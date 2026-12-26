// 05/32 CompletableFuture
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${body.split('\n').map(x => x ? '    ' + x : x).join('\n')}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? klasy.split('\n').map(x => x ? '    ' + x : x).join('\n') + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + main.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const C = 'util.concurrent.', AL = 'util.ArrayList', LI = 'util.List', EX = C + 'Executors', ES = C + 'ExecutorService', AI = C + 'atomic.AtomicInteger', CF = C + 'CompletableFuture', CE = C + 'CompletionException', EE = C + 'ExecutionException', MAP = 'util.Map', CHM = C + 'ConcurrentHashMap', TU = C + 'TimeUnit', TE = C + 'TimeoutException', SUP = 'util.function.Supplier', OPT = 'util.Optional';
const SLOW = `// udaje pobieranie z sieci
static <T> T slow(long millis, T value) {
    try {
        Thread.sleep(millis);
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
    return value;
}

`;
const MS = `static long millisSince(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

`;
const CAUSE = `// zdejmuje opakowanie z prawdziwego błędu
static Throwable cause(Throwable error) {
    return error instanceof CompletionException && error.getCause() != null ? error.getCause() : error;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
const QSLOW = 'static <T> T slow(long millis, T value) {\n    try {\n        Thread.sleep(millis);\n    } catch (InterruptedException e) {\n        Thread.currentThread().interrupt();\n    }\n    return value;\n}';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Strona produktu potrzebuje ceny, kursu waluty i opinii. Każde z nich pobiera się osobno. `CompletableFuture` pozwala zlecić wszystko naraz i opisać z góry, co zrobić z wynikami i co, gdy coś się nie uda.' },
    { naglowek: 'Czym jest CompletableFuture', nowyNaglowek: 'Wynik, który dopiero przyjdzie', tekst: '`CompletableFuture<Integer>` to obietnica liczby. Możesz do niej dopisać dalsze kroki: „gdy przyjdzie, pomnóż ją przez dwa”. Kroki uruchomią się same. Nikt nie musi stać i czekać.' },
    { naglowek: 'CompletableFuture jako taśma produkcyjna', nowyNaglowek: 'Numerek w restauracji', tekst: 'Zamawiasz burgera i dostajesz brzęczyk. Siadasz i rozmawiasz. Gdy brzęczyk zadzwoni, odbierasz jedzenie. Równocześnie barman robi napój. Danie i napój powstają **naraz**, więc czekasz tylko tyle, ile trwa wolniejsze z nich.' },
    { naglowek: 'Najważniejsze metody CompletableFuture', nowyNaglowek: 'Cztery podstawowe kroki', tekst: 'Zacznij, przekształć, zabezpiecz, odbierz:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Od zlecenia do wyniku',
      alt: 'supplyAsync zleca, thenApply przekształca, exceptionally podaje zapas po błędzie, join odbiera.',
      steps: [{ code: 'supplyAsync', lines: ['pobierz cenę', 'w tle'], tone: 'net' }, { code: 'thenApply', lines: ['przelicz', 'na złote'], tone: 'vio' }, { code: 'exceptionally', lines: ['po błędzie', 'daj zapas'], tone: 'host' }, { code: 'join', lines: ['odbierz', 'na końcu'], tone: 'ok' }],
      note: 'Między zleceniem a join() Twój wątek może robić coś innego.' }] } },
    { naglowek: 'Łańcuch operacji z obsługą błędu', nowyNaglowek: 'Praktyka: pobierz i przelicz', tekst: 'Błąd w dowolnym kroku pomija następne i trafia do `exceptionally()`:', kod: `CompletableFuture<String> label = CompletableFuture
        .supplyAsync(() -> fetchPrice())       // w tle
        .thenApply(price -> price * 4.0)       // na złote
        .thenApply(price -> "Cena: " + price)
        .exceptionally(error -> "Cena chwilowo niedostępna");

System.out.println(label.join());` },
    { naglowek: 'thenCombine() — łączenie dwóch niezależnych obliczeń', nowyNaglowek: 'Praktyka: dwie rzeczy naraz', tekst: 'Oba pobierania startują od razu. Czas całości to czas wolniejszego:', kod: `CompletableFuture<Double> price = CompletableFuture.supplyAsync(() -> fetchPrice()); // 100 ms
CompletableFuture<Double> rate = CompletableFuture.supplyAsync(() -> fetchRate());   // 150 ms

double total = price.thenCombine(rate, (p, r) -> p * r).join(); // około 150 ms` },
    { naglowek: 'Jak zbudować bezpieczny łańcuch asynchroniczny', nowyNaglowek: 'Którą metodę wybrać?', tekst: 'Zależy, co chcesz zrobić z wynikiem:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Wynik jest gotowy. Co dalej?',
      alt: 'thenApply przekształca, thenCompose zleca następne pobieranie, thenCombine łączy dwa, thenAccept tylko używa.',
      rows: [{ name: 'thenApply', desc: 'zwykłe przeliczenie: cena → tekst', tag: 'zamień', tone: 'net' }, { name: 'thenCompose', desc: 'kolejne pobieranie, które potrzebuje wyniku', tag: 'potem', tone: 'vio' }, { name: 'thenCombine', desc: 'dwa niezależne wyniki w jeden', tag: 'połącz', tone: 'ok' }, { name: 'thenAccept', desc: 'wypisz lub zapisz, nic nie zwracaj', tag: 'użyj', tone: 'host' }], note: 'Dla wielu naraz: allOf() czeka na wszystkie, anyOf() na pierwszy.' }] } },
    { naglowek: 'thenApply() vs thenCompose() — unikanie zagnieżdżenia', nowyNaglowek: 'Gdy krok sam jest pobieraniem', tekst: 'Metoda zwraca `CompletableFuture`? Użyj `thenCompose()`. Inaczej dostaniesz obietnicę w obietnicy:', kod: `CompletableFuture<User> loadUser(int id) { … }
CompletableFuture<List<Order>> loadOrders(User user) { … }

loadUser(7).thenApply(user -> loadOrders(user));   // CompletableFuture<CompletableFuture<…>>
loadUser(7).thenCompose(user -> loadOrders(user)); // CompletableFuture<List<Order>>` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Klient HTTP z Javy: `sendAsync()` zwraca `CompletableFuture`.\n- Strona zbierająca dane z kilku serwisów.\n- Metody z `@Async` w Springu.\n- Biblioteki do baz danych i kolejek, które nie blokują wątku.' },
    { naglowek: 'Pułapka: get()/join() w środku łańcucha', nowyNaglowek: 'Pułapki', tekst: '- `join()` zaraz po zleceniu: wszystko robi się po kolei.\n- Brak `join()` i obsługi błędu: wyjątek ginie po cichu.\n- `supplyAsync()` bez puli używa **wspólnej**. Do sieci i bazy podaj własną.\n- Limit czasu i `cancel()` nie zatrzymują trwającej pracy.\n- Prawdziwy błąd bywa schowany w `CompletionException`. Szukaj go w `getCause()`.' },
    { naglowek: 'Blokowanie w środku łańcucha', nowyNaglowek: 'Źle: czekanie po każdym zleceniu', tekst: 'Drugie pobieranie rusza dopiero po pierwszym:', kod: `double price = CompletableFuture.supplyAsync(() -> fetchPrice()).join(); // 100 ms
double rate = CompletableFuture.supplyAsync(() -> fetchRate()).join();   // potem 150 ms
// razem 250 ms, tyle co bez żadnych wątków` },
    { naglowek: 'Naprawa: kontynuacja przez thenApply, get() tylko na końcu', nowyNaglowek: 'Dobrze: własna pula i limit', tekst: 'Najpierw zleć wszystko, na końcu odbierz. Zawsze ustaw limit:', kod: `try (ExecutorService io = Executors.newVirtualThreadPerTaskExecutor()) {
    var price = CompletableFuture.supplyAsync(() -> fetchPrice(), io);
    var rate = CompletableFuture.supplyAsync(() -> fetchRate(), io)
            .completeOnTimeout(4.0, 1, TimeUnit.SECONDS); // zapasowy kurs
    System.out.println(price.thenCombine(rate, (p, r) -> p * r).join());
}` },
    { naglowek: 'Katalog metod: CompletableFuture<T>', nowyNaglowek: 'Metody w skrócie', tekst: 'Do tej listy będziesz wracać:', kod: `supplyAsync(() -> x)  runAsync(() -> …)      // zleć
thenApply  thenCompose  thenCombine  thenAccept
exceptionally(e -> zapas)                      // tylko po błędzie
handle((wynik, e) -> …)                        // zawsze, zwraca nowy wynik
whenComplete((wynik, e) -> …)                  // zawsze, tylko podgląda
allOf(a, b, c)  anyOf(a, b, c)                 // wiele naraz
orTimeout(1, SECONDS)                          // po czasie: wyjątek
completeOnTimeout(zapas, 1, SECONDS)           // po czasie: zapas
join()  get()                                  // odbierz, czekając` },
    { naglowek: 'Kiedy używać CompletableFuture zamiast Future', nowyNaglowek: 'Kiedy użyć?', tekst: '- Łączysz wyniki kilku pobierań albo budujesz kilka kroków: `CompletableFuture`.\n- Biblioteka i tak go zwraca: korzystaj z jego metod.\n- Prosty kod „pobierz A, potem B”: zwykłe wywołania w **wątku wirtualnym** są czytelniejsze.\n- Dużo obliczeń: `parallel()` lub `ForkJoinPool`.' },
    { naglowek: 'Podsumowanie', tekst: 'Zleć wszystko, co może iść naraz, i dopiero potem czekaj. `thenApply` przekształca, `thenCompose` zleca następny krok, a `thenCombine` łączy dwa wyniki. Pamiętaj o obsłudze błędu, limicie czasu i własnej puli dla sieci.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zleć pobranie tekstu, które trwa 100 ms, i zamień go na wielkie litery. Pokaż, że main w tym czasie robi coś innego.', hint: 'supplyAsync(), thenApply(), a join() dopiero na końcu.', solution: imp(CF) + SLOW + main(`CompletableFuture<String> text = CompletableFuture
        .supplyAsync(() -> slow(100, "dane"))
        .thenApply(value -> value.toUpperCase());
System.out.println("main pracuje, gotowe: " + text.isDone()); // false
System.out.println(text.join()); // DANE
System.out.println("gotowe: " + text.isDone()); // true`, '') },
    2: { prompt: 'Zbuduj łańcuch: 5, dodaj 1, pomnóż przez 2, zamień na tekst „wynik 12”. Jakiego typu jest obietnica po każdym kroku?', hint: 'Każde thenApply() zwraca nowy CompletableFuture.', solution: imp(CF) + main(`CompletableFuture<Integer> start = CompletableFuture.supplyAsync(() -> 5);
CompletableFuture<Integer> changed = start.thenApply(x -> x + 1).thenApply(x -> x * 2);
CompletableFuture<String> text = changed.thenApply(x -> "wynik " + x); // typ się zmienił
System.out.println(text.join());  // wynik 12
System.out.println(start.join()); // 5: pierwszy wynik zostaje bez zmian`, '') },
    3: { prompt: 'Wypisz wynik przez thenAccept(), a potem „koniec” przez thenRun(). Co zwraca join() na końcu? Co się stanie, gdy go pominiesz?', hint: 'Po thenAccept() nie ma już wartości, więc typ to Void.', solution: imp(CF) + SLOW + main(`CompletableFuture<Void> done = CompletableFuture
        .supplyAsync(() -> slow(50, "zamówienie 7"))
        .thenAccept(order -> System.out.println("gotowe: " + order))
        .thenRun(() -> System.out.println("koniec"));
System.out.println("join() zwraca " + done.join()); // null
// Bez join() main mógłby się skończyć przed wypisaniem czegokolwiek:
// wątki wspólnej puli nie trzymają programu.`, '') },
    4: { prompt: 'Pobranie ceny raz się udaje, a raz rzuca wyjątek. Podaj cenę zapasową −1 przez exceptionally(). Sprawdź, że udany wynik przechodzi bez zmian.', hint: 'W exceptionally() dostajesz błąd opakowany: prawdziwy jest w getCause().', solution: imp(CF) + `static int fetchPrice(boolean works) {
    if (!works) throw new IllegalStateException("serwis nie działa");
    return 100;
}

static int priceOrDefault(boolean works) {
    return CompletableFuture
            .supplyAsync(() -> fetchPrice(works))
            .exceptionally(error -> {
                System.out.println(error.getClass().getSimpleName() + ": " + error.getCause().getMessage());
                return -1;
            })
            .join();
}

` + main(`System.out.println(priceOrDefault(true));  // 100
System.out.println(priceOrDefault(false)); // CompletionException: serwis nie działa, potem -1`, '') },
    5: { prompt: 'Metoda loadOrders(użytkownik) zwraca CompletableFuture. Połącz ją z loadUser(id) przez thenApply() i thenCompose(). Ile razy trzeba wywołać join()?', hint: 'thenApply() da obietnicę w obietnicy.', solution: imp(CF, LI) + `static CompletableFuture<String> loadUser(int id) {
    return CompletableFuture.supplyAsync(() -> "użytkownik " + id);
}

static CompletableFuture<List<String>> loadOrders(String user) {
    return CompletableFuture.supplyAsync(() -> List.of("książka", "lampa", "zakupy: " + user));
}

` + main(`CompletableFuture<CompletableFuture<List<String>>> nested = loadUser(7).thenApply(user -> loadOrders(user));
System.out.println(nested.join().join()); // dwa razy

CompletableFuture<List<String>> flat = loadUser(7).thenCompose(user -> loadOrders(user));
System.out.println(flat.join()); // raz: [książka, lampa, zakupy: użytkownik 7]`, '') },
    6: { prompt: 'Pobierz naraz liczbę sztuk (40 ms) i cenę (80 ms), a potem połącz je w kwotę. Sprawdź czas.', hint: 'Oba supplyAsync() wywołaj przed thenCombine().', solution: imp(CF) + SLOW + MS + main(`long begin = System.nanoTime();
CompletableFuture<Integer> count = CompletableFuture.supplyAsync(() -> slow(40, 3));
CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> slow(80, 25));
int total = count.thenCombine(price, (c, p) -> c * p).join();
System.out.println(total + " zł, " + millisSince(begin) + " ms"); // 75 zł, około 80, a nie 120`, '') },
    7: { prompt: 'Sprawdź trzy sposoby na obietnicę bez supplyAsync(): gotową, już nieudaną i taką, którą wypełnia inny wątek. Czy da się ją wypełnić dwa razy?', hint: 'completedFuture(), failedFuture(), new CompletableFuture<>() i complete().', solution: imp(CF) + main(`CompletableFuture<String> ready = CompletableFuture.completedFuture("od razu");
System.out.println(ready.isDone() + " " + ready.join()); // true od razu

CompletableFuture<String> failed = CompletableFuture.failedFuture(new IllegalStateException("błąd"));
System.out.println(failed.isCompletedExceptionally()); // true

CompletableFuture<String> manual = new CompletableFuture<>();
System.out.println(manual.isDone()); // false
new Thread(() -> manual.complete("z innego wątku")).start(); // np. gdy przyjdzie wiadomość
System.out.println(manual.join()); // z innego wątku
System.out.println(manual.complete("drugi raz") + ", nadal " + manual.join()); // false, nadal z innego wątku`, '') },
    8: { prompt: 'Odbierz nieudany wynik przez get() i przez join(). Porównaj rodzaje wyjątków. Napisz metodę, która z obu wyciąga prawdziwy błąd.', hint: 'get() rzuca ExecutionException, a join() CompletionException.', solution: imp(CF, CE, EE) + `static Throwable real(Exception error) {
    boolean wrapper = error instanceof ExecutionException || error instanceof CompletionException;
    return wrapper && error.getCause() != null ? error.getCause() : error;
}

` + main(`CompletableFuture<Integer> broken = CompletableFuture.supplyAsync(() -> Integer.parseInt("abc"));
try {
    broken.get(); // kompilator każe to obsłużyć
} catch (InterruptedException | ExecutionException e) {
    System.out.println(e.getClass().getSimpleName() + " / " + real(e).getClass().getSimpleName());
}
try {
    broken.join(); // kompilator nie wymaga niczego
} catch (CompletionException e) {
    System.out.println(e.getClass().getSimpleName() + " / " + real(e).getClass().getSimpleName());
}
// ExecutionException / NumberFormatException
// CompletionException / NumberFormatException`, '') },
    9: { prompt: 'Metoda doubleAsync(x) podwaja liczbę w tle. Połącz ją ze sobą n razy w pętli, zaczynając od 5. Dla n = 3 ma wyjść 40.', hint: 'result = result.thenCompose(x -> doubleAsync(x)).', solution: imp(CF) + `static CompletableFuture<Integer> doubleAsync(int value) {
    return CompletableFuture.supplyAsync(() -> value * 2);
}

static CompletableFuture<Integer> doubled(int start, int times) {
    CompletableFuture<Integer> result = CompletableFuture.completedFuture(start);
    for (int i = 0; i < times; i++) result = result.thenCompose(x -> doubleAsync(x));
    return result; // nikt jeszcze na nic nie czekał
}

` + main(`System.out.println(doubled(5, 3).join()); // 40
System.out.println(doubled(5, 0).join()); // 5`, '') },
    10: { prompt: 'W którym wątku działa thenApply()? Sprawdź dla wyniku, który już jest, dla takiego, który dopiero przyjdzie, i dla thenApplyAsync().', hint: 'Gotowy wynik: krok wykona od razu ten, kto go dopisuje.', solution: imp(CF) + SLOW + `static String where() {
    String name = Thread.currentThread().getName();
    return name.contains("commonPool") ? "wspólna pula" : name;
}

` + main(`CompletableFuture<Integer> ready = CompletableFuture.completedFuture(1);
System.out.println("gotowy: " + ready.thenApply(x -> where()).join()); // main
System.out.println("gotowy, Async: " + ready.thenApplyAsync(x -> where()).join()); // wspólna pula

CompletableFuture<Integer> later = CompletableFuture.supplyAsync(() -> slow(100, 1));
System.out.println("późniejszy: " + later.thenApply(x -> where()).join()); // wspólna pula, wątek, który skończył
// Ciężkiego kroku nie zostawiaj przypadkowi: użyj thenApplyAsync() z własną pulą.`, '') },
    11: { prompt: 'Zbuduj kroki: pobierz, sprawdź, zapisz. Sprawdzenie rzuca wyjątek dla pustego tekstu. Policz, ile razy naprawdę wykonał się zapis dla danych „ok” i „”.', hint: 'Po błędzie następne thenApply() są pomijane aż do exceptionally().', solution: imp(CF, CE, AI) + CAUSE + `static final AtomicInteger SAVES = new AtomicInteger();

static String check(String data) {
    if (data.isEmpty()) throw new IllegalArgumentException("puste dane");
    return data;
}

static String save(String data) {
    SAVES.incrementAndGet();
    return "zapisano " + data;
}

static String process(String input) {
    return CompletableFuture.supplyAsync(() -> input)
            .thenApply(data -> check(data))
            .thenApply(data -> save(data))
            .exceptionally(error -> "odrzucono: " + cause(error).getMessage())
            .join();
}

` + main(`System.out.println(process("ok")); // zapisano ok
System.out.println(process(""));   // odrzucono: puste dane
System.out.println("zapisów " + SAVES.get()); // 1`, '') },
    12: { prompt: 'Uruchom pobieranie i zapis we własnej puli z wątkami „io-1”, „io-2”. Sprawdź nazwy. Czemu nie zostawić ich wspólnej puli?', hint: 'Pulę podaj jako drugi argument supplyAsync() i thenApplyAsync().', solution: imp(CF, EX, ES, AI) + `static String shortName() {
    return Thread.currentThread().getName().substring(0, 3);
}

` + main(`AtomicInteger number = new AtomicInteger();
try (ExecutorService io = Executors.newFixedThreadPool(2, task -> new Thread(task, "io-" + number.incrementAndGet()))) {
    String names = CompletableFuture
            .supplyAsync(() -> "pobranie " + shortName(), io)
            .thenApplyAsync(text -> text + ", zapis " + shortName(), io)
            .join();
    System.out.println(names); // pobranie io-, zapis io-
}
// Wspólna pula ma tyle wątków, ile rdzeni. Kilka wolnych pobrań zatrzymałoby
// wszystkie parallelStream() i inne supplyAsync() w programie.`, '') },
    13: { prompt: 'Cena (100 ms) i kurs (150 ms): porównaj czas wersji z join() po każdym zleceniu z wersją, która najpierw zleca oba.', hint: 'Różni się tylko miejsce join().', solution: imp(CF) + SLOW + MS + main(`long begin = System.nanoTime();
double price = CompletableFuture.supplyAsync(() -> slow(100, 20.0)).join();
double rate = CompletableFuture.supplyAsync(() -> slow(150, 4.0)).join();
System.out.println("po kolei: " + price * rate + " zł, " + millisSince(begin) + " ms"); // 80.0 zł, około 250

begin = System.nanoTime();
CompletableFuture<Double> priceLater = CompletableFuture.supplyAsync(() -> slow(100, 20.0));
CompletableFuture<Double> rateLater = CompletableFuture.supplyAsync(() -> slow(150, 4.0));
double total = priceLater.join() * rateLater.join(); // join() po zleceniu obu też jest dobre
System.out.println("naraz: " + total + " zł, " + millisSince(begin) + " ms"); // 80.0 zł, około 150`, '') },
    14: { prompt: 'Trzy zadania trwają 30, 60 i 120 ms, a pierwsze kończy się błędem. Sprawdź, czy allOf() zgłosi błąd od razu, czy poczeka na resztę. Odbierz udane wyniki.', hint: 'Zmierz czas do wyjątku z join(). isCompletedExceptionally() powie, które zawiodło.', solution: imp(CF, CE, LI) + SLOW + MS + main(`CompletableFuture<String> a = CompletableFuture.supplyAsync(() -> {
    slow(30, "");
    throw new IllegalStateException("a zepsute");
});
CompletableFuture<String> b = CompletableFuture.supplyAsync(() -> slow(60, "b"));
CompletableFuture<String> c = CompletableFuture.supplyAsync(() -> slow(120, "c"));
long begin = System.nanoTime();
try {
    CompletableFuture.allOf(a, b, c).join();
} catch (CompletionException e) {
    System.out.println(e.getCause().getMessage() + " po " + millisSince(begin) + " ms"); // około 120: czekał na wszystkie
}
for (var result : List.of(a, b, c)) {
    if (!result.isCompletedExceptionally()) System.out.println("udane: " + result.join()); // b, c
}`, '') },
    15: { prompt: 'Zapytaj trzy kopie serwisu i weź pierwszą odpowiedź przez anyOf(). Potem sprawdź, co się stanie, gdy najszybsza kopia zwróci błąd.', hint: 'anyOf() daje pierwszy zakończony wynik, także nieudany. Zwraca Object.', solution: imp(CF, CE) + SLOW + `static CompletableFuture<String> copy(String name, long millis, boolean works) {
    return CompletableFuture.supplyAsync(() -> {
        slow(millis, "");
        if (!works) throw new IllegalStateException(name + " nie działa");
        return name;
    });
}

` + main(`Object first = CompletableFuture.anyOf(
        copy("Warszawa", 150, true), copy("Gdańsk", 30, true), copy("Kraków", 250, true)).join();
System.out.println("pierwszy: " + first); // Gdańsk

try {
    CompletableFuture.anyOf(copy("Gdańsk", 30, false), copy("Warszawa", 150, true)).join();
} catch (CompletionException e) {
    System.out.println("błąd wygrał: " + e.getCause().getMessage()); // Gdańsk nie działa
}
// Pozostałe zapytania działają dalej, anyOf() ich nie przerywa.`, '') },
    16: { prompt: 'Zamień udany wynik na „OK: 42”, a błąd na „BŁĄD: …” jedną metodą handle(). Sprawdź oba przypadki i wynik, który jest poprawnym null.', hint: 'O błędzie decyduje error != null, a nie value == null.', solution: imp(CF, CE, SUP) + CAUSE + `static String describe(Supplier<Integer> work) {
    return CompletableFuture.supplyAsync(work)
            .handle((value, error) -> error != null
                    ? "BŁĄD: " + cause(error).getMessage()
                    : "OK: " + value)
            .join();
}

` + main(`System.out.println(describe(() -> 42)); // OK: 42
System.out.println(describe(() -> {
    throw new IllegalStateException("brak sieci");
})); // BŁĄD: brak sieci
System.out.println(describe(() -> null)); // OK: null`, '') },
    17: { prompt: 'Dopisz do łańcucha whenComplete(), które zapisuje w logu sukces lub błąd. Pokaż, że wynik i błąd idą dalej bez zmian.', hint: 'Po whenComplete() dodaj jeszcze exceptionally() i sprawdź, że błąd do niego dotarł.', solution: imp(CF, CE) + CAUSE + `static String load(boolean works) {
    return CompletableFuture
            .supplyAsync(() -> {
                if (!works) throw new IllegalStateException("timeout bazy");
                return "dane";
            })
            .whenComplete((value, error) -> System.out.println(
                    error == null ? "log: sukces" : "log: " + cause(error).getMessage()))
            .exceptionally(error -> "zapas") // błąd doszedł aż tutaj
            .join();
}

` + main(`System.out.println(load(true));  // log: sukces, dane
System.out.println(load(false)); // log: timeout bazy, zapas`, '') },
    18: { prompt: 'Napisz retry(zadanie, próby): po błędzie ponawia po 50 ms, bez blokowania wątku. Sprawdź zadanie, które udaje się za trzecim razem, z limitem 5 i 2 prób.', hint: 'exceptionallyCompose() i CompletableFuture.delayedExecutor(50, MILLISECONDS).', solution: imp(CF, CE, AI, TU, SUP) + CAUSE + `static <T> CompletableFuture<T> retry(Supplier<T> work, int attempts) {
    CompletableFuture<T> first = CompletableFuture.supplyAsync(work);
    return first.exceptionallyCompose(error -> again(work, attempts - 1, error));
}

static <T> CompletableFuture<T> again(Supplier<T> work, int left, Throwable last) {
    if (left == 0) return CompletableFuture.failedFuture(cause(last));
    return CompletableFuture
            .supplyAsync(work, CompletableFuture.delayedExecutor(50, TimeUnit.MILLISECONDS))
            .exceptionallyCompose(error -> again(work, left - 1, error));
}

static Supplier<String> worksOnThird() {
    AtomicInteger calls = new AtomicInteger();
    return () -> {
        int call = calls.incrementAndGet();
        if (call < 3) throw new IllegalStateException("próba " + call + " nieudana");
        return "udało się za " + call + " razem";
    };
}

` + main(`System.out.println(retry(worksOnThird(), 5).join()); // udało się za 3 razem
System.out.println(retry(worksOnThird(), 2).exceptionally(error -> "poddaję się: " + cause(error).getMessage()).join());
// poddaję się: próba 2 nieudana`, '') },
    19: { prompt: 'Napisz all(lista obietnic), które daje obietnicę listy wyników w kolejności zleceń. Sprawdź na zadaniach kończących się w odwrotnej kolejności i na pustej liście.', hint: 'allOf(tablica).thenApply(…), a w środku join() na każdej: wszystkie są już gotowe.', solution: imp(CF, LI, AL) + SLOW + `static <T> CompletableFuture<List<T>> all(List<CompletableFuture<T>> parts) {
    return CompletableFuture
            .allOf(parts.toArray(new CompletableFuture[0]))
            .thenApply(ignored -> parts.stream().map(part -> part.join()).toList()); // tu join() nie czeka
}

` + main(`List<CompletableFuture<String>> parts = new ArrayList<>();
for (int i = 1; i <= 4; i++) {
    int number = i;
    parts.add(CompletableFuture.supplyAsync(() -> slow(150 - number * 30, "strona " + number)));
}
System.out.println(all(parts).join()); // [strona 1, strona 2, strona 3, strona 4]
System.out.println(all(List.<CompletableFuture<String>>of()).join()); // []`, '') },
    20: { prompt: 'Napisz withTimeout(obietnica, limit, zapas). Sprawdź szybkie i wolne zadanie. Czy wolne zadanie przestało pracować po limicie?', hint: 'completeOnTimeout(). W wolnym zadaniu ustaw flagę na końcu i sprawdź ją później.', solution: imp(CF, TU, C + 'atomic.AtomicBoolean') + SLOW + `static <T> T withTimeout(CompletableFuture<T> work, long millis, T fallback) {
    return work.completeOnTimeout(fallback, millis, TimeUnit.MILLISECONDS).join();
}

` + main(`System.out.println(withTimeout(CompletableFuture.supplyAsync(() -> slow(20, "świeże")), 500, "zapas")); // świeże

AtomicBoolean finished = new AtomicBoolean();
CompletableFuture<String> late = CompletableFuture.supplyAsync(() -> {
    slow(300, "");
    finished.set(true);
    return "świeże";
});
System.out.println(withTimeout(late, 50, "zapas")); // zapas
slow(500, "");
System.out.println("mimo to dokończyło pracę: " + finished.get()); // true
System.out.println("wynik zostaje: " + late.join()); // zapas`, '') },
    21: { prompt: 'Zbierz liczbę opinii z 4 serwisów naraz, z których jeden nie działa. Odróżnij „0 opinii” od „nie wiadomo”. Wypisz sumę i informację, ilu serwisów zabrakło.', hint: 'Każdą obietnicę zamień na Optional: thenApply(Optional::of) i exceptionally(e -> Optional.empty()).', solution: imp(CF, LI, OPT) + SLOW + `static CompletableFuture<Optional<Integer>> opinions(String service, long millis, int count) {
    return CompletableFuture
            .supplyAsync(() -> {
                slow(millis, "");
                if (count < 0) throw new IllegalStateException(service + " nie działa");
                return count;
            })
            .thenApply(value -> Optional.of(value))
            .exceptionally(error -> Optional.empty()); // jeden błąd nie psuje całości
}

` + main(`List<CompletableFuture<Optional<Integer>>> parts = List.of( // wszystkie już ruszyły
        opinions("mapy", 50, 12), opinions("sklep", 90, 0),
        opinions("forum", 30, -1), opinions("aplikacja", 70, 30));
List<Optional<Integer>> results = parts.stream().map(part -> part.join()).toList();
int sum = results.stream().mapToInt(result -> result.orElse(0)).sum();
long missing = results.stream().filter(result -> result.isEmpty()).count();
System.out.println("opinii " + sum + ", brak danych z " + missing + " serwisu"); // 42, 1`, '') },
    22: { prompt: 'Zrób zamówienie: pobierz produkt, sprawdź go, potem zapytaj o magazyn (potrzebny numer produktu), a rabat pobieraj równolegle od początku. Policz cenę. Sprawdź też produkt, którego nie ma w magazynie.', hint: 'Magazyn: thenCompose(). Rabat: thenCombine() z obietnicą utworzoną wcześniej.', solution: imp(CF, CE) + SLOW + CAUSE + `record Product(int id, int price) { }

static CompletableFuture<Product> product(int id) {
    return CompletableFuture.supplyAsync(() -> slow(40, new Product(id, id * 100)));
}

static CompletableFuture<Product> inStock(Product product) {
    return CompletableFuture.supplyAsync(() -> {
        slow(40, "");
        if (product.id() == 13) throw new IllegalStateException("brak w magazynie");
        return product;
    });
}

static CompletableFuture<Integer> discount(String client) {
    return CompletableFuture.supplyAsync(() -> slow(60, client.equals("Ala") ? 10 : 0));
}

static String order(int id, String client) {
    CompletableFuture<Integer> discount = discount(client); // rusza od razu, na nic nie czeka
    return product(id)
            .thenCompose(product -> inStock(product))
            .thenCombine(discount, (product, percent) -> product.price() * (100 - percent) / 100)
            .thenApply(price -> "do zapłaty " + price + " zł")
            .exceptionally(error -> "nie da się zamówić: " + cause(error).getMessage())
            .join();
}

` + main(`System.out.println(order(5, "Ala"));   // do zapłaty 450 zł
System.out.println(order(5, "Olek"));  // do zapłaty 500 zł
System.out.println(order(13, "Ala"));  // nie da się zamówić: brak w magazynie`, '') },
    23: { prompt: 'Porównaj orTimeout() i completeOnTimeout() na zadaniu 300 ms z limitem 50 ms. Wypisz osobny komunikat dla przekroczenia czasu i dla zwykłego błędu.', hint: 'orTimeout() kończy obietnicę wyjątkiem TimeoutException. Bywa on opakowany.', solution: imp(CF, CE, TU, TE) + SLOW + CAUSE + `static String load(long millis, boolean works) {
    return CompletableFuture
            .supplyAsync(() -> {
                slow(millis, "");
                if (!works) throw new IllegalStateException("serwis odmówił");
                return "dane";
            })
            .orTimeout(100, TimeUnit.MILLISECONDS)
            .exceptionally(error -> cause(error) instanceof TimeoutException
                    ? "za wolno, spróbuj później"
                    : "błąd: " + cause(error).getMessage())
            .join();
}

` + main(`System.out.println(load(10, true));  // dane
System.out.println(load(400, true)); // za wolno, spróbuj później
System.out.println(load(10, false)); // błąd: serwis odmówił

String quiet = CompletableFuture.supplyAsync(() -> slow(300, "dane"))
        .completeOnTimeout("zapas", 50, TimeUnit.MILLISECONDS).join();
System.out.println(quiet); // zapas: bez wyjątku nikt się nie dowie, że serwis jest wolny`, '') },
    24: { prompt: 'Zapytaj naraz 6 serwisów o czasach 20–600 ms z limitem 150 ms. Dla spóźnionych daj wartość „-”. Zmierz całość. Czekanie prowadź we własnej puli wątków wirtualnych.', hint: 'Cały czas powinien być bliski limitowi. Wynik wypisz, zanim zamkniesz pulę.', solution: imp(CF, EX, ES, LI, AL, TU) + SLOW + MS + main(`int[] times = {20, 600, 60, 400, 100, 500};
try (ExecutorService io = Executors.newVirtualThreadPerTaskExecutor()) {
    long begin = System.nanoTime();
    List<CompletableFuture<String>> parts = new ArrayList<>();
    for (int i = 0; i < times.length; i++) {
        int number = i;
        parts.add(CompletableFuture.supplyAsync(() -> slow(times[number], "s" + number), io)
                .completeOnTimeout("-", 150, TimeUnit.MILLISECONDS));
    }
    List<String> results = parts.stream().map(part -> part.join()).toList();
    System.out.println(results + " po " + millisSince(begin) + " ms"); // [s0, -, s2, -, s4, -] po około 150
    io.shutdownNow(); // spóźnionych już nie potrzebujemy, inaczej close() czekałoby do 600 ms
}`, '') },
    25: { prompt: 'Logowanie w trzech krokach: hasło, uprawnienia, sesja. Każdy zależy od poprzedniego i może zawieść. Sprawdź sukces i trzy porażki. Zapisz, które kroki się wykonały.', hint: 'Dwa razy thenCompose() i jedno exceptionally() na końcu.', solution: imp(CF, CE, LI, C + 'CopyOnWriteArrayList') + CAUSE + `static CompletableFuture<String> step(String name, String failing, List<String> log) {
    return CompletableFuture.supplyAsync(() -> {
        log.add(name);
        if (name.equals(failing)) throw new SecurityException("odmowa: " + name);
        return name;
    });
}

static void login(String failing) {
    List<String> log = new CopyOnWriteArrayList<>();
    String result = step("hasło", failing, log)
            .thenCompose(password -> step("uprawnienia", failing, log))
            .thenCompose(rights -> step("sesja", failing, log))
            .thenApply(session -> "zalogowano")
            .exceptionally(error -> cause(error).getMessage())
            .join();
    System.out.println(result + " " + log);
}

` + main(`login("nic");         // zalogowano [hasło, uprawnienia, sesja]
login("hasło");       // odmowa: hasło [hasło]
login("uprawnienia"); // odmowa: uprawnienia [hasło, uprawnienia]
login("sesja");       // odmowa: sesja [hasło, uprawnienia, sesja]`, '') },
    26: { prompt: 'Śniadanie: woda (60 ms), potem herbata z tej wody (40 ms). Obok tosty (80 ms) i jajka (50 ms). Podaj, gdy wszystko gotowe. Ile powinno to trwać?', hint: 'Najdłuższa droga: woda i herbata, czyli 60 + 40 ms.', solution: imp(CF) + SLOW + MS + main(`long begin = System.nanoTime();
CompletableFuture<String> tea = CompletableFuture
        .supplyAsync(() -> slow(60, "woda"))
        .thenApply(water -> slow(40, "herbata"));
CompletableFuture<String> toast = CompletableFuture.supplyAsync(() -> slow(80, "tosty"));
CompletableFuture<String> eggs = CompletableFuture.supplyAsync(() -> slow(50, "jajka"));
String breakfast = CompletableFuture.allOf(tea, toast, eggs)
        .thenApply(ignored -> tea.join() + ", " + toast.join() + ", " + eggs.join())
        .join();
System.out.println(breakfast + " po " + millisSince(begin) + " ms"); // około 100, a nie 230
// Skrócenie jajek nic nie da. Czas wyznacza najdłuższy ciąg zależnych kroków.`, '') },
    27: { prompt: 'Pięć pobrań po 60 ms: zmierz zwykłą pętlę, jeden strumień map(zleć).map(join) i dwa osobne kroki. Czemu środkowa wersja nic nie przyspiesza?', hint: 'Strumień prowadzi każdy element do końca, zanim weźmie następny.', solution: imp(CF, LI, 'util.stream.IntStream') + SLOW + MS + `static CompletableFuture<Integer> fetch(int i) {
    return CompletableFuture.supplyAsync(() -> slow(60, i));
}

` + main(`long begin = System.nanoTime();
for (int i = 0; i < 5; i++) slow(60, i);
System.out.println("pętla: " + millisSince(begin) + " ms"); // około 300

begin = System.nanoTime();
IntStream.range(0, 5).mapToObj(i -> fetch(i)).map(part -> part.join()).toList();
System.out.println("jeden strumień: " + millisSince(begin) + " ms"); // też około 300: zleć, czekaj, zleć, czekaj

begin = System.nanoTime();
List<CompletableFuture<Integer>> parts = IntStream.range(0, 5).mapToObj(i -> fetch(i)).toList(); // zleć wszystkie
List<Integer> results = parts.stream().map(part -> part.join()).toList();
System.out.println("dwa kroki: " + millisSince(begin) + " ms " + results); // około 60 [0, 1, 2, 3, 4]`, '') },
    28: { prompt: 'Zrób pamięć podręczną Map<String, CompletableFuture<String>>. Dwa pytania o ten sam klucz naraz mają dać jedno pobranie. Nieudane pobranie usuń, żeby następne pytanie spróbowało ponownie.', hint: 'computeIfAbsent(), a sprzątanie w whenComplete() dopisanym już po włożeniu do mapy.', solution: imp(CF, CE, MAP, CHM, AI) + SLOW + `static final Map<String, CompletableFuture<String>> CACHE = new ConcurrentHashMap<>();
static final AtomicInteger DOWNLOADS = new AtomicInteger();

static String download(String key) {
    int number = DOWNLOADS.incrementAndGet();
    slow(50, "");
    if (key.equals("zły") && number < 3) throw new IllegalStateException("chwilowa awaria");
    return key + " (pobranie " + number + ")";
}

static CompletableFuture<String> get(String key) {
    CompletableFuture<String> result = CACHE.computeIfAbsent(key,
            missing -> CompletableFuture.supplyAsync(() -> download(missing)));
    return result.whenComplete((value, error) -> {
        if (error != null) CACHE.remove(key, result); // tylko ten nieudany wpis
    });
}

` + main(`CompletableFuture<String> first = get("logo"), second = get("logo");
System.out.println(first.join() + " / " + second.join()); // oba: logo (pobranie 1)

try {
    get("zły").join();
} catch (CompletionException e) {
    System.out.println(e.getCause().getMessage() + ", w pamięci: " + CACHE.containsKey("zły")); // false
}
System.out.println(get("zły").join()); // zły (pobranie 3)`, '') },
    29: { prompt: 'Zbuduj koszyk z trzech pobrań naraz: cena (konieczna), rabat i dostawa (mają wartości zapasowe i limit 100 ms). Sprawdź: wszystko działa, dostawa wolna, brak ceny.', hint: 'Zapas dawaj tylko danym, bez których wynik nadal ma sens.', solution: imp(CF, CE, TU) + SLOW + CAUSE + `static <T> CompletableFuture<T> optional(long millis, T value, T fallback) {
    return CompletableFuture.supplyAsync(() -> slow(millis, value))
            .orTimeout(100, TimeUnit.MILLISECONDS)
            .exceptionally(error -> fallback);
}

static String cart(boolean priceWorks, long deliveryMillis) {
    CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> {
        if (!priceWorks) throw new IllegalStateException("nie znam ceny");
        return slow(30, 200);
    });
    CompletableFuture<Integer> discount = optional(20, 50, 0);
    CompletableFuture<Integer> delivery = optional(deliveryMillis, 10, 20); // zapas: droższa stawka
    return price
            .thenCombine(discount, (p, d) -> p - d)
            .thenCombine(delivery, (sum, d) -> sum + d)
            .thenApply(sum -> "razem " + sum + " zł")
            .exceptionally(error -> "nie można kupić: " + cause(error).getMessage()) // ceny nie zgadujemy
            .join();
}

` + main(`System.out.println(cart(true, 30));   // razem 160 zł
System.out.println(cart(true, 400));  // razem 170 zł
System.out.println(cart(false, 30));  // nie można kupić: nie znam ceny`, '') },
    30: { prompt: 'Uruchom 200 łańcuchów po 3 kroki, w których o błędzie decyduje z góry wylosowana tabela. Policz sukcesy i błędy, a wynik porównaj z tabelą. Żaden łańcuch nie może zniknąć.', hint: 'Losuj w main przed uruchomieniem. Oczekiwane sukcesy: wiersze bez żadnego błędu.', solution: imp(CF, LI, AL, 'util.Random') + `static int step(int value, boolean fails) {
    if (fails) throw new IllegalStateException("krok " + value);
    return value + 1;
}

static CompletableFuture<Boolean> chain(boolean[] fails) {
    return CompletableFuture.supplyAsync(() -> step(0, fails[0]))
            .thenApply(value -> step(value, fails[1]))
            .thenApply(value -> step(value, fails[2]))
            .handle((value, error) -> error == null && value == 3);
}

` + main(`Random random = new Random(11);
int expected = 0;
List<CompletableFuture<Boolean>> chains = new ArrayList<>();
for (int i = 0; i < 200; i++) {
    boolean[] fails = {random.nextInt(5) == 0, random.nextInt(5) == 0, random.nextInt(5) == 0};
    if (!fails[0] && !fails[1] && !fails[2]) expected++;
    chains.add(chain(fails));
}
long success = chains.stream().filter(result -> result.join()).count();
long failed = chains.stream().filter(result -> !result.join()).count();
System.out.println("sukcesy " + success + ", błędy " + failed); // sukcesów około połowy: 0,8³ to 51%
System.out.println("zgodne z tabelą: " + (success == expected && success + failed == 200)); // true`, '') },
  },
  quiz: {
    1: Q('D', 'Co CompletableFuture daje ponad zwykły Future?', ['Gwarancję, że zadanie się uda', 'Własny procesor dla każdego zadania', 'Możliwość zwrócenia wyniku', 'Dopisywanie kolejnych kroków do wyniku'], 'Zwykły Future też zwraca wynik, ale jedyne, co można zrobić, to stać i czekać na get().'),
    2: Q('C', 'Co robi supplyAsync(() -> fetchPrice())?', ['Pobiera cenę i dopiero wraca', 'Zapisuje cenę do pliku w tle', 'Zleca pobranie w tle i od razu wraca', 'Tworzy wątek, który działa bez końca'], 'Dostajesz obietnicę ceny. Praca rusza od razu, a nie dopiero przy join().'),
    3: Q('C', 'Co robi thenApply(price -> price * 2)?', ['Pobiera cenę dwa razy', 'Zmienia wynik w pierwszej obietnicy', 'Tworzy nową obietnicę z podwojoną ceną', 'Czeka na cenę i blokuje bieżący wątek'], 'Funkcja uruchomi się, gdy cena przyjdzie. Pierwsza obietnica zostaje bez zmian.'),
    4: Q('D', 'loadOrders(user) zwraca CompletableFuture. Jak je dołączyć?', ['thenAccept()', 'thenApply() i dwa razy get()', 'exceptionally()', 'thenCompose()'], 'thenApply() dałoby obietnicę w obietnicy. thenCompose() ją spłaszcza, podobnie jak flatMap().'),
    5: Q('A', 'Kiedy uruchomi się funkcja z exceptionally()?', ['Gdy zawiedzie któryś wcześniejszy krok', 'Zawsze, na końcu łańcucha', 'Tylko gdy zawiedzie ostatni krok', 'Gdy ktoś wywoła cancel() na innej obietnicy'], 'Zwraca wartość zapasową i łańcuch idzie dalej tak, jakby nic się nie stało.'),
    6: Q('D', 'Co robi a.thenCombine(b, (x, y) -> x + y)?', ['Uruchamia b dopiero po a', 'Bierze wynik szybszej z nich', 'Łączy dwa teksty w main', 'Gdy obie są gotowe, dodaje wyniki'], 'Jeśli a i b zostały zlecone wcześniej, liczą się naraz.'),
    7: Q('C', 'Czym join() różni się od get()?', ['join() nie czeka na wynik', 'join() działa tylko raz', 'join() nie wymusza obsługi wyjątku', 'join() zwraca null zamiast błędu'], 'join() rzuca CompletionException, którego nie trzeba łapać ani deklarować. W lambdach to wygodne.'),
    8: Q('D', 'Do czego służy allOf(a, b, c)?', ['Zwraca listę trzech wyników', 'Uruchamia zadania po kolei', 'Bierze pierwszy gotowy wynik', 'Czeka, aż skończą się wszystkie'], 'Samo daje Void. Wyniki odczytasz potem przez join() na a, b i c.'),
    9: Q('A', 'Do czego służy anyOf(a, b, c)?', ['Kończy się razem z pierwszą z nich', 'Losuje jedną z nich', 'Zatrzymuje dwie wolniejsze', 'Czeka na dwie z trzech'], 'Pierwsza może też skończyć się błędem i wtedy anyOf() też ma błąd. Pozostałe pracują dalej.'),
    10: Q('C', 'Czym handle() różni się od exceptionally()?', ['Działa tylko po błędzie', 'Nie może zmienić wyniku', 'Działa po sukcesie i po błędzie', 'Zawsze tworzy nowy wątek'], 'Dostaje wynik i błąd. O tym, co zaszło, decyduje error != null.'),
    11: Q('B', 'Cena trwa 100 ms, kurs 150 ms, oba zlecone naraz. Ile czekasz?', ['Około 250 ms', 'Około 150 ms', 'Około 100 ms', 'Około 125 ms, czyli średnią'], 'Wolniejsze wyznacza czas, bo szybsze skończy w jego trakcie.'),
    12: Q('A', 'Co wypisze:', ['12', '11', '6', '10'], 'Kroki idą po kolei: 5 + 1 = 6, a potem 6 · 2 = 12.', M('', 'System.out.println(CompletableFuture.supplyAsync(() -> 5).thenApply(x -> x + 1).thenApply(x -> x * 2).join());')),
    13: Q('B', 'supplyAsync(cena).join(), potem supplyAsync(kurs).join(). Co jest nie tak?', ['Kurs przyjdzie przed ceną', 'Drugie rusza dopiero po pierwszym', 'join() wolno wywołać tylko raz', 'Wynik ceny przepadnie'], 'Zleć oba, zapamiętaj obietnice i dopiero wtedy czekaj.'),
    14: Q('A', 'Chcesz tylko wypisać wynik i nic nie zwracać. Która metoda?', ['thenAccept()', 'thenCompose()', 'thenCombine()', 'supplyAsync() wywołane drugi raz'], 'Dostaje wartość i zwraca CompletableFuture<Void>. thenRun() nie dostaje nawet wartości.'),
    15: Q('C', 'Co wypisze:', ['5', 'wyjątek', '-1', '0'], 'Dzielenie przez zero kończy pierwszy krok błędem, a zapas to -1.', M('', 'int zero = 0;\nSystem.out.println(CompletableFuture.supplyAsync(() -> 5 / zero).exceptionally(e -> -1).join());')),
    16: Q('D', 'Pierwszy z czterech kroków rzucił wyjątek. Co z trzema thenApply() po nim?', ['Dostaną null', 'Wykonają się z wartością 0', 'Wykonają się dwa razy', 'Zostaną pominięte'], 'Błąd przeskakuje aż do exceptionally() lub handle(). Jak wyjątek, który mija dalsze linie do catch.'),
    17: Q('C', 'Zlecasz supplyAsync(), nie wołasz join() ani exceptionally(), a zadanie rzuca wyjątek. Co zobaczysz?', ['Program się zatrzyma', 'Komunikat w okienku', 'Nic', 'Wyjątek w main'], 'Błąd siedzi w obietnicy, której nikt nie odczytał. Dodaj whenComplete() z zapisem do logu.'),
    18: Q('D', 'Gdzie działa supplyAsync() bez podanej puli?', ['W wątku main', 'W nowej puli dla każdego zadania', 'W wątku przeglądarki', 'We wspólnej puli programu'], 'Ma ona tyle wątków, ile rdzeni. Wolne pobrania zatrzymają innych jej użytkowników.'),
    19: Q('A', 'Do czego pasuje whenComplete()?', ['Do zapisania w logu wyniku lub błędu', 'Do podania wartości zapasowej', 'Do połączenia dwóch wyników', 'Do zatrzymania zadania'], 'Podgląda wynik i puszcza go dalej bez zmian, razem z ewentualnym błędem.'),
    20: Q('D', 'Pierwsze z trzech zadań w allOf() zawiodło po 30 ms, najdłuższe trwa 120 ms. Kiedy allOf().join() rzuci wyjątek?', ['Po 30 ms', 'Nigdy, zwróci dwa wyniki', 'Od razu przy zlecaniu', 'Po około 120 ms'], 'allOf() najpierw czeka na wszystkie, a dopiero potem zgłasza błąd.'),
    21: Q('C', 'Czym orTimeout() różni się od completeOnTimeout()?', ['Czeka dwa razy dłużej', 'Zatrzymuje cały program', 'Po czasie daje wyjątek, a nie zapas', 'Działa tylko z siecią'], 'Pierwszy pozwala osobno obsłużyć spóźnienie, drugi po cichu podstawia wartość.'),
    22: Q('C', 'obietnica.join() rzuca CompletionException. Gdzie jest prawdziwy błąd?', ['W getMessage() wątku main', 'Nie da się go poznać', 'W getCause()', 'W pliku tymczasowym'], 'CompletionException to tylko opakowanie. Przy get() podobną rolę ma ExecutionException.'),
    23: Q('A', 'Limit czasu minął i dostałeś zapas. Co z trwającym zadaniem?', ['Pracuje dalej do końca', 'Zostało zatrzymane', 'Wróciło do kolejki', 'Zmieniło wynik na null'], 'Limit dotyczy obietnicy, nie pracy. Zadanie potrzebuje własnego limitu, np. w kliencie HTTP.'),
    24: Q('C', 'Czy cancel(true) na CompletableFuture przerwie trwające zadanie?', ['Tak, od razu', 'Tak, po sekundzie', 'Nie, tylko obietnica dostanie anulowanie', 'Nie, metoda cancel() nie istnieje'], 'Obietnica nie wie, który wątek dla niej pracuje. Zwykły Future z puli potrafi go przerwać.'),
    25: Q('B', 'Co wypisze:', ['main tło', 'tło main', 'main', 'tło'], 'join() zatrzymuje main, dopóki tekst z tła nie zostanie wypisany.', M('', 'CompletableFuture<Void> task = CompletableFuture.runAsync(() -> System.out.print("tło "));\ntask.join();\nSystem.out.println("main");')),
    26: Q('C', 'Co daje CompletableFuture.completedFuture("x")?', ['Zadanie, które ruszy po minucie', 'Pustą obietnicę', 'Obietnicę z gotowym wynikiem', 'Nowy wątek z tekstem x'], 'Przydaje się w testach i gdy wynik jest już w pamięci podręcznej, a metoda ma zwracać obietnicę.'),
    27: Q('D', 'Do czego służy complete(wartość)?', ['Czeka na wynik', 'Powtarza zadanie', 'Zamyka pulę wątków', 'Ręcznie wypełnia obietnicę'], 'Np. gdy odpowiedź przychodzi wiadomością z kolejki. Drugie complete() zwróci false i nic nie zmieni.'),
    28: Q('C', 'Co wypisze:', ['b', 'ab', 'a', 'null'], 'Obietnicę wypełnia się raz. Drugie complete() jest ignorowane.', M('', 'CompletableFuture<String> box = new CompletableFuture<>();\nbox.complete("a");\nbox.complete("b");\nSystem.out.println(box.join());')),
    29: Q('A', 'Wynik już jest gotowy i dopisujesz thenApply(). Który wątek go wykona?', ['Ten, który dopisuje', 'Zawsze wątek ze wspólnej puli', 'Nowy wątek systemowy', 'Żaden, jest za późno'], 'Gdy wyniku jeszcze nie ma, zrobi to wątek kończący zadanie. Pewność daje thenApplyAsync() z pulą.'),
    30: Q('D', 'Chcesz, by ciężki krok działał w Twojej puli. Jak?', ['thenApply(f)', 'pool.thenApply(f)', 'thenApply(f).join(pool)', 'thenApplyAsync(f, pool)'], 'Samo thenApplyAsync(f) użyłoby wspólnej puli.'),
    31: Q('C', 'Co wypisze:', ['11', '10', '7', '30'], 'Oba wyniki, 3 i 4, trafiają razem do funkcji łączącej.', M('', 'var a = CompletableFuture.supplyAsync(() -> 3);\nvar b = CompletableFuture.supplyAsync(() -> 4);\nSystem.out.println(a.thenCombine(b, (x, y) -> x + y).join());')),
    32: Q('D', 'Strona ma pobrać użytkownika, a potem jego zamówienia. Czemu nie naraz?', ['Bo to dwa serwisy', 'Bo wątek jest jeden', 'Bo thenCombine() nie zna list', 'Bo zamówienia wymagają numeru użytkownika'], 'Zależne kroki muszą iść po kolei. Zrównoleglić można tylko to, co niezależne.'),
    33: Q('D', 'list.stream().map(x -> supplyAsync(...)).map(f -> f.join()).toList(). Czemu to wolne?', ['Strumienie nie znają obietnic', 'join() zlecenie powtarza', 'Pula jest pusta', 'Każde zlecenie czeka, zanim ruszy następne'], 'Strumień prowadzi element przez oba map() po kolei. Najpierw zbierz obietnice do listy.'),
    34: Q('A', 'Co wypisze:', ['OK 7', 'błąd', 'OK null', 'null'], 'Nie było błędu, więc handle() dostaje wartość 7 i error równy null.', M('', 'System.out.println(CompletableFuture.supplyAsync(() -> 7)\n        .handle((value, error) -> error != null ? "błąd" : "OK " + value).join());')),
    35: Q('C', 'W handle() sprawdzasz błąd przez value == null. Co się może stać?', ['Program się nie skompiluje', 'Błędy będą liczone podwójnie', 'Udany wynik null uznasz za błąd', 'Nic złego'], 'Zadanie może zgodnie z planem zwrócić null. Pytaj o error != null.'),
    36: Q('B', 'Które dane mogą dostać wartość zapasową?', ['Cena, za którą klient zapłaci', 'Lista „polecane dla ciebie”', 'Stan konta przed przelewem', 'Wynik sprawdzenia hasła'], 'Pusta lista poleceń nikomu nie szkodzi. Zgadnięta cena lub saldo to prawdziwa szkoda.'),
    37: Q('A', 'exceptionally(e -> 0) dla liczby opinii. Jaka jest wada?', ['Nie odróżnisz braku opinii od awarii', 'Zero zatrzyma łańcuch', 'exceptionally() nie zwraca liczb', 'Awaria się powtórzy'], 'Zwróć Optional albo osobny stan, a błąd zapisz w logu.'),
    38: Q('A', 'Co wypisze:', ['20', '10', 'CompletableFuture', '5'], 'thenCompose() czeka na wewnętrzną obietnicę i oddaje samą liczbę.', M('static CompletableFuture<Integer> twice(int x) {\n    return CompletableFuture.supplyAsync(() -> x * 2);\n}', 'System.out.println(twice(5).thenCompose(x -> twice(x)).join());')),
    39: Q('B', 'Pobierasz 500 stron przez supplyAsync() na 8 rdzeniach, każda trwa 1 s. Ile to potrwa we wspólnej puli?', ['Około 1 s', 'Około minuty lub więcej', 'Około 8 s', 'Tyle, co jedna strona'], 'Naraz idzie około 7: 500 / 7 to ponad 70 rund. Z wątkami wirtualnymi czekanie poszłoby równolegle.'),
    40: Q('B', 'Uruchamiasz 500 pobrań naraz z wątkami wirtualnymi. Na co uważać?', ['Na liczbę rdzeni', 'Na przeciążenie cudzego serwera', 'Na nazwy wątków', 'Na kolejność w kodzie'], 'Ogranicz liczbę jednoczesnych zapytań, np. semaforem. Serwer może Cię zablokować.'),
    41: Q('C', 'Czemu main kończący się bez join() gubi wynik supplyAsync()?', ['Bo wynik trafia do pliku', 'Bo zadanie rusza dopiero w join()', 'Bo wątki wspólnej puli nie trzymają programu', 'Bo Java kasuje obietnice co sekundę'], 'To demony. Gdy skończy się main, program znika razem z niedokończoną pracą.'),
    42: Q('A', 'Które kroki są zależne, więc nie mogą iść naraz?', ['Zagotowanie wody i zaparzenie herbaty', 'Tosty i jajka', 'Cena i kurs waluty', 'Opinie i zdjęcia produktu'], 'Herbata potrzebuje wyniku pierwszego kroku. W kodzie łączy je thenCompose() albo thenApply().'),
    43: Q('C', 'Kroki: A 60 ms, B po A 40 ms, obok C 80 ms. Ile trwa całość?', ['180 ms', '80 ms', '100 ms', '60 ms'], 'Najdłuższy ciąg zależności to 60 + 40. C zmieści się w tym czasie.'),
    44: Q('A', 'Skracasz C z 80 na 10 ms, a całość wyznacza droga A i B o długości 100 ms. Zysk?', ['Żaden', '70 ms', '10 ms', 'Połowa'], 'Przyspieszać warto najdłuższy ciąg zależnych kroków.'),
    45: Q('B', 'Co wypisze:', ['wyjątek', 'zapas', 'dane', 'null'], 'Zadanie trwa 2 s, a po 50 ms obietnica dostaje wartość zapasową.', M(QSLOW, 'System.out.println(CompletableFuture.supplyAsync(() -> slow(2000, "dane"))\n        .completeOnTimeout("zapas", 50, TimeUnit.MILLISECONDS).join());')),
    46: Q('D', 'Dwa pytania o ten sam klucz przychodzą naraz. Jak pobrać dane raz?', ['Uśpić drugie pytanie na sekundę', 'Pobrać dwa razy i porównać', 'Zablokować cały program', 'Trzymać w mapie obietnicę zamiast wyniku'], 'computeIfAbsent() da obu tę samą obietnicę, nawet gdy pobieranie jeszcze trwa.'),
    47: Q('D', 'W takiej pamięci podręcznej pobranie się nie udało. Co zrobić z wpisem?', ['Zostawić na zawsze', 'Zamienić na pusty tekst', 'Skopiować do drugiej mapy', 'Usunąć, by następne pytanie spróbowało znów'], 'Inaczej chwilowa awaria byłaby zapamiętana do końca działania programu.'),
    48: Q('B', 'Ponawiasz nieudane pobranie po 200 ms. Czym poczekać bez zajmowania wątku?', ['Thread.sleep(200) we wspólnej puli', 'CompletableFuture.delayedExecutor()', 'Pustą pętlą', 'join() na tej samej obietnicy'], 'delayedExecutor(200, MILLISECONDS) uruchomi zadanie później, a wątek w tym czasie jest wolny.'),
    49: Q('D', 'Metoda, która po błędzie zleca nowe zadanie w tle, to:', ['exceptionally()', 'whenComplete()', 'thenAccept()', 'exceptionallyCompose()'], 'Ma się tak do exceptionally(), jak thenCompose() do thenApply(). Jest od Javy 12.'),
    50: Q('B', 'Co wypisze:', ['log dane', 'log zapas', 'zapas', 'dane'], 'whenComplete() tylko wypisuje „log”, a błąd idzie dalej do exceptionally().', M('static String fail() {\n    throw new IllegalStateException("x");\n}', 'System.out.println(CompletableFuture.supplyAsync(() -> fail())\n        .whenComplete((value, error) -> System.out.print("log "))\n        .exceptionally(error -> "zapas").join());')),
    51: Q('B', 'Gdzie postawić exceptionally(), by złapało błąd z każdego kroku?', ['Na początku łańcucha', 'Na końcu łańcucha', 'Po pierwszym kroku', 'W osobnym wątku'], 'Łapie tylko błędy sprzed siebie. W środku przydaje się, gdy zapas dotyczy jednego kroku.'),
    52: Q('B', 'exceptionally() stoi w środku, a krok po nim rzuca wyjątek. Co się stanie?', ['To samo exceptionally() go złapie', 'Błąd dojdzie do końca łańcucha', 'Krok się powtórzy', 'Wynikiem będzie zapas'], 'Tak samo catch nie łapie wyjątków z kodu pod nim.'),
    53: Q('D', 'Co zwraca HttpClient.sendAsync()?', ['Gotową odpowiedź', 'Wątek', 'Zwykły tekst', 'CompletableFuture z odpowiedzią'], 'Dopiszesz thenApply(response -> response.body()) i dalsze kroki bez czekania.'),
    54: Q('B', 'Serwer odpowiedział kodem 500. Czy sendAsync() skończy się błędem?', ['Tak, zawsze wyjątkiem', 'Nie, odpowiedź przyszła, sprawdź kod sam', 'Tak, po minucie', 'Nie, bo zwróci null'], 'Wyjątek oznacza brak odpowiedzi. Kod 500 zamień na błąd w kroku thenApply().'),
    55: Q('C', 'Co wypisze:', ['zły', 'null', 'CompletionException', 'IllegalStateException'], 'Błąd z supplyAsync() dociera opakowany. Prawdziwy byłby w getCause().', M('static String fail() {\n    throw new IllegalStateException("zły");\n}', 'System.out.println(CompletableFuture.supplyAsync(() -> fail())\n        .exceptionally(error -> error.getClass().getSimpleName()).join());')),
    56: Q('A', 'W kroku thenApply() wołasz inną obietnicę i jej join(). Jaka jest wada?', ['Wątek puli stoi zamiast pracować', 'Wynik będzie zły', 'Obietnica policzy się dwa razy', 'Krok zostanie pominięty'], 'Przy wielu takich krokach pula może stanąć cała. Użyj thenCompose().'),
    57: Q('B', 'Czemu join() po allOf(a, b).join() jest w porządku?', ['Bo Java go pomija', 'Bo wyniki już są, więc nie czeka', 'Bo działa w innym wątku', 'Bo zwraca null'], 'Wszystkie obietnice są zakończone, więc join() tylko odczytuje wartości.'),
    58: Q('B', 'Co wypisze:', ['[2, 1]', '[1, 2]', '[2]', '[]'], 'Kolejność wyznacza lista obietnic, a nie to, która skończyła pierwsza.', M(QSLOW, 'var parts = List.of(\n        CompletableFuture.supplyAsync(() -> slow(100, 1)),\n        CompletableFuture.supplyAsync(() -> slow(10, 2)));\nSystem.out.println(parts.stream().map(part -> part.join()).toList());')),
    59: Q('C', 'Ile wątków potrzeba, by obietnica czekała na wynik?', ['Jeden na każdą obietnicę', 'Dwa', 'Żadnego, to tylko zapis kroków', 'Tyle, ile rdzeni'], 'Wątek jest zajęty dopiero wtedy, gdy ktoś woła join() albo gdy pracuje samo zadanie.'),
    60: Q('A', 'Prosty kod: pobierz A, na jego podstawie B, potem zapisz C. Co jest najczytelniejsze?', ['Zwykłe wywołania w wątku wirtualnym', 'Trzy zagnieżdżone thenCompose()', 'Trzy osobne pule', 'anyOf() z trzech zadań'], 'Kroki i tak idą po kolei, a try/catch działa normalnie. Obietnice zyskują przy łączeniu wielu wyników.'),
    61: Q('C', 'Co oznacza typ CompletableFuture<Void>?', ['Zadanie nigdy się nie skończy', 'Wynik został zgubiony', 'Wiadomo kiedy koniec, ale wartości nie ma', 'Zadanie zwraca zero'], 'join() odda null. Nadal warto go wywołać, bo pokaże ewentualny błąd.'),
    62: Q('A', 'Co wypisze:', ['true false', 'false true', 'true true', 'false false'], 'completedFuture() jest gotowa od razu, a pustej nikt jeszcze nie wypełnił.', M('', 'System.out.println(CompletableFuture.completedFuture(1).isDone() + " " + new CompletableFuture<Integer>().isDone());')),
    63: Q('D', 'new CompletableFuture<>() i join(), ale nikt nie woła complete(). Skutek?', ['null', 'Wyjątek po sekundzie', 'Pusty wynik', 'Czekanie bez końca'], 'Dodaj orTimeout() i pamiętaj o completeExceptionally(), gdy coś pójdzie źle.'),
    64: Q('C', 'Ręcznie wypełniasz obietnicę w kodzie, który może rzucić wyjątek. Co zrobić w catch?', ['Nic', 'Wywołać complete(null)', 'Wywołać completeExceptionally(e)', 'Utworzyć nową obietnicę'], 'Inaczej czekający nigdy się nie dowie, że wyniku nie będzie.'),
    65: Q('B', 'Pierwsza z kopii serwisu odpowiada błędem, a anyOf() od razu zgłasza błąd. Czego chciałeś?', ['Ostatniej odpowiedzi', 'Pierwszej udanej odpowiedzi', 'Średniej odpowiedzi', 'Wszystkich odpowiedzi'], 'Trzeba to napisać samemu: wspólna obietnica, którą każda udana kopia próbuje wypełnić.'),
    66: Q('D', 'Co wypisze:', ['2', '3', '6', '1'], 'Po błędzie w pierwszym kroku oba thenApply() są pomijane, a zapas wynosi 1.', M('static int fail() {\n    throw new IllegalStateException();\n}', 'System.out.println(CompletableFuture.supplyAsync(() -> fail())\n        .thenApply(x -> x + 1)\n        .thenApply(x -> x * 3)\n        .exceptionally(e -> 1).join());')),
    67: Q('A', 'Dopisujesz dwa różne thenApply() do tej samej obietnicy. Co się stanie?', ['Oba dostaną ten sam wynik', 'Drugie zastąpi pierwsze', 'Drugie dostanie wynik pierwszego', 'Wyjątek'], 'Powstają dwie osobne gałęzie. Łańcuch tworzysz dopiero, dopisując krok do wyniku poprzedniego.'),
    68: Q('A', 'Wywołujesz p.thenApply(f) i ignorujesz zwróconą wartość, a potem p.join(). Co dostaniesz?', ['Wynik bez zmiany z f', 'Wynik po zmianie z f', 'null', 'Dwa wyniki'], 'Nowa obietnica przepadła. Pisz: p = p.thenApply(f) albo łącz wywołania.'),
    69: Q('B', 'Jak ustawić limit czasu dla całego łańcucha?', ['orTimeout() po pierwszym kroku', 'orTimeout() na końcu łańcucha', 'Thread.sleep() w main', 'Nie da się'], 'Limit liczy się od jego dopisania i dotyczy obietnicy, na której go wywołasz.'),
    70: Q('C', 'Co wypisze:', ['1', '3', '2', '0'], 'Obie obietnice wychodzą z tego samego wyniku 1, więc druga daje 1 + 1.', M('', 'CompletableFuture<Integer> one = CompletableFuture.completedFuture(1);\none.thenApply(x -> x + 10);\nSystem.out.println(one.thenApply(x -> x + 1).join());')),
    71: Q('A', 'Użytkownik zapisany w ThreadLocal: czy będzie widoczny w supplyAsync()?', ['Nie, to inny wątek', 'Tak, zawsze', 'Tak, ale tylko w thenApply()', 'Nie, bo obietnica go usuwa'], 'Odczytaj go przed zleceniem do zmiennej i użyj jej w lambdzie.'),
    72: Q('B', 'Zmieniasz zwykłą listę wyników wewnątrz kilku obietnic naraz. Co grozi?', ['Nic, obietnice się pilnują', 'Zgubione elementy', 'Zwolnienie main', 'Zmiana typu listy'], 'To dalej kilka wątków i jedna lista. Zwracaj wartości i zbierz je po join().'),
    73: Q('B', 'Zadanie w supplyAsync() rzuca IOException. Czemu się nie kompiluje?', ['IOException nie istnieje w tle', 'Supplier nie pozwala na wyjątki sprawdzane', 'Brakuje join()', 'Potrzebny jest Runnable'], 'Złap go w środku i rzuć np. UncheckedIOException z oryginałem w środku.'),
    74: Q('D', 'Test sprawdza łańcuch obietnic. Czego powinien unikać?', ['join() z limitem', 'completedFuture() zamiast sieci', 'Sprawdzenia błędu', 'Thread.sleep(1000) zamiast czekania na wynik'], 'Sen raz jest za długi, raz za krótki. orTimeout() i join() skończą dokładnie na czas.'),
    75: Q('A', 'Co wypisze:', ['zapas', 'dane', 'null', 'wyjątek'], 'Obietnica dostała błąd ręcznie, więc join() odbiera wartość z exceptionally().', M('', 'CompletableFuture<String> box = new CompletableFuture<>();\nCompletableFuture<String> safe = box.exceptionally(error -> "zapas");\nbox.completeExceptionally(new IllegalStateException());\nbox.complete("dane");\nSystem.out.println(safe.join());')),
    76: Q('D', 'Jak poznać po czasie, że zadania idą jedno po drugim, a nie naraz?', ['Czas równy najdłuższemu', 'Czas równy zero', 'Czas losowy', 'Czas równy sumie wszystkich'], 'Szukaj join() między zleceniami albo zbyt małej puli.'),
    77: Q('B', 'thenApply() a thenApplyAsync(): kiedy wystarczy pierwsze?', ['Przy pobieraniu z sieci', 'Przy krótkim przeliczeniu', 'Przy zapisie dużego pliku', 'Nigdy'], 'Przełączenie na inny wątek kosztuje więcej niż dodanie dwóch liczb.'),
    78: Q('A', 'Zewnętrzny serwis zwykle odpowiada w 50 ms, a czasem w 30 s. Co dodać?', ['Limit czasu i plan, co dalej', 'Więcej rdzeni', 'Drugie join()', 'Dłuższe czekanie w main'], 'Bez limitu kilka wolnych odpowiedzi potrafi zatrzymać całą stronę.'),
    79: Q('B', 'Co wypisze:', ['100', '90', '110', '10'], 'Rabat pobiera się niezależnie, a potem 100 − 10 = 90.', M('', 'var price = CompletableFuture.supplyAsync(() -> 100);\nvar discount = CompletableFuture.supplyAsync(() -> 10);\nSystem.out.println(price.thenCombine(discount, (p, d) -> p - d).join());')),
    80: Q('B', 'Łączysz 10 obietnic w jedną. Co jest wygodniejsze niż 9 razy thenCombine()?', ['10 razy get() w main przed zleceniem', 'allOf() i zebranie wyników z listy', 'anyOf()', 'Jedna długa lambda'], 'Trzymaj obietnice na liście: allOf(…).thenApply(x -> lista join()).'),
    81: Q('B', 'allOf() bez żadnych argumentów. Co się stanie?', ['Czeka bez końca', 'Jest od razu gotowe', 'Rzuca wyjątek', 'Zwraca null zamiast obietnicy'], 'Nie ma na co czekać. Dzięki temu pusta lista nie wymaga osobnego warunku.'),
    82: Q('B', 'Klient zamknął stronę, a trzy pobrania trwają. Co zrobi przerwanie samej obietnicy?', ['Zatrzyma serwery', 'Pobrania i tak pójdą do końca', 'Usunie dane z bazy', 'Zwolni pamięć przeglądarki'], 'Aby naprawdę przerwać pracę, trzymaj Future z puli albo własną flagę.'),
    83: Q('C', 'Co wypisze:', ['błąd', 'OK', 'za wolno', 'null'], 'Limit 50 ms mija pierwszy i obietnica kończy się wyjątkiem TimeoutException.', M(QSLOW, 'System.out.println(CompletableFuture.supplyAsync(() -> slow(2000, "OK"))\n        .orTimeout(50, TimeUnit.MILLISECONDS)\n        .exceptionally(error -> error instanceof TimeoutException ? "za wolno" : "błąd").join());')),
    84: Q('C', 'Czemu Java daje osobne metody thenApply i thenCompose?', ['Dla starszych programów', 'Jedna jest szybsza', 'Funkcja zwraca wartość albo kolejną obietnicę', 'Jedna działa w main, druga w puli'], 'Ten sam podział znasz ze strumieni: map() i flatMap().'),
    85: Q('D', 'Która pula pasuje do pobierania danych przez CompletableFuture?', ['Wspólna', 'Z jednym wątkiem', 'ForkJoinPool(1)', 'Executors.newVirtualThreadPerTaskExecutor()'], 'Czekające wątki wirtualne prawie nic nie kosztują, a wspólna pula zostaje wolna.'),
    86: Q('D', 'supplyAsync(praca, pool), a potem pool.close(). Co z pracą?', ['Zostanie ucięta', 'Przejdzie do wspólnej puli', 'Zacznie się od nowa', 'close() poczeka, aż się skończy'], 'Nie wolno tylko zlecać do tej puli nowych kroków po zamknięciu.'),
    87: Q('A', 'Zadanie w tle trwa 5 s, a join() stoi w wątku okna programu. Co zobaczy użytkownik?', ['Zamrożone okno', 'Szybszy wynik', 'Pusty wynik', 'Dwa okna'], 'Zamiast join() dopisz krok, który po zakończeniu odświeży okno.'),
    88: Q('D', 'Co wypisze:', ['B', 'null', 'AB', 'A'], 'Pierwsza skończona obietnica to A, bo druga trwa 2 s.', M(QSLOW, 'System.out.println(CompletableFuture.anyOf(\n        CompletableFuture.supplyAsync(() -> slow(10, "A")),\n        CompletableFuture.supplyAsync(() -> slow(2000, "B"))).join());')),
    89: Q('A', 'Recenzja: metoda zwraca CompletableFuture, ale w środku woła join(). Co powiesz?', ['Obiecuje pracę w tle, a blokuje wywołującego', 'Świetnie, wynik jest pewny', 'Trzeba dodać drugie join()', 'Trzeba zwracać Thread'], 'Zwróć obietnicę z dalszymi krokami, a czekanie zostaw temu, kto naprawdę potrzebuje wyniku.'),
    90: Q('A', 'Dwie obietnice zapisują do bazy: zamówienie i płatność. Jedna zawiodła. Co z drugą?', ['Zapis zostaje, trzeba go cofnąć samemu', 'Cofnie się sama', 'Baza zablokuje obie', 'allOf() ją usunie'], 'Obietnice nie są transakcją. Rzeczy, które muszą być razem, zapisz w jednej transakcji.'),
    91: Q('D', 'Która para metod czeka i blokuje wątek?', ['thenApply() i thenAccept()', 'supplyAsync() i runAsync()', 'handle() i whenComplete()', 'get() i join()'], 'Reszta tylko opisuje, co ma się stać później.'),
    92: Q('B', 'Co wypisze:', ['wyjątek', 'null', '0', 'puste'], 'thenAccept() zużywa wartość i nic nie oddaje, więc wynikiem jest null.', M('', 'System.out.println(CompletableFuture.supplyAsync(() -> 5).thenAccept(x -> { }).join());')),
    93: Q('C', 'Log pokazuje tylko „java.util.concurrent.CompletionException”. Jak poprawić zapis?', ['Usunąć log', 'Zapisać datę', 'Zapisać też getCause()', 'Zamienić join() na sleep()'], 'Najlepiej przekaż cały wyjątek do loggera. Wypisze on opakowanie i prawdziwą przyczynę.'),
    94: Q('C', 'Ponawiasz nieudaną płatność przez exceptionallyCompose(). Czego pilnować?', ['Koloru przycisku', 'Nazwy wątku', 'By klient nie zapłacił dwa razy', 'By prób było jak najwięcej'], 'Pierwsza próba mogła się udać, a zginęła tylko odpowiedź. Wysyłaj ten sam numer płatności.'),
    95: Q('D', 'Która wersja uruchamia oba pobrania naraz?', ['a().join(); b().join();', 'a().thenCompose(x -> b())', 'a().thenApply(x -> b().join())', 'var a = a(); var b = b(); a.join(); b.join();'], 'Oba zlecenia padają przed pierwszym czekaniem. W pozostałych b czeka na a.'),
    96: Q('A', 'Co wypisze:', ['3', '0', '1', 'wyjątek'], 'allOf() czeka na trzy zadania, więc licznik jest już pełny.', M('', 'AtomicInteger done = new AtomicInteger();\nCompletableFuture<?>[] parts = new CompletableFuture<?>[3];\nfor (int i = 0; i < 3; i++) parts[i] = CompletableFuture.runAsync(() -> done.incrementAndGet());\nCompletableFuture.allOf(parts).join();\nSystem.out.println(done.get());')),
    97: Q('B', 'Zadanie w tle liczy sumę miliarda liczb. Czy CompletableFuture przyspieszy samo liczenie?', ['Tak, wielokrotnie', 'Nie, policzy je jeden wątek', 'Tak, jeśli wywołasz join()', 'Nie, obietnice nie liczą'], 'Przenosi pracę w tło, ale jej nie dzieli. Do podziału służy parallel() lub ForkJoinPool.'),
    98: Q('C', 'Ile razy wykona się zadanie, jeśli wywołasz join() trzy razy?', ['Trzy', 'Zero', 'Raz', 'Zależy od puli'], 'Wynik jest zapamiętany w obietnicy. Do ponownego wykonania potrzebne jest nowe zlecenie.'),
    99: Q('D', 'Która lista opisuje bezpieczne pobieranie danych z sieci?', ['Wspólna pula i brak limitu', 'join() po każdym zleceniu', 'exceptionally(e -> null) wszędzie', 'Własna pula, limit czasu, obsługa błędu'], 'null bez zapisu w logu tylko przenosi kłopot dalej, zwykle jako NullPointerException.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Zleć, co się da naraz, opisz kroki, czekaj na końcu', 'Czekaj po każdym zleceniu', 'Błędy w tle nie mają znaczenia', 'Limit czasu zatrzymuje pracę'], 'I pamiętaj o limicie oraz o tym, które dane mogą mieć wartość zapasową.'),
  },
  grafiki: [
    { plik: 'q-czas', pytania: [11, 13, 76, 95], svg: ['warstwy', { title: 'Cena 100 ms, kurs 150 ms',
      alt: 'join po każdym zleceniu: 250 ms. Zlecone oba, potem join: 150 ms.',
      rows: [{ name: 'zleć, czekaj, zleć', desc: 'kurs rusza dopiero po cenie: 100 + 150', tag: '250 ms', tone: 'no' }, { name: 'zleć oba, czekaj', desc: 'liczy się tylko wolniejsze', tag: '150 ms', tone: 'ok' }], note: 'Zapamiętaj obietnicę w zmiennej i dopiero potem wołaj join().' }] },
    { plik: 'q-blad', pytania: [5, 16, 51, 66], svg: ['przeplyw', { title: 'Co się dzieje po błędzie?',
      alt: 'supplyAsync rzuca wyjątek, thenApply jest pominięte, exceptionally daje zapas, następny thenApply działa normalnie.',
      steps: [{ code: 'supplyAsync', lines: ['rzuca', 'wyjątek'], tone: 'no' }, { code: 'thenApply', lines: ['pominięte'], tone: 'brak' }, { code: 'exceptionally', lines: ['daje', 'zapas'], tone: 'host' }, { code: 'thenApply', lines: ['działa', 'na zapasie'], tone: 'ok' }],
      note: 'Działa to jak catch: łapie tylko to, co było wcześniej.' }] },
    { plik: 'q-trzy', pytania: [10, 19, 35], svg: ['warstwy', { title: 'Trzy sposoby na koniec zadania',
      alt: 'exceptionally: tylko po błędzie, zmienia wynik. handle: zawsze, zmienia wynik. whenComplete: zawsze, nie zmienia.',
      rows: [{ name: 'exceptionally', desc: 'tylko po błędzie, podaje zapas', tag: 'zmienia', tone: 'host' }, { name: 'handle', desc: 'po sukcesie i po błędzie', tag: 'zmienia', tone: 'vio' }, { name: 'whenComplete', desc: 'po sukcesie i po błędzie, np. log', tag: 'nie zmienia', tone: 'net' }], note: 'W handle i whenComplete o błędzie mówi error != null.' }] },
    { plik: 'q-limit', pytania: [21, 23, 24, 82], svg: ['warstwy', { title: 'Zadanie trwa 300 ms, limit 50 ms',
      alt: 'Obietnica po 50 ms ma wyjątek albo zapas, a zadanie pracuje do 300 ms.',
      rows: [{ name: 'orTimeout', desc: 'obietnica kończy się TimeoutException', tag: 'po 50 ms', tone: 'no' }, { name: 'completeOnTimeout', desc: 'obietnica dostaje wartość zapasową', tag: 'po 50 ms', tone: 'host' }, { name: 'samo zadanie', desc: 'nic nie wie o limicie i pracuje dalej', tag: 'do 300 ms', tone: 'brak' }], note: 'Limit ustaw też w kliencie HTTP lub bazie, żeby praca ustała.' }] },
    { plik: 'q-droga', pytania: [42, 43, 44], svg: ['warstwy', { title: 'Śniadanie: co wyznacza czas?',
      alt: 'Woda i herbata: 100 ms. Tosty 80 ms. Jajka 50 ms. Całość 100 ms.',
      rows: [{ name: 'woda → herbata', desc: '60 + 40, bo jedno czeka na drugie', tag: '100 ms', tone: 'no' }, { name: 'tosty', desc: 'robią się obok', tag: '80 ms', tone: 'ok' }, { name: 'jajka', desc: 'robią się obok', tag: '50 ms', tone: 'ok' }], note: 'Całość trwa 100 ms. Skrócić ją można tylko w pierwszym wierszu.' }] },
  ],
};
