// 07/04 HttpServlet: doGet, doPost, service, klasa bazowa
const { imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, LHM, AI } = require('./_07_wspolne.cjs');
const SC = 'nio.charset.StandardCharsets', CHM = 'util.concurrent.ConcurrentHashMap', COW = 'util.concurrent.CopyOnWriteArrayList', SEX = 'jakarta.servlet.ServletException';
const FORM = '"Content-Type", "application/x-www-form-urlencoded"';
const CIALO = 'new String(request.getInputStream().readAllBytes(), StandardCharsets.UTF_8)';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Jeden adres `/komentarze`, a dwie różne sprawy: ktoś chce je przeczytać, a ktoś inny dopisać własny. Klasa `HttpServlet` sama rozpozna, o co chodzi, i wywoła `doGet()` albo `doPost()`. Dowiesz się, jak to robi i na czym najłatwiej się potknąć.' },
    { naglowek: 'Klasa HttpServlet', nowyNaglowek: 'Czym jest HttpServlet?', tekst: 'To klasa bazowa dla Twoich serwletów. Jej metoda `service()` czyta nazwę metody HTTP i wywołuje pasującą metodę: `doGet()`, `doPost()`, `doPut()` lub `doDelete()`. Ty nadpisujesz tylko te, które obsługujesz. Pozostałe odpowiadają kodem 405.' },
    { naglowek: 'Jeden adres, różne metody jak jedno okienko w urzędzie', nowyNaglowek: 'Okienko w urzędzie', tekst: 'Podchodzisz do jednego okienka. „Chcę sprawdzić sprawę” to GET: urzędnik tylko czyta. „Składam wniosek” to POST: w aktach coś się zmieni. A gdy poprosisz o frytki, usłyszysz, że tutaj się tego nie załatwia. To właśnie kod 405.' },
    { naglowek: 'doGet() i doPost() — sygnatury metod', nowyNaglowek: 'Co robi service()?', tekst: 'Kontener zawsze woła `service()`, a ona wybiera dalej:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Droga jednego żądania',
      alt: 'POST /komentarze trafia do service, ta sprawdza metodę i wywołuje doPost. Gdy doPost nie jest nadpisany, odpowiada 405.',
      steps: [{ code: 'żądanie', lines: ['POST', '/komentarze'], tone: 'net' }, { code: 'service()', lines: ['sprawdza', 'nazwę metody'], tone: 'host' }, { code: 'doPost()', lines: ['Twój kod', 'zapisuje'], tone: 'ok' }, { code: 'brak doPost()', lines: ['klasa bazowa', 'odpowiada 405'], tone: 'no' }], note: 'HEAD trafia do doGet(), ale klient dostaje same nagłówki.' }] } },
    { naglowek: 'Serwlet z doGet() i doPost()', nowyNaglowek: 'Praktyka: komentarze', tekst: 'GET czyta, POST dopisuje i zwraca 201:', kod: `class CommentServlet extends HttpServlet {
    private final List<String> comments = new CopyOnWriteArrayList<>();   // bezpieczna dla wątków

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/plain;charset=UTF-8");
        response.getWriter().print(String.join("\\n", comments));
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        byte[] body = request.getInputStream().readNBytes(1001);          // nigdy bez limitu
        if (body.length > 1000) {
            response.sendError(413, "Najwyżej 1000 bajtów");
            return;                                                      // sendError() nie kończy metody
        }
        comments.add(new String(body, StandardCharsets.UTF_8));
        response.setStatus(HttpServletResponse.SC_CREATED);
    }
}` },
    { naglowek: 'Wysyłanie POST z HttpClient', nowyNaglowek: 'Praktyka: klient', tekst: 'Treść podajesz przez `BodyPublishers`:', kod: `HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:8080/komentarze"))
        .header("Content-Type", "text/plain; charset=UTF-8")
        .POST(HttpRequest.BodyPublishers.ofString("Świetne kalosze!"))
        .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.statusCode());   // 201

// to samo w konsoli:
// curl -X POST --data "Super" http://localhost:8080/komentarze` },
    { naglowek: 'Jak zaprojektować serwlet obsługujący wiele metod HTTP', nowyNaglowek: 'Trzy kroki każdego doPost()', tekst: 'Najpierw sprawdzasz, potem działasz, a na końcu odpowiadasz:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Kolejność w doPost()',
      alt: 'Sprawdź rozmiar i typ, potem poprawność danych, potem wykonaj działanie w osobnej klasie, na końcu odpowiedz kodem 201 lub 303.',
      rows: [{ name: '1. rozmiar i typ', desc: 'za dużo danych lub zły Content-Type', tag: '413, 415', tone: 'no' }, { name: '2. dane', desc: 'pusty tekst, ujemna liczba', tag: '400', tone: 'vio' }, { name: '3. działanie', desc: 'zwykła klasa, np. CommentService', tag: 'bez HTTP', tone: 'net' }, { name: '4. odpowiedź', desc: 'zapisano albo przekieruj na listę', tag: '201, 303', tone: 'ok' }], note: 'Po każdym sendError() napisz return.' }] } },
    { naglowek: 'Co się stanie, gdy metoda nie jest nadpisana', nowyNaglowek: 'Co dostajesz za darmo?', tekst: '- 405 z nagłówkiem `Allow` dla nieobsługiwanych metod.\n- `HEAD`: działa jak `doGet()`, ale bez treści.\n- `OPTIONS`: lista metod, które klasa nadpisuje.\n- 304 dla niezmienionej strony, gdy nadpiszesz `getLastModified()`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Formularz: GET pokazuje, POST przyjmuje dane.\n- Webhook, np. od firmy płatniczej: sam `doPost()`.\n- Starsze aplikacje firmowe: serwlet na każdą akcję.\n- Spring: `DispatcherServlet` też dziedziczy po `HttpServlet`, a `@GetMapping` i `@PostMapping` zastępują `doGet()` i `doPost()`.' },
    { naglowek: 'Pułapka: logika biznesowa zależna od kolejności wywołań doXxx', nowyNaglowek: 'Pułapki', tekst: '- `super.doGet()` zamienia odpowiedź na 405. Usuń to wywołanie.\n- `sendError()` nie przerywa metody. Bez `return` kod poleci dalej.\n- Treść żądania da się przeczytać tylko raz. Druga próba da pustkę.\n- `getInputStream()` przed `getParameter()` zjada dane formularza.\n- Nadpisane `service()` bez `super.service()` wyłącza `doGet()` i resztę.\n- Pole ustawione w `doGet()` jest wspólne dla wszystkich klientów.' },
    { naglowek: 'Zależność między doGet() a doPost() przez pole instancyjne', nowyNaglowek: 'Źle: doGet() podaje dane do doPost()', tekst: 'Między otwarciem strony a kliknięciem „Kup” może wejść ktoś inny:', kod: `class OrderServlet extends HttpServlet {
    private String product;                        // jedno pole dla całego świata

    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        product = request.getParameter("produkt"); // Ala: kalosze, potem Olek: trampki
    }

    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        order(product);                            // Ala dostaje trampki
    }
}` },
    { naglowek: 'Naprawa: sesja lub jawny stan w żądaniu, nie pole instancyjne', nowyNaglowek: 'Dobrze: żądanie niesie wszystko ze sobą', tekst: 'Formularz przesyła numer produktu, więc serwlet nie musi pamiętać:', kod: `class OrderServlet extends HttpServlet {
    private final OrderService service;            // bez danych klienta, więc bezpieczne

    OrderServlet(OrderService service) {
        this.service = service;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String product = request.getParameter("produkt");       // zmienna lokalna
        if (product == null || product.isBlank()) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Wybierz produkt");
            return;
        }
        long id = service.order(product);
        response.setStatus(HttpServletResponse.SC_SEE_OTHER);   // 303: pokaż wynik przez GET
        response.setHeader("Location", request.getContextPath() + "/zamowienia/" + id);
    }
}` },
    { naglowek: 'Kiedy nadpisywać które metody', nowyNaglowek: 'Co nadpisać?', tekst: '- `doGet()`: odczyt, który niczego nie zmienia.\n- `doPost()`: zapis, zamówienie, wysłanie formularza.\n- `init()`: przygotowanie, np. wczytanie cennika.\n- `service()`: rzadko, dla wspólnych pomiarów. Zawsze z `super.service()`.\n- Wspólna kontrola dla wielu serwletów: lepszy będzie filtr.' },
    { naglowek: 'Podsumowanie', tekst: '`service()` wybiera metodę, a Ty piszesz `doGet()` i `doPost()`. Sprawdź dane, wykonaj działanie, odpowiedz. Po `sendError()` zawsze `return`. Treść czytaj raz i z limitem. Dane klienta trzymaj w żądaniu, sesji lub bazie, nigdy w polu.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz serwlet /komentarze: GET zwraca listę, POST dopisuje komentarz i zwraca 201. Wyślij dwa komentarze i pobierz listę.', hint: 'CopyOnWriteArrayList na komentarze. Treść: getInputStream().readAllBytes() zamieniona na tekst w UTF-8.', solution: imp(...S_IMP, LI, COW, SC) + SERWER + CALL + KL('CommentServlet', `private final List<String> comments = new CopyOnWriteArrayList<>();

` + metoda('doGet', `response.setContentType("text/plain;charset=UTF-8");
response.getWriter().print(String.join("; ", comments));`) + '\n\n' + metoda('doPost', `comments.add(${CIALO});
response.setStatus(HttpServletResponse.SC_CREATED);`)) + main(`try (Server server = new Server().add("/komentarze", new CommentServlet()).start()) {
    System.out.println(call(server, "POST", "/komentarze", "Świetne kalosze").statusCode()); // 201
    System.out.println(call(server, "POST", "/komentarze", "Trochę ciasne").statusCode()); // 201
    System.out.println(server.get("/komentarze")); // Świetne kalosze; Trochę ciasne
}`) },
    2: { prompt: 'Pokaż błąd: doGet() wypisuje treść i na końcu woła super.doGet(). Co dostanie klient? Napraw serwlet.', hint: 'Metoda z klasy bazowej odpowiada kodem 405 i kasuje to, co było w buforze.', solution: imp(...S_IMP, SEX) + SERWER + KL('BrokenServlet', metoda('doGet', `response.getWriter().print("lista obuwia");
super.doGet(request, response); // błąd: klasa bazowa mówi „nie obsługuję GET”`, 'ServletException, IOException')) + KL('FixedServlet', metoda('doGet', `response.getWriter().print("lista obuwia"); // bez super`)) + main(`try (Server server = new Server().add("/zle", new BrokenServlet()).add("/dobrze", new FixedServlet()).start()) {
    for (String path : new String[]{"/zle", "/dobrze"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + ": " + response.statusCode() + ", treść dotarła: " + response.body().equals("lista obuwia"));
    }
}
// /zle: 405, false; /dobrze: 200, true. Wyjątek od zasady: super.service() i super.init(config).`) },
    3: { prompt: 'Napisz własną klasę MiniServlet z metodą service(metoda), która wybiera doGet() lub doPost(), a resztę odrzuca. Dopisz podklasę obsługującą tylko GET.', hint: 'Klasa bazowa ma w doGet() i doPost() odpowiedź „405”. Podklasa nadpisuje jedną z nich.', solution: `static class MiniServlet {
    String service(String method) { // tak w skrócie działa HttpServlet
        return switch (method) {
            case "GET" -> doGet();
            case "HEAD" -> "nagłówki do: " + doGet();
            case "POST" -> doPost();
            default -> "501 nie znam metody " + method;
        };
    }

    protected String doGet() {
        return "405";
    }

    protected String doPost() {
        return "405";
    }
}

static class PriceServlet extends MiniServlet {
    @Override
    protected String doGet() {
        return "200 cennik";
    }
}

` + main(`MiniServlet servlet = new PriceServlet();
for (String method : new String[]{"GET", "HEAD", "POST", "PATCH"}) {
    System.out.println(method + ": " + servlet.service(method));
}
// GET: 200 cennik, HEAD: nagłówki do: 200 cennik, POST: 405, PATCH: 501 nie znam metody PATCH`, '') },
    4: { prompt: 'Serwlet przyjmuje tekst i zwraca liczbę znaków oraz bajtów. Wyślij „zolw” i „żółw”. Wyjaśnij różnicę.', hint: 'Najpierw bajty, potem new String(bajty, UTF_8). Polska litera zajmuje w UTF-8 dwa bajty.', solution: imp(...S_IMP, SC) + SERWER + CALL + KL('CountServlet', metoda('doPost', `byte[] body = request.getInputStream().readAllBytes();
String text = new String(body, StandardCharsets.UTF_8);
response.setContentType("text/plain;charset=UTF-8");
response.getWriter().print(text + ": znaków " + text.length() + ", bajtów " + body.length);`)) + main(`try (Server server = new Server().add("/licz", new CountServlet()).start()) {
    for (String text : new String[]{"zolw", "żółw"}) System.out.println(call(server, "POST", "/licz", text).body());
}
// zolw: 4 i 4; żółw: znaków 4, bajtów 7 (ż, ó i ł po dwa, w jeden)
// Nagłówek Content-Length podaje bajty, dlatego nie porównuj go z length() tekstu.`) },
    5: { prompt: 'Przyjmuj najwyżej 1000 bajtów. Większe żądanie odrzuć kodem 413, nie wczytując całości do pamięci.', hint: 'readNBytes(LIMIT + 1): jeśli wróci więcej niż LIMIT, treść jest za długa.', solution: imp(...S_IMP) + SERWER + CALL + KL('LimitServlet', `private static final int LIMIT = 1000;

` + metoda('doPost', `byte[] body = request.getInputStream().readNBytes(LIMIT + 1); // jeden bajt więcej wystarczy, by to wykryć
if (body.length > LIMIT) {
    response.sendError(413, "Najwyżej " + LIMIT + " bajtów");
    return;
}
response.getWriter().print("przyjęto " + body.length);`)) + main(`try (Server server = new Server().add("/dane", new LimitServlet()).start()) {
    for (int size : new int[]{0, 1000, 1001, 500_000}) {
        HttpResponse<String> response = call(server, "POST", "/dane", "x".repeat(size));
        System.out.println(size + ": " + response.statusCode());
    }
}
// 0: 200, 1000: 200, 1001: 413, 500000: 413
// Sam nagłówek Content-Length nie wystarczy: klient może go nie wysłać.`) },
    6: { prompt: 'Serwlet przyjmuje tylko application/json. Inny typ to 415, a brak typu też. Uwaga na dopisek „; charset=UTF-8”.', hint: 'request.getContentType() może być null. Weź część przed średnikiem i porównaj bez wielkości liter.', solution: imp(...S_IMP) + SERWER + CALL + KL('JsonServlet', metoda('doPost', `String type = request.getContentType();
if (type == null || !type.split(";")[0].strip().equalsIgnoreCase("application/json")) {
    response.sendError(HttpServletResponse.SC_UNSUPPORTED_MEDIA_TYPE);
    return;
}
response.getWriter().print("ok");`)) + main(`try (Server server = new Server().add("/api", new JsonServlet()).start()) {
    for (String type : new String[]{"application/json", "Application/JSON; charset=UTF-8", "text/plain", "application/json-patch"}) {
        System.out.println(type + ": " + call(server, "POST", "/api", "{}", "Content-Type", type).statusCode());
    }
    System.out.println("brak: " + call(server, "POST", "/api", "{}").statusCode());
}
// 200, 200, 415, 415, brak: 415. Samo startsWith() przepuściłoby json-patch.`) },
    7: { prompt: 'POST /wiek z liczbą w treści. Odrzuć tekst, liczby ujemne i większe od 150 kodem 400, za każdym razem z jasnym powodem.', hint: 'Zbierz powód w metodzie problem(tekst), która zwraca null, gdy wszystko jest dobrze.', solution: imp(...S_IMP, SC) + SERWER + CALL + `static String problem(String text) {
    if (text.isBlank()) return "podaj wiek";
    try {
        int age = Integer.parseInt(text.strip());
        return age < 0 || age > 150 ? "wiek ma być od 0 do 150" : null;
    } catch (NumberFormatException e) {
        return "to nie jest liczba całkowita";
    }
}

` + KL('AgeServlet', metoda('doPost', `response.setContentType("text/plain;charset=UTF-8");
String problem = problem(${CIALO});
if (problem != null) response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
response.getWriter().print(problem == null ? "zapisano" : problem);`)) + main(`try (Server server = new Server().add("/wiek", new AgeServlet()).start()) {
    for (String text : new String[]{"41", " 7 ", "abc", "-1", "200", "", "3.5"}) {
        HttpResponse<String> response = call(server, "POST", "/wiek", text);
        System.out.println("[" + text + "] " + response.statusCode() + " " + response.body());
    }
}
// 200 dla 41 i 7, a dla reszty 400 z powodem`) },
    8: { prompt: 'Treść ma linie „klucz=wartość”. Zamień ją na mapę: pomijaj puste linie, a linię bez „=” odrzuć z jej numerem.', hint: 'split("=", 2) pozwala na znak = w wartości.', solution: imp(...S_IMP, MAP, LHM, SC, LI) + SERWER + CALL + `static Map<String, String> parse(String text) {
    Map<String, String> result = new LinkedHashMap<>();
    List<String> lines = text.lines().toList();
    for (int i = 0; i < lines.size(); i++) {
        if (lines.get(i).isBlank()) continue;
        String[] parts = lines.get(i).split("=", 2);
        if (parts.length < 2) throw new IllegalArgumentException("linia " + (i + 1) + ": brak znaku =");
        result.put(parts[0].strip(), parts[1].strip());
    }
    return result;
}

` + KL('SettingsServlet', metoda('doPost', `response.setContentType("text/plain;charset=UTF-8");
try {
    response.getWriter().print(parse(${CIALO}));
} catch (IllegalArgumentException e) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    response.getWriter().print(e.getMessage());
}`)) + main(`try (Server server = new Server().add("/ustawienia", new SettingsServlet()).start()) {
    System.out.println(call(server, "POST", "/ustawienia", "kolor=zielony\\n\\nwzor = a=b").body()); // {kolor=zielony, wzor=a=b}
    HttpResponse<String> bad = call(server, "POST", "/ustawienia", "kolor=zielony\\nrozmiar 42");
    System.out.println(bad.statusCode() + " " + bad.body()); // 400 linia 2: brak znaku =
}`) },
    9: { prompt: 'Zrób sondę: GET zwraca wyniki, a POST ?osoba=Ala&glos=buty zapisuje głos. Druga próba tej samej osoby daje 409, nieznana odpowiedź 400.', hint: 'ConcurrentHashMap.putIfAbsent() jednocześnie sprawdza i zapisuje.', solution: imp(...S_IMP, LI, MAP, 'util.TreeMap', CHM, 'util.stream.Collectors') + SERWER + KL('PollServlet', `private static final List<String> OPTIONS = List.of("buty", "czapki");
private final Map<String, String> votes = new ConcurrentHashMap<>();

` + metoda('doGet', `Map<String, Long> results = votes.values().stream().collect(Collectors.groupingBy(v -> v, TreeMap::new, Collectors.counting()));
response.getWriter().print(results);`) + '\n\n' + metoda('doPost', `String person = request.getParameter("osoba"), vote = request.getParameter("glos");
if (person == null || person.isBlank() || vote == null || !OPTIONS.contains(vote)) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
} else if (votes.putIfAbsent(person, vote) != null) {
    response.sendError(HttpServletResponse.SC_CONFLICT); // już głosowała
}`)) + main(`try (Server server = new Server().add("/sonda", new PollServlet()).start()) {
    for (String query : new String[]{"osoba=Ala&glos=buty", "osoba=Olek&glos=czapki", "osoba=Ala&glos=czapki", "osoba=Iga&glos=buty", "osoba=Jan&glos=nic"}) {
        System.out.println(query + ": " + server.send("POST", "/sonda?" + query).statusCode());
    }
    System.out.println(server.get("/sonda")); // {buty=2, czapki=1}
}
// 200, 200, 409, 200, 400`) },
    10: { prompt: 'Po zapisie przekieruj klienta na listę kodem 303. Pokaż, że odświeżenie strony nie dopisuje drugiego zamówienia.', hint: 'Klient, który idzie za przekierowaniem 303, zawsze używa GET. HttpClient: followRedirects(NORMAL).', solution: imp(...S_IMP, LI, COW) + SERWER + KL('OrdersServlet', `private final List<String> orders = new CopyOnWriteArrayList<>();

` + metoda('doGet', `response.getWriter().print("zamowienia: " + orders.size());`) + '\n\n' + metoda('doPost', `orders.add(request.getParameter("produkt"));
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/zamowienia");`)) + main(`try (Server server = new Server().add("/zamowienia", new OrdersServlet()).start()) {
    HttpClient browser = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build();
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/zamowienia?produkt=buty");
    HttpResponse<String> page = browser.send(HttpRequest.newBuilder(address).POST(HttpRequest.BodyPublishers.noBody()).build(),
            HttpResponse.BodyHandlers.ofString());
    System.out.println("po wysłaniu: " + page.body() + ", metoda " + page.request().method()); // 1, GET
    HttpResponse<String> refresh = browser.send(HttpRequest.newBuilder(page.uri()).build(), HttpResponse.BodyHandlers.ofString());
    System.out.println("po odświeżeniu: " + refresh.body()); // nadal 1
}
// Bez przekierowania odświeżenie w przeglądarce powtórzyłoby POST.`) },
    11: { prompt: 'Odtwórz błąd: doGet() zapisuje wybrany produkt w polu, a doPost() go kupuje. Ala wybiera kalosze, potem Olek trampki. Co kupi Ala? Napraw.', hint: 'W naprawionej wersji numer produktu przychodzi razem z POST.', solution: imp(...S_IMP) + SERWER + KL('FieldServlet', `private String product; // wspólne dla wszystkich

` + metoda('doGet', 'product = request.getParameter("produkt");', '') + '\n\n' + metoda('doPost', 'response.getWriter().print(request.getParameter("kto") + " kupuje " + product);')) + KL('RequestServlet', metoda('doPost', 'response.getWriter().print(request.getParameter("kto") + " kupuje " + request.getParameter("produkt"));')) + main(`try (Server server = new Server().add("/zle", new FieldServlet()).add("/dobrze", new RequestServlet()).start()) {
    server.get("/zle?produkt=kalosze"); // Ala ogląda
    server.get("/zle?produkt=trampki"); // Olek ogląda
    System.out.println(server.send("POST", "/zle?kto=Ala").body()); // Ala kupuje trampki
    System.out.println(server.send("POST", "/dobrze?kto=Ala&produkt=kalosze").body()); // Ala kupuje kalosze
}
// Tu nie trzeba nawet dwóch wątków. Wystarczy inna kolejność żądań.`) },
    12: { prompt: 'Cennik zmienia się rzadko. Nadpisz getLastModified() i pokaż, że drugie żądanie kończy się kodem 304 bez wywołania doGet().', hint: 'Klient odsyła nagłówek Last-Modified jako If-Modified-Since. Czas zaokrąglij do sekund.', solution: imp(...S_IMP, AI) + SERWER + CALL.replace(', HttpRequest.BodyPublishers.ofString(body)', ', HttpRequest.BodyPublishers.noBody()') + KL('PriceServlet', `final AtomicInteger calls = new AtomicInteger();
volatile long changed = 1_700_000_000_000L; // data zmiany cennika

@Override
protected long getLastModified(HttpServletRequest request) {
    return changed;
}

` + metoda('doGet', `calls.incrementAndGet();
response.getWriter().print("kalosze 200");`)) + main(`PriceServlet prices = new PriceServlet();
try (Server server = new Server().add("/cennik", prices).start()) {
    HttpResponse<String> first = call(server, "GET", "/cennik", "");
    String date = first.headers().firstValue("Last-Modified").orElseThrow();
    System.out.println(first.statusCode() + ", zmiana: " + date); // 200, Tue, 14 Nov 2023 22:13:20 GMT
    HttpResponse<String> second = call(server, "GET", "/cennik", "", "If-Modified-Since", date);
    System.out.println(second.statusCode() + ", znaków " + second.body().length() + ", wywołań doGet() " + prices.calls); // 304, 0, 1
    prices.changed += 60_000; // nowe ceny
    System.out.println(call(server, "GET", "/cennik", "", "If-Modified-Since", date).statusCode()); // 200
}`) },
    13: { prompt: 'Wyszukiwarka ma działać tak samo dla GET i POST. Zrób to jedną wspólną metodą, a nie kopią kodu. Kiedy taki skrót jest błędem?', hint: 'Prywatna metoda search() wywoływana z doGet() i doPost(). getParameter() czyta adres i formularz.', solution: imp(...S_IMP) + SERWER + CALL + KL('SearchServlet', metoda('doGet', 'search(request, response);') + '\n\n' + metoda('doPost', 'search(request, response);') + `

private void search(HttpServletRequest request, HttpServletResponse response) throws IOException {
    String phrase = request.getParameter("q");
    if (phrase == null || phrase.isBlank()) response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    else response.getWriter().print("szukam: " + phrase.strip());
}`) + main(`try (Server server = new Server().add("/szukaj", new SearchServlet()).start()) {
    System.out.println(server.get("/szukaj?q=buty")); // szukam: buty
    System.out.println(call(server, "POST", "/szukaj", "q=buty", ${FORM}).body()); // szukam: buty
    System.out.println(server.send("GET", "/szukaj").statusCode()); // 400
}
// Przy zapisie to błąd: link lub robot wywołałby zamówienie zwykłym GET.`) },
    14: { prompt: 'Napisz klasę bazową, która zamienia wyjątki na kody: brak danych 404, zły argument 400, reszta 500 bez szczegółów. Użyj jej w serwlecie z butami.', hint: 'Nadpisz service(): try { super.service(…) } catch (…). Wyjątek z doGet() przejdzie właśnie tędy.', solution: imp(...S_IMP, MAP, SEX, 'util.NoSuchElementException') + SERWER + `static abstract class SafeServlet extends HttpServlet {
    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        try {
            super.service(request, response); // bez tego doGet() nigdy by nie ruszył
        } catch (NoSuchElementException e) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
        } catch (IllegalArgumentException e) { // obejmuje też NumberFormatException
            response.sendError(HttpServletResponse.SC_BAD_REQUEST);
        } catch (RuntimeException e) {
            System.out.println("do dziennika: " + e.getMessage());
            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }
    }
}

static class ShoeServlet extends SafeServlet {
    private final Map<Integer, String> shoes = Map.of(7, "kalosze");

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        int id = Integer.parseInt(request.getParameter("id"));
        if (id == 0) throw new IllegalStateException("baza 10.0.0.5 nie odpowiada");
        String name = shoes.get(id);
        if (name == null) throw new NoSuchElementException("but " + id);
        response.getWriter().print(name);
    }
}

` + main(`try (Server server = new Server().add("/but", new ShoeServlet()).start()) {
    for (String id : new String[]{"7", "8", "abc", "0"}) {
        HttpResponse<String> response = server.send("GET", "/but?id=" + id);
        System.out.println(id + ": " + response.statusCode() + (response.body().contains("10.0.0.5") ? " WYCIEK" : ""));
    }
}
// 7: 200, 8: 404, abc: 400, 0: 500 bez wycieku`) },
    15: { prompt: 'GET ma być publiczny, a POST tylko z dobrym kluczem w nagłówku X-Klucz. Brak klucza to 401, zły 403. Klucz sprawdzaj w jednym miejscu.', hint: 'Prywatna metoda allowed(request, response) zwraca boolean i sama wysyła odmowę.', solution: imp(...S_IMP, SC, 'security.MessageDigest') + SERWER + CALL + KL('NewsServlet', `private static final byte[] KEY = "k7-tajny".getBytes(StandardCharsets.UTF_8); // naprawdę: ze zmiennej środowiska
private volatile String news = "otwarte do 18";

` + metoda('doGet', 'response.getWriter().print(news);') + '\n\n' + metoda('doPost', `if (!allowed(request, response)) return;
news = ${CIALO};`) + `

private boolean allowed(HttpServletRequest request, HttpServletResponse response) throws IOException {
    String key = request.getHeader("X-Klucz");
    if (key == null) response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    else if (!MessageDigest.isEqual(KEY, key.getBytes(StandardCharsets.UTF_8))) response.sendError(HttpServletResponse.SC_FORBIDDEN);
    else return true;
    return false;
}`) + main(`try (Server server = new Server().add("/news", new NewsServlet()).start()) {
    System.out.println("bez klucza: " + call(server, "POST", "/news", "zamkniete").statusCode()); // 401
    System.out.println("zły klucz: " + call(server, "POST", "/news", "zamkniete", "X-Klucz", "abc").statusCode()); // 403
    System.out.println(server.get("/news")); // otwarte do 18
    System.out.println("dobry klucz: " + call(server, "POST", "/news", "otwarte do 20", "X-Klucz", "k7-tajny").statusCode()); // 200
    System.out.println(server.get("/news")); // otwarte do 20
}`) },
    16: { prompt: 'Nadpisz service(), by zapisać w dzienniku metodę, adres i kod każdej odpowiedzi, także gdy doGet() rzuci wyjątek.', hint: 'try { super.service(…) } finally { … }. Kod po wyjątku ustawi dopiero kontener, więc zaznacz go osobno.', solution: imp(...S_IMP, LI, COW, SEX) + SERWER + KL('LoggedServlet', `final List<String> log = new CopyOnWriteArrayList<>();

@Override
protected void service(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
    boolean finished = false;
    try {
        super.service(request, response);
        finished = true;
    } finally {
        log.add(request.getMethod() + " " + request.getRequestURI() + " " + (finished ? response.getStatus() : "wyjątek"));
    }
}

` + metoda('doGet', `if (request.getParameter("blad") != null) throw new IllegalStateException("awaria");
response.setStatus(HttpServletResponse.SC_ACCEPTED);`, '')) + main(`LoggedServlet servlet = new LoggedServlet();
try (Server server = new Server().add("/x", servlet).start()) {
    server.get("/x");
    server.send("POST", "/x");
    server.get("/x?blad=1");
}
servlet.log.forEach(System.out::println);
// GET /x 202, POST /x 405, GET /x wyjątek`) },
    17: { prompt: 'Odczytaj treść dwa razy i pokaż, co wyjdzie za drugim razem. Napraw: jeden odczyt, a wynik podaj do sprawdzenia podpisu i do zapisu.', hint: 'Strumień żądania się nie cofa. Zachowaj byte[] w zmiennej.', solution: imp(...S_IMP, SC) + SERWER + CALL + KL('TwiceServlet', metoda('doPost', `String first = ${CIALO};
String second = ${CIALO};
response.getWriter().print("[" + first + "] [" + second + "]");`)) + KL('OnceServlet', metoda('doPost', `byte[] body = request.getInputStream().readAllBytes(); // jedyny odczyt
response.getWriter().print("suma kontrolna " + checksum(body) + ", zapis: " + new String(body, StandardCharsets.UTF_8));`) + `

private static int checksum(byte[] body) {
    int sum = 0;
    for (byte b : body) sum = (sum * 31 + b) & 0xFFFF;
    return sum;
}`) + main(`try (Server server = new Server().add("/dwa", new TwiceServlet()).add("/raz", new OnceServlet()).start()) {
    System.out.println(call(server, "POST", "/dwa", "zamowienie 7").body()); // [zamowienie 7] []
    System.out.println(call(server, "POST", "/raz", "AB").body()); // suma kontrolna 2081, zapis: AB
}`) },
    18: { prompt: 'Formularz przysyła produkt=buty. Pokaż, że getParameter() po odczytaniu getInputStream() daje null. Napraw kolejność.', hint: 'Oba czytają tę samą treść. Dla formularza używaj tylko getParameter().', solution: imp(...S_IMP, SC) + SERWER + CALL + KL('StreamFirstServlet', metoda('doPost', `String raw = ${CIALO};
response.getWriter().print("surowe: " + raw + ", parametr: " + request.getParameter("produkt"));`)) + KL('ParameterServlet', metoda('doPost', `response.getWriter().print("parametr: " + request.getParameter("produkt") + ", sztuk: " + request.getParameter("ilosc"));`)) + main(`try (Server server = new Server().add("/zle", new StreamFirstServlet()).add("/dobrze", new ParameterServlet()).start()) {
    String form = "produkt=buty&ilosc=2";
    System.out.println(call(server, "POST", "/zle", form, ${FORM}).body()); // parametr: null
    System.out.println(call(server, "POST", "/dobrze", form, ${FORM}).body()); // parametr: buty, sztuk: 2
}
// Ten sam kłopot pojawia się, gdy filtr przeczyta treść „tylko do dziennika”.`) },
    19: { prompt: 'Klient kliknął „Kup” dwa razy. Rozpoznaj powtórkę po nagłówku X-Id-Zamowienia i zwróć ten sam wynik bez drugiego zamówienia.', hint: 'ConcurrentHashMap.computeIfAbsent(id, …) wykona działanie tylko raz dla danego klucza.', solution: imp(...S_IMP, MAP, CHM, AI) + SERWER + CALL + KL('BuyServlet', `final AtomicInteger orders = new AtomicInteger();
private final Map<String, Integer> done = new ConcurrentHashMap<>();

` + metoda('doPost', `String key = request.getHeader("X-Id-Zamowienia");
if (key == null) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
int number = done.computeIfAbsent(key, k -> orders.incrementAndGet()); // raz na klucz, także przy wielu wątkach
response.getWriter().print("zamowienie nr " + number);`)) + main(`BuyServlet servlet = new BuyServlet();
try (Server server = new Server().add("/kup", servlet).start()) {
    for (String key : new String[]{"a1", "a1", "b2"}) {
        System.out.println(call(server, "POST", "/kup", "", "X-Id-Zamowienia", key).body()); // 1, 1, 2
    }
}
System.out.println("razem zamówień: " + servlet.orders); // 2
// Prawdziwy sklep trzyma klucze w bazie i usuwa stare, np. po dobie.`) },
    20: { prompt: 'Zostało 10 par butów, a 50 osób kupuje naraz. Zadbaj, by sprzedać dokładnie 10. Reszta dostaje 409.', hint: 'AtomicInteger i pętla compareAndSet() albo updateAndGet(). Samo „if (stock > 0) stock--” nie wystarczy.', solution: imp(...S_IMP, LI, AL, AI, 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.Future') + SERWER + KL('StockServlet', `private final AtomicInteger stock = new AtomicInteger(10);

` + metoda('doPost', `int before = stock.getAndUpdate(count -> count > 0 ? count - 1 : 0); // sprawdzenie i zmiana w jednym kroku
if (before == 0) response.sendError(HttpServletResponse.SC_CONFLICT);
else response.getWriter().print("sprzedane");`)) + main(`try (Server server = new Server().add("/kup", new StockServlet()).start();
     ExecutorService clients = Executors.newFixedThreadPool(50)) {
    List<Future<Integer>> results = new ArrayList<>();
    for (int i = 0; i < 50; i++) results.add(clients.submit(() -> server.send("POST", "/kup").statusCode()));
    int sold = 0, refused = 0;
    for (Future<Integer> result : results) {
        if (result.get() == 200) sold++;
        else refused++;
    }
    System.out.println("sprzedane: " + sold + ", odmowy: " + refused); // 10 i 40
}`) },
    21: { prompt: 'Przelicznik temperatur: GET pokazuje formularz HTML, POST liczy z °C na °F i pokazuje wynik. Przy złej liczbie pokaż formularz z komunikatem i zostaw wpisany tekst.', hint: 'Jedna metoda form(response, wartość, komunikat). Wpisany tekst zabezpiecz przed wstawieniem HTML.', solution: imp(...S_IMP, 'util.Locale') + SERWER + CALL + KL('TemperatureServlet', metoda('doGet', 'form(response, "", "");') + '\n\n' + metoda('doPost', `String text = request.getParameter("c") == null ? "" : request.getParameter("c");
try {
    double celsius = Double.parseDouble(text.replace(',', '.'));
    form(response, text, String.format(Locale.US, "%.1f °F", celsius * 9 / 5 + 32));
} catch (NumberFormatException e) {
    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
    form(response, text, "Podaj liczbę");
}`) + `

private void form(HttpServletResponse response, String value, String message) throws IOException {
    response.setContentType("text/html;charset=UTF-8");
    response.getWriter().print("<form method='post'><input name='c' value='" + escape(value) + "'><button>Licz</button></form><p>" + message + "</p>");
}

private static String escape(String text) {
    return text.replace("&", "&amp;").replace("<", "&lt;").replace("'", "&#39;");
}`) + main(`try (Server server = new Server().add("/temperatura", new TemperatureServlet()).start()) {
    System.out.println(server.get("/temperatura").contains("<form method='post'>")); // true
    for (String form : new String[]{"c=36%2C6", "c=ciep%3Co"}) {
        HttpResponse<String> response = call(server, "POST", "/temperatura", form, ${FORM});
        System.out.println(response.statusCode() + " " + response.body().substring(response.body().indexOf("value=")));
    }
}
// 200 value='36,6' … 97.9 °F; 400 value='ciep&lt;o' … Podaj liczbę`) },
    22: { prompt: 'Odtwórz błąd: po sendError(400) brakuje return i zamówienie z ujemną ilością i tak się zapisuje. Napraw i porównaj.', hint: 'sendError() tylko przygotowuje odpowiedź. Metoda Java biegnie dalej.', solution: imp(...S_IMP, LI, COW) + SERWER + `static class OrderServlet extends HttpServlet {
    final List<Integer> saved = new CopyOnWriteArrayList<>();
    private final boolean fixed;

    OrderServlet(boolean fixed) {
        this.fixed = fixed;
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        int count = Integer.parseInt(request.getParameter("ilosc"));
        if (count < 1) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST);
            if (fixed) return; // w wersji z błędem tej linii brakuje
        }
        saved.add(count);
    }
}

` + main(`OrderServlet broken = new OrderServlet(false), good = new OrderServlet(true);
try (Server server = new Server().add("/zle", broken).add("/dobrze", good).start()) {
    System.out.println("kody: " + server.send("POST", "/zle?ilosc=-5").statusCode()
            + ", " + server.send("POST", "/dobrze?ilosc=-5").statusCode()); // 400, 400
}
System.out.println("bez return zapisano: " + broken.saved); // [-5]
System.out.println("z return zapisano: " + good.saved); // []
// Klient widzi w obu wypadkach 400, więc błąd łatwo przeoczyć. Test musi sprawdzić też zapis.`) },
    23: { prompt: 'Oddziel liczenie od HTTP: klasa Delivery liczy koszt dostawy, a serwlet tylko czyta parametry i odpowiada. Sprawdź Delivery bez serwera.', hint: 'Do 5 kg: 15 zł, każdy zaczęty kilogram więcej: 2 zł, od 300 zł zakupów gratis. Kwoty w groszach.', solution: imp(...S_IMP) + SERWER + `static class Delivery {
    static int cost(int grams, int purchase) { // zakupy i wynik w groszach
        if (grams < 1 || purchase < 0) throw new IllegalArgumentException("zła waga lub kwota");
        if (purchase >= 30_000) return 0;
        int extraKilograms = grams <= 5000 ? 0 : (grams - 5000 + 999) / 1000; // w górę
        return 1500 + extraKilograms * 200;
    }
}

` + KL('DeliveryServlet', metoda('doGet', `try {
    int cost = Delivery.cost(Integer.parseInt(request.getParameter("gramy")), Integer.parseInt(request.getParameter("zakupy")));
    response.getWriter().print(cost);
} catch (IllegalArgumentException e) { // także NumberFormatException
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
}`)) + main(`int[][] cases = {{5000, 0, 1500}, {5001, 0, 1700}, {6000, 0, 1700}, {6001, 0, 1900}, {9000, 30_000, 0}, {9000, 29_999, 2300}};
for (int[] c : cases) { // szybkie sprawdzenie bez HTTP
    System.out.println(c[0] + " g, " + c[1] + " gr: " + (Delivery.cost(c[0], c[1]) == c[2] ? "OK" : "ŹLE"));
}
try (Server server = new Server().add("/dostawa", new DeliveryServlet()).start()) {
    System.out.println(server.get("/dostawa?gramy=5001&zakupy=1000")); // 1700
    System.out.println(server.send("GET", "/dostawa?gramy=duzo&zakupy=0").statusCode()); // 400
}`) },
    24: { prompt: 'Baza rzuca SQLException, którego doGet() nie może zadeklarować. Opakuj go w ServletException z przyczyną i odczytaj przyczynę w service().', hint: 'new ServletException("opis", e). Potem getRootCause() lub getCause().', solution: imp(...S_IMP, SEX, 'sql.SQLException') + SERWER + KL('ReportServlet', `@Override
protected void service(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
    try {
        super.service(request, response);
    } catch (ServletException e) {
        System.out.println("dziennik: " + e.getMessage() + " <- " + e.getCause().getMessage());
        response.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE); // klient nie widzi szczegółów
    }
}

` + metoda('doGet', `try {
    loadReport();
} catch (SQLException e) {
    throw new ServletException("raport dzienny", e); // przyczyna zostaje
}`, 'ServletException') + `

private void loadReport() throws SQLException {
    throw new SQLException("brak tabeli SALES");
}`) + main(`try (Server server = new Server().add("/raport", new ReportServlet()).start()) {
    HttpResponse<String> response = server.send("GET", "/raport");
    System.out.println(response.statusCode() + ", nazwa tabeli w odpowiedzi: " + response.body().contains("SALES")); // 503, false
}
// dziennik: raport dzienny <- brak tabeli SALES
// throws SQLException w doGet() się nie skompiluje: metoda nadpisana nie może rzucać nowych wyjątków sprawdzanych.`) },
    25: { prompt: 'Klient wysyła plik z 200 000 liczb, po jednej w linii. Policz sumę, czytając linia po linii, bez trzymania całości w pamięci.', hint: 'request.getReader() i readLine(). Suma typu long. Kłopotliwą linię podaj z numerem.', solution: imp(...S_IMP, 'io.BufferedReader', 'util.stream.Collectors', 'util.stream.IntStream') + SERWER + CALL + KL('SumServlet', metoda('doPost', `long sum = 0;
int number = 0;
BufferedReader reader = request.getReader();
for (String line = reader.readLine(); line != null; line = reader.readLine()) {
    number++;
    try {
        sum += Long.parseLong(line.strip());
    } catch (NumberFormatException e) {
        response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
        response.getWriter().print("linia " + number);
        return;
    }
}
response.getWriter().print("linii " + number + ", suma " + sum);`)) + main(`try (Server server = new Server().add("/suma", new SumServlet()).start()) {
    String numbers = IntStream.rangeClosed(1, 200_000).mapToObj(String::valueOf).collect(Collectors.joining("\\n"));
    System.out.println(call(server, "POST", "/suma", numbers).body()); // linii 200000, suma 20000100000
    HttpResponse<String> bad = call(server, "POST", "/suma", "1\\n2\\ntrzy");
    System.out.println(bad.statusCode() + " " + bad.body()); // 400 linia 3
}
// W pamięci jest naraz tylko jedna linia. Suma nie zmieściłaby się w int.`) },
    26: { prompt: 'Skracacz linków: POST z adresem w treści zwraca 201 i nagłówek Location z krótkim kodem, a GET pod tym kodem przekierowuje. Przyjmuj tylko https.', hint: 'Wzorzec /s/*. Kod zapisz w systemie 36: Integer.toString(n, 36).', solution: imp(...S_IMP, MAP, CHM, AI, SC) + SERWER + CALL + KL('ShortServlet', `private final Map<String, String> links = new ConcurrentHashMap<>();
private final AtomicInteger next = new AtomicInteger(1000);

` + metoda('doPost', `String target = ${CIALO};
if (!target.startsWith("https://")) { // bez tego ktoś zapisze javascript:...
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
String code = Integer.toString(next.incrementAndGet(), 36);
links.put(code, target);
response.setStatus(HttpServletResponse.SC_CREATED);
response.setHeader("Location", request.getContextPath() + "/s/" + code);`) + '\n\n' + metoda('doGet', `String target = request.getPathInfo() == null ? null : links.get(request.getPathInfo().substring(1));
if (target == null) response.sendError(HttpServletResponse.SC_NOT_FOUND);
else response.sendRedirect(target);`)) + main(`try (Server server = new Server().add("/s/*", new ShortServlet()).start()) {
    HttpResponse<String> created = call(server, "POST", "/s", "https://sklep.example/promocje/kalosze?rozmiar=42");
    String shortLink = created.headers().firstValue("Location").orElseThrow();
    System.out.println(created.statusCode() + " " + shortLink); // 201 /s/rt
    HttpResponse<String> jump = server.send("GET", shortLink);
    System.out.println(jump.statusCode() + " " + jump.headers().firstValue("Location").orElseThrow()); // 302 i długi adres
    System.out.println(server.send("GET", "/s/brak").statusCode()); // 404
    System.out.println(call(server, "POST", "/s", "javascript:alert(1)").statusCode()); // 400
}
// Kolejne numery łatwo zgadnąć. Do prywatnych linków użyj SecureRandom.`) },
    27: { prompt: 'Zgadywanka: POST /gra zaczyna nową grę i zwraca jej numer, POST /gra?id=1&liczba=50 odpowiada „więcej”, „mniej” lub „trafione w N”. Dwie gry naraz nie mogą się mieszać.', hint: 'ConcurrentHashMap<Integer, Game>. Stan gry trzymaj w obiekcie Game, a nie w polach serwletu.', solution: imp(...S_IMP, MAP, CHM, AI, 'util.Random') + SERWER + `static class Game {
    private final int secret;
    private int attempts;

    Game(int secret) {
        this.secret = secret;
    }

    synchronized String guess(int number) { // ta sama gra może dostać dwa żądania naraz
        attempts++;
        if (number == secret) return "trafione w " + attempts;
        return number < secret ? "wiecej" : "mniej";
    }
}

` + KL('GameServlet', `private final Map<Integer, Game> games = new ConcurrentHashMap<>();
private final AtomicInteger ids = new AtomicInteger();
private final Random random = new Random(7); // stałe ziarno tylko dla powtarzalnego przykładu

` + metoda('doPost', `if (request.getParameter("id") == null) {
    int id = ids.incrementAndGet();
    games.put(id, new Game(random.nextInt(1, 101)));
    response.getWriter().print(id);
    return;
}
Game game = games.get(Integer.valueOf(request.getParameter("id")));
if (game == null) response.sendError(HttpServletResponse.SC_NOT_FOUND);
else response.getWriter().print(game.guess(Integer.parseInt(request.getParameter("liczba"))));`)) + main(`try (Server server = new Server().add("/gra", new GameServlet()).start()) {
    for (int player = 1; player <= 2; player++) {
        String id = server.send("POST", "/gra").body();
        int low = 1, high = 100;
        while (true) { // zawsze strzela w połowę
            int middle = (low + high) / 2;
            String answer = server.send("POST", "/gra?id=" + id + "&liczba=" + middle).body();
            if (answer.startsWith("trafione")) {
                System.out.println("gra " + id + ": " + (Integer.parseInt(answer.split(" ")[2]) <= 7 ? "najwyżej 7 prób" : "za długo"));
                break;
            }
            if (answer.equals("wiecej")) low = middle + 1;
            else high = middle - 1;
        }
    }
    System.out.println(server.send("POST", "/gra?id=99&liczba=5").statusCode()); // 404
}
// Siedem prób wystarcza, bo 2 do potęgi 7 to 128, a liczb jest 100.`) },
    28: { prompt: 'Webhook od firmy płatniczej: przyjmij POST tylko z poprawnym podpisem HMAC-SHA256 treści w nagłówku X-Podpis. Zmieniona treść ma dać 401.', hint: 'Mac.getInstance("HmacSHA256"), HexFormat i MessageDigest.isEqual(). Podpis licz z surowych bajtów.', solution: imp(...S_IMP, SC, 'security.MessageDigest', 'security.GeneralSecurityException', 'util.HexFormat', 'javax.crypto.Mac', 'javax.crypto.spec.SecretKeySpec') + SERWER + CALL + `static String sign(byte[] body, String secret) {
    try {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal(body));
    } catch (GeneralSecurityException e) {
        throw new IllegalStateException("brak HmacSHA256", e);
    }
}

` + KL('PaymentServlet', metoda('doPost', `byte[] body = request.getInputStream().readNBytes(10_000);
String signature = request.getHeader("X-Podpis");
byte[] expected = sign(body, "tajne").getBytes(StandardCharsets.US_ASCII);
if (signature == null || !MessageDigest.isEqual(expected, signature.getBytes(StandardCharsets.US_ASCII))) {
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    return;
}
response.getWriter().print("przyjete");`)) + main(`try (Server server = new Server().add("/platnosc", new PaymentServlet()).start()) {
    String body = "zamowienie=7;kwota=100";
    String signature = sign(body.getBytes(StandardCharsets.UTF_8), "tajne");
    System.out.println(call(server, "POST", "/platnosc", body, "X-Podpis", signature).statusCode()); // 200
    System.out.println(call(server, "POST", "/platnosc", body.replace("100", "900"), "X-Podpis", signature).statusCode()); // 401
    System.out.println(call(server, "POST", "/platnosc", body).statusCode()); // 401
}
// Bez podpisu każdy mógłby ogłosić, że zamówienie jest opłacone.`) },
    29: { prompt: 'Zrób tabelę testów: metoda, adres, treść i oczekiwany kod. Uruchom ją na serwlecie z notatkami i wypisz tylko porażki oraz podsumowanie.', hint: 'record Case(…). Jeden przypadek celowo z błędnym oczekiwaniem pokaże, że narzędzie działa.', solution: imp(...S_IMP, LI, COW, SC) + SERWER + CALL + KL('NoteServlet', `private final List<String> notes = new CopyOnWriteArrayList<>();

` + metoda('doGet', `int id = Integer.parseInt(request.getParameter("id"));
if (id < 0 || id >= notes.size()) response.sendError(HttpServletResponse.SC_NOT_FOUND);
else response.getWriter().print(notes.get(id));`) + '\n\n' + metoda('doPost', `String text = ${CIALO};
if (text.isBlank()) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
notes.add(text);
response.setStatus(HttpServletResponse.SC_CREATED);`)) + `record Case(String method, String path, String body, int expected) { }

` + main(`List<Case> cases = List.of(new Case("GET", "/notatki?id=0", "", 404), new Case("POST", "/notatki", "kup mleko", 201),
        new Case("GET", "/notatki?id=0", "", 200), new Case("POST", "/notatki", "  ", 400),
        new Case("PUT", "/notatki", "x", 405), new Case("GET", "/notatki?id=abc", "", 400), new Case("GET", "/notatka", "", 404));
int passed = 0;
try (Server server = new Server().add("/notatki", new NoteServlet()).start()) {
    for (Case c : cases) { // kolejność jest ważna: pierwszy GET sprawdza pustą listę
        int status = call(server, c.method(), c.path(), c.body()).statusCode();
        if (status == c.expected()) passed++;
        else System.out.println(c.method() + " " + c.path() + ": miało być " + c.expected() + ", jest " + status);
    }
}
System.out.println("udane: " + passed + " z " + cases.size());
// GET /notatki?id=abc: miało być 400, jest 500; udane: 6 z 7. Tabela znalazła prawdziwy błąd serwletu.`) },
    30: { prompt: 'Połącz wszystko: tablica ogłoszeń z limitem 200 znaków, blokadą pustych wpisów, najwyżej 3 ogłoszeniami naraz (najstarsze wypada), 303 po zapisie i bezpiecznym HTML.', hint: 'Osobna klasa Board z metodami synchronized. Serwlet zajmuje się tylko HTTP.', solution: imp(...S_IMP, LI, 'util.ArrayDeque', 'util.Deque') + SERWER + CALL + `static class Board {
    private final Deque<String> notices = new ArrayDeque<>();

    synchronized void add(String text) {
        if (text == null || text.isBlank()) throw new IllegalArgumentException("Wpisz treść");
        if (text.length() > 200) throw new IllegalArgumentException("Najwyżej 200 znaków");
        if (notices.size() == 3) notices.removeFirst();
        notices.addLast(text.strip());
    }

    synchronized List<String> all() {
        return List.copyOf(notices); // kopia, więc nikt nie zmieni listy z zewnątrz
    }
}

static class BoardServlet extends HttpServlet {
    private final transient Board board;

    BoardServlet(Board board) {
        this.board = board;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("text/html;charset=UTF-8");
        for (String notice : board.all()) response.getWriter().println("<li>" + escape(notice) + "</li>");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        request.setCharacterEncoding("UTF-8"); // przed pierwszym getParameter()
        try {
            board.add(request.getParameter("tekst"));
        } catch (IllegalArgumentException e) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
            return;
        }
        response.setStatus(HttpServletResponse.SC_SEE_OTHER);
        response.setHeader("Location", request.getContextPath() + "/ogloszenia");
    }

    private static String escape(String text) {
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}

` + main(`try (Server server = new Server().add("/ogloszenia", new BoardServlet(new Board())).start()) {
    for (String text : new String[]{"rower", "%C5%BCagl%C3%B3wka", "%3Cscript%3E", "kot+%26+pies", "+", "x".repeat(201)}) {
        System.out.println(call(server, "POST", "/ogloszenia", "tekst=" + text, ${FORM}).statusCode());
    }
    System.out.print(server.get("/ogloszenia"));
}
// 303 cztery razy, 400 dwa razy. Zostały trzy ostatnie: żaglówka, &lt;script&gt;, kot &amp; pies`) },
  },
  quiz: {
    1: Q('C', 'Czym jest HttpServlet?', ['Programem z oknem', 'Gotowym serwerem HTTP', 'Klasą bazową dla Twoich serwletów', 'Biblioteką do wysyłania żądań do innych serwerów'], 'Rozpoznaje metodę HTTP i wywołuje pasującą metodę Javy. Serwerem jest kontener.'),
    2: Q('B', 'Czemu zwykle nie ruszasz service()?', ['Jest prywatna', 'Ona rozdziela żądania na doGet(), doPost() i resztę', 'Działa tylko raz', 'Wywołuje ją przeglądarka, a nie serwer'], 'Nadpisana bez super.service() wyłącza to rozdzielanie.'),
    3: Q('B', 'Jakie wyjątki sprawdzane może rzucać doPost()?', ['Dowolne', 'ServletException i IOException', 'Tylko SQLException', 'Żadnych, nawet z rodziny RuntimeException'], 'Inne wyjątki sprawdzane opakuj, np. w ServletException z przyczyną.'),
    4: Q('A', 'Klient wysyła POST, a serwlet ma tylko doGet(). Kto odpowie i jak?', ['Klasa bazowa, kodem 405', 'doGet(), kodem 200', 'Nikt, połączenie zawiśnie', 'Przeglądarka, bo serwer pominie takie żądanie'], 'W nagłówku Allow klient znajdzie metody, których może użyć.'),
    5: Q('D', 'Ile metod HTTP obsłuży jeden serwlet pod jednym adresem?', ['Jedną', 'Dwie', 'Tyle, ile ma adresów', 'Tyle, ile metod doXxx() nadpiszesz'], 'GET pod /komentarze może czytać, a POST pod tym samym adresem dopisywać.'),
    6: Q('B', 'Jak odczytać surową treść POST?', ['request.getBody()', 'request.getInputStream().readAllBytes()', 'response.getWriter()', 'request.toString() i podział na linie tekstu'], 'Dostajesz bajty. Zamień je na tekst w UTF-8 i pamiętaj o limicie rozmiaru.'),
    7: Q('C', 'Co robi BodyPublishers.ofString(tekst) w kliencie?', ['Czyta odpowiedź', 'Zapisuje tekst na dysku', 'Podaje treść żądania', 'Tworzy na serwerze nowy serwlet z tym tekstem'], 'Domyślnie koduje tekst w UTF-8. Nagłówka Content-Type nie dopisuje.'),
    8: Q('B', 'doPost() zapisuje wiadomość w polu, a doGet() ją zwraca. Czyją wiadomość zobaczysz?', ['Zawsze swoją', 'Ostatnią, jaką ktokolwiek wysłał', 'Pierwszą po starcie', 'Żadną, bo pola znikają po każdym żądaniu'], 'Pole należy do serwletu, a serwlet jest jeden dla wszystkich.'),
    9: Q('A', 'Co robi response.sendError(404, "Brak buta")?', ['Przygotowuje odpowiedź 404 ze stroną błędu', 'Rzuca wyjątek', 'Zamyka serwer', 'Wysyła wiadomość e-mail do administratora'], 'Metoda Java biegnie dalej, więc dopisz return.'),
    10: Q('B', 'Klasa bez żadnej metody doXxx(). Co odpowie na GET?', ['200 i pusta strona', '405', '404', '500, bo klasa jest niekompletna'], 'Klasa bazowa odmawia każdej metody, której nie nadpisano.'),
    11: Q('C', 'Co zobaczy klient po GET /a?', ['ok i kod 200', 'ok i kod 405', 'Stronę błędu z kodem 405', 'Pustą stronę z kodem 200'], 'super.doGet() z klasy bazowej odmawia i kasuje treść z bufora.', GK(metoda('doGet', 'response.getWriter().print("ok");\nsuper.doGet(request, response);', 'ServletException, IOException')), { z: ['GET /a'], co: 'zawiera:405' }),
    12: Q('A', 'Klient wysyła GET /a, a potem POST /a. Co dostanie?', ['czytam, zapisuję', 'zapisuję, czytam', 'czytam, czytam', 'czytam, 405'], 'service() wybiera metodę osobno dla każdego żądania.', GK(metoda('doGet', 'response.setCharacterEncoding("UTF-8");\nresponse.getWriter().print("czytam");') + '\n\n' + metoda('doPost', 'response.setCharacterEncoding("UTF-8");\nresponse.getWriter().print("zapisuję");')), { z: ['GET /a', 'POST /a'], co: 'ciala' }),
    13: Q('A', 'Jaki kod dostanie PUT /a?', ['405', '200', '404', '501'], 'doPost() obsługuje tylko POST. PUT nie ma swojej metody, więc odmawia klasa bazowa.', GK(metoda('doGet', 'response.getWriter().print("g");') + '\n\n' + metoda('doPost', 'response.getWriter().print("p");')), { z: ['PUT /a'], co: 'kod' }),
    14: Q('A', 'Klient wysyła POST /a. Co odpowie serwlet?', ['POST', 'GET', '405', 'doGet'], 'Wywołanie doGet() to zwykłe wywołanie metody. Żądanie nadal jest typu POST.', GK(metoda('doGet', 'response.getWriter().print(request.getMethod());') + '\n\n' + metoda('doPost', 'doGet(request, response);')), { z: ['POST /a'] }),
    15: Q('C', 'Co odpowie GET /a?', ['ok', '405', 'Pusta strona z kodem 200', '500'], 'Nadpisane service() nie woła super.service(), więc doGet() nigdy nie ruszy.', GK(metoda('service', 'response.setHeader("X-Test", "1");', '') + '\n\n' + metoda('doGet', 'response.getWriter().print("ok");')), { z: ['GET /a'], co: 'kod', ocz: '200' }),
    16: Q('A', 'Co odpowie GET /a?', ['[ok]', 'ok', '[]', '405'], 'super.service() wywołuje doGet(), a kod przed nim i po nim otacza wynik.', GK(metoda('service', 'response.getWriter().print("[");\nsuper.service(request, response);\nresponse.getWriter().print("]");', 'ServletException, IOException') + '\n\n' + metoda('doGet', 'response.getWriter().print("ok");')), { z: ['GET /a'] }),
    17: Q('B', 'Klient wysyła POST /a z treścią „buty”. Co dostanie?', ['buty buty', 'buty i nic', 'nic i buty', 'Kod 500'], 'Pierwszy odczyt zabiera całą treść. Drugi trafia na koniec strumienia.', GK(metoda('doPost', 'String first = new String(request.getInputStream().readAllBytes());\nString second = new String(request.getInputStream().readAllBytes());\nresponse.getWriter().print(first + " i " + (second.isEmpty() ? "nic" : second));')), { z: ['POST /a buty'] }),
    18: Q('B', 'Klient wysyła POST /a z treścią „abc”. Co dostanie?', ['abc', '3', '0', '-1'], 'getContentLength() podaje liczbę bajtów z nagłówka Content-Length.', GK(metoda('doPost', 'response.getWriter().print(request.getContentLength());')), { z: ['POST /a abc'] }),
    19: Q('A', 'Formularz wysyła x=5. Co odpowie POST /a?', ['null', '5', 'x=5', '0'], 'Strumień zabrał dane formularza, zanim getParameter() po nie sięgnęło.', GK(metoda('doPost', 'request.getInputStream().readAllBytes();\nresponse.getWriter().print(request.getParameter("x"));')), { z: ['POST /a x=5'] }),
    20: Q('B', 'Formularz wysyła x=5. Co odpowie POST /a?', ['null', '5', 'x=5', 'Kod 400'], 'Dla formularza wystarczy getParameter(). Kontener sam rozkłada treść na pola.', GK(metoda('doPost', 'response.getWriter().print(request.getParameter("x"));')), { z: ['POST /a x=5'] }),
    21: Q('A', 'Klient wysyła POST /a z JSON-em {"x":5}. Co dostanie?', ['null', '5', '{"x":5}', 'x'], 'getParameter() zna adres i formularze. JSON przeczytaj z treści i przekaż do biblioteki.', '// nagłówek Content-Type: application/json\n' + GK(metoda('doPost', 'response.getWriter().print(request.getParameter("x"));')), { z: ['POST /a {"x":5}'], h: ['Content-Type: application/json'] }),
    22: Q('B', 'Co pokaże konsola serwera po GET /a?', ['Nic', 'dalej', '400', 'wyjątek'], 'sendError() nie przerywa metody, więc następna linia też się wykona.', GK(metoda('doGet', 'response.sendError(400);\nSystem.out.println("dalej");')), { z: ['GET /a'], co: 'konsola' }),
    23: Q('C', 'Jaki kod dostanie GET /a?', ['200', '500', '400', '404'], 'Odpowiedź z sendError() jest już zamknięta. Późniejszy tekst przepada.', GK(metoda('doGet', 'response.getWriter().print("przed");\nresponse.sendError(400);\nresponse.getWriter().print("po");')), { z: ['GET /a'], co: 'kod' }),
    24: Q('C', 'Co odpowie OPTIONS /a w nagłówku Allow?', ['GET', 'GET, POST', 'GET, HEAD, OPTIONS', 'PUT, DELETE'], 'Klasa bazowa sprawdza, co nadpisano. HEAD i OPTIONS dodaje sama.', GK(metoda('doGet', 'response.getWriter().print("ok");')), { z: ['OPTIONS /a'], co: 'naglowek:Allow' }),
    25: Q('A', 'Klient wysyła HEAD /a. Co pokaże konsola serwera?', ['HEAD', 'GET', 'Nic', '405'], 'doHead() domyślnie korzysta z doGet(), ale getMethod() mówi prawdę o żądaniu.', GK(metoda('doGet', 'System.out.println(request.getMethod());')), { z: ['HEAD /a'], co: 'konsola' }),
    26: Q('B', 'Klient ma stronę z tą samą datą zmiany. Jaki kod dostanie?', ['200', '304', '404', '405'], 'Daty się zgadzają, więc serwer mówi „nie zmieniono” i nie woła doGet().', '// żądanie: If-Modified-Since: Tue, 14 Nov 2023 22:13:20 GMT\n' + GK('@Override\nprotected long getLastModified(HttpServletRequest request) {\n    return 1_700_000_000_000L; // Tue, 14 Nov 2023 22:13:20 GMT\n}\n\n' + metoda('doGet', 'response.getWriter().print("cennik");')), { z: ['GET /a'], co: 'kod', h: ['If-Modified-Since: Tue, 14 Nov 2023 22:13:20 GMT'] }),
    27: Q('D', 'Klient wysyła POST /a z treścią „-3”. Jaki kod dostanie?', ['200', '201', '500', '400'], 'Liczba jest poprawna jako tekst, ale za mała, więc serwlet odmawia i kończy metodę.', GK(metoda('doPost', 'int count = Integer.parseInt(new String(request.getInputStream().readAllBytes()));\nif (count < 1) {\n    response.sendError(400);\n    return;\n}\nresponse.setStatus(201);')), { z: ['POST /a -3'], co: 'kod' }),
    28: Q('B', 'Klient wysyła POST /a z treścią „dwa”. Jaki kod dostanie?', ['400', '500', '201', '200'], 'parseInt() rzuca NumberFormatException, a nikt go nie łapie. Zamień go na 400.', GK(metoda('doPost', 'int count = Integer.parseInt(new String(request.getInputStream().readAllBytes()));\nresponse.setStatus(201);')), { z: ['POST /a dwa'], co: 'kod' }),
    29: Q('D', 'Klient wysyła POST /a, POST /a, GET /a. Co dostanie na końcu?', ['0', '1', '3', '2'], 'Tylko doPost() zwiększa licznik. GET go odczytuje.', GK('private final AtomicInteger count = new AtomicInteger();\n\n' + metoda('doPost', 'count.incrementAndGet();', '') + '\n\n' + metoda('doGet', 'response.getWriter().print(count.get());')), { z: ['POST /a', 'POST /a', 'GET /a'] }),
    30: Q('C', 'Co jest nie tak z metodą doPost(HttpServletRequest request) bez drugiego parametru?', ['Nic', 'Zadziała tylko dla formularzy', 'To inna metoda, kontener jej nie wywoła', 'Kontener poda jej pustą odpowiedź zamiast null'], 'Klient dostanie 405. Adnotacja @Override od razu pokaże błąd kompilacji.'),
    31: Q('A', 'Czemu warto pisać @Override nad doGet()?', ['Literówka stanie się błędem kompilacji', 'Bez niej metoda nie działa', 'Przyspiesza odpowiedź', 'Pozwala wywoływać metodę wprost z przeglądarki'], 'Bez niej doget() lub doGett() skompiluje się i cicho da 405.'),
    32: Q('B', 'Jaki dostęp mieć może nadpisane doGet()?', ['private', 'protected lub public', 'Tylko package-private', 'Dowolny, bo kontener go nie sprawdza'], 'Nie można zawęzić dostępu z klasy bazowej, a tam jest protected.'),
    33: Q('B', 'Kod po sendError(400) zapisuje zamówienie. Co się stanie?', ['Zapis się nie wykona', 'Klient widzi 400, a zamówienie jest w bazie', 'Serwer cofnie zapis', 'Klient dostanie dwa kody w jednej odpowiedzi'], 'Bez return metoda biegnie dalej. Test powinien sprawdzić też stan danych.'),
    34: Q('D', 'Jak bezpiecznie przyjąć treść o nieznanym rozmiarze?', ['readAllBytes()', 'Zaufać Content-Length', 'Wczytać do pola serwletu', 'readNBytes(limit + 1) i sprawdzić długość'], 'Jeden bajt ponad limit wystarczy, by odpowiedzieć 413.'),
    35: Q('A', 'Czemu nie polegać na samym Content-Length?', ['Klient może go nie wysłać', 'Zawsze jest zły', 'Podaje liczbę liter', 'Serwer Tomcat usuwa ten nagłówek z żądania'], 'Przy wysyłaniu w kawałkach getContentLength() zwraca −1.'),
    36: Q('B', 'Tekst „żółw” ma cztery litery. Ile wyniesie Content-Length w UTF-8?', ['4', '7', '8', '16'], 'Litery ż, ó i ł zajmują po dwa bajty, a w jeden.'),
    37: Q('C', 'Serwlet oczekuje JSON-a, a dostał text/plain. Który kod pasuje?', ['404', '405', '415', '204'], '415 mówi „nie przyjmuję tego typu treści”. 405 dotyczy metody HTTP.'),
    38: Q('C', 'Jaki kod oznacza „treść za duża”?', ['400', '404', '413', '429'], '429 to za dużo żądań, a nie za dużo danych.'),
    39: Q('D', 'Dwie osoby zajmują tę samą nazwę konta. Co dostanie druga?', ['200', '404', '500', '409'], 'Żądanie jest poprawne, ale kłóci się z obecnym stanem. To właśnie 409 Conflict.'),
    40: Q('D', 'Utworzyłeś komentarz przez POST. Która odpowiedź jest najlepsza dla API?', ['200 bez niczego', '404', '302 na stronę główną', '201 i nagłówek Location'], 'Klient od razu wie, że zasób powstał i pod jakim adresem.'),
    41: Q('B', 'Formularz w przeglądarce został zapisany. Czemu odpowiedzieć 303?', ['To jedyny dozwolony kod', 'Odświeżenie strony nie powtórzy zapisu', 'Strona będzie ładniejsza', 'Bo przeglądarka nie pokaże strony z kodem 200'], 'Przeglądarka przejdzie na wynik zwykłym GET. Ten układ to Post/Redirect/Get.'),
    42: Q('D', 'doGet() kasuje komentarz. Czemu to zły pomysł?', ['GET nie działa z bazą', 'GET jest za wolny', 'Tomcat zabrania kasowania', 'Link może otworzyć robot albo podgląd strony'], 'GET ma tylko czytać. Kasowanie przenieś do doPost() lub doDelete().'),
    43: Q('D', 'Gdzie trzymać wynik logowania klienta między żądaniami?', ['W polu serwletu', 'W zmiennej static', 'W response', 'W sesji'], 'Sesja jest osobna dla każdego klienta. Pole byłoby wspólne.'),
    44: Q('C', 'Która lista jest dobra na wspólne komentarze w polu serwletu?', ['ArrayList', 'LinkedList', 'CopyOnWriteArrayList', 'Tablica String[] o stałej długości 10'], 'Wytrzymuje wiele wątków naraz. Przy częstym zapisie użyj raczej bazy.'),
    45: Q('A', '„if (stock > 0) stock--” w doPost(). Co przy dwóch kupujących naraz?', ['Można sprzedać o jedną sztukę za dużo', 'Nic złego', 'Drugi zawsze dostanie 405', 'Java sama ustawi żądania w kolejkę'], 'Oba wątki mogą zobaczyć stock == 1. Sprawdzenie i zmiana muszą być jednym krokiem.'),
    46: Q('C', 'Jak zrobić „sprawdź i zapisz” w jednym kroku w ConcurrentHashMap?', ['containsKey() i put()', 'get() i put()', 'putIfAbsent()', 'size() przed zapisem i size() po zapisie'], 'Zwraca null, gdy wpis powstał, albo starą wartość, gdy klucz był zajęty.'),
    47: Q('B', 'Klient kliknął „Kup” dwa razy. Jak uniknąć dwóch zamówień?', ['Zwolnić serwer', 'Rozpoznać ten sam identyfikator zamówienia', 'Zamienić POST na GET', 'Poprosić klienta, żeby klikał ostrożniej'], 'Identyfikator nadaje formularz. Serwer zapamiętuje wynik i zwraca go ponownie.'),
    48: Q('D', 'Operator płatności wysyła Ci POST. Skąd wiesz, że to naprawdę on?', ['Bo użył POST', 'Bo zna adres', 'Bo wysłał JSON', 'Bo podpis treści się zgadza'], 'Podpis HMAC liczy się z treści i wspólnego sekretu. Sam adres może poznać każdy.'),
    49: Q('B', 'Czemu podpis sprawdzać na surowych bajtach?', ['Bo są ładniejsze', 'Bo ponowne złożenie JSON-a może zmienić odstępy', 'Bo tekst nie ma liter', 'Bo HMAC działa wyłącznie na plikach'], 'Jeden inny znak daje inny podpis. Najpierw bajty, potem parsowanie.'),
    50: Q('D', 'Serwlet liczy rabat, czyta HTTP i zapisuje do bazy w jednej metodzie na 200 linii. Co zmienić?', ['Dodać komentarze', 'Skrócić nazwy', 'Podzielić ją na dwa pliki z tą samą treścią', 'Wydzielić rabat i zapis do osobnych klas'], 'Rabat sprawdzisz wtedy testem bez serwera.'),
    51: Q('D', 'Co powinno zostać w doPost()?', ['Obliczanie podatku', 'Zapytania SQL', 'Wysyłanie poczty', 'Odczyt danych, wywołanie serwisu, odpowiedź'], 'Cienki serwlet łatwo potem zamienić na kontroler Springa.'),
    52: Q('A', 'Wiele serwletów zamienia te same wyjątki na kody. Gdzie to dać?', ['Do wspólnej klasy bazowej lub filtra', 'Skopiować do każdego', 'Do main()', 'Do pliku HTML ze stroną błędu'], 'W klasie bazowej nadpisujesz service() i otaczasz super.service() blokiem try.'),
    53: Q('C', 'doGet() rzuca SQLException. Co zrobić, by kod się skompilował i nie zgubił przyczyny?', ['Dopisać throws SQLException', 'Złapać i pominąć', 'throw new ServletException("raport", e)', 'throw new ServletException("raport") bez wyjątku e'], 'Metoda nadpisana nie może dodać nowych wyjątków sprawdzanych.'),
    54: Q('C', 'Co jest złego w „catch (Exception e) { }” w doPost()?', ['Nic', 'Kod się nie skompiluje', 'Klient dostanie 200, choć zapis się nie udał', 'Serwer wyłączy się po pierwszym błędzie'], 'Pusta obsługa ukrywa awarię. Zapisz ją w dzienniku i zwróć kod błędu.'),
    55: Q('C', 'Kiedy sam webhook potrzebuje doGet()?', ['Zawsze', 'Gdy odbiera JSON', 'Zwykle wcale', 'Gdy ma działać na dwóch różnych portach'], 'Nadawca wysyła POST. Na GET spokojnie odpowie 405 z klasy bazowej.'),
    56: Q('C', 'Kiedy doPost() może po prostu wywołać doGet()?', ['Przy zapisie zamówienia', 'Zawsze', 'Przy wyszukiwaniu, które niczego nie zmienia', 'Gdy chcemy ukryć błędy kompilacji w metodzie'], 'W drugą stronę bywa groźnie: doGet() wołające zapis otwiera go zwykłym linkiem.'),
    57: Q('A', 'Co wypisze:', ['405', '200', 'null', 'POST'], 'Podklasa nadpisała tylko doGet(), więc doPost() zostaje z klasy bazowej.', 'class Base {\n    String doGet() { return "405"; }\n    String doPost() { return "405"; }\n}\n\nclass Prices extends Base {\n    @Override\n    String doGet() { return "200"; }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Base servlet = new Prices();\n        System.out.println(servlet.doPost());\n    }\n}'),
    58: Q('D', 'Co wypisze:', ['start koniec', 'start', 'cennik', 'start cennik koniec'], 'Klasa bazowa ustala kolejność, a podklasa daje środek. Tak działa service().', 'abstract class Base {\n    final String service() {\n        return "start " + doGet() + " koniec";\n    }\n    abstract String doGet();\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Base servlet = new Base() {\n            String doGet() { return "cennik"; }\n        };\n        System.out.println(servlet.service());\n    }\n}'),
    59: Q('D', 'Co wypisze:', ['4 4', '7 7', '7 4', '4 7'], 'length() liczy znaki, a getBytes() daje bajty UTF-8.', 'import java.nio.charset.StandardCharsets;\n\npublic class Main {\n    public static void main(String[] args) {\n        String text = "żółw";\n        System.out.println(text.length() + " " + text.getBytes(StandardCharsets.UTF_8).length);\n    }\n}'),
    60: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Nagłówek ma dopisek z kodowaniem. Porównuj część przed średnikiem.', PR('String type = "application/json; charset=UTF-8";\nSystem.out.println(type.equals("application/json"));')),
    61: Q('D', 'Co wypisze:', ['application/json; charset=UTF-8', 'charset=UTF-8', 'json', 'application/json'], 'split(";") dzieli w miejscu średnika, a pierwsza część to sam typ.', PR('String type = "application/json; charset=UTF-8";\nSystem.out.println(type.split(";")[0]);')),
    62: Q('C', 'Co wypisze:', ['Olek', 'Ala', 'null', 'wyjątek'], 'putIfAbsent() zwraca poprzednią wartość. Tu jej nie było.', PR('Map<String, String> owners = new HashMap<>();\nSystem.out.println(owners.putIfAbsent("konto", "Ala"));')),
    63: Q('D', 'Co wypisze:', ['Olek', 'null', '2', 'Ala'], 'Klucz był już zajęty, więc wartość Ali zostaje bez zmian.', PR('Map<String, String> owners = new HashMap<>();\nowners.putIfAbsent("konto", "Ala");\nowners.putIfAbsent("konto", "Olek");\nSystem.out.println(owners.get("konto"));')),
    64: Q('A', 'Co wypisze:', ['5', '10', '11', '6'], 'readNBytes(6) mogło dać 6 bajtów, ale w danych jest tylko 5.', 'import java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        InputStream body = new ByteArrayInputStream("Lublin".substring(0, 5).getBytes());\n        System.out.println(body.readNBytes(6).length);\n    }\n}'),
    65: Q('A', 'Co wypisze:', ['true', 'false', '4', '5'], 'Odczytano pięć bajtów przy limicie cztery, więc treść jest za długa.', 'import java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        int limit = 4;\n        InputStream body = new ByteArrayInputStream("kalosze".getBytes());\n        System.out.println(body.readNBytes(limit + 1).length > limit);\n    }\n}'),
    66: Q('D', 'Co wypisze:', ['b', 'a', 'a=b', 'b=c'], 'Limit 2 dzieli tylko przy pierwszym znaku =. Reszta zostaje w wartości.', PR('String[] parts = "a=b=c".split("=", 2);\nSystem.out.println(parts[1]);')),
    67: Q('C', 'Kto w Springu robi to, co service() w HttpServlet?', ['application.properties', 'Klasa Main', 'DispatcherServlet', 'Repozytorium zapisujące dane do bazy'], 'Sam jest serwletem i wybiera metodę kontrolera po adresie i metodzie HTTP.'),
    68: Q('A', 'Co w Springu odpowiada doPost() pod /komentarze?', ['@PostMapping("/komentarze")', '@GetMapping("/komentarze")', '@Entity', '@Repository z nazwą tabeli komentarze'], 'Kod 405 dla innych metod Spring też dodaje sam.'),
    69: Q('B', 'Kiedy nadpisać getLastModified()?', ['Przy zapisie danych', 'Gdy znasz datę ostatniej zmiany strony', 'W każdym serwlecie', 'Gdy chcesz zablokować dostęp starym klientom'], 'Klient dostanie wtedy krótkie 304 zamiast całej strony.'),
    70: Q('A', 'Co klient robi po kodzie 304?', ['Używa zapisanej kopii', 'Pokazuje błąd', 'Wysyła POST', 'Czeka, aż serwer przyśle resztę strony'], 'Treści w odpowiedzi nie ma, więc oszczędzasz czas i łącze.'),
    71: Q('B', 'curl -X POST --data "a=1" http://localhost:8080/x. Jaki Content-Type wyśle curl?', ['application/json', 'application/x-www-form-urlencoded', 'text/html', 'Żaden, trzeba go zawsze dopisać samemu'], 'To domyślny typ dla --data. Dla JSON-a dodaj -H "Content-Type: application/json".'),
    72: Q('A', 'Wpisujesz adres w przeglądarce. Jaką metodę wyśle?', ['GET', 'POST', 'HEAD', 'Tę, którą obsługuje serwlet pod adresem'], 'Do POST potrzebny jest formularz, skrypt, curl albo Postman.'),
    73: Q('B', 'Serwlet tylko z doPost() otwierasz w przeglądarce i widzisz 405. Co to znaczy?', ['Zły adres', 'Adres jest dobry, metoda nie ta', 'Serwer nie działa', 'Brakuje uprawnień do pliku na dysku'], 'Zły adres dałby 404. Wyślij POST, np. przez curl.'),
    74: Q('D', 'POST do adresu bez serwletu. Jaki kod?', ['405', '400', '500', '404'], 'Kontener nie znalazł serwletu, więc nie ma kto odmówić metody.'),
    75: Q('C', 'Czemu treść formularza nie trafia do dziennika dostępu tak jak parametry GET?', ['Jest zaszyfrowana', 'Tomcat ją kasuje', 'Dziennik zapisuje adres, a nie treść', 'Formularz nigdy nie wysyła danych na serwer'], 'Bez HTTPS treść nadal da się podsłuchać po drodze.'),
    76: Q('D', 'Czy serwer może ufać polu cena z formularza?', ['Tak, bo pole jest ukryte', 'Tak, jeśli to POST', 'Tak, przeglądarka go pilnuje', 'Nie, cenę bierze z własnej bazy'], 'Każdy może wysłać dowolny POST, bez Twojej strony.'),
    77: Q('C', 'Przeglądarka sprawdza pole „required”. Czy serwer ma to pominąć?', ['Tak, wystarczy raz', 'Tak, dla szybkości', 'Nie, żądanie można wysłać bez strony', 'Nie, bo przeglądarki nie znają słowa required'], 'Sprawdzanie w przeglądarce to wygoda, a na serwerze ochrona.'),
    78: Q('D', 'Wpisana zła wartość. Co jest najmilsze dla użytkownika formularza?', ['Pusta strona 500', 'Wyczyszczony formularz', 'Przekierowanie na stronę główną', 'Ten sam formularz z jego tekstem i podpowiedzią'], 'Wpisany tekst zabezpiecz przed wstawieniem HTML.'),
    79: Q('A', 'Na stronie pokazujesz komentarz. Co zrobić z „<script>”?', ['Zamienić < na &lt;', 'Nic, to zwykły tekst', 'Zapisać w polu static', 'Wysłać go innym kodem odpowiedzi niż resztę'], 'Inaczej cudzy kod uruchomi się u wszystkich czytających.'),
    80: Q('C', 'Test sprawdza tylko kod 201. Czego może nie wykryć?', ['Złego kodu', 'Braku odpowiedzi', 'Tego, że nic nie zapisano', 'Literówki w adresie samego serwletu'], 'Po POST wyślij GET i sprawdź, czy dane naprawdę tam są.'),
    81: Q('B', 'Które żądanie warto dodać do testów doPost()?', ['Tylko poprawne', 'Puste, za duże, złe i poprawne', 'Tylko GET', 'Sto takich samych poprawnych jedno po drugim'], 'Błędy siedzą zwykle na brzegach: 0, 1, limit i limit plus jeden.'),
    82: Q('C', 'Serwlet ma metodę doPatch(request, response). Co zrobi Tomcat 10.1 z PATCH?', ['Wywoła ją', 'Zamieni ją na doPut()', 'Nie wywoła jej', 'Wywoła ją, ale dopiero po dodaniu importu'], 'HttpServlet w wersji 6.0 nie zna PATCH. Trzeba go rozpoznać w service().'),
    83: Q('D', 'Czy można wywołać servlet.doGet() z testu bez serwera?', ['Tak, wystarczy null', 'Nie, metoda jest prywatna', 'Tak, ale tylko raz', 'Tak, z atrapami żądania i odpowiedzi'], 'Szybsze, lecz nie sprawdzi adresu, kodowania i nagłówków.'),
    84: Q('A', 'Kiedy konstruktor serwletu może mieć parametr?', ['Gdy sam tworzysz obiekt', 'Nigdy', 'Zawsze', 'Gdy serwlet jest podany w pliku web.xml'], 'W osadzonym Tomcacie podajesz gotowy obiekt, więc wstawisz serwis przez konstruktor.'),
    85: Q('C', 'Które pole serwletu jest w porządku?', ['private String login', 'private int suma', 'private final PriceService service', 'private HttpServletRequest ostatnieZadanie'], 'Pozostałe trzymają dane jednego żądania, a widzą je wszystkie wątki.'),
    86: Q('A', 'Czemu nie zapisywać request w polu?', ['Kontener użyje go dla kogoś innego', 'Jest za duży', 'Jest tylko do odczytu', 'Bo po zapisaniu request zmienia się w response'], 'Po zakończeniu metody zawartość obiektu może należeć do innego klienta.'),
    87: Q('A', 'doPost() wysyła 5-sekundowy raport pocztą. Jak nie trzymać klienta?', ['Przyjąć zlecenie i odpowiedzieć 202', 'Zwiększyć limit czasu', 'Wysłać kod 500', 'Podzielić raport na pięć osobnych serwletów'], '202 znaczy „przyjęte, pracuję”. Wysyłką zajmie się osobna pula lub kolejka.'),
    88: Q('B', 'Co znaczy kod 204 po DELETE lub POST?', ['Błąd serwera', 'Udało się, nie ma treści', 'Przekierowanie', 'Zasób znajduje się w innym miejscu na dysku'], 'Klient nie powinien wtedy czekać na JSON ani go czytać.'),
    89: Q('B', 'Klient dostał 503. Co to mówi?', ['Zły adres', 'Serwer chwilowo nie da rady', 'Brak logowania', 'Dane formularza były niepoprawne'], 'Można spróbować później. Nagłówek Retry-After podpowie, za ile.'),
    90: Q('C', 'Czym różni się 401 od 403?', ['Niczym', '403 dotyczy metody', '401: nie wiem, kim jesteś; 403: wiem, ale nie wolno', '401 zwraca przeglądarka, a 403 zawsze serwer'], 'Przy 401 pomaga zalogowanie, przy 403 już nie.'),
    91: Q('D', 'Wspólna kontrola logowania ma objąć 40 serwletów. Co wybrać?', ['Kopię w każdym doGet()', 'Pole static', 'Osobny port', 'Filtr'], 'Filtr działa przed serwletem i trudniej o nim zapomnieć niż o kopii w kodzie.'),
    92: Q('D', 'Metoda doPost() ma 12 zagnieżdżonych if. Co poprawi czytelność?', ['Więcej wcięć', 'Jeden długi warunek', 'Krótsze nazwy zmiennych', 'Wczesne return po każdym błędzie'], 'Najpierw odrzucasz złe przypadki, a na końcu zostaje prosty zapis.'),
    93: Q('B', 'Po deployu GET działa, a POST daje 403, zanim dotrze do serwletu. Gdzie szukać?', ['W doPost()', 'W filtrze lub pośredniku', 'W init()', 'W wersji JDK, którą skompilowano serwlet'], 'Np. ochrona CSRF lub zapora odrzuca POST wcześniej.'),
    94: Q('D', 'Serwlet zwraca JSON. Czego nie zapomnieć?', ['Znaczników HTML', 'Kodu 201 przy GET', 'Pola static', 'setContentType("application/json;charset=UTF-8")'], 'Bez typu klient może potraktować odpowiedź jak zwykły tekst.'),
    95: Q('C', 'Jak złożyć JSON z danymi klienta?', ['Sklejać teksty', 'Zamienić spacje', 'Użyć biblioteki, np. Jackson', 'Wypisać toString() mapy, bo ma klamry'], 'Cudzysłów w nazwisku zepsuje sklejany tekst.'),
    96: Q('D', 'GET /komentarze zwraca 100 tysięcy wpisów. Co poprawić?', ['Zamienić GET na POST', 'Skrócić nazwy klas', 'Usunąć stare wpisy z bazy', 'Podzielić wynik na strony'], 'Np. ?strona=2&rozmiar=50, z górnym limitem rozmiaru.'),
    97: Q('A', 'Rekrutacja: „jak HttpServlet wybiera metodę?”', ['service() sprawdza metodę HTTP i woła doXxx()', 'Według nazwy klasy', 'Według kolejności w kodzie', 'Pyta przeglądarkę, którą metodę ma uruchomić'], 'Dodaj, że nienadpisana metoda odpowiada 405.'),
    98: Q('D', 'Rekrutacja: „dlaczego sendError() wymaga return?”', ['Bo rzuca wyjątek', 'Bo tak każe kompilator', 'Bo inaczej kod będzie 200', 'Bo nie przerywa metody'], 'Podaj przykład: klient widzi 400, a zamówienie i tak się zapisuje.'),
    99: Q('C', 'Rekrutacja: „ile razy można przeczytać treść żądania?”', ['Dowolnie', 'Dwa', 'Raz', 'Tyle, ile jest wątków w puli serwera'], 'Gdy potrzebują jej filtr i serwlet, zachowaj bajty i użyj HttpServletRequestWrapper.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['doGet() czyta, doPost() sprawdza, zapisuje i odpowiada', 'Każdy serwlet nadpisuje service()', 'Pole serwletu pamięta klienta', 'Po sendError() dalszy kod sam się zatrzyma'], 'Resztę, czyli 405, HEAD i OPTIONS, dostajesz z klasy bazowej.'),
  },
  grafiki: [
    { plik: 'q-super', pytania: [11, 2], svg: ['przeplyw', { title: 'Co robi super.doGet()?',
      alt: 'doGet pisze ok do bufora, super.doGet czyści bufor i ustawia 405, klient widzi stronę błędu.',
      steps: [{ code: 'print("ok")', lines: ['tekst czeka', 'w buforze'], tone: 'net' }, { code: 'super.doGet()', lines: ['„nie obsługuję', 'tej metody”'], tone: 'no' }, { code: 'bufor', lines: ['„ok”', 'skasowane'], tone: 'vio' }, { code: 'klient', lines: ['405', 'i strona błędu'], tone: 'no' }], note: 'Szablon z IDE często dopisuje super. Usuń go z doXxx().' }] },
    { plik: 'q-tresc-raz', pytania: [17, 19, 99], svg: ['warstwy', { title: 'Treść żądania czyta się raz',
      alt: 'Pierwszy readAllBytes daje buty. Drugi daje pustkę. getParameter po odczycie daje null. Zmienna z bajtami działa dowolnie wiele razy.',
      rows: [{ name: '1. readAllBytes()', desc: 'zabiera wszystko do końca', tag: '"x=5"', tone: 'ok' }, { name: '2. readAllBytes()', desc: 'strumień stoi już na końcu', tag: '""', tone: 'no' }, { name: 'getParameter("x")', desc: 'formularza nie ma z czego odczytać', tag: 'null', tone: 'no' }, { name: 'zmienna byte[]', desc: 'z niej skorzystasz wiele razy', tag: 'zawsze dane', tone: 'net' }], note: 'Dla formularza użyj od razu getParameter().' }] },
    { plik: 'q-return', pytania: [22, 33, 98], svg: ['przeplyw', { title: 'Zamówienie z ilością −5',
      alt: 'Ilość -5, sendError 400, brak return, zapis do bazy, klient widzi 400, a w bazie jest -5.',
      steps: [{ code: 'ilosc = -5', lines: ['błędne', 'dane'], tone: 'net' }, { code: 'sendError(400)', lines: ['odpowiedź', 'gotowa'], tone: 'vio' }, { code: 'brak return', lines: ['metoda', 'biegnie dalej'], tone: 'no' }, { code: 'save(-5)', lines: ['klient ma 400,', 'baza ma -5'], tone: 'no' }], note: 'Po sendError() zawsze wpisz return.' }] },
    { plik: 'q-ostatnia-sztuka', pytania: [45, 46], svg: ['osCzasu', { title: 'Ostatnia para i dwoje kupujących',
      alt: 'Ala sprawdza stock 1, Olek sprawdza stock 1, Ala kupuje i zostaje 0, Olek kupuje i zostaje -1.',
      actors: ['Ala', 'Olek'], steps: [{ who: 0, text: 'widzi 1', tone: 'net' }, { who: 1, text: 'widzi 1', tone: 'net' }, { who: 0, text: 'kupuje: 0', tone: 'ok' }, { who: 1, text: 'kupuje: -1', tone: 'no' }],
      note: 'Sprawdzenie i zmiana muszą być jednym krokiem, np. compareAndSet().' }] },
    { plik: 'q-prg', pytania: [41, 40], svg: ['przeplyw', { title: 'Zapis i przekierowanie',
      alt: 'POST zapisuje zamówienie, serwer odpowiada 303 z adresem, przeglądarka robi GET, odświeżenie powtarza tylko GET.',
      steps: [{ code: 'POST /kup', lines: ['serwer', 'zapisuje raz'], tone: 'net' }, { code: '303', lines: ['Location:', '/zamowienia/7'], tone: 'vio' }, { code: 'GET', lines: ['przeglądarka', 'pobiera wynik'], tone: 'ok' }, { code: 'F5', lines: ['powtarza GET,', 'a nie POST'], tone: 'ok' }], note: 'Ten układ nazywa się Post/Redirect/Get.' }] },
  ],
};
