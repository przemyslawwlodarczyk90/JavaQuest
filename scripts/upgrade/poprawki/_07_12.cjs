// 07/12 ServletConfig: rejestracje, init(), sprawdzanie wartosci, zrodla ustawien, tajemnice
const { imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, wciecie } = require('./_07_wspolne.cjs');
const TM = 'util.TreeMap', WR = 'org.apache.catalina.Wrapper', SE = 'jakarta.servlet.ServletException', CFG = 'jakarta.servlet.ServletConfig', CTX = 'jakarta.servlet.ServletContext';
const COL = 'util.Collections', OPT = 'util.Optional', SET = 'util.Set';
const UTF = 'response.setContentType("text/plain;charset=UTF-8");\n';
const get = (n, b, pola) => KL(n, (pola ? pola + '\n\n' : '') + metoda('doGet', b));
const init = (b, r = 'ServletException') => metoda0('public void init()' + (r ? ' throws ' + r : ''), b);
const metoda0 = (naglowek, b) => `@Override\n${naglowek} {\n${wciecie(b, 4)}\n}`;
const REG = `// jedna rejestracja: adres, obiekt serwletu i jego własne parametry
static void register(Server server, String path, HttpServlet servlet, Map<String, String> parameters) {
    Wrapper wrapper = Tomcat.addServlet(server.context, path, servlet);
    parameters.forEach(wrapper::addInitParameter);
    server.context.addServletMappingDecoded(path, path);
}

`;
const R_IMP = [...S_IMP, WR, MAP];
// atrapa ServletConfig do testu bez Tomcata
const FAKE = `record FakeConfig(Map<String, String> parameters) implements ServletConfig {
    @Override
    public String getServletName() {
        return "test";
    }

    @Override
    public ServletContext getServletContext() {
        return null; // tutaj niepotrzebny
    }

    @Override
    public String getInitParameter(String name) {
        return parameters.get(name);
    }

    @Override
    public Enumeration<String> getInitParameterNames() {
        return Collections.enumeration(parameters.keySet());
    }
}

`;
const F_IMP = [CFG, CTX, MAP, COL, 'util.Enumeration'];
// pytania: parametry w adnotacji, a sprawdzarka rejestruje je tak samo
const PI = (p, kod) => {
  const a = Object.entries(p).map(([k, v]) => `@WebInitParam(name = "${k}", value = "${v}")`);
  const ann = `@WebServlet(urlPatterns = "/a", initParams = ${a.length === 1 ? a[0] : '{\n    ' + a.join(',\n    ') + '\n}'})\n`;
  return kod.replace('// adres: /a\n', a.length ? ann : '@WebServlet("/a")\n');
};
const SP = (p, o = {}) => ({ z: ['GET /a'], ...o, map: {}, przed: 'Wrapper w = Tomcat.addServlet(context, "Page", new PageServlet());\n' + Object.entries(p).map(([k, v]) => `w.addInitParameter("${k}", "${v}");\n`).join('') + (o.przed || '') + 'context.addServletMappingDecoded("/a", "Page");' });
const QP = (l, q, opts, w, p, kod, o) => Q(l, q, opts, w, PI(p, kod), SP(p, o));
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sieć ma sklepy w Krakowie i Gdańsku. Strona jest ta sama, tylko miasto, telefon i limit produktów są inne. Czy trzeba pisać dwa serwlety? Nie. Napiszesz jeden i podasz mu ustawienia z zewnątrz. Nauczysz się też sprawdzać te ustawienia, zanim przyjdzie pierwszy klient.' },
    { naglowek: 'Czym jest ServletConfig', nowyNaglowek: 'Ustawienia jednego serwletu', tekst: '`ServletConfig` to nazwa serwletu i jego parametry startowe: pary tekst–tekst. Podaje się je przy rejestracji, a nie w żądaniu. Serwlet odczyta je przez `getInitParameter("miasto")`. Inny serwlet ich nie zobaczy, nawet jeśli jest z tej samej klasy.' },
    { naglowek: 'ServletConfig jak indywidualna instrukcja obsługi maszyny', nowyNaglowek: 'Kartka przyklejona do ekspresu', tekst: 'W dwóch kawiarniach stoi ten sam ekspres. Na każdym wisi inna kartka: „kawa 40 ml” i „kawa 60 ml”. Obsługa czyta kartkę rano, przed otwarciem. Klient nie może jej zmienić swoim zamówieniem. Zmiana kartki w Gdańsku nic nie robi w Krakowie.' },
    { naglowek: 'ServletConfig vs ServletContext — kluczowe rozróżnienie', nowyNaglowek: 'Jedna klasa, dwie rejestracje', tekst: 'Każda rejestracja ma własny obiekt i własną kartkę:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'ShopServlet zarejestrowany dwa razy',
      alt: 'Rejestracja krakow pod adresem /krakow ma miasto Kraków i limit 5. Rejestracja gdansk ma miasto Gdańsk i limit 20. ServletContext jest wspólny dla obu, z nazwą sieci.',
      rows: [{ name: '/krakow', desc: 'miasto=Kraków, limit=5', tag: 'ServletConfig', tone: 'net' }, { name: '/gdansk', desc: 'miasto=Gdańsk, limit=20', tag: 'ServletConfig', tone: 'ok' }, { name: 'cała aplikacja', desc: 'siec=Buty Ali', tag: 'ServletContext', tone: 'vio' }], note: 'Ustawienie wspólne wpisz raz, a różne przy każdej rejestracji.' }] } },
    { naglowek: 'Ustawianie parametrów w embedded Tomcat', nowyNaglowek: 'Praktyka: rejestracja', tekst: '`addServlet()` oddaje `Wrapper`. To na nim ustawiasz parametry, przed startem:', kod: `Wrapper krakow = Tomcat.addServlet(context, "krakow", new ShopServlet());
krakow.addInitParameter("miasto", "Kraków");
krakow.addInitParameter("limit", "5");              // zawsze tekst, nawet dla liczby
context.addServletMappingDecoded("/krakow", "krakow");

Wrapper gdansk = Tomcat.addServlet(context, "gdansk", new ShopServlet());   // nowy obiekt!
gdansk.addInitParameter("miasto", "Gdańsk");
gdansk.addInitParameter("limit", "20");
context.addServletMappingDecoded("/gdansk", "gdansk");` },
    { naglowek: 'Odczyt w serwlecie — dwa równoważne sposoby', nowyNaglowek: 'Praktyka: odczyt w init()', tekst: 'Odczytaj i sprawdź raz, a potem używaj gotowych pól:', kod: `class ShopServlet extends HttpServlet {
    private String city;
    private int limit;

    @Override
    public void init() throws ServletException {
        city = getInitParameter("miasto");                 // skrót od getServletConfig().getInitParameter()
        if (city == null || city.isBlank()) throw new ServletException("brak parametru miasto");
        try {
            limit = Integer.parseInt(getInitParameter("limit"));
        } catch (NumberFormatException e) {                 // także dla null
            throw new ServletException("limit musi być liczbą", e);
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print(city + ", pokazujemy " + limit);
    }
}` },
    { naglowek: 'Jak dodać parametr konfiguracyjny do serwletu', nowyNaglowek: 'Kiedy parametry są dostępne?', tekst: 'Konstruktor jest za wcześnie:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Od rejestracji do żądania',
      alt: 'Rejestracja zapisuje parametry. Konstruktor jeszcze ich nie widzi. init dostaje ServletConfig i sprawdza wartości. Żądania używają gotowych pól.',
      steps: [{ code: 'rejestracja', lines: ['nazwa, adres', 'i parametry'], tone: 'net' }, { code: 'konstruktor', lines: ['parametrów', 'jeszcze brak'], tone: 'no' }, { code: 'init()', lines: ['odczyt', 'i sprawdzenie'], tone: 'ok' }, { code: 'doGet()', lines: ['gotowe pola', 'wiele wątków'], tone: 'vio' }], note: 'init() działa raz na rejestrację, a doGet() przy każdym żądaniu.' }] } },
    { naglowek: 'Deklaracja w web.xml (prawdziwa aplikacja)', nowyNaglowek: 'Zapis w pliku web.xml', tekst: 'W zwykłej aplikacji parametry zapisuje się w `web.xml`: wewnątrz `<servlet>` dodaj `<init-param>` z `<param-name>` i `<param-value>`. Można też użyć adnotacji `@WebServlet(initParams = …)`. Wartość z `web.xml` wygrywa z adnotacją, więc zmienisz ją bez ponownej kompilacji.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Spring: `DispatcherServlet` dostaje w parametrze `contextConfigLocation` położenie ustawień.\n- Tomcat: jego serwlet plików ma parametry `listings` i `readonly`.\n- Filtry mają bliźniaczy `FilterConfig`.\n- W Spring Boot podobną rolę pełni `application.properties`.' },
    { naglowek: 'Pułapka: mylenie ServletConfig z ServletContext', nowyNaglowek: 'Pułapki', tekst: '- `getInitParameter()` w konstruktorze: `NullPointerException`.\n- `init(ServletConfig config)` bez `super.init(config)`: potem wszystko zwraca wyjątek.\n- Ten sam obiekt w dwóch rejestracjach: druga kartka zakrywa pierwszą.\n- `Boolean.parseBoolean("tak")` daje `false`, bez ostrzeżenia.\n- Literówka w nazwie daje `null`, a nie błąd.\n- Hasło w `web.xml` trafia do repozytorium.' },
    { naglowek: 'Zakładanie, że ServletConfig jest współdzielony', nowyNaglowek: 'Źle: za wcześnie, za późno, po cichu', tekst: 'Każda z tych linii popsuje coś innego:', kod: `class ShopServlet extends HttpServlet {
    private final String city = getInitParameter("miasto");       // za wcześnie: NullPointerException

    @Override
    public void init(ServletConfig config) {                      // brak super.init(config)
        System.out.println("start");
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        int limit = Integer.parseInt(getInitParameter("limti"));  // literówka wyjdzie dopiero u klienta
    }
}

ShopServlet one = new ShopServlet();
Tomcat.addServlet(context, "krakow", one);
Tomcat.addServlet(context, "gdansk", one);                        // wspólny obiekt, więc wspólne pola` },
    { naglowek: 'Naprawa: ServletContext dla danych faktycznie współdzielonych', nowyNaglowek: 'Dobrze: osobny obiekt i sprawdzenie przy starcie', tekst: 'Zły parametr zatrzyma uruchomienie, a nie klienta:', kod: `class ShopServlet extends HttpServlet {
    private String city;
    private int limit;

    @Override
    public void init() throws ServletException {
        city = required("miasto");
        limit = number("limit", 10, 1, 100);                      // wartość domyślna i granice
    }

    private String required(String name) throws ServletException {
        String value = getInitParameter(name);
        if (value == null || value.isBlank()) throw new ServletException(getServletName() + ": brak parametru " + name);
        return value.strip();
    }

    private int number(String name, int byDefault, int min, int max) throws ServletException {
        String value = getInitParameter(name);
        if (value == null) return byDefault;
        try {
            int number = Integer.parseInt(value.strip());
            if (number >= min && number <= max) return number;
        } catch (NumberFormatException e) {
            // wspólny komunikat poniżej
        }
        throw new ServletException(getServletName() + ": " + name + " ma być od " + min + " do " + max + ", jest " + value);
    }
}

wrapper.setLoadOnStartup(1);                                      // init() przy starcie, a nie u klienta` },
    { naglowek: 'Katalog metod: ServletConfig i Wrapper (embedded Tomcat)', nowyNaglowek: 'Ściąga', tekst: 'Odczyt i trzy sposoby zapisu:', kod: `getInitParameter("limit")             // String albo null
getInitParameterNames()               // Enumeration<String>
getServletName()                      // nazwa rejestracji
getServletConfig()                    // cały obiekt
getServletContext().getInitParameter("siec")   // parametr całej aplikacji

// embedded Tomcat
Wrapper wrapper = Tomcat.addServlet(context, "krakow", new ShopServlet());
wrapper.addInitParameter("limit", "5");
wrapper.setLoadOnStartup(1);

// adnotacja
@WebServlet(urlPatterns = "/krakow", loadOnStartup = 1,
        initParams = @WebInitParam(name = "limit", value = "5"))

<!-- web.xml -->
<servlet>
  <servlet-name>krakow</servlet-name>
  <servlet-class>sklep.ShopServlet</servlet-class>
  <init-param>
    <param-name>limit</param-name>
    <param-value>5</param-value>
  </init-param>
  <load-on-startup>1</load-on-startup>
</servlet>` },
    { naglowek: 'Kiedy ServletConfig, a kiedy ServletContext', nowyNaglowek: 'Co wybrać?', tekst: '- Różne dla każdej rejestracji: `ServletConfig`.\n- Wspólne dla aplikacji, np. nazwa firmy: `ServletContext`.\n- Hasło, klucz: zmienna środowiskowa lub sejf haseł.\n- Zmieniane w trakcie pracy, np. cena: baza danych.\n- Wybór klienta, np. liczba na stronę: parametr żądania, ale z limitem z ustawień.' },
    { naglowek: 'Podsumowanie', tekst: 'Jedna klasa może pracować w wielu rolach, jeśli ustawienia dostaje z zewnątrz. Parametr to zawsze tekst albo `null`. Odczytaj go w `init()`, zamień na właściwy typ, sprawdź i dopiero wtedy przyjmuj klientów.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zarejestruj jeden ShopServlet jako sklep w Krakowie i w Gdańsku. Każdy ma własne miasto i telefon. Zmiana jednego nie rusza drugiego.', hint: 'Dwa razy new ShopServlet(). Parametry ustaw na Wrapperze zwróconym przez addServlet().', solution: imp(...R_IMP) + SERWER + REG + get('ShopServlet', UTF + 'response.getWriter().print(city + ", tel. " + phone);', `private String city;
private String phone;

` + init(`city = getInitParameter("miasto");
phone = getInitParameter("telefon");`, '')) + main(`try (Server server = new Server()) {
    register(server, "/krakow", new ShopServlet(), Map.of("miasto", "Kraków", "telefon", "12 000 00 00"));
    register(server, "/gdansk", new ShopServlet(), Map.of("miasto", "Gdańsk", "telefon", "58 000 00 00"));
    server.start();
    System.out.println(server.get("/krakow")); // Kraków, tel. 12 000 00 00
    System.out.println(server.get("/gdansk")); // Gdańsk, tel. 58 000 00 00
}`) },
    2: { prompt: 'Sprawdź, gdzie parametr jest dostępny: w konstruktorze, w init() i w doGet(). Złap wyjątek w konstruktorze i opisz go własnymi słowami.', hint: 'Serwer najpierw tworzy obiekt, a dopiero potem woła init(config).', solution: imp(...R_IMP) + SERWER + REG + get('StagesServlet', `System.out.println("doGet: " + getInitParameter("miasto"));`, `StagesServlet() {
    try {
        System.out.println("konstruktor: " + getInitParameter("miasto"));
    } catch (NullPointerException e) {
        System.out.println("konstruktor: nie ma jeszcze ServletConfig");
    }
}

` + init('System.out.println("init: " + getInitParameter("miasto"));', '')) + main(`try (Server server = new Server()) {
    register(server, "/", new StagesServlet(), Map.of("miasto", "Gdynia"));
    server.start();
    server.get("/");
}
// konstruktor: nie ma jeszcze ServletConfig; init: Gdynia; doGet: Gdynia`) },
    3: { prompt: 'Napisz number(config, nazwa, domyślna, min, max). Sprawdź: brak, „20”, „ 20 ”, „abc”, „0”, „9999999999”. Błąd ma podać nazwę i wartość.', hint: 'Brak to wartość domyślna, ale zła wartość to wyjątek. NumberFormatException obejmuje też za dużą liczbę.', solution: imp(...F_IMP, SE) + FAKE + `static int number(ServletConfig config, String name, int byDefault, int min, int max) throws ServletException {
    String value = config.getInitParameter(name);
    if (value == null) return byDefault;
    try {
        int number = Integer.parseInt(value.strip());
        if (number >= min && number <= max) return number;
    } catch (NumberFormatException e) {
        // komunikat poniżej jest wspólny
    }
    throw new ServletException(name + " ma być od " + min + " do " + max + ", jest [" + value + "]");
}

` + main(`System.out.println("brak: " + number(new FakeConfig(Map.of()), "limit", 10, 1, 100));
for (String value : new String[]{"20", " 20 ", "abc", "0", "9999999999"}) {
    try {
        System.out.println("[" + value + "]: " + number(new FakeConfig(Map.of("limit", value)), "limit", 10, 1, 100));
    } catch (ServletException e) {
        System.out.println(e.getMessage());
    }
}
// 10, 20, 20, a potem trzy komunikaty. Cicha zamiana „abc” na 10 ukryłaby pomyłkę na miesiące.`) },
    4: { prompt: 'Pokaż, że Boolean.parseBoolean() gubi „tak”, „1” i „yes”. Napisz flag(tekst, domyślna) z listą dozwolonych słów i błędem dla reszty.', hint: 'switch na value.strip().toLowerCase(Locale.ROOT).', solution: imp('util.Locale') + `static boolean flag(String name, String value, boolean byDefault) {
    if (value == null) return byDefault;
    return switch (value.strip().toLowerCase(Locale.ROOT)) {
        case "true", "tak", "yes", "1" -> true;
        case "false", "nie", "no", "0" -> false;
        default -> throw new IllegalArgumentException(name + ": wpisz tak albo nie, a nie [" + value + "]");
    };
}

` + main(`for (String value : new String[]{"true", "TAK", "1", "nie", null, "ture"}) {
    String result;
    try {
        result = String.valueOf(flag("promocja", value, false));
    } catch (IllegalArgumentException e) {
        result = e.getMessage();
    }
    System.out.println(value + ": parseBoolean " + Boolean.parseBoolean(value) + ", flag " + result);
}
// TAK i 1: parseBoolean false, flag true; „ture”: parseBoolean false, flag zgłasza literówkę`, '') },
    5: { prompt: 'Zatrzymaj start aplikacji, gdy serwlet nie ma wymaganego parametru. Porównaj z domyślnym zachowaniem, w którym błąd zobaczy dopiero klient.', hint: 'wrapper.setLoadOnStartup(1) i ((StandardContext) context).setFailCtxIfServletStartFails(true). Stan podaje context.getState().', solution: imp(...S_IMP, WR, SE, 'org.apache.catalina.core.StandardContext') + SERWER + get('ShopServlet', 'response.getWriter().print("ok");', init('if (getInitParameter("miasto") == null) throw new ServletException("brak parametru miasto");')) + main(`for (boolean strict : new boolean[]{false, true}) {
    try (Server server = new Server()) {
        Wrapper wrapper = Tomcat.addServlet(server.context, "sklep", new ShopServlet()); // celowo bez parametru
        server.context.addServletMappingDecoded("/", "sklep");
        if (strict) {
            wrapper.setLoadOnStartup(1); // init() od razu przy starcie
            ((StandardContext) server.context).setFailCtxIfServletStartFails(true);
        }
        server.start();
        System.out.println((strict ? "surowo" : "domyślnie") + ": aplikacja działa " + server.context.getState().isAvailable()
                + ", klient dostaje " + server.send("GET", "/").statusCode());
    }
}
// domyślnie: true i 500 u klienta; surowo: false i 404, bo aplikacja w ogóle nie ruszyła
// Wdrożenie z takim błędem zatrzyma się samo, zanim ktokolwiek je zobaczy.`) },
    6: { prompt: 'Zarejestruj ten sam obiekt serwletu pod dwiema nazwami z różnymi miastami. Pokaż, co widać pod /krakow przed i po wejściu na /gdansk. Napraw.', hint: 'Drugie init() nadpisuje pola i ServletConfig. Każda rejestracja potrzebuje własnego new.', solution: imp(...R_IMP) + SERWER + REG + get('ShopServlet', 'response.getWriter().print(city);', 'private String city;\n\n' + init('city = getInitParameter("miasto");', '')) + main(`for (boolean fixed : new boolean[]{false, true}) {
    ShopServlet first = new ShopServlet(), second = fixed ? new ShopServlet() : first;
    try (Server server = new Server()) {
        register(server, "/krakow", first, Map.of("miasto", "Krakow"));
        register(server, "/gdansk", second, Map.of("miasto", "Gdansk"));
        server.start();
        System.out.println((fixed ? "dwa obiekty: " : "jeden obiekt: ") + server.get("/krakow") + ", " + server.get("/gdansk") + ", " + server.get("/krakow"));
    }
}
// jeden obiekt: Krakow, Gdansk, Gdansk; dwa obiekty: Krakow, Gdansk, Krakow`) },
    7: { prompt: 'Nadpisz init(ServletConfig config) bez super.init(config) i zobacz, co się psuje w doGet(). Pokaż dwie poprawne wersje.', hint: 'GenericServlet zapisuje config w swoim init(config). Prostsza naprawa: nadpisz init() bez parametru.', solution: imp(...R_IMP, CFG, SE) + SERWER + REG + get('BrokenServlet', 'response.getWriter().print(getInitParameter("miasto"));', metoda0('public void init(ServletConfig config)', 'System.out.println("mam " + config.getInitParameter("miasto") + ", ale nikt tego nie zapisał");')) + get('SuperServlet', 'response.getWriter().print(getInitParameter("miasto"));', metoda0('public void init(ServletConfig config) throws ServletException', 'super.init(config); // zawsze w pierwszej linii')) + get('SimpleServlet', 'response.getWriter().print(getInitParameter("miasto"));', init('log("gotowy " + getServletName()); // config już jest zapisany', '')) + main(`try (Server server = new Server()) {
    register(server, "/zle", new BrokenServlet(), Map.of("miasto", "Radom"));
    register(server, "/super", new SuperServlet(), Map.of("miasto", "Radom"));
    register(server, "/proste", new SimpleServlet(), Map.of("miasto", "Radom"));
    server.start();
    for (String path : new String[]{"/zle", "/super", "/proste"}) System.out.println(path + ": " + server.send("GET", path).statusCode());
}
// mam Radom, ale nikt tego nie zapisał; /zle: 500; /super: 200; /proste: 200`) },
    8: { prompt: 'Rozróżnij brak parametru, pusty tekst i same spacje. Napisz text(config, nazwa, domyślna), która zgłasza pustą wartość, a dla braku daje domyślną.', hint: 'null oznacza brak. isBlank() łapie "" i spacje.', solution: imp(...F_IMP, LI) + FAKE + `static String text(ServletConfig config, String name, String byDefault) {
    String value = config.getInitParameter(name);
    if (value == null) return byDefault; // nikt nic nie wpisał
    if (value.isBlank()) throw new IllegalArgumentException(name + " jest wpisane, ale puste"); // ktoś zapomniał dokończyć
    return value.strip();
}

` + main(`List<Map<String, String>> cases = List.of(Map.of(), Map.of("tytul", ""), Map.of("tytul", "   "), Map.of("tytul", " Buty Ali "));
for (Map<String, String> parameters : cases) {
    try {
        System.out.println(parameters + " -> [" + text(new FakeConfig(parameters), "tytul", "Sklep") + "]");
    } catch (IllegalArgumentException e) {
        System.out.println(parameters + " -> " + e.getMessage());
    }
}
// [Sklep], błąd, błąd, [Buty Ali]`, '') },
    9: { prompt: 'Odczytaj listę języków z „pl, en,,DE , pl”: bez pustych, spacji i powtórek, małymi literami. Nieznany język ma zatrzymać start.', hint: 'split(","), strip(), filter(), a potem LinkedHashSet, by zachować kolejność.', solution: imp(LI, SET, 'util.LinkedHashSet', 'util.Locale') + `static final Set<String> KNOWN = Set.of("pl", "en", "de");

static Set<String> languages(String value) {
    Set<String> languages = new LinkedHashSet<>();
    for (String part : value.split(",")) {
        String language = part.strip().toLowerCase(Locale.ROOT);
        if (language.isEmpty()) continue;
        if (!KNOWN.contains(language)) throw new IllegalArgumentException("nieznany język: " + language);
        languages.add(language);
    }
    if (languages.isEmpty()) throw new IllegalArgumentException("podaj choć jeden język");
    return languages;
}

` + main(`for (String value : List.of("pl, en,,DE , pl", "en", "pl,xx", " , ")) {
    try {
        System.out.println("[" + value + "] " + languages(value));
    } catch (IllegalArgumentException e) {
        System.out.println("[" + value + "] " + e.getMessage());
    }
}
// [pl, en, de]; [en]; nieznany język: xx; podaj choć jeden język`, '') },
    10: { prompt: 'Szukaj ustawienia po kolei: parametr serwletu, parametr aplikacji, wartość domyślna. Pokaż, skąd przyszła wartość dla trzech nazw.', hint: 'server.context.addParameter() ustawia parametr całej aplikacji. Czytasz go przez getServletContext().getInitParameter().', solution: imp(...R_IMP) + SERWER + REG + KL('SettingsServlet', `private String setting(String name, String byDefault) {
    String own = getInitParameter(name);
    if (own != null) return own + " (serwlet)";
    String shared = getServletContext().getInitParameter(name);
    return shared != null ? shared + " (aplikacja)" : byDefault + " (domyslna)";
}

` + metoda('doGet', 'response.getWriter().print(setting("waluta", "PLN") + ", " + setting("siec", "Sklep") + ", " + setting("limit", "10"));')) + main(`try (Server server = new Server()) {
    server.context.addParameter("waluta", "PLN");
    server.context.addParameter("siec", "Buty Ali");
    register(server, "/krakow", new SettingsServlet(), Map.of());
    register(server, "/praga", new SettingsServlet(), Map.of("waluta", "CZK"));
    server.start();
    System.out.println(server.get("/krakow")); // PLN (aplikacja), Buty Ali (aplikacja), 10 (domyslna)
    System.out.println(server.get("/praga")); // CZK (serwlet), Buty Ali (aplikacja), 10 (domyslna)
}
// Wspólne wpisujesz raz, a wyjątki tylko tam, gdzie trzeba.`) },
    11: { prompt: 'Klient wysyła /produkty?limit=500, a parametr startowy to limit=20. Pokaż różnicę między getParameter() i getInitParameter() i nie pozwól przekroczyć 20.', hint: 'Math.min(). Zły tekst od klienta to 400, a zły w ustawieniach to błąd startu.', solution: imp(...R_IMP) + SERWER + REG + get('ProductsServlet', `String wanted = request.getParameter("limit"); // od klienta, za każdym razem inny
if (wanted != null && !wanted.matches("[1-9][0-9]{0,8}")) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
int count = wanted == null ? 10 : Math.min(Integer.parseInt(wanted), max);
response.getWriter().print(count);`, 'private int max; // z ustawień, klient go nie zmieni\n\n' + init('max = Integer.parseInt(getInitParameter("limit"));', '')) + main(`try (Server server = new Server()) {
    register(server, "/produkty", new ProductsServlet(), Map.of("limit", "20"));
    server.start();
    for (String query : new String[]{"", "?limit=5", "?limit=500", "?limit=abc"}) {
        HttpResponse<String> response = server.send("GET", "/produkty" + query);
        System.out.println("[" + query + "] " + response.statusCode() + (response.statusCode() == 200 ? " " + response.body() : ""));
    }
}
// 200 10; 200 5; 200 20; 400`) },
    12: { prompt: 'Zbierz ustawienia w rekordzie ShopConfig z metodą from(ServletConfig). Przetestuj go bez uruchamiania Tomcata: dobry zestaw i dwa złe.', hint: 'Napisz małą atrapę ServletConfig na mapie. Sprawdzanie zakresów umieść w konstruktorze rekordu.', solution: imp(...F_IMP, LI) + FAKE + `record ShopConfig(String city, int limit, boolean readOnly) {
    ShopConfig {
        if (city == null || city.isBlank()) throw new IllegalArgumentException("miasto jest wymagane");
        if (limit < 1 || limit > 100) throw new IllegalArgumentException("limit poza 1-100: " + limit);
    }

    static ShopConfig from(ServletConfig config) {
        String limit = config.getInitParameter("limit");
        return new ShopConfig(config.getInitParameter("miasto"), limit == null ? 10 : Integer.parseInt(limit), "true".equals(config.getInitParameter("tylkoOdczyt")));
    }
}

` + main(`List<Map<String, String>> cases = List.of(Map.of("miasto", "Krosno"), Map.of("miasto", "Krosno", "limit", "500"), Map.of("limit", "5"));
for (Map<String, String> parameters : cases) {
    try {
        System.out.println(ShopConfig.from(new FakeConfig(parameters)));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
// ShopConfig[city=Krosno, limit=10, readOnly=false]; limit poza 1-100: 500; miasto jest wymagane`, '') },
    13: { prompt: 'Wypisz wszystkie parametry serwletu na stronie diagnostycznej, alfabetycznie, ale zamaskuj hasła i klucze.', hint: 'Collections.list(getInitParameterNames()). Maskuj po nazwie: haslo, klucz, token.', solution: imp(...R_IMP, COL, 'util.List', 'util.Locale') + SERWER + REG + get('DebugServlet', `List<String> names = Collections.list(getInitParameterNames());
Collections.sort(names); // kolejność z serwera nie jest zapewniona
for (String name : names) {
    boolean secret = name.toLowerCase(Locale.ROOT).matches(".*(haslo|klucz|token).*");
    response.getWriter().println(name + " = " + (secret ? "***" : getInitParameter(name)));
}`) + main(`try (Server server = new Server()) {
    register(server, "/diagnostyka", new DebugServlet(), Map.of("miasto", "Opole", "limit", "5", "hasloBazy", "kot", "apiKlucz", "k7"));
    server.start();
    System.out.print(server.get("/diagnostyka"));
}
// apiKlucz = ***, hasloBazy = ***, limit = 5, miasto = Opole
// Najlepiej, by haseł w parametrach w ogóle nie było. Trzymaj je w zmiennych środowiskowych.`) },
    14: { prompt: 'Wykryj literówki: serwlet zna „miasto” i „limit”, a ktoś wpisał „limti”. Zatrzymaj start i podpowiedz najbliższą nazwę.', hint: 'Porównaj nazwy z zestawem znanych. Podobieństwo policz odległością Levenshteina.', solution: imp(...F_IMP, LI) + FAKE + `static int distance(String a, String b) { // ile liter trzeba dodać, usunąć lub zmienić
    int[] previous = new int[b.length() + 1];
    for (int j = 0; j <= b.length(); j++) previous[j] = j;
    for (int i = 1; i <= a.length(); i++) {
        int[] current = new int[b.length() + 1];
        current[0] = i;
        for (int j = 1; j <= b.length(); j++) {
            int change = previous[j - 1] + (a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1);
            current[j] = Math.min(change, Math.min(previous[j], current[j - 1]) + 1);
        }
        previous = current;
    }
    return previous[b.length()];
}

static void checkNames(ServletConfig config, List<String> known) {
    for (String name : Collections.list(config.getInitParameterNames())) {
        if (known.contains(name)) continue;
        String closest = known.stream().min((a, b) -> distance(name, a) - distance(name, b)).orElseThrow();
        throw new IllegalArgumentException("nieznany parametr " + name + (distance(name, closest) <= 2 ? ", czy chodziło o " + closest + "?" : ""));
    }
}

` + main(`for (String name : new String[]{"limit", "limti", "Miasto", "kolor"}) {
    try {
        checkNames(new FakeConfig(Map.of(name, "5")), List.of("miasto", "limit"));
        System.out.println(name + ": dobrze");
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
// limit: dobrze; limti -> limit?; Miasto -> miasto?; kolor: bez podpowiedzi`, '') },
    15: { prompt: 'Tryb „tylko do odczytu” z parametru: POST dostaje 405 z nagłówkiem Allow, a GET działa. Druga rejestracja tej samej klasy pozwala zapisywać.', hint: 'Sprawdź pole readOnly na początku doPost(). Allow: GET, HEAD.', solution: imp(...R_IMP, 'util.concurrent.atomic.AtomicInteger') + SERWER + REG + KL('StockServlet', `private final AtomicInteger stock = new AtomicInteger(5);
private boolean readOnly;

` + init('readOnly = "true".equals(getInitParameter("tylkoOdczyt"));', '') + '\n\n' + metoda('doGet', 'response.getWriter().print(stock);') + '\n\n' + metoda('doPost', `if (readOnly) {
    response.setHeader("Allow", "GET, HEAD");
    response.sendError(HttpServletResponse.SC_METHOD_NOT_ALLOWED);
    return;
}
response.getWriter().print(stock.incrementAndGet());`)) + main(`try (Server server = new Server()) {
    register(server, "/publiczny", new StockServlet(), Map.of("tylkoOdczyt", "true"));
    register(server, "/magazyn", new StockServlet(), Map.of());
    server.start();
    for (String path : new String[]{"/publiczny", "/magazyn"}) {
        HttpResponse<String> post = server.send("POST", path);
        System.out.println(path + ": POST " + post.statusCode() + " " + post.headers().firstValue("Allow").orElse("-") + ", GET " + server.get(path));
    }
}
// /publiczny: POST 405 GET, HEAD, GET 5; /magazyn: POST 200 -, GET 6
// Każda rejestracja ma też własny licznik, bo to osobny obiekt. Wspólny stan trzymaj w bazie.`) },
    16: { prompt: 'Przerwa techniczna ustawiana parametrem: gdy „przerwaMinut” ma wartość, odpowiadaj 503 z Retry-After w sekundach. Bez parametru działaj normalnie.', hint: 'Duration.ofMinutes().toSeconds().', solution: imp(...R_IMP, 'time.Duration') + SERWER + REG + get('ShopServlet', `if (breakTime != null) {
    response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
    response.setHeader("Retry-After", String.valueOf(breakTime.toSeconds()));
    response.getWriter().print("wracamy za " + breakTime.toMinutes() + " min");
    return;
}
response.getWriter().print("sklep");`, 'private Duration breakTime; // null: nie ma przerwy\n\n' + init(`String minutes = getInitParameter("przerwaMinut");
if (minutes != null) breakTime = Duration.ofMinutes(Long.parseLong(minutes));`, '')) + main(`try (Server server = new Server()) {
    register(server, "/stary", new ShopServlet(), Map.of("przerwaMinut", "15"));
    register(server, "/nowy", new ShopServlet(), Map.of());
    server.start();
    for (String path : new String[]{"/stary", "/nowy"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + ": " + response.statusCode() + " " + response.headers().firstValue("Retry-After").orElse("-") + " " + response.body());
    }
}
// /stary: 503 900 wracamy za 15 min; /nowy: 200 - sklep
// Zmiana parametru wymaga restartu. Jeśli przerwę włączasz często, trzymaj ją w bazie lub pliku.`) },
    17: { prompt: 'Zmień parametr na działającym serwerze przez wrapper.addInitParameter(). Sprawdź pole ustawione w init() i odczyt na żywo. Potem uruchom serwer od nowa.', hint: 'Pole zapisane w init() nie wie o zmianie. Nie opieraj się na odczycie na żywo: to szczegół Tomcata.', solution: imp(...S_IMP, WR) + SERWER + get('ShopServlet', 'response.getWriter().print(limit);', 'private String limit;\n\n' + init('limit = getInitParameter("limit"); // raz, przy starcie', '')) + `static Server shop(String limit) throws IOException, LifecycleException {
    Server server = new Server();
    Wrapper wrapper = Tomcat.addServlet(server.context, "sklep", new ShopServlet());
    wrapper.addInitParameter("limit", limit);
    server.context.addServletMappingDecoded("/", "sklep");
    return server.start();
}

` + main(`try (Server server = shop("5")) {
    System.out.println("start: " + server.get("/")); // 5
    ((Wrapper) server.context.findChild("sklep")).addInitParameter("limit", "50");
    System.out.println("po zmianie: " + server.get("/")); // nadal 5
}
try (Server server = shop("50")) {
    System.out.println("po restarcie: " + server.get("/")); // 50
}`) },
    18: { prompt: 'Zarejestruj serwlet przez ServletContext.addServlet() i sprawdź, co zwraca setInitParameter() przy powtórzonej nazwie. Która wartość zostaje?', hint: 'Użyj context.addServletContainerInitializer(). Metoda zwraca boolean, a w Wrapperze druga wartość zastępuje pierwszą.', solution: imp(...S_IMP, WR, SET, 'jakarta.servlet.ServletRegistration') + SERWER + get('LimitServlet', 'response.getWriter().print(getInitParameter("limit"));') + main(`try (Server server = new Server()) {
    server.context.addServletContainerInitializer((classes, context) -> { // tak samo dodaje serwlety Spring
        ServletRegistration.Dynamic registration = context.addServlet("standard", new LimitServlet());
        System.out.println("pierwszy zapis: " + registration.setInitParameter("limit", "5")); // true
        System.out.println("drugi zapis: " + registration.setInitParameter("limit", "50")); // false
        registration.addMapping("/standard");
    }, Set.of());
    Wrapper wrapper = Tomcat.addServlet(server.context, "tomcat", new LimitServlet());
    wrapper.addInitParameter("limit", "5");
    wrapper.addInitParameter("limit", "50");
    server.context.addServletMappingDecoded("/tomcat", "tomcat");
    server.start();
    System.out.println("standard: " + server.get("/standard") + ", Wrapper: " + server.get("/tomcat")); // 5, 50
}
// Sprawdzaj wynik setInitParameter(), bo false oznacza, że Twoja wartość została pominięta.`) },
    19: { prompt: 'Wyczytaj parametry serwletu „krakow” z tekstu web.xml do mapy i zarejestruj nimi serwlet. Drugi serwlet w pliku ma nie przeszkadzać.', hint: 'DocumentBuilderFactory, getElementsByTagName(). Wyłącz DOCTYPE, bo plik XML może sięgać po inne pliki.', solution: imp(...R_IMP, TM, 'io.ByteArrayInputStream', 'nio.charset.StandardCharsets', 'javax.xml.parsers.DocumentBuilderFactory', 'org.w3c.dom.Element', 'org.w3c.dom.NodeList') + SERWER + REG + `static final String WEB_XML = """
        <web-app>
          <servlet><servlet-name>gdansk</servlet-name>
            <init-param><param-name>limit</param-name><param-value>20</param-value></init-param></servlet>
          <servlet><servlet-name>krakow</servlet-name>
            <init-param><param-name>limit</param-name><param-value>5</param-value></init-param>
            <init-param><param-name>miasto</param-name><param-value> Krakow </param-value></init-param></servlet>
        </web-app>""";

static String text(Element parent, String tag) {
    return parent.getElementsByTagName(tag).item(0).getTextContent().strip();
}

static Map<String, String> parameters(String xml, String servletName) throws Exception {
    DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
    factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    NodeList servlets = factory.newDocumentBuilder().parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8))).getElementsByTagName("servlet");
    for (int i = 0; i < servlets.getLength(); i++) {
        Element servlet = (Element) servlets.item(i);
        if (!text(servlet, "servlet-name").equals(servletName)) continue;
        Map<String, String> result = new TreeMap<>();
        NodeList items = servlet.getElementsByTagName("init-param");
        for (int j = 0; j < items.getLength(); j++) result.put(text((Element) items.item(j), "param-name"), text((Element) items.item(j), "param-value"));
        return result;
    }
    throw new IllegalArgumentException("nie ma serwletu " + servletName);
}

` + get('ShopServlet', 'response.getWriter().print(getInitParameter("miasto") + " " + getInitParameter("limit"));') + main(`Map<String, String> parameters = parameters(WEB_XML, "krakow");
System.out.println(parameters); // {limit=5, miasto=Krakow}
try (Server server = new Server()) {
    register(server, "/krakow", new ShopServlet(), parameters);
    server.start();
    System.out.println(server.get("/krakow")); // Krakow 5
}
// Zwykły Tomcat robi to za Ciebie, gdy plik leży w WEB-INF/web.xml.`) },
    20: { prompt: 'Odczytaj parametry z adnotacji @WebServlet i zarejestruj nimi serwlet. Embedded Tomcat pomija ją, gdy podajesz gotowy obiekt.', hint: 'servlet.getClass().getAnnotation(WebServlet.class), a w niej initParams() i urlPatterns().', solution: imp(...S_IMP, WR, 'jakarta.servlet.annotation.WebInitParam', 'jakarta.servlet.annotation.WebServlet') + SERWER + `static void registerAnnotated(Server server, HttpServlet servlet) {
    WebServlet annotation = servlet.getClass().getAnnotation(WebServlet.class);
    if (annotation == null) throw new IllegalArgumentException("klasa nie ma @WebServlet");
    Wrapper wrapper = Tomcat.addServlet(server.context, annotation.name(), servlet);
    for (WebInitParam parameter : annotation.initParams()) wrapper.addInitParameter(parameter.name(), parameter.value());
    for (String path : annotation.urlPatterns()) server.context.addServletMappingDecoded(path, annotation.name());
}

@WebServlet(name = "sklep", urlPatterns = {"/sklep", "/shop"}, initParams = {
        @WebInitParam(name = "miasto", value = "Sopot"),
        @WebInitParam(name = "limit", value = "5")})
` + get('ShopServlet', 'response.getWriter().print(getServletName() + " " + getInitParameter("miasto") + " " + getInitParameter("limit"));') + main(`try (Server server = new Server()) {
    Tomcat.addServlet(server.context, "bez", new ShopServlet());
    server.context.addServletMappingDecoded("/bez", "bez");
    registerAnnotated(server, new ShopServlet());
    server.start();
    System.out.println(server.get("/bez")); // bez null null
    System.out.println(server.get("/sklep")); // sklep Sopot 5
    System.out.println(server.get("/shop")); // sklep Sopot 5: dwa adresy, jedna rejestracja
}`) },
    21: { prompt: 'Zbuduj warstwy ustawień: zmienna środowiskowa SKLEP_LIMIT, potem parametr serwletu, na końcu wartość domyślna. Środowisko przekaż jako mapę, by dało się testować.', hint: 'Nazwę zamień: "limit" na "SKLEP_LIMIT". W aplikacji podasz System.getenv().', solution: imp(...F_IMP, 'util.Locale') + FAKE + `record Settings(Map<String, String> environment, ServletConfig config) {
    String get(String name, String byDefault) {
        String fromEnvironment = environment.get("SKLEP_" + name.toUpperCase(Locale.ROOT));
        if (fromEnvironment != null) return fromEnvironment;
        String fromConfig = config.getInitParameter(name);
        return fromConfig != null ? fromConfig : byDefault;
    }
}

` + main(`ServletConfig config = new FakeConfig(Map.of("limit", "5"));
System.out.println("wszystko: " + new Settings(Map.of("SKLEP_LIMIT", "50"), config).get("limit", "10")); // 50
System.out.println("bez środowiska: " + new Settings(Map.of(), config).get("limit", "10")); // 5
System.out.println("bez niczego: " + new Settings(Map.of(), new FakeConfig(Map.of())).get("limit", "10")); // 10
// Ten sam plik aplikacji trafi na serwer testowy i prawdziwy, a różnić się będzie tylko środowisko.`, '') },
    22: { prompt: 'Podaj VAT w parametrze (np. „23”) i policz cenę brutto w BigDecimal, z zaokrągleniem do groszy. „23%” i „-5” mają zatrzymać init().', hint: 'BigDecimal z tekstu, setScale(2, RoundingMode.HALF_UP). Sprawdź zakres 0–100.', solution: imp(...F_IMP, 'jakarta.servlet.ServletException', 'jakarta.servlet.http.HttpServlet', 'math.BigDecimal', 'math.RoundingMode') + FAKE + KL('PriceServlet', `private BigDecimal factor;

` + init(`String vat = getInitParameter("vat");
if (vat == null || !vat.matches("[0-9]{1,2}(\\\\.[0-9])?|100")) throw new ServletException("vat ma być liczbą 0-100, jest " + vat);
factor = BigDecimal.ONE.add(new BigDecimal(vat).movePointLeft(2)); // 23 -> 1.23`) + `

BigDecimal gross(String net) {
    return new BigDecimal(net).multiply(factor).setScale(2, RoundingMode.HALF_UP);
}`) + main(`for (String vat : new String[]{"23", "8", "0", "23%", "-5"}) {
    PriceServlet servlet = new PriceServlet();
    try {
        servlet.init(new FakeConfig(Map.of("vat", vat))); // to samo, co robi serwer
        System.out.println(vat + ": " + servlet.gross("99.99"));
    } catch (ServletException e) {
        System.out.println(e.getMessage());
    }
}
// 122.99, 107.99, 99.99, dwa komunikaty o błędzie`, '') },
    23: { prompt: 'Odczytaj czasy z parametrów: „30s”, „15m”, „2h” i zapis „PT45S”. Zamień na Duration. „15” bez jednostki ma być błędem.', hint: 'Dla zapisu ISO użyj Duration.parse(). Jednostkę weź z ostatniego znaku.', solution: imp('time.Duration') + `static Duration duration(String name, String value) {
    if (value.startsWith("PT")) return Duration.parse(value); // zapis standardowy
    if (!value.matches("[0-9]{1,6}[smh]")) throw new IllegalArgumentException(name + ": podaj jednostkę, np. 15m, a nie " + value);
    long number = Long.parseLong(value.substring(0, value.length() - 1));
    return switch (value.charAt(value.length() - 1)) {
        case 's' -> Duration.ofSeconds(number);
        case 'm' -> Duration.ofMinutes(number);
        default -> Duration.ofHours(number);
    };
}

` + main(`for (String value : new String[]{"30s", "15m", "2h", "PT45S", "15"}) {
    try {
        System.out.println(value + " = " + duration("czas", value).toSeconds() + " s");
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
// 30, 900, 7200, 45 i błąd. „15” raz oznaczałoby sekundy, a raz minuty, zależnie od czytającego.`, '') },
    24: { prompt: 'Dwa ograniczniki ruchu z jednej klasy: /szukaj pozwala na 2 żądania, a /pomoc na 5. Wyślij po 6 i policz odmowy 429.', hint: 'Limit z init(), licznik AtomicInteger w polu. Osobne obiekty mają osobne liczniki.', solution: imp(...R_IMP, 'util.concurrent.atomic.AtomicInteger') + SERWER + REG + get('LimitedServlet', `if (count.incrementAndGet() > limit) {
    response.setStatus(429);
    return;
}
response.getWriter().print("ok");`, 'private final AtomicInteger count = new AtomicInteger();\nprivate int limit;\n\n' + init('limit = Integer.parseInt(getInitParameter("limit"));', '')) + main(`try (Server server = new Server()) {
    register(server, "/szukaj", new LimitedServlet(), Map.of("limit", "2"));
    register(server, "/pomoc", new LimitedServlet(), Map.of("limit", "5"));
    server.start();
    for (String path : new String[]{"/szukaj", "/pomoc"}) {
        int refused = 0;
        for (int i = 0; i < 6; i++) if (server.send("GET", path).statusCode() == 429) refused++;
        System.out.println(path + ": odmów " + refused);
    }
}
// /szukaj: 4, /pomoc: 1. Prawdziwy ogranicznik zeruje licznik co minutę i liczy osobno dla każdego klienta.`) },
    25: { prompt: 'Katalog na pliki podaje parametr. W init() sprawdź, czy istnieje, jest katalogiem i można w nim pisać. Pokaż trzy złe ścieżki i jedną dobrą.', hint: 'Files.isDirectory() i Files.isWritable(). W komunikacie podaj pełną ścieżkę dla administratora, ale nie wysyłaj jej klientowi.', solution: imp('io.IOException', LI, 'nio.file.Files', 'nio.file.InvalidPathException', 'nio.file.Path') + `static Path folder(String value) {
    if (value == null || value.isBlank()) throw new IllegalArgumentException("nie podano katalogu");
    Path folder;
    try {
        folder = Path.of(value).toAbsolutePath().normalize();
    } catch (InvalidPathException e) {
        throw new IllegalArgumentException("to nie jest ścieżka");
    }
    if (!Files.isDirectory(folder)) throw new IllegalArgumentException("nie ma katalogu " + folder.getFileName());
    if (!Files.isWritable(folder)) throw new IllegalArgumentException("brak prawa zapisu " + folder.getFileName());
    return folder;
}

` + main(`Path good = Files.createTempDirectory("zdjecia"), file = Files.createTempFile("plik", ".txt");
try {
    for (String value : List.of(" ", good + "/brak", file.toString(), good.toString())) {
        try {
            System.out.println("dobry: " + folder(value).equals(good.toAbsolutePath()));
        } catch (IllegalArgumentException e) {
            System.out.println("błąd: " + e.getMessage().replaceAll("plik[0-9]+", "plik"));
        }
    }
} finally {
    Files.delete(file);
    Files.delete(good);
}
// nie podano katalogu; nie ma katalogu brak; nie ma katalogu plik.txt; dobry: true`, 'IOException') },
    26: { prompt: 'Uruchom ten sam sklep jako „test” i „produkcja” z dwóch plików properties. Na produkcji strona błędu nie pokazuje szczegółów, na teście tak.', hint: 'Properties.load(new StringReader(tekst)). Przepisz pary do parametrów rejestracji.', solution: imp(...R_IMP, TM, 'io.StringReader', 'util.Properties') + SERWER + REG + `static Map<String, String> load(String text) throws IOException {
    Properties properties = new Properties();
    properties.load(new StringReader(text));
    Map<String, String> result = new TreeMap<>();
    for (String name : properties.stringPropertyNames()) result.put(name, properties.getProperty(name));
    return result;
}

` + get('ShopServlet', `try {
    Integer.parseInt("abc"); // udajemy błąd w kodzie
} catch (NumberFormatException e) {
    response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
    log("błąd w sklepie", e); // pełny opis zawsze w dzienniku
    response.getWriter().print(details ? "NumberFormatException w ShopServlet" : "Cos poszlo nie tak");
}`, 'private boolean details;\n\n' + init('details = "true".equals(getInitParameter("szczegoly")); // bez ustawienia: bezpiecznie', '')) + main(`for (String text : new String[]{"nazwa=test\\nszczegoly=true", "# produkcja\\nnazwa=produkcja"}) {
    Map<String, String> parameters = load(text);
    try (Server server = new Server()) {
        register(server, "/", new ShopServlet(), parameters);
        server.start();
        System.out.println(parameters.get("nazwa") + ": " + server.get("/"));
    }
}
// test: NumberFormatException w ShopServlet; produkcja: Cos poszlo nie tak
// Domyślna wartość jest bezpieczna: zapomniany wpis nie odsłoni niczego klientom.`) },
    27: { prompt: 'Powitanie w języku klienta: wybierz z Accept-Language, a gdy nie ma dopasowania, weź język z parametru serwletu. /pl i /de różnią się tylko parametrem.', hint: 'request.getLocales(). Bez nagłówka serwer podaje własny język, więc najpierw sprawdź getHeader().', solution: imp(...R_IMP, COL, 'util.Locale') + SERWER + REG + CALL + get('HelloServlet', `String language = null;
if (request.getHeader("Accept-Language") != null) {
    for (Locale locale : Collections.list(request.getLocales())) {
        if (language == null && TEXTS.containsKey(locale.getLanguage())) language = locale.getLanguage();
    }
}
response.getWriter().print(TEXTS.get(language == null ? byDefault : language));`, `private static final Map<String, String> TEXTS = Map.of("pl", "Czesc", "de", "Hallo", "en", "Hello");
private String byDefault;

` + init(`byDefault = getInitParameter("jezyk");
if (byDefault == null || !TEXTS.containsKey(byDefault)) throw new IllegalStateException("nieznany język " + byDefault);`, '')) + main(`try (Server server = new Server()) {
    register(server, "/pl", new HelloServlet(), Map.of("jezyk", "pl"));
    register(server, "/de", new HelloServlet(), Map.of("jezyk", "de"));
    server.start();
    System.out.println(server.get("/pl") + " " + server.get("/de")); // Czesc Hallo
    System.out.println(call(server, "GET", "/de", "", "Accept-Language", "fr,en;q=0.5").body()); // Hello
    System.out.println(call(server, "GET", "/de", "", "Accept-Language", "fr").body()); // Hallo
}`) },
    28: { prompt: 'Zmierz, ile razy działa init(): 3 rejestracje tej samej klasy, jedna z dwoma adresami, po 4 żądania na adres.', hint: 'AtomicInteger static dla init() i żądań. Dwa adresy jednej rejestracji to jeden obiekt.', solution: imp(...R_IMP, 'util.concurrent.atomic.AtomicInteger') + SERWER + REG + `static final AtomicInteger INITS = new AtomicInteger(), REQUESTS = new AtomicInteger();

` + get('CountServlet', 'REQUESTS.incrementAndGet();\nresponse.getWriter().print(getServletName() + request.getServletPath());', init('INITS.incrementAndGet();', '')) + main(`try (Server server = new Server()) {
    for (String path : new String[]{"/a", "/b", "/c"}) register(server, path, new CountServlet(), Map.of());
    server.context.addServletMappingDecoded("/drugi", "/a"); // drugi adres rejestracji /a
    server.start();
    System.out.println("po starcie init: " + INITS); // 0, bo bez loadOnStartup czekają na klienta
    for (int i = 0; i < 4; i++) for (String path : new String[]{"/a", "/b", "/c", "/drugi"}) server.get(path);
    System.out.println("init: " + INITS + ", żądań: " + REQUESTS); // init: 3, żądań: 16
    System.out.println(server.get("/drugi")); // /a/drugi: nazwa rejestracji i użyty adres
}`) },
    29: { prompt: 'Zrób przełączniki funkcji: „funkcje” = „czat, oceny”. Serwlet ma metodę enabled(nazwa) i stronę z listą. Nieznana funkcja w ustawieniach zatrzymuje init().', hint: 'enum Feature i EnumSet. Feature.valueOf() rzuca wyjątek dla nieznanej nazwy.', solution: imp(...R_IMP, SET, 'util.EnumSet', 'util.Locale', SE) + SERWER + REG + `enum Feature { CZAT, OCENY, PROMOCJE }

` + get('ShopServlet', 'for (Feature feature : Feature.values()) response.getWriter().print(feature + (enabled(feature) ? " tak; " : " nie; "));', `private final Set<Feature> features = EnumSet.noneOf(Feature.class);

` + init(`String value = getInitParameter("funkcje");
if (value == null || value.isBlank()) return; // wszystko wyłączone
for (String name : value.split(",")) {
    try {
        features.add(Feature.valueOf(name.strip().toUpperCase(Locale.ROOT)));
    } catch (IllegalArgumentException e) {
        throw new ServletException("nieznana funkcja " + name.strip());
    }
}`) + `

private boolean enabled(Feature feature) {
    return features.contains(feature); // tylko odczyt, więc bezpieczne dla wątków
}`) + main(`try (Server server = new Server()) {
    register(server, "/nowy", new ShopServlet(), Map.of("funkcje", "czat, oceny"));
    register(server, "/stary", new ShopServlet(), Map.of());
    register(server, "/zly", new ShopServlet(), Map.of("funkcje", "czatt"));
    server.start();
    System.out.println(server.get("/nowy")); // CZAT tak; OCENY tak; PROMOCJE nie;
    System.out.println(server.get("/stary")); // CZAT nie; OCENY nie; PROMOCJE nie;
    System.out.println("/zly: " + server.send("GET", "/zly").statusCode()); // 500
}`) },
    30: { prompt: 'Uruchom sieć trzech sklepów z jednej klasy: wspólna waluta w aplikacji, własne miasto, limit i tryb odczytu. Sprawdź wszystkie ustawienia i zbierz wszystkie błędy naraz.', hint: 'Lista problemów w init() i jeden wyjątek na końcu. Strona /status pokazuje miasto, limit i walutę.', solution: imp(...R_IMP, LI, AL, SE) + SERWER + REG + `record ShopConfig(String city, int limit, boolean readOnly, String currency) { }

` + KL('ShopServlet', `private ShopConfig config;

` + init(`List<String> problems = new ArrayList<>();
String city = getInitParameter("miasto");
if (city == null || city.isBlank()) problems.add("brak miasta");
String limit = getInitParameter("limit");
if (limit == null) limit = "10";
if (!limit.matches("[1-9][0-9]?")) problems.add("limit poza 1-99: " + limit);
String readOnly = getInitParameter("tylkoOdczyt");
if (readOnly != null && !readOnly.matches("true|false")) problems.add("tylkoOdczyt: true albo false");
String currency = getServletContext().getInitParameter("waluta"); // wspólna dla sieci
if (currency == null) problems.add("aplikacja nie ma waluty");
if (!problems.isEmpty()) {
    System.out.println(getServletName() + ": " + problems);
    throw new ServletException(String.join("; ", problems));
}
config = new ShopConfig(city, Integer.parseInt(limit), "true".equals(readOnly), currency);`) + '\n\n' + metoda('doGet', 'response.getWriter().print(config.city() + " " + config.limit() + " " + config.currency());') + '\n\n' + metoda('doPost', 'response.setStatus(config.readOnly() ? HttpServletResponse.SC_METHOD_NOT_ALLOWED : HttpServletResponse.SC_NO_CONTENT);\nif (config.readOnly()) response.setHeader("Allow", "GET, HEAD");', '')) + main(`try (Server server = new Server()) {
    server.context.addParameter("waluta", "PLN");
    register(server, "/krakow", new ShopServlet(), Map.of("miasto", "Krakow", "limit", "5"));
    register(server, "/gdansk", new ShopServlet(), Map.of("miasto", "Gdansk", "tylkoOdczyt", "true"));
    register(server, "/zly", new ShopServlet(), Map.of("limit", "abc", "tylkoOdczyt", "tak"));
    server.start();
    for (String path : new String[]{"/krakow", "/gdansk", "/zly"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + ": " + response.statusCode() + (response.statusCode() == 200 ? " " + response.body() + ", POST " + server.send("POST", path).statusCode() : ""));
    }
}
// /krakow: 200 Krakow 5 PLN, POST 204; /gdansk: 200 Gdansk 10 PLN, POST 405
// /zly: wypisane trzy problemy naraz i 500. Administrator poprawi plik raz, a nie trzy razy.`) },
  },
  quiz: {
    1: Q('C', 'Co przechowuje ServletConfig?', ['Dane klienta', 'Listę sesji', 'Nazwę i parametry startowe jednego serwletu', 'Wszystkie ustawienia systemu operacyjnego serwera'], 'Parametry podaje się przy rejestracji. Każda rejestracja ma własne.'),
    2: Q('D', 'Czym ServletConfig różni się od ServletContext?', ['Niczym', 'Config jest dla klienta', 'Context działa tylko w testach', 'Config dotyczy jednego serwletu, Context całej aplikacji'], 'Nazwa sieci sklepów pasuje do Context, a miasto jednego sklepu do Config.'),
    3: Q('C', 'Jak ustawić parametr w embedded Tomcat?', ['request.setParameter()', 'System.setProperty()', 'wrapper.addInitParameter("limit", "5")', 'new ShopServlet().setInitParameter(5)'], 'Wrapper dostajesz z Tomcat.addServlet(). Ustaw parametr przed startem.'),
    4: Q('D', 'Jak serwlet odczyta własny parametr limit?', ['request.getParameter("limit")', 'System.getenv("limit")', 'getAttribute("limit")', 'getInitParameter("limit")'], 'To skrót od getServletConfig().getInitParameter(). getParameter() czyta dane od klienta.'),
    5: Q('B', 'Ta sama klasa jest zarejestrowana dwa razy. Czy parametry mogą się różnić?', ['Nie', 'Tak, każda rejestracja ma własne', 'Tylko liczby', 'Tylko wtedy, gdy adresy są identyczne'], 'Dzięki temu jeden kod obsłuży sklep w Krakowie i w Gdańsku.'),
    6: Q('B', 'Jakiego typu jest wartość z getInitParameter()?', ['int', 'String', 'Object', 'Taka, jaką wpisano w XML'], 'Nawet „5” przychodzi jako tekst. Zamianę i sprawdzenie robisz sam.'),
    7: Q('B', 'Parametru nie ustawiono. Co zwróci getInitParameter()?', ['""', 'null', '0', 'Wyjątek o braku parametru'], 'Literówka w nazwie wygląda tak samo, więc sprawdzaj wartość w init().'),
    8: Q('A', 'Co daje getInitParameterNames()?', ['Nazwy wszystkich parametrów serwletu', 'Nazwy serwletów', 'Parametry żądania', 'Tylko nazwy parametrów, które są puste'], 'To Enumeration. Collections.list() zamieni ją na zwykłą listę.'),
    9: Q('D', 'Gdzie w zwykłej aplikacji wpisuje się parametry serwletu?', ['W HTML', 'W ciasteczku', 'W pom.xml', 'W web.xml albo w @WebServlet'], 'web.xml ma pierwszeństwo i nie wymaga ponownej kompilacji.'),
    10: Q('B', 'Czy pusty tekst to to samo, co brak parametru?', ['Tak', 'Nie: "" kontra null', 'Tak, serwer je łączy', 'Nie: pusty tekst zawsze zatrzymuje serwer'], 'Pusta wartość to zwykle niedokończony wpis. Zgłoś ją osobnym komunikatem.'),
    11: QP('B', 'Co odpowie GET /a?', ['limit', '5', 'null', '0'], 'Serwlet odczytał własny parametr z adnotacji.', { limit: '5' }, G('response.getWriter().print(getInitParameter("limit"));')),
    12: QP('A', 'Co odpowie GET /a?limit=100?', ['5', '100', 'null', '5100'], 'getInitParameter() nie zagląda do adresu. Klient nie zmieni ustawienia.', { limit: '5' }, G('response.getWriter().print(getInitParameter("limit"));'), { z: ['GET /a?limit=100'] }),
    13: QP('A', 'Co odpowie GET /a?limit=100?', ['100 5', '5 100', '100 100', '5 5'], 'getParameter() czyta żądanie, a getInitParameter() ustawienia. Podobne nazwy, inne źródła.', { limit: '5' }, G('response.getWriter().print(request.getParameter("limit") + " " + getInitParameter("limit"));'), { z: ['GET /a?limit=100'] }),
    14: QP('C', 'Co odpowie GET /a?', ['5', '0', 'null', 'limti'], 'Nazwa ma literówkę. Serwer nie ostrzega, tylko oddaje null.', { limit: '5' }, G('response.getWriter().print(getInitParameter("limti"));')),
    15: QP('D', 'Co odpowie GET /a?', ['10', '55', '5', '51'], 'Parametr to tekst, więc plus skleja: "5" i 1 daje 51. Najpierw parseInt().', { limit: '5' }, G('response.getWriter().print(getInitParameter("limit") + 1);')),
    16: QP('D', 'Jaki kod dostanie GET /a?', ['200', '404', '400', '500'], 'parseInt("pięć") rzuca wyjątek. Winne są ustawienia, a cierpi klient.', { limit: 'pięć' }, G('int limit = Integer.parseInt(getInitParameter("limit"));\nresponse.getWriter().print(limit);'), { co: 'kod' }),
    17: QP('B', 'Co odpowie GET /a?', ['true', 'false', 'tak', 'null'], 'parseBoolean() rozumie tylko słowo true. Wszystko inne to po cichu false.', { promocja: 'tak' }, G('response.getWriter().print(Boolean.parseBoolean(getInitParameter("promocja")));')),
    18: QP('D', 'Co odpowie GET /a?', ['null', '0', '5', '10'], 'Parametru nie ma, więc działa wartość domyślna.', {}, G('String limit = getInitParameter("limit");\nresponse.getWriter().print(limit == null ? "10" : limit);')),
    19: QP('A', 'Klient wysyła GET /a trzy razy. Co pokaże konsola?', ['5', '555', '15', 'null'], 'init() działa raz, przed pierwszym żądaniem. Następne używają gotowego pola.', { limit: '5' }, GK('private String limit;\n\n@Override\npublic void init() {\n    limit = getInitParameter("limit");\n    System.out.print(limit);\n}\n\n' + metoda('doGet', 'response.getWriter().print(limit);')), { z: ['GET /a', 'GET /a', 'GET /a'], co: 'konsola' }),
    20: QP('B', 'Jaki kod dostanie GET /a?', ['200', '500', '404', '405'], 'Nadpisano init(config) bez super.init(config), więc serwlet nie zna swoich ustawień.', { limit: '5' }, GK('@Override\npublic void init(ServletConfig config) {\n    System.out.println("start");\n}\n\n' + metoda('doGet', 'response.getWriter().print(getInitParameter("limit"));')), { co: 'kod' }),
    21: QP('C', 'Co odpowie GET /a?', ['[limit, miasto]', '1', '2', '0'], 'Są dwa parametry. Collections.list() zamienia Enumeration na listę.', { miasto: 'Opole', limit: '5' }, G('response.getWriter().print(Collections.list(getInitParameterNames()).size());')),
    22: QP('B', 'Co odpowie GET /a?', ['Opole', '[ Opole ]', '[Opole]', '[]'], 'Spacje z ustawień zostają. Użyj strip(), inaczej porównanie z „Opole” się nie uda.', { miasto: ' Opole ' }, G('response.getWriter().print("[" + getInitParameter("miasto") + "]");')),
    23: QP('C', 'Aplikacja ma parametr waluta=PLN, a serwlet waluta=EUR. Co odpowie GET /a?', ['PLN PLN', 'PLN EUR', 'EUR PLN', 'EUR EUR'], 'To dwa osobne zestawy. Własny czyta getInitParameter(), wspólny getServletContext().', { waluta: 'EUR' }, G('response.getWriter().print(getInitParameter("waluta") + " " + getServletContext().getInitParameter("waluta"));'), { przed: 'context.addParameter("waluta", "PLN");\n' }),
    24: QP('D', 'Aplikacja ma parametr waluta=PLN, serwlet nie ma żadnego. Co odpowie GET /a?', ['PLN', 'waluta', '""', 'null'], 'getInitParameter() serwletu nie szuka sam w ustawieniach aplikacji. Zapas dopisujesz w kodzie.', {}, G('response.getWriter().print(getInitParameter("waluta"));'), { przed: 'context.addParameter("waluta", "PLN");\n' }),
    25: QP('A', 'Co odpowie GET /a?', ['3', '1', '2', '5'], 'split(",") daje „pl”, „ en” i „de”. Druga część ma spację na początku.', { jezyki: 'pl, en,de' }, G('response.getWriter().print(getInitParameter("jezyki").split(",").length);')),
    26: QP('C', 'Co odpowie GET /a?', ['true', 'null', 'false', 'en'], 'Części to „pl” i „ en” ze spacją, więc „en” się nie znajdzie. Dodaj strip().', { jezyki: 'pl, en' }, G('List<String> languages = List.of(getInitParameter("jezyki").split(","));\nresponse.getWriter().print(languages.contains("en"));')),
    27: QP('C', 'Co odpowie GET /a?', ['5', 'null', 'true', 'false'], 'Skrót w HttpServlet pyta ten sam ServletConfig, więc wynik jest identyczny.', { limit: '5' }, G('String first = getInitParameter("limit");\nString second = getServletConfig().getInitParameter("limit");\nresponse.getWriter().print(first.equals(second));')),
    28: Q('A', 'Co wypisze:', ['false', 'true', 'tak', 'wyjątek'], 'Liczy się tylko słowo true. „1” też daje false.', PR('System.out.println(Boolean.parseBoolean("1"));')),
    29: Q('A', 'Co wypisze:', ['20', '500', '10', '5'], 'Klient chce 500, ale ustawienie pozwala na 20. Mniejsza liczba wygrywa.', PR('int max = 20;\nint wanted = 500;\nSystem.out.println(Math.min(wanted, max));')),
    30: Q('A', 'Co wypisze:', ['900', '15', '150', '1500'], 'PT15M to zapis ISO: piętnaście minut. Jednostka jest częścią wartości.', 'import java.time.Duration;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(Duration.parse("PT15M").toSeconds());\n    }\n}'),
    31: Q('D', 'Co wypisze:', ['null', '10', 'limit', '50'], 'Pierwsze niepuste źródło wygrywa. Tu jest nim środowisko.', PR('Map<String, String> environment = Map.of("LIMIT", "50");\nMap<String, String> parameters = Map.of("limit", "5");\nString value = environment.getOrDefault("LIMIT", parameters.getOrDefault("limit", "10"));\nSystem.out.println(value);')),
    32: Q('A', 'Co wypisze:', ['*** 5', 'kot 5', '*** ***', 'kot ***'], 'Maskujemy po nazwie. Strona z ustawieniami nie może pokazać hasła.', PR('Map<String, String> settings = new TreeMap<>(Map.of("haslo", "kot", "limit", "5"));\nStringJoiner line = new StringJoiner(" ");\nsettings.forEach((name, value) -> line.add(name.equals("haslo") ? "***" : value));\nSystem.out.println(line);')),
    33: Q('B', 'Czemu getInitParameter() w konstruktorze rzuca NullPointerException?', ['Nazwa jest zła', 'Serwer jeszcze nie przekazał ServletConfig', 'Konstruktor jest prywatny', 'Parametry działają tylko w metodzie doPost()'], 'Kolejność: konstruktor, init(config), żądania. Przenieś odczyt do init().'),
    34: Q('A', 'Które init() najwygodniej nadpisać?', ['init() bez parametru', 'init(ServletConfig)', 'Obie naraz', 'Żadną, trzeba użyć konstruktora klasy'], 'Wtedy nie da się zapomnieć o super.init(config). Ustawienia są już zapisane.'),
    35: Q('B', 'Ile razy init() zadziała dla jednej rejestracji i 1000 żądań?', ['1000', 'Raz', 'Dwa razy', 'Tyle razy, ilu jest różnych klientów'], 'Dlatego zamianę tekstu na liczby warto zrobić właśnie tam.'),
    36: Q('A', 'Klasa ma trzy rejestracje w web.xml. Ile powstanie obiektów?', ['Trzy', 'Jeden', 'Tyle, ile żądań', 'Zero, bo serwer używa samych metod static'], 'Każda rejestracja ma własny obiekt i własne pola.'),
    37: Q('C', 'Jeden obiekt new ShopServlet() dodano pod dwiema nazwami. Co się stanie?', ['Serwer odmówi', 'Każda nazwa zachowa swoje miasto', 'Drugie init() nadpisze miasto pierwszego', 'Oba miasta połączą się w jeden tekst'], 'Kraków zacznie pokazywać Gdańsk po pierwszym wejściu na /gdansk. Użyj dwóch obiektów.'),
    38: Q('D', 'Rejestracja ma dwa adresy: /sklep i /shop. Czy parametry mogą się różnić?', ['Tak', 'Tak, w web.xml', 'Tak, ale tylko dla POST', 'Nie, to jeden serwlet z jednym zestawem'], 'Do różnych ustawień potrzebne są dwie rejestracje. Adres odróżnisz przez getServletPath().'),
    39: Q('B', 'Kiedy sprawdzić, czy limit jest liczbą?', ['Przy każdym żądaniu', 'W init(), przy starcie', 'Przy zamykaniu serwera', 'Dopiero gdy klient zgłosi błąd strony'], 'Błąd zobaczy wtedy osoba, która wdraża, a nie klient.'),
    40: Q('B', 'Co robi loadOnStartup = 1?', ['Przyspiesza żądania', 'Uruchamia init() już przy starcie aplikacji', 'Tworzy jeden wątek', 'Uruchamia serwlet o pierwszej w nocy'], 'Bez tego init() czeka na pierwszego klienta, razem z ewentualnym błędem.'),
    41: Q('D', 'init() rzucił ServletException. Co zobaczy klient?', ['Pustą stronę 200', 'Przekierowanie', 'Poprzednią wersję strony', 'Kod 500'], 'Pozostałe serwlety działają dalej. Powód jest w dzienniku serwera.'),
    42: Q('D', 'Parametr ma błąd, a aplikacja i tak ruszyła. Jak temu zapobiec?', ['Dodać więcej pamięci', 'Usunąć init()', 'Przenieść odczyt do doGet()', 'loadOnStartup i przerwanie startu po błędzie'], 'W Tomcacie: failCtxIfServletStartFails. Zepsute wdrożenie nie zastąpi wtedy działającego.'),
    43: Q('C', 'Komunikat: „For input string: abc”. Czego w nim brakuje?', ['Daty', 'Koloru', 'Nazwy parametru i serwletu', 'Pełnego kodu źródłowego klasy Integer'], 'Lepiej: „sklep krakow: limit ma być od 1 do 100, jest abc”.'),
    44: Q('D', 'Zły limit zamieniono po cichu na 10. Co jest w tym groźne?', ['Nic', 'Zużycie pamięci', 'Zmiana adresu', 'Nikt nie zauważy pomyłki w ustawieniach'], 'Domyślna wartość jest dobra dla braku. Dla złej wartości lepszy jest błąd.'),
    45: Q('A', 'Gdzie trzymać hasło do bazy?', ['W zmiennej środowiskowej albo sejfie haseł', 'W adnotacji @WebServlet', 'W kodzie HTML', 'W web.xml razem z resztą projektu'], 'Adnotacja i web.xml trafiają do repozytorium, a tam zostają na zawsze.'),
    46: Q('D', 'Chcesz zmieniać rabat co godzinę bez restartu. Co wybrać?', ['init-param', 'Adnotację', 'Pole static final', 'Bazę danych'], 'Parametry startowe czyta się raz. Zmienne dane potrzebują innego miejsca.'),
    47: Q('A', 'Wartość z @WebInitParam jest inna niż w web.xml. Która wygra?', ['Z web.xml', 'Z adnotacji', 'Dłuższa', 'Obie zostaną połączone przecinkiem w tekst'], 'Dzięki temu administrator zmieni ustawienie bez kompilacji.'),
    48: Q('B', 'Czemu adnotacja @WebServlet czasem „nie działa” w embedded Tomcat?', ['Jest przestarzała', 'Podano gotowy obiekt, a klas nikt nie przeszukuje', 'Wymaga Springa', 'Działa tylko z metodą PUT i DELETE'], 'Przy addServlet(context, nazwa, obiekt) parametry ustaw sam na Wrapperze.'),
    49: Q('C', 'Co zwraca getServletName()?', ['Nazwę klasy', 'Adres strony', 'Nazwę rejestracji', 'Imię osoby, która jest zalogowana'], 'Przydaje się w komunikatach: od razu widać, który z trzech sklepów ma zły limit.'),
    50: Q('B', 'Filtr też ma parametry startowe. Gdzie?', ['W HttpSession', 'W FilterConfig', 'W Cookie', 'W ServletConfig pierwszego serwletu w pliku'], 'Zasada jest ta sama: init(FilterConfig) i getInitParameter().'),
    51: Q('C', 'Nazwa firmy pojawia się w 12 serwletach. Gdzie ją wpisać?', ['12 razy w init-param', 'W każdej klasie', 'W parametrze aplikacji (context-param)', 'W ciasteczku każdego odwiedzającego'], 'Jedna zmiana wystarczy dla wszystkich. Czyta ją getServletContext().getInitParameter().'),
    52: Q('C', 'Limit zdjęć jest inny dla /galeria i /avatar, klasa ta sama. Co wybrać?', ['context-param', 'Dwie klasy', 'Dwie rejestracje z init-param', 'Jeden limit zapisany w sesji klienta'], 'Kod zostaje jeden, a każda rejestracja ma własny limit. context-param byłby wspólny dla obu.'),
    53: Q('D', 'Serwlet z parametrem adresSerwera=http://localhost:9000 trafił na produkcję. Co poszło źle?', ['Port jest za duży', 'Localhost jest zabroniony', 'Brakuje HTTPS', 'Wpisano na stałe ustawienie z komputera programisty'], 'Wartości zależne od środowiska podawaj z zewnątrz, np. zmienną środowiskową.'),
    54: Q('C', 'Co daje przekazanie ustawień w rekordzie ShopConfig?', ['Szybszy internet', 'Brak potrzeby testów', 'Jedno miejsce odczytu i sprawdzenia', 'Automatyczną zmianę wartości bez restartu'], 'Reszta kodu dostaje gotowe typy, a nie teksty. Łatwo to też przetestować.'),
    55: Q('D', 'Jak przetestować init() bez Tomcata?', ['Nie da się', 'Wywołać main()', 'Otworzyć przeglądarkę', 'Podać własną atrapę ServletConfig'], 'servlet.init(fakeConfig) robi to samo, co serwer. Atrapa to mapa z czterema metodami.'),
    56: Q('B', 'Strona diagnostyczna wypisuje wszystkie parametry. Co poprawić?', ['Kolejność', 'Zamaskować hasła i zamknąć stronę dla obcych', 'Kolor', 'Dodać wartości z sesji innych klientów'], 'Nawet nazwy ustawień pomagają napastnikowi.'),
    57: Q('A', 'Czy klient może poznać wartość init-param?', ['Tylko gdy sam ją wyślesz w odpowiedzi', 'Tak, zawsze', 'Tak, przez OPTIONS', 'Tak, jest w ciasteczku JSESSIONID'], 'Uważaj na strony błędów z pełnym opisem wyjątku.'),
    58: Q('C', 'Pole limit ustawione w init() czytają setki wątków. Czy to bezpieczne?', ['Nie', 'Tylko z synchronized', 'Tak, jeśli nikt go potem nie zmienia', 'Tylko dla jednego klienta naraz'], 'Serwer kończy init() przed pierwszym żądaniem. Problem robi dopiero zmiana w trakcie.'),
    59: Q('D', 'doGet() zmienia pole limit na wartość z adresu. Co się stanie?', ['Nic', 'Zmiana dotyczy jednego klienta', 'Serwer odrzuci żądanie', 'Zmieni się dla wszystkich klientów'], 'Obiekt serwletu jest wspólny. Wartość z żądania trzymaj w zmiennej lokalnej.'),
    60: Q('C', 'Tomcat ma dla swojego serwletu plików parametr listings. Co się stanie po ustawieniu true?', ['Pliki znikną', 'Serwer się zatrzyma', 'Klient zobaczy listę plików w katalogu', 'Pliki zostaną wysłane jako archiwum zip'], 'Dlatego domyślnie jest false. Zły parametr może odsłonić zapomniane kopie.'),
    61: Q('A', 'Serwlet plików ma readonly=false. Co to otwiera?', ['Zapis i usuwanie plików przez PUT i DELETE', 'Szybsze czytanie', 'Tylko listę plików', 'Dostęp wyłącznie dla zalogowanych osób'], 'Obcy może wgrać własną stronę JSP. Zostaw wartość domyślną true.'),
    62: Q('C', 'Po co w Springu parametr contextConfigLocation?', ['Do hasła', 'Do języka strony', 'Wskazuje, skąd wczytać ustawienia', 'Określa port, na którym działa serwer'], 'DispatcherServlet to zwykły serwlet, więc dostaje go przez ServletConfig.'),
    63: Q('D', 'Co w Spring Boot robi to, co init-param?', ['@Autowired', 'pom.xml', '@Test', 'application.properties i @ConfigurationProperties'], 'Klasa z @ConfigurationProperties od razu zamienia teksty na typy i może je sprawdzić.'),
    64: Q('A', 'setInitParameter() w ServletRegistration zwróciło false. Co to znaczy?', ['Nazwa była już ustawiona, nowa wartość przepadła', 'Serwlet się nie uruchomi', 'Wartość jest za długa', 'Parametr zapisano, ale jako wartość false'], 'Łatwo to przeoczyć. Sprawdź wynik albo użyj getInitParameter() po zapisie.'),
    65: Q('A', 'wrapper.addInitParameter("limit", "5"), a potem "50". Co zobaczy serwlet?', ['50', '5', '5,50', 'null, bo nazwa się powtarza'], 'W Tomcacie druga wartość zastępuje pierwszą. Dwa miejsca z tym samym ustawieniem to pułapka.'),
    66: Q('C', 'Jak zapisać w parametrze listę trzech języków?', ['Trzy razy ta sama nazwa', 'Nie da się', 'Jeden tekst z przecinkami i split()', 'Jako tablicę Javy wpisaną w pliku web.xml'], 'Pamiętaj o strip() i o pustych częściach po podwójnym przecinku.'),
    67: Q('B', 'Czas podano jako timeout=30. Co jest niejasne?', ['Nic', 'Jednostka: sekundy czy milisekundy', 'Typ liczby', 'Czy liczba jest parzysta, czy nie'], 'Lepsze nazwy i wartości: timeoutSekund=30 albo timeout=PT30S.'),
    68: Q('C', 'Port 80801 w ustawieniach. Kiedy to wykryć?', ['Nigdy', 'Po skardze klienta', 'Przy starcie, sprawdzając zakres 1–65535', 'Dopiero przy pierwszej kopii zapasowej danych'], 'Liczba jest poprawna, ale wartość bez sensu. Sam parseInt() nie wystarczy.'),
    69: Q('C', 'W init() są trzy błędy naraz. Jak je zgłosić?', ['Tylko pierwszy', 'Żadnego', 'Wszystkie w jednym komunikacie', 'Każdy innemu klientowi, po jednym na żądanie'], 'Administrator poprawi plik raz, zamiast uruchamiać serwer trzy razy.'),
    70: Q('D', 'Po co wartość domyślna?', ['Żeby ukryć błędy', 'Bo XML jej wymaga', 'Żeby klient mógł ją zmienić', 'Żeby nie wpisywać ustawień typowych'], 'Domyślna powinna być bezpieczna: np. bez szczegółów błędów na stronie.'),
    71: Q('C', 'Jaka wartość domyślna jest bezpieczna dla „pokazujSzczegolyBledu”?', ['true', 'Losowa', 'false', 'Zależna od przeglądarki klienta'], 'Gdy ktoś zapomni wpisu na produkcji, klient nie zobaczy wnętrza aplikacji.'),
    72: Q('D', 'Co warto wypisać w dzienniku przy starcie?', ['Hasła', 'Nic', 'Numery sesji', 'Nazwę serwletu i ważne ustawienia bez tajemnic'], 'Odpowiada to na pytanie „z jakim limitem to w ogóle działa?”.'),
    73: Q('D', 'getInitParameter("Limit") zwraca null, a w web.xml jest limit. Czemu?', ['XML jest zepsuty', 'Trzeba restartu komputera', 'Liczby czyta się inaczej', 'Wielkość liter ma znaczenie'], 'Trzymaj nazwy w stałych, wtedy pomyłkę zobaczysz w jednym miejscu.'),
    74: Q('D', 'Zmieniłeś web.xml, a serwlet widzi stare wartości. Co sprawdzisz?', ['Przeglądarkę', 'Ciasteczka', 'Kolor strony', 'Czy aplikacja została uruchomiona ponownie'], 'Parametry są czytane przy starcie. Upewnij się też, że zmieniłeś plik na właściwym serwerze.'),
    75: Q('B', 'Kiedy lepiej napisać dwie klasy zamiast dwóch rejestracji?', ['Zawsze', 'Gdy różni się zachowanie, a nie tylko wartości', 'Gdy różni się miasto', 'Gdy każda strona ma inny telefon kontaktowy'], 'Parametr typ=admin z dużym if w środku to znak, że to dwa różne serwlety.'),
    76: Q('B', 'Serwlet ma 25 parametrów. Co to podpowiada?', ['Jest świetny', 'Robi zbyt wiele rzeczy', 'Trzeba dodać pamięci', 'Powinien mieć jeszcze więcej adresów'], 'Podziel go albo zgrupuj ustawienia w osobnych klasach.'),
    77: Q('A', 'Czy ServletConfig ma setInitParameter()?', ['Nie, serwlet tylko czyta', 'Tak', 'Tak, ale tylko w doPost()', 'Tak, jeśli klient jest administratorem'], 'Ustawia je ten, kto rejestruje. Serwlet nie zmienia własnej kartki.'),
    78: Q('C', 'Czy w ServletConfig można trzymać obiekt, np. połączenie z bazą?', ['Tak', 'Tak, jako JSON', 'Nie, tylko teksty', 'Tak, o ile klasa jest oznaczona Serializable'], 'Wspólny obiekt zapisz jako atrybut ServletContext, a w parametrze podaj jego nazwę.'),
    79: Q('B', 'Kto wywołuje init(ServletConfig)?', ['Klient', 'Serwer, np. Tomcat', 'Metoda main() klasy', 'Przeglądarka przy pierwszym połączeniu'], 'W teście możesz to zrobić sam, z własną atrapą.'),
    80: Q('A', 'Jaka klasa zapisuje ServletConfig za Ciebie?', ['GenericServlet', 'HttpSession', 'Tomcat', 'HttpServletRequest'], 'HttpServlet po niej dziedziczy. Dlatego super.init(config) jest konieczne.'),
    81: Q('A', 'Które wywołanie da ServletContext wewnątrz serwletu?', ['getServletConfig().getServletContext()', 'new ServletContext()', 'ServletContext.getInstance()', 'System.getServletContext()'], 'Krótsza wersja to getServletContext(). Obie prowadzą do tego samego obiektu.'),
    82: Q('A', 'Ktoś zmienił w web.xml nazwę serwletu, a mapowania nie. Co się stanie?', ['Aplikacja się nie uruchomi', 'Adres sam się poprawi', 'Parametry zostaną wspólne', 'Klient zobaczy stronę dwa razy'], 'Mapowanie wskazuje nieistniejącą nazwę. servlet-name musi być takie samo w obu miejscach.'),
    83: Q('D', 'W którym miejscu web.xml leży init-param serwletu?', ['Poza web-app', 'W servlet-mapping', 'W context-param', 'Wewnątrz elementu servlet'], 'context-param leży obok, bezpośrednio w web-app, i dotyczy całej aplikacji.'),
    84: Q('B', 'Katalog z parametru nie istnieje. Co powinien zrobić init()?', ['Nic', 'Zgłosić błąd z nazwą katalogu', 'Zapisywać do pamięci', 'Poprosić klienta o inny katalog'], 'Inaczej pierwszy wysłany plik skończy się błędem 500 u klienta.'),
    85: Q('B', 'Czy pełną ścieżkę katalogu pokazać klientowi w komunikacie?', ['Tak', 'Nie, tylko w dzienniku', 'Tak, dużymi literami', 'Tak, bo klient sam naprawi ustawienie'], 'Zdradza budowę serwera. Klientowi wystarczy „spróbuj później” i numer błędu.'),
    86: Q('A', 'VAT podano jako „23”, a cenę liczysz w double. Co poprawić?', ['Użyć BigDecimal', 'Podać VAT jako 0,23', 'Zaokrąglić VAT', 'Zapisać wynik jako tekst z przecinkiem'], 'double gubi grosze. new BigDecimal("23") z tekstu jest dokładne.'),
    87: Q('B', 'Co odróżnia parametr startowy od atrybutu ServletContext?', ['Nic', 'Parametr to stały tekst, atrybut to dowolny obiekt', 'Atrybut jest w XML', 'Parametr może zmieniać każdy klient'], 'Atrybut ustawia kod w trakcie pracy, a parametr jest gotowy przed startem.'),
    88: Q('C', 'Trzy serwery mają trzy różne pliki web.xml, zmieniane ręcznie. Co grozi?', ['Nic', 'Za dużo sesji', 'Każdy zachowa się inaczej i nikt nie wie czemu', 'Przeglądarka pobierze wszystkie trzy pliki naraz'], 'Jeden plik w repozytorium, a różnice w środowisku.'),
    89: Q('D', 'Przełącznik nowejKasy=false jest w kodzie od dwóch lat. Co zrobić?', ['Zostawić', 'Zmienić nazwę', 'Dodać drugi', 'Usunąć razem ze starym kodem'], 'Każdy przełącznik podwaja liczbę wersji do sprawdzenia.'),
    90: Q('B', 'Zgłoszenie: „Gdańsk pokazuje telefon z Krakowa”. Co sprawdzisz najpierw?', ['Bazę danych', 'Czy obie rejestracje nie mają jednego obiektu lub pola static', 'Certyfikat', 'Wersję HTML w przeglądarce klienta'], 'Pole static też jest wspólne: ostatnie init() ustawia je wszystkim.'),
    91: Q('C', 'Pole miasto oznaczono jako static. Co się stanie przy dwóch rejestracjach?', ['Błąd kompilacji', 'Każda ma swoje', 'Obie pokażą to samo miasto', 'Parametry zamienią się co drugie żądanie'], 'static należy do klasy, a nie do obiektu. Ustawienia trzymaj w zwykłych polach.'),
    92: Q('C', 'Rekrutacja: „ServletConfig a ServletContext?”', ['To samo', 'Config dla klienta, Context dla serwera', 'Config dla jednego serwletu, Context dla aplikacji', 'Config jest w Javie, a Context tylko w XML'], 'Dodaj przykład: limit jednej strony i nazwa całego sklepu.'),
    93: Q('C', 'Rekrutacja: „gdzie czytasz parametry startowe?”', ['W konstruktorze', 'W destroy()', 'W init(), od razu ze sprawdzeniem', 'W każdym doGet(), aby były świeże'], 'Wspomnij, że konstruktor nie ma jeszcze ServletConfig.'),
    94: Q('B', 'Rekrutacja: „po co super.init(config)?”', ['Dla szybkości', 'Zapisuje config, z którego korzystają inne metody', 'Uruchamia Tomcata', 'Wywołuje doGet() po raz pierwszy'], 'Bez tego getInitParameter() i getServletContext() rzucą wyjątek.'),
    95: Q('D', 'Rekrutacja: „jak zmienisz ustawienie bez kompilacji?”', ['Nie da się', 'W pliku .class', 'W adnotacji', 'W web.xml, pliku ustawień lub środowisku'], 'Adnotacja jest częścią skompilowanej klasy, więc jej zmiana wymaga budowania.'),
    96: Q('A', 'Które zdanie jest fałszywe?', ['Parametry jednego serwletu widzą wszystkie inne', 'Wartość to tekst albo null', 'init() działa raz na rejestrację', 'Serwlet nie zmienia swoich parametrów'], 'Każdy widzi tylko własne. Wspólne wartości dawaj do ServletContext.'),
    97: Q('A', 'Uporządkuj: init(), rejestracja, doGet(), konstruktor.', ['Rejestracja, konstruktor, init(), doGet()', 'Konstruktor, init(), rejestracja, doGet()', 'init(), konstruktor, doGet(), rejestracja', 'doGet(), rejestracja, init(), konstruktor'], 'Tak jest przy podaniu klasy w web.xml. Gotowy obiekt tworzysz sam tuż przed rejestracją.'),
    98: Q('B', 'Który zapis ustawień najłatwiej utrzymać?', ['Liczby rozsiane po kodzie', 'Nazwane parametry sprawdzane przy starcie', 'Kopia klasy na każde miasto', 'Wartości wpisywane przez klienta w adresie'], 'Nowe miasto to wtedy nowa rejestracja, bez zmiany kodu.'),
    99: Q('D', 'Na co zwrócisz uwagę przy przeglądzie nowego init-param?', ['Na kolor', 'Na długość pliku', 'Na liczbę komentarzy', 'Na nazwę, jednostkę, domyślną wartość i błąd dla złej'], 'Te cztery rzeczy oszczędzają potem szukania w dzienniku.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Jeden kod, wiele ról: ustawienia z zewnątrz, sprawdzone w init()', 'Każde miasto potrzebuje własnej klasy', 'Ustawienia czyta się z adresu', 'ServletConfig zastępuje bazę danych'], 'A co jest wspólne dla całej aplikacji, trafia do ServletContext.'),
  },
  grafiki: [
    { plik: 'q-obiekt', pytania: [36, 37, 90, 91], svg: ['osCzasu', { title: 'Jeden obiekt pod dwoma adresami',
      alt: 'Wejście na /krakow uruchamia init i pokazuje Kraków. Wejście na /gdansk uruchamia drugie init na tym samym obiekcie. Następne wejście na /krakow pokazuje Gdańsk.',
      actors: ['/krakow', '/gdansk'], steps: [{ who: 0, text: 'init Kraków', tone: 'net' }, { who: 0, text: 'Kraków', tone: 'ok' }, { who: 1, text: 'init Gdańsk', tone: 'vio' }, { who: 1, text: 'Gdańsk', tone: 'ok' }, { who: 0, text: 'Gdańsk', tone: 'no' }], note: 'Dwa razy new ShopServlet() i problem znika.' }] },
    { plik: 'q-zrodla', pytania: [31, 23, 24], svg: ['warstwy', { title: 'Skąd wziąć limit?',
      alt: 'Kolejność: zmienna środowiskowa SKLEP_LIMIT, parametr serwletu, parametr aplikacji, wartość domyślna w kodzie. Pierwsza znaleziona wygrywa.',
      rows: [{ name: '1. środowisko', desc: 'SKLEP_LIMIT=50', tag: 'ten serwer', tone: 'ok' }, { name: '2. ServletConfig', desc: 'limit=5', tag: 'ten serwlet', tone: 'net' }, { name: '3. ServletContext', desc: 'limit=8', tag: 'aplikacja', tone: 'vio' }, { name: '4. kod', desc: 'domyślnie 10', tag: 'zapas', tone: 'host' }], note: 'Tę kolejność piszesz sam. Serwer nie szuka w innych miejscach za Ciebie.' }] },
    { plik: 'q-brak', pytania: [7, 10, 14, 44], svg: ['warstwy', { title: 'Co zrobić z wartością limit?',
      alt: 'Brak wpisu daje null, użyj wartości domyślnej. Pusty tekst: błąd. Tekst abc: błąd. 500 poza zakresem: błąd. 20: dobrze.',
      rows: [{ name: 'null', desc: 'nikt nic nie wpisał', tag: 'domyślna 10', tone: 'net' }, { name: '"" lub spacje', desc: 'niedokończony wpis', tag: 'błąd startu', tone: 'no' }, { name: '"abc"', desc: 'nie jest liczbą', tag: 'błąd startu', tone: 'no' }, { name: '"500"', desc: 'liczba poza zakresem 1–100', tag: 'błąd startu', tone: 'no' }, { name: '" 20 "', desc: 'strip() i parseInt()', tag: '20', tone: 'ok' }], note: 'Literówka w nazwie też wygląda jak null. Sprawdzaj nieznane nazwy.' }] },
    { plik: 'q-super', pytania: [20, 34, 80, 94], svg: ['przeplyw', { title: 'Czemu brak super.init(config) psuje serwlet?',
      alt: 'Tomcat woła init z config. Twoja metoda nie woła super. GenericServlet nie zapisuje config. getInitParameter rzuca wyjątek, a klient dostaje 500.',
      steps: [{ code: 'init(config)', lines: ['woła', 'Tomcat'], tone: 'net' }, { code: 'bez super', lines: ['config nikt', 'nie zapisał'], tone: 'vio' }, { code: 'getInit…()', lines: ['szuka w polu', 'z null'], tone: 'host' }, { code: '500', lines: ['Null-', 'PointerException'], tone: 'no' }], note: 'Nadpisz init() bez parametru, a nie będzie czego zapomnieć.' }] },
    { plik: 'q-klient', pytania: [12, 13, 29, 57], svg: ['warstwy', { title: 'GET /produkty?limit=500',
      alt: 'getParameter limit daje 500 od klienta. getInitParameter limit daje 20 z ustawień. Math.min daje 20, tyle pokazujemy.',
      rows: [{ name: 'getParameter()', desc: 'z adresu, wpisał klient', tag: '500', tone: 'no' }, { name: 'getInitParameter()', desc: 'z rejestracji, klient nie zmieni', tag: '20', tone: 'net' }, { name: 'Math.min(500, 20)', desc: 'tyle produktów wyślemy', tag: '20', tone: 'ok' }], note: 'Klient wybiera, ale tylko w granicach z ustawień.' }] },
  ],
};
