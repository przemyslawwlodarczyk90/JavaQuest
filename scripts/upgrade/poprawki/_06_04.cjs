// 06/04 Klient WHOIS i protokoly tekstowe
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.io.*;\nimport java.net.*;\nimport java.time.*;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
const IA = 'net.InetAddress', SS = 'net.ServerSocket', SO = 'net.Socket', ISA = 'net.InetSocketAddress', IOE = 'io.IOException', BR = 'io.BufferedReader', ISR = 'io.InputStreamReader', SC = 'nio.charset.StandardCharsets', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', HM = 'util.HashMap', LHM = 'util.LinkedHashMap', STE = 'net.SocketTimeoutException', OPT = 'util.Optional', LD = 'time.LocalDate', SR = 'io.StringReader';
const Q_IMP = [SO, ISA, IOE, BR, ISR, SC, LI, AL];
const QUERY = `static List<String> query(String host, int port, String text) throws IOException {
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(host, port), 3000);
        socket.setSoTimeout(3000);
        socket.getOutputStream().write((text + "\\r\\n").getBytes(StandardCharsets.UTF_8));
        BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
        List<String> lines = new ArrayList<>();
        String line;
        while ((line = in.readLine()) != null) lines.add(line); // null: serwer skończył i zamknął
        return lines;
    }
}

`;
const S_IMP = [...Q_IMP, SS, IA, MAP];
const SERWER = `// serwer do ćwiczeń: pytanie to jedna linia, odpowiedź przychodzi po delay milisekundach
static int startWhois(Map<String, String> answers, long delay) throws IOException {
    ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
    Thread thread = new Thread(() -> {
        while (true) {
            try {
                Socket client = server.accept();
                Thread.startVirtualThread(() -> answer(client, answers, delay));
            } catch (IOException e) {
                return;
            }
        }
    });
    thread.setDaemon(true);
    thread.start();
    return server.getLocalPort();
}

static void answer(Socket client, Map<String, String> answers, long delay) {
    try (client) {
        BufferedReader in = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
        String domain = in.readLine();
        Thread.sleep(delay);
        String text = answers.getOrDefault(domain, "No match for " + domain);
        client.getOutputStream().write((text + "\\n").getBytes(StandardCharsets.UTF_8));
    } catch (IOException | InterruptedException e) {
        // klient się rozłączył
    }
}

`;
const MS = `static long millisSince(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

`;
const FIELDS = `// pole może się powtarzać, więc wartości trzymamy w liście
static Map<String, List<String>> fields(List<String> lines) {
    Map<String, List<String>> result = new LinkedHashMap<>();
    for (String line : lines) {
        int colon = line.indexOf(':'); // tylko pierwszy, bo dalej może być adres lub godzina
        if (line.startsWith("%") || colon < 1) continue;
        String key = line.substring(0, colon).strip().toLowerCase(Locale.ROOT);
        String value = line.substring(colon + 1).strip();
        if (!value.isEmpty()) result.computeIfAbsent(key, k -> new ArrayList<>()).add(value);
    }
    return result;
}

`;
const F_IMP = [LI, AL, MAP, LHM, 'util.Locale'];
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Do kogo należy domena i kiedy wygasa? Można o to zapytać publiczny serwer, wysyłając mu **jedną linię tekstu**. Napiszesz klienta tej usługi (WHOIS) i na prostym przykładzie nauczysz się tego, czego wymaga każdy obcy serwer: limitów, ostrożnego czytania i obsługi awarii.' },
    { naglowek: 'Czym jest protokół WHOIS', nowyNaglowek: 'Najprostszy protokół świata', tekst: 'Łączysz się z portem **43**, wysyłasz nazwę domeny i znaki `\\r\\n`. Serwer odsyła tekst i sam się rozłącza. To cała umowa. Rozłączenie jest tu znakiem „to już wszystko”, więc jedno połączenie to jedno pytanie.' },
    { naglowek: 'WHOIS jako list z pytaniem i jedną odpowiedzią', nowyNaglowek: 'Okienko informacji', tekst: 'Podchodzisz do okienka, zadajesz jedno pytanie, dostajesz kartkę i okienko się zamyka. Czasem na kartce jest: „o domeny .org pytaj w pokoju obok”. Wtedy idziesz tam i pytasz drugi raz.' },
    { naglowek: 'Przebieg rozmowy klient-serwer WHOIS', nowyNaglowek: 'Cała rozmowa', tekst: 'Pierwszy serwer często tylko wskazuje właściwy:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Pytamy o wikipedia.org',
      alt: 'Klient pyta whois.iana.org, dostaje pole refer z adresem serwera domen .org, pyta tam i dostaje dane domeny.',
      steps: [{ code: 'pytanie 1', lines: ['whois.iana.org', 'port 43'], tone: 'net' }, { code: 'refer:', lines: ['zapytaj', 'serwer .org'], tone: 'host' }, { code: 'pytanie 2', lines: ['nowe', 'połączenie'], tone: 'net' }, { code: 'odpowiedź', lines: ['daty, serwery', 'i koniec'], tone: 'ok' }],
      note: 'Koniec odpowiedzi poznajesz po tym, że readLine() zwraca null.' }] } },
    { naglowek: 'Wysyłanie zapytania WHOIS', nowyNaglowek: 'Praktyka: pytanie', tekst: 'Znaki `\\r\\n` wpisz sam. `println()` dałoby na Linuksie samo `\\n`:', kod: `try (Socket socket = new Socket()) {
    socket.connect(new InetSocketAddress("whois.iana.org", 43), 3000);
    socket.setSoTimeout(3000);

    String question = "wikipedia.org" + "\\r\\n";
    socket.getOutputStream().write(question.getBytes(UTF_8));
    // zapis prosto do gniazda nie ma bufora, więc flush() nie jest potrzebne
}` },
    { naglowek: 'Odczyt odpowiedzi WHOIS linia po linii', nowyNaglowek: 'Praktyka: odpowiedź', tekst: 'Linii może być 5 albo 100. Czytasz, aż serwer skończy:', kod: `var in = new BufferedReader(new InputStreamReader(socket.getInputStream(), UTF_8));
List<String> lines = new ArrayList<>();
String line;
while ((line = in.readLine()) != null) {
    if (line.startsWith("%")) continue; // komentarz
    lines.add(line);
}
// domain:       ORG
// refer:        whois.publicinterestregistry.org` },
    { naglowek: 'Jak napisać bezpiecznego klienta prostego protokołu tekstowego', nowyNaglowek: 'Pięć pytań do każdego protokołu', tekst: 'Zanim napiszesz klienta, znajdź odpowiedzi w opisie protokołu:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'O co zapytać, zanim napiszesz klienta?',
      alt: 'Kto zaczyna, gdzie kończy się pytanie, gdzie odpowiedź, jakie kodowanie, jak wygląda błąd. Odpowiedzi dla WHOIS.',
      rows: [{ name: 'kto zaczyna?', desc: 'jeśli nie wiadomo, obie strony mogą czekać', tag: 'klient', tone: 'net' }, { name: 'koniec pytania?', desc: 'bez tego serwer czeka na resztę', tag: '\\r\\n', tone: 'vio' }, { name: 'koniec odpowiedzi?', desc: 'linia, długość, kropka albo rozłączenie', tag: 'rozłączenie', tone: 'host' }, { name: 'kodowanie?', desc: 'zwykle UTF-8, stare serwery różnie', tag: 'nieustalone', tone: 'no' }, { name: 'jak wygląda błąd?', desc: 'numer, słowo czy zwykłe zdanie', tag: 'zwykły tekst', tone: 'ok' }], note: 'Po prawej odpowiedzi dla WHOIS.' }] } },
    { naglowek: 'Brak sztywnego schematu odpowiedzi', nowyNaglowek: 'Każdy serwer odpowiada inaczej', tekst: 'Data utworzenia to raz `created: 1992-01-01`, raz `Creation Date: 1995-08-14T04:00:00Z`, a w Polsce `1998.01.26 12:00:00`. Dlatego powstał **RDAP**: te same dane jako JSON przez HTTPS. Od 2025 roku domeny takie jak .com nie muszą już mieć WHOIS.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Pilnowanie, czy firmowa domena zaraz nie wygaśnie.\n- Sprawdzenie, kto obsługuje podejrzaną stronę.\n- Tak samo „gadają” stare urządzenia: waga, drukarka, czujnik.\n- SMTP, POP3, Redis i HTTP/1.1 też zaczynają się od linii tekstu.' },
    { naglowek: 'Pułapka: brak setSoTimeout() przy łączeniu z prawdziwym internetem', nowyNaglowek: 'Pułapki', tekst: '- Brak `\\r\\n`: serwer czeka, a potem zrywa połączenie.\n- Limit odczytu liczy się dla każdej porcji. Powolny serwer może ciągnąć minutami.\n- `split(":")` rozcina też godziny i adresy.\n- Pola się powtarzają, np. kilka `Name Server`.\n- Zbyt wiele pytań i serwer Cię zablokuje.' },
    { naglowek: 'Połączenie z internetem bez limitu czasu', nowyNaglowek: 'Źle: ufny klient', tekst: 'Zakłada, że serwer jest szybki, miły i zawsze odpowiada tak samo:', kod: `Socket socket = new Socket("whois.iana.org", 43); // brak limitów i zamknięcia
var out = new PrintWriter(socket.getOutputStream(), true);
out.println(userInput);                  // użytkownik może wpisać drugą linię
var in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
String owner = in.lines().toList().get(6).split(":")[1]; // „zawsze siódma linia”` },
    { naglowek: 'Naprawa: setSoTimeout() + osobna obsługa SocketTimeoutException', nowyNaglowek: 'Dobrze: ostrożny klient', tekst: 'Sprawdza pytanie, szuka pola po nazwie i rozróżnia awarie:', kod: `if (!domain.matches("[a-zA-Z0-9.-]{1,253}")) {
    throw new IllegalArgumentException("zła nazwa domeny");
}
try {
    List<String> lines = query("whois.iana.org", 43, domain); // limity w środku
    String refer = lines.stream()
            .filter(line -> line.startsWith("refer:"))
            .map(line -> line.substring("refer:".length()).strip())
            .findFirst().orElse(null);
} catch (SocketTimeoutException e) {
    // serwer nie zdążył: można spróbować później
} catch (IOException e) {
    // brak sieci, odmowa, zerwane połączenie
}` },
    { naglowek: 'Kiedy pisać własnego klienta protokołu tekstowego', nowyNaglowek: 'Pisać samemu?', tekst: '- Prosty protokół bez gotowej biblioteki: tak.\n- Poczta, Redis, HTTP: weź bibliotekę.\n- Dane o domenach w nowym programie: RDAP przez `HttpClient`.\n- Zawsze: osobno pobieranie, osobno czytanie tekstu. Drugie sprawdzisz testem bez internetu.' },
    { naglowek: 'Podsumowanie', tekst: 'WHOIS: port 43, jedna linia z `\\r\\n`, odpowiedź aż do rozłączenia. Pola czytaj po nazwie, do pierwszego dwukropka. Brak pola to normalna sytuacja. Ustaw limity, sprawdzaj dane od użytkownika i nie zasypuj serwera pytaniami.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Zapytaj prawdziwy serwer whois.iana.org o „example.com”. Wypisz linie bez komentarzy (%) i pustych. Bez internetu program ma się spokojnie skończyć.', hint: 'Port 43, pytanie zakończone \\r\\n, limity 3 s, pętla do null.', solution: imp(...Q_IMP, STE) + QUERY + main(`try {
    for (String line : query("whois.iana.org", 43, "example.com")) {
        if (!line.isBlank() && !line.startsWith("%")) System.out.println(line); // domain: EXAMPLE.COM, organisation: …
    }
} catch (SocketTimeoutException e) {
    System.out.println("serwer nie odpowiedział na czas");
} catch (IOException e) {
    System.out.println("nie udało się połączyć");
}`, '') },
    2: { prompt: 'Zapytaj whois.iana.org o „wikipedia.org” i znajdź pole refer, czyli adres właściwego serwera. Co wypisać, gdy pola nie ma?', hint: 'Linia zaczyna się od „refer:”. Dla example.com tego pola nie ma i to normalne.', solution: imp(...Q_IMP) + QUERY + `static String refer(List<String> lines) {
    for (String line : lines) {
        if (line.startsWith("refer:")) return line.substring(6).strip();
    }
    return null;
}

` + main(`try {
    String server = refer(query("whois.iana.org", 43, "wikipedia.org"));
    System.out.println(server == null ? "serwer nikogo nie wskazał" : "pytaj w " + server); // zwykle whois.publicinterestregistry.org
} catch (IOException e) {
    System.out.println("brak sieci lub serwer nie działa");
}
System.out.println(refer(List.of("% komentarz", "domain: EXAMPLE.COM"))); // null`, '') },
    3: { prompt: 'Uruchom na swoim komputerze mały serwer WHOIS z dwiema domenami i zapytaj go o trzy nazwy, w tym nieznaną.', hint: 'Serwer: jedna linia, odpowiedź, zamknięcie. Dane w Map.', solution: imp(...S_IMP) + QUERY + SERWER + main(`int port = startWhois(Map.of(
        "sklep.test", "domain: SKLEP.TEST\\nowner: Ala",
        "blog.test", "domain: BLOG.TEST"), 0);
for (String domain : List.of("sklep.test", "blog.test", "brak.test")) {
    System.out.println(query("localhost", port, domain));
}
// [domain: SKLEP.TEST, owner: Ala], [domain: BLOG.TEST], [No match for brak.test]`) },
    4: { prompt: 'Metoda, która przy każdym błędzie zwraca pustą listę, ukrywa przyczynę. Napisz ask(), która zwraca zdanie: odpowiedź, zła nazwa serwera, odmowa albo inny błąd.', hint: 'UnknownHostException, ConnectException, IOException, w tej kolejności.', solution: imp(...S_IMP, 'net.UnknownHostException', 'net.ConnectException') + QUERY.replace('socket.connect(new InetSocketAddress(host, port), 3000);', 'socket.connect(new InetSocketAddress(InetAddress.getByName(host), port), 3000); // zła nazwa: UnknownHostException') + SERWER + `static String ask(String host, int port, String domain) {
    try {
        return "odpowiedź: " + query(host, port, domain);
    } catch (UnknownHostException e) {
        return "nie znam serwera " + host;
    } catch (ConnectException e) {
        return "serwer nie przyjmuje połączeń";
    } catch (IOException e) {
        return "kłopot z siecią: " + e.getMessage();
    }
}

` + main(`int port = startWhois(Map.of("a.test", "owner: Ala"), 0);
int closedPort;
try (ServerSocket unused = new ServerSocket(0, 1, InetAddress.getLoopbackAddress())) {
    closedPort = unused.getLocalPort();
}
System.out.println(ask("127.0.0.1", port, "a.test")); // odpowiedź: [owner: Ala]
System.out.println(ask("nie-ma.invalid", port, "a.test")); // nie znam serwera nie-ma.invalid
System.out.println(ask("127.0.0.1", closedPort, "a.test")); // serwer nie przyjmuje połączeń`) },
    5: { prompt: 'Serwer zastanawia się 200 ms. Zmierz osobno łączenie, czekanie na pierwszą linię i czytanie reszty. Co trwa najdłużej?', hint: 'Zapisuj System.nanoTime() po każdym etapie.', solution: imp(...S_IMP) + SERWER + MS + main(`int port = startWhois(Map.of("a.test", "linia 1\\nlinia 2\\nlinia 3"), 200);
long begin = System.nanoTime();
try (Socket socket = new Socket()) {
    socket.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 1000);
    socket.setSoTimeout(1000);
    long connected = millisSince(begin);

    socket.getOutputStream().write("a.test\\r\\n".getBytes(StandardCharsets.UTF_8));
    BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
    in.readLine();
    long firstLine = millisSince(begin);
    while (in.readLine() != null) { }
    long end = millisSince(begin);

    System.out.println("łączenie " + connected + " ms");
    System.out.println("czekanie " + (firstLine - connected) + " ms"); // około 200, najdłużej
    System.out.println("reszta " + (end - firstLine) + " ms");
}`) },
    6: { prompt: 'Sprawdź, czy odpowiedź zawiera słowo, bez względu na wielkość liter, ale pomijając komentarze. Słowo „whois” jest tylko w komentarzu.', hint: 'filter() dwa razy albo anyMatch() z dwoma warunkami.', solution: imp(LI, 'util.Locale') + `static boolean contains(List<String> lines, String word) {
    String wanted = word.toLowerCase(Locale.ROOT);
    return lines.stream()
            .filter(line -> !line.startsWith("%"))
            .anyMatch(line -> line.toLowerCase(Locale.ROOT).contains(wanted));
}

` + main(`List<String> lines = List.of("% IANA WHOIS server", "", "domain:       EXAMPLE.COM", "source:       IANA");
System.out.println(contains(lines, "example")); // true
System.out.println(contains(lines, "whois")); // false, tylko w komentarzu
System.out.println(contains(lines, "refer")); // false`, '') },
    7: { prompt: 'Napisz value(linie, pole) zwracającą Optional. Sprawdź „updated date” z godziną w środku, pole ze spacjami na początku linii i brakujące pole.', hint: 'Tnij na pierwszym dwukropku. Nazwy pól porównuj przez equalsIgnoreCase().', solution: imp(LI, OPT) + `static Optional<String> value(List<String> lines, String field) {
    for (String line : lines) {
        int colon = line.indexOf(':');
        if (colon == -1) continue;
        if (line.substring(0, colon).strip().equalsIgnoreCase(field)) {
            return Optional.of(line.substring(colon + 1).strip());
        }
    }
    return Optional.empty();
}

` + main(`List<String> lines = List.of(
        "   Domain Name: EXAMPLE.COM",
        "   Updated Date: 2026-08-14T08:01:43Z",
        "zdanie bez pola");
System.out.println(value(lines, "domain name").orElse("brak")); // EXAMPLE.COM
System.out.println(value(lines, "updated date").orElse("brak")); // 2026-08-14T08:01:43Z, cała godzina
System.out.println(value(lines, "owner").orElse("brak")); // brak`, '') },
    8: { prompt: 'Serwer wysyła jedną linię co 100 ms i nie kończy. Limit odczytu 300 ms nigdy nie zadziała. Dodaj limit na całość: 500 ms.', hint: 'Przed każdym odczytem sprawdź, ile zostało, i ustaw to jako setSoTimeout().', solution: imp(SO, SS, IA, IOE, BR, ISR, SC, STE) + MS + `static void drip(ServerSocket server) {
    try (Socket client = server.accept()) {
        while (true) {
            client.getOutputStream().write("jeszcze\\n".getBytes(StandardCharsets.UTF_8));
            Thread.sleep(100);
        }
    } catch (IOException | InterruptedException e) {
        // klient miał dość
    }
}

` + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    Thread.startVirtualThread(() -> drip(server));
    long begin = System.nanoTime();
    int lines = 0;
    try (Socket socket = new Socket(server.getInetAddress(), server.getLocalPort())) {
        BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
        while (true) {
            long left = 500 - millisSince(begin);
            if (left <= 0) throw new SocketTimeoutException("limit całości");
            socket.setSoTimeout((int) Math.min(300, left)); // nigdy 0, bo 0 to brak limitu
            if (in.readLine() == null) break;
            lines++;
        }
    } catch (SocketTimeoutException e) {
        System.out.println("przerwano"); // przerwano
    }
    System.out.println("kilka linii: " + (lines >= 2 && lines <= 6)); // true
    System.out.println("w granicach czasu: " + (millisSince(begin) < 1000)); // true
}`, 'IOException') },
    9: { prompt: 'Policz w odpowiedzi osobno: pola, komentarze, puste linie i zwykły tekst.', hint: 'Komentarz zaczyna się od %. Pole ma dwukropek nie na początku linii.', solution: imp(LI, 'util.TreeMap', 'util.stream.Collectors') + `static String kind(String line) {
    if (line.isBlank()) return "pusta";
    if (line.startsWith("%")) return "komentarz";
    return line.indexOf(':') > 0 ? "pole" : "tekst";
}

` + main(`List<String> lines = List.of("% IANA WHOIS server", "% This query returned 1 object", "",
        "domain:       ORG", "refer:        whois.publicinterestregistry.org", "", "Dziękujemy za pytanie");
System.out.println(lines.stream().collect(Collectors.groupingBy(
        line -> kind(line), () -> new TreeMap<>(), Collectors.counting())));
// {komentarz=2, pole=2, pusta=2, tekst=1}
// Uwaga: zdanie „Uwaga: serwer…” też wygląda jak pole. Dlatego szukaj znanych nazw.`, '') },
    10: { prompt: 'Wyślij pytanie bez \\r\\n do lokalnego serwera z limitem odczytu 200 ms. Potem na tym samym połączeniu dośl brakujące znaki.', hint: 'Serwer robi readLine(), więc czeka na koniec linii.', solution: imp(...S_IMP, STE) + SERWER + main(`int port = startWhois(Map.of("a.test", "owner: Ala"), 0);
try (Socket socket = new Socket(InetAddress.getLoopbackAddress(), port)) {
    socket.setSoTimeout(200);
    BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
    socket.getOutputStream().write("a.test".getBytes(StandardCharsets.UTF_8));
    try {
        System.out.println(in.readLine());
    } catch (SocketTimeoutException e) {
        System.out.println("cisza, serwer czeka na resztę linii");
    }
    socket.getOutputStream().write("\\r\\n".getBytes(StandardCharsets.UTF_8));
    System.out.println(in.readLine()); // owner: Ala
}
// Prawdziwy serwer po kilku sekundach zerwałby połączenie: Connection reset.`) },
    11: { prompt: 'Zamień linie na mapę pole → lista wartości. Pole „Name Server” występuje dwa razy, a jedno pole jest puste.', hint: 'computeIfAbsent(). Klucze małymi literami, dziel na pierwszym dwukropku.', solution: imp(...F_IMP) + FIELDS + main(`Map<String, List<String>> fields = fields(List.of(
        "% komentarz: nie pole",
        "Domain Name: EXAMPLE.COM",
        "Name Server: ELLIOTT.NS.TEST",
        "Name Server: HERA.NS.TEST",
        "Registrar Abuse Contact Phone:",
        "Creation Date: 1995-08-14T04:00:00Z"));
System.out.println(fields.get("name server")); // [ELLIOTT.NS.TEST, HERA.NS.TEST]
System.out.println(fields.get("creation date")); // [1995-08-14T04:00:00Z]
System.out.println(fields.containsKey("registrar abuse contact phone")); // false, puste
System.out.println(fields.size()); // 3
// Zwykłe Map<String, String> zgubiłoby pierwszy serwer nazw.`, '') },
    12: { prompt: 'Serwer główny odsyła przez pole refer do drugiego, a ten do trzeciego. Napisz klienta, który idzie za wskazaniami, ale najwyżej 5 razy. Dodaj dwa serwery wskazujące na siebie.', hint: 'Porty lokalnych serwerów trzymaj w mapie nazwa → port. Limit chroni przed kręceniem się w kółko.', solution: imp(...S_IMP) + QUERY + SERWER + `static List<String> follow(Map<String, Integer> ports, String server, String domain) throws IOException {
    for (int step = 1; step <= 5; step++) {
        List<String> lines = query("localhost", ports.get(server), domain);
        String next = null;
        for (String line : lines) {
            if (line.startsWith("refer:")) next = line.substring(6).strip();
        }
        if (next == null || next.equals(server)) return lines; // wskazanie na siebie to koniec drogi
        System.out.println(server + " odsyła do " + next);
        server = next;
    }
    throw new IOException("za dużo odesłań");
}

` + main(`Map<String, Integer> ports = Map.of(
        "glowny", startWhois(Map.of("a.test", "refer: krajowy", "b.test", "refer: petla1"), 0),
        "krajowy", startWhois(Map.of("a.test", "refer: firmowy"), 0),
        "firmowy", startWhois(Map.of("a.test", "owner: Ala"), 0),
        "petla1", startWhois(Map.of("b.test", "refer: petla2"), 0),
        "petla2", startWhois(Map.of("b.test", "refer: petla1"), 0));
System.out.println(follow(ports, "glowny", "a.test")); // [owner: Ala] po dwóch odesłaniach
try {
    follow(ports, "glowny", "b.test");
} catch (IOException e) {
    System.out.println(e.getMessage()); // za dużo odesłań
}`) },
    13: { prompt: 'Zapytaj o listę domen. Jedna nazwa jest niepoprawna, druga nieznana. Zbierz wynik lub opis błędu dla każdej i zachowaj kolejność.', hint: 'LinkedHashMap i try wewnątrz pętli.', solution: imp(...S_IMP, LHM) + QUERY + SERWER + `static Map<String, String> askAll(int port, List<String> domains) {
    Map<String, String> result = new LinkedHashMap<>();
    for (String domain : domains) {
        try {
            if (!domain.matches("[a-zA-Z0-9.-]{1,253}")) throw new IllegalArgumentException("zła nazwa");
            result.put(domain, query("localhost", port, domain).get(0));
        } catch (IllegalArgumentException | IOException e) {
            result.put(domain, "błąd: " + e.getMessage());
        }
    }
    return result;
}

` + main(`int port = startWhois(Map.of("a.test", "owner: Ala", "b.test", "owner: Bartek"), 0);
askAll(port, List.of("b.test", "zła nazwa", "c.test", "a.test"))
        .forEach((domain, answer) -> System.out.println(domain + ": " + answer));
// b.test: owner: Bartek / zła nazwa: błąd: zła nazwa / c.test: No match for c.test / a.test: owner: Ala`) },
    14: { prompt: 'Rozpoznaj stan domeny z tekstu: ZAJETA, WOLNA albo NIE_WIADOMO. Nie zgaduj, gdy serwer pisze o limicie pytań.', hint: 'Najpierw limit, potem „no match” i „not found”, na końcu znane pole.', solution: imp(LI, 'util.Locale') + `enum Status { ZAJETA, WOLNA, NIE_WIADOMO }

static Status status(List<String> lines) {
    String text = String.join("\\n", lines).toLowerCase(Locale.ROOT);
    if (text.contains("limit exceeded")) return Status.NIE_WIADOMO;
    if (text.contains("no match") || text.contains("not found")) return Status.WOLNA;
    if (text.contains("domain name:") || text.contains("domain:")) return Status.ZAJETA;
    return Status.NIE_WIADOMO;
}

` + main(`System.out.println(status(List.of("Domain Name: EXAMPLE.COM"))); // ZAJETA
System.out.println(status(List.of("No match for \\"NIC-TU-NIE-MA.COM\\"."))); // WOLNA
System.out.println(status(List.of("Query limit exceeded, try later"))); // NIE_WIADOMO
System.out.println(status(List.of())); // NIE_WIADOMO
// Każdy rejestr pisze inaczej. To podpowiedź, a nie dowód, że domenę można kupić.`, '') },
    15: { prompt: 'Cztery pytania, każda odpowiedź po 150 ms. Porównaj pytanie po kolei i naraz. Ile naraz wypada pytać cudzy serwer?', hint: 'Wątki wirtualne w bloku try. Wyniki odbierz przez Future w kolejności zlecania.', solution: imp(...S_IMP, 'util.concurrent.Executors', 'util.concurrent.Future') + QUERY + SERWER + MS + main(`List<String> domains = List.of("a.test", "b.test", "c.test", "d.test");
int port = startWhois(Map.of("a.test", "1", "b.test", "2", "c.test", "3", "d.test", "4"), 150);

long begin = System.nanoTime();
for (String domain : domains) query("localhost", port, domain);
System.out.println("po kolei: " + millisSince(begin) + " ms"); // ponad 600

begin = System.nanoTime();
List<String> answers = new ArrayList<>();
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    List<Future<List<String>>> futures = new ArrayList<>();
    for (String domain : domains) futures.add(pool.submit(() -> query("localhost", port, domain)));
    for (Future<List<String>> future : futures) answers.addAll(future.get());
}
System.out.println("naraz: " + millisSince(begin) + " ms " + answers); // zwykle 150-250, [1, 2, 3, 4]
// Cudzy serwer pytaj po kolei albo po dwa. Tłum pytań kończy się blokadą.`) },
    16: { prompt: 'Zrób grzecznego klienta: między początkami kolejnych pytań co najmniej 100 ms. Zmierz 4 pytania zadane od razu po sobie.', hint: 'Zapamiętaj najbliższą dozwoloną chwilę i śpij do niej.', solution: MS + `static class Pace {
    private final long gapNanos;
    private long next = System.nanoTime();

    Pace(long gapMillis) {
        this.gapNanos = gapMillis * 1_000_000;
    }

    synchronized void await() throws InterruptedException {
        long wait = next - System.nanoTime();
        if (wait > 0) Thread.sleep(wait / 1_000_000 + 1);
        next = System.nanoTime() + gapNanos;
    }
}

` + main(`Pace pace = new Pace(100);
long begin = System.nanoTime();
for (int i = 1; i <= 4; i++) {
    pace.await();
    System.out.println("pytanie " + i); // tu byłoby query(…)
}
System.out.println("co najmniej 300 ms: " + (millisSince(begin) >= 300)); // true, pierwsze bez czekania`, 'InterruptedException') },
    17: { prompt: 'Masz daty wygaśnięcia czterech domen. Wypisz je od najbliższej z liczbą dni i ostrzeżeniem: poniżej 30 dni „odnów”, po terminie „WYGASŁA”.', hint: 'ChronoUnit.DAYS.between(). Dzień dzisiejszy podaj jako stałą, by wynik był zawsze ten sam.', solution: imp(LD, 'time.temporal.ChronoUnit', MAP, 'util.TreeMap') + `static String advice(long days) {
    if (days < 0) return "WYGASŁA";
    return days < 30 ? "odnów" : "w porządku";
}

` + main(`LocalDate today = LocalDate.of(2027, 3, 1);
Map<LocalDate, String> expiry = new TreeMap<>(Map.of( // porządek według daty
        LocalDate.of(2027, 8, 13), "sklep.test",
        LocalDate.of(2027, 3, 20), "blog.test",
        LocalDate.of(2027, 2, 27), "stary.test",
        LocalDate.of(2027, 3, 31), "nowy.test"));
expiry.forEach((date, domain) -> {
    long days = ChronoUnit.DAYS.between(today, date);
    System.out.println(domain + " " + days + " " + advice(days));
});
// stary.test -2 WYGASŁA, blog.test 19 odnów, nowy.test 30 w porządku, sklep.test 165 w porządku`, '') },
    18: { prompt: 'Rozróżnij, na którym etapie zawiodło pytanie: łączenie czy czekanie na odpowiedź. Sprawdź adres 192.0.2.1 i serwer, który milczy.', hint: 'Zmienna z nazwą etapu ustawiana przed każdym krokiem. Oba przypadki to SocketTimeoutException.', solution: imp(...S_IMP) + SERWER + `static String check(String ip, int port) {
    String stage = "łączenie";
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(ip, port), 300);
        stage = "czekanie na odpowiedź";
        socket.setSoTimeout(300);
        socket.getOutputStream().write("a.test\\r\\n".getBytes(StandardCharsets.UTF_8));
        socket.getInputStream().read();
        return "odpowiedział";
    } catch (IOException e) {
        return "zawiodło: " + stage;
    }
}

` + main(`int slow = startWhois(Map.of(), 2000);
int fast = startWhois(Map.of(), 0);
System.out.println(check("192.0.2.1", 43)); // zawiodło: łączenie
System.out.println(check("127.0.0.1", slow)); // zawiodło: czekanie na odpowiedź
System.out.println(check("127.0.0.1", fast)); // odpowiedział`) },
    19: { prompt: 'Napisz parseDate(tekst) dla trzech zapisów: „1992-01-01”, „1995-08-14T04:00:00Z” i „1998.01.26 12:00:00”. Dla „not defined” zwróć pusty Optional.', hint: 'Weź pierwsze 10 znaków i zamień kropki na kreski.', solution: imp(LD, 'time.format.DateTimeParseException', OPT) + `static Optional<LocalDate> parseDate(String text) {
    if (text.length() < 10) return Optional.empty();
    try {
        return Optional.of(LocalDate.parse(text.substring(0, 10).replace('.', '-')));
    } catch (DateTimeParseException e) {
        return Optional.empty();
    }
}

` + main(`for (String text : new String[]{"1992-01-01", "1995-08-14T04:00:00Z", "1998.01.26 12:00:00", "not defined", ""}) {
    System.out.println("[" + text + "] " + parseDate(text).map(date -> date.toString()).orElse("brak daty"));
}
// 1992-01-01, 1995-08-14, 1998-01-26, brak daty, brak daty
// Godziny tu gubimy. Do ostrzegania z miesięcznym zapasem to wystarcza.`, '') },
    20: { prompt: 'Wczytaj odpowiedź przez in.lines().toList(). Co poleci przy przekroczeniu limitu czasu? Zamień to z powrotem na zwykły IOException.', hint: 'Strumień nie może rzucić IOException, więc pakuje go w UncheckedIOException.', solution: imp(...S_IMP, 'io.UncheckedIOException') + SERWER + `static List<String> ask(int port, int readLimit) throws IOException {
    try (Socket socket = new Socket(InetAddress.getLoopbackAddress(), port)) {
        socket.setSoTimeout(readLimit);
        socket.getOutputStream().write("a.test\\r\\n".getBytes(StandardCharsets.UTF_8));
        BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
        return in.lines().toList();
    } catch (UncheckedIOException e) {
        throw e.getCause(); // w środku jest prawdziwy IOException
    }
}

` + main(`int port = startWhois(Map.of("a.test", "owner: Ala\\ncity: Gdynia"), 300);
System.out.println(ask(port, 2000)); // [owner: Ala, city: Gdynia]
try {
    ask(port, 100);
} catch (IOException e) {
    System.out.println(e.getClass().getSimpleName()); // SocketTimeoutException
}`) },
    21: { prompt: 'Przygotuj nazwę od użytkownika: usuń spacje z brzegów, zamień polskie litery przez IDN.toASCII() i odrzuć dopisaną drugą linię. Sprawdź „ Żółw.pl ”, „a.pl\\r\\nb.pl” i pusty tekst.', hint: 'Najpierw sprawdź znaki sterujące, potem zamień, na końcu dopasuj do [a-z0-9.-].', solution: imp('net.IDN', 'util.Locale') + `static String clean(String input) {
    String text = input.strip();
    if (text.isEmpty()) throw new IllegalArgumentException("pusta nazwa");
    if (text.chars().anyMatch(c -> Character.isISOControl(c))) throw new IllegalArgumentException("niedozwolony znak");
    String ascii = IDN.toASCII(text.toLowerCase(Locale.ROOT));
    if (!ascii.matches("[a-z0-9.-]{1,253}")) throw new IllegalArgumentException("zła nazwa");
    return ascii;
}

` + main(`for (String input : new String[]{" Żółw.pl ", "Sklep.PL", "a.pl\\r\\nb.pl", "", "a b.pl"}) {
    try {
        System.out.println(clean(input));
    } catch (IllegalArgumentException e) {
        System.out.println("odrzucone: " + e.getMessage());
    }
}
// xn--w-uga1v8h.pl, sklep.pl, odrzucone: niedozwolony znak, odrzucone: pusta nazwa, odrzucone: …`, '') },
    22: { prompt: 'Serwer odsyła 5000 linii. Wczytaj najwyżej 100 i zaznacz, że odpowiedź ucięto. Czemu taki limit jest potrzebny?', hint: 'Zły lub popsuty serwer może wysyłać bez końca i zapełnić pamięć.', solution: imp(LI, AL, BR, IOE, SR) + `record Answer(List<String> lines, boolean truncated) { }

static Answer read(BufferedReader in, int max) throws IOException {
    List<String> lines = new ArrayList<>();
    String line;
    while ((line = in.readLine()) != null) {
        if (lines.size() == max) return new Answer(lines, true); // jest coś ponad limit
        lines.add(line);
    }
    return new Answer(lines, false);
}

` + main(`for (int count : new int[]{5000, 100, 3}) {
    BufferedReader in = new BufferedReader(new StringReader("linia\\n".repeat(count))); // zamiast gniazda
    Answer answer = read(in, 100);
    System.out.println(count + ": wczytano " + answer.lines().size() + ", ucięte " + answer.truncated());
}
// 5000: 100, true / 100: 100, false / 3: 3, false
// Jedna linia bez końca nadal byłaby groźna. Wtedy licz też znaki.`, 'IOException') },
    23: { prompt: 'Różne serwery nazywają datę wygaśnięcia inaczej. Napisz first(pola, nazwy…), która zwraca pierwsze istniejące pole. Sprawdź trzy odpowiedzi.', hint: 'Nazwy: „registry expiry date”, „expires”, „renewal date”.', solution: imp(MAP, OPT) + `static Optional<String> first(Map<String, String> fields, String... names) {
    for (String name : names) {
        String value = fields.get(name);
        if (value != null) return Optional.of(value);
    }
    return Optional.empty();
}

` + main(`String[] names = {"registry expiry date", "expires", "renewal date"};
System.out.println(first(Map.of("registry expiry date", "2027-08-13"), names).orElse("brak")); // 2027-08-13
System.out.println(first(Map.of("renewal date", "2028.04.26"), names).orElse("brak")); // 2028.04.26
System.out.println(first(Map.of("domain", "ORG"), names).orElse("brak")); // brak`, '') },
    24: { prompt: 'Jedne serwery odpowiadają w UTF-8, inne w ISO-8859-2. Spróbuj ścisłego UTF-8, a gdy bajty nie pasują, użyj drugiego. Sprawdź „Łódź” w obu.', hint: 'UTF_8.newDecoder() zgłasza CharacterCodingException. new String() po cichu wstawia znak �.', solution: imp('nio.ByteBuffer', 'nio.charset.CharacterCodingException', 'nio.charset.Charset', SC) + `static String decode(byte[] bytes) {
    try {
        return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).toString();
    } catch (CharacterCodingException e) {
        return new String(bytes, Charset.forName("ISO-8859-2"));
    }
}

` + main(`byte[] modern = "Łódź".getBytes(StandardCharsets.UTF_8);
byte[] old = "Łódź".getBytes(Charset.forName("ISO-8859-2"));
System.out.println(modern.length + " i " + old.length + " bajty"); // 7 i 4
System.out.println(decode(modern) + " " + decode(old)); // Łódź Łódź
System.out.println("zwykły String zgubi litery: " + !new String(old, StandardCharsets.UTF_8).equals("Łódź")); // true`, '') },
    25: { prompt: 'Wypisz równą tabelę: domena, stan i liczba pól dla trzech gotowych odpowiedzi. Długą nazwę skróć do 14 znaków z „…”.', hint: 'printf("%-14s %-6s %3d%n", …).', solution: imp(LI, MAP, LHM) + `static String shorten(String text, int max) {
    return text.length() <= max ? text : text.substring(0, max - 1) + "…";
}

` + main(`Map<String, List<String>> answers = new LinkedHashMap<>();
answers.put("sklep.test", List.of("domain: SKLEP", "owner: Ala", "created: 2020-01-01"));
answers.put("bardzo-dluga-nazwa.test", List.of("domain: X"));
answers.put("brak.test", List.of("No match for brak.test"));
System.out.printf("%-14s %-6s %3s%n", "domena", "stan", "pól");
answers.forEach((domain, lines) -> {
    long fields = lines.stream().filter(line -> line.contains(": ")).count();
    System.out.printf("%-14s %-6s %3d%n", shorten(domain, 14), fields > 0 ? "zajęta" : "wolna", fields);
});
// sklep.test zajęta 3, bardzo-dluga-… zajęta 1, brak.test wolna 0`, '') },
    26: { prompt: 'Napisz własny serwer WHOIS odporny na klientów: nie zwraca uwagi na wielkość liter, odrzuca pytania dłuższe niż 50 znaków i nie czeka na milczących dłużej niż 200 ms.', hint: 'Czytaj znak po znaku do \\n lub limitu. setSoTimeout() po stronie serwera.', solution: imp(SO, SS, IA, IOE, SC, MAP, STE, 'io.InputStream', 'util.Locale') + `static final Map<String, String> DATA = Map.of("sklep.test", "owner: Ala");

static String readQuestion(InputStream in) throws IOException {
    StringBuilder text = new StringBuilder();
    int b;
    while ((b = in.read()) != -1 && b != '\\n') {
        if (text.length() == 50) return null; // za długie, nie zbieraj dalej
        text.append((char) b);
    }
    return text.toString().strip().toLowerCase(Locale.ROOT);
}

static void serve(Socket client) {
    try (client) {
        client.setSoTimeout(200);
        String answer;
        try {
            String question = readQuestion(client.getInputStream());
            answer = question == null ? "za długie pytanie" : DATA.getOrDefault(question, "no match");
        } catch (SocketTimeoutException e) {
            answer = "za wolno";
        }
        client.getOutputStream().write((answer + "\\r\\n").getBytes(StandardCharsets.UTF_8));
    } catch (IOException e) {
        System.out.println("klient zniknął");
    }
}

static String ask(ServerSocket server, String text) throws IOException {
    try (Socket socket = new Socket(server.getInetAddress(), server.getLocalPort())) {
        Socket client = server.accept();
        Thread.startVirtualThread(() -> serve(client));
        socket.setSoTimeout(3000);
        socket.getOutputStream().write(text.getBytes(StandardCharsets.UTF_8));
        return new String(socket.getInputStream().readAllBytes(), StandardCharsets.UTF_8).strip();
    }
}

` + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    System.out.println(ask(server, "SKLEP.test\\r\\n")); // owner: Ala
    System.out.println(ask(server, "brak.test\\r\\n")); // no match
    System.out.println(ask(server, "x".repeat(51))); // za długie pytanie
    System.out.println(ask(server, "sklep.te")); // za wolno, bo bez końca linii
}`, 'IOException') },
    27: { prompt: 'Ponawiaj pytanie najwyżej 4 razy z przerwami 50, 100, 200 ms, ale tylko przy IOException. Zły argument ma od razu przerwać. Sprawdź usługę, która działa za trzecim razem.', hint: 'Po ostatniej porażce rzuć ostatni wyjątek i już nie śpij.', solution: imp(IOE) + `interface Call {
    String run() throws IOException;
}

static String withRetry(Call call, int attempts) throws IOException, InterruptedException {
    long pause = 50;
    for (int attempt = 1; ; attempt++) {
        try {
            return call.run();
        } catch (IOException e) { // inne wyjątki lecą dalej od razu
            if (attempt == attempts) throw e;
            System.out.println("próba " + attempt + " nieudana, czekam " + pause + " ms");
            Thread.sleep(pause);
            pause *= 2;
        }
    }
}

` + main(`int[] calls = {0};
String answer = withRetry(() -> {
    if (++calls[0] < 3) throw new IOException("zajęty");
    return "owner: Ala";
}, 4);
System.out.println(answer + " po próbach: " + calls[0]); // owner: Ala po próbach: 3, przerwy 50 i 100 ms

calls[0] = 0;
try {
    withRetry(() -> {
        calls[0]++;
        throw new IllegalArgumentException("zła nazwa domeny");
    }, 4);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage() + ", prób " + calls[0]); // zła nazwa domeny, prób 1
}`) },
    28: { prompt: 'Zamiast napisów „ok”, „timeout” użyj sealed interface z trzema wynikami: Found, NotFound i Failed(powód, czy ponowić). Opisz każdy przez switch.', hint: 'record w środku interfejsu. switch bez default, bo kompilator zna wszystkie przypadki.', solution: imp(IOE, LI, STE) + `sealed interface Result {
    record Found(List<String> lines) implements Result { }
    record NotFound() implements Result { }
    record Failed(String reason, boolean retry) implements Result { }
}

interface Source {
    List<String> lines() throws IOException;
}

static Result ask(Source source) {
    try {
        List<String> lines = source.lines();
        if (lines.isEmpty()) return new Result.Failed("pusta odpowiedź", true);
        return lines.get(0).startsWith("No match") ? new Result.NotFound() : new Result.Found(lines);
    } catch (SocketTimeoutException e) {
        return new Result.Failed("za wolno", true);
    } catch (IOException e) {
        return new Result.Failed(e.getMessage(), false);
    }
}

static String describe(Result result) {
    return switch (result) {
        case Result.Found found -> "znaleziono, linii " + found.lines().size();
        case Result.NotFound missing -> "nie ma takiej domeny";
        case Result.Failed failed -> failed.reason() + (failed.retry() ? ", spróbuj później" : ", popraw ustawienia");
    };
}

` + main(`System.out.println(describe(ask(() -> List.of("owner: Ala", "city: Gdynia")))); // znaleziono, linii 2
System.out.println(describe(ask(() -> List.of("No match for x.test")))); // nie ma takiej domeny
System.out.println(describe(ask(() -> List.of()))); // pusta odpowiedź, spróbuj później
System.out.println(describe(ask(() -> { throw new SocketTimeoutException(); }))); // za wolno, spróbuj później
System.out.println(describe(ask(() -> { throw new IOException("nieznany serwer"); }))); // nieznany serwer, popraw ustawienia`, '') },
    29: { prompt: 'W poczcie (POP3) odpowiedź kończy linia z samą kropką, a prawdziwa kropka na początku linii jest podwojona. Wczytaj dwie odpowiedzi z jednego połączenia.', hint: 'Linia "." to koniec. Z linii ".." na początku usuń jedną kropkę. null to zerwana odpowiedź.', solution: imp(BR, IOE, SR, LI, AL) + `static List<String> readUntilDot(BufferedReader in) throws IOException {
    List<String> lines = new ArrayList<>();
    while (true) {
        String line = in.readLine();
        if (line == null) throw new IOException("urwana odpowiedź");
        if (line.equals(".")) return lines;
        lines.add(line.startsWith(".") ? line.substring(1) : line);
    }
}

` + main(`String fromServer = "Cześć\\r\\n..kropka na początku\\r\\n.\\r\\nDruga\\r\\n.\\r\\nUrw";
BufferedReader in = new BufferedReader(new StringReader(fromServer)); // zamiast gniazda
System.out.println(readUntilDot(in)); // [Cześć, .kropka na początku]
System.out.println(readUntilDot(in)); // [Druga]
try {
    readUntilDot(in);
} catch (IOException e) {
    System.out.println(e.getMessage()); // urwana odpowiedź
}
// Dzięki znakowi końca połączenie zostaje otwarte. WHOIS tak nie umie.`, 'IOException') },
    30: { prompt: 'Połącz wszystko: Domain(nazwa, właściciel, wygasa, serwery) z serwera głównego przez pole refer, z ponowieniem i sprawdzaniem nazwy. Sprawdź domenę dobrą, nieznaną i złą nazwę.', hint: 'Osobne metody: pytanie, pola, droga przez refer, składanie wyniku.', solution: imp(...S_IMP, ...F_IMP, LD, OPT) + QUERY + SERWER + FIELDS + `record Domain(String name, String owner, LocalDate expires, List<String> servers) { }

static Map<String, List<String>> ask(int port, String domain) throws IOException {
    try {
        return fields(query("localhost", port, domain));
    } catch (IOException e) {
        return fields(query("localhost", port, domain)); // jedno ponowienie, samo pytanie niczego nie zmienia
    }
}

static Optional<Domain> find(Map<String, Integer> ports, String name) throws IOException {
    if (!name.matches("[a-z0-9.-]{1,253}")) throw new IllegalArgumentException("zła nazwa: " + name);
    Map<String, List<String>> fields = ask(ports.get("glowny"), name);
    if (fields.containsKey("refer")) fields = ask(ports.get(fields.get("refer").get(0)), name);
    if (!fields.containsKey("domain")) return Optional.empty();
    return Optional.of(new Domain(
            fields.get("domain").get(0),
            fields.getOrDefault("owner", List.of("ukryty")).get(0),
            fields.containsKey("expires") ? LocalDate.parse(fields.get("expires").get(0).substring(0, 10)) : null,
            fields.getOrDefault("name server", List.of())));
}

` + main(`Map<String, Integer> ports = Map.of(
        "glowny", startWhois(Map.of("sklep.test", "% serwer główny\\nrefer:  krajowy"), 0),
        "krajowy", startWhois(Map.of("sklep.test",
                "domain: SKLEP.TEST\\nexpires: 2027-08-13T04:00:00Z\\nName Server: ns1.test\\nName Server: ns2.test"), 0));
for (String name : List.of("sklep.test", "brak.test", "zła nazwa")) {
    try {
        System.out.println(find(ports, name).map(domain -> domain.toString()).orElse(name + ": nie ma"));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}
// Domain[name=SKLEP.TEST, owner=ukryty, expires=2027-08-13, servers=[ns1.test, ns2.test]]
// brak.test: nie ma
// zła nazwa: zła nazwa`) },
  },
  quiz: {
    1: Q('A', 'O co pytasz serwer WHOIS?', ['O dane rejestracji domeny lub adresu', 'O treść strony www', 'O hasło właściciela domeny', 'O to, ile osób odwiedziło wczoraj stronę'], 'Dowiesz się np. kiedy domena wygasa i kto ją obsługuje. Dane osób prywatnych są zwykle ukryte.'),
    2: Q('B', 'Na jakim porcie działa WHOIS?', ['80', '43', '443', '53'], 'To protokół bezpośrednio na TCP, bez HTTP i bez szyfrowania.'),
    3: Q('B', 'Jak klient mówi serwerowi WHOIS „to całe pytanie”?', ['Zamyka gniazdo', 'Wysyła \\r\\n', 'Wysyła długość pytania', 'Czeka dwie sekundy, nie wysyłając niczego'], 'Serwer czyta jedną linię. Bez końca linii czeka na resztę.'),
    4: Q('A', 'Po czym poznasz koniec odpowiedzi WHOIS?', ['Serwer zamyka połączenie', 'Przychodzi pusta linia', 'Przychodzi słowo END', 'Mija dokładnie jedna sekunda od pytania'], 'readLine() zwraca wtedy null. Pustych linii w środku odpowiedzi jest zwykle kilka.'),
    5: Q('D', 'Czy odpowiedzi WHOIS mają jeden, stały układ?', ['Tak, to JSON', 'Tak, zawsze 20 linii', 'Tak, ustalony razem z numerem portu', 'Nie, każdy serwer pisze po swojemu'], 'Różnią się nazwy pól, daty i kolejność. Szukaj po nazwie, a brak pola traktuj jako coś normalnego.'),
    6: Q('B', 'Czemu przy obcym serwerze limit czasu jest ważniejszy niż przy własnym?', ['Bo obcy używa innych portów', 'Bo nie masz wpływu na jego awarie i sieć', 'Bo obcy zawsze odpowiada wolniej niż sekundę', 'Bo bez limitu Java nie pozwala na połączenie'], 'U siebie widzisz obie strony. Tam możesz tylko zdecydować, jak długo chcesz czekać.'),
    7: Q('B', 'Do czego służy whois.iana.org?', ['Sprzedaje domeny', 'Wskazuje serwer właściwy dla danej końcówki', 'Przechowuje dane wszystkich domen świata', 'Zamienia nazwy domen na adresy IP'], 'To dobry początek. Dla wikipedia.org odsyła w polu refer do serwera domen .org.'),
    8: Q('B', 'Co zastępuje WHOIS w nowych programach?', ['FTP', 'RDAP, czyli JSON przez HTTPS', 'WHOIS 2 na porcie 44', 'Pytanie do DNS o rekord z nazwiskiem'], 'Dostajesz stałe nazwy pól, szyfrowanie i kody błędów HTTP. Zamiast Socket wystarczy HttpClient.'),
    9: Q('A', 'Serwer milczy dłużej niż setSoTimeout(). Jaki wyjątek dostaniesz?', ['SocketTimeoutException', 'ConnectException', 'UnknownHostException', 'InterruptedException'], 'To rodzaj IOException, więc jego catch musi stać wyżej.'),
    10: Q('A', 'Wysłałeś samo „example.com”, bez końca linii. Co zrobi prawdziwy serwer?', ['Poczeka, a potem zerwie połączenie', 'Odpowie normalnie', 'Dopisze koniec linii za Ciebie', 'Odeśle listę podobnych domen do wyboru'], 'U Ciebie wygląda to jak „Connection reset” albo przekroczony limit czasu.'),
    11: Q('C', 'Co wypisze:', ['null', 'refer', 'whois.publicinterestregistry.org', 'refer: whois.publicinterestregistry.org'], 'substring() odcina nazwę pola, a strip() spacje.', M('', 'String line = "refer:        whois.publicinterestregistry.org";\nSystem.out.println(line.substring("refer:".length()).strip());')),
    12: Q('D', 'Czemu println() nie jest najlepsze do wysłania pytania WHOIS?', ['Bo nie wysyła tekstu', 'Bo dodaje spację na początku', 'Bo działa tylko w konsoli', 'Bo na Linuksie kończy linię samym \\n'], 'Protokół mówi \\r\\n. Wiele serwerów wybaczy, ale nie wszystkie. Wpisz oba znaki samodzielnie.'),
    13: Q('A', 'Co wypisze:', ['2026-08-14T08:01:43Z', '2026-08-14T08', '43Z', 'Updated Date'], 'Limit 2 dzieli tylko na pierwszym dwukropku, więc godzina zostaje cała.', M('', 'String line = "Updated Date: 2026-08-14T08:01:43Z";\nSystem.out.println(line.split(":", 2)[1].strip());')),
    14: Q('B', 'A co da split(":")[1] bez limitu dla „Updated Date: 2026-08-14T08:01:43Z”?', ['Całą datę z godziną', '2026-08-14T08 ze spacją na początku', 'Samo 43Z', 'Wyjątek, bo dwukropków jest kilka'], 'Napis rozpadł się na cztery części. To cichy błąd: wynik wygląda prawie dobrze.'),
    15: Q('D', 'Linia „Registrar Abuse Contact Phone:” nie ma nic po dwukropku. Co z nią zrobić?', ['Rzucić wyjątek', 'Wziąć wartość z następnej linii', 'Uznać całą odpowiedź za popsutą', 'Potraktować pole jako puste'], 'Uwaga: split(":")[1] rzuciłby tu ArrayIndexOutOfBoundsException.'),
    16: Q('A', 'Co wypisze:', ['1', '2', '0', 'wyjątek'], 'split() bez limitu pomija puste części na końcu, więc zostaje sama nazwa pola.', M('', 'System.out.println("Phone:".split(":").length);')),
    17: Q('B', 'Co znaczy pole refer w odpowiedzi?', ['Ostatnia zmiana domeny', 'Serwer, który wie więcej', 'Strona, z której przyszedłeś', 'Domena, która przekierowuje na inną stronę'], 'Otwierasz nowe połączenie, tym razem z tamtym serwerem, i zadajesz to samo pytanie.'),
    18: Q('B', 'Idziesz za polem refer. Czemu ograniczyć liczbę kroków?', ['Bo Java pozwala na najwyżej 5 gniazd', 'Bo serwery mogą odsyłać do siebie nawzajem', 'Bo każdy krok zmienia nazwę domeny', 'Bo po drugim kroku dane są już nieaktualne'], 'Bez limitu program krążyłby bez końca. Tak samo ogranicza się przekierowania w HTTP.'),
    19: Q('D', 'Pole „Name Server” występuje trzy razy, a masz Map<String, String>. Co się stanie?', ['Mapa zapamięta wszystkie trzy', 'Poleci wyjątek przy drugim', 'Wartości skleją się w jeden napis', 'Zostanie tylko ostatnia wartość'], 'Użyj Map<String, List<String>> i computeIfAbsent().'),
    20: Q('A', 'Co wypisze:', ['[ns1, ns2]', '[ns2]', '[ns1]', '{ns=[ns1, ns2]}'], 'Dla powtórzonego pola dopisujemy do tej samej listy.', M('', 'Map<String, List<String>> fields = new HashMap<>();\nfor (String line : List.of("ns:ns1", "ns:ns2")) {\n    String[] parts = line.split(":", 2);\n    fields.computeIfAbsent(parts[0], key -> new ArrayList<>()).add(parts[1]);\n}\nSystem.out.println(fields.get("ns"));')),
    21: Q('D', 'Czemu lines.get(6) to zły sposób na znalezienie właściciela?', ['Bo listy liczy się od 1', 'Bo get() pyta serwer jeszcze raz', 'Bo szósta linia jest zawsze pusta', 'Bo kolejność i liczba linii się zmieniają'], 'Wystarczy, że serwer doda jeden komentarz. Szukaj po nazwie pola.'),
    22: Q('C', 'Pytasz o tę samą domenę 100 razy dziennie. Co poprawi program?', ['Szybszy procesor', 'Dłuższy limit odczytu', 'Zapamiętanie odpowiedzi na kilka godzin', 'Otwarcie stu połączeń naraz, żeby skrócić czas'], 'Daty domen zmieniają się raz na rok. Serwer nie uzna Cię też za natręta.'),
    23: Q('C', 'Serwer pisze „Query limit exceeded”. Co zrobi dobry program?', ['Zapyta natychmiast jeszcze raz', 'Uzna domenę za wolną', 'Odczeka i zapyta później', 'Zmieni adres IP, żeby obejść ograniczenie'], 'To nie jest odpowiedź o domenie. Pytaj rzadziej i zapamiętuj wyniki.'),
    24: Q('A', 'Co wypisze:', ['nie wiadomo', 'wolna', 'zajęta', 'wyjątek'], 'Tekst o limicie nie zawiera ani „no match”, ani pola z domeną.', M('static String status(String text) {\n    String t = text.toLowerCase();\n    if (t.contains("no match")) return "wolna";\n    if (t.contains("domain:")) return "zajęta";\n    return "nie wiadomo";\n}', 'System.out.println(status("Query limit exceeded"));')),
    25: Q('C', 'Brak odpowiedzi serwera program pokazuje jako „domena wolna”. Czemu to groźne?', ['Bo domena zniknie z DNS', 'Bo użytkownik zobaczy pustą stronę', 'Bo awaria udaje prawdziwą informację', 'Bo wolnych domen nie wolno pokazywać'], 'Dodaj trzeci stan: „nie wiadomo”. Błąd to nie to samo co odpowiedź „nie”.'),
    26: Q('C', 'Użytkownik wpisał „a.pl\\r\\nb.pl”. Co zobaczy serwer protokołu z jedną linią na polecenie?', ['Jedną nazwę z dziwnymi znakami', 'Nic, TCP usunie końce linii', 'Dwa polecenia', 'Polecenie z pierwszą nazwą i pustym hasłem'], 'To wstrzyknięcie linii. Odrzuć znaki sterujące przed wysłaniem czegokolwiek od użytkownika.'),
    27: Q('D', 'Co wypisze:', ['true true', 'false true', 'false false', 'true false'], 'Druga nazwa ma znak nowej linii, którego wzorzec nie dopuszcza.', M('static boolean ok(String name) {\n    return name.matches("[a-z0-9.-]+");\n}', 'System.out.println(ok("sklep.pl") + " " + ok("a.pl\\nb.pl"));')),
    28: Q('C', 'Domena „żółw.pl” ma polskie litery. Co wysłać do serwera?', ['żółw.pl w ISO-8859-2', 'zolw.pl bez ogonków', 'Zapis xn--… z IDN.toASCII()', 'Kody liter oddzielone przecinkami i kropką'], 'zolw.pl to zupełnie inna domena. DNS i rejestry używają zapisu xn--.'),
    29: Q('C', 'Co wypisze:', ['żółw.pl', 'zolw.pl', 'true', 'false'], 'Nazwa z polskimi literami dostaje zapis zaczynający się od xn--.', M('', 'System.out.println(IDN.toASCII("żółw.pl").startsWith("xn--"));')),
    30: Q('D', 'Jak ręcznie sprawdzić serwer tekstowy, zanim napiszesz klienta?', ['Otworzyć go w edytorze tekstu', 'Nie da się bez Javy', 'Wysłać mu e-mail z pytaniem', 'Połączyć się przez telnet lub nc i pisać'], 'Np. nc whois.iana.org 43, potem nazwa i Enter. Od razu widać, jak wygląda rozmowa.'),
    31: Q('B', 'Program działa z telnetem, a z Javy cisza. Co sprawdzasz najpierw?', ['Wersję Javy', 'Czy wysyłasz koniec linii i flush()', 'Czy serwer lubi Javę', 'Czy klasa z klientem jest publiczna'], 'W telnecie Enter dodaje koniec linii sam. W programie musisz zrobić to Ty.'),
    32: Q('A', 'Czemu osobno pobierać tekst i osobno go analizować?', ['Analizę sprawdzisz testem bez internetu', 'Bo readLine() nie działa w jednej metodzie z split()', 'Bo Java wymaga dwóch klas na protokół', 'Bo tekst z sieci trzeba najpierw zapisać na dysk'], 'Zapisz kilka prawdziwych odpowiedzi w plikach testowych i podawaj je metodzie.'),
    33: Q('A', 'Co wypisze:', ['2', '3', '4', '1'], 'Komentarz i pusta linia zostały pominięte.', M('', 'String text = "% komentarz\\ndomain: ORG\\n\\nrefer: whois.publicinterestregistry.org\\n";\nvar in = new BufferedReader(new StringReader(text));\nint fields = 0;\nString line;\nwhile ((line = in.readLine()) != null) {\n    if (!line.isBlank() && !line.startsWith("%")) fields++;\n}\nSystem.out.println(fields);')),
    34: Q('C', 'Czemu do testu klienta wystarczy StringReader zamiast gniazda?', ['Bo StringReader łączy się z localhost', 'Bo gniazda nie działają w testach', 'Bo BufferedReader czyta z dowolnego Reader', 'Bo StringReader sprawdza poprawność protokołu'], 'Metoda przyjmująca BufferedReader nie wie, skąd płynie tekst. To ułatwia sprawdzanie dziwnych przypadków.'),
    35: Q('D', 'Serwer wysyła jedną literę co sekundę. Limit odczytu to 3 s. Co się stanie?', ['Wyjątek po 3 s', 'Serwer zostanie rozłączony', 'Odczyt zwróci null', 'Limit nigdy nie zadziała'], 'Każda litera zeruje odliczanie. Potrzebny jest też własny limit na całą odpowiedź.'),
    36: Q('A', 'Liczysz, ile czasu zostało, i wychodzi 0. Czemu setSoTimeout(0) to błąd?', ['Bo 0 oznacza brak limitu', 'Bo rzuca wyjątek', 'Bo zamyka gniazdo', 'Bo czas liczony jest wtedy w minutach'], 'Gdy czas się skończył, przerwij sam, zanim ustawisz zero.'),
    37: Q('B', 'Co wypisze:', ['300', '200', '500', '0'], 'Do końca całości zostało 200 ms, mniej niż zwykłe 300 na odczyt.', M('', 'long total = 500, used = 300;\nSystem.out.println(Math.min(300, total - used));')),
    38: Q('A', 'Zły serwer wysyła linie bez końca, bardzo szybko. Co Cię ochroni?', ['Limit liczby linii i znaków', 'Limit na jeden odczyt', 'Większa pamięć programu', 'Dłuższy limit połączenia z serwerem'], 'Limity czasu nie wystarczą, bo w kilka sekund szybkie łącze przyśle setki megabajtów.'),
    39: Q('B', 'Data „1998.01.26 12:00:00” z polskiego serwera. LocalDate.parse() rzuca wyjątek. Czemu?', ['Bo data jest zbyt stara', 'Bo oczekuje zapisu 1998-01-26', 'Bo miesiąc musi być słowem', 'Bo godzina powinna być przed datą, a nie po niej'], 'Podaj własny DateTimeFormatter albo przygotuj tekst przed zamianą.'),
    40: Q('C', 'Co wypisze:', ['1998.01.26', 'wyjątek', '1998-01-26', '26-01-1998'], 'Bierzemy 10 znaków, kropki zamieniamy na kreski i LocalDate już to rozumie.', M('', 'String text = "1998.01.26 12:00:00";\nSystem.out.println(LocalDate.parse(text.substring(0, 10).replace(\'.\', \'-\')));')),
    41: Q('D', 'Pole „renewal date” ma wartość „not defined”. Co powinien zrobić program?', ['Wstawić dzisiejszą datę', 'Wstawić 1970-01-01', 'Zakończyć się błędem', 'Zapisać brak daty'], 'Zmyślona data uruchomi fałszywy alarm. Użyj Optional albo null opisanego w kodzie.'),
    42: Q('A', 'Co wypisze:', ['19', '20', '18', '-19'], 'DAYS.between() liczy dni od pierwszej daty do drugiej.', M('', 'LocalDate today = LocalDate.of(2027, 3, 1);\nLocalDate expires = LocalDate.of(2027, 3, 20);\nSystem.out.println(java.time.temporal.ChronoUnit.DAYS.between(today, expires));')),
    43: Q('B', 'Firmowa domena wygasła i nikt nie zauważył. Skutek?', ['Nic, domena jest na zawsze', 'Znika strona i poczta, a nazwę może kupić obcy', 'Strona działa, tylko bez HTTPS', 'Strona zwalnia, dopóki ktoś nie zapłaci'], 'Dlatego warto codziennie sprawdzać datę i ostrzegać z dużym zapasem.'),
    44: Q('D', 'Program pilnujący dat przestał dostawać odpowiedzi i milczy. Co jest źle?', ['Nic, brak wiadomości to dobra wiadomość', 'Za krótki zapas dni', 'Za dużo sprawdzanych domen', 'Brak alarmu, gdy samo sprawdzanie zawodzi'], 'Cisza musi znaczyć „sprawdziłem i jest dobrze”, a nie „nie działam”.'),
    45: Q('B', 'Które polecenie protokołu bezpiecznie ponowisz po zerwanym połączeniu?', ['Wyślij wiadomość', 'Podaj dane domeny', 'Dopisz wpłatę', 'Usuń najstarszy wpis z listy'], 'Samo czytanie niczego nie zmienia. Pozostałe mogły się już wykonać, a zginęła tylko odpowiedź.'),
    46: Q('C', 'Co wypisze:', ['50 50 50', '50 100 150', '50 100 200', '100 200 400'], 'Przerwa podwaja się po każdej nieudanej próbie.', M('', 'long pause = 50;\nStringJoiner pauses = new StringJoiner(" ");\nfor (int i = 0; i < 3; i++) {\n    pauses.add("" + pause);\n    pause *= 2;\n}\nSystem.out.println(pauses);')),
    47: Q('C', 'Czemu przerwy między próbami powinny rosnąć?', ['Bo tak wymaga TCP', 'Bo program musi odpocząć', 'Bo przeciążony serwer potrzebuje czasu', 'Bo dłuższa przerwa przyspiesza następne pytanie'], 'Dodaj też losową cząstkę, żeby tysiąc klientów nie wróciło w tej samej chwili.'),
    48: Q('C', 'Nazwa domeny jest niepoprawna. Czy ponawiać pytanie?', ['Tak, trzy razy', 'Tak, aż się uda', 'Nie, wynik będzie taki sam', 'Tak, ale za każdym razem z innego portu'], 'Ponawiaj tylko chwilowe kłopoty: przekroczony czas, zerwane połączenie, zajęty serwer.'),
    49: Q('D', 'in.lines().toList() i mija limit czasu. Jaki wyjątek dostaniesz?', ['SocketTimeoutException', 'NullPointerException', 'Żaden, lista będzie krótsza', 'UncheckedIOException'], 'Strumień pakuje IOException w wyjątek, którego nie trzeba deklarować. Prawdziwy jest w getCause().'),
    50: Q('C', 'Łapiesz tylko IOException, a czytasz przez lines(). Co się stanie przy zerwanym połączeniu?', ['catch zadziała normalnie', 'Program się nie skompiluje', 'Wyjątek ominie ten catch', 'Strumień spróbuje połączyć się ponownie'], 'UncheckedIOException to RuntimeException. Złap go osobno i rzuć e.getCause().'),
    51: Q('C', 'Co wypisze:', ['IOException', 'zerwane', 'UncheckedIOException zerwane', 'null'], 'Opakowany wyjątek trzyma w środku oryginał razem z jego opisem.', M('', 'try {\n    throw new UncheckedIOException(new IOException("zerwane"));\n} catch (UncheckedIOException e) {\n    System.out.println(e.getClass().getSimpleName() + " " + e.getCause().getMessage());\n}')),
    52: Q('B', 'Serwer odpowiada „Łódź”, a Ty widzisz „��dź”. Przyczyna?', ['Serwer ma literówkę', 'Bajty nie są w UTF-8, a tak je czytasz', 'Limit czasu uciął odpowiedź', 'Konsola wyświetla tylko małe litery'], 'Starsze serwery używają np. ISO-8859-2. Podaj właściwe kodowanie w InputStreamReader.'),
    53: Q('C', 'Czemu nie pomijać kodowania w new InputStreamReader(in)?', ['Bo kod się nie skompiluje', 'Bo bez niego odczyt jest wolniejszy', 'Bo umowę z serwerem lepiej zapisać wprost', 'Bo domyślnie Java czyta tylko cyfry'], 'Przed Javą 18 domyślne kodowanie zależało od systemu i na Windows psuło polskie litery.'),
    54: Q('B', 'Czym różni się HTTP/1.1 od WHOIS pod względem końca odpowiedzi?', ['Niczym', 'HTTP podaje długość, więc połączenie może zostać', 'HTTP kończy odpowiedź słowem END', 'WHOIS wysyła długość, a HTTP nigdy'], 'Dzięki temu jednym połączeniem pójdzie wiele pytań. WHOIS musi łączyć się za każdym razem.'),
    55: Q('A', 'Pobierasz tekst zakończony rozłączeniem. Jak odróżnić koniec od awarii w połowie?', ['Nie zawsze się da, to wada takiej umowy', 'Po liczbie pustych linii', 'null oznacza sukces, a "" awarię', 'Po rozłączeniu Java sama sprawdza sumę kontrolną'], 'Gdy serwer podaje długość lub znak końca, od razu widać, że czegoś brakuje.'),
    56: Q('D', 'Co wypisze:', ['[a, .]', '[a, b]', '[a, ., b]', '[a]'], 'Linia z samą kropką kończy odpowiedź, więc „b” należy już do następnej.', M('', 'var in = new BufferedReader(new StringReader("a\\n.\\nb\\n"));\nList<String> lines = new ArrayList<>();\nString line;\nwhile ((line = in.readLine()) != null && !line.equals(".")) lines.add(line);\nSystem.out.println(lines);')),
    57: Q('D', 'Protokół kończy treść linią „.”. Co zrobić, gdy w treści jest linia z samą kropką?', ['Usunąć ją', 'Zabronić kropek w tekście', 'Nic, odbiorca się domyśli', 'Wysłać ją jako „..”'], 'Odbiorca usuwa jedną kropkę. Tak robią SMTP i POP3. Każdy znak specjalny potrzebuje takiej zasady.'),
    58: Q('C', 'Serwer poczty odpowiada „250 OK” albo „550 No such user”. Na czym oprzeć decyzję w kodzie?', ['Na słowach po numerze', 'Na długości linii', 'Na numerze', 'Na tym, czy linia zawiera wielką literę'], 'Tekst jest dla ludzi i może się zmienić. Numer to część umowy.'),
    59: Q('B', 'Co wypisze:', ['250 OK', '250', 'OK', 'wyjątek'], 'Pierwsze trzy znaki to kod, który zamieniamy na liczbę.', M('', 'String line = "250 OK";\nSystem.out.println(Integer.parseInt(line.substring(0, 3)));')),
    60: Q('C', 'Serwer poczty wysyła powitanie, zanim cokolwiek napiszesz. Klient od razu wysyła i czyta pierwszą linię. Co dostanie?', ['Odpowiedź na swoje polecenie', 'null', 'Powitanie zamiast odpowiedzi', 'Wyjątek, bo serwer musi mówić drugi'], 'Od tej chwili każda odpowiedź jest przesunięta o jedną. Sprawdź w opisie, kto zaczyna.'),
    61: Q('C', 'Czemu klient WHOIS otwiera nowe połączenie dla każdej domeny?', ['Żeby było szybciej', 'Bo port 43 działa tylko raz dziennie', 'Bo serwer rozłącza się po odpowiedzi', 'Bo jedno gniazdo może wysłać najwyżej jedną linię'], 'Tak umówiono koniec odpowiedzi. Ceną jest łączenie się od nowa za każdym razem.'),
    62: Q('D', 'Co wypisze:', ['brak', 'null', 'pole', 'Ala'], 'Pierwsza nazwa pola nie istnieje, druga tak, więc bierzemy jej wartość.', M('static String first(Map<String, String> fields, String... names) {\n    for (String name : names) if (fields.containsKey(name)) return fields.get(name);\n    return "brak";\n}', 'System.out.println(first(Map.of("holder", "Ala"), "owner", "holder"));')),
    63: Q('A', 'Dane właściciela są ukryte: „REDACTED FOR PRIVACY”. Czemu?', ['Chronią je przepisy o danych osobowych', 'Domena została skradziona', 'Serwer nie zna właściciela', 'Program zapytał zbyt wolno i dane wygasły'], 'Od czasu RODO większość danych osób prywatnych nie jest publiczna.'),
    64: Q('D', 'Jak zgłosić stronę, która podszywa się pod Twój bank?', ['Napisać do serwera DNS', 'Zgadnąć adres właściciela', 'Kupić podobną domenę', 'Użyć kontaktu „abuse” z danych domeny'], 'Registrar Abuse Contact to adres do zgłoszeń. W Polsce działa też incydent.cert.pl.'),
    65: Q('B', 'Domena sklepu powstała wczoraj, a strona chwali się „20 lat doświadczenia”. Co myśleć?', ['Nic, daty WHOIS są losowe', 'Uważać, to częsty znak oszustwa', 'Sklep na pewno jest uczciwy', 'Domena pokazuje datę urodzenia właściciela'], 'Sama data nie jest dowodem, ale świeża domena i wielkie obietnice to powód, by nie płacić.'),
    66: Q('B', 'Który wynik powinien zatrzymać dalsze próby od razu?', ['Przekroczony czas', 'Nieznana nazwa serwera w konfiguracji', 'Zerwane połączenie', 'Tekst „try again later” od serwera'], 'Literówka sama się nie poprawi. Pozostałe kłopoty bywają chwilowe.'),
    67: Q('D', 'Co wypisze:', ['ponów', 'wyjątek', 'null', 'popraw'], 'UnknownHostException to nie przekroczony czas, więc działa druga gałąź.', M('static String advice(IOException e) {\n    return e instanceof SocketTimeoutException ? "ponów" : "popraw";\n}', 'System.out.println(advice(new UnknownHostException("whios.iana.org")));')),
    68: Q('A', 'Metoda przy każdym błędzie zwraca pustą listę. Co tracisz?', ['Wiedzę, czy to awaria, czy brak danych', 'Szybkość odczytu', 'Kolejność linii', 'Możliwość wywołania metody drugi raz'], 'Rzuć wyjątek albo zwróć wynik z opisem powodu.'),
    69: Q('B', 'W catch jest tylko e.getMessage(), a log pokazuje „null”. Czemu?', ['Wyjątek nie istnieje', 'Nie każdy wyjątek ma opis', 'Log usuwa sieciowe komunikaty', 'Opis pojawia się dopiero po restarcie programu'], 'Zapisuj cały wyjątek razem z klasą i śladem stosu, a obok adres i port serwera.'),
    70: Q('A', 'Co zapisać w logu przy nieudanym pytaniu?', ['Serwer, pytanie, czas i wyjątek', 'Samo słowo „błąd”', 'Tylko numer linii w kodzie', 'Pełną listę wszystkich domen firmy z hasłami'], 'Za miesiąc te cztery rzeczy pozwolą odtworzyć, co się stało.'),
    71: Q('D', '20 domen, każda odpowiedź 0,5 s, pytasz po kolei. Ile to trwa?', ['0,5 s', '2 s', '5 s', '10 s'], '20 razy 0,5 s. Przy sprawdzaniu raz dziennie to w zupełności wystarcza.'),
    72: Q('C', 'Te same 20 domen po 4 naraz. Najkrótszy czas?', ['0,5 s', '1,25 s', '2,5 s', '5 s'], 'Pięć grup po 0,5 s. Przed takim przyspieszeniem sprawdź, na ile pozwala serwer.'),
    73: Q('A', 'Jak dać co najmniej 100 ms przerwy między pytaniami z wielu wątków?', ['Jeden wspólny obiekt pilnujący czasu', 'sleep(100) w każdym wątku osobno', 'Ustawić setSoTimeout(100)', 'Podnieść priorytet wątku, który pyta pierwszy'], 'Gdy 10 wątków śpi równolegle po 100 ms, pytania i tak wyjdą razem.'),
    74: Q('A', 'Co wypisze:', ['ucięte 2', 'całe 2', 'ucięte 3', 'całe 3'], 'Po dwóch liniach trafiamy na trzecią, więc wiemy, że było więcej niż limit.', M('', 'var in = new BufferedReader(new StringReader("a\\nb\\nc\\n"));\nint max = 2, count = 0;\nboolean cut = false;\nwhile (in.readLine() != null) {\n    if (count == max) {\n        cut = true;\n        break;\n    }\n    count++;\n}\nSystem.out.println((cut ? "ucięte " : "całe ") + count);')),
    75: Q('D', 'Piszesz własny serwer tekstowy. Klient połączył się i milczy. Co robi dobry serwer?', ['Czeka bez końca', 'Wysyła pytanie za klienta', 'Zamyka cały program', 'Rozłącza po swoim limicie czasu'], 'Inaczej kilkuset milczących klientów zajmie wszystkie wątki. Limity potrzebne są po obu stronach.'),
    76: Q('B', 'Czy serwer powinien odróżniać EXAMPLE.com od example.COM?', ['Tak, to różne domeny', 'Nie, w domenach wielkość liter nie ma znaczenia', 'Tak, ale tylko w Polsce', 'Nie, dlatego trzeba odrzucać wielkie litery'], 'Zamień oba teksty na małe litery przez toLowerCase(Locale.ROOT).'),
    77: Q('A', 'Czemu toLowerCase(Locale.ROOT), a nie samo toLowerCase()?', ['Bo wynik nie zależy od języka systemu', 'Bo jest krótsze', 'Bo działa tylko dla domen', 'Bo samo toLowerCase() pomija litery z ogonkami'], 'W tureckim systemie „I” zamienia się w „ı” bez kropki i porównania przestają działać.'),
    78: Q('B', 'Co wypisze:', ['false', 'true', 'EXAMPLE.COM', 'wyjątek'], 'equalsIgnoreCase() pomija różnicę między małymi i wielkimi literami.', M('', 'System.out.println("EXAMPLE.com".equalsIgnoreCase("example.COM"));')),
    79: Q('A', 'WHOIS idzie otwartym tekstem. Kto może podejrzeć pytanie?', ['Każdy na drodze do serwera', 'Tylko właściciel domeny', 'Nikt, port 43 jest szyfrowany', 'Tylko osoby, które też pytają o tę domenę'], 'RDAP używa HTTPS, więc ten kłopot znika.'),
    80: Q('B', 'Do czego przyda Ci się ta wiedza, gdy dane masz z RDAP?', ['Do niczego', 'Do rozmowy z prostymi urządzeniami i serwerami', 'Do szybszego działania JSON', 'Do zmiany właściciela domeny bez jego zgody'], 'Wagi, drukarki etykiet i czujniki często rozumieją tylko linie tekstu przez TCP.'),
    81: Q('B', 'Co wypisze:', ['16', '15', '13', '4'], 'Sama nazwa ma 13 znaków, a \\r i \\n to dwa kolejne bajty.', M('', 'String question = "wikipedia.org" + "\\r\\n";\nSystem.out.println(question.getBytes().length);')),
    82: Q('D', 'Waga odpowiada „ST,+001.25kg”. Jak wyciągnąć masę?', ['Przyjąć zawsze znaki od 5 do 9', 'Zgadnąć po długości', 'Zamienić cały tekst na double', 'Zgodnie z opisem protokołu, ze sprawdzeniem kształtu'], 'Przy minusie albo większej masie stałe pozycje mogą być inne. Resztę odrzuć z jasnym błędem.'),
    83: Q('A', 'Co wypisze:', ['1.25', '001.25', '+001.25kg', 'wyjątek'], 'Grupa we wzorcu wybiera samą liczbę, a zamiana na double usuwa zbędne zera.', M('', 'var matcher = java.util.regex.Pattern.compile("ST,([+-][0-9.]+)kg").matcher("ST,+001.25kg");\nif (matcher.matches()) System.out.println(Double.parseDouble(matcher.group(1)));')),
    84: Q('D', 'Gdzie trzymać adres i port serwera?', ['W nazwie klasy', 'Wpisane w kilku metodach', 'W komentarzu na górze pliku', 'W konfiguracji'], 'W testach podstawisz wtedy własny serwer na localhost, bez zmiany kodu.'),
    85: Q('A', 'Test klienta pyta prawdziwy whois.iana.org. Co jest nie tak?', ['Zawiedzie bez sieci i obciąża cudzy serwer', 'Nic, tak jest najlepiej', 'Test będzie za szybki', 'Prawdziwe serwery blokują programy napisane w Javie'], 'Postaw w teście mały ServerSocket z gotową odpowiedzią. Prawdziwy sprawdzaj rzadko i osobno.'),
    86: Q('D', 'Co wypisze:', ['Found', 'Failed', 'nic', 'NotFound'], 'Tekst zaczyna się od „No match”, więc domeny nie znaleziono.', M('sealed interface Result permits Found, NotFound { }\nrecord Found(String text) implements Result { }\nrecord NotFound() implements Result { }\n\nstatic Result parse(String text) {\n    return text.startsWith("No match") ? new NotFound() : new Found(text);\n}', 'System.out.println(parse("No match for x.pl").getClass().getSimpleName());')),
    87: Q('D', 'Co daje sealed interface z wynikami zamiast napisów "ok", "timeout"?', ['Szybszą sieć', 'Mniej klas w projekcie', 'Automatyczne ponawianie pytań', 'Kompilator pilnuje, że obsłużysz każdy przypadek'], 'Dodasz nowy rodzaj wyniku i każdy switch bez default przestanie się kompilować, aż go uzupełnisz.'),
    88: Q('C', 'Klient czyta tylko pierwszą linię i zamyka gniazdo. Czy to błąd?', ['Tak, trzeba zawsze czytać do końca', 'Tak, serwer nie wyśle pierwszej linii', 'Nie, jeśli reszta nie jest potrzebna', 'Nie, bo pozostałe linie przyjdą przy następnym połączeniu'], 'W WHOIS to w porządku. Tam, gdzie połączenie służy dalej, niedoczytana reszta popsuje następną odpowiedź.'),
    89: Q('D', 'Dwa programy w firmie pytają ten sam serwer i razem przekraczają limit. Co zrobić?', ['Zwiększyć limity czasu', 'Uruchomić trzeci program', 'Pytać na zmianę z dwóch adresów', 'Wspólna usługa z pamięcią odpowiedzi'], 'Limit liczy się zwykle dla adresu IP, który firma ma wspólny.'),
    90: Q('C', 'Czytasz odpowiedź i zapisujesz ją prosto na stronę www. Co grozi?', ['Strona będzie za krótka', 'Nic, to zwykły tekst', 'Obcy może wstawić tam swój skrypt', 'Serwer WHOIS przejmie port 443 strony'], 'Dane z sieci są obce. Przed pokazaniem w HTML zamień znaki takie jak <.'),
    91: Q('C', 'Co wypisze:', ['refer', 'null', 'koniec drogi', 'wyjątek'], 'Serwer wskazał sam siebie, więc nie ma dokąd iść dalej.', M('', 'String current = "whois.a.test", next = "whois.a.test";\nif (next == null || next.equals(current)) System.out.println("koniec drogi");\nelse System.out.println("refer");')),
    92: Q('A', 'Skąd wziąć opis starego protokołu, np. WHOIS czy SMTP?', ['Z dokumentów RFC', 'Z plików JAR', 'Od dostawcy internetu', 'Z kodu źródłowego przeglądarki, bo zna je wszystkie'], 'WHOIS to RFC 3912, ma tylko kilka stron. SMTP to RFC 5321.'),
    93: Q('C', 'Opis protokołu mówi \\r\\n, a Twój serwer dostaje samo \\n. Rozsądna zasada?', ['Rozłączyć klienta', 'Uznać połączenie za atak', 'Przyjmować oba, a wysyłać zgodnie z opisem', 'Wysyłać na przemian raz jedno, raz drugie'], 'readLine() rozumie oba zapisy. Sam trzymaj się dokładnie umowy.'),
    94: Q('D', 'Co wypisze:', ['true false', 'false true', 'false false', 'true true'], 'readLine() kończy linię zarówno na \\r\\n, jak i na samym \\n.', M('', 'var in = new BufferedReader(new StringReader("a\\r\\nb\\n"));\nSystem.out.println(in.readLine().equals("a") + " " + in.readLine().equals("b"));')),
    95: Q('B', 'Czytasz sam po jednym znaku do \\n i dostajesz „a\\r”. Co zrobić?', ['Zmienić port', 'Usunąć \\r z końca', 'Czytać po dwa znaki', 'Poprosić serwer, żeby wysyłał krótsze linie'], 'Bez tego porównanie z "a" da false, choć na ekranie oba wyglądają tak samo.'),
    96: Q('C', 'Co sprawdzić w odpowiedzi przed użyciem?', ['Czy ma dokładnie 20 linii', 'Czy zaczyna się wielką literą', 'Czy ma pole, którego potrzebujesz', 'Czy przyszła szybciej niż poprzednia odpowiedź'], 'A gdy pola nie ma: zapisz to w logu i powiedz użytkownikowi, że nie wiadomo.'),
    97: Q('C', 'Co wypisze:', ['wyjątek', 'null', 'ukryty', 'owner'], 'Pola „owner” nie ma, więc dostajemy wartość domyślną.', M('', 'Map<String, String> fields = Map.of("domain", "SKLEP.PL");\nSystem.out.println(fields.getOrDefault("owner", "ukryty"));')),
    98: Q('B', 'Rekrutacja: „jak klient pozna, że odpowiedź jest kompletna?” Najlepsza odpowiedź?', ['Po jednej sekundzie ciszy', 'Mówi o tym protokół: długość, znak końca lub rozłączenie', 'Gdy read() zwróci mniej bajtów niż rozmiar bufora', 'TCP zaznacza koniec każdej wiadomości automatycznie'], 'Cisza i krótszy odczyt mogą być zwykłym opóźnieniem w sieci.'),
    99: Q('A', 'Które zadanie zrobisz przez RDAP zamiast WHOIS?', ['Pewne odczytanie daty wygaśnięcia', 'Rozmowę z wagą w sklepie', 'Naukę pracy z gniazdami', 'Sprawdzenie, czy port 43 jest otwarty'], 'W JSON data ma stałe miejsce i zapis, więc nie trzeba zgadywać formatu.'),
    100: Q('D', 'Które zdanie podsumowuje lekcję?', ['Każdy serwer odpowiada tak samo', 'Prosty protokół nie potrzebuje limitów', 'Pusta odpowiedź zawsze znaczy, że domena jest wolna', 'Poznaj umowę, pilnuj limitów i nie ufaj danym'], 'Te trzy zasady działają dla każdego serwera, od wagi po wielkie API.'),
  },
  grafiki: [
    { plik: 'q-koniec', pytania: [4, 54, 57, 98], svg: ['warstwy', { title: 'Skąd wiadomo, że to koniec odpowiedzi?',
      alt: 'WHOIS: rozłączenie. HTTP: długość. POP3: linia z kropką. Redis i proste urządzenia: jedna linia.',
      rows: [{ name: 'rozłączenie', desc: 'WHOIS: jedno pytanie na połączenie', tag: 'null', tone: 'no' }, { name: 'długość', desc: 'HTTP/1.1: Content-Length: 512', tag: '512 bajtów', tone: 'ok' }, { name: 'znak końca', desc: 'POP3: linia z samą kropką', tag: '.', tone: 'vio' }, { name: 'jedna linia', desc: 'proste urządzenia, np. waga', tag: '\\r\\n', tone: 'net' }], note: 'Przy trzech ostatnich połączenie może zostać na następne pytanie.' }] },
    { plik: 'q-dwukropek', pytania: [13, 14, 15, 16], svg: ['warstwy', { title: 'Updated Date: 2026-08-14T08:01:43Z',
      alt: 'split z dwukropkiem daje cztery części. split z limitem 2 daje dwie: nazwę i całą datę.',
      rows: [{ name: 'split(":")', desc: 'Updated Date | 2026-08-14T08 | 01 | 43Z', tag: '4 części', tone: 'no' }, { name: 'split(":", 2)', desc: 'Updated Date | 2026-08-14T08:01:43Z', tag: '2 części', tone: 'ok' }, { name: 'indexOf(\':\')', desc: 'to samo, a brak dwukropka to −1', tag: 'najpewniej', tone: 'net' }], note: 'Dla „Phone:” samo split(":") daje jedną część, więc [1] to wyjątek.' }] },
    { plik: 'q-trzy', pytania: [23, 25, 68], svg: ['warstwy', { title: '„Nie” to nie to samo co „nie wiem”',
      alt: 'Dane domeny: zajęta. No match: wolna. Limit, cisza lub pusta odpowiedź: nie wiadomo.',
      rows: [{ name: 'Domain Name: …', desc: 'serwer zna tę domenę', tag: 'zajęta', tone: 'net' }, { name: 'No match for …', desc: 'serwer sprawdził i nie znalazł', tag: 'wolna', tone: 'ok' }, { name: 'limit exceeded', desc: 'serwer odmówił sprawdzenia', tag: 'nie wiadomo', tone: 'host' }, { name: 'cisza, zerwanie', desc: 'nie było żadnej odpowiedzi', tag: 'nie wiadomo', tone: 'no' }], note: 'Dwa ostatnie przypadki nie mogą udawać „wolnej”.' }] },
    { plik: 'q-kapanie', pytania: [35, 36, 38], svg: ['warstwy', { title: 'Serwer wysyła literę co sekundę',
      alt: 'Limit odczytu 3 s zaczyna się od nowa po każdej literze i nie działa. Limit całości przerywa po 10 s.',
      rows: [{ name: '1 s: litera', desc: 'limit 3 s liczy się od nowa', tag: 'zostało 3 s', tone: 'net' }, { name: '2 s: litera', desc: 'znowu od nowa', tag: 'zostało 3 s', tone: 'net' }, { name: '…', desc: 'i tak w nieskończoność', tag: 'nie zadziała', tone: 'no' }, { name: 'limit całości 10 s', desc: 'liczony raz, od początku pytania', tag: 'przerwie', tone: 'ok' }], note: 'Szybki serwer bez końca zatrzyma dopiero limit liczby znaków.' }] },
    { plik: 'q-wstrzykniecie', pytania: [26, 27, 90], svg: ['przeplyw', { title: 'Jak z jednej nazwy robią się dwa polecenia?',
      alt: 'Użytkownik wpisuje nazwę z końcem linii w środku, klient wysyła ją bez sprawdzenia, serwer widzi dwie linie.',
      steps: [{ code: 'wpisano', lines: ['a.pl\\r\\n', 'USUN b.pl'], tone: 'no' }, { code: 'klient', lines: ['wysyła bez', 'sprawdzenia'], tone: 'host' }, { code: 'serwer', lines: ['widzi dwa', 'polecenia'], tone: 'no' }, { code: 'ochrona', lines: ['odrzuć', '\\r i \\n'], tone: 'ok' }],
      note: 'Dopuść tylko znane znaki: litery, cyfry, kropkę i kreskę.' }] },
  ],
};
