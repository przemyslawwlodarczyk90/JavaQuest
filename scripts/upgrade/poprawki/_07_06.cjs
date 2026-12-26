// 07/06 HttpServletResponse: kody, naglowki, przekierowania, pliki, strumienie
const { imp, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, LI, AL, MAP, LHM } = require('./_07_wspolne.cjs');
const SC = 'nio.charset.StandardCharsets';
const UTF = 'response.setContentType("text/plain;charset=UTF-8");\n';
const get = (n, b, r) => KL(n, metoda('doGet', b, r));
const post = (n, b, r) => KL(n, metoda('doPost', b, r));
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Klikasz „Pobierz fakturę” i zapisuje się plik `faktura.pdf`. Klikasz „Zapłać” i trafiasz na inną stronę. Przeglądarka robi to, co kazał jej serwer. Poznasz polecenia, które wysyłasz przez `HttpServletResponse`: kod, nagłówki i treść.' },
    { naglowek: 'Czym jest HttpServletResponse', nowyNaglowek: 'Trzy części odpowiedzi', tekst: 'Kod mówi, jak poszło: 200, 404 albo 500. Nagłówki opisują treść i dają polecenia, np. „idź pod inny adres”. Treść to strona, JSON lub plik. Wszystkie trzy ustawiasz na obiekcie `response`, a kontener wysyła je klientowi.' },
    { naglowek: 'HttpServletResponse jako formularz wysyłkowy do wypełnienia', nowyNaglowek: 'List w kopercie', tekst: 'Na kopercie piszesz adres i „priorytet”: to kod i nagłówki. W środku jest list, czyli treść. Dopóki list leży na biurku, możesz poprawić wszystko. Gdy wrzucisz go do skrzynki, koperty już nie zmienisz. Tą skrzynką jest zatwierdzenie odpowiedzi.' },
    { naglowek: 'setHeader() vs addHeader() — nadpisywanie vs dodawanie', nowyNaglowek: 'Do kiedy można zmieniać zdanie?', tekst: 'Tekst z `print()` trafia najpierw do bufora. Domyślnie ma on 8192 bajty:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Od print() do klienta',
      alt: 'print wpisuje do bufora, można jeszcze zmienić kod i nagłówki, gdy bufor się przepełni lub wywołasz flushBuffer, odpowiedź jest zatwierdzona i zmiany kodu są ignorowane.',
      steps: [{ code: 'print()', lines: ['tekst czeka', 'w buforze'], tone: 'net' }, { code: 'setStatus()', lines: ['jeszcze', 'działa'], tone: 'ok' }, { code: 'pełny bufor', lines: ['albo', 'flushBuffer()'], tone: 'vio' }, { code: 'wysłane', lines: ['isCommitted()', '== true'], tone: 'host' }, { code: 'setStatus()', lines: ['po cichu', 'bez skutku'], tone: 'no' }], note: 'Najpierw kod i nagłówki, na końcu treść.' }] } },
    { naglowek: 'setStatus + setHeader razem', nowyNaglowek: 'Praktyka: plik do pobrania', tekst: 'Nagłówek `Content-Disposition` każe przeglądarce zapisać plik:', kod: `@Override
protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
    byte[] csv = "produkt;cena\\nkalosze;200\\n".getBytes(StandardCharsets.UTF_8);

    response.setContentType("text/csv;charset=UTF-8");
    response.setHeader("Content-Disposition", "attachment; filename=\\"cennik.csv\\"");
    response.setHeader("Cache-Control", "no-store");       // nie zapisuj kopii
    response.setContentLength(csv.length);                  // bajty, nie znaki
    response.getOutputStream().write(csv);
}` },
    { naglowek: 'Przekierowania: sendRedirect()', nowyNaglowek: 'Praktyka: przekierowania', tekst: '`sendRedirect()` wysyła 302 i nowy adres. Po drugi idzie już przeglądarka:', kod: `// w aplikacji /sklep
response.sendRedirect(request.getContextPath() + "/koszyk");   // /sklep/koszyk
return;                                                         // metoda sama się nie kończy

// po zapisaniu formularza: 303, następne żądanie będzie GET
response.setStatus(HttpServletResponse.SC_SEE_OTHER);
response.setHeader("Location", request.getContextPath() + "/zamowienia/7");

// stary adres na zawsze: 301
response.setStatus(HttpServletResponse.SC_MOVED_PERMANENTLY);
response.setHeader("Location", request.getContextPath() + "/buty");` },
    { naglowek: 'Jak poprawnie zbudować odpowiedź serwletu', nowyNaglowek: 'Który kod przekierowania?', tekst: 'Liczą się dwie rzeczy: czy to na zawsze i czy powtórzyć POST:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Klient wysłał POST. Co zrobi dalej?',
      alt: '303: zawsze GET pod nowym adresem. 302: w praktyce GET. 307: powtarza POST z treścią. 308: powtarza POST i pamięta na zawsze. 301: na zawsze, POST zwykle zmienia się w GET.',
      rows: [{ name: '303 See Other', desc: 'GET pod nowym adresem', tag: 'po formularzu', tone: 'ok' }, { name: '302 Found', desc: 'w praktyce też GET', tag: 'sendRedirect', tone: 'net' }, { name: '307 Temporary', desc: 'ten sam POST z tą samą treścią', tag: 'na chwilę', tone: 'vio' }, { name: '308 Permanent', desc: 'ten sam POST, zapamiętane', tag: 'na zawsze', tone: 'vio' }, { name: '301 Moved', desc: 'POST zwykle zmienia się w GET', tag: 'na zawsze', tone: 'host' }], note: 'Dla stron oglądanych przez GET wystarczą 301 i 302.' }] } },
    { naglowek: 'Kody statusu — setStatus() vs sendError()', nowyNaglowek: 'setStatus() czy sendError()?', tekst: '- `setStatus(404)`: sam kod. Treść piszesz sam, np. JSON z opisem.\n- `sendError(404)`: kod i strona błędu kontenera albo Twoja, podana w ustawieniach. To, co było w buforze, znika.\n- Po obu metoda biegnie dalej, więc dopisz `return`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Faktury i raporty: `Content-Disposition`.\n- Płatności: przekierowanie do banku i z powrotem.\n- Czat i postęp zadania: strumień `text/event-stream`.\n- Spring: `ResponseEntity` ustawia te same trzy rzeczy, a `"redirect:/koszyk"` woła `sendRedirect()`.' },
    { naglowek: 'Pułapka: getWriter() i getOutputStream() razem', nowyNaglowek: 'Pułapki', tekst: '- `getWriter()` i `getOutputStream()` w jednej odpowiedzi: `IllegalStateException`.\n- Kodowanie ustawione po `getWriter()` nie działa.\n- Kod i nagłówki po zatwierdzeniu są ignorowane bez ostrzeżenia.\n- `sendRedirect("/koszyk")` gubi adres aplikacji `/sklep`.\n- Przekierowanie pod adres podany przez klienta może prowadzić do oszusta.\n- `Content-Length` w znakach zamiast bajtów utnie polski tekst.' },
    { naglowek: 'Wywołanie getWriter() i getOutputStream() na tej samej odpowiedzi', nowyNaglowek: 'Źle: najpierw piszę, potem myślę', tekst: 'Baza odmawia w połowie strony, a klient widzi 200 i urwaną tabelę:', kod: `response.getWriter().println("<table>");
response.flushBuffer();                                  // koperta już w skrzynce
for (Order order : loadOrders()) {                       // tu leci wyjątek
    response.getWriter().println(row(order));
}
response.setStatus(500);                                 // za późno, klient ma 200

response.sendRedirect(request.getParameter("powrot"));   // ?powrot=https://zlodziej.example

response.getOutputStream().write(logo);                  // IllegalStateException po getWriter()` },
    { naglowek: 'Naprawa: zdecyduj się na jeden strumień z góry', nowyNaglowek: 'Dobrze: dane, kod, nagłówki, treść', tekst: 'To, co może się nie udać, robisz przed pierwszym `print()`:', kod: `List<Order> orders;
try {
    orders = loadOrders();                               // najpierw dane
} catch (DatabaseException e) {
    response.setHeader("Retry-After", "30");
    response.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
    return;
}
response.setContentType("text/html;charset=UTF-8");      // potem nagłówki
PrintWriter out = response.getWriter();                  // jeden strumień
for (Order order : orders) out.println(row(order));      // na końcu treść

String back = request.getParameter("powrot");
boolean local = back != null && back.startsWith("/") && !back.startsWith("//") && !back.contains("\\\\");
response.sendRedirect(request.getContextPath() + (local ? back : "/"));` },
    { naglowek: 'Katalog metod: HttpServletResponse', nowyNaglowek: 'Ściąga', tekst: 'Najczęstsze metody:', kod: `// kod
setStatus(201)                    // sam kod
sendError(404)                    // kod i strona błędu
sendRedirect("/sklep/koszyk")     // 302 i Location

// nagłówki
setHeader("X-Wersja", "2")        // zastępuje poprzednie
addHeader("Link", "...")          // dokłada kolejny
setIntHeader("Retry-After", 30)
setDateHeader("Last-Modified", millis)
setContentType("application/json;charset=UTF-8")
setContentLengthLong(bytes)

// treść: jedna z dwóch
getWriter()                       // tekst
getOutputStream()                 // bajty

// bufor
isCommitted()                     // czy nagłówki już poszły
flushBuffer()                     // wyślij teraz
resetBuffer()                     // skasuj treść, zostaw kod i nagłówki
reset()                           // skasuj wszystko` },
    { naglowek: 'Kiedy setStatus, a kiedy sendError', nowyNaglowek: 'Co wybrać?', tekst: '- API: `setStatus()` i JSON z opisem błędu.\n- Strona dla ludzi: `sendError()` i własna strona błędu w ustawieniach.\n- Tekst, HTML, JSON: `getWriter()`.\n- PDF, zdjęcie, ZIP: `getOutputStream()`.\n- Dane konta: `Cache-Control: no-store`. Logo: `max-age=86400`.' },
    { naglowek: 'Podsumowanie', tekst: 'Odpowiedź to kod, nagłówki i treść. Najpierw przygotuj dane, potem ustaw kod i nagłówki, a na końcu pisz. Po zatwierdzeniu nic już nie zmienisz. Wybierz jeden strumień. Przekierowuj tylko na sprawdzone adresy i pamiętaj o `getContextPath()`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Odpowiedz tak, jak robi to API po utworzeniu produktu: kod 201, Location z adresem i JSON w UTF-8. Wypisz wszystkie trzy części.', hint: 'Kolejność: setStatus(), setHeader(), setContentType(), a na końcu getWriter().', solution: imp(...S_IMP) + SERWER + post('CreateServlet', `response.setStatus(HttpServletResponse.SC_CREATED);
response.setHeader("Location", request.getContextPath() + "/buty/7");
response.setContentType("application/json;charset=UTF-8");
response.getWriter().print("{\\"id\\":7,\\"name\\":\\"żółte kalosze\\"}");`) + main(`try (Server server = new Server().add("/buty", new CreateServlet()).start()) {
    HttpResponse<String> response = server.send("POST", "/buty");
    System.out.println(response.statusCode()); // 201
    System.out.println(response.headers().firstValue("Location").orElseThrow()); // /buty/7
    System.out.println(response.headers().firstValue("Content-Type").orElseThrow()); // application/json;charset=UTF-8
    System.out.println(response.body());
}`) },
    2: { prompt: 'Pokaż różnicę między setHeader() i addHeader() na trzech serwletach: dwa razy set, dwa razy add, oraz add, add, set.', hint: 'Po stronie klienta użyj headers().allValues("X-Tag").', solution: imp(...S_IMP) + SERWER + get('SetServlet', `response.setHeader("X-Tag", "a");
response.setHeader("X-Tag", "b");`, '') + get('AddServlet', `response.addHeader("X-Tag", "a");
response.addHeader("X-Tag", "b");`, '') + get('MixServlet', `response.addHeader("X-Tag", "a");
response.addHeader("X-Tag", "b");
response.setHeader("x-tag", "c"); // wielkość liter nazwy nie ma znaczenia`, '') + main(`try (Server server = new Server().add("/set", new SetServlet()).add("/add", new AddServlet()).add("/mix", new MixServlet()).start()) {
    for (String path : new String[]{"/set", "/add", "/mix"}) {
        System.out.println(path + ": " + server.send("GET", path).headers().allValues("X-Tag"));
    }
}
// /set: [b], /add: [a, b], /mix: [c]`) },
    3: { prompt: 'Sprawdź, od kiedy zmiany kodu nie działają: przed treścią, po krótkim print() i po flushBuffer(). Wypisz też isCommitted().', hint: 'Parametr ?etap= wybierze chwilę, w której wołasz setStatus(202).', solution: imp(...S_IMP) + SERWER + get('CommitServlet', `String stage = request.getParameter("etap");
if (stage.equals("przed")) response.setStatus(202);
response.getWriter().print("tekst");
if (stage.equals("po")) response.setStatus(202); // tekst czeka jeszcze w buforze
response.flushBuffer();
if (stage.equals("flush")) response.setStatus(202); // bez wyjątku i bez skutku
System.out.println("  zatwierdzona: " + response.isCommitted());`) + main(`try (Server server = new Server().add("/x", new CommitServlet()).start()) {
    for (String stage : new String[]{"przed", "po", "flush"}) {
        System.out.println(stage + ": " + server.send("GET", "/x?etap=" + stage).statusCode());
    }
}
// przed: 202, po: 202, flush: 200`) },
    4: { prompt: 'Zwróć błąd na dwa sposoby: setStatus(404) z własnym JSON-em i sendError(404). Porównaj typ i treść. Który pasuje do API?', hint: 'sendError() kasuje bufor i ustawia HTML.', solution: imp(...S_IMP) + SERWER + get('JsonErrorServlet', `response.setStatus(HttpServletResponse.SC_NOT_FOUND);
response.setContentType("application/json;charset=UTF-8");
response.getWriter().print("{\\"error\\":\\"nie ma buta 99\\"}");`) + get('PageErrorServlet', `response.setContentType("application/json;charset=UTF-8");
response.getWriter().print("{\\"error\\":\\"nie ma buta 99\\"}");
response.sendError(HttpServletResponse.SC_NOT_FOUND);`) + main(`try (Server server = new Server().add("/api", new JsonErrorServlet()).add("/strona", new PageErrorServlet()).start()) {
    for (String path : new String[]{"/api", "/strona"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(path + ": " + response.statusCode() + ", " + response.headers().firstValue("Content-Type").orElseThrow()
                + ", mój JSON: " + response.body().startsWith("{"));
    }
}
// oba 404; /api: application/json i true; /strona: text/html i false. Program klienta woli pierwszy.`) },
    5: { prompt: 'W aplikacji /sklep sprawdź, dokąd zaprowadzą sendRedirect("koszyk"), sendRedirect("/koszyk") i wersja z getContextPath(), wywołane ze strony /sklep/dzial/buty.', hint: 'Klient składa adres jak URI.resolve(). Serwlet /koszyk istnieje tylko w aplikacji /sklep.', solution: imp(...S_IMP) + SERWER + get('GoServlet', `switch (request.getParameter("jak")) {
    case "wzgledny" -> response.sendRedirect("koszyk");
    case "ukosnik" -> response.sendRedirect("/koszyk");
    default -> response.sendRedirect(request.getContextPath() + "/koszyk");
}`) + get('CartServlet', 'response.getWriter().print("koszyk");') + main(`try (Server server = new Server()) {
    Context shop = server.tomcat.addContext("/sklep", null);
    Tomcat.addServlet(shop, "go", new GoServlet());
    shop.addServletMappingDecoded("/dzial/buty", "go");
    Tomcat.addServlet(shop, "cart", new CartServlet());
    shop.addServletMappingDecoded("/koszyk", "cart");
    server.start();
    for (String kind : new String[]{"wzgledny", "ukosnik", "kontekst"}) {
        String page = "/sklep/dzial/buty?jak=" + kind;
        String location = server.send("GET", page).headers().firstValue("Location").orElseThrow();
        String target = URI.create(page).resolve(location).toString();
        System.out.println(kind + ": Location " + location + ", czyli " + target + " -> " + server.send("GET", target).statusCode());
    }
}
// /sklep/dzial/koszyk 404; /koszyk 404; /sklep/koszyk 200`) },
    6: { prompt: 'Wyślij POST na adres, który odpowiada kolejno 301, 302, 303, 307 i 308. Sprawdź, jaką metodą klient przyszedł pod nowy adres i czy przyniósł treść.', hint: 'HttpClient z followRedirects(NORMAL). Serwlet docelowy wypisze request.getMethod() i rozmiar treści.', solution: imp(...S_IMP) + SERWER + KL('RedirectServlet', metoda('service', `response.setStatus(Integer.parseInt(request.getParameter("kod")));
response.setHeader("Location", "/cel");`, '')) + KL('TargetServlet', metoda('service', 'response.getWriter().print(request.getMethod() + ", bajtow " + request.getInputStream().readAllBytes().length);')) + main(`try (Server server = new Server().add("/start", new RedirectServlet()).add("/cel", new TargetServlet()).start()) {
    HttpClient client = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build();
    for (int code : new int[]{301, 302, 303, 307, 308}) {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/start?kod=" + code))
                .POST(HttpRequest.BodyPublishers.ofString("dane")).build();
        System.out.println(code + ": " + client.send(request, HttpResponse.BodyHandlers.ofString()).body());
    }
}
// 301, 302, 303: GET, 0 bajtów; 307 i 308: POST, 4 bajty`) },
    7: { prompt: 'Po logowaniu wracasz na stronę z parametru ?powrot=. Przepuść tylko adresy z własnej aplikacji. Sprawdź https://zly.example, //zly.example, /\\zly.example i /koszyk?x=1.', hint: 'Adres ma zaczynać się od jednego ukośnika i nie może mieć ukośnika wstecznego ani znaków sterujących.', solution: imp(...S_IMP, 'net.URLEncoder', SC) + SERWER + `static String safeTarget(String target) {
    if (target == null || !target.startsWith("/") || target.startsWith("//")) return "/";
    if (target.contains("\\\\") || target.chars().anyMatch(Character::isISOControl)) return "/"; // przeglądarki czytają \\ jak /
    return target;
}

` + post('LoginServlet', 'response.sendRedirect(safeTarget(request.getParameter("powrot")));') + main(`try (Server server = new Server().add("/login", new LoginServlet()).start()) {
    for (String target : new String[]{"/koszyk?x=1", "https://zly.example", "//zly.example", "/\\\\zly.example", "javascript:alert(1)"}) {
        String query = "/login?powrot=" + URLEncoder.encode(target, StandardCharsets.UTF_8);
        System.out.println(target + " -> " + server.send("POST", query).headers().firstValue("Location").orElseThrow());
    }
}
// Tylko /koszyk?x=1 przechodzi. Reszta wraca na /.`) },
    8: { prompt: 'Napisz follow(adres), które idzie za przekierowaniami, wypisuje drogę i przerywa po 5 krokach lub gdy wróci pod ten sam adres.', hint: 'Zapamiętuj odwiedzone adresy w LinkedHashSet. add() zwraca false przy powtórce.', solution: imp(...S_IMP, 'util.LinkedHashSet', 'util.Set', MAP) + SERWER + get('MapServlet', `Map<String, String> jumps = Map.of("/stary", "/nowy", "/nowy", "/najnowszy", "/a", "/b", "/b", "/a");
String target = jumps.get(request.getServletPath());
if (target == null) response.getWriter().print("koniec");
else response.sendRedirect(target);`) + `static String follow(Server server, String path) throws IOException, InterruptedException {
    Set<String> visited = new LinkedHashSet<>();
    while (visited.add(path)) {
        HttpResponse<String> response = server.send("GET", path);
        if (response.statusCode() / 100 != 3) return String.join(" -> ", visited) + ": " + response.statusCode();
        if (visited.size() == 5) return "za dużo przekierowań";
        path = URI.create(path).resolve(response.headers().firstValue("Location").orElseThrow()).toString();
    }
    return String.join(" -> ", visited) + " -> pętla";
}

` + main(`try (Server server = new Server().add("/", new MapServlet()).start()) {
    System.out.println(follow(server, "/stary")); // /stary -> /nowy -> /najnowszy: 200
    System.out.println(follow(server, "/a")); // /a -> /b -> pętla
}
// Najkrótsza droga jest najszybsza: popraw link /stary, by od razu prowadził do /najnowszy.`) },
    9: { prompt: 'Wyślij plik CSV do pobrania z nazwą „raport żółty.csv”. Dodaj nazwę zapasową bez polskich liter i podaj rozmiar w bajtach.', hint: 'Content-Disposition: attachment; filename="raport.csv"; filename*=UTF-8\'\'zakodowana. Spację zapisz jako %20.', solution: imp(...S_IMP, 'net.URLEncoder', SC) + SERWER + `static String attachment(String simple, String full) {
    String encoded = URLEncoder.encode(full, StandardCharsets.UTF_8).replace("+", "%20"); // tu plus nie jest spacją
    return "attachment; filename=\\"" + simple + "\\"; filename*=UTF-8''" + encoded;
}

` + get('ReportServlet', `byte[] csv = "produkt;cena\\nżółte kalosze;200\\n".getBytes(StandardCharsets.UTF_8);
response.setContentType("text/csv;charset=UTF-8");
response.setHeader("Content-Disposition", attachment("raport.csv", "raport żółty.csv"));
response.setContentLength(csv.length);
response.getOutputStream().write(csv);`) + main(`try (Server server = new Server().add("/raport", new ReportServlet()).start()) {
    HttpResponse<String> response = server.send("GET", "/raport");
    System.out.println(response.headers().firstValue("Content-Disposition").orElseThrow());
    System.out.println("bajtów: " + response.headers().firstValueAsLong("Content-Length").orElseThrow()
            + ", znaków: " + response.body().length()); // 34 i 31
    System.out.print(response.body());
}`) },
    10: { prompt: 'Napisz cell(tekst) dla CSV: średnik, cudzysłów i nowa linia wymagają cudzysłowów, a tekst zaczynający się od =, +, - lub @ rozbrój apostrofem.', hint: 'Cudzysłów wewnątrz podwajasz. Arkusz potraktuje „=…” jak formułę.', solution: imp(LI, 'util.stream.Collectors') + `static String cell(String text) {
    String safe = text;
    if (!safe.isEmpty() && "=+-@".indexOf(safe.charAt(0)) >= 0) safe = "'" + safe; // arkusz nie uruchomi formuły
    boolean quotes = safe.contains(";") || safe.contains("\\"") || safe.contains("\\n");
    return quotes ? "\\"" + safe.replace("\\"", "\\"\\"") + "\\"" : safe;
}

static String row(List<String> cells) {
    return cells.stream().map(text -> cell(text)).collect(Collectors.joining(";"));
}

` + main(`System.out.println(row(List.of("kalosze", "200"))); // kalosze;200
System.out.println(row(List.of("buty; zielone", "rozmiar \\"42\\""))); // "buty; zielone";"rozmiar ""42"""
System.out.println(row(List.of("=2+3", "@SUM(A1)", ""))); // '=2+3;'@SUM(A1);
// Zasada z apostrofem dotyczy tekstów od klientów. Kolumn z liczbami ujemnymi tak nie zmieniaj.`, '') },
    11: { prompt: 'Wyślij obrazek GIF 1×1 przez getOutputStream(). Potem zepsuj go, wysyłając przez getWriter(). Porównaj bajty.', hint: 'Klient: BodyHandlers.ofByteArray(). Writer zamienia znaki na bajty według kodowania.', solution: imp(...S_IMP, 'util.Arrays', 'util.Base64', SC) + SERWER + `static final byte[] GIF = Base64.getDecoder().decode("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7");

` + get('GoodServlet', `response.setContentType("image/gif");
response.setContentLength(GIF.length);
response.getOutputStream().write(GIF);`) + get('BadServlet', `response.setContentType("image/gif");
response.setCharacterEncoding("UTF-8");
response.getWriter().print(new String(GIF, StandardCharsets.UTF_8)); // obraz to nie tekst`) + main(`try (Server server = new Server().add("/dobry", new GoodServlet()).add("/zly", new BadServlet()).start()) {
    HttpClient client = HttpClient.newHttpClient();
    for (String path : new String[]{"/dobry", "/zly"}) {
        URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + path);
        byte[] image = client.send(HttpRequest.newBuilder(address).build(), HttpResponse.BodyHandlers.ofByteArray()).body();
        System.out.println(path + ": bajtów " + image.length + ", bez zmian: " + Arrays.equals(image, GIF));
    }
}
// /dobry: 42, true; /zly: 52, false. Pięć bajtów, które nie są tekstem, zamieniło się w znaki zastępcze po trzy bajty.`) },
    12: { prompt: 'Ustaw Content-Length według liczby znaków tekstu „żółw” i zobacz, co dotrze. Napraw licząc bajty.', hint: '„żółw” ma 4 znaki i 7 bajtów. Klient czyta tyle, ile obiecano.', solution: imp(...S_IMP, SC) + SERWER + get('CharsServlet', UTF + `String text = "żółw";
response.setContentLength(text.length()); // znaki zamiast bajtów
response.getWriter().print(text);`) + get('BytesServlet', UTF + `byte[] body = "żółw".getBytes(StandardCharsets.UTF_8);
response.setContentLength(body.length);
response.getOutputStream().write(body);`) + main(`try (Server server = new Server().add("/znaki", new CharsServlet()).add("/bajty", new BytesServlet()).start()) {
    System.out.println("znaki: " + server.get("/znaki")); // żó
    System.out.println("bajty: " + server.get("/bajty")); // żółw
}
// Najprościej nie ustawiać długości wcale. Dla małych odpowiedzi policzy ją Tomcat.`) },
    13: { prompt: 'Napisz json(tekst), które zabezpieczy cudzysłów, ukośnik wsteczny i nową linię. Zwróć opinię klienta „"Super" \\o/” jako poprawny JSON.', hint: 'Zacznij od ukośnika wstecznego, inaczej podwoisz własne dopiski. Znaki poniżej spacji zapisz jako \\u00XX.', solution: imp(...S_IMP) + SERWER + `static String json(String text) {
    StringBuilder result = new StringBuilder("\\"");
    for (char c : text.toCharArray()) {
        switch (c) {
            case '"' -> result.append("\\\\\\"");
            case '\\\\' -> result.append("\\\\\\\\");
            case '\\n' -> result.append("\\\\n");
            default -> {
                if (c < ' ') result.append(String.format("\\\\u%04x", (int) c));
                else result.append(c);
            }
        }
    }
    return result.append('"').toString();
}

` + get('OpinionServlet', `response.setContentType("application/json;charset=UTF-8");
response.getWriter().print("{\\"opinion\\":" + json("\\"Super\\" \\\\o/\\nżółw") + "}");`) + main(`try (Server server = new Server().add("/opinia", new OpinionServlet()).start()) {
    System.out.println(server.get("/opinia")); // {"opinion":"\\"Super\\" \\\\o/\\nżółw"}
}
System.out.println(json("tab\\t!")); // "tab\\u0009!"
// W prawdziwym projekcie zrobi to Jackson. Tu widać, ile rzeczy łatwo przeoczyć.`) },
    14: { prompt: 'Wyślij 300 000 linii raportu bez budowania całego tekstu w pamięci. Sprawdź u klienta liczbę linii i nagłówek Transfer-Encoding lub Content-Length.', hint: 'Pisz linia po linii do getWriter(). Gdy bufor się zapełni, Tomcat przejdzie na wysyłanie w kawałkach.', solution: imp(...S_IMP, 'io.PrintWriter') + SERWER + get('BigReportServlet', UTF + `PrintWriter out = response.getWriter();
for (int i = 1; i <= 300_000; i++) {
    out.print(i);
    out.print('\\n');
    if (i % 50_000 == 0 && out.checkError()) return; // klient zamknął stronę, nie ma dla kogo liczyć
}`) + main(`try (Server server = new Server().add("/raport", new BigReportServlet()).start()) {
    HttpClient client = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/raport");
    HttpResponse<Stream<String>> response = client.send(HttpRequest.newBuilder(address).build(), HttpResponse.BodyHandlers.ofLines());
    System.out.println("Transfer-Encoding: " + response.headers().firstValue("Transfer-Encoding").orElse("brak")); // chunked
    System.out.println("Content-Length: " + response.headers().firstValue("Content-Length").orElse("brak")); // brak
    System.out.println("linii: " + response.body().count()); // 300000, też bez całości w pamięci
}`) },
    15: { prompt: 'Pokaż postęp zadania na żywo przez Server-Sent Events: trzy zdarzenia, wysyłane od razu. Udowodnij, że klient dostaje pierwsze, zanim serwer skończy.', hint: 'Typ text/event-stream, format „data: …” i pusta linia, po każdym flushBuffer(). Serwer niech czeka na CountDownLatch zwolniony przez klienta.', solution: imp(...S_IMP, 'util.concurrent.CountDownLatch', 'util.concurrent.TimeUnit', 'util.Iterator') + SERWER + `static final CountDownLatch SEEN = new CountDownLatch(1);

` + get('ProgressServlet', `response.setContentType("text/event-stream;charset=UTF-8");
response.setHeader("Cache-Control", "no-store");
try {
    for (int percent = 0; percent <= 100; percent += 50) {
        response.getWriter().print("data: " + percent + "%\\n\\n"); // pusta linia kończy zdarzenie
        response.flushBuffer();
        if (percent == 0) System.out.println("serwer: klient potwierdził " + SEEN.await(5, TimeUnit.SECONDS));
    }
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}`) + main(`try (Server server = new Server().add("/postep", new ProgressServlet()).start()) {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/postep");
    Iterator<String> lines = HttpClient.newHttpClient().send(HttpRequest.newBuilder(address).build(),
            HttpResponse.BodyHandlers.ofLines()).body().filter(line -> !line.isEmpty()).iterator();
    System.out.println("klient: " + lines.next()); // data: 0%, a serwer jeszcze pracuje
    SEEN.countDown();
    while (lines.hasNext()) System.out.println("klient: " + lines.next());
}
// Kolejność: klient 0%, serwer: klient potwierdził true, klient 50%, klient 100%`) },
    16: { prompt: 'Ustaw pamięć podręczną: logo na dobę, cennik zawsze do sprawdzenia, a strona konta nigdy niezapisywana. Wypisz nagłówki.', hint: 'Cache-Control: public, max-age=86400; no-cache; no-store. „no-cache” nie znaczy „nie zapisuj”.', solution: imp(...S_IMP) + SERWER + get('CacheServlet', `String rule = switch (request.getServletPath()) {
    case "/logo" -> "public, max-age=86400"; // przez dobę bez pytania serwera
    case "/cennik" -> "no-cache"; // zapisz, ale przed użyciem zapytaj, czy aktualne
    default -> "no-store"; // nie zapisuj wcale
};
response.setHeader("Cache-Control", rule);`, '') + main(`try (Server server = new Server().add("/logo", new CacheServlet()).add("/cennik", new CacheServlet())
        .add("/konto", new CacheServlet()).start()) {
    for (String path : new String[]{"/logo", "/cennik", "/konto"}) {
        System.out.println(path + ": " + server.send("GET", path).headers().firstValue("Cache-Control").orElseThrow());
    }
}
// Bez no-store ktoś na wspólnym komputerze cofnie się do strony Twojego konta po wylogowaniu.`) },
    17: { prompt: 'Napisz secure(response), które dodaje nagłówki ochronne: nosniff, zakaz ramek, prostą politykę skryptów i Referrer-Policy. Sprawdź, że są też przy błędzie 404.', hint: 'Ustaw je na początku metody. sendError() zachowuje nagłówki, a kasuje tylko treść.', solution: imp(...S_IMP, MAP, 'util.TreeMap') + SERWER + `static void secure(HttpServletResponse response) {
    response.setHeader("X-Content-Type-Options", "nosniff"); // przeglądarka nie zgaduje typu pliku
    response.setHeader("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'"); // tylko własne skrypty, zakaz ramek
    response.setHeader("Referrer-Policy", "same-origin"); // obce strony nie poznają pełnego adresu
}

` + get('PageServlet', `secure(response);
if (request.getParameter("id") == null) response.sendError(HttpServletResponse.SC_NOT_FOUND);
else response.getWriter().print("ok");`) + main(`try (Server server = new Server().add("/strona", new PageServlet()).start()) {
    for (String path : new String[]{"/strona?id=1", "/strona"}) {
        HttpResponse<String> response = server.send("GET", path);
        Map<String, String> found = new TreeMap<>();
        for (String name : new String[]{"X-Content-Type-Options", "Content-Security-Policy", "Referrer-Policy"}) {
            found.put(name, response.headers().firstValue(name).orElse("BRAK"));
        }
        System.out.println(response.statusCode() + " " + found);
    }
}
// Przy wielu serwletach przenieś to do filtra.`) },
    18: { prompt: 'Wypisz produkty jako tabelę HTML. Nazwa „<b>Kot & pies</b>” ma być widoczna jako tekst, a nie pogrubiona.', hint: 'Zamień & jako pierwszy, potem <, > i cudzysłów.', solution: imp(...S_IMP, LI, 'io.PrintWriter') + SERWER + `record Product(String name, int price) { }

static String html(String text) {
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\\"", "&quot;");
}

` + KL('TableServlet', `private final transient List<Product> products = List.of(new Product("kalosze", 200), new Product("<b>Kot & pies</b>", 15));

` + metoda('doGet', `response.setContentType("text/html;charset=UTF-8");
PrintWriter out = response.getWriter();
out.println("<!doctype html><html lang='pl'><meta charset='utf-8'><title>Sklep</title><table>");
for (Product product : products) {
    out.println("<tr><td>" + html(product.name()) + "</td><td>" + product.price() + "</td></tr>");
}
out.println("</table></html>");`)) + main(`try (Server server = new Server().add("/produkty", new TableServlet()).start()) {
    server.get("/produkty").lines().filter(line -> line.startsWith("<tr>")).forEach(System.out::println);
}
// <tr><td>&lt;b&gt;Kot &amp; pies&lt;/b&gt;</td><td>15</td></tr>`) },
    19: { prompt: 'Spakuj odpowiedź gzipem, gdy klient to umie. Dodaj Vary: Accept-Encoding i porównaj rozmiar. Rozpakuj u klienta.', hint: 'GZIPOutputStream na getOutputStream(). Zamknij go, by dopisał końcówkę.', solution: imp(...S_IMP, 'io.ByteArrayInputStream', 'io.OutputStream', 'util.zip.GZIPInputStream', 'util.zip.GZIPOutputStream', SC) + SERWER + get('GzipServlet', `byte[] text = "kalosze zielone 42\\n".repeat(500).getBytes(StandardCharsets.UTF_8);
String accepted = request.getHeader("Accept-Encoding");
response.setContentType("text/plain;charset=UTF-8");
response.setHeader("Vary", "Accept-Encoding"); // pośrednik nie poda spakowanej wersji klientowi bez gzip
if (accepted == null || !accepted.contains("gzip")) {
    response.getOutputStream().write(text);
    return;
}
response.setHeader("Content-Encoding", "gzip");
try (OutputStream zip = new GZIPOutputStream(response.getOutputStream())) {
    zip.write(text);
}`) + main(`try (Server server = new Server().add("/lista", new GzipServlet()).start()) {
    for (String encoding : new String[]{"identity", "gzip"}) {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/lista"))
                .header("Accept-Encoding", encoding).build();
        byte[] body = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofByteArray()).body();
        boolean packed = body.length > 1 && (body[0] & 0xFF) == 0x1F && (body[1] & 0xFF) == 0x8B; // znak rozpoznawczy gzip
        byte[] text = packed ? new GZIPInputStream(new ByteArrayInputStream(body)).readAllBytes() : body;
        System.out.println(encoding + ": spakowane " + packed + ", poniżej 300 bajtów " + (body.length < 300) + ", po rozpakowaniu " + text.length);
    }
}
// identity: false, false, 9500; gzip: true, true, 9500. Na co dzień włącz kompresję w Tomcacie lub Nginx.`) },
    20: { prompt: 'W połowie budowania strony coś się psuje. Użyj reset(), by klient dostał czyste 500 zamiast połowy tabeli. Porównaj z wersją bez reset().', hint: 'reset() kasuje treść, kod i nagłówki, ale tylko przed zatwierdzeniem. Sprawdź isCommitted().', solution: imp(...S_IMP) + SERWER + get('TableServlet', UTF + `response.setHeader("X-Raport", "7");
response.getWriter().print("wiersz 1, wiersz 2, ");
try {
    throw new IllegalStateException("baza");
} catch (IllegalStateException e) {
    if (request.getParameter("reset") != null && !response.isCommitted()) {
        response.reset();
        response.setContentType("text/plain;charset=UTF-8"); // reset() usunął też typ
    }
    response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
    response.getWriter().print("Raport niedostępny");
}`) + main(`try (Server server = new Server().add("/raport", new TableServlet()).start()) {
    for (String path : new String[]{"/raport", "/raport?reset=1"}) {
        HttpResponse<String> response = server.send("GET", path);
        System.out.println(response.statusCode() + " [" + response.body() + "] X-Raport: " + response.headers().firstValue("X-Raport").orElse("brak"));
    }
}
// 500 [wiersz 1, wiersz 2, Raport niedostępny] X-Raport: 7
// 500 [Raport niedostępny] X-Raport: brak`) },
    21: { prompt: 'Odtwórz awarię po zatwierdzeniu: strona wysłana w połowie, wyjątek i kod 200 u klienta. Napraw, pobierając dane przed pisaniem.', hint: 'flushBuffer() zatwierdza kod 200. Po nim wyjątek już go nie zmieni.', solution: imp(...S_IMP, LI) + SERWER + `static List<String> loadOrders() {
    throw new IllegalStateException("baza nie odpowiada");
}

` + get('EarlyServlet', `response.getWriter().print("zamowienia: ");
response.flushBuffer(); // klient ma już 200
for (String order : loadOrders()) response.getWriter().print(order);`) + get('SafeServlet', `List<String> orders = loadOrders(); // to, co może się nie udać, na początku
response.getWriter().print("zamowienia: ");
for (String order : orders) response.getWriter().print(order);`) + `static String describe(Server server, String path) throws InterruptedException {
    try {
        HttpResponse<String> response = server.send("GET", path);
        return "kod " + response.statusCode() + (response.body().startsWith("zamowienia") ? ", urwana strona" : ", strona błędu");
    } catch (IOException e) { // serwer przerywa niedokończoną odpowiedź
        return "połączenie zerwane po kodzie 200";
    }
}

` + main(`try (Server server = new Server().add("/zle", new EarlyServlet()).add("/dobrze", new SafeServlet()).start()) {
    System.out.println("/zle: " + describe(server, "/zle"));
    System.out.println("/dobrze: " + describe(server, "/dobrze")); // kod 500, strona błędu
}`) },
    22: { prompt: 'Dodaj tryb przerwy technicznej: 503, Retry-After i zrozumiały tekst. Klient ma odczytać czas i spróbować ponownie, gdy przerwa się skończy.', hint: 'AtomicBoolean maintenance. setIntHeader("Retry-After", 1).', solution: imp(...S_IMP, 'util.concurrent.atomic.AtomicBoolean') + SERWER + KL('ShopServlet', `final AtomicBoolean maintenance = new AtomicBoolean(true);

` + metoda('doGet', UTF + `if (maintenance.get()) {
    response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
    response.setIntHeader("Retry-After", 1); // sekundy
    response.getWriter().print("Wracamy za chwilę");
    return;
}
response.getWriter().print("Zapraszamy");`)) + main(`ShopServlet shop = new ShopServlet();
try (Server server = new Server().add("/sklep", shop).start()) {
    for (int attempt = 1; attempt <= 3; attempt++) {
        HttpResponse<String> response = server.send("GET", "/sklep");
        System.out.println("próba " + attempt + ": " + response.statusCode() + " " + response.body());
        if (response.statusCode() != 503) break;
        Thread.sleep(response.headers().firstValueAsLong("Retry-After").orElse(5) * 1000);
        shop.maintenance.set(false); // w tym czasie administrator skończył
    }
}
// próba 1: 503 Wracamy za chwilę, próba 2: 200 Zapraszamy. Wyszukiwarki rozumieją 503 jako „wróć później”.`) },
    23: { prompt: 'Produkt mógł zostać przeniesiony, usunięty na dobre albo nigdy nie istnieć. Odpowiedz 301, 410 lub 404. Wycofany z promocji ma dać 302.', hint: 'Rekord Answer(kod, adres) i mapa identyfikatorów.', solution: imp(...S_IMP, MAP) + SERWER + `record Answer(int status, String location) { }

` + KL('ProductServlet', `private static final Map<String, Answer> SPECIAL = Map.of(
        "1", new Answer(HttpServletResponse.SC_MOVED_PERMANENTLY, "/produkt?id=7"), // nowy adres na zawsze
        "2", new Answer(HttpServletResponse.SC_GONE, null), // był, ale już nie wróci
        "3", new Answer(HttpServletResponse.SC_FOUND, "/produkt?id=7")); // chwilowo zastąpiony

` + metoda('doGet', `String id = request.getParameter("id");
if ("7".equals(id)) {
    response.getWriter().print("kalosze");
    return;
}
Answer answer = SPECIAL.getOrDefault(id == null ? "" : id, new Answer(HttpServletResponse.SC_NOT_FOUND, null));
if (answer.location() == null) {
    response.sendError(answer.status());
    return;
}
response.setStatus(answer.status());
response.setHeader("Location", request.getContextPath() + answer.location());`)) + main(`try (Server server = new Server().add("/produkt", new ProductServlet()).start()) {
    for (String id : new String[]{"7", "1", "2", "3", "99"}) {
        HttpResponse<String> response = server.send("GET", "/produkt?id=" + id);
        System.out.println(id + ": " + response.statusCode() + response.headers().firstValue("Location").map(l -> " -> " + l).orElse(""));
    }
}
// 200, 301, 410, 302, 404. Wyszukiwarka po 410 szybciej usunie stronę niż po 404.`) },
    24: { prompt: 'Zwracaj błędy API w formacie application/problem+json: type, title, status i detail. Kod w JSON i w odpowiedzi musi być ten sam.', hint: 'Jedna metoda problem(response, status, title, detail) pilnuje zgodności.', solution: imp(...S_IMP) + SERWER + `static void problem(HttpServletResponse response, int status, String title, String detail) throws IOException {
    response.setStatus(status);
    response.setContentType("application/problem+json;charset=UTF-8");
    response.getWriter().print("{\\"type\\":\\"about:blank\\",\\"title\\":\\"" + title + "\\",\\"status\\":" + status
            + ",\\"detail\\":\\"" + detail + "\\"}"); // teksty są nasze; danych klienta nie wklejaj bez biblioteki
}

` + get('PriceServlet', `String id = request.getParameter("id");
if (id == null) problem(response, 400, "Brak pola", "Podaj id produktu");
else if (!id.equals("7")) problem(response, 404, "Nie ma produktu", "Sprawdź numer w katalogu");
else response.getWriter().print("200");`) + main(`try (Server server = new Server().add("/cena", new PriceServlet()).start()) {
    for (String query : new String[]{"", "?id=8", "?id=7"}) {
        HttpResponse<String> response = server.send("GET", "/cena" + query);
        System.out.println(response.statusCode() + " " + response.body());
    }
}
// Format opisuje RFC 9457. Spring tworzy go klasą ProblemDetail.`) },
    25: { prompt: 'Podaj linki do kolejnych stron wyników w nagłówku Link: next, prev i last. Na pierwszej i ostatniej stronie pomiń zbędne.', hint: 'addHeader("Link", "</buty?strona=3>; rel=\\"next\\"") dla każdego linku osobno.', solution: imp(...S_IMP) + SERWER + `static void link(HttpServletResponse response, int page, String relation) {
    response.addHeader("Link", "</buty?strona=" + page + ">; rel=\\"" + relation + "\\"");
}

` + get('ShoesServlet', `int page = Integer.parseInt(request.getParameter("strona")), last = 3;
if (page < 1 || page > last) {
    response.sendError(HttpServletResponse.SC_NOT_FOUND);
    return;
}
if (page > 1) link(response, page - 1, "prev");
if (page < last) {
    link(response, page + 1, "next");
    link(response, last, "last");
}
response.getWriter().print("strona " + page);`) + main(`try (Server server = new Server().add("/buty", new ShoesServlet()).start()) {
    for (int page = 1; page <= 4; page++) {
        HttpResponse<String> response = server.send("GET", "/buty?strona=" + page);
        System.out.println(page + ": " + response.statusCode() + " " + response.headers().allValues("Link"));
    }
}
// 1: next, last; 2: prev, next, last; 3: prev; 4: 404 []`) },
    26: { prompt: 'Spakuj trzy faktury do ZIP „w locie”, bez pliku na dysku. Sprawdź u klienta nazwy i rozmiary. Co z nazwą „../zla.txt”?', hint: 'ZipOutputStream na response.getOutputStream(). Z nazwy zostaw tylko ostatnią część.', solution: imp(...S_IMP, MAP, LHM, 'io.ByteArrayInputStream', 'util.zip.ZipEntry', 'util.zip.ZipInputStream', 'util.zip.ZipOutputStream', SC) + SERWER + KL('ZipServlet', metoda('doGet', `Map<String, String> invoices = new LinkedHashMap<>();
invoices.put("f1.txt", "kalosze 200");
invoices.put("f2-żółw.txt", "karma 35");
invoices.put("../zla.txt", "czapka 40");
response.setContentType("application/zip");
response.setHeader("Content-Disposition", "attachment; filename=\\"faktury.zip\\"");
try (ZipOutputStream zip = new ZipOutputStream(response.getOutputStream())) {
    for (Map.Entry<String, String> invoice : invoices.entrySet()) {
        String name = invoice.getKey().substring(invoice.getKey().lastIndexOf('/') + 1); // bez wychodzenia z folderu
        zip.putNextEntry(new ZipEntry(name));
        zip.write(invoice.getValue().getBytes(StandardCharsets.UTF_8));
        zip.closeEntry();
    }
}`)) + main(`try (Server server = new Server().add("/faktury", new ZipServlet()).start()) {
    URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/faktury");
    byte[] body = HttpClient.newHttpClient().send(HttpRequest.newBuilder(address).build(), HttpResponse.BodyHandlers.ofByteArray()).body();
    try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(body))) {
        for (ZipEntry entry = zip.getNextEntry(); entry != null; entry = zip.getNextEntry()) {
            System.out.println(entry.getName() + ": " + new String(zip.readAllBytes(), StandardCharsets.UTF_8));
        }
    }
}
// f1.txt, f2-żółw.txt i zla.txt już bez „../”`) },
    27: { prompt: 'Porównaj sendRedirect() i napisanie treści z innego serwletu. Policz, ile żądań wysłał klient i jaki adres widzi na końcu.', hint: 'Druga metoda to request.getRequestDispatcher("/cel").forward(request, response). Dokładniej poznasz ją przy przekazywaniu żądań.', solution: imp(...S_IMP, 'jakarta.servlet.ServletException', 'util.concurrent.atomic.AtomicInteger') + SERWER + `static final AtomicInteger REQUESTS = new AtomicInteger();

` + get('RedirectServlet', `REQUESTS.incrementAndGet();
response.sendRedirect("/cel?imie=Ala");`) + get('ForwardServlet', `REQUESTS.incrementAndGet();
request.getRequestDispatcher("/cel").forward(request, response); // to samo żądanie, inny serwlet`, 'ServletException, IOException') + get('TargetServlet', `if (request.getAttribute("jakarta.servlet.forward.request_uri") == null) REQUESTS.incrementAndGet(); // wejście z zewnątrz
response.getWriter().print("witaj " + request.getParameter("imie"));`) + main(`try (Server server = new Server().add("/przekieruj", new RedirectServlet()).add("/przekaz", new ForwardServlet())
        .add("/cel", new TargetServlet()).start()) {
    HttpClient browser = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build();
    for (String path : new String[]{"/przekieruj?imie=Ala", "/przekaz?imie=Ala"}) {
        REQUESTS.set(0);
        URI address = URI.create("http://localhost:" + server.tomcat.getConnector().getLocalPort() + path);
        HttpResponse<String> response = browser.send(HttpRequest.newBuilder(address).build(), HttpResponse.BodyHandlers.ofString());
        System.out.println(response.body() + ", żądań: " + REQUESTS + ", adres: " + response.uri().getPath());
    }
}
// witaj Ala, żądań: 2, adres: /cel
// witaj Ala, żądań: 1, adres: /przekaz`) },
    28: { prompt: 'Sprawdź, co stanie się z polskim tekstem w nagłówku, i przenieś komunikat tam, gdzie ma swoje miejsce. Wyślij też numer strony i datę osobnymi metodami.', hint: 'Nagłówki są dla prostych znaków. Tomcat pomija nagłówek z „ż”. setIntHeader() i setDateHeader() zapiszą liczbę i datę.', solution: imp(...S_IMP, 'net.URLEncoder', 'net.URLDecoder', SC) + SERWER + get('HeaderServlet', UTF + `response.setHeader("X-Info", "żółw"); // tego klient nie dostanie
response.setHeader("X-Info-Kod", URLEncoder.encode("żółw", StandardCharsets.UTF_8));
response.setIntHeader("X-Strona", 2);
response.setDateHeader("Last-Modified", 1_700_000_000_000L);
response.getWriter().print("żółw"); // najlepsze miejsce na tekst dla człowieka`) + main(`try (Server server = new Server().add("/n", new HeaderServlet()).start()) {
    HttpResponse<String> response = server.send("GET", "/n");
    System.out.println("X-Info: " + response.headers().firstValue("X-Info").orElse("brak")); // brak
    System.out.println("X-Info-Kod: " + URLDecoder.decode(response.headers().firstValue("X-Info-Kod").orElseThrow(), StandardCharsets.UTF_8)); // żółw
    System.out.println("X-Strona: " + response.headers().firstValueAsLong("X-Strona").orElseThrow()); // 2
    System.out.println(response.headers().firstValue("Last-Modified").orElseThrow()); // Tue, 14 Nov 2023 22:13:20 GMT
    System.out.println("treść: " + response.body()); // żółw
}`) },
    29: { prompt: 'Napisz sprawdzarkę odpowiedzi: expect(odpowiedź).status(200).type("application/json").header("Cache-Control", "no-store").contains("id"). Zbierz wszystkie niezgodności.', hint: 'Każda metoda zwraca this i dopisuje opis do listy. Na końcu report().', solution: imp(...S_IMP, LI, AL) + SERWER + `static class Expect {
    private final HttpResponse<String> response;
    private final List<String> problems = new ArrayList<>();

    Expect(HttpResponse<String> response) {
        this.response = response;
    }

    Expect status(int expected) {
        return check(response.statusCode() == expected, "kod " + response.statusCode() + " zamiast " + expected);
    }

    Expect type(String expected) {
        return check(response.headers().firstValue("Content-Type").orElse("").startsWith(expected), "zły typ");
    }

    Expect header(String name, String expected) {
        String value = response.headers().firstValue(name).orElse("brak");
        return check(value.equals(expected), name + ": " + value);
    }

    Expect contains(String text) {
        return check(response.body().contains(text), "brak tekstu " + text);
    }

    String report() {
        return problems.isEmpty() ? "OK" : String.join(", ", problems);
    }

    private Expect check(boolean passed, String problem) {
        if (!passed) problems.add(problem);
        return this;
    }
}

static Expect expect(HttpResponse<String> response) {
    return new Expect(response);
}

` + get('GoodServlet', `response.setContentType("application/json;charset=UTF-8");
response.setHeader("Cache-Control", "no-store");
response.getWriter().print("{\\"id\\":7}");`) + get('WeakServlet', 'response.getWriter().print("{\\"id\\":7}");') + main(`try (Server server = new Server().add("/dobry", new GoodServlet()).add("/slaby", new WeakServlet()).start()) {
    for (String path : new String[]{"/dobry", "/slaby"}) {
        System.out.println(path + ": " + expect(server.send("GET", path)).status(200).type("application/json")
                .header("Cache-Control", "no-store").contains("\\"id\\"").report());
    }
}
// /dobry: OK; /slaby: zły typ, Cache-Control: brak`) },
    30: { prompt: 'Zbuduj /raport?format=csv|json|html: jedne dane, trzy formaty, odpowiednie typy, nazwa pliku dla CSV, zabezpieczone teksty, 400 dla nieznanego formatu i 503 przy awarii danych.', hint: 'Najpierw pobierz dane, potem wybierz format, na końcu pisz. Każdy format to osobna metoda.', solution: imp(...S_IMP, LI, 'util.function.Function', 'util.stream.Collectors') + SERWER + `record Sale(String product, int total) { }

` + KL('ReportServlet', metoda('doGet', `List<Sale> sales;
try {
    sales = load(request.getParameter("awaria") != null);
} catch (IllegalStateException e) {
    response.setIntHeader("Retry-After", 30);
    response.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
    return;
}
String format = request.getParameter("format") == null ? "html" : request.getParameter("format");
String type = switch (format) {
    case "csv" -> "text/csv";
    case "json" -> "application/json";
    case "html" -> "text/html";
    default -> null;
};
if (type == null) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
response.setContentType(type + ";charset=UTF-8");
response.setHeader("Cache-Control", "no-store");
if (format.equals("csv")) response.setHeader("Content-Disposition", "attachment; filename=\\"raport.csv\\"");
response.getWriter().print(switch (format) {
    case "csv" -> join(sales, "produkt;suma\\n", "\\n", "", sale -> "\\"" + sale.product().replace("\\"", "\\"\\"") + "\\";" + sale.total());
    case "json" -> join(sales, "[", ",", "]", sale -> "{\\"product\\":\\"" + sale.product().replace("\\"", "\\\\\\"") + "\\",\\"total\\":" + sale.total() + "}");
    default -> join(sales, "<ul>", "", "</ul>", sale -> "<li>" + sale.product().replace("&", "&amp;").replace("<", "&lt;") + ": " + sale.total() + "</li>");
});`) + `

private static String join(List<Sale> sales, String start, String between, String end, Function<Sale, String> format) {
    return sales.stream().map(format).collect(Collectors.joining(between, start, end));
}

private static List<Sale> load(boolean broken) {
    if (broken) throw new IllegalStateException("baza");
    return List.of(new Sale("kalosze", 600), new Sale("buty \\"Zima\\" <42>", 350));
}`) + main(`try (Server server = new Server().add("/raport", new ReportServlet()).start()) {
    for (String query : new String[]{"format=csv", "format=json", "format=html", "format=pdf", "awaria=1"}) {
        HttpResponse<String> response = server.send("GET", "/raport?" + query);
        System.out.println(query + ": " + response.statusCode() + (response.statusCode() == 200 ? "\\n" + response.body() : ""));
    }
}
// csv, json i html z tymi samymi danymi, potem 400 i 503`) },
  },
  quiz: {
    1: Q('B', 'Czym jest HttpServletResponse?', ['Żądaniem od klienta', 'Obiektem, na którym ustawiasz kod, nagłówki i treść', 'Plikiem HTML', 'Połączeniem z bazą danych klienta'], 'Kontener tworzy go razem z żądaniem i wysyła klientowi po zakończeniu metody.'),
    2: Q('D', 'Czym różni się setStatus(404) od sendError(404)?', ['Niczym', 'setStatus() rzuca wyjątek', 'sendError() działa tylko dla 500', 'sendError() podaje stronę błędu zamiast Twojej treści'], 'Przy setStatus() treść piszesz sam, np. JSON dla programu klienta.'),
    3: Q('D', 'Nagłówek X-Wersja ma już wartość „1”. Co zrobi setHeader("X-Wersja", "2")?', ['Dopisze drugą wartość', 'Nic', 'Rzuci wyjątek', 'Zastąpi starą wartość nową'], 'Zostanie samo „2”. Do dokładania służy addHeader().'),
    4: Q('D', 'Kiedy potrzebny jest addHeader()?', ['Zawsze zamiast setHeader()', 'Do ustawienia kodu', 'Do wysłania pliku', 'Gdy ten sam nagłówek ma wystąpić kilka razy'], 'Typowe przypadki to Set-Cookie i Link.'),
    5: Q('C', 'Co dokładnie wysyła sendRedirect("/koszyk")?', ['Stronę koszyka', 'Kod 200 i link', 'Kod 302 i nagłówek Location', 'Drugie żądanie do serwletu koszyka'], 'Po nową stronę idzie przeglądarka, osobnym żądaniem.'),
    6: Q('D', 'Czym przekierowanie różni się od forward()?', ['forward() zmienia adres w przeglądarce', 'Niczym', 'Przekierowanie działa tylko w POST', 'Przekierowanie to drugie żądanie, a forward() zostaje na serwerze'], 'Po forward() przeglądarka nadal pokazuje stary adres.'),
    7: Q('B', 'Co będzie po getWriter(), a potem getOutputStream()?', ['Oba zapiszą po kolei', 'IllegalStateException', 'Drugi zwróci null', 'Kontener sam wybierze lepszy strumień'], 'Odpowiedź ma jedno wyjście: tekstowe albo bajtowe.'),
    8: Q('D', 'Wysyłasz PDF. Czego użyjesz?', ['getWriter()', 'print() z tekstem', 'setHeader() z treścią pliku', 'getOutputStream()'], 'Writer zamienia znaki według kodowania i zepsułby bajty pliku.'),
    9: Q('A', 'Która stała oznacza kod 201?', ['SC_CREATED', 'SC_OK', 'SC_ACCEPTED', 'SC_NO_CONTENT, bo nic już nie trzeba robić'], 'SC_ACCEPTED to 202, a SC_NO_CONTENT to 204.'),
    10: Q('C', 'HttpClient dostaje 302. Co zrobi przy domyślnych ustawieniach?', ['Pójdzie pod nowy adres', 'Rzuci wyjątek', 'Odda Ci odpowiedź 302', 'Zapyta użytkownika, czy zgadza się na zmianę'], 'Domyślnie ma Redirect.NEVER. Włącz followRedirects(NORMAL), gdy chcesz iść dalej.'),
    11: Q('B', 'Co odpowie GET /a w nagłówku X?', ['1', '2', '1, 2', 'brak'], 'setHeader() zastępuje, a wielkość liter w nazwie nie ma znaczenia.', G('response.setHeader("X", "1");\nresponse.setHeader("x", "2");'), { z: ['GET /a'], co: 'naglowek:X' }),
    12: Q('C', 'Co odpowie GET /a?', ['[1]', '[2]', '[1, 2]', '[2, 1]'], 'addHeader() dokłada kolejne wartości i zachowuje kolejność.', G('response.addHeader("X", "1");\nresponse.addHeader("X", "2");\nresponse.getWriter().print(response.getHeaders("X"));'), { z: ['GET /a'] }),
    13: Q('A', 'Co odpowie GET /a?', ['[3]', '[1, 2, 3]', '[1, 2]', '[1, 3]'], 'setHeader() usuwa wszystkie wcześniejsze wartości, a nie tylko ostatnią.', G('response.addHeader("X", "1");\nresponse.addHeader("X", "2");\nresponse.setHeader("X", "3");\nresponse.getWriter().print(response.getHeaders("X"));'), { z: ['GET /a'] }),
    14: Q('D', 'Jaki kod dostanie GET /a?', ['202', '500', '204', '200'], 'flushBuffer() wysłał już nagłówki z kodem 200. Późniejszy setStatus() nic nie zmieni.', G('response.getWriter().print("ok");\nresponse.flushBuffer();\nresponse.setStatus(202);'), { z: ['GET /a'], co: 'kod' }),
    15: Q('C', 'Jaki kod dostanie GET /a?', ['200', '500', '202', '204'], 'Krótki tekst czeka w buforze, więc kod można jeszcze zmienić.', G('response.getWriter().print("ok");\nresponse.setStatus(202);'), { z: ['GET /a'], co: 'kod' }),
    16: Q('B', 'Co odpowie GET /a?', ['ab', 'b', 'a', 'Pusta strona'], 'reset() kasuje bufor, kod i nagłówki. Zostaje to, co dopisano później.', G('response.getWriter().print("a");\nresponse.reset();\nresponse.getWriter().print("b");'), { z: ['GET /a'] }),
    17: Q('D', 'Jaki kod dostanie GET /a?', ['201', '500', '204', '200'], 'reset() przywraca też domyślny kod 200.', G('response.setStatus(201);\nresponse.reset();\nresponse.getWriter().print("ok");'), { z: ['GET /a'], co: 'kod' }),
    18: Q('B', 'Jaki kod dostanie GET /a?', ['200', '201', '500', '204'], 'resetBuffer() kasuje samą treść. Kod i nagłówki zostają.', G('response.setStatus(201);\nresponse.getWriter().print("a");\nresponse.resetBuffer();\nresponse.getWriter().print("b");'), { z: ['GET /a'], co: 'kod' }),
    19: Q('D', 'Jaki kod dostanie GET /a?', ['200', '404', '302', '500'], 'Drugi strumień rzuca IllegalStateException, a odpowiedź nie była jeszcze wysłana.', G('response.getWriter().print("a");\nresponse.getOutputStream();'), { z: ['GET /a'], co: 'kod' }),
    20: Q('A', 'Co pokaże konsola serwera po GET /a?', ['dalej', 'Nic', '302', 'wyjątek'], 'sendRedirect() przygotowuje odpowiedź, ale nie przerywa metody.', G('response.sendRedirect("/b");\nSystem.out.println("dalej");'), { z: ['GET /a'], co: 'konsola' }),
    21: Q('A', 'Jaki kod dostanie GET /a?', ['500', '302', '400', '200'], 'Odpowiedź po sendRedirect() jest zamknięta, więc sendError() rzuca wyjątek. Brakuje return.', G('if (request.getParameter("id") == null) {\n    response.sendRedirect("/lista");\n}\nresponse.sendError(400);'), { z: ['GET /a'], co: 'kod' }),
    22: Q('D', 'Co będzie w nagłówku Location po GET /a?', ['/a/b', 'http://localhost/b', '/b/a', '/b'], 'Tomcat 10 odsyła adres tak, jak go podałeś. Resztę dopowie przeglądarka.', G('response.sendRedirect("/b");'), { z: ['GET /a'], co: 'naglowek:Location' }),
    23: Q('C', 'Co odpowie GET /a?', ['7', 'żółw', 'żó', '4'], 'Obiecano 4 bajty, a „żó” już tyle zajmuje. Reszta zostaje ucięta.', G('String text = "żółw";\nresponse.setCharacterEncoding("UTF-8");\nresponse.setContentLength(text.length());\nresponse.getWriter().print(text);'), { z: ['GET /a'] }),
    24: Q('A', 'Co odpowie GET /a?', ['A65', '6565', 'AA', '65A'], 'write(int) pisze znak o tym numerze, a print(int) pisze liczbę.', G('response.getWriter().write(65);\nresponse.getWriter().print(65);'), { z: ['GET /a'] }),
    25: Q('D', 'Co odpowie GET /a w nagłówku Content-Type?', ['text/html', 'text/html;charset=UTF-8', 'brak', 'text/html;charset=ISO-8859-1'], 'getWriter() ustalił kodowanie. Późniejsza zmiana działa już tylko dla typu.', G('response.getWriter();\nresponse.setContentType("text/html;charset=UTF-8");'), { z: ['GET /a'], co: 'naglowek:Content-Type' }),
    26: Q('B', 'Jaki kod dostanie GET /a?', ['200', '404', '500', '204'], 'Kod jest 404, ale treść zostaje Twoja. Tak robi się błędy w API.', G('response.setStatus(404);\nresponse.getWriter().print("nie ma buta");'), { z: ['GET /a'], co: 'kod' }),
    27: Q('B', 'Co odpowie GET /a w nagłówku X?', ['brak', '1', '404', 'null'], 'sendError() kasuje treść, a nagłówki zostawia.', G('response.setHeader("X", "1");\nresponse.sendError(404);'), { z: ['GET /a'], co: 'naglowek:X' }),
    28: Q('D', 'Ile znaków treści dostanie klient po GET /a?', ['3', '204', '500', '0'], 'Kod 204 oznacza brak treści, więc Tomcat jej nie wysyła.', G('response.setStatus(204);\nresponse.getWriter().print("abc");'), { z: ['GET /a'], co: 'cialo', ocz: '' }),
    29: Q('C', 'Co odpowie GET /a?', ['a', 'b', 'false true', 'true true'], 'Tekst czekał w buforze, a flushBuffer() zatwierdził odpowiedź.', G('response.getWriter().print("");\nboolean before = response.isCommitted();\nresponse.flushBuffer();\nresponse.getWriter().print(before + " " + response.isCommitted());'), { z: ['GET /a'] }),
    30: Q('D', 'Co odpowie GET /a w nagłówku Retry-After?', ['brak', '30 s', '00:30', '30'], 'setIntHeader() zapisuje liczbę. Dla Retry-After oznacza ona sekundy.', G('response.setIntHeader("Retry-After", 30);\nresponse.setStatus(503);'), { z: ['GET /a'], co: 'naglowek:Retry-After' }),
    31: Q('D', 'Do kiedy można zmienić kod odpowiedzi?', ['Zawsze', 'Do pierwszego print()', 'Tylko w pierwszej linii', 'Do zatwierdzenia odpowiedzi'], 'Zatwierdza ją pełny bufor, flushBuffer(), sendRedirect() lub koniec metody.'),
    32: Q('C', 'Strona ma 20 KB i wyjątek poleciał na samym końcu. Co widzi klient?', ['Zawsze 500', 'Pustą stronę', 'Kod 200 i niepełną stronę', '404, bo strona nie została dokończona'], 'Bufor 8 KB już się wysłał razem z kodem 200. Dane pobieraj przed pisaniem.'),
    33: Q('C', 'Która kolejność jest najbezpieczniejsza?', ['Treść, kod, dane', 'Nagłówki, treść, dane', 'Dane, kod i nagłówki, treść', 'Kod, treść, a nagłówki na samym końcu metody'], 'To, co może się nie udać, robisz, zanim cokolwiek wyślesz.'),
    34: Q('A', 'Zapisałeś formularz z POST. Który kod przekierowania pasuje najlepiej?', ['303', '307', '308', '301, bo zapis jest na stałe'], '303 wprost mówi: następne żądanie ma być GET. 307 powtórzyłby POST.'),
    35: Q('C', 'Adres API zmienił się na stałe, a klienci wysyłają POST z danymi. Który kod?', ['301', '303', '308', '304'], '308 każe powtórzyć tę samą metodę z treścią. Przy 301 klienci zwykle przechodzą na GET.'),
    36: Q('D', 'Czemu ostrożnie z kodem 301?', ['Jest wolny', 'Nie działa z HTTPS', 'Wymaga logowania', 'Przeglądarka go zapamiętuje'], 'Pomyłkę trudno cofnąć u klientów. Na próbę użyj 302.'),
    37: Q('B', 'Aplikacja działa pod /sklep. Co jest źle w sendRedirect("/koszyk")?', ['Nic', 'Prowadzi poza aplikację', 'Brakuje kodu', 'Przekierowanie wymaga pełnego adresu z domeną'], 'Dodaj request.getContextPath() przed ścieżką.'),
    38: Q('D', 'sendRedirect(request.getParameter("powrot")). Co grozi?', ['Zbyt długi adres', 'Kod 404', 'Utrata sesji', 'Link z Twojej domeny zaprowadzi na stronę oszusta'], 'Przyjmuj tylko ścieżki z własnej aplikacji albo listę dozwolonych adresów.'),
    39: Q('C', 'Czemu sprawdzenie startsWith("/") nie wystarcza?', ['Wystarcza', 'Ukośnik jest zabroniony', '„//zly.example” to pełny adres innej domeny', 'Przeglądarka usuwa pierwszy ukośnik z adresu'], 'Odrzuć też „/\\”, bo przeglądarki czytają go podobnie.'),
    40: Q('B', '/a przekierowuje na /b, a /b na /a. Co zobaczy użytkownik?', ['Stronę /b', 'Błąd przeglądarki: za dużo przekierowań', 'Pustą stronę', 'Stronę /a po kilku sekundach czekania'], 'Częsty powód to HTTPS kończony w pośredniku lub zła reguła logowania.'),
    41: Q('C', 'Który nagłówek każe zapisać odpowiedź jako plik?', ['Content-Type: file', 'Location: plik.csv', 'Content-Disposition: attachment', 'Cache-Control: download z nazwą pliku'], 'Dodaj filename="raport.csv", bo inaczej nazwa powstanie z adresu.'),
    42: Q('D', 'Co zrobi Content-Disposition: inline dla PDF?', ['Usunie plik', 'Zaszyfruje go', 'Zapisze go bez pytania', 'Pozwoli pokazać go w przeglądarce'], 'attachment zapisuje, a inline pokazuje, jeśli przeglądarka umie.'),
    43: Q('D', 'Nazwa pliku pochodzi od użytkownika. Co z nią zrobić przed wstawieniem do nagłówka?', ['Nic', 'Zamienić na wielkie litery', 'Dopisać .txt', 'Zostawić bezpieczne znaki i uciąć ścieżkę'], 'Cudzysłów lub „../” w nazwie może namieszać w nagłówku albo na dysku.'),
    44: Q('A', 'Arkusz pokazuje krzaki w pliku CSV z polskimi literami. Co często pomaga?', ['Znak BOM na początku pliku UTF-8', 'Zmiana portu', 'Więcej kolumn', 'Zamiana średników na przecinki w całym pliku'], 'Excel poznaje po nim kodowanie. To znak \\uFEFF zapisany jako pierwszy.'),
    45: Q('B', 'Klient wpisał nazwę „=1+2”, a Ty eksportujesz CSV. Co może się stać?', ['Plik się nie otworzy', 'Arkusz potraktuje to jak formułę', 'Serwer policzy wynik', 'Przeglądarka usunie znak równości z pliku'], 'Formuła od obcej osoby bywa groźna. Poprzedź ją apostrofem.'),
    46: Q('B', 'Co znaczy Cache-Control: no-cache?', ['Nie zapisuj wcale', 'Zapisz, ale przed użyciem spytaj serwer', 'Zapisz na zawsze', 'Zapisuj tylko obrazki i pliki CSS'], 'Całkowity zakaz zapisu to no-store. Nazwy łatwo pomylić.'),
    47: Q('A', 'Co ustawić dla strony z historią konta?', ['Cache-Control: no-store', 'max-age=86400', 'public', 'immutable, bo historia konta się nie zmienia'], 'Inaczej po wylogowaniu przycisk „Wstecz” może pokazać dane.'),
    48: Q('B', 'Logo ma max-age na rok, a właśnie się zmieniło. Jak wymusić nowe?', ['Poczekać rok', 'Zmienić nazwę pliku, np. logo.v2.svg', 'Wysłać kod 500', 'Poprosić klientów o wyczyszczenie przeglądarki'], 'Nowy adres to nowy plik, więc stara kopia nie przeszkadza.'),
    49: Q('A', 'Po co X-Content-Type-Options: nosniff?', ['Przeglądarka nie zgaduje typu pliku', 'Ukrywa serwer', 'Włącza kompresję', 'Blokuje wszystkie skrypty na stronie'], 'Tekst wgrany przez użytkownika nie zostanie uruchomiony jako skrypt.'),
    50: Q('D', 'Jaki typ ustawić dla JSON-a z polskimi literami?', ['text/html', 'application/json bez kodowania', 'text/json;charset=ISO-8859-1', 'application/json;charset=UTF-8'], 'Bez kodowania getWriter() użyje ISO-8859-1 i zamieni „ż” na znak zapytania.'),
    51: Q('A', 'Zamiast „ż” klient widzi „?”. Gdzie zniknęła litera?', ['Na serwerze, przy zapisie w ISO-8859-1', 'W kablu', 'W przeglądarce', 'W pliku źródłowym, który trzeba napisać od nowa'], 'Tego klient już nie naprawi, bo dostał zwykły znak zapytania.'),
    52: Q('C', 'Klient widzi „Å¼” zamiast „ż”. Co się stało?', ['Litera zginęła', 'Serwer użył złego portu', 'Dobre bajty UTF-8 odczytano jako ISO-8859-1', 'Przeglądarka przetłumaczyła stronę na inny język'], 'Bajty są w porządku. Trzeba poprawnie podać kodowanie w Content-Type.'),
    53: Q('C', 'Kiedy Tomcat wyśle Transfer-Encoding: chunked?', ['Zawsze', 'Dla obrazków', 'Gdy nie zna długości przed wysłaniem', 'Gdy klient używa starej przeglądarki'], 'Np. długa odpowiedź pisana na bieżąco. Krótką policzy sam i doda Content-Length.'),
    54: Q('B', 'Raport ma 2 GB. Jak go wysłać?', ['Zbudować String', 'Pisać kawałkami do strumienia', 'Wczytać do byte[]', 'Podzielić na 2 miliardy osobnych odpowiedzi'], 'W pamięci jest wtedy tylko mały bufor. Pomoże też InputStream.transferTo().'),
    55: Q('B', 'Do czego służy text/event-stream?', ['Do filmów', 'Do wysyłania zdarzeń na żywo w jednej odpowiedzi', 'Do plików ZIP', 'Do odbierania wiadomości e-mail na serwerze'], 'Każde zdarzenie kończy pusta linia, a po nim potrzebny jest flush.'),
    56: Q('C', 'Zdarzenia na żywo docierają hurtem na końcu. Czego brakuje?', ['Kodu 201', 'Nagłówka Location', 'flushBuffer() po zdarzeniu', 'Drugiego serwletu do odbierania zdarzeń'], 'Drugi podejrzany to pośrednik, który sam zbiera odpowiedź w buforze.'),
    57: Q('C', 'Jak zauważyć, że klient zamknął stronę w trakcie długiej odpowiedzi?', ['Nie da się', 'request.isClosed()', 'getWriter().checkError()', 'Klient wysyła wtedy kod 499 do serwletu'], 'PrintWriter nie rzuca wyjątków. Przy getOutputStream() poleci IOException.'),
    58: Q('A', 'Czy trzeba zamykać getWriter() na końcu doGet()?', ['Nie, zrobi to kontener', 'Tak, zawsze', 'Tak, inaczej wycieknie pamięć', 'Tak, ale wyłącznie w odpowiedzi z kodem 200'], 'Zamknięty za wcześnie nie przyjmie już tekstu. Wyjątek: opakowania takie jak GZIPOutputStream.'),
    59: Q('A', 'GZIPOutputStream nie został zamknięty. Co z odpowiedzią?', ['Będzie ucięta', 'Będzie większa', 'Nic', 'Klient dostanie ją dwa razy z rzędu'], 'Zamknięcie dopisuje końcówkę i sumę kontrolną. Użyj try z zasobem.'),
    60: Q('D', 'Serwer jest w przebudowie. Co odpowiedzieć?', ['200 i „Przepraszamy”', '404', '301 na stronę główną', '503 i Retry-After'], 'Klient i wyszukiwarka wiedzą wtedy, że to chwilowe.'),
    61: Q('A', 'API zwraca 200 i {"error":"brak buta"}. Co jest źle?', ['Kod mówi „udało się”', 'JSON jest za krótki', 'Brakuje HTML', 'Błąd powinien być zapisany w samym adresie'], 'Klient sprawdza najpierw kod. Daj 404 i ten sam opis w treści.'),
    62: Q('B', 'Produkt usunięto na zawsze. Który kod mówi to wprost?', ['404', '410', '302', '204'], '410 Gone: był, ale już nie wróci. 404 tego nie rozstrzyga.'),
    63: Q('D', 'Klient poprosił o raport, który powstanie za 10 minut. Który kod?', ['200', '404', '500', '202'], '202 Accepted: przyjęte, jeszcze nie gotowe. W Location podaj adres do sprawdzania.'),
    64: Q('B', 'Który kod dla zbyt wielu żądań od klienta?', ['403', '429', '413', '409'], 'Dodaj Retry-After, żeby klient wiedział, ile czekać.'),
    65: Q('B', 'Która grupa kodów oznacza błąd po stronie serwera?', ['4xx', '5xx', '3xx', '1xx'], '4xx mówi klientowi: popraw żądanie. 3xx to przekierowania.'),
    66: Q('A', 'Baza padła, a Ty zwracasz 404. Czemu to szkodzi?', ['Klient uzna, że danych nie ma', 'Strona będzie wolna', 'Tomcat się wyłączy', 'Przeglądarka zablokuje całą domenę na godzinę'], 'Program klienta może usunąć swój wpis. Awaria to 500 lub 503.'),
    67: Q('A', 'Skąd przeglądarka wie, że ma pokazać obrazek, a nie tekst?', ['Z Content-Type', 'Z rozmiaru', 'Z adresu serwera', 'Z kodu odpowiedzi, bo obrazki mają inny'], 'Końcówka .png w adresie nie rozstrzyga. Ważny jest nagłówek.'),
    68: Q('D', 'Wysyłasz setHeader("X-Info", "żółw"). Co zrobi Tomcat 10.1?', ['Wyśle żółw', 'Zamieni na zolw', 'Zwróci 500', 'Pominie ten nagłówek'], 'Nagłówki są dla prostych znaków. Tekst dla człowieka daj do treści.'),
    69: Q('C', 'Które wywołanie da datę w dobrym formacie HTTP?', ['setHeader("Expires", "jutro")', 'setIntHeader("Expires", 1)', 'setDateHeader("Last-Modified", millis)', 'setHeader("Date", LocalDate.now().toString())'], 'Podajesz milisekundy od 1970 roku, a format dopisuje kontener.'),
    70: Q('D', 'Ile ciasteczek można ustawić w jednej odpowiedzi?', ['Jedno', 'Dwa', 'Żadnego', 'Wiele, każde w osobnym Set-Cookie'], 'Dlatego kontener dokłada nagłówki, a nie zastępuje. setHeader("Set-Cookie", …) skasowałby poprzednie.'),
    71: Q('A', 'Co wypisze:', ['/sklep/dzial/koszyk', '/koszyk', '/sklep/koszyk', '/sklep/dzial/buty/koszyk'], 'Adres bez ukośnika liczy się od folderu bieżącej strony, tu /sklep/dzial/.', 'import java.net.URI;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(URI.create("/sklep/dzial/buty").resolve("koszyk"));\n    }\n}'),
    72: Q('B', 'Co wypisze:', ['null', 'zly.example', '/', 'sklep.example'], 'Dwa ukośniki zaczynają nazwę innej domeny, więc to nie jest lokalny adres.', 'import java.net.URI;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(URI.create("//zly.example/a").getHost());\n    }\n}'),
    73: Q('B', 'Co wypisze:', ['true', 'false', 'wyjątek', 'null'], 'Adres zaczyna się od dwóch ukośników, więc drugi warunek go odrzuca.', PR('String target = "//zly.example";\nSystem.out.println(target.startsWith("/") && !target.startsWith("//"));')),
    74: Q('B', 'Co wypisze:', ['3', '4', '5', '2'], 'Znak ż to dwa bajty w UTF-8, a „ab” kolejne dwa.', 'import java.nio.charset.StandardCharsets;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("żab".getBytes(StandardCharsets.UTF_8).length);\n    }\n}'),
    75: Q('A', 'Co wypisze:', ['?', 'ż', 'Å¼', 'z'], 'ISO-8859-1 nie ma litery ż, więc zapisuje znak zapytania. Tej straty nie cofniesz.', 'import java.nio.charset.StandardCharsets;\n\npublic class Main {\n    public static void main(String[] args) {\n        byte[] bytes = "ż".getBytes(StandardCharsets.ISO_8859_1);\n        System.out.println(new String(bytes, StandardCharsets.UTF_8));\n    }\n}'),
    76: Q('C', 'Co wypisze:', ['a"b', 'a\\"b', 'a""b', 'a b'], 'W CSV cudzysłów wewnątrz komórki się podwaja.', PR('String cell = "a\\"b";\nSystem.out.println(cell.replace("\\"", "\\"\\""));')),
    77: Q('A', 'Co wypisze:', ['&lt;b&gt;', '<b>', '&amp;lt;b&amp;gt;', 'b'], 'Znaki < i > zamieniają się na encje, więc przeglądarka pokaże je jako tekst.', PR('System.out.println("<b>".replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"));')),
    78: Q('B', 'Co wypisze:', ['&lt;', '&amp;lt;', '<', '&'], 'Znak & zamieniono na końcu, więc zepsuł wcześniejsze &lt;. Zaczynaj od &.', PR('System.out.println("<".replace("<", "&lt;").replace("&", "&amp;"));')),
    79: Q('C', 'Co wypisze:', ['4', '40', '404', '3'], 'Dzielenie liczb całkowitych przez 100 daje grupę: 4. Warunek pasuje, więc wypisze się kod.', PR('int code = 404;\nif (code / 100 == 4) System.out.println(code);\nelse System.out.println(code / 100);')),
    80: Q('A', 'Co wypisze:', ['raport.csv', '../../raport.csv', 'csv', '/raport.csv'], 'Zostaje tekst po ostatnim ukośniku, więc nazwa nie wyjdzie z folderu.', PR('String name = "../../raport.csv";\nSystem.out.println(name.substring(name.lastIndexOf(\'/\') + 1));')),
    81: Q('A', 'Dla jakiej odpowiedzi klient nie dostanie treści, choć ją wpiszesz?', ['204 i 304', '200 i 201', '400 i 404', 'Dla każdej wysłanej przez getOutputStream()'], 'Te kody z zasady nie mają treści. Tak samo działa odpowiedź na HEAD.'),
    82: Q('C', 'Czemu ukryć treść wyjątku w odpowiedzi 500?', ['Jest za długa', 'Klient jej nie zrozumie po polsku', 'Zdradza budowę aplikacji', 'Bo kod 500 z zasady nie może mieć treści'], 'Szczegóły zapisz w dzienniku, a klientowi daj numer błędu.'),
    83: Q('D', 'Chcesz tej samej strony błędu 404 w całej aplikacji. Jak?', ['Kopiować HTML do serwletów', 'Zwracać 200', 'Napisać ją w JavaScripcie', 'Ustawić stronę błędu dla kodu i używać sendError()'], 'W osadzonym Tomcacie służy do tego ErrorPage, w WAR wpis error-page.'),
    84: Q('D', 'Nagłówki ochronne mają być w każdej odpowiedzi. Gdzie je dodać?', ['W każdym doGet()', 'W HTML', 'W main() po starcie', 'W filtrze'], 'Nowy serwlet dostanie je od razu, bez pamiętania o kopiowaniu.'),
    85: Q('B', 'Co ustawia Vary: Accept-Encoding?', ['Kompresję', 'Informację, że odpowiedź zależy od tego nagłówka', 'Język strony', 'Losową wersję strony dla każdego klienta'], 'Pośrednik nie poda wtedy wersji gzip klientowi, który jej nie rozumie.'),
    86: Q('C', 'Zwracasz JSON w getWriter() i logo w tym samym żądaniu. Co zrobić?', ['Użyć obu strumieni', 'Dodać dwa Content-Type', 'Podać adres logo w JSON-ie', 'Wysłać dwie odpowiedzi na jedno żądanie'], 'Jedno żądanie to jedna odpowiedź jednego typu. Logo klient pobierze osobno.'),
    87: Q('A', 'Co zwróci containsHeader("X") po setHeader("X", "1")?', ['true', 'false', '1', 'null, dopóki odpowiedź nie zostanie wysłana'], 'Pyta o nagłówki ustawione po stronie serwera, a nie o te od klienta.'),
    88: Q('C', 'Czym sprawdzisz nagłówki odpowiedzi w konsoli?', ['ping', 'javac', 'curl -i adres', 'java -version wpisane razem z adresem strony'], 'Opcja -i pokazuje nagłówki i treść, a -L idzie za przekierowaniami.'),
    89: Q('C', 'curl na adresie z przekierowaniem pokazuje pustkę. Czemu?', ['Serwer padł', 'Brak Javy', 'Bez -L nie idzie za Location', 'curl obsługuje tylko strony z kodem 404'], 'Zobacz curl -i: będzie tam 302 i nowy adres.'),
    90: Q('C', 'Przeglądarka ciągle pokazuje starą stronę po wdrożeniu. Co sprawdzić?', ['Port', 'Wersję Javy', 'Nagłówek Cache-Control', 'Długość nazwy klasy głównej aplikacji'], 'Zbyt długi max-age na HTML trzyma starą wersję. Długo zapisuj tylko pliki z numerem w nazwie.'),
    91: Q('A', 'Po POST zwracasz 200 ze stroną „Dziękujemy”. Klient odświeża. Co się stanie?', ['Przeglądarka zaproponuje ponowne wysłanie', 'Nic', 'Strona zniknie', 'Serwer odrzuci drugie żądanie bez Twojego kodu'], 'Zgoda oznacza drugie zamówienie. Dlatego lepsze jest 303.'),
    92: Q('B', 'Co w Springu ustawia kod, nagłówki i treść razem?', ['@Entity', 'ResponseEntity', '@Autowired', 'ApplicationContext podany do kontrolera'], 'Np. ResponseEntity.created(adres).body(produkt).'),
    93: Q('B', 'Co zrobi kontroler Springa zwracający "redirect:/koszyk"?', ['Pokaże tekst', 'Wyśle przekierowanie', 'Utworzy plik', 'Uruchomi serwlet o nazwie redirect'], 'Doda też adres aplikacji, o którym w serwlecie pamiętasz sam.'),
    94: Q('A', 'Link do pobrania faktury otwiera cudzą, gdy zmienisz numer w adresie. Co naprawić?', ['Sprawdzać na serwerze, czyja to faktura', 'Ukryć numer w CSS', 'Użyć dłuższej nazwy pliku', 'Wysyłać fakturę z kodem 201 zamiast 200'], 'Zalogowanie to za mało. Dla cudzej faktury odpowiedz 404 lub 403.'),
    95: Q('D', 'Rekrutacja: „co znaczy, że odpowiedź jest zatwierdzona?”', ['Klient ją przeczytał', 'Kod to 200', 'Test przeszedł', 'Kod i nagłówki zostały już wysłane'], 'Po tym setStatus() nie działa, a sendError() i sendRedirect() rzucają wyjątek.'),
    96: Q('A', 'Rekrutacja: „302 czy 303 po formularzu?”', ['303, bo wprost każe użyć GET', '302, bo jest szybszy', '301, bo jest na stałe', 'Żaden, po formularzu zwraca się zawsze 200'], '302 też zwykle działa. Nazwij wzorzec: Post/Redirect/Get.'),
    97: Q('A', 'Rekrutacja: „jak bezpiecznie przekierować po logowaniu?”', ['Tylko na sprawdzoną ścieżkę lokalną', 'Pod dowolny adres z parametru', 'Zawsze na 404', 'Na adres z nagłówka Referer bez sprawdzania'], 'Podaj przykład obejścia: „//zly.example”.'),
    98: Q('B', 'Rekrutacja: „jak wysłać duży plik?”', ['Wczytać do byte[]', 'Strumieniem, z małym buforem', 'Zakodować w JSON', 'Wkleić go do nagłówka Content-Disposition'], 'Files.copy(plik, response.getOutputStream()) zrobi to w jednej linii.'),
    99: Q('C', 'Rekrutacja: „setStatus() czy sendError() w API?”', ['sendError(), bo krócej', 'Oba po kolei', 'setStatus() i opis w JSON', 'Żadne, API zawsze odpowiada kodem 200'], 'sendError() da stronę HTML, której program klienta nie zrozumie.'),
    100: Q('C', 'Które zdanie podsumowuje lekcję?', ['Kolejność nie ma znaczenia', 'Kod można zmienić zawsze', 'Dane, kod, nagłówki, a treść na końcu', 'Przekierowanie wysyła od razu drugą stronę'], 'Dzięki temu błąd da czyste 500, a nie połowę strony z kodem 200.'),
  },
  grafiki: [
    { plik: 'q-powrot', pytania: [38, 39, 72, 97], svg: ['warstwy', { title: '?powrot=… Który adres przepuścić?',
      alt: '/koszyk tak. https://zly.example nie. //zly.example nie, to inna domena. /\\zly.example nie, przeglądarka zamieni ukośnik.',
      rows: [{ name: '/koszyk?x=1', desc: 'ścieżka w Twojej aplikacji', tag: 'tak', tone: 'ok' }, { name: 'https://zly.example', desc: 'od razu widać obcą domenę', tag: 'nie', tone: 'no' }, { name: '//zly.example', desc: 'dwa ukośniki: też obca domena', tag: 'nie', tone: 'no' }, { name: '/\\zly.example', desc: 'przeglądarka czyta \\ jak /', tag: 'nie', tone: 'no' }], note: 'Odrzucony adres zamień na stronę główną.' }] },
    { plik: 'q-zatwierdzenie', pytania: [14, 15, 32, 95], svg: ['osCzasu', { title: 'setStatus(500) przed wysłaniem i po nim',
      alt: 'Dobra wersja: dane, setStatus 500, wysłanie z kodem 500. Zła wersja: print, wysłanie z kodem 200, setStatus 500 bez skutku.',
      actors: ['dane najpierw', 'treść najpierw'], steps: [{ who: 0, text: 'awaria', tone: 'vio' }, { who: 1, text: 'print()', tone: 'net' }, { who: 0, text: 'kod 500', tone: 'ok' }, { who: 1, text: 'wysłane 200', tone: 'host' }, { who: 0, text: 'klient: 500', tone: 'ok' }, { who: 1, text: 'kod 500: nic', tone: 'no' }],
      note: 'Na dole klient ma już 200 i urwaną stronę.' }] },
    { plik: 'q-litera', pytania: [51, 52, 75], svg: ['warstwy', { title: 'Co widzi klient zamiast „ż”?',
      alt: 'Zapis UTF-8 i odczyt UTF-8 dają ż. Zapis UTF-8 i odczyt ISO dają Å¼, da się naprawić. Zapis ISO daje znak zapytania, litera stracona.',
      rows: [{ name: 'UTF-8 → UTF-8', desc: 'serwer i klient zgodni', tag: 'ż', tone: 'ok' }, { name: 'UTF-8 → ISO', desc: 'dobre bajty, zła informacja o kodowaniu', tag: 'Å¼', tone: 'vio' }, { name: 'ISO na serwerze', desc: 'litery nie ma w tym zestawie', tag: '? na zawsze', tone: 'no' }], note: 'setContentType("…;charset=UTF-8") przed getWriter().' }] },
    { plik: 'q-pamiec', pytania: [46, 47, 48, 90], svg: ['warstwy', { title: 'Cache-Control bez pomyłek',
      alt: 'max-age rok dla plików z numerem w nazwie, no-cache dla HTML i cennika, no-store dla danych konta.',
      rows: [{ name: 'max-age=31536000', desc: 'app.4f2a.css: nowa wersja, nowa nazwa', tag: 'nie pytaj', tone: 'ok' }, { name: 'no-cache', desc: 'strona HTML, cennik', tag: 'spytaj', tone: 'net' }, { name: 'no-store', desc: 'historia konta, faktury', tag: 'nie zapisuj', tone: 'no' }], note: '„no-cache” pozwala zapisać kopię, choć nazwa myli.' }] },
    { plik: 'q-forward', pytania: [5, 6, 20], svg: ['warstwy', { title: 'Przekierowanie i forward()',
      alt: 'Przekierowanie: dwa żądania, nowy adres w przeglądarce, dane z żądania przepadają. Forward: jedno żądanie, stary adres, te same dane.',
      rows: [{ name: 'sendRedirect()', desc: 'klient dostaje 302 i sam idzie dalej', tag: '2 żądania', tone: 'net' }, { name: 'adres w pasku', desc: 'zmienia się na nowy', tag: '/koszyk', tone: 'net' }, { name: 'forward()', desc: 'inny serwlet kończy tę samą pracę', tag: '1 żądanie', tone: 'vio' }, { name: 'adres w pasku', desc: 'zostaje stary', tag: '/kup', tone: 'vio' }], note: 'Po przekierowaniu atrybuty żądania znikają.' }] },
  ],
};
