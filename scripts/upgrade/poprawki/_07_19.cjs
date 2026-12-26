// 07/19 JSP: strony uruchamiane w Tomcacie z Jasperem i JSTL. W szablonach §{ oznacza dolar z klamra (na koncu zamieniane).
const { auto, main, metoda, KL, Q, wciecie } = require('./_07_wspolne.cjs');
const SITE = `// mała aplikacja z prawdziwym silnikiem JSP; potrzebuje tomcat-embed-jasper i JSTL
static class Site implements AutoCloseable {
    private static final Logger LOG = Logger.getLogger("org.apache");
    private final Path folder = Files.createTempDirectory("strona");
    private final Tomcat tomcat = new Tomcat();
    private final HttpClient client = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
    final Context context;

    Site() throws IOException {
        LOG.setLevel(Level.OFF);
        tomcat.setBaseDir(folder.resolve("serwer").toString());
        tomcat.setPort(0);
        tomcat.getConnector();
        context = tomcat.addWebapp("", Files.createDirectories(folder.resolve("www")).toString());
        context.setParentClassLoader(Site.class.getClassLoader());
    }

    Site page(String path, String text) throws IOException {
        Path file = folder.resolve("www" + path);
        Files.createDirectories(file.getParent());
        Files.writeString(file, text); // UTF-8
        return this;
    }

    Site servlet(String path, HttpServlet servlet) {
        Tomcat.addServlet(context, path, servlet);
        context.addServletMappingDecoded(path, path);
        return this;
    }

    Site start() throws LifecycleException {
        tomcat.start();
        return this;
    }

    HttpResponse<String> open(String path) throws IOException, InterruptedException {
        return client.send(HttpRequest.newBuilder(address(path)).build(), HttpResponse.BodyHandlers.ofString());
    }

    HttpResponse<String> post(String path, String form) throws IOException, InterruptedException {
        return client.send(HttpRequest.newBuilder(address(path)).header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form)).build(), HttpResponse.BodyHandlers.ofString());
    }

    String get(String path) throws IOException, InterruptedException {
        return oneLine(open(path).body());
    }

    private URI address(String path) {
        return URI.create("http://localhost:" + tomcat.getConnector().getLocalPort() + path);
    }

    @Override
    public void close() throws IOException, LifecycleException {
        tomcat.stop();
        tomcat.destroy();
        try (Stream<Path> files = Files.walk(folder)) {
            files.sorted(Comparator.reverseOrder()).forEach(file -> file.toFile().delete());
        }
    }
}

static String oneLine(String html) {
    return html.replaceAll("\\\\s+", " ").strip();
}

`;
const SHOW = `// ustawia dane i oddaje je stronie, tak jak serwlet w prawdziwej aplikacji
static class ShowServlet extends HttpServlet {
    private final String page;
    private final Map<String, ?> model;

    ShowServlet(String page, Map<String, ?> model) {
        this.page = page;
        this.model = model;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        model.forEach(request::setAttribute);
        request.getRequestDispatcher(page).forward(request, response);
    }
}

static final String HEAD = """
        <%@ page contentType="text/html;charset=UTF-8" %>
        <%@ taglib prefix="c" uri="jakarta.tags.core" %>
        """;

`;
const RENDER = `static String render(String jsp, Map<String, ?> model) throws Exception {
    try (Site site = new Site().page("/WEB-INF/strona.jsp", HEAD + jsp).servlet("/strona", new ShowServlet("/WEB-INF/strona.jsp", model)).start()) {
        return site.get("/strona");
    }
}

`;
const imp = (k) => {
  let s = auto(k, ['net.CookieManager']);
  for (const x of ['org.apache.catalina.LifecycleException', 'java.util.logging.Logger', 'java.util.logging.Level', 'org.apache.catalina.Context', 'java.math.BigDecimal', 'java.time.LocalDate', 'java.time.format.DateTimeFormatter', 'java.util.concurrent.CopyOnWriteArrayList'])
    if (new RegExp(`\\b${x.split('.').pop()}\\b`).test(k) && !s.includes(`import ${x};`)) s = `import ${x};\n` + s;
  return s;
};
const R = (kod) => imp(SITE + SHOW + RENDER + kod); // jedna strona z danymi
const W = (kod) => imp(SITE + SHOW + kod); // kilka stron
const O = (kod) => imp(SITE + kod); // bez pomocnikow
const U = (b) => `try (Site site = new Site()) {\n${wciecie(b, 4)}\n}`;
const T = (s) => '"""\n' + wciecie(s, 8) + '\n        """';
const J = (l, q, o, w, kod, sp = {}) => Q(l, q, o, w, kod, { jsp: 1, ...sp });
const opis = {
  teoria: [
    { naglowek: 'O czym jest ta ostatnia lekcja rozdziału', nowyNaglowek: 'O czym jest ta lekcja', tekst: 'Sklejanie HTML w `print()` szybko staje się nieczytelne. JSP odwraca to: piszesz zwykłą stronę, a w środku wstawiasz dane. Nowe projekty wybierają zwykle coś innego, ale w firmach działa mnóstwo stron JSP. Nauczysz się je czytać, naprawiać i pisać bez typowych dziur.' },
    { naglowek: 'Czym jest JSP', nowyNaglowek: 'Strona, która zamienia się w serwlet', tekst: 'Przy pierwszym wejściu serwer tłumaczy plik `.jsp` na klasę Javy i ją kompiluje. Potem działa już zwykły serwlet:', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Od pliku do strony',
      alt: 'Plik lista.jsp staje się klasą lista_jsp.java, potem lista_jsp.class, a ta wypisuje HTML dla przeglądarki.',
      steps: [{ code: 'lista.jsp', lines: ['HTML', 'i dane'], tone: 'net' }, { code: '.java', lines: ['silnik', 'Jasper'], tone: 'vio' }, { code: '.class', lines: ['kompilacja,', 'jeden raz'], tone: 'vio' }, { code: 'HTML', lines: ['przy każdym', 'wejściu'], tone: 'ok' }], note: 'Dlatego pierwsze wejście trwa dłużej, a następne są szybkie.' }] } },
    { naglowek: 'JSP jako serwlet w przebraniu', nowyNaglowek: 'Druk z pustymi miejscami', tekst: 'Wyobraź sobie zaproszenie z pustymi kreskami: „Cześć, ____!”. Drukarnia przygotowuje wzór raz, a potem tylko wpisuje imiona. Wzór to plik JSP, imiona to dane z serwletu. Kto projektuje zaproszenie, nie musi wiedzieć, skąd wzięła się lista gości.' },
    { naglowek: 'Klasyczny JSP ze scriptletami', nowyNaglowek: 'Stary styl: Java w stronie', tekst: 'Kod w `<% %>` spotkasz w starych projektach. Naucz się go czytać, ale nowego nie pisz:', kod: `<%@ page contentType="text/html;charset=UTF-8" import="java.util.List" %>
<ul>
<% for (String user : (List<String>) request.getAttribute("users")) { %>   <%-- zwykła Java --%>
    <li><%= user %></li>                                                  <%-- wypisz wartość --%>
<% } %>                                                                  <%-- tę klamrę łatwo zgubić --%>
</ul>` },
    { naglowek: 'Expression Language (EL) — ${...}', nowyNaglowek: 'Praktyka: dane przez ${…}', tekst: 'Krótki zapis czyta dane z żądania, sesji i aplikacji:', kod: `\${user.name}               // user.getName(); brak atrybutu user daje pusty tekst
\${user.addres}             // literówka w nazwie pola daje błąd 500
\${prices['duże buty']}     // wartość z mapy
\${users[0]}                // element listy
\${param.id}                // parametr z adresu
\${sessionScope.user.name}  // tylko z sesji
\${empty cart}              // null, pusty tekst albo pusta lista
\${age ge 18 ? 'tak' : 'nie'}

// Szukanie nazwy: strona, żądanie, sesja, aplikacja. Pierwsza znaleziona wygrywa.` },
    { naglowek: 'JSTL — JSP Standard Tag Library', nowyNaglowek: 'Praktyka: pętle i warunki', tekst: 'Znaczniki `c:` zastępują Javę w stronie:', kod: `<%@ taglib prefix="c" uri="jakarta.tags.core" %>

<c:if test="\${empty products}">
    <p>Nic nie znaleziono</p>
</c:if>

<ul>
    <c:forEach var="product" items="\${products}" varStatus="row">
        <li>\${row.count}. <c:out value="\${product.name}"/></li>
    </c:forEach>
</ul>

<c:choose>
    <c:when test="\${order.paid}">Opłacone</c:when>
    <c:otherwise>Czeka na wpłatę</c:otherwise>
</c:choose>` },
    { naglowek: 'Jak zastosować wzorzec Model 2 w JSP', nowyNaglowek: 'Podział pracy: serwlet i strona', tekst: 'Serwlet myśli, a strona tylko pokazuje:', grafika: { plik: 'narzedzie', svg: ['osCzasu', { title: 'Wejście na /produkty',
      alt: 'Przeglądarka prosi serwlet, serwlet pobiera dane i ustawia atrybut, robi forward do JSP, JSP tworzy HTML.',
      actors: ['przeglądarka', 'serwlet', 'JSP'], steps: [{ who: 0, text: '/produkty', tone: 'net' }, { who: 1, text: 'pobiera dane', tone: 'vio' }, { who: 1, text: 'setAttribute', tone: 'vio' }, { who: 2, text: 'tworzy HTML', tone: 'ok' }, { who: 0, text: 'widzi listę', tone: 'net' }], note: 'Plik JSP leży w WEB-INF, więc nikt nie otworzy go z pominięciem serwletu.' }] } },
    { naglowek: 'Dyrektywy, deklaracje i wzorzec Model 2', nowyNaglowek: 'Ściąga', tekst: 'Znaki, które spotkasz w plikach JSP:', kod: `<%@ page … %>       ustawienia strony: kodowanie, importy
<%@ taglib … %>     podłącza znaczniki, np. c:
<%@ include … %>    wkleja plik przed kompilacją
<jsp:include …/>    uruchamia inną stronę i wstawia jej wynik
<% … %>             kod Javy (stary styl)
<%= … %>            wypisz wartość (stary styl)
<%! … %>            pole klasy, wspólne dla wszystkich klientów
<%-- … --%>         komentarz, nie trafi do przeglądarki
<!-- … -->          komentarz HTML, klient go zobaczy

c:out  c:if  c:choose  c:forEach  c:set  c:url     podstawa
fmt:formatNumber  fmt:message                      liczby i tłumaczenia
fn:length  fn:escapeXml                            funkcje w \${…}

gt >   lt <   ge >=   le <=   eq ==   ne !=   and &&   or ||   not !` },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Panele w bankach i urzędach, które działają od lat.\n- Zgłoszenie „dodaj kolumnę do tabeli” w starym sklepie.\n- Przenoszenie stron na Thymeleaf, zwykle po jednej.\n- Zmiana `javax` na `jakarta` przy nowym Tomcacie. Zmieniają się też adresy znaczników.' },
    { naglowek: 'Pułapka: XSS przez niebezpieczne wstawianie danych użytkownika', nowyNaglowek: 'Pułapki', tekst: '- `${opinia}` nie zabezpiecza HTML. Używaj `c:out` albo `fn:escapeXml()`.\n- Brak kodowania w `page` psuje polskie litery.\n- `<%! int n; %>` to jedno pole dla wszystkich klientów.\n- Brak `taglib`: znacznik `<c:if>` trafi do HTML jak zwykły tekst.\n- `test="cena > 5"` bez `${}` to zawsze fałsz.\n- Plik `.jspf` poza `WEB-INF` pokaże klientowi swój kod.' },
    { naglowek: 'Niebezpieczne wstawienie danych użytkownika', nowyNaglowek: 'Źle: strona robi wszystko', tekst: 'Zapytanie do bazy, dziura SQL i dziura XSS w jednym pliku:', kod: `<%@ page import="java.sql.*" %>
<%
    Connection connection = DriverManager.getConnection(URL, "root", "root");      // hasło w stronie
    ResultSet rows = connection.createStatement().executeQuery(
            "SELECT * FROM opinie WHERE produkt = " + request.getParameter("id")); // SQL od klienta
    while (rows.next()) {
%>
    <p><%= rows.getString("tekst") %></p>                                          <%-- HTML od klienta --%>
<% } %>                                                                           <%-- nikt nie zamyka połączenia --%>` },
    { naglowek: 'Naprawa: c:out z automatycznym escapowaniem', nowyNaglowek: 'Dobrze: strona tylko pokazuje', tekst: 'Dane przygotował serwlet, a tekst klienta przechodzi przez `c:out`:', kod: `<%-- WEB-INF/opinie.jsp --%>
<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<%@ taglib prefix="fn" uri="jakarta.tags.functions" %>

<c:forEach var="review" items="\${reviews}">
    <p title="\${fn:escapeXml(review.author)}"><c:out value="\${review.text}"/></p>
</c:forEach>

<%-- <script> od klienta pojawi się jako zwykły napis --%>` },
    { naglowek: 'Kiedy JSP, a kiedy nowoczesna alternatywa', tekst: '- Istniejąca aplikacja JSP: poprawiaj na miejscu i usuwaj Javę ze stron.\n- Nowa strona tworzona na serwerze: Thymeleaf. Sam zabezpiecza tekst.\n- Ekran jak aplikacja: React i API z JSON.\n\nTo koniec serwletów. Spring w środku robi to samo: przyjmuje żądanie, woła Twoją metodę i oddaje dane widokowi. Teraz wiesz, co dzieje się pod spodem.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom pierwszą stronę JSP i sprawdź, że naprawdę jest serwletem. Pokaż też, że HTML powstaje przy każdym wejściu.', hint: 'Potrzebujesz tomcat-embed-jasper. W stronie: <%= this instanceof jakarta.servlet.Servlet %>.', solution: O(main(U(`site.page("/czesc.jsp", ${T(`<%@ page contentType="text/html;charset=UTF-8" %>
<h1>Cześć, §{param.imie}!</h1>
<p>serwlet: <%= this instanceof jakarta.servlet.Servlet %>, klasa: <%= getClass().getSimpleName() %></p>`)}).start();
System.out.println(site.get("/czesc.jsp?imie=Ala"));
System.out.println(site.get("/czesc.jsp?imie=Olek"));
// <h1>Cześć, Ala!</h1> <p>serwlet: true, klasa: czesc_jsp</p>, potem to samo z Olkiem`))) },
    2: { prompt: 'Przekaż stronie z serwletu imię i liczbę punktów. Sprawdź, co pokaże ${…}, gdy atrybutu nie ma.', hint: 'request.setAttribute() i forward(). Brakująca nazwa daje pusty tekst, a nie „null”.', solution: R(main(`String page = "<p>§{imie} ma §{punkty} pkt [§{brak}]</p>";
System.out.println(render(page, Map.of("imie", "Ala", "punkty", 7))); // <p>Ala ma 7 pkt []</p>
System.out.println(render(page, Map.of("Imie", "Ala")));              // <p> ma  pkt []</p> - wielkość liter ma znaczenie`)) },
    3: { prompt: 'Pokaż miasto klienta: ${user.address.city}. Sprawdź brak adresu i literówkę w nazwie pola. Który błąd widać?', hint: 'EL szuka publicznej metody getCity() w publicznej klasie. null po drodze daje pusty tekst.', solution: W(`public static class Address {
    public String getCity() {
        return "Radom";
    }
}

public static class User {
    private final Address address;

    User(Address address) {
        this.address = address;
    }

    public Address getAddress() {
        return address;
    }
}

` + main(`Map<String, String> pages = new LinkedHashMap<>();
pages.put("dobra", "[§{user.address.city}]");
pages.put("literówka", "[§{user.addres.city}]");
for (User user : List.of(new User(new Address()), new User(null))) {
    for (var page : pages.entrySet()) {
        try (Site site = new Site().page("/WEB-INF/a.jsp", HEAD + page.getValue()).servlet("/strona", new ShowServlet("/WEB-INF/a.jsp", Map.of("user", user))).start()) {
            HttpResponse<String> response = site.open("/strona");
            System.out.println(page.getKey() + ": " + response.statusCode() + (response.statusCode() == 200 ? " " + oneLine(response.body()) : ""));
        }
    }
}
// dobra: 200 [Radom]; literówka: 500; dobra: 200 []; literówka: 500
// Brak danych jest cichy, a zła nazwa pola głośna.`)) },
    4: { prompt: 'Pokaż „Koszyk jest pusty” dla braku koszyka i pustej listy, a inaczej liczbę produktów.', hint: '${empty cart} obejmuje null i pustą listę. Liczba: ${cart.size()}.', solution: R(main(`String page = ${T(`<c:choose>
    <c:when test="§{empty cart}">Koszyk jest pusty</c:when>
    <c:otherwise>Produkty: §{cart.size()}</c:otherwise>
</c:choose>`)};
System.out.println(render(page, Map.of()));                                  // Koszyk jest pusty
System.out.println(render(page, Map.of("cart", List.of())));                  // Koszyk jest pusty
System.out.println(render(page, Map.of("cart", List.of("buty", "kapcie")))); // Produkty: 2`)) },
    5: { prompt: 'Wypisz tabelę produktów z numerem wiersza i ceną. Sumę policz w Javie, nie w stronie.', hint: 'varStatus="row" i ${row.count}. Produkt może być mapą albo klasą z getterami.', solution: R(`public static class Product {
    private final String name;
    private final int price;

    Product(String name, int price) {
        this.name = name;
        this.price = price;
    }

    public String getName() {
        return name;
    }

    public int getPrice() {
        return price;
    }
}

` + main(`List<Product> products = List.of(new Product("buty", 120), new Product("kapcie", 30));
String page = ${T(`<table>
    <c:forEach var="product" items="§{products}" varStatus="row">
        <tr><td>§{row.count}</td><td><c:out value="§{product.name}"/></td><td>§{product.price} zł</td></tr>
    </c:forEach>
</table>
<p>Razem: §{total} zł</p>`)};
int total = products.stream().mapToInt(Product::getPrice).sum(); // liczenie da się sprawdzić testem bez strony
System.out.println(render(page, Map.of("products", products, "total", total)).replace("</tr> ", "</tr>\\n"));
// 1 buty 120 zł, 2 kapcie 30 zł, Razem: 150 zł
// Rekord w Tomcacie 10 wymaga nawiasów: §{product.name()}. Od Tomcata 11 działa też §{product.name}.`)) },
    6: { prompt: 'Strona szukania powtarza wpisany tekst. Pokaż atak przez ${param.q}, potem popraw napis i atrybut value.', hint: 'c:out w treści, fn:escapeXml() w atrybucie.', solution: O(main(U(`site.page("/zla.jsp", "<p>Szukasz: §{param.q}</p>");
site.page("/dobra.jsp", ${T(`<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<%@ taglib prefix="fn" uri="jakarta.tags.functions" %>
<p>Szukasz: <c:out value="§{param.q}"/></p>
<input name="q" value="§{fn:escapeXml(param.q)}">`)}).start();
String attack = URLEncoder.encode("\\"><script>alert(1)</script>", StandardCharsets.UTF_8);
for (String page : List.of("/zla.jsp", "/dobra.jsp")) {
    String html = site.get(page + "?q=" + attack);
    System.out.println(page + " skrypt działa: " + html.contains("<script>"));
    System.out.println(html);
}
// zla: true, dobra: false. Znak " zamieniony na &#034; nie zamknie atrybutu value.`))) },
    7: { prompt: 'Przepisz stronę ze scriptletami (lista produktów tańszych niż 100) na EL i JSTL. Udowodnij, że HTML jest taki sam.', hint: 'Filtr przenieś do serwletu. W stronie zostaje sama pętla.', solution: R(main(`List<Map<String, Object>> products = List.of(Map.of("name", "buty", "price", 120), Map.of("name", "kapcie", "price", 30), Map.of("name", "klapki", "price", 45));
String before = ${T(`<%@ page import="java.util.*" %>
<ul>
<% for (Map<String, Object> product : (List<Map<String, Object>>) request.getAttribute("products")) {
       if ((Integer) product.get("price") < 100) { %>
    <li><%= product.get("name") %></li>
<%     }
   } %>
</ul>`)};
String after = ${T(`<ul>
<c:forEach var="product" items="§{cheap}">
    <li><c:out value="§{product.name}"/></li>
</c:forEach>
</ul>`)};
List<Map<String, Object>> cheap = products.stream().filter(product -> (Integer) product.get("price") < 100).toList();
String old = render(before, Map.of("products", products));
String fresh = render(after, Map.of("cheap", cheap));
System.out.println(fresh); // <ul> <li>kapcie</li> <li>klapki</li> </ul>
System.out.println("bez zmian: " + old.equals(fresh)); // true`)) },
    8: { prompt: 'Pokaż stan zamówienia po polsku: NEW, PAID, SENT. Nieznany stan nie może dać pustego miejsca.', hint: 'c:choose. Typ enum można porównać z tekstem: ${status == \'NEW\'}.', solution: R(`public enum Status { NEW, PAID, SENT, RETURNED }

` + main(`String page = ${T(`<c:choose>
    <c:when test="§{status == 'NEW'}">czeka na wpłatę</c:when>
    <c:when test="§{status == 'PAID'}">pakujemy</c:when>
    <c:when test="§{status == 'SENT'}">w drodze</c:when>
    <c:otherwise>stan: §{status}</c:otherwise>
</c:choose>`)};
for (Status status : Status.values()) System.out.println(status + " => " + render(page, Map.of("status", status)));
// czeka na wpłatę, pakujemy, w drodze, stan: RETURNED
// Przy wielu stronach lepiej dodać do enuma metodę getLabel() i pisać §{status.label}.`)) },
    9: { prompt: 'Sprawdź rachunki w ${…}: 10/4, "2"+3, łączenie tekstów i porównanie tekstu z liczbą. Wypisz, co Cię zaskoczyło.', hint: 'W EL + zawsze dodaje liczby. Teksty łączy +=.', solution: R(main(`Map<String, String> examples = new LinkedHashMap<>();
examples.put("10 / 4", "§{10 / 4}");         // 2.5, a w Javie byłoby 2
examples.put("'2' + 3", "§{'2' + 3}");       // 5, a w Javie "23"
examples.put("'a' += 'b'", "§{'a' += 'b'}"); // ab
examples.put("'10' > 9", "§{'10' > 9}");     // true, bo tekst zamienia się na liczbę
examples.put("'10' > '9'", "§{'10' > '9'}"); // false, bo dwa teksty porównuje jak w słowniku
String page = examples.values().stream().collect(Collectors.joining(";"));
String[] results = render(page, Map.of()).split(";");
int i = 0;
for (String name : examples.keySet()) System.out.println(name + " = " + results[i++]);
// Ceny licz w Javie na BigDecimal, a stronie oddaj gotowy wynik.`)) },
    10: { prompt: 'Polskie litery w pliku JSP zmieniają się w krzaki. Pokaż to i napraw jedną linią.', hint: '<%@ page contentType="text/html;charset=UTF-8" %> mówi i serwerowi, i przeglądarce.', solution: O(main(U(`String text = "<p>żółte buty</p>";
site.page("/zla.jsp", text).page("/dobra.jsp", "<%@ page contentType=\\"text/html;charset=UTF-8\\" %>" + text).start();
for (String page : List.of("/zla.jsp", "/dobra.jsp")) {
    HttpResponse<String> response = site.open(page);
    System.out.println(page + " " + response.headers().firstValue("Content-Type").orElse("-") + ", napis dobry: " + response.body().contains("żółte buty"));
}
// zla: ISO-8859-1, false; dobra: UTF-8, true
// Dla całej aplikacji ustawisz to w web.xml: jsp-config, jsp-property-group, page-encoding.`))) },
    11: { prompt: 'Zmienna w <%! %> i zmienna w <% %> wyglądają podobnie. Wejdź na stronę trzy razy i pokaż różnicę.', hint: '<%! %> tworzy pole klasy, a <% %> zmienną w metodzie.', solution: O(main(U(`site.page("/licznik.jsp", ${T(`<%! int shared = 0; %>
<% int local = 0; %>
pole: <%= ++shared %>, zmienna: <%= ++local %>`)}).start();
for (int i = 0; i < 3; i++) System.out.println(site.get("/licznik.jsp"));
// pole: 1, 2, 3; zmienna zawsze 1
// Pole jest wspólne dla wszystkich klientów. Zapisane w nim imię zobaczy ktoś inny.`))) },
    12: { prompt: 'Wypisz okruszki nawigacji „Sklep / Buty / Kalosze”: ukośnik między elementami, a ostatni element bez linku.', hint: 'varStatus daje first, last, index i count.', solution: R(main(`String page = ${T(`<c:forEach var="step" items="§{steps}" varStatus="row">
    <c:if test="§{not row.first}">/</c:if>
    <c:choose>
        <c:when test="§{row.last}"><b>§{step.name}</b></c:when>
        <c:otherwise><a href="§{step.url}">§{step.name}</a></c:otherwise>
    </c:choose>
</c:forEach>`)};
System.out.println(render(page, Map.of("steps", List.of(Map.of("name", "Sklep", "url", "/"), Map.of("name", "Buty", "url", "/buty"), Map.of("name", "Kalosze", "url", "/kalosze")))));
System.out.println(render(page, Map.of("steps", List.of(Map.of("name", "Sklep", "url", "/")))));
// <a href="/">Sklep</a> / <a href="/buty">Buty</a> / <b>Kalosze</b>, potem samo <b>Sklep</b>`)) },
    13: { prompt: 'Ta sama nazwa „jezyk” jest w żądaniu, sesji i aplikacji. Którą pokaże ${jezyk}? Usuwaj po kolei i sprawdzaj.', hint: 'Kolejność szukania: strona, żądanie, sesja, aplikacja. Konkretne miejsce: sessionScope.jezyk.', solution: O(KL('LanguageServlet', metoda('doGet', `int from = Integer.parseInt(request.getParameter("od"));
if (from <= 1) request.setAttribute("jezyk", "zadanie");
if (from <= 2) request.getSession().setAttribute("jezyk", "sesja");
else request.getSession().removeAttribute("jezyk");
getServletContext().setAttribute("jezyk", "aplikacja");
request.getRequestDispatcher("/WEB-INF/a.jsp").forward(request, response);`, 'ServletException, IOException')) + main(U(`site.page("/WEB-INF/a.jsp", "§{jezyk} (w sesji: §{sessionScope.jezyk})").servlet("/strona", new LanguageServlet()).start();
for (int from = 1; from <= 3; from++) System.out.println(site.get("/strona?od=" + from));
// zadanie (w sesji: sesja), sesja (w sesji: sesja), aplikacja (w sesji: )
// Gdy miejsce ma znaczenie, na przykład dla zalogowanej osoby, pisz sessionScope.`))) },
    14: { prompt: 'Wypisz mapę „produkt → liczba sztuk” posortowaną po nazwie. Osobno pokaż wartość dla klucza ze spacją.', hint: 'W pętli po mapie masz ${e.key} i ${e.value}. Kolejność zależy od rodzaju mapy.', solution: R(main(`Map<String, Integer> stock = new TreeMap<>(Map.of("kapcie", 4, "buty", 2, "gumowe kalosze", 0)); // TreeMap sortuje po kluczu
String page = ${T(`<c:forEach var="e" items="§{stock}">§{e.key}: <c:out value="§{e.value == 0 ? 'brak' : e.value}"/>; </c:forEach>
kalosze: §{stock['gumowe kalosze']}`)};
System.out.println(render(page, Map.of("stock", stock)));
// buty: 2; gumowe kalosze: brak; kapcie: 4; kalosze: 0`)) },
    15: { prompt: 'Formularz opinii: zły wpis wraca z komunikatem i z wpisanym tekstem, a dobry kończy się kodem 303.', hint: 'Przy błędzie zrób forward do tego samego JSP. Wpisany tekst zabezpiecz.', solution: O(`static final String FORM = ${T(`<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<form method="post" action="opinia">
    <textarea name="tekst"><c:out value="§{param.tekst}"/></textarea>
    <c:if test="§{not empty error}"><b><c:out value="§{error}"/></b></c:if>
    <button>Wyślij</button>
</form>`)};

` + KL('ReviewServlet', metoda('doPost', `request.setCharacterEncoding("UTF-8");
String text = String.valueOf(request.getParameter("tekst")).strip();
if (text.length() < 5) {
    request.setAttribute("error", "Napisz przynajmniej 5 znaków");
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    request.getRequestDispatcher("/WEB-INF/opinia.jsp").forward(request, response);
    return; // po forward nic więcej
}
response.setStatus(HttpServletResponse.SC_SEE_OTHER); // zapis w bazie, potem nowa strona
response.setHeader("Location", request.getContextPath() + "/dzieki");`, 'ServletException, IOException')) + main(U(`site.page("/WEB-INF/opinia.jsp", FORM).servlet("/opinia", new ReviewServlet()).start();
for (String text : List.of("<b>", "super buty")) {
    HttpResponse<String> response = site.post("/opinia", "tekst=" + URLEncoder.encode(text, StandardCharsets.UTF_8));
    System.out.println(response.statusCode() + " " + oneLine(response.body()) + response.headers().firstValue("Location").orElse(""));
}
// 400 z &lt;b&gt; w polu i komunikatem; 303 /dzieki`))) },
    16: { prompt: 'Wypisz kategorie z produktami w środku. Dla pustej kategorii pokaż „wkrótce”.', hint: 'Pętla w pętli: items="${category.products}". Nazwy zmiennych muszą się różnić.', solution: R(main(`List<Map<String, Object>> categories = List.of(Map.of("name", "Buty", "products", List.of("kalosze", "sandały")), Map.of("name", "Czapki", "products", List.of()));
String page = ${T(`<c:forEach var="category" items="§{categories}">
    <h2><c:out value="§{category.name}"/></h2>
    <c:forEach var="product" items="§{category.products}"><p><c:out value="§{product}"/></p></c:forEach>
    <c:if test="§{empty category.products}"><p>wkrótce</p></c:if>
</c:forEach>`)};
System.out.println(render(page, Map.of("categories", categories)));
// <h2>Buty</h2> <p>kalosze</p><p>sandały</p> <h2>Czapki</h2> <p>wkrótce</p>
// Produkty pobierz jednym zapytaniem, a nie osobno dla każdej kategorii.`)) },
    17: { prompt: 'Zbuduj listę wyboru rozmiaru. Wybrany rozmiar ma mieć selected, a niedostępne disabled.', hint: 'Warunek w środku znacznika: ${size == chosen ? \'selected\' : \'\'}.', solution: R(main(`String page = ${T(`<select name="rozmiar">
<c:forEach var="size" items="§{sizes}">
    <option §{size == chosen ? 'selected' : ''} §{soldOut.contains(size) ? 'disabled' : ''}>§{size}</option>
</c:forEach>
</select>`)};
System.out.println(render(page, Map.of("sizes", List.of(38, 39, 40), "chosen", 39, "soldOut", Set.of(40))).replaceAll(" +>", ">"));
// 38, 39 z selected, 40 z disabled
// To tylko wygląd. Serwlet i tak musi sprawdzić, czy przysłany rozmiar jest dostępny.`)) },
    18: { prompt: 'Pokaż 1234,5 po polsku i po angielsku z dwoma miejscami po przecinku. Datę sformatuj w Javie.', hint: 'fmt:setLocale i fmt:formatNumber. fmt:formatDate nie zna LocalDate.', solution: R(main(`String page = ${T(`<%@ taglib prefix="fmt" uri="jakarta.tags.fmt" %>
<fmt:setLocale value="pl_PL"/><fmt:formatNumber value="§{price}" minFractionDigits="2" maxFractionDigits="2"/> zł;
<fmt:setLocale value="en_US"/><fmt:formatNumber value="§{price}" minFractionDigits="2" maxFractionDigits="2"/>;
§{date}`)};
String date = LocalDate.of(2026, 12, 6).format(DateTimeFormatter.ofPattern("d.MM.yyyy"));
System.out.println(render(page, Map.of("price", new BigDecimal("1234.5"), "date", date)).replace('\\u00A0', ' '));
// 1 234,50 zł; 1,234.50; 6.12.2026
// W polskim zapisie odstęp to twarda spacja, której przeglądarka nie złamie na dwie linie.`)) },
    19: { prompt: 'Wstaw nagłówek na dwa sposoby: <%@ include %> i <jsp:include>. Sprawdź, który widzi zmienną strony i który przyjmuje parametr.', hint: 'Pierwszy wkleja tekst przed kompilacją, a drugi uruchamia osobną stronę.', solution: O(main(U(`site.page("/WEB-INF/menu.jspf", "[menu dla <%= name %>]");
site.page("/WEB-INF/tytul.jsp", "[tytul §{param.tekst}, zmienna name: §{name}]");
site.page("/a.jsp", ${T(`<% String name = "Ala"; %>
<%@ include file="/WEB-INF/menu.jspf" %>
<jsp:include page="/WEB-INF/tytul.jsp"><jsp:param name="tekst" value="Buty"/></jsp:include>`)}).start();
System.out.println(site.get("/a.jsp"));
// [menu dla Ala] [tytul Buty, zmienna name: ]
// Wspólny nagłówek najczęściej wstawisz przez include, a część z własnymi danymi przez jsp:include.`))) },
    20: { prompt: 'Strona rzuca wyjątek z hasłem w treści. Pokaż klientowi spokojną stronę z numerem zgłoszenia i kodem 500.', hint: '<%@ page errorPage="…" %> i strona z isErrorPage="true". Treść wyjątku zapisz tylko w dzienniku.', solution: O(main(U(`site.page("/raport.jsp", ${T(`<%@ page errorPage="/WEB-INF/blad.jsp" %>
<% if (true) throw new IllegalStateException("haslo=tajne"); %>`)});
site.page("/WEB-INF/blad.jsp", ${T(`<%@ page contentType="text/html;charset=UTF-8" isErrorPage="true" %>
<% String id = "Z-17"; // w aplikacji losowy
   application.log(id, exception); %>
<h1>Coś poszło nie tak</h1><p>Numer zgłoszenia: <%= id %></p>`)}).start();
HttpResponse<String> response = site.open("/raport.jsp");
System.out.println(response.statusCode() + " " + oneLine(response.body()));
System.out.println("hasło widoczne: " + response.body().contains("tajne")); // false
// Lepiej ustawić to raz dla całej aplikacji: error-page w web.xml.`))) },
    21: { prompt: 'Złóż stronę produktu: serwlet sprawdza numer (400, 404), pobiera dane i oddaje je JSP w WEB-INF.', hint: 'Wejście wprost na plik w WEB-INF ma dać 404.', solution: O(`static final Map<Integer, Map<String, Object>> PRODUCTS = Map.of(1, Map.of("name", "buty", "price", 120));

` + KL('ProductServlet', metoda('doGet', `String id = String.valueOf(request.getParameter("id"));
if (!id.matches("[0-9]{1,6}")) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
Map<String, Object> product = PRODUCTS.get(Integer.valueOf(id));
if (product == null) {
    response.sendError(HttpServletResponse.SC_NOT_FOUND);
    return;
}
request.setAttribute("product", product);
request.getRequestDispatcher("/WEB-INF/produkt.jsp").forward(request, response);`, 'ServletException, IOException')) + main(U(`site.page("/WEB-INF/produkt.jsp", ${T(`<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<h1><c:out value="§{product.name}"/></h1><p>§{product.price} zł</p>`)});
site.servlet("/produkt", new ProductServlet()).start();
System.out.println(site.get("/produkt?id=1")); // <h1>buty</h1><p>120 zł</p>
for (String path : List.of("/produkt?id=abc", "/produkt?id=9", "/WEB-INF/produkt.jsp")) System.out.println(path + " " + site.open(path).statusCode());
// 400, 404, 404`))) },
    22: { prompt: 'Strona admin.jsp leży w folderze publicznym, a filtr pilnuje tylko /admin. Pokaż obejście i napraw je.', hint: 'Wejdź wprost na /admin.jsp. Przenieś plik do WEB-INF.', solution: O(KL('AdminServlet', `private final String page;

AdminServlet(String page) {
    this.page = page;
}

${metoda('doGet', `if (!"admin".equals(request.getHeader("X-Test-Role"))) { // w aplikacji rola z sesji
    response.sendError(HttpServletResponse.SC_FORBIDDEN);
    return;
}
request.getRequestDispatcher(page).forward(request, response);`, 'ServletException, IOException')}`) + main(`for (String page : List.of("/admin.jsp", "/WEB-INF/admin.jsp")) {
    try (Site site = new Site().page(page, "<h1>Usun konto</h1>").servlet("/admin", new AdminServlet(page)).start()) {
        System.out.println("/admin: " + site.open("/admin").statusCode() + ", /admin.jsp: " + site.open("/admin.jsp").statusCode());
    }
}
// przed: 403 i 200, czyli obejście działa; po: 403 i 404`)) },
    23: { prompt: 'Karta produktu powtarza się na trzech stronach. Zrób z niej własny znacznik <shop:card>.', hint: 'Plik WEB-INF/tags/card.tag z dyrektywą attribute. Podłączenie: tagdir="/WEB-INF/tags".', solution: W(main(U(`site.page("/WEB-INF/tags/card.tag", ${T(`<%@ tag pageEncoding="UTF-8" %>
<%@ attribute name="name" required="true" %>
<%@ attribute name="price" required="true" type="java.lang.Integer" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<article><b><c:out value="§{name}"/></b> §{price} zł <jsp:doBody/></article>`)});
site.page("/WEB-INF/a.jsp", HEAD + ${T(`<%@ taglib prefix="shop" tagdir="/WEB-INF/tags" %>
<c:forEach var="p" items="§{products}"><shop:card name="§{p.name}" price="§{p.price}">Nowość</shop:card></c:forEach>`)});
site.servlet("/strona", new ShowServlet("/WEB-INF/a.jsp", Map.of("products", List.of(Map.of("name", "buty", "price", 120), Map.of("name", "<b>kapcie", "price", 30))))).start();
System.out.println(site.get("/strona").replace("</article>", "</article>\\n"));
// Zabezpieczenie nazwy jest teraz w jednym miejscu, więc nikt go nie pominie.`))) },
    24: { prompt: 'Wspólny układ strony (nagłówek, treść, stopka) zrób jako znacznik. Dwie strony mają różnić się tylko tytułem i środkiem.', hint: 'layout.tag z atrybutem title i <jsp:doBody/> w środku.', solution: O(main(U(`site.page("/WEB-INF/tags/layout.tag", ${T(`<%@ tag pageEncoding="UTF-8" %>
<%@ attribute name="title" required="true" %>
<html><head><title>§{title} - Sklep</title></head>
<body><nav>menu</nav><main><jsp:doBody/></main><footer>kontakt</footer></body></html>`)});
for (String name : List.of("Buty", "Kontakt")) {
    site.page("/" + name + ".jsp", ${T(`<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="t" tagdir="/WEB-INF/tags" %>
<t:layout title="NAZWA"><h1>NAZWA</h1></t:layout>`)}.replace("NAZWA", name));
}
site.start();
System.out.println(site.get("/Buty.jsp"));
System.out.println(site.get("/Kontakt.jsp"));
// Nowa pozycja w menu to teraz zmiana jednego pliku.`))) },
    25: { prompt: 'Dodaj numery stron 1–3 z zachowaniem szukanego tekstu „buty & kapcie”. Bieżąca strona bez linku.', hint: 'c:forEach begin/end i c:url z c:param, które zakodują tekst.', solution: W(main(U(`site.page("/WEB-INF/a.jsp", HEAD + ${T(`<%@ page session="false" %>
<c:forEach var="n" begin="1" end="§{pages}">
    <c:url var="link" value="/szukaj"><c:param name="q" value="§{q}"/><c:param name="strona" value="§{n}"/></c:url>
    <c:choose>
        <c:when test="§{n == current}"><b>§{n}</b></c:when>
        <c:otherwise><a href="<c:out value='§{link}'/>">§{n}</a></c:otherwise>
    </c:choose>
</c:forEach>`)});
site.servlet("/strona", new ShowServlet("/WEB-INF/a.jsp", Map.of("q", "buty & kapcie", "pages", 3, "current", 2))).start();
System.out.println(site.get("/strona"));
// <a href="/szukaj?q=buty+%26+kapcie&amp;strona=1">1</a> <b>2</b> <a …strona=3">3</a>
// c:url dodaje też nazwę aplikacji, gdy nie działa ona pod samym /.`))) },
    26: { prompt: 'Przekaż imię klienta do JavaScriptu na stronie. Pokaż, że wstawienie go w <script> jest groźne, i użyj atrybutu data-.', hint: 'c:out chroni HTML, ale nie kod JavaScript. Odczyt: element.dataset.name.', solution: W(main(U(`site.page("/WEB-INF/zla.jsp", HEAD + "<script>const name = '§{name}';</script>");
site.page("/WEB-INF/dobra.jsp", HEAD + ${T(`<p id="user" data-name="<c:out value='§{name}'/>"></p>
<script>const name = document.getElementById('user').dataset.name;</script>`)});
Map<String, String> model = Map.of("name", "';alert(1);//");
site.servlet("/zla", new ShowServlet("/WEB-INF/zla.jsp", model)).servlet("/dobra", new ShowServlet("/WEB-INF/dobra.jsp", model)).start();
System.out.println(site.get("/zla"));   // const name = '';alert(1);//'; - obcy kod się wykona
System.out.println(site.get("/dobra")); // data-name="&#039;;alert(1);//" - tylko tekst
// Samo c:out wewnątrz skryptu nie wystarczy, bo nie zna jego zasad, np. znaku \\\\.`))) },
    27: { prompt: 'Sprawdź, co zobaczy ciekawski, który wpisze adres pliku menu.jspf z folderu publicznego. Napraw położeniem pliku.', hint: 'Serwer uruchamia tylko .jsp. Plik .jspf wysyła jak zwykły tekst.', solution: O(main(`for (String folder : List.of("", "/WEB-INF")) {
    try (Site site = new Site().page(folder + "/menu.jspf", "<% String key = \\"tajny-klucz\\"; %>menu").page("/a.jsp", "<%@ include file=\\"" + folder + "/menu.jspf\\" %>").start()) {
        HttpResponse<String> direct = site.open("/menu.jspf");
        System.out.println("strona: " + site.get("/a.jsp") + ", wprost: " + direct.statusCode() + ", klucz widoczny: " + direct.body().contains("tajny-klucz"));
    }
}
// menu, 200, true; menu, 404, false. Kluczy i tak nie trzymaj w stronach.`)) },
    28: { prompt: 'Napisz test strony: trzy produkty dają trzy <li>, w HTML nie zostało ${ ani <c:, a groźna nazwa jest zabezpieczona. Sprawdź dobrą i złą wersję.', hint: 'Zapomniany taglib zostawia w HTML napis <c:forEach.', solution: O(SHOW + `static List<String> problems(String jsp) throws Exception {
    List<String> products = List.of("buty", "kapcie", "<script>zly");
    String html;
    try (Site site = new Site().page("/WEB-INF/a.jsp", jsp).servlet("/strona", new ShowServlet("/WEB-INF/a.jsp", Map.of("products", products))).start()) {
        html = site.get("/strona");
    }
    List<String> problems = new ArrayList<>();
    if (html.split("<li>", -1).length - 1 != 3) problems.add("zła liczba pozycji");
    if (html.contains("<c:") || html.contains("$" + "{")) problems.add("niezamienione znaczniki");
    if (html.contains("<script>")) problems.add("XSS");
    return problems;
}

` + main(`String loop = "<c:forEach var=\\"p\\" items=\\"§{products}\\"><li>§{p}</li></c:forEach>";
System.out.println(problems(loop));        // [zła liczba pozycji, niezamienione znaczniki, XSS]
System.out.println(problems(HEAD + loop)); // [XSS]
System.out.println(problems(HEAD + loop.replace("<li>§{p}", "<li><c:out value=\\"§{p}\\"/>"))); // []`)) },
    29: { prompt: 'Zrób przegląd starego projektu: policz w plikach JSP bloki Javy, połączenia z bazą i niezabezpieczone ${param…}. Ułóż pliki od najgorszego.', hint: 'Wyrażenie regularne na <% bez @ i --. Baza: DriverManager lub java.sql.', solution: imp(`record Report(String file, int java, boolean database, int unsafe) {
    int score() {
        return java + (database ? 10 : 0) + unsafe * 5;
    }
}

static int count(String text, String regex) {
    return (int) Pattern.compile(regex).matcher(text).results().count();
}

static Report check(String file, String text) {
    String code = text.replaceAll("(?s)<%--.*?--%>", ""); // komentarze się nie liczą
    int escaped = count(code, "value=[\\"'][$][{]param[.]") + count(code, "escapeXml[(]param[.]");
    return new Report(file, count(code, "<%(?!@)"), code.contains("DriverManager") || code.contains("java.sql"), count(code, "[{(]param[.]") - escaped);
}

` + main(`Map<String, String> files = Map.of(
        "lista.jsp", "<%@ taglib prefix=\\"c\\" uri=\\"jakarta.tags.core\\" %><c:out value=\\"§{param.q}\\"/>",
        "szukaj.jsp", "<p>§{param.q}</p><% int n = 1; %><%-- <% stare %> --%>",
        "raport.jsp", "<%@ page import=\\"java.sql.*\\" %><% DriverManager.getConnection(url); %><%= wynik %>");
files.entrySet().stream().map(file -> check(file.getKey(), file.getValue()))
        .sorted(Comparator.comparingInt(Report::score).reversed()).forEach(report -> System.out.println(report.score() + " " + report));
// raport.jsp 12, szukaj.jsp 6, lista.jsp 0
// Zacznij od dziur, potem przenieś bazę do serwletów, a wygląd zostaw na koniec.`, '')) },
    30: { prompt: 'Złóż stronę opinii: lista z danymi klientów, formularz, komunikat po zapisie pokazany raz, JSP w WEB-INF. Wyślij też groźną opinię.', hint: 'POST zapisuje, daje komunikat do sesji i 303. GET zdejmuje komunikat i robi forward.', solution: O(KL('ReviewsServlet', `private final List<String> reviews = new CopyOnWriteArrayList<>();

${metoda('doPost', `request.setCharacterEncoding("UTF-8");
String text = String.valueOf(request.getParameter("tekst")).strip();
boolean ok = text.length() >= 3 && text.length() <= 200;
if (ok) reviews.add(text);
request.getSession().setAttribute("message", ok ? "Dziękujemy!" : "Opinia musi mieć od 3 do 200 znaków");
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/opinie");`)}

${metoda('doGet', `HttpSession session = request.getSession();
request.setAttribute("message", session.getAttribute("message"));
session.removeAttribute("message"); // pokażemy go tylko raz
request.setAttribute("reviews", reviews);
request.getRequestDispatcher("/WEB-INF/opinie.jsp").forward(request, response);`, 'ServletException, IOException')}`) + main(U(`site.page("/WEB-INF/opinie.jsp", ${T(`<%@ page contentType="text/html;charset=UTF-8" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<c:if test="§{not empty message}"><b><c:out value="§{message}"/></b></c:if>
<c:forEach var="review" items="§{reviews}" varStatus="row"><p>§{row.count}. <c:out value="§{review}"/></p></c:forEach>
<c:if test="§{empty reviews}"><p>Napisz pierwszą opinię</p></c:if>`)});
site.servlet("/opinie", new ReviewsServlet()).start();
System.out.println(site.get("/opinie")); // <p>Napisz pierwszą opinię</p>
for (String text : List.of("super buty", "<script>zly()</script>", "x")) {
    HttpResponse<String> saved = site.post("/opinie", "tekst=" + URLEncoder.encode(text, StandardCharsets.UTF_8));
    System.out.println(saved.statusCode() + " => " + site.get(saved.headers().firstValue("Location").orElseThrow()));
}
System.out.println("po odświeżeniu: " + site.get("/opinie")); // dwie opinie, bez komunikatu`))) },
  },
  quiz: {
    1: Q('C', 'W co Tomcat zamienia plik .jsp?', ['W plik PDF', 'W skrypt przeglądarki', 'W klasę serwletu', 'W tabelę bazy danych'], 'Robi to silnik Jasper przy pierwszym wejściu. Potem działa już gotowa klasa.'),
    2: Q('D', 'Czym jest scriptlet <% … %>?', ['Komentarzem', 'Stylem CSS', 'Skryptem przeglądarki', 'Kodem Javy w stronie'], 'Działa na serwerze. Przeglądarka dostaje tylko wynik, a nie ten kod.'),
    3: Q('A', 'Co robi <%= name %>?', ['Wypisuje wartość', 'Ustawia zmienną', 'Porównuje', 'Tworzy pole wspólne dla klientów'], 'Nie ma tu średnika i nie ma zabezpieczenia HTML.'),
    4: Q('C', 'Co wywoła ${user.name} dla zwykłej klasy?', ['Pole name', 'setName()', 'getName()', 'Konstruktor z parametrem name'], 'Metoda i klasa muszą być publiczne. Dla mapy to get("name").'),
    5: Q('D', 'Czym jest JSTL?', ['Bazą danych', 'Serwerem', 'Edytorem stron', 'Zestawem gotowych znaczników'], 'Pętle i warunki piszesz znacznikami, bez Javy w HTML. To osobna biblioteka.'),
    6: Q('D', 'Który znacznik robi pętlę po liście?', ['<c:if>', '<c:out>', '<c:loop>', '<c:forEach>'], 'Listę podajesz w items, a nazwę elementu w var.'),
    7: Q('A', 'Czym różni się <%@ page %> od <%! %>?', ['Pierwsze to ustawienia, drugie to pole lub metoda klasy', 'Niczym', 'Drugie to komentarz', 'Pierwsze działa w przeglądarce, a drugie na serwerze'], 'Pole z <%! %> jest wspólne dla wszystkich klientów, więc nie trzymaj tam ich danych.'),
    8: Q('D', 'Co domyślnie robi <c:out>, a czego nie robi samo ${…}?', ['Sortuje', 'Tłumaczy', 'Zapisuje do bazy', 'Zamienia znaki < > & na bezpieczne'], 'Bez tego opinia ze skryptem uruchomi się u innych klientów.'),
    9: Q('B', 'Czym różni się <%@ include %> od <jsp:include>?', ['Niczym', 'Pierwszy wkleja plik przed kompilacją, drugi wstawia wynik strony', 'Drugi działa tylko z CSS', 'Pierwszy uruchamia stronę na innym serwerze'], 'Dlatego tylko pierwszy widzi zmienne strony, a tylko drugi przyjmuje jsp:param.'),
    10: Q('B', 'Czemu nowe projekty rzadko wybierają JSP?', ['Bo jest płatne', 'Są wygodniejsze szablony i osobne frontendy', 'Bo nie działa na Linuksie', 'Bo przeglądarki przestały je obsługiwać'], 'Przeglądarka nawet nie wie, że strona powstała z JSP. Dostaje zwykły HTML.'),
    11: J('D', 'Co zobaczy przeglądarka?', ['${2 + 3}', '23', '2 + 3', '5'], 'Wyrażenie liczy serwer. Do przeglądarki idzie sam wynik.', '${2 + 3}'),
    12: J('A', 'Co zobaczy przeglądarka?', ['[]', '[null]', '[imie]', 'Kod 500'], 'Brak atrybutu daje pusty tekst. Wygodne, ale literówka w nazwie jest cicha.', '<%-- atrybutu imie nie ma --%>\n[${imie}]'),
    13: J('B', 'user to obiekt klasy z getName(). Co się stanie?', ['Pusty tekst', 'Kod 500', 'null', 'Pokaże się napis nmae'], 'Obiekt jest, a pola nie ma, więc to błąd. Inaczej niż przy braku całego atrybutu.', '${user.nmae}', { m: { user: 'new User()' }, co: 'kod' }),
    14: J('A', 'Co zobaczy przeglądarka?', ['2.5', '2', '2,5', '3'], 'Dzielenie w EL zawsze daje ułamek. W Javie dwie liczby int dałyby 2.', '${10 / 4}'),
    15: J('C', 'Co zobaczy przeglądarka?', ['23', '2+3', '5', 'Kod 500'], 'Znak + w EL tylko dodaje liczby, więc tekst zamienia się na liczbę.', "${'2' + 3}"),
    16: J('C', 'Co zobaczy przeglądarka?', ['7', '3 4', '34', 'Kod 500'], 'Operator += łączy teksty. To nie jest dopisanie do zmiennej jak w Javie.', "${3 += 4}"),
    17: J('D', 'Lista jest pusta, a mapy nie ma. Co zobaczy przeglądarka?', ['false false', 'true false', 'false true', 'true true'], 'empty łapie null, pusty tekst, pustą listę i pustą mapę.', '${empty lista} ${empty mapa}', { m: { lista: 'List.of()' } }),
    18: J('D', 'lista = a, b, c. Co zobaczy przeglądarka?', ['a1b2c3', '0a1b2c', 'abc', '1a2b3c'], 'count liczy od 1, a index od 0. Do numeru wiersza dla klienta weź count.', '<c:forEach var="x" items="${lista}" varStatus="s">${s.count}${x}</c:forEach>', { m: { lista: 'List.of("a","b","c")' } }),
    19: J('C', 'Co zobaczy przeglądarka?', ['1 2', '2 3 4', '1 2 3', '0 1 2 3'], 'Oba końce są wliczone. Dobre do numerów stron.', '<c:forEach var="n" begin="1" end="3">${n} </c:forEach>'),
    20: J('D', 'Co zobaczy przeglądarka?', ['A', 'AB', 'Kod 500', 'B'], 'Bez ${} to zwykły napis, a napis inny niż true jest fałszem. Częsty cichy błąd.', '<c:if test="2 > 1">A</c:if><c:if test="${2 > 1}">B</c:if>'),
    21: J('B', 'Co zobaczy przeglądarka?', ['BC', 'B', 'C', 'BCD'], 'c:choose wybiera pierwszy prawdziwy warunek i kończy, jak else if.', '<c:choose>\n    <c:when test="${5 > 9}">A</c:when>\n    <c:when test="${5 > 1}">B</c:when>\n    <c:when test="${5 > 2}">C</c:when>\n    <c:otherwise>D</c:otherwise>\n</c:choose>'),
    22: J('C', 'opinia = <b>. Co dostanie przeglądarka?', ['<b>', 'b', '&lt;b&gt;', 'Pusty tekst'], 'Przeglądarka pokaże napis <b>, zamiast pogrubić resztę strony.', '<c:out value="${opinia}"/>', { m: { opinia: '"<b>"' } }),
    23: J('A', 'opinia = <b>. Co dostanie przeglądarka?', ['<b>', '&lt;b&gt;', 'b', 'Kod 500'], 'Samo ${…} niczego nie zabezpiecza. W Thymeleaf domyślnie jest odwrotnie.', '${opinia}', { m: { opinia: '"<b>"' } }),
    24: J('B', 'Atrybutu brak. Co zobaczy przeglądarka?', ['null', 'gość', 'Pusty tekst', 'imie'], 'default działa, gdy wartość jest null.', '<c:out value="${imie}" default="gość"/>'),
    25: J('D', 'Trzecie wejście na tę stronę. Co zobaczy klient?', ['0', '1', '2', '3'], 'Pole żyje razem z serwletem i jest wspólne. Każdy klient podbija ten sam licznik.', '<%! int n = 0; %><%= ++n %>', { razy: 3 }),
    26: J('A', 'Trzecie wejście na tę stronę. Co zobaczy klient?', ['1', '3', '0', '2'], 'To zmienna w metodzie, więc powstaje od nowa przy każdym żądaniu.', '<% int n = 0; %><%= ++n %>', { razy: 3 }),
    27: J('C', 'Co zobaczy przeglądarka?', ['x', 'xx', 'xxx', 'x3'], 'HTML między klamrami powtarza się tyle razy, ile obrotów ma pętla.', '<% for (int i = 0; i < 3; i++) { %>x<% } %>'),
    28: J('D', 'Adres kończy się na ?id=7&id=8. Co zobaczy przeglądarka?', ['8', '7,8', '[7, 8]', '7'], 'param daje pierwszą wartość. Wszystkie są w paramValues.id.', '${param.id}', { q: 'id=7&id=8' }),
    29: J('A', 'Co zobaczy przeglądarka?', ['zadanie', 'sesja', 'zadanie sesja', 'Kod 500'], 'Żądanie jest sprawdzane przed sesją. Dla pewności pisz sessionScope.x.', '<% request.setAttribute("x", "zadanie"); session.setAttribute("x", "sesja"); %>${x}'),
    30: J('D', 'mapa = {buty=2}. Co zobaczy przeglądarka?', ['buty', '2', '=2', 'buty=2;'], 'Element pętli po mapie ma key i value.', '<c:forEach var="e" items="${mapa}">${e.key}=${e.value};</c:forEach>', { m: { mapa: 'Map.of("buty",2)' } }),
    31: J('A', 'lista = a, b. Co zobaczy przeglądarka?', ['[]', '[b]', '[null]', 'Kod 500'], 'Zły numer w EL daje pusty tekst. W Javie byłby wyjątek.', '[${lista[5]}]', { m: { lista: 'List.of("a","b")' } }),
    32: J('C', 'status to enum o wartości NEW. Co zobaczy przeglądarka?', ['false', 'NEW', 'true', 'Kod 500'], 'EL zamienia napis na wartość enuma. Nieistniejąca nazwa dałaby błąd.', "${status == 'NEW'}", { m: { status: 'Status.NEW' } }),
    33: J('A', 'Co dostanie przeglądarka?', ['<!-- 2 -->', 'Pusty tekst', '<!-- ${1 + 1} -->', '2'], 'Komentarz HTML też jest częścią strony i klient go zobaczy. Notatki wpisuj w <%-- --%>.', '<%-- tajne --%><!-- ${1 + 1} -->'),
    34: J('A', 'Co zobaczy przeglądarka?', ['5', '6', '51', 'q'], 'c:set tworzy zmienną strony dostępną w ${…}.', '<c:set var="q" value="4"/>${q + 1}'),
    35: J('D', 'Co się stanie?', ['Wypisze null', 'Pusty tekst', 'Pokaże napis imie', 'Kod 500'], 'W <%= %> to zwykła zmienna Javy. Kompilator jej nie zna, więc strona nie powstanie.', '<%= imie %>', { co: 'kod' }),
    36: J('A', 'imie = Ala. Co zobaczy przeglądarka?', ['ALA 3', 'Ala 3', 'ALA 2', 'Kod 500'], 'Funkcje fn: działają w środku ${…}. Trzeba podłączyć ich taglib.', '${fn:toUpperCase(imie)} ${fn:length(imie)}', { m: { imie: '"Ala"' } }),
    37: J('A', 'user ma metodę isActive() zwracającą true. Co zobaczy przeglądarka?', ['tak', 'nie', 'true', 'Kod 500'], 'Dla boolean EL szuka też metody zaczynającej się od is.', "${user.active ? 'tak' : 'nie'}", { m: { user: 'new User()' } }),
    38: J('B', 'Co zobaczy przeglądarka?', ['true', 'false', '10', 'Kod 500'], 'Dwa teksty porównuje jak w słowniku: „1” jest przed „9”. Zamień je wcześniej na liczby.', "${'10' > '9'}"),
    39: J('B', 'Co zobaczy przeglądarka?', ['a-b-c', 'a-b-c-', 'abc', 'a,b,c-'], 'Tekst z przecinkami pętla dzieli sama. Ostatniej kreski unikniesz przez varStatus.', '<c:forEach var="x" items="a,b,c">${x}-</c:forEach>'),
    40: Q('A', 'Gdzie najlepiej trzymać pliki JSP?', ['W WEB-INF', 'W folderze głównym', 'Na pulpicie serwera', 'W publicznym folderze ze zdjęciami'], 'Serwer nie odda ich wprost. Wejście prowadzi tylko przez serwlet.'),
    41: Q('D', 'Klient otwiera wprost /lista.jsp i widzi pustą tabelę. Czemu?', ['Zła przeglądarka', 'Pusta baza', 'Brak CSS', 'Pominięto serwlet, który daje dane'], 'Pusty tekst dla brakujących danych ukrył problem. Przenieś plik do WEB-INF.'),
    42: Q('A', 'W HTML widać dosłownie <c:forEach …>. Czego brakuje?', ['Dyrektywy taglib', 'Listy', 'Serwletu', 'Nowszej wersji przeglądarki'], 'Bez niej serwer uważa znacznik za zwykły HTML i nie zgłasza błędu.'),
    43: Q('A', 'W HTML widać dosłownie ${user.name}. Co podejrzewasz?', ['Wyłączone EL, np. stary web.xml', 'Pustą nazwę', 'Brak sesji', 'Zbyt długie imię klienta'], 'Sprawdź isELIgnored oraz wersję w web.xml. Dla bardzo starej wersji EL jest wyłączone.'),
    44: Q('B', 'Pierwsze wejście trwa 3 sekundy, a następne 20 ms. Dlaczego?', ['Awaria', 'Serwer kompilował stronę', 'Baza się budzi', 'Przeglądarka uczy się adresu strony'], 'Strony można skompilować wcześniej, podczas budowania aplikacji.'),
    45: Q('A', 'Zmieniasz plik .jsp na działającym Tomcacie. Co się stanie?', ['Skompiluje się ponownie', 'Nic', 'Serwer się wyłączy', 'Trzeba usunąć wszystkie sesje'], 'Wygodne przy pracy. Na produkcji to sprawdzanie zwykle się wyłącza.'),
    46: Q('A', 'Błąd 500 wskazuje linię w pliku lista_jsp.java. Co to za plik?', ['Klasa zrobiona z lista.jsp', 'Wirus', 'Test', 'Twój plik z folderu src/main/java'], 'Leży w folderze work Tomcata. Komunikat podaje też linię w pliku .jsp.'),
    47: Q('B', 'Po zmianie Tomcata 9 na 10 taglib „java.sun.com/jsp/jstl/core” nie działa. Co zrobić?', ['Usunąć pętle', 'Dodać JSTL 3 i adres jakarta.tags.core', 'Wrócić do HTML', 'Wyłączyć zabezpieczenia Tomcata'], 'Pakiety javax zamieniły się w jakarta, a biblioteka JSTL musi być w nowej wersji.'),
    48: Q('A', 'Lokalnie JSTL działa, a na Tomcacie „nie można znaleźć jakarta.tags.core”. Co sprawdzisz?', ['Czy jar JSTL jest w WEB-INF/lib', 'Kolor strony', 'Port', 'Czy klient ma włączone ciasteczka'], 'Tomcat nie dostarcza JSTL. Zakres provided w Mavenie by go nie spakował.'),
    49: Q('C', 'Polskie litery z pliku JSP to krzaki. Co dodać?', ['Nową czcionkę', 'lang="pl"', 'contentType z charset=UTF-8', 'Polską wersję systemu na serwerze'], 'Domyślne kodowanie strony to ISO-8859-1. Sam znacznik meta nie wystarczy.'),
    50: Q('C', 'Strona pobiera dane przez DriverManager w <% %>. Główny kłopot?', ['Za krótki kod', 'Brak kolorów', 'Baza, logika i wygląd w jednym pliku', 'HTML będzie miał za dużo wierszy'], 'Trudno to testować, a połączenia łatwo nie zamknąć. Przenieś do serwletu.'),
    51: Q('C', 'Co to jest „Model 2”?', ['Druga wersja JSP', 'Dwa serwery', 'Serwlet pracuje, JSP pokazuje', 'Strona zapisana w dwóch plikach CSS'], 'To MVC dla serwletów. Spring MVC działa według tego samego pomysłu.'),
    52: Q('C', 'Jak serwlet przekazuje listę do JSP?', ['Przez pole statyczne', 'Przez adres', 'setAttribute() i forward()', 'Zapisuje plik, a strona go czyta'], 'Redirect by nie zadziałał, bo to nowe żądanie bez atrybutów.'),
    53: Q('B', 'Czemu nie trzymać imienia klienta w <%! String name; %>?', ['Jest za długie', 'Zobaczy je inny klient', 'JSP nie zna tekstów', 'Pole zniknie po każdym żądaniu'], 'Jeden obiekt strony obsługuje wszystkich naraz.'),
    54: Q('C', '${param.q} trafia do value="…". Czym zabezpieczyć?', ['Spacją', 'Cudzysłowem', 'fn:escapeXml()', 'Zamianą wszystkich liter na małe'], 'Zamieni też cudzysłów, więc tekst nie wyjdzie poza atrybut.'),
    55: Q('B', 'Czy c:out wystarczy wewnątrz <script>?', ['Tak', 'Nie, tam obowiązują inne zasady', 'Tak, dla krótkich tekstów', 'Tak, bo skrypt też jest częścią HTML'], 'Daj wartość do atrybutu data- i odczytaj ją w skrypcie.'),
    56: Q('D', 'Link: <a href="${link}">, a link podał klient. Co sprawdzić oprócz c:out?', ['Długość', 'Kolor', 'Wielkość liter', 'Czy zaczyna się od https://'], 'javascript:… nie ma znaków < ani ", więc c:out go przepuści.'),
    57: Q('B', 'Czemu ${price * 1.23} w stronie to zły pomysł?', ['EL nie mnoży', 'Zasada podatku ukryta w HTML, bez testu', 'Wynik będzie ujemny', 'Mnożenie działa dopiero od Tomcata 11'], 'Policz w Javie na BigDecimal i pokaż gotową kwotę.'),
    58: Q('B', 'fmt:formatDate nie przyjmuje LocalDate. Najprościej?', ['Zrezygnować z daty', 'Sformatować ją w Javie', 'Wpisać datę na stałe', 'Podzielić datę na trzy parametry'], 'Ten znacznik zna starą klasę java.util.Date. Oddaj stronie gotowy tekst.'),
    59: Q('C', 'Strona ma 2000 wierszy z <% if %>. Od czego zacząć?', ['Przepisać wszystko w weekend', 'Zmienić wcięcia', 'Test wyniku i przenoszenie po kawałku', 'Usunąć połowę pliku i sprawdzić, kto dzwoni'], 'Porównuj HTML przed zmianą i po niej. Najpierw dziury, potem wygląd.'),
    60: Q('C', 'Menu powtarza się na 40 stronach. Co zrobić?', ['Skopiować jeszcze raz', 'Dać je do bazy', 'Wspólny plik albo znacznik', 'Poprosić klientów o zapamiętanie adresów'], 'Zmiana menu to potem jeden plik. Układ z doBody jest jeszcze wygodniejszy.'),
    61: Q('A', 'Gdzie leżą własne znaczniki z plików .tag?', ['W WEB-INF/tags', 'W META-INF', 'W src/test', 'W folderze domowym administratora'], 'Podłączysz je przez taglib z tagdir="/WEB-INF/tags".'),
    62: Q('A', 'Co robi <jsp:doBody/> w pliku .tag?', ['Wstawia treść ze środka znacznika', 'Kończy stronę', 'Usuwa body', 'Wysyła formularz do serwletu'], 'Dzięki temu znacznik układu otoczy dowolną stronę.'),
    63: Q('B', 'Plik menu.jspf leży w folderze publicznym. Co zobaczy klient pod jego adresem?', ['404', 'Kod źródłowy pliku', 'Gotowe menu', 'Formularz logowania do Tomcata'], 'Serwer uruchamia tylko .jsp i .jspx. Resztę wysyła tak, jak leży.'),
    64: Q('D', 'Ile sesji powstanie, gdy robot otworzy 1000 zwykłych stron JSP bez ciasteczek?', ['0', '1', '10', '1000'], 'JSP domyślnie zakłada sesję. Dla stron publicznych ustaw session="false".'),
    65: Q('B', 'Strona ma session="false", a w środku jest ${sessionScope.user}. Efekt?', ['Dane klienta', 'Pusty tekst', 'Nowa sesja', 'Zalogowanie wszystkich klientów'], 'Ta strona nie korzysta z sesji, nawet gdy klient ją ma.'),
    66: Q('C', 'Plik z <% %> zaczyna się od 30 pustych linii w HTML. Skąd?', ['Błąd sieci', 'Zła baza', 'Linie po dyrektywach i kodzie', 'Przeglądarka dodaje je dla czytelności'], 'Usunie je trimDirectiveWhitespaces="true". Ma to znaczenie np. dla XML.'),
    67: Q('D', 'W JSP po długiej liście jest sendRedirect() i pada wyjątek. Czemu?', ['Zły adres', 'Brak sesji', 'Lista jest pusta', 'Część strony już wysłano'], 'Bufor strony ma 8 KB. O przekierowaniu decyduj w serwlecie, przed widokiem.'),
    68: Q('D', 'Wyjątek w połowie strony. Klient widzi urwany HTML z kodem 200. Dlaczego?', ['Tak działa 200', 'Winny jest CSS', 'Serwer go naprawił', 'Kod poszedł, zanim wystąpił błąd'], 'Przygotuj wszystkie dane przed forward(), a w stronie niczego nie pobieraj.'),
    69: Q('B', '${order.customer.name} w pętli po 500 zamówieniach wysyła 500 zapytań. Jak to nazwać?', ['XSS', 'Problem N+1', 'Deadlock', 'Przepełnienie stosu'], 'Zwykły getter może sięgać do bazy. Pobierz klientów razem z zamówieniami.'),
    70: Q('D', 'LazyInitializationException w stronie JSP. Co się stało?', ['Brak taglib', 'Za długi HTML', 'Wolna sieć', 'Dane z bazy czytane po zamknięciu połączenia'], 'Pobierz potrzebne pola w serwlecie lub serwisie i oddaj gotowy obiekt.'),
    71: Q('B', 'Czy c:if ukrywający przycisk „Usuń” chroni przed usunięciem?', ['Tak', 'Nie, serwlet też musi sprawdzić prawa', 'Tak, w HTTPS', 'Tak, bo klient nie zobaczy adresu'], 'Adres można odgadnąć i wysłać POST bez przycisku.'),
    72: Q('D', 'W JSP zostawiono <!-- hasło do bazy: … -->. Kto je zobaczy?', ['Nikt', 'Programista', 'Administrator', 'Każdy klient w źródle strony'], 'Komentarze serwera to <%-- --%>, ale hasło nie powinno być nawet tam.'),
    73: Q('D', 'Jak wypisać dosłownie ${cena} na stronie z kursem JSP?', ['Nie da się', 'Trzema dolarami', 'W cudzysłowie', '\\${cena}'], 'Ukośnik mówi: to zwykły tekst. W c:out podobnie.'),
    74: Q('D', 'Co daje <c:url value="/buty"/> zamiast samego /buty?', ['Szybszą stronę', 'HTTPS', 'Skrócony adres', 'Dodaje nazwę aplikacji'], 'Aplikacja pod /sklep dostanie poprawne /sklep/buty.'),
    75: Q('B', 'W adresach pojawia się ;jsessionid=…. Co to?', ['Wirus', 'Numer sesji, gdy brak ciasteczek', 'Numer produktu', 'Hasło klienta zapisane w Base64'], 'Taki link daje dostęp do sesji. Ustaw śledzenie tylko przez ciasteczka.'),
    76: Q('A', 'Czym Thymeleaf wygrywa z JSP w sprawie XSS?', ['Domyślnie zabezpiecza tekst', 'Usuwa formularze', 'Blokuje skrypty w przeglądarce', 'Nie pozwala wypisać danych klienta'], 'th:text działa jak c:out. Niebezpieczne wypisanie wymaga osobnego th:utext.'),
    77: Q('A', 'Czemu plik .jsp trudno pokazać grafikowi bez serwera?', ['Znaczniki nie są HTML-em', 'Jest zaszyfrowany', 'Ma za dużo kolorów', 'Otworzy go tylko właściciel projektu'], 'Szablon Thymeleaf to zwykły HTML z dodatkowymi atrybutami.'),
    78: Q('C', 'Kiedy zamiast JSP wybrać REST i React?', ['Gdy strona ma jeden napis', 'Nigdy', 'Gdy ekran często się zmienia bez przeładowania', 'Gdy klienci nie mają przeglądarek'], 'Za to dochodzi drugi projekt i osobne wdrożenie. Dla prostych stron szkoda pracy.'),
    79: Q('B', 'Spring Boot jako jar i JSP. Co jest prawdą?', ['Działa najlepiej', 'JSP ma tam ograniczenia, zalecany jest inny szablon', 'JSP jest domyślne', 'Spring zamienia JSP na React'], 'Przy JSP zwykle budujesz war. Bez konkretnego powodu weź Thymeleaf.'),
    80: Q('A', 'Co w Spring MVC robi InternalResourceViewResolver?', ['Zamienia „lista” na /WEB-INF/lista.jsp', 'Tłumaczy strony', 'Łączy z bazą', 'Zapisuje kopię każdej strony na dysku'], 'Przedrostek i końcówkę ustawiasz raz. Potem jest zwykły forward().'),
    81: Q('D', 'Metoda kontrolera Springa zwraca "lista", a klient widzi 404 dla /WEB-INF/lista.jsp. Co sprawdzisz?', ['Hasło', 'Rozmiar strony', 'Pamięć', 'Czy plik tam jest i czy jest silnik JSP'], 'Literówka w nazwie i brak zależności jasper dają ten sam objaw.'),
    82: Q('C', 'Jak sprawdzić w teście, że strona zabezpiecza tekst?', ['Obejrzeć ją', 'Sprawdzić długość', 'Dać nazwę <script> i szukać jej w HTML', 'Policzyć, ile razy użyto c:out'], 'Test ma nie znaleźć <script>, a znaleźć &lt;script&gt;.'),
    83: Q('B', 'Tysiąc wierszy w jednej tabeli JSP. Lepsze rozwiązanie?', ['Mniejsza czcionka', 'Podział na strony w zapytaniu', 'Więcej pamięci', 'Ukrycie wierszy przez display: none'], 'LIMIT w SQL oszczędza bazę, serwer i przeglądarkę naraz.'),
    84: Q('C', 'Element listy może być null. Co zrobi ${item.name}?', ['Kod 500', 'Napis null', 'Pusty tekst', 'Zakończy pętlę w tym miejscu'], 'EL nie rzuca NullPointerException. Pamiętaj, że to też ukrywa błędy.'),
    85: Q('C', 'Rekord Product(String name) w Tomcacie 10. Jak odczytać nazwę?', ['${product.name}', '${product->name}', '${product.name()}', '${product.record.name}'], 'Rekord nie ma getName(). Od Tomcata 11 działa też zapis bez nawiasów.'),
    86: Q('B', 'EL nie widzi getName(), choć metoda jest publiczna. Co jeszcze?', ['Za krótka nazwa', 'Klasa nie jest publiczna', 'Brak setName()', 'Metoda nie ma żadnego parametru'], 'Obie rzeczy muszą być publiczne: klasa i metoda.'),
    87: Q('B', 'Dwie nazwy: ${user} i ${User}. Czy to to samo?', ['Tak', 'Nie, liczy się wielkość liter', 'Tak, w Windows', 'Tak, gdy klasa nazywa się User'], 'Pomyłka daje po prostu puste miejsce na stronie.'),
    88: Q('C', 'Formularz wrócił z błędem, ale jest pusty. Co poprawić?', ['Usunąć walidację', 'Dodać JavaScript', 'Wypełnić pola z param przez c:out', 'Poprosić o wpisanie danych drugi raz'], 'Hasła nie przepisuj. Resztę oddaj klientowi.'),
    89: Q('D', 'Które ustawienie zakazuje <% %> w całej aplikacji?', ['no-java', 'el-ignored', 'jsp-strict', 'scripting-invalid w web.xml'], 'Strona ze scriptletem wtedy się nie skompiluje. Dobre po zakończeniu sprzątania.'),
    90: J('A', 'Tomcat 10.1 działa na Javie 21, a ta strona się nie kompiluje. Czemu?', ['Silnik JSP domyślnie przyjmuje składnię Javy 11', 'Brakuje pamięci', 'switch jest zabroniony', 'Zmienna x jest zajęta przez Tomcata'], 'Strony kompiluje serwer, a nie Twój Maven. Poziom zmienia ustawienie compilerSourceVM.', '<% int x = 1;\n   String name = switch (x) { case 1 -> "buty"; default -> "inne"; }; %>\n<%= name %>', { co: 'kod', ocz: 'Kod 500' }),
    91: Q('D', 'Rekrutacja: „czym jest JSP?”', ['Biblioteką CSS', 'Językiem przeglądarki', 'Bazą stron', 'Szablonem kompilowanym do serwletu'], 'Dodaj: dziś głównie w istniejących systemach, z EL i JSTL zamiast scriptletów.'),
    92: Q('B', 'Rekrutacja: „czemu unikać scriptletów?”', ['Są wolne', 'Mieszają logikę z wyglądem i trudno je testować', 'Nie działają', 'Wymagają opłat za każdą linię'], 'Szybkość jest ta sama. Chodzi o czytelność, testy i bezpieczeństwo.'),
    93: Q('B', 'Rekrutacja: „jak chronisz stronę JSP przed XSS?”', ['Długim hasłem', 'c:out i fn:escapeXml, osobno skrypty i linki', 'Kodem 403', 'Usuwam z tekstów wszystkie litery x'], 'Do tego nagłówek Content-Security-Policy jako druga warstwa.'),
    94: Q('A', 'Które zdanie jest fałszywe?', ['${…} samo zabezpiecza HTML', 'JSP działa na serwerze', 'c:out zabezpiecza HTML', 'JSTL trzeba dodać do projektu'], 'W JSP zabezpieczenie jest Twoim zadaniem.'),
    95: Q('D', 'Co sprawdzisz najpierw w starej stronie JSP?', ['Liczbę wierszy', 'Wcięcia', 'Nazwy klas CSS', 'Skąd bierze się każdy wypisany tekst'], 'Tekst od klienta bez c:out to dziura. Potem szukaj SQL w stronie.'),
    96: Q('C', '„Strona pusta, kod 200, żadnego wyjątku”. Co sprawdzisz?', ['Dysk', 'Certyfikat', 'Nazwy atrybutów w serwlecie i w JSP', 'Czy klient ma najnowszy system'], 'Różnica jednej litery nie daje błędu, tylko puste miejsce.'),
    97: Q('B', 'Która wersja jest najbezpieczniejsza dla opinii klienta?', ['<%= review %>', '<c:out value="${review}"/>', '${review}', '<c:out value="${review}" escapeXml="false"/>'], 'escapeXml="false" wyłącza ochronę. Szukaj tego napisu w przeglądzie kodu.'),
    98: Q('C', 'Ułóż dobrą kolejność obsługi strony.', ['JSP, baza, serwlet', 'Baza, JSP, serwlet', 'Serwlet, dane, atrybuty, forward do JSP', 'Forward do JSP, potem pobranie danych'], 'Gdy zaczyna się widok, wszystkie decyzje są już podjęte.'),
    99: Q('C', 'Co z tego rozdziału przyda się w Springu najbardziej?', ['Składnia <% %>', 'Folder work', 'Żądanie, filtr, sesja i widok', 'Ręczne uruchamianie Tomcata w main()'], 'DispatcherServlet to zwykły serwlet, a Spring Security to łańcuch filtrów.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Cała aplikacja w jednym JSP', 'JSP działa w przeglądarce', 'Serwlet myśli, JSP bezpiecznie pokazuje', 'EL naprawia błędy w danych'], 'Bezpiecznie znaczy: przez c:out i z WEB-INF.'),
  },
  grafiki: [
    { plik: 'q-szukanie', pytania: [12, 29, 96], svg: ['warstwy', { title: 'Gdzie strona szuka ${jezyk}?',
      alt: 'Najpierw strona, potem żądanie, sesja i aplikacja. Pierwsza znaleziona wartość wygrywa, a brak daje pusty tekst.',
      rows: [{ name: '1. strona', desc: 'c:set, zmienna pętli', tag: 'pageScope', tone: 'net' }, { name: '2. żądanie', desc: 'setAttribute() w serwlecie', tag: 'requestScope', tone: 'net' }, { name: '3. sesja', desc: 'zalogowana osoba, koszyk', tag: 'sessionScope', tone: 'vio' }, { name: '4. aplikacja', desc: 'wspólne ustawienia', tag: 'appl.Scope', tone: 'host' }, { name: 'nigdzie', desc: 'puste miejsce, bez błędu', tag: 'cicha pomyłka', tone: 'no' }], note: 'Pierwsza znaleziona wartość wygrywa.' }] },
    { plik: 'q-xss', pytania: [8, 23, 97], svg: ['warstwy', { title: 'Opinia o treści <script>…',
      alt: 'Dolar z klamrą i wyrażenie Javy wstawiają skrypt, który się uruchomi. c:out zamienia znaki i skrypt jest zwykłym napisem.',
      rows: [{ name: '${opinia}', desc: '<script>… trafia do strony', tag: 'uruchomi się', tone: 'no' }, { name: '<%= opinia %>', desc: '<script>… trafia do strony', tag: 'uruchomi się', tone: 'no' }, { name: 'c:out', desc: '&lt;script&gt;… trafia do strony', tag: 'zwykły napis', tone: 'ok' }], note: 'Zamiana znaków < i > odbiera skryptowi moc.' }] },
    { plik: 'q-include', pytania: [9, 60, 63], svg: ['warstwy', { title: 'Trzy sposoby na wspólną część',
      alt: 'Dyrektywa include wkleja plik przed kompilacją i widzi zmienne. jsp:include uruchamia osobną stronę z parametrami. Plik .tag to własny znacznik z atrybutami.',
      rows: [{ name: '<%@ include %>', desc: 'wkleja tekst przed kompilacją', tag: 'widzi zmienne', tone: 'net' }, { name: '<jsp:include>', desc: 'uruchamia inną stronę', tag: 'ma parametry', tone: 'vio' }, { name: 'plik .tag', desc: 'własny znacznik z atrybutami', tag: 'do kart i układu', tone: 'ok' }], note: 'Wszystkie te pliki trzymaj w WEB-INF.' }] },
    { plik: 'q-pole', pytania: [7, 25, 53], svg: ['osCzasu', { title: 'Imię w <%! String name; %>',
      alt: 'Ala zapisuje imię w polu strony, potem Olek nadpisuje je swoim, a Ala widzi na swojej stronie Olka.',
      actors: ['Ala', 'pole strony', 'Olek'], steps: [{ who: 0, text: 'wchodzi', tone: 'net' }, { who: 1, text: 'name = Ala', tone: 'vio' }, { who: 2, text: 'wchodzi', tone: 'host' }, { who: 1, text: 'name = Olek', tone: 'no' }, { who: 0, text: 'Cześć, Olek', tone: 'no' }], note: 'Strona jest jedna dla wszystkich, więc pole też jest jedno.' }] },
    { plik: 'q-droga', pytania: [51, 52, 98], svg: ['przeplyw', { title: 'Kto co robi?',
      alt: 'Serwlet sprawdza żądanie, serwis pobiera i liczy, atrybuty niosą gotowe dane, JSP robi HTML.',
      steps: [{ code: 'serwlet', lines: ['sprawdza', 'żądanie'], tone: 'net' }, { code: 'serwis', lines: ['pobiera', 'i liczy'], tone: 'vio' }, { code: 'atrybuty', lines: ['gotowe', 'dane'], tone: 'host' }, { code: 'JSP', lines: ['robi tylko', 'HTML'], tone: 'ok' }], note: 'Zmiana wyglądu nie dotyka obliczeń, a zmiana obliczeń nie dotyka strony.' }] },
  ],
};
const dolar = (x) => typeof x === 'string' ? x.replaceAll('§{', '${') : Array.isArray(x) ? x.map(dolar) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, dolar(v)])) : x;
module.exports = dolar(opis);
