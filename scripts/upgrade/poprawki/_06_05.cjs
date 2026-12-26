// 06/05 HTTP recznie przez Socket
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.io.*;\nimport java.net.*;\nimport java.nio.charset.StandardCharsets;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
const IA = 'net.InetAddress', SS = 'net.ServerSocket', SO = 'net.Socket', ISA = 'net.InetSocketAddress', IOE = 'io.IOException', BR = 'io.BufferedReader', ISR = 'io.InputStreamReader', SC = 'nio.charset.StandardCharsets', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', TM = 'util.TreeMap', IST = 'io.InputStream', BAI = 'io.ByteArrayInputStream', BAO = 'io.ByteArrayOutputStream', EOF = 'io.EOFException', AI = 'util.concurrent.atomic.AtomicInteger';
const S_IMP = [IA, SS, SO, IOE, BR, ISR, SC, LI, AL];
const SERWER = `interface Site {
    String answer(List<String> request); // linie żądania aż do pustej
}

// serwer do ćwiczeń: czyta nagłówki, odsyła gotowy tekst i się rozłącza
static int startServer(Site site) throws IOException {
    ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
    Thread thread = new Thread(() -> {
        while (true) {
            try (Socket client = server.accept()) {
                BufferedReader in = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
                List<String> request = new ArrayList<>();
                String line;
                while ((line = in.readLine()) != null && !line.isEmpty()) request.add(line);
                client.getOutputStream().write(site.answer(request).getBytes(StandardCharsets.UTF_8));
            } catch (IOException e) {
                // klient zniknął, czekam na następnego
            }
        }
    });
    thread.setDaemon(true);
    thread.start();
    return server.getLocalPort();
}

static String page(String status, String body) {
    return "HTTP/1.1 " + status + "\\r\\nContent-Length: " + body.getBytes(StandardCharsets.UTF_8).length
            + "\\r\\nConnection: close\\r\\n\\r\\n" + body;
}

static String send(int port, String request) throws IOException {
    try (Socket socket = new Socket(InetAddress.getLoopbackAddress(), port)) {
        socket.setSoTimeout(3000);
        socket.getOutputStream().write(request.getBytes(StandardCharsets.UTF_8));
        return new String(socket.getInputStream().readAllBytes(), StandardCharsets.UTF_8); // serwer sam się rozłączy
    }
}

static String get(String path) {
    return "GET " + path + " HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n";
}

`;
const LINIA = `// czyta bajt po bajcie, więc nie zabierze początku treści
static String readLine(InputStream in) throws IOException {
    StringBuilder line = new StringBuilder();
    int b;
    while ((b = in.read()) != '\\n') {
        if (b == -1) throw new EOFException("urwana odpowiedź");
        if (b != '\\r') line.append((char) b);
    }
    return line.toString();
}

static Map<String, String> readHeaders(InputStream in) throws IOException {
    Map<String, String> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER); // nazwy bez względu na wielkość liter
    String line;
    while (!(line = readLine(in)).isEmpty()) {
        String[] parts = line.split(":", 2);
        headers.put(parts[0], parts[1].strip());
    }
    return headers;
}

`;
const L_IMP = [IST, IOE, EOF, MAP, TM];
const strumien = t => `new ByteArrayInputStream(${t}.getBytes(StandardCharsets.UTF_8))`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Co przeglądarka naprawdę wysyła do serwera? Kilka linii tekstu, które możesz napisać samodzielnie. Pobierzesz stronę zwykłym `Socket`. W pracy użyjesz gotowego klienta, ale po tej lekcji zrozumiesz, co on robi i co znaczą jego błędy.' },
    { naglowek: 'HTTP to „tylko tekst” nad TCP', nowyNaglowek: 'Pytanie i odpowiedź', tekst: 'Klient łączy się z portem 80 i wysyła **żądanie**: czego chce i kilka informacji. Serwer odsyła **odpowiedź**: numer wyniku, kilka informacji i treść. Treścią bywa strona, JSON albo zdjęcie. Nagłówki są zawsze tekstem.' },
    { naglowek: 'HTTP jako formularz zamówienia w ściśle określonym formacie', nowyNaglowek: 'Jak paczka z listem przewozowym', tekst: 'Na liście przewozowym jest: co, dla kogo, ile waży. Zawartość jest w środku. Kurier czyta tylko list. W HTTP listem są nagłówki, a paczką treść. Rozdziela je **pusta linia**.' },
    { naglowek: 'Minimalne zapytanie HTTP/1.1 GET', nowyNaglowek: 'Żądanie i odpowiedź z bliska', tekst: 'Obie wiadomości mają ten sam układ:', kod: '', grafika: { plik: 'co', svg: ['warstwy', { title: 'Z czego składa się wiadomość HTTP?',
      alt: 'Pierwsza linia: czego chcesz albo jaki wynik. Potem nagłówki, pusta linia i treść.',
      rows: [{ name: 'pierwsza linia', desc: 'GET /buty HTTP/1.1  albo  HTTP/1.1 200 OK', tag: 'co / wynik', tone: 'net' }, { name: 'nagłówki', desc: 'Host: sklep.pl,  Content-Length: 512', tag: 'nazwa: wartość', tone: 'vio' }, { name: 'pusta linia', desc: 'same znaki \\r\\n', tag: 'granica', tone: 'no' }, { name: 'treść', desc: 'strona, JSON, zdjęcie albo nic', tag: 'bajty', tone: 'ok' }], note: 'Każda linia nad treścią kończy się \\r\\n.' }] } },
    { naglowek: 'Ręczne zbudowanie i wysłanie zapytania HTTP', nowyNaglowek: 'Praktyka: żądanie', tekst: 'Najmniejsze poprawne żądanie to trzy linie i pusta:', kod: `String request = "GET / HTTP/1.1\\r\\n"
        + "Host: example.com\\r\\n"     // jeden serwer ma wiele stron, powiedz, o którą chodzi
        + "Connection: close\\r\\n"     // po odpowiedzi się rozłącz
        + "\\r\\n";                     // koniec nagłówków

try (Socket socket = new Socket()) {
    socket.connect(new InetSocketAddress("example.com", 80), 3000);
    socket.setSoTimeout(3000);
    socket.getOutputStream().write(request.getBytes(UTF_8));
}` },
    { naglowek: 'Odczyt surowej odpowiedzi HTTP', nowyNaglowek: 'Praktyka: odpowiedź', tekst: 'Przy `Connection: close` można czytać do końca, a potem podzielić na pustej linii:', kod: `byte[] all = socket.getInputStream().readAllBytes();
String text = new String(all, UTF_8);

int border = text.indexOf("\\r\\n\\r\\n");
String head = text.substring(0, border);
String body = text.substring(border + 4);

String[] lines = head.split("\\r\\n");
int status = Integer.parseInt(lines[0].split(" ")[1]); // "HTTP/1.1 200 OK" daje 200` },
    { naglowek: 'Jak przeanalizować surową odpowiedź HTTP', nowyNaglowek: 'Ile bajtów ma treść?', tekst: 'Gdy połączenie zostaje otwarte, koniec trzeba poznać inaczej:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Gdzie kończy się treść?',
      alt: 'HEAD, 204 i 304 nie mają treści. chunked: porcje aż do zera. Content-Length: tyle bajtów. Inaczej: do rozłączenia.',
      rows: [{ name: '1. HEAD, 204, 304', desc: 'treści nie ma wcale', tag: '0 bajtów', tone: 'net' }, { name: '2. chunked', desc: 'porcje z długością, ostatnia ma 0', tag: 'do porcji 0', tone: 'vio' }, { name: '3. Content-Length', desc: 'dokładnie tyle bajtów (nie znaków)', tag: 'np. 512', tone: 'ok' }, { name: '4. nic z tego', desc: 'czytaj, aż serwer się rozłączy', tag: 'do −1', tone: 'host' }], note: 'Sprawdzaj w tej kolejności. Pierwszy pasujący wiersz wygrywa.' }] } },
    { naglowek: 'Budowa odpowiedzi HTTP', nowyNaglowek: 'Treść w porcjach (chunked)', tekst: 'Serwer często nie zna długości z góry. Wysyła wtedy porcje: długość **szesnastkowo**, `\\r\\n`, dane, `\\r\\n`. Koniec to porcja `0`. Jeśli w środku strony widzisz dziwne `241` albo `1f4`, ktoś zapomniał rozpakować porcje.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- `curl -v` pokazuje dokładnie te linie.\n- Zakładka „Sieć” w przeglądarce.\n- Błąd 400 z powodu złego nagłówka.\n- Pobieranie, które urywa się w połowie.\n- Testy własnego serwera, gdy trzeba wysłać coś celowo popsutego.' },
    { naglowek: 'Pułapka: użycie \\n zamiast \\r\\n', nowyNaglowek: 'Pułapki', tekst: '- Brak pustej linii: serwer czeka na dalsze nagłówki.\n- Samo `\\n`: jedne serwery wybaczą, inne nie.\n- `Content-Length` liczony w znakach: „żółw” to 7 bajtów, nie 4.\n- Nazwy nagłówków mogą być małymi literami: `content-length`.\n- Zdjęcie czytane jako tekst jest zepsute.' },
    { naglowek: 'Zapytanie z niepoprawnym separatorem linii', nowyNaglowek: 'Źle: cztery błędy w żądaniu', tekst: 'Każdy z nich widać dopiero po stronie serwera:', kod: `String body = "imię=Żaneta";
String request = "POST /klienci HTTP/1.1\\n"       // brak \\r
        + "Content-Length: " + body.length() + "\\n" // znaki zamiast bajtów, brak Host
        + body;                                     // brak pustej linii` },
    { naglowek: 'Naprawa: konsekwentne \\r\\n zgodnie ze specyfikacją', nowyNaglowek: 'Dobrze: długość z bajtów', tekst: 'Najpierw zamień treść na bajty, potem policz i wyślij nagłówki:', kod: `byte[] body = "imię=Żaneta".getBytes(UTF_8);
String head = "POST /klienci HTTP/1.1\\r\\n"
        + "Host: sklep.pl\\r\\n"
        + "Content-Type: text/plain; charset=utf-8\\r\\n"
        + "Content-Length: " + body.length + "\\r\\n"
        + "Connection: close\\r\\n"
        + "\\r\\n";
out.write(head.getBytes(US_ASCII));
out.write(body);
out.flush();` },
    { naglowek: 'Kiedy pisać HTTP ręcznie, a kiedy użyć gotowego klienta', nowyNaglowek: 'Pisać ręcznie?', tekst: '- Do nauki i sprawdzania własnego serwera: tak.\n- W prawdziwym programie: `HttpClient`.\n- Gotowy klient zna HTTPS, porcje, przekierowania, kompresję i ponowne użycie połączeń.\n- HTTP/2 i HTTP/3 nie są już tekstem. Znaczenie nagłówków i kodów zostało to samo.' },
    { naglowek: 'Podsumowanie', tekst: 'Wiadomość HTTP/1.1 to pierwsza linia, nagłówki, pusta linia i treść. Linie kończy `\\r\\n`. `Host` jest obowiązkowy. Koniec treści wyznaczają porcje, `Content-Length` albo rozłączenie. Treść to bajty, a kodowanie podaje `Content-Type`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zbuduj żądanie GET dla example.com i ścieżki „/”. Wypisz je tak, by było widać znaki \\r\\n. Sprawdź, że kończy się pustą linią.', hint: 'replace("\\r\\n", "\\\\r\\\\n" i nowa linia). Koniec nagłówków to \\r\\n\\r\\n.', solution: `static String request(String host, String path) {
    return "GET " + path + " HTTP/1.1\\r\\n"
            + "Host: " + host + "\\r\\n"
            + "Connection: close\\r\\n"
            + "\\r\\n";
}

` + main(`String request = request("example.com", "/");
System.out.print(request.replace("\\r\\n", "[CR LF]\\n"));
System.out.println("pusta linia na końcu: " + request.endsWith("\\r\\n\\r\\n")); // true`, '') },
    2: { prompt: 'Wyślij to żądanie do prawdziwego example.com na port 80. Wypisz linię z wynikiem i nagłówek Content-Type. Bez internetu program ma się spokojnie skończyć.', hint: 'Limity 3 s. Czytaj linie, aż trafisz na pustą.', solution: imp(SO, ISA, IOE, BR, ISR, SC) + main(`String request = "GET / HTTP/1.1\\r\\nHost: example.com\\r\\nConnection: close\\r\\n\\r\\n";
try (Socket socket = new Socket()) {
    socket.connect(new InetSocketAddress("example.com", 80), 3000);
    socket.setSoTimeout(3000);
    socket.getOutputStream().write(request.getBytes(StandardCharsets.UTF_8));
    BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
    System.out.println(in.readLine()); // zwykle HTTP/1.1 200 OK
    String line;
    while ((line = in.readLine()) != null && !line.isEmpty()) {
        if (line.toLowerCase().startsWith("content-type:")) System.out.println(line);
    }
} catch (IOException | IllegalArgumentException e) {
    System.out.println("nie udało się: " + e.getClass().getSimpleName());
}`, '') },
    3: { prompt: 'Uruchom mały serwer na swoim komputerze i pobierz z niego stronę „/”. Wypisz całą odpowiedź razem z nagłówkami.', hint: 'Serwer czyta linie do pustej, odsyła tekst i zamyka gniazdo.', solution: imp(...S_IMP) + SERWER + main(`int port = startServer(request -> page("200 OK", "<h1>Cześć</h1>"));
System.out.println(send(port, get("/")));
// HTTP/1.1 200 OK
// Content-Length: 16
// Connection: close
//
// <h1>Cześć</h1>`) },
    4: { prompt: 'Serwer zna strony „/” i „/buty”. Dla innych odsyła 404. Pobierz trzy ścieżki i wypisz tylko pierwszą linię oraz treść.', hint: 'Ścieżka to drugie słowo pierwszej linii żądania.', solution: imp(...S_IMP, MAP) + SERWER + main(`Map<String, String> pages = Map.of("/", "strona główna", "/buty", "lista butów");
int port = startServer(request -> {
    String path = request.get(0).split(" ")[1];
    String body = pages.get(path);
    return body == null ? page("404 Not Found", "nie ma " + path) : page("200 OK", body);
});
for (String path : List.of("/", "/buty", "/czapki")) {
    String response = send(port, get(path));
    String firstLine = response.substring(0, response.indexOf("\\r\\n"));
    String body = response.substring(response.indexOf("\\r\\n\\r\\n") + 4);
    System.out.println(firstLine + " | " + body);
}
// HTTP/1.1 200 OK | strona główna … HTTP/1.1 404 Not Found | nie ma /czapki`) },
    5: { prompt: 'Napisz status(linia) dla „HTTP/1.1 200 OK”, „HTTP/1.1 404 Not Found” i „HTTP/1.1 204”. Popsute linie mają dać zrozumiały wyjątek.', hint: 'Wzorzec: HTTP/, wersja, spacja, trzy cyfry. Opisu może nie być.', solution: imp('util.regex.Matcher', 'util.regex.Pattern') + `static final Pattern LINE = Pattern.compile("HTTP/\\\\d\\\\.\\\\d (\\\\d{3})( .*)?");

static int status(String line) {
    Matcher matcher = LINE.matcher(line);
    if (!matcher.matches()) throw new IllegalArgumentException("to nie odpowiedź HTTP: " + line);
    return Integer.parseInt(matcher.group(1));
}

` + main(`for (String line : new String[]{"HTTP/1.1 200 OK", "HTTP/1.1 404 Not Found", "HTTP/1.1 204", "SSH-2.0-OpenSSH", "HTTP/1.1 OK"}) {
    try {
        System.out.println(status(line)); // 200, 404, 204
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // np. gdy na tym porcie działa inny program
    }
}`, '') },
    6: { prompt: 'Wczytaj nagłówki do mapy, w której „content-length” i „Content-Length” to to samo. Dwa nagłówki Set-Cookie zachowaj oba.', hint: 'TreeMap z String.CASE_INSENSITIVE_ORDER i lista wartości.', solution: imp(LI, AL, MAP, TM) + `static Map<String, List<String>> headers(String head) {
    Map<String, List<String>> result = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
    for (String line : head.split("\\r\\n")) {
        int colon = line.indexOf(':');
        if (colon < 1) continue; // np. pierwsza linia z wynikiem
        result.computeIfAbsent(line.substring(0, colon), key -> new ArrayList<>())
                .add(line.substring(colon + 1).strip());
    }
    return result;
}

` + main(`Map<String, List<String>> headers = headers("HTTP/1.1 200 OK\\r\\ncontent-length: 512\\r\\n"
        + "Date: Sat, 26 Dec 2026 13:26:13 GMT\\r\\nSet-Cookie: id=7\\r\\nset-cookie: jezyk=pl");
System.out.println(headers.get("Content-Length")); // [512]
System.out.println(headers.get("DATE")); // [Sat, 26 Dec 2026 13:26:13 GMT], z całą godziną
System.out.println(headers.get("Set-Cookie")); // [id=7, jezyk=pl]
System.out.println(headers.get("Location")); // null`, '') },
    7: { prompt: 'Rozdziel nagłówki i treść, gdy w samej treści też są puste linie. Obsłuż odpowiedź bez treści i bez granicy.', hint: 'Granicą jest pierwsze \\r\\n\\r\\n. Dodaj 4, by ją pominąć.', solution: `static String body(String response) {
    int border = response.indexOf("\\r\\n\\r\\n");
    if (border == -1) throw new IllegalArgumentException("nagłówki się nie skończyły");
    return response.substring(border + 4);
}

` + main(`String full = "HTTP/1.1 200 OK\\r\\nServer: x\\r\\n\\r\\npierwszy\\r\\n\\r\\ndrugi";
System.out.println(body(full).replace("\\r\\n", "|")); // pierwszy||drugi, cała treść
System.out.println("[" + body("HTTP/1.1 204 No Content\\r\\n\\r\\n") + "]"); // []
try {
    body("HTTP/1.1 200 OK\\r\\nServer: x\\r\\n");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // nagłówki się nie skończyły
}`, '') },
    8: { prompt: 'Dodaj do żądania własne nagłówki: User-Agent i Accept-Language: pl. Serwer ma odpowiedzieć po polsku lub angielsku zależnie od nagłówka.', hint: 'Mapa nagłówków i pętla. Porównuj nazwy bez wielkości liter.', solution: imp(...S_IMP, MAP, 'util.LinkedHashMap', 'util.Locale') + SERWER + `static String request(String path, Map<String, String> extra) {
    StringBuilder text = new StringBuilder("GET " + path + " HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n");
    extra.forEach((name, value) -> text.append(name).append(": ").append(value).append("\\r\\n"));
    return text.append("\\r\\n").toString();
}

` + main(`int port = startServer(request -> {
    boolean polish = request.stream()
            .map(line -> line.toLowerCase(Locale.ROOT))
            .anyMatch(line -> line.startsWith("accept-language:") && line.contains("pl"));
    return page("200 OK", polish ? "Dzień dobry" : "Hello");
});
Map<String, String> headers = new LinkedHashMap<>();
headers.put("User-Agent", "JavaQuest/1.0");
headers.put("Accept-Language", "pl");
for (String response : List.of(send(port, request("/", headers)), send(port, request("/", Map.of())))) {
    System.out.println(response.substring(response.indexOf("\\r\\n\\r\\n") + 4)); // Dzień dobry, Hello
}`) },
    9: { prompt: 'Napisz advice(kod): co ma zrobić program dla 200, 301, 404, 429, 503 i 700? Zwróć: „użyj treści”, „idź pod nowy adres”, „popraw żądanie”, „spróbuj później”.', hint: 'Najpierw 429, bo to wyjątek w grupie 4xx. Potem kod / 100.', solution: `static String advice(int status) {
    if (status == 429) return "spróbuj później"; // za dużo pytań
    return switch (status / 100) {
        case 2 -> "użyj treści";
        case 3 -> "idź pod nowy adres";
        case 4 -> "popraw żądanie";
        case 5 -> "spróbuj później";
        default -> throw new IllegalArgumentException("nieznany kod " + status);
    };
}

` + main(`for (int status : new int[]{200, 301, 404, 429, 503, 700}) {
    try {
        System.out.println(status + ": " + advice(status));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage()); // nieznany kod 700
    }
}
// Wyjątkiem w grupie 3xx jest 304: nic się nie zmieniło, użyj zapamiętanej kopii.`, '') },
    10: { prompt: 'Jeden serwer obsługuje sklep.test i blog.test. Wybierz stronę po nagłówku Host. Brak nagłówka ma dać 400, a nieznana nazwa 404.', hint: 'Adres IP obu stron jest ten sam. Różni je tylko Host.', solution: imp(...S_IMP, MAP) + SERWER + main(`Map<String, String> sites = Map.of("sklep.test", "Buty i czapki", "blog.test", "Mój blog");
int port = startServer(request -> {
    String host = null;
    for (String line : request) {
        if (line.toLowerCase().startsWith("host:")) host = line.substring(5).strip().split(":")[0]; // bez portu
    }
    if (host == null) return page("400 Bad Request", "brak Host");
    return sites.containsKey(host) ? page("200 OK", sites.get(host)) : page("404 Not Found", "nie znam " + host);
});
for (String header : List.of("Host: sklep.test\\r\\n", "host: blog.test:8080\\r\\n", "Host: inny.test\\r\\n", "")) {
    String response = send(port, "GET / HTTP/1.1\\r\\n" + header + "Connection: close\\r\\n\\r\\n");
    System.out.println(response.substring(9, 12) + " " + response.substring(response.indexOf("\\r\\n\\r\\n") + 4));
}
// 200 Buty i czapki, 200 Mój blog, 404 nie znam inny.test, 400 brak Host`) },
    11: { prompt: 'Obsłuż w serwerze GET i HEAD. Dla HEAD odeślij te same nagłówki, ale bez treści. Innym metodom odpowiedz 405 z nagłówkiem Allow.', hint: 'Content-Length przy HEAD mówi, ile miałaby treść.', solution: imp(...S_IMP) + SERWER + main(`int port = startServer(request -> {
    String full = page("200 OK", "długa treść strony");
    return switch (request.get(0).split(" ")[0]) {
        case "GET" -> full;
        case "HEAD" -> full.substring(0, full.indexOf("\\r\\n\\r\\n") + 4);
        default -> "HTTP/1.1 405 Method Not Allowed\\r\\nAllow: GET, HEAD\\r\\nContent-Length: 0\\r\\n\\r\\n";
    };
});
for (String method : List.of("GET", "HEAD", "DELETE")) {
    String response = send(port, method + " / HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n");
    int border = response.indexOf("\\r\\n\\r\\n");
    System.out.println(method + ": " + response.substring(0, border).replace("\\r\\n", ", "));
    System.out.println("  treść: [" + response.substring(border + 4) + "]");
}`) },
    12: { prompt: 'Odczytaj kodowanie z Content-Type: „text/html; charset=ISO-8859-2”, „application/json” i „text/plain; charset="utf-8"”. Domyślnie UTF-8. Odczytaj nim bajty słowa „Łódź”.', hint: 'Podziel po średniku, usuń cudzysłowy, Charset.forName().', solution: imp('nio.charset.Charset', SC) + `static Charset charset(String contentType) {
    for (String part : contentType.split(";")) {
        String text = part.strip();
        if (text.toLowerCase().startsWith("charset=")) {
            return Charset.forName(text.substring(8).replace("\\"", ""));
        }
    }
    return StandardCharsets.UTF_8;
}

` + main(`for (String type : new String[]{"text/html; charset=ISO-8859-2", "application/json", "text/plain; charset=\\"utf-8\\""}) {
    System.out.println(type + " -> " + charset(type));
}
byte[] body = "Łódź".getBytes("ISO-8859-2"); // tyle przysłał serwer: 4 bajty
System.out.println(new String(body, charset("text/html; charset=ISO-8859-2"))); // Łódź
System.out.println(new String(body, StandardCharsets.UTF_8).equals("Łódź")); // false, zgadywanie psuje litery`) },
    13: { prompt: 'Pobierz trzy strony jednym połączeniem. Koniec każdej treści wyznacza Content-Length. Policz, ile razy serwer przyjął połączenie.', hint: 'Czytaj linie bezpośrednio z InputStream, a treść przez readNBytes(długość).', solution: imp(SO, SS, IA, SC, AI, 'io.OutputStream', ...L_IMP) + LINIA + `static void serve(Socket client) {
    try (client) {
        InputStream in = client.getInputStream();
        while (true) {
            String path = readLine(in).split(" ")[1]; // koniec połączenia da EOFException
            readHeaders(in);
            byte[] body = ("strona " + path).getBytes(StandardCharsets.UTF_8);
            OutputStream out = client.getOutputStream();
            out.write(("HTTP/1.1 200 OK\\r\\nContent-Length: " + body.length + "\\r\\n\\r\\n").getBytes(StandardCharsets.UTF_8));
            out.write(body);
        }
    } catch (IOException e) {
        // klient skończył
    }
}

` + main(`AtomicInteger connections = new AtomicInteger();
try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    Thread thread = new Thread(() -> {
        try {
            while (true) {
                Socket client = server.accept();
                connections.incrementAndGet();
                serve(client);
            }
        } catch (IOException e) {
            // serwer zamknięty
        }
    });
    thread.start();
    try (Socket socket = new Socket(server.getInetAddress(), server.getLocalPort())) {
        socket.setSoTimeout(3000);
        InputStream in = socket.getInputStream();
        for (String path : new String[]{"/a", "/buty", "/żółw"}) {
            socket.getOutputStream().write(("GET " + path + " HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n").getBytes(StandardCharsets.UTF_8));
            String first = readLine(in);
            int length = Integer.parseInt(readHeaders(in).get("Content-Length"));
            System.out.println(first + ", bajtów " + length + ", wczytano " + in.readNBytes(length).length);
        }
    }
}
System.out.println("połączeń: " + connections.get()); // 1`, 'IOException') },
    14: { prompt: 'Wyślij POST z treścią „żółw”. Serwer ma przeczytać tyle bajtów, ile mówi Content-Length, i odesłać tekst. Pokaż, co dostanie przy długości liczonej w znakach.', hint: '„żółw” to 4 znaki i 7 bajtów.', solution: imp(SO, SS, IA, SC, ...L_IMP) + LINIA + `static String receive(String text, int declaredLength) throws IOException {
    try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
         Socket client = new Socket(server.getInetAddress(), server.getLocalPort());
         Socket service = server.accept()) {
        client.getOutputStream().write(("POST /zwierze HTTP/1.1\\r\\nHost: localhost\\r\\nContent-Length: "
                + declaredLength + "\\r\\n\\r\\n" + text).getBytes(StandardCharsets.UTF_8));

        InputStream in = service.getInputStream(); // strona serwera
        readLine(in);
        int length = Integer.parseInt(readHeaders(in).get("Content-Length"));
        return new String(in.readNBytes(length), StandardCharsets.UTF_8);
    }
}

` + main(`String text = "żółw";
System.out.println(receive(text, text.getBytes(StandardCharsets.UTF_8).length)); // żółw
System.out.println(receive(text, text.length())); // żó, dwie litery przepadły
// Przy długości większej niż prawdziwa serwer czekałby na bajty, które nie przyjdą.`, 'IOException') },
    15: { prompt: 'Rozpakuj treść wysłaną w porcjach: „4”, „Java”, „a”, „Quest żó”, „0”. Długości są szesnastkowe i liczone w bajtach.', hint: 'Integer.parseInt(linia, 16). Po każdej porcji jest jeszcze \\r\\n.', solution: imp(BAI, BAO, SC, ...L_IMP) + LINIA + `static byte[] readChunks(InputStream in) throws IOException {
    ByteArrayOutputStream body = new ByteArrayOutputStream();
    while (true) {
        String size = readLine(in).split(";")[0].strip(); // po średniku mogą być dodatki
        int length = Integer.parseInt(size, 16);
        if (length == 0) {
            readHeaders(in); // końcowe nagłówki, zwykle sama pusta linia
            return body.toByteArray();
        }
        byte[] chunk = in.readNBytes(length);
        if (chunk.length < length) throw new EOFException("urwana porcja");
        body.write(chunk);
        readLine(in); // \\r\\n po porcji
    }
}

` + main(`String raw = "4\\r\\nJava\\r\\na\\r\\nQuest żó\\r\\n0\\r\\n\\r\\n"; // a szesnastkowo to 10
byte[] body = readChunks(new ByteArrayInputStream(raw.getBytes(StandardCharsets.UTF_8)));
System.out.println(new String(body, StandardCharsets.UTF_8)); // JavaQuest żó
System.out.println("bajtów " + body.length); // 14, znaków 12
try {
    readChunks(new ByteArrayInputStream("ff\\r\\nza mało".getBytes(StandardCharsets.UTF_8)));
} catch (EOFException e) {
    System.out.println(e.getMessage()); // urwana porcja
}`, 'IOException') },
    16: { prompt: 'Serwer zapowiada 100 bajtów, a wysyła 40 i się rozłącza. Wykryj urwane pobieranie i nie zapisuj połowy pliku.', hint: 'readNBytes(100) odda mniej, gdy strumień się skończy. Porównaj długości.', solution: imp(BAI, SC, ...L_IMP) + LINIA + `static byte[] download(InputStream in) throws IOException {
    readLine(in);
    int expected = Integer.parseInt(readHeaders(in).get("Content-Length"));
    byte[] body = in.readNBytes(expected);
    if (body.length != expected) throw new EOFException("przyszło " + body.length + " z " + expected);
    return body;
}

static InputStream answer(int declared, int real) { // zamiast gniazda
    String text = "HTTP/1.1 200 OK\\r\\nContent-Length: " + declared + "\\r\\n\\r\\n" + "x".repeat(real);
    return new ByteArrayInputStream(text.getBytes(StandardCharsets.UTF_8));
}

` + main(`System.out.println("cały plik: " + download(answer(100, 100)).length); // 100
try {
    download(answer(100, 40));
} catch (EOFException e) {
    System.out.println("nie zapisuję, " + e.getMessage()); // przyszło 40 z 100
}
// Kod 200 przyszedł na początku. O tym, że reszta dotarła, jeszcze nic nie mówił.`, 'IOException') },
    17: { prompt: 'Pokaż rozmowę tak jak curl -v: linie wysłane z „> ”, odebrane z „< ”, a zamiast treści jej rozmiar. Ukryj wartość nagłówka Authorization.', hint: 'Podziel nagłówki po \\r\\n. Hasła i tokeny nie mogą trafić do logu.', solution: imp(...S_IMP) + SERWER + `static void show(String prefix, String message) {
    int border = message.indexOf("\\r\\n\\r\\n");
    for (String line : message.substring(0, border).split("\\r\\n")) {
        boolean secret = line.toLowerCase().startsWith("authorization:");
        System.out.println(prefix + (secret ? "Authorization: ***" : line));
    }
    int bytes = message.substring(border + 4).getBytes(StandardCharsets.UTF_8).length;
    if (bytes > 0) System.out.println(prefix + "[treść, bajtów " + bytes + "]");
}

` + main(`int port = startServer(request -> page("200 OK", "Twoje zamówienia"));
String request = "GET /zamowienia HTTP/1.1\\r\\nHost: localhost\\r\\nAuthorization: Bearer tajny-token\\r\\n\\r\\n";
show("> ", request);
show("< ", send(port, request));
// > GET /zamowienia HTTP/1.1 … > Authorization: ***
// < HTTP/1.1 200 OK … < [treść, bajtów 17]`) },
    18: { prompt: 'Zbuduj ścieżkę /szukaj z pytaniem „czarne buty & czapki” i miastem „Łódź”. Pokaż, co zepsuje brak kodowania. Rozkoduj po stronie serwera.', hint: 'URLEncoder.encode(wartość, UTF_8). Znak & rozdziela pola, więc w wartości musi być %26.', solution: imp('net.URLDecoder', 'net.URLEncoder', SC, MAP, 'util.LinkedHashMap') + `static String query(Map<String, String> values) {
    StringBuilder text = new StringBuilder();
    values.forEach((name, value) -> text.append(text.isEmpty() ? "?" : "&").append(name).append("=")
            .append(URLEncoder.encode(value, StandardCharsets.UTF_8)));
    return text.toString();
}

static Map<String, String> parse(String path) {
    Map<String, String> result = new LinkedHashMap<>();
    int mark = path.indexOf('?');
    if (mark == -1) return result;
    for (String pair : path.substring(mark + 1).split("&")) { // najpierw podziel, potem rozkoduj
        String[] parts = pair.split("=", 2);
        result.put(parts[0], parts.length == 2 ? URLDecoder.decode(parts[1], StandardCharsets.UTF_8) : "");
    }
    return result;
}

` + main(`Map<String, String> values = new LinkedHashMap<>();
values.put("q", "czarne buty & czapki");
values.put("miasto", "Łódź");
String path = "/szukaj" + query(values);
System.out.println(path); // /szukaj?q=czarne+buty+%26+czapki&miasto=%C5%81%C3%B3d%C5%BA
System.out.println(parse(path)); // {q=czarne buty & czapki, miasto=Łódź}
System.out.println(parse("/szukaj?q=czarne buty & czapki")); // {q=czarne buty ,  czapki=}, zepsute`, '') },
    19: { prompt: 'Spakuj treść w gzip, wyślij z nagłówkiem Content-Encoding: gzip i rozpakuj u klienta tylko wtedy, gdy ten nagłówek jest. Porównaj rozmiary.', hint: 'GZIPOutputStream i GZIPInputStream. Content-Length to rozmiar po spakowaniu.', solution: imp(BAI, BAO, SC, 'util.zip.GZIPInputStream', 'util.zip.GZIPOutputStream', ...L_IMP) + LINIA + `static byte[] response(byte[] body, boolean packed) throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    out.write(("HTTP/1.1 200 OK\\r\\n" + (packed ? "Content-Encoding: gzip\\r\\n" : "")
            + "Content-Length: " + body.length + "\\r\\n\\r\\n").getBytes(StandardCharsets.UTF_8));
    out.write(body);
    return out.toByteArray();
}

static byte[] gzip(byte[] data) throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    try (GZIPOutputStream zip = new GZIPOutputStream(out)) {
        zip.write(data);
    }
    return out.toByteArray();
}

static byte[] read(InputStream in) throws IOException {
    readLine(in);
    Map<String, String> headers = readHeaders(in);
    byte[] body = in.readNBytes(Integer.parseInt(headers.get("Content-Length")));
    if (!"gzip".equals(headers.get("Content-Encoding"))) return body;
    return new GZIPInputStream(new ByteArrayInputStream(body)).readAllBytes();
}

` + main(`byte[] html = "<li>buty</li>".repeat(1000).getBytes(StandardCharsets.UTF_8);
byte[] packed = gzip(html);
System.out.println("przed " + html.length + ", po mniej niż 1000: " + (packed.length < 1000)); // 13000, true
System.out.println(read(new ByteArrayInputStream(response(packed, true))).length); // 13000
System.out.println(read(new ByteArrayInputStream(response(html, false))).length); // 13000
// Klient pokazuje, że umie rozpakować, nagłówkiem Accept-Encoding: gzip.`, 'IOException') },
    20: { prompt: 'Pobierz „zdjęcie”: 1000 losowych bajtów. Porównaj odczyt jako bajty z odczytem jako tekst UTF-8 zamieniony z powrotem na bajty.', hint: 'Arrays.equals(). Bajty, które nie są poprawnym tekstem, zamieniają się w znak �.', solution: imp(SC, 'util.Arrays', 'util.Random') + main(`byte[] photo = new byte[1000];
new Random(5).nextBytes(photo);

byte[] asBytes = photo.clone(); // tak odda InputStream.readNBytes()
byte[] asText = new String(photo, StandardCharsets.UTF_8).getBytes(StandardCharsets.UTF_8);

System.out.println("bajty: " + Arrays.equals(photo, asBytes)); // true
System.out.println("przez tekst: " + Arrays.equals(photo, asText)); // false
System.out.println("zmienił się rozmiar: " + (asText.length != photo.length)); // true
// Dlatego BufferedReader nadaje się do nagłówków i stron, a nie do zdjęć i plików ZIP.`, '') },
    21: { prompt: 'Wartość nagłówka pochodzi od użytkownika: „Ala\\r\\nX-Admin: true”. Pokaż, że bez sprawdzenia powstaje dodatkowy nagłówek. Napisz bezpieczne header().', hint: 'Odrzuć \\r i \\n w wartości, a w nazwie dopuść tylko litery, cyfry i kreskę.', solution: `static String unsafeHeader(String name, String value) {
    return name + ": " + value + "\\r\\n";
}

static String header(String name, String value) {
    if (!name.matches("[A-Za-z0-9-]+")) throw new IllegalArgumentException("zła nazwa nagłówka");
    if (value.indexOf('\\r') != -1 || value.indexOf('\\n') != -1) {
        throw new IllegalArgumentException("koniec linii w wartości");
    }
    return name + ": " + value + "\\r\\n";
}

` + main(`String evil = "Ala\\r\\nX-Admin: true";
System.out.println("nagłówków zamiast jednego: " + unsafeHeader("X-User", evil).split("\\r\\n").length); // 2
System.out.print(header("X-User", "Ala")); // X-User: Ala
try {
    header("X-User", evil);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // koniec linii w wartości
}
// Tak samo sprawdza HttpClient: zgłosi IllegalArgumentException.`, '') },
    22: { prompt: 'Pobieranie urwało się po 6 z 16 bajtów. Poproś serwer tylko o resztę nagłówkiem Range i złóż całość. Obsłuż serwer, który Range pomija.', hint: 'Range: bytes=6-. Kod 206 to część, a 200 to cały plik od nowa.', solution: imp(...S_IMP) + SERWER + `static final String FILE = "0123456789ABCDEF";

static String resume(int port, String have) throws IOException {
    String response = send(port, "GET /plik HTTP/1.1\\r\\nHost: localhost\\r\\nRange: bytes=" + have.length() + "-\\r\\n\\r\\n");
    String body = response.substring(response.indexOf("\\r\\n\\r\\n") + 4);
    return response.startsWith("HTTP/1.1 206") ? have + body : body; // 200: przyszło wszystko
}

` + main(`int modern = startServer(request -> {
    for (String line : request) {
        if (line.startsWith("Range: bytes=")) {
            int from = Integer.parseInt(line.substring(13, line.length() - 1));
            return page("206 Partial Content", FILE.substring(from));
        }
    }
    return page("200 OK", FILE);
});
int simple = startServer(request -> page("200 OK", FILE));
System.out.println(resume(modern, "012345")); // 0123456789ABCDEF
System.out.println(resume(simple, "012345")); // 0123456789ABCDEF, a nie 0123450123…`) },
    23: { prompt: 'Rozbierz pierwszą linię żądania na metodę, ścieżkę, pytanie i wersję. Popsute linie zgłoś. Sprawdź „GET /szukaj?q=java HTTP/1.1”, „GET /” i „get / HTTP/1.1”.', hint: 'Trzy części rozdzielone jedną spacją. Metody piszemy wielkimi literami.', solution: `record RequestLine(String method, String path, String query, String version) {
    static RequestLine parse(String line) {
        String[] parts = line.split(" ", -1);
        if (parts.length != 3 || !parts[0].matches("[A-Z]+") || !parts[1].startsWith("/")
                || !parts[2].matches("HTTP/1\\\\.[01]")) {
            throw new IllegalArgumentException("400: " + line);
        }
        int mark = parts[1].indexOf('?');
        return mark == -1
                ? new RequestLine(parts[0], parts[1], "", parts[2])
                : new RequestLine(parts[0], parts[1].substring(0, mark), parts[1].substring(mark + 1), parts[2]);
    }
}

` + main(`for (String line : new String[]{"GET /szukaj?q=java HTTP/1.1", "POST /klienci HTTP/1.1", "GET /", "get / HTTP/1.1", ""}) {
    try {
        System.out.println(RequestLine.parse(line));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
// RequestLine[method=GET, path=/szukaj, query=q=java, version=HTTP/1.1], potem POST i trzy razy 400`, '') },
    24: { prompt: 'Zły klient wysyła nagłówki bez końca. Ogranicz czytanie do 20 linii po najwyżej 200 znaków i zgłoś kod 431.', hint: 'Licz znaki w trakcie czytania, a nie po wczytaniu całej linii.', solution: imp(IST, BAI, IOE, SC, LI, AL) + `static class TooLarge extends IOException {
    TooLarge() {
        super("431 Request Header Fields Too Large");
    }
}

static List<String> readHead(InputStream in) throws IOException {
    List<String> lines = new ArrayList<>();
    StringBuilder line = new StringBuilder();
    int b;
    while ((b = in.read()) != -1) {
        if (b == '\\n') {
            if (line.isEmpty()) return lines;
            if (lines.size() == 20) throw new TooLarge();
            lines.add(line.toString());
            line.setLength(0);
        } else if (b != '\\r') {
            if (line.length() == 200) throw new TooLarge();
            line.append((char) b);
        }
    }
    throw new IOException("klient się rozłączył");
}

static void test(String name, String text) {
    try {
        System.out.println(name + ": linii " + readHead(new ByteArrayInputStream(text.getBytes(StandardCharsets.UTF_8))).size());
    } catch (IOException e) {
        System.out.println(name + ": " + e.getMessage());
    }
}

` + main(`test("zwykły", "GET / HTTP/1.1\\r\\nHost: a.pl\\r\\n\\r\\n"); // linii 2
test("dużo linii", "X: 1\\r\\n".repeat(100_000)); // 431…
test("długa linia", "X: " + "a".repeat(1_000_000)); // 431…
test("urwany", "GET / HTTP/1.1\\r\\n"); // klient się rozłączył`, '') },
    25: { prompt: 'Serwer daje stronie znacznik ETag. Klient zapamiętuje treść i pyta z If-None-Match. Gdy nic się nie zmieniło, serwer odsyła 304 bez treści. Policz wysłane bajty treści.', hint: 'Znacznik to np. hashCode() treści w cudzysłowie.', solution: imp(...S_IMP, AI) + SERWER + `static class Browser {
    private final int port;
    private String etag = "", copy = "";

    Browser(int port) {
        this.port = port;
    }

    String open() throws IOException {
        String response = send(port, "GET / HTTP/1.1\\r\\nHost: localhost\\r\\nIf-None-Match: " + etag + "\\r\\n\\r\\n");
        if (response.startsWith("HTTP/1.1 304")) return copy + " (z kopii)";
        int start = response.indexOf("ETag: ") + 6;
        etag = response.substring(start, response.indexOf("\\r\\n", start));
        copy = response.substring(response.indexOf("\\r\\n\\r\\n") + 4);
        return copy;
    }
}

` + main(`String[] content = {"cennik v1"};
AtomicInteger sent = new AtomicInteger();
int port = startServer(request -> {
    String etag = "\\"" + content[0].hashCode() + "\\"";
    if (request.contains("If-None-Match: " + etag)) return "HTTP/1.1 304 Not Modified\\r\\nETag: " + etag + "\\r\\n\\r\\n";
    sent.addAndGet(content[0].length());
    return "HTTP/1.1 200 OK\\r\\nETag: " + etag + "\\r\\nContent-Length: " + content[0].length() + "\\r\\n\\r\\n" + content[0];
});
Browser browser = new Browser(port);
System.out.println(browser.open()); // cennik v1
System.out.println(browser.open()); // cennik v1 (z kopii)
content[0] = "cennik v2";
System.out.println(browser.open()); // cennik v2
System.out.println("bajtów treści: " + sent.get()); // 18 zamiast 27`) },
    26: { prompt: 'Idź za przekierowaniami: /stary → /nowy → /najnowszy. Location bywa pełnym adresem albo samą ścieżką. Najwyżej 5 kroków. Sprawdź też pętlę.', hint: 'URI.create(obecny).resolve(location) poradzi sobie z oboma zapisami.', solution: imp(...S_IMP, 'net.URI') + SERWER + `static String redirect(String location) {
    return "HTTP/1.1 302 Found\\r\\nLocation: " + location + "\\r\\nContent-Length: 0\\r\\n\\r\\n";
}

static String open(String address) throws IOException {
    URI uri = URI.create(address);
    for (int step = 0; step <= 5; step++) {
        // nagłówek Host razem z portem, bo serwer może z niego zbudować pełny adres
        String response = send(uri.getPort(), "GET " + uri.getPath() + " HTTP/1.1\\r\\nHost: " + uri.getAuthority() + "\\r\\n\\r\\n");
        if (!response.startsWith("HTTP/1.1 3")) {
            return "kroków " + step + ": " + response.substring(response.indexOf("\\r\\n\\r\\n") + 4);
        }
        int start = response.indexOf("Location: ") + 10;
        uri = uri.resolve(response.substring(start, response.indexOf("\\r\\n", start)));
    }
    throw new IOException("za dużo przekierowań");
}

` + main(`int port = startServer(request -> switch (request.get(0).split(" ")[1]) {
    case "/stary" -> redirect("/nowy"); // sama ścieżka
    case "/nowy" -> redirect("http://" + request.get(1).substring(6) + "/najnowszy"); // pełny adres z nagłówka Host
    case "/petla" -> redirect("/petla");
    default -> page("200 OK", "jesteś na miejscu");
});
String base = "http://localhost:" + port;
System.out.println(open(base + "/stary")); // kroków 2: jesteś na miejscu
System.out.println(open(base + "/najnowszy")); // kroków 0: jesteś na miejscu
try {
    open(base + "/petla");
} catch (IOException e) {
    System.out.println(e.getMessage()); // za dużo przekierowań
}`) },
    27: { prompt: 'Zapytaj ten sam lokalny serwer własnym kodem i klasą HttpClient. Porównaj kod i treść. Wypisz nagłówki, które HttpClient dodał sam.', hint: 'Serwer może odesłać w treści to, co dostał. Wymuś HTTP/1.1.', solution: imp(...S_IMP, 'net.URI', 'net.http.HttpClient', 'net.http.HttpRequest', 'net.http.HttpResponse') + SERWER + main(`int port = startServer(request -> page("200 OK", String.join("\\n", request)));

String mine = send(port, get("/buty"));
System.out.println(mine.substring(mine.indexOf("\\r\\n\\r\\n") + 4));
System.out.println("---");

HttpClient client = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build();
HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/buty")).build();
HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.body()); // GET /buty HTTP/1.1, Content-Length: 0, Host, User-Agent
System.out.println("kod " + response.statusCode()); // 200
System.out.println("dodał User-Agent: " + response.body().contains("User-Agent: Java-http-client")); // true`) },
    28: { prompt: 'Zrób serwer dla przeglądarki: strona „/” w HTML z polskimi literami i „/licznik”, który rośnie. Sprawdź go własnym klientem. Co z /favicon.ico?', hint: 'Content-Type: text/html; charset=utf-8. Przeglądarka sama pyta o ikonę, daj jej 404.', solution: imp(...S_IMP, AI) + SERWER + `static String html(String status, String body) {
    byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
    return "HTTP/1.1 " + status + "\\r\\nContent-Type: text/html; charset=utf-8\\r\\nContent-Length: " + bytes.length
            + "\\r\\nConnection: close\\r\\n\\r\\n" + body;
}

` + main(`AtomicInteger visits = new AtomicInteger();
int port = startServer(request -> {
    if (request.isEmpty()) return html("400 Bad Request", "pusto"); // ktoś się połączył i nic nie wysłał
    return switch (request.get(0).split(" ")[1]) {
        case "/" -> html("200 OK", "<h1>Zażółć gęślą jaźń</h1>");
        case "/licznik" -> html("200 OK", "<p>wejście nr " + visits.incrementAndGet() + "</p>");
        default -> html("404 Not Found", "<p>nie ma takiej strony</p>");
    };
});
System.out.println("możesz otworzyć w przeglądarce, dopóki program działa");
for (String path : List.of("/", "/licznik", "/licznik", "/favicon.ico")) {
    String response = send(port, get(path));
    System.out.println(response.substring(9, 12) + " " + response.substring(response.indexOf("\\r\\n\\r\\n") + 4));
}
// 200 Zażółć…, 200 wejście nr 1, 200 wejście nr 2, 404`) },
    29: { prompt: 'HTTP niczego nie pamięta. Zrób licznik wizyt z ciasteczkiem: serwer wysyła Set-Cookie, a klient odsyła Cookie. Sprawdź 3 wejścia z ciasteczkiem i jedno bez.', hint: 'Klient zapamiętuje „nazwa=wartość” do średnika.', solution: imp(...S_IMP) + SERWER + `static class Browser {
    private final int port;
    private String cookie; // null: jeszcze żadnego

    Browser(int port) {
        this.port = port;
    }

    String open() throws IOException {
        String response = send(port, "GET / HTTP/1.1\\r\\nHost: localhost\\r\\n"
                + (cookie == null ? "" : "Cookie: " + cookie + "\\r\\n") + "\\r\\n");
        int start = response.indexOf("Set-Cookie: ");
        if (start != -1) cookie = response.substring(start + 12, response.indexOf(';', start));
        return response.substring(response.indexOf("\\r\\n\\r\\n") + 4);
    }
}

` + main(`int port = startServer(request -> {
    int visits = 1;
    for (String line : request) {
        if (line.startsWith("Cookie: wizyty=")) visits = Integer.parseInt(line.substring(15)) + 1;
    }
    String body = "wizyta " + visits;
    return "HTTP/1.1 200 OK\\r\\nSet-Cookie: wizyty=" + visits + "; Path=/; HttpOnly\\r\\nContent-Length: "
            + body.length() + "\\r\\n\\r\\n" + body;
});
Browser ala = new Browser(port);
System.out.println(ala.open() + ", " + ala.open() + ", " + ala.open()); // wizyta 1, wizyta 2, wizyta 3
System.out.println(new Browser(port).open()); // wizyta 1, inna przeglądarka
// Użytkownik może ciasteczko zmienić, więc nie trzymaj w nim np. ceny ani roli.`) },
    30: { prompt: 'Złóż mały klient: open(adres) z limitami, domyślnym portem, treścią według Content-Length lub porcji i przekierowaniami. Sprawdź trzy rodzaje odpowiedzi.', hint: 'URI do rozbioru adresu, a kolejność czytania treści: chunked, Content-Length, do końca.', solution: imp(...S_IMP, ...L_IMP, BAO, ISA, 'net.URI') + SERWER + LINIA + `record Response(int status, Map<String, String> headers, String body) { }

static byte[] readBody(InputStream in, Map<String, String> headers) throws IOException {
    if ("chunked".equalsIgnoreCase(headers.get("Transfer-Encoding"))) {
        ByteArrayOutputStream body = new ByteArrayOutputStream();
        int length;
        while ((length = Integer.parseInt(readLine(in), 16)) > 0) {
            body.write(in.readNBytes(length));
            readLine(in);
        }
        return body.toByteArray();
    }
    if (!headers.containsKey("Content-Length")) return in.readAllBytes(); // do rozłączenia
    int length = Integer.parseInt(headers.get("Content-Length"));
    byte[] body = in.readNBytes(length);
    if (body.length < length) throw new EOFException("urwana treść");
    return body;
}

static Response once(URI uri) throws IOException {
    int port = uri.getPort() == -1 ? 80 : uri.getPort();
    String path = uri.getRawPath().isEmpty() ? "/" : uri.getRawPath();
    if (uri.getRawQuery() != null) path += "?" + uri.getRawQuery();
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(uri.getHost(), port), 3000);
        socket.setSoTimeout(3000);
        socket.getOutputStream().write(("GET " + path + " HTTP/1.1\\r\\nHost: " + uri.getAuthority()
                + "\\r\\nConnection: close\\r\\n\\r\\n").getBytes(StandardCharsets.UTF_8));
        InputStream in = socket.getInputStream();
        int status = Integer.parseInt(readLine(in).split(" ")[1]);
        Map<String, String> headers = readHeaders(in);
        return new Response(status, headers, new String(readBody(in, headers), StandardCharsets.UTF_8));
    }
}

static Response open(String address) throws IOException {
    URI uri = URI.create(address);
    if (!"http".equals(uri.getScheme())) throw new IllegalArgumentException("tylko http, a HTTPS wymaga TLS");
    for (int step = 0; step <= 5; step++) {
        Response response = once(uri);
        String location = response.headers().get("Location");
        if (response.status() / 100 != 3 || location == null) return response;
        uri = uri.resolve(location);
    }
    throw new IOException("za dużo przekierowań");
}

` + main(`int port = startServer(request -> switch (request.get(0).split(" ")[1]) {
    case "/" -> "HTTP/1.1 301 Moved Permanently\\r\\nLocation: /porcje?x=1\\r\\nContent-Length: 0\\r\\n\\r\\n";
    case "/porcje?x=1" -> "HTTP/1.1 200 OK\\r\\ntransfer-encoding: chunked\\r\\n\\r\\n4\\r\\nJava\\r\\n5\\r\\nQuest\\r\\n0\\r\\n\\r\\n";
    case "/dokonca" -> "HTTP/1.1 200 OK\\r\\n\\r\\nbez długości";
    default -> page("404 Not Found", "żółw uciekł");
});
for (String path : List.of("/", "/dokonca", "/brak")) {
    Response response = open("http://localhost:" + port + path);
    System.out.println(path + " " + response.status() + " " + response.body());
}
// 200 JavaQuest, 200 bez długości, 404 żółw uciekł`) },
  },
  quiz: {
    1: Q('A', 'Co przeglądarka wysyła do serwera w HTTP/1.1, by dostać stronę?', ['Kilka linii tekstu', 'Zaszyfrowany plik z programem', 'Zdjęcie okna przeglądarki', 'Wiadomość e-mail z adresem strony'], 'Takie same linie możesz wysłać z Javy przez Socket. Przy HTTPS idą dodatkowo zaszyfrowane.'),
    2: Q('A', 'Czym kończy się każda linia nagłówków HTTP?', ['\\r\\n', 'Średnikiem', 'Podwójną spacją', 'Kropką i znakiem \\n, jak w poczcie'], 'Wiele serwerów przyjmie samo \\n, ale nie licz na to. W Javie wpisz oba znaki.'),
    3: Q('D', 'Po co jest nagłówek Host?', ['Żeby podać nazwę Twojego komputera', 'Żeby serwer sprawdził hasło', 'Żeby ustalić port przeglądarki', 'Żeby serwer wiedział, o którą stronę chodzi'], 'Pod jednym adresem IP bywa wiele stron. W HTTP/1.1 ten nagłówek jest obowiązkowy.'),
    4: Q('C', 'Co oznacza pusta linia w wiadomości HTTP?', ['Błąd w nagłówkach', 'Koniec połączenia', 'Koniec nagłówków', 'Prośbę o powtórzenie poprzedniej linii'], 'Dalej jest już treść. Bez tej linii serwer czeka na kolejne nagłówki.'),
    5: Q('D', 'Co mówi serwerowi „Connection: close”?', ['Nie odpowiadaj', 'Zamknij program', 'Zablokuj tego klienta', 'Po odpowiedzi rozłącz się'], 'Klient może wtedy czytać do końca strumienia. Domyślnie HTTP/1.1 zostawia połączenie otwarte.'),
    6: Q('A', 'Co jest w pierwszej linii odpowiedzi?', ['Wersja, kod wyniku i opis', 'Tytuł strony', 'Adres klienta', 'Długość treści i data ostatniej zmiany pliku'], 'Np. „HTTP/1.1 200 OK”. Program patrzy na kod, opis jest dla ludzi i może go nie być.'),
    7: Q('B', 'Co oznaczają kody od 200 do 299?', ['Szukaj pod innym adresem', 'Udało się', 'Błąd klienta', 'Serwer jest zajęty i prosi o cierpliwość'], '3xx to przekierowania, 4xx błędy żądania, a 5xx kłopoty serwera.'),
    8: Q('C', 'Czym HEAD różni się od GET?', ['Usuwa stronę', 'Wysyła treść do serwera', 'Prosi tylko o nagłówki', 'Pobiera wyłącznie górną część strony, do 100 linii'], 'Dowiesz się np. ile waży plik, bez pobierania go.'),
    9: Q('A', 'Po co pisać HTTP ręcznie, skoro są gotowe klasy?', ['Żeby zrozumieć ich błędy i nagłówki', 'Bo ręczny kod jest szybszy', 'Bo HttpClient nie działa z polskimi stronami', 'Bo tylko tak można pobrać stronę z HTTPS'], 'W prawdziwym programie użyj HttpClient. Ręcznie warto testować, jak serwer znosi popsute żądania.'),
    10: Q('A', 'Co podaje Content-Length?', ['Liczbę bajtów treści', 'Liczbę znaków treści', 'Rozmiar całej odpowiedzi z nagłówkami', 'Czas, przez jaki strona jest ważna, w sekundach'], 'Dla „żółw” to 7, a nie 4. Nagłówki się nie liczą.'),
    11: Q('D', 'Co wypisze:', ['HTTP/1.1', 'OK', '200 OK', '200'], 'Dzielimy po spacjach, a kod jest drugi.', M('', 'String line = "HTTP/1.1 200 OK";\nSystem.out.println(line.split(" ")[1]);')),
    12: Q('D', 'Która pierwsza linia żądania jest poprawna?', ['GET HTTP/1.1 /buty', 'get /buty', '/buty GET HTTP/1.1', 'GET /buty HTTP/1.1'], 'Kolejność: metoda, ścieżka, wersja. Rozdziela je pojedyncza spacja.'),
    13: Q('A', 'Wysłałeś żądanie HTTP/1.1 bez Host. Czego się spodziewać?', ['400 Bad Request', '200 OK', '301 pod właściwy adres', '500, bo serwer nie znajdzie własnej nazwy w DNS'], 'Serwer nie wie, której strony chcesz. Błąd jest po stronie żądania, więc 4xx.'),
    14: Q('B', 'Klient wysłał nagłówki i czeka, a serwer milczy. Najczęstsza przyczyna?', ['Zbyt krótka ścieżka', 'Brak pustej linii na końcu', 'Zbyt dużo spacji w opisie', 'Serwer nie lubi metody GET'], 'Serwer nadal czeka na nagłówki. Żądanie bez treści musi kończyć się \\r\\n\\r\\n.'),
    15: Q('C', 'Co wypisze:', ['1', '2', '4', '0'], 'Po trzech liniach z tekstem jest czwarta, pusta. Każda kończy się \\r\\n.', M('', 'String request = "GET / HTTP/1.1\\r\\nHost: a.pl\\r\\nConnection: close\\r\\n\\r\\n";\nSystem.out.println(request.split("\\r\\n", -1).length - 1);')),
    16: Q('C', 'Co wypisze:', ['\\r\\n\\r\\nCześć', 'Server: x', 'Cześć', 'HTTP/1.1 200 OK'], 'Treść zaczyna się za pustą linią, czyli 4 znaki dalej niż początek \\r\\n\\r\\n.', M('', 'String response = "HTTP/1.1 200 OK\\r\\nServer: x\\r\\n\\r\\nCześć";\nint border = response.indexOf("\\r\\n\\r\\n");\nSystem.out.println(response.substring(border + 4));')),
    17: Q('C', 'W treści strony też są puste linie. Która z nich kończy nagłówki?', ['Ostatnia', 'Najdłuższa', 'Pierwsza', 'Ta, po której jest znacznik html'], 'Użyj indexOf(), a nie lastIndexOf(). Wszystko za granicą to treść.'),
    18: Q('A', 'Szukasz nagłówka „Content-Length”, a serwer wysłał „content-length”. Co zrobić?', ['Porównywać bez wielkości liter', 'Uznać, że go nie ma', 'Poprosić serwer o poprawkę', 'Szukać osobno każdej z kilku tysięcy możliwości'], 'Wielkość liter w nazwach nagłówków nie ma znaczenia. W HTTP/2 są zawsze małe.'),
    19: Q('C', 'Co wypisze:', ['null', 'wyjątek', '512', 'content-length'], 'TreeMap z tym porządkiem traktuje obie pisownie jak jeden klucz.', M('', 'Map<String, String> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);\nheaders.put("content-length", "512");\nSystem.out.println(headers.get("Content-Length"));')),
    20: Q('B', 'Połączenie zostaje otwarte. Skąd klient wie, że treść się skończyła?', ['Serwer wysyła słowo KONIEC', 'Z Content-Length albo z porcji', 'Czeka 5 sekund ciszy', 'Po znaczniku </html> na końcu strony'], 'JSON i zdjęcia nie mają </html>. Dlatego informacja jest w nagłówkach.'),
    21: Q('B', 'Odpowiedź to 301 z nagłówkiem Location. Co robi przeglądarka?', ['Pokazuje błąd', 'Pyta pod nowym adresem', 'Czeka, aż strona wróci', 'Wysyła to samo żądanie drugi raz pod stary adres'], 'Twój klient na Socket też musi to zrobić, z limitem kroków. Inaczej może krążyć bez końca.'),
    22: Q('A', 'Co wypisze:', ['Sat, 26 Dec 2026 13:26:13 GMT', 'Sat, 26 Dec 2026 13', '13 GMT', 'Date'], 'Limit 2 dzieli tylko na pierwszym dwukropku, więc godzina zostaje.', M('', 'String line = "Date: Sat, 26 Dec 2026 13:26:13 GMT";\nSystem.out.println(line.split(":", 2)[1].strip());')),
    23: Q('B', 'W środku pobranej strony pojawiło się „241” i na końcu „0”. Skąd to?', ['Strona liczy odwiedziny', 'To długości porcji (chunked)', 'Serwer podał numer błędu', 'Kodowanie znaków zamieniło litery w cyfry'], 'Nagłówek Transfer-Encoding: chunked mówi, że treść idzie w porcjach. Trzeba je rozpakować.'),
    24: Q('D', 'Porcja zaczyna się od „1f4”. Ile ma bajtów?', ['1', '14', '1f4 nie jest liczbą', '500'], 'To zapis szesnastkowy: 1·256 + 15·16 + 4 = 500.'),
    25: Q('D', 'Co wypisze:', ['10', '16', 'wyjątek', '26'], 'W układzie szesnastkowym 1a to 1·16 + 10.', M('', 'System.out.println(Integer.parseInt("1a", 16));')),
    26: Q('C', 'Czemu serwer wysyła treść w porcjach?', ['Bo TCP nie przyjmie więcej niż 1 KB', 'Żeby utrudnić podsłuchanie', 'Bo nie zna z góry całej długości', 'Bo przeglądarka wyświetla tylko małe kawałki tekstu'], 'Może zacząć wysyłać, zanim policzy całość. Tak działają też odpowiedzi pisane na żywo.'),
    27: Q('D', 'Która porcja oznacza koniec treści?', ['Najkrótsza', 'Ta bez \\r\\n', 'Pierwsza pusta linia w tekście', 'O długości 0'], 'Brak takiej porcji przed rozłączeniem znaczy, że pobieranie się urwało.'),
    28: Q('A', 'Content-Length: 1000, a przyszło 600 bajtów i rozłączenie. Co z plikiem?', ['Jest niepełny, trzeba pobrać resztę', 'Jest dobry, serwer zaokrągla', 'Ma 400 spacji na końcu', 'Jest dobry, bo na początku był kod 200'], 'Kod 200 przychodzi przed treścią. Zawsze porównaj zapowiedzianą i odebraną liczbę bajtów.'),
    29: Q('B', 'Co wypisze:', ['4', '7', '8', '3'], 'Trzy polskie litery mają po 2 bajty, a „w” jeden.', M('', 'System.out.println("żółw".getBytes(StandardCharsets.UTF_8).length);')),
    30: Q('D', 'Wysyłasz „żółw” z Content-Length: 4. Co przeczyta serwer?', ['żółw', 'Wyjątek w kliencie', 'Nic, serwer odrzuci litery', 'żó'], 'Cztery bajty to dwie polskie litery. Reszta może zepsuć następne żądanie na tym połączeniu.'),
    31: Q('B', 'Content-Length jest większy niż prawdziwa treść żądania. Skutek?', ['Serwer dopisze zera', 'Serwer czeka na brakujące bajty', 'Nic, serwer sam poprawi', 'Klient dostanie dłuższą odpowiedź'], 'Po chwili dostaniesz przekroczony czas, choć żądanie wygląda na wysłane.'),
    32: Q('B', 'Co wypisze:', ['żółw', 'żó', 'żółw i spacje', 'ż'], 'Pierwsze 4 bajty to dwie litery po 2 bajty.', M('', 'byte[] bytes = "żółw".getBytes(StandardCharsets.UTF_8);\nSystem.out.println(new String(bytes, 0, 4, StandardCharsets.UTF_8));')),
    33: Q('B', 'Pobierasz zdjęcie przez BufferedReader. Co będzie źle?', ['Zdjęcie będzie czarno-białe', 'Bajty zostaną zepsute przez zamianę na tekst', 'Zdjęcie pobierze się dwa razy', 'Reader odmówi pracy z portem 80'], 'Zdjęcie to bajty, a nie litery. Czytaj je przez InputStream i zapisuj bez zmian.'),
    34: Q('C', 'Czytasz nagłówki przez BufferedReader, a treść wprost z gniazda. Co się stanie?', ['Treść przyjdzie dwa razy', 'Nagłówki się pomieszają', 'Zabraknie początku treści', 'Gniazdo poprosi serwer o ponowne wysłanie'], 'BufferedReader pobrał na zapas i część treści leży w jego buforze. Czytaj wszystko jednym strumieniem.'),
    35: Q('B', 'Gdzie serwer podaje, w jakim kodowaniu jest tekst?', ['W pierwszej linii', 'W Content-Type, np. charset=utf-8', 'W Content-Length', 'W nazwie domeny, po ostatniej kropce'], 'Gdy brak, dla JSON przyjmij UTF-8. Zgadywanie kończy się krzaczkami.'),
    36: Q('A', 'Co wypisze:', ['utf-8', 'text/html', 'charset=utf-8', '-1'], 'Bierzemy wszystko za znakiem równości.', M('', 'String type = "text/html; charset=utf-8";\nSystem.out.println(type.substring(type.indexOf(\'=\') + 1));')),
    37: Q('C', 'Które pytanie jest poprawnie zapisane w adresie?', ['/szukaj?q=czarne buty', '/szukaj&q=czarne-buty?', '/szukaj?q=czarne+buty', '/szukaj?q="czarne buty"&&miasto'], 'Spacja rozdziela części pierwszej linii, więc w adresie musi być zakodowana jako + lub %20.'),
    38: Q('B', 'Wartość to „buty & czapki”. Czemu & trzeba zakodować jako %26?', ['Bo & jest niedozwolony w Javie', 'Bo & rozdziela pola pytania', 'Bo serwer nie zna tego znaku', 'Bo & zamienia żądanie GET na żądanie POST'], 'Bez tego serwer zobaczy wartość „buty ” i drugie pole „ czapki”.'),
    39: Q('D', 'Co wypisze:', ['a b&c', 'a%20b%26c', 'a b%26c', 'a+b%26c'], 'URLEncoder zamienia spację na +, a & na %26.', M('', 'System.out.println(URLEncoder.encode("a b&c", StandardCharsets.UTF_8));')),
    40: Q('B', 'Serwer dostał ?q=a%26b&x=1. Co zrobić najpierw?', ['Rozkodować całość', 'Podzielić po &', 'Usunąć znaki procentu', 'Zamienić wszystkie litery na małe'], 'Po wcześniejszym rozkodowaniu %26 stałoby się zwykłym & i podział wyszedłby zły.'),
    41: Q('B', 'Czy część po „?” trafia do serwera?', ['Nie, zostaje w przeglądarce', 'Tak, razem ze ścieżką w pierwszej linii', 'Tak, ale w osobnym połączeniu', 'Tylko przy metodzie POST'], 'W przeglądarce zostaje za to część po znaku #.'),
    42: Q('C', 'Czemu nie wysyłać hasła w adresie, np. ?haslo=tajne?', ['Bo adres ma limit 10 znaków', 'Bo serwer nie odczyta hasła', 'Bo adresy zapisują się w logach i historii', 'Bo znak zapytania usuwa wszystko, co po nim stoi'], 'HTTPS chroni adres w drodze, ale nie w logach serwera. Hasło wyślij w treści POST.'),
    43: Q('C', 'Co jest w treści zwykłego żądania GET?', ['Nazwa strony', 'Pliki cookie', 'Zwykle nic', 'Lista wszystkich nagłówków jeszcze raz'], 'Dane idą w ścieżce i pytaniu. Treść mają POST, PUT i PATCH.'),
    44: Q('B', 'Do wartości nagłówka trafia tekst użytkownika z \\r\\n w środku. Co może się stać?', ['Nagłówek będzie za krótki', 'Powstanie dodatkowy nagłówek', 'Serwer usunie obie linie', 'Tekst zamieni się w treść POST w UTF-8'], 'To wstrzyknięcie nagłówka. HttpClient odrzuca takie wartości, własny kod musi zrobić to sam.'),
    45: Q('C', 'Co wypisze:', ['1', '3', '2', '0'], 'Znak końca linii w wartości zrobił z jednego nagłówka dwa.', M('', 'String value = "Ala\\r\\nX-Admin: true";\nString header = "X-User: " + value;\nSystem.out.println(header.split("\\r\\n").length);')),
    46: Q('A', 'Ile połączeń TCP potrzeba na 10 żądań w HTTP/1.1?', ['Może wystarczyć jedno', 'Zawsze dziesięć', 'Dwadzieścia, po jednym w każdą stronę', 'Żadnego, HTTP/1.1 korzysta z UDP'], 'Połączenie domyślnie zostaje otwarte. Oszczędzasz powitania TCP i TLS.'),
    47: Q('B', 'Na wspólnym połączeniu nie doczytałeś treści pierwszej odpowiedzi do końca. Co dalej?', ['Serwer wyśle ją jeszcze raz', 'Reszta wpadnie w drugą odpowiedź', 'Druga odpowiedź przyjdzie szybciej', 'Nic, TCP usuwa nieodebrane dane'], 'Zamiast „HTTP/1.1 200 OK” odczytasz kawałek starej strony. Doczytaj do końca albo zamknij gniazdo.'),
    48: Q('C', 'Co wypisze:', ['Quest', 'JavaQuest', 'Java', '4'], 'readNBytes(4) oddaje dokładnie cztery bajty, reszta zostaje w strumieniu.', M('', 'InputStream in = new ByteArrayInputStream("JavaQuest".getBytes());\nSystem.out.println(new String(in.readNBytes(4)));')),
    49: Q('C', 'Klient wysłał Accept-Encoding: gzip, a treść wygląda jak śmieci. Co pominął?', ['Pustą linię', 'Nagłówek Host', 'Rozpakowanie treści', 'Zamianę liter na wielkie przed wyświetleniem'], 'Sprawdź Content-Encoding. Gdy to gzip, użyj GZIPInputStream. Jeśli nie umiesz, nie wysyłaj tego nagłówka.'),
    50: Q('A', 'Treść jest spakowana gzip. Co podaje Content-Length?', ['Rozmiar po spakowaniu', 'Rozmiar przed spakowaniem', 'Średnią z obu', 'Procent, o jaki plik zmalał po spakowaniu'], 'To liczba bajtów, które naprawdę lecą przez sieć.'),
    51: Q('C', 'Pobieranie 2 GB urwało się po 1,5 GB. Jak pobrać tylko resztę?', ['Metodą HEAD', 'Nagłówkiem Host', 'Nagłówkiem Range', 'Nie da się, HTTP zawsze wysyła cały plik'], 'Range: bytes=1500000000-. Kod 206 znaczy, że serwer wysyła tylko część.'),
    52: Q('D', 'Prosisz o część pliku przez Range, a dostajesz kod 200. Co robić z treścią?', ['Dopisać do starej', 'Odrzucić jako błąd', 'Odczekać i spytać o tę samą część', 'Zacząć plik od nowa, to całość'], 'Serwer pominął Range. Dopisanie dałoby plik z powtórzonym początkiem.'),
    53: Q('B', 'Po co serwer wysyła ETag?', ['Żeby policzyć klientów', 'Żeby klient mógł spytać „czy coś się zmieniło?”', 'Żeby zaszyfrować stronę', 'Żeby podać cenę produktu w nagłówku'], 'Klient odsyła go w If-None-Match. Gdy nic nowego, dostaje krótkie 304 bez treści.'),
    54: Q('A', 'Dostałeś kod 304. Skąd wziąć treść?', ['Z własnej, zapamiętanej kopii', 'Z nagłówka Location', 'Z następnej linii odpowiedzi', 'Z ponownego żądania wysłanego metodą DELETE'], '304 znaczy „masz aktualną wersję”. Treści w odpowiedzi nie ma.'),
    55: Q('D', 'HTTP samo nie pamięta klienta. Jak serwer poznaje, że to znowu Ty?', ['Po kolorze przeglądarki', 'Po numerze portu', 'Po czasie między żądaniami', 'Po nagłówku Cookie'], 'Serwer dał ciasteczko w Set-Cookie, a przeglądarka dołącza je do każdego następnego żądania.'),
    56: Q('B', 'Co wypisze:', ['id=7; Path=/', 'id=7', '7', 'Path=/'], 'Do serwera odsyła się tylko część przed pierwszym średnikiem.', M('', 'String cookie = "id=7; Path=/; HttpOnly";\nSystem.out.println(cookie.split(";")[0]);')),
    57: Q('B', 'Ciasteczko ma „rola=klient”, a serwer mu ufa. Co grozi?', ['Ciasteczko wygaśnie', 'Użytkownik wpisze „rola=admin”', 'Serwer zapomni klienta', 'Przeglądarka wyśle je na port 443'], 'Ciasteczko leży u użytkownika. Trzymaj w nim losowy numer, a rolę na serwerze.'),
    58: Q('A', 'Czemu zwykły Socket nie wystarczy do https://sklep.pl?', ['Najpierw trzeba uzgodnić szyfrowanie TLS', 'Port 443 nie używa TCP', 'HTTPS nie ma nagłówków', 'Bo Socket pozwala na połączenie tylko z portem 80'], 'SSLSocket robi to za Ciebie. W środku płynie potem ten sam tekst HTTP.'),
    59: Q('C', 'Wysłałeś zwykły HTTP na port 443. Co zobaczysz?', ['Stronę bez obrazków', 'Stronę, ale wolniej', 'Błąd 400 lub zerwane połączenie', 'Certyfikat strony jako zwykły tekst'], 'Serwer oczekuje powitania TLS, a dostaje „GET /”.'),
    60: Q('A', 'Jak podejrzeć prawdziwe nagłówki z konsoli?', ['curl -v adres', 'ping adres', 'java -version', 'dir adres, a potem wybrać plik z nagłówkami'], 'Linie z > to Twoje żądanie, a z < to odpowiedź serwera.'),
    61: Q('B', 'Ktoś wkleja na forum wynik curl -v. Co powinien najpierw usunąć?', ['Kod wyniku', 'Authorization i Cookie', 'Nagłówek Date', 'Pustą linię między nagłówkami i treścią'], 'Kto ma token lub ciasteczko sesji, ten może działać na Twoim koncie.'),
    62: Q('D', 'Co wypisze:', ['200', '404 OK', 'brak', '404'], 'Napis „HTTP/1.1 ” ma 9 znaków, więc kod zajmuje pozycje 9, 10 i 11.', M('', 'String response = "HTTP/1.1 404 Not Found\\r\\n\\r\\n";\nSystem.out.println(response.substring(9, 12));')),
    63: Q('C', 'Pierwsza linia odpowiedzi to „SSH-2.0-OpenSSH”. Co się stało?', ['Serwer ma starą wersję HTTP', 'Strona jest zaszyfrowana', 'Pod tym portem działa inny program', 'Przeglądarka wysłała żądanie w złym języku'], 'Sprawdź port. Dobry klient zgłosi „to nie odpowiedź HTTP”, zamiast rzucić dziwny wyjątek.'),
    64: Q('C', 'Czy można założyć, że po kodzie zawsze jest opis, np. „OK”?', ['Tak, inaczej to błąd', 'Tak, opis jest ważniejszy od kodu', 'Nie, opisu może nie być', 'Nie, ale wtedy kod też jest pusty'], 'split(" ")[2] rzuciłby wtedy wyjątek. HTTP/2 opisów w ogóle nie wysyła.'),
    65: Q('C', 'Co wypisze:', ['true false', 'false false', 'true true', 'false true'], 'Opis jest we wzorcu nieobowiązkowy, więc obie linie pasują.', M('static boolean ok(String line) {\n    return line.matches("HTTP/1\\\\.1 \\\\d{3}( .*)?");\n}', 'System.out.println(ok("HTTP/1.1 200 OK") + " " + ok("HTTP/1.1 204"));')),
    66: Q('A', 'Klient wysyła serwerowi nagłówki bez końca. Co powinien zrobić serwer?', ['Przerwać po przekroczeniu limitu', 'Zbierać je do końca', 'Zapisać je na dysk', 'Odpowiedzieć 200, żeby klient przestał wysyłać'], 'Jest na to kod 431. Bez limitu jeden klient zapełni pamięć.'),
    67: Q('C', 'Klient wysyła jeden bajt nagłówka co 10 s i tak na tysiącu połączeń. Po co?', ['Ma wolne łącze', 'Chce oszczędzać prąd', 'Chce zająć wszystkie wątki serwera', 'Sprawdza, czy serwer dobrze liczy bajty'], 'To atak powolnym wysyłaniem. Pomaga limit czasu na wszystkie nagłówki razem.'),
    68: Q('A', 'Własny serwer testowy ma wysłać popsutą odpowiedź. Czemu Socket jest tu wygodny?', ['Możesz wysłać dowolne bajty', 'Bo Socket sprawdza poprawność HTTP', 'Bo jest szybszy od przeglądarki', 'Bo popsute odpowiedzi działają tylko na porcie 80'], 'Zwykły serwer HTTP pilnuje poprawności i nie pozwoli urwać treści w połowie.'),
    69: Q('A', 'Otwierasz w przeglądarce własny serwer i widzisz dwa żądania. Drugie to:', ['/favicon.ico, ikona karty', 'Powtórka na wszelki wypadek', 'Sprawdzenie hasła', 'Wysłanie strony do wyszukiwarki internetowej'], 'Przeglądarka sama pyta o ikonę. Odpowiedz 404 albo ją daj.'),
    70: Q('A', 'Co wypisze:', ['/szukaj', 'q=java', '/szukaj?q=java', 'GET'], 'Ścieżka kończy się przed znakiem zapytania.', M('', 'String target = "GET /szukaj?q=java HTTP/1.1".split(" ")[1];\nSystem.out.println(target.substring(0, target.indexOf(\'?\')));')),
    71: Q('B', 'Serwer odpowiada na GET /../../hasla.txt plikiem spoza katalogu strony. Co zawiodło?', ['Kod wyniku', 'Sprawdzenie ścieżki', 'Długość treści', 'Nagłówek Host w żądaniu przeglądarki'], 'Zamień ścieżkę na pełną, usuń „..” przez normalize() i sprawdź, czy nadal jest w katalogu.'),
    72: Q('A', 'Location: /nowy bez nazwy serwera. Jak zbudować pełny adres?', ['obecny.resolve("/nowy")', 'Dokleić „/nowy” na koniec obecnego', 'Uznać to za błąd serwera', 'Wysłać /nowy do DNS i poczekać na adres'], 'URI.resolve() poradzi sobie ze ścieżką, pełnym adresem i zapisem „../”.'),
    73: Q('B', 'Co wypisze:', ['http://a.pl/sklep/buty/nowy', 'http://a.pl/nowy', '/nowy', 'http://a.pl/sklep/nowy'], 'Ścieżka od ukośnika zastępuje całą starą ścieżkę.', M('', 'URI current = URI.create("http://a.pl/sklep/buty");\nSystem.out.println(current.resolve("/nowy"));')),
    74: Q('D', 'Przekierowanie prowadzi na inną domenę, a żądanie miało nagłówek Authorization. Co zrobić?', ['Wysłać go też tam', 'Wysłać go dwa razy', 'Zapisać go w Location', 'Nie wysyłać go obcemu serwerowi'], 'Kto dostanie Twój token, może działać na Twoim koncie. Przy zmianie domeny usuń także Cookie.'),
    75: Q('A', 'Czym w praktyce zastąpić cały ten ręczny kod?', ['java.net.http.HttpClient', 'ServerSocket', 'BufferedWriter', 'Własną klasą skopiowaną z forum internetowego'], 'Jest w Javie od wersji 11, zna HTTPS, HTTP/2, porcje i ponowne użycie połączeń.'),
    76: Q('D', 'Czy HTTP/2 też wysyła linie tekstu z \\r\\n?', ['Tak, tylko szybciej', 'Tak, ale bez pustej linii', 'Nie, wysyła same zdjęcia', 'Nie, używa ramek z bajtami'], 'Metody, kody i nagłówki znaczą to samo, zmienił się tylko sposób zapisu.'),
    77: Q('B', 'Co wypisze:', ['4', '5', '6', '9'], 'Porcje mają 4 i 1 bajt, a zero kończy treść.', M('', 'int total = 0;\nfor (String size : new String[]{"4", "1", "0"}) total += Integer.parseInt(size, 16);\nSystem.out.println(total);')),
    78: Q('A', 'Wysyłasz JSON metodą POST. Który nagłówek mówi, że to JSON?', ['Content-Type: application/json', 'Accept: text/html', 'Host: json', 'Content-Length: json, razem z liczbą pól'], 'Accept mówi za to, co chcesz dostać w odpowiedzi.'),
    79: Q('A', 'Zwykły formularz z polami imie i wiek. Jak wygląda jego treść?', ['imie=Ala&wiek=30', '{imie, wiek}', 'Ala 30', 'Dwie linie: Ala i 30, każda z własnym nagłówkiem'], 'To application/x-www-form-urlencoded, zakodowany tak samo jak pytanie w adresie.'),
    80: Q('B', 'Serwer odpowiedział 500. Czy zmiana Twojego żądania musi pomóc?', ['Tak, żądanie jest na pewno złe', 'Niekoniecznie, zawiódł serwer', 'Tak, trzeba dodać Host', 'Nie, 500 oznacza, że wszystko się udało'], 'Sprawdź logi serwera. Dziwne dane mogły tylko odsłonić jego błąd.'),
    81: Q('D', 'Która linia NIE jest poprawnym nagłówkiem?', ['Accept: */*', 'X-Moj: tak', 'Host: localhost:8080', 'Content-Length 512'], 'Brakuje dwukropka. Serwer odpowie zwykle 400.'),
    82: Q('C', 'Czemu nagłówki warto zbudować w jednym String i wysłać jednym write()?', ['Bo TCP gubi pojedyncze linie', 'Bo Host musi być ostatni', 'Bo mniej małych paczek leci przez sieć', 'Bo serwer przyjmuje najwyżej jeden odczyt'], 'Wiele drobnych zapisów to więcej wywołań systemu i czasem dodatkowe opóźnienie.'),
    83: Q('C', 'Co wypisze:', ['200 304', '404 503', '404', '503'], 'Grupa 4xx to kody, które po dzieleniu przez 100 dają 4.', M('', 'for (int status : new int[]{200, 304, 404, 503}) {\n    if (status / 100 == 4) System.out.println(status);\n}')),
    84: Q('D', 'Pętla readLine() do null na połączeniu bez „Connection: close”. Co się stanie?', ['Przeczyta stronę i od razu skończy', 'Rzuci wyjątek o pustej linii', 'Pobierze stronę dwa razy', 'Po stronie będzie czekać na koniec, którego nie ma'], 'Serwer trzyma połączenie na następne żądanie. Skończy się to dopiero limitem czasu.'),
    85: Q('D', 'Program skleja treść przez readLine() i println(). Czemu plik ma inny rozmiar?', ['Bo readLine() pomija cyfry', 'Bo println() szyfruje tekst', 'Bo serwer dopisuje nagłówki', 'Bo zmieniły się znaki końca linii'], 'readLine() je usuwa, a println() dodaje własne. Pliki kopiuj bajtami.'),
    86: Q('C', 'Serwer testowy wysłał nagłówki, ale nie zamknął gniazda i nie podał długości. Co robi klient?', ['Uznaje treść za pustą', 'Wysyła żądanie jeszcze raz', 'Czeka na więcej danych', 'Sam oblicza długość treści na podstawie Content-Type'], 'Dodaj Content-Length albo rozłącz się po wysłaniu.'),
    87: Q('D', 'Która odpowiedź nigdy nie ma treści?', ['200 na GET', '404', '500', '204 No Content'], 'Tak samo 304 i każda odpowiedź na HEAD. Nie czekaj wtedy na bajty.'),
    88: Q('B', 'Co wypisze:', ['100', '40', '60', 'wyjątek'], 'readNBytes(100) oddało tylko tyle, ile było, czyli 40. Porównanie wykryje brak.', M('', 'InputStream in = new ByteArrayInputStream(new byte[40]);\nSystem.out.println(in.readNBytes(100).length);')),
    89: Q('C', 'HEAD zwrócił Content-Length: 5000000000. Czemu parseInt() zawiedzie?', ['Bo HEAD nie ma nagłówków', 'Bo liczba ma spacje', 'Bo nie mieści się w int', 'Bo długość jest zapisana szesnastkowo'], 'Użyj Long.parseLong(). Pliki większe niż 2 GB to nic niezwykłego.'),
    90: Q('D', 'Co powinno ograniczać pobieranie treści od obcego serwera?', ['Liczba liter w adresie', 'Liczba nagłówków', 'Nic, serwer zna granice', 'Najwyższy rozmiar i czas całości'], 'Content-Length może kłamać albo go nie być. Licz bajty w trakcie czytania.'),
    91: Q('D', 'Spakowana treść ma 1 MB, a po rozpakowaniu 10 GB. Jak to się nazywa?', ['Pamięć podręczna', 'Przekierowanie', 'Porcja zerowa', 'Bomba zip'], 'Licz bajty także po rozpakowaniu i przerwij po przekroczeniu limitu.'),
    92: Q('D', 'Co wypisze:', ['Host', 'null', 'wyjątek', 'sklep.pl'], 'Nazwa jest za dwukropkiem, a strip() usuwa spację.', M('', 'List<String> request = List.of("GET / HTTP/1.1", "Host: sklep.pl");\nfor (String line : request) {\n    if (line.startsWith("Host:")) System.out.println(line.substring(5).strip());\n}')),
    93: Q('A', 'Łączysz się z portem 8080. Co wpisać w Host?', ['localhost:8080', 'localhost', '8080', 'Sam adres IP, a port w osobnym nagłówku Port'], 'Port inny niż domyślny podaje się razem z nazwą. Serwer używa tego np. w przekierowaniach.'),
    94: Q('D', 'Test sprawdza, czy odpowiedź zaczyna się od „HTTP/1.1 200 OK”. Co może go niepotrzebnie zepsuć?', ['Inna treść strony', 'Większa liczba nagłówków', 'Dłuższy czas odpowiedzi', 'Brak słowa „OK” po kodzie'], 'Sprawdzaj sam kod. Opis nie jest częścią umowy, na której można polegać.'),
    95: Q('C', 'Strona działa w przeglądarce, a Twój ręczny klient dostaje 403. Częsty powód?', ['Socket używa złego TCP', 'Strona nie istnieje', 'Serwer wymaga nagłówków, np. User-Agent', 'Przeglądarka ma szybsze łącze niż Java'], 'Porównaj oba żądania linia po linii. Różnica zwykle wskazuje powód.'),
    96: Q('D', 'Czy wolno pobierać w pętli wszystkie strony cudzego sklepu?', ['Tak, są publiczne', 'Tak, jeśli robisz to nocą', 'Tak, o ile nie zapisujesz zdjęć', 'Sprawdź regulamin i robots.txt, pytaj powoli'], 'Lepiej użyć oficjalnego API, jeśli jest. Zbyt szybkie pobieranie bywa traktowane jak atak.'),
    97: Q('A', 'Co wypisze:', ['treść', 'nagłówki', 'treść i nagłówki', 'nic'], 'Puste miejsce między \\r\\n\\r\\n dzieli wiadomość na dwie części.', M('', 'String response = "nagłówki\\r\\n\\r\\ntreść";\nSystem.out.println(response.split("\\r\\n\\r\\n", 2)[1]);')),
    98: Q('D', 'Rekrutacja: „co się dzieje po wpisaniu adresu?” Co dodać do DNS i TCP?', ['Serwer instaluje stronę w komputerze', 'Przeglądarka wysyła swój kod źródłowy', 'Router tłumaczy stronę na polski', 'TLS, żądanie GET z Host i odpowiedź z kodem'], 'Możesz dodać przekierowanie z http na https i kolejne żądania o obrazki, style i skrypty.'),
    99: Q('D', 'W jakiej kolejności ustalić długość treści?', ['Content-Length, potem tytuł strony', 'Czas, rozmiar bufora, port', 'Rozłączenie, potem Content-Length i chunked', 'Brak treści (204), chunked, Content-Length, rozłączenie'], 'Gdy są i porcje, i Content-Length, ważne są porcje. Pomyłka w tej kolejności bywa luką w zabezpieczeniach.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['HTTP to program zainstalowany w przeglądarce', 'Nagłówki to tekst, treść to bajty, a między nimi pusta linia', 'Kod 200 oznacza, że cała treść już dotarła do klienta', 'Długość treści najlepiej liczyć w znakach'], 'Z tą wiedzą zrozumiesz komunikaty HttpClient, curl i narzędzi przeglądarki.'),
  },
  grafiki: [
    { plik: 'q-host', pytania: [3, 13, 93], svg: ['przeplyw', { title: 'Dwie strony pod jednym adresem IP',
      alt: 'Przeglądarka łączy się z 192.0.2.7 i wysyła Host: blog.pl, serwer wybiera blog. Bez Host odpowiada 400.',
      steps: [{ code: 'połączenie', lines: ['192.0.2.7', 'port 80'], tone: 'net' }, { code: 'Host:', lines: ['blog.pl', 'czy sklep.pl?'], tone: 'host' }, { code: 'serwer', lines: ['wybiera', 'katalog bloga'], tone: 'vio' }, { code: '200 OK', lines: ['strona', 'bloga'], tone: 'ok' }],
      note: 'Z samego adresu IP serwer nie wie, o którą stronę chodzi.' }] },
    { plik: 'q-porcje', pytania: [23, 24, 27, 77], svg: ['warstwy', { title: 'Treść „JavaQuest” wysłana w porcjach',
      alt: 'Linia 4, potem Java, linia 5, potem Quest, na końcu 0 i pusta linia.',
      rows: [{ name: '4', desc: 'następna porcja ma 4 bajty (zapis szesnastkowy)', tag: 'długość', tone: 'vio' }, { name: 'Java', desc: 'dane, a po nich \\r\\n', tag: '4 bajty', tone: 'ok' }, { name: '5', desc: 'następna porcja ma 5 bajtów', tag: 'długość', tone: 'vio' }, { name: 'Quest', desc: 'dane, a po nich \\r\\n', tag: '5 bajtów', tone: 'ok' }, { name: '0', desc: 'koniec treści, potem pusta linia', tag: 'koniec', tone: 'no' }], note: 'Długości nie należą do strony. Klient musi je usunąć.' }] },
    { plik: 'q-dlugosc', pytania: [10, 30, 31], svg: ['warstwy', { title: 'Wysyłasz „żółw”. Jaki Content-Length?',
      alt: '4: serwer czyta tylko żó. 7: serwer czyta żółw. 10: serwer czeka na 3 brakujące bajty.',
      rows: [{ name: 'Content-Length: 4', desc: 'policzone znaki: serwer czyta „żó”', tag: 'ucięte', tone: 'no' }, { name: 'Content-Length: 7', desc: 'policzone bajty UTF-8: serwer czyta „żółw”', tag: 'dobrze', tone: 'ok' }, { name: 'Content-Length: 10', desc: 'serwer czeka na 3 bajty, których nie ma', tag: 'cisza', tone: 'host' }], note: 'Najpierw getBytes(UTF_8), potem .length tablicy.' }] },
    { plik: 'q-reszta', pytania: [28, 51, 52], svg: ['przeplyw', { title: 'Dokończenie urwanego pobierania',
      alt: 'Masz 6 z 16 bajtów, prosisz o resztę przez Range, kod 206 oznacza część do dopisania, a kod 200 cały plik od nowa.',
      steps: [{ code: 'masz', lines: ['6 z 16', 'bajtów'], tone: 'no' }, { code: 'Range:', lines: ['bytes=6-', '„daj resztę”'], tone: 'net' }, { code: '206', lines: ['część:', 'dopisz'], tone: 'ok' }, { code: '200', lines: ['całość:', 'od nowa'], tone: 'host' }],
      note: 'Dwa ostatnie kroki to dwie możliwe odpowiedzi serwera.' }] },
    { plik: 'q-kopia', pytania: [53, 54], svg: ['przeplyw', { title: 'Druga wizyta na tej samej stronie',
      alt: 'Pierwsza odpowiedź ma treść i ETag, klient pyta z If-None-Match, serwer odsyła 304, klient używa kopii.',
      steps: [{ code: '200', lines: ['treść i', 'ETag: "v1"'], tone: 'net' }, { code: 'pytanie', lines: ['czy nadal', '"v1"?'], tone: 'vio' }, { code: '304', lines: ['tak, bez', 'zmian'], tone: 'host' }, { code: 'kopia', lines: ['treść', 'z pamięci'], tone: 'ok' }],
      note: 'Druga wizyta kosztuje tylko nagłówki.' }] },
  ],
};
