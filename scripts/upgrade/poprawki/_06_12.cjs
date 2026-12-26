// 06/12 JSON przez siec: HttpClient + Gson
const imp = (...n) => n.length ? [...new Set(n)].map(x => x.startsWith('com.') ? x : 'java.' + x).sort().map(x => `import ${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import com.google.gson.*;\nimport com.google.gson.reflect.TypeToken;\nimport java.net.*;\nimport java.net.http.*;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
const U = 'record User(int id, String name) { }';
const LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', AI = 'util.concurrent.atomic.AtomicInteger', SC = 'nio.charset.StandardCharsets', IOE = 'io.IOException', CF = 'util.concurrent.CompletableFuture';
const G = 'com.google.gson.Gson', TT = 'com.google.gson.reflect.TypeToken', JPE = 'com.google.gson.JsonParseException';
const S_IMP = ['net.InetAddress', 'net.InetSocketAddress', 'net.URI', IOE, SC, 'util.concurrent.Executors', 'net.http.HttpClient', 'net.http.HttpRequest', 'net.http.HttpResponse', 'com.sun.net.httpserver.HttpExchange', 'com.sun.net.httpserver.HttpHandler', 'com.sun.net.httpserver.HttpServer', G];
const SERWER = `static final Gson GSON = new Gson();
static final HttpClient CLIENT = HttpClient.newHttpClient();

// mały serwer na tym komputerze, zamykany przez try
static class LocalServer implements AutoCloseable {
    private final HttpServer server;

    LocalServer(HttpHandler handler) throws IOException {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/", handler);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.start();
    }

    HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://localhost:" + server.getAddress().getPort() + path))
                .header("Accept", "application/json");
    }

    @Override
    public void close() {
        server.stop(0);
    }
}

static void reply(HttpExchange exchange, int status, String json) throws IOException {
    byte[] body = json.getBytes(StandardCharsets.UTF_8);
    exchange.getResponseHeaders().set("Content-Type", "application/json");
    exchange.sendResponseHeaders(status, body.length);
    exchange.getResponseBody().write(body);
    exchange.close();
}

static HttpResponse<String> send(HttpRequest.Builder request) throws Exception {
    return CLIENT.send(request.build(), HttpResponse.BodyHandlers.ofString());
}

`;
const USER = 'record User(int id, String name, String email) { }\n\n';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Sklep pyta kuriera o cenę dostawy, a aplikacja pogodowa serwer o temperaturę. Prawie zawsze odpowiedzią jest JSON. Połączysz tu dwie rzeczy: `HttpClient`, który przynosi tekst, i Gson, który zamienia go na obiekty. Najwięcej pracy to nie sukces, tylko dziwne odpowiedzi.' },
    { naglowek: 'JSON jako format wymiany danych w sieci', nowyNaglowek: 'Umowa między programami', tekst: 'JSON to tekst z polami, listami i wartościami. Sam nie mówi, które pola są wymagane ani w jakiej walucie jest cena. To ustala dokumentacja API. Twój program musi sprawdzić, czy druga strona dotrzymała umowy.' },
    { naglowek: 'JSON jako uniwersalny język handlowy między krajami', nowyNaglowek: 'Jak paczka od kuriera', tekst: 'Najpierw patrzysz, czy paczka w ogóle przyszła. Potem czytasz etykietę. Dopiero później otwierasz i porównujesz zawartość z zamówieniem. Przy JSON jest tak samo: kod, typ treści, zamiana na obiekt, sprawdzenie pól.' },
    { naglowek: 'Pełny przepływ: żądanie → tekst → obiekty Java', nowyNaglowek: 'Cztery bramki po drodze', tekst: 'Błąd może wyjść na każdej z nich, i na każdej znaczy co innego:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Od odpowiedzi do pewnego obiektu',
      alt: 'Najpierw kod wyniku, potem Content-Type, potem zamiana JSON na obiekt, a na końcu sprawdzenie pól.',
      steps: [{ code: 'kod', lines: ['czy 2xx?', 'nie: opis błędu'], tone: 'net' }, { code: 'typ', lines: ['czy JSON?', 'nie: np. HTML'], tone: 'vio' }, { code: 'fromJson', lines: ['czy da się', 'odczytać?'], tone: 'host' }, { code: 'pola', lines: ['czy są wszystkie', 'i mają sens?'], tone: 'ok' }], note: 'Gson nie zgłosi brakującego pola. Czwartą bramkę musisz napisać sam.' }] } },
    { naglowek: 'Krok 1: pobranie JSON-a przez sieć (HttpClient)', nowyNaglowek: 'Praktyka: pobranie', tekst: 'Klient jest jeden na cały program, żądanie nowe za każdym razem:', kod: `static final HttpClient CLIENT = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(3))
        .build();

HttpRequest request = HttpRequest.newBuilder(URI.create(address))
        .header("Accept", "application/json")
        .timeout(Duration.ofSeconds(5))          // bez tego można czekać bez końca
        .build();
HttpResponse<String> response = CLIENT.send(request, BodyHandlers.ofString());` },
    { naglowek: 'Krok 2: parsowanie JSON-a na obiekty Java (Gson)', nowyNaglowek: 'Praktyka: zamiana na obiekty', tekst: 'Do listy potrzebny jest pełny typ. Samo `List.class` da listę map:', kod: `record User(int id, String name, String email) { }

User one = GSON.fromJson(text, User.class);
List<User> many = GSON.fromJson(text, new TypeToken<List<User>>() { });

if (one == null || one.name() == null) {         // pusta treść albo brak pola
    throw new IOException("niepełne dane");
}` },
    { naglowek: 'Jak napisać kompletnego, bezpiecznego klienta REST API', nowyNaglowek: 'Co Gson przepuści bez słowa?', tekst: 'Te przypadki nie kończą się wyjątkiem, więc łatwo je przeoczyć:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'record User(int id, String name)',
      alt: 'Brak pola daje null lub zero. Pusta treść daje null. Dodatkowe pole jest pomijane. Tekst 7 zamienia się w liczbę. Inna wielkość liter to brak pola.',
      rows: [{ name: '{"id":1}', desc: 'brakuje name', tag: 'name = null', tone: 'no' }, { name: '{"name":"Ala"}', desc: 'brakuje id', tag: 'id = 0', tone: 'no' }, { name: '(pusta treść)', desc: 'nie ma żadnego obiektu', tag: 'null', tone: 'no' }, { name: '{"ID":1}', desc: 'inna wielkość liter to inne pole', tag: 'id = 0', tone: 'no' }, { name: '{"id":"7"}', desc: 'tekst z liczbą', tag: 'id = 7', tone: 'ok' }, { name: '{"id":1,"x":2}', desc: 'dodatkowe pole jest pomijane', tag: 'id = 1', tone: 'ok' }], note: 'Czerwone wiersze wykryjesz tylko własnym sprawdzeniem.' }] } },
    { naglowek: 'Rekordy jako reprezentacja danych JSON', nowyNaglowek: 'Rekord na dane z sieci', tekst: 'Rekord ma pola, `equals()` i `toString()` od razu. Gson umie go odczytać od wersji 2.10. Zrób osobny rekord na dane z obcego API, a do reszty programu przekazuj własny typ. Gdy API zmieni nazwę pola, poprawisz jedno miejsce.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Płatności, kurierzy, kursy walut, mapy.\n- Rozmowa między własnymi usługami.\n- Backend w Springu: ta sama zasada, tylko z biblioteką Jackson.\n- Testy API na serwerze udającym obcą usługę.\n- Zadania rekrutacyjne „pobierz i przetwórz dane z API”.' },
    { naglowek: 'Pułapka: parsowanie JSON-a bez sprawdzenia kodu statusu', nowyNaglowek: 'Pułapki', tekst: '- `HttpClient` nie rzuca wyjątku dla 404 ani 500.\n- `{"error":"…"}` zamieni się w obiekt z samymi `null`.\n- Wielkie numery w `Map<String, Object>` stają się `double` i gubią cyfry.\n- `null` dla pola `int` w rekordzie to wyjątek, ale brak pola daje 0.\n- `LocalDate` wymaga adaptera, inaczej wyjątek.\n- Domyślnie nie ma limitów czasu.\n- JSON sklejany z kawałków psuje pierwszy cudzysłów w danych.' },
    { naglowek: 'Parsowanie bez sprawdzenia statusu', nowyNaglowek: 'Źle: błąd udaje użytkownika', tekst: 'Serwer odpowiada 404 i `{"error":"nie ma"}`. Kod nie zgłasza niczego:', kod: `HttpClient client = HttpClient.newHttpClient();              // nowy przy każdym wywołaniu
String json = "{\\"name\\":\\"" + name + "\\"}";                 // cudzysłów w name psuje JSON
HttpResponse<String> response = client.send(request, BodyHandlers.ofString());

User user = new Gson().fromJson(response.body(), User.class);
System.out.println(user);            // User[id=0, name=null, email=null]
save(user);                          // zapisany „pusty” użytkownik` },
    { naglowek: 'Naprawa: sprawdzenie statusu przed parsowaniem', nowyNaglowek: 'Dobrze: wszystkie bramki', tekst: 'Jedna metoda dla całego programu. Każda awaria mówi, co się stało:', kod: `static <T> T read(HttpResponse<String> response, TypeToken<T> type) throws IOException {
    if (response.statusCode() / 100 != 2) {
        throw new IOException("kod " + response.statusCode() + ": " + shorten(response.body()));
    }
    String kind = response.headers().firstValue("Content-Type").orElse("");
    if (!kind.startsWith("application/json")) throw new IOException("to nie JSON: " + kind);
    try {
        T value = GSON.fromJson(response.body(), type);
        if (value == null) throw new IOException("pusta odpowiedź");
        return value;
    } catch (JsonParseException e) {
        throw new IOException("zepsuty JSON", e);
    }
}` },
    { naglowek: 'Katalog metod: HttpClient / HttpRequest / HttpResponse', nowyNaglowek: 'Najważniejsze metody', tekst: 'Zapytanie, odpowiedź i zamiana:', kod: `HttpRequest.newBuilder(uri)
    .header("Content-Type", "application/json")
    .POST(BodyPublishers.ofString(json))       // też PUT(…), DELETE(), method("PATCH", …)
    .timeout(Duration.ofSeconds(5))
    .build()

client.send(request, BodyHandlers.ofString())       // czeka na wynik
client.sendAsync(request, BodyHandlers.ofString())  // CompletableFuture
BodyHandlers.ofInputStream()                        // duża odpowiedź, czytana kawałkami
BodyHandlers.ofFile(path)                           // prosto do pliku

gson.toJson(object)                          // obiekt na tekst
gson.fromJson(text, User.class)
gson.fromJson(text, new TypeToken<List<User>>() { })
JsonParser.parseString(text)                 // drzewo, gdy nie znasz budowy` },
    { naglowek: 'Kiedy używać HttpClient zamiast HttpURLConnection', nowyNaglowek: 'Co wybrać?', tekst: '- Zwykły program: `HttpClient` i Gson albo Jackson.\n- Spring Boot: `RestClient`, zamienia JSON sam.\n- Stary kod: `HttpURLConnection`, dopóki działa.\n- Ogromna lista: `JsonReader` i czytanie po jednym elemencie.\n- Nie znasz budowy odpowiedzi: `JsonParser`.\n- Tylko jedno pole z wielkiego JSON: mały rekord z tym polem.' },
    { naglowek: 'Podsumowanie', tekst: '`HttpClient` przynosi tekst, a Gson robi z niego obiekt. Sprawdź kod, typ treści, wynik zamiany i pola. Do list użyj `TypeToken`. Nie sklejaj JSON ręcznie. Ustaw limity czasu i trzymaj jednego klienta na cały program.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Serwer zwraca {"message":"Cześć"}. Pobierz tekst przez HttpClient, zamień na rekord Greeting i wypisz samo powitanie.', hint: 'send() z BodyHandlers.ofString(), potem fromJson(tekst, Greeting.class).', solution: imp(...S_IMP) + SERWER + 'record Greeting(String message) { }\n\n' + main(`try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, "{\\"message\\":\\"Cześć\\"}"))) {
    String text = send(server.request("/powitanie")).body();
    System.out.println(text); // {"message":"Cześć"}
    System.out.println(GSON.fromJson(text, Greeting.class).message()); // Cześć
}`) },
    2: { prompt: 'Pobierz listę temperatur [21, 19, 24, 18]. Wypisz największą i średnią. Obsłuż też pustą listę.', hint: 'new TypeToken<List<Integer>>() { }. Średnia z pustej listy nie istnieje: OptionalDouble.', solution: imp(...S_IMP, LI, TT) + SERWER + `static String report(List<Integer> values) {
    if (values.isEmpty()) return "brak pomiarów";
    int max = values.stream().mapToInt(Integer::intValue).max().orElseThrow();
    double average = values.stream().mapToInt(Integer::intValue).average().orElseThrow();
    return "największa " + max + ", średnia " + average;
}

` + main(`try (LocalServer server = new LocalServer(exchange ->
        reply(exchange, 200, exchange.getRequestURI().getPath().equals("/lublin") ? "[21, 19, 24, 18]" : "[]"))) {
    for (String path : new String[]{"/lublin", "/nowa-stacja"}) {
        List<Integer> values = GSON.fromJson(send(server.request(path)).body(), new TypeToken<List<Integer>>() { });
        System.out.println(path + ": " + report(values));
    }
}
// /lublin: największa 24, średnia 20.5; /nowa-stacja: brak pomiarów`) },
    3: { prompt: 'Pobierz użytkownika i sprawdź, które pola przyszły. Wypróbuj pełne dane, brak e-maila i pustą treść.', hint: 'Brak pola daje null, a pusta treść cały obiekt null.', solution: imp(...S_IMP, MAP) + SERWER + USER + main(`Map<String, String> answers = Map.of(
        "/1", "{\\"id\\":1,\\"name\\":\\"Żaneta\\",\\"email\\":\\"z@a.pl\\"}",
        "/2", "{\\"id\\":2,\\"name\\":\\"Olek\\"}",
        "/3", " ");
try (LocalServer server = new LocalServer(exchange ->
        reply(exchange, 200, answers.get(exchange.getRequestURI().getPath())))) {
    for (String path : new String[]{"/1", "/2", "/3"}) {
        User user = GSON.fromJson(send(server.request(path)).body(), User.class);
        if (user == null) System.out.println(path + ": pusta odpowiedź");
        else System.out.println(path + ": " + user.name() + ", e-mail " + (user.email() == null ? "nieznany" : user.email()));
    }
}
// Żaneta, e-mail z@a.pl; Olek, e-mail nieznany; pusta odpowiedź`) },
    4: { prompt: 'Zamień na JSON użytkownika o nazwie Jan "Janek" Nowak bez e-maila. Pokaż, że ręczne sklejanie psuje tekst, i wersję z polem null.', hint: 'Gson sam dopisze ukośniki. serializeNulls() w GsonBuilder pokazuje puste pola.', solution: imp(G, 'com.google.gson.GsonBuilder', JPE) + USER + main(`User user = new User(4, "Jan \\"Janek\\" Nowak", null);
String good = new Gson().toJson(user);
System.out.println(good); // {"id":4,"name":"Jan \\"Janek\\" Nowak"}
System.out.println(new GsonBuilder().serializeNulls().create().toJson(user)); // …,"email":null}

String glued = "{\\"id\\":4,\\"name\\":\\"" + user.name() + "\\"}";
for (String json : new String[]{good, glued}) {
    try {
        System.out.println(new Gson().fromJson(json, User.class).equals(user)); // true
    } catch (JsonParseException e) {
        System.out.println("zepsuty: " + json); // cudzysłów z danych zakończył tekst za wcześnie
    }
}`, '') },
    5: { prompt: 'Odczytaj listę użytkowników raz przez List.class, raz przez TypeToken. Pokaż typ elementu i moment, w którym pierwsza wersja się psuje.', hint: 'Bez pełnego typu elementem jest mapa. Wyjątek wyjdzie dopiero przy użyciu.', solution: imp(G, TT, LI) + USER + `@SuppressWarnings("unchecked")
static List<User> wrong(String json) {
    return new Gson().fromJson(json, List.class); // kompilator tylko ostrzega
}

` + main(`String json = "[{\\"id\\":1,\\"name\\":\\"Ala\\"}]";
List<?> maps = wrong(json);
System.out.println(maps.get(0).getClass().getSimpleName() + " " + maps.get(0)); // LinkedTreeMap {id=1.0, name=Ala}
try {
    User user = wrong(json).get(0);
    System.out.println(user);
} catch (ClassCastException e) {
    System.out.println("wyjątek dopiero przy pobraniu elementu");
}
List<User> users = new Gson().fromJson(json, new TypeToken<List<User>>() { });
System.out.println(users.get(0).name()); // Ala`, '') },
    6: { prompt: 'Napisz parse(tekst), które każdą złą odpowiedź zamienia na zrozumiały opis. Sprawdź: urwany JSON, HTML, tekst zamiast liczby, listę zamiast obiektu, pustą treść.', hint: 'Łap JsonParseException, to wspólny rodzic. Pusty tekst daje null, a nie wyjątek.', solution: imp(G, JPE) + USER + `static String parse(String text) {
    try {
        User user = new Gson().fromJson(text, User.class);
        return user == null ? "pusta odpowiedź" : "ok, " + user.name();
    } catch (JsonParseException e) {
        String start = text.length() > 20 ? text.substring(0, 20) + "…" : text;
        return "to nie jest użytkownik: " + start; // fragment wystarcza do szukania przyczyny
    }
}

` + main(`String[] answers = {
        "{\\"id\\":1,\\"name\\":\\"Ala\\"}",
        "{\\"id\\":1,\\"name\\":\\"Al",
        "<html><h1>Przerwa</h1></html>",
        "{\\"id\\":\\"abc\\"}",
        "[]",
        ""};
for (String answer : answers) System.out.println(parse(answer));`, '') },
    7: { prompt: 'Napisz check(odpowiedź), które przepuszcza tylko kod 2xx i typ JSON. Sprawdź cztery adresy: dobry, 404 z JSON, 200 z HTML i JSON z dopiskiem charset.', hint: 'Porównaj część Content-Type przed średnikiem.', solution: imp(...S_IMP) + SERWER.replace('    exchange.getResponseHeaders().set("Content-Type", "application/json");\n', '') + `static String check(HttpResponse<String> response) {
    if (response.statusCode() / 100 != 2) return "kod " + response.statusCode();
    String type = response.headers().firstValue("Content-Type").orElse("").split(";")[0].strip();
    return type.equalsIgnoreCase("application/json") ? "można czytać" : "to nie JSON: " + type;
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    String path = exchange.getRequestURI().getPath();
    exchange.getResponseHeaders().set("Content-Type", switch (path) {
        case "/logowanie" -> "text/html";
        case "/charset" -> "application/json; charset=utf-8";
        default -> "application/json";
    });
    reply(exchange, path.equals("/brak") ? 404 : 200, "{}");
})) {
    for (String path : new String[]{"/dobry", "/brak", "/logowanie", "/charset"}) {
        System.out.println(path + ": " + check(send(server.request(path))));
    }
}
// można czytać; kod 404; to nie JSON: text/html; można czytać`) },
    8: { prompt: 'Odczytaj klienta z zagnieżdżonym adresem i wypisz miasto. Drugi klient nie ma adresu, trzeci ma adres bez miasta.', hint: 'Optional.ofNullable(...).map(...) przejdzie po polach, które mogą być null.', solution: imp(G, 'util.Optional') + `record Address(String city, String zip) { }

record Customer(String name, Address address) {
    String city() {
        return Optional.ofNullable(address).map(Address::city).orElse("nieznane miasto");
    }
}

` + main(`String[] answers = {
        "{\\"name\\":\\"Ala\\",\\"address\\":{\\"city\\":\\"Łódź\\",\\"zip\\":\\"90-001\\"}}",
        "{\\"name\\":\\"Olek\\"}",
        "{\\"name\\":\\"Ewa\\",\\"address\\":{\\"zip\\":\\"20-001\\"}}"};
for (String json : answers) {
    Customer customer = new Gson().fromJson(json, Customer.class);
    System.out.println(customer.name() + ": " + customer.city()); // Łódź, nieznane miasto, nieznane miasto
}`, '') },
    9: { prompt: 'API zwraca {"items":[…]}, {"items":[]} albo {}. Zrób rekord Page, w którym items nigdy nie jest null i nie da się go zmienić.', hint: 'Konstruktor zwarty rekordu działa też, gdy obiekt tworzy Gson.', solution: imp(G, LI) + `record Page(List<String> items) {
    Page {
        items = items == null ? List.of() : List.copyOf(items); // copyOf zgłosi null w środku listy
    }
}

` + main(`for (String json : new String[]{"{\\"items\\":[\\"buty\\",\\"czapka\\"]}", "{\\"items\\":[]}", "{}"}) {
    Page page = new Gson().fromJson(json, Page.class);
    System.out.println(page.items().size() + " " + page.items()); // 2, potem 0 i 0
}
try {
    new Gson().fromJson("{}", Page.class).items().add("szalik");
} catch (UnsupportedOperationException e) {
    System.out.println("listy nie zmienisz");
}`, '') },
    10: { prompt: 'Serwer wysyła 1000 użytkowników jako JSON, spakowany gzip, gdy klient o to poprosi. Porównaj liczbę bajtów i rozpakuj odpowiedź.', hint: 'Accept-Encoding: gzip, BodyHandlers.ofByteArray(), GZIPInputStream. HttpClient nie rozpakuje sam.', solution: imp(...S_IMP, LI, TT, 'io.ByteArrayInputStream', 'util.stream.IntStream', 'util.zip.GZIPInputStream', 'util.zip.GZIPOutputStream') + SERWER + USER + `static byte[] unpack(HttpResponse<byte[]> response) throws IOException {
    boolean packed = response.headers().firstValue("Content-Encoding").orElse("").equals("gzip");
    if (!packed) return response.body();
    try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(response.body()))) {
        return in.readAllBytes();
    }
}

` + main(`List<User> users = IntStream.rangeClosed(1, 1000).mapToObj(i -> new User(i, "Osoba " + i, "osoba" + i + "@poczta.pl")).toList();
try (LocalServer server = new LocalServer(exchange -> {
    String json = GSON.toJson(users);
    if (!"gzip".equals(exchange.getRequestHeaders().getFirst("Accept-Encoding"))) {
        reply(exchange, 200, json);
        return;
    }
    exchange.getResponseHeaders().set("Content-Encoding", "gzip");
    exchange.sendResponseHeaders(200, 0); // długość nieznana, wysyłka w porcjach
    try (exchange; GZIPOutputStream out = new GZIPOutputStream(exchange.getResponseBody())) {
        out.write(json.getBytes(StandardCharsets.UTF_8));
    }
})) {
    HttpResponse<byte[]> plain = CLIENT.send(server.request("/").build(), HttpResponse.BodyHandlers.ofByteArray());
    HttpResponse<byte[]> packed = CLIENT.send(server.request("/").header("Accept-Encoding", "gzip").build(), HttpResponse.BodyHandlers.ofByteArray());
    System.out.println("co najmniej 5 razy mniej: " + (packed.body().length * 5 < plain.body().length)); // true
    List<User> read = GSON.fromJson(new String(unpack(packed), StandardCharsets.UTF_8), new TypeToken<List<User>>() { });
    System.out.println("te same dane: " + read.equals(users)); // true
}`) },
    11: { prompt: 'Pobierz produkty i wypisz trzy najtańsze dostępne, z ceną. Gdy dostępnych jest mniej, wypisz tyle, ile jest.', hint: 'filter, sorted(Comparator.comparing(...)), limit(3). Cena jako BigDecimal.', solution: imp(...S_IMP, LI, TT, 'math.BigDecimal', 'util.Comparator') + SERWER + `record Product(String name, BigDecimal price, boolean available) { }

` + main(`String json = """
        [{"name":"buty","price":199.90,"available":true},
         {"name":"czapka","price":39.00,"available":true},
         {"name":"szalik","price":25.50,"available":false},
         {"name":"kurtka","price":350.00,"available":true},
         {"name":"rękawice","price":45.00,"available":true}]
        """;
try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, json))) {
    List<Product> products = GSON.fromJson(send(server.request("/produkty")).body(), new TypeToken<List<Product>>() { });
    products.stream().filter(Product::available)
            .sorted(Comparator.comparing(Product::price)).limit(3)
            .forEach(p -> System.out.println(p.name() + " " + p.price() + " zł")); // czapka 39.00, rękawice 45.00, buty 199.90
}
// Gdy API ma parametry sortowania i limitu, użyj ich. Nie pobieraj wtedy całej listy.`) },
    12: { prompt: 'Posortuj pobrane nazwiska po polsku: Łoś, Zając, Lis, Ćma, Czajka. Porównaj ze zwykłym sortowaniem tekstów.', hint: 'Collator.getInstance(Locale.of("pl")). Zwykłe sortowanie stawia polskie litery na końcu.', solution: imp(G, TT, LI, 'text.Collator', 'util.Locale') + `record Person(String name) { }

` + main(`String json = "[{\\"name\\":\\"Łoś\\"},{\\"name\\":\\"Zając\\"},{\\"name\\":\\"Lis\\"},{\\"name\\":\\"Ćma\\"},{\\"name\\":\\"Czajka\\"}]";
List<String> names = new Gson().fromJson(json, new TypeToken<List<Person>>() { }).stream().map(Person::name).toList();
System.out.println(names.stream().sorted().toList()); // [Czajka, Lis, Zając, Ćma, Łoś]
System.out.println(names.stream().sorted(Collator.getInstance(Locale.of("pl"))).toList()); // [Czajka, Ćma, Lis, Łoś, Zając]`, '') },
    13: { prompt: 'Wyślij użytkownika „Zoë Żółć <zoe@a.pl>” POST-em. Serwer odsyła to samo. Sprawdź przez equals(), czy nic się nie zmieniło po drodze.', hint: 'Content-Type: application/json i BodyPublishers.ofString(), które używa UTF-8.', solution: imp(...S_IMP) + SERWER + USER + main(`User user = new User(7, "Zoë Żółć", "<zoe@a.pl>");
try (LocalServer server = new LocalServer(exchange -> {
    boolean json = "application/json".equals(exchange.getRequestHeaders().getFirst("Content-Type"));
    reply(exchange, json ? 200 : 415, new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
})) {
    String text = GSON.toJson(user);
    System.out.println(text); // znaki < i > są zapisane jako \\u003c i \\u003e, to nadal ten sam tekst
    HttpResponse<String> response = send(server.request("/echo")
            .header("Content-Type", "application/json").POST(HttpRequest.BodyPublishers.ofString(text)));
    System.out.println(response.statusCode()); // 200
    System.out.println(GSON.fromJson(response.body(), User.class).equals(user)); // true
}`) },
    14: { prompt: 'API dodało pole „phone”, a innym razem zgubiło „name”. Pokaż, że Gson nie protestuje w żadnym przypadku. Dopisz require(), które wykryje drugi.', hint: 'Dodatkowe pola są pomijane, a brakujące mają null. Sprawdź tylko te, których potrzebujesz.', solution: imp(G, IOE) + USER + `static User require(User user) throws IOException {
    if (user == null) throw new IOException("pusta odpowiedź");
    if (user.id() <= 0) throw new IOException("brak pola id");
    if (user.name() == null || user.name().isBlank()) throw new IOException("brak pola name");
    return user; // email jest nieobowiązkowy
}

` + main(`String[] answers = {
        "{\\"id\\":1,\\"name\\":\\"Ala\\",\\"phone\\":\\"600\\"}",
        "{\\"id\\":2,\\"fullName\\":\\"Olek\\"}",
        "{\\"error\\":\\"przerwa\\"}"};
for (String json : answers) {
    User user = new Gson().fromJson(json, User.class);
    System.out.print(user + " -> ");
    try {
        System.out.println(require(user).name());
    } catch (IOException e) {
        System.out.println(e.getMessage());
    }
}
// Ala; brak pola name; brak pola id`, '') },
    15: { prompt: 'Serwer zwraca użytkownika (200) albo {"error":"…"} (404). Zamień to na typ Result: Found lub Failed. Obsłuż oba w switch.', hint: 'sealed interface z dwoma rekordami. O typie decyduje kod, a nie wygląd JSON.', solution: imp(...S_IMP) + SERWER + USER + `sealed interface Result permits Found, Failed { }
record Found(User user) implements Result { }
record Failed(int status, String reason) implements Result { }
record ApiError(String error) { }

static Result load(LocalServer server, String path) throws Exception {
    HttpResponse<String> response = send(server.request(path));
    if (response.statusCode() == 200) return new Found(GSON.fromJson(response.body(), User.class));
    return new Failed(response.statusCode(), GSON.fromJson(response.body(), ApiError.class).error());
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    boolean known = exchange.getRequestURI().getPath().equals("/users/1");
    reply(exchange, known ? 200 : 404, known ? GSON.toJson(new User(1, "Ala", "a@a.pl")) : "{\\"error\\":\\"nie ma takiej osoby\\"}");
})) {
    for (String path : new String[]{"/users/1", "/users/9"}) {
        System.out.println(switch (load(server, path)) {
            case Found(User user) -> "cześć, " + user.name();
            case Failed(int status, String reason) -> status + ": " + reason;
        });
    }
}
// cześć, Ala; 404: nie ma takiej osoby`) },
    16: { prompt: 'Napisz jedną metodę <T> T get(ścieżka, TypeToken<T>). Pobierz nią użytkownika, listę liczb i mapę. Każda ma dostać właściwy typ bez rzutowania.', hint: 'Gson ma fromJson(String, TypeToken<T>). Dla zwykłej klasy: TypeToken.get(User.class).', solution: imp(...S_IMP, LI, MAP, TT) + SERWER + USER + `static <T> T get(LocalServer server, String path, TypeToken<T> type) throws Exception {
    HttpResponse<String> response = send(server.request(path));
    if (response.statusCode() != 200) throw new IOException("kod " + response.statusCode());
    return GSON.fromJson(response.body(), type);
}

` + main(`Map<String, String> answers = Map.of(
        "/user", "{\\"id\\":1,\\"name\\":\\"Ala\\"}",
        "/numbers", "[3,4]",
        "/capitals", "{\\"PL\\":\\"Warszawa\\"}");
try (LocalServer server = new LocalServer(exchange -> {
    String json = answers.get(exchange.getRequestURI().getPath());
    reply(exchange, json == null ? 404 : 200, json == null ? "{}" : json);
})) {
    User user = get(server, "/user", TypeToken.get(User.class));
    List<Integer> numbers = get(server, "/numbers", new TypeToken<>() { });
    Map<String, String> capitals = get(server, "/capitals", new TypeToken<>() { });
    System.out.println(user.name() + " " + (numbers.get(0) + numbers.get(1)) + " " + capitals.get("PL")); // Ala 7 Warszawa
    try {
        get(server, "/brak", TypeToken.get(User.class));
    } catch (IOException e) {
        System.out.println(e.getMessage()); // kod 404
    }
}`) },
    17: { prompt: 'Kursy walut przychodzą jako {"EUR":{"buy":4.20,"sell":4.35},…}. Odczytaj mapę i przelicz 100 EUR na złote. Obsłuż nieznaną walutę.', hint: 'Map<String, Rate>. Kwoty jako BigDecimal, zaokrąglenie do 2 miejsc.', solution: imp(G, TT, MAP, 'math.BigDecimal', 'math.RoundingMode') + `record Rate(BigDecimal buy, BigDecimal sell) { }

static String exchange(Map<String, Rate> rates, String currency, String amount) {
    Rate rate = rates.get(currency);
    if (rate == null) return "nie znam waluty " + currency;
    return new BigDecimal(amount).multiply(rate.buy()).setScale(2, RoundingMode.HALF_UP) + " zł";
}

` + main(`String json = "{\\"EUR\\":{\\"buy\\":4.20,\\"sell\\":4.35},\\"USD\\":{\\"buy\\":3.61,\\"sell\\":3.75}}";
Map<String, Rate> rates = new Gson().fromJson(json, new TypeToken<Map<String, Rate>>() { });
System.out.println(rates.keySet()); // [EUR, USD]
System.out.println(exchange(rates, "EUR", "100")); // 420.00 zł
System.out.println(exchange(rates, "USD", "19.99")); // 72.16 zł
System.out.println(exchange(rates, "CHF", "100")); // nie znam waluty CHF`, '') },
    18: { prompt: 'Numer wiadomości to 9007199254740993. Odczytaj go przez Map<String, Object> i przez rekord z long. Która wersja kłamie?', hint: 'W Object Gson zapisuje każdą liczbę jako double, a ten ma ok. 15–17 cyfr.', solution: imp(G, 'com.google.gson.GsonBuilder', 'com.google.gson.ToNumberPolicy', TT, MAP) + `record Message(long id) { }

` + main(`String json = "{\\"id\\":9007199254740993}";
Map<String, Object> map = new Gson().fromJson(json, new TypeToken<Map<String, Object>>() { });
System.out.println(map.get("id").getClass().getSimpleName() + " " + ((Double) map.get("id")).longValue()); // Double 9007199254740992
System.out.println(new Gson().fromJson(json, Message.class).id()); // 9007199254740993

Gson exact = new GsonBuilder().setObjectToNumberStrategy(ToNumberPolicy.LONG_OR_DOUBLE).create();
System.out.println(exact.fromJson(json, new TypeToken<Map<String, Object>>() { }).get("id")); // 9007199254740993
// JavaScript ma ten sam kłopot, dlatego wiele API wysyła wielkie numery jako tekst.`, '') },
    19: { prompt: 'Sprawdź pobranych użytkowników i zbierz wszystkie problemy naraz: numer wiersza, puste imię, e-mail bez @, powtórzone id.', hint: 'Lista opisów zamiast wyjątku przy pierwszym błędzie. Set.add() zwraca false dla powtórki.', solution: imp(G, TT, LI, AL, 'util.HashSet', 'util.Set') + USER + `static List<String> problems(List<User> users) {
    List<String> result = new ArrayList<>();
    Set<Integer> ids = new HashSet<>();
    for (int i = 0; i < users.size(); i++) {
        User user = users.get(i);
        String where = "wiersz " + (i + 1) + ": ";
        if (user == null) {
            result.add(where + "pusty"); // np. po zbędnym przecinku w tablicy
            continue;
        }
        if (user.name() == null || user.name().isBlank()) result.add(where + "brak imienia");
        if (user.email() == null || !user.email().contains("@")) result.add(where + "zły e-mail");
        if (!ids.add(user.id())) result.add(where + "powtórzone id " + user.id());
    }
    return result;
}

` + main(`String json = "[{\\"id\\":1,\\"name\\":\\"Ala\\",\\"email\\":\\"a@a.pl\\"},{\\"id\\":2,\\"name\\":\\" \\",\\"email\\":\\"olek\\"},{\\"id\\":1,\\"name\\":\\"Ewa\\",\\"email\\":\\"e@a.pl\\"},]";
List<User> users = new Gson().fromJson(json, new TypeToken<List<User>>() { });
problems(users).forEach(System.out::println);
// wiersz 2: brak imienia; wiersz 2: zły e-mail; wiersz 3: powtórzone id 1; wiersz 4: pusty`, '') },
    20: { prompt: 'Z dużej odpowiedzi potrzebujesz tylko data.weather[0].temp. Napisz find(json, "data", "weather", "0", "temp") zwracające Optional i niewywracające się na brakach.', hint: 'JsonParser.parseString() i schodzenie po JsonObject lub JsonArray.', solution: imp('com.google.gson.JsonArray', 'com.google.gson.JsonElement', 'com.google.gson.JsonObject', 'com.google.gson.JsonParser', 'util.Optional') + `static Optional<JsonElement> find(String json, String... path) {
    JsonElement current = JsonParser.parseString(json);
    for (String step : path) {
        JsonElement next = null;
        if (current instanceof JsonObject object) {
            next = object.get(step);
        } else if (current instanceof JsonArray array && step.matches("\\\\d{1,6}") && Integer.parseInt(step) < array.size()) {
            next = array.get(Integer.parseInt(step));
        }
        if (next == null || next.isJsonNull()) return Optional.empty();
        current = next;
    }
    return Optional.of(current);
}

` + main(`String json = "{\\"data\\":{\\"city\\":\\"Lublin\\",\\"weather\\":[{\\"temp\\":-3.5,\\"wind\\":null}]}}";
System.out.println(find(json, "data", "weather", "0", "temp").map(JsonElement::getAsDouble).orElse(0.0)); // -3.5
System.out.println(find(json, "data", "city").map(JsonElement::getAsString).orElse("?")); // Lublin
System.out.println(find(json, "data", "weather", "0", "wind").isPresent()); // false, bo null
System.out.println(find(json, "data", "weather", "5", "temp").isPresent()); // false
System.out.println(find(json, "inne", "pole").isPresent()); // false`, '') },
    21: { prompt: 'Napisz serwer z listą użytkowników: GET zwraca wszystkich, POST dodaje i nadaje id. Zły JSON lub brak imienia to 400 z opisem, a nie 500.', hint: 'Łap JsonParseException w obsłudze żądania. Wątki są różne, więc użyj listy bezpiecznej dla wątków.', solution: imp(...S_IMP, LI, 'util.concurrent.CopyOnWriteArrayList', AI, MAP, JPE) + SERWER + USER + `static class UsersApi implements HttpHandler {
    private final List<User> users = new CopyOnWriteArrayList<>();
    private final AtomicInteger ids = new AtomicInteger();

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        switch (exchange.getRequestMethod()) {
            case "GET" -> reply(exchange, 200, GSON.toJson(users));
            case "POST" -> add(exchange);
            default -> reply(exchange, 405, "{}");
        }
    }

    private void add(HttpExchange exchange) throws IOException {
        String text = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        User sent;
        try {
            sent = GSON.fromJson(text, User.class);
        } catch (JsonParseException e) {
            reply(exchange, 400, GSON.toJson(Map.of("error", "to nie jest poprawny JSON")));
            return;
        }
        if (sent == null || sent.name() == null || sent.name().isBlank()) {
            reply(exchange, 400, GSON.toJson(Map.of("error", "podaj name")));
            return;
        }
        User saved = new User(ids.incrementAndGet(), sent.name(), sent.email()); // id od klienta pomijam
        users.add(saved);
        reply(exchange, 201, GSON.toJson(saved));
    }
}

` + main(`try (LocalServer server = new LocalServer(new UsersApi())) {
    for (String json : new String[]{"{\\"id\\":99,\\"name\\":\\"Ala\\"}", "{\\"name\\":", "{\\"email\\":\\"x@a.pl\\"}"}) {
        HttpResponse<String> response = send(server.request("/users").POST(HttpRequest.BodyPublishers.ofString(json)));
        System.out.println(response.statusCode() + " " + response.body());
    }
    System.out.println(send(server.request("/users")).body()); // [{"id":1,"name":"Ala"}]
}
// 201 {"id":1,"name":"Ala"}; 400 …poprawny JSON; 400 …podaj name`) },
    22: { prompt: 'API używa nazw order_id i created_at, a datę zapisuje jako „2026-12-01”. Odczytaj to do rekordu z nazwami w stylu Javy i typem LocalDate, a potem zapisz z powrotem.', hint: '@SerializedName przy polu i własny TypeAdapter<LocalDate>. Bez adaptera będzie wyjątek.', solution: imp(G, 'com.google.gson.GsonBuilder', 'com.google.gson.TypeAdapter', 'com.google.gson.annotations.SerializedName', 'com.google.gson.stream.JsonReader', 'com.google.gson.stream.JsonWriter', IOE, 'time.LocalDate') + `record Order(@SerializedName("order_id") int orderId, @SerializedName("created_at") LocalDate createdAt) { }

static class DateAdapter extends TypeAdapter<LocalDate> {
    @Override
    public void write(JsonWriter out, LocalDate date) throws IOException {
        out.value(date.toString()); // 2026-12-01
    }

    @Override
    public LocalDate read(JsonReader in) throws IOException {
        return LocalDate.parse(in.nextString());
    }
}

` + main(`Gson gson = new GsonBuilder().registerTypeAdapter(LocalDate.class, new DateAdapter().nullSafe()).create();
Order order = gson.fromJson("{\\"order_id\\":7,\\"created_at\\":\\"2026-12-01\\"}", Order.class);
System.out.println(order.orderId() + ", termin zwrotu " + order.createdAt().plusDays(14)); // 7, termin zwrotu 2026-12-15
System.out.println(gson.toJson(order)); // {"order_id":7,"created_at":"2026-12-01"}
System.out.println(gson.fromJson("{\\"order_id\\":8,\\"created_at\\":null}", Order.class).createdAt()); // null`, '') },
    23: { prompt: 'Lista jest podzielona na strony. Pobieraj, aż next będzie null. Zabezpiecz się przed serwerem, który w kółko podaje tę samą stronę.', hint: 'Pole next zawiera ścieżkę następnej strony. Zapamiętuj odwiedzone w Set.', solution: imp(...S_IMP, LI, AL, 'util.HashSet', MAP, 'util.Set') + SERWER + `record Page(List<String> items, String next) { }

static List<String> all(LocalServer server, String first) throws Exception {
    List<String> result = new ArrayList<>();
    Set<String> visited = new HashSet<>();
    for (String path = first; path != null; ) {
        if (!visited.add(path)) throw new IOException("strona " + path + " drugi raz");
        HttpResponse<String> response = send(server.request(path));
        if (response.statusCode() != 200) throw new IOException("kod " + response.statusCode());
        Page page = GSON.fromJson(response.body(), Page.class);
        result.addAll(page.items());
        path = page.next();
    }
    return result;
}

` + main(`Map<String, Page> pages = Map.of(
        "/1", new Page(List.of("buty", "czapka"), "/2"),
        "/2", new Page(List.of("szalik"), null),
        "/petla", new Page(List.of("x"), "/petla"));
try (LocalServer server = new LocalServer(exchange ->
        reply(exchange, 200, GSON.toJson(pages.get(exchange.getRequestURI().getPath()))))) {
    System.out.println(all(server, "/1")); // [buty, czapka, szalik]
    try {
        all(server, "/petla");
    } catch (IOException e) {
        System.out.println(e.getMessage()); // strona /petla drugi raz
    }
}`) },
    24: { prompt: 'Ustaw limit żądania 200 ms. Serwer raz odpowiada od razu, raz po 700 ms. Rozróżnij: gotowe, za wolno, serwer nie działa.', hint: 'timeout() w HttpRequest rzuca HttpTimeoutException. Brak serwera to ConnectException.', solution: imp(...S_IMP, 'net.ConnectException', 'net.http.HttpTimeoutException', 'time.Duration') + SERWER + `static String load(HttpRequest.Builder request) throws Exception {
    try {
        return send(request.timeout(Duration.ofMillis(200))).body();
    } catch (HttpTimeoutException e) {
        return "za wolno";
    } catch (ConnectException e) {
        return "serwer nie działa";
    }
}

` + main(`LocalServer server = new LocalServer(exchange -> {
    if (exchange.getRequestURI().getPath().equals("/wolno")) {
        try {
            Thread.sleep(700);
        } catch (InterruptedException e) {
            throw new IOException(e);
        }
    }
    reply(exchange, 200, "\\"gotowe\\"");
});
send(server.request("/rozgrzewka")); // pierwsze żądanie w programie bywa wolniejsze
System.out.println(load(server.request("/szybko"))); // "gotowe"
System.out.println(load(server.request("/wolno"))); // za wolno
HttpRequest.Builder late = server.request("/szybko");
server.close();
System.out.println(load(late)); // serwer nie działa`) },
    25: { prompt: 'Zsumuj ceny 0.10 i 0.20 z JSON jako double i jako BigDecimal. Pokaż też zapis ceny 5.00 z powrotem do JSON.', hint: 'BigDecimal bierze dokładnie te cyfry, które są w tekście.', solution: imp(G, TT, LI, 'math.BigDecimal') + `record Loose(double price) { }
record Exact(BigDecimal price) { }

` + main(`Gson gson = new Gson();
String json = "[{\\"price\\":0.10},{\\"price\\":0.20}]";
double loose = gson.fromJson(json, new TypeToken<List<Loose>>() { }).stream().mapToDouble(Loose::price).reduce(0, Double::sum);
BigDecimal exact = gson.fromJson(json, new TypeToken<List<Exact>>() { }).stream().map(Exact::price).reduce(BigDecimal.ZERO, BigDecimal::add);
System.out.println(loose); // 0.30000000000000004
System.out.println(exact); // 0.30
System.out.println(gson.toJson(new Loose(5.00)) + " " + gson.toJson(new Exact(new BigDecimal("5.00")))); // {"price":5.0} {"price":5.00}
// Inny częsty sposób: kwota w groszach jako liczba całkowita.`, '') },
    26: { prompt: 'Pobierz użytkownika, a potem jego zamówienia pod adresem z jego id. Zrób to przez sendAsync() i thenCompose(). Obsłuż brak użytkownika.', hint: 'Drugie żądanie zależy od wyniku pierwszego. join() opakowuje wyjątek w CompletionException.', solution: imp(...S_IMP, LI, TT, CF, 'util.concurrent.CompletionException') + SERWER + USER + `static <T> CompletableFuture<T> get(LocalServer server, String path, TypeToken<T> type) {
    return CLIENT.sendAsync(server.request(path).build(), HttpResponse.BodyHandlers.ofString())
            .thenApply(response -> {
                if (response.statusCode() != 200) throw new IllegalStateException(path + ": kod " + response.statusCode());
                return GSON.fromJson(response.body(), type);
            });
}

static String orders(LocalServer server, String login) {
    try {
        return get(server, "/users/" + login, TypeToken.get(User.class))
                .thenCompose(user -> get(server, "/orders/" + user.id(), new TypeToken<List<String>>() { })
                        .thenApply(orders -> user.name() + ": " + orders))
                .join();
    } catch (CompletionException e) {
        return e.getCause().getMessage();
    }
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    switch (exchange.getRequestURI().getPath()) {
        case "/users/ala" -> reply(exchange, 200, "{\\"id\\":7,\\"name\\":\\"Ala\\"}");
        case "/orders/7" -> reply(exchange, 200, "[\\"buty\\",\\"czapka\\"]");
        default -> reply(exchange, 404, "{}");
    }
})) {
    System.out.println(orders(server, "ala")); // Ala: [buty, czapka]
    System.out.println(orders(server, "nikt")); // /users/nikt: kod 404
}`) },
    27: { prompt: 'Serwer wysyła 100 000 pomiarów. Policz średnią, czytając po jednym elemencie, bez listy w pamięci.', hint: 'BodyHandlers.ofInputStream() i JsonReader: beginArray(), hasNext(), fromJson(reader, …), endArray().', solution: imp(...S_IMP, 'com.google.gson.stream.JsonReader', 'io.InputStream', 'io.InputStreamReader', 'io.OutputStreamWriter', 'io.Writer') + SERWER + `record Measure(int id, double value) { }

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    exchange.sendResponseHeaders(200, 0); // wysyłka w porcjach
    try (exchange; Writer out = new OutputStreamWriter(exchange.getResponseBody(), StandardCharsets.UTF_8)) {
        out.write("[");
        for (int i = 0; i < 100_000; i++) {
            if (i > 0) out.write(",");
            out.write("{\\"id\\":" + i + ",\\"value\\":" + i % 10 + "}"); // same liczby, więc sklejanie jest bezpieczne
        }
        out.write("]");
    }
})) {
    HttpResponse<InputStream> response = CLIENT.send(server.request("/pomiary").build(), HttpResponse.BodyHandlers.ofInputStream());
    long count = 0;
    double sum = 0;
    try (JsonReader reader = new JsonReader(new InputStreamReader(response.body(), StandardCharsets.UTF_8))) {
        reader.beginArray();
        while (reader.hasNext()) {
            Measure measure = GSON.fromJson(reader, Measure.class); // w pamięci jest tylko jeden
            sum += measure.value();
            count++;
        }
        reader.endArray(); // urwana odpowiedź skończy się tu wyjątkiem
    }
    System.out.println(count + " pomiarów, średnia " + sum / count); // 100000 pomiarów, średnia 4.5
}`) },
    28: { prompt: 'Strona główna potrzebuje trzech niezależnych danych po 200 ms każde. Pobierz je naraz. Gdy jedna usługa zawiedzie, pokaż resztę.', hint: 'sendAsync() dla każdego adresu, a exceptionally() daje wartość zastępczą.', solution: imp(...S_IMP, LI, CF) + SERWER + `static CompletableFuture<String> get(LocalServer server, String path) {
    return CLIENT.sendAsync(server.request(path).build(), HttpResponse.BodyHandlers.ofString())
            .thenApply(response -> {
                if (response.statusCode() != 200) throw new IllegalStateException("kod " + response.statusCode());
                return GSON.fromJson(response.body(), String.class);
            })
            .exceptionally(e -> "chwilowo niedostępne");
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    try {
        Thread.sleep(200);
    } catch (InterruptedException e) {
        throw new IOException(e);
    }
    String path = exchange.getRequestURI().getPath();
    reply(exchange, path.equals("/pogoda") ? 503 : 200, "\\"dane " + path + "\\"");
})) {
    long start = System.nanoTime();
    List<String> paths = List.of("/koszyk", "/pogoda", "/nowosci");
    List<CompletableFuture<String>> parts = paths.stream().map(path -> get(server, path)).toList(); // toList() uruchamia wszystkie
    for (int i = 0; i < paths.size(); i++) System.out.println(paths.get(i) + ": " + parts.get(i).join());
    System.out.println("krócej niż po kolei: " + ((System.nanoTime() - start) / 1_000_000 < 550)); // true
}
// /koszyk: dane /koszyk, /pogoda: chwilowo niedostępne, /nowosci: dane /nowosci`) },
    29: { prompt: 'Stare API zwraca {"id","name"}, nowe {"id","firstName","lastName"}, a status zamówienia bywa nieznany. Zamień oba na własny typ Person i nie zgub nowego statusu.', hint: 'Jeden rekord z polami obu wersji i metoda toPerson(). Nieznany enum to w Gson null.', solution: imp(G) + `enum Status { ACTIVE, BLOCKED, UNKNOWN }

record Person(int id, String name, Status status) { } // typ używany w reszcie programu

record PersonJson(int id, String name, String firstName, String lastName, Status status) { // typ z obcego API
    Person toPerson() {
        String fullName = name != null ? name : firstName + " " + lastName;
        return new Person(id, fullName, status == null ? Status.UNKNOWN : status);
    }
}

` + main(`String[] answers = {
        "{\\"id\\":1,\\"name\\":\\"Ala Kos\\",\\"status\\":\\"ACTIVE\\"}",
        "{\\"id\\":2,\\"firstName\\":\\"Olek\\",\\"lastName\\":\\"Lis\\",\\"status\\":\\"ON_HOLIDAY\\"}"};
for (String json : answers) System.out.println(new Gson().fromJson(json, PersonJson.class).toPerson());
// Person[id=1, name=Ala Kos, status=ACTIVE], Person[id=2, name=Olek Lis, status=UNKNOWN]
// Dzięki toPerson() zmiana w obcym API nie rozlewa się po całym programie.`, '') },
    30: { prompt: 'Złóż klasę JsonClient z get() i post(): limit czasu, sprawdzenie kodu, zamiana JSON, własny wyjątek z kodem. Pokaż sukces, dodanie, 404 i zepsuty JSON.', hint: 'Wspólna prywatna metoda send(). Wyjątek niech niesie kod, a dla złego JSON 0.', solution: imp(...S_IMP, LI, 'util.concurrent.CopyOnWriteArrayList', TT, JPE, 'time.Duration') + SERWER + USER + `static class ApiException extends IOException {
    final int status;

    ApiException(int status, String message) {
        super(message);
        this.status = status;
    }
}

record JsonClient(LocalServer server) {
    <T> T get(String path, TypeToken<T> type) throws IOException, InterruptedException {
        return exchange(server.request(path), type);
    }

    <T> T post(String path, Object body, TypeToken<T> type) throws IOException, InterruptedException {
        return exchange(server.request(path).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(GSON.toJson(body))), type);
    }

    private <T> T exchange(HttpRequest.Builder request, TypeToken<T> type) throws IOException, InterruptedException {
        HttpResponse<String> response = CLIENT.send(request.timeout(Duration.ofSeconds(3)).build(),
                HttpResponse.BodyHandlers.ofString());
        int status = response.statusCode();
        if (status / 100 != 2) throw new ApiException(status, "serwer odpowiedział " + status);
        try {
            T value = GSON.fromJson(response.body(), type);
            if (value == null) throw new ApiException(0, "pusta odpowiedź");
            return value;
        } catch (JsonParseException e) {
            throw new ApiException(0, "zepsuty JSON");
        }
    }
}

` + main(`List<User> users = new CopyOnWriteArrayList<>(List.of(new User(1, "Ala", "a@a.pl")));
try (LocalServer server = new LocalServer(exchange -> {
    String path = exchange.getRequestURI().getPath();
    if (path.equals("/zepsute")) {
        reply(exchange, 200, "{\\"id\\":");
    } else if (!path.equals("/users")) {
        reply(exchange, 404, "{}");
    } else if (exchange.getRequestMethod().equals("POST")) {
        User sent = GSON.fromJson(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8), User.class);
        User saved = new User(users.size() + 1, sent.name(), sent.email());
        users.add(saved);
        reply(exchange, 201, GSON.toJson(saved));
    } else {
        reply(exchange, 200, GSON.toJson(users));
    }
})) {
    JsonClient client = new JsonClient(server);
    System.out.println(client.post("/users", new User(0, "Olek", "o@a.pl"), TypeToken.get(User.class)).id()); // 2
    List<User> read = client.get("/users", new TypeToken<>() { });
    System.out.println(read.stream().map(User::name).toList()); // [Ala, Olek]
    for (String path : new String[]{"/brak", "/zepsute"}) {
        try {
            client.get(path, TypeToken.get(User.class));
        } catch (ApiException e) {
            System.out.println(path + ": " + e.getMessage() + ", status " + e.status);
        }
    }
}
// /brak: serwer odpowiedział 404, status 404; /zepsute: zepsuty JSON, status 0`) },
  },
  quiz: {
    1: Q('B', 'W jakiej kolejności obsłużyć odpowiedź API?', ['Obiekt, kod, tekst', 'Kod, zamiana na obiekt, sprawdzenie pól', 'Pola, kod, zamiana na obiekt', 'Zamiana na obiekt, a kod tylko po wyjątku'], 'Przy błędzie JSON zwykle ma inne pola. Bez sprawdzenia kodu dostaniesz obiekt z samymi null.'),
    2: Q('A', 'Co zwraca response.body() przy BodyHandlers.ofString()?', ['Tekst odpowiedzi', 'Gotowy obiekt', 'Mapę pól', 'Tekst tylko wtedy, gdy serwer wysłał JSON'], 'HttpClient nie zna Gsona ani JSON. Zamiana na obiekt to osobny krok.'),
    3: Q('A', 'Po co TypeToken przy List<User>?', ['Żeby Gson znał typ elementów', 'Żeby lista była szybsza', 'Żeby serwer przyjął żądanie', 'Żeby Gson sprawdził uprawnienia użytkownika'], 'W działającym programie z List<User> zostaje samo List. TypeToken zapamiętuje pełny typ.'),
    4: Q('D', 'JSON ma pole, którego nie ma w rekordzie. Co zrobi Gson?', ['Rzuci wyjątek', 'Doda pole do rekordu', 'Zwróci null', 'Pominie je'], 'Dzięki temu nowe pole w API nie psuje starego programu. Jackson domyślnie rzuca tu wyjątek.'),
    5: Q('B', 'Kiedy sprawdzić statusCode()?', ['Nigdy, robi to HttpClient', 'Przed fromJson()', 'Po zapisie do bazy', 'Tylko wtedy, gdy obiekt okaże się pusty'], 'HttpClient nie rzuca wyjątku dla 404 ani 500.'),
    6: Q('C', 'Co wypisze:', ['User[id=1, name=Ala]', '{id:1,name:Ala}', '{"id":1,"name":"Ala"}', '["id","name"]'], 'toJson() zapisuje nazwy pól i teksty w cudzysłowach, a liczby bez nich.', M(U, 'System.out.println(new Gson().toJson(new User(1, "Ala")));')),
    7: Q('B', 'Co wypisze:', ['null', 'zepsuty', 'User', 'Ala'], 'Tekst urywa się w środku, więc Gson rzuca JsonSyntaxException.', M(U, 'try {\n    System.out.println(new Gson().fromJson("{\\"id\\":1,\\"name\\":\\"Al", User.class));\n} catch (JsonSyntaxException e) {\n    System.out.println("zepsuty");\n}')),
    8: Q('B', 'Za co lubimy rekordy przy danych z API?', ['Same pobierają dane', 'Krótki zapis i gotowe equals()', 'Same sprawdzają pola', 'Można zmieniać ich pola w dowolnej chwili'], 'Pola rekordu są stałe. Sprawdzenie wartości dopisz w konstruktorze.'),
    9: Q('D', 'Jak odczytać Content-Type z odpowiedzi?', ['response.type()', 'response.body().type()', 'request.header("Content-Type")', 'response.headers().firstValue("Content-Type")'], 'Dostaniesz Optional. Wielkość liter w nazwie nie ma znaczenia.'),
    10: Q('D', 'Testujesz klienta obcego API. Czemu na lokalnym serwerze?', ['Obce API nie zna JSON', 'HttpClient działa tylko lokalnie', 'Gson wymaga adresu localhost', 'Zawsze odpowie tak samo, także błędem'], 'Prawdziwe API może się zmienić, mieć limit zapytań albo nie działać.'),
    11: Q('C', 'Co jest poprawnym JSON?', ["{'imie':'Ala'}", '{imie:"Ala"}', '{"imie":"Ala"}', '{"imie":"Ala",} z przecinkiem na końcu'], 'Nazwy i teksty muszą być w podwójnych cudzysłowach. Gson bywa pobłażliwy, ale inne programy nie.'),
    12: Q('D', 'Czego nie da się zapisać w JSON wprost?', ['Listy', 'Wartości null', 'Liczby ujemnej', 'Daty jako osobnego typu'], 'Datę zapisuje się tekstem, np. "2026-12-01". Umów się na jeden format.'),
    13: Q('C', 'Co wypisze:', ['wyjątek', 'Ala', 'null', 'pusty tekst'], 'Pola name nie ma w JSON, więc Gson zostawia null i nic nie zgłasza.', M(U, 'User user = new Gson().fromJson("{\\"id\\":1}", User.class);\nSystem.out.println(user.name());')),
    14: Q('C', 'Co wypisze:', ['User', 'String', 'LinkedTreeMap', 'wyjątek'], 'List.class nie mówi, co jest w środku, więc Gson zrobił mapę.', M(U, 'List<?> list = new Gson().fromJson("[{\\"id\\":1}]", List.class);\nSystem.out.println(list.get(0).getClass().getSimpleName());')),
    15: Q('A', 'fromJson(json, List.class) się udało, a błąd wyszedł kilka metod dalej. Jaki?', ['ClassCastException', 'FileNotFoundException', 'JsonSyntaxException', 'ConnectException przy próbie użycia elementu listy'], 'Lista ma w środku mapy, a nie obiekty User. Kompilator dał tylko ostrzeżenie.'),
    16: Q('A', 'Co wypisze:', ['{"id":1}', '{"id":1,"name":null}', '{"id":1,"name":""}', 'wyjątek'], 'Gson domyślnie pomija pola z null. serializeNulls() to zmienia.', M(U, 'System.out.println(new Gson().toJson(new User(1, null)));')),
    17: Q('D', 'Czemu nie używać rekordu z obcego API w całym programie?', ['Rekordy są powolne', 'Gson zabrania', 'Nie da się go wypisać', 'Zmiana w API zepsułaby wszystko naraz'], 'Zamień go na własny typ w jednym miejscu.'),
    18: Q('B', 'Co wypisze:', ['0', 'błąd', 'abc', 'null'], 'Tekstu „abc” nie da się zamienić na int.', M(U, 'try {\n    System.out.println(new Gson().fromJson("{\\"id\\":\\"abc\\"}", User.class).id());\n} catch (JsonSyntaxException e) {\n    System.out.println("błąd");\n}')),
    19: Q('D', 'Co wypisze:', ['0', 'wyjątek', 'null', '7'], 'Gson zamienia tekst z liczbą na int. Nie wszystkie biblioteki są tak pobłażliwe.', M(U, 'System.out.println(new Gson().fromJson("{\\"id\\":\\"7\\"}", User.class).id());')),
    20: Q('C', 'Serwer daje 404 i {"error":"nie ma"}. Co zwróci fromJson(tekst, User.class)?', ['Wyjątek', 'null', 'Obiekt z zerem i null w polach', 'Obiekt z tekstem „nie ma” w pierwszym polu'], 'Pole error jest nieznane, więc zostaje pominięte. Dlatego najpierw sprawdź kod.'),
    21: Q('C', 'Wysyłasz JSON do Springa i dostajesz 415. Czego brakuje?', ['Limitu czasu', 'Nagłówka Cookie', 'Content-Type: application/json', 'Pustej linii na początku wysyłanego tekstu'], 'BodyPublishers.ofString() nie dopisuje typu. Musisz podać go sam.'),
    22: Q('B', 'Kiedy użyć setPrettyPrinting()?', ['Przy każdym żądaniu', 'Gdy JSON ma czytać człowiek', 'Gdy lista jest pusta', 'Gdy serwer nie przyjmuje polskich znaków'], 'Wcięcia zwiększają rozmiar. Między programami wysyłaj wersję zwartą.'),
    23: Q('B', 'Co wypisze:', ['pusty tekst', 'null', 'wyjątek', '{}'], 'Pusta treść nie jest dla Gsona błędem. Sprawdź null, zanim użyjesz wyniku.', M(U, 'System.out.println(new Gson().fromJson("", User.class));')),
    24: Q('B', 'Co wypisze:', ['wyjątek', '0', 'null', '-1'], 'Pola id nie ma, a int nie może być null, więc zostaje 0.', M(U, 'System.out.println(new Gson().fromJson("{\\"name\\":\\"Ala\\"}", User.class).id());')),
    25: Q('C', 'Musisz odróżnić „wiek 0” od „nie podano wieku”. Jaki typ pola?', ['int', 'double', 'Integer', 'boolean, bo ma dokładnie dwie wartości'], 'Przy braku pola Integer będzie null, a int pokaże mylące 0.'),
    26: Q('C', 'Co wypisze:', ['Ala', 'wyjątek', '0', '5'], 'Dla Gsona „ID” i „id” to dwa różne pola, więc id nie przyszło.', M(U, 'System.out.println(new Gson().fromJson("{\\"ID\\":5}", User.class).id());')),
    27: Q('A', 'API używa pola first_name, a Ty chcesz firstName. Co zrobić?', ['Dodać @SerializedName("first_name")', 'Zmienić tekst przez replace()', 'Nazwać pole przypadkowo', 'Poprosić serwer o wysyłanie nazw wielkimi literami'], 'Dla całego API możesz ustawić FieldNamingPolicy.LOWER_CASE_WITH_UNDERSCORES.'),
    28: Q('B', 'Czemu nie sklejać JSON przez +?', ['Jest za krótki', 'Cudzysłów w danych go zepsuje', 'Java nie zna znaku {', 'Serwer rozpozna, że tekst napisał człowiek'], 'Co gorsza, użytkownik może dopisać własne pole. toJson() zabezpiecza dane.'),
    29: Q('A', 'Co wypisze:', ['"Ala \\"M\\""', '"Ala "M""', 'Ala M', 'wyjątek'], 'Gson dopisał ukośniki przed cudzysłowami z danych.', M('', 'System.out.println(new Gson().toJson("Ala \\"M\\""));')),
    30: Q('A', 'Imię od użytkownika to: Ala","admin":true,"x":". Sklejasz z nim JSON. Co grozi?', ['Dopisze pole admin', 'Tylko dłuższy tekst', 'Zawsze wyjątek', 'Serwer zamieni wszystkie litery na małe'], 'To wstrzykiwanie do JSON. Użyj toJson(), a na serwerze i tak sprawdzaj uprawnienia.'),
    31: Q('C', 'Co wypisze:', ['null', 'wyjątek', '3', '[1,2]'], 'TypeToken podał pełny typ, więc elementy to prawdziwe Integer.', M('', 'List<Integer> list = new Gson().fromJson("[1,2]", new TypeToken<List<Integer>>() { });\nSystem.out.println(list.get(0) + list.get(1));')),
    32: Q('A', 'Co wypisze:', ['1.0', '1', 'null', 'wyjątek'], 'Do Object Gson zapisuje każdą liczbę jako Double.', M('', 'Map<String, Object> map = new Gson().fromJson("{\\"id\\":1}", new TypeToken<Map<String, Object>>() { });\nSystem.out.println(map.get("id"));')),
    33: Q('D', 'Numery wiadomości mają 17 cyfr i ostatnia się zmienia. Co jest przyczyną?', ['Zły serwer', 'Za krótki limit czasu', 'Brak nagłówka Accept', 'Odczyt do Object, czyli double'], 'Użyj rekordu z long. W JavaScript kłopot jest ten sam, więc API często wysyłają tekst.'),
    34: Q('B', 'Jaki typ wybrać na cenę z JSON?', ['double', 'BigDecimal', 'float', 'String i liczenie długości napisu'], 'double nie zapisze dokładnie 0.10. Gson odczyta BigDecimal prosto z cyfr w tekście.'),
    35: Q('D', 'Co wypisze:', ['0.1', '0.10000000000000001', 'wyjątek', '0.10'], 'BigDecimal zachowuje także zero na końcu.', M('record Item(java.math.BigDecimal price) { }', 'System.out.println(new Gson().fromJson("{\\"price\\":0.10}", Item.class).price());')),
    36: Q('D', 'toJson() z polem LocalDate rzuca JsonIOException. Co zrobić?', ['Zmienić strefę czasową', 'Zapisać datę wielkimi literami', 'Dodać throws', 'Zarejestrować adapter dla LocalDate'], 'Gson próbuje zajrzeć do prywatnych pól klasy z JDK, a Java na to nie pozwala.'),
    37: Q('D', 'W jakim formacie wysyłać datę i godzinę między krajami?', ['„dzisiaj 12:00”', '12/01/26', 'Czas lokalny bez strefy', 'ISO 8601 ze strefą, np. 2026-12-01T10:00:00Z'], '12/01 to dla jednych grudzień, a dla innych styczeń. Litera Z oznacza UTC.'),
    38: Q('C', 'Co wypisze:', ['LOST', 'wyjątek', 'null', 'NEW'], 'Nieznaną nazwę enum Gson zamienia po cichu na null.', M('enum Status { NEW, SENT }\nrecord Order(Status status) { }', 'System.out.println(new Gson().fromJson("{\\"status\\":\\"LOST\\"}", Order.class).status());')),
    39: Q('A', 'API dodało nowy status zamówienia. Co powinien zrobić Twój program?', ['Pokazać „nieznany” i działać dalej', 'Zakończyć się', 'Uznać za anulowane', 'Usunąć zamówienie, którego nie rozumie'], 'Zapisz też wartość w logu, żeby ktoś dopisał obsługę.'),
    40: Q('C', 'Co wypisze:', ['2', 'wyjątek', '3', '1'], 'Gson przyjmuje przecinek na końcu i dokłada element null. Inne biblioteki zgłoszą tu błąd.', M('', 'List<Integer> list = new Gson().fromJson("[1,2,]", new TypeToken<List<Integer>>() { });\nSystem.out.println(list.size());')),
    41: Q('D', 'Co wypisze:', ['Lublin', 'null', 'wyjątek', 'Łódź'], 'Najpierw obiekt address, potem jego pole city.', M('record Address(String city) { }\nrecord Person(Address address) { }', 'Person person = new Gson().fromJson("{\\"address\\":{\\"city\\":\\"Łódź\\"}}", Person.class);\nSystem.out.println(person.address().city());')),
    42: Q('C', 'person.address().city() rzuca NullPointerException, choć JSON był poprawny. Czemu?', ['Miasto ma polskie litery', 'Rekordów nie wolno zagnieżdżać', 'W JSON nie było address', 'Gson odczytuje tylko pierwszy poziom danych'], 'Poprawny JSON to nie to samo co pełne dane. Sprawdź pola przed użyciem.'),
    43: Q('A', 'Lista items bywa nieobecna. Jak uniknąć null w całym programie?', ['Zamienić null na List.of() w konstruktorze rekordu', 'Łapać NullPointerException', 'Sprawdzać w każdej pętli', 'Zawsze dodawać do listy jeden pusty element'], 'Gson tworzy rekord przez jego konstruktor, więc ta zamiana zadziała.'),
    44: Q('C', 'Co wypisze:', ['null', 'wyjątek', '0', '1'], 'Konstruktor rekordu zamienił brak listy na pustą listę.', M('record Page(List<String> items) {\n    Page {\n        if (items == null) items = List.of();\n    }\n}', 'System.out.println(new Gson().fromJson("{}", Page.class).items().size());')),
    45: Q('A', 'Ile obiektów HttpClient powinien mieć program?', ['Jeden, używany wielokrotnie', 'Nowy na każde żądanie', 'Po jednym na metodę HTTP', 'Tyle, ile jest rdzeni pomnożone przez dwa'], 'Trzyma otwarte połączenia i własne wątki. Można go używać z wielu wątków naraz.'),
    46: Q('B', 'Co wypisze:', ['PT30S', 'Optional.empty', '0', 'null'], 'Limitu nie ustawiono, więc żądanie może czekać bez końca.', M('', 'HttpRequest request = HttpRequest.newBuilder(URI.create("http://sklep.pl")).build();\nSystem.out.println(request.timeout());')),
    47: Q('A', 'Czym różni się connectTimeout od timeout w żądaniu?', ['Pierwszy dotyczy łączenia, drugi czekania na odpowiedź', 'Niczym', 'Drugi działa tylko dla POST', 'Pierwszy ustawia serwer, a drugi klient'], 'Ustaw oba: krótszy na łączenie, dłuższy na odpowiedź.'),
    48: Q('A', 'Jaki wyjątek rzuci send() po przekroczeniu limitu żądania?', ['HttpTimeoutException', 'JsonSyntaxException', 'IllegalStateException', 'Żaden, zwróci odpowiedź z kodem 408'], 'To podklasa IOException, więc łap ją wcześniej niż ogólny IOException.'),
    49: Q('B', 'Co wypisze:', ['404', 'odmowa', '-1', 'null'], 'Na porcie 1 nikt nie słucha, więc nie ma żadnej odpowiedzi.', M('', 'HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:1/")).build();\ntry {\n    System.out.println(HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).statusCode());\n} catch (ConnectException e) {\n    System.out.println("odmowa");\n}')),
    50: Q('C', 'send() rzuca InterruptedException. Co zrobić w catch?', ['Nic', 'Wysłać żądanie jeszcze raz', 'Przywrócić znacznik: Thread.currentThread().interrupt()', 'Zamienić wyjątek na odpowiedź z kodem 200'], 'Ktoś prosi wątek o zakończenie. Potem przerwij pracę albo rzuć własny wyjątek.'),
    51: Q('D', 'Co zwraca sendAsync()?', ['Tekst', 'HttpResponse', 'Thread', 'CompletableFuture z odpowiedzią'], 'Program idzie dalej, a wynik odbierasz później, np. przez thenApply() lub join().'),
    52: Q('B', 'Trzy niezależne API odpowiadają po 200 ms. Ile potrwa sendAsync() dla wszystkich?', ['Ok. 600 ms', 'Ok. 200 ms', 'Ok. 67 ms', 'Tyle, co suma czasów i dodatkowa sekunda'], 'Czekanie nakłada się na siebie. Uruchom wszystkie, a dopiero potem wołaj join().'),
    53: Q('A', 'sendAsync(…).join() wewnątrz pętli po adresach. Co jest nie tak?', ['Czeka na każdy po kolei', 'join() usuwa wynik', 'Adresy się pomieszają', 'Pętla wyśle każde żądanie dwa razy'], 'Najpierw zbierz wszystkie CompletableFuture w liście, a potem na nie czekaj.'),
    54: Q('A', 'Drugie żądanie potrzebuje id z pierwszego. Która metoda CompletableFuture?', ['thenCompose()', 'allOf()', 'exceptionally()', 'complete(), wywołane przed pierwszym żądaniem'], 'Funkcja zwraca tu kolejny CompletableFuture, a thenCompose() łączy je w jeden.'),
    55: Q('A', 'Pogoda na stronie sklepu nie odpowiada. Co jest rozsądne?', ['Pokazać sklep bez pogody', 'Pokazać błąd 500', 'Czekać do skutku', 'Zamknąć sklep, dopóki pogoda nie wróci'], 'Dodatek nie powinien psuć głównej funkcji. Pomaga exceptionally() z wartością zastępczą.'),
    56: Q('C', 'Odpowiedź to lista 2 GB. Jak ją przetworzyć?', ['ofString() i fromJson()', 'Zwiększyć ekran', 'ofInputStream() i JsonReader', 'Skrócić ją metodą substring() do rozmiaru listy'], 'JsonReader czyta po jednym elemencie, więc pamięć zostaje mała.'),
    57: Q('B', 'Co wypisze:', ['3', '6', '123', '0'], 'Pętla czyta kolejne liczby i dodaje je bez tworzenia listy.', M('', 'var reader = new com.google.gson.stream.JsonReader(new java.io.StringReader("[1,2,3]"));\nint sum = 0;\nreader.beginArray();\nwhile (reader.hasNext()) sum += reader.nextInt();\nreader.endArray();\nSystem.out.println(sum);')),
    58: Q('B', 'Nie znasz budowy odpowiedzi. Czym ją obejrzeć w kodzie?', ['new User()', 'JsonParser.parseString()', 'HttpRequest.newBuilder()', 'String.length(), bo zdradza liczbę pól'], 'Dostaniesz drzewo JsonElement i sprawdzisz, czy to obiekt, lista czy wartość.'),
    59: Q('B', 'Co wypisze:', ['1', '2', 'null', '[1,2]'], 'Elementy tablicy liczy się od zera, więc drugi ma indeks 1.', M('', 'JsonObject object = JsonParser.parseString("{\\"a\\":[1,2]}").getAsJsonObject();\nSystem.out.println(object.getAsJsonArray("a").get(1).getAsInt());')),
    60: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', 'null'], 'Pole istnieje, tylko ma wartość null. Brak pola dałby false.', M('', 'JsonObject object = JsonParser.parseString("{\\"a\\":null}").getAsJsonObject();\nSystem.out.println(object.has("a"));')),
    61: Q('D', 'Czym w PATCH różni się {"phone":null} od {}?', ['Niczym', 'Drugi to błędny JSON', 'Pierwszy usuwa klienta', 'Pierwszy czyści telefon, drugi go nie rusza'], 'Po zamianie na rekord oba dają null. Różnicę pokaże has() w JsonObject.'),
    62: Q('B', 'Lista ma 10 000 pozycji w stronach po 100. Skąd wiedzieć, kiedy skończyć?', ['Po 60 sekundach', 'Z pola next lub totalPages', 'Gdy odpowiedź ma kod 200', 'Po pierwszej stronie, bo reszta jest taka sama'], 'Dodaj też własny limit stron. Zepsuty serwer może podawać next bez końca.'),
    63: Q('A', 'Pobierasz strony ?page=1, 2, 3, a w tym czasie ktoś dodaje produkt. Co może się stać?', ['Jeden produkt pojawi się dwa razy', 'Serwer się zatrzyma', 'Wszystkie strony będą puste', 'JSON zmieni się w XML po drugiej stronie'], 'Wszystko przesuwa się o jedno miejsce. Pomaga kursor „po ostatnim id” albo usuwanie powtórek.'),
    64: Q('C', 'API przyjmuje ?limit=10. Potrzebujesz 10 produktów. Co zrobić?', ['Pobrać wszystko i uciąć', 'Wysłać 10 żądań', 'Użyć limit=10', 'Poprosić o 1000, bo zapas się przyda'], 'Mniej danych w sieci i mniej pracy po obu stronach.'),
    65: Q('D', 'Jak wysłać obiekt POST-em?', ['POST(user)', 'GET() i toString()', 'header("User", user.name())', 'POST(BodyPublishers.ofString(gson.toJson(user)))'], 'HttpClient wysyła bajty, więc najpierw zamień obiekt na JSON. Dodaj Content-Type.'),
    66: Q('A', 'Jakiego kodowania używa BodyPublishers.ofString(tekst)?', ['UTF-8', 'Zależnego od systemu', 'ASCII', 'Takiego, jakie wybierze serwer po odebraniu'], 'Tego wymaga JSON wysyłany między programami. Polskie litery przejdą bez kłopotu.'),
    67: Q('D', 'Co wypisze:', ['GET', 'PUT', 'null', 'POST'], 'Metoda POST() ustawia nazwę metody i treść jednocześnie.', M('', 'HttpRequest request = HttpRequest.newBuilder(URI.create("http://sklep.pl"))\n        .POST(HttpRequest.BodyPublishers.ofString("{}")).build();\nSystem.out.println(request.method());')),
    68: Q('D', 'Co wypisze:', ['wyjątek', 'null', '0', '2'], 'Publisher zna długość treści z góry: dwa znaki, czyli dwa bajty.', M('', 'System.out.println(HttpRequest.BodyPublishers.ofString("{}").contentLength());')),
    69: Q('B', 'Klucz do płatnego API jest wpisany w kodzie na GitHubie. Co zrobić najpierw?', ['Skasować plik', 'Unieważnić klucz', 'Zmienić nazwę zmiennej', 'Zmienić repozytorium na prywatne i zapomnieć'], 'Zostaje w historii, a roboty znajdują klucze w minuty. Nowy trzymaj w zmiennej środowiska.'),
    70: Q('B', 'Gdzie wysłać klucz API, gdy dokumentacja daje wybór?', ['W adresie ?key=…', 'W nagłówku', 'W nazwie pliku', 'W opisie produktu, bo tam nikt nie zajrzy'], 'Adresy trafiają do logów i historii. Nagłówki zwykle nie.'),
    71: Q('C', 'Co zapisać w logu, gdy JSON jest zepsuty?', ['Nic', 'Całą odpowiedź z danymi klientów', 'Adres, kod i krótki początek treści', 'Hasło, którym łączyliśmy się z serwerem'], 'Początek zwykle zdradza przyczynę, np. <html>. Pełna treść może zawierać dane osobowe.'),
    72: Q('A', 'Komunikat: „Expected BEGIN_OBJECT but was BEGIN_ARRAY”. Co to znaczy?', ['Przyszła lista, a czekasz na obiekt', 'Serwer nie działa', 'Brakuje pola id', 'Obiekt jest za duży, by zmieścić się w pamięci'], 'Użyj new TypeToken<List<User>>() { } zamiast User.class.'),
    73: Q('D', 'Komunikat: „Expected BEGIN_OBJECT but was STRING at line 1 column 1”. Co pewnie przyszło?', ['Pusta lista', 'Obiekt bez pól', 'Liczba', 'Zwykły tekst albo HTML'], 'Wypisz początek treści i kod odpowiedzi.'),
    74: Q('D', 'Co wypisze:', ['[]', 'null', 'wyjątek', '{}'], 'Pusta mapa staje się pustym obiektem. Pusta lista dałaby [].', M('', 'System.out.println(new Gson().toJson(new HashMap<String, Integer>()));')),
    75: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek', 'null'], 'Rekordy porównują wartości pól, a po drodze nic się nie zmieniło.', M(U, 'Gson gson = new Gson();\nUser user = new User(1, "Żółć");\nSystem.out.println(gson.fromJson(gson.toJson(user), User.class).equals(user));')),
    76: Q('B', 'Pole password jest w klasie User, którą zwracasz jako JSON. Co zrobić?', ['Zmienić nazwę na pwd', 'Zwracać osobny rekord bez hasła', 'Ustawić hasło na wielkie litery', 'Włączyć setPrettyPrinting(), żeby je rozdzielić'], 'transient też je pominie, ale osobny typ chroni przed następnym dodanym polem.'),
    77: Q('D', 'Co wypisze:', ['{"login":"ala","pass":"x"}', '{"pass":"x"}', 'wyjątek', '{"login":"ala"}'], 'Pól oznaczonych transient Gson nie zapisuje.', M('static class Account {\n    String login = "ala";\n    transient String pass = "x";\n}', 'System.out.println(new Gson().toJson(new Account()));')),
    78: Q('C', 'Czemu znaki < i & wychodzą jako \\u003c i \\u0026?', ['Gson psuje dane', 'Serwer ich nie zna', 'Gson zabezpiecza JSON wstawiany do HTML', 'To szyfrowanie, które trzeba potem odwrócić'], 'Po odczytaniu to te same znaki. Wyłącza to disableHtmlEscaping().'),
    79: Q('C', 'Ten sam JSON wysyłasz z gzip. Kiedy da to najwięcej?', ['Przy odpowiedzi 20 bajtów', 'Przy zdjęciu JPEG', 'Przy długiej liście obiektów', 'Przy kodzie 204, bo nie ma w nim treści'], 'Nazwy pól powtarzają się w każdym elemencie, więc świetnie się pakują.'),
    80: Q('D', 'Prosisz o gzip przez HttpClient. Co jeszcze musisz zrobić?', ['Nic, rozpakuje sam', 'Zmienić port', 'Użyć HTTP/2', 'Rozpakować treść przez GZIPInputStream'], 'Inaczej ofString() da krzaczki. Sprawdź nagłówek Content-Encoding.'),
    81: Q('C', 'Klient wysyła do Twojego serwera zepsuty JSON. Jaki kod zwrócić?', ['200', '500', '400', '503, dopóki klient się nie poprawi'], 'To pomyłka klienta. Złap JsonParseException i dodaj krótki opis.'),
    82: Q('A', 'Klient tworzy użytkownika i podaje id: 1. Co powinien zrobić serwer?', ['Nadać własne id', 'Zastąpić użytkownika 1', 'Dodać drugiego z tym samym id', 'Usunąć wszystkie numery i nadać je od nowa'], 'Danym od klienta nie ufaj. Osobny rekord bez pola id rozwiązuje sprawę.'),
    83: Q('A', 'Czemu new TypeToken<List<User>>() { } ma klamry?', ['Tworzą podklasę pamiętającą typ', 'To pusta lista', 'To błąd składni', 'Oznaczają początek obiektu w tekście JSON'], 'Zwykły obiekt nie pamięta typu z nawiasów ostrych, ale podklasa już tak.'),
    84: Q('A', 'Co wypisze:', ['Warszawa', 'PL', 'null', '{PL=Warszawa}'], 'Obiekt JSON z dowolnymi nazwami pól najwygodniej odczytać do mapy.', M('', 'Map<String, String> map = new Gson().fromJson("{\\"PL\\":\\"Warszawa\\"}", new TypeToken<Map<String, String>>() { });\nSystem.out.println(map.get("PL"));')),
    85: Q('B', 'Po co limit rozmiaru treści, którą przyjmuje Twój serwer?', ['Żeby JSON był ładniejszy', 'Żeby jedno żądanie nie zajęło całej pamięci', 'Żeby klient pisał krótsze imiona', 'Żeby Gson mógł sprawdzić kolejność pól'], 'Czytaj readNBytes(limit + 1), a przy nadmiarze odpowiedz 413.'),
    86: Q('C', 'Czy fromJson() sprawdzi, że e-mail jest poprawny?', ['Tak, zawsze', 'Tak, w rekordzie', 'Nie, sprawdza tylko typy', 'Tak, o ile pole nazywa się dokładnie „email”'], 'Zasady dopisz sam: w konstruktorze rekordu albo w metodzie sprawdzającej.'),
    87: Q('C', 'Co wypisze:', ['-1', '0', 'zły wiek', 'null'], 'Gson wywołał konstruktor rekordu, a ten odrzucił wartość.', M('record Person(int age) {\n    Person {\n        if (age < 0) throw new IllegalArgumentException();\n    }\n}', 'try {\n    System.out.println(new Gson().fromJson("{\\"age\\":-1}", Person.class).age());\n} catch (RuntimeException e) {\n    System.out.println("zły wiek");\n}')),
    88: Q('D', 'Walidacja znajduje błędy w trzech polach. Co zwrócić użytkownikowi?', ['Tylko pierwszy', 'Losowy', 'Sam kod 400', 'Wszystkie trzy z nazwami pól'], 'Inaczej poprawia formularz trzy razy z rzędu.'),
    89: Q('A', 'Czym Jackson różni się domyślnie od Gsona?', ['Zgłasza nieznane pola', 'Nie zna list', 'Nie działa ze Springiem', 'Zapisuje dane w XML zamiast w JSON'], 'W Spring Boot to ustawienie jest wyłączone, więc nieznane pola są tam pomijane.'),
    90: Q('B', 'Piszesz w Spring Boot. Jak najprościej pobrać JSON jako obiekt?', ['Socket i split()', 'RestClient i body(User.class)', 'HttpURLConnection', 'Zapisać odpowiedź do pliku i wczytać ją ręcznie'], 'RestClient sam użyje Jacksona, a dla kodów 4xx i 5xx rzuci wyjątek.'),
    91: Q('B', 'Kursy walut zmieniają się raz dziennie, a pytasz co sekundę. Co zmienić?', ['Pytać z dwóch wątków', 'Trzymać wynik w pamięci', 'Skrócić limit czasu', 'Pobierać kursy z losowo wybranych serwerów'], 'Program przyspieszy, a dostawca nie zablokuje Cię za zbyt wiele zapytań.'),
    92: Q('C', 'API zwróciło 429. Co to znaczy dla programu?', ['Zły JSON', 'Brak uprawnień', 'Pytasz za często, zwolnij', 'Serwer skończył obsługę tej wersji API'], 'Sprawdź Retry-After i ogranicz liczbę żądań naraz.'),
    93: Q('D', 'W dokumentacji jest „amount”: 1999. Co sprawdzić przed użyciem?', ['Czy liczba jest parzysta', 'Czy Gson zna liczby', 'Czy serwer stoi w Polsce', 'Czy to złote, czy grosze'], 'JSON nie zna jednostek. Pomyłka oznacza kwotę 100 razy za dużą lub za małą.'),
    94: Q('D', 'Co wypisze:', ['19.99', '1999', '199.9', '19.99 zł'], 'Kwota w groszach jest liczbą całkowitą, a przecinek przesuwa się dopiero przy wypisaniu.', M('', 'long grosze = 1999;\nSystem.out.println(java.math.BigDecimal.valueOf(grosze, 2) + " zł");')),
    95: Q('B', 'Usługa zmienia nazwę pola name na fullName. Jak nie zepsuć klientów?', ['Zmienić w nocy', 'Przez pewien czas wysyłać oba pola', 'Wysyłać je na zmianę', 'Zwracać kod 500, żeby klienci zauważyli zmianę'], 'Potem usuń stare w nowej wersji API, np. /v2.'),
    96: Q('B', 'Która zmiana w API jest bezpieczna dla starych klientów?', ['Usunięcie pola', 'Dodanie nowego pola', 'Zmiana liczby na tekst', 'Zmiana listy na pojedynczy obiekt'], 'Dobry klient pomija nieznane pola. Pozostałe zmiany psują odczyt.'),
    97: Q('A', 'Jak sprawdzić, że Twój klient dobrze obsługuje zepsuty JSON?', ['Lokalny serwer, który go wyśle', 'Czekać na awarię dostawcy', 'Usunąć bibliotekę Gson', 'Poprosić dostawcę, by wyłączył swój serwer'], 'Tak samo sprawdzisz 500, pustą treść i zbyt wolną odpowiedź.'),
    98: Q('C', 'Kod 200, ale obiekt ma same null. Od czego zacząć?', ['Od zmiany biblioteki', 'Od zwiększenia pamięci', 'Od porównania nazw pól z treścią', 'Od ponownego uruchomienia komputera'], 'Wypisz response.body(). Często dane są głębiej, np. w polu data.'),
    99: Q('D', 'Rekrutacja: „pobierz dane z API”. Co odróżnia dobre rozwiązanie?', ['Najkrótszy kod', 'Własny parser JSON', 'Nowy HttpClient w pętli', 'Obsługa błędów, limity czasu i test'], 'Sam sukces umie pokazać każdy. Powiedz też, co zrobisz z brakującym polem.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Poprawny JSON to pełne dane', 'HttpClient sam zgłasza kod 500', 'Do list wystarczy List.class', 'Sprawdź kod, zamień na obiekt i sprawdź pola'], 'Do tego jeden klient, limity czasu i JSON tworzony przez bibliotekę.'),
  },
  grafiki: [
    { plik: 'q-lista', pytania: [3, 14, 15, 83], svg: ['warstwy', { title: '[{"id":1,"name":"Ala"}]',
      alt: 'List.class daje listę map i wyjątek przy użyciu. TypeToken z List User daje prawdziwe obiekty User.',
      rows: [{ name: 'List.class', desc: 'element to mapa {id=1.0, name=Ala}', tag: 'LinkedTreeMap', tone: 'vio' }, { name: 'User u = lista.get(0)', desc: 'mapa to nie User', tag: 'wyjątek', tone: 'no' }, { name: 'TypeToken<List<User>>', desc: 'element to User[id=1, name=Ala]', tag: 'User', tone: 'ok' }], note: 'Zamiana się udaje, a błąd wychodzi później, w innym miejscu.' }] },
    { plik: 'q-blad', pytania: [20, 1, 5], svg: ['przeplyw', { title: 'Błąd, który udaje użytkownika',
      alt: 'Serwer odpowiada 404 z polem error, kod nie jest sprawdzony, Gson pomija nieznane pole i powstaje User z zerem i null.',
      steps: [{ code: '404', lines: ['{"error":', '"nie ma"}'], tone: 'host' }, { code: 'bez kodu', lines: ['program nie', 'patrzy na 404'], tone: 'no' }, { code: 'Gson', lines: ['pola error', 'nie zna, pomija'], tone: 'vio' }, { code: 'User', lines: ['id = 0', 'name = null'], tone: 'no' }],
      note: 'Żadnego wyjątku. Pusty użytkownik może trafić do bazy.' }] },
    { plik: 'q-numer', pytania: [33, 32], svg: ['warstwy', { title: '{"id": 9007199254740993}',
      alt: 'Map String Object daje 9007199254740992, bo double ma za mało cyfr. Rekord z long daje dokładny numer.',
      rows: [{ name: 'Map<String, Object>', desc: '9007199254740992', tag: 'Double, źle', tone: 'no' }, { name: 'record z long', desc: '9007199254740993', tag: 'dokładnie', tone: 'ok' }], note: 'Zmieniła się tylko ostatnia cyfra, więc łatwo to przeoczyć.' }] },
    { plik: 'q-naraz', pytania: [52, 53], svg: ['warstwy', { title: 'Trzy żądania po 200 ms',
      alt: 'join w pętli: 0 do 200, 200 do 400, 400 do 600 ms, razem 600. Najpierw wszystkie sendAsync, potem join: około 200 ms.',
      rows: [{ name: 'join() w pętli', desc: '0–200,  200–400,  400–600 ms', tag: 'ok. 600 ms', tone: 'no' }, { name: 'najpierw wszystkie', desc: '0–200,  0–200,  0–200 ms, potem join()', tag: 'ok. 200 ms', tone: 'ok' }], note: 'Lista CompletableFuture musi powstać, zanim zaczniesz czekać.' }] },
    { plik: 'q-strony', pytania: [63], svg: ['warstwy', { title: 'Ktoś dodał produkt między stronami',
      alt: 'Strona 1 to A i B. Potem dochodzi N na początku. Strona 2 to teraz B i C, więc B pojawia się drugi raz.',
      rows: [{ name: 'strona 1', desc: 'pobrane: A, B     (na serwerze: A B C D)', tag: 'A B', tone: 'ok' }, { name: 'dochodzi N', desc: 'na serwerze: N A B C D', tag: 'przesunięcie', tone: 'vio' }, { name: 'strona 2', desc: 'pobrane: B, C     (trzecia i czwarta pozycja)', tag: 'B drugi raz', tone: 'no' }, { name: 'kursor', desc: '„dwa następne po B” zawsze da C, D', tag: 'C D', tone: 'ok' }], note: 'Usunięcie produktu działa odwrotnie: jeden zostanie pominięty.' }] },
  ],
};
