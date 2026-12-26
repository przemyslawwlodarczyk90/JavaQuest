// 05/29 Watki demony
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', TU = C + 'TimeUnit', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', SES = C + 'ScheduledExecutorService', AI = C + 'atomic.AtomicInteger', BQ = C + 'BlockingQueue', LBQ = C + 'LinkedBlockingQueue', CF = C + 'CompletableFuture', CHM = C + 'ConcurrentHashMap', MAP = 'util.Map', TF = C + 'ThreadFactory';
const DEMON = `static void pause(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

static Thread daemon(String name, Runnable task) {
    Thread thread = new Thread(task, name);
    thread.setDaemon(true); // zawsze przed start()
    thread.start();
    return thread;
}

`;
const HOOK = `static final long START = System.nanoTime();

// ten kod wykona się na samym końcu programu
static void atExit(Runnable report) {
    Runtime.getRuntime().addShutdownHook(new Thread(report));
}

static long millis() {
    return (System.nanoTime() - START) / 1_000_000;
}

`;
const FACT = `static Thread daemonThread(Runnable task) {
    Thread thread = new Thread(task);
    thread.setDaemon(true);
    return thread;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Metoda `main` się skończyła, a program działa dalej. Albo odwrotnie: skończył się, zanim zapisał plik. O jednym i drugim decyduje to, czy wątek jest demonem. Zobaczysz, jak wybrać dobrze.' },
    { naglowek: 'Czym są wątki demoniczne', nowyNaglowek: 'Demon to pomocnik', tekst: 'Java kończy program, gdy skończą się wszystkie **zwykłe** wątki. Na demony nie czeka. Znikają w połowie pracy, bez ostrzeżenia. Dlatego demon nadaje się do pomocy w tle, a nie do ważnych zapisów.' },
    { naglowek: 'Wątki demoniczne jako światła w pustym biurze', nowyNaglowek: 'Muzyka w sklepie', tekst: 'W sklepie gra muzyka. Gdy wyjdzie ostatni klient i ostatni sprzedawca, prąd zostaje wyłączony i piosenka urywa się w pół słowa. Nikt nie czeka na refren. Gdyby jednak ktoś jeszcze liczył kasę, światło by się paliło.' },
    { naglowek: 'Kiedy JVM kończy program', nowyNaglowek: 'Kto trzyma program przy życiu?', tekst: 'Liczą się tylko zwykłe wątki. `main` jest jednym z nich:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Czy program się skończy?',
      alt: 'Zostały same demony: koniec od razu. Działa choć jeden zwykły wątek: program czeka.',
      rows: [{ name: 'main działa', desc: 'main to zwykły wątek', tag: 'program działa', tone: 'net' }, { name: 'zwykły wątek działa', desc: 'nawet gdy main dawno się skończył', tag: 'program czeka', tone: 'host' }, { name: 'zostały same demony', desc: 'ich praca zostaje ucięta', tag: 'koniec', tone: 'no' }], note: 'Zapomniana pula ma zwykłe wątki i dlatego program „wisi” po main.' }] } },
    { naglowek: 'setDaemon() musi być wywołane przed start()', nowyNaglowek: 'Praktyka: jak zrobić demona', tekst: 'Zawsze **przed** `start()`. Później dostaniesz `IllegalThreadStateException`:', kod: `Thread monitor = new Thread(() -> watchMemory());
monitor.setDaemon(true);
monitor.start();

// to samo krócej
Thread.ofPlatform().daemon().start(() -> watchMemory());` },
    { naglowek: 'Daemon thread nie blokuje zakończenia JVM', nowyNaglowek: 'Praktyka: demony w puli', tekst: 'Pule z `Executors` mają zwykłe wątki. Własne wątki podasz przez fabrykę:', kod: `ExecutorService pool = Executors.newFixedThreadPool(2, task -> {
    Thread thread = new Thread(task);
    thread.setDaemon(true);
    return thread;
});` },
    { naglowek: 'Jak zdecydować: daemon czy user thread', nowyNaglowek: 'Demon czy zwykły?', tekst: 'Zadaj sobie jedno pytanie: **czy ktoś ucierpi, gdy ta praca urwie się w połowie?**', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Co się stanie, gdy praca się urwie?',
      alt: 'Pomiar pamięci: nic, demon. Czyszczenie pamięci podręcznej: nic, demon. Zapis zamówienia: strata, zwykły wątek.',
      rows: [{ name: 'pomiar co minutę', desc: 'nic, i tak nikt go już nie zobaczy', tag: 'demon', tone: 'ok' }, { name: 'usuwanie starych kopii', desc: 'nic, pamięć zaraz zniknie', tag: 'demon', tone: 'ok' }, { name: 'zapis zamówienia', desc: 'klient zapłacił, a zamówienia nie ma', tag: 'zwykły', tone: 'no' }, { name: 'wysyłka maila', desc: 'ktoś nie dostanie wiadomości', tag: 'zwykły', tone: 'no' }], note: 'Masz wątpliwość? Wybierz zwykły wątek i zamknij go na końcu.' }] } },
    { naglowek: 'Typowe zastosowania wątków demonicznych', nowyNaglowek: 'Demony, których nie widać', tekst: 'Te wątki są demonami, choć nikt tego nie napisał:\n\n- wątki **wirtualne** (zawsze),\n- wspólna pula, w której działa `CompletableFuture.supplyAsync()`,\n- wątki utworzone przez innego demona.\n\nJeśli `main` na nie nie poczeka, ich praca przepadnie.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Program konsolowy, który nie chce się zamknąć: niezamknięta pula.\n- `supplyAsync()` w `main`, które „nic nie robi”.\n- Zbieranie pomiarów i odświeżanie danych w tle.\n- Kod Javy, np. odśmiecanie pamięci, też działa w demonach.' },
    { naglowek: 'Pułapka: daemon thread do pracy, która musi się dokończyć', nowyNaglowek: 'Pułapki', tekst: '- Demon nie dochodzi do `finally`, gdy program się kończy.\n- Bufor pliku może nie trafić na dysk.\n- `setDaemon(true)` po `start()` rzuca wyjątek.\n- Wątek dziedziczy ten stan po wątku, który go **utworzył**.\n- Zrobienie z puli demonów ukrywa brak `close()`. Program się skończy, ale razem z niedokończonymi zadaniami.' },
    { naglowek: 'Zapis krytycznych danych jako daemon', nowyNaglowek: 'Źle: zapis w demonie', tekst: 'Program może się skończyć w połowie pliku:', kod: `Thread saver = new Thread(() -> saveOrders());
saver.setDaemon(true);
saver.start();
// main się kończy, a saveOrders() zostaje ucięte` },
    { naglowek: 'Naprawa: zwykły wątek + jawny mechanizm zamykania', nowyNaglowek: 'Dobrze: poczekaj na ważną pracę', tekst: 'Blok `try` czeka na końcu na wszystkie zadania:', kod: `try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    pool.execute(() -> saveOrders());
    pool.execute(() -> sendMails());
} // tu wszystko jest już zrobione` },
    { naglowek: 'Kiedy używać wątków demonicznych', nowyNaglowek: 'A gdy ktoś zamknie program z zewnątrz?', tekst: 'Po `Ctrl+C` lub `System.exit()` ucinane są **także zwykłe wątki**. Java wykona wtedy tylko kod z `addShutdownHook()`. Tam poproś wątki o koniec i poczekaj na nie z limitem.' },
    { naglowek: 'Podsumowanie', tekst: 'Program żyje tak długo, jak ostatni zwykły wątek. Demon jest pomocnikiem, którego wolno uciąć w dowolnej chwili. Ważną pracę daj zwykłym wątkom i zamknij pulę, a `setDaemon(true)` wywołaj przed `start()`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Utwórz wątek-demona, wypisz isDaemon(), uruchom go i spróbuj zmienić ustawienie. Wypisz nazwę wyjątku. Czy po nieudanej próbie wątek nadal jest demonem?', hint: 'Wątek musi jeszcze działać w chwili próby: niech śpi.', solution: main(`Thread thread = new Thread(() -> {
    try {
        Thread.sleep(1000);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
thread.setDaemon(true);
System.out.println(thread.isDaemon()); // true
thread.start();
try {
    thread.setDaemon(false);
} catch (IllegalThreadStateException e) {
    System.out.println(e.getClass().getSimpleName()); // IllegalThreadStateException
}
System.out.println(thread.isDaemon()); // true, nic się nie zmieniło`, '') },
    2: { prompt: 'Uruchom demona z pętlą bez końca, a main zakończ po 350 ms. Zmierz, kiedy program naprawdę się skończył, i policz obroty pętli.', hint: 'Runtime.addShutdownHook() wykona Twój kod tuż przed końcem programu.', solution: imp(AI) + DEMON + HOOK + main(`AtomicInteger rounds = new AtomicInteger();
atExit(() -> System.out.println("koniec programu po " + millis() + " ms, obrotów " + rounds.get())); // około 350-400, 4
daemon("wieczny", () -> {
    while (true) {
        rounds.incrementAndGet();
        pause(100);
    }
});
pause(350);
System.out.println("main skończył"); // nikt demona nie zatrzymywał`, '') },
    3: { prompt: 'Uruchom zwykły wątek na 300 ms i demona bez końca. main niech skończy od razu, bez join(). Na kogo poczeka program?', hint: 'Zapisz czas końca main, zwykłego wątku i programu.', solution: DEMON + HOOK + main(`atExit(() -> System.out.println("program: " + millis() + " ms")); // tuż po zwykłym
daemon("demon", () -> {
    while (true) pause(50);
});
new Thread(() -> {
    pause(300);
    System.out.println("zwykły wątek: " + millis() + " ms"); // około 300
}).start();
System.out.println("main: " + millis() + " ms"); // od razu`, '') },
    4: { prompt: 'Sprawdź, kto jest demonem: main, nowy wątek, wątek z Thread.ofPlatform().daemon(), wątek wirtualny i wątek wspólnej puli. Zanim uruchomisz, zgadnij.', hint: 'Wspólną pulę sprawdzisz przez CompletableFuture.supplyAsync(() -> Thread.currentThread().isDaemon()).', solution: imp(CF) + main(`System.out.println("main: " + Thread.currentThread().isDaemon());                      // false
System.out.println("new Thread: " + new Thread(() -> { }).isDaemon());               // false
System.out.println("daemon(): " + Thread.ofPlatform().daemon().unstarted(() -> { }).isDaemon()); // true
System.out.println("wirtualny: " + Thread.ofVirtual().unstarted(() -> { }).isDaemon()); // true
System.out.println("wspólna pula: " + CompletableFuture.supplyAsync(() -> Thread.currentThread().isDaemon()).join()); // true`, '') },
    5: { prompt: 'Utwórz wątek wewnątrz demona i wewnątrz zwykłego wątku. Sprawdź isDaemon() obu dzieci. Potem pokaż, że dziecko demona można zrobić zwykłym.', hint: 'Dziecko dziedziczy stan w chwili tworzenia, a nie uruchomienia.', solution: main(`Thread[] children = new Thread[3];
Runnable nothing = () -> { };

Thread demon = new Thread(() -> {
    children[0] = new Thread(nothing);
    children[1] = new Thread(nothing);
    children[1].setDaemon(false); // przed start() wolno
});
demon.setDaemon(true);
demon.start();
demon.join();

Thread ordinary = new Thread(() -> children[2] = new Thread(nothing));
ordinary.start();
ordinary.join();

System.out.println("dziecko demona: " + children[0].isDaemon());             // true
System.out.println("dziecko demona po zmianie: " + children[1].isDaemon()); // false
System.out.println("dziecko zwykłego: " + children[2].isDaemon());           // false`, 'InterruptedException') },
    6: { prompt: 'Demon pracuje 2 sekundy w try, a w finally wypisuje „sprzątanie”. main kończy się po 100 ms. Sprawdź, czego zabraknie na ekranie. Potem zmień jedną linię, by sprzątanie się wykonało.', hint: 'Ta linia to join() albo setDaemon(false).', solution: DEMON + HOOK + main(`atExit(() -> System.out.println("program skończony po " + millis() + " ms")); // około 100
Thread worker = daemon("pracuje", () -> {
    try {
        System.out.println("zaczynam");
        pause(2000);
    } finally {
        System.out.println("sprzątanie"); // tego nie zobaczysz
    }
});
pause(100);
// worker.join(); // z tą linią program czeka 2 s i sprzątanie się wykona
System.out.println("main skończył, demon działa: " + worker.isAlive()); // true`, '') },
    7: { prompt: 'Sprawdź, czy wątki są demonami w pulach: stałej, harmonogramie, dla wątków wirtualnych i we wspólnej puli. Które z nich trzeba zamknąć, by program się skończył?', hint: 'submit(() -> Thread.currentThread().isDaemon()).get() dla każdej puli.', solution: imp(EX, ES, C + 'ForkJoinPool') + `static void check(String name, ExecutorService pool) throws Exception {
    boolean daemon = pool.submit(() -> Thread.currentThread().isDaemon()).get();
    System.out.println(name + ": demony " + daemon + (daemon ? "" : ", trzeba zamknąć"));
}

` + main(`try (ExecutorService fixed = Executors.newFixedThreadPool(1);
     ExecutorService scheduled = Executors.newScheduledThreadPool(1);
     ExecutorService virtual = Executors.newVirtualThreadPerTaskExecutor()) {
    check("stała", fixed);         // false
    check("harmonogram", scheduled); // false
    check("wirtualne", virtual);   // true
}
check("wspólna", ForkJoinPool.commonPool()); // true
// Demony nie zatrzymają programu, ale close() i tak jest potrzebne, żeby dokończyły pracę.`) },
    8: { prompt: 'Zrób pamięć podręczną, w której wpis żyje 100 ms, a demon co 30 ms usuwa stare. Sprawdź rozmiar zaraz po dodaniu i po 200 ms. Czemu odczyt i tak musi sprawdzać czas?', hint: 'ConcurrentHashMap i removeIf na values(). Między sprzątaniami stary wpis jeszcze leży.', solution: imp(MAP, CHM) + DEMON + `static class Cache {
    private record Entry(String value, long expires) { }

    private final Map<String, Entry> entries = new ConcurrentHashMap<>();

    Cache() {
        daemon("sprzątanie", () -> {
            while (true) {
                pause(30);
                long now = System.nanoTime();
                entries.values().removeIf(entry -> entry.expires() - now <= 0);
            }
        });
    }

    void put(String key, String value) {
        entries.put(key, new Entry(value, System.nanoTime() + 100_000_000));
    }

    String get(String key) {
        Entry entry = entries.get(key);
        // demon sprząta z opóźnieniem, więc stary wpis może jeszcze być w mapie
        return entry == null || entry.expires() - System.nanoTime() <= 0 ? null : entry.value();
    }

    int size() {
        return entries.size();
    }
}

` + main(`Cache cache = new Cache();
cache.put("a", "1");
cache.put("b", "2");
System.out.println(cache.get("a") + ", rozmiar " + cache.size()); // 1, rozmiar 2
pause(200);
System.out.println(cache.get("a") + ", rozmiar " + cache.size()); // null, rozmiar 0`, '') },
    9: { prompt: 'Napisz startDaemon(nazwa, zadanie), które zgłasza też błędy: wyjątek w demonie łatwo przeoczyć. Uruchom trzy demony, z których jeden się psuje, i sprawdź, które żyją.', hint: 'setUncaughtExceptionHandler() przed start().', solution: `static Thread startDaemon(String name, Runnable task) {
    Thread thread = new Thread(task, name);
    thread.setDaemon(true);
    thread.setUncaughtExceptionHandler((failed, error) ->
            System.out.println("demon „" + failed.getName() + "” przestał działać: " + error.getMessage()));
    thread.start();
    return thread;
}

static void sleepForever() {
    try {
        Thread.sleep(Long.MAX_VALUE);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

` + main(`Thread[] threads = {
        startDaemon("pomiary", () -> sleepForever()),
        startDaemon("odświeżanie", () -> {
            throw new IllegalStateException("brak adresu");
        }),
        startDaemon("sprzątanie", () -> sleepForever())
};
Thread.sleep(100);
for (Thread thread : threads) System.out.println(thread.getName() + " żyje: " + thread.isAlive()); // true, false, true`, 'InterruptedException') },
    10: { prompt: 'Pula nie jest zamknięta, więc program wisi po main. Skonfiguruj ją tak, by bezczynne wątki kończyły się po 200 ms, i zmierz koniec programu. Jakie są dwa inne rozwiązania?', hint: 'ThreadPoolExecutor: setKeepAliveTime() i allowCoreThreadTimeOut(true).', solution: imp(EX, C + 'ThreadPoolExecutor', TU) + HOOK + main(`atExit(() -> System.out.println("program: " + millis() + " ms")); // około 200 po zadaniu
ThreadPoolExecutor pool = (ThreadPoolExecutor) Executors.newFixedThreadPool(2);
pool.setKeepAliveTime(200, TimeUnit.MILLISECONDS);
pool.allowCoreThreadTimeOut(true); // bez tego wątki czekałyby na zadania bez końca
pool.execute(() -> System.out.println("zadanie: " + millis() + " ms"));
System.out.println("main: " + millis() + " ms");
// Inne rozwiązania: zamknąć pulę (close() lub shutdown()), co jest zwykle najlepsze,
// albo dać jej demony, jeśli zadań nie szkoda.`, '') },
    11: { prompt: 'Trzy demony tykają co 50, 80 i 130 ms, a zwykły wątek działa 400 ms. Policz tyknięcia w chwili końca programu. Czemu wynik bywa różny o jeden?', hint: 'Liczniki AtomicInteger odczytaj w kodzie z addShutdownHook().', solution: imp(AI) + DEMON + HOOK + main(`int[] periods = {50, 80, 130};
AtomicInteger[] ticks = new AtomicInteger[3];
for (int i = 0; i < 3; i++) {
    int me = i;
    ticks[i] = new AtomicInteger();
    daemon("co " + periods[i], () -> {
        while (true) {
            pause(periods[me]);
            ticks[me].incrementAndGet();
        }
    });
}
atExit(() -> {
    for (int i = 0; i < 3; i++) System.out.println("co " + periods[i] + " ms: " + ticks[i].get()); // około 7, 4 i 3
});
new Thread(() -> pause(400)).start();
// Demon jest ucinany w dowolnej chwili: czasem tuż przed kolejnym tyknięciem, czasem tuż po.`, '') },
    12: { prompt: 'Zrób pulę 2 wątków, które są demonami i mają nazwy „tlo-1”, „tlo-2”. Nie zamykaj jej i sprawdź, że program się kończy. Poczekaj jednak na wynik ważnego zadania.', hint: 'Fabryka: task -> { … }. Na wynik czeka future.get().', solution: imp(EX, ES, TF, AI) + HOOK + `static ThreadFactory daemons(String prefix) {
    AtomicInteger number = new AtomicInteger();
    return task -> {
        Thread thread = new Thread(task, prefix + "-" + number.incrementAndGet());
        thread.setDaemon(true);
        return thread;
    };
}

` + main(`atExit(() -> System.out.println("program skończył się sam")); // mimo braku close()
ExecutorService pool = Executors.newFixedThreadPool(2, daemons("tlo"));
pool.submit(() -> {
    Thread.sleep(60_000); // tego nikt nie dokończy
    return null;
});
String result = pool.submit(() -> Thread.currentThread().getName() + " " + Thread.currentThread().isDaemon()).get();
System.out.println(result); // tlo-2 true`) },
    13: { prompt: 'To samo 5 zadań po 100 ms na jednym wątku uruchom w puli zwykłej zamykanej przez try i w puli demonów, po której main kończy się po 250 ms. Ile zadań skończy każda?', hint: 'Najpierw zwykła pula. Wynik drugiej odczytaj na końcu programu.', solution: imp(EX, ES, AI) + DEMON + HOOK + FACT + `static AtomicInteger submitFive(ExecutorService pool) {
    AtomicInteger done = new AtomicInteger();
    for (int i = 0; i < 5; i++) {
        pool.execute(() -> {
            pause(100);
            done.incrementAndGet();
        });
    }
    return done;
}

` + main(`AtomicInteger first;
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    first = submitFive(pool);
}
System.out.println("zwykła i close(): " + first.get() + " z 5"); // 5

ExecutorService background = Executors.newFixedThreadPool(1, task -> daemonThread(task));
AtomicInteger second = submitFive(background);
atExit(() -> System.out.println("demony: " + second.get() + " z 5")); // 2
pause(250);
// Program skończył się bez błędu, a trzech zadań brakuje. Nikt tego nie zgłosi.`, '') },
    14: { prompt: 'Zrób monitor pamięci: harmonogram na demonie co 100 ms zapisuje zajętą pamięć i pamięta największą wartość. Program pracuje 450 ms i kończy się bez zamykania harmonogramu.', hint: 'Zajęta pamięć: totalMemory() − freeMemory(). Fabrykę podaj jako drugi argument newScheduledThreadPool().', solution: imp(EX, SES, TU, AI, C + 'atomic.AtomicLong') + DEMON + HOOK + FACT + main(`AtomicLong maxBytes = new AtomicLong();
AtomicInteger samples = new AtomicInteger();
ScheduledExecutorService monitor = Executors.newScheduledThreadPool(1, task -> daemonThread(task));
monitor.scheduleAtFixedRate(() -> {
    Runtime runtime = Runtime.getRuntime();
    maxBytes.accumulateAndGet(runtime.totalMemory() - runtime.freeMemory(), Math::max);
    samples.incrementAndGet();
}, 0, 100, TimeUnit.MILLISECONDS);
atExit(() -> System.out.println("pomiarów " + samples.get() + ", najwięcej " + maxBytes.get() / 1_000_000 + " MB")); // 5

byte[][] data = new byte[20][]; // właściwa praca programu
for (int i = 0; i < 15; i++) {
    data[i] = new byte[1_000_000];
    pause(30);
}
System.out.println("praca skończona, wczytano " + data[14].length + " bajtów");`, '') },
    15: { prompt: 'Sprawdź trzy niedozwolone próby: setDaemon() na bieżącym wątku, na działającym i setDaemon(false) na wirtualnym. Wypisz nazwy wyjątków. A co z wątkiem, który już się skończył?', hint: 'Metoda attempt(nazwa, Runnable) z try/catch na RuntimeException.', solution: `static void attempt(String name, Runnable action) {
    try {
        action.run();
        System.out.println(name + ": wolno");
    } catch (RuntimeException e) {
        System.out.println(name + ": " + e.getClass().getSimpleName());
    }
}

` + main(`attempt("bieżący", () -> Thread.currentThread().setDaemon(true)); // IllegalThreadStateException

Thread sleeping = new Thread(() -> {
    try {
        Thread.sleep(200);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
sleeping.start();
attempt("działający", () -> sleeping.setDaemon(true)); // IllegalThreadStateException
sleeping.join();
attempt("skończony", () -> sleeping.setDaemon(true)); // wolno, ale nic to już nie daje

Thread virtual = Thread.ofVirtual().unstarted(() -> { });
attempt("wirtualny", () -> virtual.setDaemon(false)); // IllegalArgumentException: zawsze jest demonem`, 'InterruptedException') },
    16: { prompt: 'Napisz dziennik, który zapisuje wiadomości w tle na demonie. Bez zamknięcia ostatnie wpisy przepadają. Dodaj close(): dokończ kolejkę, ale czekaj najwyżej sekundę.', hint: 'Znak końca w kolejce i join(1000). Zapis jednej wiadomości niech trwa 20 ms.', solution: imp(BQ, LBQ, LI, C + 'CopyOnWriteArrayList') + DEMON + `static class Log implements AutoCloseable {
    private static final String END = new String("koniec"); // osobny obiekt, porównywany przez ==
    private final BlockingQueue<String> queue = new LinkedBlockingQueue<>();
    final List<String> saved = new CopyOnWriteArrayList<>(); // udaje plik
    private final Thread writer = daemon("dziennik", () -> {
        try {
            for (String message = queue.take(); message != END; message = queue.take()) {
                pause(20); // wolny dysk
                saved.add(message);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });

    void write(String message) {
        queue.add(message);
    }

    @Override
    public void close() throws InterruptedException {
        queue.add(END);
        writer.join(1000); // zepsuty dysk nie zatrzyma programu na zawsze
    }
}

` + main(`Log careless = new Log();
for (int i = 1; i <= 10; i++) careless.write("wpis " + i);
System.out.println("bez close(): zapisane " + careless.saved.size() + " z 10"); // 0, gdyby program skończył się teraz

Log careful = new Log();
try (careful) {
    for (int i = 1; i <= 10; i++) careful.write("wpis " + i);
}
System.out.println("z close(): zapisane " + careful.saved.size() + " z 10"); // 10`) },
    17: { prompt: 'Demon pisze 100 linii przez BufferedWriter. Program kończy się w połowie. Ile linii dotarło do celu? Sprawdź to też dla zwykłego wątku z try-with-resources.', hint: 'Cel zastąp przez StringWriter. BufferedWriter oddaje dane dopiero, gdy bufor się zapełni albo go zamkniesz.', solution: imp('io.BufferedWriter', 'io.StringWriter', 'io.IOException') + DEMON + HOOK + `static void write(StringWriter target, int pauseMillis) {
    try (BufferedWriter writer = new BufferedWriter(target)) {
        for (int i = 1; i <= 100; i++) {
            writer.write("linia " + i + "\\n");
            pause(pauseMillis);
        }
    } catch (IOException e) {
        System.out.println("błąd zapisu " + e.getMessage());
    }
}

static long lines(StringWriter target) {
    return target.toString().lines().count();
}

` + main(`StringWriter complete = new StringWriter(), cut = new StringWriter();
Thread ordinary = new Thread(() -> write(complete, 0));
ordinary.start();
ordinary.join();
System.out.println("zwykły wątek: " + lines(complete)); // 100

daemon("zapis", () -> write(cut, 5));
atExit(() -> System.out.println("demon: " + lines(cut))); // 0, choć napisał już kilkadziesiąt
pause(250);
// Linie czekały w buforze, a zamknięcia pliku z try-with-resources nikt już nie wykonał.`) },
    18: { prompt: 'Program nie chce się skończyć. Napisz metodę zwracającą nazwy i stany zwykłych, działających wątków poza bieżącym. Sprawdź ją przy jednym zwykłym wątku i dwóch demonach.', hint: 'Thread.getAllStackTraces().keySet() zwraca działające wątki.', solution: imp(LI) + DEMON + `static List<String> holders() {
    return Thread.getAllStackTraces().keySet().stream()
            .filter(thread -> !thread.isDaemon() && thread != Thread.currentThread())
            .map(thread -> thread.getName() + " (" + thread.getState() + ")")
            .sorted()
            .toList();
}

` + main(`daemon("pomiary", () -> pause(60_000));
daemon("sprzątanie", () -> pause(60_000));
Thread export = new Thread(() -> pause(300), "eksport");
export.start();
pause(50);
System.out.println("program trzyma: " + holders()); // [eksport (TIMED_WAITING)]
export.join();
System.out.println("program trzyma: " + holders()); // []
// To samo zobaczysz w jstack: szukaj wątków bez słowa „daemon”.`, 'InterruptedException') },
    19: { prompt: 'Od czego zależy, czy nowy wątek jest demonem: od grupy wątków czy od wątku, który go tworzy? Utwórz wątki we wspólnej ThreadGroup z main i z demona.', hint: 'new Thread(grupa, zadanie). Porównaj isDaemon() obu.', solution: main(`ThreadGroup group = new ThreadGroup("tło");
Runnable nothing = () -> { };
Thread fromMain = new Thread(group, nothing);

Thread[] fromDaemon = new Thread[1];
Thread creator = new Thread(() -> fromDaemon[0] = new Thread(group, nothing));
creator.setDaemon(true);
creator.start();
creator.join();

System.out.println("ta sama grupa: " + (fromMain.getThreadGroup() == fromDaemon[0].getThreadGroup())); // true
System.out.println("utworzony w main: " + fromMain.isDaemon());        // false
System.out.println("utworzony w demonie: " + fromDaemon[0].isDaemon()); // true
// Grupa nie ma tu nic do powiedzenia. Liczy się twórca albo jawne setDaemon().`, 'InterruptedException') },
    20: { prompt: 'Demon wykonuje ważną pracę przez 300 ms. Pokaż, że join() w main wystarcza, by ją dokończył. Potem użyj join(100) i sprawdź, co się zmieni.', hint: 'Podczas join() działa main, czyli zwykły wątek, więc program trwa.', solution: DEMON + HOOK + `static volatile String second = "niedokończona";

` + main(`String[] first = {"niedokończona"};
Thread worker = daemon("pierwszy", () -> {
    pause(300);
    first[0] = "gotowa";
});
worker.join();
System.out.println("po join(): " + first[0]); // gotowa

atExit(() -> System.out.println("na końcu programu: " + second)); // niedokończona
Thread other = daemon("drugi", () -> {
    pause(300);
    second = "gotowa";
});
other.join(100);
System.out.println("po join(100) demon działa: " + other.isAlive()); // true, a program zaraz się skończy`, 'InterruptedException') },
    21: { prompt: 'Trzy demony zbierają pomiary (co 40, 60 i 100 ms), a main przez 500 ms wykonuje zadania. Pomiary trzymaj w mapie nazwa → ostatnia wartość i liczba. Na końcu wypisz raport z main.', hint: 'ConcurrentHashMap i rekord Sample(value, count). compute() połączy odczyt i zapis.', solution: imp(MAP, 'util.TreeMap', CHM, 'util.function.LongSupplier', AI) + DEMON + `record Sample(long value, int count) { }

static final Map<String, Sample> SAMPLES = new ConcurrentHashMap<>();

static void measure(String name, long period, LongSupplier source) {
    daemon(name, () -> {
        while (true) {
            long value = source.getAsLong();
            SAMPLES.compute(name, (key, old) -> new Sample(value, old == null ? 1 : old.count() + 1));
            pause(period);
        }
    });
}

` + main(`AtomicInteger orders = new AtomicInteger();
measure("zamówienia", 40, () -> orders.get());
measure("wątki", 60, () -> Thread.activeCount());
measure("pamięć MB", 100, () -> (Runtime.getRuntime().totalMemory() - Runtime.getRuntime().freeMemory()) / 1_000_000);
for (int i = 0; i < 25; i++) { // główna praca
    pause(20);
    orders.incrementAndGet();
}
new TreeMap<>(SAMPLES).forEach((name, sample) ->
        System.out.println(name + ": ostatnio " + sample.value() + ", pomiarów " + sample.count()));
System.out.println("zamówień naprawdę " + orders.get()); // 25: pomiar może być sprzed chwili`, '') },
    22: { prompt: 'Zapis 10 elementów po 30 ms: raz w zwykłym wątku z join(), raz w demonie, gdy program kończy się po 100 ms. Pokaż, że demon zostawia niepełny zapis. Jak odbiorca może to rozpoznać?', hint: 'Dopisz na końcu wpis „KONIEC”. Jego brak oznacza, że plik jest niepełny.', solution: imp(LI, C + 'CopyOnWriteArrayList') + DEMON + HOOK + `static void save(List<String> target) {
    for (int i = 1; i <= 10; i++) {
        pause(30);
        target.add("element " + i);
    }
    target.add("KONIEC");
}

static String describe(List<String> target) {
    boolean complete = !target.isEmpty() && target.getLast().equals("KONIEC");
    return "wpisów " + target.size() + ", pełny " + complete;
}

` + main(`List<String> safe = new CopyOnWriteArrayList<>(), risky = new CopyOnWriteArrayList<>();
Thread ordinary = new Thread(() -> save(safe));
ordinary.start();
ordinary.join();
System.out.println("zwykły: " + describe(safe)); // wpisów 11, pełny true

atExit(() -> System.out.println("demon: " + describe(risky))); // wpisów 3, pełny false
daemon("zapis", () -> save(risky));
pause(100);`, 'InterruptedException') },
    23: { prompt: 'Napisz klasę Background z demonami na zadania, których nie szkoda. Metoda close(limit) czeka i zwraca liczbę zadań, które przepadły. Sprawdź 10 zadań po 50 ms z limitem 1000 i 120 ms.', hint: 'Zlicz przyjęte i skończone. Po limicie shutdownNow().', solution: imp(EX, ES, TU, AI) + FACT + `static class Background {
    private final ExecutorService pool = Executors.newFixedThreadPool(2, task -> daemonThread(task));
    private final AtomicInteger accepted = new AtomicInteger(), done = new AtomicInteger();

    void run(Runnable task) {
        accepted.incrementAndGet();
        pool.execute(() -> {
            task.run();
            done.incrementAndGet();
        });
    }

    // można pominąć: demony i tak nie zatrzymają programu
    int close(long limitMillis) throws InterruptedException {
        pool.shutdown();
        if (!pool.awaitTermination(limitMillis, TimeUnit.MILLISECONDS)) pool.shutdownNow();
        return accepted.get() - done.get();
    }
}

static void work() {
    long end = System.nanoTime() + 50_000_000;
    while (System.nanoTime() < end) Thread.onSpinWait();
}

static int lost(long limitMillis) throws InterruptedException {
    Background background = new Background();
    for (int i = 0; i < 10; i++) background.run(() -> work());
    return background.close(limitMillis);
}

` + main(`System.out.println("limit 1000 ms: przepadło " + lost(1000)); // 0
System.out.println("limit 120 ms: przepadło " + lost(120)); // zwykle 6`, 'InterruptedException') },
    24: { prompt: 'Zrób strażnika-demona: co 20 ms sprawdza trwające zadania i raz zgłasza te, które trwają ponad 100 ms, razem z linią, w której stoją. Zadania rejestrują się na początku i wyrejestrowują w finally.', hint: 'ConcurrentHashMap<Thread, Long> z czasem startu. Zgłoszone wątki trzymaj w osobnym zbiorze.', solution: imp(MAP, CHM, 'util.Set') + DEMON + `static class Watchdog {
    private final Map<Thread, Long> running = new ConcurrentHashMap<>();
    private final Set<Thread> reported = ConcurrentHashMap.newKeySet();

    Watchdog(long limitMillis) {
        daemon("strażnik", () -> {
            while (true) {
                pause(20);
                running.forEach((thread, started) -> {
                    long millis = (System.nanoTime() - started) / 1_000_000;
                    if (millis > limitMillis && reported.add(thread)) {
                        System.out.println("„" + thread.getName() + "” trwa ponad " + limitMillis + " ms");
                    }
                });
            }
        });
    }

    void watch(Runnable task) {
        Thread me = Thread.currentThread();
        running.put(me, System.nanoTime());
        try {
            task.run();
        } finally {
            running.remove(me);
            reported.remove(me);
        }
    }
}

` + main(`Watchdog watchdog = new Watchdog(100);
Thread quick = new Thread(() -> watchdog.watch(() -> pause(30)), "szybki");
Thread slow = new Thread(() -> watchdog.watch(() -> pause(400)), "wolny");
quick.start();
slow.start();
quick.join();
slow.join(); // po drodze raz: „wolny” trwa ponad 100 ms
System.out.println("koniec, strażnika nie trzeba zamykać");`, 'InterruptedException') },
    25: { prompt: 'Napisz keepsAlive(wątek): uruchamia go i po 100 ms mówi, czy trzymałby program przy życiu po końcu main. Sprawdź krótki, długi, długiego demona i wirtualny.', hint: 'Dwa warunki: żyje i nie jest demonem.', solution: DEMON + `static boolean keepsAlive(Thread thread) {
    thread.start();
    pause(100);
    return thread.isAlive() && !thread.isDaemon();
}

` + main(`Runnable longTask = () -> pause(400);
Thread demon = new Thread(longTask);
demon.setDaemon(true);
System.out.println("krótki: " + keepsAlive(new Thread(() -> { })));   // false
System.out.println("długi: " + keepsAlive(new Thread(longTask)));     // true
System.out.println("długi demon: " + keepsAlive(demon));              // false
System.out.println("wirtualny: " + keepsAlive(Thread.ofVirtual().unstarted(longTask))); // false`, '') },
    26: { prompt: 'Demon co 50 ms robi kopię zapasową danych, a trzy zwykłe wątki dopisują po 100 wpisów. Na końcu sprawdź, czy kopia jest pełna. Co trzeba dodać, by zawsze była?', hint: 'Kopia powstaje przez List.copyOf() pod tą samą blokadą co dopisywanie. Ostatnią kopię musi zrobić main.', solution: imp(LI, AL) + DEMON + `static final List<Integer> DATA = new ArrayList<>(); // chroni sama siebie
static volatile List<Integer> backup = List.of();

static void add(int value) {
    synchronized (DATA) {
        DATA.add(value);
    }
}

static void makeBackup() {
    synchronized (DATA) {
        backup = List.copyOf(DATA); // gotowa, niezmienna kopia
    }
}

` + main(`daemon("kopie", () -> {
    while (true) {
        makeBackup();
        pause(50);
    }
});
Thread[] clients = new Thread[3];
for (int i = 0; i < 3; i++) {
    clients[i] = new Thread(() -> {
        for (int j = 0; j < 100; j++) {
            add(j);
            pause(1);
        }
    });
    clients[i].start();
}
for (Thread client : clients) client.join();
System.out.println("ostatnia kopia z tła: " + backup.size() + " z 300"); // zwykle mniej
makeBackup(); // ważnego, ostatniego kroku nie zostawiamy demonowi
System.out.println("po własnej kopii: " + backup.size() + " z 300"); // 300`, 'InterruptedException') },
    27: { prompt: 'Wyślij 10 powiadomień po 100 ms na 2 demonach. Program kończy się po 250 ms. Na końcu wypisz, ile wysłano i które trzeba wysłać następnym razem.', hint: 'Zbiór „do wysłania”: usuwaj z niego dopiero po wysłaniu. Odczyt w addShutdownHook().', solution: imp(EX, ES, 'util.Set', C + 'ConcurrentSkipListSet') + DEMON + HOOK + FACT + main(`Set<Integer> toSend = new ConcurrentSkipListSet<>();
for (int i = 1; i <= 10; i++) toSend.add(i);
ExecutorService senders = Executors.newFixedThreadPool(2, task -> daemonThread(task));
for (int number : toSend) {
    senders.execute(() -> {
        pause(100);            // wysyłka
        toSend.remove(number); // dopiero teraz jest załatwione
    });
}
atExit(() -> {
    System.out.println("wysłane " + (10 - toSend.size())); // 4
    System.out.println("zostały " + toSend); // [5, 6, 7, 8, 9, 10], w prawdziwym programie: zapis na dysk
});
pause(250);
// 5 i 6 są w trakcie. Mogły dotrzeć, więc odbiorca powinien rozpoznawać powtórki po numerze.`, '') },
    28: { prompt: 'Serwer: dwa zwykłe wątki obsługują po 10 klientów, a dwa demony piszą dziennik i pomiary. Po obsłudze ma zostać zapisany cały dziennik. Zadbaj o to, nie zmieniając demonów w zwykłe wątki.', hint: 'Po join() obsługi poczekaj, aż dziennik zapisze tyle wpisów, ile przyjął. Ustaw limit.', solution: imp(BQ, LBQ, AI) + DEMON + `static final BlockingQueue<String> LOG = new LinkedBlockingQueue<>();
static final AtomicInteger ACCEPTED = new AtomicInteger(), SAVED = new AtomicInteger(), SERVED = new AtomicInteger();

static void log(String message) {
    ACCEPTED.incrementAndGet();
    LOG.add(message);
}

static boolean waitForLog(long limitMillis) {
    long end = System.nanoTime() + limitMillis * 1_000_000;
    while (SAVED.get() < ACCEPTED.get()) {
        if (System.nanoTime() > end) return false;
        pause(5);
    }
    return true;
}

` + main(`daemon("dziennik", () -> {
    try {
        while (true) {
            LOG.take();
            pause(10); // zapis jest wolniejszy niż obsługa
            SAVED.incrementAndGet();
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
daemon("pomiary", () -> {
    while (true) pause(100); // tu odczyt obciążenia
});
Thread[] workers = new Thread[2];
for (int i = 0; i < 2; i++) {
    workers[i] = new Thread(() -> {
        for (int j = 0; j < 10; j++) {
            pause(5);
            log("klient " + SERVED.incrementAndGet());
        }
    });
    workers[i].start();
}
for (Thread worker : workers) worker.join();
System.out.println("obsłużeni " + SERVED.get() + ", w dzienniku " + SAVED.get()); // 20 i mniej
System.out.println("dziennik pełny: " + waitForLog(2000) + ", wpisów " + SAVED.get()); // true, 20`, 'InterruptedException') },
    29: { prompt: 'Demon przelewa 100 zł z konta A na B, a między krokami mija 100 ms. Program kończy się w tej przerwie. Wypisz sumę kont na końcu. Potem wykonaj przelew tak, by nie mógł zostać ucięty.', hint: 'Zwykły wątek i join(). Kolejność: najpierw poprawny przelew, potem ryzykowny.', solution: DEMON + HOOK + `static class Bank {
    volatile int a = 500, b = 500; // zmienia je jeden wątek

    void transfer() {
        a -= 100;
        pause(100); // np. zapis do pliku
        b += 100;
    }

    int total() {
        return a + b;
    }
}

` + main(`Bank safe = new Bank(), risky = new Bank();
Thread ordinary = new Thread(() -> safe.transfer());
ordinary.start();
ordinary.join();
System.out.println("zwykły wątek: razem " + safe.total()); // 1000

atExit(() -> System.out.println("demon: razem " + risky.total())); // 900, sto złotych zniknęło
daemon("przelew", () -> risky.transfer());
pause(50);
// Zwykły wątek pomaga przy normalnym końcu. Przy awarii prądu uratuje dopiero transakcja w bazie.`, 'InterruptedException') },
    30: { prompt: 'Złóż program z trzech części: ważne zadania w zwykłej puli, pomiary na demonie i dziennik na demonie. Napisz close(): najpierw ważne zadania, potem dziennik, każde z limitem. Rozlicz wszystko.', hint: 'Dziennik zamykaj jako ostatni, bo zadania jeszcze do niego piszą.', solution: imp(EX, ES, TU, BQ, LBQ, AI) + DEMON + `static class App implements AutoCloseable {
    private static final String END = new String("koniec");
    private final BlockingQueue<String> log = new LinkedBlockingQueue<>();
    private final ExecutorService important = Executors.newFixedThreadPool(3); // zwykłe wątki
    final AtomicInteger accepted = new AtomicInteger(), done = new AtomicInteger(), logged = new AtomicInteger(), samples = new AtomicInteger();
    private final Thread logger = daemon("dziennik", () -> {
        try {
            while (log.take() != END) {
                pause(2);
                logged.incrementAndGet();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });

    App() {
        daemon("pomiary", () -> {
            while (true) {
                samples.incrementAndGet();
                pause(20);
            }
        });
    }

    void order(int number) {
        accepted.incrementAndGet();
        important.execute(() -> {
            pause(10);
            done.incrementAndGet();
            log.add("zamówienie " + number);
        });
    }

    @Override
    public void close() throws InterruptedException {
        important.shutdown();
        if (!important.awaitTermination(5, TimeUnit.SECONDS)) {
            System.out.println("nie ruszyły: " + important.shutdownNow().size());
        }
        log.add(END); // nikt już nic nie dopisze
        logger.join(2000);
        // pomiarów nie zamykamy: nic nie stracimy
    }
}

` + main(`App app = new App();
try (app) {
    for (int i = 1; i <= 30; i++) app.order(i);
}
System.out.println("przyjęte " + app.accepted.get() + ", zrobione " + app.done.get()
        + ", w dzienniku " + app.logged.get()); // 30, 30, 30
System.out.println("były pomiary: " + (app.samples.get() > 0)); // true`) },
  },
  quiz: {
    1: Q('C', 'Czym jest wątek-demon?', ['Wątkiem z najwyższym priorytetem', 'Wątkiem, który uruchamia się po końcu main', 'Pomocnikiem, na którego program nie czeka', 'Wątkiem, którego nie da się zatrzymać'], 'Gdy skończą się zwykłe wątki, Java kończy program i demony znikają w połowie pracy.'),
    2: Q('A', 'Kiedy wywołać setDaemon(true)?', ['Przed start()', 'Zaraz po start(), zanim wątek zacznie pracę', 'W środku metody run()', 'Dowolnie, byle przed końcem main'], 'Dla działającego wątku dostaniesz IllegalThreadStateException.'),
    3: Q('D', 'Kiedy Java kończy program (bez System.exit)?', ['Gdy skończy się main', 'Gdy skończą się wszystkie demony', 'Gdy skończy się pierwszy utworzony wątek', 'Gdy skończą się wszystkie zwykłe wątki'], 'main jest jednym z nich. Jeśli inny zwykły wątek pracuje, program działa dalej.'),
    4: Q('D', 'Program się kończy, a demon jest w środku try. Czy wykona się jego finally?', ['Tak, zawsze', 'Tak, ale tylko przez sekundę', 'Tak, jeśli zamyka plik', 'Nie ma takiej gwarancji'], 'Demon po prostu przestaje istnieć. Nie powierzaj mu zamykania ważnych rzeczy.'),
    5: Q('B', 'main tworzy wątek przez new Thread(...). Czy jest on demonem?', ['Tak, każdy nowy wątek jest demonem', 'Nie, bo main nim nie jest', 'Tak, dopóki nie wywołasz start()', 'Zależy to od liczby rdzeni'], 'Nowy wątek dziedziczy ustawienie po wątku, który go tworzy.'),
    6: Q('A', 'Demon tworzy nowy wątek i nie ustawia nic więcej. Jaki on będzie?', ['Też będzie demonem', 'Będzie zwykłym wątkiem', 'Będzie demonem dopiero po końcu main', 'Nie da się go uruchomić'], 'Dziedziczenie bywa zaskakujące. Gdy wątek ma ważną pracę, wywołaj na nim setDaemon(false).'),
    7: Q('C', 'Jakie wątki tworzy Executors.newFixedThreadPool(2)?', ['Jeden zwykły i jednego demona', 'Same demony', 'Zwykłe', 'Wirtualne'], 'Dlatego program z niezamkniętą pulą nie kończy się po main.'),
    8: Q('A', 'Do czego nie używać demona?', ['Do zapisu opłaconych zamówień', 'Do pomiaru zajętej pamięci co minutę', 'Do usuwania starych wpisów z pamięci', 'Do pokazywania kręcącego się kółka'], 'Urwany zapis to realna strata. Pozostałe prace po końcu programu nikomu nie są potrzebne.'),
    9: Q('C', 'Która praca dobrze pasuje do demona?', ['Wysyłka faktur', 'Kopiowanie jedynego egzemplarza danych', 'Odświeżanie kursów walut w tle', 'Zapis wyniku egzaminu'], 'Po zamknięciu programu nikt już tych kursów nie przeczyta.'),
    10: Q('D', 'Co się stanie: Thread.currentThread().setDaemon(true) w main?', ['main stanie się demonem', 'Nic, wywołanie jest pomijane', 'Program od razu się skończy', 'Wyjątek IllegalThreadStateException'], 'Bieżący wątek z definicji już działa, więc na zmianę jest za późno.'),
    11: Q('A', 'main skończył się po sekundzie, a program działa od godziny. Najczęstsza przyczyna?', ['Nie zamknięto puli', 'Za dużo demonów', 'Za mało pamięci', 'main skończył się wyjątkiem'], 'Wątki puli czekają na następne zadania i są zwykłe. Użyj try albo shutdown().'),
    12: Q('C', 'Co wypisze:', ['true false', 'true true', 'false true', 'false false'], 'Nowy wątek utworzony w main jest zwykły, a przed start() można to zmienić.', M('', 'Thread thread = new Thread(() -> { });\nSystem.out.print(thread.isDaemon() + " ");\nthread.setDaemon(true);\nSystem.out.println(thread.isDaemon());')),
    13: Q('C', 'main uruchamia CompletableFuture.runAsync(() -> save()) i się kończy. Co z zapisem?', ['Zawsze się wykona', 'Wykona się dwa razy', 'Może się nie wykonać', 'Program poczeka na niego minutę'], 'Wspólna pula ma demony. Dodaj join() na wyniku albo podaj własną pulę.'),
    14: Q('B', 'Jaki wyjątek dostaniesz za setDaemon(false) na działającym wątku?', ['InterruptedException', 'IllegalThreadStateException', 'NullPointerException', 'IllegalMonitorStateException'], 'Ustawienie wątku można zmienić tylko przed jego startem. Stan zostaje taki, jaki był.'),
    15: Q('C', 'Czy wątek wirtualny może być zwykły (nie demon)?', ['Tak, po setDaemon(false)', 'Tak, gdy ma nazwę', 'Nie, zawsze jest demonem', 'Nie, bo nie ma metody isDaemon()'], 'setDaemon(false) rzuci IllegalArgumentException. Na wirtualne wątki trzeba poczekać, np. przez close().'),
    16: Q('A', 'Demon pracuje, a main woła demon.join(). Co zrobi program?', ['Poczeka, bo main jeszcze działa', 'Skończy się od razu', 'Rzuci wyjątek, na demona nie wolno czekać', 'Zamieni demona w zwykły wątek'], 'Demon dokończy pracę, dopóki trzyma go czekający zwykły wątek.'),
    17: Q('D', 'Jak sprawić, by wątki puli były demonami?', ['Wywołać pool.setDaemon(true)', 'Nadać puli odpowiednią nazwę', 'Zamknąć pulę przed dodaniem zadań', 'Podać własną fabrykę wątków'], 'Fabryka to funkcja, która z zadania robi wątek. W niej wywołujesz setDaemon(true).'),
    18: Q('D', 'Zespół ustawił puli demony, żeby program się kończył. Co stracili?', ['Szybkość zadań', 'Możliwość użycia Future', 'Kolejność zadań', 'Pewność, że zadania się dokończą'], 'Brak close() dalej jest błędem, tylko teraz po cichu ucina pracę.'),
    19: Q('C', 'Jak krótko utworzyć i uruchomić demona?', ['Thread.daemon(task)', 'new Daemon(task).start()', 'Thread.ofPlatform().daemon().start(task)', 'Executors.newDaemon(task)'], 'Budowniczy pozwala też nadać nazwę: .name("pomiary").'),
    20: Q('C', 'Demon pisze plik przez BufferedWriter i program się kończy. Czego się spodziewać?', ['Plik będzie kompletny', 'Plik zniknie z dysku', 'W pliku zabraknie końcówki', 'Program poczeka na zamknięcie pliku'], 'Część danych siedziała jeszcze w buforze, a nikt go nie opróżnił.'),
    21: Q('B', 'Strażnik pilnuje, czy zadania nie trwają za długo. Czemu warto zrobić z niego demona?', ['Żeby działał szybciej', 'Żeby sam nie trzymał programu przy życiu', 'Żeby mógł zabijać inne wątki', 'Żeby nie zużywał pamięci'], 'Gdy zadania się skończą, nie ma czego pilnować i nie trzeba go zamykać.'),
    22: Q('A', 'Dwa wątki w tej samej ThreadGroup: jeden utworzył main, drugi demon. Kto jest demonem?', ['Tylko drugi', 'Oba, bo mają wspólną grupę', 'Żaden, grupa to wyklucza', 'Tylko pierwszy'], 'Liczy się wątek tworzący, a nie grupa.'),
    23: Q('C', 'Co wypisze:', ['wątek main', 'main', 'main wątek', 'nic'], 'main kończy się pierwszy, ale program czeka na zwykły wątek.', M('', 'new Thread(() -> {\n    try {\n        Thread.sleep(200);\n    } catch (InterruptedException e) {\n        return;\n    }\n    System.out.println("wątek");\n}).start();\nSystem.out.print("main ");')),
    24: Q('B', 'Co wypisze:', ['main demon', 'main', 'demon main', 'nic'], 'Po main zostaje tylko demon, więc program kończy się, zanim on coś wypisze.', M('', 'Thread demon = new Thread(() -> {\n    try {\n        Thread.sleep(2000);\n    } catch (InterruptedException e) {\n        return;\n    }\n    System.out.println("demon");\n});\ndemon.setDaemon(true);\ndemon.start();\nSystem.out.println("main");')),
    25: Q('A', 'Użytkownik nacisnął Ctrl+C. Co ze zwykłymi wątkami?', ['Też zostaną ucięte', 'Program na nie poczeka', 'Zamienią się w demony', 'Dostaną InterruptedException'], 'Java wykona tylko kod z addShutdownHook(). To tam trzeba poprosić wątki o koniec.'),
    26: Q('C', 'main rzuca wyjątek, a zwykły wątek jeszcze pracuje. Co zrobi program?', ['Zakończy się od razu', 'Uruchomi main ponownie', 'Będzie działał, aż wątek skończy', 'Przerwie wątek wyjątkiem'], 'Wyjątek kończy tylko wątek main. Program trzyma tamten drugi.'),
    27: Q('B', 'System.exit(0) wywołane, gdy pracuje zwykły wątek:', ['Czeka na ten wątek', 'Kończy program mimo to', 'Rzuca wyjątek', 'Kończy tylko main'], 'Wcześniej wykonuje kod z addShutdownHook(). Niedokończona praca przepada.'),
    28: Q('B', 'Po czym w jstack poznasz demona?', ['Ma stan DAEMON', 'Obok nazwy jest słowo daemon', 'Jego nazwa zaczyna się od D', 'Nie ma go na liście'], 'Gdy program nie chce się skończyć, szukaj wątków bez tego słowa.'),
    29: Q('C', 'Czy demon działa wolniej od zwykłego wątku?', ['Tak, ma najniższy priorytet', 'Tak, dostaje połowę czasu', 'Nie, różni się tylko przy końcu programu', 'Nie, działa szybciej'], 'Dopóki program trwa, system traktuje je tak samo.'),
    30: Q('D', 'Dziennik działa na demonie i zapisuje z kolejki. Jak nie stracić ostatnich wpisów?', ['Zwiększyć priorytet demona', 'Dodać drugiego demona', 'Pisać krótsze wiadomości', 'Na końcu poczekać z limitem, aż opróżni kolejkę'], 'Np. znak końca w kolejce i join(1000). Limit chroni przed zepsutym dyskiem.'),
    31: Q('A', 'Do pracy, która musi się skończyć, najlepiej użyć:', ['Zwykłej puli zamykanej przez try', 'Demona z długim sleep() w main', 'Demona z wysokim priorytetem', 'Wspólnej puli bez czekania'], 'close() czeka na zadania tak długo, jak trzeba. sleep() to tylko zgadywanie.'),
    32: Q('D', 'Pętla demona rzuciła wyjątek w drugim obrocie. Co zauważysz?', ['Program się zakończy', 'Pętla ruszy od nowa', 'main dostanie ten wyjątek', 'Program działa, a pracy w tle już nie ma'], 'Błąd pojawi się najwyżej na konsoli. Łap wyjątki w środku pętli i zapisuj je w logu.'),
    33: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek', 'null'], 'Wątki wirtualne są demonami od początku do końca.', M('', 'Thread virtual = Thread.ofVirtual().unstarted(() -> { });\nSystem.out.println(virtual.isDaemon());')),
    34: Q('C', 'new Timer() w starym kodzie nie pozwala skończyć programu. Czemu?', ['Timer woła System.in', 'Timer ma za długi odstęp', 'Jego wątek jest zwykły', 'Timer działa w main'], 'Pomoże timer.cancel() albo new Timer(true). W nowym kodzie użyj ScheduledExecutorService.'),
    35: Q('D', 'Ile zwykłych wątków potrzeba, by program działał?', ['Tyle, ile rdzeni', 'Co najmniej dwa', 'Żadnego, wystarczą demony', 'Co najmniej jeden'], 'Serwer zwykle ma jeden taki wątek, który czeka na połączenia.'),
    36: Q('D', 'Serwer ma same demony i main się skończył. Skutek?', ['Serwer działa dalej', 'Serwer działa bez logów', 'Demony zamienią się w zwykłe', 'Serwer zamknie się od razu po starcie'], 'Potrzebny jest zwykły wątek, np. ten, który przyjmuje połączenia, albo czekanie w main.'),
    37: Q('D', 'Kto jest demonem: odśmiecanie pamięci (GC) czy main?', ['main', 'Oba', 'Żaden', 'GC'], 'Gdyby odśmiecanie trzymało program, żaden nigdy by się nie skończył.'),
    38: Q('A', 'Co wypisze:', ['demon koniec', 'koniec demon', 'koniec', 'demon'], 'join() zatrzymuje main, a program żyje, dopóki działa main.', M('', 'Thread demon = new Thread(() -> System.out.print("demon "));\ndemon.setDaemon(true);\ndemon.start();\ndemon.join();\nSystem.out.println("koniec");')),
    39: Q('D', 'Harmonogram co minutę odświeża dane, a program konsolowy nie chce się skończyć. Co zrobić?', ['Skrócić odstęp do sekundy', 'Zamienić scheduleAtFixedRate na sleep()', 'Uruchomić dwa harmonogramy', 'Zamknąć go na końcu albo dać mu demona'], 'Odświeżania nie szkoda, więc oba sposoby są dobre.'),
    40: Q('B', 'Czemu Thread.sleep(5000) na końcu main to zły sposób czekania na demony?', ['sleep() budzi demony', 'Raz jest za długo, raz za krótko', 'main nie może spać', 'Demony śpią razem z main'], 'join(), get() albo close() czekają dokładnie tyle, ile trzeba.'),
    41: Q('B', 'Zadanie w wątku wirtualnym i main bez czekania. Co z zadaniem?', ['Program na nie poczeka', 'Zostanie ucięte razem z programem', 'Wykona się w main', 'Zamieni się w zwykły wątek'], 'Użyj newVirtualThreadPerTaskExecutor() w bloku try: na końcu poczeka na wszystkie.'),
    42: Q('D', 'Co wypisze:', ['false false', 'true false', 'false true', 'true true'], 'Demon tworzy dziecko, a ono dziedziczy jego ustawienie.', M('', 'Thread parent = new Thread(() -> {\n    Thread child = new Thread(() -> { });\n    System.out.println(Thread.currentThread().isDaemon() + " " + child.isDaemon());\n});\nparent.setDaemon(true);\nparent.start();\nparent.join();')),
    43: Q('C', 'Czy demon może czytać i zmieniać te same dane co zwykły wątek?', ['Nie, ma własną pamięć', 'Tak, i nie potrzebuje blokad', 'Tak, z tymi samymi zasadami ochrony', 'Nie, może tylko czytać'], 'Wyścigi i zakleszczenia dotyczą demonów tak samo.'),
    44: Q('D', 'Demon trzyma blokadę, a program się kończy. Czy to problem?', ['Tak, program się zakleszczy', 'Tak, blokada zostanie w systemie', 'Tak, trzeba wywołać unlock() z main', 'Nie, blokada znika razem z programem'], 'Groźniejszy jest niedokończony plik lub dane na zewnątrz, bo te zostają.'),
    45: Q('A', 'Przelew w demonie: pobrano z konta, program się skończył. Kto temu zapobiegnie także przy awarii prądu?', ['Transakcja w bazie', 'setDaemon(false)', 'Wyższy priorytet wątku', 'Blok finally'], 'Zwykły wątek chroni tylko przy normalnym końcu programu.'),
    46: Q('A', 'Odbiorca czyta plik, który mógł zostać ucięty. Jak to rozpozna?', ['Po braku ustalonego wpisu końcowego', 'Po nazwie wątku zapisującego', 'Po dacie utworzenia', 'Nie da się tego sprawdzić'], 'Inny sposób: pisz do pliku tymczasowego i zmień jego nazwę dopiero, gdy jest kompletny.'),
    47: Q('A', 'Biblioteka uruchamia w tle zwykły wątek i nie daje metody close(). Skutek dla programu konsolowego?', ['Nie skończy się po main', 'Skończy się szybciej', 'Biblioteka przestanie działać', 'main zacznie się od nowa'], 'Zostaje System.exit(0) na końcu main. Autorzy bibliotek powinni używać demonów lub dawać close().'),
    48: Q('D', 'Jak sprawdzić w kodzie, kto trzyma program?', ['Thread.activeCount()', 'Runtime.getRuntime().exit()', 'Thread.currentThread().getName()', 'Przejrzeć getAllStackTraces() i odrzucić demony'], 'Sama liczba wątków nie mówi, które z nich są zwykłe.'),
    49: Q('A', 'Co wypisze:', ['false true', 'true false', 'true true', 'false false'], 'Pula stała ma zwykłe wątki, a wspólna pula demony.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\nboolean own = pool.submit(() -> Thread.currentThread().isDaemon()).get();\npool.shutdown();\nboolean common = CompletableFuture.supplyAsync(() -> Thread.currentThread().isDaemon()).join();\nSystem.out.println(own + " " + common);')),
    50: Q('D', 'Co wpisać do kodu z addShutdownHook()?', ['Długie obliczenia na godzinę', 'Pytanie do użytkownika', 'Uruchomienie programu od nowa', 'Krótkie sprzątanie z limitem czasu'], 'System może zabić program, gdy zamykanie trwa za długo.'),
    51: Q('C', 'Kod z addShutdownHook() czeka bez limitu na wątek, który nigdy nie kończy. Skutek?', ['Java pominie ten kod', 'Wątek zostanie zabity po sekundzie', 'Program nigdy się nie zamknie', 'Program zacznie od początku'], 'Dlatego w sprzątaniu zawsze używaj join() i awaitTermination() z limitem.'),
    52: Q('D', 'Pula Executors.newCachedThreadPool() nie została zamknięta. Kiedy program się skończy?', ['Od razu po main', 'Nigdy', 'Po pierwszym zadaniu', 'Około minuty po ostatnim zadaniu'], 'Jej bezczynne wątki znikają po 60 sekundach. Program więc „wisi” chwilę i sam się kończy.'),
    53: Q('D', 'Ile demonów można mieć w programie?', ['Jednego', 'Najwyżej tyle, ile rdzeni', 'Tyle, ile zwykłych wątków', 'Dowolnie wiele, jak zwykłych'], 'Każdy zajmuje pamięć na stos tak samo jak zwykły wątek.'),
    54: Q('B', 'Pamięć podręczna sprzątana demonem co minutę. Czy get() może zwrócić przeterminowany wpis?', ['Nie, demon działa natychmiast', 'Tak, jeśli get() nie sprawdza czasu', 'Nie, mapa sama to wykryje', 'Tak, ale tylko po końcu programu'], 'Demon oszczędza pamięć, a za świeżość odpowiada odczyt.'),
    55: Q('B', 'Program ma działać do naciśnięcia Ctrl+C, a cała praca jest w demonach. Co zrobi main?', ['Skończy się od razu', 'Poczeka, np. przez new CountDownLatch(1).await()', 'Wywoła setDaemon(true) na sobie', 'Uruchomi pustą pętlę while(true)'], 'Czekanie nic nie kosztuje, a pusta pętla zajęłaby cały rdzeń.'),
    56: Q('C', 'Co wypisze:', ['tak', 'wyjątek', 'nie', 'nic'], 'Wątek jeszcze nie działał, więc zmianę wolno było cofnąć.', M('', 'Thread thread = new Thread(() -> { });\nthread.setDaemon(true);\nthread.setDaemon(false);\nSystem.out.println(thread.isDaemon() ? "tak" : "nie");')),
    57: Q('B', 'Serwer w Springu działa po końcu main. Co go trzyma?', ['Demon odśmiecania', 'Zwykły wątek serwera www', 'Adnotacja nad klasą', 'Plik konfiguracyjny'], 'Gdy aplikacja nie ma serwera www, a tylko demony, zamknie się zaraz po starcie.'),
    58: Q('D', 'Wysyłasz 1000 powiadomień na demonach. Jak dokończyć je po ponownym starcie?', ['Wysłać wszystkie jeszcze raz', 'Nie da się tego zrobić', 'Zwiększyć liczbę demonów', 'Trzymać na dysku listę niewysłanych'], 'Usuwaj z niej numer dopiero po wysłaniu. Powtórkę ostatnich kilku odbiorca pozna po numerze.'),
    59: Q('D', 'Demon wykonuje ważne zadanie „tylko sekundę, zdąży”. Co odpowiesz w recenzji?', ['Dobrze, sekunda to krótko', 'Trzeba skrócić do pół sekundy', 'Trzeba dodać sleep() w main', 'Kiedyś program skończy się w tej sekundzie'], 'Rzadki błąd bez śladu w logach jest najgorszy do znalezienia.'),
    60: Q('C', 'Kto najczęściej kończy pracę demona?', ['Metoda stop()', 'Inny demon', 'Koniec programu', 'System po godzinie'], 'Może też skończyć się sam lub na prośbę przez interrupt(), jak każdy wątek.'),
    61: Q('A', 'Co wypisze:', ['IllegalThreadStateException', 'true', 'false', 'IllegalArgumentException'], 'Bieżący wątek już działa, więc zmiana jest niedozwolona.', M('', 'try {\n    Thread.currentThread().setDaemon(true);\n    System.out.println(Thread.currentThread().isDaemon());\n} catch (RuntimeException e) {\n    System.out.println(e.getClass().getSimpleName());\n}')),
    62: Q('B', 'Zwykły wątek ma pętlę while (true) i nie reaguje na przerwanie. Jak skończy się program?', ['Sam, po końcu main', 'Tylko z zewnątrz albo przez System.exit()', 'Po godzinie bezczynności', 'Gdy skończą się demony'], 'Zamień wątek w demona, jeśli pracy nie szkoda, albo dodaj warunek końca.'),
    63: Q('C', 'Test jednostkowy przeszedł, a narzędzie budujące wisi. Podejrzany?', ['Zbyt krótka nazwa testu', 'Demon w teście', 'Zwykły wątek, którego test nie zamknął', 'Brak wątków wirtualnych'], 'Zamykaj pule w teście: try albo metoda sprzątająca po teście.'),
    64: Q('B', 'Które stwierdzenie o main jest prawdziwe?', ['Jest demonem', 'Jest zwykłym wątkiem jak inne', 'Zawsze kończy się ostatni', 'Jego koniec przerywa inne wątki'], 'Program może działać długo po nim, jeśli zostały inne zwykłe wątki.'),
    65: Q('B', 'Demon robi kopię danych co 50 ms. Co zrobić przed końcem programu?', ['Uśpić main na 50 ms', 'Wykonać ostatnią kopię samemu w main', 'Nic, ostatnia kopia jest zawsze pełna', 'Uruchomić drugiego demona'], 'Ostatni, ważny krok wykonaj w zwykłym wątku. Sen na 50 ms niczego nie gwarantuje.'),
    66: Q('D', 'parallelStream() w main: czy program skończy się przed końcem obliczeń?', ['Tak, bo działają tam demony', 'Tak, po sekundzie', 'Nie, bo strumień tworzy zwykłe wątki', 'Nie, bo main czeka na wynik strumienia'], 'Demony pomagają, ale main stoi w tej samej linii, aż wszystko będzie policzone.'),
    67: Q('A', 'pool.submit(zadanie) na demonach i future.get() w main. Czy zadanie się skończy?', ['Tak, get() czeka na wynik', 'Nie, demony zawsze są ucinane', 'Tak, ale wynik będzie null', 'Nie, get() nie działa z demonami'], 'Ucięte mogą zostać tylko zadania, na które nikt nie czeka.'),
    68: Q('C', 'Jaką nazwę nadać demonowi, który sprząta pamięć podręczną?', ['Thread-17', 'x', 'cache-cleaner', 'daemon'], 'Nazwa pojawi się w logach i w jstack. „daemon” nie mówi, co robi.'),
    69: Q('C', 'Co wypisze:', ['0', '5', 'mniej niż 5', 'wyjątek'], 'Zadania trwają po 100 ms, a main odczytuje licznik po 250 ms.', M('', 'AtomicInteger done = new AtomicInteger();\nThread demon = new Thread(() -> {\n    for (int i = 0; i < 5; i++) {\n        try {\n            Thread.sleep(100);\n        } catch (InterruptedException e) {\n            return;\n        }\n        done.incrementAndGet();\n    }\n});\ndemon.setDaemon(true);\ndemon.start();\nThread.sleep(250);\nSystem.out.println(done.get() == 5 ? "5" : done.get() == 0 ? "0" : "mniej niż 5");')),
    70: Q('B', 'Masz pulę demonów. Czy pool.close() nadal coś daje?', ['Nie, demony ignorują close()', 'Tak, czeka na dokończenie zadań', 'Nie, close() działa tylko w Springu', 'Tak, zamienia demony w zwykłe wątki'], 'Demony zmieniają tylko to, co się stanie, gdy o close() zapomnisz.'),
    71: Q('C', 'Zwykły wątek czeka w queue.take(), a producenta już nie ma. Co z programem?', ['Skończy się po minucie', 'take() zwróci null i koniec', 'Będzie wisieć', 'Kolejka zamknie wątek'], 'Wyślij znak końca albo przerwij wątek. Demon rozwiązałby to, ale mógłby zgubić ostatni element.'),
    72: Q('B', 'Jakie jest najlepsze pytanie przy wyborze: demon czy zwykły?', ['Ile pamięci zajmie?', 'Czy ktoś ucierpi, gdy praca się urwie?', 'Czy wątek ma ładną nazwę?', 'Ile mam rdzeni?'], 'Odpowiedź „tak” oznacza zwykły wątek i czekanie na końcu.'),
    73: Q('B', 'Wątek zakończył pracę. Czy setDaemon(true) rzuci wyjątek?', ['Tak, jak dla działającego', 'Nie, ale nic to nie zmieni', 'Tak, NullPointerException', 'Nie, i wątek ruszy od nowa'], 'Sprawdzane jest, czy wątek żyje. Skończonego i tak nie da się uruchomić drugi raz.'),
    74: Q('B', 'Program wczytuje plik, a demon pokazuje postęp. Co się stanie po wczytaniu?', ['Program poczeka na demona', 'Program się skończy, a pasek postępu zniknie', 'Demon wczyta plik jeszcze raz', 'Trzeba wywołać demon.stop()'], 'To wzorcowe użycie: bez głównej pracy pokazywanie postępu nie ma sensu.'),
    75: Q('B', 'Co wypisze:', ['wątek hook', 'main hook', 'hook main', 'main'], 'Kod z addShutdownHook() wykonuje się po końcu ostatniego zwykłego wątku.', M('', 'Runtime.getRuntime().addShutdownHook(new Thread(() -> System.out.println("hook")));\nSystem.out.print("main ");')),
    76: Q('B', 'Kilka fragmentów addShutdownHook(). W jakiej kolejności ruszą?', ['Od pierwszego dodanego', 'Bez ustalonej kolejności, równolegle', 'Od ostatniego dodanego', 'Według nazwy wątku'], 'Gdy kolejność jest ważna, wpisz wszystkie kroki do jednego fragmentu.'),
    77: Q('C', 'W jakiej kolejności zamknąć: dziennik na demonie i ważne zadania?', ['Najpierw dziennik', 'Oba naraz', 'Najpierw zadania, potem dziennik', 'Kolejność nie ma znaczenia'], 'Zadania do końca piszą do dziennika. Zamknięty wcześniej zgubiłby ich wpisy.'),
    78: Q('A', 'Klient HTTP z Javy, sendAsync() w main i koniec main. Co z odpowiedzią?', ['Może nie dotrzeć, bo nikt na nią nie czeka', 'Zawsze zostanie obsłużona', 'Trafi do pliku', 'Program poczeka 30 s'], 'Jego wewnętrzne wątki są demonami. Dodaj join() na zwróconym CompletableFuture.'),
    79: Q('A', 'Czy demon może uruchomić zwykły wątek?', ['Tak, wystarczy setDaemon(false) przed start()', 'Nie, demon tworzy tylko demony', 'Tak, ale dopiero po końcu main', 'Nie, to błąd kompilacji'], 'Dziedziczenie to tylko wartość początkowa.'),
    80: Q('B', 'Fabryka wątków puli tworzy demony i nadaje nazwy. Co jeszcze warto w niej ustawić?', ['Kolor wątku', 'Obsługę niezłapanych wyjątków', 'Limit zadań', 'Datę wygaśnięcia'], 'Służy do tego setUncaughtExceptionHandler(). Działa dla execute(), a błędy z submit() siedzą w Future.'),
    81: Q('A', 'Co wypisze:', ['10', '0', '5', 'nic'], 'close() na końcu bloku try czeka na wszystkie zadania, nawet na wątkach wirtualnych.', M('', 'AtomicInteger done = new AtomicInteger();\ntry (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (int i = 0; i < 10; i++) {\n        pool.submit(() -> {\n            Thread.sleep(50);\n            return done.incrementAndGet();\n        });\n    }\n}\nSystem.out.println(done.get());')),
    82: Q('B', 'Okno aplikacji jest otwarte, main się skończył, a program działa. Czemu?', ['Okno blokuje system', 'Obsługą okna zajmuje się zwykły wątek', 'main działa dalej w tle', 'Demony pilnują okna'], 'Program kończy się dopiero po zamknięciu okna, jeśli tak je ustawisz.'),
    83: Q('C', 'Demon co sekundę wysyła znak życia do serwera. Co zobaczy serwer po zamknięciu programu?', ['Znak „koniec”', 'Dwa znaki naraz', 'Znaki po prostu ustaną', 'Błąd kompilacji'], 'To dobrze: brak znaków mówi serwerowi, że program nie działa.'),
    84: Q('C', 'Który zapis zawiera błąd?', ['t.setDaemon(true); t.start();', 'Thread.ofPlatform().daemon().start(r);', 't.start(); t.setDaemon(true);', 'new Thread(r).start();'], 'Po start() ustawienia zmienić się nie da, jeśli wątek jeszcze działa.'),
    85: Q('D', 'Zadanie w demonie trwa 300 ms, a main robi join(100) i się kończy. Co z zadaniem?', ['Skończy się normalnie', 'join() rzuci wyjątek', 'Przejmie je main', 'Zostanie ucięte'], 'join() z limitem przestaje czekać, a wtedy nic już nie trzyma programu.'),
    86: Q('A', 'Skrypt uruchamiany co noc skończył się bez błędu, a połowy danych nie ma. Co sprawdzić?', ['Czy pracy nie robią demony, na które nikt nie czeka', 'Czy main ma dobrą nazwę', 'Czy skrypt ma dość rdzeni', 'Czy plik ma polskie znaki'], 'Typowy winny: supplyAsync() bez join(). Program kończy się wtedy z kodem 0.'),
    87: Q('D', 'Co wypisze:', ['true', 'wyjątek', 'null', 'false'], 'Wątek utworzył main, a grupa nie wpływa na to ustawienie.', M('', 'ThreadGroup group = new ThreadGroup("tło");\nThread thread = new Thread(group, () -> { });\nSystem.out.println(thread.isDaemon());')),
    88: Q('D', 'Demon korzysta z połączenia do bazy, a program się kończy. Co z niezatwierdzoną transakcją?', ['Baza ją zatwierdzi', 'Demon ją dokończy', 'Przejmie ją main', 'Baza ją wycofa po zerwaniu połączenia'], 'Dane zostają spójne, ale praca przepada. Bez transakcji zostałaby połowa zmian.'),
    89: Q('A', 'Ile potrwa program: zwykły wątek 400 ms, demon 5 s, main 10 ms?', ['Około 400 ms', 'Około 5 s', 'Około 10 ms', 'Około 5,4 s'], 'Liczy się najdłuższy zwykły wątek. Demon nie przedłuża programu.'),
    90: Q('B', 'Zadanie okresowe na demonie w połowie wysyła raport, gdy program się kończy. Jak tego uniknąć?', ['Skrócić odstęp zadań', 'Na końcu wywołać shutdown() i poczekać z limitem', 'Dodać finally do main', 'Ustawić priorytet 10'], 'Trwające uruchomienie zdąży się skończyć, a następnych już nie będzie.'),
    91: Q('D', 'W fabryce puli zapisano thread.setDaemon(true) po thread.start(). Co się stanie?', ['Nic, pula to poprawi', 'Wątki będą zwykłe, bez błędu', 'Pula zamieni kolejność', 'Fabryka rzuci wyjątek'], 'Fabryka nie powinna też sama uruchamiać wątku. To zadanie puli.'),
    92: Q('B', 'Czy można sprawdzić, że demon dokończył pracę, już po zakończeniu programu?', ['Tak, zapytać Thread', 'Tylko po śladach na zewnątrz, np. w pliku', 'Tak, przez isAlive()', 'Tak, w jstack'], 'Po programie nie ma już wątków. Zapisuj znacznik ukończenia razem z danymi.'),
    93: Q('A', 'Co łączy demona i zwykły wątek po kill -9?', ['Oba znikają bez sprzątania', 'Oba kończą finally', 'Zwykły kończy pracę, demon nie', 'Oba dostają przerwanie'], 'Nie wykona się nawet addShutdownHook(). Ważne dane zapisuj na bieżąco.'),
    94: Q('B', 'Dwie pule: „ważne” i „pomiary”. Jak je skonfigurować?', ['Obie na demonach', 'Ważne zwykłe i zamykane, pomiary na demonach', 'Ważne na demonach, pomiary zwykłe', 'Jedna wspólna na demonach'], 'Rozdzielenie pozwala dać każdej pracy właściwe zakończenie.'),
    95: Q('A', 'Co wypisze:', ['0', '3', '1', 'wyjątek'], 'Odliczanie zwykłych wątków: obaj są demonami, więc żaden nie trzyma programu.', M('', 'Thread first = Thread.ofPlatform().daemon().unstarted(() -> { });\nThread second = Thread.ofVirtual().unstarted(() -> { });\nint holding = 0;\nfor (Thread thread : List.of(first, second)) if (!thread.isDaemon()) holding++;\nSystem.out.println(holding);')),
    96: Q('A', 'Początkujący dodał setDaemon(true) wszędzie, „bo wtedy program się kończy”. Co poprawić?', ['Zostawić demony tylko tam, gdzie pracy nie szkoda', 'Dodać też wyższy priorytet', 'Usunąć main', 'Nic, to dobra zasada'], 'Resztę zamykaj porządnie. Program ma się kończyć po pracy, a nie zamiast niej.'),
    97: Q('C', 'Czym demon Javy różni się od demona w Linuksie (np. sshd)?', ['Niczym, to jedno i to samo', 'Demon Linuksa działa tylko minutę', 'Tamten to osobny program działający stale w tle', 'Demon Javy działa po zamknięciu programu'], 'Wątek-demon żyje najwyżej tak długo jak jego program.'),
    98: Q('D', 'Recenzja: „zmieńmy wątek zapisu na demona, bo test wisi”. Lepsza propozycja?', ['Usunąć test', 'Dodać sleep() do testu', 'Zmienić też main na demona', 'Zamknąć wątek zapisu na końcu testu'], 'Test pokazał prawdziwy brak: nikt nie zamyka zapisu. W programie byłby ten sam kłopot.'),
    99: Q('C', 'Program ma dwa zwykłe wątki i dziesięć demonów. Jeden zwykły skończył. Co dalej?', ['Program się kończy', 'Kończy się połowa demonów', 'Program działa, bo został drugi', 'Drugi zwykły zostaje demonem'], 'Koniec nastąpi dopiero po ostatnim zwykłym wątku.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Demona wolno uciąć, na ważną pracę trzeba poczekać', 'Demon zawsze kończy swoje zadanie', 'Program kończy się razem z main', 'Każda pula powinna mieć demony'], 'Wybieraj po skutkach przerwania pracy, a pule zamykaj w bloku try.'),
  },
  grafiki: [
    { plik: 'q-os', pytania: [3, 23, 24, 89, 99], svg: ['warstwy', { title: 'main 10 ms, zwykły wątek 400 ms, demon 5 s',
      alt: 'main kończy po 10 ms, zwykły po 400 ms i wtedy kończy się program, a demon zostaje ucięty.',
      rows: [{ name: 'main', desc: 'kończy się pierwszy, program działa dalej', tag: '10 ms', tone: 'net' }, { name: 'zwykły wątek', desc: 'ostatni zwykły, po nim koniec programu', tag: '400 ms', tone: 'ok' }, { name: 'demon', desc: 'chciał 5 s, ale znika razem z programem', tag: 'ucięty', tone: 'no' }], note: 'Czas programu = czas najdłuższego zwykłego wątku.' }] },
    { plik: 'q-ukryte', pytania: [7, 13, 15, 41, 49], svg: ['warstwy', { title: 'Demon czy zwykły? Nie zawsze widać',
      alt: 'newFixedThreadPool: zwykłe. supplyAsync: demony. Wirtualne: demony. new Thread: jak twórca.',
      rows: [{ name: 'newFixedThreadPool', desc: 'program wisi, dopóki jej nie zamkniesz', tag: 'zwykłe', tone: 'ok' }, { name: 'supplyAsync()', desc: 'wspólna pula, poczekaj przez join()', tag: 'demony', tone: 'host' }, { name: 'wątki wirtualne', desc: 'zawsze, zmienić się nie da', tag: 'demony', tone: 'host' }, { name: 'new Thread()', desc: 'tak samo jak wątek, który go tworzy', tag: 'zależy', tone: 'net' }], note: 'Na demony czekaj jawnie: join(), get() albo close().' }] },
    { plik: 'q-bufor', pytania: [4, 20, 46], svg: ['przeplyw', { title: 'Czemu w pliku brakuje końcówki?',
      alt: 'Demon pisze do bufora, program się kończy, bufor znika, w pliku jest tylko początek.',
      steps: [{ code: 'write()', lines: ['dane trafiają', 'do bufora'], tone: 'net' }, { code: 'koniec main', lines: ['zostały', 'same demony'], tone: 'host' }, { code: 'demon znika', lines: ['finally się', 'nie wykona'], tone: 'no' }, { code: 'plik', lines: ['bez danych', 'z bufora'], tone: 'no' }],
      note: 'Zapis daj zwykłemu wątkowi i zamknij plik przez try.' }] },
    { plik: 'q-dziennik', pytania: [30, 77], svg: ['przeplyw', { title: 'Kolejność zamykania programu',
      alt: 'Zamknij ważne zadania, poczekaj, wyślij znak końca do dziennika, poczekaj z limitem.',
      steps: [{ code: 'zadania', lines: ['shutdown()', 'i czekaj'], tone: 'ok' }, { code: 'znak końca', lines: ['do kolejki', 'dziennika'], tone: 'net' }, { code: 'join(1000)', lines: ['dziennik', 'dopisuje resztę'], tone: 'host' }, { code: 'koniec', lines: ['pomiary znikają', 'same'], tone: 'vio' }],
      note: 'Dziennik zamykamy po zadaniach, bo one jeszcze do niego piszą.' }] },
    { plik: 'q-wisi', pytania: [11, 28, 48, 63], svg: ['przeplyw', { title: 'main się skończył, a program wisi',
      alt: 'Zrób zrzut wątków, odrzuć demony, znajdź zwykły wątek, zamknij jego pulę.',
      steps: [{ code: 'jstack', lines: ['zrzut', 'wątków'], tone: 'net' }, { code: 'bez daemon', lines: ['zostaw tylko', 'zwykłe'], tone: 'host' }, { code: 'pool-1-thread-1', lines: ['czeka na', 'zadania'], tone: 'no' }, { code: 'close()', lines: ['zamknij', 'tę pulę'], tone: 'ok' }],
      note: 'Zamiana puli na demony usunie objaw, ale może uciąć zadania.' }] },
  ],
};
