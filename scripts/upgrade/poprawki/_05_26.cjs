// 05/26 Livelock
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', CB = C + 'CyclicBarrier', CDL = C + 'CountDownLatch', RL = C + 'locks.ReentrantLock', AI = C + 'atomic.AtomicInteger', TLR = C + 'ThreadLocalRandom', MF = 'lang.management.ManagementFactory', AL = 'util.ArrayList', LI = 'util.List', RND = 'util.Random', TU = C + 'TimeUnit', CHM = C + 'ConcurrentHashMap', MAP = 'util.Map', EX = C + 'Executors', SES = C + 'ScheduledExecutorService';
const START = `interface Task {
    void run() throws Exception;
}

// wątek-demon: gdy nie skończy, program i tak się zamknie
static Thread start(String name, Task task) {
    Thread thread = new Thread(() -> {
        try {
            task.run();
        } catch (Exception e) {
            System.out.println(name + ": " + e);
        }
    }, name);
    thread.setDaemon(true);
    thread.start();
    return thread;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zakleszczone wątki stoją. Bywa odwrotnie: wątki pracują bez przerwy, a robota nie posuwa się ani o krok. To livelock. Zobaczysz, skąd się bierze i jak go przerwać.' },
    { naglowek: 'Czym jest livelock', nowyNaglowek: 'Praca bez postępu (livelock)', tekst: 'Wątki reagują na siebie nawzajem i ciągle zaczynają od nowa. Każdy coś robi: próbuje, wycofuje się, próbuje znów. Procesor jest zajęty, logi rosną, a gotowych zadań **nie przybywa**.' },
    { naglowek: 'Livelock jako dwie uprzejme osoby na korytarzu', nowyNaglowek: 'Dwie uprzejme osoby', tekst: 'Idziecie naprzeciw siebie korytarzem. Obie osoby ustępują w lewo i znów stoją twarzą w twarz. Potem obie w prawo. Nikt nie stoi w miejscu, a nikt nie przeszedł. Wystarczy, że jedna powie: „Pani pierwsza”.' },
    { naglowek: 'Deadlock vs Livelock — kluczowa różnica', nowyNaglowek: 'Czym to się różni od zakleszczenia?', tekst: 'Efekt dla użytkownika jest ten sam: nic się nie kończy. Objawy są jednak inne:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Zakleszczenie czy livelock?',
      alt: 'Zakleszczenie: wątki śpią, procesor wolny, logi milczą. Livelock: wątki pracują, procesor zajęty, logi pełne prób.',
      rows: [{ name: 'zakleszczenie', desc: 'wątki śpią, w logach cisza', tag: 'BLOCKED', tone: 'no' }, { name: 'livelock', desc: 'ciągłe próby i wycofania, logi rosną', tag: 'RUNNABLE', tone: 'host' }, { name: 'zdrowy program', desc: 'przybywa skończonych zadań', tag: 'postęp', tone: 'ok' }], note: 'Mierz skończone zadania, a nie zajętość procesora.' }] } },
    { naglowek: 'Demonstracja livelocka — symetryczne ustępowanie', nowyNaglowek: 'Praktyka: obaj ustępują', tekst: 'Dwa wątki biorą blokady odwrotnie. Dzięki `tryLock()` się nie zakleszczą, ale mogą mijać się bez końca:', kod: `while (true) {
    first.lock();
    if (second.tryLock()) break; // mam obie
    first.unlock();              // ustępuję...
}                                // ...i od razu znów to samo`, grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Oba wątki w tym samym rytmie',
      alt: 'Oba biorą pierwszą, obu nie udaje się druga, oba oddają, oba zaczynają od nowa.',
      steps: [{ code: 'lock()', lines: ['oba mają', 'pierwszą'], tone: 'net' }, { code: 'tryLock()', lines: ['drugą ma', 'ten drugi'], tone: 'no' }, { code: 'unlock()', lines: ['oba', 'ustępują'], tone: 'host' }, { code: 'od nowa', lines: ['znowu oba', 'naraz'], tone: 'no' }],
      note: 'Trzeba zepsuć ten wspólny rytm albo ustalić pierwszeństwo.' }] } },
    { naglowek: 'Naprawa: jasna reguła „kto ustępuje”', nowyNaglowek: 'Praktyka: losowa przerwa', tekst: 'Każdy czeka inną chwilę, więc jeden zdąży wziąć obie blokady. Próby mają limit:', kod: `for (int attempt = 1; attempt <= 10; attempt++) {
    if (tryBoth()) return;
    Thread.sleep(ThreadLocalRandom.current().nextInt(50));
}
throw new IllegalStateException("nie udało się po 10 próbach");` },
    { naglowek: 'Jak zdiagnozować i naprawić livelock', nowyNaglowek: 'Jak rozpoznać?', tekst: '- Procesor zajęty, a wyników brak.\n- W logach w kółko to samo: „konflikt, ponawiam”.\n- Kilka zrzutów wątków pokazuje te same metody z ponawianiem.\n- Licznik prób rośnie, a licznik gotowych stoi.\n\nŻadne narzędzie Javy nie powie wprost „livelock”. Dlatego **licz skończone zadania**.' },
    { naglowek: 'Livelock często powstaje jako „naiwna naprawa” deadlocka', nowyNaglowek: 'Skąd się bierze?', tekst: 'Często z naprawiania zakleszczenia: zamiast czekać, wątek ustępuje i próbuje znów. To dobry pomysł, ale gdy **wszyscy ustępują tak samo**, nikt nie przejdzie. Bezpieczniejsza jest stała kolejność blokad, bo wtedy ustępować nie trzeba.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zadanie z błędem wraca na początek kolejki i blokuje resztę.\n- Tysiąc klientów ponawia połączenie w tej samej sekundzie.\n- Dwa programy na zmianę poprawiają to samo ustawienie.\n- Dwie automatyczne skrzynki odpowiadają sobie na listy.\n- Transakcje w bazie ciągle wchodzą w konflikt i zaczynają od nowa.' },
    { naglowek: 'Pułapka: symetryczna, deterministyczna reakcja na kolizję', nowyNaglowek: 'Pułapki', tekst: '- Stała przerwa: oba wątki obudzą się razem.\n- Ponawianie bez limitu: błąd stały będzie powtarzany wiecznie.\n- Zajęty procesor wygląda jak ciężka praca.\n- `Thread.yield()` nie psuje wspólnego rytmu.\n- Losowa przerwa nie naprawi złego zadania, tylko konflikt.' },
    { naglowek: 'Stały czas oczekiwania — gwarancja powtórzenia kolizji', nowyNaglowek: 'Źle: stała przerwa, brak limitu', tekst: 'Kto zderzył się raz, po 50 ms zderzy się znowu:', kod: `while (!tryBoth()) {
    Thread.sleep(50); // u wszystkich tyle samo
}` },
    { naglowek: 'Naprawa: losowość (jitter) rozbija symetrię', nowyNaglowek: 'Dobrze: losowo, coraz rzadziej, z limitem', tekst: 'Zakres losowania rośnie po każdej porażce, ale ma granicę:', kod: `int range = 20;
for (int attempt = 1; attempt <= 6; attempt++) {
    if (tryBoth()) return true;
    Thread.sleep(random.nextInt(range));
    range = Math.min(range * 2, 1000);
}
return false; // niech zdecyduje ten, kto wołał` },
    { naglowek: 'Kiedy stosować którą naprawę', nowyNaglowek: 'Co wybrać?', tekst: '- **Da się ustalić pierwszeństwo?** Niech ustępuje zawsze ten z większym numerem.\n- **Wszyscy równi, np. klienci w sieci?** Losowa, rosnąca przerwa.\n- **Ciągła walka o jedno miejsce?** Ustaw chętnych w kolejce.\n- **Zadanie zawsze się nie udaje?** Odłóż je na bok po kilku próbach.' },
    { naglowek: 'Podsumowanie', tekst: 'Livelock to ciągła praca bez postępu, bo wszyscy reagują tak samo. Pomaga pierwszeństwo, losowa przerwa, kolejka i limit prób. Rozpoznasz go po tym, że liczba gotowych zadań stoi.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Dwie osoby idą naprzeciw siebie, każda na pasie 0 lub 1. Gdy są na tym samym pasie, obie go zmieniają. Zrób to na dwóch wątkach w równych rundach i przerwij po 6 rundach.', hint: 'CyclicBarrier(2) przed sprawdzeniem i przed zmianą pasa. Dzięki niemu wynik jest zawsze ten sam.', solution: imp(CB) + START + main(`int[] lane = {0, 0}; // zmiany jednego wątku drugi widzi dzięki barierze
CyclicBarrier together = new CyclicBarrier(2);
Thread[] people = new Thread[2];
for (int i = 0; i < 2; i++) {
    int me = i;
    people[i] = start("osoba" + i, () -> {
        for (int round = 1; round <= 6; round++) {
            together.await();
            if (lane[0] != lane[1]) {
                System.out.println("osoba " + me + " przeszła");
                return;
            }
            if (me == 0) System.out.println("runda " + round + ": obie na pasie " + lane[0]);
            together.await(); // obie już sprawdziły
            lane[me] = 1 - lane[me]; // uprzejmie ustępuję
        }
        if (me == 0) System.out.println("rezygnacja"); // pasy 0, 1, 0, 1, 0, 1 i koniec
    });
}
for (Thread person : people) person.join(3000);`) },
    2: { prompt: 'Zrób enum z trzema kłopotami: zakleszczenie, livelock i pętla bez końca. Każdy ma objaw, stan wątków i pierwszy krok naprawy. Wypisz je jako tabelę.', hint: 'printf z %-16s wyrówna kolumny.', solution: `enum Problem {
    DEADLOCK("zakleszczenie", "wszystko stoi, procesor wolny", "BLOCKED/WAITING", "stała kolejność blokad"),
    LIVELOCK("livelock", "ciągłe próby, brak wyników", "głównie RUNNABLE", "pierwszeństwo lub losowa przerwa"),
    ENDLESS_LOOP("pętla bez końca", "jeden rdzeń zajęty w 100%", "RUNNABLE", "popraw warunek pętli");

    final String name, symptom, state, fix;

    Problem(String name, String symptom, String state, String fix) {
        this.name = name;
        this.symptom = symptom;
        this.state = state;
        this.fix = fix;
    }
}

` + main(`for (Problem problem : Problem.values()) {
    System.out.printf("%-16s | %-30s | %-17s | %s%n", problem.name, problem.symptom, problem.state, problem.fix);
}`, '') },
    3: { prompt: 'Napraw korytarz pierwszeństwem: osoba 0 nigdy nie zmienia pasa, osoba 1 zawsze ustępuje. W której rundzie się miną, gdy zaczynają na tym samym pasie, a kiedy na różnych?', hint: 'Zmiana pasa tylko dla me == 1.', solution: imp(CB) + START + `static int roundsToPass(int laneA, int laneB) throws InterruptedException {
    int[] lane = {laneA, laneB}, passed = new int[2];
    CyclicBarrier together = new CyclicBarrier(2);
    Thread[] people = new Thread[2];
    for (int i = 0; i < 2; i++) {
        int me = i;
        people[i] = start("osoba" + i, () -> {
            for (int round = 1; round <= 6; round++) {
                together.await();
                if (lane[0] != lane[1]) {
                    passed[me] = round;
                    return;
                }
                together.await();
                if (me == 1) lane[me] = 1 - lane[me]; // tylko jedna ustępuje
            }
        });
    }
    for (Thread person : people) person.join(3000);
    return passed[0] == passed[1] ? passed[0] : -1;
}

` + main(`System.out.println("ten sam pas: runda " + roundsToPass(0, 0));  // 2
System.out.println("różne pasy: runda " + roundsToPass(0, 1)); // 1`) },
    4: { prompt: 'Druga naprawa: po zderzeniu każda osoba rzuca monetą, czy zmienić pas. Wykonaj 100 000 spotkań bez wątków i policz średnią oraz największą liczbę rund.', hint: 'Po rzucie szansa na różne pasy to 1/2, więc średnio dojdą dwie rundy.', solution: imp(RND) + `static int rounds(Random random) {
    boolean laneA = false, laneB = false;
    int rounds = 1;
    while (laneA == laneB) { // zderzenie
        if (random.nextBoolean()) laneA = !laneA;
        if (random.nextBoolean()) laneB = !laneB;
        rounds++;
    }
    return rounds;
}

` + main(`Random random = new Random();
int tries = 100_000, max = 0;
long sum = 0;
for (int i = 0; i < tries; i++) {
    int rounds = rounds(random);
    sum += rounds;
    max = Math.max(max, rounds);
}
System.out.printf("średnio %.1f rundy, najdłużej %d%n", (double) sum / tries, max); // około 3,0 i kilkanaście
// Losowość nie daje gwarancji w konkretnej rundzie, ale długi pech jest bardzo rzadki.`, '') },
    5: { prompt: 'Dwa wątki, dwie blokady w odwrotnej kolejności i tryLock(). Ustaw je w jednym rytmie i pokaż, że w 5 rundach nikt nie dostał obu. Potem napraw to stałą kolejnością.', hint: 'Bariera po wzięciu pierwszej i po nieudanej próbie drugiej wymusza złą chwilę za każdym razem.', solution: imp(RL, CB, AI) + START + `static final AtomicInteger SUCCESS = new AtomicInteger();

static void politely(ReentrantLock first, ReentrantLock second, CyclicBarrier together) throws Exception {
    for (int round = 0; round < 5; round++) {
        first.lock();
        together.await(); // oba mają pierwszą
        boolean both = second.tryLock();
        together.await(); // oba już spróbowały
        if (both) {
            SUCCESS.incrementAndGet();
            second.unlock();
        }
        first.unlock(); // ustępujemy i od nowa
    }
}

static void inOrder(ReentrantLock first, ReentrantLock second) {
    for (int round = 0; round < 5; round++) {
        first.lock();
        second.lock();
        SUCCESS.incrementAndGet();
        second.unlock();
        first.unlock();
    }
}

static void test(String name, Task one, Task two) throws InterruptedException {
    SUCCESS.set(0);
    Thread a = start("jeden", one), b = start("dwa", two);
    a.join(3000);
    b.join(3000);
    System.out.println(name + ": udane " + SUCCESS.get() + " z 10");
}

` + main(`ReentrantLock x = new ReentrantLock(), y = new ReentrantLock();
CyclicBarrier together = new CyclicBarrier(2);
test("ustępowanie w rytmie", () -> politely(x, y, together), () -> politely(y, x, together)); // 0
test("stała kolejność", () -> inOrder(x, y), () -> inOrder(x, y)); // 10`) },
    6: { prompt: 'Odróżnij wątek, który się kręci, od wątku, który czeka. Zmierz stan i czas procesora (ThreadMXBean.getThreadCpuTime) w ciągu 200 ms.', hint: 'Różnica czasu procesora: blisko 200 ms dla kręcącego się i 0 dla czekającego.', solution: imp(MF, 'lang.management.ThreadMXBean', RL) + START + `static void examine(Thread thread) throws InterruptedException {
    ThreadMXBean threads = ManagementFactory.getThreadMXBean();
    long before = threads.getThreadCpuTime(thread.threadId());
    Thread.sleep(200);
    long millis = (threads.getThreadCpuTime(thread.threadId()) - before) / 1_000_000;
    System.out.println(thread.getName() + ": " + thread.getState() + ", procesor " + millis + " ms z 200");
}

static volatile boolean stop;

` + main(`ReentrantLock busy = new ReentrantLock();
busy.lock(); // nikt inny jej nie dostanie
Thread spinning = start("próbuje w kółko", () -> {
    while (!stop && !busy.tryLock()) Thread.onSpinWait();
});
Thread waiting = start("czeka", () -> {
    if (busy.tryLock(5, java.util.concurrent.TimeUnit.SECONDS)) busy.unlock();
});
Thread.sleep(50);
examine(spinning); // RUNNABLE, około 200 ms
examine(waiting);  // TIMED_WAITING, 0 ms
stop = true;
busy.unlock();`) },
    7: { prompt: 'Dodaj do programu dwa liczniki: prób i gotowych zadań. Trzy wątki próbują obsłużyć zadanie, które nigdy się nie udaje, a jeden ma dobre. Co pokazują liczniki po 100 ms?', hint: 'Dużo prób i mało gotowych to sygnał kłopotu. Zatrzymaj wątki polem volatile.', solution: imp('util.concurrent.atomic.LongAdder') + START + `static final LongAdder ATTEMPTS = new LongAdder(), DONE = new LongAdder();
static volatile boolean stop;

static void work(boolean broken) throws InterruptedException {
    while (!stop) {
        ATTEMPTS.increment();
        if (broken) continue; // „nie udało się, próbuję od nowa”
        Thread.sleep(10);     // prawdziwa praca
        DONE.increment();
    }
}

` + main(`Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    boolean broken = i > 0;
    threads[i] = start("wątek" + i, () -> work(broken));
}
Thread.sleep(100);
stop = true;
for (Thread thread : threads) thread.join(1000);
System.out.println("prób " + ATTEMPTS.sum()); // miliony
System.out.println("gotowych " + DONE.sum());  // około 10
System.out.println("alarm: " + (ATTEMPTS.sum() > 100 * DONE.sum())); // true`) },
    8: { prompt: 'Porównaj trzy sposoby na korytarz dla 10 000 spotkań: obie osoby zawsze ustępują, ustępuje tylko jedna, obie losują. Podaj średnią liczbę rund, z limitem 50.', hint: 'Zasada to interfejs, który mówi, czy osoba o danym numerze zmienia pas.', solution: imp(RND) + `interface Rule {
    boolean stepsAside(int person);
}

static double averageRounds(Rule rule) {
    int meetings = 10_000;
    long sum = 0;
    for (int i = 0; i < meetings; i++) {
        boolean a = false, b = false;
        int rounds = 1;
        while (a == b && rounds < 50) {
            if (rule.stepsAside(0)) a = !a;
            if (rule.stepsAside(1)) b = !b;
            rounds++;
        }
        sum += rounds;
    }
    return (double) sum / meetings;
}

` + main(`Random random = new Random();
System.out.printf("obie ustępują: %.1f%n", averageRounds(person -> true));               // 50,0, czyli nigdy
System.out.printf("tylko druga: %.1f%n", averageRounds(person -> person == 1));          // 2,0
System.out.printf("losowo: %.1f%n", averageRounds(person -> random.nextBoolean()));      // około 3,0`, '') },
    9: { prompt: 'N nadajników chce wysłać po jednej wiadomości wspólnym kanałem. W każdej chwili może nadawać jeden, inaczej wszystko przepada. Policz czas dla N = 2, 5, 20, gdy każdy próbuje z szansą 1/2 oraz z szansą 1/N.', hint: 'Symulacja: w każdej chwili policz, ilu próbuje. Dokładnie jeden oznacza sukces.', solution: imp(RND) + `static int timeToSendAll(int senders, boolean adapted, Random random) {
    int left = senders, time = 0;
    while (left > 0 && time < 1_000_000) {
        time++;
        double chance = adapted ? 1.0 / left : 0.5;
        int trying = 0;
        for (int i = 0; i < left; i++) if (random.nextDouble() < chance) trying++;
        if (trying == 1) left--; // tylko jeden nadawał: udało się
    }
    return left == 0 ? time : -1;
}

` + main(`Random random = new Random();
for (int senders : new int[]{2, 5, 20}) {
    System.out.println(senders + " nadajników: szansa 1/2 → " + timeToSendAll(senders, false, random)
            + ", dopasowana → " + timeToSendAll(senders, true, random));
}
// 20 nadajników: przy 1/2 zwykle dziesiątki tysięcy chwil, przy dopasowanej około 50.
// Im więcej chętnych, tym rzadziej każdy powinien próbować.`, '') },
    10: { prompt: 'Napisz retry(próba, ile, zakres): powtarza BooleanSupplier, między próbami czeka losowo, zwraca numer udanej próby albo -1. Po ostatniej porażce nie może już czekać.', hint: 'Losuj od 0 do zakresu. Sprawdź sukces za 1. i 3. razem oraz brak sukcesu.', solution: imp(TLR, 'util.function.BooleanSupplier') + `static int retry(BooleanSupplier attempt, int maxAttempts, int rangeMillis) throws InterruptedException {
    if (maxAttempts < 1 || rangeMillis < 1) throw new IllegalArgumentException("próby i zakres od 1");
    for (int number = 1; number <= maxAttempts; number++) {
        if (attempt.getAsBoolean()) return number;
        if (number < maxAttempts) Thread.sleep(ThreadLocalRandom.current().nextInt(rangeMillis));
    }
    return -1;
}

static BooleanSupplier succeedsAt(int number) {
    int[] calls = {0};
    return () -> ++calls[0] == number;
}

` + main(`System.out.println(retry(succeedsAt(1), 5, 20)); // 1
System.out.println(retry(succeedsAt(3), 5, 20)); // 3
System.out.println(retry(succeedsAt(9), 5, 20)); // -1`, 'InterruptedException') },
    11: { prompt: 'Czy Thread.yield() po nieudanej próbie wystarczy? Dwa wątki po 50 razy zdobywają dwie blokady w odwrotnej kolejności, a praca z pierwszą trwa 200 µs. Policz nieudane próby dla yield() i dla losowej przerwy do 2 ms.', hint: 'LockSupport.parkNanos(losowa liczba). Oba warianty skończą, ale liczba zmarnowanych prób będzie inna.', solution: imp(RL, AI, TLR, CDL, C + 'locks.LockSupport') + START + `static int wasted(boolean random) throws InterruptedException {
    ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();
    AtomicInteger wasted = new AtomicInteger();
    CountDownLatch together = new CountDownLatch(2);
    Thread one = start("jeden", () -> work(a, b, random, wasted, together));
    Thread two = start("dwa", () -> work(b, a, random, wasted, together));
    one.join(20_000);
    two.join(20_000);
    if (one.isAlive() || two.isAlive()) System.out.println("nie skończyły w limicie");
    return wasted.get();
}

static void work(ReentrantLock first, ReentrantLock second, boolean random, AtomicInteger wasted, CountDownLatch together) throws InterruptedException {
    together.countDown();
    together.await();
    for (int done = 0; done < 50; ) {
        first.lock();
        long end = System.nanoTime() + 200_000;
        while (System.nanoTime() < end) Thread.onSpinWait(); // praca z pierwszą
        boolean both = second.tryLock();
        if (both) {
            done++;
            second.unlock();
        }
        first.unlock();
        if (both) continue;
        wasted.incrementAndGet();
        if (random) LockSupport.parkNanos(ThreadLocalRandom.current().nextInt(2_000_000));
        else Thread.yield();
    }
}

` + main(`System.out.println("yield(): zmarnowanych " + wasted(false));
System.out.println("losowa przerwa: zmarnowanych " + wasted(true)); // zwykle dużo mniej
// yield() to tylko podpowiedź dla systemu: oba wątki i tak wracają prawie razem.`) },
    12: { prompt: 'Napisz metodę zwracającą zakres losowania dla numeru próby: 20, 40, 80…, najwyżej 1000 ms. Ma działać także dla próby 100. Wypisz zakresy i wylosowane przerwy dla 8 prób.', hint: '20 << 99 daje bzdury. Ogranicz przesunięcie, zanim je wykonasz.', solution: imp(TLR) + `static int range(int attempt) {
    if (attempt < 1) throw new IllegalArgumentException("próby od 1");
    int doublings = Math.min(attempt - 1, 10); // 20 << 10 mieści się w int
    return Math.min(20 << doublings, 1000);
}

` + main(`for (int attempt = 1; attempt <= 8; attempt++) {
    int range = range(attempt);
    int pause = ThreadLocalRandom.current().nextInt(range + 1); // od 0 do zakresu
    System.out.println("próba " + attempt + ": zakres " + range + ", przerwa " + pause); // 20, 40, 80, 160, 320, 640, 1000, 1000
}
System.out.println("próba 100: " + range(100)); // 1000
System.out.println("bez ograniczenia: " + (20 << 99)); // 160, bo Java liczy przesunięcie modulo 32`, '') },
    13: { prompt: 'Dwa samochody na skrzyżowaniu bez znaków. Niech pierwszeństwo ma ten, kto wcześniej dostał numer. Dziesięć wątków przejeżdża po jednym, dokładnie w kolejności numerów.', hint: 'AtomicInteger daje numery. Wątek czeka w synchronized, aż wyświetlany numer będzie jego.', solution: imp(AL, LI) + START + `static class Crossing {
    private int nextTicket, nowServing;
    final List<Integer> passed = new ArrayList<>(); // chroniona przez this

    synchronized int arrive() {
        return nextTicket++;
    }

    synchronized void cross(int ticket) throws InterruptedException {
        while (ticket != nowServing) wait(); // nikt nie ustępuje w kółko, każdy zna kolejność
        passed.add(ticket);
        nowServing++;
        notifyAll();
    }
}

` + main(`Crossing crossing = new Crossing();
Thread[] cars = new Thread[10];
for (int i = 0; i < cars.length; i++) {
    cars[i] = start("auto" + i, () -> {
        int ticket = crossing.arrive();
        Thread.sleep((long) (Math.random() * 20)); // dojeżdżają w różnym tempie
        crossing.cross(ticket);
    });
}
for (Thread car : cars) car.join(3000);
System.out.println(crossing.passed); // [0, 1, 2, ..., 9]
// Uwaga: gdy auto z numerem zniknie, reszta będzie czekać. Numer to zobowiązanie.`) },
    14: { prompt: 'Porównaj przerwy po zderzeniu: stałą, losową 0–9 i losową z rosnącym zakresem. Dla 2, 10 i 50 klientów policz, ile chwil mija, zanim wszyscy się dostaną (limit 5000).', hint: 'Każdy klient ma chwilę następnej próby. W danej chwili udaje się tylko, gdy próbuje dokładnie jeden.', solution: imp(RND) + `interface Pause {
    int after(int failures, Random random);
}

static int timeForAll(int clients, Pause pause) {
    Random random = new Random();
    int[] next = new int[clients], failures = new int[clients]; // wszyscy zaczynają w chwili 0
    int left = clients;
    for (int now = 0; now < 5000; now++) {
        int trying = 0, last = -1;
        for (int i = 0; i < clients; i++) {
            if (next[i] == now) {
                trying++;
                last = i;
            }
        }
        if (trying == 1) {
            next[last] = -1; // udało się, już nie próbuje
            if (--left == 0) return now;
        } else {
            for (int i = 0; i < clients; i++) {
                if (next[i] == now) next[i] = now + 1 + pause.after(++failures[i], random);
            }
        }
    }
    return -1; // limit
}

` + main(`for (int clients : new int[]{2, 10, 50}) {
    System.out.println(clients + " klientów: stała " + timeForAll(clients, (failures, random) -> 5)
            + ", losowa " + timeForAll(clients, (failures, random) -> random.nextInt(10))
            + ", rosnąca " + timeForAll(clients, (failures, random) -> random.nextInt(1 << Math.min(failures, 10))));
}
// Stała: zawsze -1, nikt nigdy. Losowa 0-9 dławi się przy 50 klientach,
// a rosnąca radzi sobie, bo zakres sam dopasowuje się do tłoku.`, '') },
    15: { prompt: 'Zrób strażnika, który co 50 ms patrzy na dwa liczniki. Gdy prób przybywa, a gotowych nie, przez 3 sprawdzenia, zgłasza livelock. Gdy oba stoją, zgłasza zastój.', hint: 'Zapamiętaj poprzednie wartości obu liczników. Sprawdź na dwóch różnych programach.', solution: imp('util.concurrent.atomic.LongAdder') + START + `static String watch(LongAdder attempts, LongAdder done) throws InterruptedException {
    long lastAttempts = attempts.sum(), lastDone = done.sum();
    int trying = 0, silent = 0;
    for (int i = 0; i < 40; i++) {
        Thread.sleep(50);
        long nowAttempts = attempts.sum(), nowDone = done.sum();
        boolean progress = nowDone > lastDone, active = nowAttempts > lastAttempts;
        trying = !progress && active ? trying + 1 : 0;
        silent = !progress && !active ? silent + 1 : 0;
        if (trying == 3) return "livelock: próby rosną, wyników brak";
        if (silent == 3) return "zastój: nic się nie dzieje";
        lastAttempts = nowAttempts;
        lastDone = nowDone;
    }
    return "wszystko działa";
}

` + main(`LongAdder attempts = new LongAdder(), done = new LongAdder();
start("próbuje", () -> {
    while (!Thread.interrupted()) {
        attempts.increment();
        Thread.sleep(1);
    }
});
System.out.println(watch(attempts, done)); // livelock

System.out.println(watch(new LongAdder(), new LongAdder())); // zastój`) },
    16: { prompt: 'Sprzedawca chce 100, kupujący 80. Obaj w każdej rundzie podnoszą swoją cenę o 5, więc nigdy się nie spotkają. Pokaż to z limitem 10 rund, a potem niech idą ku sobie. Co, gdy się miną?', hint: 'Koniec, gdy oferta kupującego jest równa lub wyższa. Cena umowy to środek.', solution: `static String negotiate(int seller, int buyer, int sellerStep, int buyerStep) {
    for (int round = 1; round <= 10; round++) {
        if (buyer >= seller) return "umowa w rundzie " + round + " za " + (buyer + seller) / 2;
        seller += sellerStep;
        buyer += buyerStep;
    }
    return "brak umowy, różnica nadal " + (seller - buyer);
}

` + main(`System.out.println(negotiate(100, 80, 5, 5));  // brak umowy, różnica nadal 20
System.out.println(negotiate(100, 80, -5, 5)); // umowa w rundzie 3 za 90
System.out.println(negotiate(100, 80, -7, 7)); // miną się: 93/87, potem 86/94, umowa za 90
// buyer == seller zamiast >= nie zauważyłoby minięcia i negocjacje trwałyby dalej.`, '') },
    17: { prompt: 'Napisz <T> T untilPresent(Supplier<Optional<T>>, próby): powtarza z rosnącą, losową przerwą, zwraca wynik, a na końcu rzuca wyjątek z liczbą prób. Przerwanie wątku ma od razu zakończyć pracę.', hint: 'Metoda deklaruje InterruptedException, więc sleep() sam ją zakończy.', solution: imp(TLR, 'util.Optional', 'util.function.Supplier') + START + `static <T> T untilPresent(Supplier<Optional<T>> source, int maxAttempts) throws InterruptedException {
    int range = 10;
    for (int attempt = 1; attempt <= maxAttempts; attempt++) {
        Optional<T> result = source.get();
        if (result.isPresent()) return result.get();
        if (attempt < maxAttempts) {
            Thread.sleep(ThreadLocalRandom.current().nextInt(range));
            range = Math.min(range * 2, 1000);
        }
    }
    throw new IllegalStateException("brak wyniku po " + maxAttempts + " próbach");
}

` + main(`int[] calls = {0};
System.out.println(untilPresent(() -> ++calls[0] == 3 ? Optional.of("dane") : Optional.empty(), 5)
        + ", prób " + calls[0]); // dane, 3
try {
    untilPresent(() -> Optional.empty(), 4);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // brak wyniku po 4 próbach
}
Thread worker = start("długi", () -> untilPresent(() -> Optional.empty(), 1_000_000));
Thread.sleep(50);
worker.interrupt();   // długi: java.lang.InterruptedException...
worker.join(2000);
System.out.println("zakończony: " + !worker.isAlive()); // true`) },
    18: { prompt: 'Dwie skrzynki z automatyczną odpowiedzią piszą do siebie bez końca. Pokaż to z limitem 1000 listów. Napraw: automat nie odpowiada na list od automatu, a dodatkowo list ma licznik przekazań.', hint: 'rekord Mail(od, do, automatyczny, przekazania). Kolejka ArrayDeque zastąpi sieć.', solution: imp('util.ArrayDeque', 'util.Queue') + `record Mail(String from, String to, boolean automatic, int hops) { }

static int mailsSent(boolean skipAutomatic, int maxHops) {
    Queue<Mail> network = new ArrayDeque<>();
    network.add(new Mail("ala", "olek", false, 0));
    int sent = 0;
    while (!network.isEmpty() && sent < 1000) {
        Mail mail = network.poll();
        sent++;
        if (skipAutomatic && mail.automatic()) continue; // automat automatowi nie odpowiada
        if (mail.hops() >= maxHops) continue;            // zabezpieczenie na inne pętle
        network.add(new Mail(mail.to(), mail.from(), true, mail.hops() + 1)); // „jestem na urlopie”
    }
    return sent;
}

` + main(`System.out.println("bez ochrony " + mailsSent(false, Integer.MAX_VALUE)); // 1000, czyli limit
System.out.println("bez odpowiedzi automatom " + mailsSent(true, Integer.MAX_VALUE)); // 2
System.out.println("limit przekazań 5: " + mailsSent(false, 5)); // 6`, '') },
    19: { prompt: 'Napisz classify(wątek, licznik gotowych), które przez 200 ms patrzy i zwraca „pracuje”, „kręci się w miejscu” albo „czeka”. Sprawdź na trzech wątkach.', hint: 'Najpierw postęp, potem czas procesora, bo sam stan RUNNABLE nie mówi, czy praca ma sens.', solution: imp(AI, MF, 'util.concurrent.atomic.LongAdder') + START + `static volatile boolean stop;

static String classify(Thread thread, LongAdder done) throws InterruptedException {
    var threads = ManagementFactory.getThreadMXBean();
    long doneBefore = done.sum(), cpuBefore = threads.getThreadCpuTime(thread.threadId());
    Thread.sleep(200);
    if (done.sum() > doneBefore) return "pracuje";
    long cpuMillis = (threads.getThreadCpuTime(thread.threadId()) - cpuBefore) / 1_000_000;
    return cpuMillis > 50 ? "kręci się w miejscu" : "czeka";
}

` + main(`LongAdder first = new LongAdder(), second = new LongAdder(), third = new LongAdder();
Thread working = start("a", () -> {
    while (!stop) {
        Thread.sleep(5);
        first.increment();
    }
});
Thread spinning = start("b", () -> {
    while (!stop) Thread.onSpinWait(); // próby bez wyniku
});
Thread waiting = start("c", () -> Thread.sleep(5000));
System.out.println(classify(working, first));   // pracuje
System.out.println(classify(spinning, second)); // kręci się w miejscu
System.out.println(classify(waiting, third));   // czeka
stop = true;`) },
    20: { prompt: 'Dwie osoby rezerwują tę samą salę. Zła wersja: obie zapisują chęć, widzą konflikt i obie rezygnują. Dobra: putIfAbsent() od razu wybiera jedną. Zrób obie w równych rundach.', hint: 'Bariera w złej wersji: po zapisaniu chęci i po sprawdzeniu.', solution: imp(CB, MAP, CHM, AI, 'util.Set') + START + `static int politeRounds() throws InterruptedException {
    Set<String> wanting = ConcurrentHashMap.newKeySet();
    CyclicBarrier together = new CyclicBarrier(2);
    AtomicInteger booked = new AtomicInteger();
    Task person = () -> {
        String me = Thread.currentThread().getName();
        for (int round = 0; round < 5; round++) {
            wanting.add(me);
            together.await(); // obie zapisały chęć
            boolean conflict = wanting.size() > 1;
            together.await(); // obie sprawdziły
            if (!conflict) booked.incrementAndGet();
            wanting.remove(me); // „proszę, pani pierwsza”
            together.await();
        }
    };
    Thread a = start("Ala", person), b = start("Olek", person);
    a.join(3000);
    b.join(3000);
    return booked.get();
}

` + main(`System.out.println("po 5 rundach uprzejmości rezerwacji: " + politeRounds()); // 0

Map<String, String> rooms = new ConcurrentHashMap<>();
Task book = () -> {
    String me = Thread.currentThread().getName();
    String owner = rooms.putIfAbsent("sala 5, 10:00", me);
    if (owner != null) rooms.putIfAbsent("sala 5, 11:00", me); // przegrany bierze następną godzinę
};
Thread a = start("Ala", book), b = start("Olek", book);
a.join(3000);
b.join(3000);
System.out.println("rezerwacji " + rooms.size() + ", różne osoby " + (rooms.values().stream().distinct().count() == 2)); // 2, true`) },
    21: { prompt: 'Wiadomość z błędem wraca na początek kolejki i blokuje resztę. Pokaż to dla 4 wiadomości z limitem 20 kroków. Napraw: wraca na koniec, a po 3 próbach trafia na osobną listę.', hint: 'Rekord z numerem próby. Kolejka ArrayDeque: addFirst() i addLast().', solution: imp('util.ArrayDeque', 'util.Deque', AL, LI) + `record Message(String text, int attempt) { }

static void test(boolean fixed) {
    Deque<Message> queue = new ArrayDeque<>();
    for (String text : List.of("zła", "a", "b", "c")) queue.add(new Message(text, 1));
    List<String> done = new ArrayList<>(), rejected = new ArrayList<>();
    int steps = 0;
    while (!queue.isEmpty() && steps < 20) {
        steps++;
        Message message = queue.poll();
        if (!message.text().equals("zła")) {
            done.add(message.text());
        } else if (!fixed) {
            queue.addFirst(message); // od razu znowu ta sama
        } else if (message.attempt() == 3) {
            rejected.add(message.text()); // do obejrzenia przez człowieka
        } else {
            queue.addLast(new Message(message.text(), message.attempt() + 1));
        }
    }
    System.out.println("kroków " + steps + ", gotowe " + done + ", odłożone " + rejected);
}

` + main(`test(false); // kroków 20, gotowe [], odłożone []
test(true);  // kroków 6, gotowe [a, b, c], odłożone [zła]`, '') },
    22: { prompt: 'Zdefiniuj interfejs Backoff z metodą pauza(numer próby) i trzy klasy: stała, losowa, rosnąca losowa z limitem. Wypisz po 6 przerw każdej i sprawdź, że dwa obiekty stałej dają zawsze to samo.', hint: 'Do testu przekaż Random z ziarnem przez konstruktor: wyniki będą powtarzalne.', solution: imp(RND, AL, LI) + `interface Backoff {
    int pause(int attempt);
}

record Fixed(int millis) implements Backoff {
    public int pause(int attempt) {
        return millis;
    }
}

record Jitter(int range, Random random) implements Backoff {
    public int pause(int attempt) {
        return random.nextInt(range);
    }
}

record Growing(int start, int max, Random random) implements Backoff {
    public int pause(int attempt) {
        long range = Math.min((long) start << Math.min(attempt - 1, 20), max);
        return random.nextInt((int) range + 1);
    }
}

static List<Integer> six(Backoff backoff) {
    List<Integer> pauses = new ArrayList<>();
    for (int attempt = 1; attempt <= 6; attempt++) pauses.add(backoff.pause(attempt));
    return pauses;
}

` + main(`System.out.println("stała " + six(new Fixed(50)));
System.out.println("losowa " + six(new Jitter(100, new Random())));
System.out.println("rosnąca " + six(new Growing(20, 500, new Random())));
System.out.println("dwie stałe takie same: " + six(new Fixed(50)).equals(six(new Fixed(50)))); // true, i to jest kłopot
System.out.println("dwie losowe takie same: "
        + six(new Jitter(1000, new Random(1))).equals(six(new Jitter(1000, new Random(2))))); // false
// Dwa wątki z new Random(1) losowałyby to samo: ziarno zostaw tylko w testach.`, '') },
    23: { prompt: 'Napisz test odporności: attemptsUntilDone(zasada, limit) zwraca liczbę rund albo -1. Sprawdź dla 1000 spotkań, że naprawiona zasada nigdy nie przekracza limitu, a zepsuta zawsze.', hint: 'Zwróć najgorszy wynik ze wszystkich spotkań. Dla losowej zasady dobierz limit z zapasem.', solution: imp(RND, 'util.function.IntPredicate') + `static int attemptsUntilDone(IntPredicate stepsAside, int limit) {
    boolean a = false, b = false;
    for (int round = 1; round <= limit; round++) {
        if (a != b) return round;
        if (stepsAside.test(0)) a = !a;
        if (stepsAside.test(1)) b = !b;
    }
    return -1;
}

static void check(String name, IntPredicate rule) {
    int failures = 0, worst = 0;
    for (int i = 0; i < 1000; i++) {
        int rounds = attemptsUntilDone(rule, 60);
        if (rounds == -1) failures++;
        worst = Math.max(worst, rounds);
    }
    System.out.println(name + ": porażek " + failures + " na 1000, najgorzej " + (failures == 0 ? "rund " + worst : "bez końca"));
}

` + main(`Random random = new Random();
check("obie ustępują", person -> true);            // porażek 1000
check("ustępuje druga", person -> person == 1);     // 0, najgorzej 2 rundy
check("losowo", person -> random.nextBoolean());   // 0, najgorzej kilkanaście
// Szansa na 60 pechowych rund to około 1 do 2^59, więc test losowej zasady nie będzie migał.`, '') },
    24: { prompt: 'Zrób zasadę z sieci Ethernet: po n-tym zderzeniu losuj przerwę od 0 do 2^n − 1 chwil (n najwyżej 10), a po 16 zderzeniach zrezygnuj. Sprawdź dla 2, 20 i 100 nadajników, ilu wysłało.', hint: 'Dla każdego nadajnika pamiętaj chwilę następnej próby i liczbę zderzeń.', solution: imp(RND) + `static String simulate(int senders) {
    Random random = new Random();
    long[] next = new long[senders];
    int[] collisions = new int[senders];
    int sent = 0, gaveUp = 0;
    long now = 0;
    for (; sent + gaveUp < senders; now++) {
        int trying = 0, last = -1;
        for (int i = 0; i < senders; i++) {
            if (next[i] == now) {
                trying++;
                last = i;
            }
        }
        if (trying == 1) {
            sent++;
            next[last] = -1;
        } else if (trying > 1) {
            for (int i = 0; i < senders; i++) {
                if (next[i] != now) continue;
                if (++collisions[i] == 16) {
                    gaveUp++;
                    next[i] = -1;
                } else {
                    next[i] = now + 1 + random.nextInt(1 << Math.min(collisions[i], 10));
                }
            }
        }
    }
    return "wysłało " + sent + ", zrezygnowało " + gaveUp + ", trwało " + now + " chwil";
}

` + main(`for (int senders : new int[]{2, 20, 100}) System.out.println(senders + " nadajników: " + simulate(senders));
// Zwykle wysyłają wszyscy: 2 w kilka chwil, 100 w kilkaset.`, '') },
    25: { prompt: 'Ogrzewanie włącza się poniżej 22 stopni, a chłodzenie powyżej 21. Pokaż przez 10 kroków, że włączają się na zmianę bez końca. Napraw to przerwą między progami.', hint: 'Ogrzewanie poniżej 20, chłodzenie powyżej 24: pomiędzy nic nie robią.', solution: `static void run(int heatBelow, int coolAbove) {
    int temperature = 21, switches = 0;
    StringBuilder log = new StringBuilder();
    for (int step = 0; step < 10; step++) {
        if (temperature < heatBelow) {
            temperature++;
            switches++;
        } else if (temperature > coolAbove) {
            temperature--;
            switches++;
        }
        log.append(temperature).append(' ');
    }
    System.out.println("grzej < " + heatBelow + ", chłodź > " + coolAbove + ": " + log + "| działań " + switches);
}

` + main(`run(22, 21); // 22 21 22 21 ... | działań 10
run(20, 24); // 21 21 21 ... | działań 0
// Tak samo walczą ze sobą dwa programy, które poprawiają to samo ustawienie
// na różne wartości. Jedno ustawienie powinno mieć jednego właściciela.`, '') },
    26: { prompt: 'Zrób jednego strażnika na oba kłopoty: co 50 ms sprawdza zakleszczenia i postęp. Uruchom go raz przy zakleszczonych wątkach, a raz przy kręcących się. Ma podać właściwą nazwę.', hint: 'Najpierw findDeadlockedThreads(), potem licznik prób i licznik gotowych.', solution: imp(MF, CDL, 'util.concurrent.atomic.LongAdder') + START + `static final LongAdder ATTEMPTS = new LongAdder(), DONE = new LongAdder();
static volatile boolean stop;

static String diagnose() throws InterruptedException {
    long attempts = ATTEMPTS.sum(), done = DONE.sum();
    for (int same = 0; same < 4; ) {
        Thread.sleep(50);
        if (ManagementFactory.getThreadMXBean().findDeadlockedThreads() != null) return "zakleszczenie";
        same = DONE.sum() == done ? same + 1 : 0;
        done = DONE.sum();
    }
    return ATTEMPTS.sum() > attempts ? "livelock" : "zastój z innego powodu";
}

` + main(`Thread spinning = start("kręci się", () -> {
    while (!stop) {
        ATTEMPTS.increment();
        Thread.sleep(1);
    }
});
System.out.println(diagnose()); // livelock
stop = true;
spinning.join();
System.out.println(diagnose()); // zastój z innego powodu

Object a = new Object(), b = new Object();
CountDownLatch both = new CountDownLatch(2);
for (Object[] pair : new Object[][]{{a, b}, {b, a}}) {
    start("zakleszczony", () -> {
        synchronized (pair[0]) {
            both.countDown();
            both.await();
            synchronized (pair[1]) {
                DONE.increment();
            }
        }
    });
}
System.out.println(diagnose()); // zakleszczenie`) },
    27: { prompt: 'Licytacja: 8 wątków po 1000 razy podbija ofertę o 10 przez compareAndSet() w pętli. Policz nieudane próby. Czemu to nie jest livelock, choć prób jest więcej niż podbić?', hint: 'compareAndSet() nie udaje się tylko wtedy, gdy ktoś inny właśnie zmienił wartość.', solution: imp(AI) + START + main(`AtomicInteger highest = new AtomicInteger(), wasted = new AtomicInteger();
Thread[] bidders = new Thread[8];
for (int i = 0; i < bidders.length; i++) {
    bidders[i] = start("licytant" + i, () -> {
        for (int j = 0; j < 1000; j++) {
            while (true) {
                int current = highest.get();
                if (highest.compareAndSet(current, current + 10)) break;
                wasted.incrementAndGet();
            }
        }
    });
}
for (Thread bidder : bidders) bidder.join(10_000);
System.out.println("oferta " + highest.get()); // 80000, każde podbicie policzone
System.out.println("nieudanych prób " + wasted.get()); // różnie
// Każda porażka oznacza, że komuś innemu się udało. Całość zawsze idzie do przodu,
// najwyżej pojedynczy wątek ma pecha.`) },
    28: { prompt: 'Dokument ma numer wersji i zapis udaje się tylko przy zgodnej wersji. Ośmiu autorów zmienia go po 20 razy, a praca trwa 1 ms. Policz konflikty przy ponawianiu od razu i po losowej przerwie do 10 ms.', hint: 'AtomicReference<Document> i compareAndSet(). Po konflikcie wczytaj nową wersję.', solution: imp(AI, TLR, 'util.concurrent.atomic.AtomicReference') + START + `record Document(int version, int edits) { }

static void test(String name, boolean pause) throws InterruptedException {
    AtomicReference<Document> saved = new AtomicReference<>(new Document(1, 0));
    AtomicInteger conflicts = new AtomicInteger();
    long begin = System.nanoTime();
    Thread[] authors = new Thread[8];
    for (int i = 0; i < authors.length; i++) {
        authors[i] = start("autor" + i, () -> {
            for (int j = 0; j < 20; j++) {
                while (true) {
                    Document old = saved.get();
                    Thread.sleep(1); // pisanie
                    if (saved.compareAndSet(old, new Document(old.version() + 1, old.edits() + 1))) break;
                    conflicts.incrementAndGet(); // cała praca na darmo
                    if (pause) Thread.sleep(ThreadLocalRandom.current().nextInt(10));
                }
            }
        });
    }
    for (Thread author : authors) author.join(20_000);
    System.out.println(name + ": zmian " + saved.get().edits() + ", konfliktów " + conflicts.get()
            + ", " + (System.nanoTime() - begin) / 1_000_000 + " ms");
}

` + main(`test("od razu", false);       // zmian 160, konfliktów kilkaset i więcej
test("losowa przerwa", true); // zmian 160, konfliktów wyraźnie mniej
// Przy stałym tłoku lepsza będzie zwykła blokada albo kolejka: nikt nie pracuje na darmo.`) },
    29: { prompt: 'Zamiast walczyć o drukarkę przez tryLock(), ustaw zadania w kolejce jednego wątku. Dziesięć wątków drukuje po 10 stron. Policz odmowy w obu wersjach.', hint: 'Executors.newSingleThreadExecutor(). Zgłoszenie nigdy nie kończy się odmową.', solution: imp(EX, C + 'ExecutorService', RL, AI) + START + `static final AtomicInteger PRINTED = new AtomicInteger(), REFUSED = new AtomicInteger();

static void print() {
    PRINTED.incrementAndGet();
    java.util.concurrent.locks.LockSupport.parkNanos(100_000); // drukowanie
}

static void test(String name, Runnable printOnePage) throws InterruptedException {
    PRINTED.set(0);
    REFUSED.set(0);
    Thread[] threads = new Thread[10];
    for (int i = 0; i < threads.length; i++) {
        threads[i] = start("biuro" + i, () -> {
            for (int page = 0; page < 10; page++) printOnePage.run();
        });
    }
    for (Thread thread : threads) thread.join(10_000);
    System.out.println(name + ": odmów " + REFUSED.get());
}

` + main(`ReentrantLock printer = new ReentrantLock();
test("walka o drukarkę", () -> {
    while (!printer.tryLock()) {
        REFUSED.incrementAndGet();
        Thread.yield();
    }
    try {
        print();
    } finally {
        printer.unlock();
    }
}); // zwykle tysiące odmów
System.out.println("stron " + PRINTED.get()); // 100

try (ExecutorService queue = Executors.newSingleThreadExecutor()) {
    test("kolejka", () -> queue.execute(() -> print())); // 0
}
System.out.println("stron " + PRINTED.get()); // 100`) },
    30: { prompt: 'Obsłuż 20 zamówień w 4 wątkach: część udaje się od razu, część za drugim razem, a dwa nigdy. Ponawianie z losową przerwą, najwyżej 3 próby, potem lista odłożonych. Na końcu raport i sprawdzenie, że nic nie zginęło.', hint: 'Zamówienie z numerem próby wraca na koniec kolejki. Koniec poznasz po CountDownLatch(20).', solution: imp(C + 'BlockingQueue', C + 'LinkedBlockingQueue', C + 'ConcurrentSkipListSet', 'util.Set', CDL, AI, TLR, TU) + START + `record Order(int id, int attempt) { }

static boolean process(Order order) {
    if (order.id() % 10 == 0) return false;                      // 10 i 20: nigdy
    return order.id() % 4 != 0 || order.attempt() > 1;           // 4, 8, 12, 16: za drugim razem
}

` + main(`int count = 20;
BlockingQueue<Order> queue = new LinkedBlockingQueue<>(); // najwyżej 20 zamówień, więc limit niepotrzebny
for (int id = 1; id <= count; id++) queue.put(new Order(id, 1));
Set<Integer> done = new ConcurrentSkipListSet<>(), rejected = new ConcurrentSkipListSet<>();
AtomicInteger attempts = new AtomicInteger();
CountDownLatch finished = new CountDownLatch(count); // odlicza zamówienia, a nie próby
for (int i = 0; i < 4; i++) {
    start("wątek" + i, () -> {
        while (true) {
            Order order = queue.take();
            attempts.incrementAndGet();
            if (process(order)) {
                done.add(order.id());
                finished.countDown();
            } else if (order.attempt() == 3) {
                rejected.add(order.id());
                finished.countDown();
            } else {
                Thread.sleep(ThreadLocalRandom.current().nextInt(10));
                queue.put(new Order(order.id(), order.attempt() + 1)); // na koniec
            }
        }
    });
}
System.out.println("w limicie: " + finished.await(5, TimeUnit.SECONDS)); // true
System.out.println("gotowe " + done.size() + ", odłożone " + rejected);  // 18, [10, 20]
System.out.println("prób " + attempts.get()); // 20 + 4 + 2 · 2 = 28`) },
  },
  quiz: {
    1: Q('D', 'Czym jest livelock?', ['Wątkami, które śpią bez końca', 'Błędem kompilacji', 'Zbyt dużą pulą wątków', 'Ciągłą pracą wątków, która nie daje postępu'], 'Wątki próbują, wycofują się i próbują znów. Z zewnątrz wyglądają na bardzo zajęte.'),
    2: Q('A', 'Czym livelock różni się od zakleszczenia?', ['Wątki pracują, zamiast stać', 'Zawsze mija po sekundzie', 'Dotyczy tylko jednego wątku', 'Kończy się wyjątkiem'], 'W obu przypadkach nic się nie kończy. Przy livelocku procesor jest jednak zajęty.'),
    3: Q('A', 'Dwie osoby w korytarzu ustępują sobie w tę samą stronę. Czego tu brakuje?', ['Zasady, kto ustępuje', 'Szerszego korytarza na 10 osób', 'Trzeciej osoby', 'Większej prędkości'], 'Obie robią to samo w tej samej chwili, więc zderzenie się powtarza.'),
    4: Q('D', 'Skąd livelock często bierze się w kodzie?', ['Z użycia final', 'Z braku komentarzy', 'Ze zbyt krótkich nazw', 'Z naprawy zakleszczenia przez ciągłe wycofywanie się'], 'tryLock() i ponawianie usuwa wieczne czekanie, ale może wprowadzić wieczne próbowanie.'),
    5: Q('D', 'Dwa wątki zderzają się co 50 ms. Która zmiana pomoże?', ['Stała przerwa 100 ms', 'Usunięcie przerwy', 'Dodanie trzeciego wątku', 'Losowa długość przerwy'], 'Stała, choćby dłuższa, obudzi oba razem. Losowa rozdzieli je w czasie.'),
    6: Q('D', 'Jaka zasada usuwa zderzenia bez losowania?', ['Obaj ustępują dwa razy', 'Ustępuje ten, kto pierwszy zauważy drugiego', 'Nikt nigdy nie ustępuje', 'Ustępuje zawsze wątek o większym numerze'], 'Role są różne i stałe, więc wątki nie robią już tego samego naraz.'),
    7: Q('B', 'Po co ponawianiu limit prób?', ['Żeby przyspieszyć próby', 'Żeby stały błąd nie był powtarzany bez końca', 'Żeby wątki się zakleszczyły', 'Bo pętla for go wymaga'], 'Po limicie zgłoś problem albo odłóż zadanie. Ktoś się wtedy o nim dowie.'),
    8: Q('C', 'W kilku zrzutach te same wątki są RUNNABLE w metodzie retry(). O czym to świadczy?', ['O zakleszczeniu', 'O braku pamięci w programie', 'O możliwym livelocku', 'O zamkniętej puli'], 'Zakleszczone byłyby BLOCKED lub WAITING. Sprawdź jeszcze, czy przybywa gotowych zadań.'),
    9: Q('A', 'Czy Java ma metodę, która wykryje livelock, tak jak findDeadlockedThreads()?', ['Nie, trzeba samemu mierzyć postęp', 'Tak, ThreadMXBean.findLivelockedThreads()', 'Tak, Thread.isLivelocked()', 'Tak, ale tylko w main'], 'Java nie wie, które wykonanie kodu jest dla Ciebie postępem. Wiesz to Ty: np. liczba obsłużonych zamówień.'),
    10: Q('A', 'Czemu po każdej porażce warto zwiększać zakres losowania?', ['Przy tłoku próby same się rozrzedzą', 'Żeby szybciej skończyły się wszystkie próby', 'Bo Random nie zna małych liczb', 'Żeby przerwy były równe'], 'Dwóm wątkom wystarczy mały zakres, a stu potrzeba dużego. Zakres sam się dopasuje.'),
    11: Q('D', 'Która para objawów pasuje do livelocka?', ['Procesor wolny, logi puste', 'Procesor wolny, logi rosną', 'Procesor zajęty, wyników przybywa', 'Procesor zajęty, wyników brak'], 'Trzecia para to po prostu zdrowa, ciężka praca.'),
    12: Q('A', 'Zadania stoją, a procesor jest wolny. Czego szukać najpierw?', ['Czekania: zakleszczenia albo wolnego zasobu', 'Livelocka', 'Pętli bez końca', 'Zbyt częstego ponawiania'], 'Pozostałe trzy kłopoty zużywałyby procesor, a tu nikt nie pracuje.'),
    13: Q('C', 'Co wypisze:', ['1', '0', '5', '2'], 'Obie osoby zawsze zmieniają pas razem, więc zderzają się w każdej z pięciu rund.', M('', 'int a = 0, b = 0, collisions = 0;\nfor (int round = 0; round < 5; round++) {\n    if (a != b) break;\n    collisions++;\n    a = 1 - a;\n    b = 1 - b;\n}\nSystem.out.println(collisions);')),
    14: Q('B', 'Co to jest „jitter” przy ponawianiu?', ['Błąd zegara w komputerze', 'Losowa część przerwy', 'Liczba prób', 'Numer wątku'], 'Dzięki niej wątki, które zderzyły się razem, nie wrócą razem.'),
    15: Q('D', 'Dwa serwisy mają ustalone: przy konflikcie wygrywa ten z mniejszym id. Jaka jest zaleta wobec losowania?', ['Działa bez sieci', 'Nie trzeba nadawać id', 'Każdy wygrywa tak samo często', 'Wynik jest pewny już po pierwszym konflikcie'], 'Wadą jest to, że zawsze przegrywa ten sam. Czasem trzeba o to zadbać.'),
    16: Q('B', 'Przerwy 1 s, 2 s, 4 s, 8 s… bez limitu. Co jest nie tak po 20 porażkach?', ['Przerwy są za krótkie', 'Następna przerwa trwa wiele dni', 'Przerwy zaczną maleć', 'Nic'], '2 do potęgi 20 sekund to około 12 dni. Ustal największą przerwę, np. minutę.'),
    17: Q('B', 'Program próbny pokazuje livelock. Jak zrobić, by zawsze się skończył?', ['Użyć join() bez limitu w wątku main', 'Ograniczyć liczbę prób lub czas', 'Dodać println()', 'Zwiększyć liczbę wątków'], 'Livelock z definicji sam się nie skończy.'),
    18: Q('C', 'Zadanie nie udało się 5 razy z rzędu, zawsze z „zły format danych”. Co zrobić?', ['Próbować co sekundę', 'Dodać losową przerwę', 'Odłożyć je i zgłosić człowiekowi', 'Podwoić liczbę prób'], 'Złe dane same się nie poprawią. Przerwa pomaga tylko przy błędach chwilowych.'),
    19: Q('B', 'Czy stan RUNNABLE dowodzi, że wątek robi coś pożytecznego?', ['Tak, zawsze', 'Nie, może kręcić się w miejscu', 'Tak, jeśli to main', 'Nie, oznacza sen'], 'Stan mówi o wątku, a nie o wyniku. Do oceny potrzebny jest licznik gotowych zadań.'),
    20: Q('A', 'Jaki wykres najszybciej pokaże livelock?', ['Liczba gotowych zadań na minutę', 'Zajętość dysku', 'Liczba klas w programie', 'Temperatura i zajętość procesora'], 'Spada do zera, choć procesor pracuje. Warto na nim ustawić alarm.'),
    21: Q('A', 'Wiadomość z błędem wraca na początek kolejki. Co się stanie z następnymi?', ['Nigdy nie dojdą do obsługi', 'Przeskoczą ją', 'Zostaną usunięte', 'Zostaną obsłużone po dwa razy'], 'Konsument ciągle bierze tę samą. Odkładaj ją na koniec, a po kilku próbach na bok.'),
    22: Q('B', 'Czemu wysyłanie w Ethernecie po zderzeniu czeka losowo?', ['Żeby oszczędzać prąd', 'Żeby nadajniki nie zaczęły znów razem', 'Żeby dane były krótsze', 'Bo kable są wolne'], 'Po każdym następnym zderzeniu zakres się podwaja. Ta sama sztuczka działa w ponawianiu żądań.'),
    23: Q('B', 'Serwer padł i wstał, a 10 000 klientów łączy się w tej samej sekundzie. Skutek?', ['Wszyscy połączą się szybciej', 'Serwer może paść ponownie', 'Klienci ustawią się w kolejce', 'Połowa zrezygnuje'], 'Potem znowu wszyscy ponowią razem. Losowa przerwa rozkłada ruch na dłuższy czas.'),
    24: Q('B', 'Co to jest kolejka odrzuconych wiadomości (dead letter queue)?', ['Kolejka bez limitu', 'Miejsce na zadania, które stale się nie udają', 'Kopia zapasowa bazy', 'Lista zamkniętych wątków'], 'Dzięki niej jedno złe zadanie nie blokuje reszty i nie ginie bez śladu.'),
    25: Q('A', 'Co wypisze:', ['1', '5', '0', '2'], 'Ustępuje tylko b, więc po pierwszym zderzeniu są na różnych pasach.', M('', 'int a = 0, b = 0, collisions = 0;\nfor (int round = 0; round < 5; round++) {\n    if (a != b) break;\n    collisions++;\n    b = 1 - b;\n}\nSystem.out.println(collisions);')),
    26: Q('C', 'Dwa programy co minutę ustawiają ten sam przełącznik: jeden na „tak”, drugi na „nie”. Jak to naprawić?', ['Uruchamiać je częściej', 'Dodać trzeci program', 'Jedno ustawienie, jeden właściciel', 'Dodać losową przerwę'], 'Każdy działa poprawnie, ale razem niszczą swoją pracę. Losowość tylko zmieni rytm walki.'),
    27: Q('A', 'Ogrzewanie włącza się poniżej 21, chłodzenie powyżej 21. Co poprawi sytuację?', ['Odstęp między progami, np. 20 i 24', 'Ten sam próg, ale 22', 'Szybszy pomiar', 'Mocniejsze ogrzewanie'], 'W przerwie między progami oba urządzenia odpoczywają. Tak ustawia się też automatyczne dokładanie serwerów.'),
    28: Q('A', 'Pętla z compareAndSet() ma dużo nieudanych prób. Czemu to nie livelock?', ['Każda porażka znaczy, że komuś się udało', 'Bo compareAndSet() czeka', 'Bo używa blokady', 'Bo próby są tanie'], 'Całość idzie do przodu. Pojedynczy wątek może mieć pecha, ale ktoś zawsze kończy.'),
    29: Q('A', 'Dwa wątki kręcą się na tryLock() w odwrotnej kolejności. Najlepsza naprawa?', ['Ta sama kolejność blokad i zwykły lock()', 'Więcej prób', 'Zamiana na volatile', 'Wyższy priorytet obu wątków'], 'Gdy porządek jest stały, nie ma konfliktu, więc nie ma po co ustępować.'),
    30: Q('D', 'Co robi Thread.yield() po zderzeniu?', ['Usypia wątek na losowy czas', 'Oddaje blokadę', 'Kończy wątek', 'Podpowiada systemowi, że może dać czas innym'], 'System może to zignorować. Oba wątki zwykle wracają prawie w tej samej chwili.'),
    31: Q('C', 'Która przerwa jest dobra przy piątej próbie, gdy start to 20 ms, a limit 1000 ms?', ['Zawsze 20 ms', 'Zawsze 320 ms', 'Losowa od 0 do 320 ms', 'Losowa od 0 do 5 ms'], 'Zakres: 20, 40, 80, 160, 320. Równe 320 ms u wszystkich znów dałoby zderzenie.'),
    32: Q('C', 'Czy sprawdzisz livelock testem, który ma stały rytm obu wątków?', ['Nie, takich testów nie da się zrobić', 'Tak, wystarczy sleep(50)', 'Tak, np. barierą przed każdą próbą', 'Nie, bo bariera go usuwa'], 'Bariera wymusza najgorszą chwilę za każdym razem, więc błąd nie zależy od szczęścia.'),
    33: Q('B', 'Co wypisze:', ['10 10 10', '10 20 40', '20 40 80', '10 20 30'], 'Najpierw dopisuje bieżącą przerwę, a dopiero potem ją podwaja.', M('', 'int pause = 10;\nStringBuilder text = new StringBuilder();\nfor (int attempt = 1; attempt <= 3; attempt++) {\n    text.append(pause).append(" ");\n    pause *= 2;\n}\nSystem.out.println(text.toString().trim());')),
    34: Q('B', 'Dwie transakcje w bazie ciągle wchodzą w konflikt i obie zaczynają od nowa. Co pomoże?', ['Dłuższe transakcje', 'Losowa przerwa i limit powtórzeń', 'Więcej kolumn', 'Powtarzanie od razu i bez przerwy'], 'Pomagają też krótsze transakcje i stała kolejność zmienianych wierszy.'),
    35: Q('A', 'Skrzynka A automatycznie odpowiada skrzynce B, a B automatycznie A. Jak przerwać?', ['Nie odpowiadać na listy od automatów', 'Odpowiadać dwa razy', 'Skrócić treść', 'Wysyłać szybciej'], 'Prawdziwe programy pocztowe oznaczają takie listy nagłówkiem Auto-Submitted.'),
    36: Q('D', 'Po co licznik przekazań (np. najwyżej 10) w wiadomości między serwisami?', ['Żeby ją zaszyfrować', 'Żeby dotarła szybciej niż inne', 'Żeby policzyć serwisy', 'Żeby nie krążyła w kółko'], 'Każde przekazanie zmniejsza licznik. Podobnie działa TTL w pakietach sieci.'),
    37: Q('D', 'Dwa wątki używają new Random(42) do losowania przerw. Co jest nie tak?', ['Random nie działa w wątkach', '42 to za mało', 'Przerwy będą za długie', 'Oba wylosują te same liczby'], 'To samo ziarno daje ten sam ciąg, czyli znowu wspólny rytm. Użyj ThreadLocalRandom.'),
    38: Q('C', 'Co jest ważniejsze w logu ponawiania?', ['Kolor tekstu', 'Nazwa pliku', 'Numer próby i powód porażki', 'Sama informacja, że był błąd'], 'Rosnący numer próby od razu pokazuje kłopot, a powód mówi, czy ponawianie ma sens.'),
    39: Q('B', 'Kiedy zamiast ponawiania lepiej ustawić chętnych w kolejce?', ['Gdy konfliktów prawie nie ma', 'Gdy walka o zasób trwa stale', 'Gdy jest jeden wątek', 'Gdy zadania są niezależne'], 'Przy ciągłym tłoku ponawianie marnuje pracę. W kolejce każdy zrobi swoje raz.'),
    40: Q('C', 'Wątek w pętli: if (!tryLock()) continue; bez żadnej przerwy. Co powiesz w recenzji?', ['Dobrze, najszybsza wersja', 'Trzeba usunąć continue', 'Zajmuje cały rdzeń, dodaj przerwę lub zwykły lock()', 'Trzeba dodać drugą pętlę'], 'Kręci się miliony razy na sekundę i spowalnia tego, na kogo czeka.'),
    41: Q('A', 'Co wypisze:', ['0', '2', '1', '5'], 'Zła wiadomość wraca na początek, więc pozostałe nie dostają szansy.', M('', 'Deque<String> queue = new ArrayDeque<>(List.of("zła", "a", "b"));\nint done = 0;\nfor (int step = 0; step < 5; step++) {\n    String message = queue.poll();\n    if (message == null) break;\n    if (message.equals("zła")) queue.addFirst(message);\n    else done++;\n}\nSystem.out.println(done);')),
    42: Q('A', 'Ile średnio rund potrzeba po zderzeniu, gdy obie osoby rzucają monetą, czy zmienić pas?', ['Około 2', 'Około 10', 'Zawsze 1', 'Nieskończenie wiele'], 'Szansa na różne pasy to 1/2 w każdej rundzie, a to daje średnio dwie.'),
    43: Q('A', 'Czy losowa przerwa daje pewność, że następna próba się uda?', ['Nie, ale długi pech jest coraz mniej możliwy', 'Tak, zawsze', 'Nie, i dlatego jest bez sensu', 'Tak, przy dwóch wątkach'], 'Pewność za pierwszym razem daje stałe pierwszeństwo. Losowanie wystarcza, gdy nie da się go ustalić.'),
    44: Q('B', 'Sprzedawca i kupujący w każdej rundzie zmieniają cenę o tyle samo i w tę samą stronę. Co się dzieje z różnicą?', ['Maleje', 'Nie zmienia się', 'Rośnie dwa razy', 'Znika po 10 rundach'], 'Oboje pracują, a cel jest tak samo daleko. Muszą iść ku sobie.'),
    45: Q('C', 'Warunek końca to buyer == seller, a ceny zmieniają się co 7. Co może się stać?', ['Umowa i tak zawsze dojdzie do skutku', 'Ceny będą ujemne od razu', 'Miną się i negocjacje potrwają dalej', 'Kod się nie skompiluje'], 'Bezpieczniej sprawdzać buyer >= seller.'),
    46: Q('D', 'Która sytuacja jest zwykłym czekaniem, a nie livelockiem?', ['Dwa wątki wciąż się wycofują', 'Wiadomość wraca do kolejki tysiąc razy', 'Dwa skrypty zmieniają ten sam plik', 'Wątek śpi w take() na pustej kolejce'], 'Śpiący wątek nie zużywa procesora i ruszy, gdy przyjdzie praca.'),
    47: Q('B', 'Ponawianie działa na trzech poziomach: klient 3 razy, serwis 3 razy, baza 3 razy. Ile prób może trafić do bazy?', ['9', '27', '3', '6'], '3 · 3 · 3. W czasie awarii ruch rośnie wtedy wielokrotnie, więc ponawiaj na jednym poziomie.'),
    48: Q('D', 'Które żądanie można bezpiecznie ponawiać?', ['„Pobierz opłatę” bez numeru operacji', '„Dodaj 10 do salda”', '„Wyślij SMS”', '„Pokaż stan zamówienia”'], 'Odczyt nic nie zmienia. Pozostałym daj numer operacji, żeby powtórka została rozpoznana.'),
    49: Q('D', 'Co wypisze:', ['0', '2', 'nic, pętla bez końca', '1'], 'Zła wiadomość idzie na koniec, więc dobra zostaje obsłużona. Potem w kółko wraca już tylko zła.', M('', 'Deque<String> queue = new ArrayDeque<>(List.of("zła", "a"));\nint done = 0;\nfor (int step = 0; step < 5; step++) {\n    String message = queue.poll();\n    if (message == null) break;\n    if (message.equals("zła")) queue.addLast(message);\n    else done++;\n}\nSystem.out.println(done);')),
    50: Q('C', 'Odłożenie złej wiadomości na koniec kolejki odblokowało resztę. Czy to wystarczy?', ['Tak, problem zniknął', 'Nie, trzeba ją dać na początek', 'Nie, będzie krążyć wiecznie bez limitu prób', 'Tak, jeśli kolejka jest długa'], 'Przy pustej kolejce konsument znów będzie mielił tylko ją.'),
    51: Q('A', 'Czemu livelock trudniej zauważyć niż zakleszczenie?', ['Program wygląda na zajęty pracą', 'Trwa zawsze krócej', 'Nie ma żadnych skutków', 'Nie widać go na żadnym wykresie'], 'Monitoring „procesor pracuje, logi są” świeci na zielono. Pilnuj liczby wyników.'),
    52: Q('D', 'Dwa roboty w wąskim korytarzu cofają się o krok, gdy się spotkają. Jaka zasada je przepuści?', ['Oba cofają się o dwa kroki', 'Oba przyspieszają', 'Oba czekają sekundę', 'Robot z większym numerem wraca do wnęki'], 'Tylko jeden ustępuje i to na tyle, by drugi mógł przejechać.'),
    53: Q('C', 'Gdzie sprawdzić, czy ponawianie w ogóle ma sens?', ['W nazwie metody', 'W liczbie wątków', 'W rodzaju błędu', 'W rozmiarze danych'], '„Brak połączenia” może minąć. „Nie ma takiego produktu” nie zmieni się od powtarzania.'),
    54: Q('C', 'Serwis zwraca kod 429 (za dużo żądań). Co zrobić?', ['Ponowić natychmiast', 'Ponowić dwa razy szybciej', 'Odczekać i pytać rzadziej', 'Wysłać żądanie z innego wątku'], 'Często odpowiedź ma nagłówek Retry-After z czasem przerwy. Szybkie próby pogorszą sprawę.'),
    55: Q('C', 'Optymistyczny zapis z numerem wersji: kiedy sprawdza się najgorzej?', ['Gdy jest dużo odczytów i mało zmian', 'Gdy zapisuje jedna osoba', 'Gdy wielu naraz zmienia to samo', 'Gdy dane są małe'], 'Większość pracy ląduje w koszu i zaczyna się od nowa. Wtedy lepsza jest blokada albo kolejka.'),
    56: Q('C', 'Co wypisze:', ['WAITING', 'BLOCKED', 'RUNNABLE', 'TERMINATED'], 'Wątek kręci się w pętli, więc dla Javy cały czas działa.', M('static volatile boolean stop;', 'Thread spinning = new Thread(() -> {\n    while (!stop) Thread.onSpinWait();\n});\nspinning.start();\nThread.sleep(100);\nSystem.out.println(spinning.getState());\nstop = true;')),
    57: Q('B', 'Losowa przerwa z zakresu 0–10 ms, a klientów jest 5000. Co się stanie?', ['Wszyscy połączą się w ciągu 10 milisekund', 'Nadal będzie tłok, zakres jest za mały', 'Zakres nie ma znaczenia', 'Połowa dostanie błąd kompilacji'], 'Na każdą milisekundę wypada 500 prób. Dlatego zakres powinien rosnąć po porażce.'),
    58: Q('C', 'Strażnik widzi: prób przybywa, gotowych nie, od minuty. Co powinien zrobić?', ['Nic, trwa praca', 'Zwiększyć liczbę prób', 'Zgłosić alarm z nazwą zadania i powodem błędu', 'Usunąć logi'], 'Człowiek zobaczy, co się powtarza, i zdecyduje. Samo zwiększanie prób dolewa oliwy do ognia.'),
    59: Q('C', 'Kto wygrywa przy zasadzie „mniejszy numer pierwszy”, gdy konflikty są ciągle?', ['Zawsze ostatni', 'Każdy po równo', 'Zawsze ten sam, a ostatni może długo czekać', 'Losowy'], 'To już inny kłopot: zagłodzenie. Pomaga kolejność przybycia zamiast stałego numeru.'),
    60: Q('A', 'Numerki jak na poczcie zamiast ustępowania. Co dają?', ['Każdy wie, kiedy jest jego kolej', 'Szybszą pracę okienka', 'Brak czekania', 'Możliwość wejścia dwóch osób naraz'], 'Nie ma walki, więc nie ma zderzeń ani pominiętych. Trzeba tylko obsłużyć kogoś, kto zniknął z numerkiem.'),
    61: Q('D', 'Która klasa Javy realizuje uczciwą kolejkę do blokady?', ['new Object()', 'AtomicBoolean', 'new Thread(true)', 'new ReentrantLock(true)'], 'Czekający wchodzą po kolei. Uwaga: tryLock() bez limitu potrafi tę kolejkę ominąć.'),
    62: Q('B', 'Co wypisze:', ['3', '4', '5', 'nic, pętla bez końca'], 'Licznik przekazań spada z 4 do 0, więc wiadomość krąży cztery razy.', M('', 'int ttl = 4, messages = 0;\nboolean toA = true;\nwhile (ttl > 0) {\n    messages++;\n    toA = !toA;\n    ttl--;\n}\nSystem.out.println(messages);')),
    63: Q('D', 'Ponawiasz całą operację z 10 kroków, bo nie udał się ostatni. Co ulepszyć?', ['Dodać kroki', 'Ponawiać dwa razy szybciej', 'Usunąć ostatni krok', 'Zapisywać zrobione kroki i ponawiać od miejsca błędu'], 'Mniej pracy idzie na marne, a konflikt trwa krócej.'),
    64: Q('B', 'Czemu próba powinna być krótka?', ['Bo Java ją przerwie', 'Krótsza praca rzadziej wchodzi w konflikt', 'Bo limit liczy sekundy', 'Bo dłuższej pracy nie da się już powtórzyć'], 'Rzeczy, które da się przygotować wcześniej, policz przed wzięciem blokad.'),
    65: Q('D', 'W logu 50 000 linii „konflikt, ponawiam” na minutę. Jaki jest dodatkowy kłopot?', ['Log przyspiesza program', 'Log usuwa stare błędy', 'Linie są za krótkie', 'Zapis logów zajmuje dysk i zasłania inne błędy'], 'Zapisuj np. pierwszą, piątą i ostatnią próbę.'),
    66: Q('C', 'Przerwano wątek (interrupt) w czasie ponawiania. Co powinna zrobić pętla?', ['Próbować dalej', 'Zacząć liczyć od zera', 'Zakończyć się', 'Skrócić przerwę'], 'Ktoś chce zamknąć program. Połknięty InterruptedException zmusi go do czekania na wszystkie próby.'),
    67: Q('A', 'Które wywołanie losuje przerwę od 0 do 99 ms?', ['ThreadLocalRandom.current().nextInt(100)', 'Math.random()', 'new Random(100).nextInt()', 'ThreadLocalRandom.current().nextInt(99, 100)'], 'Górna granica jest wyłączona. Ostatnia opcja zawsze da 99.'),
    68: Q('C', 'Po naprawie zakleszczenia przez tryLock() spadła liczba zadań na minutę. Co sprawdzisz?', ['Wersję Javy na serwerze', 'Nazwy blokad', 'Liczbę nieudanych prób', 'Długość logów'], 'Wątki mogą większość czasu ustępować. Stała kolejność blokad zwykle usuwa oba problemy.'),
    69: Q('A', 'Dwaj administratorzy na zmianę cofają nawzajem swoje zmiany. Co to przypomina?', ['Livelock między ludźmi', 'Zakleszczenie', 'Wyciek pamięci', 'Wyścig o blokadę odczytu'], 'Dużo pracy, zero postępu. Pomaga to samo: jeden odpowiedzialny.'),
    70: Q('D', 'Co wypisze:', ['27', '22', '15', '21'], 'Temperatura skacze 22, 21, 22, 21, 22, 21 i po sześciu krokach jest tam, gdzie była.', M('', 'int temperature = 21;\nfor (int step = 0; step < 6; step++) {\n    if (temperature < 22) temperature++;\n    else temperature--;\n}\nSystem.out.println(temperature);')),
    71: Q('D', 'Który zestaw najlepiej opisuje dobre ponawianie?', ['Od razu, bez limitu', 'Stała przerwa i 1000 prób', 'Bez przerwy, ale z logiem', 'Losowa, rosnąca przerwa, limit prób, rodzaj błędu'], 'Każdy element chroni przed czym innym: zderzeniem, tłokiem, wiecznością i bezsensem.'),
    72: Q('A', 'Biblioteka (np. Resilience4j) robi ponawianie za Ciebie. Co i tak musisz ustalić?', ['Które błędy ponawiać i ile razy', 'Jak działa pętla for', 'Ile rdzeni ma klient', 'Nic, wszystko zgadnie'], 'Biblioteka nie wie, że „złe hasło” nie minie, a „brak sieci” może.'),
    73: Q('B', 'Czy livelock może dotyczyć jednego wątku?', ['Nie, zawsze potrzeba dwóch', 'Podobny objaw daje ponawianie błędu, który nie minie', 'Tak, gdy wątek śpi', 'Nie, bo main nie ma blokad'], 'Naprawa też jest podobna: limit prób i odłożenie zadania.'),
    74: Q('B', 'Kiedy priorytet Thread.setPriority() rozwiąże livelock?', ['Zawsze', 'Nie można na to liczyć', 'Gdy jest 10', 'Gdy oba wątki mają ten sam'], 'To tylko podpowiedź dla systemu. Pierwszeństwo zapisz w swoim kodzie.'),
    75: Q('A', 'Test losowego ponawiania czasem nie mieści się w limicie 3 prób. Co zrobić z testem?', ['Podstawić własne źródło losowości i dać zapas', 'Powtarzać, aż przejdzie', 'Usunąć limit z programu', 'Usunąć losowość z programu'], 'Random przekazany przez konstruktor pozwala w teście ustalić ziarno i wynik.'),
    76: Q('C', 'Dwa wątki przy konflikcie robią: usuń swój wpis, poczekaj 10 ms, dodaj wpis. Gdzie jest symetria?', ['W nazwach wpisów', 'W liczbie wątków', 'W tym samym kroku i tym samym czasie', 'W typie listy'], 'Wystarczy zmienić jedno: kto usuwa albo ile czeka.'),
    77: Q('B', 'Jak najprościej uniknąć konfliktu o jeden zapis w bazie?', ['Ponawiać w nieskończoność', 'Zmienić stan jednym poleceniem, np. UPDATE … WHERE wolne', 'Odczytać, poczekać i zapisać', 'Zapisywać z dwóch wątków'], 'Baza wybierze zwycięzcę sama, a przegrany od razu zobaczy, że zmieniono 0 wierszy.'),
    78: Q('C', 'Co wypisze:', ['310', '150', '250', '500'], 'Kolejne przerwy to 10, 20, 40, 80 i 100, bo 160 obcina limit.', M('', 'int sum = 0;\nfor (int n = 0; n < 5; n++) sum += Math.min(100, 10 << n);\nSystem.out.println(sum);')),
    79: Q('D', 'Wątek po 3 próbach rezygnuje i zwraca false, a wywołujący tego nie sprawdza. Skutek?', ['Wątek sam spróbuje jeszcze raz', 'Pojawi się wyjątek', 'Zadanie wykona ktoś inny', 'Zadanie po cichu przepadnie'], 'Wyjątek trudniej przeoczyć niż false.'),
    80: Q('A', 'Livelock czy nie: 8 wątków, dużo konfliktów, ale 500 zadań na sekundę gotowych.', ['Nie, tylko marnowana jest część pracy', 'Tak, bo są konflikty', 'Tak, bo jest 8 wątków', 'Nie, bo nie ma blokad'], 'Postęp jest. Zmniejszenie liczby konfliktów może jednak mocno przyspieszyć program.'),
    81: Q('D', 'Która zmiana ukrywa livelock zamiast go naprawić?', ['Ustalenie stałego pierwszeństwa', 'Kolejka zamiast walki', 'Limit prób ze zgłoszeniem', 'Usunięcie logów o konflikcie'], 'Procesor nadal mieli, tylko nikt już nie widzi dlaczego.'),
    82: Q('A', 'Kubernetes w kółko uruchamia program, który od razu pada. Co robi między próbami?', ['Czeka coraz dłużej', 'Czeka zawsze sekundę', 'Uruchamia dwa naraz', 'Usuwa program'], 'Stan nazywa się CrashLoopBackOff. Przerwy rosną do 5 minut, żeby nie zajmować serwera.'),
    83: Q('D', 'Co jest „postępem” w programie przyjmującym zamówienia?', ['Liczba prób', 'Zajęty procesor', 'Liczba linii w logu', 'Liczba obsłużonych zamówień'], 'Mierz to, na czym zależy użytkownikowi.'),
    84: Q('C', 'Klient ponawia żądanie, bo serwer odpowiada po 12 s, a limit klienta to 10 s. Co się dzieje na serwerze?', ['Pracuje mniej', 'Odpowiada za drugim razem dużo szybciej', 'Robi tę samą pracę wiele razy na darmo', 'Zamyka się'], 'Żadna odpowiedź nie zdąży, a obciążenie rośnie. Dopasuj limit albo skróć pracę.'),
    85: Q('D', 'Co wypisze:', ['gotowe', 'poddaję się po 2', 'nic, pętla bez końca', 'poddaję się po 3'], 'Próba zawsze się nie udaje, a pętla dopuszcza trzy.', M('static boolean tryOnce() {\n    return false;\n}', 'int attempts = 0;\nboolean done = false;\nwhile (!done && attempts < 3) {\n    attempts++;\n    done = tryOnce();\n}\nSystem.out.println(done ? "gotowe" : "poddaję się po " + attempts);')),
    86: Q('A', 'Czemu limit liczby prób warto łączyć z limitem czasu?', ['10 prób z rosnącą przerwą może trwać bardzo długo', 'Bo jeden limit nie działa', 'Bo próby są darmowe', 'Żeby było więcej prób'], 'Użytkownik czeka na odpowiedź, a nie na numer próby.'),
    87: Q('C', 'Czym jest konflikt, po którym warto ponowić?', ['Brak uprawnień', 'Pusty adres e-mail', 'Ktoś właśnie zmienił ten sam wiersz', 'Nieznany numer produktu'], 'Za chwilę wiersz będzie wolny. Pozostałe przypadki wymagają zmiany danych lub uprawnień.'),
    88: Q('D', 'Dwa wątki wymieniają się „ty pierwszy” przez wspólną flagę. Jak to uprościć?', ['Dodać drugą flagę', 'Zamienić flagę na liczbę', 'Dodać trzeci wątek', 'Użyć jednej zwykłej blokady'], 'Blokada sama wybierze pierwszego, a drugi poczeka bez zużywania procesora.'),
    89: Q('B', 'Czy synchronized może wywołać livelock między dwoma wejściami do tego samego bloku?', ['Tak, bo oba wątki się wycofują', 'Nie, jeden wchodzi, a drugi czeka', 'Tak, przy trzech wątkach', 'Nie, bo oba wchodzą'], 'Nikt nie rezygnuje i nie zaczyna od nowa. Do livelocka potrzebne jest wycofywanie się.'),
    90: Q('D', 'Która linia w logu powinna Cię najbardziej zaniepokoić?', ['próba 1 z 5', 'próba 2 udana', 'odłożono po 5 próbach', 'próba 48213, konflikt'], 'Brakuje limitu prób, a powód od dawna się nie zmienia.'),
    91: Q('C', 'Dwa automaty handlujące przebijają nawzajem swoje ceny o grosz. Jak to się skończy bez zabezpieczeń?', ['Ceny się wyrównają', 'Automaty się zakleszczą', 'Cena pójdzie w absurd', 'Oba same się wyłączą'], 'Zdarzyło się to naprawdę: książka w sklepie internetowym kosztowała miliony dolarów. Potrzebna jest cena graniczna.'),
    92: Q('A', 'Gdzie najlepiej umieścić ponawianie w programie z wieloma warstwami?', ['W jednym miejscu, które zna cel operacji', 'W każdej warstwie po trochu', 'W konstruktorze', 'W main'], 'Wtedy wiadomo, ile naprawdę będzie prób, i czy powtórka jest bezpieczna.'),
    93: Q('B', 'Bezpiecznik (circuit breaker) po serii błędów przestaje pytać serwis. Jak pomaga przy ponawianiu?', ['Zwiększa liczbę prób', 'Przerywa bezsensowne próby, gdy serwis leży', 'Naprawia serwis', 'Usuwa losowość'], 'Serwis dostaje czas na powrót, a Twoje wątki się nie marnują.'),
    94: Q('C', 'Oba wątki po konflikcie czekają: jeden 10 ms, drugi 20 ms, zawsze tak samo. Czy to wystarczy?', ['Nie, musi być losowo', 'Nie, trzeba równych przerw', 'Zwykle tak, bo przerwy są różne', 'Tak, ale tylko dla 100 wątków'], 'Rytm jest zepsuty przez stałą różnicę. Przy wielu wątkach łatwiej jednak losować.'),
    95: Q('C', 'Co wspólnego mają zakleszczenie i livelock?', ['Zajęty procesor', 'Stan BLOCKED', 'Brak postępu', 'Wyjątek na konsoli'], 'Różni je sposób: stanie w miejscu albo bieganie w miejscu.'),
    96: Q('B', 'Kolejka wiadomości ma 100 000 zadań, a konsument od godziny „pracuje”. Jak szybko sprawdzić, czy to nie livelock?', ['Policzyć wątki', 'Zobaczyć, czy kolejka maleje', 'Zrestartować serwer', 'Dodać zadania'], 'Długość kolejki i numer ostatniego gotowego zadania mówią więcej niż zajęty procesor.'),
    97: Q('B', 'Ponawianie z losową przerwą działa, ale średnio potrzeba 6 prób. Co dalej?', ['Zwiększyć limit prób do 100', 'Znaleźć przyczynę konfliktów', 'Usunąć przerwę', 'Zostawić, działa'], 'Pięć z sześciu prób idzie na marne. Może wystarczy krótsza praca pod blokadą albo inny podział danych.'),
    98: Q('B', 'Który opis pasuje do „uprzejmej” wersji rezerwacji sali?', ['Pierwszy bierze salę, drugi dostaje odmowę', 'Oboje widzą konflikt i oboje rezygnują', 'Oboje dostają salę', 'Sala wybiera osobę'], 'Potem oboje próbują znowu i historia się powtarza. putIfAbsent() od razu wskazuje jedną osobę.'),
    99: Q('D', 'Recenzja: while (!save()) { } z komentarzem „kiedyś się uda”. O co zapytasz?', ['O nazwę metody', 'O kolor komentarza', 'O liczbę rdzeni', 'Co, jeśli błąd nigdy nie minie?'], 'Bez limitu, przerwy i logu jeden zły rekord zajmie rdzeń na zawsze.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Zajęty procesor oznacza postęp', 'Zepsuj symetrię, ogranicz próby, mierz wyniki', 'Ustępować powinni zawsze wszyscy', 'Livelock wykryje jstack'], 'Symetrię psuje pierwszeństwo, losowa przerwa albo kolejka.'),
  },
  grafiki: [
    { plik: 'q-korytarz', pytania: [3, 6, 42], svg: ['warstwy', { title: 'Dwie osoby na jednym pasie',
      alt: 'Obie ustępują: nigdy. Ustępuje jedna: od razu. Obie losują: średnio dwie rundy.',
      rows: [{ name: 'obie ustępują', desc: 'lewo i lewo, prawo i prawo…', tag: 'nigdy', tone: 'no' }, { name: 'ustępuje druga', desc: 'pierwsza zostaje na swoim pasie', tag: 'od razu', tone: 'ok' }, { name: 'obie rzucają monetą', desc: 'w połowie przypadków będą na różnych', tag: 'około 2 rundy', tone: 'net' }], note: 'Problemem jest identyczna reakcja, a nie sama uprzejmość.' }] },
    { plik: 'q-przerwa', pytania: [5, 10, 31, 57], svg: ['warstwy', { title: 'Zakres losowania przerwy',
      alt: 'Próba 1: 0-20 ms, próba 2: 0-40, próba 3: 0-80, próba 7: 0-1000 ms.',
      rows: [{ name: 'po 1. porażce', desc: 'losuj od 0 do 20 ms', tag: '20', tone: 'ok' }, { name: 'po 2. porażce', desc: 'losuj od 0 do 40 ms', tag: '40', tone: 'net' }, { name: 'po 3. porażce', desc: 'losuj od 0 do 80 ms', tag: '80', tone: 'host' }, { name: 'po 7. i dalszych', desc: 'losuj od 0 do 1000 ms i nie więcej', tag: 'limit', tone: 'vio' }], note: 'Mały tłok rozwiąże się szybko, duży sam się rozrzedzi.' }] },
    { plik: 'q-kolejka', pytania: [21, 24, 50], svg: ['przeplyw', { title: 'Co zrobić ze złą wiadomością?',
      alt: 'Porażka, powrót na koniec kolejki, druga i trzecia próba, osobna lista.',
      steps: [{ code: 'porażka', lines: ['próba 1'], tone: 'no' }, { code: 'na koniec', lines: ['inne idą', 'przed nią'], tone: 'net' }, { code: 'próby 2 i 3', lines: ['może błąd', 'minął'], tone: 'host' }, { code: 'na bok', lines: ['obejrzy', 'człowiek'], tone: 'vio' }],
      note: 'Powrót na początek kolejki zatrzymałby wszystkie pozostałe.' }] },
    { plik: 'q-warstwy', pytania: [47, 92], svg: ['przeplyw', { title: 'Ponawianie na każdym poziomie się mnoży',
      alt: 'Klient 3 razy, serwis 3 razy, baza dostaje 27 prób.',
      steps: [{ code: 'użytkownik', lines: ['1 kliknięcie'], tone: 'net' }, { code: 'klient', lines: ['3 próby'], tone: 'host' }, { code: 'serwis', lines: ['3 na każdą,', 'razem 9'], tone: 'vio' }, { code: 'baza', lines: ['3 na każdą,', 'razem 27'], tone: 'no' }],
      note: 'Baza leży, a dostaje 27 razy więcej pytań. Ponawiaj w jednym miejscu.' }] },
    { plik: 'q-objawy', pytania: [2, 8, 11, 12, 95], svg: ['warstwy', { title: 'Co widać z zewnątrz?',
      alt: 'Praca: procesor zajęty, wyniki rosną. Livelock: zajęty, wyniki stoją. Zakleszczenie: wolny, wyniki stoją.',
      rows: [{ name: 'zwykła praca', desc: 'procesor zajęty, wyników przybywa', tag: 'dobrze', tone: 'ok' }, { name: 'livelock', desc: 'procesor zajęty, wyniki stoją', tag: 'alarm', tone: 'host' }, { name: 'zakleszczenie', desc: 'procesor wolny, wyniki stoją', tag: 'alarm', tone: 'no' }], note: 'O alarmie decydują wyniki. Procesor podpowiada tylko, gdzie szukać.' }] },
  ],
};
