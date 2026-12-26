// 06/09 URLConnection
const imp = (...n) => n.length ? [...new Set(n)].map(x => x.startsWith('com.') ? x : 'java.' + x).sort().map(x => `import ${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.io.*;\nimport java.net.*;\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
// polaczenie, ktore jeszcze niczego nie wyslalo
const O = body => M('', 'URLConnection connection = URI.create("http://sklep.pl/buty").toURL().openConnection();\n' + body);
// plik z trescia "kot"
const F = body => M('', 'Path file = Files.createTempFile("test", ".txt");\nFiles.writeString(file, "kot");\nURLConnection connection = file.toUri().toURL().openConnection();\n' + body);
// serwer odpowiada "hej"
const H = (body, przed = '') => 'import com.sun.net.httpserver.HttpServer;\n' + M('', `HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);\nserver.createContext("/", exchange -> {\n${przed ? wciecie(przed, 4) + '\n' : ''}    exchange.sendResponseHeaders(200, 3);\n    exchange.getResponseBody().write("hej".getBytes());\n    exchange.close();\n});\nserver.start();\nURL url = URI.create("http://localhost:" + server.getAddress().getPort() + "/").toURL();\nURLConnection connection = url.openConnection();\n${body}\nserver.stop(0);`);
const IA = 'net.InetAddress', ISA = 'net.InetSocketAddress', URI = 'net.URI', URL = 'net.URL', UC = 'net.URLConnection', IOE = 'io.IOException', SC = 'nio.charset.StandardCharsets', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', AI = 'util.concurrent.atomic.AtomicInteger', EX = 'util.concurrent.Executors', FI = 'nio.file.Files', PA = 'nio.file.Path', IST = 'io.InputStream';
const HE = 'com.sun.net.httpserver.HttpExchange', HH = 'com.sun.net.httpserver.HttpHandler', HS = 'com.sun.net.httpserver.HttpServer';
const S_IMP = [IA, ISA, URI, UC, IOE, SC, EX, HE, HH, HS];
const SERWER = `// mały serwer na tym komputerze, zamykany przez try
static class LocalServer implements AutoCloseable {
    private final HttpServer server;

    LocalServer(HttpHandler handler) throws IOException {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/", handler);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.start();
    }

    String address(String path) {
        return "http://localhost:" + server.getAddress().getPort() + path;
    }

    URLConnection open(String path) throws IOException {
        URLConnection connection = URI.create(address(path)).toURL().openConnection();
        connection.setConnectTimeout(3000);
        connection.setReadTimeout(3000);
        return connection;
    }

    @Override
    public void close() {
        server.stop(0);
    }
}

static void reply(HttpExchange exchange, int status, String text) throws IOException {
    byte[] body = text.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(status, body.length);
    exchange.getResponseBody().write(body);
    exchange.close();
}

static String read(URLConnection connection) throws IOException {
    return new String(connection.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Masz adres i chcesz pobrać to, co się pod nim kryje: stronę, plik z serwera albo plik z dysku. `URLConnection` robi to jednym zestawem metod. Jest w Javie od początku, więc spotkasz ją w starszych projektach. Ma też kilka pułapek, które potrafią zawiesić program.' },
    { naglowek: 'Czym jest URLConnection', nowyNaglowek: 'Jedno połączenie, wiele protokołów', tekst: '`url.openConnection()` zwraca obiekt dopasowany do adresu. Dla `http` umie mówić HTTP, dla `file` czyta plik, a dla `jar` zagląda do archiwum. Ty używasz tych samych metod: `getInputStream()`, `getContentLength()`, `getContentType()`.' },
    { naglowek: 'URLConnection jak rezerwacja stolika bez jeszcze zamówionego dania', nowyNaglowek: 'Jak kartka z zamówieniem', tekst: '`openConnection()` to pusta kartka. Wpisujesz, czego chcesz i jak długo poczekasz. Dopiero prośba o wynik wysyła kartkę do kuchni. Potem nie można już nic dopisać.' },
    { naglowek: 'Lazy connect — kiedy naprawdę następuje połączenie', nowyNaglowek: 'Kiedy coś trafia do sieci?', tekst: 'Mylące jest to, że „open” niczego nie otwiera:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Od adresu do treści',
      alt: 'openConnection tworzy tylko obiekt, potem ustawienia, getInputStream łączy się i wysyła żądanie, a na końcu czytasz i zamykasz strumień.',
      steps: [{ code: 'openConnection', lines: ['sam obiekt,', 'sieć milczy'], tone: 'net' }, { code: 'ustawienia', lines: ['limity czasu,', 'nagłówki'], tone: 'vio' }, { code: 'getInputStream', lines: ['łączy się', 'i wysyła żądanie'], tone: 'host' }, { code: 'czytanie', lines: ['do końca,', 'potem close()'], tone: 'ok' }], note: 'Zapytanie o dowolny nagłówek odpowiedzi też wysyła żądanie.' }] } },
    { naglowek: 'Otwieranie połączenia — lazy connect', nowyNaglowek: 'Praktyka: pobranie tekstu', tekst: 'Najpierw limity, potem czytanie:', kod: `URLConnection connection = URI.create(address).toURL().openConnection();
connection.setConnectTimeout(3000);   // bez tego czeka bez końca
connection.setReadTimeout(5000);
connection.setRequestProperty("Accept", "application/json");

try (InputStream in = connection.getInputStream()) {
    String text = new String(in.readAllBytes(), StandardCharsets.UTF_8);
}` },
    { naglowek: 'Odczyt nagłówków i ciała odpowiedzi', nowyNaglowek: 'Praktyka: pobranie pliku', tekst: 'Duży plik kopiuj wprost na dysk. Najpierw pod nazwą tymczasową, żeby nikt nie wziął połowy pliku za cały:', kod: `long expected = connection.getContentLengthLong();       // -1: nie wiadomo
Path part = target.resolveSibling(target.getFileName() + ".part");

try (InputStream in = connection.getInputStream()) {
    long size = Files.copy(in, part, REPLACE_EXISTING);
    if (expected != -1 && size != expected) throw new IOException("urwane pobieranie");
}
Files.move(part, target, REPLACE_EXISTING);` },
    { naglowek: 'Jak poprawnie skonfigurować i użyć URLConnection', nowyNaglowek: 'Kto powie o błędzie?', tekst: 'Metody od nagłówków **ukrywają** wyjątki. Błąd zgłosi dopiero `connect()` albo `getInputStream()`:', kod: '', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Serwer nie działa. Co zwrócą metody?',
      alt: 'getHeaderField daje null, getHeaderFields pustą mapę, getContentLength minus jeden, a getInputStream rzuca wyjątek.',
      rows: [{ name: 'getHeaderField("X")', desc: 'null, tak samo jak przy braku nagłówka', tag: 'cisza', tone: 'no' }, { name: 'getHeaderFields()', desc: 'pusta mapa', tag: 'cisza', tone: 'no' }, { name: 'getContentLength()', desc: '−1, tak samo jak przy nieznanej długości', tag: 'cisza', tone: 'no' }, { name: 'getInputStream()', desc: 'ConnectException: Connection refused', tag: 'wyjątek', tone: 'ok' }], note: 'Dlatego najpierw connect() lub getInputStream(), a potem nagłówki.' }] } },
    { naglowek: 'Dlaczego lokalny serwer w tej lekcji', nowyNaglowek: 'Serwer do ćwiczeń', tekst: 'W zadaniach używamy klasy `HttpServer`, która jest w JDK. Działa na Twoim komputerze, więc wynik nie zależy od internetu. To dobry pomysł także w prawdziwych testach: możesz kazać serwerowi się spóźnić, zwrócić błąd albo urwać odpowiedź.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Starsze projekty i biblioteki.\n- Odczyt pliku z archiwum JAR: `getResource(…).openConnection()`.\n- Proste skrypty bez dodatkowych bibliotek.\n- Android, gdzie nadal jest podstawą.\n- Pytania rekrutacyjne o różnicę między nią a `HttpClient`.' },
    { naglowek: 'Pułapka: setRequestProperty() po nawiązaniu połączenia', nowyNaglowek: 'Pułapki', tekst: '- Oba limity czasu wynoszą domyślnie 0, czyli czekanie bez końca.\n- Ustawienie po połączeniu: `IllegalStateException: Already connected`.\n- `getHeaderField("Set-Cookie")` zwraca tylko **ostatnią** z kilku wartości.\n- Kod 404 to `FileNotFoundException` przy `getInputStream()`.\n- Nagłówek `Host` ustawiony ręcznie jest po cichu pomijany.\n- Obiekt służy do jednego żądania.' },
    { naglowek: 'Konfiguracja nagłówka po połączeniu', nowyNaglowek: 'Źle: cztery problemy', tekst: 'Ten kod działa, dopóki serwer jest szybki i sprawny:', kod: `URLConnection connection = url.openConnection();       // brak limitów czasu
String type = connection.getContentType();             // już wysłało żądanie
connection.setRequestProperty("Accept", "text/html");  // Already connected
String text = new String(connection.getInputStream().readAllBytes());
// strumień bez close(), a cały plik w pamięci` },
    { naglowek: 'Naprawa: konfiguracja przed połączeniem', nowyNaglowek: 'Dobrze: ustaw, połącz, sprawdź, czytaj', tekst: 'Po `connect()` i `getInputStream()` nagłówki są już wiarygodne:', kod: `URLConnection connection = url.openConnection();
connection.setConnectTimeout(3000);
connection.setReadTimeout(5000);
connection.setRequestProperty("Accept", "application/json");

try (InputStream in = connection.getInputStream()) {   // tu pojawi się błąd
    String type = connection.getContentType();
    if (type == null || !type.startsWith("application/json")) {
        throw new IOException("oczekiwałem JSON, a jest " + type);
    }
    parse(in);
}` },
    { naglowek: 'Katalog metod: URLConnection', nowyNaglowek: 'Najważniejsze metody', tekst: 'Pierwsza grupa działa tylko przed połączeniem:', kod: `setConnectTimeout(ms)   setReadTimeout(ms)
setRequestProperty(name, value)     // zastępuje
addRequestProperty(name, value)     // dopisuje kolejną wartość
setIfModifiedSince(millis)          // przyślij tylko, gdy nowsze

connect()                           // samo połączenie, żądanie później
getInputStream()                    // treść albo wyjątek
getURL()                            // adres po przekierowaniu
getContentType()  getContentLengthLong()  getLastModified()
getHeaderField(0)                   // linia z wynikiem, np. HTTP/1.1 200 OK` },
    { naglowek: 'Kiedy używać URLConnection', nowyNaglowek: 'Kiedy to stosować?', tekst: '- Nowy kod HTTP: `HttpClient` z Javy 11.\n- Stary projekt: zostaw i dopisz limity czasu.\n- Zasób z JAR albo adres nieznanego rodzaju: `URLConnection` pasuje.\n- Plik na dysku: prościej `Files`.\n- Metody i kody HTTP: podklasa `HttpURLConnection` z następnej lekcji.' },
    { naglowek: 'Podsumowanie', tekst: '`openConnection()` tylko tworzy obiekt. Ustaw limity i nagłówki, a potem pobierz strumień i zamknij go po czytaniu. Metody od nagłówków nie zgłaszają błędów, więc nie zaczynaj od nich. Sprawdź typ i długość, a pliki zapisuj przez nazwę tymczasową.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom lokalny serwer, który odpowiada „pong”. Pobierz odpowiedź przez URLConnection z limitami czasu i zamknij strumień.', hint: 'openConnection(), dwa limity, getInputStream() w try.', solution: imp(...S_IMP, IST) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, "pong"))) {
    URLConnection connection = URI.create(server.address("/ping")).toURL().openConnection();
    connection.setConnectTimeout(3000);
    connection.setReadTimeout(3000);
    try (InputStream in = connection.getInputStream()) {
        System.out.println(new String(in.readAllBytes(), StandardCharsets.UTF_8)); // pong
    }
}`) },
    2: { prompt: 'Serwer wysyła „Łódź” w ISO-8859-2 i podaje to w Content-Type. Odczytaj kodowanie z nagłówka i tekst bez krzaczków.', hint: 'Podziel getContentType() po średniku. Domyślnie przyjmij UTF-8.', solution: imp(...S_IMP, 'nio.charset.Charset') + SERWER + `static Charset charset(URLConnection connection) {
    String type = connection.getContentType();
    if (type != null) {
        for (String part : type.split(";")) {
            if (part.strip().toLowerCase().startsWith("charset=")) {
                return Charset.forName(part.strip().substring(8).replace("\\"", ""));
            }
        }
    }
    return StandardCharsets.UTF_8;
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    byte[] body = "Łódź".getBytes("ISO-8859-2");
    exchange.getResponseHeaders().set("Content-Type", "text/plain; charset=ISO-8859-2");
    exchange.sendResponseHeaders(200, body.length);
    exchange.getResponseBody().write(body);
    exchange.close();
})) {
    URLConnection connection = server.open("/");
    byte[] body = connection.getInputStream().readAllBytes();
    System.out.println(charset(connection)); // ISO-8859-2
    System.out.println(new String(body, charset(connection))); // Łódź
    System.out.println(new String(body, StandardCharsets.UTF_8).equals("Łódź")); // false
}`) },
    3: { prompt: 'Wypisz wszystkie nagłówki odpowiedzi posortowane według nazwy. Osobno pokaż linię z wynikiem, która w mapie ma klucz null.', hint: 'TreeMap nie przyjmie klucza null, więc go pomiń.', solution: imp(...S_IMP, MAP, LI, 'util.TreeMap') + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    exchange.getResponseHeaders().set("X-Kurs", "Java");
    reply(exchange, 200, "ok");
})) {
    URLConnection connection = server.open("/");
    read(connection); // najpierw treść: tu wyszedłby ewentualny błąd
    Map<String, List<String>> headers = connection.getHeaderFields();
    System.out.println("wynik: " + headers.get(null)); // [HTTP/1.1 200 OK]
    Map<String, List<String>> sorted = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
    headers.forEach((name, values) -> {
        if (name != null) sorted.put(name, values);
    });
    System.out.println(sorted.keySet()); // [Content-length, Date, X-kurs]
    System.out.println("bez względu na litery: " + connection.getHeaderField("x-KURS")); // Java
}`) },
    4: { prompt: 'Przed pobraniem sprawdź typ i rozmiar. Odrzuć pliki większe niż 1000 bajtów i inne niż obraz. Sprawdź cztery adresy, w tym odpowiedź bez podanej długości.', hint: 'getContentLengthLong() daje −1, gdy długości nie ma. Wtedy trzeba liczyć w trakcie.', solution: imp(...S_IMP, IST) + SERWER + `static String check(URLConnection connection) throws IOException {
    try (InputStream in = connection.getInputStream()) { // zamknięcie bez czytania przerywa pobieranie
        String type = connection.getContentType();
        if (type == null || !type.startsWith("image/")) return "to nie obraz: " + type;
        if (connection.getContentLengthLong() > 1000) return "za duży: " + connection.getContentLengthLong();
        byte[] body = in.readNBytes(1001); // nagłówek mógł nie podać długości
        return body.length > 1000 ? "za duży, przerwane" : "pobrane bajty: " + body.length;
    }
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    String path = exchange.getRequestURI().getPath();
    int size = path.equals("/maly.png") ? 500 : 5000;
    exchange.getResponseHeaders().set("Content-Type", path.endsWith(".png") ? "image/png" : "text/html");
    exchange.sendResponseHeaders(200, path.equals("/nieznany.png") ? 0 : size); // 0: długość nieznana
    try (exchange) {
        exchange.getResponseBody().write(new byte[size]);
    }
})) {
    for (String path : new String[]{"/maly.png", "/duzy.png", "/nieznany.png", "/strona"}) {
        System.out.println(path + ": " + check(server.open(path)));
    }
}
// pobrane bajty: 500; za duży: 5000; za duży, przerwane; to nie obraz: text/html`) },
    5: { prompt: 'Pobierz listę zakupów, po jednym produkcie w linii. Pomiń puste linie i policz produkty bez wczytywania całości naraz.', hint: 'BufferedReader z podanym kodowaniem i readLine().', solution: imp(...S_IMP, 'io.BufferedReader', 'io.InputStreamReader') + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, "chleb\\n\\nżółty ser\\nmasło"))) {
    int count = 0;
    try (BufferedReader in = new BufferedReader(
            new InputStreamReader(server.open("/lista").getInputStream(), StandardCharsets.UTF_8))) {
        String line;
        while ((line = in.readLine()) != null) {
            if (line.isBlank()) continue;
            System.out.println(++count + ". " + line);
        }
    }
    System.out.println("razem: " + count); // 3
}`) },
    6: { prompt: 'Otwórz połączenie dla http, pliku i klasy String z JDK. Wypisz, czy to HttpURLConnection, i spróbuj odczytać długość dwóch ostatnich.', hint: 'String.class.getResource("String.class") daje adres jrt:. instanceof HttpURLConnection.', solution: imp(URI, URL, UC, FI, PA, 'net.HttpURLConnection') + main(`Path file = Files.createTempFile("test", ".txt");
Files.writeString(file, "żółw");
URL[] urls = {URI.create("http://sklep.pl/").toURL(), file.toUri().toURL(), String.class.getResource("String.class")};
for (URL url : urls) {
    URLConnection connection = url.openConnection(); // dla http nic jeszcze nie wysyła
    boolean http = connection instanceof HttpURLConnection;
    System.out.println(url.getProtocol() + ": HTTP " + http
            + (http ? "" : ", ma treść " + (connection.getContentLengthLong() > 0)));
    if (!http) connection.getInputStream().close(); // samo pytanie o długość otworzyło plik
}
Files.delete(file); // w Windows nie uda się, gdy plik jest nadal otwarty
// http: HTTP true; file: HTTP false, ma treść true; jrt: HTTP false, ma treść true`) },
    7: { prompt: 'Serwer przekierowuje /stary na /nowy. Pokaż adres przed odczytem i po nim oraz liczbę żądań.', hint: 'getURL() zmienia się po przekierowaniu.', solution: imp(...S_IMP, AI) + SERWER + main(`AtomicInteger requests = new AtomicInteger();
try (LocalServer server = new LocalServer(exchange -> {
    requests.incrementAndGet();
    if (exchange.getRequestURI().getPath().equals("/stary")) {
        exchange.getResponseHeaders().set("Location", "/nowy");
        exchange.sendResponseHeaders(302, -1); // -1: bez treści
        exchange.close();
    } else {
        reply(exchange, 200, "jesteś na miejscu");
    }
})) {
    URLConnection connection = server.open("/stary");
    System.out.println("przed: " + connection.getURL().getPath()); // /stary
    System.out.println(read(connection)); // jesteś na miejscu
    System.out.println("po: " + connection.getURL().getPath()); // /nowy
    System.out.println("żądań: " + requests.get()); // 2
}
// Przejście z http na https nie dzieje się samo: wtedy sam odczytaj Location.`) },
    8: { prompt: 'Pobierz tekst „zażółć gęślą jaźń”. Porównaj Content-Length, liczbę bajtów i liczbę znaków.', hint: 'Każda polska litera zajmuje w UTF-8 dwa bajty.', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, "zażółć gęślą jaźń"))) {
    URLConnection connection = server.open("/");
    byte[] body = connection.getInputStream().readAllBytes();
    String text = new String(body, StandardCharsets.UTF_8);
    System.out.println("nagłówek: " + connection.getContentLength()); // 26
    System.out.println("bajty: " + body.length); // 26
    System.out.println("znaki: " + text.length()); // 17
}`) },
    9: { prompt: 'Pokaż, jak Java przedstawia się serwerowi, i zmień to na „Sklep/1.0”. Dodaj też własny nagłówek. Sprawdź, co serwer dostał jako Host.', hint: 'setRequestProperty("User-Agent", …). Ustawienie Host zostanie pominięte.', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    var headers = exchange.getRequestHeaders();
    reply(exchange, 200, headers.getFirst("User-Agent") + " | " + headers.getFirst("X-Numer") + " | "
            + headers.getFirst("Host").split(":")[0]);
})) {
    System.out.println("domyślnie Java: " + read(server.open("/")).startsWith("Java/")); // true
    URLConnection connection = server.open("/");
    connection.setRequestProperty("User-Agent", "Sklep/1.0");
    connection.setRequestProperty("X-Numer", "zam-7");
    connection.setRequestProperty("Host", "inny.pl"); // bez błędu, ale i bez skutku
    System.out.println(read(connection)); // Sklep/1.0 | zam-7 | localhost
}`) },
    10: { prompt: 'Udowodnij, że openConnection() nic nie wysyła. Licz żądania na serwerze po openConnection(), po connect() i po getInputStream().', hint: 'AtomicInteger w obsłudze serwera. connect() otwiera TCP, ale nie wysyła GET.', solution: imp(...S_IMP, AI) + SERWER + main(`AtomicInteger requests = new AtomicInteger();
try (LocalServer server = new LocalServer(exchange -> {
    requests.incrementAndGet();
    reply(exchange, 200, "ok");
})) {
    URLConnection connection = server.open("/");
    System.out.println("po openConnection: " + requests.get()); // 0
    connection.connect();
    Thread.sleep(100);
    System.out.println("po connect: " + requests.get()); // 0
    connection.getInputStream().readAllBytes();
    System.out.println("po getInputStream: " + requests.get()); // 1
    connection.getHeaderFields();
    connection.getInputStream();
    System.out.println("po kolejnych pytaniach: " + requests.get()); // nadal 1
}`) },
    11: { prompt: 'Zamiast JSON serwer czasem odsyła stronę logowania w HTML z kodem 200. Napisz json(connection), które to wykryje i poda typ w wyjątku.', hint: 'Content-Type może mieć dopisek charset, więc porównaj część przed średnikiem.', solution: imp(...S_IMP) + SERWER + `static String json(URLConnection connection) throws IOException {
    String text = read(connection); // błąd połączenia wyjdzie tutaj
    String type = connection.getContentType();
    String kind = type == null ? "" : type.split(";")[0].strip().toLowerCase();
    if (!kind.equals("application/json")) throw new IOException("oczekiwałem JSON, a jest " + type);
    return text;
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    boolean data = exchange.getRequestURI().getPath().equals("/dane");
    exchange.getResponseHeaders().set("Content-Type", data ? "application/json; charset=utf-8" : "text/html");
    reply(exchange, 200, data ? "{\\"ok\\":true}" : "<h1>Zaloguj się</h1>");
})) {
    System.out.println(json(server.open("/dane"))); // {"ok":true}
    try {
        json(server.open("/konto"));
    } catch (IOException e) {
        System.out.println(e.getMessage()); // oczekiwałem JSON, a jest text/html
    }
}`) },
    12: { prompt: 'Napisz load(URL), które tak samo czyta stronę z serwera i plik z dysku. Pokaż oba przypadki i brak pliku.', hint: 'Brak pliku i kod 404 dają ten sam FileNotFoundException.', solution: imp(...S_IMP, URL, FI, PA, 'io.FileNotFoundException', IST) + SERWER + `static String load(URL url) throws IOException {
    URLConnection connection = url.openConnection();
    connection.setConnectTimeout(3000);
    connection.setReadTimeout(3000);
    try (InputStream in = connection.getInputStream()) {
        return new String(in.readAllBytes(), StandardCharsets.UTF_8);
    } catch (FileNotFoundException e) {
        return "(nie ma)";
    }
}

` + main(`Path file = Files.createTempFile("cennik", ".txt");
Files.writeString(file, "z dysku");
try (LocalServer server = new LocalServer(exchange -> {
    boolean ok = exchange.getRequestURI().getPath().equals("/cennik");
    reply(exchange, ok ? 200 : 404, "z serwera");
})) {
    System.out.println(load(file.toUri().toURL())); // z dysku
    System.out.println(load(URI.create(server.address("/cennik")).toURL())); // z serwera
    System.out.println(load(URI.create(server.address("/brak")).toURL())); // (nie ma)
}
Files.delete(file);
System.out.println(load(file.toUri().toURL())); // (nie ma)
// Gdy adres podaje użytkownik, dopuść tylko http i https. Inaczej przeczyta pliki z Twojego dysku.`) },
    13: { prompt: 'Pobierz 100 000 bajtów do pliku. Zapisuj pod nazwą z „.part”, porównaj długość z nagłówkiem i dopiero wtedy zmień nazwę.', hint: 'Files.copy(in, part) zwraca liczbę bajtów, a pamięć zostaje mała.', solution: imp(...S_IMP, FI, PA, IST, 'nio.file.StandardCopyOption', 'util.stream.Stream') + SERWER + `static void download(URLConnection connection, Path target) throws IOException {
    Path part = target.resolveSibling(target.getFileName() + ".part");
    try (InputStream in = connection.getInputStream()) {
        long size = Files.copy(in, part, StandardCopyOption.REPLACE_EXISTING);
        long expected = connection.getContentLengthLong();
        if (expected != -1 && size != expected) throw new IOException("przyszło " + size + " z " + expected);
        Files.move(part, target, StandardCopyOption.REPLACE_EXISTING);
    } finally {
        Files.deleteIfExists(part); // po sukcesie już go nie ma
    }
}

` + main(`Path folder = Files.createTempDirectory("pobrane");
Path target = folder.resolve("zdjecie.bin");
try (LocalServer server = new LocalServer(exchange -> {
    try (exchange) {
        exchange.sendResponseHeaders(200, 100_000);
        exchange.getResponseBody().write(new byte[100_000]);
    }
})) {
    download(server.open("/zdjecie"), target);
}
try (Stream<Path> files = Files.list(folder)) {
    System.out.println(files.map(p -> p.getFileName().toString()).toList()); // [zdjecie.bin]
}
System.out.println(Files.size(target)); // 100000
Files.delete(target);
Files.delete(folder);`) },
    14: { prompt: 'Sprawdź domyślne limity czasu. Napisz open(adres), które zawsze ustawia 3 s na połączenie i 5 s na odczyt. Co daje ujemna wartość?', hint: '0 oznacza czekanie bez końca. Ujemna wartość to wyjątek.', solution: imp(URI, UC, IOE) + `static URLConnection open(String address) throws IOException {
    URLConnection connection = URI.create(address).toURL().openConnection();
    connection.setConnectTimeout(3000);
    connection.setReadTimeout(5000);
    return connection;
}

` + main(`URLConnection plain = URI.create("http://sklep.pl/").toURL().openConnection();
System.out.println("domyślnie: " + plain.getConnectTimeout() + " i " + plain.getReadTimeout()); // 0 i 0
URLConnection safe = open("http://sklep.pl/"); // nic nie wysyła, działa bez internetu
System.out.println("u nas: " + safe.getConnectTimeout() + " i " + safe.getReadTimeout()); // 3000 i 5000
try {
    safe.setReadTimeout(-1);
} catch (IllegalArgumentException e) {
    System.out.println("ujemny limit: błąd");
}`, 'IOException') },
    15: { prompt: 'Serwer odpowiada po 500 ms. Pobierz odpowiedź z limitem 100 ms i 2000 ms. Rozróżnij wolny serwer od serwera, który nie działa.', hint: 'SocketTimeoutException i ConnectException to dwa różne wyjątki.', solution: imp(...S_IMP, 'net.ConnectException', 'net.SocketTimeoutException') + SERWER + `static String test(String address, int millis) throws IOException {
    URLConnection connection = URI.create(address).toURL().openConnection();
    connection.setConnectTimeout(1000);
    connection.setReadTimeout(millis);
    try {
        return read(connection);
    } catch (SocketTimeoutException e) {
        return "za wolno";
    } catch (ConnectException e) {
        return "nikt nie słucha";
    }
}

` + main(`String address;
try (LocalServer server = new LocalServer(exchange -> {
    try {
        Thread.sleep(500);
    } catch (InterruptedException e) {
        throw new IOException(e);
    }
    reply(exchange, 200, "gotowe");
})) {
    address = server.address("/");
    System.out.println("limit 100: " + test(address, 100)); // za wolno
    System.out.println("limit 2000: " + test(address, 2000)); // gotowe
}
System.out.println("po zatrzymaniu: " + test(address, 2000)); // nikt nie słucha`) },
    16: { prompt: 'Pobierz ustawienia „nazwa=wartość” z komentarzami i polskimi znakami. Wczytaj je klasą Properties i podaj domyślną wartość dla brakującego klucza.', hint: 'Properties.load(Reader) z kodowaniem UTF-8.', solution: imp(...S_IMP, 'io.InputStreamReader', 'io.Reader', 'util.Properties') + SERWER + main(`String text = "# ustawienia sklepu\\nmiasto=Kraków\\nrabat = 10\\n";
try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, text))) {
    Properties settings = new Properties();
    try (Reader in = new InputStreamReader(server.open("/ustawienia").getInputStream(), StandardCharsets.UTF_8)) {
        settings.load(in);
    }
    System.out.println(settings.getProperty("miasto")); // Kraków
    System.out.println(Integer.parseInt(settings.getProperty("rabat")) + 5); // 15
    System.out.println(settings.getProperty("waluta", "PLN")); // PLN
}`) },
    17: { prompt: 'Porównaj odpowiedź z podaną długością i wysłaną w porcjach. Wypisz getContentLengthLong() i prawdziwą liczbę bajtów.', hint: 'sendResponseHeaders(200, 0) włącza porcje. Klient skleja je sam.', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    boolean chunked = exchange.getRequestURI().getPath().equals("/porcje");
    try (exchange) {
        exchange.sendResponseHeaders(200, chunked ? 0 : 9);
        exchange.getResponseBody().write("Java".getBytes(StandardCharsets.UTF_8));
        exchange.getResponseBody().write("Quest".getBytes(StandardCharsets.UTF_8));
    }
})) {
    for (String path : new String[]{"/calosc", "/porcje"}) {
        URLConnection connection = server.open(path);
        String text = read(connection);
        System.out.println(path + ": nagłówek " + connection.getContentLengthLong() + ", naprawdę "
                + text.length() + ", " + text); // 9 i 9, potem -1 i 9
    }
}
// new byte[connection.getContentLength()] przy −1 rzuci NegativeArraySizeException.`) },
    18: { prompt: 'Pokaż, że getHeaderField() i getContentLength() milczą, gdy serwer nie działa. Napisz header(), które najpierw łączy się i zgłasza błąd.', hint: 'Zamknij serwer i użyj jego adresu. getInputStream() rzuci wyjątek.', solution: imp(...S_IMP) + SERWER + `static String header(URLConnection connection, String name) throws IOException {
    connection.getInputStream(); // prawdziwy błąd wyjdzie tutaj
    return connection.getHeaderField(name);
}

` + main(`LocalServer server = new LocalServer(exchange -> reply(exchange, 200, "ok"));
System.out.println("działa, brak nagłówka: " + header(server.open("/"), "X-Kurs")); // null
server.close();
System.out.println("nie działa: " + server.open("/").getHeaderField("X-Kurs")); // też null!
System.out.println("długość: " + server.open("/").getContentLength()); // -1
System.out.println("nagłówki: " + server.open("/").getHeaderFields()); // {}
try {
    header(server.open("/"), "X-Kurs");
} catch (IOException e) {
    System.out.println("teraz wiadomo: " + e.getClass().getSimpleName()); // ConnectException
}`) },
    19: { prompt: 'Pobierz cennik tylko wtedy, gdy się zmienił. Zapamiętaj Last-Modified i pytaj z setIfModifiedSince(). Policz bajty treści.', hint: 'Kod 304 zobaczysz w getHeaderField(0). Treść jest wtedy pusta.', solution: imp(...S_IMP, AI, 'time.ZoneOffset', 'time.ZonedDateTime', 'time.format.DateTimeFormatter') + SERWER + main(`ZonedDateTime[] changed = {ZonedDateTime.of(2026, 12, 1, 8, 0, 0, 0, ZoneOffset.UTC)};
AtomicInteger sent = new AtomicInteger();
try (LocalServer server = new LocalServer(exchange -> {
    String date = DateTimeFormatter.RFC_1123_DATE_TIME.format(changed[0]);
    String known = exchange.getRequestHeaders().getFirst("If-Modified-Since");
    exchange.getResponseHeaders().set("Last-Modified", date);
    if (known != null && !changed[0].isAfter(ZonedDateTime.parse(known, DateTimeFormatter.RFC_1123_DATE_TIME))) {
        exchange.sendResponseHeaders(304, -1);
        exchange.close();
        return;
    }
    String text = "cennik z dnia " + changed[0].toLocalDate();
    sent.addAndGet(text.length());
    reply(exchange, 200, text);
})) {
    String copy = "";
    long version = 0; // 0: nic jeszcze nie mam
    for (int i = 1; i <= 3; i++) {
        if (i == 3) changed[0] = changed[0].plusDays(5);
        URLConnection connection = server.open("/cennik");
        connection.setIfModifiedSince(version);
        String text = read(connection);
        boolean fresh = !connection.getHeaderField(0).contains(" 304");
        if (fresh) {
            copy = text;
            version = connection.getLastModified();
        }
        System.out.println(copy + (fresh ? " (pobrany)" : " (z kopii)"));
    }
    System.out.println("bajty: " + sent.get()); // 48 zamiast 72
}`) },
    20: { prompt: 'Napisz fetch(adres), które zwraca treść albo czytelny opis: „nie ma strony”, „błąd serwera”, „serwer nie działa”, „zły adres”.', hint: 'FileNotFoundException, ConnectException i zwykły IOException. Zły adres sprawdź najpierw.', solution: imp(...S_IMP, 'io.FileNotFoundException', 'net.ConnectException') + SERWER + `static String fetch(String address) {
    try {
        URLConnection connection = URI.create(address).toURL().openConnection();
        connection.setConnectTimeout(2000);
        connection.setReadTimeout(2000);
        return read(connection);
    } catch (IllegalArgumentException e) {
        return "zły adres";
    } catch (FileNotFoundException e) {
        return "nie ma strony"; // 404 i 410
    } catch (ConnectException e) {
        return "serwer nie działa";
    } catch (IOException e) {
        return "błąd serwera"; // także za wolno albo nieznana nazwa
    }
}

` + main(`String address;
try (LocalServer server = new LocalServer(exchange -> {
    int status = Integer.parseInt(exchange.getRequestURI().getPath().substring(1));
    reply(exchange, status, "treść");
})) {
    address = server.address("");
    for (int status : new int[]{200, 404, 500}) System.out.println(status + ": " + fetch(address + "/" + status));
}
System.out.println("po zamknięciu: " + fetch(address + "/200")); // serwer nie działa
System.out.println("spacja: " + fetch("http://a.pl/x y")); // zły adres`) },
    21: { prompt: 'Odczytaj sam kod wyniku z getHeaderField(0) dla 200, 404 i 503. Gdy serwer nie odpowiada, zwróć −1.', hint: 'Linia wygląda tak: HTTP/1.1 404 Not Found. Może być null.', solution: imp(...S_IMP) + SERWER + `static int status(URLConnection connection) {
    String line = connection.getHeaderField(0); // null, gdy nie było odpowiedzi
    if (line == null || !line.startsWith("HTTP/")) return -1;
    return Integer.parseInt(line.split(" ")[1]);
}

` + main(`LocalServer server = new LocalServer(exchange ->
        reply(exchange, Integer.parseInt(exchange.getRequestURI().getPath().substring(1)), "x"));
for (int code : new int[]{200, 404, 503}) {
    System.out.println(status(server.open("/" + code))); // 200, 404, 503
}
server.close();
System.out.println(status(server.open("/200"))); // -1
// Dla HTTP wygodniej rzutować na HttpURLConnection i zapytać getResponseCode().`) },
    22: { prompt: 'Zapamiętuj pobrane strony na 60 sekund. Zegar podaj z zewnątrz, by test nie musiał czekać. Policz żądania.', hint: 'record Entry(text, time). LongSupplier jako zegar w milisekundach.', solution: imp(...S_IMP, AI, MAP, 'util.HashMap', 'util.function.LongSupplier') + SERWER + `static class Cache {
    private record Entry(String text, long time) { }

    private final Map<String, Entry> entries = new HashMap<>();
    private final LongSupplier clock;

    Cache(LongSupplier clock) {
        this.clock = clock;
    }

    String get(LocalServer server, String path) throws IOException {
        Entry old = entries.get(path);
        if (old != null && clock.getAsLong() - old.time() < 60_000) return old.text();
        String text = read(server.open(path)); // przy błędzie nic nie zapamiętamy
        entries.put(path, new Entry(text, clock.getAsLong()));
        return text;
    }
}

` + main(`long[] now = {0};
AtomicInteger requests = new AtomicInteger();
Cache cache = new Cache(() -> now[0]);
try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, "wersja " + requests.incrementAndGet()))) {
    System.out.println(cache.get(server, "/kurs")); // wersja 1
    now[0] = 59_000;
    System.out.println(cache.get(server, "/kurs")); // wersja 1, z pamięci
    now[0] = 60_000;
    System.out.println(cache.get(server, "/kurs")); // wersja 2
}
System.out.println("żądań: " + requests.get()); // 2`) },
    23: { prompt: 'Trzy strony odpowiadają po 200 ms. Pobierz je naraz w wątkach wirtualnych i wypisz w podanej kolejności. Zmierz czas.', hint: 'Każde pobranie to osobny URLConnection. Wyniki zbierz w liście Future.', solution: imp(...S_IMP, LI, AL, 'util.concurrent.ExecutorService', 'util.concurrent.Future') + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    try {
        Thread.sleep(200);
    } catch (InterruptedException e) {
        throw new IOException(e);
    }
    reply(exchange, 200, "strona " + exchange.getRequestURI().getPath());
}); ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
    long start = System.nanoTime();
    List<Future<String>> pages = new ArrayList<>();
    for (String path : List.of("/a", "/b", "/c")) pages.add(pool.submit(() -> read(server.open(path))));
    for (Future<String> page : pages) System.out.println(page.get()); // /a, /b, /c
    long millis = (System.nanoTime() - start) / 1_000_000;
    System.out.println("krócej niż 500 ms: " + (millis < 500)); // true, po kolei byłoby ponad 600
}`) },
    24: { prompt: 'Poproś ten sam adres raz o JSON, raz o zwykły tekst. Serwer wybiera format po nagłówku Accept, a dla innych odpowiada kodem 406.', hint: 'setRequestProperty("Accept", …). Kod 406 da IOException.', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    String accept = exchange.getRequestHeaders().getFirst("Accept");
    switch (accept) {
        case "application/json" -> reply(exchange, 200, "{\\"cena\\":20}");
        case "text/plain" -> reply(exchange, 200, "cena: 20");
        default -> reply(exchange, 406, "umiem JSON i tekst");
    }
})) {
    for (String type : new String[]{"application/json", "text/plain", "application/xml"}) {
        URLConnection connection = server.open("/cena");
        connection.setRequestProperty("Accept", type);
        try {
            System.out.println(type + " -> " + read(connection));
        } catch (IOException e) {
            System.out.println(type + " -> " + connection.getHeaderField(0)); // HTTP/1.1 406 Not Acceptable
        }
    }
}`) },
    25: { prompt: 'Pokaż postęp pobierania 40 000 bajtów co 25%. Gdy długość jest nieznana, wypisz tylko liczbę bajtów na końcu.', hint: 'Czytaj kawałkami do bufora. Procent = pobrane · 100 / całość.', solution: imp(...S_IMP, IST) + SERWER + `static void download(URLConnection connection) throws IOException {
    try (InputStream in = connection.getInputStream()) {
        long total = connection.getContentLengthLong(), done = 0;
        int shown = 0, count;
        byte[] buffer = new byte[1000];
        while ((count = in.read(buffer)) != -1) { // read() może oddać mniej niż 1000
            done += count;
            while (total > 0 && done * 100 / total >= shown + 25) {
                shown += 25;
                System.out.print(shown + "% ");
            }
        }
        System.out.println("bajtów " + done);
    }
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    try (exchange) {
        exchange.sendResponseHeaders(200, exchange.getRequestURI().getPath().equals("/znana") ? 40_000 : 0);
        exchange.getResponseBody().write(new byte[40_000]);
    }
})) {
    download(server.open("/znana")); // 25% 50% 75% 100% bajtów 40000
    download(server.open("/nieznana")); // bajtów 40000
}`) },
    26: { prompt: 'Serwer wysyła dwa ciasteczka. Pokaż, że getHeaderField("Set-Cookie") gubi jedno. Zbierz oba i odeślij w następnym żądaniu.', hint: 'getHeaderFields() ma listę wartości. Nazwę klucza znajdź bez względu na wielkość liter.', solution: imp(...S_IMP, LI, MAP, 'util.TreeSet') + SERWER + `static List<String> values(URLConnection connection, String name) {
    for (Map.Entry<String, List<String>> entry : connection.getHeaderFields().entrySet()) {
        if (name.equalsIgnoreCase(entry.getKey())) return entry.getValue();
    }
    return List.of();
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    exchange.getResponseHeaders().add("Set-Cookie", "sesja=7; HttpOnly");
    exchange.getResponseHeaders().add("Set-Cookie", "jezyk=pl");
    reply(exchange, 200, "ciasteczka: " + exchange.getRequestHeaders().getFirst("Cookie"));
})) {
    URLConnection first = server.open("/");
    System.out.println(read(first)); // ciasteczka: null
    System.out.println("jedno: " + first.getHeaderField("Set-Cookie")); // tylko ostatnie
    TreeSet<String> cookies = new TreeSet<>();
    for (String value : values(first, "Set-Cookie")) cookies.add(value.split(";")[0]);
    URLConnection second = server.open("/");
    second.setRequestProperty("Cookie", String.join("; ", cookies));
    System.out.println(read(second)); // ciasteczka: jezyk=pl; sesja=7
}
// Samo pilnowanie ciasteczek włącza CookieHandler.setDefault(new CookieManager()).`) },
    27: { prompt: 'Spróbuj ustawić nagłówek po connect() oraz użyć tego samego obiektu do drugiego żądania. Co się stanie?', hint: 'Pierwsze to IllegalStateException. Drugie getInputStream() odda ten sam strumień.', solution: imp(...S_IMP, AI) + SERWER + main(`AtomicInteger requests = new AtomicInteger();
try (LocalServer server = new LocalServer(exchange -> reply(exchange, 200, "nr " + requests.incrementAndGet()))) {
    URLConnection connection = server.open("/");
    connection.connect();
    try {
        connection.setRequestProperty("X-Kurs", "Java");
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage()); // Already connected
    }
    System.out.println("[" + read(connection) + "]"); // [nr 1]
    System.out.println("[" + read(connection) + "]"); // [], strumień już przeczytany
    System.out.println("[" + read(server.open("/")) + "]"); // [nr 2], nowy obiekt = nowe żądanie
}`) },
    28: { prompt: 'Sprawdź na serwerze, z ilu portów przyszły trzy żądania, gdy czytasz odpowiedzi do końca. Powtórz bez czytania.', hint: 'exchange.getRemoteAddress().getPort(). Jeden port oznacza jedno, wspólne połączenie TCP.', solution: imp(...S_IMP, 'util.Set', 'util.concurrent.ConcurrentHashMap') + SERWER + main(`Set<Integer> ports = ConcurrentHashMap.newKeySet();
try (LocalServer server = new LocalServer(exchange -> {
    ports.add(exchange.getRemoteAddress().getPort());
    reply(exchange, 200, "odpowiedź");
})) {
    for (int i = 0; i < 3; i++) read(server.open("/")); // do końca
    System.out.println("czytane: połączeń " + ports.size()); // 1
    ports.clear();
    URLConnection[] open = new URLConnection[3];
    for (int i = 0; i < 3; i++) {
        open[i] = server.open("/");
        open[i].getInputStream(); // nie czytam i nie zamykam
    }
    System.out.println("nieczytane, najmniej 2 połączenia: " + (ports.size() >= 2)); // true
    for (URLConnection connection : open) connection.getInputStream().close();
}
// Java sama trzyma połączenie do ponownego użycia, ale dopiero po odebraniu całej odpowiedzi.`) },
    29: { prompt: 'Serwer dwa razy odpowiada 503 z Retry-After: 2, potem działa. Ponawiaj najwyżej 4 razy i zapisuj, ile trzeba czekać, zamiast naprawdę spać.', hint: 'Pauzę podaj jako funkcję. Brak lub zła wartość nagłówka to 1 s, najwyżej 30 s.', solution: imp(...S_IMP, AI, LI, AL, 'util.function.LongConsumer') + SERWER + `static String retry(LocalServer server, String path, LongConsumer pause) throws IOException {
    for (int attempt = 1; ; attempt++) {
        URLConnection connection = server.open(path); // nowy obiekt na każdą próbę
        String line = connection.getHeaderField(0);
        if (line == null || !line.contains(" 503") || attempt == 4) return read(connection);
        long seconds = connection.getHeaderFieldLong("Retry-After", 1); // 1: gdy brak albo to nie liczba
        pause.accept(Math.clamp(seconds, 1, 30));
    }
}

` + main(`AtomicInteger requests = new AtomicInteger();
List<Long> pauses = new ArrayList<>();
try (LocalServer server = new LocalServer(exchange -> {
    boolean busy = requests.incrementAndGet() <= 2 || exchange.getRequestURI().getPath().equals("/zawsze");
    if (busy) exchange.getResponseHeaders().set("Retry-After", "2");
    reply(exchange, busy ? 503 : 200, busy ? "" : "gotowe");
})) {
    System.out.println(retry(server, "/", pauses::add)); // gotowe
    System.out.println("pauzy: " + pauses + " s, żądań " + requests.get()); // [2, 2] s, żądań 3
    try {
        retry(server, "/zawsze", pauses::add);
    } catch (IOException e) {
        System.out.println("poddaję się, żądań " + requests.get()); // 7
    }
}`) },
    30: { prompt: 'Złóż klasę Downloader: limity czasu, dozwolone typy, największy rozmiar i zapis przez plik .part. Sprawdź sukces, zły typ, za duży plik i 404.', hint: 'Rozmiar licz także w trakcie, bo nagłówek może go nie podać. Po błędzie nie zostawiaj śmieci.', solution: imp(...S_IMP, IST, FI, PA, 'io.OutputStream', 'io.FileNotFoundException', 'nio.file.StandardCopyOption', 'util.Set', 'util.stream.Stream') + SERWER + `record Downloader(Set<String> types, long maxBytes) {
    long save(URLConnection connection, Path target) throws IOException {
        connection.setConnectTimeout(3000);
        connection.setReadTimeout(5000);
        Path part = target.resolveSibling(target.getFileName() + ".part");
        try (InputStream in = connection.getInputStream()) {
            String type = connection.getContentType();
            if (type == null || !types.contains(type.split(";")[0].strip())) throw new IOException("zły typ: " + type);
            long expected = connection.getContentLengthLong();
            if (expected > maxBytes) throw new IOException("za duży plik");
            long size = copy(in, part);
            if (expected != -1 && size != expected) throw new IOException("urwane pobieranie");
            Files.move(part, target, StandardCopyOption.REPLACE_EXISTING);
            return size;
        } finally {
            Files.deleteIfExists(part);
        }
    }

    private long copy(InputStream in, Path part) throws IOException {
        long size = 0;
        byte[] buffer = new byte[8192];
        try (OutputStream out = Files.newOutputStream(part)) {
            int count;
            while ((count = in.read(buffer)) != -1) {
                size += count;
                if (size > maxBytes) throw new IOException("za duży plik, przerywam");
                out.write(buffer, 0, count);
            }
        }
        return size;
    }
}

` + main(`Path folder = Files.createTempDirectory("pobrane");
Downloader downloader = new Downloader(Set.of("image/png"), 10_000);
try (LocalServer server = new LocalServer(exchange -> {
    String path = exchange.getRequestURI().getPath();
    exchange.getResponseHeaders().set("Content-Type", path.equals("/strona") ? "text/html" : "image/png");
    int size = path.equals("/ok") ? 5000 : 50_000;
    try (exchange) {
        exchange.sendResponseHeaders(path.equals("/brak") ? 404 : 200, path.equals("/porcje") ? 0 : size);
        exchange.getResponseBody().write(new byte[size]);
    } catch (IOException e) {
        // klient przerwał pobieranie
    }
})) {
    for (String path : new String[]{"/ok", "/duzy", "/porcje", "/strona", "/brak"}) {
        try {
            System.out.println(path + ": zapisane bajty " + downloader.save(server.open(path), folder.resolve("a.png")));
        } catch (FileNotFoundException e) {
            System.out.println(path + ": nie ma takiego pliku");
        } catch (IOException e) {
            System.out.println(path + ": " + e.getMessage());
        }
    }
}
try (Stream<Path> files = Files.list(folder)) {
    System.out.println("w folderze: " + files.map(p -> p.getFileName().toString()).toList()); // [a.png]
}
Files.delete(folder.resolve("a.png"));
Files.delete(folder);`) },
  },
  quiz: {
    1: Q('D', 'Co robi url.openConnection()?', ['Pobiera stronę', 'Sprawdza, czy serwer działa', 'Otwiera okno przeglądarki', 'Tworzy obiekt, jeszcze bez łączenia'], 'Sieć rusza dopiero przy connect(), getInputStream() albo pytaniu o nagłówek.'),
    2: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek, bo brak internetu', 'null'], 'Dla http dostajesz podklasę HttpURLConnection. Połączenia jeszcze nie było, więc internet nie jest potrzebny.', O('System.out.println(connection instanceof HttpURLConnection);')),
    3: Q('C', 'Co zwraca getHeaderFields()?', ['Pierwszy nagłówek', 'Tekst strony', 'Mapę: nazwa i lista wartości', 'Tablicę bajtów z całą odpowiedzią serwera'], 'Lista jest potrzebna, bo np. Set-Cookie może wystąpić kilka razy.'),
    4: Q('A', 'Czemu testy pobierania warto robić na lokalnym serwerze?', ['Wynik nie zależy od internetu', 'Bo Java nie łączy się z obcymi', 'Bo lokalny serwer nie używa HTTP', 'Bo prawdziwe strony są zawsze zaszyfrowane'], 'Możesz też udawać spóźnienie, błąd albo urwaną odpowiedź.'),
    5: Q('D', 'Kiedy wywołać setRequestProperty()?', ['Po odczytaniu treści', 'Między nagłówkami i treścią', 'Kiedykolwiek, kolejność nie ma znaczenia', 'Przed połączeniem'], 'Po wysłaniu żądania nie da się już nic do niego dopisać.'),
    6: Q('A', 'Co się stanie przy setRequestProperty() po connect()?', ['IllegalStateException', 'Nagłówek poleci w drugim żądaniu', 'Nic, zostanie pominięty', 'Połączenie zacznie się od nowa z nowym nagłówkiem'], 'Komunikat to „Already connected”. Przenieś ustawienia wyżej.'),
    7: Q('A', 'Czego pilnuje setReadTimeout(5000)?', ['Przerwy w nadchodzeniu danych', 'Czasu całego pobierania', 'Czasu łączenia', 'Najdłuższej treści, jaką wolno odebrać'], 'Każda porcja danych liczy czas od nowa. Bardzo wolny serwer może więc trzymać Cię długo.'),
    8: Q('C', 'Jak odczytać kod wyniku, mając tylko URLConnection?', ['getStatus()', 'getContentLength()', 'Z getHeaderField(0)', 'Z getURL(), bo kod jest dopisany na końcu'], 'Pole 0 to linia „HTTP/1.1 200 OK”. Wygodniej rzutować na HttpURLConnection.'),
    9: Q('B', 'Dwa razy wywołujesz openConnection() na tym samym URL. Co dostaniesz?', ['Ten sam obiekt', 'Dwa niezależne obiekty', 'Wyjątek przy drugim', 'Kopię odpowiedzi pierwszego połączenia'], 'Każde żądanie potrzebuje własnego obiektu.'),
    10: Q('D', 'Po co getContentLengthLong(), skoro jest getContentLength()?', ['Działa szybciej', 'Podaje długość w znakach', 'Czyta treść dwa razy', 'Mieści pliki większe niż 2 GB'], 'Zwykła wersja zwraca int i dla ogromnego pliku odda −1.'),
    11: Q('C', 'Kto tworzy URLConnection?', ['new URLConnection(url)', 'Socket.connect()', 'url.openConnection()', 'Files.newInputStream(path, url)'], 'Klasa jest abstrakcyjna. Rodzaj obiektu dobiera Java na podstawie protokołu z adresu.'),
    12: Q('C', 'Co wypisze:', ['1', 'wyjątek', '0', '3'], 'openConnection() niczego nie wysłało, więc serwer nie dostał żądania.', 'import com.sun.net.httpserver.HttpServer;\n' + M('static int requests = 0;', 'HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);\nserver.createContext("/", exchange -> requests++);\nserver.start();\nURI.create("http://localhost:" + server.getAddress().getPort() + "/").toURL().openConnection();\nThread.sleep(100);\nSystem.out.println(requests);\nserver.stop(0);')),
    13: Q('A', 'Które wywołanie naprawdę wyśle żądanie?', ['getContentType()', 'setReadTimeout(1000)', 'setRequestProperty("A", "b")', 'getRequestProperty("A"), bo pyta o nagłówek'], 'Typ treści zna tylko serwer. Pozostałe metody ustawiają lub czytają to, co masz u siebie.'),
    14: Q('A', 'Pod jakim kluczem getHeaderFields() trzyma „HTTP/1.1 200 OK”?', ['null', '"Status"', '"0"', '"HTTP", bo tak zaczyna się cała linia'], 'Ta linia nie ma nazwy. Pamiętaj o tym, gdy przeglądasz klucze, np. sortując je.'),
    15: Q('D', 'Serwer przysłał dwa Set-Cookie. Co zwróci getHeaderField("Set-Cookie")?', ['Pierwsze', 'Oba po przecinku', 'null, bo nie wie które', 'Ostatnie'], 'Pierwsze zginie bez ostrzeżenia. Użyj getHeaderFields() i całej listy.'),
    16: Q('B', 'Co wypisze:', ['200', 'hej', '3', 'null'], 'Serwer wysłał trzy bajty z tym tekstem.', H('System.out.println(new String(connection.getInputStream().readAllBytes()));')),
    17: Q('B', 'Czym różni się addRequestProperty() od setRequestProperty()?', ['Niczym', 'Dopisuje kolejną wartość zamiast zastąpić', 'Działa po połączeniu', 'Dodaje nagłówek także do odpowiedzi serwera'], 'Dla większości nagłówków potrzebujesz set, bo wartość ma być jedna.'),
    18: Q('C', 'Jakie są domyślne limity czasu w URLConnection?', ['30 sekund', '1 minuta', 'Brak, czeka bez końca', '5 sekund na łączenie i 10 na odczyt danych'], 'Wartość 0 znaczy „bez limitu”. To najczęstszy powód zawieszonych programów.'),
    19: Q('A', 'Co wypisze:', ['0 0', '3000 5000', '-1 -1', 'null null'], 'Limitów nie ustawiono, więc oba wynoszą 0, czyli czekanie bez końca.', O('System.out.println(connection.getConnectTimeout() + " " + connection.getReadTimeout());')),
    20: Q('B', 'Co wypisze:', ['200', 'HTTP/1.1 200 OK', 'null', 'hej'], 'Pole o numerze 0 to pierwsza linia odpowiedzi.', H('System.out.println(connection.getHeaderField(0));')),
    21: Q('C', 'Kiedy sięgnąć po podklasę HttpURLConnection?', ['Gdy adres jest krótki', 'Gdy plik leży na dysku', 'Gdy potrzebujesz kodu wyniku lub metody POST', 'Gdy chcesz, by połączenie działało bez internetu'], 'Dla adresów http i https można po prostu rzutować wynik openConnection().'),
    22: Q('B', 'Do czego nadaje się HttpServer z JDK?', ['Do dużego sklepu', 'Do testów i małych narzędzi', 'Do wysyłania maili', 'Do zastąpienia przeglądarki internetowej'], 'Jest w pakiecie com.sun.net.httpserver. Do prawdziwej aplikacji weź Spring Boot.'),
    23: Q('B', 'Serwer nie działa. Co zwróci getHeaderField("X-Kurs")?', ['Wyjątek ConnectException', 'null', 'Pusty tekst', 'Tekst „Connection refused” jako wartość'], 'Metoda połyka wyjątek. null dostaniesz też przy braku nagłówka, więc nie rozróżnisz tych sytuacji.'),
    24: Q('B', 'Co wypisze:', ['wyjątek', 'null', '-1', 'Connection refused'], 'Na porcie 1 nikt nie słucha, ale getHeaderField() nie zgłasza błędów.', M('', 'URLConnection connection = URI.create("http://localhost:1/").toURL().openConnection();\nSystem.out.println(connection.getHeaderField(0));')),
    25: Q('D', 'Co wypisze:', ['0', 'wyjątek', 'null', '-1'], 'Brak połączenia i nieznana długość wyglądają tu tak samo.', M('', 'URLConnection connection = URI.create("http://localhost:1/").toURL().openConnection();\nSystem.out.println(connection.getContentLength());')),
    26: Q('C', 'Co wypisze:', ['pusto', 'null', 'odmowa', '-1'], 'getInputStream() zgłasza prawdziwy powód: nikt nie słucha na tym porcie.', M('', 'URLConnection connection = URI.create("http://localhost:1/").toURL().openConnection();\ntry {\n    connection.getInputStream();\n    System.out.println("pusto");\n} catch (ConnectException e) {\n    System.out.println("odmowa");\n}')),
    27: Q('A', 'W jakiej kolejności najlepiej pracować?', ['Ustawienia, strumień, nagłówki, treść', 'Nagłówki, ustawienia, strumień', 'Treść, limity czasu, nagłówki', 'Strumień, ustawienia, nagłówki i na końcu połączenie'], 'Błąd wyjdzie przy pobraniu strumienia, więc potem nagłówki są już wiarygodne.'),
    28: Q('A', 'Serwer odpowiada 404. Co zrobi getInputStream()?', ['Rzuci FileNotFoundException', 'Zwróci pusty strumień', 'Zwróci stronę błędu', 'Spróbuje jeszcze raz pod adresem strony głównej'], 'Treść strony błędu jest w getErrorStream() klasy HttpURLConnection.'),
    29: Q('C', 'FileNotFoundException przy pobieraniu z http. Czy brakuje pliku na Twoim dysku?', ['Tak, zawsze', 'Tak, chodzi o plik class', 'Nie, serwer odpowiedział 404 lub 410', 'Nie, to znaczy, że minął limit czasu'], 'Nazwa wyjątku myli. W komunikacie zobaczysz adres strony.'),
    30: Q('A', 'Co wypisze:', ['brak', 'pusto', 'null', '0'], 'Pliku nie ma, więc strumienia nie da się otworzyć.', M('', 'URLConnection connection = Path.of("nie-ma-takiego.txt").toUri().toURL().openConnection();\ntry {\n    connection.getInputStream();\n    System.out.println("pusto");\n} catch (FileNotFoundException e) {\n    System.out.println("brak");\n}')),
    31: Q('D', 'Co wypisze:', ['4', '0', '-1', '3'], 'Słowo „kot” to trzy bajty. Dla pliku długość pochodzi z dysku.', F('System.out.println(connection.getContentLength());')),
    32: Q('A', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'Adres pliku ma protokół file, więc obiekt nie zna HTTP. Rzutowanie skończyłoby się wyjątkiem.', F('System.out.println(connection instanceof HttpURLConnection);')),
    33: Q('B', 'Program pobiera adres podany przez użytkownika. Czemu groźne jest file:///C:/hasla.txt?', ['Bo plik się skasuje', 'Bo openConnection() przeczyta też pliki serwera', 'Bo adres jest za długi', 'Bo przeglądarka użytkownika się zatrzyma'], 'Sprawdź schemat i dopuść tylko http oraz https.'),
    34: Q('A', 'Content-Length wynosi −1. Co to znaczy?', ['Długości nie podano', 'Treść jest pusta', 'Plik jest uszkodzony', 'Serwer zabrania pobierania tego pliku'], 'Np. przy wysyłaniu w porcjach. Czytaj do końca strumienia, ale z własnym limitem.'),
    35: Q('D', 'new byte[connection.getContentLength()] bywa błędem. Kiedy?', ['Gdy plik ma 0 bajtów', 'Gdy treść jest tekstem', 'Gdy serwer jest lokalny', 'Gdy długość to −1'], 'Dostaniesz NegativeArraySizeException. Do tego obcy serwer mógłby zażądać tablicy 2 GB.'),
    36: Q('C', 'Pobierasz plik 3 GB. Czemu nie readAllBytes()?', ['Bo nie zna plików', 'Bo zmieni kodowanie', 'Bo wczyta wszystko do pamięci', 'Bo działa tylko z połączeniem szyfrowanym'], 'Kopiuj kawałkami wprost na dysk: Files.copy(in, plik).'),
    37: Q('B', 'Po co zapisywać najpierw do pliku „.part”?', ['Żeby plik był mniejszy', 'Żeby nikt nie wziął połowy pliku za cały', 'Żeby serwer wysyłał szybciej', 'Żeby system nadał mu właściwą ikonę'], 'Zmiana nazwy następuje dopiero po sprawdzeniu długości.'),
    38: Q('D', 'Co wypisze:', ['kot', '0', 'wyjątek', '3'], 'Files.copy() zwraca liczbę skopiowanych bajtów.', F('Path copy = Files.createTempFile("kopia", ".txt");\nSystem.out.println(Files.copy(connection.getInputStream(), copy, StandardCopyOption.REPLACE_EXISTING));')),
    39: Q('C', 'Czy metoda connect() wysyła już żądanie GET?', ['Tak, od razu', 'Tak, ale bez nagłówków', 'Nie, otwiera samo połączenie', 'Nie, w ogóle nic nie robi dla adresów http'], 'Żądanie poleci przy pierwszym pytaniu o odpowiedź. Na nagłówki jest już jednak za późno.'),
    40: Q('D', 'Dwa razy wywołujesz getInputStream() na tym samym obiekcie. Co dostaniesz?', ['Drugie żądanie', 'Wyjątek', 'Nowy strumień od początku', 'Ten sam strumień'], 'Jeśli już go przeczytano, będzie pusty. Nowe pobranie wymaga nowego openConnection().'),
    41: Q('C', 'Co wypisze:', ['hej hej', 'wyjątek', 'hej 0', 'hej 3'], 'Strumień jest ten sam i został już przeczytany.', H('System.out.print(new String(connection.getInputStream().readAllBytes()) + " ");\nSystem.out.println(connection.getInputStream().readAllBytes().length);')),
    42: Q('A', 'Co wypisze:', ['za późno', 'ustawione', 'null', 'hej'], 'Po connect() nagłówków żądania zmieniać nie wolno.', H('connection.connect();\ntry {\n    connection.setRequestProperty("A", "b");\n    System.out.println("ustawione");\n} catch (IllegalStateException e) {\n    System.out.println("za późno");\n}')),
    43: Q('B', 'Co wypisze:', ['a', 'b', 'a, b', 'null'], 'setRequestProperty() zastępuje poprzednią wartość.', O('connection.setRequestProperty("X-Test", "a");\nconnection.setRequestProperty("X-Test", "b");\nSystem.out.println(connection.getRequestProperty("X-Test"));')),
    44: Q('C', 'Co wypisze:', ['a', 'wyjątek', 'null', 'pusty tekst'], 'Nagłówka nie ustawiono. To pytanie o żądanie, więc nic nie poszło do sieci.', O('System.out.println(connection.getRequestProperty("X-Test"));')),
    45: Q('B', 'Jak przedstawia się Java, gdy nie ustawisz User-Agent?', ['Mozilla/5.0', 'Java/ i numer wersji', 'Wcale', 'Nazwą Twojego komputera i użytkownika'], 'Niektóre strony odrzucają takie żądania. Podaj uczciwie nazwę własnego programu.'),
    46: Q('D', 'Ustawiasz ręcznie nagłówek Host. Co zrobi URLConnection?', ['Połączy się z tym hostem', 'Rzuci wyjątek', 'Wyśle oba nagłówki', 'Pominie go bez ostrzeżenia'], 'Kilka nagłówków jest zastrzeżonych. Host zawsze pochodzi z adresu.'),
    47: Q('C', 'Strona przekierowała z /stary na /nowy. Skąd wziąć końcowy adres?', ['Z getContentType()', 'Z pierwszej linii treści', 'Z getURL() po odczycie', 'Z oryginalnego obiektu URL, bo sam się zmienia'], 'Przekierowania w obrębie tego samego protokołu Java wykonuje sama.'),
    48: Q('C', 'Strona przekierowuje z http na https. Co zrobi URLConnection?', ['Przejdzie sama', 'Rzuci SSLException', 'Zostanie przy odpowiedzi 301', 'Pobierze stronę przez http, pomijając szyfrowanie'], 'Dostaniesz zwykle pustą treść. HttpClient potrafi przejść dalej po ustawieniu followRedirects.'),
    49: Q('D', 'Dlaczego sprawdzać Content-Type przed użyciem JSON?', ['Bo JSON musi być wielkimi literami', 'Bo typ zawiera liczbę pól', 'Bo bez tego getInputStream() nie działa', 'Bo może przyjść strona logowania w HTML'], 'Lepszy jest komunikat „oczekiwałem JSON” niż dziwny błąd przy znaku <.'),
    50: Q('D', 'Content-Type to „application/json; charset=utf-8”. Które porównanie zawiedzie?', ['startsWith("application/json")', 'contains("json")', 'split(";")[0].equals("application/json")', 'equals("application/json")'], 'Po średniku mogą być dodatki. Porównuj część przed nim.'),
    51: Q('D', 'getContentType() zwróciło null. Co może to znaczyć?', ['Tylko błąd w Javie', 'Tylko pustą treść', 'Tylko plik tekstowy', 'Brak nagłówka albo brak połączenia'], 'Sprawdź null przed startsWith(). Błąd połączenia pokaże getInputStream().'),
    52: Q('D', 'Pobrany tekst ma krzaczki zamiast polskich liter. Co poprawić?', ['Limit czasu', 'Rozmiar bufora', 'Liczbę wątków', 'Kodowanie podane przy zamianie bajtów'], 'Weź je z charset w Content-Type. Bez niego przyjmij UTF-8, zamiast liczyć na ustawienie systemu.'),
    53: Q('A', 'Co wypisze:', ['image/png', 'null', 'png', 'application/zip'], 'Typ jest zgadywany z rozszerzenia. Plik nie musi nawet istnieć.', M('', 'System.out.println(URLConnection.guessContentTypeFromName("kot.png"));')),
    54: Q('A', 'Użytkownik wysłał plik „kot.png”. Czy guessContentTypeFromName() potwierdzi, że to obraz?', ['Nie, patrzy tylko na nazwę', 'Tak, sprawdza wnętrze pliku', 'Tak, pyta serwer producenta', 'Tylko gdy plik jest większy niż 1 MB'], 'Program z rozszerzeniem .png też dostanie image/png. Sprawdź pierwsze bajty albo spróbuj wczytać obraz.'),
    55: Q('B', 'Co wypisze:', ['image/png', 'null', 'text/plain', 'wyjątek'], 'Java nie zna tego rozszerzenia, więc typu nie zgadnie.', M('', 'System.out.println(URLConnection.guessContentTypeFromName("dane.xyz"));')),
    56: Q('D', 'Czemu trzeba doczytać odpowiedź do końca albo zamknąć strumień?', ['Bo serwer naliczy opłatę', 'Bo inaczej treść się odwróci', 'Bo następny adres będzie zły', 'Bo połączenie można wtedy użyć ponownie lub zwolnić'], 'Porzucone strumienie zajmują gniazda. Najprościej użyć try-with-resources.'),
    57: Q('B', 'Serwer widzi trzy żądania z tego samego portu klienta. Co to znaczy?', ['Trzech klientów naraz', 'Jedno połączenie użyto trzy razy', 'Ktoś podszywa się pod klienta', 'Serwer zapisał trzy razy to samo żądanie'], 'Java sama trzyma połączenie po doczytaniu odpowiedzi. Oszczędza to powitanie TCP i TLS.'),
    58: Q('B', 'Do czego służy setIfModifiedSince()?', ['Do zmiany daty pliku', 'Do pytania „przyślij, jeśli nowsze”', 'Do planowania pobrania', 'Do usuwania starych plików z serwera'], 'Gdy nic nowego, serwer odpowie 304 bez treści i użyjesz swojej kopii.'),
    59: Q('B', 'Co wypisze:', ['wyjątek', '0', '-1', 'null'], 'Serwer nie podał daty, a metoda zwraca wtedy 0.', H('System.out.println(connection.getLastModified());')),
    60: Q('D', 'getLastModified() zwróciło 0. Czy plik jest z 1970 roku?', ['Tak, to początek zegara', 'Tak, serwer jest bardzo stary', 'Tak, ale tylko w Linuksie', 'Zwykle nie, serwer nie podał daty'], 'Zero znaczy tu „nie wiadomo”. Obsłuż to przed pokazaniem daty.'),
    61: Q('B', 'Co wypisze:', ['hej', '7', '3', 'null'], 'Nagłówka nie ma, więc metoda zwraca podaną wartość domyślną.', H('System.out.println(connection.getHeaderFieldInt("X-Liczba", 7));')),
    62: Q('B', 'Czemu URL.openStream() lepiej unikać?', ['Nie działa z https', 'Nie da się ustawić limitów czasu', 'Zwraca tekst zamiast bajtów', 'Pobiera tylko pierwszy kilobajt strony'], 'To skrót openConnection().getInputStream(). Program może na nim czekać bez końca.'),
    63: Q('D', 'Wątek od godziny stoi w getInputStream(). Co pominięto?', ['Zamknięcie pliku', 'Nagłówek Accept', 'Drugi wątek', 'Limity czasu'], 'Bez nich milczący serwer zatrzyma program na zawsze. jstack pokaże wątek w odczycie z gniazda.'),
    64: Q('B', 'Serwer wysyła bajt co 2 s, a setReadTimeout to 5000. Co się stanie?', ['Wyjątek po 5 s', 'Pobieranie będzie trwać bardzo długo', 'Połączenie zamknie się po 2 s', 'Java pobierze resztę innym połączeniem'], 'Limit liczy ciszę między danymi. Mierz też czas całości i przerwij sam.'),
    65: Q('C', 'Co wypisze:', ['wartość -1', '0', 'błąd', 'nic'], 'Limit nie może być ujemny. Zero znaczy „bez limitu”.', O('try {\n    connection.setReadTimeout(-1);\n    System.out.println("wartość " + connection.getReadTimeout());\n} catch (IllegalArgumentException e) {\n    System.out.println("błąd");\n}')),
    66: Q('A', 'Nazwa serwera nie istnieje w DNS. Co rzuci getInputStream()?', ['UnknownHostException', 'FileNotFoundException', 'SocketTimeoutException', 'IllegalStateException, bo adres jest niepoprawny'], 'Sprawdź literówkę i internet. Czas pytania DNS nie jest objęty setConnectTimeout().'),
    67: Q('D', 'Który wyjątek mówi: „serwer przyjął połączenie, ale milczy”?', ['ConnectException', 'UnknownHostException', 'MalformedURLException', 'SocketTimeoutException'], 'ConnectException oznacza, że nikt nie słucha na porcie.'),
    68: Q('C', 'Wszystkie wyjątki sieci łapiesz jako IOException i piszesz „brak internetu”. Co jest źle?', ['IOException nie istnieje w sieci', 'Nic, to zawsze ten powód', 'Serwer mógł odpowiedzieć 500 albo 404', 'Wyjątków sieciowych nie wolno pokazywać'], 'Rozróżnij najczęstsze przypadki. Użytkownik i Ty zrobicie potem co innego.'),
    69: Q('A', 'Jak wysłać dane przez URLConnection?', ['setDoOutput(true) i getOutputStream()', 'setDoInput(false)', 'Dopisać je do getInputStream()', 'Wywołać connect() dwa razy, raz na każdą stronę'], 'Dla http metoda zmieni się wtedy sama z GET na POST.'),
    70: Q('C', 'Co wypisze:', ['wysłano', 'hej', 'nie wolno', '1'], 'Bez setDoOutput(true) nie można pisać do połączenia.', H('try {\n    connection.getOutputStream().write(1);\n    System.out.println("wysłano");\n} catch (ProtocolException e) {\n    System.out.println("nie wolno");\n}')),
    71: Q('D', 'Wpisałeś dane do getOutputStream(), a serwer ich nie dostał. Czego brakuje?', ['Drugiego obiektu URL', 'Wywołania disconnect()', 'Nagłówka Host', 'Odczytania odpowiedzi'], 'Żądanie z treścią poleci dopiero przy getInputStream() lub podobnej metodzie.'),
    72: Q('A', 'Co wypisze:', ['POST', 'GET', 'HEAD', 'PUT'], 'Zapis treści zmienił domyślną metodę, bo zwykły GET jej nie ma.', 'import com.sun.net.httpserver.HttpServer;\n' + M('', 'HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);\nserver.createContext("/", exchange -> {\n    System.out.println(exchange.getRequestMethod());\n    exchange.sendResponseHeaders(204, -1);\n    exchange.close();\n});\nserver.start();\nURLConnection connection = URI.create("http://localhost:" + server.getAddress().getPort() + "/").toURL().openConnection();\nconnection.setDoOutput(true);\nconnection.getOutputStream().write(1);\nconnection.getInputStream().close();\nserver.stop(0);')),
    73: Q('D', 'Czy URLConnection samo rozpakuje odpowiedź gzip?', ['Tak, zawsze', 'Tak, gdy plik kończy się na .gz', 'Tak, jeśli wywołasz connect()', 'Nie, trzeba użyć GZIPInputStream'], 'Domyślnie nie prosi o gzip. Problem pojawia się, gdy sam dodasz Accept-Encoding.'),
    74: Q('A', 'Czy URLConnection samo zapamiętuje ciasteczka?', ['Nie, trzeba ustawić CookieManager', 'Tak, w folderze przeglądarki', 'Tak, ale tylko do końca dnia', 'Tak, jeśli serwer wyśle najwyżej jedno'], 'CookieHandler.setDefault(new CookieManager()) włącza je dla całego programu.'),
    75: Q('B', 'Co zwraca SomeClass.class.getResource("cennik.txt")?', ['Treść pliku', 'URL zasobu albo null', 'Ścieżkę na dysku', 'Połączenie z serwerem, na którym jest klasa'], 'Zasób może leżeć w archiwum JAR, więc nie zamieniaj go na File.'),
    76: Q('C', 'new File(url.getFile()) działa w IDE, a nie w gotowym JAR. Czemu?', ['JAR nie zawiera plików tekstowych', 'JAR wymaga internetu', 'Zasób jest wewnątrz archiwum, a nie na dysku', 'Java w JAR ma wyłączone klasy wejścia i wyjścia'], 'Czytaj przez getResourceAsStream() albo url.openConnection().'),
    77: Q('B', 'Co wypisze:', ['file', 'jrt', 'http', 'null'], 'Klasy samej Javy leżą w specjalnym obrazie JDK. Dla nich też działa openConnection().', M('', 'System.out.println(String.class.getResource("String.class").getProtocol());')),
    78: Q('A', 'Co wybrać do HTTP w nowym kodzie?', ['HttpClient', 'URLConnection', 'Socket', 'Applet z własnym oknem do pobierania stron'], 'Ma wygodne limity, HTTP/2, pracę w tle i czytelne odpowiedzi. URLConnection zostaje dla starego kodu.'),
    79: Q('D', 'W starym projekcie jest działający kod z URLConnection. Od czego zacząć ulepszanie?', ['Od przepisania wszystkiego', 'Od zmiany nazw metod', 'Od usunięcia obsługi błędów', 'Od limitów czasu i zamykania strumieni'], 'To mała zmiana, która usuwa największe ryzyko. Przepisanie może poczekać.'),
    80: Q('D', 'Co wypisze:', ['http://sklep.pl', 'sklep.pl', '/', '/buty'], 'getURL() oddaje adres połączenia. Można z niego odczytać ścieżkę.', O('System.out.println(connection.getURL().getPath());')),
    81: Q('A', 'Serwer zapowiedział 1000 bajtów, a strumień skończył się po 600. Co zrobić z plikiem?', ['Odrzucić i pobrać jeszcze raz', 'Zachować, bo nie było wyjątku', 'Dopisać 400 zer', 'Zmienić nagłówek na 600 i uznać za dobry'], 'Nie każda metoda sama zgłosi taki brak, więc porównaj długości.'),
    82: Q('C', 'Pobierasz co minutę cennik, który zmienia się raz w tygodniu. Co dodać?', ['Więcej wątków', 'Większy bufor', 'Pytanie z If-Modified-Since lub ETag', 'Losową liczbę w adresie, by ominąć pamięć'], 'Większość odpowiedzi będzie wtedy krótkim 304.'),
    83: Q('B', 'Serwer odpowiedział 503 i Retry-After: 120. Co zrobić?', ['Pytać co sekundę', 'Spróbować za dwie minuty', 'Uznać adres za błędny', 'Wysłać 120 żądań naraz, żeby zdążyć'], 'Ogranicz też liczbę prób. Nagłówek może zawierać datę zamiast sekund.'),
    84: Q('B', 'Co wypisze:', ['5', '1', '0', 'wyjątek'], 'Wartość „jutro” nie jest liczbą, więc metoda oddaje domyślną.', H('System.out.println(connection.getHeaderFieldInt("Retry-After", 1));', 'exchange.getResponseHeaders().set("Retry-After", "jutro");')),
    85: Q('A', 'Adres https z nieważnym certyfikatem rzuca SSLHandshakeException. Co zrobić?', ['Naprawić certyfikat lub zaufać właściwemu', 'Wyłączyć sprawdzanie certyfikatów', 'Zmienić adres na http', 'Ponawiać, aż serwer przestanie sprawdzać klienta'], 'Kod „ufaj wszystkim” z internetu pozwala każdemu po drodze czytać i zmieniać dane.'),
    86: Q('C', 'Gdzie nie wpisywać hasła do API?', ['W zmiennej środowiska', 'W menedżerze sekretów', 'W adresie jako ?haslo=…', 'W nagłówku Authorization wysyłanym przez HTTPS'], 'Adresy lądują w logach serwera i historii przeglądarki, nawet przy HTTPS.'),
    87: Q('C', 'Trzy strony po 200 ms pobierasz jedna po drugiej. Jak przyspieszyć?', ['Większym buforem', 'Krótszym limitem czasu', 'Pobierając je w osobnych wątkach', 'Łącząc trzy adresy w jeden długi adres'], 'Każdy wątek potrzebuje własnego URLConnection. Łącznie potrwa to ok. 200 ms.'),
    88: Q('B', 'Czy jeden obiekt URLConnection może służyć wielu wątkom?', ['Tak, jest do tego zrobiony', 'Nie, to jedno żądanie jednego wątku', 'Tak, po ustawieniu limitu czasu', 'Tylko dla adresów zaczynających się od https'], 'HttpClient jest inny: jeden obiekt służy całemu programowi.'),
    89: Q('C', 'Jak zobaczyć, co URLConnection naprawdę wysyła?', ['Wypisać toString()', 'Zapytać getInputStream()', 'Odebrać żądanie własnym serwerem', 'Zmienić rozszerzenie pliku na .log'], 'Mały HttpServer wypisze metodę, ścieżkę i nagłówki.'),
    90: Q('D', 'Co wypisze:', ['3 hej', 'null 3', 'hej -1', '3 3'], 'Nagłówek zgadza się z liczbą odebranych bajtów.', H('int size = connection.getInputStream().readAllBytes().length;\nSystem.out.println(connection.getContentLength() + " " + size);')),
    91: Q('C', 'Co wypisze:', ['-1', '3', 'null', '0'], 'Serwer nie wysłał takiego nagłówka.', H('System.out.println(connection.getHeaderField("X-Nie-Ma"));')),
    92: Q('C', 'Co wypisze:', ['Java', 'null', 'java', 'X-Kurs'], 'Wielkość liter w nazwie nagłówka nie ma znaczenia, a wartość wraca bez zmian.', H('System.out.println(connection.getHeaderField("x-kurs"));', 'exchange.getResponseHeaders().set("X-Kurs", "java");')),
    93: Q('B', 'getHeaderFields().get("content-type") zwraca null, choć nagłówek jest. Czemu?', ['Mapa jest zawsze pusta', 'W mapie wielkość liter klucza się liczy', 'Typ treści jest tajny', 'Trzeba najpierw zamknąć strumień wejściowy'], 'Użyj getHeaderField("content-type"), które pomija wielkość liter.'),
    94: Q('C', 'Co wypisze:', ['b', '[b]', 'a', 'a, b'], 'Tu nie ma niespodzianki: wysłano jedną wartość „a”.', H('System.out.println(connection.getHeaderFields().get("X-test").get(0));', 'exchange.getResponseHeaders().set("X-test", "a");')),
    95: Q('A', 'Pobierasz plik od obcego i zapisujesz pod nazwą z jego nagłówka. Co grozi?', ['Nazwa „../../” wyjdzie poza folder', 'Plik będzie miał złą datę', 'Nazwa będzie po angielsku', 'Nagłówki nie mogą zawierać nazw plików'], 'Wymyśl własną nazwę albo dopuść tylko litery, cyfry, kropkę i kreskę.'),
    96: Q('B', 'Test pobierania używa prawdziwej strony. Co stanie się prędzej czy później?', ['Strona przyspieszy', 'Test zawiedzie bez zmian w Twoim kodzie', 'Test zawsze będzie zielony', 'Java zapamięta stronę i nie będzie się łączyć'], 'Strona się zmieni albo padnie internet. Użyj lokalnego serwera.'),
    97: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Drugi openConnection() dał osobny obiekt.', M('', 'URL url = URI.create("http://sklep.pl/").toURL();\nSystem.out.println(url.openConnection() != url.openConnection());')),
    98: Q('A', 'Program ma pokazać pasek postępu. Kiedy nie da się policzyć procentów?', ['Gdy Content-Length to −1', 'Gdy plik jest większy niż 1 MB', 'Gdy strumień ma bufor', 'Gdy połączenie jest szyfrowane przez HTTPS'], 'Pokaż wtedy samą liczbę pobranych bajtów.'),
    99: Q('D', 'Rekrutacja: „kiedy URLConnection łączy się z serwerem?”', ['W openConnection()', 'Przy tworzeniu URL', 'Dopiero przy zamknięciu strumienia', 'Przy connect() lub pierwszym pytaniu o odpowiedź'], 'Dodaj, że wcześniej trzeba ustawić limity i nagłówki.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['openConnection() od razu pobiera stronę', 'Domyślne limity czasu są bezpieczne', 'getHeaderField() najlepiej zgłasza błędy', 'Ustaw limity, pobierz strumień, sprawdź typ, zamknij'], 'Ta kolejność omija najczęstsze pułapki tej klasy.'),
  },
  grafiki: [
    { plik: 'q-siec', pytania: [1, 5, 13, 39], svg: ['warstwy', { title: 'Co wysyła żądanie, a co nie?',
      alt: 'openConnection i ustawienia niczego nie wysyłają, connect otwiera samo TCP, a getContentType i getInputStream wysyłają żądanie.',
      rows: [{ name: 'openConnection()', desc: 'tworzy obiekt w programie', tag: 'nic', tone: 'net' }, { name: 'set…()', desc: 'zapamiętuje ustawienia', tag: 'nic', tone: 'net' }, { name: 'connect()', desc: 'otwiera połączenie TCP, od teraz nie wolno zmieniać', tag: 'samo TCP', tone: 'host' }, { name: 'getContentType()', desc: 'wysyła żądanie i czyta nagłówki', tag: 'żądanie', tone: 'ok' }, { name: 'getInputStream()', desc: 'wysyła żądanie, jeśli jeszcze nie poszło', tag: 'żądanie', tone: 'ok' }], note: 'Żądanie idzie raz. Kolejne pytania korzystają z tej samej odpowiedzi.' }] },
    { plik: 'q-wyjatki', pytania: [28, 29, 66, 67], svg: ['warstwy', { title: 'Wyjątek z getInputStream() mówi, co się stało',
      alt: 'UnknownHostException: brak nazwy w DNS. ConnectException: nikt nie słucha. SocketTimeoutException: cisza. FileNotFoundException: kod 404. IOException z kodem: błąd serwera.',
      rows: [{ name: 'UnknownHost…', desc: 'nie ma takiej nazwy albo internetu', tag: 'DNS', tone: 'net' }, { name: 'Connect…', desc: 'komputer jest, ale nikt nie słucha', tag: 'odmowa', tone: 'vio' }, { name: 'SocketTimeout…', desc: 'za długo cicho', tag: 'limit czasu', tone: 'host' }, { name: 'FileNotFound…', desc: 'serwer odpowiedział: nie ma tego', tag: '404', tone: 'no' }, { name: 'IOException', desc: 'serwer odpowiedział błędem, np. 500', tag: '4xx, 5xx', tone: 'no' }], note: 'Pełne nazwy kończą się słowem Exception.' }] },
    { plik: 'q-czas', pytania: [7, 18, 64], svg: ['warstwy', { title: 'setReadTimeout(5000)',
      alt: 'Cisza 6 sekund przerywa odczyt. Bajt co 2 sekundy nigdy nie przekroczy limitu. Domyślne zero czeka bez końca.',
      rows: [{ name: 'cisza przez 6 s', desc: 'po 5 s SocketTimeoutException', tag: 'przerwie', tone: 'ok' }, { name: 'bajt co 2 s', desc: 'zegar po każdym bajcie rusza od zera', tag: 'nie przerwie', tone: 'no' }, { name: 'bez ustawienia', desc: 'wartość 0, czekanie bez końca', tag: 'nie przerwie', tone: 'no' }], note: 'Czas całego pobierania zmierz sam w pętli odczytu.' }] },
    { plik: 'q-part', pytania: [37, 81], svg: ['przeplyw', { title: 'Bezpieczne pobranie pliku',
      alt: 'Zapis do foto.png.part, porównanie długości, zmiana nazwy na foto.png, a przy błędzie usunięcie części.',
      steps: [{ code: 'foto.png.part', lines: ['zapisuj', 'kawałkami'], tone: 'net' }, { code: 'długość', lines: ['zgadza się', 'z nagłówkiem?'], tone: 'vio' }, { code: 'tak', lines: ['zmień nazwę', 'na foto.png'], tone: 'ok' }, { code: 'nie', lines: ['usuń .part,', 'zgłoś błąd'], tone: 'no' }],
      note: 'Dwa ostatnie kroki to dwie możliwości. Plik foto.png jest zawsze cały.' }] },
    { plik: 'q-cookie', pytania: [3, 15], svg: ['warstwy', { title: 'Serwer wysłał dwa Set-Cookie',
      alt: 'getHeaderField zwraca tylko ostatnią wartość jezyk=pl, a getHeaderFields listę obu.',
      rows: [{ name: 'getHeaderField', desc: 'jezyk=pl', tag: 'jedna z dwóch', tone: 'no' }, { name: 'getHeaderFields', desc: '[sesja=7, jezyk=pl], kolejność może być różna', tag: 'wszystkie', tone: 'ok' }], note: 'Tracąc sesja=7, program „wylogowuje się” po każdym żądaniu.' }] },
  ],
};
