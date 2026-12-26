// 06/03 Socket
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.io.*;\nimport java.net.*;\nimport java.nio.charset.StandardCharsets;\nimport java.util.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
// para polaczonych gniazd w jednym watku: client (klient) i service (strona serwera)
const PARA = body => M('', `try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
     Socket client = new Socket(server.getInetAddress(), server.getLocalPort());
     Socket service = server.accept()) {
${wciecie(body, 4)}
}`);
const IA = 'net.InetAddress', SS = 'net.ServerSocket', SO = 'net.Socket', ISA = 'net.InetSocketAddress', IOE = 'io.IOException', BR = 'io.BufferedReader', ISR = 'io.InputStreamReader', PW = 'io.PrintWriter', SC = 'nio.charset.StandardCharsets', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', HM = 'util.HashMap', AI = 'util.concurrent.atomic.AtomicInteger', STE = 'net.SocketTimeoutException', CE = 'net.ConnectException';
const NET = [IA, SS, SO, IOE, BR, ISR, PW, SC];
const RW = `static BufferedReader reader(Socket socket) throws IOException {
    return new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
}

static PrintWriter writer(Socket socket) throws IOException {
    return new PrintWriter(socket.getOutputStream(), true, StandardCharsets.UTF_8); // true: println() od razu wysyła
}

`;
const SERWER = RW + `interface Talk {
    void with(BufferedReader in, PrintWriter out) throws Exception;
}

// serwer do ćwiczeń: działa w tle i obsługuje klientów po kolei
static int startServer(Talk talk) throws IOException {
    ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
    Thread thread = new Thread(() -> {
        while (true) {
            try (Socket client = server.accept()) {
                talk.with(reader(client), writer(client));
            } catch (Exception e) {
                // ten klient się rozłączył, czekam na następnego
            }
        }
    });
    thread.setDaemon(true);
    thread.start();
    return server.getLocalPort();
}

static Socket connect(int port) throws IOException {
    Socket socket = new Socket(InetAddress.getLoopbackAddress(), port);
    socket.setSoTimeout(2000);
    return socket;
}

`;
const ECHO = `startServer((in, out) -> {
    String line;
    while ((line = in.readLine()) != null) out.println("echo: " + line);
})`;
const MS = `static long millisSince(long start) {
    return (System.nanoTime() - start) / 1_000_000;
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Znasz już adresy i porty. Teraz Twój program naprawdę zadzwoni do innego programu, coś powie i usłyszy odpowiedź. Służy do tego klasa `Socket`. Na niej stoją klienty baz danych, poczty i HTTP.' },
    { naglowek: 'Czym jest Socket', tekst: '`Socket` to jeden koniec połączenia TCP. Ma dwa strumienie bajtów: `getOutputStream()` do mówienia i `getInputStream()` do słuchania. To te same strumienie, które znasz z plików. Różnica: na dane z sieci trzeba **czekać**, a czasem nie przyjdą wcale.' },
    { naglowek: 'Socket jako słuchawka telefoniczna w trakcie rozmowy', nowyNaglowek: 'Rozmowa przez telefon', tekst: 'Dzwonisz, ktoś odbiera, rozmawiacie, odkładacie słuchawki. Trzeba się umówić, kiedy ktoś skończył mówić, bo inaczej obie strony milczą i czekają. Gdy zapomnisz odłożyć słuchawkę, linia jest zajęta.' },
    { naglowek: 'Cykl życia połączenia Socket', nowyNaglowek: 'Jedno połączenie krok po kroku', tekst: 'Po każdym kroku coś innego może pójść źle:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Od połączenia do zamknięcia',
      alt: 'Socket łączy się, wysyła z flush, czyta z limitem czasu i zamyka się na końcu bloku try.',
      steps: [{ code: 'new Socket', lines: ['łączy się', 'z portem'], tone: 'net' }, { code: 'wyślij', lines: ['println()', 'i flush'], tone: 'vio' }, { code: 'czytaj', lines: ['readLine()', 'z limitem'], tone: 'host' }, { code: 'close', lines: ['koniec', 'bloku try'], tone: 'ok' }],
      note: 'Najczęstsze błędy: brak flush, brak limitu i brak zamknięcia.' }] } },
    { naglowek: 'Lokalny serwer echo w tle (do bezpiecznego demo)', nowyNaglowek: 'Praktyka: mały serwer do prób', tekst: 'Odsyła to, co usłyszał. Port 0 oznacza „system, wybierz wolny”:', kod: `ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());

Thread thread = new Thread(() -> {
    try (Socket client = server.accept();           // czeka na klienta
         var in = new BufferedReader(new InputStreamReader(client.getInputStream(), UTF_8));
         var out = new PrintWriter(client.getOutputStream(), true, UTF_8)) {
        out.println("echo: " + in.readLine());
    } catch (IOException e) {
        System.out.println("serwer: " + e.getMessage());
    }
});
thread.setDaemon(true); // nie zatrzyma końca programu
thread.start();` },
    { naglowek: 'Klient — połączenie Socket do localhost:port', nowyNaglowek: 'Praktyka: klient', tekst: 'Dwa limity: jeden na połączenie, drugi na każdy odczyt:', kod: `try (Socket socket = new Socket()) {
    socket.connect(new InetSocketAddress("localhost", port), 1000); // limit połączenia
    socket.setSoTimeout(2000);                                      // limit odczytu

    var out = new PrintWriter(socket.getOutputStream(), true, UTF_8);
    var in = new BufferedReader(new InputStreamReader(socket.getInputStream(), UTF_8));

    out.println("cześć");
    String answer = in.readLine(); // null: druga strona się rozłączyła
    System.out.println(answer);    // echo: cześć
}` },
    { naglowek: 'Jak napisać bezpieczny klient TCP', nowyNaglowek: 'Co poszło nie tak?', tekst: 'Każdy kłopot wygląda w kodzie inaczej:', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Objaw w Javie i jego przyczyna',
      alt: 'ConnectException: nikt nie słucha. SocketTimeoutException: za długo. null lub -1: druga strona skończyła. SocketException: zerwane.',
      rows: [{ name: 'ConnectException', desc: 'na tym porcie nikt nie słucha', tag: 'sprawdź port', tone: 'no' }, { name: 'SocketTimeout…', desc: 'nie odpowiedział w limicie', tag: 'ponów?', tone: 'host' }, { name: 'null albo −1', desc: 'druga strona spokojnie skończyła', tag: 'to nie błąd', tone: 'net' }, { name: 'SocketException', desc: 'połączenie zerwane albo już zamknięte', tag: 'połącz na nowo', tone: 'vio' }], note: 'Wszystkie wyjątki z tej listy to rodzaje IOException.' }] } },
    { naglowek: 'setSoTimeout() — kluczowe zabezpieczenie', nowyNaglowek: 'Limity czasu', tekst: 'Bez `setSoTimeout()` odczyt czeka **bez końca**, bo domyślna wartość 0 znaczy „brak limitu”. Limit dotyczy jednego odczytu, a nie całej rozmowy. Po `SocketTimeoutException` gniazdo dalej działa i możesz czytać ponownie.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Sterownik bazy danych rozmawia z nią przez `Socket`.\n- Komunikacja z drukarką, wagą lub czytnikiem w magazynie.\n- Program sprawdza, czy baza już wstała, zanim zacznie pracę.\n- Błędy „Connection reset” i „Read timed out” w logach.' },
    { naglowek: 'Pułapka: brak zamknięcia Socket prowadzi do wycieku zasobów', nowyNaglowek: 'Pułapki', tekst: '- `isConnected()` po zamknięciu nadal zwraca `true`. Mówi „kiedyś się połączył”.\n- TCP to strumień: jedno `write()` nie oznacza jednego `read()`.\n- `PrintWriter` połyka błędy. Sprawdzaj `checkError()`.\n- Zamknięcie strumienia zamyka całe gniazdo.\n- Obie strony czekają na czytanie: rozmowa stoi.' },
    { naglowek: 'Socket bez try-with-resources', nowyNaglowek: 'Źle: cztery błędy w pięciu liniach', tekst: 'Zwykle zadziała na Twoim komputerze i zawiśnie u klienta:', kod: `Socket socket = new Socket("localhost", port);      // brak try i limitów
var out = new PrintWriter(socket.getOutputStream()); // brak automatycznego wysyłania
out.print("cześć");                                 // brak końca linii: serwer czeka dalej
int count = socket.getInputStream().read(buffer);   // może wrócić z połową odpowiedzi
System.out.println(new String(buffer));             // śmieci na końcu i zgadywane znaki` },
    { naglowek: 'Naprawa: try-with-resources', nowyNaglowek: 'Dobrze: umowa, gdzie kończy się wiadomość', tekst: 'Najprościej: jedna linia to jedna wiadomość. Dla dowolnych danych wyślij najpierw długość:', kod: `// nadawca
byte[] data = text.getBytes(UTF_8);
var out = new DataOutputStream(socket.getOutputStream());
out.writeInt(data.length);
out.write(data);
out.flush();

// odbiorca
var in = new DataInputStream(socket.getInputStream());
int length = in.readInt();
if (length < 0 || length > 1_000_000) throw new IOException("zła długość");
byte[] received = new byte[length];
in.readFully(received);   // czeka na wszystkie bajty` },
    { naglowek: 'Kiedy używać Socket bezpośrednio', nowyNaglowek: 'Kiedy go użyć?', tekst: '- Zwykłe API i strony: `HttpClient`, nie `Socket`.\n- Baza danych: gotowy sterownik.\n- Urządzenie z własnym protokołem: `Socket`.\n- Sprawdzenie, czy port odpowiada: `Socket` z krótkim limitem.\n- `Socket` nie szyfruje. Do tego jest `SSLSocket` albo HTTPS.' },
    { naglowek: 'Podsumowanie', tekst: '`Socket` to jeden koniec połączenia z dwoma strumieniami bajtów. Ustaw limit połączenia i odczytu. Wysyłaj przez `flush` i umów się, gdzie kończy się wiadomość. `null` lub −1 oznacza koniec rozmowy. Zamykaj przez `try`.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Otwórz dwa serwery na porcie 0. Wypisz, czy dostały różne porty. Po zamknięciu sprawdź isClosed().', hint: 'Port 0 to prośba o dowolny wolny. Numer odczytasz przez getLocalPort().', solution: imp(IA, SS, IOE) + main(`InetAddress local = InetAddress.getLoopbackAddress(); // tylko ten komputer
ServerSocket first = new ServerSocket(0, 5, local);
ServerSocket second = new ServerSocket(0, 5, local);
try (first; second) {
    System.out.println("porty przydzielone: " + (first.getLocalPort() > 0 && second.getLocalPort() > 0)); // true
    System.out.println("różne: " + (first.getLocalPort() != second.getLocalPort())); // true
}
System.out.println("zamknięte: " + (first.isClosed() && second.isClosed())); // true`, 'IOException') },
    2: { prompt: 'Napisz serwer, który odsyła linię z dopiskiem „echo: ”, i klienta, który wyśle „test” i wypisze odpowiedź.', hint: 'Serwer w wątku w tle: accept(), readLine(), println().', solution: imp(...NET) + RW + `static void echoOnce(ServerSocket server) {
    try (Socket client = server.accept()) {
        writer(client).println("echo: " + reader(client).readLine());
    } catch (IOException e) {
        System.out.println("serwer: " + e.getMessage());
    }
}

` + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    Thread thread = new Thread(() -> echoOnce(server));
    thread.start();
    try (Socket socket = new Socket(server.getInetAddress(), server.getLocalPort())) {
        socket.setSoTimeout(2000);
        writer(socket).println("test");
        System.out.println(reader(socket).readLine()); // echo: test
    }
    thread.join();
}`) },
    3: { prompt: 'Rozpoznaj trzy kłopoty z łączeniem: nikt nie słucha, nieznana nazwa i zły numer portu 70000. Dla każdego wypisz inne zdanie.', hint: 'ConnectException, UnknownHostException i IllegalArgumentException. Dokładniejsze wyjątki łap wcześniej.', solution: imp(IA, SS, SO, ISA, CE, IOE, 'net.UnknownHostException') + `static String tryConnect(String host, int port) {
    try (Socket socket = new Socket()) {
        InetSocketAddress address = new InetSocketAddress(host, port);
        if (address.isUnresolved()) throw new UnknownHostException(host);
        socket.connect(address, 3000);
        return "połączono";
    } catch (UnknownHostException e) {
        return "nie znam nazwy " + host;
    } catch (ConnectException e) {
        return "nikt nie słucha na tym porcie";
    } catch (IOException e) {
        return "inny kłopot z siecią: " + e.getClass().getSimpleName();
    } catch (IllegalArgumentException e) {
        return "zły numer portu " + port;
    }
}

` + main(`int freePort;
try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    freePort = server.getLocalPort();
} // zwolniony
System.out.println(tryConnect("127.0.0.1", freePort)); // nikt nie słucha na tym porcie
System.out.println(tryConnect("nie-ma.invalid", 80)); // nie znam nazwy nie-ma.invalid
System.out.println(tryConnect("127.0.0.1", 70_000)); // zły numer portu 70000`, 'IOException') },
    4: { prompt: 'Serwer odpowiada po 300 ms, a limit odczytu to 100 ms. Pokaż wyjątek, a potem czytaj dalej na tym samym połączeniu, aż odpowiedź przyjdzie.', hint: 'Po SocketTimeoutException gniazdo działa dalej. Policz próby.', solution: imp(...NET, STE) + SERWER + main(`int port = startServer((in, out) -> {
    in.readLine();
    Thread.sleep(300);
    out.println("gotowe");
});
try (Socket socket = connect(port)) {
    socket.setSoTimeout(100);
    writer(socket).println("licz");
    BufferedReader in = reader(socket); // jeden, wspólny dla wszystkich prób
    int timeouts = 0;
    while (true) {
        try {
            System.out.println(in.readLine()); // gotowe
            break;
        } catch (SocketTimeoutException e) {
            if (++timeouts == 20) throw e; // kiedyś trzeba odpuścić
        }
    }
    System.out.println("były przekroczenia limitu: " + (timeouts > 0)); // true
}`) },
    5: { prompt: 'Wypisz isConnected() i isClosed() dla nowego gniazda, po połączeniu i po zamknięciu. Co zaskakuje?', hint: 'isConnected() po zamknięciu nadal zwraca true.', solution: imp(IA, SS, SO, IOE) + `static void print(String moment, Socket socket) {
    System.out.println(moment + ": połączony " + socket.isConnected() + ", zamknięty " + socket.isClosed());
}

` + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    Socket socket = new Socket();
    print("nowy", socket); // false, false
    socket.connect(server.getLocalSocketAddress(), 1000);
    print("po connect()", socket); // true, false
    socket.close();
    print("po close()", socket); // true, true
    System.out.println("można używać: " + (socket.isConnected() && !socket.isClosed())); // false
}
// Żadna z tych metod nie powie, czy druga strona nadal żyje. Pokaże to dopiero odczyt z limitem.`, 'IOException') },
    6: { prompt: 'Zamknij tylko strumień wyjściowy przez close(). Sprawdź, co stało się z gniazdem i co da próba odczytu. Czym zamknąć samo wysyłanie?', hint: 'close() na strumieniu zamyka całe gniazdo. Samo wysyłanie kończy shutdownOutput().', solution: imp(IA, SS, SO, IOE, 'net.SocketException') + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    Socket first = new Socket(server.getInetAddress(), server.getLocalPort());
    first.getOutputStream().close();
    System.out.println("gniazdo zamknięte: " + first.isClosed()); // true
    try {
        first.getInputStream();
    } catch (SocketException e) {
        System.out.println("nie można już czytać");
    }

    try (Socket second = new Socket(server.getInetAddress(), server.getLocalPort())) {
        second.shutdownOutput();
        System.out.println("po shutdownOutput(): " + second.isClosed()); // false, czytać nadal można
    }
}`, 'IOException') },
    7: { prompt: 'Wypisz porty z obu stron połączenia i sprawdź, że są swoim lustrzanym odbiciem.', hint: 'getPort() klienta to getLocalPort() serwera i odwrotnie.', solution: imp(IA, SS, SO, IOE) + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
     Socket client = new Socket(server.getInetAddress(), server.getLocalPort());
     Socket service = server.accept()) {
    System.out.println("klient " + client.getLocalPort() + " do " + client.getPort());
    System.out.println("serwer " + service.getLocalPort() + " do " + service.getPort());
    System.out.println(client.getLocalPort() == service.getPort()); // true
    System.out.println(client.getPort() == service.getLocalPort()); // true
    System.out.println(service.getLocalPort() == server.getLocalPort()); // true, accept() nie zajmuje nowego portu
}`, 'IOException') },
    8: { prompt: 'Wyślij linię przez PrintWriter bez automatycznego wysyłania. Pokaż, że serwer nic nie dostał w 200 ms, a po flush() dostał.', hint: 'Dane leżą w buforze w Twoim programie. Po stronie serwera ustaw setSoTimeout(200).', solution: imp(...NET, STE) + RW + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
     Socket client = new Socket(server.getInetAddress(), server.getLocalPort());
     Socket service = server.accept()) {
    service.setSoTimeout(200);
    BufferedReader in = reader(service);
    PrintWriter out = new PrintWriter(client.getOutputStream(), false, StandardCharsets.UTF_8);

    out.println("cześć");
    try {
        System.out.println(in.readLine());
    } catch (SocketTimeoutException e) {
        System.out.println("przed flush(): nic nie przyszło");
    }
    out.flush();
    System.out.println("po flush(): " + in.readLine()); // cześć
}`, 'IOException') },
    9: { prompt: 'Napisz isPortOpen(port, limit). Sprawdź trzy porty: dwa zajęte przez serwery i jeden zwolniony. Wypisz tylko otwarte.', hint: 'connect(adres, limit) w try. IOException oznacza „nie”. Sprawdzaj tylko własne komputery.', solution: imp(IA, SS, SO, ISA, IOE) + `static boolean isPortOpen(int port, int millis) {
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), millis);
        return true;
    } catch (IOException e) {
        return false;
    }
}

` + main(`InetAddress local = InetAddress.getLoopbackAddress();
try (ServerSocket shop = new ServerSocket(0, 5, local); ServerSocket blog = new ServerSocket(0, 5, local)) {
    ServerSocket old = new ServerSocket(0, 5, local);
    int oldPort = old.getLocalPort();
    old.close();
    System.out.println("sklep " + isPortOpen(shop.getLocalPort(), 500)); // true
    System.out.println("blog " + isPortOpen(blog.getLocalPort(), 500)); // true
    System.out.println("stary " + isPortOpen(oldPort, 500)); // false
}`, 'IOException') },
    10: { prompt: 'Połącz się z adresem 192.0.2.1, którego nikt nie używa, z limitem 300 ms. Zmierz czas. Który limit tu działa, a który nie?', hint: 'setSoTimeout() dotyczy odczytu. Na połączenie działa drugi argument connect().', solution: imp(SO, ISA, IOE) + MS + main(`long begin = System.nanoTime();
try (Socket socket = new Socket()) {
    socket.setSoTimeout(100); // nie pomoże, bo jeszcze niczego nie czytamy
    socket.connect(new InetSocketAddress("192.0.2.1", 80), 300);
    System.out.println("połączono"); // np. gdy pośrednik w sieci odpowiada za wszystkich
} catch (IOException e) {
    System.out.println("nie udało się: " + e.getClass().getSimpleName()); // zwykle SocketTimeoutException
}
System.out.println("szybciej niż 2 s: " + (millisSince(begin) < 2000)); // true
// new Socket("192.0.2.1", 80) bez limitu czekałby zwykle od 20 sekund do ponad 2 minut.`, '') },
    11: { prompt: 'Napisz ask(port, pytanie), która łączy się, pyta i oddaje odpowiedź. Brak odpowiedzi (null) zamień na wyjątek. Sprawdź dwa pytania.', hint: 'readLine() zwraca null, gdy druga strona się rozłączyła.', solution: imp(...NET) + SERWER + `static String ask(int port, String question) throws IOException {
    try (Socket socket = connect(port)) {
        writer(socket).println(question);
        String answer = reader(socket).readLine();
        if (answer == null) throw new IOException("serwer się rozłączył");
        return answer;
    }
}

` + main(`int port = startServer((in, out) -> {
    String line = in.readLine();
    if (!line.equals("koniec")) out.println("echo: " + line); // na „koniec” rozłącza się bez słowa
});
System.out.println(ask(port, "raz")); // echo: raz
try {
    ask(port, "koniec");
} catch (IOException e) {
    System.out.println(e.getMessage()); // serwer się rozłączył
}`) },
    12: { prompt: 'Wyślij „żółw” w UTF-8, a odczytaj raz jako UTF-8, a raz jako ISO_8859_1. Porównaj długość tekstu.', hint: 'Kodowanie podaj jawnie po obu stronach. Polskie litery mają w UTF-8 po 2 bajty.', solution: imp(IA, SS, SO, IOE, SC, 'nio.charset.Charset') + `static String send(String text, Charset readerCharset) throws IOException {
    try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
         Socket client = new Socket(server.getInetAddress(), server.getLocalPort());
         Socket service = server.accept()) {
        client.getOutputStream().write(text.getBytes(StandardCharsets.UTF_8));
        client.shutdownOutput(); // koniec danych
        return new String(service.getInputStream().readAllBytes(), readerCharset);
    }
}

` + main(`String good = send("żółw", StandardCharsets.UTF_8);
String bad = send("żółw", StandardCharsets.ISO_8859_1);
System.out.println(good + " " + good.length()); // żółw 4
System.out.println("popsuty, długość " + bad.length()); // 7, każdy bajt stał się osobnym znakiem
System.out.println(good.equals(bad)); // false`, 'IOException') },
    13: { prompt: 'Klient wysyła 3 linie jednym połączeniem, serwer odpowiada na każdą. Serwer ma skończyć, gdy klient się rozłączy, i podać liczbę linii.', hint: 'Pętla while ((line = in.readLine()) != null). Wynik oddaj przez CompletableFuture.', solution: imp(...NET, LI, 'util.concurrent.CompletableFuture') + SERWER + main(`CompletableFuture<Integer> served = new CompletableFuture<>();
int port = startServer((in, out) -> {
    int count = 0;
    String line;
    while ((line = in.readLine()) != null) { // null: klient się rozłączył
        count++;
        out.println(count + ": " + line);
    }
    served.complete(count);
});
try (Socket socket = connect(port)) {
    BufferedReader in = reader(socket);
    PrintWriter out = writer(socket);
    for (String word : List.of("ala", "ma", "kota")) {
        out.println(word);
        System.out.println(in.readLine()); // 1: ala, 2: ma, 3: kota
    }
}
System.out.println("serwer policzył " + served.join()); // 3`) },
    14: { prompt: 'Napisz serwer-kalkulator dla linii „5 + 3”: +, −, *, /. Zła linia i dzielenie przez zero mają dać odpowiedź „błąd: …”, a nie zerwane połączenie.', hint: 'split(" ") i switch. Wyjątki łap przy każdej linii.', solution: imp(...NET, LI) + SERWER + `static String calculate(String line) {
    String[] parts = line.split(" ");
    if (parts.length != 3) return "błąd: podaj np. 5 + 3";
    try {
        int a = Integer.parseInt(parts[0]), b = Integer.parseInt(parts[2]);
        return switch (parts[1]) {
            case "+" -> "" + (a + b);
            case "-" -> "" + (a - b);
            case "*" -> "" + (a * b);
            case "/" -> b == 0 ? "błąd: dzielenie przez zero" : "" + (a / b);
            default -> "błąd: nie znam " + parts[1];
        };
    } catch (NumberFormatException e) {
        return "błąd: to nie liczba";
    }
}

` + main(`int port = startServer((in, out) -> {
    String line;
    while ((line = in.readLine()) != null) out.println(calculate(line));
});
try (Socket socket = connect(port)) {
    BufferedReader in = reader(socket);
    PrintWriter out = writer(socket);
    for (String task : List.of("5 + 3", "5 - 8", "7 / 0", "ala + 1", "5+3", "6 * 7")) {
        out.println(task);
        System.out.println(task + " = " + in.readLine());
    }
}
// 8, -3, błąd: dzielenie przez zero, błąd: to nie liczba, błąd: podaj np. 5 + 3, 42`) },
    15: { prompt: 'Zadaj 3 pytania jednym połączeniem, a potem 3 pytania trzema połączeniami. Policz, ile razy serwer przyjął klienta.', hint: 'AtomicInteger zwiększany na początku każdej rozmowy.', solution: imp(...NET, AI) + SERWER + main(`AtomicInteger connections = new AtomicInteger();
int port = startServer((in, out) -> {
    connections.incrementAndGet();
    String line;
    while ((line = in.readLine()) != null) out.println("echo: " + line);
});

try (Socket socket = connect(port)) {
    BufferedReader in = reader(socket);
    PrintWriter out = writer(socket);
    for (int i = 0; i < 3; i++) {
        out.println("pytanie " + i);
        in.readLine();
    }
}
System.out.println("jedno gniazdo: połączeń " + connections.getAndSet(0)); // 1

for (int i = 0; i < 3; i++) {
    try (Socket socket = connect(port)) {
        writer(socket).println("pytanie " + i);
        reader(socket).readLine();
    }
}
System.out.println("trzy gniazda: połączeń " + connections.get()); // 3`) },
    16: { prompt: 'Klient wysyła nieznaną z góry liczbę linii i mówi „to wszystko” przez shutdownOutput(). Serwer odsyła ich liczbę. Odbierz odpowiedź.', hint: 'Po shutdownOutput() serwer dostaje null, a klient nadal może czytać.', solution: imp(...NET) + SERWER + main(`int port = startServer((in, out) -> {
    int count = 0;
    while (in.readLine() != null) count++;
    out.println("linii: " + count); // druga połowa połączenia nadal działa
});
try (Socket socket = connect(port)) {
    PrintWriter out = writer(socket);
    for (int i = 0; i < 5; i++) out.println("linia " + i);
    socket.shutdownOutput(); // bez tego obie strony czekałyby na siebie
    System.out.println(reader(socket).readLine()); // linii: 5
}`) },
    17: { prompt: 'Pierwsza linia to hasło. Serwer daje 3 próby, potem rozłącza. Po poprawnym odsyła echo. Pokaż wejście za drugim razem i trzy porażki.', hint: 'Porównuj MessageDigest.isEqual() na bajtach. Zwykły Socket nie szyfruje hasła.', solution: imp(...NET, 'security.MessageDigest') + SERWER + `static boolean correct(String password) {
    byte[] expected = "tajne".getBytes(StandardCharsets.UTF_8); // w prawdziwym programie skrót z konfiguracji
    return MessageDigest.isEqual(expected, password.getBytes(StandardCharsets.UTF_8));
}

static void client(int port, String... lines) throws IOException {
    try (Socket socket = connect(port)) {
        BufferedReader in = reader(socket);
        PrintWriter out = writer(socket);
        for (String line : lines) {
            out.println(line);
            System.out.print("[" + in.readLine() + "] ");
        }
        System.out.println();
    }
}

` + main(`int port = startServer((in, out) -> {
    for (int attempt = 1; attempt <= 3; attempt++) {
        String password = in.readLine();
        if (password == null) return;
        if (correct(password)) {
            out.println("witaj");
            String line;
            while ((line = in.readLine()) != null) out.println("echo: " + line);
            return;
        }
        out.println(attempt < 3 ? "źle" : "źle, koniec");
    }
});
client(port, "abc", "tajne", "test"); // [źle] [witaj] [echo: test]
client(port, "a", "b", "c"); // [źle] [źle] [źle, koniec]`) },
    18: { prompt: 'Porównaj czas 300 pytań: jedno połączenie i nowe połączenie dla każdego. Czemu w internecie różnica będzie większa?', hint: 'Każde nowe połączenie to dodatkowa podróż do serwera i z powrotem.', solution: imp(...NET) + SERWER + MS + main(`int port = ${ECHO};
long begin = System.nanoTime();
try (Socket socket = connect(port)) {
    BufferedReader in = reader(socket);
    PrintWriter out = writer(socket);
    for (int i = 0; i < 300; i++) {
        out.println("x");
        in.readLine();
    }
}
System.out.println("jedno połączenie: " + millisSince(begin) + " ms");

begin = System.nanoTime();
for (int i = 0; i < 300; i++) {
    try (Socket socket = connect(port)) {
        writer(socket).println("x");
        reader(socket).readLine();
    }
}
System.out.println("300 połączeń: " + millisSince(begin) + " ms"); // zwykle kilka razy dłużej
// Przy serwerze oddalonym o 50 ms samo łączenie doda 300 * 50 ms, czyli 15 sekund.`) },
    19: { prompt: 'Zamknij to samo gniazdo dwa razy i zamknij listę zasobów tak, by błąd jednego nie zatrzymał reszty. Wypisz, co zawiodło.', hint: 'Drugie close() nic nie robi. Metoda dla Closeable... z try wewnątrz pętli.', solution: imp(IA, SS, SO, IOE, 'io.Closeable') + `static int closeAll(Closeable... resources) {
    int failed = 0;
    for (Closeable resource : resources) {
        try {
            if (resource != null) resource.close();
        } catch (IOException e) {
            failed++;
            System.out.println("nie zamknięto: " + e.getMessage());
        }
    }
    return failed;
}

` + main(`ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
Socket socket = new Socket(server.getInetAddress(), server.getLocalPort());
socket.close();
socket.close(); // bezpieczne, nic nie robi
Closeable broken = () -> {
    throw new IOException("awaria dysku");
};
System.out.println("błędów " + closeAll(broken, socket, null, server)); // nie zamknięto: awaria dysku, błędów 1
System.out.println("serwer zamknięty: " + server.isClosed()); // true, mimo wcześniejszego błędu`, 'IOException') },
    20: { prompt: 'Wyślij „Dzień” i po 200 ms „dobry”. Pokaż, że jedno read() dostaje tylko pierwszą część, a readNBytes() całość.', hint: 'Bez polskich liter liczba bajtów byłaby równa liczbie znaków. Tu policz getBytes().length.', solution: imp(IA, SS, SO, IOE, SC) + `static String receive(boolean whole) throws Exception {
    byte[] first = "Dzień ".getBytes(StandardCharsets.UTF_8), second = "dobry".getBytes(StandardCharsets.UTF_8);
    try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
         Socket client = new Socket(server.getInetAddress(), server.getLocalPort());
         Socket service = server.accept()) {
        Thread sender = new Thread(() -> {
            try {
                client.getOutputStream().write(first);
                Thread.sleep(200);
                client.getOutputStream().write(second);
            } catch (IOException | InterruptedException e) {
                System.out.println("nadawca przerwany");
            }
        });
        sender.start();
        int expected = first.length + second.length;
        byte[] buffer = new byte[expected];
        int count = whole
                ? service.getInputStream().readNBytes(buffer, 0, expected) // czeka na wszystkie
                : service.getInputStream().read(buffer); // oddaje to, co już jest
        sender.join();
        return new String(buffer, 0, count, StandardCharsets.UTF_8);
    }
}

` + main(`System.out.println("read(): [" + receive(false) + "]"); // [Dzień ]
System.out.println("readNBytes(): [" + receive(true) + "]"); // [Dzień dobry]`) },
    21: { prompt: 'Serwer się rozłączył, a klient dalej pisze przez PrintWriter. Pokaż, że println() milczy, a checkError() wykrywa błąd.', hint: 'Pierwszy zapis może się jeszcze udać. Pisz w pętli z krótką przerwą, najwyżej 100 razy.', solution: imp(...NET) + RW + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
     Socket client = new Socket(server.getInetAddress(), server.getLocalPort())) {
    server.accept().close(); // przyjął i od razu się rozłączył
    PrintWriter out = writer(client);
    int written = 0;
    while (written < 100 && !out.checkError()) {
        out.println("dane"); // nigdy nie rzuca wyjątku
        written++;
        Thread.sleep(20);
    }
    System.out.println("błąd wykryty: " + out.checkError()); // true
    System.out.println("co najmniej jedna linia zginęła po cichu: " + (written >= 1)); // true
}
// To, że zapis się udał, nie znaczy, że ktoś go przeczytał. Pewność daje dopiero odpowiedź.`) },
    22: { prompt: 'Prześlij 200 000 losowych bajtów i sprawdź po drugiej stronie długość oraz sumę kontrolną.', hint: 'Najpierw długość przez writeInt(), potem bajty. Suma: CRC32.', solution: imp(IA, SS, SO, IOE, 'io.DataInputStream', 'io.DataOutputStream', 'util.Random', 'util.zip.CRC32') + `static long checksum(byte[] data) {
    CRC32 crc = new CRC32();
    crc.update(data);
    return crc.getValue();
}

` + main(`byte[] file = new byte[200_000];
new Random(7).nextBytes(file);
try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    Thread sender = new Thread(() -> {
        try (Socket client = new Socket(server.getInetAddress(), server.getLocalPort());
             DataOutputStream out = new DataOutputStream(client.getOutputStream())) {
            out.writeInt(file.length);
            out.write(file);
        } catch (IOException e) {
            System.out.println("nadawca: " + e.getMessage());
        }
    });
    sender.start();
    try (Socket service = server.accept(); DataInputStream in = new DataInputStream(service.getInputStream())) {
        byte[] received = new byte[in.readInt()];
        in.readFully(received); // zgłosi EOFException, gdy połączenie padnie wcześniej
        System.out.println("bajtów " + received.length); // 200000
        System.out.println("zgodne: " + (checksum(received) == checksum(file))); // true
    }
    sender.join();
}`) },
    23: { prompt: 'Serwer wstaje dopiero po 300 ms. Napisz waitForServer(port, limit), która próbuje co 50 ms aż do skutku lub końca limitu.', hint: 'Limit licz na całe czekanie. Port znajdź wcześniej i zwolnij.', solution: imp(IA, SS, SO, ISA, IOE) + `static boolean waitForServer(int port, long limitMillis) throws InterruptedException {
    long deadline = System.nanoTime() + limitMillis * 1_000_000;
    while (System.nanoTime() < deadline) {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 200);
            return true;
        } catch (IOException e) {
            Thread.sleep(50); // jeszcze nie wstał
        }
    }
    return false;
}

` + main(`InetAddress local = InetAddress.getLoopbackAddress();
int port;
try (ServerSocket probe = new ServerSocket(0, 5, local)) {
    port = probe.getLocalPort();
}
System.out.println("nikt nie wstaje: " + waitForServer(port, 200)); // false

Thread late = new Thread(() -> {
    try {
        Thread.sleep(300);
        try (ServerSocket server = new ServerSocket(port, 5, local)) {
            server.accept().close();
        }
    } catch (IOException | InterruptedException e) {
        System.out.println("serwer: " + e.getMessage());
    }
});
late.start();
System.out.println("spóźniony wstał: " + waitForServer(port, 5000)); // true
late.join();`) },
    24: { prompt: 'Serwer zapamiętuje imię z linii „imię Jan” i używa go na „powitaj”. Pokaż, że drugi klient nie widzi imienia pierwszego.', hint: 'Zmienna lokalna w rozmowie, a nie pole wspólne dla serwera.', solution: imp(...NET) + SERWER + `static void client(int port, String... lines) throws IOException {
    try (Socket socket = connect(port)) {
        BufferedReader in = reader(socket);
        PrintWriter out = writer(socket);
        for (String line : lines) {
            out.println(line);
            System.out.println(line + ": " + in.readLine());
        }
    }
}

` + main(`int port = startServer((in, out) -> {
    String name = null; // osobna dla każdego połączenia
    String line;
    while ((line = in.readLine()) != null) {
        if (line.startsWith("imię ")) {
            name = line.substring(5);
            out.println("zapamiętane");
        } else if (line.equals("powitaj")) {
            out.println(name == null ? "nie znam Cię" : "cześć, " + name);
        } else {
            out.println("nie rozumiem");
        }
    }
});
client(port, "imię Jan", "powitaj"); // zapamiętane, cześć, Jan
client(port, "powitaj"); // nie znam Cię`) },
    25: { prompt: 'Sprawdź serwer zamieniający tekst na wielkie litery tabelą pięciu przypadków. Wypisz tylko niezgodne i liczbę zgodnych.', hint: 'Mapa wejście → oczekiwane. Dodaj polskie litery, pusty tekst i cyfry.', solution: imp(...NET, MAP, 'util.LinkedHashMap', 'util.Locale') + SERWER + main(`int port = startServer((in, out) -> {
    String line;
    while ((line = in.readLine()) != null) out.println(line.toUpperCase(Locale.ROOT));
});
Map<String, String> cases = new LinkedHashMap<>();
cases.put("ala", "ALA");
cases.put("żółw", "ŻÓŁW");
cases.put("", "");
cases.put("a1b2", "A1B2");
cases.put("JUŻ", "JUŻ");
int passed = 0;
try (Socket socket = connect(port)) {
    BufferedReader in = reader(socket);
    PrintWriter out = writer(socket);
    for (var test : cases.entrySet()) {
        out.println(test.getKey());
        String answer = in.readLine();
        if (test.getValue().equals(answer)) passed++;
        else System.out.println("[" + test.getKey() + "] dało [" + answer + "]");
    }
}
System.out.println("zgodne " + passed + " z " + cases.size()); // 5 z 5`) },
    26: { prompt: 'Serwer obsługuje klientów po kolei, każdego 50 ms. Uruchom 8 klientów naraz i zmierz całość. Czy ktoś dostał odmowę?', hint: 'Czekający klienci stoją w kolejce systemu (backlog). Sukcesy licz w AtomicInteger.', solution: imp(...NET, AI) + SERWER + MS + main(`int port = startServer((in, out) -> {
    String line = in.readLine();
    Thread.sleep(50);
    out.println("echo: " + line);
});
AtomicInteger answered = new AtomicInteger();
Thread[] clients = new Thread[8];
long begin = System.nanoTime();
for (int i = 0; i < clients.length; i++) {
    int number = i;
    clients[i] = new Thread(() -> {
        try (Socket socket = connect(port)) {
            writer(socket).println("klient " + number);
            if (("echo: klient " + number).equals(reader(socket).readLine())) answered.incrementAndGet();
        } catch (IOException e) {
            System.out.println("klient " + number + ": " + e.getMessage());
        }
    });
    clients[i].start();
}
for (Thread client : clients) client.join();
System.out.println("odpowiedzi " + answered.get()); // 8, nikt nie dostał odmowy
System.out.println("co najmniej 400 ms: " + (millisSince(begin) >= 400)); // true, bo 8 razy 50 ms
// Żeby skrócić czekanie, każdego klienta trzeba obsłużyć w osobnym wątku.`) },
    27: { prompt: 'Wyślij wiadomości „dwie\\nlinie”, pustą i „koniec” tak, by granice się zachowały. Odrzuć długość większą niż 1000.', hint: 'Najpierw długość w bajtach przez writeInt(), potem treść. Odbiór przez readFully().', solution: imp(IA, SS, SO, IOE, SC, 'io.DataInputStream', 'io.DataOutputStream') + `static void send(DataOutputStream out, String text) throws IOException {
    byte[] data = text.getBytes(StandardCharsets.UTF_8);
    out.writeInt(data.length); // bajty, a nie znaki
    out.write(data);
    out.flush();
}

static String receive(DataInputStream in) throws IOException {
    int length = in.readInt();
    if (length < 0 || length > 1000) throw new IOException("zła długość " + length);
    byte[] data = new byte[length];
    in.readFully(data);
    return new String(data, StandardCharsets.UTF_8);
}

` + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
     Socket client = new Socket(server.getInetAddress(), server.getLocalPort());
     Socket service = server.accept()) {
    DataOutputStream out = new DataOutputStream(client.getOutputStream());
    DataInputStream in = new DataInputStream(service.getInputStream());
    for (String text : new String[]{"dwie\\nlinie", "", "koniec"}) send(out, text);
    for (int i = 0; i < 3; i++) System.out.println("[" + receive(in).replace("\\n", "|") + "]"); // [dwie|linie] [] [koniec]

    out.writeInt(2_000_000_000); // bez sprawdzania serwer próbowałby zająć 2 GB
    out.flush();
    try {
        receive(in);
    } catch (IOException e) {
        System.out.println(e.getMessage()); // zła długość 2000000000
    }
}`, 'IOException') },
    28: { prompt: 'Wątek czeka na dane, które nie przyjdą. Pokaż, że interrupt() go nie budzi, a zamknięcie gniazda tak.', hint: 'Zwykły wątek w read() ignoruje przerwanie. Po socket.close() poleci SocketException.', solution: imp(IA, SS, SO, IOE) + main(`try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
     Socket client = new Socket(server.getInetAddress(), server.getLocalPort())) {
    Thread reading = new Thread(() -> {
        try {
            client.getInputStream().read(); // serwer milczy
        } catch (IOException e) {
            System.out.println("odczyt przerwany"); // po close()
        }
    });
    reading.start();
    Thread.sleep(100);

    reading.interrupt();
    reading.join(200);
    System.out.println("po interrupt() dalej czeka: " + reading.isAlive()); // true

    client.close();
    reading.join(2000);
    System.out.println("po close() dalej czeka: " + reading.isAlive()); // false
}`) },
    29: { prompt: 'Zrób serwer notatek: „PUT nazwa treść ze spacjami”, „GET nazwa” i „DEL nazwa”. Brak notatki to „BRAK”. Notatka ma przetrwać rozłączenie klienta.', hint: 'split(" ", 3) i ConcurrentHashMap poza rozmową.', solution: imp(...NET, MAP, 'util.concurrent.ConcurrentHashMap') + SERWER + `static String execute(Map<String, String> notes, String line) {
    String[] parts = line.split(" ", 3); // treść może mieć spacje
    if (parts.length < 2) return "BŁĄD";
    return switch (parts[0]) {
        case "PUT" -> {
            if (parts.length < 3) yield "BŁĄD";
            notes.put(parts[1], parts[2]);
            yield "OK";
        }
        case "GET" -> notes.getOrDefault(parts[1], "BRAK");
        case "DEL" -> notes.remove(parts[1]) == null ? "BRAK" : "OK";
        default -> "BŁĄD";
    };
}

static void client(int port, String... lines) throws IOException {
    try (Socket socket = connect(port)) {
        BufferedReader in = reader(socket);
        PrintWriter out = writer(socket);
        for (String line : lines) {
            out.println(line);
            System.out.println(line + " -> " + in.readLine());
        }
    }
}

` + main(`Map<String, String> notes = new ConcurrentHashMap<>();
int port = startServer((in, out) -> {
    String line;
    while ((line = in.readLine()) != null) out.println(execute(notes, line));
});
client(port, "GET zakupy", "PUT zakupy mleko i chleb"); // BRAK, OK
client(port, "GET zakupy", "DEL zakupy", "GET zakupy", "PUT x"); // mleko i chleb, OK, BRAK, BŁĄD`) },
    30: { prompt: 'Napisz klienta, który trzyma jedno połączenie, a gdy serwer je zerwie, łączy się na nowo i powtarza pytanie najwyżej raz. Serwer rozłącza po 2 odpowiedziach. Zadaj 5 pytań.', hint: 'null z readLine() traktuj jak IOException. Klasa Client implements AutoCloseable.', solution: imp(...NET, AI) + SERWER + `static class Client implements AutoCloseable {
    private final int port;
    private Socket socket;
    private BufferedReader in;
    private PrintWriter out;

    Client(int port) {
        this.port = port;
    }

    String ask(String question) throws IOException {
        try {
            return askOnce(question);
        } catch (IOException e) {
            close(); // stare połączenie jest już do niczego
            return askOnce(question); // druga porażka trafi do wołającego
        }
    }

    private String askOnce(String question) throws IOException {
        if (socket == null) {
            socket = connect(port);
            in = reader(socket);
            out = writer(socket);
        }
        out.println(question);
        String answer = in.readLine();
        if (answer == null) throw new IOException("serwer się rozłączył");
        return answer;
    }

    @Override
    public void close() throws IOException {
        if (socket != null) socket.close();
        socket = null;
    }
}

` + main(`AtomicInteger connections = new AtomicInteger();
int port = startServer((in, out) -> {
    connections.incrementAndGet();
    for (int i = 0; i < 2; i++) out.println("echo: " + in.readLine());
}); // po dwóch odpowiedziach rozłącza
try (Client client = new Client(port)) {
    for (int i = 1; i <= 5; i++) System.out.println(client.ask("pytanie " + i)); // echo: pytanie 1 … 5
}
System.out.println("połączeń " + connections.get()); // 3
// Powtarzać wolno tylko pytania, które nic nie zmieniają. Przelew poszedłby dwa razy.`) },
  },
  quiz: {
    1: Q('C', 'Czym jest obiekt Socket?', ['Listą otwartych portów', 'Nazwą serwera zapisaną w DNS', 'Jednym końcem połączenia TCP', 'Plikiem, w którym leżą dane z sieci'], 'Drugi koniec ma program po drugiej stronie. Każdy ma własny strumień do pisania i czytania.'),
    2: Q('B', 'Co robi new Socket("localhost", 8080)?', ['Tylko zapisuje adres', 'Od razu próbuje się połączyć', 'Uruchamia serwer na porcie 8080', 'Czeka, aż ktoś połączy się z Tobą'], 'Gdy się nie uda, od razu dostajesz wyjątek. Samo new Socket() bez argumentów jeszcze nie łączy.'),
    3: Q('B', 'Do czego służy socket.getOutputStream()?', ['Do czytania odpowiedzi serwera', 'Do wysyłania danych do drugiej strony', 'Do zapisu danych na dysku', 'Do wypisywania danych w konsoli programu'], 'Patrz od strony programu: wyjście to to, co z niego wychodzi, czyli leci do sieci.'),
    4: Q('D', 'Co ustawia setSoTimeout(2000)?', ['Czas życia połączenia', 'Przerwę między wiadomościami', 'Limit czasu na połączenie z serwerem', 'Najdłuższe czekanie na jeden odczyt'], 'Po 2 s bez danych dostajesz SocketTimeoutException. Limit połączenia podaje się w connect().'),
    5: Q('D', 'Czemu Socket otwierać w try (…)?', ['Bo inaczej się nie połączy', 'Bo wtedy działa szybciej', 'Bo try sam powtarza nieudane wysyłanie', 'Bo zamknie się także po wyjątku'], 'Niezamknięte gniazda zajmują zasoby systemu, aż w końcu nowych nie da się otworzyć.'),
    6: Q('A', 'Co znaczy new ServerSocket(0)?', ['System wybierze wolny port', 'Serwer nie przyjmie nikogo', 'Serwer słucha na wszystkich portach', 'Serwer zamknie się zaraz po uruchomieniu'], 'Numer odczytasz przez getLocalPort(). W testach nie zderzysz się wtedy z innym programem.'),
    7: Q('B', 'Czemu wątek przykładowego serwera jest demonem?', ['Bo demon działa szybciej', 'Żeby nie blokował końca programu', 'Bo tylko demon może użyć sieci', 'Żeby działał dalej po zamknięciu programu'], 'Serwer w pętli czeka na klientów bez końca, więc zwykły wątek trzymałby program przy życiu.'),
    8: Q('B', 'Klient połączył się z portem 8080. Co zwróci u niego getLocalPort()?', ['8080', 'Port tymczasowy, np. 51734', '0', '80, bo to domyślny port dla każdego klienta'], '8080 zwróci getPort(), czyli port drugiej strony. Po stronie serwera jest odwrotnie.'),
    9: Q('C', 'Po co wysyłać najpierw długość wiadomości?', ['Żeby dane były mniejsze', 'Żeby je zaszyfrować', 'Żeby odbiorca wiedział, gdzie jest koniec', 'Żeby TCP nie zgubiło ostatnich bajtów'], 'TCP nie zaznacza granic. Długość działa nawet wtedy, gdy treść zawiera znaki końca linii.'),
    10: Q('C', 'Co robi shutdownOutput()?', ['Zamyka całe gniazdo', 'Wyłącza drugą stronę', 'Mówi „nic więcej nie wyślę”', 'Usuwa dane, których jeszcze nie wysłano'], 'Druga strona widzi koniec danych, a Ty nadal możesz czytać odpowiedź.'),
    11: Q('D', 'Co wypisze:', ['65', 'nic', 'program wisi', 'A'], 'write(65) wysłało jeden bajt. 65 to kod litery A.', PARA('client.getOutputStream().write(65);\nSystem.out.println((char) service.getInputStream().read());')),
    12: Q('B', 'Na porcie nikt nie słucha. Co zrobi new Socket("localhost", port)?', ['Zwróci null', 'Rzuci ConnectException', 'Poczeka, aż serwer wstanie', 'Utworzy gniazdo, które połączy się później'], 'Jeśli serwer dopiero wstaje, próbuj ponownie z przerwą i limitem.'),
    13: Q('C', 'Co wypisze:', ['0', 'null', '-1', 'wyjątek'], 'Druga strona się rozłączyła. Odczyt mówi o tym liczbą −1, a readLine() dałoby null.', PARA('service.close();\nSystem.out.println(client.getInputStream().read());')),
    14: Q('C', 'Co wypisze:', ['-1', 'null', 'za długo', '0'], 'Nikt nic nie wysłał, więc po 50 ms odczyt rzuca SocketTimeoutException.', PARA('client.setSoTimeout(50);\ntry {\n    System.out.println(client.getInputStream().read());\n} catch (SocketTimeoutException e) {\n    System.out.println("za długo");\n}')),
    15: Q('D', 'Limit odczytu minął i dostałeś SocketTimeoutException. Co z gniazdem?', ['Zamknęło się', 'Trzeba je otworzyć od nowa', 'Działa, ale już tylko do wysyłania', 'Działa dalej, można czytać ponownie'], 'Uważaj jednak na spóźnione odpowiedzi: następny odczyt może dostać odpowiedź na poprzednie pytanie.'),
    16: Q('A', 'Jaki jest domyślny limit odczytu w Socket?', ['Brak, czeka bez końca', '1 sekunda', '30 sekund', 'Taki jak limit podany przy łączeniu się z serwerem'], 'getSoTimeout() zwraca 0, a to oznacza „bez limitu”. Ustaw go zawsze samodzielnie.'),
    17: Q('C', 'Co wypisze:', ['false true', 'false false', 'true true', 'true false'], 'isConnected() mówi tylko, że kiedyś się połączono, i po zamknięciu się nie zmienia.', PARA('client.close();\nSystem.out.println(client.isConnected() + " " + client.isClosed());')),
    18: Q('B', 'Jak najpewniej sprawdzić, czy druga strona nadal odpowiada?', ['isConnected()', 'Wysłać pytanie i czekać na odpowiedź z limitem', 'isBound()', 'getPort() różne od zera oraz isClosed() równe false'], 'Metody gniazda znają tylko Twoją stronę. O zerwanym kablu nie mają pojęcia.'),
    19: Q('A', 'Klient wysłał print("cześć") bez końca linii, a serwer robi readLine(). Co się dzieje?', ['Serwer czeka dalej na koniec linii', 'Serwer dostaje „cześć” od razu', 'Serwer dostaje null', 'Klient dostaje wyjątek o brakującym znaku'], 'readLine() kończy się dopiero na znaku końca linii lub na końcu połączenia. Użyj println().'),
    20: Q('B', 'println() przez PrintWriter bez automatycznego wysyłania. Serwer nic nie dostał. Czemu?', ['Port był zły', 'Dane leżą w buforze Twojego programu', 'println() działa tylko w konsoli', 'Serwer musi najpierw poprosić o dane'], 'Wywołaj flush() albo utwórz PrintWriter z drugim argumentem true.'),
    21: Q('B', 'PrintWriter z automatycznym wysyłaniem. Która metoda NIE wyśle danych od razu?', ['println()', 'print()', 'printf()', 'format()'], 'Automatycznie wysyłają println(), printf() i format(). Po print() potrzebne jest flush().'),
    22: Q('A', 'Serwer obsługuje jednego klienta, a łączy się drugi. Co się z nim dzieje?', ['Czeka w kolejce systemu', 'Zawsze dostaje odmowę', 'Przerywa pierwszego', 'Rozmawia z serwerem razem z pierwszym klientem'], 'System przyjął połączenie za program. Długość tej kolejki to drugi argument ServerSocket (backlog).'),
    23: Q('C', 'Klient i serwer zaczynają od readLine(). Co się stanie?', ['Oba dostaną pustą linię', 'Zacznie ten, który ma niższy port', 'Oba czekają na siebie', 'TCP wyśle powitanie za jednego z nich'], 'Protokół musi mówić, kto odzywa się pierwszy. Limit odczytu pokaże błąd zamiast ciszy.'),
    24: Q('B', 'Co wypisze:', ['Ala', 'AlaOla', 'Ala Ola', 'Ola'], 'Dwa zapisy zlały się w jeden strumień. TCP nie pamięta, że były osobno.', PARA('OutputStream out = client.getOutputStream();\nout.write("Ala".getBytes(StandardCharsets.UTF_8));\nout.write("Ola".getBytes(StandardCharsets.UTF_8));\nclient.shutdownOutput();\nbyte[] all = service.getInputStream().readAllBytes();\nSystem.out.println(new String(all, StandardCharsets.UTF_8));')),
    25: Q('D', 'read(buffer) zwróciło 300, choć wysłano 1000 bajtów. Czy to błąd?', ['Tak, TCP zgubiło 700 bajtów', 'Tak, bufor jest za mały', 'Nie, resztę trzeba wysłać ponownie', 'Nie, reszta przyjdzie w następnych odczytach'], 'read() oddaje to, co już jest. Gdy znasz długość, użyj readNBytes() lub readFully().'),
    26: Q('C', 'Co wypisze:', ['Kotek', 'ek', 'Kot', 'K'], 'readNBytes(3) czeka na dokładnie trzy bajty. Reszta zostaje na następny odczyt.', PARA('client.getOutputStream().write("Kotek".getBytes(StandardCharsets.UTF_8));\nbyte[] part = service.getInputStream().readNBytes(3);\nSystem.out.println(new String(part, StandardCharsets.UTF_8));')),
    27: Q('D', 'Odebrano 5 bajtów do bufora 1024, a kod robi new String(buffer). Co wyjdzie?', ['Sam tekst z 5 bajtów', 'Pusty tekst', 'Wyjątek o niepełnym buforze', 'Tekst i ponad tysiąc znaków zerowych'], 'Użyj new String(buffer, 0, count, UTF_8), czyli tylko tylu bajtów, ile przyszło.'),
    28: Q('D', 'Serwer wysyła w UTF-8, a klient czyta w ISO-8859-1. Co zobaczysz dla „żółw”?', ['żółw', 'zolw', 'Wyjątek o złym kodowaniu', 'Krzaczki dłuższe od oryginału'], 'Każda polska litera to 2 bajty, a klient zrobi z nich 2 znaki. Podaj UTF-8 po obu stronach.'),
    29: Q('D', 'Co wypisze:', ['1', '4', '3', '2'], 'Litera „ż” zajmuje w UTF-8 dwa bajty.', PARA('client.getOutputStream().write("ż".getBytes(StandardCharsets.UTF_8));\nclient.shutdownOutput();\nSystem.out.println(service.getInputStream().readAllBytes().length);')),
    30: Q('B', 'Czemu długość wiadomości podaje się w bajtach, a nie w znakach?', ['Bo bajtów jest zawsze mniej', 'Bo TCP przesyła bajty, a znak może mieć ich kilka', 'Bo String nie zna swojej długości', 'Bo liczba znaków zmienia się w trakcie wysyłania'], '„żółw”.length() to 4, a bajtów jest 7. Odbiorca uciąłby końcówkę.'),
    31: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', 'null'], 'Zamknięcie jednego strumienia zamyka całe gniazdo.', PARA('client.getOutputStream().close();\nSystem.out.println(client.isClosed());')),
    32: Q('C', 'Zamykasz BufferedReader po pierwszej odpowiedzi, a potem chcesz wysłać drugie pytanie. Skutek?', ['Pytanie wyjdzie normalnie', 'Pytanie poczeka w kolejce', 'Gniazdo jest już zamknięte', 'Serwer otworzy połączenie z powrotem do Ciebie'], 'Zamykaj całość na końcu rozmowy. Jeden czytnik wystarcza na całe połączenie.'),
    33: Q('A', 'Dla każdej linii tworzysz nowy BufferedReader na tym samym gnieździe. Co grozi?', ['Znikną dane, które poprzedni już pobrał', 'Dane przyjdą podwójnie', 'Serwer uzna Cię za nowego klienta', 'Nic, czytniki dzielą się wspólnym buforem gniazda'], 'Czytnik pobiera na zapas. To, co zostało w jego buforze, przepada razem z nim.'),
    34: Q('C', 'readLine() zwróciło null. Co to znaczy?', ['Serwer wysłał słowo null', 'Limit czasu minął', 'Druga strona skończyła wysyłać', 'Linia była pusta i trzeba przeczytać następną'], 'Pusta linia to "". Bez sprawdzenia null łatwo o NullPointerException przy pierwszym rozłączeniu.'),
    35: Q('B', 'Co wypisze:', ['null', '[]', '[null]', 'wyjątek'], 'Sam znak końca linii daje pusty tekst. null pojawia się dopiero po rozłączeniu.', PARA('client.getOutputStream().write(10); // znak końca linii\nvar in = new BufferedReader(new InputStreamReader(service.getInputStream()));\nSystem.out.println("[" + in.readLine() + "]");')),
    36: Q('B', '„Connection reset” podczas czytania. Co się stało?', ['Limit czasu minął', 'Druga strona nagle zerwała połączenie', 'Port jest zajęty', 'Serwer poprosił o powtórzenie ostatniej linii'], 'Program mógł paść albo zamknąć gniazdo z nieprzeczytanymi danymi. Połącz się od nowa.'),
    37: Q('C', 'Serwer zniknął, a out.println() nie zgłasza błędu. Czemu?', ['Bo dane doszły', 'Bo TCP zapisze je na później', 'Bo PrintWriter ukrywa wyjątki', 'Bo println() wysyła dane dopiero przy zamknięciu'], 'Sprawdzaj checkError() albo pisz przez BufferedWriter, który rzuca IOException.'),
    38: Q('B', 'Zapis do gniazda się udał. Co wiesz na pewno?', ['Że serwer przetworzył dane', 'Że system przyjął dane do wysłania', 'Że serwer je przeczytał', 'Że odpowiedź przyjdzie w ciągu sekundy'], 'Pewność daje dopiero odpowiedź, np. „OK” z numerem zamówienia.'),
    39: Q('D', 'Wątek wisi w read(). Jak go obudzić z innego wątku?', ['interrupt()', 'notify() na gnieździe', 'Zmienić pole volatile boolean', 'Zamknąć gniazdo'], 'Odczyt kończy się wtedy SocketException. Zwykły wątek nie reaguje w read() na interrupt().'),
    40: Q('D', 'Co wypisze:', ['0', '-1', '30000', 'true'], 'Domyślny limit to 0, czyli czekanie bez końca.', PARA('System.out.println(client.getSoTimeout() == 0);')),
    41: Q('C', 'Limit odczytu to 5 s, a serwer wysyła jeden znak co 4 s. Ile potrwa readLine() dla 10 znaków?', ['5 s i wyjątek', '4 s', 'Około 40 s', 'Zawsze najwyżej 10 s'], 'Limit liczy się od nowa przy każdym odczycie. Całość ogranicz osobno, własnym zegarem.'),
    42: Q('C', 'Jak ustawić limit na samo łączenie?', ['setSoTimeout(1000) przed łączeniem', 'new Socket(host, port, 1000)', 'connect(adres, 1000)', 'Nie da się, zawsze decyduje o tym serwer'], 'Najpierw new Socket() bez argumentów, potem connect() z limitem.'),
    43: Q('A', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'Gniazdo bez adresu jeszcze z nikim się nie połączyło.', M('', 'try (Socket socket = new Socket()) {\n    System.out.println(socket.isConnected());\n}')),
    44: Q('D', 'Serwer bazy jest za zaporą, która milczy. Co się stanie bez limitu łączenia?', ['ConnectException od razu', 'NullPointerException', 'Program połączy się z innym portem', 'Program poczeka długo, nawet ponad minutę'], 'Czas zależy od systemu. Limit 1–3 s da szybką i jasną informację.'),
    45: Q('A', 'Co wypisze:', ['true', 'false', '0', 'null'], 'To dwa końce tego samego połączenia, więc porty są swoim lustrem.', PARA('System.out.println(client.getLocalPort() == service.getPort());')),
    46: Q('B', 'Program po kilku godzinach zgłasza „Too many open files”. Co podejrzewasz?', ['Za mało miejsca na dysku', 'Niezamykane gniazda lub pliki', 'Za krótki limit odczytu', 'Zbyt wiele klas w projekcie i za długie nazwy'], 'W systemie gniazdo liczy się jak otwarty plik. Szukaj Socket bez try.'),
    47: Q('C', 'Czym połączyć się z API sklepu przez HTTPS?', ['Socket i ręczne pisanie nagłówków', 'ServerSocket', 'HttpClient', 'DatagramSocket z portem ustawionym na 443'], 'HTTP ma mnóstwo szczegółów, a HTTPS jeszcze szyfrowanie. Gotowa klasa zna je wszystkie.'),
    48: Q('B', 'Kiedy Socket ma sens w zwykłym projekcie?', ['Przy każdym zapytaniu do bazy', 'Gdy urządzenie ma własny protokół', 'Do pobierania stron', 'Zawsze, bo jest najszybszy ze wszystkich'], 'Np. waga w sklepie, drukarka etykiet albo sprawdzenie, czy port już odpowiada.'),
    49: Q('C', 'Wysyłasz hasło zwykłym Socket przez internet. Co jest źle?', ['Hasło jest za długie', 'Socket nie obsługuje tekstu', 'Leci otwartym tekstem', 'Serwer zapisze je w pliku hosts na dysku'], 'Potrzebne jest TLS: SSLSocket albo po prostu HTTPS.'),
    50: Q('A', 'Co wypisze:', ['0', '256', '1', 'wyjątek'], 'write(int) wysyła tylko ostatnie 8 bitów, a w liczbie 256 są to same zera.', PARA('client.getOutputStream().write(256);\nSystem.out.println(service.getInputStream().read());')),
    51: Q('A', 'Jak wysłać liczbę 300, żeby dotarła cała?', ['DataOutputStream.writeInt(300)', 'OutputStream.write(300)', 'Wysłać ją dwa razy', 'Zamienić ją na (byte) 300 i dopiero wtedy wysłać'], 'writeInt() wysyła 4 bajty, a readInt() składa je z powrotem.'),
    52: Q('D', 'Co wypisze:', ['1', '2', '3', '4'], 'writeInt() zawsze zajmuje cztery bajty, także dla małej liczby.', PARA('new DataOutputStream(client.getOutputStream()).writeInt(7);\nclient.shutdownOutput();\nSystem.out.println(service.getInputStream().readAllBytes().length);')),
    53: Q('A', 'Klient podał długość 2 000 000 000, a serwer robi new byte[length]. Co grozi?', ['Zabraknie pamięci, serwer padnie', 'Klient dostanie pusty tekst', 'TCP odrzuci taką liczbę', 'Nic, Java zajmie tylko tyle, ile naprawdę przyjdzie'], 'Sprawdź, czy długość mieści się w rozsądnym limicie, zanim zajmiesz pamięć.'),
    54: Q('D', 'Klient wysyła linię bez końca, gigabajtami. Czemu readLine() na serwerze jest groźne?', ['Bo zwróci null', 'Bo przeczyta tylko pierwszy znak', 'Bo zmieni kolejność znaków', 'Bo zbiera całą linię w pamięci'], 'Serwer dostępny dla obcych powinien liczyć znaki i rozłączać po przekroczeniu limitu.'),
    55: Q('C', 'Co wypisze:', ['wyjątek', 'dane', 'nic', 'null'], 'Tekst czeka w buforze klienta, bo nie było flush(). Serwer nie doczekał się w 50 ms.', PARA('service.setSoTimeout(50);\nvar out = new PrintWriter(client.getOutputStream());\nout.println("dane");\ntry {\n    service.getInputStream().read();\n    System.out.println("dane");\n} catch (SocketTimeoutException e) {\n    System.out.println("nic");\n}')),
    56: Q('A', '100 pytań do serwera oddalonego o 50 ms. Co oszczędza jedno wspólne połączenie?', ['Około 5 s na samym łączeniu', '50 ms razem', 'Nic, pytań jest tyle samo', 'Pamięć serwera, ale nie czas klienta'], 'Każde nowe połączenie to co najmniej jedna podróż tam i z powrotem: 100 razy 50 ms.'),
    57: Q('D', 'Wątki A i B piszą naraz do jednego gniazda. Co może wyjść?', ['Zawsze najpierw dane wątku A', 'Wyjątek o drugim nadawcy', 'Dwa osobne połączenia', 'Pomieszane wiadomości'], 'Pisz z jednego wątku albo chroń całą wiadomość jedną blokadą.'),
    58: Q('D', 'Dwa wątki zadają pytania tym samym gniazdem i czytają odpowiedzi. Główny kłopot?', ['Gniazdo zamknie się po pierwszym', 'Serwer odpowie tylko raz', 'Drugi wątek dostanie inny port', 'Wątek może odebrać cudzą odpowiedź'], 'Daj każdemu połączenie z puli. Tak robią sterowniki baz danych.'),
    59: Q('A', 'Co wypisze:', ['cześć', 'null', 'nic', 'cześć i pusta linia'], 'println() dodaje koniec linii, a readLine() zwraca tekst bez niego.', PARA('var out = new PrintWriter(client.getOutputStream(), true, StandardCharsets.UTF_8);\nout.println("cześć");\nvar in = new BufferedReader(new InputStreamReader(service.getInputStream(), StandardCharsets.UTF_8));\nSystem.out.println(in.readLine());')),
    60: Q('D', 'Pula połączeń do bazy: po co ona jest?', ['Żeby baza miała mniej tabel', 'Żeby każdy klient miał własne hasło', 'Żeby dane były szyfrowane', 'Żeby nie łączyć się od nowa za każdym razem'], 'Otwarte gniazda czekają gotowe. Wątek bierze jedno, używa i oddaje.'),
    61: Q('D', 'Gniazdo leżało w puli godzinę i pierwszy odczyt zawodzi. Czemu?', ['Gniazda psują się po 60 minutach', 'Java zmieniła port', 'Limit odczytu maleje z każdą minutą', 'Serwer lub zapora zerwały bezczynne połączenie'], 'Dlatego pule sprawdzają połączenie przed oddaniem i wymieniają stare.'),
    62: Q('C', 'Klient po zerwaniu połączenia powtarza pytanie. Kiedy to bezpieczne?', ['Zawsze', 'Nigdy', 'Gdy pytanie niczego nie zmienia', 'Gdy od zerwania minęło mniej niż pięć sekund'], '„Pokaż saldo” można powtórzyć. „Przelej 100 zł” mogło już zadziałać, więc potrzebuje numeru operacji.'),
    63: Q('C', 'Co wypisze:', ['0', '2', '3', 'wyjątek'], 'Po shutdownOutput() serwer wie, że to koniec, i dostaje trzy bajty.', PARA('client.getOutputStream().write(new byte[]{1, 2, 3});\nclient.shutdownOutput();\nSystem.out.println(service.getInputStream().readAllBytes().length);')),
    64: Q('D', 'Serwer robi readAllBytes(), a klient wysłał dane i czeka na odpowiedź. Czemu wiszą?', ['Dane były za krótkie', 'Klient użył złego portu', 'readAllBytes() działa tylko z plikami', 'Serwer czeka na koniec, którego nikt nie ogłosił'], 'Klient powinien wywołać shutdownOutput() albo umówić się na długość wiadomości.'),
    65: Q('C', 'Co po shutdownOutput() może jeszcze zrobić klient?', ['Wysłać drugą wiadomość', 'Nic', 'Odebrać odpowiedź', 'Cofnąć wywołanie i dalej wysyłać na tym gnieździe'], 'Zamknięta jest tylko jedna strona rozmowy. Ponowny zapis da wyjątek.'),
    66: Q('C', 'Co daje setTcpNoDelay(true)?', ['Usuwa opóźnienia w internecie', 'Wyłącza potwierdzenia TCP', 'Wysyła małe porcje od razu, bez zbierania', 'Pozwala wysyłać dane szybciej, niż pozwala łącze'], 'Domyślnie system może chwilę łączyć małe porcje w większą. W grze lub czacie to przeszkadza.'),
    67: Q('B', 'Pisz bajt po bajcie prosto do getOutputStream(). Co jest nie tak?', ['Bajty przyjdą w złej kolejności', 'Każdy zapis to osobne, kosztowne wejście do systemu', 'Serwer odrzuci pojedyncze bajty', 'TCP wyśle każdy z nich na inny port'], 'Owiń strumień w BufferedOutputStream i na końcu wywołaj flush().'),
    68: Q('A', 'Co wypisze:', ['zamknięte', 'nic', '65', 'null'], 'Po close() nie da się pobrać strumienia, więc leci SocketException.', PARA('client.close();\ntry {\n    client.getOutputStream().write(65);\n    System.out.println("65");\n} catch (SocketException e) {\n    System.out.println("zamknięte");\n}')),
    69: Q('B', 'close() wywołano drugi raz na tym samym gnieździe. Co się stanie?', ['SocketException', 'Nic', 'Gniazdo otworzy się ponownie', 'Zamknie się także gniazdo drugiego klienta'], 'Dlatego można spokojnie łączyć try (…) z wcześniejszym, ręcznym zamknięciem.'),
    70: Q('D', 'Który wyjątek złapie wszystkie kłopoty z siecią w Socket?', ['RuntimeException', 'ConnectException', 'SocketTimeoutException', 'IOException'], 'Pozostałe sieciowe są jego rodzajami. Dokładniejsze łap wcześniej, jeśli chcesz inaczej reagować.'),
    71: Q('D', 'Który numer portu da IllegalArgumentException?', ['0', '80', '65535', '70000'], 'Porty kończą się na 65535. To błąd w programie, a nie w sieci.'),
    72: Q('D', 'Test uruchamia serwer w wątku i od razu łączy się klientem. ServerSocket powstaje w tym wątku. Co grozi?', ['Test zajmie wszystkie porty', 'Klient połączy się dwa razy', 'Serwer dostanie numer portu klienta', 'Klient będzie szybszy i dostanie odmowę'], 'Utwórz ServerSocket przed uruchomieniem wątku. Połączenia poczekają w kolejce systemu.'),
    73: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek', 'program wisi'], 'Klient połączył się, zanim serwer wywołał accept(). System trzyma go w kolejce.', M('', 'try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());\n     Socket client = new Socket(server.getInetAddress(), server.getLocalPort())) {\n    System.out.println(client.isConnected());\n}')),
    74: Q('A', 'Program czeka, aż baza wstanie. Jak próbować?', ['Co chwilę, z przerwą i limitem całości', 'W pętli bez przerwy', 'Raz, a potem zakończyć program', 'Bez limitu, bo baza kiedyś na pewno wstanie'], 'Np. co 500 ms przez najwyżej 30 s. Potem jasny błąd z adresem i portem.'),
    75: Q('A', 'Port bazy odpowiada. Czy baza jest gotowa?', ['Niekoniecznie, może jeszcze startować', 'Tak, na pewno', 'Tak, jeśli to port 5432', 'Nie, otwarty port zawsze oznacza awarię bazy'], 'Pewniejsze jest prawdziwe zapytanie, np. SELECT 1.'),
    76: Q('B', 'Co wypisze:', ['2 1', '1 2', '1 1', '2 2'], 'TCP zachowuje kolejność, więc bajty wychodzą tak, jak je wysłano.', PARA('client.getOutputStream().write(1);\nclient.getOutputStream().write(2);\nInputStream in = service.getInputStream();\nSystem.out.println(in.read() + " " + in.read());')),
    77: Q('B', 'Czemu read() zwraca int, a nie byte?', ['Bo sieć przesyła liczby int', 'Bo potrzebuje osobnej wartości −1 na koniec', 'Bo int zajmuje mniej miejsca', 'Bo typ byte nie działa z klasami sieciowymi'], 'Dane to 0–255. Gdyby wynik był typu byte, −1 mogłoby być zwykłą daną.'),
    78: Q('A', 'Pętla while ((n = in.read(buf)) != -1) out.write(buf); Gdzie jest błąd?', ['Brakuje 0, n w write()', 'read() nie zwraca −1', 'Pętla skończy się po pierwszym obrocie', 'Bufor trzeba tworzyć od nowa w każdym obrocie'], 'Ostatnia porcja bywa krótsza i dopiszesz śmieci z poprzedniej. Prościej: in.transferTo(out).'),
    79: Q('D', 'Co wypisze:', ['4', '1', '0', '3'], 'Limit 2 oznacza porcje po najwyżej 2 bajty: 2, 2 i 1.', M('', 'InputStream in = new ByteArrayInputStream(new byte[5]);\nbyte[] buffer = new byte[2];\nint reads = 0;\nwhile (in.read(buffer) != -1) reads++;\nSystem.out.println(reads);')),
    80: Q('B', 'in.available() zwróciło 0. Czy to koniec danych?', ['Tak, można zamykać', 'Nie, po prostu nic jeszcze nie przyszło', 'Tak, serwer się rozłączył', 'Nie, metoda zawsze zwraca zero dla gniazd'], 'O końcu mówi −1 z read(). available() nie nadaje się do wykrywania końca.'),
    81: Q('A', 'Serwer pamięta imię klienta w polu static. Dwóch klientów naraz. Co się stanie?', ['Jeden zobaczy imię drugiego', 'Każdy dostanie własną kopię pola', 'Serwer odmówi drugiemu', 'Java sama rozdzieli pole między oba połączenia'], 'Dane rozmowy trzymaj w zmiennych lokalnych albo w obiekcie tworzonym dla każdego połączenia.'),
    82: Q('A', 'Co wypisze:', ['[PUT, a, b c]', '[PUT, a, b, c]', '[PUT a b c]', '[PUT, a]'], 'Limit 3 dzieli na najwyżej trzy części, więc spacja w treści zostaje.', M('', 'System.out.println(Arrays.toString("PUT a b c".split(" ", 3)));')),
    83: Q('A', 'Klient wysłał złą komendę. Co zrobi dobry serwer?', ['Odpowie błędem i czeka na następną', 'Zakończy cały program', 'Nie odpowie, żeby klient się domyślił', 'Zgadnie, o co chodziło, i wykona najbliższą komendę'], 'Milczenie zawiesi klienta, który czeka na odpowiedź.'),
    84: Q('B', 'Wyjątek przy jednym kliencie kończy pętlę accept(). Co poprawić?', ['Zwiększyć port o jeden', 'Łapać błędy osobno dla każdego klienta', 'Usunąć pętlę', 'Uruchamiać serwer ponownie co minutę z zewnątrz'], 'try wewnątrz pętli. Rozłączony klient to codzienność, a nie powód do wyłączenia serwera.'),
    85: Q('A', 'Co wypisze:', ['8', '53', '5+3', 'błąd'], 'Tekst dzielimy na trzy części, a liczby dodajemy po zamianie na int.', M('static String calculate(String line) {\n    String[] parts = line.split(" ");\n    if (parts.length != 3) return "błąd";\n    return "" + (Integer.parseInt(parts[0]) + Integer.parseInt(parts[2]));\n}', 'System.out.println(calculate("5 + 3"));')),
    86: Q('D', 'Ten sam serwer dostaje „5+3” bez spacji. Czemu ważne jest sprawdzenie parts.length?', ['Bo split() zwraca null', 'Bo spacje spowalniają sieć', 'Bo wynik byłby ujemny', 'Bo parts[2] rzuciłoby wyjątek'], 'Danym z sieci nie wolno ufać. Sprawdź kształt, zanim sięgniesz do tablicy.'),
    87: Q('D', 'Program łączy się z localhost i działa, a ze zdalnym serwerem gubi część odpowiedzi. Typowa przyczyna?', ['Zdalny serwer ma inną Javę', 'Port zdalny jest większy', 'Internet skraca długie wiadomości', 'Założenie, że jedno read() to cała odpowiedź'], 'Lokalnie dane przychodzą zwykle w całości, a przez internet w kawałkach.'),
    88: Q('B', 'Jak sprawdzić taki błąd na własnym komputerze?', ['Uruchomić program dwa razy', 'Wysłać odpowiedź w dwóch częściach z przerwą', 'Zmienić port na 80', 'Wysłać bardzo krótką odpowiedź, najlepiej jednoliterową'], 'Serwer testowy może specjalnie zrobić flush() w połowie i chwilę poczekać.'),
    89: Q('C', 'Co wypisze:', ['12', '1', '2', 'null'], 'Pierwszy readLine() zabrał „1”, więc drugi oddaje „2”.', PARA('var out = new PrintWriter(client.getOutputStream(), true);\nout.println("1");\nout.println("2");\nvar in = new BufferedReader(new InputStreamReader(service.getInputStream()));\nin.readLine();\nSystem.out.println(in.readLine());')),
    90: Q('A', 'Windows kończy println() dwoma znakami, a Linux jednym. Czy readLine() sobie poradzi?', ['Tak, rozpoznaje oba końce', 'Nie, zostawi dodatkowy znak', 'Tylko gdy obie strony mają ten sam system', 'Nie, trzeba ustawić port zależny od systemu'], 'Gdy protokół wymaga konkretnego końca, np. HTTP, wpisz \\r\\n samodzielnie.'),
    91: Q('D', 'Serwer słucha na adresie loopback. Kto się z nim połączy?', ['Każdy w internecie', 'Każdy w sieci Wi-Fi', 'Nikt, to adres zastrzeżony', 'Tylko programy z tego komputera'], 'Dobre ustawienie do ćwiczeń. Zapora systemu też wtedy o nic nie pyta.'),
    92: Q('A', 'Zapomniałeś ustawić limitu, a serwer milczy. Co pokaże zrzut wątków?', ['Wątek stoi w read() gniazda', 'Wątek w stanie NEW', 'Pustą listę wątków', 'Dwa wątki zakleszczone na wspólnej blokadzie'], 'Szukaj w stosie metod SocketInputStream lub NioSocketImpl.'),
    93: Q('B', 'Co wypisze:', ['300', '44', '255', '0'], 'Wysyłany jest tylko ostatni bajt: 300 − 256 = 44.', PARA('client.getOutputStream().write(300);\nSystem.out.println(service.getInputStream().read());')),
    94: Q('A', 'Kto zwykle zamyka połączenie pierwszy?', ['Ten, kogo wskazuje umowa protokołu', 'Zawsze serwer', 'Zawsze klient', 'Ten, kto wysłał mniej bajtów w całej rozmowie'], 'Druga strona widzi wtedy koniec danych i zamyka swoje gniazdo.'),
    95: Q('C', 'Chcesz sprawdzić, czy 1000 portów cudzego serwera jest otwartych. Co na to prawo i dobre zwyczaje?', ['Wolno, porty są publiczne', 'Wolno, jeśli robisz to powoli', 'Rób to tylko za zgodą właściciela', 'Wolno, o ile nie wyślesz żadnych danych'], 'Takie skanowanie bywa uznane za atak. Do nauki wystarczy własny komputer.'),
    96: Q('A', 'Co wypisze:', ['2', '1', '0', '3'], 'Pierwsza i trzecia próba łączenia się nie udały, a licznik zlicza porażki.', M('', 'boolean[] connected = {false, true, false};\nint failed = 0;\nfor (boolean ok : connected) if (!ok) failed++;\nSystem.out.println(failed);')),
    97: Q('C', 'Co wybierzesz do przesyłania zdjęć przez Socket?', ['println() z tekstem zdjęcia', 'Reader i Writer z UTF-8', 'Strumienie bajtów i długość na początku', 'readLine(), bo zdjęcie ma dużo linii i kolumn'], 'Klasy tekstowe popsują bajty, które nie są poprawnym tekstem.'),
    98: Q('B', 'Rekrutacja: „czym Socket różni się od ServerSocket?”', ['Socket jest szybszy, ServerSocket bezpieczniejszy', 'Socket rozmawia, ServerSocket czeka na klientów', 'Socket służy do UDP, a ServerSocket do TCP', 'Niczym, ServerSocket to tylko starsza nazwa tej klasy'], 'accept() w ServerSocket oddaje zwykły Socket, osobny dla każdego klienta.'),
    99: Q('C', 'Co ustawisz zawsze przy łączeniu z obcym serwerem?', ['Priorytet wątku', 'Port lokalny na 80', 'Limit łączenia i limit odczytu', 'Bufor większy niż 100 MB na każde połączenie'], 'Bez nich jeden milczący serwer zatrzyma Twój program na czas nieokreślony.'),
    100: Q('B', 'Które zdanie podsumowuje lekcję?', ['Jedno write() to zawsze jedno read()', 'Umów granice wiadomości, ustaw limity i zamykaj', 'Socket sam zadba o szyfrowanie, limity i ponawianie', 'Udany zapis oznacza, że serwer wykonał polecenie'], 'Resztę robi TCP: dostarcza bajty po kolei albo mówi, że połączenie padło.'),
  },
  grafiki: [
    { plik: 'q-strumien', pytania: [9, 24, 25, 87], svg: ['warstwy', { title: 'Wysłano „Ala” i „Ola”. Co może odebrać read()?',
      alt: 'Możliwe są: Ala i Ola osobno, AlaOla razem albo Al i aOla. Z długością lub końcem linii odbiorca wie, gdzie jest granica.',
      rows: [{ name: 'Ala | Ola', desc: 'dwa odczyty, tak jak wysłano', tag: 'możliwe', tone: 'net' }, { name: 'AlaOla', desc: 'jeden odczyt, wszystko razem', tag: 'możliwe', tone: 'host' }, { name: 'Al | aOla', desc: 'podział w środku słowa', tag: 'możliwe', tone: 'no' }, { name: '3 Ala 3 Ola', desc: 'długość przed każdą wiadomością', tag: 'jasna granica', tone: 'ok' }], note: 'Kolejność jest pewna. Podział na porcje nie.' }] },
    { plik: 'q-bufor', pytania: [20, 21, 55], svg: ['przeplyw', { title: 'Gdzie utknęły dane bez flush()?',
      alt: 'println zapisuje do bufora w programie, dopiero flush przekazuje dane systemowi, a ten wysyła je do serwera.',
      steps: [{ code: 'println()', lines: ['piszesz', '„dane”'], tone: 'net' }, { code: 'bufor', lines: ['w Twoim', 'programie'], tone: 'no' }, { code: 'flush()', lines: ['przekaż', 'systemowi'], tone: 'host' }, { code: 'serwer', lines: ['czyta', '„dane”'], tone: 'ok' }],
      note: 'Bez flush() dane stoją na drugim kroku, a serwer czeka.' }] },
    { plik: 'q-polowy', pytania: [10, 64, 65], svg: ['przeplyw', { title: 'shutdownOutput(): zamykasz tylko mówienie',
      alt: 'Klient wysyła dane, mówi to wszystko, serwer liczy i odpowiada, klient nadal może czytać.',
      steps: [{ code: 'klient', lines: ['wysyła', 'pięć linii'], tone: 'net' }, { code: 'shutdown', lines: ['„to już', 'wszystko”'], tone: 'host' }, { code: 'serwer', lines: ['dostał null,', 'więc liczy'], tone: 'vio' }, { code: 'klient', lines: ['czyta:', 'linii: 5'], tone: 'ok' }],
      note: 'Bez drugiego kroku serwer czeka na dalsze linie, a klient na odpowiedź.' }] },
    { plik: 'q-koniec', pytania: [13, 34, 36, 80], svg: ['warstwy', { title: 'Cisza, koniec czy awaria?',
      alt: 'available 0: jeszcze nic. SocketTimeoutException: za długo. -1 lub null: koniec. Connection reset: zerwane.',
      rows: [{ name: 'available() = 0', desc: 'jeszcze nic nie przyszło', tag: 'czekaj', tone: 'net' }, { name: 'SocketTimeout…', desc: 'cisza dłuższa niż limit', tag: 'ponów lub kończ', tone: 'host' }, { name: '−1 lub null', desc: 'druga strona skończyła wysyłać', tag: 'normalny koniec', tone: 'ok' }, { name: 'Connection reset', desc: 'druga strona nagle zerwała połączenie', tag: 'awaria', tone: 'no' }], note: 'Pusta linia to "", czyli zwykła wiadomość.' }] },
    { plik: 'q-limity', pytania: [4, 41, 42, 44], svg: ['warstwy', { title: 'Trzy różne limity czasu',
      alt: 'connect z limitem ogranicza łączenie, setSoTimeout jeden odczyt, a własny zegar całą rozmowę.',
      rows: [{ name: 'connect(adres, 1000)', desc: 'ile czekam, aż ktoś odbierze', tag: 'łączenie', tone: 'net' }, { name: 'setSoTimeout(2000)', desc: 'ile czekam na następną porcję danych', tag: 'jeden odczyt', tone: 'host' }, { name: 'własny zegar', desc: 'ile może trwać całe pytanie z odpowiedzią', tag: 'całość', tone: 'ok' }], note: 'Znak co 4 s mieści się w limicie 5 s, a całość może trwać minutami.' }] },
  ],
};
