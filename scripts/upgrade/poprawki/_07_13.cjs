// 07/13 ServletContext: wspolne obiekty, wyscigi, pamiec podreczna, zasoby, start i zamkniecie
const { BROWSER, imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, AI, wciecie } = require('./_07_wspolne.cjs');
const CTX = 'jakarta.servlet.ServletContext', SET = 'util.Set', CHM = 'util.concurrent.ConcurrentHashMap', TM = 'util.TreeMap', COL = 'util.Collections', AL2 = 'util.concurrent.atomic.AtomicLong';
const EX = ['util.concurrent.ExecutorService', 'util.concurrent.Executors'], SCS = 'nio.charset.StandardCharsets', HS = 'jakarta.servlet.http.HttpSession', CM = 'net.CookieManager';
const UTF = 'response.setContentType("text/plain;charset=UTF-8");\n';
const M = (n, b) => `@Override\n${n} {\n${wciecie(b, 4)}\n}`;
const get = (n, b, pola, r) => KL(n, (pola ? pola + '\n\n' : '') + metoda('doGet', b, r));
const post = (n, b, r) => KL(n, metoda('doPost', b, r));
const init = (b) => M('public void init()', b);
// wartosci wkladane do kontekstu przed pierwszym zadaniem
const START = (b) => `server.context.addServletContainerInitializer((classes, context) -> {\n${wciecie(b, 4)}\n}, Set.of()); // działa raz, przy starcie`;
const FOLDER = `// aplikacja z prawdziwym katalogiem plików
static Path webFolder(Map<String, String> files) throws IOException {
    Path folder = Files.createTempDirectory("web").toRealPath();
    for (Map.Entry<String, String> file : files.entrySet()) {
        Path path = folder.resolve(file.getKey());
        Files.createDirectories(path.getParent());
        Files.writeString(path, file.getValue());
    }
    return folder;
}

static void delete(Path folder) throws IOException {
    try (Stream<Path> files = Files.walk(folder)) {
        files.sorted(Comparator.reverseOrder()).forEach(file -> file.toFile().delete());
    }
}

`;
const DWA = (a, b) => G(a) + '\n\n' + GK(metoda('doGet', b), '/b').replace('PageServlet', 'StatsServlet');
const MAPA = { '/a': 'PageServlet', '/b': 'StatsServlet' };
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Na stronie sklepu widać „dziś obejrzano 1240 par butów”. Tę liczbę zwiększa każdy klient, a czyta ją strona główna. Gdzie ją trzymać, żeby widziały ją wszystkie serwlety? W `ServletContext`. Nauczysz się też, czemu przy tysiącu klientów naraz taki licznik potrafi się pomylić.' },
    { naglowek: 'Czym jest ServletContext', nowyNaglowek: 'Jeden obiekt na aplikację', tekst: '`ServletContext` to wspólne miejsce całej aplikacji. Powstaje przy starcie i znika przy zatrzymaniu. Ma stałe parametry (teksty z ustawień) i zmienne atrybuty (dowolne obiekty). Daje też dostęp do plików aplikacji. Druga aplikacja na tym samym Tomcacie ma własny.' },
    { naglowek: 'ServletContext jako tablica ogłoszeń w biurze firmy', nowyNaglowek: 'Tablica w kuchni', tekst: 'W biurze wisi tablica. Każdy ją czyta i każdy może coś dopisać. Gdy dwie osoby naraz ścierają „5” i piszą „6”, zamiast 7 zostaje 6. Prywatnych notatek nikt tam nie wiesza. Po remoncie kuchni tablica jest pusta, więc ważne rzeczy trzyma się w segregatorze.' },
    { naglowek: 'Trzy poziomy zasięgu danych w Servlet API', nowyNaglowek: 'Trzy zasięgi', tekst: 'Wybierz najmniejszy, który wystarcza:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Kto widzi dane i jak długo?',
      alt: 'Request: jedno żądanie, znika po odpowiedzi. Session: jedna osoba, do wylogowania. ServletContext: wszyscy klienci i serwlety, do zatrzymania aplikacji.',
      rows: [{ name: 'request', desc: 'błędy tego formularza', tag: 'jedno żądanie', tone: 'net' }, { name: 'session', desc: 'koszyk Ali', tag: 'jedna osoba', tone: 'ok' }, { name: 'ServletContext', desc: 'cennik, licznik odwiedzin', tag: 'wszyscy', tone: 'vio' }], note: 'Koszyk Ali w ServletContext zobaczyłby każdy klient.' }] } },
    { naglowek: 'Parametr init kontekstu', nowyNaglowek: 'Praktyka: parametr i atrybut', tekst: 'Mogą mieć tę samą nazwę, a i tak są osobne:', kod: `// ustawienia, przed startem; w web.xml: <context-param>
context.addParameter("siec", "Buty Ali");

// w dowolnym serwlecie
ServletContext app = getServletContext();
String name = app.getInitParameter("siec");          // zawsze tekst, tylko do odczytu

app.setAttribute("cennik", Map.of("kalosze", 200));  // dowolny obiekt
Object prices = app.getAttribute("cennik");          // null, gdy nikt nie ustawił` },
    { naglowek: 'Dwa różne serwlety, jeden wspólny licznik', nowyNaglowek: 'Praktyka: licznik dla wszystkich', tekst: 'Wspólny obiekt wkładasz raz, przy starcie. Potem serwlety tylko go używają:', kod: `context.addServletContainerInitializer((classes, app) ->
        app.setAttribute("odwiedziny", new AtomicLong()), Set.of());

class ProductServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        AtomicLong visits = (AtomicLong) getServletContext().getAttribute("odwiedziny");
        visits.incrementAndGet();                    // odczyt i zapis w jednym kroku
    }
}

class HomeServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(getServletContext().getAttribute("odwiedziny"));
    }
}` },
    { naglowek: 'Jak bezpiecznie zaimplementować współdzielony licznik', nowyNaglowek: 'Zgubione kliknięcie', tekst: '`getAttribute()` i `setAttribute()` są bezpieczne każde z osobna, ale nie razem:', grafika: { plik: 'narzedzie', svg: ['osCzasu', { title: 'Licznik ma 5, przychodzą dwa żądania',
      alt: 'Wątek A czyta 5. Wątek B czyta 5. A zapisuje 6. B zapisuje 6. Powinno być 7, jedno żądanie zginęło.',
      actors: ['wątek A', 'wątek B'], steps: [{ who: 0, text: 'czyta 5', tone: 'net' }, { who: 1, text: 'czyta 5', tone: 'net' }, { who: 0, text: 'pisze 6', tone: 'ok' }, { who: 1, text: 'pisze 6', tone: 'no' }], note: 'AtomicLong robi odczyt i zapis jednym ruchem, więc wyjdzie 7.' }] } },
    { naglowek: 'Dwa różne zastosowania ServletContext', nowyNaglowek: 'Praktyka: pliki aplikacji', tekst: 'Kontekst otworzy plik z aplikacji, także z `WEB-INF`, do którego klient nie ma dostępu:', kod: `try (InputStream in = getServletContext().getResourceAsStream("/WEB-INF/cennik.txt")) {
    if (in == null) throw new IOException("nie ma cennika");     // brak pliku to null
    String text = new String(in.readAllBytes(), StandardCharsets.UTF_8);
}

String type = getServletContext().getMimeType("faktura.pdf");    // application/pdf albo null
String path = getServletContext().getRealPath("/cennik.txt");    // null, gdy aplikacja nie jest katalogiem` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring wkłada tu swój `ApplicationContext`, z którego korzystają serwlety i filtry.\n- Cennik, lista krajów, kursy walut trzymane w pamięci.\n- Pula połączeń z bazą, jedna na aplikację.\n- W Spring Boot tę rolę pełnią zwykle beany, a nie atrybuty.' },
    { naglowek: 'Pułapka: brak synchronizacji przy współbieżnym dostępie', nowyNaglowek: 'Pułapki', tekst: '- Odczyt i zapis osobno gubią zmiany.\n- `HashMap` i `SimpleDateFormat` psują się przy wielu wątkach.\n- Lista, do której tylko dodajesz, w końcu zapełni pamięć.\n- Dane jednej osoby zobaczą wszyscy.\n- Restart kasuje atrybuty.\n- Dwa serwery mają dwa konteksty, więc i dwa różne liczniki.\n- `getRealPath()` bywa `null`.' },
    { naglowek: 'Odczyt-modyfikacja-zapis bez synchronizacji', nowyNaglowek: 'Źle: tablica bez zasad', tekst: 'Każda linia działa na Twoim komputerze i psuje się przy ruchu:', kod: `Integer old = (Integer) app.getAttribute("licznik");
app.setAttribute("licznik", old == null ? 1 : old + 1);          // dwa wątki, jedna zmiana

app.setAttribute("user", request.getParameter("login"));         // ostatnia osoba dla wszystkich!

Map<String, Integer> views = (HashMap<String, Integer>) app.getAttribute("widoki");
views.put(product, views.getOrDefault(product, 0) + 1);          // HashMap i wiele wątków

((List<String>) app.getAttribute("historia")).add(request.getRequestURI());   // rośnie bez końca` },
    { naglowek: 'Naprawa: synchronized wokół sekwencji odczyt-modyfikacja-zapis', nowyNaglowek: 'Dobrze: obiekt, który sam pilnuje zasad', tekst: 'Schowaj dane w klasie, która zna jedną bezpieczną operację:', kod: `class Stock {
    private final Map<String, Integer> pieces = new ConcurrentHashMap<>(Map.of("kalosze", 3));

    boolean buy(String product) {
        boolean[] bought = {false};
        pieces.computeIfPresent(product, (name, count) -> {      // jeden produkt, jeden wątek naraz
            if (count == 0) return 0;
            bought[0] = true;
            return count - 1;
        });
        return bought[0];
    }
}

app.setAttribute("magazyn", new Stock());                        // raz, przy starcie

Stock stock = (Stock) getServletContext().getAttribute("magazyn");
response.setStatus(stock.buy("kalosze") ? 200 : 409);` },
    { naglowek: 'Katalog metod: ServletContext', nowyNaglowek: 'Ściąga', tekst: 'Najczęstsze metody:', kod: `getServletContext()                   // w serwlecie; także request.getServletContext()

setAttribute("cennik", prices)        // null jako wartość usuwa
getAttribute("cennik")                // Object albo null
removeAttribute("cennik")
getAttributeNames()                   // są tu także wpisy Tomcata

getInitParameter("siec")              // ustawienie aplikacji
getContextPath()                      // /sklep albo ""
getResourceAsStream("/WEB-INF/a.txt") // null, gdy brak
getResourcePaths("/img/")             // zbiór ścieżek
getRealPath("/a.txt")                 // może być null
getMimeType("a.png")                  // może być null
getAttribute(ServletContext.TEMPDIR)  // katalog tymczasowy aplikacji
log("tekst")                          // dziennik serwera

<!-- web.xml, obok elementów servlet -->
<context-param>
  <param-name>siec</param-name>
  <param-value>Buty Ali</param-value>
</context-param>` },
    { naglowek: 'Kiedy ServletContext, a kiedy alternatywy', nowyNaglowek: 'Co wybrać?', tekst: '- Stałe ustawienie: parametr kontekstu.\n- Obiekt wspólny dla aplikacji: atrybut, ustawiony przy starcie.\n- Dane jednej osoby: sesja.\n- Stan magazynu i zamówienia: baza danych.\n- Licznik dla kilku serwerów: baza albo Redis.\n- W Springu: bean zamiast atrybutu.' },
    { naglowek: 'Podsumowanie', tekst: '`ServletContext` jest jeden dla aplikacji i widzą go wszyscy. Wkładaj do niego obiekty przy starcie, bezpieczne dla wątków i o ograniczonym rozmiarze. Restart je kasuje, więc prawdziwe dane trzymaj w bazie.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Policz wizyty dwoma licznikami: własny w sesji i wspólny w ServletContext. Wejdź jako Ala, Olek i znowu Ala.', hint: 'Wspólny: AtomicLong włożony przy starcie. Własny: Integer w sesji.', solution: imp(...S_IMP, SET, AL2, CM, HS) + SERWER + BROWSER + get('VisitServlet', `HttpSession session = request.getSession();
int own = session.getAttribute("moje") instanceof Integer old ? old + 1 : 1;
session.setAttribute("moje", own);
long all = ((AtomicLong) getServletContext().getAttribute("wszystkie")).incrementAndGet();
response.getWriter().print("moje " + own + ", wszystkie " + all);`) + main(`try (Server server = new Server().add("/", new VisitServlet())) {
    ${wciecie(START('context.setAttribute("wszystkie", new AtomicLong());'), 4).trimStart()}
    server.start();
    Browser ala = new Browser(server), olek = new Browser(server);
    System.out.println("Ala: " + ala.get("/")); // moje 1, wszystkie 1
    System.out.println("Olek: " + olek.get("/")); // moje 1, wszystkie 2
    System.out.println("Ala: " + ala.get("/")); // moje 2, wszystkie 3
}`) },
    2: { prompt: 'Wyślij 300 żądań z 20 wątków. Porównaj licznik Integer przez getAttribute() i setAttribute() z licznikiem AtomicInteger.', hint: 'Thread.yield() między odczytem a zapisem zwiększa szansę na zderzenie. Wynik pierwszego licznika za każdym razem jest inny.', solution: imp(...S_IMP, SET, AI, ...EX) + SERWER + get('CountServlet', `int current = (Integer) getServletContext().getAttribute("zle");
Thread.yield(); // tu inny wątek czyta tę samą liczbę
getServletContext().setAttribute("zle", current + 1);
((AtomicInteger) getServletContext().getAttribute("dobrze")).incrementAndGet();`, '', '') + get('ResultServlet', 'response.getWriter().print(getServletContext().getAttribute("zle") + " " + getServletContext().getAttribute("dobrze"));') + main(`try (Server server = new Server().add("/klik", new CountServlet()).add("/wynik", new ResultServlet())) {
    ${wciecie(START('context.setAttribute("zle", 0);\ncontext.setAttribute("dobrze", new AtomicInteger());'), 4).trimStart()}
    server.start();
    try (ExecutorService clients = Executors.newFixedThreadPool(20)) {
        for (int i = 0; i < 300; i++) clients.submit(() -> server.get("/klik"));
    }
    String[] result = server.get("/wynik").split(" ");
    System.out.println("AtomicInteger: " + result[1]); // 300
    System.out.println("odczyt i zapis osobno, najwyżej 300: " + (Integer.parseInt(result[0]) <= 300)); // true, zwykle mniej
}`) },
    3: { prompt: 'Pokaż, że parametr i atrybut o tej samej nazwie są osobne. Sprawdź też podwójne addParameter() i zmianę parametru po starcie.', hint: 'Powtórzone addParameter() w Tomcacie rzuca IllegalArgumentException, a setInitParameter() po starcie IllegalStateException.', solution: imp(...S_IMP, CTX) + SERWER + get('ShopServlet', `ServletContext app = getServletContext();
app.setAttribute("siec", 42);
response.getWriter().print(app.getInitParameter("siec") + ", " + app.getAttribute("siec"));
try {
    app.setInitParameter("nowy", "1");
} catch (IllegalStateException e) {
    System.out.println("po starcie parametrów już nie dodasz");
}`) + main(`try (Server server = new Server().add("/", new ShopServlet())) {
    server.context.addParameter("siec", "Buty Ali");
    try {
        server.context.addParameter("siec", "Inna");
    } catch (IllegalArgumentException e) {
        System.out.println("ta nazwa już jest");
    }
    server.start();
    System.out.println(server.get("/")); // Buty Ali, 42
}`) },
    4: { prompt: 'Napisz App.get(context, nazwa, typ), które przy braku atrybutu mówi, czego brakuje i co jest ustawione. Sprawdź brak i zły typ.', hint: 'Wpisy Tomcata zaczynają się od org.apache i jakarta. Pomiń je w komunikacie.', solution: imp(...S_IMP, CTX, SET, COL, 'util.TreeSet', LI) + SERWER + `static class App {
    static <T> T get(ServletContext context, String name, Class<T> type) {
        Object value = context.getAttribute(name);
        if (value == null) throw new IllegalStateException("brak atrybutu " + name + ", są: " + names(context));
        if (!type.isInstance(value)) throw new IllegalStateException(name + " to " + value.getClass().getSimpleName() + ", a nie " + type.getSimpleName());
        return type.cast(value);
    }

    private static Set<String> names(ServletContext context) {
        Set<String> names = new TreeSet<>(Collections.list(context.getAttributeNames()));
        names.removeIf(name -> name.startsWith("org.apache") || name.startsWith("jakarta"));
        return names;
    }
}

` + get('PriceServlet', `System.out.println(App.get(getServletContext(), "waluta", String.class));
for (Runnable attempt : List.<Runnable>of(
        () -> App.get(getServletContext(), "cennki", String.class),
        () -> App.get(getServletContext(), "waluta", Integer.class))) {
    try {
        attempt.run();
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage());
    }
}`, '', '') + main(`try (Server server = new Server().add("/", new PriceServlet())) {
    ${wciecie(START('context.setAttribute("waluta", "PLN");\ncontext.setAttribute("cennik", "kalosze=200");'), 4).trimStart()}
    server.start();
    server.get("/");
}
// PLN; brak atrybutu cennki, są: [cennik, waluta]; waluta to String, a nie Integer`) },
    5: { prompt: 'Ostatnie 3 pary kaloszy, 20 klientów naraz. Sprzedaj dokładnie 3, pozostałym daj 409. Stan nie może spaść poniżej zera.', hint: 'Klasa Stock w atrybucie. Sprawdzenie i odjęcie w jednym computeIfPresent().', solution: imp(...S_IMP, SET, MAP, CHM, AI, ...EX) + SERWER + `static class Stock {
    private final Map<String, Integer> pieces = new ConcurrentHashMap<>(Map.of("kalosze", 3));

    boolean buy(String product) {
        boolean[] bought = {false};
        pieces.computeIfPresent(product, (name, count) -> {
            if (count == 0) return 0;
            bought[0] = true;
            return count - 1;
        });
        return bought[0];
    }

    int left(String product) {
        return pieces.getOrDefault(product, 0);
    }
}

` + post('BuyServlet', `Stock stock = (Stock) getServletContext().getAttribute("magazyn");
response.setStatus(stock.buy("kalosze") ? HttpServletResponse.SC_OK : HttpServletResponse.SC_CONFLICT);`, '') + main(`Stock stock = new Stock();
AtomicInteger sold = new AtomicInteger(), refused = new AtomicInteger();
try (Server server = new Server().add("/kup", new BuyServlet())) {
    ${wciecie(START('context.setAttribute("magazyn", stock);'), 4).trimStart()}
    server.start();
    try (ExecutorService clients = Executors.newFixedThreadPool(20)) {
        for (int i = 0; i < 20; i++) clients.submit(() -> (server.send("POST", "/kup").statusCode() == 200 ? sold : refused).incrementAndGet());
    }
}
System.out.println("sprzedane " + sold + ", odmowy " + refused + ", zostało " + stock.left("kalosze")); // 3, 17, 0
// Przy dwóch serwerach każdy miałby własne 3 pary. Prawdziwy magazyn musi być w bazie.`) },
    6: { prompt: 'Kursy walut pobiera się wolno. Trzymaj je w kontekście 10 minut. 50 żądań naraz ma wywołać tylko jedno pobranie, a po upływie czasu drugie.', hint: 'Klasa Rates z synchronized get(). Zegar podaj z zewnątrz jako AtomicLong w minutach.', solution: imp(...S_IMP, SET, AI, AL2, ...EX) + SERWER + `static class Rates {
    final AtomicInteger downloads = new AtomicInteger();
    final AtomicLong minutes = new AtomicLong(); // w aplikacji: Clock
    private String rates;
    private long loadedAt;

    synchronized String get() { // reszta klientów czeka na jedno pobranie
        if (rates == null || minutes.get() - loadedAt >= 10) {
            rates = download();
            loadedAt = minutes.get();
        }
        return rates;
    }

    private String download() {
        try {
            Thread.sleep(100); // wolny serwis banku
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return "EUR 4.30, wersja " + downloads.incrementAndGet();
    }
}

` + get('RatesServlet', 'response.getWriter().print(((Rates) getServletContext().getAttribute("kursy")).get());') + main(`Rates rates = new Rates();
try (Server server = new Server().add("/kursy", new RatesServlet())) {
    ${wciecie(START('context.setAttribute("kursy", rates);'), 4).trimStart()}
    server.start();
    try (ExecutorService clients = Executors.newFixedThreadPool(10)) {
        for (int i = 0; i < 50; i++) clients.submit(() -> server.get("/kursy"));
    }
    System.out.println("50 żądań, pobrań: " + rates.downloads); // 1
    rates.minutes.set(9);
    System.out.println("minuta 9: " + server.get("/kursy")); // wersja 1
    rates.minutes.set(10);
    System.out.println("minuta 10: " + server.get("/kursy")); // wersja 2
}`) },
    7: { prompt: 'Przeczytaj cennik z /WEB-INF/cennik.txt. Pokaż, że klient dostaje 404, gdy sam spróbuje go pobrać, a brakujący plik daje null.', hint: 'server.context.setDocBase(folder). Do obsługi zwykłych plików dodaj DefaultServlet z Tomcata.', solution: imp(...S_IMP, MAP, SCS, 'io.InputStream', 'org.apache.catalina.servlets.DefaultServlet') + SERWER + FOLDER + get('PriceServlet', `for (String name : new String[]{"/WEB-INF/cennik.txt", "/WEB-INF/brak.txt"}) {
    try (InputStream in = getServletContext().getResourceAsStream(name)) { // null w try jest dozwolony
        response.getWriter().print(in == null ? "brak pliku" : new String(in.readAllBytes(), StandardCharsets.UTF_8) + "; ");
    }
}`) + main(`Path folder = webFolder(Map.of("WEB-INF/cennik.txt", "kalosze=200", "regulamin.txt", "prosty"));
try (Server server = new Server()) {
    server.context.setDocBase(folder.toString());
    server.add("/ceny", new PriceServlet()).add("/", new DefaultServlet()).start();
    System.out.println("serwlet: " + server.get("/ceny")); // kalosze=200; brak pliku
    System.out.println("klient, regulamin: " + server.send("GET", "/regulamin.txt").statusCode()); // 200
    System.out.println("klient, cennik: " + server.send("GET", "/WEB-INF/cennik.txt").statusCode()); // 404
} finally {
    delete(folder);
}`) },
    8: { prompt: 'Zbuduj galerię: lista zdjęć z katalogu /img/ przez getResourcePaths(). Pomiń podkatalogi i pliki inne niż png i jpg. Posortuj.', hint: 'Podkatalog kończy się ukośnikiem. Brak katalogu daje null, a kolejność jest dowolna.', solution: imp(...S_IMP, MAP, SET) + SERWER + FOLDER + get('GalleryServlet', `StringBuilder images = new StringBuilder();
Set<String> paths = getServletContext().getResourcePaths("/img/");
if (paths == null) {
    response.getWriter().print("brak zdjec");
    return;
}
paths.stream().filter(path -> path.matches(".*\\\\.(png|jpg)")).sorted()
        .forEach(path -> images.append("<img src=\\"").append(request.getContextPath()).append(path).append("\\">\\n"));
response.getWriter().print(images);`) + main(`Path folder = webFolder(Map.of("img/kalosze.png", "x", "img/buty.jpg", "x", "img/notatki.txt", "x", "img/stare/a.png", "x"));
try (Server server = new Server()) {
    server.context.setDocBase(folder.toString());
    server.add("/galeria", new GalleryServlet()).start();
    System.out.print(server.get("/galeria"));
} finally {
    delete(folder);
}
// <img src="/img/buty.jpg"> i <img src="/img/kalosze.png">
try (Server server = new Server().add("/galeria", new GalleryServlet()).start()) {
    System.out.println(server.get("/galeria")); // brak zdjec
}`) },
    9: { prompt: 'Sprawdź getRealPath() w aplikacji z katalogiem i bez. Zapisz raport do katalogu tymczasowego aplikacji zamiast obok stron.', hint: 'getAttribute(ServletContext.TEMPDIR) daje File. getRealPath() nie sprawdza też, czy plik istnieje.', solution: imp(...S_IMP, CTX, MAP, 'io.File') + SERWER + FOLDER + get('PathServlet', `ServletContext app = getServletContext();
String real = app.getRealPath("/nie-ma-mnie.txt");
System.out.println("getRealPath: " + (real == null ? "null" : "ścieżka, a plik istnieje: " + new File(real).exists()));
Path report = ((File) app.getAttribute(ServletContext.TEMPDIR)).toPath().resolve("raport.txt");
Files.writeString(report, "sprzedaż 7");
System.out.println("raport zapisany: " + Files.readString(report));`) + main(`Path folder = webFolder(Map.of("a.txt", "x"));
try (Server server = new Server()) {
    server.context.setDocBase(folder.toString());
    server.add("/", new PathServlet()).start();
    server.get("/"); // ścieżka, a plik istnieje: false
} finally {
    delete(folder);
}
try (Server server = new Server().add("/", new PathServlet()).start()) {
    server.get("/"); // null: aplikacja bez katalogu, np. nierozpakowany plik WAR
}
// Katalog tymczasowy może zniknąć przy restarcie, więc ważne pliki zapisuj gdzie indziej.`) },
    10: { prompt: 'Wyślij plik do pobrania z typem z getMimeType(). Dla nieznanego rozszerzenia użyj application/octet-stream. Sprawdź pdf, png i dane.qqq.', hint: 'W embedded Tomcat typy włącza Tomcat.addDefaultMimeTypeMappings(context).', solution: imp(...S_IMP) + SERWER + get('DownloadServlet', `String name = request.getParameter("plik");
if (name == null || !name.matches("[a-z0-9]{1,30}\\\\.[a-z]{2,4}")) { // bez ukośników i kropek w środku
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
String type = getServletContext().getMimeType(name);
response.setContentType(type == null ? "application/octet-stream" : type);
response.setHeader("X-Content-Type-Options", "nosniff");
response.setHeader("Content-Disposition", "attachment; filename=\\"" + name + "\\"");
response.getOutputStream().write(new byte[]{1, 2, 3});`) + main(`try (Server server = new Server().add("/pobierz", new DownloadServlet())) {
    Tomcat.addDefaultMimeTypeMappings(server.context);
    server.start();
    for (String name : new String[]{"faktura.pdf", "logo.png", "dane.qqq", "../haslo.txt"}) {
        HttpResponse<String> response = server.send("GET", "/pobierz?plik=" + name);
        System.out.println(name + ": " + response.statusCode() + (response.statusCode() == 200 ? " " + response.headers().firstValue("Content-Type").orElse("-") : ""));
    }
}
// application/pdf, image/png, application/octet-stream, a ../haslo.txt: 400`) },
    11: { prompt: 'Licz odsłony każdego produktu i pokaż 3 najpopularniejsze. Numer produktu od klienta sprawdź na liście, by nie zapełnił pamięci.', hint: 'ConcurrentHashMap<String, LongAdder> i computeIfAbsent(). Sortuj po liczbie, a przy remisie po nazwie.', solution: imp(...S_IMP, SET, MAP, CHM, 'util.concurrent.atomic.LongAdder', 'util.stream.Collectors') + SERWER + `static class Views {
    private static final Set<String> PRODUCTS = Set.of("kalosze", "trampki", "sandaly", "kapcie");
    private final Map<String, LongAdder> counts = new ConcurrentHashMap<>();

    boolean add(String product) {
        if (product == null || !PRODUCTS.contains(product)) return false; // inaczej klient dopisze milion nazw
        counts.computeIfAbsent(product, name -> new LongAdder()).increment();
        return true;
    }

    String top(int limit) {
        return counts.entrySet().stream()
                .sorted(Comparator.comparingLong((Map.Entry<String, LongAdder> entry) -> -entry.getValue().sum()).thenComparing(Map.Entry::getKey))
                .limit(limit).map(entry -> entry.getKey() + " " + entry.getValue().sum()).collect(Collectors.joining(", "));
    }
}

static Views views(HttpServlet servlet) {
    return (Views) servlet.getServletContext().getAttribute("odslony");
}

` + get('ProductServlet', 'if (!views(this).add(request.getParameter("nazwa"))) response.sendError(HttpServletResponse.SC_NOT_FOUND);') + get('TopServlet', 'response.getWriter().print(views(this).top(3));') + main(`try (Server server = new Server().add("/produkt", new ProductServlet()).add("/hity", new TopServlet())) {
    ${wciecie(START('context.setAttribute("odslony", new Views());'), 4).trimStart()}
    server.start();
    for (String name : "kalosze trampki kalosze kapcie sandaly sandaly kalosze".split(" ")) server.get("/produkt?nazwa=" + name);
    System.out.println("nieznany: " + server.send("GET", "/produkt?nazwa=smok").statusCode()); // 404
    System.out.println(server.get("/hity")); // kalosze 3, sandaly 2, kapcie 1
}`) },
    12: { prompt: 'Zmień cennik podczas pracy: administrator podmienia całą mapę naraz. Czytający widzi stary albo nowy, nigdy pół na pół.', hint: 'Zbuduj nową mapę obok, Map.copyOf() i jedno setAttribute(). Starej mapy nie zmieniaj.', solution: imp(...S_IMP, SET, MAP, 'util.HashMap') + SERWER + KL('PriceServlet', metoda('doGet', `@SuppressWarnings("unchecked")
Map<String, Integer> prices = (Map<String, Integer>) getServletContext().getAttribute("cennik"); // raz na żądanie
int sum = prices.get("kalosze") + prices.get("trampki");
response.getWriter().print(sum);`) + '\n\n' + metoda('doPost', `@SuppressWarnings("unchecked")
Map<String, Integer> old = (Map<String, Integer>) getServletContext().getAttribute("cennik");
Map<String, Integer> next = new HashMap<>(old);
next.replaceAll((name, price) -> price * 2);
getServletContext().setAttribute("cennik", Map.copyOf(next)); // jedna podmiana gotowej całości
try {
    old.put("kalosze", 1);
} catch (UnsupportedOperationException e) {
    System.out.println("starego cennika nikt nie zepsuje");
}`, '')) + main(`try (Server server = new Server().add("/cennik", new PriceServlet())) {
    ${wciecie(START('context.setAttribute("cennik", Map.of("kalosze", 200, "trampki", 120));'), 4).trimStart()}
    server.start();
    System.out.println(server.get("/cennik")); // 320
    server.send("POST", "/cennik");
    System.out.println(server.get("/cennik")); // 640
}
// Dwaj administratorzy naraz: jedna zmiana może zginąć. Wtedy użyj AtomicReference.updateAndGet().`) },
    13: { prompt: 'Uruchom na jednym Tomcacie aplikacje /sklep i /blog. Sprawdź, że mają osobne atrybuty, i zbuduj linki z getContextPath().', hint: 'server.tomcat.addContext("/blog", null) tworzy drugą aplikację. Domyślna z klasy Server ma ścieżkę pustą.', solution: imp(...S_IMP, CTX) + SERWER + get('PageServlet', `ServletContext app = getServletContext();
if (request.getParameter("ustaw") != null) app.setAttribute("tytul", request.getParameter("ustaw"));
response.getWriter().print("[" + app.getContextPath() + "] tytul " + app.getAttribute("tytul") + ", link " + app.getContextPath() + "/kontakt");`) + main(`try (Server server = new Server().add("/strona", new PageServlet())) {
    for (String path : new String[]{"/sklep", "/blog"}) {
        Context application = server.tomcat.addContext(path, null);
        Tomcat.addServlet(application, "strona", new PageServlet());
        application.addServletMappingDecoded("/strona", "strona");
    }
    server.start();
    System.out.println(server.get("/sklep/strona?ustaw=Buty")); // [/sklep] tytul Buty, link /sklep/kontakt
    System.out.println(server.get("/blog/strona")); // [/blog] tytul null, link /blog/kontakt
    System.out.println(server.get("/strona")); // [] tytul null, link /kontakt
}`) },
    14: { prompt: 'Licznik ma przetrwać restart: wczytaj go w init(), a zapisz w destroy(). Uruchom serwer dwa razy. Kiedy to zawiedzie?', hint: 'Zapisz do pliku obok i zamień przez Files.move() z ATOMIC_MOVE. Katalog podaj w konstruktorze.', solution: imp(...S_IMP, AL2, 'nio.file.StandardCopyOption', 'io.UncheckedIOException') + SERWER + get('CounterServlet', 'response.getWriter().print(visits.incrementAndGet());', `private final transient Path file;
private final AtomicLong visits = new AtomicLong();

CounterServlet(Path file) {
    this.file = file;
}

` + init(`try {
    if (Files.exists(file)) visits.set(Long.parseLong(Files.readString(file).strip()));
} catch (IOException e) {
    throw new UncheckedIOException(e);
}`) + '\n\n' + M('public void destroy()', `try {
    Path next = file.resolveSibling("licznik.nowy");
    Files.writeString(next, visits.toString());
    Files.move(next, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING); // nigdy pół pliku
} catch (IOException e) {
    log("nie zapisano licznika", e);
}`)) + main(`Path folder = Files.createTempDirectory("licznik"), file = folder.resolve("licznik.txt");
try {
    for (int start = 1; start <= 2; start++) {
        try (Server server = new Server().add("/", new CounterServlet(file)).start()) {
            System.out.println("start " + start + ": " + server.get("/") + " " + server.get("/")); // 1 2, potem 3 4
        }
    }
} finally {
    Files.deleteIfExists(file);
    Files.delete(folder);
}
// Po odcięciu prądu destroy() się nie wykona. Zapisuj też co minutę albo licz w bazie.`) },
    15: { prompt: 'Pamięć podręczna obrazków rośnie bez końca. Ogranicz ją do 3 wpisów i usuwaj najdawniej używany. Sprawdź kolejność.', hint: 'LinkedHashMap(16, 0.75f, true) i removeEldestEntry(). Całość schowaj w klasie z synchronized.', solution: imp(...S_IMP, SET, 'util.LinkedHashMap', MAP) + SERWER + `static class ImageCache {
    private final Map<String, String> images = new LinkedHashMap<>(16, 0.75f, true) { // true: kolejność użycia
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
            return size() > 3;
        }
    };

    synchronized String get(String name) { // nawet odczyt zmienia tu kolejność
        return images.computeIfAbsent(name, key -> "obraz " + key);
    }

    @Override
    public synchronized String toString() {
        return images.keySet().toString();
    }
}

` + get('ImageServlet', `ImageCache cache = (ImageCache) getServletContext().getAttribute("obrazy");
cache.get(request.getParameter("nazwa"));
response.getWriter().print(cache);`) + main(`try (Server server = new Server().add("/obraz", new ImageServlet())) {
    ${wciecie(START('context.setAttribute("obrazy", new ImageCache());'), 4).trimStart()}
    server.start();
    for (String name : new String[]{"a", "b", "c", "a", "d"}) System.out.println(name + " -> " + server.get("/obraz?nazwa=" + name));
}
// [a], [a, b], [a, b, c], [b, c, a], [c, a, d]: wypadło b, bo a było użyte później`) },
    16: { prompt: 'Średnia ocena wymaga dwóch liczb: sumy i liczby głosów. Trzymaj je w jednym rekordzie, podmienianym w całości. Oddaj 200 głosów z wielu wątków.', hint: 'AtomicReference<Rating> i updateAndGet(). Rekord jest niezmienny.', solution: imp(...S_IMP, SET, 'util.concurrent.atomic.AtomicReference', 'util.Locale', ...EX) + SERWER + `record Rating(int votes, int sum) {
    Rating add(int stars) {
        return new Rating(votes + 1, sum + stars);
    }

    double average() {
        return votes == 0 ? 0 : (double) sum / votes;
    }
}

` + KL('RatingServlet', `@SuppressWarnings("unchecked")
private AtomicReference<Rating> rating() {
    return (AtomicReference<Rating>) getServletContext().getAttribute("ocena");
}

` + metoda('doPost', `String stars = String.valueOf(request.getParameter("gwiazdki"));
if (!stars.matches("[1-5]")) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
rating().updateAndGet(old -> old.add(Integer.parseInt(stars)));`) + '\n\n' + metoda('doGet', `Rating now = rating().get(); // obie liczby z tej samej chwili
response.getWriter().print(String.format(Locale.ROOT, "%.1f z %d", now.average(), now.votes()));`)) + main(`try (Server server = new Server().add("/ocena", new RatingServlet())) {
    ${wciecie(START('context.setAttribute("ocena", new AtomicReference<>(new Rating(0, 0)));'), 4).trimStart()}
    server.start();
    try (ExecutorService clients = Executors.newFixedThreadPool(10)) {
        for (int i = 0; i < 200; i++) {
            int stars = i % 2 == 0 ? 5 : 4;
            clients.submit(() -> server.send("POST", "/ocena?gwiazdki=" + stars));
        }
    }
    System.out.println(server.get("/ocena")); // 4.5 z 200
    System.out.println(server.send("POST", "/ocena?gwiazdki=9").statusCode()); // 400
}`) },
    17: { prompt: 'SimpleDateFormat w kontekście psuje daty przy wielu wątkach. Zamień go na DateTimeFormatter i sprawdź 2000 dat z 8 wątków.', hint: 'Każdy wątek formatuje inną datę i porównuje z oczekiwanym tekstem.', solution: imp('time.LocalDate', 'time.format.DateTimeFormatter', AI, ...EX) + `static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("dd.MM.yyyy"); // niezmienny, wspólny dla wszystkich

` + main(`AtomicInteger good = new AtomicInteger();
try (ExecutorService threads = Executors.newFixedThreadPool(8)) {
    for (int i = 0; i < 2000; i++) {
        LocalDate date = LocalDate.of(2026, 1, 1).plusDays(i);
        threads.submit(() -> {
            String expected = "%02d.%02d.%d".formatted(date.getDayOfMonth(), date.getMonthValue(), date.getYear());
            if (FORMAT.format(date).equals(expected)) good.incrementAndGet();
        });
    }
}
System.out.println("dobrych dat: " + good); // 2000
// SimpleDateFormat ma w środku wspólny kalendarz. Dwa wątki mieszają w nim swoje daty
// i czasem klient widzi cudzą, bez żadnego wyjątku.`, '') },
    18: { prompt: 'Odświeżaj kursy w tle co 50 ms i zatrzymaj wątek przy zamykaniu aplikacji. Sprawdź, że po close() nic już nie działa.', hint: 'ScheduledExecutorService w init(), shutdownNow() w destroy(). Wyjątek w zadaniu przerywa kolejne uruchomienia, więc go złap.', solution: imp(...S_IMP, AI, 'util.concurrent.Executors', 'util.concurrent.ScheduledExecutorService', 'util.concurrent.TimeUnit') + SERWER + get('RatesServlet', 'response.getWriter().print("wersja " + getServletContext().getAttribute("kursy"));', `private final transient ScheduledExecutorService refresher = Executors.newSingleThreadScheduledExecutor();
final AtomicInteger version = new AtomicInteger();

` + init(`refresher.scheduleWithFixedDelay(() -> {
    try {
        getServletContext().setAttribute("kursy", version.incrementAndGet());
    } catch (RuntimeException e) {
        log("kursy zostają stare", e); // bez tego zadanie umarłoby po pierwszym błędzie
    }
}, 0, 50, TimeUnit.MILLISECONDS);`) + '\n\n' + M('public void destroy()', 'refresher.shutdownNow();')) + main(`RatesServlet servlet = new RatesServlet();
try (Server server = new Server().add("/kursy", servlet).start()) {
    server.get("/kursy");
    Thread.sleep(400);
    System.out.println("odświeżyło się kilka razy: " + (servlet.version.get() >= 3)); // true
}
int after = servlet.version.get();
Thread.sleep(300);
System.out.println("po zamknięciu stoi: " + (servlet.version.get() - after <= 1)); // true
// Bez shutdownNow() stary wątek żyłby dalej po każdym wdrożeniu nowej wersji.`) },
    19: { prompt: 'Pokaż liczbę osób aktywnych w ostatnich 5 minutach. Osoby bez ruchu mają znikać z mapy, żeby nie zapychać pamięci.', hint: 'Mapa numer osoby → minuta ostatniego ruchu. Przy odczycie values().removeIf().', solution: imp(...S_IMP, SET, MAP, CHM, AL2) + SERWER + `static class Online {
    final AtomicLong minutes = new AtomicLong();
    final Map<String, Long> lastSeen = new ConcurrentHashMap<>();

    void seen(String user) {
        lastSeen.put(user, minutes.get());
    }

    int count() {
        lastSeen.values().removeIf(minute -> minutes.get() - minute >= 5);
        return lastSeen.size();
    }
}

` + get('PageServlet', `Online online = (Online) getServletContext().getAttribute("online");
online.seen(request.getParameter("user")); // w aplikacji: osoba z sesji
response.getWriter().print(online.count());`) + main(`Online online = new Online();
try (Server server = new Server().add("/", new PageServlet())) {
    ${wciecie(START('context.setAttribute("online", online);'), 4).trimStart()}
    server.start();
    System.out.println(server.get("/?user=Ala") + " " + server.get("/?user=Olek") + " " + server.get("/?user=Ala")); // 1 2 2
    online.minutes.set(4);
    System.out.println("minuta 4: " + server.get("/?user=Ala")); // 2
    online.minutes.set(5);
    System.out.println("minuta 5: " + server.get("/?user=Ala")); // 1, Olek milczy od 5 minut
    System.out.println("wpisów w pamięci: " + online.lastSeen.size()); // 1
}`) },
    20: { prompt: 'Napisz mały czat: ostatnie 5 wiadomości w kontekście, każda z numerem. GET ?od=N oddaje tylko nowsze. Pustych i dłuższych niż 200 znaków nie przyjmuj.', hint: 'Klasa Chat z synchronized. ArrayDeque i licznik numerów w środku.', solution: imp(...S_IMP, SET, LI, 'util.ArrayDeque') + SERWER + `record Message(long id, String text) { }

static class Chat {
    private final ArrayDeque<Message> messages = new ArrayDeque<>();
    private long nextId = 1;

    synchronized void add(String text) {
        messages.addLast(new Message(nextId++, text));
        if (messages.size() > 5) messages.removeFirst();
    }

    synchronized List<Message> after(long id) {
        return messages.stream().filter(message -> message.id() > id).toList(); // kopia, więc dalej bez blokady
    }
}

` + KL('ChatServlet', metoda('doPost', `String text = request.getParameter("tekst");
if (text == null || text.isBlank() || text.length() > 200) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
chat().add(text.strip());`) + '\n\n' + metoda('doGet', `String from = request.getParameter("od");
long id = from != null && from.matches("[0-9]{1,15}") ? Long.parseLong(from) : 0;
for (Message message : chat().after(id)) response.getWriter().print(message.id() + ":" + message.text() + " ");`) + `

private Chat chat() {
    return (Chat) getServletContext().getAttribute("czat");
}`) + main(`try (Server server = new Server().add("/czat", new ChatServlet())) {
    ${wciecie(START('context.setAttribute("czat", new Chat());'), 4).trimStart()}
    server.start();
    for (String text : "czesc hej co slychac dobrze super ".split(" ")) server.send("POST", "/czat?tekst=" + text);
    System.out.println(server.get("/czat")); // 2:hej 3:co 4:slychac 5:dobrze 6:super
    System.out.println(server.get("/czat?od=4")); // 5:dobrze 6:super
    System.out.println("pusta: " + server.send("POST", "/czat?tekst=").statusCode()); // 400
}
// Przed wstawieniem tekstu do HTML zabezpiecz znaki < i &.`) },
    21: { prompt: 'Ktoś zapisuje zalogowaną osobę w ServletContext. Pokaż dwoma przeglądarkami, że Olek zobaczy konto Ali, i przenieś dane do sesji.', hint: 'Dwa serwlety albo jeden z polem shared. Test: loguje się Ala, a stronę otwiera Olek.', solution: imp(...S_IMP, CM, HS) + SERWER + BROWSER + `static class AccountServlet extends HttpServlet {
    private final boolean shared;

    AccountServlet(boolean shared) {
        this.shared = shared;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        String user = request.getParameter("user");
        if (shared) getServletContext().setAttribute("user", user); // widoczne dla wszystkich!
        else request.getSession().setAttribute("user", user);
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        HttpSession session = request.getSession(false);
        Object user = shared ? getServletContext().getAttribute("user") : session == null ? null : session.getAttribute("user");
        response.getWriter().print(user == null ? "gosc" : "konto " + user);
    }
}

` + main(`for (boolean shared : new boolean[]{true, false}) {
    try (Server server = new Server().add("/konto", new AccountServlet(shared)).start()) {
        Browser ala = new Browser(server), olek = new Browser(server);
        ala.send("POST", "/konto?user=Ala");
        System.out.println((shared ? "kontekst" : "sesja") + ", Olek widzi: " + olek.get("/konto"));
    }
}
// kontekst: konto Ala; sesja: gosc. Test jedną przeglądarką nigdy tego nie wykryje.`) },
    22: { prompt: 'Serwlet bierze katalog produktów z kontekstu jako interfejs. W teście podłóż atrapę, która zawsze rzuca błąd, i sprawdź, że strona daje 503.', hint: 'interface Catalog z metodą price(). Atrapa może być lambdą.', solution: imp(...S_IMP, SET, MAP) + SERWER + `interface Catalog {
    int price(String product) throws IOException;
}

` + get('PriceServlet', `Catalog catalog = (Catalog) getServletContext().getAttribute("katalog");
try {
    response.getWriter().print(catalog.price("kalosze"));
} catch (IOException e) {
    response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
    response.getWriter().print("ceny chwilowo niedostepne");
}`) + `static Server start(Catalog catalog) throws IOException, LifecycleException {
    Server server = new Server().add("/cena", new PriceServlet());
    server.context.addServletContainerInitializer((classes, context) -> context.setAttribute("katalog", catalog), Set.of());
    return server.start();
}

` + main(`Catalog broken = product -> {
    throw new IOException("baza nie odpowiada");
};
try (Server server = start(Map.of("kalosze", 200)::get)) {
    System.out.println(server.send("GET", "/cena").statusCode() + " " + server.get("/cena")); // 200 200
}
try (Server server = start(broken)) {
    System.out.println(server.send("GET", "/cena").statusCode() + " " + server.get("/cena")); // 503 ceny chwilowo niedostepne
}
// Serwlet nie wie, skąd są ceny. Tę samą zasadę stosuje Spring, tylko obiekty podaje sam.`) },
    23: { prompt: 'Ogranicz każdego klienta do 3 żądań na minutę, wspólnie dla dwóch serwletów. Klucz to numer klienta z nagłówka. Stare minuty usuwaj.', hint: 'Rekord Key(klient, minuta) jako klucz ConcurrentHashMap i merge().', solution: imp(...S_IMP, SET, MAP, CHM, AL2) + SERWER + CALL + `static class Limiter {
    record Key(String client, long minute) { }

    final AtomicLong minutes = new AtomicLong();
    private final Map<Key, Integer> counts = new ConcurrentHashMap<>();

    boolean allow(String client) {
        long now = minutes.get();
        counts.keySet().removeIf(key -> key.minute() < now); // pamięć nie rośnie
        return counts.merge(new Key(client, now), 1, Integer::sum) <= 3;
    }
}

` + get('ApiServlet', `Limiter limiter = (Limiter) getServletContext().getAttribute("limit");
if (!limiter.allow(String.valueOf(request.getHeader("X-Klient")))) { // w aplikacji: osoba z sesji lub klucz API
    response.setStatus(429);
    response.setHeader("Retry-After", "60");
}`, '', '') + main(`Limiter limiter = new Limiter();
try (Server server = new Server().add("/produkty", new ApiServlet()).add("/ceny", new ApiServlet())) {
    ${wciecie(START('context.setAttribute("limit", limiter);'), 4).trimStart()}
    server.start();
    for (String path : new String[]{"/produkty", "/ceny", "/produkty", "/ceny"}) {
        System.out.print(call(server, "GET", path, "", "X-Klient", "ala").statusCode() + " ");
    }
    System.out.println("| Olek: " + call(server, "GET", "/ceny", "", "X-Klient", "olek").statusCode()); // 200 200 200 429 | Olek: 200
    limiter.minutes.set(1);
    System.out.println("następna minuta: " + call(server, "GET", "/ceny", "", "X-Klient", "ala").statusCode()); // 200
}`) },
    24: { prompt: 'Aukcja: przyjmij ofertę tylko wyższą od obecnej. 30 klientów licytuje naraz kwotami 1–30. Na końcu musi wygrać 30.', hint: 'Sprawdzenie i zapis w jednej metodzie synchronized klasy Auction. Zła wersja sprawdza w serwlecie, a zapisuje osobno.', solution: imp(...S_IMP, SET, ...EX) + SERWER + `static class Auction {
    private int price;
    private String winner = "nikt";

    synchronized boolean bid(String user, int amount) {
        if (amount <= price) return false;
        price = amount;
        winner = user;
        return true;
    }

    @Override
    public synchronized String toString() { // cena i osoba z tej samej chwili
        return winner + " " + price;
    }
}

` + KL('AuctionServlet', metoda('doPost', `Auction auction = (Auction) getServletContext().getAttribute("aukcja");
int amount = Integer.parseInt(request.getParameter("kwota"));
response.setStatus(auction.bid("klient" + amount, amount) ? 200 : 409);`, '') + '\n\n' + metoda('doGet', 'response.getWriter().print(getServletContext().getAttribute("aukcja"));')) + main(`try (Server server = new Server().add("/aukcja", new AuctionServlet())) {
    ${wciecie(START('context.setAttribute("aukcja", new Auction());'), 4).trimStart()}
    server.start();
    try (ExecutorService clients = Executors.newFixedThreadPool(15)) {
        for (int i = 1; i <= 30; i++) {
            int amount = i;
            clients.submit(() -> server.send("POST", "/aukcja?kwota=" + amount));
        }
    }
    System.out.println(server.get("/aukcja")); // klient30 30
    System.out.println("za nisko: " + server.send("POST", "/aukcja?kwota=30").statusCode()); // 409
}`) },
    25: { prompt: 'Strona /zdrowie dla monitoringu: czas działania, wolna pamięć w MB i stan bazy. Gdy baza nie działa, daj 503. Nie pokazuj wersji serwera.', hint: 'Czas startu zapisz w kontekście przy uruchomieniu. getServerInfo() zostaw dla dziennika.', solution: imp(...S_IMP, SET, 'util.function.BooleanSupplier', 'util.concurrent.atomic.AtomicBoolean') + SERWER + get('HealthServlet', `boolean database = ((BooleanSupplier) getServletContext().getAttribute("bazaDziala")).getAsBoolean();
long seconds = (System.nanoTime() - (Long) getServletContext().getAttribute("start")) / 1_000_000_000;
long free = Runtime.getRuntime().freeMemory() / (1024 * 1024);
response.setStatus(database ? 200 : 503);
response.setHeader("Cache-Control", "no-store");
response.getWriter().print("baza=" + (database ? "ok" : "brak") + " sekund=" + seconds + " wolneMB=" + free);`) + main(`AtomicBoolean database = new AtomicBoolean(true);
try (Server server = new Server().add("/zdrowie", new HealthServlet())) {
    ${wciecie(START('context.setAttribute("start", System.nanoTime());\ncontext.setAttribute("bazaDziala", (BooleanSupplier) database::get);\nSystem.out.println("tylko w dzienniku: " + context.getServerInfo().split("/")[0]);'), 4).trimStart()}
    server.start();
    HttpResponse<String> response = server.send("GET", "/zdrowie");
    System.out.println(response.statusCode() + " " + response.body().split(" ")[0] + ", komplet: " + response.body().matches("baza=ok sekund=\\\\d+ wolneMB=\\\\d+"));
    database.set(false);
    System.out.println(server.send("GET", "/zdrowie").statusCode()); // 503
}
// tylko w dzienniku: Apache Tomcat; 200 baza=ok, komplet: true; 503`) },
    26: { prompt: 'Przełączniki funkcji w kontekście: POST /przelacz?nazwa=czat zmienia stan, a GET /funkcje pokazuje wszystkie. Nieznana nazwa to 404, brak klucza administratora to 403.', hint: 'ConcurrentHashMap i computeIfPresent((nazwa, stan) -> !stan). Klucz porównaj z ustawieniem aplikacji.', solution: imp(...S_IMP, SET, MAP, CHM, TM) + SERWER + CALL + KL('ToggleServlet', `@SuppressWarnings("unchecked")
private Map<String, Boolean> features() {
    return (Map<String, Boolean>) getServletContext().getAttribute("funkcje");
}

` + metoda('doPost', `if (!getServletContext().getInitParameter("klucz").equals(request.getHeader("X-Klucz"))) {
    response.sendError(HttpServletResponse.SC_FORBIDDEN);
    return;
}
String name = String.valueOf(request.getParameter("nazwa"));
Boolean state = features().computeIfPresent(name, (key, old) -> !old);
if (state == null) response.sendError(HttpServletResponse.SC_NOT_FOUND);
else response.getWriter().print(name + "=" + state);`) + '\n\n' + metoda('doGet', 'response.getWriter().print(new TreeMap<>(features()));')) + main(`try (Server server = new Server().add("/funkcje", new ToggleServlet())) {
    server.context.addParameter("klucz", "k7"); // w aplikacji: ze zmiennej środowiskowej
    ${wciecie(START('context.setAttribute("funkcje", new ConcurrentHashMap<>(Map.of("czat", false, "oceny", true)));'), 4).trimStart()}
    server.start();
    System.out.println(server.send("POST", "/funkcje?nazwa=czat").statusCode()); // 403
    System.out.println(call(server, "POST", "/funkcje?nazwa=czat", "", "X-Klucz", "k7").body()); // czat=true
    System.out.println(call(server, "POST", "/funkcje?nazwa=smok", "", "X-Klucz", "k7").statusCode()); // 404
    System.out.println(server.get("/funkcje")); // {czat=true, oceny=true}
}
// Po restarcie wrócą wartości początkowe. Trwałe przełączniki zapisuj w bazie.`) },
    27: { prompt: 'Leniwe tworzenie: 20 pierwszych żądań naraz ma utworzyć jeden cennik, a nie 20. Napisz once(context, nazwa, Supplier).', hint: 'Sprawdź atrybut, wejdź do synchronized (context), sprawdź jeszcze raz i dopiero utwórz.', solution: imp(...S_IMP, CTX, AI, 'util.function.Supplier', ...EX) + SERWER + `static final AtomicInteger CREATED = new AtomicInteger();

static Object once(ServletContext context, String name, Supplier<Object> factory) {
    Object value = context.getAttribute(name);
    if (value != null) return value; // zwykle kończymy tutaj, bez czekania
    synchronized (context) {
        value = context.getAttribute(name); // inny wątek mógł zdążyć
        if (value == null) {
            value = factory.get();
            context.setAttribute(name, value);
        }
        return value;
    }
}

` + get('PriceServlet', `Object prices = once(getServletContext(), "cennik", () -> {
    CREATED.incrementAndGet();
    Thread.yield();
    return "kalosze=200";
});
response.getWriter().print(prices);`) + main(`try (Server server = new Server().add("/ceny", new PriceServlet()).start()) {
    try (ExecutorService clients = Executors.newFixedThreadPool(20)) {
        for (int i = 0; i < 20; i++) clients.submit(() -> server.get("/ceny"));
    }
    System.out.println(server.get("/ceny") + ", utworzono: " + CREATED); // kalosze=200, utworzono: 1
}
// Najprościej utworzyć obiekt przy starcie. Leniwie warto, gdy jest drogi i rzadko potrzebny.`) },
    28: { prompt: 'Pokaż trzy zasięgi naraz: serwlet zapisuje „a” w żądaniu, „b” w sesji i „c” w kontekście. Sprawdź, co widać w następnym żądaniu, u drugiej osoby i po restarcie.', hint: 'Adres /zapisz ustawia, a /czytaj pokazuje. Restart to nowy Server.', solution: imp(...S_IMP, CM, HS) + SERWER + BROWSER + get('SaveServlet', `request.setAttribute("a", 1);
request.getSession().setAttribute("b", 2);
getServletContext().setAttribute("c", 3);
response.getWriter().print(read(request));`) + get('ReadServlet', 'response.getWriter().print(read(request));') + `static String read(HttpServletRequest request) {
    HttpSession session = request.getSession(false);
    return request.getAttribute("a") + " " + (session == null ? null : session.getAttribute("b")) + " " + request.getServletContext().getAttribute("c");
}

static Server start() throws IOException, LifecycleException {
    return new Server().add("/zapisz", new SaveServlet()).add("/czytaj", new ReadServlet()).start();
}

` + main(`try (Server server = start()) {
    Browser ala = new Browser(server), olek = new Browser(server);
    System.out.println("to samo żądanie: " + ala.get("/zapisz")); // 1 2 3
    System.out.println("następne żądanie: " + ala.get("/czytaj")); // null 2 3
    System.out.println("druga osoba: " + olek.get("/czytaj")); // null null 3
}
try (Server server = start()) {
    System.out.println("po restarcie: " + server.get("/czytaj")); // null null null
}`) },
    29: { prompt: 'Dziennik zdarzeń: trzy serwlety dopisują wpisy do wspólnej kolejki, a jeden wątek zapisuje je do pliku. Kolejka ma limit 100, by nie zapełnić pamięci.', hint: 'ArrayBlockingQueue i offer(), które przy pełnej kolejce zwraca false. Zapisz resztę przy zamykaniu.', solution: imp(...S_IMP, LI, AL, SET, 'util.concurrent.ArrayBlockingQueue', 'util.concurrent.BlockingQueue', 'util.concurrent.TimeUnit', AL2, 'nio.file.StandardOpenOption') + SERWER + `static class EventLog implements AutoCloseable {
    private final BlockingQueue<String> queue = new ArrayBlockingQueue<>(100);
    final AtomicLong lost = new AtomicLong();
    private final Path file;
    private final Thread writer = new Thread(this::write, "dziennik");
    private volatile boolean closed;

    EventLog(Path file) {
        this.file = file;
        writer.start();
    }

    void add(String event) { // klient nie czeka na dysk
        if (!queue.offer(event)) lost.incrementAndGet();
    }

    private void write() {
        try {
            while (!closed || !queue.isEmpty()) {
                String first = queue.poll(50, TimeUnit.MILLISECONDS);
                if (first == null) continue;
                List<String> lines = new ArrayList<>(List.of(first));
                queue.drainTo(lines);
                Files.write(file, lines, StandardOpenOption.CREATE, StandardOpenOption.APPEND);
            }
        } catch (IOException | InterruptedException e) {
            System.out.println("dziennik przerwany");
        }
    }

    @Override
    public void close() throws InterruptedException {
        closed = true;
        writer.join(); // resztę zapisz do końca
    }
}

` + get('PageServlet', '((EventLog) getServletContext().getAttribute("dziennik")).add(request.getServletPath());', '', '') + main(`Path file = Files.createTempFile("zdarzenia", ".txt");
try (EventLog log = new EventLog(file)) {
    try (Server server = new Server().add("/a", new PageServlet()).add("/b", new PageServlet()).add("/c", new PageServlet())) {
        server.context.addServletContainerInitializer((classes, context) -> context.setAttribute("dziennik", log), Set.of());
        server.start();
        for (int i = 0; i < 10; i++) for (String path : new String[]{"/a", "/b", "/c"}) server.get(path);
    }
    log.close();
    List<String> lines = Files.readAllLines(file);
    System.out.println("wpisów " + lines.size() + ", zgubionych " + log.lost + ", pierwsze " + lines.subList(0, 3)); // 30, 0, [/a, /b, /c]
} finally {
    Files.delete(file);
}`) },
    30: { prompt: 'Zbuduj sklep: waluta z parametru kontekstu, magazyn i statystyki w kontekście, koszyk w sesji. Zakup rezerwuje wszystko albo nic. Sprawdź dwie osoby kupujące ostatnie buty.', hint: 'Shop.buy(koszyk) jako jedna metoda synchronized: najpierw sprawdź cały koszyk, potem odejmij.', solution: imp(...S_IMP, SET, MAP, TM, 'util.HashMap', CM, HS) + SERWER + BROWSER + `static class Shop {
    private final Map<String, Integer> stock = new TreeMap<>(Map.of("kalosze", 1, "skarpety", 10));
    private int sold;

    synchronized boolean buy(Map<String, Integer> cart) {
        if (cart.isEmpty()) return false;
        for (Map.Entry<String, Integer> item : cart.entrySet()) {
            if (stock.getOrDefault(item.getKey(), 0) < item.getValue()) return false; // nic jeszcze nie odjęto
        }
        cart.forEach((product, count) -> stock.merge(product, -count, Integer::sum));
        sold++;
        return true;
    }

    synchronized String status() {
        return stock + ", zakupów " + sold;
    }
}

` + KL('ShopServlet', `private Shop shop() {
    return (Shop) getServletContext().getAttribute("sklep");
}

` + metoda('doPost', `HttpSession session = request.getSession();
synchronized (session) {
    @SuppressWarnings("unchecked")
    Map<String, Integer> old = (Map<String, Integer>) session.getAttribute("koszyk");
    Map<String, Integer> cart = old == null ? new HashMap<>() : new HashMap<>(old);
    if (request.getServletPath().equals("/dodaj")) {
        cart.merge(request.getParameter("produkt"), 1, Integer::sum);
        session.setAttribute("koszyk", cart);
    } else if (shop().buy(cart)) {
        session.removeAttribute("koszyk");
        response.getWriter().print("kupione, waluta " + getServletContext().getInitParameter("waluta"));
    } else {
        response.setStatus(HttpServletResponse.SC_CONFLICT); // koszyk zostaje
    }
}`)) + main(`Shop shop = new Shop();
ShopServlet servlet = new ShopServlet();
try (Server server = new Server().add("/dodaj", servlet).add("/kup", servlet)) {
    server.context.addParameter("waluta", "PLN");
    ${wciecie(START('context.setAttribute("sklep", shop);'), 4).trimStart()}
    server.start();
    Browser ala = new Browser(server), olek = new Browser(server);
    for (Browser client : new Browser[]{ala, olek}) {
        client.send("POST", "/dodaj?produkt=kalosze");
        client.send("POST", "/dodaj?produkt=skarpety");
    }
    HttpResponse<String> first = ala.send("POST", "/kup");
    System.out.println("Ala: " + first.statusCode() + " " + first.body()); // 200 kupione, waluta PLN
    System.out.println("Olek: " + olek.send("POST", "/kup").statusCode()); // 409
    System.out.println(shop.status()); // {kalosze=0, skarpety=9}, zakupów 1: skarpety Olka nie zginęły
}`) },
  },
  quiz: {
    1: Q('C', 'Czym jest ServletContext?', ['Danymi jednego klienta', 'Ustawieniami przeglądarki', 'Wspólnym miejscem całej aplikacji', 'Kopią bazy danych trzymaną na dysku'], 'Powstaje przy starcie aplikacji i jest jeden dla wszystkich jej serwletów.'),
    2: Q('B', 'Czym parametr kontekstu różni się od atrybutu?', ['Niczym', 'Parametr to stały tekst, atrybut to zmienny obiekt', 'Atrybut jest dla klienta', 'Parametr zmienia każde żądanie, a atrybut nie'], 'Parametr pochodzi z ustawień. Atrybut wkłada kod w trakcie pracy.'),
    3: Q('D', 'Czy dwa różne serwlety mogą dzielić dane przez ServletContext?', ['Nie', 'Tylko z tej samej klasy', 'Tylko przez ciasteczko', 'Tak, każdy serwlet tej aplikacji'], 'Jeden woła setAttribute(), a drugi getAttribute() z tą samą nazwą.'),
    4: Q('A', 'Czemu przy atrybutach kontekstu trzeba myśleć o wątkach?', ['Wielu klientów używa ich naraz', 'Bo są zapisane na dysku', 'Bo działają tylko w nocy', 'Bo każdy klient dostaje własną kopię danych'], 'Serwer obsługuje każde żądanie w osobnym wątku, a obiekt jest wspólny.'),
    5: Q('D', 'Parametr siec=Buty, potem setAttribute("siec", "Inna"). Co da getInitParameter("siec")?', ['Inna', 'null', 'Wyjątek', 'Buty'], 'Parametry i atrybuty to dwie osobne szuflady, nawet przy tej samej nazwie.'),
    6: Q('C', 'Jak ustawić parametr aplikacji w embedded Tomcat?', ['request.setAttribute()', 'wrapper.addInitParameter()', 'context.addParameter()', 'System.out.println() przed startem'], 'wrapper.addInitParameter() dotyczy tylko jednego serwletu.'),
    7: Q('B', 'Który element web.xml ustawia parametr całej aplikacji?', ['init-param', 'context-param', 'servlet-mapping', 'session-config'], 'init-param leży wewnątrz servlet i widzi go tylko ten serwlet.'),
    8: Q('D', 'Kto widzi atrybut sesji, a kto atrybut kontekstu?', ['Oba wszyscy', 'Oba jedna osoba', 'Sesję wszyscy, kontekst jedna osoba', 'Sesję jedna osoba, kontekst wszyscy'], 'Dlatego koszyk należy do sesji, a cennik do kontekstu.'),
    9: Q('A', 'Po co synchronized wokół odczytu i zapisu licznika?', ['Żeby nikt nie wszedł między odczyt a zapis', 'Żeby licznik był większy', 'Żeby zapisać go na dysk', 'Żeby działał tylko dla jednego klienta'], 'Bez blokady dwa wątki odczytają 5 i oba zapiszą 6.'),
    10: Q('B', 'Wybierz dobrą kolejność od najwęższego zasięgu.', ['Kontekst, sesja, żądanie', 'Żądanie, sesja, kontekst', 'Sesja, żądanie, kontekst', 'Wszystkie trzy mają ten sam zasięg'], 'Jedno żądanie, jedna osoba, cała aplikacja.'),
    11: Q('D', 'Klient wysyła GET /a, potem GET /b. Co dostanie na końcu?', ['null', 'a', '/a', 'Buty'], 'Serwlety są różne, ale kontekst jest ten sam.', DWA('getServletContext().setAttribute("tytul", "Buty");', 'response.getWriter().print(getServletContext().getAttribute("tytul"));'), { z: ['GET /a', 'GET /b'], map: MAPA }),
    12: Q('A', 'Klient od razu wysyła GET /b. Co dostanie?', ['null', 'Buty', '""', 'Kod 500'], '/a jeszcze nie działało. Wspólne obiekty wkładaj przy starcie, a nie w przypadkowym żądaniu.', DWA('getServletContext().setAttribute("tytul", "Buty");', 'response.getWriter().print(getServletContext().getAttribute("tytul"));'), { z: ['GET /b'], map: MAPA }),
    13: Q('C', 'Ala wysyła GET /a, a potem Olek z innej przeglądarki GET /a. Co dostanie Olek?', ['1', 'null', '2', '0'], 'Kontekst nie rozróżnia osób. W sesji Olek zobaczyłby 1.', G('Integer old = (Integer) getServletContext().getAttribute("n");\nint n = old == null ? 1 : old + 1;\ngetServletContext().setAttribute("n", n);\nresponse.getWriter().print(n);'), { z: ['GET /a', 'GET /a'] }),
    14: Q('A', 'Co odpowie GET /a?', ['true', 'false', 'null', 'Kod 500'], 'Obie drogi prowadzą do jednego obiektu aplikacji.', G('response.getWriter().print(getServletContext() == request.getServletContext());'), { z: ['GET /a'] }),
    15: Q('C', 'Jaki kod dostanie GET /a, gdy nikt nie ustawił atrybutu cennik?', ['200', '404', '500', '204'], 'getAttribute() dało null, a kod woła na nim get(). Przyda się jasny komunikat o braku.', G('Map<?, ?> prices = (Map<?, ?>) getServletContext().getAttribute("cennik");\nresponse.getWriter().print(prices.get("kalosze"));'), { z: ['GET /a'], co: 'kod' }),
    16: Q('C', 'Co odpowie GET /a?', ['kalosze', '{}', 'null', 'Kod 500'], 'setAttribute() z null usuwa wpis, tak jak removeAttribute().', G('getServletContext().setAttribute("but", "kalosze");\ngetServletContext().setAttribute("but", null);\nresponse.getWriter().print(getServletContext().getAttribute("but"));'), { z: ['GET /a'] }),
    17: Q('D', 'Aplikacja ma parametr siec=Buty. Co odpowie GET /a?', ['Buty Buty', 'null Buty', 'null null', 'Buty null'], 'getAttribute() nie zagląda do parametrów. Trzeba użyć właściwej metody.', G('String parameter = getServletContext().getInitParameter("siec");\nObject attribute = getServletContext().getAttribute("siec");\nresponse.getWriter().print(parameter + " " + attribute);'), { z: ['GET /a'], przed: 'context.addParameter("siec", "Buty");' }),
    18: Q('B', 'GET /a wysłano trzy razy. Co dostanie klient na końcu?', ['1', '3', '0', 'null'], 'AtomicInteger powstał raz, w init(), i każde żądanie zwiększa ten sam obiekt.', GK('@Override\npublic void init() {\n    getServletContext().setAttribute("n", new AtomicInteger());\n}\n\n' + metoda('doGet', 'AtomicInteger n = (AtomicInteger) getServletContext().getAttribute("n");\nresponse.getWriter().print(n.incrementAndGet());')), { z: ['GET /a', 'GET /a', 'GET /a'] }),
    19: Q('C', 'Co odpowie GET /a?', ['1', '[a]', '[a, b]', '[b]'], 'W kontekście leży wskazanie na listę, więc zmiana jest widoczna bez drugiego setAttribute().', G('List<String> list = new ArrayList<>(List.of("a"));\ngetServletContext().setAttribute("lista", list);\nlist.add("b");\nresponse.getWriter().print(getServletContext().getAttribute("lista"));'), { z: ['GET /a'] }),
    20: Q('A', 'Aplikacja nie ma katalogu z plikami. Co odpowie GET /a?', ['null', '/a.txt', '""', 'Kod 404'], 'Tak samo bywa z nierozpakowanym plikiem WAR. Do odczytu użyj getResourceAsStream().', G('response.getWriter().print(getServletContext().getRealPath("/a.txt"));'), { z: ['GET /a'] }),
    21: Q('C', 'Pliku nie ma w aplikacji. Co odpowie GET /a?', ['false', 'Kod 404', 'true', 'Kod 500'], 'Brak zasobu to null, a nie wyjątek. Sprawdź to, zanim zaczniesz czytać.', G('InputStream in = getServletContext().getResourceAsStream("/WEB-INF/cennik.txt");\nresponse.getWriter().print(in == null);'), { z: ['GET /a'] }),
    22: Q('C', 'Co pokaże konsola po GET /a?', ['dodano', 'nic', 'za późno', 'null'], 'Parametry można dodawać tylko podczas startu. Potem Tomcat rzuca wyjątek.', G('try {\n    getServletContext().setInitParameter("limit", "5");\n    System.out.println("dodano");\n} catch (IllegalStateException e) {\n    System.out.println("za późno");\n}'), { z: ['GET /a'], co: 'konsola' }),
    23: Q('A', 'Co odpowie GET /a w aplikacji głównej (ścieżka pusta)?', ['/kontakt', '//kontakt', 'null/kontakt', '/a/kontakt'], 'Dla aplikacji głównej getContextPath() to pusty tekst, a dla sklepu byłoby /sklep/kontakt.', G('response.getWriter().print(getServletContext().getContextPath() + "/kontakt");'), { z: ['GET /a'] }),
    24: Q('C', 'GET /a, potem GET /a. Co dostanie klient na końcu?', ['true', 'null', 'false', 'Kod 500'], 'Atrybut żądania zniknął po pierwszej odpowiedzi, a atrybut kontekstu został.', G('Object inRequest = request.getAttribute("x");\nObject inContext = getServletContext().getAttribute("x");\nrequest.setAttribute("x", 1);\ngetServletContext().setAttribute("x", 1);\nresponse.getWriter().print((inRequest == null) == (inContext == null));'), { z: ['GET /a', 'GET /a'] }),
    25: Q('D', 'Jaki kod dostanie GET /a?', ['200', '404', '204', '500'], 'Map.of() daje mapę tylko do odczytu, więc put() rzuca wyjątek. Dla wspólnych danych to zaleta.', G('getServletContext().setAttribute("cennik", Map.of("kalosze", 200));\n@SuppressWarnings("unchecked")\nMap<String, Integer> prices = (Map<String, Integer>) getServletContext().getAttribute("cennik");\nprices.put("kalosze", 1);'), { z: ['GET /a'], co: 'kod' }),
    26: Q('D', 'Co wypisze:', ['1', '3', '0', '2'], 'merge() robi odczyt, dodanie i zapis jednym ruchem.', PR('Map<String, Integer> views = new java.util.concurrent.ConcurrentHashMap<>();\nviews.merge("kalosze", 1, Integer::sum);\nviews.merge("kalosze", 1, Integer::sum);\nviews.merge("trampki", 1, Integer::sum);\nSystem.out.println(views.get("kalosze"));')),
    27: Q('B', 'Co wypisze:', ['7', '6', '5', '12'], 'Oba odczyty były przed zapisami, więc drugi zapis powtarza pierwszy. To zgubione kliknięcie.', PR('int counter = 5;\nint a = counter; // wątek A\nint b = counter; // wątek B\ncounter = a + 1;\ncounter = b + 1;\nSystem.out.println(counter);')),
    28: Q('A', 'Co wypisze:', ['7', '6', '5', '12'], 'incrementAndGet() nie zostawia miejsca między odczytem a zapisem.', 'import java.util.concurrent.atomic.AtomicInteger;\n\npublic class Main {\n    public static void main(String[] args) {\n        AtomicInteger counter = new AtomicInteger(5);\n        counter.incrementAndGet();\n        counter.incrementAndGet();\n        System.out.println(counter);\n    }\n}'),
    29: Q('B', 'Co wypisze:', ['[a, b, c]', '[b, c]', '[a, b]', '[c]'], 'Limit dwóch wpisów usuwa najstarszy. Bez limitu mapa rosłaby do końca pamięci.', PR('Map<String, Integer> cache = new LinkedHashMap<>() {\n    @Override\n    protected boolean removeEldestEntry(Map.Entry<String, Integer> eldest) {\n        return size() > 2;\n    }\n};\nfor (String key : List.of("a", "b", "c")) cache.put(key, 1);\nSystem.out.println(cache.keySet());')),
    30: Q('A', 'Co wypisze:', ['0 false', '-1 true', '0 true', '1 false'], 'Sprawdzenie stanu jest wewnątrz jednej operacji, więc magazyn nie zejdzie poniżej zera.', PR('Map<String, Integer> stock = new java.util.concurrent.ConcurrentHashMap<>(Map.of("kalosze", 0));\nboolean[] bought = {false};\nstock.computeIfPresent("kalosze", (name, count) -> {\n    if (count == 0) return 0;\n    bought[0] = true;\n    return count - 1;\n});\nSystem.out.println(stock.get("kalosze") + " " + bought[0]);')),
    31: Q('D', 'Co wypisze:', ['2 7', '1 2', '1 7', '2 9'], 'Nowy rekord powstaje w całości: dwa głosy, razem 9 gwiazdek. Stary się nie zmienił.', PR('record Rating(int votes, int sum) {\n    Rating add(int stars) {\n        return new Rating(votes + 1, sum + stars);\n    }\n}\nRating rating = new Rating(1, 5).add(4);\nSystem.out.println(rating.votes() + " " + rating.sum());')),
    32: Q('A', 'Dwa żądania naraz robią getAttribute(), +1, setAttribute(). Co może się stać?', ['Jedno zwiększenie zginie', 'Serwer się zatrzyma', 'Licznik wzrośnie o trzy', 'Klient dostanie zawsze kod 500'], 'Najgorsze jest to, że nie ma żadnego błędu. Liczba jest po prostu za mała.'),
    33: Q('A', 'Test jednym klientem pokazuje dobry licznik. Czy kod jest bezpieczny?', ['Nie wiadomo, potrzeba wielu wątków naraz', 'Tak', 'Tak, jeśli test trwał minutę', 'Tak, ponieważ serwer sam pilnuje kolejności'], 'Wyślij setki żądań z wielu wątków i porównaj z oczekiwaną sumą.'),
    34: Q('D', 'Kto najlepiej wkłada do kontekstu wspólny cennik?', ['Pierwszy klient', 'Każde żądanie', 'Przeglądarka', 'Kod uruchamiany przy starcie'], 'Wtedy żaden serwlet nie trafi na null. Robi to np. ServletContextListener.'),
    35: Q('A', 'Zapisano zalogowaną osobę w ServletContext. Co zobaczą inni?', ['Konto ostatnio zalogowanej osoby', 'Nic', 'Własne konto', 'Stronę logowania w innym języku'], 'To wyciek danych. Osoba należy do sesji.'),
    36: Q('D', 'Co stanie się z atrybutami po restarcie serwera?', ['Zostaną', 'Trafią do ciasteczek', 'Serwer zapisze je w web.xml', 'Znikną'], 'Trwałe dane trzymaj w bazie. Kontekst to tylko pamięć.'),
    37: Q('A', 'Aplikacja działa na dwóch serwerach. Ile jest kontekstów?', ['Dwa, każdy z własnym licznikiem', 'Jeden wspólny', 'Zero', 'Tyle, ile klientów jest na stronie'], 'Liczba odwiedzin będzie skakać zależnie od serwera. Wspólną trzymaj w bazie lub Redis.'),
    38: Q('B', 'Na jednym Tomcacie są /sklep i /blog. Czy dzielą atrybuty?', ['Tak', 'Nie, każda aplikacja ma swój kontekst', 'Tak, przez wspólny port', 'Tylko wtedy, gdy ktoś jest zalogowany w obu'], 'Aplikacje nie powinny sobie przeszkadzać, nawet przy tych samych nazwach.'),
    39: Q('C', 'Lista w kontekście: przy każdym żądaniu add(adres). Co się stanie po miesiącu?', ['Nic', 'Lista się wyzeruje', 'Zabraknie pamięci', 'Serwer sam zapisze listę na dysku'], 'Kontekst żyje do restartu, więc nic jej nie usunie. Ustaw limit wpisów.'),
    40: Q('B', 'Co jest lepsze dla mapy odsłon używanej przez wiele wątków?', ['HashMap', 'ConcurrentHashMap', 'TreeMap', 'Zwykła tablica dwuwymiarowa'], 'HashMap przy wielu wątkach może zgubić wpisy albo uszkodzić strukturę.'),
    41: Q('B', 'ConcurrentHashMap: put(k, get(k) + 1). Czy to bezpieczne?', ['Tak', 'Nie, to dwa osobne kroki', 'Tak, bo klasa ma w nazwie Concurrent', 'Nie, bo mapa nie przyjmuje liczb'], 'Bezpieczna jest każda metoda osobno. Użyj merge() albo compute().'),
    42: Q('A', 'SimpleDateFormat leży w kontekście. Co grozi?', ['Klient czasem zobaczy cudzą datę', 'Nic', 'Daty będą po angielsku', 'Serwer nie wystartuje w styczniu'], 'Ten obiekt zmienia się podczas pracy. DateTimeFormatter jest niezmienny i bezpieczny.'),
    43: Q('A', 'Który obiekt można spokojnie dzielić między wątkami?', ['Map.copyOf(ceny)', 'ArrayList, do której piszą wszyscy', 'StringBuilder', 'Connection używane naraz przez dwie osoby'], 'Niezmienne obiekty nie mają czego popsuć.'),
    44: Q('A', 'Jak podmienić cennik podczas pracy?', ['Zbudować nową mapę i raz wywołać setAttribute()', 'Zmieniać starą wpis po wpisie', 'Usunąć ją i dodawać powoli', 'Poprosić klientów, by chwilę poczekali'], 'Każde żądanie widzi wtedy cały stary albo cały nowy cennik.'),
    45: Q('B', 'Żądanie dwa razy czyta cennik z kontekstu i liczy sumę. Co może się stać?', ['Nic', 'Połowa cen będzie stara, a połowa nowa', 'Zawsze błąd 500', 'Suma zostanie policzona podwójnie'], 'Pobierz mapę raz do zmiennej lokalnej i używaj jej do końca żądania.'),
    46: Q('B', 'Kursy walut pobiera się 2 sekundy. Co daje trzymanie ich w kontekście 10 minut?', ['Zawsze najświeższe dane', 'Szybkie strony kosztem lekko starych danych', 'Mniej kodu', 'Brak potrzeby łączenia się z bankiem'], 'Zdecyduj, jak stare dane są jeszcze w porządku. Dla przelewu może to być sekunda.'),
    47: Q('A', 'Pamięć kursów wygasła, a 100 klientów pyta naraz. Jak uniknąć 100 pobrań?', ['Jedno pobranie, reszta czeka lub dostaje stare', 'Zwiększyć limit klientów', 'Usunąć pamięć', 'Pobierać kursy w przeglądarce każdego klienta'], 'Blokada wokół pobierania wystarczy. Lepiej: odświeżaj w tle, zanim wygaśnie.'),
    48: Q('A', 'Bank z kursami nie odpowiada. Co zrobić ze starymi danymi w pamięci?', ['Pokazać je z godziną pobrania', 'Usunąć je', 'Pokazać zera', 'Zatrzymać całą aplikację do rana'], 'Dla podglądu to dobre wyjście. Dla przelewu lepiej odmówić.'),
    49: Q('B', 'Co zwraca getRealPath("/nie-ma.txt"), gdy aplikacja jest katalogiem?', ['Zawsze null', 'Ścieżkę, choć pliku nie ma', 'Wyjątek', 'Pusty tekst i kod 404 dla klienta'], 'Metoda tylko składa ścieżkę. Istnienie sprawdź przez Files.exists().'),
    50: Q('C', 'Gdzie w aplikacji położyć cennik.txt, żeby klient go nie pobrał?', ['W /img', 'W katalogu głównym', 'W /WEB-INF', 'W dowolnym, byle z kropką na początku'], 'Serwer nie wydaje plików z WEB-INF, ale getResourceAsStream() je otworzy.'),
    51: Q('D', 'getMimeType("dane.qqq") zwróciło null. Co ustawić?', ['text/html', 'null', 'image/png', 'application/octet-stream'], 'Przeglądarka zapisze plik, zamiast próbować go wyświetlić.'),
    52: Q('B', 'Czemu nie zapisywać zdjęć klientów obok plików aplikacji?', ['Są za kolorowe', 'Znikną przy wdrożeniu nowej wersji', 'Java nie zapisuje obrazów', 'Serwer zmieni im nazwy na losowe'], 'Do tego obcy mógłby wgrać stronę JSP i ją uruchomić. Użyj osobnego katalogu z ustawień.'),
    53: Q('D', 'Do czego służy katalog z ServletContext.TEMPDIR?', ['Na zamówienia', 'Na hasła', 'Na stronę główną', 'Na pliki robocze, które mogą zniknąć'], 'Każda aplikacja ma własny. Po restarcie serwer może go wyczyścić.'),
    54: Q('C', 'Link /kontakt działa u Ciebie, a w aplikacji /sklep daje 404. Czego brakuje?', ['Ciasteczka', 'Metody POST', 'getContextPath() na początku', 'Drugiego ukośnika na końcu adresu'], 'Powinno być /sklep/kontakt. Nie wpisuj nazwy aplikacji na stałe.'),
    55: Q('C', 'Wątek odświeżający kursy uruchomiono w init(). Kiedy go zatrzymać?', ['Nigdy', 'Po pierwszym żądaniu', 'W destroy()', 'Gdy ostatni klient zamknie przeglądarkę'], 'Inaczej po każdym wdrożeniu zostaje stary wątek i stare klasy w pamięci.'),
    56: Q('B', 'Zadanie cykliczne rzuciło wyjątek i kursy przestały się odświeżać. Czemu?', ['Skończyła się pamięć', 'ScheduledExecutorService nie wznawia zadania po wyjątku', 'Bank zmienił adres', 'Kontekst usunął atrybut po godzinie'], 'Złap wyjątek w środku zadania, zapisz go w dzienniku i spróbuj następnym razem.'),
    57: Q('C', 'synchronized (this) w dwóch różnych serwletach chroni ten sam licznik?', ['Tak', 'Tak, w jednej aplikacji', 'Nie, każdy blokuje na sobie', 'Tak, o ile oba używają metody doGet()'], 'Blokada musi być na wspólnym obiekcie, np. na samym liczniku.'),
    58: Q('B', 'synchronized (getServletContext()) używa 15 serwletów do różnych spraw. Co jest wadą?', ['Nic', 'Niezwiązane operacje czekają na siebie', 'Nie działa', 'Kontekst zmienia się po każdej blokadzie'], 'Zakup nie powinien czekać na licznik odwiedzin. Każdy obiekt niech pilnuje siebie.'),
    59: Q('C', 'Wewnątrz synchronized pobierasz dane z internetu przez 3 sekundy. Skutek?', ['Szybsza strona', 'Brak zmian', 'Wszyscy inni czekają 3 sekundy', 'Dane zostaną pobrane trzy razy'], 'Pobierz przed blokadą, a pod blokadą tylko podmień wynik.'),
    60: Q('A', 'Średnia ocen: suma i liczba głosów w dwóch atrybutach. Co może się stać?', ['Odczyt trafi między dwa zapisy', 'Nic', 'Średnia będzie ujemna', 'Tomcat połączy atrybuty w jeden'], 'Trzymaj obie liczby w jednym rekordzie i podmieniaj go w całości.'),
    61: Q('C', 'Co daje LongAdder zamiast AtomicLong?', ['Ułamki', 'Zapis na dysk', 'Szybsze dodawanie przy wielu wątkach', 'Automatyczne zerowanie o północy'], 'Dobry do statystyk. Gdy potrzebujesz numeru po każdym dodaniu, zostań przy AtomicLong.'),
    62: Q('C', 'Numer zamówienia bierzesz z AtomicLong w kontekście. Co pójdzie nie tak?', ['Numery będą ujemne', 'Nic', 'Po restarcie zacznie się od początku', 'Dwa wątki dostaną ten sam numer'], 'W jednym procesie numery są różne, ale baza da je także po restarcie i na dwóch serwerach.'),
    63: Q('D', 'Magazyn ma 3 pary w kontekście i drugi serwer z własnymi 3. Co grozi?', ['Nic', 'Zabraknie sesji', 'Buty znikną z bazy', 'Sprzedaż 6 par zamiast 3'], 'Stan, za który ktoś płaci, musi być w jednym miejscu: w bazie.'),
    64: Q('D', 'Co Spring trzyma w ServletContext?', ['Hasła użytkowników', 'Pliki CSS', 'Sesje', 'Swój ApplicationContext'], 'WebApplicationContextUtils wyciągnie go w zwykłym serwlecie lub filtrze.'),
    65: Q('B', 'Co w Springu zwykle zastępuje atrybut kontekstu?', ['Pole static', 'Bean o zasięgu singleton', 'Ciasteczko', 'Osobny plik HTML dla każdej klasy'], 'Też jest wspólny dla wszystkich wątków, więc zasady bezpieczeństwa są te same.'),
    66: Q('D', 'Serwis Springa ma pole private int counter++. Co jest źle?', ['Zła nazwa', 'Brak adnotacji', 'Nic, Spring to chroni', 'To wspólny licznik bez ochrony'], 'Singleton obsługuje wiele wątków. Błąd jest dokładnie ten sam co w serwlecie.'),
    67: Q('B', 'Czemu pole static jest gorsze od atrybutu kontekstu?', ['Jest wolniejsze', 'Trudniej je podmienić w teście i zwolnić', 'Nie działa w Tomcacie', 'Każdy klient widzi w nim inną wartość'], 'Do kontekstu włożysz w teście atrapę, bez zmiany serwletu.'),
    68: Q('D', 'Co to jest wyciek pamięci w kontekście?', ['Awaria dysku', 'Zbyt długi adres', 'Hasło w dzienniku', 'Dane, których nikt nie używa, a które wciąż rosną'], 'Najczęściej mapa z numerem sesji jako kluczem, z której nic nie usuwasz.'),
    69: Q('B', 'Mapa numer osoby → ostatni ruch. Jak nie dopuścić do jej wzrostu?', ['Restartować serwer', 'Usuwać wpisy starsze niż kilka minut', 'Skrócić nazwy', 'Zapisywać tylko osoby na literę A'], 'Przy odczycie wystarczy values().removeIf(...).'),
    70: Q('D', 'Klient wysyła ?nazwa=losowyTekst, a Ty liczysz odsłony każdej nazwy. Co grozi?', ['Nic', 'Zły kolor strony', 'Błąd kompilacji', 'Klient zapełni pamięć milionem nazw'], 'Mapa rośnie z każdą nową nazwą. Licz tylko produkty, które istnieją w sklepie.'),
    71: Q('B', 'Co powinna zrobić metoda, gdy wspólnego obiektu nie ma w kontekście?', ['Zwrócić null dalej', 'Rzucić wyjątek z nazwą atrybutu', 'Udawać, że jest', 'Poprosić klienta o odświeżenie strony'], '„Brak atrybutu cennik” szybciej prowadzi do przyczyny niż goły NullPointerException.'),
    72: Q('B', 'Jak uniknąć literówek w nazwach atrybutów?', ['Pisać wolniej', 'Trzymać nazwy w stałych', 'Używać tylko cyfr', 'Każdą nazwę wpisywać dwa razy obok siebie'], 'Najlepiej jedna klasa z metodą prices(context), która zna nazwę i typ.'),
    73: Q('C', 'getAttributeNames() pokazuje wpisy, których nie dodałeś. Skąd są?', ['Od hakera', 'Z sesji', 'Od Tomcata', 'Z ciasteczek pierwszego klienta strony'], 'Np. katalog tymczasowy. Zaczynają się od jakarta. lub org.apache.'),
    74: Q('A', 'Komu pokazać stronę z listą atrybutów i wersją serwera?', ['Tylko administratorowi', 'Każdemu', 'Klientom z kontem', 'Robotom wyszukiwarek, by lepiej indeksowały'], 'Wersja serwera podpowiada, których znanych dziur szukać.'),
    75: Q('B', 'Jak przetestować serwlet, który bierze katalog z kontekstu?', ['Tylko na produkcji', 'Włożyć do kontekstu atrapę', 'Zmienić kod serwletu', 'Uruchomić prawdziwą bazę każdego klienta'], 'Atrapa może też udawać awarię, której trudno wywołać naprawdę.'),
    76: Q('C', 'Czy ServletContext nadaje się na pulę połączeń z bazą?', ['Nie', 'Tylko w testach', 'Tak, na jedną wspólną pulę', 'Tak, ale jedna pula na każde żądanie'], 'Pula jest bezpieczna dla wątków. Zamknij ją przy zatrzymaniu aplikacji.'),
    77: Q('C', 'A jedno Connection w kontekście dla wszystkich?', ['Dobry pomysł', 'Szybsze od puli', 'Zły pomysł, klienci pomieszają transakcje', 'Dobry, jeśli baza stoi na tym samym serwerze'], 'commit() jednej osoby zatwierdzi niedokończoną pracę drugiej. Bierz połączenie z puli.'),
    78: Q('A', 'Serwis kursów ma hasło do banku. Gdzie je trzymać?', ['W zmiennej środowiskowej', 'W context-param w repozytorium', 'W atrybucie widocznym na stronie', 'W kodzie JavaScript strony głównej'], 'web.xml trafia do historii projektu razem z hasłem.'),
    79: Q('D', 'Ile kosztuje getAttribute() przy każdym żądaniu?', ['Sekundę', 'Zapytanie do bazy', 'Połączenie sieciowe', 'Prawie nic, to odczyt z mapy w pamięci'], 'Nie musisz kopiować wspólnego obiektu do pól serwletu.'),
    80: Q('A', 'Dwa pierwsze żądania naraz widzą null i oba tworzą cennik. Jak temu zapobiec?', ['Utworzyć go przy starcie', 'Dodać Thread.sleep()', 'Zmienić nazwę', 'Zwiększyć liczbę wątków w serwerze'], 'Można też sprawdzić drugi raz wewnątrz synchronized, ale start jest prostszy.'),
    81: Q('B', 'Monitoring pyta /zdrowie, a baza nie działa. Jaki kod?', ['200 z opisem błędu', '503', '404', '301 na stronę główną sklepu'], 'Rozdzielacz ruchu patrzy na kod, a nie na tekst.'),
    82: Q('B', 'Atrybut kontekstu a klaster z Redisem: co przenieść?', ['Wszystko', 'To, co musi być wspólne dla serwerów', 'Nic', 'Tylko nazwy klas i numery wersji'], 'Pamięć podręczna cennika może być osobna. Limity i liczniki zwykle wspólne.'),
    83: Q('D', 'Czy klient może sam odczytać atrybut kontekstu?', ['Tak, z ciasteczka', 'Tak, w adresie', 'Tak, metodą OPTIONS', 'Nie, chyba że serwlet go wypisze'], 'Uważaj na strony diagnostyczne i komunikaty błędów.'),
    84: Q('A', 'Co robi getServletContext().log("tekst")?', ['Pisze do dziennika serwera', 'Pisze na stronę', 'Zapisuje w bazie', 'Wysyła wiadomość do administratora sklepu'], 'W większych aplikacjach używa się zwykle SLF4J, z poziomami i filtrami.'),
    85: Q('B', 'Statystyka „dziś obejrzano” nie zeruje się o północy. Co dodać?', ['Restart o północy', 'Datę obok licznika', 'Drugi licznik', 'Informację, że liczba jest przybliżona'], 'Klucz może zawierać dzień: LocalDate → licznik. Stare dni usuwaj.'),
    86: Q('D', 'Aukcja: serwlet sprawdza cenę, a potem osobno zapisuje. Co może się stać?', ['Nic', 'Aukcja się zamknie', 'Obie oferty przepadną', 'Niższa oferta nadpisze wyższą'], 'Sprawdzenie i zapis muszą być w jednej metodzie z blokadą.'),
    87: Q('A', 'Metoda synchronized zwraca prawdziwą listę z wnętrza klasy. Co jest źle?', ['Inni zmienią ją już bez blokady', 'Nic', 'Lista będzie pusta', 'Metoda synchronized nie może nic zwracać'], 'Blokada kończy się razem z metodą. Zwróć kopię: List.copyOf(messages).'),
    88: Q('D', 'Licznik odwiedzin zapisujesz w destroy(). Kiedy to nie zadziała?', ['W poniedziałki', 'Przy małym ruchu', 'Zawsze działa', 'Gdy zabraknie prądu lub proces zostanie zabity'], 'Zapisuj też co jakiś czas. Stracisz wtedy najwyżej minutę.'),
    89: Q('D', 'Rozmiar pamięci podręcznej: skąd wziąć limit?', ['Zawsze 100', 'Bez limitu', 'Od klienta', 'Z pomiaru: rozmiar wpisu razy liczba'], '1000 wpisów po 10 KB to 10 MB, ale po 1 MB już 1 GB.'),
    90: Q('D', 'Które dane pasują do ServletContext?', ['Koszyk Ali', 'Hasło Olka', 'Błędy formularza', 'Lista krajów do formularza'], 'Jest wspólna, mała i rzadko się zmienia.'),
    91: Q('D', 'Zgłoszenie: „licznik pokazuje raz 500, raz 480”. Co sprawdzisz?', ['Kolor strony', 'Ciasteczka klienta', 'Wersję HTML', 'Czy nie działają dwa serwery'], 'Każdy ma własny kontekst, a klient trafia raz tu, raz tam.'),
    92: Q('B', 'Zgłoszenie: „po każdym wdrożeniu rośnie pamięć Tomcata”. Co podejrzewasz?', ['Ciasteczka', 'Wątki lub sterowniki niezamknięte w destroy()', 'Za krótkie nazwy', 'Zbyt wiele obrazków na stronie głównej'], 'Stary wątek trzyma stare klasy aplikacji, więc nie da się ich zwolnić.'),
    93: Q('C', 'Rekrutacja: „po co ServletContext?”', ['Dla jednego klienta', 'Do rysowania strony', 'Wspólne ustawienia i obiekty całej aplikacji', 'Do przesyłania plików na inny komputer'], 'Dodaj, że jest jeden na aplikację i że atrybuty czytają wszystkie wątki.'),
    94: Q('A', 'Rekrutacja: „jak zabezpieczysz licznik w kontekście?”', ['AtomicLong włożony raz przy starcie', 'Pole int', 'setAttribute() dwa razy', 'Większa pamięć i szybszy procesor'], 'Samo getAttribute() i setAttribute() to dwa kroki, między które wejdzie inny wątek.'),
    95: Q('C', 'Rekrutacja: „context-param a init-param?”', ['To samo', 'context-param jest dla klienta', 'Cała aplikacja kontra jeden serwlet', 'init-param może zmieniać przeglądarka'], 'Oba są tekstem ustawianym przed startem.'),
    96: Q('C', 'Które zdanie jest fałszywe?', ['Kontekst jest jeden na aplikację', 'Atrybuty znikają po restarcie', 'setAttribute() samo chroni licznik przed zgubieniem', 'getRealPath() może dać null'], 'Chroni tylko pojedynczy zapis. Odczyt, dodanie i zapis to trzy kroki.'),
    97: Q('D', 'Co najpierw sprawdzisz w kodzie z ServletContext na przeglądzie?', ['Długość nazw', 'Liczbę importów', 'Wcięcia', 'Czy obiekt znosi wiele wątków i ma limit'], 'Potem: kto go wkłada i co się stanie po restarcie.'),
    98: Q('A', 'Zapisz bezpieczny przepis na wspólny obiekt po kolei.', ['Utwórz przy starcie, używaj, zamknij przy zatrzymaniu', 'Używaj, utwórz, zapomnij', 'Zamknij, utwórz, używaj', 'Utwórz osobno w każdym żądaniu klienta'], 'Tak działa pula połączeń, wątek w tle i pamięć podręczna.'),
    99: Q('C', 'Co wybierzesz dla liczby, za którą rozliczasz się z klientem?', ['Atrybut kontekstu', 'Pole serwletu', 'Bazę danych z transakcją', 'Ciasteczko z podpisem i długą datą'], 'Kontekst jest szybki, ale zapomina i nie dzieli się między serwerami.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Kontekst to większa sesja', 'Kontekst zastępuje bazę', 'Jedna tablica dla wszystkich: wspólna, w pamięci, wymaga zasad', 'Kontekst sam pilnuje wątków i rozmiaru'], 'Zasady to: start, wątki, limit i sprzątanie.'),
  },
  grafiki: [
    { plik: 'q-zakup', pytania: [30, 63, 86], svg: ['osCzasu', { title: 'Ostatnia para i dwie osoby',
      alt: 'Ala pyta magazyn, magazyn blokuje produkt, odejmuje i sprzedaje. Olek czeka, dostaje zero sztuk i odmowę 409.',
      actors: ['Ala', 'Olek', 'magazyn'], steps: [{ who: 0, text: 'kup', tone: 'net' }, { who: 1, text: 'kup, czeka', tone: 'net' }, { who: 2, text: '1 na 0', tone: 'vio' }, { who: 0, text: '200', tone: 'ok' }, { who: 2, text: 'jest 0', tone: 'vio' }, { who: 1, text: '409', tone: 'no' }], note: 'Sprawdzenie i odjęcie są jednym krokiem.' }] },
    { plik: 'q-serwery', pytania: [37, 82, 91], svg: ['warstwy', { title: 'Dwa serwery, dwa konteksty',
      alt: 'Serwer 1 ma licznik 500, serwer 2 ma licznik 480. Baza lub Redis ma jeden wspólny licznik 980.',
      rows: [{ name: 'serwer 1', desc: 'własny ServletContext', tag: '500', tone: 'net' }, { name: 'serwer 2', desc: 'własny ServletContext', tag: '480', tone: 'vio' }, { name: 'baza lub Redis', desc: 'jedno miejsce dla obu', tag: '980', tone: 'ok' }], note: 'Klient widzi raz 500, raz 480, zależnie od serwera.' }] },
    { plik: 'q-podmiana', pytania: [44, 45, 60], svg: ['przeplyw', { title: 'Podmiana cennika w całości',
      alt: 'Stary cennik czytają klienci. Obok powstaje nowa mapa. Jedno setAttribute podmienia całość. Nowe żądania widzą nowy cennik, a trwające kończą na starym.',
      steps: [{ code: 'stary', lines: ['klienci', 'czytają'], tone: 'net' }, { code: 'nowy obok', lines: ['zmiany', 'na kopii'], tone: 'vio' }, { code: 'setAttribute', lines: ['jedna', 'podmiana'], tone: 'ok' }, { code: 'nowy', lines: ['następne', 'żądania'], tone: 'ok' }], note: 'Pobierz cennik raz na żądanie, wtedy nie zmieni się w połowie liczenia.' }] },
    { plik: 'q-pamiec', pytania: [39, 68, 69, 89], svg: ['warstwy', { title: 'Co rośnie w ServletContext?',
      alt: 'Lista adresów bez limitu rośnie do końca pamięci. Mapa po numerze osoby bez usuwania też. Mapa z limitem 1000 i licznik mają stały rozmiar.',
      rows: [{ name: 'lista wejść', desc: 'add() przy każdym żądaniu', tag: 'bez końca', tone: 'no' }, { name: 'mapa osób', desc: 'nikt nie usuwa nieobecnych', tag: 'bez końca', tone: 'no' }, { name: 'mapa z limitem', desc: 'najdawniej używany wypada', tag: 'stały rozmiar', tone: 'ok' }, { name: 'AtomicLong', desc: 'jedna liczba', tag: 'stały rozmiar', tone: 'ok' }], note: 'Kontekst żyje do restartu, więc sam niczego nie sprząta.' }] },
    { plik: 'q-pliki', pytania: [20, 21, 49, 50, 53], svg: ['warstwy', { title: 'Którą metodą sięgnąć po plik?',
      alt: 'getResourceAsStream czyta także z WEB-INF, brak daje null. getRealPath daje ścieżkę albo null. TEMPDIR to miejsce na pliki robocze.',
      rows: [{ name: 'getResourceAsStream()', desc: 'odczyt, także z WEB-INF', tag: 'brak: null', tone: 'ok' }, { name: 'getRealPath()', desc: 'ścieżka, choć pliku może nie być', tag: 'bywa null', tone: 'vio' }, { name: 'TEMPDIR', desc: 'zapis plików roboczych', tag: 'może zniknąć', tone: 'net' }, { name: 'katalog z ustawień', desc: 'zdjęcia i faktury klientów', tag: 'trwałe', tone: 'host' }], note: 'Klient nie pobierze niczego z WEB-INF.' }] },
  ],
};
