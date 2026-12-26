// 07/02 kontenery i wdrozenie
const { imp, main, G, Q, serwlet, SERWER, S_IMP, SV, RQ, RS, LI, AL, MAP, LHM, AI, CF } = require('./_07_wspolne.cjs');
const P = body => 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n' + body.split('\n').map(x => x ? '        ' + x : x).join('\n') + '\n    }\n}';
const JAR = ['io.OutputStream', 'util.jar.Attributes', 'util.jar.JarEntry', 'util.jar.JarOutputStream', 'util.jar.Manifest', 'nio.charset.StandardCharsets'];
const WAR = `// tworzy archiwum .war lub .jar z podanych plików
static void pack(Path archive, String mainClass, Map<String, String> files) throws IOException {
    Manifest manifest = new Manifest();
    manifest.getMainAttributes().put(Attributes.Name.MANIFEST_VERSION, "1.0");
    if (mainClass != null) manifest.getMainAttributes().put(Attributes.Name.MAIN_CLASS, mainClass);
    try (OutputStream out = Files.newOutputStream(archive); JarOutputStream jar = new JarOutputStream(out, manifest)) {
        for (Map.Entry<String, String> file : files.entrySet()) {
            jar.putNextEntry(new JarEntry(file.getKey()));
            jar.write(file.getValue().getBytes(StandardCharsets.UTF_8));
        }
    }
}

`;
const DEPLOY = `// rozpakowuje WAR i uruchamia go pod adresem /sklep
static void deploy(Server server, Path war) throws IOException {
    Files.createDirectories(server.tomcat.getServer().getCatalinaBase().toPath().resolve("webapps"));
    server.tomcat.addWebapp("/sklep", war.toAbsolutePath().toString());
}

`;
const OK = serwlet('OkServlet', 'response.getWriter().print("ok");');
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Program działa u Ciebie. Jak ma zacząć działać u klientów? Możesz wrzucić go do cudzego Tomcata albo zabrać serwer ze sobą w jednym pliku. Poznasz oba sposoby i ustawienia, które ratują stronę: limity, dziennik, prawdziwy adres klienta i spokojne zatrzymanie.' },
    { naglowek: 'Co dokładnie robi kontener serwletów', nowyNaglowek: 'WAR i JAR', tekst: 'WAR to archiwum z samą aplikacją. Serwer jest osobno i może mieć w sobie wiele aplikacji. Wykonywalny JAR zawiera aplikację razem z serwerem i startuje przez `java -jar`. Spring Boot domyślnie tworzy taki JAR.' },
    { naglowek: 'WAR vs embedded jako wynajem mieszkania vs własny dom', nowyNaglowek: 'Pokój w bloku i kamper', tekst: 'WAR to pokój w bloku: wprowadzasz się z rzeczami, a ogrzewanie i prąd są wspólne z sąsiadami. JAR z serwerem to kamper: wszystko masz ze sobą i ruszasz, dokąd chcesz. Za to o silnik dbasz sam.' },
    { naglowek: 'WAR vs JAR — dwa modele wdrożenia', nowyNaglowek: 'Co jest w środku?', tekst: 'Zajrzyj do obu plików. To zwykłe archiwa ZIP:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Zawartość sklep.war i sklep.jar',
      alt: 'WAR ma pliki publiczne, WEB-INF z klasami i bibliotekami, ale bez serwera. Wykonywalny JAR ma klasy, biblioteki, Tomcata i nazwę klasy startowej.',
      rows: [{ name: 'WAR: index.html, css/', desc: 'może je pobrać każdy', tag: 'publiczne', tone: 'net' }, { name: 'WAR: WEB-INF/', desc: 'klasy, biblioteki i web.xml; adres daje 404', tag: 'ukryte', tone: 'vio' }, { name: 'WAR: serwer', desc: 'trzeba go mieć osobno', tag: 'brak', tone: 'no' }, { name: 'JAR: klasy, biblioteki', desc: 'wśród bibliotek jest Tomcat', tag: 'razem', tone: 'ok' }, { name: 'JAR: Main-Class', desc: 'wpis, dzięki któremu działa java -jar', tag: 'start', tone: 'ok' }], note: 'Podejrzysz je poleceniem: jar tf sklep.war' }] } },
    { naglowek: 'Najpopularniejsze kontenery serwletów', nowyNaglowek: 'Tomcat, Jetty, Undertow', tekst: 'Wszystkie trzy uruchamiają serwlety. W Spring Boot 3 zmieniasz je w `pom.xml`, bez zmian w serwletach:', kod: `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-web</artifactId>
  <exclusions>
    <exclusion>                               <!-- bez Tomcata -->
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-tomcat</artifactId>
    </exclusion>
  </exclusions>
</dependency>
<dependency>                                  <!-- z Jetty -->
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-jetty</artifactId>
</dependency>` },
    { naglowek: 'Demonstracja — ten sam Tomcat, uruchomiony programowo', nowyNaglowek: 'Praktyka: ustawienia na produkcję', tekst: 'Connector odpowiada za sieć, a Valve ogląda każde żądanie:', kod: `Connector connector = tomcat.getConnector();
connector.setProperty("maxThreads", "100");            // domyślnie 200
connector.setProperty("connectionTimeout", "10000");   // milisekundy
connector.setProperty("compression", "on");            // gzip dla większych tekstów

RemoteIpValve proxy = new RemoteIpValve();             // adres klienta zza pośrednika
proxy.setProtocolHeader("X-Forwarded-Proto");
tomcat.getEngine().getPipeline().addValve(proxy);

ErrorReportValve errors = new ErrorReportValve();      // bez śladu błędu i wersji
errors.setShowReport(false);
errors.setShowServerInfo(false);
tomcat.getHost().getPipeline().addValve(errors);` },
    { naglowek: 'Jak wybrać model wdrożenia dla nowego projektu', nowyNaglowek: 'Kto naprawdę pyta?', tekst: 'Na produkcji przed Tomcatem stoi zwykle Nginx albo inny pośrednik:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Adres klienta po drodze',
      alt: 'Klient 83.1.2.3 łączy się przez HTTPS z Nginx, ten dopisuje nagłówki i łączy się z Tomcatem przez HTTP. Bez RemoteIpValve serwlet widzi adres Nginx, a z nim adres klienta.',
      steps: [{ code: 'klient', lines: ['83.1.2.3', 'HTTPS'], tone: 'net' }, { code: 'Nginx', lines: ['dopisuje', 'X-Forwarded-For'], tone: 'host' }, { code: 'bez Valve', lines: ['getRemoteAddr()', 'to adres Nginx'], tone: 'no' }, { code: 'RemoteIpValve', lines: ['getRemoteAddr()', 'to 83.1.2.3'], tone: 'ok' }], note: 'Nagłówkowi wierz tylko wtedy, gdy przysłał go Twój pośrednik.' }] } },
    { naglowek: 'Model klasyczny (external/standalone)', nowyNaglowek: 'Jak działa folder webapps?', tekst: 'Kopiujesz `sklep.war` do `webapps/` działającego Tomcata. Serwer rozpakowuje plik i udostępnia aplikację pod adresem `/sklep`, czyli pod nazwą pliku. Plik `ROOT.war` trafia pod `/`. Dlatego linki w aplikacji muszą zaczynać się od `request.getContextPath()`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Boot i Docker: jeden JAR w jednym kontenerze.\n- Bank lub urząd: WAR na wspólnym serwerze aplikacji.\n- Jenkins: program rozprowadzany jako WAR, który umie też uruchomić się sam.\n- Testy: Tomcat startuje w pamięci na kilka sekund.' },
    { naglowek: 'Pułapka: mylenie WAR z uruchamialnym programem', nowyNaglowek: 'Pułapki', tekst: '- Zwykły WAR nie startuje przez `java -jar`, bo nie ma klasy startowej.\n- Link `/koszyk` nie zadziała, gdy aplikacja działa pod `/sklep`.\n- Tomcat 9 potrzebuje `javax.servlet`, a Tomcat 10 `jakarta.servlet`.\n- Za pośrednikiem `getRemoteAddr()` pokazuje adres pośrednika.\n- Pliki zapisane w folderze aplikacji znikną przy następnym wdrożeniu.\n- Zajęty port: w osadzonym Tomcacie `start()` domyślnie nie rzuca wyjątku. Włącz `setThrowOnFailure(true)`.' },
    { naglowek: 'Próba uruchomienia WAR jak samodzielnego programu', nowyNaglowek: 'Źle: założenia, które pękną na serwerze', tekst: 'Na komputerze programisty wszystko działa:', kod: `// java -jar sklep.war   ->   no main manifest attribute

out.println("<a href='/koszyk'>Koszyk</a>");           // pod /sklep to zły adres

Files.writeString(Path.of("webapps/sklep/zdjecia/7.jpg"), data);   // zniknie po wdrożeniu

if (limiter.tooMany(request.getRemoteAddr())) {        // za Nginx wszyscy mają jeden adres
    response.sendError(429);                           // blokada dla całego świata
}` },
    { naglowek: 'Naprawa: właściwe użycie każdego formatu', nowyNaglowek: 'Dobrze: niezależnie od miejsca', tekst: 'Adres aplikacji bierzesz z żądania, a ustawienia ze środowiska:', kod: `// WAR:  kopia do webapps/ działającego Tomcata
// JAR:  java -jar sklep.jar

out.println("<a href='" + request.getContextPath() + "/koszyk'>Koszyk</a>");

Path uploads = Path.of(System.getenv("UPLOAD_DIR"));   // poza folderem aplikacji
Files.write(uploads.resolve("7.jpg"), data);

// z RemoteIpValve getRemoteAddr() podaje prawdziwego klienta
if (limiter.tooMany(request.getRemoteAddr())) response.sendError(429);` },
    { naglowek: 'Kiedy klasyczny, a kiedy embedded', nowyNaglowek: 'Kiedy WAR, a kiedy JAR?', tekst: '- Nowy projekt, Docker, chmura: JAR z serwerem.\n- Firma ma wspólny serwer aplikacji i ludzi, którzy o niego dbają: WAR.\n- Wiele aplikacji na jednej maszynie: osobne JAR-y są od siebie lepiej oddzielone. Awaria pamięci jednej nie wyłączy reszty.\n- Tomcat, Jetty czy Undertow: zacznij od domyślnego. Zmieniaj, gdy pomiar pokaże powód.' },
    { naglowek: 'Podsumowanie', tekst: 'WAR potrzebuje serwera, a wykonywalny JAR zabiera go ze sobą. Aplikacja może działać pod dowolnym adresem, więc używaj `getContextPath()`. Na produkcji ustaw limity, dziennik i ukryj szczegóły błędów. Za pośrednikiem włącz `RemoteIpValve`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zbuduj w kodzie mały sklep.war z plikiem index.html i wdróż go w osadzonym Tomcacie pod /sklep. Pobierz stronę główną.', hint: 'WAR to ZIP. Użyj JarOutputStream, a potem tomcat.addWebapp(adres, plik).', solution: imp(...S_IMP, ...JAR, MAP) + SERWER + WAR + DEPLOY + main(`Path war = Files.createTempFile("sklep", ".war");
pack(war, null, Map.of("index.html", "<h1>Sklep</h1>", "css/styl.css", "h1 { color: green }"));
try (Server server = new Server()) {
    deploy(server, war);
    server.start();
    System.out.println(server.get("/sklep/")); // <h1>Sklep</h1>
    System.out.println(server.get("/sklep/css/styl.css")); // h1 { color: green }
    System.out.println(server.send("GET", "/index.html").statusCode()); // 404: aplikacja jest pod /sklep
}
Files.delete(war);`) },
    2: { prompt: 'Sprawdź, które pliki z WAR może pobrać każdy: index.html, kopia.zip, WEB-INF/ustawienia.properties i META-INF/MANIFEST.MF.', hint: 'Kontener odmawia dostępu do WEB-INF i META-INF. Reszta jest publiczna.', solution: imp(...S_IMP, ...JAR, MAP) + SERWER + WAR + DEPLOY + main(`Path war = Files.createTempFile("sklep", ".war");
pack(war, null, Map.of("index.html", "<h1>Sklep</h1>", "kopia.zip", "stara baza klientów",
        "WEB-INF/ustawienia.properties", "haslo=kot123"));
try (Server server = new Server()) {
    deploy(server, war);
    server.start();
    for (String file : new String[]{"index.html", "kopia.zip", "WEB-INF/ustawienia.properties", "META-INF/MANIFEST.MF"}) {
        int status = server.send("GET", "/sklep/" + file).statusCode();
        System.out.println(file + ": " + (status == 200 ? "publiczny" : "ukryty, kod " + status));
    }
}
Files.delete(war);
// index.html i kopia.zip są publiczne. Zapomniana kopia w głównym folderze to częsty wyciek.`) },
    3: { prompt: 'Napisz runnable(Path), które powie, czy archiwum da się uruchomić przez java -jar. Sprawdź sklep.war, biblioteka.jar i aplikacja.jar.', hint: 'JarFile.getManifest() i atrybut Main-Class.', solution: imp(...JAR, 'util.jar.JarFile', MAP, 'io.IOException', 'nio.file.Files', 'nio.file.Path') + WAR + `static String runnable(Path archive) throws IOException {
    try (JarFile jar = new JarFile(archive.toFile())) {
        Manifest manifest = jar.getManifest();
        String mainClass = manifest == null ? null : manifest.getMainAttributes().getValue(Attributes.Name.MAIN_CLASS);
        return mainClass == null ? "nie, brak Main-Class" : "tak, startuje " + mainClass;
    }
}

` + main(`Path folder = Files.createTempDirectory("archiwa");
Map<String, String> names = Map.of("aplikacja.jar", "pl.sklep.Main", "biblioteka.jar", "", "sklep.war", "");
for (String name : new String[]{"sklep.war", "biblioteka.jar", "aplikacja.jar"}) {
    Path archive = folder.resolve(name);
    pack(archive, names.get(name).isEmpty() ? null : names.get(name), Map.of("opis.txt", name));
    System.out.println(name + ": " + runnable(archive));
    Files.delete(archive);
}
Files.delete(folder);
// O uruchamianiu nie decyduje rozszerzenie, tylko wpis i obecność klas w środku.`) },
    4: { prompt: 'Przejrzyj zawartość WAR i podziel pliki na: klasy, biblioteki, ustawienia ukryte i publiczne. Zgłoś biblioteki serwletów, których nie powinno tam być.', hint: 'WEB-INF/classes, WEB-INF/lib, reszta WEB-INF i wszystko poza nim. API serwletów daje serwer.', solution: imp(LI, MAP, 'util.TreeMap', AL) + `static String kind(String path) {
    if (path.startsWith("WEB-INF/classes/")) return "klasy";
    if (path.startsWith("WEB-INF/lib/")) return "biblioteki";
    if (path.startsWith("WEB-INF/") || path.startsWith("META-INF/")) return "ukryte";
    return "publiczne";
}

` + main(`List<String> files = List.of("index.html", "WEB-INF/web.xml", "WEB-INF/classes/pl/sklep/Shop.class",
        "WEB-INF/lib/gson-2.11.0.jar", "WEB-INF/lib/jakarta.servlet-api-6.0.0.jar", "js/koszyk.js", "META-INF/MANIFEST.MF");
Map<String, List<String>> groups = new TreeMap<>();
for (String file : files) groups.computeIfAbsent(kind(file), k -> new ArrayList<>()).add(file.substring(file.lastIndexOf('/') + 1));
groups.forEach((name, list) -> System.out.println(name + ": " + list));
files.stream().filter(file -> file.contains("servlet-api"))
        .forEach(file -> System.out.println("zbędne, ma je serwer: " + file));
// Zbędną bibliotekę usuniesz, ustawiając w pom.xml zakres provided.`, '') },
    5: { prompt: 'Uruchom na jednym serwerze dwie aplikacje: /sklep i /blog z serwletem /info. Wypisz adres aplikacji, adres serwletu i cały adres.', hint: 'tomcat.addContext("/sklep", null). Metody: getContextPath(), getServletPath(), getRequestURI().', solution: imp(...S_IMP) + SERWER + serwlet('InfoServlet', `response.getWriter().print("aplikacja " + request.getContextPath()
        + ", serwlet " + request.getServletPath() + ", razem " + request.getRequestURI());`) + main(`try (Server server = new Server().add("/info", new InfoServlet())) {
    for (String app : new String[]{"/sklep", "/blog"}) {
        Context context = server.tomcat.addContext(app, null);
        Tomcat.addServlet(context, "info", new InfoServlet()); // nazwa musi być inna tylko w obrębie aplikacji
        context.addServletMappingDecoded("/info", "info");
    }
    server.start();
    for (String path : new String[]{"/info", "/sklep/info", "/blog/info"}) System.out.println(server.get(path));
}
// W aplikacji głównej getContextPath() to pusty tekst.`) },
    6: { prompt: 'Sprawdź, dokąd prowadzą trzy linki ze strony /sklep/lista: „/koszyk”, „koszyk” i getContextPath() + „/koszyk”. Który jest zawsze dobry?', hint: 'Przeglądarka składa adres tak jak URI.resolve().', solution: imp(...S_IMP) + SERWER + serwlet('LinksServlet', `response.getWriter().println("/koszyk");
response.getWriter().println("koszyk");
response.getWriter().println(request.getContextPath() + "/koszyk");`) + OK + main(`try (Server server = new Server()) {
    Context context = server.tomcat.addContext("/sklep", null);
    Tomcat.addServlet(context, "links", new LinksServlet());
    Tomcat.addServlet(context, "cart", new OkServlet());
    context.addServletMappingDecoded("/lista", "links");
    context.addServletMappingDecoded("/dzial/buty", "links");
    context.addServletMappingDecoded("/koszyk", "cart");
    server.start();
    for (String page : new String[]{"/sklep/lista", "/sklep/dzial/buty"}) {
        for (String link : server.get(page).lines().toList()) {
            String target = URI.create(page).resolve(link).toString();
            System.out.println(page + " + " + link + " = " + target + " -> " + server.send("GET", target).statusCode());
        }
    }
}
// „/koszyk” zawsze 404, „koszyk” działa tylko z /sklep/lista, a wersja z getContextPath() wszędzie.`) },
    7: { prompt: 'Włącz HTTP/2 w Tomcacie i sprawdź wersję protokołu po obu stronach. Porównaj z klientem, który umie tylko HTTP/1.1.', hint: 'connector.addUpgradeProtocol(new Http2Protocol()), response.version() i request.getProtocol().', solution: imp(...S_IMP, 'org.apache.coyote.http2.Http2Protocol') + SERWER + serwlet('ProtocolServlet', 'response.getWriter().print(request.getProtocol());') + main(`try (Server server = new Server().add("/wersja", new ProtocolServlet())) {
    server.tomcat.getConnector().addUpgradeProtocol(new Http2Protocol());
    server.start();
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/wersja");
    for (HttpClient.Version version : HttpClient.Version.values()) {
        HttpClient client = HttpClient.newBuilder().version(version).build();
        HttpResponse<String> response = client.send(HttpRequest.newBuilder(address).build(), HttpResponse.BodyHandlers.ofString());
        System.out.println("klient " + version + ": serwlet widzi " + response.body() + ", odpowiedź " + response.version());
        if (version == HttpClient.Version.HTTP_2) break;
    }
}
// HTTP_1_1: HTTP/1.1. HTTP_2: HTTP/2.0. Serwlet się nie zmienił.`) },
    8: { prompt: 'Obsłuż 100 wolnych żądań (każde 100 ms): raz pulą 10 wątków, raz wątkami wirtualnymi. Porównaj czasy.', hint: 'connector.getProtocolHandler().setExecutor(Executors.newVirtualThreadPerTaskExecutor()).', solution: imp(...S_IMP, 'util.concurrent.ExecutorService', 'util.concurrent.Executors') + SERWER + serwlet('SlowServlet', `try {
    Thread.sleep(100); // udaje bazę danych
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}
response.getWriter().print(Thread.currentThread().isVirtual());`) + `static long millis(boolean virtual) throws Exception {
    try (Server server = new Server().add("/wolno", new SlowServlet());
         ExecutorService threads = Executors.newVirtualThreadPerTaskExecutor()) {
        if (virtual) server.tomcat.getConnector().getProtocolHandler().setExecutor(threads);
        else server.tomcat.getConnector().setProperty("maxThreads", "10");
        server.start();
        System.out.println("wątek wirtualny: " + server.get("/wolno"));
        long start = System.nanoTime();
        try (ExecutorService clients = Executors.newFixedThreadPool(100)) {
            for (int i = 0; i < 100; i++) clients.submit(() -> server.get("/wolno"));
        }
        return (System.nanoTime() - start) / 1_000_000;
    }
}

` + main(`long pool = millis(false), virtual = millis(true);
System.out.println("pula 10 wątków co najmniej sekundę: " + (pool >= 950)); // true: 10 tur po 100 ms
System.out.println("wirtualne szybciej: " + (virtual < pool)); // true
// Baza nadal ma swój limit połączeń. Wątki wirtualne go nie podniosą.`) },
    9: { prompt: 'Dodaj drugi port dla administratora. Strona /admin ma działać tylko na nim, a na zwykłym porcie dawać 404.', hint: 'new Connector() dodaj przez tomcat.getService().addConnector(). W serwlecie sprawdź request.getLocalPort().', solution: imp(...S_IMP, 'org.apache.catalina.connector.Connector') + SERWER + `static class AdminServlet extends HttpServlet {
    private final transient Connector allowed;

    AdminServlet(Connector allowed) {
        this.allowed = allowed;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (request.getLocalPort() != allowed.getLocalPort()) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND); // nie zdradza, że strona istnieje
            return;
        }
        response.getWriter().print("panel");
    }
}

` + main(`Connector admin = new Connector();
admin.setPort(0);
admin.setProperty("address", "127.0.0.1"); // dostępny tylko z tej maszyny
try (Server server = new Server().add("/admin", new AdminServlet(admin))) {
    server.tomcat.getConnector(); // najpierw zwykły port
    server.tomcat.getService().addConnector(admin);
    server.start();
    System.out.println("zwykły port: " + server.send("GET", "/admin").statusCode()); // 404
    HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + admin.getLocalPort() + "/admin")).build();
    System.out.println("port administratora: "
            + HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body()); // panel
}`) },
    10: { prompt: 'Włącz dziennik dostępu Tomcata do pliku. Wyślij cztery żądania i odczytaj z pliku metodę, adres i kod.', hint: 'AccessLogValve: setDirectory, setPattern("%m %U%q %s") i setBuffered(false).', solution: imp(...S_IMP, 'org.apache.catalina.valves.AccessLogValve') + SERWER + OK + main(`Path logs = Files.createTempDirectory("dziennik");
try (Server server = new Server().add("/buty", new OkServlet())) {
    AccessLogValve log = new AccessLogValve();
    log.setDirectory(logs.toString());
    log.setPrefix("dostep");
    log.setSuffix(".txt");
    log.setPattern("%m %U%q %s"); // metoda, adres z parametrami, kod
    log.setBuffered(false); // bez czekania na pełny bufor
    server.tomcat.getHost().getPipeline().addValve(log);
    server.start();
    server.get("/buty");
    server.get("/buty?rozmiar=42");
    server.send("POST", "/buty");
    server.get("/brak");
}
try (Stream<Path> files = Files.list(logs)) {
    for (Path file : files.toList()) {
        Files.readAllLines(file).forEach(System.out::println);
        Files.delete(file);
    }
}
Files.delete(logs);
// GET /buty 200, GET /buty?rozmiar=42 200, POST /buty 405, GET /brak 404
// Uwaga: %q zapisuje parametry. Nie przesyłaj w adresie haseł ani kluczy.`) },
    11: { prompt: 'Z linii dziennika („adres metoda ścieżka kod”) policz żądania na adres klienta, udział błędów 5xx i najczęstszą stronę 404.', hint: 'split(" ") i Collectors.groupingBy(..., counting()).', solution: imp(LI, MAP, 'util.TreeMap', 'util.stream.Collectors') + `record Entry(String client, String method, String path, int status) {
    static Entry parse(String line) {
        String[] parts = line.split(" ");
        return new Entry(parts[0], parts[1], parts[2], Integer.parseInt(parts[3]));
    }
}

` + main(`List<Entry> log = """
        83.1.2.3 GET /buty 200
        83.1.2.3 GET /czapki 404
        91.4.5.6 GET /buty 500
        83.1.2.3 POST /zamow 201
        10.0.0.9 GET /czapki 404
        10.0.0.9 GET /stare 404
        91.4.5.6 GET /buty 200
        91.4.5.6 GET /buty 503
        """.lines().map(Entry::parse).toList();
Map<String, Long> clients = log.stream().collect(Collectors.groupingBy(Entry::client, TreeMap::new, Collectors.counting()));
System.out.println(clients); // {10.0.0.9=2, 83.1.2.3=3, 91.4.5.6=3}
long broken = log.stream().filter(entry -> entry.status() >= 500).count();
System.out.println("błędy serwera: " + broken * 100 / log.size() + "%"); // 25%
Map<String, Long> missing = log.stream().filter(entry -> entry.status() == 404)
        .collect(Collectors.groupingBy(Entry::path, Collectors.counting()));
System.out.println("brakuje: " + missing.entrySet().stream().max(Map.Entry.comparingByValue()).orElseThrow()); // /czapki=2`, '') },
    12: { prompt: 'Znajdź wolne strony w dzienniku z czasem obsługi. Dla każdej ścieżki podaj medianę i najgorszy czas, a wypisz te z medianą powyżej 500 ms.', hint: 'Mediana: posortuj i weź środkowy. Średnią psuje jeden bardzo wolny przypadek.', solution: imp(LI, MAP, 'util.TreeMap', 'util.stream.Collectors') + `static int median(List<Integer> times) {
    List<Integer> sorted = times.stream().sorted().toList();
    return sorted.get(sorted.size() / 2);
}

` + main(`List<String> log = List.of("/buty 40", "/raport 900", "/buty 55", "/buty 6000", "/raport 1200", "/raport 800", "/kontakt 12"); // ścieżka i milisekundy
Map<String, List<Integer>> times = log.stream().map(line -> line.split(" "))
        .collect(Collectors.groupingBy(p -> p[0], TreeMap::new, Collectors.mapping(p -> Integer.valueOf(p[1]), Collectors.toList())));
times.forEach((path, list) -> System.out.println(path + ": mediana " + median(list) + ", najwolniej " + list.stream().mapToInt(i -> i).max().orElse(0)));
System.out.println("do poprawy: " + times.entrySet().stream().filter(e -> median(e.getValue()) > 500).map(Map.Entry::getKey).toList());
// /buty: mediana 55, najwolniej 6000; /raport: mediana 900; do poprawy: [/raport]
// W AccessLogValve czas w mikrosekundach daje %D (Tomcat 10.1).`, '') },
    13: { prompt: 'Ukryj ślad wyjątku i wersję Tomcata na stronie błędu. Porównaj odpowiedzi 500 przed zmianą i po niej.', hint: 'ErrorReportValve: setShowReport(false) i setShowServerInfo(false), dodany do hosta.', solution: imp(...S_IMP, 'org.apache.catalina.valves.ErrorReportValve') + SERWER + `static class BrokenServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        throw new IllegalStateException("baza 10.0.0.5, user admin");
    }
}

` + main(`for (boolean hidden : new boolean[]{false, true}) {
    try (Server server = new Server().add("/zly", new BrokenServlet())) {
        if (hidden) {
            ErrorReportValve errors = new ErrorReportValve();
            errors.setShowReport(false);
            errors.setShowServerInfo(false);
            server.tomcat.getHost().getPipeline().addValve(errors);
        }
        server.start();
        String page = server.get("/zly");
        System.out.println((hidden ? "po zmianie" : "domyślnie") + ": adres bazy " + page.contains("10.0.0.5")
                + ", nazwa klasy " + page.contains("BrokenServlet") + ", wersja serwera " + page.contains("Apache Tomcat/"));
    }
}
// domyślnie: trzy razy true; po zmianie: trzy razy false`) },
    14: { prompt: 'Pokaż, co widzi serwlet za pośrednikiem: adres klienta i protokół. Zrób to bez RemoteIpValve i z nim.', hint: 'Pośrednik wysyła X-Forwarded-For i X-Forwarded-Proto. Adres 127.0.0.1 jest domyślnie zaufany.', solution: imp(...S_IMP, 'org.apache.catalina.valves.RemoteIpValve') + SERWER + serwlet('ClientServlet', `response.getWriter().print(request.getRemoteAddr() + ", " + request.getScheme()
        + ", bezpieczne: " + request.isSecure());`) + main(`for (boolean valve : new boolean[]{false, true}) {
    try (Server server = new Server().add("/kto", new ClientServlet())) {
        if (valve) {
            RemoteIpValve proxy = new RemoteIpValve();
            proxy.setProtocolHeader("X-Forwarded-Proto");
            server.tomcat.getEngine().getPipeline().addValve(proxy);
        }
        server.start();
        HttpRequest fromProxy = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + server.tomcat.getConnector().getLocalPort() + "/kto"))
                .header("X-Forwarded-For", "83.1.2.3").header("X-Forwarded-Proto", "https").build();
        System.out.println((valve ? "z RemoteIpValve: " : "bez: ")
                + HttpClient.newHttpClient().send(fromProxy, HttpResponse.BodyHandlers.ofString()).body());
    }
}
// bez: 127.0.0.1, http, bezpieczne: false; z RemoteIpValve: 83.1.2.3, https, bezpieczne: true`) },
    15: { prompt: 'Napisz clientAddress(adres połączenia, X-Forwarded-For). Nagłówek liczy się tylko od zaufanego pośrednika, a podrobiony wpis klienta ma zostać pominięty.', hint: 'Czytaj listę od końca i pomijaj własnych pośredników. Pierwszy obcy adres to klient.', solution: imp('util.Set') + `static final Set<String> TRUSTED = Set.of("10.0.0.1", "10.0.0.2");

static String clientAddress(String connection, String forwarded) {
    if (!TRUSTED.contains(connection) || forwarded == null) return connection; // obcemu nie wierzę
    String[] addresses = forwarded.split(",");
    for (int i = addresses.length - 1; i >= 0; i--) {
        String address = addresses[i].strip();
        if (!TRUSTED.contains(address)) return address;
    }
    return connection;
}

` + main(`System.out.println(clientAddress("10.0.0.1", "83.1.2.3")); // 83.1.2.3
System.out.println(clientAddress("10.0.0.1", "83.1.2.3, 10.0.0.2")); // 83.1.2.3
System.out.println(clientAddress("66.6.6.6", "127.0.0.1")); // 66.6.6.6: łączy się wprost i kłamie
System.out.println(clientAddress("10.0.0.1", "1.1.1.1, 66.6.6.6")); // 66.6.6.6: 1.1.1.1 dopisał sam klient
System.out.println(clientAddress("10.0.0.1", null)); // 10.0.0.1`, '') },
    16: { prompt: 'Włącz kompresję i porównaj liczbę wysłanych bajtów dla klienta z gzip i bez. Sprawdź też bardzo krótką odpowiedź.', hint: 'Klient musi wysłać Accept-Encoding: gzip. Domyślny próg to 2048 bajtów.', solution: imp(...S_IMP) + SERWER + `static class ListServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/plain;charset=UTF-8");
        int lines = Integer.parseInt(request.getParameter("linie"));
        String text = "Kalosze zielone, rozmiar 42\\n".repeat(lines);
        response.setContentLength(text.length()); // znana długość pozwala sprawdzić próg
        response.getWriter().print(text);
    }
}

` + main(`try (Server server = new Server().add("/lista", new ListServlet())) {
    server.tomcat.getConnector().setProperty("compression", "on");
    server.start();
    HttpClient client = HttpClient.newHttpClient();
    for (int lines : new int[]{1, 1000}) {
        for (String encoding : new String[]{"identity", "gzip"}) {
            HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort()
                    + "/lista?linie=" + lines)).header("Accept-Encoding", encoding).build();
            HttpResponse<byte[]> response = client.send(request, HttpResponse.BodyHandlers.ofByteArray());
            System.out.println(lines + " linii, " + encoding + ": "
                    + (response.headers().firstValue("Content-Encoding").isPresent() ? "spakowane, " : "zwykłe, ")
                    + (response.body().length < 1000 ? "poniżej 1000 bajtów" : response.body().length + " bajtów"));
        }
    }
}
// Długa lista: 28000 bajtów zwykłych, a spakowana poniżej 1000. Krótka zostaje bez zmian.`) },
    17: { prompt: 'Ustaw limit nagłówków na 2000 bajtów. Wyślij małe i ogromne ciasteczko i porównaj kody. Czy serwlet w ogóle się uruchomił?', hint: 'setProperty("maxHttpRequestHeaderSize", "2000"). Odmowę wysyła sam Tomcat.', solution: imp(...S_IMP, AI) + SERWER + `static class CountServlet extends HttpServlet {
    final AtomicInteger calls = new AtomicInteger();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        calls.incrementAndGet();
    }
}

` + main(`CountServlet servlet = new CountServlet();
try (Server server = new Server().add("/strona", servlet)) {
    server.tomcat.getConnector().setProperty("maxHttpRequestHeaderSize", "2000");
    server.start();
    HttpClient client = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
    for (int size : new int[]{100, 5000}) {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/strona"))
                .header("Cookie", "dane=" + "x".repeat(size)).build();
        System.out.println("ciasteczko " + size + ": " + client.send(request, HttpResponse.BodyHandlers.ofString()).statusCode());
    }
}
System.out.println("wywołań serwletu: " + servlet.calls); // 1
// 100: 200, 5000: 400. Dlatego za duże ciasteczko „psuje” stronę tylko jednej osobie.`) },
    18: { prompt: 'Klient otwiera połączenie i wysyła tylko połowę żądania. Ustaw limit 300 ms i pokaż, że Tomcat sam zamknie takie połączenie.', hint: 'setProperty("connectionTimeout", "300") i zwykły Socket. read() zwraca −1 po zamknięciu.', solution: imp(...S_IMP, 'net.Socket', 'nio.charset.StandardCharsets') + SERWER + OK + main(`try (Server server = new Server().add("/strona", new OkServlet())) {
    server.tomcat.getConnector().setProperty("connectionTimeout", "300"); // domyślnie 60000 ms
    server.start();
    try (Socket socket = new Socket("localhost", server.tomcat.getConnector().getLocalPort())) {
        socket.setSoTimeout(5000);
        socket.getOutputStream().write("GET /strona HTTP/1.1\\r\\nHost: loc".getBytes(StandardCharsets.US_ASCII)); // i cisza
        String answer = new String(socket.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        System.out.println("odpowiedź z kodem 200: " + answer.contains(" 200 ")); // false
        System.out.println("serwer zamknął połączenie"); // readAllBytes() się skończyło
    }
    System.out.println("inni klienci: " + server.get("/strona")); // ok
}
// Tysiąc takich połówek naraz to atak slowloris. Krótki limit i pośrednik go osłabiają.`) },
    19: { prompt: 'Przygotuj spokojne wyłączenie: /ready zwraca 503, gdy serwer ma się zatrzymać, a zwykłe strony jeszcze działają. Pokaż kolejne etapy.', hint: 'AtomicBoolean ready. Pośrednik przestaje wysyłać ruch, gdy /ready nie daje 200.', solution: imp(...S_IMP, 'util.concurrent.atomic.AtomicBoolean') + SERWER + OK + `static class ReadyServlet extends HttpServlet {
    private final AtomicBoolean ready;

    ReadyServlet(AtomicBoolean ready) {
        this.ready = ready;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        response.setStatus(ready.get() ? HttpServletResponse.SC_OK : HttpServletResponse.SC_SERVICE_UNAVAILABLE);
    }
}

static String status(Server server) throws IOException, InterruptedException {
    return "/ready " + server.send("GET", "/ready").statusCode() + ", /buty " + server.send("GET", "/buty").statusCode();
}

` + main(`AtomicBoolean ready = new AtomicBoolean(false);
try (Server server = new Server().add("/ready", new ReadyServlet(ready)).add("/buty", new OkServlet()).start()) {
    System.out.println("startuje: " + status(server)); // 503, 200
    ready.set(true); // np. po wczytaniu cennika
    System.out.println("pracuje: " + status(server)); // 200, 200
    ready.set(false); // 1. pośrednik kieruje nowych klientów gdzie indziej
    System.out.println("kończy: " + status(server)); // 503, 200: rozpoczęte sprawy dobiegną końca
} // 2. dopiero teraz stop()
System.out.println("zatrzymany");`) },
    20: { prompt: 'Wdrażasz nową wersję bez przerwy. Zrób prostego pośrednika, który wysyła żądania po kolei do dwóch serwerów i pomija ten, który nie jest gotowy.', hint: 'Lista serwerów, licznik modulo i sprawdzenie /ready przed wyborem.', solution: imp(...S_IMP, LI, AI, 'util.concurrent.atomic.AtomicBoolean') + SERWER + `static class NodeServlet extends HttpServlet {
    final AtomicBoolean ready = new AtomicBoolean(true);
    volatile String version;

    NodeServlet(String version) {
        this.version = version;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (request.getServletPath().equals("/ready") && !ready.get()) response.setStatus(503);
        else response.getWriter().print(version);
    }
}

static class Balancer {
    private final List<Server> servers;
    private final AtomicInteger next = new AtomicInteger();

    Balancer(List<Server> servers) {
        this.servers = servers;
    }

    String get(String path) throws IOException, InterruptedException {
        for (int i = 0; i < servers.size(); i++) {
            Server server = servers.get(next.getAndIncrement() % servers.size());
            if (server.send("GET", "/ready").statusCode() == 200) return server.get(path);
        }
        return "503";
    }
}

` + main(`NodeServlet first = new NodeServlet("A1"), second = new NodeServlet("B1");
try (Server a = new Server().add("/ready", first).add("/", first).start();
     Server b = new Server().add("/ready", second).add("/", second).start()) {
    Balancer balancer = new Balancer(List.of(a, b));
    System.out.println("przed: " + balancer.get("/x") + " " + balancer.get("/x")); // A1 B1
    first.ready.set(false); // A wychodzi z ruchu i dostaje nową wersję
    System.out.println("wymiana A: " + balancer.get("/x") + " " + balancer.get("/x")); // B1 B1
    first.version = "A2";
    first.ready.set(true);
    second.ready.set(false); // teraz B
    System.out.println("wymiana B: " + balancer.get("/x") + " " + balancer.get("/x")); // A2 A2
    second.version = "B2";
    second.ready.set(true);
    System.out.println("po: " + balancer.get("/x") + " " + balancer.get("/x")); // A2 B2 w dowolnej kolejności
}`) },
    21: { prompt: 'Odczytaj ustawienia serwera ze zmiennych środowiska: PORT i MAX_THREADS. Brak daje wartość domyślną, a zły zapis jasny błąd przy starcie.', hint: 'Map<String, String> zamiast System.getenv() ułatwia test. Port 0–65535, wątki 1–1000.', solution: imp(MAP) + `record Settings(int port, int maxThreads) {
    static Settings from(Map<String, String> environment) {
        return new Settings(number(environment, "PORT", 8080, 0, 65535), number(environment, "MAX_THREADS", 200, 1, 1000));
    }

    private static int number(Map<String, String> environment, String name, int byDefault, int min, int max) {
        String text = environment.get(name);
        if (text == null || text.isBlank()) return byDefault;
        try {
            int value = Integer.parseInt(text.strip());
            if (value >= min && value <= max) return value;
        } catch (NumberFormatException e) {
            // wspólny komunikat niżej
        }
        throw new IllegalArgumentException(name + "=" + text + ", a ma być liczbą " + min + "–" + max);
    }
}

` + main(`System.out.println(Settings.from(Map.of())); // Settings[port=8080, maxThreads=200]
System.out.println(Settings.from(Map.of("PORT", "9000", "MAX_THREADS", " 50 "))); // Settings[port=9000, maxThreads=50]
for (Map<String, String> bad : java.util.List.of(Map.of("PORT", "osiem"), Map.of("MAX_THREADS", "0"))) {
    try {
        Settings.from(bad);
    } catch (IllegalArgumentException e) {
        System.out.println("nie startuję: " + e.getMessage());
    }
}`, '') },
    22: { prompt: 'Napisz servletPackage(wersja Tomcata) i sprawdź, czy aplikacja pasuje do serwera. Przypadki: 9.0.80, 10.1.39, 11.0.2 i zły zapis.', hint: 'Liczy się pierwsza liczba: do 9 javax, od 10 jakarta.', solution: `static String servletPackage(String tomcatVersion) {
    if (!tomcatVersion.matches("\\\\d+(\\\\.\\\\d+){1,2}")) throw new IllegalArgumentException("to nie wersja: " + tomcatVersion);
    int major = Integer.parseInt(tomcatVersion.split("\\\\.")[0]); // liczba, bo "10" < "9" jako tekst
    return major >= 10 ? "jakarta.servlet" : "javax.servlet";
}

` + main(`String application = "jakarta.servlet";
for (String version : new String[]{"9.0.80", "10.1.39", "11.0.2", "dziesięć"}) {
    try {
        String server = servletPackage(version);
        System.out.println(version + ": " + server + (server.equals(application) ? ", pasuje" : ", aplikacja nie ruszy"));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
// 9.0.80 nie pasuje, 10.1.39 i 11.0.2 pasują, na końcu komunikat o złym zapisie`, '') },
    23: { prompt: 'Zmień importy przy przejściu na Tomcata 10: javax.servlet na jakarta.servlet. Uwaga: javax.sql i javax.crypto mają zostać.', hint: 'Zamień tylko pakiety, które przeszły do Jakarta EE. Reszta javax należy do Javy.', solution: imp(LI) + `static final List<String> MOVED = List.of("servlet", "persistence", "validation", "mail", "ws.rs", "inject");

static String migrate(String line) {
    for (String name : MOVED) {
        if (line.contains("javax." + name + ".")) return line.replace("javax." + name + ".", "jakarta." + name + ".");
    }
    return line;
}

` + main(`List<String> source = List.of("import javax.servlet.http.HttpServlet;", "import javax.sql.DataSource;",
        "import javax.persistence.Entity;", "import javax.crypto.Cipher;", "import java.util.List;");
int changed = 0;
for (String line : source) {
    String result = migrate(line);
    if (!result.equals(line)) changed++;
    System.out.println(result);
}
System.out.println("zmienionych: " + changed); // 2
// Zmiana importów nie wystarczy: biblioteki też muszą być w wersjach dla Jakarta EE.`, '') },
    24: { prompt: 'Zmierz pamięć i start: uruchom po kolei trzy osadzone serwery i wypisz, czy każdy startuje poniżej 5 sekund oraz czy ma własne wątki. Potem sprawdź, czy je posprzątał.', hint: 'Wątki Tomcata mają nazwy na http-nio i Catalina. Znajdziesz je przez Thread.getAllStackTraces().', solution: imp(...S_IMP) + SERWER + OK + `static long tomcatThreads() {
    return Thread.getAllStackTraces().keySet().stream()
            .filter(thread -> thread.getName().startsWith("http-nio") || thread.getName().startsWith("Catalina")).count();
}

` + main(`
for (int i = 1; i <= 3; i++) {
    long start = System.nanoTime();
    try (Server server = new Server().add("/ok", new OkServlet()).start()) {
        server.get("/ok");
        long millis = (System.nanoTime() - start) / 1_000_000;
        System.out.println("serwer " + i + ": szybki start " + (millis < 5000) + ", ma własne wątki " + (tomcatThreads() > 5));
    }
}
Thread.sleep(300); // chwila na zakończenie wątków
System.out.println("wątki posprzątane: " + (tomcatThreads() == 0)); // true
// Każdy osobny JAR to osobny serwer: więcej pamięci, ale awarie się nie mieszają.`) },
    25: { prompt: 'Zajmij port jednym Tomcatem i uruchom na nim drugi. Pokaż, że domyślnie start() milczy, i wymuś wyjątek.', hint: 'connector.setThrowOnFailure(true) zmienia ciche niepowodzenie w LifecycleException.', solution: imp(...S_IMP) + SERWER + OK + main(`try (Server first = new Server().add("/ok", new OkServlet()).start()) {
    int port = first.tomcat.getConnector().getLocalPort();
    for (boolean strict : new boolean[]{false, true}) {
        Tomcat second = new Tomcat();
        second.setBaseDir(first.tomcat.getServer().getCatalinaBase().toString());
        second.setPort(port);
        second.addContext("", null);
        second.getConnector().setThrowOnFailure(strict);
        try {
            second.start();
            System.out.println("start() bez błędu, a stan portu: " + second.getConnector().getState()); // FAILED
        } catch (LifecycleException e) {
            System.out.println("start() zgłosił błąd"); // z setThrowOnFailure(true)
        } finally {
            second.stop();
            second.destroy();
        }
    }
    System.out.println("pierwszy nadal działa: " + first.get("/ok")); // ok
}`) },
    26: { prompt: 'Zrób przekierowanie ze starego adresu aplikacji /sklep-stary/… na /sklep/… z zachowaniem dalszej części i parametrów.', hint: 'Kontekst /sklep-stary z jednym serwletem na /*. getPathInfo() i getQueryString().', solution: imp(...S_IMP) + SERWER + serwlet('MovedServlet', `String target = "/sklep" + (request.getPathInfo() == null ? "/" : request.getPathInfo());
if (request.getQueryString() != null) target += "?" + request.getQueryString();
response.setStatus(HttpServletResponse.SC_MOVED_PERMANENTLY); // 301: na stałe
response.setHeader("Location", target);`) + main(`try (Server server = new Server()) {
    Context old = server.tomcat.addContext("/sklep-stary", null);
    Tomcat.addServlet(old, "moved", new MovedServlet());
    old.addServletMappingDecoded("/*", "moved");
    server.start();
    for (String path : new String[]{"/sklep-stary/buty/7", "/sklep-stary/szukaj?q=kalosze&strona=2", "/sklep-stary/"}) {
        HttpResponse<String> response = server.send("GET", path); // klient z zadania nie idzie za przekierowaniem
        System.out.println(response.statusCode() + " " + response.headers().firstValue("Location").orElse(""));
    }
}
// 301 /sklep/buty/7, 301 /sklep/szukaj?q=kalosze&strona=2, 301 /sklep/`) },
    27: { prompt: 'Dwa serwery liczą odwiedziny w polu serwletu. Wyślij 6 żądań na zmianę i pokaż, że żaden nie zna sumy. Popraw wspólnym magazynem.', hint: 'Wspólny licznik udaje bazę danych. Podaj ten sam obiekt obu serwletom.', solution: imp(...S_IMP, AI) + SERWER + `static class CounterServlet extends HttpServlet {
    private final AtomicInteger counter;

    CounterServlet(AtomicInteger counter) {
        this.counter = counter;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(counter.incrementAndGet());
    }
}

static String lastTwo(AtomicInteger first, AtomicInteger second) throws Exception {
    try (Server a = new Server().add("/licz", new CounterServlet(first)).start();
         Server b = new Server().add("/licz", new CounterServlet(second)).start()) {
        String lastA = "", lastB = "";
        for (int i = 0; i < 3; i++) {
            lastA = a.get("/licz");
            lastB = b.get("/licz");
        }
        return "serwer A: " + lastA + ", serwer B: " + lastB;
    }
}

` + main(`System.out.println("osobno -> " + lastTwo(new AtomicInteger(), new AtomicInteger())); // 3 i 3
AtomicInteger database = new AtomicInteger(); // na prawdziwych serwerach: baza lub Redis
System.out.println("wspólnie -> " + lastTwo(database, database)); // 5 i 6`) },
    28: { prompt: 'Napisz waitForStart(sprawdzenie, próby), które czeka, aż aplikacja będzie gotowa. Pokaż start udany za trzecim razem i aplikację, która nie wstała.', hint: 'Pętla z krótką przerwą i wynikiem boolean. Liczba prób musi mieć koniec.', solution: imp(AI, 'util.function.BooleanSupplier') + `static boolean waitForStart(BooleanSupplier ready, int attempts) throws InterruptedException {
    for (int i = 1; i <= attempts; i++) {
        if (ready.getAsBoolean()) {
            System.out.println("gotowa za " + i + ". razem");
            return true;
        }
        Thread.sleep(50);
    }
    System.out.println("nie wstała po " + attempts + " próbach");
    return false;
}

` + main(`AtomicInteger checks = new AtomicInteger();
boolean good = waitForStart(() -> checks.incrementAndGet() >= 3, 10); // gotowa za 3. razem
boolean bad = waitForStart(() -> false, 4); // nie wstała po 4 próbach
System.out.println("pierwsza: " + (good ? "kieruję ruch" : "wracam do starej wersji"));
System.out.println("druga: " + (bad ? "kieruję ruch" : "wracam do starej wersji"));
// Stary serwer wyłączaj dopiero wtedy, gdy nowy odpowiada na /ready.`) },
    29: { prompt: 'Dwie wersje API działają obok siebie jako /v1 i /v2. Zmień format ceny w nowej wersji i pokaż, że stary klient dalej działa.', hint: 'Osobny kontekst dla każdej wersji. v1: „199.90”, v2: „19990 PLN” w groszach.', solution: imp(...S_IMP) + SERWER + `static class PriceServlet extends HttpServlet {
    private final String body;

    PriceServlet(String body) {
        this.body = body;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (request.getContextPath().equals("/v1")) response.setHeader("Deprecation", "true"); // uprzedza o wycofaniu
        response.getWriter().print(body);
    }
}

` + main(`try (Server server = new Server()) {
    String[][] versions = {{"/v1", "199.90"}, {"/v2", "19990 PLN"}};
    for (String[] version : versions) {
        Context context = server.tomcat.addContext(version[0], null);
        Tomcat.addServlet(context, "price", new PriceServlet(version[1]));
        context.addServletMappingDecoded("/cena", "price");
    }
    server.start();
    double oldClient = Double.parseDouble(server.get("/v1/cena")); // napisany dwa lata temu
    System.out.println("stary klient: " + oldClient); // 199.9
    String[] parts = server.get("/v2/cena").split(" ");
    System.out.println("nowy klient: " + Integer.parseInt(parts[0]) / 100 + " zł " + Integer.parseInt(parts[0]) % 100 + " gr"); // 199 zł 90 gr
    System.out.println("v1 do wycofania: " + server.send("GET", "/v1/cena").headers().firstValue("Deprecation").isPresent()); // true
}`) },
    30: { prompt: 'Przygotuj serwer „na produkcję” i napisz kontrolę, która to potwierdzi: ukryte błędy, prawdziwy adres klienta, dziennik i limit nagłówków.', hint: 'Połącz ErrorReportValve, RemoteIpValve, AccessLogValve i maxHttpRequestHeaderSize. Każde sprawdzenie to jeden warunek.', solution: imp(...S_IMP, 'org.apache.catalina.valves.AccessLogValve', 'org.apache.catalina.valves.ErrorReportValve', 'org.apache.catalina.valves.RemoteIpValve') + SERWER + `static class ShopServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (request.getParameter("awaria") != null) throw new IllegalStateException("tajny adres bazy");
        response.getWriter().print(request.getRemoteAddr());
    }
}

static void harden(Tomcat tomcat, Path logs) {
    tomcat.getConnector().setProperty("maxHttpRequestHeaderSize", "8192");
    tomcat.getConnector().setProperty("connectionTimeout", "10000");
    tomcat.getEngine().getPipeline().addValve(new RemoteIpValve());
    ErrorReportValve errors = new ErrorReportValve();
    errors.setShowReport(false);
    errors.setShowServerInfo(false);
    tomcat.getHost().getPipeline().addValve(errors);
    AccessLogValve log = new AccessLogValve();
    log.setDirectory(logs.toString());
    log.setPattern("%a %U %s");
    log.setRequestAttributesEnabled(true); // adres z RemoteIpValve, a nie z połączenia
    log.setBuffered(false);
    tomcat.getHost().getPipeline().addValve(log);
}

static void check(String name, boolean passed) {
    System.out.println((passed ? "OK   " : "ŹLE  ") + name);
}

` + main(`Path logs = Files.createTempDirectory("dziennik");
try (Server server = new Server().add("/sklep", new ShopServlet())) {
    harden(server.tomcat, logs);
    server.start();
    String error = server.get("/sklep?awaria=1");
    check("błąd bez szczegółów", !error.contains("tajny") && !error.contains("Apache Tomcat/"));
    HttpClient client = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
    HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + server.tomcat.getConnector().getLocalPort() + "/sklep"));
    String address = client.send(request.copy().header("X-Forwarded-For", "83.1.2.3").build(), HttpResponse.BodyHandlers.ofString()).body();
    check("adres klienta", address.equals("83.1.2.3"));
    int status = client.send(request.copy().header("X-Duzy", "x".repeat(20_000)).build(), HttpResponse.BodyHandlers.ofString()).statusCode();
    check("limit nagłówków", status == 400);
}
try (Stream<Path> files = Files.list(logs)) {
    Path file = files.findFirst().orElseThrow();
    check("dziennik z adresem klienta", Files.readString(file).contains("83.1.2.3 /sklep 200"));
    Files.delete(file);
}
Files.delete(logs);`) },
  },
  quiz: {
    1: Q('D', 'Czego kontener serwletów nie zrobi za Ciebie?', ['Nie otworzy portu', 'Nie odczyta HTTP', 'Nie wybierze serwletu po adresie', 'Nie policzy rabatu dla stałego klienta'], 'Zasady Twojego sklepu piszesz sam. Kontener zajmuje się siecią i wątkami.'),
    2: Q('D', 'Jaki kontener ma domyślnie spring-boot-starter-web?', ['Jetty', 'WildFly', 'Nginx', 'Tomcat'], 'Możesz go wykluczyć w pom.xml i dodać inny. Nginx nie uruchamia serwletów.'),
    3: Q('D', 'Czym w praktyce jest Jetty?', ['Bazą danych', 'Nową wersją Tomcata', 'Wtyczką do przeglądarki', 'Innym kontenerem, który uruchomi te same serwlety'], 'Korzysta ze wspólnego API jakarta.servlet. Często jest wbudowany w narzędzia.'),
    4: Q('A', 'Czym jest Undertow?', ['Kontenerem serwletów, używanym np. w WildFly', 'Edytorem plików XML', 'Językiem szablonów', 'Programem do pakowania plików WAR i ich wysyłania'], 'Umie też działać bez serwletów. Dla zwykłej aplikacji zostań przy domyślnym serwerze.'),
    5: Q('D', 'Czemu serwlet zwykle działa bez zmian po zamianie Tomcata na Jetty?', ['Bo to jeden program', 'Bo Java zamienia kod', 'Bo serwlet jest w HTML', 'Bo oba realizują to samo API jakarta.servlet'], 'Zmienić trzeba tylko miejsca, w których używasz klas samego Tomcata, np. Valve.'),
    6: Q('D', 'Czym jest plik WAR?', ['Programem z serwerem w środku', 'Kopią bazy danych', 'Dziennikiem błędów', 'Archiwum z aplikacją webową dla serwera'], 'To ZIP o ustalonym układzie: pliki publiczne i folder WEB-INF.'),
    7: Q('C', 'Co wyróżnia osadzony serwer?', ['Działa bez Javy', 'Obsługuje wiele firm naraz', 'Aplikacja sama go uruchamia', 'Trzeba go zainstalować przed wgraniem aplikacji'], 'Serwer jest zwykłą biblioteką w Twoim JAR-ze.'),
    8: Q('C', 'Czemu ćwiczenia używają osadzonego Tomcata?', ['Bo WAR jest zakazany', 'Bo działa szybciej niż Java', 'Bo wystarczy uruchomić main()', 'Bo osadzony Tomcat ma inne serwlety niż zwykły'], 'Nic nie instalujesz, a serwlety są dokładnie takie same.'),
    9: Q('C', 'Do czego Tomcat używa katalogu z setBaseDir()?', ['Do kodu źródłowego', 'Do kopii bazy', 'Do plików roboczych', 'Do haseł wszystkich użytkowników aplikacji'], 'Powstaje tam folder work. Bez ustawienia pojawi się w miejscu uruchomienia programu.'),
    10: Q('C', 'Kiedy port 0 jest złym wyborem?', ['W teście', 'W ćwiczeniu', 'Gdy klienci muszą znać stały adres', 'Gdy uruchamiasz trzy serwery w jednym programie'], 'Port będzie za każdym razem inny. Na produkcji podaj konkretny.'),
    11: Q('D', '„no main manifest attribute, in sklep.war”. Co to znaczy?', ['Plik jest uszkodzony', 'Brakuje Javy', 'Port jest zajęty', 'Archiwum nie ma wskazanej klasy startowej'], 'WAR wgrywa się do serwera. Przez java -jar uruchomisz JAR ze wpisem Main-Class.'),
    12: Q('B', 'Wgrywasz sklep.war do webapps/. Jaki będzie adres?', ['/', '/sklep', '/sklep.war', '/webapps/sklep'], 'Nazwa pliku staje się adresem aplikacji.'),
    13: Q('A', 'Jak nazwać WAR, żeby działał pod adresem /?', ['ROOT.war', 'index.war', 'main.war', 'Nie da się, zawsze będzie nazwa pliku w adresie'], 'Wielkość liter ma znaczenie. W osadzonym Tomcacie podajesz pusty tekst jako adres.'),
    14: Q('B', 'Aplikacja działa pod /sklep. Dokąd prowadzi link „/koszyk”?', ['Do /sklep/koszyk', 'Do /koszyk, poza aplikację', 'Do bieżącej strony', 'Do pliku koszyk w folderze WEB-INF aplikacji'], 'Ukośnik na początku oznacza początek całego serwera. Dodaj getContextPath().'),
    15: Q('C', 'Co odpowie GET /a, gdy aplikacja działa pod adresem głównym?', ['/|/a', 'null|/a', '|/a', '/a|/a'], 'Dla aplikacji głównej getContextPath() zwraca pusty tekst.', G('response.getWriter().print(request.getContextPath() + "|" + request.getServletPath());'), { z: ['GET /a'] }),
    16: Q('B', 'Czy przeglądarka pobierze plik WEB-INF/web.xml?', ['Tak, zawsze', 'Nie, kontener odpowie 404', 'Tak, po podaniu hasła', 'Tak, ale wyłącznie z tego samego komputera'], 'Dlatego klasy, biblioteki i ustawienia leżą właśnie w WEB-INF.'),
    17: Q('B', 'Ktoś zostawił kopia.sql w głównym folderze WAR. Co grozi?', ['Nic, serwer ją ukryje', 'Każdy może ją pobrać', 'Aplikacja nie wystartuje', 'Baza danych wczyta ją przy starcie serwera'], 'Poza WEB-INF i META-INF wszystko jest publiczne. Roboty szukają takich nazw.'),
    18: Q('B', 'Gdzie w WAR leżą skompilowane klasy?', ['W src/main/java', 'W WEB-INF/classes', 'W css/', 'W katalogu głównym, obok pliku index.html'], 'Biblioteki są obok, w WEB-INF/lib. Obu miejsc przeglądarka nie pobierze.'),
    19: Q('A', 'Czemu nie pakować servlet-api do WAR?', ['Serwer ma własną wersję', 'Plik jest za duży', 'Jest tajny', 'Bo servlet-api działa tylko w przeglądarce'], 'Dwie kopie tych samych typów potrafią dać dziwne błędy. W Mavenie służy do tego zakres provided.'),
    20: Q('B', 'Na jednym Tomcacie działa pięć WAR-ów. Jedna aplikacja zużyła całą pamięć. Co z resztą?', ['Działają bez zmian', 'Też padną, bo to jeden proces Javy', 'Przeniosą się na inny serwer', 'Dostaną więcej pamięci od systemu operacyjnego'], 'Osobne JAR-y to osobne procesy, więc awaria jest odizolowana.'),
    21: Q('C', 'Jaka zaleta wspólnego serwera dla wielu WAR-ów jest prawdziwa?', ['Aplikacje są szybsze', 'Nie trzeba kopii zapasowych', 'Administrator dba o jeden serwer', 'Awaria jednej aplikacji nigdy nie dotknie innych'], 'Ceną jest wspólna pamięć, wersja Javy i czas restartu.'),
    22: Q('A', 'Co pasuje do Dockera?', ['Jeden JAR z serwerem w jednym kontenerze', 'Pięć WAR-ów w jednym', 'Sam plik WAR bez serwera', 'Ręczne kopiowanie plików do działającego kontenera'], 'Obraz ma wtedy wszystko, a nowa wersja to nowy obraz.'),
    23: Q('C', 'Zdjęcia klientów zapisujesz w folderze aplikacji. Co po wdrożeniu nowej wersji?', ['Zostaną', 'Przeniosą się do bazy', 'Mogą zniknąć', 'Zamienią się w pliki WAR gotowe do pobrania'], 'Folder jest zastępowany. Trzymaj pliki poza nim, w miejscu podanym w ustawieniach.'),
    24: Q('C', 'Serwer za Nginx widzi u wszystkich klientów ten sam adres. Czemu?', ['Klienci są z jednego domu', 'Tomcat zgaduje adres', 'Łączy się z nim Nginx, a nie klient', 'Adres klienta jest zaszyfrowany w połączeniu HTTPS'], 'Prawdziwy adres pośrednik wpisuje do X-Forwarded-For.'),
    25: Q('C', 'Co robi RemoteIpValve?', ['Blokuje obce kraje', 'Szyfruje adresy', 'Ustawia adres klienta z nagłówka pośrednika', 'Zmienia adres IP serwera przy każdym uruchomieniu'], 'Serwlet zobaczy go w getRemoteAddr(). W dzienniku dostępu włącz jeszcze setRequestAttributesEnabled(true).'),
    26: Q('D', 'Czemu nie ufać X-Forwarded-For od każdego?', ['Jest za długi', 'Działa tylko w nocy', 'Zawiera hasło', 'Klient może wpisać tam dowolny adres'], 'Uwierz tylko wtedy, gdy połączenie przyszło od Twojego pośrednika.'),
    27: Q('D', 'Logowanie za Nginx zapętla się w przekierowaniach na HTTPS. Możliwy powód?', ['Za mało wątków', 'Brak pliku WAR', 'Zła wersja HTML', 'Aplikacja widzi HTTP, bo HTTPS kończy się w Nginx'], 'Przekaż X-Forwarded-Proto i włącz jego odczyt w Tomcacie.'),
    28: Q('B', 'Kto zwykle obsługuje HTTPS na produkcji?', ['Serwlet', 'Pośrednik, np. Nginx', 'Baza danych', 'Przeglądarka, a serwer dostaje zwykły tekst'], 'Tomcat też to potrafi, ale certyfikaty wygodniej trzymać w jednym miejscu.'),
    29: Q('A', 'Do czego służy dziennik dostępu?', ['Pokazuje, kto, o co i z jakim skutkiem pytał', 'Zapisuje hasła', 'Przechowuje strony', 'Zastępuje kopię zapasową bazy danych aplikacji'], 'Bez niego trudno odpowiedzieć, czy wczoraj o 14:00 były błędy.'),
    30: Q('C', 'Klucz API jest w adresie: /raport?key=tajny. Co z dziennikiem?', ['Tomcat go zamaże', 'Nic nie zapisze', 'Klucz trafi do pliku', 'Dziennik odmówi zapisania całego żądania'], 'Pełny adres zapisują też pośrednicy. Klucz podawaj w nagłówku Authorization.'),
    31: Q('A', 'Strona 500 pokazuje „Apache Tomcat/10.1.39”. Czemu to ukryć?', ['Ułatwia dobranie ataku do wersji', 'Zajmuje miejsce', 'Spowalnia serwer', 'Przeglądarki blokują strony z nazwą serwera'], 'Samo ukrycie nie zastępuje aktualizacji, ale nie warto podpowiadać.'),
    32: Q('B', 'Co ukryje ErrorReportValve z setShowReport(false)?', ['Kod odpowiedzi', 'Ślad wyjątku', 'Adres strony', 'Cały serwer przed wyszukiwarką internetową'], 'Kod 500 zostaje. Szczegóły znajdziesz w dzienniku.'),
    33: Q('C', 'Co ogranicza maxThreads?', ['Liczbę serwletów', 'Rozmiar strony', 'Liczbę żądań obsługiwanych naraz', 'Liczbę plików WAR w folderze webapps'], 'Domyślnie 200. Pozostałe żądania czekają.'),
    34: Q('D', 'Czy ustawić maxThreads na 10000?', ['Tak, im więcej, tym lepiej', 'Tak, to nic nie kosztuje', 'Tak, bo klienci nie będą czekać', 'Zwykle nie: baza i pamięć padną wcześniej'], 'Dziesięć tysięcy wątków zapyta bazę, która ma np. 20 połączeń. Zmierz, co jest wąskim gardłem.'),
    35: Q('D', 'Kiedy wątki wirtualne pomagają serwerowi?', ['Przy liczeniu obrazów', 'Przy jednym kliencie', 'Przy małej ilości RAM na dysku', 'Gdy żądania głównie czekają na sieć lub bazę'], 'Czekający wątek wirtualny prawie nic nie kosztuje. Obliczeń nie przyspieszy.'),
    36: Q('B', 'Klient wysłał pół żądania i zamilkł. Co go zakończy?', ['Nic, zostanie na zawsze', 'connectionTimeout', 'destroy() serwletu', 'Garbage Collector po zapełnieniu się pamięci'], 'Bez krótkiego limitu wiele takich połączeń zapcha serwer.'),
    37: Q('B', 'Klient ma ciasteczka o łącznej wielkości 50 KB. Co zrobi Tomcat?', ['Skróci je', 'Odrzuci żądanie z kodem 400', 'Zapisze je w bazie', 'Wywoła doGet() z pustą listą ciasteczek'], 'Domyślny limit nagłówków to 8 KB. Serwlet w ogóle się nie uruchomi.'),
    38: Q('A', 'Strona nie działa jednej osobie, a po wyczyszczeniu ciasteczek działa. Co podejrzewasz?', ['Za duże ciasteczka', 'Awarię bazy', 'Zły DNS', 'Za małą liczbę wątków po stronie serwera'], 'Nagłówki przekroczyły limit. Trzymaj w ciasteczku krótki identyfikator, a dane na serwerze.'),
    39: Q('B', 'Włączasz kompresję. Których odpowiedzi nie warto pakować?', ['Długich list JSON', 'Zdjęć JPG', 'Stron HTML', 'Plików CSS i JavaScript większych niż 2 KB'], 'JPG jest już spakowany. Ponowne pakowanie zużyje procesor bez zysku.'),
    40: Q('A', 'Co daje HTTP/2 bez zmiany serwletu?', ['Wiele żądań w jednym połączeniu', 'Więcej pamięci', 'Własny język szablonów', 'Możliwość uruchomienia serwletu bez kontenera'], 'Na serwerze włączasz je w connectorze. doGet() zostaje takie samo.'),
    41: Q('A', 'Port 8080 jest zajęty, a osadzony Tomcat domyślnie startuje bez wyjątku. Jak to wykryć?', ['Włączyć setThrowOnFailure(true)', 'Sprawdzić nazwę klasy', 'Poczekać minutę', 'Wywołać tomcat.start() jeszcze dwa razy z rzędu'], 'Można też sprawdzić getConnector().getState(). Bez tego program wygląda na zdrowy.'),
    42: Q('D', 'main() się skończył, a program z Tomcatem nadal działa. Czemu?', ['To błąd Javy', 'main() działa w pętli', 'System trzyma plik', 'Tomcat ma własne wątki, które podtrzymują program'], 'Na produkcji o to chodzi. W teście zatrzymaj serwer w finally.'),
    43: Q('A', 'Zatrzymujesz serwer podczas zakupów. Jak nie urwać trwających żądań?', ['Dać im chwilę na dokończenie', 'Wyłączyć zasilanie', 'Usunąć plik WAR', 'Zwiększyć maxThreads tuż przed zatrzymaniem'], 'W Spring Boot służy do tego server.shutdown=graceful z limitem czasu.'),
    44: Q('A', 'Wdrożenie bez przerwy na dwóch serwerach. Jaka kolejność?', ['Wymień pierwszy, sprawdź, wymień drugi', 'Wyłącz oba, wymień oba', 'Wymień oba w tej samej chwili', 'Wyłącz pierwszy na stałe, a drugi zostaw w starej wersji'], 'Przez chwilę działają obie wersje, więc muszą rozumieć tę samą bazę.'),
    45: Q('C', 'Czym różni się „żyje” od „gotowa do ruchu”?', ['Niczym', '„Żyje” jest późniejsze', 'Program działa, ale może jeszcze wczytywać dane', '„Gotowa” oznacza, że aplikacja nie ma żadnych błędów'], 'Pośrednik kieruje ruch dopiero po sukcesie sprawdzenia gotowości.'),
    46: Q('B', 'Dwa serwery, a licznik jest w polu serwletu. Co zobaczą klienci?', ['Zawsze tę samą liczbę', 'Różne liczby, zależnie od serwera', 'Zawsze zero', 'Sumę obliczoną przez pośrednika między serwerami'], 'Wspólne dane trzymaj w bazie albo w Redisie.'),
    47: Q('B', 'Po dodaniu drugiego serwera ludzie są co chwilę wylogowani. Czemu?', ['Hasła się zmieniły', 'Sesja jest w pamięci tylko jednego serwera', 'Drugi serwer jest wolniejszy', 'Przeglądarka nie obsługuje dwóch serwerów naraz'], 'Pomaga wspólny magazyn sesji albo kierowanie klienta zawsze do tego samego serwera.'),
    48: Q('A', 'Skąd wziąć hasło do bazy na produkcji?', ['Ze zmiennej środowiska lub magazynu sekretów', 'Z kodu źródłowego', 'Z pliku index.html', 'Z nazwy pliku WAR, żeby administrator je widział'], 'Ten sam JAR działa wtedy w teście i na produkcji.'),
    49: Q('D', 'Test i produkcja mają różne wersje Tomcata. Co jest źle?', ['Nic', 'Test będzie za szybki', 'Produkcja nie przyjmie testów', 'Możesz nie zauważyć błędów tej drugiej wersji'], 'JAR z serwerem usuwa ten kłopot: wszędzie jest ta sama wersja.'),
    50: Q('B', 'Pojawiła się poprawka bezpieczeństwa Tomcata, a masz Spring Boot w JAR. Co robisz?', ['Aktualizujesz Tomcata na serwerze', 'Podnosisz wersję w projekcie i budujesz nowy JAR', 'Nic, JAR jest odporny', 'Podmieniasz plik java.exe na nowszą wersję'], 'Przy WAR aktualizację robi administrator serwera. Tu odpowiada Twój zespół.'),
    51: Q('A', 'Co wypisze:', ['/sklep/koszyk', '/koszyk', '/sklep//koszyk', 'sklepkoszyk'], 'Adres aplikacji i adres strony skleja się w całość.', P('String contextPath = "/sklep";\nSystem.out.println(contextPath + "/koszyk");')),
    52: Q('A', 'Co wypisze:', ['/koszyk', '/sklep/koszyk', 'koszyk', '/sklep/lista/koszyk'], 'Ukośnik na początku zaczyna od korzenia serwera i gubi /sklep.', 'import java.net.URI;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(URI.create("/sklep/lista").resolve("/koszyk"));\n    }\n}'),
    53: Q('C', 'Co wypisze:', ['/koszyk', '/sklep/lista/koszyk', '/sklep/koszyk', 'koszyk'], 'Adres bez ukośnika zastępuje ostatnią część, czyli „lista”.', 'import java.net.URI;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(URI.create("/sklep/lista").resolve("koszyk"));\n    }\n}'),
    54: Q('A', 'Co wypisze:', ['true', 'false', '0', 'wyjątek'], 'Teksty porównuje się znak po znaku, a „1” jest przed „9”. Wersje porównuj jako liczby.', P('System.out.println("10.1.39".compareTo("9.0.80") < 0);')),
    55: Q('D', 'Co wypisze:', ['false', 'null', '80', 'true'], 'Po zamianie na liczby 10 jest większe od 9.', P('int left = Integer.parseInt("10.1.39".split("\\\\.")[0]);\nint right = Integer.parseInt("9.0.80".split("\\\\.")[0]);\nSystem.out.println(left > right);')),
    56: Q('D', 'Co wypisze:', ['9000', 'null', '0', '8080'], 'Zmiennej nie ma w mapie, więc getOrDefault() podaje wartość domyślną.', P('Map<String, String> environment = Map.of("HOST", "sklep");\nSystem.out.println(environment.getOrDefault("PORT", "8080"));')),
    57: Q('A', 'Co odpowie GET /a, gdy nikt nie włączył RemoteIpValve?', ['127.0.0.1', '83.1.2.3', 'null', 'localhost'], 'Nagłówek przyszedł, ale getRemoteAddr() podaje adres połączenia. Test łączy się z tego samego komputera.', '// żądanie ma nagłówek X-Forwarded-For: 83.1.2.3\n' + G('response.getWriter().print(request.getRemoteAddr());'), { z: ['GET /a'], h: ['X-Forwarded-For: 83.1.2.3'] }),
    58: Q('B', 'Co odpowie GET /a?', ['127.0.0.1', '83.1.2.3', 'null', 'X-Forwarded-For'], 'getHeader() oddaje dokładnie to, co wpisał nadawca, także gdy kłamie.', '// żądanie ma nagłówek X-Forwarded-For: 83.1.2.3\n' + G('response.getWriter().print(request.getHeader("X-Forwarded-For"));'), { z: ['GET /a'], h: ['X-Forwarded-For: 83.1.2.3'] }),
    59: Q('B', 'Co odpowie GET /a?', ['true', 'false', 'https', 'null'], 'Połączenie z Tomcatem jest zwykłym HTTP, więc isSecure() daje fałsz.', G('response.getWriter().print(request.isSecure());'), { z: ['GET /a'] }),
    60: Q('C', 'Co odpowie GET /a?x=1?', ['/a?x=1', 'x=1', '/a', 'a'], 'getRequestURI() nie zawiera parametrów. Te daje getQueryString().', G('response.getWriter().print(request.getRequestURI());'), { z: ['GET /a?x=1'] }),
    61: Q('C', 'Co odpowie GET /a?x=1&y=2?', ['x', '/a?x=1&y=2', 'x=1&y=2', '1'], 'To cała część po znaku zapytania, bez niego samego.', G('response.getWriter().print(request.getQueryString());'), { z: ['GET /a?x=1&y=2'] }),
    62: Q('B', 'Jaki kod dostanie GET /a?', ['200', '301', '302', '404'], '301 mówi, że adres zmienił się na stałe. Przeglądarka go zapamięta.', G('response.setStatus(HttpServletResponse.SC_MOVED_PERMANENTLY);\nresponse.setHeader("Location", "/nowy");'), { z: ['GET /a'], co: 'kod' }),
    63: Q('D', 'Stary adres aplikacji zmienia się na zawsze. Jaki kod?', ['200', '404', '500', '301'], 'Wyszukiwarki przeniosą wtedy ocenę strony. 302 oznacza zmianę chwilową.'),
    64: Q('A', 'Ustawiłeś 301 na zły adres. Czemu to kłopot?', ['Przeglądarki zapamiętają pomyłkę', 'Serwer się wyłączy', 'Nie da się go wysłać', 'Tomcat zamieni błędny adres na adres główny'], 'Najpierw sprawdź z 302, a dopiero potem zmień na 301.'),
    65: Q('C', 'Kod używa org.apache.catalina.valves.AccessLogValve. Co przy zmianie na Jetty?', ['Zadziała', 'Jetty sam go zamieni', 'Trzeba napisać ten fragment inaczej', 'Trzeba zmienić wszystkie serwlety w aplikacji'], 'To klasa samego Tomcata, a nie wspólnego API. Trzymaj takie ustawienia w jednym miejscu.'),
    66: Q('D', 'Który import wiąże Cię z jednym serwerem?', ['jakarta.servlet.Filter', 'java.util.List', 'jakarta.servlet.http.HttpServlet', 'org.apache.catalina.Valve'], 'Pakiet jakarta.servlet jest wspólny dla kontenerów.'),
    67: Q('A', 'Wspólną czynność dla każdego żądania chcesz mieć w każdym kontenerze. Co wybrać?', ['Filtr serwletów', 'Valve z Tomcata', 'Konstruktor serwletu', 'Plik server.xml z ustawieniami samego Tomcata'], 'Filtr należy do wspólnego API. Valve działa tylko w Tomcacie.'),
    68: Q('A', 'Czym jest Nginx wobec Tomcata?', ['Pośrednikiem, który stoi przed nim', 'Jego nowszą wersją', 'Bazą danych', 'Biblioteką dołączaną do każdego pliku WAR'], 'Podaje pliki statyczne, obsługuje HTTPS i rozdziela ruch. Serwletów nie uruchomi.'),
    69: Q('C', 'Kto najlepiej poda obrazki i CSS?', ['Każdy serwlet osobno', 'Baza danych', 'Pośrednik lub CDN', 'Ten serwlet, który ma najwięcej wolnego czasu'], 'Tomcat też to potrafi, ale zajmujesz wtedy jego wątki.'),
    70: Q('C', 'Aplikacja startuje 40 sekund, a system uruchamia ją od nowa po 30. Skutek?', ['Wystartuje szybciej', 'Nic się nie dzieje', 'Nigdy nie skończy startu', 'System sam skróci czas startu do 30 sekund'], 'Wydłuż czas oczekiwania na start albo skróć wczytywanie.'),
    71: Q('D', 'Dwa Tomcaty w jednym programie. Co musi być różne?', ['Klasa serwletu', 'Adresy serwletów', 'Pakiety', 'Port'], 'Jeden port może zająć tylko jeden serwer. W ćwiczeniach użyj portu 0.'),
    72: Q('D', 'Dwie aplikacje na jednym Tomcacie mają serwlet /info. Czy to konflikt?', ['Tak, zawsze', 'Tak, drugi zniknie', 'Tak, trzeba zmienić port', 'Nie, różni je adres aplikacji'], 'Np. /sklep/info i /blog/info. Adresy liczą się wewnątrz aplikacji.'),
    73: Q('D', 'Co odpowie GET /b/info?', ['/a', '/info', '/b/info', '/b'], 'Drugi serwlet działa w aplikacji /b, więc taki jest jej adres.', '// ta sama klasa działa w aplikacjach /a i /b, w każdej pod adresem /info\nclass InfoServlet extends HttpServlet {\n    @Override\n    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {\n        response.getWriter().print(request.getContextPath());\n    }\n}', { z: ['GET /b/info'], map: {}, przed: 'for (String app : new String[]{"/a", "/b"}) { Context c = ((Host) context.getParent()).findChild(app) != null ? null : new org.apache.catalina.core.StandardContext(); c.setName(app); c.setPath(app); c.addLifecycleListener(new Tomcat.FixContextListener()); context.getParent().addChild(c); Tomcat.addServlet(c, "info", new InfoServlet()); c.addServletMappingDecoded("/info", "info"); }' }),
    74: Q('B', 'Jaki plik opisuje aplikację w WAR?', ['WEB-INF/pom.xml', 'WEB-INF/web.xml', 'index.html', 'META-INF/tomcat.properties z adresem serwera'], 'Dziś często go nie ma, bo adresy podają adnotacje, np. @WebServlet.'),
    75: Q('D', 'Jak podejrzeć zawartość WAR bez rozpakowania?', ['java -jar sklep.war', 'javac sklep.war', 'cat sklep.war', 'jar tf sklep.war'], 'Pokaże listę plików. Zadziała też dowolny program do ZIP.'),
    76: Q('D', 'WAR ma 200 MB, bo zawiera cały Tomcat w WEB-INF/lib. Co zmienić?', ['Nazwę pliku', 'Kompresję obrazków', 'Wersję Javy', 'Zakres bibliotek serwera na provided'], 'Serwer ma własne kopie. Provided znaczy „potrzebne do kompilacji, w działaniu da je serwer”.'),
    77: Q('B', 'Czy jeden plik Spring Boot może być i WAR, i programem?', ['Nie, to niemożliwe', 'Tak, da się zbudować WAR uruchamiany przez java -jar', 'Tak, każdy WAR to umie', 'Tak, wystarczy zmienić rozszerzenie JAR na WAR'], 'Ma wtedy serwer w osobnym folderze i wpis Main-Class. Tak działa też Jenkins.'),
    78: Q('A', 'Co się dzieje po skopiowaniu nowego WAR do działającego Tomcata?', ['Serwer podmienia aplikację', 'Nic do restartu komputera', 'Obie wersje działają naraz', 'Tomcat pyta każdego klienta o zgodę na zmianę'], 'Domyślnie sam wykrywa zmianę. W tym czasie klienci mogą zobaczyć błędy.'),
    79: Q('D', 'Po wielu podmianach WAR serwer zgłasza brak pamięci na klasy. Możliwy powód?', ['Za krótka nazwa pliku', 'Zbyt mało serwletów', 'Za szybki dysk', 'Stara wersja nie została zwolniona, bo trzyma ją np. wątek'], 'Zamykaj własne wątki w destroy(). Pewniejszy jest pełny restart serwera.'),
    80: Q('C', 'Czemu nie edytować plików wprost na serwerze produkcyjnym?', ['Serwer jest tylko w nocy', 'Edytor psuje litery', 'Zmiana zniknie przy wdrożeniu i nikt o niej nie wie', 'Tomcat odmówi czytania plików zmienionych ręcznie'], 'Poprawka powinna przejść przez repozytorium i testy.'),
    81: Q('A', 'Co lepiej pokazuje kłopot z wolną stroną niż średnia?', ['Mediana i najgorsze 5%', 'Najszybsze żądanie', 'Liczba serwletów', 'Czas działania serwera od ostatniego uruchomienia'], 'Jedno żądanie po 60 s zepsuje średnią, a sto wolnych może się w niej schować.'),
    82: Q('C', 'Co wypisze:', ['1536', '6000', '50', '40'], 'Mediana to środkowa liczba po posortowaniu: 40, 50, 6000.', P('List<Integer> times = new ArrayList<>(List.of(50, 6000, 40));\nCollections.sort(times);\nSystem.out.println(times.get(times.size() / 2));')),
    83: Q('C', 'Co wypisze:', ['4', '25', '50', '0'], 'Dwa z czterech kodów to 500 i więcej, czyli połowa.', P('int[] codes = {200, 500, 404, 503};\nint broken = 0;\nfor (int code : codes) if (code >= 500) broken++;\nSystem.out.println(broken * 100 / codes.length);')),
    84: Q('B', 'W dzienniku rośnie liczba 404 na /wp-admin. Nie masz WordPressa. Co to?', ['Błąd Twojej aplikacji', 'Roboty szukające znanych dziur', 'Awaria dysku', 'Klienci, którzy pomylili Twój sklep z innym'], 'To codzienność. Ważne, by takie adresy naprawdę dawały 404.'),
    85: Q('A', 'Rośnie liczba 503 i 504 z pośrednika, a Tomcat nie zapisuje błędów. Co podejrzewasz?', ['Tomcat nie nadąża odpowiadać', 'Brak pliku CSS', 'Zły kolor strony', 'Zbyt dużą liczbę poprawnych odpowiedzi 200'], 'Pośrednik się nie doczekał. Sprawdź zajęte wątki i czas bazy.'),
    86: Q('C', 'Panel administratora ma być niedostępny z internetu. Co pomoże najbardziej?', ['Trudna nazwa adresu', 'Inny kolor strony', 'Osobny port dostępny tylko w sieci firmy', 'Ukrycie linku do panelu w menu strony głównej'], 'Do tego logowanie. Ukryty adres ktoś w końcu zgadnie.'),
    87: Q('A', 'Aplikacja w Dockerze nasłuchuje na 127.0.0.1. Czemu nie widać jej z zewnątrz?', ['To adres wewnątrz kontenera', 'Docker nie zna Javy', 'Port jest za duży', 'Bo 127.0.0.1 działa tylko z protokołem HTTPS'], 'W kontenerze nasłuchuj na 0.0.0.0. Dostęp ograniczaj publikowanymi portami.'),
    88: Q('B', 'Czemu na Linuksie Tomcat zwykle ma port 8080, a nie 80?', ['Port 80 nie istnieje', 'Porty poniżej 1024 wymagają uprawnień', '8080 jest szybszy', 'Przeglądarki nie umieją łączyć się z portem 80'], 'Port 80 i 443 zajmuje pośrednik, a Tomcat działa bez praw administratora.'),
    89: Q('C', 'Czy Tomcat powinien działać jako administrator systemu?', ['Tak, będzie szybszy', 'Tak, bo inaczej nie ruszy', 'Nie, włamanie dałoby pełną kontrolę', 'Tak, ale tylko podczas obsługi plików WAR'], 'Załóż osobne konto z dostępem tylko do potrzebnych folderów.'),
    90: Q('C', 'Które narzędzie sprawdzi, co działa na porcie 8080 w Windows?', ['javac 8080', 'jar tf 8080', 'netstat -ano', 'mvn clean uruchomione w folderze projektu'], 'Pokaże numer procesu, który zajął port.'),
    91: Q('D', 'Co sprawdzić po wdrożeniu nowej wersji?', ['Tylko kompilację', 'Czy plik ma ładną nazwę', 'Nic, testy wystarczą', 'Stronę gotowości, dziennik i kilka głównych ścieżek'], 'Obserwuj kody 5xx i czas odpowiedzi jeszcze przez kilka minut.'),
    92: Q('C', 'Nowa wersja daje błędy. Co najpierw?', ['Szukać błędu na produkcji', 'Napisać nową funkcję', 'Wrócić do poprzedniej wersji', 'Poprosić klientów, żeby wrócili następnego dnia'], 'Zachowaj poprzedni plik lub obraz. Przyczynę znajdziesz spokojnie później.'),
    93: Q('B', 'Czemu nowa wersja nie może od razu usunąć kolumny z bazy?', ['Baza nie umie usuwać', 'Stara wersja jeszcze działa i jej używa', 'Kolumny są potrzebne Tomcatowi', 'Usunięcie kolumny wymaga zmiany pliku WAR na JAR'], 'Najpierw przestań jej używać, wdróż, a usuń w następnym wydaniu.'),
    94: Q('B', 'Ile kontenerów serwletów potrzeba na jeden Spring Boot JAR?', ['Zero', 'Jeden, jest w środku', 'Dwa: test i produkcja', 'Po jednym dla każdego kontrolera w aplikacji'], 'Wybierasz go zależnościami w pom.xml.'),
    95: Q('B', 'Masz mieć prostą stronę firmową bez logowania. Czy potrzebny jest Tomcat?', ['Tak, zawsze', 'Nie, wystarczą pliki statyczne', 'Tak, bo HTML wymaga Javy', 'Tak, bo bez kontenera nie ma protokołu HTTP'], 'Pliki HTML poda Nginx albo dowolny hosting.'),
    96: Q('D', 'Rekrutacja: „czym różni się WAR od wykonywalnego JAR?”', ['Rozszerzeniem', 'WAR jest nowszy', 'JAR nie ma klas', 'WAR potrzebuje serwera, JAR ma go w sobie'], 'Dodaj, kto aktualizuje serwer: administrator czy Twój zespół.'),
    97: Q('B', 'Rekrutacja: „po co pośrednik przed Tomcatem?”', ['Bo Tomcat nie zna HTTP', 'HTTPS, pliki statyczne, rozdzielanie ruchu', 'Bo wymaga go Java', 'Żeby zapisywać dane klientów w osobnej bazie'], 'Wspomnij też o nagłówkach X-Forwarded i zaufaniu do nich.'),
    98: Q('D', 'Rekrutacja: „jak wdrożyć bez przerwy?”', ['W nocy', 'Szybko', 'Uprzedzić klientów', 'Kilka serwerów, sprawdzenie gotowości, wymiana po kolei'], 'Dopowiedz: zgodność z bazą i szybki powrót do starej wersji.'),
    99: Q('A', 'Rekrutacja: „adres klienta w dzienniku jest zawsze ten sam”.', ['Zapisuje się adres pośrednika', 'To jeden klient', 'Dziennik jest zepsuty', 'Tomcat zapisuje adres serwera zamiast klienta'], 'Rozwiązanie: RemoteIpValve i requestAttributesEnabled w dzienniku dostępu.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Wybierz sposób wdrożenia i ustaw serwer na prawdziwy ruch', 'WAR zawsze zawiera serwer', 'Domyślne ustawienia są idealne', 'Aplikacja zawsze działa pod adresem głównym'], 'Limity, dziennik, ukryte błędy i gotowość są tak samo ważne jak kod.'),
  },
  grafiki: [
    { plik: 'q-link', pytania: [14, 52, 53], svg: ['warstwy', { title: 'Strona /sklep/lista. Dokąd prowadzi link?',
      alt: 'Link z ukośnikiem prowadzi do /koszyk poza aplikację. Bez ukośnika do /sklep/koszyk, ale zależy od strony. Z getContextPath zawsze do /sklep/koszyk.',
      rows: [{ name: 'href="/koszyk"', desc: 'od początku serwera', tag: '/koszyk', tone: 'no' }, { name: 'href="koszyk"', desc: 'obok bieżącej strony, więc zależy od niej', tag: '/sklep/koszyk', tone: 'vio' }, { name: 'contextPath + …', desc: 'adres aplikacji i strona', tag: '/sklep/koszyk', tone: 'ok' }], note: 'request.getContextPath() to tutaj „/sklep”.' }] },
    { plik: 'q-proces', pytania: [20, 22], svg: ['warstwy', { title: 'Jednej aplikacji zabrakło pamięci',
      alt: 'Wspólny Tomcat z trzema WAR pada w całości. Trzy osobne JAR: pada tylko jeden.',
      rows: [{ name: 'wspólny Tomcat', desc: 'sklep.war, blog.war, raporty.war: jeden proces', tag: 'padają 3', tone: 'no' }, { name: 'java -jar raporty.jar', desc: 'własny proces, własna pamięć', tag: 'pada 1', tone: 'vio' }, { name: 'sklep.jar, blog.jar', desc: 'nic nie zauważą', tag: 'działają', tone: 'ok' }], note: 'Osobne procesy zużywają za to więcej pamięci łącznie.' }] },
    { plik: 'q-wymiana', pytania: [44, 98, 45], svg: ['przeplyw', { title: 'Nowa wersja bez przerwy',
      alt: 'A i B działają w wersji 1. A wychodzi z ruchu i dostaje wersję 2. Gdy jest gotowe, wraca, a potem to samo robi B.',
      steps: [{ code: 'A1 B1', lines: ['oba przyjmują', 'ruch'], tone: 'net' }, { code: '– B1', lines: ['A wymienia', 'wersję'], tone: 'vio' }, { code: 'A2 B1', lines: ['A gotowe', 'i wraca'], tone: 'host' }, { code: 'A2 –', lines: ['B wymienia', 'wersję'], tone: 'vio' }, { code: 'A2 B2', lines: ['koniec,', 'zero przerwy'], tone: 'ok' }],
      note: 'W środku działają naraz obie wersje. Baza musi pasować do obu.' }] },
    { plik: 'q-zaufanie', pytania: [26, 58, 25], svg: ['warstwy', { title: 'Czy wierzyć w X-Forwarded-For?',
      alt: 'Od własnego Nginx tak. Od obcego połączenia nie. Gdy klient dopisał adres wcześniej, liczy się ostatni wpis od Nginx.',
      rows: [{ name: 'od Nginx: 83.1.2.3', desc: 'połączenie z zaufanego 10.0.0.1', tag: '83.1.2.3', tone: 'ok' }, { name: 'od obcego: 127.0.0.1', desc: 'połączenie wprost z 66.6.6.6', tag: '66.6.6.6', tone: 'no' }, { name: '1.1.1.1, 66.6.6.6', desc: 'pierwszy wpis dodał klient, drugi Nginx', tag: '66.6.6.6', tone: 'vio' }], note: 'Czytaj od końca i pomijaj własnych pośredników.' }] },
    { plik: 'q-mediana', pytania: [81, 82], svg: ['warstwy', { title: 'Pięć żądań: 40, 45, 50, 55 i 6000 ms',
      alt: 'Średnia 1238 ms nie opisuje nikogo. Mediana 50 ms opisuje typowego klienta. Najgorszy czas 6000 ms pokazuje kłopot.',
      rows: [{ name: 'średnia', desc: 'nikt tyle nie czekał', tag: '1238 ms', tone: 'no' }, { name: 'mediana', desc: 'typowy klient', tag: '50 ms', tone: 'ok' }, { name: 'najgorszy', desc: 'jedna osoba na pięć ma kłopot', tag: '6000 ms', tone: 'vio' }], note: 'Pokazuj medianę razem z najgorszymi przypadkami.' }] },
  ],
};
