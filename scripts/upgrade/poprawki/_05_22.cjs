// 05/22 Callable i Future
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', EX = C + 'Executors', ES = C + 'ExecutorService', FU = C + 'Future', CA = C + 'Callable', EE = C + 'ExecutionException', TE = C + 'TimeoutException', CE = C + 'CancellationException', TU = C + 'TimeUnit', AI = C + 'atomic.AtomicInteger', AL = 'util.ArrayList', LI = 'util.List', ECS = C + 'ExecutorCompletionService', CS = C + 'CompletionService', TLR = C + 'ThreadLocalRandom';
const P = [EX, ES, FU];
const SLOW = `static <T> T after(long millis, T result) throws InterruptedException {
    Thread.sleep(millis);
    return result;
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
    { naglowek: 'O czym jest ta lekcja', tekst: 'Zadanie w innym wątku często ma coś policzyć i oddać wynik. `Callable` to zadanie z wynikiem, a `Future` to sposób, żeby ten wynik odebrać, gdy będzie gotowy.' },
    { naglowek: 'Czym są Callable i Future', nowyNaglowek: 'Zadanie i uchwyt', tekst: '- `Callable<T>`: zadanie, które zwraca `T` i może rzucić dowolny wyjątek.\n- `Future<T>`: uchwyt do wyniku, którego jeszcze może nie być.\n\n`Runnable` nie zwraca nic i nie może rzucić np. `IOException`.', kod: `Callable<Integer> task = () -> 6 * 7;
Future<Integer> future = pool.submit(task);
Integer result = future.get(); // czeka, potem 42` },
    { naglowek: 'Future jako kwit z pralni chemicznej', nowyNaglowek: 'Kwit z pralni', tekst: 'Oddajesz płaszcz i dostajesz kwit. Kwit to nie płaszcz, ale na jego podstawie go odbierzesz. Możesz zapytać, czy już gotowe, poczekać przy ladzie albo zrezygnować. Jeśli płaszcz się podarł, dowiesz się o tym przy odbiorze.' },
    { naglowek: 'Metody Future w skrócie', nowyNaglowek: 'Co może się stać z zadaniem?', tekst: 'Zadanie kończy się na jeden z trzech sposobów. Każdy inaczej widać w `get()`:', kod: `wynik       get() zwraca wartość
błąd        get() rzuca ExecutionException
odwołane    get() rzuca CancellationException`, grafika: { plik: 'co', svg: ['przeplyw', { title: 'Od zgłoszenia do odbioru',
      alt: 'submit, zadanie pracuje w puli, main robi swoje, get zwraca wynik.',
      steps: [{ code: 'submit()', lines: ['od razu dostajesz', 'Future'], tone: 'net' }, { code: 'pula', lines: ['liczy', 'w tle'], tone: 'host' }, { code: 'Ty', lines: ['robisz', 'coś innego'], tone: 'vio' }, { code: 'get()', lines: ['odbierasz albo', 'czekasz'], tone: 'ok' }],
      note: 'get() zaraz po submit() oznacza czekanie, czyli żaden zysk.' }] } },
    { naglowek: 'Podstawowe użycie Callable i Future', nowyNaglowek: 'Praktyka: dwa zapytania naraz', tekst: 'Najpierw zgłoś oba, dopiero potem odbieraj. Razem trwa to tyle, co wolniejsze z nich:', kod: `Future<Integer> price = pool.submit(() -> loadPrice(id));
Future<Integer> stock = pool.submit(() -> loadStock(id));

show(price.get(), stock.get());` },
    { naglowek: 'Zbieranie wyników z wielu zadań', nowyNaglowek: 'Wiele zadań: invokeAll i invokeAny', tekst: '`invokeAll()` wykonuje wszystkie i oddaje listę w kolejności zadań. `invokeAny()` oddaje pierwszy udany wynik, a resztę odwołuje.', kod: `List<Callable<Integer>> tasks = List.of(
        () -> loadPrice(1), () -> loadPrice(2));

for (Future<Integer> f : pool.invokeAll(tasks)) {
    System.out.println(f.get()); // już gotowe
}

String fastest = pool.invokeAny(List.of(
        () -> ask("serwer A"), () -> ask("serwer B")));` },
    { naglowek: 'Jak bezpiecznie odbierać wyniki z timeoutem', nowyNaglowek: 'Czekanie z limitem', tekst: 'Po limicie zadanie **nadal trwa**. Jeśli wynik już Ci niepotrzebny, odwołaj je:', kod: `try {
    return future.get(2, TimeUnit.SECONDS);
} catch (TimeoutException e) {
    future.cancel(true);  // przerwij
    return defaultPrice;
}` },
    { naglowek: 'Wyjątek wewnątrz zadania trafia do ExecutionException', nowyNaglowek: 'Błąd z zadania', tekst: 'Wyjątek z zadania przychodzi zapakowany. Prawdziwy wyjmiesz przez `getCause()`:', kod: `try {
    future.get();
} catch (ExecutionException e) {
    Throwable cause = e.getCause(); // np. IOException
}`, grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Jaki wyjątek rzuci get()?',
      alt: 'ExecutionException gdy zadanie padło, TimeoutException gdy minął limit, CancellationException gdy odwołano, InterruptedException gdy przerwano czekającego.',
      rows: [{ name: 'ExecutionException', desc: 'zadanie rzuciło wyjątek, zajrzyj do getCause()', tag: 'błąd zadania', tone: 'no' }, { name: 'TimeoutException', desc: 'minął Twój limit, zadanie nadal trwa', tag: 'za wolno', tone: 'host' }, { name: 'CancellationException', desc: 'ktoś wcześniej wywołał cancel()', tag: 'odwołane', tone: 'vio' }, { name: 'InterruptedException', desc: 'przerwano Ciebie, a nie zadanie', tag: 'przerwane', tone: 'net' }], note: 'Tylko pierwszy mówi, że zadanie się nie udało.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Strona produktu: cena, stan i opinie z trzech serwisów naraz.\n- Raport dzielony na części i składany na końcu.\n- Zapytanie do dwóch serwerów, liczy się szybszy.\n- Zadanie z limitem czasu i wartością zapasową.' },
    { naglowek: 'Pułapka: future.get() bez timeoutu blokuje na zawsze', nowyNaglowek: 'Pułapki', tekst: '- `submit(…).get()` w jednej linii w pętli: zadania idą po kolei.\n- `get()` bez limitu na cudzym serwisie: możesz czekać bez końca.\n- `TimeoutException` bez `cancel()`: zadanie dalej zajmuje wątek.\n- `cancel(true)` nie zatrzyma zadania, które nie reaguje na przerwanie.\n- Limit 1 s dla każdego z 10 zadań to razem nawet 10 s.' },
    { naglowek: 'get() bez timeoutu — ryzyko wiecznego zawieszenia', nowyNaglowek: 'Źle: po kolei, choć w puli', tekst: 'Każde zadanie czeka na poprzednie. Trzy po 100 ms trwają 300 ms:', kod: `for (Callable<Integer> task : tasks) {
    sum += pool.submit(task).get();
}` },
    { naglowek: 'Naprawa: get(timeout) z jawną obsługą TimeoutException', nowyNaglowek: 'Dobrze: zgłoś wszystkie, potem odbieraj', tekst: 'Teraz pracują razem i trwa to około 100 ms:', kod: `List<Future<Integer>> futures = new ArrayList<>();
for (Callable<Integer> task : tasks) {
    futures.add(pool.submit(task));
}
for (Future<Integer> future : futures) {
    sum += future.get();
}` },
    { naglowek: 'Katalog metod: Callable i Future', nowyNaglowek: 'Metody, które warto znać', tekst: 'Metody `state()` i `resultNow()` są od Javy 19:', kod: `future.get()              czekaj na wynik
future.get(2, SECONDS)    czekaj z limitem
future.isDone()           koniec? (także błąd i odwołanie)
future.cancel(true)       odwołaj, przerwij trwające
future.cancel(false)      odwołaj, trwającego nie ruszaj
future.isCancelled()      czy odwołane
future.state()            RUNNING, SUCCESS, FAILED, CANCELLED
future.resultNow()        wynik bez czekania

pool.invokeAll(tasks)     wykonaj wszystkie
pool.invokeAll(tasks, 2, SECONDS)  reszta odwołana
pool.invokeAny(tasks)     pierwszy udany wynik` },
    { naglowek: 'Kiedy używać Callable/Future', tekst: 'Gdy zlecasz kilka niezależnych prac i na końcu potrzebujesz wyników. Gdy kolejny krok zależy od poprzedniego i nie chcesz trzymać czekającego wątku, wygodniejsze będzie `CompletableFuture` z późniejszej lekcji.' },
    { naglowek: 'Podsumowanie', tekst: '`Callable` zwraca wynik, a `Future` pozwala go odebrać. Najpierw zgłoś wszystkie zadania, potem wołaj `get()`. Ustaw limit, po nim odwołaj zadanie, a prawdziwego błędu szukaj w `getCause()`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz Callable<Integer>, które liczy słowa w tekście. Uruchom je raz zwyczajnie przez call(), a raz w puli. Wypisz wynik i nazwę wątku, który liczył.', hint: 'call() to zwykła metoda: wykona się w Twoim wątku. Dopiero submit() użyje puli.', solution: imp(...P, CA) + main(`String text = "Ala ma kota i psa";
Callable<Integer> count = () -> {
    System.out.println("liczy " + Thread.currentThread().getName());
    return text.split(" ").length;
};
System.out.println(count.call()); // liczy main, 5
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    Future<Integer> future = pool.submit(count);
    System.out.println(future.get()); // liczy pool-1-thread-1, 5
}`) },
    2: { prompt: 'Ta sama praca jako Runnable i jako Callable: odczytaj plik, którego nie ma. Pokaż, że Runnable musi sam złapać IOException, a Callable może go rzucić dalej.', hint: 'Files.readString(Path.of("brak.txt")). Dla Runnable wynik get() to null.', solution: imp(...P, CA, EE, 'io.IOException', 'nio.file.Files', 'nio.file.Path') + main(`Path file = Path.of("nie-ma-takiego-pliku.txt");
Runnable runnable = () -> {
    try {
        Files.readString(file);
    } catch (IOException e) { // bez tego kod się nie skompiluje
        System.out.println("Runnable złapał sam: " + e.getClass().getSimpleName());
    }
};
Callable<String> callable = () -> Files.readString(file); // wyjątek może lecieć dalej

try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    System.out.println("wynik Runnable: " + pool.submit(runnable).get()); // null
    try {
        pool.submit(callable).get();
    } catch (ExecutionException e) {
        System.out.println("Callable oddał: " + e.getCause().getClass().getSimpleName()); // NoSuchFileException
    }
}`) },
    3: { prompt: 'Zadanie w puli trwa 100 ms, a main ma własną pracę na 80 ms. Zmierz oba warianty: get() od razu po submit() oraz get() po własnej pracy.', hint: 'Pierwszy wariant to suma czasów, drugi to dłuższy z nich.', solution: imp(...P) + SLOW + MS + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    long start = System.nanoTime();
    String a = pool.submit(() -> after(100, "wynik")).get(); // czekamy bezczynnie
    Thread.sleep(80); // własna praca
    System.out.println(a + " od razu: " + millisSince(start) + " ms"); // około 180

    start = System.nanoTime();
    Future<String> future = pool.submit(() -> after(100, "wynik"));
    Thread.sleep(80); // własna praca w tym samym czasie
    System.out.println(future.get() + " później: " + millisSince(start) + " ms"); // około 100
}`) },
    4: { prompt: 'Zadanie śpi 10 s, a Ty czekasz najwyżej 100 ms. Po limicie odwołaj je i sprawdź, że naprawdę się przerwało. Ile trwa cały program?', hint: 'W zadaniu złap InterruptedException, wypisz komunikat i rzuć go dalej.', solution: imp(...P, TE, TU) + MS + main(`long start = System.nanoTime();
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    Future<String> future = pool.submit(() -> {
        try {
            Thread.sleep(10_000);
            return "wynik";
        } catch (InterruptedException e) {
            System.out.println("zadanie przerwane");
            throw e;
        }
    });
    try {
        System.out.println(future.get(100, TimeUnit.MILLISECONDS));
    } catch (TimeoutException e) {
        System.out.println("za wolno, odwołuję");
        future.cancel(true);
    }
} // bez cancel() ten blok czekałby 10 s
System.out.println("całość poniżej 2 s: " + (millisSince(start) < 2000)); // true`) },
    5: { prompt: 'Napisz <T> T unwrap(Future<T>), które z ExecutionException wyjmuje prawdziwy wyjątek i rzuca go dalej. Sprawdź IOException, IllegalStateException i udany wynik.', hint: 'if (e.getCause() instanceof Exception cause) throw cause; Reszta to Error.', solution: imp(...P, EE, 'io.IOException') + `static <T> T unwrap(Future<T> future) throws Exception {
    try {
        return future.get();
    } catch (ExecutionException e) {
        if (e.getCause() instanceof Exception cause) throw cause;
        throw e; // np. OutOfMemoryError zostawiamy w opakowaniu
    }
}

static String load(int number) throws IOException {
    if (number == 1) throw new IOException("brak pliku");
    if (number == 2) throw new IllegalStateException("zły stan");
    return "dane";
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    for (int i = 0; i < 3; i++) {
        int number = i;
        try {
            System.out.println(unwrap(pool.submit(() -> load(number)))); // dane
        } catch (IOException e) {
            System.out.println("plik: " + e.getMessage()); // brak pliku
        } catch (IllegalStateException e) {
            System.out.println("program: " + e.getMessage()); // zły stan
        }
    }
}`) },
    6: { prompt: 'Doprowadź cztery zadania do czterech stanów: RUNNING, SUCCESS, FAILED, CANCELLED. Dla każdego wypisz state() i isDone().', hint: 'isDone() jest true dla trzech z nich. Zadanie trwające trzymaj na CountDownLatch.', solution: imp(...P, C + 'CountDownLatch') + main(`CountDownLatch finish = new CountDownLatch(1);
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<Integer> running = pool.submit(() -> {
        finish.await();
        return 1;
    });
    Future<Integer> success = pool.submit(() -> 2);
    Future<Integer> failed = pool.submit(() -> 1 / 0);
    Future<Integer> cancelled = pool.submit(() -> {
        Thread.sleep(10_000);
        return 4;
    });
    cancelled.cancel(true);
    while (!success.isDone() || !failed.isDone()) Thread.sleep(1);
    System.out.println(running.state() + " " + running.isDone());     // RUNNING false
    System.out.println(success.state() + " " + success.isDone());     // SUCCESS true
    System.out.println(failed.state() + " " + failed.isDone());       // FAILED true
    System.out.println(cancelled.state() + " " + cancelled.isDone()); // CANCELLED true
    finish.countDown();
}`) },
    7: { prompt: 'Odwołaj trwające zadanie. Wypisz wynik cancel(true) dwa razy, potem isCancelled() i to, co rzuci get(). Czemu catch (ExecutionException) tu nie wystarczy?', hint: 'CancellationException nie dziedziczy po ExecutionException i nie musi być zadeklarowany.', solution: imp(...P, CE, C + 'CountDownLatch') + main(`CountDownLatch started = new CountDownLatch(1);
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    Future<String> future = pool.submit(() -> {
        started.countDown();
        Thread.sleep(10_000);
        return "wynik";
    });
    started.await();
    System.out.println("pierwsze cancel: " + future.cancel(true)); // true
    System.out.println("drugie cancel: " + future.cancel(true));   // false, już skończone
    System.out.println("odwołane: " + future.isCancelled()); // true
    try {
        future.get();
    } catch (CancellationException e) { // RuntimeException, kompilator o nim nie przypomni
        System.out.println("get() rzuciło CancellationException");
    }
}`) },
    8: { prompt: 'Policz kwadraty liczb 2, 5, 9, 12 przez invokeAll(). Każde zadanie śpi inną ilość ms. Pokaż, że wyniki są w kolejności zadań, a nie zakończenia.', hint: 'invokeAll() wraca, gdy wszystkie są gotowe, więc get() nie czeka.', solution: imp(...P, CA, AL, LI) + SLOW + main(`List<Callable<Integer>> tasks = new ArrayList<>();
int[] numbers = {2, 5, 9, 12};
for (int i = 0; i < numbers.length; i++) {
    int number = numbers[i], millis = 80 - i * 20; // pierwsze trwa najdłużej
    tasks.add(() -> {
        int result = after(millis, number * number);
        System.out.println("gotowe " + result); // 144, 81, 25, 4
        return result;
    });
}
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    List<Integer> results = new ArrayList<>();
    for (Future<Integer> future : pool.invokeAll(tasks)) results.add(future.get());
    System.out.println(results); // [4, 25, 81, 144]
}`) },
    9: { prompt: 'Jedyny wątek puli jest zajęty. Odwołaj zadanie czekające w kolejce i sprawdź, że nigdy nie ruszyło, a następne po nim tak.', hint: 'Do zadania, które nie ruszyło, wystarczy cancel(false).', solution: imp(...P, AI) + SLOW + main(`AtomicInteger runs = new AtomicInteger();
try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
    pool.submit(() -> after(100, "długie"));
    Future<Integer> second = pool.submit(() -> runs.addAndGet(100));
    Future<Integer> third = pool.submit(() -> runs.incrementAndGet());
    System.out.println("odwołane: " + second.cancel(false)); // true
    System.out.println("trzecie: " + third.get()); // 1, drugie nic nie dodało
}
System.out.println("na końcu " + runs.get()); // 1`) },
    10: { prompt: 'Napisz <T> T getOrDefault(Future<T>, long limitMs, T zapasowa): wynik, a przy limicie lub błędzie wartość zapasowa. Po limicie odwołaj zadanie. Sprawdź trzy przypadki.', hint: 'InterruptedException nie zamieniaj na wartość zapasową: pozwól mu lecieć dalej.', solution: imp(...P, EE, TE, TU) + SLOW + `static <T> T getOrDefault(Future<T> future, long limitMillis, T defaultValue) throws InterruptedException {
    try {
        return future.get(limitMillis, TimeUnit.MILLISECONDS);
    } catch (TimeoutException e) {
        future.cancel(true);
        return defaultValue;
    } catch (ExecutionException e) {
        System.out.println("błąd: " + e.getCause().getMessage()); // nie ukrywaj przyczyny
        return defaultValue;
    }
}

static int fail() {
    throw new IllegalStateException("serwis nie działa");
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    System.out.println(getOrDefault(pool.submit(() -> after(10, 5)), 500, -1));   // 5
    System.out.println(getOrDefault(pool.submit(() -> after(5000, 5)), 50, -1)); // -1
    System.out.println(getOrDefault(pool.submit(() -> fail()), 500, -1));        // błąd, -1
}`) },
    11: { prompt: 'Policz w puli silnie liczb 5, 10, 20 i 21 typem long. Użyj Math.multiplyExact(), żeby przepełnienie dało wyjątek. Wypisz wyniki, a przy błędzie przyczynę.', hint: '21! nie mieści się w long. Bez multiplyExact() dostaniesz złą liczbę bez ostrzeżenia.', solution: imp(...P, EE, 'util.LinkedHashMap', 'util.Map') + `static long factorial(int n) {
    long result = 1;
    for (int i = 2; i <= n; i++) result = Math.multiplyExact(result, (long) i);
    return result;
}

` + main(`Map<Integer, Future<Long>> futures = new LinkedHashMap<>();
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int n : new int[]{5, 10, 20, 21}) futures.put(n, pool.submit(() -> factorial(n)));
}
for (Map.Entry<Integer, Future<Long>> entry : futures.entrySet()) {
    try {
        System.out.println(entry.getKey() + "! = " + entry.getValue().get()); // 120, 3628800, 2432902008176640000
    } catch (ExecutionException e) {
        System.out.println(entry.getKey() + "! błąd: " + e.getCause().getMessage()); // long overflow
    }
}`) },
    12: { prompt: 'Cztery pobrania po 40, 80, 60 i 20 ms. Zmierz trzy sposoby: submit().get() w jednej pętli, najpierw wszystkie submit(), oraz invokeAll().', hint: 'Suma to 200 ms, a najdłuższe trwa 80 ms.', solution: imp(...P, CA, AL, LI) + SLOW + MS + main(`List<Callable<String>> tasks = new ArrayList<>();
for (int millis : new int[]{40, 80, 60, 20}) tasks.add(() -> after(millis, "plik" + millis));
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    long start = System.nanoTime();
    for (Callable<String> task : tasks) pool.submit(task).get();
    System.out.println("jedna pętla " + millisSince(start) + " ms"); // około 200

    start = System.nanoTime();
    List<Future<String>> futures = new ArrayList<>();
    for (Callable<String> task : tasks) futures.add(pool.submit(task));
    for (Future<String> future : futures) future.get();
    System.out.println("dwie pętle " + millisSince(start) + " ms"); // około 80

    start = System.nanoTime();
    pool.invokeAll(tasks);
    System.out.println("invokeAll " + millisSince(start) + " ms"); // około 80
}`) },
    13: { prompt: 'Utwórz własny wyjątek sprawdzany OrderException z numerem zamówienia. Callable sprawdza zamówienie i go rzuca. Odbierz go tak, by odczytać numer.', hint: 'e.getCause() instanceof OrderException order daje dostęp do pola.', solution: imp(...P, EE) + `static class OrderException extends Exception {
    final int number;

    OrderException(int number, String message) {
        super(message);
        this.number = number;
    }
}

static boolean validate(int number, int count) throws OrderException {
    if (count <= 0) throw new OrderException(number, "zła liczba sztuk: " + count);
    return true;
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    Future<Boolean> good = pool.submit(() -> validate(1, 3));
    Future<Boolean> bad = pool.submit(() -> validate(2, 0));
    System.out.println("zamówienie 1: " + good.get()); // true
    try {
        bad.get();
    } catch (ExecutionException e) {
        if (e.getCause() instanceof OrderException order) {
            System.out.println("zamówienie " + order.number + ": " + order.getMessage());
        } else {
            throw e; // nieznany błąd leci dalej
        }
    }
}`) },
    14: { prompt: 'Cztery sprawdzenia przelewu działają naraz. Gdy pierwsze da false, nie czekaj na resztę, tylko ją odwołaj. Sprawdź, że program nie czeka na najwolniejsze.', hint: 'Odbieraj w kolejności zakończenia: CompletionService i take().', solution: imp(...P, CS, ECS, AL, LI) + SLOW + MS + `static boolean allTrue(ExecutorService pool, boolean[] answers, int[] millis) throws Exception {
    CompletionService<Boolean> service = new ExecutorCompletionService<>(pool);
    List<Future<Boolean>> futures = new ArrayList<>();
    for (int i = 0; i < answers.length; i++) {
        boolean answer = answers[i];
        int time = millis[i];
        futures.add(service.submit(() -> after(time, answer)));
    }
    try {
        for (int i = 0; i < answers.length; i++) {
            if (!service.take().get()) return false; // najszybsze gotowe
        }
        return true;
    } finally {
        for (Future<Boolean> future : futures) future.cancel(true); // gotowym nie szkodzi
    }
}

` + main(`int[] millis = {3000, 50, 20, 30};
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    long start = System.nanoTime();
    System.out.println(allTrue(pool, new boolean[]{true, false, true, true}, millis)); // false
    System.out.println("po około " + millisSince(start) + " ms"); // około 50, a nie 3000
    System.out.println(allTrue(pool, new boolean[]{true, true}, new int[]{10, 20})); // true
}`) },
    15: { prompt: 'Zsumuj 1–10 000 w czterech nierównych zakresach (granice 1, 1001, 3001, 6001, 10001). Porównaj z wzorem. Sprawdź też, że żadna liczba nie jest w dwóch zakresach.', hint: 'Zakres od granicy i włącznie do granicy i+1 wyłącznie. Policz też łączną liczbę elementów.', solution: imp(...P, AL, LI) + `record Part(long sum, int count) { }

static Part sum(int from, int to) { // bez to
    long sum = 0;
    for (int i = from; i < to; i++) sum += i;
    return new Part(sum, to - from);
}

` + main(`int[] bounds = {1, 1001, 3001, 6001, 10_001};
List<Future<Part>> futures = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < bounds.length - 1; i++) {
        int from = bounds[i], to = bounds[i + 1];
        futures.add(pool.submit(() -> sum(from, to)));
    }
}
long total = 0;
int count = 0;
for (Future<Part> future : futures) {
    total += future.get().sum();
    count += future.get().count(); // drugie get() nie liczy od nowa
}
System.out.println(total + ", liczb " + count); // 50005000, 10000
System.out.println(total == 10_000L * 10_001 / 2); // true`) },
    16: { prompt: 'Sześć zadań, z których dwa rzucają różne wyjątki. Zbierz udane wyniki, a błędy policz według rodzaju. Jeden błąd nie może przerwać zbierania.', hint: 'try wewnątrz pętli. Mapa: nazwa klasy wyjątku na liczbę.', solution: imp(...P, EE, AL, LI, 'util.Map', 'util.TreeMap') + `static int process(int number) {
    if (number == 2) throw new IllegalArgumentException("zły numer");
    if (number == 4) throw new IllegalStateException("zajęte");
    return number * 10;
}

` + main(`List<Future<Integer>> futures = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    for (int i = 1; i <= 6; i++) {
        int number = i;
        futures.add(pool.submit(() -> process(number)));
    }
}
List<Integer> results = new ArrayList<>();
Map<String, Integer> errors = new TreeMap<>();
for (Future<Integer> future : futures) {
    try {
        results.add(future.get());
    } catch (ExecutionException e) {
        errors.merge(e.getCause().getClass().getSimpleName(), 1, Integer::sum);
    }
}
System.out.println(results); // [10, 30, 50, 60]
System.out.println(errors);  // {IllegalArgumentException=1, IllegalStateException=1}`) },
    17: { prompt: 'Napisz <T> T retry(Callable<T>, próby), które zwraca wynik albo po ostatniej próbie rzuca prawdziwy wyjątek. Ponawiaj tylko IOException, bo błąd danych się nie naprawi.', hint: 'Metoda nie potrzebuje puli: woła call(). Możesz ją wrzucić do puli w całości.', solution: imp(...P, CA, EE, AI, 'io.IOException') + `static <T> T retry(Callable<T> task, int maxTries) throws Exception {
    for (int attempt = 1; ; attempt++) {
        try {
            return task.call();
        } catch (IOException e) { // inne wyjątki lecą od razu
            if (attempt == maxTries) throw e;
            Thread.sleep(10L * attempt);
        }
    }
}

` + main(`AtomicInteger calls = new AtomicInteger();
Callable<String> unstable = () -> {
    if (calls.incrementAndGet() < 3) throw new IOException("brak połączenia");
    return "sukces";
};
AtomicInteger badCalls = new AtomicInteger();
Callable<String> bad = () -> {
    badCalls.incrementAndGet();
    throw new IllegalArgumentException("zły adres");
};
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    System.out.println(pool.submit(() -> retry(unstable, 5)).get() + ", prób " + calls.get()); // sukces, 3
    try {
        pool.submit(() -> retry(bad, 5)).get();
    } catch (ExecutionException e) {
        System.out.println(e.getCause().getMessage() + ", prób " + badCalls.get()); // zły adres, 1
    }
}`) },
    18: { prompt: 'Główny serwis odpowiada po 300 ms, a zapasowy po 20 ms. Czekaj na główny 100 ms, potem użyj zapasowego. Zmierz czas. Sprawdź też szybki główny.', hint: 'Zapasowego nie uruchamiaj wcześniej. Główny odwołaj po limicie.', solution: imp(...P, CA, TE, TU) + SLOW + MS + `static <T> T withBackup(ExecutorService pool, Callable<T> primary, Callable<T> backup, long limit) throws Exception {
    Future<T> future = pool.submit(primary);
    try {
        return future.get(limit, TimeUnit.MILLISECONDS);
    } catch (TimeoutException e) {
        future.cancel(true);
        return pool.submit(backup).get(limit, TimeUnit.MILLISECONDS);
    }
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    long start = System.nanoTime();
    System.out.println(withBackup(pool, () -> after(300, "główny"), () -> after(20, "zapasowy"), 100)
            + " po " + millisSince(start) + " ms"); // zapasowy po około 120
    start = System.nanoTime();
    System.out.println(withBackup(pool, () -> after(30, "główny"), () -> after(20, "zapasowy"), 100)
            + " po " + millisSince(start) + " ms"); // główny po około 30
}`) },
    19: { prompt: 'Zapytaj trzy serwery naraz przez invokeAny(): jeden od razu rzuca wyjątek, dwa odpowiadają po 50 i 2000 ms. Pokaż, że błąd nie przeszkadza, a najwolniejszy zostaje przerwany. Co, gdy padną wszystkie?', hint: 'Najszybszy błąd nie wygrywa. Gdy żaden się nie uda, invokeAny() rzuca ExecutionException.', solution: imp(EX, ES, CA, EE, AI, LI) + MS + `static final AtomicInteger INTERRUPTED = new AtomicInteger();

static String ask(String name, long millis) throws Exception {
    if (millis == 0) throw new IllegalStateException(name + " nie działa");
    try {
        Thread.sleep(millis);
        return name;
    } catch (InterruptedException e) {
        INTERRUPTED.incrementAndGet();
        throw e;
    }
}

` + main(`long start = System.nanoTime();
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    List<Callable<String>> servers = List.of(() -> ask("A", 0), () -> ask("B", 50), () -> ask("C", 2000));
    System.out.println("odpowiedział " + pool.invokeAny(servers)); // B
    try {
        pool.invokeAny(List.<Callable<String>>of(() -> ask("A", 0), () -> ask("D", 0)));
    } catch (ExecutionException e) {
        System.out.println("wszystkie padły, np.: " + e.getCause().getMessage());
    }
}
System.out.println("przerwanych " + INTERRUPTED.get() + ", poniżej 1 s: " + (millisSince(start) < 1000)); // 1, true`) },
    20: { prompt: 'Strona produktu potrzebuje ceny (40 ms), stanu (60 ms) i opinii (błąd). Zbierz wszystko do mapy nazwa–wynik. Zamiast opinii wstaw „niedostępne”, reszta ma działać.', hint: 'LinkedHashMap<String, Future<String>> zachowa kolejność.', solution: imp(...P, EE, 'util.LinkedHashMap', 'util.Map') + SLOW + MS + `static String reviews() {
    throw new IllegalStateException("serwis opinii nie działa");
}

` + main(`long start = System.nanoTime();
Map<String, String> page = new LinkedHashMap<>();
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    Map<String, Future<String>> futures = new LinkedHashMap<>();
    futures.put("cena", pool.submit(() -> after(40, "99 zł")));
    futures.put("stan", pool.submit(() -> after(60, "12 szt.")));
    futures.put("opinie", pool.submit(() -> reviews()));
    for (Map.Entry<String, Future<String>> entry : futures.entrySet()) {
        try {
            page.put(entry.getKey(), entry.getValue().get());
        } catch (ExecutionException e) {
            page.put(entry.getKey(), "niedostępne");
        }
    }
}
System.out.println(page); // {cena=99 zł, stan=12 szt., opinie=niedostępne}
System.out.println("około " + millisSince(start) + " ms"); // około 60`) },
    21: { prompt: 'Pięć zadań po 100, 20, 60, 40 i 80 ms. Pokaż wyniki w kolejności zakończenia przez CompletionService i porównaj z odbieraniem po liście. Po ilu ms jest pierwszy wynik?', hint: 'take() oddaje następne gotowe Future. Zawołaj je tyle razy, ile jest zadań.', solution: imp(...P, CS, ECS, AL, LI) + SLOW + MS + main(`int[] millis = {100, 20, 60, 40, 80};
try (ExecutorService pool = Executors.newFixedThreadPool(5)) {
    long start = System.nanoTime();
    List<Future<Integer>> futures = new ArrayList<>();
    for (int time : millis) futures.add(pool.submit(() -> after(time, time)));
    futures.get(0).get();
    System.out.println("lista: pierwszy wynik po " + millisSince(start) + " ms"); // około 100

    start = System.nanoTime();
    CompletionService<Integer> service = new ExecutorCompletionService<>(pool);
    for (int time : millis) service.submit(() -> after(time, time));
    List<Integer> order = new ArrayList<>();
    for (int i = 0; i < millis.length; i++) {
        order.add(service.take().get());
        if (i == 0) System.out.println("CompletionService: pierwszy po " + millisSince(start) + " ms"); // około 20
    }
    System.out.println(order); // [20, 40, 60, 80, 100]
}`) },
    22: { prompt: 'Wywołaj invokeAll() z limitem 100 ms dla zadań trwających 10, 50, 2000 i 3000 ms. Wypisz wyniki gotowych i liczbę odwołanych. Jak odróżnić odwołane od udanych?', hint: 'Po limicie niegotowe są odwołane: sprawdź isCancelled() przed get().', solution: imp(...P, CA, TU, AL, LI) + SLOW + MS + main(`List<Callable<Integer>> tasks = new ArrayList<>();
for (int millis : new int[]{10, 50, 2000, 3000}) tasks.add(() -> after(millis, millis));
long start = System.nanoTime();
List<Integer> ready = new ArrayList<>();
int cancelled = 0;
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (Future<Integer> future : pool.invokeAll(tasks, 100, TimeUnit.MILLISECONDS)) {
        if (future.isCancelled()) cancelled++; // get() rzuciłoby CancellationException
        else ready.add(future.get());
    }
}
System.out.println("gotowe " + ready + ", odwołane " + cancelled); // [10, 50], 2
System.out.println("całość około " + millisSince(start) + " ms"); // około 100`) },
    23: { prompt: 'Policz częstość słów w 3 częściach tekstu: każde zadanie zwraca własną mapę, main je łączy. Wypisz najczęstsze słowo i sprawdź, że suma zgadza się z liczbą słów.', hint: 'Zadania nie dzielą żadnej mapy, więc blokady są zbędne. Łączenie: merge(słowo, liczba, Integer::sum).', solution: imp(...P, AL, LI, 'util.HashMap', 'util.Map') + `static Map<String, Integer> count(String text) {
    Map<String, Integer> counts = new HashMap<>(); // własna mapa zadania
    for (String word : text.toLowerCase().split("\\\\s+")) counts.merge(word, 1, Integer::sum);
    return counts;
}

` + main(`List<String> parts = List.of("Kot pije mleko", "pies goni kot", "kot i pies");
List<Future<Map<String, Integer>>> futures = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    for (String part : parts) futures.add(pool.submit(() -> count(part)));
}
Map<String, Integer> all = new HashMap<>();
for (Future<Map<String, Integer>> future : futures) {
    future.get().forEach((word, number) -> all.merge(word, number, Integer::sum));
}
Map.Entry<String, Integer> top = all.entrySet().stream().max(Map.Entry.comparingByValue()).orElseThrow();
System.out.println(top.getKey() + " " + top.getValue()); // kot 3
System.out.println("słów " + all.values().stream().mapToInt(x -> x).sum()); // 9`) },
    24: { prompt: 'Osiem wątków prosi o ten sam wolny wynik. Zrób pamięć, w której liczy go tylko pierwszy, a reszta czeka na jego Future. Po błędzie następna próba ma liczyć od nowa.', hint: 'ConcurrentHashMap<K, FutureTask<V>> i putIfAbsent(). Kto wstawił, woła run(). Po błędzie remove(klucz, zadanie).', solution: imp(...P, EE, AI, AL, LI, C + 'ConcurrentHashMap', C + 'ConcurrentMap', C + 'FutureTask') + `static class Cache {
    private final ConcurrentMap<Integer, FutureTask<String>> tasks = new ConcurrentHashMap<>();
    final AtomicInteger loads = new AtomicInteger();

    String get(int id) throws InterruptedException, ExecutionException {
        FutureTask<String> created = new FutureTask<>(() -> load(id));
        FutureTask<String> existing = tasks.putIfAbsent(id, created);
        FutureTask<String> task = existing == null ? created : existing;
        if (existing == null) created.run(); // tylko ten, kto wstawił
        try {
            return task.get(); // pozostali czekają
        } catch (ExecutionException e) {
            tasks.remove(id, task); // nie zapamiętuj błędu
            throw e;
        }
    }

    private String load(int id) throws InterruptedException {
        Thread.sleep(50);
        if (loads.incrementAndGet() == 1 && id == 13) throw new IllegalStateException("chwilowy błąd");
        return "produkt " + id;
    }
}

` + main(`Cache cache = new Cache();
try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
    List<Future<String>> futures = new ArrayList<>();
    for (int i = 0; i < 8; i++) futures.add(pool.submit(() -> cache.get(7)));
    for (Future<String> future : futures) future.get();
}
System.out.println(cache.get(7) + ", wczytań " + cache.loads.get()); // produkt 7, 1

Cache failing = new Cache();
try {
    failing.get(13);
} catch (ExecutionException e) {
    System.out.println(e.getCause().getMessage()); // chwilowy błąd
}
System.out.println(failing.get(13)); // produkt 13`) },
    25: { prompt: 'Napisz własne firstSuccessful(zadania, pula): pierwszy udany wynik, reszta odwołana, a gdy padną wszystkie, wyjątek z listą przyczyn. Porównaj z invokeAny().', hint: 'CompletionService. Przyczyny dołącz przez addSuppressed().', solution: imp(...P, CA, EE, CS, ECS, AL, LI) + SLOW + `static <T> T firstSuccessful(List<Callable<T>> tasks, ExecutorService pool) throws InterruptedException {
    CompletionService<T> service = new ExecutorCompletionService<>(pool);
    List<Future<T>> futures = new ArrayList<>();
    for (Callable<T> task : tasks) futures.add(service.submit(task));
    IllegalStateException failure = new IllegalStateException("żadne zadanie się nie udało");
    try {
        for (int i = 0; i < tasks.size(); i++) {
            try {
                return service.take().get();
            } catch (ExecutionException e) {
                failure.addSuppressed(e.getCause()); // pamiętamy wszystkie błędy
            }
        }
        throw failure;
    } finally {
        for (Future<T> future : futures) future.cancel(true);
    }
}

static String fail(String name) {
    throw new IllegalArgumentException(name);
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    List<Callable<String>> tasks = List.of(() -> after(2000, "wolny"), () -> fail("A"), () -> after(30, "szybki"));
    System.out.println(firstSuccessful(tasks, pool)); // szybki
    System.out.println(pool.invokeAny(tasks));         // szybki
    try {
        firstSuccessful(List.<Callable<String>>of(() -> fail("A"), () -> fail("B")), pool);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage() + ", przyczyn " + e.getSuppressed().length); // 2
    }
}`) },
    26: { prompt: 'Sześć zadań trwa po 1 s. Pokaż, że get(50 ms) dla każdego po kolei to razem 300 ms. Zrób wersję ze wspólną chwilą końca: 50 ms na wszystkie.', hint: 'Policz raz koniec, a przed każdym get() resztę czasu, nie mniejszą niż 0.', solution: imp(...P, TE, TU, AL, LI) + SLOW + MS + `static List<Integer> collect(ExecutorService pool, int[] millis, boolean sharedLimit) throws Exception {
    List<Future<Integer>> futures = new ArrayList<>();
    for (int time : millis) futures.add(pool.submit(() -> after(time, time)));
    long limit = TimeUnit.MILLISECONDS.toNanos(50), end = System.nanoTime() + limit;
    List<Integer> results = new ArrayList<>();
    for (Future<Integer> future : futures) {
        long left = sharedLimit ? Math.max(0, end - System.nanoTime()) : limit;
        try {
            results.add(future.get(left, TimeUnit.NANOSECONDS)); // gotowe zwróci nawet przy 0
        } catch (TimeoutException e) {
            future.cancel(true);
            results.add(null);
        }
    }
    return results;
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(6)) {
    int[] slow = {1000, 1000, 1000, 1000, 1000, 1000};
    long start = System.nanoTime();
    collect(pool, slow, false);
    System.out.println("limit na każde: " + millisSince(start) + " ms"); // około 300
    start = System.nanoTime();
    collect(pool, slow, true);
    System.out.println("wspólny limit: " + millisSince(start) + " ms"); // około 50
    System.out.println(collect(pool, new int[]{1000, 5, 10}, true)); // [null, 5, 10]
}`) },
    27: { prompt: 'Osiem zadań w puli 8 wątków, ale tylko 2 naraz mogą pytać serwis. Pozwolenie bierz z limitem 1 s. Zbierz wszystkie wyniki i sprawdź największą liczbę zapytań naraz.', hint: 'Semaphore w Callable. Gdy nie ma pozwolenia, rzuć TimeoutException: Callable może.', solution: imp(...P, TE, TU, AI, AL, LI, C + 'Semaphore') + `static final Semaphore LIMIT = new Semaphore(2);
static final AtomicInteger ACTIVE = new AtomicInteger(), MAX = new AtomicInteger();

static int ask(int number) throws Exception {
    if (!LIMIT.tryAcquire(1, TimeUnit.SECONDS)) throw new TimeoutException("serwis zajęty");
    try {
        MAX.accumulateAndGet(ACTIVE.incrementAndGet(), Math::max);
        Thread.sleep(20);
        return number * number;
    } finally {
        ACTIVE.decrementAndGet();
        LIMIT.release();
    }
}

` + main(`List<Future<Integer>> futures = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
    for (int i = 1; i <= 8; i++) {
        int number = i;
        futures.add(pool.submit(() -> ask(number)));
    }
}
List<Integer> results = new ArrayList<>();
for (Future<Integer> future : futures) results.add(future.get());
System.out.println(results); // [1, 4, 9, 16, 25, 36, 49, 64]
System.out.println("naraz najwyżej " + MAX.get()); // 2`) },
    28: { prompt: 'Znajdź największą liczbę i jej położenie w tablicy 1 000 000 losowych liczb. Każde z 4 zadań zwraca rekord (wartość, indeks). Przy równych wartościach wygrywa mniejszy indeks.', hint: 'Łączenie wyników w main: ta sama zasada co w zadaniu. Porównaj ze zwykłą pętlą.', solution: imp(...P, AL, LI, TLR) + `record Max(int value, int index) {
    Max better(Max other) {
        if (other.value != value) return other.value > value ? other : this;
        return other.index < index ? other : this;
    }
}

static Max find(int[] numbers, int from, int to) {
    Max best = new Max(numbers[from], from);
    for (int i = from + 1; i < to; i++) {
        if (numbers[i] > best.value()) best = new Max(numbers[i], i);
    }
    return best;
}

` + main(`int[] numbers = ThreadLocalRandom.current().ints(1_000_000, 0, 1000).toArray(); // dużo powtórek
int parts = 4, size = numbers.length / parts;
List<Future<Max>> futures = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(parts)) {
    for (int i = 0; i < parts; i++) {
        int from = i * size, to = i == parts - 1 ? numbers.length : from + size;
        futures.add(pool.submit(() -> find(numbers, from, to)));
    }
}
Max best = futures.get(0).get();
for (Future<Max> future : futures) best = best.better(future.get());
System.out.println("największa " + best.value()); // 999
System.out.println("zgodne: " + best.equals(find(numbers, 0, numbers.length))); // true`) },
    29: { prompt: 'Cena w euro (50 ms) i kurs (80 ms) są niezależne, a wydruk paragonu wymaga obu. Uruchom to jak najszybciej i zmierz czas. Czemu paragonu nie licz w puli z get() w środku?', hint: 'Dwa submit() naraz, get() w main, potem trzecie zadanie.', solution: imp(...P) + SLOW + MS + main(`try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    long start = System.nanoTime();
    Future<Integer> euroCents = pool.submit(() -> after(50, 2000));
    Future<Integer> rate = pool.submit(() -> after(80, 430)); // 4,30 zł za euro
    int grosze = euroCents.get() * rate.get() / 100; // czeka main, a nie wątek puli
    Future<String> receipt = pool.submit(() -> after(10, "Do zapłaty: " + grosze / 100 + " zł"));
    System.out.println(receipt.get()); // Do zapłaty: 86 zł
    System.out.println("około " + millisSince(start) + " ms"); // około 90, a po kolei 140
}
// Zadanie czekające na inne zadania z tej samej puli mogłoby zająć
// wątek, którego tamte potrzebują.`) },
    30: { prompt: 'Wycena 10 zamówień w puli 4 wątków: 4 i 8 mają błąd danych, a 6 trwa za długo. Całość ma 300 ms. Raport: suma udanych, lista błędów i lista spóźnionych.', hint: 'invokeAll() z limitem. state() rozróżni SUCCESS, FAILED i CANCELLED, a resultNow() i exceptionNow() podadzą szczegóły.', solution: imp(...P, CA, TU, AL, LI) + `static int price(int order) throws InterruptedException {
    if (order % 4 == 0) throw new IllegalArgumentException("brak produktu");
    Thread.sleep(order == 6 ? 5000 : 10);
    return order * 100;
}

` + main(`List<Callable<Integer>> tasks = new ArrayList<>();
for (int i = 1; i <= 10; i++) {
    int order = i;
    tasks.add(() -> price(order));
}
int sum = 0;
List<String> errors = new ArrayList<>();
List<Integer> late = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    List<Future<Integer>> futures = pool.invokeAll(tasks, 300, TimeUnit.MILLISECONDS);
    for (int i = 0; i < futures.size(); i++) {
        Future<Integer> future = futures.get(i);
        int order = i + 1;
        switch (future.state()) {
            case SUCCESS -> sum += future.resultNow();
            case FAILED -> errors.add(order + ": " + future.exceptionNow().getMessage());
            case CANCELLED -> late.add(order);
            case RUNNING -> throw new IllegalStateException("po invokeAll() niemożliwe");
        }
    }
}
System.out.println("suma " + sum); // 100 · (55 - 4 - 8 - 6) = 3700
System.out.println("błędy " + errors); // [4: brak produktu, 8: brak produktu]
System.out.println("spóźnione " + late); // [6]`) },
  },
  quiz: {
    1: Q('B', 'Co potrafi Callable, a czego nie potrafi Runnable?', ['Działać w puli', 'Zwrócić wynik i rzucić np. IOException', 'Uruchomić się bez puli', 'Czekać na inne zadanie'], 'Metoda run() jest typu void i nie deklaruje wyjątków sprawdzanych.'),
    2: Q('D', 'Co dostajesz od razu po pool.submit(callable)?', ['Gotowy wynik', 'null, dopóki zadanie trwa', 'Wątek z puli', 'Future, z którego wynik odbierzesz później'], 'Zgłoszenie nie czeka na pracę. Dopiero get() może Cię zatrzymać.'),
    3: Q('C', 'Zadanie jeszcze trwa. Co zrobi future.get()?', ['Zwróci null', 'Rzuci wyjątek', 'Poczeka na wynik', 'Przerwie zadanie'], 'Zatrzymuje wątek, który woła, czyli często main. Najpierw zrób więc inną pracę.'),
    4: Q('A', 'get(100, MILLISECONDS), a zadanie trwa 5 s. Co się stanie?', ['TimeoutException, a zadanie trwa dalej', 'null po 100 ms', 'TimeoutException i koniec zadania', 'Wynik po 5 s'], 'Limit dotyczy tylko Twojego czekania. Zadanie zatrzymuje cancel(true).'),
    5: Q('D', 'Zadanie rzuciło IOException. Kiedy się o tym dowiesz?', ['Od razu, w main', 'Po zamknięciu puli', 'Zawsze z konsoli', 'Przy get()'], 'Wyjątek czeka w Future. Kto nie wywoła get(), przeoczy błąd.'),
    6: Q('C', 'Jak z ExecutionException odczytać prawdziwy błąd?', ['e.getError()', 'e.toString()', 'e.getCause()', 'e.getResult()'], 'Opakowanie mówi tylko „zadanie padło”. Przyczyna jest w środku.'),
    7: Q('A', 'Zadanie skończyło się wyjątkiem. Co zwróci isDone()?', ['true', 'false', 'wyjątek', 'null'], 'Done znaczy „już nie pracuje”, a nie „udało się”. Powodzenie sprawdzisz przez state().'),
    8: Q('C', 'Co robi cancel(true) na trwającym zadaniu?', ['Natychmiast kończy wątek', 'Cofa jego zmiany', 'Odwołuje i wysyła przerwanie', 'Czeka na jego koniec'], 'Zadanie musi samo zareagować. Pętla, która nie sprawdza przerwania, będzie liczyć dalej.'),
    9: Q('D', 'Co rzuci get() na odwołanym zadaniu?', ['ExecutionException', 'TimeoutException', 'Nic, get() po prostu zwróci null', 'CancellationException'], 'Kompilator nie każe go łapać, więc łatwo zapomnieć. Sprawdź wcześniej isCancelled().'),
    10: Q('A', 'Jak zebrać wyniki 5 zadań działających naraz?', ['Wszystkie submit(), potem get() po kolei', 'submit().get() w jednej pętli', 'Tylko ostatnie get()', 'sleep(), potem get()'], 'Jedna pętla uruchamiałaby następne zadanie dopiero po skończeniu poprzedniego.'),
    11: Q('B', 'Jak wywołać Callable bez żadnej puli?', ['Nie da się', 'task.call()', 'task.run()', 'new Thread(task)'], 'To zwykła metoda, która wykona się w Twoim wątku. Thread przyjmuje tylko Runnable.'),
    12: Q('B', 'Co wypisze:', ['Future', '42', 'null', '0'], 'get() czeka i oddaje wartość zwróconą przez zadanie.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<Integer> future = pool.submit(() -> 6 * 7);\n    System.out.println(future.get());\n}')),
    13: Q('C', 'pool.submit(() -> System.out.println("x")).get(). Co zwróci?', ['"x"', 'true', 'null', 'wyjątek'], 'println() nic nie oddaje, więc lambda jest Runnable, a jego wynik to null.'),
    14: Q('B', 'Lambda () -> { throw new IOException(); } trafia do execute(). Co się stanie?', ['Zadziała', 'Kod się nie skompiluje', 'Wyjątek trafi do Future', 'Program się zakończy'], 'execute() przyjmuje Runnable, a ten nie może rzucać wyjątków sprawdzanych. submit() potraktuje ją jako Callable.'),
    15: Q('A', 'Co oznacza InterruptedException z get()?', ['Przerwano wątek, który czeka', 'Zadanie zostało odwołane', 'Zadanie rzuciło wyjątek', 'Minął limit czasu na to zadanie'], 'Zadanie może nadal pracować. Przekaż wyjątek dalej albo odtwórz flagę.'),
    16: Q('A', 'Cena trwa 100 ms, stan 60 ms, oba w puli 2 wątków zgłoszone od razu. Ile do obu wyników?', ['Około 100 ms', 'Około 160 ms', 'Około 60 ms', 'Około 80 ms'], 'Pracują naraz, więc decyduje dłuższe.'),
    17: Q('D', 'Kiedy użyć cancel(false) zamiast cancel(true)?', ['Gdy zadanie jest za wolne', 'Zawsze', 'Gdy zadanie śpi', 'Gdy trwającego nie wolno przerwać w połowie'], 'Zadanie z kolejki nie ruszy, a trwające spokojnie skończy, choć jego wyniku już nie odbierzesz.'),
    18: Q('A', 'Odwołano zadanie, które czekało w kolejce. Czy kiedyś ruszy?', ['Nie', 'Tak, na końcu', 'Tak, ale bez wyniku', 'Tylko przy cancel(false)'], 'Wątek puli zobaczy, że jest odwołane, i weźmie następne.'),
    19: Q('D', 'Co wypisze:', ['2', '0', 'wyjątek', '1'], 'Wynik jest zapamiętany, więc drugie get() niczego nie liczy.', M('', 'AtomicInteger runs = new AtomicInteger();\ntry (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<Integer> future = pool.submit(() -> runs.incrementAndGet());\n    future.get();\n    future.get();\n}\nSystem.out.println(runs.get());')),
    20: Q('C', 'Po limicie zwracasz wartość zapasową. O czym jeszcze pamiętać?', ['Zamknąć pulę', 'Wywołać get() drugi raz', 'Odwołać spóźnione zadanie', 'Zwiększyć limit'], 'Porzucone zadania zajmują wątki. Po chwili nie będzie komu obsłużyć nowych.'),
    21: Q('C', 'Zadania liczą częstość słów. Jak uniknąć blokad?', ['Jedna wspólna HashMap', 'Jedna mapa z volatile', 'Każde zwraca własną mapę, main łączy', 'Jedno zadanie na słowo'], 'Bez wspólnych danych nie ma czego chronić. To najprostszy sposób na bezpieczne zadania.'),
    22: Q('D', 'Czemu CountDownLatch jest zwykle zbędny, gdy masz Future?', ['Latch nie działa z pulą', 'Future zamyka pulę', 'Latch gubi wyniki', 'get() samo czeka na koniec zadania'], 'Lista Future daje i czekanie, i wyniki, i błędy.'),
    23: Q('A', 'Co robi invokeAll(tasks)?', ['Czeka na wszystkie i zwraca listę Future', 'Zwraca listę od razu, bez czekania', 'Zwraca pierwszy wynik', 'Wykonuje zadania w main'], 'Po powrocie każde get() oddaje wynik bez czekania.'),
    24: Q('D', 'Co wypisze:', ['false false', 'true false', 'false true', 'true true'], 'Odwołane zadanie jest też skończone: nic więcej się nie wydarzy.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\nFuture<Integer> future = pool.submit(() -> {\n    Thread.sleep(10_000);\n    return 1;\n});\nfuture.cancel(true);\nSystem.out.println(future.isCancelled() + " " + future.isDone());\npool.close();')),
    25: Q('C', 'W jakiej kolejności są wyniki z invokeAll()?', ['Od najszybszego', 'Od najmniejszego wyniku', 'Jak zadania na liście', 'W losowej'], 'Możesz więc łączyć zadanie i wynik po indeksie.'),
    26: Q('C', 'Jedno z zadań w invokeAll() rzuciło wyjątek. Co zrobi invokeAll()?', ['Rzuci go od razu', 'Odwoła pozostałe', 'Zwróci listę, a błąd wyjdzie przy get()', 'Powtórzy zadanie'], 'Reszta działa normalnie. Błąd siedzi w swoim Future.'),
    27: Q('A', 'Trzy serwery mają te same dane. Liczy się szybkość. Co wybrać?', ['invokeAny()', 'invokeAll()', 'Trzy razy get()', 'cancel() na wszystkich'], 'Oddaje pierwszy udany wynik i odwołuje pozostałe zadania.'),
    28: Q('A', 'Co wypisze:', ['IOException', 'ExecutionException', 'RuntimeException', 'nic'], 'getCause() oddaje dokładnie ten wyjątek, który rzuciło zadanie.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<String> future = pool.submit(() -> {\n        throw new java.io.IOException("brak pliku");\n    });\n    try {\n        future.get();\n    } catch (ExecutionException e) {\n        System.out.println(e.getCause().getClass().getSimpleName());\n    }\n}')),
    29: Q('D', 'W invokeAny() pierwsze zadanie po 1 ms rzuca wyjątek, drugie po 50 ms zwraca wynik. Co dostaniesz?', ['Wyjątek pierwszego', 'null', 'Listę obu', 'Wynik drugiego'], 'Liczy się pierwszy sukces. Wyjątek zobaczysz dopiero, gdy padną wszystkie.'),
    30: Q('B', 'Dziesięć zadań, dla każdego get(1, SECONDS) po kolei. Ile najdłużej możesz czekać?', ['1 s', '10 s', '0,1 s', 'Bez końca'], 'Limity się dodają. Ustal jedną chwilę końca i podawaj resztę czasu albo użyj invokeAll() z limitem.'),
    31: Q('B', 'invokeAll(tasks, 2, SECONDS). Co z zadaniami, które nie zdążyły?', ['Trwają dalej', 'Są odwołane', 'Zwracają null', 'Zaczynają od nowa'], 'Ich Future ma isCancelled() równe true, a get() rzuci CancellationException.'),
    32: Q('D', 'Chcesz pokazywać wyniki od razu, gdy są gotowe, a nie w kolejności listy. Co pomoże?', ['invokeAll()', 'Większa pula', 'isDone() bez pętli', 'CompletionService'], 'take() oddaje następne gotowe zadanie. Pierwszy wynik nie czeka na najwolniejszy.'),
    33: Q('A', 'Co wypisze:', ['123', '321', 'różnie', '132'], 'Pierwsze zadanie kończy się ostatnie, ale lista zachowuje kolejność zadań.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(3)) {\n    List<Callable<Integer>> tasks = new ArrayList<>();\n    for (int i = 1; i <= 3; i++) {\n        int number = i;\n        tasks.add(() -> {\n            Thread.sleep(40 - number * 10);\n            return number;\n        });\n    }\n    for (Future<Integer> future : pool.invokeAll(tasks)) System.out.print(future.get());\n}')),
    34: Q('B', 'while (!future.isDone()) { } i potem get(). Co poprawić?', ['Dodać println()', 'Usunąć pętlę, get() samo poczeka', 'Zamienić na isCancelled()', 'Nic'], 'Pusta pętla zajmuje cały rdzeń, a get() po prostu usypia wątek.'),
    35: Q('D', 'Kiedy isDone() ma sens?', ['Przed każdym get()', 'Zamiast obsługi błędów', 'Do przerwania zadania', 'Gdy między sprawdzeniami robisz coś pożytecznego'], 'Np. rysujesz pasek postępu. Samo sprawdzanie w kółko to strata czasu.'),
    36: Q('D', 'Która metoda oddaje wynik bez czekania, a gdy go nie ma, rzuca wyjątek?', ['get()', 'getNow(null)', 'isDone()', 'resultNow()'], 'Jest od Javy 19. Używaj jej, gdy wiesz, że zadanie się udało, np. po sprawdzeniu state().'),
    37: Q('D', 'Zadanie w puli woła get() na innym zadaniu z tej samej puli. Co grozi?', ['Podwójny wynik', 'TimeoutException', 'Nic, tak się robi', 'Wszystkie wątki mogą czekać na siebie'], 'Gdy każdy wątek czeka, nie ma kto wykonać tego, na co czekają. Czekaj poza pulą.'),
    38: Q('B', 'Zadanie zwraca Optional<User>. Co zyskujesz wobec null?', ['Szybsze get()', 'Widać, że wyniku może nie być', 'Brak ExecutionException', 'Mniejszą pulę'], 'Przy null nie wiadomo, czy to „brak danych”, czy wynik zadania Runnable.'),
    39: Q('A', 'Co zwróci cancel(true) na zadaniu już skończonym?', ['false', 'true', 'wynik zadania', 'wyjątek'], 'Nie ma czego odwoływać, a gotowy wynik nadal odbierzesz.'),
    40: Q('C', 'Co wypisze:', ['a', 'wyjątek', 'b', 'null'], 'Pierwsze zadanie pada, więc wygrywa pierwszy udany wynik.', M('static String fail() {\n    throw new IllegalStateException("a");\n}', 'try (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    List<Callable<String>> tasks = List.of(() -> fail(), () -> {\n        Thread.sleep(30);\n        return "b";\n    });\n    System.out.println(pool.invokeAny(tasks));\n}')),
    41: Q('B', 'Zadanie sprawdza Thread.currentThread().isInterrupted() co tysiąc obrotów pętli. Po co?', ['Żeby było szybsze', 'Żeby cancel(true) mogło je zatrzymać', 'Żeby nie zajmować blokady', 'Żeby zwrócić wynik częściowy'], 'Długie liczenie nie rzuca samo InterruptedException. Trzeba zajrzeć do flagi.'),
    42: Q('A', 'Jaki typ ma pool.submit(() -> List.of("a", "b"))?', ['Future<List<String>>', 'List<Future<String>>', 'Future<String>', 'List<String>'], 'Typ z lambdy trafia do środka Future w całości.'),
    43: Q('B', 'Dwa zadania, a trzecie potrzebuje obu wyników. Jak najszybciej?', ['Trzy submit().get() po kolei', 'Dwa submit(), dwa get(), potem trzecie', 'Jedno zadanie robiące wszystko', 'invokeAny() na trzech'], 'Niezależne prace idą naraz, a zależna rusza, gdy dane są gotowe.'),
    44: Q('B', 'Obsługa: catch (Exception e) { return null; } wokół get(). Co jest złe?', ['Nie złapie ExecutionException', 'Błąd, limit i przerwanie wyglądają tak samo', 'get() nie rzuca wyjątków', 'null nie może być wynikiem'], 'Każdy z nich wymaga innej reakcji. Do tego nikt się nie dowie, co się stało.'),
    45: Q('B', 'Czy main widzi wszystko, co zadanie zapisało przed swoim końcem?', ['Nie, każde pole musi być volatile', 'Tak, po powrocie z get()', 'Tylko pola static', 'Tylko zwrócony wynik'], 'Koniec zadania i powrót z get() ustalają kolejność. Bezpieczniej jednak zwracać dane niż zmieniać wspólne.'),
    46: Q('D', 'Zadanie zwraca ArrayList, którą dalej trzyma w polu i zmienia. Co jest nie tak?', ['Future kopiuje listę', 'Lista nie może być wynikiem', 'get() zwróci pustą listę', 'Odbierający ma listę zmienianą w innym wątku'], 'Zwróć kopię albo listę, której nikt już nie zmieni.'),
    47: Q('C', 'Co wypisze:', ['true', 'wyjątek', 'false 5', '5'], 'Skończonego zadania nie da się odwołać, a jego wynik zostaje.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<Integer> future = pool.submit(() -> 5);\n    future.get();\n    System.out.println(future.cancel(true) + " " + future.get());\n}')),
    48: Q('B', 'Tysiąc Future na liście, każdy z dużym wynikiem. Co obserwować?', ['Liczbę rdzeni', 'Zużycie pamięci', 'Nazwy wątków', 'Kolejność importów'], 'Wyniki żyją, dopóki ktoś trzyma Future. Odbieraj je partiami i zapisuj.'),
    49: Q('A', 'Który wyjątek z get() świadczy o błędzie w samym zadaniu?', ['ExecutionException', 'TimeoutException', 'InterruptedException', 'CancellationException'], 'Pozostałe opisują czekanie albo odwołanie, a nie pracę zadania.'),
    50: Q('D', 'Kiedy ponawiać zadanie po błędzie?', ['Zawsze', 'Nigdy', 'Przy błędnych danych', 'Gdy błąd może minąć, np. sieć'], 'Zły numer zamówienia za drugim razem też będzie zły. Ustal też limit prób.'),
    51: Q('D', 'Ponawiasz zadanie „pobierz opłatę”, bo minął limit czekania. Co grozi?', ['Nic', 'ExecutionException', 'Zamknięcie puli', 'Podwójna opłata'], 'Pierwsze mogło się udać, tylko odpowiedź przyszła za późno. Potrzebny jest numer operacji, który wykryje powtórkę.'),
    52: Q('D', 'Co wypisze:', ['SUCCESS', 'CANCELLED', 'RUNNING', 'FAILED'], 'Dzielenie przez zero rzuciło wyjątek, więc zadanie zakończyło się błędem.', M('', 'try (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<Integer> future = pool.submit(() -> 1 / 0);\n    while (!future.isDone()) Thread.sleep(1);\n    System.out.println(future.state());\n}')),
    53: Q('A', 'Serwis A odpowiada w 200 ms, B w 300 ms, a oba są potrzebne. Jaki limit na całość jest rozsądny?', ['Nieco ponad 300 ms, np. 500 ms', '100 ms', '200 ms', 'Żaden'], 'Działają naraz, więc liczy się wolniejszy i mały zapas. Bez limitu awaria B zatrzyma Ciebie.'),
    54: Q('C', 'Czym jest FutureTask?', ['Pulą dla jednego zadania', 'Zadaniem okresowym', 'Zadaniem i Future w jednym obiekcie', 'Wynikiem bez zadania'], 'Można go wykonać przez run() i odebrać przez get(). Liczy najwyżej raz.'),
    55: Q('A', 'Osiem wątków potrzebuje tego samego, wolno liczonego wyniku. Co zapamiętać w mapie?', ['Future, zanim wynik powstanie', 'Dopiero gotowy wynik', 'Numer wątku', 'Czas liczenia'], 'Drugi chętny znajdzie Future i poczeka, zamiast liczyć drugi raz to samo.'),
    56: Q('C', 'Mapa trzyma Future zamiast wyników, a jedno zadanie rzuciło wyjątek. Co zrobić z wpisem?', ['Zostawić na zawsze', 'Zamienić na null', 'Usunąć, by następna próba policzyła od nowa', 'Zamknąć mapę'], 'Inaczej chwilowa awaria sieci zostanie zapamiętana jako stały błąd.'),
    57: Q('A', 'pool.submit(task) rzuca RejectedExecutionException. Co z Future?', ['Nie powstało', 'Ma stan FAILED', 'Ma stan CANCELLED', 'Czeka na otwarcie puli'], 'Zadanie nie zostało przyjęte. To inny przypadek niż błąd w środku zadania.'),
    58: Q('D', 'Lista zadań jest pusta. Co zrobi invokeAny()?', ['Zwróci null', 'Będzie czekać', 'Zwróci Optional.empty()', 'Rzuci IllegalArgumentException'], 'Nie ma z czego wybrać. invokeAll() dla pustej listy zwróci po prostu pustą listę.'),
    59: Q('D', 'Co wypisze:', ['false koniec', 'true', 'false', 'true koniec'], 'cancel(false) nie przerywa trwającego zadania, więc skończyło ono pracę.', M('', 'CountDownLatch started = new CountDownLatch(1);\nString[] text = {""};\ntry (ExecutorService pool = Executors.newFixedThreadPool(1)) {\n    Future<Integer> future = pool.submit(() -> {\n        started.countDown();\n        Thread.sleep(50);\n        text[0] = " koniec";\n        return 1;\n    });\n    started.await();\n    future.cancel(false);\n    System.out.print(future.isCancelled());\n}\nSystem.out.println(text[0]);')),
    60: Q('A', 'Cztery sprawdzenia naraz i jedno już dało false. Co dalej, gdy muszą przejść wszystkie?', ['Odwołać resztę i zwrócić false', 'Poczekać na wszystkie', 'Powtórzyć nieudane', 'Zwrócić true, jeśli reszta przejdzie'], 'Wynik jest już znany. Odbieranie przez CompletionService pozwala poznać go najszybciej.'),
    61: Q('A', 'Która sygnatura pasuje do metody zwracającej wynik dowolnego Future?', ['static <T> T getOrDefault(Future<T> f, T value)', 'static Object getOrDefault(Future f)', 'static T getOrDefault(Future<T> f)', 'static Future<T> getOrDefault(T value)'], 'Bez <T> przed typem zwracanym kompilator nie wie, czym jest T.'),
    62: Q('B', 'catch (ExecutionException e) { throw new RuntimeException(e.getMessage()); } Co stracono?', ['Nic', 'Prawdziwy błąd i jego miejsce w kodzie', 'Tylko nazwę wątku', 'Wynik zadania'], 'Przekaż przyczynę: new RuntimeException("opis", e.getCause()).'),
    63: Q('D', 'Zadanie pobiera stronę bez limitu na samo połączenie, a Ty wołasz get z limitem. Czy to wystarczy?', ['Tak, limit przerwie pobieranie', 'Tak, wątek się zwolni', 'Nie, get() nie ma limitu', 'Nie, zadanie może nadal wisieć'], 'Ustaw limit także w kliencie HTTP. Wtedy wątek puli naprawdę się zwolni.'),
    64: Q('C', 'Ile zadań naraz ruszy z invokeAll() dla 100 zadań w puli 5 wątków?', ['100', '1', '5', '20'], 'invokeAll() tylko je zgłasza i czeka. O liczbie wątków decyduje pula.'),
    65: Q('C', 'Limit 1 s, pula 5 wątków, 100 zadań po 200 ms. Ile zdąży w invokeAll() z limitem?', ['100', '5', 'Około 25', '50'], 'Pięć wątków po pięć zadań na sekundę. Pozostałe zostaną odwołane, zanim ruszą.'),
    66: Q('B', 'Czy jedno Future może odebrać kilka wątków?', ['Nie, tylko ten, kto zgłosił', 'Tak, każdy dostanie ten sam wynik', 'Tak, ale każdy dostanie część wyniku', 'Nie, drugi dostanie null'], 'Dzięki temu wynik można bezpiecznie zapamiętać i udostępnić.'),
    67: Q('C', 'Zadanie zwraca int, a typ to Future<Integer>. Czemu nie Future<int>?', ['int jest za mały na duże wyniki', 'Pula nie zna int', 'Typy proste nie mogą stać w <>', 'Future zmienia int na String'], 'Java sama zamieni int na Integer i z powrotem.'),
    68: Q('D', 'int x = future.get(); a zadanie zwróciło null. Co się stanie?', ['x będzie równe 0', 'Kod się nie skompiluje', 'ExecutionException', 'NullPointerException'], 'null nie da się zamienić na int. Wyjątek pojawi się u odbierającego, a nie w zadaniu.'),
    69: Q('D', 'Która praca najmniej zyska na rozbiciu na Future?', ['Trzy zapytania po 100 ms', 'Zmniejszenie 50 zdjęć', 'Odczyt 20 plików z sieci', 'Dodanie 10 liczb'], 'Przekazanie zadania do innego wątku trwa dłużej niż samo dodawanie.'),
    70: Q('A', 'Po co zapisywać w Map<String, Future<…>> nazwę zadania?', ['Żeby wiedzieć, które się nie udało', 'Żeby były szybsze', 'Bo Future wymaga nazwy', 'Żeby działały po kolei'], 'Sam wyjątek „brak danych” nie powie, czy padła cena, czy opinie.'),
    71: Q('C', 'Co wypisze:', ['wynik', 'null', 'za wolno', 'odwołane'], 'Po 20 ms wyniku jeszcze nie ma, więc działa blok catch.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\nFuture<String> future = pool.submit(() -> {\n    Thread.sleep(5000);\n    return "wynik";\n});\ntry {\n    System.out.println(future.get(20, TimeUnit.MILLISECONDS));\n} catch (TimeoutException e) {\n    System.out.println("za wolno");\n    future.cancel(true);\n}\npool.close();')),
    72: Q('B', 'Zadanie śpi 5 s, get() poddało się po 20 ms, a nikt nie wywołał cancel(true). Kiedy skończy się pool.close()?', ['Od razu, bo limit minął', 'Dopiero po 5 s', 'Po następnych 20 ms', 'Nigdy'], 'close() czeka na trwające zadanie, choć nikt już nie chce jego wyniku.'),
    73: Q('A', 'Serwis opinii padł, ale cena i stan są. Co pokazać na stronie produktu?', ['Cenę i stan, a opinie jako niedostępne', 'Pustą stronę', 'Błąd 500', 'Zeszłoroczne ceny'], 'Każdy wynik obsłuż osobno, żeby mniej ważna część nie zabierała reszty.'),
    74: Q('C', 'Kiedy brak jednego wyniku powinien zatrzymać całość?', ['Zawsze', 'Nigdy', 'Gdy bez niego odpowiedź byłaby błędna', 'Gdy zadanie trwało długo'], 'Np. bez kursu nie policzysz kwoty do zapłaty. Bez opinii strona nadal ma sens.'),
    75: Q('C', 'Łączysz wyniki 4 zadań w jeden. Gdzie to zrobić najprościej?', ['W pierwszym zadaniu', 'We wspólnym polu bez ochrony', 'W wątku, który odbiera get()', 'W konstruktorze puli'], 'Jeden wątek zbiera wszystko, więc nie trzeba niczego chronić.'),
    76: Q('D', 'Dzielisz 10 elementów na 3 zadania po 10 / 3. Co przeoczono?', ['Nic', 'Zadania będą puste', 'Dzielenie przez zero', 'Ostatni element'], '3 razy 3 to 9. Koniec ostatniej części ustaw na długość tablicy.'),
    77: Q('C', 'Suma z części wyszła za duża. Najczęstszy powód?', ['Za dużo wątków', 'Za mała pula', 'Granice zakresów zachodzą na siebie', 'get() wywołane dwa razy'], 'Trzymaj jedną zasadę: początek włącznie, koniec wyłącznie. Koniec jednej części to początek następnej.'),
    78: Q('C', 'Co jest najlepszym testem dla obliczeń podzielonych na zadania?', ['Czas krótszy niż sekunda', 'Brak wyjątku', 'Ten sam wynik co w zwykłej pętli', 'Liczba użytych wątków'], 'Zwykła wersja jest prosta, więc łatwo jej zaufać.'),
    79: Q('C', 'Która para opisuje zadanie i jego uchwyt?', ['Future i Thread', 'Runnable i Callable', 'Callable i Future', 'ExecutorService i Executors'], 'Callable mówi, co zrobić, a Future pozwala odebrać rezultat.'),
    80: Q('B', 'Metoda zwraca Future do wywołującego. Co powinien wiedzieć?', ['Ile wątków ma pula', 'Że get() może czekać i rzucić błąd', 'Jaki jest numer wątku', 'Że wynik jest już gotowy'], 'Prostsze w użyciu bywa zwrócenie gotowego wyniku albo CompletableFuture.'),
    81: Q('D', 'Czego Future nie potrafi?', ['Podać wyniku', 'Odwołać zadania', 'Czekać z limitem', 'Uruchomić następnego kroku po zakończeniu'], 'Trzeba czekać w get(). Reagowanie „gdy gotowe, zrób…” daje CompletableFuture.'),
    82: Q('B', 'Wątek main obsługuje okno programu i woła get() na 5 sekund. Skutek?', ['Okno działa szybciej', 'Okno zamarznie', 'Zadanie się nie uda', 'Nic'], 'Wątek czeka i nie reaguje na kliknięcia. Wynik odbierz w innym wątku i dopiero przekaż do okna.'),
    83: Q('C', 'Zadanie zwraca hasło lub token. Gdzie najłatwiej o wyciek?', ['W nazwie wątku, który liczył', 'W liczbie wątków', 'W logu z wynikiem zadania', 'W metodzie isDone()'], 'Loguj nazwę zadania i czas, a nie zwracane dane.'),
    84: Q('A', 'Zadanie ma dwa możliwe zakończenia: wynik i spodziewany brak danych. Jak to zapisać?', ['Zwrócić rekord lub Optional', 'Zawsze rzucać wyjątek', 'Zwrócić "BRAK" jako zwykły tekst', 'Ustawić pole static'], 'Wyjątek zostaw na awarie. Brak produktu to zwykła odpowiedź.'),
    85: Q('C', 'Co wypisze:', ['2', '0', '1', 'wyjątek'], 'FutureTask po wykonaniu ignoruje następne run().', M('', 'AtomicInteger runs = new AtomicInteger();\nFutureTask<Integer> task = new FutureTask<>(() -> runs.incrementAndGet());\ntask.run();\ntask.run();\nSystem.out.println(runs.get());')),
    86: Q('B', 'Program wypisał „za wolno”, a po minucie w bazie i tak pojawił się zapis z zadania. Czemu?', ['Baza powtórzyła zapis', 'Limit nie zatrzymał zadania', 'get() uruchomiło je drugi raz', 'Pula zapisała wynik'], 'Zadanie pracowało dalej. Po limicie nie zakładaj, że nic się nie stało.'),
    87: Q('B', 'Jak sprawdzić w teście, że zadania działały naraz?', ['Sprawdzić kolejność wyników', 'Niech każde czeka na pozostałe z limitem', 'Policzyć Future', 'Zmierzyć pamięć'], 'Gdyby szły po kolei, nie spotkałyby się np. przy CyclicBarrier i limit by minął.'),
    88: Q('B', 'Zamykasz pulę, potem wołasz get() na Future z listy. Czy to działa?', ['Nie, Future znika z pulą', 'Tak, wyniki zostają w Future', 'Tylko dla pierwszego', 'Nie, będzie CancellationException'], 'try (…) poczekał na wszystkie zadania, więc get() wraca od razu.'),
    89: Q('A', 'shutdownNow() oddało zadania, które nie ruszyły. Co zrobi get() na ich Future?', ['Będzie czekać bez końca', 'Zwróci null', 'Rzuci ExecutionException', 'Uruchomi zadanie'], 'Nikt ich już nie wykona ani nie odwoła. Odwołaj je sam albo czekaj z limitem.'),
    90: Q('C', 'Co zwraca CompletionService.take()?', ['Wynik najkrótszego zadania z listy', 'Pierwsze zgłoszone zadanie', 'Następne gotowe Future', 'Liczbę gotowych zadań'], 'Gdy żadne nie jest gotowe, czeka. Wołaj tyle razy, ile zgłoszono zadań.'),
    91: Q('A', 'Co wypisze:', ['main', 'pool-1-thread-1', 'null', 'wyjątek'], 'call() wywołane bezpośrednio działa w wątku, który je wywołał.', M('', 'Callable<String> task = () -> Thread.currentThread().getName();\nSystem.out.println(task.call());')),
    92: Q('A', 'Wywołujesz take() pięć razy, a zadań było cztery. Skutek?', ['Czekanie bez końca', 'null', 'Piąte zadanie zostanie utworzone', 'Wyjątek'], 'Nic więcej się nie skończy. Liczbę obrotów bierz z listy zadań albo użyj poll() z limitem.'),
    93: Q('D', 'Dwa zadania zmieniają wspólną listę wyników i nic nie zwracają. Jak to uprościć?', ['Dodać trzecie zadanie', 'Użyć volatile', 'Zmniejszyć listę', 'Zwracać wyniki i dodawać je w main'], 'Zadania bez wspólnych danych łatwiej sprawdzić i nie trzeba ich chronić.'),
    94: Q('D', 'Ile wyników może mieć jedno Future?', ['Tyle, ile get()', 'Dwa: wynik i błąd', 'Bez limitu', 'Jeden, na zawsze'], 'Do ciągu wielu wartości użyj BlockingQueue.'),
    95: Q('B', 'Zadanie rzuciło Error, np. StackOverflowError. Co zrobi get()?', ['Zwróci null', 'Rzuci ExecutionException z tym błędem w środku', 'Zakończy JVM', 'Będzie czekać'], 'Pula łapie wszystko, co wyleciało z zadania. Dlatego getCause() ma typ Throwable.'),
    96: Q('B', 'Zadanie śpi, a Ty chcesz je odwołać. Co musi być w jego kodzie?', ['Nic, cancel() zawsze działa', 'Zakończenie po InterruptedException', 'Pętla while (true)', 'Własny Future'], 'Gdy zadanie złapie wyjątek i pójdzie dalej, odwołanie nic nie da.'),
    97: Q('C', 'Raport składa się z 20 części, a trzecia ma błąd. Kiedy najlepiej powiedzieć o tym użytkownikowi?', ['Nigdy', 'Po pierwszym błędzie, bez reszty informacji', 'Na końcu, z listą wszystkich błędów', 'Po każdym poprawnym wyniku'], 'Poprawi wtedy wszystko naraz. Gdy całość i tak nie ma sensu, przerwij od razu.'),
    98: Q('A', 'Gdzie zmierzyć czas samej pracy zadania, bez kolejki?', ['Wewnątrz zadania', 'Od submit() do get()', 'W konstruktorze puli', 'Po zamknięciu puli'], 'Czas od submit() obejmuje też czekanie na wolny wątek. Różnica pokazuje, czy pula nie nadąża.'),
    99: Q('B', 'Recenzja: future.get() bez limitu na zapytaniu do obcego serwisu. Co powiesz?', ['Dobrze, get() ma domyślny limit', 'Dodaj limit i odwołanie', 'Zamień na isDone()', 'Usuń Future'], 'Gdy serwis przestanie odpowiadać, Twoje wątki też staną.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Future liczy w wątku main', 'Zgłoś wszystko, odbieraj z limitem, czytaj getCause()', 'cancel() zawsze zatrzyma zadanie', 'Każde zadanie trzeba powtórzyć'], 'Reszta to wybór: wszystkie wyniki, pierwszy udany czy w kolejności zakończenia.'),
  },
  grafiki: [
    { plik: 'q-kolejnosc', pytania: [10, 16, 43], svg: ['warstwy', { title: 'Trzy zadania po 100 ms',
      alt: 'submit i get w jednej pętli 300 ms, osobno 100 ms, invokeAll 100 ms.',
      rows: [{ name: 'submit().get()', desc: 'następne rusza po odebraniu poprzedniego', tag: '300 ms', tone: 'no' }, { name: 'submit(), potem get()', desc: 'wszystkie pracują naraz', tag: '100 ms', tone: 'ok' }, { name: 'invokeAll()', desc: 'to samo w jednym wywołaniu', tag: '100 ms', tone: 'ok' }], note: 'Zakładamy, że pula ma co najmniej trzy wątki.' }] },
    { plik: 'q-limit', pytania: [4, 20, 63, 72, 86], svg: ['przeplyw', { title: 'Minął limit, a zadanie trwa',
      alt: 'get z limitem, TimeoutException, zadanie nadal zajmuje wątek, cancel(true) je przerywa.',
      steps: [{ code: 'get(2, SECONDS)', lines: ['czekasz', 'dwie sekundy'], tone: 'net' }, { code: 'Timeout', lines: ['przestajesz', 'czekać'], tone: 'host' }, { code: 'zadanie', lines: ['nadal zajmuje', 'wątek puli'], tone: 'no' }, { code: 'cancel(true)', lines: ['prosi zadanie', 'o koniec'], tone: 'ok' }],
      note: 'Porzucone zadania potrafią zająć całą pulę.' }] },
    { plik: 'q-wybor', pytania: [23, 27, 32, 90], svg: ['warstwy', { title: 'Jak odebrać wiele wyników?',
      alt: 'invokeAll wszystkie w kolejności listy, invokeAny pierwszy udany, CompletionService w kolejności zakończenia.',
      rows: [{ name: 'invokeAll()', desc: 'potrzebuję wszystkich, w kolejności zadań', tag: 'cała lista', tone: 'net' }, { name: 'invokeAny()', desc: 'wystarczy jeden, najszybszy udany', tag: 'jeden wynik', tone: 'ok' }, { name: 'CompletionService', desc: 'pokazuję każdy, gdy tylko jest gotowy', tag: 'po kolei', tone: 'vio' }], note: 'Wszystkie działają na zwykłej puli wątków.' }] },
    { plik: 'q-stany', pytania: [7, 24, 39, 52], svg: ['warstwy', { title: 'Stan zadania',
      alt: 'RUNNING isDone false, SUCCESS, FAILED i CANCELLED isDone true.',
      rows: [{ name: 'RUNNING', desc: 'czeka w kolejce albo pracuje', tag: 'isDone false', tone: 'host' }, { name: 'SUCCESS', desc: 'get() zwraca wynik', tag: 'isDone true', tone: 'ok' }, { name: 'FAILED', desc: 'get() rzuca ExecutionException', tag: 'isDone true', tone: 'no' }, { name: 'CANCELLED', desc: 'get() rzuca CancellationException', tag: 'isDone true', tone: 'vio' }], note: 'Ze stanu skończonego nie ma powrotu.' }] },
    { plik: 'q-wspolnykoniec', pytania: [30, 31, 65], svg: ['warstwy', { title: 'Sześć wolnych zadań, limit 50 ms',
      alt: 'Limit na każde get 300 ms, wspólny koniec 50 ms, invokeAll z limitem 50 ms.',
      rows: [{ name: 'limit przy każdym get()', desc: '50 + 50 + 50 + 50 + 50 + 50', tag: '300 ms', tone: 'no' }, { name: 'wspólny koniec', desc: 'przed każdym get() liczysz resztę czasu', tag: '50 ms', tone: 'ok' }, { name: 'invokeAll() z limitem', desc: 'limit na wszystkie, reszta odwołana', tag: '50 ms', tone: 'ok' }], note: 'Użytkownika obchodzi czas całości.' }] },
  ],
};
