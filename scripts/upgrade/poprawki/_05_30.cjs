// 05/30 ThreadLocal
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', EXE = C + 'Executor', AI = C + 'atomic.AtomicInteger', CF = C + 'CompletableFuture', CHM = C + 'ConcurrentHashMap', MAP = 'util.Map', SDF = 'text.SimpleDateFormat', CDL = C + 'CountDownLatch', CQ = C + 'ConcurrentLinkedQueue', QU = 'util.Queue', SET = 'util.Set';
const START = `static Thread start(Runnable task) {
    Thread thread = new Thread(task);
    thread.start();
    return thread;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const USER = 'static final ThreadLocal<String> USER = new ThreadLocal<>();';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Do tej pory pilnowaliśmy wspólnych danych. Można też zrobić odwrotnie: dać każdemu wątkowi **własny egzemplarz**. Służy do tego `ThreadLocal`. Zobaczysz, do czego się przydaje i czemu w puli wątków trzeba po nim sprzątać.' },
    { naglowek: 'Czym jest ThreadLocal', nowyNaglowek: 'Zmienna, którą każdy wątek ma swoją', tekst: 'Pole jest jedno, ale każdy wątek widzi w nim inną wartość. `set()` zmienia tylko wartość bieżącego wątku, `get()` tylko ją czyta, a `remove()` ją usuwa. Skoro nic nie jest wspólne, **blokada nie jest potrzebna**.' },
    { naglowek: 'ThreadLocal jako szuflada z etykietą wątku', nowyNaglowek: 'Szafka na basenie', tekst: 'Każdy pływak dostaje własną szafkę i nie widzi cudzej. Gdy wychodzi, powinien ją opróżnić. Jeśli zostawi okulary, znajdzie je **następna osoba** z tym samym numerem. Tak samo jest z wątkiem w puli.' },
    { naglowek: 'Jeden ThreadLocal, wiele niezależnych wartości', nowyNaglowek: 'Jedno pole, wiele wartości', tekst: 'Każdy wątek pyta to samo pole i dostaje swoją odpowiedź:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'USER.get() w trzech wątkach',
      alt: 'Wątek 1 dostaje Ala, wątek 2 Olek, wątek 3 null, bo nic nie ustawił.',
      rows: [{ name: 'wątek 1', desc: 'wcześniej USER.set("Ala")', tag: '"Ala"', tone: 'net' }, { name: 'wątek 2', desc: 'wcześniej USER.set("Olek")', tag: '"Olek"', tone: 'vio' }, { name: 'wątek 3', desc: 'nic nie ustawił', tag: 'null', tone: 'brak' }], note: 'set() w jednym wątku nigdy nie zmienia tego, co widzi drugi.' }] } },
    { naglowek: 'Każdy wątek widzi tylko swoją wartość', nowyNaglowek: 'Praktyka: ustaw, użyj, usuń', tekst: 'Wartość początkową podasz przez `withInitial()`. Każdy wątek dostanie ją osobno:', kod: `static final ThreadLocal<Integer> COUNT = ThreadLocal.withInitial(() -> 0);

COUNT.set(5);
COUNT.get();    // 5 w tym wątku, 0 w każdym innym
COUNT.remove();
COUNT.get();    // znowu 0` },
    { naglowek: 'Praktyczny przypadek: per-wątkowy SimpleDateFormat', nowyNaglowek: 'Praktyka: obiekt, którego nie wolno dzielić', tekst: 'Stary `SimpleDateFormat` myli daty, gdy używają go dwa wątki naraz. Własny egzemplarz na wątek to naprawia:', kod: `static final ThreadLocal<SimpleDateFormat> FORMAT =
        ThreadLocal.withInitial(() -> new SimpleDateFormat("yyyy-MM-dd"));

String text = FORMAT.get().format(date);

// W nowym kodzie prościej: DateTimeFormatter można dzielić
DateTimeFormatter.ISO_LOCAL_DATE.format(LocalDate.now());` },
    { naglowek: 'Jak bezpiecznie używać ThreadLocal w puli wątków', nowyNaglowek: 'Praktyka: kto wysłał to żądanie?', tekst: 'Serwer ustawia użytkownika raz, a metody głębiej czytają go bez dodatkowego parametru:', kod: `void handle(Request request) {
    USER.set(request.user());
    try {
        service.process();  // w środku: log(USER.get() + " kupuje")
    } finally {
        USER.remove();      // zawsze, także po wyjątku
    }
}` },
    { naglowek: 'Ryzyko: wycieki pamięci i danych w pulach wątków', nowyNaglowek: 'Czemu remove() jest tak ważne?', tekst: 'Wątek z puli obsługuje wiele zadań. Co zostawi pierwsze, zobaczy następne:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Jeden wątek puli, dwa żądania',
      alt: 'Żądanie Ali ustawia użytkownika, kończy się bez remove, żądanie Olka na tym samym wątku widzi Alę.',
      steps: [{ code: 'żądanie Ali', lines: ['set("Ala")'], tone: 'net' }, { code: 'koniec', lines: ['brak', 'remove()'], tone: 'host' }, { code: 'żądanie Olka', lines: ['ten sam', 'wątek'], tone: 'vio' }, { code: 'get()', lines: ['"Ala",', 'cudze dane!'], tone: 'no' }],
      note: 'Zostaje też pamięć: wartość żyje tak długo, jak wątek.' }] } },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Zalogowany użytkownik w Springu.\n- Numer żądania dopisywany do każdej linii logu (MDC).\n- Bieżąca transakcja bazy danych.\n- `ThreadLocalRandom`, czyli osobne losowanie dla każdego wątku.' },
    { naglowek: 'Pułapka: brak remove() w puli wątków', nowyNaglowek: 'Pułapki', tekst: '- Brak `remove()`: cudze dane i zajęta pamięć.\n- Nowy wątek **nie widzi** wartości. `supplyAsync()` i zadania w puli gubią użytkownika.\n- `new ThreadLocal<Integer>()` zwraca `null`, a zamiana na `int` kończy się wyjątkiem.\n- Jeden obiekt włożony w dwóch wątkach nadal jest wspólny.\n- Ukryta zależność: metoda działa tylko wtedy, gdy ktoś wcześniej ustawił wartość.' },
    { naglowek: 'Brak remove() — przeciek między zadaniami w puli', nowyNaglowek: 'Źle: nikt nie sprząta', tekst: 'Po wyjątku `remove()` też się nie wykona:', kod: `USER.set(request.user());
service.process();
USER.remove(); // process() rzuciło wyjątek? tu nie dojdzie` },
    { naglowek: 'Naprawa: remove() w finally', nowyNaglowek: 'Nowsze rozwiązanie: ScopedValue', tekst: 'Od Javy 25 jest `ScopedValue`. Wartość istnieje tylko w podanym kodzie i znika sama:', kod: `static final ScopedValue<String> USER = ScopedValue.newInstance();

ScopedValue.where(USER, "Ala").run(() -> {
    process();  // USER.get() zwraca "Ala"
});             // tu wartości już nie ma, nie trzeba remove()` },
    { naglowek: 'Katalog metod: ThreadLocal<T>', nowyNaglowek: 'Metody w skrócie', tekst: 'Na co dzień wystarczą cztery pierwsze:', kod: `ThreadLocal.withInitial(() -> 0) // każdy wątek zaczyna od 0
get()                            // wartość bieżącego wątku
set(x)                           // zmień ją
remove()                         // usuń, następne get() da wartość początkową

new InheritableThreadLocal<>()   // nowy wątek dostaje wartość twórcy` },
    { naglowek: 'Kiedy używać ThreadLocal', nowyNaglowek: 'Kiedy użyć?', tekst: '- **Zwykły parametr metody** jest najprostszy. Zacznij od niego.\n- `ThreadLocal` pomaga, gdy coś dotyczy całego żądania i potrzebuje tego wiele warstw: użytkownik, numer żądania.\n- Nadaje się też na drogi obiekt, którego nie wolno dzielić.\n- Do liczenia czegoś dla całego programu się **nie nadaje**.' },
    { naglowek: 'Podsumowanie', tekst: '`ThreadLocal` daje każdemu wątkowi własną wartość. W puli ustawiaj ją na początku zadania i usuwaj w `finally`. Do nowego wątku trzeba ją przekazać samemu. W nowym kodzie sprawdź, czy nie wystarczy parametr albo `ScopedValue`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Trzy wątki ustawiają w tym samym ThreadLocal wartości 10, 20 i 30, śpią 50 ms i odczytują. Sprawdź wyniki oraz to, co widzi main.', hint: 'withInitial(() -> 0). Wyniki zapisz do tablicy, każdy wątek do swojej komórki.', solution: imp('util.Arrays') + START + `static final ThreadLocal<Integer> VALUE = ThreadLocal.withInitial(() -> 0);

` + main(`int[] seen = new int[3];
Thread[] threads = new Thread[3];
for (int i = 0; i < 3; i++) {
    int me = i;
    threads[i] = start(() -> {
        VALUE.set((me + 1) * 10);
        try {
            Thread.sleep(50); // inni w tym czasie ustawiają swoje
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        seen[me] = VALUE.get();
    });
}
for (Thread thread : threads) thread.join();
System.out.println(Arrays.toString(seen)); // [10, 20, 30]
System.out.println("main: " + VALUE.get()); // 0`, 'InterruptedException') },
    2: { prompt: 'Utwórz ThreadLocal<Integer> bez wartości początkowej. Co zwróci get()? Co się stanie, gdy przypiszesz wynik do int? Napraw przez withInitial().', hint: 'null zamieniany na int rzuca NullPointerException.', solution: main(`ThreadLocal<Integer> empty = new ThreadLocal<>();
System.out.println(empty.get()); // null
try {
    int number = empty.get();
    System.out.println(number);
} catch (NullPointerException e) {
    System.out.println("null nie da się zamienić na int");
}
ThreadLocal<Integer> safe = ThreadLocal.withInitial(() -> 0);
int number = safe.get();
System.out.println(number); // 0`, '') },
    3: { prompt: 'Cztery wątki po 5000 razy czytają datę tym samym SimpleDateFormat. Policz złe wyniki i wyjątki. Porównaj z osobnym egzemplarzem na wątek i z DateTimeFormatter.', hint: 'Zamień tekst na datę i z powrotem na tekst. Wynik powinien być taki sam.', solution: imp(SDF, 'text.ParseException', 'time.LocalDate', 'time.format.DateTimeFormatter', AI) + START + `interface RoundTrip {
    String apply(String text) throws ParseException;
}

static int errors(RoundTrip roundTrip) throws InterruptedException {
    AtomicInteger errors = new AtomicInteger();
    Thread[] threads = new Thread[4];
    for (int i = 0; i < 4; i++) {
        String text = "202" + i + "-0" + (i + 1) + "-15";
        threads[i] = start(() -> {
            for (int j = 0; j < 5000; j++) {
                try {
                    if (!roundTrip.apply(text).equals(text)) errors.incrementAndGet();
                } catch (Exception e) { // także NumberFormatException z pomieszanych danych
                    errors.incrementAndGet();
                }
            }
        });
    }
    for (Thread thread : threads) thread.join();
    return errors.get();
}

` + main(`SimpleDateFormat shared = new SimpleDateFormat("yyyy-MM-dd");
ThreadLocal<SimpleDateFormat> own = ThreadLocal.withInitial(() -> new SimpleDateFormat("yyyy-MM-dd"));
DateTimeFormatter modern = DateTimeFormatter.ISO_LOCAL_DATE;
System.out.println("wspólny: błędów " + errors(text -> shared.format(shared.parse(text)))); // tysiące
System.out.println("własny: błędów " + errors(text -> own.get().format(own.get().parse(text)))); // 0
System.out.println("DateTimeFormatter: błędów " + errors(text -> modern.format(LocalDate.parse(text, modern)))); // 0`, 'InterruptedException') },
    4: { prompt: 'Sprawdź, czym różni się remove() od set(null), gdy ThreadLocal ma wartość początkową. Policz też, ile razy uruchomiła się funkcja z withInitial().', hint: 'Licznik zwiększaj w środku withInitial().', solution: main(`int[] created = {0};
ThreadLocal<String> name = ThreadLocal.withInitial(() -> {
    created[0]++;
    return "nieznany";
});
System.out.println("utworzone " + created[0]); // 0: jeszcze nikt nie pytał
System.out.println(name.get() + ", " + name.get()); // nieznany, nieznany
System.out.println("utworzone " + created[0]); // 1: drugie get() dostało to samo

name.set(null);
System.out.println("po set(null): " + name.get()); // null, to też jest ustawiona wartość
name.remove();
System.out.println("po remove(): " + name.get()); // nieznany
System.out.println("utworzone " + created[0]); // 2`, '') },
    5: { prompt: 'Pula ma jeden wątek. Pierwsze zadanie ustawia użytkownika „Ala” i kończy się bez sprzątania. Drugie nic nie ustawia i odczytuje wartość. Co zobaczy?', hint: 'submit() i get(), żeby zadania szły po kolei.', solution: imp(EX, ES) + `static final ThreadLocal<String> USER = new ThreadLocal<>();

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    pool.submit(() -> USER.set("Ala")).get();
    String seen = pool.submit(() -> USER.get()).get();
    System.out.println("drugie zadanie widzi: " + seen); // Ala, choć to inny klient
}
System.out.println("main widzi: " + USER.get()); // null`) },
    6: { prompt: 'Napisz withUser(użytkownik, zadanie), które ustawia wartość i zawsze ją usuwa. Sprawdź w puli z jednym wątkiem, że nic nie zostaje, nawet gdy zadanie rzuci wyjątek.', hint: 'try/finally. Wyjątek z submit() odbierzesz przez get() jako ExecutionException.', solution: imp(EX, ES, C + 'ExecutionException') + `static final ThreadLocal<String> USER = new ThreadLocal<>();

static void withUser(String user, Runnable task) {
    USER.set(user);
    try {
        task.run();
    } finally {
        USER.remove();
    }
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    pool.submit(() -> withUser("Ala", () -> System.out.println("pracuje " + USER.get()))).get(); // Ala
    System.out.println("potem: " + pool.submit(() -> USER.get()).get()); // null
    try {
        pool.submit(() -> withUser("Olek", () -> {
            throw new IllegalStateException("awaria u " + USER.get());
        })).get();
    } catch (ExecutionException e) {
        System.out.println(e.getCause().getMessage()); // awaria u Olek
    }
    System.out.println("po awarii: " + pool.submit(() -> USER.get()).get()); // null
}`) },
    7: { prompt: 'Każdy z 3 wątków dodaje 5 tekstów do własnej listy z ThreadLocal. Pokaż, że listy się nie mieszają. Potem zbierz wszystkie teksty w main. Czemu main nie może po prostu odczytać tych list?', hint: 'Wątek musi sam przekazać gotową listę, np. do ConcurrentLinkedQueue.', solution: imp(LI, AL, QU, CQ) + START + `static final ThreadLocal<List<String>> LINES = ThreadLocal.withInitial(() -> new ArrayList<>());

` + main(`Queue<List<String>> results = new ConcurrentLinkedQueue<>();
Thread[] threads = new Thread[3];
for (int i = 0; i < 3; i++) {
    int me = i;
    threads[i] = start(() -> {
        for (int j = 0; j < 5; j++) LINES.get().add("w" + me);
        results.add(LINES.get()); // oddaję gotową i już jej nie zmieniam
    });
}
for (Thread thread : threads) thread.join();
for (List<String> lines : results) {
    System.out.println(lines.size() + " wpisów, różnych " + lines.stream().distinct().count()); // 5, 1
}
System.out.println("razem " + results.stream().mapToInt(x -> x.size()).sum()); // 15
System.out.println("w main: " + LINES.get()); // [], bo main ma własną, nową listę`, 'InterruptedException') },
    8: { prompt: 'Napisz getOrDefault(ThreadLocal<T>, T), które dla braku wartości zwraca domyślną i niczego nie ustawia. Sprawdź przed set(), po nim i po remove().', hint: 'Samo get() dla pustego ThreadLocal zwraca null.', solution: `static <T> T getOrDefault(ThreadLocal<T> local, T fallback) {
    T value = local.get();
    return value != null ? value : fallback;
}

` + main(`ThreadLocal<String> language = new ThreadLocal<>();
System.out.println(getOrDefault(language, "pl")); // pl
System.out.println(language.get());               // null, nic nie zapamiętaliśmy
language.set("en");
System.out.println(getOrDefault(language, "pl")); // en
language.remove();
System.out.println(getOrDefault(language, "pl")); // pl
// withInitial() daje podobny efekt, ale jedną wartość domyślną dla wszystkich miejsc.`, '') },
    9: { prompt: 'main ustawia użytkownika i uruchamia: nowy wątek, supplyAsync() i zadanie w puli. Sprawdź, co widzą. Napraw jedno z nich bez zmiany rodzaju ThreadLocal.', hint: 'Odczytaj wartość do zmiennej przed zleceniem zadania. Lambda ją zapamięta.', solution: imp(CF, EX, ES) + START + `static final ThreadLocal<String> USER = new ThreadLocal<>();

` + main(`USER.set("Ala");
start(() -> System.out.println("nowy wątek: " + USER.get())).join(); // null
System.out.println("supplyAsync: " + CompletableFuture.supplyAsync(() -> USER.get()).join()); // null
try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    System.out.println("pula: " + pool.submit(() -> USER.get()).get()); // null
    String user = USER.get(); // tu jeszcze jesteśmy w main
    System.out.println("pula ze zmienną: " + pool.submit(() -> user).get()); // Ala
}`) },
    10: { prompt: 'Cztery wątki liczą po 100 000 zdarzeń. Niech każdy liczy u siebie, a na koniec doda swój wynik do wspólnej sumy. Ile razy dotykasz wspólnej zmiennej?', hint: 'ThreadLocal<int[]> z jedną komórką. Na końcu addAndGet() i remove().', solution: imp(AI) + START + `static final ThreadLocal<int[]> LOCAL = ThreadLocal.withInitial(() -> new int[1]);
static final AtomicInteger TOTAL = new AtomicInteger(), SHARED_WRITES = new AtomicInteger();

static void event() {
    LOCAL.get()[0]++; // tablica jest tylko moja, więc ++ wystarczy
}

static void flush() {
    TOTAL.addAndGet(LOCAL.get()[0]);
    SHARED_WRITES.incrementAndGet();
    LOCAL.remove();
}

` + main(`Thread[] threads = new Thread[4];
for (int i = 0; i < 4; i++) {
    threads[i] = start(() -> {
        for (int j = 0; j < 100_000; j++) event();
        flush();
    });
}
for (Thread thread : threads) thread.join();
System.out.println("razem " + TOTAL.get()); // 400000
System.out.println("dodawań do wspólnej " + SHARED_WRITES.get()); // 4 zamiast 400000
// Zwykłe zliczanie: LongAdder działa podobnie i nie wymaga flush().`, 'InterruptedException') },
    11: { prompt: 'Trzymaj w jednym ThreadLocal rekord Context(użytkownik, numer żądania, start). Trzy wątki przechodzą przez controller() → service() → log() bez parametrów. Sprawdź, że się nie mieszają.', hint: 'Jeden niezmienny rekord zamiast mapy lub trzech osobnych pól.', solution: imp(QU, CQ) + START + `record Context(String user, int request, long started) { }

static final ThreadLocal<Context> CONTEXT = new ThreadLocal<>();
static final Queue<String> LOG = new ConcurrentLinkedQueue<>();

static void controller(String user, int request) {
    CONTEXT.set(new Context(user, request, System.nanoTime()));
    try {
        service();
    } finally {
        CONTEXT.remove();
    }
}

static void service() {
    log("początek");
    log("koniec");
}

static void log(String text) {
    Context context = CONTEXT.get();
    LOG.add("[" + context.request() + " " + context.user() + "] " + text);
}

` + main(`Thread[] threads = {
        start(() -> controller("Ala", 1)),
        start(() -> controller("Olek", 2)),
        start(() -> controller("Ewa", 3))
};
for (Thread thread : threads) thread.join();
LOG.stream().sorted().forEach(line -> System.out.println(line)); // po dwie linie na żądanie, każda z właściwą osobą`, 'InterruptedException') },
    12: { prompt: 'Ukryj ThreadLocal w klasie CurrentUser: open(nazwa) zwraca obiekt zamykany przez try, get() rzuca czytelny wyjątek, gdy nikogo nie ma. Zadbaj o zagnieżdżone użycie.', hint: 'open() zapamiętuje poprzednią wartość, a close() ją przywraca albo usuwa.', solution: `static final class CurrentUser {
    private static final ThreadLocal<String> USER = new ThreadLocal<>();

    interface Scope extends AutoCloseable {
        @Override
        void close(); // bez wyjątku sprawdzanego
    }

    static Scope open(String name) {
        String previous = USER.get();
        USER.set(name);
        return () -> {
            if (previous == null) USER.remove();
            else USER.set(previous);
        };
    }

    static String get() {
        String user = USER.get();
        if (user == null) throw new IllegalStateException("brak zalogowanego użytkownika");
        return user;
    }
}

` + main(`try (var outer = CurrentUser.open("Ala")) {
    System.out.println(CurrentUser.get()); // Ala
    try (var inner = CurrentUser.open("admin")) {
        System.out.println(CurrentUser.get()); // admin
    }
    System.out.println(CurrentUser.get()); // Ala
}
try {
    CurrentUser.get();
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // brak zalogowanego użytkownika
}`, '') },
    13: { prompt: 'Zmierz 50 000 formatowań daty: nowy SimpleDateFormat za każdym razem, egzemplarz z ThreadLocal i wspólny DateTimeFormatter.', hint: 'Najpierw rozgrzewka. Sumuj długości wyników, żeby Java nie pominęła pracy.', solution: imp(SDF, 'util.Date', 'time.LocalDate', 'time.format.DateTimeFormatter', 'util.function.Supplier') + `static long millis(Supplier<String> format) {
    long begin = System.nanoTime();
    long length = 0;
    for (int i = 0; i < 50_000; i++) length += format.get().length();
    if (length != 500_000) throw new IllegalStateException("zły wynik");
    return (System.nanoTime() - begin) / 1_000_000;
}

` + main(`Date date = new Date();
LocalDate today = LocalDate.now();
ThreadLocal<SimpleDateFormat> own = ThreadLocal.withInitial(() -> new SimpleDateFormat("yyyy-MM-dd"));
DateTimeFormatter modern = DateTimeFormatter.ISO_LOCAL_DATE;
for (int round = 0; round < 2; round++) { // pierwsza runda to rozgrzewka
    long created = millis(() -> new SimpleDateFormat("yyyy-MM-dd").format(date));
    long reused = millis(() -> own.get().format(date));
    long shared = millis(() -> modern.format(today));
    if (round == 1) System.out.println("nowy " + created + " ms, ThreadLocal " + reused + " ms, DateTimeFormatter " + shared + " ms");
}
// ThreadLocal oszczędza tworzenie obiektów, ale nowa klasa nie wymaga żadnej sztuczki.`, '') },
    14: { prompt: 'Sprawdź InheritableThreadLocal: co widzi wątek utworzony po set(), czy zobaczy późniejszą zmianę rodzica i co się stanie w puli z jednym, używanym ponownie wątkiem.', hint: 'Wartość kopiowana jest w chwili tworzenia wątku. Pula tworzy wątek raz.', solution: imp(EX, ES) + `static final InheritableThreadLocal<String> USER = new InheritableThreadLocal<>();

` + main(`USER.set("Ala");
Thread child = new Thread(() -> System.out.println("dziecko: " + USER.get()));
USER.set("Olek"); // za późno: dziecko już powstało
child.start();
child.join(); // dziecko: Ala

try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    USER.set("Ewa");
    System.out.println("pula 1: " + pool.submit(() -> USER.get()).get()); // Ewa, wątek właśnie powstał
    USER.set("Jan");
    System.out.println("pula 2: " + pool.submit(() -> USER.get()).get()); // nadal Ewa!
}
// W puli InheritableThreadLocal daje przypadkową, starą wartość. Przekazuj ją jawnie.`) },
    15: { prompt: 'Trzy żądania w puli piszą po 3 linie logu, a każda linia ma numer żądania wstawiony automatycznie. Sprawdź, że da się wybrać z logu wszystkie linie jednego żądania.', hint: 'Metoda log(tekst) sama dokleja REQUEST.get().', solution: imp(EX, ES, QU, CQ) + `static final ThreadLocal<String> REQUEST = ThreadLocal.withInitial(() -> "-");
static final Queue<String> LOG = new ConcurrentLinkedQueue<>();

static void log(String text) {
    LOG.add(REQUEST.get() + " " + text);
}

static void handle(String request) {
    REQUEST.set(request);
    try {
        log("odebrano");
        log("zapisano w bazie");
        log("wysłano odpowiedź");
    } finally {
        REQUEST.remove();
    }
}

` + main(`log("start serwera"); // poza żądaniem
try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    for (String request : new String[]{"r-101", "r-102", "r-103"}) pool.execute(() -> handle(request));
}
System.out.println("wszystkich linii " + LOG.size()); // 10
LOG.stream().filter(line -> line.startsWith("r-102")).forEach(line -> System.out.println(line)); // 3 linie po kolei
System.out.println(LOG.peek()); // - start serwera`, '') },
    16: { prompt: 'Zrób transakcję na ThreadLocal: begin(), add(operacja), commit(), rollback(). Dwa wątki działają naraz: jeden zatwierdza, drugi wycofuje. add() bez begin() ma rzucić wyjątek.', hint: 'Lista operacji w ThreadLocal. Zatwierdzone trafiają do wspólnej, bezpiecznej listy.', solution: imp(LI, AL, C + 'CopyOnWriteArrayList') + START + `static class Transaction {
    private static final ThreadLocal<List<String>> CURRENT = new ThreadLocal<>();
    static final List<String> DATABASE = new CopyOnWriteArrayList<>();

    static void begin() {
        if (CURRENT.get() != null) throw new IllegalStateException("transakcja już trwa");
        CURRENT.set(new ArrayList<>());
    }

    static void add(String operation) {
        current().add(operation);
    }

    static void commit() {
        DATABASE.addAll(current()); // wszystko naraz
        CURRENT.remove();
    }

    static void rollback() {
        CURRENT.remove(); // operacje znikają
    }

    private static List<String> current() {
        List<String> operations = CURRENT.get();
        if (operations == null) throw new IllegalStateException("najpierw begin()");
        return operations;
    }
}

` + main(`Thread good = start(() -> {
    Transaction.begin();
    Transaction.add("pobierz 100");
    Transaction.add("wpłać 100");
    Transaction.commit();
});
Thread bad = start(() -> {
    Transaction.begin();
    Transaction.add("pobierz 999");
    Transaction.rollback();
});
good.join();
bad.join();
System.out.println(Transaction.DATABASE); // [pobierz 100, wpłać 100]
try {
    Transaction.add("bez początku");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // najpierw begin()
}`, 'InterruptedException') },
    17: { prompt: 'Cztery wątki losują po 2 mln liczb: raz ze wspólnego Random, raz z ThreadLocalRandom. Zmierz czas. Czemu wspólny jest wolny, choć poprawny?', hint: 'Random używa jednej zmiennej atomowej. Wątki ciągle się o nią zderzają.', solution: imp('util.Random', C + 'ThreadLocalRandom', 'util.function.IntSupplier') + START + `static volatile long sink;

static long millis(IntSupplier random) throws InterruptedException {
    long begin = System.nanoTime();
    Thread[] threads = new Thread[4];
    for (int i = 0; i < 4; i++) {
        threads[i] = start(() -> {
            long sum = 0;
            for (int j = 0; j < 2_000_000; j++) sum += random.getAsInt();
            sink = sum;
        });
    }
    for (Thread thread : threads) thread.join();
    return (System.nanoTime() - begin) / 1_000_000;
}

` + main(`Random shared = new Random();
System.out.println("wspólny Random: " + millis(() -> shared.nextInt(100)) + " ms");
System.out.println("ThreadLocalRandom: " + millis(() -> ThreadLocalRandom.current().nextInt(100)) + " ms"); // wielokrotnie mniej
// current() wołaj w wątku, który losuje. Nie zapisuj wyniku w polu.`, 'InterruptedException') },
    18: { prompt: 'Napisz test leavesClean(zadanie, local): uruchamia zadanie w puli z jednym wątkiem i sprawdza drugim zadaniem, czy wartość zniknęła. Sprawdź dobre, złe i kończące się wyjątkiem.', hint: 'Jeden wątek gwarantuje, że oba zadania trafią na ten sam.', solution: imp(EX, ES, C + 'ExecutionException') + `static final ThreadLocal<String> USER = new ThreadLocal<>();

static boolean leavesClean(Runnable task, ThreadLocal<?> local) throws InterruptedException, ExecutionException {
    try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
        try {
            pool.submit(task).get();
        } catch (ExecutionException e) {
            // wyjątek zadania nie zwalnia ze sprzątania
        }
        return pool.submit(() -> local.get() == null).get();
    }
}

` + main(`System.out.println("z finally: " + leavesClean(() -> {
    USER.set("Ala");
    try {
        throw new IllegalStateException("awaria");
    } finally {
        USER.remove();
    }
}, USER)); // true
System.out.println("bez remove(): " + leavesClean(() -> USER.set("Ala"), USER)); // false
System.out.println("remove() bez finally: " + leavesClean(() -> {
    USER.set("Ala");
    if (USER.get() != null) throw new IllegalStateException("awaria");
    USER.remove();
}, USER)); // false`) },
    19: { prompt: 'Każde zadanie zbiera kroki we własnym StringBuilder z ThreadLocal, a na końcu oddaje cały opis naraz. Uruchom 3 zadania w 2 wątkach i sprawdź, że opisy są kompletne.', hint: 'Bez remove() trzecie zadanie zaczęłoby od cudzych kroków.', solution: imp(EX, ES, QU, CQ) + `static final ThreadLocal<StringBuilder> STEPS = ThreadLocal.withInitial(() -> new StringBuilder());
static final Queue<String> REPORTS = new ConcurrentLinkedQueue<>();

static void step(String name) {
    if (!STEPS.get().isEmpty()) STEPS.get().append(" → ");
    STEPS.get().append(name);
}

static void order(int number) {
    try {
        step("zamówienie " + number);
        step("płatność");
        step("wysyłka");
        REPORTS.add(STEPS.get().toString()); // kopia jako tekst, a nie sam StringBuilder
    } finally {
        STEPS.remove();
    }
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    for (int i = 1; i <= 3; i++) {
        int number = i;
        pool.execute(() -> order(number));
    }
}
REPORTS.stream().sorted().forEach(report -> System.out.println(report)); // zamówienie 1 → płatność → wysyłka itd.`, '') },
    20: { prompt: 'Użyj dwóch ThreadLocal: użytkownika i licznika zapytań. Pokaż, że remove() na jednym nie rusza drugiego. Potem połącz je w jeden rekord i wyjaśnij, co to daje przy sprzątaniu.', hint: 'Rekord jest niezmienny: zmianę licznika zrób przez set(nowy rekord).', solution: `static final ThreadLocal<String> USER = new ThreadLocal<>();
static final ThreadLocal<Integer> QUERIES = ThreadLocal.withInitial(() -> 0);

record Session(String user, int queries) {
    Session nextQuery() {
        return new Session(user, queries + 1);
    }
}

static final ThreadLocal<Session> SESSION = new ThreadLocal<>();

` + main(`USER.set("Ala");
QUERIES.set(QUERIES.get() + 1);
USER.remove();
System.out.println(USER.get() + ", zapytań " + QUERIES.get()); // null, zapytań 1: o drugim łatwo zapomnieć
QUERIES.remove();

SESSION.set(new Session("Ala", 0));
SESSION.set(SESSION.get().nextQuery());
System.out.println(SESSION.get()); // Session[user=Ala, queries=1]
SESSION.remove(); // jedno wywołanie sprząta wszystko
System.out.println(SESSION.get()); // null`, '') },
    21: { prompt: 'Napisz Security z metodami runAs(użytkownik, role, zadanie), hasRole() i require(rola). Niezalogowany nie ma żadnej roli. Uruchom w puli 3 osoby i jedną bez logowania.', hint: 'Domyślna wartość: gość z pustym zbiorem ról. require() rzuca SecurityException.', solution: imp(EX, ES, SET, QU, CQ) + `static class Security {
    private record Person(String name, Set<String> roles) { }

    private static final Person GUEST = new Person("gość", Set.of());
    private static final ThreadLocal<Person> CURRENT = ThreadLocal.withInitial(() -> GUEST);

    static void runAs(String name, Set<String> roles, Runnable task) {
        CURRENT.set(new Person(name, Set.copyOf(roles)));
        try {
            task.run();
        } finally {
            CURRENT.remove();
        }
    }

    static String name() {
        return CURRENT.get().name();
    }

    static boolean hasRole(String role) {
        return CURRENT.get().roles().contains(role);
    }

    static void require(String role) {
        if (!hasRole(role)) throw new SecurityException(name() + ": brak roli " + role);
    }
}

static final Queue<String> RESULTS = new ConcurrentLinkedQueue<>();

static void deleteOrder() { // głęboko w programie, bez parametru z użytkownikiem
    try {
        Security.require("ADMIN");
        RESULTS.add(Security.name() + ": usunięto");
    } catch (SecurityException e) {
        RESULTS.add(e.getMessage());
    }
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    pool.execute(() -> Security.runAs("Ala", Set.of("ADMIN", "USER"), () -> deleteOrder()));
    pool.execute(() -> Security.runAs("Olek", Set.of("USER"), () -> deleteOrder()));
    pool.execute(() -> Security.runAs("Ewa", Set.of("ADMIN"), () -> deleteOrder()));
    pool.execute(() -> deleteOrder()); // nikt się nie zalogował
}
RESULTS.stream().sorted().forEach(line -> System.out.println(line)); // Ala i Ewa: usunięto, Olek i gość: brak roli`, '') },
    22: { prompt: 'Zadania potrzebują bufora 1 MB. Trzymaj go w ThreadLocal i policz, ile buforów powstało dla 200 zadań w 4 wątkach. Pokaż błąd: zadanie oddaje na zewnątrz sam bufor zamiast kopii.', hint: 'Licznik w withInitial(). Wynik zwróć przez Arrays.copyOf().', solution: imp(EX, ES, AI, 'util.Arrays') + `static final AtomicInteger CREATED = new AtomicInteger();
static final ThreadLocal<byte[]> BUFFER = ThreadLocal.withInitial(() -> {
    CREATED.incrementAndGet();
    return new byte[1_000_000];
});

static byte[] encode(int number, boolean copy) {
    byte[] buffer = BUFFER.get(); // może mieć śmieci po poprzednim zadaniu
    buffer[0] = (byte) number;
    buffer[1] = (byte) (number + 1);
    return copy ? Arrays.copyOf(buffer, 2) : buffer;
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    for (int i = 0; i < 200; i++) {
        int number = i;
        pool.execute(() -> encode(number, true));
    }
}
System.out.println("buforów najwyżej 4: " + (CREATED.get() <= 4)); // true, zamiast 200

byte[] first = encode(1, false), second = encode(5, false);
System.out.println("bez kopii: " + first[0] + " i " + second[0]); // 5 i 5, to ten sam bufor
byte[] third = encode(1, true), fourth = encode(5, true);
System.out.println("z kopią: " + third[0] + " i " + fourth[0]); // 1 i 5`, '') },
    23: { prompt: 'Pula ma 4 wątki, a każde zadanie wkłada do ThreadLocal 5 MB. Po pracy zmierz pamięć, której nie da się odzyskać, bez remove() i z remove(). Pula ma w tym czasie nadal działać.', hint: 'CountDownLatch sprawi, że każdy wątek dostanie jedno zadanie. System.gc() przed pomiarem.', solution: imp(EX, ES, CDL) + `static final ThreadLocal<byte[]> DATA = new ThreadLocal<>();

static long usedMegabytes() throws InterruptedException {
    for (int i = 0; i < 3; i++) {
        System.gc();
        Thread.sleep(20);
    }
    Runtime runtime = Runtime.getRuntime();
    return (runtime.totalMemory() - runtime.freeMemory()) / 1_000_000;
}

static long kept(boolean clean) throws InterruptedException {
    long before = usedMegabytes();
    try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
        CountDownLatch everyone = new CountDownLatch(4), finished = new CountDownLatch(4);
        for (int i = 0; i < 4; i++) {
            pool.submit(() -> {
                DATA.set(new byte[5_000_000]);
                everyone.countDown();
                everyone.await(); // każde zadanie w innym wątku
                if (clean) DATA.remove();
                finished.countDown();
                return null;
            });
        }
        finished.await();
        return usedMegabytes() - before; // zadań już nie ma, wątki czekają na następne
    }
}

` + main(`System.out.println("bez remove(): trzymane około " + kept(false) + " MB"); // 20-25
System.out.println("z remove(): trzymane około " + kept(true) + " MB"); // 0`, 'InterruptedException') },
    24: { prompt: 'Dziesięć zadań w puli zbiera zdarzenia w różnych metodach, każde do własnej listy. W finally lista trafia do wspólnego dziennika jako całość. Sprawdź, że wpisy zadań się nie przeplatają.', hint: 'Dopisywanie całej listy zrób pod jedną blokadą: addAll() w synchronized.', solution: imp(EX, ES, LI, AL) + `record Event(int task, String text) { }

static final ThreadLocal<List<Event>> EVENTS = ThreadLocal.withInitial(() -> new ArrayList<>());
static final List<Event> AUDIT = new ArrayList<>(); // chroni sama siebie

static void run(int task) {
    try {
        EVENTS.get().add(new Event(task, "start"));
        work(task);
        EVENTS.get().add(new Event(task, "koniec"));
    } finally {
        synchronized (AUDIT) {
            AUDIT.addAll(EVENTS.get()); // jedno wejście do blokady na zadanie
        }
        EVENTS.remove();
    }
}

static void work(int task) {
    EVENTS.get().add(new Event(task, "praca"));
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(3)) {
    for (int i = 0; i < 10; i++) {
        int task = i;
        pool.execute(() -> run(task));
    }
}
System.out.println("wpisów " + AUDIT.size()); // 30
boolean together = true;
for (int i = 0; i < AUDIT.size(); i += 3) {
    together &= AUDIT.get(i).task() == AUDIT.get(i + 2).task() && AUDIT.get(i).text().equals("start");
}
System.out.println("każde zadanie w jednym kawałku: " + together); // true`, '') },
    25: { prompt: 'Limit: użytkownik może wysłać 3 żądania. Pokaż, że licznik w ThreadLocal przepuszcza ich więcej, gdy obsługują je 4 wątki po 2 żądania. Napraw wspólną mapą liczników.', hint: 'ConcurrentHashMap.merge() zwraca nową wartość licznika.', solution: imp(MAP, CHM, AI, 'util.function.BooleanSupplier') + START + `static final ThreadLocal<Integer> PER_THREAD = ThreadLocal.withInitial(() -> 0);
static final Map<String, Integer> PER_USER = new ConcurrentHashMap<>();

static boolean allowedWrong() {
    PER_THREAD.set(PER_THREAD.get() + 1); // liczy żądania wątku, a nie użytkownika
    return PER_THREAD.get() <= 3;
}

static boolean allowedRight(String user) {
    return PER_USER.merge(user, 1, Integer::sum) <= 3;
}

static int passed(BooleanSupplier allowed) throws InterruptedException {
    AtomicInteger passed = new AtomicInteger();
    Thread[] threads = new Thread[4];
    for (int i = 0; i < 4; i++) {
        threads[i] = start(() -> {
            for (int j = 0; j < 2; j++) if (allowed.getAsBoolean()) passed.incrementAndGet();
        });
    }
    for (Thread thread : threads) thread.join();
    return passed.get();
}

` + main(`System.out.println("ThreadLocal: przeszło " + passed(() -> allowedWrong())); // 8, limitu nie ma
System.out.println("wspólna mapa: przeszło " + passed(() -> allowedRight("Ala"))); // 3`, 'InterruptedException') },
    26: { prompt: 'Policz, ile razy powstanie „drogi obiekt” z ThreadLocal dla 1000 zadań: w puli 4 wątków i w wątkach wirtualnych. Czemu takie oszczędzanie nie działa przy wirtualnych?', hint: 'Każde zadanie dostaje nowy wątek wirtualny, który nie jest używany ponownie.', solution: imp(EX, ES, AI) + `static int created(ExecutorService executor) {
    AtomicInteger created = new AtomicInteger();
    ThreadLocal<StringBuilder> expensive = ThreadLocal.withInitial(() -> {
        created.incrementAndGet();
        return new StringBuilder(1000);
    });
    try (executor) {
        for (int i = 0; i < 1000; i++) executor.execute(() -> expensive.get().append("x"));
    }
    return created.get();
}

` + main(`System.out.println("pula: najwyżej 4 " + (created(Executors.newFixedThreadPool(4)) <= 4)); // true
System.out.println("wirtualne: " + created(Executors.newVirtualThreadPerTaskExecutor())); // 1000
// ThreadLocal działa poprawnie, ale nic nie oszczędza. Przy milionie wątków
// milion ciężkich obiektów zapełni pamięć. Dziel obiekt bezpieczny dla wątków
// albo trzymaj małą pulę obiektów w kolejce.`, '') },
    27: { prompt: 'Napisz carry(zadanie), które zapamiętuje kontekst bieżącego wątku i odtwarza go tam, gdzie zadanie się wykona. Po zadaniu ma wrócić poprzednia wartość. Sprawdź w puli i w tym samym wątku.', hint: 'Odczyt przed return, ustawienie w środku lambdy, przywrócenie w finally.', solution: imp(EX, ES) + `static final ThreadLocal<String> REQUEST = new ThreadLocal<>();

static Runnable carry(Runnable task) {
    String captured = REQUEST.get(); // wątek zlecający
    return () -> {                   // wątek wykonujący
        String previous = REQUEST.get();
        restore(captured);
        try {
            task.run();
        } finally {
            restore(previous); // sam remove() zepsułby zlecającego, gdy to ten sam wątek
        }
    };
}

private static void restore(String value) {
    if (value == null) REQUEST.remove();
    else REQUEST.set(value);
}

` + main(`try (ExecutorService pool = Executors.newFixedThreadPool(1)) {
    REQUEST.set("r-1");
    pool.submit(carry(() -> System.out.println("w puli: " + REQUEST.get()))).get(); // r-1
    System.out.println("w puli potem: " + pool.submit(() -> REQUEST.get()).get()); // null

    Runnable later = carry(() -> System.out.println("ten sam wątek: " + REQUEST.get()));
    REQUEST.set("r-2");
    later.run(); // r-1, bo tak było przy zlecaniu
    System.out.println("po nim: " + REQUEST.get()); // r-2
    REQUEST.remove();
}`) },
    28: { prompt: 'Zrób Executor, który sam przenosi numer żądania do puli. Użyj go w CompletableFuture: supplyAsync() i thenApplyAsync(). Obsłuż 4 żądania i sprawdź, że każdy krok widział właściwy numer.', hint: 'Executor to jedna metoda execute(Runnable). Opakuj zadanie i przekaż do prawdziwej puli.', solution: imp(EX, ES, EXE, CF, LI, AL) + `static final ThreadLocal<String> REQUEST = new ThreadLocal<>();

static Executor carrying(Executor target) {
    return task -> {
        String captured = REQUEST.get();
        target.execute(() -> {
            REQUEST.set(captured);
            try {
                task.run();
            } finally {
                REQUEST.remove();
            }
        });
    };
}

` + main(`List<CompletableFuture<String>> results = new ArrayList<>();
try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
    Executor executor = carrying(pool);
    for (int i = 1; i <= 4; i++) {
        REQUEST.set("r-" + i);
        results.add(CompletableFuture
                .supplyAsync(() -> "odczyt " + REQUEST.get(), executor)
                .thenApplyAsync(text -> text + ", zapis " + REQUEST.get(), executor));
        REQUEST.remove();
    }
    for (var result : results) System.out.println(result.join()); // odczyt r-1, zapis r-1 itd.
}
// Drugi krok zleca wątek pierwszego, gdy ten ma jeszcze ustawiony numer.
// Jeśli pierwszy skończył wcześniej, zleca go main, też przed remove().`, '') },
    29: { prompt: 'Przepisz kontekst użytkownika na ScopedValue (Java 25). Pokaż zagnieżdżenie, automatyczny koniec i to, co się dzieje bez wartości. Czego nie da się zrobić, a ThreadLocal na to pozwala?', hint: 'ScopedValue.where(USER, "Ala").run(…). isBound() i orElse().', solution: imp('util.NoSuchElementException') + `static final ScopedValue<String> USER = ScopedValue.newInstance();

static void log(String text) {
    System.out.println("[" + USER.orElse("nikt") + "] " + text);
}

` + main(`log("start"); // [nikt]
ScopedValue.where(USER, "Ala").run(() -> {
    log("zakupy"); // [Ala]
    ScopedValue.where(USER, "admin").run(() -> log("korekta")); // [admin]
    log("płatność"); // [Ala], wróciło samo
});
System.out.println("ustawiona: " + USER.isBound()); // false, bez żadnego remove()
try {
    USER.get();
} catch (NoSuchElementException e) {
    System.out.println("brak wartości to wyjątek, a nie null");
}
// Nie ma metody set(): kod w środku nie podmieni wartości temu, kto go wywołał.`, '') },
    30: { prompt: 'Przekaż użytkownika przez trzy metody na trzy sposoby: parametr, ThreadLocal i ScopedValue. Sprawdź, co się dzieje, gdy ktoś zapomni go podać. Który sposób wybierzesz domyślnie?', hint: 'Zapomniany parametr to błąd kompilacji, więc opisz go w komentarzu.', solution: `static final ThreadLocal<String> LOCAL = new ThreadLocal<>();
static final ScopedValue<String> SCOPED = ScopedValue.newInstance();

// 1. parametr: widać, czego metoda potrzebuje
static String a1(String user) { return b1(user); }
static String b1(String user) { return c1(user); }
static String c1(String user) { return "kupuje " + user; }

// 2. ThreadLocal
static String a2() { return b2(); }
static String b2() { return c2(); }
static String c2() { return "kupuje " + LOCAL.get(); }

// 3. ScopedValue
static String a3() { return b3(); }
static String b3() { return c3(); }
static String c3() { return "kupuje " + SCOPED.get(); }

` + main(`System.out.println(a1("Ala"));
LOCAL.set("Ala");
try {
    System.out.println(a2());
} finally {
    LOCAL.remove();
}
System.out.println(ScopedValue.where(SCOPED, "Ala").call(() -> a3()));

System.out.println("zapomniane:");
// a1() bez argumentu nawet się nie skompiluje
System.out.println(a2()); // kupuje null: błąd przeszedł po cichu
try {
    System.out.println(a3());
} catch (java.util.NoSuchElementException e) {
    System.out.println("wyjątek od razu");
}
// Domyślnie parametr. Pozostałe dla danych całego żądania, które przechodzą przez wiele warstw.`) },
  },
  quiz: {
    1: Q('C', 'Co daje ThreadLocal?', ['Jedną wartość wspólną dla wszystkich wątków', 'Blokadę, którą może wziąć tylko jeden wątek', 'Każdemu wątkowi jego własną wartość', 'Wątek, który działa tylko lokalnie'], 'Pole jest jedno, ale get() i set() dotyczą wyłącznie bieżącego wątku.'),
    2: Q('D', 'ThreadLocal.withInitial(() -> 0). Co zwróci pierwsze get() w nowym wątku?', ['null', 'Wartość ustawioną ostatnio w main', 'Wyjątek o braku wartości', '0'], 'Funkcja uruchamia się osobno w każdym wątku, dopiero przy pierwszym odczycie.'),
    3: Q('A', 'Co zwróci get() dla new ThreadLocal<String>(), gdy nic nie ustawiono?', ['null', 'Pusty tekst', 'Wyjątek NoSuchElementException', 'Nazwę bieżącego wątku'], 'Dla liczb jest to groźne: przypisanie null do int rzuci NullPointerException.'),
    4: Q('B', 'Co robi remove()?', ['Usuwa wartości wszystkich wątków', 'Usuwa wartość bieżącego wątku', 'Kasuje pole ThreadLocal z klasy', 'Kończy bieżący wątek i zwalnia jego pamięć'], 'Następne get() znów da wartość początkową albo null. Inne wątki niczego nie zauważą.'),
    5: Q('B', 'Zadanie w puli ustawiło USER i skończyło się bez remove(). Co grozi?', ['Pula przestanie przyjmować zadania', 'Następne zadanie zobaczy cudzego użytkownika', 'Wartość trafi do main', 'Wątek puli zostanie zamknięty'], 'Wątek jest używany ponownie razem ze swoimi wartościami. To poważny błąd bezpieczeństwa.'),
    6: Q('D', 'Gdzie wywołać remove()?', ['Na początku main', 'W konstruktorze klasy z polem', 'Zaraz po set(), zanim ruszy praca', 'W finally, na końcu zadania'], 'Dzięki finally sprzątanie wykona się także po wyjątku.'),
    7: Q('C', 'main ustawił USER i uruchomił nowy wątek. Co zobaczy USER.get() w nowym?', ['Wartość z main', 'Wartość z main, ale tylko do odczytu', 'null', 'Wyjątek'], 'Nowy wątek zaczyna z pustą szafką. Wartość przekaż przez zmienną.'),
    8: Q('C', 'Które użycie ThreadLocal jest typowe?', ['Licznik odwiedzin całej strony', 'Lista wszystkich zamówień sklepu', 'Numer obsługiwanego żądania', 'Połączenie dwóch wątków w jeden'], 'Jedno żądanie obsługuje zwykle jeden wątek, a numer przydaje się w wielu miejscach.'),
    9: Q('B', 'Limit „5 prób logowania na użytkownika” trzymasz w ThreadLocal. Co jest nie tak?', ['ThreadLocal nie przyjmuje liczb', 'Każdy wątek liczy osobno, więc prób będzie więcej', 'Licznik będzie rósł dwa razy szybciej', 'Nic, to dobre rozwiązanie'], 'Żądania tej samej osoby trafiają na różne wątki. Potrzebna jest wspólna mapa liczników.'),
    10: Q('B', 'Czym różni się InheritableThreadLocal?', ['Jest wspólny dla wszystkich wątków', 'Nowy wątek dostaje wartość wątku, który go tworzy', 'Nie trzeba na nim wywoływać set()', 'Działa tylko z wątkami wirtualnymi'], 'Kopia powstaje w chwili tworzenia wątku. Późniejszych zmian rodzica dziecko nie zobaczy.'),
    11: Q('D', 'Czemu get() i set() na ThreadLocal nie wymagają blokady?', ['Bo są oznaczone synchronized', 'Bo pole jest static', 'Bo wartość jest niezmienna', 'Bo każdy wątek dotyka tylko swojej wartości'], 'Bez wspólnych danych nie ma wyścigu.'),
    12: Q('A', 'Co wypisze:', ['7 0', '0 7', '7 7', '0 0'], 'main ma swoje 7, a nowy wątek zaczyna od wartości początkowej.', M('', 'ThreadLocal<Integer> value = ThreadLocal.withInitial(() -> 0);\nvalue.set(7);\nint[] other = new int[1];\nThread thread = new Thread(() -> other[0] = value.get());\nthread.start();\nthread.join();\nSystem.out.println(value.get() + " " + other[0]);')),
    13: Q('D', 'Ile razy uruchomi się funkcja z withInitial(), gdy 3 wątki wywołają get() po 10 razy?', ['30', '1', '10', '3'], 'Raz na wątek, przy pierwszym get(). Potem wątek dostaje tę samą wartość.'),
    14: Q('A', 'Jak zwykle deklaruje się ThreadLocal?', ['private static final', 'Jako zmienną w pętli', 'public i bez final', 'Jako parametr metody'], 'Potrzebne jest jedno pole na cały program. Wartości i tak są osobne dla wątków.'),
    15: Q('C', 'Czemu brak remove() zajmuje pamięć?', ['Bo wartość kopiuje się do każdego wątku', 'Bo ThreadLocal zapisuje dane na dysk', 'Bo wartość żyje tak długo jak wątek puli', 'Bo null zajmuje dużo miejsca'], 'Wątki puli żyją do końca programu, więc 200 wątków może trzymać 200 dużych obiektów.'),
    16: Q('D', 'Co wypisze:', ['null', 'wyjątek', 'nic', 'Ala'], 'To ten sam wątek puli, a pierwsze zadanie nie posprzątało.', M(USER, 'ExecutorService pool = Executors.newFixedThreadPool(1);\npool.submit(() -> USER.set("Ala")).get();\nSystem.out.println(pool.submit(() -> USER.get()).get());\npool.shutdown();')),
    17: Q('D', 'Czemu wspólny SimpleDateFormat psuje daty przy wielu wątkach?', ['Jest za wolny', 'Nie zna strefy czasowej', 'Działa tylko w main', 'Trzyma w sobie częściowe wyniki'], 'Dwa wątki nadpisują sobie wewnętrzne pola. Wynikiem bywa cudza data albo wyjątek.'),
    18: Q('A', 'Nowy kod potrzebuje formatowania dat w wielu wątkach. Co wybrać?', ['Jeden wspólny DateTimeFormatter', 'ThreadLocal z SimpleDateFormat', 'synchronized wokół SimpleDateFormat', 'Nowy SimpleDateFormat w każdej linii'], 'Jest niezmienny, więc można go bezpiecznie dzielić. Pozostałe sposoby to lekarstwa na starą klasę.'),
    19: Q('A', 'Pula z InheritableThreadLocal: drugie zlecenie po zmianie wartości w main. Co zobaczy zadanie?', ['Starą wartość z chwili utworzenia wątku', 'Zawsze najnowszą wartość z main', 'null', 'Obie wartości'], 'Wątek puli powstał raz, przy pierwszym zadaniu. W pulach przekazuj wartość jawnie.'),
    20: Q('C', 'MDC w bibliotekach logowania dopisuje numer żądania do każdej linii. Jak to działa?', ['Czyta numer z nazwy pliku', 'Każda metoda przekazuje numer parametrem', 'Trzyma dane osobno dla każdego wątku', 'Pyta bazę przy każdej linii'], 'Zwykle stoi za tym ThreadLocal, więc w nowym wątku numer znika i trzeba go przenieść.'),
    21: Q('B', 'Metoda z @Async w Springu nie widzi zalogowanego użytkownika. Czemu?', ['Użytkownik się wylogował', 'Działa w innym wątku', 'Spring usuwa użytkowników', 'Brakuje wartości początkowej 0'], 'SecurityContextHolder domyślnie używa ThreadLocal. Przekaż użytkownika parametrem lub skonfiguruj przenoszenie.'),
    22: Q('A', 'Co wypisze:', ['null nieznany', 'nieznany null', 'null null', 'nieznany nieznany'], 'null jest ustawioną wartością. Dopiero remove() przywraca początkową.', M('', 'ThreadLocal<String> name = ThreadLocal.withInitial(() -> "nieznany");\nname.set(null);\nString first = name.get();\nname.remove();\nSystem.out.println(first + " " + name.get());')),
    23: Q('C', 'Dwa wątki robią LOCAL.set(tasksList) z tą samą listą. Czy dodawanie do niej jest bezpieczne?', ['Tak, ThreadLocal ją kopiuje', 'Tak, bo pole jest osobne', 'Nie, oba mają ten sam obiekt', 'Nie, bo listy nie można tam włożyć'], 'Osobne są odnośniki, a nie sam obiekt. W withInitial() twórz nową listę dla każdego.'),
    24: Q('D', 'Metoda głęboko w programie czyta USER.get(). Jaka jest wada wobec parametru?', ['Działa wolniej o sekundę', 'Nie da się jej testować wcale', 'Zajmuje osobny wątek', 'Nie widać, że potrzebuje użytkownika'], 'Kto ją wywoła bez ustawienia, dostanie null. Parametr wymusiłby podanie wartości.'),
    25: Q('A', 'Od czego zacząć przekazywanie użytkownika przez trzy metody?', ['Od zwykłego parametru', 'Od ThreadLocal', 'Od pola static', 'Od pliku tymczasowego'], 'Jest widoczny i działa we wszystkich wątkach. Po ThreadLocal sięgaj, gdy warstw jest dużo.'),
    26: Q('B', 'Jak zwykle przekazać wartość do zadania w puli?', ['Ustawić ThreadLocal w main', 'Odczytać ją do zmiennej i użyć w lambdzie', 'Uśpić main, aż pula ją zobaczy', 'Zmienić nazwę wątku puli'], 'Lambda zapamięta zmienną z chwili zlecania, niezależnie od wątku, który ją wykona.'),
    27: Q('D', 'Co wypisze:', ['3 0', '1 2', '0 0', '1 1'], 'Każdy wątek ma własną listę z jednym elementem.', M('static final ThreadLocal<List<String>> LINES = ThreadLocal.withInitial(() -> new ArrayList<>());', 'int[] sizes = new int[2];\nfor (int i = 0; i < 2; i++) {\n    int me = i;\n    Thread thread = new Thread(() -> {\n        LINES.get().add("x");\n        sizes[me] = LINES.get().size();\n    });\n    thread.start();\n    thread.join();\n}\nSystem.out.println(sizes[0] + " " + sizes[1]);')),
    28: Q('C', 'Jak main może poznać wartość ThreadLocal innego wątku?', ['Przez USER.get(thread)', 'Przez thread.getLocal(USER)', 'Tamten wątek musi mu ją przekazać', 'Przez Thread.currentThread()'], 'Np. zwracając ją z Callable albo wkładając do kolejki. Bezpośredniego dostępu nie ma.'),
    29: Q('C', 'Czym jest ThreadLocalRandom?', ['Wolniejszą wersją Random', 'Losowaniem wątku do pracy', 'Osobnym generatorem liczb dla każdego wątku', 'Generatorem haseł'], 'Wątki nie walczą o wspólny stan, dlatego przy wielu wątkach jest dużo szybszy.'),
    30: Q('A', 'ThreadLocalRandom.current() zapisano w polu static. Co powiesz?', ['Trzeba wołać current() w wątku, który losuje', 'Świetnie, będzie szybciej', 'Trzeba dodać synchronized', 'Trzeba zamienić je na new ThreadLocalRandom()'], 'Metoda przygotowuje generator dla bieżącego wątku. Z polem inne wątki mogą losować te same liczby.'),
    31: Q('D', 'ThreadLocal na drogi bufor, a zadania w wątkach wirtualnych. Co się stanie?', ['Bufor będzie jeden na cały program', 'Program się nie skompiluje', 'Bufor powstanie raz na rdzeń', 'Każde zadanie utworzy nowy bufor'], 'Wątek wirtualny nie jest używany ponownie, więc nie ma czego oszczędzać.'),
    32: Q('A', 'Jaką przewagę ma ScopedValue nad ThreadLocal?', ['Wartość znika sama po wyjściu z kodu', 'Można ją zmieniać z każdego miejsca', 'Jest wspólna dla całego programu', 'Działa w starszych wersjach Javy'], 'Nie da się zapomnieć o sprzątaniu ani podmienić wartości wywołującemu.'),
    33: Q('A', 'Co wypisze:', ['Ala admin Ala', 'Ala admin admin', 'admin admin admin', 'Ala Ala Ala'], 'Zagnieżdżona wartość obowiązuje tylko w środku, potem wraca poprzednia.', M('static final ScopedValue<String> USER = ScopedValue.newInstance();', 'ScopedValue.where(USER, "Ala").run(() -> {\n    System.out.print(USER.get() + " ");\n    ScopedValue.where(USER, "admin").run(() -> System.out.print(USER.get() + " "));\n    System.out.println(USER.get());\n});')),
    34: Q('A', 'Co zrobi ScopedValue.get(), gdy wartości nie ustawiono?', ['Rzuci NoSuchElementException', 'Zwróci null', 'Zwróci pusty tekst', 'Poczeka, aż ktoś ją ustawi'], 'Błąd widać od razu, a nie dopiero, gdy null dotrze do bazy. Sprawdzisz to przez isBound().'),
    35: Q('C', 'Czemu ScopedValue nie ma metody set()?', ['Autorzy o niej zapomnieli', 'Bo wartości są zawsze liczbami', 'Żeby kod w środku nie zmieniał jej innym', 'Bo set() jest zarezerwowane dla kolekcji'], 'Kto ustawił wartość, ma pewność, że do końca będzie taka sama.'),
    36: Q('D', 'Co wypisze:', ['Ala Ala', 'null Ala', 'null null', 'Ala null'], 'Zmienna user została odczytana w main, a USER.get() działa już w innym wątku.', M(USER, 'USER.set("Ala");\nString user = USER.get();\nString first = CompletableFuture.supplyAsync(() -> user).join();\nString second = CompletableFuture.supplyAsync(() -> USER.get()).join();\nSystem.out.println(first + " " + second);')),
    37: Q('A', 'Zapomniano remove(), ale każde zadanie zaczyna od set(). Czy to wystarczy?', ['Dane będą dobre, ale pamięć zostanie zajęta', 'Tak, to w pełni poprawne', 'Nie, set() nie nadpisuje starej wartości', 'Nie, program się nie skompiluje'], 'Wystarczy też jedno zadanie bez set(), by zobaczyło cudze dane. Sprzątaj zawsze.'),
    38: Q('C', 'Pula 200 wątków, w każdym został obiekt 10 MB. Ile pamięci zajęte?', ['10 MB', '200 MB', 'Około 2 GB', 'Nic, Java to posprząta'], '200 · 10 MB. Obiekty są używane z punktu widzenia Javy, bo wątki żyją.'),
    39: Q('B', 'Jak sprawdzić testem, że zadanie po sobie sprząta?', ['Uruchomić je w dwóch pulach', 'Pula z 1 wątkiem i drugie zadanie, które czyta wartość', 'Sprawdzić wartość w main', 'Policzyć wątki po teście'], 'Jeden wątek gwarantuje, że oba zadania trafią w to samo miejsce.'),
    40: Q('C', 'Metoda zmienia USER na „admin”, a na końcu robi remove(). Co, jeśli wcześniej był tam „Ala”?', ['Ala wróci sama', 'Zostanie „admin”', 'Ala przepadnie, trzeba było ją przywrócić', 'remove() rzuci wyjątek'], 'Zapamiętaj poprzednią wartość i ustaw ją w finally. ScopedValue robi to samo za Ciebie.'),
    41: Q('C', 'Co wypisze:', ['0', '3', '1', 'null'], 'Funkcja początkowa działa raz, a potem wątek dostaje zapamiętaną wartość.', M('', 'int[] created = {0};\nThreadLocal<String> local = ThreadLocal.withInitial(() -> {\n    created[0]++;\n    return "x";\n});\nlocal.get();\nlocal.get();\nlocal.get();\nSystem.out.println(created[0]);')),
    42: Q('D', 'ThreadLocal<Integer> COUNT: czy COUNT.set(COUNT.get() + 1) może zgubić dodanie?', ['Tak, jak zwykłe ++ na wspólnym polu', 'Tak, przy ponad 10 wątkach', 'Tak, bo to dwie operacje', 'Nie, nikt inny tej wartości nie zmienia'], 'Każdy wątek zlicza u siebie. Sumę dla całego programu trzeba potem złożyć.'),
    43: Q('A', 'Zliczasz zdarzenia w ThreadLocal. Skąd wziąć sumę ze wszystkich wątków?', ['Każdy wątek na końcu dodaje swój wynik do wspólnego', 'Z COUNT.getAll()', 'Z COUNT.get() w main', 'Z pierwszego wątku'], 'Zwykle prościej użyć LongAdder: w środku też dzieli licznik na części.'),
    44: Q('B', 'Framework trzyma transakcję w ThreadLocal, a Ty zapisujesz dane w nowym wątku. Skutek?', ['Zapis będzie w tej samej transakcji', 'Zapis nie należy do tej transakcji', 'Transakcja się podwoi', 'Baza połączy oba wątki'], 'Po wycofaniu transakcji zapis z drugiego wątku zostanie. Trzymaj całość w jednym wątku.'),
    45: Q('D', 'parallelStream() w obsłudze żądania, a w środku USER.get(). Co zobaczysz?', ['Zawsze użytkownika', 'Zawsze null', 'Wyjątek przy każdym elemencie', 'Raz użytkownika, raz null'], 'Część elementów przetwarza wątek żądania, a część wątki wspólnej puli. Odczytaj wartość przed strumieniem.'),
    46: Q('A', 'Trzy dane żądania: użytkownik, numer, język. Jak je trzymać?', ['Jeden ThreadLocal z rekordem', 'Trzy pola public static', 'Jedna wspólna mapa bez kluczy', 'Trzy osobne pule wątków'], 'Jedno set() i jedno remove(). Przy trzech polach łatwo zapomnieć o jednym.'),
    47: Q('C', 'Co wypisze:', ['Ala', 'puste', 'null', 'wyjątek'], 'remove() w finally wykonuje się mimo wyjątku, więc następne zadanie nic nie zobaczy.', M(USER, 'ExecutorService pool = Executors.newFixedThreadPool(1);\npool.submit(() -> {\n    USER.set("Ala");\n    try {\n        throw new IllegalStateException();\n    } finally {\n        USER.remove();\n    }\n});\nSystem.out.println(pool.submit(() -> USER.get()).get());\npool.shutdown();')),
    48: Q('A', 'Czemu w teście z puli jeden wątek zamiast czterech lepiej pokazuje wyciek ThreadLocal?', ['Drugie zadanie na pewno trafi na ten sam wątek', 'Jeden wątek działa szybciej', 'Cztery wątki nie mają ThreadLocal', 'Pula czterech sama sprząta'], 'Przy czterech błąd pojawia się czasem, zależnie od przydziału zadań.'),
    49: Q('C', 'Użytkownik zgłasza: „czasem widzę cudzy koszyk”. Gdzie szukasz?', ['W kolorach strony', 'W liczbie rdzeni serwera', 'W danych zostawionych w wątku lub polu wspólnym', 'W wersji przeglądarki'], '„Czasem” pasuje do losowego przydziału wątków. Sprawdź brak remove() i zmienne pola w klasach serwisów.'),
    50: Q('C', 'Zwracasz z metody bufor, który trzymasz w ThreadLocal. Co jest groźne?', ['Bufor zniknie po return', 'Bufora nie można zwrócić', 'Następne wywołanie nadpisze oddane dane', 'Java zrobi drugi bufor'], 'Oddaj kopię potrzebnej części. Sam bufor nie powinien wychodzić poza metodę.'),
    51: Q('C', 'Bufor z ThreadLocal pobierasz drugi raz w tym samym wątku. Co w nim jest?', ['Same zera', 'Dane innego wątku', 'Dane z poprzedniego użycia', 'null'], 'Nikt go nie czyści. Zeruj go sam albo pilnuj, ile bajtów jest ważnych.'),
    52: Q('A', 'Które pytanie rozstrzyga, czy ThreadLocal pasuje?', ['Czy wartość dotyczy tylko pracy jednego wątku?', 'Czy wartość jest typu String?', 'Czy program ma ponad 4 rdzenie?', 'Czy metoda jest static?'], 'Jeśli dane mają widzieć inni, potrzebna jest wspólna, chroniona struktura.'),
    53: Q('D', 'Co wypisze:', ['Olek', 'null', 'wyjątek', 'Ala'], 'Dziecko dostało kopię w chwili new Thread(), a zmiana przyszła później.', M('static final InheritableThreadLocal<String> USER = new InheritableThreadLocal<>();', 'USER.set("Ala");\nThread child = new Thread(() -> System.out.println(USER.get()));\nUSER.set("Olek");\nchild.start();\nchild.join();')),
    54: Q('D', 'InheritableThreadLocal z listą: dziecko dodaje element. Czy rodzic to zobaczy?', ['Nie, lista została skopiowana', 'Nie, dziecko ma dostęp tylko do odczytu', 'Tak, ale po zakończeniu dziecka', 'Tak, to ta sama lista'], 'Skopiowany jest odnośnik. Masz więc znowu wspólne dane bez ochrony.'),
    55: Q('B', 'Zadanie w puli czyści ThreadLocal, ale w innej metodzie niż ustawia. Co to utrudnia?', ['Działanie puli', 'Sprawdzenie, czy każda droga kończy się sprzątaniem', 'Kompilację', 'Użycie finally'], 'Najlepiej set(), try i finally widzieć w jednym miejscu, np. w metodzie withUser().'),
    56: Q('D', 'Wątek zwykły (nie z puli) skończył pracę bez remove(). Czy pamięć wycieka?', ['Tak, na zawsze', 'Tak, do restartu komputera', 'Tak, w każdym wątku po trochu', 'Nie, wartości znikają razem z wątkiem'], 'Kłopotem są wątki długo żyjące, głównie te z puli.'),
    57: Q('D', 'Co robi filtr w serwerze, który ustawia numer żądania?', ['Kasuje stare żądania', 'Zmienia numer przy każdej metodzie', 'Czeka na wszystkie żądania', 'Ustawia go na wejściu, a usuwa w finally na wyjściu'], 'Jedno miejsce na początku i na końcu żądania wystarcza dla całego programu.'),
    58: Q('D', 'Co wypisze:', ['wyjątek', '0', '-1', 'null'], 'Bez withInitial() nie ma wartości początkowej.', M('', 'ThreadLocal<Integer> value = new ThreadLocal<>();\nSystem.out.println(value.get());')),
    59: Q('B', 'int x = LOCAL.get(); rzuca NullPointerException. Czemu?', ['LOCAL jest null', 'Wartość jest null i nie da się jej zamienić na int', 'int nie działa w wątkach', 'get() ma błąd'], 'Użyj withInitial(() -> 0) albo zmiennej typu Integer i sprawdzenia.'),
    60: Q('C', 'Czy ThreadLocal przyspieszy każdy program z wieloma wątkami?', ['Tak, usuwa wszystkie blokady', 'Tak, bo wątki działają wtedy lokalnie', 'Nie, pomaga tylko, gdy dane mogą być osobne', 'Nie, zawsze spowalnia dwukrotnie'], 'Gdy wynik musi być wspólny, i tak trzeba go kiedyś złożyć.'),
    61: Q('B', 'Opakowujesz zadanie, by przenieść kontekst. Kiedy odczytać wartość?', ['W środku zadania, w wątku puli', 'Przed zleceniem, w wątku zlecającym', 'Po zakończeniu zadania', 'W finally zadania'], 'W wątku puli wartości jeszcze nie ma. Tam trzeba ją dopiero ustawić.'),
    62: Q('A', 'Co wypisze:', ['r-1 null', 'null r-1', 'r-1 r-1', 'null null'], 'Opakowane zadanie dostało zapamiętaną wartość i po sobie posprzątało.', M('static final ThreadLocal<String> REQUEST = new ThreadLocal<>();\n\nstatic Runnable carry(Runnable task) {\n    String captured = REQUEST.get();\n    return () -> {\n        REQUEST.set(captured);\n        try {\n            task.run();\n        } finally {\n            REQUEST.remove();\n        }\n    };\n}', 'ExecutorService pool = Executors.newFixedThreadPool(1);\nREQUEST.set("r-1");\npool.submit(carry(() -> System.out.print(REQUEST.get() + " "))).get();\npool.submit(() -> System.out.println(REQUEST.get())).get();\npool.shutdown();')),
    63: Q('D', 'Dwa żądania tej samej osoby trafiają naraz na dwa wątki. Czy mają wspólny ThreadLocal?', ['Tak, bo osoba jest ta sama', 'Tak, jeśli serwer jest jeden', 'Nie, chyba że osoba jest zalogowana', 'Nie, każdy wątek ma swoją wartość'], 'Dane, które mają przetrwać między żądaniami, trzymaj w sesji lub bazie.'),
    64: Q('A', 'Pracownik kopiuje projekt i w metodzie set() zapomina o try. Jaki test to wykryje?', ['Zadanie, które rzuca wyjątek po set()', 'Zadanie, które kończy się normalnie', 'Zadanie bez set()', 'Test nazwy klasy'], 'Na drodze bez błędów remove() działa. Dopiero wyjątek je omija.'),
    65: Q('A', 'Serwer reaktywny przerzuca jedno żądanie między wątkami. Co z ThreadLocal?', ['Gubi się przy zmianie wątku', 'Podąża za żądaniem', 'Działa szybciej', 'Zamienia się w parametr'], 'Takie biblioteki mają własny kontekst, np. Reactor Context.'),
    66: Q('A', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'Każdy wątek dostał własny obiekt z withInitial().', M('static final ThreadLocal<Object> LOCAL = ThreadLocal.withInitial(() -> new Object());', 'Object[] other = new Object[1];\nThread thread = new Thread(() -> other[0] = LOCAL.get());\nthread.start();\nthread.join();\nSystem.out.println(LOCAL.get() == other[0]);')),
    67: Q('B', 'Zapis: ThreadLocal.withInitial(() -> SHARED_LIST). Co jest nie tak?', ['withInitial() nie przyjmuje list', 'Każdy wątek dostanie tę samą listę', 'Lista zostanie skopiowana dwa razy', 'Nic, to typowe użycie'], 'Funkcja ma tworzyć nowy obiekt: () -> new ArrayList<>().'),
    68: Q('B', 'Programista ma 15 różnych ThreadLocal w projekcie. Na co wskazuje taka liczba?', ['Na dobrą ochronę danych', 'Na ukryte zależności, które trudno śledzić', 'Na szybki program', 'Na zbyt małą pulę'], 'Połącz dane żądania w jeden rekord, a resztę przekazuj parametrami.'),
    69: Q('C', 'Test metody czytającej CurrentUser.get() kończy się wyjątkiem. Czego brakuje?', ['Połączenia z internetem', 'Drugiego wątku', 'Ustawienia użytkownika przed wywołaniem', 'Klasy Main'], 'To koszt ukrytej zależności: trzeba o niej wiedzieć. Po teście posprzątaj, bo testy dzielą wątek.'),
    70: Q('A', 'Czemu testy uruchamiane razem wpływają na siebie, a osobno przechodzą?', ['Zostawiają wartości w tym samym wątku', 'Mają te same nazwy', 'Używają różnych wersji Javy', 'Sprawdzają za dużo'], 'Metoda sprzątająca po każdym teście powinna wołać remove().'),
    71: Q('C', 'Co wypisze:', ['2 2', '0 0', '2 0', '0 2'], 'Po remove() get() tworzy wartość początkową od nowa.', M('', 'ThreadLocal<int[]> counter = ThreadLocal.withInitial(() -> new int[1]);\ncounter.get()[0]++;\ncounter.get()[0]++;\nint before = counter.get()[0];\ncounter.remove();\nSystem.out.println(before + " " + counter.get()[0]);')),
    72: Q('B', 'Czy ThreadLocal może zastąpić synchronized przy wspólnym saldzie konta?', ['Tak, będzie szybciej', 'Nie, każdy wątek miałby swoje saldo', 'Tak, po dodaniu remove()', 'Nie, bo saldo to liczba'], 'Wpłaty w jednym wątku nie byłyby widoczne w innym. Saldo musi być jedno.'),
    73: Q('B', 'Wątek puli zakończył się przez wyjątek i pula utworzyła nowy. Co z wartościami ThreadLocal?', ['Przejdą na nowy wątek', 'Znikają razem ze starym', 'Trafią do main', 'Zostaną w kolejce'], 'Wartości należą do wątku, a nie do puli. Nie licz jednak na takie sprzątanie.'),
    74: Q('D', 'Gdzie Java fizycznie trzyma wartości ThreadLocal?', ['W pliku tymczasowym', 'W polu static klasy ThreadLocal', 'W bloku synchronized', 'W obiekcie wątku'], 'Dlatego nie trzeba blokady i dlatego żyją tak długo jak on.'),
    75: Q('A', 'Biblioteka każe wywołać Context.clear() po użyciu. Czego można się domyślić?', ['Trzyma dane w ThreadLocal', 'Ma błąd w środku', 'Zapisuje hasła na dysk', 'Działa tylko w main'], 'W puli pominięcie clear() oznacza dane widoczne w następnym zadaniu.'),
    76: Q('B', 'Co wypisze:', ['[a, b]', '[b]', '[a]', '[]'], 'Pierwsze zadanie posprzątało listę, więc drugie zaczyna od nowej.', M('static final ThreadLocal<List<String>> LINES = ThreadLocal.withInitial(() -> new ArrayList<>());\n\nstatic String run(String text) {\n    try {\n        LINES.get().add(text);\n        return LINES.get().toString();\n    } finally {\n        LINES.remove();\n    }\n}', 'ExecutorService pool = Executors.newFixedThreadPool(1);\npool.submit(() -> run("a")).get();\nSystem.out.println(pool.submit(() -> run("b")).get());\npool.shutdown();')),
    77: Q('B', 'Metoda zwraca LINES.get(), a finally robi LINES.remove(). Czy zwrócona lista będzie pusta?', ['Tak, remove() ją czyści', 'Nie, remove() usuwa tylko odnośnik z wątku', 'Tak, bo finally działa przed return', 'Nie, bo remove() nie działa w finally'], 'Lista żyje dalej, jeśli ktoś ją trzyma. Wątek dostanie przy następnym get() nową.'),
    78: Q('C', 'Kiedy osobny egzemplarz na wątek jest lepszy niż synchronized wokół wspólnego?', ['Gdy obiekt jest niezmienny', 'Gdy obiekt trzyma saldo konta', 'Gdy obiekt służy do obliczeń i jest często używany', 'Gdy jest tylko jeden wątek'], 'Nikt na nikogo nie czeka. Koszt: tyle obiektów, ile wątków.'),
    79: Q('D', 'W wątku puli 1 leży „Ala”, w 2 „Olek”, a zadanie nie wywołało set(). Co odczyta?', ['Zawsze null', 'Zawsze „Ala”', 'Oba imiona', 'Zależy, na który wątek trafi'], 'Taki błąd pojawia się losowo i dlatego tak trudno go odtworzyć.'),
    80: Q('C', 'Spring: pole private User currentUser w serwisie zamiast ThreadLocal. Czym to grozi?', ['Niczym, serwis jest nowy dla każdego żądania', 'Serwis się nie uruchomi', 'Wszystkie żądania dzielą jedno pole', 'Pole będzie zawsze null'], 'Serwis jest zwykle jeden na program, więc żądania nadpisują sobie użytkownika.'),
    81: Q('A', 'Co wypisze:', ['brak', 'null', 'wyjątek', 'Ala'], 'Poza kodem przekazanym do run() wartość nie istnieje, więc działa orElse().', M('static final ScopedValue<String> USER = ScopedValue.newInstance();', 'ScopedValue.where(USER, "Ala").run(() -> { });\nSystem.out.println(USER.orElse("brak"));')),
    82: Q('C', 'Projekt działa na Javie 17. Czy możesz użyć ScopedValue?', ['Tak, bez zmian', 'Tak, po dodaniu importu java.util', 'Nie, na stałe jest od Javy 25', 'Nie, zostało usunięte'], 'W Javie 17 zostaje ThreadLocal z finally albo parametr.'),
    83: Q('A', 'Czemu metoda withUser(user, task) jest lepsza niż osobne set() i remove() w wielu miejscach?', ['Sprzątania nie da się pominąć', 'Działa bez wątków', 'Nie potrzebuje finally', 'Przyspiesza set()'], 'try i finally są napisane raz, a reszta programu podaje tylko zadanie.'),
    84: Q('D', 'Co wypisze:', ['wyjątek', 'null', 'puste', 'pl'], 'Dostajesz wartość domyślną, bo w tym wątku nic nie ustawiono.', M('static <T> T getOrDefault(ThreadLocal<T> local, T fallback) {\n    T value = local.get();\n    return value != null ? value : fallback;\n}', 'System.out.println(getOrDefault(new ThreadLocal<String>(), "pl"));')),
    85: Q('B', 'Zadanie w puli uruchamia następne zadanie w tej samej puli. Czy drugie dostanie ThreadLocal pierwszego?', ['Tak, bo pula jest ta sama', 'Nie, chyba że przypadkiem trafi na ten sam wątek', 'Tak, bo zadania są powiązane', 'Nie, pula to blokuje'], 'Na takim przypadku nie wolno polegać. Przenieś wartość jawnie.'),
    86: Q('B', 'Kto powinien wywołać remove(), gdy numer żądania ustawił filtr serwera?', ['Ostatnia metoda, która go czyta', 'Ten sam filtr, w finally', 'Baza danych', 'Każda metoda po odczycie'], 'Zasada: kto ustawia, ten sprząta. Wcześniejsze usunięcie zabrałoby numer innym.'),
    87: Q('B', 'ThreadLocal w programie z jednym wątkiem działa jak:', ['Kolejka', 'Zwykłe pole static', 'Blokada', 'Plik'], 'Różnica pojawia się dopiero przy drugim wątku. Dlatego błędy wychodzą dopiero na serwerze.'),
    88: Q('A', 'Co wypisze:', ['4', '1', '100', '0'], 'Obiekt powstał raz na każdy z 4 wątków, a nie raz na wywołanie.', M('', 'AtomicInteger created = new AtomicInteger();\nThreadLocal<StringBuilder> local = ThreadLocal.withInitial(() -> {\n    created.incrementAndGet();\n    return new StringBuilder();\n});\nThread[] threads = new Thread[4];\nfor (int i = 0; i < 4; i++) {\n    threads[i] = new Thread(() -> {\n        for (int j = 0; j < 25; j++) local.get().append("x");\n    });\n    threads[i].start();\n}\nfor (Thread thread : threads) thread.join();\nSystem.out.println(created.get());')),
    89: Q('D', 'Logi z zadań w puli mają pusty numer żądania. Najlepsza trwała naprawa?', ['Dopisać numer ręcznie w każdej linii', 'Zmniejszyć pulę do 1 wątku', 'Usunąć numery z logów', 'Opakować Executor tak, by przenosił kontekst'], 'Jedna zmiana w miejscu tworzenia puli naprawia wszystkie zadania.'),
    90: Q('B', 'Czy przenoszenie całego kontekstu do zadania, które trwa godzinę, ma wadę?', ['Nie, żadnej', 'Tak, trzyma w pamięci dane dawno zakończonego żądania', 'Tak, blokuje pierwszy wątek', 'Nie, bo kontekst jest pusty'], 'Przekaż tylko to, co potrzebne, np. numer żądania zamiast całego koszyka.'),
    91: Q('C', 'Co jest prawdą o set() wywołanym w trakcie pracy innego wątku?', ['Tamten zobaczy zmianę po chwili', 'Tamten dostanie wyjątek', 'Tamten nigdy jej nie zobaczy', 'Tamten zobaczy ją po synchronized'], 'To nie problem widoczności. Są to po prostu dwie różne wartości.'),
    92: Q('B', 'Hasło w ThreadLocal po zalogowaniu, „bo może się przyda”. Co odpowiesz?', ['Dobrze, każdy wątek ma swoje', 'Usuń je zaraz po sprawdzeniu, bo może wyciec', 'Trzeba je trzymać w dwóch wątkach', 'Trzeba dodać withInitial()'], 'Zostawione w wątku puli jest widoczne dla następnego zadania i w zrzucie pamięci.'),
    93: Q('C', 'Które zdanie o ThreadLocal i final jest prawdziwe?', ['final blokuje set()', 'final sprawia, że wartość jest wspólna', 'final chroni pole, a wartości nadal można ustawiać', 'final wymaga withInitial()'], 'Nikt nie podmieni samego ThreadLocal, przez co wątki zgubiłyby swoje wartości.'),
    94: Q('D', 'ThreadLocal jako zwykłe pole obiektu (nie static), a obiektów powstają tysiące. Co z pamięcią?', ['Bez zmian', 'Zużyje jej mniej', 'Wartości są od razu usuwane', 'W wątkach zbierają się wpisy po starych obiektach'], 'Java sprząta je z opóźnieniem i nie zawsze. Trzymaj jedno pole static final.'),
    95: Q('B', 'Co wypisze:', ['Ala', 'Olek', 'null', 'AlaOlek'], 'W jednym wątku drugie set() nadpisuje pierwsze.', M(USER, 'USER.set("Ala");\nUSER.set("Olek");\nSystem.out.println(USER.get());')),
    96: Q('B', 'Który wzorzec jest poprawny?', ['try { set(); } catch { remove(); }', 'set(); try { … } finally { remove(); }', 'remove(); set(); …', 'finally { set(); }'], 'catch wykona się tylko po błędzie, a sprzątać trzeba zawsze.'),
    97: Q('D', 'Recenzja: „ThreadLocal, żeby nie przekazywać jednego parametru do jednej metody”. Co odpowiesz?', ['Dobrze, kod jest krótszy', 'Trzeba dodać InheritableThreadLocal', 'Trzeba dać pole public', 'Parametr będzie prostszy i bezpieczniejszy'], 'Nie trzeba sprzątać, działa w każdym wątku i kompilator pilnuje, by go podać.'),
    98: Q('B', 'Zadanie ustawia USER i czeka na sieć 5 s. Czy inne zadania w innych wątkach widzą tę wartość?', ['Tak, dopóki zadanie czeka', 'Nie, każdy wątek ma swoją', 'Tak, bo wątek śpi', 'Nie, bo wartość znika przy czekaniu'], 'Czekanie niczego nie zmienia. Wątek zachowuje wartość do remove() lub do swojego końca.'),
    99: Q('C', 'Co jest najważniejszą różnicą między ThreadLocal a ConcurrentHashMap?', ['Szybkość dodawania', 'Rodzaj kluczy', 'Dane osobne albo wspólne', 'Liczba metod'], 'Mapa służy do dzielenia się danymi, a ThreadLocal do tego, by ich nie dzielić.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['ThreadLocal dzieli dane między wątki', 'Nowy wątek zawsze dziedziczy wartość', 'W puli wartości znikają same', 'Ustaw na początku, usuń w finally, przekazuj jawnie'], 'A gdy wystarcza zwykły parametr, użyj parametru.'),
  },
  grafiki: [
    { plik: 'q-przekazanie', pytania: [7, 21, 26, 36, 61], svg: ['przeplyw', { title: 'Jak przenieść wartość do innego wątku',
      alt: 'Wątek żądania czyta wartość do zmiennej, lambda ją zapamiętuje, wątek puli ustawia, na końcu usuwa.',
      steps: [{ code: 'USER.get()', lines: ['w wątku', 'żądania'], tone: 'net' }, { code: 'lambda', lines: ['pamięta', 'zmienną'], tone: 'vio' }, { code: 'USER.set()', lines: ['w wątku', 'puli'], tone: 'host' }, { code: 'remove()', lines: ['w finally', 'zadania'], tone: 'ok' }],
      note: 'Bez pierwszego kroku wątek puli zobaczy null albo cudzą wartość.' }] },
    { plik: 'q-wspolne', pytania: [9, 52, 72, 99], svg: ['warstwy', { title: 'Osobno czy wspólnie?',
      alt: 'Użytkownik żądania i bufor: osobno. Limit prób i saldo: wspólnie.',
      rows: [{ name: 'użytkownik żądania', desc: 'dotyczy pracy jednego wątku', tag: 'ThreadLocal', tone: 'ok' }, { name: 'bufor roboczy', desc: 'nikt inny nie potrzebuje jego treści', tag: 'ThreadLocal', tone: 'ok' }, { name: 'limit prób osoby', desc: 'żądania osoby trafiają na różne wątki', tag: 'wspólna mapa', tone: 'net' }, { name: 'saldo konta', desc: 'wszyscy muszą widzieć tę samą liczbę', tag: 'blokada, baza', tone: 'net' }], note: 'Pytanie kontrolne: czy ktoś inny powinien to zobaczyć?' }] },
    { plik: 'q-pamiec', pytania: [15, 38, 56], svg: ['warstwy', { title: 'Jak długo żyje wartość?',
      alt: 'Zwykły wątek: do jego końca. Pula bez remove: do końca programu. Pula z remove: do końca zadania.',
      rows: [{ name: 'zwykły wątek', desc: 'znika razem z wątkiem', tag: 'krótko', tone: 'ok' }, { name: 'pula z remove()', desc: 'znika na końcu zadania', tag: 'krótko', tone: 'ok' }, { name: 'pula bez remove()', desc: 'wątek żyje, więc wartość też', tag: 'do końca', tone: 'no' }], note: '200 wątków po 10 MB to 2 GB, których nikt nie używa.' }] },
    { plik: 'q-odnosnik', pytania: [23, 54, 67], svg: ['warstwy', { title: 'Osobny odnośnik to nie osobny obiekt',
      alt: 'new ArrayList w withInitial: dwie listy. SHARED_LIST w withInitial: jedna lista w obu wątkach.',
      rows: [{ name: '() -> new ArrayList<>()', desc: 'wątek 1 ma listę A, wątek 2 listę B', tag: 'bezpiecznie', tone: 'ok' }, { name: '() -> SHARED_LIST', desc: 'oba wątki mają odnośnik do tej samej listy', tag: 'wyścig', tone: 'no' }], note: 'ThreadLocal niczego nie kopiuje. Nowy obiekt musisz utworzyć sam.' }] },
    { plik: 'q-wybor', pytania: [25, 32, 35, 97], svg: ['warstwy', { title: 'Trzy sposoby przekazania użytkownika',
      alt: 'Parametr: brak wykryje kompilator. ScopedValue: wyjątek. ThreadLocal: null.',
      rows: [{ name: 'parametr', desc: 'brak wartości wykryje kompilator', tag: 'zacznij tu', tone: 'ok' }, { name: 'ScopedValue', desc: 'brak wartości to wyjątek, sprząta się sam', tag: 'od Javy 25', tone: 'net' }, { name: 'ThreadLocal', desc: 'brak wartości to null, sprzątasz sam', tag: 'uważnie', tone: 'host' }], note: 'Im niżej, tym więcej trzeba pamiętać samemu.' }] },
  ],
};
