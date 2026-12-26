// 05/23 ScheduledExecutorService
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AT = C + 'atomic.', EX = C + 'Executors', SES = C + 'ScheduledExecutorService', SF = C + 'ScheduledFuture', TU = C + 'TimeUnit', CDL = C + 'CountDownLatch', AI = AT + 'AtomicInteger', CF = C + 'CompletableFuture', STP = C + 'ScheduledThreadPoolExecutor', EE = C + 'ExecutionException', AL = 'util.ArrayList', LI = 'util.List', CLQ = C + 'ConcurrentLinkedQueue', QU = 'util.Queue';
const P = [EX, SES, TU];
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
const SAFE = `// błąd jednego uruchomienia nie zatrzyma następnych
static Runnable safe(String name, Runnable task) {
    return () -> {
        try {
            task.run();
        } catch (RuntimeException e) {
            System.out.println(name + ": " + e.getMessage());
        }
    };
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zwykła pula wykonuje zadanie, gdy tylko ma wolny wątek. Czasem jednak coś ma się stać za 5 minut albo powtarzać co minutę. Do tego służy `ScheduledExecutorService`, czyli pula z zegarem.' },
    { naglowek: 'Czym jest ScheduledExecutorService', nowyNaglowek: 'Pula z zegarem', tekst: 'Są trzy sposoby planowania:\n\n- `schedule`: raz, za jakiś czas.\n- `scheduleAtFixedRate`: w stałym rytmie.\n- `scheduleWithFixedDelay`: ze stałą przerwą między uruchomieniami.\n\nTo nadal zwykła pula: ma wątki i trzeba ją zamknąć.' },
    { naglowek: 'ScheduledExecutorService jako budzik i przypomnienie cykliczne', nowyNaglowek: 'Autobus i odpoczynek', tekst: 'Autobus odjeżdża co 10 minut według rozkładu, nawet gdy poprzedni kurs się przedłużył. To stały rytm. Biegacz odpoczywa 2 minuty po każdym okrążeniu, bez względu na to, jak długo biegł. To stała przerwa.' },
    { naglowek: 'fixedRate vs fixedDelay — różnica w liczeniu odstępu', nowyNaglowek: 'Rytm czy przerwa?', tekst: 'Zadanie trwa 40 ms, a w obu metodach podajesz 100 ms:', kod: `rytm (FixedRate)     start co 100 ms: 0, 100, 200, 300
przerwa (FixedDelay) koniec + 100 ms:  0, 140, 280, 420`, grafika: { plik: 'co', svg: ['warstwy', { title: 'Trzy sposoby planowania',
      alt: 'schedule raz, scheduleAtFixedRate liczy od startu do startu, scheduleWithFixedDelay od końca do startu.',
      rows: [{ name: 'schedule', desc: 'jedno uruchomienie po podanym czasie', tag: 'raz', tone: 'net' }, { name: 'scheduleAtFixedRate', desc: 'liczy od planowanego startu do następnego', tag: 'stały rytm', tone: 'host' }, { name: 'scheduleWithFixedDelay', desc: 'liczy od końca zadania do następnego startu', tag: 'stała przerwa', tone: 'ok' }], note: 'To samo zadanie nigdy nie działa dwa razy naraz.' }] } },
    { naglowek: 'schedule() — jednorazowe zadanie z opóźnieniem', nowyNaglowek: 'Praktyka: raz, za chwilę', tekst: 'Główny wątek nie czeka. Zadanie można odwołać, zanim ruszy:', kod: `ScheduledExecutorService scheduler =
        Executors.newScheduledThreadPool(1);

ScheduledFuture<?> reminder = scheduler.schedule(
        () -> sendReminder(), 30, TimeUnit.MINUTES);

reminder.cancel(false); // klient zapłacił, nie trzeba` },
    { naglowek: 'scheduleAtFixedRate i scheduleWithFixedDelay w praktyce', nowyNaglowek: 'Praktyka: co jakiś czas', tekst: 'Kolejno: zadanie, pierwszy start, odstęp, jednostka:', kod: `scheduler.scheduleAtFixedRate(
        () -> saveMetrics(), 0, 10, TimeUnit.SECONDS);

scheduler.scheduleWithFixedDelay(
        () -> askServer(), 0, 10, TimeUnit.SECONDS);` },
    { naglowek: 'Jak bezpiecznie zaplanować i zatrzymać zadanie cykliczne', nowyNaglowek: 'Zatrzymywanie', tekst: 'Jedno zadanie zatrzymasz przez `cancel(false)`, a wszystkie przez zamknięcie puli. Uwaga: po `shutdown()` cykle znikają, ale zadania z `schedule()` **nadal czekają na swoją porę**.', kod: `ScheduledFuture<?> job = scheduler.scheduleAtFixedRate(
        () -> refresh(), 0, 10, TimeUnit.SECONDS);

job.cancel(false);        // koniec tego cyklu
scheduler.shutdownNow();  // koniec wszystkiego` },
    { naglowek: 'Zadanie cykliczne nigdy nie kończy się samo', nowyNaglowek: 'Kiedy cykl się kończy?', tekst: 'Cykl kończy odwołanie, zamknięcie puli albo **wyjątek w zadaniu**. Ten ostatni jest najgroźniejszy, bo nic nie widać na konsoli.', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Jeden wyjątek kończy cykl po cichu',
      alt: 'Uruchomienie 1 i 2 działa, 3 rzuca wyjątek, potem nic się nie dzieje.',
      steps: [{ code: 'start 1', lines: ['działa'], tone: 'ok' }, { code: 'start 2', lines: ['działa'], tone: 'ok' }, { code: 'start 3', lines: ['wyjątek wylatuje', 'z zadania'], tone: 'no' }, { code: 'start 4', lines: ['nigdy', 'nie nastąpi'], tone: 'brak' }],
      note: 'Złap wyjątek w środku zadania, a następne uruchomienia się odbędą.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Odświeżanie kursów walut co minutę.\n- Usuwanie wygasłych sesji.\n- Ponowienie nieudanej wysyłki po 10 sekundach.\n- Sprawdzanie, czy inny serwis działa.\n- Odwołanie zadania, które trwa za długo.' },
    { naglowek: 'Pułapka: wyjątek w zadaniu cyklicznym po cichu je zatrzymuje', nowyNaglowek: 'Pułapki', tekst: '- Wyjątek w zadaniu kończy cykl bez żadnego komunikatu.\n- Jeden wątek i długie zadanie: pozostałe się spóźniają.\n- Po dłuższym zastoju `scheduleAtFixedRate` nadrabia zaległe starty jeden po drugim.\n- Plan żyje tylko w pamięci: restart programu go kasuje.\n- Dwa serwery z tym samym kodem wykonają zadanie dwa razy.' },
    { naglowek: 'Niezłapany wyjątek cicho zatrzymuje cykl', nowyNaglowek: 'Źle: błąd kończy cykl', tekst: 'Jedna przerwa w sieci i kursy nie odświeżą się już nigdy:', kod: `scheduler.scheduleWithFixedDelay(() -> {
    rates = download(); // tu może polecieć wyjątek
}, 0, 1, TimeUnit.MINUTES);` },
    { naglowek: 'Naprawa: łap wyjątki wewnątrz samego zadania', nowyNaglowek: 'Dobrze: złap i zapisz błąd', tekst: 'Zostają stare kursy, a za minutę będzie następna próba:', kod: `scheduler.scheduleWithFixedDelay(() -> {
    try {
        rates = download();
    } catch (Exception e) {
        log.error("Kursy bez zmian", e);
    }
}, 0, 1, TimeUnit.MINUTES);` },
    { naglowek: 'Katalog metod: ScheduledExecutorService', nowyNaglowek: 'Metody, które warto znać', tekst: 'Zmienna `s` to pula z zegarem:', kod: `s.schedule(task, 5, SECONDS)        raz, za 5 s
s.scheduleAtFixedRate(task, 0, 5, SECONDS)     rytm
s.scheduleWithFixedDelay(task, 0, 5, SECONDS)  przerwa

future.cancel(false)      zatrzymaj, trwającego nie ruszaj
future.getDelay(SECONDS)  ile zostało do startu
future.get()              wynik schedule(), a dla cyklu: błąd

s.shutdown()              cykle stop, jednorazowe czekają
s.shutdownNow()           wszystko stop` },
    { naglowek: 'Kiedy fixedRate, a kiedy fixedDelay', nowyNaglowek: 'Co wybrać?', tekst: '- **Rytm:** pomiar co sekundę, zegar, wykres.\n- **Przerwa:** pytanie serwera, sprzątanie, wszystko, co czasem trwa długo. To bezpieczniejszy wybór na start.\n- **Konkretna godzina**, np. codziennie o 3:00: wygodniejszy będzie `@Scheduled` ze Springa albo harmonogram systemu.' },
    { naglowek: 'Podsumowanie', tekst: '`schedule()` działa raz, `scheduleAtFixedRate()` trzyma rytm, a `scheduleWithFixedDelay()` przerwę. Łap wyjątki w zadaniu, bo inaczej cykl zniknie bez śladu. Na końcu zamknij pulę.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zaplanuj zadanie za 100 ms. Pokaż, że main nie czeka, i zmierz, po ilu ms zadanie naprawdę ruszyło.', hint: 'Czas zapamiętaj przed schedule(). Opóźnienie to „nie wcześniej niż”, a nie „dokładnie”.', solution: imp(...P) + MS + main(`try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    long start = System.nanoTime();
    scheduler.schedule(() -> System.out.println("zadanie po " + millisSince(start) + " ms"), 100, TimeUnit.MILLISECONDS); // 100 lub trochę więcej
    System.out.println("main po " + millisSince(start) + " ms"); // kilka ms
} // czeka na zaplanowane zadanie`) },
    2: { prompt: 'Zaplanuj trzy zadania z opóźnieniem 120, 40 i 80 ms, w tej kolejności, w puli z jednym wątkiem. Sprawdź, że decyduje czas, a nie kolejność zgłoszenia.', hint: 'Zbieraj nazwy na listę. Pisze do niej jeden wątek, a main czyta po zamknięciu puli.', solution: imp(...P, AL, LI) + main(`List<String> order = new ArrayList<>();
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    for (int delay : new int[]{120, 40, 80}) {
        scheduler.schedule(() -> { order.add("po " + delay); }, delay, TimeUnit.MILLISECONDS);
    }
}
System.out.println(order); // [po 40, po 80, po 120]`) },
    3: { prompt: 'Uruchamiaj zadanie w rytmie 50 ms. Poczekaj na 4 uruchomienia bez sprawdzania w pętli, zatrzymaj cykl i upewnij się, że licznik już nie rośnie.', hint: 'CountDownLatch(4). Licznik sprawdź dwa razy z przerwą.', solution: imp(...P, SF, CDL, AI) + main(`try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    AtomicInteger runs = new AtomicInteger();
    CountDownLatch four = new CountDownLatch(4);
    ScheduledFuture<?> job = scheduler.scheduleAtFixedRate(() -> {
        runs.incrementAndGet();
        four.countDown();
    }, 0, 50, TimeUnit.MILLISECONDS);
    four.await();
    job.cancel(false);
    Thread.sleep(20); // trwające uruchomienie mogło się jeszcze kończyć
    int before = runs.get();
    Thread.sleep(150);
    System.out.println("uruchomień " + before);                  // 4
    System.out.println("bez zmian: " + (before == runs.get())); // true
    System.out.println("odwołane: " + job.isCancelled());       // true
}`) },
    4: { prompt: 'Zadanie trwa 30 ms, a przerwa to 50 ms (scheduleWithFixedDelay). Zapisz początek i koniec trzech uruchomień. Wypisz przerwy między końcem a następnym początkiem.', hint: 'Drugi odstęp, od początku do początku, wyjdzie około 80 ms.', solution: imp(...P, CDL, AL, LI) + S + MS + main(`List<Long> starts = new ArrayList<>(), ends = new ArrayList<>();
CountDownLatch three = new CountDownLatch(3);
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    long begin = System.nanoTime();
    scheduler.scheduleWithFixedDelay(() -> {
        starts.add(millisSince(begin));
        sleep(30);
        ends.add(millisSince(begin));
        three.countDown();
    }, 0, 50, TimeUnit.MILLISECONDS);
    three.await();
} // zamknięcie kończy cykl
for (int i = 1; i < 3; i++) {
    System.out.println("przerwa " + (starts.get(i) - ends.get(i - 1)) + " ms, start co "
            + (starts.get(i) - starts.get(i - 1)) + " ms"); // około 50 i 80
}`) },
    5: { prompt: 'Zaplanuj Callable, które po 80 ms odda cenę. Odbierz wynik przez get() i zmierz czas. Pokaż też, co odda get(), gdy zadanie rzuci wyjątek.', hint: 'schedule() ma wersję dla Callable. Błąd przyjdzie jako ExecutionException.', solution: imp(...P, SF, EE) + MS + `static int broken() {
    throw new IllegalStateException("brak ceny");
}

` + main(`try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    long start = System.nanoTime();
    ScheduledFuture<Integer> price = scheduler.schedule(() -> 99, 80, TimeUnit.MILLISECONDS);
    System.out.println("cena " + price.get() + " po " + millisSince(start) + " ms"); // 99, około 80
    ScheduledFuture<Integer> bad = scheduler.schedule(() -> broken(), 10, TimeUnit.MILLISECONDS);
    try {
        bad.get();
    } catch (ExecutionException e) {
        System.out.println("błąd: " + e.getCause().getMessage()); // brak ceny
    }
}`) },
    6: { prompt: 'Zaplanuj przypomnienie za 300 ms i trzy razy wypisz, ile zostało (getDelay). Co pokaże getDelay() po wykonaniu?', hint: 'Po terminie wartość jest ujemna: mówi, ile czasu minęło.', solution: imp(...P, SF) + main(`try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    ScheduledFuture<?> reminder = scheduler.schedule(() -> System.out.println("przypomnienie"), 300, TimeUnit.MILLISECONDS);
    for (int i = 0; i < 3; i++) {
        System.out.println("zostało " + reminder.getDelay(TimeUnit.MILLISECONDS) + " ms"); // około 300, 200, 100
        Thread.sleep(100);
    }
    reminder.get();
    Thread.sleep(20);
    System.out.println("po terminie ujemne: " + (reminder.getDelay(TimeUnit.MILLISECONDS) < 0)); // true
}`) },
    7: { prompt: 'Zaplanuj zadanie za 80 ms i od razu zamknij pulę przez close(). Czy zadanie się wykona? Powtórz dla puli, która po zamknięciu porzuca zaplanowane zadania.', hint: 'ScheduledThreadPoolExecutor ma setExecuteExistingDelayedTasksAfterShutdownPolicy(false).', solution: imp(TU, STP, AI) + MS + `static void test(boolean runAfterShutdown) {
    AtomicInteger runs = new AtomicInteger();
    ScheduledThreadPoolExecutor scheduler = new ScheduledThreadPoolExecutor(1);
    scheduler.setExecuteExistingDelayedTasksAfterShutdownPolicy(runAfterShutdown);
    scheduler.schedule(() -> { runs.incrementAndGet(); }, 80, TimeUnit.MILLISECONDS);
    long start = System.nanoTime();
    scheduler.close();
    System.out.println("wykonane " + runs.get() + ", zamykanie " + millisSince(start) + " ms");
}

` + main(`test(true);  // 1, około 80 ms: tak jest domyślnie
test(false); // 0, prawie od razu
// Domyślne ustawienie i zadanie za godzinę oznacza godzinę czekania w close().`, '') },
    8: { prompt: 'Jedna pula, dwa cykle: co 20 ms i co 50 ms. Po 300 ms zatrzymaj tylko pierwszy i sprawdź po następnych 200 ms, że drugi działa dalej.', hint: 'Każde wywołanie zwraca osobne ScheduledFuture.', solution: imp(...P, SF, AI) + main(`AtomicInteger fast = new AtomicInteger(), slow = new AtomicInteger();
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(2)) {
    ScheduledFuture<?> fastJob = scheduler.scheduleAtFixedRate(() -> fast.incrementAndGet(), 0, 20, TimeUnit.MILLISECONDS);
    scheduler.scheduleAtFixedRate(() -> slow.incrementAndGet(), 0, 50, TimeUnit.MILLISECONDS);
    Thread.sleep(300);
    fastJob.cancel(false);
    Thread.sleep(20);
    int fastStopped = fast.get(), slowThen = slow.get();
    System.out.println("po 300 ms: " + fastStopped + " i " + slowThen); // około 15 i 7
    Thread.sleep(200);
    System.out.println("pierwszy stoi: " + (fast.get() == fastStopped)); // true
    System.out.println("drugi działa: " + (slow.get() > slowThen));      // true
}`) },
    9: { prompt: 'Zadanie ma samo zatrzymać swój cykl po trzecim uruchomieniu. Zwykła zmienna na ScheduledFuture może być jeszcze pusta, gdy zadanie ruszy. Rozwiąż to bez sleep().', hint: 'Wstaw uchwyt do CompletableFuture. W zadaniu join() poczeka, aż main go tam włoży.', solution: imp(...P, SF, CF, AI, C + 'CancellationException') + main(`try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    AtomicInteger runs = new AtomicInteger();
    CompletableFuture<ScheduledFuture<?>> self = new CompletableFuture<>();
    ScheduledFuture<?> job = scheduler.scheduleAtFixedRate(() -> {
        int number = runs.incrementAndGet();
        System.out.println("uruchomienie " + number);
        if (number == 3) self.join().cancel(false);
    }, 0, 10, TimeUnit.MILLISECONDS);
    self.complete(job);
    try {
        job.get(); // czeka na koniec cyklu
    } catch (CancellationException e) {
        System.out.println("cykl zakończony"); // tak kończy się odwołany cykl
    }
    Thread.sleep(50);
    System.out.println("razem " + runs.get()); // 3
}`) },
    10: { prompt: 'Zamieniaj jednostki przez TimeUnit: 90 s na minuty, 1500 ms na sekundy, 2 h na ms. Gdzie ginie część czasu? Zaplanuj zadanie za 1500 ms bez tej straty.', hint: 'Zamiana na większą jednostkę obcina resztę. Podaj więc od razu mniejszą.', solution: imp(...P, 'time.Duration') + MS + main(`System.out.println(TimeUnit.SECONDS.toMinutes(90));          // 1, zginęło 30 s
System.out.println(TimeUnit.MILLISECONDS.toSeconds(1500)); // 1, zginęło 500 ms
System.out.println(TimeUnit.HOURS.toMillis(2));            // 7200000

Duration delay = Duration.ofMillis(1500);
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    long start = System.nanoTime();
    scheduler.schedule(() -> System.out.println("po " + millisSince(start) + " ms"), // około 1500
            delay.toMillis(), TimeUnit.MILLISECONDS);
}`) },
    11: { prompt: 'Co 20 ms sprawdzaj serwis (gotowa lista odpowiedzi: działa, działa, nie, nie, działa). Wypisuj komunikat tylko przy zmianie stanu, a nie przy każdym sprawdzeniu.', hint: 'Zapamiętaj poprzedni stan. Cykl używa jednego wątku naraz, więc wystarczy tablica jednoelementowa.', solution: imp(...P, CDL, LI) + main(`List<Boolean> answers = List.of(true, true, false, false, true);
CountDownLatch finished = new CountDownLatch(answers.size());
int[] number = {0};
Boolean[] previous = {null};
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    scheduler.scheduleWithFixedDelay(() -> {
        if (number[0] == answers.size()) return; // lista się skończyła
        boolean up = answers.get(number[0]++);
        if (previous[0] == null || previous[0] != up) {
            System.out.println("sprawdzenie " + number[0] + ": " + (up ? "działa" : "nie odpowiada")); // 1, 3, 5
            previous[0] = up;
        }
        finished.countDown();
    }, 0, 20, TimeUnit.MILLISECONDS);
    finished.await();
}
// Między uruchomieniami jednego cyklu zmiany są widoczne, nawet gdy trafi na inny wątek.`) },
    12: { prompt: 'Zadanie trwa 60 ms, a odstęp to 40 ms. Wypisz chwile startu czterech uruchomień dla rytmu i dla przerwy. Najpierw policz je na kartce.', hint: 'Rytm nie nadąża, więc startuje od razu po końcu: co 60 ms. Przerwa: co 100 ms.', solution: imp(...P, CDL, AL, LI) + S + MS + `static void test(boolean rate) throws InterruptedException {
    List<Long> starts = new ArrayList<>();
    CountDownLatch four = new CountDownLatch(4);
    try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(2)) {
        long begin = System.nanoTime();
        Runnable task = () -> {
            if (four.getCount() == 0) return;
            starts.add(millisSince(begin));
            sleep(60);
            four.countDown();
        };
        if (rate) scheduler.scheduleAtFixedRate(task, 0, 40, TimeUnit.MILLISECONDS);
        else scheduler.scheduleWithFixedDelay(task, 0, 40, TimeUnit.MILLISECONDS);
        four.await();
    }
    System.out.println((rate ? "rytm    " : "przerwa ") + starts);
}

` + main(`test(true);  // około 0, 60, 120, 180
test(false); // około 0, 100, 200, 300
// Mimo dwóch wątków uruchomienia jednego cyklu się nie nakładają.`) },
    13: { prompt: 'Odświeżaj kursy walut co 20 ms. Drugie pobranie kończy się błędem: czytający mają wtedy dalej widzieć stare dane, a trzecie ma się udać.', hint: 'Pole volatile z niezmienną mapą. Podmień je dopiero po udanym pobraniu.', solution: imp(...P, CDL, 'util.Map') + `static class Rates {
    private volatile Map<String, Integer> current = Map.of(); // gotowa mapa, podmieniana w całości
    private int downloads; // zmienia tylko cykl

    void refresh() {
        try {
            current = download();
            System.out.println("nowe " + current);
        } catch (RuntimeException e) {
            System.out.println("zostają " + current + ", bo " + e.getMessage());
        }
    }

    Integer get(String code) {
        return current.get(code); // bez czekania
    }

    private Map<String, Integer> download() {
        if (++downloads == 2) throw new IllegalStateException("brak sieci");
        return Map.of("EUR", 430 + downloads);
    }
}

` + main(`Rates rates = new Rates();
CountDownLatch three = new CountDownLatch(3);
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    scheduler.scheduleWithFixedDelay(() -> {
        if (three.getCount() == 0) return;
        rates.refresh(); // nowe 431, zostają 431, nowe 433
        three.countDown();
    }, 0, 20, TimeUnit.MILLISECONDS);
    three.await();
}
System.out.println("EUR " + rates.get("EUR")); // 433`) },
    14: { prompt: 'Zadanie co 10 ms przy trzecim uruchomieniu rzuca wyjątek. Pokaż, że cykl zniknął, a na konsoli nic nie widać. Jak mimo to poznać przyczynę?', hint: 'job.get() dla cyklu, który padł, rzuca ExecutionException.', solution: imp(...P, SF, AI, EE) + main(`AtomicInteger runs = new AtomicInteger();
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    ScheduledFuture<?> job = scheduler.scheduleAtFixedRate(() -> {
        if (runs.incrementAndGet() == 3) throw new IllegalStateException("brak sieci");
    }, 0, 10, TimeUnit.MILLISECONDS);
    Thread.sleep(200); // czas na kilkanaście uruchomień
    System.out.println("uruchomień " + runs.get()); // 3
    System.out.println("skończone " + job.isDone() + ", odwołane " + job.isCancelled()); // true, false
    try {
        job.get();
    } catch (ExecutionException e) {
        System.out.println("przyczyna: " + e.getCause().getMessage()); // brak sieci
    }
}`) },
    15: { prompt: 'Napisz safe(nazwa, zadanie), które zwraca Runnable łapiące wyjątki i wypisujące je z nazwą zadania. Użyj go do cyklu, w którym co trzecie uruchomienie się nie udaje.', hint: 'Łap RuntimeException, a nie Throwable: przy braku pamięci lepiej przerwać.', solution: imp(...P, CDL, AI) + SAFE + main(`AtomicInteger runs = new AtomicInteger();
CountDownLatch seven = new CountDownLatch(7);
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    scheduler.scheduleAtFixedRate(safe("raport", () -> {
        int number = runs.incrementAndGet();
        seven.countDown();
        if (number == 3 || number == 6) throw new IllegalStateException("błąd w uruchomieniu " + number);
    }), 0, 10, TimeUnit.MILLISECONDS);
    seven.await(); // bez safe() czekałoby bez końca
}
System.out.println("co najmniej 7 uruchomień: " + (runs.get() >= 7)); // true`) },
    16: { prompt: 'Długie zadanie ma dostać najwyżej 100 ms. Niech drugie, zaplanowane zadanie odwoła je po tym czasie. Gdy pierwsze skończy wcześniej, odwołaj strażnika.', hint: 'Strażnik: schedule(() -> job.cancel(true), 100, MILLISECONDS).', solution: imp(...P, SF, C + 'CancellationException', C + 'ExecutorService', C + 'Future') + `static String runWithLimit(ExecutorService pool, ScheduledExecutorService scheduler, long workMillis) throws Exception {
    Future<String> job = pool.submit(() -> {
        Thread.sleep(workMillis);
        return "gotowe";
    });
    ScheduledFuture<?> guard = scheduler.schedule(() -> { job.cancel(true); }, 100, TimeUnit.MILLISECONDS);
    try {
        return job.get();
    } catch (CancellationException e) {
        return "przerwane po limicie";
    } finally {
        guard.cancel(false); // niepotrzebny już strażnik
    }
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1);
     ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    System.out.println(runWithLimit(pool, scheduler, 20));     // gotowe
    System.out.println(runWithLimit(pool, scheduler, 10_000)); // przerwane po limicie
}`) },
    17: { prompt: 'Raport trwa 200 ms, a obok działa pomiar co 20 ms. Policz pomiary w ciągu pierwszych 180 ms dla puli z jednym i z dwoma wątkami.', hint: 'Przy jednym wątku raport zajmuje go w całości, więc pomiar musi czekać.', solution: imp(...P, AI) + S + `static int measuresDuringReport(int threads) throws InterruptedException {
    AtomicInteger measures = new AtomicInteger();
    ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(threads);
    try {
        scheduler.schedule(() -> sleep(200), 0, TimeUnit.MILLISECONDS); // raport
        scheduler.scheduleAtFixedRate(() -> measures.incrementAndGet(), 10, 20, TimeUnit.MILLISECONDS);
        Thread.sleep(180);
        return measures.get();
    } finally {
        scheduler.shutdownNow();
    }
}

` + main(`System.out.println("jeden wątek: " + measuresDuringReport(1)); // 0
System.out.println("dwa wątki: " + measuresDuringReport(2));   // około 9`) },
    18: { prompt: 'Zrób limit 5 zapytań na okno: tryAcquire() daje zgodę, a cykl co 100 ms odnawia wszystkie. Sprawdź 8 prób w pierwszym oknie i 8 po odnowieniu.', hint: 'Zmniejszaj tylko dodatnią liczbę: getAndUpdate(x -> x > 0 ? x - 1 : 0) > 0.', solution: imp(...P, AI, CDL) + `static class Limiter implements AutoCloseable {
    private final int limit;
    private final AtomicInteger left;
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
    final CountDownLatch firstReset = new CountDownLatch(1);

    Limiter(int limit, long windowMillis) {
        this.limit = limit;
        this.left = new AtomicInteger(limit);
        scheduler.scheduleAtFixedRate(() -> reset(), windowMillis, windowMillis, TimeUnit.MILLISECONDS);
    }

    private void reset() {
        left.set(limit); // ustawiamy, a nie dodajemy: niewykorzystane przepadają
        firstReset.countDown();
    }

    boolean tryAcquire() {
        return left.getAndUpdate(x -> x > 0 ? x - 1 : 0) > 0;
    }

    @Override
    public void close() {
        scheduler.shutdownNow();
    }
}

static int accepted(Limiter limiter, int tries) {
    int accepted = 0;
    for (int i = 0; i < tries; i++) if (limiter.tryAcquire()) accepted++;
    return accepted;
}

` + main(`try (Limiter limiter = new Limiter(5, 100)) {
    System.out.println("pierwsze okno " + accepted(limiter, 8)); // 5
    limiter.firstReset.await();
    System.out.println("po odnowieniu " + accepted(limiter, 8)); // 5
}
// Na styku okien może przejść 10 zapytań prawie naraz. Dokładniejsze limity
// odnawiają zgody po jednej, w równych odstępach.`) },
    19: { prompt: 'Zadanie co 20 ms, ale pierwsze uruchomienie zacina się na 150 ms. Porównaj liczbę startów w ciągu 160–200 ms dla rytmu i dla przerwy. Co robi rytm z zaległymi startami?', hint: 'Zapisuj chwile startu i policz te z podanego przedziału.', solution: imp(...P, CLQ, QU) + S + MS + `static long startsAfterPause(boolean rate) throws InterruptedException {
    Queue<Long> starts = new ConcurrentLinkedQueue<>();
    ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
    long begin = System.nanoTime();
    Runnable task = () -> {
        boolean first = starts.isEmpty();
        starts.add(millisSince(begin));
        if (first) sleep(150); // zacięcie
    };
    if (rate) scheduler.scheduleAtFixedRate(task, 0, 20, TimeUnit.MILLISECONDS);
    else scheduler.scheduleWithFixedDelay(task, 0, 20, TimeUnit.MILLISECONDS);
    Thread.sleep(200);
    scheduler.shutdownNow();
    return starts.stream().filter(x -> x >= 140).count();
}

` + main(`System.out.println("rytm " + startsAfterPause(true));     // około 9: zaległe idą jeden za drugim
System.out.println("przerwa " + startsAfterPause(false)); // około 2: nic nie nadrabia`) },
    20: { prompt: 'Napisz repeat(scheduler, zadanie, odstęp, ile), które wykona zadanie dokładnie tyle razy i zwróci CompletableFuture gotowe na końcu. Błąd zadania też ma je zakończyć.', hint: 'Zamiast cyklu zadanie samo planuje następne przez schedule(). Nic wtedy nie trzeba odwoływać.', solution: imp(...P, CF, AI, C + 'CompletionException') + `static CompletableFuture<Void> repeat(ScheduledExecutorService scheduler, Runnable task, long pause, int times) {
    CompletableFuture<Void> finished = new CompletableFuture<>();
    step(scheduler, task, pause, times, finished);
    return finished;
}

private static void step(ScheduledExecutorService scheduler, Runnable task, long pause, int left, CompletableFuture<Void> finished) {
    if (left == 0) {
        finished.complete(null);
        return;
    }
    scheduler.schedule(() -> {
        try {
            task.run();
            step(scheduler, task, pause, left - 1, finished);
        } catch (RuntimeException e) {
            finished.completeExceptionally(e); // czekający dowie się o błędzie
        }
    }, pause, TimeUnit.MILLISECONDS);
}

` + main(`try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    AtomicInteger runs = new AtomicInteger();
    repeat(scheduler, () -> runs.incrementAndGet(), 10, 5).join();
    Thread.sleep(50);
    System.out.println("uruchomień " + runs.get()); // 5
    try {
        repeat(scheduler, () -> {
            throw new IllegalStateException("awaria");
        }, 10, 5).join();
    } catch (CompletionException e) {
        System.out.println("przyczyna: " + e.getCause().getMessage()); // awaria
    }
}`, 'InterruptedException') },
    21: { prompt: 'Trzy pomiary w różnym rytmie (20, 40, 80 ms): zajęta pamięć, liczba wątków, czas działania. Osobny raport co 100 ms wypisuje ostatnie wartości, trzy razy.', hint: 'ConcurrentHashMap na wartości. Mapa.toString() pokaże wszystkie naraz.', solution: imp(...P, CDL, 'util.Map', C + 'ConcurrentSkipListMap') + main(`Map<String, Long> values = new ConcurrentSkipListMap<>(); // jak TreeMap, ale dla wielu wątków
long begin = System.nanoTime();
CountDownLatch reports = new CountDownLatch(3);
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(2)) {
    Runtime runtime = Runtime.getRuntime();
    scheduler.scheduleAtFixedRate(() -> values.put("pamięć MB", (runtime.totalMemory() - runtime.freeMemory()) / 1_000_000), 0, 20, TimeUnit.MILLISECONDS);
    scheduler.scheduleAtFixedRate(() -> values.put("wątki", (long) Thread.activeCount()), 0, 40, TimeUnit.MILLISECONDS);
    scheduler.scheduleAtFixedRate(() -> values.put("czas ms", (System.nanoTime() - begin) / 1_000_000), 0, 80, TimeUnit.MILLISECONDS);
    scheduler.scheduleAtFixedRate(() -> {
        System.out.println(values); // np. {czas ms=81, pamięć MB=6, wątki=3}
        reports.countDown();
    }, 100, 100, TimeUnit.MILLISECONDS);
    reports.await();
}`) },
    22: { prompt: 'Napisz waitUntil(scheduler, warunek, limit): sprawdza co 10 ms i zwraca true, gdy warunek się spełni, a false po limicie. Po wyniku nic ma już nie działać.', hint: 'CompletableFuture<Boolean>: cykl kończy je przez complete(true), a get() ma limit.', solution: imp(...P, SF, CF, AI, C + 'TimeoutException', 'util.function.BooleanSupplier') + `static boolean waitUntil(ScheduledExecutorService scheduler, BooleanSupplier condition, long limitMillis) throws Exception {
    CompletableFuture<Boolean> met = new CompletableFuture<>();
    ScheduledFuture<?> job = scheduler.scheduleWithFixedDelay(() -> {
        try {
            if (condition.getAsBoolean()) met.complete(true);
        } catch (RuntimeException e) {
            met.completeExceptionally(e); // inaczej czekalibyśmy do limitu
        }
    }, 0, 10, TimeUnit.MILLISECONDS);
    try {
        return met.get(limitMillis, TimeUnit.MILLISECONDS);
    } catch (TimeoutException e) {
        return false;
    } finally {
        job.cancel(false);
    }
}

` + main(`AtomicInteger checks = new AtomicInteger();
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    System.out.println(waitUntil(scheduler, () -> checks.incrementAndGet() == 4, 1000)); // true
    System.out.println(waitUntil(scheduler, () -> false, 60)); // false
    int before = checks.get();
    Thread.sleep(50);
    System.out.println("nic już nie sprawdza: " + (before == checks.get())); // true
}`) },
    23: { prompt: 'Połączenie udaje się za czwartym razem. Ponawiaj po 20, 40, 80 ms przez schedule(), bez sleep() w zadaniu. Najwyżej 5 prób, wynik przez CompletableFuture.', hint: 'Metoda attempt(numer, przerwa) planuje samą siebie z podwójną przerwą. Wątek w tym czasie jest wolny.', solution: imp(...P, CF, C + 'CompletionException') + MS + `static class Connector {
    private final ScheduledExecutorService scheduler;
    private final int failures;
    private final CompletableFuture<String> result = new CompletableFuture<>();

    Connector(ScheduledExecutorService scheduler, int failures) {
        this.scheduler = scheduler;
        this.failures = failures;
    }

    CompletableFuture<String> start() {
        scheduler.execute(() -> attempt(1, 20));
        return result;
    }

    private void attempt(int number, long pause) {
        if (number > failures) {
            result.complete("połączono za " + number + " razem");
        } else if (number == 5) {
            result.completeExceptionally(new IllegalStateException("poddaję się po 5 próbach"));
        } else {
            System.out.println("próba " + number + " nieudana, następna za " + pause + " ms");
            scheduler.schedule(() -> attempt(number + 1, pause * 2), pause, TimeUnit.MILLISECONDS);
        }
    }
}

` + main(`try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    long start = System.nanoTime();
    System.out.println(new Connector(scheduler, 3).start().join()); // za 4 razem
    System.out.println("trwało " + millisSince(start) + " ms"); // około 140 = 20 + 40 + 80
    try {
        new Connector(scheduler, 100).start().join();
    } catch (CompletionException e) {
        System.out.println(e.getCause().getMessage()); // poddaję się po 5 próbach
    }
}`, '') },
    24: { prompt: 'Cztery wątki zgłaszają po 500 zdarzeń. Co 20 ms zapisuj, ile przybyło od ostatniego razu, i zeruj licznik. Sprawdź, że suma wszystkich okien daje 2000.', hint: 'AtomicInteger.getAndSet(0) odczytuje i zeruje jednym krokiem. Ostatnie okno zbierz po zamknięciu.', solution: imp(...P, AI, CLQ, QU, C + 'ExecutorService') + main(`AtomicInteger events = new AtomicInteger();
Queue<Integer> windows = new ConcurrentLinkedQueue<>();
ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
scheduler.scheduleAtFixedRate(() -> windows.add(events.getAndSet(0)), 20, 20, TimeUnit.MILLISECONDS);
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 4; i++) {
        pool.execute(() -> {
            for (int j = 0; j < 500; j++) {
                events.incrementAndGet();
                if (j % 100 == 0) Thread.yield();
                if (j % 125 == 0) java.util.concurrent.locks.LockSupport.parkNanos(10_000_000); // rozłożenie w czasie
            }
        });
    }
}
scheduler.close(); // kończy cykl i czeka na trwające uruchomienie
windows.add(events.getAndSet(0)); // reszta po ostatnim oknie
System.out.println("okna " + windows); // liczby zależą od szczęścia
System.out.println("razem " + windows.stream().mapToInt(x -> x).sum()); // 2000
// get() i osobne set(0) gubiłyby zdarzenia zgłoszone pomiędzy.`, '') },
    25: { prompt: 'Zaplanuj 5 przypomnień (100–500 ms), a dwa odwołaj. Pokaż, że odwołane domyślnie nadal leżą w kolejce puli, a po zmianie ustawienia znikają od razu.', hint: 'setRemoveOnCancelPolicy(true) i getQueue().size().', solution: imp(TU, STP, SF, AL, LI) + `static List<Integer> test(boolean remove) {
    List<Integer> sent = new ArrayList<>();
    try (ScheduledThreadPoolExecutor scheduler = new ScheduledThreadPoolExecutor(1)) {
        scheduler.setRemoveOnCancelPolicy(remove);
        List<ScheduledFuture<?>> reminders = new ArrayList<>();
        for (int i = 1; i <= 5; i++) {
            int number = i;
            reminders.add(scheduler.schedule(() -> { sent.add(number); }, i * 100, TimeUnit.MILLISECONDS));
        }
        reminders.get(1).cancel(false);
        reminders.get(3).cancel(false);
        System.out.println("w kolejce " + scheduler.getQueue().size());
    }
    return sent;
}

` + main(`System.out.println(test(false)); // w kolejce 5, wysłane [1, 3, 5]
System.out.println(test(true));  // w kolejce 3, wysłane [1, 3, 5]
// Przy tysiącach odwoływanych limitów czasu to oszczędza pamięć.`, '') },
    26: { prompt: 'Zrób bezpiecznik: po 3 błędach z rzędu przez 100 ms odrzuca wywołania bez pytania serwisu, potem sam się zamyka. Udane wywołanie zeruje licznik błędów.', hint: 'Zamknięcie zaplanuj przez schedule(). Metody synchronized wystarczą.', solution: imp(...P, AI, 'util.function.Supplier') + `static class Breaker {
    private final ScheduledExecutorService scheduler;
    private int failures;
    private boolean open;

    Breaker(ScheduledExecutorService scheduler) {
        this.scheduler = scheduler;
    }

    synchronized String call(Supplier<String> service) {
        if (open) return "odrzucone bez pytania";
        try {
            String answer = service.get();
            failures = 0;
            return answer;
        } catch (RuntimeException e) {
            if (++failures == 3) {
                open = true;
                scheduler.schedule(() -> close(), 100, TimeUnit.MILLISECONDS);
            }
            return "błąd " + failures;
        }
    }

    private synchronized void close() {
        open = false;
        failures = 0;
    }
}

` + main(`AtomicInteger asked = new AtomicInteger();
Supplier<String> broken = () -> {
    asked.incrementAndGet();
    throw new IllegalStateException("serwis nie działa");
};
try (ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1)) {
    Breaker breaker = new Breaker(scheduler);
    for (int i = 0; i < 5; i++) System.out.println(breaker.call(broken)); // błąd 1, 2, 3, odrzucone, odrzucone
    System.out.println("pytań do serwisu " + asked.get()); // 3
    Thread.sleep(200);
    System.out.println(breaker.call(() -> "odpowiedź")); // odpowiedź
}
// W prawdziwym programie serwisu nie pytaj w bloku synchronized: tu upraszcza to przykład.`) },
    27: { prompt: 'Zbieraj wpisy logu i zapisuj paczkami: gdy jest ich 10 albo co 50 ms. close() ma zapisać resztę. Dodaj 25 wpisów naraz i sprawdź, że żaden nie zginął.', hint: 'Pod blokadą tylko podmień listę na pustą. Zapis zrób poza blokadą.', solution: imp(...P, AL, LI, AI) + `static class BatchLog implements AutoCloseable {
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
    private List<String> waiting = new ArrayList<>();
    final AtomicInteger saved = new AtomicInteger();

    BatchLog() {
        scheduler.scheduleWithFixedDelay(() -> flush(), 50, 50, TimeUnit.MILLISECONDS);
    }

    void add(String line) {
        boolean full;
        synchronized (this) {
            waiting.add(line);
            full = waiting.size() >= 10;
        }
        if (full) flush();
    }

    private void flush() {
        List<String> batch;
        synchronized (this) {
            if (waiting.isEmpty()) return;
            batch = waiting;
            waiting = new ArrayList<>();
        }
        System.out.println("zapis " + batch.size()); // tu byłby wolny dysk
        saved.addAndGet(batch.size());
    }

    @Override
    public void close() {
        scheduler.close(); // najpierw koniec cyklu
        flush();           // potem reszta
    }
}

` + main(`BatchLog log = new BatchLog();
try (log) {
    for (int i = 0; i < 25; i++) log.add("wpis " + i); // zapis 10, zapis 10
    Thread.sleep(120); // zapis 5 z zegara
    log.add("ostatni"); // zapis 1 przy zamykaniu
}
System.out.println("razem " + log.saved.get()); // 26`) },
    28: { prompt: 'Napisz delayTo(teraz, godzina): ile czasu zostało do najbliższej 3:00. Sprawdź godziny 1:00, 3:00 i 22:00 oraz noc zmiany czasu w Polsce (29 marca 2026).', hint: 'ZonedDateTime i Duration.between(). O 3:00 następny termin jest jutro.', solution: imp('time.Duration', 'time.LocalTime', 'time.ZoneId', 'time.ZonedDateTime') + `static Duration delayTo(ZonedDateTime now, LocalTime time) {
    ZonedDateTime next = now.with(time);
    if (!next.isAfter(now)) next = now.plusDays(1).with(time); // dziś już było
    return Duration.between(now, next);
}

` + main(`ZoneId zone = ZoneId.of("Europe/Warsaw");
LocalTime three = LocalTime.of(3, 0);
for (int hour : new int[]{1, 3, 22}) {
    ZonedDateTime now = ZonedDateTime.of(2026, 5, 10, hour, 0, 0, 0, zone);
    System.out.println(hour + ":00 → " + delayTo(now, three).toHours() + " h"); // 2, 24, 5
}
ZonedDateTime springNight = ZonedDateTime.of(2026, 3, 28, 22, 0, 0, 0, zone);
System.out.println("zmiana czasu → " + delayTo(springNight, three).toHours() + " h"); // 4, noc jest krótsza
// Codzienne zadanie: po każdym wykonaniu policz odstęp od nowa i użyj schedule().
// Stały rytm 24 h po zmianie czasu ruszałby o złej godzinie.`, '') },
    29: { prompt: 'Zrób magazyn sesji: wpis ważny 50 ms od ostatniego użycia, a cykl co 20 ms usuwa wygasłe. get() nie może oddać wygasłej sesji, nawet gdy cykl jeszcze jej nie usunął.', hint: 'Trzymaj chwilę wygaśnięcia z System.nanoTime(). Usuwaj przez entrySet().removeIf(…).', solution: imp(...P, 'util.Map', C + 'ConcurrentHashMap') + `static class Sessions implements AutoCloseable {
    private record Session(String user, long expires) { }

    private static final long LIFE = TimeUnit.MILLISECONDS.toNanos(50);
    private final Map<String, Session> sessions = new ConcurrentHashMap<>();
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);

    Sessions() {
        scheduler.scheduleWithFixedDelay(() -> sessions.values().removeIf(x -> expired(x)), 20, 20, TimeUnit.MILLISECONDS);
    }

    private static boolean expired(Session session) {
        return System.nanoTime() - session.expires() >= 0;
    }

    void login(String id, String user) {
        sessions.put(id, new Session(user, System.nanoTime() + LIFE));
    }

    String get(String id) {
        Session renewed = sessions.computeIfPresent(id, (key, old) ->
                expired(old) ? null : new Session(old.user(), System.nanoTime() + LIFE)); // null usuwa wpis
        return renewed == null ? null : renewed.user();
    }

    int size() {
        return sessions.size();
    }

    @Override
    public void close() {
        scheduler.shutdownNow();
    }
}

` + main(`try (Sessions sessions = new Sessions()) {
    sessions.login("a", "Ala");
    sessions.login("b", "Olek");
    for (int i = 0; i < 5; i++) { // używana sesja żyje dalej
        Thread.sleep(20);
        sessions.get("a");
    }
    System.out.println("Ala: " + sessions.get("a") + ", Olek: " + sessions.get("b")); // Ala, null
    Thread.sleep(150);
    System.out.println("w pamięci " + sessions.size()); // 0
}`) },
    30: { prompt: 'Planista z trzema cyklami: pomiary co 20 ms, alarmy co 50 ms, raport co 100 ms, z czego alarm czasem rzuca wyjątek. Po 400 ms zatrzymaj wszystko i wypisz liczbę uruchomień i błędów.', hint: 'Jedna metoda every(nazwa, odstęp, zadanie), która liczy uruchomienia i łapie błędy.', solution: imp(...P, 'util.Map', C + 'ConcurrentSkipListMap', AT + 'LongAdder') + `static class Planner implements AutoCloseable {
    private static class Stats {
        final LongAdder runs = new LongAdder(), errors = new LongAdder();
    }

    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(2);
    private final Map<String, Stats> all = new ConcurrentSkipListMap<>();

    void every(String name, long millis, Runnable task) {
        Stats stats = new Stats();
        if (all.putIfAbsent(name, stats) != null) throw new IllegalArgumentException("nazwa zajęta: " + name);
        scheduler.scheduleWithFixedDelay(() -> {
            stats.runs.increment();
            try {
                task.run();
            } catch (RuntimeException e) {
                stats.errors.increment(); // cykl działa dalej
            }
        }, 0, millis, TimeUnit.MILLISECONDS);
    }

    void report() {
        all.forEach((name, stats) -> System.out.println(name + ": uruchomień " + stats.runs.sum() + ", błędów " + stats.errors.sum()));
    }

    @Override
    public void close() {
        scheduler.close(); // cykle znikają, trwające zadania się kończą
    }
}

` + main(`int[] alarms = {0};
Planner planner = new Planner();
try (planner) {
    planner.every("pomiar", 20, () -> { });
    planner.every("alarm", 50, () -> {
        if (++alarms[0] % 3 == 0) throw new IllegalStateException("brak połączenia");
    });
    planner.every("raport", 100, () -> { });
    Thread.sleep(400);
}
planner.report(); // około: alarm 8 (2 błędy), pomiar 19, raport 4`) },
  },
  quiz: {
    1: Q('B', 'Co umie ScheduledExecutorService, a czego nie umie zwykła pula?', ['Oddać wynik zadania', 'Uruchomić zadanie o wybranej porze lub co jakiś czas', 'Użyć kilku wątków', 'Zamknąć się po zakończeniu pracy'], 'To ta sama pula, tylko z zegarem. Pozostałe rzeczy potrafią obie.'),
    2: Q('C', 'Przypomnienie ma przyjść raz, za 30 minut. Która metoda?', ['scheduleAtFixedRate()', 'execute() i sleep()', 'schedule()', 'scheduleWithFixedDelay()'], 'sleep() w zwykłej puli zająłby wątek na pół godziny.'),
    3: Q('B', 'Od czego scheduleAtFixedRate() liczy następny start?', ['Od końca poprzedniego uruchomienia', 'Od planowanego startu poprzedniego', 'Od chwili, gdy zwolni się wątek', 'Od pełnej minuty na zegarze'], 'Starty wypadają o 0, 100, 200…, nawet gdy zadanie trwa raz krócej, raz dłużej.'),
    4: Q('B', 'Od czego scheduleWithFixedDelay() liczy następny start?', ['Od startu poprzedniego uruchomienia', 'Od końca poprzedniego uruchomienia', 'Od utworzenia puli', 'Od pełnej sekundy na zegarze'], 'Zawsze jest pełna przerwa, więc wolny serwer dostaje chwilę oddechu.'),
    5: Q('A', 'Rytm co 40 ms, a zadanie trwa 60 ms. Co się dzieje?', ['Następne rusza zaraz po końcu poprzedniego', 'Dwa uruchomienia działają naraz', 'Zadanie jest przerywane po 40 ms', 'Co drugie uruchomienie jest pomijane'], 'Jeden cykl nigdy nie działa na dwóch wątkach naraz. Rytm po prostu nie nadąża.'),
    6: Q('B', 'Jak zatrzymać jeden cykl i zostawić pozostałe?', ['scheduler.shutdown()', 'cancel(false) na jego ScheduledFuture', 'return w zadaniu', 'Ustawić odstęp na 0'], 'Zachowaj więc to, co zwróciła metoda planująca. return kończy tylko jedno uruchomienie.'),
    7: Q('B', 'Zadanie cykliczne rzuciło wyjątek. Co dalej?', ['Następne uruchomienie odbędzie się normalnie', 'Cykl się kończy, bez komunikatu', 'Cała pula się zamyka', 'Zadanie jest od razu powtarzane'], 'To najczęstsza niespodzianka w tym temacie. Łap wyjątki w środku zadania.'),
    8: Q('B', 'Jak utworzyć taką pulę?', ['Executors.newFixedThreadPool(1)', 'Executors.newScheduledThreadPool(1)', 'new Timer(1)', 'Executors.newCachedThreadPool()'], 'Liczba to wątki. Jeden wystarczy, gdy zadania są krótkie.'),
    9: Q('B', 'Czy schedule() może oddać wynik?', ['Nie, przyjmuje tylko Runnable', 'Tak, gdy podasz Callable', 'Tak, ale tylko tekst', 'Tak, przez pole static'], 'Dostajesz ScheduledFuture z wynikiem. Zadania cykliczne wyniku nie mają.'),
    10: Q('B', 'Czy pulę z zegarem trzeba zamykać?', ['Nie, kończy się razem z main', 'Tak, inaczej program działa dalej', 'Tylko gdy ma więcej niż jeden wątek', 'Nie, zamyka ją pierwszy wyjątek'], 'Jej wątki czekają na następną porę i trzymają program przy życiu.'),
    11: Q('A', 'Pytasz serwer o nowe dane. Odpowiedź trwa raz 1 s, raz 30 s. Co wybrać?', ['scheduleWithFixedDelay()', 'scheduleAtFixedRate()', 'Pętlę bez przerwy', 'Tysiąc zadań schedule()'], 'Po długiej odpowiedzi serwer i tak dostanie przerwę. Rytm zasypałby go zaległymi pytaniami.'),
    12: Q('D', 'Co wypisze:', ['20', 'null', '0', '42'], 'schedule() przyjęło Callable, a get() poczekało na jego porę i wynik.', M('', 'try (var scheduler = Executors.newScheduledThreadPool(1)) {\n    var future = scheduler.schedule(() -> 6 * 7, 20, TimeUnit.MILLISECONDS);\n    System.out.println(future.get());\n}')),
    13: Q('C', 'Pomiar temperatury do wykresu, równo co sekundę. Co wybrać?', ['schedule()', 'scheduleWithFixedDelay()', 'scheduleAtFixedRate()', 'execute()'], 'Przy stałej przerwie czas samego pomiaru dodawałby się i punkty by się rozjeżdżały.'),
    14: Q('B', 'Zadanie trwa 30 ms, przerwa 50 ms. Co ile ms są starty?', ['50', '80', '30', '20'], 'Praca i przerwa się dodają: 30 + 50.'),
    15: Q('A', 'Rytm 50 ms, zadanie trwa 30 ms. Co ile ms są starty?', ['50', '80', '30', '20'], 'Rytm liczy od startu do startu, a zadanie mieści się w tym czasie.'),
    16: Q('D', 'Co pokazuje future.getDelay(SECONDS)?', ['Jak długo trwało zadanie', 'Podany odstęp', 'Limit czasu zadania', 'Ile sekund zostało do startu'], 'Po terminie wynik jest ujemny. Przydaje się np. do odliczania na ekranie.'),
    17: Q('C', 'Dla cyklu użyto cancel(false), gdy zadanie właśnie trwa. Co się stanie?', ['Zadanie zostanie przerwane w połowie', 'Nic, cykl działa dalej', 'To uruchomienie się skończy, następnych nie będzie', 'Pula się zamknie'], 'cancel(true) dodatkowo wysłałoby przerwanie do trwającego.'),
    18: Q('B', 'Kursy walut przestały się odświeżać tydzień temu, w logu nic. Co sprawdzisz najpierw?', ['Czy zegar komputera chodzi dobrze', 'Czy zadanie łapie wyjątki', 'Czy pula ma dość wątków', 'Czy odstęp jest liczbą parzystą'], 'Jeden błąd sieci mógł zakończyć cykl. Bez try/catch nie zostaje po tym żaden ślad.'),
    19: Q('A', 'Jak za pomocą schedule() dać innemu zadaniu limit 5 s?', ['Zaplanować jego cancel(true) za 5 s', 'Podać 5 jako odstęp', 'Wywołać get() po 5 s', 'Zamknąć pulę za 5 s'], 'Gdy zadanie skończy wcześniej, odwołaj też tego strażnika.'),
    20: Q('D', 'Co wypisze:', ['123', '321', '132', '231'], 'Decyduje pora, a nie kolejność zgłoszenia: 30, 60, 90 ms.', M('', 'StringBuffer text = new StringBuffer();\ntry (var scheduler = Executors.newScheduledThreadPool(1)) {\n    scheduler.schedule(() -> text.append(1), 90, TimeUnit.MILLISECONDS);\n    scheduler.schedule(() -> text.append(2), 30, TimeUnit.MILLISECONDS);\n    scheduler.schedule(() -> text.append(3), 60, TimeUnit.MILLISECONDS);\n}\nSystem.out.println(text);')),
    21: Q('C', 'Sprawdzasz co 10 s, czy serwis działa. Kiedy wysłać wiadomość?', ['Przy każdym sprawdzeniu', 'Co godzinę, bez względu na stan', 'Gdy stan się zmieni', 'Tylko przy starcie programu'], 'Inaczej po godzinie awarii ktoś dostanie 360 takich samych wiadomości i przestanie je czytać.'),
    22: Q('B', 'Odświeżenie danych w tle się nie udało. Co dać czytającym?', ['Pustą mapę', 'Poprzednie dane', 'null', 'Wyjątek przy każdym odczycie'], 'Lekko stare dane zwykle są lepsze niż żadne. Zapisz też, kiedy były ostatnio świeże.'),
    23: Q('A', 'Jeden wątek, raport trwa minutę, a obok jest pomiar co sekundę. Skutek?', ['Pomiar czeka, aż raport się skończy', 'Pomiar przerywa raport co sekundę', 'Pula doda drugi wątek', 'Oba działają na zmianę'], 'Daj puli drugi wątek albo osobną pulę na długie zadania.'),
    24: Q('D', 'Rytm co 1 s, a pierwsze uruchomienie zacięło się na 10 s. Co potem?', ['Cykl się kończy', 'Zaległe starty przepadają', 'Rytm zaczyna się od nowa', 'Zaległe ruszą szybko jedno po drugim'], 'Dziesięć szybkich pytań naraz może zaszkodzić serwerowi. Przerwa niczego nie nadrabia.'),
    25: Q('C', 'Co się dzieje z planem zadań po restarcie programu?', ['System go odtworzy', 'Zapisał się na dysku', 'Znika', 'Czeka w puli'], 'Ważne terminy zapisz w bazie i przy starcie zaplanuj na nowo.'),
    26: Q('B', 'Ten sam program działa na trzech serwerach. Ile razy wyjdzie nocny raport?', ['Raz, serwery się dogadają', 'Trzy razy', 'Wcale', 'Raz, na najszybszym'], 'Każda pula planuje osobno. Potrzebna jest wspólna blokada, np. wpis w bazie.'),
    27: Q('A', 'Co wypisze:', ['3', '1', '10', '0'], 'Wyjątek w trzecim uruchomieniu zakończył cykl, a get() oddało go jako ExecutionException.', M('', 'AtomicInteger runs = new AtomicInteger();\ntry (var scheduler = Executors.newScheduledThreadPool(1)) {\n    var job = scheduler.scheduleAtFixedRate(() -> {\n        if (runs.incrementAndGet() == 3) throw new IllegalStateException();\n    }, 0, 10, TimeUnit.MILLISECONDS);\n    try {\n        job.get();\n    } catch (ExecutionException e) {\n        System.out.println(runs.get());\n    }\n}')),
    28: Q('D', 'Czemu Thread.sleep(60_000) w pętli w puli jest gorsze niż scheduler?', ['sleep() działa tylko w main', 'sleep() zużywa procesor', 'Pętla nie może działać w puli', 'Zajmuje wątek przez cały czas czekania'], 'Scheduler jednym wątkiem obsłuży setki czekających zadań.'),
    29: Q('C', 'Opóźnienie 100 ms. Kiedy zadanie ruszy?', ['Dokładnie po 100 ms', 'Między 90 a 110 ms', 'Nie wcześniej niż po 100 ms', 'Najpóźniej po 100 ms'], 'Wątek może być zajęty, a system też potrzebuje chwili. Nie buduj na tym dokładnego zegara.'),
    30: Q('B', 'Co oznacza drugi argument w scheduleAtFixedRate(task, 5, 10, SECONDS)?', ['Liczbę powtórzeń', 'Czas do pierwszego startu', 'Limit czasu zadania', 'Odstęp między startami'], 'Tu pierwszy start za 5 s, a następne co 10 s.'),
    31: Q('A', 'Dziesięć zadań cyklicznych rusza z opóźnieniem 0. Czemu warto dać im różne początki?', ['Żeby nie ruszały wszystkie naraz', 'Bo pula przyjmie tylko jedno zero', 'Żeby działały po kolei według nazw', 'Bo zero oznacza brak startu'], 'Inaczej co minutę baza dostaje uderzenie dziesięciu zapytań, a potem się nudzi.'),
    32: Q('D', 'Zadanie ma działać codziennie o 3:00. Czemu rytm co 24 h zawodzi?', ['24 h to za dużo dla long', 'Pula zamyka się po dobie', 'Rytm działa tylko w sekundach', 'Przy zmianie czasu godzina się przesunie'], 'Doba ma wtedy 23 albo 25 godzin. Licz odstęp za każdym razem od nowa albo użyj harmonogramu z datą.'),
    33: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', 'nic, będzie czekać'], 'shutdown() domyślnie odwołuje zadania cykliczne.', M('', 'var scheduler = Executors.newScheduledThreadPool(1);\nvar job = scheduler.scheduleAtFixedRate(() -> { }, 1, 1, TimeUnit.HOURS);\nscheduler.shutdown();\nSystem.out.println(job.isCancelled());')),
    34: Q('B', 'Zadanie zaplanowane przez schedule() za godzinę, a Ty wołasz close(). Co się stanie?', ['Zadanie ruszy od razu', 'close() poczeka godzinę', 'Zadanie zostanie porzucone', 'Wyjątek'], 'Jednorazowe zadania po shutdown() domyślnie nadal czekają na swoją porę. shutdownNow() ich nie wykona.'),
    35: Q('A', 'Która metoda od razu porzuca wszystkie zaplanowane zadania?', ['shutdownNow()', 'shutdown()', 'close()', 'awaitTermination()'], 'Oddaje też listę zadań, które nie ruszyły.'),
    36: Q('D', 'Ponawiasz połączenie po 1, 2, 4, 8 s. Czemu coraz rzadziej?', ['Żeby zużyć mniej wątków', 'Bo pula nie zna stałych odstępów', 'Żeby program skończył się szybciej', 'Żeby dać serwisowi czas na powrót do pracy'], 'Częste pytania od wielu klientów potrafią położyć serwis, który właśnie wstaje.'),
    37: Q('C', 'Tysiąc klientów straciło połączenie w tej samej chwili i ponawia po 1, 2, 4 s. Co dodać?', ['Większą pulę wątków', 'Krótsze przerwy', 'Trochę losowego czasu do przerwy', 'Drugi scheduler'], 'Bez tego wszyscy pytają w tej samej sekundzie. Losowa część rozkłada ich w czasie.'),
    38: Q('B', 'Jak zrobić przerwy 1, 2, 4 s?', ['scheduleAtFixedRate() ze zmiennym odstępem', 'Zadanie samo planuje następne przez schedule()', 'Trzy pule', 'cancel() i sleep() w main'], 'Odstępu trwającego cyklu nie da się zmienić. Każde schedule() może mieć inny.'),
    39: Q('A', 'Zadanie anuluje własny cykl i używa zmiennej job. Co może pójść źle?', ['Zadanie ruszy, zanim job dostanie wartość', 'Zadanie nie może wołać cancel()', 'cancel() zamknie pulę', 'Cykl ruszy od nowa'], 'Wtedy NullPointerException zakończy cykl i nikt się o tym nie dowie. Pomaga CompletableFuture albo schedule() od nowa.'),
    40: Q('D', 'Co wypisze:', ['koniec', 'zadanie', 'koniec zadanie', 'zadanie koniec'], 'Zadanie zaplanowane przed shutdown() wykona się, a awaitTermination() na nie czeka.', M('', 'var scheduler = Executors.newScheduledThreadPool(1);\nscheduler.schedule(() -> System.out.print("zadanie "), 30, TimeUnit.MILLISECONDS);\nscheduler.shutdown();\nscheduler.awaitTermination(5, TimeUnit.SECONDS);\nSystem.out.println("koniec");')),
    41: Q('C', 'Czym jest ScheduledFuture?', ['Pulą z jednym zadaniem', 'Godziną startu', 'Uchwytem do zadania, który zna też jego porę', 'Listą wszystkich uruchomień'], 'To Future z dodatkową metodą getDelay().'),
    42: Q('B', 'Co zrobi get() na cyklu, który działa bez błędów?', ['Zwróci null po pierwszym uruchomieniu', 'Będzie czekać, aż cykl się skończy', 'Zwróci liczbę uruchomień', 'Rzuci wyjątek od razu'], 'Cykl nie ma wyniku. get() wróci wyjątkiem, gdy ktoś go odwoła albo zadanie padnie.'),
    43: Q('A', 'Zbierasz logi i zapisujesz co sekundę całą paczkę. Co zyskujesz?', ['Mniej kosztownych zapisów', 'Pewność, że nic nie zginie', 'Większą dokładność czasu', 'Mniej pamięci'], 'Jeden zapis 500 linii jest dużo tańszy niż 500 zapisów. Przy nagłej awarii tracisz jednak ostatnią paczkę.'),
    44: Q('D', 'Program zapisuje logi paczkami co sekundę i właśnie się kończy. O czym pamiętać?', ['O zwiększeniu odstępu', 'O zmianie nazwy pliku', 'O drugim schedulerze', 'O zapisaniu ostatniej, niepełnej paczki'], 'Najpierw zatrzymaj cykl, a potem zapisz to, co zostało.'),
    45: Q('C', 'Co wypisze:', ['false', 'ups', 'true', 'nic, będzie czekać'], 'Wyjątek jest łapany w zadaniu, więc cykl dochodzi do piątego uruchomienia.', M('', 'CountDownLatch five = new CountDownLatch(5);\ntry (var scheduler = Executors.newScheduledThreadPool(1)) {\n    scheduler.scheduleAtFixedRate(() -> {\n        try {\n            five.countDown();\n            throw new IllegalStateException("ups");\n        } catch (RuntimeException e) {\n            // zwykle zapis do logu\n        }\n    }, 0, 5, TimeUnit.MILLISECONDS);\n    System.out.println(five.await(5, TimeUnit.SECONDS));\n}')),
    46: Q('B', 'Wspólny licznik zdarzeń: co sekundę raport i zerowanie. Jak nie zgubić zdarzeń?', ['get(), potem set(0)', 'getAndSet(0)', 'set(0), potem get()', 'Nowy AtomicInteger co sekundę bez volatile'], 'Między get() a set(0) ktoś może dodać zdarzenie, które zaraz zostanie wyzerowane.'),
    47: Q('A', 'Cykl używa zwykłej zmiennej (pola), której nie rusza nikt inny. Czy potrzebna jest ochrona?', ['Nie, następne uruchomienie widzi zmiany poprzedniego', 'Tak, bo uruchomienia nakładają się na siebie', 'Tak, bo wątek się zmienia', 'Nie, bo pola w puli są kopiowane'], 'Gdy jednak czyta ją też main, trzeba volatile albo innej ochrony.'),
    48: Q('D', 'Od czego zależy liczba wątków w tej puli?', ['Od liczby zaplanowanych zadań', 'Od długości odstępów', 'Od liczby rdzeni razy dwa', 'Od tego, ile zadań naprawdę działa naraz'], 'Sto zadań po 1 ms co minutę zmieści się na jednym wątku.'),
    49: Q('C', 'Zadanie co 5 s wywołuje obcy serwis bez limitu czasu. Serwis się zawiesza. Skutek?', ['Cykl pominie to uruchomienie', 'Drugi wątek uruchomi następne', 'Cykl stanie na tym uruchomieniu', 'Zadanie zostanie przerwane po 5 s'], 'Następne nie ruszy przed końcem poprzedniego. Ustaw limit w kliencie HTTP.'),
    50: Q('B', 'Jak najlepiej testować zadanie cykliczne?', ['Czekać w teście godzinę', 'Wywołać jego treść bezpośrednio, jak zwykłą metodę', 'Ustawić odstęp 0', 'Sprawdzać nazwę wątku'], 'Trzymaj treść w osobnej metodzie, np. refresh(). Test planowania to osobna, mała sprawa.'),
    51: Q('A', 'Kod potrzebuje „teraz”, by sprawdzić, czy sesja wygasła. Jak ułatwić test?', ['Przyjmować Clock w konstruktorze', 'Zmieniać zegar komputera', 'Dodać sleep(30 minut)', 'Usunąć sprawdzanie'], 'W teście podasz zegar z wybraną godziną i nic nie musi czekać.'),
    52: Q('D', 'Co wypisze:', ['ExecutionException', 'null', 'nic, będzie czekać', 'odwołane'], 'get() na odwołanym cyklu rzuca CancellationException.', M('', 'try (var scheduler = Executors.newScheduledThreadPool(1)) {\n    var job = scheduler.scheduleAtFixedRate(() -> { }, 0, 10, TimeUnit.MILLISECONDS);\n    job.cancel(false);\n    try {\n        job.get();\n    } catch (CancellationException e) {\n        System.out.println("odwołane");\n    }\n}')),
    53: Q('C', 'Czemu do mierzenia odstępów lepszy jest System.nanoTime() niż currentTimeMillis()?', ['Zajmuje mniej pamięci', 'Pokazuje datę', 'Nie skacze, gdy ktoś przestawi zegar', 'Działa tylko w puli'], 'Zegar systemu bywa poprawiany przez sieć. nanoTime() służy właśnie do odstępów.'),
    54: Q('B', 'Sesja wygasła, ale sprzątanie ruszy dopiero za minutę. Co powinno zwrócić get()?', ['Sesję, bo jeszcze jest w mapie', 'Brak sesji', 'Wyjątek o sprzątaniu', 'Sesję z nową datą'], 'Sprawdzaj datę także przy odczycie. Cykl ma tylko zwalniać pamięć.'),
    55: Q('A', 'Mapa sesji bez żadnego sprzątania. Co po miesiącu?', ['Zajmie coraz więcej pamięci', 'Java sama usunie stare wpisy', 'Mapa przestanie przyjmować wpisy', 'Nic'], 'Dopóki wpis jest w mapie, pamięć nie zostanie zwolniona.'),
    56: Q('D', 'schedule(task, 1500, SECONDS), a miało być półtorej sekundy. Ile poczekasz?', ['1,5 s', '15 s', '150 s', '25 minut'], '1500 s to 25 minut. Sprawdzaj jednostkę, bo kompilator tego nie zauważy.'),
    57: Q('C', 'TimeUnit.MILLISECONDS.toSeconds(1999) zwróci:', ['2', '1.999', '1', '0'], 'Reszta jest obcinana, a nie zaokrąglana. Gdy jest ważna, zostań przy milisekundach.'),
    58: Q('B', 'Co wypisze:', ['0', '2', '1', '3'], 'Oba zadania czekały na swoją porę, więc shutdownNow() oddaje je na liście.', M('', 'var scheduler = Executors.newScheduledThreadPool(1);\nscheduler.schedule(() -> { }, 1, TimeUnit.HOURS);\nscheduler.scheduleAtFixedRate(() -> { }, 1, 1, TimeUnit.HOURS);\nSystem.out.println(scheduler.shutdownNow().size());')),
    59: Q('A', 'Klasa odświeża dane własnym schedulerem. Jak ją zamykać?', ['Przez AutoCloseable i shutdown puli w close()', 'Nie trzeba, zadania skończą się same', 'Przez ustawienie pola na null', 'Przez System.exit(0) w klasie'], 'Bez tego każdy utworzony i porzucony obiekt zostawia działający wątek.'),
    60: Q('D', 'Obiekt jest już nikomu niepotrzebny, ale jego cykl działa. Czy zniknie z pamięci?', ['Tak, od razu', 'Tak, po następnym uruchomieniu', 'Tak, gdy skończy się main', 'Nie, trzyma go zaplanowane zadanie'], 'Lambda pamięta obiekt, a pula pamięta lambdę. Trzeba odwołać cykl.'),
    61: Q('C', 'Co robi @Scheduled(fixedDelay = 5000) w Springu?', ['Uruchamia raz po 5 s', 'Trzyma rytm co 5 s', 'Czeka 5 s po każdym zakończeniu', 'Daje zadaniu limit 5 s'], 'To ten sam pomysł co scheduleWithFixedDelay(). Jest też fixedRate i cron.'),
    62: Q('B', 'Dwa zadania @Scheduled w Springu, jedno trwa godzinę. Czemu drugie nie rusza?', ['Spring pozwala na jedno zadanie', 'Domyślna pula ma jeden wątek', 'Zadania muszą mieć tę samą porę', 'Drugie nadpisało pierwsze'], 'Zwiększysz ją ustawieniem spring.task.scheduling.pool.size.'),
    63: Q('A', 'Bezpiecznik po serii błędów przez 30 s nie pyta serwisu. Co to daje?', ['Szybką odpowiedź i spokój dla serwisu', 'Pewność, że serwis działa', 'Więcej udanych zapytań', 'Krótszy kod'], 'Bez tego każde żądanie czekałoby na limit, a wątki by się zapchały.'),
    64: Q('D', 'Dodajesz 5 zgód co sekundę, bez górnej granicy. Po nocy bez ruchu:', ['Nadal jest 5 zgód', 'Zgody przepadły', 'Program się zatrzyma', 'Rano przejdą tysiące zapytań naraz'], 'Ustal największą liczbę zebranych zgód, np. set(5) zamiast add(5).'),
    65: Q('C', 'Co wypisze:', ['działa', 'nic', 'zły odstęp', 'null'], 'Odstęp musi być większy od zera, inaczej jest IllegalArgumentException.', M('', 'var scheduler = Executors.newScheduledThreadPool(1);\ntry {\n    scheduler.scheduleAtFixedRate(() -> { }, 0, 0, TimeUnit.SECONDS);\n    System.out.println("działa");\n} catch (IllegalArgumentException e) {\n    System.out.println("zły odstęp");\n} finally {\n    scheduler.shutdownNow();\n}')),
    66: Q('B', 'Odstęp czytasz z pliku ustawień i jest tam 0. Co najlepiej zrobić przy starcie?', ['Przyjąć 1 ms', 'Zgłosić błąd z nazwą ustawienia', 'Pominąć cykl po cichu', 'Spróbować ponownie za godzinę'], 'Czytelny błąd na starcie kosztuje minutę. Brak odświeżania ktoś zauważy po tygodniu.'),
    67: Q('A', 'Timer i TimerTask to starszy sposób. Co w nim jest gorsze?', ['Wyjątek w jednym zadaniu kończy wszystkie', 'Nie umie opóźniać zadań', 'Działa tylko w oknach', 'Tworzy wątek na każde zadanie'], 'Ma jeden wątek, który przez wyjątek ginie. W nowym kodzie wybierz scheduler.'),
    68: Q('D', 'Zadanie w cyklu wrzuca długą pracę do zwykłej puli i od razu się kończy. Co zyskujesz?', ['Praca trwa krócej', 'Nie trzeba łapać wyjątków', 'Zadanie nie potrzebuje wątku', 'Zegar nie czeka na długą pracę'], 'Uważaj tylko, że teraz prace mogą się nakładać, bo pilnował tego cykl.'),
    69: Q('C', 'Odświeżanie danych trwa zwykle 2 s, raz trwało 90 s przy rytmie co 5 s. Jaka zmiana pomoże?', ['Rytm co 1 s', 'Więcej wątków', 'Stała przerwa zamiast rytmu', 'cancel(false) po każdym'], 'Po długim uruchomieniu rytm nadrabia zaległości. Więcej wątków nic nie da, bo cykl działa na jednym naraz.'),
    70: Q('B', 'Co warto zapisywać przy każdym uruchomieniu zadania?', ['Zawartość wszystkich pól', 'Czas trwania i wynik: udane czy błąd', 'Nazwę komputera programisty', 'Nic, to tylko tło'], 'Wtedy widać, że zadanie zwalnia albo przestało ruszać. Alarm „brak uruchomienia od godziny” jest bardzo przydatny.'),
    71: Q('A', 'Co wypisze:', ['1', '2', '0', '120'], 'Minęła już mikroskopijna chwila, więc zostało trochę mniej niż 2 h, a reszta jest obcinana.', M('', 'var scheduler = Executors.newScheduledThreadPool(1);\nvar future = scheduler.schedule(() -> { }, 2, TimeUnit.HOURS);\nSystem.out.println(future.getDelay(TimeUnit.HOURS));\nscheduler.shutdownNow();')),
    72: Q('D', 'Ujemne opóźnienie, np. schedule(task, -5, SECONDS). Co się stanie?', ['IllegalArgumentException', 'Zadanie nigdy nie ruszy', 'Zadanie ruszy za 5 s', 'Zadanie ruszy od razu'], 'Termin już minął. Przydaje się przy zaległych terminach czytanych z bazy.'),
    73: Q('C', 'Tysiące zadań „odwołaj po 30 s” są zwykle odwoływane po ułamku sekundy. Co może rosnąć?', ['Liczba wątków', 'Czas każdego zadania', 'Kolejka z odwołanymi zadaniami', 'Liczba pul'], 'Domyślnie odwołane leżą do swojej pory. Pomaga setRemoveOnCancelPolicy(true).'),
    74: Q('B', 'Kiedy lepszy jest harmonogram systemu (np. cron) niż scheduler w programie?', ['Dla pomiaru co 100 ms', 'Dla osobnego programu uruchamianego raz na dobę', 'Dla odwołania zadania po limicie', 'Dla odświeżania pola w pamięci'], 'Program nie musi wtedy działać całą dobę. Do danych w jego pamięci cron jednak nie sięgnie.'),
    75: Q('A', 'Usunięcie starych plików uruchomiło się przypadkiem dwa razy. Jak pisać takie zadania?', ['Tak, by powtórka nic nie psuła', 'Tak, by druga próba rzucała błąd', 'Tak, by działały tylko nocą', 'Bez logów'], 'Restarty i kilka serwerów sprawiają, że powtórka kiedyś się zdarzy.'),
    76: Q('D', 'Program nie działał o 3:00, gdy miał ruszyć raport. Co zrobi scheduler po starcie o 8:00?', ['Uruchomi zaległy raport', 'Wyśle ostrzeżenie', 'Cofnie zegar', 'Nic, nie wie o zaległości'], 'Zapisuj datę ostatniego raportu. Przy starcie sprawdzisz, czy trzeba coś nadrobić.'),
    77: Q('C', 'Co wypisze:', ['0', 'wyjątek', '1', '2'], 'Odwołane zadanie domyślnie zostaje w kolejce aż do swojej pory.', M('', 'var scheduler = new ScheduledThreadPoolExecutor(1);\nscheduler.schedule(() -> { }, 1, TimeUnit.HOURS).cancel(false);\nSystem.out.println(scheduler.getQueue().size());\nscheduler.shutdownNow();')),
    78: Q('B', 'execute(task) na puli z zegarem. Kiedy ruszy zadanie?', ['Po sekundzie', 'Jak najszybciej', 'Nigdy, trzeba schedule()', 'Razem z najbliższym cyklem'], 'To nadal ExecutorService. Zadanie traktuje się jak zaplanowane z opóźnieniem 0.'),
    79: Q('A', 'Po shutdown() wołasz schedule(). Co się stanie?', ['RejectedExecutionException', 'Zadanie poczeka w kolejce', 'Pula się otworzy', 'Zadanie ruszy od razu'], 'Tak samo jak w zwykłej puli. Zadanie, które samo planuje następne, musi to uwzględnić.'),
    80: Q('D', 'Która para dobrze łączy potrzebę z metodą?', ['Rytm: schedule()', 'Raz za chwilę: scheduleAtFixedRate()', 'Od razu: scheduleWithFixedDelay()', 'Przerwa po pracy: scheduleWithFixedDelay()'], 'Delay znaczy przerwa, a rate znaczy tempo. Raz za chwilę to schedule(), a od razu to execute().'),
    81: Q('C', 'Zadanie co 10 ms ustawia pole, main czyta je w pętli. Czego brakuje, gdy pole jest zwykłe?', ['Drugiego wątku w puli', 'Metody get()', 'volatile', 'try/catch w main'], 'Bez volatile main może długo widzieć starą wartość.'),
    82: Q('B', 'Recenzja: catch (Throwable t) { } w zadaniu cyklicznym. Co powiesz?', ['Dobrze, cykl nigdy nie padnie', 'Błąd znika bez śladu, zapisz go', 'Trzeba to usunąć w całości', 'catch nie działa w lambdzie'], 'Cykl działa, ale nikt nie wie, że od tygodnia nic nie robi. Zwykle wystarczy też łapać Exception.'),
    83: Q('A', 'Zadanie sprawdza co 5 ms, czy plik się pojawił. Co poprawić?', ['Pytać rzadziej lub użyć powiadomień o plikach', 'Pytać co 1 ms', 'Dodać wątki', 'Usunąć limit czasu'], 'Dwieście pytań na sekundę to zbędna praca. W Javie pliki obserwuje WatchService.'),
    84: Q('D', 'Co wypisze:', ['BA', 'B', 'A', 'AB'], 'Jedyny wątek jest zajęty przez A, więc B rusza dopiero po nim, choć miało wcześniejszą porę.', M('', 'StringBuffer text = new StringBuffer();\ntry (var scheduler = Executors.newScheduledThreadPool(1)) {\n    scheduler.schedule(() -> {\n        Thread.sleep(60);\n        return text.append("A");\n    }, 0, TimeUnit.MILLISECONDS);\n    scheduler.schedule(() -> text.append("B"), 10, TimeUnit.MILLISECONDS);\n}\nSystem.out.println(text);')),
    85: Q('C', 'Czy zmiana godziny w systemie przesunie zadanie zaplanowane za 10 minut?', ['Tak, o tyle samo', 'Tak, uruchomi je od razu', 'Nie, liczy się czas, który upłynął', 'Nie, bo pula sprawdza internet'], 'Pula nie patrzy na datę. Dlatego też sama nie zna pojęcia „o 3:00”.'),
    86: Q('B', 'O 22:00 chcesz znać czas do najbliższej 3:00. Ile to godzin w zwykłą noc?', ['19', '5', '3', '7'], 'Dwie godziny do północy i trzy po niej. Gdyby 3:00 dziś jeszcze nie minęła, termin byłby dzisiaj.'),
    87: Q('A', 'Jest dokładnie 3:00 i zadanie właśnie ruszyło. Na kiedy policzyć następny termin?', ['Na jutro', 'Na dziś, za 0 s', 'Na za tydzień', 'Na za godzinę'], 'Pomyłka daje odstęp 0 i zadanie kręci się bez końca. Sprawdź ten przypadek w teście.'),
    88: Q('D', 'Po co strażnik z limitem ma być w innej puli niż pilnowane zadanie?', ['Żeby miał wyższy priorytet', 'Żeby nie trzeba go było odwoływać', 'Bo pula przyjmuje jeden rodzaj zadań', 'Żeby miał wolny wątek, gdy zadanie utknie'], 'W jednowątkowej puli strażnik czekałby na koniec zadania, którego miał pilnować.'),
    89: Q('C', 'Zadanie ma się wykonać dokładnie 5 razy. Który sposób jest najprostszy do zrozumienia?', ['Cykl i liczenie z cancel() w main', 'Pięć pul', 'Zadanie, które planuje następne, dopóki zostało coś do zrobienia', 'sleep() i odwołanie po czasie'], 'Nie ma wyścigu z odwołaniem, więc szóste uruchomienie się nie trafi.'),
    90: Q('B', 'Co wypisze:', ['4', '1', '3', '2'], 'Mimo czterech wątków uruchomienia jednego cyklu nigdy się nie nakładają.', M('', 'AtomicInteger active = new AtomicInteger(), max = new AtomicInteger();\nCountDownLatch three = new CountDownLatch(3);\ntry (var scheduler = Executors.newScheduledThreadPool(4)) {\n    scheduler.scheduleAtFixedRate(() -> {\n        max.accumulateAndGet(active.incrementAndGet(), Math::max);\n        try {\n            Thread.sleep(20);\n        } catch (InterruptedException e) {\n            Thread.currentThread().interrupt();\n        }\n        active.decrementAndGet();\n        three.countDown();\n    }, 0, 1, TimeUnit.MILLISECONDS);\n    three.await();\n}\nSystem.out.println(max.get());')),
    91: Q('A', 'Zadanie co minutę wczytuje całą tabelę, choć zmienia się kilka wierszy. Co poprawić?', ['Pobierać tylko zmiany od ostatniego razu', 'Wczytywać co sekundę', 'Dodać drugi scheduler', 'Zamienić przerwę na rytm'], 'Potrzebna jest data ostatniej zmiany w wierszu. Zysk rośnie razem z tabelą.'),
    92: Q('D', 'Sprzątanie usuwa milion wierszy jednym poleceniem i blokuje tabelę. Jak lepiej?', ['Robić to w południe', 'Usuwać po jednym wierszu dziennie', 'Zwiększyć liczbę wątków do stu', 'Usuwać partiami, np. po 1000, z krótką przerwą'], 'Inni użytkownicy bazy wciskają się wtedy między partie.'),
    93: Q('C', 'Program ma działać wyłącznie dla zadań w tle, a main się skończył. Czy scheduler go utrzyma?', ['Nie, koniec main kończy program', 'Tylko przez minutę', 'Tak, dopóki pula jest otwarta', 'Tylko z dwoma wątkami'], 'Wątki puli domyślnie nie pozwalają programowi się skończyć.'),
    94: Q('B', 'Kiedy cykl w programie jest zbędny?', ['Gdy dane starzeją się same', 'Gdy ktoś i tak powiadamia o zmianie', 'Gdy trzeba sprzątać sesje', 'Gdy mierzysz pamięć'], 'Reakcja na zdarzenie jest szybsza i tańsza niż pytanie co chwilę.'),
    95: Q('A', 'Które zadanie wymaga dwóch wątków w puli z zegarem?', ['Długi raport obok częstego pomiaru', 'Dwa krótkie zadania co godzinę', 'Jedno zadanie co sekundę', 'Dziesięć przypomnień po 1 ms'], 'Krótkie zadania grzecznie ustawią się na jednym wątku.'),
    96: Q('D', 'Rytm co 1 s, komputer spał godzinę. Czego się spodziewać po wybudzeniu?', ['Na pewno niczego', 'Zamknięcia puli', 'Zmiany odstępu na godzinę', 'Możliwej serii zaległych uruchomień'], 'Zależy to od systemu i jego zegara. Zadanie z przerwą zamiast rytmu ruszy najwyżej raz.'),
    97: Q('C', 'Gdzie trzymać długość odstępu?', ['W kilku miejscach kodu', 'W nazwie wątku', 'W ustawieniach, z jednostką w nazwie', 'W komentarzu'], 'refresh-interval-seconds = 60 nie pozostawia wątpliwości. Samo „60” już tak.'),
    98: Q('B', 'Ktoś dał cykl w konstruktorze klasy, a testy tworzą ją 500 razy. Skutek?', ['Testy będą szybsze', 'Setki działających wątków', 'Jeden wspólny cykl', 'Błąd kompilacji'], 'Uruchamiaj cykl osobną metodą start() albo zamykaj obiekt po każdym teście.'),
    99: Q('A', 'Zadanie trwa zawsze dłużej niż rytm. O czym to świadczy?', ['Odstęp jest za krótki albo zadanie za wolne', 'Pula ma błąd', 'Trzeba dodać wątki do puli', 'Trzeba usunąć try/catch'], 'Rytm staje się wtedy pracą bez przerwy. Dodatkowe wątki nie pomogą jednemu cyklowi.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Rytm i przerwa znaczą to samo', 'Cykl po błędzie sam wraca do pracy', 'Każde zadanie potrzebuje osobnej puli', 'Wybierz rytm lub przerwę, łap błędy, zamknij pulę'], 'Najwięcej kłopotów sprawia drugi punkt: nieobsłużony wyjątek kończy cykl po cichu.'),
  },
  grafiki: [
    { plik: 'q-odstep', pytania: [3, 4, 14, 15, 80], svg: ['warstwy', { title: 'Zadanie trwa 30 ms, podajesz 50 ms',
      alt: 'Rytm: starty 0, 50, 100. Przerwa: starty 0, 80, 160.',
      rows: [{ name: 'rytm', desc: 'starty: 0, 50, 100, 150 ms', tag: 'co 50 ms', tone: 'host' }, { name: 'przerwa', desc: 'starty: 0, 80, 160, 240 ms', tag: '30 + 50 ms', tone: 'ok' }], note: 'Rytm nie patrzy na czas pracy, dopóki praca się w nim mieści.' }] },
    { plik: 'q-zaleglosci', pytania: [5, 24, 69, 96, 99], svg: ['warstwy', { title: 'Pierwsze uruchomienie zacięło się na 100 ms',
      alt: 'Odstęp 20 ms: rytm uruchamia zaległe jedno po drugim, przerwa rusza raz po 20 ms.',
      rows: [{ name: 'rytm co 20 ms', desc: 'pięć zaległych startów zaraz jeden po drugim', tag: 'nadrabia', tone: 'no' }, { name: 'przerwa 20 ms', desc: 'jeden start 20 ms po końcu', tag: 'spokojnie', tone: 'ok' }], note: 'W obu przypadkach uruchomienia jednego cyklu się nie nakładają.' }] },
    { plik: 'q-zamykanie', pytania: [33, 34, 35, 40, 58], svg: ['warstwy', { title: 'Co zostaje po zamknięciu?',
      alt: 'shutdown: cykle znikają, jednorazowe czekają. shutdownNow: wszystko znika.',
      rows: [{ name: 'shutdown(): cykl', desc: 'następnych uruchomień nie będzie', tag: 'koniec', tone: 'no' }, { name: 'shutdown(): schedule', desc: 'zadanie poczeka na swoją porę i ruszy', tag: 'wykona się', tone: 'ok' }, { name: 'shutdownNow()', desc: 'nic z czekających nie ruszy', tag: 'koniec', tone: 'no' }], note: 'close() działa jak shutdown() i czeka, czasem bardzo długo.' }] },
    { plik: 'q-ponawianie', pytania: [36, 38], svg: ['przeplyw', { title: 'Ponawianie coraz rzadziej',
      alt: 'Próba 1, po 1 s próba 2, po 2 s próba 3, po 4 s próba 4.',
      steps: [{ code: 'próba 1', lines: ['nieudana,', 'czekaj 1 s'], tone: 'no' }, { code: 'próba 2', lines: ['nieudana,', 'czekaj 2 s'], tone: 'no' }, { code: 'próba 3', lines: ['nieudana,', 'czekaj 4 s'], tone: 'no' }, { code: 'próba 4', lines: ['połączono'], tone: 'ok' }],
      note: 'W czasie przerw wątek jest wolny, bo następnej próby pilnuje zegar.' }] },
    { plik: 'q-jedenwatek', pytania: [23, 84, 88, 95], svg: ['warstwy', { title: 'Raport trwa 200 ms, pomiar co 20 ms',
      alt: 'Jeden wątek: pomiar czeka. Dwa wątki: pomiar działa na bieżąco.',
      rows: [{ name: 'jeden wątek', desc: 'raport zajmuje go, pomiary czekają', tag: '0 pomiarów', tone: 'no' }, { name: 'dwa wątki', desc: 'pomiary idą na drugim', tag: 'około 10', tone: 'ok' }], note: 'Pula z zegarem nie doda wątku sama.' }] },
  ],
};
