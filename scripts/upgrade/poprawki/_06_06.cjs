// 06/06 ServerSocket
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.io.*;\nimport java.net.*;\nimport java.util.*;\nimport java.util.concurrent.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
// serwer i klient w jednym watku
const S = body => M('', `InetAddress home = InetAddress.getLoopbackAddress();\ntry (ServerSocket server = new ServerSocket(0, 5, home)) {\n${wciecie(body, 4)}\n}`);
const IA = 'net.InetAddress', SS = 'net.ServerSocket', SO = 'net.Socket', IOE = 'io.IOException', BR = 'io.BufferedReader', ISR = 'io.InputStreamReader', SC = 'nio.charset.StandardCharsets', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', TM = 'util.TreeMap', AI = 'util.concurrent.atomic.AtomicInteger', STE = 'net.SocketTimeoutException', CDL = 'util.concurrent.CountDownLatch';
const N_IMP = [IA, SS, SO, IOE, BR, ISR, SC];
const RW = `static BufferedReader reader(Socket socket) throws IOException {
    return new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
}

static void send(Socket socket, String line) throws IOException {
    socket.getOutputStream().write((line + "\\n").getBytes(StandardCharsets.UTF_8));
}

`;
const OPEN = `static ServerSocket open() throws IOException {
    return new ServerSocket(0, 50, InetAddress.getLoopbackAddress()); // wolny port, tylko ten komputer
}

static Socket connect(ServerSocket server) throws IOException {
    Socket socket = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort());
    socket.setSoTimeout(3000);
    return socket;
}

`;
const ASK = `// jeden klient: wysyła linię i czeka na odpowiedź
static String ask(ServerSocket server, String line) throws IOException {
    try (Socket socket = connect(server)) {
        send(socket, line);
        return reader(socket).readLine();
    }
}

`;
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Dotąd dzwoniliśmy do cudzych serwerów. Teraz piszesz własny: program, który czeka na klientów i im odpowiada. Wystarczy klasa `ServerSocket`. Najtrudniejsze nie jest przyjęcie klienta, tylko to, by jeden zły klient nie zatrzymał reszty.' },
    { naglowek: 'Czym jest ServerSocket', nowyNaglowek: 'Dwa rodzaje gniazd', tekst: '`ServerSocket` zajmuje port i przyjmuje połączenia. Sam niczego nie czyta ani nie wysyła. Każdy klient dostaje osobny, zwykły `Socket`. Zwraca go metoda `accept()`.' },
    { naglowek: 'ServerSocket jako recepcjonista przy drzwiach', nowyNaglowek: 'Jak kasa w urzędzie', tekst: 'Drzwi to `ServerSocket`. Ludzie wchodzą i siadają w poczekalni, nawet gdy urzędnik jest zajęty. `accept()` znaczy „następny proszę”. Rozmowa przy okienku to `Socket`. Gdy poczekalnia jest pełna, nowi odchodzą od drzwi.' },
    { naglowek: 'Cykl życia ServerSocket', nowyNaglowek: 'Droga klienta', tekst: 'Połączenie przyjmuje system, a nie Twój kod:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Co dzieje się z klientem?',
      alt: 'Klient łączy się, system stawia go w kolejce, accept wyjmuje go z kolejki, a potem trwa rozmowa przez Socket.',
      steps: [{ code: 'connect', lines: ['klient łączy się', 'i już może pisać'], tone: 'net' }, { code: 'kolejka', lines: ['trzyma ją', 'system'], tone: 'host' }, { code: 'accept()', lines: ['wyjmuje jednego,', 'daje Socket'], tone: 'vio' }, { code: 'rozmowa', lines: ['czytaj, pisz,', 'zamknij'], tone: 'ok' }], note: 'connect() udaje się, zanim serwer wywoła accept().' }] } },
    { naglowek: 'Uruchomienie serwera + synchronizacja przez CountDownLatch', nowyNaglowek: 'Praktyka: serwer z pętlą', tekst: 'Pętla obsługuje klientów po kolei. Błąd jednego nie kończy pracy serwera:', kod: `try (ServerSocket server = new ServerSocket(5000)) {
    while (true) {
        Socket client = server.accept();       // czeka na klienta
        try (client) {                         // zamknie go zawsze
            client.setSoTimeout(5000);         // milczek nie zablokuje serwera
            handle(client);
        } catch (IOException e) {
            log("klient: " + e);               // i czekamy na następnego
        }
    }
}` },
    { naglowek: 'accept() zwraca NOWY Socket per klient', nowyNaglowek: 'Praktyka: jedna rozmowa', tekst: 'Klient może się rozłączyć w każdej chwili, dlatego `readLine()` może dać `null`:', kod: `static void handle(Socket client) throws IOException {
    var in = new BufferedReader(new InputStreamReader(client.getInputStream(), UTF_8));
    String line = in.readLine();
    if (line == null) return;                  // rozłączył się bez słowa
    String answer = "Witaj, " + line + "\\n";
    client.getOutputStream().write(answer.getBytes(UTF_8));
}` },
    { naglowek: 'Jak napisać i przetestować prosty serwer TCP', nowyNaglowek: 'Co ustalić przed startem?', tekst: 'Pięć decyzji, od których zależy, czy serwer przetrwa:', kod: '', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: 'Pięć decyzji przed startem serwera',
      alt: 'Port, adres nasłuchu, długość kolejki, limit czasu klienta i sposób zatrzymania.',
      rows: [{ name: 'port', desc: 'w testach 0, czyli dowolny wolny', tag: '0 lub 5000', tone: 'net' }, { name: 'adres', desc: 'tylko ten komputer czy cała sieć', tag: 'loopback', tone: 'vio' }, { name: 'kolejka', desc: 'ilu może czekać na accept()', tag: 'domyślnie 50', tone: 'host' }, { name: 'limit klienta', desc: 'setSoTimeout() na Socket klienta', tag: 'np. 5 s', tone: 'no' }, { name: 'zatrzymanie', desc: 'close() z innego wątku przerywa accept()', tag: 'close()', tone: 'ok' }], note: 'Brak limitu czasu to najczęstszy powód „zawieszonego” serwera.' }] } },
    { naglowek: 'accept() jest blokujące', nowyNaglowek: 'Jeden wątek, jeden klient naraz', tekst: '`accept()` czeka, aż ktoś przyjdzie. Gdy wątek rozmawia z klientem, następni stoją w kolejce. Trzy rozmowy po 2 s oznaczają, że trzeci klient czeka 6 s. Dla małego narzędzia to wystarczy. Obsługę wielu naraz pokazuje następna lekcja.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Tomcat i inne serwery przyjmują połączenia według tego samego schematu.\n- Błąd „Address already in use” przy starcie aplikacji.\n- Testy z małym serwerem udającym obcy system.\n- Proste urządzenia: wagi, czytniki, drukarki.\n- „Działa u mnie, a z telefonu nie” przez zły adres nasłuchu.' },
    { naglowek: 'Pułapka: synchronizacja klient-serwer przez Thread.sleep()', nowyNaglowek: 'Pułapki', tekst: '- Klient bez limitu czasu blokuje wszystkich.\n- `catch` poza pętlą: pierwszy błąd kończy serwer.\n- Niezamykane gniazda klientów: po czasie braknie miejsca na nowe.\n- `new ServerSocket(5000)` słucha na wszystkich adresach, więc zobaczy go cała sieć.\n- `interrupt()` nie przerywa `accept()`. Robi to `close()`.' },
    { naglowek: 'Zgadywanie czasu startu serwera przez sleep', nowyNaglowek: 'Źle: czekanie na oko', tekst: 'Na wolnym komputerze port nie będzie jeszcze zajęty i klient dostanie odmowę:', kod: `new Thread(() -> {
    try (ServerSocket server = new ServerSocket(5000)) { // powstaje „kiedyś”
        handle(server.accept());
    } catch (IOException e) { }                          // zajęty port? nikt się nie dowie
}).start();
Thread.sleep(100);                                       // a jeśli to za mało?
Socket client = new Socket("localhost", 5000);` },
    { naglowek: 'Naprawa: CountDownLatch jako deterministyczny sygnał', nowyNaglowek: 'Dobrze: najpierw port, potem wątek', tekst: 'Po wyjściu z konstruktora port już przyjmuje połączenia. Nie trzeba czekać ani dawać sygnałów:', kod: `ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
new Thread(() -> serve(server)).start();

// klient może łączyć się od razu, najwyżej chwilę poczeka w kolejce
Socket client = new Socket(server.getInetAddress(), server.getLocalPort());` },
    { naglowek: 'Katalog metod: ServerSocket', nowyNaglowek: 'Najważniejsze metody', tekst: 'To cała potrzebna część klasy:', kod: `new ServerSocket(5000)                 // wszystkie adresy, kolejka 50
new ServerSocket(0, 50, address)       // wolny port, wybrany adres
server.getLocalPort()                  // jaki port dostałem
server.accept()                        // następny klient jako Socket
server.setSoTimeout(1000)              // limit dla accept(), nie dla klienta
server.close()                         // koniec przyjmowania, accept() rzuci SocketException
server.isClosed()                      // czy to my zamknęliśmy?` },
    { naglowek: 'Kiedy pisać własny ServerSocket', nowyNaglowek: 'Kiedy to stosować?', tekst: '- Własny prosty protokół, urządzenie, serwer do testów: tak.\n- Strona albo API: Spring Boot lub inny gotowy serwer.\n- Mała strona do testów: `com.sun.net.httpserver.HttpServer` jest w JDK.\n- Usługa otwarta na internet wymaga też szyfrowania, logowania i limitów.' },
    { naglowek: 'Podsumowanie', tekst: '`ServerSocket` zajmuje port, a `accept()` oddaje po jednym kliencie. Połączenia czekają w kolejce systemu. Ustaw klientowi limit czasu, zamykaj go w `try`, a błędy łap wewnątrz pętli. Zatrzymuj przez `close()`. W testach używaj portu 0.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Otwórz ServerSocket na wolnym porcie. Połącz się z nim i przyjmij klienta w tym samym wątku. Sprawdź, że powstały trzy różne gniazda.', hint: 'Port 0 oznacza dowolny wolny. connect() uda się przed accept(), bo klient trafia do kolejki.', solution: imp(IA, SS, SO) + main(`InetAddress home = InetAddress.getLoopbackAddress();
try (ServerSocket server = new ServerSocket(0, 5, home);
     Socket client = new Socket(home, server.getLocalPort()); // nie czeka na accept()
     Socket service = server.accept()) {
    System.out.println("port wybrany: " + (server.getLocalPort() > 0)); // true
    System.out.println("klient połączony: " + client.isConnected()); // true
    System.out.println("strona serwera połączona: " + service.isConnected()); // true
    System.out.println("różne obiekty: " + (client != service)); // true, dwa końce jednej rozmowy
}`) },
    2: { prompt: 'Sprawdź, czy klient może wysłać wiadomość, zanim serwer wywoła accept(). Przyjmij go dopiero po 200 ms i odczytaj tekst.', hint: 'System przyjmuje połączenie i przechowuje dane za Ciebie.', solution: imp(...N_IMP) + OPEN + RW + main(`try (ServerSocket server = open(); Socket client = connect(server)) {
    send(client, "dzień dobry");
    System.out.println("wysłane, a accept() jeszcze nie było");
    Thread.sleep(200);
    try (Socket service = server.accept()) {
        System.out.println("odebrane: " + reader(service).readLine()); // dzień dobry
    }
}
// Wniosek: gdy ServerSocket już istnieje, klient nie musi czekać na żaden sygnał.`) },
    3: { prompt: 'Wypisz po stronie serwera, skąd przyszedł klient. Porównaj numery portów po obu stronach.', hint: 'getPort() to port drugiej strony, a getLocalPort() mój.', solution: imp(...N_IMP) + OPEN + main(`try (ServerSocket server = open(); Socket client = connect(server); Socket service = server.accept()) {
    System.out.println("adres klienta: " + service.getInetAddress().getHostAddress()); // 127.0.0.1
    System.out.println(service.getPort() == client.getLocalPort()); // true, port wylosowany klientowi
    System.out.println(service.getLocalPort() == server.getLocalPort()); // true, port serwera się nie zmienia
}
// Drugi klient też trafi na port serwera. Rozróżnia ich adres i port klienta.`) },
    4: { prompt: 'Uruchom serwer w osobnym wątku. Ma przyjąć jednego klienta, odebrać imię i odpowiedzieć „Witaj, Ala”.', hint: 'Najpierw utwórz ServerSocket, potem wątek.', solution: imp(...N_IMP) + OPEN + RW + ASK + main(`try (ServerSocket server = open()) {
    Thread thread = new Thread(() -> {
        try (Socket client = server.accept()) {
            client.setSoTimeout(3000);
            send(client, "Witaj, " + reader(client).readLine());
        } catch (IOException e) {
            System.out.println("błąd serwera: " + e);
        }
    });
    thread.start();
    System.out.println(ask(server, "Ala")); // Witaj, Ala
    thread.join();
}`) },
    5: { prompt: 'Napisz describe(adres), które mówi, kto zobaczy serwer: „tylko ten komputer”, „cała sieć” albo „jedna karta”. Sprawdź 127.0.0.1, 0.0.0.0 i 192.168.1.20.', hint: 'isLoopbackAddress() i isAnyLocalAddress(). Nie trzeba otwierać portu.', solution: imp(IA, 'net.InetSocketAddress') + `static String describe(InetAddress address) {
    if (address.isLoopbackAddress()) return "tylko ten komputer";
    if (address.isAnyLocalAddress()) return "cała sieć";
    return "jedna karta sieciowa";
}

` + main(`for (String text : new String[]{"127.0.0.1", "0.0.0.0", "192.168.1.20"}) {
    System.out.println(text + ": " + describe(InetAddress.getByName(text)));
}
// new ServerSocket(5000) nie podaje adresu, więc wybiera ten:
System.out.println("bez adresu: " + describe(new InetSocketAddress(5000).getAddress())); // cała sieć
// Baza danych albo panel administratora zwykle powinny słuchać tylko na tym komputerze.`) },
    6: { prompt: 'Jeden wątek czeka w accept(), a drugi po 200 ms zamyka ServerSocket. Pokaż, że czekanie się kończy, a program odróżnia to od awarii.', hint: 'accept() rzuci SocketException. Zapytaj server.isClosed().', solution: imp(...N_IMP, 'net.SocketException') + OPEN + main(`ServerSocket server = open();
Thread thread = new Thread(() -> {
    try {
        server.accept();
        System.out.println("ktoś przyszedł");
    } catch (SocketException e) {
        System.out.println(server.isClosed() ? "zamknięto nas, kończę" : "awaria: " + e);
    } catch (IOException e) {
        System.out.println("awaria: " + e);
    }
});
thread.start();
Thread.sleep(200);
server.close();
thread.join();
System.out.println("wątek żyje: " + thread.isAlive()); // false`) },
    7: { prompt: 'Ustaw accept() limit 200 ms. Po dwóch pustych próbach połącz klienta i pokaż, że serwer nadal działa.', hint: 'SocketTimeoutException nie zamyka gniazda.', solution: imp(...N_IMP, STE) + OPEN + main(`try (ServerSocket server = open()) {
    server.setSoTimeout(200);
    for (int i = 1; i <= 2; i++) {
        try {
            server.accept();
        } catch (SocketTimeoutException e) {
            System.out.println("próba " + i + ": nikogo"); // tu można sprawdzić, czy pora kończyć
        }
    }
    try (Socket client = connect(server); Socket service = server.accept()) {
        System.out.println("próba 3: jest klient, " + service.isConnected());
    }
}`) },
    8: { prompt: 'Napisz acceptOrNull(server, ms). Po czasie zwraca null i przywraca poprzedni limit. Prawdziwy błąd przekazuje dalej.', hint: 'Zapamiętaj getSoTimeout() i oddaj w finally.', solution: imp(...N_IMP, STE) + OPEN + `static Socket acceptOrNull(ServerSocket server, int millis) throws IOException {
    int before = server.getSoTimeout();
    server.setSoTimeout(millis);
    try {
        return server.accept();
    } catch (SocketTimeoutException e) {
        return null;
    } finally {
        if (!server.isClosed()) server.setSoTimeout(before);
    }
}

` + main(`ServerSocket server = open();
System.out.println(acceptOrNull(server, 100)); // null
System.out.println("limit po: " + server.getSoTimeout()); // 0, czyli bez limitu jak przedtem
try (Socket client = connect(server); Socket service = acceptOrNull(server, 100)) {
    System.out.println("jest klient: " + (service != null)); // true
}
server.close();
try {
    acceptOrNull(server, 100);
} catch (IOException e) {
    System.out.println("zamknięty to nie to samo co „nikogo”"); // wyjątek, a nie null
}`) },
    9: { prompt: 'Wypisz isBound(), isClosed() i port w trzech chwilach: gniazdo bez portu, po bind() i po close(). Która odpowiedź może zaskoczyć?', hint: 'new ServerSocket() bez argumentów nie zajmuje portu.', solution: imp(IA, SS, 'net.InetSocketAddress') + `static void show(String when, ServerSocket server) {
    System.out.println(when + ": bound=" + server.isBound() + ", closed=" + server.isClosed()
            + ", ma port=" + (server.getLocalPort() > 0));
}

` + main(`ServerSocket server = new ServerSocket();
show("nowe", server); // bound=false, closed=false, ma port=false
server.bind(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 10); // 10 miejsc w kolejce
show("po bind", server); // bound=true, closed=false, ma port=true
server.close();
show("po close", server); // bound=true (!), closed=true, ma port=true
// isBound() mówi „czy kiedykolwiek”. Czy działa teraz: isBound() && !isClosed().`) },
    10: { prompt: 'Obsłuż w pętli dwóch klientów, jednego po drugim. Pokaż, że każdy dostaje osobny Socket, a ServerSocket jest ten sam.', hint: 'accept() wywołane dwa razy na tym samym obiekcie.', solution: imp(...N_IMP, LI, AL) + OPEN + RW + main(`List<Socket> sockets = new ArrayList<>();
try (ServerSocket server = open()) {
    for (String name : List.of("Ala", "Olek")) {
        try (Socket client = connect(server); Socket service = server.accept()) {
            send(client, name);
            System.out.println("obsługuję: " + reader(service).readLine());
            sockets.add(service);
        }
    }
    System.out.println("różne gniazda: " + (sockets.get(0) != sockets.get(1))); // true
    System.out.println("rozmowy zamknięte: " + sockets.stream().allMatch(Socket::isClosed)); // true
    System.out.println("serwer działa: " + !server.isClosed()); // true
}`) },
    11: { prompt: 'Zrób licznik odwiedzin: każdy klient dostaje kolejny numer i zostaje rozłączony. Sprawdź trzech.', hint: 'Klienci są obsługiwani po kolei przez jeden wątek, więc zwykły int wystarczy.', solution: imp(...N_IMP) + OPEN + RW + `static void serve(ServerSocket server) {
    int number = 0; // zmienia go tylko ten jeden wątek
    while (true) {
        try (Socket client = server.accept()) {
            send(client, "jesteś gościem nr " + ++number);
        } catch (IOException e) {
            if (server.isClosed()) return;
        }
    }
}

` + main(`try (ServerSocket server = open()) {
    new Thread(() -> serve(server)).start();
    for (int i = 0; i < 3; i++) {
        try (Socket client = connect(server)) {
            System.out.println(reader(client).readLine()); // nr 1, nr 2, nr 3
        }
    }
}`) },
    12: { prompt: 'Trzej klienci łączą się jednocześnie z serwerem, który obsługuje po jednym. Pokaż, że każdy dostanie własną odpowiedź.', hint: 'Czekający stoją w kolejce systemu. Wyniki zbierz według numeru klienta.', solution: imp(...N_IMP, LI, AL, 'util.concurrent.ExecutorService', 'util.concurrent.Executors', 'util.concurrent.Future') + OPEN + RW + ASK + `static void echo(ServerSocket server, int clients) throws IOException {
    for (int i = 0; i < clients; i++) {
        try (Socket client = server.accept()) {
            send(client, "echo " + reader(client).readLine());
        }
    }
}

` + main(`try (ServerSocket server = open(); ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<?> service = pool.submit(() -> {
        echo(server, 3);
        return null;
    });
    List<Future<String>> answers = new ArrayList<>();
    for (String word : List.of("raz", "dwa", "trzy")) {
        answers.add(pool.submit(() -> ask(server, word)));
    }
    for (Future<String> answer : answers) System.out.println(answer.get()); // echo raz, echo dwa, echo trzy
    service.get(); // pokaże błąd serwera, gdyby był
}`) },
    13: { prompt: 'Otwórz serwer z kolejką na jedno miejsce i nie wywołuj accept(). Połącz czterech klientów i policz przyjętych. Potem obsłuż czekającego i spróbuj znowu.', hint: 'Drugi argument konstruktora. Klientowi ustaw limit łączenia 500 ms.', solution: imp(IA, SS, SO, IOE, 'net.InetSocketAddress', LI, AL) + `static boolean tryConnect(int port, List<Socket> open) {
    Socket socket = new Socket();
    try {
        socket.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 500);
        open.add(socket);
        return true;
    } catch (IOException e) {
        return false;
    }
}

` + main(`List<Socket> open = new ArrayList<>();
try (ServerSocket server = new ServerSocket(0, 1, InetAddress.getLoopbackAddress())) {
    int ok = 0;
    for (int i = 0; i < 4; i++) if (tryConnect(server.getLocalPort(), open)) ok++;
    System.out.println("w kolejce: " + ok); // Windows: 1, a reszta dostaje odmowę
    server.accept().close(); // zwolniło się miejsce
    System.out.println("teraz jest miejsce: " + tryConnect(server.getLocalPort(), open)); // true
}
for (Socket socket : open) socket.close();
// Linux przyjmie zwykle o jednego więcej, a nadmiarowi czekają do limitu czasu zamiast dostać odmowę.`) },
    14: { prompt: 'Pierwszy klient łączy się i milczy. Drugi zadaje pytanie. Ustaw limit 300 ms na rozmowę, by drugi doczekał się odpowiedzi.', hint: 'setSoTimeout() na gnieździe klienta, a nie na ServerSocket.', solution: imp(...N_IMP, STE) + OPEN + RW + ASK + `static void serve(ServerSocket server) {
    while (true) {
        try (Socket client = server.accept()) {
            client.setSoTimeout(300);
            send(client, "odpowiedź na: " + reader(client).readLine());
        } catch (SocketTimeoutException e) {
            System.out.println("milczał za długo, następny proszę");
        } catch (IOException e) {
            if (server.isClosed()) return;
        }
    }
}

` + main(`try (ServerSocket server = open(); Socket silent = connect(server)) { // milczek jest pierwszy w kolejce
    new Thread(() -> serve(server)).start();
    System.out.println(ask(server, "która godzina?"));
}
// Bez limitu drugi klient czekałby, aż pierwszy sam się rozłączy.`) },
    15: { prompt: 'Sprawdź stan wątku, który czeka w accept(). Potem użyj interrupt() i close(). Co naprawdę go zatrzyma?', hint: 'Dla zwykłego wątku interrupt() nie przerywa accept().', solution: imp(...N_IMP) + OPEN + main(`ServerSocket server = open();
Thread thread = new Thread(() -> {
    try {
        server.accept();
    } catch (IOException e) {
        System.out.println("accept() przerwane przez close()");
    }
});
thread.start();
Thread.sleep(200);
System.out.println("czeka jako " + thread.getState()); // RUNNABLE, bo czeka system, a nie Java
thread.interrupt();
thread.join(300);
System.out.println("po interrupt() żyje: " + thread.isAlive()); // true
server.close();
thread.join();
System.out.println("po close() żyje: " + thread.isAlive()); // false
// Wątek wirtualny zachowuje się inaczej: interrupt() przerwie mu accept() i zamknie gniazdo.`) },
    16: { prompt: 'Policz połączenia z każdego adresu i odrzucaj klienta po trzecim. Sprawdź pięć połączeń z tego samego komputera.', hint: 'Kluczem jest sam adres. Port klienta za każdym razem jest inny.', solution: imp(...N_IMP, MAP, 'util.HashMap') + OPEN + RW + main(`Map<String, Integer> visits = new HashMap<>();
try (ServerSocket server = open()) {
    for (int i = 0; i < 5; i++) {
        try (Socket client = connect(server); Socket service = server.accept()) {
            String address = service.getInetAddress().getHostAddress(); // bez portu
            int count = visits.merge(address, 1, Integer::sum);
            send(service, count <= 3 ? "proszę wejść" : "za dużo połączeń");
            System.out.println(count + ": " + reader(client).readLine());
        }
    }
}
System.out.println(visits); // {127.0.0.1=5}
// W działającym serwerze trzeba jeszcze zerować liczniki co jakiś czas, inaczej mapa rośnie bez końca.`) },
    17: { prompt: 'Zajmij port i spróbuj otworzyć na nim drugi serwer. Potem napisz openFrom(port), które szuka pierwszego wolnego od podanego numeru.', hint: 'BindException oznacza zajęty port. Ogranicz liczbę prób.', solution: imp(IA, SS, IOE, 'net.BindException') + `static ServerSocket openAt(int port) throws IOException {
    return new ServerSocket(port, 50, InetAddress.getLoopbackAddress());
}

static ServerSocket openFrom(int first) throws IOException {
    for (int port = first; port < first + 20 && port <= 65535; port++) {
        try {
            return openAt(port);
        } catch (BindException e) {
            // zajęty, próbuję następny
        }
    }
    throw new BindException("brak wolnego portu od " + first);
}

` + main(`try (ServerSocket first = openAt(0)) {
    int busy = first.getLocalPort();
    try {
        openAt(busy);
    } catch (BindException e) {
        System.out.println("port zajęty"); // pewnie działa druga kopia programu
    }
    if (busy < 65535) {
        try (ServerSocket second = openFrom(busy)) {
            System.out.println("znaleziono wyższy: " + (second.getLocalPort() > busy)); // true
        }
    }
}
// Nie sprawdzaj „czy wolny”, żeby otworzyć potem. Między pytaniem a otwarciem ktoś może go zająć.`) },
    18: { prompt: 'Napisz status(server): „nie wystartował”, „słucha tylko lokalnie”, „słucha w całej sieci” albo „zatrzymany”. Sprawdź trzy stany.', hint: 'Najpierw isClosed(), bo isBound() zostaje true po zamknięciu.', solution: imp(IA, SS) + `static String status(ServerSocket server) {
    if (server.isClosed()) return "zatrzymany";
    if (!server.isBound()) return "nie wystartował";
    return server.getInetAddress().isLoopbackAddress() ? "słucha tylko lokalnie" : "słucha w całej sieci";
}

` + main(`ServerSocket fresh = new ServerSocket();
System.out.println(status(fresh)); // nie wystartował
fresh.close();
System.out.println(status(fresh)); // zatrzymany
try (ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress())) {
    System.out.println(status(server)); // słucha tylko lokalnie
}`) },
    19: { prompt: 'Serwer dzieli liczby z linii „10 2”. Klient przysłał „10 0”, inny „ala”. Serwer ma im odpowiedzieć błędem i obsłużyć następnego.', hint: 'RuntimeException też trzeba złapać w pętli, bo inaczej skończy się wątek serwera.', solution: imp(...N_IMP, LI) + OPEN + RW + ASK + `static String divide(String line) {
    try {
        String[] parts = line.split(" ");
        return "wynik " + Integer.parseInt(parts[0]) / Integer.parseInt(parts[1]);
    } catch (ArithmeticException e) {
        return "błąd: nie dziel przez zero";
    } catch (NumberFormatException | ArrayIndexOutOfBoundsException e) {
        return "błąd: podaj dwie liczby";
    }
}

static void serve(ServerSocket server) {
    while (!server.isClosed()) {
        try (Socket client = server.accept()) {
            client.setSoTimeout(1000);
            String line = reader(client).readLine();
            if (line != null) send(client, divide(line));
        } catch (IOException | RuntimeException e) { // ostatnia linia obrony, nie główna obsługa błędów
            if (!server.isClosed()) System.out.println("klient pominięty: " + e);
        }
    }
}

` + main(`try (ServerSocket server = open()) {
    new Thread(() -> serve(server)).start();
    for (String line : List.of("10 2", "10 0", "ala", "9 3")) {
        System.out.println(line + " -> " + ask(server, line));
    }
}
// wynik 5, nie dziel przez zero, podaj dwie liczby, wynik 3`) },
    20: { prompt: 'Zamknij serwer w klasie EchoServer z metodami port() i close(). close() ma poczekać na wątek. Użyj jej w try-with-resources.', hint: 'Konstruktor zajmuje port i startuje wątek. close() zamyka ServerSocket i robi join().', solution: imp(...N_IMP, STE) + RW + `static class EchoServer implements AutoCloseable {
    private final ServerSocket server;
    private final Thread thread;

    EchoServer() throws IOException {
        server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
        thread = new Thread(this::loop, "echo");
        thread.start();
    }

    int port() {
        return server.getLocalPort();
    }

    private void loop() {
        while (true) {
            try (Socket client = server.accept()) {
                client.setSoTimeout(1000);
                String line = reader(client).readLine();
                if (line != null) send(client, line);
            } catch (IOException e) {
                if (server.isClosed()) return; // to my zamknęliśmy
            }
        }
    }

    @Override
    public void close() throws IOException, InterruptedException {
        server.close();
        thread.join(2000); // rozmowa trwa najwyżej ok. sekundy
    }
}

` + main(`Thread worker;
try (EchoServer echo = new EchoServer();
     Socket client = new Socket(InetAddress.getLoopbackAddress(), echo.port())) {
    worker = echo.thread;
    send(client, "halo");
    System.out.println(reader(client).readLine()); // halo
}
System.out.println("wątek po zamknięciu: " + worker.getState()); // TERMINATED`) },
    21: { prompt: 'Uruchom dwa serwery w jednym programie: jeden podaje godzinę otwarcia sklepu, drugi stan magazynu. Zatrzymaj pierwszy i sprawdź drugi.', hint: 'Dwa ServerSocket, dwa porty, dwa wątki.', solution: imp(...N_IMP) + OPEN + RW + `static void serve(ServerSocket server, String answer) {
    while (true) {
        try (Socket client = server.accept()) {
            send(client, answer);
        } catch (IOException e) {
            if (server.isClosed()) return;
        }
    }
}

static String read(ServerSocket server) {
    try (Socket client = connect(server)) {
        return reader(client).readLine();
    } catch (IOException e) {
        return "nie odpowiada";
    }
}

` + main(`try (ServerSocket hours = open(); ServerSocket stock = open()) {
    new Thread(() -> serve(hours, "otwarte od 9")).start();
    new Thread(() -> serve(stock, "butów: 12")).start();
    System.out.println(read(hours) + " | " + read(stock)); // otwarte od 9 | butów: 12
    hours.close();
    System.out.println(read(hours) + " | " + read(stock)); // nie odpowiada | butów: 12
}
// Tak bywa w prawdziwych usługach: jeden port dla klientów, drugi do sprawdzania stanu.`) },
    22: { prompt: 'Serwer ma obsłużyć trzech klientów i sam się zamknąć. Pokaż, co zobaczy czwarty.', hint: 'Pętla for wewnątrz try-with-resources dla ServerSocket.', solution: imp(...N_IMP, 'net.ConnectException') + OPEN + RW + main(`ServerSocket server = open();
Thread thread = new Thread(() -> {
    try (server) { // zamknie port po pętli, także po błędzie
        for (int left = 3; left > 0; left--) {
            try (Socket client = server.accept()) {
                send(client, "zostało miejsc: " + (left - 1));
            }
        }
    } catch (IOException e) {
        System.out.println("błąd serwera: " + e);
    }
});
thread.start();
for (int i = 0; i < 3; i++) {
    try (Socket client = connect(server)) {
        System.out.println(reader(client).readLine()); // 2, 1, 0
    }
}
thread.join();
try (Socket late = connect(server)) {
    System.out.println("połączony?!");
} catch (ConnectException e) {
    System.out.println("odmowa, nikt już nie słucha");
}`) },
    23: { prompt: 'Obsługa klienta trwa 100 ms. Trzej przychodzą naraz. Zmierz, jak długo czekał każdy z nich, i oblicz czekanie dziesiątego.', hint: 'Połącz wszystkich od razu, a potem czytaj odpowiedzi po kolei.', solution: imp(...N_IMP, LI, AL) + OPEN + RW + `static void serve(ServerSocket server) {
    while (true) {
        try (Socket client = server.accept()) {
            Thread.sleep(100); // np. pytanie do bazy
            send(client, "gotowe");
        } catch (IOException | InterruptedException e) {
            return;
        }
    }
}

` + main(`try (ServerSocket server = open()) {
    List<Socket> clients = new ArrayList<>();
    for (int i = 0; i < 3; i++) clients.add(connect(server)); // wszyscy stoją w kolejce
    long start = System.nanoTime();
    new Thread(() -> serve(server)).start();
    for (int i = 0; i < 3; i++) {
        try (Socket client = clients.get(i)) {
            reader(client).readLine();
            long ms = (System.nanoTime() - start) / 1_000_000;
            System.out.println("klient " + (i + 1) + " czekał co najmniej " + ms / 100 * 100 + " ms"); // zwykle 100, 200, 300
        }
    }
}
System.out.println("dziesiąty: około " + 10 * 100 + " ms"); // 1000, choć jego obsługa trwa 100`) },
    24: { prompt: 'Napisz isListening(port): czy na tym komputerze ktoś słucha? Sprawdź przed zamknięciem serwera i po nim. Czego ta metoda nie mówi?', hint: 'Udane connect() oznacza tak, a wyjątek nie.', solution: imp(IA, SS, SO, IOE, 'net.InetSocketAddress') + `static boolean isListening(int port) {
    try (Socket socket = new Socket()) {
        socket.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 500);
        return true;
    } catch (IOException e) {
        return false;
    }
}

` + main(`ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
int port = server.getLocalPort();
System.out.println("działa: " + isListening(port)); // true, choć nikt nie wywołał accept()
server.close();
System.out.println("po zamknięciu: " + isListening(port)); // false
// true nie znaczy, że serwer odpowiada. Zawieszony program też ma otwarty port.
// Prawdziwe sprawdzenie zadaje pytanie i czeka na poprawną odpowiedź.`) },
    25: { prompt: 'Klient może wysłać linię dłuższą niż pamięć serwera. Napisz readLimited(), które przerwie po 100 bajtach. Sprawdź krótką i ogromną linię.', hint: 'Czytaj z BufferedInputStream po bajcie i licz. BufferedReader.readLine() nie ma limitu.', solution: imp(...N_IMP, 'io.BufferedInputStream', 'io.ByteArrayOutputStream', 'io.InputStream') + OPEN + RW + `static String readLimited(InputStream in, int max) throws IOException {
    ByteArrayOutputStream line = new ByteArrayOutputStream();
    int b;
    while ((b = in.read()) != '\\n') {
        if (b == -1) return null; // rozłączył się w połowie
        if (line.size() == max) throw new IOException("linia dłuższa niż " + max);
        line.write(b);
    }
    return line.toString(StandardCharsets.UTF_8);
}

static void test(ServerSocket server, String text) throws IOException {
    try (Socket client = connect(server); Socket service = server.accept()) {
        send(client, text);
        System.out.println("odebrano: " + readLimited(new BufferedInputStream(service.getInputStream()), 100));
    } catch (IOException e) {
        System.out.println("rozłączam: " + e.getMessage());
    }
}

` + main(`try (ServerSocket server = open()) {
    test(server, "zażółć"); // odebrano: zażółć
    test(server, "x".repeat(5000)); // rozłączam: linia dłuższa niż 100
}`) },
    26: { prompt: 'Oddziel przyjmowanie od obsługi: jeden wątek robi accept() i wkłada klienta do kolejki na 2 miejsca, drugi obsługuje. Gdy kolejka jest pełna, odpowiedz „zajęte”.', hint: 'BlockingQueue.offer() zwraca false, gdy nie ma miejsca. Pracownika wstrzymaj zatrzaskiem.', solution: imp(...N_IMP, LI, AL, 'util.concurrent.ArrayBlockingQueue', 'util.concurrent.BlockingQueue', CDL) + OPEN + RW + `static void accept(ServerSocket server, BlockingQueue<Socket> queue) {
    while (true) {
        try {
            Socket client = server.accept();
            if (!queue.offer(client)) {
                try (client) {
                    send(client, "zajęte, spróbuj później"); // lepsze niż cisza
                }
            }
        } catch (IOException e) {
            if (server.isClosed()) return;
        }
    }
}

static void work(BlockingQueue<Socket> queue, CountDownLatch start) {
    try {
        start.await();
        while (true) {
            try (Socket client = queue.take()) {
                send(client, "obsłużony");
            } catch (IOException e) {
                System.out.println("klient zniknął");
            }
        }
    } catch (InterruptedException e) {
        // koniec pracy
    }
}

` + main(`BlockingQueue<Socket> queue = new ArrayBlockingQueue<>(2);
CountDownLatch start = new CountDownLatch(1);
try (ServerSocket server = open()) {
    new Thread(() -> accept(server, queue)).start();
    Thread worker = new Thread(() -> work(queue, start));
    worker.start();
    List<Socket> clients = new ArrayList<>();
    for (int i = 0; i < 4; i++) clients.add(connect(server));
    String third = reader(clients.get(2)).readLine(); // dostali odpowiedź od razu
    String fourth = reader(clients.get(3)).readLine();
    start.countDown(); // teraz pracownik rusza
    System.out.println("1: " + reader(clients.get(0)).readLine()); // obsłużony
    System.out.println("2: " + reader(clients.get(1)).readLine()); // obsłużony
    System.out.println("3: " + third); // zajęte…
    System.out.println("4: " + fourth); // zajęte…
    for (Socket client : clients) client.close();
    worker.interrupt();
}`) },
    27: { prompt: 'Zatrzymaj serwer w trakcie rozmowy. Obecny klient ma dostać odpowiedź, a nowy odmowę.', hint: 'close() na ServerSocket nie zamyka gniazd już przyjętych klientów.', solution: imp(...N_IMP, 'net.ConnectException', CDL) + OPEN + RW + main(`CountDownLatch talking = new CountDownLatch(1);
CountDownLatch finish = new CountDownLatch(1);
ServerSocket server = open();
Thread thread = new Thread(() -> {
    try (Socket client = server.accept()) {
        String line = reader(client).readLine();
        talking.countDown(); // rozmowa trwa
        finish.await(); // długa praca
        send(client, "zapisano: " + line);
    } catch (IOException | InterruptedException e) {
        System.out.println("błąd serwera: " + e);
    }
});
thread.start();
try (Socket client = connect(server)) {
    send(client, "zamówienie 7");
    talking.await();
    server.close(); // nowych już nie przyjmujemy
    try (Socket late = connect(server)) {
        System.out.println("nowy połączony?!");
    } catch (ConnectException e) {
        System.out.println("nowy: odmowa");
    }
    finish.countDown();
    System.out.println("obecny: " + reader(client).readLine()); // zapisano: zamówienie 7
}
thread.join(); // dopiero teraz można bezpiecznie zakończyć program`) },
    28: { prompt: 'Trzej klienci: jeden rozłącza się bez słowa, drugi wysyła pół linii i znika, trzeci pyta normalnie. Wypisz, co zobaczył serwer.', hint: 'Pusty koniec to null. Pół linii readLine() zwróci jak całą, więc tego nie rozróżnisz.', solution: imp(...N_IMP) + OPEN + RW + `static void handle(ServerSocket server) throws IOException {
    try (Socket service = server.accept()) {
        service.setSoTimeout(1000);
        String line = reader(service).readLine();
        System.out.println(line == null ? "rozłączył się bez słowa" : "odebrano: " + line);
    }
}

` + main(`try (ServerSocket server = open()) {
    connect(server).close();
    handle(server); // rozłączył się bez słowa

    try (Socket half = connect(server)) {
        half.getOutputStream().write("przelej 100".getBytes(StandardCharsets.UTF_8)); // miało być 1000 i \\n
    }
    handle(server); // odebrano: przelej 100

    try (Socket normal = connect(server)) {
        send(normal, "saldo");
        handle(server); // odebrano: saldo
    }
}
// Gdy ważne jest, czy polecenie dotarło w całości, sprawdzaj znak \\n sam albo wysyłaj najpierw długość.`) },
    29: { prompt: 'Rozdzielaj klientów na zmianę między dwóch pracowników, A i B. Sprawdź cztery połączenia. Kiedy taki podział jest niesprawiedliwy?', hint: 'Numer klienta modulo liczba pracowników.', solution: imp(...N_IMP, LI) + OPEN + RW + `record Worker(String name) {
    void handle(Socket client) throws IOException {
        String line = reader(client).readLine();
        send(client, name + " obsłużył: " + line);
    }
}

` + main(`List<Worker> workers = List.of(new Worker("A"), new Worker("B"));
try (ServerSocket server = open()) {
    int number = 0;
    for (String name : List.of("Ala", "Olek", "Ewa", "Jan")) {
        try (Socket client = connect(server); Socket service = server.accept()) {
            send(client, name);
            workers.get(number++ % workers.size()).handle(service);
            System.out.println(reader(client).readLine()); // A Ala, B Olek, A Ewa, B Jan
        }
    }
}
// Gdy co drugi klient ma długie zadanie, jeden pracownik dostanie same długie.
// Wspólna kolejka jest lepsza: bierze z niej ten, kto akurat skończył.`) },
    30: { prompt: 'Złóż serwer poleceń: ping, czas, echo tekst i koniec. Jeden klient może wysłać wiele poleceń w jednej rozmowie. Logikę poleceń oddziel od sieci i sprawdź osobno.', hint: 'Metoda answer(linia) dostaje zegar Clock, więc wynik da się przewidzieć.', solution: imp(...N_IMP, LI, 'time.Clock', 'time.Instant', 'time.LocalTime', 'time.ZoneOffset') + OPEN + RW + `static class Commands {
    private final Clock clock;

    Commands(Clock clock) {
        this.clock = clock;
    }

    String answer(String line) {
        String[] parts = line.strip().split(" ", 2);
        return switch (parts[0].toLowerCase()) {
            case "ping" -> "pong";
            case "czas" -> LocalTime.now(clock).toString();
            case "echo" -> parts.length == 2 ? parts[1] : "";
            default -> "nie znam, umiem: ping, czas, echo, koniec";
        };
    }
}

static void talk(Socket client, Commands commands) throws IOException {
    client.setSoTimeout(5000);
    BufferedReader in = reader(client); // jeden na całą rozmowę
    String line;
    while ((line = in.readLine()) != null && !line.equalsIgnoreCase("koniec")) {
        send(client, commands.answer(line));
    }
}

static void serve(ServerSocket server, Commands commands) {
    while (true) {
        try (Socket client = server.accept()) {
            talk(client, commands);
        } catch (IOException e) {
            if (server.isClosed()) return;
        }
    }
}

` + main(`Clock noon = Clock.fixed(Instant.parse("2026-12-26T12:00:00Z"), ZoneOffset.UTC);
Commands commands = new Commands(noon);
System.out.println("bez sieci: " + commands.answer("PING") + ", " + commands.answer("czas")); // pong, 12:00

try (ServerSocket server = open()) {
    new Thread(() -> serve(server, commands)).start();
    for (List<String> lines : List.of(List.of("ping", "echo dzień dobry", "koniec"), List.of("tańcz"))) {
        try (Socket client = connect(server)) {
            BufferedReader in = reader(client);
            for (String line : lines) {
                send(client, line);
                System.out.println(line + " -> " + in.readLine()); // po „koniec” null: serwer się rozłączył
            }
        }
    }
}`) },
  },
  quiz: {
    1: Q('B', 'Do czego służy ServerSocket?', ['Do łączenia się z cudzym serwerem', 'Do przyjmowania połączeń na wybranym porcie', 'Do wysyłania plików na serwer WWW', 'Do sprawdzania, czy komputer ma internet'], 'Sam niczego nie czyta ani nie wysyła. Rozmowę prowadzi Socket, który dostajesz z accept().'),
    2: Q('B', 'Co robi accept()?', ['Otwiera port i kończy pracę', 'Czeka na klienta i zwraca jego Socket', 'Wysyła klientowi potwierdzenie z hasłem', 'Pyta użytkownika, czy wpuścić klienta'], 'Jeśli ktoś już stoi w kolejce, wraca od razu.'),
    3: Q('C', 'Czym różni się Socket z accept() od ServerSocket?', ['Niczym, to ten sam obiekt', 'Socket działa tylko po stronie klienta', 'Socket to jedna rozmowa, a ServerSocket przyjmuje nowe', 'Socket jest szybszy, bo pomija całkowicie TCP'], 'Zamknięcie rozmowy nie zamyka serwera. Tak samo zamknięcie serwera nie przerywa trwających rozmów.'),
    4: Q('B', 'Serwer wywołuje accept() raz i kończy. Ilu klientów obsłuży?', ['Tylu, ilu się zmieści', 'Jednego', 'Żadnego', '50, bo tyle miejsc ma domyślna kolejka'], 'Reszta może nawet wejść do kolejki, ale nikt jej nie obsłuży. Potrzebna jest pętla.'),
    5: Q('B', 'Tworzysz ServerSocket w głównym wątku, a potem startujesz wątek z accept(). Czy klient musi czekać na sygnał?', ['Tak, co najmniej 100 ms', 'Nie, po konstruktorze port już przyjmuje', 'Tak, na CountDownLatch', 'Nie, ale musi połączyć się dwa razy'], 'Klient trafi do kolejki systemu. CountDownLatch jest potrzebny, gdy ServerSocket powstaje dopiero w tamtym wątku.'),
    6: Q('A', 'Co daje port 0 w new ServerSocket(0)?', ['System wybiera wolny port', 'Serwer słucha na wszystkich portach', 'Wyjątek o złym numerze', 'Port jest ukryty i nikt się z nim nie połączy'], 'Numer odczytasz przez getLocalPort(). Idealne w testach, bo nic się nie zderzy.'),
    7: Q('D', 'Serwer pyta gniazdo klienta o getRemoteSocketAddress(). Co dostanie?', ['Własny adres i port', 'Nazwę użytkownika', 'Adres najbliższego serwera DNS', 'Adres i port klienta'], 'Remote to zawsze druga strona. Własny koniec podaje getLocalSocketAddress().'),
    8: Q('D', 'Co ogranicza setSoTimeout(1000) na ServerSocket?', ['Czas rozmowy z klientem', 'Czas życia całego serwera', 'Czas wysyłania odpowiedzi', 'Czas czekania w accept()'], 'Rozmowę ogranicza osobne setSoTimeout() na gnieździe klienta. Pomylenie tych dwóch to częsty błąd.'),
    9: Q('D', 'Serwer ma jeden wątek. Co robi drugi klient, gdy trwa rozmowa z pierwszym?', ['Dostaje odpowiedź pierwszego', 'Od razu dostaje błąd', 'Rozłącza pierwszego', 'Czeka w kolejce'], 'Połączenie ma, ale odpowiedzi jeszcze nie. Obsługa kilku naraz wymaga wielu wątków.'),
    10: Q('A', 'Czy na jednym ServerSocket można wywołać accept() wiele razy?', ['Tak, zwykle w pętli', 'Nie, trzeba tworzyć nowy', 'Tak, ale za każdym razem z innym portem', 'Tylko gdy poprzedni klient podał hasło'], 'Każde wywołanie zwraca osobny Socket dla kolejnego klienta.'),
    11: Q('A', 'Co wypisze:', ['true', 'false', 'wyjątek, bo nie było accept()', 'program czeka bez końca'], 'Połączenie przyjmuje system, jeszcze przed accept().', S('Socket client = new Socket(home, server.getLocalPort());\nSystem.out.println(client.isConnected());')),
    12: Q('B', 'Klient wysłał linię, zanim serwer wywołał accept(). Co się z nią stanie?', ['Przepadnie', 'Poczeka w pamięci systemu', 'Wróci do klienta', 'Spowoduje wyjątek po stronie serwera'], 'Serwer odczyta ją zaraz po accept(). Miejsca jest jednak skończona ilość.'),
    13: Q('D', 'Co wypisze:', ['null', '-1', 'pusta linia', 'hej'], 'Dane poczekały, aż serwer przyjmie klienta i zacznie czytać.', S('Socket client = new Socket(home, server.getLocalPort());\nclient.getOutputStream().write("hej\\n".getBytes());\nSocket service = server.accept();\nSystem.out.println(new BufferedReader(new InputStreamReader(service.getInputStream())).readLine());')),
    14: Q('B', 'Co oznacza drugi argument: new ServerSocket(5000, 10)?', ['Liczbę wątków serwera', 'Ilu klientów może czekać na accept()', 'Limit czasu w sekundach', 'Największą liczbę klientów w ciągu dnia'], 'To kolejka (ang. backlog). Klienci już przyjęci się w niej nie liczą. System traktuje liczbę jako wskazówkę.'),
    15: Q('A', 'Kolejka jest pełna i przychodzi kolejny klient. Co zobaczy?', ['Odmowę albo brak odpowiedzi', 'Odpowiedź innego klienta', 'Komunikat Javy z prośbą o cierpliwość', 'Stronę 404, jeśli użyje przeglądarki'], 'Windows zwykle odmawia, a Linux milczy, aż minie limit czasu klienta.'),
    16: Q('D', 'Co wypisze:', ['1', '0', 'wyjątek', '2'], 'Dwóch klientów czekało w kolejce, więc oba accept() wracają od razu.', S('new Socket(home, server.getLocalPort());\nnew Socket(home, server.getLocalPort());\nSet<Socket> services = new HashSet<>();\nservices.add(server.accept());\nservices.add(server.accept());\nSystem.out.println(services.size());')),
    17: Q('A', 'Jeden klient łączy się i nic nie wysyła. Serwer ma jeden wątek i brak limitów. Skutek?', ['Nikt inny nie zostanie obsłużony', 'Serwer sam go rozłączy po minucie', 'readLine() od razu zwróci null', 'Nic, readLine() działa w tle'], 'Wątek stoi w readLine(). Ustaw client.setSoTimeout(5000).'),
    18: Q('B', 'Gdzie ustawić limit, by milczący klient nie zablokował serwera?', ['Na ServerSocket', 'Na Socket z accept()', 'W Thread.sleep()', 'W systemie Windows, w ustawieniach zapory'], 'Limit na ServerSocket dotyczy tylko czekania na nowego klienta.'),
    19: Q('D', 'Co wypisze:', ['klient', 'null', '200', 'nikogo'], 'Przez 100 ms nikt nie przyszedł, więc accept() zgłasza przekroczony czas.', S('server.setSoTimeout(100);\ntry {\n    server.accept();\n    System.out.println("klient");\n} catch (SocketTimeoutException e) {\n    System.out.println("nikogo");\n}')),
    20: Q('C', 'accept() rzuciło SocketTimeoutException. Czy serwer nadal działa?', ['Nie, trzeba otworzyć port od nowa', 'Nie, wątek został zabity', 'Tak, można wywołać accept() znowu', 'Tak, ale przyjmie już tylko jednego klienta'], 'To dobry moment, by sprawdzić, czy ktoś nie poprosił o zatrzymanie.'),
    21: Q('C', 'Jak z innego wątku przerwać accept()?', ['thread.interrupt()', 'Zmienić flagę running', 'server.close()', 'Wywołać accept() jeszcze raz z zerem'], 'Czekający wątek dostanie SocketException. Zwykłego wątku interrupt() tu nie obudzi.'),
    22: Q('B', 'Po co w catch sprawdzać server.isClosed()?', ['Żeby otworzyć port ponownie', 'Żeby odróżnić zatrzymanie od awarii', 'Żeby poznać adres klienta', 'Żeby policzyć, ile razy serwer się pomylił'], 'Jeśli to my zamknęliśmy, kończymy spokojnie. W innym przypadku zapisz błąd.'),
    23: Q('D', 'Co wypisze:', ['czekam', 'null', 'nic, program stoi', 'zamknięty'], 'Na zamkniętym gnieździe accept() od razu zgłasza wyjątek.', M('', 'ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());\nserver.close();\ntry {\n    server.accept();\n    System.out.println("czekam");\n} catch (SocketException e) {\n    System.out.println("zamknięty");\n}')),
    24: Q('A', 'Zamykasz ServerSocket w trakcie rozmowy z klientem. Co z tą rozmową?', ['Trwa dalej', 'Od razu się urywa', 'Przechodzi na inny port', 'Klient dostaje wyjątek z nazwą serwera'], 'Nowych klientów już nie będzie, ale obecnych możesz dokończyć. To podstawa łagodnego zatrzymania.'),
    25: Q('D', 'Co wypisze:', ['wyjątek', '-1', '0', '7'], 'Gniazdo rozmowy działa mimo zamkniętego ServerSocket.', S('Socket client = new Socket(home, server.getLocalPort());\nSocket service = server.accept();\nserver.close();\nclient.getOutputStream().write(7);\nSystem.out.println(service.getInputStream().read());')),
    26: Q('C', 'Start programu kończy się „Address already in use”. Co to znaczy?', ['Brak internetu', 'Zły adres e-mail', 'Port jest już zajęty', 'Za dużo klientów czeka w kolejce serwera'], 'Najczęściej działa druga kopia programu. Zatrzymaj ją albo zmień port.'),
    27: Q('C', 'Jak w Windows znaleźć program, który zajmuje port 8080?', ['ping 8080', 'dir 8080', 'netstat -ano | findstr 8080', 'java -port 8080, a potem Enter'], 'Ostatnia kolumna to numer procesu. W Linuksie pomoże ss -ltnp.'),
    28: Q('D', 'Co wypisze:', ['otwarty', 'false', 'dwa porty', 'zajęty'], 'Dwa gniazda nie mogą naraz słuchać na tym samym adresie i porcie.', S('try (ServerSocket second = new ServerSocket(server.getLocalPort(), 5, home)) {\n    System.out.println("otwarty");\n} catch (BindException e) {\n    System.out.println("zajęty");\n}')),
    29: Q('C', 'Czemu nie sprawdzać najpierw, czy port jest wolny, a potem go otwierać?', ['Bo sprawdzenie zajmuje port na stałe', 'Bo Java nie pozwala otworzyć portu dwa razy', 'Bo między krokami ktoś może go zająć', 'Bo wolne porty mają tylko numery parzyste'], 'Po prostu otwórz i obsłuż BindException. To jedyna pewna odpowiedź.'),
    30: Q('A', 'Kto połączy się z new ServerSocket(5000)?', ['Każdy, kto ma dojście siecią', 'Tylko ten program', 'Tylko programy napisane w Javie', 'Tylko ten komputer, chyba że zmienisz port'], 'Bez adresu serwer słucha na wszystkich kartach. Blokować może go tylko zapora.'),
    31: Q('A', 'Serwer ma być widoczny tylko na Twoim komputerze. Który adres podać?', ['InetAddress.getLoopbackAddress()', '0.0.0.0', 'Adres routera', 'Adres publiczny z internetu i port 0'], 'To 127.0.0.1. Połączenia z sieci w ogóle tam nie trafią.'),
    32: Q('C', 'Serwer w kontenerze Dockera słucha na 127.0.0.1. Czemu nie widać go z zewnątrz?', ['Docker nie obsługuje Javy', 'Port 127 jest zajęty', '127.0.0.1 to wnętrze samego kontenera', 'Kontener działa tylko wtedy, gdy nikt nie patrzy'], 'W kontenerze słuchaj na 0.0.0.0, a dostęp ogranicz przy publikowaniu portu.'),
    33: Q('B', 'Co wypisze:', ['false', 'true', 'null', 'wyjątek'], 'Zerowy adres oznacza „wszystkie karty tego komputera”.', M('', 'InetAddress address = InetAddress.getByName("0.0.0.0");\nSystem.out.println(address.isAnyLocalAddress());')),
    34: Q('D', 'Catch z IOException stoi poza pętlą while. Co zrobi pierwszy błąd klienta?', ['Nic, pętla ruszy dalej', 'Powtórzy obsługę tego klienta', 'Zamknie tylko jego gniazdo', 'Zakończy cały serwer'], 'Wyjątek wychodzi z pętli. Obsługę jednego klienta otocz try wewnątrz niej.'),
    35: Q('D', 'Klient przysłał „abc” zamiast liczby i wątek serwera się skończył. Czemu catch (IOException) nie pomógł?', ['Bo „abc” jest za krótkie', 'Bo wyjątek był w kliencie', 'Bo catch działa tylko w metodzie main', 'Bo NumberFormatException to inny wyjątek'], 'Sprawdzaj dane, a w pętli łap też RuntimeException, żeby jeden klient nie zatrzymał wszystkich.'),
    36: Q('A', 'Co wypisze:', ['2', '1', '3', '0'], 'Błąd „ala” złapano wewnątrz pętli, więc pozostałe dwie liczby policzono.', M('', 'int ok = 0;\nfor (String line : List.of("1", "ala", "3")) {\n    try {\n        Integer.parseInt(line);\n        ok++;\n    } catch (NumberFormatException e) {\n        // następny proszę\n    }\n}\nSystem.out.println(ok);')),
    37: Q('C', 'Serwer nie zamyka gniazd klientów. Co stanie się po tysiącach połączeń?', ['Nic, zajmie się tym system', 'Port zmieni numer', 'Zabraknie zasobów i accept() zacznie zawodzić', 'Klienci zaczną łączyć się ze sobą nawzajem'], 'Komunikat to często „Too many open files”. Używaj try (Socket client = …).'),
    38: Q('D', 'Klient dostał odpowiedź, ale jego readLine() w pętli nigdy nie zwraca null. Czego nie zrobił serwer?', ['Nie wysłał słowa null', 'Nie wywołał accept()', 'Nie podał długości kolejki', 'Nie zamknął gniazda klienta'], 'null pojawia się po końcu strumienia, a ten przychodzi z zamknięciem drugiej strony.'),
    39: Q('D', 'Co wypisze:', ['pusty tekst', '0', 'wyjątek', 'null'], 'Klient rozłączył się bez słowa, więc serwer widzi koniec strumienia.', S('new Socket(home, server.getLocalPort()).close();\nSocket service = server.accept();\nSystem.out.println(new BufferedReader(new InputStreamReader(service.getInputStream())).readLine());')),
    40: Q('C', 'Serwer robi line.equals("ping") i czasem dostaje NullPointerException. Kiedy?', ['Gdy klient wyśle PING', 'Gdy klient wyśle spację', 'Gdy klient się rozłączy', 'Gdy dwóch klientów wyśle ping w tej samej chwili'], 'readLine() zwraca wtedy null. Sprawdź to przed użyciem linii.'),
    41: Q('B', 'Co wypisze:', ['przelej', 'przelej 10', 'null', 'wyjątek'], 'readLine() oddaje też ostatnią linię bez znaku końca. Nie wiesz więc, czy była cała.', S('try (Socket client = new Socket(home, server.getLocalPort())) {\n    client.getOutputStream().write("przelej 10".getBytes());\n}\nSocket service = server.accept();\nSystem.out.println(new BufferedReader(new InputStreamReader(service.getInputStream())).readLine());')),
    42: Q('C', 'Obsługa trwa 2 s, a wątek jest jeden. Pięciu klientów przyszło naraz. Ile czeka ostatni?', ['2 s', '5 s', '10 s', '0 s, bo stoi już w kolejce'], 'Cztery rozmowy przed nim i jego własna: 5 · 2 s.'),
    43: Q('C', 'Ilu klientów na minutę obsłuży jeden wątek przy 200 ms na klienta?', ['60', '200', '300', '12 000'], '60 000 ms podzielone przez 200 ms. Gdy przychodzi więcej, kolejka stale rośnie.'),
    44: Q('C', 'Czemu serwer zwykle działa w osobnym wątku?', ['Bo main() nie może otworzyć portu', 'Bo TCP wymaga dwóch wątków', 'Bo accept() blokuje wątek, który go wywołał', 'Bo osobny wątek dostaje niższy numer portu'], 'W main() mógłbyś wtedy np. czekać na polecenie zatrzymania. Prosty serwer może też działać wprost w main().'),
    45: Q('A', 'Wątek serwera jest demonem, a main() się skończył. Co się stanie?', ['Program zakończy się razem z serwerem', 'Serwer przejmie rolę main()', 'Serwer dokończy wszystkie rozmowy', 'System poprosi o potwierdzenie zamknięcia'], 'Demon nie utrzymuje programu przy życiu i może zostać przerwany w połowie odpowiedzi.'),
    46: Q('D', 'Test łączy się ze stałym portem 5000. Czemu czasem nie przechodzi?', ['Port 5000 jest dla Linuksa', 'Testy nie mogą używać TCP', 'Port zużywa się po kilku testach', 'Port bywa zajęty, np. przez inny test'], 'Użyj portu 0 i podaj klientowi wynik getLocalPort().'),
    47: Q('A', 'Co wypisze:', ['false', 'true', 'wyjątek', '0'], 'System przydzielił prawdziwy numer, więc wynik nie jest zerem.', S('System.out.println(server.getLocalPort() == 0);')),
    48: Q('A', 'Test używa Thread.sleep(500) przed połączeniem. Co jest lepsze?', ['Utworzyć ServerSocket przed startem wątku', 'Thread.sleep(5000)', 'Powtarzać test, aż przejdzie', 'Usunąć test, bo sieci nie da się sprawdzić'], 'Czekanie na oko jest albo za krótkie, albo marnuje czas każdego uruchomienia.'),
    49: Q('C', 'Ile różnych portów po stronie serwera zajmie 100 klientów?', ['100', '101', '1', '50, bo tyle ma domyślna kolejka'], 'Wszyscy łączą się z tym samym portem. Rozróżnia ich adres i port klienta.'),
    50: Q('C', 'Co wypisze:', ['false false', 'false true', 'true true', 'true false'], 'Port serwera jest ten sam, a port klienta to ten, który widzi serwer.', S('Socket client = new Socket(home, server.getLocalPort());\nSocket service = server.accept();\nSystem.out.println((service.getLocalPort() == server.getLocalPort()) + " " + (service.getPort() == client.getLocalPort()));')),
    51: Q('A', 'Liczysz połączenia według getRemoteSocketAddress(). Czemu każdy klient ma licznik 1?', ['Bo adres zawiera też zmienny port', 'Bo mapa nie przyjmuje adresów', 'Bo adres jest losowany przez serwer', 'Bo klient za każdym razem zmienia komputer'], 'Użyj samego getInetAddress().getHostAddress().'),
    52: Q('A', 'Blokujesz klienta po adresie IP. Kogo możesz przy tym zablokować?', ['Całe biuro za jednym routerem', 'Tylko tę jedną osobę', 'Nikogo, IP się nie powtarza', 'Wszystkich, którzy używają tej samej przeglądarki'], 'Wiele komputerów wychodzi do internetu pod wspólnym adresem. Dawaj rozsądny limit, a nie blokadę na zawsze.'),
    53: Q('B', 'Klient wysyła 5 GB bez znaku końca linii. Co zrobi readLine() na serwerze?', ['Zwróci pierwsze 80 znaków', 'Będzie zbierać dane, aż skończy się pamięć', 'Zapisze je na dysk', 'Sam wstawi znak końca po każdym kilobajcie'], 'Potrzebny jest własny limit długości linii.'),
    54: Q('B', 'Klient wysyła jeden znak co 4 s, a limit to setSoTimeout(5000). Co się stanie?', ['Zostanie rozłączony po 5 s', 'Limit nigdy nie zadziała', 'Serwer odbierze wszystko naraz', 'Każdy znak trafi do osobnego klienta'], 'Limit dotyczy jednego czekania na dane. Dodaj też limit na całą rozmowę.'),
    55: Q('A', 'Klient wybiera plik, wysyłając jego nazwę. Co musi zrobić serwer?', ['Sprawdzić, czy plik leży w dozwolonym folderze', 'Od razu odesłać plik', 'Zapytać klienta o rozmiar pliku', 'Zamienić nazwę na wielkie litery i dopisać .txt'], 'Inaczej „../../hasla.txt” wyjdzie poza folder. Traktuj każdą linię od klienta jak obcą.'),
    56: Q('B', 'Serwer wykonuje na komputerze polecenie przysłane przez klienta. Jak to ocenić?', ['Wygodne i bezpieczne', 'Oddajesz komputer każdemu, kto się połączy', 'Bezpieczne, jeśli port ma wysoki numer', 'Bezpieczne, o ile polecenia są krótkie'], 'Pozwól tylko na własną, zamkniętą listę działań i wymagaj logowania.'),
    57: Q('C', 'Czemu dać serwerowi port 18345 zamiast 5000 to żadna ochrona?', ['Bo wysokie porty są zawsze otwarte', 'Bo Java i tak używa 5000', 'Bo skaner sprawdzi wszystkie porty w chwilę', 'Bo port widać w nazwie domeny każdego komputera'], 'Chronią zapora, adres nasłuchu, logowanie i szyfrowanie.'),
    58: Q('A', 'Co wypisze:', ['true true', 'false true', 'true false', 'false false'], 'isBound() mówi, czy gniazdo kiedykolwiek dostało port. Zamknięcie tego nie cofa.', M('', 'ServerSocket server = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());\nserver.close();\nSystem.out.println(server.isBound() + " " + server.isClosed());')),
    59: Q('B', 'Jak sprawdzić, że serwer teraz słucha?', ['isBound()', 'isBound() && !isClosed()', 'getLocalPort() > 0', 'toString() i porównać z pustym tekstem'], 'Po zamknięciu isBound() i getLocalPort() nadal zwracają stare wartości.'),
    60: Q('A', 'Co daje new ServerSocket() bez argumentów?', ['Gniazdo bez portu, czeka na bind()', 'Serwer na porcie 80', 'Serwer na losowym porcie', 'Błąd, bo port jest zawsze wymagany'], 'Pozwala ustawić opcje przed zajęciem portu.'),
    61: Q('B', 'Co wypisze:', ['0', '-1', '80', 'wyjątek'], 'Gniazdo nie dostało jeszcze portu, więc metoda zwraca -1.', M('', 'try (ServerSocket server = new ServerSocket()) {\n    System.out.println(server.getLocalPort());\n}')),
    62: Q('A', 'Który numer portu da wyjątek IllegalArgumentException?', ['70000', '65535', '1024', '0'], 'Porty mają numery od 0 do 65535, bo na numer przeznaczono 16 bitów.'),
    63: Q('B', 'Program na Linuksie nie może otworzyć portu 80. Typowy powód?', ['Port 80 jest tylko dla Windows', 'Porty poniżej 1024 wymagają uprawnień', 'Java zaczyna od portu 8080', 'Port 80 trzeba kupić razem z domeną'], 'Zwykle aplikacja słucha na 8080, a przed nią stoi serwer pośredni na 80 i 443.'),
    64: Q('D', 'Komputer A łączy się z serwerem na B i dostaje „Connection refused”. Co sprawdzić?', ['Kodowanie znaków', 'Wersję Javy na A', 'Długość wysyłanej linii', 'Czy serwer działa i na jakim adresie słucha'], 'Gdy słucha na 127.0.0.1, z innego komputera też będzie odmowa.'),
    65: Q('D', 'Komputer A łączy się z B i dostaje przekroczony czas zamiast odmowy. Na co to wskazuje?', ['Na błąd w readLine()', 'Na złe hasło', 'Na zbyt szybki serwer', 'Na zaporę albo zły adres'], 'Odmowa to odpowiedź „nikt tu nie słucha”. Cisza znaczy, że pakiety giną po drodze.'),
    66: Q('B', 'Łączenie się udało, ale odpowiedzi brak. Co to mówi o serwerze?', ['Działa poprawnie', 'Port jest otwarty, ale nikt nie obsługuje', 'Serwer jest wyłączony', 'Kabel sieciowy został odłączony od serwera'], 'Klient mógł utknąć w kolejce. Dlatego sprawdzanie samego portu to za mało.'),
    67: Q('A', 'Co wypisze:', ['cisza', 'odpowiedź', 'odmowa', 'null'], 'Klient ma połączenie, ale nikt nie wywołał accept() ani nie odpowiedział.', S('Socket client = new Socket(home, server.getLocalPort());\nclient.setSoTimeout(100);\ntry {\n    client.getInputStream().read();\n    System.out.println("odpowiedź");\n} catch (SocketTimeoutException e) {\n    System.out.println("cisza");\n}')),
    68: Q('B', 'Jak najlepiej sprawdzać z zewnątrz, czy serwer żyje?', ['Pytać, czy port jest otwarty', 'Wysłać proste polecenie i sprawdzić odpowiedź', 'Patrzeć, czy komputer jest włączony', 'Czekać na telefon od pierwszego klienta'], 'Np. ping i pong. Zawieszony program nadal może mieć otwarty port.'),
    69: Q('A', 'Chcesz rozmawiać z serwerem tekstowym bez pisania klienta. Czego użyć?', ['nc albo telnet', 'Notatnika', 'Kalkulatora', 'Programu pocztowego z włączonym szyfrowaniem'], 'Np. nc localhost 5000. Szybko pokaże, po której stronie jest błąd.'),
    70: Q('D', 'Otwierasz http://localhost:5000, a tam działa serwer echo. Co dostanie serwer?', ['Nic', 'Sam numer 5000', 'Adres w postaci pliku', 'Linię „GET / HTTP/1.1”'], 'Przeglądarka mówi w HTTP do każdego portu. Odpowiedź echo uzna za błędną.'),
    71: Q('A', 'Gdzie utworzyć BufferedReader, gdy klient wysyła wiele linii?', ['Raz na rozmowę, przed pętlą', 'W każdym obrocie pętli', 'Raz na cały serwer', 'Po stronie klienta, a potem go przesłać'], 'Czytnik pobiera dane na zapas. Nowy w każdym obrocie zgubi linie, które poprzedni już wczytał.'),
    72: Q('A', 'Co wypisze:', ['a b', 'a a', 'b null', 'a null'], 'Jeden czytnik oddaje linie po kolei.', S('Socket client = new Socket(home, server.getLocalPort());\nclient.getOutputStream().write("a\\nb\\n".getBytes());\nBufferedReader in = new BufferedReader(new InputStreamReader(server.accept().getInputStream()));\nSystem.out.println(in.readLine() + " " + in.readLine());')),
    73: Q('D', 'Serwer odpowiada przez BufferedWriter i nic nie dochodzi. Czego brakuje?', ['accept()', 'Portu 0', 'Drugiego klienta', 'flush() albo zamknięcia'], 'Tekst leży w buforze programu. Klient czeka, choć serwer „już wysłał”.'),
    74: Q('B', 'Klient i serwer zaczynają od readLine(). Co się stanie?', ['Obaj dostaną null', 'Obaj będą czekać', 'Pierwszy wygra i dostanie dane', 'Java sama wybierze, kto ma mówić'], 'Umowa musi mówić, kto zaczyna. Limit czasu pokaże taki błąd zamiast wiecznej ciszy.'),
    75: Q('C', 'Czemu logikę poleceń warto wydzielić do answer(String)?', ['Bo Socket nie zna typu String', 'Bo tak wymaga interfejs ServerSocket', 'Bo sprawdzisz ją testem bez sieci', 'Bo metody w osobnej klasie działają szybciej'], 'Test jednej metody jest szybki i pewny. Dla sieci wystarczy kilka testów całości.'),
    76: Q('C', 'Co wypisze:', ['ping', 'nie znam', 'pong', 'null'], 'toLowerCase() sprawia, że wielkość liter nie ma znaczenia.', M('static String answer(String line) {\n    return switch (line.strip().toLowerCase()) {\n        case "ping" -> "pong";\n        default -> "nie znam";\n    };\n}', 'System.out.println(answer(" PING "));')),
    77: Q('C', 'Serwer przyjmuje klientów i wkłada ich do BlockingQueue, a obsługuje osobny wątek. Co to daje?', ['Klienci dostają odpowiedź przed pytaniem', 'Znika potrzeba zamykania gniazd', 'Można szybko odpowiedzieć „zajęte”', 'Jeden wątek obsłuży nagle dwa razy więcej'], 'Obsługa trwa tyle samo, ale przyjmowanie nie stoi. Dopiero więcej pracowników przyspieszy całość.'),
    78: Q('B', 'Co zwróci queue.offer(client), gdy kolejka jest pełna?', ['true po chwili czekania', 'false od razu', 'null', 'Wyjątek z listą wszystkich czekających klientów'], 'Możesz wtedy grzecznie odmówić. put() czekałoby, aż zwolni się miejsce.'),
    79: Q('B', 'Odmawiasz klientowi z pełnej kolejki. O czym łatwo zapomnieć?', ['O zmianie portu', 'O zamknięciu jego gniazda', 'O ponownym accept() dla niego', 'O wysłaniu mu listy pozostałych klientów'], 'Inaczej każda odmowa zostawia otwarte gniazdo i przy dużym ruchu zabraknie zasobów.'),
    80: Q('C', 'Co wypisze:', ['true true', 'false true', 'true false', 'false false'], 'Kolejka ma jedno miejsce, więc drugi element się nie zmieści.', M('', 'BlockingQueue<String> queue = new ArrayBlockingQueue<>(1);\nSystem.out.println(queue.offer("Ala") + " " + queue.offer("Olek"));')),
    81: Q('A', 'W jakiej kolejności łagodnie zatrzymać serwer?', ['Nie przyjmować nowych, dokończyć obecnych, wyjść', 'Wyjść, a potem zamknąć port', 'Rozłączyć obecnych i przyjąć ostatniego nowego', 'Zamknąć gniazda klientów, potem przyjąć następnych'], 'Najpierw server.close(), potem czekanie na wątki, najlepiej z limitem czasu.'),
    82: Q('C', 'Pętla while (running) { server.accept(); }. Ustawiasz running = false i nic. Czemu?', ['Bo running musi być typu int', 'Bo pętla while działa zawsze o jeden raz dłużej', 'Bo wątek stoi w accept() i nie sprawdza flagi', 'Bo zmiana dociera dopiero po ponownym uruchomieniu'], 'Zamknij ServerSocket albo ustaw krótki limit accept(). Sama flaga musi być też volatile.'),
    83: Q('D', 'Serwer w Javie dostaje Ctrl+C. Gdzie można dokończyć rozmowy?', ['W catch przy accept()', 'W konstruktorze serwera', 'W kolejce systemu', 'W Runtime.addShutdownHook()'], 'Wątek podany tej metodzie rusza przy zamykaniu programu. Musi być szybki.'),
    84: Q('D', 'Restart serwera na Linuksie kończy się czasem „Address already in use”, choć stary nie działa. Czemu?', ['Port trzeba odblokować hasłem', 'Java zapamiętała port w pliku', 'Kolejka nadal ma klientów z wczoraj', 'System trzyma jeszcze ślady starych połączeń'], 'To stan TIME_WAIT. Pomaga setReuseAddress(true) przed bind(). Java na Linuksie zwykle włącza to sama.'),
    85: Q('C', 'Co wypisze:', ['false', 'wyjątek', 'true', '0'], 'Port zwolniono przez close(), więc można go od razu zająć ponownie.', M('', 'InetAddress home = InetAddress.getLoopbackAddress();\nServerSocket first = new ServerSocket(0, 5, home);\nint port = first.getLocalPort();\nfirst.close();\ntry (ServerSocket second = new ServerSocket(port, 5, home)) {\n    System.out.println(second.getLocalPort() == port);\n}')),
    86: Q('D', 'Serwer stoi na trzech komputerach. Kto rozdziela klientów?', ['Pierwszy ServerSocket', 'Kolejka systemu', 'Przeglądarka po długości adresu', 'Load balancer przed nimi'], 'Przyjmuje połączenie i przekazuje je jednemu z serwerów. Klient zna tylko jego adres.'),
    87: Q('D', 'Za load balancerem każdy klient ma ten sam adres IP. Czemu?', ['Klienci używają jednego komputera', 'Serwer źle liczy adresy', 'Kolejka zamienia adresy na loopback', 'Serwer widzi adres load balancera'], 'Prawdziwy adres bywa w nagłówku X-Forwarded-For. Ufaj mu tylko od własnego load balancera.'),
    88: Q('D', 'Co wypisze:', ['A A B', 'A B B', 'B A B', 'A B A'], 'Reszta z dzielenia przez 2 daje kolejno 0, 1, 0.', M('', 'String[] workers = {"A", "B"};\nStringJoiner result = new StringJoiner(" ");\nfor (int i = 0; i < 3; i++) result.add(workers[i % 2]);\nSystem.out.println(result);')),
    89: Q('C', 'Potrzebujesz małego serwera HTTP do testu, bez bibliotek. Co jest w JDK?', ['Tomcat', 'BufferedServer', 'com.sun.net.httpserver.HttpServer', 'java.util.Scanner z włączoną obsługą sieci'], 'Od Javy 18 jest też polecenie jwebserver, które udostępnia pliki z folderu.'),
    90: Q('C', 'Kiedy lepiej nie pisać serwera na ServerSocket?', ['Gdy uczysz się TCP', 'Gdy potrzebny jest sztuczny serwer w teście', 'Gdy robisz API dla sklepu', 'Gdy waga w magazynie wysyła jedną linię tekstu'], 'Spring Boot daje HTTP, HTTPS, wątki, limity i logowanie błędów. Własny kod musiałby to wszystko powtórzyć.'),
    91: Q('A', 'Co Tomcat ma wspólnego z tą lekcją?', ['Też przyjmuje połączenia w pętli', 'Działa bez portów', 'Obsługuje jednego klienta dziennie', 'Zastępuje system operacyjny i jego kolejkę'], 'Różnica jest w obsłudze: pula wątków, limity i pełny protokół HTTP.'),
    92: Q('D', 'W Spring Boot jest ustawienie server.tomcat.accept-count. Co to?', ['Liczba haseł administratora', 'Liczba stron w serwisie', 'Czas odpowiedzi', 'Długość kolejki czekających połączeń'], 'To ten sam pomysł co drugi argument ServerSocket.'),
    93: Q('B', 'Czy zwykły ServerSocket szyfruje rozmowę?', ['Tak, od Javy 11', 'Nie, każdy po drodze może ją czytać', 'Tak, jeśli port to 443', 'Tylko odpowiedzi, pytania są jawne'], 'Szyfrowanie daje SSLServerSocket z certyfikatem albo serwer pośredni przed aplikacją.'),
    94: Q('D', 'Co wypisze:', ['obsłużony klient', 'klient', 'zamknięty', 'false true'], 'try zamyka tylko gniazdo rozmowy. Serwer może przyjmować dalej.', S('new Socket(home, server.getLocalPort());\nSocket service = server.accept();\ntry (service) {\n    // rozmowa\n}\nSystem.out.println(server.isClosed() + " " + service.isClosed());')),
    95: Q('C', 'Co zapisać w logu serwera o każdej rozmowie?', ['Całą treść z hasłami', 'Tylko słowo „klient”', 'Adres, czas trwania i wynik', 'Nic, dopóki serwer nie przestanie działać'], 'To wystarczy, by znaleźć milczących i zbyt częstych klientów. Sekretów nie zapisuj.'),
    96: Q('C', 'Dopisujesz do logu tekst od klienta. Na co uważać?', ['Tekst może być po polsku', 'Log nie przyjmuje cyfr', 'Znaki końca linii mogą udawać kolejny wpis', 'Każdy wpis musi mieć dokładnie 80 znaków'], 'Zamień \\r i \\n na widoczne znaki i ogranicz długość.'),
    97: Q('B', 'Serwer w pracy obsługuje klientów coraz wolniej, a procesor się nudzi. Co sprawdzić?', ['Kolor konsoli', 'Na co czeka wątek obsługi', 'Długość nazwy komputera', 'Czy port ma parzysty numer'], 'Zrób jstack. Często wątek stoi w readLine() albo czeka na bazę.'),
    98: Q('B', 'Co wypisze:', ['pong', 'nowy pong', 'null', 'nowy'], 'Klient czekał w kolejce, serwer go przyjął, przeczytał i odpowiedział.', S('Socket client = new Socket(home, server.getLocalPort());\nSocket service = server.accept();\nSystem.out.print("nowy ");\nservice.getOutputStream().write("pong\\n".getBytes());\nSystem.out.println(new BufferedReader(new InputStreamReader(client.getInputStream())).readLine());')),
    99: Q('B', 'Rekrutacja: „jak napisać serwer TCP w Javie?”', ['Utworzyć Socket i czekać na null', 'ServerSocket, accept() w pętli, limit czasu i zamykanie klienta', 'Wystarczy new ServerSocket(80), reszta dzieje się sama', 'Zapisać dane do pliku, z którego czyta klient'], 'Dodaj, że jeden wątek obsłuży jednego klienta naraz, i powiedz, jak byś to zmienił.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Przyjmuj w pętli, ograniczaj czas, zamykaj klienta', 'Jeden ServerSocket wystarcza na jednego klienta', 'Klient może się połączyć dopiero po accept()', 'Najpewniejszą synchronizacją jest Thread.sleep()'], 'Do tego błąd jednego klienta łap wewnątrz pętli, a serwer zatrzymuj przez close().'),
  },
  grafiki: [
    { plik: 'q-kolejka', pytania: [14, 15, 66], svg: ['warstwy', { title: 'Kolejka na 2 miejsca, wątek zajęty',
      alt: 'Ala rozmawia, Olek i Ewa czekają w kolejce, Jan nie mieści się i dostaje odmowę albo ciszę.',
      rows: [{ name: 'Ala', desc: 'przyjęta przez accept(), trwa rozmowa', tag: 'rozmowa', tone: 'ok' }, { name: 'Olek', desc: 'połączony, ale nikt mu nie odpowiada', tag: 'miejsce 1', tone: 'host' }, { name: 'Ewa', desc: 'połączona, ale nikt jej nie odpowiada', tag: 'miejsce 2', tone: 'host' }, { name: 'Jan', desc: 'Windows: odmowa, Linux: cisza', tag: 'brak miejsca', tone: 'no' }], note: 'Ala nie zajmuje już miejsca w kolejce.' }] },
    { plik: 'q-limity', pytania: [8, 18, 54], svg: ['warstwy', { title: 'Który limit czego pilnuje?',
      alt: 'Limit na ServerSocket pilnuje accept, limit na Socket jednego odczytu, a własny zegar całej rozmowy.',
      rows: [{ name: 'na ServerSocket', desc: 'nikt nowy nie przychodzi', tag: 'accept()', tone: 'net' }, { name: 'na Socket klienta', desc: 'klient milczy w trakcie rozmowy', tag: 'read()', tone: 'vio' }, { name: 'własny zegar', desc: 'klient wysyła po jednym znaku', tag: 'cała rozmowa', tone: 'host' }], note: 'Dwa pierwsze to setSoTimeout() na różnych obiektach.' }] },
    { plik: 'q-adres', pytania: [30, 31, 32, 64], svg: ['warstwy', { title: 'Kto dostanie się do serwera?',
      alt: '127.0.0.1: tylko ten komputer. 192.168.1.20: sieć przez jedną kartę. 0.0.0.0: wszystkie karty.',
      rows: [{ name: '127.0.0.1', desc: 'tylko programy na tym komputerze', tag: 'najmniej', tone: 'ok' }, { name: '192.168.1.20', desc: 'każdy, kto dojdzie do tej jednej karty', tag: 'jedna karta', tone: 'host' }, { name: '0.0.0.0', desc: 'każdy, kto dojdzie do dowolnej karty', tag: 'wszystkie', tone: 'no' }], note: 'Bez podanego adresu ServerSocket wybiera ostatni wiersz.' }] },
    { plik: 'q-blad', pytania: [34, 35, 100], svg: ['warstwy', { title: 'Drugi klient przysłał bzdurę',
      alt: 'Catch poza pętlą: trzeci klient nieobsłużony. Catch w pętli: trzeci klient obsłużony.',
      rows: [{ name: 'catch poza pętlą', desc: '1: obsłużony, 2: błąd, 3: nikt nie czeka', tag: 'serwer padł', tone: 'no' }, { name: 'catch w pętli', desc: '1: obsłużony, 2: błąd, 3: obsłużony', tag: 'działa dalej', tone: 'ok' }], note: 'W pętli łap IOException i RuntimeException.' }] },
    { plik: 'q-stop', pytania: [21, 24, 81], svg: ['przeplyw', { title: 'Łagodne zatrzymanie serwera',
      alt: 'Najpierw close na ServerSocket, accept rzuca wyjątek, trwające rozmowy się kończą, potem program wychodzi.',
      steps: [{ code: 'close()', lines: ['na', 'ServerSocket'], tone: 'net' }, { code: 'accept()', lines: ['rzuca', 'SocketException'], tone: 'host' }, { code: 'rozmowy', lines: ['obecne trwają', 'do końca'], tone: 'vio' }, { code: 'join()', lines: ['wątki skończyły,', 'program wychodzi'], tone: 'ok' }],
      note: 'Nowi klienci od pierwszego kroku dostają odmowę.' }] },
  ],
};
