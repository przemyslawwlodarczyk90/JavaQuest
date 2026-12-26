// 07/01 serwlet i kontener
const kl = x => /^(jakarta|javax|org|com)\./.test(x) ? x : 'java.' + x;
const imp = (...n) => n.length ? [...new Set(n)].map(kl).sort().map(x => `import ${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
// quiz: sam serwlet, adres w komentarzu
const G = (body, adres = '/a') => `// adres: ${adres}\nclass PageServlet extends HttpServlet {\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n${wciecie(body, 8)}\n    }\n}`;
const SV = 'jakarta.servlet.http.HttpServlet', RQ = 'jakarta.servlet.http.HttpServletRequest', RS = 'jakarta.servlet.http.HttpServletResponse', SE = 'jakarta.servlet.ServletException', SCF = 'jakarta.servlet.ServletConfig';
const LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', LHM = 'util.LinkedHashMap', AI = 'util.concurrent.atomic.AtomicInteger', CF = 'util.concurrent.CompletableFuture', CDL = 'util.concurrent.CountDownLatch';
const S_IMP = [SV, RQ, RS, 'io.IOException', 'net.URI', 'net.http.HttpClient', 'net.http.HttpRequest', 'net.http.HttpResponse', 'nio.file.Files', 'nio.file.Path', 'util.Comparator', 'util.logging.Level', 'util.logging.Logger', 'util.stream.Stream', 'org.apache.catalina.Context', 'org.apache.catalina.LifecycleException', 'org.apache.catalina.startup.Tomcat'];
const SERWER = `// Tomcat na wolnym porcie, zamykany przez try
static class Server implements AutoCloseable {
    private static final Logger LOG = Logger.getLogger("org.apache");
    final Tomcat tomcat = new Tomcat();
    final Context context;
    private final HttpClient http = HttpClient.newHttpClient();
    private final Path folder = Files.createTempDirectory("tomcat");

    Server() throws IOException {
        LOG.setLevel(Level.OFF); // w ćwiczeniu bez dziennika Tomcata
        tomcat.setBaseDir(folder.toString());
        tomcat.setPort(0);
        context = tomcat.addContext("", null);
    }

    Server add(String path, HttpServlet servlet) {
        Tomcat.addServlet(context, path, servlet); // nazwa serwletu = jego adres
        context.addServletMappingDecoded(path, path);
        return this;
    }

    Server start() throws LifecycleException {
        tomcat.getConnector();
        tomcat.start();
        return this;
    }

    HttpResponse<String> send(String method, String path) throws IOException, InterruptedException {
        URI address = URI.create("http://localhost:" + tomcat.getConnector().getLocalPort() + path);
        return http.send(HttpRequest.newBuilder(address).method(method, HttpRequest.BodyPublishers.noBody()).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    String get(String path) throws IOException, InterruptedException {
        return send("GET", path).body();
    }

    @Override
    public void close() throws LifecycleException, IOException {
        tomcat.stop();
        tomcat.destroy();
        try (Stream<Path> files = Files.walk(folder)) {
            files.sorted(Comparator.reverseOrder()).forEach(file -> file.toFile().delete());
        }
    }
}

`;
const serwlet = (nazwa, body, wyj = 'IOException') => `static class ${nazwa} extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ${wyj} {
${wciecie(body, 8)}
    }
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?, sp?)
const Q = (ok, q, o, w, kod, sp) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}), ...(sp ? { sp } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ten rozdział', tekst: 'Piszesz jedną metodę, a do Twojego programu łączy się tysiąc przeglądarek naraz. Kto otwiera port, czyta HTTP i rozdziela wątki? Kontener serwletów. Na tym samym mechanizmie stoi Spring MVC, więc po tym rozdziale zrozumiesz, co dzieje się pod każdym `@GetMapping`.' },
    { naglowek: 'Czym jest serwlet', nowyNaglowek: 'Serwlet i jego kontener', tekst: 'Serwlet to klasa Javy, która dostaje gotowe żądanie i wypełnia odpowiedź. Sam nie otworzy portu i nie ma `main()`. Uruchamia go kontener, np. Tomcat. Prawie zawsze dziedziczysz po `HttpServlet` i piszesz tylko `doGet()` lub `doPost()`.' },
    { naglowek: 'Kontener serwletów jako recepcja hotelowa', nowyNaglowek: 'Jak kucharz i sala restauracji', tekst: 'Kucharz gotuje. Nie otwiera drzwi, nie prowadzi do stolika i nie liczy miejsc. Tym zajmuje się obsługa sali, czyli kontener. Kucharz jest jeden, a zamówień wiele naraz, dlatego nie może trzymać „aktualnego zamówienia” na jednej wspólnej kartce.' },
    { naglowek: 'Co robi kontener serwletów', nowyNaglowek: 'Droga jednego żądania', tekst: 'Twoja jest tylko jedna z pięciu części:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'GET /hello w Tomcacie',
      alt: 'Kontener przyjmuje połączenie, czyta HTTP, wybiera serwlet po adresie i wątek z puli, potem działa Twoje doGet, a na końcu kontener wysyła odpowiedź.',
      steps: [{ code: 'port', lines: ['przyjmuje', 'połączenie'], tone: 'net' }, { code: 'HTTP', lines: ['tekst zamienia', 'na request'], tone: 'net' }, { code: '/hello', lines: ['wybiera serwlet', 'i wątek'], tone: 'net' }, { code: 'doGet()', lines: ['Twój kod', 'wypełnia response'], tone: 'ok' }, { code: 'bajty', lines: ['wysyła', 'odpowiedź'], tone: 'net' }], note: 'Niebieskie części robi kontener.' }] } },
    { naglowek: 'Cykl życia serwletu — init/service/destroy', nowyNaglowek: 'Praktyka: życie serwletu', tekst: '`init()` działa raz, domyślnie dopiero przy pierwszym żądaniu. `destroy()` działa raz, przy zamykaniu:', kod: `class PriceServlet extends HttpServlet {
    private Map<String, Integer> prices;            // tylko do odczytu po init()

    @Override
    public void init() {
        prices = Map.of("buty", 200, "czapka", 40); // raz
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/plain;charset=UTF-8");
        response.getWriter().println(prices);       // przy każdym żądaniu
    }

    @Override
    public void destroy() {
        System.out.println("zamykam");              // raz
    }
}` },
    { naglowek: 'Osadzony (embedded) Tomcat w main()', nowyNaglowek: 'Praktyka: Tomcat w main()', tekst: 'Bez instalowania serwera. Port 0 oznacza „daj dowolny wolny”:', kod: `Tomcat tomcat = new Tomcat();
tomcat.setBaseDir(Files.createTempDirectory("tomcat").toString());
tomcat.setPort(0);
Context context = tomcat.addContext("", null);

Tomcat.addServlet(context, "prices", new PriceServlet());  // nazwa i obiekt
context.addServletMappingDecoded("/prices", "prices");     // adres i nazwa

tomcat.getConnector();   // bez tej linii Tomcat nie otworzy portu
tomcat.start();
System.out.println("port " + tomcat.getConnector().getLocalPort());
// … żądania …
tomcat.stop();
tomcat.destroy();` },
    { naglowek: 'Jak przebiega obsługa żądania krok po kroku', nowyNaglowek: 'Jeden obiekt, wiele wątków', tekst: 'Kontener tworzy jeden obiekt serwletu i wpuszcza do niego wiele wątków naraz:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Co jest wspólne, a co własne',
      alt: 'Pola serwletu są wspólne dla wszystkich żądań. Zmienne lokalne, request i response każde żądanie ma własne.',
      rows: [{ name: 'pole serwletu', desc: 'jedno dla wszystkich żądań i użytkowników', tag: 'wspólne', tone: 'no' }, { name: 'zmienna lokalna', desc: 'osobna w każdym wywołaniu doGet()', tag: 'własne', tone: 'ok' }, { name: 'request, response', desc: 'osobne dla żądania, ważne tylko do jego końca', tag: 'własne', tone: 'ok' }, { name: 'pole po init()', desc: 'bezpieczne, jeśli nikt go już nie zmienia', tag: 'do odczytu', tone: 'net' }], note: 'Dane użytkownika trzymaj w zmiennej lokalnej, nigdy w polu.' }] } },
    { naglowek: 'Uwaga na pakiet: jakarta.servlet, nie javax.servlet', nowyNaglowek: 'jakarta czy javax?', tekst: 'Od Tomcata 10 pakiet nazywa się `jakarta.servlet`. W starszych poradnikach zobaczysz `javax.servlet`. To inne typy, chociaż metody wyglądają tak samo. Nie mieszaj ich: stary serwlet nie uruchomi się w nowym Tomcacie bez zmiany importów.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring MVC: jeden serwlet `DispatcherServlet` rozdziela żądania do Twoich kontrolerów.\n- Ślady błędów: `HttpServlet.service` i `http-nio-8080-exec-3` to właśnie ten mechanizm.\n- Starsze systemy w firmach, pisane bez Springa.\n- Małe narzędzia i testy z Tomcatem w `main()`.' },
    { naglowek: 'Pułapka: mutowalne pola instancyjne w serwlecie', nowyNaglowek: 'Pułapki', tekst: '- Dane użytkownika w polu serwletu zobaczy ktoś inny.\n- `counter++` na zwykłym `int` gubi żądania. Użyj `AtomicInteger`.\n- Bez `charset=UTF-8` polskie litery zmienią się w znaki zapytania.\n- Nieobsłużony wyjątek daje kod 500, a Tomcat domyślnie wysyła klientowi ślad błędu.\n- Nadpisujesz `init(ServletConfig)`? Wywołaj `super.init(config)` albo nadpisz `init()` bez parametru.\n- `request` nie nadaje się do użycia po zakończeniu żądania, np. w innym wątku.' },
    { naglowek: 'Mutowalne pole instancyjne — race condition między żądaniami', nowyNaglowek: 'Źle: użytkownik w polu', tekst: 'Ala i Olek pytają w tej samej chwili. Ala może zobaczyć dane Olka:', kod: `class AccountServlet extends HttpServlet {
    private String user;                                 // jedno pole dla wszystkich

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        user = request.getParameter("user");             // Ala
        String account = loadAccount(user);              // w tym czasie Olek podmienia pole
        response.getWriter().println(user + ": " + account);
    }
}` },
    { naglowek: 'Naprawa: zmienne lokalne zamiast pól instancyjnych', nowyNaglowek: 'Dobrze: zmienna lokalna', tekst: 'Każde wywołanie ma własną zmienną, a błąd nie zdradza szczegółów:', kod: `class AccountServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/plain;charset=UTF-8");
        String user = request.getParameter("user");
        if (user == null || user.isBlank()) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "podaj user");
            return;                                      // bez tego kod poszedłby dalej
        }
        response.getWriter().println(user + ": " + loadAccount(user));
    }
}` },
    { naglowek: 'Katalog metod: HttpServlet (metody cyklu życia i obsługi HTTP)', nowyNaglowek: 'Najważniejsze metody', tekst: 'Nadpisuj tylko to, czego potrzebujesz:', kod: `init()                         // raz, przed pierwszym żądaniem
destroy()                      // raz, przy zamykaniu
doGet(request, response)       // odczyt; obsłuży też HEAD
doPost  doPut  doDelete        // nienadpisane odpowiadają kodem 405
service(request, response)     // rozdziela do doXxx, zwykle nie ruszaj

request.getParameter("name")   // null, gdy nie podano
response.setContentType("text/plain;charset=UTF-8")
response.setStatus(201)        // domyślnie 200
response.getWriter()           // miejsce na tekst odpowiedzi
getServletName()               // nazwa z rejestracji

wrapper.setLoadOnStartup(1)    // init() już przy starcie serwera` },
    { naglowek: 'Kiedy pisać surowe serwlety', nowyNaglowek: 'Kiedy to stosować?', tekst: '- Nowa aplikacja: Spring Boot, który i tak działa na serwletach.\n- Mała strona techniczna lub narzędzie bez frameworka: serwlet wystarczy.\n- Wspólna obsługa wszystkich żądań, np. dziennik: filtr serwletów.\n- Błąd w działającej aplikacji Spring: znajomość serwletów pomoże czytać ślad.' },
    { naglowek: 'Podsumowanie', tekst: 'Kontener otwiera port, czyta HTTP, wybiera serwlet i daje mu wątek. Serwlet jest jeden, a wątków wiele, więc dane żądania trzymaj w zmiennych lokalnych. `init()` i `destroy()` działają po jednym razie. Ustaw kodowanie, a wyjątków nie pokazuj klientowi.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom Tomcata w main() bez żadnych pomocniczych klas. Serwlet pod /powitanie odpowiada „Cześć, żółwiu!”. Wyślij do niego żądanie i zatrzymaj serwer.', hint: 'Kolejność: setBaseDir, setPort(0), addContext, addServlet, mapowanie, getConnector, start. Pamiętaj o charset=UTF-8.', solution: imp(SV, RQ, RS, 'io.IOException', 'net.URI', 'net.http.HttpClient', 'net.http.HttpRequest', 'net.http.HttpResponse', 'nio.file.Files', 'org.apache.catalina.Context', 'org.apache.catalina.startup.Tomcat') + serwlet('HelloServlet', `response.setContentType("text/plain;charset=UTF-8"); // przed getWriter()
response.getWriter().print("Cześć, żółwiu!");`) + main(`Tomcat tomcat = new Tomcat();
tomcat.setBaseDir(Files.createTempDirectory("tomcat").toString()); // katalog roboczy
tomcat.setPort(0); // dowolny wolny port
Context context = tomcat.addContext("", null);
Tomcat.addServlet(context, "hello", new HelloServlet());
context.addServletMappingDecoded("/powitanie", "hello");
tomcat.getConnector(); // bez tego nie otworzy portu
try {
    tomcat.start();
    URI address = URI.create("http://localhost:" + tomcat.getConnector().getLocalPort() + "/powitanie");
    HttpResponse<String> response = HttpClient.newHttpClient()
            .send(HttpRequest.newBuilder(address).build(), HttpResponse.BodyHandlers.ofString());
    System.out.println(response.statusCode() + " " + response.body()); // 200 Cześć, żółwiu!
} finally {
    tomcat.stop();
    tomcat.destroy();
}`) },
    2: { prompt: 'Pokaż, kiedy działa init(): domyślnie przy pierwszym żądaniu, a z setLoadOnStartup(1) już przy starcie serwera.', hint: 'Tomcat.addServlet() zwraca Wrapper, który ma setLoadOnStartup().', solution: imp(...S_IMP) + SERWER + `static class LifeServlet extends HttpServlet {
    @Override
    public void init() {
        System.out.println("init " + getServletName());
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("ok");
    }
}

` + main(`try (Server server = new Server().add("/leniwy", new LifeServlet())) {
    Tomcat.addServlet(server.context, "/gotowy", new LifeServlet()).setLoadOnStartup(1);
    server.context.addServletMappingDecoded("/gotowy", "/gotowy");
    server.start(); // init /gotowy
    System.out.println("serwer działa");
    server.get("/leniwy"); // init /leniwy
    server.get("/leniwy"); // drugi raz już nic
    System.out.println("koniec żądań");
}`) },
    3: { prompt: 'Serwlet w destroy() wypisuje, ile żądań obsłużył. Pokaż, że dzieje się to raz, dopiero przy zatrzymaniu serwera.', hint: 'close() wywołuje tomcat.stop(), a to destroy().', solution: imp(...S_IMP, AI) + SERWER + `static class CountingServlet extends HttpServlet {
    private final AtomicInteger requests = new AtomicInteger();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(requests.incrementAndGet());
    }

    @Override
    public void destroy() {
        System.out.println("destroy: obsłużono " + requests);
    }
}

` + main(`try (Server server = new Server().add("/licz", new CountingServlet()).start()) {
    for (int i = 0; i < 3; i++) System.out.println("odpowiedź " + server.get("/licz"));
    System.out.println("zatrzymuję serwer");
}
System.out.println("po zatrzymaniu");
// Nagłe zabicie programu nie wywoła destroy(). Ważne dane zapisuj na bieżąco.`) },
    4: { prompt: 'Sprawdź odpowiedź pustego doGet(): kod, długość treści i typ. Potem ustaw kod 204 i porównaj.', hint: 'Bez setStatus() kod to 200. Nagłówki sprawdzisz przez headers().firstValue().', solution: imp(...S_IMP) + SERWER + `static class EmptyServlet extends HttpServlet {
    private final Integer status;

    EmptyServlet(Integer status) {
        this.status = status;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        if (status != null) response.setStatus(status);
    }
}

` + main(`try (Server server = new Server().add("/pusty", new EmptyServlet(null))
        .add("/bez-tresci", new EmptyServlet(HttpServletResponse.SC_NO_CONTENT)).start()) {
    for (String path : new String[]{"/pusty", "/bez-tresci"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + ": " + response.statusCode() + ", długość " + response.body().length()
                + ", typ " + response.headers().firstValue("Content-Type").orElse("nie podano"));
    }
}
// 200 i pusto wygląda jak sukces. 204 mówi wprost: „udało się, nie ma czego pokazać”.`) },
    5: { prompt: 'Wyślij „żółw” bez ustawionego kodowania, z kodowaniem ustawionym za późno i na czas. Porównaj wyniki.', hint: 'setContentType() po getWriter() nie zmieni już kodowania.', solution: imp(...S_IMP) + SERWER + `static class TextServlet extends HttpServlet {
    private final String when;

    TextServlet(String when) {
        this.when = when;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (when.equals("na czas")) response.setContentType("text/plain;charset=UTF-8");
        var writer = response.getWriter(); // tu kodowanie jest już wybrane
        if (when.equals("za późno")) response.setContentType("text/plain;charset=UTF-8");
        writer.print("żółw");
    }
}

` + main(`try (Server server = new Server().add("/1", new TextServlet("wcale"))
        .add("/2", new TextServlet("za późno")).add("/3", new TextServlet("na czas")).start()) {
    for (String path : new String[]{"/1", "/2", "/3"}) {
        System.out.println(path + ": " + (server.get(path).equals("żółw") ? "żółw" : "zepsute litery"));
    }
}
// /1 i /2 zepsute, /3 dobre`) },
    6: { prompt: 'Pokaż ryzyko pola int licznik: 2000 żądań z 20 wątków naraz. Obok policz to samo przez AtomicInteger.', hint: 'licznik++ to odczyt, dodanie i zapis. Wynik int bywa mniejszy, więc porównuj z 2000.', solution: imp(...S_IMP, AI, 'util.concurrent.ExecutorService', 'util.concurrent.Executors') + SERWER + `static class CounterServlet extends HttpServlet {
    int unsafe; // jedno pole dla wszystkich wątków
    final AtomicInteger safe = new AtomicInteger();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        unsafe++;
        safe.incrementAndGet();
    }
}

` + main(`CounterServlet servlet = new CounterServlet();
try (Server server = new Server().add("/licz", servlet).start()) {
    try (ExecutorService clients = Executors.newFixedThreadPool(20)) {
        for (int i = 0; i < 2000; i++) clients.submit(() -> server.get("/licz"));
    } // czeka na wszystkie żądania
}
System.out.println("AtomicInteger: " + servlet.safe); // 2000
System.out.println("int nie większy niż 2000: " + (servlet.unsafe <= 2000)); // true, zwykle trochę zabraknie`) },
    7: { prompt: 'Sprawdź adresy: /buty, /Buty, /buty/ i /brak, gdy zamapowano tylko /buty. Wypisz kody.', hint: 'Dokładne mapowanie rozróżnia wielkość liter i ukośnik na końcu.', solution: imp(...S_IMP) + SERWER + serwlet('ShoesServlet', 'response.getWriter().print("buty");') + main(`try (Server server = new Server().add("/buty", new ShoesServlet()).start()) {
    for (String path : new String[]{"/buty", "/Buty", "/buty/", "/brak"}) {
        System.out.println(path + ": " + server.send("GET", path).statusCode());
    }
}
// 200, a potem trzy razy 404. Odpowiedź 404 tworzy sam kontener.`) },
    8: { prompt: 'Zarejestruj dwa serwlety: /buty z listą produktów i /czas z bieżącą godziną podaną przez Clock. Pokaż, że każdy odpowiada na swój adres.', hint: 'Clock przekaż w konstruktorze. W teście użyj Clock.fixed().', solution: imp(...S_IMP, 'time.Clock', 'time.Instant', 'time.LocalTime', 'time.ZoneOffset') + SERWER + serwlet('ShoesServlet', 'response.getWriter().print("trampki, kalosze");') + `static class TimeServlet extends HttpServlet {
    private final transient Clock clock;

    TimeServlet(Clock clock) {
        this.clock = clock;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(LocalTime.now(clock));
    }
}

` + main(`Clock clock = Clock.fixed(Instant.parse("2030-01-01T12:30:00Z"), ZoneOffset.UTC);
try (Server server = new Server().add("/buty", new ShoesServlet()).add("/czas", new TimeServlet(clock)).start()) {
    System.out.println(server.get("/buty")); // trampki, kalosze
    System.out.println(server.get("/czas")); // 12:30
}`) },
    9: { prompt: 'Serwlet ma tylko doGet(). Wyślij do niego GET, HEAD, POST, PUT i DELETE. Wypisz kody i długość treści GET oraz HEAD.', hint: 'HEAD obsługuje doGet() bez wysyłania treści. Reszta to 405.', solution: imp(...S_IMP) + SERWER + serwlet('PageServlet', 'response.getWriter().print("strona");') + main(`try (Server server = new Server().add("/strona", new PageServlet()).start()) {
    for (String method : new String[]{"GET", "HEAD", "POST", "PUT", "DELETE"}) {
        HttpResponse<String> response = server.send(method, "/strona");
        System.out.println(method + ": " + response.statusCode()
                + (response.statusCode() == 200 ? ", znaków " + response.body().length() : ""));
    }
}
// GET 200 i 6 znaków, HEAD 200 i 0 znaków, pozostałe 405`) },
    10: { prompt: 'Ten sam tekst „<b>buty</b>” zwróć jako text/plain i text/html. Wypisz nagłówki i opisz, co pokaże przeglądarka.', hint: 'Treść jest identyczna. O wyświetleniu decyduje Content-Type.', solution: imp(...S_IMP) + SERWER + `static class TypedServlet extends HttpServlet {
    private final String type;

    TypedServlet(String type) {
        this.type = type;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType(type + ";charset=UTF-8");
        response.getWriter().print("<b>buty</b>");
    }
}

` + main(`try (Server server = new Server().add("/tekst", new TypedServlet("text/plain")).add("/html", new TypedServlet("text/html")).start()) {
    for (String path : new String[]{"/tekst", "/html"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(response.headers().firstValue("Content-Type").orElse("") + " -> " + response.body());
    }
}
// text/plain: widać znaczniki <b>. text/html: widać pogrubione słowo „buty”.`) },
    11: { prompt: 'Pokaż błąd: init(ServletConfig) bez super.init(config) psuje getServletName(). Napraw go na dwa sposoby.', hint: 'super.init(config) zapamiętuje ustawienia. Prościej nadpisać init() bez parametru.', solution: imp(...S_IMP, SCF, SE) + SERWER + `abstract static class NameServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("nazwa " + getServletName());
    }
}

static class BrokenServlet extends NameServlet {
    @Override
    public void init(ServletConfig config) { } // zapomniane super.init(config)
}

static class SuperServlet extends NameServlet {
    @Override
    public void init(ServletConfig config) throws ServletException {
        super.init(config);
    }
}

static class SimpleServlet extends NameServlet {
    @Override
    public void init() { } // tu nie ma czego zapomnieć
}

` + main(`try (Server server = new Server().add("/zly", new BrokenServlet())
        .add("/super", new SuperServlet()).add("/prosty", new SimpleServlet()).start()) {
    for (String path : new String[]{"/zly", "/super", "/prosty"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + ": " + (response.statusCode() == 200 ? response.body() : "kod " + response.statusCode()));
    }
}
// /zly: kod 500, /super: nazwa /super, /prosty: nazwa /prosty`) },
    12: { prompt: 'Zapisuj zdarzenia konstruktor, init, doGet i destroy do listy. Wyślij dwa żądania i sprawdź pełną kolejność.', hint: 'Listę przekaż w konstruktorze. Zapisuje do niej wiele wątków: CopyOnWriteArrayList.', solution: imp(...S_IMP, LI, 'util.concurrent.CopyOnWriteArrayList') + SERWER + `static class LogServlet extends HttpServlet {
    private final List<String> events;

    LogServlet(List<String> events) {
        this.events = events;
        events.add("konstruktor");
    }

    @Override
    public void init() {
        events.add("init");
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        events.add("doGet");
    }

    @Override
    public void destroy() {
        events.add("destroy");
    }
}

` + main(`List<String> events = new CopyOnWriteArrayList<>();
try (Server server = new Server().add("/cykl", new LogServlet(events)).start()) {
    server.get("/cykl");
    server.get("/cykl");
}
System.out.println(events); // [konstruktor, init, doGet, doGet, destroy]`) },
    13: { prompt: 'Udowodnij, że serwlet jest jeden dla wielu żądań. Porównaj z tą samą klasą zarejestrowaną pod dwiema nazwami.', hint: 'System.identityHashCode(this) i zbiory zwróconych liczb.', solution: imp(...S_IMP, 'util.HashSet', 'util.Set') + SERWER + `static class IdentityServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(System.identityHashCode(this));
    }
}

` + main(`try (Server server = new Server().add("/a", new IdentityServlet()).add("/b", new IdentityServlet()).start()) {
    Set<String> sameAddress = new HashSet<>(), bothAddresses = new HashSet<>();
    for (int i = 0; i < 5; i++) {
        sameAddress.add(server.get("/a"));
        bothAddresses.add(server.get("/a"));
        bothAddresses.add(server.get("/b"));
    }
    System.out.println("obiektów pod /a: " + sameAddress.size()); // 1
    System.out.println("obiektów pod /a i /b: " + bothAddresses.size()); // 2, bo zarejestrowano dwa
}
// Ta sama klasa pod dwiema nazwami to dwa obiekty. Jedna nazwa to jeden obiekt.`) },
    14: { prompt: 'Odtwórz błąd „Ala widzi konto Olka”: nazwa użytkownika w polu serwletu. Ustaw kolejność na pewno, a potem napraw.', hint: 'Zatrzymaj żądanie Ali na CountDownLatch, aż Olek nadpisze pole.', solution: imp(...S_IMP, CDL, CF) + SERWER + `static class AccountServlet extends HttpServlet {
    private final boolean fixed;
    private final transient CountDownLatch alaStarted = new CountDownLatch(1), olekDone = new CountDownLatch(1);
    private volatile String user; // błąd: wspólne pole

    AccountServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String local = request.getParameter("user");
        user = local;
        if (local.equals("Ala")) { // udaje wolne czytanie z bazy
            alaStarted.countDown();
            try {
                olekDone.await();
            } catch (InterruptedException e) {
                throw new IOException(e);
            }
        } else {
            olekDone.countDown();
        }
        response.getWriter().print("konto: " + (fixed ? local : user));
    }
}

` + main(`for (boolean fixed : new boolean[]{false, true}) {
    AccountServlet servlet = new AccountServlet(fixed);
    try (Server server = new Server().add("/konto", servlet).start()) {
        CompletableFuture<String> ala = CompletableFuture.supplyAsync(() -> {
            try {
                return server.get("/konto?user=Ala");
            } catch (IOException | InterruptedException e) {
                throw new IllegalStateException(e);
            }
        });
        servlet.alaStarted.await();
        server.get("/konto?user=Olek");
        System.out.println((fixed ? "zmienna lokalna" : "pole") + ", Ala widzi " + ala.join());
    }
}
// pole, Ala widzi konto: Olek; zmienna lokalna, Ala widzi konto: Ala`) },
    15: { prompt: 'Nadaj 200 równoległym żądaniom numery zamówień. Sprawdź, że żaden się nie powtórzył i żadnego nie brakuje.', hint: 'AtomicInteger.incrementAndGet() i zbiór numerów po stronie klienta.', solution: imp(...S_IMP, AI, 'util.concurrent.ConcurrentSkipListSet', 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.TimeUnit') + SERWER + `static class OrderServlet extends HttpServlet {
    private final AtomicInteger last = new AtomicInteger();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        int number = last.incrementAndGet(); // wynik trzymam w zmiennej lokalnej
        response.getWriter().print(number); // drugie last.get() mogłoby dać cudzy numer
    }
}

` + main(`ConcurrentSkipListSet<Integer> numbers = new ConcurrentSkipListSet<>();
try (Server server = new Server().add("/zamow", new OrderServlet()).start();
     ExecutorService clients = Executors.newFixedThreadPool(16)) {
    for (int i = 0; i < 200; i++) clients.submit(() -> numbers.add(Integer.parseInt(server.get("/zamow"))));
    clients.shutdown();
    clients.awaitTermination(30, TimeUnit.SECONDS);
}
System.out.println(numbers.size() + " różnych numerów, od " + numbers.first() + " do " + numbers.last()); // 200 różnych numerów, od 1 do 200`) },
    16: { prompt: 'Jedna klasa obsługuje dwa sklepy: serwlet odpowiada swoją nazwą z rejestracji i zależnie od niej podaje walutę.', hint: 'getServletName() w init(), a wynik w polu ustawianym tylko raz.', solution: imp(...S_IMP) + SERWER + `static class ShopServlet extends HttpServlet {
    private String currency; // ustawiane raz, w init()

    @Override
    public void init() {
        currency = getServletName().equals("sklep-cz") ? "CZK" : "PLN";
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(getServletName() + ": ceny w " + currency);
    }
}

` + main(`try (Server server = new Server()) {
    Tomcat.addServlet(server.context, "sklep-pl", new ShopServlet());
    Tomcat.addServlet(server.context, "sklep-cz", new ShopServlet());
    server.context.addServletMappingDecoded("/pl", "sklep-pl"); // adres to nie nazwa
    server.context.addServletMappingDecoded("/cz", "sklep-cz");
    server.start();
    System.out.println(server.get("/pl")); // sklep-pl: ceny w PLN
    System.out.println(server.get("/cz")); // sklep-cz: ceny w CZK
    System.out.println(server.send("GET", "/sklep-pl").statusCode()); // 404
}`) },
    17: { prompt: 'Zarejestruj jeden serwlet pod adresami /x i /y. Sprawdź, czy licznik i init() są wspólne. W odpowiedzi podaj też użyty adres.', hint: 'Dwa mapowania tej samej nazwy to nadal jeden obiekt. getServletPath() podaje adres.', solution: imp(...S_IMP, AI) + SERWER + `static class SharedServlet extends HttpServlet {
    private final AtomicInteger visits = new AtomicInteger();

    @Override
    public void init() {
        System.out.println("init"); // tylko raz
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(request.getServletPath() + " odwiedziny " + visits.incrementAndGet());
    }
}

` + main(`try (Server server = new Server().add("/x", new SharedServlet())) {
    server.context.addServletMappingDecoded("/y", "/x"); // drugi adres, ta sama nazwa
    server.start();
    System.out.println(server.get("/x")); // /x odwiedziny 1
    System.out.println(server.get("/y")); // /y odwiedziny 2
}`) },
    18: { prompt: 'Zwróć stronę HTML z listą produktów. Nazwa „Buty <b>PRO</b> & sznurówki” ma być widoczna jako tekst, a nie zadziałać jako znaczniki.', hint: 'Zamień & na &amp;, < na &lt; i > na &gt;. Zacznij od &.', solution: imp(...S_IMP, LI) + SERWER + `static String escape(String text) {
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\\"", "&quot;");
}

` + serwlet('ListServlet', `response.setContentType("text/html;charset=UTF-8");
var out = response.getWriter();
out.println("<!DOCTYPE html><title>Sklep</title><ul>");
for (String name : List.of("Kalosze", "Buty <b>PRO</b> & sznurówki")) {
    out.println("<li>" + escape(name) + "</li>");
}
out.println("</ul>");`) + main(`try (Server server = new Server().add("/lista", new ListServlet()).start()) {
    System.out.print(server.get("/lista"));
}
// <li>Buty &lt;b&gt;PRO&lt;/b&gt; &amp; sznurówki</li>
// Bez zamiany ktoś mógłby wpisać w nazwę <script> i uruchomić go innym klientom.`) },
    19: { prompt: 'Zapytaj serwlet o dozwolone metody przez OPTIONS. Zrób to dla serwletu z samym doGet() i dla serwletu z doGet() oraz doPost().', hint: 'HttpServlet sam odpowiada na OPTIONS nagłówkiem Allow.', solution: imp(...S_IMP, 'util.Arrays') + SERWER + serwlet('ReadServlet', 'response.getWriter().print("odczyt");') + `static class EditServlet extends ReadServlet {
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        response.setStatus(HttpServletResponse.SC_CREATED);
    }
}

` + main(`try (Server server = new Server().add("/odczyt", new ReadServlet()).add("/edycja", new EditServlet()).start()) {
    for (String path : new String[]{"/odczyt", "/edycja"}) {
        String allow = server.send("OPTIONS", path).headers().firstValue("Allow").orElse("");
        System.out.println(path + ": " + Arrays.stream(allow.split(", *")).sorted().toList()
                + ", POST daje " + server.send("POST", path).statusCode());
    }
}
// /odczyt: [GET, HEAD, OPTIONS], POST daje 405
// /edycja: [GET, HEAD, OPTIONS, POST], POST daje 201`) },
    20: { prompt: 'Zarejestruj strony z mapy adres → treść jedną klasą serwletu. Strona główna ma wypisywać listę adresów.', hint: 'Treść podaj w konstruktorze. Mapowanie "" (pusty tekst) to dokładnie adres /.', solution: imp(...S_IMP, MAP, LHM) + SERWER + `static class TextServlet extends HttpServlet {
    private final String text;

    TextServlet(String text) {
        this.text = text;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/plain;charset=UTF-8");
        response.getWriter().print(text);
    }
}

` + main(`Map<String, String> pages = new LinkedHashMap<>();
pages.put("/buty", "Kalosze i trampki");
pages.put("/kontakt", "Lublin, ul. Żółta 1");
try (Server server = new Server().add("", new TextServlet("adresy: " + pages.keySet()))) {
    pages.forEach((path, text) -> server.add(path, new TextServlet(text)));
    server.start();
    System.out.println("/ -> " + server.get("/")); // adresy: [/buty, /kontakt]
    for (String path : pages.keySet()) System.out.println(path + " -> " + server.get(path));
    System.out.println("/inne -> " + server.send("GET", "/inne").statusCode()); // 404
}`) },
    21: { prompt: 'Napisz serwlet kalkulatora /dodaj?a=2&b=3. Brak liczby lub zły tekst ma dać kod 400 z wyjaśnieniem, a nie 500.', hint: 'getParameter() zwraca null, a parseInt(null) rzuca NumberFormatException.', solution: imp(...S_IMP) + SERWER + serwlet('AddServlet', `response.setContentType("text/plain;charset=UTF-8");
try {
    int a = Integer.parseInt(request.getParameter("a"));
    int b = Integer.parseInt(request.getParameter("b"));
    response.getWriter().print((long) a + b);
} catch (NumberFormatException e) { // także brak parametru
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print("podaj dwie liczby całkowite: a i b");
}`) + main(`try (Server server = new Server().add("/dodaj", new AddServlet()).start()) {
    for (String query : new String[]{"?a=2&b=3", "?a=2", "?a=2&b=trzy", "?a=2147483647&b=1", "?a=-5&b=5"}) {
        HttpResponse<String> response = server.send("GET", "/dodaj" + query);
        System.out.println(query + " -> " + response.statusCode() + " " + response.body());
    }
}
// 5, dwa razy 400, 2147483648 (dzięki long), 0`) },
    22: { prompt: 'Serwlet w init() przez 300 ms wczytuje cennik. Zmierz pierwsze i drugie żądanie, a potem przenieś koszt na start serwera.', hint: 'Wypisuj wynik porównania z 250 ms, a nie sam czas. Pomoże setLoadOnStartup(1).', solution: imp(...S_IMP) + SERWER + `static class PriceServlet extends HttpServlet {
    @Override
    public void init() {
        try {
            Thread.sleep(300); // udaje wczytywanie dużego pliku
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("cennik");
    }
}

static String speed(Server server) throws IOException, InterruptedException {
    long start = System.nanoTime();
    server.get("/ceny");
    return (System.nanoTime() - start) / 1_000_000 > 250 ? "wolno" : "szybko";
}

` + main(`for (boolean early : new boolean[]{false, true}) {
    try (Server server = new Server()) {
        Tomcat.addServlet(server.context, "ceny", new PriceServlet()).setLoadOnStartup(early ? 1 : -1);
        server.context.addServletMappingDecoded("/ceny", "ceny");
        server.start();
        System.out.println((early ? "init przy starcie" : "init przy żądaniu") + ": " + speed(server) + ", " + speed(server));
    }
}
// init przy żądaniu: wolno, szybko; init przy starcie: szybko, szybko`) },
    23: { prompt: 'Policz obiekty serwletu w trzech sytuacjach: 5 żądań pod jednym adresem, dwa adresy jednej nazwy i dwie nazwy jednej klasy.', hint: 'Zliczaj w konstruktorze statycznym AtomicInteger. Zeruj między próbami.', solution: imp(...S_IMP, AI) + SERWER + `static class CountedServlet extends HttpServlet {
    static final AtomicInteger OBJECTS = new AtomicInteger();

    CountedServlet() {
        OBJECTS.incrementAndGet();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) { }
}

` + main(`try (Server server = new Server().add("/a", new CountedServlet()).start()) {
    for (int i = 0; i < 5; i++) server.get("/a");
}
System.out.println("5 żądań: " + CountedServlet.OBJECTS.getAndSet(0)); // 1

try (Server server = new Server().add("/a", new CountedServlet())) {
    server.context.addServletMappingDecoded("/b", "/a");
    server.start();
    server.get("/a");
    server.get("/b");
}
System.out.println("dwa adresy, jedna nazwa: " + CountedServlet.OBJECTS.getAndSet(0)); // 1

try (Server server = new Server().add("/a", new CountedServlet()).add("/b", new CountedServlet()).start()) {
    server.get("/a");
    server.get("/b");
}
System.out.println("dwie nazwy: " + CountedServlet.OBJECTS.getAndSet(0)); // 2`) },
    24: { prompt: 'Napisz stronę zdrowia /health: 200 i „ok”, gdy wszystkie sprawdzenia przejdą, a 503 i nazwa problemu, gdy któreś zawiedzie.', hint: 'Mapa nazwa → BooleanSupplier. Wyjątek w sprawdzeniu też oznacza problem.', solution: imp(...S_IMP, MAP, LHM, LI, AL, 'util.concurrent.atomic.AtomicBoolean', 'util.function.BooleanSupplier') + SERWER + `static class HealthServlet extends HttpServlet {
    private final transient Map<String, BooleanSupplier> checks;

    HealthServlet(Map<String, BooleanSupplier> checks) {
        this.checks = checks;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        List<String> problems = new ArrayList<>();
        checks.forEach((name, check) -> {
            try {
                if (!check.getAsBoolean()) problems.add(name);
            } catch (RuntimeException e) {
                problems.add(name); // szczegóły zapisz w dzienniku, nie w odpowiedzi
            }
        });
        if (!problems.isEmpty()) response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
        response.getWriter().print(problems.isEmpty() ? "ok" : "problem: " + problems);
    }
}

` + main(`AtomicBoolean database = new AtomicBoolean(true);
Map<String, BooleanSupplier> checks = new LinkedHashMap<>();
checks.put("baza", database::get);
checks.put("dysk", () -> true);
try (Server server = new Server().add("/health", new HealthServlet(checks)).start()) {
    HttpResponse<String> good = server.send("GET", "/health");
    System.out.println(good.statusCode() + " " + good.body()); // 200 ok
    database.set(false);
    HttpResponse<String> bad = server.send("GET", "/health");
    System.out.println(bad.statusCode() + " " + bad.body()); // 503 problem: [baza]
}`) },
    25: { prompt: 'Pokaż, że dwa jednoczesne żądania obsługują różne wątki, ale ten sam obiekt serwletu. Wypisz też początek nazwy wątku.', hint: 'CyclicBarrier(2) w doGet() wymusi, że oba żądania spotkają się w środku.', solution: imp(...S_IMP, 'util.Set', 'util.concurrent.BrokenBarrierException', 'util.concurrent.ConcurrentHashMap', 'util.concurrent.CyclicBarrier') + SERWER + `static class MeetingServlet extends HttpServlet {
    final Set<String> threads = ConcurrentHashMap.newKeySet();
    final Set<Integer> objects = ConcurrentHashMap.newKeySet();
    private final transient CyclicBarrier together = new CyclicBarrier(2);

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            together.await(); // czeka na drugie żądanie
        } catch (InterruptedException | BrokenBarrierException e) {
            throw new IOException(e);
        }
        threads.add(Thread.currentThread().getName());
        objects.add(System.identityHashCode(this));
    }
}

` + main(`MeetingServlet servlet = new MeetingServlet();
try (Server server = new Server().add("/spotkanie", servlet).start()) {
    Thread other = Thread.startVirtualThread(() -> {
        try {
            server.get("/spotkanie");
        } catch (IOException | InterruptedException e) {
            System.out.println("nie udało się");
        }
    });
    server.get("/spotkanie");
    other.join();
}
System.out.println("wątków: " + servlet.threads.size() + ", obiektów: " + servlet.objects.size()); // wątków: 2, obiektów: 1
System.out.println(servlet.threads.stream().allMatch(name -> name.startsWith("http-nio"))); // true: to pula Tomcata`) },
    26: { prompt: 'Wyjątek w serwlecie zawiera hasło do bazy. Pokaż, że klient zobaczy je w odpowiedzi 500, i napraw to.', hint: 'Złap wyjątek, szczegóły zapisz do dziennika z numerem, a klientowi podaj tylko numer.', solution: imp(...S_IMP, AI) + SERWER + `static void readDatabase() {
    throw new IllegalStateException("brak połączenia: user=admin haslo=kot123");
}

` + serwlet('LeakyServlet', 'readDatabase();') + `static class SafeServlet extends HttpServlet {
    private final AtomicInteger lastError = new AtomicInteger(100);

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            readDatabase();
        } catch (RuntimeException e) {
            int number = lastError.incrementAndGet();
            System.out.println("  dziennik " + number + ": " + e.getMessage().replaceAll("haslo=\\\\S+", "haslo=***"));
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.setContentType("text/plain;charset=UTF-8");
            response.getWriter().print("Coś poszło nie tak. Numer zgłoszenia: " + number);
        }
    }
}

` + main(`try (Server server = new Server().add("/zly", new LeakyServlet()).add("/dobry", new SafeServlet()).start()) {
    HttpResponse<String> leaky = server.send("GET", "/zly");
    System.out.println(leaky.statusCode() + ", hasło w odpowiedzi: " + leaky.body().contains("kot123")); // 500, true
    HttpResponse<String> safe = server.send("GET", "/dobry");
    System.out.println(safe.statusCode() + ", " + safe.body()); // 500, Coś poszło nie tak. Numer zgłoszenia: 101
}`) },
    27: { prompt: 'Serwlet zleca zadania w tle własnej puli wątków. Utwórz ją w init(), a w destroy() dokończ zadania i zamknij.', hint: 'ExecutorService.close() czeka na zlecone zadania. Bez zamknięcia program nie skończy działania.', solution: imp(...S_IMP, AI, 'util.concurrent.ExecutorService', 'util.concurrent.Executors') + SERWER + `static class MailServlet extends HttpServlet {
    final AtomicInteger sent = new AtomicInteger();
    private transient ExecutorService workers;

    @Override
    public void init() {
        workers = Executors.newFixedThreadPool(2);
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String user = request.getParameter("user"); // odczyt teraz, bo request zaraz przestanie być ważny
        workers.submit(() -> send(user));
        response.setStatus(HttpServletResponse.SC_ACCEPTED);
        response.getWriter().print("przyjeto");
    }

    private void send(String user) {
        try {
            Thread.sleep(100); // udaje wysyłanie listu do user
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        if (user != null) sent.incrementAndGet();
    }

    @Override
    public void destroy() {
        workers.close(); // czeka na zlecone listy
        System.out.println("destroy: wysłano " + sent);
    }
}

` + main(`MailServlet servlet = new MailServlet();
try (Server server = new Server().add("/wyslij", servlet).start()) {
    for (String user : new String[]{"ala", "olek", "ewa", "jan", "iza"}) {
        System.out.println(user + ": " + server.send("GET", "/wyslij?user=" + user).statusCode()); // 202
    }
} // destroy: wysłano 5`) },
    28: { prompt: 'Ogranicz Tomcata do 2 wątków i wyślij 6 wolnych żądań naraz. Zmierz, ile z nich naprawdę działało jednocześnie.', hint: 'getConnector().setProperty("maxThreads", "2"). Licz wejścia i wyjścia z doGet().', solution: imp(...S_IMP, AI, 'util.concurrent.ExecutorService', 'util.concurrent.Executors') + SERWER + `static class SlowServlet extends HttpServlet {
    final AtomicInteger now = new AtomicInteger(), most = new AtomicInteger(), done = new AtomicInteger();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        int inside = now.incrementAndGet();
        most.accumulateAndGet(inside, Math::max);
        try {
            Thread.sleep(150);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        now.decrementAndGet();
        done.incrementAndGet();
    }
}

` + main(`SlowServlet servlet = new SlowServlet();
try (Server server = new Server().add("/wolno", servlet)) {
    server.tomcat.getConnector().setProperty("maxThreads", "2"); // domyślnie 200
    server.start();
    try (ExecutorService clients = Executors.newFixedThreadPool(6)) {
        for (int i = 0; i < 6; i++) clients.submit(() -> server.get("/wolno"));
    }
}
System.out.println("obsłużono: " + servlet.done + ", najwyżej naraz: " + servlet.most); // obsłużono: 6, najwyżej naraz: 2
// Reszta czekała w kolejce. Dlatego jeden wolny serwlet potrafi zatrzymać całą stronę.`) },
    29: { prompt: 'Zliczaj odwiedziny osobno dla każdej strony: /odwiedz?strona=buty. Brak parametru to 400. Pod /raport pokaż wszystkie liczby.', hint: 'ConcurrentHashMap.merge(strona, 1, Integer::sum). Jeden licznik podaj obu serwletom.', solution: imp(...S_IMP, MAP, 'util.TreeMap', 'util.concurrent.ConcurrentHashMap') + SERWER + `static class VisitServlet extends HttpServlet {
    private final Map<String, Integer> visits;

    VisitServlet(Map<String, Integer> visits) {
        this.visits = visits;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String page = request.getParameter("strona");
        if (page == null || !page.matches("[a-z]{1,20}")) { // obcy tekst nie zapcha mapy
            response.sendError(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }
        response.getWriter().print(visits.merge(page, 1, Integer::sum));
    }
}

static class ReportServlet extends HttpServlet {
    private final Map<String, Integer> visits;

    ReportServlet(Map<String, Integer> visits) {
        this.visits = visits;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(new TreeMap<>(visits)); // kopia w kolejności alfabetycznej
    }
}

` + main(`Map<String, Integer> visits = new ConcurrentHashMap<>();
try (Server server = new Server().add("/odwiedz", new VisitServlet(visits)).add("/raport", new ReportServlet(visits)).start()) {
    for (String page : new String[]{"buty", "kontakt", "buty", "buty"}) server.get("/odwiedz?strona=" + page);
    System.out.println(server.get("/raport")); // {buty=3, kontakt=1}
    System.out.println(server.send("GET", "/odwiedz").statusCode()); // 400
}`) },
    30: { prompt: 'Zrób serwlet z pomiarami: liczba żądań, liczba błędów i czas działania od init(). Zegar podaj z zewnątrz. W destroy() wypisz podsumowanie.', hint: 'Nadpisz service(), zmierz całość i wywołaj super.service(). LongSupplier zamiast System.nanoTime().', solution: imp(...S_IMP, SE, AI, 'util.concurrent.atomic.AtomicLong', 'util.function.LongSupplier') + SERWER + `abstract static class MeasuredServlet extends HttpServlet {
    private final AtomicInteger requests = new AtomicInteger(), errors = new AtomicInteger();
    private final transient LongSupplier clock;
    private long started;

    MeasuredServlet(LongSupplier clock) {
        this.clock = clock;
    }

    @Override
    public void init() {
        started = clock.getAsLong();
    }

    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        requests.incrementAndGet();
        try {
            super.service(request, response); // rozdzieli do doGet, doPost...
        } finally {
            if (response.getStatus() >= 400) errors.incrementAndGet();
        }
    }

    @Override
    public void destroy() {
        System.out.println(getServletName() + ": żądań " + requests + ", błędów " + errors
                + ", działał " + (clock.getAsLong() - started) + " ms");
    }
}

static class ShoesServlet extends MeasuredServlet {
    ShoesServlet(LongSupplier clock) {
        super(clock);
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if ("7".equals(request.getParameter("id"))) response.getWriter().print("kalosze");
        else response.setStatus(HttpServletResponse.SC_NOT_FOUND);
    }
}

` + main(`AtomicLong now = new AtomicLong(1000);
try (Server server = new Server().add("/buty", new ShoesServlet(now::get)).start()) {
    System.out.println(server.get("/buty?id=7")); // kalosze
    System.out.println(server.send("GET", "/buty?id=8").statusCode()); // 404
    System.out.println(server.send("POST", "/buty").statusCode()); // 405
    now.addAndGet(5000);
} // /buty: żądań 3, błędów 2, działał 5000 ms`) },
  },
  quiz: {
    1: Q('B', 'Czym jest serwlet?', ['Programem z własnym main()', 'Klasą, która obsługuje żądania HTTP w kontenerze', 'Plikiem HTML na serwerze', 'Przeglądarką uruchamianą po stronie serwera'], 'Dostaje obiekty request i response. Portem i połączeniami zajmuje się kontener.'),
    2: Q('B', 'Z jakiego pakietu importujesz HttpServlet w Tomcacie 10?', ['java.servlet.http', 'jakarta.servlet.http', 'javax.servlet.http', 'org.apache.tomcat.servlet.http, razem z serwerem'], 'Pakiet javax.servlet był do Tomcata 9. Nazwa zmieniła się razem z Jakarta EE 9.'),
    3: Q('B', 'Co robi kontener serwletów?', ['Pisze za Ciebie doGet()', 'Otwiera port, czyta HTTP i wywołuje serwlety', 'Przechowuje dane w tabelach', 'Zamienia kod Javy na strony HTML w przeglądarce'], 'Np. Tomcat albo Jetty. Pilnuje też wątków i cyklu życia serwletu.'),
    4: Q('D', 'Jakie są etapy życia serwletu?', ['start, run, stop', 'open, read, close', 'doGet, doPost, doPut', 'init, obsługa żądań, destroy'], 'Pierwszy i ostatni etap działają raz, a środkowy przy każdym żądaniu.'),
    5: Q('B', 'Ile razy działa init() jednego serwletu?', ['Przy każdym żądaniu', 'Raz', 'Raz na użytkownika', 'Raz na każdy wątek, który obsługuje żądania'], 'Dlatego to dobre miejsce na wczytanie cennika czy ustawień.'),
    6: Q('C', 'Czemu zwykle nie nadpisuje się service()?', ['Jest prywatna', 'Działa tylko raz', 'Sama rozdziela żądania do doGet(), doPost() itd.', 'Wywołuje ją przeglądarka, a nie kontener serwletów'], 'Po nadpisaniu bez super.service() Twoje doGet() przestałoby działać.'),
    7: Q('C', 'Ile obiektów serwletu tworzy kontener dla jednej nazwy?', ['Jeden na żądanie', 'Jeden na użytkownika', 'Jeden', 'Tyle, ile procesor ma rdzeni'], 'Ten sam obiekt obsługuje wszystkich, więc jego pola są wspólne.'),
    8: Q('D', 'Czemu pole serwletu bywa niebezpieczne?', ['Pola są w nim zabronione', 'Znika po każdym żądaniu', 'Tomcat zapisuje je na dysku', 'Zmienia je wiele wątków naraz'], 'Dane jednego użytkownika może zobaczyć inny. Użyj zmiennej lokalnej.'),
    9: Q('D', 'Serwlet ma tylko doGet(). Co odpowie na POST?', ['200 z pustą treścią', '404', 'Wywoła doGet()', '405 Method Not Allowed'], 'Tak działa domyślne doPost() z HttpServlet. Adres istnieje, ale nie dla tej metody.'),
    10: Q('A', 'doGet() rzuca IllegalStateException. Co dostanie klient?', ['Kod 500', 'Kod 404', 'Brak odpowiedzi', 'Kod 200 i komunikat wyjątku w treści odpowiedzi'], 'Serwer działa dalej. Tomcat domyślnie dołącza do strony błędu ślad wyjątku.'),
    11: Q('C', 'Czemu nie uruchomisz serwletu przez „java HelloServlet”?', ['Bo jest w pakiecie', 'Bo ma za dużo metod', 'Bo nie ma main() i nie umie otworzyć portu', 'Bo najpierw trzeba go zamienić na plik HTML'], 'Potrzebny jest kontener, np. Tomcat uruchomiony w Twoim main().'),
    12: Q('D', 'Który program jest kontenerem serwletów?', ['PostgreSQL', 'Maven', 'Firefox', 'Tomcat'], 'Inne to Jetty i Undertow. Kod serwletu jest dla nich taki sam.'),
    13: Q('C', 'Serwlet z importem javax.servlet w Tomcacie 10. Co się stanie?', ['Działa bez zmian', 'Działa, ale wolniej', 'Nie zadziała, to inne typy', 'Tomcat zamieni importy przy pierwszym żądaniu'], 'Trzeba zmienić importy na jakarta i przebudować program razem z bibliotekami.'),
    14: Q('A', 'Po czym zwykle dziedziczy Twój serwlet?', ['HttpServlet', 'HttpClient', 'Tomcat', 'HttpServletRequest, bo z niego czyta dane'], 'Klasa daje gotowe service(), OPTIONS, HEAD i odpowiedź 405.'),
    15: Q('B', 'Co pasuje do init()?', ['Odczyt parametru z adresu', 'Wczytanie cennika z pliku', 'Wysłanie odpowiedzi', 'Sprawdzenie hasła użytkownika, który właśnie pyta'], 'W init() nie ma jeszcze żadnego żądania ani użytkownika.'),
    16: Q('B', 'Kto wywołuje doGet()?', ['Ty w main()', 'Kontener, przez service()', 'Przeglądarka bezpośrednio', 'Garbage Collector po zakończeniu poprzedniego żądania'], 'Przeglądarka wysyła tekst HTTP, a kontener zamienia go na wywołanie metody.'),
    17: Q('A', 'Co pasuje do destroy()?', ['Zamknięcie własnej puli wątków', 'Usunięcie konta klienta', 'Wysłanie ostatniej odpowiedzi', 'Zapis jedynej kopii ważnych danych z całego dnia'], 'Przy nagłym wyłączeniu destroy() się nie wykona, więc danych nie zostawiaj na koniec.'),
    18: Q('C', 'Która para jest dobra?', ['Odczyt listy: doPost', 'Zapis zamówienia: doGet', 'Zapis zamówienia: doPost', 'Usunięcie produktu: doHead, bo nie zwraca treści'], 'GET ma tylko czytać. Przeglądarka lub robot może wysłać go ponownie bez pytania.'),
    19: Q('C', 'Jeden obiekt serwletu, sto żądań naraz. Co to oznacza?', ['Czekają w kolejce do obiektu', 'Powstanie sto kopii', 'Sto wątków jest w tym samym doGet()', 'Dziewięćdziesiąt dziewięć żądań dostanie kod 503'], 'Kontener nie blokuje serwletu. O bezpieczeństwo pól dbasz sam.'),
    20: Q('C', 'Które pole serwletu jest bezpieczne?', ['String currentUser', 'int counter ze zwykłym ++', 'Map.of(…) ustawiane tylko w init()', 'ArrayList, do której dopisuje każde żądanie'], 'Dane, których nikt nie zmienia, może czytać wiele wątków.'),
    21: Q('A', 'Co znaczy „osadzony” Tomcat?', ['Uruchamiasz go z własnego programu', 'Jest wbudowany w Windows', 'Działa w przeglądarce', 'Zapisuje strony wewnątrz bazy danych aplikacji'], 'To zwykła biblioteka i new Tomcat(). Tak robi też Spring Boot.'),
    22: Q('D', 'Co daje tomcat.setPort(0)?', ['Wyłącza sieć', 'Zawsze port 8080', 'Port 80', 'Dowolny wolny port'], 'Dobre w testach. Wybrany numer poda getConnector().getLocalPort() po starcie.'),
    23: Q('D', 'Co odpowie GET /a?', ['żółw', 'Kod 500', 'zolw', 'Zepsute litery'], 'Bez charset=UTF-8 Tomcat używa ISO-8859-1, które nie ma „ż” ani „ł”.', G('response.getWriter().print("żółw");'), { z: ['GET /a'], co: 'zawiera:?' }),
    24: Q('B', 'Co odpowie GET /a?', ['Zepsute litery', 'żółw', 'zolw', 'Kod 415'], 'Kodowanie ustawiono przed getWriter(), więc litery są dobre.', G('response.setContentType("text/plain;charset=UTF-8");\nresponse.getWriter().print("żółw");'), { z: ['GET /a'] }),
    25: Q('C', 'Jaki kod dostanie GET /a?', ['204', '404', '200', '500'], 'Gdy nie ustawisz kodu, odpowiedź jest udana, nawet z pustą treścią.', G('// nic'), { z: ['GET /a'], co: 'kod' }),
    26: Q('C', 'Klient wysyła po kolei trzy GET /a. Co dostanie?', ['1, 1, 1', '0, 1, 2', '1, 2, 3', '3, 3, 3'], 'Obiekt jest jeden, więc pole pamięta poprzednie żądania.', '// adres: /a\nclass CounterServlet extends HttpServlet {\n    private int counter;\n\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        counter++;\n        response.getWriter().print(counter);\n    }\n}', { z: ['GET /a', 'GET /a', 'GET /a'], co: 'ciala' }),
    27: Q('A', 'Klient wysyła po kolei trzy GET /a. Co dostanie?', ['1, 1, 1', '1, 2, 3', '0, 0, 0', '3, 3, 3'], 'Zmienna lokalna powstaje od nowa w każdym wywołaniu.', G('int counter = 0;\ncounter++;\nresponse.getWriter().print(counter);'), { z: ['GET /a', 'GET /a', 'GET /a'], co: 'ciala' }),
    28: Q('B', 'Klient wysyła dwa razy GET /a i serwer się zamyka. Co pokaże konsola serwera?', ['init, get, init, get, destroy', 'init, get, get, destroy', 'get, get, destroy', 'init, get, destroy, get'], 'Początek i koniec są po jednym razie, a obsługa przy każdym żądaniu.', '// adres: /a\nclass LifeServlet extends HttpServlet {\n    @Override\n    public void init() {\n        System.out.println("init");\n    }\n\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) {\n        System.out.println("get");\n    }\n\n    @Override\n    public void destroy() {\n        System.out.println("destroy");\n    }\n}', { z: ['GET /a', 'GET /a'], co: 'konsola' }),
    29: Q('B', 'Jaki kod dostanie POST /a?', ['200', '405', '404', '500'], 'Jest tylko doGet(), a domyślne doPost() odmawia.', G('response.getWriter().print("ok");'), { z: ['POST /a'], co: 'kod' }),
    30: Q('C', 'Jaki kod dostanie GET /a?', ['200', '400', '500', '404'], 'Parametru brak, więc name to null, a length() rzuca NullPointerException.', G('String name = request.getParameter("name");\nresponse.getWriter().print(name.length());'), { z: ['GET /a'], co: 'kod' }),
    31: Q('D', 'Co odpowie GET /a?name=Ala?', ['name', 'null', 'name=Ala', 'Ala'], 'getParameter() podaje wartość pola z części adresu po znaku zapytania.', G('response.getWriter().print(request.getParameter("name"));'), { z: ['GET /a?name=Ala'] }),
    32: Q('C', 'Co odpowie GET /a?', ['Pusty tekst', 'Kod 400', 'null', 'name'], 'Brak parametru to null, a print() zamienia go na napis „null”.', G('response.getWriter().print(request.getParameter("name"));'), { z: ['GET /a'] }),
    33: Q('A', 'Jaki kod dostanie HEAD /a?', ['200', '405', '404', '204'], 'HEAD korzysta z doGet(), ale klient dostaje same nagłówki.', G('response.getWriter().print("strona");'), { z: ['HEAD /a'], co: 'kod' }),
    34: Q('B', 'Co odpowie GET /a?', ['Tylko „b”', 'ab', 'a', 'Kod 500'], 'Każde print() dopisuje kolejny fragment tej samej odpowiedzi.', G('response.getWriter().print("a");\nresponse.getWriter().print("b");'), { z: ['GET /a'] }),
    35: Q('D', 'Jaki kod dostanie GET /a?', ['200', '404', '405', '500'], 'Zapomniano super.init(config), więc getServletName() nie ma skąd wziąć nazwy i rzuca wyjątek.', '// adres: /a\nclass NameServlet extends HttpServlet {\n    @Override\n    public void init(ServletConfig config) {\n        System.out.println("start");\n    }\n\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print(getServletName());\n    }\n}', { z: ['GET /a'], co: 'kod' }),
    36: Q('C', 'Nadpisujesz init(ServletConfig config). O czym pamiętać?', ['O return', 'O System.exit(0)', 'O super.init(config)', 'O wywołaniu destroy() na samym początku metody'], 'Najprościej nadpisać init() bez parametru. Wtedy nie ma o czym zapomnieć.'),
    37: Q('D', 'Co odpowie GET /a?', ['get', 'Kod 405', 'getget', 'service'], 'Nadpisane service() nie przekazuje dalej, więc doGet() się nie wykona.', '// adres: /a\nclass PageServlet extends HttpServlet {\n    @Override\n    protected void service(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print("service");\n    }\n\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print("get");\n    }\n}', { z: ['GET /a'] }),
    38: Q('D', 'Jaki kod dostanie GET /b, gdy zamapowano tylko /a?', ['200', '405', '500', '404'], 'Kontener nie znalazł serwletu dla adresu. Twój kod w ogóle nie działał.', G('response.getWriter().print("a");'), { z: ['GET /b'], co: 'kod' }),
    39: Q('B', 'Jaki kod dostanie GET /a?', ['200', '201', '204', '500'], 'setStatus() ustawia kod, a treść wysyła się zwyczajnie.', G('response.setStatus(HttpServletResponse.SC_CREATED);\nresponse.getWriter().print("zapisano");'), { z: ['GET /a'], co: 'kod' }),
    40: Q('B', 'Jaki kod dostanie GET /a?', ['200', '404', '405', '500'], 'sendError() kończy odpowiedź błędem i pokazuje stronę błędu serwera.', G('response.sendError(HttpServletResponse.SC_NOT_FOUND);'), { z: ['GET /a'], co: 'kod' }),
    41: Q('B', 'Kiedy domyślnie działa init()?', ['Przy kompilacji', 'Przed pierwszym żądaniem do serwletu', 'Co minutę', 'Po zakończeniu pierwszego żądania do serwletu'], 'Pierwszy klient czeka wtedy dłużej. setLoadOnStartup(1) przenosi to na start serwera.'),
    42: Q('A', 'Pierwszy klient po uruchomieniu czeka 5 sekund, następni 50 ms. Co zrobić?', ['setLoadOnStartup(1)', 'Więcej wątków', 'Usunąć destroy()', 'Poprosić pierwszego klienta, żeby spróbował później'], 'init() wykona się przy starcie, zanim przyjdą ludzie.'),
    43: Q('B', 'init() rzuca ServletException, bo nie ma pliku z cennikiem. Co z żądaniem?', ['Dostanie 200', 'Dostanie błąd, doGet() się nie wykona', 'Serwer się wyłączy', 'doGet() zadziała, ale z pustym cennikiem w polu'], 'Lepszy jasny błąd na starcie niż sklep z pustymi cenami.'),
    44: Q('C', 'Kontener dostaje żądanie. Jaka jest kolejność?', ['doGet, odczyt HTTP, wybór serwletu', 'Wybór serwletu, odczyt HTTP, doGet', 'Odczyt HTTP, wybór serwletu, doGet', 'doGet, wybór serwletu, wysłanie bajtów, odczyt HTTP'], 'Adres jest w treści żądania, więc najpierw trzeba je przeczytać.'),
    45: Q('C', 'Na czym opiera się Spring MVC?', ['Na własnym protokole', 'Na JSP', 'Na jednym serwlecie DispatcherServlet', 'Na osobnym programie, który działa obok Tomcata'], 'Przyjmuje żądania i przekazuje je do Twoich kontrolerów.'),
    46: Q('A', 'W śladzie błędu widzisz wątek http-nio-8080-exec-7. Co to?', ['Wątek Tomcata obsługujący żądanie', 'Siódmy użytkownik', 'Błąd portu 8080', 'Siódma kopia Twojej aplikacji na tym komputerze'], 'Numer to kolejny wątek z puli. Ta sama osoba może trafiać na różne wątki.'),
    47: Q('C', 'Ala prosi o swoje konto, a widzi konto Olka. Gdzie szukać?', ['W przeglądarce Ali', 'W nazwie serwletu', 'W polach serwletu z danymi użytkownika', 'W liczbie rdzeni procesora na serwerze z aplikacją'], 'Drugie żądanie nadpisało pole, zanim pierwsze skończyło.'),
    48: Q('B', 'Czemu błąd z polem serwletu trudno znaleźć na swoim komputerze?', ['IDE go ukrywa', 'Testujesz sam, po jednym żądaniu', 'Windows nie ma wątków', 'Kompilator naprawia go w czasie pracy z IDE'], 'Potrzebne są dwa żądania w tej samej chwili. Na produkcji to codzienność.'),
    49: Q('B', 'Licznik żądań w serwlecie. Jaki typ pola?', ['int', 'AtomicInteger', 'String', 'Integer z volatile, zwiększany przez ++'], 'incrementAndGet() to jeden niepodzielny krok. volatile nie chroni przed zgubieniem ++.'),
    50: Q('A', 'Czy dopisać synchronized do doGet()?', ['Nie, żądania czekałyby w kolejce', 'Tak, zawsze', 'Tak, przyspieszy serwlet', 'Tak, bo bez tego kontener odmówi startu'], 'Lepiej nie mieć wspólnych zmiennych pól. Wtedy blokada jest zbędna.'),
    51: Q('D', 'Chcesz zapamiętać koszyk użytkownika między żądaniami. Gdzie?', ['W polu serwletu', 'W zmiennej lokalnej', 'W nazwie wątku', 'W sesji albo w bazie'], 'Pole jest wspólne dla wszystkich, a zmienna lokalna znika po żądaniu.'),
    52: Q('B', 'W doGet() uruchamiasz nowy wątek, który za minutę użyje request. Co jest źle?', ['Wątki są zabronione', 'request może już należeć do innego żądania', 'Minuta to za krótko', 'Nowy wątek nie zna klasy HttpServletRequest'], 'Kontener używa tych obiektów ponownie. Odczytaj dane wcześniej i przekaż je same.'),
    53: Q('C', 'Serwlet uruchamia własną pulę wątków i nigdy jej nie zamyka. Skutek?', ['Szybsze odpowiedzi', 'Żaden', 'Program może nie zakończyć działania', 'Tomcat przejmie tę pulę i zamknie ją sam'], 'Zwykłe wątki puli trzymają program przy życiu. Zamknij ją w destroy().'),
    54: Q('A', 'Doszło 201 wolnych żądań, a Tomcat ma domyślne 200 wątków. Co z ostatnim?', ['Czeka na wolny wątek', 'Dostaje 404', 'Dostaje pustą stronę', 'Tomcat natychmiast wyłącza najstarsze żądanie'], 'Gdy długo nic się nie zwolni, klient zobaczy przekroczony czas.'),
    55: Q('A', 'Serwlet pyta wolny serwis bez limitu czasu. Czym to grozi?', ['Zajmie wszystkie wątki i stanie cała strona', 'Tylko ten serwlet zwolni', 'Serwlet zostanie usunięty', 'Kontener utworzy nieskończenie wiele obiektów serwletu'], 'Ustaw limit w kliencie HTTP. Inaczej padną także szybkie strony.'),
    56: Q('B', 'Klient dostał stronę 500 z pełnym śladem wyjątku. Co zmienić?', ['Nic, przyda się klientowi', 'Pokazać ogólny komunikat, a szczegóły zapisać w dzienniku', 'Zwracać 200', 'Wysyłać ślad pocztą do każdego, kto o niego poprosi'], 'Ślad zdradza nazwy klas, wersje, a czasem dane z komunikatu.'),
    57: Q('B', 'Czemu zwracać 400, gdy brakuje parametru, a nie dopuścić do 500?', ['400 jest krótsze', '400 mówi, że błąd jest w żądaniu', '500 nie istnieje w HTTP', '400 sprawia, że przeglądarka sama uzupełni parametr'], 'Klient wie, że ma poprawić dane. A Ty nie szukasz awarii serwera.'),
    58: Q('C', 'Co odpowie GET /a?', ['Brak imienia Ala', 'Ala', 'Brak imienia', 'Kod 500'], 'Bez return kod poszedłby dalej. Tu metoda kończy się po pierwszym komunikacie.', G('String name = request.getParameter("name");\nif (name == null) {\n    response.getWriter().print("Brak imienia");\n    return;\n}\nresponse.getWriter().print(name);'), { z: ['GET /a'] }),
    59: Q('C', 'Czego nie robi kontener?', ['Nie czyta HTTP', 'Nie wybiera serwletu', 'Nie sprawdza, czy cena w zamówieniu ma sens', 'Nie przydziela wątku do obsługi żądania'], 'Reguły Twojego sklepu są w Twoim kodzie.'),
    60: Q('C', 'Która zaleta wynika ze wspólnego API serwletów?', ['Strony są ładniejsze', 'Nie trzeba testów', 'Ten sam serwlet działa w Tomcacie i Jetty', 'Kod serwletu uruchomi się też w przeglądarce'], 'Piszesz według umowy jakarta.servlet, a kontener ją realizuje.'),
    61: Q('B', 'Co odpowie GET /a?', ['/a?x=1', '/a', 'a', 'http://localhost/a'], 'getServletPath() podaje dopasowany adres serwletu, bez domeny i parametrów.', G('response.getWriter().print(request.getServletPath());'), { z: ['GET /a'] }),
    62: Q('B', 'Co odpowie GET /a?', ['get', 'GET', 'doGet', 'HTTP'], 'getMethod() podaje nazwę metody HTTP wielkimi literami.', G('response.getWriter().print(request.getMethod());'), { z: ['GET /a'] }),
    63: Q('C', 'Serwlet zarejestrowano pod /a i /b. Klient pyta GET /a, potem GET /b. Co dostanie?', ['1, 1', '0, 1', '1, 2', '2, 2'], 'Dwa adresy prowadzą do jednego obiektu, więc licznik jest wspólny.', '// adresy: /a i /b\nclass CounterServlet extends HttpServlet {\n    private int counter;\n\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print(++counter);\n    }\n}', { z: ['GET /a', 'GET /b'], co: 'ciala', map: { '/a': 'CounterServlet', '/b': 'CounterServlet' } }),
    64: Q('A', 'Co odpowie GET /a?', ['Buty', 'Kod 500', 'null', 'init'], 'init() ustawił pole przed pierwszym doGet().', '// adres: /a\nclass ShopServlet extends HttpServlet {\n    private String product;\n\n    @Override\n    public void init() {\n        product = "Buty";\n    }\n\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print(product);\n    }\n}', { z: ['GET /a'] }),
    65: Q('C', 'Jaki kod dostanie GET /a?', ['200', '404', '500', '400'], 'Nieobsłużony wyjątek z doGet() kontener zamienia na błąd serwera.', G('int[] prices = {10, 20};\nresponse.getWriter().print(prices[2]);'), { z: ['GET /a'], co: 'kod' }),
    66: Q('A', 'Po błędzie 500 w jednym żądaniu przychodzi następne. Co z nim?', ['Zostanie obsłużone normalnie', 'Dostanie 500 od razu', 'Serwer trzeba uruchomić ponownie', 'Zaczeka, aż ktoś naprawi kod i zrobi restart'], 'Wyjątek kończy jedno żądanie. Obiekt serwletu i serwer działają dalej.'),
    67: Q('C', 'Co odpowie serwlet, który ma pustą klasę bez doGet(), na GET?', ['200', '404', '405', '500'], 'Domyślne doGet() z HttpServlet mówi „tej metody nie obsługuję”.', '// adres: /a\nclass EmptyServlet extends HttpServlet {\n}', { z: ['GET /a'], co: 'kod' }),
    68: Q('A', 'Zmieniłeś nazwę metody na doget() i dostajesz 405. Czemu?', ['To nowa metoda, a nie nadpisane doGet()', 'Małe litery są wolniejsze', 'Trzeba dodać doget do pliku HTML', 'Przeglądarka wysyła nazwę metody wielkimi literami'], '@Override pokazałoby błąd już przy kompilacji.'),
    69: Q('D', 'Przeglądarka pokazuje znaczniki <h1> zamiast nagłówka. Co poprawić?', ['Dodać doPost()', 'Zmienić port', 'Użyć AtomicInteger', 'Ustawić Content-Type na text/html'], 'Typ text/plain znaczy „pokaż dosłownie”.'),
    70: Q('B', 'Do strony HTML wstawiasz nazwę podaną przez klienta. Co z <script> w nazwie?', ['Nic, to zwykły tekst', 'Uruchomi się u innych, jeśli nie zamienisz znaków', 'Serwer uruchomi go w Javie', 'Kontener zawsze usuwa znaczniki z odpowiedzi'], 'Ta dziura to XSS. Zamień < na &lt; albo użyj szablonów, które robią to same.'),
    71: Q('D', 'getWriter() wywołano przed setContentType(). Co z kodowaniem?', ['Zadziała tak samo', 'Rzuci wyjątek', 'Serwer zapyta klienta', 'Zostanie poprzednie, więc polskie litery się zepsują'], 'Kodowanie jest wybierane w chwili pobrania writera.'),
    72: Q('B', 'Ile razy zapisać charset dla odpowiedzi z polskimi literami?', ['Przy każdym print()', 'Raz, przed getWriter()', 'Raz, po ostatnim print()', 'Wcale, bo Java używa UTF-8 w całym programie'], 'UTF-8 w plikach .java to co innego niż kodowanie odpowiedzi.'),
    73: Q('D', 'Jak najszybciej sprawdzić serwlet bez przeglądarki?', ['Przeczytać kod trzy razy', 'Wywołać doGet(null, null)', 'Zrobić zrzut ekranu', 'curl -i http://localhost:8080/a'], 'Opcja -i pokaże też kod i nagłówki.'),
    74: Q('D', 'Port 8080 jest zajęty. Kto go zwykle zajmuje?', ['Kompilator', 'Twój serwlet', 'Plik HTML', 'Poprzednie uruchomienie programu'], 'Zatrzymaj je w IDE. W testach ustaw port 0.'),
    75: Q('D', 'Test w main() kończy pracę, ale program działa dalej. Czego brakuje?', ['doPost()', 'setContentType()', 'Drugiego serwletu', 'tomcat.stop() i tomcat.destroy()'], 'Tomcat ma własne wątki. Zatrzymaj go w finally, żeby działało też po błędzie.'),
    76: Q('A', 'Co stanie się bez context.addServletMappingDecoded()?', ['Serwlet nie ma adresu, więc 404', 'Dostanie adres / sam', 'Tomcat nie wystartuje', 'Adresem będzie nazwa klasy zapisana małymi literami'], 'addServlet() podaje nazwę i obiekt. Adres to osobny krok.'),
    77: Q('A', 'Czy klient zobaczy nazwę podaną w Tomcat.addServlet(context, "ceny", …)?', ['Nie, zna tylko adres z mapowania', 'Tak, w każdym nagłówku', 'Tak, w adresie strony', 'Tak, bo nazwa zastępuje tytuł strony w przeglądarce'], 'Nazwa łączy obiekt z adresem i pomaga w dzienniku.'),
    78: Q('A', 'Co odpowie GET /a?', ['7', '34', '3+4', 'Kod 500'], 'print(int) zapisuje liczbę jako tekst. Dodawanie wykonało się wcześniej.', G('int a = 3, b = 4;\nresponse.getWriter().print(a + b);'), { z: ['GET /a'] }),
    79: Q('A', 'Co odpowie GET /a?a=3&b=4?', ['34', '7', 'a+b', 'Kod 400'], 'Parametry to zawsze teksty, więc + je skleja. Najpierw użyj parseInt().', G('response.getWriter().print(request.getParameter("a") + request.getParameter("b"));'), { z: ['GET /a?a=3&b=4'] }),
    80: Q('A', 'Jaki kod dostanie GET /a?age=abc?', ['500', '400', '200', '404'], 'parseInt("abc") rzuca NumberFormatException, a nikt go nie łapie. Złap go i zwróć 400.', G('int age = Integer.parseInt(request.getParameter("age"));\nresponse.getWriter().print(age + 1);'), { z: ['GET /a?age=abc'], co: 'kod' }),
    81: Q('A', 'Czemu response.getWriter().write(65) wypisuje „A”?', ['write(int) zapisuje znak o tym kodzie', 'To błąd Tomcata', '65 to długość tekstu', 'Przeglądarka zamienia liczby na wielkie litery'], 'Do liczb używaj print(65), które zapisze cyfry 6 i 5.'),
    82: Q('D', 'Czy trzeba zamykać response.getWriter()?', ['Tak, inaczej nic nie wyjdzie', 'Tak, po każdym print()', 'Tak, w destroy()', 'Nie, zrobi to kontener'], 'Po doGet() kontener sam wyśle resztę odpowiedzi.'),
    83: Q('A', 'Co podać w loadOnStartup, by init() działał przy starcie?', ['Liczbę nieujemną, np. 1', 'Liczbę ujemną', 'Nazwę serwletu', 'Liczbę żądań, po których serwlet ma się włączyć'], 'Mniejsza liczba oznacza wcześniejszy start. Domyślne −1 to „przy pierwszym żądaniu”.'),
    84: Q('D', 'Która wersja lepiej pasuje do testów?', ['Stały port 8080', 'Port 80', 'Port z nazwy klasy', 'Port 0 i odczyt getLocalPort()'], 'Testy mogą wtedy działać równolegle i nie kłócą się z uruchomioną aplikacją.'),
    85: Q('D', 'Co jest wspólne dla serwletu i kontrolera w Springu?', ['Oba mają main()', 'Oba powstają na żądanie', 'Oba rysują stronę', 'Jeden obiekt obsługuje wiele wątków'], 'Dlatego w kontrolerze też nie trzymaj danych użytkownika w polu.'),
    86: Q('C', 'Czemu nie pisać dziś całego sklepu na samych serwletach?', ['Serwlety są zabronione', 'Nie obsługują POST', 'Dużo ręcznej pracy, którą robi framework', 'Serwlety działają wyłącznie w wersji Javy 8'], 'Zamiana JSON, sprawdzanie danych, bezpieczeństwo: Spring ma to gotowe.'),
    87: Q('D', 'Po co więc uczyć się serwletów?', ['Bo Spring je usunął', 'Bo są szybsze od Javy', 'Bo wymaga ich przeglądarka', 'Bo działają pod Springiem i widać je w błędach'], 'Filtry, sesje i kody odpowiedzi też pochodzą stąd.'),
    88: Q('C', 'Co jest odpowiednikiem kontenera w restauracji, a co serwletu?', ['Kucharz i sala', 'Stolik i rachunek', 'Obsługa sali i kucharz', 'Goście przy stolikach i ulica przed restauracją'], 'Obsługa przyjmuje gości i przekazuje zamówienia, a kucharz tylko gotuje.'),
    89: Q('D', 'Serwlet zapisuje pliki do katalogu roboczego Tomcata. Czemu to zły pomysł?', ['Java nie umie pisać plików', 'Katalog jest niewidoczny', 'Pliki są tam za duże', 'Katalog bywa czyszczony i zmienia się przy starcie'], 'Podaj własny folder w ustawieniach aplikacji.'),
    90: Q('D', 'Dwie nazwy, ta sama klasa serwletu. Ile obiektów?', ['Jeden', 'Żaden', 'Cztery', 'Dwa'], 'Każda rejestracja to osobny obiekt z własnymi polami i ustawieniami.'),
    91: Q('A', 'Klient pyta GET /a, GET /b, GET /a. Co dostanie?', ['1, 1, 2', '1, 2, 3', '1, 1, 1', '2, 1, 2'], 'Pod /a i /b są dwa osobne serwlety, a każdy ma własny licznik.', '// adres: /a\nclass FirstServlet extends HttpServlet {\n    int counter;\n\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print(++counter);\n    }\n}\n\n// adres: /b\nclass SecondServlet extends FirstServlet {\n}', { z: ['GET /a', 'GET /b', 'GET /a'], co: 'ciala', map: { '/a': 'FirstServlet', '/b': 'SecondServlet' } }),
    92: Q('A', 'Pole jest static, a serwlety dwa. Klient pyta GET /a, GET /b, GET /a. Co dostanie?', ['1, 2, 3', '1, 1, 2', '1, 1, 1', '0, 1, 2'], 'Pole statyczne należy do klasy, więc oba obiekty dzielą jeden licznik.', '// adres: /a\nclass FirstServlet extends HttpServlet {\n    static int counter;\n\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print(++counter);\n    }\n}\n\n// adres: /b\nclass SecondServlet extends FirstServlet {\n}', { z: ['GET /a', 'GET /b', 'GET /a'], co: 'ciala', map: { '/a': 'FirstServlet', '/b': 'SecondServlet' } }),
    93: Q('A', 'Aplikacja działa na trzech serwerach. Ile pokaże licznik w polu serwletu?', ['Tylko żądania danego serwera', 'Sumę ze wszystkich', 'Zawsze zero', 'Średnią ze wszystkich trzech serwerów'], 'Każdy serwer ma własną pamięć. Wspólną liczbę trzymaj np. w bazie.'),
    94: Q('D', 'Licznik w polu serwletu pokazuje 5000. Co po restarcie serwera?', ['5000', '5001', 'null', '0'], 'Pole żyje w pamięci programu. Trwałe dane zapisz w bazie lub pliku.'),
    95: Q('D', 'Co zapisać w dzienniku przy błędzie serwletu?', ['Hasło klienta', 'Tylko słowo „błąd”', 'Całe żądanie z ciasteczkami', 'Adres, czas, numer zgłoszenia i wyjątek'], 'Numer pokaż też klientowi. Łatwo wtedy znaleźć właściwy wpis.'),
    96: Q('B', 'Rekrutacja: „czy serwlet jest bezpieczny dla wielu wątków?”', ['Tak, zawsze', 'Nie sam z siebie, zależy od jego pól', 'Tak, bo ma synchronized', 'Pytanie nie ma sensu, bo jest tylko jeden wątek'], 'Dodaj przykład: użytkownik w zmiennej lokalnej, a licznik w AtomicInteger.'),
    97: Q('C', 'Rekrutacja: „czym różni się serwlet od kontenera?”', ['Niczym', 'Serwlet jest nowszy', 'Serwlet to Twój kod, a kontener go uruchamia', 'Kontener to serwlet z większą liczbą metod'], 'Dopowiedz: port, HTTP, wątki i cykl życia są po stronie kontenera.'),
    98: Q('B', 'Rekrutacja: „kiedy działa init()?”', ['Przy każdym żądaniu', 'Raz: przed pierwszym żądaniem albo przy starcie', 'Po destroy()', 'Raz dla każdego nowego użytkownika strony'], 'O tej drugiej możliwości decyduje loadOnStartup.'),
    99: Q('A', 'Co odpowie GET /a?', ['brak', 'null', 'Kod 400', 'Kod 500'], 'Parametru nie ma, więc warunek wybiera tekst zastępczy.', G('String name = request.getParameter("name");\nresponse.getWriter().print(name == null ? "brak" : name);'), { z: ['GET /a'] }),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Każdy klient ma własny serwlet', 'Serwlet sam otwiera port', 'init() działa przy każdym żądaniu', 'Serwlet jest jeden, wątków wiele, dane w zmiennych lokalnych'], 'To najważniejsza zasada, także przy kontrolerach Springa.'),
  },
  grafiki: [
    { plik: 'q-pole', pytania: [8, 47, 48], svg: ['przeplyw', { title: 'Jedno pole user, dwa żądania',
      alt: 'Ala zapisuje w polu Ala, Olek zapisuje w polu Olek, Ala czyta pole i widzi Olek.',
      steps: [{ code: 'Ala', lines: ['user = "Ala"', 'czeka na bazę'], tone: 'net' }, { code: 'Olek', lines: ['user = "Olek"', 'to samo pole'], tone: 'vio' }, { code: 'Ala', lines: ['czyta user', 'i dostaje „Olek”'], tone: 'no' }, { code: 'poprawka', lines: ['String user', 'wewnątrz doGet()'], tone: 'ok' }],
      note: 'Każde wywołanie doGet() ma własną zmienną lokalną.' }] },
    { plik: 'q-zycie', pytania: [4, 28, 41], svg: ['przeplyw', { title: 'Życie jednego serwletu',
      alt: 'Konstruktor i init raz, doGet wiele razy z różnych wątków, destroy raz przy zamykaniu.',
      steps: [{ code: 'new', lines: ['jeden obiekt', 'raz'], tone: 'net' }, { code: 'init()', lines: ['przygotowanie', 'raz'], tone: 'net' }, { code: 'doGet()', lines: ['każde żądanie', 'wiele wątków'], tone: 'ok' }, { code: 'destroy()', lines: ['sprzątanie', 'raz'], tone: 'vio' }],
      note: 'Domyślnie init() czeka na pierwsze żądanie.' }] },
    { plik: 'q-kody', pytania: [9, 10, 38, 57], svg: ['warstwy', { title: 'Skąd bierze się kod odpowiedzi?',
      alt: 'Brak serwletu dla adresu 404, brak metody doXxx 405, błędne dane 400 ustawiasz sam, nieobsłużony wyjątek 500, normalny koniec 200.',
      rows: [{ name: 'brak adresu', desc: 'żaden serwlet nie pasuje', tag: '404', tone: 'vio' }, { name: 'brak doPost()', desc: 'adres jest, ale metody nie nadpisano', tag: '405', tone: 'vio' }, { name: 'złe dane klienta', desc: 'sprawdzasz i ustawiasz sam', tag: '400', tone: 'host' }, { name: 'wyjątek w doGet()', desc: 'nikt go nie złapał', tag: '500', tone: 'no' }, { name: 'zwykły koniec', desc: 'kodu nie ustawiono', tag: '200', tone: 'ok' }], note: '404 i 405 wysyła kontener lub HttpServlet, bez Twojego kodu.' }] },
    { plik: 'q-watki', pytania: [54, 55], svg: ['warstwy', { title: 'Jeden wolny serwlet zatrzymuje wszystko',
      alt: '200 wątków czeka na wolny serwis, więc szybka strona też nie ma wątku i czeka.',
      rows: [{ name: 'wątki 1–200', desc: '/kursy czeka na serwis, który milczy', tag: 'zajęte', tone: 'no' }, { name: '/start', desc: 'szybka strona, ale nie ma wolnego wątku', tag: 'czeka', tone: 'vio' }, { name: 'z limitem 2 s', desc: 'wątki wracają do puli po dwóch sekundach', tag: 'działa', tone: 'ok' }], note: 'Limit czasu ustaw w każdym połączeniu, które wychodzi z serwletu.' }] },
    { plik: 'q-obiekty', pytania: [90, 91, 92, 63], svg: ['warstwy', { title: 'Ile jest liczników?',
      alt: 'Jedna nazwa i dwa adresy: jeden licznik. Dwie nazwy: dwa liczniki. Dwie nazwy i pole static: jeden licznik. Dwa serwery: dwa liczniki.',
      rows: [{ name: '/a i /b, jedna nazwa', desc: 'jeden obiekt', tag: '1 licznik', tone: 'net' }, { name: 'dwie rejestracje', desc: 'dwa obiekty, dwa pola', tag: '2 liczniki', tone: 'vio' }, { name: 'pole static', desc: 'pole klasy, wspólne dla obiektów', tag: '1 licznik', tone: 'net' }, { name: 'dwa serwery', desc: 'osobne programy, osobna pamięć', tag: '2 liczniki', tone: 'vio' }], note: 'Wspólną liczbę dla wielu serwerów trzymaj w bazie.' }] },
  ],
};
