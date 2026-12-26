// 07/16 adnotacje serwletow: prawdziwe skanowanie klas, konflikty, web.xml, role, wlasny skaner
const { imp, main, Q, wciecie } = require('./_07_wspolne.cjs');
const ZNANE = ['jakarta.servlet.annotation.WebFilter', 'jakarta.servlet.annotation.WebInitParam', 'jakarta.servlet.annotation.WebListener', 'jakarta.servlet.annotation.WebServlet', 'jakarta.servlet.http.HttpServlet', 'jakarta.servlet.http.HttpServletRequest', 'jakarta.servlet.http.HttpServletResponse',
  'io.IOException', 'lang.annotation.Retention', 'lang.annotation.RetentionPolicy', 'net.URI', 'net.http.HttpClient', 'net.http.HttpRequest', 'net.http.HttpResponse', 'nio.file.Files', 'nio.file.Path', 'util.ArrayList', 'util.Arrays', 'util.Comparator', 'util.HashMap', 'util.HashSet', 'util.List', 'util.Map', 'util.Set', 'util.TreeMap', 'util.logging.Level', 'util.logging.Logger', 'util.stream.Stream',
  'org.apache.catalina.Context', 'org.apache.catalina.LifecycleException', 'org.apache.catalina.startup.Tomcat', 'javax.tools.ToolProvider'];
const auto = (kod) => imp(...ZNANE.filter((z) => new RegExp(`\\b${z.split('.').pop()}\\b`).test(kod.replace(/"""[\s\S]*?"""/g, '')))) + kod;
const APKA = `// zapisuje źródła, kompiluje je do WEB-INF/classes i uruchamia jak zwykłą aplikację WAR
static class Server implements AutoCloseable {
    private static final Logger LOG = Logger.getLogger("org.apache");
    private static final String IMPORTS = "import jakarta.servlet.*; import jakarta.servlet.http.*; import jakarta.servlet.annotation.*; import java.io.*; ";
    final Tomcat tomcat = new Tomcat();
    final Context context;
    private final Path folder = Files.createTempDirectory("tomcat");

    Server(boolean scan, String webXml, String... sources) throws IOException {
        LOG.setLevel(Level.OFF);
        Path classes = Files.createDirectories(folder.resolve("app/WEB-INF/classes"));
        for (String source : sources) {
            String name = source.replaceAll("(?s).*?class (\\\\w+).*", "$1");
            Path file = Files.writeString(folder.resolve(name + ".java"), IMPORTS + source);
            int errors = ToolProvider.getSystemJavaCompiler().run(null, null, null, "-proc:none", "-cp",
                    System.getProperty("java.class.path") + java.io.File.pathSeparator + classes, "-d", classes.toString(), file.toString());
            if (errors != 0) throw new IllegalArgumentException("nie kompiluje się: " + name);
        }
        if (webXml != null) Files.writeString(folder.resolve("app/WEB-INF/web.xml"), webXml);
        tomcat.setBaseDir(folder.toString());
        tomcat.setPort(0);
        tomcat.setAddDefaultWebXmlToWebapp(false); // bez obsługi JSP
        String app = folder.resolve("app").toAbsolutePath().toString();
        context = scan ? tomcat.addWebapp("", app) : tomcat.addContext("", app); // tylko addWebapp() szuka adnotacji
    }

    Server start() throws LifecycleException {
        tomcat.getConnector();
        tomcat.start();
        return this;
    }

    HttpResponse<String> send(String method, String path) throws IOException, InterruptedException {
        URI address = URI.create("http://localhost:" + tomcat.getConnector().getLocalPort() + path);
        return HttpClient.newHttpClient().send(HttpRequest.newBuilder(address).method(method, HttpRequest.BodyPublishers.noBody()).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    String get(String path) throws IOException, InterruptedException { // kod i treść, a dla błędu sam kod
        HttpResponse<String> response = send("GET", path);
        return response.statusCode() + (response.statusCode() == 200 ? " " + response.body() : "");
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
const S = (kod, ...klocki) => auto(APKA + klocki.join('') + kod);
// zrodlo serwletu jako tekst w kodzie Javy
const T = (n, src) => `static final String ${n} = """\n${wciecie(src, 8)}\n        """;\n\n`;
const DO = (b, m = 'doGet') => `protected void ${m}(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {\n${wciecie(b, 4)}\n}`;
const SV = (an, n, b, pola) => `${an}\npublic class ${n} extends HttpServlet {\n${wciecie((pola ? pola + '\n\n' : '') + DO(b), 4)}\n}`;
const FI = (an, n, b, pola) => `${an}\npublic class ${n} extends HttpFilter {\n${wciecie((pola ? pola + '\n\n' : '') + `protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws IOException, ServletException {\n${wciecie(b, 4)}\n}`, 4)}\n}`;
const P = (t) => `response.getWriter().print(${t});`;
const XML = (body, attr = '') => T('WEB_XML', `<web-app xmlns="https://jakarta.ee/xml/ns/jakartaee" version="6.0"${attr}>\n${body}</web-app>`);
const ANN = (body, klasy, ex = '') => `import jakarta.servlet.annotation.*;\nimport jakarta.servlet.http.HttpServlet;\nimport java.util.*;\n\npublic class Main {\n${wciecie(klasy, 4)}\n\n    public static void main(String[] args)${ex} {\n${wciecie(body, 8)}\n    }\n}`;
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Nowy serwlet kiedyś oznaczał osiem linii w `web.xml`. Dziś wystarczy jedna nad klasą: `@WebServlet("/konto")`. Skąd serwer o niej wie? Co, gdy dwie klasy chcą ten sam adres? I czemu czasem adnotacja nic nie robi? Sprawdzisz to na prawdziwej aplikacji.' },
    { naglowek: 'Deklaratywna rejestracja: @WebServlet, @WebFilter, @WebListener', nowyNaglowek: 'Trzy metki', tekst: '- `@WebServlet` podaje adres serwletu.\n- `@WebFilter` podaje adresy, których pilnuje filtr.\n- `@WebListener` mówi: zawołaj mnie przy zdarzeniach.\n\nPrzy starcie serwer przegląda klasy, znajduje metki i sam robi rejestrację.' },
    { naglowek: 'Adnotacje jak metka z instrukcją zamiast ręcznego montażu', nowyNaglowek: 'Metka na walizce', tekst: 'Metka nie przenosi walizki. Mówi tylko, dokąd ma trafić. Musi ją jeszcze ktoś przeczytać. Tak samo adnotacja sama niczego nie uruchamia. Jeśli serwer nie szuka metek, walizka zostaje na podłodze i nikt nie zgłasza błędu.' },
    { naglowek: 'Deklaratywne vs programowe: te same efekty, inny mechanizm', nowyNaglowek: 'Od klasy do strony', tekst: 'Cztery kroki przy starcie:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Co serwer robi z adnotacją?',
      alt: 'Tomcat czyta pliki class z WEB-INF, znajduje @WebServlet, zapisuje adres, a przy pierwszym żądaniu tworzy obiekt.',
      steps: [{ code: 'pliki .class', lines: ['WEB-INF/classes', 'i WEB-INF/lib'], tone: 'net' }, { code: '@WebServlet', lines: ['szuka', 'metek'], tone: 'vio' }, { code: '/konto', lines: ['zapisuje', 'adres'], tone: 'host' }, { code: 'obiekt', lines: ['przy pierwszym', 'żądaniu'], tone: 'ok' }], note: 'Dlatego błąd w adresie widać przy starcie, a błąd konstruktora dopiero po wejściu na stronę.' }] } },
    { naglowek: 'Odczyt adnotacji przez refleksję', nowyNaglowek: 'Praktyka: serwlet z ustawieniami', tekst: 'Jeden adres wpisz wprost. Przy większej liczbie ustawień użyj nazw:', kod: `@WebServlet("/konto")                                // to samo co urlPatterns = "/konto"
public class AccountServlet extends HttpServlet { }

@WebServlet(
        name = "cennik",
        urlPatterns = {"/cennik", "/cennik/*"},
        initParams = @WebInitParam(name = "waluta", value = "PLN"),
        loadOnStartup = 1)                           // utwórz przy starcie, a nie przy pierwszym kliencie
public class PriceServlet extends HttpServlet {
    @Override
    public void init() throws ServletException {
        String currency = getInitParameter("waluta");
    }
}` },
    { naglowek: 'Ręczna rejestracja zgodna z adnotacją', nowyNaglowek: 'Praktyka: filtr i listener', tekst: 'Klasy muszą być publiczne i mieć publiczny konstruktor bez parametrów:', kod: `@WebFilter(
        filterName = "logowanie",
        urlPatterns = "/konto/*",
        dispatcherTypes = {DispatcherType.REQUEST, DispatcherType.FORWARD})
public class LoginFilter extends HttpFilter { }

@WebListener
public class ShopListener implements ServletContextListener { }

@WebServlet("/admin")
@ServletSecurity(@HttpConstraint(rolesAllowed = "admin"))  // reszta dostanie 403
public class AdminServlet extends HttpServlet { }` },
    { naglowek: 'Jak przejść z rejestracji programowej na deklaratywną', nowyNaglowek: 'Co, gdy coś się nie zgadza?', tekst: 'Jedne błędy są głośne, inne ciche:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Pomyłka i jej skutek',
      alt: 'Ten sam adres w dwóch klasach: aplikacja nie startuje. Brak ukośnika: nie startuje. Brak adresu: cisza i 404. Ta sama nazwa: jedna klasa znika. Klasa bez HttpServlet: 500 przy wejściu.',
      rows: [{ name: 'dwa razy ten adres', desc: 'aplikacja nie wystartuje', tag: 'głośno', tone: 'ok' }, { name: 'adres bez „/”', desc: 'aplikacja nie wystartuje', tag: 'głośno', tone: 'ok' }, { name: 'brak adresu', desc: 'strona daje 404', tag: 'cicho', tone: 'no' }, { name: 'dwa razy ta nazwa', desc: 'jedna z klas znika', tag: 'cicho', tone: 'no' }, { name: 'konstruktor', desc: 'kod 500 po wejściu na stronę', tag: 'późno', tone: 'vio' }], note: 'Ciche błędy złapie prosty test, który wchodzi na każdy adres.' }] } },
    { naglowek: 'Ważny caveat dotyczący tej lekcji i całego kursu', nowyNaglowek: 'web.xml ma ostatnie słowo', tekst: 'Adnotacja jest w kodzie, więc zmiana wymaga kompilacji. `web.xml` pozwala ją poprawić: wpis z tą samą nazwą zastępuje jej adresy i parametry. Wpis z inną nazwą tylko dodaje drugi serwlet, a stary adres działa dalej. `metadata-complete="true"` wyłącza szukanie adnotacji.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Aplikacje WAR na Tomcacie, Jetty i WildFly.\n- Spring MVC: `@GetMapping("/konto")` to ten sam pomysł, tylko czyta go Spring.\n- Spring Boot nie szuka `@WebServlet`, dopóki nie dodasz `@ServletComponentScan`.\n- W przykładach z `tomcat.addContext()` nikt nie szuka metek, dlatego rejestrowaliśmy ręcznie.' },
    { naglowek: 'Pułapka: oczekiwanie automatycznej rejestracji w embedded Tomcacie', nowyNaglowek: 'Pułapki', tekst: '- `addContext()` nie szuka adnotacji, a `addWebapp()` tak.\n- `value` i `urlPatterns` naraz: aplikacja nie wystartuje.\n- `@WebFilter` nie ustala kolejności filtrów.\n- `@WebServlet` nie przechodzi na klasę potomną.\n- `@ServletSecurity` tylko dla POST zostawia GET bez ochrony.\n- Adnotacja i ręczny wpis z inną nazwą to dwa osobne obiekty.' },
    { naglowek: 'Poleganie na samej adnotacji w embedded Tomcacie', nowyNaglowek: 'Źle: trzy ciche błędy', tekst: 'Ten kod się kompiluje, a aplikacja startuje bez ostrzeżenia:', kod: `@WebServlet(name = "konto")                                  // brak adresu, zawsze 404
public class AccountServlet extends HttpServlet { }

@WebFilter("/konto")                                         // nie obejmie /konto/dane
public class LoginFilter extends HttpFilter { }

@WebServlet("/admin")
@ServletSecurity(httpMethodConstraints =
        @HttpMethodConstraint(value = "POST", rolesAllowed = "admin"))  // GET otwarty dla każdego
public class AdminServlet extends HttpServlet { }` },
    { naglowek: 'Naprawa: ręczna rejestracja lub pełny kontekst webapp', nowyNaglowek: 'Dobrze: pełny adres i pełna ochrona', tekst: 'Adres jest jedną stałą, a ochrona obejmuje każdą metodę:', kod: `@WebServlet(AccountServlet.PATH)
public class AccountServlet extends HttpServlet {
    public static final String PATH = "/konto";              // tej samej stałej użyj w linkach
}

@WebFilter("/konto/*")                                       // /konto i wszystko pod nim
public class LoginFilter extends HttpFilter { }

@WebServlet("/admin")
@ServletSecurity(@HttpConstraint(rolesAllowed = "admin"))    // wszystkie metody
public class AdminServlet extends HttpServlet { }

// embedded Tomcat, który ma szukać adnotacji
Context context = tomcat.addWebapp("", folder.toString());   // klasy w WEB-INF/classes` },
    { naglowek: 'Katalog: atrybuty @WebServlet, @WebFilter, @WebListener', nowyNaglowek: 'Ściąga', tekst: 'Najważniejsze ustawienia:', kod: `@WebServlet   value / urlPatterns    adresy, tylko jedno z dwóch
              name                   domyślnie pełna nazwa klasy
              initParams             @WebInitParam(name = "", value = "")
              loadOnStartup          0 lub więcej: utwórz przy starcie
              asyncSupported         domyślnie false

@WebFilter    value / urlPatterns    adresy
              servletNames           zamiast adresów: nazwy serwletów
              filterName             do użycia w web.xml
              dispatcherTypes        domyślnie REQUEST

@WebListener  bez ustawień, liczy się interfejs klasy

@ServletSecurity(@HttpConstraint(rolesAllowed = "admin"))
@MultipartConfig(maxFileSize = 1_000_000)          // formularze z plikami

// odczyt we własnym kodzie
WebServlet info = AccountServlet.class.getAnnotation(WebServlet.class);` },
    { naglowek: 'Kiedy adnotacje, a kiedy rejestracja programowa', nowyNaglowek: 'Adnotacja, web.xml czy kod?', tekst: '- Stały adres jednej klasy: adnotacja.\n- Kolejność filtrów: `web.xml` albo kod.\n- Cudza klasa z biblioteki: `web.xml` albo kod, bo metki jej nie dokleisz.\n- Adres zależny od ustawień: kod przy starcie.\n- Hasła: nigdzie z tych trzech. Adnotacja trafia do repozytorium.' },
    { naglowek: 'Podsumowanie', tekst: 'Adnotacja to metka z adresem, którą serwer czyta przy starcie. Musi jej szukać, klasa musi być publiczna, a adres zaczynać się od ukośnika. Podwójny adres zatrzyma start, ale brak adresu przejdzie po cichu. Gdy trzeba coś zmienić bez kompilacji, wygrywa `web.xml`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom aplikację z @WebServlet("/witaj") dwa razy: raz przez addContext(), raz przez addWebapp(). Porównaj kod strony.', hint: 'Skompiluj klasę do WEB-INF/classes. Adnotacji szuka tylko addWebapp().', solution: S(T('HELLO', SV('@WebServlet("/witaj")', 'HelloServlet', P('"czesc"'))) + main(`for (boolean scan : new boolean[]{false, true}) {
    try (Server server = new Server(scan, null, HELLO).start()) {
        System.out.println((scan ? "addWebapp: " : "addContext: ") + server.get("/witaj"));
    }
}
// addContext: 404; addWebapp: 200 czesc. Brak skanowania nie jest żadnym błędem w dzienniku.`)) },
    2: { prompt: 'Nadaj serwletowi nazwę, dwa adresy i parametr „waluta”. Pokaż je na stronie. Drugi serwlet zostaw bez nazwy i sprawdź, jaką dostał.', hint: 'getServletName() i getInitParameter().', solution: S(T('PRICES', SV('@WebServlet(name = "cennik", urlPatterns = {"/cennik", "/ceny/*"}, initParams = @WebInitParam(name = "waluta", value = "PLN"))', 'PriceServlet', P('getServletName() + " " + getInitParameter("waluta") + " " + request.getPathInfo()'))) + T('PLAIN', SV('@WebServlet("/zwykly")', 'PlainServlet', P('getServletName() + " " + getInitParameter("waluta")'))) + main(`try (Server server = new Server(true, null, PRICES, PLAIN).start()) {
    System.out.println(server.get("/cennik")); // 200 cennik PLN null
    System.out.println(server.get("/ceny/buty")); // 200 cennik PLN /buty
    System.out.println(server.get("/zwykly")); // 200 PlainServlet null
}
// Bez name serwlet nazywa się jak jego klasa, razem z pakietem.`)) },
    3: { prompt: 'Sprawdź, kiedy działa init() z loadOnStartup = 1, a kiedy bez niego. Wypisz moment startu i pierwszego żądania.', hint: 'System.out.println() w init() obu serwletów.', solution: S(T('EARLY', SV('@WebServlet(urlPatterns = "/wczesny", loadOnStartup = 1)', 'EarlyServlet', P('"ok"'), 'public void init() {\n    System.out.println("init: wczesny");\n}')) + T('LATE', SV('@WebServlet("/pozny")', 'LateServlet', P('"ok"'), 'public void init() {\n    System.out.println("init: pozny");\n}')) + main(`try (Server server = new Server(true, null, EARLY, LATE)) {
    server.start();
    System.out.println("serwer gotowy");
    server.get("/wczesny");
    server.get("/pozny");
}
// init: wczesny, serwer gotowy, init: pozny
// Wolne przygotowanie przy starcie sprawi, że nie zapłaci za nie pierwszy klient.`)) },
    4: { prompt: 'Zbierz błędy, które zatrzymują start: value razem z urlPatterns, adres bez ukośnika i ten sam adres w dwóch klasach.', hint: 'start() rzuca LifecycleException. Prawdziwy powód jest na końcu łańcucha getCause().', solution: S(T('BOTH', SV('@WebServlet(value = "/a", urlPatterns = "/b")', 'BothServlet', P('"x"'))) + T('NO_SLASH', SV('@WebServlet("konto")', 'NoSlashServlet', P('"x"'))) + T('FIRST', SV('@WebServlet("/konto")', 'FirstServlet', P('"1"'))) + T('SECOND', SV('@WebServlet("/konto")', 'SecondServlet', P('"2"'))) + `static String check(String... sources) throws IOException, LifecycleException {
    try (Server server = new Server(true, null, sources)) {
        try {
            server.start();
            return "uruchomiona";
        } catch (LifecycleException e) {
            Throwable cause = e;
            while (cause.getCause() != null) cause = cause.getCause(); // sedno jest najgłębiej
            return "nie wystartuje: " + cause.getClass().getSimpleName();
        }
    }
}

` + main(`System.out.println("value i urlPatterns: " + check(BOTH));
System.out.println("bez ukośnika: " + check(NO_SLASH));
System.out.println("ten sam adres: " + check(FIRST, SECOND));
System.out.println("poprawna: " + check(FIRST));
// trzy razy IllegalArgumentException, a na końcu uruchomiona
// Tekst wyjątku podaje obie klasy i adres, więc czytaj ostatnie „Caused by”.`)) },
    5: { prompt: 'Znajdź cichy błąd: serwlet ma nazwę, ale nie ma adresu. Napisz sprawdzenie, które wypisze klasy bez adresu, zanim zrobi to klient.', hint: 'Klasy aplikacji wczytasz przez context.getLoader().getClassLoader(). Sprawdź ich value() i urlPatterns().', solution: S(T('LOST', SV('@WebServlet(name = "konto")', 'AccountServlet', P('"konto"'))) + T('GOOD', SV('@WebServlet(name = "cennik", urlPatterns = "/cennik")', 'PriceServlet', P('"cennik"'))) + `static List<String> withoutAddress(Context context, String... classes) throws ClassNotFoundException {
    List<String> lost = new ArrayList<>();
    for (String name : classes) {
        WebServlet info = context.getLoader().getClassLoader().loadClass(name).getAnnotation(WebServlet.class);
        if (info != null && info.value().length + info.urlPatterns().length == 0) lost.add(name);
    }
    return lost;
}

` + main(`try (Server server = new Server(true, null, LOST, GOOD).start()) {
    System.out.println("/konto " + server.get("/konto") + ", /cennik " + server.get("/cennik")); // 404, 200 cennik
    System.out.println("bez adresu: " + withoutAddress(server.context, "AccountServlet", "PriceServlet")); // [AccountServlet]
}`)) },
    6: { prompt: 'Dwie klasy dostały to samo name przez kopiowanie. Sprawdź, które adresy działają, i napraw.', hint: 'Tomcat nie zgłasza błędu. Zostaje jedna klasa.', solution: S(T('FIRST', SV('@WebServlet(name = "konto", urlPatterns = "/konto")', 'AccountServlet', P('"konto"'))) + T('COPY', SV('@WebServlet(name = "konto", urlPatterns = "/zamowienia")', 'OrdersServlet', P('"zamowienia"'))) + main(`for (boolean fixed : new boolean[]{false, true}) {
    String second = fixed ? COPY.replace("name = \\"konto\\", ", "") : COPY;
    try (Server server = new Server(true, null, FIRST, second).start()) {
        int working = 0;
        for (String path : List.of("/konto", "/zamowienia")) if (server.get(path).startsWith("200")) working++;
        System.out.println((fixed ? "bez name: " : "ta sama nazwa: ") + "działa " + working + " z 2");
    }
}
// ta sama nazwa: działa 1 z 2; bez name: działa 2 z 2
// Która zostanie, zależy od kolejności plików. Nie nadawaj nazwy, jeśli jej nie używasz.`)) },
    7: { prompt: 'Zmień adres i parametr serwletu bez kompilacji: przez web.xml. Sprawdź, czy stary adres przestał działać.', hint: 'Użyj tej samej nazwy, co w adnotacji. Wpis z web.xml zastępuje jej ustawienia.', solution: S(T('PRICES', SV('@WebServlet(name = "cennik", urlPatterns = "/cennik", initParams = @WebInitParam(name = "waluta", value = "PLN"))', 'PriceServlet', P('getInitParameter("waluta")'))) + XML(`  <servlet>
    <servlet-name>cennik</servlet-name>
    <servlet-class>PriceServlet</servlet-class>
    <init-param><param-name>waluta</param-name><param-value>EUR</param-value></init-param>
  </servlet>
  <servlet-mapping><servlet-name>cennik</servlet-name><url-pattern>/prices</url-pattern></servlet-mapping>
`) + main(`for (String xml : new String[]{null, WEB_XML}) {
    try (Server server = new Server(true, xml, PRICES).start()) {
        System.out.println((xml == null ? "adnotacja: " : "z web.xml: ") + "/cennik " + server.get("/cennik") + ", /prices " + server.get("/prices"));
    }
}
// adnotacja: /cennik 200 PLN, /prices 404
// z web.xml: /cennik 404, /prices 200 EUR`)) },
    8: { prompt: 'Ktoś „przeniósł” panel na nowy adres w web.xml, ale podał inną nazwę. Pokaż, że stary adres nadal działa, i napraw to.', hint: 'Domyślna nazwa z adnotacji to nazwa klasy. Inna nazwa oznacza drugi serwlet.', solution: S(T('ADMIN', SV('@WebServlet("/admin")', 'AdminServlet', P('"panel"'))) + `static String xml(String name) {
    return """
            <web-app xmlns="https://jakarta.ee/xml/ns/jakartaee" version="6.0">
              <servlet><servlet-name>%s</servlet-name><servlet-class>AdminServlet</servlet-class></servlet>
              <servlet-mapping><servlet-name>%s</servlet-name><url-pattern>/ukryty</url-pattern></servlet-mapping>
            </web-app>
            """.formatted(name, name);
}

` + main(`for (String name : List.of("panel", "AdminServlet")) {
    try (Server server = new Server(true, xml(name), ADMIN).start()) {
        System.out.println(name + ": /admin " + server.get("/admin") + ", /ukryty " + server.get("/ukryty"));
    }
}
// panel: oba 200; AdminServlet: /admin 404, /ukryty 200 panel
// Ukryty adres to nadal nie ochrona. Panel musi sprawdzać rolę.`)) },
    9: { prompt: 'Sprawdź, co robi metadata-complete="true" w web.xml z serwletem i filtrem ochrony z adnotacji. Kiedy to się przydaje, a kiedy szkodzi?', hint: 'Zarejestruj serwlet w web.xml, a filtr zostaw tylko z adnotacją.', solution: S(T('ACCOUNT', SV('@WebServlet("/konto")', 'AccountServlet', P('"dane konta"'))) + T('GUARD', FI('@WebFilter("/*")', 'GuardFilter', 'response.sendError(HttpServletResponse.SC_FORBIDDEN);')) + `static String xml(boolean complete) {
    return """
            <web-app xmlns="https://jakarta.ee/xml/ns/jakartaee" version="6.0" metadata-complete="%s">
              <servlet><servlet-name>AccountServlet</servlet-name><servlet-class>AccountServlet</servlet-class></servlet>
              <servlet-mapping><servlet-name>AccountServlet</servlet-name><url-pattern>/konto</url-pattern></servlet-mapping>
            </web-app>
            """.formatted(complete);
}

` + main(`for (boolean complete : new boolean[]{false, true}) {
    try (Server server = new Server(true, xml(complete), ACCOUNT, GUARD).start()) {
        System.out.println("metadata-complete=" + complete + ": " + server.get("/konto"));
    }
}
// false: 403; true: 200 dane konta. Ochrona zniknęła razem z adnotacją i nikt tego nie zgłosił.
// Opcja przyspiesza start i pilnuje, by biblioteka nic sama nie dodała, ale wtedy wszystko wpisz do web.xml.`)) },
    10: { prompt: 'Sprawdź trzy klasy z poprawną adnotacją: bez public, z konstruktorem z parametrem i bez extends HttpServlet. Kiedy wychodzi błąd?', hint: 'Start się uda. Obiekt powstaje dopiero przy pierwszym żądaniu.', solution: S(T('HIDDEN', SV('@WebServlet("/a")', 'HiddenServlet', P('"x"')).replace('public class', 'class')) + T('PARAMETER', SV('@WebServlet("/b")', 'ParameterServlet', P('"x"'), 'public ParameterServlet(int size) {\n}')) + T('PLAIN', '@WebServlet("/c")\npublic class PlainClass {\n}') + T('GOOD', SV('@WebServlet("/d")', 'GoodServlet', P('"ok"'))) + main(`try (Server server = new Server(true, null, HIDDEN, PARAMETER, PLAIN, GOOD).start()) {
    System.out.println("działa: " + server.context.getState().isAvailable()); // true
    for (String path : List.of("/a", "/b", "/c", "/d")) System.out.println(path + " " + server.get(path));
}
// /a 500, /b 500, /c 500, /d 200 ok
// loadOnStartup = 1 przeniósłby te błędy do dziennika startu.`)) },
    11: { prompt: 'Zapisz stały adres w jednym miejscu: stała PATH w serwlecie, użyta w adnotacji, przekierowaniu i linku. Zmień ją i sprawdź, że nic nie zostało.', hint: 'W adnotacji wolno użyć tylko stałej static final znanej przy kompilacji.', solution: S(`static String account(String path) { // udajemy zmianę jednej linii w kodzie
    return """
            @WebServlet(AccountServlet.PATH)
            public class AccountServlet extends HttpServlet {
                public static final String PATH = "%s";

                protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
                    response.getWriter().print("<a href='" + PATH + "'>konto</a>");
                }
            }
            """.formatted(path);
}

` + T('HOME', SV('@WebServlet("/start")', 'HomeServlet', 'response.sendRedirect(request.getContextPath() + AccountServlet.PATH);')) + main(`for (String path : List.of("/konto", "/moje-konto")) {
    try (Server server = new Server(true, null, account(path), HOME).start()) {
        System.out.println(server.send("GET", "/start").headers().firstValue("Location").orElse("-") + " -> " + server.get(path));
    }
}
// /konto -> 200 <a href='/konto'>konto</a>; /moje-konto -> 200 <a href='/moje-konto'>konto</a>
// Uwaga: stałą wkleja kompilator, więc po jej zmianie skompiluj też klasy, które jej używają.`)) },
    12: { prompt: 'Dodaj @WebFilter dla /konto/* z parametrem „rola”. Sprawdź /konto, /konto/dane, /kontowy. Potem użyj servletNames zamiast adresu.', hint: '@WebFilter(servletNames = "konto") działa dla wszystkich adresów tego serwletu.', solution: S(T('PAGE', SV('@WebServlet(name = "konto", urlPatterns = {"/konto/*", "/kontowy", "/profil"})', 'PageServlet', P('request.getAttribute("filtr")'))) + `static String filter(String where) {
    return """
            @WebFilter(%s, initParams = @WebInitParam(name = "rola", value = "klient"))
            public class RoleFilter extends HttpFilter {
                protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws IOException, ServletException {
                    request.setAttribute("filtr", getInitParameter("rola"));
                    chain.doFilter(request, response);
                }
            }
            """.formatted(where);
}

` + main(`for (String where : List.of("urlPatterns = \\"/konto/*\\"", "servletNames = \\"konto\\"")) {
    System.out.println(where);
    try (Server server = new Server(true, null, PAGE, filter(where)).start()) {
        for (String path : List.of("/konto", "/konto/dane", "/kontowy", "/profil")) System.out.println("  " + path + " " + server.get(path));
    }
}
// urlPatterns: klient, klient, null, null; servletNames: cztery razy klient`)) },
    13: { prompt: 'Dwa filtry z adnotacjami potrzebują kolejności: najpierw numer, potem dziennik. Ustal ją w web.xml, nie ruszając klas. Sprawdź obie kolejności.', hint: 'Nadaj im filterName, a w web.xml wpisz filter-mapping po kolei. Adres podaj w web.xml.', solution: S(T('NUMBER', FI('@WebFilter(filterName = "numer")', 'NumberFilter', 'response.getWriter().print("numer ");\nchain.doFilter(request, response);')) + T('LOG', FI('@WebFilter(filterName = "dziennik")', 'LogFilter', 'response.getWriter().print("dziennik ");\nchain.doFilter(request, response);')) + T('PAGE', SV('@WebServlet("/strona")', 'PageServlet', P('"strona"'))) + `static String xml(String... order) {
    StringBuilder text = new StringBuilder("<web-app xmlns='https://jakarta.ee/xml/ns/jakartaee' version='6.0'>");
    for (String name : order) {
        text.append("<filter-mapping><filter-name>").append(name).append("</filter-name><url-pattern>/*</url-pattern></filter-mapping>");
    }
    return text.append("</web-app>").toString();
}

` + main(`for (String[] order : new String[][]{{"numer", "dziennik"}, {"dziennik", "numer"}}) {
    try (Server server = new Server(true, xml(order), NUMBER, LOG, PAGE).start()) {
        System.out.println(server.get("/strona"));
    }
}
// 200 numer dziennik strona; 200 dziennik numer strona`)) },
    14: { prompt: 'Dodaj @WebListener, który przy starcie wczytuje cennik do kontekstu, a przy stopie się żegna. Sprawdź kolejność z serwletem.', hint: 'Klasa publiczna, implements ServletContextListener. Adnotacja nie ma ustawień.', solution: S(T('LISTENER', `@WebListener
public class PriceListener implements ServletContextListener {
    public void contextInitialized(ServletContextEvent event) {
        System.out.println("start");
        event.getServletContext().setAttribute("kalosze", 80);
    }

    public void contextDestroyed(ServletContextEvent event) {
        System.out.println("stop");
    }
}`) + T('PAGE', SV('@WebServlet("/cena")', 'PriceServlet', P('getServletContext().getAttribute("kalosze") + " zl"'))) + main(`try (Server server = new Server(true, null, LISTENER, PAGE).start()) {
    System.out.println(server.get("/cena"));
}
// start; 200 80 zl; stop`)) },
    15: { prompt: 'Chroń panel przez @ServletSecurity. Porównaj ochronę wszystkich metod z ochroną samego POST. Wyślij GET i POST bez logowania.', hint: '@HttpConstraint(rolesAllowed = "admin") obejmuje wszystko. httpMethodConstraints tylko wymienione metody.', solution: S(`static String admin(String security) {
    return """
            @WebServlet("/admin")
            @ServletSecurity(%s)
            public class AdminServlet extends HttpServlet {
                protected void service(HttpServletRequest request, HttpServletResponse response) throws IOException {
                    response.getWriter().print("panel");
                }
            }
            """.formatted(security);
}

` + main(`for (String security : List.of("@HttpConstraint(rolesAllowed = \\"admin\\")", "httpMethodConstraints = @HttpMethodConstraint(value = \\"POST\\", rolesAllowed = \\"admin\\")")) {
    try (Server server = new Server(true, null, admin(security)).start()) {
        System.out.println((security.startsWith("@") ? "wszystkie metody: " : "tylko POST: ")
                + "GET " + server.send("GET", "/admin").statusCode() + ", POST " + server.send("POST", "/admin").statusCode() + ", PUT " + server.send("PUT", "/admin").statusCode());
    }
}
// wszystkie metody: 403, 403, 403; tylko POST: GET 200, POST 403, PUT 200
// W prawdziwej aplikacji dodaj sposób logowania (login-config), wtedy klient dostanie 401 lub formularz.`)) },
    16: { prompt: 'Uruchom startAsync() w serwlecie bez asyncSupported i z nim. Dodaj zwykły filtr i zobacz, czemu też musi mieć tę zgodę.', hint: 'request.isAsyncSupported() powie, czy cały łańcuch pozwala na pracę asynchroniczną.', solution: S(`static String servlet(boolean async) {
    return """
            @WebServlet(urlPatterns = "/raport", asyncSupported = %s)
            public class ReportServlet extends HttpServlet {
                protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
                    if (!request.isAsyncSupported()) {
                        response.getWriter().print("brak zgody");
                        return; // startAsync() rzuciłoby IllegalStateException
                    }
                    AsyncContext work = request.startAsync();
                    work.start(() -> { // wątek serwera może już obsłużyć kogoś innego
                        try {
                            work.getResponse().getWriter().print("raport z tla");
                        } catch (IOException e) {
                            throw new UncheckedIOException(e);
                        } finally {
                            work.complete();
                        }
                    });
                }
            }
            """.formatted(async);
}

static String filter(boolean async) {
    return """
            @WebFilter(urlPatterns = "/*", asyncSupported = %s)
            public class LogFilter extends HttpFilter {
            }
            """.formatted(async); // HttpFilter sam przepuszcza dalej
}

` + main(`System.out.println("serwlet false: " + run(servlet(false)));
System.out.println("serwlet true: " + run(servlet(true)));
System.out.println("serwlet true, filtr false: " + run(servlet(true), filter(false)));
System.out.println("oba true: " + run(servlet(true), filter(true)));
// brak zgody; raport z tla; brak zgody; raport z tla`) + `

static String run(String... sources) throws Exception {
    try (Server server = new Server(true, null, sources).start()) {
        return server.get("/raport");
    }
}`) },
    17: { prompt: 'Filtr ma działać na stronie, do której serwlet przekazuje przez forward(). Porównaj domyślny @WebFilter z dispatcherTypes.', hint: 'dispatcherTypes = {DispatcherType.REQUEST, DispatcherType.FORWARD}.', solution: S(T('OLD', SV('@WebServlet("/stary")', 'OldServlet', 'request.getRequestDispatcher("/nowy").forward(request, response);')) + T('FRESH', SV('@WebServlet("/nowy")', 'NewServlet', P('"filtr: " + request.getAttribute("filtr")'))) + `static String filter(String more) {
    return """
            @WebFilter(urlPatterns = "/nowy"%s)
            public class MarkFilter extends HttpFilter {
                protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws IOException, ServletException {
                    request.setAttribute("filtr", request.getDispatcherType());
                    chain.doFilter(request, response);
                }
            }
            """.formatted(more);
}

` + main(`for (String more : List.of("", ", dispatcherTypes = {DispatcherType.REQUEST, DispatcherType.FORWARD}")) {
    try (Server server = new Server(true, null, OLD, FRESH, filter(more)).start()) {
        System.out.println("/nowy " + server.get("/nowy") + " | /stary " + server.get("/stary"));
    }
}
// domyślnie: REQUEST | null; z dispatcherTypes: REQUEST | FORWARD`)) },
    18: { prompt: 'Odczytaj przez refleksję nazwę, adresy i parametry z @WebServlet kilku klas. Klasę bez adnotacji pomiń.', hint: 'getAnnotation(WebServlet.class) daje null, gdy adnotacji nie ma. Adres może być w value() albo urlPatterns().', solution: auto(`@WebServlet("/konto")
static class AccountServlet extends HttpServlet { }

@WebServlet(name = "cennik", urlPatterns = {"/cennik", "/ceny"}, initParams = @WebInitParam(name = "waluta", value = "PLN"))
static class PriceServlet extends HttpServlet { }

static class HelperServlet extends HttpServlet { }

static String describe(Class<?> type) {
    WebServlet info = type.getAnnotation(WebServlet.class);
    if (info == null) return type.getSimpleName() + ": bez adnotacji";
    String[] paths = info.value().length > 0 ? info.value() : info.urlPatterns();
    String name = info.name().isEmpty() ? type.getSimpleName() : info.name(); // pusty tekst oznacza brak nazwy
    StringBuilder parameters = new StringBuilder();
    for (WebInitParam parameter : info.initParams()) parameters.append(" ").append(parameter.name()).append("=").append(parameter.value());
    return name + ": " + Arrays.toString(paths) + parameters;
}

` + main(`for (Class<?> type : List.of(AccountServlet.class, PriceServlet.class, HelperServlet.class)) System.out.println(describe(type));
// AccountServlet: [/konto]; cennik: [/cennik, /ceny] waluta=PLN; HelperServlet: bez adnotacji`, '')) },
    19: { prompt: 'Napisz mały skaner dla addContext(): dla podanych klas utwórz obiekt, zarejestruj adresy i parametry z @WebServlet. Wykryj powtórzony adres.', hint: 'Tomcat.addServlet() zwraca Wrapper z addInitParameter(). Obiekt: getDeclaredConstructor().newInstance().', solution: S(`@WebServlet("/konto")
static class AccountServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("konto");
    }
}

@WebServlet(urlPatterns = {"/cennik", "/ceny"}, initParams = @WebInitParam(name = "waluta", value = "PLN"))
static class PriceServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("cennik " + getInitParameter("waluta"));
    }
}

@WebServlet("/konto")
static class CopyServlet extends HttpServlet { }

static void scan(Context context, List<Class<? extends HttpServlet>> types) throws ReflectiveOperationException {
    Map<String, String> owners = new HashMap<>();
    for (Class<? extends HttpServlet> type : types) {
        WebServlet info = type.getAnnotation(WebServlet.class);
        if (info == null) continue;
        String name = info.name().isEmpty() ? type.getName() : info.name();
        var wrapper = Tomcat.addServlet(context, name, type.getDeclaredConstructor().newInstance());
        for (WebInitParam parameter : info.initParams()) wrapper.addInitParameter(parameter.name(), parameter.value());
        for (String path : info.value().length > 0 ? info.value() : info.urlPatterns()) {
            String other = owners.putIfAbsent(path, type.getSimpleName());
            if (other != null) throw new IllegalStateException(path + " mają " + other + " i " + type.getSimpleName());
            context.addServletMappingDecoded(path, name);
        }
    }
}

` + main(`try (Server server = new Server(false, null)) {
    scan(server.context, List.of(AccountServlet.class, PriceServlet.class));
    server.start();
    for (String path : List.of("/konto", "/cennik", "/ceny")) System.out.println(path + " " + server.get(path));
}
try (Server server = new Server(false, null)) {
    scan(server.context, List.of(AccountServlet.class, CopyServlet.class));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
// 200 konto, 200 cennik PLN, 200 cennik PLN; /konto mają AccountServlet i CopyServlet`)) },
    20: { prompt: 'Zrób własną adnotację @Route z adresem i metodą, jak @GetMapping w Springu. Napisz rozdzielnię, która znajduje metodę. Pokaż też, co się dzieje bez Retention RUNTIME.', hint: '@Retention(RetentionPolicy.RUNTIME). Bez niej refleksja nie widzi adnotacji.', solution: auto(`@Retention(RetentionPolicy.RUNTIME) // zostaje dostępna w działającym programie
@interface Route {
    String value();

    String method() default "GET";
}

@interface Forgotten { // domyślnie CLASS: jest w pliku, ale refleksja jej nie pokaże
}

@Forgotten
static class ShopController {
    @Route("/buty")
    String shoes() {
        return "lista butow";
    }

    @Route(value = "/zamow", method = "POST")
    String order() {
        return "zamowiono";
    }
}

static String handle(Object controller, String method, String path) throws ReflectiveOperationException {
    boolean pathKnown = false;
    for (var action : controller.getClass().getDeclaredMethods()) {
        Route route = action.getAnnotation(Route.class);
        if (route == null || !route.value().equals(path)) continue;
        pathKnown = true;
        if (route.method().equals(method)) return "200 " + action.invoke(controller);
    }
    return pathKnown ? "405" : "404";
}

` + main(`ShopController shop = new ShopController();
for (String request : List.of("GET /buty", "POST /zamow", "GET /zamow", "GET /smok")) {
    String[] parts = request.split(" ");
    System.out.println(request + ": " + handle(shop, parts[0], parts[1]));
}
System.out.println("Forgotten widoczna: " + ShopController.class.isAnnotationPresent(Forgotten.class)); // false
// 200 lista butow, 200 zamowiono, 405, 404`)) },
    21: { prompt: 'Napisz test projektu, który bez uruchamiania serwera sprawdza adnotacje: adres jest, zaczyna się od „/” lub „*.”, nie powtarza się, a klasa jest publiczna.', hint: 'Zbierz wszystkie błędy do listy, zamiast kończyć na pierwszym.', solution: auto(`@WebServlet("/konto")
public static class AccountServlet extends HttpServlet { }

@WebServlet("konto2")
public static class NoSlashServlet extends HttpServlet { }

@WebServlet(name = "bez")
public static class NoAddressServlet extends HttpServlet { }

@WebServlet("/konto")
static class CopyServlet extends HttpServlet { }

static List<String> problems(List<Class<?>> types) {
    List<String> problems = new ArrayList<>();
    Map<String, String> owners = new HashMap<>();
    for (Class<?> type : types) {
        WebServlet info = type.getAnnotation(WebServlet.class);
        if (info == null) continue;
        String name = type.getSimpleName();
        if (!java.lang.reflect.Modifier.isPublic(type.getModifiers())) problems.add(name + ": klasa nie jest publiczna");
        if (info.value().length > 0 && info.urlPatterns().length > 0) problems.add(name + ": value i urlPatterns naraz");
        String[] paths = info.value().length > 0 ? info.value() : info.urlPatterns();
        if (paths.length == 0) problems.add(name + ": brak adresu");
        for (String path : paths) {
            if (!path.isEmpty() && !path.startsWith("/") && !path.startsWith("*.")) problems.add(name + ": zły adres " + path);
            String other = owners.putIfAbsent(path, name);
            if (other != null) problems.add(name + ": adres " + path + " ma już " + other);
        }
    }
    return problems;
}

` + main(`problems(List.of(AccountServlet.class, NoSlashServlet.class, NoAddressServlet.class, CopyServlet.class)).forEach(System.out::println);
System.out.println("sam AccountServlet: " + problems(List.of(AccountServlet.class)));
// NoSlashServlet: zły adres konto2; NoAddressServlet: brak adresu
// CopyServlet: klasa nie jest publiczna i adres /konto ma już AccountServlet; sam AccountServlet: []`, '')) },
    22: { prompt: 'Klasa potomna serwletu z @WebServlet: czy ma adres? Sprawdź refleksją i na serwerze. Potem daj jej własny.', hint: '@WebServlet nie ma @Inherited, więc nie przechodzi na dzieci.', solution: S(T('BASE', SV('@WebServlet("/bazowy")', 'BaseServlet', P('getClass().getSimpleName()'))) + `static String child(String annotation) {
    return annotation + " public class ChildServlet extends BaseServlet { }";
}

@WebServlet("/a")
static class Parent extends HttpServlet { }

static class Child extends Parent { }

` + main(`System.out.println("refleksja: " + Child.class.isAnnotationPresent(WebServlet.class)); // false
for (String annotation : List.of("", "@WebServlet(\\"/potomny\\")")) {
    try (Server server = new Server(true, null, BASE, child(annotation)).start()) {
        System.out.println("/bazowy " + server.get("/bazowy") + ", /potomny " + server.get("/potomny"));
    }
}
// 200 BaseServlet, 404; 200 BaseServlet, 200 ChildServlet
// Kod doGet() jest dziedziczony, a adres nie.`)) },
    23: { prompt: 'Serwlet diagnostyczny ma istnieć tylko w trybie testowym. Dodaj go w @WebListener zależnie od ustawienia, a nie adnotacją.', hint: 'event.getServletContext().addServlet(...).addMapping(...). Ustawienie: context.addParameter().', solution: S(T('DEBUG', SV('', 'DebugServlet', P('"diagnostyka"')).trimStart()) + T('LISTENER', `@WebListener
public class DebugListener implements ServletContextListener {
    public void contextInitialized(ServletContextEvent event) {
        ServletContext context = event.getServletContext();
        if ("test".equals(context.getInitParameter("tryb"))) {
            context.addServlet("diagnostyka", new DebugServlet()).addMapping("/debug");
        }
    }
}`) + main(`for (String mode : List.of("test", "produkcja")) {
    try (Server server = new Server(true, null, DEBUG, LISTENER)) {
        server.context.addParameter("tryb", mode);
        server.start();
        System.out.println(mode + ": /debug " + server.get("/debug"));
    }
}
// test: 200 diagnostyka; produkcja: 404
// Adnotacji nie da się wyłączyć warunkiem, bo jej wartość jest stała.`)) },
    24: { prompt: 'Zrób stronę /adresy, która wypisze wszystkie serwlety, filtry i ich adresy. Kto powinien móc ją zobaczyć?', hint: 'getServletContext().getServletRegistrations() i getFilterRegistrations().', solution: S(T('LIST', `@WebServlet("/adresy")
public class ListServlet extends HttpServlet {
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        java.util.List<String> lines = new java.util.ArrayList<>();
        getServletContext().getServletRegistrations().forEach((name, info) -> lines.add("serwlet " + name + " " + info.getMappings()));
        getServletContext().getFilterRegistrations().forEach((name, info) -> lines.add("filtr " + name + " " + info.getUrlPatternMappings()));
        java.util.Collections.sort(lines);
        response.getWriter().print(String.join(", ", lines));
    }
}`) + T('ACCOUNT', SV('@WebServlet(name = "konto", urlPatterns = "/konto")', 'AccountServlet', P('"x"'))) + T('GUARD', FI('@WebFilter(filterName = "ochrona", urlPatterns = "/konto/*")', 'GuardFilter', 'chain.doFilter(request, response);')) + main(`try (Server server = new Server(true, null, LIST, ACCOUNT, GUARD).start()) {
    System.out.println(server.get("/adresy"));
}
// filtr ochrona [/konto/*], serwlet ListServlet [/adresy], serwlet konto [/konto]
// Tylko administrator: taka lista to gotowa mapa dla atakującego.`)) },
    25: { prompt: 'Ten sam serwlet ma adnotację i wpis w kodzie pod inną nazwą. Policz init() i pokaż, że licznik wizyt w polu się rozdzielił.', hint: 'addServlet("drugi", ...) w listenerze. Każda nazwa to osobny obiekt.', solution: S(T('COUNTER', SV('@WebServlet("/licznik")', 'CounterServlet', P('count.incrementAndGet()'), 'private final java.util.concurrent.atomic.AtomicInteger count = new java.util.concurrent.atomic.AtomicInteger();\n\npublic void init() {\n    System.out.println("init: " + getServletName());\n}')) + T('LISTENER', `@WebListener
public class ExtraListener implements ServletContextListener {
    public void contextInitialized(ServletContextEvent event) {
        event.getServletContext().addServlet("drugi", CounterServlet.class).addMapping("/licznik2");
    }
}`) + main(`try (Server server = new Server(true, null, COUNTER, LISTENER).start()) {
    for (String path : List.of("/licznik", "/licznik", "/licznik2")) System.out.println(path + " " + server.get(path));
}
// init: CounterServlet, 200 1, 200 2, init: drugi, 200 1
// Dodatkowy adres dopisz w urlPatterns. Wtedy obiekt i licznik są jedne.`)) },
    26: { prompt: 'Sprawdź parametr z adnotacji w init(): „limit” ma być liczbą od 1 do 100. Zły ma dać czytelny błąd, a brak wartość 20.', hint: 'getInitParameter() zawsze daje tekst albo null. Przy błędzie rzuć ServletException.', solution: S(`static String servlet(String parameters) {
    return """
            @WebServlet(urlPatterns = "/lista"%s)
            public class ListServlet extends HttpServlet {
                private int limit;

                public void init() throws ServletException {
                    String text = getInitParameter("limit");
                    if (text == null) {
                        limit = 20;
                        return;
                    }
                    try {
                        limit = Integer.parseInt(text);
                    } catch (NumberFormatException e) {
                        limit = 0;
                    }
                    if (limit < 1 || limit > 100) {
                        System.out.println("zly limit: " + text);
                        throw new ServletException("limit ma byc od 1 do 100, jest: " + text);
                    }
                }

                protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
                    response.getWriter().print("limit " + limit);
                }
            }
            """.formatted(parameters);
}

` + main(`for (String value : new String[]{null, "50", "duzo", "500"}) {
    String parameters = value == null ? "" : ", initParams = @WebInitParam(name = \\"limit\\", value = \\"" + value + "\\")";
    try (Server server = new Server(true, null, servlet(parameters)).start()) {
        System.out.println(value + ": " + server.get("/lista"));
    }
}
// null: 200 limit 20; 50: 200 limit 50; duzo: 500; 500: 500`)) },
    27: { prompt: 'Trzy serwlety: /konto/*, /konto/nowe i *.html. Sprawdź, kto obsłuży /konto/nowe, /konto/inne, /konto/a.html i /start.html.', hint: 'Najpierw dokładny adres, potem najdłuższy początek, na końcu rozszerzenie.', solution: S(['ACCOUNT|/konto/*|AccountServlet|konto', 'FRESH|/konto/nowe|NewServlet|nowe', 'HTML|*.html|HtmlServlet|html'].map((x) => x.split('|')).map(([n, a, k, t]) => T(n, SV(`@WebServlet("${a}")`, k, P(`"${t}"`)))).join('') + main(`try (Server server = new Server(true, null, ACCOUNT, FRESH, HTML).start()) {
    for (String path : List.of("/konto/nowe", "/konto/inne", "/konto/a.html", "/start.html")) System.out.println(path + " " + server.get(path));
}
// nowe, konto, konto, html. Początek adresu wygrywa z rozszerzeniem.
// Przy filtrach byłoby inaczej: zadziałałyby wszystkie pasujące.`)) },
    28: { prompt: 'Sprawdź trzy podobne adresy: "", "/" i "/*". Który obsłuży stronę główną, a który /cokolwiek i /styl.css?', hint: 'Pusty tekst to tylko strona główna. "/" to serwlet domyślny, a "/*" łapie wszystko.', solution: S(['HOME||HomeServlet|glowna', 'DEFAULT|/|DefaultServlet|domyslny', 'CSS|*.css|CssServlet|css', 'ALL|/*|AllServlet|wszystko'].map((x) => x.split('|')).map(([n, a, k, t]) => T(n, SV(`@WebServlet("${a}")`, k, P(`"${t}"`)))).join('') + main(`for (String[] sources : new String[][]{{HOME, DEFAULT, CSS}, {HOME, ALL, CSS}}) {
    try (Server server = new Server(true, null, sources).start()) {
        for (String path : List.of("/", "/cokolwiek", "/styl.css")) System.out.print(path + " " + server.get(path) + "; ");
        System.out.println();
    }
}
// z "/": glowna, domyslny, css; z "/*": glowna, wszystko, wszystko
// "/*" przejmuje nawet pliki CSS. Do serwletu na całą aplikację użyj "/".`)) },
    29: { prompt: 'Przenieś serwlet i filtr z web.xml na adnotacje. Udowodnij, że obie wersje dają te same adresy i odpowiedzi.', hint: 'Porównaj odpowiedzi dla listy adresów. Klasy bez adnotacji uruchom z web.xml.', solution: S(`static String servlet(String annotation) {
    return annotation + """
             public class AccountServlet extends HttpServlet {
                protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
                    response.getWriter().print("konto " + request.getAttribute("znak") + " " + getInitParameter("limit"));
                }
            }
            """;
}

static String filter(String annotation) {
    return annotation + """
             public class MarkFilter extends HttpFilter {
                protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws IOException, ServletException {
                    request.setAttribute("znak", "ok");
                    chain.doFilter(request, response);
                }
            }
            """;
}

` + XML(`  <filter><filter-name>znak</filter-name><filter-class>MarkFilter</filter-class></filter>
  <filter-mapping><filter-name>znak</filter-name><url-pattern>/konto/*</url-pattern></filter-mapping>
  <servlet>
    <servlet-name>konto</servlet-name>
    <servlet-class>AccountServlet</servlet-class>
    <init-param><param-name>limit</param-name><param-value>20</param-value></init-param>
  </servlet>
  <servlet-mapping>
    <servlet-name>konto</servlet-name>
    <url-pattern>/konto/*</url-pattern>
    <url-pattern>/profil</url-pattern>
  </servlet-mapping>
`) + `static List<String> answers(String xml, String... sources) throws Exception {
    List<String> answers = new ArrayList<>();
    try (Server server = new Server(true, xml, sources).start()) {
        for (String path : List.of("/konto", "/konto/dane", "/profil", "/inne")) answers.add(path + " " + server.get(path));
    }
    return answers;
}

` + main(`List<String> before = answers(WEB_XML, servlet(""), filter(""));
List<String> after = answers(null,
        servlet("@WebServlet(name = \\"konto\\", urlPatterns = {\\"/konto/*\\", \\"/profil\\"}, initParams = @WebInitParam(name = \\"limit\\", value = \\"20\\"))"),
        filter("@WebFilter(filterName = \\"znak\\", urlPatterns = \\"/konto/*\\")"));
before.forEach(System.out::println);
System.out.println("bez zmian: " + before.equals(after));
// /konto 200 konto ok 20, /konto/dane tak samo, /profil 200 konto null 20, /inne 404; bez zmian: true
// 22 linie XML zamieniły się w dwie adnotacje. Przy wielu filtrach kolejność zostaw w web.xml.`)) },
    30: { prompt: 'Złóż małą aplikację z adnotacji: listener z cennikiem, filtr z nagłówkiem, serwlet /cennik i chroniony /admin. Sprawdź każdy adres i brakujący.', hint: 'Cztery publiczne klasy. Sprawdzenie zapisz jako listę „adres → oczekiwany kod”.', solution: S(T('LISTENER', `@WebListener
public class PriceListener implements ServletContextListener {
    public void contextInitialized(ServletContextEvent event) {
        event.getServletContext().setAttribute("ceny", java.util.Map.of("kalosze", 80));
    }
}`) + T('HEADERS', FI('@WebFilter("/*")', 'HeadersFilter', 'response.setHeader("X-Content-Type-Options", "nosniff");\nchain.doFilter(request, response);')) + T('PRICES', SV('@WebServlet("/cennik")', 'PriceServlet', P('getServletContext().getAttribute("ceny")'))) + T('ADMIN', SV('@WebServlet("/admin")\n@ServletSecurity(@HttpConstraint(rolesAllowed = "admin"))', 'AdminServlet', P('"panel"'))) + main(`Map<String, Integer> expected = new TreeMap<>(Map.of("/cennik", 200, "/admin", 403, "/smok", 404));
try (Server server = new Server(true, null, LISTENER, HEADERS, PRICES, ADMIN).start()) {
    int errors = 0;
    for (var entry : expected.entrySet()) {
        int code = server.send("GET", entry.getKey()).statusCode();
        if (code != entry.getValue()) errors++;
        System.out.println(entry.getKey() + " " + code);
    }
    HttpResponse<String> prices = server.send("GET", "/cennik");
    System.out.println(prices.body() + " " + prices.headers().firstValue("X-Content-Type-Options").orElse("brak nagłówka"));
    System.out.println("błędów: " + errors);
}
// /admin 403, /cennik 200, /smok 404, {kalosze=80} nosniff, błędów: 0
// Taki test wykrywa ciche pomyłki: brak adresu, zgubiony filtr i otwarty panel.`)) },
  },
  quiz: {
    1: Q('A', 'Która adnotacja nadaje serwletowi adres?', ['@WebServlet', '@Override', '@WebListener', '@ServletAddress(value = "/adres")'], '@WebListener dotyczy zdarzeń, a @ServletAddress nie istnieje.'),
    2: Q('B', 'Skąd Tomcat wie o klasach z @WebServlet?', ['Pyta programistę', 'Przegląda klasy aplikacji przy starcie', 'Z przeglądarki', 'Z listy plików w katalogu użytkownika'], 'Szuka w WEB-INF/classes i WEB-INF/lib. Dlatego duża liczba bibliotek wydłuża start.'),
    3: Q('D', 'W przykładzie z tomcat.addContext() adnotacja nie działa. Czemu?', ['Zły port', 'Za stara Java', 'Brak pliku HTML', 'Ta metoda nie szuka adnotacji'], 'Zrobi to addWebapp() z katalogiem aplikacji albo rejestracja w kodzie.'),
    4: Q('A', 'Co zwraca value() z @WebServlet?', ['Tablicę adresów', 'Jeden obiekt serwletu', 'Kod odpowiedzi', 'Zawartość strony, którą tworzy serwlet'], 'Jeden adres to też tablica, tylko z jednym elementem.'),
    5: Q('D', 'Jak sprawdzić, czy klasa ma adnotację?', ['equals()', 'toString()', 'getSimpleName()', 'isAnnotationPresent(X.class)'], 'Gdy potrzebujesz wartości, użyj getAnnotation() i sprawdź null.'),
    6: Q('D', 'Jak utworzyć obiekt klasy znalezionej przy skanowaniu?', ['new Class()', 'clone()', 'getName()', 'getDeclaredConstructor().newInstance()'], 'Potrzebny jest konstruktor bez parametrów, bo skaner nie zna wartości.'),
    7: Q('B', 'Czym jest @WebInitParam?', ['Parametrem z adresu', 'Ustawieniem startowym: nazwa i wartość', 'Polem formularza', 'Ciasteczkiem wysyłanym przy logowaniu'], 'Odczytasz je przez getInitParameter(). Wartość jest zawsze tekstem.'),
    8: Q('C', 'Czy @WebFilter ustala kolejność filtrów?', ['Tak, alfabetycznie', 'Tak, przez order', 'Nie', 'Tak, według długości wzorca adresu'], 'Kolejność ustaw w web.xml przez filter-mapping albo w kodzie.'),
    9: Q('A', 'Co mówi @WebListener bez parametrów?', ['Zarejestruj tę klasę jako listener', 'Uruchom ją co minutę', 'Pokaż ją w przeglądarce', 'Słuchaj wyłącznie zdarzeń myszy i klawiatury'], 'Rodzaj zdarzeń wynika z interfejsu, który implementuje klasa.'),
    10: Q('C', 'Co zyskujesz dzięki adnotacji?', ['Szybsze odpowiedzi', 'Krótsze hasła', 'Adres widać przy klasie', 'Możliwość zmiany adresu bez kompilacji'], 'Bez kompilacji zmienisz adres tylko w web.xml.'),
    11: Q('A', 'Co wypisze:', ['/konto', '[/konto]', 'konto', 'AccountServlet'], 'value() to tablica, więc bierzemy pierwszy element.', ANN('WebServlet info = AccountServlet.class.getAnnotation(WebServlet.class);\nSystem.out.println(info.value()[0]);', '@WebServlet("/konto")\nstatic class AccountServlet extends HttpServlet { }')),
    12: Q('C', 'Co wypisze:', ['1', '2', '0', 'null'], 'Adres wpisano w urlPatterns, a value zostało puste. Czytaj oba pola.', ANN('WebServlet info = AccountServlet.class.getAnnotation(WebServlet.class);\nSystem.out.println(info.value().length);', '@WebServlet(urlPatterns = "/konto")\nstatic class AccountServlet extends HttpServlet { }')),
    13: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], '@WebServlet nie przechodzi na klasę potomną. Child musi mieć własną adnotację.', ANN('System.out.println(Child.class.isAnnotationPresent(WebServlet.class));', '@WebServlet("/a")\nstatic class Parent extends HttpServlet { }\n\nstatic class Child extends Parent { }')),
    14: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'AccountServlet'], 'Brak name to pusty tekst. Dopiero serwer wstawi tam nazwę klasy.', ANN('System.out.println(AccountServlet.class.getAnnotation(WebServlet.class).name().isEmpty());', '@WebServlet("/konto")\nstatic class AccountServlet extends HttpServlet { }')),
    15: Q('A', 'Co wypisze:', ['-1', '0', '1', 'null'], 'Wartość ujemna oznacza: utwórz przy pierwszym żądaniu.', ANN('System.out.println(AccountServlet.class.getAnnotation(WebServlet.class).loadOnStartup());', '@WebServlet("/konto")\nstatic class AccountServlet extends HttpServlet { }')),
    16: Q('C', 'Co wypisze:', ['true', 'null', 'false', 'wyjątek'], 'Bez @Retention(RUNTIME) własna adnotacja nie jest widoczna w działającym programie.', 'public class Main {\n    @interface Mark { }\n\n    @Mark\n    static class Page { }\n\n    public static void main(String[] args) {\n        System.out.println(Page.class.isAnnotationPresent(Mark.class));\n    }\n}'),
    17: Q('D', 'Co wypisze:', ['waluta', 'PLN', 'null', 'waluta=PLN'], 'initParams to tablica małych adnotacji. Każda ma name() i value().', ANN('for (WebInitParam parameter : PriceServlet.class.getAnnotation(WebServlet.class).initParams()) {\n    System.out.println(parameter.name() + "=" + parameter.value());\n}', '@WebServlet(urlPatterns = "/cennik", initParams = @WebInitParam(name = "waluta", value = "PLN"))\nstatic class PriceServlet extends HttpServlet { }')),
    18: Q('B', 'Co wypisze:', ['0', '2', '1', '3'], 'Klasa bez adnotacji jest pomijana, tak jak przy skanowaniu przez serwer.', ANN('int found = 0;\nfor (Class<?> type : List.of(A.class, B.class, C.class)) {\n    if (type.isAnnotationPresent(WebServlet.class)) found++;\n}\nSystem.out.println(found);', '@WebServlet("/a")\nstatic class A extends HttpServlet { }\n\nstatic class B extends HttpServlet { }\n\n@WebServlet("/c")\nstatic class C extends HttpServlet { }')),
    19: Q('B', 'Co wypisze:', ['/konto', '/v2/konto', '/v2', 'błąd kompilacji'], 'Łączenie stałych static final kompilator liczy sam, więc wolno go użyć w adnotacji.', ANN('System.out.println(AccountServlet.class.getAnnotation(WebServlet.class).value()[0]);', 'static final String BASE = "/v2";\n\n@WebServlet(BASE + "/konto")\nstatic class AccountServlet extends HttpServlet { }')),
    20: Q('B', 'Adres ma pochodzić ze zmiennej środowiskowej. Czy @WebServlet(System.getenv("ADRES")) zadziała?', ['Tak', 'Nie skompiluje się', 'Tak, na Linuksie', 'Zadziała dopiero po ponownym uruchomieniu'], 'Adnotacja przyjmuje tylko stałe znane przy kompilacji. Zarejestruj serwlet w kodzie.'),
    21: Q('B', 'Dwie klasy mają @WebServlet("/konto"). Co się stanie?', ['Wygra nowsza', 'Aplikacja nie wystartuje', 'Zadziałają na zmianę', 'Druga dostanie automatycznie adres /konto2'], 'Tomcat rzuci IllegalArgumentException i poda obie nazwy.'),
    22: Q('B', '@WebServlet("konto") bez ukośnika. Skutek?', ['Działa jak /konto', 'Aplikacja nie wystartuje', 'Strona da 500', 'Adres zadziała tylko dla metody GET'], 'Adres musi zaczynać się od „/” albo „*.”. Powód znajdziesz w ostatnim „Caused by”.'),
    23: Q('B', '@WebServlet(name = "konto") i nic więcej. Co z /konto?', ['200', '404', 'Aplikacja nie wystartuje', 'Przekierowanie na stronę główną sklepu'], 'name to nie adres. Tomcat nie ostrzega, więc błąd widać dopiero po wejściu.'),
    24: Q('C', 'Podano value i urlPatterns naraz. Co zrobi Tomcat?', ['Połączy oba', 'Weźmie value', 'Nie uruchomi aplikacji', 'Weźmie ten, który zapisano jako drugi'], 'Kompilator to przepuści, więc sprawdź start, a nie tylko kompilację.'),
    25: Q('D', 'Dwie klasy mają to samo name i różne adresy. Co się stanie w Tomcacie?', ['Obie działają', 'Aplikacja nie ruszy', 'Obie dadzą 500', 'Po cichu zostanie tylko jedna'], 'Zwykle to skutek kopiowania. Usuń name, jeśli go nie używasz.'),
    26: Q('D', 'Klasa serwletu nie jest public. Kiedy zobaczysz błąd?', ['Przy kompilacji', 'Nigdy', 'Przy starcie Tomcata', 'Po wejściu na stronę: 500'], 'Obiekt powstaje przy pierwszym żądaniu. loadOnStartup pokaże to wcześniej w dzienniku.'),
    27: Q('B', '@WebListener na klasie bez publicznego konstruktora. Skutek?', ['Nic', 'Cała aplikacja nie działa', 'Listener ruszy później', 'Tylko pierwsza strona zwróci błąd'], 'Listenery powstają przy starcie, więc błąd od razu go zatrzymuje.'),
    28: Q('A', 'Kiedy użyć loadOnStartup?', ['Gdy init() trwa długo lub ma sprawdzić ustawienia', 'Zawsze', 'Gdy strona jest krótka', 'Gdy serwlet ma nie działać po starcie'], 'Inaczej pierwszy klient czeka albo jako pierwszy widzi błąd.'),
    29: Q('D', 'loadOnStartup = 1 i loadOnStartup = 2. Co znaczą liczby?', ['Liczbę obiektów', 'Sekundy', 'Liczbę wątków', 'Kolejność: mniejsza najpierw'], 'Przy tej samej liczbie kolejność wybiera serwer.'),
    30: Q('D', 'Serwlet ma name "cennik" i /cennik. web.xml dla nazwy cennik podaje /prices. Co działa?', ['Oba adresy', 'Tylko /cennik', 'Żaden', 'Tylko /prices'], 'Ta sama nazwa oznacza, że web.xml zastępuje adresy z adnotacji.'),
    31: Q('D', 'web.xml podaje tę samą klasę pod nazwą „panel” i adresem /ukryty. Co ze starym /admin?', ['Zniknie', 'Da 403', 'Przekieruje', 'Nadal działa'], 'Inna nazwa to drugi serwlet. Tak zostają zapomniane, otwarte adresy.'),
    32: Q('A', 'Co robi metadata-complete="true"?', ['Wyłącza szukanie adnotacji', 'Przyspiesza bazę', 'Dodaje brakujące adresy', 'Sprawdza, czy web.xml jest poprawny'], 'Uważaj: razem z serwletami znikną filtry ochrony z adnotacji.'),
    33: Q('A', 'Czego nie da się zrobić adnotacją?', ['Zarejestrować klasy z cudzej biblioteki', 'Podać dwóch adresów', 'Dodać parametru', 'Ustawić nazwy filtra lub serwletu'], 'Cudzego kodu nie zmienisz. Wpisz ją w web.xml albo zarejestruj w kodzie.'),
    34: Q('A', 'Chcesz ustalić kolejność filtrów z @WebFilter. Co zrobić?', ['Dodać filter-mapping w web.xml', 'Zmienić nazwy klas', 'Dodać sleep()', 'Przenieść pliki do innego katalogu'], 'Nazwy klas czasem „działają”, ale tylko przypadkiem i na jednym serwerze.'),
    35: Q('A', '@WebFilter(servletNames = "konto"). Kiedy zadziała?', ['Dla każdego adresu serwletu konto', 'Tylko dla /konto', 'Dla wszystkich stron', 'Gdy klient poda nazwę serwletu w adresie'], 'Nowy adres serwletu też będzie objęty bez zmiany filtra.'),
    36: Q('B', '@WebFilter("/konto") ma chronić konto. Co pominie?', ['/konto', '/konto/dane', '/konto?x=1', '/konto wysłane metodą POST'], 'Bez /* to dokładnie jeden adres. Napisz /konto/*.'),
    37: Q('D', 'Filtr z @WebFilter nie działa po forward(). Czego brakuje?', ['name', 'initParams', 'public', 'dispatcherTypes z FORWARD'], 'Domyślnie działa tylko REQUEST. Podając FORWARD, wpisz też REQUEST.'),
    38: Q('C', 'startAsync() rzuca wyjątek, choć serwlet ma asyncSupported = true. Czemu?', ['Za mało pamięci', 'Zły adres', 'Filtr na drodze nie ma tej zgody', 'Serwlet ma więcej niż jeden adres'], 'Zgodę musi mieć cały łańcuch, także filtry.'),
    39: Q('C', '@ServletSecurity chroni tylko POST. Co z GET?', ['Też chroniony', 'Zabroniony', 'Otwarty dla każdego', 'Zamieni się na POST po zalogowaniu'], 'Użyj @HttpConstraint, który obejmuje wszystkie metody. Tomcat ostrzega o tym w dzienniku.'),
    40: Q('B', 'Gdzie nie wpisywać hasła do bazy?', ['W zmiennej środowiskowej', 'W @WebInitParam', 'W sejfie na sekrety', 'W pliku poza repozytorium'], 'Adnotacja to część kodu. Hasło trafi do repozytorium i pliku .class.'),
    41: Q('A', 'Spring Boot nie widzi @WebServlet. Co dodać?', ['@ServletComponentScan', '@Entity', 'web.xml w katalogu domowym', 'Drugi serwer na innym porcie'], 'Częściej używa się tam ServletRegistrationBean albo zwykłego kontrolera.'),
    42: Q('B', 'Czym @GetMapping różni się od @WebServlet?', ['Niczym', 'Czyta ją Spring i dotyczy metody', 'Działa bez serwera', 'Dotyczy wyłącznie plików statycznych'], 'Pod spodem jest jeden serwlet, DispatcherServlet, który rozdziela żądania.'),
    43: Q('D', 'Czy sama adnotacja coś uruchamia?', ['Tak', 'Tak, przy kompilacji', 'Tak, w osobnym wątku', 'Nie, ktoś musi ją odczytać'], 'To opis. Pracę wykonuje serwer, framework albo Twój kod.'),
    44: Q('B', 'Jaka retencja jest potrzebna do odczytu refleksją?', ['SOURCE', 'RUNTIME', 'CLASS', 'Dowolna, byle adnotacja była publiczna'], 'Domyślna to CLASS i właśnie ona zaskakuje przy własnych adnotacjach.'),
    45: Q('A', 'Własny skaner wywołuje getAnnotation() i od razu value(). Co grozi?', ['NullPointerException dla klasy bez adnotacji', 'Nic', 'Podwójny adres', 'Zmiana wartości adnotacji w klasie'], 'getAnnotation() daje wtedy null. Sprawdź to, zanim odczytasz adres.'),
    46: Q('C', 'Adnotacja i ręczny wpis pod inną nazwą. Ile obiektów serwletu?', ['Jeden', 'Zero', 'Dwa', 'Tyle, ilu klientów w tej chwili'], 'Licznik w polu rozdzieli się na dwa. Drugi adres dopisz w urlPatterns.'),
    47: Q('D', 'Serwlet /konto/* i serwlet /konto/nowe. Kto obsłuży /konto/nowe?', ['Pierwszy', 'Oba', 'Losowy', 'Ten z dokładnym adresem'], 'Kolejność rejestracji nie ma tu znaczenia, inaczej niż przy filtrach.'),
    48: Q('C', 'Serwlety /konto/* i *.html. Kto obsłuży /konto/a.html?', ['*.html', 'Oba', '/konto/*', 'Żaden, bo adres pasuje do dwóch'], 'Początek adresu ma pierwszeństwo przed rozszerzeniem.'),
    49: Q('C', 'Co obsługuje @WebServlet("")?', ['Wszystkie strony', 'Nic', 'Tylko stronę główną', 'Każdy adres bez własnego serwletu'], 'Pusty tekst to dokładnie „/” aplikacji. Resztę bez dopasowania bierze „/”.'),
    50: Q('A', 'Czemu "/*" dla serwletu bywa złe?', ['Przejmuje też pliki CSS i obrazki', 'Nie działa', 'Jest wolniejsze o sekundę', 'Wymaga osobnego portu dla każdej strony'], 'Do obsługi całości użyj „/”. Wtedy *.css może mieć własny serwlet.'),
    51: Q('A', 'Adres w adnotacji i w pięciu linkach. Jak uniknąć pomyłek?', ['Jedna stała static final', 'Kopiowanie', 'Komentarz', 'Osobna adnotacja dla każdego linku'], 'Zmiana w jednym miejscu poprawi wszystko, a literówki złapie kompilator.'),
    52: Q('B', 'Zmieniono stałą PATH i skompilowano tylko jej klasę. Co z resztą?', ['Zobaczy nową', 'Może mieć starą wartość', 'Zniknie', 'Będzie czytała ją z pliku web.xml'], 'Kompilator wkleja stałe do klas, które ich używają. Zbuduj cały projekt od nowa.'),
    53: Q('D', 'Biblioteka w WEB-INF/lib ma klasę z @WebServlet("/debug"). Co się stanie?', ['Nic', 'Aplikacja nie ruszy', 'Adres będzie wymagał hasła', 'Adres /debug pojawi się w Twojej aplikacji'], 'Dlatego warto znać listę wszystkich adresów, a nie tylko własne klasy.'),
    54: Q('C', 'Start trwa 40 s, a w lib jest 200 bibliotek. Co pomoże?', ['Więcej adnotacji', 'Dłuższe nazwy', 'Ograniczenie skanowania bibliotek', 'Przeniesienie klas do jednego pliku'], 'Służy do tego jarScanner w Tomcacie albo metadata-complete.'),
    55: Q('A', 'Jak wypisać wszystkie adresy działającej aplikacji?', ['getServletContext().getServletRegistrations()', 'request.getURL()', 'Class.forName("*")', 'Przejrzeć ręcznie historię przeglądarki'], 'Każda rejestracja ma getMappings(). Pokaż to tylko administratorowi.'),
    56: Q('A', 'Jak wykryć cichy brak adresu przed wdrożeniem?', ['Testem, który sprawdza adnotacje i adresy', 'Większą pamięcią', 'Komentarzem', 'Pytaniem do klientów po wdrożeniu'], 'Prosty test refleksją działa w milisekundach i bez serwera.'),
    57: Q('A', 'Czy obiekt z adnotacją może mieć konstruktor z parametrem?', ['Tak, jeśli ma też bez parametrów', 'Nie, nigdy', 'Tak, serwer coś wpisze', 'Tak, wartości poda przeglądarka klienta'], 'Serwer użyje tego pustego. Zależności weź potem z ServletContext w init().'),
    58: Q('D', 'Serwlet diagnostyczny tylko na testach. Jak to zrobić?', ['Adnotacja z if', 'Trudny adres', 'Komentarz „nie wchodzić”', 'Zarejestrować go w kodzie zależnie od ustawienia'], 'Czego nie zarejestrowano, tego nikt nie wywoła.'),
    59: Q('A', 'Kiedy w starcie wolno dodać serwlet kodem?', ['Do końca contextInitialized()', 'Zawsze', 'Po pierwszym żądaniu', 'Tylko po zatrzymaniu całej aplikacji'], 'Później addServlet() rzuci IllegalStateException.'),
    60: Q('C', 'Do czego służy @MultipartConfig?', ['Do wielu wątków', 'Do wielu adresów', 'Do formularzy z plikami', 'Do dzielenia strony na kilka kolumn'], 'Ustawisz w niej limity rozmiaru. Bez niej getPart() rzuci wyjątek.'),
    61: Q('C', '@WebInitParam(name = "limit", value = "sto"). Kiedy wyjdzie błąd?', ['Przy kompilacji', 'Nigdy', 'Gdy init() zamieni tekst na liczbę', 'Podczas skanowania adnotacji przez serwer'], 'Dla kompilatora to zwykły tekst. Sprawdzaj wartości w init().'),
    62: Q('B', 'getInitParameter("limt") z literówką daje…', ['wyjątek', 'null', '0', 'najbardziej podobny parametr'], 'Sprawdź null od razu w init() i podaj nazwę w komunikacie.'),
    63: Q('C', 'Klasa ma @WebServlet, ale nie rozszerza HttpServlet. Skutek w Tomcacie?', ['Błąd kompilacji', 'Działa', 'Kod 500 po wejściu', 'Strona wyświetli kod źródłowy klasy'], 'Adnotację można postawić na każdej klasie. Rzutowanie nie uda się dopiero przy żądaniu.'),
    64: Q('C', 'Gdzie w projekcie Mavena leżą klasy po zbudowaniu WAR?', ['src/main/java', 'META-INF', 'WEB-INF/classes', 'W głównym katalogu, obok index.html'], 'Tego katalogu przeglądarka nie otworzy, a serwer go przegląda.'),
    65: Q('B', 'Projekt ma javax.servlet, a serwer to Tomcat 10. Co z adnotacjami?', ['Działają', 'Serwer ich nie rozpozna', 'Działają wolniej', 'Zostaną zamienione podczas startu'], 'Tomcat 10 zna jakarta.servlet. To inny pakiet, więc strony dadzą 404.'),
    66: Q('D', 'IDE pokazuje klasę, ale na serwerze jest 404. Co sprawdzisz?', ['Kolor ikony', 'Rozmiar okna', 'Liczbę metod', 'Czy klasa trafiła do WEB-INF/classes w WAR'], 'Otwórz WAR jak ZIP. Potem sprawdź adres i nazwę aplikacji w adresie.'),
    67: Q('C', 'Aplikacja działa pod /sklep, a serwlet ma @WebServlet("/konto"). Jaki jest pełny adres?', ['/konto', '/konto/sklep', '/sklep/konto', '/sklep/WEB-INF/konto'], 'Nazwy aplikacji nie wpisuj w adnotacji. Dodaje ją serwer.'),
    68: Q('C', 'Ktoś wpisał @WebServlet("/sklep/konto") w aplikacji /sklep. Gdzie jest strona?', ['/konto', '/sklep/konto', '/sklep/sklep/konto', 'Nigdzie, start się nie powiedzie'], 'Serwer dokłada nazwę aplikacji do adresu z adnotacji.'),
    69: Q('B', 'Dwa filtry z @WebFilter działają dobrze lokalnie, a na serwerze odwrotnie. Czemu?', ['Serwer jest zepsuty', 'Kolejność nie była nigdzie ustalona', 'Różne przeglądarki', 'Serwer uruchamia filtry od najkrótszego'], 'Zależy np. od kolejności plików na dysku. Zapisz ją w web.xml.'),
    70: Q('D', 'Co jest najlepsze dla 30 stron i dwóch filtrów z kolejnością?', ['Wszystko w web.xml', 'Wszystko w kodzie', 'Same adnotacje', 'Adnotacje dla stron, web.xml dla kolejności'], 'Można łączyć sposoby. Ważne, by jedna rzecz miała jeden zapis.'),
    71: Q('D', 'Po co name w @WebServlet?', ['To adres', 'To tytuł strony', 'To nazwa pliku', 'Do wskazania go w web.xml, filtrze i dzienniku'], 'Bez potrzeby nie nadawaj. Domyślna nazwa klasy jest niepowtarzalna.'),
    72: Q('B', 'Dlaczego nazwa „RoleFilter” w dzienniku jest lepsza niż „filtr1”?', ['Jest dłuższa', 'Od razu wiadomo, która klasa zawiodła', 'Działa szybciej', 'Serwer wymaga końcówki Filter w nazwie'], 'Przy błędzie szukasz klasy, a nie numeru.'),
    73: Q('C', 'Co znaczy asyncSupported = true?', ['Serwlet działa szybciej', 'Strona ma JavaScript', 'Serwletowi wolno użyć startAsync()', 'Każde żądanie dostaje dwa wątki'], 'To tylko zgoda. Kod asynchroniczny musisz napisać.'),
    74: Q('A', 'Jak nazwać zapis z adnotacją: „co ma być”, bez kroków?', ['Deklaratywny', 'Losowy', 'Rekurencyjny', 'Obiektowy z podwójnym dziedziczeniem'], 'Kod z addServlet() jest programowy: podajesz kolejne kroki.'),
    75: Q('D', 'Kompilator nie ostrzegł o złym adresie. Czemu?', ['Jest zepsuty', 'Adres był poprawny', 'Ostrzega tylko w Linuksie', 'Dla niego adres to zwykły tekst'], 'Znaczenie zna dopiero serwer. Dlatego potrzebny jest test startu.'),
    76: Q('B', 'Usunięto @WebServlet z klasy, a strona nadal działa po wgraniu. Co podejrzewasz?', ['Magię', 'Stary plik .class w wdrożeniu', 'Za długi adres', 'Przeglądarka uruchamia serwlet sama'], 'Zbuduj projekt od zera (clean) i wyczyść katalog work Tomcata.'),
    77: Q('B', 'Dwa JAR-y dodają filtr na /*. Jak je znaleźć?', ['Zgadywać', 'Wypisać getFilterRegistrations()', 'Zmienić port', 'Usunąć po kolei wszystkie własne klasy'], 'Lista pokaże też filtry, których nie ma w Twoim kodzie.'),
    78: Q('D', 'Test wchodzi na każdy adres i sprawdza kod. Czego nie wykryje?', ['Braku adresu', 'Kodu 500', 'Zgubionego serwletu', 'Adresu, o którym test nie wie'], 'Porównaj listę z testu z listą rejestracji z serwera.'),
    79: Q('D', 'Nowy panel dostał @WebServlet("/panel") i nic więcej. Kto wejdzie?', ['Tylko autor', 'Nikt', 'Tylko administrator', 'Każdy, kto zna lub zgadnie adres'], 'Adnotacja z adresem nie daje ochrony. Dodaj rolę lub filtr na wszystko oprócz listy publicznej.'),
    80: Q('C', 'rolesAllowed = "admin", a zalogowany klient dostał 403. Co to znaczy?', ['Błąd serwera', 'Zły adres', 'Nie ma roli admin', 'Musi wpisać hasło jeszcze raz'], '401 to „nie wiem, kim jesteś”, a 403 to „wiem, ale nie wolno”.'),
    81: Q('D', 'Rola w @ServletSecurity ma literówkę: "amdin". Skutek?', ['Wejdą wszyscy', 'Błąd kompilacji', 'Aplikacja nie ruszy', 'Nie wejdzie nikt, także administrator'], 'Taki błąd jest bezpieczny, ale uciążliwy. Użyj stałej na nazwę roli.'),
    82: Q('A', 'Jak przetestować ochronę panelu?', ['Wysłać GET, POST i PUT bez logowania', 'Wejść jako administrator', 'Przeczytać adnotację', 'Zapytać autora, czy dodał ochronę'], 'Testuj zakaz, a nie tylko to, że administrator wchodzi.'),
    83: Q('B', 'Czy adnotację @WebServlet może czytać Twój własny kod?', ['Nie', 'Tak, przez refleksję', 'Tylko Tomcat', 'Tylko w czasie kompilacji projektu'], 'Ma retencję RUNTIME. Tak zrobisz test albo własną listę adresów.'),
    84: Q('D', 'getDeclaredMethods() w rozdzielni: czy kolejność metod jest pewna?', ['Tak, z pliku', 'Tak, alfabetyczna', 'Tak, odwrotna', 'Nie, Java jej nie obiecuje'], 'Nie opieraj na niej wyboru. Dwa takie same adresy zgłoś jako błąd.'),
    85: Q('A', 'Jak Spring przyspiesza dopasowanie adresu do metody?', ['Raz czyta adnotacje i trzyma mapę', 'Czyta adnotacje przy każdym żądaniu', 'Pyta bazę', 'Uruchamia wszystkie metody jednocześnie'], 'Refleksja przy starcie, potem szybkie szukanie w mapie.'),
    86: Q('A', 'Ile zapisów zmieniasz, gdy adres jest w adnotacji i zapomnianym web.xml?', ['Dwa, inaczej wygra web.xml', 'Jeden', 'Zero', 'Trzy, razem z plikiem konfiguracji Javy'], 'Sprawdź web.xml, gdy zmiana w kodzie „nie działa”.'),
    87: Q('B', 'Adnotacja jest już zmieniona, a serwer używa starego adresu. Od czego zacząć?', ['Od wymiany dysku', 'Od ponownej kompilacji i wdrożenia', 'Od zmiany portu', 'Od wyczyszczenia ciasteczek klienta'], 'Adnotacja jest w pliku .class. Sam zapis źródła nic nie zmienia.'),
    88: Q('D', 'Czemu adnotacje wyparły web.xml w wielu projektach?', ['Są szyfrowane', 'web.xml już nie działa', 'Są szybsze', 'Adres jest przy kodzie i trudniej o rozjazd'], 'web.xml nadal działa i ma pierwszeństwo.'),
    89: Q('C', 'Co jest minusem adnotacji?', ['Nie działają z HTTPS', 'Wymagają bazy', 'Brak jednego miejsca z listą adresów', 'Można ich użyć tylko raz w projekcie'], 'Dlatego przydaje się strona lub test wypisujący wszystkie rejestracje.'),
    90: Q('B', 'Rekrutacja: „jak zarejestrujesz serwlet?”', ['Tylko web.xml', 'Adnotacją, w web.xml albo kodem', 'Przez bazę danych', 'Wystarczy umieścić klasę w projekcie'], 'Dodaj, kiedy który sposób: stały adres, kolejność, adres z ustawień.'),
    91: Q('C', 'Rekrutacja: „kto wygra: adnotacja czy web.xml?”', ['Adnotacja', 'Losowo', 'web.xml dla tej samej nazwy', 'Ten zapis, który powstał później'], 'Dopowiedz, że inna nazwa tworzy drugi serwlet.'),
    92: Q('D', 'Rekrutacja: „jak działają adnotacje?”', ['Same uruchamiają kod', 'Zmieniają metody', 'Są komentarzem', 'To opis, który ktoś odczytuje, np. refleksją'], 'Podaj przykład: @WebServlet czyta Tomcat, @GetMapping czyta Spring.'),
    93: Q('C', 'Rekrutacja: „kolejność filtrów z adnotacji?”', ['Alfabetyczna', 'Według daty', 'Nieokreślona, ustal ją w web.xml', 'Od najdłuższego wzorca adresu'], 'W Springu ustalisz ją przez FilterRegistrationBean.'),
    94: Q('D', 'Które zdanie jest fałszywe?', ['Adres zaczyna się od „/” lub „*.”', 'web.xml może zmienić adres', 'Brak adresu daje 404', 'Adnotacja przechodzi na klasę potomną'], 'Kod się dziedziczy, a adres nie. Klasa potomna potrzebuje własnej metki.'),
    95: Q('C', 'Co sprawdzisz w cudzym serwlecie z adnotacją?', ['Czcionkę', 'Liczbę pustych linii', 'Adres, ochronę i parametry', 'Czy nazwa klasy ma mniej niż 10 liter'], 'Szczególnie, czy rola obejmuje wszystkie metody.'),
    96: Q('C', '„Nowy serwlet daje 404”. Co sprawdzić po kolei?', ['Bazę, sieć, monitor', 'Tylko przeglądarkę', 'Adres, nazwę aplikacji, skanowanie, wdrożenie', 'Hasło administratora i wersję systemu'], '404 mówi, że serwer nie zna adresu, a nie że serwlet się zepsuł.'),
    97: Q('B', '„Nowy serwlet daje 500”. Co to zmienia?', ['Nic', 'Serwer zna adres, a zawiódł kod lub konstruktor', 'Adres jest zły', 'Aplikacja w ogóle się nie uruchomiła'], 'Zajrzyj do dziennika. Skanowanie i adres są w porządku.'),
    98: Q('A', '„Po dodaniu serwletu nie działa żadna strona”. Co podejrzewasz?', ['Podwójny lub zły adres', 'Wolną sieć', 'Za długi doGet()', 'Zbyt wiele otwartych kart przeglądarki'], 'Takie błędy zatrzymują start całej aplikacji. Czytaj pierwszy błąd z dziennika.'),
    99: Q('A', 'Wybierz dobrą adnotację dla konta i podstron.', ['@WebServlet("/konto/*")', '@WebServlet("konto/*")', '@WebServlet("/konto*")', '@WebServlet(name = "/konto/*")'], '„/konto*” to zwykły tekst z gwiazdką, a nie wzorzec. Gwiazdka działa po ukośniku.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Adnotacja uruchamia serwlet', 'web.xml jest zabroniony', 'Adnotacja to metka, którą serwer czyta przy starcie', 'Każda klasa z adnotacją jest chroniona'], 'Jeśli nikt jej nie czyta albo brakuje adresu, zobaczysz 404.'),
  },
  grafiki: [
    { plik: 'q-kody', pytania: [96, 97, 98, 23, 26], svg: ['warstwy', { title: 'Nowy serwlet i…',
      alt: '404: serwer nie zna adresu, sprawdź adres i skanowanie. 500: zna adres, zawiódł kod lub konstruktor. Nic nie działa: start zatrzymał podwójny lub zły adres.',
      rows: [{ name: 'jest 404', desc: 'serwer nie zna tego adresu', tag: 'adres, skan', tone: 'vio' }, { name: 'jest 500', desc: 'zna adres, ale zawiódł kod', tag: 'dziennik', tone: 'host' }, { name: 'nic nie działa', desc: 'start zatrzymał błąd', tag: 'dwa adresy?', tone: 'no' }, { name: 'jest 200', desc: 'sprawdź jeszcze, kto może wejść', tag: 'ochrona', tone: 'ok' }], note: 'Kod odpowiedzi mówi, gdzie zacząć szukać.' }] },
    { plik: 'q-webxml', pytania: [30, 31, 91], svg: ['warstwy', { title: 'Adnotacja /admin i wpis /ukryty w web.xml',
      alt: 'Ta sama nazwa: działa tylko /ukryty. Inna nazwa: działają /admin i /ukryty.',
      rows: [{ name: 'ta sama nazwa', desc: 'działa tylko /ukryty', tag: 'zamiana', tone: 'ok' }, { name: 'inna nazwa', desc: 'działa /admin i /ukryty', tag: 'dwa serwlety', tone: 'no' }], note: 'Bez name w adnotacji nazwą jest pełna nazwa klasy.' }] },
    { plik: 'q-wzorce', pytania: [47, 48, 49, 50], svg: ['przeplyw', { title: 'Kto dostanie żądanie?',
      alt: 'Najpierw dokładny adres /konto/nowe, potem początek /konto/*, potem rozszerzenie *.html, na końcu domyślny ukośnik.',
      steps: [{ code: '/konto/nowe', lines: ['1. dokładny', 'adres'], tone: 'ok' }, { code: '/konto/*', lines: ['2. najdłuższy', 'początek'], tone: 'net' }, { code: '*.html', lines: ['3. rozszerzenie', 'pliku'], tone: 'vio' }, { code: '/', lines: ['4. gdy nic', 'nie pasuje'], tone: 'host' }], note: 'Wygrywa jeden serwlet. Filtry działają wszystkie, które pasują.' }] },
    { plik: 'q-metody', pytania: [39, 79, 82], svg: ['warstwy', { title: 'Panel z ochroną samego POST',
      alt: 'Bez logowania: GET 200, POST 403, PUT 200. Z HttpConstraint wszystkie dają 403.',
      rows: [{ name: 'GET', desc: 'nikt o nim nie pomyślał', tag: '200', tone: 'no' }, { name: 'POST', desc: 'wpisany w adnotacji', tag: '403', tone: 'ok' }, { name: 'PUT', desc: 'nikt o nim nie pomyślał', tag: '200', tone: 'no' }], note: '@HttpConstraint(rolesAllowed = …) zamyka wszystkie trzy.' }] },
    { plik: 'q-retencja', pytania: [16, 44, 43], svg: ['przeplyw', { title: 'Jak długo żyje adnotacja?',
      alt: 'SOURCE znika przy kompilacji. CLASS zostaje w pliku, ale refleksja jej nie widzi. RUNTIME widać w działającym programie.',
      steps: [{ code: 'SOURCE', lines: ['tylko w kodzie', 'np. @Override'], tone: 'brak' }, { code: 'CLASS', lines: ['w pliku .class', 'domyślna'], tone: 'vio' }, { code: 'RUNTIME', lines: ['widzi ją program', '@WebServlet'], tone: 'ok' }], note: 'Własna adnotacja „nie działa”? Zwykle brakuje RUNTIME.' }] },
  ],
};
