// 07/07 GET i POST: bezpieczenstwo, powtarzanie, pamiec podreczna, CSRF
const { imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, LHM, AI } = require('./_07_wspolne.cjs');
const SC = 'nio.charset.StandardCharsets', COW = 'util.concurrent.CopyOnWriteArrayList', CHM = 'util.concurrent.ConcurrentHashMap';
const FORM = '"Content-Type", "application/x-www-form-urlencoded"';
const UTF = 'response.setContentType("text/plain;charset=UTF-8");\n';
const get = (n, b, r) => KL(n, metoda('doGet', b, r));
const post = (n, b, r) => KL(n, metoda('doPost', b, r));
const oba = (n, pola, g, p, rg, rp) => KL(n, (pola ? pola + '\n\n' : '') + metoda('doGet', g, rg) + '\n\n' + metoda('doPost', p, rp));
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sklep miał link „Usuń” przy każdym produkcie. Pewnej nocy robot wyszukiwarki odwiedził wszystkie linki i rano sklep był pusty. Robot nie zrobił nic złego: linki są po to, żeby je otwierać. Zawinił GET użyty tam, gdzie potrzebny był POST.' },
    { naglowek: 'GET vs POST — różnice semantyczne', nowyNaglowek: 'Dwie obietnice', tekst: 'GET obiecuje: „tylko czytam, możesz mnie powtarzać”. Dlatego przeglądarki, roboty i pośrednicy robią to śmiało. POST ostrzega: „coś się zmieni, nie powtarzaj bez pytania”. Java nie pilnuje tych obietnic. Dotrzymujesz ich Ty.' },
    { naglowek: 'GET jak podgląd wystawy, POST jak złożenie zamówienia', nowyNaglowek: 'Wystawa i kasa', tekst: 'Na wystawę sklepu możesz patrzeć sto razy i nic się nie stanie. To GET. Przy kasie każde „poproszę” kosztuje. To POST. Gdy kasjer nie usłyszał, nie powtarzasz bez zastanowienia, bo możesz zapłacić dwa razy.' },
    { naglowek: 'Gdzie trafiają dane — GET vs POST', nowyNaglowek: 'Ta sama treść, dwa miejsca', tekst: 'Tak wyglądają oba żądania w kablu:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Szukasz „buty” przez GET i przez POST',
      alt: 'GET ma dane w adresie: historia, dziennik i zakładki. POST ma dane w treści: nie ma ich w adresie. Bez HTTPS oba są czytelne po drodze.',
      rows: [{ name: 'GET /szukaj?q=buty', desc: 'dane w adresie', tag: 'widać w historii', tone: 'net' }, { name: 'link i zakładka', desc: 'działa, bo adres mówi wszystko', tag: 'GET', tone: 'ok' }, { name: 'POST /szukaj', desc: 'q=buty w treści żądania', tag: 'adres bez danych', tone: 'vio' }, { name: 'link i zakładka', desc: 'nie zapamięta, co wpisano', tag: 'POST', tone: 'no' }, { name: 'bez HTTPS', desc: 'oba da się podsłuchać', tag: 'GET i POST', tone: 'no' }], note: 'POST ukrywa dane przed oczami, a nie przed podsłuchem.' }] } },
    { naglowek: 'Ten sam serwlet, dwa źródła parametrów', nowyNaglowek: 'Praktyka: usuwanie bez katastrofy', tekst: 'GET pokazuje pytanie, a dopiero POST działa:', kod: `class DeleteServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/html;charset=UTF-8");
        response.getWriter().print("""
                <form method="post">
                  Usunąć kalosze?
                  <button>Tak, usuń</button>
                </form>""");                                   // robot zobaczy pytanie i pójdzie dalej
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        products.remove(request.getParameter("id"));            // id zostaje w adresie: /usun?id=7
        response.setStatus(HttpServletResponse.SC_SEE_OTHER);   // 303: przejdź na listę
        response.setHeader("Location", request.getContextPath() + "/produkty");
    }
}` },
    { naglowek: 'Wywołanie GET i POST z identycznymi danymi', nowyNaglowek: 'Praktyka: klient', tekst: 'W obu przypadkach serwlet odczyta `getParameter("q")`:', kod: `String data = "q=" + URLEncoder.encode("żółte buty", StandardCharsets.UTF_8);

HttpRequest get = HttpRequest.newBuilder(URI.create(address + "?" + data)).build();

HttpRequest post = HttpRequest.newBuilder(URI.create(address))
        .header("Content-Type", "application/x-www-form-urlencoded")   // bez tego: null
        .POST(HttpRequest.BodyPublishers.ofString(data))
        .build();

// curl "http://localhost:8080/szukaj?q=buty"
// curl --data "q=buty" http://localhost:8080/szukaj` },
    { naglowek: 'Jak zdecydować: GET czy POST dla nowego endpointu', nowyNaglowek: 'Jedno pytanie wystarczy', tekst: 'Co się stanie, gdy ktoś wyśle to samo jeszcze raz?', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Wysłane drugi raz',
      alt: 'Szukanie butów: nic, więc GET. Podgląd faktury: nic, GET. Zamówienie: drugie zamówienie, POST. Wylogowanie: zmienia stan, POST. Zmiana adresu: taki sam stan, PUT lub POST.',
      rows: [{ name: 'szukaj butów', desc: 'ta sama lista, nic się nie zmienia', tag: 'GET', tone: 'ok' }, { name: 'pokaż fakturę', desc: 'ten sam dokument', tag: 'GET', tone: 'ok' }, { name: 'złóż zamówienie', desc: 'drugie zamówienie i druga opłata', tag: 'POST', tone: 'no' }, { name: 'wyloguj', desc: 'zmienia stan konta', tag: 'POST', tone: 'vio' }, { name: 'zapisz adres', desc: 'stan taki sam jak po pierwszym', tag: 'PUT lub POST', tone: 'net' }], note: 'Zmienia coś dla użytkownika? To nie jest GET.' }] } },
    { naglowek: 'Ważne rozróżnienie: widoczność to nie bezpieczeństwo', nowyNaglowek: 'POST nie szyfruje', tekst: '- Hasło w GET trafia do historii, dziennika i zakładek.\n- Hasło w POST nie trafia do adresu, ale bez HTTPS każdy po drodze je przeczyta.\n- Potrzebujesz obu rzeczy: POST i HTTPS.\n- POST może wysłać każdy, także z obcej strony. Dlatego serwer sprawdza uprawnienia i token CSRF.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Wyszukiwarka i filtry: GET, bo link da się wysłać znajomemu.\n- Koszyk, płatność, komentarz: POST.\n- Link „wypisz mnie” w poczcie: GET pokazuje przycisk, POST wypisuje.\n- Spring: `@GetMapping` i `@PostMapping`. Spring Security domyślnie wymaga tokenu CSRF przy POST.' },
    { naglowek: 'Pułapka: użycie GET do operacji modyfikującej dane', nowyNaglowek: 'Pułapki', tekst: '- Link, który usuwa, wylogowuje lub płaci. Otworzy go robot, skaner poczty albo podgląd strony.\n- Hasło lub token w adresie.\n- POST bez przekierowania: odświeżenie wyśle dane ponownie.\n- Adres dłuższy niż 8 KB: Tomcat odpowie 400.\n- Formularz większy niż 2 MB: Tomcat nie zgłosi błędu, ale `getParameter()` zwróci `null`.\n- GET z treścią: parametrów z niej nie odczytasz, a pośrednik może ją wyrzucić.' },
    { naglowek: 'GET wykonujący operację modyfikującą', nowyNaglowek: 'Źle: link, który działa', tekst: 'Wystarczy, że zalogowana osoba zobaczy obrazek z takim adresem:', kod: `protected void doGet(HttpServletRequest request, HttpServletResponse response) {
    transfer(request.getParameter("komu"), request.getParameter("ile"));
}

// na dowolnej obcej stronie:
// <img src="https://bank.example/przelew?komu=zlodziej&ile=1000">
// przeglądarka „pobiera obrazek” i może dołączyć ciasteczko ofiary` },
    { naglowek: 'Naprawa: POST/DELETE dla operacji modyfikującej', nowyNaglowek: 'Dobrze: POST, token i przekierowanie', tekst: 'Obca strona może wysłać POST, ale nie zna tokenu z Twojego formularza:', kod: `protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
    HttpSession session = request.getSession(false);
    String expected = session == null ? null : (String) session.getAttribute("csrf");
    String given = request.getParameter("csrf");
    if (expected == null || given == null || !MessageDigest.isEqual(
            expected.getBytes(StandardCharsets.UTF_8), given.getBytes(StandardCharsets.UTF_8))) {
        response.sendError(HttpServletResponse.SC_FORBIDDEN);
        return;
    }
    long id = transfer(request.getParameter("komu"), request.getParameter("ile"));
    response.setStatus(HttpServletResponse.SC_SEE_OTHER);
    response.setHeader("Location", request.getContextPath() + "/przelewy/" + id);
}` },
    { naglowek: 'Kiedy GET, a kiedy POST', nowyNaglowek: 'Co wybrać?', tekst: '- Czytanie, wyszukiwanie, stronicowanie: GET.\n- Tworzenie, płatność, logowanie, wylogowanie: POST.\n- Bardzo długie kryteria wyszukiwania: POST, mimo że tylko czyta.\n- Hasło, numer karty, dane zdrowotne: POST i HTTPS.\n- Licznik odwiedzin przy GET jest w porządku: użytkownik o nic takiego nie prosił i nic nie traci.' },
    { naglowek: 'Podsumowanie', tekst: 'GET czyta i można go powtarzać. POST zmienia i powtarzać go trzeba ostrożnie. Po POST odpowiedz 303, żeby odświeżenie było bezpieczne. POST nie szyfruje: od tego jest HTTPS. A przed obcą stroną broni token CSRF.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wyślij to samo pole q=buty przez GET i POST, pisząc żądania ręcznie przez Socket. Wypisz oba teksty i sprawdź, że serwlet widzi to samo.', hint: 'GET: dane w pierwszej linii. POST: Content-Type, Content-Length, pusta linia i treść.', solution: imp(...S_IMP, 'net.Socket', SC) + SERWER + `static class SearchServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(request.getMethod() + " q=" + request.getParameter("q") + " adres=" + request.getQueryString());
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        doGet(request, response); // samo wyszukiwanie, więc wolno
    }
}

static String raw(int port, String request) throws IOException {
    try (Socket socket = new Socket("localhost", port)) {
        socket.getOutputStream().write(request.replace("\\n", "\\r\\n").getBytes(StandardCharsets.UTF_8));
        String answer = new String(socket.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        return answer.substring(answer.indexOf("\\r\\n\\r\\n") + 4);
    }
}

` + main(`String get = "GET /szukaj?q=buty HTTP/1.1\\nHost: localhost\\nConnection: close\\n\\n";
String post = "POST /szukaj HTTP/1.1\\nHost: localhost\\nConnection: close\\n"
        + "Content-Type: application/x-www-form-urlencoded\\nContent-Length: 6\\n\\nq=buty";
try (Server server = new Server().add("/szukaj", new SearchServlet()).start()) {
    for (String request : new String[]{get, post}) {
        System.out.println(request.strip());
        System.out.println("=> " + raw(server.tomcat.getConnector().getLocalPort(), request));
    }
}
// => GET q=buty adres=q=buty
// => POST q=buty adres=null`) },
    2: { prompt: 'Odtwórz nocną katastrofę: strona ma linki /usun?id=1…3, a robot otwiera wszystkie linki przez GET. Napraw stronę i wpuść robota ponownie.', hint: 'Robot szuka href="…" wyrażeniem regularnym. W dobrej wersji link prowadzi do pytania, a usuwa POST.', solution: imp(...S_IMP, 'util.Set', 'util.concurrent.ConcurrentSkipListSet', 'util.regex.Pattern', LI) + SERWER + `static class Shop {
    final Set<String> products = new ConcurrentSkipListSet<>(List.of("1", "2", "3"));
}

static class ListServlet extends HttpServlet {
    private final transient Shop shop;

    ListServlet(Shop shop) {
        this.shop = shop;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        for (String id : shop.products) response.getWriter().println("<a href=\\"/usun?id=" + id + "\\">usun</a>");
    }
}

static class DeleteServlet extends HttpServlet {
    private final transient Shop shop;
    private final boolean fixed;

    DeleteServlet(Shop shop, boolean fixed) {
        this.shop = shop;
        this.fixed = fixed;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (fixed) response.getWriter().print("<form method=\\"post\\"><button>Na pewno?</button></form>");
        else shop.products.remove(request.getParameter("id"));
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        shop.products.remove(request.getParameter("id"));
    }
}

` + main(`for (boolean fixed : new boolean[]{false, true}) {
    Shop shop = new Shop();
    try (Server server = new Server().add("/", new ListServlet(shop)).add("/usun", new DeleteServlet(shop, fixed)).start()) {
        List<String> links = Pattern.compile("href=\\"([^\\"]+)\\"").matcher(server.get("/")).results().map(match -> match.group(1)).toList();
        for (String link : links) server.get(link); // robot tylko czyta
        System.out.println((fixed ? "POST: " : "GET: ") + "po wizycie robota zostało " + shop.products);
        if (fixed) {
            server.send("POST", "/usun?id=2"); // świadome kliknięcie człowieka
            System.out.println("po kliknięciu: " + shop.products);
        }
    }
}
// GET: zostało []; POST: zostało [1, 2, 3], a po kliknięciu [1, 3]`) },
    3: { prompt: 'Napisz test pilnujący obietnicy GET: wywołaj wszystkie adresy przez GET i porównaj stan sklepu przed i po. Wskaż winowajcę.', hint: 'Stan zrób jako tekst, np. shop.toString(). Porównuj po każdym adresie.', solution: imp(...S_IMP, LI, COW) + SERWER + `static final List<String> CART = new CopyOnWriteArrayList<>(List.of("kalosze"));

` + get('CartServlet', 'response.getWriter().print(CART);') + get('AddServlet', 'CART.add("trampki"); // błąd: GET zmienia koszyk', '') + get('SearchServlet', 'response.getWriter().print("wyniki");') + main(`try (Server server = new Server().add("/koszyk", new CartServlet()).add("/dodaj", new AddServlet()).add("/szukaj", new SearchServlet()).start()) {
    for (String path : List.of("/koszyk", "/dodaj", "/szukaj")) {
        String before = CART.toString();
        server.get(path);
        server.get(path); // drugi raz wykryje także zmiany narastające
        System.out.println(path + ": " + (before.equals(CART.toString()) ? "OK" : "GET ZMIENIA STAN " + before + " -> " + CART));
    }
}
// /koszyk: OK, /dodaj: GET ZMIENIA STAN [kalosze] -> [kalosze, trampki, trampki], /szukaj: OK`) },
    4: { prompt: 'Po dodaniu zamówienia pokaż na liście jednorazowy komunikat „Dodano nr 1”. Po odświeżeniu komunikat ma zniknąć, a zamówienie ma zostać jedno.', hint: 'Zapisz komunikat w sesji przed przekierowaniem 303. Przy wyświetleniu odczytaj go i usuń.', solution: imp(...S_IMP, AI, 'net.CookieManager', 'jakarta.servlet.http.HttpSession') + SERWER + oba('OrdersServlet', 'private final AtomicInteger orders = new AtomicInteger();', UTF + `HttpSession session = request.getSession();
Object message = session.getAttribute("message");
session.removeAttribute("message"); // tylko raz
response.getWriter().print("zamówień: " + orders + (message == null ? "" : ", " + message));`, `request.getSession().setAttribute("message", "Dodano nr " + orders.incrementAndGet());
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/zamowienia");`, 'IOException', '') + main(`try (Server server = new Server().add("/zamowienia", new OrdersServlet()).start()) {
    HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).followRedirects(HttpClient.Redirect.NORMAL).build();
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/zamowienia");
    HttpRequest order = HttpRequest.newBuilder(address).POST(HttpRequest.BodyPublishers.noBody()).build();
    System.out.println(browser.send(order, HttpResponse.BodyHandlers.ofString()).body()); // zamówień: 1, Dodano nr 1
    HttpRequest refresh = HttpRequest.newBuilder(address).build();
    System.out.println(browser.send(refresh, HttpResponse.BodyHandlers.ofString()).body()); // zamówień: 1
}`) },
    5: { prompt: 'Znajdź najdłuższą wartość parametru, jaką Tomcat przyjmie w GET przy domyślnych ustawieniach. Szukaj połowieniem między 0 a 20000. Potem wyślij 20000 znaków przez POST.', hint: 'Cały początek żądania z nagłówkami musi zmieścić się w 8192 bajtach. Za długi daje 400.', solution: imp(...S_IMP) + SERWER + CALL + `static class LengthServlet extends HttpServlet {
    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(request.getParameter("x").length());
    }
}

` + main(`try (Server server = new Server().add("/dlugosc", new LengthServlet()).start()) {
    int fits = 0, tooLong = 20_000;
    while (tooLong - fits > 1) {
        int middle = (fits + tooLong) / 2;
        if (server.send("GET", "/dlugosc?x=" + "a".repeat(middle)).statusCode() == 200) fits = middle;
        else tooLong = middle;
    }
    System.out.println("GET mieści się w 8 KB: " + (fits > 7000 && fits < 8192)); // true, dokładnie zależy od nagłówków
    System.out.println("znak więcej: " + server.send("GET", "/dlugosc?x=" + "a".repeat(tooLong)).statusCode()); // 400
    System.out.println("POST: " + call(server, "POST", "/dlugosc", "x=" + "a".repeat(20_000), ${FORM}).body()); // 20000
}
// Protokół nie podaje limitu adresu, ale serwery, pośrednicy i przeglądarki mają własne.`) },
    6: { prompt: 'Wyślij formularz większy niż 2 MB. Pokaż, że getParameter() po cichu daje null, wykryj to i odpowiedz 413. Potem podnieś limit.', hint: 'request.getContentLengthLong() porównaj z limitem. Limit w Tomcacie: connector.setMaxPostSize(bajty).', solution: imp(...S_IMP) + SERWER + CALL + `static class FormServlet extends HttpServlet {
    private final int limit;

    FormServlet(int limit) {
        this.limit = limit;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (limit > 0 && request.getContentLengthLong() > limit) { // sprawdź przed getParameter()
            response.sendError(413);
            return;
        }
        String text = request.getParameter("tekst");
        response.getWriter().print(text == null ? "null" : "znakow " + text.length());
    }
}

` + main(`String form = "tekst=" + "a".repeat(3_000_000);
int megabytes2 = 2 * 1024 * 1024;
try (Server server = new Server().add("/zle", new FormServlet(0)).add("/dobrze", new FormServlet(megabytes2)).start()) {
    HttpResponse<String> silent = call(server, "POST", "/zle", form, ${FORM});
    System.out.println("domyślnie: " + silent.statusCode() + " " + silent.body()); // 200 null
    System.out.println("ze sprawdzeniem: " + call(server, "POST", "/dobrze", form, ${FORM}).statusCode()); // 413
}
try (Server server = new Server().add("/form", new FormServlet(0))) {
    server.tomcat.getConnector().setMaxPostSize(5_000_000);
    server.start();
    System.out.println("limit 5 MB: " + call(server, "POST", "/form", form, ${FORM}).body()); // znakow 3000000
}`) },
    7: { prompt: 'Zaloguj się przez GET i przez POST. Sprawdź w dzienniku dostępu Tomcata, w którym przypadku zapisało się hasło.', hint: 'AccessLogValve z wzorem "%m %U%q". Plik odczytaj po zatrzymaniu serwera.', solution: imp(...S_IMP, 'org.apache.catalina.valves.AccessLogValve') + SERWER + CALL + `static class LoginServlet extends HttpServlet {
    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("kot".equals(request.getParameter("haslo")) ? "ok" : "zle");
    }
}

` + main(`Path logs = Files.createTempDirectory("dziennik");
try (Server server = new Server().add("/login", new LoginServlet())) {
    AccessLogValve log = new AccessLogValve();
    log.setDirectory(logs.toString());
    log.setPattern("%m %U%q"); // metoda, ścieżka i parametry z adresu
    log.setBuffered(false);
    server.tomcat.getHost().getPipeline().addValve(log);
    server.start();
    System.out.println(server.get("/login?user=ala&haslo=kot")); // ok
    System.out.println(call(server, "POST", "/login", "user=ala&haslo=kot", ${FORM}).body()); // ok
}
try (Stream<Path> files = Files.list(logs)) {
    Path file = files.findFirst().orElseThrow();
    for (String line : Files.readAllLines(file)) System.out.println((line.contains("kot") ? "WYCIEK: " : "czysto: ") + line);
    Files.delete(file);
}
Files.delete(logs);
// WYCIEK: GET /login?user=ala&haslo=kot; czysto: POST /login`) },
    8: { prompt: 'Napisz klienta z pamięcią podręczną: GET z max-age oddaje kopię bez pytania serwera, a POST czyści kopię tego adresu. Policz żądania.', hint: 'Mapa adres → treść i termin ważności. Zegar podaj z zewnątrz.', solution: imp(...S_IMP, MAP, 'util.HashMap', AI, 'util.function.LongSupplier', 'util.concurrent.atomic.AtomicLong') + SERWER + `static class CachingClient {
    private record Copy(String body, long until) { }

    private final Map<String, Copy> copies = new HashMap<>();
    private final Server server;
    private final LongSupplier seconds;

    CachingClient(Server server, LongSupplier seconds) {
        this.server = server;
        this.seconds = seconds;
    }

    String get(String path) throws IOException, InterruptedException {
        Copy copy = copies.get(path);
        if (copy != null && seconds.getAsLong() < copy.until()) return copy.body();
        HttpResponse<String> response = server.send("GET", path);
        String rule = response.headers().firstValue("Cache-Control").orElse("");
        if (rule.startsWith("max-age=")) {
            copies.put(path, new Copy(response.body(), seconds.getAsLong() + Long.parseLong(rule.substring(8))));
        }
        return response.body();
    }

    void post(String path) throws IOException, InterruptedException {
        copies.remove(path); // zmiana na serwerze, więc stara kopia jest niepewna
        server.send("POST", path);
    }
}

` + oba('PriceServlet', 'final AtomicInteger requests = new AtomicInteger();\nprivate final AtomicInteger price = new AtomicInteger(200);', `requests.incrementAndGet();
response.setHeader("Cache-Control", "max-age=60");
response.getWriter().print(price);`, 'requests.incrementAndGet();\nprice.addAndGet(10);', 'IOException', '') + main(`PriceServlet servlet = new PriceServlet();
AtomicLong time = new AtomicLong();
try (Server server = new Server().add("/cena", servlet).start()) {
    CachingClient client = new CachingClient(server, time::get);
    System.out.println(client.get("/cena") + " " + client.get("/cena") + ", żądań " + servlet.requests); // 200 200, żądań 1
    time.set(61);
    System.out.println(client.get("/cena") + ", żądań " + servlet.requests); // 200, żądań 2: kopia się przeterminowała
    client.post("/cena");
    System.out.println(client.get("/cena") + ", żądań " + servlet.requests); // 210, żądań 4
}`) },
    9: { prompt: 'Serwer gubi co drugą odpowiedź, chociaż żądanie wykonał. Ponawiaj bezpiecznie: GET zawsze, a POST z tym samym kluczem. Pokaż, co się dzieje bez klucza.', hint: 'Serwlet zapisuje zamówienie, a potem odpowiada 503. Klucz X-Klucz i computeIfAbsent() po stronie serwera.', solution: imp(...S_IMP, MAP, CHM, AI, 'util.UUID') + SERWER + CALL + post('OrderServlet', `String key = request.getHeader("X-Klucz");
int number = key == null ? orders.incrementAndGet() : done.computeIfAbsent(key, k -> orders.incrementAndGet());
if (calls.incrementAndGet() % 2 == 1) { // zapisane, ale odpowiedź „ginie”
    response.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
    return;
}
response.getWriter().print("nr " + number);`).replace('extends HttpServlet {\n', `extends HttpServlet {
    final AtomicInteger orders = new AtomicInteger();
    private final AtomicInteger calls = new AtomicInteger();
    private final Map<String, Integer> done = new ConcurrentHashMap<>();

`) + `static String retry(Server server, String... headers) throws IOException, InterruptedException {
    for (int attempt = 1; attempt <= 3; attempt++) {
        HttpResponse<String> response = call(server, "POST", "/zamow", "", headers);
        if (response.statusCode() != 503) return response.body() + " za " + attempt + ". razem";
    }
    return "poddaję się";
}

` + main(`for (boolean withKey : new boolean[]{false, true}) {
    OrderServlet servlet = new OrderServlet();
    try (Server server = new Server().add("/zamow", servlet).start()) {
        String answer = withKey ? retry(server, "X-Klucz", UUID.randomUUID().toString()) : retry(server);
        System.out.println((withKey ? "z kluczem: " : "bez klucza: ") + answer + ", zamówień " + servlet.orders);
    }
}
// bez klucza: nr 2 za 2. razem, zamówień 2
// z kluczem: nr 1 za 2. razem, zamówień 1`) },
    10: { prompt: 'Przejrzyj listę adresów API i wskaż podejrzane: GET ze słowem oznaczającym zmianę oraz POST, który tylko czyta. Zaproponuj metodę.', hint: 'Podziel nazwę na słowa po „/” i „-”. To tylko podpowiedź: ostatnie słowo ma człowiek.', solution: imp(LI, 'util.Set', 'util.Arrays') + `static final Set<String> CHANGES = Set.of("usun", "dodaj", "zamow", "wyloguj", "zaplac", "wyslij");
static final Set<String> READS = Set.of("lista", "pokaz", "szukaj");

static String review(String endpoint) {
    String[] parts = endpoint.split(" ");
    List<String> words = Arrays.asList(parts[1].substring(1).split("[/-]"));
    if (parts[0].equals("GET") && words.stream().anyMatch(CHANGES::contains)) return "zmienia dane: użyj POST lub DELETE";
    if (parts[0].equals("POST") && words.stream().anyMatch(READS::contains)) return "tylko czyta: rozważ GET";
    return "OK";
}

` + main(`for (String endpoint : List.of("GET /buty/lista", "GET /buty/usun", "POST /zamow", "GET /konto/wyloguj", "POST /szukaj", "GET /usuniete")) {
    System.out.println(endpoint + ": " + review(endpoint));
}
// podejrzane: GET /buty/usun, GET /konto/wyloguj i POST /szukaj. „/usuniete” to lista, więc OK.
// POST /szukaj bywa uzasadniony, gdy kryteria są bardzo długie albo poufne.`, '') },
    11: { prompt: 'Zabezpiecz przelew tokenem CSRF: GET formularza tworzy token w sesji, POST go wymaga. Pokaż atak bez tokenu i poprawne wysłanie.', hint: 'SecureRandom i HexFormat. Przeglądarkę udaje HttpClient z CookieManager, więc ciasteczko sesji dołącza się samo.', solution: imp(...S_IMP, SC, 'net.CookieManager', 'security.MessageDigest', 'security.SecureRandom', 'util.HexFormat', 'jakarta.servlet.http.HttpSession') + SERWER + oba('TransferServlet', '', `byte[] random = new byte[16];
new SecureRandom().nextBytes(random);
String token = HexFormat.of().formatHex(random);
request.getSession().setAttribute("csrf", token);
response.getWriter().print("<input type='hidden' name='csrf' value='" + token + "'>");`, `HttpSession session = request.getSession(false);
String expected = session == null ? null : (String) session.getAttribute("csrf"), given = request.getParameter("csrf");
if (expected == null || given == null || !MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), given.getBytes(StandardCharsets.UTF_8))) {
    response.sendError(HttpServletResponse.SC_FORBIDDEN);
    return;
}
response.getWriter().print("przelew wykonany");`) + main(`try (Server server = new Server().add("/przelew", new TransferServlet()).start()) {
    HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build(); // jak przeglądarka ofiary
    String address = "http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/przelew";
    String form = browser.send(HttpRequest.newBuilder(URI.create(address)).build(), HttpResponse.BodyHandlers.ofString()).body();
    String token = form.replaceAll(".*value='([0-9a-f]+)'.*", "$1");
    for (String query : new String[]{"?ile=1000", "?ile=1000&csrf=zgaduje", "?ile=1000&csrf=" + token}) {
        HttpRequest post = HttpRequest.newBuilder(URI.create(address + query)).POST(HttpRequest.BodyPublishers.noBody()).build();
        System.out.println(browser.send(post, HttpResponse.BodyHandlers.ofString()).statusCode());
    }
}
// 403, 403, 200. Ciasteczko było za każdym razem, więc samo nie dowodzi, że to Twój formularz.`) },
    12: { prompt: 'Dodaj drugą zaporę: dla POST sprawdź nagłówek Origin. Obca domena to 403, brak nagłówka zależy od Twojej decyzji. Uważaj na sklep.example.zly.pl.', hint: 'Porównuj cały Origin, a nie początek. Listę dozwolonych trzymaj w Set.', solution: imp(...S_IMP, 'util.Set') + SERWER + CALL + `static final Set<String> ALLOWED = Set.of("https://sklep.example");

` + post('CartServlet', `String origin = request.getHeader("Origin");
if (origin != null && !ALLOWED.contains(origin)) { // bez nagłówka: np. curl; ochroną pozostaje token
    response.sendError(HttpServletResponse.SC_FORBIDDEN);
    return;
}
response.getWriter().print("dodano");`) + main(`try (Server server = new Server().add("/koszyk", new CartServlet()).start()) {
    for (String origin : new String[]{"https://sklep.example", "https://zly.example", "https://sklep.example.zly.pl", "http://sklep.example", "null"}) {
        System.out.println(origin + ": " + call(server, "POST", "/koszyk", "", "Origin", origin).statusCode());
    }
    System.out.println("brak: " + call(server, "POST", "/koszyk", "").statusCode());
}
// 200, 403, 403, 403 (http to inne źródło niż https), 403, brak: 200. startsWith() przepuściłoby trzeci.`) },
    13: { prompt: 'Zrób wyszukiwarkę przez GET: formularz pamięta wpisaną frazę, a adres wyniku można wysłać znajomemu. Zabezpiecz frazę w HTML.', hint: 'Pole dostaje value z poprzedniej frazy po zamianie &, < i cudzysłowu.', solution: imp(...S_IMP, LI, 'io.UncheckedIOException') + SERWER + `static String html(String text) {
    return text.replace("&", "&amp;").replace("<", "&lt;").replace("\\"", "&quot;");
}

` + KL('SearchServlet', `private final List<String> products = List.of("kalosze zielone", "trampki", "kalosze żółte");

` + metoda('doGet', `String phrase = request.getParameter("q") == null ? "" : request.getParameter("q").strip();
response.setContentType("text/html;charset=UTF-8");
response.getWriter().println("<form><input name=\\"q\\" value=\\"" + html(phrase) + "\\"></form>"); // brak method oznacza GET
if (!phrase.isEmpty()) {
    products.stream().filter(product -> product.contains(phrase)).forEach(product -> {
        try {
            response.getWriter().println("<li>" + html(product) + "</li>");
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    });
}`)) + main(`try (Server server = new Server().add("/szukaj", new SearchServlet()).start()) {
    System.out.print(server.get("/szukaj?q=kalosze")); // formularz z „kalosze” i dwa wyniki
    System.out.print(server.get("/szukaj?q=%22%3E%3Cscript%3E")); // value="&quot;>&lt;script>"
}`) },
    14: { prompt: 'Wyślij GET z treścią q=buty. Pokaż, że getParameter() jej nie widzi, choć bajty dotarły. Zaproponuj POST /szukaj dla długich kryteriów.', hint: 'Tomcat rozkłada formularz tylko dla POST.', solution: imp(...S_IMP, SC) + SERWER + CALL + `static class SearchServlet extends HttpServlet {
    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String phrase = request.getParameter("q"); // przy POST zużywa treść
        String rest = new String(request.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        response.getWriter().print(request.getMethod() + ": parametr " + phrase + ", w strumieniu [" + rest + "]");
    }
}

` + main(`try (Server server = new Server().add("/szukaj", new SearchServlet()).start()) {
    for (String method : new String[]{"GET", "POST"}) {
        System.out.println(call(server, method, "/szukaj", "q=buty", ${FORM}).body());
    }
}
// GET: parametr null, w strumieniu [q=buty]
// POST: parametr buty, w strumieniu []
// Treść w GET mogą pominąć pośrednicy, więc na niej nie polegaj.`) },
    15: { prompt: 'Zanim pobierzesz raport, sprawdź jego rozmiar przez HEAD. Pobierz tylko plik do 1 MB. Policz bajty, które naprawdę przyszły.', hint: 'Serwlet ma zwykłe doGet() z setContentLength(). HEAD dostaje te same nagłówki bez treści.', solution: imp(...S_IMP) + SERWER + get('FileServlet', `int size = request.getServletPath().equals("/maly") ? 2_000 : 3_000_000;
response.setContentLength(size);
byte[] block = new byte[1000];
for (int sent = 0; sent < size; sent += block.length) response.getOutputStream().write(block);`) + main(`try (Server server = new Server().add("/maly", new FileServlet()).add("/duzy", new FileServlet()).start()) {
    long received = 0;
    for (String path : new String[]{"/maly", "/duzy"}) {
        HttpResponse<String> head = server.send("HEAD", path);
        long size = head.headers().firstValueAsLong("Content-Length").orElse(-1); // -1: serwer nie podał
        received += head.body().length();
        if (size < 0 || size > 1_000_000) {
            System.out.println(path + ": pomijam, bajtów " + size);
            continue;
        }
        received += server.get(path).length();
        System.out.println(path + ": pobrany, bajtów " + size);
    }
    System.out.println("odebrano razem: " + received); // 2000
}`) },
    16: { prompt: 'Napisz badacza powtarzalności: wyślij żądanie raz i trzy razy, porównaj stan sklepu. Sprawdź GET, POST, PUT i DELETE.', hint: 'Idempotentne znaczy: po wielu takich samych żądaniach stan jest taki jak po jednym.', solution: imp(...S_IMP, MAP, 'util.concurrent.ConcurrentSkipListMap', AI) + SERWER + KL('ShoesServlet', `final Map<Integer, String> shoes = new ConcurrentSkipListMap<>(Map.of(1, "kalosze"));
private final AtomicInteger next = new AtomicInteger(1);

` + metoda('doGet', 'response.getWriter().print(shoes);') + '\n\n' + metoda('doPost', 'shoes.put(next.incrementAndGet(), "nowe");', '') + '\n\n' + metoda('doPut', 'shoes.put(5, "trampki"); // klient podaje numer', '') + '\n\n' + metoda('doDelete', 'shoes.remove(1);', '')) + `static String stateAfter(String method, int times) throws Exception {
    ShoesServlet servlet = new ShoesServlet();
    try (Server server = new Server().add("/buty", servlet).start()) {
        for (int i = 0; i < times; i++) server.send(method, "/buty");
    }
    return servlet.shoes.toString();
}

` + main(`for (String method : new String[]{"GET", "PUT", "DELETE", "POST"}) {
    String once = stateAfter(method, 1), many = stateAfter(method, 3);
    System.out.println(method + ": " + (once.equals(many) ? "można powtarzać" : "NIE powtarzaj") + ", po trzech " + many);
}
// GET, PUT i DELETE: można powtarzać; POST: {1=kalosze, 2=nowe, 3=nowe, 4=nowe}`) },
    17: { prompt: 'Raport liczy się długo. POST /raport przyjmuje zlecenie (202 i Location), a GET /raport/1 mówi, czy gotowy. Klient pyta aż do skutku.', hint: 'Status trzymaj w ConcurrentHashMap. Pracę zrób w osobnym wątku. Klient ma limit prób.', solution: imp(...S_IMP, MAP, CHM, AI) + SERWER + KL('ReportServlet', `private final Map<Integer, String> reports = new ConcurrentHashMap<>();
private final AtomicInteger ids = new AtomicInteger();

` + metoda('doPost', `int id = ids.incrementAndGet();
reports.put(id, "");
Thread.startVirtualThread(() -> {
    try {
        Thread.sleep(150); // długie liczenie
        reports.put(id, "sprzedaz 950");
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
response.setStatus(HttpServletResponse.SC_ACCEPTED);
response.setHeader("Location", request.getContextPath() + "/raport/" + id);`, '') + '\n\n' + metoda('doGet', `String report = request.getPathInfo() == null ? null : reports.get(Integer.valueOf(request.getPathInfo().substring(1)));
if (report == null) response.sendError(HttpServletResponse.SC_NOT_FOUND);
else if (report.isEmpty()) response.setStatus(HttpServletResponse.SC_ACCEPTED); // jeszcze nie gotowy
else response.getWriter().print(report);`)) + main(`try (Server server = new Server().add("/raport/*", new ReportServlet()).start()) {
    HttpResponse<String> accepted = server.send("POST", "/raport");
    String location = accepted.headers().firstValue("Location").orElseThrow();
    System.out.println(accepted.statusCode() + " " + location); // 202 /raport/1
    boolean waited = false;
    for (int attempt = 0; attempt < 100; attempt++) {
        HttpResponse<String> response = server.send("GET", location);
        if (response.statusCode() == 200) {
            System.out.println("gotowe: " + response.body() + ", trzeba było czekać: " + waited); // sprzedaz 950, true
            break;
        }
        waited = true;
        Thread.sleep(20);
    }
    System.out.println(server.send("GET", "/raport/99").statusCode()); // 404
}`) },
    18: { prompt: 'Link „wypisz mnie” z poczty otwiera skaner antywirusowy. Zrób to tak, by GET tylko pokazał przycisk, a wypisał dopiero POST. Link podpisz tokenem.', hint: 'Token z mapy adres → token. Skaner to po prostu GET na ten sam link.', solution: imp(...S_IMP, MAP, CHM, 'util.Set') + SERWER + KL('UnsubscribeServlet', `final Set<String> subscribers = ConcurrentHashMap.newKeySet();
private final Map<String, String> tokens = Map.of("t9", "ala@poczta.example");

UnsubscribeServlet() {
    subscribers.add("ala@poczta.example");
}

` + metoda('doGet', `if (!tokens.containsKey(String.valueOf(request.getParameter("t")))) response.sendError(HttpServletResponse.SC_NOT_FOUND);
else response.getWriter().print("<form method='post'><button>Wypisz mnie</button></form>"); // t zostaje w adresie`) + '\n\n' + metoda('doPost', `String email = tokens.get(String.valueOf(request.getParameter("t"))); // Map.of() nie przyjmuje null
if (email == null) {
    response.sendError(HttpServletResponse.SC_NOT_FOUND);
    return;
}
subscribers.remove(email);
response.getWriter().print("wypisano");`)) + main(`UnsubscribeServlet servlet = new UnsubscribeServlet();
try (Server server = new Server().add("/wypisz", servlet).start()) {
    server.get("/wypisz?t=t9"); // skaner poczty
    System.out.println("po skanerze: " + servlet.subscribers.size()); // 1
    System.out.println("zły token: " + server.send("POST", "/wypisz?t=abc").statusCode()); // 404
    System.out.println(server.send("POST", "/wypisz?t=t9").body() + ", zostało: " + servlet.subscribers.size()); // wypisano, 0
    System.out.println("drugi raz: " + server.send("POST", "/wypisz?t=t9").statusCode()); // 200, nic się nie psuje
}`) },
    19: { prompt: 'Na forum ktoś wstawił obrazek z adresem /wyloguj. Pokaż, że GET wylogowuje czytelnika, a wersja POST nie. Klient ma ciasteczko sesji.', hint: 'session.invalidate() w doGet() i w doPost() dwóch serwletów. /kto mówi, czy ktoś jest zalogowany.', solution: imp(...S_IMP, 'net.CookieManager', 'jakarta.servlet.http.HttpSession') + SERWER + `static void logout(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session != null) session.invalidate();
}

` + get('GetLogoutServlet', 'logout(request);', '') + post('PostLogoutServlet', 'logout(request);', '') + get('LoginServlet', 'request.getSession().setAttribute("user", "Ala"); // tylko w ćwiczeniu przez GET', '') + get('WhoServlet', `HttpSession session = request.getSession(false);
response.getWriter().print(session == null ? "nikt" : session.getAttribute("user"));`) + main(`for (String logout : new String[]{"/wyloguj-get", "/wyloguj-post"}) {
    try (Server server = new Server().add("/login", new LoginServlet()).add("/kto", new WhoServlet())
            .add("/wyloguj-get", new GetLogoutServlet()).add("/wyloguj-post", new PostLogoutServlet()).start()) {
        HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
        String base = "http://localhost:" + server.tomcat.getConnector().getLocalPort();
        String who = "";
        for (String path : new String[]{"/login", logout, "/kto"}) { // środkowe żądanie wysyła znacznik <img>
            who = browser.send(HttpRequest.newBuilder(URI.create(base + path)).build(), HttpResponse.BodyHandlers.ofString()).body();
        }
        System.out.println(logout + ": po obejrzeniu obrazka zalogowany jest " + who);
    }
}
// /wyloguj-get: nikt; /wyloguj-post: Ala, bo obrazek zawsze pobiera się przez GET i dostaje 405`) },
    20: { prompt: 'Policz odsłony artykułu. GET zwiększa licznik, ale HEAD i roboty nie. Uzasadnij, czemu taka zmiana przy GET jest dopuszczalna.', hint: 'getMethod() w doGet() powie, czy to HEAD. Robota poznasz po User-Agent, choć nie na pewno.', solution: imp(...S_IMP, AI, 'util.Locale') + SERWER + CALL + KL('ArticleServlet', `final AtomicInteger views = new AtomicInteger();

` + metoda('doGet', `String agent = request.getHeader("User-Agent") == null ? "" : request.getHeader("User-Agent").toLowerCase(Locale.ROOT);
if (request.getMethod().equals("GET") && !agent.contains("bot")) views.incrementAndGet();
response.getWriter().print("artykul");`)) + main(`ArticleServlet article = new ArticleServlet();
try (Server server = new Server().add("/artykul", article).start()) {
    server.get("/artykul");
    server.get("/artykul");
    server.send("HEAD", "/artykul");
    call(server, "GET", "/artykul", "", "User-Agent", "ExampleBot/1.0");
}
System.out.println("odsłony: " + article.views); // 2
// Czytelnik nie prosił o zmianę licznika i nic przez nią nie traci. Powtórzenie GET nikomu nie szkodzi.`) },
    21: { prompt: 'Napisz form(Map), które zbuduje treść formularza dla POST: „imie=Żaneta&uwagi=a&b=c” z poprawnym kodowaniem. Sprawdź, co odczyta serwlet.', hint: 'Koduj osobno nazwę i wartość, a dopiero potem wstaw = i &.', solution: imp(...S_IMP, MAP, LHM, 'net.URLEncoder', SC, 'util.stream.Collectors') + SERWER + CALL + `static String form(Map<String, String> fields) {
    return fields.entrySet().stream().map(field -> encode(field.getKey()) + "=" + encode(field.getValue())).collect(Collectors.joining("&"));
}

static String encode(String text) {
    return URLEncoder.encode(text, StandardCharsets.UTF_8);
}

` + post('EchoServlet', `request.setCharacterEncoding("UTF-8");
` + UTF + 'response.getWriter().print("[" + request.getParameter("imie") + "] [" + request.getParameter("uwagi") + "]");') + main(`Map<String, String> fields = new LinkedHashMap<>();
fields.put("imie", "Żaneta");
fields.put("uwagi", "50% + a&b=c");
System.out.println(form(fields)); // imie=%C5%BBaneta&uwagi=50%25+%2B+a%26b%3Dc
try (Server server = new Server().add("/echo", new EchoServlet()).start()) {
    System.out.println(call(server, "POST", "/echo", form(fields), ${FORM}).body()); // [Żaneta] [50% + a&b=c]
}`) },
    22: { prompt: 'Trzeba pobrać ceny 500 produktów po numerach. Jeden GET byłby za długi. Podziel numery na paczki po 100 i policz żądania oraz sumę.', hint: 'subList(i, min(i + 100, size)). Serwlet czyta ids=1,2,3.', solution: imp(...S_IMP, LI, 'util.Arrays', 'util.stream.Collectors', 'util.stream.IntStream') + SERWER + get('PricesServlet', `response.getWriter().print(Arrays.stream(request.getParameter("ids").split(","))
        .map(id -> String.valueOf(Integer.parseInt(id) * 2)) // cena testowa: dwa razy numer
        .collect(Collectors.joining(",")));`) + main(`List<Integer> ids = IntStream.rangeClosed(10_001, 10_500).boxed().toList();
String all = ids.stream().map(String::valueOf).collect(Collectors.joining(","));
System.out.println("jeden adres miałby znaków: " + all.length()); // 2999, a przy tysiącach numerów przekroczy limit
long sum = 0;
int requests = 0;
try (Server server = new Server().add("/ceny", new PricesServlet()).start()) {
    for (int i = 0; i < ids.size(); i += 100) {
        String part = ids.subList(i, Math.min(i + 100, ids.size())).stream().map(String::valueOf).collect(Collectors.joining(","));
        sum += Arrays.stream(server.get("/ceny?ids=" + part).split(",")).mapToLong(Long::parseLong).sum();
        requests++;
    }
}
System.out.println("żądań: " + requests + ", suma cen: " + sum); // 5 i 10250500
// Druga możliwość: POST /ceny/szukaj z listą w treści.`) },
    23: { prompt: 'Logowanie: tylko POST, ten sam komunikat dla złego hasła i nieznanej osoby, blokada po 3 błędach. Hasła nigdy nie odsyłaj.', hint: 'Licznik prób na login. GET dostanie 405 bez pisania kodu.', solution: imp(...S_IMP, MAP, CHM) + SERWER + CALL + KL('LoginServlet', `private final Map<String, String> passwords = Map.of("ala", "zielonykot"); // naprawdę: skrót bcrypt w bazie
private final Map<String, Integer> failures = new ConcurrentHashMap<>();

` + metoda('doPost', UTF + `String user = String.valueOf(request.getParameter("user")), password = String.valueOf(request.getParameter("haslo"));
if (failures.getOrDefault(user, 0) >= 3) {
    response.setStatus(429);
    response.getWriter().print("Spróbuj później");
} else if (password.equals(passwords.get(user))) {
    failures.remove(user);
    response.getWriter().print("Witaj");
} else {
    failures.merge(user, 1, Integer::sum);
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    response.getWriter().print("Zły login lub hasło"); // nie zdradza, czy konto istnieje
}`)) + main(`try (Server server = new Server().add("/login", new LoginServlet()).start()) {
    System.out.println("GET: " + server.send("GET", "/login?user=ala&haslo=zielonykot").statusCode()); // 405
    for (String form : new String[]{"user=olek&haslo=x", "user=ala&haslo=x", "user=ala&haslo=zielonykot",
            "user=ala&haslo=1", "user=ala&haslo=2", "user=ala&haslo=3", "user=ala&haslo=zielonykot"}) {
        HttpResponse<String> response = call(server, "POST", "/login", form, ${FORM});
        System.out.println(response.statusCode() + " " + response.body());
    }
}
// 401, 401, 200, 401, 401, 401, 429: po trzech błędach nawet dobre hasło czeka`) },
    24: { prompt: 'Token do zmiany hasła jest w adresie strony, a strona ma link do obcego serwisu. Pokaż, co trafi do Referer, i zabezpiecz stronę.', hint: 'Udaj przeglądarkę metodą referer(polityka, adres strony). Bezpieczna polityka: no-referrer lub same-origin.', solution: imp(...S_IMP) + SERWER + CALL + `static String referer(String policy, String page) { // skrót zachowania przeglądarki dla linku do obcej domeny
    URI address = URI.create(page);
    return switch (policy) {
        case "unsafe-url" -> page;
        case "no-referrer", "same-origin" -> null;
        default -> address.getScheme() + "://" + address.getHost() + "/"; // dziś domyślnie sama domena
    };
}

` + get('PartnerServlet', 'response.getWriter().print("obcy serwis widzi: " + request.getHeader("Referer"));') + main(`String page = "https://sklep.example/nowe-haslo?token=t7";
try (Server partner = new Server().add("/", new PartnerServlet()).start()) {
    for (String policy : new String[]{"unsafe-url", "strict-origin-when-cross-origin", "no-referrer"}) {
        String referer = referer(policy, page);
        String seen = referer == null ? partner.get("/") : call(partner, "GET", "/", "", "Referer", referer).body();
        System.out.println(policy + " -> " + seen + (seen.contains("t7") ? "  WYCIEK TOKENU" : ""));
    }
}
// Na takiej stronie wyślij Referrer-Policy: no-referrer, a token niech działa raz i krótko.`) },
    25: { prompt: 'Zablokuj podwójne wysłanie formularza: każdy formularz dostaje jednorazowy numer, a drugie użycie tego samego numeru daje 409.', hint: 'Zbiór wydanych numerów. remove() zwraca true tylko pierwszemu, także przy dwóch wątkach naraz.', solution: imp(...S_IMP, 'util.Set', 'util.UUID', CHM, AI, LI, 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.Future', AL) + SERWER + KL('OrderServlet', `final AtomicInteger orders = new AtomicInteger();
private final Set<String> issued = ConcurrentHashMap.newKeySet();

` + metoda('doGet', `String number = UUID.randomUUID().toString();
issued.add(number);
response.getWriter().print(number); // w prawdziwej stronie: ukryte pole formularza`) + '\n\n' + metoda('doPost', `if (!issued.remove(String.valueOf(request.getParameter("formularz")))) {
    response.sendError(HttpServletResponse.SC_CONFLICT);
    return;
}
orders.incrementAndGet();`)) + main(`OrderServlet servlet = new OrderServlet();
try (Server server = new Server().add("/zamow", servlet).start(); ExecutorService clicks = Executors.newFixedThreadPool(10)) {
    String number = server.get("/zamow");
    List<Future<Integer>> results = new ArrayList<>();
    for (int i = 0; i < 10; i++) results.add(clicks.submit(() -> server.send("POST", "/zamow?formularz=" + number).statusCode()));
    int accepted = 0;
    for (Future<Integer> result : results) if (result.get() == 200) accepted++;
    System.out.println("kliknięć 10, przyjętych " + accepted + ", zamówień " + servlet.orders); // 1 i 1
}`) },
    26: { prompt: 'GET /wycena liczy cenę koszyka i niczego nie zapisuje, a POST /zamowienie liczy ją jeszcze raz i zapisuje. Pokaż, że cena przysłana przez klienta jest ignorowana.', hint: 'Wspólna metoda total(sztuki). Rabat 10% od 3 sztuk, kwoty w groszach.', solution: imp(...S_IMP, LI, COW) + SERWER + `static int total(HttpServletRequest request) {
    int count = Integer.parseInt(request.getParameter("sztuki"));
    if (count < 1 || count > 100) throw new IllegalArgumentException("sztuki od 1 do 100");
    int sum = count * 20_000; // cena z naszej bazy, w groszach
    return count >= 3 ? sum * 90 / 100 : sum;
}

static final List<Integer> ORDERS = new CopyOnWriteArrayList<>();

` + get('QuoteServlet', 'response.getWriter().print(total(request));') + post('OrderServlet', `int total = total(request);
ORDERS.add(total);
response.setStatus(HttpServletResponse.SC_CREATED);
response.getWriter().print(total);`) + main(`try (Server server = new Server().add("/wycena", new QuoteServlet()).add("/zamowienie", new OrderServlet()).start()) {
    System.out.println("2 szt.: " + server.get("/wycena?sztuki=2") + ", 3 szt.: " + server.get("/wycena?sztuki=3")); // 40000, 54000
    System.out.println("zapisanych po wycenach: " + ORDERS.size()); // 0
    System.out.println("zamówienie: " + server.send("POST", "/zamowienie?sztuki=3&cena=1").body()); // 54000, a nie 1
    System.out.println("zapisane: " + ORDERS); // [54000]
}`) },
    27: { prompt: 'Z dziennika „sekunda klient metoda ścieżka” wykryj podejrzane podwójne zamówienia: ten sam klient i ten sam POST w ciągu 2 sekund.', hint: 'Mapa „klient + ścieżka” → czas ostatniego POST. GET-ów nie sprawdzaj.', solution: imp(LI, MAP, 'util.HashMap') + `record Entry(int second, String client, String method, String path) {
    static Entry parse(String line) {
        String[] p = line.split(" ");
        return new Entry(Integer.parseInt(p[0]), p[1], p[2], p[3]);
    }
}

` + main(`List<Entry> log = """
        10 ala GET /koszyk
        11 ala POST /zamow
        11 olek POST /zamow
        12 ala POST /zamow
        12 ala GET /koszyk
        12 ala GET /koszyk
        30 ala POST /zamow
        31 olek POST /komentarz
        """.lines().map(Entry::parse).toList();
Map<String, Integer> last = new HashMap<>();
for (Entry entry : log) {
    if (!entry.method().equals("POST")) continue; // powtórzony GET jest zwyczajny
    Integer previous = last.put(entry.client() + " " + entry.path(), entry.second());
    if (previous != null && entry.second() - previous <= 2) {
        System.out.println("podwójne: " + entry.client() + " " + entry.path() + " w sekundach " + previous + " i " + entry.second());
    }
}
// podwójne: ala /zamow w sekundach 11 i 12`, '') },
    28: { prompt: 'Napisz przekierowanie do logowania: GET /konto bez sesji prowadzi na /login?powrot=/konto, a po POST /login wracasz na /konto. Wypisz całą drogę.', hint: 'Adres powrotu przyjmij tylko, gdy zaczyna się od jednego ukośnika. Po POST użyj 303.', solution: imp(...S_IMP, 'net.CookieManager', 'net.URLEncoder', SC) + SERWER + get('AccountServlet', `if (request.getSession(false) == null) {
    response.sendRedirect(request.getContextPath() + "/login?powrot=" + URLEncoder.encode(request.getRequestURI(), StandardCharsets.UTF_8));
    return;
}
response.getWriter().print("konto: " + request.getSession(false).getAttribute("user"));`) + oba('LoginServlet', '', 'response.getWriter().print("formularz, powrot do " + request.getParameter("powrot"));', `String back = request.getParameter("powrot");
if (back == null || !back.startsWith("/") || back.startsWith("//") || back.contains("\\\\")) back = "/konto";
request.getSession().setAttribute("user", request.getParameter("user"));
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", back);`, 'IOException', '') + main(`try (Server server = new Server().add("/konto", new AccountServlet()).add("/login", new LoginServlet()).start()) {
    HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
    String base = "http://localhost:" + server.tomcat.getConnector().getLocalPort();
    HttpResponse<String> step = browser.send(HttpRequest.newBuilder(URI.create(base + "/konto")).build(), HttpResponse.BodyHandlers.ofString());
    String login = step.headers().firstValue("Location").orElseThrow();
    System.out.println("GET /konto: " + step.statusCode() + " " + login); // 302 /login?powrot=%2Fkonto
    step = browser.send(HttpRequest.newBuilder(URI.create(base + login)).build(), HttpResponse.BodyHandlers.ofString());
    System.out.println("GET /login: " + step.body()); // formularz, powrot do /konto
    step = browser.send(HttpRequest.newBuilder(URI.create(base + login + "&user=Ala")).POST(HttpRequest.BodyPublishers.noBody()).build(),
            HttpResponse.BodyHandlers.ofString());
    String back = step.headers().firstValue("Location").orElseThrow();
    System.out.println("POST /login: " + step.statusCode() + " " + back); // 303 /konto
    System.out.println(browser.send(HttpRequest.newBuilder(URI.create(base + back)).build(), HttpResponse.BodyHandlers.ofString()).body()); // konto: Ala
}
// Po prawdziwym logowaniu wywołaj też request.changeSessionId().`) },
    29: { prompt: 'Napisz isSafe(metoda) i isIdempotent(metoda), a z nich shouldRetry(metoda, kod, próba). Ponawiaj najwyżej 3 razy i tylko po 502, 503 i 504.', hint: 'Bezpieczne: GET, HEAD, OPTIONS, TRACE. Idempotentne: bezpieczne oraz PUT i DELETE.', solution: imp('util.Set') + `static boolean isSafe(String method) {
    return Set.of("GET", "HEAD", "OPTIONS", "TRACE").contains(method);
}

static boolean isIdempotent(String method) {
    return isSafe(method) || method.equals("PUT") || method.equals("DELETE");
}

static boolean shouldRetry(String method, int status, int attempt) {
    return attempt < 3 && isIdempotent(method) && Set.of(502, 503, 504).contains(status);
}

` + main(`for (String method : new String[]{"GET", "PUT", "DELETE", "POST", "PATCH"}) {
    System.out.println(method + ": bezpieczna " + isSafe(method) + ", idempotentna " + isIdempotent(method)
            + ", ponowić po 503: " + shouldRetry(method, 503, 1));
}
System.out.println("GET po 404: " + shouldRetry("GET", 404, 1)); // false, powtórka nic nie da
System.out.println("GET trzecia próba: " + shouldRetry("GET", 503, 3)); // false
// POST i PATCH można ponawiać dopiero z kluczem idempotencji.`, '') },
    30: { prompt: 'Połącz wszystko w koszyku: GET pokazuje, POST dodaje z tokenem CSRF, sprawdza produkt i ilość, odpowiada 303, a strona ma no-store. Przejdź scenariusz klienta i atakującego.', hint: 'Token i koszyk trzymaj w sesji. Kolejność w doPost(): token, dane, zapis, przekierowanie.', solution: imp(...S_IMP, MAP, 'util.TreeMap', 'util.UUID', 'net.CookieManager', 'jakarta.servlet.http.HttpSession') + SERWER + KL('CartServlet', `private static final Map<String, Integer> PRICES = Map.of("kalosze", 200, "trampki", 120);

` + metoda('doGet', `HttpSession session = request.getSession();
if (session.getAttribute("csrf") == null) session.setAttribute("csrf", UUID.randomUUID().toString()); // UUID.randomUUID() losuje bezpiecznie
response.setHeader("Cache-Control", "no-store");
Map<String, Integer> cart = cart(session);
int total = 0;
for (Map.Entry<String, Integer> item : cart.entrySet()) total += PRICES.get(item.getKey()) * item.getValue();
response.getWriter().print(cart + " razem " + total + " csrf=" + session.getAttribute("csrf"));`) + '\n\n' + metoda('doPost', `HttpSession session = request.getSession(false);
if (session == null || session.getAttribute("csrf") == null || !session.getAttribute("csrf").equals(request.getParameter("csrf"))) {
    response.sendError(HttpServletResponse.SC_FORBIDDEN);
    return;
}
String product = String.valueOf(request.getParameter("produkt")), count = String.valueOf(request.getParameter("ile"));
if (!PRICES.containsKey(product) || !count.matches("[1-9]")) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
Map<String, Integer> cart = new TreeMap<>(cart(session)); // kopia zamiast zmiany wspólnej mapy
cart.merge(product, Integer.parseInt(count), Integer::sum);
session.setAttribute("cart", cart);
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/koszyk");`) + `

@SuppressWarnings("unchecked")
private static Map<String, Integer> cart(HttpSession session) {
    Object cart = session.getAttribute("cart");
    return cart == null ? Map.of() : (Map<String, Integer>) cart;
}`) + main(`try (Server server = new Server().add("/koszyk", new CartServlet()).start()) {
    HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
    String address = "http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/koszyk";
    String page = browser.send(HttpRequest.newBuilder(URI.create(address)).build(), HttpResponse.BodyHandlers.ofString()).body();
    String token = page.substring(page.indexOf("csrf=") + 5);
    for (String query : new String[]{"produkt=kalosze&ile=2&csrf=" + token, "produkt=trampki&ile=1&csrf=" + token,
            "produkt=kalosze&ile=9", "produkt=rower&ile=1&csrf=" + token, "produkt=kalosze&ile=-1&csrf=" + token}) {
        HttpRequest post = HttpRequest.newBuilder(URI.create(address + "?" + query)).POST(HttpRequest.BodyPublishers.noBody()).build();
        System.out.println(query.split("&csrf")[0] + ": " + browser.send(post, HttpResponse.BodyHandlers.ofString()).statusCode());
    }
    page = browser.send(HttpRequest.newBuilder(URI.create(address)).build(), HttpResponse.BodyHandlers.ofString()).body();
    System.out.println(page.substring(0, page.indexOf(" csrf="))); // {kalosze=2, trampki=1} razem 520
}
// 303, 303, 403 (atak bez tokenu), 400, 400`) },
  },
  quiz: {
    1: Q('C', 'Co obiecuje metoda GET?', ['Że dane są zaszyfrowane', 'Że zawsze zwróci 200', 'Że tylko czyta i niczego nie zmienia', 'Że żądanie dotrze do serwera dokładnie raz'], 'Dlatego przeglądarki i roboty wysyłają GET bez pytania. Obietnicy dotrzymuje autor kodu.'),
    2: Q('A', 'Gdzie są dane formularza wysłanego przez GET?', ['W adresie, po znaku ?', 'W treści', 'W ciasteczku', 'W osobnym pliku dołączonym do żądania'], 'Dlatego widać je w historii i można wysłać komuś link.'),
    3: Q('B', 'Wysyłasz ten sam POST /zamow dwa razy. Co zwykle się stanie?', ['Serwer odrzuci drugi', 'Powstaną dwa zamówienia', 'Drugi zamieni się w GET', 'Przeglądarka połączy oba w jedno żądanie'], 'POST nie jest idempotentny: każde wysłanie może zmienić stan jeszcze raz.'),
    4: Q('A', 'Dane POST są w treści, a nie w adresie. Czy to je szyfruje?', ['Nie, szyfruje dopiero HTTPS', 'Tak', 'Tak, ale tylko hasła', 'Tak, jeśli serwlet użyje getParameter()'], 'Bez HTTPS każdy po drodze przeczyta i adres, i treść.'),
    5: Q('A', 'Czemu przeglądarka chętnie zapisuje kopie GET, a POST zwykle nie?', ['GET tylko czyta, więc kopia może zastąpić żądanie', 'POST jest za duży', 'GET jest nowszy', 'Bo odpowiedź na POST nigdy nie ma treści'], 'Pominięty POST oznaczałby niezłożone zamówienie.'),
    6: Q('C', 'Czy HTTP podaje największą długość adresu?', ['Tak, 255 znaków', 'Tak, 2 GB', 'Nie, ale serwery i przeglądarki mają swoje limity', 'Tak, dokładnie tyle samo co dla treści POST'], 'Tomcat domyślnie mieści pierwszą linię i nagłówki w 8 KB. Dłuższe odrzuca z kodem 400.'),
    7: Q('B', 'Formularz jest pod /kontakt i wysyła dane też na /kontakt. Czy to dobry pomysł?', ['Nie, trzeba dwóch adresów', 'Tak: GET pokazuje, POST zapisuje', 'Nie, drugi zastąpi pierwszy', 'Tak, ale wymaga to dwóch osobnych serwerów'], 'Jeden serwlet ma wtedy doGet() i doPost().'),
    8: Q('A', 'Jak getParameter() różni się dla GET i POST?', ['Wywołanie jest takie samo, zmienia się miejsce danych', 'Dla POST nie działa', 'Dla GET zwraca liczby', 'Dla POST trzeba podać numer pola formularza'], 'Dla POST potrzebny jest typ application/x-www-form-urlencoded.'),
    9: Q('C', 'Na czym polega Post/Redirect/Get?', ['Na dwóch POST-ach', 'Na zamianie POST w GET na serwerze', 'Po zapisie serwer odsyła na stronę wyniku', 'Na wysłaniu formularza i strony w jednej odpowiedzi'], 'Odświeżenie powtarza potem tylko bezpieczny GET.'),
    10: Q('A', 'Czemu ?login=ala&haslo=kot to zły pomysł, nawet z HTTPS?', ['Adres zostaje w historii i dziennikach', 'HTTPS nie obsługuje parametrów', 'Hasło jest za krótkie', 'GET zamienia wszystkie hasła na małe litery'], 'HTTPS chroni drogę, ale nie pliki dziennika na serwerze.'),
    11: Q('D', 'Robot wyszukiwarki otworzył link /usun?id=7 i produkt zniknął. Kto zawinił?', ['Robot', 'Wyszukiwarka', 'Administrator serwera', 'Autor strony, bo GET coś zmienia'], 'Linki są po to, by je otwierać. Usuwanie przenieś do POST lub DELETE.'),
    12: Q('D', 'Co jeszcze otwiera linki bez Twojego kliknięcia?', ['Nic', 'Tylko wirusy', 'Kompilator Javy', 'Skaner poczty, podgląd w komunikatorze, wtyczki'], 'Dlatego GET musi być nieszkodliwy także wtedy, gdy nikt go nie chciał.'),
    13: Q('D', 'Która operacja pasuje do GET?', ['Dodanie do koszyka', 'Wysłanie wiadomości', 'Zmiana hasła', 'Filtrowanie listy butów'], 'Tylko czyta, a link z filtrem można zapisać w zakładkach.'),
    14: Q('B', 'Która operacja wymaga POST?', ['Podgląd faktury', 'Wylogowanie', 'Sortowanie listy', 'Przejście na trzecią stronę wyników'], 'Wylogowanie zmienia stan. Przez GET zrobiłby to obrazek na obcej stronie.'),
    15: Q('A', 'Formularz HTML nie ma atrybutu method. Jak wyśle dane?', ['Przez GET', 'Przez POST', 'Wcale', 'Tak, jak zdecyduje serwer po otrzymaniu danych'], 'Zapomniane method="post" przy logowaniu wpisze hasło do adresu.'),
    16: Q('B', 'Po odświeżeniu przeglądarka pyta „Wysłać formularz ponownie?”. Co to mówi o stronie?', ['Jest w porządku', 'Po POST zabrakło przekierowania', 'Używa HTTPS', 'Serwer nie przyjął formularza za pierwszym razem'], 'Odpowiedz 303 z adresem wyniku, a pytanie zniknie.'),
    17: Q('B', 'Co odpowie serwer, gdy klient wyśle POST /a z polem q=buty?', ['q=buty', 'null', 'buty', 'Pusty tekst'], 'getQueryString() czyta tylko adres, a tu dane są w treści.', GK(metoda('doPost', 'response.getWriter().print(request.getQueryString());')), { z: ['POST /a q=buty'] }),
    18: Q('D', 'Klient wysyła q=buty przez POST /a. Co dostanie?', ['q=buty', 'null', '405', 'buty'], 'Kontener rozłożył formularz z treści na pola.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("q"));')), { z: ['POST /a q=buty'] }),
    19: Q('C', 'Klient wysyła GET /a z polem q=buty w treści. Co dostanie?', ['buty', 'q=buty', 'null', 'Kod 400'], 'Tomcat rozkłada formularz tylko dla POST. W GET dane daj do adresu.', G('response.getWriter().print(request.getParameter("q"));'), { z: ['GET /a q=buty'] }),
    20: Q('B', 'Klient wysyła q=buty przez POST z typem text/plain. Co dostanie?', ['buty', 'null', 'q=buty', 'Kod 415'], 'Bez typu formularza kontener nie wie, że to pola.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("q"));')), { z: ['POST /a q=buty'], h: ['Content-Type: text/plain'] }),
    21: Q('C', 'Klient wysyła: GET /a, GET /a, POST /a, GET /a. Co dostanie na końcu?', ['0', '3', '1', '4'], 'Stan zmienia tylko POST, więc liczba GET-ów nie ma znaczenia.', GK('private final AtomicInteger count = new AtomicInteger();\n\n' + metoda('doGet', 'response.getWriter().print(count);') + '\n\n' + metoda('doPost', 'count.incrementAndGet();', '')), { z: ['GET /a', 'GET /a', 'POST /a', 'GET /a'] }),
    22: Q('A', 'Klient wysyła trzy razy GET /a. Co dostanie po kolei?', ['1, 2, 3', '1, 1, 1', '0, 1, 2', '3, 3, 3'], 'Ten GET zmienia stan, więc każda odpowiedź jest inna. Dla koszyka lub zamówień to błąd.', G('response.getWriter().print(count.incrementAndGet());').replace('extends HttpServlet {\n', 'extends HttpServlet {\n    private final AtomicInteger count = new AtomicInteger();\n\n'), { z: ['GET /a', 'GET /a', 'GET /a'], co: 'ciala' }),
    23: Q('A', 'Klient wysyła POST /a. Co będzie w nagłówku Location?', ['/zamowienia/1', '/zamow', 'brak', '303'], 'Kod 303 i ten adres każą przeglądarce pobrać wynik przez GET.', GK('private final AtomicInteger ids = new AtomicInteger();\n\n' + metoda('doPost', 'int id = ids.incrementAndGet();\nresponse.setStatus(303);\nresponse.setHeader("Location", "/zamowienia/" + id);', '')), { z: ['POST /a'], co: 'naglowek:Location' }),
    24: Q('B', 'Klient wysyła dwa razy POST /a?klucz=k1. Co dostanie?', ['1, 2', '1, 1', '2, 2', '1, 409'], 'Drugi raz computeIfAbsent() znajduje gotowy wynik dla tego klucza.', GK('private final AtomicInteger ids = new AtomicInteger();\nprivate final Map<String, Integer> done = new ConcurrentHashMap<>();\n\n' + metoda('doPost', 'String key = request.getParameter("klucz");\nresponse.getWriter().print(done.computeIfAbsent(key, k -> ids.incrementAndGet()));')), { z: ['POST /a?klucz=k1', 'POST /a?klucz=k1'], co: 'ciala' }),
    25: Q('B', 'Jaki kod dostanie POST /a bez pola csrf?', ['200', '403', '404', '405'], 'null nie jest równy oczekiwanemu tokenowi, więc serwlet odmawia.', GK(metoda('doPost', 'if (!"t7".equals(request.getParameter("csrf"))) {\n    response.sendError(403);\n    return;\n}\nresponse.getWriter().print("przelew");')), { z: ['POST /a'], co: 'kod' }),
    26: Q('B', 'Klient wysyła HEAD /a, potem GET /a. Co pokaże licznik w odpowiedzi GET?', ['2', '1', '0', '3'], 'doGet() działa też dla HEAD, ale warunek liczy tylko prawdziwe GET.', G('if (request.getMethod().equals("GET")) views.incrementAndGet();\nresponse.getWriter().print(views);').replace('extends HttpServlet {\n', 'extends HttpServlet {\n    private final AtomicInteger views = new AtomicInteger();\n\n'), { z: ['HEAD /a', 'GET /a'] }),
    27: Q('A', 'Jaki kod dostanie GET /a?user=ala&haslo=kot?', ['405', '200', '401', '400'], 'Serwlet ma tylko doPost(), więc hasła w adresie nawet nie przyjmie.', GK(metoda('doPost', 'boolean ok = "kot".equals(request.getParameter("haslo"));\nresponse.setStatus(ok ? 200 : 401);', '')), { z: ['GET /a?user=ala&haslo=kot'], co: 'kod' }),
    28: Q('A', 'Klient wysyła POST /a?ilosc=3&cena=1. Co dostanie?', ['600', '3', '1', '201'], 'Cenę bierze serwer. Pole „cena” od klienta nie ma znaczenia.', GK('private static final int PRICE = 200;\n\n' + metoda('doPost', 'int count = Integer.parseInt(request.getParameter("ilosc"));\nresponse.getWriter().print(count * PRICE);')), { z: ['POST /a?ilosc=3&cena=1'] }),
    29: Q('B', 'Co znaczy, że metoda jest idempotentna?', ['Zawsze zwraca ten sam kod', 'Po wielu takich samych żądaniach stan jest jak po jednym', 'Nie ma treści', 'Można ją wysłać tylko jeden raz w ciągu sesji'], 'Drugi DELETE może zwrócić 404, a stan nadal jest ten sam: zasobu nie ma.'),
    30: Q('C', 'Które metody są idempotentne według HTTP?', ['Tylko GET', 'GET i POST', 'GET, PUT i DELETE', 'Wszystkie oprócz GET i HEAD'], 'POST tworzy za każdym razem coś nowego, a PATCH zależy od działania.'),
    31: Q('D', 'Czym „bezpieczna” różni się od „idempotentna”?', ['Niczym', 'Bezpieczna jest szyfrowana', 'Idempotentna działa szybciej', 'Bezpieczna nie zmienia nic, idempotentna może zmienić raz'], 'DELETE jest idempotentne, ale nie bezpieczne.'),
    32: Q('B', 'Połączenie zerwało się po wysłaniu POST /zaplac. Czy klient może go po prostu powtórzyć?', ['Tak', 'Nie, opłata mogła już się wykonać', 'Tak, ale po minucie', 'Nie, bo adres przestał już istnieć'], 'Sprawdź stan przez GET albo wyślij ponownie z tym samym kluczem idempotencji.'),
    33: Q('B', 'Kto powinien wymyślić klucz idempotencji?', ['Serwer po zapisie', 'Klient, przed pierwszą próbą', 'Baza danych', 'Przeglądarka, osobny dla każdej kolejnej próby'], 'Wszystkie ponowienia tej samej operacji niosą ten sam klucz.'),
    34: Q('D', 'Biblioteka klienta sama ponawia nieudane żądania. Dla których to bezpieczne?', ['Dla wszystkich', 'Tylko dla POST', 'Dla żadnych', 'Dla GET, HEAD, PUT i DELETE'], 'Sprawdź ustawienia: automatyczne ponowienie POST może zrobić drugie zamówienie.'),
    35: Q('A', 'Na czym polega atak CSRF?', ['Obca strona wysyła żądanie z przeglądarki ofiary', 'Ktoś zgaduje hasło', 'Ktoś podsłuchuje Wi-Fi', 'Serwer wysyła klientowi zbyt duży plik'], 'Przeglądarka może dołączyć ciasteczka ofiary, więc serwer myśli, że to ona.'),
    36: Q('C', 'Co najlepiej broni formularza przed CSRF?', ['Zmiana GET na POST', 'Długi adres', 'Losowy token z sesji', 'Ukrycie formularza przed niezalogowanymi'], 'Obca strona umie wysłać POST, ale nie przeczyta tokenu z Twojej strony.'),
    37: Q('D', 'Czemu samo użycie POST nie chroni przed CSRF?', ['POST jest jawny', 'POST nie ma ciasteczek', 'Bo CSRF dotyczy tylko GET', 'Obca strona może mieć formularz z method="post"'], 'Skrypt wyśle go zaraz po otwarciu strony. Potrzebny jest token lub SameSite.'),
    38: Q('D', 'Co robi ciasteczko z SameSite=Lax?', ['Szyfruje dane', 'Znika po minucie', 'Działa tylko w jednej karcie', 'Nie jedzie z POST wysłanym z obcej strony'], 'Pojedzie za to przy zwykłym kliknięciu linku, czyli GET. Kolejny powód, by GET nic nie zmieniał.'),
    39: Q('D', 'API używa tokenu w nagłówku Authorization, bez ciasteczek. Czy grozi mu zwykły CSRF?', ['Tak, tak samo', 'Tak, nawet bardziej', 'Zależy od koloru strony', 'Nie, przeglądarka sama tego nagłówka nie dołączy'], 'CSRF żyje z ciasteczek dołączanych automatycznie.'),
    40: Q('B', 'Czemu token CSRF musi być losowy?', ['Bo ładniej wygląda', 'Bo zgadnięty nie chroni', 'Bo HTTP tego wymaga', 'Bo serwer nie umie porównać zwykłych słów'], 'Użyj SecureRandom. Numer użytkownika albo czas łatwo odgadnąć.'),
    41: Q('A', 'Formularz ma 3 MB tekstu, a domyślny Tomcat dostał POST. Co da getParameter()?', ['null, bez wyjątku', 'Pierwsze 2 MB', 'Wyjątek', 'Cały tekst, bo POST nie ma ograniczeń'], 'Po przekroczeniu 2 MB pola przepadają po cichu. Zmień maxPostSize i sprawdzaj rozmiar.'),
    42: Q('A', 'Adres z parametrami ma 20 000 znaków. Co odpowie domyślny Tomcat?', ['400', '200', '413', '500, gdy zabraknie pamięci na adres'], 'Pierwsza linia i nagłówki mają limit 8192 bajtów. Serwlet się nie uruchomi.'),
    43: Q('A', 'Wyszukiwanie ma 40 filtrów i listę 2000 numerów. Co wybrać?', ['POST z kryteriami w treści', 'GET z bardzo długim adresem', '2000 osobnych żądań', 'Ciasteczko, bo wysyła się samo z żądaniem'], 'To wyjątek od reguły: tylko czyta, ale nie mieści się w adresie.'),
    44: Q('D', 'Jaką wadę ma wyszukiwanie przez POST?', ['Jest nielegalne', 'Nie działa w Javie', 'Zwraca mniej wyników', 'Wyniku nie zapiszesz jako linku'], 'Nie działa też zwykła pamięć podręczna. Przy małej liczbie filtrów zostań przy GET.'),
    45: Q('D', 'GET z treścią. Czemu nie polegać na niej?', ['Jest szyfrowana', 'Ma zawsze zero bajtów', 'Java jej nie wyśle', 'Pośrednicy i serwery mogą ją pominąć'], 'HTTP nie nadaje jej znaczenia. Dane do GET daj w adresie.'),
    46: Q('B', 'Czy licznik odsłon zwiększany w doGet() łamie zasady?', ['Tak, zawsze', 'Nie, użytkownik nic przez to nie traci', 'Tak, bo pole to int', 'Nie, ale tylko wtedy, gdy licznik jest ukryty'], 'Liczy się to, o co prosił klient. Dziennik dostępu też rośnie przy każdym GET.'),
    47: Q('D', 'Przeglądarka pobiera strony z wyprzedzeniem, zanim klikniesz. Co z linkiem GET /dodaj-do-koszyka?', ['Nic', 'Zapyta o zgodę', 'Zamieni go na POST', 'Produkt może sam wpaść do koszyka'], 'Pobieranie na zapas jest dozwolone, bo GET ma być nieszkodliwy.'),
    48: Q('A', 'Jak zrobić przycisk „Usuń”, który wysyła POST bez JavaScriptu?', ['Formularz z method="post" i przyciskiem', 'Link <a href>', 'Obrazek z adresem', 'Zwykły tekst z adresem URL do skopiowania'], 'Link zawsze wysyła GET. Formularz może mieć wygląd zwykłego przycisku.'),
    49: Q('C', 'Które metody wyśle zwykły formularz HTML?', ['Wszystkie', 'Tylko POST', 'GET i POST', 'POST, PUT, PATCH i DELETE, lecz bez GET'], 'method="delete" zadziała jak GET. Do innych metod potrzebny jest JavaScript.'),
    50: Q('D', 'Formularz ma method="delete". Co wyśle przeglądarka?', ['DELETE', 'POST', 'Nic', 'GET'], 'Nieznana wartość oznacza domyślny GET, czyli dane pojadą w adresie.'),
    51: Q('A', 'Wynik po POST pokazujesz od razu z kodem 200. Kiedy to jest w porządku?', ['Gdy formularz ma błędy i nic nie zapisano', 'Zawsze', 'Nigdy', 'Tylko wtedy, gdy użytkownik nie jest zalogowany'], 'Powtórzenie nieudanej próby nie szkodzi. Lepszy jest wtedy kod 400 z formularzem.'),
    52: Q('C', 'Komunikat „Zapisano” ma pokazać się raz po przekierowaniu. Gdzie go przechować?', ['W polu serwletu', 'W request', 'W sesji i usunąć po odczycie', 'W zmiennej static, wspólnej dla wszystkich'], 'Atrybut żądania zniknie przy przekierowaniu, a pole pokaże go obcym.'),
    53: Q('A', 'Skaner poczty otwiera link „Potwierdź konto”. Jak uniknąć przypadkowego potwierdzenia?', ['Link pokazuje przycisk, a potwierdza POST', 'Skrócić link', 'Wysłać dwa listy', 'Użyć GET z parametrem potwierdz=tak'], 'Skaner nie klika przycisków w formularzu, więc zostaje człowiek.'),
    54: Q('C', 'Czy GET może wymagać zalogowania?', ['Nie, GET jest publiczny', 'Tak, ale hasło musi być w adresie', 'Tak, sprawdzasz sesję lub nagłówek', 'Nie, bo robot nie umie się zalogować'], '„Bezpieczna metoda” znaczy tylko, że nic nie zmienia. O dostępie decydujesz osobno.'),
    55: Q('C', 'Odpowiedź GET zawiera dane konta. Co dodać?', ['Kod 201', 'Nagłówek Location', 'Cache-Control: no-store', 'Drugi serwlet, który usunie dane po wysłaniu'], 'GET łatwo trafia do kopii w przeglądarce i u pośredników.'),
    56: Q('B', 'Co trafia do nagłówka Referer po kliknięciu linku na stronie?', ['Hasło użytkownika', 'Adres strony, z której przyszedłeś, w całości lub sama domena', 'Treść formularza', 'Zawsze tylko adres IP komputera klienta'], 'Token w adresie może więc wyciec. Pomaga Referrer-Policy: no-referrer.'),
    57: Q('B', 'Co wypisze:', ['q=żółte buty', 'q=%C5%BC%C3%B3%C5%82te+buty', 'q=zolte buty', 'q=żółte+buty'], 'Polskie litery stają się bajtami UTF-8 zapisanymi po %, a spacja plusem.', 'import java.net.URLEncoder;\nimport java.nio.charset.StandardCharsets;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("q=" + URLEncoder.encode("żółte buty", StandardCharsets.UTF_8));\n    }\n}'),
    58: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'POST nie należy do zbioru metod, które można spokojnie powtarzać.', PR('Set<String> repeatable = Set.of("GET", "HEAD", "PUT", "DELETE");\nSystem.out.println(repeatable.contains("POST"));')),
    59: Q('A', 'Co wypisze:', ['1 1', '1 2', '2 2', '2 1'], 'Drugie wywołanie z tym samym kluczem oddaje zapamiętany wynik i nie zwiększa licznika.', PR('int[] counter = {0};\nMap<String, Integer> done = new HashMap<>();\nint first = done.computeIfAbsent("k1", k -> ++counter[0]);\nint second = done.computeIfAbsent("k1", k -> ++counter[0]);\nSystem.out.println(first + " " + second);')),
    60: Q('B', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'remove() zwraca true tylko pierwszemu. Drugie użycie numeru formularza jest odrzucone.', PR('Set<String> issued = new HashSet<>(Set.of("f1"));\nSystem.out.println(issued.remove("f1") + " " + issued.remove("f1"));')),
    61: Q('D', 'Co wypisze:', ['[]', '[a]', '[a, b, b]', '[a, b]'], 'Zbiór przyjmuje „b” tylko raz, więc powtórzenie nic nie zmienia. To idempotencja.', PR('Set<String> cart = new TreeSet<>(Set.of("a"));\ncart.add("b");\ncart.add("b");\nSystem.out.println(cart);')),
    62: Q('D', 'Co wypisze:', ['[a, b]', '[a]', '[b, b]', '[a, b, b]'], 'Lista dokłada za każdym razem, tak jak POST tworzący nowe zamówienie.', PR('List<String> orders = new ArrayList<>(List.of("a"));\norders.add("b");\norders.add("b");\nSystem.out.println(orders);')),
    63: Q('C', 'Co wypisze:', ['true', 'null', 'false', 'wyjątek'], 'Adres zaczyna się podobnie, ale to inna domena. Porównuj cały Origin.', PR('Set<String> allowed = Set.of("https://sklep.example");\nSystem.out.println(allowed.contains("https://sklep.example.zly.pl"));')),
    64: Q('D', 'Co wypisze:', ['false', 'null', 'wyjątek', 'true'], 'startsWith() daje się oszukać domeną, która tylko zaczyna się tak samo.', PR('String origin = "https://sklep.example.zly.pl";\nSystem.out.println(origin.startsWith("https://sklep.example"));')),
    65: Q('C', 'Logowanie przez POST zwraca „nie ma takiego konta”. Co jest źle?', ['Kod powinien być 200', 'Nic', 'Zdradza, które konta istnieją', 'Powinno się użyć GET, bo to tylko sprawdzenie'], 'Daj jeden komunikat: „zły login lub hasło”.'),
    66: Q('A', 'Czemu logowanie to POST, choć niczego nie dodaje?', ['Zmienia stan sesji i niesie hasło', 'Bo GET nie działa z kontami', 'Bo jest szybsze', 'Bo hasło w POST jest szyfrowane przez Javę'], 'Hasło nie trafi do adresu, a stara strona logowania nie powtórzy się przez link.'),
    67: Q('C', 'Czy POST trafia do dziennika dostępu?', ['Nie, wcale', 'Tak, z całą treścią', 'Tak, ale sam adres i kod', 'Tak, jednak dopiero po zatrzymaniu serwera'], 'Treści tam nie ma, chyba że ktoś sam ją zapisuje w aplikacji.'),
    68: Q('D', 'Który adres jest najlepszy dla listy butów z filtrem?', ['POST /buty', 'GET /pokazButyCzerwone', 'GET /buty z treścią', 'GET /buty?kolor=red'], 'Jeden adres listy i parametry, które można dowolnie łączyć.'),
    69: Q('C', 'Co lepiej opisuje zasób niż GET /usunZamowienie?id=7?', ['POST /get', 'GET /delete/7', 'DELETE /zamowienia/7', 'GET /zamowienia/7?usun=tak&napewno=tak'], 'Czasownik jest w metodzie, a w adresie zostaje rzecz.'),
    70: Q('C', 'Klient otwiera adres POST-owy z zakładki. Co zobaczy, gdy serwlet ma tylko doPost()?', ['Stronę wyniku', '404', '405', 'Pytanie, czy wysłać poprzednie dane jeszcze raz'], 'Zakładka wysyła GET. Po to jest przekierowanie na adres, który można otworzyć.'),
    71: Q('C', 'Kasa dostała ten sam webhook o płatności dwa razy. Co powinna zrobić?', ['Zaksięgować dwa razy', 'Zwrócić 500', 'Rozpoznać numer zdarzenia i drugi pominąć', 'Wyłączyć się do czasu wyjaśnienia sprawy'], 'Nadawcy ponawiają wysyłkę, gdy nie dostaną szybkiej odpowiedzi. Oba razy odpowiedz 200.'),
    72: Q('D', 'Przycisk „Zapłać” wyłączasz w JavaScripcie po kliknięciu. Czy to wystarczy?', ['Tak', 'Tak, w nowych przeglądarkach', 'Tak, bo klient nie ma innego przycisku', 'Nie, serwer też musi rozpoznać powtórkę'], 'Sieć może powtórzyć żądanie, a skrypt może się nie wczytać.'),
    73: Q('B', 'Test sprawdza, że GET niczego nie zmienia. Jak to zrobić?', ['Porównać kody', 'Porównać stan danych przed i po', 'Zmierzyć czas', 'Sprawdzić, czy adres ma mniej niż 100 znaków'], 'Wywołaj każdy GET dwa razy i porównaj zawartość bazy lub mapy.'),
    74: Q('C', 'Pośrednik oddał klientowi starą listę butów. Która metoda na to pozwala?', ['POST', 'DELETE', 'GET z max-age', 'PUT z tą samą nazwą pliku na serwerze'], 'Dla danych, które muszą być świeże, ustaw no-cache.'),
    75: Q('A', 'Do czego przydaje się HEAD przed GET?', ['Do sprawdzenia rozmiaru i daty bez pobierania', 'Do logowania', 'Do usuwania', 'Do wysłania pierwszej połowy dużego pliku'], 'HttpServlet obsługuje HEAD sam, na podstawie doGet().'),
    76: Q('D', 'GET /kurs-waluty zwraca co chwilę inną wartość. Czy łamie idempotencję?', ['Tak', 'Tak, bo odpowiedzi są różne', 'Tak, musi mieć POST', 'Nie, liczy się stan zmieniany przez żądanie'], 'Kurs zmienia się sam. Twoje żądanie go nie rusza.'),
    77: Q('B', 'Czy GET może tworzyć wpis w dzienniku i statystykach?', ['Nie, nigdy', 'Tak, to skutek, o który klient nie prosił', 'Tak, jeśli serwer jest szybki', 'Nie, chyba że dziennik jest pusty'], 'Zakaz dotyczy zmian ważnych dla użytkownika, np. koszyka czy konta.'),
    78: Q('C', 'Chcesz pozwolić klientowi odświeżać stronę płatności. Co jest kluczowe?', ['Zakaz odświeżania', 'Dłuższy limit czasu', 'Strona wyniku dostępna przez GET', 'Ostrzeżenie dużą czerwoną czcionką na stronie'], 'POST tworzy płatność, a GET /platnosci/7 pokazuje jej stan tyle razy, ile trzeba.'),
    79: Q('D', 'Która para metod i kodów pasuje do utworzenia i pobrania komentarza w API?', ['GET 200 i POST 200', 'POST 404 i GET 201', 'PUT 500 i GET 304', 'POST 201 i GET 200'], 'Po 201 klient zna adres nowego komentarza z nagłówka Location.'),
    80: Q('C', 'Ktoś w firmie mówi: „POST jest bezpieczniejszy, więc używajmy go wszędzie”. Co odpowiesz?', ['Racja', 'POST jest zabroniony', 'Stracimy linki, kopie i ponawianie', 'Racja, ale tylko dla stron z obrazkami'], 'Bezpieczeństwo daje HTTPS i sprawdzanie uprawnień, a nie sama metoda.'),
    81: Q('C', 'Czemu nie wysyłać tokenu sesji w adresie?', ['Jest za długi', 'Token działa tylko w POST', 'Wysłany link odda komuś Twoją sesję', 'Serwer nie umie odczytać tokenu z adresu'], 'Trzymaj go w ciasteczku z HttpOnly i Secure.'),
    82: Q('A', 'curl "http://localhost:8080/szukaj?q=buty". Jaką metodę wyśle?', ['GET', 'POST', 'HEAD', 'OPTIONS, bo adres ma znak zapytania'], 'Opcja --data zmieniłaby metodę na POST, a -I na HEAD.'),
    83: Q('D', 'W konsoli wpisujesz adres z & bez cudzysłowów. Czemu serwer dostaje tylko pierwszy parametr?', ['curl ma błąd', 'Serwer ucina adres', 'GET przyjmuje jeden parametr', 'Konsola traktuje & jako koniec polecenia'], 'Weź cały adres w cudzysłów, a znak & trafi do serwera razem z resztą.'),
    84: Q('A', 'Jak wysłać formularz z HttpClient, by zadziałało getParameter()?', ['Ustawić Content-Type formularza i zakodować pola', 'Wysłać JSON', 'Dodać pola do nazwy klasy', 'Samo ofString("q=buty") bez żadnych nagłówków'], 'Bez nagłówka kontener nie wie, że treść to pola formularza.'),
    85: Q('B', 'Który opis pasuje do GET /raport?od=2026-01-01, który liczy raport 3 minuty?', ['Zły, bo GET musi być szybki', 'Dobra metoda, ale lepiej liczyć w tle', 'Musi być DELETE', 'Zły, bo GET nie może mieć daty w adresie'], 'Niecierpliwy klient odświeży stronę i zamówi obliczenia drugi raz. Pomoże 202 i kopia wyniku.'),
    86: Q('C', 'Sklep zapisuje w sesji „ostatnio oglądane” przy GET /buty/7. Czy to błąd?', ['Tak, zawsze', 'Tak, bo sesja jest tylko dla POST', 'Nie, to dodatek bez szkody dla klienta', 'Nie, ponieważ sesja nie jest stanem serwera'], 'Klient prosił o buty, a lista to drobny dodatek. Co innego dodanie do koszyka.'),
    87: Q('C', 'Hasło zmieniasz przez POST. Co powinno wrócić w odpowiedzi?', ['Nowe hasło', 'Stare i nowe hasło', 'Przekierowanie lub samo potwierdzenie', 'Hasło zapisane gwiazdkami tej samej długości'], 'Nawet liczba gwiazdek zdradza długość hasła.'),
    88: Q('D', 'Dwa formularze otwarto w dwóch kartach. Token CSRF jest jeden na sesję. Co się stanie?', ['Pierwszy przestanie działać', 'Oba przestaną działać', 'Sesja się skasuje', 'Oba będą działać'], 'Token jednorazowy zepsułby pierwszą kartę. Jeden na sesję jest wygodny i zwykle wystarcza.'),
    89: Q('B', 'Czym różni się token CSRF od jednorazowego numeru formularza?', ['Niczym', 'Pierwszy chroni przed obcą stroną, drugi przed powtórką', 'Drugi szyfruje dane', 'Pierwszy działa w GET, a drugi wyłącznie w PUT'], 'W ważnych operacjach, np. płatności, przydają się oba.'),
    90: Q('A', 'Serwis zewnętrzny wysyła webhook. Czy ma mieć token CSRF?', ['Nie, sprawdza się jego podpis', 'Tak, taki sam jak formularz', 'Tak, w adresie', 'Nie, webhooki nie potrzebują żadnej ochrony'], 'Nie działa w przeglądarce i nie zna sesji. W Spring Security wyłącza się dla niego CSRF na danym adresie.'),
    91: Q('B', 'Spring Security odrzuca Twój POST kodem 403, a GET działa. Pierwszy podejrzany?', ['Baza danych', 'Brak tokenu CSRF', 'Zła wersja HTML', 'Za krótka nazwa kontrolera w aplikacji'], 'Domyślna ochrona obejmuje POST, PUT, PATCH i DELETE.'),
    92: Q('B', 'Kiedy można wyłączyć ochronę CSRF?', ['Gdy przeszkadza w testach', 'Gdy API nie używa ciasteczek do logowania', 'Zawsze przy HTTPS', 'Gdy aplikacja ma mniej niż stu użytkowników'], 'Bez ciasteczek przeglądarka niczego nie dołączy za ofiarę.'),
    93: Q('B', 'Rekrutacja: „GET a POST w jednym zdaniu”.', ['GET jest krótszy', 'GET czyta i można go powtarzać, POST zmienia', 'POST jest szyfrowany', 'GET służy do stron, a POST wyłącznie do plików'], 'Dopiero potem wspomnij o adresie, treści i pamięci podręcznej.'),
    94: Q('A', 'Rekrutacja: „jak uczynić POST bezpiecznym do powtórzenia?”', ['Dodać klucz idempotencji', 'Zmienić go na GET', 'Dodać HTTPS', 'Zwiększyć limit czasu do kilku minut'], 'Serwer zapamiętuje klucz razem z wynikiem i oddaje go przy powtórce.'),
    95: Q('D', 'Rekrutacja: „czy DELETE jest bezpieczne?”', ['Tak', 'Tak, bo usuwa raz', 'Zależy od przeglądarki', 'Nie, jest tylko idempotentne'], 'Bezpieczne znaczy „niczego nie zmienia”, a DELETE usuwa.'),
    96: Q('A', 'Rekrutacja: „jak działa CSRF i obrona?”', ['Obca strona korzysta z ciasteczek ofiary; broni token i SameSite', 'Ktoś zgaduje hasło; broni POST', 'Serwer jest przeciążony; broni cache', 'Baza przyjmuje obcy SQL; broni PreparedStatement'], 'Ostatnia odpowiedź opisuje SQL injection, czyli inny atak.'),
    97: Q('C', 'Rekrutacja: „po co Post/Redirect/Get?”', ['Żeby ukryć adres', 'Żeby było szybciej', 'Żeby odświeżenie nie powtórzyło zapisu', 'Żeby przeglądarka nie zapisała ciasteczka'], 'Dodatkowa korzyść: wynik ma własny adres, który można zapisać.'),
    98: Q('D', 'Rekrutacja: „czy GET może mieć treść?”', ['Tak, i zawsze działa', 'Nie, Java rzuci wyjątek', 'Tak, to zalecany sposób', 'Technicznie tak, ale nie wolno na niej polegać'], 'Pośrednicy mogą ją pominąć, a getParameter() jej nie odczyta.'),
    99: Q('C', 'Które zdanie jest fałszywe?', ['Link wysyła GET', 'POST może mieć token', 'POST szyfruje dane', 'GET można zapisać w zakładkach'], 'Szyfruje HTTPS, niezależnie od metody.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['POST zawsze i wszędzie', 'GET do wszystkiego, bo prościej', 'Metoda nie ma znaczenia', 'Zapytaj: co się stanie, gdy wyślę to drugi raz?'], 'Jeśli „nic”, wybierz GET. Jeśli „drugie zamówienie”, wybierz POST i dodaj ochronę.'),
  },
  grafiki: [
    { plik: 'q-robot', pytania: [11, 12, 47], svg: ['przeplyw', { title: 'Noc w sklepie z linkami „Usuń”',
      alt: 'Robot pobiera listę produktów, otwiera link usuń 1, usuń 2, usuń 3, a rano lista jest pusta.',
      steps: [{ code: 'GET /produkty', lines: ['robot czyta', 'listę'], tone: 'net' }, { code: 'GET /usun?id=1', lines: ['„kolejny', 'link”'], tone: 'vio' }, { code: 'GET /usun?id=2', lines: ['„i następny', 'link”'], tone: 'vio' }, { code: 'rano', lines: ['lista', 'jest pusta'], tone: 'no' }], note: 'Z POST robot zobaczyłby tylko formularz z pytaniem.' }] },
    { plik: 'q-csrf', pytania: [35, 36, 37, 96], svg: ['osCzasu', { title: 'Atak CSRF na przelew',
      alt: 'Ala loguje się w banku i dostaje ciasteczko. Otwiera obcą stronę, która wysyła POST do banku z ciasteczkiem Ali. Bez tokenu bank wykonuje przelew, z tokenem odpowiada 403.',
      actors: ['Ala', 'obca strona', 'bank'], steps: [{ who: 0, text: 'loguje się', tone: 'net' }, { who: 2, text: 'ciasteczko', tone: 'host' }, { who: 0, text: 'otwiera', tone: 'net' }, { who: 1, text: 'POST+cookie', tone: 'no' }, { who: 2, text: 'token? 403', tone: 'ok' }], note: 'Obca strona nie zna tokenu, bo nie może przeczytać Twojej.' }] },
    { plik: 'q-powtorka', pytania: [29, 30, 31, 3], svg: ['warstwy', { title: 'Wysłane trzy razy zamiast raz',
      alt: 'GET /buty nic nie zmienia. PUT /buty/7 z ceną 200 daje cenę 200. DELETE /buty/7 usuwa raz. POST /zamowienia tworzy trzy zamówienia.',
      rows: [{ name: 'GET /buty', desc: 'nic się nie zmienia', tag: 'bezpieczna', tone: 'ok' }, { name: 'PUT /buty/7', desc: 'cena 200, 200, 200: wciąż 200', tag: 'idempotentna', tone: 'net' }, { name: 'DELETE /buty/7', desc: 'butów nie ma, dalej ich nie ma', tag: 'idempotentna', tone: 'net' }, { name: 'POST /zamowienia', desc: 'nr 1, nr 2, nr 3', tag: 'trzy razy', tone: 'no' }], note: 'Dla POST dodaj klucz idempotencji.' }] },
    { plik: 'q-limity', pytania: [6, 41, 42], svg: ['warstwy', { title: 'Za dużo danych w domyślnym Tomcacie',
      alt: 'Adres i nagłówki do 8 KB: działa. Dłuższy adres: 400. Formularz do 2 MB: działa. Większy: getParameter zwraca null bez wyjątku.',
      rows: [{ name: 'adres do 8 KB', desc: 'razem z nagłówkami', tag: 'działa', tone: 'ok' }, { name: 'dłuższy adres', desc: 'serwlet się nie uruchomi', tag: '400', tone: 'vio' }, { name: 'formularz do 2 MB', desc: 'maxPostSize', tag: 'działa', tone: 'ok' }, { name: 'większy formularz', desc: 'getParameter() bez wyjątku', tag: 'null', tone: 'no' }], note: 'Najgroźniejszy jest ostatni, bo nikt nie zobaczy błędu.' }] },
    { plik: 'q-klucz', pytania: [24, 32, 33, 94], svg: ['przeplyw', { title: 'Ta sama opłata, dwie próby',
      alt: 'POST z kluczem k1 wykonuje opłatę, odpowiedź ginie, klient powtarza z k1, serwer zna k1 i oddaje stary wynik bez drugiej opłaty.',
      steps: [{ code: 'POST k1', lines: ['serwer', 'pobiera 200 zł'], tone: 'net' }, { code: 'awaria sieci', lines: ['odpowiedź', 'ginie'], tone: 'no' }, { code: 'POST k1', lines: ['druga próba,', 'ten sam klucz'], tone: 'vio' }, { code: 'wynik 1', lines: ['„już zrobione”,', 'bez opłaty'], tone: 'ok' }], note: 'Nowy zakup dostaje nowy klucz.' }] },
  ],
};
