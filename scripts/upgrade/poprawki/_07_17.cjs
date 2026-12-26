// 07/17 forward i redirect: PRG, flash, metody 303/307, bezpieczny powrot, include, petle, adresy
const { auto, FILTR, FL, BROWSER, main, KL, metoda, PR, Q, SERWER, wciecie } = require('./_07_wspolne.cjs');
const S = (kod, ...klocki) => auto(SERWER + klocki.join('') + kod);
const SE = 'ServletException, IOException';
const get = (n, b, r) => KL(n, metoda('doGet', b, r));
const post = (n, b, r) => KL(n, metoda('doPost', b, r));
const oba = (n, g, p, r) => KL(n, metoda('doGet', g, r) + '\n\n' + metoda('doPost', p, r));
const FW = (a) => `request.getRequestDispatcher("${a}").forward(request, response);`;
const FOLLOW = `// idzie za przekierowaniami jak przeglądarka i zapisuje każdy krok
static String follow(Browser browser, String method, String path) throws IOException, InterruptedException {
    StringBuilder steps = new StringBuilder();
    for (int i = 0; i < 5; i++) {
        HttpResponse<String> response = browser.send(method, path);
        steps.append(method).append(" ").append(path).append(" ").append(response.statusCode());
        String location = response.headers().firstValue("Location").orElse(null);
        if (location == null) return steps.append(" [").append(response.body()).append("]").toString();
        steps.append(" -> ");
        path = URI.create(path).resolve(location).toString();
        if (response.statusCode() < 307) method = "GET"; // 307 i 308 zachowują metodę
    }
    return steps.append("dość, to pętla").toString();
}

`;
// dwa serwlety w pytaniu: /a i /b
const D2 = (a, b, m = 'doGet') => `// adres: /a\nclass PageServlet extends HttpServlet {\n${wciecie(metoda('doGet', a, SE), 4)}\n}\n\n// adres: /b\nclass TargetServlet extends HttpServlet {\n${wciecie(metoda(m, b, SE), 4)}\n}`;
const QD = (l, q, o, w, a, b, sp = {}) => Q(l, q, o, w, D2(a, b), { z: ['GET /a'], ...sp, map: { '/a': 'PageServlet', '/b': 'TargetServlet' } });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klient kliknął „Kupuję”. Zamówienie zapisane, więc trzeba mu pokazać podziękowanie. Jak? Możesz sam przekazać sprawę do innego serwletu albo powiedzieć przeglądarce: „idź pod ten adres”. Zły wybór i odświeżenie strony kupi buty drugi raz.' },
    { naglowek: 'Forward vs Redirect — dwa sposoby „przekazania dalej”', nowyNaglowek: 'Dwa sposoby', tekst: '**Forward** dzieje się w środku serwera. Przeglądarka o niczym nie wie i widzi stary adres.\n\n**Redirect** to odpowiedź „idź gdzie indziej”. Przeglądarka wysyła drugie żądanie i widać nowy adres.' },
    { naglowek: 'Forward jak przekazanie sprawy koledze w tym samym biurze, redirect jak wysłanie do innego budynku', nowyNaglowek: 'W urzędzie', tekst: 'Forward: składasz pismo w okienku 1, a urzędnik sam niesie je do okienka 2. Ty stoisz w miejscu. Redirect: słyszysz „proszę iść do okienka 2”. Idziesz sam i zaczynasz od nowa. Notatki urzędnika z okienka 1 tam nie dotrą.' },
    { naglowek: 'Liczba żądań HTTP — kluczowa różnica', nowyNaglowek: 'Jedno żądanie albo dwa', tekst: 'To widać najlepiej na osi czasu:', kod: '', grafika: { plik: 'co', svg: ['osCzasu', { title: 'Redirect po złożeniu zamówienia',
      alt: 'Przeglądarka wysyła POST /zamow. Serwer zapisuje i odpowiada 303 z adresem. Przeglądarka wysyła GET /dziekuje. Serwer daje stronę.',
      actors: ['przeglądarka', 'serwer'], steps: [{ who: 0, text: 'POST /zamow', tone: 'net' }, { who: 1, text: '303 idź', tone: 'vio' }, { who: 0, text: 'GET /ok', tone: 'net' }, { who: 1, text: '200 strona', tone: 'ok' }], note: 'Przy forward byłby jeden POST i jedna odpowiedź. Odświeżenie powtórzyłoby zakup.' }] } },
    { naglowek: 'FORWARD — RequestDispatcher, jeden cykl HTTP', nowyNaglowek: 'Praktyka: forward', tekst: 'Jeden serwlet liczy, drugi rysuje stronę:', kod: `protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
    request.setAttribute("koszyk", carts.find(user));                  // dotrze do celu
    request.getRequestDispatcher("/WEB-INF/koszyk").forward(request, response);  // bez nazwy aplikacji
    // tu już nic nie wypisuj, bo przepadnie
}` },
    { naglowek: 'REDIRECT — sendRedirect, dwa cykle HTTP', nowyNaglowek: 'Praktyka: redirect', tekst: 'Adres musi zawierać nazwę aplikacji, bo idzie przez przeglądarkę:', kod: `String name = URLEncoder.encode("Żółte buty", StandardCharsets.UTF_8);
response.sendRedirect(request.getContextPath() + "/szukaj?q=" + name);   // kod 302
return;                                                                  // reszta metody dalej by działała

// po zapisie danych dokładniejszy jest kod 303
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/dziekuje");` },
    { naglowek: 'Jak zaimplementować wzorzec Post/Redirect/Get', nowyNaglowek: 'Który kod wybrać?', tekst: 'Przekierowania różnią się tym, co zrobi przeglądarka:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Kody przekierowań',
      alt: '303: po zapisie, dalej GET. 302: na chwilę, zwykle dalej GET. 307: na chwilę, ta sama metoda. 301: na stałe, zwykle GET. 308: na stałe, ta sama metoda.',
      rows: [{ name: '303', desc: 'po zapisie: obejrzyj wynik', tag: 'dalej GET', tone: 'ok' }, { name: '302', desc: 'na chwilę, tak działa sendRedirect()', tag: 'zwykle GET', tone: 'net' }, { name: '307', desc: 'na chwilę, powtórz to samo', tag: 'ta sama metoda', tone: 'vio' }, { name: '301', desc: 'na stałe, przeglądarka zapamięta', tag: 'zwykle GET', tone: 'host' }, { name: '308', desc: 'na stałe, powtórz to samo', tag: 'ta sama metoda', tone: 'host' }], note: 'Z 301 i 308 uważaj: pomyłkę przeglądarka może pamiętać długo.' }] } },
    { naglowek: 'Wzorzec Post/Redirect/Get (PRG)', nowyNaglowek: 'Post, Redirect, Get', tekst: 'Formularz zapisuje dane i zamiast strony odsyła 303. Przeglądarka pobiera podziękowanie zwykłym GET. Teraz F5 powtarza tylko GET, więc nic się nie dubluje. Gdy formularz ma błędy, nie przekierowuj: pokaż go znowu z kodem 400 i wpisanymi danymi.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring MVC: `return "koszyk"` to forward do widoku, a `return "redirect:/koszyk"` to redirect.\n- `RedirectAttributes.addFlashAttribute()` przechowa komunikat na jedno żądanie.\n- Logowanie: powrót na stronę, od której zaczął klient.\n- Zmiana adresów w sklepie bez utraty pozycji w wyszukiwarce.' },
    { naglowek: 'Pułapka: oczekiwanie, że atrybuty request przetrwają redirect', nowyNaglowek: 'Pułapki', tekst: '- Atrybuty żądania giną przy redirect.\n- `sendRedirect()` nie kończy metody. Dodaj `return`.\n- Po wysłaniu części strony ani forward, ani redirect już nie zadziała.\n- `sendRedirect("/konto")` gubi nazwę aplikacji.\n- `getRequestDispatcher()` daje `null`, gdy celu nie ma.\n- Adres powrotu z parametru może prowadzić na obcą stronę.\n- Forward z POST trafi do `doPost()` celu, a nie do `doGet()`.' },
    { naglowek: 'Atrybuty request przed sendRedirect() — utracone dane', nowyNaglowek: 'Źle: trzy błędy w pięciu liniach', tekst: 'Komunikat zginie, konto się usunie mimo braku prawa, a adres jest cudzy:', kod: `protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
    if (!isOwner(request)) {
        response.sendRedirect("/login");                    // brak return i nazwy aplikacji
    }
    accounts.delete(request.getParameter("id"));            // wykona się także dla obcego
    request.setAttribute("komunikat", "usunięto");          // nie dotrze do następnej strony
    response.sendRedirect(request.getParameter("powrot"));  // np. https://zly.example
}` },
    { naglowek: 'Naprawa: parametr URL lub sesja dla danych między żądaniami', nowyNaglowek: 'Dobrze: return, sesja, własny adres', tekst: 'Komunikat leży w sesji do pierwszego odczytu:', kod: `protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
    if (!isOwner(request)) {
        response.sendRedirect(request.getContextPath() + "/login");
        return;
    }
    accounts.delete(request.getParameter("id"));
    request.getSession().setAttribute("komunikat", "Usunięto konto");
    response.setStatus(HttpServletResponse.SC_SEE_OTHER);
    response.setHeader("Location", request.getContextPath() + "/konta");
}

// strona /konta: odczytaj i od razu usuń
Object message = session.getAttribute("komunikat");
session.removeAttribute("komunikat");` },
    { naglowek: 'Katalog: RequestDispatcher i sendRedirect', nowyNaglowek: 'Ściąga', tekst: 'Metody i różnice:', kod: `                       forward                 redirect
żądania                1                       2
adres w przeglądarce   stary                   nowy
atrybuty żądania       zostają                 giną
metoda                 ta sama                 zwykle GET
cel                    ta sama aplikacja       dowolna strona
adres piszesz          "/cel"                  contextPath + "/cel"

request.getRequestDispatcher("/cel").forward(request, response)   // przekaż całość
request.getRequestDispatcher("/menu").include(request, response)  // wklej fragment i wróć
response.sendRedirect(adres)                                      // 302
response.isCommitted()                                            // true: za późno na oba

// w celu forward: jaki był pierwszy adres?
request.getAttribute(RequestDispatcher.FORWARD_REQUEST_URI)` },
    { naglowek: 'Kiedy forward, a kiedy redirect', tekst: '- Zapisano dane: redirect 303.\n- Serwlet przygotował dane dla widoku: forward.\n- Formularz z błędami: forward do formularza i kod 400.\n- Strona ma nowy adres na stałe: redirect 301.\n- Klient musi się zalogować: redirect na `/login`.\n- API dla programu: żadne z nich, zwróć kod i JSON.' },
    { naglowek: 'Podsumowanie', tekst: 'Forward to jedno żądanie i wspólne dane. Redirect to dwa żądania i czysty start. Po zapisie zawsze redirect, bo wtedy odświeżenie jest bezpieczne. Po `sendRedirect()` pisz `return`, a cudzy adres powrotu sprawdzaj.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Dojdź do /cel przez forward i przez redirect. Porównaj liczbę żądań, adres widoczny dla klienta i adres widziany przez serwlet.', hint: 'Napisz klienta, który sam idzie za nagłówkiem Location i zapisuje kroki.', solution: S(get('ForwardServlet', FW('/cel'), SE) + get('RedirectServlet', 'response.sendRedirect("/cel");') + get('TargetServlet', 'response.getWriter().print("serwlet widzi " + request.getRequestURI() + ", wczesniej " + request.getAttribute(RequestDispatcher.FORWARD_REQUEST_URI));') + main(`try (Server server = new Server().add("/f", new ForwardServlet()).add("/r", new RedirectServlet()).add("/cel", new TargetServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(follow(browser, "GET", "/f"));
    System.out.println(follow(browser, "GET", "/r"));
}
// GET /f 200 [serwlet widzi /cel, wczesniej /f]: jedno żądanie, klient nadal widzi /f
// GET /r 302 -> GET /cel 200 [serwlet widzi /cel, wczesniej null]: dwa żądania`), BROWSER, FOLLOW) },
    2: { prompt: 'Sprawdź, co z danych przetrwa forward, a co redirect: atrybut żądania, parametr z adresu i atrybut sesji.', hint: 'Cel wypisuje wszystkie trzy. Klient musi odsyłać ciasteczka.', solution: S(`static void prepare(HttpServletRequest request) {
    request.setAttribute("atrybut", "a");
    request.getSession().setAttribute("sesja", "s");
}

` + get('ForwardServlet', 'prepare(request);\n' + FW('/cel'), SE) + get('RedirectServlet', 'prepare(request);\nresponse.sendRedirect("/cel");') + get('TargetServlet', 'response.getWriter().print("atrybut " + request.getAttribute("atrybut") + ", parametr " + request.getParameter("p") + ", sesja " + request.getSession().getAttribute("sesja"));') + main(`try (Server server = new Server().add("/f", new ForwardServlet()).add("/r", new RedirectServlet()).add("/cel", new TargetServlet()).start()) {
    System.out.println(follow(new Browser(server), "GET", "/f?p=1"));
    System.out.println(follow(new Browser(server), "GET", "/r?p=1"));
}
// forward: atrybut a, parametr 1, sesja s; redirect: atrybut null, parametr null, sesja s
// Parametr przeżyje redirect tylko wtedy, gdy dopiszesz go do nowego adresu.`), BROWSER, FOLLOW) },
    3: { prompt: 'Klient odświeża stronę po zakupie. Porównaj odpowiedź wprost z POST i wzorzec Post/Redirect/Get. Ile powstanie zamówień?', hint: 'Odświeżenie powtarza ostatnie żądanie, które wykonała przeglądarka.', solution: S(`static final AtomicInteger ORDERS = new AtomicInteger();

` + post('DirectServlet', 'ORDERS.incrementAndGet();\nresponse.getWriter().print("dziekujemy");') + post('PrgServlet', `ORDERS.incrementAndGet();
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", "/dziekuje");`, '') + get('ThanksServlet', 'response.getWriter().print("dziekujemy");') + main(`try (Server server = new Server().add("/zle", new DirectServlet()).add("/dobrze", new PrgServlet()).add("/dziekuje", new ThanksServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(follow(browser, "POST", "/zle"));
    follow(browser, "POST", "/zle"); // F5 powtarza POST
    System.out.println("zamówień: " + ORDERS.getAndSet(0)); // 2
    System.out.println(follow(browser, "POST", "/dobrze"));
    follow(browser, "GET", "/dziekuje"); // F5 powtarza już tylko GET
    System.out.println("zamówień: " + ORDERS); // 1
}
// Dwa szybkie kliknięcia „Kupuję” to inny kłopot. Tu pomoże numer zamówienia w formularzu.`), BROWSER, FOLLOW) },
    4: { prompt: 'Zrób komunikat jednorazowy: po zapisie klient widzi „zapisano”, a po odświeżeniu już nie. Gość bez komunikatu nie ma dostać sesji.', hint: 'Zapisz go w sesji przed przekierowaniem. Przy odczycie od razu usuń. Użyj getSession(false).', solution: S(post('SaveServlet', `request.getSession().setAttribute("komunikat", "zapisano");
response.sendRedirect("/konto");`) + get('AccountServlet', `HttpSession session = request.getSession(false);
Object message = session == null ? null : session.getAttribute("komunikat");
if (message != null) session.removeAttribute("komunikat");
response.getWriter().print(message == null ? "konto" : "konto (" + message + ")");`) + main(`try (Server server = new Server().add("/zapisz", new SaveServlet()).add("/konto", new AccountServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(follow(browser, "POST", "/zapisz")); // POST /zapisz 302 -> GET /konto 200 [konto (zapisano)]
    System.out.println(follow(browser, "GET", "/konto")); // GET /konto 200 [konto]
    System.out.println("gość ma sesję: " + new Browser(server).send("GET", "/konto").headers().firstValue("Set-Cookie").isPresent()); // false
}`), BROWSER, FOLLOW) },
    5: { prompt: 'Pokaż brak return po sendRedirect(): obcy zostaje odesłany na /login, a konto i tak znika. Napraw i sprawdź liczbę kont.', hint: 'Metoda działa do końca. Klient zobaczy to samo 302 w obu wersjach.', solution: S(`static final Set<String> ACCOUNTS = ConcurrentHashMap.newKeySet();

static class DeleteServlet extends HttpServlet {
    private final boolean fixed;

    DeleteServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        if (request.getSession(false) == null) { // nikt się nie zalogował
            response.sendRedirect("/login");
            if (fixed) return;
        }
        ACCOUNTS.remove("ala");
    }
}

` + main(`for (boolean fixed : new boolean[]{false, true}) {
    ACCOUNTS.add("ala");
    try (Server server = new Server().add("/usun", new DeleteServlet(fixed)).start()) {
        int code = server.send("POST", "/usun").statusCode();
        System.out.println((fixed ? "z return: " : "bez return: ") + code + ", konta " + ACCOUNTS);
    }
}
// bez return: 302, konta []; z return: 302, konta [ala]`)) },
    6: { prompt: 'Sprawdź, jaką metodą klient pójdzie dalej po POST, gdy dostanie 301, 302, 303, 307 i 308. Użyj gotowego HttpClient.', hint: 'HttpClient z followRedirects(NORMAL). Cel wypisuje request.getMethod() i treść.', solution: S(post('MoveServlet', `response.setStatus(Integer.parseInt(request.getParameter("kod")));
response.setHeader("Location", "/cel");`, '') + KL('TargetServlet', metoda('service', 'response.getWriter().print(request.getMethod() + " tresc=" + new String(request.getInputStream().readAllBytes(), StandardCharsets.UTF_8));')) + main(`try (Server server = new Server().add("/przenies", new MoveServlet()).add("/cel", new TargetServlet()).start()) {
    HttpClient client = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build();
    for (int code : new int[]{301, 302, 303, 307, 308}) {
        URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/przenies?kod=" + code);
        HttpRequest request = HttpRequest.newBuilder(address).POST(HttpRequest.BodyPublishers.ofString("buty")).build();
        System.out.println(code + ": " + client.send(request, HttpResponse.BodyHandlers.ofString()).body());
    }
}
// 301, 302, 303: GET tresc=; 307, 308: POST tresc=buty`)) },
    7: { prompt: 'Napisz safe(adres), która wpuści tylko adresy z własnej aplikacji. Sprawdź //zly.example, https://, /\\zly.example, javascript: i znak nowej linii.', hint: 'Dozwolony adres zaczyna się od jednego „/”. Przeglądarka traktuje „\\” jak „/”.', solution: auto(`static String safe(String address) {
    if (address == null || !address.startsWith("/")) return "/"; // https:, javascript:, zly.example
    if (address.startsWith("//") || address.contains("\\\\")) return "/"; // to też są obce strony
    if (address.chars().anyMatch(sign -> sign < 32)) return "/"; // nowa linia, tabulator
    return address;
}

` + main(`List<String> addresses = new ArrayList<>(List.of("/konto?strona=2", "//zly.example/konto", "https://zly.example", "/\\\\zly.example", "javascript:alert(1)", "/konto\\n/x", "/\\t/zly.example"));
addresses.add(null);
for (String address : addresses) {
    String shown = address == null ? null : address.replace("\\n", "<LF>").replace("\\t", "<TAB>");
    System.out.println(shown + " => " + safe(address));
}
// pierwszy bez zmian, a pozostałe zamienione na /
// Jeszcze pewniej: przesyłaj krótką nazwę, np. powrot=koszyk, i sam zamieniaj ją na adres.`, '')) },
    8: { prompt: 'Po zalogowaniu odeślij klienta tam, skąd przyszedł, razem z parametrami: /zamowienia?rok=2026&strona=2. Obcy adres powrotu odrzuć.', hint: 'URLEncoder.encode() dla całego adresu powrotu. Inaczej „&strona=2” zginie.', solution: S(`static String safe(String address) {
    boolean own = address != null && address.startsWith("/") && !address.startsWith("//") && !address.contains("\\\\") && address.chars().noneMatch(sign -> sign < 32);
    return own ? address : "/start";
}

` + get('OrdersServlet', `HttpSession session = request.getSession(false);
if (session == null || session.getAttribute("user") == null) {
    String here = request.getRequestURI() + (request.getQueryString() == null ? "" : "?" + request.getQueryString());
    response.sendRedirect("/login?powrot=" + URLEncoder.encode(here, StandardCharsets.UTF_8));
    return;
}
response.getWriter().print("rok " + request.getParameter("rok") + ", strona " + request.getParameter("strona"));`) + oba('LoginServlet', 'response.getWriter().print(request.getParameter("powrot")); // na stronie: ukryte pole formularza', `request.getSession();
request.changeSessionId();
request.getSession().setAttribute("user", "Ala"); // po sprawdzeniu hasła
response.sendRedirect(safe(request.getParameter("powrot")));`) + get('StartServlet', 'response.getWriter().print("start");') + main(`try (Server server = new Server().add("/zamowienia", new OrdersServlet()).add("/login", new LoginServlet()).add("/start", new StartServlet()).start()) {
    Browser ala = new Browser(server);
    String login = ala.send("GET", "/zamowienia?rok=2026&strona=2").headers().firstValue("Location").orElseThrow();
    System.out.println(login); // /login?powrot=%2Fzamowienia%3Frok%3D2026%26strona%3D2
    System.out.println(ala.get(login)); // /zamowienia?rok=2026&strona=2
    System.out.println(follow(ala, "POST", login)); // ... -> GET /zamowienia?rok=2026&strona=2 200 [rok 2026, strona 2]
    System.out.println(follow(new Browser(server), "POST", "/login?powrot=https%3A%2F%2Fzly.example")); // ... -> GET /start 200 [start]
}`), BROWSER, FOLLOW) },
    9: { prompt: 'Przekieruj z tekstem klienta w adresie: „buty & kapcie żółte”. Pokaż, co dojdzie bez kodowania, a co z URLEncoder.', hint: 'Znak & zaczyna nowy parametr. Polskich liter nie wolno wpisać w nagłówku wprost.', solution: S(`static class SearchServlet extends HttpServlet {
    private final boolean encoded;

    SearchServlet(boolean encoded) {
        this.encoded = encoded;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String text = "buty&kapcie żółte";
        response.sendRedirect("/wyniki?q=" + (encoded ? URLEncoder.encode(text, StandardCharsets.UTF_8) : text));
    }
}

` + get('ResultsServlet', 'response.setContentType("text/plain;charset=UTF-8");\nresponse.getWriter().print(request.getParameter("q"));') + main(`for (boolean encoded : new boolean[]{false, true}) {
    try (Server server = new Server().add("/szukaj", new SearchServlet(encoded)).add("/wyniki", new ResultsServlet()).start()) {
        HttpResponse<String> response = server.send("GET", "/szukaj");
        String location = response.headers().firstValue("Location").orElse(null);
        System.out.println(response.statusCode() + " " + location + (location == null ? "" : " => " + server.get(location)));
    }
}
// 302 null: Tomcat pominął nagłówek z literą spoza dozwolonych, więc przeglądarka nie wie, dokąd iść
// 302 /wyniki?q=buty%26kapcie+%C5%BC%C3%B3%C5%82te => buty&kapcie żółte`)) },
    10: { prompt: 'Aplikacja działa pod /sklep. Porównaj sendRedirect("/konto"), sendRedirect z getContextPath() i forward("/konto").', hint: 'Redirect czyta przeglądarka, a forward serwer, który już wie, w której jest aplikacji.', solution: S(get('BadServlet', 'response.sendRedirect("/konto");') + get('GoodServlet', 'response.sendRedirect(request.getContextPath() + "/konto");') + get('ForwardServlet', FW('/konto'), SE) + get('AccountServlet', 'response.getWriter().print("konto");') + main(`try (Server server = new Server()) {
    Context shop = server.tomcat.addContext("/sklep", null);
    Map<String, HttpServlet> servlets = Map.of("/zle", new BadServlet(), "/dobrze", new GoodServlet(), "/forward", new ForwardServlet(), "/konto", new AccountServlet());
    servlets.forEach((path, servlet) -> {
        Tomcat.addServlet(shop, path, servlet);
        shop.addServletMappingDecoded(path, path);
    });
    server.start();
    for (String path : List.of("/zle", "/dobrze", "/forward")) {
        String steps = follow(new Browser(server), "GET", "/sklep" + path);
        System.out.println(steps.contains(" 404 ") ? steps.substring(0, steps.indexOf(" 404 ") + 4) : steps);
    }
}
// GET /sklep/zle 302 -> GET /konto 404
// GET /sklep/dobrze 302 -> GET /sklep/konto 200 [konto]
// GET /sklep/forward 200 [konto]
// Lokalnie aplikacja często stoi pod „/”, więc błąd wychodzi dopiero na serwerze.`), BROWSER, FOLLOW) },
    11: { prompt: 'Policz bez serwera, dokąd prowadzi adres względny: „lista”, „../start”, „/x” i „//cdn.example/x” ze stron /konto/edycja i /konto/edycja/.', hint: 'URI.create(obecna).resolve(cel) liczy podobnie jak przeglądarka.', solution: auto(main(`for (String page : List.of("http://sklep.example/konto/edycja", "http://sklep.example/konto/edycja/")) {
    System.out.println(page);
    for (String target : List.of("lista", "../start", "/x", "//cdn.example/x")) System.out.println("  " + target + " => " + URI.create(page).resolve(target));
}
// z /konto/edycja: /konto/lista, /start, /x, http://cdn.example/x
// z /konto/edycja/: /konto/edycja/lista, /konto/start, /x, http://cdn.example/x
// Jeden ukośnik na końcu zmienia cel. Pełna ścieżka od „/” jest bezpieczniejsza.`, '')) },
    12: { prompt: 'Przekieruj po wysłaniu części strony. Zapisz, co zobaczy klient, i napraw to, sprawdzając warunek na początku.', hint: 'flushBuffer() wysyła kod 200. Potem sendRedirect() rzuca IllegalStateException.', solution: S(`static class PageServlet extends HttpServlet {
    private final boolean fixed;

    PageServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        boolean logged = request.getSession(false) != null;
        if (fixed && !logged) {
            response.sendRedirect("/login");
            return;
        }
        response.getWriter().print("naglowek strony ");
        response.flushBuffer(); // tak samo zadziała długa strona
        if (!logged) {
            try {
                response.sendRedirect("/login");
            } catch (IllegalStateException e) {
                System.out.println("za późno, wysłane: " + response.isCommitted());
            }
        }
    }
}

` + main(`for (boolean fixed : new boolean[]{false, true}) {
    try (Server server = new Server().add("/konto", new PageServlet(fixed)).start()) {
        HttpResponse<String> response = server.send("GET", "/konto");
        System.out.println(response.statusCode() + " [" + response.body() + "]");
    }
}
// za późno, wysłane: true; 200 [naglowek strony ]; potem 302 []`)) },
    13: { prompt: 'Zbuduj pętlę: /konto odsyła na /login, a /login z powrotem na /konto. Wykryj ją w kliencie i napraw przyczynę.', hint: 'Zapamiętuj odwiedzone adresy. W tej wersji /login sprawdza ciasteczko, a /konto sesję.', solution: S(`static class LoginServlet extends HttpServlet {
    private final boolean fixed;

    LoginServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        boolean cookie = request.getHeader("Cookie") != null && request.getHeader("Cookie").contains("zalogowany=1");
        if (!fixed && cookie) { // stare ciasteczko, a sesji już nie ma
            response.sendRedirect("/konto");
            return;
        }
        response.getWriter().print("formularz");
    }
}

` + get('AccountServlet', `if (request.getSession(false) == null) {
    response.addCookie(new Cookie("zalogowany", "1"));
    response.sendRedirect("/login");
    return;
}
response.getWriter().print("konto");`) + main(`for (boolean fixed : new boolean[]{false, true}) {
    try (Server server = new Server().add("/konto", new AccountServlet()).add("/login", new LoginServlet(fixed)).start()) {
        System.out.println(follow(new Browser(server), "GET", "/konto"));
    }
}
// pięć kroków 302 i „dość, to pętla”; potem GET /konto 302 -> GET /login 200 [formularz]
// Przeglądarka przerwie po ok. 20 krokach: ERR_TOO_MANY_REDIRECTS. O logowaniu ma decydować jedno źródło.`), BROWSER, FOLLOW) },
    14: { prompt: 'Rozdziel pracę: serwlet /koszyk liczy, a widok pod /WEB-INF/koszyk rysuje. Sprawdź, że widoku nie da się otworzyć z zewnątrz.', hint: 'Dane przekaż w atrybutach. Tomcat sam blokuje adresy z /WEB-INF.', solution: S(get('CartServlet', `Map<String, Integer> cart = Map.of("kalosze", 80);
request.setAttribute("koszyk", cart);
request.setAttribute("suma", cart.values().stream().mapToInt(Integer::intValue).sum());
${FW('/WEB-INF/koszyk')}`, SE) + get('CartView', `response.setContentType("text/html;charset=UTF-8");
response.getWriter().print("<p>" + request.getAttribute("koszyk") + " razem " + request.getAttribute("suma") + "</p>");`) + main(`try (Server server = new Server().add("/koszyk", new CartServlet()).add("/WEB-INF/koszyk", new CartView()).start()) {
    System.out.println(server.get("/koszyk")); // <p>{kalosze=80} razem 80</p>
    System.out.println(server.send("GET", "/WEB-INF/koszyk").statusCode()); // 404
}
// Widok bez danych z serwletu pokazałby „null razem null”, dlatego nie ma własnego adresu.`)) },
    15: { prompt: 'Sprawdź forward po wypisaniu tekstu: gdy tekst jest jeszcze w buforze i gdy już wyszedł. Co z nagłówkami ustawionymi przed i po?', hint: 'Forward czyści bufor, ale nie nagłówki. Po nim zapis już nic nie zmieni.', solution: S(get('EarlyServlet', `response.setHeader("X-Przed", "1");
response.getWriter().print("smieci ");
${FW('/cel')}
response.setHeader("X-Po", "1");
response.getWriter().print("dopisek");`, SE) + get('LateServlet', `response.getWriter().print("wyslane ");
response.flushBuffer();
try {
    ${FW('/cel')}
} catch (IllegalStateException e) {
    System.out.println("forward niemożliwy");
}`, SE) + get('TargetServlet', 'response.getWriter().print("cel");') + main(`try (Server server = new Server().add("/w-buforze", new EarlyServlet()).add("/wyslane", new LateServlet()).add("/cel", new TargetServlet()).start()) {
    HttpResponse<String> response = server.send("GET", "/w-buforze");
    System.out.println("[" + response.body() + "] X-Przed " + response.headers().firstValue("X-Przed").isPresent() + ", X-Po " + response.headers().firstValue("X-Po").isPresent());
    System.out.println("[" + server.get("/wyslane") + "]");
}
// [cel] X-Przed true, X-Po false; forward niemożliwy; [wyslane ]`)) },
    16: { prompt: 'Złóż stronę z menu, treści i stopki przez include(). Pokaż, że menu nie może ustawić kodu ani nagłówka całej strony.', hint: 'include() wraca do serwletu. setStatus() i setHeader() w środku są pomijane.', solution: S(get('MenuServlet', `response.setStatus(404);
response.setHeader("X-Menu", "1");
response.getWriter().print("[menu]");`) + get('FooterServlet', 'response.getWriter().print("[stopka]");') + get('PageServlet', `request.getRequestDispatcher("/WEB-INF/menu").include(request, response);
response.getWriter().print("kalosze 80 zl");
request.getRequestDispatcher("/WEB-INF/stopka").include(request, response);`, SE) + main(`try (Server server = new Server().add("/kalosze", new PageServlet()).add("/WEB-INF/menu", new MenuServlet()).add("/WEB-INF/stopka", new FooterServlet()).start()) {
    HttpResponse<String> response = server.send("GET", "/kalosze");
    System.out.println(response.statusCode() + " " + response.body() + " X-Menu: " + response.headers().firstValue("X-Menu").orElse("brak"));
}
// 200 [menu]kalosze 80 zl[stopka] X-Menu: brak`)) },
    17: { prompt: 'Polecane produkty wklejane przez include() czasem zawodzą. Strona ma działać bez nich i nie zostawić połowy listy.', hint: 'Zbierz fragment do pamięci przez HttpServletResponseWrapper z własnym getWriter(). Wklej go dopiero, gdy się uda.', solution: S(get('RecommendedServlet', `response.getWriter().print("[polecane: kapcie");
if (request.getParameter("awaria") != null) throw new IllegalStateException("brak danych");
response.getWriter().print("]");`) + `// zapisuje fragment do pamięci zamiast do klienta
static String fragment(String path, HttpServletRequest request, HttpServletResponse response) {
    StringWriter text = new StringWriter();
    PrintWriter writer = new PrintWriter(text);
    try {
        request.getRequestDispatcher(path).include(request, new HttpServletResponseWrapper(response) {
            @Override
            public PrintWriter getWriter() {
                return writer;
            }
        });
        writer.flush();
        return text.toString();
    } catch (ServletException | IOException | RuntimeException e) {
        System.out.println("dziennik: " + path + " " + e.getMessage());
        return ""; // strona bez tego fragmentu
    }
}

` + get('PageServlet', 'response.getWriter().print("kalosze 80 zl " + fragment("/WEB-INF/polecane", request, response));') + main(`try (Server server = new Server().add("/kalosze", new PageServlet()).add("/WEB-INF/polecane", new RecommendedServlet()).start()) {
    System.out.println(server.get("/kalosze")); // kalosze 80 zl [polecane: kapcie]
    System.out.println(server.get("/kalosze?awaria=1")); // kalosze 80 zl
}`)) },
    18: { prompt: 'Formularz z błędem pokaż ponownie przez forward: kod 400, komunikat i wpisane dane. Poprawny zapisz i przekieruj.', hint: 'Forward niesie parametry, więc formularz sam odczyta to, co wpisano. Tekst klienta zabezpiecz przed HTML.', solution: S(`static String escape(String text) {
    return text == null ? "" : text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\\"", "&quot;");
}

` + post('SaveServlet', `String email = request.getParameter("email");
if (email == null || !email.contains("@")) {
    request.setAttribute("blad", "popraw e-mail");
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    ${FW('/WEB-INF/formularz')}
    return;
}
response.sendRedirect("/gotowe"); // tu zapis`, SE) + KL('FormView', metoda('service', `response.setContentType("text/html;charset=UTF-8"); // service(), bo przyjdzie też POST
response.getWriter().print("<input name='email' value=\\"" + escape(request.getParameter("email")) + "\\"> " + request.getAttribute("blad"));`)) + get('DoneServlet', 'response.getWriter().print("gotowe");') + main(`try (Server server = new Server().add("/zapisz", new SaveServlet()).add("/WEB-INF/formularz", new FormView()).add("/gotowe", new DoneServlet()).start()) {
    System.out.println(follow(new Browser(server), "POST", "/zapisz?email=%22%3Cala"));
    System.out.println(follow(new Browser(server), "POST", "/zapisz?email=ala@sklep.example"));
}
// 400 [<input name='email' value="&quot;&lt;ala"> popraw e-mail]
// POST ... 302 -> GET /gotowe 200 [gotowe]. E-maila w prawdziwej aplikacji nie wysyłaj w adresie, tylko w treści.`), BROWSER, FOLLOW) },
    19: { prompt: 'POST trafia przez forward do serwletu, który ma tylko doGet(). Sprawdź kod i napraw na dwa sposoby.', hint: 'Forward zachowuje metodę. Pomoże redirect 303 albo doPost() wołający wspólną metodę.', solution: S(post('ForwardServlet', FW('/lista'), SE) + post('BothServlet', FW('/lista2'), SE) + post('RedirectServlet', 'response.setStatus(HttpServletResponse.SC_SEE_OTHER);\nresponse.setHeader("Location", "/lista");', '') + get('ListServlet', 'response.getWriter().print("lista");') + oba('List2Servlet', 'show(response);', 'show(response);').replace(/\n}\n\n$/, '\n\n    private void show(HttpServletResponse response) throws IOException {\n        response.getWriter().print("lista");\n    }\n}\n\n') + main(`try (Server server = new Server().add("/zle", new ForwardServlet()).add("/oba", new BothServlet()).add("/redirect", new RedirectServlet())
        .add("/lista", new ListServlet()).add("/lista2", new List2Servlet()).start()) {
    for (String path : List.of("/zle", "/oba", "/redirect")) {
        String steps = follow(new Browser(server), "POST", path);
        System.out.println(steps.length() > 60 ? steps.substring(0, 13) + "..." : steps);
    }
}
// POST /zle 405; POST /oba 200 [lista]; POST /redirect 303 -> GET /lista 200 [lista]
// Po zapisie wybierz redirect: chroni też przed podwójnym zapisem.`), BROWSER, FOLLOW) },
    20: { prompt: 'Zrób jedną bramkę /app/* jak DispatcherServlet w Springu: koszyk, kontakt i nieznany adres. Akcja zwraca nazwę widoku albo „redirect:/adres”.', hint: 'Map<String, Function<HttpServletRequest, String>>. Nieznany adres to sendError(404).', solution: S(`static class FrontServlet extends HttpServlet {
    private final Map<String, Function<HttpServletRequest, String>> actions = Map.of(
            "/koszyk", request -> {
                request.setAttribute("tekst", "koszyk: kalosze");
                return "strona";
            },
            "/kup", request -> "redirect:/app/koszyk");

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String path = String.valueOf(request.getPathInfo()); // część po /app
        Function<HttpServletRequest, String> action = actions.get(path);
        if (action == null) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }
        String result = action.apply(request);
        if (result.startsWith("redirect:")) response.sendRedirect(request.getContextPath() + result.substring(9));
        else request.getRequestDispatcher("/WEB-INF/" + result).forward(request, response); // nazwa z kodu, nie od klienta
    }
}

` + get('PageView', 'response.getWriter().print("<h1>" + request.getAttribute("tekst") + "</h1>");') + main(`try (Server server = new Server().add("/app/*", new FrontServlet()).add("/WEB-INF/strona", new PageView()).start()) {
    System.out.println(follow(new Browser(server), "GET", "/app/koszyk"));
    System.out.println(follow(new Browser(server), "GET", "/app/kup"));
    System.out.println(server.send("GET", "/app/smok").statusCode());
}
// 200 [<h1>koszyk: kalosze</h1>]; 302 -> /app/koszyk 200; 404`), BROWSER, FOLLOW) },
    21: { prompt: 'Policz filtrem na /*, ile razy zadziała przy forward i przy redirect. Dodaj filtr także dla FORWARD i porównaj.', hint: 'Domyślnie filtr widzi tylko żądania od klienta. FilterMap.setDispatcher("FORWARD").', solution: S(FL('CountFilter', 'count.incrementAndGet();\nchain.doFilter(request, response);', 'final AtomicInteger count = new AtomicInteger();') + get('ForwardServlet', FW('/cel'), SE) + get('RedirectServlet', 'response.sendRedirect("/cel");') + get('TargetServlet', 'response.getWriter().print("cel");') + main(`for (boolean both : new boolean[]{false, true}) {
    CountFilter counter = new CountFilter();
    try (Server server = new Server().add("/f", new ForwardServlet()).add("/r", new RedirectServlet()).add("/cel", new TargetServlet())) {
        FilterDef definition = new FilterDef();
        definition.setFilterName("licznik");
        definition.setFilter(counter);
        server.context.addFilterDef(definition);
        FilterMap map = new FilterMap();
        map.setFilterName("licznik");
        map.addURLPattern("/*");
        map.setDispatcher("REQUEST");
        if (both) map.setDispatcher("FORWARD");
        server.context.addFilterMap(map);
        server.start();
        follow(new Browser(server), "GET", "/f");
        int forward = counter.count.getAndSet(0);
        follow(new Browser(server), "GET", "/r");
        System.out.println((both ? "REQUEST i FORWARD: " : "domyślnie: ") + "forward " + forward + ", redirect " + counter.count);
    }
}
// domyślnie: forward 1, redirect 2; REQUEST i FORWARD: forward 2, redirect 2
// Ochrona na adresie celu nie zadziała przy forward, więc sprawdzaj prawa także przed nim.`), BROWSER, FOLLOW) },
    22: { prompt: 'Przenieś stare adresy sklepu na nowe kodem 301 i zachowaj parametry. Skróć łańcuch /a → /b → /c do jednego kroku. Wykryj pętlę w mapie.', hint: 'Znajdź cel końcowy przy tworzeniu mapy, a nie przy każdym żądaniu.', solution: S(`static Map<String, String> shorten(Map<String, String> moved) {
    Map<String, String> result = new TreeMap<>();
    for (String start : moved.keySet()) {
        Set<String> seen = new HashSet<>();
        String target = start;
        while (moved.containsKey(target)) {
            if (!seen.add(target)) throw new IllegalArgumentException("pętla przy " + start);
            target = moved.get(target);
        }
        result.put(start, target);
    }
    return result;
}

static class MovedServlet extends HttpServlet {
    private final Map<String, String> moved;

    MovedServlet(Map<String, String> moved) {
        this.moved = shorten(moved);
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String target = moved.get(request.getServletPath() + (request.getPathInfo() == null ? "" : request.getPathInfo()));
        if (target == null) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }
        response.setStatus(HttpServletResponse.SC_MOVED_PERMANENTLY);
        response.setHeader("Location", request.getContextPath() + target + (request.getQueryString() == null ? "" : "?" + request.getQueryString()));
    }
}

` + main(`Map<String, String> moved = Map.of("/buty.php", "/obuwie", "/obuwie", "/buty");
try (Server server = new Server().add("/", new MovedServlet(moved)).start()) {
    for (String path : List.of("/buty.php?kolor=czarny", "/obuwie", "/smok")) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + " " + response.statusCode() + " " + response.headers().firstValue("Location").orElse("-"));
    }
}
try {
    shorten(Map.of("/x", "/y", "/y", "/x"));
} catch (IllegalArgumentException e) {
    System.out.println("mapa odrzucona: pętla");
}
// 301 /buty?kolor=czarny, 301 /buty, 404 -, mapa odrzucona: pętla
// Najpierw sprawdź przenosiny kodem 302. 301 przeglądarki pamiętają.`)) },
    23: { prompt: 'Program wołający /api bez logowania dostaje formularz HTML z kodem 200, bo poszedł za przekierowaniem. Napraw: dla API 401, dla przeglądarki redirect.', hint: 'Rozróżnij po adresie /api/. Zrób to w jednym filtrze.', solution: S(FL('LoginFilter', `if (request.getSession(false) != null || request.getServletPath().equals("/login")) {
    chain.doFilter(request, response);
    return;
}
if (fixed && request.getServletPath().startsWith("/api/")) {
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    response.setContentType("application/json");
    response.getWriter().print("{\\"blad\\":\\"zaloguj sie\\"}");
    return;
}
response.sendRedirect("/login");`, `private final boolean fixed;

LoginFilter(boolean fixed) {
    this.fixed = fixed;
}`) + get('LoginServlet', 'response.getWriter().print("<form>");') + get('PageServlet', 'response.getWriter().print("dane");') + main(`for (boolean fixed : new boolean[]{false, true}) {
    try (Server server = new Server().add("/login", new LoginServlet()).add("/konto", new PageServlet()).add("/api/ceny", new PageServlet())) {
        filter(server, "logowanie", new LoginFilter(fixed), "/*");
        server.start();
        System.out.println((fixed ? "po: " : "przed: ") + follow(new Browser(server), "GET", "/api/ceny"));
        if (fixed) System.out.println(follow(new Browser(server), "GET", "/konto"));
    }
}
// przed: GET /api/ceny 302 -> GET /login 200 [<form>]
// po: GET /api/ceny 401 [{"blad":"zaloguj sie"}]
// GET /konto 302 -> GET /login 200 [<form>]`), BROWSER, FOLLOW, FILTR) },
    24: { prompt: 'Klient klika „Kupuję” dwa razy, zanim przyjdzie odpowiedź. PRG tu nie pomoże. Dodaj do formularza numer zamówienia i przyjmij go raz.', hint: 'ConcurrentHashMap.putIfAbsent(numer, zamówienie). Drugi klik ma dostać to samo przekierowanie.', solution: S(`static final Map<String, Integer> ORDERS = new ConcurrentHashMap<>();
static final AtomicInteger NEXT = new AtomicInteger();

` + oba('OrderServlet', 'response.getWriter().print(UUID.randomUUID()); // ukryte pole formularza', `String key = request.getParameter("numer");
if (key == null || key.length() != 36) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
int id = ORDERS.computeIfAbsent(key, unused -> NEXT.incrementAndGet()); // tworzy najwyżej raz
response.sendRedirect("/zamowienia/" + id);`) + main(`try (Server server = new Server().add("/zamow", new OrderServlet()).start()) {
    String key = server.get("/zamow");
    List<CompletableFuture<String>> clicks = new ArrayList<>();
    for (int i = 0; i < 2; i++) {
        clicks.add(CompletableFuture.supplyAsync(() -> {
            try {
                return server.send("POST", "/zamow?numer=" + key).headers().firstValue("Location").orElse("-");
            } catch (IOException | InterruptedException e) {
                throw new IllegalStateException(e);
            }
        }));
    }
    for (CompletableFuture<String> click : clicks) System.out.println(click.join()); // dwa razy /zamowienia/1
    System.out.println("zamówień: " + ORDERS.size()); // 1
}
// W prawdziwym sklepie pilnuje tego unikalna kolumna w bazie, bo serwerów jest kilka.`)) },
    25: { prompt: 'Dwie karty zapisują naraz różne rzeczy. Pokaż, że wspólny komunikat w sesji trafia do złej karty, i napraw numerem w adresie.', hint: 'Klucz w sesji: „komunikat-” + losowy numer. Numer dopisz do adresu przekierowania.', solution: S(post('SaveServlet', `String what = request.getParameter("co");
if (request.getParameter("numer") == null) {
    request.getSession().setAttribute("komunikat", what);
    response.sendRedirect("/lista");
} else {
    String id = UUID.randomUUID().toString();
    request.getSession().setAttribute("komunikat-" + id, what);
    response.sendRedirect("/lista?k=" + id);
}`) + get('ListServlet', `String id = request.getParameter("k");
String name = id == null ? "komunikat" : "komunikat-" + id;
HttpSession session = request.getSession();
Object message = session.getAttribute(name);
session.removeAttribute(name);
response.getWriter().print(message);`) + main(`try (Server server = new Server().add("/zapisz", new SaveServlet()).add("/lista", new ListServlet()).start()) {
    for (String option : List.of("", "&numer=tak")) {
        Browser browser = new Browser(server);
        browser.get("/lista"); // sesja wspólna dla kart
        String first = browser.send("POST", "/zapisz?co=buty" + option).headers().firstValue("Location").orElseThrow();
        String second = browser.send("POST", "/zapisz?co=czapka" + option).headers().firstValue("Location").orElseThrow();
        System.out.println("karta 1: " + browser.get(first) + ", karta 2: " + browser.get(second));
    }
}
// karta 1: czapka, karta 2: null; potem karta 1: buty, karta 2: czapka`), BROWSER) },
    26: { prompt: 'Nazwa widoku pochodzi z parametru: ?widok=pomoc. Pokaż, jak klient otworzy widok administratora, i napraw to.', hint: 'forward() dociera do /WEB-INF i omija filtry ustawione na REQUEST. Użyj listy dozwolonych nazw.', solution: S(`static class ViewServlet extends HttpServlet {
    private static final Set<String> PUBLIC = Set.of("pomoc", "kontakt");
    private final boolean fixed;

    ViewServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String view = request.getParameter("widok");
        if (fixed && !PUBLIC.contains(String.valueOf(view))) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }
        request.getRequestDispatcher("/WEB-INF/" + view).forward(request, response);
    }
}

` + get('HelpView', 'response.getWriter().print("pomoc");') + get('AdminView', 'response.getWriter().print("lista klientow");') + main(`for (boolean fixed : new boolean[]{false, true}) {
    try (Server server = new Server().add("/strona", new ViewServlet(fixed)).add("/WEB-INF/pomoc", new HelpView()).add("/WEB-INF/admin", new AdminView()).start()) {
        for (String view : List.of("pomoc", "admin")) {
            HttpResponse<String> response = server.send("GET", "/strona?widok=" + view);
            System.out.println((fixed ? "po: " : "przed: ") + view + " " + response.statusCode() + (response.statusCode() == 200 ? " " + response.body() : ""));
        }
    }
}
// przed: pomoc 200 pomoc, admin 200 lista klientow; po: pomoc 200 pomoc, admin 404`)) },
    27: { prompt: 'Dodaj do forward parametry w adresie celu: "/cel?sortuj=cena". Sprawdź, co wygra, gdy klient przysłał sortuj=nazwa.', hint: 'getParameter() da wartość z forward, a getParameterValues() obie.', solution: S(get('SourceServlet', FW('/cel?sortuj=cena'), SE) + get('TargetServlet', 'response.getWriter().print(request.getParameter("sortuj") + " " + Arrays.toString(request.getParameterValues("sortuj")) + " strona=" + request.getParameter("strona"));') + main(`try (Server server = new Server().add("/buty", new SourceServlet()).add("/cel", new TargetServlet()).start()) {
    System.out.println(server.get("/buty?strona=2")); // cena [cena] strona=2
    System.out.println(server.get("/buty?strona=2&sortuj=nazwa")); // cena [cena, nazwa] strona=2
}
// Do przekazania obiektów użyj atrybutów. Parametry są zawsze tekstem.`)) },
    28: { prompt: 'Adres pierwszego żądania po forward: zapisz go w dzienniku celu. Obsłuż wejście wprost i forward przez dwa serwlety.', hint: 'RequestDispatcher.FORWARD_REQUEST_URI pamięta adres początkowy, także przy dwóch przekazaniach.', solution: S(get('FirstServlet', FW('/drugi'), SE) + get('SecondServlet', FW('/cel'), SE) + get('TargetServlet', `Object original = request.getAttribute(RequestDispatcher.FORWARD_REQUEST_URI);
String entered = original == null ? request.getRequestURI() : original.toString();
response.getWriter().print("klient wpisal " + entered + ", dziala " + request.getServletPath());`) + main(`try (Server server = new Server().add("/pierwszy", new FirstServlet()).add("/drugi", new SecondServlet()).add("/cel", new TargetServlet()).start()) {
    for (String path : List.of("/cel", "/drugi", "/pierwszy")) System.out.println(server.get(path));
}
// klient wpisal /cel, /drugi, /pierwszy; za każdym razem dziala /cel`)) },
    29: { prompt: 'Cel forward nie istnieje. Sprawdź, co zwraca getRequestDispatcher(), i napisz metodę, która da czytelny błąd zamiast NullPointerException.', hint: 'null dostaniesz też dla pełnego adresu https://. Forward nie wychodzi poza aplikację.', solution: S(`static void forward(String path, HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
    RequestDispatcher dispatcher = request.getRequestDispatcher(path);
    if (dispatcher == null) {
        System.out.println("dziennik: nie ma celu " + path);
        response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR); // błąd programisty, a nie klienta
        return;
    }
    dispatcher.forward(request, response);
}

` + get('PageServlet', 'forward(request.getParameter("cel").equals("dobry") ? "/cel" : request.getParameter("cel").equals("obcy") ? "https://sklep.example" : "/clel", request, response); // adresy z kodu', SE) + get('TargetServlet', 'response.getWriter().print("cel");') + main(`try (Server server = new Server().add("/strona", new PageServlet()).add("/cel", new TargetServlet()).start()) {
    for (String target : List.of("dobry", "obcy", "literowka")) System.out.println(target + " " + server.send("GET", "/strona?cel=" + target).statusCode());
}
// dobry 200; nie ma celu https://sklep.example, 500; nie ma celu /clel, 500
// Gdy aplikacja ma serwlet pod „/”, literówka nie da null, tylko jego stronę 404.`)) },
    30: { prompt: 'Złóż zakup: błędny formularz przez forward z kodem 400, dobry zapis, 303, jednorazowy komunikat i powrót tylko na własny adres. Sprawdź odświeżenie.', hint: 'Jeden serwlet dla /zamow i widok w /WEB-INF. Adres powrotu sprawdź przed użyciem.', solution: S(`static final AtomicInteger ORDERS = new AtomicInteger();

` + post('OrderServlet', `String count = request.getParameter("ile");
if (count == null || !count.matches("[1-9][0-9]?")) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    request.setAttribute("blad", "ile: od 1 do 99");
    ${FW('/WEB-INF/formularz')}
    return;
}
int id = ORDERS.incrementAndGet();
request.getSession().setAttribute("komunikat", "zamowienie " + id);
String back = request.getParameter("powrot");
boolean own = back != null && back.matches("/[a-z0-9/-]*") && !back.startsWith("//");
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + (own ? back : "/konto"));`, SE) + KL('FormView', metoda('service', 'response.getWriter().print("formularz, " + request.getAttribute("blad"));')) + get('PageServlet', `HttpSession session = request.getSession(false);
Object message = session == null ? null : session.getAttribute("komunikat");
if (message != null) session.removeAttribute("komunikat");
response.getWriter().print(request.getServletPath() + (message == null ? "" : " " + message));`) + main(`try (Server server = new Server().add("/zamow", new OrderServlet()).add("/WEB-INF/formularz", new FormView()).add("/konto", new PageServlet()).add("/buty", new PageServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(follow(browser, "POST", "/zamow?ile=0"));
    System.out.println(follow(browser, "POST", "/zamow?ile=2&powrot=/buty"));
    System.out.println(follow(browser, "GET", "/buty")); // odświeżenie
    System.out.println(follow(browser, "POST", "/zamow?ile=1&powrot=//zly.example"));
    System.out.println("zamówień: " + ORDERS);
}
// 400 [formularz, ile: od 1 do 99]
// 303 -> GET /buty 200 [/buty zamowienie 1]; GET /buty 200 [/buty]
// 303 -> GET /konto 200 [/konto zamowienie 2]; zamówień: 2`), BROWSER, FOLLOW) },
  },
  quiz: {
    1: Q('D', 'Ile żądań HTTP wysyła klient przy forward, a ile przy redirect?', ['Dwa i jedno', 'Po jednym', 'Po dwa', 'Jedno i dwa'], 'Forward dzieje się w serwerze. Przy redirect przeglądarka idzie pod nowy adres sama.'),
    2: Q('A', 'Czy po forward() zmieni się adres w przeglądarce?', ['Nie', 'Tak', 'Tylko dla POST', 'Tak, po odświeżeniu strony'], 'Przeglądarka nie wie o przekazaniu. Odświeżenie powtórzy stary adres.'),
    3: Q('D', 'setAttribute() i potem forward(). Czy cel zobaczy atrybut?', ['Nie', 'Tylko tekst', 'Po odświeżeniu', 'Tak, to to samo żądanie'], 'Tak kontroler przekazuje dane do widoku.'),
    4: Q('B', 'request.setAttribute() i potem sendRedirect(). Co z atrybutem?', ['Trafi do adresu', 'Przepadnie', 'Trafi do sesji', 'Przeglądarka odeśle go w ciasteczku'], 'Drugie żądanie to nowy obiekt. Użyj sesji albo parametru.'),
    5: Q('A', 'Jaki kod wysyła sendRedirect()?', ['302', '200', '404', '500'], 'Razem z nagłówkiem Location. Inny kod ustawisz przez setStatus() i setHeader().'),
    6: Q('B', 'Czy HttpClient z Javy sam idzie za przekierowaniem?', ['Tak', 'Domyślnie nie', 'Tylko za 301', 'Tak, ale najwyżej jeden raz na minutę'], 'Włącz followRedirects(HttpClient.Redirect.NORMAL). W testach wyłączone bywa wygodniejsze.'),
    7: Q('C', 'Kiedy wybrać forward?', ['Po zapisaniu zamówienia', 'Gdy cel jest na innej stronie', 'Gdy serwlet przygotował dane dla widoku', 'Gdy adres strony zmienił się na stałe'], 'Dane idą w atrybutach, a klient widzi jeden adres.'),
    8: Q('D', 'Co to jest Post/Redirect/Get?', ['Trzy formularze', 'Rodzaj bazy', 'Sposób szyfrowania', 'Zapis, przekierowanie i obejrzenie wyniku przez GET'], 'Dzięki temu odświeżenie powtarza GET, a nie zakup.'),
    9: Q('C', 'Filtr na /* i forward(). Ile razy domyślnie zadziała?', ['Dwa', 'Zero', 'Raz', 'Tyle, ile jest serwletów'], 'Domyślnie filtr widzi żądania od klienta. Dla forward trzeba dodać FORWARD.'),
    10: Q('A', 'Żądanie POST, potem forward(). Jaką metodę zobaczy cel?', ['POST', 'GET', 'HEAD', 'FORWARD'], 'To to samo żądanie. Cel z samym doGet() odpowie 405.'),
    11: QD('B', 'Co dostanie klient po GET /a?', ['ab', 'b', 'a', 'Kod 500'], 'Forward czyści to, co czekało w buforze.', 'response.getWriter().print("a");\n' + FW('/b'), 'response.getWriter().print("b");'),
    12: QD('D', 'Co dostanie klient po GET /a?', ['ba', 'ab', 'a', 'b'], 'Po forward() odpowiedź jest zamknięta, więc dopisek ginie bez błędu.', FW('/b') + '\nresponse.getWriter().print("a");', 'response.getWriter().print("b");'),
    13: QD('D', 'Co dostanie klient po GET /a?', ['b', 'null', 'x', '1'], 'Atrybut należy do żądania, a forward przekazuje to samo żądanie.', 'request.setAttribute("x", 1);\n' + FW('/b'), 'response.getWriter().print(request.getAttribute("x"));'),
    14: QD('D', 'Jaki kod i co w Location po GET /a?', ['200 i /b', '404 i brak', '301 i /b', '302 i /b'], 'sendRedirect() wysyła 302. Serwlet /b jeszcze się nie uruchomił.', 'response.sendRedirect("/b");', 'response.getWriter().print("b");', { co: 'naglowek:Location', ocz: '/b' }),
    15: QD('C', 'Co pokaże konsola po GET /a?', ['nic', 'b', 'usunięto', 'usunięto b'], 'sendRedirect() nie kończy metody. Brakuje return.', 'response.sendRedirect("/b");\nSystem.out.println("usunięto");', 'System.out.println("b");', { co: 'konsola' }),
    16: QD('B', 'Co dostanie klient po GET /a?', ['b', '[b]', '[]', 'b[]'], 'include() wkleja fragment i wraca, więc serwlet pisze dalej.', 'response.getWriter().print("[");\nrequest.getRequestDispatcher("/b").include(request, response);\nresponse.getWriter().print("]");', 'response.getWriter().print("b");'),
    17: QD('C', 'Jaki kod dostanie GET /a?', ['404', '500', '200', '302'], 'Fragment wklejony przez include() nie może zmienić kodu całej strony.', 'request.getRequestDispatcher("/b").include(request, response);', 'response.setStatus(404);\nresponse.getWriter().print("menu");', { co: 'kod' }),
    18: QD('C', 'Jaki kod dostanie GET /a?', ['200', '404', '500', '302'], 'Adresu /c nikt nie obsługuje, więc getRequestDispatcher() dał null i jest NullPointerException.', FW('/c'), 'response.getWriter().print("b");', { co: 'kod' }),
    19: QD('D', 'Co odpowie GET /a?', ['/a', 'null', '/b /a', '/b'], 'Po forward serwlet widzi adres celu. Pierwszy jest w atrybucie FORWARD_REQUEST_URI.', FW('/b'), 'response.getWriter().print(request.getServletPath());'),
    20: QD('B', 'Co odpowie GET /a?x=1?', ['1', '2', 'null', '12'], 'Parametr dopisany do adresu forward ma pierwszeństwo przed tym od klienta.', FW('/b?x=2'), 'response.getWriter().print(request.getParameter("x"));', { z: ['GET /a?x=1'] }),
    21: QD('C', 'Jaki kod dostanie GET /a?', ['302', '500', '200', '404'], 'Część strony wyszła z kodem 200. Potem sendRedirect() rzuca wyjątek, ale kodu już nie zmieni.', 'response.getWriter().print("a");\nresponse.flushBuffer();\ntry {\n    response.sendRedirect("/b");\n} catch (IllegalStateException e) {\n    // za późno\n}', 'response.getWriter().print("b");', { co: 'kod' }),
    22: QD('C', 'Jaki kod dostanie GET /a?', ['200', '404', '201', '302'], 'Forward czyści treść, ale kod i nagłówki ustawione wcześniej zostają.', 'response.setStatus(201);\n' + FW('/b'), 'response.getWriter().print("b");', { co: 'kod' }),
    23: Q('A', 'Co wypisze:', ['/konto/lista', '/lista', '/konto/edycja/lista', 'lista'], 'Adres względny zastępuje ostatni kawałek obecnego adresu.', PR('java.net.URI page = java.net.URI.create("/konto/edycja");\nSystem.out.println(page.resolve("lista"));')),
    24: Q('C', 'Co wypisze:', ['/konto/lista', '/lista', '/konto/edycja/lista', 'lista'], 'Ukośnik na końcu oznacza katalog, więc nowy kawałek trafia do środka.', PR('java.net.URI page = java.net.URI.create("/konto/edycja/");\nSystem.out.println(page.resolve("lista"));')),
    25: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], '//zly.example też zaczyna się od „/”, a prowadzi na obcą stronę. Ten warunek nie wystarczy.', PR('String back = "//zly.example/login";\nSystem.out.println(back.startsWith("/"));')),
    26: Q('C', 'Co wypisze:', ['a&b', 'a+b', 'a%26b', 'a%20b'], 'Bez kodowania znak & zacząłby następny parametr i część tekstu by zginęła.', PR('System.out.println(java.net.URLEncoder.encode("a&b", java.nio.charset.StandardCharsets.UTF_8));')),
    27: Q('D', 'Po zakupie klient odświeża stronę i pojawia się pytanie o ponowne wysłanie formularza. Co jest źle?', ['Za wolny serwer', 'Zły CSS', 'Brak ciasteczek', 'POST odpowiedział stroną zamiast przekierowaniem'], 'Po zgodzie klient kupi drugi raz. Odeślij 303.'),
    28: Q('B', 'Który kod najlepiej pasuje po zapisaniu formularza?', ['200', '303', '308', '404'], '303 znaczy: zobacz wynik pod tym adresem metodą GET.'),
    29: Q('D', 'Czym 307 różni się od 303?', ['Jest na stałe', 'Nie ma Location', 'Działa tylko w HTTPS', 'Zachowuje metodę i treść'], 'Po 307 przeglądarka powtórzy POST. Po zapisie to zły wybór.'),
    30: Q('C', 'Strona przeniosła się na zawsze. Jaki kod?', ['302', '303', '301', '307'], 'Wyszukiwarka zapamięta nowy adres. Przeglądarka też, więc sprawdź go dwa razy.'),
    31: Q('A', 'Ktoś wysłał błędne 301 i już je poprawił. Czemu część klientów nadal idzie pod zły adres?', ['Przeglądarka zapamiętała 301', 'Serwer jest wolny', 'Mają starą Javę', 'Location działa tylko raz dziennie'], 'Najpierw używaj 302, a na 301 zmień, gdy wszystko działa.'),
    32: Q('D', 'Dwa kliknięcia „Kupuję” w jednej sekundzie. Czy PRG wystarczy?', ['Tak', 'Tak, z kodem 303', 'Tak, w HTTPS', 'Nie, potrzebny jest numer przyjmowany raz'], 'Oba POST-y wyszły przed odpowiedzią. PRG chroni przed odświeżeniem.'),
    33: Q('A', 'sendRedirect("/login") w środku if, dalej usuwanie konta. Czego brakuje?', ['return', 'finally', 'flush()', 'drugiego sendRedirect()'], 'Klient zobaczy logowanie, a konto i tak zniknie.'),
    34: Q('B', 'Aplikacja działa pod /sklep. Dokąd prowadzi sendRedirect("/konto")?', ['/sklep/konto', '/konto', '/konto/sklep', 'Do strony głównej aplikacji'], 'Ukośnik liczy się od początku domeny. Dodaj getContextPath().'),
    35: Q('C', 'Aplikacja działa pod /sklep. Co wpisać w getRequestDispatcher()?', ['/sklep/konto', 'https://sklep/konto', '/konto', 'getContextPath() + "/konto"'], 'Forward nie wychodzi poza aplikację, więc nazwy się nie dodaje.'),
    36: Q('B', 'Czy forward może przekazać na inną domenę?', ['Tak', 'Nie, użyj redirect', 'Tylko w HTTPS', 'Tak, po zalogowaniu się klienta'], 'Dla pełnego adresu dostaniesz null zamiast obiektu.'),
    37: Q('B', 'sendRedirect(request.getParameter("powrot")). Jakie jest ryzyko?', ['Żadne', 'Link ze sklepu zaprowadzi na stronę oszusta', 'Wolniejsza strona', 'Zniknie sesja klienta'], 'Klient ufa adresowi sklepu i wpisze hasło na podróbce. To open redirect.'),
    38: Q('A', 'Jak bezpiecznie obsłużyć powrót po logowaniu?', ['Wpuścić tylko własne ścieżki', 'Ufać parametrowi', 'Usunąć logowanie', 'Zaszyfrować stronę logowania'], 'Jeden ukośnik na początku, bez „//”, „\\” i znaków sterujących.'),
    39: Q('D', 'Czemu "/\\zly.example" jest groźne?', ['Jest za długie', 'Java go nie zapisze', 'Serwer się zatrzyma', 'Przeglądarka czyta „\\” jak „/”'], 'Wychodzi z tego //zly.example, czyli obca strona.'),
    40: Q('A', 'Powrót na /lista?rok=2026&strona=2 gubi stronę. Czemu?', ['Adres powrotu nie był zakodowany', 'Parametry są za krótkie', 'POST kasuje liczby', 'Serwer przyjmuje tylko jeden parametr'], '&strona=2 stało się parametrem logowania. Użyj URLEncoder.encode().'),
    41: Q('B', 'sendRedirect("/szukaj?q=żółte") w Tomcacie 10.1. Co się stanie?', ['Działa zawsze', 'Może zginąć nagłówek Location', 'Litery zmienią się w ą', 'Tomcat przetłumaczy je na angielski'], 'W adresie wolno użyć tylko zwykłych znaków. Zakoduj tekst.'),
    42: Q('B', 'Klient widzi ERR_TOO_MANY_REDIRECTS. Co to znaczy?', ['Za wolne łącze', 'Strony odsyłają do siebie w kółko', 'Zły certyfikat', 'Za dużo osób na stronie'], 'Częsty przypadek: /login też wymaga logowania.'),
    43: Q('A', 'Jak szybko zobaczyć wszystkie przekierowania?', ['curl -sIL adres', 'ping adres', 'Odświeżyć stronę', 'Zajrzeć do historii przeglądarki'], '-I pokazuje nagłówki, a -L idzie dalej. W przeglądarce włącz „Preserve log”.'),
    44: Q('C', 'http → https → www → /nowa. Co poprawić?', ['Dodać jeszcze jeden krok', 'Nic', 'Przekierować od razu na koniec', 'Zmienić wszystkie kody na 200'], 'Każdy krok to dodatkowa podróż przez sieć. Na telefonie to łatwo odczuć.'),
    45: Q('C', 'Forward nie wymaga nowego żądania. Czy zawsze jest lepszy?', ['Tak', 'Tak, bo szybszy', 'Nie, po zapisie grozi podwójnym zakupem', 'Tak, jeśli strona jest krótka'], 'Wybieraj według skutku, a nie szybkości.'),
    46: Q('A', 'Co to jest komunikat jednorazowy (flash)?', ['Tekst w sesji usuwany przy pierwszym odczycie', 'Animacja', 'Reklama', 'Ciasteczko ważne przez cały rok'], 'Pozwala pokazać „zapisano” po przekierowaniu.'),
    47: Q('B', 'Komunikat jednorazowy pokazuje się po każdym odświeżeniu. Czego brakuje?', ['Redirect', 'Usunięcia z sesji po odczycie', 'Ciasteczka', 'Dłuższego czasu życia sesji'], 'Odczytaj, usuń z sesji i dopiero wyświetl. Kolejne wejście nic już nie znajdzie.'),
    48: Q('B', 'Dwie karty zapisują naraz i komunikat trafia do złej. Czemu?', ['Różne przeglądarki', 'Karty mają wspólną sesję', 'Za mało pamięci', 'Forward zmienił kolejność kart'], 'Dodaj numer komunikatu do adresu i do klucza w sesji.'),
    49: Q('D', 'Komunikat przekazujesz w adresie: ?info=Zapisano. Co jest ryzykiem?', ['Adres się zapisze', 'Nic', 'Zniknie sesja', 'Każdy może podsunąć link z własnym tekstem'], 'Przesyłaj krótki kod, np. info=1, a tekst wybieraj na serwerze.'),
    50: Q('B', 'Formularz ma błąd. Co jest najwygodniejsze dla klienta?', ['Pusta strona', 'Ten sam formularz z danymi i komunikatem', 'Przekierowanie na start', 'Kod 200 z tekstem „spróbuj jeszcze raz”'], 'Forward przeniesie wpisane parametry. Ustaw kod 400 lub 422.'),
    51: Q('B', 'Po forward cel wypisuje parametr klienta wprost do HTML. Co grozi?', ['Nic', 'XSS', 'Pętla', 'Podwójne wysłanie odpowiedzi'], 'Forward niczego nie czyści. Zamień znaki <, >, & i cudzysłowy.'),
    52: Q('C', 'forward("/WEB-INF/" + request.getParameter("widok")). Co jest źle?', ['Brak spacji', 'Za krótka nazwa', 'Klient wybierze dowolny widok', 'WEB-INF działa tylko z redirect'], 'Tak otworzy np. widok administratora. Użyj listy dozwolonych nazw.'),
    53: Q('A', 'Po co trzymać widoki w /WEB-INF?', ['Nie da się ich otworzyć adresem', 'Są szybsze', 'Są szyfrowane', 'Przeglądarka lepiej je zapamiętuje'], 'Widok bez danych z serwletu i tak byłby pusty.'),
    54: Q('D', 'Filtr ochrony pilnuje /admin/*. Serwlet /menu robi forward na /admin/lista. Co się stanie?', ['Filtr zatrzyma', 'Kod 403', 'Przekierowanie', 'Filtr domyślnie nie zadziała'], 'Dodaj FORWARD albo sprawdź prawa przed przekazaniem.'),
    55: Q('D', 'Który serwlet kończy odpowiedź po forward()?', ['Pierwszy', 'Oba na zmianę', 'Filtr', 'Docelowy'], 'Kod po forward() działa, ale niczego już nie dopisze.'),
    56: Q('B', 'Czym include() różni się od forward()?', ['Niczym', 'Wraca, a strona może pisać dalej', 'Wysyła drugie żądanie', 'Działa tylko z plikami CSS'], 'Nadaje się do menu i stopki, bo z kilku kawałków składasz jedną stronę.'),
    57: Q('A', 'Fragment z include() rzucił wyjątek. Jak uratować stronę?', ['Złapać go i pominąć fragment', 'Nic nie robić', 'Wysłać redirect', 'Wywołać include() dziesięć razy'], 'Fragment zbieraj w pamięci, żeby nie zostało pół listy.'),
    58: Q('C', 'Strona używa getWriter(), a wklejany fragment getOutputStream(). Skutek?', ['Działa', 'Podwójny tekst', 'IllegalStateException', 'Strona będzie bez polskich liter'], 'W jednej odpowiedzi wolno użyć tylko jednego z nich.'),
    59: Q('D', 'POST przez forward trafia do serwletu z samym doGet(). Kod?', ['200', '404', '500', '405'], 'Metoda została POST. Po zapisie użyj 303, a cel dostanie GET.'),
    60: Q('B', 'Czy przeglądarka po 302 powtórzy POST?', ['Zawsze', 'Zwykle wyśle GET', 'Nigdy nie pójdzie dalej', 'Zapyta klienta, którą metodę wybrać'], 'Tak działają przeglądarki od lat. 303 mówi to wprost, a 307 zachowuje POST.'),
    61: Q('A', 'Czy redirect zachowa nagłówki, które dodał filtr do żądania?', ['Nie, to nowe żądanie', 'Tak', 'Tylko X-', 'Tak, jeśli cel jest w tej samej aplikacji'], 'Nowe żądanie tworzy przeglądarka. Filtr doda je ponownie.'),
    62: Q('A', 'Czy ciasteczko ustawione razem z redirect dotrze do przeglądarki?', ['Tak', 'Nie', 'Tylko przy 301', 'Tylko wtedy, gdy strona ma treść'], 'Set-Cookie to nagłówek odpowiedzi 302. Tak działa logowanie.'),
    63: Q('B', 'Program woła API i dostaje 200 z formularzem logowania. Czemu?', ['API jest zepsute', 'Poszedł za przekierowaniem na /login', 'Zły JSON', 'Serwer pomylił programy klientów'], 'Formularz ma kod 200, więc wygląda na sukces. Dla API zwracaj 401, a nie redirect.'),
    64: Q('D', 'fetch() w JavaScripcie dostał redirect. Co zobaczy kod?', ['302', 'Nic', 'Błąd składni', 'Odpowiedź z ostatniego adresu'], 'fetch() idzie dalej sam. response.redirected powie, że tak było.'),
    65: Q('C', 'Gdzie widać pierwszy adres po forward?', ['W getRequestURI()', 'W Location', 'W atrybucie FORWARD_REQUEST_URI', 'W ciasteczku ustawionym przez serwer'], 'Przydaje się w dzienniku i na stronie błędu.'),
    66: Q('C', 'forward() rzuca „Cannot forward after response has been committed”. Co się stało?', ['Zły adres', 'Brak pamięci', 'Część odpowiedzi już wyszła', 'Serwlet docelowy jeszcze nie wystartował'], 'Podejmij decyzję przed pierwszym print().'),
    67: Q('C', 'Kod działał, aż strona urosła i forward zaczął zawodzić. Czemu?', ['Serwer się zestarzał', 'Zmienił się adres', 'Bufor (8 KB) się przepełnił i odpowiedź wyszła', 'Forward ma limit pięciu wywołań'], 'Krótka strona czeka w buforze, a długa już nie.'),
    68: Q('D', 'Dwa razy sendRedirect() w jednej metodzie. Skutek?', ['Wygra drugi', 'Dwa żądania', 'Połączą się adresy', 'IllegalStateException'], 'Pierwszy zamknął odpowiedź. Zwykle winny jest brak return.'),
    69: Q('A', 'Serwlet robi forward sam do siebie bez warunku. Co się stanie?', ['StackOverflowError i kod 500', 'Nic', 'Strona się odświeży', 'Przeglądarka przerwie po 20 próbach'], 'To zwykłe wywołania metod w serwerze, więc kończy się stos.'),
    70: Q('A', 'Co w Spring MVC robi return "redirect:/koszyk"?', ['Wysyła 302', 'Forward do widoku', 'Szuka pliku redirect', 'Uruchamia koszyk w osobnym wątku'], 'Nazwę aplikacji Spring dodaje sam. Bez przedrostka byłby to widok.'),
    71: Q('B', 'Co w Spring MVC robi return "koszyk"?', ['Przekierowuje', 'Wyświetla widok o tej nazwie', 'Wypisuje tekst', 'Usuwa koszyk aktualnego klienta'], 'Tekst wprost wypisze dopiero metoda z @ResponseBody lub @RestController.'),
    72: Q('B', 'Jak w Springu przekazać komunikat przez redirect?', ['Model.addAttribute()', 'addFlashAttribute()', 'static String', 'Przez nazwę klasy kontrolera'], 'Spring trzyma go w sesji do następnego żądania. Zwykły atrybut trafiłby do adresu.'),
    73: Q('B', 'Strona ma numer w adresie po redirect: /zamowienia/7. Co trzeba sprawdzić?', ['Kolor', 'Czy zamówienie należy do tej osoby', 'Długość numeru', 'Czy numer jest liczbą parzystą'], 'Klient może wpisać 8. Redirect nie jest ochroną.'),
    74: Q('C', 'Hasło jednorazowe w adresie przekierowania. Co jest źle?', ['Jest za krótkie', 'Nic', 'Zostanie w historii i dziennikach', 'Adres nie może mieć cyfr'], 'Tajne dane trzymaj w sesji albo ciasteczku HttpOnly.'),
    75: Q('A', 'Użytkownik wciska Wstecz po PRG. Dokąd wróci?', ['Do formularza', 'Do POST', 'Do przekierowania', 'Do wyniku, bo Wstecz jest zablokowane'], 'Przekierowanie nie zostaje w historii, więc formularza nie wyśle ponownie.'),
    76: Q('A', 'Jak przetestować PRG?', ['Sprawdzić 303, Location i jeden zapis po odświeżeniu', 'Sprawdzić tylko 200', 'Policzyć litery', 'Poprosić klienta o próbny zakup'], 'Klient testowy nie powinien sam iść za przekierowaniem.'),
    77: Q('D', 'Test dostaje 200, choć serwlet miał przekierować. Co sprawdzisz?', ['Kolory', 'Wersję HTML', 'Rozmiar okna', 'Czy klient nie poszedł za redirect sam'], 'Np. curl -L i wiele bibliotek robi to po cichu.'),
    78: Q('C', 'Wylogowanie: co zrobić po session.invalidate()?', ['forward na /konto', 'Nic', 'Redirect na stronę publiczną', 'Zapisać imię w unieważnionej sesji'], 'Adres się zmieni, a odświeżenie nie powtórzy wylogowania.'),
    79: Q('D', 'setAttribute() na sesji po invalidate(), przed redirect. Skutek?', ['Działa', 'Nowa sesja', 'Pusty komunikat', 'IllegalStateException'], 'Utwórz nową sesję przez getSession() albo dodaj kod do adresu.'),
    80: Q('C', 'Po co jest nagłówek Vary, gdy redirect zależy od języka?', ['Do liczenia klientów', 'Do szyfrowania', 'Żeby pośrednik nie dał Polakom strony dla Niemców', 'Żeby przeglądarka zmieniła język menu'], 'Bez Vary: Accept-Language zapamięta jedną odpowiedź dla wszystkich.'),
    81: Q('C', 'Za pośrednikiem HTTPS redirect prowadzi na http://. Czemu?', ['Zły certyfikat', 'Stara przeglądarka', 'Aplikacja nie wie o HTTPS przed nią', 'sendRedirect() zawsze wybiera http'], 'Ustaw RemoteIpValve albo używaj ścieżek od „/”, bez domeny.'),
    82: Q('C', 'Czy można wysłać kod 303 przez sendRedirect(adres) w Servlet 6.0?', ['Tak, zawsze', 'Tak, dla POST', 'Nie, ustaw kod i Location ręcznie', 'Nie, 303 istnieje tylko w Springu'], 'sendRedirect() z kodem doszło dopiero w Servlet 6.1.'),
    83: Q('D', 'Redirect na adres z wejściem klienta i znakiem nowej linii. Co próbuje atakujący?', ['Przyspieszyć stronę', 'Zmienić czcionkę', 'Zapisać plik', 'Dodać własny nagłówek'], 'Nowe serwery to blokują, ale i tak odrzucaj znaki sterujące.'),
    84: Q('A', 'Który adres jest własny i bezpieczny?', ['/konto/dane', '//konto/dane', 'https:/konto', '/\\konto/dane'], 'Pozostałe przeglądarka może potraktować jak inną domenę.'),
    85: Q('B', 'Serwlet A robi forward do B, a B do C. Ile żądań wysłał klient?', ['Trzy', 'Jedno', 'Dwa', 'Zero'], 'Ale takie łańcuchy trudno czytać. Wspólny kod przenieś do zwykłej metody.'),
    86: Q('A', 'Dwa serwlety potrzebują tych samych obliczeń. Co jest lepsze niż forward?', ['Wspólna klasa usługi', 'Redirect w obie strony', 'Kopia kodu', 'Trzeci serwlet, który woła oba'], 'Forward służy do wyboru strony, a nie do wołania funkcji.'),
    87: Q('B', 'Co powie response.isCommitted() == true?', ['Transakcja zapisana', 'Nagłówki już wysłano', 'Klient przeczytał', 'Baza potwierdziła zapis danych'], 'Kodu i nagłówków już nie zmienisz. Na forward i redirect jest za późno.'),
    88: Q('B', 'Redirect działa w przeglądarce, a wysłany e-mailem link gubi adres powrotu po logowaniu. Co sprawdzisz?', ['Pocztę', 'Czy adres powrotu jest zakodowany', 'Kolor linku', 'Czy klient otworzył e-mail dwa razy'], 'Znaki &, ? i # w środku adresu trzeba zakodować.'),
    89: Q('D', 'Fragment #opinie z adresu: czy serwer go zobaczy?', ['Tak', 'Tylko przy redirect', 'Tylko w POST', 'Nie, zostaje w przeglądarce'], 'Nie dopiszesz go więc do adresu powrotu na serwerze.'),
    90: Q('D', 'Rekrutacja: „forward czy redirect?”', ['To samo', 'Forward zmienia adres', 'Redirect jest szybszy', 'Forward: jedno żądanie w serwerze, redirect: nowe żądanie klienta'], 'Dopowiedz: po zapisie redirect, do widoku forward.'),
    91: Q('C', 'Rekrutacja: „po co PRG?”', ['Dla urody adresu', 'Dla szybkości', 'Żeby odświeżenie nie powtórzyło zapisu', 'Żeby formularz działał bez serwera'], 'Dodaj, że przed podwójnym kliknięciem chroni numer w formularzu.'),
    92: Q('D', 'Rekrutacja: „jak przekażesz dane przez redirect?”', ['Atrybutem żądania', 'Zmienną lokalną', 'Polem serwletu', 'Parametrem albo sesją'], 'Pole serwletu jest wspólne dla wszystkich klientów.'),
    93: Q('B', 'Rekrutacja: „co to jest open redirect?”', ['Otwarta sesja', 'Przekierowanie pod adres podany przez obcego', 'Kod 302 bez Location', 'Przekierowanie dostępne bez logowania'], 'Oszust wysyła link do prawdziwego sklepu, a klient ląduje na podróbce.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['sendRedirect() kończy metodę', 'Forward zachowuje atrybuty', '303 prowadzi do GET', 'include() wraca do serwletu'], 'Metodę kończy return albo wyjątek. Samo przekierowanie ustawia tylko odpowiedź.'),
    95: Q('D', 'Co sprawdzisz najpierw w cudzym kodzie z sendRedirect()?', ['Wcięcia', 'Długość adresu', 'Nazwę klasy', 'return i skąd pochodzi adres'], 'Potem: nazwa aplikacji i kodowanie parametrów.'),
    96: Q('A', '„Po zapisie widzę stare dane”. Zapis kończy się redirect. Co podejrzewasz?', ['Zapamiętaną stronę', 'Forward', 'Brak POST', 'Zbyt długi formularz zamówienia'], 'Dla stron konta ustaw Cache-Control: no-store lub no-cache.'),
    97: Q('D', 'Która para jest dobra?', ['Zapis i forward', 'Błąd formularza i 301', 'API i redirect na /login', 'Zapis i 303'], 'Błąd formularza to 400 i forward, a API bez logowania to 401.'),
    98: Q('A', 'Ułóż PRG.', ['Sprawdź, zapisz, 303, pokaż przez GET', 'Zapisz, sprawdź, 200', '303, zapisz, sprawdź', 'Pokaż, sprawdź, a na końcu zapisz i pokaż'], 'Przekierowanie wysyłaj dopiero, gdy zapis się udał.'),
    99: Q('A', 'Kiedy nie robić redirect po POST?', ['Gdy formularz ma błędy', 'Gdy zapis się udał', 'Gdy klient jest zalogowany', 'Gdy strona wyniku jest długa'], 'Redirect zgubiłby wpisane dane. Pokaż formularz od razu z kodem 400.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Zawsze forward', 'Zawsze redirect', 'Do widoku forward, po zapisie redirect i return', 'Wybór zależy tylko od szybkości serwera'], 'Dodaj do tego sprawdzony adres powrotu i masz komplet.'),
  },
  grafiki: [
    { plik: 'q-odswiez', pytania: [27, 32, 75, 91], svg: ['warstwy', { title: 'Co powtórzy klawisz F5?',
      alt: 'Odpowiedź wprost z POST: F5 powtarza POST i jest drugie zamówienie. Po PRG: F5 powtarza GET i nic się nie dubluje. Dwa szybkie kliknięcia: dwa POST-y, pomaga numer w formularzu.',
      rows: [{ name: 'strona z POST', desc: 'F5 wyśle POST jeszcze raz', tag: '2 zamówienia', tone: 'no' }, { name: 'PRG', desc: 'F5 wyśle tylko GET', tag: '1 zamówienie', tone: 'ok' }, { name: 'dwa kliknięcia', desc: 'dwa POST-y, zanim wróci odpowiedź', tag: 'dodaj numer', tone: 'vio' }], note: 'PRG chroni przed odświeżeniem, a numer przed podwójnym kliknięciem.' }] },
    { plik: 'q-dane', pytania: [3, 4, 61, 92], svg: ['warstwy', { title: 'Co dotrze do następnej strony?',
      alt: 'Atrybut żądania: forward tak, redirect nie. Parametr: redirect tylko dopisany do adresu. Sesja: oba tak.',
      rows: [{ name: 'atrybut żądania', desc: 'forward: tak, redirect: nie', tag: 'ginie', tone: 'no' }, { name: 'parametr', desc: 'forward: tak, redirect: gdy dopiszesz', tag: 'widać w adresie', tone: 'host' }, { name: 'atrybut sesji', desc: 'forward: tak, redirect: tak', tag: 'usuń po użyciu', tone: 'ok' }], note: 'Redirect to nowe żądanie, więc zaczyna z pustymi rękami.' }] },
    { plik: 'q-powrot', pytania: [25, 37, 39, 84], svg: ['warstwy', { title: 'Adres powrotu: mój czy obcy?',
      alt: '/konto jest własny. //zly.example to obca domena. Ukośnik z lewym ukośnikiem też. https to pełny adres obcej strony.',
      rows: [{ name: '/konto', desc: 'strona w tym samym sklepie', tag: 'wpuść', tone: 'ok' }, { name: '//zly.example', desc: 'dwa ukośniki to inna domena', tag: 'odrzuć', tone: 'no' }, { name: '/\\zly.example', desc: 'przeglądarka zamieni \\ na /', tag: 'odrzuć', tone: 'no' }, { name: 'https://…', desc: 'pełny adres obcej strony', tag: 'odrzuć', tone: 'no' }], note: 'Samo „zaczyna się od /” nie wystarczy.' }] },
    { plik: 'q-aplikacja', pytania: [34, 35, 36], svg: ['warstwy', { title: 'Aplikacja działa pod /sklep',
      alt: 'forward("/konto") prowadzi do /sklep/konto. sendRedirect("/konto") prowadzi do /konto i 404. Z getContextPath prowadzi do /sklep/konto.',
      rows: [{ name: 'forward("/konto")', desc: 'serwer: /sklep/konto', tag: '200', tone: 'ok' }, { name: 'redirect /konto', desc: 'przeglądarka: /konto', tag: '404', tone: 'no' }, { name: 'contextPath + …', desc: 'przeglądarka: /sklep/konto', tag: '200', tone: 'ok' }], note: 'Forward czyta serwer, a redirect przeglądarka.' }] },
    { plik: 'q-petla', pytania: [42, 69], svg: ['osCzasu', { title: 'Logowanie, które wymaga logowania',
      alt: 'Przeglądarka prosi o konto, serwer odsyła na login. Przeglądarka prosi o login, serwer znów odsyła na login, i tak w kółko.',
      actors: ['przeglądarka', 'serwer'], steps: [{ who: 0, text: 'GET /konto', tone: 'net' }, { who: 1, text: '302 /login', tone: 'vio' }, { who: 0, text: 'GET /login', tone: 'net' }, { who: 1, text: '302 /login', tone: 'no' }, { who: 0, text: 'GET /login', tone: 'no' }], note: 'Zostaw /login otwarty dla wszystkich.' }] },
  ],
};
