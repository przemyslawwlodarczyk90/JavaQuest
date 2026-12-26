// 07/15 listenery: start i stop, zasoby, watki, sesje, zmiany atrybutow, zadania i bledy
const { FL, BROWSER, imp, main, G, KL, metoda, PR, Q, SERWER, S_IMP, wciecie } = require('./_07_wspolne.cjs');
// importy dobierane po nazwach klas uzytych w rozwiazaniu
const ZNANE = ['jakarta.servlet.Filter', 'jakarta.servlet.FilterChain', 'jakarta.servlet.ServletContext', 'jakarta.servlet.ServletContextEvent', 'jakarta.servlet.ServletContextListener', 'jakarta.servlet.ServletContextAttributeEvent', 'jakarta.servlet.ServletContextAttributeListener',
  'jakarta.servlet.ServletException', 'jakarta.servlet.ServletRequestEvent', 'jakarta.servlet.ServletRequestListener', 'jakarta.servlet.http.HttpFilter', 'jakarta.servlet.http.HttpSession', 'jakarta.servlet.http.HttpSessionEvent', 'jakarta.servlet.http.HttpSessionListener',
  'jakarta.servlet.http.HttpSessionBindingEvent', 'jakarta.servlet.http.HttpSessionBindingListener', 'jakarta.servlet.http.HttpSessionAttributeListener', 'jakarta.servlet.http.HttpSessionIdListener', 'org.apache.tomcat.util.descriptor.web.FilterDef', 'org.apache.tomcat.util.descriptor.web.FilterMap',
  'lang.reflect.Proxy', 'net.CookieManager', 'time.Clock', 'time.Duration', 'time.Instant', 'time.ZoneOffset', 'util.ArrayDeque', 'util.ArrayList', 'util.Deque', 'util.EventListener', 'util.HashMap', 'util.List', 'util.Map', 'util.Set', 'util.UUID', 'util.function.Consumer',
  'util.concurrent.ConcurrentHashMap', 'util.concurrent.CopyOnWriteArrayList', 'util.concurrent.CountDownLatch', 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.ScheduledExecutorService', 'util.concurrent.TimeUnit', 'util.concurrent.atomic.AtomicBoolean', 'util.concurrent.atomic.AtomicInteger'];
const auto = (kod, baza) => imp(...baza, ...ZNANE.filter((z) => new RegExp(`\\b${z.split('.').pop()}\\b`).test(kod))) + kod;
const LIS = `// rejestruje gotowe obiekty przy starcie, w podanej kolejności
static void listeners(Server server, EventListener... listeners) {
    server.context.addServletContainerInitializer((classes, context) -> {
        for (EventListener listener : listeners) context.addListener(listener);
    }, Set.of());
}

`;
const S = (kod, ...klocki) => auto(SERWER + LIS + klocki.join('') + kod, S_IMP);
const TYPY = { context: 'ServletContextEvent', session: 'HttpSessionEvent', request: 'ServletRequestEvent', value: 'HttpSessionBindingEvent' };
const ev = (n, b, typ) => `@Override\npublic void ${n}(${typ || TYPY[n.match(/^[a-z]+/)[0]]} event) {\n${wciecie(b, 4)}\n}`;
const CL = (n, i, ...m) => `static class ${n} implements ${i} {\n${wciecie(m.join('\n\n'), 4)}\n}\n\n`;
const SC = 'ServletContextListener', SS = 'HttpSessionListener', SA = 'HttpSessionAttributeListener', SR = 'ServletRequestListener';
const get = (n, b, r) => KL(n, metoda('doGet', b, r));
const OK = get('PageServlet', 'response.getWriter().print("strona");');
const LOGIN = get('LoginServlet', 'request.getSession().setAttribute("user", request.getParameter("kto")); // w ćwiczeniu bez hasła', '') + get('LogoutServlet', `HttpSession session = request.getSession(false);
if (session != null) session.invalidate();`, '');
const NAZWY = ['FirstListener', 'SecondListener'];
const QL = (l, q, opts, w, lis, serwlet, sp = {}) => Q(l, q, opts, w, lis.map((x, i) => `@WebListener\nclass ${NAZWY[i]} implements ${x.i || SC} {\n${wciecie(x.m.map((y) => y.replace('@Override\n', '')).join('\n\n'), 4)}\n}`).join('\n\n') + '\n\n' + G(serwlet),
  { z: ['GET /a'], co: 'konsola', ...sp, map: { '/a': 'PageServlet' }, przed: `context.addServletContainerInitializer((k, x) -> { ${lis.map((x, i) => `x.addListener(new ${NAZWY[i]}());`).join(' ')} }, java.util.Set.of());` });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sklep ma przy starcie połączyć się z bazą i wczytać cennik. Przy zamknięciu ma wszystko posprzątać. Ale gdzie to napisać? Żaden klient o to nie prosi, więc serwlet nie jest dobrym miejscem. Od tego są listenery: klasy, które serwer sam woła, gdy coś się wydarzy.' },
    { naglowek: 'Czym są listenery', nowyNaglowek: 'Nie dzwoń, my zadzwonimy', tekst: 'Listener to klasa, która czeka na zdarzenie. Start aplikacji, nowa sesja, początek żądania. Ty piszesz metodę, a serwer wywołuje ją we właściwej chwili. Możesz mieć wiele listenerów tego samego zdarzenia.' },
    { naglowek: 'Listener jak czujnik dymu, nie pytanie o pożar co minutę', nowyNaglowek: 'Czujnik dymu', tekst: 'Nie chodzisz po domu co minutę i nie wąchasz. Wieszasz czujnik i on sam się odzywa. Listener działa tak samo. Zamiast wątku, który ciągle pyta „czy ktoś się wylogował?”, masz metodę wywołaną w tej chwili.' },
    { naglowek: 'Kolejność zdarzeń w cyklu życia aplikacji', nowyNaglowek: 'Życie aplikacji', tekst: 'Start idzie po kolei, a zamykanie od końca:', kod: '', grafika: { plik: 'co', svg: ['osCzasu', { title: 'Dwa listenery: ustawienia i baza',
      alt: 'Najpierw ustawienia, potem baza, potem żądania. Przy zamykaniu najpierw baza, na końcu ustawienia.',
      actors: ['ustawienia', 'baza', 'serwlety'], steps: [{ who: 0, text: 'start', tone: 'net' }, { who: 1, text: 'start', tone: 'vio' }, { who: 2, text: 'żądania', tone: 'ok' }, { who: 1, text: 'stop', tone: 'vio' }, { who: 0, text: 'stop', tone: 'net' }], note: 'Baza potrzebuje ustawień, więc startuje po nich i zamyka się przed nimi.' }] } },
    { naglowek: 'ServletContextListener — contextInitialized/contextDestroyed', nowyNaglowek: 'Praktyka: otwórz i zamknij', tekst: 'To, co otwierasz przy starcie, zamknij przy stopie:', kod: `@WebListener
public class ShopListener implements ServletContextListener {
    private Database database;

    @Override
    public void contextInitialized(ServletContextEvent event) {     // przed pierwszym żądaniem
        database = Database.open(System.getenv("SKLEP_BAZA"));
        event.getServletContext().setAttribute("baza", database);
    }

    @Override
    public void contextDestroyed(ServletContextEvent event) {       // po ostatnim żądaniu
        if (database != null) database.close();                     // null, gdy start się nie udał
    }
}` },
    { naglowek: 'Rejestracja listenera po nazwie klasy', nowyNaglowek: 'Trzy sposoby rejestracji', tekst: 'Wybierz jeden. Dwa naraz to ryzyko podwójnego działania:', kod: `// 1. adnotacja, ale bez ustalonej kolejności
@WebListener
public class ShopListener implements ServletContextListener { }

// 2. web.xml: kolejność zapisu to kolejność startu
<listener>
  <listener-class>sklep.ShopListener</listener-class>
</listener>

// 3. embedded Tomcat: pełna nazwa klasy, bo Tomcat sam tworzy obiekt
context.addApplicationListener(ShopListener.class.getName());` },
    { naglowek: 'Jak wykorzystać listener do jednorazowej inicjalizacji', nowyNaglowek: 'Który listener do czego?', tekst: 'Nazwa mówi, czego dotyczy:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Co się dzieje i kto o tym mówi',
      alt: 'ServletContextListener: start i stop aplikacji. HttpSessionListener: nowa i skończona sesja. HttpSessionAttributeListener: zmiana danych w sesji. ServletRequestListener: początek i koniec żądania.',
      rows: [{ name: 'aplikacja', desc: 'ServletContextListener', tag: 'start i stop', tone: 'ok' }, { name: 'sesja', desc: 'HttpSessionListener', tag: 'nowa i koniec', tone: 'net' }, { name: 'dane w sesji', desc: 'HttpSessionAttributeListener', tag: 'np. logowanie', tone: 'vio' }, { name: 'żądanie', desc: 'ServletRequestListener', tag: 'od i do', tone: 'host' }], note: 'Nowa sesja to nie logowanie. Gość z koszykiem też ma sesję.' }] } },
    { naglowek: 'sce.getServletContext() — dostęp do kontekstu', nowyNaglowek: 'Jak przekazać coś serwletom?', tekst: 'Listener i serwlety mają wspólny `ServletContext`. Listener woła `setAttribute("baza", …)`, a serwlet `getServletContext().getAttribute("baza")`. Zrób to w `contextInitialized()`, bo potem mogą już przyjść klienci. Wkładaj obiekty niezmienne albo bezpieczne dla wielu wątków.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `ContextLoaderListener` uruchamia Springa w starszych aplikacjach WAR.\n- W Spring Boot tę samą rolę mają `@EventListener` i `@PreDestroy`.\n- Pule połączeń, zadania w tle, wersja aplikacji na stronie stanu.\n- Sprzątanie po porzuconych koszykach.' },
    { naglowek: 'Pułapka: przekazanie instancji zamiast nazwy klasy', nowyNaglowek: 'Pułapki', tekst: '- Wyjątek w `contextInitialized()` wyłącza całą aplikację. Każda strona da 404.\n- Wątek bez `shutdown()` działa dalej po zatrzymaniu aplikacji.\n- `sessionCreated()` to nie logowanie.\n- Sesja nie kończy się co do sekundy. Tomcat sprząta co pewien czas.\n- W `attributeReplaced()` metoda `getValue()` daje starą wartość.\n- Po awarii prądu `contextDestroyed()` się nie wykona.\n- Listener jest jeden, a sesje tworzy wiele wątków. Licznik `int` się pomyli.' },
    { naglowek: 'Próba rejestracji gotowej instancji', nowyNaglowek: 'Źle: wątek, który nie znika', tekst: 'Po każdym wgraniu nowej wersji zostaje stary wątek:', kod: `@WebListener
public class PriceListener implements ServletContextListener, HttpSessionListener {
    private int online;                                             // wiele wątków, zgubione +1

    @Override
    public void contextInitialized(ServletContextEvent event) {
        Executors.newScheduledThreadPool(1)
                .scheduleAtFixedRate(this::refresh, 0, 1, TimeUnit.MINUTES); // nikt go nie zatrzyma
    }

    @Override
    public void sessionCreated(HttpSessionEvent event) {
        online++;                                                   // to nie jest liczba zalogowanych
    }
}` },
    { naglowek: 'Naprawa: nazwa klasy jako String', nowyNaglowek: 'Dobrze: zatrzymaj to, co uruchamiasz', tekst: 'Pole trzyma pulę, a stop daje jej chwilę na dokończenie:', kod: `@WebListener
public class PriceListener implements ServletContextListener {
    private ScheduledExecutorService executor;

    @Override
    public void contextInitialized(ServletContextEvent event) {
        executor = Executors.newSingleThreadScheduledExecutor();
        executor.scheduleWithFixedDelay(this::refreshSafely, 0, 1, TimeUnit.MINUTES);
    }

    private void refreshSafely() {
        try {
            refresh();
        } catch (RuntimeException e) {
            log.warn("cennik bez zmian", e);                        // bez catch kolejnych prób nie będzie
        }
    }

    @Override
    public void contextDestroyed(ServletContextEvent event) {
        executor.shutdown();
        try {
            if (!executor.awaitTermination(10, TimeUnit.SECONDS)) executor.shutdownNow();
        } catch (InterruptedException e) {
            executor.shutdownNow();
            Thread.currentThread().interrupt();
        }
    }
}` },
    { naglowek: 'Katalog: ServletContextListener i HttpSessionListener', nowyNaglowek: 'Ściąga', tekst: 'Zdarzenia i metody:', kod: `ServletContextListener             contextInitialized, contextDestroyed
ServletContextAttributeListener    attributeAdded, attributeReplaced, attributeRemoved
HttpSessionListener                sessionCreated, sessionDestroyed
HttpSessionAttributeListener       attributeAdded, attributeReplaced, attributeRemoved
HttpSessionIdListener              sessionIdChanged
ServletRequestListener             requestInitialized, requestDestroyed

// bez rejestracji: robi to sam obiekt włożony do sesji
HttpSessionBindingListener         valueBound, valueUnbound

event.getServletContext()          // wspólny magazyn aplikacji
event.getSession().getId()         // w zdarzeniach sesji
event.getValue()                   // przy podmianie: stara wartość` },
    { naglowek: 'Kiedy używać listenerów', nowyNaglowek: 'Listener, filtr czy init()?', tekst: '- Start i koniec całej aplikacji: listener.\n- Coś dla jednego serwletu: jego `init()`.\n- Zatrzymanie żądania albo zmiana odpowiedzi: filtr. Listener żądań tylko patrzy.\n- Kilka rzeczy zależnych od siebie: jeden listener, który uruchamia je po kolei.' },
    { naglowek: 'Podsumowanie', tekst: 'Listener reaguje na zdarzenia, które zgłasza serwer. Najważniejszy to start i stop aplikacji: otwórz, udostępnij w kontekście, zamknij. Start idzie po kolei, stop od końca. Błąd przy starcie zatrzymuje aplikację i zwykle właśnie tego chcesz.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zarejestruj dwa listenery i serwlet. Zapisz wszystkie zdarzenia od startu do zatrzymania. Kiedy powstaje serwlet, a kiedy znika?', hint: 'Dopisuj do wspólnego dziennika, a po zamknięciu serwera go wypisz.', solution: S(`static final StringBuffer LOG = new StringBuffer();

` + CL('TraceListener', SC, `private final String name;

TraceListener(String name) {
    this.name = name;
}`, ev('contextInitialized', 'LOG.append(name).append("-start ");'), ev('contextDestroyed', 'LOG.append(name).append("-stop ");')) + `static class PageServlet extends HttpServlet {
    @Override
    public void init() {
        LOG.append("serwlet-init ");
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        LOG.append("GET ");
    }

    @Override
    public void destroy() {
        LOG.append("serwlet-destroy ");
    }
}

` + main(`try (Server server = new Server().add("/", new PageServlet())) {
    listeners(server, new TraceListener("A"), new TraceListener("B"));
    server.start();
    server.get("/");
    server.get("/");
}
System.out.println(LOG);
// A-start B-start serwlet-init GET GET serwlet-destroy B-stop A-stop
// Serwlet powstał przy pierwszym żądaniu, a zniknął przed zamknięciem listenerów.`)) },
    2: { prompt: 'Przy starcie wczytaj ustawienia (nazwa sklepu, darmowa dostawa od) do niezmiennego rekordu i udostępnij go serwletowi.', hint: 'Parametry aplikacji: context.addParameter(). Odczyt w listenerze: getInitParameter().', solution: S(`record Settings(String name, int freeDelivery) { }

` + CL('SettingsListener', SC, ev('contextInitialized', `ServletContext context = event.getServletContext();
Settings settings = new Settings(context.getInitParameter("nazwa"), Integer.parseInt(context.getInitParameter("dostawa")));
context.setAttribute("ustawienia", settings); // zmiana tekstu na liczbę tylko raz`)) + get('PageServlet', `Settings settings = (Settings) getServletContext().getAttribute("ustawienia");
response.getWriter().print(settings.name() + ": dostawa gratis od " + settings.freeDelivery() + " zl");`) + main(`try (Server server = new Server().add("/", new PageServlet())) {
    server.context.addParameter("nazwa", "Buty Ali");
    server.context.addParameter("dostawa", "200");
    listeners(server, new SettingsListener());
    server.start();
    System.out.println(server.get("/")); // Buty Ali: dostawa gratis od 200 zl
}`)) },
    3: { prompt: 'Pokaż pod /stan wersję i czas działania aplikacji. Czas ma pochodzić z podanego zegara, żeby test nie musiał czekać.', hint: 'Zapisz Instant w contextInitialized(). Zegar podaj w konstruktorze.', solution: S(`// zegar, który przesuwasz ręcznie
static class TestClock extends Clock {
    volatile Instant now = Instant.parse("2026-01-01T08:00:00Z");

    @Override
    public Instant instant() {
        return now;
    }

    @Override
    public ZoneOffset getZone() {
        return ZoneOffset.UTC;
    }

    @Override
    public Clock withZone(java.time.ZoneId zone) {
        return this;
    }
}

` + CL('StartListener', SC, `private final Clock clock;

StartListener(Clock clock) {
    this.clock = clock;
}`, ev('contextInitialized', 'event.getServletContext().setAttribute("start", clock.instant());')) + `static class StatusServlet extends HttpServlet {
    private final Clock clock;

    StatusServlet(Clock clock) {
        this.clock = clock;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        Duration uptime = Duration.between((Instant) getServletContext().getAttribute("start"), clock.instant());
        response.getWriter().print("wersja 1.4, dziala " + uptime.toHours() + " h " + uptime.toMinutesPart() + " min");
    }
}

` + main(`TestClock clock = new TestClock();
try (Server server = new Server().add("/stan", new StatusServlet(clock))) {
    listeners(server, new StartListener(clock));
    server.start();
    System.out.println(server.get("/stan")); // wersja 1.4, dziala 0 h 0 min
    clock.now = clock.now.plus(Duration.ofMinutes(135));
    System.out.println(server.get("/stan")); // wersja 1.4, dziala 2 h 15 min
}
// Mały czas działania mówi, że serwer niedawno się uruchomił. To cenna wskazówka przy awarii.`)) },
    4: { prompt: 'Otwórz pulę połączeń przy starcie i zamknij przy stopie. Uruchom aplikację trzy razy i sprawdź, że żadne połączenie nie zostało otwarte.', hint: 'Klasa Pool z AtomicInteger OPEN. Zamykaj w contextDestroyed().', solution: S(`static final AtomicInteger OPEN = new AtomicInteger(); // połączenia otwarte w całym programie

static class Pool implements AutoCloseable {
    private final int size;

    Pool(int size) {
        this.size = size;
        OPEN.addAndGet(size);
    }

    @Override
    public void close() {
        OPEN.addAndGet(-size);
    }
}

` + CL('PoolListener', SC, `private final boolean closes;
private Pool pool;

PoolListener(boolean closes) {
    this.closes = closes;
}`, ev('contextInitialized', 'pool = new Pool(5);\nevent.getServletContext().setAttribute("pula", pool);'), ev('contextDestroyed', 'if (closes && pool != null) pool.close();')) + main(`for (boolean closes : new boolean[]{false, true}) {
    OPEN.set(0);
    for (int i = 0; i < 3; i++) {
        try (Server server = new Server()) {
            listeners(server, new PoolListener(closes));
            server.start();
        }
    }
    System.out.println((closes ? "z zamykaniem: " : "bez zamykania: ") + OPEN + " otwartych");
}
// bez zamykania: 15; z zamykaniem: 0
// Baza przyjmuje np. 100 połączeń. Po 20 wgraniach nowej wersji zabrakłoby ich.`)) },
    5: { prompt: 'Zatrzymaj start, gdy brakuje ustawienia „baza”. Sprawdź stan aplikacji i kod strony. Zadbaj, by contextDestroyed() nie dodał drugiego błędu.', hint: 'Rzuć IllegalStateException z nazwą ustawienia. contextDestroyed() zostanie wywołane mimo błędu, więc sprawdź null.', solution: S(CL('DatabaseListener', SC, 'private StringBuilder database;', ev('contextInitialized', `String address = event.getServletContext().getInitParameter("baza");
if (address == null || address.isBlank()) {
    System.out.println("brak ustawienia: baza"); // jasny powód w dzienniku
    throw new IllegalStateException("brak ustawienia: baza");
}
database = new StringBuilder(address);`), ev('contextDestroyed', `System.out.println("sprzątanie, baza otwarta: " + (database != null));
if (database != null) database.setLength(0);`)) + OK + main(`for (String address : new String[]{null, "jdbc:sklep"}) {
    try (Server server = new Server().add("/", new PageServlet())) {
        if (address != null) server.context.addParameter("baza", address);
        listeners(server, new DatabaseListener());
        server.start();
        System.out.println(server.context.getState() + " " + server.send("GET", "/").statusCode());
    }
}
// brak ustawienia: baza; sprzątanie, baza otwarta: false; STOPPED 404
// STARTED 200; sprzątanie, baza otwarta: true
// Sam Tomcat działa dalej, więc sprawdzaj stronę, a nie tylko to, czy proces żyje.`)) },
    6: { prompt: 'Odświeżaj cennik w tle. Pokaż, że bez shutdown() wątek żyje po zatrzymaniu aplikacji, a z nim znika.', hint: 'Nadaj wątkowi nazwę i poszukaj go w Thread.getAllStackTraces().', solution: S(CL('PriceListener', SC, `private final boolean stops;
ScheduledExecutorService executor;

PriceListener(boolean stops) {
    this.stops = stops;
}`, ev('contextInitialized', `executor = Executors.newSingleThreadScheduledExecutor(task -> new Thread(task, "cennik"));
AtomicInteger version = new AtomicInteger();
event.getServletContext().setAttribute("cennik", version);
executor.scheduleWithFixedDelay(version::incrementAndGet, 0, 5, TimeUnit.MILLISECONDS);`), ev('contextDestroyed', `if (!stops) return;
executor.shutdown();
try {
    if (!executor.awaitTermination(5, TimeUnit.SECONDS)) executor.shutdownNow();
} catch (InterruptedException e) {
    executor.shutdownNow();
    Thread.currentThread().interrupt();
}`)) + `static boolean alive() {
    return Thread.getAllStackTraces().keySet().stream().anyMatch(thread -> thread.getName().equals("cennik"));
}

` + main(`for (boolean stops : new boolean[]{true, false}) {
    PriceListener listener = new PriceListener(stops);
    try (Server server = new Server()) {
        listeners(server, listener);
        server.start();
        Thread.sleep(50);
        System.out.print("w czasie pracy: " + alive());
    }
    Thread.sleep(50);
    System.out.println((stops ? ", po stopie z shutdown(): " : ", po stopie bez shutdown(): ") + alive());
    listener.executor.shutdownNow(); // porządek po ćwiczeniu
}
// true, false, a potem true, true. Taki wątek trzyma w pamięci całą starą wersję aplikacji.`)) },
    7: { prompt: 'Zarejestruj listener nazwą klasy. Sprawdź, co się stanie przy getSimpleName() i przy konstruktorze z parametrem.', hint: 'addApplicationListener(String). Klasa publiczna z publicznym konstruktorem bez parametrów.', solution: S(`public static class GoodListener implements ServletContextListener { // publiczna klasa z domyślnym konstruktorem
}

public static class ParameterListener implements ServletContextListener {
    public ParameterListener(int size) { // Tomcat nie wie, co tu podać
    }
}

` + main(`ClassLoader loader = GoodListener.class.getClassLoader();
for (String name : List.of(GoodListener.class.getName(), GoodListener.class.getSimpleName(), ParameterListener.class.getName())) {
    try (Server server = new Server()) {
        server.context.setParentClassLoader(loader); // gdzie szukać naszych klas
        server.context.addApplicationListener(name);
        server.start();
        System.out.println(name.substring(name.lastIndexOf('$') + 1) + (name.contains("$") ? " (pełna nazwa): " : " (krótka nazwa): ") + server.context.getState());
    }
}
// GoodListener (pełna nazwa): STARTED
// GoodListener (krótka nazwa): STOPPED
// ParameterListener (pełna nazwa): STOPPED. Literówka w nazwie wyłącza całą aplikację.`)) },
    8: { prompt: 'Licz otwarte sesje i największą liczbę naraz. Dwie osoby wchodzą, jedna się wylogowuje, wchodzi trzecia.', hint: 'AtomicInteger i max.accumulateAndGet(teraz, Math::max).', solution: S(CL('SessionCounter', SS, `final AtomicInteger open = new AtomicInteger(); // sesje tworzy wiele wątków
final AtomicInteger max = new AtomicInteger();`, ev('sessionCreated', 'max.accumulateAndGet(open.incrementAndGet(), Math::max);'), ev('sessionDestroyed', 'open.decrementAndGet();')) + LOGIN + main(`SessionCounter counter = new SessionCounter();
try (Server server = new Server().add("/login", new LoginServlet()).add("/logout", new LogoutServlet())) {
    listeners(server, counter);
    server.start();
    Browser ala = new Browser(server);
    ala.get("/login?kto=Ala");
    ala.get("/login?kto=Ala"); // ta sama sesja
    new Browser(server).get("/login?kto=Olek");
    System.out.println("otwarte " + counter.open + ", najwięcej " + counter.max); // 2, 2
    ala.get("/logout");
    System.out.println("otwarte " + counter.open + ", najwięcej " + counter.max); // 1, 2
    new Browser(server).get("/login?kto=Ela");
    System.out.println("otwarte " + counter.open + ", najwięcej " + counter.max); // 2, 2
}
System.out.println("po stopie " + counter.open); // 0`), BROWSER) },
    9: { prompt: 'Policz zalogowane osoby, a nie sesje. Gość z koszykiem ma się nie liczyć, a ponowne logowanie w tej samej sesji nie może dodać drugiej osoby.', hint: 'HttpSessionAttributeListener: attributeAdded i attributeRemoved dla nazwy „user”. invalidate() też zgłasza usunięcie.', solution: S(CL('LoginCounter', `${SA}, ${SS}`, `final AtomicInteger sessions = new AtomicInteger();
final AtomicInteger users = new AtomicInteger();`, ev('sessionCreated', 'sessions.incrementAndGet();'), ev('sessionDestroyed', 'sessions.decrementAndGet();'), ev('attributeAdded', 'if (event.getName().equals("user")) users.incrementAndGet();', 'HttpSessionBindingEvent'), ev('attributeRemoved', 'if (event.getName().equals("user")) users.decrementAndGet();', 'HttpSessionBindingEvent')) + LOGIN + get('CartServlet', 'request.getSession().setAttribute("koszyk", "kalosze");', '') + main(`LoginCounter counter = new LoginCounter();
try (Server server = new Server().add("/login", new LoginServlet()).add("/logout", new LogoutServlet()).add("/koszyk", new CartServlet())) {
    listeners(server, counter);
    server.start();
    new Browser(server).get("/koszyk"); // gość
    Browser ala = new Browser(server);
    ala.get("/login?kto=Ala");
    ala.get("/login?kto=Olek"); // podmiana: attributeReplaced, liczba bez zmian
    System.out.println("sesje " + counter.sessions + ", zalogowani " + counter.users); // 2, 1
    ala.get("/logout");
    System.out.println("sesje " + counter.sessions + ", zalogowani " + counter.users); // 1, 0
}`), BROWSER) },
    10: { prompt: 'Sprawdź, kiedy wygasła sesja zgłasza sessionDestroyed(). Ustaw 1 sekundę, poczekaj i uruchom sprzątanie Tomcata ręcznie.', hint: 'context.backgroundProcess() działa zwykle co 10 sekund, a sesje przegląda co szóste wywołanie.', solution: S(CL('EndListener', SS, 'final AtomicInteger ended = new AtomicInteger();', ev('sessionDestroyed', 'ended.incrementAndGet();')) + get('ShortServlet', 'request.getSession().setMaxInactiveInterval(1);', '') + main(`EndListener listener = new EndListener();
try (Server server = new Server().add("/", new ShortServlet())) {
    listeners(server, listener);
    server.start();
    server.get("/");
    Thread.sleep(2_100); // sesja już nieważna
    System.out.println("po czasie: " + listener.ended); // 0
    for (int i = 0; i < 6; i++) server.context.backgroundProcess(); // zwykle zajmuje to minutę
    System.out.println("po sprzątaniu: " + listener.ended); // 1
}
// Licznik „online” może więc być zawyżony. Nie używaj go do rozliczeń.`)) },
    11: { prompt: 'Rezerwuj buty, gdy trafią do sesji, i zwalniaj po usunięciu, wylogowaniu lub zatrzymaniu serwera. Nie rejestruj żadnego listenera.', hint: 'Klasa Reservation implements HttpSessionBindingListener. Uwaga: przy podmianie nowa rezerwacja powstaje przed zwolnieniem starej.', solution: S(`static final AtomicInteger STOCK = new AtomicInteger(5);

record Reservation(int count) implements HttpSessionBindingListener {
    @Override
    public void valueBound(HttpSessionBindingEvent event) {
        STOCK.addAndGet(-count);
    }

    @Override
    public void valueUnbound(HttpSessionBindingEvent event) { // usunięcie, podmiana, koniec sesji
        STOCK.addAndGet(count);
    }
}

` + get('ReserveServlet', `HttpSession session = request.getSession();
int count = Integer.parseInt(request.getParameter("ile"));
if (count == 0) session.removeAttribute("rezerwacja");
else session.setAttribute("rezerwacja", new Reservation(count));`, '') + LOGIN + main(`try (Server server = new Server().add("/rezerwuj", new ReserveServlet()).add("/logout", new LogoutServlet())) {
    server.start();
    Browser ala = new Browser(server);
    for (String path : new String[]{"/rezerwuj?ile=2", "/rezerwuj?ile=3", "/rezerwuj?ile=0", "/rezerwuj?ile=1", "/logout"}) {
        ala.get(path);
        System.out.println(path + ": w magazynie " + STOCK);
    }
    new Browser(server).get("/rezerwuj?ile=4");
}
System.out.println("po stopie: " + STOCK);
// 3, 2, 5, 4, 5, a po stopie 5
// Prawdziwa rezerwacja leży w bazie z terminem ważności, bo serwer może zgasnąć bez pożegnania.`), BROWSER) },
    12: { prompt: 'Zapisuj zmiany roli w sesji: „klient → administrator”. Zwróć uwagę, co daje getValue() przy podmianie. Haseł nie zapisuj.', hint: 'attributeReplaced(): getValue() to stara wartość, a nową pobierz z sesji.', solution: S(CL('RoleListener', SA, ev('attributeAdded', 'if (event.getName().equals("rola")) System.out.println("nadano: " + event.getValue());', 'HttpSessionBindingEvent'), ev('attributeReplaced', `if (!event.getName().equals("rola")) return; // reszty nie zapisujemy
System.out.println("zmiana: " + event.getValue() + " -> " + event.getSession().getAttribute("rola"));`, 'HttpSessionBindingEvent'), ev('attributeRemoved', 'if (event.getName().equals("rola")) System.out.println("odebrano: " + event.getValue());', 'HttpSessionBindingEvent')) + get('RoleServlet', `HttpSession session = request.getSession();
session.setAttribute("haslo", "tajne"); // nie powinno trafić do dziennika
session.setAttribute("rola", "klient");
session.setAttribute("rola", "administrator");
session.setAttribute("rola", null); // to samo co removeAttribute()`, '') + main(`try (Server server = new Server().add("/", new RoleServlet())) {
    listeners(server, new RoleListener());
    server.start();
    server.get("/");
}
// nadano: klient; zmiana: klient -> administrator; odebrano: administrator`)) },
    13: { prompt: 'Zbuduj spis sesji z numerami i dopilnuj, by nie zepsuła go zmiana numeru przy logowaniu. Wykorzystaj go do zamknięcia cudzej sesji.', hint: 'HttpSessionIdListener.sessionIdChanged(zdarzenie, staryNumer). Spis to ConcurrentHashMap.', solution: S(`static class SessionIndex implements HttpSessionListener, HttpSessionIdListener {
    final Map<String, HttpSession> sessions = new ConcurrentHashMap<>();

    @Override
    public void sessionCreated(HttpSessionEvent event) {
        sessions.put(event.getSession().getId(), event.getSession());
    }

    @Override
    public void sessionIdChanged(HttpSessionEvent event, String oldId) {
        sessions.remove(oldId);
        sessions.put(event.getSession().getId(), event.getSession());
    }

    @Override
    public void sessionDestroyed(HttpSessionEvent event) {
        sessions.remove(event.getSession().getId());
    }
}

` + get('LoginServlet', `request.getSession();
request.changeSessionId(); // ochrona przed podrzuconym numerem
request.getSession().setAttribute("user", "Ala");`, '') + get('AccountServlet', `HttpSession session = request.getSession(false);
response.getWriter().print(session == null ? "gosc" : session.getAttribute("user"));`) + main(`SessionIndex index = new SessionIndex();
try (Server server = new Server().add("/login", new LoginServlet()).add("/konto", new AccountServlet())) {
    listeners(server, index);
    server.start();
    Browser ala = new Browser(server);
    ala.get("/login");
    String id = ala.cookies.getCookieStore().getCookies().get(0).getValue();
    System.out.println("w spisie " + index.sessions.size() + ", pod nowym numerem: " + index.sessions.containsKey(id)); // 1, true
    System.out.println(ala.get("/konto")); // Ala
    index.sessions.get(id).invalidate(); // administrator zamyka sesję
    System.out.println(ala.get("/konto") + ", w spisie " + index.sessions.size()); // gosc, w spisie 0
}
// Spis zna tylko sesje tego serwera. Przy kilku serwerach trzymaj sesje we wspólnym magazynie.`), BROWSER) },
    14: { prompt: 'Licz żądania w toku i wszystkie zakończone. Sprawdź stronę poprawną, 404 i serwlet z wyjątkiem: licznik ma zawsze wrócić do zera.', hint: 'ServletRequestListener: +1 w requestInitialized(), -1 w requestDestroyed().', solution: S(CL('RequestCounter', SR, `final AtomicInteger active = new AtomicInteger();
final AtomicInteger finished = new AtomicInteger();`, ev('requestInitialized', 'active.incrementAndGet();'), ev('requestDestroyed', 'active.decrementAndGet();\nfinished.incrementAndGet();')) + `static class PageServlet extends HttpServlet {
    private final RequestCounter counter;

    PageServlet(RequestCounter counter) {
        this.counter = counter;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("w toku: " + counter.active);
    }
}

` + get('BrokenServlet', 'throw new IllegalStateException("awaria");', '') + main(`RequestCounter counter = new RequestCounter();
try (Server server = new Server().add("/ok", new PageServlet(counter)).add("/zle", new BrokenServlet())) {
    listeners(server, counter);
    server.start();
    System.out.println(server.get("/ok")); // w toku: 1
    System.out.println(server.send("GET", "/nie-ma").statusCode() + " " + server.send("GET", "/zle").statusCode()); // 404 500
}
System.out.println("w toku " + counter.active + ", zakończone " + counter.finished); // 0, 3
// Listener nie zatrzyma żądania i nie zna kodu odpowiedzi. Do tego użyj filtra.`)) },
    15: { prompt: 'Porównaj listener żądań z filtrem dla REQUEST i FORWARD. Serwlet /stary przekazuje do /nowy. Kto policzy jedno żądanie dwa razy?', hint: 'FilterMap.setDispatcher("REQUEST") i "FORWARD".', solution: S(`static final AtomicInteger LISTENER = new AtomicInteger(), FILTER = new AtomicInteger();

` + CL('CountListener', SR, ev('requestInitialized', 'LISTENER.incrementAndGet();')) + FL('CountFilter', 'FILTER.incrementAndGet();\nchain.doFilter(request, response);') + get('OldServlet', 'request.getRequestDispatcher("/nowy").forward(request, response);', 'ServletException, IOException') + OK + main(`try (Server server = new Server().add("/stary", new OldServlet()).add("/nowy", new PageServlet())) {
    listeners(server, new CountListener());
    FilterDef definition = new FilterDef();
    definition.setFilterName("licznik");
    definition.setFilter(new CountFilter());
    server.context.addFilterDef(definition);
    FilterMap map = new FilterMap();
    map.setFilterName("licznik");
    map.addURLPattern("/*");
    map.setDispatcher("REQUEST");
    map.setDispatcher("FORWARD");
    server.context.addFilterMap(map);
    server.start();
    System.out.println(server.get("/stary") + ": listener " + LISTENER + ", filtr " + FILTER); // strona: listener 1, filtr 2
}`)) },
    16: { prompt: 'Nadaj żądaniu numer w ThreadLocal, tak by widziała go klasa bez dostępu do żądania. Posprzątaj po żądaniu i sprawdź to na jednym wątku serwera.', hint: 'set() w requestInitialized(), remove() w requestDestroyed().', solution: S(`static final ThreadLocal<String> ID = new ThreadLocal<>();

static class OrderService { // nie zna żądania ani serwletu
    static String save() {
        return "[" + ID.get() + "] zapisano";
    }
}

` + CL('IdListener', SR, 'private final AtomicInteger next = new AtomicInteger();', ev('requestInitialized', `HttpServletRequest request = (HttpServletRequest) event.getServletRequest();
if (request.getRequestURI().startsWith("/api")) ID.set("Z" + next.incrementAndGet());`), ev('requestDestroyed', 'ID.remove(); // wątek zaraz obsłuży kogoś innego')) + get('OrderServlet', 'response.getWriter().print(OrderService.save());') + main(`try (Server server = new Server().add("/api/zamow", new OrderServlet()).add("/inne", new OrderServlet())) {
    server.tomcat.getConnector().setProperty("maxThreads", "1");
    server.tomcat.getConnector().setProperty("minSpareThreads", "1");
    listeners(server, new IdListener());
    server.start();
    for (String path : new String[]{"/api/zamow", "/inne", "/api/zamow"}) System.out.println(path + " " + server.get(path));
}
// [Z1], [null], [Z2]. Bez remove() środkowe żądanie miałoby cudzy numer Z1.`)) },
    17: { prompt: 'Zapisuj w dzienniku zmiany cennika w kontekście: stara i nowa wersja. Zmianę zrób w biegu przez POST /cennik.', hint: 'ServletContextAttributeListener. W attributeReplaced() getValue() daje poprzednią wartość.', solution: S(`record PriceList(int version, int boots) { }

` + CL('PriceAudit', `ServletContextAttributeListener, ${SC}`, ev('contextInitialized', 'event.getServletContext().setAttribute("cennik", new PriceList(1, 80));'), ev('attributeReplaced', `if (!event.getName().equals("cennik")) return;
PriceList old = (PriceList) event.getValue();
PriceList current = (PriceList) event.getServletContext().getAttribute("cennik");
System.out.println("dziennik: wersja " + old.version() + " -> " + current.version() + ", kalosze " + old.boots() + " -> " + current.boots());`, 'ServletContextAttributeEvent')) + KL('PriceServlet', metoda('doPost', `ServletContext context = getServletContext();
synchronized (context) { // odczyt i podmiana razem
    PriceList old = (PriceList) context.getAttribute("cennik");
    context.setAttribute("cennik", new PriceList(old.version() + 1, Integer.parseInt(request.getParameter("kalosze"))));
}`, '')) + main(`try (Server server = new Server().add("/cennik", new PriceServlet())) {
    listeners(server, new PriceAudit());
    server.start();
    server.send("POST", "/cennik?kalosze=75");
    server.send("POST", "/cennik?kalosze=90");
}
// wersja 1 -> 2, kalosze 80 -> 75; wersja 2 -> 3, kalosze 75 -> 90
// W prawdziwym sklepie ten adres wymaga roli administratora i ochrony przed CSRF.`)) },
    18: { prompt: 'Dodaj serwlet dopiero przy starcie, zależnie od ustawienia „tryb testowy”. Sprawdź, że po starcie dodać się już nie da.', hint: 'ServletContext.addServlet(...).addMapping(...) w ServletContainerInitializer.', solution: S(OK + get('LateServlet', `try {
    getServletContext().addServlet("pozny", new PageServlet());
} catch (IllegalStateException e) {
    response.getWriter().print("za pozno");
}`) + main(`for (boolean test : new boolean[]{true, false}) {
    try (Server server = new Server().add("/pozno", new LateServlet())) {
        server.context.addServletContainerInitializer((classes, context) -> {
            if (test) context.addServlet("test", new PageServlet()).addMapping("/test");
        }, Set.of());
        server.start();
        System.out.println("tryb testowy " + test + ": /test " + server.send("GET", "/test").statusCode() + ", " + server.get("/pozno"));
    }
}
// true: 200, za pozno; false: 404, za pozno
// Adresu, którego nie zarejestrowano, nikt nie wywoła. To pewniejsze niż if w środku serwletu.`)) },
    19: { prompt: 'Baza potrzebuje ustawień z innego listenera. Pokaż dobrą i złą kolejność rejestracji. Komunikat ma mówić, czego zabrakło.', hint: 'Objects.requireNonNull() albo własny warunek w contextInitialized() bazy.', solution: S(CL('SettingsListener', SC, ev('contextInitialized', 'event.getServletContext().setAttribute("adres", "jdbc:sklep");'), ev('contextDestroyed', 'System.out.print("ustawienia-stop ");')) + CL('DatabaseListener', SC, ev('contextInitialized', `Object address = event.getServletContext().getAttribute("adres");
if (address == null) {
    System.out.print("najpierw zarejestruj SettingsListener; ");
    throw new IllegalStateException("brak adresu bazy");
}
event.getServletContext().setAttribute("baza", "baza " + address);`), ev('contextDestroyed', 'if (event.getServletContext().getAttribute("baza") != null) System.out.print("baza-stop ");')) + main(`for (boolean good : new boolean[]{true, false}) {
    try (Server server = new Server()) {
        if (good) listeners(server, new SettingsListener(), new DatabaseListener());
        else listeners(server, new DatabaseListener(), new SettingsListener());
        server.start();
        System.out.print("aplikacja działa: " + server.context.getState().isAvailable() + "; ");
    }
    System.out.println();
}
// aplikacja działa: true; baza-stop ustawienia-stop
// najpierw zarejestruj SettingsListener; ustawienia-stop aplikacja działa: false;`)) },
    20: { prompt: 'Zamiast trzech zależnych listenerów napisz jeden. Zasoby zamyka od ostatniego, a błąd przy jednym nie przerywa reszty. Sprawdź też start przerwany w połowie.', hint: 'Deque<AutoCloseable>: push() po otwarciu, pop() przy zamykaniu.', solution: S(`static class Resource implements AutoCloseable {
    private final String name;

    Resource(String name) {
        if (name.startsWith("!")) throw new IllegalStateException(name + " nie rusza");
        this.name = name;
        System.out.print("+" + name + " ");
    }

    @Override
    public void close() {
        System.out.print("-" + name + " ");
        if (name.equals("poczta")) throw new IllegalStateException("poczta milczy");
    }
}

` + CL('ShopListener', SC, `private final String[] names;
private final Deque<AutoCloseable> opened = new ArrayDeque<>();

ShopListener(String... names) {
    this.names = names;
}`, ev('contextInitialized', 'for (String name : names) opened.push(new Resource(name)); // kolejność widać w jednym miejscu'), ev('contextDestroyed', `while (!opened.isEmpty()) {
    try {
        opened.pop().close();
    } catch (Exception e) {
        System.out.print("(błąd: " + e.getMessage() + ") "); // zapisz i zamykaj dalej
    }
}`)) + main(`for (String[] names : List.of(new String[]{"baza", "poczta", "cennik"}, new String[]{"baza", "!magazyn", "cennik"})) {
    try (Server server = new Server()) {
        listeners(server, new ShopListener(names));
        server.start();
    }
    System.out.println();
}
// +baza +poczta +cennik -cennik -poczta (błąd: poczta milczy) -baza
// +baza -baza (start przerwany, ale baza zamknięta)`)) },
    21: { prompt: 'Zbuduj własne zdarzenie „złożono zamówienie” bez serwletów. Mail i statystyki mają się zapisać jako słuchacze, a błąd maila nie może zepsuć zamówienia.', hint: 'Lista Consumer<Order>. Każdego słuchacza wywołaj w osobnym try.', solution: imp('util.List', 'util.concurrent.CopyOnWriteArrayList', 'util.concurrent.atomic.AtomicInteger', 'util.function.Consumer') + `record Order(int id, int total) { }

static class OrderEvents {
    private final List<Consumer<Order>> listeners = new CopyOnWriteArrayList<>(); // można dodawać w trakcie ogłaszania

    void listen(Consumer<Order> listener) {
        listeners.add(listener);
    }

    void publish(Order order) {
        for (Consumer<Order> listener : listeners) {
            try {
                listener.accept(order);
            } catch (RuntimeException e) {
                System.out.println("dziennik: " + e.getMessage());
            }
        }
    }
}

static class OrderService { // nie wie, kto słucha
    private final OrderEvents events;

    OrderService(OrderEvents events) {
        this.events = events;
    }

    void place(Order order) {
        System.out.println("zapisano zamówienie " + order.id());
        events.publish(order);
    }
}

` + main(`OrderEvents events = new OrderEvents();
AtomicInteger income = new AtomicInteger();
events.listen(order -> {
    if (order.id() == 2) throw new IllegalStateException("poczta nie działa");
    System.out.println("mail o zamówieniu " + order.id());
});
events.listen(order -> income.addAndGet(order.total()));
OrderService service = new OrderService(events);
service.place(new Order(1, 80));
service.place(new Order(2, 120));
System.out.println("przychód " + income); // 200
// Mail 2 przepadł. Gdy nie wolno go zgubić, zapisz go w bazie razem z zamówieniem i wyślij później.`, '') },
    22: { prompt: 'Sprawdź skutek wyjątku w trzech listenerach: start aplikacji, początek żądania, nowa sesja. Zapisz stan aplikacji i kod strony.', hint: 'Trzy małe klasy i ta sama strona z getSession().', solution: S(CL('StartError', SC, ev('contextInitialized', 'throw new IllegalStateException("start");')) + CL('RequestError', SR, ev('requestInitialized', 'throw new IllegalStateException("żądanie");')) + CL('SessionError', SS, ev('sessionCreated', 'throw new IllegalStateException("sesja");')) + get('PageServlet', 'request.getSession();\nresponse.getWriter().print("strona");') + main(`for (EventListener listener : List.of(new StartError(), new RequestError(), new SessionError())) {
    try (Server server = new Server().add("/", new PageServlet())) {
        listeners(server, listener);
        server.start();
        System.out.println(listener.getClass().getSimpleName() + ": działa " + server.context.getState().isAvailable() + ", kod " + server.send("GET", "/").statusCode());
    }
}
// StartError: działa false, kod 404
// RequestError: działa true, kod 500
// SessionError: działa true, kod 200. Ten błąd widać tylko w dzienniku.`)) },
    23: { prompt: 'Uruchom dwa sklepy w jednym Tomcacie: /buty i /czapki. Pokaż, że atrybut kontekstu jest osobny, a pole static wspólne, gdy klasa jest jedna.', hint: 'server.tomcat.addContext("/buty", null). Licznik wizyt raz w atrybucie, raz w polu static.', solution: S(`static final AtomicInteger SHARED = new AtomicInteger();

` + CL('CounterListener', SC, ev('contextInitialized', 'event.getServletContext().setAttribute("wizyty", new AtomicInteger());')) + get('PageServlet', `AtomicInteger own = (AtomicInteger) getServletContext().getAttribute("wizyty");
response.getWriter().print("wlasne " + own.incrementAndGet() + ", static " + SHARED.incrementAndGet());`) + main(`try (Server server = new Server()) {
    for (String path : List.of("/buty", "/czapki")) {
        Context shop = server.tomcat.addContext(path, null);
        shop.addServletContainerInitializer((classes, context) -> context.addListener(new CounterListener()), Set.of());
        Tomcat.addServlet(shop, "strona", new PageServlet());
        shop.addServletMappingDecoded("/", "strona");
    }
    server.start();
    for (String path : List.of("/buty/", "/buty/", "/czapki/")) System.out.println(path + " " + server.get(path));
}
// /buty/ wlasne 1, static 1; /buty/ wlasne 2, static 2; /czapki/ wlasne 1, static 3
// Dwa pliki WAR mają osobne kopie klas, więc tam static też byłby osobny.`)) },
    24: { prompt: 'Przy zatrzymaniu dokończ zapisy, które już czekają w kolejce. Porównaj shutdownNow() z shutdown() i awaitTermination().', hint: 'Jeden wątek, 5 zadań po 30 ms. Pierwsze sprawdź zatrzaskiem, że ruszyło.', solution: S(CL('WriterListener', SC, `private final boolean gentle;
final AtomicInteger saved = new AtomicInteger();
private ExecutorService executor;

WriterListener(boolean gentle) {
    this.gentle = gentle;
}`, ev('contextInitialized', `executor = Executors.newSingleThreadExecutor();
CountDownLatch started = new CountDownLatch(1);
for (int i = 0; i < 5; i++) {
    executor.submit(() -> {
        started.countDown();
        try {
            Thread.sleep(200);
            saved.incrementAndGet();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // przerwany zapis przepada
        }
    });
}
try {
    started.await();
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}`), ev('contextDestroyed', `if (!gentle) {
    System.out.print("porzucone z kolejki: " + executor.shutdownNow().size() + ", ");
    return;
}
executor.shutdown(); // nowych nie przyjmuj, stare dokończ
try {
    if (!executor.awaitTermination(10, TimeUnit.SECONDS)) executor.shutdownNow();
} catch (InterruptedException e) {
    executor.shutdownNow();
    Thread.currentThread().interrupt();
}`)) + main(`for (boolean gentle : new boolean[]{false, true}) {
    WriterListener listener = new WriterListener(gentle);
    Server server = new Server();
    listeners(server, listener);
    server.start();
    server.close();
    System.out.println((gentle ? "łagodnie: " : "nagle: ") + "zapisane " + listener.saved);
}
// porzucone z kolejki: 4, nagle: zapisane 0; łagodnie: zapisane 5
// Kubernetes domyślnie czeka 30 sekund, więc limit czekania musi się w tym zmieścić.`)) },
    25: { prompt: 'Przetestuj listener bez Tomcata: podaj udawany ServletContext i sprawdź atrybut po starcie oraz zamknięcie zasobu po stopie.', hint: 'Proxy.newProxyInstance() i mapa atrybutów. Zdarzenie utworzysz przez new ServletContextEvent(context).', solution: auto(`static class Connection implements AutoCloseable {
    boolean open = true;

    @Override
    public void close() {
        open = false;
    }
}

` + CL('ConnectionListener', SC, 'private Connection connection;', ev('contextInitialized', 'connection = new Connection();\nevent.getServletContext().setAttribute("polaczenie", connection);'), ev('contextDestroyed', 'if (connection != null) connection.close();')) + `static ServletContext fakeContext(Map<String, Object> attributes) {
    return (ServletContext) Proxy.newProxyInstance(ServletContext.class.getClassLoader(), new Class<?>[]{ServletContext.class}, (proxy, method, arguments) -> switch (method.getName()) {
        case "setAttribute" -> {
            attributes.put((String) arguments[0], arguments[1]);
            yield null; // metoda void
        }
        case "getAttribute" -> attributes.get(arguments[0]);
        default -> throw new UnsupportedOperationException(method.getName());
    });
}

` + main(`Map<String, Object> attributes = new HashMap<>();
ServletContextEvent event = new ServletContextEvent(fakeContext(attributes));
ConnectionListener listener = new ConnectionListener();
listener.contextInitialized(event);
Connection connection = (Connection) attributes.get("polaczenie");
System.out.println("po starcie otwarte: " + connection.open); // true
listener.contextDestroyed(event);
System.out.println("po stopie otwarte: " + connection.open); // false
new ConnectionListener().contextDestroyed(event);
System.out.println("stop bez startu: bez wyjątku");`, ''), []) },
    26: { prompt: 'Aplikacja ma wystartować od razu, a cennik wczytać w tle. Do tego czasu /gotowy zwraca 503, a potem 200. Nieudane wczytanie też pokaż.', hint: 'AtomicBoolean w kontekście. W ćwiczeniu wczytywanie wstrzymaj zatrzaskiem.', solution: S(CL('WarmupListener', SC, `private final CountDownLatch data;
private final boolean broken;
private Thread thread;

WarmupListener(CountDownLatch data, boolean broken) {
    this.data = data;
    this.broken = broken;
}`, ev('contextInitialized', `ServletContext context = event.getServletContext();
context.setAttribute("stan", "wczytuje");
thread = new Thread(() -> {
    try {
        data.await(); // tu trwa wczytywanie
        if (broken) throw new IllegalStateException("zły plik");
        context.setAttribute("stan", "gotowy");
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } catch (RuntimeException e) {
        context.setAttribute("stan", "blad"); // bez tego nikt by się nie dowiedział
    }
}, "wczytywanie");
thread.start();
context.setAttribute("watek", thread);`), ev('contextDestroyed', 'if (thread != null) thread.interrupt();')) + get('ReadyServlet', `Object state = getServletContext().getAttribute("stan");
if (!"gotowy".equals(state)) response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
response.getWriter().print(state);`) + main(`for (boolean broken : new boolean[]{false, true}) {
    CountDownLatch data = new CountDownLatch(1);
    WarmupListener listener = new WarmupListener(data, broken);
    try (Server server = new Server().add("/gotowy", new ReadyServlet())) {
        listeners(server, listener);
        server.start();
        HttpResponse<String> before = server.send("GET", "/gotowy");
        data.countDown();
        listener.thread.join();
        HttpResponse<String> after = server.send("GET", "/gotowy");
        System.out.println(before.statusCode() + " " + before.body() + ", potem " + after.statusCode() + " " + after.body());
    }
}
// 503 wczytuje, potem 200 gotowy; 503 wczytuje, potem 503 blad
// Load balancer nie skieruje tu klientów, dopóki nie zobaczy 200.`)) },
    27: { prompt: 'Zapisz licznik wizyt do pliku przy zatrzymaniu i wczytaj przy starcie. Uruchom aplikację trzy razy. Napisz, co przepadnie po awarii prądu.', hint: 'Files.writeString() do pliku obok i Files.move() z REPLACE_EXISTING, żeby nie zostawić połowy pliku.', solution: S(CL('VisitListener', SC, `private final Path file;

VisitListener(Path file) {
    this.file = file;
}`, ev('contextInitialized', `try {
    int visits = Files.exists(file) ? Integer.parseInt(Files.readString(file).strip()) : 0;
    event.getServletContext().setAttribute("wizyty", new AtomicInteger(visits));
} catch (IOException e) {
    throw new java.io.UncheckedIOException(e);
}`), ev('contextDestroyed', `Object visits = event.getServletContext().getAttribute("wizyty");
if (visits == null) return; // start się nie udał, nie nadpisuj pliku
try {
    Path fresh = file.resolveSibling("wizyty.nowe");
    Files.writeString(fresh, visits.toString());
    Files.move(fresh, file, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
} catch (IOException e) {
    System.out.println("nie zapisano wizyt");
}`)) + get('PageServlet', 'response.getWriter().print(((AtomicInteger) getServletContext().getAttribute("wizyty")).incrementAndGet());') + main(`Path folder = Files.createTempDirectory("sklep");
Path file = folder.resolve("wizyty.txt");
for (int run = 1; run <= 3; run++) {
    try (Server server = new Server().add("/", new PageServlet())) {
        listeners(server, new VisitListener(file));
        server.start();
        System.out.println("start " + run + ": " + server.get("/") + ", " + server.get("/"));
    }
}
Files.delete(file);
Files.delete(folder);
// start 1: 1, 2; start 2: 3, 4; start 3: 5, 6
// Po awarii przepadną wizyty od ostatniego startu, bo contextDestroyed() nie ruszy. Zapisuj też co minutę.`)) },
    28: { prompt: 'Przy zatrzymaniu serwera zapisz do bazy koszyki z otwartych sesji. Sprawdź kolejność: czy baza jest jeszcze otwarta, gdy kończą się sesje?', hint: 'Sesje kończą się przed contextDestroyed(). Klasa może implementować oba interfejsy.', solution: S(`static class Database implements AutoCloseable {
    boolean open = true;

    void save(Object cart) {
        System.out.println(open ? "zapisano: " + cart : "baza zamknięta, przepadło: " + cart);
    }

    @Override
    public void close() {
        open = false;
        System.out.println("baza zamknięta");
    }
}

` + CL('CartListener', `${SC}, ${SS}`, 'private Database database;', ev('contextInitialized', 'database = new Database();'), ev('sessionDestroyed', `Object cart = event.getSession().getAttribute("koszyk"); // dane jeszcze są
if (cart != null) database.save(cart);`), ev('contextDestroyed', 'if (database != null) database.close();')) + get('CartServlet', 'request.getSession().setAttribute("koszyk", request.getParameter("co"));', '') + main(`try (Server server = new Server().add("/koszyk", new CartServlet())) {
    listeners(server, new CartListener());
    server.start();
    new Browser(server).get("/koszyk?co=kalosze");
    System.out.println("zatrzymuję");
}
// zatrzymuję; zapisano: kalosze; baza zamknięta
// Tomcat uruchomiony z plikiem WAR może przechować sesje na dysku i wtedy ich nie kończy.`), BROWSER) },
    29: { prompt: 'Policz porzucone koszyki: sesja kończy się z koszykiem, a bez zamówienia. Sprawdź zakup, porzucenie i gościa bez koszyka.', hint: 'Po zakupie usuń atrybut „koszyk”. Resztę sprawdzi sessionDestroyed().', solution: S(CL('AbandonedListener', SS, `final AtomicInteger count = new AtomicInteger();
final AtomicInteger value = new AtomicInteger();`, ev('sessionDestroyed', `if (event.getSession().getAttribute("koszyk") instanceof Integer total) {
    count.incrementAndGet();
    value.addAndGet(total);
}`)) + LOGIN + get('CartServlet', 'request.getSession().setAttribute("koszyk", Integer.valueOf(request.getParameter("kwota")));', '') + KL('OrderServlet', metoda('doPost', 'request.getSession().removeAttribute("koszyk"); // kupione', '')) + main(`AbandonedListener listener = new AbandonedListener();
try (Server server = new Server().add("/koszyk", new CartServlet()).add("/zamow", new OrderServlet()).add("/logout", new LogoutServlet()).add("/login", new LoginServlet())) {
    listeners(server, listener);
    server.start();
    Browser buyer = new Browser(server), leaver = new Browser(server), guest = new Browser(server);
    buyer.get("/koszyk?kwota=80");
    buyer.send("POST", "/zamow");
    leaver.get("/koszyk?kwota=120");
    guest.get("/login?kto=Ela");
    for (Browser browser : List.of(buyer, leaver, guest)) browser.get("/logout");
}
System.out.println("porzucone: " + listener.count + ", wartość " + listener.value + " zł"); // 1, 120 zł`), BROWSER) },
    30: { prompt: 'Złóż całość: ustawienia, baza, zadanie w tle, licznik sesji i żądań oraz strona /stan. Zatrzymaj aplikację i sprawdź, że nic nie zostało: ani wątek, ani baza.', hint: 'Jeden ShopListener dla startu i stopu oraz jeden Metrics dla liczników. Zamykaj od ostatniego.', solution: S(`static class Metrics implements HttpSessionListener, ServletRequestListener {
    final AtomicInteger sessions = new AtomicInteger();
    final AtomicInteger requests = new AtomicInteger();

    @Override
    public void sessionCreated(HttpSessionEvent event) {
        sessions.incrementAndGet();
    }

    @Override
    public void sessionDestroyed(HttpSessionEvent event) {
        sessions.decrementAndGet();
    }

    @Override
    public void requestInitialized(ServletRequestEvent event) {
        requests.incrementAndGet();
    }
}

` + CL('ShopListener', SC, `final AtomicBoolean databaseOpen = new AtomicBoolean();
ScheduledExecutorService executor;`, ev('contextInitialized', `ServletContext context = event.getServletContext();
String name = context.getInitParameter("nazwa"); // 1. ustawienia
if (name == null) throw new IllegalStateException("brak ustawienia: nazwa");
context.setAttribute("nazwa", name);
databaseOpen.set(true); // 2. baza
executor = Executors.newSingleThreadScheduledExecutor(); // 3. praca w tle
executor.scheduleWithFixedDelay(() -> context.setAttribute("cennik", "swiezy"), 0, 1, TimeUnit.MINUTES);`), ev('contextDestroyed', `if (executor != null) { // najpierw to, co korzysta z bazy
    executor.shutdown();
    try {
        if (!executor.awaitTermination(5, TimeUnit.SECONDS)) executor.shutdownNow();
    } catch (InterruptedException e) {
        executor.shutdownNow();
        Thread.currentThread().interrupt();
    }
}
databaseOpen.set(false);`)) + `static class StatusServlet extends HttpServlet {
    private final Metrics metrics;

    StatusServlet(Metrics metrics) {
        this.metrics = metrics;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(getServletContext().getAttribute("nazwa") + ": sesje " + metrics.sessions + ", wejscia " + metrics.requests);
    }
}

` + LOGIN + main(`Metrics metrics = new Metrics();
ShopListener shop = new ShopListener();
try (Server server = new Server().add("/stan", new StatusServlet(metrics)).add("/login", new LoginServlet())) {
    server.context.addParameter("nazwa", "Buty Ali");
    listeners(server, shop, metrics);
    server.start();
    new Browser(server).get("/login?kto=Ala");
    new Browser(server).get("/login?kto=Olek");
    System.out.println(server.get("/stan")); // Buty Ali: sesje 2, wejscia 3
}
System.out.println("baza otwarta " + shop.databaseOpen + ", praca w tle skończona " + shop.executor.isTerminated() + ", sesje " + metrics.sessions);
// baza otwarta false, praca w tle skończona true, sesje 0`), BROWSER) },
  },
  quiz: {
    1: Q('B', 'Czym jest listener?', ['Stroną HTML', 'Klasą, którą serwer woła, gdy coś się wydarzy', 'Rodzajem bazy', 'Programem do odtwarzania muzyki na serwerze'], 'Ty piszesz metodę, a serwer wybiera chwilę: start, nowa sesja, początek żądania.'),
    2: Q('C', 'Jakie metody ma ServletContextListener?', ['doGet i doPost', 'init i destroy', 'contextInitialized i contextDestroyed', 'sessionCreated oraz sessionDestroyed dla sesji'], 'Pierwsza to start aplikacji, druga zatrzymanie. Obie mają puste wersje domyślne.'),
    3: Q('D', 'Kiedy działa contextInitialized()?', ['Przy każdym żądaniu', 'Po pierwszym logowaniu', 'Gdy ktoś otworzy stronę główną', 'Raz, przed pierwszym żądaniem'], 'Dlatego wszystko, co tu przygotujesz, jest gotowe dla pierwszego klienta.'),
    4: Q('C', 'Co daje event.getServletContext()?', ['Sesję klienta', 'Adres strony', 'Wspólny magazyn aplikacji', 'Listę wszystkich połączonych przeglądarek'], 'Włożony tam obiekt odczytają serwlety i filtry.'),
    5: Q('D', 'Co podajesz w context.addApplicationListener(…) Tomcata?', ['Obiekt', 'Adres URL', 'Numer portu', 'Pełną nazwę klasy'], 'Użyj X.class.getName(). Tomcat sam utworzy obiekt.'),
    6: Q('A', 'Czemu taka klasa potrzebuje publicznego konstruktora bez parametrów?', ['Tomcat sam tworzy obiekt', 'Dla szybkości', 'Dla kompilatora', 'Żeby klient mógł utworzyć własny egzemplarz'], 'Nie wiedziałby, co wpisać w parametry. Błąd zatrzymuje start aplikacji.'),
    7: Q('C', 'Jaka jest kolejność?', ['doGet, start, stop', 'stop, doGet, start', 'contextInitialized, doGet, contextDestroyed', 'doGet, a po nim oba zdarzenia listenera'], 'Listener obejmuje całe życie aplikacji, a żądania są w środku.'),
    8: Q('A', 'Czym HttpSessionListener różni się od ServletContextListener?', ['Dotyczy sesji, a nie całej aplikacji', 'Działa w przeglądarce', 'Niczym', 'Uruchamia się tylko raz w życiu aplikacji'], 'Zadziała tyle razy, ile powstanie sesji.'),
    9: Q('C', 'Jak zarejestrować HttpSessionListener w web.xml?', ['Przez <filter>', 'Przez <servlet>', 'Przez <listener>, jak każdy inny', 'Nie da się, wymaga wpisu w bazie danych'], 'Serwer sam rozpozna rodzaj po interfejsie.'),
    10: Q('C', 'Co dobrze zrobić w contextInitialized()?', ['Wysłać stronę', 'Sprawdzić hasło klienta', 'Otworzyć pulę połączeń', 'Odczytać parametry z adresu strony'], 'Nie ma tu jeszcze żadnego żądania, więc nie ma też klienta.'),
    11: QL('B', 'Co pokaże konsola po starcie, GET /a i zatrzymaniu?', ['start stop strona', 'start strona stop', 'strona start stop', 'start stop'], 'contextDestroyed() działa, gdy żądania są już zakończone.', [{ m: [ev('contextInitialized', 'System.out.print("start ");'), ev('contextDestroyed', 'System.out.print("stop");')] }], 'System.out.print("strona ");'),
    12: QL('C', 'Zarejestrowano First, potem Second. Co pokaże konsola po starcie i zatrzymaniu?', ['+1 +2 -1 -2', '+2 +1 -1 -2', '+1 +2 -2 -1', '+1 -1 +2 -2'], 'Zamykanie idzie od końca. Drugi mógł korzystać z pierwszego.', [{ m: [ev('contextInitialized', 'System.out.print("+1 ");'), ev('contextDestroyed', 'System.out.print("-1 ");')] }, { m: [ev('contextInitialized', 'System.out.print("+2 ");'), ev('contextDestroyed', 'System.out.print("-2 ");')] }], 'response.getWriter().print("ok");'),
    13: QL('B', 'Co odpowie GET /a?', ['null', 'Buty Ali', 'sklep', 'Kod 500'], 'Listener zapisał atrybut przed pierwszym żądaniem.', [{ m: [ev('contextInitialized', 'event.getServletContext().setAttribute("sklep", "Buty Ali");')] }], 'response.getWriter().print(getServletContext().getAttribute("sklep"));', { co: 'cialo' }),
    14: QL('C', 'GET /a wysłano trzy razy. Co pokaże konsola?', ['start start start', 'nic', 'start', 'start start'], 'Aplikacja uruchomiła się raz, niezależnie od liczby klientów.', [{ m: [ev('contextInitialized', 'System.out.print("start ");')] }], 'response.getWriter().print("ok");', { z: ['GET /a', 'GET /a', 'GET /a'] }),
    15: QL('A', 'Jaki kod dostanie GET /a?', ['404', '200', '500', '503'], 'Aplikacja się nie uruchomiła, więc Tomcat nie zna żadnej jej strony.', [{ m: [ev('contextInitialized', 'throw new IllegalStateException("brak bazy");')] }], 'response.getWriter().print("ok");', { co: 'kod' }),
    16: QL('C', 'Jaki kod dostanie GET /a?', ['200', '404', '500', '302'], 'Aplikacja działa, ale każde żądanie kończy się błędem, zanim dojdzie do serwletu.', [{ i: SR, m: [ev('requestInitialized', 'throw new IllegalStateException("x");')] }], 'response.getWriter().print("ok");', { co: 'kod' }),
    17: QL('A', 'Ta sama przeglądarka wysyła GET /a dwa razy. Co pokaże konsola?', ['nowa', 'nowa nowa', 'nic', 'nowa nowa nowa'], 'Drugie żądanie odesłało ciasteczko i dostało tę samą sesję.', [{ i: SS, m: [ev('sessionCreated', 'System.out.print("nowa ");')] }], 'request.getSession();', { z: ['GET /a', 'GET /a'], ck: true }),
    18: QL('C', 'Co pokaże konsola po GET /a?', ['nowa', 'null', 'nic', 'błąd'], 'getSession(false) nie tworzy sesji, więc nie ma zdarzenia.', [{ i: SS, m: [ev('sessionCreated', 'System.out.print("nowa ");')] }], 'request.getSession(false);', { ocz: '' }),
    19: QL('A', 'Co pokaże konsola po GET /a?', ['klient', 'admin', 'null', 'klient admin'], 'Przy podmianie getValue() oddaje starą wartość. Nowa jest już w sesji.', [{ i: SA, m: [ev('attributeReplaced', 'System.out.print(event.getValue());', 'HttpSessionBindingEvent')] }], 'request.getSession().setAttribute("rola", "klient");\nrequest.getSession().setAttribute("rola", "admin");'),
    20: QL('C', 'Co pokaże konsola po GET /a?', ['null', 'koniec null', 'koniec Ala', 'nic'], 'W sessionDestroyed() dane sesji można jeszcze odczytać.', [{ i: SS, m: [ev('sessionDestroyed', 'System.out.print("koniec " + event.getSession().getAttribute("user"));')] }], 'request.getSession().setAttribute("user", "Ala");\nrequest.getSession().invalidate();'),
    21: QL('C', 'Co pokaże konsola po GET /a?', ['wejście', 'strona', 'wejście strona wyjście', 'strona wejście wyjście'], 'Listener żądań widzi początek i koniec. Zatrzymać żądania nie może.', [{ i: SR, m: [ev('requestInitialized', 'System.out.print("wejście ");'), ev('requestDestroyed', 'System.out.print("wyjście");')] }], 'System.out.print("strona ");'),
    22: QL('D', 'Co pokaże konsola po GET /a?', ['+Ala -null', '+Ala', '-Ala', '+Ala -Ala'], 'invalidate() usuwa też atrybuty i zgłasza każde usunięcie.', [{ i: SA, m: [ev('attributeAdded', 'System.out.print("+" + event.getValue() + " ");', 'HttpSessionBindingEvent'), ev('attributeRemoved', 'System.out.print("-" + event.getValue());', 'HttpSessionBindingEvent')] }], 'request.getSession().setAttribute("user", "Ala");\nrequest.getSession().invalidate();'),
    23: QL('A', 'Jaki kod dostanie GET /a?', ['200', '500', '404', '401'], 'Tomcat zapisuje ten błąd w dzienniku i pracuje dalej. Zaglądaj tam, bo klient nic nie zgłosi.', [{ i: SS, m: [ev('sessionCreated', 'throw new IllegalStateException("x");')] }], 'request.getSession();\nresponse.getWriter().print("ok");', { co: 'kod' }),
    24: QL('B', 'Zarejestrowano First, potem Second. Co odpowie GET /a?', ['10', '20', 'null', '30'], 'Drugi listener widzi to, co przygotował pierwszy. Kolejność ma znaczenie.', [{ m: [ev('contextInitialized', 'event.getServletContext().setAttribute("n", 10);')] }, { m: [ev('contextInitialized', 'int n = (Integer) event.getServletContext().getAttribute("n");\nevent.getServletContext().setAttribute("n", n * 2);')] }], 'response.getWriter().print(getServletContext().getAttribute("n"));', { co: 'cialo' }),
    25: QL('B', 'Co pokaże konsola po GET /a i zatrzymaniu serwera?', ['stop sesja', 'sesja stop', 'stop', 'nic'], 'Sesje kończą się przed listenerem aplikacji, więc baza jest jeszcze otwarta.', [{ i: `${SC}, ${SS}`, m: [ev('sessionDestroyed', 'System.out.print("sesja ");'), ev('contextDestroyed', 'System.out.print("stop");')] }], 'request.getSession();'),
    26: Q('D', 'Co wypisze:', ['1', '2', '4', '3'], 'Atomowy licznik nie gubi zmian, nawet gdy sesje tworzy kilka wątków naraz.', PR('AtomicInteger online = new AtomicInteger();\nThread[] threads = new Thread[3];\nfor (int i = 0; i < 3; i++) (threads[i] = new Thread(online::incrementAndGet)).start();\nfor (Thread thread : threads) thread.join();\nSystem.out.println(online);').replace('main(String[] args)', 'main(String[] args) throws Exception').replace('import java.util.*;', 'import java.util.*;\nimport java.util.concurrent.atomic.AtomicInteger;')),
    27: Q('B', 'Co wypisze:', ['baza cennik', 'cennik baza', 'baza', 'cennik'], 'push() i pop() dają kolejność „ostatni otwarty, pierwszy zamknięty”.', PR('Deque<String> opened = new ArrayDeque<>();\nopened.push("baza");\nopened.push("cennik");\nwhile (!opened.isEmpty()) System.out.print(opened.pop() + " ");')),
    28: Q('B', 'Co wypisze:', ['1', '1 2', '2', 'wyjątek'], 'Błąd pierwszego słuchacza złapano osobno, więc drugi też dostał wiadomość.', PR('List<Runnable> listeners = List.of(\n        () -> { System.out.print("1 "); throw new IllegalStateException(); },\n        () -> System.out.print("2"));\nfor (Runnable listener : listeners) {\n    try {\n        listener.run();\n    } catch (IllegalStateException e) {\n        // zapisz w dzienniku i idź dalej\n    }\n}')),
    29: Q('C', 'Co wypisze:', ['Main$Shop', 'Main.Shop', 'Shop', 'sklep.Shop'], 'Krótka nazwa nie wystarczy Tomcatowi. Podaj getName(), tutaj byłoby to Main$Shop.', 'public class Main {\n    static class Shop { }\n\n    public static void main(String[] args) {\n        System.out.println(Shop.class.getSimpleName());\n    }\n}'),
    30: Q('B', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'shutdown() przyjmuje koniec, a awaitTermination() czeka, aż zadania się skończą.', PR('ExecutorService executor = Executors.newSingleThreadExecutor();\nexecutor.submit(() -> { });\nexecutor.shutdown();\nSystem.out.println(executor.awaitTermination(5, TimeUnit.SECONDS));').replace('main(String[] args)', 'main(String[] args) throws Exception').replace('import java.util.*;', 'import java.util.*;\nimport java.util.concurrent.*;')),
    31: Q('A', 'Wyjątek w contextInitialized(). Czemu to często dobrze?', ['Aplikacja bez bazy nie udaje, że działa', 'Start jest szybszy', 'Błąd się nie zapisze', 'Tomcat sam naprawi ustawienia i spróbuje znowu'], 'Nowa wersja nie dostanie klientów, a stara pracuje dalej.'),
    32: Q('D', 'contextInitialized() rzucił wyjątek. Czy contextDestroyed() się wykona?', ['Nigdy', 'Tylko dla GET', 'Po godzinie', 'Tak, więc sprawdź null'], 'Tomcat sprząta mimo błędu. Niedokończony start zostawia puste pola.'),
    33: Q('A', 'Wątek uruchomiony w listenerze bez shutdown(). Co po zatrzymaniu aplikacji?', ['Działa dalej i trzyma pamięć', 'Znika sam', 'Zamienia się w serwlet', 'Kończy pracę po wygaśnięciu ostatniej sesji'], 'Po kilku wgraniach nowej wersji masz kilka starych wątków i OutOfMemoryError: Metaspace.'),
    34: Q('B', 'Wątek demon (setDaemon) zamiast shutdown(). Czy to wystarczy w Tomcacie?', ['Tak', 'Nie, żyje dalej, bo Tomcat nadal działa', 'Tak, w Linuksie', 'Tak, bo demon nie zajmuje pamięci'], 'Demon kończy się dopiero z całym procesem, a nie z jedną aplikacją.'),
    35: Q('D', 'Zadanie w scheduleWithFixedDelay() rzuciło wyjątek. Co dalej?', ['Powtórzy się od razu', 'Zatrzyma Tomcata', 'Nic, zadziała za minutę', 'Kolejnych uruchomień nie będzie'], 'W dodatku po cichu. Złap wyjątek w środku zadania i zapisz go.'),
    36: Q('C', 'Wyłączono prąd. Co z contextDestroyed()?', ['Wykona się po powrocie prądu', 'Wykona się szybciej', 'Nie wykona się', 'Wykona się na innym serwerze w sieci'], 'To samo przy kill -9. Ważne dane zapisuj na bieżąco.'),
    37: Q('D', 'Co to jest łagodne zatrzymanie?', ['Wyciągnięcie wtyczki', 'kill -9', 'Restart co noc', 'Dokończenie rozpoczętej pracy przed końcem'], 'Nowych zadań nie przyjmujesz, a na stare czekasz, ale z limitem.'),
    38: Q('B', 'Kubernetes daje 30 s na zatrzymanie, a Ty czekasz 60 s. Skutek?', ['Poczeka dłużej', 'Zabije proces w połowie', 'Doda drugi serwer', 'Przeniesie zadania na inny komputer'], 'Skróć własny limit albo wydłuż terminationGracePeriodSeconds.'),
    39: Q('C', 'Która sytuacja nie wywoła sessionDestroyed() od razu?', ['invalidate()', 'Wylogowanie', 'Zamknięcie przeglądarki', 'Zatrzymanie aplikacji, gdy sesje leżą w pamięci'], 'Serwer o tym nie wie. Sesja skończy się dopiero po czasie bezczynności.'),
    40: Q('B', 'Sesja wygasła o 12:00. Kiedy Tomcat to zgłosi?', ['Dokładnie o 12:00', 'Przy najbliższym sprzątaniu, zwykle do minuty', 'Nigdy', 'Po ponownym wejściu tego samego klienta'], 'Dlatego liczba „online” bywa trochę za duża.'),
    41: Q('A', 'Licznik sesji pokazuje 5000, a klientów jest 200. Czemu?', ['Roboty tworzą sesję przy każdym wejściu', 'Każdy klient ma 25 komputerów', 'Licznik jest atomowy', 'Baza danych liczy każdą osobę kilka razy'], 'Robot nie odsyła ciasteczek. Nie twórz sesji na stronach, które jej nie potrzebują.'),
    42: Q('A', 'Jak policzyć zalogowanych, a nie sesje?', ['Słuchać dodania atrybutu user', 'Liczyć żądania', 'Liczyć sessionCreated()', 'Zapytać każdą przeglądarkę przez JavaScript'], 'attributeAdded i attributeRemoved z filtrem na nazwę atrybutu.'),
    43: Q('B', 'Po co HttpSessionIdListener?', ['Do losowania haseł', 'Do poprawienia spisu, gdy zmieni się numer sesji', 'Do liczenia żądań', 'Do zapisania numeru sesji w pliku HTML'], 'changeSessionId() przy logowaniu nie tworzy nowej sesji, więc sessionCreated() się nie odezwie.'),
    44: Q('C', 'Co wyróżnia HttpSessionBindingListener?', ['Działa bez Javy', 'Wymaga web.xml', 'Implementuje go obiekt wkładany do sesji', 'Pilnuje wszystkich sesji w aplikacji'], 'Obiekt sam dowiaduje się, że go włożono lub wyjęto. Bez rejestracji.'),
    45: Q('D', 'Rezerwacja zwalniana tylko w valueUnbound(). Co grozi?', ['Nic', 'Za mało sesji', 'Szybsza sprzedaż', 'Po awarii serwera towar zostanie zablokowany'], 'Zapisz w bazie termin ważności rezerwacji. Wtedy zwolni ją czas, a nie serwer.'),
    46: Q('A', 'Listener żądań chce odrzucić żądanie bez klucza. Co zrobić?', ['Użyć filtra', 'Rzucić wyjątek', 'Zamknąć sesję', 'Zatrzymać aplikację i uruchomić ją od nowa'], 'Listener tylko obserwuje. Wyjątek dałby mylące 500 zamiast 401.'),
    47: Q('A', 'forward() z /stary na /nowy. Ile razy zadziała requestInitialized()?', ['Raz', 'Dwa razy', 'Wcale', 'Tyle, ile jest serwletów w aplikacji'], 'To nadal jedno żądanie klienta. Dwa razy może zadziałać filtr ustawiony także dla FORWARD.'),
    48: Q('B', 'Gdzie wyczyścić ThreadLocal ustawiony w requestInitialized()?', ['W init()', 'W requestDestroyed()', 'W contextDestroyed()', 'Nigdzie, wyczyści się razem z ciasteczkiem'], 'Ten sam wątek zaraz obsłuży innego klienta.'),
    49: Q('B', 'Dwie klasy z @WebListener. Która wystartuje pierwsza?', ['Ta na literę A', 'Standard tego nie określa', 'Nowsza', 'Ta, która ma krótszą metodę startową'], 'Gdy kolejność jest ważna, użyj web.xml albo jednego listenera.'),
    50: Q('D', 'Trzy listenery zależą od siebie. Co jest najprostsze?', ['Dodać sleep()', 'Uruchomić je w wątkach', 'Nazwać je A, B, C', 'Złączyć w jeden, który robi wszystko po kolei'], 'Kolejność widać wtedy w kodzie, a zamykanie robisz od końca.'),
    51: Q('D', '@WebListener i ten sam wpis ręczny w kodzie. Co może się stać?', ['Błąd kompilacji', 'Szybszy start', 'Listener nie ruszy', 'Zdarzenie zostanie obsłużone dwa razy'], 'Np. licznik rośnie o 2. Zostaw jeden sposób rejestracji.'),
    52: Q('C', 'Embedded Tomcat nie widzi @WebListener. Czemu?', ['Zła wersja Javy', 'Brak pliku CSS', 'Nie przeszukuje klas bez dodatkowych ustawień', 'Adnotacja działa tylko dla sesji administratora'], 'Zarejestruj klasę w kodzie. Spring Boot ma do tego @ServletComponentScan.'),
    53: Q('B', 'W nazwie klasy w web.xml jest literówka. Co zobaczysz?', ['Ostrzeżenie w przeglądarce', 'Aplikacja nie ruszy, a w dzienniku ClassNotFoundException', 'Listener bez nazwy', 'Tomcat użyje najbardziej podobnej nazwy'], 'Strony dadzą 404. Zawsze czytaj pierwszy błąd w dzienniku startu.'),
    54: Q('D', 'Listener wczytuje dane 3 minuty. Co z klientami?', ['Widzą stronę bez cen', 'Widzą 200', 'Czekają tylko administratorzy', 'Nie wejdą, bo aplikacja jeszcze startuje'], 'Wczytuj w tle i zgłaszaj gotowość osobnym adresem albo skróć pracę.'),
    55: Q('A', 'Dane wczytują się w tle. Co powinien zwracać /gotowy do tego czasu?', ['503', '200', '404', '301 na stronę główną'], 'Load balancer nie wyśle klientów na serwer, który nie jest gotowy.'),
    56: Q('D', 'Wczytywanie w tle zawiodło. Co jest najgorsze?', ['Wpis w dzienniku', 'Kod 503', 'Ponowna próba', 'Cisza i wieczne „trwa wczytywanie”'], 'Wyjątek w osobnym wątku nikomu nie przerwie pracy. Złap go i zmień stan.'),
    57: Q('A', 'Dlaczego nie wczytywać cennika przy pierwszym żądaniu?', ['Pierwszy klient czeka, a błąd wychodzi późno', 'Bo jest za mały', 'Bo serwlet nie czyta plików', 'Cennik wolno wczytać tylko raz w roku'], 'Przy starcie dowiesz się o złym pliku, zanim zrobi to klient.'),
    58: Q('B', 'Do kontekstu trafił zwykły HashMap zmieniany przez serwlety. Co grozi?', ['Nic', 'Zgubione wpisy przy wielu wątkach', 'Brak miejsca na dysku', 'Tomcat zamieni go na listę'], 'Użyj ConcurrentHashMap albo podmieniaj całą niezmienną mapę.'),
    59: Q('D', 'Gdzie nie zapisywać hasła do bazy?', ['W zmiennej środowiskowej', 'W sejfie na sekrety', 'W pliku poza repozytorium', 'W kodzie listenera'], 'Kod trafia do repozytorium i do każdej kopii. Listener ma je tylko odczytać.'),
    60: Q('A', 'Listener zapisuje w dzienniku każdy nowy atrybut sesji z wartością. Co jest złe?', ['W dzienniku znajdą się dane i tokeny klientów', 'Dziennik jest za krótki', 'Atrybuty nie mają wartości', 'Listener działa wtedy w przeglądarce'], 'Zapisuj tylko wybrane nazwy, np. zmianę roli.'),
    61: Q('D', 'attributeReplaced(): skąd wziąć nową wartość?', ['Z getValue()', 'Z ciasteczka', 'Nie da się', 'Z sesji: getSession().getAttribute(nazwa)'], 'getValue() oddaje poprzednią. Łatwo zapisać w dzienniku zmianę na odwrót.'),
    62: Q('D', 'setAttribute("user", null) w sesji. Jakie zdarzenie?', ['attributeAdded', 'attributeReplaced', 'sessionDestroyed', 'attributeRemoved'], 'Zapis null działa jak removeAttribute().'),
    63: Q('A', 'removeAttribute("nie-ma"). Jakie zdarzenie?', ['Żadne', 'attributeRemoved', 'attributeAdded', 'sessionDestroyed dla pustej sesji'], 'Nic się nie zmieniło, więc nie ma o czym mówić.'),
    64: Q('C', 'Listener czy init() serwletu: gdzie otworzyć bazę dla całej aplikacji?', ['W init() każdego serwletu', 'W doGet()', 'W listenerze', 'W konstruktorze pierwszego serwletu'], 'init() domyślnie rusza dopiero przy pierwszym żądaniu i dotyczy jednego serwletu.'),
    65: Q('D', 'Czemu nie otwierać bazy w konstruktorze listenera?', ['Jest za krótki', 'Nie można tam pisać', 'Działa po zamknięciu', 'Nie ma tam jeszcze kontekstu i ustawień'], 'Konstruktor tylko tworzy obiekt. Praca zaczyna się w contextInitialized().'),
    66: Q('B', 'Jak przetestować listener bez Tomcata?', ['Nie da się', 'Wywołać metody z udawanym kontekstem', 'Usunąć adnotację', 'Poprosić klienta o wejście na stronę'], 'new ServletContextEvent(context) i dwie zwykłe metody. Mockito uda kontekst.'),
    67: Q('D', 'Co sprawdzisz w teście stopu?', ['Kolor strony', 'Nazwę klasy', 'Liczbę linii', 'Czy zasób zamknięto także po nieudanym starcie'], 'contextDestroyed() bez wcześniejszego startu nie powinno rzucić wyjątku.'),
    68: Q('C', 'Dwa sklepy w jednym Tomcacie. Czy mają wspólny ServletContext?', ['Tak', 'Tak, przez ten sam port', 'Nie, każda aplikacja ma własny', 'Tylko wtedy, gdy mają tego samego właściciela'], 'Atrybuty i listenery też są osobne. Wspólny jest tylko proces i port.'),
    69: Q('A', 'Aplikacja działa na trzech serwerach. Ile razy zadziała contextInitialized()?', ['Po razie na każdym', 'Raz', 'Wcale', 'Raz na dobę, na przemian na każdym z nich'], 'Jeśli wysyła maile lub zmienia bazę, dostaniesz to trzy razy.'),
    70: Q('D', 'Raport nocny uruchamia listener na trzech serwerach. Jak wysłać go raz?', ['Wyłączyć serwery', 'Użyć synchronized', 'Skrócić raport', 'Zająć blokadę we wspólnej bazie'], 'synchronized działa tylko w jednym procesie. Gotowe narzędzie to np. ShedLock.'),
    71: Q('D', 'Co w Spring Boot odpowiada contextInitialized()?', ['@GetMapping', '@Entity', '@Override', '@EventListener(ApplicationReadyEvent.class)'], 'Możesz też użyć ApplicationRunner albo @PostConstruct w jednym obiekcie.'),
    72: Q('C', 'Co w Springu odpowiada contextDestroyed()?', ['@Autowired', '@Test', '@PreDestroy', '@RequestParam z wartością domyślną'], 'Spring sam zamyka też beany typu AutoCloseable utworzone przez @Bean.'),
    73: Q('D', 'Do czego służy ContextLoaderListener?', ['Do ładowania CSS', 'Do liczenia sesji', 'Do testów', 'Uruchamia Springa w klasycznym pliku WAR'], 'Spotkasz go w starszych projektach z web.xml.'),
    74: Q('B', 'Jaki wzorzec projektowy przypominają listenery?', ['Singleton', 'Obserwator', 'Budowniczy', 'Fabryka tworząca różne rodzaje obiektów'], 'Jedno zdarzenie, wielu zainteresowanych, a nadawca ich nie zna.'),
    75: Q('C', 'Zamówienie ogłasza zdarzenie, a mail się nie wysłał. Co z zamówieniem?', ['Usunąć', 'Wysłać dwa', 'Ma zostać zapisane', 'Powtarzać zakup, aż mail w końcu wyjdzie'], 'Złap błąd maila osobno i spróbuj go wysłać później.'),
    76: Q('B', 'Zdarzenia własne wywołujesz w pętli bez try. Co zrobi błąd pierwszego?', ['Nic', 'Pozostali nic nie usłyszą', 'Uruchomi resztę w wątkach', 'Usunie pierwszego z listy słuchaczy'], 'Wyjątek przerywa pętlę. Łap go dla każdego osobno.'),
    77: Q('D', 'Listener ma pole int online i online++. Co jest źle?', ['Zła nazwa', 'int jest za mały', 'Nic', 'Dwa wątki mogą zgubić zmianę'], 'Odczyt, dodanie i zapis to trzy kroki. Użyj AtomicInteger.'),
    78: Q('A', 'ConcurrentModificationException przy przeglądaniu listy sesji. Skąd?', ['Inny wątek zmienił listę w tym czasie', 'Lista jest pusta', 'Za mało pamięci', 'Sesja miała zbyt długi numer w ciasteczku'], 'Trzymaj sesje w ConcurrentHashMap, którego można bezpiecznie przeglądać.'),
    79: Q('C', 'Spis trzyma obiekty HttpSession, ale nikt ich nie usuwa. Skutek?', ['Szybsze logowanie', 'Krótsze sesje', 'Wyciek pamięci', 'Klienci zostaną wylogowani za wcześnie'], 'Usuwaj wpis w sessionDestroyed(). Wygasła sesja też musi zniknąć ze spisu.'),
    80: Q('D', 'Po ponownym wgraniu aplikacji baza zgłasza „too many connections”. Co podejrzewasz?', ['Zły CSS', 'Wolną sieć', 'Za długie hasło', 'Pula nie jest zamykana przy stopie'], 'Każda wersja zostawia swoje połączenia. Zamknij pulę w contextDestroyed().'),
    81: Q('B', 'Dziennik Tomcata: „appears to have started a thread … but has failed to stop it”. Co zrobić?', ['Zignorować', 'Zamknąć pulę wątków przy stopie', 'Dodać pamięci', 'Zmienić nazwę wątku na krótszą'], 'Tomcat sam nie zabije wątku. Musi go zatrzymać kod, który go uruchomił.'),
    82: Q('A', 'Zadanie w tle ma while (true) i łapie InterruptedException bez reakcji. Co zrobi shutdownNow()?', ['Nie zatrzyma go', 'Zatrzyma je od razu', 'Usunie klasę', 'Zatrzyma je po zakończeniu bieżącej sesji'], 'Przerwanie to prośba. Po złapaniu wyjdź z pętli.'),
    83: Q('A', 'Zadanie w tle używa bazy. Co zamknąć najpierw?', ['Zadanie', 'Bazę', 'Obojętne', 'Oba naraz, w dwóch osobnych wątkach'], 'Inaczej ostatni przebieg trafi na zamkniętą bazę i zgłosi błąd.'),
    84: Q('B', 'Czy listener może dodać serwlet?', ['Nie', 'Tak, ale tylko podczas startu', 'Tak, o każdej porze', 'Tylko po zalogowaniu się administratora'], 'Robi to addServlet(). Po starcie dostaniesz IllegalStateException.'),
    85: Q('C', 'Co robi ServletContainerInitializer?', ['Zamyka sesje', 'Tworzy HTML', 'Uruchamia kod biblioteki przy starcie, bez web.xml', 'Zastępuje serwer, gdy ten nie odpowiada'], 'Tak startuje Spring. Tomcat znajduje klasę przez plik w META-INF/services.'),
    86: Q('B', 'requestDestroyed() a serwlet z wyjątkiem. Czy zadziała?', ['Nie', 'Tak', 'Tylko przy kodzie 404', 'Tylko, gdy wyjątek ma polski opis'], 'Dlatego nadaje się do sprzątania po każdym żądaniu.'),
    87: Q('C', 'Czego nie dowiesz się w requestDestroyed() z samego zdarzenia?', ['Adresu', 'Metody', 'Kodu odpowiedzi', 'Nagłówków, które przysłała przeglądarka'], 'Zdarzenie zna żądanie, ale nie odpowiedź. Kod zapisze filtr.'),
    88: Q('C', 'Strona nie istnieje (404). Czy listener żądań się odezwie?', ['Nie', 'Tylko dla POST', 'Tak', 'Tylko, gdy istnieje własna strona błędu'], 'Żądanie dotarło do aplikacji, więc zdarzenie jest.'),
    89: Q('C', 'Czego nie rób w sessionDestroyed()?', ['Nie czytaj atrybutów', 'Nie licz sesji', 'Nie wysyłaj odpowiedzi do klienta', 'Nie zapisuj w dzienniku, że sesja się skończyła'], 'Przy wygaśnięciu nie ma żadnego żądania, więc nie ma komu odpowiedzieć.'),
    90: Q('B', 'Wolna praca w sessionCreated(). Kto czeka?', ['Nikt', 'Klient, który wszedł na stronę', 'Baza', 'Wyłącznie osoby, które mają już sesję'], 'Zdarzenia działają w wątku żądania. Wolne rzeczy oddaj do kolejki.'),
    91: Q('D', 'Rekrutacja: „do czego użyjesz ServletContextListener?”', ['Do sprawdzania haseł', 'Do rysowania strony', 'Do liczenia ceny', 'Do otwarcia i zamknięcia zasobów aplikacji'], 'Dodaj przykład: pula połączeń i zadanie w tle.'),
    92: Q('A', 'Rekrutacja: „listener czy filtr?”', ['Listener reaguje na zdarzenia, filtr może zatrzymać żądanie', 'To to samo', 'Listener jest szybszy', 'Filtr działa tylko przy starcie aplikacji'], 'Filtr stoi na drodze żądania, a listener tylko dostaje wiadomość.'),
    93: Q('D', 'Rekrutacja: „w jakiej kolejności działają listenery?”', ['Losowo', 'Alfabetycznie', 'Równolegle', 'Start po kolei, stop od końca'], 'W web.xml liczy się kolejność zapisu, a przy adnotacjach nie jest ona określona.'),
    94: Q('A', 'Rekrutacja: „aplikacja cieknie po każdym wgraniu”. Co sprawdzisz?', ['Wątki, ThreadLocal i pule bez zamknięcia', 'Kolory strony', 'Długość adresów', 'Wersję przeglądarki każdego klienta'], 'Każda z tych rzeczy trzyma starą wersję klas w pamięci.'),
    95: Q('B', 'Które zdanie jest fałszywe?', ['Listener aplikacji działa raz na start', 'Nowa sesja oznacza logowanie', 'Stop idzie od końca', 'Błąd startu wyłącza aplikację'], 'Gość z koszykiem też ma sesję. Logowanie to zapis osoby w sesji.'),
    96: Q('A', 'Co sprawdzisz najpierw w cudzym listenerze?', ['Czy wszystko, co otwiera, także zamyka', 'Formatowanie', 'Nazwę pakietu', 'Liczbę komentarzy przed każdą metodą'], 'Potem wątki, wyjątki w zadaniach i liczniki.'),
    97: Q('A', 'Przeniesiono listener do nowego pakietu, web.xml bez zmian. Co się stanie?', ['Aplikacja nie ruszy', 'Nic', 'Listener ruszy później', 'Tomcat sam poprawi wpis w pliku web.xml'], 'Tomcat szuka klasy pod starą nazwą. IDE nie zawsze poprawia tekst w XML.'),
    98: Q('A', 'Strona stanu mówi: „działa 2 min”, a nikt nic nie wgrywał. Co to znaczy?', ['Serwer sam uruchomił się od nowa', 'Zegar jest zepsuty', 'Mało klientów', 'Aplikacja działa szybciej niż zwykle'], 'Szukaj w dzienniku przyczyny sprzed dwóch minut, np. braku pamięci.'),
    99: Q('D', 'Ułóż dobry start aplikacji.', ['Zadania w tle, baza, ustawienia', 'Baza, zadania, ustawienia', 'Bez kolejności', 'Ustawienia, baza, zadania w tle'], 'Każdy krok korzysta z poprzedniego. Stop robisz odwrotnie.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Listener zastępuje serwlet', 'Co otwierasz przy starcie, zamknij przy stopie, od końca', 'Każda sesja to jedna osoba', 'Wątki w tle zamykają się same'], 'To prosta zasada, która chroni przed wyciekami i zbędnymi połączeniami.'),
  },
  grafiki: [
    { plik: 'q-wyjatek', pytania: [15, 16, 23, 31], svg: ['warstwy', { title: 'Wyjątek w listenerze: co zobaczy klient?',
      alt: 'Błąd w contextInitialized wyłącza aplikację i daje 404. Błąd w requestInitialized daje 500. Błąd w sessionCreated trafia tylko do dziennika, a strona ma 200.',
      rows: [{ name: 'start aplikacji', desc: 'cała aplikacja nie działa', tag: '404', tone: 'no' }, { name: 'początek żądania', desc: 'to żądanie się nie uda', tag: '500', tone: 'host' }, { name: 'nowa sesja', desc: 'strona działa, błąd jest w dzienniku', tag: '200', tone: 'vio' }], note: 'Najgroźniejszy bywa ten ostatni, bo nikt go nie zauważy.' }] },
    { plik: 'q-stara', pytania: [19, 61, 62], svg: ['przeplyw', { title: 'Co mówi getValue()?',
      alt: 'Dodanie: getValue daje klient. Podmiana na admin: getValue daje starą wartość klient. Usunięcie: getValue daje admin.',
      steps: [{ code: 'dodanie', lines: ['w sesji: klient', 'getValue: klient'], tone: 'ok' }, { code: 'podmiana', lines: ['w sesji: admin', 'getValue: klient'], tone: 'no' }, { code: 'usunięcie', lines: ['w sesji: nic', 'getValue: admin'], tone: 'net' }], note: 'Przy podmianie i usunięciu dostajesz to, co było wcześniej.' }] },
    { plik: 'q-wygasanie', pytania: [39, 40], svg: ['osCzasu', { title: 'Kiedy naprawdę kończy się sesja?',
      alt: 'Klient klika ostatni raz i zamyka przeglądarkę. Po 30 minutach mija termin. Dopiero sprzątanie Tomcata wywołuje sessionDestroyed.',
      actors: ['klient', 'zegar', 'Tomcat'], steps: [{ who: 0, text: 'ostatni klik', tone: 'net' }, { who: 0, text: 'zamyka okno', tone: 'brak' }, { who: 1, text: '30 minut', tone: 'vio' }, { who: 2, text: 'sprzątanie', tone: 'host' }, { who: 2, text: 'koniec sesji', tone: 'ok' }], note: 'O zamknięciu okna serwer się nie dowiaduje.' }] },
    { plik: 'q-watek', pytania: [33, 34, 80, 81], svg: ['osCzasu', { title: 'Wątek, którego nikt nie zatrzymał',
      alt: 'Wersja 1 startuje i uruchamia wątek. Wersja 1 się zatrzymuje, ale wątek działa. Startuje wersja 2 i ma drugi wątek. Działają dwa.',
      actors: ['wersja 1', 'wątek 1', 'wersja 2', 'wątek 2'], steps: [{ who: 0, text: 'start', tone: 'net' }, { who: 1, text: 'działa', tone: 'ok' }, { who: 0, text: 'stop', tone: 'net' }, { who: 1, text: 'nadal!', tone: 'no' }, { who: 2, text: 'start', tone: 'vio' }, { who: 3, text: 'działa', tone: 'ok' }], note: 'shutdown() w contextDestroyed() kończy wątek razem z jego wersją.' }] },
    { plik: 'q-logowanie', pytania: [42, 41, 95], svg: ['warstwy', { title: 'Sesja to nie zawsze osoba',
      alt: 'Robot ma sesję bez danych. Gość ma sesję z koszykiem. Ala ma sesję z user. Zalogowana jest tylko Ala.',
      rows: [{ name: 'robot', desc: 'sesja pusta', tag: 'nie liczyć', tone: 'brak' }, { name: 'gość', desc: 'sesja z koszykiem', tag: 'nie liczyć', tone: 'host' }, { name: 'Ala', desc: 'sesja z atrybutem user', tag: 'osoba', tone: 'ok' }], note: 'Trzy sesje, a jedna zalogowana osoba.' }] },
  ],
};
