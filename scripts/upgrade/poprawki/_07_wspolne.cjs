// Wspolne klocki opisow rozdzialu 07 (serwlety)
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
// klient do zadan z trescia i naglowkami
const CALL = `static HttpResponse<String> call(Server server, String method, String path, String body, String... headers)
        throws IOException, InterruptedException {
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + path))
            .method(method, HttpRequest.BodyPublishers.ofString(body));
    if (headers.length > 0) request.headers(headers);
    return HttpClient.newHttpClient().send(request.build(), HttpResponse.BodyHandlers.ofString());
}

`;
const wc = (n, t) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
// klasa serwletu z dowolnymi skladowymi: do zadan i do quizu
const KL = (nazwa, skladowe) => `static class ${nazwa} extends HttpServlet {\n${wc(4, skladowe)}\n}\n\n`;
const metoda = (nazwa, body, rzuca = 'IOException') => `@Override\nprotected void ${nazwa}(HttpServletRequest request, HttpServletResponse response)${rzuca ? ' throws ' + rzuca : ''} {\n${wc(4, body)}\n}`;
const GK = (skladowe, adres = '/a') => `// adres: ${adres}\nclass PageServlet extends HttpServlet {\n${wc(4, skladowe)}\n}`;
const PR = body => 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n' + wc(8, body) + '\n    }\n}';
// klient z ciasteczkami; wymaga importu net.CookieManager
const BROWSER = `// jak przeglądarka: sam odsyła ciasteczka
static class Browser {
    final CookieManager cookies = new CookieManager();
    private final HttpClient http = HttpClient.newBuilder().cookieHandler(cookies).build();
    private final String base;

    Browser(Server server) {
        base = "http://localhost:" + server.tomcat.getConnector().getLocalPort();
    }

    HttpResponse<String> send(String method, String path) throws IOException, InterruptedException {
        HttpRequest request = HttpRequest.newBuilder(URI.create(base + path)).method(method, HttpRequest.BodyPublishers.noBody()).build();
        return http.send(request, HttpResponse.BodyHandlers.ofString());
    }

    String get(String path) throws IOException, InterruptedException {
        return send("GET", path).body();
    }
}

`;
// rejestracja filtra w embedded Tomcat i klasa filtra
const FILTR = `// kolejność wywołań tej metody = kolejność filtrów
static void filter(Server server, String name, Filter filter, String... patterns) {
    FilterDef definition = new FilterDef();
    definition.setFilterName(name);
    definition.setFilter(filter);
    server.context.addFilterDef(definition);
    FilterMap map = new FilterMap();
    map.setFilterName(name);
    for (String pattern : patterns) map.addURLPattern(pattern);
    server.context.addFilterMap(map);
}

`;
const FILTR_IMP = ['jakarta.servlet.Filter', 'jakarta.servlet.FilterChain', 'jakarta.servlet.ServletException', 'jakarta.servlet.http.HttpFilter',
  'org.apache.tomcat.util.descriptor.web.FilterDef', 'org.apache.tomcat.util.descriptor.web.FilterMap'];
const FM = (body) => `@Override\nprotected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain)\n        throws IOException, ServletException {\n${wciecie(body, 4)}\n}`;
const FL = (name, body, pola) => `static class ${name} extends HttpFilter {\n${wciecie((pola ? pola + '\n\n' : '') + FM(body), 4)}\n}\n\n`;

module.exports = { FILTR, FILTR_IMP, FM, FL, BROWSER, CALL, KL, metoda, GK, PR, imp, wciecie, main, G, Q, serwlet, SERWER, S_IMP, SV, RQ, RS, SE, SCF, LI, AL, MAP, LHM, AI, CF, CDL };
