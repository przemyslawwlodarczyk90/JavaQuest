// 06/10 HttpURLConnection
const imp = (...n) => n.length ? [...new Set(n)].map(x => x.startsWith('com.') ? x : 'java.' + x).sort().map(x => `import ${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.io.*;\nimport java.net.*;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
// obiekt bez laczenia sie z siecia
const O = body => M('', 'var connection = (HttpURLConnection) URI.create("http://sklep.pl/buty").toURL().openConnection();\n' + body);
// serwer odsyla metode i tresc, a kod bierze ze sciezki
const H = (kod, body) => 'import com.sun.net.httpserver.HttpServer;\n' + M('', `HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/", exchange -> { // odsyła metodę i treść, które dostał
    String text = exchange.getRequestMethod() + new String(exchange.getRequestBody().readAllBytes());
    exchange.sendResponseHeaders(${kod}, text.length());
    exchange.getResponseBody().write(text.getBytes());
    exchange.close();
});
server.start();
URL url = URI.create("http://localhost:" + server.getAddress().getPort() + "/").toURL();
var connection = (HttpURLConnection) url.openConnection();
${body}
server.stop(0);`);
const IA = 'net.InetAddress', ISA = 'net.InetSocketAddress', URI = 'net.URI', HUC = 'net.HttpURLConnection', IOE = 'io.IOException', IST = 'io.InputStream', SC = 'nio.charset.StandardCharsets', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', AI = 'util.concurrent.atomic.AtomicInteger', EX = 'util.concurrent.Executors', CHM = 'util.concurrent.ConcurrentHashMap';
const HE = 'com.sun.net.httpserver.HttpExchange', HH = 'com.sun.net.httpserver.HttpHandler', HS = 'com.sun.net.httpserver.HttpServer';
const S_IMP = [IA, ISA, URI, HUC, IOE, IST, SC, EX, HE, HH, HS];
const SERWER = `// mały serwer na tym komputerze, zamykany przez try
static class LocalServer implements AutoCloseable {
    private final HttpServer server;

    LocalServer(HttpHandler handler) throws IOException {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/", handler);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.start();
    }

    HttpURLConnection open(String method, String path) throws IOException {
        String address = "http://localhost:" + server.getAddress().getPort() + path;
        var connection = (HttpURLConnection) URI.create(address).toURL().openConnection();
        connection.setRequestMethod(method);
        connection.setConnectTimeout(3000);
        connection.setReadTimeout(3000);
        return connection;
    }

    @Override
    public void close() {
        server.stop(0);
    }
}

static String received(HttpExchange exchange) throws IOException { // treść, którą przysłał klient
    return new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
}

static void reply(HttpExchange exchange, int status, String text) throws IOException {
    byte[] body = text.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length); // -1: bez treści
    if (body.length > 0) exchange.getResponseBody().write(body);
    exchange.close();
}

`;
const KLIENT = `record Response(int status, String body) { }

static Response send(HttpURLConnection connection, String body) throws IOException {
    if (body != null) {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        connection.setDoOutput(true);
        connection.setFixedLengthStreamingMode(bytes.length);
        connection.getOutputStream().write(bytes);
    }
    int status = connection.getResponseCode();
    InputStream in = status >= 400 ? connection.getErrorStream() : connection.getInputStream();
    if (in == null) return new Response(status, ""); // błąd bez treści
    try (in) {
        return new Response(status, new String(in.readAllBytes(), StandardCharsets.UTF_8));
    }
}

`;
const K = SERWER + KLIENT;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Pobrać stronę to jedno. Prawdziwy program jeszcze wysyła dane, usuwa, sprawdza kod wyniku i czyta opis błędu. `HttpURLConnection` umie to wszystko, ale kilka rzeczy robi po cichu: zmienia metodę po przekierowaniu, a czasem wysyła żądanie dwa razy.' },
    { naglowek: 'Czym jest HttpURLConnection', nowyNaglowek: 'Połączenie, które zna HTTP', tekst: 'To podklasa `URLConnection`. Dla adresu `http` lub `https` dostajesz ją z `openConnection()`, wystarczy rzutować. Dochodzą trzy ważne rzeczy: metoda, kod wyniku i osobny strumień z treścią błędu.' },
    { naglowek: 'HttpURLConnection jako specjalizowany formularz zamówienia', nowyNaglowek: 'Jak okienko na poczcie', tekst: 'Mówisz, co chcesz zrobić: odebrać, nadać, wycofać. To metoda. Podajesz paczkę: to treść. Urzędnik odpowiada numerem: „przyjęte” albo „brak adresu”. Przy odmowie dostajesz kartkę z powodem, ale z **innego okienka**: `getErrorStream()`.' },
    { naglowek: 'getInputStream() vs getErrorStream() — kluczowa różnica', nowyNaglowek: 'Skąd czytać odpowiedź?', tekst: 'Najpierw kod, potem właściwy strumień:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'getResponseCode() wybiera strumień',
      alt: 'Dla 200 działa getInputStream. Dla 404 i 500 getInputStream rzuca wyjątek, a treść jest w getErrorStream. Błąd bez treści daje null.',
      rows: [{ name: '200, 201, 204', desc: 'getInputStream(), przy 204 pusty', tag: 'treść', tone: 'ok' }, { name: '404, 400, 500', desc: 'getErrorStream(), bo getInputStream() rzuca wyjątek', tag: 'opis błędu', tone: 'host' }, { name: 'błąd bez treści', desc: 'getErrorStream() zwraca null', tag: 'null', tone: 'no' }], note: 'Opis błędu często mówi dokładnie, które pole jest złe. Nie wyrzucaj go.' }] } },
    { naglowek: 'Żądanie GET', nowyNaglowek: 'Praktyka: jedna metoda do czytania', tekst: 'Taka metoda wystarczy dla każdej odpowiedzi:', kod: `static String body(HttpURLConnection connection) throws IOException {
    int status = connection.getResponseCode();       // tu leci żądanie
    InputStream in = status >= 400
            ? connection.getErrorStream()
            : connection.getInputStream();
    if (in == null) return "";                       // błąd bez treści
    try (in) {
        return new String(in.readAllBytes(), StandardCharsets.UTF_8);
    }
}` },
    { naglowek: 'Żądanie POST — wysyłanie ciała żądania', nowyNaglowek: 'Praktyka: wysłanie JSON', tekst: 'Kolejność ma znaczenie: ustawienia, treść, dopiero potem odpowiedź:', kod: `var connection = (HttpURLConnection) url.openConnection();
connection.setRequestMethod("POST");
connection.setDoOutput(true);                        // będę wysyłać treść
connection.setRequestProperty("Content-Type", "application/json");
connection.setConnectTimeout(3000);
connection.setReadTimeout(5000);

byte[] json = "{\\"imie\\":\\"Ala\\"}".getBytes(StandardCharsets.UTF_8);
connection.setFixedLengthStreamingMode(json.length);
try (OutputStream out = connection.getOutputStream()) {
    out.write(json);
}
int status = connection.getResponseCode();           // np. 201` },
    { naglowek: 'Jak napisać kompletne żądanie HTTP z obsługą błędów', nowyNaglowek: 'Co dzieje się po przekierowaniu?', tekst: 'Domyślnie klasa sama idzie za `Location`. Przy POST bywa to groźne:', kod: '', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Wysyłasz POST, a serwer przekierowuje',
      alt: '301, 302 i 303: drugie żądanie to GET bez treści. 307: POST z treścią. 308: Java zostaje przy odpowiedzi 308.',
      rows: [{ name: '301, 302, 303', desc: 'drugie żądanie to GET, treść znika', tag: 'zmiana metody', tone: 'no' }, { name: '307', desc: 'drugie żądanie to POST z tą samą treścią', tag: 'bez zmian', tone: 'ok' }, { name: '308', desc: 'ta klasa nie idzie dalej, widzisz kod 308', tag: 'sam obsłuż', tone: 'host' }], note: 'Typowy przypadek: POST na http, serwer odsyła 301 na inny adres i dane przepadają.' }] } },
    { naglowek: 'disconnect() i przekierowania', nowyNaglowek: 'Ciche ponowienie', tekst: 'Gdy serwer zerwie połączenie bez odpowiedzi, klasa może wysłać POST **drugi raz**, nie mówiąc o tym. Zamówienie zapisze się wtedy dwa razy. Chroni przed tym `setFixedLengthStreamingMode()` albo numer żądania, po którym serwer pozna powtórkę. `disconnect()` zamyka gniazdo. Zwykle lepiej doczytać odpowiedź i zostawić je do ponownego użycia.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Starsze aplikacje i biblioteki, które łączą się z płatnościami lub kurierem.\n- Aplikacje na Androida.\n- Małe programy bez dodatkowych zależności.\n- Kod, który masz przenieść na `HttpClient`.\n- Szukanie przyczyny: „serwer zwraca 400, a my nie wiemy dlaczego”.' },
    { naglowek: 'Pułapka: getInputStream() na odpowiedzi błędu', nowyNaglowek: 'Pułapki', tekst: '- `getInputStream()` przy 400 i wyżej rzuca wyjątek, a opis błędu przepada.\n- `getErrorStream()` bywa `null`.\n- `setRequestMethod("PATCH")` nie działa: `Invalid HTTP method`.\n- GET z zapisaną treścią po cichu zmienia się w POST.\n- Domyślny typ treści to formularz, a nie JSON.\n- Długość treści licz w bajtach, a nie w znakach.' },
    { naglowek: 'getInputStream() bez sprawdzenia kodu statusu', nowyNaglowek: 'Źle: błąd bez powodu', tekst: 'Serwer napisał „cena musi być większa od 0”, ale nikt tego nie zobaczy:', kod: `connection.setRequestMethod("POST");
connection.getOutputStream().write(json);     // ProtocolException: brak setDoOutput(true)

try {
    read(connection.getInputStream());        // przy 400: IOException
} catch (IOException e) {
    log("coś poszło nie tak");                // jaki kod? co napisał serwer?
}` },
    { naglowek: 'Naprawa: readBody z uwzględnieniem błędów', nowyNaglowek: 'Dobrze: kod i treść razem', tekst: 'Oddaj oba, a decyzję podejmij wyżej:', kod: `record Response(int status, String body) { }

Response response = send("POST", url, json);
switch (response.status() / 100) {
    case 2 -> save(response.body());
    case 4 -> showUser(response.body());      // nasz błąd: ponowienie nie pomoże
    case 5 -> retryLater();                   // błąd serwera: spróbuj za chwilę
    default -> throw new IOException("nieoczekiwany kod " + response.status());
}` },
    { naglowek: 'Katalog metod: HttpURLConnection', nowyNaglowek: 'Najważniejsze metody', tekst: 'Do tego wszystko z `URLConnection`:', kod: `setRequestMethod("DELETE")            // GET POST PUT DELETE HEAD OPTIONS TRACE
setDoOutput(true)                     // pozwól wysłać treść
getOutputStream()                     // tu wpisz bajty
setFixedLengthStreamingMode(length)   // znana długość: bez buforowania i cichych powtórek
setChunkedStreamingMode(0)            // nieznana długość: wysyłaj porcjami
setInstanceFollowRedirects(false)     // sam obsłużę przekierowanie

getResponseCode()                     // wysyła żądanie, zwraca np. 404
getErrorStream()                      // treść błędu albo null
disconnect()                          // zamknij gniazdo` },
    { naglowek: 'Kiedy używać HttpURLConnection', nowyNaglowek: 'Kiedy to stosować?', tekst: '- Nowy kod: `HttpClient` albo `RestClient` ze Springa.\n- Android i starsza Java: ta klasa lub biblioteka OkHttp.\n- Istniejący, działający kod: popraw limity i czytanie błędów.\n- Potrzebny PATCH: `HttpClient`.' },
    { naglowek: 'Podsumowanie', tekst: 'Ustaw metodę, limity i typ treści. Wyślij bajty. Zapytaj o kod i wybierz strumień: zwykły albo błędu. Uważaj na POST po przekierowaniu i na ciche ponowienie. Metodzie, której nie wolno powtórzyć, daj numer żądania.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Wyślij GET do lokalnego serwera, który odpowiada 204 bez treści. Wypisz kod, opis i długość treści.', hint: 'getResponseCode(), getResponseMessage(), getInputStream(). Przy 204 strumień jest pusty.', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> reply(exchange, 204, ""))) {
    HttpURLConnection connection = server.open("GET", "/");
    System.out.println(connection.getResponseCode() + " " + connection.getResponseMessage()); // 204 No Content
    System.out.println("bajty: " + connection.getInputStream().readAllBytes().length); // 0
}`) },
    2: { prompt: 'Napisz body(connection), które oddaje treść dla każdego kodu. Sprawdź 200, 404 z opisem i 500 bez treści.', hint: 'Od 400 wzwyż getErrorStream(), a ten może być null.', solution: imp(...S_IMP) + SERWER + `static String body(HttpURLConnection connection) throws IOException {
    int status = connection.getResponseCode();
    InputStream in = status >= 400 ? connection.getErrorStream() : connection.getInputStream();
    if (in == null) return "(brak treści)";
    try (in) {
        return new String(in.readAllBytes(), StandardCharsets.UTF_8);
    }
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    switch (exchange.getRequestURI().getPath()) {
        case "/ok" -> reply(exchange, 200, "lista butów");
        case "/awaria" -> reply(exchange, 500, "");
        default -> reply(exchange, 404, "nie znam tego produktu");
    }
})) {
    for (String path : new String[]{"/ok", "/buty/9", "/awaria"}) {
        HttpURLConnection connection = server.open("GET", path);
        System.out.println(connection.getResponseCode() + ": " + body(connection));
    }
}`) },
    3: { prompt: 'Wyślij POST z tekstem „żółw”. Serwer ma odesłać, ile bajtów dostał i co przeczytał. Odpowiedź ma mieć kod 201.', hint: 'setDoOutput(true), a długość z getBytes(UTF_8).length.', solution: imp(...S_IMP, 'io.OutputStream') + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    String length = exchange.getRequestHeaders().getFirst("Content-Length");
    reply(exchange, 201, length + " bajtów: " + received(exchange));
})) {
    HttpURLConnection connection = server.open("POST", "/zwierzeta");
    byte[] body = "żółw".getBytes(StandardCharsets.UTF_8);
    connection.setDoOutput(true);
    connection.setRequestProperty("Content-Type", "text/plain; charset=utf-8");
    connection.setFixedLengthStreamingMode(body.length);
    try (OutputStream out = connection.getOutputStream()) {
        out.write(body);
    }
    System.out.println(connection.getResponseCode()); // 201
    System.out.println(new String(connection.getInputStream().readAllBytes(), StandardCharsets.UTF_8)); // 7 bajtów: żółw
}`) },
    4: { prompt: 'Usuń produkt metodą DELETE. Drugie usunięcie tego samego ma dać 404. Czy to błąd z punktu widzenia klienta?', hint: 'Po obu próbach produktu nie ma, więc cel jest osiągnięty.', solution: imp(...S_IMP, 'util.Set', CHM) + K + `static boolean delete(LocalServer server, String path) throws IOException {
    int status = send(server.open("DELETE", path), null).status();
    if (status == 404) return false; // ktoś usunął wcześniej, cel i tak osiągnięty
    if (status / 100 != 2) throw new IOException("kod " + status);
    return true;
}

` + main(`Set<String> products = ConcurrentHashMap.newKeySet();
products.add("/buty/7");
try (LocalServer server = new LocalServer(exchange ->
        reply(exchange, products.remove(exchange.getRequestURI().getPath()) ? 204 : 404, ""))) {
    System.out.println("usunięto: " + delete(server, "/buty/7")); // true
    System.out.println("drugi raz: " + delete(server, "/buty/7")); // false
    System.out.println("zostało: " + products); // []
}`) },
    5: { prompt: 'Sprawdź bez łączenia z siecią: domyślną metodę, czy wolno wysłać treść, czy idzie za przekierowaniami. Spróbuj ustawić „get” i „PATCH”.', hint: 'setRequestMethod() od razu sprawdza nazwę.', solution: imp(URI, HUC, 'net.ProtocolException') + main(`var connection = (HttpURLConnection) URI.create("http://sklep.pl/").toURL().openConnection();
System.out.println("metoda: " + connection.getRequestMethod()); // GET
System.out.println("treść: " + connection.getDoOutput()); // false
System.out.println("przekierowania: " + connection.getInstanceFollowRedirects()); // true
for (String method : new String[]{"PUT", "get", "PATCH"}) {
    try {
        connection.setRequestMethod(method);
        System.out.println(method + ": dobrze");
    } catch (ProtocolException e) {
        System.out.println(method + ": " + e.getMessage()); // Invalid HTTP method…
    }
}`) },
    6: { prompt: 'Zastąp opis produktu metodą PUT dwa razy tą samą treścią, a potem dodaj opinię dwa razy przez POST. Porównaj stan serwera.', hint: 'PUT ustawia, POST dodaje. Policz wpisy.', solution: imp(...S_IMP, LI, AL) + K + main(`List<String> description = new ArrayList<>(), opinions = new ArrayList<>();
try (LocalServer server = new LocalServer(exchange -> {
    String text = received(exchange);
    if (exchange.getRequestMethod().equals("PUT")) {
        description.clear(); // zastępuje
        description.add(text);
        reply(exchange, 200, "zapisano");
    } else {
        opinions.add(text); // dopisuje
        reply(exchange, 201, "dodano");
    }
})) {
    for (int i = 0; i < 2; i++) {
        send(server.open("PUT", "/buty/7/opis"), "czarne");
        send(server.open("POST", "/buty/7/opinie"), "wygodne");
    }
}
System.out.println("opis: " + description); // [czarne]
System.out.println("opinie: " + opinions); // [wygodne, wygodne]
// Dlatego PUT po przerwanym połączeniu można bez obaw powtórzyć, a zwykłego POST nie.`) },
    7: { prompt: 'Zamień kod na decyzję: 200 „gotowe”, 401 „zaloguj się”, 409 „ktoś zmienił dane”, 422 „popraw formularz” z opisem, 429 i 5xx „spróbuj później”.', hint: 'Metoda decide(status, body) nie potrzebuje sieci.', solution: `static String decide(int status, String body) {
    return switch (status) {
        case 200, 201, 204 -> "gotowe";
        case 401 -> "zaloguj się";
        case 409 -> "ktoś zmienił dane, odśwież";
        case 400, 422 -> "popraw formularz: " + body;
        case 429 -> "spróbuj później";
        default -> status >= 500 ? "spróbuj później" : "nieoczekiwany kod " + status;
    };
}

` + main(`System.out.println(decide(201, "")); // gotowe
System.out.println(decide(422, "cena musi być większa od 0")); // popraw formularz: cena…
for (int status : new int[]{401, 409, 429, 503, 418}) System.out.println(status + ": " + decide(status, ""));`, '') },
    8: { prompt: 'Wywołaj getInputStream() dla odpowiedzi 404 i 500 i złap wyjątki. Pokaż, że opis błędu nadal można odczytać.', hint: '404 daje FileNotFoundException, 500 zwykły IOException. Potem getErrorStream().', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    int status = Integer.parseInt(exchange.getRequestURI().getPath().substring(1));
    reply(exchange, status, status == 404 ? "nie ma produktu 9" : "baza nie odpowiada");
})) {
    for (int status : new int[]{404, 500}) {
        HttpURLConnection connection = server.open("GET", "/" + status);
        try {
            connection.getInputStream();
        } catch (IOException e) {
            String reason = new String(connection.getErrorStream().readAllBytes(), StandardCharsets.UTF_8);
            System.out.println(e.getClass().getSimpleName() + " -> " + reason);
        }
    }
}
// FileNotFoundException -> nie ma produktu 9, IOException -> baza nie odpowiada`) },
    9: { prompt: 'Sprawdź metodą HEAD, czy plik istnieje i ile waży, bez pobierania. Pokaż też brak pliku.', hint: 'Content-Length przy HEAD mówi, ile miałaby treść.', solution: imp(...S_IMP) + SERWER + `static String info(HttpURLConnection connection) throws IOException {
    return connection.getResponseCode() == 200 ? connection.getContentLengthLong() + " bajtów" : "nie ma pliku";
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    boolean exists = exchange.getRequestURI().getPath().equals("/film.mp4");
    if (exists) exchange.getResponseHeaders().set("Content-Length", "3000000000");
    exchange.sendResponseHeaders(exists ? 200 : 404, -1); // sam nagłówek
    exchange.close();
})) {
    System.out.println(info(server.open("HEAD", "/film.mp4"))); // 3000000000 bajtów
    System.out.println(info(server.open("HEAD", "/brak.mp4"))); // nie ma pliku
}
// getContentLength() zwróciłoby -1, bo liczba nie mieści się w int.`) },
    10: { prompt: 'Zaloguj się nagłówkiem Authorization: Basic. Dobre hasło daje 200, złe 401. Pokaż, że getRequestProperty() nie zdradza tego nagłówka.', hint: 'Base64 z „login:hasło” w UTF-8. To kodowanie, a nie szyfrowanie.', solution: imp(...S_IMP, 'util.Base64') + K + `static String basic(String login, String password) {
    byte[] pair = (login + ":" + password).getBytes(StandardCharsets.UTF_8);
    return "Basic " + Base64.getEncoder().encodeToString(pair);
}

` + main(`String expected = basic("ala", "żółw");
try (LocalServer server = new LocalServer(exchange -> {
    boolean ok = expected.equals(exchange.getRequestHeaders().getFirst("Authorization"));
    if (!ok) exchange.getResponseHeaders().set("WWW-Authenticate", "Basic realm=\\"sklep\\"");
    reply(exchange, ok ? 200 : 401, ok ? "Twoje konto" : "złe hasło");
})) {
    for (String password : new String[]{"żółw", "kot"}) {
        HttpURLConnection connection = server.open("GET", "/konto");
        connection.setRequestProperty("Authorization", basic("ala", password));
        System.out.println("widoczny: " + connection.getRequestProperty("Authorization")); // null
        System.out.println(send(connection, null));
    }
}
// Hasło da się odczytać z Base64 w sekundę, dlatego tylko przez HTTPS.`) },
    11: { prompt: 'Napisz send(metoda, ścieżka, treść) zwracające kod i treść. Obsłuż GET, POST, PUT, DELETE i błąd. Serwer odsyła, co dostał.', hint: 'Treść null oznacza brak setDoOutput(true).', solution: imp(...S_IMP) + K + main(`try (LocalServer server = new LocalServer(exchange -> {
    String method = exchange.getRequestMethod(), text = received(exchange);
    if (method.equals("POST") && text.isEmpty()) reply(exchange, 400, "pusta treść");
    else reply(exchange, 200, method + "[" + text + "]");
})) {
    System.out.println(send(server.open("GET", "/"), null)); // Response[status=200, body=GET[]]
    System.out.println(send(server.open("POST", "/"), "nowy"));
    System.out.println(send(server.open("PUT", "/"), "zmiana"));
    System.out.println(send(server.open("DELETE", "/"), null));
    System.out.println(send(server.open("POST", "/"), "")); // Response[status=400, body=pusta treść]
}`) },
    12: { prompt: 'Wyślij JSON z imieniem „Ola "Mała"”. Serwer przyjmuje tylko application/json, dla innego typu odpowiada 415. Pokaż oba przypadki.', hint: 'Bez Content-Type Java wyśle typ formularza. Cudzysłów w JSON zapisz jako \\".', solution: imp(...S_IMP) + K + `static String json(String name) {
    String safe = name.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\""); // dla prostych tekstów
    return "{\\"imie\\":\\"" + safe + "\\"}";
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    String type = exchange.getRequestHeaders().getFirst("Content-Type");
    if (type.startsWith("application/json")) reply(exchange, 201, received(exchange));
    else reply(exchange, 415, "nie przyjmuję " + type);
})) {
    HttpURLConnection good = server.open("POST", "/klienci");
    good.setRequestProperty("Content-Type", "application/json");
    System.out.println(send(good, json("Ola \\"Mała\\""))); // 201, {"imie":"Ola \\"Mała\\""}
    System.out.println(send(server.open("POST", "/klienci"), json("Ola"))); // 415, …x-www-form-urlencoded
}
// W prawdziwym programie JSON buduje biblioteka, np. Jackson.`) },
    13: { prompt: 'Serwer pozwala tylko na GET i POST. Dla PUT odpowiada 405 z nagłówkiem Allow. Napisz klienta, który pokaże dozwolone metody.', hint: 'getHeaderField("Allow") po getResponseCode().', solution: imp(...S_IMP, LI) + SERWER + main(`List<String> allowed = List.of("GET", "POST");
try (LocalServer server = new LocalServer(exchange -> {
    if (allowed.contains(exchange.getRequestMethod())) {
        reply(exchange, 200, "ok");
    } else {
        exchange.getResponseHeaders().set("Allow", String.join(", ", allowed));
        reply(exchange, 405, "");
    }
})) {
    for (String method : List.of("GET", "PUT")) {
        HttpURLConnection connection = server.open(method, "/buty");
        int status = connection.getResponseCode();
        System.out.println(method + ": " + status + (status == 405 ? ", wolno: " + connection.getHeaderField("Allow") : ""));
    }
}
// GET: 200, PUT: 405, wolno: GET, POST`) },
    14: { prompt: 'Wyślij treść metodą GET z setDoOutput(true). Pokaż, jaką metodę zobaczy serwer. Zrób to samo z DELETE.', hint: 'Zapis do getOutputStream() zmienia GET na POST, ale DELETE zostaje.', solution: imp(...S_IMP) + K + main(`try (LocalServer server = new LocalServer(exchange ->
        reply(exchange, 200, exchange.getRequestMethod() + " " + received(exchange)))) {
    HttpURLConnection connection = server.open("GET", "/szukaj");
    System.out.println("ustawiono: " + connection.getRequestMethod()); // GET
    System.out.println("serwer widzi: " + send(connection, "buty").body()); // POST buty
    System.out.println("teraz: " + connection.getRequestMethod()); // POST
    System.out.println("serwer widzi: " + send(server.open("DELETE", "/szukaj"), "buty").body()); // DELETE buty
}
// Dane do wyszukiwania przy GET umieść w adresie: ?q=buty.`) },
    15: { prompt: 'Zamień błędy serwera na własny wyjątek ApiException z kodem i opisem. Wywołujący ma łatwo odróżnić 404 od 500.', hint: 'Wyjątek z polem status. Rzuć go w jednym miejscu, dla kodów od 400.', solution: imp(...S_IMP) + K + `static class ApiException extends IOException {
    final int status;

    ApiException(int status, String reason) {
        super(status + ": " + (reason.length() > 200 ? reason.substring(0, 200) + "…" : reason)); // nie cała strona HTML
        this.status = status;
    }
}

static String get(LocalServer server, String path) throws IOException {
    Response response = send(server.open("GET", path), null);
    if (response.status() >= 400) throw new ApiException(response.status(), response.body());
    return response.body();
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    int status = Integer.parseInt(exchange.getRequestURI().getPath().substring(1));
    reply(exchange, status, status == 200 ? "buty" : "opis błędu");
})) {
    for (String path : new String[]{"/200", "/404", "/500"}) {
        try {
            System.out.println(get(server, path));
        } catch (ApiException e) {
            System.out.println(e.status == 404 ? "nie ma takiego produktu" : "awaria, " + e.getMessage());
        }
    }
}
// buty; nie ma takiego produktu; awaria, 500: opis błędu`) },
    16: { prompt: 'Wyślij 20 żądań do lokalnego serwera: raz czytając odpowiedzi do końca, raz z disconnect() po każdej. Policz użyte połączenia.', hint: 'Na serwerze zbieraj porty klienta w zbiorze.', solution: imp(...S_IMP, 'util.Set', CHM) + SERWER + main(`Set<Integer> ports = ConcurrentHashMap.newKeySet();
try (LocalServer server = new LocalServer(exchange -> {
    ports.add(exchange.getRemoteAddress().getPort());
    reply(exchange, 200, "ok");
})) {
    for (boolean disconnect : new boolean[]{false, true}) {
        ports.clear();
        for (int i = 0; i < 20; i++) {
            HttpURLConnection connection = server.open("GET", "/");
            connection.getInputStream().readAllBytes();
            if (disconnect) connection.disconnect();
        }
        System.out.println("disconnect " + disconnect + ": jedno połączenie wystarczyło " + (ports.size() == 1));
    }
}
// false: true. Gdy rozłączasz po każdym żądaniu, za każdym razem płacisz za nowe powitanie TCP i TLS.`) },
    17: { prompt: 'Wyślij POST na adresy, które odpowiadają 302, 307 i 308. Pokaż, jaką metodą i z jaką treścią doszło drugie żądanie.', hint: 'Serwer odsyła metodę i treść. Przy 308 klasa zostaje przy pierwszej odpowiedzi.', solution: imp(...S_IMP) + K + main(`try (LocalServer server = new LocalServer(exchange -> {
    String path = exchange.getRequestURI().getPath();
    if (path.equals("/nowy")) {
        reply(exchange, 200, exchange.getRequestMethod() + "[" + received(exchange) + "]");
    } else {
        received(exchange);
        exchange.getResponseHeaders().set("Location", "/nowy");
        reply(exchange, Integer.parseInt(path.substring(1)), "");
    }
})) {
    for (int status : new int[]{302, 307, 308}) {
        HttpURLConnection connection = server.open("POST", "/" + status);
        connection.setDoOutput(true); // zwykły bufor, bo przy stałej długości nie ma jak wysłać drugi raz
        connection.getOutputStream().write("zamówienie".getBytes(StandardCharsets.UTF_8));
        System.out.println(status + " -> " + connection.getResponseCode() + " "
                + new String(connection.getInputStream().readAllBytes(), StandardCharsets.UTF_8));
    }
}
// 302 -> 200 GET[], 307 -> 200 POST[zamówienie], 308 -> 308`) },
    18: { prompt: 'Sprawdź trzy pomyłki przy wysyłaniu: brak setDoOutput(true), zapis po odczytaniu kodu i mniej bajtów niż zapowiedziano.', hint: 'Dwie pierwsze to ProtocolException, trzecia to IOException przy close().', solution: imp(...S_IMP, 'io.OutputStream') + SERWER + `interface Attempt {
    void run() throws IOException;
}

static void test(String name, Attempt attempt) {
    try {
        attempt.run();
        System.out.println(name + ": udało się");
    } catch (IOException e) {
        System.out.println(name + ": " + e.getClass().getSimpleName());
    }
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    received(exchange);
    reply(exchange, 200, "ok");
})) {
    test("bez setDoOutput", () -> server.open("POST", "/").getOutputStream()); // ProtocolException
    test("zapis za późno", () -> {
        HttpURLConnection connection = server.open("POST", "/");
        connection.setDoOutput(true);
        connection.getResponseCode();
        connection.getOutputStream(); // ProtocolException
    });
    test("za mało bajtów", () -> {
        HttpURLConnection connection = server.open("POST", "/");
        connection.setDoOutput(true);
        connection.setFixedLengthStreamingMode(10);
        try (OutputStream out = connection.getOutputStream()) {
            out.write(new byte[4]); // IOException przy zamknięciu
        }
    });
}`) },
    19: { prompt: 'Wyślij plik 5 MB bez trzymania go w pamięci. Serwer liczy bajty i odsyła sumę. Porównaj ze zwykłym setDoOutput(true): co jest inaczej?', hint: 'setFixedLengthStreamingMode(Files.size(plik)) i Files.copy(plik, strumień).', solution: imp(...S_IMP, 'io.OutputStream', 'nio.file.Files', 'nio.file.Path') + SERWER + main(`Path file = Files.createTempFile("film", ".bin");
Files.write(file, new byte[5_000_000]);
try (LocalServer server = new LocalServer(exchange -> {
    long size = 0;
    byte[] buffer = new byte[8192];
    int count;
    while ((count = exchange.getRequestBody().read(buffer)) != -1) size += count; // serwer też nie zbiera całości
    reply(exchange, 201, "odebrano " + size);
})) {
    HttpURLConnection connection = server.open("PUT", "/film.bin");
    connection.setDoOutput(true);
    connection.setRequestProperty("Content-Type", "application/octet-stream");
    connection.setFixedLengthStreamingMode(Files.size(file)); // bez tego Java zbierze 5 MB w pamięci
    try (OutputStream out = connection.getOutputStream()) {
        Files.copy(file, out);
    }
    System.out.println(new String(connection.getInputStream().readAllBytes(), StandardCharsets.UTF_8)); // odebrano 5000000
}
Files.delete(file);`) },
    20: { prompt: 'Serwer zrywa połączenie, gdy dostanie POST. Policz, ile razy klasa naprawdę wysłała zamówienie. Porównaj z setFixedLengthStreamingMode().', hint: 'Zwykły ServerSocket: odczytaj dane i zamknij bez odpowiedzi.', solution: imp(IA, URI, HUC, IOE, SC, AI, 'net.ServerSocket', 'net.Socket') + `static int orders(boolean fixedLength) throws Exception {
    AtomicInteger received = new AtomicInteger();
    try (ServerSocket server = new ServerSocket(0, 10, InetAddress.getLoopbackAddress())) {
        Thread thread = new Thread(() -> {
            while (true) {
                try (Socket client = server.accept()) {
                    if (client.getInputStream().read(new byte[4096]) > 0) received.incrementAndGet();
                } catch (IOException e) {
                    if (server.isClosed()) return;
                }
            }
        });
        thread.start();
        byte[] body = "zamówienie".getBytes(StandardCharsets.UTF_8);
        String address = "http://localhost:" + server.getLocalPort() + "/";
        var connection = (HttpURLConnection) URI.create(address).toURL().openConnection();
        connection.setRequestMethod("POST");
        connection.setDoOutput(true);
        connection.setReadTimeout(3000);
        if (fixedLength) connection.setFixedLengthStreamingMode(body.length);
        try {
            connection.getOutputStream().write(body);
            connection.getResponseCode();
        } catch (IOException e) {
            // program widzi jeden błąd
        }
        server.close();
        thread.join();
    }
    return received.get();
}

` + main(`System.out.println("zwykły POST dotarł razy: " + orders(false)); // 2
System.out.println("ze stałą długością: " + orders(true)); // 1
// Ciche ponowienie wyłącza też ustawienie programu: -Dsun.net.http.retryPost=false`) },
    21: { prompt: 'Ponawiaj żądanie po 500 i 503, najwyżej 3 próby, a po 400 nigdy. Pauzy 1 s, 2 s zapisuj do listy zamiast czekać.', hint: 'Każda próba to nowy obiekt. Pauza podwaja się.', solution: imp(...S_IMP, LI, AL, AI, 'util.function.LongConsumer') + K + `static Response retry(LocalServer server, String path, LongConsumer pause) throws IOException {
    long seconds = 1;
    for (int attempt = 1; ; attempt++) {
        Response response = send(server.open("GET", path), null);
        boolean worthRepeating = response.status() == 500 || response.status() == 503;
        if (!worthRepeating || attempt == 3) return response;
        pause.accept(seconds);
        seconds *= 2;
    }
}

` + main(`AtomicInteger requests = new AtomicInteger();
try (LocalServer server = new LocalServer(exchange -> {
    int number = requests.incrementAndGet();
    switch (exchange.getRequestURI().getPath()) {
        case "/zly" -> reply(exchange, 400, "zły numer");
        case "/awaria" -> reply(exchange, 503, "przerwa");
        default -> reply(exchange, number < 3 ? 500 : 200, "próba " + number);
    }
})) {
    for (String path : new String[]{"/niestabilny", "/zly", "/awaria"}) {
        requests.set(0);
        List<Long> pauses = new ArrayList<>();
        System.out.println(path + ": " + retry(server, path, pauses::add) + ", pauzy " + pauses);
    }
}
// 200 po pauzach [1, 2]; 400 bez pauz; 503 po pauzach [1, 2]`) },
    22: { prompt: 'Zabezpiecz POST przed podwójnym zapisem: klient wysyła numer w nagłówku Idempotency-Key, a serwer dla znanego numeru oddaje starą odpowiedź.', hint: 'Mapa numer → odpowiedź i computeIfAbsent(). Numer losuje klient: UUID.', solution: imp(...S_IMP, MAP, CHM, AI, 'util.UUID') + K + `static Response order(LocalServer server, String key, String product) throws IOException {
    HttpURLConnection connection = server.open("POST", "/zamowienia");
    connection.setRequestProperty("Idempotency-Key", key);
    return send(connection, product);
}

` + main(`Map<String, String> answers = new ConcurrentHashMap<>();
AtomicInteger saved = new AtomicInteger();
try (LocalServer server = new LocalServer(exchange -> {
    String key = exchange.getRequestHeaders().getFirst("Idempotency-Key"), product = received(exchange);
    reply(exchange, 201, answers.computeIfAbsent(key, k -> "zamówienie " + saved.incrementAndGet() + ": " + product));
})) {
    String key = UUID.randomUUID().toString(); // jeden numer na jedno kliknięcie „Kup”
    System.out.println(order(server, key, "buty")); // zamówienie 1: buty
    System.out.println(order(server, key, "buty")); // to samo zamówienie 1
    System.out.println(order(server, UUID.randomUUID().toString(), "buty")); // zamówienie 2: buty
}
System.out.println("zapisane: " + saved.get()); // 2`) },
    23: { prompt: 'Obsłuż przekierowania sam: najwyżej 5, tylko http(s), a przy zmianie hosta bez nagłówka Authorization. Sprawdź zwykłą drogę i pętlę.', hint: 'setInstanceFollowRedirects(false). Nowy adres: obecny URI.resolve(Location).', solution: imp(...S_IMP) + SERWER + `static String open(HttpURLConnection first, String token) throws IOException {
    URI uri = URI.create(first.getURL().toString());
    String owner = uri.getAuthority(); // tylko temu serwerowi ufamy
    for (int step = 0; step <= 5; step++) {
        var connection = (HttpURLConnection) uri.toURL().openConnection();
        connection.setInstanceFollowRedirects(false);
        connection.setConnectTimeout(3000);
        connection.setReadTimeout(3000);
        if (uri.getAuthority().equals(owner)) connection.setRequestProperty("Authorization", token);
        int status = connection.getResponseCode();
        String location = connection.getHeaderField("Location");
        if (status / 100 != 3 || location == null) {
            return "kroków " + step + ", kod " + status + ", " + new String(connection.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        }
        uri = uri.resolve(location);
        if (!"http".equals(uri.getScheme()) && !"https".equals(uri.getScheme())) throw new IOException("zły schemat");
    }
    throw new IOException("za dużo przekierowań");
}

` + main(`try (LocalServer other = new LocalServer(exchange ->
         reply(exchange, 200, "obcy widzi token: " + exchange.getRequestHeaders().containsKey("Authorization")));
     LocalServer server = new LocalServer(exchange -> {
         String target = switch (exchange.getRequestURI().getPath()) {
             case "/stary" -> "/nowy";
             case "/petla" -> "/petla";
             case "/obcy" -> other.open("GET", "/").getURL().toString();
             default -> null;
         };
         if (target != null) exchange.getResponseHeaders().set("Location", target);
         reply(exchange, target != null ? 302 : 200, target != null ? "" : "na miejscu");
     })) {
    System.out.println(open(server.open("GET", "/stary"), "Bearer tajne")); // kroków 1, kod 200, na miejscu
    System.out.println(open(server.open("GET", "/obcy"), "Bearer tajne")); // …obcy widzi token: false
    try {
        open(server.open("GET", "/petla"), "Bearer tajne");
    } catch (IOException e) {
        System.out.println(e.getMessage()); // za dużo przekierowań
    }
}`) },
    24: { prompt: 'Sprawdź naraz stan pięciu usług. Każda ma dać „działa”, „błąd kod” albo „nie odpowiada”. Jedna jest za wolna.', hint: 'Zadanie w puli łapie własny wyjątek. Wyniki zbierz przez Future w kolejności.', solution: imp(...S_IMP, LI, AL, 'util.concurrent.ExecutorService', 'util.concurrent.Future') + SERWER + `static String check(HttpURLConnection connection) {
    try {
        connection.setReadTimeout(300);
        int status = connection.getResponseCode();
        return status == 200 ? "działa" : "błąd " + status;
    } catch (IOException e) {
        return "nie odpowiada";
    }
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    String path = exchange.getRequestURI().getPath();
    if (path.equals("/kurier")) {
        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            throw new IOException(e);
        }
    }
    reply(exchange, path.equals("/platnosci") ? 503 : 200, "ok");
}); ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    List<String> services = List.of("/sklep", "/platnosci", "/kurier", "/poczta", "/raporty");
    List<Future<String>> results = new ArrayList<>();
    for (String service : services) results.add(pool.submit(() -> check(server.open("GET", service))));
    for (int i = 0; i < services.size(); i++) System.out.println(services.get(i) + ": " + results.get(i).get());
}
// działa, błąd 503, nie odpowiada, działa, działa`) },
    25: { prompt: 'POST zakończył się przekroczonym czasem. Czy zamówienie powstało? Pokaż, że serwer mógł je zapisać, choć klient dostał wyjątek.', hint: 'Serwer zapisuje od razu, a odpowiada za późno.', solution: imp(...S_IMP, AI, 'net.SocketTimeoutException') + K + main(`AtomicInteger saved = new AtomicInteger();
try (LocalServer server = new LocalServer(exchange -> {
    received(exchange);
    saved.incrementAndGet(); // zapisane
    try {
        Thread.sleep(600); // np. wysyłanie maila
    } catch (InterruptedException e) {
        throw new IOException(e);
    }
    reply(exchange, 201, "ok");
})) {
    HttpURLConnection connection = server.open("POST", "/zamowienia");
    connection.setReadTimeout(150);
    try {
        send(connection, "buty");
    } catch (SocketTimeoutException e) {
        System.out.println("klient: przekroczony czas");
    }
    System.out.println("serwer zapisał: " + saved.get()); // 1
}
// „Nie wiem” to nie „nie”. Przed ponowieniem sprawdź stan albo użyj numeru żądania.`) },
    26: { prompt: 'Wyślij formularz: imię „Jan Kowalski”, miasto „Łódź”, zgoda „tak & nie”. Serwer ma go rozebrać i odesłać mapę.', hint: 'Zakoduj każdą wartość przez URLEncoder. Typ: application/x-www-form-urlencoded.', solution: imp(...S_IMP, MAP, 'util.LinkedHashMap', 'net.URLEncoder', 'net.URLDecoder', 'util.stream.Collectors') + K + `static String form(Map<String, String> values) {
    return values.entrySet().stream()
            .map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8) + "="
                    + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8))
            .collect(Collectors.joining("&"));
}

static Map<String, String> parse(String body) {
    Map<String, String> values = new LinkedHashMap<>();
    for (String pair : body.split("&")) {
        String[] parts = pair.split("=", 2);
        values.put(URLDecoder.decode(parts[0], StandardCharsets.UTF_8), URLDecoder.decode(parts[1], StandardCharsets.UTF_8));
    }
    return values;
}

` + main(`Map<String, String> values = new LinkedHashMap<>();
values.put("imie", "Jan Kowalski");
values.put("miasto", "Łódź");
values.put("zgoda", "tak & nie");
System.out.println(form(values)); // imie=Jan+Kowalski&miasto=%C5%81%C3%B3d%C5%BA&zgoda=tak+%26+nie
try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, parse(received(exchange)).toString()))) {
    HttpURLConnection connection = server.open("POST", "/formularz");
    connection.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
    System.out.println(send(connection, form(values)).body()); // {imie=Jan Kowalski, miasto=Łódź, zgoda=tak & nie}
}`) },
    27: { prompt: 'Zaloguj się i odeślij ciasteczko sesji w następnym żądaniu. Zrób to ręcznie, a potem przez CookieManager. Bez ciasteczka serwer daje 401.', hint: 'CookieHandler.setDefault(new CookieManager()) działa dla całego programu.', solution: imp(...S_IMP, 'net.CookieHandler', 'net.CookieManager') + K + main(`try (LocalServer server = new LocalServer(exchange -> {
    String cookie = exchange.getRequestHeaders().getFirst("Cookie");
    if (exchange.getRequestURI().getPath().equals("/logowanie")) {
        exchange.getResponseHeaders().set("Set-Cookie", "sesja=abc; Path=/; HttpOnly");
        reply(exchange, 204, "");
    } else {
        boolean ok = cookie != null && cookie.contains("sesja=");
        reply(exchange, ok ? 200 : 401, ok ? "konto Ali" : "zaloguj się");
    }
})) {
    HttpURLConnection login = server.open("POST", "/logowanie");
    login.getResponseCode();
    String cookie = login.getHeaderField("Set-Cookie").split(";")[0]; // sesja=abc
    System.out.println("bez: " + send(server.open("GET", "/konto"), null).body()); // zaloguj się
    HttpURLConnection account = server.open("GET", "/konto");
    account.setRequestProperty("Cookie", cookie);
    System.out.println("ręcznie: " + send(account, null).body()); // konto Ali

    CookieHandler.setDefault(new CookieManager());
    send(server.open("POST", "/logowanie"), null);
    System.out.println("samo: " + send(server.open("GET", "/konto"), null).body()); // konto Ali
    CookieHandler.setDefault(null); // to ustawienie wspólne dla całego programu
}`) },
    28: { prompt: 'Dwie osoby edytują ten sam opis. Użyj ETag i If-Match, by druga nie skasowała zmian pierwszej. Serwer ma odpowiedzieć 412.', hint: 'Wersja rośnie po każdym zapisie. Zapis z nieaktualną wersją odrzuć.', solution: imp(...S_IMP) + K + `static class Document {
    private String text = "stary opis";
    private int version = 1;

    synchronized void handle(HttpExchange exchange) throws IOException {
        if (exchange.getRequestMethod().equals("PUT")) {
            if (!etag().equals(exchange.getRequestHeaders().getFirst("If-Match"))) {
                reply(exchange, 412, "ktoś zmienił opis, wczytaj go ponownie");
                return;
            }
            text = received(exchange);
            version++;
        }
        exchange.getResponseHeaders().set("ETag", etag());
        reply(exchange, 200, text);
    }

    private String etag() {
        return "\\"" + version + "\\"";
    }
}

static Response save(LocalServer server, String etag, String text) throws IOException {
    HttpURLConnection connection = server.open("PUT", "/opis");
    connection.setRequestProperty("If-Match", etag);
    return send(connection, text);
}

` + main(`Document document = new Document();
try (LocalServer server = new LocalServer(document::handle)) {
    HttpURLConnection read = server.open("GET", "/opis");
    System.out.println(send(read, null).body()); // stary opis
    String etag = read.getHeaderField("ETag"); // obie osoby widzą wersję "1"
    System.out.println("Ala: " + save(server, etag, "opis Ali")); // 200
    System.out.println("Olek: " + save(server, etag, "opis Olka")); // 412, zmiany Ali ocalały
    System.out.println(send(server.open("GET", "/opis"), null).body()); // opis Ali
}`) },
    29: { prompt: 'Wyślij formularz z plikiem (multipart/form-data): pole „opis” i plik „a.txt”. Pokaż surową treść, którą dostał serwer.', hint: 'Części rozdziela wymyślony znacznik (boundary) z dwoma kreskami. Ostatni ma kreski też na końcu.', solution: imp(...S_IMP, 'io.ByteArrayOutputStream') + SERWER + `static byte[] multipart(String boundary, String description, String fileName, byte[] file) throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    String field = "--" + boundary + "\\r\\nContent-Disposition: form-data; name=\\"opis\\"\\r\\n\\r\\n" + description + "\\r\\n";
    String head = "--" + boundary + "\\r\\nContent-Disposition: form-data; name=\\"plik\\"; filename=\\"" + fileName
            + "\\"\\r\\nContent-Type: application/octet-stream\\r\\n\\r\\n";
    out.write(field.getBytes(StandardCharsets.UTF_8));
    out.write(head.getBytes(StandardCharsets.UTF_8));
    out.write(file); // bajty bez żadnego kodowania
    out.write(("\\r\\n--" + boundary + "--\\r\\n").getBytes(StandardCharsets.UTF_8));
    return out.toByteArray();
}

` + main(`String boundary = "granica-7c2e"; // nie może wystąpić w pliku, więc zwykle jest losowy
byte[] body = multipart(boundary, "moje zdjęcie", "a.txt", "zawartość".getBytes(StandardCharsets.UTF_8));
try (LocalServer server = new LocalServer(exchange -> {
    System.out.println(exchange.getRequestHeaders().getFirst("Content-Type"));
    System.out.print(received(exchange));
    reply(exchange, 201, "przyjęto");
})) {
    HttpURLConnection connection = server.open("POST", "/pliki");
    connection.setDoOutput(true);
    connection.setRequestProperty("Content-Type", "multipart/form-data; boundary=" + boundary);
    connection.setFixedLengthStreamingMode(body.length);
    connection.getOutputStream().write(body);
    System.out.println("kod " + connection.getResponseCode()); // 201
}`) },
    30: { prompt: 'Zbuduj małe API notatek i klasę klienta: add(tekst), list(), remove(id). Klient zamienia kody na wyjątki. Pokaż cały przebieg z usunięciem nieistniejącej.', hint: 'Location w odpowiedzi 201 podaje adres nowej notatki.', solution: imp(...S_IMP, MAP, 'util.concurrent.ConcurrentSkipListMap', AI) + K + `static class NotesApi implements HttpHandler {
    private final Map<Integer, String> notes = new ConcurrentSkipListMap<>();
    private final AtomicInteger ids = new AtomicInteger();

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        switch (exchange.getRequestMethod()) {
            case "GET" -> reply(exchange, 200, notes.toString());
            case "POST" -> {
                String text = received(exchange);
                if (text.isBlank()) {
                    reply(exchange, 400, "notatka jest pusta");
                    return;
                }
                int id = ids.incrementAndGet();
                notes.put(id, text);
                exchange.getResponseHeaders().set("Location", "/notatki/" + id);
                reply(exchange, 201, "");
            }
            case "DELETE" -> {
                String id = path.substring(path.lastIndexOf('/') + 1);
                boolean removed = id.matches("\\\\d{1,9}") && notes.remove(Integer.parseInt(id)) != null;
                reply(exchange, removed ? 204 : 404, removed ? "" : "nie ma notatki " + id);
            }
            default -> reply(exchange, 405, "");
        }
    }
}

record NotesClient(LocalServer server) {
    String add(String text) throws IOException {
        HttpURLConnection connection = server.open("POST", "/notatki");
        connection.setRequestProperty("Content-Type", "text/plain; charset=utf-8");
        expect(send(connection, text), 201);
        return connection.getHeaderField("Location");
    }

    String list() throws IOException {
        return expect(send(server.open("GET", "/notatki"), null), 200);
    }

    void remove(String path) throws IOException {
        expect(send(server.open("DELETE", path), null), 204);
    }

    private static String expect(Response response, int status) throws IOException {
        if (response.status() != status) throw new IOException(response.status() + ", " + response.body());
        return response.body();
    }
}

` + main(`try (LocalServer server = new LocalServer(new NotesApi())) {
    NotesClient client = new NotesClient(server);
    String milk = client.add("kup mleko");
    client.add("zadzwoń do mamy");
    System.out.println(milk + " " + client.list()); // /notatki/1 {1=kup mleko, 2=zadzwoń do mamy}
    client.remove(milk);
    System.out.println(client.list()); // {2=zadzwoń do mamy}
    try {
        client.remove(milk);
    } catch (IOException e) {
        System.out.println(e.getMessage()); // 404, nie ma notatki 1
    }
    try {
        client.add(" ");
    } catch (IOException e) {
        System.out.println(e.getMessage()); // 400, notatka jest pusta
    }
}`) },
  },
  quiz: {
    1: Q('C', 'Co HttpURLConnection dodaje do URLConnection?', ['Obsługę plików z dysku', 'Szyfrowanie każdego adresu', 'Metodę HTTP, kod wyniku i treść błędu', 'Automatyczne ponawianie po każdym błędzie serwera'], 'Dostajesz ją z openConnection() dla adresu http lub https. Wystarczy rzutować.'),
    2: Q('D', 'Co wypisze:', ['POST', 'null', 'HEAD', 'GET'], 'Bez ustawienia i bez wysyłania treści metodą jest GET.', O('System.out.println(connection.getRequestMethod());')),
    3: Q('D', 'Co jest potrzebne, żeby wysłać treść żądania?', ['Samo getOutputStream()', 'disconnect() przed zapisem', 'Nagłówek Accept', 'setDoOutput(true) i zapis do getOutputStream()'], 'Bez setDoOutput(true) dostaniesz ProtocolException.'),
    4: Q('B', 'Serwer odpowiedział 404 i wysłał opis. Co zrobi getInputStream()?', ['Zwróci opis', 'Rzuci FileNotFoundException', 'Zwróci null', 'Pobierze stronę główną zamiast brakującej'], 'Opis przeczytasz przez getErrorStream().'),
    5: Q('B', 'Jak wybrać strumień z odpowiedzią?', ['Zawsze getInputStream()', 'Od 400 getErrorStream(), niżej getInputStream()', 'Ten, który jest krótszy', 'Najpierw getErrorStream(), a kod sprawdzić na końcu'], 'Kod poznasz z getResponseCode(). Metoda nie rzuca wyjątku dla 404.'),
    6: Q('B', 'Co daje setInstanceFollowRedirects(false)?', ['Szybsze pobieranie', 'Sam zobaczysz kod 302 i Location', 'Zakaz używania https', 'Przekierowanie wszystkich żądań na jeden adres'], 'Możesz wtedy sprawdzić nowy adres, zanim tam pójdziesz.'),
    7: Q('D', 'Co robi disconnect()?', ['Wysyła serwerowi metodę DELETE', 'Kończy program', 'Usuwa ciasteczka', 'Zamyka gniazdo, więc następne żądanie otworzy nowe'], 'Przy wielu żądaniach do tego samego serwera lepiej doczytać odpowiedź i nie rozłączać.'),
    8: Q('D', 'Która metoda zwraca „Not Found”?', ['getContentType()', 'getErrorStream()', 'getRequestMethod()', 'getResponseMessage()'], 'Opis jest dla ludzi i może go nie być. Program niech patrzy na kod.'),
    9: Q('C', 'Które żądanie można bez obaw wysłać drugi raz po zerwaniu połączenia?', ['POST tworzący zamówienie', 'POST wysyłający SMS', 'PUT ustawiający adres klienta', 'Żadnego, nawet zwykłego GET pobierającego stronę'], 'PUT drugi raz ustawi to samo. POST drugi raz utworzy drugą rzecz.'),
    10: Q('C', 'Zalogowałeś się, a następne żądanie dostaje 401. Czego brakuje?', ['Metody disconnect()', 'Dłuższego limitu czasu', 'Odesłania ciasteczka sesji', 'Drugiego logowania tym samym obiektem połączenia'], 'Klasa sama ich nie pamięta. Ustaw CookieManager albo nagłówek Cookie.'),
    11: Q('A', 'Skąd wziąć obiekt HttpURLConnection?', ['Rzutować wynik url.openConnection()', 'new HttpURLConnection(url)', 'HttpURLConnection.get(url)', 'Socket.getHttpConnection() po połączeniu z portem 80'], 'Dla https dostaniesz podklasę HttpsURLConnection.'),
    12: Q('A', 'Co wypisze:', ['nie wolno', 'PATCH', 'GET', 'POST'], 'Klasa zna tylko stałą listę metod, a PATCH na niej nie ma. Użyj HttpClient.', O('try {\n    connection.setRequestMethod("PATCH");\n    System.out.println(connection.getRequestMethod());\n} catch (ProtocolException e) {\n    System.out.println("nie wolno");\n}')),
    13: Q('A', 'Co wypisze:', ['404', 'wyjątek', '-1', '200'], 'getResponseCode() zwraca kod także dla błędów. Wyjątek rzuciłoby getInputStream().', H(404, 'System.out.println(connection.getResponseCode());')),
    14: Q('D', 'Co wypisze:', ['POST', 'GET', 'nic', 'błąd'], 'Nie ustawiono setDoOutput(true), więc nie można pisać.', H(200, 'try {\n    connection.setRequestMethod("POST");\n    connection.getOutputStream().write(1);\n    System.out.println(connection.getRequestMethod());\n} catch (ProtocolException e) {\n    System.out.println("błąd");\n}')),
    15: Q('D', 'Kiedy serwer dostanie to, co wpisałeś do zwykłego getOutputStream()?', ['Przy setDoOutput(true)', 'Dopiero po disconnect()', 'Nigdy, to tylko podgląd treści', 'Najczęściej dopiero przy getResponseCode()'], 'Java zbiera treść w pamięci, żeby policzyć długość. Bez pytania o odpowiedź żądanie nie pójdzie.'),
    16: Q('D', 'Co wypisze:', ['GET', 'kot', 'POST', 'POSTkot'], 'Serwer odesłał metodę i treść, które dostał.', H(200, 'connection.setRequestMethod("POST");\nconnection.setDoOutput(true);\nconnection.getOutputStream().write("kot".getBytes());\nSystem.out.println(new String(connection.getInputStream().readAllBytes()));')),
    17: Q('D', 'Co wypisze:', ['null', 'wyjątek', '500', 'GET'], 'Przy kodzie 500 treść jest w strumieniu błędu, a serwer odesłał nazwę metody.', H(500, 'connection.getResponseCode();\nSystem.out.println(new String(connection.getErrorStream().readAllBytes()));')),
    18: Q('D', 'Dlaczego disconnect() po każdym żądaniu spowalnia program?', ['Bo czeka sekundę', 'Bo usuwa pliki', 'Bo wysyła treść ponownie', 'Bo trzeba od nowa witać się z serwerem'], 'Przy HTTPS dochodzi jeszcze uzgodnienie szyfrowania. Doczytaj odpowiedź, a gniazdo posłuży znowu.'),
    19: Q('C', 'Wysyłasz POST, a serwer odpowiada 302. Co wyśle klasa pod nowy adres?', ['POST z tą samą treścią', 'Nic, rzuci wyjątek', 'GET bez treści', 'PUT, bo metoda POST została już wykorzystana'], 'Dane formularza przepadną. Popraw adres na końcowy albo wyłącz automatyczne przekierowania.'),
    20: Q('A', 'Które przekierowanie zachowuje metodę POST i treść?', ['307', '301', '302', '303, bo ma najwyższy numer z tej trójki'], '308 też tak działa w HTTP, ale ta klasa za nim nie idzie.'),
    21: Q('B', 'Czemu POST „dodaj opinię” po zerwanym połączeniu jest kłopotliwy?', ['POST nie działa dwa razy', 'Nie wiesz, czy opinia już powstała', 'Serwer zapomni adres', 'Druga opinia zawsze zastąpi pierwszą opinię'], 'Serwer mógł zapisać dane, a zginęła tylko odpowiedź.'),
    22: Q('A', 'Dostałeś 405. Co to znaczy?', ['Ten adres nie przyjmuje tej metody', 'Nie ma takiego adresu', 'Brakuje hasła', 'Serwer jest przeciążony i prosi o przerwę'], 'Dozwolone metody podaje nagłówek Allow.'),
    23: Q('C', 'Co wypisze:', ['wyjątek', 'pusty tekst', 'null', '200'], 'Dla udanej odpowiedzi strumienia błędu nie ma.', H(200, 'connection.getResponseCode();\nSystem.out.println(connection.getErrorStream());')),
    24: Q('B', 'new String(connection.getErrorStream().readAllBytes()) rzuca NullPointerException. Kiedy?', ['Gdy kod to 404', 'Gdy serwer nie wysłał treści błędu', 'Gdy treść jest po polsku', 'Gdy połączenie używa szyfrowania HTTPS'], 'Sprawdź null, zanim zaczniesz czytać.'),
    25: Q('B', 'Co wypisze:', ['GET', 'POST', 'PUT', 'wyjątek'], 'Zapisanie treści po cichu zmieniło GET na POST.', H(200, 'connection.setRequestMethod("GET");\nconnection.setDoOutput(true);\nconnection.getOutputStream();\nSystem.out.println(connection.getRequestMethod());')),
    26: Q('B', 'Ustawiasz setDoOutput(true) przy GET i wpisujesz treść. Co zobaczy serwer?', ['GET z treścią', 'POST z treścią', 'GET bez treści', 'Dwa żądania: najpierw GET, a potem POST'], 'Dane wyszukiwania umieść w adresie albo świadomie wybierz POST.'),
    27: Q('D', 'Wysyłasz JSON bez Content-Type. Jaki typ dopisze Java?', ['application/json', 'text/plain', 'Żaden', 'application/x-www-form-urlencoded'], 'Spring odpowie wtedy zwykle 415. Ustaw typ sam.'),
    28: Q('A', 'Co mówi kod 415?', ['Serwer nie przyjmuje tego typu treści', 'Treść jest za długa', 'Nie ma takiej strony', 'Trzeba zalogować się jeszcze raz jako administrator'], 'Sprawdź nagłówek Content-Type swojego żądania.'),
    29: Q('B', 'Po co setFixedLengthStreamingMode(długość)?', ['Żeby skrócić odpowiedź', 'Żeby nie trzymać całej treści w pamięci', 'Żeby serwer wysyłał porcje', 'Żeby ustalić, ile sekund potrwa wysyłanie'], 'Wielki plik leci prosto z dysku. Podajesz liczbę bajtów, a nie znaków.'),
    30: Q('B', 'Co wypisze:', ['4', '7', '6', '8'], 'Tyle bajtów trzeba podać jako długość, bo trzy litery zajmują po dwa bajty.', M('', 'byte[] body = "żółw".getBytes("UTF-8");\nSystem.out.println(body.length);')),
    31: Q('C', 'Zapowiedziałeś 10 bajtów, a zapisałeś 4 i zamykasz strumień. Co się stanie?', ['Java dopisze zera', 'Serwer dostanie 4 i odpowie', 'Dostaniesz IOException', 'Reszta zostanie wysłana przy następnym żądaniu'], 'Komunikat to „insufficient data written”. Za dużo bajtów też kończy się wyjątkiem.'),
    32: Q('C', 'Nie znasz długości treści, bo powstaje na bieżąco. Co ustawić?', ['setReadTimeout(0)', 'setDoInput(false)', 'setChunkedStreamingMode(0)', 'setFixedLengthStreamingMode(-1), czyli „nie wiem”'], 'Treść pójdzie w porcjach. Niektóre stare serwery tego nie przyjmują.'),
    33: Q('C', 'Serwer zerwał połączenie po odebraniu POST. Co może zrobić ta klasa bez Twojej wiedzy?', ['Zmienić POST na PUT', 'Zapisać treść na dysk', 'Wysłać POST drugi raz', 'Połączyć się z innym serwerem o podobnej nazwie'], 'Zamówienie dotrze dwa razy, a Ty zobaczysz jeden wyjątek.'),
    34: Q('A', 'Co chroni przed podwójnym zamówieniem najlepiej?', ['Numer żądania, po którym serwer pozna powtórkę', 'Dłuższy limit czasu', 'Wyłączenie przycisku w przeglądarce', 'Zamiana metody POST na GET, bo GET nic nie zmienia'], 'Działa niezależnie od tego, kto ponowił: użytkownik, program czy sieć.'),
    35: Q('D', 'Kiedy losować Idempotency-Key?', ['Przed każdą próbą od nowa', 'Raz na dzień', 'Raz na cały program', 'Raz na jedno kliknięcie „Kup”'], 'Ponowne próby muszą mieć ten sam numer. Nowy zakup dostaje nowy.'),
    36: Q('B', 'POST skończył się przekroczonym czasem. Co wiesz na pewno?', ['Serwer nic nie zapisał', 'Tylko to, że nie ma odpowiedzi', 'Serwer zapisał dane', 'Treść żądania była za długa dla serwera'], 'Sprawdź stan na serwerze albo ponów z tym samym numerem żądania.'),
    37: Q('D', 'Co wypisze:', ['200', '404', 'błąd 500', 'pomyłka klienta'], 'Kod 404 dzielony całkowicie przez 100 daje 4.', M('', 'int status = 404;\nSystem.out.println(switch (status / 100) {\n    case 2 -> "dobrze";\n    case 4 -> "pomyłka klienta";\n    case 5 -> "awaria serwera";\n    default -> "inne";\n});')),
    38: Q('C', 'Które kody warto ponowić po chwili?', ['400 i 422', '404 i 405', '503 i 429', '401 i 403, aż serwer się zgodzi'], 'Błędne dane pozostaną błędne. Przeciążenie mija. Uważaj jednak przy POST.'),
    39: Q('D', 'Jakie pauzy między próbami są najlepsze?', ['Żadne, od razu ponawiaj', 'Zawsze jedna milisekunda', 'Coraz krótsze', 'Coraz dłuższe i trochę losowe'], 'Dzięki temu tysiące klientów nie uderzą w serwer w tej samej chwili.'),
    40: Q('B', 'Co wypisze:', ['1 2 3', '1 2 4', '2 4 8', '1 1 1'], 'Pauza po każdej próbie się podwaja.', M('', 'StringJoiner pauses = new StringJoiner(" ");\nfor (int seconds = 1, i = 0; i < 3; i++, seconds *= 2) pauses.add("" + seconds);\nSystem.out.println(pauses);')),
    41: Q('C', 'Serwer odpowiedział 400 z opisem „cena < 0”. W logu masz tylko „IOException”. Co poprawić?', ['Dodać ponawianie', 'Zwiększyć limit czasu', 'Czytać getErrorStream() i zapisać kod', 'Zamienić metodę na GET, żeby ominąć błąd'], 'Opis serwera zwykle od razu wskazuje złe pole.'),
    42: Q('B', 'Do logu zapisujesz całe żądanie. Co ukryć?', ['Metodę', 'Authorization, Cookie i hasła', 'Kod odpowiedzi', 'Adres serwera i numer portu, bo są tajne'], 'Log czyta wiele osób i trafia do kopii zapasowych.'),
    43: Q('C', 'Co wypisze:', ['Bearer x', 'wyjątek', 'null', 'x'], 'Klasa celowo nie oddaje nagłówka z hasłem. Do serwera jednak go wyśle.', O('connection.setRequestProperty("Authorization", "Bearer x");\nSystem.out.println(connection.getRequestProperty("Authorization"));')),
    44: Q('A', 'Czy Base64 w „Authorization: Basic …” ukrywa hasło?', ['Nie, każdy je odkoduje', 'Tak, to szyfrowanie', 'Tak, o ile hasło jest długie', 'Tak, bo klucz zna wyłącznie serwer i przeglądarka'], 'To tylko zapis bajtów literami. Przed podsłuchem chroni dopiero HTTPS.'),
    45: Q('D', 'Co wypisze:', ['ala:kot', 'YWxhOmtvdA==', 'Basic', 'kot'], 'Odkodowanie nie wymaga żadnego klucza.', M('', 'byte[] pair = Base64.getDecoder().decode("YWxhOmtvdA==");\nSystem.out.println(new String(pair).split(":")[1]);')),
    46: Q('C', 'Kod 401 a 403. Jaka jest różnica?', ['Żadna', '401 to błąd serwera', '401: nie wiem, kim jesteś, 403: wiem i nie wolno', '401 dotyczy tylko GET, a 403 pozostałych metod'], 'Po 401 warto się zalogować. Po 403 ponowne logowanie tym samym kontem nic nie da.'),
    47: Q('B', 'Token dostępu wygasł i API zwraca 401. Co zrobić?', ['Ponawiać co sekundę', 'Odświeżyć token i spróbować raz', 'Pokazać użytkownikowi „brak strony”', 'Usunąć nagłówek Authorization i wysłać ponownie'], 'Gdy nowy token też da 401, przerwij, żeby nie wpaść w pętlę.'),
    48: Q('B', 'Co wypisze:', ['200', '0', '-1', 'wyjątek'], 'HEAD prosi tylko o nagłówki, więc treść jest pusta.', 'import com.sun.net.httpserver.HttpServer;\n' + M('', 'HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);\nserver.createContext("/", exchange -> {\n    exchange.sendResponseHeaders(200, -1);\n    exchange.close();\n});\nserver.start();\nvar connection = (HttpURLConnection) URI.create("http://localhost:" + server.getAddress().getPort() + "/").toURL().openConnection();\nconnection.setRequestMethod("HEAD");\nSystem.out.println(connection.getInputStream().readAllBytes().length);\nserver.stop(0);')),
    49: Q('D', 'Chcesz znać wielkość pliku przed pobraniem. Która metoda?', ['POST', 'DELETE', 'OPTIONS', 'HEAD'], 'Odczytaj getContentLengthLong(). Nie każdy serwer podaje długość.'),
    50: Q('B', 'Co wypisze:', ['404', '201', '200', '503'], 'HTTP_CREATED to nazwana stała dla kodu 201.', M('', 'System.out.println(HttpURLConnection.HTTP_CREATED);')),
    51: Q('D', 'Co oznacza 201 Created i nagłówek Location?', ['Przekierowanie na stronę główną', 'Miejsce serwera na mapie', 'Rzecz istniała już wcześniej', 'Rzecz powstała i ma podany adres'], 'Przy 201 klasa nie idzie za tym adresem sama. Odczytasz go z nagłówka.'),
    52: Q('C', 'Usuwasz produkt drugi raz i dostajesz 404. Jak to rozsądnie potraktować?', ['Jako awarię serwera', 'Wysłać DELETE jeszcze pięć razy', 'Cel osiągnięty, produktu nie ma', 'Utworzyć produkt od nowa i usunąć go poprawnie'], 'Tak bywa po ponowieniu, gdy pierwsza odpowiedź zginęła.'),
    53: Q('A', 'Co wypisze:', ['za późno', 'PUT', 'GET', 'null'], 'Po połączeniu metody zmienić już nie można.', H(200, 'connection.connect();\ntry {\n    connection.setRequestMethod("PUT");\n    System.out.println(connection.getRequestMethod());\n} catch (IllegalStateException e) {\n    System.out.println("za późno");\n}')),
    54: Q('C', 'Co wypisze:', ['wysłano', '200', 'za późno', 'GET'], 'Kod już odczytano, więc żądanie poszło bez treści.', H(200, 'connection.setDoOutput(true);\nconnection.getResponseCode();\ntry {\n    connection.getOutputStream().write(1);\n    System.out.println("wysłano");\n} catch (ProtocolException e) {\n    System.out.println("za późno");\n}')),
    55: Q('D', 'Czy jeden obiekt HttpURLConnection wyśle dwa żądania?', ['Tak, po disconnect()', 'Tak, jeśli zmienisz metodę', 'Tak, w dwóch wątkach', 'Nie, na każde żądanie nowy obiekt'], 'Samo gniazdo TCP może być użyte ponownie, ale tym zajmuje się Java.'),
    56: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Przekierowania są domyślnie włączone.', O('System.out.println(connection.getInstanceFollowRedirects());')),
    57: Q('A', 'Czym grozi HttpURLConnection.setFollowRedirects(false)?', ['Zmienia ustawienie całego programu', 'Usuwa istniejące połączenia', 'Działa tylko raz', 'Blokuje wszystkie odpowiedzi serwera z kodem 200'], 'To metoda statyczna. Dla jednego połączenia użyj setInstanceFollowRedirects().'),
    58: Q('D', 'Po przekierowaniu na obcą domenę wysyłasz ręcznie nagłówek Authorization. Co jest źle?', ['Obca domena nie zna HTTP', 'Nagłówek może być tylko jeden', 'Serwer odpowie po angielsku', 'Obcy dostaje Twój token'], 'Wysyłaj sekrety tylko pod znany, własny adres.'),
    59: Q('B', 'Pętla przekierowań /a → /b → /a. Jak się bronić we własnym kodzie?', ['Usunąć nagłówek Location', 'Ograniczyć liczbę kroków', 'Dodać Thread.sleep()', 'Zmieniać metodę przy każdym kolejnym kroku'], 'Np. najwyżej 5. Przeglądarki i Java też mają taki limit.'),
    60: Q('C', 'Dwie osoby zapisują ten sam opis. Co daje If-Match z ETag?', ['Szybszy zapis', 'Połączenie obu tekstów', 'Odmowę zapisu na nieaktualnej wersji', 'Automatyczną zmianę kolejności zapisów na serwerze'], 'Serwer odpowie 412, a druga osoba najpierw zobaczy zmiany pierwszej.'),
    61: Q('C', 'Co wypisze:', ['nowy', 'stary nowy', 'stary', 'null'], 'Wersja klienta to 1, a na serwerze jest już 2, więc zapis odrzucono.', M('', 'String text = "stary";\nint version = 2, clientVersion = 1;\nif (clientVersion == version) text = "nowy";\nSystem.out.println(text);')),
    62: Q('A', 'Do czego służy multipart/form-data?', ['Do wysłania pól i plików w jednym żądaniu', 'Do dzielenia pliku między serwery', 'Do pobierania wielu stron naraz', 'Do szyfrowania każdej części innym hasłem'], 'Części rozdziela znacznik boundary, podany w Content-Type.'),
    63: Q('D', 'Jaki musi być boundary w multipart?', ['Zawsze „BOUNDARY”', 'Równy nazwie pliku', 'Taki sam jak hasło', 'Taki, który nie wystąpi w treści'], 'Dlatego zwykle się go losuje. Inaczej serwer utnie plik w złym miejscu.'),
    64: Q('A', 'Wysyłasz plik 2 GB przez zwykłe setDoOutput(true). Czym to grozi?', ['Brakiem pamięci', 'Zmianą nazwy pliku', 'Podziałem na dwa żądania', 'Usunięciem pliku z dysku po udanym wysłaniu'], 'Java zbiera całość, by policzyć długość. Podaj ją przez setFixedLengthStreamingMode().'),
    65: Q('A', 'Który typ podać przy zwykłym formularzu imie=Ala&wiek=30?', ['application/x-www-form-urlencoded', 'application/json', 'multipart/mixed', 'text/html, bo formularz jest na stronie HTML'], 'Wartości koduje się tak samo jak w adresie.'),
    66: Q('C', 'Co wypisze:', ['imie=Ala Ola', 'imie=Ala%20Ola', 'imie=Ala+Ola', 'Ala Ola'], 'W formularzu spacja staje się plusem.', M('', 'System.out.println("imie=" + URLEncoder.encode("Ala Ola", "UTF-8"));')),
    67: Q('D', 'getResponseCode() rzuciło ConnectException. Jaki kod wysłał serwer?', ['500', '404', '-1', 'Żadnego, nie było połączenia'], 'Wyjątek i kod błędu to dwie różne sytuacje. Kod oznacza, że serwer odpowiedział.'),
    68: Q('A', 'Co wypisze:', ['odmowa', '404', '503', '-1'], 'Na porcie 1 nikt nie słucha, więc nie ma żadnej odpowiedzi HTTP.', M('', 'var connection = (HttpURLConnection) URI.create("http://localhost:1/").toURL().openConnection();\ntry {\n    System.out.println(connection.getResponseCode());\n} catch (ConnectException e) {\n    System.out.println("odmowa");\n}')),
    69: Q('B', 'Kod to 200, ale treść brzmi {"error":"brak środków"}. Co zrobić?', ['Uznać za sukces, bo 200', 'Sprawdzić też treść', 'Ponowić z innym portem', 'Zmienić kod odpowiedzi na 400 po stronie klienta'], 'Niektóre API zgłaszają błędy w treści. Przeczytaj ich dokumentację.'),
    70: Q('B', 'Rzutowanie (HttpURLConnection) rzuca ClassCastException. Kiedy?', ['Gdy serwer nie działa', 'Gdy adres to np. file:///C:/a.txt', 'Gdy metoda to HEAD', 'Gdy adres zaczyna się od https i ma inny port'], 'Dla pliku dostajesz inną podklasę. Sprawdź schemat adresu od użytkownika.'),
    71: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek', 'null'], 'Dla https powstaje HttpsURLConnection, a to podklasa HttpURLConnection.', M('', 'System.out.println(URI.create("https://sklep.pl").toURL().openConnection() instanceof HttpURLConnection);')),
    72: Q('B', 'Potrzebujesz PATCH. Co wybrać?', ['setRequestMethod("patch")', 'java.net.http.HttpClient', 'setDoOutput(false)', 'Dwa żądania: najpierw GET, a zaraz potem DELETE'], 'HttpClient przyjmuje dowolną metodę: method("PATCH", treść).'),
    73: Q('A', 'Co wypisze:', ['PUT', 'POST', 'GET', 'DELETE'], 'Zapis treści zmienia tylko GET. Wybrana metoda PUT zostaje.', H(200, 'connection.setRequestMethod("PUT");\nconnection.setDoOutput(true);\nconnection.getOutputStream();\nSystem.out.println(connection.getRequestMethod());')),
    74: Q('A', 'Czym w treści różnią się PUT i PATCH?', ['PUT podaje całość, PATCH same zmiany', 'PUT nie ma treści', 'PATCH działa tylko dla zdjęć', 'PUT dodaje nowe pola, a PATCH usuwa wszystkie stare'], 'Pole pominięte w PUT może zostać wyczyszczone.'),
    75: Q('B', 'Webhook: obcy serwer wysyła Ci POST po każdej płatności. Czemu ten sam może przyjść dwa razy?', ['Bo POST zawsze idzie parami', 'Bo ponawia, gdy nie dostał Twojego 200', 'Bo masz dwa porty', 'Bo klient zapłacił za jeden produkt dwiema kartami'], 'Zapamiętuj numery zdarzeń i drugi raz nic nie rób. Odpowiadaj szybko.'),
    76: Q('C', 'Czemu nie pokazywać użytkownikowi całej treści błędu 500?', ['Bo jest po angielsku', 'Bo ma zawsze pustą treść', 'Bo może zdradzać szczegóły serwera', 'Bo użytkownik mógłby wysłać ją z powrotem'], 'Pokaż prosty komunikat, a szczegóły zapisz w logu.'),
    77: Q('A', 'Co wypisze:', ['204 0', '200 0', '204 null', 'wyjątek'], '204 znaczy „udało się, nie mam nic do dodania”. Strumień istnieje, ale jest pusty.', 'import com.sun.net.httpserver.HttpServer;\n' + M('', 'HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);\nserver.createContext("/", exchange -> {\n    exchange.sendResponseHeaders(204, -1);\n    exchange.close();\n});\nserver.start();\nvar connection = (HttpURLConnection) URI.create("http://localhost:" + server.getAddress().getPort() + "/").toURL().openConnection();\nSystem.out.println(connection.getResponseCode() + " " + connection.getInputStream().readAllBytes().length);\nserver.stop(0);')),
    78: Q('D', 'Po 204 kod próbuje czytać JSON i dostaje błąd. Czemu?', ['JSON jest zaszyfrowany', 'Kod 204 to błąd serwera', 'JSON trzeba czytać dwa razy', 'Przy 204 nie ma treści'], 'Najpierw sprawdź kod albo czy treść nie jest pusta.'),
    79: Q('C', 'Jak przetestować klienta na odpowiedź 503?', ['Zepsuć prawdziwy serwer', 'Poczekać na awarię', 'Uruchomić lokalny serwer, który ją zwraca', 'Odłączyć kabel sieciowy podczas działania testu'], 'Brak sieci to wyjątek, a nie 503. To dwa osobne testy.'),
    80: Q('D', 'Która para jest zła?', ['201: utworzono', '404: nie ma', '503: serwer chwilowo niedostępny', '302: błąd hasła'], '302 to tymczasowe przekierowanie. Złe hasło to zwykle 401.'),
    81: Q('A', 'Co wypisze:', ['usunięto', 'nie było', 'awaria', '204'], 'Kod 204 zaczyna się od 2, więc należy do udanych. Brak treści to nie błąd.', M('static String result(int status) {\n    if (status == 404) return "nie było";\n    return status / 100 == 2 ? "usunięto" : "awaria";\n}', 'System.out.println(result(204));')),
    82: Q('B', 'Serwer działa u Ciebie, a w pracy żądania do internetu nie wychodzą. Co sprawdzić?', ['Liczbę rdzeni', 'Czy potrzebny jest serwer pośredniczący (proxy)', 'Wersję przeglądarki', 'Czy adres nie zawiera przypadkiem litery „ł”'], 'Java przyjmuje np. -Dhttps.proxyHost i -Dhttps.proxyPort.'),
    83: Q('D', 'Metoda HTTP zapisana jako setRequestMethod("get") da:', ['GET', 'Pustą metodę', 'POST', 'ProtocolException'], 'Metody pisze się wielkimi literami i ich wielkość ma znaczenie.'),
    84: Q('C', 'Kiedy wolno użyć GET z adresem /usun?id=5?', ['Zawsze, jest krótko', 'Gdy użytkownik jest zalogowany', 'Nigdy, GET nie powinien niczego zmieniać', 'Tylko gdy usuwany element jest mniej ważny'], 'Robot wyszukiwarki lub podgląd linku odwiedziłby taki adres i skasował dane.'),
    85: Q('A', 'Co wypisze:', ['PUT', 'POST', 'GET', 'DELETE'], 'Z listy tylko PUT ustawia stan, więc powtórka go nie zmieni. POST dodałby drugi wpis.', M('', 'Map<String, Boolean> safeToRepeat = Map.of("POST", false, "PUT", true);\nsafeToRepeat.forEach((method, safe) -> {\n    if (safe) System.out.println(method);\n});')),
    86: Q('D', 'Cztery usługi sprawdzasz po kolei, każda ma limit 5 s. Ile w najgorszym razie?', ['5 s', '4 s', '9 s', '20 s'], 'Pytaj je naraz w osobnych wątkach, a skończysz w ok. 5 s.'),
    87: Q('C', 'Co daje wspólna metoda send() zwracająca Response(status, body)?', ['Szybsze łącze', 'Więcej metod HTTP', 'Jedno miejsce na limity i czytanie błędów', 'Możliwość wysyłania żądań bez podawania adresu'], 'Nikt nie zapomni wtedy o getErrorStream() ani o limicie czasu.'),
    88: Q('B', 'Co wypisze:', ['200 GET', '404 GET', '404 null', 'wyjątek'], 'Kod wskazał strumień błędu, a w nim jest treść odpowiedzi.', H(404, 'int status = connection.getResponseCode();\nInputStream in = status >= 400 ? connection.getErrorStream() : connection.getInputStream();\nSystem.out.println(status + " " + new String(in.readAllBytes()));')),
    89: Q('A', 'Kiedy dodawać limit czasu do nowego połączenia?', ['Zawsze, przed połączeniem', 'Dopiero po pierwszej awarii', 'Tylko dla POST', 'Po getResponseCode(), gdy wiadomo, czy serwer działa'], 'Domyślnie limitów nie ma i wątek może czekać bez końca.'),
    90: Q('C', 'Co wypisze:', ['https', 'null', 'http://b.pl/x', 'http://a.pl/x'], 'Pełny adres w Location całkowicie zastępuje stary.', M('', 'URI current = URI.create("http://a.pl/stary");\nSystem.out.println(current.resolve("http://b.pl/x"));')),
    91: Q('D', 'Rekrutacja: „jak czytać odpowiedź z błędem?”', ['Złapać wyjątek i zwrócić null', 'Wywołać getInputStream() dwa razy', 'Połączyć się jeszcze raz metodą HEAD', 'Sprawdzić kod i wziąć getErrorStream(), pamiętając o null'], 'HttpClient jest prostszy: treść jest w tym samym miejscu dla każdego kodu.'),
    92: Q('A', 'Czym HttpClient jest wygodniejszy?', ['Treść błędu czyta się tak samo jak zwykłą', 'Nie wymaga adresu', 'Nigdy nie rzuca wyjątków', 'Sam poprawia błędne dane wysłane do serwera'], 'Do tego zna PATCH, HTTP/2 i pracę w tle.'),
    93: Q('A', 'Przenosisz stary kod na HttpClient. Co łatwo przeoczyć?', ['HttpClient domyślnie nie idzie za przekierowaniami', 'HttpClient nie zna POST', 'HttpClient wymaga Springa', 'HttpClient liczy kody odpowiedzi od innej liczby'], 'Ustaw followRedirects(Redirect.NORMAL), jeśli program na nich polegał.'),
    94: Q('B', 'Co wypisze:', ['201', '5xx', '4xx', '503'], 'Dzielenie przez 100 daje pierwszą cyfrę kodu.', M('', 'System.out.println(503 / 100 + "xx");')),
    95: Q('C', 'Serwer zapisał dane i dopiero potem odpowiada 500. Czy ponowić POST?', ['Tak, 500 znaczy, że nic nie zapisano', 'Tak, byle szybko', 'Ostrożnie, dane mogły już powstać', 'Nie wolno nigdy ponawiać żadnych żądań HTTP'], 'Kod 500 mówi o błędzie, a nie o tym, na którym etapie wystąpił.'),
    96: Q('C', 'Klient wysyła opis 10 MB, a serwer odpowiada 413. Co to znaczy?', ['Zły typ treści', 'Brak miejsca u klienta', 'Treść jest za duża', 'Opis zawiera niedozwolone polskie znaki'], 'Limit ustawia serwer. W Springu dla plików to spring.servlet.multipart.max-file-size.'),
    97: Q('C', 'Co wypisze:', ['null', 'GET', 'No Content', 'OK'], 'Metoda getResponseMessage() oddaje opis stojący za kodem.', 'import com.sun.net.httpserver.HttpServer;\n' + M('', 'HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);\nserver.createContext("/", exchange -> {\n    exchange.sendResponseHeaders(204, -1);\n    exchange.close();\n});\nserver.start();\nvar connection = (HttpURLConnection) URI.create("http://localhost:" + server.getAddress().getPort() + "/").toURL().openConnection();\nSystem.out.println(connection.getResponseMessage());\nserver.stop(0);')),
    98: Q('B', 'Jak wysłać wiele żądań do jednego serwera i nie otwierać za każdym razem nowego gniazda?', ['Użyć jednego obiektu połączenia', 'Doczytywać odpowiedzi do końca', 'Wołać disconnect() po każdym', 'Ustawić setReadTimeout() na bardzo dużą liczbę'], 'Dotyczy to też treści błędów: przeczytaj getErrorStream().'),
    99: Q('A', 'Aplikacja wysyła SMS przez POST. Co zrobić po przekroczonym czasie?', ['Ponowić z tym samym numerem żądania', 'Ponowić od razu trzy razy', 'Uznać, że SMS nie wyszedł', 'Zamienić POST na HEAD, bo HEAD jest krótszy'], 'Jeśli dostawca nie obsługuje takich numerów, najpierw sprawdź u niego stan wiadomości.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['getInputStream() wystarczy do każdej odpowiedzi', 'Sprawdź kod, czytaj właściwy strumień, ostrożnie powtarzaj POST', 'Po przekierowaniu POST zawsze pozostaje POST', 'Przekroczony czas oznacza, że serwer nic nie zrobił'], 'Do tego limity czasu i jedna wspólna metoda wysyłająca.'),
  },
  grafiki: [
    { plik: 'q-dwarazy', pytania: [33, 34, 35, 21], svg: ['przeplyw', { title: 'Jedno „Kup”, dwa zamówienia',
      alt: 'Klient wysyła POST, serwer zapisuje zamówienie i zrywa połączenie, Java po cichu wysyła POST drugi raz, serwer zapisuje drugie zamówienie.',
      steps: [{ code: 'POST', lines: ['buty', '1 sztuka'], tone: 'net' }, { code: 'serwer', lines: ['zapisuje nr 1', 'i zrywa'], tone: 'host' }, { code: 'Java', lines: ['po cichu', 'POST drugi raz'], tone: 'vio' }, { code: 'serwer', lines: ['zapisuje', 'nr 2'], tone: 'no' }],
      note: 'Z numerem żądania serwer rozpozna powtórkę i odda zamówienie nr 1.' }] },
    { plik: 'q-dalej', pytania: [19, 20], svg: ['przeplyw', { title: 'Formularz zgubiony po 302',
      alt: 'POST na /stary z danymi, serwer odpowiada 302, Java wysyła GET na /nowy bez treści, dane przepadają.',
      steps: [{ code: 'POST /stary', lines: ['imie=Ala', '(treść)'], tone: 'net' }, { code: '302', lines: ['Location:', '/nowy'], tone: 'host' }, { code: 'GET /nowy', lines: ['bez', 'treści'], tone: 'no' }, { code: '200 OK', lines: ['wygląda dobrze,', 'danych nie ma'], tone: 'brak' }],
      note: 'Kod 307 zachowałby metodę i treść.' }] },
    { plik: 'q-ponow', pytania: [38, 41, 95], svg: ['warstwy', { title: 'Ponowić czy nie?',
      alt: '400 i 422 nie ponawiaj, 401 zaloguj się raz, 429 i 503 poczekaj, 500 i brak odpowiedzi przy POST tylko z numerem żądania.',
      rows: [{ name: '400, 404, 422', desc: 'te same dane dadzą ten sam błąd', tag: 'nie', tone: 'no' }, { name: '401', desc: 'odśwież logowanie i spróbuj jeden raz', tag: 'raz', tone: 'vio' }, { name: '429, 503', desc: 'poczekaj, coraz dłużej', tag: 'tak, później', tone: 'ok' }, { name: '500, brak odpowiedzi', desc: 'GET i PUT tak, POST tylko z numerem żądania', tag: 'zależy', tone: 'host' }], note: 'Zawsze ogranicz liczbę prób.' }] },
    { plik: 'q-wersja', pytania: [60, 61], svg: ['warstwy', { title: 'Dwie osoby zmieniają ten sam opis',
      alt: 'Ala i Olek czytają wersję 1. Ala zapisuje z If-Match 1 i powstaje wersja 2. Olek z If-Match 1 dostaje 412.',
      rows: [{ name: 'Ala i Olek', desc: 'czytają opis, ETag "1"', tag: 'wersja 1', tone: 'net' }, { name: 'Ala zapisuje', desc: 'If-Match: "1", zgadza się', tag: 'wersja 2', tone: 'ok' }, { name: 'Olek zapisuje', desc: 'If-Match: "1", a na serwerze jest już "2"', tag: '412', tone: 'no' }, { name: 'Olek', desc: 'czyta wersję 2, dopisuje swoje, zapisuje', tag: 'wersja 3', tone: 'ok' }], note: 'Bez If-Match zmiany Ali zniknęłyby bez śladu.' }] },
    { plik: 'q-kolejnosc', pytania: [3, 14, 15, 54], svg: ['przeplyw', { title: 'POST krok po kroku',
      alt: 'Najpierw metoda i setDoOutput, potem nagłówki, zapis treści, a na końcu getResponseCode, które wysyła żądanie.',
      steps: [{ code: 'ustaw', lines: ['metoda POST,', 'setDoOutput(true)'], tone: 'net' }, { code: 'opisz', lines: ['Content-Type,', 'limity czasu'], tone: 'vio' }, { code: 'zapisz', lines: ['getOutputStream()', '.write(bajty)'], tone: 'host' }, { code: 'zapytaj', lines: ['getResponseCode()', 'i strumień'], tone: 'ok' }],
      note: 'Cofnięcie się o krok kończy się wyjątkiem.' }] },
  ],
};
