// 07/14 filtry: lancuch, kolejnosc, ochrona, bledy, opakowania, forward i strony bledow
const { FILTR, FILTR_IMP, FM, FL, BROWSER, imp, main, G, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, AI, wciecie } = require('./_07_wspolne.cjs');
const SET = 'util.Set', CHM = 'util.concurrent.ConcurrentHashMap', HS = 'jakarta.servlet.http.HttpSession', CM = 'net.CookieManager', SCS = 'nio.charset.StandardCharsets';
const REQW = 'jakarta.servlet.http.HttpServletRequestWrapper', RESW = 'jakarta.servlet.http.HttpServletResponseWrapper', SOS = 'jakarta.servlet.ServletOutputStream', WL = 'jakarta.servlet.WriteListener';
const get = (n, b, r) => KL(n, metoda('doGet', b, r));
const F_ALL = [...S_IMP, ...FILTR_IMP];
const OK = get('PageServlet', 'response.getWriter().print("strona");');
// pytania z filtrami: klasa filtra z @WebFilter, a sprawdzarka rejestruje je w podanej kolejnosci
const NAZWY = ['FirstFilter', 'SecondFilter', 'ThirdFilter'];
const KF = (filtry, serwlet) => filtry.map((f, i) => `@WebFilter("${f.w || '/*'}")\nclass ${NAZWY[i]} extends HttpFilter {\n${wciecie((f.p ? f.p + '\n\n' : '') + FM(f.b), 4)}\n}`).join('\n\n') + '\n\n' + G(serwlet);
const QF = (l, q, opts, w, filtry, serwlet, sp = {}) => Q(l, q, opts, w, KF(filtry, serwlet), { z: ['GET /a'], ...sp, map: { '/a': 'PageServlet' },
  przed: filtry.map((f, i) => `var d${i} = new org.apache.tomcat.util.descriptor.web.FilterDef(); d${i}.setFilterName("f${i}"); d${i}.setFilter(new ${NAZWY[i]}()); context.addFilterDef(d${i}); var m${i} = new org.apache.tomcat.util.descriptor.web.FilterMap(); m${i}.setFilterName("f${i}"); m${i}.addURLPattern("${f.w || '/*'}"); context.addFilterMap(m${i});`).join('\n') + (sp.przed || '') });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sklep ma 40 serwletów. Każda strona konta ma sprawdzać logowanie. Czy trzeba wkleić to samo 40 razy? I co, jeśli ktoś o jednej zapomni? Lepiej postawić jedną bramkę przed wszystkimi. Ta bramka to filtr. Nauczysz się ustawiać je w dobrej kolejności i nie zgubić żądania po drodze.' },
    { naglowek: 'Czym jest filtr', nowyNaglowek: 'Bramka przed serwletem', tekst: 'Filtr widzi żądanie, zanim dotrze do serwletu, i odpowiedź, gdy serwlet skończy. Może przepuścić, zatrzymać albo coś dodać. Przepuszczenie to jedno wywołanie: `chain.doFilter(request, response)`. Bez niego serwlet w ogóle nie ruszy.' },
    { naglowek: 'Filtry jako punkty kontroli na lotnisku', nowyNaglowek: 'Kontrola na lotnisku', tekst: 'Najpierw sprawdzają bilet, potem bagaż, a dopiero potem wsiadasz. Kolejność ma sens. Kto nie ma biletu, nie idzie dalej i nikt nie prześwietla jego torby. W drodze powrotnej mijasz te same punkty od końca. Pilot nie musi już pytać o bilet.' },
    { naglowek: 'Łańcuch filtrów — przepływ żądania i odpowiedzi', nowyNaglowek: 'Tam i z powrotem', tekst: 'Filtry otaczają serwlet jak warstwy cebuli:', kod: '', grafika: { plik: 'co', svg: ['osCzasu', { title: 'Jedno żądanie i dwa filtry',
      alt: 'Filtr A przed, filtr B przed, serwlet, filtr B po, filtr A po. Kod po doFilter działa w odwrotnej kolejności.',
      actors: ['filtr A', 'filtr B', 'serwlet'], steps: [{ who: 0, text: 'przed', tone: 'net' }, { who: 1, text: 'przed', tone: 'vio' }, { who: 2, text: 'strona', tone: 'ok' }, { who: 1, text: 'po', tone: 'vio' }, { who: 0, text: 'po', tone: 'net' }], note: 'Kto pierwszy wchodzi, ten ostatni wychodzi.' }] } },
    { naglowek: 'Interfejs Filter — trzy metody', nowyNaglowek: 'Praktyka: wymagaj logowania', tekst: 'Rozszerz `HttpFilter`, wtedy nie musisz rzutować typów:', kod: `class LoginFilter extends HttpFilter {
    @Override
    protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.sendRedirect(request.getContextPath() + "/login");
            return;                                   // serwlet się nie uruchomi
        }
        chain.doFilter(request, response);            // dalej: następny filtr albo serwlet
    }
}` },
    { naglowek: 'Rejestracja filtru bez web.xml — FilterDef + FilterMap', nowyNaglowek: 'Praktyka: rejestracja', tekst: 'Najpierw definicja, potem mapowanie. Kolejność mapowań to kolejność filtrów:', kod: `FilterDef definition = new FilterDef();
definition.setFilterName("logowanie");
definition.setFilter(new LoginFilter());
context.addFilterDef(definition);

FilterMap map = new FilterMap();
map.setFilterName("logowanie");
map.addURLPattern("/konto/*");                        // także samo /konto
context.addFilterMap(map);

// w zwykłej aplikacji wystarczy adnotacja, ale nie ustawia ona kolejności
@WebFilter("/konto/*")
class LoginFilter extends HttpFilter { }` },
    { naglowek: 'Jak napisać poprawny filtr', nowyNaglowek: 'Trzy rzeczy, które może zrobić filtr', tekst: 'Zdecyduj, którą z nich robisz:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Przepuść, zatrzymaj, dodaj',
      alt: 'Zatrzymaj: ustaw kod 401 i return bez doFilter. Dodaj przed: nagłówek lub atrybut, potem doFilter. Dodaj po: pomiar czasu w finally. Nagłówek po doFilter może być za późno.',
      rows: [{ name: 'zatrzymaj', desc: 'ustaw 401 i return, bez doFilter()', tag: 'serwlet stoi', tone: 'no' }, { name: 'dodaj przed', desc: 'nagłówek lub atrybut, potem doFilter()', tag: 'zawsze działa', tone: 'ok' }, { name: 'dodaj po', desc: 'pomiar czasu, najlepiej w finally', tag: 'po stronie', tone: 'net' }, { name: 'nagłówek po', desc: 'odpowiedź mogła już wyjść', tag: 'ryzyko', tone: 'vio' }], note: 'Po zatrzymaniu zawsze ustaw kod. Inaczej klient dostanie puste 200.' }] } },
    { naglowek: 'Różnica względem serwletu', nowyNaglowek: 'Filtr a serwlet', tekst: 'Do adresu pasuje jeden serwlet, ale wiele filtrów. Serwlet tworzy stronę. Filtr robi to, co wspólne: logowanie, nagłówki, limity. Filtry dopasowane po adresie działają zawsze przed filtrami dopasowanymi po nazwie serwletu.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring Security to jeden filtr, a w nim kilkanaście kolejnych.\n- Spring: `OncePerRequestFilter` i `CharacterEncodingFilter`.\n- Tomcat: `CorsFilter`, `HttpHeaderSecurityFilter`, `RemoteIpFilter`.\n- Dziennik z numerem żądania, kompresja, limity ruchu.' },
    { naglowek: 'Pułapka: zapomniane chain.doFilter()', nowyNaglowek: 'Pułapki', tekst: '- Brak `chain.doFilter()`: pusta strona z kodem 200.\n- Brak `return` po odmowie: serwlet i tak wykona przelew.\n- Dwa wywołania `chain.doFilter()`: przelew wykona się dwa razy.\n- Filtr przeczytał treść żądania, a serwlet dostał pustą.\n- Pole z danymi klienta: filtr jest jeden dla wszystkich wątków.\n- Domyślnie filtr nie działa przy `forward()` ani na stronach błędów.\n- Wyjątek w `init()` filtra zatrzymuje całą aplikację.' },
    { naglowek: 'Filtr bez wywołania chain.doFilter()', nowyNaglowek: 'Źle: odmowa bez zatrzymania', tekst: 'Klient zobaczy 401, ale przelew i tak się wykona:', kod: `class KeyFilter extends HttpFilter {
    private String user;                                          // wspólne dla wszystkich klientów!

    @Override
    protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        user = request.getHeader("X-User");                       // nagłówek wpisze każdy
        if (request.getHeader("X-Api-Key") == null) {
            response.setStatus(401);                              // brak return
        }
        chain.doFilter(request, response);
        response.setHeader("X-Content-Type-Options", "nosniff");  // długa strona już wyszła
    }
}` },
    { naglowek: 'Naprawa: chain.doFilter() zawsze wywołane', nowyNaglowek: 'Dobrze: odmów i wyjdź', tekst: 'Nagłówki przed, sprzątanie w `finally`, dane klienta w żądaniu:', kod: `class KeyFilter extends HttpFilter {
    @Override
    protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        response.setHeader("X-Content-Type-Options", "nosniff");
        Optional<String> client = keys.owner(request.getHeader("X-Api-Key"));
        if (client.isEmpty()) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }
        request.setAttribute("klient", client.get());             // osobne dla każdego żądania
        long start = System.nanoTime();
        try {
            chain.doFilter(request, response);
        } finally {                                               // także po wyjątku
            log.info("{} {} ms", response.getStatus(), (System.nanoTime() - start) / 1_000_000);
        }
    }
}` },
    { naglowek: 'Katalog: Filter, FilterChain, FilterDef/FilterMap (embedded Tomcat)', nowyNaglowek: 'Ściąga', tekst: 'Metody, wzorce i zapis w `web.xml`:', kod: `init(FilterConfig config)             // raz, przy starcie
doFilter(request, response, chain)    // każde żądanie, wiele wątków
destroy()                             // raz, przy zatrzymaniu
chain.doFilter(request, response)     // przepuść dalej
getInitParameter("limit")             // w HttpFilter

/*          wszystkie adresy, które obsługuje jakiś serwlet
/konto/*    /konto, /konto/dane, ale nie /kontowy
*.png       rozszerzenie
/login      dokładnie ten adres

new HttpServletRequestWrapper(request)     // podmień to, co czyta serwlet
new HttpServletResponseWrapper(response)   // przechwyć to, co pisze

<filter>
  <filter-name>logowanie</filter-name>
  <filter-class>sklep.LoginFilter</filter-class>
</filter>
<filter-mapping>
  <filter-name>logowanie</filter-name>
  <url-pattern>/konto/*</url-pattern>
  <dispatcher>REQUEST</dispatcher>    <!-- także FORWARD, INCLUDE, ERROR, ASYNC -->
</filter-mapping>` },
    { naglowek: 'Kiedy używać filtrów', nowyNaglowek: 'Co dać do filtra?', tekst: '- Tak: logowanie, nagłówki bezpieczeństwa, numer żądania, limity, kodowanie.\n- Nie: liczenie ceny, zapis zamówienia. To praca serwletu i usług.\n- „Czy to zamówienie należy do Ali?” sprawdza usługa, bo filtr nie zna zamówienia.\n- Jedna sprawa, jeden filtr. Kolejność zapisz w jednym miejscu.' },
    { naglowek: 'Podsumowanie', tekst: 'Filtr stoi przed serwletem i widzi drogę w obie strony. Przepuszcza przez `chain.doFilter()`, a gdy odmawia, ustawia kod i kończy przez `return`. Kolejność filtrów to kolejność decyzji: najpierw tanie i ważne, potem reszta.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zarejestruj filtry A i B oraz serwlet. Zapisz „przed” i „po” każdego i sprawdź kolejność. Potem zamień rejestrację miejscami.', hint: 'StringBuffer jako dziennik. Kod po chain.doFilter() działa w odwrotnej kolejności.', solution: imp(...F_ALL) + SERWER + FILTR + `static final StringBuffer LOG = new StringBuffer();

` + FL('TraceFilter', `LOG.append(name).append("-przed ");
chain.doFilter(request, response);
LOG.append(name).append("-po ");`, `private final String name;

TraceFilter(String name) {
    this.name = name;
}`) + get('PageServlet', 'LOG.append("serwlet ");', '') + main(`for (String order : new String[]{"AB", "BA"}) {
    LOG.setLength(0);
    try (Server server = new Server().add("/", new PageServlet())) {
        for (String name : order.split("")) filter(server, name, new TraceFilter(name), "/*");
        server.start();
        server.get("/");
    }
    System.out.println(order + ": " + LOG);
}
// AB: A-przed B-przed serwlet B-po A-po
// BA: B-przed A-przed serwlet A-po B-po`) },
    2: { prompt: 'Dodaj filtrem nagłówki nosniff, X-Frame-Options i Referrer-Policy do każdej odpowiedzi. Sprawdź też stronę, która wysyła treść po kawałku.', hint: 'Ustaw je przed chain.doFilter(). Po flushBuffer() nagłówki są już u klienta.', solution: imp(...F_ALL) + SERWER + FILTR + FL('HeadersFilter', `if (!late) set(response);
chain.doFilter(request, response);
if (late) set(response); // za późno dla długiej strony`, `private final boolean late;

HeadersFilter(boolean late) {
    this.late = late;
}

private static void set(HttpServletResponse response) {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("X-Frame-Options", "DENY");
    response.setHeader("Referrer-Policy", "same-origin");
}`) + OK + get('LongServlet', `response.getWriter().print("poczatek ");
response.flushBuffer();
response.getWriter().print("koniec");`) + main(`for (boolean late : new boolean[]{true, false}) {
    try (Server server = new Server().add("/krotka", new PageServlet()).add("/dluga", new LongServlet())) {
        filter(server, "naglowki", new HeadersFilter(late), "/*");
        server.start();
        for (String path : new String[]{"/krotka", "/dluga"}) {
            System.out.println((late ? "po: " : "przed: ") + path + " " + server.send("GET", path).headers().firstValue("X-Frame-Options").orElse("brak"));
        }
    }
}
// po: /krotka DENY, /dluga brak; przed: oba DENY. Krótki test by tego nie wykrył.`) },
    3: { prompt: 'Nadaj każdemu żądaniu numer. Przyjmij X-Request-Id od klienta, jeśli ma 8–36 znaków a–z, 0–9 i minus, inaczej wylosuj. Pokaż go w serwlecie i w odpowiedzi.', hint: 'request.setAttribute(). Cudzy numer sprawdź wzorem, bo trafi do dziennika.', solution: imp(...F_ALL, 'util.UUID') + SERWER + FILTR + CALL + FL('RequestIdFilter', `String id = request.getHeader("X-Request-Id");
if (id == null || !id.matches("[a-z0-9-]{8,36}")) id = UUID.randomUUID().toString();
request.setAttribute("id", id);
response.setHeader("X-Request-Id", id);
chain.doFilter(request, response);`) + get('PageServlet', 'response.getWriter().print(request.getAttribute("id"));') + main(`try (Server server = new Server().add("/", new PageServlet())) {
    filter(server, "numer", new RequestIdFilter(), "/*");
    server.start();
    for (String sent : new String[]{"zamowienie-77", "x", "numer <script>"}) {
        HttpResponse<String> response = call(server, "GET", "/", "", "X-Request-Id", sent);
        String id = response.headers().firstValue("X-Request-Id").orElseThrow();
        System.out.println("[" + sent + "] przyjęty: " + id.equals(sent) + ", ten sam w serwlecie: " + id.equals(response.body()));
    }
}
// true true; false true; false true. Po tym numerze znajdziesz wszystkie wpisy jednego żądania.`) },
    4: { prompt: 'Zapisuj każde żądanie: metoda, adres, kod i czy trwało ponad 100 ms. Wpis ma powstać także wtedy, gdy serwlet rzuci wyjątek.', hint: 'try/finally wokół doFilter(). Przy wyjątku getStatus() pokaże jeszcze 200, więc zapamiętaj, że był błąd.', solution: imp(...F_ALL) + SERWER + FILTR + FL('AccessLogFilter', `long start = System.nanoTime();
boolean failed = true;
try {
    chain.doFilter(request, response);
    failed = false;
} finally {
    long millis = (System.nanoTime() - start) / 1_000_000;
    System.out.println(request.getMethod() + " " + request.getRequestURI() + " " + (failed ? "WYJĄTEK" : response.getStatus()) + (millis > 100 ? " WOLNE" : ""));
}`) + OK + get('SlowServlet', `try {
    Thread.sleep(150);
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}
response.setStatus(HttpServletResponse.SC_ACCEPTED);`, '') + get('BrokenServlet', 'throw new IllegalStateException("awaria");', '') + main(`try (Server server = new Server().add("/ok", new PageServlet()).add("/wolno", new SlowServlet()).add("/zle", new BrokenServlet())) {
    filter(server, "dziennik", new AccessLogFilter(), "/*");
    server.start();
    for (String path : new String[]{"/ok", "/wolno", "/zle"}) server.send("GET", path);
}
// GET /ok 200; GET /wolno 202 WOLNE; GET /zle WYJĄTEK
// Nie zapisuj parametrów: w adresie bywa hasło albo token.`) },
    5: { prompt: 'Chroń wszystko poza /login i /css/*. Gość ma dostać przekierowanie, a zalogowana osoba stronę. Sprawdź, czy /login nie wpada w pętlę.', hint: 'Lista publicznych adresów w filtrze. Porównuj getServletPath(), a nie surowy adres.', solution: imp(...F_ALL, HS, CM) + SERWER + BROWSER + FILTR + FL('LoginFilter', `HttpSession session = request.getSession(false);
boolean logged = session != null && session.getAttribute("user") != null;
if (!logged && !isPublic(request)) {
    response.sendRedirect(request.getContextPath() + "/login");
    return;
}
chain.doFilter(request, response);`, `private static boolean isPublic(HttpServletRequest request) {
    String path = request.getServletPath();
    return path.equals("/login") || path.startsWith("/css/"); // wszystko inne jest chronione, także nowe strony
}`) + KL('LoginServlet', metoda('doGet', 'response.getWriter().print("formularz");') + '\n\n' + metoda('doPost', `request.getSession();
request.changeSessionId();
request.getSession().setAttribute("user", "Ala"); // po sprawdzeniu hasła`, '')) + OK + main(`try (Server server = new Server().add("/login", new LoginServlet()).add("/konto", new PageServlet()).add("/css/styl.css", new PageServlet())) {
    filter(server, "logowanie", new LoginFilter(), "/*");
    server.start();
    Browser browser = new Browser(server);
    for (String path : new String[]{"/konto", "/login", "/css/styl.css"}) System.out.println("gość " + path + ": " + browser.send("GET", path).statusCode());
    browser.send("POST", "/login");
    System.out.println("Ala /konto: " + browser.send("GET", "/konto").statusCode());
}
// 302, 200, 200, a po zalogowaniu 200. Lista wyjątków jest bezpieczniejsza niż lista chronionych.`) },
    6: { prompt: 'Sprawdzaj klucz z nagłówka X-Api-Key dla /api/*. Klucze trzymaj jako skróty SHA-256. Nazwę klienta przekaż serwletowi. Bez klucza: 401.', hint: 'Mapa skrót → klient. Serwlet czyta request.getAttribute("klient").', solution: imp(...F_ALL, MAP, SCS, 'security.GeneralSecurityException', 'security.MessageDigest', 'util.HexFormat') + SERWER + FILTR + CALL + `static String sha256(String text) {
    try {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
    } catch (GeneralSecurityException e) {
        throw new IllegalStateException(e);
    }
}

` + FL('ApiKeyFilter', `String key = request.getHeader("X-Api-Key");
String client = key == null ? null : clients.get(sha256(key));
if (client == null) {
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    response.getWriter().print("podaj poprawny klucz"); // bez różnicy, czy brak, czy zły
    return;
}
request.setAttribute("klient", client);
chain.doFilter(request, response);`, `private final Map<String, String> clients = Map.of(sha256("klucz-hurtowni-7f3a"), "hurtownia"); // jawnego klucza nie zapisujemy`) + get('ApiServlet', 'response.getWriter().print("ceny dla: " + request.getAttribute("klient"));') + OK + main(`try (Server server = new Server().add("/api/ceny", new ApiServlet()).add("/", new PageServlet())) {
    filter(server, "klucz", new ApiKeyFilter(), "/api/*");
    server.start();
    System.out.println(server.send("GET", "/").statusCode() + " " + server.get("/")); // 200 strona
    System.out.println(server.send("GET", "/api/ceny").statusCode()); // 401
    System.out.println(call(server, "GET", "/api/ceny", "", "X-Api-Key", "zly").statusCode()); // 401
    System.out.println(call(server, "GET", "/api/ceny", "", "X-Api-Key", "klucz-hurtowni-7f3a").body()); // ceny dla: hurtownia
}`) },
    7: { prompt: 'Pokaż odmowę bez return: klient dostaje 401, a zamówienie i tak się zapisuje. Napraw i policz zapisane zamówienia w obu wersjach.', hint: 'Lista zamówień poza serwletem. Kod odpowiedzi nie zatrzymuje programu.', solution: imp(...F_ALL, AI) + SERWER + FILTR + `static final AtomicInteger ORDERS = new AtomicInteger();

` + FL('KeyFilter', `if (request.getHeader("X-Api-Key") == null) {
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    if (fixed) return;
}
chain.doFilter(request, response);`, `private final boolean fixed;

KeyFilter(boolean fixed) {
    this.fixed = fixed;
}`) + KL('OrderServlet', metoda('doPost', 'ORDERS.incrementAndGet();', '')) + main(`for (boolean fixed : new boolean[]{false, true}) {
    ORDERS.set(0);
    try (Server server = new Server().add("/zamow", new OrderServlet())) {
        filter(server, "klucz", new KeyFilter(fixed), "/*");
        server.start();
        int code = server.send("POST", "/zamow").statusCode();
        System.out.println((fixed ? "z return: " : "bez return: ") + code + ", zamówień " + ORDERS);
    }
}
// bez return: 401, zamówień 1; z return: 401, zamówień 0
// Test, który patrzy tylko na kod odpowiedzi, przepuści ten błąd.`) },
    8: { prompt: 'Zamień wyjątki na stronę błędu z numerem zgłoszenia. Szczegóły tylko do dziennika. Obsłuż też wyjątek po wysłaniu połowy strony.', hint: 'Gdy !response.isCommitted(), użyj reset() i własnej treści. Inaczej rzuć wyjątek dalej.', solution: imp(...F_ALL, AI, SCS) + SERWER + FILTR + FL('ErrorFilter', `try {
    chain.doFilter(request, response);
} catch (RuntimeException | ServletException e) {
    String number = "B" + numbers.incrementAndGet();
    System.out.println("dziennik: " + number + " " + e.getMessage());
    if (response.isCommitted()) throw e; // połowa już wyszła, zerwij połączenie
    response.reset(); // usuwa rozpoczętą treść i nagłówki
    response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
    response.setContentType("text/plain;charset=UTF-8");
    // writer serwletu mógł już ustalić inne kodowanie, więc wysyłamy bajty
    response.getOutputStream().write(("Coś poszło nie tak. Numer: " + number).getBytes(StandardCharsets.UTF_8));
}`, 'private final AtomicInteger numbers = new AtomicInteger();') + get('EarlyServlet', `response.getWriter().print("haslo do bazy to ");
throw new IllegalStateException("baza nie działa");`) + get('LateServlet', `response.getWriter().print("polowa strony");
response.flushBuffer();
throw new IllegalStateException("za późno");`) + main(`try (Server server = new Server().add("/wczesny", new EarlyServlet()).add("/pozny", new LateServlet())) {
    filter(server, "bledy", new ErrorFilter(), "/*");
    server.start();
    HttpResponse<String> response = server.send("GET", "/wczesny");
    System.out.println(response.statusCode() + " " + response.body());
    try {
        server.send("GET", "/pozny");
        System.out.println("klient myśli, że to cała strona");
    } catch (IOException e) {
        System.out.println("klient wie, że strona jest niepełna");
    }
}
// dziennik: B1 baza nie działa; 500 Coś poszło nie tak. Numer: B1
// dziennik: B2 za późno; klient wie, że strona jest niepełna`) },
    9: { prompt: 'Pozwól na 3 żądania na minutę dla każdego klucza. Kolejne: 429 i Retry-After. Zegar podaj z zewnątrz. Filtr ma działać tylko dla /api/*.', hint: 'Rekord Key(klient, minuta) i ConcurrentHashMap.merge(). Stare minuty usuwaj.', solution: imp(...F_ALL, MAP, CHM, 'util.concurrent.atomic.AtomicLong') + SERWER + FILTR + CALL + FL('LimitFilter', `long now = minutes.get();
counts.keySet().removeIf(key -> key.minute() < now);
Key key = new Key(String.valueOf(request.getHeader("X-Api-Key")), now);
if (counts.merge(key, 1, Integer::sum) > 3) {
    response.setStatus(429);
    response.setHeader("Retry-After", "60");
    return;
}
chain.doFilter(request, response);`, `record Key(String client, long minute) { }

private final Map<Key, Integer> counts = new ConcurrentHashMap<>();
private final AtomicLong minutes;

LimitFilter(AtomicLong minutes) {
    this.minutes = minutes;
}`) + OK + main(`AtomicLong minutes = new AtomicLong();
try (Server server = new Server().add("/api/ceny", new PageServlet())) {
    filter(server, "limit", new LimitFilter(minutes), "/api/*");
    server.start();
    for (int i = 0; i < 4; i++) System.out.print(call(server, "GET", "/api/ceny", "", "X-Api-Key", "ala").statusCode() + " ");
    System.out.println("| olek " + call(server, "GET", "/api/ceny", "", "X-Api-Key", "olek").statusCode()); // 200 200 200 429 | olek 200
    minutes.set(1);
    System.out.println("po minucie: " + call(server, "GET", "/api/ceny", "", "X-Api-Key", "ala").statusCode()); // 200
}
// Bez klucza licz po adresie IP. Limit stawiaj przed kosztownym sprawdzaniem hasła.`) },
    10: { prompt: 'Ustaw UTF-8 dla formularzy filtrem. Pokaż „żółty” bez filtra i z nim. Co się stanie, gdy wcześniejszy filtr odczyta parametr?', hint: 'setCharacterEncoding() działa tylko przed pierwszym getParameter(). Wysyłaj application/x-www-form-urlencoded.', solution: imp(...F_ALL) + SERWER + FILTR + CALL + FL('EncodingFilter', `if (request.getCharacterEncoding() == null) request.setCharacterEncoding("UTF-8");
chain.doFilter(request, response);`) + FL('NosyFilter', `request.getParameter("kolor"); // odczyt całego formularza w złym kodowaniu
chain.doFilter(request, response);`) + KL('ColorServlet', metoda('doPost', 'response.setContentType("text/plain;charset=UTF-8");\nresponse.getWriter().print("żółty".equals(request.getParameter("kolor")) ? "dobrze" : "krzaki");')) + main(`for (String filters : new String[]{"brak", "utf8", "ciekawski,utf8", "utf8,ciekawski"}) {
    try (Server server = new Server().add("/kolor", new ColorServlet())) {
        for (String name : filters.split(",")) {
            if (name.equals("utf8")) filter(server, name, new EncodingFilter(), "/*");
            if (name.equals("ciekawski")) filter(server, name, new NosyFilter(), "/*");
        }
        server.start();
        System.out.println(filters + ": " + call(server, "POST", "/kolor", "kolor=%C5%BC%C3%B3%C5%82ty", "Content-Type", "application/x-www-form-urlencoded").body());
    }
}
// brak: krzaki; utf8: dobrze; ciekawski,utf8: krzaki; utf8,ciekawski: dobrze. Kodowanie ustawiaj w pierwszym filtrze.`) },
    11: { prompt: 'Pozwól stronie https://sklep.example czytać /api/* z przeglądarki. Odpowiedz na zapytanie wstępne OPTIONS i nie wpuszczaj innych stron.', hint: 'Origin z listy odsyłasz w Access-Control-Allow-Origin razem z Vary: Origin. Zapytanie wstępne kończy filtr.', solution: imp(...F_ALL, SET) + SERWER + FILTR + CALL + FL('CorsFilter', `String origin = request.getHeader("Origin");
response.addHeader("Vary", "Origin");
boolean allowed = origin != null && ALLOWED.contains(origin);
if (allowed) response.setHeader("Access-Control-Allow-Origin", origin); // nigdy cudzy Origin bez sprawdzenia
boolean preflight = request.getMethod().equals("OPTIONS") && request.getHeader("Access-Control-Request-Method") != null;
if (preflight) {
    if (allowed) response.setHeader("Access-Control-Allow-Methods", "GET, PUT");
    response.setStatus(HttpServletResponse.SC_NO_CONTENT);
    return;
}
chain.doFilter(request, response);`, 'private static final Set<String> ALLOWED = Set.of("https://sklep.example");') + OK + main(`try (Server server = new Server().add("/api/ceny", new PageServlet())) {
    filter(server, "cors", new CorsFilter(), "/api/*");
    server.start();
    for (String origin : new String[]{"https://sklep.example", "https://zly.example"}) {
        HttpResponse<String> before = call(server, "OPTIONS", "/api/ceny", "", "Origin", origin, "Access-Control-Request-Method", "PUT");
        HttpResponse<String> real = call(server, "GET", "/api/ceny", "", "Origin", origin);
        System.out.println(origin + ": wstępne " + before.statusCode() + " " + before.headers().firstValue("Access-Control-Allow-Methods").orElse("-")
                + ", GET " + real.statusCode() + " " + real.headers().firstValue("Access-Control-Allow-Origin").orElse("-"));
    }
}
// sklep: 204 GET, PUT i 200 z nagłówkiem; zly: 204 - i 200 -
// Odpowiedź wyszła także do złej strony, ale jej przeglądarka nie pokaże. CORS nie zastępuje logowania.`) },
    12: { prompt: 'Chroń POST, PUT i DELETE tokenem CSRF z sesji. GET przepuszczaj. Sprawdź: brak tokenu, zły, dobry oraz osobę bez sesji.', hint: 'Token wyślij w nagłówku X-CSRF lub polu formularza. Porównaj przez MessageDigest.isEqual().', solution: imp(...F_ALL, HS, CM, SET, SCS, 'security.MessageDigest', 'util.UUID') + SERWER + BROWSER + FILTR + FL('CsrfFilter', `if (!SAFE.contains(request.getMethod())) {
    HttpSession session = request.getSession(false);
    Object expected = session == null ? null : session.getAttribute("csrf");
    String sent = request.getParameter("csrf");
    if (expected == null || sent == null || !MessageDigest.isEqual(expected.toString().getBytes(StandardCharsets.UTF_8), sent.getBytes(StandardCharsets.UTF_8))) {
        response.sendError(HttpServletResponse.SC_FORBIDDEN);
        return;
    }
}
chain.doFilter(request, response);`, 'private static final Set<String> SAFE = Set.of("GET", "HEAD", "OPTIONS");') + KL('FormServlet', metoda('doGet', `HttpSession session = request.getSession();
if (session.getAttribute("csrf") == null) session.setAttribute("csrf", UUID.randomUUID().toString());
response.getWriter().print(session.getAttribute("csrf")); // na stronie: ukryte pole`) + '\n\n' + metoda('doPost', 'response.getWriter().print("zapisane");')) + main(`try (Server server = new Server().add("/formularz", new FormServlet())) {
    filter(server, "csrf", new CsrfFilter(), "/*");
    server.start();
    System.out.println("bez sesji: " + server.send("POST", "/formularz").statusCode()); // 403
    Browser browser = new Browser(server);
    String token = browser.get("/formularz");
    System.out.println("brak: " + browser.send("POST", "/formularz").statusCode()); // 403
    System.out.println("zły: " + browser.send("POST", "/formularz?csrf=abc").statusCode()); // 403
    System.out.println("dobry: " + browser.send("POST", "/formularz?csrf=" + token).statusCode()); // 200
}
// Dzięki filtrowi nowy formularz jest chroniony od pierwszego dnia.`) },
    13: { prompt: 'Ustaw pamięć podręczną według rodzaju: pliki *.css i *.png na rok, a strony konta no-store. Pozostałych nie ruszaj.', hint: 'Dwa filtry z różnymi wzorcami i jedną klasą. Wartość podaj w parametrze startowym filtra.', solution: imp(...S_IMP, ...FILTR_IMP.slice(1)) + SERWER + `static void cache(Server server, String name, String value, String... patterns) {
    FilterDef definition = new FilterDef();
    definition.setFilterName(name);
    definition.setFilter(new CacheFilter());
    definition.addInitParameter("wartosc", value);
    server.context.addFilterDef(definition);
    FilterMap map = new FilterMap();
    map.setFilterName(name);
    for (String pattern : patterns) map.addURLPattern(pattern);
    server.context.addFilterMap(map);
}

` + FL('CacheFilter', `response.setHeader("Cache-Control", value);
chain.doFilter(request, response);`, `private String value;

@Override
public void init() throws ServletException {
    value = getInitParameter("wartosc");
    if (value == null) throw new ServletException(getFilterName() + ": brak parametru wartosc");
}`) + OK + main(`try (Server server = new Server().add("/styl.css", new PageServlet()).add("/logo.png", new PageServlet()).add("/konto/dane", new PageServlet()).add("/", new PageServlet())) {
    cache(server, "pliki", "public, max-age=31536000, immutable", "*.css", "*.png");
    cache(server, "konto", "no-store", "/konto/*");
    server.start();
    for (String path : new String[]{"/styl.css", "/logo.png", "/konto/dane", "/"}) {
        System.out.println(path + ": " + server.send("GET", path).headers().firstValue("Cache-Control").orElse("brak"));
    }
}
// rok, rok, no-store, brak. Na rok tylko pliki, których nazwa zmienia się razem z treścią, np. styl.7f3a.css.`) },
    14: { prompt: 'Obetnij spacje ze wszystkich parametrów, zanim zobaczy je serwlet. Zadbaj, żeby getParameter(), getParameterValues() i mapa dawały to samo.', hint: 'HttpServletRequestWrapper. Zbuduj nową mapę raz i wszystkie metody oprzyj na niej.', solution: imp(...F_ALL, REQW, MAP, 'util.LinkedHashMap', 'util.Arrays', 'util.Collections', 'util.Enumeration') + SERWER + FILTR + `static class TrimmedRequest extends HttpServletRequestWrapper {
    private final Map<String, String[]> values = new LinkedHashMap<>();

    TrimmedRequest(HttpServletRequest request) {
        super(request);
        request.getParameterMap().forEach((name, old) -> values.put(name, Arrays.stream(old).map(String::strip).toArray(String[]::new)));
    }

    @Override
    public String getParameter(String name) {
        String[] all = values.get(name);
        return all == null ? null : all[0];
    }

    @Override
    public String[] getParameterValues(String name) {
        String[] all = values.get(name);
        return all == null ? null : all.clone();
    }

    @Override
    public Map<String, String[]> getParameterMap() {
        return Collections.unmodifiableMap(values);
    }

    @Override
    public Enumeration<String> getParameterNames() {
        return Collections.enumeration(values.keySet());
    }
}

` + FL('TrimFilter', 'chain.doFilter(new TrimmedRequest(request), response);') + get('FormServlet', 'response.getWriter().print("[" + request.getParameter("imie") + "] " + Arrays.toString(request.getParameterValues("tag")) + " [" + request.getParameterMap().get("imie")[0] + "] " + request.getParameter("brak"));') + main(`String path = "/formularz?imie=%20Ala%20&tag=%20a&tag=b%20";
try (Server server = new Server().add("/formularz", new FormServlet()).start()) {
    System.out.println("bez filtra: " + server.get(path)); // [ Ala ] [ a, b ] [ Ala ] null
}
try (Server server = new Server().add("/formularz", new FormServlet())) {
    filter(server, "spacje", new TrimFilter(), "/*");
    server.start();
    System.out.println("z filtrem: " + server.get(path)); // [Ala] [a, b] [Ala] null
}
// Haseł nie obcinaj: spacja na końcu może być ich częścią.`) },
    15: { prompt: 'Przechwyć tekst strony i dopisz stopkę przed </body>. Serwlet ma o niczym nie wiedzieć. Odpowiedzi innych typów zostaw bez zmian.', hint: 'HttpServletResponseWrapper z własnym getWriter(). Po doFilter() wypisz zmieniony tekst do prawdziwej odpowiedzi.', solution: imp(...F_ALL, RESW, 'io.PrintWriter', 'io.StringWriter') + SERWER + FILTR + `static class CapturedResponse extends HttpServletResponseWrapper {
    private final StringWriter text = new StringWriter();
    private final PrintWriter writer = new PrintWriter(text);

    CapturedResponse(HttpServletResponse response) {
        super(response);
    }

    @Override
    public PrintWriter getWriter() { // serwlet pisze do pamięci
        return writer;
    }

    @Override
    public void flushBuffer() {
        // jeszcze nie wysyłamy
    }

    String text() {
        writer.flush();
        return text.toString();
    }
}

` + FL('FooterFilter', `CapturedResponse captured = new CapturedResponse(response);
chain.doFilter(request, captured);
String text = captured.text();
String type = response.getContentType();
if (type != null && type.startsWith("text/html")) text = text.replace("</body>", "<footer>Buty Ali</footer></body>");
response.getWriter().print(text);`) + get('HtmlServlet', 'response.setContentType("text/html");\nresponse.getWriter().print("<body>kalosze</body>");') + get('JsonServlet', 'response.setContentType("application/json");\nresponse.getWriter().print("{\\"html\\":\\"</body>\\"}");') + main(`try (Server server = new Server().add("/html", new HtmlServlet()).add("/json", new JsonServlet())) {
    filter(server, "stopka", new FooterFilter(), "/*");
    server.start();
    System.out.println(server.get("/html")); // <body>kalosze<footer>Buty Ali</footer></body>
    System.out.println(server.get("/json")); // {"html":"</body>"}
}
// Cała strona leży w pamięci. Serwlet, który używa getOutputStream(), ominie to opakowanie.
// Zwykle prościej dodać stopkę w szablonie.`) },
    16: { prompt: 'Zapisz w dzienniku treść żądania, a serwlet ma ją nadal przeczytać. Najpierw pokaż, że bez opakowania dostaje pustą.', hint: 'Strumień da się przeczytać raz. Zachowaj bajty i oddaj je z nowego ServletInputStream.', solution: imp(...F_ALL, REQW, SCS, 'jakarta.servlet.ServletInputStream', 'jakarta.servlet.ReadListener', 'io.ByteArrayInputStream') + SERWER + FILTR + CALL + `static class CachedRequest extends HttpServletRequestWrapper {
    private final byte[] body;

    CachedRequest(HttpServletRequest request, byte[] body) {
        super(request);
        this.body = body;
    }

    @Override
    public ServletInputStream getInputStream() {
        ByteArrayInputStream bytes = new ByteArrayInputStream(body);
        return new ServletInputStream() {
            @Override
            public int read() {
                return bytes.read();
            }

            @Override
            public boolean isFinished() {
                return bytes.available() == 0;
            }

            @Override
            public boolean isReady() {
                return true;
            }

            @Override
            public void setReadListener(ReadListener listener) {
                throw new UnsupportedOperationException();
            }
        };
    }
}

` + FL('BodyLogFilter', `byte[] body = request.getInputStream().readNBytes(10_000); // limit, by nie zapełnić pamięci
System.out.println("dziennik: " + body.length + " bajtów"); // samej treści lepiej nie zapisywać
chain.doFilter(fixed ? new CachedRequest(request, body) : request, response);`, `private final boolean fixed;

BodyLogFilter(boolean fixed) {
    this.fixed = fixed;
}`) + KL('OrderServlet', metoda('doPost', 'response.getWriter().print("[" + new String(request.getInputStream().readAllBytes(), StandardCharsets.UTF_8) + "]");')) + main(`for (boolean fixed : new boolean[]{false, true}) {
    try (Server server = new Server().add("/zamow", new OrderServlet())) {
        filter(server, "tresc", new BodyLogFilter(fixed), "/*");
        server.start();
        System.out.println((fixed ? "z opakowaniem: " : "bez: ") + call(server, "POST", "/zamow", "kalosze=2").body());
    }
}
// bez: []; z opakowaniem: [kalosze=2]
// Treść dłuższą niż limit trzeba odrzucić kodem 413, bo tu zostałaby obcięta. Spring ma ContentCachingRequestWrapper.`) },
    17: { prompt: 'Kompresuj odpowiedzi gzipem, gdy klient to obsługuje i treść ma ponad 200 bajtów. Porównaj rozmiary i odczytaj wynik.', hint: 'Zbierz bajty w pamięci przez własny ServletOutputStream, potem GZIPOutputStream. Dodaj Vary: Accept-Encoding.', solution: imp(...F_ALL, RESW, SOS, WL, SCS, 'io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.OutputStreamWriter', 'io.PrintWriter', 'util.zip.GZIPInputStream', 'util.zip.GZIPOutputStream') + SERWER + FILTR + `static class BufferedResponse extends HttpServletResponseWrapper {
    private final ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    private final PrintWriter writer = new PrintWriter(new OutputStreamWriter(bytes, StandardCharsets.UTF_8));

    BufferedResponse(HttpServletResponse response) {
        super(response);
    }

    @Override
    public PrintWriter getWriter() {
        return writer;
    }

    @Override
    public ServletOutputStream getOutputStream() { // obsługa obu dróg zapisu
        return new ServletOutputStream() {
            @Override
            public void write(int value) {
                bytes.write(value);
            }

            @Override
            public boolean isReady() {
                return true;
            }

            @Override
            public void setWriteListener(WriteListener listener) {
                throw new UnsupportedOperationException();
            }
        };
    }

    @Override
    public void flushBuffer() {
        // wyślemy na końcu
    }

    byte[] bytes() {
        writer.flush();
        return bytes.toByteArray();
    }
}

` + FL('GzipFilter', `BufferedResponse buffered = new BufferedResponse(response);
chain.doFilter(request, buffered);
byte[] body = buffered.bytes();
response.addHeader("Vary", "Accept-Encoding");
String accepted = request.getHeader("Accept-Encoding");
if (body.length > 200 && accepted != null && accepted.contains("gzip")) {
    ByteArrayOutputStream packed = new ByteArrayOutputStream();
    try (GZIPOutputStream gzip = new GZIPOutputStream(packed)) {
        gzip.write(body);
    }
    body = packed.toByteArray();
    response.setHeader("Content-Encoding", "gzip");
}
response.setContentLength(body.length);
response.getOutputStream().write(body);`) + get('TextServlet', 'response.getWriter().print("kalosze ".repeat(Integer.parseInt(request.getParameter("ile"))));') + `static HttpResponse<byte[]> download(Server server, String path, String encoding) throws IOException, InterruptedException {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + path);
    return HttpClient.newHttpClient().send(HttpRequest.newBuilder(address).header("Accept-Encoding", encoding).build(), HttpResponse.BodyHandlers.ofByteArray());
}

` + main(`try (Server server = new Server().add("/tekst", new TextServlet())) {
    filter(server, "gzip", new GzipFilter(), "/*");
    server.start();
    System.out.println("bez gzip: " + download(server, "/tekst?ile=1000", "identity").body().length + " bajtów"); // 8000
    HttpResponse<byte[]> packed = download(server, "/tekst?ile=1000", "gzip");
    String text = new String(new GZIPInputStream(new ByteArrayInputStream(packed.body())).readAllBytes(), StandardCharsets.UTF_8);
    System.out.println("gzip poniżej 200 bajtów: " + (packed.body().length < 200) + ", po rozpakowaniu " + text.length()); // true, 8000
    System.out.println("krótka: " + download(server, "/tekst?ile=2", "gzip").headers().firstValue("Content-Encoding").orElse("bez kompresji"));
}
// W Tomcacie wystarczy ustawienie connector.setProperty("compression", "on"). Filtr pokazuje, jak to działa.`) },
    18: { prompt: 'Zmapuj jeden filtr po nazwie serwletu, a drugi po adresie. Zarejestruj ten po nazwie jako pierwszy i sprawdź, który zadziała wcześniej.', hint: 'FilterMap.addServletName(). Filtry po adresie zawsze idą pierwsze.', solution: imp(...S_IMP, ...FILTR_IMP.slice(4)) + SERWER + `static void trace(Server server, String name, boolean byServletName, String target) {
    FilterDef definition = new FilterDef();
    definition.setFilterName(name);
    definition.setFilter((request, response, chain) -> { // Filter ma jedną metodę do napisania
        System.out.println(name);
        chain.doFilter(request, response);
    });
    server.context.addFilterDef(definition);
    FilterMap map = new FilterMap();
    map.setFilterName(name);
    if (byServletName) map.addServletName(target);
    else map.addURLPattern(target);
    server.context.addFilterMap(map);
}

` + OK + main(`try (Server server = new Server().add("/konto", new PageServlet())) { // nazwa serwletu = "/konto"
    trace(server, "po nazwie", true, "/konto");
    trace(server, "po adresie 1", false, "/*");
    trace(server, "po adresie 2", false, "/konto");
    server.start();
    server.get("/konto");
}
// po adresie 1, po adresie 2, po nazwie. Dokładniejszy wzorzec nie wyprzedza ogólnego: liczy się rejestracja.`) },
    19: { prompt: 'Wywołaj chain.doFilter() dwa razy w „ponawiającym” filtrze i policz zamówienia. Napisz, kiedy ponawianie w filtrze byłoby błędem.', hint: 'Drugie wywołanie uruchamia serwlet jeszcze raz, także po sukcesie.', solution: imp(...F_ALL, AI) + SERWER + FILTR + `static final AtomicInteger ORDERS = new AtomicInteger();

` + FL('RetryFilter', `chain.doFilter(request, response);
if (twice) chain.doFilter(request, response);`, `private final boolean twice;

RetryFilter(boolean twice) {
    this.twice = twice;
}`) + KL('OrderServlet', metoda('doPost', 'response.getWriter().print("zamowienie " + ORDERS.incrementAndGet() + ";");')) + main(`for (boolean twice : new boolean[]{true, false}) {
    ORDERS.set(0);
    try (Server server = new Server().add("/zamow", new OrderServlet())) {
        filter(server, "ponow", new RetryFilter(twice), "/*");
        server.start();
        System.out.println(server.send("POST", "/zamow").body() + " razem " + ORDERS);
    }
}
// zamowienie 1;zamowienie 2; razem 2, a potem zamowienie 1; razem 1
// Ponawiaj pojedynczą operację w usłudze, np. zapytanie do banku, i tylko gdy jest bezpieczna.`) },
    20: { prompt: 'Serwlet /stary robi forward() na /nowy. Sprawdź, kiedy działa filtr na /nowy, i ustaw go także dla FORWARD. Potem dopilnuj, by jedno żądanie liczyć raz.', hint: 'FilterMap.setDispatcher("FORWARD") i "REQUEST". Znacznik „już policzone” trzymaj w atrybucie żądania.', solution: imp(...F_ALL, AI) + SERWER + `static void filter(Server server, Filter filter, String[] dispatchers, String... patterns) {
    FilterDef definition = new FilterDef();
    definition.setFilterName("licznik");
    definition.setFilter(filter);
    server.context.addFilterDef(definition);
    FilterMap map = new FilterMap();
    map.setFilterName("licznik");
    for (String dispatcher : dispatchers) map.setDispatcher(dispatcher); // dodaje, a nie zastępuje
    for (String pattern : patterns) map.addURLPattern(pattern);
    server.context.addFilterMap(map);
}

` + FL('CountFilter', `if (!once || request.getAttribute("policzone") == null) count.incrementAndGet();
request.setAttribute("policzone", true);
chain.doFilter(request, response);`, `final AtomicInteger count = new AtomicInteger();
private final boolean once;

CountFilter(boolean once) {
    this.once = once;
}`) + get('OldServlet', 'request.getRequestDispatcher("/nowy").forward(request, response);', 'ServletException, IOException') + OK + `static int count(boolean once, String[] dispatchers, String... patterns) throws Exception {
    CountFilter counter = new CountFilter(once);
    try (Server server = new Server().add("/stary", new OldServlet()).add("/nowy", new PageServlet())) {
        filter(server, counter, dispatchers, patterns);
        server.start();
        server.get("/stary");
    }
    return counter.count.get();
}

` + main(`System.out.println("domyślnie na /nowy: " + count(false, new String[]{}, "/nowy")); // 0
System.out.println("z FORWARD na /nowy: " + count(false, new String[]{"FORWARD"}, "/nowy")); // 1
System.out.println("oba na wszystko: " + count(false, new String[]{"REQUEST", "FORWARD"}, "/*")); // 2
System.out.println("raz na żądanie: " + count(true, new String[]{"REQUEST", "FORWARD"}, "/*")); // 1
// Tę samą sztuczkę robi w Springu OncePerRequestFilter.`) },
    21: { prompt: 'Przerwa techniczna włączana w biegu: klienci dostają 503 i Retry-After, a administrator z kluczem wchodzi normalnie. /zdrowie działa zawsze.', hint: 'AtomicBoolean poza filtrem. Kolejność warunków: wyłączone, /zdrowie, klucz.', solution: imp(...F_ALL, 'util.concurrent.atomic.AtomicBoolean') + SERWER + FILTR + CALL + FL('BreakFilter', `if (!active.get() || request.getServletPath().equals("/zdrowie") || "k7".equals(request.getHeader("X-Klucz"))) {
    chain.doFilter(request, response);
    return;
}
response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
response.setHeader("Retry-After", "600");
response.getWriter().print("wracamy za 10 minut");`, `private final AtomicBoolean active;

BreakFilter(AtomicBoolean active) {
    this.active = active;
}`) + OK + main(`AtomicBoolean active = new AtomicBoolean();
try (Server server = new Server().add("/sklep", new PageServlet()).add("/zdrowie", new PageServlet())) {
    filter(server, "przerwa", new BreakFilter(active), "/*");
    server.start();
    System.out.println("przed: " + server.send("GET", "/sklep").statusCode()); // 200
    active.set(true);
    HttpResponse<String> response = server.send("GET", "/sklep");
    System.out.println("przerwa: " + response.statusCode() + " " + response.headers().firstValue("Retry-After").orElse("-") + " " + response.body()); // 503 600 wracamy za 10 minut
    System.out.println("administrator: " + call(server, "GET", "/sklep", "", "X-Klucz", "k7").statusCode()); // 200
    System.out.println("/zdrowie: " + server.send("GET", "/zdrowie").statusCode()); // 200
}`) },
    22: { prompt: 'Przenieś ruch z HTTP na HTTPS kodem 308, gdy przed aplikacją stoi pośrednik z nagłówkiem X-Forwarded-Proto. Zachowaj ścieżkę i parametry.', hint: 'request.isSecure() pokazuje tylko połączenie z pośrednikiem. Host weź z ustawień, a nie z żądania.', solution: imp(...F_ALL) + SERWER + FILTR + CALL + FL('HttpsFilter', `if ("http".equals(request.getHeader("X-Forwarded-Proto"))) {
    String query = request.getQueryString();
    response.setStatus(308); // zachowuje metodę, więc POST zostaje POST
    response.setHeader("Location", "https://" + host + request.getRequestURI() + (query == null ? "" : "?" + query));
    return;
}
response.setHeader("Strict-Transport-Security", "max-age=31536000");
chain.doFilter(request, response);`, `private final String host; // nagłówek Host mógłby wskazać obcą stronę

HttpsFilter(String host) {
    this.host = host;
}`) + OK + main(`try (Server server = new Server().add("/buty", new PageServlet())) {
    filter(server, "https", new HttpsFilter("sklep.example"), "/*");
    server.start();
    HttpResponse<String> http = call(server, "GET", "/buty?kolor=czarny", "", "X-Forwarded-Proto", "http");
    System.out.println(http.statusCode() + " " + http.headers().firstValue("Location").orElse("-")); // 308 https://sklep.example/buty?kolor=czarny
    HttpResponse<String> https = call(server, "GET", "/buty", "", "X-Forwarded-Proto", "https");
    System.out.println(https.statusCode() + " " + https.headers().firstValue("Strict-Transport-Security").orElse("-")); // 200 max-age=31536000
}
// Nagłówkowi X-Forwarded-Proto ufaj tylko wtedy, gdy do aplikacji nie da się wejść z pominięciem pośrednika.`) },
    23: { prompt: 'Odrzuć żądania z treścią ponad 1000 bajtów kodem 413, zanim serwlet zacznie czytać. Obsłuż też treść bez podanej długości.', hint: 'getContentLengthLong() daje -1 dla treści w kawałkach. Tu odrzuć ją kodem 411.', solution: imp(...F_ALL, SET, 'io.ByteArrayInputStream') + SERWER + FILTR + FL('SizeFilter', `if (Set.of("POST", "PUT", "PATCH").contains(request.getMethod())) {
    long length = request.getContentLengthLong();
    if (length < 0 || length > 1000) {
        response.setHeader("Connection", "close"); // nie czekaj na resztę
        response.setStatus(length < 0 ? HttpServletResponse.SC_LENGTH_REQUIRED : HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
        return;
    }
}
chain.doFilter(request, response);`) + KL('OrderServlet', metoda('doPost', 'response.getWriter().print(request.getInputStream().readAllBytes().length);')) + `static int post(Server server, HttpRequest.BodyPublisher body) throws IOException, InterruptedException {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/zamow");
    return HttpClient.newHttpClient().send(HttpRequest.newBuilder(address).version(HttpClient.Version.HTTP_1_1).POST(body).build(), HttpResponse.BodyHandlers.discarding()).statusCode();
}

` + main(`try (Server server = new Server().add("/zamow", new OrderServlet())) {
    filter(server, "rozmiar", new SizeFilter(), "/*");
    server.start();
    System.out.println("1000 bajtów: " + post(server, HttpRequest.BodyPublishers.ofByteArray(new byte[1000]))); // 200
    System.out.println("1001 bajtów: " + post(server, HttpRequest.BodyPublishers.ofByteArray(new byte[1001]))); // 413
    System.out.println("w kawałkach: " + post(server, HttpRequest.BodyPublishers.ofInputStream(() -> new ByteArrayInputStream(new byte[10])))); // 411
}`) },
    24: { prompt: 'Trzymaj zalogowaną osobę w ThreadLocal na czas żądania. Pokaż na serwerze z jednym wątkiem, że bez sprzątania następny gość zobaczy cudzą nazwę.', hint: 'connector.setProperty("maxThreads", "1"). Sprzątanie: remove() w finally.', solution: imp(...F_ALL) + SERWER + FILTR + CALL + `static final ThreadLocal<String> USER = new ThreadLocal<>();

` + FL('UserFilter', `String user = request.getHeader("X-Test-User"); // tylko w ćwiczeniu; w aplikacji z sesji
if (user != null) USER.set(user);
try {
    chain.doFilter(request, response);
} finally {
    if (clean) USER.remove(); // wątek wróci do puli i obsłuży kogoś innego
}`, `private final boolean clean;

UserFilter(boolean clean) {
    this.clean = clean;
}`) + get('PageServlet', 'response.getWriter().print("witaj " + (USER.get() == null ? "gosciu" : USER.get()));') + main(`for (boolean clean : new boolean[]{false, true}) {
    try (Server server = new Server().add("/", new PageServlet())) {
        server.tomcat.getConnector().setProperty("maxThreads", "1");
        server.tomcat.getConnector().setProperty("minSpareThreads", "1");
        filter(server, "osoba", new UserFilter(clean), "/*");
        server.start();
        call(server, "GET", "/", "", "X-Test-User", "Ala");
        System.out.println((clean ? "z remove(): " : "bez remove(): ") + server.get("/"));
    }
}
// bez remove(): witaj Ala; z remove(): witaj gosciu`) },
    25: { prompt: 'Przetestuj LoginFilter bez Tomcata: atrapa żądania i odpowiedzi oraz licznik wywołań łańcucha. Sprawdź gościa i osobę zalogowaną.', hint: 'Proxy.newProxyInstance() odpowie na wybrane metody. FilterChain to lambda.', solution: imp(...FILTR_IMP.slice(1, 4), 'jakarta.servlet.http.HttpServletRequest', 'jakarta.servlet.http.HttpServletResponse', 'io.IOException', 'lang.reflect.Proxy', LI, MAP, AI) + FL('LoginFilter', `if (request.getRemoteUser() == null) {
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
chain.doFilter(request, response);`) + `// obiekt, który zna tylko podane odpowiedzi, a resztę zapisuje
@SuppressWarnings("unchecked")
static <T> T fake(Class<T> type, Map<String, Object> answers, StringBuilder calls) {
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (proxy, method, arguments) -> {
        if (method.getName().startsWith("set")) calls.append(method.getName()).append("=").append(arguments[0]);
        return answers.get(method.getName());
    });
}

` + main(`for (Map<String, Object> answers : List.<Map<String, Object>>of(Map.of(), Map.of("getRemoteUser", "Ala"))) {
    StringBuilder calls = new StringBuilder();
    AtomicInteger passed = new AtomicInteger();
    FilterChain chain = (request, response) -> passed.incrementAndGet();
    new LoginFilter().doFilter(fake(HttpServletRequest.class, answers, calls), fake(HttpServletResponse.class, Map.of(), calls), chain);
    System.out.println(answers + " przepuszczono " + passed + " " + calls);
}
// {} przepuszczono 0 setStatus=401; {getRemoteUser=Ala} przepuszczono 1
// Test sprawdza też to, czego nie widać w kodzie odpowiedzi: czy łańcuch naprawdę stanął.`) },
    26: { prompt: 'Ustaw własną stronę 404 i sprawdź, czy filtr numerujący żądania działa także na niej. Porównaj z ustawieniem domyślnym.', hint: 'context.addErrorPage() i FilterMap.setDispatcher("ERROR"). Pierwotny adres: atrybut jakarta.servlet.error.request_uri.', solution: imp(...S_IMP, ...FILTR_IMP.slice(1), 'org.apache.tomcat.util.descriptor.web.ErrorPage') + SERWER + FL('HeaderFilter', `response.setHeader("X-Filtr", request.getDispatcherType().name());
chain.doFilter(request, response);`) + get('NotFoundServlet', 'response.getWriter().print("nie ma " + request.getAttribute("jakarta.servlet.error.request_uri"));') + main(`for (boolean errors : new boolean[]{false, true}) {
    try (Server server = new Server().add("/blad404", new NotFoundServlet())) {
        ErrorPage page = new ErrorPage();
        page.setErrorCode(404);
        page.setLocation("/blad404");
        server.context.addErrorPage(page);
        FilterDef definition = new FilterDef();
        definition.setFilterName("naglowek");
        definition.setFilter(new HeaderFilter());
        server.context.addFilterDef(definition);
        FilterMap map = new FilterMap();
        map.setFilterName("naglowek");
        map.addURLPattern("/*");
        if (errors) map.setDispatcher("ERROR");
        server.context.addFilterMap(map);
        server.start();
        HttpResponse<String> response = server.send("GET", "/smok");
        System.out.println(response.statusCode() + " " + response.body() + ", filtr: " + response.headers().firstValue("X-Filtr").orElse("nie działał"));
    }
}
// 404 nie ma /smok, filtr: nie działał; 404 nie ma /smok, filtr: ERROR`) },
    27: { prompt: 'Zatrzymaj start aplikacji, gdy filtr ochrony nie ma ustawionego klucza. Pokaż, że błąd w init() filtra wyłącza wszystkie strony, i wyjaśnij, czemu to dobrze.', hint: 'GenericFilter ma init() bez parametru. Stan aplikacji: server.context.getState().', solution: imp(...S_IMP, ...FILTR_IMP.slice(1)) + SERWER + `static void protect(Server server, String key) {
    FilterDef definition = new FilterDef();
    definition.setFilterName("ochrona");
    definition.setFilter(new ProtectFilter());
    if (key != null) definition.addInitParameter("klucz", key);
    server.context.addFilterDef(definition);
    FilterMap map = new FilterMap();
    map.setFilterName("ochrona");
    map.addURLPattern("/admin/*");
    server.context.addFilterMap(map);
}

` + FL('ProtectFilter', `if (!key.equals(request.getHeader("X-Klucz"))) {
    response.sendError(HttpServletResponse.SC_FORBIDDEN);
    return;
}
chain.doFilter(request, response);`, `private String key;

@Override
public void init() throws ServletException {
    key = getInitParameter("klucz");
    if (key == null || key.length() < 8) throw new ServletException("ochrona: brak klucza");
}`) + OK + main(`for (String key : new String[]{null, "dlugi-klucz"}) {
    try (Server server = new Server().add("/", new PageServlet()).add("/admin/panel", new PageServlet())) {
        protect(server, key);
        server.start();
        System.out.println("klucz " + (key != null) + ": aplikacja " + server.context.getState().isAvailable()
                + ", / " + server.send("GET", "/").statusCode() + ", /admin/panel " + server.send("GET", "/admin/panel").statusCode());
    }
}
// false: aplikacja false, 404, 404; true: aplikacja true, 200, 403
// Panel bez ochrony byłby gorszy niż sklep, który się nie uruchomił.`) },
    28: { prompt: 'Sprawdź wzorce /konto/*, *.png, /login i /* dla kilku adresów. Napisz matches(wzorzec, ścieżka) i porównaj wynik z Tomcatem.', hint: '/konto/* pasuje też do samego /konto, ale nie do /kontowy.', solution: imp(...F_ALL, LI) + SERWER + FILTR + `static boolean matches(String pattern, String path) {
    if (pattern.equals("/*")) return true;
    if (pattern.endsWith("/*")) {
        String prefix = pattern.substring(0, pattern.length() - 2);
        return path.equals(prefix) || path.startsWith(prefix + "/");
    }
    if (pattern.startsWith("*.")) return path.substring(path.lastIndexOf('/') + 1).endsWith(pattern.substring(1));
    return path.equals(pattern);
}

` + FL('MarkFilter', `response.setHeader("X-Filtr", "tak");
chain.doFilter(request, response);`) + OK + main(`List<String> paths = List.of("/konto", "/konto/dane", "/kontowy", "/img/logo.png", "/login", "/login/nowy");
int different = 0;
for (String pattern : List.of("/konto/*", "*.png", "/login", "/*")) {
    StringBuilder matched = new StringBuilder();
    try (Server server = new Server().add("/", new PageServlet())) { // "/" obsługuje wszystkie adresy
        filter(server, "znak", new MarkFilter(), pattern);
        server.start();
        for (String path : paths) {
            boolean real = server.send("GET", path).headers().firstValue("X-Filtr").isPresent();
            if (real) matched.append(path).append(" ");
            if (real != matches(pattern, path)) different++;
        }
    }
    System.out.println(pattern + ": " + matched);
}
System.out.println("różnic: " + different); // 0
// /konto/*: /konto i /konto/dane; *.png: /img/logo.png; /login: tylko /login; /*: wszystkie`) },
    29: { prompt: 'Udowodnij, że filtr jest jeden dla wszystkich: pole user miesza osoby przy dwóch żądaniach naraz. Zatrzymaj Alę w połowie i wpuść Olka. Napraw atrybutem żądania.', hint: 'CountDownLatch: Ala czeka w serwlecie, aż Olek skończy.', solution: imp(...F_ALL, 'util.concurrent.CompletableFuture', 'util.concurrent.CountDownLatch', 'util.concurrent.TimeUnit') + SERWER + FILTR + CALL + `static CountDownLatch alaInside, olekDone;

` + FL('UserFilter', `user = request.getHeader("X-Test-User"); // wspólne pole
request.setAttribute("user", user); // osobne dla żądania
chain.doFilter(request, response);`, 'volatile String user;') + `static class PageServlet extends HttpServlet {
    private final UserFilter filter;

    PageServlet(UserFilter filter) {
        this.filter = filter;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (request.getAttribute("user").equals("Ala")) {
            alaInside.countDown();
            try {
                olekDone.await(5, TimeUnit.SECONDS); // w tym czasie wchodzi Olek
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
        response.getWriter().print("pole: " + filter.user + ", atrybut: " + request.getAttribute("user"));
    }
}

` + main(`alaInside = new CountDownLatch(1);
olekDone = new CountDownLatch(1);
UserFilter users = new UserFilter();
try (Server server = new Server().add("/", new PageServlet(users))) {
    filter(server, "osoba", users, "/*");
    server.start();
    CompletableFuture<String> ala = CompletableFuture.supplyAsync(() -> {
        try {
            return call(server, "GET", "/", "", "X-Test-User", "Ala").body();
        } catch (IOException | InterruptedException e) {
            throw new IllegalStateException(e);
        }
    });
    alaInside.await(5, TimeUnit.SECONDS);
    call(server, "GET", "/", "", "X-Test-User", "Olek");
    olekDone.countDown();
    System.out.println("Ala widzi " + ala.join()); // pole: Olek, atrybut: Ala
}`) },
    30: { prompt: 'Złóż łańcuch dla /api/*: numer żądania, dziennik z obsługą błędów, limit, klucz. Sprawdź sukces, brak klucza, przekroczony limit i wyjątek. Każda odpowiedź ma mieć numer.', hint: 'Numer i dziennik na zewnątrz, by widziały też odmowy. Filtry możesz zapisać jako osobne małe klasy.', solution: imp(...F_ALL, AI, LI) + SERWER + FILTR + CALL + FL('IdFilter', `String id = "Z" + next.incrementAndGet();
request.setAttribute("id", id);
response.setHeader("X-Request-Id", id);
chain.doFilter(request, response);`, 'private final AtomicInteger next = new AtomicInteger();') + FL('LogFilter', `try {
    chain.doFilter(request, response);
} catch (RuntimeException e) {
    if (response.isCommitted()) throw e;
    response.resetBuffer(); // treść od nowa, nagłówek z numerem zostaje
    response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
    response.getWriter().print("blad " + request.getAttribute("id"));
} finally {
    System.out.println("dziennik: " + request.getAttribute("id") + " " + request.getServletPath() + " " + response.getStatus());
}`) + FL('LimitFilter', `if (count.incrementAndGet() > 4) {
    response.setStatus(429);
    return;
}
chain.doFilter(request, response);`, 'private final AtomicInteger count = new AtomicInteger(); // w ćwiczeniu jeden wspólny licznik') + FL('KeyFilter', `if (!"k7".equals(request.getHeader("X-Api-Key"))) {
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
chain.doFilter(request, response);`) + OK + get('BrokenServlet', 'throw new IllegalStateException("awaria");', '') + main(`try (Server server = new Server().add("/api/ceny", new PageServlet()).add("/api/zle", new BrokenServlet())) {
    filter(server, "numer", new IdFilter(), "/api/*");
    filter(server, "dziennik", new LogFilter(), "/api/*");
    filter(server, "limit", new LimitFilter(), "/api/*");
    filter(server, "klucz", new KeyFilter(), "/api/*");
    server.start();
    for (String[] step : List.of(new String[]{"/api/ceny", "k7"}, new String[]{"/api/ceny", "zly"}, new String[]{"/api/zle", "k7"},
            new String[]{"/api/ceny", "k7"}, new String[]{"/api/ceny", "k7"})) {
        HttpResponse<String> response = call(server, "GET", step[0], "", "X-Api-Key", step[1]);
        System.out.println(response.statusCode() + " " + response.headers().firstValue("X-Request-Id").orElse("brak") + " [" + response.body() + "]");
    }
}
// Z1 200, Z2 401, Z3 500 [blad Z3], Z4 200, Z5 429. Każda z nich ma też wpis w dzienniku.`) },
  },
  quiz: {
    1: Q('C', 'Czym jest filtr?', ['Rodzajem bazy', 'Stroną HTML', 'Kodem, przez który żądanie przechodzi przed serwletem', 'Programem, który usuwa niechciane wiadomości'], 'Widzi też odpowiedź w drodze powrotnej, więc może np. zmierzyć czas.'),
    2: Q('D', 'Do adresu pasują trzy filtry i serwlet /konto. Ile z nich zadziała?', ['Tylko serwlet', 'Tylko pierwszy filtr', 'Serwlet i jeden filtr', 'Wszystkie trzy filtry i serwlet'], 'Serwlet jest wybierany jeden, a filtry układają się w łańcuch.'),
    3: Q('A', 'Które metody ma interfejs Filter?', ['init(), doFilter(), destroy()', 'doGet(), doPost(), doPut()', 'open(), read(), close()', 'start(), filter(), stop() oraz restart()'], 'init() i destroy() mają puste wersje domyślne, więc zwykle piszesz tylko doFilter().'),
    4: Q('D', 'Co przepuszcza żądanie dalej?', ['return', 'response.next()', 'request.forward()', 'chain.doFilter(request, response)'], 'Dalej to następny filtr, a za ostatnim serwlet.'),
    5: Q('B', 'Filtr nie wywołał chain.doFilter() i nic nie ustawił. Co zobaczy klient?', ['Stronę serwletu', 'Pustą odpowiedź 200', 'Kod 404', 'Pytanie o powtórzenie żądania'], 'Serwlet nie ruszył. Przy odmowie zawsze ustaw kod, np. 401 lub 403.'),
    6: Q('A', 'Jaki jest typowy układ filtra?', ['Kod przed, doFilter(), kod po', 'doFilter(), destroy(), init()', 'doGet(), doFilter()', 'Dwa razy doFilter(), aby mieć pewność'], 'Kod przed widzi żądanie, a kod po gotową odpowiedź.'),
    7: Q('C', 'Czego potrzeba do rejestracji filtra w embedded Tomcat?', ['Tylko klasy', 'Pliku HTML', 'FilterDef i FilterMap', 'Osobnego portu dla każdego filtra'], 'Definicja mówi, co to za filtr, a mapowanie, dla jakich adresów. Najpierw dodaj definicję.'),
    8: Q('A', 'Filtry A, B, C. W jakiej kolejności działa kod po doFilter()?', ['C, B, A', 'A, B, C', 'Losowej', 'Wszystkie trzy w tej samej chwili'], 'Wywołania są zagnieżdżone: C kończy się pierwszy, a A na końcu.'),
    9: Q('A', 'Jak filtr zatrzymuje niezalogowanego klienta?', ['Ustawia odpowiedź i robi return', 'Wywołuje doFilter() z null', 'Zamyka serwer', 'Usuwa serwlet z pamięci na czas żądania'], 'Np. sendRedirect() na stronę logowania. Bez return kod pójdzie dalej.'),
    10: Q('B', 'Po co HttpServletRequestWrapper?', ['Do rysowania ramek', 'Żeby podmienić to, co odczyta serwlet', 'Do szyfrowania sieci', 'Żeby wysłać żądanie na inny serwer'], 'Nadpisujesz np. getParameter(), a opakowanie przekazujesz do doFilter().'),
    11: QF('D', 'Co pokaże konsola po GET /a?', ['przed po strona', 'strona przed po', 'przed strona', 'przed strona po'], 'Serwlet działa w środku wywołania doFilter().', [{ b: 'System.out.print("przed ");\nchain.doFilter(request, response);\nSystem.out.print("po");' }], 'System.out.print("strona ");', { co: 'konsola' }),
    12: QF('C', 'Filtry zarejestrowano w kolejności First, Second. Co pokaże konsola?', ['1 1 2 2', '2 1 1 2', '1 2 2 1', '1 2 1 2'], 'Kto wszedł pierwszy, wychodzi ostatni.', [{ b: 'System.out.print("1 ");\nchain.doFilter(request, response);\nSystem.out.print("1");' }, { b: 'System.out.print("2 ");\nchain.doFilter(request, response);\nSystem.out.print("2 ");' }], 'response.getWriter().print("ok");', { co: 'konsola' }),
    13: QF('C', 'Co dostanie klient po GET /a?', ['ok', 'Kod 404', 'Pustą stronę', 'null'], 'Zabrakło chain.doFilter(), więc serwlet niczego nie napisał. Kod nadal wynosi 200.', [{ b: 'response.setHeader("X-Test", "1");' }], 'response.getWriter().print("ok");', { ocz: '' }),
    14: QF('A', 'Jaki kod dostanie GET /a bez nagłówka X-Klucz?', ['401', '200', '404', '500'], 'Filtr ustawił kod i zakończył pracę, więc serwlet się nie uruchomił.', [{ b: 'if (request.getHeader("X-Klucz") == null) {\n    response.setStatus(401);\n    return;\n}\nchain.doFilter(request, response);' }], 'response.getWriter().print("ok");', { co: 'kod' }),
    15: QF('D', 'Co pokaże konsola po GET /a bez nagłówka X-Klucz?', ['nic', '401', 'odmowa', 'przelew'], 'Brakuje return. Klient widzi 401, a przelew i tak się wykonał.', [{ b: 'if (request.getHeader("X-Klucz") == null) response.setStatus(401);\nchain.doFilter(request, response);' }], 'System.out.println("przelew");', { co: 'konsola' }),
    16: QF('C', 'Co dostanie klient po GET /a?', ['x', 'Kod 500', 'xx', 'Kod 409'], 'Drugie doFilter() uruchamia serwlet jeszcze raz. Przy zamówieniu powstałyby dwa.', [{ b: 'chain.doFilter(request, response);\nchain.doFilter(request, response);' }], 'response.getWriter().print("x");'),
    17: QF('A', 'Co odpowie GET /a?', ['Ala', 'null', 'user', 'Kod 500'], 'Atrybut żądania to najprostszy sposób, by filtr przekazał coś serwletowi.', [{ b: 'request.setAttribute("user", "Ala");\nchain.doFilter(request, response);' }], 'response.getWriter().print(request.getAttribute("user"));'),
    18: QF('B', 'Co będzie w nagłówku X-Test po GET /a?', ['tak', 'brak', 'null', 'x'], 'flushBuffer() wysłał nagłówki, zanim filtr odzyskał sterowanie.', [{ b: 'chain.doFilter(request, response);\nresponse.setHeader("X-Test", "tak");' }], 'response.getWriter().print("x");\nresponse.flushBuffer();', { co: 'naglowek:X-Test' }),
    19: QF('D', 'Jaki kod dostanie GET /a?', ['200', '500', '404', '503'], 'Filtr złapał wyjątek i sam ustawił odpowiedź.', [{ b: 'try {\n    chain.doFilter(request, response);\n} catch (IllegalStateException e) {\n    response.setStatus(503);\n}' }], 'throw new IllegalStateException("baza");', { co: 'kod' }),
    20: QF('B', 'Co pokaże konsola po GET /a?', ['start koniec', 'start', 'koniec', 'nic'], 'Wyjątek przerwał filtr zaraz za doFilter(). Do pomiarów użyj finally.', [{ b: 'System.out.print("start ");\nchain.doFilter(request, response);\nSystem.out.print("koniec");' }], 'throw new IllegalStateException("baza");', { co: 'konsola' }),
    21: QF('C', 'Co pokaże konsola po GET /a?', ['nic', 'start', 'start koniec', 'koniec'], 'finally działa także po wyjątku, więc pomiar czasu nie zginie.', [{ b: 'System.out.print("start ");\ntry {\n    chain.doFilter(request, response);\n} finally {\n    System.out.print("koniec");\n}' }], 'throw new IllegalStateException("baza");', { co: 'konsola' }),
    22: QF('A', 'Filtr jest zmapowany na /konto/*. Co pokaże konsola po GET /a?', ['strona', 'filtr strona', 'filtr', 'nic'], 'Adres /a nie pasuje do wzorca, więc filtr milczy.', [{ w: '/konto/*', b: 'System.out.print("filtr ");\nchain.doFilter(request, response);' }], 'System.out.print("strona");', { co: 'konsola' }),
    23: QF('B', 'Klient wysyła GET /a?imie=Ala. Co dostanie?', ['Ala', 'ALA', 'null', 'imie'], 'Opakowanie zmieniło wynik getParameter(). Serwlet o tym nie wie.', [{ b: 'chain.doFilter(new HttpServletRequestWrapper(request) {\n    @Override\n    public String getParameter(String name) {\n        String value = super.getParameter(name);\n        return value == null ? null : value.toUpperCase();\n    }\n}, response);' }], 'response.getWriter().print(request.getParameter("imie"));', { z: ['GET /a?imie=Ala'] }),
    24: QF('C', 'Filtry w kolejności First, Second. Co pokaże konsola po GET /a?', ['1 2 strona', '1 strona', '1', '2'], 'Pierwszy filtr nie przepuścił żądania, więc drugi i serwlet nie ruszyły.', [{ b: 'System.out.print("1 ");\nresponse.setStatus(403);' }, { b: 'System.out.print("2 ");\nchain.doFilter(request, response);' }], 'System.out.print("strona");', { co: 'konsola' }),
    25: QF('A', 'GET /a wysłano dwa razy. Co dostanie klient na końcu?', ['2', '1', '0', 'null'], 'Filtr to jeden obiekt dla wszystkich żądań, więc wspólny licznik działa.', [{ p: 'private final AtomicInteger count = new AtomicInteger();', b: 'request.setAttribute("n", count.incrementAndGet());\nchain.doFilter(request, response);' }], 'response.getWriter().print(request.getAttribute("n"));', { z: ['GET /a', 'GET /a'] }),
    26: QF('B', 'Co odpowie GET /a?', ['ok', 'ok!', '!ok', '!'], 'Krótka strona czeka jeszcze w buforze, więc filtr może coś dopisać na końcu.', [{ b: 'chain.doFilter(request, response);\nresponse.getWriter().print("!");' }], 'response.getWriter().print("ok");'),
    27: Q('C', 'Co wypisze:', ['true true', 'false false', 'true false', 'false true'], 'Sam początek tekstu nie wystarczy: /kontowy to inna strona. Liczy się ukośnik.', PR('String prefix = "/konto";\nfor (String path : List.of("/konto/dane", "/kontowy")) {\n    System.out.print((path.equals(prefix) || path.startsWith(prefix + "/")) + " ");\n}')),
    28: Q('B', 'Co wypisze:', ['A B C', 'C B A', 'A C B', 'B A C'], 'Tak samo zagnieżdżone są filtry: wypis następuje dopiero po powrocie z wnętrza.', PR('Runnable servlet = () -> { };\nRunnable c = () -> { servlet.run(); System.out.print("C "); };\nRunnable b = () -> { c.run(); System.out.print("B "); };\nRunnable a = () -> { b.run(); System.out.print("A"); };\na.run();')),
    29: Q('C', 'Co wypisze:', ['true', 'null', 'false', 'wyjątek'], 'Nie ma go na liście, więc przeglądarka nie pokaże mu odpowiedzi. Listę porównuj dokładnie, bez contains() na tekście.', PR('Set<String> allowed = Set.of("https://sklep.example");\nSystem.out.println(allowed.contains("https://sklep.example.zly.pl"));')),
    30: Q('D', 'Co wypisze:', ['200 200 200', '429 200 200', '200 429 429', '200 200 429'], 'Limit 2 przepuszcza dwa żądania, a trzecie dostaje odmowę.', PR('int count = 0;\nfor (int i = 0; i < 3; i++) {\n    count++;\n    System.out.print((count > 2 ? 429 : 200) + " ");\n}')),
    31: Q('B', 'Czy /konto/* pasuje do samego /konto?', ['Nie', 'Tak', 'Tylko z ukośnikiem na końcu', 'Tylko wtedy, gdy klient jest zalogowany'], 'Pasuje do /konto i wszystkiego pod nim. Do /kontowy już nie.'),
    32: Q('D', 'Filtr na /konto (bez gwiazdki). Czego nie ochroni?', ['/konto', '/konto?x=1', '/konto w POST', '/konto/dane'], 'Bez /* wzorzec oznacza dokładnie jeden adres. Częsta luka w ochronie.'),
    33: Q('A', 'Filtr po nazwie serwletu zarejestrowano przed filtrem /*. Który ruszy pierwszy?', ['Filtr /*', 'Filtr po nazwie', 'Losowy', 'Oba naraz, w dwóch osobnych wątkach'], 'Najpierw idą wszystkie dopasowane po adresie, potem dopasowane po nazwie.'),
    34: Q('C', 'Co ustala kolejność dwóch filtrów po adresie w web.xml?', ['Alfabet', 'Długość wzorca', 'Kolejność elementów filter-mapping', 'Rozmiar pliku klasy na dysku serwera'], 'Dokładniejszy wzorzec nie ma pierwszeństwa, inaczej niż przy serwletach.'),
    35: Q('D', 'Dwa filtry mają tylko @WebFilter. Który będzie pierwszy?', ['Ten z krótszą nazwą', 'Nowszy', 'Ten z init()', 'Standard tego nie określa'], 'Gdy kolejność jest ważna, ustaw ją w web.xml lub kodzie.'),
    36: Q('A', 'Gdzie w łańcuchu postawić filtr numeru żądania?', ['Na początku', 'Na końcu', 'Po serwlecie', 'Tylko na stronach błędów'], 'Wtedy numer mają też odmowy i błędy z następnych filtrów.'),
    37: Q('A', 'Limit żądań czy sprawdzanie hasła: co najpierw?', ['Limit', 'Hasło', 'Bez znaczenia', 'Oba w jednym warunku na końcu'], 'Sprawdzenie hasła celowo trwa długo. Bez limitu robot zajmie nim cały procesor.'),
    38: Q('B', 'Filtr błędów jest za filtrem logowania. Czego nie złapie?', ['Wyjątku serwletu', 'Wyjątku z filtra logowania', 'Niczego', 'Wyjątku z filtrów stojących za nim'], 'Łapie tylko to, co dzieje się wewnątrz jego doFilter(). Postaw go na zewnątrz.'),
    39: Q('D', 'Filtr ma pole private String user. Co grozi?', ['Błąd kompilacji', 'Wolny start', 'Nic', 'Klient dostanie dane innej osoby'], 'Jeden obiekt obsługuje wiele wątków. Dane żądania trzymaj w jego atrybutach.'),
    40: Q('B', 'Ile obiektów jednego filtra tworzy serwer?', ['Jeden na żądanie', 'Jeden na rejestrację', 'Jeden na sesję', 'Tyle, ile jest wątków w puli'], 'init() działa raz, a doFilter() wiele razy naraz.'),
    41: Q('B', 'Kiedy działa init() filtra?', ['Przy pierwszym kliencie', 'Przy starcie aplikacji', 'Przed każdym żądaniem', 'Po zakończeniu pierwszej sesji'], 'Inaczej niż serwlet, filtr nie czeka na pierwsze żądanie.'),
    42: Q('B', 'init() filtra rzuca wyjątek. Co z aplikacją?', ['Działa bez filtra', 'Nie uruchomi się', 'Spróbuje za minutę', 'Wyłączy tylko strony z tym wzorcem'], 'To bezpieczne: lepiej brak strony niż panel bez ochrony.'),
    43: Q('A', 'Serwlet robi forward() na /nowy. Czy domyślny filtr /nowy zadziała?', ['Nie', 'Tak', 'Tylko dla POST', 'Tak, ale dopiero po odpowiedzi'], 'Domyślnie filtr pilnuje tylko żądań z zewnątrz. Dodaj dispatcher FORWARD.'),
    44: Q('B', 'Filtr ma REQUEST i FORWARD, a dziennik pokazuje podwójne wpisy. Jak to naprawić?', ['Usunąć dziennik', 'Zaznaczyć w atrybucie, że żądanie już policzono', 'Skrócić adres', 'Wywołać doFilter() dwa razy, by się wyrównało'], 'Tak działa OncePerRequestFilter ze Springa.'),
    45: Q('A', 'Własna strona 404 nie ma nagłówków z filtra. Czemu?', ['Mapowanie nie obejmuje ERROR', '404 nie może mieć nagłówków', 'Przeglądarka je usunęła', 'Filtry działają wyłącznie dla kodu 200'], 'Strona błędu to osobne przejście. Dodaj <dispatcher>ERROR</dispatcher>.'),
    46: Q('B', 'Filtr przeczytał getInputStream(). Co dostanie serwlet?', ['To samo', 'Pustą treść', 'Kopię', 'Treść zapisaną w sesji klienta'], 'Strumień czyta się raz. Zachowaj bajty i podaj je w opakowaniu żądania.'),
    47: Q('A', 'Filtr ustawia UTF-8, a polskie znaki dalej są zepsute. Co sprawdzisz?', ['Czy wcześniejszy filtr nie czytał parametrów', 'Kolor strony', 'Rozmiar bazy', 'Czy serwer stoi w Polsce'], 'Pierwszy getParameter() czyta cały formularz i kodowania nie da się już zmienić.'),
    48: Q('B', 'Nadpisałeś tylko getParameter(). Co nadal pokaże stare wartości?', ['Nic', 'getParameterValues() i getParameterMap()', 'getMethod()', 'Nagłówek User-Agent przeglądarki'], 'Opakowanie musi być spójne, bo frameworki czytają zwykle mapę.'),
    49: Q('A', 'Opakowanie odpowiedzi podmienia getWriter(). Co je ominie?', ['Serwlet używający getOutputStream()', 'Serwlet z jednym zdaniem', 'Metoda GET', 'Każda strona, która ma polskie znaki'], 'Obsłuż obie drogi, inaczej obrazek trafi do klienta z pominięciem filtra.'),
    50: Q('D', 'Filtr zbiera całą odpowiedź w pamięci. Kiedy to zły pomysł?', ['Dla krótkiej strony', 'Dla JSON 2 KB', 'Nigdy', 'Przy pobieraniu pliku 2 GB'], 'Pamięć się skończy, a klient długo nie zobaczy ani bajtu.'),
    51: Q('C', 'Filtr zmienił tekst strony, a przeglądarka ucina koniec. Co jest źle?', ['Kod 200', 'Metoda GET', 'Content-Length ze starej długości', 'Za krótka nazwa filtra w web.xml'], 'Po zmianie treści policz bajty od nowa.'),
    52: Q('B', 'Kompresja gzip w filtrze. Który nagłówek powie o tym przeglądarce?', ['Accept: gzip', 'Content-Encoding: gzip', 'Content-Type: gzip', 'X-Zip: true'], 'Dodaj też Vary: Accept-Encoding, by pośrednik nie dał paczki komuś, kto jej nie rozpakuje.'),
    53: Q('C', 'Czego nie warto kompresować gzipem?', ['HTML', 'CSS', 'Zdjęcia JPG', 'Długiej odpowiedzi w formacie JSON'], 'JPG jest już skompresowany. Stracisz tylko czas procesora.'),
    54: Q('A', 'Filtr CORS wpisuje do odpowiedzi każdy przysłany Origin. Co grozi?', ['Każda strona odczyta dane zalogowanego klienta', 'Nic', 'Wolniejszy HTML', 'Przeglądarka zablokuje własną stronę'], 'Porównaj Origin z listą. Szczególnie gdy pozwalasz wysyłać ciasteczka.'),
    55: Q('C', 'Czy CORS chroni API przed programem curl?', ['Tak', 'Tak, przez HTTPS', 'Nie, pilnuje go tylko przeglądarka', 'Tak, jeśli filtr stoi na pierwszym miejscu'], 'curl dostanie odpowiedź. Ochroną jest logowanie lub klucz.'),
    56: Q('A', 'Co przeglądarka wysyła przed PUT z innej strony?', ['Zapytanie wstępne OPTIONS', 'Dwa razy PUT', 'Hasło', 'GET po ikonę strony i arkusz stylów'], 'Filtr odpowiada na nie sam, przed sprawdzaniem logowania, bo nie ma w nim ciasteczek.'),
    57: Q('C', 'Czemu filtr CSRF przepuszcza GET?', ['GET jest szyfrowany', 'Bo GET jest rzadki', 'GET nie powinien niczego zmieniać', 'Bo formularz nie potrafi wysłać GET'], 'Jeśli masz /usun?id=7 przez GET, ochrona go nie obejmie. Zmień na POST.'),
    58: Q('A', 'Filtr ufa nagłówkowi X-User. Co zrobi obcy?', ['Wpisze tam admin', 'Nic', 'Zobaczy błąd 404', 'Będzie musiał najpierw zgadnąć hasło'], 'Nagłówki pisze klient. Osobę bierz z sesji albo sprawdzonego tokenu.'),
    59: Q('C', 'Kiedy można ufać X-Forwarded-For?', ['Zawsze', 'Nigdy', 'Gdy ustawia go własny pośrednik, a wejście obok jest zamknięte', 'Gdy klient używa nowej przeglądarki'], 'Inaczej robot wpisze co chwilę inny adres i ominie limit.'),
    60: Q('D', 'Filtr sprawdza getRequestURI().equals("/admin"). Jak to obejść?', ['Nie da się', 'Wysłać GET', 'Zmienić przeglądarkę', 'Np. /admin;x=1, który trafia do tego samego serwletu'], 'Surowy adres ma dodatki. Użyj wzorca filtra i getServletPath().'),
    61: Q('B', 'Co jest bezpieczniejsze?', ['Lista chronionych adresów', 'Lista publicznych, reszta chroniona', 'Brak listy', 'Sprawdzanie logowania tylko w JavaScripcie'], 'Nowa strona jest wtedy chroniona od razu, nawet gdy ktoś zapomni ją dopisać.'),
    62: Q('C', 'Filtr logowania obejmuje też /login. Co zobaczy gość?', ['Formularz', 'Kod 404', 'Pętlę przekierowań', 'Stronę konta ostatnio zalogowanej osoby'], '/login odsyła na /login. Dodaj wyjątek dla logowania i plików CSS.'),
    63: Q('D', 'Filtr wie, że Ala jest zalogowana. Kto sprawdzi, czy zamówienie 7 jest jej?', ['Filtr', 'Przeglądarka', 'Nikt nie musi', 'Usługa zamówień'], 'Filtr nie zna zamówienia. Zapytanie z numerem osoby załatwia to najpewniej.'),
    64: Q('C', 'Gdzie nie umieszczać liczenia rabatu?', ['W usłudze', 'W teście', 'W filtrze', 'W klasie, która liczy cenę koszyka'], 'Filtr jest dla spraw wspólnych. Rabat ukryty w filtrze trudno znaleźć.'),
    65: Q('B', 'Czego nie zapisywać w filtrze dziennika?', ['Kodu odpowiedzi', 'Haseł i tokenów z parametrów', 'Czasu', 'Metody i ścieżki żądania'], 'Dziennik czyta wiele osób i długo się go trzyma.'),
    66: Q('A', 'Do czego służy numer żądania w dzienniku?', ['Do znalezienia wszystkich wpisów jednego żądania', 'Do logowania', 'Do liczenia pieniędzy', 'Do wybierania koloru strony dla klienta'], 'Klient podaje numer z komunikatu, a Ty widzisz całą historię.'),
    67: Q('C', 'ThreadLocal z osobą bez remove(). Co może się stać?', ['Nic', 'Osoba zniknie za wcześnie', 'Następny klient tego wątku zobaczy cudze dane', 'Serwer utworzy drugi wątek dla tej osoby'], 'Wątki wracają do puli. Czyść w finally.'),
    68: Q('A', 'Filtr błędów, a połowa strony już wyszła. Co zrobić z wyjątkiem?', ['Rzucić dalej, by połączenie się zerwało', 'Dopisać stronę błędu', 'Ustawić kod 500', 'Wysłać klientowi drugą połowę z pamięci'], 'Kodu nie da się już zmienić. Zerwanie powie klientowi, że dane są niepełne.'),
    69: Q('B', 'Czym różni się response.reset() od resetBuffer()?', ['Niczym', 'reset() usuwa też nagłówki i kod', 'resetBuffer() zamyka serwer', 'reset() działa po wysłaniu odpowiedzi'], 'Jeśli numer żądania ma zostać w nagłówku, użyj resetBuffer().'),
    70: Q('D', 'Filtr mierzy czas 5 ms, a klient czeka 3 sekundy. Gdzie szukać?', ['W filtrze', 'W serwlecie', 'W web.xml', 'W sieci, kolejce wątków lub przeglądarce'], 'Filtr widzi tylko czas od wejścia do łańcucha. Czekania na wolny wątek nie zobaczy.'),
    71: Q('B', 'Adresu /smok nie obsługuje żaden serwlet, nawet domyślny. Czy filtr /* zadziała?', ['Tak', 'W embedded Tomcat nie', 'Tylko dla GET', 'Tak, ale otrzyma pusty obiekt żądania'], 'Zwykła aplikacja ma DefaultServlet pod „/”, więc tam filtr działa też dla 404.'),
    72: Q('D', 'Co daje HttpFilter w porównaniu z Filter?', ['Szybkość', 'Szyfrowanie', 'Automatyczną kolejność', 'Typy HTTP bez rzutowania'], 'Dostajesz od razu HttpServletRequest i HttpServletResponse.'),
    73: Q('C', 'Kiedy filtr może być lambdą?', ['Nigdy', 'Tylko w Springu', 'Gdy wystarcza doFilter()', 'Gdy ma co najmniej trzy parametry startowe'], 'init() i destroy() mają wersje domyślne, więc zostaje jedna metoda do napisania.'),
    74: Q('D', 'Jak podać filtrowi limit bez zmiany kodu?', ['W nazwie klasy', 'W ciasteczku', 'W adresie', 'Parametrem init-param filtra'], 'Odczytasz go w init() przez getInitParameter().'),
    75: Q('D', 'Czym w Springu jest FilterRegistrationBean?', ['Bazą danych', 'Testem', 'Serwletem', 'Rejestracją filtra ze wzorcem i kolejnością'], 'setOrder() ustala miejsce w łańcuchu, a addUrlPatterns() adresy.'),
    76: Q('A', 'Jak działa Spring Security w aplikacji webowej?', ['Jako filtr z własnym łańcuchem filtrów', 'Jako arkusz CSS', 'Jako osobny serwer', 'Jako dodatek do przeglądarki klienta'], 'Dlatego odmowa pada, zanim ruszy kontroler.'),
    77: Q('C', 'Filtr czy HandlerInterceptor w Springu: co zna metodę kontrolera?', ['Filtr', 'Oba tak samo', 'Interceptor', 'Żaden, zna ją tylko przeglądarka'], 'Filtr działa wcześniej i widzi także żądania, które nie trafią do Springa.'),
    78: Q('C', 'Filtr oznaczono @Component i dodano też ręcznie. Skutek?', ['Nie ruszy', 'Szybsza strona', 'Może zadziałać dwa razy', 'Spring usunie obie wersje przy starcie'], 'Np. limit policzy każde żądanie podwójnie. Zostaw jedną rejestrację.'),
    79: Q('D', 'Test filtra: co sprawdzić poza kodem odpowiedzi?', ['Kolor', 'Długość klasy', 'Nazwę pakietu', 'Czy łańcuch został wywołany'], '401 z wykonanym przelewem to najgorszy rodzaj zielonego testu.'),
    80: Q('D', 'Jak najprościej udać FilterChain w teście?', ['Uruchomić Tomcata', 'Napisać trzy serwlety', 'Skopiować klasę z serwera', 'Lambdą, która liczy wywołania'], 'FilterChain ma jedną metodę. Mockito też da radę.'),
    81: Q('B', 'Filtr pobiera osobę z bazy przy każdym obrazku. Co poprawić?', ['Dodać drugi filtr', 'Zawęzić wzorzec lub pominąć pliki', 'Zwiększyć obrazki', 'Przenieść bazę na komputer klienta'], 'Strona z 50 obrazkami to 50 zbędnych zapytań.'),
    82: Q('A', 'Filtr na /* robi coś wolnego przez 200 ms. Jaki jest skutek?', ['Każda strona i plik są wolniejsze o 200 ms', 'Tylko pierwsza strona zwolni', 'Żaden', 'Zwolnią tylko strony osób zalogowanych'], 'Filtry mnożą koszt przez liczbę żądań. Mierz je osobno.'),
    83: Q('B', 'Kod odmowy limitu żądań to…', ['403', '429', '500', '302 na stronę główną'], 'Dodaj Retry-After, żeby klient wiedział, kiedy spróbować znowu.'),
    84: Q('A', 'Dlaczego nagłówki bezpieczeństwa dodaje filtr, a nie każdy serwlet?', ['Jedno miejsce i nikt nie zapomni', 'Serwlet nie umie nagłówków', 'Filtr jest szybszy', 'Przeglądarka wymaga ich od filtra'], 'Nowa strona dostaje je bez żadnej zmiany.'),
    85: Q('C', 'Strona ma no-store z filtra, a serwlet ustawia max-age. Co wygra?', ['Filtr', 'Oba się połączą', 'Późniejszy setHeader()', 'Zawsze wartość z krótszym czasem'], 'Filtr ustawił nagłówek wcześniej, więc serwlet go nadpisze. Umów się, kto decyduje.'),
    86: Q('D', 'W łańcuchu jest 12 filtrów, a odpowiedź 403. Jak znaleźć winnego?', ['Zgadywać', 'Usunąć wszystkie', 'Zmienić przeglądarkę', 'Sprawdzić dziennik, w którym każda odmowa ma powód'], 'Zapisuj: który filtr, jaki powód i numer żądania.'),
    87: Q('D', 'Administrator testuje, czy panel jest chroniony. Co powinien wysłać?', ['GET /', 'GET /admin po zalogowaniu', 'Nic', 'Żądania bez logowania na /admin, /admin/x i POST'], 'Ochrona musi działać dla wszystkich adresów i metod, a nie tylko dla linku z menu.'),
    88: Q('D', 'security-constraint obejmuje tylko GET i POST. Co z PUT?', ['Też chroniony', 'Zabroniony', 'Zamieni się w POST', 'Przejdzie bez ochrony'], 'Podobna luka powstaje w filtrze, który sprawdza getMethod().equals("POST").'),
    89: Q('D', 'Filtr przekierowuje na https:// + nagłówek Host. Co jest ryzykiem?', ['Brak portu', 'Zbyt długi adres', 'Nic', 'Klient może podać obcy host'], 'Host pisze klient. Weź nazwę z ustawień.'),
    90: Q('A', 'Czemu 308 zamiast 301 przy przejściu na HTTPS?', ['Zachowuje metodę POST', 'Jest krótszy', 'Działa bez Location', 'Przeglądarka go nie zapamięta'], 'Przy 301 wiele klientów zamieni POST na GET i zgubi formularz.'),
    91: Q('B', 'Filtr z ustawieniem „przerwa” ma nie psuć monitoringu. Co zrobić?', ['Wyłączyć monitoring', 'Przepuścić /zdrowie', 'Zwracać 200 zawsze', 'Dać monitoringowi konto administratora'], 'Inaczej system uzna serwer za martwy i zacznie go uruchamiać od nowa.'),
    92: Q('D', 'Rekrutacja: „czym filtr różni się od serwletu?”', ['Niczym', 'Filtr tworzy HTML', 'Serwlet działa przed filtrem', 'Filtr otacza żądanie, serwlet tworzy odpowiedź'], 'Dodaj: jeden serwlet na adres, a filtrów może być wiele.'),
    93: Q('B', 'Rekrutacja: „jak zatrzymasz żądanie w filtrze?”', ['System.exit()', 'Ustawię odpowiedź i nie wywołam doFilter()', 'Rzucę Error', 'Ustawię kod i wywołam doFilter()'], 'Wspomnij o return. To najczęstsza pomyłka.'),
    94: Q('C', 'Rekrutacja: „do czego użyjesz filtra?”', ['Do liczenia ceny', 'Do rysowania tabeli', 'Logowanie, nagłówki, limity, dziennik', 'Do przechowywania zamówień klientów'], 'To sprawy wspólne dla wielu stron. Ceny i zamówienia zostaw usługom, bo filtr ich nie zna.'),
    95: Q('D', 'Rekrutacja: „w jakiej kolejności działa łańcuch?”', ['Losowo', 'Najpierw serwlet', 'Od końca do początku', 'Tam po kolei, z powrotem odwrotnie'], 'Możesz narysować cebulę: serwlet w środku, filtry jako warstwy.'),
    96: Q('C', 'Które zdanie jest fałszywe?', ['Filtr może zmienić żądanie opakowaniem', 'Brak doFilter() zatrzymuje żądanie', 'Kod 401 sam zatrzymuje dalsze filtry', 'Filtr jest wspólny dla wątków'], 'setStatus() tylko zapisuje liczbę. Zatrzymuje dopiero brak doFilter().'),
    97: Q('C', 'Co sprawdzisz najpierw w cudzym filtrze ochrony?', ['Nazwę', 'Formatowanie', 'Wzorzec adresu i return po odmowie', 'Liczbę komentarzy w pliku i datę'], 'Potem: skąd bierze osobę i czy obejmuje wszystkie metody.'),
    98: Q('A', 'Ułóż dobry łańcuch dla API.', ['Numer, dziennik i błędy, limit, klucz', 'Klucz, numer, dziennik, limit', 'Limit, klucz, dziennik, numer', 'Dziennik na końcu, tuż za serwletem'], 'Dziennik na zewnątrz zobaczy także odmowy limitu i klucza.'),
    99: Q('D', 'Zgłoszenie: „strona biała, kod 200, nic w dzienniku”. Co podejrzewasz?', ['Bazę', 'Klienta', 'Wolną sieć', 'Filtr, który nie wywołał doFilter()'], 'Sprawdź zwłaszcza rzadkie gałęzie if, w których brakuje obu: odpowiedzi i przepuszczenia.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Filtr zastępuje serwlet', 'Bramka: przepuść przez doFilter() albo odpowiedz i wyjdź', 'Każda strona ma własny filtr', 'Kolejność filtrów nie ma znaczenia'], 'Trzeciej możliwości nie ma. Pilnuj tego w każdej gałęzi kodu.'),
  },
  grafiki: [
    { plik: 'q-return', pytania: [15, 14, 79, 96], svg: ['osCzasu', { title: 'Odmowa bez return',
      alt: 'Filtr ustawia 401, ale woła doFilter. Serwlet robi przelew. Klient widzi 401, choć przelew się wykonał.',
      actors: ['filtr', 'serwlet', 'klient'], steps: [{ who: 0, text: 'kod 401', tone: 'vio' }, { who: 0, text: 'doFilter()', tone: 'no' }, { who: 1, text: 'przelew!', tone: 'no' }, { who: 2, text: 'widzi 401', tone: 'net' }], note: 'Jedno słowo return zatrzymałoby wszystko po pierwszym kroku.' }] },
    { plik: 'q-kolejnosc', pytania: [36, 37, 38, 98], svg: ['przeplyw', { title: 'Łańcuch dla API',
      alt: 'Najpierw numer żądania, potem dziennik i błędy, limit, klucz, a na końcu serwlet.',
      steps: [{ code: 'numer', lines: ['mają go też', 'odmowy'], tone: 'net' }, { code: 'dziennik', lines: ['widzi wszystko', 'w środku'], tone: 'vio' }, { code: 'limit', lines: ['tani, zatrzyma', 'robota'], tone: 'host' }, { code: 'klucz', lines: ['droższe', 'sprawdzenie'], tone: 'host' }, { code: 'serwlet', lines: ['tylko dobre', 'żądania'], tone: 'ok' }], note: 'Na zewnątrz to, co ma widzieć wszystko. Potem od taniego do drogiego.' }] },
    { plik: 'q-wzorce', pytania: [31, 32, 22, 60], svg: ['warstwy', { title: 'Co łapie wzorzec?',
      alt: '/konto łapie tylko /konto. /konto/* łapie /konto i /konto/dane, ale nie /kontowy. *.png łapie obrazki. /* łapie wszystko.',
      rows: [{ name: '/konto', desc: 'tylko /konto, a /konto/dane już nie', tag: 'luka', tone: 'no' }, { name: '/konto/*', desc: '/konto, /konto/dane, ale nie /kontowy', tag: 'dobrze', tone: 'ok' }, { name: '*.png', desc: '/logo.png, /img/but.png', tag: 'rozszerzenie', tone: 'net' }, { name: '/*', desc: 'każdy obsługiwany adres', tag: 'wszystko', tone: 'vio' }], note: 'Do adresu może pasować kilka wzorców. Zadziałają wszystkie.' }] },
    { plik: 'q-pole', pytania: [39, 40, 67], svg: ['osCzasu', { title: 'Jedno pole i dwie osoby',
      alt: 'Ala wpisuje się do pola. Olek wpisuje się do tego samego pola. Strona Ali czyta pole i pokazuje Olka.',
      actors: ['Ala', 'Olek'], steps: [{ who: 0, text: 'user=Ala', tone: 'net' }, { who: 1, text: 'user=Olek', tone: 'vio' }, { who: 1, text: 'Olek', tone: 'ok' }, { who: 0, text: 'Olek!', tone: 'no' }], note: 'Atrybut żądania jest osobny dla każdego, więc tego błędu nie ma.' }] },
    { plik: 'q-rodzaje', pytania: [43, 44, 45], svg: ['warstwy', { title: 'Kiedy filtr się uruchamia?',
      alt: 'REQUEST: żądanie od klienta, domyślnie tak. FORWARD: przekazanie wewnątrz serwera, trzeba włączyć. ERROR: strona błędu, trzeba włączyć.',
      rows: [{ name: 'REQUEST', desc: 'klient wpisał adres', tag: 'domyślnie tak', tone: 'ok' }, { name: 'FORWARD', desc: 'serwlet przekazał dalej', tag: 'włącz sam', tone: 'vio' }, { name: 'ERROR', desc: 'własna strona 404 lub 500', tag: 'włącz sam', tone: 'host' }], note: 'Kilka rodzajów naraz oznacza, że jedno żądanie może przejść filtr dwa razy.' }] },
  ],
};
