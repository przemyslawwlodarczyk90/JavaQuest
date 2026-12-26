// 07/11 HttpSession: logowanie, wygasanie, przejecie numeru, wspolbieznosc, rozmiar
const { BROWSER, imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, LHM, AI } = require('./_07_wspolne.cjs');
const HS = 'jakarta.servlet.http.HttpSession', CM = 'net.CookieManager', TM = 'util.TreeMap', CHM = 'util.concurrent.ConcurrentHashMap';
const BL = 'jakarta.servlet.http.HttpSessionBindingListener', BE = 'jakarta.servlet.http.HttpSessionBindingEvent';
const UTF = 'response.setContentType("text/plain;charset=UTF-8");\n';
const get = (n, b, r) => KL(n, metoda('doGet', b, r));
const post = (n, b, r) => KL(n, metoda('doPost', b, r));
const B_IMP = [...S_IMP, CM, HS];
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Wkładasz buty do koszyka, klikasz dalej, a sklep nadal wie, że to Twój koszyk. Tysiąc innych osób robi to samo i nikt nie widzi cudzych butów. Tym zajmuje się sesja. Nauczysz się logowania, wylogowania i kilku błędów, przez które można wejść na czyjeś konto.' },
    { naglowek: 'Po co HttpSession, skoro są już cookies', nowyNaglowek: 'Pamięć po stronie serwera', tekst: 'Ciasteczko leży u klienta, więc klient może je zmienić. Sesja leży na serwerze. Klient dostaje tylko losowy numer w ciasteczku `JSESSIONID`. Do sesji włożysz dowolny obiekt Javy: listę, koszyk, dane osoby. Klient ich nie zobaczy i nie podmieni.' },
    { naglowek: 'HttpSession jako szafka w szatni z numerkiem', nowyNaglowek: 'Szafka na basenie', tekst: 'Dostajesz numerek, a rzeczy zostają w szafce. Pokazujesz numerek i obsługa wie, która szafka jest Twoja. Kto znajdzie Twój numerek, otworzy Twoją szafkę. Dlatego numerka nie pokazujesz obcym, a po wyjściu szafka jest opróżniana.' },
    { naglowek: 'Jak to działa „pod spodem”', nowyNaglowek: 'Numer u klienta, dane na serwerze', tekst: 'Oba klienty wołają ten sam kod, a dostają różne dane:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Co leży u klienta, a co na serwerze?',
      alt: 'Ala ma ciasteczko 5BA0, a na serwerze sesja 5BA0 z kaloszami. Olek ma ciasteczko C81F, a na serwerze sesja C81F z pustym koszykiem. Wymyślony numer ABC: serwer tworzy nową sesję.',
      rows: [{ name: 'Ala: 5BA0…', desc: 'na serwerze: user=Ala, koszyk=[kalosze]', tag: 'sesja Ali', tone: 'net' }, { name: 'Olek: C81F…', desc: 'na serwerze: user=Olek, koszyk=[]', tag: 'sesja Olka', tone: 'ok' }, { name: 'brak ciasteczka', desc: 'getSession() tworzy nową', tag: 'isNew()', tone: 'vio' }, { name: 'wymyślone ABC', desc: 'takiej sesji nie ma, numer odrzucony', tag: 'nowa', tone: 'no' }], note: 'Numer ma 32 znaki i jest losowy, więc trudno go zgadnąć.' }] } },
    { naglowek: 'request.getSession() — pobierz albo stwórz sesję', nowyNaglowek: 'Praktyka: koszyk', tekst: '`getSession()` oddaje istniejącą sesję albo tworzy nową. Atrybut za pierwszym razem jest `null`:', kod: `@Override
protected void doPost(HttpServletRequest request, HttpServletResponse response) {
    HttpSession session = request.getSession();
    synchronized (session) {                                  // dwie karty naraz
        @SuppressWarnings("unchecked")
        List<String> old = (List<String>) session.getAttribute("koszyk");
        List<String> cart = old == null ? new ArrayList<>() : new ArrayList<>(old);
        cart.add(request.getParameter("produkt"));
        session.setAttribute("koszyk", cart);                 // każdy klient ma własną listę
    }
}` },
    { naglowek: 'getSession(false) — tylko odczyt, bez tworzenia', nowyNaglowek: 'Praktyka: czy ktoś jest zalogowany?', tekst: 'Samo pytanie nie powinno zakładać szafki:', kod: `static String user(HttpServletRequest request) {
    HttpSession session = request.getSession(false);          // null, gdy sesji nie ma
    return session == null ? null : (String) session.getAttribute("user");
}

if (user(request) == null) {
    response.sendRedirect(request.getContextPath() + "/login");
    return;
}` },
    { naglowek: 'Jak zaimplementować logowanie i wylogowanie z sesją', nowyNaglowek: 'Życie sesji', tekst: 'Najważniejszy jest krok trzeci, o którym łatwo zapomnieć:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Od wejścia do wylogowania',
      alt: 'Wejście tworzy numer A. Poprawne hasło. changeSessionId zmienia numer na B, a dane zostają. Dopiero wtedy osoba trafia do sesji. invalidate usuwa sesję. Sesja znika też po 30 minutach bezczynności.',
      steps: [{ code: 'numer A', lines: ['pierwsze', 'wejście'], tone: 'net' }, { code: 'hasło OK', lines: ['sprawdzone', 'na serwerze'], tone: 'vio' }, { code: 'numer B', lines: ['change-', 'SessionId()'], tone: 'ok' }, { code: 'user', lines: ['zapis osoby', 'i praca'], tone: 'host' }, { code: 'koniec', lines: ['invalidate()', 'lub 30 minut'], tone: 'no' }], note: 'Stary numer A mógł znać ktoś obcy.' }] } },
    { naglowek: 'session.invalidate() — unieważnienie sesji', nowyNaglowek: 'Praktyka: logowanie i wylogowanie', tekst: 'Obie operacje robi POST:', kod: `// logowanie, po sprawdzeniu hasła
request.getSession();                                         // upewnij się, że sesja istnieje
request.changeSessionId();                                    // nowy numer, te same dane
request.getSession().setAttribute("user", "Ala");

// wylogowanie
HttpSession session = request.getSession(false);
if (session != null) session.invalidate();                    // cała szafka pusta
response.sendRedirect(request.getContextPath() + "/");

// czas bezczynności
session.setMaxInactiveInterval(15 * 60);                      // sekundy; w Tomcacie domyślnie 30 minut` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Sklep, bank, dziennik szkolny: zalogowana osoba i koszyk.\n- Spring Security trzyma zalogowanie w sesji i sam zmienia jej numer.\n- Kilka serwerów: Spring Session zapisuje sesje w Redis lub bazie.\n- API dla telefonu często używa tokenu zamiast sesji.' },
    { naglowek: 'Pułapka: getSession() zamiast getSession(false) przy samym sprawdzeniu', nowyNaglowek: 'Pułapki', tekst: '- `getSession()` przy samym sprawdzaniu: każdy robot dostaje sesję na 30 minut.\n- Brak `changeSessionId()` po zalogowaniu: ktoś, kto podrzucił numer, jest zalogowany razem z ofiarą.\n- Użycie sesji po `invalidate()`: `IllegalStateException`.\n- Dwie karty zmieniają koszyk naraz i jedna zmiana ginie.\n- Zdjęcia i duże listy w sesji: 1000 osób po 1 MB to 1 GB.\n- Licznik złych haseł w sesji: wystarczy skasować ciasteczko.' },
    { naglowek: 'getSession() tworzy zbędne sesje dla każdego odwiedzającego', nowyNaglowek: 'Źle: szafka dla każdego przechodnia', tekst: 'Trzy błędy w kilku liniach:', kod: `HttpSession session = request.getSession();                  // robot też dostaje sesję
if (session.getAttribute("user") == null) {
    response.sendRedirect("/login");                          // i brak return
}
showAccount(response, (String) session.getAttribute("user")); // user może być null

// logowanie bez zmiany numeru
request.getSession().setAttribute("user", name);              // numer znany napastnikowi nadal działa` },
    { naglowek: 'Naprawa: getSession(false) dla samego sprawdzenia', nowyNaglowek: 'Dobrze: sprawdź, wyjdź, zmień numer', tekst: 'Sesja powstaje dopiero wtedy, gdy jest co w niej zapisać:', kod: `HttpSession session = request.getSession(false);
User user = session == null ? null : (User) session.getAttribute("user");
if (user == null) {
    response.sendRedirect(request.getContextPath() + "/login");
    return;
}
response.setHeader("Cache-Control", "no-store");              // „Wstecz” po wylogowaniu nic nie pokaże
showAccount(response, user);

// logowanie
if (!passwords.match(name, password)) {
    response.sendError(401);
    return;
}
request.getSession();
request.changeSessionId();
request.getSession().setAttribute("user", new User(id, name)); // mały obiekt, reszta z bazy` },
    { naglowek: 'Katalog metod: HttpSession', nowyNaglowek: 'Ściąga', tekst: 'Najczęstsze metody i ustawienia:', kod: `request.getSession()                  // pobierz albo utwórz
request.getSession(false)             // pobierz albo null
request.changeSessionId()             // nowy numer po zalogowaniu

session.setAttribute("user", user)    // null jako wartość usuwa
session.getAttribute("user")          // Object, trzeba rzutować
session.removeAttribute("user")
session.getAttributeNames()
session.getId()  session.isNew()
session.setMaxInactiveInterval(900)   // sekundy bezczynności
session.getLastAccessedTime()         // milisekundy
session.invalidate()                  // koniec

// web.xml: czas w minutach
<session-config>
  <session-timeout>15</session-timeout>
  <cookie-config><http-only>true</http-only><secure>true</secure></cookie-config>
  <tracking-mode>COOKIE</tracking-mode>
</session-config>` },
    { naglowek: 'Kiedy HttpSession, a kiedy cookie', nowyNaglowek: 'Co wybrać?', tekst: '- Zalogowanie, koszyk gościa, krok formularza: sesja.\n- Język i motyw, także po miesiącu: ciasteczko.\n- Zamówienia, adresy: baza danych.\n- Dane jednego żądania: `request.setAttribute()`.\n- Wspólne dla wszystkich, np. kursy walut: `ServletContext` lub pamięć podręczna.' },
    { naglowek: 'Podsumowanie', tekst: 'Klient ma numer, serwer ma dane. Sprawdzaj przez `getSession(false)`, a po zalogowaniu zmień numer. Wylogowanie to `invalidate()`. Trzymaj w sesji mało i pamiętaj, że dwie karty jednej osoby działają naraz.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Odwiedź stronę trzy razy jedną przeglądarką i raz inną. Wypisz isNew(), czy numer jest ten sam i kiedy przychodzi Set-Cookie.', hint: 'Numer porównaj, ale go nie wypisuj: to klucz do konta. Set-Cookie jest tylko przy nowej sesji.', solution: imp(...B_IMP) + SERWER + BROWSER + get('SessionServlet', `HttpSession session = request.getSession();
response.getWriter().print(session.isNew() + " " + session.getId());`) + main(`try (Server server = new Server().add("/", new SessionServlet()).start()) {
    Browser ala = new Browser(server), olek = new Browser(server);
    String known = null;
    for (int visit = 1; visit <= 3; visit++) {
        HttpResponse<String> response = ala.send("GET", "/");
        String id = response.body().split(" ")[1];
        System.out.println("Ala " + visit + ": nowa " + response.body().split(" ")[0] + ", ten sam numer " + id.equals(known)
                + ", Set-Cookie " + response.headers().firstValue("Set-Cookie").isPresent());
        known = id;
    }
    System.out.println("Olek ma numer Ali: " + olek.get("/").contains(known)); // false
}
// 1: true, false, true; 2 i 3: false, true, false`) },
    2: { prompt: 'Zrób licznik wizyt w sesji. Pierwszy raz atrybut jest null. Dwie przeglądarki liczą osobno.', hint: 'getAttribute() zwraca Object. Zapisz nową wartość przez setAttribute().', solution: imp(...B_IMP) + SERWER + BROWSER + get('VisitsServlet', `HttpSession session = request.getSession();
Integer old = (Integer) session.getAttribute("wizyty");
int visits = old == null ? 1 : old + 1;
session.setAttribute("wizyty", visits);
response.getWriter().print(visits);`) + main(`try (Server server = new Server().add("/", new VisitsServlet()).start()) {
    Browser ala = new Browser(server), olek = new Browser(server);
    System.out.println("Ala: " + ala.get("/") + " " + ala.get("/")); // 1 2
    System.out.println("Olek: " + olek.get("/")); // 1
    System.out.println("Ala: " + ala.get("/")); // 3
    System.out.println("klient bez ciasteczek: " + server.get("/") + " " + server.get("/")); // 1 1
}`) },
    3: { prompt: 'Zbuduj logowanie: POST /login, GET /konto, POST /wyloguj. Bez zalogowania /konto przekierowuje. Sprawdź całą drogę, także złe hasło.', hint: 'Po dobrym haśle: getSession(), changeSessionId(), setAttribute(). Wylogowanie: getSession(false) i invalidate().', solution: imp(...B_IMP) + SERWER + BROWSER + post('LoginServlet', `if (!"Ala".equals(request.getParameter("user")) || !"kot".equals(request.getParameter("haslo"))) {
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
request.getSession();
request.changeSessionId();
request.getSession().setAttribute("user", "Ala");
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`) + get('AccountServlet', `HttpSession session = request.getSession(false);
Object user = session == null ? null : session.getAttribute("user");
if (user == null) {
    response.sendRedirect(request.getContextPath() + "/login");
    return;
}
response.setHeader("Cache-Control", "no-store");
response.getWriter().print("konto: " + user);`) + post('LogoutServlet', `HttpSession session = request.getSession(false);
if (session != null) session.invalidate();
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`, '') + main(`try (Server server = new Server().add("/login", new LoginServlet()).add("/konto", new AccountServlet()).add("/wyloguj", new LogoutServlet()).start()) {
    Browser browser = new Browser(server);
    String[][] steps = {{"GET", "/konto"}, {"POST", "/login?user=Ala&haslo=zle"}, {"POST", "/login?user=Ala&haslo=kot"},
            {"GET", "/konto"}, {"POST", "/wyloguj"}, {"GET", "/konto"}};
    for (String[] step : steps) {
        HttpResponse<String> response = browser.send(step[0], step[1]);
        System.out.println(step[0] + " " + step[1].split("\\\\?")[0] + ": " + response.statusCode() + (response.statusCode() == 200 ? " " + response.body() : ""));
    }
}
// 302, 401, 204, 200 konto: Ala, 204, 302. Prawdziwe hasło wyślij w treści przez HTTPS, a nie w adresie.`) },
    4: { prompt: 'Wpuść 200 robotów na stronę z getSession() i na stronę z getSession(false). Porównaj liczbę sesji w pamięci serwera.', hint: 'context.getManager().getActiveSessions(). Klient bez ciasteczek udaje robota.', solution: imp(...B_IMP) + SERWER + get('GreedyServlet', 'response.getWriter().print(request.getSession().getAttribute("user") == null ? "gosc" : "konto");') + get('ModestServlet', `HttpSession session = request.getSession(false);
response.getWriter().print(session == null || session.getAttribute("user") == null ? "gosc" : "konto");`) + main(`for (HttpServlet servlet : new HttpServlet[]{new GreedyServlet(), new ModestServlet()}) {
    try (Server server = new Server().add("/", servlet).start()) {
        for (int i = 0; i < 200; i++) server.get("/"); // robot nie odsyła ciasteczek
        System.out.println(servlet.getClass().getSimpleName() + ": sesji " + server.context.getManager().getActiveSessions());
    }
}
// GreedyServlet: 200, ModestServlet: 0. Każda z 200 zostałaby w pamięci przez 30 minut.`) },
    5: { prompt: 'Pokaż podrzucenie numeru: napastnik zna numer sesji ofiary sprzed logowania. Sprawdź /konto jego przeglądarką w wersji bez changeSessionId() i z nim.', hint: 'Napastnik wchodzi pierwszy, a swój numer podrzuca ofierze. Wyślij ten sam nagłówek Cookie z dwóch miejsc.', solution: imp(...S_IMP, HS) + SERWER + CALL + get('StartServlet', 'response.getWriter().print(request.getSession().getId());') + `static class LoginServlet extends HttpServlet {
    private final boolean safe;

    LoginServlet(boolean safe) {
        this.safe = safe;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        request.getSession();
        if (safe) request.changeSessionId();
        request.getSession().setAttribute("user", "Ala"); // hasło podała ofiara
    }
}

` + get('AccountServlet', `HttpSession session = request.getSession(false);
Object user = session == null ? null : session.getAttribute("user");
response.getWriter().print(user == null ? "odmowa" : "konto " + user);`) + main(`for (boolean safe : new boolean[]{false, true}) {
    try (Server server = new Server().add("/", new StartServlet()).add("/login", new LoginServlet(safe)).add("/konto", new AccountServlet()).start()) {
        String planted = "JSESSIONID=" + server.get("/"); // numer napastnika
        call(server, "POST", "/login", "", "Cookie", planted); // ofiara loguje się z podrzuconym numerem
        System.out.println((safe ? "ze zmianą numeru: " : "bez zmiany numeru: ") + call(server, "GET", "/konto", "", "Cookie", planted).body());
    }
}
// bez zmiany: napastnik widzi konto Ala; ze zmianą: odmowa. Atak nazywa się session fixation.`) },
    6: { prompt: 'Sprawdź, co wolno zrobić z sesją po invalidate(): getAttribute(), setAttribute(), drugie invalidate(), getId(). Co da potem getSession()?', hint: 'Każde wywołanie w osobnym try. IllegalStateException znaczy, że sesji już nie ma.', solution: imp(...B_IMP, 'util.function.Supplier') + SERWER + `static String attempt(String name, Supplier<Object> action) {
    try {
        action.get();
        return name + ": działa\\n";
    } catch (IllegalStateException e) {
        return name + ": IllegalStateException\\n";
    }
}

` + get('EndServlet', UTF + `HttpSession session = request.getSession();
String id = session.getId();
session.invalidate();
String report = attempt("getAttribute", () -> session.getAttribute("user"))
        + attempt("setAttribute", () -> {
            session.setAttribute("user", "Ala");
            return null;
        })
        + attempt("invalidate", () -> {
            session.invalidate();
            return null;
        })
        + attempt("getId", session::getId);
HttpSession fresh = request.getSession(); // nowa, pusta sesja
response.getWriter().print(report + "nowa sesja: " + !fresh.getId().equals(id) + ", isNew: " + fresh.isNew());`) + main(`try (Server server = new Server().add("/", new EndServlet()).start()) {
    System.out.println(server.get("/"));
}
// getAttribute, setAttribute, invalidate: IllegalStateException; getId: działa; nowa sesja: true, isNew: true`) },
    7: { prompt: 'Ustaw sekundę bezczynności. Pokaż, że wizyty co pół sekundy przedłużają sesję, a przerwa 1,5 sekundy ją kończy.', hint: 'setMaxInactiveInterval(1). Czas liczy się od ostatniego żądania, a nie od utworzenia.', solution: imp(...B_IMP) + SERWER + BROWSER + get('StartServlet', `HttpSession session = request.getSession();
session.setMaxInactiveInterval(1);
session.setAttribute("koszyk", "kalosze");`, '') + get('CartServlet', `HttpSession session = request.getSession(false);
response.getWriter().print(session == null ? "sesja wygasla" : session.getAttribute("koszyk"));`) + main(`try (Server server = new Server().add("/start", new StartServlet()).add("/koszyk", new CartServlet()).start()) {
    Browser browser = new Browser(server);
    browser.get("/start");
    for (int i = 1; i <= 4; i++) {
        Thread.sleep(500);
        System.out.println("po " + i * 500 + " ms: " + browser.get("/koszyk")); // cztery razy kalosze
    }
    Thread.sleep(1600);
    System.out.println("po przerwie: " + browser.get("/koszyk")); // sesja wygasla
}
// Odpytywanie serwera co minutę przez JavaScript też przedłuża sesję, więc nigdy by nie wygasła.`) },
    8: { prompt: 'Trzymaj w sesji koszyk jako własną klasę Cart (nazwa → ilość). Metoda cart(request) ma tworzyć go raz. Dodaj, zmień i policz sumę.', hint: 'Klasa niech będzie Serializable, a metody synchronized. Ceny bierz z mapy na serwerze.', solution: imp(...B_IMP, MAP, TM, 'io.Serializable') + SERWER + BROWSER + `static class Cart implements Serializable {
    private static final long serialVersionUID = 1L;
    private final TreeMap<String, Integer> items = new TreeMap<>();

    synchronized void add(String product, int count) {
        if (items.merge(product, count, Integer::sum) <= 0) items.remove(product);
    }

    synchronized int total(Map<String, Integer> prices) {
        return items.entrySet().stream().mapToInt(item -> prices.get(item.getKey()) * item.getValue()).sum();
    }

    @Override
    public synchronized String toString() {
        return items.toString();
    }
}

static Cart cart(HttpServletRequest request) {
    HttpSession session = request.getSession();
    synchronized (session) { // dwie karty nie utworzą dwóch koszyków
        Cart cart = (Cart) session.getAttribute("koszyk");
        if (cart == null) {
            cart = new Cart();
            session.setAttribute("koszyk", cart);
        }
        return cart;
    }
}

` + KL('CartServlet', `private static final Map<String, Integer> PRICES = Map.of("kalosze", 200, "trampki", 120);

` + metoda('doPost', `String product = String.valueOf(request.getParameter("produkt"));
if (!PRICES.containsKey(product)) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
Cart cart = cart(request);
cart.add(product, "usun".equals(request.getParameter("akcja")) ? -1 : 1);
response.getWriter().print(cart + " razem " + cart.total(PRICES));`)) + main(`try (Server server = new Server().add("/koszyk", new CartServlet()).start()) {
    Browser browser = new Browser(server);
    for (String query : new String[]{"kalosze", "kalosze", "trampki", "kalosze&akcja=usun", "trampki&akcja=usun"}) {
        System.out.println(browser.send("POST", "/koszyk?produkt=" + query).body());
    }
    System.out.println(browser.send("POST", "/koszyk?produkt=rower").statusCode()); // 400
}
// {kalosze=1} 200, {kalosze=2} 400, {kalosze=2, trampki=1} 520, {kalosze=1, trampki=1} 320, {kalosze=1} 200`) },
    9: { prompt: 'Znajdź błąd: Olek widzi buty Ali, choć koszyk jest w sesji. Winna jest wspólna lista startowa. Pokaż i napraw.', hint: 'static final List DEFAULT wkładana do każdej sesji to jeden obiekt. Dla każdego utwórz new ArrayList<>().', solution: imp(...B_IMP, LI, AL) + SERWER + BROWSER + `static final List<String> SHARED = new ArrayList<>();

static class CartServlet extends HttpServlet {
    private final boolean fixed;

    CartServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    @SuppressWarnings("unchecked")
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        HttpSession session = request.getSession();
        List<String> cart = (List<String>) session.getAttribute("koszyk");
        if (cart == null) {
            cart = fixed ? new ArrayList<>() : SHARED; // ta sama lista w każdej sesji
            session.setAttribute("koszyk", cart);
        }
        synchronized (session) {
            if (request.getParameter("dodaj") != null) cart.add(request.getParameter("dodaj"));
            response.getWriter().print(cart);
        }
    }
}

` + main(`for (boolean fixed : new boolean[]{false, true}) {
    try (Server server = new Server().add("/koszyk", new CartServlet(fixed)).start()) {
        Browser ala = new Browser(server), olek = new Browser(server);
        ala.get("/koszyk?dodaj=kalosze");
        System.out.println((fixed ? "po naprawie" : "przed") + ", Olek widzi: " + olek.get("/koszyk"));
    }
}
// przed: [kalosze]; po naprawie: []. Sesje były osobne, ale wskazywały ten sam obiekt.`) },
    10: { prompt: 'Jedna osoba klika 100 razy w wielu kartach. Porównaj licznik robiony przez getAttribute() i setAttribute() z licznikiem AtomicInteger.', hint: 'AtomicInteger włóż do sesji raz, przed kliknięciami. Wszystkie żądania muszą mieć ten sam numer sesji.', solution: imp(...B_IMP, AI, 'util.concurrent.ExecutorService', 'util.concurrent.Executors') + SERWER + BROWSER + get('StartServlet', `request.getSession().setAttribute("zle", 0);
request.getSession().setAttribute("dobrze", new AtomicInteger());`, '') + get('ClickServlet', `HttpSession session = request.getSession();
int current = (Integer) session.getAttribute("zle");
Thread.yield(); // druga karta czyta teraz tę samą liczbę
session.setAttribute("zle", current + 1);
((AtomicInteger) session.getAttribute("dobrze")).incrementAndGet();`, '') + get('ResultServlet', 'response.getWriter().print(request.getSession().getAttribute("zle") + " " + request.getSession().getAttribute("dobrze"));') + main(`try (Server server = new Server().add("/start", new StartServlet()).add("/klik", new ClickServlet()).add("/wynik", new ResultServlet()).start()) {
    Browser browser = new Browser(server);
    browser.get("/start");
    try (ExecutorService tabs = Executors.newFixedThreadPool(10)) {
        for (int i = 0; i < 100; i++) tabs.submit(() -> browser.get("/klik"));
    }
    String[] result = browser.get("/wynik").split(" ");
    System.out.println("AtomicInteger: " + result[1]); // 100
    System.out.println("odczyt i zapis osobno, najwyżej 100: " + (Integer.parseInt(result[0]) <= 100)); // true, zwykle mniej
}`) },
    11: { prompt: 'Napisz bezpieczny odczyt attribute(session, nazwa, typ) zwracający Optional. Sprawdź brak sesji, literówkę w nazwie i zły typ.', hint: 'Class.isInstance() i Class.cast(). Nazwy atrybutów trzymaj jako stałe.', solution: imp(...B_IMP, 'util.Optional') + SERWER + BROWSER + `static final String USER = "user";

static <T> Optional<T> attribute(HttpSession session, String name, Class<T> type) {
    Object value = session == null ? null : session.getAttribute(name);
    if (value != null && !type.isInstance(value)) {
        throw new IllegalStateException(name + " ma typ " + value.getClass().getSimpleName() + ", a nie " + type.getSimpleName());
    }
    return Optional.ofNullable(type.cast(value));
}

` + get('AttributeServlet', UTF + `HttpSession session = request.getSession(false);
response.getWriter().println("bez sesji: " + attribute(session, USER, String.class).orElse("gość"));
session = request.getSession();
session.setAttribute(USER, "Ala");
response.getWriter().println("jest: " + attribute(session, USER, String.class).orElse("gość"));
response.getWriter().println("literówka: " + attribute(session, "User", String.class).orElse("gość"));
try {
    attribute(session, USER, Integer.class);
} catch (IllegalStateException e) {
    response.getWriter().print("zły typ: " + e.getMessage());
}`) + main(`try (Server server = new Server().add("/", new AttributeServlet()).start()) {
    System.out.println(server.get("/"));
}
// gość, Ala, gość, zły typ: user ma typ String, a nie Integer`) },
    12: { prompt: 'Panel tylko dla administratora: 401 dla gościa, 403 dla klienta, 200 dla admina. Rolę bierz z bazy przy każdym żądaniu, by odebranie jej zadziałało od razu.', hint: 'W sesji trzymaj tylko nazwę osoby. „Baza” to ConcurrentHashMap.', solution: imp(...B_IMP, MAP, CHM) + SERWER + BROWSER + `static final Map<String, String> ROLES = new ConcurrentHashMap<>(Map.of("Ala", "admin", "Olek", "klient"));

` + post('LoginServlet', 'request.getSession().setAttribute("user", request.getParameter("user")); // hasło pomijamy w ćwiczeniu', '') + get('PanelServlet', `HttpSession session = request.getSession(false);
Object user = session == null ? null : session.getAttribute("user");
if (user == null) response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
else if (!"admin".equals(ROLES.get(user.toString()))) response.sendError(HttpServletResponse.SC_FORBIDDEN);
else response.getWriter().print("panel");`) + main(`try (Server server = new Server().add("/login", new LoginServlet()).add("/panel", new PanelServlet()).start()) {
    System.out.println("gość: " + server.send("GET", "/panel").statusCode()); // 401
    Browser ala = new Browser(server), olek = new Browser(server);
    ala.send("POST", "/login?user=Ala");
    olek.send("POST", "/login?user=Olek");
    System.out.println("Olek: " + olek.send("GET", "/panel").statusCode()); // 403
    System.out.println("Ala: " + ala.send("GET", "/panel").statusCode()); // 200
    ROLES.put("Ala", "klient"); // odebranie roli
    System.out.println("Ala po zmianie: " + ala.send("GET", "/panel").statusCode()); // 403, bez ponownego logowania
}`) },
    13: { prompt: 'Napisz komunikaty jednorazowe w sesji: flash(request, tekst) i takeFlash(request). Dwa komunikaty mają pokazać się razem, tylko raz.', hint: 'Kolejka w atrybucie sesji. takeFlash() pobiera listę i usuwa atrybut w jednym bloku synchronized.', solution: imp(...B_IMP, LI, AL) + SERWER + BROWSER + `@SuppressWarnings("unchecked")
static List<String> takeFlash(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    if (session == null) return List.of();
    synchronized (session) {
        List<String> messages = (List<String>) session.getAttribute("flash");
        session.removeAttribute("flash");
        return messages == null ? List.of() : messages;
    }
}

@SuppressWarnings("unchecked")
static void flash(HttpServletRequest request, String text) {
    HttpSession session = request.getSession();
    synchronized (session) {
        List<String> old = (List<String>) session.getAttribute("flash");
        List<String> messages = old == null ? new ArrayList<>() : new ArrayList<>(old);
        messages.add(text);
        session.setAttribute("flash", messages);
    }
}

` + KL('ProfileServlet', metoda('doPost', `flash(request, "Zapisano adres");
flash(request, "Potwierdź e-mail");
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/profil");`, '') + '\n\n' + metoda('doGet', UTF + 'response.getWriter().print("profil " + takeFlash(request));')) + main(`try (Server server = new Server().add("/profil", new ProfileServlet()).start()) {
    Browser browser = new Browser(server);
    System.out.println(browser.get("/profil")); // profil []
    browser.send("POST", "/profil");
    System.out.println(browser.get("/profil")); // profil [Zapisano adres, Potwierdź e-mail]
    System.out.println(browser.get("/profil")); // profil []
}`) },
    14: { prompt: 'Przycisk „wyloguj wszędzie”: zapisuj sesje każdej osoby i unieważnij wszystkie naraz. Ala jest na telefonie i laptopie, Olek ma zostać.', hint: 'Mapa osoba → zbiór sesji. Zakończoną sesję usuwaj z mapy; invalidate() na martwej rzuca wyjątek.', solution: imp(...B_IMP, MAP, CHM, 'util.Set') + SERWER + BROWSER + `static final Map<String, Set<HttpSession>> SESSIONS = new ConcurrentHashMap<>();

` + KL('LoginServlet', metoda('doPost', `String user = request.getParameter("user");
request.getSession();
request.changeSessionId();
request.getSession().setAttribute("user", user);
SESSIONS.computeIfAbsent(user, name -> ConcurrentHashMap.newKeySet()).add(request.getSession());`, '')) + post('LogoutAllServlet', `HttpSession current = request.getSession(false);
if (current == null || current.getAttribute("user") == null) {
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
Set<HttpSession> all = SESSIONS.remove(current.getAttribute("user").toString());
if (all == null) return;
for (HttpSession session : all) {
    try {
        session.invalidate();
    } catch (IllegalStateException e) {
        // ta sesja wygasła wcześniej
    }
}`) + get('WhoServlet', `HttpSession session = request.getSession(false);
response.getWriter().print(session == null ? "gosc" : session.getAttribute("user"));`) + main(`try (Server server = new Server().add("/login", new LoginServlet()).add("/wszedzie", new LogoutAllServlet()).add("/kto", new WhoServlet()).start()) {
    Browser phone = new Browser(server), laptop = new Browser(server), olek = new Browser(server);
    phone.send("POST", "/login?user=Ala");
    laptop.send("POST", "/login?user=Ala");
    olek.send("POST", "/login?user=Olek");
    System.out.println(phone.get("/kto") + " " + laptop.get("/kto") + " " + olek.get("/kto")); // Ala Ala Olek
    laptop.send("POST", "/wszedzie");
    System.out.println(phone.get("/kto") + " " + laptop.get("/kto") + " " + olek.get("/kto")); // gosc gosc Olek
}
// Zrób to samo po zmianie hasła.`) },
    15: { prompt: 'Policz osoby „online”: obiekt w sesji sam zgłasza dodanie i usunięcie. Sprawdź zalogowanie, wylogowanie i wygaśnięcie sesji.', hint: 'HttpSessionBindingListener: valueBound() i valueUnbound(). Wygasłą sesję Tomcat usuwa przy sprawdzeniu, tu wywoła je następne żądanie.', solution: imp(...B_IMP, AI, BL, BE) + SERWER + BROWSER + `static final AtomicInteger ONLINE = new AtomicInteger();

static class OnlineUser implements HttpSessionBindingListener {
    @Override
    public void valueBound(HttpSessionBindingEvent event) {
        ONLINE.incrementAndGet();
    }

    @Override
    public void valueUnbound(HttpSessionBindingEvent event) { // usunięcie, invalidate() albo wygaśnięcie
        ONLINE.decrementAndGet();
    }
}

` + KL('AccountServlet', metoda('doPost', `HttpSession session = request.getSession();
session.setMaxInactiveInterval(1);
session.setAttribute("user", new OnlineUser());`, '') + '\n\n' + metoda('doDelete', 'request.getSession().invalidate();', '') + '\n\n' + metoda('doGet', 'request.getSession(false);', '')) + main(`try (Server server = new Server().add("/konto", new AccountServlet()).start()) {
    Browser ala = new Browser(server), olek = new Browser(server);
    ala.send("POST", "/konto");
    olek.send("POST", "/konto");
    System.out.println("po zalogowaniu: " + ONLINE); // 2
    ala.send("DELETE", "/konto");
    System.out.println("Ala wyszła: " + ONLINE); // 1
    Thread.sleep(1600);
    olek.get("/konto"); // serwer zauważa, że sesja Olka jest za stara
    System.out.println("Olek zasnął: " + ONLINE); // 0
}
// Zamknięcie karty nie wysyła niczego, więc „online” zawsze jest przybliżone.`) },
    16: { prompt: 'Zapamiętaj w sesji ostatnie filtry wyszukiwarki. /szukaj bez parametrów przywraca je, a ?wyczysc usuwa. Adres z parametrami ma pierwszeństwo.', hint: 'Rekord Filter(fraza, maks). Bez parametrów i bez zapisu użyj filtra domyślnego i nie twórz sesji.', solution: imp(...B_IMP, 'io.Serializable') + SERWER + BROWSER + `record Filter(String phrase, int max) implements Serializable {
    static final Filter ALL = new Filter("", 1000);
}

` + get('SearchServlet', `HttpSession session = request.getSession(false);
Filter filter = session == null ? null : (Filter) session.getAttribute("filtr");
if (request.getParameter("wyczysc") != null) {
    if (session != null) session.removeAttribute("filtr");
    filter = null;
} else if (request.getParameter("q") != null) {
    String max = String.valueOf(request.getParameter("max"));
    filter = new Filter(request.getParameter("q"), max.matches("[0-9]{1,5}") ? Integer.parseInt(max) : 1000);
    request.getSession().setAttribute("filtr", filter);
}
response.getWriter().print(filter == null ? Filter.ALL : filter);`) + main(`try (Server server = new Server().add("/szukaj", new SearchServlet()).start()) {
    Browser browser = new Browser(server);
    for (String query : new String[]{"", "?q=kalosze&max=250", "", "?q=trampki", "?wyczysc=1", ""}) {
        System.out.println("[" + query + "] " + browser.get("/szukaj" + query));
    }
}
// wszystko; kalosze 250; kalosze 250; trampki 1000; wszystko; wszystko
// Wada: ta sama strona u dwóch osób wygląda inaczej, więc link do wyników zawsze dawaj z parametrami.`) },
    17: { prompt: 'Zapisz historię ostatnich 5 stron w sesji. Powtórzone odświeżenie nie dodaje wpisu, a obrazki i /historia się nie liczą.', hint: 'ArrayDeque: peekLast() mówi, co było ostatnie. Serwlet pod „/” widzi każdą ścieżkę.', solution: imp(...B_IMP, 'util.ArrayDeque') + SERWER + BROWSER + get('SiteServlet', `HttpSession session = request.getSession();
String path = request.getServletPath();
synchronized (session) {
    @SuppressWarnings("unchecked")
    ArrayDeque<String> old = (ArrayDeque<String>) session.getAttribute("historia");
    ArrayDeque<String> history = old == null ? new ArrayDeque<>() : old;
    if (!path.equals("/historia") && !path.endsWith(".png") && !path.equals(history.peekLast())) {
        history.addLast(path);
        if (history.size() > 5) history.removeFirst();
    }
    session.setAttribute("historia", history);
    response.getWriter().print(history);
}`) + main(`try (Server server = new Server().add("/", new SiteServlet()).start()) {
    Browser browser = new Browser(server);
    for (String path : new String[]{"/buty", "/buty", "/logo.png", "/kalosze", "/koszyk", "/buty", "/kasa", "/dziekujemy"}) browser.get(path);
    System.out.println(browser.get("/historia"));
}
// [/kalosze, /koszyk, /buty, /kasa, /dziekujemy]. Bez limitu lista rosłaby przez całą wizytę.`) },
    18: { prompt: 'Skonfiguruj ciasteczko sesji: nazwa SKLEP, SameSite=Lax i 15 minut bezczynności. Sprawdź nagłówek i getMaxInactiveInterval().', hint: 'context.setSessionCookieName(), Rfc6265CookieProcessor.setSameSiteCookies(), context.setSessionTimeout(minuty).', solution: imp(...B_IMP, 'org.apache.tomcat.util.http.Rfc6265CookieProcessor') + SERWER + get('SessionServlet', 'response.getWriter().print(request.getSession().getMaxInactiveInterval());') + main(`try (Server server = new Server().add("/", new SessionServlet())) {
    server.context.setSessionCookieName("SKLEP"); // dwie aplikacje na localhost nie pomylą numerów
    server.context.setSessionTimeout(15); // tu minuty, a w HttpSession sekundy
    Rfc6265CookieProcessor cookies = new Rfc6265CookieProcessor();
    cookies.setSameSiteCookies("lax");
    server.context.setCookieProcessor(cookies);
    server.start();
    HttpResponse<String> response = server.send("GET", "/");
    String cookie = response.headers().firstValue("Set-Cookie").orElseThrow();
    System.out.println(cookie.replaceFirst("=[0-9A-F]{32}", "=<numer>")); // SKLEP=<numer>; Path=/; HttpOnly; SameSite=Lax
    System.out.println("sekund: " + response.body()); // 900
}
// Na produkcji dopisz Secure: Tomcat dodaje go sam, gdy żądanie przyszło przez HTTPS.`) },
    19: { prompt: 'Pokaż numer sesji w adresie: encodeURL() dla klienta bez ciasteczek i wejście z takim linkiem przez inną osobę. Wyłącz to.', hint: 'setSessionTrackingModes(Set.of(SessionTrackingMode.COOKIE)) działa tylko podczas startu aplikacji: wywołaj je w ServletContainerInitializer.', solution: imp(...B_IMP, 'util.Set', 'jakarta.servlet.SessionTrackingMode') + SERWER + get('PageServlet', `request.getSession().setAttribute("user", "Ala");
response.getWriter().print(response.encodeURL("/kto"));`) + get('WhoServlet', `HttpSession session = request.getSession(false);
response.getWriter().print(session == null ? "gosc" : session.getAttribute("user"));`) + main(`for (boolean cookiesOnly : new boolean[]{false, true}) {
    try (Server server = new Server().add("/", new PageServlet()).add("/kto", new WhoServlet())) {
        if (cookiesOnly) { // można tylko podczas startu, dlatego przez ServletContainerInitializer
            server.context.addServletContainerInitializer((classes, context) -> context.setSessionTrackingModes(Set.of(SessionTrackingMode.COOKIE)), Set.of());
        }
        server.start();
        String link = server.get("/"); // ten link Ala wysyła znajomemu
        System.out.println("numer w linku: " + link.contains(";jsessionid=") + ", znajomy jest zalogowany jako " + server.get(link));
    }
}
// domyślnie: true, Ala; tylko ciasteczka: false, gosc. Adres trafia też do historii i dzienników.`) },
    20: { prompt: 'Zmierz, ile waży sesja: zapisz do bajtów małe dane osoby i listę 5000 produktów. Policz pamięć dla 2000 osób i wskaż, co przenieść do bazy.', hint: 'ObjectOutputStream na ByteArrayOutputStream daje przybliżenie. Pamięć w stercie bywa większa.', solution: imp('io.ByteArrayOutputStream', 'io.IOException', 'io.ObjectOutputStream', 'io.Serializable', LI, AL, 'util.stream.IntStream', 'util.stream.Collectors') + `record User(int id, String name) implements Serializable { }

record Product(int id, String name, String description) implements Serializable { }

static int size(Object value) throws IOException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
        out.writeObject(value);
    }
    return bytes.size();
}

` + main(`List<Product> products = IntStream.range(0, 5000).mapToObj(i -> new Product(i, "but " + i, "opis produktu numer " + i))
        .collect(Collectors.toCollection(ArrayList::new));
int user = size(new User(7, "Ala")), list = size(products);
System.out.println("dane osoby poniżej 200 bajtów: " + (user < 200)); // true
System.out.println("lista powyżej 200 KB: " + (list > 200_000)); // true
System.out.println("2000 osób, dane osoby: poniżej 1 MB " + (2000L * user < 1_000_000)); // true
System.out.println("2000 osób, lista: ponad 400 MB " + (2000L * list > 400_000_000)); // true
// Lista jest dla wszystkich taka sama, więc trzymaj ją raz. W sesji zostaw numer osoby i numery produktów.`, 'IOException') },
    21: { prompt: 'Sesje mają przetrwać restart. Sprawdź przez zapis do bajtów i odczyt, które obiekty się nadają: record Serializable, zwykła klasa i klasa z polem transient.', hint: 'NotSerializableException oznacza brak Serializable. Pole transient po odczycie ma null.', solution: imp('io.ByteArrayInputStream', 'io.ByteArrayOutputStream', 'io.IOException', 'io.NotSerializableException', 'io.ObjectInputStream', 'io.ObjectOutputStream', 'io.Serializable') + `record User(int id, String name) implements Serializable { }

static class Cart { // bez Serializable
    int count = 3;
}

static class Basket implements Serializable {
    private static final long serialVersionUID = 1L;
    final int count = 3;
    final transient Thread worker = new Thread(); // tego nie da się zapisać i nie trzeba

    @Override
    public String toString() {
        return "Basket " + count + ", wątek " + worker;
    }
}

static Object copy(Object value) throws IOException, ClassNotFoundException {
    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
    try (ObjectOutputStream out = new ObjectOutputStream(bytes)) {
        out.writeObject(value);
    }
    try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes.toByteArray()))) { // tylko własne bajty!
        return in.readObject();
    }
}

` + main(`for (Object value : new Object[]{new User(7, "Ala"), new Cart(), new Basket()}) {
    try {
        System.out.println(copy(value));
    } catch (NotSerializableException e) {
        System.out.println(value.getClass().getSimpleName() + " nie przetrwa restartu");
    }
}
// User[id=7, name=Ala]; Cart nie przetrwa restartu; Basket 3, wątek null
// Ten sam wymóg ma przenoszenie sesji między serwerami, np. przez Redis.`) },
    22: { prompt: 'Dodaj twardy limit: 30 minut bezczynności i najwyżej 8 godzin od zalogowania, nawet przy ciągłej pracy. Zegar podaj z zewnątrz.', hint: 'Czas zalogowania zapisz w atrybucie. Bezczynności pilnuje kontener, a Ty sprawdzasz tylko 8 godzin.', solution: imp(...B_IMP, 'time.Duration', 'util.concurrent.atomic.AtomicLong') + SERWER + BROWSER + `static final AtomicLong MINUTES = new AtomicLong(); // w aplikacji: Clock

` + post('LoginServlet', `HttpSession session = request.getSession();
session.setMaxInactiveInterval((int) Duration.ofMinutes(30).toSeconds());
session.setAttribute("user", "Ala");
session.setAttribute("od", MINUTES.get());`, '') + get('AccountServlet', `HttpSession session = request.getSession(false);
if (session != null && session.getAttribute("od") instanceof Long since && MINUTES.get() - since >= 8 * 60) {
    session.invalidate();
    session = null;
}
response.getWriter().print(session == null ? "zaloguj sie ponownie" : session.getAttribute("user"));`) + main(`try (Server server = new Server().add("/login", new LoginServlet()).add("/konto", new AccountServlet()).start()) {
    Browser browser = new Browser(server);
    browser.send("POST", "/login");
    for (long minute : new long[]{0, 200, 479, 480, 481}) {
        MINUTES.set(minute);
        System.out.println("minuta " + minute + ": " + browser.get("/konto"));
    }
}
// Ala, Ala, Ala, zaloguj sie ponownie, zaloguj sie ponownie
// Dzięki temu skradziony numer nie działa tygodniami tylko dlatego, że złodziej ciągle klika.`) },
    23: { prompt: 'Limit złych haseł trzymany w sesji nie działa: robot kasuje ciasteczka. Pokaż to i przenieś licznik do mapy po nazwie konta.', hint: 'Nowy klient bez ciasteczek dla każdej próby. Porównaj liczbę dopuszczonych prób z 20.', solution: imp(...B_IMP, MAP, CHM) + SERWER + post('SessionLimitServlet', `HttpSession session = request.getSession();
int failures = session.getAttribute("zle") instanceof Integer old ? old : 0;
if (failures >= 3) {
    response.setStatus(429);
    return;
}
session.setAttribute("zle", failures + 1);
response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);`, '') + KL('AccountLimitServlet', `private final Map<String, Integer> failures = new ConcurrentHashMap<>();

` + metoda('doPost', `int count = failures.merge(String.valueOf(request.getParameter("user")), 1, Integer::sum);
response.setStatus(count > 3 ? 429 : HttpServletResponse.SC_UNAUTHORIZED); // hasło sprawdzamy tylko przy pierwszych trzech`, '')) + main(`try (Server server = new Server().add("/sesja", new SessionLimitServlet()).add("/konto", new AccountLimitServlet()).start()) {
    for (String path : new String[]{"/sesja", "/konto"}) {
        int checked = 0;
        for (int i = 0; i < 20; i++) if (server.send("POST", path + "?user=Ala").statusCode() == 401) checked++; // bez ciasteczek
        System.out.println(path + ": sprawdzonych haseł " + checked + " z 20");
    }
}
// /sesja: 20 z 20, /konto: 3 z 20. Dodaj wygasanie blokady, by obcy nie zablokował Ali na zawsze.`) },
    24: { prompt: 'Dwie karty edytują dwa produkty, a sesja pamięta jeden „edytowany”. Pokaż zapis w złym produkcie i napraw, wysyłając numer razem z formularzem.', hint: 'Zła wersja: session.setAttribute("edytowany", id) w GET. Dobra: numer w adresie POST.', solution: imp(...B_IMP, MAP, TM) + SERWER + BROWSER + KL('EditServlet', `final Map<String, String> names = new TreeMap<>(Map.of("7", "kalosze", "8", "trampki"));

` + metoda('doGet', 'request.getSession().setAttribute("edytowany", request.getParameter("id"));', '') + '\n\n' + metoda('doPost', `String id = request.getParameter("id"); // dobra wersja: z formularza
if (id == null) id = (String) request.getSession().getAttribute("edytowany"); // zła: ostatnio otwarta karta
synchronized (names) {
    if (names.containsKey(id)) names.put(id, request.getParameter("nazwa"));
}`, '')) + main(`for (boolean fixed : new boolean[]{false, true}) {
    EditServlet servlet = new EditServlet();
    try (Server server = new Server().add("/edytuj", servlet).start()) {
        Browser browser = new Browser(server);
        browser.get("/edytuj?id=7"); // pierwsza karta
        browser.get("/edytuj?id=8"); // druga karta
        browser.send("POST", "/edytuj?nazwa=kalosze-zielone" + (fixed ? "&id=7" : "")); // zapis w pierwszej
    }
    System.out.println((fixed ? "numer w formularzu: " : "numer w sesji: ") + servlet.names);
}
// w sesji: {7=kalosze, 8=kalosze-zielone}, popsuty produkt 8; w formularzu: {7=kalosze-zielone, 8=trampki}
// Czy tej osobie wolno zmieniać produkt 7, serwer i tak musi sprawdzić.`) },
    25: { prompt: 'Wyloguj się w jednej karcie, a w drugiej wyślij formularz. Zamiast wyjątku pokaż 401 i zachowaj wpisany tekst w odpowiedzi.', hint: 'Dwie karty to jedna przeglądarka, więc użyj tego samego obiektu Browser. getSession(false) po wylogowaniu daje null.', solution: imp(...B_IMP) + SERWER + BROWSER + KL('CommentServlet', metoda('doPost', UTF + `HttpSession session = request.getSession(false);
Object user = session == null ? null : session.getAttribute("user");
String text = String.valueOf(request.getParameter("tekst"));
if (user == null) {
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    response.getWriter().print("Zaloguj się ponownie. Twój tekst: " + text); // w HTML zabezpiecz znaki
    return;
}
response.getWriter().print(user + " pisze: " + text);`)) + KL('AccountServlet', metoda('doPost', 'request.getSession().setAttribute("user", "Ala");', '') + '\n\n' + metoda('doDelete', `HttpSession session = request.getSession(false);
if (session != null) session.invalidate();`, '')) + main(`try (Server server = new Server().add("/komentarz", new CommentServlet()).add("/konto", new AccountServlet()).start()) {
    Browser browser = new Browser(server);
    browser.send("POST", "/konto");
    System.out.println(browser.send("POST", "/komentarz?tekst=super").body()); // Ala pisze: super
    browser.send("DELETE", "/konto"); // wylogowanie w drugiej karcie
    HttpResponse<String> response = browser.send("POST", "/komentarz?tekst=dlugi-komentarz");
    System.out.println(response.statusCode() + " " + response.body()); // 401, tekst nie przepadł
}`) },
    26: { prompt: 'Dodaj adres /sesja, który mówi stronie, ile sekund zostało do wylogowania. Zwykłe pytanie o sesję przedłuża ją, więc pokaż też czas od poprzedniego żądania.', hint: 'getLastAccessedTime() to początek poprzedniego żądania tej sesji. Reszta: getMaxInactiveInterval() minus miniony czas.', solution: imp(...B_IMP) + SERWER + BROWSER + get('StartServlet', 'request.getSession().setMaxInactiveInterval(60);', '') + get('TimeLeftServlet', `HttpSession session = request.getSession(false);
if (session == null) {
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
long idle = System.currentTimeMillis() - session.getLastAccessedTime(); // od poprzedniego żądania
long left = session.getMaxInactiveInterval() - idle / 1000; // tyle zostało chwilę przed tym pytaniem
response.getWriter().print(idle + " " + left);`) + main(`try (Server server = new Server().add("/start", new StartServlet()).add("/sesja", new TimeLeftServlet()).start()) {
    System.out.println("bez sesji: " + server.send("GET", "/sesja").statusCode()); // 401
    Browser browser = new Browser(server);
    browser.get("/start");
    Thread.sleep(1200);
    String[] answer = browser.get("/sesja").split(" ");
    System.out.println("przerwa ponad sekundę: " + (Long.parseLong(answer[0]) >= 1000)); // true
    System.out.println("zostało mniej niż 60: " + (Long.parseLong(answer[1]) < 60)); // true
}
// Strona może sama odliczać od ostatniego kliknięcia i ostrzec minutę wcześniej, bez pytania serwera.`) },
    27: { prompt: 'Przelew wymaga świeżego hasła: jeśli od jego podania minęło ponad 5 minut, odpowiedz 401 i poproś ponownie. Zwykłe strony działają dalej.', hint: 'Atrybut „hasloO” z czasem ostatniego podania hasła. Zegar jako AtomicLong w minutach.', solution: imp(...B_IMP, 'util.concurrent.atomic.AtomicLong') + SERWER + BROWSER + `static final AtomicLong MINUTES = new AtomicLong();

` + post('PasswordServlet', `if (!"kot".equals(request.getParameter("haslo"))) {
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
request.getSession();
request.changeSessionId(); // przy każdym podniesieniu uprawnień
request.getSession().setAttribute("user", "Ala");
request.getSession().setAttribute("hasloO", MINUTES.get());`) + KL('BankServlet', metoda('doGet', `HttpSession session = request.getSession(false);
response.setStatus(session != null && session.getAttribute("user") != null ? 200 : 401);`, '') + '\n\n' + metoda('doPost', `HttpSession session = request.getSession(false);
boolean fresh = session != null && session.getAttribute("hasloO") instanceof Long time && MINUTES.get() - time <= 5;
response.setStatus(fresh ? 200 : 401);`, '')) + main(`try (Server server = new Server().add("/haslo", new PasswordServlet()).add("/bank", new BankServlet()).start()) {
    Browser browser = new Browser(server);
    browser.send("POST", "/haslo?haslo=kot");
    MINUTES.set(4);
    System.out.println("po 4 min, przelew: " + browser.send("POST", "/bank").statusCode()); // 200
    MINUTES.set(20);
    System.out.println("po 20 min, podgląd: " + browser.send("GET", "/bank").statusCode()); // 200
    System.out.println("po 20 min, przelew: " + browser.send("POST", "/bank").statusCode()); // 401
    browser.send("POST", "/haslo?haslo=kot");
    System.out.println("po podaniu hasła: " + browser.send("POST", "/bank").statusCode()); // 200
}`) },
    28: { prompt: 'Gość ma w koszyku 2 pary butów, a na koncie w bazie czeka czapka i 1 para butów. Po zalogowaniu połącz koszyki i nie dodawaj drugi raz przy odświeżeniu.', hint: 'Po połączeniu usuń koszyk gościa z sesji. Zapis do konta przez merge().', solution: imp(...B_IMP, MAP, TM, CHM) + SERWER + BROWSER + `static final Map<String, Map<String, Integer>> SAVED = new ConcurrentHashMap<>(Map.of("Ala", Map.of("czapka", 1, "buty", 1)));

` + post('GuestCartServlet', 'request.getSession().setAttribute("gosc", Map.of("buty", 2));', '') + post('LoginServlet', `request.getSession();
request.changeSessionId(); // dane gościa zostają pod nowym numerem
HttpSession session = request.getSession();
String user = "Ala";
session.setAttribute("user", user);
synchronized (session) {
    @SuppressWarnings("unchecked")
    Map<String, Integer> guest = (Map<String, Integer>) session.getAttribute("gosc");
    session.removeAttribute("gosc"); // drugi raz już nie ma czego łączyć
    if (guest != null) {
        SAVED.compute(user, (name, old) -> {
            Map<String, Integer> joined = new TreeMap<>(old == null ? Map.of() : old);
            guest.forEach((product, count) -> joined.merge(product, count, Integer::sum));
            return joined;
        });
    }
}
response.getWriter().print(new TreeMap<>(SAVED.get(user)));`) + main(`try (Server server = new Server().add("/koszyk", new GuestCartServlet()).add("/login", new LoginServlet()).start()) {
    Browser browser = new Browser(server);
    browser.send("POST", "/koszyk");
    System.out.println(browser.send("POST", "/login").body()); // {buty=3, czapka=1}
    System.out.println(browser.send("POST", "/login").body()); // {buty=3, czapka=1}
}`) },
    29: { prompt: 'Napisz stronę diagnostyczną tylko dla programisty: nazwy atrybutów, ich typy i ostrzeżenie o braku Serializable. Bez wartości i bez numeru sesji.', hint: 'Collections.list(session.getAttributeNames()). Wartości mogą być poufne.', solution: imp(...B_IMP, 'util.Collections', 'io.Serializable', 'io.UncheckedIOException') + SERWER + `static class Cart { }

` + get('DebugServlet', UTF + `HttpSession session = request.getSession();
session.setAttribute("user", "Ala");
session.setAttribute("wizyty", 3);
session.setAttribute("koszyk", new Cart());
session.setAttribute("puste", null); // to samo co removeAttribute()
Collections.list(session.getAttributeNames()).stream().sorted().forEach(name -> {
    Object value = session.getAttribute(name);
    try {
        response.getWriter().println(name + ": " + value.getClass().getSimpleName() + (value instanceof Serializable ? "" : " NIE ZAPISZE SIĘ PRZY RESTARCIE"));
    } catch (IOException e) {
        throw new UncheckedIOException(e);
    }
});`) + main(`try (Server server = new Server().add("/diagnostyka", new DebugServlet()).start()) {
    System.out.print(server.get("/diagnostyka"));
}
// koszyk: Cart NIE ZAPISZE SIĘ PRZY RESTARCIE, user: String, wizyty: Integer. Atrybutu „puste” nie ma.
// Taka strona nie może trafić na produkcję.`) },
    30: { prompt: 'Zbuduj mini-sklep: gość dodaje do koszyka, loguje się bez utraty koszyka, składa zamówienie z tokenem CSRF i się wylogowuje. Sprawdź też próbę bez tokenu i drugą osobę.', hint: 'Jeden serwlet z wyborem po ścieżce. Token twórz przy logowaniu, a koszyk opróżnij po zamówieniu.', solution: imp(...B_IMP, LI, AL, 'util.UUID', 'util.concurrent.CopyOnWriteArrayList') + SERWER + BROWSER + KL('ShopServlet', `final List<String> orders = new CopyOnWriteArrayList<>();

` + metoda('doPost', UTF + `HttpSession session = request.getSession(false);
switch (request.getServletPath()) {
    case "/koszyk" -> {
        HttpSession current = request.getSession();
        synchronized (current) {
            List<String> cart = new ArrayList<>(cart(current));
            cart.add(request.getParameter("produkt"));
            current.setAttribute("koszyk", cart);
            response.getWriter().print(cart);
        }
    }
    case "/login" -> {
        request.getSession();
        request.changeSessionId();
        HttpSession current = request.getSession();
        current.setAttribute("user", request.getParameter("user")); // po sprawdzeniu hasła
        current.setAttribute("csrf", UUID.randomUUID().toString());
        response.getWriter().print(current.getAttribute("csrf")); // na stronie: ukryte pole formularza
    }
    case "/zamow" -> {
        if (session == null || session.getAttribute("user") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        } else if (!session.getAttribute("csrf").equals(request.getParameter("csrf"))) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        } else {
            synchronized (session) {
                List<String> cart = cart(session);
                session.removeAttribute("koszyk"); // drugie kliknięcie zastanie pusty
                if (cart.isEmpty()) response.setStatus(HttpServletResponse.SC_CONFLICT);
                else orders.add(session.getAttribute("user") + " " + cart);
            }
        }
    }
    default -> {
        if (session != null) session.invalidate();
    }
}`) + `

@SuppressWarnings("unchecked")
private static List<String> cart(HttpSession session) {
    Object cart = session.getAttribute("koszyk");
    return cart == null ? List.of() : (List<String>) cart;
}`) + main(`ShopServlet shop = new ShopServlet();
try (Server server = new Server().add("/koszyk", shop).add("/login", shop).add("/zamow", shop).add("/wyloguj", shop).start()) {
    Browser ala = new Browser(server), olek = new Browser(server);
    ala.send("POST", "/koszyk?produkt=kalosze");
    System.out.println("koszyk gościa: " + ala.send("POST", "/koszyk?produkt=czapka").body()); // [kalosze, czapka]
    System.out.println("zamówienie bez logowania: " + ala.send("POST", "/zamow").statusCode()); // 401
    String token = ala.send("POST", "/login?user=Ala").body();
    System.out.println("bez tokenu: " + ala.send("POST", "/zamow").statusCode()); // 403
    System.out.println("z tokenem: " + ala.send("POST", "/zamow?csrf=" + token).statusCode()); // 200
    System.out.println("drugi raz: " + ala.send("POST", "/zamow?csrf=" + token).statusCode()); // 409
    String other = olek.send("POST", "/login?user=Olek").body();
    System.out.println("Olek, pusty koszyk: " + olek.send("POST", "/zamow?csrf=" + other).statusCode()); // 409
    ala.send("POST", "/wyloguj");
    System.out.println("po wylogowaniu: " + ala.send("POST", "/zamow?csrf=" + token).statusCode()); // 401
}
System.out.println(shop.orders); // [Ala [kalosze, czapka]]`) },
  },
  quiz: {
    1: Q('D', 'Po co sesja, skoro są ciasteczka?', ['Bo jest szyfrowana', 'Bo działa bez serwera', 'Bo żyje wiecznie', 'Bo dane leżą na serwerze i klient ich nie zmieni'], 'Do klienta trafia tylko losowy numer. W sesji zmieścisz też obiekty, a nie sam tekst.'),
    2: Q('D', 'Skąd serwer wie, czyja to sesja?', ['Po adresie IP', 'Po nazwie przeglądarki', 'Po haśle w każdym żądaniu', 'Po numerze w ciasteczku JSESSIONID'], 'IP bywa wspólne dla całej szkoły, a w telefonie zmienia się w trakcie jazdy.'),
    3: Q('A', 'Czemu test sesji z HttpClient potrzebuje CookieManager?', ['Bez niego klient nie odeśle numeru sesji', 'Bo serwer nie wystartuje', 'Bo sesja jest w Javie klienta', 'Bo bez niego nie działa metoda POST'], 'Każde żądanie bez numeru wygląda jak nowy gość z pustą sesją.'),
    4: Q('B', 'Czym różni się getSession() od getSession(false)?', ['Niczym', 'Pierwsza utworzy sesję, gdy jej brak', 'Druga usuwa sesję', 'Pierwsza działa w GET, a druga w POST'], 'Z false dostaniesz null, gdy sesji nie ma. Tak sprawdzaj zalogowanie.'),
    5: Q('D', 'Co robi session.invalidate()?', ['Usuwa jeden atrybut', 'Blokuje konto', 'Zmienia numer sesji', 'Kończy sesję i usuwa wszystkie jej dane'], 'To właściwe wylogowanie. Następne getSession() utworzy nową, pustą sesję.'),
    6: Q('D', 'Co można włożyć do sesji przez setAttribute()?', ['Tylko tekst', 'Tylko liczby', 'Tylko tekst do 4 KB', 'Dowolny obiekt Javy'], 'Lepiej mały i Serializable, żeby przetrwał restart albo przejście na inny serwer.'),
    7: Q('D', 'Co mówi session.isNew()?', ['Czy sesja jest pusta', 'Czy klient jest zalogowany', 'Czy hasło jest nowe', 'Czy klient jeszcze nie odesłał numeru tej sesji'], 'Przy pierwszym żądaniu true, przy następnym false.'),
    8: Q('C', 'Co się stanie po getAttribute() na sesji po invalidate()?', ['null', 'Stara wartość', 'IllegalStateException', 'Sesja sama się odtworzy'], 'Potrzebną wartość odczytaj wcześniej albo zakończ metodę zaraz po wylogowaniu.'),
    9: Q('C', 'Dwie przeglądarki wchodzą na tę samą stronę. Czy dostaną ten sam numer sesji?', ['Tak', 'Tak, na jednym komputerze', 'Nie, każda ma własny', 'Tylko wtedy, gdy wejdą w tej samej sekundzie'], 'Dwie karty jednej przeglądarki to za to jedna wspólna sesja.'),
    10: Q('D', 'Czemu zalogowanie sprawdza się przez getSession(false)?', ['Jest krótsze', 'Zwraca od razu użytkownika', 'getSession() rzuca wyjątek', 'Żeby nie tworzyć sesji każdemu robotowi i gościowi'], 'Sesja zajmuje pamięć przez 30 minut, nawet gdy gość wyszedł po sekundzie.'),
    11: Q('A', 'Klient z ciasteczkami wysyła GET /a dwa razy. Co dostanie za drugim razem?', ['2', '1', 'null', '0'], 'Wartość z pierwszego żądania czekała w sesji.', G('HttpSession session = request.getSession();\nInteger old = (Integer) session.getAttribute("n");\nint n = old == null ? 1 : old + 1;\nsession.setAttribute("n", n);\nresponse.getWriter().print(n);'), { z: ['GET /a', 'GET /a'], ck: true }),
    12: Q('B', 'Klient bez pamięci ciasteczek wysyła GET /a dwa razy. Co dostanie za drugim razem?', ['2', '1', 'null', '0'], 'Numer sesji nie wrócił, więc serwer założył drugą, pustą sesję.', G('HttpSession session = request.getSession();\nInteger old = (Integer) session.getAttribute("n");\nint n = old == null ? 1 : old + 1;\nsession.setAttribute("n", n);\nresponse.getWriter().print(n);'), { z: ['GET /a', 'GET /a'] }),
    13: Q('A', 'Nowy klient wysyła GET /a. Co dostanie?', ['true', 'false', 'null', 'Kod 500'], 'getSession(false) nie tworzy sesji, więc zwraca null.', G('HttpSession session = request.getSession(false);\nresponse.getWriter().print(session == null);'), { z: ['GET /a'] }),
    14: Q('D', 'Jaki kod dostanie GET /a?', ['200', '401', '404', '500'], 'Po invalidate() getAttribute() rzuca IllegalStateException.', G('HttpSession session = request.getSession();\nsession.invalidate();\nresponse.getWriter().print(session.getAttribute("user"));'), { z: ['GET /a'], co: 'kod' }),
    15: Q('A', 'Co odpowie GET /a?', ['false true', 'true true', 'false false', 'true false'], 'Numer jest inny, ale dane zostały. Tak działa changeSessionId().', G('HttpSession session = request.getSession();\nsession.setAttribute("user", "Ala");\nString old = session.getId();\nString fresh = request.changeSessionId();\nresponse.getWriter().print(old.equals(fresh) + " " + "Ala".equals(session.getAttribute("user")));'), { z: ['GET /a'] }),
    16: Q('B', 'Klient sam wpisał Cookie: JSESSIONID=ABC. Co dostanie z GET /a?', ['ABC', 'true', 'false', 'Kod 400'], 'Tomcat nie przyjmuje wymyślonych numerów i tworzy nową sesję z własnym.', G('response.getWriter().print(request.getSession().isNew());'), { z: ['GET /a'], h: ['Cookie: JSESSIONID=ABC'] }),
    17: Q('B', 'Co odpowie GET /a przy domyślnych ustawieniach Tomcata?', ['30', '1800', '0', '3600'], 'Domyślnie 30 minut bezczynności. Ta metoda zwraca sekundy.', G('response.getWriter().print(request.getSession().getMaxInactiveInterval());'), { z: ['GET /a'] }),
    18: Q('A', 'Co odpowie GET /a?', ['null', 'Ala', '""', 'Kod 500'], 'setAttribute() z wartością null działa jak removeAttribute().', G('HttpSession session = request.getSession();\nsession.setAttribute("user", "Ala");\nsession.setAttribute("user", null);\nresponse.getWriter().print(session.getAttribute("user"));'), { z: ['GET /a'] }),
    19: Q('C', 'Jaki kod dostanie GET /a?', ['200', '404', '500', '400'], 'W sesji jest String. Rzutowanie na Integer rzuca ClassCastException.', G('HttpSession session = request.getSession();\nsession.setAttribute("n", "5");\nint n = (Integer) session.getAttribute("n");\nresponse.getWriter().print(n);'), { z: ['GET /a'], co: 'kod' }),
    20: Q('B', 'Co odpowie GET /a?', ['true', 'false', 'null', 'Kod 500'], 'Po invalidate() getSession() zakłada zupełnie nową sesję, z innym numerem.', G('HttpSession first = request.getSession();\nfirst.invalidate();\nHttpSession second = request.getSession();\nresponse.getWriter().print(first.getId().equals(second.getId()));'), { z: ['GET /a'] }),
    21: Q('D', 'Jaki kod dostanie GET /a z nowej przeglądarki?', ['200', '302', '401', '500'], 'getSession(false) dało null, a kod woła na nim metodę.', G('HttpSession session = request.getSession(false);\nresponse.getWriter().print(session.getAttribute("user"));'), { z: ['GET /a'], co: 'kod' }),
    22: Q('D', 'Klient z ciasteczkami wysyła POST /a, potem GET /a. Co dostanie na końcu?', ['null', 'gosc', 'user', 'Ala'], 'POST zapisał osobę w sesji, a GET odczytał ją po tym samym numerze.', GK(metoda('doPost', 'request.getSession().setAttribute("user", "Ala");', '') + '\n\n' + metoda('doGet', 'HttpSession session = request.getSession(false);\nresponse.getWriter().print(session == null ? "gosc" : session.getAttribute("user"));')), { z: ['POST /a', 'GET /a'], ck: true }),
    23: Q('C', 'Klient z ciasteczkami wysyła GET /a, POST /a, GET /a. Co dostanie na końcu?', ['false', 'null', 'true', 'Kod 500'], 'POST zakończył starą sesję, więc trzecie żądanie dostaje nową.', GK(metoda('doGet', 'response.getWriter().print(request.getSession().isNew());') + '\n\n' + metoda('doPost', 'request.getSession().invalidate();', '')), { z: ['GET /a', 'POST /a', 'GET /a'], ck: true }),
    24: Q('A', 'Co odpowie GET /a?', ['[a, b]', '[a, b, c]', '[c]', '[]'], 'removeAttribute() usuwa jedną rzecz, a reszta sesji zostaje.', G('HttpSession session = request.getSession();\nfor (String name : List.of("a", "b", "c")) session.setAttribute(name, 1);\nsession.removeAttribute("c");\nresponse.getWriter().print(new TreeSet<>(Collections.list(session.getAttributeNames())));'), { z: ['GET /a'] }),
    25: Q('D', 'Co pokaże konsola po GET /a?', ['Nic', 'dodany', 'usuniety', 'dodany usuniety'], 'Obiekt w sesji sam dowiaduje się o dodaniu i usunięciu, także przy invalidate().', 'static class Watcher implements HttpSessionBindingListener {\n    @Override\n    public void valueBound(HttpSessionBindingEvent event) {\n        System.out.print("dodany ");\n    }\n\n    @Override\n    public void valueUnbound(HttpSessionBindingEvent event) {\n        System.out.print("usuniety");\n    }\n}\n\n' + G('request.getSession().setAttribute("w", new Watcher());\nrequest.getSession().invalidate();'), { z: ['GET /a'], co: 'konsola', map: { '/a': 'PageServlet' } }),
    26: Q('B', 'W GET /a sesja powstaje dopiero po flushBuffer(). Co pokaże konsola?', ['ok', 'za późno', 'nic', 'null'], 'Ciasteczko z numerem jest w nagłówkach, a te już wyszły. Tomcat rzuca wyjątek.', G('response.getWriter().print("start");\nresponse.flushBuffer();\ntry {\n    request.getSession();\n    System.out.println("ok");\n} catch (IllegalStateException e) {\n    System.out.println("za późno");\n}'), { z: ['GET /a'], co: 'konsola' }),
    27: Q('C', 'Kiedy trzeba zmienić numer sesji?', ['Przy każdym obrazku', 'Nigdy', 'Zaraz po zalogowaniu', 'Tylko wtedy, gdy klient o to poprosi'], 'Stary numer mógł być znany obcej osobie. Służy do tego changeSessionId().'),
    28: Q('C', 'Na czym polega podrzucenie sesji (session fixation)?', ['Na zgadywaniu hasła', 'Na kasowaniu ciasteczek', 'Ofiara loguje się na numerze znanym napastnikowi', 'Serwer wysyła wszystkim ten sam numer'], 'Po zalogowaniu ofiary numer napastnika też jest „zalogowany”.'),
    29: Q('C', 'Ktoś skopiował Twoje JSESSIONID. Co może zrobić?', ['Nic bez hasła', 'Zmienić kolor strony', 'Wejść na Twoje konto', 'Tylko odczytać język strony, nic więcej'], 'Numer zastępuje hasło do końca sesji. Stąd HTTPS, HttpOnly i krótki czas.'),
    30: Q('A', 'Klient był zalogowany i zamknął kartę. Kiedy serwer usunie sesję?', ['Po czasie bezczynności', 'Od razu', 'Nigdy', 'Gdy klient otworzy inną stronę internetową'], 'Zamknięcie karty nic nie wysyła. Serwer widzi tylko ciszę.'),
    31: Q('A', 'Od czego liczy się 30 minut do wygaśnięcia?', ['Od ostatniego żądania', 'Od zalogowania', 'Od północy', 'Od uruchomienia serwera przez administratora'], 'Aktywna sesja może żyć cały dzień. Twardy limit musisz dodać sam.'),
    32: Q('B', 'Strona pyta serwer co minutę o nowe wiadomości. Co z wygasaniem sesji?', ['Bez zmian', 'Sesja nigdy nie wygaśnie', 'Wygaśnie po minucie', 'Zmieni numer przy każdym pytaniu'], 'Każde żądanie odnawia czas. Dla takich pytań użyj osobnego limitu od ostatniego kliknięcia.'),
    33: Q('A', 'W web.xml jest <session-timeout>15</session-timeout>. Ile to?', ['15 minut', '15 sekund', '15 godzin', '15 żądań wysłanych przez jedną osobę'], 'Uważaj: setMaxInactiveInterval(15) to 15 sekund.'),
    34: Q('B', 'Klienci skarżą się, że znika im koszyk po 15 sekundach. Pierwszy podejrzany?', ['Przeglądarka', 'setMaxInactiveInterval(15) zamiast 15 * 60', 'Brak HTTPS', 'Zbyt długa nazwa produktu w koszyku'], 'Metoda liczy w sekundach. Czytelniej: (int) Duration.ofMinutes(15).toSeconds().'),
    35: Q('D', 'Dwie karty tej samej osoby wysyłają żądania naraz. Co jest prawdą?', ['Serwer połączy je w jedno', 'Każda karta ma własną sesję', 'Druga czeka na pierwszą', 'Oba wątki mogą naraz zmieniać tę samą sesję'], 'Zwykła ArrayList w sesji może się wtedy uszkodzić lub zgubić zmianę.'),
    36: Q('B', 'Co chroni licznik w sesji przed zgubieniem kliknięcia?', ['getSession(false)', 'AtomicInteger albo blok synchronized', 'Dłuższy czas sesji', 'Zmiana numeru sesji po każdym kliknięciu'], 'Odczyt i zapis osobno pozwalają obu kartom wziąć tę samą liczbę.'),
    37: Q('A', 'Olek widzi buty z koszyka Ali. Koszyk jest w sesji. Co sprawdzisz?', ['Czy obie sesje nie dostały tej samej listy static', 'Kolor strony', 'Czy Olek ma HTTPS', 'Czy Ala wylogowała się przed Olkiem'], 'Sesje są osobne, ale mogą wskazywać jeden obiekt. Dla każdej utwórz new ArrayList<>().'),
    38: Q('D', 'Co najlepiej trzymać w sesji po zalogowaniu?', ['Hasło', 'Wszystkie zamówienia', 'Zdjęcia produktów', 'Numer i nazwę osoby'], 'Reszta jest w bazie. Mała sesja to mniej pamięci i świeższe dane.'),
    39: Q('A', 'Rola „admin” jest zapisana w sesji. Szef odebrał ją w bazie. Co się stanie?', ['Do wylogowania nadal ma dostęp', 'Od razu straci dostęp', 'Serwer się zatrzyma', 'Konto zostanie usunięte razem z sesją'], 'Sprawdzaj rolę w bazie przy ważnych operacjach albo zakończ sesje tej osoby.'),
    40: Q('A', '2000 osób ma w sesji po 1 MB. Ile to pamięci?', ['Około 2 GB', '2 MB', '1 MB', 'Nic, sesje są u klienta'], 'Za mało sterty skończy się OutOfMemoryError. Trzymaj numery zamiast całych list.'),
    41: Q('A', 'Lista krajów jest taka sama dla wszystkich. Gdzie ją trzymać?', ['Raz, w ServletContext lub polu tylko do odczytu', 'W sesji każdej osoby', 'W ciasteczku', 'W parametrze każdego żądania do serwera'], 'W sesjach ta sama lista leżałaby w pamięci tysiące razy.'),
    42: Q('D', 'Dane potrzebne są tylko w tym jednym żądaniu. Gdzie je włożyć?', ['Do sesji', 'Do ciasteczka', 'Do pola serwletu', 'Do request.setAttribute()'], 'Znikną same po odpowiedzi i nie pomieszają się między kartami.'),
    43: Q('B', 'Numer edytowanego produktu trzymasz w sesji. Co popsują dwie karty?', ['Nic', 'Zapis trafi do produktu z ostatnio otwartej karty', 'Sesja się podzieli', 'Druga karta nie otworzy się wcale'], 'Wyślij numer razem z formularzem i sprawdź uprawnienia.'),
    44: Q('D', 'Licznik złych haseł jest w sesji. Jak robot go ominie?', ['Nie ominie', 'Zmieni port', 'Poczeka godzinę', 'Nie odeśle ciasteczka i dostanie nową sesję'], 'Licz próby po nazwie konta i adresie IP, po stronie serwera.'),
    45: Q('D', 'Po wylogowaniu przycisk „Wstecz” pokazuje konto. Co zrobić?', ['Dłużej czekać', 'Dwa razy invalidate()', 'Usunąć przycisk z przeglądarki', 'Dodać Cache-Control: no-store do stron konta'], 'To kopia z przeglądarki. Sesja jest już zakończona i każde kliknięcie da logowanie.'),
    46: Q('C', 'Wylogowanie zrobiono jako link GET. Co jest nie tak?', ['Nic', 'GET nie zna sesji', 'Obrazek na obcej stronie może wylogować klienta', 'Link GET nie potrafi usunąć atrybutu'], 'Przeglądarka sama pobierze taki „obrazek” razem z ciasteczkiem. Użyj formularza POST z tokenem CSRF.'),
    47: Q('B', 'Wylogowanie robi removeAttribute("user") zamiast invalidate(). Co zostaje?', ['Nic', 'Koszyk i inne dane tej osoby', 'Hasło w bazie', 'Tylko data utworzenia konta klienta'], 'Następna osoba przy tym komputerze zobaczy resztki. invalidate() czyści wszystko.'),
    48: Q('C', 'Gość ma koszyk i się loguje. Co wybrać, żeby koszyk nie zniknął?', ['invalidate() i nowa sesja', 'Nic nie robić', 'changeSessionId()', 'Skopiować koszyk do adresu strony logowania'], 'Nowy numer chroni konto, a dane zostają. invalidate() skasowałoby koszyk.'),
    49: Q('D', 'Serwer ma dwie kopie za rozdzielnikiem ruchu. Czemu ludzie są wylogowywani?', ['Mają złe hasła', 'HTTP nie działa na dwóch serwerach', 'Ciasteczko jest za krótkie', 'Sesja jest w pamięci tylko jednej kopii'], 'Pomaga wspólny magazyn, np. Redis, albo kierowanie klienta zawsze do tej samej kopii.'),
    50: Q('A', 'Czemu obiekt w sesji powinien być Serializable?', ['Żeby dało się go zapisać przy restarcie lub wysłać na inny serwer', 'Żeby był szybszy', 'Bo inaczej kod się nie skompiluje', 'Żeby klient mógł go przeczytać'], 'Zwykła pamięć jednego Tomcata tego nie wymaga, więc błąd wyjdzie dopiero później.'),
    51: Q('A', 'Pole transient w obiekcie z sesji po restarcie ma wartość…', ['null albo zero', 'taką jak przed', 'losową', 'ostatnią zapisaną w bazie danych'], 'transient znaczy „nie zapisuj”. Dla połączeń i wątków to właśnie dobrze.'),
    52: Q('C', 'Co robi response.encodeURL("/kto") dla klienta bez ciasteczek?', ['Szyfruje adres', 'Zamienia polskie litery', 'Dokleja numer sesji do adresu', 'Wysyła klientowi kod 301 z nowym adresem'], 'Powstaje /kto;jsessionid=…. Kto dostanie taki link, wejdzie na konto.'),
    53: Q('D', 'Jak zabronić numeru sesji w adresie?', ['Usunąć sesje', 'Skrócić numer', 'Zmienić nazwę serwletu', 'Ustawić tracking-mode na COOKIE'], 'W web.xml albo przez setSessionTrackingModes(). Adresy trafiają do historii i dzienników.'),
    54: Q('D', 'Czego nie wolno pisać w dzienniku?', ['Kodu odpowiedzi', 'Ścieżki', 'Czasu', 'Pełnego numeru sesji'], 'To tymczasowy klucz do konta. Zapisz własny numer żądania albo skrót.'),
    55: Q('C', 'Co mówi getLastAccessedTime()?', ['Kiedy sesja wygaśnie', 'Kiedy klient się urodził', 'Kiedy przyszło poprzednie żądanie tej sesji', 'Kiedy ostatnio zmieniono dowolny atrybut'], 'Wartość w milisekundach. Przydaje się do napisu „ostatnio widziany”.'),
    56: Q('C', 'Bank prosi o hasło przed przelewem, choć jesteś zalogowany. Po co?', ['Zapomniał sesji', 'Żeby spowolnić', 'Ktoś inny mógł usiąść przy komputerze', 'Bo przelew nie może korzystać z sesji'], 'W sesji zapisuje się czas ostatniego podania hasła i sprawdza, czy jest świeży.'),
    57: Q('B', 'Kiedy Tomcat tworzy ciasteczko JSESSIONID?', ['Przy każdym żądaniu', 'Gdy powstaje nowa sesja', 'Przy starcie serwera', 'Gdy klient zamyka przeglądarkę'], 'Strona, która nie dotyka sesji, nie wysyła go wcale.'),
    58: Q('B', 'JSP domyślnie wywołuje getSession(). Jak to wyłączyć na stronie bez logowania?', ['Nie da się', '<%@ page session="false" %>', 'Usunąć plik web.xml', 'Dodać do adresu ?session=false'], 'Bez tego każda taka strona zakłada sesję każdemu gościowi.'),
    59: Q('A', 'Strona publiczna nagle nie daje się zapisać w pamięci pośrednika. Co mogło dojść?', ['Set-Cookie z numerem sesji', 'Nowy obrazek', 'Dłuższy tytuł', 'Drugi akapit tekstu na stronie głównej'], 'Pośrednik omija odpowiedzi z ciasteczkiem. Sprawdź zbędne getSession().'),
    60: Q('C', 'Co wypisze:', ['30', '1800', '900', '15'], 'Piętnaście minut to 900 sekund, gotowe dla setMaxInactiveInterval().', 'import java.time.Duration;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(Duration.ofMinutes(15).toSeconds());\n    }\n}'),
    61: Q('D', 'Co wypisze:', ['[]', '[a]', '[b]', '[a, b]'], 'Obie zmienne wskazują jedną listę. Tak samo dwie sesje mogą dzielić jeden koszyk.', PR('List<String> shared = new ArrayList<>();\nList<String> ala = shared, olek = shared;\nala.add("a");\nolek.add("b");\nSystem.out.println(ala);')),
    62: Q('C', 'Co wypisze:', ['5', 'null', 'zły typ', 'n'], 'instanceof najpierw sprawdza typ, więc nie ma ClassCastException.', PR('Map<String, Object> session = Map.of("n", "5");\nObject value = session.get("n");\nif (value instanceof Integer n) System.out.println(n);\nelse System.out.println("zły typ");')),
    63: Q('B', 'Co wypisze:', ['Ala', 'gość', 'null', 'wyjątek'], 'Nazwy atrybutów rozróżniają wielkość liter. Używaj stałych, by uniknąć literówek.', PR('Map<String, Object> session = Map.of("user", "Ala");\nObject user = session.get("User");\nSystem.out.println(user == null ? "gość" : user);')),
    64: Q('C', 'Co wypisze:', ['true', '36', 'false', 'null'], 'Każdy losowy numer jest inny. Kolejne liczby, np. 1001 i 1002, dałoby się zgadnąć.', PR('String first = UUID.randomUUID().toString();\nString second = UUID.randomUUID().toString();\nSystem.out.println(first.equals(second));')),
    65: Q('A', 'Co wypisze:', ['nie zapisze się', 'Cart', 'null', '0'], 'Klasa nie ma Serializable, więc nie przetrwa restartu ani przenosin sesji.', 'import java.io.*;\n\npublic class Main {\n    static class Cart {\n    }\n\n    public static void main(String[] args) throws IOException {\n        try (ObjectOutputStream out = new ObjectOutputStream(new ByteArrayOutputStream())) {\n            out.writeObject(new Cart());\n            System.out.println("Cart");\n        } catch (NotSerializableException e) {\n            System.out.println("nie zapisze się");\n        }\n    }\n}'),
    66: Q('B', 'Co wypisze:', ['1', '2', '3', '0'], 'compute() i merge() robią odczyt i zapis razem, więc dwa dodania dają 2.', PR('Map<String, Integer> cart = new java.util.concurrent.ConcurrentHashMap<>();\ncart.merge("buty", 1, Integer::sum);\ncart.merge("buty", 1, Integer::sum);\nSystem.out.println(cart.get("buty"));')),
    67: Q('A', 'Co wypisze:', ['wygasła', 'działa', '0', 'null'], 'Od ostatniego żądania minęło 35 minut, a limit to 30. Czas zalogowania nie ma tu znaczenia.', PR('int lastMinute = 10, now = 45, limit = 30;\nSystem.out.println(now - lastMinute >= limit ? "wygasła" : "działa");')),
    68: Q('C', 'Co wypisze:', ['[a, b, c, d]', '[a, b, c]', '[b, c, d]', '[d]'], 'Najstarszy wpis wypada, gdy jest ich więcej niż trzy. Tak ogranicza się historię w sesji.', PR('Deque<String> history = new ArrayDeque<>();\nfor (String page : List.of("a", "b", "c", "d")) {\n    history.addLast(page);\n    if (history.size() > 3) history.removeFirst();\n}\nSystem.out.println(history);')),
    69: Q('D', 'Dodałeś do listy z sesji element, ale nie wywołałeś setAttribute(). Czy zmiana zostanie?', ['Nigdy', 'Tylko do końca żądania', 'Tak, w każdej konfiguracji', 'Tak w pamięci, ale zewnętrzny magazyn może jej nie zauważyć'], 'Redis zapisuje często tylko atrybuty ustawione od nowa. Wywołuj setAttribute() po zmianie.'),
    70: Q('B', 'Co zwykle kasuje aplikacja po zmianie hasła?', ['Koszyk', 'Pozostałe sesje tej osoby', 'Język', 'Historię zamówień tej osoby'], 'Jeśli ktoś ukradł sesję, właśnie teraz powinien ją stracić.'),
    71: Q('B', 'Jak znaleźć wszystkie sesje jednej osoby?', ['request.getAllSessions()', 'Prowadzić własną mapę osoba → sesje', 'Sprawdzić ciasteczka', 'Zapytać przeglądarkę o listę zakładek'], 'Servlet API nie daje takiej listy. W Springu robi to SessionRegistry.'),
    72: Q('B', 'Kiedy obiekt w sesji dostanie valueUnbound()?', ['Przy każdym odczycie', 'Przy usunięciu, invalidate() i wygaśnięciu', 'Tylko przy restarcie', 'Gdy klient zmieni język na stronie'], 'Dobre miejsce, by zwolnić rezerwację biletów.'),
    73: Q('C', 'Sesja wygasła o 12:00. Czy Tomcat usunie ją dokładnie wtedy?', ['Tak, co do sekundy', 'Nie, usunie ją dopiero po restarcie', 'Trochę później, przy okresowym sprawdzeniu', 'Tak, ale najpierw zapyta klienta'], 'Żądanie z takim numerem i tak dostanie nową sesję. Nie licz na dokładny czas.'),
    74: Q('C', 'Dwa bilety są zarezerwowane w sesji, a klient zniknął. Jak je odzyskać?', ['Ręcznie', 'Nie da się', 'Rezerwacja z datą końca w bazie', 'Poczekać, aż klient wróci na stronę'], 'Wygaśnięcie sesji pomaga, ale restart serwera może je pominąć.'),
    75: Q('A', 'Test: jak zasymulować dwie różne osoby?', ['Dwa klienty, każdy z własnym CookieManager', 'Dwa żądania jednego klienta', 'Dwa serwery', 'Jeden klient z dwoma nagłówkami Host'], 'To najprostszy test, który wykrywa wspólny koszyk.'),
    76: Q('B', 'Test logowania przechodzi, a strona gubi zalogowanie na telefonie w terenie. Co mogło być zrobione źle?', ['HTTPS', 'Sesja związana z adresem IP', 'HttpOnly', 'Zbyt krótka nazwa użytkownika'], 'IP zmienia się przy przełączaniu między Wi-Fi a siecią komórkową.'),
    77: Q('B', 'Kod zapisuje null jako „wylogowany”: setAttribute("user", null). Co się dzieje?', ['Wyjątek', 'Atrybut znika', 'Zapisuje się słowo null', 'Cała sesja zostaje zakończona'], 'Osoba jest wylogowana, ale reszta danych zostaje. Bezpieczniej invalidate().'),
    78: Q('A', 'Gdzie w Springu trafia zalogowana osoba?', ['Do SecurityContext, zwykle w sesji', 'Do HTML', 'Do ciasteczka z hasłem', 'Do pola static kontrolera'], 'Dlatego JSESSIONID wystarcza przy następnych żądaniach.'),
    79: Q('D', 'Co Spring Security robi z sesją po zalogowaniu?', ['Usuwa ją', 'Nic', 'Wydłuża do roku', 'Zmienia jej numer'], 'Domyślnie używa changeSessionId(), więc chroni przed podrzuceniem numeru.'),
    80: Q('D', 'API dla telefonu nie używa sesji. Co wysyła zamiast niej?', ['Hasło w adresie', 'Nic', 'Numer telefonu', 'Token w nagłówku Authorization'], 'Każda kopia serwera sprawdzi token sama. Trudniej za to odwołać go przed czasem.'),
    81: Q('B', 'Co jest zaletą sesji w porównaniu z tokenem JWT?', ['Działa bez serwera', 'Można ją natychmiast unieważnić', 'Jest dłuższa', 'Nie potrzebuje żadnego ciasteczka'], 'JWT działa do końca swojej ważności, chyba że prowadzisz listę odwołanych.'),
    82: Q('B', 'Gość dostaje „sesja wygasła” podczas pisania długiego wpisu. Jak pomóc?', ['Skasować wpis', 'Zachować tekst i poprosić o zalogowanie', 'Zwrócić 500', 'Wyłączyć wygasanie sesji dla wszystkich'], 'Tekst zachowaj na stronie lub w localStorage, a zapis ponów po zalogowaniu.'),
    83: Q('B', 'Jaki czas bezczynności pasuje do panelu banku?', ['Tydzień', 'Kilka minut', 'Doba', 'Bez limitu, bo klient ma hasło'], 'Sklep może pozwolić na dłużej, a płatność i tak zabezpieczyć hasłem.'),
    84: Q('C', 'setMaxInactiveInterval(-1). Co oznacza?', ['Natychmiastowe zakończenie', 'Domyślne 30 minut', 'Sesja nie wygasa', 'Wyjątek przy starcie serwera'], 'Każdy gość zajmie wtedy pamięć do restartu. Prawie nigdy tego nie chcesz.'),
    85: Q('D', 'W kodzie: synchronized (this) w serwlecie, by chronić koszyk. Co jest wadą?', ['Nie skompiluje się', 'Nie chroni wcale', 'Usuwa sesję', 'Wszyscy klienci czekają w jednej kolejce'], 'Blokuj na obiekcie jednej osoby, np. na jej koszyku.'),
    86: Q('C', 'Co jest najlepszym obiektem do blokady przy koszyku?', ['Klasa serwletu', 'Tekst "blokada"', 'Sam koszyk jednej osoby', 'System.out, bo jest zawsze dostępny'], 'Metody synchronized w klasie Cart załatwiają to same. Teksty bywają wspólne dla całego programu.'),
    87: Q('C', 'Klient ma w sesji 200 KB danych i Redis jako magazyn. Co spowolni stronę?', ['HTML', 'CSS', 'Przesyłanie całej sesji przy żądaniach', 'Zmiana numeru sesji przy logowaniu'], 'Każde żądanie czyta sesję z sieci. Mała sesja to szybka strona.'),
    88: Q('C', 'Aplikacje /sklep i /blog na jednym Tomcacie. Czy dzielą sesję?', ['Tak', 'Tak, gdy mają ten sam kolor', 'Nie, każda ma własne', 'Tylko dla zalogowanych administratorów'], 'Ciasteczka mają różne ścieżki: Path=/sklep i Path=/blog.'),
    89: Q('A', 'Co zobaczysz w Set-Cookie nowej sesji w Tomcacie 10.1?', ['JSESSIONID, Path i HttpOnly', 'Hasło', 'Nazwę użytkownika', 'Pełną listę atrybutów zapisanych w sesji'], 'SameSite ustawisz osobno. Secure dojdzie przy połączeniu HTTPS.'),
    90: Q('D', 'Po zalogowaniu wysyłasz numer sesji do serwisu statystyk. Co jest źle?', ['Jest za długi', 'Statystyki go nie policzą', 'Numer jest wspólny dla wszystkich', 'Dajesz obcym klucz do kont klientów'], 'Użyj osobnego, losowego identyfikatora bez żadnych uprawnień.'),
    91: Q('D', 'Rekrutacja: „jak działa HttpSession?”', ['Dane są w ciasteczku', 'Przeglądarka trzyma obiekt Javy', 'Baza wysyła dane klientowi', 'Klient ma numer, a serwer przechowuje pod nim dane'], 'Dodaj, że numer wędruje w JSESSIONID i że sesja wygasa po bezczynności.'),
    92: Q('A', 'Rekrutacja: „co zrobisz z sesją po zalogowaniu?”', ['Zmienię numer, żeby zapobiec podrzuceniu', 'Skasuję ciasteczko', 'Wydłużę ją do roku', 'Zapiszę w niej hasło na później'], 'Metoda: request.changeSessionId(). Koszyk gościa zostaje.'),
    93: Q('B', 'Rekrutacja: „czy HttpSession jest bezpieczna dla wątków?”', ['Tak, w całości', 'Mapa atrybutów tak, ale nie Twoje obiekty w środku', 'Nie używa wątków', 'Tak, gdy klient ma jedną kartę'], 'Odczyt, zmiana i zapis to trzy kroki. Połącz je blokadą albo typem atomowym.'),
    94: Q('A', 'Rekrutacja: „sesja przy wielu serwerach?”', ['Wspólny magazyn albo przypięcie klienta do serwera', 'Nie da się', 'Kopiowanie ciasteczek', 'Zawsze osobne logowanie do każdego serwera'], 'Przypięcie jest prostsze, ale awaria jednego serwera wyloguje jego klientów.'),
    95: Q('C', 'Rekrutacja: „sesja, request i context?”', ['To samo', 'Request żyje najdłużej', 'Jedno żądanie, jedna osoba, cała aplikacja', 'Context jest osobny dla każdej przeglądarki'], 'Wybieraj najwęższy zakres, który wystarcza.'),
    96: Q('B', 'Które zdanie jest fałszywe?', ['Sesja wygasa po bezczynności', 'Klient widzi atrybuty sesji w ciasteczku', 'getSession(false) może dać null', 'invalidate() usuwa atrybuty'], 'W ciasteczku jest tylko numer. Atrybuty nie opuszczają serwera.'),
    97: Q('C', 'Zgłoszenie: „po godzinie serwerowi brakuje pamięci”. Co sprawdzisz w sesjach?', ['Kolor ciasteczka', 'Nazwę hosta', 'Liczbę sesji i co w nich leży', 'Wersję przeglądarki u klientów'], 'Częsty powód: getSession() dla robotów albo duże listy wyników.'),
    98: Q('A', 'Zapisz bezpieczne logowanie po kolei.', ['Hasło, nowy numer, zapis osoby', 'Zapis osoby, hasło, nowy numer', 'Nowy numer, zapis osoby, hasło', 'Zapis osoby, nowy numer, bez hasła'], 'Dopóki hasło nie pasuje, sesja nie może nic wiedzieć o osobie.'),
    99: Q('A', 'Jak rozpoznać w teście, że wylogowanie naprawdę działa?', ['Stary numer sesji już nie wpuszcza na konto', 'Strona pokazała „do widzenia”', 'Kod był 200', 'Ciasteczko w przeglądarce zmieniło kolor'], 'Wyślij żądanie ze skopiowanym starym numerem i oczekuj odmowy.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Sesja to ciasteczko z danymi', 'Każdy gość potrzebuje sesji', 'Numer u klienta, dane na serwerze, nowy numer po zalogowaniu', 'Sesja sama pilnuje wątków i pamięci'], 'Dołóż dwie rzeczy: mało danych i invalidate() przy wylogowaniu.'),
  },
  grafiki: [
    { plik: 'q-podrzucenie', pytania: [27, 28, 92, 98], svg: ['osCzasu', { title: 'Podrzucony numer sesji',
      alt: 'Napastnik bierze numer A i podrzuca go ofierze. Ofiara loguje się. Bez zmiany numeru napastnik wchodzi z A. Po zmianie numeru na B dostaje odmowę.',
      actors: ['napastnik', 'ofiara', 'serwer'], steps: [{ who: 0, text: 'ma numer A', tone: 'no' }, { who: 1, text: 'dostaje A', tone: 'vio' }, { who: 1, text: 'hasło', tone: 'net' }, { who: 2, text: 'A na B', tone: 'ok' }, { who: 0, text: 'próbuje A', tone: 'no' }, { who: 2, text: 'odmowa', tone: 'ok' }], note: 'Bez kroku 4 napastnik byłby zalogowany razem z ofiarą.' }] },
    { plik: 'q-false', pytania: [4, 10, 13, 21], svg: ['warstwy', { title: 'Robot bez ciasteczka pyta o stronę',
      alt: 'getSession tworzy sesję na 30 minut. getSession false daje null i nie zajmuje pamięci. Użycie null bez sprawdzenia daje 500.',
      rows: [{ name: 'getSession()', desc: 'nowa sesja na 30 minut', tag: 'pamięć', tone: 'vio' }, { name: 'getSession(false)', desc: 'nic nie tworzy', tag: 'null', tone: 'ok' }, { name: 'null.getAttribute()', desc: 'zapomniane sprawdzenie', tag: '500', tone: 'no' }], note: '200 wejść robota: 200 sesji albo zero.' }] },
    { plik: 'q-lista', pytania: [37, 61, 75], svg: ['warstwy', { title: 'Osobne sesje, wspólna lista',
      alt: 'Źle: sesja Ali i sesja Olka wskazują tę samą listę static, więc Olek widzi kalosze. Dobrze: każda sesja ma własną listę.',
      rows: [{ name: 'sesja Ali', desc: 'koszyk wskazuje SHARED', tag: '[kalosze]', tone: 'net' }, { name: 'sesja Olka', desc: 'koszyk też wskazuje SHARED', tag: '[kalosze]', tone: 'no' }, { name: 'po naprawie: Ala', desc: 'new ArrayList<>()', tag: '[kalosze]', tone: 'net' }, { name: 'po naprawie: Olek', desc: 'druga new ArrayList<>()', tag: '[]', tone: 'ok' }], note: 'W sesji leży wskazanie na obiekt, a nie jego kopia.' }] },
    { plik: 'q-czas', pytania: [30, 31, 32, 33], svg: ['osCzasu', { title: 'Kiedy mija 30 minut?',
      alt: 'Aktywna osoba: 10:00 logowanie, 10:20 klik, 10:45 klik, sesja działa. Ktoś, kto zamknął kartę o 10:00, traci sesję o 10:30.',
      actors: ['klika dalej', 'zamknięta karta'], steps: [{ who: 0, text: '10:00', tone: 'net' }, { who: 1, text: '10:00', tone: 'net' }, { who: 0, text: '10:20 klik', tone: 'ok' }, { who: 1, text: '10:30 kres', tone: 'no' }, { who: 0, text: '10:45 klik', tone: 'ok' }], note: 'Zegar rusza od nowa przy każdym żądaniu.' }] },
    { plik: 'q-zakres', pytania: [41, 42, 95], svg: ['warstwy', { title: 'Gdzie włożyć dane?',
      alt: 'request: jedno żądanie, np. lista błędów. session: jedna osoba, np. koszyk. context: cała aplikacja, np. lista krajów. baza: na zawsze, np. zamówienia.',
      rows: [{ name: 'request', desc: 'błędy formularza, wynik wyszukiwania', tag: 'jedno żądanie', tone: 'net' }, { name: 'session', desc: 'zalogowana osoba, koszyk gościa', tag: 'jedna osoba', tone: 'ok' }, { name: 'ServletContext', desc: 'lista krajów, ustawienia', tag: 'wszyscy', tone: 'vio' }, { name: 'baza danych', desc: 'zamówienia, adresy', tag: 'na stałe', tone: 'host' }], note: 'Wybierz najkrócej żyjące miejsce, które wystarcza.' }] },
  ],
};
