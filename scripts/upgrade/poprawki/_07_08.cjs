// 07/08 PUT, PATCH, DELETE, HEAD, OPTIONS, TRACE w serwletach
const { imp, wciecie, main, G, GK, KL, metoda, PR, CALL, Q, SERWER, S_IMP, SE, LI, AL, MAP, LHM, AI } = require('./_07_wspolne.cjs');
const SC = 'nio.charset.StandardCharsets', CHM = 'util.concurrent.ConcurrentHashMap', CSM = 'util.concurrent.ConcurrentSkipListMap', TM = 'util.TreeMap';
const UTF = 'response.setContentType("text/plain;charset=UTF-8");\n';
const SERVICE = metoda('service', `if (request.getMethod().equals("PATCH")) doPatch(request, response);
else super.service(request, response); // GET, PUT, DELETE i reszta`, 'ServletException, IOException');
const patch = (body, r = ' throws IOException') => SERVICE + `\n\nprotected void doPatch(HttpServletRequest request, HttpServletResponse response)${r} {\n${wciecie(body, 4)}\n}`;
const BODY = `static String body(HttpServletRequest request) throws IOException {
    return new String(request.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
}

`;
const FORM = '"Content-Type", "application/x-www-form-urlencoded"';
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'W sklepie z aplikacją na telefon zmieniasz cenę, archiwizujesz produkt i podmieniasz zdjęcie. Można wysłać wszystko przez POST, ale HTTP ma na to osobne słowa: PUT, PATCH i DELETE. Dzięki nim klient wie, co może bezpiecznie powtórzyć po awarii sieci.' },
    { naglowek: 'HttpServlet a metody HTTP — tabela dyspozycji', nowyNaglowek: 'Trzy słowa do zmian', tekst: '- PUT: „ma być dokładnie tak”. Wysyłasz cały nowy stan.\n- PATCH: „zmień tylko to”. Wysyłasz sam fragment.\n- DELETE: „ma tego nie być”.\n\nDo tego HEAD pyta o nagłówki, a OPTIONS o dozwolone metody.' },
    { naglowek: 'PATCH jako gość spoza listy zaproszonych', nowyNaglowek: 'Ankieta i korektor', tekst: 'PUT jest jak oddanie nowej, całej ankiety: pustych pól nikt nie uzupełni ze starej. PATCH jest jak korektor: zmieniasz jedną kratkę, a reszta zostaje. DELETE to wrzucenie ankiety do niszczarki. Drugi raz nie ma już czego niszczyć, ale nic złego się nie dzieje.' },
    { naglowek: 'Które metody HTTP mają gotowe wsparcie', nowyNaglowek: 'PUT i PATCH na tym samym bucie', tekst: 'Klient wysyła tylko cenę. Wynik zależy od metody:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'But: kolor=zielony, cena=200. Klient wysyła cena=250',
      alt: 'Przed: kolor zielony i cena 200. PUT z samą ceną: zostaje tylko cena 250, kolor przepada. PATCH: kolor zielony i cena 250. DELETE: buta nie ma.',
      rows: [{ name: 'przed', desc: 'kolor=zielony, cena=200', tag: 'stan', tone: 'brak' }, { name: 'PUT', desc: 'cena=250', tag: 'kolor przepadł', tone: 'no' }, { name: 'PATCH', desc: 'kolor=zielony, cena=250', tag: 'tylko cena', tone: 'ok' }, { name: 'DELETE', desc: 'pod tym adresem nic nie ma', tag: 'potem 404', tone: 'vio' }], note: 'PUT zastępuje całość, więc wyślij całość.' }] } },
    { naglowek: 'PUT i DELETE — standardowe metody doXxx()', nowyNaglowek: 'Praktyka: PUT i DELETE', tekst: 'Numer buta jest w adresie, np. `/buty/7`:', kod: `@Override
protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
    int id = Integer.parseInt(request.getPathInfo().substring(1));
    String shoe = new String(request.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
    boolean created = shoes.put(id, shoe) == null;
    response.setStatus(created ? 201 : 204);        // nowy albo zastąpiony
}

@Override
protected void doDelete(HttpServletRequest request, HttpServletResponse response) throws IOException {
    int id = Integer.parseInt(request.getPathInfo().substring(1));
    if (shoes.remove(id) == null) response.sendError(404);
    else response.setStatus(204);                   // udało się, nie ma czego pokazać
}` },
    { naglowek: 'Rozwiązanie: ręczne nadpisanie service() dla PATCH', nowyNaglowek: 'Praktyka: PATCH', tekst: 'W Servlet 6.0 (Tomcat 10.1) `HttpServlet` nie zna PATCH i odpowiada 501. Dodajesz jeden warunek:', kod: `@Override
protected void service(HttpServletRequest request, HttpServletResponse response)
        throws ServletException, IOException {
    if (request.getMethod().equals("PATCH")) doPatch(request, response);
    else super.service(request, response);          // bez tego znikną GET, PUT i DELETE
}

protected void doPatch(HttpServletRequest request, HttpServletResponse response) throws IOException {
    String price = body(request);                   // tylko to, co się zmienia
    shoes.computeIfPresent(id(request), (id, shoe) -> shoe.withPrice(Integer.parseInt(price)));
}

// Servlet 6.1 (Tomcat 11) ma już doPatch(). Wtedy usuń service() i dopisz @Override.` },
    { naglowek: 'Jak dodać obsługę PATCH do istniejącego serwletu', nowyNaglowek: 'Kto odpowie na daną metodę?', tekst: 'Tak zachowuje się `HttpServlet` w Tomcacie 10.1:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Serwlet ma tylko doGet(). Przychodzi żądanie…',
      alt: 'HEAD: 200 dzięki doGet. OPTIONS: 200 i nagłówek Allow. PUT, POST, DELETE: 405. PATCH i nieznane: 501. TRACE: 405, wyłączone w Tomcacie.',
      rows: [{ name: 'HEAD', desc: 'doGet() bez wysyłania treści', tag: '200', tone: 'ok' }, { name: 'OPTIONS', desc: 'Allow: GET, HEAD, OPTIONS', tag: '200', tone: 'ok' }, { name: 'POST, PUT, DELETE', desc: 'znane, ale nienapisane', tag: '405', tone: 'vio' }, { name: 'PATCH, KOT', desc: 'HttpServlet nie zna takiego słowa', tag: '501', tone: 'no' }, { name: 'TRACE', desc: 'Tomcat blokuje domyślnie', tag: '405', tone: 'host' }], note: '405: nie tutaj. 501: w ogóle nie umiem.' }] } },
    { naglowek: 'Dlaczego PATCH nie ma wsparcia w Servlet API', nowyNaglowek: 'Co wolno powtarzać?', tekst: '- PUT: tak. Trzy razy „cena 250” to nadal 250.\n- DELETE: tak. Drugi raz dostaniesz 404, a stan się nie zmieni.\n- PATCH: zależy. „Ustaw 250” można, „dodaj 10” już nie.\n- POST: nie, chyba że niesie klucz idempotencji.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- API dla telefonu i Reacta: wszystkie metody.\n- Formularze HTML: tylko GET i POST.\n- Przeglądarka przed PUT, PATCH i DELETE na inną domenę sama wysyła OPTIONS i pyta o zgodę. To CORS.\n- Dysk w chmurze: PUT zapisuje plik pod adresem.\n- Spring: `@PutMapping`, `@PatchMapping`, `@DeleteMapping`.' },
    { naglowek: 'Pułapka: zapomniane super.service() dla pozostałych metod', nowyNaglowek: 'Pułapki', tekst: '- Brak `super.service()`: GET oddaje puste 200, więc błąd łatwo przeoczyć.\n- PUT z samą ceną kasuje resztę pól.\n- `getParameter()` w PUT i PATCH nie widzi treści formularza.\n- DELETE bez numeru nie może znaczyć „usuń wszystko”.\n- Dwie osoby edytują ten sam produkt i druga po cichu kasuje zmiany pierwszej. Pomaga `If-Match`.\n- PATCH z polem „rola” nie może zrobić z klienta administratora.' },
    { naglowek: 'Brak super.service() — zepsute pozostałe metody', nowyNaglowek: 'Źle: puste 200', tekst: 'PATCH działa, więc test PATCH przechodzi. Reszta strony jest pusta:', kod: `@Override
protected void service(HttpServletRequest request, HttpServletResponse response) throws IOException {
    if (request.getMethod().equals("PATCH")) doPatch(request, response);
    // GET, PUT, DELETE: nic się nie dzieje, klient dostaje 200 bez treści
}

protected void doPatch(HttpServletRequest request, HttpServletResponse response) {
    // klient może przysłać też pole=rola&wartosc=admin
    user.set(request.getParameter("pole"), request.getParameter("wartosc"));
}` },
    { naglowek: 'Naprawa: super.service() dla wszystkich innych metod', nowyNaglowek: 'Dobrze: reszta do rodzica, pola z listy', tekst: 'Przy okazji `Allow` mówi prawdę o PATCH:', kod: `@Override
protected void service(HttpServletRequest request, HttpServletResponse response)
        throws ServletException, IOException {
    if (request.getMethod().equals("PATCH")) doPatch(request, response);
    else super.service(request, response);
}

@Override
protected void doOptions(HttpServletRequest request, HttpServletResponse response) {
    response.setHeader("Allow", "GET, HEAD, PATCH, OPTIONS");
}

protected void doPatch(HttpServletRequest request, HttpServletResponse response) throws IOException {
    String field = request.getParameter("pole");                // z adresu: ?pole=miasto
    if (!"miasto".equals(field) && !"telefon".equals(field)) {  // tylko dozwolone pola
        response.sendError(400);
        return;
    }
    user.set(field, request.getParameter("wartosc"));
}` },
    { naglowek: 'Katalog: wysyłanie różnych metod HTTP przez HttpClient', nowyNaglowek: 'Ściąga', tekst: 'Klient w Javie i w konsoli:', kod: `HttpRequest.newBuilder(uri).GET()
HttpRequest.newBuilder(uri).POST(BodyPublishers.ofString(text))
HttpRequest.newBuilder(uri).PUT(BodyPublishers.ofString(text))
HttpRequest.newBuilder(uri).DELETE()
HttpRequest.newBuilder(uri).method("PATCH", BodyPublishers.ofString(text))
HttpRequest.newBuilder(uri).method("HEAD", BodyPublishers.noBody())

curl -X PUT -d "cena=250" http://localhost:8080/buty/7
curl -X PATCH -d "cena=250" http://localhost:8080/buty/7
curl -X DELETE http://localhost:8080/buty/7
curl -i -X OPTIONS http://localhost:8080/buty/7
curl -I http://localhost:8080/buty/7                  # HEAD

200 z treścią   201 utworzono   204 bez treści
404 nie ma      405 nie ta metoda   409 konflikt
412 stara wersja   428 podaj wersję   501 nieznana metoda` },
    { naglowek: 'Kiedy PUT, kiedy PATCH', nowyNaglowek: 'Co wybrać?', tekst: '- Klient zna adres i cały stan: PUT.\n- Zmienia jedno pole: PATCH.\n- Serwer nadaje numer: POST.\n- Usuwa: DELETE, a przy fakturach lepiej oznaczyć jako anulowane.\n- Działanie, które nie jest zapisem stanu, np. „wyślij ponownie”: POST.' },
    { naglowek: 'Podsumowanie', tekst: 'PUT zastępuje całość, PATCH zmienia fragment, DELETE usuwa. PUT i DELETE można powtarzać. PATCH w Tomcacie 10.1 wymaga własnego `service()` i `super.service()` dla reszty. Przed zmianą sprawdź numer, listę dozwolonych pól i wersję.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Napisz PUT /buty/7: pierwszy raz tworzy but i daje 201, następny zastępuje go i daje 204. Złe adresy, np. /buty/abc, to 400.', hint: 'getPathInfo() zwraca "/7". map.put() zwraca null, gdy wcześniej nic nie było.', solution: imp(...S_IMP, MAP, CSM, SC) + SERWER + CALL + BODY + KL('ShoesServlet', `final Map<Integer, String> shoes = new ConcurrentSkipListMap<>();

` + metoda('doPut', `String path = String.valueOf(request.getPathInfo());
if (!path.matches("/[1-9][0-9]{0,8}")) { // null, /abc i /0 odpadają
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
String previous = shoes.put(Integer.valueOf(path.substring(1)), body(request));
response.setStatus(previous == null ? HttpServletResponse.SC_CREATED : HttpServletResponse.SC_NO_CONTENT);`)) + main(`ShoesServlet servlet = new ShoesServlet();
try (Server server = new Server().add("/buty/*", servlet).start()) {
    System.out.println(call(server, "PUT", "/buty/7", "kalosze").statusCode()); // 201
    System.out.println(call(server, "PUT", "/buty/7", "żółte kalosze").statusCode()); // 204
    System.out.println(call(server, "PUT", "/buty/abc", "x").statusCode() + " " + call(server, "PUT", "/buty", "x").statusCode()); // 400 400
}
System.out.println(servlet.shoes); // {7=żółte kalosze}`) },
    2: { prompt: 'Napisz DELETE /buty/7. Pierwszy raz 204, potem 404. Pokaż, że mimo innego kodu stan sklepu już się nie zmienia.', hint: 'map.remove(id) zwraca null, gdy nie było czego usuwać.', solution: imp(...S_IMP, MAP, CSM) + SERWER + KL('ShoesServlet', `final Map<Integer, String> shoes = new ConcurrentSkipListMap<>(Map.of(7, "kalosze", 8, "trampki"));

` + metoda('doDelete', `if (shoes.remove(Integer.valueOf(request.getPathInfo().substring(1))) == null) {
    response.sendError(HttpServletResponse.SC_NOT_FOUND);
} else {
    response.setStatus(HttpServletResponse.SC_NO_CONTENT);
}`)) + main(`ShoesServlet servlet = new ShoesServlet();
try (Server server = new Server().add("/buty/*", servlet).start()) {
    for (int i = 1; i <= 3; i++) {
        System.out.println(server.send("DELETE", "/buty/7").statusCode() + " " + servlet.shoes);
    }
}
// 204 {8=trampki}, 404 {8=trampki}, 404 {8=trampki}. Idempotentny jest stan, a nie kod.`) },
    3: { prompt: 'Raport liczy się długo. Sprawdź, że domyślny HEAD też go liczy, a potem dopisz doHead(), które podaje rozmiar bez liczenia.', hint: 'Licznik obliczeń zwiększaj w metodzie build(). Rozmiar znasz z poprzedniego raportu.', solution: imp(...S_IMP, AI, SC) + SERWER + `static final AtomicInteger BUILDS = new AtomicInteger();

static byte[] build() {
    BUILDS.incrementAndGet(); // tu byłoby kilka minut pracy
    return "raport: 950 zł".getBytes(StandardCharsets.UTF_8);
}

` + KL('SlowServlet', metoda('doGet', `byte[] report = build();
response.setContentLength(report.length);
response.getOutputStream().write(report);`)) + KL('FastServlet', `private volatile int size = -1;

` + metoda('doGet', `byte[] report = build();
size = report.length;
response.setContentLength(size);
response.getOutputStream().write(report);`) + '\n\n' + metoda('doHead', `if (size >= 0) response.setContentLength(size); // nieznany rozmiar po prostu pomijamy`, '')) + main(`try (Server server = new Server().add("/wolny", new SlowServlet()).add("/szybki", new FastServlet()).start()) {
    for (String path : new String[]{"/wolny", "/szybki"}) {
        server.get(path);
        BUILDS.set(0);
        HttpResponse<String> head = server.send("HEAD", path);
        System.out.println(path + ": rozmiar " + head.headers().firstValueAsLong("Content-Length").orElse(-1)
                + ", treść [" + head.body() + "], obliczeń " + BUILDS);
    }
}
// oba: rozmiar 15 i pusta treść; /wolny: obliczeń 1, /szybki: obliczeń 0`) },
    4: { prompt: 'Zapytaj trzy serwlety przez OPTIONS: pusty, z doGet() i z PATCH w service(). Popraw trzeci, by Allow wymieniał też PATCH.', hint: 'Tomcat sprawdza, które metody doXxx() nadpisano. O PATCH nie wie. Nadpisz doOptions().', solution: imp(...S_IMP, SE) + SERWER + KL('EmptyServlet', '') + KL('ReadServlet', metoda('doGet', 'response.getWriter().print("ok");')) + KL('PatchServlet', patch('response.setStatus(HttpServletResponse.SC_NO_CONTENT);', '') + '\n\n' + metoda('doGet', 'response.getWriter().print("ok");')) + `static class HonestServlet extends PatchServlet {
    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response) {
        response.setHeader("Allow", "GET, HEAD, PATCH, OPTIONS");
    }
}

` + main(`try (Server server = new Server().add("/pusty", new EmptyServlet()).add("/odczyt", new ReadServlet())
        .add("/patch", new PatchServlet()).add("/uczciwy", new HonestServlet()).start()) {
    for (String path : new String[]{"/pusty", "/odczyt", "/patch", "/uczciwy"}) {
        System.out.println(path + ": " + server.send("OPTIONS", path).headers().firstValue("Allow").orElseThrow());
    }
}
// OPTIONS; GET, HEAD, OPTIONS; GET, HEAD, OPTIONS (bez PATCH, choć działa); GET, HEAD, PATCH, OPTIONS`) },
    5: { prompt: 'Wyślij PATCH do zwykłego serwletu i do serwletu z własnym service(). Porównaj kody. Sprawdź, że GET i nieznana metoda KOT nadal zachowują się normalnie.', hint: 'Zwykły HttpServlet w Tomcacie 10.1 odpowie na PATCH kodem 501.', solution: imp(...S_IMP, SE) + SERWER + KL('PlainServlet', metoda('doGet', 'response.getWriter().print("ok");')) + KL('PatchServlet', patch('response.getWriter().print("zmieniono");') + '\n\n' + metoda('doGet', 'response.getWriter().print("ok");')) + main(`try (Server server = new Server().add("/zwykly", new PlainServlet()).add("/patch", new PatchServlet()).start()) {
    for (String path : new String[]{"/zwykly", "/patch"}) {
        System.out.println(path + ": GET " + server.send("GET", path).statusCode() + ", PATCH " + server.send("PATCH", path).statusCode()
                + ", KOT " + server.send("KOT", path).statusCode() + ", POST " + server.send("POST", path).statusCode());
    }
}
// /zwykly: 200, 501, 501, 405
// /patch:  200, 200, 501, 405`) },
    6: { prompt: 'Zapomnij super.service() i zobacz ciche puste 200. Napisz test, który to wykryje: dla GET sprawdza kod i niepustą treść.', hint: 'Sam kod nie wystarczy, bo zepsuty serwlet też oddaje 200.', solution: imp(...S_IMP, SE) + SERWER + KL('BrokenServlet', metoda('service', `if (request.getMethod().equals("PATCH")) response.getWriter().print("zmieniono");
// brak else: pozostałe metody nic nie robią`) + '\n\n' + metoda('doGet', 'response.getWriter().print("kalosze");')) + KL('FixedServlet', patch('response.getWriter().print("zmieniono");') + '\n\n' + metoda('doGet', 'response.getWriter().print("kalosze");')) + `static String test(Server server, String path) throws IOException, InterruptedException {
    HttpResponse<String> get = server.send("GET", path);
    if (get.statusCode() != 200) return "BŁĄD: kod " + get.statusCode();
    if (get.body().isEmpty()) return "BŁĄD: 200, ale pusta treść";
    if (server.send("DELETE", path).statusCode() != 405) return "BŁĄD: DELETE powinno dać 405";
    return "OK";
}

` + main(`try (Server server = new Server().add("/zle", new BrokenServlet()).add("/dobrze", new FixedServlet()).start()) {
    System.out.println("/zle: " + test(server, "/zle")); // BŁĄD: 200, ale pusta treść
    System.out.println("/dobrze: " + test(server, "/dobrze")); // OK
}`) },
    7: { prompt: 'But ma kolor i cenę. Wyślij samo „cena=250” przez PUT i przez PATCH. Pokaż stan po każdym i uzasadnij różnicę.', hint: 'Treść „a=1&b=2” zamień na mapę. PUT podmienia mapę, PATCH robi putAll().', solution: imp(...S_IMP, SE, MAP, TM, SC) + SERWER + CALL + BODY + `static Map<String, String> parse(String text) {
    Map<String, String> result = new TreeMap<>();
    for (String pair : text.split("&")) result.put(pair.split("=")[0], pair.split("=")[1]);
    return result;
}

` + KL('ShoeServlet', `private volatile Map<String, String> shoe = parse("kolor=zielony&cena=200");

` + patch(`Map<String, String> changed = new TreeMap<>(shoe); // kopia, bo ktoś może właśnie czytać starą
changed.putAll(parse(body(request)));
shoe = changed;`) + '\n\n' + metoda('doPut', 'shoe = parse(body(request)); // cały nowy stan') + '\n\n' + metoda('doGet', 'response.getWriter().print(shoe);')) + main(`for (String method : new String[]{"PUT", "PATCH"}) {
    try (Server server = new Server().add("/but", new ShoeServlet()).start()) {
        call(server, method, "/but", "cena=250");
        System.out.println(method + ": " + server.get("/but"));
    }
}
// PUT: {cena=250}, bo klient powiedział „ma być dokładnie tak”
// PATCH: {cena=250, kolor=zielony}`) },
    8: { prompt: 'Nie pozwól usunąć produktu, który jest w nieopłaconym zamówieniu: 409 z wyjaśnieniem. Wolny produkt usuń z 204, nieznany to 404.', hint: 'Kolejność: czy istnieje, czy jest używany, usunięcie.', solution: imp(...S_IMP, MAP, CHM, 'util.Set') + SERWER + KL('ProductServlet', `private final Map<Integer, String> products = new ConcurrentHashMap<>(Map.of(7, "kalosze", 8, "trampki"));
private final Set<Integer> ordered = Set.of(7);

` + metoda('doDelete', `int id = Integer.parseInt(request.getPathInfo().substring(1));
if (!products.containsKey(id)) {
    response.sendError(HttpServletResponse.SC_NOT_FOUND);
} else if (ordered.contains(id)) {
    response.setStatus(HttpServletResponse.SC_CONFLICT);
    ${UTF.trim()}
    response.getWriter().print("Produkt czeka w zamówieniu");
} else {
    products.remove(id);
    response.setStatus(HttpServletResponse.SC_NO_CONTENT);
}`)) + main(`try (Server server = new Server().add("/produkty/*", new ProductServlet()).start()) {
    for (int id : new int[]{7, 8, 99}) {
        HttpResponse<String> response = server.send("DELETE", "/produkty/" + id);
        System.out.println(id + ": " + response.statusCode() + (response.statusCode() == 409 ? " " + response.body() : ""));
    }
}
// 7: 409 Produkt czeka w zamówieniu, 8: 204, 99: 404. W bazie dopilnuje tego też klucz obcy.`) },
    9: { prompt: 'Wyślij formularz przez PUT i pokaż, że getParameter() daje null. Napraw na dwa sposoby: własny odczyt treści i ustawienie Tomcata.', hint: 'connector.setParseBodyMethods("POST,PUT,PATCH").', solution: imp(...S_IMP, SC, 'net.URLDecoder') + SERWER + CALL + BODY + KL('PriceServlet', metoda('doPut', `String price = request.getParameter("cena");
String rest = body(request); // pełne tylko wtedy, gdy Tomcat nie rozłożył formularza
if (price == null && rest.startsWith("cena=")) {
    price = "własny odczyt " + URLDecoder.decode(rest.substring(5), StandardCharsets.UTF_8);
}
` + UTF + 'response.getWriter().print(price);')) + main(`try (Server server = new Server().add("/but", new PriceServlet()).start()) {
    System.out.println(call(server, "PUT", "/but", "cena=250", ${FORM}).body()); // własny odczyt 250
}
try (Server server = new Server().add("/but", new PriceServlet())) {
    server.tomcat.getConnector().setParseBodyMethods("POST,PUT,PATCH");
    server.start();
    System.out.println(call(server, "PUT", "/but", "cena=250", ${FORM}).body()); // 250, prosto z getParameter()
}
// W Springu to samo robi FormContentFilter. W API zwykle wysyła się JSON i problemu nie ma.`) },
    10: { prompt: 'Zbuduj tabelę: dla serwletu z doGet(), serwletu z doGet() i doDelete() oraz pustego wypisz kody ośmiu metod. Wyjaśnij 405 i 501.', hint: 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS, KOT przez server.send().', solution: imp(...S_IMP) + SERWER + KL('EmptyServlet', '') + `static class ReadServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("ok");
    }
}

static class DeleteServlet extends ReadServlet {
    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) {
        response.setStatus(HttpServletResponse.SC_NO_CONTENT);
    }
}

` + main(`String[] methods = {"GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "KOT"};
System.out.println("         " + String.join(" ", methods));
try (Server server = new Server().add("/pusty", new EmptyServlet()).add("/odczyt", new ReadServlet()).add("/usuwa", new DeleteServlet()).start()) {
    for (String path : new String[]{"/pusty", "/odczyt", "/usuwa"}) {
        StringBuilder row = new StringBuilder(String.format("%-8s", path));
        for (String method : methods) row.append(String.format(" %" + method.length() + "d", server.send(method, path).statusCode()));
        System.out.println(row);
    }
}
// 405: HttpServlet zna metodę, ale tu jej nie napisano. 501: w ogóle jej nie zna (PATCH, KOT).
// OPTIONS działa zawsze, a HEAD razem z GET.`) },
    11: { prompt: 'W PATCH odróżnij trzy przypadki: pole podane (zmień), pole puste „opis=” (usuń) i pola brak (zostaw).', hint: 'request.getParameterMap() z danymi w adresie: containsKey() odróżnia brak od pustego.', solution: imp(...S_IMP, SE, MAP, TM, LI) + SERWER + KL('ShoeServlet', `private Map<String, String> shoe = new TreeMap<>(Map.of("nazwa", "kalosze", "opis", "na deszcz", "kolor", "zielony"));

` + patch(`synchronized (this) {
    for (String field : List.of("opis", "kolor")) {
        String value = request.getParameter(field);
        if (value == null) continue; // klient o tym polu nic nie mówi
        if (value.isEmpty()) shoe.remove(field); // świadome usunięcie
        else shoe.put(field, value);
    }
    response.getWriter().print(shoe);
}`)) + main(`try (Server server = new Server().add("/but", new ShoeServlet()).start()) {
    System.out.println(server.send("PATCH", "/but?kolor=czarny").body()); // {kolor=czarny, nazwa=kalosze, opis=na deszcz}
    System.out.println(server.send("PATCH", "/but?opis=").body()); // {kolor=czarny, nazwa=kalosze}
    System.out.println(server.send("PATCH", "/but").body()); // bez zmian
}
// W JSON Merge Patch tak samo: "opis": null usuwa, a brak pola nic nie zmienia.`) },
    12: { prompt: 'Klient zmienia swój profil przez PATCH. Pozwól na miasto i telefon, a próbę zmiany pola „rola” odrzuć w całości z kodem 400.', hint: 'Najpierw sprawdź wszystkie nazwy, a dopiero potem zapisuj.', solution: imp(...S_IMP, SE, MAP, TM, 'util.Set') + SERWER + KL('ProfileServlet', `private static final Set<String> EDITABLE = Set.of("miasto", "telefon");
final Map<String, String> profile = new TreeMap<>(Map.of("miasto", "Gdynia", "rola", "klient"));

` + patch(`Set<String> fields = request.getParameterMap().keySet();
if (fields.isEmpty() || !EDITABLE.containsAll(fields)) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST); // nic nie zapisano
    return;
}
synchronized (profile) {
    for (String field : fields) profile.put(field, request.getParameter(field));
}
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`)) + main(`ProfileServlet servlet = new ProfileServlet();
try (Server server = new Server().add("/profil", servlet).start()) {
    for (String query : new String[]{"?miasto=Sopot", "?miasto=Hel&rola=admin", ""}) {
        System.out.println(server.send("PATCH", "/profil" + query).statusCode() + " " + servlet.profile);
    }
}
// 204 {miasto=Sopot, rola=klient}
// 400 {miasto=Sopot, rola=klient}: odrzucone w całości, miasto też zostało
// 400. Ten atak nazywa się mass assignment.`) },
    13: { prompt: 'Zmierz czas każdej metody w service() i policz wywołania osobno dla GET, PUT itd. Licznik ma działać także po wyjątku.', hint: 'try { super.service(…) } finally { … }. LongAdder w mapie przez computeIfAbsent().', solution: imp(...S_IMP, SE, MAP, CSM, 'util.concurrent.atomic.LongAdder') + SERWER + KL('MeasuredServlet', `final Map<String, LongAdder> calls = new ConcurrentSkipListMap<>();
final LongAdder nanos = new LongAdder();

` + metoda('service', `long start = System.nanoTime();
try {
    super.service(request, response);
} finally { // także po wyjątku
    nanos.add(System.nanoTime() - start);
    calls.computeIfAbsent(request.getMethod(), method -> new LongAdder()).increment();
}`, 'ServletException, IOException') + '\n\n' + metoda('doGet', 'response.getWriter().print("ok");') + '\n\n' + metoda('doPut', 'throw new IllegalStateException("awaria");', '')) + main(`MeasuredServlet servlet = new MeasuredServlet();
try (Server server = new Server().add("/x", servlet).start()) {
    server.send("GET", "/x");
    server.send("GET", "/x");
    System.out.println("PUT: " + server.send("PUT", "/x").statusCode()); // 500
    server.send("DELETE", "/x");
}
System.out.println(servlet.calls + ", czas zmierzony: " + (servlet.nanos.sum() > 0)); // {DELETE=1, GET=2, PUT=1}, true
// Nazw metod od klienta nie licz bez ograniczeń: KOT1, KOT2… rozdmuchają mapę.`) },
    14: { prompt: 'Stara zapora przepuszcza tylko GET i POST. Pozwól wysłać POST z nagłówkiem X-HTTP-Method-Override, ale tylko dla PUT, PATCH i DELETE.', hint: 'HttpServletRequestWrapper z nadpisanym getMethod() przekaż do super.service().', solution: imp(...S_IMP, SE, 'jakarta.servlet.http.HttpServletRequestWrapper', 'util.Set') + SERWER + CALL + KL('OverrideServlet', `private static final Set<String> ALLOWED = Set.of("PUT", "PATCH", "DELETE");

` + metoda('service', `String wanted = request.getHeader("X-HTTP-Method-Override");
if (request.getMethod().equals("POST") && wanted != null) {
    if (!ALLOWED.contains(wanted)) {
        response.sendError(HttpServletResponse.SC_BAD_REQUEST);
        return;
    }
    super.service(new HttpServletRequestWrapper(request) {
        @Override
        public String getMethod() {
            return wanted;
        }
    }, response);
    return;
}
super.service(request, response);`, 'ServletException, IOException') + '\n\n' + metoda('doDelete', 'response.getWriter().print("usunieto, metoda " + request.getMethod());') + '\n\n' + metoda('doPost', 'response.getWriter().print("zwykly POST");')) + main(`try (Server server = new Server().add("/buty", new OverrideServlet()).start()) {
    System.out.println(call(server, "POST", "/buty", "").body()); // zwykly POST
    System.out.println(call(server, "POST", "/buty", "", "X-HTTP-Method-Override", "DELETE").body()); // usunieto, metoda DELETE
    System.out.println(call(server, "POST", "/buty", "", "X-HTTP-Method-Override", "KOT").statusCode()); // 400
    System.out.println(call(server, "GET", "/buty", "", "X-HTTP-Method-Override", "DELETE").statusCode()); // 405: z GET nie zrobimy DELETE
}
// Spring ma do tego HiddenHttpMethodFilter z ukrytym polem _method.`) },
    15: { prompt: 'Sprawdź, co robi TRACE domyślnie i po włączeniu setAllowTrace(true). Wyślij nagłówek X-Tajny i zobacz, czy wraca.', hint: 'TRACE odsyła otrzymane żądanie. Ta diagnostyka bywa groźna, więc zostaw ją wyłączoną.', solution: imp(...S_IMP) + SERWER + CALL + KL('PageServlet', metoda('doGet', 'response.getWriter().print("ok");')) + main(`for (boolean enabled : new boolean[]{false, true}) {
    try (Server server = new Server().add("/x", new PageServlet())) {
        server.tomcat.getConnector().setAllowTrace(enabled);
        server.start();
        HttpResponse<String> response = call(server, "TRACE", "/x", "", "X-Tajny", "kot");
        System.out.println("włączony " + enabled + ": " + response.statusCode() + ", nagłówek wrócił: "
                + response.body().toLowerCase(java.util.Locale.ROOT).contains("x-tajny: kot"));
    }
}
// włączony false: 405, false; włączony true: 200, true
// Dawny atak XST wyciągał tak ciasteczka. Dziś przeglądarki blokują TRACE, a HttpServlet pomija Cookie.`) },
    16: { prompt: 'Dwie osoby edytują ten sam opis. Wymagaj If-Match z wersją: brak to 428, stara wersja to 412. Pokaż, że zmiana pierwszej osoby nie ginie.', hint: 'GET oddaje ETag: "1". PUT porównuje If-Match, zapisuje i podnosi wersję, wszystko w synchronized.', solution: imp(...S_IMP, SC) + SERWER + CALL + BODY + KL('DescriptionServlet', `private String text = "kalosze";
private int version = 1;

` + metoda('doGet', `synchronized (this) {
    response.setHeader("ETag", "\\"" + version + "\\"");
    response.getWriter().print(text);
}`) + '\n\n' + metoda('doPut', `String expected = request.getHeader("If-Match"), newText = body(request);
if (expected == null) {
    response.sendError(428); // Precondition Required
    return;
}
synchronized (this) { // sprawdzenie i zapis razem
    if (!expected.equals("\\"" + version + "\\"")) {
        response.sendError(HttpServletResponse.SC_PRECONDITION_FAILED);
        return;
    }
    text = newText;
    version++;
    response.setHeader("ETag", "\\"" + version + "\\"");
}
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`)) + main(`try (Server server = new Server().add("/opis", new DescriptionServlet()).start()) {
    String seenByAla = server.send("GET", "/opis").headers().firstValue("ETag").orElseThrow();
    String seenByOlek = server.send("GET", "/opis").headers().firstValue("ETag").orElseThrow();
    System.out.println("Ala: " + call(server, "PUT", "/opis", "kalosze zielone", "If-Match", seenByAla).statusCode()); // 204
    System.out.println("Olek: " + call(server, "PUT", "/opis", "kalosze tanie", "If-Match", seenByOlek).statusCode()); // 412
    System.out.println("bez wersji: " + call(server, "PUT", "/opis", "x").statusCode()); // 428
    System.out.println("zostało: " + server.get("/opis")); // kalosze zielone
}
// Olek pobiera nową wersję, łączy zmiany i wysyła jeszcze raz.`) },
    17: { prompt: 'Zarezerwuj nazwę sklepu przez PUT /sklepy/kot tylko wtedy, gdy jest wolna: If-None-Match: *. Dziesięć osób próbuje naraz.', hint: 'map.putIfAbsent() zwraca null tylko pierwszemu. Pozostali dostają 412.', solution: imp(...S_IMP, SC, MAP, CHM, LI, AL, 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.Future', TM) + SERWER + CALL + BODY + KL('ShopNameServlet', `private final Map<String, String> owners = new ConcurrentHashMap<>();

` + metoda('doPut', `String name = request.getPathInfo().substring(1), owner = body(request);
if ("*".equals(request.getHeader("If-None-Match"))) { // „tylko jeśli jeszcze nie istnieje”
    boolean first = owners.putIfAbsent(name, owner) == null;
    response.setStatus(first ? HttpServletResponse.SC_CREATED : HttpServletResponse.SC_PRECONDITION_FAILED);
    return;
}
response.setStatus(owners.put(name, owner) == null ? HttpServletResponse.SC_CREATED : HttpServletResponse.SC_NO_CONTENT);`)) + main(`Map<Integer, Integer> codes = new TreeMap<>();
try (Server server = new Server().add("/sklepy/*", new ShopNameServlet()).start(); ExecutorService people = Executors.newFixedThreadPool(10)) {
    List<Future<Integer>> results = new ArrayList<>();
    for (int i = 0; i < 10; i++) {
        String owner = "osoba" + i;
        results.add(people.submit(() -> call(server, "PUT", "/sklepy/kot", owner, "If-None-Match", "*").statusCode()));
    }
    for (Future<Integer> result : results) codes.merge(result.get(), 1, Integer::sum);
}
System.out.println(codes); // {201=1, 412=9}`) },
    18: { prompt: 'Porównaj dwa polecenia PATCH: „ustaw cenę 250” i „podnieś cenę o 10”. Wyślij każde trzy razy. Zabezpiecz drugie kluczem X-Klucz.', hint: 'Zbiór użytych kluczy. Set.add() zwraca false przy powtórce.', solution: imp(...S_IMP, SE, CHM, 'util.Set') + SERWER + CALL + KL('PriceServlet', `private int price = 200;
private final Set<String> used = ConcurrentHashMap.newKeySet();

` + patch(`synchronized (this) {
    String set = request.getParameter("ustaw"), add = request.getParameter("dodaj"), key = request.getHeader("X-Klucz");
    if (set != null) price = Integer.parseInt(set);
    else if (add != null && (key == null || used.add(key))) price += Integer.parseInt(add);
    response.getWriter().print(price);
}`)) + `static String threeTimes(String query, String... headers) throws Exception {
    String last = "";
    try (Server server = new Server().add("/cena", new PriceServlet()).start()) {
        for (int i = 0; i < 3; i++) last = call(server, "PATCH", "/cena" + query, "", headers).body();
    }
    return last;
}

` + main(`System.out.println("ustaw 250: " + threeTimes("?ustaw=250")); // 250
System.out.println("dodaj 10: " + threeTimes("?dodaj=10")); // 230, choć klient chciał 210
System.out.println("dodaj 10 z kluczem: " + threeTimes("?dodaj=10", "X-Klucz", "k1")); // 210`) },
    19: { prompt: 'Strona z https://panel.example chce wysłać DELETE do Twojego API. Obsłuż zapytanie wstępne OPTIONS i nagłówki CORS tylko dla tej domeny.', hint: 'Origin i Access-Control-Request-Method przysyła przeglądarka. Odpowiedz Access-Control-Allow-Origin, -Methods i Vary: Origin.', solution: imp(...S_IMP, 'util.Set') + SERWER + CALL + KL('ApiServlet', `private static final Set<String> FRIENDS = Set.of("https://panel.example");

private static void cors(HttpServletRequest request, HttpServletResponse response) {
    response.addHeader("Vary", "Origin"); // odpowiedź zależy od pytającego
    String origin = request.getHeader("Origin");
    if (origin != null && FRIENDS.contains(origin)) response.setHeader("Access-Control-Allow-Origin", origin);
}

` + metoda('doOptions', `cors(request, response);
response.setHeader("Allow", "DELETE, OPTIONS");
response.setHeader("Access-Control-Allow-Methods", "DELETE");
response.setHeader("Access-Control-Max-Age", "600"); // przez 10 minut nie pytaj ponownie
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`, '') + '\n\n' + metoda('doDelete', `cors(request, response); // przy właściwym żądaniu też
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`, '')) + `static boolean browserAllows(Server server, String origin) throws IOException, InterruptedException {
    HttpResponse<String> answer = call(server, "OPTIONS", "/buty", "", "Origin", origin, "Access-Control-Request-Method", "DELETE");
    return answer.headers().firstValue("Access-Control-Allow-Origin").orElse("").equals(origin)
            && answer.headers().firstValue("Access-Control-Allow-Methods").orElse("").contains("DELETE");
}

` + main(`try (Server server = new Server().add("/buty", new ApiServlet()).start()) {
    System.out.println("panel: " + browserAllows(server, "https://panel.example")); // true
    System.out.println("obca: " + browserAllows(server, "https://zly.example")); // false
    System.out.println("curl z obcej domeny: " + call(server, "DELETE", "/buty", "", "Origin", "https://zly.example").statusCode()); // 204!
}
// CORS pilnuje przeglądarka. Uprawnienia serwer musi sprawdzić sam.`) },
    20: { prompt: 'DELETE ma tylko archiwizować: potem GET daje 410, lista pomija produkt, a POST /produkty/7/przywroc go przywraca.', hint: 'Zbiór numerów archived. Ścieżkę podziel przez split("/").', solution: imp(...S_IMP, MAP, TM, 'util.Set', 'util.TreeSet') + SERWER + KL('ArchiveServlet', `private final Map<Integer, String> products = new TreeMap<>(Map.of(7, "kalosze", 8, "trampki"));
private final Set<Integer> archived = new TreeSet<>();

` + metoda('doGet', `synchronized (this) {
    if (request.getPathInfo() == null) {
        Map<Integer, String> visible = new TreeMap<>(products);
        visible.keySet().removeAll(archived);
        response.getWriter().print(visible);
        return;
    }
    int id = Integer.parseInt(request.getPathInfo().substring(1));
    if (!products.containsKey(id)) response.sendError(HttpServletResponse.SC_NOT_FOUND);
    else if (archived.contains(id)) response.sendError(HttpServletResponse.SC_GONE);
    else response.getWriter().print(products.get(id));
}`) + '\n\n' + metoda('doDelete', `synchronized (this) {
    int id = Integer.parseInt(request.getPathInfo().substring(1));
    if (products.containsKey(id) && archived.add(id)) response.setStatus(HttpServletResponse.SC_NO_CONTENT);
    else response.sendError(HttpServletResponse.SC_NOT_FOUND);
}`) + '\n\n' + metoda('doPost', `String[] parts = request.getPathInfo().split("/"); // "", "7", "przywroc"
synchronized (this) {
    if (parts.length != 3 || !parts[2].equals("przywroc") || !archived.remove(Integer.valueOf(parts[1]))) {
        response.sendError(HttpServletResponse.SC_NOT_FOUND);
    }
}`)) + main(`try (Server server = new Server().add("/produkty/*", new ArchiveServlet()).start()) {
    System.out.println("usuń: " + server.send("DELETE", "/produkty/7").statusCode() + ", lista " + server.get("/produkty")); // 204, {8=trampki}
    System.out.println("odczyt: " + server.send("GET", "/produkty/7").statusCode()); // 410
    System.out.println("przywróć: " + server.send("POST", "/produkty/7/przywroc").statusCode()); // 200
    System.out.println("lista " + server.get("/produkty")); // {7=kalosze, 8=trampki}
}
// Dane osobowe na żądanie klienta trzeba usunąć naprawdę, archiwum tu nie wystarczy.`) },
    21: { prompt: 'Program klienta zgubił numer i wysłał DELETE /buty zamiast DELETE /buty/7. Zadbaj, by sklep nie zniknął. Kosz /koszyk można opróżnić, ale z potwierdzeniem.', hint: 'Bez numeru zwróć 405 z Allow. W koszyku wymagaj ?wszystko=tak.', solution: imp(...S_IMP, LI, 'util.concurrent.CopyOnWriteArrayList') + SERWER + KL('ShoesServlet', `final List<String> shoes = new CopyOnWriteArrayList<>(List.of("kalosze", "trampki"));

` + metoda('doDelete', `if (request.getPathInfo() == null || request.getPathInfo().equals("/")) {
    response.setHeader("Allow", "GET, HEAD, POST, OPTIONS"); // to może cała lista
    response.sendError(HttpServletResponse.SC_METHOD_NOT_ALLOWED);
    return;
}
shoes.remove(request.getPathInfo().substring(1));
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`)) + KL('CartServlet', `final List<String> cart = new CopyOnWriteArrayList<>(List.of("kalosze"));

` + metoda('doDelete', `if (!"tak".equals(request.getParameter("wszystko"))) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
cart.clear();
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`)) + main(`ShoesServlet shoes = new ShoesServlet();
CartServlet cart = new CartServlet();
try (Server server = new Server().add("/buty/*", shoes).add("/koszyk", cart).start()) {
    System.out.println(server.send("DELETE", "/buty").statusCode() + " " + shoes.shoes); // 405 [kalosze, trampki]
    System.out.println(server.send("DELETE", "/buty/trampki").statusCode() + " " + shoes.shoes); // 204 [kalosze]
    System.out.println(server.send("DELETE", "/koszyk").statusCode() + " " + cart.cart); // 400 [kalosze]
    System.out.println(server.send("DELETE", "/koszyk?wszystko=tak").statusCode() + " " + cart.cart); // 204 []
}`) },
    22: { prompt: 'PATCH /ceny przyjmuje paczkę „7=250” po jednej linii. Zmień wszystko albo nic: przy błędzie podaj numer linii i zostaw stare ceny.', hint: 'Pracuj na kopii mapy. Podmień ją dopiero po sprawdzeniu ostatniej linii.', solution: imp(...S_IMP, SE, MAP, TM, SC, LI) + SERWER + CALL + BODY + KL('PricesServlet', `private Map<Integer, Integer> prices = new TreeMap<>(Map.of(7, 200, 8, 120));

` + patch(`List<String> lines = body(request).lines().toList();
${UTF.trim()}
synchronized (this) {
    Map<Integer, Integer> copy = new TreeMap<>(prices);
    for (int i = 0; i < lines.size(); i++) {
        String line = lines.get(i);
        if (!line.matches("[0-9]{1,6}=[1-9][0-9]{0,6}") || !copy.containsKey(Integer.valueOf(line.split("=")[0]))) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().print("błąd w linii " + (i + 1) + ", nic nie zmieniono: " + prices);
            return;
        }
        copy.put(Integer.valueOf(line.split("=")[0]), Integer.valueOf(line.split("=")[1]));
    }
    prices = copy; // dopiero teraz zmiana jest widoczna
    response.getWriter().print(prices);
}`)) + main(`try (Server server = new Server().add("/ceny", new PricesServlet()).start()) {
    for (String body : new String[]{"7=250\\n8=130", "7=300\\n99=10", "7=300\\n8=-5"}) {
        HttpResponse<String> response = call(server, "PATCH", "/ceny", body);
        System.out.println(response.statusCode() + " " + response.body());
    }
}
// 200 {7=250, 8=130}
// 400 błąd w linii 2, nic nie zmieniono: {7=250, 8=130} (dwa razy). W bazie robi to transakcja.`) },
    23: { prompt: 'Sto osób naraz wysyła PATCH „+1 polubienie”. Policz wynik z get() i put() oraz z merge(). Wyjaśnij straty.', hint: 'Między odczytem a zapisem dodaj Thread.yield(). merge() w ConcurrentHashMap robi całość jednym ruchem.', solution: imp(...S_IMP, SE, MAP, CHM, 'util.concurrent.ExecutorService', 'util.concurrent.Executors') + SERWER + KL('LikesServlet', `final Map<String, Integer> likes = new ConcurrentHashMap<>(Map.of("zle", 0, "dobrze", 0));

` + patch(`String kind = request.getParameter("jak");
if (kind.equals("dobrze")) {
    likes.merge(kind, 1, Integer::sum); // odczyt i zapis jako jedna czynność
} else {
    int current = likes.get(kind);
    Thread.yield(); // ktoś inny czyta teraz tę samą liczbę
    likes.put(kind, current + 1);
}`, '')) + main(`LikesServlet servlet = new LikesServlet();
try (Server server = new Server().add("/polub", servlet).start()) {
    for (String kind : new String[]{"zle", "dobrze"}) {
        try (ExecutorService people = Executors.newFixedThreadPool(20)) {
            for (int i = 0; i < 100; i++) people.submit(() -> server.send("PATCH", "/polub?jak=" + kind));
        } // czeka na wszystkich
    }
}
System.out.println("dobrze: " + servlet.likes.get("dobrze")); // 100
System.out.println("źle, najwyżej 100: " + (servlet.likes.get("zle") <= 100)); // true, zwykle mniej niż 100`) },
    24: { prompt: 'Napisz klienta, który po 405 czyta Allow, a po 501 mówi „serwer nie zna metody”. Sprawdź też „delete” małymi literami.', hint: 'Nazwy metod rozróżniają wielkość liter. HttpClient ich nie poprawi. 405 bez Allow też się zdarza.', solution: imp(...S_IMP) + SERWER + KL('ReadServlet', metoda('doGet', 'response.getWriter().print("ok");')) + `static String explain(Server server, String method) throws IOException, InterruptedException {
    int code = server.send(method, "/buty").statusCode();
    return switch (code) {
        case 405 -> "405, można: " + server.send("OPTIONS", "/buty").headers().firstValue("Allow").orElse("brak danych");
        case 501 -> "501, serwer nie zna metody " + method;
        default -> String.valueOf(code);
    };
}

` + main(`try (Server server = new Server().add("/buty", new ReadServlet()).start()) {
    for (String method : new String[]{"GET", "DELETE", "delete", "PATCH"}) {
        System.out.println(method + ": " + explain(server, method));
    }
}
// GET: 200; DELETE: 405, można: GET, HEAD, OPTIONS
// delete: 501 (małe litery to inne słowo); PATCH: 501`) },
    25: { prompt: 'Zrób klasę bazową RestServlet: zna PATCH, domyślnie odpowiada na niego 405 i sama dopisuje PATCH do Allow, gdy podklasa go obsługuje.', hint: 'Metoda supportsPatch() albo sprawdzenie, czy podklasa nadpisała doPatch(). Wybierz prostsze.', solution: imp(...S_IMP, SE) + SERWER + `abstract static class RestServlet extends HttpServlet {
    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        if (request.getMethod().equals("PATCH")) doPatch(request, response);
        else super.service(request, response);
    }

    protected void doPatch(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.sendError(HttpServletResponse.SC_METHOD_NOT_ALLOWED); // znamy, ale tu nie wolno
    }

    protected boolean supportsPatch() {
        return false;
    }

    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        super.doOptions(request, response);
        if (supportsPatch()) response.setHeader("Allow", response.getHeader("Allow") + ", PATCH");
    }
}

static class ReadServlet extends RestServlet {
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.getWriter().print("ok");
    }
}

static class PriceServlet extends ReadServlet {
    @Override
    protected boolean supportsPatch() {
        return true;
    }

    @Override
    protected void doPatch(HttpServletRequest request, HttpServletResponse response) {
        response.setStatus(HttpServletResponse.SC_NO_CONTENT);
    }
}

` + main(`try (Server server = new Server().add("/odczyt", new ReadServlet()).add("/cena", new PriceServlet()).start()) {
    for (String path : new String[]{"/odczyt", "/cena"}) {
        System.out.println(path + ": PATCH " + server.send("PATCH", path).statusCode() + ", Allow: "
                + server.send("OPTIONS", path).headers().firstValue("Allow").orElseThrow());
    }
}
// /odczyt: PATCH 405, Allow: GET, HEAD, OPTIONS
// /cena: PATCH 204, Allow: GET, HEAD, OPTIONS, PATCH`) },
    26: { prompt: 'PUT /zdjecia/kot.png zapisuje plik. Najpierw plik tymczasowy, potem podmiana. Limit 1000 bajtów daje 413, a dziwna nazwa 400.', hint: 'Files.createTempFile() w tym samym folderze i Files.move() z REPLACE_EXISTING. Czytaj najwyżej limit + 1 bajtów przez readNBytes().', solution: imp(...S_IMP, 'nio.file.StandardCopyOption') + SERWER + CALL + KL('PhotoServlet', `private static final int LIMIT = 1000;
private final transient Path photos;

PhotoServlet(Path photos) {
    this.photos = photos;
}

` + metoda('doPut', `String name = String.valueOf(request.getPathInfo()).substring(1);
if (!name.matches("[a-z0-9-]{1,40}\\\\.png")) { // bez ukośników i kropek na początku
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
byte[] data = request.getInputStream().readNBytes(LIMIT + 1); // nie wczytujemy gigabajtów
if (data.length > LIMIT) {
    response.sendError(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
    return;
}
boolean existed = Files.exists(photos.resolve(name));
Path temporary = Files.createTempFile(photos, "nowe", ".tmp");
Files.write(temporary, data);
Files.move(temporary, photos.resolve(name), StandardCopyOption.REPLACE_EXISTING); // nikt nie zobaczy połowy zdjęcia
response.setStatus(existed ? HttpServletResponse.SC_NO_CONTENT : HttpServletResponse.SC_CREATED);`)) + main(`Path photos = Files.createTempDirectory("zdjecia");
try (Server server = new Server().add("/zdjecia/*", new PhotoServlet(photos)).start()) {
    System.out.println(call(server, "PUT", "/zdjecia/kot.png", "stare").statusCode()); // 201
    System.out.println(call(server, "PUT", "/zdjecia/kot.png", "nowe").statusCode()); // 204
    System.out.println(call(server, "PUT", "/zdjecia/duzy.png", "a".repeat(5000)).statusCode()); // 413
    System.out.println(call(server, "PUT", "/zdjecia/kot.jsp", "x").statusCode()); // 400
    System.out.println(Files.readString(photos.resolve("kot.png"))); // nowe
}
try (Stream<Path> files = Files.list(photos)) {
    for (Path file : files.toList()) Files.delete(file);
}
Files.delete(photos);`) },
    27: { prompt: 'Koszyk: PUT /koszyk/kalosze z liczbą ustawia ilość (0 usuwa), a POST dodaje sztukę. Wyślij każde dwa razy i porównaj.', hint: 'PUT: cart.put(nazwa, ilość). POST: cart.merge(nazwa, 1, Integer::sum).', solution: imp(...S_IMP, SC, MAP, CSM) + SERWER + CALL + BODY + KL('CartServlet', `final Map<String, Integer> cart = new ConcurrentSkipListMap<>();

` + metoda('doPut', `String count = body(request), product = request.getPathInfo().substring(1);
if (!count.matches("[0-9]{1,2}")) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
if (Integer.parseInt(count) == 0) cart.remove(product);
else cart.put(product, Integer.valueOf(count));`) + '\n\n' + metoda('doPost', 'cart.merge(request.getPathInfo().substring(1), 1, Integer::sum);', '')) + main(`CartServlet servlet = new CartServlet();
try (Server server = new Server().add("/koszyk/*", servlet).start()) {
    for (int i = 0; i < 2; i++) call(server, "PUT", "/koszyk/kalosze", "3");
    System.out.println("dwa razy PUT 3: " + servlet.cart); // {kalosze=3}
    for (int i = 0; i < 2; i++) server.send("POST", "/koszyk/kalosze");
    System.out.println("dwa razy POST: " + servlet.cart); // {kalosze=5}
    System.out.println("PUT -1: " + call(server, "PUT", "/koszyk/kalosze", "-1").statusCode()); // 400
    call(server, "PUT", "/koszyk/kalosze", "0");
    System.out.println("PUT 0: " + servlet.cart); // {}
}`) },
    28: { prompt: 'Wyślij PATCH starym HttpURLConnection i nowym HttpClient. Pokaż, który odmawia. Napisz patch(adres, treść) dla nowego.', hint: 'setRequestMethod("PATCH") rzuca ProtocolException. HttpClient przyjmuje method("PATCH", …).', solution: imp(...S_IMP, SE, SC, 'net.HttpURLConnection', 'net.ProtocolException') + SERWER + BODY + KL('PatchServlet', patch('response.getWriter().print("zmieniono na " + body(request));')) + `static String patch(String address, String body) throws IOException, InterruptedException {
    HttpRequest request = HttpRequest.newBuilder(URI.create(address)).method("PATCH", HttpRequest.BodyPublishers.ofString(body)).build();
    return HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body();
}

` + main(`try (Server server = new Server().add("/cena", new PatchServlet()).start()) {
    String address = "http://localhost:" + server.tomcat.getConnector().getLocalPort() + "/cena";
    HttpURLConnection old = (HttpURLConnection) URI.create(address).toURL().openConnection();
    try {
        old.setRequestMethod("PATCH");
    } catch (ProtocolException e) {
        System.out.println("HttpURLConnection nie zna PATCH");
    }
    System.out.println("HttpClient: " + patch(address, "250")); // zmieniono na 250
}`) },
    29: { prompt: 'Odpowiedź na DELETE zaginęła, choć serwer usunął produkt. Napisz klienta, który ponawia i uznaje 404 przy powtórce za sukces, ale przy pierwszej próbie za błąd.', hint: 'Serwlet usuwa, a potem za pierwszym razem odpowiada 503. Numer próby masz w pętli.', solution: imp(...S_IMP, CHM, 'util.Set') + SERWER + KL('FlakyServlet', `private final Set<Integer> products = ConcurrentHashMap.newKeySet();
private boolean failed;

FlakyServlet() {
    products.add(7);
}

` + metoda('doDelete', `boolean removed = products.remove(Integer.valueOf(request.getPathInfo().substring(1)));
if (removed && !failed) {
    failed = true;
    response.sendError(HttpServletResponse.SC_SERVICE_UNAVAILABLE); // usunięte, ale klient tego nie wie
    return;
}
response.setStatus(removed ? HttpServletResponse.SC_NO_CONTENT : HttpServletResponse.SC_NOT_FOUND);`)) + `static String delete(Server server, int id) throws IOException, InterruptedException {
    for (int attempt = 1; attempt <= 3; attempt++) {
        int code = server.send("DELETE", "/produkty/" + id).statusCode();
        if (code == 204) return "usunięto";
        if (code == 404) return attempt == 1 ? "nie ma takiego produktu" : "usunięto przy wcześniejszej próbie";
        if (code != 503) return "błąd " + code;
    }
    return "serwer nie odpowiada";
}

` + main(`try (Server server = new Server().add("/produkty/*", new FlakyServlet()).start()) {
    System.out.println("7: " + delete(server, 7)); // usunięto przy wcześniejszej próbie
    System.out.println("99: " + delete(server, 99)); // nie ma takiego produktu
}`) },
    30: { prompt: 'Zbuduj API /buty: POST tworzy, GET czyta, PUT zastępuje, PATCH zmienia cenę, DELETE usuwa. Do tego poprawne kody, Allow, ETag i If-Match przy PUT.', hint: 'Rekord Shoe(nazwa, cena, wersja). Wspólne metody id() i find(). Zmiany w synchronized.', solution: imp(...S_IMP, SE, MAP, TM, SC) + SERWER + CALL + BODY + `record Shoe(String name, int price, int version) {
    static Shoe parse(String text, int version) { // „kalosze;200”
        if (!text.matches("[^;]{1,40};[1-9][0-9]{0,6}")) return null;
        return new Shoe(text.split(";")[0], Integer.parseInt(text.split(";")[1]), version);
    }

    String etag() {
        return "\\"" + version + "\\"";
    }
}

` + KL('ShoesApi', `private final Map<Integer, Shoe> shoes = new TreeMap<>();
private int lastId;

` + metoda('service', `synchronized (this) { // proste i bezpieczne; przy bazie zrobi to transakcja
    boolean hasId = request.getPathInfo() != null;
    if (hasId && !request.getPathInfo().matches("/[1-9][0-9]{0,8}")) {
        response.sendError(HttpServletResponse.SC_NOT_FOUND);
        return;
    }
    String method = request.getMethod();
    if (method.equals("PATCH") && hasId) doPatch(request, response);
    else if (method.equals("POST") == hasId && !method.equals("GET") && !method.equals("OPTIONS")) refuse(request, response);
    else super.service(request, response);
}`, 'ServletException, IOException') + `

private void refuse(HttpServletRequest request, HttpServletResponse response) throws IOException {
    doOptions(request, response); // POST tylko na listę, PUT, PATCH i DELETE tylko na but
    response.sendError(HttpServletResponse.SC_METHOD_NOT_ALLOWED);
}

` + metoda('doOptions', 'response.setHeader("Allow", request.getPathInfo() == null ? "GET, POST, OPTIONS" : "GET, PUT, PATCH, DELETE, OPTIONS");', '') + '\n\n' + metoda('doPost', `Shoe shoe = Shoe.parse(body(request), 1);
if (shoe == null) {
    response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    return;
}
shoes.put(++lastId, shoe);
response.setStatus(HttpServletResponse.SC_CREATED);
response.setHeader("Location", request.getContextPath() + request.getServletPath() + "/" + lastId);`) + '\n\n' + metoda('doGet', `if (request.getPathInfo() == null) {
    response.getWriter().print(shoes.keySet());
    return;
}
Shoe shoe = find(request, response);
if (shoe != null) show(shoe, response);`) + '\n\n' + metoda('doPut', `Shoe old = find(request, response);
if (old == null) return;
Shoe shoe = Shoe.parse(body(request), old.version() + 1);
String expected = request.getHeader("If-Match");
if (shoe == null) response.sendError(HttpServletResponse.SC_BAD_REQUEST);
else if (expected == null) response.sendError(428);
else if (!expected.equals(old.etag())) response.sendError(HttpServletResponse.SC_PRECONDITION_FAILED);
else save(request, shoe, response);`) + `

protected void doPatch(HttpServletRequest request, HttpServletResponse response) throws IOException {
    Shoe old = find(request, response);
    if (old == null) return;
    Shoe shoe = Shoe.parse(old.name() + ";" + body(request), old.version() + 1); // zmienia się tylko cena
    if (shoe == null) response.sendError(HttpServletResponse.SC_BAD_REQUEST);
    else save(request, shoe, response);
}

` + metoda('doDelete', `if (find(request, response) == null) return;
shoes.remove(id(request));
response.setStatus(HttpServletResponse.SC_NO_CONTENT);`) + `

private static int id(HttpServletRequest request) {
    return Integer.parseInt(request.getPathInfo().substring(1));
}

private Shoe find(HttpServletRequest request, HttpServletResponse response) throws IOException {
    Shoe shoe = shoes.get(id(request));
    if (shoe == null) response.sendError(HttpServletResponse.SC_NOT_FOUND);
    return shoe;
}

private void save(HttpServletRequest request, Shoe shoe, HttpServletResponse response) throws IOException {
    shoes.put(id(request), shoe);
    show(shoe, response);
}

private static void show(Shoe shoe, HttpServletResponse response) throws IOException {
    response.setContentType("text/plain;charset=UTF-8");
    response.setHeader("ETag", shoe.etag());
    response.getWriter().print(shoe.name() + ";" + shoe.price());
}`) + `static void show(String label, HttpResponse<String> response) {
    boolean ownText = response.statusCode() == 200;
    System.out.println(label + ": " + response.statusCode() + (ownText ? " " + response.body() : ""));
}

` + main(`try (Server server = new Server().add("/buty/*", new ShoesApi()).start()) {
    HttpResponse<String> created = call(server, "POST", "/buty", "kalosze;200");
    String shoe = created.headers().firstValue("Location").orElseThrow();
    System.out.println("POST: " + created.statusCode() + " " + shoe); // 201 /buty/1
    HttpResponse<String> read = server.send("GET", shoe);
    String etag = read.headers().firstValue("ETag").orElseThrow();
    show("GET", read); // 200 kalosze;200
    show("PATCH", call(server, "PATCH", shoe, "250")); // 200 kalosze;250
    show("PUT ze starą wersją", call(server, "PUT", shoe, "trampki;99", "If-Match", etag)); // 412
    show("PUT z nową", call(server, "PUT", shoe, "trampki;99", "If-Match", "\\"2\\"")); // 200 trampki;99
    show("PATCH abc", call(server, "PATCH", shoe, "abc")); // 400
    HttpResponse<String> refused = server.send("DELETE", "/buty");
    System.out.println("DELETE całej listy: " + refused.statusCode() + ", można " + refused.headers().firstValue("Allow").orElseThrow());
    show("DELETE", server.send("DELETE", shoe)); // 204
    show("GET", server.send("GET", shoe)); // 404
}`) },
  },
  quiz: {
    1: Q('A', 'Ile metod doXxx() ma HttpServlet w Servlet 6.0 (Tomcat 10.1)?', ['Siedem', 'Dwie', 'Cztery', 'Dziesięć, po jednej na każdy kod HTTP'], 'GET, POST, PUT, DELETE, HEAD, OPTIONS i TRACE. Na liście nie ma PATCH.'),
    2: Q('A', 'Czemu w Tomcacie 10.1 nie ma doPatch()?', ['PATCH dołączył do HTTP później niż powstało API', 'PATCH jest zakazany', 'Java nie zna takiego słowa', 'Bo PATCH działa tylko w przeglądarkach'], 'PATCH opisano w 2010 roku. Metodę doPatch() dodał dopiero Servlet 6.1, czyli Tomcat 11.'),
    3: Q('B', 'Serwlet w Tomcacie 10.1 ma tylko doGet(). Co odpowie na PATCH?', ['200', '501', '405', '404, bo nie ma takiego adresu'], '501 znaczy, że HttpServlet w ogóle nie zna tej metody. Dla PUT byłoby 405.'),
    4: Q('C', 'Jak dodać PATCH do serwletu w Tomcacie 10.1?', ['Napisać patch() z @Override', 'Zmienić PATCH na GET', 'Nadpisać service() i resztę oddać super.service()', 'Dodać PATCH do adresu, np. /buty/PATCH'], 'service() dostaje każde żądanie jako pierwsze, więc może rozpoznać nową metodę.'),
    5: Q('C', 'Chcesz zmienić tylko cenę buta. Która metoda pasuje najlepiej?', ['PUT', 'GET', 'PATCH', 'DELETE, a potem POST z nową ceną'], 'PUT znaczy „zastąp całość”, więc bez nazwy i koloru skasowałby te pola.'),
    6: Q('D', 'PUT /buty/7 z tą samą treścią wysłano trzy razy. Jaki będzie stan?', ['Trzy buty', 'Błąd przy drugim', 'Stan losowy', 'Taki sam jak po jednym'], 'PUT jest idempotentny, więc po zerwaniu sieci klient może go ponowić.'),
    7: Q('D', 'Która metoda nie ma skrótu w HttpRequest.Builder?', ['GET', 'PUT', 'DELETE', 'PATCH'], 'Użyj method("PATCH", BodyPublishers.ofString(tekst)).'),
    8: Q('D', 'Co domyślnie robi serwlet z doGet(), gdy przyjdzie HEAD?', ['Zwraca 405', 'Zwraca 501', 'Zwraca samą treść', 'Uruchamia doGet() i wysyła tylko nagłówki'], 'Nie piszesz ani linii, ale kosztowne obliczenia z doGet() i tak się wykonają.'),
    9: Q('C', 'Co domyślnie zwraca doOptions()?', ['Listę plików', 'Ustawienia serwera', 'Nagłówek Allow z dozwolonymi metodami', 'Stronę pomocy napisaną przez autora serwletu'], 'Sprawdza, które metody doXxx() nadpisano. O PATCH z service() nie wie.'),
    10: Q('D', 'Czy DELETE może mieć treść?', ['Nie, Java rzuci wyjątek', 'Tak, i jest obowiązkowa', 'Tak, ale tylko JSON', 'Może, lecz lepiej na niej nie polegać'], 'HTTP nie nadaje jej znaczenia, a pośrednicy mogą ją odrzucić. Numer daj w adresie.'),
    11: Q('A', 'Co odpowie serwer na PUT /a?', ['405', '501', '200', '404'], 'PUT jest znany, ale ten serwlet go nie obsługuje.', G('response.getWriter().print("ok");'), { z: ['PUT /a'], co: 'kod' }),
    12: Q('D', 'Co odpowie serwer na PATCH /a w Tomcacie 10.1?', ['200', '404', '405', '501'], 'HttpServlet 6.0 nie ma doPatch(), więc zgłasza nieznaną metodę.', G('response.getWriter().print("ok");'), { z: ['PATCH /a'], co: 'kod' }),
    13: Q('D', 'Co będzie w nagłówku Allow po OPTIONS /a?', ['GET', 'GET, POST, OPTIONS', 'DELETE', 'GET, HEAD, DELETE, OPTIONS'], 'HEAD dochodzi razem z GET, a OPTIONS jest zawsze.', GK(metoda('doGet', 'response.getWriter().print("ok");') + '\n\n' + metoda('doDelete', 'response.setStatus(204);', '')), { z: ['OPTIONS /a'], co: 'naglowek:Allow' }),
    14: Q('D', 'Klient wysyła PUT /a z formularzem cena=250. Co dostanie?', ['250', 'cena=250', '405', 'null'], 'Tomcat rozkłada formularz tylko dla POST. W PUT czytasz treść sam.', GK(metoda('doPut', 'response.getWriter().print(request.getParameter("cena"));')), { z: ['PUT /a cena=250'] }),
    15: Q('A', 'Klient wysyła PUT /a?cena=250. Co dostanie?', ['250', 'null', '405', 'cena=250'], 'Parametry z adresu działają dla każdej metody. Problem dotyczy tylko treści.', GK(metoda('doPut', 'response.getWriter().print(request.getParameter("cena"));')), { z: ['PUT /a?cena=250'] }),
    16: Q('A', 'Klient wysyła GET /a. Co dostanie?', ['Kod 200 i pustą treść', 'ok', 'Kod 405', 'Kod 501'], 'Warunek nie pasuje, a brakuje super.service(), więc nic się nie dzieje.', GK(metoda('service', 'if (request.getMethod().equals("PATCH")) {\n    response.getWriter().print("patch");\n}') + '\n\n' + metoda('doGet', 'response.getWriter().print("ok");')), { z: ['GET /a'], ocz: '' }),
    17: Q('C', 'Klient wysyła GET /a. Co dostanie?', ['patch', 'Pustą treść', 'ok', 'Kod 501'], 'super.service() przekazuje GET do doGet().', GK(metoda('service', 'if (request.getMethod().equals("PATCH")) {\n    response.getWriter().print("patch");\n} else {\n    super.service(request, response);\n}', 'ServletException, IOException') + '\n\n' + metoda('doGet', 'response.getWriter().print("ok");')), { z: ['GET /a'] }),
    18: Q('B', 'Klient wysyła dwa razy DELETE /a. Jakie dostanie kody?', ['204, 204', '204, 404', '404, 404', '204, 500'], 'Drugi raz nie ma już czego usuwać. Stan się nie zmienia, więc DELETE nadal jest idempotentne.', GK('private final Set<Integer> ids = new HashSet<>(Set.of(7));\n\n' + metoda('doDelete', 'response.setStatus(ids.remove(7) ? 204 : 404);', '')), { z: ['DELETE /a', 'DELETE /a'], co: 'kody' }),
    19: Q('A', 'Klient wysyła dwa razy PUT /a?ile=3, potem GET /a. Co dostanie na końcu?', ['3', '6', '33', '0'], 'PUT ustawia wartość, zamiast ją dokładać.', GK('private volatile int count;\n\n' + metoda('doPut', 'count = Integer.parseInt(request.getParameter("ile"));', '') + '\n\n' + metoda('doGet', 'response.getWriter().print(count);')), { z: ['PUT /a?ile=3', 'PUT /a?ile=3', 'GET /a'] }),
    20: Q('A', 'Klient wysyła dwa razy POST /a?ile=3, potem GET /a. Co dostanie na końcu?', ['6', '3', '33', '405'], 'Ten POST dodaje, więc powtórka zmienia stan drugi raz.', GK('private final AtomicInteger count = new AtomicInteger();\n\n' + metoda('doPost', 'count.addAndGet(Integer.parseInt(request.getParameter("ile")));', '') + '\n\n' + metoda('doGet', 'response.getWriter().print(count);')), { z: ['POST /a?ile=3', 'POST /a?ile=3', 'GET /a'] }),
    21: Q('A', 'Jaki kod dostanie PUT /a z nagłówkiem If-Match: "1"?', ['412', '204', '428', '409'], 'Klient widział wersję 1, a teraz jest 2. Kod 412 mówi: Twoje dane są stare.', GK('private final int version = 2;\n\n' + metoda('doPut', 'String expected = request.getHeader("If-Match");\nboolean fresh = ("\\"" + version + "\\"").equals(expected);\nresponse.setStatus(fresh ? 204 : 412);', '')), { z: ['PUT /a'], co: 'kod', h: ['If-Match: "1"'] }),
    22: Q('C', 'Co pokaże konsola po HEAD /a?', ['Nic', 'HEAD ok', 'licze', '405'], 'HEAD uruchamia doGet(), choć treść nie trafi do klienta.', G('System.out.println("licze");\nresponse.getWriter().print("ok");'), { z: ['HEAD /a'], co: 'konsola' }),
    23: Q('A', 'Klient wysyła metodę „get” małymi literami. Jaki będzie kod?', ['501', '200', '405', '400'], 'Nazwy metod rozróżniają wielkość liter, więc „get” to nieznane słowo.', G('response.getWriter().print("ok");'), { z: ['get /a'], co: 'kod' }),
    24: Q('B', 'Klient wysyła DELETE /a/. Jaki kod dostanie?', ['204', '400', '404', '500'], 'Zabrakło numeru, więc serwlet odmawia, zamiast usuwać wszystko.', GK(metoda('doDelete', 'String path = request.getPathInfo();\nif (path == null || path.equals("/")) {\n    response.sendError(400);\n    return;\n}\nresponse.setStatus(204);'), '/a/*'), { z: ['DELETE /a/'], co: 'kod', map: { '/a/*': 'PageServlet' } }),
    25: Q('D', 'Klient wysyła PATCH /a?rola=admin. Jaki kod dostanie?', ['200', '501', '204', '400'], 'Pola „rola” nie ma na liście dozwolonych, więc nic nie zostaje zapisane.', GK('private static final Set<String> EDITABLE = Set.of("miasto", "telefon");\n\n' + metoda('service', 'if (!request.getMethod().equals("PATCH")) {\n    super.service(request, response);\n    return;\n}\nboolean ok = EDITABLE.containsAll(request.getParameterMap().keySet());\nresponse.setStatus(ok ? 204 : 400);', 'ServletException, IOException')), { z: ['PATCH /a?rola=admin'], co: 'kod' }),
    26: Q('C', 'Klient wysyła dwa razy PUT /a. Jakie dostanie kody?', ['200, 200', '201, 201', '201, 204', '204, 201'], 'Pierwszy PUT utworzył but, a drugi go zastąpił.', GK('private final Map<Integer, String> shoes = new HashMap<>();\n\n' + metoda('doPut', 'boolean created = shoes.put(7, "kalosze") == null;\nresponse.setStatus(created ? 201 : 204);', '')), { z: ['PUT /a', 'PUT /a'], co: 'kody' }),
    27: Q('B', 'Klient wysyła TRACE /a do domyślnego Tomcata. Jaki będzie kod?', ['200', '405', '501', '404'], 'Tomcat blokuje TRACE, zanim trafi do serwletu. Tak jest bezpieczniej.', G('response.getWriter().print("ok");'), { z: ['TRACE /a'], co: 'kod' }),
    28: Q('C', 'Klient wysyła PUT /a z treścią „kot”. Co dostanie?', ['PUT', 'null', 'kot', '405'], 'getInputStream() daje surowe bajty treści dla każdej metody.', GK(metoda('doPut', 'byte[] data = request.getInputStream().readAllBytes();\nresponse.getWriter().print(new String(data, StandardCharsets.UTF_8));')), { z: ['PUT /a kot'], h: ['Content-Type: text/plain'] }),
    29: Q('A', 'Co pokaże curl -i -X OPTIONS na adresie serwletu z doPost()?', ['Allow: POST, OPTIONS', 'Allow: GET, POST', 'Kod 405', 'Listę wszystkich adresów w aplikacji'], 'Bez doGet() na liście nie ma ani GET, ani HEAD.'),
    30: Q('C', 'Czym 405 różni się od 501?', ['Niczym', '501 to brak strony', '405: znam metodę, ale nie tutaj; 501: nie znam jej', '405 zgłasza przeglądarka, a 501 baza danych'], 'Po 405 klient może sprawdzić Allow. 501 mówi o braku w całym serwerze.'),
    31: Q('A', 'Jaki kod pasuje do udanego DELETE bez treści?', ['204', '404', '301', '202, bo produkt już nie istnieje'], '204 No Content. Gdy chcesz odesłać usunięty obiekt, użyj 200.'),
    32: Q('D', 'DELETE uruchamia usuwanie, które potrwa godzinę. Jaki kod?', ['204', '500', '404', '202'], '202: przyjęte, w toku. Podaj adres, pod którym klient sprawdzi postęp.'),
    33: Q('A', 'PUT /buty/7 utworzył nowy but. Jaki kod?', ['201', '204', '404', '409, bo but wcześniej nie istniał'], 'Przy zastąpieniu istniejącego wystarczy 200 lub 204.'),
    34: Q('C', 'Kto wybiera adres przy PUT, a kto przy POST?', ['Zawsze serwer', 'Zawsze klient', 'Przy PUT klient, przy POST zwykle serwer', 'Przy PUT baza, przy POST przeglądarka'], 'Dlatego PUT można powtórzyć: trafia wciąż pod ten sam adres.'),
    35: Q('A', 'Kiedy PUT nadaje się do tworzenia?', ['Gdy klient zna numer lub nazwę', 'Nigdy', 'Zawsze zamiast POST', 'Gdy serwer sam losuje numer produktu'], 'Przykład: PUT /uzytkownicy/ala albo PUT z numerem UUID wymyślonym przez klienta.'),
    36: Q('C', 'Klient wysłał PUT bez pola „opis”. Co się stanie z opisem w dobrym API?', ['Zostanie stary', 'Serwer go zgadnie', 'Zniknie albo serwer odmówi', 'Zostanie przepisany z innego produktu'], 'PUT opisuje cały stan. Jeśli pole jest wymagane, odpowiedz 400.'),
    37: Q('A', 'W JSON Merge Patch przychodzi {"opis": null}. Co to znaczy?', ['Usuń opis', 'Nie zmieniaj opisu', 'Wpisz słowo null', 'Usuń cały produkt razem z opisem'], 'Brak pola w ogóle oznaczałby „nie zmieniaj”.'),
    38: Q('C', 'Obiekt w Javie ma opis == null po odczycie JSON-a z PATCH. Czego nie wiesz?', ['Jaki to produkt', 'Czy JSON był poprawny', 'Czy pole było null, czy go nie było', 'Czy klient używał przeglądarki, czy telefonu'], 'Czytaj wtedy drzewo JSON albo mapę, bo containsKey() rozróżnia te przypadki.'),
    39: Q('B', 'Czy PATCH jest idempotentny?', ['Zawsze', 'Zależy od treści', 'Nigdy', 'Tylko wtedy, gdy zwraca kod 204'], '„Ustaw 250” można powtarzać. „Dodaj 10” już nie.'),
    40: Q('A', 'PATCH „dodaj 10 sztuk” może zostać wysłany dwa razy. Co pomoże?', ['Klucz idempotencji', 'Dłuższy adres', 'Zmiana na DELETE', 'Kod 501 dla drugiego żądania'], 'Serwer zapamiętuje klucz i powtórkę pomija. Można też wysłać „ustaw 60”.'),
    41: Q('B', 'Dwie osoby otworzyły ten sam formularz i obie zapisały przez PUT. Co grozi?', ['Dwa produkty', 'Druga po cichu skasuje zmiany pierwszej', 'Serwer się zatrzyma', 'Obie zmiany same połączą się w całość'], 'To zgubiona aktualizacja. Pomaga wersja w ETag i If-Match.'),
    42: Q('C', 'Co przysyła klient w If-Match?', ['Swój login', 'Nową treść', 'Wersję, którą ostatnio widział', 'Datę urodzenia właściciela konta'], 'Jeśli wersja na serwerze jest już inna, serwer zwraca 412 i nic nie zapisuje.'),
    43: Q('B', 'Jaki kod, gdy API wymaga If-Match, a klient go nie przysłał?', ['412', '428', '404', '501'], '428 Precondition Required: najpierw pobierz zasób i podaj jego wersję.'),
    44: Q('C', 'Co znaczy PUT z If-None-Match: *?', ['Zastąp wszystko', 'Usuń wszystkie wersje', 'Zapisz tylko, jeśli jeszcze nie istnieje', 'Zapisz tylko, gdy treść jest pusta'], 'Dobre do rezerwacji nazwy: druga osoba dostanie 412.'),
    45: Q('D', 'Po 412 klient powinien…', ['wysłać to samo bez If-Match', 'usunąć zasób', 'poczekać godzinę', 'pobrać nową wersję i połączyć zmiany'], 'Pominięcie If-Match skasowałoby cudzą pracę, czyli to, przed czym chronimy.'),
    46: Q('C', 'Ile przeglądarka wyśle żądań przed DELETE do innej domeny?', ['Zero', 'Dwa GET', 'Jedno OPTIONS z pytaniem o zgodę', 'Tyle, ile jest ciasteczek dla tej domeny'], 'To zapytanie wstępne CORS. Zgodę można zapamiętać przez Access-Control-Max-Age.'),
    47: Q('B', 'Kto pilnuje zasad CORS?', ['Serwer', 'Przeglądarka', 'Baza danych', 'Java, przy każdym uruchomieniu programu'], 'curl i HttpClient je pominą. Uprawnienia zawsze sprawdzaj na serwerze.'),
    48: Q('D', 'Zapytanie wstępne OPTIONS dostaje 401. Co jest źle?', ['Hasło użytkownika', 'Adres', 'Port', 'Zabezpieczenie blokuje OPTIONS, które nie niesie logowania'], 'Obsłuż CORS przed sprawdzaniem logowania. W Springu: http.cors().'),
    49: Q('B', 'W konsoli przeglądarki błąd CORS, a w dzienniku serwera DELETE z kodem 204. Czego brakuje?', ['Metody DELETE', 'Access-Control-Allow-Origin także we właściwej odpowiedzi', 'Treści', 'Drugiego serwera w tej samej domenie'], 'Nagłówek jest potrzebny w OPTIONS i w odpowiedzi na samo żądanie.'),
    50: Q('D', 'Access-Control-Allow-Origin: * a ciasteczka logowania. Czy to zadziała?', ['Tak', 'Tak, ale wolniej', 'Tylko w Tomcacie', 'Nie, trzeba podać konkretną domenę'], 'Do tego Access-Control-Allow-Credentials: true. Domenę bierz z listy, nie przepisuj każdej.'),
    51: Q('B', 'Czy link <a href="/buty/7"> może wysłać DELETE?', ['Tak, z atrybutem method', 'Nie, link wysyła GET', 'Tak, w nowych przeglądarkach', 'Nie, link wysyła zawsze metodę OPTIONS'], 'Użyj fetch() z method: "DELETE" albo formularza POST.'),
    52: Q('B', 'Zwykły formularz ma usunąć produkt. Jak to zrobić bez JavaScriptu?', ['method="delete"', 'POST na adres usunięcia', 'GET z ?usun=tak', 'Nie da się tego zrobić w żaden sposób'], 'Np. POST /buty/7/usun. Spring umie też zamienić pole _method na DELETE.'),
    53: Q('B', 'Do czego służy X-HTTP-Method-Override?', ['Do szyfrowania', 'Do wysłania PUT lub DELETE jako POST', 'Do zmiany portu', 'Do wyłączenia sprawdzania uprawnień'], 'Pomaga, gdy stara zapora przepuszcza tylko GET i POST. Przyjmuj go wyłącznie przy POST.'),
    54: Q('C', 'Czemu nie wolno przyjmować zamiany metody przy GET?', ['GET jest za krótki', 'Java na to nie pozwala', 'Zwykły link mógłby usuwać', 'Bo nagłówki w GET są zawsze puste'], 'Wrócilibyśmy do robota, który usuwa produkty, otwierając linki.'),
    55: Q('A', 'Klient zgubił numer i wysłał DELETE /buty. Co powinno odpowiedzieć API?', ['405', '204 i usunąć wszystko', '200', '201 z nowym numerem produktu'], 'Usuwanie całej listy zbyt łatwo wywołać pomyłką w sklejaniu adresu.'),
    56: Q('D', 'Usuwany klient ma faktury. Co zwykle robi sklep?', ['Kasuje faktury', 'Zwraca 501', 'Zmienia numery faktur', 'Blokuje konto lub anonimizuje dane'], 'Faktury trzeba przechować. DELETE może w środku oznaczyć konto jako usunięte.'),
    57: Q('A', 'Produkt oznaczono jako usunięty. Co dać na GET /produkty/7?', ['404 lub 410', '200 z pustą treścią', '204', '500, ponieważ produkt jest w archiwum'], '410 mówi „był, ale go wycofano”. Lista produktów też powinna go pomijać.'),
    58: Q('B', 'Co jest wadą „usuwania na niby”?', ['Nie da się go cofnąć', 'Każde zapytanie musi pomijać usunięte', 'Działa tylko z POST', 'Baza danych nie przyjmuje takich kolumn'], 'Zapomniany warunek pokaże klientom wycofane produkty.'),
    59: Q('D', 'DELETE /produkty/7, a produkt czeka w zamówieniu. Jaki kod?', ['204', '501', '301', '409'], '409 Conflict: żądanie jest poprawne, ale kłóci się ze stanem. Napisz, z jakiego powodu.'),
    60: Q('C', 'Zdjęcie wgrywasz przez PUT. Czemu najpierw do pliku tymczasowego?', ['Tak jest szybciej', 'PUT tego wymaga', 'Nikt nie zobaczy połowy zdjęcia', 'Bo Java nie umie zapisywać plików PNG'], 'Po udanym zapisie Files.move() podmienia plik. Przerwane wysyłanie zostawia stary.'),
    61: Q('C', 'PATCH zmienia 50 cen, a 30. linia jest błędna. Co najlepiej zrobić?', ['Zapisać 29', 'Zapisać 49', 'Nie zapisać nic i wskazać linię', 'Zwrócić 200 i zapisać błąd tylko w dzienniku'], 'Klient poprawi jedną linię i wyśle całość jeszcze raz, bez zgadywania.'),
    62: Q('A', 'Co jest groźne w user.set(pole, wartość) z danymi od klienta?', ['Klient ustawi też rolę lub saldo', 'Jest za wolne', 'Nie działa dla liczb', 'Zmienia nazwę klasy użytkownika w pamięci'], 'To mass assignment. Wypisz pola, które klient może zmieniać.'),
    63: Q('D', 'Co wypisze:', ['{cena=250}', '{kolor=zielony}', '{cena=200, kolor=zielony}', '{cena=250, kolor=zielony}'], 'putAll() zmienia podane pola, a resztę zostawia. Tak działa PATCH.', PR('Map<String, String> shoe = new TreeMap<>(Map.of("kolor", "zielony", "cena", "200"));\nshoe.putAll(Map.of("cena", "250"));\nSystem.out.println(shoe);')),
    64: Q('D', 'Co wypisze:', ['{cena=250, kolor=zielony}', '{kolor=zielony}', '{cena=200}', '{cena=250}'], 'Nowa mapa zastąpiła starą w całości, więc kolor przepadł. Tak działa PUT.', PR('Map<String, String> shoe = new TreeMap<>(Map.of("kolor", "zielony", "cena", "200"));\nshoe = new TreeMap<>(Map.of("cena", "250"));\nSystem.out.println(shoe);')),
    65: Q('B', 'Co wypisze:', ['true null', 'false null', 'null false', 'false opis'], 'Brak klucza i wartość null dają w get() to samo. Dopiero containsKey() je rozróżnia.', PR('Map<String, String> patch = new HashMap<>();\nSystem.out.println(patch.containsKey("opis") + " " + patch.get("opis"));')),
    66: Q('B', 'Co wypisze:', ['false null', 'true null', 'true opis', 'false opis'], 'Klucz istnieje, choć wartość jest null. W PATCH oznacza to „usuń opis”.', PR('Map<String, String> patch = new HashMap<>();\npatch.put("opis", null);\nSystem.out.println(patch.containsKey("opis") + " " + patch.get("opis"));')),
    67: Q('C', 'Co wypisze:', ['kalosze null', 'null null', 'null kalosze', 'kalosze kalosze'], 'put() zwraca poprzednią wartość. Pierwsze null oznacza „utworzono”, czyli 201.', PR('Map<Integer, String> shoes = new HashMap<>();\nString first = shoes.put(7, "kalosze");\nString second = shoes.put(7, "trampki");\nSystem.out.println(first + " " + second);')),
    68: Q('D', 'Co wypisze:', ['kot kot', 'null kot', 'pies kot', 'null pies'], 'putIfAbsent() zapisał tylko „pies”. Drugi wywołujący dostaje nazwę obecnego właściciela.', PR('Map<String, String> owners = new HashMap<>();\nString first = owners.putIfAbsent("sklep", "pies");\nString second = owners.putIfAbsent("sklep", "kot");\nSystem.out.println(first + " " + second);')),
    69: Q('D', 'Co wypisze:', ['200', '260', '230', '220'], 'Dwa razy „dodaj 10” dodaje 20. Powtórzony PATCH tego rodzaju zmienia wynik.', PR('int price = 200;\nfor (int i = 0; i < 2; i++) price += 10;\nSystem.out.println(price);')),
    70: Q('B', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Zbiór zawiera „PATCH”, a wielkość liter ma znaczenie. Tak samo jest w HTTP.', PR('Set<String> methods = Set.of("PUT", "PATCH", "DELETE");\nSystem.out.println(methods.contains("patch"));')),
    71: Q('C', 'Co wypisze:', ['7', '/7', '[, 7, przywroc]', '[7, przywroc]'], 'Tekst zaczyna się ukośnikiem, więc pierwsza część jest pusta.', PR('String path = "/7/przywroc";\nSystem.out.println(Arrays.toString(path.split("/")));')),
    72: Q('D', 'Co wypisze:', ['POST', 'wyjątek', 'GET', 'PATCH'], 'method() przyjmie prawie każdą nazwę, także bez osobnego skrótu.', 'import java.net.URI;\nimport java.net.http.HttpRequest;\n\npublic class Main {\n    public static void main(String[] args) {\n        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost/buty/7"))\n                .method("PATCH", HttpRequest.BodyPublishers.ofString("250")).build();\n        System.out.println(request.method());\n    }\n}'),
    73: Q('D', 'Co wypisze:', ['PATCH', 'GET', 'Nic', 'odmowa'], 'Stary HttpURLConnection ma stałą listę metod bez PATCH. Użyj HttpClient.', 'import java.io.IOException;\nimport java.net.HttpURLConnection;\nimport java.net.ProtocolException;\nimport java.net.URI;\n\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        HttpURLConnection connection = (HttpURLConnection) URI.create("http://localhost/").toURL().openConnection();\n        try {\n            connection.setRequestMethod("PATCH");\n            System.out.println(connection.getRequestMethod());\n        } catch (ProtocolException e) {\n            System.out.println("odmowa");\n        }\n    }\n}'),
    74: Q('C', 'Co jest najgroźniejsze w braku super.service()?', ['Kod się nie skompiluje', 'Tomcat nie wystartuje', 'GET zwraca puste 200, bez żadnego błędu', 'PATCH przestaje działać po pierwszym użyciu'], 'Monitoring widzi 200 i milczy. Test powinien sprawdzać też treść.'),
    75: Q('B', 'Przechodzisz na Tomcata 11. Co z Twoim doPatch() i service()?', ['Przestaną działać', 'Możesz usunąć service() i dodać @Override', 'Trzeba zmienić PATCH na PUT', 'Musisz napisać własny kontener serwletów'], 'Servlet 6.1 ma doPatch(). Stary kod też zadziała, jeśli doPatch() nie jest private.'),
    76: Q('B', 'Czemu własne doPatch() lepiej zrobić protected niż private?', ['Private nie działa w Javie', 'Zgodzi się z doPatch() z nowszego API', 'Tak jest szybciej', 'Bo klient musi mieć dostęp do tej metody'], 'W Servlet 6.1 private miałoby węższy dostęp niż metoda rodzica i kod by się nie skompilował.'),
    77: Q('B', 'Kiedy warto napisać własne doHead()?', ['Zawsze', 'Gdy doGet() długo liczy, a rozmiar już znasz', 'Gdy nie ma doGet()', 'Gdy chcesz wysłać klientowi większą treść'], 'Domyślna wersja uruchamia całe doGet() i wyrzuca treść.'),
    78: Q('C', 'Po co wyłączać TRACE?', ['Zużywa dysk', 'Jest wolny', 'Odsyła nagłówki, które mogą być poufne', 'Usuwa dane z bazy przy każdym wywołaniu'], 'Tomcat ma go domyślnie wyłączony. Skanery bezpieczeństwa sprawdzają to w pierwszej kolejności.'),
    79: Q('D', 'Który adres i metoda pasują do „wyślij fakturę ponownie”?', ['GET /faktury/7/wyslij', 'DELETE /faktury/7', 'PUT /faktury', 'POST /faktury/7/wysylki'], 'To działanie ze skutkiem, więc POST. Można je potraktować jak utworzenie nowej wysyłki.'),
    80: Q('A', 'Jak w koszyku ustawić ilość 3, żeby powtórka nie szkodziła?', ['PUT /koszyk/7 z wartością 3', 'POST /koszyk/7/dodaj', 'GET /koszyk/7?ile=3', 'PATCH z poleceniem „dodaj jedną sztukę”'], '„Ma być 3” daje zawsze 3. „Dodaj” po powtórce dałoby więcej.'),
    81: Q('D', 'Test PUT sprawdza tylko kod 204. Czego brakuje?', ['Sprawdzenia nazwy klasy', 'Drugiego serwera', 'Kodu 501', 'Odczytu przez GET, czy stan się zmienił'], 'Serwlet, który nic nie zapisuje, też może zwrócić 204.'),
    82: Q('D', 'Ktoś loguje się jako klient i wysyła DELETE /buty/7 przez curl. Co go zatrzyma?', ['Ukryty przycisk', 'CORS', 'Brak przycisku „Usuń” w aplikacji na telefon', 'Sprawdzenie roli w serwlecie lub filtrze'], 'Zalogowanemu bez uprawnień odpowiedz 403. Nie polegaj na wyglądzie strony.'),
    83: Q('C', 'Zabezpieczyłeś GET i POST, a zapomniałeś o PUT i DELETE. Co może się stać?', ['Nic', 'Tomcat zablokuje resztę', 'Obcy zmieni dane pominiętą metodą', 'Przeglądarka zapyta użytkownika o hasło'], 'Zabezpieczaj adres dla wszystkich metod, a wyjątki dopisuj świadomie.'),
    84: Q('D', 'Który nagłówek powinien towarzyszyć kodowi 405?', ['Location', 'ETag', 'Retry-After', 'Allow'], 'HTTP tego wymaga, a domyślne 405 z HttpServlet go nie ma. We własnym kodzie dopisz go sam.'),
    85: Q('D', 'Po udanym PUT chcesz oszczędzić klientowi kolejnego GET. Co zwrócić?', ['204 bez nagłówków', '404', '301', '200 z aktualnym stanem i ETag'], 'Klient dostaje od razu nową wersję do następnego If-Match.'),
    86: Q('C', 'Pośrednik ma kopię GET /buty/7, a Ty wysyłasz PUT /buty/7. Co powinien zrobić z kopią?', ['Zachować na rok', 'Wysłać ją do bazy', 'Uznać ją za nieważną', 'Zamienić PUT na GET i oddać starą treść'], 'Działa to, gdy zmiana idzie przez tego samego pośrednika. Inni czekają do końca max-age.'),
    87: Q('B', 'Sto osób naraz wysyła PATCH „+1”. Czemu get() i put() gubią głosy?', ['Mapa jest za mała', 'Dwie osoby czytają tę samą liczbę', 'PATCH działa po kolei', 'Tomcat odrzuca co drugie takie żądanie'], 'Użyj merge() w ConcurrentHashMap albo UPDATE … SET n = n + 1 w bazie.'),
    88: Q('C', 'Co w Springu odpowiada doPatch()?', ['@GetMapping', '@Transactional', '@PatchMapping', '@RequestParam z nazwą metody'], 'Nie trzeba tam nadpisywać service(), bo Spring obsługuje PATCH sam.'),
    89: Q('A', 'W Springu wysyłasz PATCH na adres, który ma tylko @GetMapping. Jaki kod?', ['405', '501', '200', '204'], 'Spring zna PATCH, więc mówi „nie tutaj” i dodaje nagłówek Allow.'),
    90: Q('A', 'curl -X DELETE http://localhost:8080/buty/7 nic nie wypisał. Czy się udało?', ['Sprawdź kod opcją -i', 'Na pewno nie', 'Na pewno tak', 'curl nigdy nie pokazuje wyniku DELETE'], 'Kod 204 nie ma treści, ale 401 też bywa puste. Rozstrzyga linia z kodem.'),
    91: Q('A', 'Klient ponowił DELETE po awarii sieci i dostał 404. Jak to rozumieć?', ['Pierwsza próba pewnie się udała', 'Adres jest zły', 'Serwer padł', 'Trzeba utworzyć produkt i usunąć go jeszcze raz'], 'Produktu nie ma, czyli cel osiągnięty. Za pierwszym razem 404 to inna sprawa.'),
    92: Q('C', 'API ma tylko POST /api z polem „akcja”. Co tracisz?', ['Nic', 'Możliwość użycia JSON', 'Kopie, ponawianie i czytelne kody', 'Możliwość używania HTTPS i nagłówków'], 'Pośrednik i biblioteki nie wiedzą, które żądanie tylko czyta.'),
    93: Q('A', 'Rekrutacja: „PUT a PATCH?”', ['PUT zastępuje całość, PATCH zmienia fragment', 'PUT jest nowszy', 'PATCH tworzy, PUT usuwa', 'PUT działa w API, a PATCH wyłącznie w formularzach'], 'Dodaj: PUT jest idempotentny, a PATCH zależy od treści.'),
    94: Q('B', 'Rekrutacja: „PUT a POST do tworzenia?”', ['POST jest szybszy', 'Przy PUT klient zna adres, przy POST nadaje go serwer', 'PUT nie może tworzyć', 'POST wymaga logowania, a PUT nigdy go nie wymaga'], 'Stąd różnica przy powtórce: PUT trafi w to samo miejsce.'),
    95: Q('B', 'Rekrutacja: „drugi DELETE zwraca 404. Czy to nadal idempotentne?”', ['Nie, kod jest inny', 'Tak, liczy się stan serwera', 'Tylko z kodem 204', 'Nie, chyba że klient poczeka minutę'], 'Po jednym i po pięciu DELETE produktu tak samo nie ma.'),
    96: Q('A', 'Rekrutacja: „jak uniknąć zgubionej aktualizacji w API?”', ['Wersją w ETag i If-Match', 'Większą pamięcią', 'Zakazem używania GET', 'Wysyłaniem każdej zmiany dwa razy dla pewności'], 'W bazie odpowiada temu kolumna version, w JPA adnotacja @Version.'),
    97: Q('B', 'Rekrutacja: „co to jest zapytanie wstępne?”', ['GET po logowaniu', 'OPTIONS, którym przeglądarka pyta o zgodę CORS', 'HEAD przed plikiem', 'Pierwsze zapytanie SQL po starcie aplikacji'], 'Pojawia się m.in. przed PUT, PATCH i DELETE do innej domeny.'),
    98: Q('B', 'Które zdanie jest fałszywe?', ['HEAD nie ma treści odpowiedzi', 'PATCH zastępuje cały zasób', 'DELETE jest idempotentne', 'OPTIONS pokazuje dozwolone metody'], 'Całość zastępuje PUT. PATCH rusza tylko podane pola.'),
    99: Q('A', 'Zapisz trzy metody w kolejności: zastąp but, zmień cenę, usuń but.', ['PUT, PATCH, DELETE', 'PATCH, PUT, DELETE', 'POST, GET, DELETE', 'PUT, DELETE, PATCH'], 'Zapamiętaj: cała ankieta, korektor, niszczarka.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['POST wystarczy do wszystkiego', 'Nazwa metody mówi klientowi, co może powtórzyć', 'Każdy serwlet musi mieć wszystkie metody', 'PATCH działa sam w każdej wersji Tomcata'], 'PUT i DELETE powtórzy śmiało, a przy PATCH i POST potrzebuje klucza.'),
  },
  grafiki: [
    { plik: 'q-service', pytania: [4, 16, 17, 74], svg: ['przeplyw', { title: 'GET w serwlecie z własnym service()',
      alt: 'GET trafia do service, warunek PATCH nie pasuje, super.service wywołuje doGet i klient dostaje treść. Bez super.service klient dostaje puste 200.',
      steps: [{ code: 'GET /buty', lines: ['żądanie', 'klienta'], tone: 'net' }, { code: 'service()', lines: ['PATCH?', 'nie'], tone: 'vio' }, { code: 'super.service()', lines: ['wybiera', 'doGet()'], tone: 'host' }, { code: '200 kalosze', lines: ['bez super:', 'puste 200'], tone: 'ok' }], note: 'Zapomniane super.service() nie zgłosi żadnego błędu.' }] },
    { plik: 'q-wersje', pytania: [21, 41, 42, 45, 96], svg: ['osCzasu', { title: 'Dwie osoby edytują ten sam opis',
      alt: 'Ala i Olek czytają wersję 1. Ala zapisuje z If-Match 1 i powstaje wersja 2. Olek wysyła If-Match 1 i dostaje 412.',
      actors: ['Ala', 'serwer', 'Olek'], steps: [{ who: 0, text: 'GET: v1', tone: 'net' }, { who: 2, text: 'GET: v1', tone: 'vio' }, { who: 0, text: 'PUT v1', tone: 'net' }, { who: 1, text: 'już v2', tone: 'ok' }, { who: 2, text: 'PUT v1', tone: 'vio' }, { who: 1, text: '412', tone: 'no' }], note: 'Bez If-Match Olek skasowałby zmianę Ali.' }] },
    { plik: 'q-cors', pytania: [46, 47, 49, 97], svg: ['osCzasu', { title: 'DELETE do innej domeny',
      alt: 'Strona chce wysłać DELETE. Przeglądarka najpierw wysyła OPTIONS, serwer zgadza się nagłówkami, dopiero wtedy przeglądarka wysyła DELETE i dostaje 204.',
      actors: ['strona', 'przeglądarka', 'serwer'], steps: [{ who: 0, text: 'chcę DELETE', tone: 'net' }, { who: 1, text: 'OPTIONS?', tone: 'vio' }, { who: 2, text: 'zgoda', tone: 'ok' }, { who: 1, text: 'DELETE', tone: 'vio' }, { who: 2, text: '204', tone: 'ok' }], note: 'curl nie pyta o zgodę, więc uprawnienia sprawdza serwer.' }] },
    { plik: 'q-powtorka', pytania: [6, 39, 91, 95], svg: ['warstwy', { title: 'Cena 200, żądanie wysłane trzy razy',
      alt: 'PUT cena 250: 250. PATCH ustaw 250: 250. PATCH dodaj 10: 230. DELETE: buta nie ma, kody 204, 404, 404.',
      rows: [{ name: 'PUT cena=250', desc: 'zawsze ten sam stan', tag: '250', tone: 'ok' }, { name: 'PATCH ustaw 250', desc: 'też można powtarzać', tag: '250', tone: 'ok' }, { name: 'PATCH dodaj 10', desc: 'każda powtórka dokłada', tag: '230', tone: 'no' }, { name: 'DELETE', desc: 'kody 204, 404, 404', tag: 'nie ma buta', tone: 'vio' }], note: 'Liczy się stan na serwerze, a nie kod odpowiedzi.' }] },
    { plik: 'q-pole', pytania: [37, 38, 65, 66], svg: ['warstwy', { title: 'Trzy różne wiadomości o opisie',
      alt: 'opis na zimę: zmień. opis null: usuń. Brak pola opis: zostaw. W zwykłym obiekcie Javy dwa ostatnie wyglądają tak samo.',
      rows: [{ name: '"opis": "na zimę"', desc: 'wpisz nową wartość', tag: 'zmień', tone: 'ok' }, { name: '"opis": null', desc: 'klient chce go skasować', tag: 'usuń', tone: 'no' }, { name: 'brak pola', desc: 'klient o opisie nic nie mówi', tag: 'zostaw', tone: 'net' }], note: 'W obiekcie Javy dwa ostatnie dają opis == null.' }] },
  ],
};
