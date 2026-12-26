// 05/21 ExecutorService
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = '') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', EX = C + 'Executors', ES = C + 'ExecutorService', FU = C + 'Future', EE = C + 'ExecutionException', TU = C + 'TimeUnit', CDL = C + 'CountDownLatch', AI = C + 'atomic.AtomicInteger', LA = C + 'atomic.LongAdder', RE = C + 'RejectedExecutionException', TPE = C + 'ThreadPoolExecutor', ABQ = C + 'ArrayBlockingQueue';
const P = [EX, ES];
const S = `static void sleep(long millis) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

`;
const CLOSE = `// true, jeśli wszystkie zadania skończyły się w limicie
static boolean closeWithin(ExecutorService pool, long millis) {
    pool.shutdown();
    try {
        if (pool.awaitTermination(millis, TimeUnit.MILLISECONDS)) return true;
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    pool.shutdownNow(); // prosi zadania o przerwanie
    return false;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Do tej pory każde zadanie dostawało własny wątek. Przy tysiącach zadań to kosztowne i trudne do opanowania. Zobaczysz pulę: kilka wątków, które biorą zadania z kolejki, jedno po drugim.' },
    { naglowek: 'Czym jest ExecutorService', nowyNaglowek: 'Pula wątków', tekst: '`ExecutorService` przyjmuje zadania, a sam decyduje, który wątek je wykona. Gdy wszystkie są zajęte, zadanie czeka w kolejce. Wątek po skończonej pracy nie znika, tylko bierze następne.' },
    { naglowek: 'ExecutorService jako zespół kucharzy zamiast zatrudniania na jedno danie', nowyNaglowek: 'Kuchnia w restauracji', tekst: 'Nikt nie zatrudnia nowego kucharza do każdego dania. Jest trzech stałych, a zamówienia wiszą na tablicy. Kto skończy, bierze następne. Na koniec dnia kuchnia przestaje przyjmować zamówienia i kończy te, które już wiszą.' },
    { naglowek: 'Dlaczego ręczne tworzenie wątków nie skaluje się', nowyNaglowek: 'Droga zadania', tekst: 'Wrzucasz zadanie, a pula zajmuje się resztą. Główny wątek od razu idzie dalej:', kod: `ExecutorService pool = Executors.newFixedThreadPool(3);
pool.execute(() -> sendEmail("ala@example.com"));
System.out.println("dalej"); // nie czekamy na wysłanie`, grafika: { plik: 'co', svg: ['przeplyw', { title: 'Pula z trzema wątkami',
      alt: 'execute, kolejka, wolny wątek, zadanie, wątek bierze następne.',
      steps: [{ code: 'execute()', lines: ['wrzucasz', 'zadanie'], tone: 'net' }, { code: 'kolejka', lines: ['czeka, gdy', 'wszyscy zajęci'], tone: 'host' }, { code: 'wolny wątek', lines: ['bierze', 'i wykonuje'], tone: 'vio' }, { code: 'następne', lines: ['ten sam wątek,', 'nowe zadanie'], tone: 'ok' }],
      note: 'Tysiąc zadań, ale wątków nadal tylko trzy.' }] } },
    { naglowek: 'Rodzaje puli wątków z Executors', nowyNaglowek: 'Rodzaje pul', tekst: 'Najczęściej wybierzesz pierwszą. `newCachedThreadPool()` nie ma górnego limitu, więc nagły ruch może utworzyć tysiące wątków:', kod: `Executors.newFixedThreadPool(4);      // stale 4 wątki
Executors.newSingleThreadExecutor();  // jeden: po kolei
Executors.newCachedThreadPool();      // tyle, ile trzeba
Executors.newVirtualThreadPerTaskExecutor(); // lekki wątek na zadanie` },
    { naglowek: 'execute() vs submit() — z wynikiem czy bez', nowyNaglowek: 'Praktyka: execute() czy submit()?', tekst: '`execute()` uruchamia i nic nie oddaje. `submit()` oddaje `Future`, czyli uchwyt do zadania. Uważaj na wyjątki: po `submit()` zobaczysz je **dopiero po `get()`**. Bez niego błąd przepada po cichu.', kod: `Future<?> report = pool.submit(() -> buildReport());

try {
    report.get(); // czeka na koniec
} catch (ExecutionException e) {
    System.out.println("Błąd: " + e.getCause());
}`, grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Zadanie rzuciło wyjątek. Co zobaczysz?',
      alt: 'execute: ślad błędu na konsoli. submit bez get: nic. submit z get: ExecutionException.',
      rows: [{ name: 'execute()', desc: 'ślad błędu trafia na konsolę', tag: 'widać', tone: 'net' }, { name: 'submit() bez get()', desc: 'wyjątek leży w Future i nikt go nie czyta', tag: 'cisza', tone: 'no' }, { name: 'submit() i get()', desc: 'ExecutionException, a przyczyna w getCause()', tag: 'obsłużysz', tone: 'ok' }], note: 'Pula po błędzie działa dalej i bierze następne zadania.' }] } },
    { naglowek: 'Jak poprawnie użyć i zamknąć ExecutorService', nowyNaglowek: 'Zamykanie puli', tekst: 'Od Javy 19 najprościej użyć `try`. Na końcu bloku pula przestaje przyjmować zadania i czeka na te, które już ma:', kod: `try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (String file : files) {
        pool.execute(() -> process(file));
    }
} // tu czekamy na wszystkie
System.out.println("gotowe");` },
    { naglowek: 'shutdown() vs shutdownNow()', nowyNaglowek: 'Zamykanie z limitem czasu', tekst: '`shutdown()` nie przyjmuje nowych zadań i **nie czeka**. `shutdownNow()` prosi zadania o przerwanie i oddaje listę tych, które nie ruszyły. Zadanie musi reagować na przerwanie, inaczej będzie trwać.', kod: `pool.shutdown();
if (!pool.awaitTermination(5, TimeUnit.SECONDS)) {
    pool.shutdownNow();
}` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Serwer: każde żądanie to zadanie dla puli.\n- Przetwarzanie wielu plików naraz.\n- Zapytania do kilku serwisów w tym samym czasie.\n- Wysyłka wiadomości w tle.' },
    { naglowek: 'Pułapka: zapomniany shutdown() blokuje zakończenie JVM', nowyNaglowek: 'Pułapki', tekst: '- Niezamknięta pula: `main` się skończył, a program działa dalej.\n- `submit()` bez `get()`: błędy znikają.\n- Nowa pula w każdym wywołaniu metody: wątków przybywa bez końca.\n- Zadanie czeka na inne zadanie z tej samej puli: wszystkie wątki mogą stanąć.\n- Kolejka `newFixedThreadPool()` nie ma limitu: może zapełnić pamięć.' },
    { naglowek: 'Brak shutdown() — JVM nigdy się nie kończy', nowyNaglowek: 'Źle: pula bez zamknięcia', tekst: 'Wątki puli czekają na następne zadania i nie pozwalają programowi się skończyć:', kod: `ExecutorService pool = Executors.newFixedThreadPool(4);
pool.execute(() -> System.out.println("gotowe"));
// main się kończy, program nie` },
    { naglowek: 'Naprawa: wzorcowe, bezpieczne zamykanie puli', nowyNaglowek: 'Dobrze: jedna pula, zamknięta raz', tekst: 'W większej klasie pula jest polem. Tworzysz ją raz i zamykasz razem z całą klasą:', kod: `class MailService implements AutoCloseable {
    private final ExecutorService pool =
            Executors.newFixedThreadPool(4);

    void send(String to) {
        pool.execute(() -> deliver(to));
    }

    @Override
    public void close() {
        pool.close();
    }
}` },
    { naglowek: 'Katalog metod: ExecutorService i Executors', nowyNaglowek: 'Metody, które warto znać', tekst: 'Kilka zadań naraz (`invokeAll`, `invokeAny`) poznasz w następnej lekcji:', kod: `pool.execute(task)            uruchom, bez wyniku
pool.submit(task)             uruchom, oddaj Future
future.get()                  czekaj na koniec
future.get(1, SECONDS)        czekaj najwyżej sekundę
future.cancel(true)           odwołaj, przerwij

pool.shutdown()               nie przyjmuj nowych
pool.awaitTermination(5, SECONDS)  czekaj: true/false
pool.shutdownNow()            przerwij, oddaj czekające
pool.close()                  shutdown() i czekanie do końca
pool.isShutdown()             czy zamknięta na nowe
pool.isTerminated()           czy wszystko skończone` },
    { naglowek: 'Kiedy używać ExecutorService, a kiedy surowego Thread', nowyNaglowek: 'Ile wątków?', tekst: 'Zależy od zadań:\n\n- **Liczą:** tyle, ile rdzeni, czyli `Runtime.getRuntime().availableProcessors()`.\n- **Czekają** (sieć, baza, pliki): więcej niż rdzeni albo wątki wirtualne.\n\nLimit po drugiej stronie też się liczy: baza na 20 połączeń nie skorzysta z 200 wątków. Własny `Thread` twórz tylko dla jednego, długo żyjącego zadania.' },
    { naglowek: 'Podsumowanie', tekst: 'Pula wykonuje wiele zadań kilkoma wątkami. `execute()` nic nie oddaje, a po `submit()` wywołaj `get()`, żeby zobaczyć błąd. Pulę twórz raz i zawsze zamykaj, najprościej przez `try (…)`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Pula 3 wątków wykonuje 10 zadań. Wypisz numer zadania i nazwę wątku, a na końcu liczbę różnych wątków.', hint: 'Nazwy zbieraj w ConcurrentHashMap.newKeySet(). Pulę zamknij przez try (…).', solution: imp(...P, 'util.Set', C + 'ConcurrentHashMap') + main(`Set<String> names = ConcurrentHashMap.newKeySet();
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    for (int i = 1; i <= 10; i++) {
        int number = i;
        pool.execute(() -> {
            String name = Thread.currentThread().getName(); // np. pool-1-thread-2
            names.add(name);
            System.out.println("zadanie " + number + " na " + name);
        });
    }
} // czeka na wszystkie
System.out.println("różnych wątków: " + names.size()); // najwyżej 3`) },
    2: { prompt: 'Pula z jednym wątkiem wykonuje 5 zadań. Sprawdź, że idą w kolejności zgłoszenia i na tym samym wątku. Czemu zwykła ArrayList tu wystarcza?', hint: 'Do listy pisze tylko jeden wątek, a main czyta ją po zamknięciu puli.', solution: imp(...P, 'util.ArrayList', 'util.HashSet', 'util.List', 'util.Set') + main(`List<Integer> order = new ArrayList<>();
Set<String> names = new HashSet<>();
try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
    for (int i = 1; i <= 5; i++) {
        int number = i;
        pool.execute(() -> {
            order.add(number); // zawsze ten sam wątek
            names.add(Thread.currentThread().getName());
        });
    }
}
System.out.println(order); // [1, 2, 3, 4, 5]
System.out.println("wątków " + names.size()); // 1`) },
    3: { prompt: 'Wrzuć do newCachedThreadPool() 5 zadań po 50 ms naraz, a po ich końcu jeszcze 5. Ile wątków powstało? Porównaj z 500 zadaniami naraz.', hint: 'Rzutuj na ThreadPoolExecutor i użyj getLargestPoolSize().', solution: imp(...P, TPE) + S + `static int threadsFor(int batches, int tasks) {
    try (ExecutorService pool = Executors.newCachedThreadPool()) {
        for (int batch = 0; batch < batches; batch++) {
            for (int i = 0; i < tasks; i++) pool.execute(() -> sleep(50));
            sleep(150); // paczka zdążyła się skończyć
        }
        return ((ThreadPoolExecutor) pool).getLargestPoolSize();
    }
}

` + main(`System.out.println("wątków przy 2 razy po 5: " + threadsFor(2, 5)); // 5, druga paczka użyła tych samych
System.out.println("wątków przy 500 naraz: " + threadsFor(1, 500)); // zwykle prawie 500, nie ma limitu`) },
    4: { prompt: 'Wrzuć do puli zadanie, które rzuca wyjątek: raz przez submit() bez get(), raz z get(). Pokaż, że w pierwszym przypadku nic nie widać, a pula dalej działa.', hint: 'Prawdziwy wyjątek jest w getCause() wyjątku ExecutionException.', solution: imp(...P, FU, EE) + `static void broken() {
    throw new IllegalStateException("brak pliku");
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    pool.submit(() -> broken()); // cisza, błąd został w Future
    Future<?> future = pool.submit(() -> broken());
    try {
        future.get();
    } catch (ExecutionException e) {
        System.out.println("przyczyna: " + e.getCause().getMessage()); // brak pliku
    }
    Future<?> good = pool.submit(() -> System.out.println("pula działa dalej"));
    System.out.println("wynik Runnable: " + good.get()); // null
    System.out.println("skończone: " + good.isDone());   // true
}`, 'Exception') },
    5: { prompt: 'Pula z jednym wątkiem dostaje 3 zadania po 30 ms, a zaraz potem shutdown(). Pokaż, że shutdown() wraca od razu, zadania się skończą, a czwarte zostanie odrzucone.', hint: 'Zmierz czas samego shutdown(). Odrzucenie to RejectedExecutionException.', solution: imp(...P, TU, AI, RE) + S + main(`ExecutorService pool = Executors.newFixedThreadPool(1);
AtomicInteger done = new AtomicInteger();
for (int i = 0; i < 3; i++) {
    pool.execute(() -> {
        sleep(30);
        done.incrementAndGet();
    });
}
pool.shutdown(); // nie czeka
System.out.println("zaraz po shutdown() gotowe: " + done.get()); // zwykle 0
try {
    pool.execute(() -> System.out.println("nigdy"));
} catch (RejectedExecutionException e) {
    System.out.println("czwarte odrzucone");
}
System.out.println("koniec w limicie: " + pool.awaitTermination(2, TimeUnit.SECONDS)); // true
System.out.println("gotowe: " + done.get()); // 3`, 'InterruptedException') },
    6: { prompt: 'Jeden wątek, długie zadanie i dwa czekające. Wywołaj shutdownNow(). Wypisz, ile zadań nie ruszyło, i sprawdź, że długie zareagowało na przerwanie.', hint: 'Poczekaj na CountDownLatch, aż długie zadanie naprawdę ruszy.', solution: imp(...P, TU, CDL, 'util.List') + main(`ExecutorService pool = Executors.newFixedThreadPool(1);
CountDownLatch started = new CountDownLatch(1);
pool.execute(() -> {
    started.countDown();
    try {
        Thread.sleep(10_000);
        System.out.println("nigdy");
    } catch (InterruptedException e) {
        System.out.println("przerwane, sprzątam"); // zadanie samo musi się zakończyć
    }
});
pool.execute(() -> System.out.println("nigdy"));
pool.execute(() -> System.out.println("nigdy"));
started.await();
List<Runnable> waiting = pool.shutdownNow();
System.out.println("nie ruszyło: " + waiting.size()); // 2
System.out.println("koniec: " + pool.awaitTermination(2, TimeUnit.SECONDS)); // true`, 'InterruptedException') },
    7: { prompt: 'Zrób klasę MailService z pulą w polu: send() wrzuca zadanie, close() zamyka pulę. Użyj jej w try (…) i sprawdź, że wszystkie wiadomości wyszły.', hint: 'Klasa implementuje AutoCloseable. Pula powstaje raz, w polu final.', solution: imp(...P, 'util.Queue', C + 'ConcurrentLinkedQueue') + S + `static class MailService implements AutoCloseable {
    private final ExecutorService pool = Executors.newFixedThreadPool(2);
    final Queue<String> sent = new ConcurrentLinkedQueue<>();

    void send(String to) {
        pool.execute(() -> {
            sleep(10); // wysyłanie
            sent.add(to);
        });
    }

    @Override
    public void close() {
        pool.close(); // nie przyjmuje nowych i czeka na resztę
    }
}

` + main(`MailService mail = new MailService();
try (mail) {
    for (int i = 1; i <= 6; i++) mail.send("klient" + i);
    System.out.println("main nie czeka, wysłano " + mail.sent.size()); // zwykle 0
}
System.out.println("po zamknięciu " + mail.sent.size()); // 6`) },
    8: { prompt: '100 zadań zwiększa AtomicInteger w puli 4 wątków. Wypisz licznik zaraz po wrzuceniu i po zamknięciu. Czemu pierwszy wynik bywa za mały?', hint: 'execute() tylko zgłasza zadanie. Zamknięcie puli czeka na koniec.', solution: imp(...P, AI) + main(`AtomicInteger counter = new AtomicInteger();
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 100; i++) pool.execute(() -> counter.incrementAndGet());
    System.out.println("zaraz po wrzuceniu " + counter.get()); // od 0 do 100, zależy od szczęścia
}
System.out.println("po zamknięciu " + counter.get()); // 100`) },
    9: { prompt: 'Wypisz isShutdown() i isTerminated() w trzech chwilach: na początku, po shutdown() z trwającym zadaniem i po jego końcu.', hint: 'Zadanie trzymaj na CountDownLatch, żeby na pewno jeszcze trwało.', solution: imp(...P, TU, CDL) + `static void show(String when, ExecutorService pool) {
    System.out.println(when + ": zamknięta " + pool.isShutdown() + ", skończona " + pool.isTerminated());
}

` + main(`ExecutorService pool = Executors.newFixedThreadPool(1);
CountDownLatch finish = new CountDownLatch(1);
pool.submit(() -> {
    finish.await();
    return null; // dzięki temu zadanie może rzucać InterruptedException
});
show("na początku", pool);   // false, false
pool.shutdown();
show("po shutdown()", pool); // true, false
finish.countDown();
pool.awaitTermination(2, TimeUnit.SECONDS);
show("po zadaniu", pool);    // true, true`, 'InterruptedException') },
    10: { prompt: 'Napisz offer(pool, zadanie), które zwraca false zamiast wyjątku, gdy pula jest zamknięta. Czemu samo sprawdzenie isShutdown() przed execute() nie wystarczy?', hint: 'Ktoś może zamknąć pulę między sprawdzeniem a zgłoszeniem.', solution: imp(...P, RE) + `static boolean offer(ExecutorService pool, Runnable task) {
    try {
        pool.execute(task);
        return true;
    } catch (RejectedExecutionException e) {
        return false; // pewna odpowiedź, bez luki między sprawdzeniem a zgłoszeniem
    }
}

` + main(`ExecutorService pool = Executors.newFixedThreadPool(1);
System.out.println(offer(pool, () -> { })); // true
pool.close();
System.out.println(offer(pool, () -> { })); // false`) },
    11: { prompt: 'Sześć zadań po 50 ms (samo czekanie). Zmierz czas dla puli 1, 2, 3 i 6 wątków. Najpierw policz oczekiwane wyniki na kartce.', hint: 'Liczba tur to 6 podzielone przez liczbę wątków, zaokrąglone w górę.', solution: imp(...P) + S + `static long time(int threads) {
    long start = System.nanoTime();
    try (ExecutorService pool = Executors.newFixedThreadPool(threads)) {
        for (int i = 0; i < 6; i++) pool.execute(() -> sleep(50));
    }
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`for (int threads : new int[]{1, 2, 3, 6}) {
    int rounds = (6 + threads - 1) / threads; // dzielenie w górę
    System.out.println("wątków " + threads + ": oczekiwane " + rounds * 50 + " ms, zmierzone " + time(threads) + " ms");
}`) },
    12: { prompt: 'Sprawdź licznikiem, że pula 3 wątków nigdy nie wykonuje więcej niż 3 z 12 zadań naraz. Policz też, ile zadań czekało w kolejce zaraz po wrzuceniu.', hint: 'ThreadPoolExecutor ma getQueue().size().', solution: imp(...P, TPE, AI) + S + main(`AtomicInteger active = new AtomicInteger(), max = new AtomicInteger();
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    for (int i = 0; i < 12; i++) {
        pool.execute(() -> {
            max.accumulateAndGet(active.incrementAndGet(), Math::max);
            sleep(20);
            active.decrementAndGet();
        });
    }
    System.out.println("w kolejce " + ((ThreadPoolExecutor) pool).getQueue().size()); // zwykle 9
}
System.out.println("najwięcej naraz " + max.get()); // 3`) },
    13: { prompt: 'Wrzuć 5 zadań o różnym czasie przez submit() i zbierz Future na listę. Odbieraj je po kolei i wypisz, po ilu ms każde get() wróciło. Czemu drugie wraca od razu?', hint: 'Pierwsze zadanie trwa najdłużej. Pozostałe kończą się w tym czasie.', solution: imp(...P, FU, 'util.ArrayList', 'util.List') + S + main(`int[] millis = {100, 20, 40, 10, 30};
List<Future<?>> futures = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(5)) {
    long start = System.nanoTime();
    for (int time : millis) futures.add(pool.submit(() -> sleep(time)));
    for (int i = 0; i < futures.size(); i++) {
        futures.get(i).get();
        System.out.println("zadanie " + (i + 1) + " odebrane po " + (System.nanoTime() - start) / 1_000_000 + " ms");
    }
}
// Wszystkie po około 100 ms: odbieramy w kolejności listy, a nie zakończenia.`, 'Exception') },
    14: { prompt: 'Wyjątek pojawia się podczas przygotowania zadań, zanim wszystkie trafią do puli. Pokaż, że try (…) i tak zamknie pulę, a wrzucone zadania się skończą.', hint: 'Zapamiętaj pulę w zmiennej przed blokiem try, żeby sprawdzić isTerminated().', solution: imp(...P, AI) + S + main(`ExecutorService pool = Executors.newFixedThreadPool(2);
AtomicInteger done = new AtomicInteger();
String[] data = {"10", "20", "abc", "40"};
try (pool) {
    for (String text : data) {
        int millis = Integer.parseInt(text); // przy "abc" wyjątek w main
        pool.execute(() -> {
            sleep(millis);
            done.incrementAndGet();
        });
    }
} catch (NumberFormatException e) {
    System.out.println("złe dane, wykonano " + done.get()); // 2, zamknięcie było przed catch
}
System.out.println("pula skończona: " + pool.isTerminated()); // true`) },
    15: { prompt: 'Dziesięć raportów, z których 2, 5 i 8 kończą się wyjątkiem. Zbierz Future i na końcu wypisz liczbę udanych oraz listę błędów z numerem raportu.', hint: 'Kolejność na liście Future odpowiada numerom. getCause().getMessage() da treść błędu.', solution: imp(...P, FU, EE, 'util.ArrayList', 'util.List') + `static void build(int number) {
    if (number % 3 == 2) throw new IllegalStateException("brak danych");
}

` + main(`List<Future<?>> futures = new ArrayList<>();
int ok = 0;
List<String> errors = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    for (int i = 0; i < 10; i++) {
        int number = i;
        futures.add(pool.submit(() -> build(number)));
    }
    for (int i = 0; i < futures.size(); i++) {
        try {
            futures.get(i).get();
            ok++;
        } catch (ExecutionException e) {
            errors.add(i + ": " + e.getCause().getMessage());
        }
    }
}
System.out.println("udane " + ok); // 7
System.out.println("błędy " + errors); // [2: brak danych, 5: brak danych, 8: brak danych]`, 'InterruptedException') },
    16: { prompt: 'Policz liczby pierwsze do 2 000 000 w jednym wątku i w puli tylu wątków, ile jest rdzeni. Podziel zakres na 100 części. Porównaj czasy i wyniki.', hint: 'Małe części wyrównują pracę: większe liczby sprawdza się dłużej. Wynik każdej części dodaj do LongAdder.', solution: imp(...P, LA) + `static boolean isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; (long) i * i <= n; i++) if (n % i == 0) return false;
    return true;
}

static int count(int from, int to) {
    int count = 0;
    for (int n = from; n < to; n++) if (isPrime(n)) count++;
    return count;
}

` + main(`int max = 2_000_000, parts = 100, size = max / parts;
long start = System.nanoTime();
int expected = count(0, max);
System.out.println("jeden wątek " + (System.nanoTime() - start) / 1_000_000 + " ms");

int cores = Runtime.getRuntime().availableProcessors();
LongAdder total = new LongAdder();
start = System.nanoTime();
try (ExecutorService pool = Executors.newFixedThreadPool(cores)) {
    for (int part = 0; part < parts; part++) {
        int from = part * size;
        pool.execute(() -> total.add(count(from, from + size)));
    }
}
System.out.println("wątków " + cores + ": " + (System.nanoTime() - start) / 1_000_000 + " ms"); // kilka razy szybciej
System.out.println(total.sum() + " " + (total.sum() == expected)); // 148933 true`) },
    17: { prompt: 'Podziel listę 14 słów na paczki po 4 i przetwórz każdą jako osobne zadanie (wielkie litery). Wynik ma być w kolejności wejścia. Uważaj na ostatnią, krótszą paczkę.', hint: 'subList(from, Math.min(from + 4, size)). Wynik zapisuj do tablicy pod tym samym indeksem.', solution: imp(...P, 'util.ArrayList', 'util.Arrays', 'util.List') + main(`List<String> words = new ArrayList<>();
for (int i = 1; i <= 14; i++) words.add("słowo" + i);
String[] result = new String[words.size()];
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    for (int from = 0; from < words.size(); from += 4) {
        int first = from, last = Math.min(from + 4, words.size());
        pool.execute(() -> {
            for (int i = first; i < last; i++) result[i] = words.get(i).toUpperCase(); // każdy ma swoje miejsca
        });
    }
}
System.out.println(Arrays.toString(result)); // [SŁOWO1, SŁOWO2, ..., SŁOWO14]`) },
    18: { prompt: 'Zadanie wrzuca podzadanie do tej samej puli i na nie czeka. Pokaż, że przy jednym wątku nigdy się nie doczeka (limit 200 ms). Napraw to osobną pulą dla podzadań.', hint: 'get(200, MILLISECONDS) rzuca TimeoutException. Jedyny wątek czeka, więc nie ma kto wykonać podzadania.', solution: imp(...P, FU, TU, C + 'TimeoutException') + `static String outer(ExecutorService forInner) throws Exception {
    Future<String> inner = forInner.submit(() -> "wynik");
    try {
        return "jest " + inner.get(200, TimeUnit.MILLISECONDS);
    } catch (TimeoutException e) {
        inner.cancel(true);
        return "nie doczekało się";
    }
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1);
     ExecutorService innerPool = Executors.newFixedThreadPool(1)) {
    System.out.println("ta sama pula: " + pool.submit(() -> outer(pool)).get());      // nie doczekało się
    System.out.println("osobna pula: " + pool.submit(() -> outer(innerPool)).get()); // jest wynik
}`, 'Exception') },
    19: { prompt: 'Napisz closeWithin(pool, ms): shutdown(), czekanie, w razie potrzeby shutdownNow(). Zwróć, czy pula zdążyła. Sprawdź krótkie i bardzo długie zadanie.', hint: 'Gdy czekanie zostanie przerwane, odtwórz flagę przez interrupt() i też wywołaj shutdownNow().', solution: imp(...P, TU) + S + CLOSE + main(`ExecutorService quick = Executors.newFixedThreadPool(2);
quick.execute(() -> sleep(10));
System.out.println("krótkie: " + closeWithin(quick, 1000)); // true

ExecutorService slow = Executors.newFixedThreadPool(2);
slow.execute(() -> sleep(60_000)); // reaguje na przerwanie
System.out.println("długie: " + closeWithin(slow, 100)); // false
sleep(100);
System.out.println("po przerwaniu skończona: " + slow.isTerminated()); // true
// Samo close() czekałoby na długie zadanie całą minutę.`) },
    20: { prompt: 'Zadanie udaje się dopiero za trzecim razem. Napisz runWithRetry(pool, zadanie, próby): ponawiaj po błędzie z coraz dłuższą przerwą, a po ostatniej próbie przekaż przyczynę dalej.', hint: 'Przerwy: 10, 20, 40 ms. Sprawdź też przypadek, gdy prób jest za mało.', solution: imp(...P, EE, AI) + `static int runWithRetry(ExecutorService pool, Runnable task, int maxTries) throws InterruptedException {
    long pause = 10;
    for (int attempt = 1; ; attempt++) {
        try {
            pool.submit(task).get();
            return attempt;
        } catch (ExecutionException e) {
            System.out.println("próba " + attempt + ": " + e.getCause().getMessage());
            if (attempt == maxTries) throw new IllegalStateException("poddaję się", e.getCause());
            Thread.sleep(pause);
            pause *= 2;
        }
    }
}

static Runnable failing(int times) {
    AtomicInteger calls = new AtomicInteger();
    return () -> {
        if (calls.incrementAndGet() <= times) throw new IllegalStateException("serwis nie odpowiada");
    };
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    System.out.println("udało się za " + runWithRetry(pool, failing(2), 3) + " razem"); // 3
    try {
        runWithRetry(pool, failing(5), 2);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage() + ", przyczyna: " + e.getCause().getMessage());
    }
}`, 'InterruptedException') },
    21: { prompt: 'Zadania z puli też mają wspólne dane. 20 zadań po 10 000 razy zwiększa zwykły licznik i licznik chroniony synchronized. Porównaj wyniki.', hint: 'Pula nie chroni pól. Zwykły licznik oznacz volatile, żeby pomiar był uczciwy.', solution: imp(...P) + `static volatile int plain;
static int guarded;

static synchronized void add() {
    guarded++;
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 20; i++) {
        pool.execute(() -> {
            for (int j = 0; j < 10_000; j++) {
                plain++;
                add();
            }
        });
    }
}
System.out.println("chroniony " + guarded); // 200000
System.out.println("zwykły zgubił " + (200_000 - plain)); // zwykle dużo`) },
    22: { prompt: 'Serwer z 4 wątkami dostaje naraz 20 żądań po 20 ms. Zmierz osobno średni czas czekania w kolejce i średni czas obsługi. Powtórz dla 10 wątków.', hint: 'Zapamiętaj chwilę zgłoszenia przed execute(), a chwilę startu na początku zadania.', solution: imp(...P, LA) + S + `static void test(int threads) {
    LongAdder waiting = new LongAdder(), working = new LongAdder();
    int requests = 20;
    try (ExecutorService pool = Executors.newFixedThreadPool(threads)) {
        for (int i = 0; i < requests; i++) {
            long submitted = System.nanoTime();
            pool.execute(() -> {
                long started = System.nanoTime();
                waiting.add(started - submitted);
                sleep(20);
                working.add(System.nanoTime() - started);
            });
        }
    }
    System.out.println("wątków " + threads + ": w kolejce średnio " + waiting.sum() / requests / 1_000_000
            + " ms, obsługa " + working.sum() / requests / 1_000_000 + " ms");
}

` + main(`test(4);  // w kolejce około 40 ms, obsługa około 20 ms
test(10); // w kolejce około 10 ms, obsługa tyle samo`) },
    23: { prompt: 'Jedna pula obsługuje trzy paczki po 4 zadania. Po każdej paczce wypisz jej koniec, ale puli nie zamykaj. Zrób to przez CountDownLatch.', hint: 'Nowy latch dla każdej paczki, countDown() w finally. Zamknięcie dopiero na końcu.', solution: imp(...P, CDL, TU, AI) + S + main(`AtomicInteger done = new AtomicInteger();
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int batch = 1; batch <= 3; batch++) {
        CountDownLatch finished = new CountDownLatch(4);
        for (int i = 0; i < 4; i++) {
            pool.execute(() -> {
                try {
                    sleep(20);
                    done.incrementAndGet();
                } finally {
                    finished.countDown();
                }
            });
        }
        boolean inTime = finished.await(2, TimeUnit.SECONDS);
        System.out.println("paczka " + batch + ": " + inTime + ", razem " + done.get()); // true: 4, 8, 12
    }
}`, 'InterruptedException') },
    24: { prompt: 'Sto zadań po 50 ms samego czekania. Porównaj pulę 4 wątków, pulę 100 wątków i Executors.newVirtualThreadPerTaskExecutor().', hint: 'Jedna metoda time(pool). Dla zadań, które tylko czekają, liczba rdzeni nie ma znaczenia.', solution: imp(...P) + S + `static long time(ExecutorService pool) {
    long start = System.nanoTime();
    try (pool) {
        for (int i = 0; i < 100; i++) pool.execute(() -> sleep(50));
    }
    return (System.nanoTime() - start) / 1_000_000;
}

` + main(`System.out.println("4 wątki " + time(Executors.newFixedThreadPool(4)) + " ms");     // około 1250
System.out.println("100 wątków " + time(Executors.newFixedThreadPool(100)) + " ms"); // około 60
System.out.println("wirtualne " + time(Executors.newVirtualThreadPerTaskExecutor()) + " ms"); // około 60
// Dla zadań liczących 100 wątków nic by nie przyspieszyło.`) },
    25: { prompt: 'Dwa etapy w dwóch pulach: pierwsza czyta 10 plików (10 ms każdy), druga od razu liczy długość tekstu. Etap drugi ma ruszać dla każdego pliku osobno, a nie po wszystkich.', hint: 'Zadanie pierwszej puli na końcu wrzuca zadanie do drugiej. Najpierw zamknij pierwszą pulę, potem drugą.', solution: imp(...P, LA, AI) + S + main(`LongAdder letters = new LongAdder();
AtomicInteger files = new AtomicInteger();
ExecutorService reading = Executors.newFixedThreadPool(3), counting = Executors.newFixedThreadPool(2);
for (int i = 1; i <= 10; i++) {
    int number = i;
    reading.execute(() -> {
        sleep(10);
        String text = "x".repeat(number);
        counting.execute(() -> { // drugi etap dla tego pliku
            letters.add(text.length());
            files.incrementAndGet();
        });
    });
}
reading.close();  // po tym nikt już nic nie wrzuci do drugiej
counting.close();
System.out.println(files.get() + " plików, liter " + letters.sum()); // 10, 55
// Odwrotna kolejność zamykania odrzuciłaby zadania drugiego etapu.`) },
    26: { prompt: 'Pula ma 8 wątków, ale tylko 2 zadania naraz mogą pytać zewnętrzny serwis. Zadanie najpierw liczy (10 ms), potem pyta (10 ms). Sprawdź oba limity licznikami.', hint: 'Semaphore(2) tylko wokół zapytania. Osobne liczniki dla zadań i zapytań.', solution: imp(...P, AI, C + 'Semaphore') + S + `static class Gauge {
    private final AtomicInteger now = new AtomicInteger(), max = new AtomicInteger();

    void measure(Runnable work) {
        max.accumulateAndGet(now.incrementAndGet(), Math::max);
        try {
            work.run();
        } finally {
            now.decrementAndGet();
        }
    }
}

` + main(`Gauge tasks = new Gauge(), calls = new Gauge();
Semaphore limit = new Semaphore(2);
try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
    for (int i = 0; i < 16; i++) {
        pool.execute(() -> tasks.measure(() -> {
            sleep(10); // liczenie bez limitu
            limit.acquireUninterruptibly();
            try {
                calls.measure(() -> sleep(10));
            } finally {
                limit.release();
            }
        }));
    }
}
System.out.println("zadań naraz " + tasks.max.get()); // 8
System.out.println("zapytań naraz " + calls.max.get()); // 2`) },
    27: { prompt: 'Nadaj wątkom puli własne nazwy i obsługę nieprzewidzianych wyjątków przez ThreadFactory. Pokaż, że działa ona dla execute(), a dla submit() nie.', hint: 'Thread.ofPlatform().name("raport-", 1).uncaughtExceptionHandler(…).factory().', solution: imp(...P, FU, EE, C + 'ThreadFactory') + `static void broken() {
    throw new IllegalStateException("awaria");
}

` + main(`ThreadFactory factory = Thread.ofPlatform().name("raport-", 1)
        .uncaughtExceptionHandler((thread, error) -> System.out.println(thread.getName() + " zgłasza: " + error.getMessage()))
        .factory();
try (ExecutorService pool = Executors.newFixedThreadPool(1, factory)) {
    pool.execute(() -> broken()); // raport-1 zgłasza: awaria
    pool.execute(() -> System.out.println("następny wątek: " + Thread.currentThread().getName())); // raport-2
    Future<?> future = pool.submit(() -> broken()); // obsługa nic nie wypisze
    try {
        future.get();
    } catch (ExecutionException e) {
        System.out.println("z Future: " + e.getCause().getMessage());
    }
}
// Po wyjątku z execute() wątek ginie, a pula tworzy na jego miejsce nowy.`, 'InterruptedException') },
    28: { prompt: 'Zbuduj własną małą pulę: BlockingQueue na zadania i 2 wątki. close() wrzuca po jednym znaku końca na wątek i czeka. Zadanie z wyjątkiem nie może zabić wątku.', hint: 'Znak końca to jeden stały obiekt Runnable, porównywany przez ==.', solution: imp(AI, C + 'BlockingQueue', C + 'LinkedBlockingQueue') + `static class SmallPool implements AutoCloseable {
    private static final Runnable END = () -> { };
    private final BlockingQueue<Runnable> tasks = new LinkedBlockingQueue<>();
    private final Thread[] workers;
    private boolean closed;

    SmallPool(int count) {
        workers = new Thread[count];
        for (int i = 0; i < count; i++) {
            workers[i] = new Thread(() -> work());
            workers[i].start();
        }
    }

    private void work() {
        try {
            Runnable task;
            while ((task = tasks.take()) != END) {
                try {
                    task.run();
                } catch (RuntimeException e) {
                    System.out.println("błąd zadania: " + e.getMessage());
                }
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    synchronized void execute(Runnable task) {
        if (closed) throw new IllegalStateException("pula zamknięta");
        tasks.add(task);
    }

    @Override
    public void close() throws InterruptedException {
        synchronized (this) {
            if (closed) return;
            closed = true;
            for (Thread worker : workers) tasks.add(END); // za wszystkimi zadaniami
        }
        for (Thread worker : workers) worker.join();
    }
}

` + main(`AtomicInteger done = new AtomicInteger();
SmallPool pool = new SmallPool(2);
try (pool) {
    pool.execute(() -> {
        throw new IllegalStateException("zły plik");
    });
    for (int i = 0; i < 50; i++) pool.execute(() -> done.incrementAndGet());
}
System.out.println("wykonano " + done.get()); // 50
try {
    pool.execute(() -> { });
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // pula zamknięta
}`, 'InterruptedException') },
    29: { prompt: 'Zrób pulę z ograniczoną kolejką: 2 wątki, 2 miejsca. Wrzuć 7 zadań po 50 ms. Policz odrzucone, a potem powtórz z CallerRunsPolicy i sprawdź, ile zadań wykonał main.', hint: 'new ThreadPoolExecutor(2, 2, 0, SECONDS, new ArrayBlockingQueue<>(2), zasada).', solution: imp(TPE, TU, ABQ, AI, RE, C + 'RejectedExecutionHandler') + S + `static void test(String name, RejectedExecutionHandler policy) {
    AtomicInteger done = new AtomicInteger(), byMain = new AtomicInteger();
    int rejected = 0;
    Thread main = Thread.currentThread();
    try (ThreadPoolExecutor pool = new ThreadPoolExecutor(2, 2, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(2), policy)) {
        for (int i = 0; i < 7; i++) {
            try {
                pool.execute(() -> {
                    sleep(50);
                    done.incrementAndGet();
                    if (Thread.currentThread() == main) byMain.incrementAndGet();
                });
            } catch (RejectedExecutionException e) {
                rejected++;
            }
        }
    }
    System.out.println(name + ": wykonano " + done.get() + ", odrzucono " + rejected + ", w main " + byMain.get());
}

` + main(`test("AbortPolicy", new ThreadPoolExecutor.AbortPolicy());           // 4, 3, 0
test("CallerRunsPolicy", new ThreadPoolExecutor.CallerRunsPolicy()); // 7, 0, zwykle 1 lub 2
// Przy CallerRunsPolicy main pracuje, więc przez chwilę nie wrzuca nowych zadań.`) },
    30: { prompt: 'Obsłuż 25 zamówień: 4 wątki, kolejka na 10, przy przepełnieniu pracuje zgłaszający. Co piąte zamówienie ma błąd. Na końcu raport: udane, błędy z numerami, suma kwot udanych. Zamknij z limitem.', hint: 'Wynik zamówienia zbieraj z Future. Błąd to ExecutionException.', solution: imp(ES, TPE, TU, ABQ, FU, EE, 'util.ArrayList', 'util.List', LA) + S + CLOSE + `static final LongAdder TOTAL = new LongAdder();

static void process(int order) {
    sleep(10);
    if (order % 5 == 0) throw new IllegalArgumentException("zły adres");
    TOTAL.add(order * 10); // tylko udane
}

` + main(`ExecutorService pool = new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(10), new ThreadPoolExecutor.CallerRunsPolicy());
List<Future<?>> futures = new ArrayList<>();
for (int i = 1; i <= 25; i++) {
    int order = i;
    futures.add(pool.submit(() -> process(order)));
}
boolean inTime = closeWithin(pool, 5000);
int ok = 0;
List<String> errors = new ArrayList<>();
for (int i = 0; i < futures.size(); i++) {
    try {
        futures.get(i).get();
        ok++;
    } catch (ExecutionException e) {
        errors.add((i + 1) + " " + e.getCause().getMessage());
    }
}
System.out.println("w limicie " + inTime + ", udane " + ok + ", suma " + TOTAL.sum()); // true, 20, 2500
System.out.println(errors); // [5 zły adres, 10 zły adres, 15 zły adres, 20 zły adres, 25 zły adres]`, 'InterruptedException') },
  },
  quiz: {
    1: Q('C', 'Czemu nie tworzyć osobnego zwykłego wątku dla każdego z 50 000 zadań?', ['Java pozwala tylko na 1000 wątków', 'Zadania poszłyby po kolei', 'Każdy zajmuje pamięć i czas systemu', 'Wątek nie może wykonać krótkiego zadania'], 'Pula zrobi to samo kilkoma wątkami. Reszta zadań poczeka w kolejce, a to prawie nic nie kosztuje.'),
    2: Q('A', 'Co robi ExecutorService?', ['Przyjmuje zadania i rozdziela je wątkom', 'Zamienia każdy kod na szybszy', 'Chroni wspólne pola', 'Liczy czas działania programu'], 'Ty mówisz, co zrobić, a pula decyduje, który wątek i kiedy.'),
    3: Q('D', 'Czym różni się newCachedThreadPool() od newFixedThreadPool(4)?', ['Zapamiętuje wyniki wszystkich zadań', 'Działa w jednym wątku', 'Wykonuje zadania po kolei', 'Nie ma górnego limitu wątków'], 'Gdy brak wolnego wątku, tworzy nowy. Przy nagłym ruchu mogą to być tysiące.'),
    4: Q('A', 'Co zwraca execute()?', ['Nic', 'Future', 'Wynik zadania', 'true, gdy zadanie ruszyło'], 'To „zrób i nie melduj”. Uchwyt do zadania daje submit().'),
    5: Q('D', 'Co zwraca submit()?', ['Nic', 'Wątek, który wykona zadanie', 'Od razu gotowy wynik', 'Future, czyli uchwyt do zadania'], 'Można przez niego poczekać, odebrać wynik lub błąd albo odwołać zadanie.'),
    6: Q('C', 'Czym różnią się shutdown() i shutdownNow()?', ['Niczym', 'Pierwsza przerywa zadania, druga czeka', 'Pierwsza dokańcza zadania, druga prosi o przerwanie', 'Druga działa tylko z jednym wątkiem'], 'Po obu pula nie przyjmie nowych zadań.'),
    7: Q('D', 'Co oddaje shutdownNow()?', ['Wyniki zadań', 'Liczbę wątków', 'true albo false', 'Listę zadań, które nie ruszyły'], 'Możesz je zapisać i wykonać później. Zadań przerwanych w połowie na liście nie ma.'),
    8: Q('B', 'Po co awaitTermination() po shutdown()?', ['Żeby zamknąć pulę drugi raz', 'Bo shutdown() nie czeka na zadania', 'Żeby przyjąć nowe zadania', 'Żeby przerwać zadania'], 'Bez tego main pójdzie dalej, gdy praca jeszcze trwa.'),
    9: Q('D', 'Jaka jest dobra kolejność przy zamykaniu z limitem?', ['shutdownNow(), shutdown(), awaitTermination()', 'awaitTermination(), shutdown()', 'Tylko System.exit(0)', 'shutdown(), awaitTermination(), w razie potrzeby shutdownNow()'], 'Najpierw dajesz czas na skończenie. awaitTermination() bez shutdown() czekałoby do końca limitu.'),
    10: Q('B', 'Pula po shutdown() dostaje nowe zadanie. Co się stanie?', ['Trafi do kolejki', 'RejectedExecutionException', 'Pula sama otworzy się ponownie', 'Zadanie wykona main'], 'Zamkniętej puli nie da się otworzyć. Trzeba utworzyć nową.'),
    11: Q('D', 'Pula 3 wątków, 10 zadań. Co dzieje się z siedmioma zaraz po wrzuceniu?', ['Są odrzucane', 'Dostają nowe wątki', 'Znikają', 'Czekają w kolejce'], 'Gdy wątek skończy swoje, bierze następne z kolejki.'),
    12: Q('B', 'Co wypisze:', ['321', '123', 'różnie', 'nic'], 'Jeden wątek bierze zadania w kolejności zgłoszenia.', M('', 'StringBuilder text = new StringBuilder();\ntry (ExecutorService pool = Executors.newSingleThreadExecutor()) {\n    for (int i = 1; i <= 3; i++) {\n        int number = i;\n        pool.execute(() -> text.append(number));\n    }\n}\nSystem.out.println(text);')),
    13: Q('C', 'main się skończył, a program dalej działa. Najczęstsza przyczyna z tej lekcji?', ['Za mało pamięci', 'Zadanie zwróciło null', 'Nie zamknięto puli', 'Użyto execute()'], 'Wątki puli czekają na następne zadania i utrzymują program przy życiu.'),
    14: Q('C', 'Co robi try (ExecutorService pool = …) na końcu bloku?', ['Przerywa zadania', 'Zostawia pulę otwartą', 'Zamyka pulę i czeka na zadania', 'Czeka najwyżej sekundę'], 'Działa od Javy 19. Czeka bez limitu, więc przy bardzo długich zadaniach użyj awaitTermination().'),
    15: Q('A', 'submit() bez get(), a zadanie rzuca wyjątek. Co zobaczysz?', ['Nic', 'Ślad błędu na konsoli', 'Wyjątek w main', 'Zatrzymanie puli'], 'Wyjątek czeka w Future. Kto nie zajrzy, nie dowie się o błędzie.'),
    16: Q('A', 'Zadanie wrzucone przez execute() rzuca wyjątek. Co z pulą?', ['Działa dalej, na nowym wątku', 'Zamyka się', 'Ma o jeden wątek mniej na zawsze', 'Powtarza zadanie'], 'Ślad błędu trafia na konsolę, a stracony wątek pula zastąpi, gdy będzie potrzebny.'),
    17: Q('D', 'future.get() rzuciło ExecutionException. Gdzie jest prawdziwy błąd?', ['W getMessage()', 'W future.error()', 'Na konsoli', 'W getCause()'], 'ExecutionException to tylko opakowanie na wyjątek z zadania.'),
    18: Q('C', 'Zadania tylko liczą na procesorze, rdzeni jest 8. Ile wątków w puli?', ['1', '800', 'Około 8', 'Tyle, ile zadań'], 'Więcej wątków niż rdzeni nie przyspieszy liczenia, a doda przełączania.'),
    19: Q('A', 'Co wypisze:', ['true false', 'true true', 'false false', 'false true'], 'Pula nie przyjmuje nowych, ale trwające zadanie jeszcze się nie skończyło.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\nCountDownLatch finish = new CountDownLatch(1);\npool.submit(() -> {\n    finish.await();\n    return null;\n});\npool.shutdown();\nSystem.out.println(pool.isShutdown() + " " + pool.isTerminated());\nfinish.countDown();')),
    20: Q('C', 'Zadania głównie czekają na sieć. Czemu 8 wątków przy 8 rdzeniach to może być za mało?', ['Sieć wymaga parzystej liczby', 'Jeden rdzeń jest zajęty przez sieć', 'Wątki stoją, a procesor się nudzi', 'Pula ma błąd'], 'Czekający wątek nie używa procesora, więc zmieści się ich więcej. Dobre są tu wątki wirtualne.'),
    21: Q('B', 'Metoda obsługi żądania tworzy nową pulę i jej nie zamyka. Skutek po dniu pracy?', ['Szybsza obsługa', 'Tysiące czekających wątków', 'Pule się połączą', 'Żaden'], 'Każde żądanie zostawia kilka wątków. Pula ma być jedna, w polu klasy.'),
    22: Q('B', 'Zadanie w puli zwiększa zwykłe pole count++. Czy pula to chroni?', ['Tak, zadania są osobne', 'Nie, potrzebna jest zwykła ochrona', 'Tak, jeśli pula jest stała', 'Nie, pula zabrania pól'], 'To nadal kilka wątków naraz. Weź AtomicInteger albo zbierz wyniki z zadań.'),
    23: Q('A', 'Gdzie main ma pewność, że zadania z puli się skończyły?', ['Za blokiem try (…) z pulą', 'Zaraz po execute()', 'Zaraz po shutdown()', 'Po sleep(100)'], 'Koniec bloku czeka na wszystkie. Pozostałe miejsca to tylko nadzieja.'),
    24: Q('C', 'Zadanie śpi w Thread.sleep(), a Ty wołasz shutdownNow(). Co się dzieje?', ['Śpi do końca', 'Wątek znika', 'Dostaje InterruptedException', 'Zadanie zaczyna się całe od nowa'], 'To prośba o koniec. W catch posprzątaj i wyjdź z zadania.'),
    25: Q('B', 'Zadanie to while (true) { count++; } bez sprawdzania przerwania. Czy shutdownNow() je zatrzyma?', ['Tak, natychmiast', 'Nie, będzie trwać', 'Tak, po minucie', 'Tak, wyjątkiem'], 'Java nie zabija wątków. Sprawdzaj Thread.currentThread().isInterrupted() w pętli.'),
    26: Q('D', 'Kolejka newFixedThreadPool() ma jaki limit?', ['Tyle, ile wątków', '100', '1024', 'Praktycznie żaden'], 'Gdy zadań przybywa szybciej, niż ich ubywa, kolejka zje pamięć. Limit daje ThreadPoolExecutor.'),
    27: Q('D', 'Zadanie A czeka na zadanie B z tej samej, jednowątkowej puli. Co się stanie?', ['B wykona się w A', 'B ruszy na nowym wątku', 'Wyjątek', 'Oba utkną'], 'Jedyny wątek czeka, więc nie ma kto wykonać B. To zakleszczenie bez żadnej blokady.'),
    28: Q('B', 'Co wypisze:', ['zadanie', 'odrzucone', 'zadanie odrzucone', 'nic'], 'Po shutdown() pula nie przyjmuje zadań i rzuca wyjątek.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\npool.shutdown();\ntry {\n    pool.execute(() -> System.out.println("zadanie"));\n} catch (RejectedExecutionException e) {\n    System.out.println("odrzucone");\n}')),
    29: Q('C', 'Co daje newFixedThreadPool(1) i newSingleThreadExecutor()?', ['Zadania równoległe', 'Zadania w losowej kolejności', 'Zadania jedno po drugim', 'Zadania w wątku main'], 'Dobre np. do zapisu do jednego pliku: nikt się nie przeplata, a blokada nie jest potrzebna.'),
    30: Q('A', 'Sześć zadań po 100 ms (czekanie), pula 2 wątków. Ile to potrwa?', ['Około 300 ms', 'Około 100 ms', 'Około 600 ms', 'Około 200 ms'], 'Po dwa naraz to trzy tury, każda po 100 ms. Pozostałe zadania czekają w kolejce.'),
    31: Q('D', 'Skąd wziąć liczbę rdzeni w programie?', ['System.cores()', 'Thread.activeCount()', 'Executors.size()', 'Runtime.getRuntime().availableProcessors()'], 'Nie wpisuj na stałe swojej liczby. Serwer może mieć 2 rdzenie, a Twój komputer 16.'),
    32: Q('C', 'Po co nadawać wątkom puli własne nazwy?', ['Żeby były szybsze', 'Bo pula tego wymaga', 'Żeby w logach widzieć, czyje to zadanie', 'Żeby dwa wątki się nie pomyliły'], '„raport-3” mówi więcej niż „pool-7-thread-3”. Nazwy ustawia ThreadFactory.'),
    33: Q('A', 'Co wypisze:', ['koniec', 'ups koniec', 'ups', 'nic, wyjątek w main'], 'Wyjątek został w Future, którego nikt nie sprawdził.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    pool.submit(() -> {\n        throw new IllegalStateException("ups");\n    });\n}\nSystem.out.println("koniec");')),
    34: Q('D', 'Jak najprościej nie zgubić błędu z zadania, na które nikt nie czeka?', ['Użyć submit() i zapomnieć', 'Dać pustą obsługę catch', 'Zwiększyć pulę', 'Złapać go w zadaniu i zapisać do logu'], 'Zapisz też, które to było zadanie. Sam komunikat „null” niewiele powie.'),
    35: Q('D', 'Pula: 2 wątki, najwyżej 5, kolejka na 100. Wrzucasz 10 długich zadań. Ile wątków pracuje?', ['10', '5', '7', '2'], 'Dodatkowe wątki powstają dopiero, gdy kolejka jest pełna. To częste zaskoczenie w ThreadPoolExecutor.'),
    36: Q('A', 'W jakiej kolejności ThreadPoolExecutor szuka miejsca dla zadania?', ['Wątki podstawowe, kolejka, dodatkowe wątki, odmowa', 'Dodatkowe wątki, kolejka, odmowa', 'Kolejka, odmowa, wątki', 'Odmowa zawsze przy pełnych wątkach'], 'Przy kolejce bez limitu do dodatkowych wątków nigdy nie dojdzie.'),
    37: Q('C', 'Co robi CallerRunsPolicy, gdy pula i kolejka są pełne?', ['Wyrzuca zadanie', 'Rzuca wyjątek', 'Każe zadanie wykonać temu, kto je zgłosił', 'Czeka minutę'], 'Zgłaszający jest zajęty, więc przez chwilę nie dorzuca nowych. Ruch sam zwalnia.'),
    38: Q('D', 'Co robi domyślna zasada odmowy, AbortPolicy?', ['Po cichu pomija zadanie', 'Usuwa najstarsze', 'Wykonuje zadanie w main', 'Rzuca RejectedExecutionException'], 'Dzięki temu wiesz, że zadanie nie zostało przyjęte.'),
    39: Q('A', 'Kiedy pominięcie zadania bez słowa (DiscardPolicy) jest do przyjęcia?', ['Dla odświeżenia, które zaraz się powtórzy', 'Dla płatności', 'Dla zapisu zamówienia', 'Dla wysyłki faktury'], 'Tylko gdy strata nic nie zmienia. W pozostałych przypadkach ktoś musi się o niej dowiedzieć.'),
    40: Q('D', 'Pięć Future, pierwsze zadanie trwa 100 ms, reszta 10 ms. Odbierasz po kolei. Kiedy odbierzesz drugie?', ['Po 10 ms', 'Po 110 ms', 'Po 20 ms', 'Po około 100 ms'], 'Najpierw czekasz na pierwsze. Drugie było gotowe wcześniej, więc jego get() wraca od razu.'),
    41: Q('B', 'Co wypisze:', ['null', 'ups', 'ExecutionException', 'nic'], 'getCause() oddaje wyjątek, który rzuciło zadanie.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<?> future = pool.submit(() -> {\n        throw new IllegalStateException("ups");\n    });\n    try {\n        future.get();\n    } catch (ExecutionException e) {\n        System.out.println(e.getCause().getMessage());\n    }\n}')),
    42: Q('C', 'pool.submit(task).get() w pętli po zadaniach. Czemu to nic nie przyspiesza?', ['submit() działa w main', 'Pula ma jeden wątek', 'Czekasz na każde, zanim wrzucisz następne', 'get() anuluje resztę'], 'Najpierw wrzuć wszystkie i zbierz Future na listę, a potem je odbieraj.'),
    43: Q('C', 'Tysiąc zadań po 1 mikrosekundzie w puli wychodzi wolniej niż zwykła pętla. Czemu?', ['Pula ma błąd', 'Zadania czekają na main', 'Przekazanie zadania kosztuje więcej niż sama praca', 'Pętla używa wszystkich rdzeni'], 'Łącz drobne prace w większe paczki, np. po tysiąc na jedno zadanie.'),
    44: Q('B', 'Dzielisz ciężkie liczenie na 8 równych zakresów, a jeden trwa dużo dłużej. Co poprawić?', ['Zmniejszyć pulę do 1', 'Podzielić na więcej mniejszych części', 'Dodać sleep()', 'Użyć newCachedThreadPool()'], 'Wolny wątek weźmie wtedy następną część, zamiast czekać na spóźnionego.'),
    45: Q('A', 'Dwa etapy, dwie pule: czytanie wrzuca zadania do liczenia. Którą zamknąć najpierw?', ['Czytanie', 'Liczenie', 'Obie naraz, kolejność jest bez znaczenia', 'Żadnej'], 'Po zamknięciu czytania nic nowego już nie przyjdzie. Odwrotnie: część zadań zostałaby odrzucona.'),
    46: Q('B', 'Ile zadań naraz wykona pula 10 wątków, gdy w środku jest Semaphore(3) wokół całego zadania?', ['10', '3', '13', '7'], 'Siedem wątków czeka na pozwolenie. Mogłyby w tym czasie robić coś innego, więc ogranicz tylko potrzebny fragment.'),
    47: Q('A', 'Co wypisze:', ['100', 'od 0 do 100', '4', '0'], 'Koniec bloku try czeka na wszystkie zadania, a licznik jest atomowy.', M('', 'AtomicInteger count = new AtomicInteger();\ntry (ExecutorService pool = Executors.newFixedThreadPool(4)) {\n    for (int i = 0; i < 100; i++) pool.execute(() -> count.incrementAndGet());\n}\nSystem.out.println(count.get());')),
    48: Q('D', 'Pętla for (int i …) { pool.execute(() -> print(i)); } nie kompiluje się. Czemu?', ['execute() nie przyjmuje lambdy', 'print() zwraca void', 'Brakuje return', 'Lambda wymaga zmiennej, która się nie zmienia'], 'Skopiuj wartość: int number = i; i użyj number.'),
    49: Q('D', 'ThreadLocal ustawiony w zadaniu puli i nie wyczyszczony. Co grozi?', ['Zniknie po zadaniu', 'Pula się zamknie', 'Wyjątek przy następnym set()', 'Następne zadanie zobaczy cudzą wartość'], 'Wątek jest ten sam, więc wartość zostaje. Wywołaj remove() w finally.'),
    50: Q('B', 'Aplikacja kończy pracę. Co z zadaniami w kolejce, jeśli ktoś zabije proces?', ['Wykonają się po starcie', 'Przepadną', 'Zapisze je system', 'Przejdą na inny serwer'], 'Kolejka puli żyje w pamięci. Ważne zadania zapisz w bazie lub w brokerze.'),
    51: Q('D', 'Która klasa stoi za newFixedThreadPool()?', ['Thread', 'Semaphore', 'FixedPool', 'ThreadPoolExecutor'], 'Można jej użyć wprost, gdy chcesz ograniczyć kolejkę lub wybrać zasadę odmowy.'),
    52: Q('D', 'Chcesz widzieć, ile zadań czeka w kolejce. Skąd to wziąć?', ['pool.isShutdown()', 'pool.submit()', 'Thread.activeCount()', 'ThreadPoolExecutor.getQueue().size()'], 'Rosnąca liczba mówi, że pula nie nadąża. To jedna z najważniejszych rzeczy do obserwowania.'),
    53: Q('A', 'Kolejka stale rośnie. Co zrobić najpierw?', ['Zmierzyć, co robią zadania i na co czekają', 'Podwoić liczbę wątków', 'Usunąć kolejkę', 'Restartować co godzinę'], 'Gdy wąskim gardłem jest baza, więcej wątków tylko ją dociąży.'),
    54: Q('D', 'Baza przyjmuje 20 połączeń, a pula ma 200 wątków, które ją pytają. Co się dzieje?', ['200 zapytań naraz', 'Baza zwiększy limit', 'Wątki się usuną', '180 wątków czeka na połączenie'], 'Rozmiar puli dobieraj do najwęższego miejsca.'),
    55: Q('B', 'Czemu wspólna pula na szybkie i bardzo wolne zadania bywa zła?', ['Pula sortuje je według czasu', 'Wolne zajmą wszystkie wątki, a szybkie czekają', 'Szybkie zostaną pominięte', 'Nie wolno mieszać typów'], 'Daj im osobne pule, wtedy awaria wolnego serwisu nie zatrzyma reszty.'),
    56: Q('B', 'Co wypisze:', ['4', '3', '1', '0'], 'Pierwsze zadanie już trwa, a trzy czekają w kolejce i nie ruszyły.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\nCountDownLatch started = new CountDownLatch(1);\npool.submit(() -> {\n    started.countDown();\n    Thread.sleep(10_000);\n    return null;\n});\nfor (int i = 0; i < 3; i++) pool.execute(() -> { });\nstarted.await();\nSystem.out.println(pool.shutdownNow().size());')),
    57: Q('D', 'Czy pulę zamkniętą przez shutdown() można włączyć ponownie?', ['Tak, przez start()', 'Tak, przez execute()', 'Tak, po awaitTermination()', 'Nie, trzeba utworzyć nową'], 'Podobnie jak wątku nie da się uruchomić dwa razy.'),
    58: Q('A', 'future.get() bez limitu, a zadanie nigdy się nie kończy. Co zrobi main?', ['Będzie czekał bez końca', 'Dostanie null', 'Dostanie wyjątek po 60 s', 'Przerwie zadanie'], 'Użyj get(5, TimeUnit.SECONDS) i obsłuż TimeoutException.'),
    59: Q('A', 'get z limitem rzuciło TimeoutException. Co z zadaniem?', ['Nadal trwa', 'Zostało przerwane', 'Wróciło do kolejki', 'Zwróciło null'], 'Skończył się tylko Twój czas czekania. Zadanie odwołasz przez future.cancel(true).'),
    60: Q('A', 'Ile pul powinna mieć typowa klasa wysyłająca wiadomości?', ['Jedną, tworzoną raz', 'Jedną na każdą wiadomość', 'Jedną na każdego klienta', 'Żadnej, sam new Thread()'], 'Pula opłaca się właśnie dlatego, że wątki są używane wiele razy.'),
    61: Q('B', 'Klasa ma pulę w polu. Jak pozwolić użytkownikowi ją zamknąć?', ['Metodą finalize()', 'Zaimplementować AutoCloseable', 'Publicznym polem pool', 'Nie trzeba, zrobi to pamięć'], 'Wtedy klasy można użyć w try (…), a pula pozostaje ukryta.'),
    62: Q('C', 'Zadanie dostaje listę i ją zmienia, a main w tym czasie dodaje do niej elementy. Co jest nie tak?', ['Nic, pula kopiuje dane', 'Lista nie może trafić do zadania', 'To wspólne dane bez ochrony', 'main nie może używać list'], 'Przekaż zadaniu kopię: List.copyOf(list).'),
    63: Q('B', 'Co wypisze:', ['pool-1-thread-1', 'main', 'odrzucone', 'nic'], 'Jeden wątek i jedno miejsce w kolejce są zajęte, więc trzecie zadanie wykonuje zgłaszający.', M('', 'var pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS,\n        new ArrayBlockingQueue<>(1), new ThreadPoolExecutor.CallerRunsPolicy());\nCountDownLatch finish = new CountDownLatch(1);\npool.submit(() -> {\n    finish.await();\n    return null;\n});\npool.execute(() -> { });\npool.execute(() -> System.out.println(Thread.currentThread().getName()));\nfinish.countDown();\npool.close();')),
    64: Q('D', 'Test sprawdza kod wysyłający zadania do puli. Jak uniknąć sleep()?', ['Zwiększyć pulę', 'Powtarzać test', 'Sprawdzać od razu po execute()', 'Zamknąć pulę i dopiero sprawdzić wynik'], 'close() czeka dokładnie tyle, ile trzeba. sleep() raz jest za krótki, a raz marnuje czas.'),
    65: Q('B', 'Pula jako parametr konstruktora zamiast tworzenia w środku. Co to daje?', ['Szybsze zadania', 'Łatwiejsze testy i wspólną pulę', 'Automatyczne zamykanie', 'Mniej zadań'], 'Zamyka ją wtedy ten, kto ją utworzył, a nie klasa, która ją dostała.'),
    66: Q('A', 'Dwa razy shutdown() na tej samej puli. Co się stanie?', ['Nic, drugie nic nie zmienia', 'Wyjątek', 'Pula się otworzy', 'Zadania zostaną przerwane'], 'Dzięki temu można bezpiecznie zamknąć pulę w kilku miejscach.'),
    67: Q('B', 'awaitTermination(5, SECONDS) zwróciło false. Co teraz wiesz?', ['Zadania rzuciły wyjątek', 'Po 5 s coś jeszcze trwa', 'Pula jest otwarta', 'Zadania zostały usunięte'], 'Ta metoda tylko czeka. Możesz poczekać dłużej albo wywołać shutdownNow().'),
    68: Q('B', 'pool.awaitTermination(1, MINUTES) bez wcześniejszego shutdown(). Co się stanie?', ['Wróci po ostatnim zadaniu', 'Poczeka całą minutę', 'Wyjątek', 'Zamknie pulę'], 'Otwarta pula nigdy nie jest „skończona”, nawet gdy nic nie robi.'),
    69: Q('A', 'Po ilu sekundach bez pracy znika wątek z newCachedThreadPool()?', ['60', '1', '3600', 'Nigdy'], 'Dlatego program z taką pulą, nawet niezamkniętą, zwykle kończy się po minucie.'),
    70: Q('D', 'Dziesięć tysięcy zadań, każde czeka 1 s na odpowiedź z sieci. Co pasuje najlepiej?', ['newFixedThreadPool(8)', 'newSingleThreadExecutor()', 'newCachedThreadPool()', 'newVirtualThreadPerTaskExecutor()'], 'Lekkie wątki wirtualne mogą czekać tysiącami. Osiem zwykłych potrzebowałoby około 20 minut.'),
    71: Q('C', 'Co wypisze:', ['3', '5', '1', '10'], 'Kolejka ma miejsce, więc dodatkowe wątki nie powstają.', M('', 'var pool = new ThreadPoolExecutor(1, 3, 1, TimeUnit.SECONDS, new ArrayBlockingQueue<>(10));\nCountDownLatch finish = new CountDownLatch(1);\nfor (int i = 0; i < 5; i++) {\n    pool.submit(() -> {\n        finish.await();\n        return null;\n    });\n}\nSystem.out.println(pool.getPoolSize());\nfinish.countDown();\npool.close();')),
    72: Q('B', 'Zwykła pula jest potrzebna do wątków wirtualnych?', ['Tak, żeby je oszczędzać', 'Nie, są tanie, twórz po jednym na zadanie', 'Tak, inaczej nie ruszą', 'Nie, bo nie wykonują zadań'], 'Pula oszczędza drogie wątki. Gdy trzeba ograniczyć dostęp do zasobu, użyj Semaphore.'),
    73: Q('C', 'Jak odwołać zadanie, które czeka jeszcze w kolejce?', ['pool.shutdown()', 'Thread.interrupt() na main', 'future.cancel(false)', 'future.get()'], 'Zadanie nie ruszy. Dla trwającego użyj cancel(true), które wyśle przerwanie.'),
    74: Q('C', 'Czy zadanie z submit() widzi zmiany zrobione w main przed jego zgłoszeniem?', ['Nie, trzeba volatile', 'Tylko w polach static', 'Tak, zgłoszenie to gwarantuje', 'Tylko po get()'], 'Podobnie main po get() widzi wszystko, co zrobiło zadanie. Zmiany zrobione po zgłoszeniu już takiej gwarancji nie mają.'),
    75: Q('B', 'pool.execute(null). Co się stanie?', ['Nic', 'NullPointerException', 'Puste zadanie w kolejce', 'Pula się zamknie'], 'Błąd pojawia się od razu u zgłaszającego, więc łatwo go znaleźć.'),
    76: Q('A', 'Executors.newFixedThreadPool(0). Co się stanie?', ['IllegalArgumentException', 'Zadania wykona main', 'Pula z jednym wątkiem', 'Zadania czekają na zawsze'], 'Uważaj, gdy rozmiar liczysz, np. rdzenie / 2 na małym serwerze da 0. Użyj Math.max(1, …).'),
    77: Q('A', 'Zadanie trwa 10 s, a użytkownik zamknął stronę. Co powinno się stać?', ['Odwołanie zadania, które reaguje na przerwanie', 'Nic, i tak się skończy', 'Zamknięcie całej puli', 'Restart programu'], 'Zamknięcie puli zatrzymałoby też zadania innych użytkowników.'),
    78: Q('C', 'Co wypisze:', ['zrobione', 'true', 'null', 'wyjątek'], 'Runnable niczego nie zwraca, więc get() oddaje null po zakończeniu.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Runnable task = () -> { };\n    System.out.println(pool.submit(task).get());\n}')),
    79: Q('B', 'Pula ma 4 wątki, a zadania używają wspólnego SimpleDateFormat. Co jest źle?', ['Za mało wątków', 'Ta klasa psuje się przy wielu wątkach', 'Data wymaga osobnej puli', 'Nic'], 'Daj każdemu zadaniu własny obiekt albo użyj niezmiennego DateTimeFormatter.'),
    80: Q('C', 'Zadania mają numery 1, 2, 3 i trafiają do puli 3 wątków. W jakiej kolejności się skończą?', ['1, 2, 3', '3, 2, 1', 'W dowolnej', 'Wszystkie w tej samej chwili'], 'Zaczynają w kolejności zgłoszenia, ale dalej każde biegnie własnym tempem.'),
    81: Q('D', 'Zadania w dowolnej kolejności, ale raport ma być po kolei. Jak?', ['Wypisywać w zadaniach', 'Dać sleep(numer)', 'Użyć jednego wątku i stracić szybkość', 'Zapisać wyniki pod numerem i wypisać na końcu'], 'Lista Future albo tablica zachowa kolejność wejścia.'),
    82: Q('C', 'Które zadanie najmniej nadaje się do puli 4 wątków?', ['Zmniejszenie zdjęcia', 'Wysłanie wiadomości', 'Nasłuchiwanie w pętli przez cały dzień', 'Policzenie sumy z pliku'], 'Zajęłoby jeden wątek na stałe. Daj mu osobny wątek.'),
    83: Q('C', 'Zadanie okresowe „co minutę”. Jak je zrobić?', ['execute() i sleep(60 000) w pętli', 'Nowa pula co minutę', 'ScheduledExecutorService', 'awaitTermination(1, MINUTES)'], 'To rodzaj puli z planowaniem w czasie, z osobną lekcją.'),
    84: Q('C', 'W zadaniu jest System.exit(1). Co się stanie?', ['Skończy się tylko zadanie', 'Zamknie się pula', 'Skończy się cały program', 'Future dostanie 1'], 'Razem z innymi zadaniami w połowie pracy. Błąd zgłoś wyjątkiem.'),
    85: Q('B', 'Co wypisze:', ['10', '2', '1', '4'], 'Zadań było dziesięć, ale pula nie tworzy więcej niż 2 wątki.', M('', 'var pool = (ThreadPoolExecutor) Executors.newFixedThreadPool(2);\nfor (int i = 0; i < 10; i++) pool.execute(() -> { });\npool.close();\nSystem.out.println(pool.getLargestPoolSize());')),
    86: Q('D', 'Znak końca („poison pill”) w kolejce własnej puli: ile ich wrzucić przy 3 wątkach?', ['1', '0', '6', '3'], 'Każdy wątek zabiera jeden i kończy pracę. Jeden znak zatrzymałby tylko jednego.'),
    87: Q('C', 'Po co w finally w zadaniu countDown(), skoro pulę i tak zamykasz?', ['Bez tego pula się nie zamknie', 'Żeby zadanie było szybsze', 'Żeby poznać koniec paczki bez zamykania puli', 'To zbędne w każdym przypadku'], 'Pula może obsłużyć wiele paczek po kolei. Zamykasz ją dopiero na końcu programu.'),
    88: Q('D', 'Recenzja: catch (InterruptedException e) { } w pętli zadania. Co grozi przy zamykaniu?', ['Nic', 'Podwójne zadanie', 'Pula odrzuci zadanie', 'Zadanie zignoruje prośbę i będzie trwać'], 'Wyjdź z pętli albo odtwórz flagę przez Thread.currentThread().interrupt().'),
    89: Q('B', 'Spring z @Async: co jest pod spodem?', ['Nowy proces', 'Pula wątków', 'Osobny serwer', 'Baza danych'], 'Te same pytania o rozmiar, kolejkę i błędy wracają więc w ustawieniach Springa.'),
    90: Q('B', 'Na kontenerze z limitem 2 rdzeni availableProcessors() zwraca zwykle:', ['Liczbę rdzeni całego serwera', '2', 'Zawsze 1', 'Liczbę wątków'], 'Nowe wersje Javy znają limit kontenera, więc rozmiar puli sam się dopasuje.'),
    91: Q('A', 'Czemu rozmiar 1000 dla puli liczącej na 8 rdzeniach jest gorszy niż 8?', ['Rdzenie ciągle przełączają się między wątkami', 'Pula nie przyjmie tylu wątków', 'Zadania się powtórzą', 'Nie jest gorszy'], 'Każdy wątek zajmuje też pamięć, a liczyć naraz i tak może tylko osiem.'),
    92: Q('A', 'Zadanie potrzebuje wyniku innego zadania. Jak uniknąć utknięcia w puli?', ['Osobna pula albo CompletableFuture', 'get() w środku tej samej puli', 'sleep() przed get()', 'Mniejsza pula'], 'CompletableFuture uruchamia następny krok dopiero, gdy wynik jest gotowy, więc żaden wątek nie czeka.'),
    93: Q('A', 'Co wypisze:', ['zadanie koniec', 'koniec zadanie', 'koniec', 'zadanie'], 'Blok try kończy się dopiero po zadaniu, a potem idzie następna linia.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    pool.submit(() -> {\n        Thread.sleep(50);\n        System.out.print("zadanie ");\n        return null;\n    });\n}\nSystem.out.println("koniec");')),
    94: Q('A', 'Jak sprawdzić w teście, że pula naprawdę robi 3 rzeczy naraz?', ['Policzyć zadania aktywne w tej samej chwili', 'Sprawdzić kolejność linii', 'Zajrzeć do nazwy puli', 'Policzyć zadania na końcu'], 'Licznik aktywnych i jego największa wartość dają pewniejszy dowód niż sam czas.'),
    95: Q('C', 'Serwer ma 4 wątki, żądanie trwa 200 ms. Ile najwyżej obsłuży na sekundę?', ['4', '800', '20', '50'], 'Jeden wątek zrobi 5 żądań na sekundę, a cztery 20. Reszta ustawi się w kolejce.'),
    96: Q('B', 'Serwer obsługuje najwyżej 20 żądań na sekundę, a dostaje 30. Co się stanie?', ['Obsłuży 30, tylko wolniej', 'Kolejka rośnie bez końca', 'Nic, wątki przyspieszą', 'Pula doda wątki'], 'Co sekundę przybywa 10 niezałatwionych. Skróć żądanie, dodaj wątki lub ogranicz przyjęcia.'),
    97: Q('C', 'Wewnątrz zadania złapano Exception i nic z nim nie zrobiono. Co zwróci get()?', ['ExecutionException', 'Wyjątek z zadania', 'null, jak po udanym zadaniu', 'false'], 'Dla puli zadanie się udało. Zapisz błąd albo rzuć go dalej.'),
    98: Q('D', 'Która pula pasuje do zapisu zdarzeń do jednego pliku, po kolei?', ['newCachedThreadPool()', 'newFixedThreadPool(8)', 'Osobna pula na zdarzenie', 'newSingleThreadExecutor()'], 'Jeden wątek pisze, więc linie się nie mieszają, a reszta programu nie czeka na dysk.'),
    99: Q('C', 'Kiedy zwykły new Thread() ma jeszcze sens?', ['Dla każdego żądania', 'Dla zadań z wynikiem', 'Dla jednego wątku działającego przez cały czas', 'Zawsze zamiast puli'], 'Np. nasłuch na porcie. Przy wielu krótkich zadaniach pula wygrywa.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Pulę twórz raz, zamykaj zawsze, błędy odbieraj', 'submit() sam wypisuje błędy', 'Im więcej wątków, tym szybciej', 'Pula chroni wspólne pola'], 'Resztę ustawień dobierasz do tego, czy zadania liczą, czy czekają.'),
  },
  grafiki: [
    { plik: 'q-zamykanie', pytania: [6, 7, 8, 9, 14], svg: ['warstwy', { title: 'Cztery sposoby zamykania',
      alt: 'shutdown nie czeka, awaitTermination czeka do limitu, shutdownNow przerywa, close czeka do końca.',
      rows: [{ name: 'shutdown()', desc: 'nie przyjmuje nowych, kończy stare', tag: 'nie czeka', tone: 'net' }, { name: 'awaitTermination()', desc: 'czeka na koniec, zwraca true albo false', tag: 'do limitu', tone: 'host' }, { name: 'shutdownNow()', desc: 'prosi o przerwanie, oddaje listę czekających', tag: 'nie czeka', tone: 'no' }, { name: 'close()', desc: 'shutdown() i czekanie, działa w try (…)', tag: 'do końca', tone: 'ok' }], note: 'Zadanie, które ignoruje przerwanie, nie skończy się od shutdownNow().' }] },
    { plik: 'q-miejsce', pytania: [35, 36, 37, 38, 71], svg: ['przeplyw', { title: 'Gdzie trafia zadanie w ThreadPoolExecutor?',
      alt: 'Wątki podstawowe, potem kolejka, potem dodatkowe wątki, potem odmowa.',
      steps: [{ code: 'podstawowe', lines: ['jest wolne', 'miejsce? biorą'], tone: 'ok' }, { code: 'kolejka', lines: ['zajęte?', 'czekaj tu'], tone: 'net' }, { code: 'dodatkowe', lines: ['kolejka pełna?', 'nowy wątek'], tone: 'host' }, { code: 'odmowa', lines: ['limit wątków?', 'wyjątek'], tone: 'no' }],
      note: 'newFixedThreadPool() ma kolejkę bez limitu, więc odmowy nie zobaczysz.' }] },
    { plik: 'q-utkniecie', pytania: [27, 92], svg: ['przeplyw', { title: 'Pula z jednym wątkiem utknęła',
      alt: 'A pracuje, wrzuca B do tej samej puli, A czeka na B, B czeka na wolny wątek.',
      steps: [{ code: 'zadanie A', lines: ['zajmuje', 'jedyny wątek'], tone: 'net' }, { code: 'submit(B)', lines: ['B trafia', 'do kolejki'], tone: 'host' }, { code: 'B.get()', lines: ['A czeka', 'na B'], tone: 'no' }, { code: 'zadanie B', lines: ['czeka na', 'wolny wątek'], tone: 'no' }],
      note: 'Większa pula tylko odsuwa problem: wystarczy więcej takich zadań naraz.' }] },
    { plik: 'q-rozmiar', pytania: [18, 20, 54, 70, 91], svg: ['warstwy', { title: 'Ile wątków?',
      alt: 'Liczenie tyle co rdzeni, czekanie więcej albo wirtualne, jeden plik jeden wątek.',
      rows: [{ name: 'liczenie', desc: 'zdjęcia, szyfrowanie, sumy', tag: 'ile rdzeni', tone: 'net' }, { name: 'czekanie', desc: 'sieć, baza, pliki', tag: 'wirtualne', tone: 'ok' }, { name: 'jeden plik', desc: 'zapis po kolei, bez przeplatania', tag: 'jeden wątek', tone: 'vio' }], note: 'Limit po drugiej stronie (np. 20 połączeń) i tak obowiązuje.' }] },
    { plik: 'q-kolejnosc', pytania: [40, 42, 81], svg: ['warstwy', { title: 'Najpierw wrzuć wszystkie, potem odbieraj',
      alt: 'submit i get w jednej pętli po kolei 300 ms, dwie pętle 100 ms.',
      rows: [{ name: 'jedna pętla', desc: 'submit(task).get(), następne…', tag: '3 × 100 ms', tone: 'no' }, { name: 'dwie pętle', desc: 'submit wszystkich, potem get każdego', tag: '100 ms', tone: 'ok' }], note: 'Lista Future zachowuje kolejność zgłoszenia.' }] },
  ],
};
