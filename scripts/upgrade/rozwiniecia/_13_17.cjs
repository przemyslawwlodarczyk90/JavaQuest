// 13/17: sekcje dodatkowe (programy uruchamiane przez hib.sh, wynik po "// Wynik:")
const IMP = `import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.LoggerContext;
import ch.qos.logback.classic.encoder.PatternLayoutEncoder;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.ConsoleAppender;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;`;
const SETUP = `class Setup {                                  // zastepuje plik logback.xml
    static void pattern(String pattern) {
        LoggerContext context = (LoggerContext) LoggerFactory.getILoggerFactory();
        context.reset();
        PatternLayoutEncoder encoder = new PatternLayoutEncoder();
        encoder.setContext(context);
        encoder.setPattern(pattern);
        encoder.start();
        ConsoleAppender<ILoggingEvent> console = new ConsoleAppender<>();
        console.setContext(context);
        console.setEncoder(encoder);
        console.start();
        context.getLogger("ROOT").addAppender(console);
        context.getLogger("ROOT").setLevel(Level.INFO);
    }
}`;
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: skąd podpis się bierze i gdzie ginie', t: 'Patrz tylko na nawias kwadratowy na początku wpisu.\n\n1. **Jedno `put`, dwa wpisy.** Podpis dokleja się sam.\n2. **Nowy wątek.** Nawias jest pusty.\n3. **Kopia mapy.** Podpis wraca, także w innym wątku.\n4. **Wyciek.** Jeden wątek puli, pierwsze zadanie nie sprząta. Gość zostaje podpisany jako Ola.\n5. **Ten sam kod z `finally`.** Gość jest bez podpisu i tak ma być.\n6. **`putCloseable`.** Na koniec bloku klucz znika, a stara wartość nie wraca.\n\nNajważniejszy jest punkt 4. Nie ma tam żadnego błędu na ekranie, a log mówi nieprawdę.', k: `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
${IMP}

${SETUP}

static void runAndWait(Runnable task) throws Exception {
    Thread thread = new Thread(task);
    thread.start();
    thread.join();
}

Setup.pattern("[%X{user}] %msg%n");
Logger log = LoggerFactory.getLogger("Sklep");

MDC.put("user", "ola");
log.info("1. start");
log.info("1. koniec");

runAndWait(() -> log.info("2. nowy watek"));

Map<String, String> copy = MDC.getCopyOfContextMap();          // jeszcze w watku glownym
runAndWait(() -> {
    MDC.setContextMap(copy);
    log.info("3. nowy watek z kopia");
});
MDC.clear();

ExecutorService pool = Executors.newFixedThreadPool(1);        // jeden watek dla wszystkich zadan
pool.submit(() -> {
    MDC.put("user", "ola");
    log.info("4. zamowienie");                                 // brak clear()
}).get();
pool.submit(() -> log.info("4. wizyta goscia")).get();
pool.submit(() -> MDC.clear()).get();

pool.submit(() -> {
    MDC.put("user", "ola");
    try {
        log.info("5. zamowienie");
    } finally {
        MDC.clear();
    }
}).get();
pool.submit(() -> log.info("5. wizyta goscia")).get();
pool.shutdown();

MDC.put("user", "ola");
try (MDC.MDCCloseable ignored = MDC.putCloseable("user", "admin")) {
    log.info("6. w bloku");
}
log.info("6. po bloku");
MDC.clear();
// Wynik:
// [ola] 1. start
// [ola] 1. koniec
// [] 2. nowy watek
// [ola] 3. nowy watek z kopia
// [ola] 4. zamowienie
// [ola] 4. wizyta goscia
// [ola] 5. zamowienie
// [] 5. wizyta goscia
// [admin] 6. w bloku
// [] 6. po bloku` },
  { po: 9, h: 'Mały program od początku do końca: serwer, w którym każdy wpis ma właściciela', t: 'Prawdziwy serwer HTTP z JDK, trzy żądania naraz i wysyłka e-maili w osobnej puli. Mimo to z logu da się odczytać historię każdego żądania.\n\n1. **`withRequestId`** to filtr. Bierze numer z nagłówka, sprawdza go, ustawia MDC, a w `finally` czyści.\n2. **`OrderService`** nie wie nic o MDC. Po prostu loguje.\n3. **E-mail idzie do puli** przez `withMdc`, więc zachowuje numer.\n4. **Zły numer od klienta** (z niedozwolonymi znakami) zostaje zastąpiony własnym.\n5. **Numer wraca w nagłówku**, żeby klient mógł go podać w zgłoszeniu.\n\nŻądania biegną równolegle, więc kolejność wpisów bywa różna. Dlatego na końcu program **grupuje wpisy po numerze**. Dokładnie to robi narzędzie do logów, gdy wpiszesz numer w wyszukiwarkę.', k: `import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import ch.qos.logback.classic.LoggerContext;
import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.AppenderBase;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;

class Memory extends AppenderBase<ILoggingEvent> {               // appender, ktory zbiera wpisy w pamieci
    final List<ILoggingEvent> events = Collections.synchronizedList(new ArrayList<>());
    protected void append(ILoggingEvent event) {
        event.prepareForDeferredProcessing();                    // zapamietaj MDC z tej chwili
        events.add(event);
    }
}

class OrderService {                                             // ani slowa o MDC
    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private final ExecutorService mail = Executors.newFixedThreadPool(2);

    int place(String product) {
        log.info("zamowienie: {}", product);
        if (product.equals("jednorozec")) {
            log.warn("brak w magazynie");
            return 409;
        }
        mail.submit(Main.withMdc(() -> log.info("e-mail wyslany")));
        return 201;
    }

    void close() throws InterruptedException {
        mail.shutdown();
        mail.awaitTermination(5, TimeUnit.SECONDS);
    }
}

static Runnable withMdc(Runnable task) {
    Map<String, String> context = MDC.getCopyOfContextMap();     // watek, ktory zleca
    return () -> {
        if (context != null) MDC.setContextMap(context);         // watek, ktory wykonuje
        try { task.run(); } finally { MDC.clear(); }
    };
}

static HttpHandler withRequestId(HttpHandler next) {             // filtr
    return exchange -> {
        String id = exchange.getRequestHeaders().getFirst("X-Request-Id");
        if (id == null || !id.matches("[A-Za-z0-9-]{1,20}")) id = "nowy-1";   // naprawde: UUID.randomUUID()
        MDC.put("requestId", id);
        exchange.getResponseHeaders().set("X-Request-Id", id);
        try { next.handle(exchange); } finally { MDC.clear(); }
    };
}

static CompletableFuture<String> order(HttpClient client, int port, String id, String product) {
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/" + product)).header("X-Request-Id", id).build();
    return client.sendAsync(request, HttpResponse.BodyHandlers.discarding())
            .thenApply(r -> product + ": " + r.statusCode() + ", numer " + r.headers().firstValue("X-Request-Id").orElse("?"));
}

Memory memory = new Memory();
LoggerContext context = (LoggerContext) LoggerFactory.getILoggerFactory();
context.reset();
memory.setContext(context);
memory.start();
context.getLogger("ROOT").addAppender(memory);
context.getLogger("ROOT").setLevel(Level.INFO);

OrderService service = new OrderService();
ExecutorService workers = Executors.newFixedThreadPool(3);
HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
server.setExecutor(workers);
server.createContext("/", withRequestId(exchange -> {
    exchange.sendResponseHeaders(service.place(exchange.getRequestURI().getPath().substring(1)), -1);
    exchange.close();
}));
server.start();

HttpClient client = HttpClient.newHttpClient();
int port = server.getAddress().getPort();
List<CompletableFuture<String>> answers = List.of(order(client, port, "REQ-1", "kubek"),
        order(client, port, "REQ-2", "jednorozec"), order(client, port, "zly<numer>", "talerz"));
for (CompletableFuture<String> answer : answers) System.out.println(answer.join());
service.close();
server.stop(0);
workers.shutdown();

System.out.println();
Map<String, List<String>> history = new TreeMap<>();
for (ILoggingEvent event : memory.events)
    history.computeIfAbsent(event.getMDCPropertyMap().getOrDefault("requestId", "BEZ PODPISU"), key -> new ArrayList<>())
           .add(event.getLevel() + " " + event.getFormattedMessage());
history.forEach((id, lines) -> System.out.println(id + " -> " + lines));
// Wynik:
// kubek: 201, numer REQ-1
// jednorozec: 409, numer REQ-2
// talerz: 201, numer nowy-1
//
// REQ-1 -> [INFO zamowienie: kubek, INFO e-mail wyslany]
// REQ-2 -> [INFO zamowienie: jednorozec, WARN brak w magazynie]
// nowy-1 -> [INFO zamowienie: talerz, INFO e-mail wyslany]` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Nawias jest zawsze pusty.** Inna nazwa klucza w kodzie i we wzorcu. Ustaw na chwilę `[%X]` i zobacz, co jest w środku.\n- **Nie ma nawet nawiasu.** We wzorcu brakuje `%X{…}`.\n- **Podpis znika w połowie żądania.** Praca przeszła do innego wątku. Opakuj zadanie w `withMdc`.\n- **Podpis znika po wyjściu z jednej metody.** Ktoś wywołał w środku `clear()`.\n- **Wpisy są podpisane cudzym numerem.** Brakuje `clear()` w `finally`.\n- **Tylko część wpisów z pętli ma podpis.** To `parallelStream`.\n- **Po bloku z `putCloseable` nie ma starej wartości.** Ono tylko usuwa. Zapamiętaj ją sam.\n- **`NullPointerException` przy kopiowaniu.** `getCopyOfContextMap()` oddało `null`.\n- **Test przechodzi sam, a z innymi nie.** Poprzedni zostawił coś w MDC. Dodaj `clear()` w `@AfterEach`.\n- **Kod się nie kompiluje przy `put("id", 7)`.** Wartość musi być tekstem.' },
];
