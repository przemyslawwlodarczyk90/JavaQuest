// 05/25 Zakleszczenie (deadlock)
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.lang.management.ManagementFactory;\nimport java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', CDL = C + 'CountDownLatch', RL = C + 'locks.ReentrantLock', TU = C + 'TimeUnit', AI = C + 'atomic.AtomicInteger', AL = 'util.ArrayList', LI = 'util.List', TLR = C + 'ThreadLocalRandom', MF = 'lang.management.ManagementFactory', MX = 'lang.management.ThreadMXBean', TI = 'lang.management.ThreadInfo', EX = C + 'Executors', ES = C + 'ExecutorService';
// watki demony: zakleszczone nie zatrzymaja konca programu
const START = `interface Task {
    void run() throws Exception;
}

// wątek-demon: gdy utknie, program i tak się skończy
static Thread start(String name, Task task) {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (Exception e) {
            System.out.println(name + ": " + e.getClass().getSimpleName());
        }
    }, name);
    thread.setDaemon(true);
    thread.start();
    return thread;
}

`;
const NEST = `// bierze first, czeka, aż drugi wątek też weźmie swoją pierwszą, i sięga po second
static Thread takeBoth(String name, Object first, Object second, CountDownLatch bothHaveOne) {
    return start(name, () -> {
        synchronized (first) {
            bothHaveOne.countDown();
            bothHaveOne.await();
            synchronized (second) {
                System.out.println(name + " ma obie blokady");
            }
        }
    });
}

`;
// quiz: dwa watki na pewno zakleszczone
const QD = `static Thread stuck(Object first, Object second, CountDownLatch both) {
    Thread thread = new Thread(() -> {
        synchronized (first) {
            both.countDown();
            try {
                both.await();
            } catch (InterruptedException e) {
                return;
            }
            synchronized (second) {
                System.out.print("obie ");
            }
        }
    });
    thread.setDaemon(true);
    thread.start();
    return thread;
}`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Blokady chronią dane, ale źle użyte potrafią zatrzymać program na zawsze. Zobaczysz, jak dwa wątki czekają na siebie nawzajem, jak to rozpoznać i jak pisać kod, w którym to się nie zdarzy.' },
    { naglowek: 'Czym jest deadlock', nowyNaglowek: 'Zakleszczenie (deadlock)', tekst: 'Wątek A trzyma blokadę 1 i czeka na 2. Wątek B trzyma 2 i czeka na 1. Żaden nie puści swojej, więc oba czekają **bez końca**. Nie ma wyjątku ani komunikatu: program po prostu przestaje odpowiadać.' },
    { naglowek: 'Deadlock jako dwóch kierowców na wąskim moście', nowyNaglowek: 'Nóż i widelec', tekst: 'Przy stole jest jeden nóż i jeden widelec, a do obiadu trzeba obu. Ala bierze nóż, Olek widelec. Każde czeka, aż drugie odda swoje, i nikt nie zje. Wystarczyłaby umowa: **najpierw wszyscy sięgają po nóż**.' },
    { naglowek: '4 warunki konieczne deadlocka (Coffman conditions)', nowyNaglowek: 'Cztery warunki', tekst: 'Do zakleszczenia potrzeba wszystkich naraz. Wystarczy zepsuć jeden:\n\n- Blokadę ma jeden wątek naraz.\n- Wątek trzyma jedną i czeka na drugą.\n- Nikt nie może mu jej zabrać.\n- Czekanie tworzy **koło**: A na B, B na A.\n\nNajłatwiej zepsuć ostatni.' },
    { naglowek: 'Klasyczny deadlock — odwrotna kolejność blokad', nowyNaglowek: 'Praktyka: przelew w dwie strony', tekst: 'Ala wysyła pieniądze Olkowi, a w tej samej chwili Olek Ali:', kod: `void transfer(Account from, Account to, int amount) {
    synchronized (from) {        // Ala ma siebie, Olek siebie
        synchronized (to) {      // i czekają na siebie
            from.balance -= amount;
            to.balance += amount;
        }
    }
}`, grafika: { plik: 'co', svg: ['przeplyw', { title: 'Koło czekania',
      alt: 'Wątek A trzyma konto Ali i czeka na konto Olka, wątek B trzyma konto Olka i czeka na konto Ali.',
      steps: [{ code: 'wątek A', lines: ['trzyma Alę,', 'chce Olka'], tone: 'net' }, { code: 'konto Olka', lines: ['zajęte', 'przez B'], tone: 'no' }, { code: 'wątek B', lines: ['trzyma Olka,', 'chce Alę'], tone: 'vio' }, { code: 'konto Ali', lines: ['zajęte', 'przez A'], tone: 'no' }],
      note: 'Z konta Ali wracamy do wątku A, więc koło się zamyka.' }] } },
    { naglowek: 'Bezpieczne demo deadlocka — wątki daemon + join z timeoutem', nowyNaglowek: 'Jak to bezpiecznie wypróbować', tekst: 'Zakleszczony wątek nigdy się nie skończy. Oznacz go jako demona, a czekaj z limitem:', kod: `thread.setDaemon(true); // nie zatrzyma końca programu
thread.start();
thread.join(1000);      // najwyżej sekunda
System.out.println(thread.isAlive()); // true = nadal stoi` },
    { naglowek: 'Jak zdiagnozować i naprawić deadlock', nowyNaglowek: 'Praktyka: jak rozpoznać', tekst: 'Program stoi, a procesor się nudzi? Zrób zrzut wątków poleceniem `jstack` z numerem procesu. Java sama wskaże winnych:', kod: `> jstack 12345

Found one Java-level deadlock:
"przelew-1":
  waiting to lock <0x...> (a Account),
  which is held by "przelew-2"
"przelew-2":
  waiting to lock <0x...> (a Account),
  which is held by "przelew-1"` },
    { naglowek: 'Uwaga bezpieczeństwa przy eksperymentowaniu z deadlockiem', nowyNaglowek: 'Trzy sposoby obrony', tekst: 'Wybierz pierwszy, który pasuje:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Jak uniknąć zakleszczenia',
      alt: 'Jedna blokada naraz, stała kolejność, tryLock z limitem.',
      rows: [{ name: 'jedna blokada naraz', desc: 'puść pierwszą, zanim weźmiesz drugą', tag: 'najprościej', tone: 'ok' }, { name: 'stała kolejność', desc: 'każdy bierze według numeru, od mniejszego', tag: 'pewne', tone: 'net' }, { name: 'tryLock z limitem', desc: 'nie dostałem drugiej, oddaję pierwszą', tag: 'awaryjnie', tone: 'host' }], note: 'synchronized nie umie zrezygnować z czekania. Potrafi to ReentrantLock.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Przelewy między kontami.\n- Dwie transakcje w bazie zmieniające te same wiersze w innej kolejności.\n- Zadanie w puli, które czeka na inne zadanie z tej samej puli.\n- Obiekty, które wołają się nawzajem w `synchronized`.' },
    { naglowek: 'Pułapka: deadlock jest niedeterministyczny', nowyNaglowek: 'Pułapki', tekst: '- Kod działa miesiącami i staje dopiero przy dużym ruchu.\n- Blokady nie widać w jednym miejscu: druga siedzi w metodzie, którą wołasz.\n- Dodanie `sleep()` tylko zmienia szansę, nic nie naprawia.\n- `tryLock()` bez losowej przerwy: oba wątki mogą ustępować sobie w kółko.\n- Czekanie na wątek lub zadanie, gdy trzymasz blokadę, też zamyka koło.' },
    { naglowek: 'Niespójna kolejność blokad w różnych metodach tej samej klasy', nowyNaglowek: 'Źle: kolejność zależy od wywołania', tekst: 'Metoda wygląda porządnie, a kolejność ustala ten, kto ją wywołał:', kod: `transfer(ala, olek, 100); // blokady: Ala, Olek
transfer(olek, ala, 50);  // blokady: Olek, Ala` },
    { naglowek: 'Naprawa: spójna kolejność zdobywania blokad', nowyNaglowek: 'Dobrze: zawsze od mniejszego numeru', tekst: 'Teraz oba przelewy zaczynają od tego samego konta. Kto przegra, czeka z pustymi rękami, więc koła nie ma:', kod: `Account first = from.id < to.id ? from : to;
Account second = first == from ? to : from;

synchronized (first) {
    synchronized (second) {
        from.balance -= amount;
        to.balance += amount;
    }
}` },
    { naglowek: 'Kiedy stosować którą strategię obrony', nowyNaglowek: 'O co pytać przy czytaniu kodu', tekst: '- Czy ten kod bierze drugą blokadę, trzymając pierwszą?\n- Czy każdy bierze je w tej samej kolejności?\n- Czy w `synchronized` woła cudzy kod, czeka na sieć lub inny wątek?\n- Czy wystarczyłaby jedna blokada na całość?\n\nJeśli na pierwsze pytanie odpowiedź brzmi „nie”, zwykle możesz spać spokojnie.' },
    { naglowek: 'Podsumowanie', tekst: 'Zakleszczenie to koło wątków, z których każdy trzyma coś, czego chce następny. Bierz jedną blokadę naraz albo zawsze w tej samej kolejności. Gdy program stoi, `jstack` pokaże, kto na kogo czeka.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zakleszcz dwa wątki: jeden bierze A, potem B, a drugi odwrotnie. Ma się to udać za każdym razem. Sprawdź po 300 ms, że oba żyją i w jakim są stanie.', hint: 'CountDownLatch(2): sięgnij po drugą blokadę dopiero, gdy oba wątki mają pierwszą. Wątki ustaw jako demony.', solution: imp(CDL) + START + NEST + main(`Object a = new Object(), b = new Object();
CountDownLatch bothHaveOne = new CountDownLatch(2);
Thread first = takeBoth("pierwszy", a, b, bothHaveOne);
Thread second = takeBoth("drugi", b, a, bothHaveOne);
first.join(300); // zawsze z limitem
second.join(300);
System.out.println("żyją: " + first.isAlive() + ", " + second.isAlive()); // true, true
System.out.println("stany: " + first.getState() + ", " + second.getState()); // BLOCKED, BLOCKED`) },
    2: { prompt: 'Opisz cztery warunki zakleszczenia w enum: nazwa, znaczenie i przykład, jak go zepsuć. Wypisz je wszystkie.', hint: 'Enum z dwoma polami. Przykłady: niezmienne dane, jedna blokada naraz, tryLock, stała kolejność.', solution: `enum Condition {
    ONE_OWNER("blokadę ma jeden wątek naraz", "dane niezmienne nie potrzebują blokady"),
    HOLD_AND_WAIT("trzyma jedną i czeka na drugą", "puść pierwszą, zanim weźmiesz drugą"),
    NO_TAKING_AWAY("nikt nie odbierze mu blokady", "tryLock z limitem: sam ją oddaje"),
    CIRCLE("czekanie tworzy koło", "wszyscy biorą blokady w tej samej kolejności");

    final String meaning, howToBreak;

    Condition(String meaning, String howToBreak) {
        this.meaning = meaning;
        this.howToBreak = howToBreak;
    }
}

` + main(`for (Condition condition : Condition.values()) {
    System.out.println(condition.meaning + " → " + condition.howToBreak);
}
System.out.println("wystarczy zepsuć jeden z " + Condition.values().length); // 4`, '') },
    3: { prompt: 'Dwa wątki po 10 000 razy biorą obie blokady i zwiększają wspólny licznik. Ustal jedną kolejność dla obu. Sprawdź, że oba kończą i licznik ma 20 000.', hint: 'Oba biorą najpierw a, potem b. Kolejność oddawania nie ma znaczenia.', solution: START + `static int counter;

static void work(Object first, Object second) {
    for (int i = 0; i < 10_000; i++) {
        synchronized (first) {
            synchronized (second) {
                counter++;
            }
        }
    }
}

` + main(`Object a = new Object(), b = new Object();
Thread one = start("pierwszy", () -> work(a, b));
Thread two = start("drugi", () -> work(a, b)); // work(b, a) prędzej czy później by utknęło
one.join(5000);
two.join(5000);
System.out.println("żyją: " + one.isAlive() + ", " + two.isAlive()); // false, false
System.out.println("licznik " + counter); // 20000`) },
    4: { prompt: 'Wątki biorą blokady w odwrotnej kolejności, ale przez tryLock z limitem 50 ms. Kto nie dostanie drugiej, oddaje pierwszą i próbuje znów po losowej przerwie. Oba mają skończyć.', hint: 'Oddawaj w finally tylko tę blokadę, którą naprawdę masz.', solution: imp(RL, TU, TLR) + START + `static int workWithBoth(ReentrantLock first, ReentrantLock second) throws InterruptedException {
    for (int attempt = 1; ; attempt++) {
        if (first.tryLock(50, TimeUnit.MILLISECONDS)) {
            try {
                Thread.sleep(10); // zwiększa szansę na spotkanie
                if (second.tryLock(50, TimeUnit.MILLISECONDS)) {
                    try {
                        return attempt; // tu byłaby praca na obu
                    } finally {
                        second.unlock();
                    }
                }
            } finally {
                first.unlock(); // ustępujemy
            }
        }
        Thread.sleep(ThreadLocalRandom.current().nextInt(1, 30)); // różna przerwa u każdego
    }
}

` + main(`ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
Thread one = start("pierwszy", () -> System.out.println("pierwszy, próba " + workWithBoth(a, b)));
Thread two = start("drugi", () -> System.out.println("drugi, próba " + workWithBoth(b, a)));
one.join(5000);
two.join(5000);
System.out.println("utknęły: " + (one.isAlive() || two.isAlive())); // false`) },
    5: { prompt: 'Magazyn i kasa mają osobne blokady. Metoda sell() trzyma obie naraz, a report() bierze je odwrotnie. Przerób je tak, by żadna nie trzymała dwóch blokad. Co przestaje być gwarantowane?', hint: 'Odczytaj jedną wartość, puść blokadę, dopiero potem weź drugą.', solution: START + `static class Shop {
    private final Object stockLock = new Object(), cashLock = new Object();
    private int stock = 1000, cash;

    void sell() {
        synchronized (stockLock) {
            stock--;
        }
        synchronized (cashLock) { // pierwsza już oddana
            cash += 10;
        }
    }

    String report() {
        int money, items;
        synchronized (cashLock) {
            money = cash;
        }
        synchronized (stockLock) {
            items = stock;
        }
        return "kasa " + money + ", towar " + items;
    }
}

` + main(`Shop shop = new Shop();
Thread seller = start("sprzedaż", () -> {
    for (int i = 0; i < 1000; i++) shop.sell();
});
for (int i = 0; i < 1000; i++) shop.report();
seller.join(5000);
System.out.println("utknęło: " + seller.isAlive()); // false
System.out.println(shop.report()); // kasa 10000, towar 0
// Raport w trakcie może pokazać towar po sprzedaży, a kasę sprzed niej.
// Gdy obie liczby muszą się zgadzać w każdej chwili, użyj jednej wspólnej blokady.`) },
    6: { prompt: 'Zakleszcz trzy wątki w kole: A–B, B–C, C–A. Potem zmień kolejność tylko w trzecim wątku i sprawdź, że to wystarczy.', hint: 'W kole wystarczy odwrócić jeden element. W drugiej wersji nie czekaj, aż wszystkie mają pierwszą.', solution: imp(CDL) + START + `static long stuck(boolean fixed) throws InterruptedException {
    Object[] locks = {new Object(), new Object(), new Object()};
    CountDownLatch allHaveOne = new CountDownLatch(3);
    Thread[] threads = new Thread[3];
    for (int i = 0; i < 3; i++) {
        int from = i, to = (i + 1) % 3;
        boolean swap = fixed && from > to; // trzeci: zamiast C, A bierze A, C
        Object first = locks[swap ? to : from], second = locks[swap ? from : to];
        threads[i] = start("wątek" + i, () -> {
            synchronized (first) {
                allHaveOne.countDown();
                allHaveOne.await(100, java.util.concurrent.TimeUnit.MILLISECONDS);
                synchronized (second) {
                    Thread.sleep(1);
                }
            }
        });
    }
    long alive = 0;
    for (Thread thread : threads) {
        thread.join(500);
        if (thread.isAlive()) alive++;
    }
    return alive;
}

` + main(`System.out.println("koło: utknęło " + stuck(false)); // 3
System.out.println("jeden odwrócony: utknęło " + stuck(true)); // 0`) },
    7: { prompt: 'Napisz isDeadlocked(wątki) przez ThreadMXBean. Pokaż, że samo „żyje po 200 ms” myli wolny wątek z zakleszczonym, a ta metoda nie.', hint: 'findDeadlockedThreads() zwraca numery wątków albo null, gdy nie ma zakleszczenia.', solution: imp(CDL, MF, 'util.Arrays') + START + NEST + `static boolean isDeadlocked(Thread... threads) {
    long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads();
    if (ids == null) return false;
    return Arrays.stream(threads).allMatch(thread -> Arrays.stream(ids).anyMatch(id -> id == thread.threadId()));
}

static void check(String name, Thread... threads) throws InterruptedException {
    boolean alive = true;
    for (Thread thread : threads) {
        thread.join(200);
        alive &= thread.isAlive();
    }
    System.out.println(name + ": żyje " + alive + ", zakleszczone " + isDeadlocked(threads));
}

` + main(`check("wolne", start("wolny1", () -> Thread.sleep(5000)), start("wolny2", () -> Thread.sleep(5000))); // true, false
Object a = new Object(), b = new Object();
CountDownLatch both = new CountDownLatch(2);
check("koło", takeBoth("jeden", a, b, both), takeBoth("dwa", b, a, both)); // true, true`) },
    8: { prompt: 'Napisz tryBoth(a, b, praca): bierze obie blokady bez czekania, a gdy się nie uda, oddaje to, co ma, i zwraca false. Sprawdź cztery przypadki zajętości i czy nic nie zostało zablokowane.', hint: 'tryLock() bez argumentów wraca od razu. Zajętość ustaw w innym wątku.', solution: imp(RL, CDL) + START + `static boolean tryBoth(ReentrantLock a, ReentrantLock b, Runnable work) {
    if (!a.tryLock()) return false;
    try {
        if (!b.tryLock()) return false; // finally odda pierwszą
        try {
            work.run();
            return true;
        } finally {
            b.unlock();
        }
    } finally {
        a.unlock();
    }
}

static void test(boolean aBusy, boolean bBusy) throws InterruptedException {
    ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
    CountDownLatch ready = new CountDownLatch(1), finish = new CountDownLatch(1);
    Thread owner = start("właściciel", () -> { // kończąc, oddaje, co wziął
        if (aBusy) a.lock();
        if (bBusy) b.lock();
        ready.countDown();
        finish.await();
        if (aBusy) a.unlock();
        if (bBusy) b.unlock();
    });
    ready.await();
    boolean done = tryBoth(a, b, () -> { });
    boolean clean = !a.isHeldByCurrentThread() && !b.isHeldByCurrentThread();
    finish.countDown();
    owner.join();
    System.out.println("zajęte a " + aBusy + ", b " + bBusy + " → " + done + ", oddane " + clean);
}

` + main(`test(false, false); // true
test(true, false);  // false
test(false, true);  // false
test(true, true);   // false, a „oddane” zawsze true`) },
    9: { prompt: 'Porównaj stałą kolejność i tryLock z wycofaniem: dwa wątki po 2000 razy biorą dwie blokady. Dla drugiej wersji policz wycofania. Zmierz czas obu.', hint: 'W wersji z tryLock wątki biorą blokady w odwrotnej kolejności.', solution: imp(RL, AI, CDL) + START + `static final int TIMES = 2000;
static final AtomicInteger BACK = new AtomicInteger();

// chwila pracy z pierwszą blokadą
static void work() {
    for (int i = 0; i < 50; i++) Thread.onSpinWait();
}

static void ordered(ReentrantLock first, ReentrantLock second) {
    for (int i = 0; i < TIMES; i++) {
        first.lock();
        work();
        second.lock();
        second.unlock();
        first.unlock();
    }
}

static void trying(ReentrantLock first, ReentrantLock second) {
    for (int done = 0; done < TIMES; ) {
        first.lock();
        work();
        if (second.tryLock()) {
            done++;
            second.unlock();
        } else {
            BACK.incrementAndGet();
        }
        first.unlock();
        Thread.onSpinWait();
    }
}

static void startTogether(CountDownLatch together, Task task) throws Exception {
    together.countDown();
    together.await();
    task.run();
}

static long time(Task one, Task two) throws InterruptedException {
    CountDownLatch together = new CountDownLatch(2);
    long start = System.nanoTime();
    Thread a = start("jeden", () -> startTogether(together, one));
    Thread b = start("dwa", () -> startTogether(together, two));
    a.join(10_000);
    b.join(10_000);
    if (a.isAlive() || b.isAlive()) throw new IllegalStateException("utknęło");
    return (System.nanoTime() - start) / 1000;
}

` + main(`ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
System.out.println("stała kolejność " + time(() -> ordered(a, b), () -> ordered(a, b)) + " µs");
System.out.println("tryLock " + time(() -> trying(a, b), () -> trying(b, a)) + " µs, wycofań " + BACK.get());
// Liczba wycofań za każdym razem inna. Każde to praca zrobiona na darmo,
// dlatego stała kolejność jest pierwszym wyborem.`) },
    10: { prompt: 'Zrób strażnika, który co 50 ms sprawdza, czy licznik wykonanych prac rośnie. Po trzech sprawdzeniach bez zmian zgłasza zastój. Sprawdź na wątkach, które po chwili się zakleszczają.', hint: 'Zastój wykryjesz bez znajomości blokad. Strażnik też kończy po zgłoszeniu.', solution: imp(AI, CDL) + START + NEST + main(`AtomicInteger done = new AtomicInteger();
Object a = new Object(), b = new Object();
CountDownLatch both = new CountDownLatch(2);
start("praca", () -> {
    for (int i = 0; i < 20; i++) { // najpierw wszystko działa
        Thread.sleep(10);
        done.incrementAndGet();
    }
    takeBoth("jeden", a, b, both);
    takeBoth("dwa", b, a, both);
});
Thread guard = start("strażnik", () -> {
    int last = -1, same = 0;
    while (same < 3) {
        Thread.sleep(50);
        int now = done.get();
        same = now == last ? same + 1 : 0;
        last = now;
    }
    System.out.println("zastój po " + last + " pracach"); // 20
});
guard.join(5000);
System.out.println("strażnik skończył: " + !guard.isAlive()); // true`) },
    11: { prompt: 'Zakleszcz dwa wątki na ReentrantLock, używając lockInterruptibly(). Potem uratuj program: przerwij jeden z nich i pokaż, że drugi kończy pracę. Czemu z synchronized się to nie uda?', hint: 'Przerwany oddaje w finally swoją blokadę, na którą czeka drugi.', solution: imp(RL, CDL) + START + `static Thread takeBoth(String name, ReentrantLock first, ReentrantLock second, CountDownLatch both) {
    return start(name, () -> {
        first.lock();
        try {
            both.countDown();
            both.await();
            second.lockInterruptibly();
            try {
                System.out.println(name + " ma obie");
            } finally {
                second.unlock();
            }
        } finally {
            first.unlock();
        }
    });
}

` + main(`ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
CountDownLatch both = new CountDownLatch(2);
Thread one = takeBoth("jeden", a, b, both), two = takeBoth("dwa", b, a, both);
one.join(200);
System.out.println("stoją: " + (one.isAlive() && two.isAlive()) + ", stan " + one.getState()); // true, WAITING
one.interrupt(); // jeden: InterruptedException
one.join(1000);
two.join(1000);  // dwa ma obie
System.out.println("skończyły: " + !(one.isAlive() || two.isAlive())); // true
// Wątku czekającego na wejście do synchronized przerwanie nie budzi.`) },
    12: { prompt: 'Przelewy między dwoma kontami w obie strony, po 10 000. Ustal kolejność według numeru konta. Obsłuż przelew na to samo konto i brak środków. Sprawdź sumę.', hint: 'Najpierw sprawdź from == to. Saldo sprawdzaj już pod blokadami.', solution: START + `static class Account {
    final int id;
    private int balance;

    Account(int id, int balance) {
        this.id = id;
        this.balance = balance;
    }
}

static boolean transfer(Account from, Account to, int amount) {
    if (from == to) throw new IllegalArgumentException("to samo konto");
    Account first = from.id < to.id ? from : to;
    Account second = first == from ? to : from;
    synchronized (first) {
        synchronized (second) {
            if (from.balance < amount) return false;
            from.balance -= amount;
            to.balance += amount;
            return true;
        }
    }
}

` + main(`Account ala = new Account(1, 500), olek = new Account(2, 500);
Thread one = start("jeden", () -> {
    for (int i = 0; i < 10_000; i++) transfer(ala, olek, i % 100);
});
Thread two = start("dwa", () -> {
    for (int i = 0; i < 10_000; i++) transfer(olek, ala, i % 70);
});
one.join(10_000);
two.join(10_000);
System.out.println("utknęły: " + (one.isAlive() || two.isAlive())); // false
System.out.println("razem " + (ala.balance + olek.balance)); // 1000
System.out.println("za dużo: " + transfer(ala, olek, 5000)); // false`) },
    13: { prompt: 'Napisz circle(n): n wątków, z których każdy trzyma swoją blokadę i chce następnej w kole. Sprawdź dla n = 2, 3, 5 i 10, ile wątków utknęło.', hint: 'Dla n = 1 wątek sięga po własną blokadę. Czy utknie?', solution: imp(CDL) + START + `static int circle(int n) throws InterruptedException {
    Object[] locks = new Object[n];
    for (int i = 0; i < n; i++) locks[i] = new Object();
    CountDownLatch allHaveOne = new CountDownLatch(n);
    Thread[] threads = new Thread[n];
    for (int i = 0; i < n; i++) {
        Object first = locks[i], second = locks[(i + 1) % n];
        threads[i] = start("wątek" + i, () -> {
            synchronized (first) {
                allHaveOne.countDown();
                allHaveOne.await();
                synchronized (second) {
                    // tu nikt nie dotrze
                }
            }
        });
    }
    Thread.sleep(200);
    int alive = 0;
    for (Thread thread : threads) if (thread.isAlive()) alive++;
    return alive;
}

` + main(`for (int n : new int[]{1, 2, 3, 5, 10}) {
    System.out.println(n + " w kole, utknęło " + circle(n)); // 0, 2, 3, 5, 10
}
// Dla jednego: wątek może ponownie wejść na blokadę, którą już ma.`) },
    14: { prompt: 'Napraw koło 10 wątków: każdy bierze te same dwie blokady co wcześniej, ale zawsze od mniejszego indeksu. Każdy pracuje 1000 razy. Sprawdź liczbę wykonanych prac.', hint: 'Math.min(i, następny) i Math.max(i, następny).', solution: imp(AI) + START + main(`int n = 10;
Object[] locks = new Object[n];
for (int i = 0; i < n; i++) locks[i] = new Object();
AtomicInteger done = new AtomicInteger();
Thread[] threads = new Thread[n];
for (int i = 0; i < n; i++) {
    int next = (i + 1) % n;
    Object first = locks[Math.min(i, next)], second = locks[Math.max(i, next)];
    threads[i] = start("wątek" + i, () -> {
        for (int j = 0; j < 1000; j++) {
            synchronized (first) {
                synchronized (second) {
                    done.incrementAndGet();
                }
            }
        }
    });
}
for (Thread thread : threads) thread.join(5000);
System.out.println("prac " + done.get()); // 10000
// Zmieniła się tylko kolejność ostatniego wątku: zamiast 9, 0 bierze 0, 9.`) },
    15: { prompt: 'Dwa wątki wycofują się w tym samym rytmie i przegapiają się nawzajem. Zmierz liczbę prób przy stałej przerwie 10 ms i przy losowej 0–20 ms. Limit to 30 prób.', hint: 'Zacznij każdą próbę równocześnie. Losowa przerwa rozdziela wątki w czasie.', solution: imp(RL, TLR, AI) + START + `static int tries(boolean random) throws InterruptedException {
    ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
    AtomicInteger max = new AtomicInteger();
    Thread one = start("jeden", () -> work(a, b, random, max));
    Thread two = start("dwa", () -> work(b, a, random, max));
    one.join(10_000);
    two.join(10_000);
    return max.get();
}

static void work(ReentrantLock first, ReentrantLock second, boolean random, AtomicInteger max) throws InterruptedException {
    int attempt = 0;
    boolean done = false;
    while (!done && attempt < 30) {
        attempt++;
        first.lock();
        try {
            Thread.sleep(5); // praca z pierwszą
            if (second.tryLock()) {
                done = true;
                second.unlock();
            }
        } finally {
            first.unlock();
        }
        if (!done) Thread.sleep(random ? ThreadLocalRandom.current().nextInt(21) : 10);
    }
    max.accumulateAndGet(attempt, Math::max);
}

` + main(`System.out.println("stała przerwa: prób " + tries(false)); // za każdym razem inaczej, czasem nawet 30
System.out.println("losowa przerwa: prób " + tries(true)); // zwykle kilka`) },
    16: { prompt: 'Napisz klasę BothLocks z metodą statyczną acquire(a, b, limit), która zwraca AutoCloseable albo null. Kolejność ustala sama, więc wywołujący może podać je dowolnie. Limit dotyczy całości.', hint: 'Porządek według numeru w klasie zasobu. Resztę czasu licz przed drugą próbą.', solution: imp(RL, TU, AI) + START + `static class Resource {
    private static final AtomicInteger NUMBERS = new AtomicInteger();
    final int number = NUMBERS.incrementAndGet();
    final ReentrantLock lock = new ReentrantLock();
}

record BothLocks(ReentrantLock first, ReentrantLock second) implements AutoCloseable {
    static BothLocks acquire(Resource x, Resource y, long limitMillis) throws InterruptedException {
        ReentrantLock first = (x.number < y.number ? x : y).lock;
        ReentrantLock second = (x.number < y.number ? y : x).lock;
        long end = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(limitMillis);
        if (!first.tryLock(limitMillis, TimeUnit.MILLISECONDS)) return null;
        boolean ok = false;
        try {
            ok = second.tryLock(end - System.nanoTime(), TimeUnit.NANOSECONDS);
            return ok ? new BothLocks(first, second) : null;
        } finally {
            if (!ok) first.unlock(); // także po przerwaniu
        }
    }

    @Override
    public void close() {
        second.unlock();
        first.unlock();
    }
}

static int done;

static void work(Resource x, Resource y) throws InterruptedException {
    for (int i = 0; i < 1000; i++) {
        try (BothLocks locks = BothLocks.acquire(x, y, 1000)) {
            if (locks != null) done++; // try pomija close() dla null
        }
    }
}

` + main(`Resource printer = new Resource(), scanner = new Resource();
Thread one = start("jeden", () -> work(printer, scanner));
Thread two = start("dwa", () -> work(scanner, printer)); // odwrotnie, a mimo to bezpiecznie
one.join(5000);
two.join(5000);
System.out.println("wykonane " + done); // 2000
System.out.println("wolne: " + !(printer.lock.isLocked() || scanner.lock.isLocked())); // true`) },
    17: { prompt: 'Czy wątek może zakleszczyć się sam ze sobą? Sprawdź podwójne wejście dla synchronized, ReentrantLock i Semaphore(1). Dla semafora użyj limitu 100 ms.', hint: 'Dwie pierwsze pamiętają właściciela. Semafor nie wie, kto ma pozwolenie.', solution: imp(RL, TU, C + 'Semaphore') + main(`Object monitor = new Object();
synchronized (monitor) {
    synchronized (monitor) {
        System.out.println("synchronized: wszedł drugi raz");
    }
}
ReentrantLock lock = new ReentrantLock();
lock.lock();
lock.lock();
System.out.println("ReentrantLock: wejść " + lock.getHoldCount()); // 2, trzeba dwóch unlock()
lock.unlock();
lock.unlock();

Semaphore semaphore = new Semaphore(1);
semaphore.acquire();
boolean again = semaphore.tryAcquire(100, TimeUnit.MILLISECONDS);
System.out.println("Semaphore: " + again); // false, zwykłe acquire() czekałoby bez końca
semaphore.release();`) },
    18: { prompt: 'Pokaż pułapkę: jeden wątek trzyma lock.lock(), a drugi wchodzi do synchronized (lock) na tym samym obiekcie. Czy czeka? Popraw kod tak, by naprawdę się wykluczały.', hint: 'Każdy obiekt ma własną blokadę dla synchronized, także obiekt ReentrantLock. To dwie różne rzeczy.', solution: imp(RL, CDL) + START + `static boolean entersWhileHeld(boolean sameKind) throws InterruptedException {
    ReentrantLock lock = new ReentrantLock();
    CountDownLatch entered = new CountDownLatch(1);
    lock.lock();
    try {
        start("drugi", () -> {
            if (sameKind) {
                lock.lock();
                try {
                    entered.countDown();
                } finally {
                    lock.unlock();
                }
            } else {
                synchronized (lock) {
                    entered.countDown();
                }
            }
        });
        return entered.await(200, java.util.concurrent.TimeUnit.MILLISECONDS);
    } finally {
        lock.unlock();
    }
}

` + main(`System.out.println("synchronized (lock) wszedł mimo lock(): " + entersWhileHeld(false)); // true, brak ochrony!
System.out.println("lock() wszedł mimo lock(): " + entersWhileHeld(true)); // false, tak ma być`) },
    19: { prompt: 'Sprawdź, jak rzadko zakleszczenie zdarza się samo: 200 prób bez żadnego wymuszania, potem 20 prób z przerwą 1 ms między blokadami. Policz, ile razy wątki utknęły.', hint: 'W każdej próbie nowe blokady i dwa nowe wątki-demony. Czekaj najwyżej 50 ms.', solution: START + `static int stuck(int tries, boolean pause) throws InterruptedException {
    int stuck = 0;
    for (int i = 0; i < tries; i++) {
        Object a = new Object(), b = new Object();
        Thread one = start("jeden", () -> takeBoth(a, b, pause));
        Thread two = start("dwa", () -> takeBoth(b, a, pause));
        one.join(50);
        two.join(50);
        if (one.isAlive() && two.isAlive()) stuck++;
    }
    return stuck;
}

static void takeBoth(Object first, Object second, boolean pause) throws InterruptedException {
    synchronized (first) {
        if (pause) Thread.sleep(1);
        synchronized (second) {
            // krótka praca
        }
    }
}

` + main(`System.out.println("bez przerwy: " + stuck(200, false) + " na 200"); // zwykle 0 albo kilka
System.out.println("z przerwą: " + stuck(20, true) + " na 20"); // prawie zawsze
// Dlatego udany test niczego nie dowodzi, a błąd wychodzi dopiero przy dużym ruchu.`) },
    20: { prompt: 'Obiekty nie mają numerów. Napisz withBoth(x, y, praca), które ustala kolejność przez System.identityHashCode(). Pamiętaj, że dwa obiekty mogą mieć tę samą wartość.', hint: 'Przy remisie weź najpierw trzecią, wspólną blokadę. Wtedy kolejność pozostałych nie ma znaczenia.', solution: START + `static final Object TIE = new Object();

static void withBoth(Object x, Object y, Runnable work) {
    int hashX = System.identityHashCode(x), hashY = System.identityHashCode(y);
    if (hashX == hashY && x != y) {
        synchronized (TIE) { // rzadki remis: takie pary idą pojedynczo
            lock(x, y, work);
        }
    } else if (hashX < hashY) {
        lock(x, y, work);
    } else {
        lock(y, x, work);
    }
}

private static void lock(Object first, Object second, Runnable work) {
    synchronized (first) {
        synchronized (second) {
            work.run();
        }
    }
}

static int counter;

` + main(`Object a = new Object(), b = new Object();
Thread one = start("jeden", () -> {
    for (int i = 0; i < 10_000; i++) withBoth(a, b, () -> counter++);
});
Thread two = start("dwa", () -> {
    for (int i = 0; i < 10_000; i++) withBoth(b, a, () -> counter++);
});
one.join(5000);
two.join(5000);
System.out.println("licznik " + counter); // 20000`) },
    21: { prompt: 'Bank z 5 kontami i 2000 losowych przelewów w puli 8 wątków. W trakcie co chwilę licz sumę wszystkich sald tak, by zawsze się zgadzała. Jakie blokady musi wziąć suma?', hint: 'Suma bierze wszystkie konta po kolei, od najmniejszego numeru: ta sama kolejność co przelewy.', solution: imp(EX, ES, TLR, LI, RL, TU) + `static class Account {
    final ReentrantLock lock = new ReentrantLock();
    int balance = 1000;
}

static class Bank {
    private final List<Account> accounts = List.of(new Account(), new Account(), new Account(), new Account(), new Account());

    void transfer(int from, int to, int amount) {
        if (from == to) return;
        Account first = accounts.get(Math.min(from, to)), second = accounts.get(Math.max(from, to));
        first.lock.lock();
        second.lock.lock();
        try {
            if (accounts.get(from).balance >= amount) {
                accounts.get(from).balance -= amount;
                accounts.get(to).balance += amount;
            }
        } finally {
            second.lock.unlock();
            first.lock.unlock();
        }
    }

    int total() {
        for (Account account : accounts) account.lock.lock(); // od najmniejszego
        try {
            return accounts.stream().mapToInt(x -> x.balance).sum();
        } finally {
            for (Account account : accounts) account.lock.unlock();
        }
    }
}

` + main(`Bank bank = new Bank();
ExecutorService pool = Executors.newFixedThreadPool(8);
for (int i = 0; i < 2000; i++) {
    pool.execute(() -> {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        bank.transfer(random.nextInt(5), random.nextInt(5), random.nextInt(500));
    });
}
pool.shutdown();
boolean alwaysOk = true;
while (!pool.isTerminated()) alwaysOk &= bank.total() == 5000;
System.out.println("skończone: " + pool.awaitTermination(5, TimeUnit.SECONDS)); // true
System.out.println("suma zawsze dobra: " + (alwaysOk && bank.total() == 5000)); // true`, 'InterruptedException') },
    22: { prompt: 'Klasa powiadamia obserwatora w bloku synchronized, a ten czeka na wątek, który też potrzebuje tej blokady. Pokaż utknięcie z limitem, a potem napraw je: skopiuj listę i powiadamiaj poza blokadą.', hint: 'Obserwator: uruchom wątek wołający subscribe() i zrób join(200).', solution: imp(AL, LI) + START + `static class Publisher {
    private final List<Runnable> listeners = new ArrayList<>();
    private final boolean outsideLock;

    Publisher(boolean outsideLock) {
        this.outsideLock = outsideLock;
    }

    synchronized void subscribe(Runnable listener) {
        listeners.add(listener);
    }

    void publish() {
        List<Runnable> copy;
        synchronized (this) {
            copy = List.copyOf(listeners);
            if (!outsideLock) {
                copy.forEach(Runnable::run); // cudzy kod pod naszą blokadą
                return;
            }
        }
        copy.forEach(Runnable::run); // blokada już wolna
    }
}

static void test(boolean outsideLock) {
    Publisher publisher = new Publisher(outsideLock);
    publisher.subscribe(() -> {
        Thread helper = start("pomocnik", () -> publisher.subscribe(() -> { }));
        try {
            helper.join(200); // bez limitu stałoby na zawsze
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        System.out.println((outsideLock ? "poza blokadą" : "pod blokadą") + ": pomocnik utknął " + helper.isAlive());
    });
    publisher.publish();
}

` + main(`test(false); // true
test(true);  // false`, '') },
    23: { prompt: 'Zakleszcz dwa wątki i wypisz raport jak jstack: nazwa wątku, na co czeka i kto to trzyma. Dodaj linię kodu, w której stoi.', hint: 'ThreadInfo: getThreadName(), getLockName(), getLockOwnerName(), getStackTrace()[0].', solution: imp(CDL, MF, MX, TI) + START + NEST + main(`Object a = new Object(), b = new Object();
CountDownLatch both = new CountDownLatch(2);
takeBoth("przelew-1", a, b, both);
takeBoth("przelew-2", b, a, both);

ThreadMXBean threads = ManagementFactory.getThreadMXBean();
long[] ids = null;
for (int i = 0; i < 100 && ids == null; i++) { // daj im chwilę
    Thread.sleep(20);
    ids = threads.findDeadlockedThreads();
}
if (ids == null) throw new IllegalStateException("brak zakleszczenia");
System.out.println("zakleszczonych " + ids.length); // 2
for (ThreadInfo info : threads.getThreadInfo(ids, 5)) {
    System.out.println(info.getThreadName() + " czeka na " + info.getLockName()
            + ", trzyma to " + info.getLockOwnerName()
            + ", linia " + info.getStackTrace()[0].getLineNumber());
}`) },
    24: { prompt: 'Pięciu filozofów siedzi w kole, a między nimi leży 5 widelców. Każdy bierze lewy, potem prawy. Doprowadź do zakleszczenia za każdym razem i wypisz, kto trzyma który widelec.', hint: 'Filozof i: lewy to i, prawy to (i + 1) % 5. Latch(5) pilnuje, by każdy miał lewy.', solution: imp(CDL) + START + main(`int n = 5;
Object[] forks = new Object[n];
for (int i = 0; i < n; i++) forks[i] = new Object();
CountDownLatch allHaveLeft = new CountDownLatch(n);
Thread[] philosophers = new Thread[n];
for (int i = 0; i < n; i++) {
    int left = i, right = (i + 1) % n;
    philosophers[i] = start("filozof" + i, () -> {
        synchronized (forks[left]) {
            allHaveLeft.countDown();
            allHaveLeft.await();
            synchronized (forks[right]) {
                System.out.println("je"); // nikt tu nie dotrze
            }
        }
    });
}
Thread.sleep(200);
for (int i = 0; i < n; i++) {
    System.out.println("filozof " + i + " trzyma " + i + ", chce " + (i + 1) % n + ", stan " + philosophers[i].getState()); // BLOCKED
}`) },
    25: { prompt: 'Napraw filozofów na dwa sposoby: ostatni bierze widelce odwrotnie albo przy stole siada najwyżej czterech (Semaphore). Każdy ma zjeść 100 razy.', hint: 'Odwrotnie u ostatniego znaczy: od mniejszego numeru widelca. Przy czterech osobach ktoś zawsze dostanie oba.', solution: imp(AI, C + 'Semaphore') + START + `static int meals(boolean seats) throws InterruptedException {
    int n = 5;
    Object[] forks = new Object[n];
    for (int i = 0; i < n; i++) forks[i] = new Object();
    Semaphore table = new Semaphore(seats ? n - 1 : n);
    AtomicInteger meals = new AtomicInteger();
    Thread[] philosophers = new Thread[n];
    for (int i = 0; i < n; i++) {
        int left = i, right = (i + 1) % n;
        boolean swap = !seats && left > right; // tylko ostatni
        Object first = forks[swap ? right : left], second = forks[swap ? left : right];
        philosophers[i] = start("filozof" + i, () -> {
            for (int j = 0; j < 100; j++) {
                table.acquire();
                try {
                    synchronized (first) {
                        synchronized (second) {
                            meals.incrementAndGet();
                        }
                    }
                } finally {
                    table.release();
                }
            }
        });
    }
    for (Thread philosopher : philosophers) philosopher.join(5000);
    return meals.get();
}

` + main(`System.out.println("ostatni odwrotnie: " + meals(false)); // 500
System.out.println("czterech przy stole: " + meals(true)); // 500`) },
    26: { prompt: 'Biuro ma drukarkę, skaner i faks. Zadania rezerwują po 2 urządzenia w losowej kolejności. Napisz use(zbiór, praca), które zawsze blokuje w kolejności enum. Wykonaj 3000 zadań.', hint: 'EnumSet podaje elementy w kolejności deklaracji. Zwalniaj w finally tylko te, które masz.', solution: imp(RL, 'util.EnumSet', 'util.EnumMap', 'util.Map', 'util.ArrayDeque', 'util.Deque', TLR, AI) + START + `enum Device { PRINTER, SCANNER, FAX }

static final Map<Device, ReentrantLock> LOCKS = new EnumMap<>(Device.class);

static {
    for (Device device : Device.values()) LOCKS.put(device, new ReentrantLock());
}

static void use(EnumSet<Device> devices, Runnable work) {
    Deque<ReentrantLock> taken = new ArrayDeque<>();
    try {
        for (Device device : devices) { // zawsze PRINTER, SCANNER, FAX
            ReentrantLock lock = LOCKS.get(device);
            lock.lock();
            taken.push(lock);
        }
        work.run();
    } finally {
        while (!taken.isEmpty()) taken.pop().unlock();
    }
}

` + main(`AtomicInteger done = new AtomicInteger();
Thread[] threads = new Thread[3];
for (int i = 0; i < threads.length; i++) {
    threads[i] = start("zadania" + i, () -> {
        Device[] all = Device.values();
        for (int j = 0; j < 1000; j++) {
            int one = ThreadLocalRandom.current().nextInt(3);
            int two = (one + ThreadLocalRandom.current().nextInt(1, 3)) % 3; // inne niż pierwsze
            use(EnumSet.of(all[one], all[two]), () -> done.incrementAndGet());
        }
    });
}
for (Thread thread : threads) thread.join(5000);
System.out.println("wykonane " + done.get()); // 3000`) },
    27: { prompt: 'Wątek trzyma blokadę i czeka na CountDownLatch, a drugi, by odliczyć, potrzebuje tej blokady. Sprawdź, że findDeadlockedThreads() tego nie widzi. Napraw kod.', hint: 'Latch nie ma właściciela, więc Java nie wie, kto miał odliczyć. Naprawa: czekaj poza blokadą.', solution: imp(CDL, MF) + START + `static void test(boolean waitOutside) throws InterruptedException {
    Object lock = new Object();
    CountDownLatch ready = new CountDownLatch(1), firstInside = new CountDownLatch(1);
    Thread waiting = start("czeka", () -> {
        synchronized (lock) {
            firstInside.countDown();
            if (!waitOutside) ready.await(); // trzyma blokadę i czeka
        }
        if (waitOutside) ready.await();
    });
    Thread counting = start("odlicza", () -> {
        firstInside.await();
        synchronized (lock) {
            ready.countDown();
        }
    });
    waiting.join(300);
    counting.join(300);
    boolean found = ManagementFactory.getThreadMXBean().findDeadlockedThreads() != null;
    System.out.println("utknęły " + (waiting.isAlive() && counting.isAlive()) + ", wykryte " + found);
}

` + main(`test(true);  // false, false
test(false); // true, false: stoją, a narzędzie milczy
// W zrzucie wątków trzeba wtedy samemu przeczytać, kto na co czeka.`) },
    28: { prompt: 'Zrób monitor, który co 100 ms szuka zakleszczeń i każde zgłasza tylko raz. Uruchom go, po chwili zakleszcz dwa wątki i zmierz, po ilu ms przyszło zgłoszenie.', hint: 'ScheduledExecutorService i zbiór już zgłoszonych numerów wątków.', solution: imp(CDL, MF, EX, C + 'ScheduledExecutorService', TU, 'util.HashSet', 'util.Set', AI) + START + NEST + `static class DeadlockMonitor implements AutoCloseable {
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
    private final Set<Long> reported = new HashSet<>(); // używa go tylko cykl
    final CountDownLatch firstReport = new CountDownLatch(1);
    final AtomicInteger reports = new AtomicInteger();

    DeadlockMonitor() {
        scheduler.scheduleWithFixedDelay(() -> check(), 0, 100, TimeUnit.MILLISECONDS);
    }

    private void check() {
        long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads();
        if (ids == null) return;
        boolean isNew = false;
        for (long id : ids) isNew |= reported.add(id);
        if (isNew) {
            System.out.println("zakleszczonych wątków: " + ids.length);
            reports.incrementAndGet();
            firstReport.countDown();
        }
    }

    @Override
    public void close() {
        scheduler.shutdownNow();
    }
}

` + main(`try (DeadlockMonitor monitor = new DeadlockMonitor()) {
    Thread.sleep(150);
    Object a = new Object(), b = new Object();
    CountDownLatch both = new CountDownLatch(2);
    long start = System.nanoTime();
    takeBoth("jeden", a, b, both);
    takeBoth("dwa", b, a, both);
    boolean found = monitor.firstReport.await(3, TimeUnit.SECONDS);
    System.out.println("wykryte " + found + " po " + (System.nanoTime() - start) / 1_000_000 + " ms"); // zwykle do 100
    Thread.sleep(300);
    System.out.println("zgłoszeń " + monitor.reports.get()); // 1, bez powtórek
}`) },
    29: { prompt: 'Napisz finishes(scenariusz, limit): uruchamia zadania i mówi, czy wszystkie skończyły. Sprawdź nim zły i dobry przelew. Oba zadania mają zacząć dokładnie razem, 200 razy.', hint: 'Wspólny start przez CountDownLatch zwiększa szansę na błąd. Jedna nieudana próba wystarczy.', solution: imp(CDL, LI, AL) + START + `static boolean finishes(List<Task> tasks, long limitMillis) throws InterruptedException {
    CountDownLatch together = new CountDownLatch(tasks.size());
    List<Thread> threads = new ArrayList<>();
    for (Task task : tasks) {
        threads.add(start("test", () -> {
            together.countDown();
            together.await();
            task.run();
        }));
    }
    long end = System.nanoTime() + limitMillis * 1_000_000;
    for (Thread thread : threads) {
        thread.join(Math.max(1, (end - System.nanoTime()) / 1_000_000)); // join(0) czekałoby bez końca
        if (thread.isAlive()) return false;
    }
    return true;
}

static void lockBoth(Object first, Object second) {
    synchronized (first) {
        Thread.yield();
        synchronized (second) {
            // praca
        }
    }
}

static boolean safe(boolean ordered) throws InterruptedException {
    for (int i = 0; i < 200; i++) {
        Object a = new Object(), b = new Object();
        Task one = () -> {
            for (int j = 0; j < 100; j++) lockBoth(a, b);
        };
        Task two = () -> {
            for (int j = 0; j < 100; j++) lockBoth(ordered ? a : b, ordered ? b : a);
        };
        if (!finishes(List.of(one, two), 1000)) return false;
    }
    return true;
}

` + main(`System.out.println("odwrotna kolejność przeszła test: " + safe(false)); // zwykle false
System.out.println("stała kolejność przeszła test: " + safe(true)); // true
// Drugi wynik nie jest dowodem. Pewność daje zasada kolejności, a test tylko pilnuje zmian.`) },
    30: { prompt: 'Zasoby mają numery, a zadania potrzebują 1–4 z nich w dowolnej kolejności i czasem z powtórkami. Napisz withAll(zasoby, praca). Uruchom 6 wątków po 500 zadań, z czego część rzuca wyjątek.', hint: 'Usuń powtórki, posortuj po numerze, blokuj po kolei, zwalniaj w finally. Na końcu żadna blokada nie może być zajęta.', solution: imp(RL, LI, AL, 'util.Comparator', TLR, AI) + START + `static class Resource {
    final int number;
    final ReentrantLock lock = new ReentrantLock();
    int uses; // chroni lock

    Resource(int number) {
        this.number = number;
    }
}

static void withAll(List<Resource> needed, Runnable work) {
    List<Resource> sorted = needed.stream().distinct().sorted(Comparator.comparingInt(x -> x.number)).toList();
    int taken = 0;
    try {
        for (Resource resource : sorted) {
            resource.lock.lock();
            taken++;
        }
        work.run();
    } finally {
        while (taken > 0) sorted.get(--taken).lock.unlock();
    }
}

` + main(`List<Resource> all = List.of(new Resource(1), new Resource(2), new Resource(3), new Resource(4));
AtomicInteger expected = new AtomicInteger(), errors = new AtomicInteger();
Thread[] threads = new Thread[6];
for (int i = 0; i < threads.length; i++) {
    threads[i] = start("zadania" + i, () -> {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        for (int j = 0; j < 500; j++) {
            List<Resource> needed = new ArrayList<>();
            int count = random.nextInt(1, 5);
            for (int k = 0; k < count; k++) needed.add(all.get(random.nextInt(4)));
            boolean fail = j % 100 == 0;
            try {
                withAll(needed, () -> {
                    if (fail) throw new IllegalStateException("awaria");
                    for (Resource resource : needed) resource.uses++;
                    expected.addAndGet(needed.size());
                });
            } catch (IllegalStateException e) {
                errors.incrementAndGet();
            }
        }
    });
}
boolean finished = true;
for (Thread thread : threads) {
    thread.join(10_000);
    finished &= !thread.isAlive();
}
System.out.println("skończyły " + finished + ", awarii " + errors.get()); // true, 30
System.out.println("użycia zgodne " + (all.stream().mapToInt(x -> x.uses).sum() == expected.get())); // true
System.out.println("zajętych blokad " + all.stream().filter(x -> x.lock.isLocked()).count()); // 0`) },
  },
  quiz: {
    1: Q('B', 'Czym jest zakleszczenie (deadlock)?', ['Wątkiem w nieskończonej pętli', 'Wątkami, które czekają na siebie nawzajem bez końca', 'Błędem kompilacji przy dwóch blokadach', 'Bardzo wolnym wątkiem'], 'Każdy trzyma coś, czego potrzebuje inny, i nikt nie ustąpi. Sam czas tego nie rozwiąże.'),
    2: Q('C', 'Ile warunków musi zajść naraz, by powstało zakleszczenie?', ['Dwa', 'Trzy', 'Cztery', 'Wystarczy jeden'], 'To dobra wiadomość: wystarczy zepsuć jeden z nich. Najłatwiej koło czekania.'),
    3: Q('C', 'Który sposób sprawia, że wątek sam oddaje blokadę, gdy nie dostał drugiej?', ['synchronized w synchronized', 'volatile', 'tryLock() z limitem', 'join()'], 'Psuje to warunek „nikt nie odbierze blokady”. synchronized nie ma takiej możliwości.'),
    4: Q('B', 'Najprostsza pewna obrona, gdy trzeba dwóch blokad?', ['Krótka przerwa sleep() między nimi', 'Zawsze ta sama kolejność', 'Więcej wątków', 'Większa pamięć'], 'Kto przegra walkę o pierwszą, nie trzyma jeszcze nic. Koło nie ma jak powstać.'),
    5: Q('B', 'tryLock(1, SECONDS) na drugiej blokadzie zwróciło false. Co zrobić?', ['Pracować bez niej', 'Oddać pierwszą i spróbować później', 'Trzymać pierwszą i dalej próbować drugiej', 'Zakończyć program'], 'Trzymanie pierwszej nadal blokowałoby drugi wątek. Przed następną próbą odczekaj losową chwilę.'),
    6: Q('B', 'Czemu w próbnym programie zakleszczone wątki są demonami?', ['Bo demony się nie zakleszczają', 'Żeby program mógł się skończyć', 'Bo szybciej biorą blokady', 'Żeby było je widać w jstack'], 'Zwykły wątek, który stoi na zawsze, trzyma przy życiu cały program.'),
    7: Q('B', 'Czemu w takim programie main używa join(1000), a nie join()?', ['Bo join() nie działa na demonach', 'Bo main też czekałby bez końca', 'Bo limit jest obowiązkowy', 'Bo join() budzi zakleszczone wątki'], 'Po limicie isAlive() powie, czy wątek skończył.'),
    8: Q('B', 'Wątek ma blokadę i jeszcze raz wchodzi do synchronized na tym samym obiekcie. Co się stanie?', ['Zakleszczy się sam ze sobą', 'Wejdzie bez czekania', 'Dostanie wyjątek', 'Straci blokadę'], 'Java pamięta, że blokada jest jego. Dzięki temu metoda synchronized może wołać drugą.'),
    9: Q('B', 'Program stoi na serwerze. Które narzędzie pokaże zakleszczone wątki?', ['javac', 'jstack', 'jar', 'javadoc'], 'Na końcu zrzutu szukaj „Found one Java-level deadlock”. Podobny wynik da jcmd z Thread.print.'),
    10: Q('B', 'Pięciu filozofów, pięć widelców, każdy bierze lewy, potem prawy. Kiedy wszyscy utkną?', ['Gdy ktoś zje za szybko', 'Gdy każdy trzyma już lewy', 'Gdy widelców jest za dużo', 'Nigdy'], 'Każdy czeka na sąsiada i koło się zamyka. Wystarczy, że jeden zacznie od prawego.'),
    11: Q('A', 'Czym zakleszczenie różni się od długiego czekania na blokadę?', ['Nigdy się nie skończy', 'Zużywa przy tym cały procesor', 'Rzuca wyjątek', 'Dotyczy zawsze main'], 'Wolny właściciel kiedyś odda blokadę. Tu właściciel sam czeka.'),
    12: Q('D', 'Co wypisze:', ['0', '1', 'null', '2'], 'Oba wątki trzymają po jednej blokadzie i czekają na drugą, więc oba są na liście.', M(QD, 'Object a = new Object(), b = new Object();\nCountDownLatch both = new CountDownLatch(2);\nstuck(a, b, both).join(200);\nstuck(b, a, both).join(500);\nSystem.out.println(ManagementFactory.getThreadMXBean().findDeadlockedThreads().length);')),
    13: Q('C', 'A czeka na B, B czeka na C, C czeka na A. Co to jest?', ['Zwykła kolejka', 'Dwa osobne zakleszczenia', 'Zakleszczenie trzech wątków', 'Nic groźnego, bo C w końcu ustąpi'], 'Długość koła nie ma znaczenia. Ważne, że się zamyka.'),
    14: Q('B', 'A czeka na B, B czeka na C, a C pracuje. Czy to zakleszczenie?', ['Tak, trzy wątki stoją', 'Nie, C skończy i ruszy reszta', 'Tak, bo A nie ma blokady', 'Nie, bo B jest demonem'], 'To łańcuch, a nie koło. Może być wolno, ale do przodu.'),
    15: Q('A', 'transfer(from, to) bierze blokadę from, potem to. Kiedy utknie?', ['Przy przelewach w obie strony naraz', 'Przy dwóch przelewach z tego samego konta', 'Przy braku środków', 'Przy każdym przelewie'], 'Kolejność zależy od argumentów, więc dwa wywołania biorą blokady odwrotnie.'),
    16: Q('D', 'Jak naprawić transfer(from, to)?', ['Dodać sleep(10) między blokadami', 'Zamienić from i to miejscami', 'Usunąć jedną blokadę', 'Najpierw blokować konto o mniejszym numerze'], 'Zamiana miejsc tylko odwraca problem. Porządek musi wynikać z danych, a nie z wywołania.'),
    17: Q('C', 'Obiekty do zablokowania nie mają numerów. Skąd wziąć porządek?', ['Z kolejności argumentów metody', 'Z equals()', 'Nadać im numery przy tworzeniu', 'Z nazwy klasy'], 'AtomicInteger w klasie wystarczy. Jest też System.identityHashCode(), ale zdarzają się tam remisy.'),
    18: Q('B', 'Dodanie sleep() przed drugą blokadą „naprawiło” program w testach. Co naprawdę się stało?', ['Zniknęło koło czekania', 'Zmieniła się tylko szansa na błąd', 'Java sama zmieniła kolejność blokad', 'Blokady stały się szybsze'], 'Błąd wróci przy innym obciążeniu. Usuń przyczynę, a nie objaw.'),
    19: Q('A', 'Test przeszedł 1000 razy bez zakleszczenia. Co z tego wynika?', ['Niewiele, liczy się kolejność blokad w kodzie', 'Kod jest poprawny', 'Zakleszczenie jest niemożliwe na tym komputerze', 'Można usunąć blokady'], 'Czasem trafia się raz na milion. Dowodem jest zasada, której trzyma się cały kod.'),
    20: Q('D', 'Co wypisze:', ['A', 'nic, utknie', 'wyjątek', 'AB'], 'Ten sam wątek może wejść na swoją blokadę ponownie.', M('', 'Object lock = new Object();\nsynchronized (lock) {\n    System.out.print("A");\n    synchronized (lock) {\n        System.out.println("B");\n    }\n}')),
    21: Q('C', 'W synchronized wołasz listener.onChange(), czyli cudzy kod. Co grozi?', ['Kod się nie skompiluje', 'Listener dostanie kopię danych', 'Może sięgnąć po inną blokadę i zamknąć koło', 'Blokada zostanie oddana wcześniej'], 'Nie wiesz, co tam jest. Skopiuj listę pod blokadą, a wywołuj już bez niej.'),
    22: Q('B', 'Wątek trzyma blokadę i robi other.join(), a other jej potrzebuje. Skutek?', ['other dostanie ją od razu', 'Oba będą czekać bez końca', 'join() odda blokadę', 'Wyjątek'], 'Blokadę podczas czekania oddaje tylko wait(). join() i sleep() ją trzymają.'),
    23: Q('A', 'Czy zakleszczenie da się wywołać bez synchronized i Lock?', ['Tak, np. zadaniami w puli z jednym wątkiem', 'Nie, potrzebne są dwie blokady', 'Tak, ale tylko w main', 'Nie, Java na to nie pozwala'], 'Wystarczy koło czekania na cokolwiek: wątek, Future, CountDownLatch, miejsce w kolejce.'),
    24: Q('D', 'Ile zużywają procesora dwa zakleszczone wątki?', ['Cały jeden rdzeń', 'Dwa rdzenie', 'Połowę rdzenia', 'Prawie nic'], 'Śpią i czekają. Stojący program z nudzącym się procesorem to typowy objaw.'),
    25: Q('C', 'Program stoi, a jeden rdzeń jest zajęty w 100%. Czego szukać?', ['Zakleszczenia dwóch blokad', 'Braku pamięci na dysku', 'Pętli bez końca', 'Zamkniętej puli'], 'Zakleszczone wątki nie liczą. Tu ktoś kręci się w kółko i też widać to w zrzucie wątków.'),
    26: Q('B', 'Zakleszczyły się dwa z 200 wątków serwera. Co zobaczą użytkownicy?', ['Od razu stanie wszystko', 'Najpierw część żądań, potem coraz więcej stoi', 'Nic, jest 198 innych', 'Komunikat o błędzie 404'], 'Kolejne żądania dochodzą do tych samych blokad i też stają, aż zabraknie wątków.'),
    27: Q('A', 'Co wypisze:', ['true true', 'true false', 'false false', 'obie obie'], 'Oba wątki stoją, więc po limicie nadal żyją.', M(QD, 'Object a = new Object(), b = new Object();\nCountDownLatch both = new CountDownLatch(2);\nThread one = stuck(a, b, both), two = stuck(b, a, both);\none.join(200);\ntwo.join(200);\nSystem.out.println(one.isAlive() + " " + two.isAlive());')),
    28: Q('D', 'Serwer już stoi z powodu zakleszczenia. Co najpierw?', ['Usunąć logi', 'Poczekać, aż samo minie', 'Dodać wątki do puli', 'Zapisać zrzut wątków, potem zrestartować'], 'Restart przywróci działanie, ale skasuje dowody. Bez zrzutu trudno znaleźć przyczynę.'),
    29: Q('C', 'Co czytasz w jstack: waiting to lock <0x1a> which is held by "przelew-2"?', ['Wątek oddał blokadę', 'Wątek przelew-2 już nie działa', 'Wątek czeka na coś, co ma przelew-2', 'Adres pliku z błędem'], 'Idź teraz do przelew-2 i sprawdź, na co czeka on. Gdy wrócisz do początku, masz koło.'),
    30: Q('B', 'Czemu warto nadawać wątkom własne nazwy?', ['Unikają wtedy zakleszczeń', 'Zrzut wątków da się przeczytać', 'Działają szybciej', 'Java wymaga nazw przy blokadach'], '„przelew-2” mówi od razu, gdzie szukać. „Thread-37” nie mówi nic.'),
    31: Q('A', 'Czy da się w ogóle uniknąć drugiej blokady w przelewie między kontami?', ['Tak, jedną blokadą na cały bank', 'Nie, zawsze trzeba dwóch', 'Tak, używając volatile na saldach', 'Tak, usuwając saldo'], 'Prostsze i bez ryzyka, ale przelewy idą po kolei. Przy małym ruchu to dobry wybór.'),
    32: Q('D', 'Metoda A jest synchronized w klasie Order i woła metodę synchronized klasy Customer, a ta woła z powrotem Order. Co jest groźne?', ['Nic, bo każda klasa ma tylko jedną blokadę', 'Za długie nazwy metod', 'Brak pola final', 'Drugi wątek może zacząć od Customer'], 'Kolejność blokad jest tu ukryta w wywołaniach. Takie zakleszczenia najtrudniej zauważyć.'),
    33: Q('C', 'Co wypisze:', ['true true', 'true false', 'false false', 'nic, utknie'], 'Oba wątki biorą blokady w tej samej kolejności, więc oba kończą.', M('static void both(Object first, Object second) {\n    for (int i = 0; i < 1000; i++) {\n        synchronized (first) {\n            synchronized (second) {\n                Thread.onSpinWait();\n            }\n        }\n    }\n}', 'Object a = new Object(), b = new Object();\nThread one = new Thread(() -> both(a, b)), two = new Thread(() -> both(a, b));\none.start();\ntwo.start();\none.join();\ntwo.join();\nSystem.out.println(one.isAlive() + " " + two.isAlive());')),
    34: Q('B', 'Czy kolejność oddawania dwóch blokad może spowodować zakleszczenie?', ['Tak, trzeba oddawać odwrotnie', 'Nie, liczy się kolejność brania', 'Tak, jeśli obie są typu ReentrantLock', 'Nie, bo oddaje je Java'], 'Oddawanie na nic nie czeka. Odwrotna kolejność to po prostu czytelny zwyczaj.'),
    35: Q('A', 'Trzy wątki, pary blokad: A i B, B i C, C i A. Którą parę odwrócić, by nie było koła?', ['Tylko ostatnią: A i C', 'Wszystkie trzy', 'Żadnej, to bezpieczne', 'Pierwszą i drugą'], 'Wtedy każdy bierze blokady w porządku A, B, C.'),
    36: Q('D', 'Metoda sumuje salda wszystkich kont, blokując każde. Jak ma je brać, by nie zakleszczyć się z przelewami?', ['Od największego salda', 'W losowej kolejności', 'Od ostatniego konta', 'W tej samej kolejności co przelewy'], 'Zasada musi obowiązywać w całym programie. Jedno miejsce z inną kolejnością wystarczy do błędu.'),
    37: Q('C', 'Przelew z konta na to samo konto przy blokadach synchronized. Czy utknie?', ['Tak, zawsze', 'Tak, gdy numer jest parzysty', 'Nie, to ta sama blokada i ten sam wątek', 'Nie, bo nie ma pieniędzy'], 'Sprawdź jednak from == to na początku, bo taki przelew zwykle jest pomyłką.'),
    38: Q('B', 'Ten sam wątek dwa razy woła semaphore.acquire() na Semaphore(1). Co się stanie?', ['Wejdzie, bo to jego pozwolenie', 'Będzie czekał bez końca', 'Dostanie wyjątek', 'Semafor doda pozwolenie'], 'Semafor nie wie, kto wziął pozwolenie. Tu jeden wątek zakleszcza się sam.'),
    39: Q('A', 'Dwa wątki wycofują się i próbują znów w tym samym rytmie. Co dodać?', ['Losową długość przerwy', 'Trzeci wątek do pomocy', 'Dłuższą blokadę', 'Drugi tryLock()'], 'Bez tego mogą spotykać się przy każdej próbie. Pracują, a nic nie robią.'),
    40: Q('D', 'Co wypisze:', ['true', 'nic, utknie', 'wyjątek', 'false'], 'Blokadę trzyma main, a tryLock() nie czeka, tylko od razu odmawia.', M('', 'ReentrantLock lock = new ReentrantLock();\nlock.lock();\nThread other = new Thread(() -> System.out.println(lock.tryLock()));\nother.start();\nother.join();\nlock.unlock();')),
    41: Q('C', 'Dwie transakcje w bazie: jedna zmienia wiersz 1, potem 2, druga odwrotnie. Co zrobi większość baz?', ['Będą czekać na siebie bez końca', 'Połączą obie zmiany', 'Wycofają jedną z błędem', 'Usuną oba wiersze'], 'Baza sama wykrywa koło. Twój program musi złapać ten błąd i powtórzyć transakcję.'),
    42: Q('B', 'Jak zmniejszyć liczbę zakleszczeń w bazie?', ['Dłuższe transakcje', 'Zmieniać wiersze w stałej kolejności, np. po id', 'Więcej połączeń', 'Usunąć klucz główny'], 'To dokładnie ta sama zasada co z blokadami w Javie. Pomagają też krótkie transakcje.'),
    43: Q('A', 'W bloku synchronized program czeka 30 s na obcy serwis. Czy to zakleszczenie?', ['Nie, ale wygląda podobnie i też blokuje innych', 'Tak, każde czekanie nim jest', 'Nie, i nikomu nie przeszkadza', 'Tak, bo serwis też ma blokady'], 'Po odpowiedzi wszystko ruszy. Mimo to rozmowę z siecią wynieś poza blokadę.'),
    44: Q('D', 'Która zmiana usuwa warunek „trzyma jedną i czeka na drugą”?', ['Wątki jako demony', 'Dłuższy limit w join()', 'Nazwy wątków', 'Oddanie pierwszej przed wzięciem drugiej'], 'Uważaj tylko, czy między blokadami dane mogą się rozjechać.'),
    45: Q('C', 'Co wypisze:', ['WAITING', 'RUNNABLE', 'BLOCKED', 'TERMINATED'], 'Ten stan znaczy: wątek stoi przed wejściem do synchronized.', M('', 'Object lock = new Object();\nThread other = new Thread(() -> {\n    synchronized (lock) {\n        Thread.onSpinWait();\n    }\n});\nsynchronized (lock) {\n    other.start();\n    Thread.sleep(200);\n    System.out.println(other.getState());\n}')),
    46: Q('B', 'Dwie blokady zawsze bierze się razem. Co warto rozważyć?', ['Dodać trzecią', 'Zastąpić je jedną', 'Zamienić je w volatile', 'Brać je w losowej kolejności'], 'Druga nic nie daje, a dodaje ryzyko. Mniej blokad to mniej miejsc na pomyłkę.'),
    47: Q('A', 'Czy ConcurrentHashMap chroni przed zakleszczeniem?', ['Pomaga, bo nie trzymasz własnych blokad', 'Tak, w każdym programie z wieloma wątkami', 'Nie, sama je powoduje przy odczycie', 'Tak, bo ma tylko jeden wątek'], 'Gotowe klasy zmniejszają liczbę blokad w Twoim kodzie. Wolny kod w compute() nadal może zaszkodzić.'),
    48: Q('D', 'Która para operacji pod blokadą jest najbardziej ryzykowna?', ['Dodawanie i mnożenie', 'Odczyt pola i zapis pola', 'if i return', 'Wywołanie cudzego kodu i czekanie na inny wątek'], 'Obie mogą zależeć od czegoś, co potrzebuje Twojej blokady.'),
    49: Q('C', 'Zadanie w puli bierze blokadę i czeka na Future innego zadania, które też jej chce. Co powiesz w recenzji?', ['Dodaj więcej wątków do puli', 'Użyj submit() zamiast execute()', 'Odbierz wynik, zanim weźmiesz blokadę', 'Zmień nazwę blokady'], 'Więcej wątków nie pomoże, bo drugie zadanie i tak stanie na blokadzie.'),
    50: Q('B', 'ThreadMXBean nie znalazł zakleszczenia, a wątki stoją. Możliwe?', ['Nie, narzędzie widzi wszystko', 'Tak, np. gdy czekają na CountDownLatch', 'Nie, musiałby być wyjątek', 'Tak, ale tylko w main'], 'Latch, semafor czy kolejka nie mają właściciela. Koło trzeba wtedy odczytać samemu ze zrzutu.'),
    51: Q('A', 'Blokada na literale: synchronized ("LOCK") w dwóch niezwiązanych klasach. Co jest nie tak?', ['To ten sam obiekt, więc klasy blokują się nawzajem', 'Tekstów nie wolno blokować', 'Każda klasa ma inny obiekt', 'Blokada nie działa'], 'Takie same literały to jeden obiekt w całym programie. Użyj private final Object lock = new Object().'),
    52: Q('D', 'Co wypisze:', ['BLOCKED', 'RUNNABLE', 'NEW', 'WAITING'], 'Na ReentrantLock wątek jest uśpiony inaczej niż przed synchronized, stąd inny stan.', M('', 'ReentrantLock lock = new ReentrantLock();\nlock.lock();\nThread other = new Thread(() -> {\n    lock.lock();\n    lock.unlock();\n});\nother.start();\nThread.sleep(200);\nSystem.out.println(other.getState());\nlock.unlock();')),
    53: Q('C', 'W zrzucie widzisz 50 wątków BLOCKED na jednej blokadzie, a jej właściciel jest RUNNABLE. Co to znaczy?', ['Zakleszczenie 51 wątków', 'Błąd narzędzia', 'Wąskie gardło: właściciel długo pracuje', 'Pula jest zamknięta'], 'Nie ma koła, więc nie ma zakleszczenia. Skróć to, co dzieje się pod blokadą.'),
    54: Q('B', 'Zakleszczonego wątku czekającego na synchronized nie da się:', ['Zobaczyć w jstack', 'Obudzić przez interrupt()', 'Nazwać', 'Uruchomić wcześniej jako demona'], 'Przerwanie tylko ustawi flagę. ReentrantLock ma do tego lockInterruptibly().'),
    55: Q('A', 'Ustalono: blokady bierzemy w kolejności konto, historia, raport. Gdzie to zapisać?', ['Przy blokadach w kodzie i w teście', 'W nazwie wątku', 'W głowie autora', 'W pliku z hasłami'], 'Za rok ktoś doda czwartą blokadę. Bez zapisanej zasady wybierze kolejność przypadkiem.'),
    56: Q('D', 'Pierwsza blokada wzięta przez lock(), a druga przez tryLock() bez limitu. Czy może powstać koło?', ['Tak, zawsze', 'Tak, przy trzech wątkach', 'Tak, gdy blokady są uczciwe', 'Nie, jeśli po odmowie oddajesz pierwszą'], 'Nikt nie czeka, trzymając blokadę. Uważaj tylko na próby bez końca.'),
    57: Q('C', 'Kod oddaje pierwszą blokadę po nieudanym tryLock(), ale nie robi tego po wyjątku. Skutek?', ['Żaden', 'Druga blokada się otworzy', 'Pierwsza zostanie zajęta na zawsze', 'Wyjątek zniknie'], 'Wszyscy następni będą na nią czekać. Oddawaj w finally.'),
    58: Q('B', 'Co wypisze:', ['true', 'false', 'wyjątek', 'nic, utknie'], 'Main trzyma blokadę, której drugi wątek potrzebuje, by odliczyć. Uratował nas limit w await().', M('', 'Object lock = new Object();\nCountDownLatch latch = new CountDownLatch(1);\nsynchronized (lock) {\n    new Thread(() -> {\n        synchronized (lock) {\n            latch.countDown();\n        }\n    }).start();\n    System.out.println(latch.await(100, TimeUnit.MILLISECONDS));\n}')),
    59: Q('A', 'Czemu limit czasu przy czekaniu to dobry nawyk?', ['Zamiast wiecznego zastoju dostajesz błąd do obsłużenia', 'Limit przyspiesza blokady', 'Bez limitu kod się nie kompiluje', 'Limit usuwa koło czekania z kodu'], 'Przyczynę i tak trzeba naprawić, ale reszta programu działa dalej.'),
    60: Q('D', 'Filozofowie: przy stole może siąść najwyżej 4 z 5. Czemu to wystarcza?', ['Zostaje więcej jedzenia', 'Czwarty filozof nie potrzebuje widelców', 'Semafor liczy widelce', 'Ktoś zawsze dostanie oba widelce'], 'Pięć widelców na cztery osoby: jedna ma komplet, zje i odda.'),
    61: Q('C', 'Który z tych kodów nie może się zakleszczyć?', ['Dwie blokady w kolejności argumentów', 'join() pod blokadą, której chce tamten wątek', 'Jedna blokada i krótka praca bez wywołań na zewnątrz', 'get() na zadaniu z tej samej, małej puli'], 'Kto trzyma jedną blokadę i na nic nie czeka, zawsze ją odda.'),
    62: Q('B', 'Serwer zakleszcza się raz na miesiąc. Jaki monitoring pomoże?', ['Pomiar wolnego dysku', 'Cykliczne sprawdzanie findDeadlockedThreads()', 'Liczenie linii kodu', 'Restart co godzinę'], 'Alarm z nazwami wątków przychodzi po minucie, a nie po telefonie od klienta.'),
    63: Q('A', 'Klasa ma dwie metody synchronized i jedną blokadę (this). Czy mogą zakleszczyć się nawzajem?', ['Nie, dopóki nie sięgają po inną blokadę', 'Tak, bo są dwie metody', 'Tak, przy dwóch wątkach', 'Nie, bo działają na kopii'], 'Do koła na blokadach potrzeba co najmniej dwóch różnych.'),
    64: Q('D', 'Dwa konta mają przez pomyłkę ten sam numer. Co z zasadą „od mniejszego”?', ['Działa jak zwykle', 'Rzuci wyjątek', 'Zawsze wybierze to samo konto', 'Kolejność znów zależy od argumentów'], 'Przy remisie warunek from.id < to.id jest fałszywy w obie strony. Numery muszą być różne.'),
    65: Q('C', 'Co wypisze:', ['0', '[]', 'null', 'wyjątek'], 'Gdy nie ma zakleszczenia, metoda nie zwraca pustej tablicy, tylko null. Sprawdź to przed pętlą.', M('', 'long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads();\nSystem.out.println(ids);')),
    66: Q('B', 'Zakleszczenie czy wyścig: licznik czasem pokazuje za mało, ale program działa.', ['Zakleszczenie', 'Wyścig', 'Oba naraz', 'Żadne z nich'], 'Wyścig psuje dane po cichu. Zakleszczenie zatrzymuje pracę.'),
    67: Q('A', 'Usunięto blokady, żeby nie było zakleszczeń. Co teraz grozi?', ['Zepsute dane', 'Większe zużycie pamięci', 'Wolniejszy start programu', 'Nic, kod jest prostszy'], 'Zamieniono jeden błąd na drugi, trudniejszy do zauważenia. Popraw kolejność, a nie usuwaj ochrony.'),
    68: Q('D', 'Jaki kod najłatwiej sprawdzić pod kątem zakleszczeń?', ['Taki z wieloma małymi blokadami', 'Taki, w którym każda klasa blokuje inną', 'Taki z sleep() między blokadami', 'Taki, w którym nikt nie trzyma dwóch blokad'], 'Wystarczy jedna zasada do pilnowania. Dlatego zaczynaj od prostych blokad.'),
    69: Q('C', 'Obie blokady są typu ReadWriteLock i oba wątki tylko czytają. Czy A–B i B–A może utknąć?', ['Tak, zawsze', 'Nie, bo odczytu nie trzeba blokować', 'Zwykle nie, ale czekający pisarz może to zmienić', 'Tak, bo czytać może jeden'], 'Pisarz w kolejce może zatrzymać nowych czytających i koło się zamknie. Zasada kolejności obowiązuje i tu.'),
    70: Q('B', 'Dwie kolejki z limitem: A wkłada do pierwszej i czeka na drugą, B odwrotnie, a obie są pełne. Co to jest?', ['Błąd kompilacji', 'Zakleszczenie bez blokad w Twoim kodzie', 'Zwykła praca kolejek', 'Wyścig danych'], 'Oba wątki stoją w put() i nikt nie woła take(). Wydziel osobne wątki do wkładania i wyjmowania.'),
    71: Q('A', 'Co wypisze:', ['200', '100', 'różnie', 'nic, utknie'], 'Numery ustalają jedną kolejność, a przelewy nie zmieniają sumy.', M('static final int[] BALANCE = {100, 100};\nstatic final Object[] LOCKS = {new Object(), new Object()};\n\nstatic void transfer(int from, int to) {\n    synchronized (LOCKS[Math.min(from, to)]) {\n        synchronized (LOCKS[Math.max(from, to)]) {\n            BALANCE[from]--;\n            BALANCE[to]++;\n        }\n    }\n}', 'Thread one = new Thread(() -> {\n    for (int i = 0; i < 5000; i++) transfer(0, 1);\n});\nThread two = new Thread(() -> {\n    for (int i = 0; i < 5000; i++) transfer(1, 0);\n});\none.start();\ntwo.start();\none.join();\ntwo.join();\nSystem.out.println(BALANCE[0] + BALANCE[1]);')),
    72: Q('D', 'Program potrzebuje trzech blokad, ale poznaje je po kolei w trakcie pracy. Co zostaje?', ['Tylko synchronized', 'Zgadywanie kolejności', 'volatile na polach', 'tryLock z wycofaniem albo jedna większa blokada'], 'Stałej kolejności nie ustalisz, gdy nie wiesz z góry, czego będziesz potrzebować.'),
    73: Q('C', 'Co jest lepszym testem na zakleszczenie?', ['Jeden wątek i jedno wywołanie', 'Sprawdzenie, że każda metoda ma synchronized', 'Wiele wątków w obie strony i limit czasu', 'Test bez limitu czasu'], 'Bez limitu test, który utknie, zawiesi cały zestaw testów zamiast pokazać błąd.'),
    74: Q('B', 'Zrzut wątków zrobiono raz. Czemu warto zrobić go trzy razy co kilka sekund?', ['Pierwszy bywa pusty', 'Widać, które wątki naprawdę stoją w miejscu', 'Tak wymaga jstack', 'Zakleszczenie wtedy znika'], 'Wątek w tej samej linii w trzech zrzutach prawdopodobnie stoi. Jeden zrzut to tylko chwila.'),
    75: Q('A', 'Pod blokadą zapisujesz log do pliku. Czym to grozi?', ['Dłuższym czekaniem innych', 'Zawsze zakleszczeniem dwóch wątków', 'Utratą blokady', 'Niczym'], 'Dysk jest wolny, a biblioteka logów ma też własne blokady. Zapisz log po wyjściu z bloku.'),
    76: Q('D', 'Która zmiana kodu może wprowadzić zakleszczenie, choć nie dodaje żadnej blokady?', ['Zmiana nazwy zmiennej', 'Dodanie komentarza', 'Usunięcie importu', 'Wywołanie metody synchronized innej klasy pod blokadą'], 'Druga blokada jest ukryta w wołanej metodzie. Dlatego opisuj w klasie, że metoda blokuje.'),
    77: Q('C', 'Co wypisze:', ['nic, utknie', 'koniec', 'przerwany koniec', 'koniec przerwany'], 'Przerwany wątek rezygnuje z czekania i oddaje swoją blokadę, więc drugi kończy.', M('static Thread start(ReentrantLock first, ReentrantLock second, CountDownLatch both) {\n    Thread thread = new Thread(() -> {\n        first.lock();\n        try {\n            both.countDown();\n            both.await();\n            second.lockInterruptibly();\n            System.out.println("koniec");\n            second.unlock();\n        } catch (InterruptedException e) {\n            System.out.print("przerwany ");\n        } finally {\n            first.unlock();\n        }\n    });\n    thread.setDaemon(true);\n    thread.start();\n    return thread;\n}', 'ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();\nCountDownLatch both = new CountDownLatch(2);\nThread one = start(a, b, both), two = start(b, a, both);\nThread.sleep(200);\none.interrupt();\none.join();\ntwo.join();')),
    78: Q('B', 'Obiekt w konstruktorze uruchamia wątek i czeka na niego, a wątek używa pola static tej samej, właśnie ładowanej klasy. Co grozi?', ['Pole będzie miało dwie wartości', 'Utknięcie przy ładowaniu klasy', 'Błąd kompilacji', 'Nic'], 'Ładowanie klasy też ma blokadę. W blokach static nie uruchamiaj wątków, na które czekasz.'),
    79: Q('A', 'Czy wątki wirtualne chronią przed zakleszczeniem?', ['Nie, zasady blokad są te same', 'Tak, bo są lekkie', 'Tak, bo nie używają blokad', 'Nie da się w nich użyć blokad'], 'Czeka się taniej, ale nadal bez końca.'),
    80: Q('D', 'Która poprawka dotyczy objawu, a nie przyczyny?', ['Stała kolejność blokad', 'Jedna blokada zamiast dwóch', 'Powiadamianie poza blokadą', 'Nocny restart serwera'], 'Restart kupuje czas. Znajdź w zrzucie koło i je przerwij.'),
    81: Q('C', 'Wątki A i B stoją. Który z nich ma błąd?', ['Zawsze ten, który ruszył później', 'Zawsze ten z wyższym numerem', 'Osobno żaden, błąd jest w braku wspólnej zasady', 'Ten, który ma dłuższy kod'], 'Każdy kawałek czytany osobno wygląda dobrze. Dlatego patrz na oba naraz.'),
    82: Q('B', 'Konto ma prywatną blokadę i metodę transferTo(other). Czemu trudno tu zachować kolejność?', ['Prywatnej blokady nie da się zająć', 'Każde konto widzi tylko siebie i zaczyna od siebie', 'Metoda nie może mieć argumentu', 'Blokada działa tylko dla static'], 'Przenieś przelew do klasy Bank, która widzi oba konta i wybiera kolejność.'),
    83: Q('A', 'Ile par blokad trzeba sprawdzić, gdy cały program trzyma się jednej kolejności?', ['Żadnej, zasada wystarcza', 'Wszystkie możliwe pary po kolei', 'Tylko największe', 'Połowę'], 'W porządku od najmniejszej do największej nikt nie czeka „wstecz”, więc koło nie powstanie.'),
    84: Q('D', 'Pula połączeń ma 10 miejsc. Każde z 10 żądań wzięło jedno połączenie i prosi o drugie. Co się stanie?', ['Pula doda połączenia', 'Pierwsze żądanie dostanie drugie', 'Żądania podzielą się połączeniami', 'Wszystkie będą czekać'], 'Zakleszczenie na zwykłym liczniku zasobów. Bierz jedno połączenie na żądanie i ustaw limit czekania.'),
    85: Q('C', 'Co jest dobrym komentarzem przy dwóch blokadach?', ['// uwaga', '// nie ruszać', '// kolejność: najpierw account, potem history', '// blokada 1 i blokada 2'], 'Mówi następnej osobie dokładnie to, co musi zachować.'),
    86: Q('B', 'Czy finally z unlock() chroni przed zakleszczeniem dwóch wątków w kole?', ['Tak, w każdym przypadku', 'Nie, bo do finally nigdy nie dojdą', 'Tak, jeśli jest w obu wątkach', 'Nie, bo finally działa tylko z synchronized'], 'Oba stoją wcześniej, na drugim lock(). finally chroni przed zgubieniem blokady po wyjątku.'),
    87: Q('A', 'Dwa mikroserwisy: A przy żądaniu pyta B, a B pyta A. Oba mają po 10 wątków. Co może się zdarzyć przy dużym ruchu?', ['Wszystkie wątki obu będą czekać na siebie', 'Serwisy połączą się w jeden', 'Nic, sieć nie ma blokad', 'B odpowie zamiast A'], 'To zakleszczenie między programami i żaden jstack go nie nazwie. Pomagają limity czasu i brak pytań w obie strony.'),
    88: Q('D', 'W zadaniu masz listę zasobów do zablokowania, czasem z powtórkami. Co zrobić przed braniem?', ['Pomieszać ją', 'Odwrócić', 'Wziąć tylko pierwszy z powtórzonych', 'Usunąć powtórki i posortować'], 'Sortowanie daje wspólną kolejność, a brak powtórek upraszcza oddawanie.'),
    89: Q('C', 'Czemu nie sortować kont po saldzie?', ['Saldo jest liczbą', 'Sortowanie jest wolne', 'Saldo się zmienia, więc kolejność też', 'Konta mogą mieć różne salda'], 'Dwa wątki mogłyby zobaczyć inny porządek. Klucz kolejności musi być stały i niepowtarzalny.'),
    90: Q('B', 'Co odróżnia wait() od sleep() pod blokadą?', ['wait() trwa krócej', 'wait() na czas czekania oddaje blokadę', 'sleep() oddaje blokadę', 'Nic'], 'wait() oddaje jednak tylko tę jedną. Gdy trzymasz też drugą, nadal możesz kogoś zatrzymać.'),
    91: Q('A', 'Wątek trzyma A i B, i woła b.wait(). Kto może mieć kłopot?', ['Ten, kto potrzebuje A, by zawołać notify()', 'Nikt, wait() oddaje wszystkie blokady', 'Tylko main', 'Ten, kto czeka na B'], 'Oddane zostaje tylko B. A nadal jest zajęte i koło może się zamknąć.'),
    92: Q('D', 'Która informacja z raportu jest najważniejsza do naprawy?', ['Ilość wolnej pamięci', 'Godzina uruchomienia', 'Wersja systemu', 'Linie kodu, w których każdy wątek trzyma i czeka'], 'Prowadzą prosto do dwóch miejsc, w których kolejność jest różna.'),
    93: Q('C', 'Co znaczy zasada „krótko i bez cudzego kodu” dla bloku synchronized?', ['Nazwy mają być krótkie', 'Nie używać bibliotek', 'Tylko praca na chronionych danych', 'Jedna linia w metodzie'], 'Dane przygotuj wcześniej, a skutki, np. wysyłkę, zrób po wyjściu.'),
    94: Q('B', 'Program używa tylko List.of(), rekordów i zadań zwracających wyniki. Jakie jest ryzyko zakleszczenia na blokadach?', ['Duże, bo rekordy mają blokady', 'Żadne, bo blokad nie potrzebuje', 'Takie samo jak w każdym programie', 'Duże, bo listy są niezmienne'], 'Najlepsza blokada to ta, której nie trzeba. Uważaj już tylko na zadania czekające na siebie.'),
    95: Q('A', 'Które pytanie zadasz najpierw, widząc zagnieżdżone synchronized?', ['Czy gdzieś indziej kolejność jest odwrotna?', 'Czy można dodać trzecią?', 'Czy metoda ma dobrą nazwę?', 'Czy obiekt jest duży?'], 'Wyszukaj w całym projekcie użycia obu blokad.'),
    96: Q('D', 'Po limicie czekania program zgłasza błąd „nie udało się zablokować konta”. Co zrobić z przelewem?', ['Uznać za wykonany', 'Usunąć konto', 'Powtarzać bez przerwy i bez końca', 'Niczego nie zmieniać i ponowić później'], 'Ważne, by przed błędem nie ruszyć żadnego salda. Wtedy ponowienie jest bezpieczne.'),
    97: Q('C', 'Czemu zakleszczenia częściej wychodzą na serwerze niż na laptopie?', ['Serwer ma inną Javę', 'Laptop ma mniej pamięci i wolniejszy dysk', 'Jest tam więcej wątków i ruchu naraz', 'Na laptopie blokady nie działają'], 'Im więcej jednoczesnych wywołań, tym łatwiej o złą chwilę.'),
    98: Q('B', 'Cztery warunki zakleszczenia, a Ty używasz stałej kolejności. Który psujesz?', ['Jeden właściciel naraz', 'Koło czekania', 'Trzymanie i czekanie', 'Brak odbierania'], 'Wątki nadal trzymają jedną i czekają na drugą, ale tylko „do przodu”.'),
    99: Q('A', 'Recenzja: „to się prawie nigdy nie zdarzy”. Co odpowiesz przy milionie wywołań dziennie?', ['Prawie nigdy to wtedy może być raz w tygodniu', 'Masz rację, zostawmy', 'Dodajmy sleep()', 'Zmniejszmy liczbę testów'], 'A każde zdarzenie zatrzymuje serwer do czasu restartu.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Zakleszczenie samo mija po czasie', 'Dwie blokady są zawsze błędem', 'Test bez zakleszczenia dowodzi poprawności', 'Jedna blokada naraz albo stała kolejność'], 'A gdy program już stoi, zrzut wątków pokaże koło.'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [4, 15, 16, 98], svg: ['warstwy', { title: 'Dwa przelewy naraz między kontami 1 i 2',
      alt: 'Według argumentów: pierwszy bierze 1 i 2, drugi 2 i 1, utknięcie. Według numeru: oba 1 i 2.',
      rows: [{ name: 'według argumentów', desc: '1 → 2 bierze 1, 2, a 2 → 1 bierze 2, 1', tag: 'utkną', tone: 'no' }, { name: 'od mniejszego', desc: 'oba biorą 1, potem 2', tag: 'bezpiecznie', tone: 'ok' }], note: 'Przegrany czeka na konto 1 i niczego jeszcze nie trzyma.' }] },
    { plik: 'q-lancuch', pytania: [13, 14, 53], svg: ['warstwy', { title: 'Łańcuch czy koło?',
      alt: 'A czeka na B, B na C, C pracuje: ruszy. A na B, B na C, C na A: nigdy.',
      rows: [{ name: 'łańcuch', desc: 'A czeka na B, B czeka na C, a C pracuje', tag: 'ruszy', tone: 'ok' }, { name: 'koło', desc: 'A czeka na B, B czeka na C, C czeka na A', tag: 'nigdy', tone: 'no' }], note: 'W zrzucie wątków idź po właścicielach. Wróciłeś do początku? To koło.' }] },
    { plik: 'q-wycofanie', pytania: [5, 39, 56], svg: ['przeplyw', { title: 'tryLock: ustąp i spróbuj później',
      alt: 'Weź pierwszą, spróbuj drugą, odmowa, oddaj pierwszą, losowa przerwa.',
      steps: [{ code: 'pierwsza', lines: ['mam'], tone: 'ok' }, { code: 'tryLock()', lines: ['druga zajęta,', 'odmowa'], tone: 'no' }, { code: 'unlock()', lines: ['oddaję', 'pierwszą'], tone: 'net' }, { code: 'przerwa', lines: ['losowa,', 'potem od nowa'], tone: 'host' }],
      note: 'Bez oddania pierwszej drugi wątek nadal by stał.' }] },
    { plik: 'q-filozofowie', pytania: [10, 60], svg: ['przeplyw', { title: 'Pięciu filozofów, każdy ma lewy widelec',
      alt: 'Filozof 0 chce widelca 1, 1 chce 2, 2 chce 3, 3 chce 4, 4 chce 0.',
      steps: [{ code: 'filozof 0', lines: ['ma 0,', 'chce 1'], tone: 'no' }, { code: 'filozof 1', lines: ['ma 1,', 'chce 2'], tone: 'no' }, { code: 'filozof 2', lines: ['ma 2,', 'chce 3'], tone: 'no' }, { code: 'filozof 3', lines: ['ma 3,', 'chce 4'], tone: 'no' }, { code: 'filozof 4', lines: ['ma 4,', 'chce 0'], tone: 'no' }],
      note: 'Gdy ostatni zacznie od widelca 0, koło się nie zamknie.' }] },
    { plik: 'q-objawy', pytania: [24, 25, 43, 66], svg: ['warstwy', { title: 'Program źle działa. Co to może być?',
      alt: 'Zakleszczenie: stoi, procesor wolny. Pętla: stoi, procesor zajęty. Wyścig: działa, złe dane.',
      rows: [{ name: 'zakleszczenie', desc: 'stoi, procesor się nudzi', tag: 'jstack', tone: 'no' }, { name: 'pętla bez końca', desc: 'stoi, rdzeń zajęty w 100%', tag: 'jstack', tone: 'host' }, { name: 'wolny zasób', desc: 'w końcu rusza, np. po odpowiedzi z sieci', tag: 'limit czasu', tone: 'net' }, { name: 'wyścig', desc: 'działa, ale wyniki są czasem złe', tag: 'ochrona danych', tone: 'vio' }], note: 'Zrób kilka zrzutów wątków, zanim zrestartujesz program.' }] },
  ],
};
