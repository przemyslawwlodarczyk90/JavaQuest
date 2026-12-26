// 06/11 HTTP: sam protokol
const imp = (...n) => n.length ? [...new Set(n)].map(x => x.startsWith('com.') ? x : 'java.' + x).sort().map(x => `import ${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.net.*;\nimport java.net.http.*;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
const LI = 'util.List', MAP = 'util.Map', TM = 'util.TreeMap', LHM = 'util.LinkedHashMap', CHM = 'util.concurrent.ConcurrentHashMap', AI = 'util.concurrent.atomic.AtomicInteger', SC = 'nio.charset.StandardCharsets', IOE = 'io.IOException', HC = 'net.HttpCookie';
const S_IMP = ['net.InetAddress', 'net.InetSocketAddress', 'net.URI', IOE, SC, 'util.concurrent.Executors', 'net.http.HttpClient', 'net.http.HttpRequest', 'net.http.HttpResponse', 'com.sun.net.httpserver.HttpExchange', 'com.sun.net.httpserver.HttpHandler', 'com.sun.net.httpserver.HttpServer'];
const SERWER = `static final HttpClient CLIENT = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();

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
        return HttpRequest.newBuilder(URI.create("http://localhost:" + server.getAddress().getPort() + path));
    }

    @Override
    public void close() {
        server.stop(0);
    }
}

static void reply(HttpExchange exchange, int status, String text) throws IOException {
    byte[] body = text.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length); // -1: bez treści
    if (body.length > 0) exchange.getResponseBody().write(body);
    exchange.close();
}

static HttpResponse<String> send(HttpRequest.Builder request) throws Exception {
    return CLIENT.send(request.build(), HttpResponse.BodyHandlers.ofString());
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Biblioteki się zmieniają, a HTTP zostaje. Gdy znasz sam protokół, rozumiesz zakładkę „Sieć” w przeglądarce, log serwera i odpowiedź obcego API. Zobaczysz, jak wygląda wiadomość, co obiecują metody i kody oraz jak serwer poznaje Cię przy następnym kliknięciu.' },
    { naglowek: 'Czym jest HTTP', nowyNaglowek: 'Pytanie i odpowiedź', tekst: 'Klient wysyła żądanie, serwer odsyła odpowiedź. Serwer sam się nie odzywa. HTTP jest **bezstanowe**: żądanie musi zawierać wszystko, czego serwer potrzebuje, bo protokół nie łączy go z poprzednim.' },
    { naglowek: 'HTTP jako rozmowa z kimś bez pamięci krótkotrwałej', nowyNaglowek: 'Jak szatnia', tekst: 'Szatniarz nie pamięta twarzy. Oddajesz kurtkę, dostajesz numerek i pokazujesz go przy odbiorze. Numerek to ciasteczko, a wieszak z kurtką to sesja na serwerze. Kto ma Twój numerek, ten dostanie Twoją kurtkę.' },
    { naglowek: 'Struktura żądania (request) i odpowiedzi (response)', nowyNaglowek: 'Z czego składa się wiadomość?', tekst: 'Żądanie i odpowiedź mają ten sam układ. Różni się tylko pierwsza linia:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Cztery części żądania i odpowiedzi',
      alt: 'Pierwsza linia, nagłówki, pusta linia i treść. W żądaniu pierwsza linia to metoda, ścieżka i wersja, w odpowiedzi wersja i kod.',
      rows: [{ name: 'pierwsza linia', desc: 'POST /buty HTTP/1.1     albo     HTTP/1.1 201 Created', tag: 'co', tone: 'host' }, { name: 'nagłówki', desc: 'Host: sklep.pl,  Content-Type: application/json', tag: 'szczegóły', tone: 'net' }, { name: 'pusta linia', desc: 'tu kończą się nagłówki', tag: 'granica', tone: 'vio' }, { name: 'treść', desc: '{"nazwa":"kalosze"}, może jej nie być', tag: 'dane', tone: 'ok' }], note: 'W HTTP/1.1 to zwykły tekst. Linie kończą się znakami \\r\\n.' }] } },
    { naglowek: 'Najważniejsze metody HTTP', nowyNaglowek: 'Co obiecują metody?', tekst: 'Metoda mówi klientowi, co wolno zrobić, gdy odpowiedź zginie:', kod: `metoda    co robi                      bezpieczna   można powtórzyć
GET       pobiera                      tak          tak
HEAD      pobiera same nagłówki        tak          tak
OPTIONS   pyta, co wolno               tak          tak
PUT       zastępuje całość             nie          tak
DELETE    usuwa                        nie          tak
POST      dodaje, uruchamia coś        nie          nie
PATCH     zmienia fragment             nie          bez gwarancji

bezpieczna      = nie zmienia danych
można powtórzyć = drugi raz niczego więcej nie zmieni (idempotentna)` },
    { naglowek: 'Kody statusu — rodziny 1xx-5xx', nowyNaglowek: 'Kody, które warto znać', tekst: 'Pierwsza cyfra mówi, czyj jest następny ruch:', kod: `200 OK              201 Created          204 No Content
206 Partial Content (kawałek pliku)
301, 308 na stałe   302, 307 na chwilę   304 Not Modified (masz aktualne)

400 źle zapisane    401 zaloguj się      403 nie wolno
404 nie ma          405 zła metoda       409 konflikt
415 zły typ treści  422 złe wartości     429 za często

500 błąd w kodzie   502 serwer za pośrednikiem odpowiedział źle
503 niedostępny     504 serwer za pośrednikiem nie zdążył` },
    { naglowek: 'Jak działają cookies i sesje krok po kroku', nowyNaglowek: 'Jak serwer Cię poznaje?', tekst: 'W ciasteczku jest sam losowy numer. Dane zostają na serwerze:', grafika: { plik: 'narzedzie', svg: ['przeplyw', { title: 'Logowanie i następne kliknięcie',
      alt: 'POST z hasłem, serwer zapisuje sesję i wysyła Set-Cookie, przeglądarka dołącza Cookie do kolejnych żądań, serwer odnajduje sesję.',
      steps: [{ code: 'POST /login', lines: ['login', 'i hasło'], tone: 'net' }, { code: 'Set-Cookie', lines: ['sesja=x7f…', 'x7f → Ala'], tone: 'host' }, { code: 'GET /konto', lines: ['Cookie:', 'sesja=x7f…'], tone: 'net' }, { code: '200 OK', lines: ['x7f to Ala,', 'oto jej konto'], tone: 'ok' }], note: 'Przeglądarka dołącza ciasteczko sama, do każdego pasującego żądania.' }] } },
    { naglowek: 'Najważniejsze nagłówki (headers)', nowyNaglowek: 'Najważniejsze nagłówki', tekst: '- `Host`: o którą stronę pytasz. Jeden adres IP obsługuje wiele domen.\n- `Content-Type`: czym jest ta treść. `Accept`: co chcę dostać.\n- `Content-Length`: długość w **bajtach**.\n- `Authorization`: kim jestem.\n- `Cache-Control`: jak długo można trzymać kopię.\n- `ETag`: znacznik wersji.\n- `Location`: dokąd iść dalej.\n- Nazwy nagłówków można pisać małymi lub wielkimi literami.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Narzędzia przeglądarki (F12, zakładka „Sieć”).\n- `curl -v`, który pokazuje wysłane i odebrane nagłówki.\n- Projektowanie API w Springu.\n- Czytanie logów: wzrost 5xx to alarm.\n- Rozmowa rekrutacyjna: GET a POST, 401 a 403, sesja a token.' },
    { naglowek: 'Pułapka: mylenie idempotencji z brakiem efektów ubocznych', nowyNaglowek: 'Pułapki', tekst: '- „Można powtórzyć” nie znaczy „nic nie robi”. DELETE usuwa, tylko drugi raz nie ma już czego.\n- GET, który kasuje dane, uruchomi robot wyszukiwarki albo podgląd linku.\n- `no-cache` pozwala zapisać kopię, ale każe zawsze zapytać. Zapisu zabrania `no-store`.\n- 401 znaczy „nie wiem, kim jesteś”, mimo nazwy Unauthorized.\n- Hasło w adresie trafi do logów. Umieść je w treści i użyj HTTPS.\n- Ciasteczko bez `HttpOnly` odczyta wstrzyknięty skrypt.' },
    { naglowek: 'Błędne użycie POST tam, gdzie potrzeba PUT', nowyNaglowek: 'Źle: wszystko przez POST i 200', tekst: 'Klient, pamięć podręczna i monitoring nie wiedzą, co się stało:', kod: `POST /usunProdukt?id=7
HTTP/1.1 200 OK
{"sukces": false, "blad": "nie ma produktu"}

GET /wyloguj                      zmienia stan przez GET
GET /login?haslo=kot              hasło w logach
Set-Cookie: uzytkownik=ala        każdy wpisze sobie „admin”` },
    { naglowek: 'Naprawa: PUT dla operacji idempotentnej', nowyNaglowek: 'Dobrze: metoda i kod mówią wszystko', tekst: 'Adres nazywa rzecz, metoda czynność, a kod wynik:', kod: `DELETE /produkty/7
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
{"title": "Nie ma produktu 7", "status": 404}

POST /wyloguj
POST /login                       hasło w treści, przez HTTPS
Set-Cookie: sesja=x7f…; HttpOnly; Secure; SameSite=Lax; Path=/` },
    { naglowek: 'Kiedy która metoda i kod statusu', nowyNaglowek: 'Co wybrać?', tekst: '- Odczyt: GET, 200 albo 404.\n- Nowa rzecz: POST, 201 i `Location`.\n- Zastąpienie całości: PUT, 200 lub 204.\n- Zmiana kilku pól: PATCH.\n- Usunięcie: DELETE, 204.\n- Winne dane klienta: 4xx. Winny serwer: 5xx.\n- Długie zadanie w tle: 202 i adres, pod którym widać postęp.' },
    { naglowek: 'Podsumowanie', tekst: 'Wiadomość HTTP to pierwsza linia, nagłówki, pusta linia i treść. Metoda obiecuje, czy coś zmieni i czy można ją powtórzyć. Kod mówi, czyj jest następny ruch. HTTP nic nie pamięta, więc sesję niesie ciasteczko z losowym numerem. Pilnuj go jak klucza.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Rozbierz „GET /buty?kolor=czarny HTTP/1.1” na metodę, ścieżkę, parametry i wersję. Linie o złej budowie odrzuć.', hint: 'split(" ") ma dać dokładnie trzy części. Ścieżkę podziel na pierwszym „?”.', solution: `record RequestLine(String method, String path, String query, String version) {
    static RequestLine parse(String line) {
        String[] parts = line.split(" ", -1);
        if (parts.length != 3 || parts[0].isEmpty() || !parts[1].startsWith("/") || !parts[2].startsWith("HTTP/")) {
            throw new IllegalArgumentException("zła linia: " + line);
        }
        String[] target = parts[1].split("\\\\?", 2);
        return new RequestLine(parts[0], target[0], target.length == 2 ? target[1] : "", parts[2]);
    }
}

` + main(`for (String line : new String[]{"GET /buty?kolor=czarny HTTP/1.1", "DELETE /buty/7 HTTP/1.1", "GET  / HTTP/1.1", "GET /a b HTTP/1.1"}) {
    try {
        System.out.println(RequestLine.parse(line));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // dwie spacje albo spacja w adresie
    }
}`, '') },
    2: { prompt: 'Rozbierz pierwszą linię odpowiedzi na wersję, kod i opis. Obsłuż opis z kilku słów oraz jego brak.', hint: 'split(" ", 3) zostawia opis w całości.', solution: `record StatusLine(String version, int code, String reason) {
    static StatusLine parse(String line) {
        String[] parts = line.split(" ", 3);
        if (parts.length < 2 || !parts[1].matches("[1-5]\\\\d\\\\d")) throw new IllegalArgumentException("zła linia: " + line);
        return new StatusLine(parts[0], Integer.parseInt(parts[1]), parts.length == 3 ? parts[2] : "");
    }
}

` + main(`System.out.println(StatusLine.parse("HTTP/1.1 404 Not Found")); // reason=Not Found
System.out.println(StatusLine.parse("HTTP/1.1 200")); // reason= (pusty)
try {
    StatusLine.parse("HTTP/1.1 OK");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
// Program ma patrzeć na kod. HTTP/2 w ogóle nie przesyła opisu.`, '') },
    3: { prompt: 'Napisz whoseTurn(kod), które mówi, co ma zrobić klient. Uwzględnij nieznany kod 499 i liczbę spoza zakresu.', hint: 'Nieznany kod traktuj jak x00 z tej samej rodziny: kod / 100.', solution: `static String whoseTurn(int code) {
    return switch (code / 100) {
        case 1 -> "czekaj, to jeszcze nie koniec";
        case 2 -> "udało się";
        case 3 -> "idź dalej albo użyj swojej kopii";
        case 4 -> "popraw żądanie";
        case 5 -> "poczekaj, zawinił serwer";
        default -> "to nie jest kod HTTP";
    };
}

` + main(`for (int code : new int[]{100, 204, 304, 404, 499, 503, 700}) {
    System.out.println(code + ": " + whoseTurn(code)); // 499 zachowuje się jak 400
}`, '') },
    4: { prompt: 'Zamień linie nagłówków na mapę. Wielkość liter w nazwie ma nie mieć znaczenia, wartość może mieć dwukropek, a powtórzone nagłówki połącz przecinkiem.', hint: 'TreeMap z CASE_INSENSITIVE_ORDER, split(":", 2) i merge().', solution: imp(MAP, TM) + `static Map<String, String> parse(String block) {
    Map<String, String> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
    for (String line : block.split("\\r\\n")) {
        String[] parts = line.split(":", 2);
        if (parts.length != 2 || parts[0].isEmpty() || parts[0].endsWith(" ")) {
            throw new IllegalArgumentException("zły nagłówek: " + line);
        }
        headers.merge(parts[0], parts[1].strip(), (a, b) -> a + ", " + b);
    }
    return headers;
}

` + main(`Map<String, String> headers = parse("Host: sklep.pl:8080\\r\\nAccept: text/html\\r\\naccept: image/png");
System.out.println(headers.get("HOST")); // sklep.pl:8080
System.out.println(headers.get("Accept")); // text/html, image/png
try {
    parse("bez dwukropka");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
// Wyjątek: Set-Cookie. Ciasteczek nie łączy się przecinkiem, bo występuje on w dacie Expires.`, '') },
    5: { prompt: 'Zapisz własności siedmiu metod. Napisz canRetry(metoda), które po zerwanym połączeniu mówi, czy wolno wysłać ponownie.', hint: 'Bezpieczne są też idempotentne. POST i PATCH nie dają gwarancji.', solution: imp('util.Set', LI) + `static final Set<String> SAFE = Set.of("GET", "HEAD", "OPTIONS");
static final Set<String> IDEMPOTENT = Set.of("PUT", "DELETE");

static boolean canRetry(String method) {
    return SAFE.contains(method) || IDEMPOTENT.contains(method); // nieznana metoda: lepiej nie
}

` + main(`for (String method : List.of("GET", "HEAD", "OPTIONS", "PUT", "DELETE", "POST", "PATCH")) {
    System.out.println(method + ": zmienia dane " + !SAFE.contains(method) + ", ponowić " + canRetry(method));
}
// PUT i DELETE zmieniają dane, a mimo to można je powtórzyć.`, '') },
    6: { prompt: 'Klient chce zmienić zamówienie. Napisz funkcję wybierającą kod: brak logowania, cudze zamówienie, brak zamówienia, już wysłane, złe dane, sukces.', hint: 'Kolejność sprawdzania ma znaczenie. Cudze zamówienie może udawać brak: 404.', solution: `record Order(String owner, boolean shipped) { }

static int decide(String user, Order order, int quantity) {
    if (user == null) return 401; // nie wiem, kim jesteś
    if (order == null) return 404;
    if (!order.owner().equals(user)) return 404; // nie zdradzam, że takie zamówienie istnieje
    if (quantity < 1) return 422;
    if (order.shipped()) return 409; // dane dobre, ale stan na to nie pozwala
    return 200;
}

` + main(`Order fresh = new Order("ala", false), sent = new Order("ala", true);
System.out.println("bez logowania: " + decide(null, fresh, 2)); // 401
System.out.println("nie ma: " + decide("ala", null, 2)); // 404
System.out.println("cudze: " + decide("olek", fresh, 2)); // 404
System.out.println("zero sztuk: " + decide("ala", fresh, 0)); // 422
System.out.println("już wysłane: " + decide("ala", sent, 2)); // 409
System.out.println("dobrze: " + decide("ala", fresh, 2)); // 200
// Kod 403 pasuje, gdy użytkownik i tak wie, że rzecz istnieje, np. panel administratora.`, '') },
    7: { prompt: 'Złóż pełny tekst żądania POST z JSON „żółw”. Podaj Host i długość w bajtach. Nie przepuść wartości nagłówka ze znakiem nowej linii.', hint: 'Linie kończ \\r\\n. Nowa linia w wartości pozwoliłaby dopisać obcy nagłówek.', solution: imp(MAP, LHM, SC) + `static String request(String method, String path, Map<String, String> headers, String body) {
    StringBuilder text = new StringBuilder(method + " " + path + " HTTP/1.1\\r\\n");
    headers.forEach((name, value) -> {
        if (value.contains("\\r") || value.contains("\\n")) throw new IllegalArgumentException("nowa linia w " + name);
        text.append(name).append(": ").append(value).append("\\r\\n");
    });
    text.append("Content-Length: ").append(body.getBytes(StandardCharsets.UTF_8).length).append("\\r\\n");
    return text.append("\\r\\n").append(body).toString();
}

` + main(`Map<String, String> headers = new LinkedHashMap<>();
headers.put("Host", "zoo.pl");
headers.put("Content-Type", "application/json");
System.out.println(request("POST", "/zwierzeta", headers, "{\\"imie\\":\\"żółw\\"}")); // Content-Length: 18, a znaków jest 15
headers.put("X-Miasto", "Lublin\\r\\nSet-Cookie: sesja=zlodziej");
try {
    request("GET", "/", headers, "");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // nowa linia w X-Miasto
}`, '') },
    8: { prompt: 'Podziel surową odpowiedź na nagłówki i treść. Treść sama zawiera pustą linię. Sprawdź, czy Content-Length się zgadza.', hint: 'Liczy się tylko pierwsze \\r\\n\\r\\n: użyj indexOf().', solution: imp(SC) + main(`String raw = "HTTP/1.1 200 OK\\r\\nContent-Type: text/plain\\r\\nContent-Length: 14\\r\\n\\r\\nŻaba\\r\\n\\r\\nkot\\r\\n";
int border = raw.indexOf("\\r\\n\\r\\n");
String head = raw.substring(0, border), body = raw.substring(border + 4);
String[] lines = head.split("\\r\\n");
System.out.println("pierwsza linia: " + lines[0]); // HTTP/1.1 200 OK
System.out.println("nagłówków: " + (lines.length - 1)); // 2
int expected = -1;
for (String line : lines) {
    if (line.toLowerCase().startsWith("content-length:")) expected = Integer.parseInt(line.substring(15).strip());
}
int actual = body.getBytes(StandardCharsets.UTF_8).length;
System.out.println("zapowiedziane " + expected + ", jest " + actual); // 14 i 14
System.out.println(body.replace("\\r\\n", "|")); // Żaba||kot|`, '') },
    9: { prompt: 'Rozbierz „sesja=x7f; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Lax”. Wypisz ostrzeżenia, gdy brakuje któregoś zabezpieczenia.', hint: 'HttpCookie.parse() zna większość pól, ale pomija SameSite.', solution: imp(HC, LI, 'util.ArrayList') + `static List<String> warnings(String header) {
    HttpCookie cookie = HttpCookie.parse(header).get(0);
    List<String> result = new ArrayList<>();
    if (!cookie.isHttpOnly()) result.add("skrypt na stronie może je odczytać");
    if (!cookie.getSecure()) result.add("poleci też przez zwykłe http");
    if (!header.toLowerCase().contains("samesite=")) result.add("brak SameSite");
    return result;
}

` + main(`String good = "sesja=x7f; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Lax";
HttpCookie cookie = HttpCookie.parse(good).get(0);
System.out.println(cookie.getName() + " = " + cookie.getValue() + ", ważne " + cookie.getMaxAge() / 60 + " min"); // 60 min
System.out.println(warnings(good)); // []
System.out.println(warnings("sesja=x7f; Path=/")); // trzy ostrzeżenia
System.out.println(HttpCookie.parse("a=b").get(0).getMaxAge()); // -1: do zamknięcia przeglądarki`, '') },
    10: { prompt: 'Z logu „metoda ścieżka kod” policz rodziny kodów, procent błędów 5xx i najczęstszy brakujący adres.', hint: 'merge() w TreeMap. Procent licz od wszystkich żądań.', solution: imp(MAP, TM, LI) + main(`List<String> log = List.of("GET / 200", "GET /logo.png 404", "GET /buty 200", "POST /koszyk 500",
        "GET /logo.png 404", "GET /stary 301", "GET /mapa 404", "GET /buty 304", "PUT /opis 204", "GET /raport 503");
Map<String, Integer> families = new TreeMap<>(), missing = new TreeMap<>();
int serverErrors = 0;
for (String line : log) {
    String[] parts = line.split(" ");
    int code = Integer.parseInt(parts[2]);
    families.merge(code / 100 + "xx", 1, Integer::sum);
    if (code == 404) missing.merge(parts[1], 1, Integer::sum);
    if (code >= 500) serverErrors++;
}
System.out.println(families); // {2xx=3, 3xx=2, 4xx=3, 5xx=2}
System.out.println("błędy serwera: " + serverErrors * 100 / log.size() + "%"); // 20%
System.out.println("popraw link: " + missing.entrySet().stream()
        .max(Map.Entry.comparingByValue()).orElseThrow().getKey()); // /logo.png`, '') },
    11: { prompt: 'Wyślij GET przez HttpClient do lokalnego serwera. Wypisz kod, typ treści, treść i wynik pytania o nagłówek, którego nie ma.', hint: 'headers().firstValue() zwraca Optional.', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    exchange.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
    reply(exchange, 200, "żółte kalosze");
})) {
    HttpResponse<String> response = send(server.request("/buty"));
    System.out.println(response.statusCode()); // 200
    System.out.println(response.headers().firstValue("content-type").orElse("brak")); // text/plain; charset=utf-8
    System.out.println(response.body()); // żółte kalosze
    System.out.println(response.headers().firstValue("X-Kurs").orElse("brak")); // brak
}`) },
    12: { prompt: 'Serwer zwraca kod z adresu. Sprawdź 200, 204, 304, 404 i 500: wypisz kod i długość treści. Czy HttpClient rzuca wyjątek dla błędów?', hint: 'Kody 204 i 304 nigdy nie mają treści.', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    int code = Integer.parseInt(exchange.getRequestURI().getPath().substring(1));
    reply(exchange, code, code == 204 || code == 304 ? "" : "opis");
})) {
    for (int code : new int[]{200, 204, 304, 404, 500}) {
        HttpResponse<String> response = send(server.request("/" + code));
        System.out.println(response.statusCode() + ": znaków " + response.body().length()); // 4, 0, 0, 4, 4
    }
}
// Wyjątku nie ma: 500 to też poprawna odpowiedź HTTP. Kod musisz sprawdzić sam.`) },
    13: { prompt: 'Zapytaj o ten sam adres metodami GET i HEAD. Porównaj kod, Content-Length i liczbę znaków treści.', hint: 'HEAD ma te same nagłówki, ale bez treści: HttpRequest.Builder.HEAD().', solution: imp(...S_IMP) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    String text = "długi opis butów";
    if (exchange.getRequestMethod().equals("HEAD")) {
        exchange.getResponseHeaders().set("Content-Length", "" + text.getBytes(StandardCharsets.UTF_8).length);
        reply(exchange, 200, "");
    } else {
        reply(exchange, 200, text);
    }
})) {
    for (HttpRequest.Builder request : new HttpRequest.Builder[]{server.request("/").GET(), server.request("/").HEAD()}) {
        HttpResponse<String> response = send(request);
        System.out.println(response.request().method() + ": " + response.statusCode() + ", zapowiedziane "
                + response.headers().firstValue("Content-Length").orElse("?") + ", znaków " + response.body().length());
    }
}
// GET: 200, zapowiedziane 18, znaków 16; HEAD: 200, zapowiedziane 18, znaków 0`) },
    14: { prompt: 'Odczytaj ciasteczko z odpowiedzi na logowanie i dołącz je ręcznie do żądania /konto. Pokaż też żądanie bez ciasteczka i ze zmyślonym.', hint: 'Do Cookie idzie sama para nazwa=wartość, bez Path i HttpOnly.', solution: imp(...S_IMP, HC) + SERWER + main(`try (LocalServer server = new LocalServer(exchange -> {
    if (exchange.getRequestURI().getPath().equals("/login")) {
        exchange.getResponseHeaders().add("Set-Cookie", "sesja=x7f; Path=/; HttpOnly");
        reply(exchange, 204, "");
    } else {
        boolean known = "sesja=x7f".equals(exchange.getRequestHeaders().getFirst("Cookie"));
        reply(exchange, known ? 200 : 401, known ? "konto Ali" : "zaloguj się");
    }
})) {
    HttpResponse<String> login = send(server.request("/login").POST(HttpRequest.BodyPublishers.ofString("ala")));
    HttpCookie cookie = HttpCookie.parse(login.headers().firstValue("Set-Cookie").orElseThrow()).get(0);
    String mine = cookie.getName() + "=" + cookie.getValue();
    System.out.println("bez: " + send(server.request("/konto")).body()); // zaloguj się
    System.out.println("moje: " + send(server.request("/konto").header("Cookie", mine)).body()); // konto Ali
    System.out.println("zmyślone: " + send(server.request("/konto").header("Cookie", "sesja=1")).statusCode()); // 401
}`) },
    15: { prompt: 'Serwer nadaje treści ETag. Klient przy drugim pytaniu wysyła If-None-Match i przy 304 używa swojej kopii. Potem treść się zmienia.', hint: 'Zapamiętaj ETag i treść razem. Kod 304 nie ma treści.', solution: imp(...S_IMP) + SERWER + `static class Page {
    private String etag = "", body = "";

    String load(LocalServer server) throws Exception {
        HttpRequest.Builder request = server.request("/cennik");
        if (!etag.isEmpty()) request.header("If-None-Match", etag);
        HttpResponse<String> response = send(request);
        if (response.statusCode() == 304) return body + " (kopia)";
        etag = response.headers().firstValue("ETag").orElse("");
        body = response.body();
        return body + " (pobrane)";
    }
}

` + main(`String[] price = {"buty 200 zł"};
try (LocalServer server = new LocalServer(exchange -> {
    String etag = "\\"" + Integer.toHexString(price[0].hashCode()) + "\\""; // znacznik zależy od treści
    exchange.getResponseHeaders().set("ETag", etag);
    boolean same = etag.equals(exchange.getRequestHeaders().getFirst("If-None-Match"));
    reply(exchange, same ? 304 : 200, same ? "" : price[0]);
})) {
    Page page = new Page();
    System.out.println(page.load(server)); // buty 200 zł (pobrane)
    System.out.println(page.load(server)); // buty 200 zł (kopia)
    price[0] = "buty 150 zł";
    System.out.println(page.load(server)); // buty 150 zł (pobrane)
}`) },
    16: { prompt: 'Napisz decide(Cache-Control, wiek kopii w sekundach): „użyj kopii”, „zapytaj serwer” albo „nie zapisuj”. Sprawdź max-age=60, no-cache i no-store.', hint: 'no-cache nie zabrania zapisu, tylko każe pytać. Bez nagłówka też zapytaj.', solution: `static String decide(String cacheControl, long age) {
    long maxAge = 0;
    for (String part : cacheControl.toLowerCase().split(",")) {
        String rule = part.strip();
        if (rule.equals("no-store")) return "nie zapisuj";
        if (rule.equals("no-cache")) return "zapytaj serwer";
        if (rule.startsWith("max-age=")) maxAge = Long.parseLong(rule.substring(8));
    }
    return age < maxAge ? "użyj kopii" : "zapytaj serwer";
}

` + main(`System.out.println(decide("public, max-age=60", 59)); // użyj kopii
System.out.println(decide("public, max-age=60", 60)); // zapytaj serwer
System.out.println(decide("no-cache", 1)); // zapytaj serwer
System.out.println(decide("private, no-store", 1)); // nie zapisuj
System.out.println(decide("", 1)); // zapytaj serwer
// Dane konta: no-store. Pliki z numerem wersji w nazwie: max-age=31536000, immutable.`, '') },
    17: { prompt: 'Sprawdź, jakie nagłówki HttpClient dodaje sam. Spróbuj też ustawić Host i wartość ze znakiem nowej linii.', hint: 'Serwer może odesłać nazwy dostanych nagłówków. Zakazane wartości dają IllegalArgumentException.', solution: imp(...S_IMP, 'util.TreeSet') + SERWER + main(`try (LocalServer server = new LocalServer(exchange ->
        reply(exchange, 200, new TreeSet<>(exchange.getRequestHeaders().keySet()).toString()))) {
    System.out.println("GET: " + send(server.request("/")).body()); // [Host, User-agent]
    System.out.println("POST: " + send(server.request("/").POST(HttpRequest.BodyPublishers.ofString("kot"))).body());
    // [Content-length, Host, User-agent]: Content-Type musisz podać sam
    String[][] bad = {{"Host", "inny.pl"}, {"X-Miasto", "Lublin\\r\\nX-Admin: tak"}};
    for (String[] header : bad) {
        try {
            server.request("/").header(header[0], header[1]);
        } catch (IllegalArgumentException e) {
            System.out.println(header[0] + ": odrzucony");
        }
    }
}`) },
    18: { prompt: 'Napisz serwer z trzema metodami dla /buty. OPTIONS ma podać listę w Allow (204), a nieznana metoda dostać 405 z tą samą listą.', hint: 'Mapa metoda → odpowiedź. method("PATCH", …) wysyła dowolną metodę.', solution: imp(...S_IMP, MAP, TM, LI) + SERWER + main(`Map<String, String> answers = new TreeMap<>(Map.of("GET", "lista butów", "POST", "dodano", "DELETE", "usunięto"));
try (LocalServer server = new LocalServer(exchange -> {
    String method = exchange.getRequestMethod();
    if (answers.containsKey(method)) {
        reply(exchange, 200, answers.get(method));
        return;
    }
    exchange.getResponseHeaders().set("Allow", String.join(", ", answers.keySet()) + ", OPTIONS");
    reply(exchange, method.equals("OPTIONS") ? 204 : 405, "");
})) {
    for (String method : List.of("GET", "OPTIONS", "PATCH")) {
        HttpResponse<String> response = send(server.request("/buty").method(method, HttpRequest.BodyPublishers.noBody()));
        System.out.println(method + ": " + response.statusCode() + " " + response.body()
                + response.headers().firstValue("Allow").orElse(""));
    }
}
// GET: 200 lista butów; OPTIONS: 204 DELETE, GET, POST, OPTIONS; PATCH: 405 DELETE, GET, POST, OPTIONS`) },
    19: { prompt: 'Uruchom dwie kopie serwera. Sesja zapisana w pamięci pierwszej nie działa w drugiej. Pokaż problem i naprawę: wspólny magazyn sesji.', hint: 'Mapa sesji raz osobna dla każdej kopii, raz wspólna.', solution: imp(...S_IMP, MAP, CHM) + SERWER + `static LocalServer shop(Map<String, String> sessions) throws IOException {
    return new LocalServer(exchange -> {
        if (exchange.getRequestURI().getPath().equals("/login")) {
            sessions.put("x7f", "Ala");
            exchange.getResponseHeaders().add("Set-Cookie", "sesja=x7f");
            reply(exchange, 204, "");
            return;
        }
        String cookie = exchange.getRequestHeaders().getFirst("Cookie");
        String user = cookie == null ? null : sessions.get(cookie.replace("sesja=", ""));
        reply(exchange, user == null ? 401 : 200, user == null ? "kim jesteś?" : "cześć, " + user);
    });
}

static void test(String name, Map<String, String> first, Map<String, String> second) throws Exception {
    try (LocalServer a = shop(first); LocalServer b = shop(second)) {
        String cookie = send(a.request("/login")).headers().firstValue("Set-Cookie").orElseThrow();
        System.out.println(name + ": kopia A „" + send(a.request("/").header("Cookie", cookie)).body()
                + "”, kopia B „" + send(b.request("/").header("Cookie", cookie)).body() + "”");
    }
}

` + main(`test("osobno", new ConcurrentHashMap<>(), new ConcurrentHashMap<>()); // B: kim jesteś?
Map<String, String> shared = new ConcurrentHashMap<>(); // w prawdziwej aplikacji np. Redis
test("wspólnie", shared, shared); // A i B: cześć, Ala`) },
    20: { prompt: 'Wypisz żądanie i odpowiedź jak curl -v: „>” przed wysłanym, „<” przed odebranym. Zasłoń Authorization, Cookie i Set-Cookie.', hint: 'request.headers().map() i response.headers().map(). Datę pomiń, bo co chwilę jest inna.', solution: imp(...S_IMP, MAP, LI, 'util.Set') + SERWER + `static final Set<String> SECRET = Set.of("authorization", "cookie", "set-cookie");

static void print(String sign, Map<String, List<String>> headers) {
    headers.forEach((name, values) -> {
        String lower = name.toLowerCase();
        if (lower.equals("date")) return;
        System.out.println(sign + " " + lower + ": " + (SECRET.contains(lower) ? "***" : String.join(", ", values)));
    });
}

static void log(HttpResponse<String> response) {
    HttpRequest request = response.request();
    System.out.println("> " + request.method() + " " + request.uri().getPath());
    print(">", request.headers().map());
    System.out.println("< " + response.statusCode());
    print("<", response.headers().map());
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    exchange.getResponseHeaders().add("Set-Cookie", "sesja=tajna");
    reply(exchange, 200, "ok");
})) {
    log(send(server.request("/konto").header("Authorization", "Bearer tajny").header("Accept", "text/plain")));
}
// > GET /konto, > accept: text/plain, > authorization: ***, < 200, < content-length: 2, < set-cookie: ***`) },
    21: { prompt: 'Napisz magazyn sesji: losowy numer, ważność 30 minut od ostatniego użycia, wylogowanie. Czas podaj z zewnątrz.', hint: 'SecureRandom i 16 bajtów. Każde użycie przesuwa koniec ważności.', solution: imp(MAP, 'util.HashMap', 'security.SecureRandom', 'util.HexFormat', 'util.function.LongSupplier') + `static class Sessions {
    private record Session(String user, long validUntil) { }

    private static final long LIFE = 30 * 60;
    private final Map<String, Session> sessions = new HashMap<>();
    private final SecureRandom random = new SecureRandom(); // zwykłego Random można odgadnąć
    private final LongSupplier seconds;

    Sessions(LongSupplier seconds) {
        this.seconds = seconds;
    }

    synchronized String login(String user) {
        byte[] bytes = new byte[16];
        random.nextBytes(bytes);
        String id = HexFormat.of().formatHex(bytes); // przy każdym logowaniu nowy numer
        sessions.put(id, new Session(user, seconds.getAsLong() + LIFE));
        return id;
    }

    synchronized String user(String id) {
        Session session = sessions.get(id);
        if (session == null) return null;
        if (seconds.getAsLong() >= session.validUntil()) {
            sessions.remove(id);
            return null;
        }
        sessions.put(id, new Session(session.user(), seconds.getAsLong() + LIFE));
        return session.user();
    }

    synchronized void logout(String id) {
        sessions.remove(id); // samo skasowanie ciasteczka w przeglądarce nie wystarczy
    }
}

` + main(`long[] now = {0};
Sessions sessions = new Sessions(() -> now[0]);
String id = sessions.login("ala");
System.out.println("znaków: " + id.length()); // 32
now[0] = 20 * 60;
System.out.println("po 20 min: " + sessions.user(id)); // ala
now[0] = 45 * 60;
System.out.println("po 45 min: " + sessions.user(id)); // ala, bo użyta w 20. minucie
now[0] = 75 * 60;
System.out.println("pół godziny ciszy: " + sessions.user(id)); // null
String second = sessions.login("ala");
sessions.logout(second);
System.out.println("po wylogowaniu: " + sessions.user(second)); // null`, '') },
    22: { prompt: 'Sprawdź pięć adresów naraz przez sendAsync(). Wypisz raport: kod → adresy oraz listę do ponowienia (tylko 5xx).', hint: 'Zbierz CompletableFuture w listę, potem join().', solution: imp(...S_IMP, MAP, TM, LI, 'util.ArrayList', 'util.concurrent.CompletableFuture') + SERWER + main(`Map<String, Integer> codes = Map.of("/", 200, "/buty", 200, "/stary", 404, "/raport", 503, "/koszyk", 500);
try (LocalServer server = new LocalServer(exchange ->
        reply(exchange, codes.get(exchange.getRequestURI().getPath()), "x"))) {
    List<CompletableFuture<HttpResponse<String>>> waiting = new ArrayList<>();
    for (String path : new TreeMap<>(codes).keySet()) {
        waiting.add(CLIENT.sendAsync(server.request(path).build(), HttpResponse.BodyHandlers.ofString()));
    }
    Map<Integer, List<String>> report = new TreeMap<>();
    List<String> retry = new ArrayList<>();
    for (CompletableFuture<HttpResponse<String>> future : waiting) {
        HttpResponse<String> response = future.join();
        String path = response.request().uri().getPath();
        report.computeIfAbsent(response.statusCode(), k -> new ArrayList<>()).add(path);
        if (response.statusCode() >= 500) retry.add(path);
    }
    System.out.println(report); // {200=[/, /buty], 404=[/stary], 500=[/koszyk], 503=[/raport]}
    System.out.println("ponowić: " + retry); // [/koszyk, /raport]
}`) },
    23: { prompt: 'Zwykły HttpClient nie idzie za 302. Pokaż to, potem włącz Redirect.NORMAL i wypisz całą drogę /a → /b → /c.', hint: 'previousResponse() prowadzi od ostatniej odpowiedzi do pierwszej.', solution: imp(...S_IMP, MAP, 'util.ArrayDeque', 'util.Deque', 'util.Optional') + SERWER + main(`Map<String, String> next = Map.of("/a", "/b", "/b", "/c");
try (LocalServer server = new LocalServer(exchange -> {
    String target = next.get(exchange.getRequestURI().getPath());
    if (target != null) exchange.getResponseHeaders().set("Location", target);
    reply(exchange, target != null ? 302 : 200, target != null ? "" : "na miejscu");
})) {
    HttpResponse<String> stopped = send(server.request("/a"));
    System.out.println(stopped.statusCode() + " -> " + stopped.headers().firstValue("Location").orElse("?")); // 302 -> /b

    HttpClient following = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL).build();
    HttpResponse<String> last = following.send(server.request("/a").build(), HttpResponse.BodyHandlers.ofString());
    Deque<String> way = new ArrayDeque<>();
    for (Optional<HttpResponse<String>> r = Optional.of(last); r.isPresent(); r = r.get().previousResponse()) {
        way.addFirst(r.get().statusCode() + " " + r.get().uri().getPath());
    }
    System.out.println(way + " " + last.body()); // [302 /a, 302 /b, 200 /c] na miejscu
}
// Trzy podróże zamiast jednej. Popraw link, żeby od razu prowadził do /c.`) },
    24: { prompt: 'Wybierz format po nagłówku Accept z wagami, np. „text/plain;q=0.5, application/json”. Umiesz JSON i tekst. Dla */* daj JSON, dla innych 406.', hint: 'Brak q oznacza 1. Wybierz obsługiwany typ z największą wagą.', solution: imp(LI) + `static final List<String> SUPPORTED = List.of("application/json", "text/plain");

static String choose(String accept) {
    String best = "406";
    double bestWeight = 0;
    for (String item : accept.split(",")) {
        String[] parts = item.strip().split(";");
        double weight = 1;
        for (String part : parts) {
            if (part.strip().startsWith("q=")) weight = Double.parseDouble(part.strip().substring(2));
        }
        String type = parts[0].strip().equals("*/*") ? SUPPORTED.get(0) : parts[0].strip();
        if (SUPPORTED.contains(type) && weight > bestWeight) { // q=0 znaczy „nie chcę”
            best = type;
            bestWeight = weight;
        }
    }
    return best;
}

` + main(`System.out.println(choose("text/plain;q=0.5, application/json")); // application/json
System.out.println(choose("text/plain, */*;q=0.1")); // text/plain
System.out.println(choose("*/*")); // application/json
System.out.println(choose("image/png")); // 406
// Odpowiedź powinna mieć nagłówek Vary: Accept, żeby pamięć podręczna nie pomieszała formatów.`, '') },
    25: { prompt: 'Chroń /raport tokenem. Bez tokenu lub ze złym: 401 i WWW-Authenticate. Token zwykłego użytkownika: 403. Token szefa: 200.', hint: 'Mapa token → rola. Sprawdź też, czy nagłówek zaczyna się od „Bearer ”.', solution: imp(...S_IMP, MAP) + SERWER + main(`Map<String, String> roles = Map.of("t-ala", "pracownik", "t-ewa", "szef");
try (LocalServer server = new LocalServer(exchange -> {
    String header = exchange.getRequestHeaders().getFirst("Authorization");
    String role = header != null && header.startsWith("Bearer ") ? roles.get(header.substring(7)) : null;
    if (role == null) {
        exchange.getResponseHeaders().set("WWW-Authenticate", "Bearer");
        reply(exchange, 401, "nie wiem, kim jesteś");
    } else if (!role.equals("szef")) {
        reply(exchange, 403, "znam Cię, ale nie wolno");
    } else {
        reply(exchange, 200, "raport");
    }
})) {
    System.out.println("brak: " + send(server.request("/raport")).statusCode()); // 401
    for (String token : new String[]{"zmyslony", "t-ala", "t-ewa"}) {
        HttpResponse<String> response = send(server.request("/raport").header("Authorization", "Bearer " + token));
        System.out.println(token + ": " + response.statusCode() + " " + response.body()); // 401, 403, 200
    }
}`) },
    26: { prompt: 'Pobieranie urwało się po 5 znakach. Dociągnij resztę nagłówkiem Range. Serwer odpowiada 206, a gdy nie zna Range, 200 z całością.', hint: 'Range: bytes=5-. Przy 200 zacznij plik od nowa, zamiast dopisywać.', solution: imp(...S_IMP) + SERWER + `static String resume(LocalServer server, String path, String have) throws Exception {
    HttpResponse<String> response = send(server.request(path).header("Range", "bytes=" + have.length() + "-"));
    System.out.println(response.statusCode() + " " + response.headers().firstValue("Content-Range").orElse("(całość)"));
    return response.statusCode() == 206 ? have + response.body() : response.body();
}

` + main(`String file = "JavaQuest-kurs";
try (LocalServer server = new LocalServer(exchange -> {
    String range = exchange.getRequestHeaders().getFirst("Range");
    if (range == null || exchange.getRequestURI().getPath().equals("/stary-serwer")) {
        reply(exchange, 200, file);
        return;
    }
    int from = Integer.parseInt(range.replaceAll("bytes=(\\\\d+)-", "$1"));
    exchange.getResponseHeaders().set("Content-Range", "bytes " + from + "-" + (file.length() - 1) + "/" + file.length());
    reply(exchange, 206, file.substring(from));
})) {
    System.out.println(resume(server, "/plik", "JavaQ")); // 206 bytes 5-13/14, potem JavaQuest-kurs
    System.out.println(resume(server, "/stary-serwer", "JavaQ")); // 200 (całość), potem JavaQuest-kurs
}
// Dodaj If-Range z ETagiem, żeby nie skleić połówek dwóch różnych wersji pliku.`) },
    27: { prompt: 'Napisz odpowiedź na pytanie wstępne przeglądarki (CORS): strona https://sklep.pl może wysłać GET i PUT, obca strona nie. Sprawdź oba źródła.', hint: 'OPTIONS z nagłówkiem Origin. Zgoda to Access-Control-Allow-Origin.', solution: imp(...S_IMP, 'util.Set') + SERWER + main(`Set<String> trusted = Set.of("https://sklep.pl", "https://admin.sklep.pl");
try (LocalServer server = new LocalServer(exchange -> {
    String origin = exchange.getRequestHeaders().getFirst("Origin");
    var headers = exchange.getResponseHeaders();
    headers.set("Vary", "Origin");
    if (origin != null && trusted.contains(origin)) { // porównuj całość, a nie endsWith("sklep.pl")
        headers.set("Access-Control-Allow-Origin", origin);
        headers.set("Access-Control-Allow-Methods", "GET, PUT");
        headers.set("Access-Control-Max-Age", "600"); // przez 10 minut nie pytaj ponownie
    }
    reply(exchange, exchange.getRequestMethod().equals("OPTIONS") ? 204 : 200, exchange.getRequestMethod().equals("OPTIONS") ? "" : "dane");
})) {
    for (String origin : new String[]{"https://sklep.pl", "https://zlysklep.pl"}) {
        HttpResponse<String> answer = send(server.request("/ceny")
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
                .header("Origin", origin).header("Access-Control-Request-Method", "PUT"));
        System.out.println(origin + ": " + (answer.headers().firstValue("Access-Control-Allow-Origin").isPresent()
                ? "przeglądarka wyśle PUT" : "przeglądarka zablokuje"));
    }
    System.out.println("program w Javie: " + send(server.request("/ceny").header("Origin", "https://zlysklep.pl")).body()); // dane
}
// CORS pilnuje przeglądarka. Nie zastępuje logowania ani uprawnień.`) },
    28: { prompt: 'Jeden serwer obsługuje dwie domeny. Wyślij surowe żądania przez Socket: z Host kot.pl, z Host pies.pl i bez Host.', hint: 'Zakończ żądanie pustą linią i dodaj Connection: close. Bez Host serwer da 400.', solution: imp(...S_IMP, 'net.Socket') + SERWER.replace('static final HttpClient CLIENT = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();\n\n', 'static final HttpClient CLIENT = HttpClient.newHttpClient();\n\n') + `static String raw(int port, String host) throws IOException {
    try (Socket socket = new Socket(InetAddress.getLoopbackAddress(), port)) {
        socket.setSoTimeout(3000);
        String request = "GET / HTTP/1.1\\r\\n" + (host == null ? "" : "Host: " + host + "\\r\\n") + "Connection: close\\r\\n\\r\\n";
        socket.getOutputStream().write(request.getBytes(StandardCharsets.US_ASCII));
        String response = new String(socket.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        String firstLine = response.substring(0, response.indexOf("\\r\\n"));
        return firstLine.contains(" 200 ") ? response.substring(response.indexOf("\\r\\n\\r\\n") + 4) : firstLine;
    }
}

` + main(`try (LocalServer server = new LocalServer(exchange -> {
    String host = exchange.getRequestHeaders().getFirst("Host");
    reply(exchange, 200, host.equals("kot.pl") ? "miau" : host.equals("pies.pl") ? "hau" : "strona domyślna");
})) {
    int port = server.request("/").build().uri().getPort();
    System.out.println("kot.pl: " + raw(port, "kot.pl")); // miau
    System.out.println("pies.pl: " + raw(port, "pies.pl")); // hau
    System.out.println("bez Host: " + raw(port, null)); // HTTP/1.1 400 Bad Request
}`) },
    29: { prompt: 'Serwer liczy wizyty każdej sesji. Użyj HttpClient z CookieManager i wyślij 3 żądania. Drugi klient ma mieć własny licznik.', hint: 'cookieHandler(new CookieManager()). Ciasteczko pojawia się przy pierwszym żądaniu.', solution: imp(...S_IMP, MAP, CHM, AI, 'net.CookieManager', 'util.UUID') + SERWER + main(`Map<String, AtomicInteger> visits = new ConcurrentHashMap<>();
try (LocalServer server = new LocalServer(exchange -> {
    String cookie = exchange.getRequestHeaders().getFirst("Cookie");
    if (cookie == null || !visits.containsKey(cookie)) {
        cookie = "sesja=" + UUID.randomUUID();
        visits.put(cookie, new AtomicInteger());
        exchange.getResponseHeaders().add("Set-Cookie", cookie + "; Path=/; HttpOnly");
    }
    reply(exchange, 200, "wizyta " + visits.get(cookie).incrementAndGet());
})) {
    for (String name : new String[]{"Ala", "Olek"}) {
        HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
        for (int i = 0; i < (name.equals("Ala") ? 3 : 1); i++) {
            System.out.println(name + ": " + browser.send(server.request("/").build(), HttpResponse.BodyHandlers.ofString()).body());
        }
    }
    System.out.println("bez ciasteczek: " + send(server.request("/")).body() + ", " + send(server.request("/")).body());
}
// Ala: 1, 2, 3; Olek: 1; bez ciasteczek: wizyta 1, wizyta 1`) },
    30: { prompt: 'Napisz MiniBrowser z metodami login(), account() i logout(). Serwer trzyma sesje, po wylogowaniu usuwa je u siebie. Pokaż, że skradziony numer też przestaje działać.', hint: 'CookieManager trzyma ciasteczka. Max-Age=0 każe przeglądarce je skasować.', solution: imp(...S_IMP, MAP, CHM, 'net.CookieManager', 'util.UUID') + SERWER + `static class Shop implements HttpHandler {
    private final Map<String, String> sessions = new ConcurrentHashMap<>();

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String cookie = exchange.getRequestHeaders().getFirst("Cookie");
        String id = cookie == null ? "" : cookie.replace("sesja=", "");
        switch (exchange.getRequestMethod() + " " + exchange.getRequestURI().getPath()) {
            case "POST /login" -> {
                String user = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                String fresh = UUID.randomUUID().toString();
                sessions.put(fresh, user);
                exchange.getResponseHeaders().add("Set-Cookie", "sesja=" + fresh + "; Path=/; HttpOnly");
                reply(exchange, 204, "");
            }
            case "POST /logout" -> {
                sessions.remove(id);
                exchange.getResponseHeaders().add("Set-Cookie", "sesja=; Path=/; Max-Age=0");
                reply(exchange, 204, "");
            }
            case "GET /account" -> {
                String user = sessions.get(id);
                reply(exchange, user == null ? 401 : 200, user == null ? "zaloguj się" : "konto: " + user);
            }
            default -> reply(exchange, 404, "");
        }
    }
}

static class MiniBrowser {
    private final CookieManager cookies = new CookieManager();
    private final HttpClient client = HttpClient.newBuilder().cookieHandler(cookies).build();
    private final LocalServer server;

    MiniBrowser(LocalServer server) {
        this.server = server;
    }

    void login(String user) throws Exception {
        run(server.request("/login").POST(HttpRequest.BodyPublishers.ofString(user)));
    }

    String account() throws Exception {
        HttpResponse<String> response = run(server.request("/account"));
        return response.statusCode() + " " + response.body();
    }

    void logout() throws Exception {
        run(server.request("/logout").POST(HttpRequest.BodyPublishers.noBody()));
    }

    private HttpResponse<String> run(HttpRequest.Builder request) throws Exception {
        return client.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }
}

` + main(`try (LocalServer server = new LocalServer(new Shop())) {
    MiniBrowser browser = new MiniBrowser(server);
    System.out.println(browser.account()); // 401 zaloguj się
    browser.login("Ala");
    System.out.println(browser.account()); // 200 konto: Ala
    String stolen = "sesja=" + browser.cookies.getCookieStore().getCookies().get(0).getValue();
    System.out.println("złodziej: " + send(server.request("/account").header("Cookie", stolen)).body()); // konto: Ala
    browser.logout();
    System.out.println(browser.account()); // 401 zaloguj się
    System.out.println("złodziej: " + send(server.request("/account").header("Cookie", stolen)).body()); // zaloguj się
}`) },
  },
  quiz: {
    1: Q('C', 'Co znaczy, że HTTP jest bezstanowe?', ['Serwer nie ma bazy danych', 'Nie wolno wysyłać danych', 'Protokół nie łączy żądania z poprzednimi', 'Strona po odświeżeniu zawsze wygląda tak samo'], 'Serwer może coś pamiętać, ale klient musi mu powiedzieć, kim jest, np. ciasteczkiem.'),
    2: Q('B', 'Co jest w pierwszej linii żądania?', ['Host i port', 'Metoda, ścieżka i wersja', 'Kod i opis', 'Ciasteczka oraz typ przeglądarki użytkownika'], 'Np. GET /buty HTTP/1.1. Nazwa serwera jest niżej, w nagłówku Host.'),
    3: Q('C', 'Chcesz zmienić sam numer telefonu klienta. Która metoda pasuje najlepiej?', ['GET', 'PUT', 'PATCH', 'OPTIONS z nowym numerem w nagłówku'], 'PATCH opisuje same zmiany. PUT zastępuje całość, więc pominięte pola mogą zniknąć.'),
    4: Q('D', 'Czy zwykły POST można bez obaw powtórzyć?', ['Tak, zawsze', 'Tak, jeśli to JSON', 'Tak, po minucie', 'Nie, może zrobić to samo drugi raz'], 'Np. dodać drugie zamówienie. PUT i DELETE takiego kłopotu nie mają.'),
    5: Q('A', 'O czym mówią kody zaczynające się od 4?', ['Żądanie jest do poprawienia', 'Serwer ma awarię', 'Wszystko się udało', 'Trzeba przejść pod inny adres i zapytać ponownie'], 'Powtórzenie tego samego zwykle nic nie da. Wyjątkiem jest np. 429, czyli „za często”.'),
    6: Q('C', 'Zalogowany pracownik otwiera panel szefa. Jaki kod?', ['401', '404 zawsze', '403', '500, bo to niedozwolona operacja'], 'Serwer wie, kto pyta, ale nie pozwala. 401 jest dla nierozpoznanych.'),
    7: Q('D', 'Który nagłówek musi być w każdym żądaniu HTTP/1.1?', ['Cookie', 'Accept', 'User-Agent', 'Host'], 'Pod jednym adresem IP bywa wiele stron. Bez Host serwer odpowie 400.'),
    8: Q('B', 'Co zwykle jest w ciasteczku sesji?', ['Hasło', 'Losowy numer', 'Cały koszyk i dane karty', 'Lista wszystkich odwiedzonych stron'], 'Dane leżą na serwerze pod tym numerem. Numer musi być nie do odgadnięcia.'),
    9: Q('D', 'O czym mówi Content-Type w żądaniu POST?', ['Jaki format chcę dostać', 'Jak długa jest treść', 'Kto wysyła', 'W jakim formacie jest wysłana treść'], 'O odpowiedź prosi się nagłówkiem Accept. Te dwa łatwo pomylić.'),
    10: Q('A', 'Czym HEAD różni się od GET?', ['Odpowiedź nie ma treści', 'Zwraca początek pliku', 'Wymaga logowania', 'Pobiera tylko pierwszy nagłówek z listy'], 'Kod i nagłówki powinny być takie same, więc sprawdzisz np. rozmiar pliku.'),
    11: Q('D', 'Czy serwer może w zwykłym HTTP sam zacząć rozmowę?', ['Tak, w każdej chwili', 'Tak, jeśli zna adres IP', 'Tak, kodem 100', 'Nie, odpowiada na żądania'], 'Do wiadomości od serwera służą WebSocket albo Server-Sent Events, które też zaczyna klient.'),
    12: Q('C', 'Co wypisze:', ['GET', 'HTTP/1.1', '/buty', '3'], 'Części rozdziela jedna spacja, a pod indeksem 1 jest ścieżka.', M('', 'String line = "GET /buty HTTP/1.1";\nSystem.out.println(line.split(" ")[1]);')),
    13: Q('C', 'Co oddziela nagłówki od treści?', ['Słowo END', 'Dwukropek', 'Pusta linia', 'Nagłówek Content-Type z podanym typem danych'], 'Liczy się pierwsza pusta linia. Następne należą już do treści.'),
    14: Q('B', 'Co wypisze:', ['Not', 'Not Found', '404', 'Found'], 'Limit 3 zostawia ostatnią część w całości, razem ze spacją.', M('', 'String line = "HTTP/1.1 404 Not Found";\nSystem.out.println(line.split(" ", 3)[2]);')),
    15: Q('C', 'Dlaczego „GET /usun/7” to zły pomysł?', ['GET jest za wolny', 'GET nie zna liczb', 'Uruchomi go robot lub podgląd linku', 'Przeglądarka nie umie wysłać metody GET'], 'GET ma tylko pobierać. Do usuwania jest DELETE.'),
    16: Q('C', 'Klient dodał produkt przez POST. Jaka odpowiedź mówi najwięcej?', ['200 i pusta treść', '302 na stronę główną', '201 i adres w Location', '204, bo produkt nie wymaga żadnej treści'], 'Klient od razu wie, że rzecz powstała i pod jakim adresem.'),
    17: Q('C', 'PUT /klienci/7 z samym polem „telefon”. Czym to grozi?', ['Podwójnym zapisem', 'Kodem 201', 'Skasowaniem pozostałych pól', 'Zmianą numeru klienta z 7 na następny'], 'PUT znaczy „oto cała nowa wersja”. Do jednego pola użyj PATCH.'),
    18: Q('D', 'Która para metod niczego nie powinna zmieniać?', ['PUT i PATCH', 'POST i GET', 'DELETE i HEAD', 'GET i HEAD'], 'To metody bezpieczne. Przeglądarka może je wysyłać na zapas.'),
    19: Q('A', 'DELETE drugi raz daje 404, choć za pierwszym było 204. Czy metoda jest idempotentna?', ['Tak, liczy się stan na serwerze', 'Nie, bo kody są różne', 'Nie, bo coś usuwa', 'Tylko gdy serwer za każdym razem zwraca kod 204'], 'Po jednym i po dwóch wywołaniach rzeczy nie ma. Odpowiedzi mogą się różnić.'),
    20: Q('D', 'Co wypisze:', ['PUT', 'nic', 'wyjątek', 'POST'], 'Z listy tylko POST nie jest idempotentny.', M('', 'Set<String> idempotent = Set.of("GET", "PUT", "DELETE");\nfor (String method : List.of("PUT", "POST")) {\n    if (!idempotent.contains(method)) System.out.println(method);\n}')),
    21: Q('A', 'Zanim skrypt ze sklep.pl wyśle PUT na api.pl, przeglądarka wysyła OPTIONS. Po co?', ['Pyta, czy api.pl na to pozwala', 'Sprawdza szybkość', 'Loguje użytkownika', 'Pobiera kopię danych sprzed planowanej zmiany'], 'To pytanie wstępne CORS. Zgodę dają nagłówki Access-Control-Allow-….'),
    22: Q('A', 'Nie znasz kodu 499. Jak go potraktować?', ['Jak 400, błąd klienta', 'Jak 200', 'Jak 500, awarię', 'Przerwać program, bo kod nie istnieje'], 'Pierwsza cyfra wystarcza, by zareagować rozsądnie.'),
    23: Q('B', 'Co wypisze:', ['304', '3', '30', '4'], 'Dzielenie liczb całkowitych odrzuca resztę, więc zostaje pierwsza cyfra.', M('', 'System.out.println(304 / 100);')),
    24: Q('C', 'Co oznacza 304 Not Modified?', ['Strona zniknęła', 'Zapis się nie udał', 'Twoja kopia jest aktualna', 'Serwer nie pozwala zmienić tej strony'], 'Odpowiedź nie ma treści. Klient używa tego, co już zapisał.'),
    25: Q('C', 'Strona przeniosła się na zawsze. Który kod?', ['302', '404', '301', '503 z nowym adresem w treści'], 'Wyszukiwarka i przeglądarka zapamiętają nowy adres. 302 jest na chwilę.'),
    26: Q('A', 'Przez pomyłkę wysłałeś 301 na zły adres. Czemu to kłopot?', ['Przeglądarki mogły go zapamiętać', 'Serwer się wyłączy', '301 usuwa stronę', 'Kod 301 można wysłać tylko jeden raz w roku'], 'Testuj przekierowanie kodem 302, a na 301 zmień, gdy działa.'),
    27: Q('A', 'Kod 502 z serwera Nginx. Co to zwykle znaczy?', ['Aplikacja za Nginx nie odpowiada poprawnie', 'Użytkownik podał złe hasło', 'Brakuje pliku HTML', 'Komputer użytkownika nie ma połączenia z siecią'], 'Nginx działa, skoro odpowiedział. Sprawdź, czy aplikacja żyje i na jakim porcie.'),
    28: Q('D', 'Czym 504 różni się od 503?', ['Niczym', '504 to błąd klienta', '503 dotyczy tylko plików', '504: pośrednik nie doczekał się odpowiedzi'], '503 znaczy „teraz nie obsłużę”. Przy 504 szukaj wolnego zapytania w aplikacji.'),
    29: Q('A', 'Metoda kontrolera rzuciła nieobsłużony NullPointerException. Co zobaczy klient?', ['500', '400', '404', '204, bo zabrakło danych do wysłania'], 'To błąd w kodzie serwera. Szczegóły zapisz w logu, a klientowi pokaż krótki opis.'),
    30: Q('C', 'Formularz ma poprawny JSON, ale wiek −5. Który kod pasuje?', ['500', '404', '422', '401, bo użytkownik oszukuje'], 'Wiele API daje tu 400 i to też jest w porządku. Ważne, by nie było to 5xx.'),
    31: Q('C', 'Klient chce anulować zamówienie, które już wyjechało. Który kod?', ['404', '401', '409', '503, dopóki paczka nie wróci'], 'Żądanie jest poprawne, ale kłóci się ze stanem zamówienia.'),
    32: Q('A', 'Raport powstaje 10 minut. Co odpowiedzieć od razu?', ['202 i adres z postępem', '200 po dziesięciu minutach', '204', '504, a użytkownik niech próbuje do skutku'], '202 znaczy „przyjąłem, robię”. Połączenie nie musi wisieć.'),
    33: Q('B', 'Kiedy zamiast 403 zwrócić 404?', ['Gdy serwer jest wolny', 'Gdy samo istnienie rzeczy jest tajemnicą', 'Gdy użytkownik jest szefem', 'Zawsze, bo kodu 403 już się nie używa'], 'Inaczej ktoś sprawdzi po kolei numery i dowie się, które zamówienia istnieją.'),
    34: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'Nazwy nagłówków porównuje się bez względu na wielkość liter.', M('', 'Map<String, String> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);\nheaders.put("Content-Type", "text/html");\nSystem.out.println(headers.containsKey("content-type"));')),
    35: Q('A', 'Co wypisze:', ['localhost:8080', 'localhost', '8080', 'Host'], 'Limit 2 dzieli tylko na pierwszym dwukropku, więc port zostaje.', M('', 'String line = "Host: localhost:8080";\nSystem.out.println(line.split(":", 2)[1].strip());')),
    36: Q('D', 'Co podaje Content-Length?', ['Liczbę znaków', 'Liczbę linii', 'Czas wysyłania', 'Liczbę bajtów treści'], 'Dla „żółw” to 7, a nie 4. Zła liczba utnie treść albo każe czekać na resztę.'),
    37: Q('B', 'Czym różnią się Accept i Content-Type?', ['Niczym', 'Accept: co chcę dostać, Content-Type: co wysyłam', 'Accept jest starszy', 'Accept dotyczy obrazów, a Content-Type tekstów'], 'Żądanie POST ma często oba, odpowiedź tylko Content-Type.'),
    38: Q('C', 'Accept: text/html, application/json;q=0.5. Co klient woli?', ['JSON', 'Oba tak samo', 'HTML', 'Nic, bo zapis z „q” jest błędny'], 'Brak q oznacza wagę 1, czyli najwyższą.'),
    39: Q('B', 'Czy User-Agent to pewny dowód, jaką ktoś ma przeglądarkę?', ['Tak, podpisuje go system', 'Nie, każdy wpisze, co chce', 'Tak, w HTTPS', 'Tak, bo serwer porównuje go z adresem IP'], 'Nie opieraj na nim bezpieczeństwa. To samo dotyczy innych nagłówków od klienta.'),
    40: Q('A', 'Co wypisze:', ['odrzucony', 'inny.pl', 'null', 'sklep.pl'], 'HttpClient sam ustawia Host na podstawie adresu i nie pozwala go zmieniać.', M('', 'try {\n    HttpRequest.newBuilder(URI.create("http://sklep.pl")).header("Host", "inny.pl");\n    System.out.println("inny.pl");\n} catch (IllegalArgumentException e) {\n    System.out.println("odrzucony");\n}')),
    41: Q('A', 'Wartość od użytkownika ze znakiem \\r\\n trafia do nagłówka. Czym to grozi?', ['Dopisaniem cudzego nagłówka', 'Dłuższą odpowiedzią', 'Kodem 100', 'Zamianą całego nagłówka na wielkie litery'], 'To wstrzykiwanie nagłówków. HttpClient takie wartości odrzuca, a własny kod musi sam to sprawdzić.'),
    42: Q('C', 'Kto wysyła Set-Cookie, a kto Cookie?', ['Oba klient', 'Oba serwer', 'Set-Cookie serwer, Cookie klient', 'Set-Cookie wysyła klient, a Cookie serwer'], 'Serwer prosi o zapamiętanie, a przeglądarka potem to odsyła.'),
    43: Q('D', 'Co daje HttpOnly w ciasteczku?', ['Działa tylko w http', 'Szyfruje wartość', 'Kasuje po minucie', 'Skrypt na stronie go nie odczyta'], 'Nazwa myli: z HTTPS działa normalnie. Chroni sesję, gdy ktoś wstrzyknie skrypt.'),
    44: Q('B', 'Co daje Secure w ciasteczku?', ['Szyfruje je na dysku', 'Leci tylko przez HTTPS', 'Wymaga hasła', 'Sprawdza, czy użytkownik jest człowiekiem'], 'Bez tego jedno żądanie przez http pokaże numer sesji każdemu po drodze.'),
    45: Q('B', 'Przed czym pomaga SameSite=Lax?', ['Przed zgubieniem ciasteczka', 'Przed POST-em wysłanym z obcej strony', 'Przed słabym hasłem', 'Przed zbyt dużą liczbą kart w przeglądarce'], 'Obca strona nie dołączy wtedy Twojej sesji do ukrytego formularza (atak CSRF).'),
    46: Q('C', 'Co wypisze:', ['sesja=7', 'Path', '7', '/'], 'HttpCookie oddziela wartość od dodatków, takich jak Path.', M('', 'HttpCookie cookie = HttpCookie.parse("sesja=7; Path=/").get(0);\nSystem.out.println(cookie.getValue());')),
    47: Q('B', 'Co wypisze:', ['0', '-1', 'null', '3600'], 'Bez Max-Age ciasteczko żyje do zamknięcia przeglądarki, co Java oznacza przez −1.', M('', 'System.out.println(HttpCookie.parse("a=b").get(0).getMaxAge());')),
    48: Q('D', 'Jak serwer każe skasować ciasteczko?', ['Metodą DELETE', 'Kodem 404', 'Nie wysyła go więcej', 'Wysyła je z Max-Age=0'], 'Nazwa, Path i Domain muszą być takie jak wcześniej, inaczej stare zostanie.'),
    49: Q('D', 'Ciasteczko „rola=admin” decyduje o uprawnieniach. Co jest źle?', ['Rola musi być liczbą', 'Ciasteczka znikają po kliknięciu', 'Brakuje nagłówka Accept', 'Użytkownik może sam je zmienić'], 'Klient ma pełną kontrolę nad tym, co wysyła. Rolę trzymaj na serwerze.'),
    50: Q('C', 'Czemu numeru sesji nie losować przez java.util.Random?', ['Jest za długi', 'Powtarza się co sekundę', 'Da się przewidzieć następny', 'Losuje tylko liczby ujemne i zero'], 'Użyj SecureRandom i co najmniej 16 bajtów.'),
    51: Q('B', 'Po zalogowaniu serwer powinien:', ['Zostawić stary numer sesji', 'Nadać nowy numer sesji', 'Zapisać hasło w ciasteczku', 'Wyłączyć HTTPS, bo użytkownik jest już znany'], 'Inaczej ktoś, kto wcześniej podłożył Ci swój numer, wejdzie na Twoje konto.'),
    52: Q('A', 'Użytkownik klika „Wyloguj”. Co koniecznie zrobić na serwerze?', ['Usunąć sesję', 'Zmienić hasło', 'Zablokować adres IP', 'Wysłać kod 401 do wszystkich użytkowników'], 'Samo skasowanie ciasteczka nie zatrzyma kogoś, kto skopiował numer.'),
    53: Q('C', 'Masz trzy kopie aplikacji, a użytkowników co chwilę wylogowuje. Czemu?', ['Mają za wolny internet', 'Ciasteczka są za krótkie', 'Sesja jest w pamięci tylko jednej kopii', 'Przeglądarka losuje nowe ciasteczko co minutę'], 'Trzymaj sesje we wspólnym miejscu, np. w Redis.'),
    54: Q('A', 'Zaleta sesji na serwerze wobec samodzielnego tokenu JWT?', ['Łatwo ją od razu unieważnić', 'Nie wymaga pamięci', 'Działa bez HTTPS', 'Nie da się jej nigdy ukraść z przeglądarki'], 'JWT jest ważny aż do daty końca, chyba że prowadzisz listę odwołanych.'),
    55: Q('A', 'Co mówi Cache-Control: max-age=60?', ['Przez 60 s można używać kopii', 'Odpowiedź musi przyjść w 60 s', 'Strona zniknie po 60 s', 'Kopię można zapisać najwyżej sześćdziesiąt razy'], 'Przez ten czas serwer nie dostanie nawet pytania.'),
    56: Q('B', 'Co mówi Cache-Control: no-cache?', ['Nie wolno zapisać kopii', 'Zapisz, ale przed użyciem zapytaj', 'Kopia jest wieczna', 'Usuń wszystkie ciasteczka tej strony'], 'Nazwa myli. Zapisu zabrania no-store.'),
    57: Q('D', 'Strona z danymi konta bankowego. Które ustawienie?', ['max-age=31536000', 'public', 'no-cache i public', 'no-store'], 'Inaczej następna osoba przy tym komputerze zobaczy ją przyciskiem „Wstecz”.'),
    58: Q('B', 'Plik app.3f9a.js ma wersję w nazwie. Jak długo trzymać kopię?', ['Wcale', 'Rok', 'Minutę', 'Do pierwszego kliknięcia użytkownika na stronie'], 'Nowa wersja będzie miała nową nazwę, więc stara kopia nigdy nie przeszkodzi.'),
    59: Q('D', 'Co wypisze:', ['użyj', '60', 'nic', 'zapytaj'], 'Kopia ma 75 sekund, a wolno jej używać krócej niż 60.', M('', 'int maxAge = 60, age = 75;\nSystem.out.println(age < maxAge ? "użyj" : "zapytaj");')),
    60: Q('B', 'Do czego służy ETag?', ['Podaje autora strony', 'Oznacza wersję treści', 'Ustala cenę', 'Wskazuje serwer, który ma najmniej pracy'], 'Klient odsyła go w If-None-Match i dostaje 304, jeśli nic się nie zmieniło.'),
    61: Q('B', 'Odpowiedź zależy od Accept. Co dopisać, by pamięć podręczna nie pomyliła JSON z HTML?', ['Location', 'Vary: Accept', 'Allow', 'Host z listą wszystkich formatów'], 'Pamięć trzyma wtedy osobne kopie dla różnych wartości tego nagłówka.'),
    62: Q('B', 'Pobieranie pliku urwało się na bajcie 5000. Jak dociągnąć resztę?', ['Wysłać POST z numerem', 'Range: bytes=5000-', 'Content-Length: 5000', 'Ustawić kod odpowiedzi 5000 po stronie klienta'], 'Serwer odpowie 206 i kawałkiem. Jeśli da 200, wysyła całość od początku.'),
    63: Q('A', 'Na Range dostałeś 200 zamiast 206. Co zrobić z tym, co już masz?', ['Zacząć plik od nowa', 'Dopisać treść na końcu', 'Dopisać treść na początku', 'Zapisać co drugi bajt z nowej odpowiedzi'], 'Serwer nie zna Range i przysłał całość. Dopisanie dałoby zepsuty plik.'),
    64: Q('C', 'Co wypisze:', ['5', '14', '9', '19'], 'Od bajtu 5 do 13 włącznie jest 13 − 5 + 1 = 9 bajtów.', M('', 'int from = 5, to = 13; // Content-Range: bytes 5-13/14\nSystem.out.println(to - from + 1);')),
    65: Q('D', 'Co najbardziej poprawia HTTP/2 wobec HTTP/1.1?', ['Ładniejsze adresy', 'Nowe kody błędów', 'Brak potrzeby szyfrowania', 'Wiele żądań naraz w jednym połączeniu'], 'Metody, kody i nagłówki znaczą to samo, więc kod aplikacji zwykle się nie zmienia.'),
    66: Q('D', 'Na czym działa HTTP/3?', ['Na TCP', 'Na FTP', 'Na DNS', 'Na QUIC, czyli na UDP'], 'Zgubiony pakiet wstrzymuje tylko jeden strumień, a nie wszystkie naraz.'),
    67: Q('D', 'Co widzi ktoś, kto podsłuchuje HTTPS?', ['Hasło', 'Całą stronę', 'Ścieżkę i parametry', 'Najwyżej adres i nazwę serwera'], 'Ścieżka, nagłówki i treść są zaszyfrowane.'),
    68: Q('D', 'Czemu hasła nie wysyłać w adresie, nawet przez HTTPS?', ['Bo jest za długie', 'Bo adres nie przyjmuje liter', 'Bo HTTPS pomija parametry', 'Bo adres trafia do historii i logów'], 'Wyślij je w treści POST. Treści serwery zwykle nie zapisują w logach.'),
    69: Q('B', 'Jak najszybciej zobaczyć prawdziwe żądania strony?', ['Otworzyć jej kod źródłowy', 'F12 i zakładka „Sieć”', 'Zmienić rozdzielczość', 'Zapisać stronę na dysku jako plik PDF'], 'Zobaczysz metodę, kod, nagłówki, treść i czas. Żądanie skopiujesz też jako curl.'),
    70: Q('A', 'Co pokazuje curl -v?', ['Wysłane i odebrane nagłówki', 'Wersję Javy', 'Obraz strony', 'Listę wszystkich adresów na serwerze'], 'Linie z > wysłał klient, a z < serwer. Uważaj, bo widać też tokeny.'),
    71: Q('C', 'W przeglądarce błąd CORS, a curl działa. Czemu?', ['curl ma hasło administratora', 'Serwer blokuje przeglądarki', 'CORS sprawdza tylko przeglądarka', 'curl zawsze pobiera dane z własnej kopii'], 'Serwer musi zezwolić stronie nagłówkiem Access-Control-Allow-Origin.'),
    72: Q('A', 'Czy CORS chroni Twoje API przed obcymi programami?', ['Nie, do tego jest logowanie', 'Tak, blokuje wszystkich', 'Tak, ale tylko w nocy', 'Tak, jeśli program jest napisany w Javie'], 'Program spoza przeglądarki w ogóle nie sprawdza tych nagłówków.'),
    73: Q('C', 'Zgodę CORS dajesz, gdy origin.endsWith("sklep.pl"). Co jest źle?', ['Jest za wolno', 'Origin nie jest tekstem', 'Przejdzie też https://zlysklep.pl', 'Nie przejdzie prawdziwy adres https://sklep.pl'], 'Porównuj cały adres z listą dozwolonych.'),
    74: Q('B', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'Obca domena kończy się tymi samymi literami, więc takie sprawdzenie jest dziurawe.', M('', 'System.out.println("https://zlysklep.pl".endsWith("sklep.pl"));')),
    75: Q('C', 'Klient pyta 100 razy na sekundę, limit to 10. Co odpowiedzieć?', ['500', '404', '429 i Retry-After', '200 z pustą listą, żeby się nie zorientował'], 'Uczciwy klient poczeka tyle, ile podano.'),
    76: Q('A', 'HttpClient dostał 500. Co zrobi send()?', ['Zwróci odpowiedź z kodem 500', 'Rzuci IOException', 'Zwróci null', 'Ponowi żądanie, aż serwer odpowie kodem 200'], 'Wyjątek oznacza brak odpowiedzi. Kod trzeba sprawdzić samemu.'),
    77: Q('D', 'Co wypisze:', ['NORMAL', 'ALWAYS', 'true', 'NEVER'], 'Nowy HttpClient domyślnie nie idzie za przekierowaniami.', M('', 'System.out.println(HttpClient.newHttpClient().followRedirects());')),
    78: Q('B', 'Co wypisze:', ['POST', 'GET', 'null', 'HEAD'], 'Bez wskazania metody HttpRequest używa GET.', M('', 'HttpRequest request = HttpRequest.newBuilder(URI.create("http://sklep.pl")).build();\nSystem.out.println(request.method());')),
    79: Q('B', 'Co wypisze:', ['DELETE', 'PATCH', 'GET', 'wyjątek'], 'method() przyjmuje także nazwy, dla których nie ma osobnej metody.', M('', 'HttpRequest request = HttpRequest.newBuilder(URI.create("http://sklep.pl"))\n        .method("PATCH", HttpRequest.BodyPublishers.noBody()).build();\nSystem.out.println(request.method());')),
    80: Q('D', 'Co wypisze:', ['1', '[1]', '2', '[1, 2]'], 'Metoda header() dopisuje kolejną wartość. Zastępuje dopiero setHeader().', M('', 'HttpRequest request = HttpRequest.newBuilder(URI.create("http://sklep.pl"))\n        .header("X-Test", "1").header("X-Test", "2").build();\nSystem.out.println(request.headers().allValues("X-Test"));')),
    81: Q('A', 'Co wypisze:', ['brak', 'null', 'wyjątek', 'Accept'], 'firstValue() zwraca Optional, więc brak nagłówka obsługujesz bez null.', M('', 'HttpRequest request = HttpRequest.newBuilder(URI.create("http://sklep.pl")).build();\nSystem.out.println(request.headers().firstValue("Accept").orElse("brak"));')),
    82: Q('C', 'Która odpowiedź na „nie ma produktu 7” jest najlepsza?', ['200 i {"sukces":false}', '500 i ślad błędu', '404 i krótki opis', '302 na stronę główną, żeby nie straszyć'], 'Kod rozumieją wszyscy po drodze: klient, pamięć podręczna i monitoring.'),
    83: Q('B', 'Lista produktów jest pusta. Co zwróci GET /produkty?', ['404', '200 i []', '500', '403, bo nie ma czego pokazać'], 'Lista istnieje, tylko nic w niej nie ma. 404 pasuje do /produkty/7.'),
    84: Q('C', 'Który adres najlepiej pasuje do REST?', ['POST /pobierzProdukt?id=7', 'GET /produkt/usun/7', 'DELETE /produkty/7', 'POST /api?akcja=usun&typ=produkt&id=7'], 'Adres nazywa rzecz, a czynność określa metoda.'),
    85: Q('A', 'Gdzie umieścić filtr „czarne buty”?', ['GET /buty?kolor=czarny', 'GET z treścią JSON', 'DELETE /buty/czarne', 'W ciasteczku, żeby adres został krótki'], 'Taki link można zapisać i wysłać. Treść przy GET wiele serwerów pomija.'),
    86: Q('B', 'Wyszukiwanie ma 200 pól i nie mieści się w adresie. Co wybrać?', ['Podzielić na 200 żądań GET', 'POST /wyszukiwania z treścią', 'PUT na stronę główną', 'Zwiększyć limit czasu odpowiedzi serwera'], 'To rozsądny wyjątek. Tracisz łatwe linki i pamięć podręczną.'),
    87: Q('A', 'Co wypisze:', ['7', '4', '8', '6'], 'Trzy polskie litery mają po dwa bajty, a „w” jeden. Taką liczbę wpisuje się do Content-Length.', M('', 'System.out.println("żółw".getBytes("UTF-8").length);')),
    88: Q('B', 'Odpowiedź ma Transfer-Encoding: chunked. Czego w niej nie będzie?', ['Kodu', 'Content-Length', 'Treści', 'Nagłówków, bo zastąpią je porcje danych'], 'Serwer nie zna długości z góry, więc podaje rozmiar przed każdą porcją.'),
    89: Q('D', 'Co daje Content-Encoding: gzip?', ['Szyfrowanie treści', 'Inny język strony', 'Podział na strony', 'Mniej danych do przesłania'], 'Przeglądarka rozpakuje sama. Tekst i JSON kurczą się bardzo, a JPEG prawie wcale.'),
    90: Q('D', 'Połączenie HTTP/1.1 po odpowiedzi:', ['Zawsze się zamyka', 'Zmienia port serwera', 'Przechodzi do innego klienta', 'Zwykle zostaje na kolejne żądania'], 'To keep-alive. Zamyka je Connection: close albo zbyt długa cisza.'),
    91: Q('C', 'Skąd odbiorca wie, gdzie kończy się treść, skoro połączenie zostaje otwarte?', ['Z kropki na końcu', 'Zgaduje po sekundzie ciszy', 'Z Content-Length lub porcji chunked', 'Ze słowa „Connection”, wysłanego za treścią'], 'Zła długość psuje też następną wiadomość w tym samym połączeniu.'),
    92: Q('B', 'Co wypisze:', ['200', '2', '500', '4'], 'Kody 200 i 204 są w rodzinie 2xx, a pozostałe nie.', M('', 'int[] codes = {200, 404, 204, 500};\nSystem.out.println(Arrays.stream(codes).filter(c -> c / 100 == 2).count());')),
    93: Q('C', 'Po wdrożeniu w logu nagle rośnie liczba 5xx. Co to sugeruje?', ['Klienci mylą adresy', 'Wyszukiwarka lubi stronę', 'Nowa wersja ma błąd', 'Użytkownicy zapomnieli swoich haseł'], 'Cofnij wdrożenie albo szukaj wyjątku. Wzrost 404 to raczej zepsuty link.'),
    94: Q('A', 'Po wysłaniu formularza serwer daje 303 na stronę z wynikiem. Po co?', ['F5 nie wyśle formularza ponownie', 'Strona będzie zaszyfrowana', 'Formularz sam się wypełni', 'Przeglądarka usunie wpisane dane z serwera'], 'Odświeżasz wtedy zwykły GET. Ten wzorzec nazywa się Post/Redirect/Get.'),
    95: Q('D', 'Co wypisze:', ['a', 'a,b', 'b', '2'], 'Przeglądarka wysyła wszystkie ciasteczka w jednym nagłówku, rozdzielone średnikiem.', M('', 'String cookie = "a=1; b=2";\nSystem.out.println(cookie.split("; ").length);')),
    96: Q('D', 'Serwer za pośrednikiem widzi zawsze ten sam adres klienta. Gdzie jest prawdziwy?', ['W Host', 'W Content-Type', 'W kodzie odpowiedzi', 'W X-Forwarded-For'], 'Ufaj mu tylko wtedy, gdy ustawia go Twój własny pośrednik. Klient może wpisać tam cokolwiek.'),
    97: Q('A', 'Rekrutacja: „czym różni się GET od POST?”', ['GET pobiera i niczego nie zmienia, POST coś tworzy lub uruchamia', 'POST jest zaszyfrowany', 'GET jest nowszy', 'GET działa w przeglądarce, a POST tylko w programach'], 'Dodaj powtarzanie, pamięć podręczną i to, że parametry GET widać w adresie.'),
    98: Q('B', 'Rekrutacja: „idempotentna, czyli jaka?”', ['Taka, która nic nie zmienia', 'Taka, której powtórzenie nic więcej nie zmieni', 'Taka, która zawsze się udaje', 'Taka, która zwraca za każdym razem ten sam kod'], 'Brak zmian to cecha metod bezpiecznych. PUT zmienia dane, a jest idempotentny.'),
    99: Q('D', 'Które żądanie jest poprawne w HTTP/1.1?', ['GET HTTP/1.1 /buty', '/buty GET', 'GET /buty bez żadnych nagłówków', 'GET /buty HTTP/1.1 i Host: sklep.pl'], 'Kolejność to metoda, ścieżka, wersja. Potem nagłówki z Host i pusta linia.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['HTTP samo pamięta użytkownika', 'Każdy błąd najlepiej wysłać jako 200', 'POST można zawsze powtórzyć', 'Metoda mówi, co wolno, kod mówi, co dalej'], 'Resztę dopowiadają nagłówki, a sesję niesie ciasteczko.'),
  },
  grafiki: [
    { plik: 'q-metody', pytania: [18, 19, 98, 4], svg: ['warstwy', { title: 'Zmienia dane? Można powtórzyć?',
      alt: 'GET i HEAD nie zmieniają i można je powtórzyć. PUT i DELETE zmieniają, ale można powtórzyć. POST zmienia i powtórka jest groźna.',
      rows: [{ name: 'GET, HEAD', desc: 'nic nie zmienia', tag: 'powtarzaj', tone: 'ok' }, { name: 'PUT adres=Lublin', desc: 'zmienia, ale drugi raz ustawi to samo', tag: 'powtarzaj', tone: 'ok' }, { name: 'DELETE /buty/7', desc: 'zmienia, ale drugi raz nie ma czego usunąć', tag: 'powtarzaj', tone: 'ok' }, { name: 'POST /zamowienia', desc: 'za każdym razem powstaje nowe zamówienie', tag: 'uważaj', tone: 'no' }], note: 'Idempotentna: 1 raz czy 5 razy, stan na serwerze jest ten sam.' }] },
    { plik: 'q-kopia', pytania: [24, 60, 56, 59], svg: ['przeplyw', { title: 'Kiedy przeglądarka użyje kopii?',
      alt: 'Świeża kopia używana bez pytania. Po upływie max-age pytanie z ETag. 304: kopia aktualna. 200: nowa treść.',
      steps: [{ code: 'max-age=60', lines: ['do 60 s:', 'kopia bez pytania'], tone: 'ok' }, { code: 'pytanie', lines: ['If-None-Match:', '"v1"'], tone: 'net' }, { code: '304', lines: ['bez treści,', 'kopia aktualna'], tone: 'ok' }, { code: '200', lines: ['nowa treść', 'i ETag "v2"'], tone: 'host' }],
      note: 'Dwa ostatnie pola to dwie możliwe odpowiedzi. no-cache pomija pierwszy krok.' }] },
    { plik: 'q-ciasteczko', pytania: [43, 44, 45, 8], svg: ['warstwy', { title: 'Set-Cookie: sesja=x7f…; HttpOnly; Secure; SameSite=Lax',
      alt: 'Losowa wartość chroni przed zgadywaniem, HttpOnly przed skryptem, Secure przed podsłuchem, SameSite przed formularzem z obcej strony.',
      rows: [{ name: 'x7f… losowe', desc: 'nikt nie zgadnie numeru cudzej sesji', tag: 'zgadywanie', tone: 'net' }, { name: 'HttpOnly', desc: 'JavaScript nie odczyta ciasteczka', tag: 'zły skrypt', tone: 'vio' }, { name: 'Secure', desc: 'nie poleci przez zwykłe http', tag: 'podsłuch', tone: 'host' }, { name: 'SameSite=Lax', desc: 'nie dołączy się do POST z obcej strony', tag: 'CSRF', tone: 'ok' }], note: 'Po prawej: przed czym chroni dany element.' }] },
    { plik: 'q-posrednik', pytania: [27, 28, 29], svg: ['warstwy', { title: 'Przeglądarka → Nginx → aplikacja',
      alt: '500: wyjątek w aplikacji. 502: Nginx nie dostał poprawnej odpowiedzi. 503: brak możliwości obsługi. 504: aplikacja nie zdążyła.',
      rows: [{ name: '500', desc: 'aplikacja działa, ale rzuciła wyjątek', tag: 'log aplikacji', tone: 'no' }, { name: '502', desc: 'aplikacja nie działa albo odpowiada bzdurą', tag: 'czy żyje, port', tone: 'vio' }, { name: '503', desc: 'przeciążenie albo przerwa techniczna', tag: 'poczekaj', tone: 'host' }, { name: '504', desc: 'aplikacja liczy zbyt długo', tag: 'wolna baza?', tone: 'net' }], note: 'Po prawej: gdzie zacząć szukać.' }] },
    { plik: 'q-kopie-sesji', pytania: [53], svg: ['przeplyw', { title: 'Czemu mnie wylogowało?',
      alt: 'Logowanie trafia do kopii A, która zapisuje sesję. Następne żądanie trafia do kopii B, która jej nie zna i odpowiada 401.',
      steps: [{ code: 'logowanie', lines: ['trafia', 'do kopii A'], tone: 'net' }, { code: 'kopia A', lines: ['pamięta:', 'x7f to Ala'], tone: 'ok' }, { code: 'kliknięcie', lines: ['trafia', 'do kopii B'], tone: 'net' }, { code: 'kopia B', lines: ['x7f? nie znam,', '401'], tone: 'no' }],
      note: 'Wspólny magazyn sesji sprawia, że obie kopie wiedzą to samo.' }] },
  ],
};
