// 07/03 projekt z serwletami: zaleznosci, konfiguracja, adresy
const { imp, main, G, Q, serwlet, SERWER, S_IMP, SV, RQ, RS, LI, AL, MAP, LHM, AI } = require('./_07_wspolne.cjs');
const W = (n, body) => body.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const P = body => 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n' + W(8, body) + '\n    }\n}';
// program z samym Tomcatem
const T = body => 'import org.apache.catalina.*;\nimport org.apache.catalina.startup.Tomcat;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Tomcat tomcat = new Tomcat();\n        tomcat.setBaseDir(System.getProperty("java.io.tmpdir") + "/tomcat-quiz");\n        tomcat.setPort(0);\n' + W(8, body) + '\n    }\n}';
// serwlet pokazujacy, ktory zostal wybrany: rozne wzorce
const WZ = (wzorce, klasa = 'NameServlet') => ({ map: {}, przed: Object.entries(wzorce).map(([w, n]) => `Tomcat.addServlet(context, "${n}", new ${klasa}()); context.addServletMappingDecoded("${w}", "${n}");`).join('\n') });
const NAZWA = opis => `// ${opis}\nclass NameServlet extends HttpServlet {\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print(getServletName());\n    }\n}`;
const TXT = `static class TextServlet extends HttpServlet {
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

`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Pusty folder, a za chwilę działający serwer. Dobierzesz zależności, złożysz Tomcata z kilku klocków i zdecydujesz, który adres obsłuży który serwlet. Zobaczysz też, czemu serwer potrafi „działać”, chociaż nikt nie może się z nim połączyć.' },
    { naglowek: 'Skąd bierze się jakarta.servlet.* i org.apache.catalina.*', nowyNaglowek: 'Umowa i wykonawca', tekst: '`jakarta.servlet` to umowa: interfejsy i klasy, według których piszesz. `org.apache.catalina` to Tomcat, czyli wykonawca. Zależność `tomcat-embed-core` zawiera jedno i drugie. Spring Boot dołącza ją przez `spring-boot-starter-web`.' },
    { naglowek: 'API vs implementacja jak umowa i firma budowlana', nowyNaglowek: 'Gniazdko i elektrownia', tekst: 'Wtyczka pasuje do każdego gniazdka, bo kształt jest umówiony. Skąd płynie prąd, to osobna sprawa. Serwlet jest wtyczką, `jakarta.servlet` kształtem gniazdka, a Tomcat elektrownią. Tomcat 10 zmienił kształt: wtyczka `javax` już nie wejdzie.' },
    { naglowek: 'jakarta.servlet.* vs javax.servlet.* — uwaga na wersje', nowyNaglowek: 'Z czego składa się osadzony Tomcat?', tekst: 'Każdy klocek ma jedno zadanie:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Klocki Tomcata od zewnątrz do środka',
      alt: 'Tomcat trzyma całość, Connector otwiera port, Context to aplikacja z adresem, Wrapper to zarejestrowany serwlet z nazwą, mapowanie łączy adres z nazwą.',
      rows: [{ name: 'Tomcat', desc: 'start(), stop() i katalog roboczy', tag: 'całość', tone: 'net' }, { name: 'Connector', desc: 'port i czytanie HTTP', tag: 'setPort(0)', tone: 'host' }, { name: 'Context', desc: 'jedna aplikacja, np. "" albo "/sklep"', tag: 'addContext', tone: 'vio' }, { name: 'Wrapper', desc: 'serwlet z nazwą „ceny”', tag: 'addServlet', tone: 'ok' }, { name: 'mapowanie', desc: 'adres /ceny prowadzi do nazwy „ceny”', tag: 'addServletMapp…', tone: 'ok' }], note: 'Bez Connectora nie ma portu, a bez mapowania adresu.' }] } },
    { naglowek: 'Wzorzec: osadzony Tomcat krok po kroku (1/2)', nowyNaglowek: 'Praktyka: zależności', tekst: 'Wystarczy jedna. Wersję 10.1 lub nowszą rozpoznasz po pakiecie `jakarta`:', kod: `<!-- program z serwerem w środku -->
<dependency>
  <groupId>org.apache.tomcat.embed</groupId>
  <artifactId>tomcat-embed-core</artifactId>
  <version>10.1.39</version>
</dependency>

<!-- aplikacja WAR: serwer da własną kopię -->
<dependency>
  <groupId>jakarta.servlet</groupId>
  <artifactId>jakarta.servlet-api</artifactId>
  <version>6.0.0</version>
  <scope>provided</scope>
</dependency>` },
    { naglowek: 'Wzorzec: osadzony Tomcat krok po kroku (2/2)', nowyNaglowek: 'Praktyka: uruchomienie', tekst: 'Kolejność ma znaczenie, a sprzątanie jest w `finally`:', kod: `Tomcat tomcat = new Tomcat();
tomcat.setBaseDir("target/tomcat");                      // pliki robocze
tomcat.setPort(8080);
tomcat.getConnector().setThrowOnFailure(true);           // zajęty port = wyjątek

Context shop = tomcat.addContext("", null);              // aplikacja pod /
shop.setResponseCharacterEncoding("UTF-8");              // dla wszystkich odpowiedzi
Tomcat.addServlet(shop, "prices", new PriceServlet());   // nazwa i obiekt
shop.addServletMappingDecoded("/ceny", "prices");        // adres i nazwa

try {
    tomcat.start();
    tomcat.getServer().await();                          // działa aż do zatrzymania
} finally {
    tomcat.stop();
    tomcat.destroy();
}` },
    { naglowek: 'Jak skonfigurować nowy projekt serwletowy od zera', nowyNaglowek: 'Który serwlet dostanie żądanie?', tekst: 'Wygrywa najdokładniejszy wzorzec, a nie pierwszy dodany:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Kolejność szukania serwletu',
      alt: 'Najpierw dokładny adres, potem najdłuższy początek z gwiazdką, potem rozszerzenie, na końcu ukośnik czyli serwlet domyślny.',
      rows: [{ name: '1. /api/ceny', desc: 'dokładny adres', tag: '/api/ceny', tone: 'ok' }, { name: '2. /api/*', desc: 'najdłuższy pasujący początek', tag: '/api/buty/7', tone: 'net' }, { name: '3. *.pdf', desc: 'końcówka nazwy', tag: '/faktura.pdf', tone: 'vio' }, { name: '4. /', desc: 'wszystko, czego nikt nie wziął', tag: '/cokolwiek', tone: 'host' }], note: '/api/raport.pdf trafi do /api/*, bo krok 2 jest przed 3.' }] } },
    { naglowek: 'W nowym, czystym projekcie (bez Spring Boota)', nowyNaglowek: 'Adres w trzech częściach', tekst: 'Dla wzorca `/api/*` w aplikacji `/sklep` i żądania `/sklep/api/buty/7`:\n\n- `getContextPath()`: `/sklep`\n- `getServletPath()`: `/api`\n- `getPathInfo()`: `/buty/7`\n\nPrzy dokładnym wzorcu `getPathInfo()` zwraca `null`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Testy, które uruchamiają prawdziwy serwer na chwilę.\n- Małe narzędzia firmowe w jednym JAR-ze.\n- Spring Boot: robi te same kroki za Ciebie, więc jego błędy startu nagle są zrozumiałe.\n- Mapowanie `/` serwletu `DispatcherServlet` to krok 4 z listy wzorców.' },
    { naglowek: 'Pułapka: brak try/finally przy zarządzaniu serwerem', nowyNaglowek: 'Pułapki', tekst: '- Zapomniane `getConnector()`: serwer startuje, ale nie ma portu.\n- Serwlet bez mapowania: adres daje 404.\n- `getLocalPort()` przed `start()` zwraca −1.\n- Wzorzec bez ukośnika, np. `ceny`, rzuca `IllegalArgumentException`.\n- Dwa serwlety pod jednym adresem: drugi po cichu zastępuje pierwszy.\n- `addContext()` nie zna typów plików ani stron powitalnych. Dodajesz je sam.\n- Bez `finally` błąd w teście zostawia działający serwer.\n- Samo `stop()` domyślnie nie zwalnia portu, robi to `destroy()`. Usuwa też serwlety, więc po ponownym `start()` dostaniesz 404.' },
    { naglowek: 'Brak try/finally przy zarządzaniu Tomcatem', nowyNaglowek: 'Źle: serwer, z którym nie ma jak porozmawiać', tekst: 'Program startuje bez błędu, a przeglądarka nic nie widzi:', kod: `Tomcat tomcat = new Tomcat();
tomcat.setPort(8080);
Context context = tomcat.addContext("", null);
Tomcat.addServlet(context, "prices", new PriceServlet()); // brak mapowania: 404

tomcat.start();                                           // brak getConnector(): brak portu
runTests();                                               // wyjątek tutaj…
tomcat.stop();                                            // …i tej linii już nie będzie` },
    { naglowek: 'Naprawa: try/finally gwarantujące zamknięcie', nowyNaglowek: 'Dobrze: własna klasa, która umie się zamknąć', tekst: 'Raz napisana, sprawdza się w każdym teście:', kod: `static class Server implements AutoCloseable {
    private final Tomcat tomcat = new Tomcat();
    private final Context context;

    Server(int port) {
        tomcat.setPort(port);
        tomcat.getConnector().setThrowOnFailure(true);
        context = tomcat.addContext("", null);
        context.setResponseCharacterEncoding("UTF-8");
    }

    Server add(String path, HttpServlet servlet) {
        if (context.findServletMapping(path) != null) throw new IllegalArgumentException("zajęty adres " + path);
        Tomcat.addServlet(context, path, servlet);
        context.addServletMappingDecoded(path, path);
        return this;
    }
    // start(), port() i close() ze stop() oraz destroy()
}

try (Server server = new Server(0).add("/ceny", new PriceServlet()).start()) {
    runTests(server.port());
}` },
    { naglowek: 'Kiedy stosować ten wzorzec', nowyNaglowek: 'Co wybrać na początek?', tekst: '- Test lub małe narzędzie: `tomcat-embed-core` i własna klasa `Server`.\n- Aplikacja, która będzie rosła: Spring Boot.\n- WAR na firmowy serwer: samo `jakarta.servlet-api` z zakresem `provided`.\n- Jeden prosty adres bez serwletów: `HttpServer` z samej Javy.' },
    { naglowek: 'Podsumowanie', tekst: 'Zależność `tomcat-embed-core` daje umowę i serwer. Connector otwiera port, Context to aplikacja, a serwlet potrzebuje nazwy i adresu. Wygrywa najdokładniejszy wzorzec. Zatrzymuj serwer w `finally` lub `try`, a zajęty port zamień na wyjątek.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Złóż serwer z serwletem /ceny w main(). Po każdym kroku wypisz stan: port przed startem, stan serwera, port po starcie i stan po zatrzymaniu.', hint: 'tomcat.getServer().getState() i getConnector().getLocalPort(). Przed startem port to −1.', solution: imp(SV, RQ, RS, 'io.IOException', 'nio.file.Files', 'org.apache.catalina.Context', 'org.apache.catalina.startup.Tomcat') + serwlet('PriceServlet', 'response.getWriter().print("200");') + main(`Tomcat tomcat = new Tomcat();
tomcat.setBaseDir(Files.createTempDirectory("ceny").toString());
tomcat.setPort(0);
Context context = tomcat.addContext("", null); // aplikacja pod adresem głównym
Tomcat.addServlet(context, "prices", new PriceServlet()); // nazwa i obiekt
context.addServletMappingDecoded("/ceny", "prices"); // adres i nazwa
System.out.println("przed startem: " + tomcat.getServer().getState() + ", port " + tomcat.getConnector().getLocalPort()); // NEW, port -1
try {
    tomcat.start();
    System.out.println("działa: " + tomcat.getServer().getState() + ", port znany " + (tomcat.getConnector().getLocalPort() > 0)); // STARTED, true
} finally {
    tomcat.stop();
    System.out.println("po stop(): " + tomcat.getServer().getState()); // STOPPED
    tomcat.destroy();
    System.out.println("po destroy(): " + tomcat.getServer().getState()); // DESTROYED
}`) },
    2: { prompt: 'Sprawdź zależności projektu, podane jako „grupa:nazwa:wersja:zakres”. Wykryj brak serwera w programie z main() i zbędny serwer w aplikacji WAR.', hint: 'Program potrzebuje tomcat-embed-core z zakresem compile. WAR potrzebuje servlet-api z zakresem provided.', solution: imp(LI, AL) + `record Dependency(String name, String version, String scope) {
    static Dependency parse(String line) {
        String[] p = line.split(":");
        return new Dependency(p[1], p[2], p.length > 3 ? p[3] : "compile"); // compile jest domyślny
    }
}

static List<String> problems(String packaging, List<String> lines) {
    List<Dependency> all = lines.stream().map(Dependency::parse).toList();
    List<String> result = new ArrayList<>();
    boolean server = all.stream().anyMatch(d -> d.name().equals("tomcat-embed-core") && d.scope().equals("compile"));
    if (packaging.equals("jar") && !server) result.add("program nie ma serwera");
    if (packaging.equals("war") && server) result.add("serwer w WAR jest zbędny");
    for (Dependency d : all) {
        if (d.name().equals("jakarta.servlet-api") && !d.scope().equals("provided")) result.add("servlet-api powinno mieć zakres provided");
        if (d.name().equals("tomcat-embed-core") && Integer.parseInt(d.version().split("\\\\.")[0]) < 10) result.add("ten Tomcat używa javax");
    }
    return result;
}

` + main(`System.out.println(problems("jar", List.of("org.apache.tomcat.embed:tomcat-embed-core:10.1.39"))); // []
System.out.println(problems("jar", List.of("jakarta.servlet:jakarta.servlet-api:6.0.0:provided"))); // [program nie ma serwera]
System.out.println(problems("war", List.of("org.apache.tomcat.embed:tomcat-embed-core:9.0.80", "jakarta.servlet:jakarta.servlet-api:6.0.0")));
// [serwer w WAR jest zbędny, ten Tomcat używa javax, servlet-api powinno mieć zakres provided]`, '') },
    3: { prompt: 'Uruchom naraz trzy serwery na porcie 0. Sprawdź, że każdy ma inny port, i zamknij środkowy. Czy pozostałe działają?', hint: 'Lista serwerów i Set portów zapamiętanych po starcie. Zamknięty serwer odmówi połączenia: ConnectException.', solution: imp(...S_IMP, LI, AL, 'util.HashSet', 'net.ConnectException') + SERWER + TXT + `static String ask(int port) throws IOException, InterruptedException {
    try {
        return HttpClient.newHttpClient().send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/kto")).build(),
                HttpResponse.BodyHandlers.ofString()).body();
    } catch (ConnectException e) {
        return "zamknięty";
    }
}

` + main(`List<Server> servers = new ArrayList<>();
List<Integer> ports = new ArrayList<>();
try {
    for (int i = 1; i <= 3; i++) {
        Server server = new Server().add("/kto", new TextServlet("serwer " + i)).start();
        servers.add(server);
        ports.add(server.tomcat.getConnector().getLocalPort()); // potem numeru może już nie być
    }
    System.out.println("różnych portów: " + new HashSet<>(ports).size()); // 3
    servers.remove(1).close(); // stop() i destroy()
    for (int port : ports) System.out.println(ask(port));
} finally {
    for (Server server : servers) server.close();
}
// serwer 1, zamknięty, serwer 3`) },
    4: { prompt: 'Dodaj aplikacje pod adresami "", "/app" i "bez-ukosnika". Pokaż, jaki adres naprawdę dostały i co się stanie przy drugim "".', hint: 'context.getPath(). Druga aplikacja o tym samym adresie rzuca IllegalArgumentException.', solution: imp(...S_IMP) + SERWER + TXT + main(`try (Server server = new Server()) { // ma już aplikację ""
    for (String app : new String[]{"", "/app", "bez-ukosnika"}) {
        try {
            Context context = server.tomcat.addContext(app, null);
            Tomcat.addServlet(context, "info", new TextServlet("aplikacja " + context.getPath()));
            context.addServletMappingDecoded("/info", "info");
            System.out.println("[" + app + "] ma adres " + context.getPath());
        } catch (IllegalArgumentException e) {
            System.out.println("[" + app + "] jest już zajęty");
        }
    }
    server.start();
    System.out.println(server.get("/app/info")); // aplikacja /app
    System.out.println(server.get("/bez-ukosnika/info")); // aplikacja /bez-ukosnika
    System.out.println(server.send("GET", "/info").statusCode()); // 404: aplikacja główna nie ma /info
}`) },
    5: { prompt: 'Zrób trzy błędy konfiguracji: adres bez ukośnika, mapowanie nieznanej nazwy i dwa serwlety o tej samej nazwie. Zamień je na zrozumiałe komunikaty.', hint: 'Tomcat rzuca wtedy IllegalArgumentException. Wypisz własny opis sytuacji.', solution: imp(...S_IMP) + SERWER + TXT + `static void attempt(String description, Runnable step) {
    try {
        step.run();
        System.out.println(description + ": przyjęte");
    } catch (IllegalArgumentException e) {
        System.out.println(description + ": odrzucone");
    }
}

` + main(`try (Server server = new Server()) {
    Context context = server.context;
    Tomcat.addServlet(context, "ceny", new TextServlet("200"));
    attempt("adres „ceny” bez ukośnika", () -> context.addServletMappingDecoded("ceny", "ceny"));
    attempt("nieznana nazwa „buty”", () -> context.addServletMappingDecoded("/buty", "buty"));
    attempt("druga nazwa „ceny”", () -> Tomcat.addServlet(context, "ceny", new TextServlet("300")));
    attempt("adres „/ceny”", () -> context.addServletMappingDecoded("/ceny", "ceny"));
    server.start();
    System.out.println("cena: " + server.get("/ceny")); // 200
}
// Trzy pierwsze są odrzucone od razu, a nie dopiero przy żądaniu.`) },
    6: { prompt: 'Zarejestruj serwlet i zapomnij o mapowaniu. Napisz withoutAddress(context), które przed startem znajdzie takie serwlety.', hint: 'context.findChildren() daje serwlety, a Wrapper.findMappings() ich adresy.', solution: imp(...S_IMP, LI, AL, 'org.apache.catalina.Container', 'org.apache.catalina.Wrapper') + SERWER + TXT + `static List<String> withoutAddress(Context context) {
    List<String> names = new ArrayList<>();
    for (Container child : context.findChildren()) {
        if (child instanceof Wrapper servlet && servlet.findMappings().length == 0) names.add(servlet.getName());
    }
    return names;
}

` + main(`try (Server server = new Server().add("/ceny", new TextServlet("200"))) {
    Tomcat.addServlet(server.context, "buty", new TextServlet("kalosze")); // brak adresu
    System.out.println("bez adresu: " + withoutAddress(server.context)); // [buty]
    server.start();
    System.out.println("/buty -> " + server.send("GET", "/buty").statusCode()); // 404
    server.context.addServletMappingDecoded("/buty", "buty"); // da się dodać także po starcie
    System.out.println("/buty -> " + server.get("/buty") + ", bez adresu: " + withoutAddress(server.context)); // kalosze, []
}`) },
    7: { prompt: 'Test rzuca wyjątek w połowie. Udowodnij, że serwer i tak się zatrzymał, a port można od razu zająć ponownie.', hint: 'try z zasobem zamyka serwer przed catch. Port sprawdzisz przez new ServerSocket(port).', solution: imp(...S_IMP, 'net.ServerSocket') + SERWER + TXT + main(`int port = 0;
try (Server server = new Server().add("/ceny", new TextServlet("200")).start()) {
    port = server.tomcat.getConnector().getLocalPort();
    int price = Integer.parseInt(server.get("/ceny"));
    if (price != 300) throw new IllegalStateException("test: miało być 300, jest " + price);
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // test: miało być 300, jest 200
}
try (ServerSocket socket = new ServerSocket(port)) {
    System.out.println("port jest wolny: " + (socket.getLocalPort() == port)); // true
}
// Bez try serwer działałby dalej, a następny test trafiłby na zajęty port.`) },
    8: { prompt: 'Zarejestruj wzorce /api/ceny, /api/*, *.pdf i /. Sprawdź osiem adresów i wypisz, który serwlet odpowiedział.', hint: 'Dokładny, najdłuższy początek, rozszerzenie, domyślny.', solution: imp(...S_IMP) + SERWER + serwlet('NameServlet', 'response.getWriter().print(getServletName());') + main(`try (Server server = new Server().add("/api/ceny", new NameServlet()).add("/api/*", new NameServlet())
        .add("*.pdf", new NameServlet()).add("/", new NameServlet()).start()) {
    for (String path : new String[]{"/api/ceny", "/api/buty/7", "/api", "/api/raport.pdf", "/faktura.pdf",
            "/a/b/c.pdf", "/kontakt", "/api-stare"}) {
        System.out.println(path + " -> " + server.get(path));
    }
}
// /api/ceny; trzy razy /api/*; dwa razy *.pdf; dwa razy /
// Uwaga: /api też pasuje do /api/*, a /api-stare już nie.`) },
    9: { prompt: 'Wypisz getContextPath(), getServletPath() i getPathInfo() dla wzorców /dokladny, /poczatek/* i *.txt w aplikacji /sklep.', hint: 'pathInfo jest niepuste tylko dla wzorca z gwiazdką na końcu.', solution: imp(...S_IMP) + SERWER + serwlet('PartsServlet', `response.getWriter().print("aplikacja " + request.getContextPath() + ", serwlet " + request.getServletPath()
        + ", reszta " + request.getPathInfo());`) + main(`try (Server server = new Server()) {
    Context shop = server.tomcat.addContext("/sklep", null);
    Tomcat.addServlet(shop, "parts", new PartsServlet());
    for (String pattern : new String[]{"/dokladny", "/poczatek/*", "*.txt"}) shop.addServletMappingDecoded(pattern, "parts");
    server.start();
    for (String path : new String[]{"/sklep/dokladny", "/sklep/poczatek/a/b", "/sklep/poczatek", "/sklep/plik.txt"}) {
        System.out.println(path + ": " + server.get(path));
    }
}
// Zawsze: aplikacja + serwlet + reszta = cały adres (gdy reszta to null, pomiń ją).`) },
    10: { prompt: 'Obsłuż adresy /buty, /buty/7 i /buty/7/opinie jednym serwletem. Zły numer to 404, a nieznana część to też 404.', hint: 'Wzorzec /buty/*. Podziel getPathInfo() po „/”. Pamiętaj o null.', solution: imp(...S_IMP, MAP) + SERWER + `static class ShoesServlet extends HttpServlet {
    private final Map<Integer, String> shoes = Map.of(7, "kalosze", 8, "trampki");

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String rest = request.getPathInfo() == null ? "/" : request.getPathInfo();
        String[] parts = rest.substring(1).split("/", -1); // "" -> [""], "7/opinie" -> [7, opinie]
        if (parts[0].isEmpty() && parts.length == 1) {
            response.getWriter().print("lista: " + shoes.size());
            return;
        }
        String name = parts[0].matches("\\\\d{1,9}") ? shoes.get(Integer.valueOf(parts[0])) : null;
        if (name != null && parts.length == 1) response.getWriter().print(name);
        else if (name != null && parts.length == 2 && parts[1].equals("opinie")) response.getWriter().print("opinie: " + name);
        else response.sendError(HttpServletResponse.SC_NOT_FOUND);
    }
}

` + main(`try (Server server = new Server().add("/buty/*", new ShoesServlet()).start()) {
    for (String path : new String[]{"/buty", "/buty/", "/buty/7", "/buty/7/opinie", "/buty/99", "/buty/abc", "/buty/7/cena"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + ": " + (response.statusCode() == 200 ? response.body() : "kod " + response.statusCode()));
    }
}
// lista: 2 (dwa razy), kalosze, opinie: kalosze, a potem trzy razy kod 404`) },
    11: { prompt: 'Napisz match(wzorce, adres), które wybiera wzorzec tak jak kontener. Porównaj wynik z prawdziwym Tomcatem dla kilku adresów.', hint: 'Najpierw równość, potem najdłuższy początek „…/*”, potem „*.xyz”, na końcu „/”.', solution: imp(...S_IMP, LI) + SERWER + serwlet('NameServlet', 'response.getWriter().print(getServletName());') + `static String match(List<String> patterns, String path) {
    if (patterns.contains(path)) return path;
    String best = null;
    for (String pattern : patterns) {
        if (!pattern.endsWith("/*")) continue;
        String start = pattern.substring(0, pattern.length() - 2);
        boolean fits = path.equals(start) || path.startsWith(start + "/"); // /api-stare nie pasuje do /api/*
        if (fits && (best == null || pattern.length() > best.length())) best = pattern;
    }
    if (best != null) return best;
    String file = path.substring(path.lastIndexOf('/') + 1);
    String extension = file.contains(".") ? "*" + file.substring(file.lastIndexOf('.')) : "";
    if (patterns.contains(extension)) return extension;
    return patterns.contains("/") ? "/" : "404";
}

` + main(`List<String> patterns = List.of("/", "*.pdf", "/api/*", "/api/v2/*", "/api/v2/ceny");
try (Server server = new Server()) {
    for (String pattern : patterns) server.add(pattern, new NameServlet());
    server.start();
    int same = 0;
    List<String> paths = List.of("/api/v2/ceny", "/api/v2/buty", "/api/v1/x.pdf", "/x.pdf", "/api", "/api-stare", "/a.b/c", "/api/v2");
    for (String path : paths) {
        String mine = match(patterns, path), tomcat = server.get(path);
        if (mine.equals(tomcat)) same++;
        System.out.println(path + " -> " + tomcat);
    }
    System.out.println("zgodnych: " + same + " z " + paths.size()); // 8 z 8
}`) },
    12: { prompt: 'Podaj pliki z folderu przez gotowy DefaultServlet: stronę powitalną i arkusz CSS z dobrym typem. Pokaż, że WEB-INF jest ukryty.', hint: 'addContext("", folder), serwlet org.apache.catalina.servlets.DefaultServlet na „/”, addWelcomeFile() i addMimeMapping().', solution: imp(...S_IMP) + SERWER + main(`Path files = Files.createTempDirectory("strona");
Files.createDirectory(files.resolve("WEB-INF"));
Files.writeString(files.resolve("index.html"), "<h1>Sklep</h1>");
Files.writeString(files.resolve("styl.css"), "h1 { color: green }");
Files.writeString(files.resolve("WEB-INF/haslo.txt"), "kot123");
try (Server server = new Server()) {
    Context site = server.tomcat.addContext("/www", files.toString());
    Tomcat.addServlet(site, "pliki", "org.apache.catalina.servlets.DefaultServlet");
    site.addServletMappingDecoded("/", "pliki");
    site.addWelcomeFile("index.html"); // addContext() nie zna stron powitalnych
    site.addMimeMapping("css", "text/css"); // ani typów plików
    server.start();
    for (String path : new String[]{"/www/", "/www/styl.css", "/www/WEB-INF/haslo.txt", "/www/brak.html"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + ": " + response.statusCode() + (response.statusCode() == 200
                ? " " + response.body() + ", typ " + response.headers().firstValue("Content-Type").orElse("nieznany") : ""));
    }
}
try (Stream<Path> all = Files.walk(files)) {
    all.sorted(Comparator.reverseOrder()).forEach(file -> file.toFile().delete());
}
// Strona powitalna 200, styl.css 200 z typem text/css, dwa razy 404`) },
    13: { prompt: 'Spróbuj wyjść poza folder strony adresami „/../sekret.txt” i „/%2e%2e/sekret.txt”. Wyślij je przez zwykły Socket i sprawdź odpowiedzi.', hint: 'HttpClient lub przeglądarka mogą uprościć adres same. Tomcat odrzuca takie żądania kodem 400.', solution: imp(...S_IMP, 'net.Socket', 'nio.charset.StandardCharsets') + SERWER + `static String firstLine(int port, String path) throws IOException {
    try (Socket socket = new Socket("localhost", port)) {
        socket.getOutputStream().write(("GET " + path + " HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n")
                .getBytes(StandardCharsets.US_ASCII));
        String answer = new String(socket.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        return answer.lines().findFirst().orElse("").strip() + (answer.contains("kot123") ? " WYCIEK" : "");
    }
}

` + main(`Path outside = Files.createTempDirectory("dane"), site = Files.createDirectory(outside.resolve("strona"));
Files.writeString(outside.resolve("sekret.txt"), "kot123");
Files.writeString(site.resolve("a.txt"), "publiczne");
try (Server server = new Server()) {
    Context context = server.tomcat.addContext("/www", site.toString());
    Tomcat.addServlet(context, "pliki", "org.apache.catalina.servlets.DefaultServlet");
    context.addServletMappingDecoded("/", "pliki");
    server.start();
    int port = server.tomcat.getConnector().getLocalPort();
    for (String path : new String[]{"/www/a.txt", "/../sekret.txt", "/%2e%2e/sekret.txt", "/www/../sekret.txt"}) {
        System.out.println(path + " -> " + firstLine(port, path));
    }
}
try (Stream<Path> all = Files.walk(outside)) {
    all.sorted(Comparator.reverseOrder()).forEach(file -> file.toFile().delete());
}
// 200, 400, 400, 404. Gdy sam czytasz plik o nazwie z adresu, musisz zrobić taką kontrolę samodzielnie.`) },
    14: { prompt: 'Ustaw UTF-8 raz dla całej aplikacji zamiast w każdym serwlecie. Sprawdź odpowiedź i polskie litery wysłane w formularzu POST.', hint: 'context.setResponseCharacterEncoding() i setRequestCharacterEncoding().', solution: imp(...S_IMP) + SERWER + `static class EchoServlet extends HttpServlet {
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("Cześć, " + request.getParameter("imie")); // bez ustawiania kodowania
    }
}

` + main(`for (boolean utf8 : new boolean[]{false, true}) {
    try (Server server = new Server().add("/czesc", new EchoServlet())) {
        if (utf8) {
            server.context.setRequestCharacterEncoding("UTF-8");
            server.context.setResponseCharacterEncoding("UTF-8");
        }
        server.start();
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/czesc"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString("imie=%C5%BBaneta")).build();
        String answer = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body();
        System.out.println((utf8 ? "UTF-8: " : "domyślnie: ") + (answer.equals("Cześć, Żaneta") ? answer : "zepsute litery"));
    }
}
// domyślnie: zepsute litery; UTF-8: Cześć, Żaneta`) },
    15: { prompt: 'Dodaj własną stronę dla 404 i wspólną stronę dla nieobsłużonych wyjątków. Klient nie może zobaczyć treści wyjątku.', hint: 'ErrorPage: setErrorCode(404) albo setExceptionType("java.lang.Throwable") i setLocation(adres).', solution: imp(...S_IMP, 'org.apache.tomcat.util.descriptor.web.ErrorPage') + SERWER + TXT + `static class BrokenServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        throw new IllegalStateException("hasło kot123");
    }
}

` + serwlet('MissingServlet', `response.setContentType("text/plain;charset=UTF-8");
response.getWriter().print("Nie ma strony " + request.getAttribute("jakarta.servlet.error.request_uri"));`) + main(`try (Server server = new Server().add("/zepsuty", new BrokenServlet())
        .add("/blad-404", new MissingServlet()).add("/blad", new TextServlet("Przepraszamy, spróbuj później"))) {
    ErrorPage missing = new ErrorPage();
    missing.setErrorCode(404);
    missing.setLocation("/blad-404");
    server.context.addErrorPage(missing);
    ErrorPage broken = new ErrorPage();
    broken.setExceptionType("java.lang.Throwable");
    broken.setLocation("/blad");
    server.context.addErrorPage(broken);
    server.start();
    for (String path : new String[]{"/nie-ma", "/zepsuty"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(response.statusCode() + " " + response.body());
    }
}
// 404 Nie ma strony /nie-ma; 500 Przepraszamy, spróbuj później
// W stronie HTML zamień znaki specjalne w adresie, bo wpisał go użytkownik.`) },
    16: { prompt: 'Napisz łańcuchowy ServerBuilder: port(), page(adres, tekst) i start(). Powtórzony adres, zły adres i brak stron zgłoś przed startem.', hint: 'Zbierz strony do LinkedHashMap, a serwer utwórz dopiero w start().', solution: imp(...S_IMP, MAP, LHM) + SERWER + TXT + `static class ServerBuilder {
    private final Map<String, String> pages = new LinkedHashMap<>();
    private int port;

    ServerBuilder port(int port) {
        if (port < 0 || port > 65535) throw new IllegalArgumentException("zły port " + port);
        this.port = port;
        return this;
    }

    ServerBuilder page(String path, String text) {
        if (!path.startsWith("/")) throw new IllegalArgumentException("adres bez ukośnika: " + path);
        if (pages.putIfAbsent(path, text) != null) throw new IllegalArgumentException("adres użyty dwa razy: " + path);
        return this;
    }

    Server start() throws IOException, LifecycleException {
        if (pages.isEmpty()) throw new IllegalStateException("brak stron");
        Server server = new Server();
        server.tomcat.setPort(port);
        pages.forEach((path, text) -> server.add(path, new TextServlet(text)));
        return server.start();
    }
}

` + main(`try (Server server = new ServerBuilder().port(0).page("/buty", "kalosze").page("/ceny", "200 zł").start()) {
    System.out.println(server.get("/buty") + ", " + server.get("/ceny")); // kalosze, 200 zł
}
try {
    new ServerBuilder().page("/a", "1").page("/a", "2").start();
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // adres użyty dwa razy: /a
}
try {
    new ServerBuilder().start();
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // brak stron
}`) },
    17: { prompt: 'Uruchom jeden serwer dla pięciu testów. Każdy test ma opis i warunek. Nieudany test nie może przerwać pozostałych.', hint: 'Interfejs funkcyjny Check z metodą rzucającą Exception. Na końcu policz porażki.', solution: imp(...S_IMP, MAP, LHM) + SERWER + TXT + `interface Check {
    boolean passes(Server server) throws Exception;
}

` + main(`Map<String, Check> checks = new LinkedHashMap<>();
checks.put("strona odpowiada", s -> s.send("GET", "/ceny").statusCode() == 200);
checks.put("treść się zgadza", s -> s.get("/ceny").equals("200"));
checks.put("cena jest dodatnia", s -> Integer.parseInt(s.get("/puste")) > 0); // rzuci wyjątek
checks.put("nieznana strona daje 404", s -> s.send("GET", "/brak").statusCode() == 404);
checks.put("POST jest zabroniony", s -> s.send("POST", "/ceny").statusCode() == 405);
int failed = 0;
try (Server server = new Server().add("/ceny", new TextServlet("200")).add("/puste", new TextServlet("")).start()) {
    for (Map.Entry<String, Check> entry : checks.entrySet()) {
        String result;
        try {
            result = entry.getValue().passes(server) ? "OK" : "ŹLE";
        } catch (Exception e) {
            result = "WYJĄTEK " + e.getClass().getSimpleName();
        }
        if (!result.equals("OK")) failed++;
        System.out.println(result + ": " + entry.getKey());
    }
}
System.out.println("nieudanych: " + failed); // 1`) },
    18: { prompt: 'Zatrzymaj serwer i uruchom go ponownie tym samym obiektem. Czy strona nadal działa? Na koniec spróbuj startu po destroy().', hint: 'stop() usuwa serwlety z aplikacji, więc trzeba je zarejestrować ponownie. Po destroy() dostaniesz LifecycleException.', solution: imp(...S_IMP, AI) + SERWER + `static class CounterServlet extends HttpServlet {
    private final AtomicInteger counter = new AtomicInteger();

    @Override
    public void init() {
        System.out.println("init");
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(counter.incrementAndGet());
    }
}

` + main(`Server server = new Server().add("/licz", new CounterServlet()).start();
System.out.println(server.get("/licz")); // init, 1
System.out.println(server.get("/licz")); // 2
server.tomcat.stop();
server.tomcat.start();
System.out.println("po ponownym starcie: " + server.send("GET", "/licz").statusCode()); // 404: stop() usunął serwlet
server.tomcat.stop();
server.add("/licz", new CounterServlet());
server.tomcat.start();
System.out.println("po rejestracji: " + server.get("/licz")); // init, 1: nowy obiekt liczy od początku
server.close(); // stop() i destroy()
try {
    server.tomcat.start();
} catch (LifecycleException e) {
    System.out.println("po destroy() trzeba utworzyć nowy obiekt Tomcat");
}
// Prościej: zamknij stary serwer i zbuduj nowy jedną metodą.`) },
    19: { prompt: 'Wczytaj konfigurację z tekstu w formacie properties: port, kodowanie i lista stron. Uruchom serwer według niej.', hint: 'Properties.load(new StringReader(...)). Klucze stron zaczynają się od „strona.”.', solution: imp(...S_IMP, 'util.Properties', 'io.StringReader', 'util.TreeSet') + SERWER + TXT + main(`Properties settings = new Properties();
settings.load(new StringReader("""
        port=0
        aplikacja=/sklep
        strona./buty=kalosze i trampki
        strona./kontakt=ul. Żółta 1
        """));
try (Server server = new Server()) {
    server.tomcat.setPort(Integer.parseInt(settings.getProperty("port", "8080")));
    Context shop = server.tomcat.addContext(settings.getProperty("aplikacja", ""), null);
    for (String key : new TreeSet<>(settings.stringPropertyNames())) {
        if (!key.startsWith("strona.")) continue;
        String path = key.substring("strona.".length());
        Tomcat.addServlet(shop, path, new TextServlet(settings.getProperty(key)));
        shop.addServletMappingDecoded(path, path);
        System.out.println("dodaję " + shop.getPath() + path);
    }
    server.start();
    System.out.println(server.get("/sklep/buty")); // kalosze i trampki
    System.out.println(server.get("/sklep/kontakt")); // ul. Żółta 1
}`) },
    20: { prompt: 'Napisz check(tomcat, context), które przed startem szuka kłopotów: brak Connectora, zajęty port, brak serwletów i serwlet bez adresu.', hint: 'tomcat.getService().findConnectors(), próba new ServerSocket(port) i findMappings().', solution: imp(...S_IMP, LI, AL, 'net.ServerSocket', 'org.apache.catalina.Container', 'org.apache.catalina.Wrapper') + SERWER + TXT + `static List<String> check(Tomcat tomcat, Context context, int port) {
    List<String> problems = new ArrayList<>();
    if (tomcat.getService().findConnectors().length == 0) problems.add("brak getConnector(), nie będzie portu");
    if (port != 0) {
        try (ServerSocket probe = new ServerSocket(port)) {
            probe.getLocalPort(); // udało się zająć, więc jest wolny
        } catch (IOException e) {
            problems.add("port jest zajęty");
        }
    }
    Container[] servlets = context.findChildren();
    if (servlets.length == 0) problems.add("brak serwletów");
    for (Container servlet : servlets) {
        if (((Wrapper) servlet).findMappings().length == 0) problems.add("bez adresu: " + servlet.getName());
    }
    return problems;
}

` + main(`try (Server running = new Server().add("/ok", new TextServlet("ok")).start(); Server bad = new Server()) {
    int busy = running.tomcat.getConnector().getLocalPort();
    System.out.println(check(bad.tomcat, bad.context, busy)); // brak getConnector(), port zajęty, brak serwletów
    bad.tomcat.getConnector();
    Tomcat.addServlet(bad.context, "ceny", new TextServlet("200"));
    System.out.println(check(bad.tomcat, bad.context, 0)); // [bez adresu: ceny]
    bad.context.addServletMappingDecoded("/ceny", "ceny");
    System.out.println(check(bad.tomcat, bad.context, 0)); // []
}`) },
    21: { prompt: 'Napisz jeden serwlet, któremu podajesz lambdę: add("/suma", (request, response) -> …). Uruchom na nim trzy krótkie strony.', hint: 'Własny interfejs Handler z „throws IOException” i serwlet, który go wywołuje w service().', solution: imp(...S_IMP) + SERWER + `interface Handler {
    void handle(HttpServletRequest request, HttpServletResponse response) throws IOException;
}

static class LambdaServlet extends HttpServlet {
    private final transient Handler handler;

    LambdaServlet(Handler handler) {
        this.handler = handler;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/plain;charset=UTF-8");
        handler.handle(request, response);
    }
}

static HttpServlet page(Handler handler) {
    return new LambdaServlet(handler);
}

` + main(`try (Server server = new Server()
        .add("/czesc", page((request, response) -> response.getWriter().print("Cześć!")))
        .add("/suma", page((request, response) -> response.getWriter().print(
                Integer.parseInt(request.getParameter("a")) + Integer.parseInt(request.getParameter("b")))))
        .add("/zakaz", page((request, response) -> response.sendError(HttpServletResponse.SC_FORBIDDEN)))
        .start()) {
    System.out.println(server.get("/czesc")); // Cześć!
    System.out.println(server.get("/suma?a=2&b=40")); // 42
    System.out.println(server.send("GET", "/zakaz").statusCode()); // 403
}
// Podobnie działają małe frameworki webowe, np. Javalin.`) },
    22: { prompt: 'Dodaj i usuń stronę w działającym serwerze: promocja pojawia się i znika bez restartu. Zmień też jej treść.', hint: 'addServletMappingDecoded() i removeServletMapping() działają też po start().', solution: imp(...S_IMP) + SERWER + `static class PromoServlet extends HttpServlet {
    volatile String text = "-20% na buty"; // zmienia inny wątek, więc volatile

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(text);
    }
}

static String look(Server server) throws IOException, InterruptedException {
    HttpResponse<String> response = server.send("GET", "/promocja");
    return response.statusCode() == 200 ? response.body() : "kod " + response.statusCode();
}

` + main(`PromoServlet promo = new PromoServlet();
try (Server server = new Server()) {
    Tomcat.addServlet(server.context, "promo", promo);
    server.start();
    System.out.println("przed: " + look(server)); // kod 404
    server.context.addServletMappingDecoded("/promocja", "promo");
    System.out.println("start: " + look(server)); // -20% na buty
    promo.text = "-50% na kalosze";
    System.out.println("zmiana: " + look(server)); // -50% na kalosze
    server.context.removeServletMapping("/promocja");
    System.out.println("koniec: " + look(server)); // kod 404
}`) },
    23: { prompt: 'Pokaż ciche nadpisanie: dwa serwlety pod jednym adresem. Napisz map(…), które zamiast tego zgłosi błąd z obiema nazwami.', hint: 'context.findServletMapping(adres) zwraca nazwę serwletu albo null.', solution: imp(...S_IMP) + SERWER + TXT + `static void map(Context context, String path, String name) {
    String current = context.findServletMapping(path);
    if (current != null) throw new IllegalStateException(path + ": chce go " + name + ", a ma już " + current);
    context.addServletMappingDecoded(path, name);
}

` + main(`try (Server server = new Server()) {
    Context context = server.context;
    Tomcat.addServlet(context, "ceny", new TextServlet("200 zł"));
    Tomcat.addServlet(context, "test", new TextServlet("strona testowa"));
    context.addServletMappingDecoded("/start", "ceny");
    context.addServletMappingDecoded("/start", "test"); // bez ostrzeżenia
    server.start();
    System.out.println("wygrał drugi: " + server.get("/start")); // strona testowa
    map(context, "/oferta", "ceny");
    try {
        map(context, "/oferta", "test");
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // /oferta: chce go test, a ma już ceny
    }
    System.out.println("oferta: " + server.get("/oferta")); // 200 zł
}`) },
    24: { prompt: 'Dodaj sprzątanie przy zamykaniu programu: Runtime.addShutdownHook zatrzymuje serwer. Zakończ program przez System.exit(0) i pokaż kolejność.', hint: 'Hook to wątek uruchamiany przy zwykłym zamykaniu programu. Nagłe zabicie procesu go pominie.', solution: imp(...S_IMP) + SERWER + `static class LifeServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/plain;charset=UTF-8");
        response.getWriter().print("działam");
    }

    @Override
    public void destroy() {
        System.out.println("3. destroy() serwletu");
    }
}

` + main(`Server server = new Server().add("/stan", new LifeServlet()).start();
Runtime.getRuntime().addShutdownHook(new Thread(() -> {
    System.out.println("2. zamykam serwer");
    try {
        server.close();
    } catch (LifecycleException | IOException e) {
        System.out.println("nie udało się zamknąć");
    }
    System.out.println("4. koniec");
}));
System.out.println("1. " + server.get("/stan"));
System.exit(0); // to samo uruchomi Ctrl+C w konsoli`) },
    25: { prompt: 'Zrób serwer, który działa, aż ktoś z dobrym kluczem wywoła POST /zamknij. Zły klucz to 403. Główny wątek czeka bez zajmowania procesora.', hint: 'CountDownLatch: main() robi await(), a serwlet countDown(). Klucz porównuj przez MessageDigest.isEqual().', solution: imp(...S_IMP, 'util.concurrent.CountDownLatch', 'nio.charset.StandardCharsets', 'security.MessageDigest') + SERWER + `static class StopServlet extends HttpServlet {
    private final transient CountDownLatch stop;
    private final byte[] key;

    StopServlet(CountDownLatch stop, String key) {
        this.stop = stop;
        this.key = key.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String given = request.getParameter("klucz");
        if (given == null || !MessageDigest.isEqual(key, given.getBytes(StandardCharsets.UTF_8))) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN);
            return;
        }
        stop.countDown(); // samego stop() nie wywołuj stąd: serwer czekałby na to żądanie
    }
}

` + main(`CountDownLatch stop = new CountDownLatch(1);
try (Server server = new Server().add("/zamknij", new StopServlet(stop, "k7")).start()) {
    Thread admin = Thread.startVirtualThread(() -> {
        try {
            System.out.println("zły klucz: " + server.send("POST", "/zamknij?klucz=abc").statusCode()); // 403
            System.out.println("dobry klucz: " + server.send("POST", "/zamknij?klucz=k7").statusCode()); // 200
        } catch (IOException | InterruptedException e) {
            System.out.println("brak połączenia");
        }
    });
    stop.await();
    admin.join();
}
System.out.println("serwer zatrzymany");
// Na produkcji lepszy jest sygnał systemu (Ctrl+C, docker stop) niż taki adres.`) },
    26: { prompt: 'Połącz dwie aplikacje na jednym serwerze: /sklep pyta /magazyn o liczbę butów. Awaria magazynu ma dać „sprawdź później”, a nie błąd 500.', hint: 'Adres magazynu zbuduj z request.getLocalPort(). Ustaw krótki limit czasu.', solution: imp(...S_IMP, 'time.Duration', 'util.concurrent.atomic.AtomicBoolean') + SERWER + `static class StockServlet extends HttpServlet {
    final AtomicBoolean broken = new AtomicBoolean();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (broken.get()) response.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
        else response.getWriter().print(12);
    }
}

static class ShopServlet extends HttpServlet {
    private final transient HttpClient client = HttpClient.newHttpClient(); // jeden na cały serwlet

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/plain;charset=UTF-8");
        response.getWriter().print("kalosze, sztuk: " + stock(request.getLocalPort()));
    }

    private String stock(int port) {
        URI address = URI.create("http://localhost:" + port + "/magazyn/buty");
        try {
            HttpResponse<String> answer = client.send(HttpRequest.newBuilder(address).timeout(Duration.ofSeconds(2)).build(),
                    HttpResponse.BodyHandlers.ofString());
            return answer.statusCode() == 200 ? answer.body() : "sprawdź później";
        } catch (IOException e) {
            return "sprawdź później";
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return "sprawdź później";
        }
    }
}

` + main(`StockServlet stock = new StockServlet();
try (Server server = new Server()) {
    Context shop = server.tomcat.addContext("/sklep", null), warehouse = server.tomcat.addContext("/magazyn", null);
    Tomcat.addServlet(shop, "shop", new ShopServlet());
    shop.addServletMappingDecoded("/oferta", "shop");
    Tomcat.addServlet(warehouse, "stock", stock);
    warehouse.addServletMappingDecoded("/buty", "stock");
    server.start();
    System.out.println(server.get("/sklep/oferta")); // kalosze, sztuk: 12
    stock.broken.set(true);
    System.out.println(server.get("/sklep/oferta")); // kalosze, sztuk: sprawdź później
}`) },
    27: { prompt: 'Wypisz mapę całej aplikacji: każdy adres, nazwę serwletu, klasę i to, czy init() działa przy starcie. Przyda się w obcym projekcie.', hint: 'context.findServletMappings(), findServletMapping() i Wrapper z findChild(nazwa).', solution: imp(...S_IMP, 'util.Arrays', 'org.apache.catalina.Wrapper') + SERWER + TXT + serwlet('PriceServlet', 'response.getWriter().print("200");') + main(`try (Server server = new Server().add("/kontakt", new TextServlet("Lublin"))) {
    Wrapper prices = Tomcat.addServlet(server.context, "ceny", new PriceServlet());
    prices.setLoadOnStartup(1);
    server.context.addServletMappingDecoded("/ceny", "ceny");
    server.context.addServletMappingDecoded("/ceny/*", "ceny");
    server.start();
    String[] paths = server.context.findServletMappings();
    Arrays.sort(paths);
    for (String path : paths) {
        Wrapper servlet = (Wrapper) server.context.findChild(server.context.findServletMapping(path));
        System.out.println(path + " -> " + servlet.getName() + ", klasa " + servlet.getServlet().getClass().getSimpleName()
                + (servlet.getLoadOnStartup() >= 0 ? ", gotowy od startu" : ", init przy pierwszym żądaniu"));
    }
}
// /ceny i /ceny/* -> ceny, PriceServlet, gotowy od startu; /kontakt -> /kontakt, TextServlet, init przy pierwszym żądaniu`) },
    28: { prompt: 'Sprawdź w kodzie, który pakiet serwletów jest dostępny: jakarta czy javax. Podaj też wersję API i wersję Tomcata.', hint: 'Class.forName() w try. getServletContext().getMajorVersion() i ServerInfo.getServerNumber().', solution: imp(...S_IMP, 'org.apache.catalina.util.ServerInfo') + SERWER + `static boolean available(String className) {
    try {
        Class.forName(className);
        return true;
    } catch (ClassNotFoundException e) {
        return false;
    }
}

` + serwlet('VersionServlet', `var context = getServletContext();
response.getWriter().print("Servlet API " + context.getMajorVersion() + "." + context.getMinorVersion());`) + main(`for (String name : new String[]{"jakarta.servlet.http.HttpServlet", "javax.servlet.http.HttpServlet"}) {
    System.out.println(name + ": " + (available(name) ? "jest" : "nie ma")); // jest, nie ma
}
int major = Integer.parseInt(ServerInfo.getServerNumber().split("\\\\.")[0]);
System.out.println("Tomcat 10 lub nowszy: " + (major >= 10)); // true
try (Server server = new Server().add("/wersja", new VersionServlet()).start()) {
    System.out.println(server.get("/wersja")); // Servlet API 6.0
}
// Gdy obie klasy są dostępne, w projekcie mieszają się stare i nowe biblioteki.`) },
    29: { prompt: 'Zbuduj strony z mapy adres → tekst i wygeneruj pod / spis linków. Nazwy adresów pochodzą z danych, więc zabezpiecz je w HTML.', hint: 'Wzorzec "" to dokładnie adres /. Zamień &, < i cudzysłów.', solution: imp(...S_IMP, MAP, LHM, 'io.UncheckedIOException') + SERWER + TXT + `static String escape(String text) {
    return text.replace("&", "&amp;").replace("<", "&lt;").replace("\\"", "&quot;");
}

static class IndexServlet extends HttpServlet {
    private final Map<String, String> pages;

    IndexServlet(Map<String, String> pages) {
        this.pages = pages;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/html;charset=UTF-8");
        pages.forEach((path, title) -> {
            try {
                response.getWriter().println("<a href=\\"" + escape(request.getContextPath() + path) + "\\">" + escape(title) + "</a>");
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
        });
    }
}

` + main(`Map<String, String> pages = new LinkedHashMap<>();
pages.put("/buty", "Buty & kalosze");
pages.put("/promocja", "Cena < 50 zł");
try (Server server = new Server().add("", new IndexServlet(pages))) {
    pages.forEach((path, title) -> server.add(path, new TextServlet(title)));
    server.start();
    System.out.print(server.get("/"));
    System.out.println(server.get("/promocja")); // Cena < 50 zł: w text/plain bez zamiany
    System.out.println(server.send("GET", "/inne").statusCode()); // 404: "" nie łapie innych adresów
}
// <a href="/buty">Buty &amp; kalosze</a> oraz <a href="/promocja">Cena &lt; 50 zł</a>`) },
    30: { prompt: 'Przygotuj szablon na nowe projekty: UTF-8 dla całości, strona 404, /health, wykrywanie zajętego adresu i portu oraz pewne zamknięcie. Dołącz kontrolę po starcie.', hint: 'Połącz setThrowOnFailure(true), ErrorPage, setResponseCharacterEncoding() i AutoCloseable.', solution: imp(SV, RQ, RS, 'io.IOException', 'net.URI', 'net.http.HttpClient', 'net.http.HttpRequest', 'net.http.HttpResponse', 'nio.file.Files', 'nio.file.Path', 'util.Comparator', 'util.logging.Level', 'util.logging.Logger', 'util.stream.Stream', 'org.apache.catalina.Context', 'org.apache.catalina.LifecycleException', 'org.apache.catalina.startup.Tomcat', 'org.apache.tomcat.util.descriptor.web.ErrorPage') + TXT.replace('        response.setContentType("text/plain;charset=UTF-8");\n', '') + `static class App implements AutoCloseable {
    private static final Logger LOG = Logger.getLogger("org.apache");
    private final Tomcat tomcat = new Tomcat();
    private final Path folder = Files.createTempDirectory("aplikacja");
    private final Context context;

    App(int port) throws IOException {
        LOG.setLevel(Level.OFF); // w prawdziwym projekcie zostaw dziennik włączony
        tomcat.setBaseDir(folder.toString());
        tomcat.setPort(port);
        tomcat.getConnector().setThrowOnFailure(true);
        context = tomcat.addContext("", null);
        context.setRequestCharacterEncoding("UTF-8");
        context.setResponseCharacterEncoding("UTF-8");
        add("/health", new TextServlet("ok"));
        add("/blad-404", new TextServlet("Nie ma takiej strony"));
        ErrorPage missing = new ErrorPage();
        missing.setErrorCode(404);
        missing.setLocation("/blad-404");
        context.addErrorPage(missing);
    }

    App add(String path, HttpServlet servlet) {
        if (context.findServletMapping(path) != null) throw new IllegalArgumentException("zajęty adres " + path);
        Tomcat.addServlet(context, path, servlet);
        context.addServletMappingDecoded(path, path);
        return this;
    }

    int start() throws LifecycleException {
        tomcat.start();
        return tomcat.getConnector().getLocalPort();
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

static String get(int port, String path) throws IOException, InterruptedException {
    HttpResponse<String> response = HttpClient.newHttpClient().send(
            HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build(), HttpResponse.BodyHandlers.ofString());
    return response.statusCode() + " " + response.body();
}

` + main(`try (App app = new App(0).add("/buty", new TextServlet("Żółte kalosze"))) {
    int port = app.start();
    System.out.println(get(port, "/health")); // 200 ok
    System.out.println(get(port, "/buty")); // 200 Żółte kalosze
    System.out.println(get(port, "/nic")); // 404 Nie ma takiej strony
    try {
        app.add("/buty", new TextServlet("drugie"));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // zajęty adres /buty
    }
    try (App second = new App(port)) {
        second.start();
    } catch (LifecycleException e) {
        System.out.println("port jest zajęty");
    }
}
System.out.println("zamknięte");`) },
  },
  quiz: {
    1: Q('A', 'Skąd w projekcie Spring Boot biorą się klasy jakarta.servlet?', ['Z Tomcata dołączonego przez spring-boot-starter-web', 'Są częścią Javy 25', 'Z przeglądarki', 'Trzeba je skopiować z katalogu instalacyjnego Windows'], 'Artefakt tomcat-embed-core zawiera API i serwer. W samej Javie serwletów nie ma.'),
    2: Q('C', 'Czysty projekt Maven ma sam uruchamiać Tomcata. Co dodać?', ['Tylko jakarta.servlet-api', 'mysql-connector-j', 'tomcat-embed-core', 'Nic, bo Maven zna wszystkie serwery'], 'Samo API pozwoli skompilować serwlet, ale nie będzie czym go uruchomić.'),
    3: Q('C', 'Która wersja Tomcata przeszła na pakiet jakarta?', ['7', '9', '10', '12, razem z nową wersją przeglądarek'], 'Tomcat 9 to ostatni z javax.servlet. Większość zmian to nowe importy.'),
    4: Q('D', 'Serwlet importuje javax.servlet, a projekt ma Tomcata 10. Co zobaczysz?', ['Działa po restarcie', 'Ostrzeżenie w dzienniku', 'Kod 404', 'Błąd kompilacji: nie ma takiego pakietu'], 'Zmień import na jakarta.servlet i sprawdź biblioteki.'),
    5: Q('B', 'Katalog z setBaseDir() nie istnieje. Co zrobi Tomcat 10.1?', ['Rzuci wyjątek', 'Utworzy go', 'Użyje pulpitu', 'Będzie działał, ale wyłącznie dla jednego klienta'], 'Powstaną w nim pliki robocze. Podaj miejsce, w którym program może pisać.'),
    6: Q('B', 'Czemu port ustawia się przed start()?', ['Bo później metoda znika', 'Bo start() otwiera port', 'Bo port jest hasłem', 'Bo po starcie numer portu zna tylko przeglądarka'], 'Zmiana na działającym serwerze nie przeniesie otwartego gniazda.'),
    7: Q('D', 'Co znaczy addContext("", null)?', ['Aplikacja bez nazwy, wyłączona', 'Aplikacja z hasłem', 'Błąd, adres nie może być pusty', 'Aplikacja pod adresem głównym, bez folderu z plikami'], 'Pierwszy argument to adres aplikacji, a drugi folder ze stronami.'),
    8: Q('C', 'Serwlet jest dodany przez addServlet(), ale bez mapowania. Co z adresem /ceny?', ['200', '500', '404', 'Serwer sam dobierze adres według nazwy klasy'], 'Kontener zna serwlet, lecz żaden adres do niego nie prowadzi.'),
    9: Q('C', 'Czemu stop() umieszczać w finally?', ['Bo tak jest krócej', 'Bo inaczej kod się nie skompiluje', 'Żeby zadziałał też po wyjątku', 'Żeby serwer zatrzymał się przed pierwszym żądaniem'], 'Dodaj też destroy(), bo to ono zwalnia port. Jeszcze wygodniej jest w try z zasobem.'),
    10: Q('A', 'Czy klient może wejść pod nazwę serwletu z addServlet(context, "ceny", …)?', ['Nie, liczy się adres z mapowania', 'Tak, zawsze', 'Tak, po dodaniu .java', 'Tak, bo nazwa jest dopisywana do każdego adresu'], 'Nazwa łączy obiekt z adresem i pojawia się w dzienniku.'),
    11: Q('B', 'Co wypisze:', ['0', '-1', '8080', 'wyjątek'], 'Przed start() żaden port nie jest otwarty, więc metoda zwraca −1.', T('System.out.println(tomcat.getConnector().getLocalPort());')),
    12: Q('B', 'Co wypisze:', ['app', '/app', '""', 'wyjątek'], 'Tomcat sam dopisuje brakujący ukośnik do adresu aplikacji.', T('Context context = tomcat.addContext("app", null);\nSystem.out.println(context.getPath());')),
    13: Q('C', 'Co wypisze:', ['dodano', '/ceny', 'błąd', 'null'], 'Adres serwletu musi zaczynać się od ukośnika albo mieć postać *.xyz.', T('Context context = tomcat.addContext("", null);\nTomcat.addServlet(context, "ceny", "org.apache.catalina.servlets.DefaultServlet");\ntry {\n    context.addServletMappingDecoded("ceny", "ceny");\n    System.out.println("dodano");\n} catch (IllegalArgumentException e) {\n    System.out.println("błąd");\n}')),
    14: Q('D', 'Co wypisze:', ['dodano', '404', 'null', 'błąd'], 'Nie ma serwletu o nazwie „buty”, więc nie ma czego połączyć z adresem.', T('Context context = tomcat.addContext("", null);\ntry {\n    context.addServletMappingDecoded("/buty", "buty");\n    System.out.println("dodano");\n} catch (IllegalArgumentException e) {\n    System.out.println("błąd");\n}')),
    15: Q('C', 'Co wypisze:', ['a', 'błąd', 'b', 'null'], 'Drugie mapowanie tego samego adresu po cichu zastępuje pierwsze.', T('Context context = tomcat.addContext("", null);\nTomcat.addServlet(context, "a", "org.apache.catalina.servlets.DefaultServlet");\nTomcat.addServlet(context, "b", "org.apache.catalina.servlets.DefaultServlet");\ncontext.addServletMappingDecoded("/x", "a");\ncontext.addServletMappingDecoded("/x", "b");\nSystem.out.println(context.findServletMapping("/x"));')),
    16: Q('B', 'Co wypisze:', ['1', '0', 'null', '8080'], 'Nikt nie wywołał getConnector(), więc serwer nie ma żadnego portu.', T('tomcat.addContext("", null);\nSystem.out.println(tomcat.getService().findConnectors().length);')),
    17: Q('C', 'Co wypisze:', ['STARTED', 'null', 'NEW', 'STOPPED'], 'Obiekt powstał, ale nikt go jeszcze nie uruchomił.', T('System.out.println(tomcat.getServer().getState());')),
    18: Q('D', 'Co wypisze:', ['/ceny', 'ceny', '""', 'null'], 'Adresu nikt nie zajął. Przydaje się to do sprawdzenia konfliktu.', T('Context context = tomcat.addContext("", null);\nSystem.out.println(context.findServletMapping("/ceny"));')),
    19: Q('B', 'Kto odpowie na GET /api/ceny?', ['/api/*', '/api/ceny', '/', 'Kod 500'], 'Dokładny adres wygrywa z każdym wzorcem.', NAZWA('ta klasa działa pod nazwami i adresami: /api/ceny, /api/*, /'), { z: ['GET /api/ceny'], ...WZ({ '/api/ceny': '/api/ceny', '/api/*': '/api/*', '/': '/' }) }),
    20: Q('A', 'Kto odpowie na GET /api/raport.pdf?', ['/api/*', '*.pdf', '/', 'Oba naraz'], 'Początek adresu jest sprawdzany przed rozszerzeniem.', NAZWA('ta klasa działa pod nazwami i adresami: /api/*, *.pdf, /'), { z: ['GET /api/raport.pdf'], ...WZ({ '/api/*': '/api/*', '*.pdf': '*.pdf', '/': '/' }) }),
    21: Q('C', 'Kto odpowie na GET /api/v2/buty?', ['/', '/api/*', '/api/v2/*', '/api/v2'], 'Pasują dwa początki, a wygrywa dłuższy.', NAZWA('ta klasa działa pod nazwami i adresami: /api/*, /api/v2/*, /'), { z: ['GET /api/v2/buty'], ...WZ({ '/api/*': '/api/*', '/api/v2/*': '/api/v2/*', '/': '/' }) }),
    22: Q('A', 'Kto odpowie na GET /kontakt?', ['/', '/api/*', '*.pdf', 'Kod 404'], 'Ukośnik łapie wszystko, czego nie wziął żaden inny wzorzec.', NAZWA('ta klasa działa pod nazwami i adresami: /api/*, *.pdf, /'), { z: ['GET /kontakt'], ...WZ({ '/api/*': '/api/*', '*.pdf': '*.pdf', '/': '/' }) }),
    23: Q('D', 'Jaki kod dostanie GET /api-stare, gdy jest tylko /api/*?', ['200', '500', '405', '404'], 'Wzorzec obejmuje /api oraz adresy po /api/. Zbieżny początek słowa nie wystarczy.', NAZWA('adres: /api/*'), { z: ['GET /api-stare'], co: 'kod', ...WZ({ '/api/*': 'api' }) }),
    24: Q('B', 'Jaki kod dostanie GET /api, gdy jest tylko /api/*?', ['404', '200', '302', '405'], 'Wzorzec /api/* obejmuje także samo /api. Wtedy getPathInfo() to null.', NAZWA('adres: /api/*'), { z: ['GET /api'], co: 'kod', ...WZ({ '/api/*': 'api' }) }),
    25: Q('B', 'Co odpowie GET /buty/7?', ['/buty/7', '/7', '7', 'null'], 'pathInfo to część adresu dopasowana do gwiazdki, razem z ukośnikiem.', G('response.getWriter().print(request.getPathInfo());', '/buty/*'), { z: ['GET /buty/7'], map: { '/buty/*': 'PageServlet' } }),
    26: Q('A', 'Co odpowie GET /buty?', ['null', '/', '/buty', 'Pusty tekst'], 'Po /buty nic nie ma, więc pathInfo to null. split() bez sprawdzenia rzuci wyjątek.', G('response.getWriter().print(request.getPathInfo());', '/buty/*'), { z: ['GET /buty'], map: { '/buty/*': 'PageServlet' } }),
    27: Q('D', 'Co odpowie GET /buty/7?', ['/buty/7', '/7', 'null', '/buty'], 'servletPath to stała część wzorca, bez gwiazdki.', G('response.getWriter().print(request.getServletPath());', '/buty/*'), { z: ['GET /buty/7'], map: { '/buty/*': 'PageServlet' } }),
    28: Q('A', 'Co odpowie GET /plik.txt?', ['/plik.txt', '.txt', 'null', '/plik'], 'Przy wzorcu z rozszerzeniem cały adres jest w servletPath, a pathInfo to null.', G('response.getWriter().print(request.getServletPath());', '*.txt'), { z: ['GET /plik.txt'], map: { '*.txt': 'PageServlet' } }),
    29: Q('B', 'Co odpowie GET /szukaj/a%20b?', ['/a%20b', '/a b', '/ab', 'Kod 400'], 'getPathInfo() jest już zdekodowane. getRequestURI() pokazałoby %20.', G('response.getWriter().print(request.getPathInfo());', '/szukaj/*'), { z: ['GET /szukaj/a%20b'], map: { '/szukaj/*': 'PageServlet' } }),
    30: Q('D', 'Co odpowie GET /buty/7/opinie?', ['7', '3', 'opinie', '2'], 'Po usunięciu pierwszego ukośnika zostaje „7/opinie”, czyli dwie części.', G('String rest = request.getPathInfo().substring(1);\nresponse.getWriter().print(rest.split("/").length);', '/buty/*'), { z: ['GET /buty/7/opinie'], map: { '/buty/*': 'PageServlet' } }),
    31: Q('C', 'Serwer wystartował bez błędu, a połączenia są odrzucane. Co sprawdzić najpierw?', ['Kolor strony', 'Liczbę serwletów', 'Czy wywołano getConnector()', 'Czy klasa serwletu ma polską nazwę'], 'Bez Connectora nie ma portu. Drugi podejrzany to zajęty port bez setThrowOnFailure(true).'),
    32: Q('A', 'Port 8080 jest zajęty. Co zrobi osadzony Tomcat z setThrowOnFailure(true)?', ['start() rzuci LifecycleException', 'Wybierze 8081', 'Wyłączy tamten program', 'Poczeka, aż poprzedni program zwolni port'], 'Domyślnie milczy i program wygląda na zdrowy.'),
    33: Q('B', 'Do czego służy tomcat.getServer().await()?', ['Opóźnia start o sekundę', 'Trzyma main(), aż serwer ma się zatrzymać', 'Czeka na pierwsze żądanie', 'Wysyła klientom informację o przerwie w pracy'], 'W teście jest zbędne: robisz żądania i zatrzymujesz serwer.'),
    34: Q('C', 'Po tomcat.stop() wywołujesz start(). Czemu /ceny daje 404?', ['Port się zmienił', 'Przeglądarka zapamiętała błąd', 'stop() usunął zarejestrowane serwlety', 'Bo Tomcat pozwala na tylko jeden start w ciągu dnia'], 'Zarejestruj je ponownie albo zbuduj nowy obiekt Tomcat. Po destroy() start() rzuci wyjątek.'),
    35: Q('C', 'Czym różnią się Context i Connector?', ['Niczym', 'Context to port', 'Connector to port, a Context to aplikacja', 'Connector to baza, a Context to jej tabela'], 'Jeden serwer może mieć kilka portów i kilka aplikacji.'),
    36: Q('A', 'Dwie aplikacje z tym samym adresem "" na jednym serwerze. Co się stanie?', ['Druga zostanie odrzucona wyjątkiem', 'Połączą się', 'Będą działać na zmianę', 'Druga dostanie adres z kolejnym numerem'], 'Adres aplikacji musi być niepowtarzalny.'),
    37: Q('C', 'WAR na firmowy serwer. Jaki zakres dla jakarta.servlet-api?', ['compile', 'test', 'provided', 'runtime, żeby biblioteka trafiła do pliku WAR'], 'Potrzebne przy kompilacji, a przy działaniu da je serwer.'),
    38: Q('A', 'Program z osadzonym Tomcatem ma tomcat-embed-core z zakresem provided. Skutek?', ['W gotowym JAR-ze zabraknie serwera', 'Będzie szybszy', 'Nic się nie zmieni', 'Maven zamieni program na plik WAR'], 'W IDE może działać, a na serwerze da NoClassDefFoundError.'),
    39: Q('B', 'Zakres test dla tomcat-embed-core ma sens, gdy:', ['Piszesz WAR', 'Tomcat jest używany tylko w testach', 'Chcesz przyspieszyć produkcję', 'Program główny uruchamia serwer z klasy Main'], 'Biblioteka nie trafi wtedy do gotowego programu.'),
    40: Q('D', 'Dodałeś zależność w pom.xml, a IDE nie widzi klas. Co zrobić?', ['Zmienić nazwę projektu', 'Usunąć pom.xml', 'Dopisać import java.*', 'Odświeżyć projekt Maven'], 'Sprawdź też literówki w nazwie i to, czy plik się pobrał.'),
    41: Q('B', 'Które polecenie pokaże, skąd wzięła się biblioteka?', ['mvn clean', 'mvn dependency:tree', 'java -version', 'git status uruchomione w folderze projektu'], 'Zobaczysz np., że tomcat-embed-core przyszedł przez spring-boot-starter-web.'),
    42: Q('B', 'Drzewo zależności pokazuje javax.servlet-api i jakarta.servlet-api. Co to znaczy?', ['Wszystko w porządku', 'Jakaś biblioteka jest ze starego świata', 'Projekt ma dwa serwery', 'Maven pobrał kopię zapasową na wypadek awarii'], 'Znajdź ją i podnieś do wersji dla Jakarta EE.'),
    43: Q('D', 'Czy podawać wersję Tomcata w projekcie Spring Boot?', ['Tak, zawsze', 'Tak, w każdym pliku', 'Tak, wersję z przeglądarki', 'Zwykle nie, dobiera ją Spring Boot'], 'Wyjątek: pilna poprawka bezpieczeństwa. Wtedy ustaw właściwość tomcat.version.'),
    44: Q('C', 'Jak podać UTF-8 dla wszystkich serwletów w jednym miejscu?', ['W nazwie projektu', 'W każdym print()', 'context.setResponseCharacterEncoding("UTF-8")', 'Zapisać wszystkie pliki .java jeszcze raz'], 'Pojedynczy serwlet nadal może ustawić inne.'),
    45: Q('D', 'Formularz wysyła „Żaneta”, a getParameter() daje krzaczki. Co ustawić?', ['Kodowanie odpowiedzi', 'Port 443', 'Nazwę serwletu', 'Kodowanie żądania na UTF-8'], 'request.setCharacterEncoding("UTF-8") przed pierwszym odczytem albo raz dla aplikacji.'),
    46: Q('C', 'request.setCharacterEncoding() wywołano po getParameter(). Skutek?', ['Zadziała', 'Rzuci wyjątek', 'Nic nie zmieni, dane już odczytano', 'Zmieni kodowanie dopiero w następnym żądaniu'], 'Pierwszy odczyt rozkodowuje cały formularz.'),
    47: Q('D', 'DefaultServlet w osadzonym Tomcacie podaje styl.css bez typu. Czemu?', ['CSS jest zabroniony', 'Plik jest za krótki', 'Brakuje polskich liter', 'addContext() nie zna typów plików'], 'Dodaj addMimeMapping("css", "text/css") albo użyj addWebapp().'),
    48: Q('A', 'Co robi serwlet DefaultServlet na adresie „/”?', ['Podaje pliki z folderu aplikacji', 'Wyłącza inne serwlety', 'Zapisuje dziennik', 'Tłumaczy adresy na nazwy klas serwletów'], 'W zwykłym Tomcacie jest włączony domyślnie, w addContext() dodajesz go sam.'),
    49: Q('B', 'Dodajesz własny serwlet na „/” i przestały działać obrazki. Czemu?', ['Obrazki są za duże', 'Zastąpił serwlet podający pliki', 'Przeglądarka je zgubiła', 'Tomcat nie obsługuje obrazków i serwletów naraz'], 'Zajmij konkretny adres, np. /api/*, albo zostaw pliki pod osobnym wzorcem.'),
    50: Q('B', 'Czym różni się wzorzec „/*” od „/”?', ['Niczym', '„/*” wygrywa także z rozszerzeniami, np. *.jsp', '„/” obejmuje mniej, bo tylko stronę główną', '„/*” działa wyłącznie w filtrach'], '„/*” to dopasowanie początku, sprawdzane wcześniej. „/” dostaje to, co zostało.'),
    51: Q('D', 'Jaki wzorzec obejmie dokładnie stronę główną i nic więcej?', ['/', '/*', '*', 'Pusty tekst ""'], '„/” łapie wszystkie nieobsłużone adresy, więc nie zobaczysz 404.'),
    52: Q('C', 'Czy /api/*.json to poprawny sposób na pliki json w /api?', ['Tak', 'Tak, od Tomcata 10', 'Nie, gwiazdka działa tylko na końcu lub jako *.json', 'Nie, trzeba napisać /api/%.json'], 'Taki wzorzec będzie zwykłym tekstem. Weź /api/* i sprawdź końcówkę w kodzie.'),
    53: Q('B', 'Jak obsłużyć adres /buty/{numer}?', ['Mapowaniem /buty/{numer}', 'Mapowaniem /buty/* i getPathInfo()', 'Osobnym serwletem dla każdego numeru', 'Adresem /buty?numer, bo innych nie da się zrobić'], 'Zapis z klamrami zna Spring, a nie serwlety.'),
    54: Q('D', 'getPathInfo() zwraca „/7”. Jak dostać liczbę?', ['parseInt("/7")', 'charAt(0)', 'length()', 'parseInt(pathInfo.substring(1))'], 'Wcześniej sprawdź null i czy to cyfry, a zły adres zamień na 404.'),
    55: Q('D', 'Adres zawiera „../”. Czemu to groźne w programie, który sam otwiera pliki?', ['Jest za krótki', 'Java go nie zna', 'Spowalnia dysk', 'Może wyjść poza folder strony'], 'DefaultServlet się pilnuje. We własnym kodzie sprawdź normalize() i startsWith(folder).'),
    56: Q('D', 'Co wypisze:', ['/www/a.txt', 'a.txt', '/www', '/sekret.txt'], 'normalize() cofa się o folder dla „..”, więc wynik jest już poza /www.', 'public class Main {\n    public static void main(String[] args) {\n        String path = java.net.URI.create("/www/../sekret.txt").normalize().getPath();\n        System.out.println(path);\n    }\n}'),
    57: Q('A', 'Własna strona 404 w osadzonym Tomcacie. Czego użyć?', ['context.addErrorPage()', 'tomcat.set404()', 'Klasy HttpClient', 'Pliku 404.html na pulpicie administratora'], 'ErrorPage łączy kod lub wyjątek z adresem Twojej strony.'),
    58: Q('A', 'setStatus(404) i sendError(404). Które pokaże własną stronę błędu?', ['sendError(404)', 'setStatus(404)', 'Oba', 'Żadne, strona błędu działa tylko dla kodu 500'], 'setStatus() zmienia sam kod i wysyła to, co napisałeś.'),
    59: Q('B', 'Ile serwletów może mieć jedna nazwa w aplikacji?', ['Dowolnie dużo', 'Jeden', 'Dwa', 'Tyle, ile jest adresów w mapowaniu'], 'Drugi o tej samej nazwie kończy się IllegalArgumentException.'),
    60: Q('A', 'Ile adresów może mieć jeden serwlet?', ['Dowolnie wiele', 'Jeden', 'Dwa', 'Tyle, ile ma metod doXxx w swojej klasie'], 'Każde addServletMappingDecoded() dodaje kolejny.'),
    61: Q('D', 'Test A i test B startują Tomcata na 8080 w tym samym czasie. Co lepsze?', ['Dodać sleep()', 'Uruchamiać je w nocy', 'Wyłączyć jeden test', 'Port 0 w obu testach'], 'Każdy dostanie własny wolny port i mogą działać naraz.'),
    62: Q('B', '30 testów uruchamia 30 serwerów i trwa to długo. Co poprawić?', ['Usunąć testy', 'Jeden serwer dla całej klasy testów', 'Zmienić port', 'Dodać więcej wątków do każdego z serwerów'], 'Pilnuj tylko, by testy nie zostawiały po sobie danych.'),
    63: Q('D', 'Po co testować przez prawdziwy serwer, skoro można wywołać doGet()?', ['Bo jest szybciej', 'Bo doGet() jest prywatne', 'Bo tak każe Java', 'Sprawdzasz też adres, kodowanie i nagłówki'], 'Literówka w mapowaniu wyjdzie tylko przez HTTP.'),
    64: Q('D', 'Test przechodzi w IDE, a na serwerze nie ma klasy Tomcat. Gdzie szukać?', ['W HTML', 'W nazwie testu', 'W przeglądarce', 'W zakresie zależności'], 'provided albo test nie trafiają do gotowego programu.'),
    65: Q('C', 'Zapisujesz port 8080 w pięciu klasach. Co lepsze?', ['Zapisać go w dziesięciu', 'Użyć 80', 'Jedno miejsce lub zmienna środowiska', 'Losować go przy każdym żądaniu klienta'], 'Zmiana portu nie może wymagać szukania po całym kodzie.'),
    66: Q('C', 'Folder „tomcat.8080” pojawił się w projekcie. Skąd?', ['To wirus', 'Z Mavena', 'Z braku setBaseDir()', 'Zrobiła go przeglądarka podczas pobierania strony'], 'Ustaw własne miejsce, np. target/tomcat, i nie dodawaj go do repozytorium.'),
    67: Q('A', 'Które pliki dodać do repozytorium?', ['src i pom.xml', 'target', 'Folder roboczy Tomcata', 'Zbudowany JAR razem z dziennikami serwera'], 'Resztę da się odtworzyć poleceniem mvn package.'),
    68: Q('A', 'Gdzie w projekcie Maven leży klasa serwletu?', ['src/main/java', 'src/main/webapp', 'src/test/java', 'target/classes, obok skompilowanych plików'], 'W src/main/webapp leżą strony i WEB-INF dla aplikacji WAR.'),
    69: Q('D', 'Gdzie w projekcie WAR położyć logo.png?', ['src/main/java', 'src/main/webapp/WEB-INF', 'pom.xml', 'src/main/webapp'], 'W WEB-INF byłoby ukryte przed przeglądarką.'),
    70: Q('B', 'Jaki packaging w pom.xml da plik do wgrania na zewnętrzny Tomcat?', ['jar', 'war', 'zip', 'servlet, czyli typ dla aplikacji webowych'], 'Domyślna wartość to jar. Bez zmiany Maven nie ułoży plików w WEB-INF.'),
    71: Q('A', 'Zwykły mvn package robi JAR bez Tomcata w środku. Co z uruchomieniem?', ['java -jar nie znajdzie klas serwera', 'Zadziała', 'Tomcat pobierze się sam', 'Java zapyta o adres serwera do pobrania'], 'Potrzebna jest wtyczka, np. maven-shade-plugin albo spring-boot-maven-plugin.'),
    72: Q('D', 'Co musi mieć JAR, by działało java -jar?', ['Plik index.html', 'Plik web.xml', 'Nazwę main.jar', 'Main-Class w manifeście'], 'Wtyczka Mavena wpisze go za Ciebie, gdy podasz nazwę klasy.'),
    73: Q('A', 'Dodajesz mapowanie w działającym serwerze. Co się stanie?', ['Adres zacznie działać od razu', 'Wyjątek', 'Trzeba restartu', 'Adres zadziała dopiero dla nowych użytkowników'], 'Wygodne w narzędziach. W zwykłej aplikacji konfiguruj wszystko przed startem.'),
    74: Q('D', 'Co jest złego w „catch (Exception e) { }” wokół tomcat.start()?', ['Nic', 'Kod jest za krótki', 'Tomcat tego zabrania', 'Program udaje, że działa'], 'Wypisz przyczynę i zakończ program. Awaria przy starcie powinna być głośna.'),
    75: Q('A', 'Serwer ma działać do Ctrl+C. Gdzie posprzątać?', ['W Runtime.addShutdownHook()', 'W doGet()', 'W konstruktorze serwletu', 'W pierwszej linii main(), zanim serwer ruszy'], 'Hook zadziała też przy docker stop. Nie zadziała po nagłym zabiciu procesu.'),
    76: Q('B', 'Czemu nie wywołać tomcat.stop() wprost z doPost()?', ['Metoda jest prywatna', 'stop() czeka na zakończenie tego żądania', 'POST nie ma wątku', 'Kompilator zabrania używać Tomcata w serwlecie'], 'Daj sygnał, np. przez CountDownLatch, a zatrzymaj z innego wątku.'),
    77: Q('D', 'Na jakim adresie uruchomić narzędzie tylko dla siebie?', ['0.0.0.0', 'Publicznym', 'Dowolnym', '127.0.0.1'], 'setProperty("address", "127.0.0.1") w Connectorze. Inni w sieci się nie połączą.'),
    78: Q('C', 'Kiedy wystarczy HttpServer z samej Javy?', ['Dla dużego sklepu', 'Dla aplikacji WAR', 'Dla prostego adresu bez serwletów', 'Dla systemu z sesjami, filtrami i logowaniem'], 'Nie ma sesji, filtrów ani stron błędów. Za to nie potrzebuje zależności.'),
    79: Q('B', 'Co Spring Boot robi za Ciebie przy starcie?', ['Pisze serwlety biznesowe', 'Tworzy Tomcata, Context i mapowanie „/”', 'Projektuje bazę', 'Wymyśla adresy na podstawie nazw metod klasy'], 'To te same kroki, które robisz tu ręcznie.'),
    80: Q('B', '„Web server failed to start. Port 8080 was already in use”. Co zrobić?', ['Zainstalować Javę ponownie', 'Zatrzymać drugi program lub zmienić port', 'Usunąć pom.xml', 'Dodać drugi serwlet na tym samym adresie'], 'Często to poprzednie uruchomienie tej samej aplikacji w IDE.'),
    81: Q('C', 'Co wypisze:', ['jar', 'provided', 'compile', 'null'], 'W pom.xml brak <scope> oznacza compile. Tu mówi o tym wartość domyślna mapy.', P('Map<String, String> dependency = Map.of("artifactId", "tomcat-embed-core");\nSystem.out.println(dependency.getOrDefault("scope", "compile"));')),
    82: Q('C', 'Co wypisze:', ['7', '["7"]', '[, 7]', '[/, 7]'], 'Tekst zaczyna się od ukośnika, więc pierwsza część jest pusta.', P('System.out.println(Arrays.toString("/7".split("/")));')),
    83: Q('C', 'Co wypisze:', ['true', '/api', 'false', 'null'], '„/api-stare” nie zaczyna się od „/api/”. Bez ukośnika na końcu wynik byłby mylący.', P('System.out.println("/api-stare".startsWith("/api/"));')),
    84: Q('D', 'Co wypisze:', ['pdf', 'raport', 'stary.pdf', '.pdf'], 'lastIndexOf() znajduje ostatnią kropkę, więc końcówka jest dobra mimo dwóch kropek.', P('String file = "raport.stary.pdf";\nSystem.out.println(file.substring(file.lastIndexOf(\'.\')));')),
    85: Q('A', 'Jaki kod dostanie GET /buty/abc?', ['404', '500', '200', '400'], 'Tekst nie jest numerem, więc serwlet sam odpowiada „nie ma takich butów”.', G('String id = request.getPathInfo().substring(1);\nif (!id.matches("\\\\d+")) {\n    response.sendError(HttpServletResponse.SC_NOT_FOUND);\n    return;\n}\nresponse.getWriter().print("buty " + id);', '/buty/*'), { z: ['GET /buty/abc'], co: 'kod', map: { '/buty/*': 'PageServlet' } }),
    86: Q('A', 'Jaki kod dostanie GET /buty?', ['500', '404', '200', '400'], 'pathInfo to null, a substring() na null rzuca wyjątek. Najpierw sprawdź null.', G('String id = request.getPathInfo().substring(1);\nresponse.getWriter().print("buty " + id);', '/buty/*'), { z: ['GET /buty'], co: 'kod', map: { '/buty/*': 'PageServlet' } }),
    87: Q('A', 'Kto odpowie na GET /?', ['Pusty', 'Domyślny', 'Kod 404', 'Oba'], 'Wzorzec "" pasuje dokładnie do strony głównej i wygrywa z „/”.', NAZWA('nazwa „Pusty” ma adres "", a „Domyślny” ma adres /'), { z: ['GET /'], co: 'zawiera:Pusty', ...WZ({ '': 'Pusty', '/': 'Domyslny' }) }),
    88: Q('A', 'Zmieniasz Tomcata na Jetty. Które linie projektu się zmienią?', ['Uruchomienie serwera', 'Każdy doGet()', 'Wszystkie strony HTML', 'Nazwy wszystkich klas i pakietów w projekcie'], 'Serwlety korzystają z jakarta.servlet, więc zostają.'),
    89: Q('A', 'Jaką nazwę dać serwletowi w addServlet()?', ['Krótką i mówiącą, np. „ceny”', 'Dowolny losowy tekst', 'Pusty tekst', 'Pełny adres strony razem z domeną i portem'], 'Zobaczysz ją w dzienniku przy błędzie.'),
    90: Q('A', 'Serwlet potrzebuje klasy PriceService. Jak ją podać w osadzonym Tomcacie?', ['Przez konstruktor', 'Przez adres URL', 'Przez nazwę serwletu', 'Nie da się, serwlet musi mieć pusty konstruktor'], 'Sam tworzysz obiekt i podajesz go do addServlet(). Pusty konstruktor jest potrzebny, gdy tworzy go kontener.'),
    91: Q('D', 'Kiedy serwlet musi mieć konstruktor bez parametrów?', ['Zawsze', 'Nigdy', 'Gdy ma doPost()', 'Gdy tworzy go kontener, np. z @WebServlet'], 'Kontener nie wie, co wpisać w parametry.'),
    92: Q('A', 'Folder WEB-INF w projekcie. Co w nim trzymać?', ['Pliki, których klient nie ma widzieć', 'Obrazki strony', 'Kod źródłowy', 'Kopie zapasowe udostępniane do pobrania'], 'Np. web.xml i szablony stron. Wejście pod taki adres daje 404.'),
    93: Q('C', 'Kontener zgłasza NoClassDefFoundError: javax/servlet/Filter. Co to?', ['Brak pliku HTML', 'Zły port', 'Biblioteka dla starego Tomcata', 'Filtr, który nie ma żadnego adresu w mapowaniu'], 'Twój kod może już być dobry. Szukaj zależności, która używa javax.'),
    94: Q('B', 'Czemu warto ustalić wersje zależności w pom.xml?', ['Żeby plik był dłuższy', 'Żeby każdy budował to samo', 'Bo Java tego wymaga', 'Żeby Maven nie musiał niczego pobierać z sieci'], 'Inaczej kolega może dostać inną wersję i inny błąd.'),
    95: Q('B', 'Pojawiła się luka w Tomcacie 10.1.x. Co jest najprostsze w projekcie z osadzonym serwerem?', ['Zmienić port', 'Podnieść wersję, uruchomić testy, wdrożyć', 'Przepisać serwlety', 'Poczekać, aż poprawi to system operacyjny'], 'Małe aktualizacje w obrębie 10.1 zwykle nie wymagają zmian w kodzie.'),
    96: Q('C', 'Który zestaw wystarczy na start projektu?', ['Tomcat, Docker, Kafka', 'Sam plik HTML', 'pom.xml, klasa serwletu, klasa z main()', 'Osobny serwer, baza, pośrednik i trzy środowiska'], 'Resztę dokładaj, gdy pojawi się potrzeba.'),
    97: Q('C', 'Rekrutacja: „w jakiej kolejności kontener wybiera serwlet?”', ['W kolejności dodania', 'Alfabetycznie', 'Dokładny, najdłuższy początek, rozszerzenie, domyślny', 'Najpierw domyślny, potem reszta według długości'], 'Kolejność w kodzie nie ma znaczenia.'),
    98: Q('C', 'Rekrutacja: „czym różni się servletPath od pathInfo?”', ['To to samo', 'pathInfo zawiera domenę', 'servletPath to część wzorca, pathInfo to reszta', 'servletPath zawiera parametry po znaku zapytania'], 'Podaj przykład: /buty/* i /buty/7 dają „/buty” oraz „/7”.'),
    99: Q('D', 'Rekrutacja: „co daje zakres provided?”', ['Szybsze pobieranie', 'Bibliotekę tylko dla testów', 'Kopię w każdym module', 'Jest przy kompilacji, a w działaniu daje ją serwer'], 'Typowy przykład to servlet-api w aplikacji WAR.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Tomcat sam znajdzie serwlety i adresy', 'Port, aplikacja, serwlet, adres i pewne zamknięcie', 'Kolejność mapowań decyduje o wyborze serwletu', 'Serwer bez błędu przy starcie zawsze ma port'], 'Każdy z tych kroków łatwo pominąć, więc zamknij je w jednej klasie.'),
  },
  grafiki: [
    { plik: 'q-brak-portu', pytania: [31, 32, 16], svg: ['warstwy', { title: 'Start bez błędu, a strony nie ma',
      alt: 'Brak getConnector: połączenie odrzucone. Zajęty port: odpowiada inny program. Brak mapowania: 404.',
      rows: [{ name: 'brak getConnector()', desc: 'nikt nie otworzył portu', tag: 'odmowa', tone: 'no' }, { name: 'zajęty port', desc: 'odpowiada poprzedni program', tag: 'stara strona', tone: 'vio' }, { name: 'brak mapowania', desc: 'serwer działa, adresu nie zna', tag: '404', tone: 'host' }, { name: 'wszystko ustawione', desc: 'port, aplikacja, serwlet, adres', tag: '200', tone: 'ok' }], note: 'setThrowOnFailure(true) zamieni drugi przypadek w wyjątek.' }] },
    { plik: 'q-czesci', pytania: [25, 26, 27, 98], svg: ['warstwy', { title: '/sklep/buty/7 i wzorzec /buty/*',
      alt: 'Adres dzieli się na contextPath /sklep, servletPath /buty i pathInfo /7. Dla /sklep/buty pathInfo to null.',
      rows: [{ name: 'getContextPath()', desc: 'adres aplikacji', tag: '/sklep', tone: 'net' }, { name: 'getServletPath()', desc: 'stała część wzorca', tag: '/buty', tone: 'ok' }, { name: 'getPathInfo()', desc: 'to, co trafiło w gwiazdkę', tag: '/7', tone: 'vio' }, { name: 'dla /sklep/buty', desc: 'getPathInfo() nie ma czego podać', tag: 'null', tone: 'no' }], note: 'Zawsze sprawdź null, zanim użyjesz substring() lub split().' }] },
    { plik: 'q-zakres', pytania: [37, 38, 39, 99], svg: ['warstwy', { title: 'Gdzie trafi biblioteka?',
      alt: 'compile: kompilacja, testy, gotowy plik. provided: kompilacja i testy, bez gotowego pliku. test: tylko testy.',
      rows: [{ name: 'compile', desc: 'kompilacja, testy i gotowy plik', tag: 'własny serwer', tone: 'ok' }, { name: 'provided', desc: 'kompilacja i testy, w pliku jej nie ma', tag: 'WAR', tone: 'net' }, { name: 'test', desc: 'tylko testy', tag: 'same testy', tone: 'vio' }], note: 'Program z Tomcatem w środku potrzebuje compile.' }] },
    { plik: 'q-gwiazdka', pytania: [50, 51, 52], svg: ['warstwy', { title: 'Cztery podobne wzorce',
      alt: 'Pusty tekst to tylko strona główna. Ukośnik to wszystko nieobsłużone. Ukośnik gwiazdka to wszystko, także pliki jsp. Gwiazdka kropka json to końcówka.',
      rows: [{ name: '""', desc: 'dokładnie adres /', tag: 'strona główna', tone: 'ok' }, { name: '/', desc: 'to, czego nikt inny nie wziął', tag: 'reszta', tone: 'net' }, { name: '/*', desc: 'wszystko, przed rozszerzeniami', tag: 'zachłanny', tone: 'no' }, { name: '*.json', desc: 'dowolny folder, taka końcówka', tag: 'rozszerzenie', tone: 'vio' }], note: '/api/*.json nie zadziała jak wzorzec.' }] },
    { plik: 'q-sprzatanie', pytania: [9, 61], svg: ['przeplyw', { title: 'Test się wywrócił. Co z serwerem?',
      alt: 'start, test rzuca wyjątek, bez finally serwer dalej zajmuje port, z finally stop i destroy zwalniają port.',
      steps: [{ code: 'start()', lines: ['port', 'otwarty'], tone: 'net' }, { code: 'test', lines: ['rzuca', 'wyjątek'], tone: 'vio' }, { code: 'bez finally', lines: ['serwer działa,', 'port zajęty'], tone: 'no' }, { code: 'z finally', lines: ['stop(), destroy()', 'port wolny'], tone: 'ok' }],
      note: 'try (Server server = …) robi to samo krócej.' }] },
  ],
};
