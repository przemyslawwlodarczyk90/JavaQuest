// 06/07 Serwer wielowatkowy
const imp = (...n) => n.length ? [...new Set(n)].sort().map(x => `import java.${x};\n`).join('') + '\n' : '';
const wciecie = (t, n) => t.split('\n').map(x => x ? ' '.repeat(n) + x : x).join('\n');
const main = (body, wyj = 'Exception') => `public static void main(String[] args)${wyj ? ' throws ' + wyj : ''} {\n${wciecie(body, 4)}\n}`;
const M = (klasy, main) => 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n' + (klasy ? wciecie(klasy, 4) + '\n\n' : '') + '    public static void main(String[] args) throws Exception {\n' + wciecie(main, 8) + '\n    }\n}';
const IA = 'net.InetAddress', SS = 'net.ServerSocket', SO = 'net.Socket', IOE = 'io.IOException', BR = 'io.BufferedReader', ISR = 'io.InputStreamReader', SC = 'nio.charset.StandardCharsets', LI = 'util.List', AL = 'util.ArrayList', MAP = 'util.Map', SET = 'util.Set';
const C = 'util.concurrent.', ES = C + 'ExecutorService', EX = C + 'Executors', E1 = C + 'Executor', FU = C + 'Future', CDL = C + 'CountDownLatch', TU = C + 'TimeUnit', CHM = C + 'ConcurrentHashMap', CB = C + 'CyclicBarrier', AI = C + 'atomic.AtomicInteger', SEM = C + 'Semaphore', REJ = C + 'RejectedExecutionException', STE = 'net.SocketTimeoutException';
const S_IMP = [IA, SS, SO, IOE, BR, ISR, SC, E1, REJ];
const SERWER = `interface Talk {
    void with(Socket client) throws Exception; // cała rozmowa z jednym klientem
}

// jeden wątek przyjmuje klientów, a rozmowy prowadzi pula
static ServerSocket start(Executor pool, Talk talk) throws IOException {
    ServerSocket server = new ServerSocket(0, 200, InetAddress.getLoopbackAddress());
    Thread.ofPlatform().daemon().name("przyjmuje").start(() -> {
        while (true) {
            try {
                Socket client = server.accept();
                pool.execute(() -> {
                    try (client) {
                        client.setSoTimeout(3000);
                        talk.with(client);
                    } catch (Exception e) {
                        System.out.println("rozmowa przerwana: " + e.getClass().getSimpleName());
                    }
                });
            } catch (IOException | RejectedExecutionException e) {
                if (server.isClosed()) return;
            }
        }
    });
    return server;
}

static BufferedReader reader(Socket socket) throws IOException {
    return new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
}

static void send(Socket socket, String line) throws IOException {
    socket.getOutputStream().write((line + "\\n").getBytes(StandardCharsets.UTF_8));
}

static Socket connect(ServerSocket server) throws IOException {
    Socket socket = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort());
    socket.setSoTimeout(5000);
    return socket;
}

static String ask(ServerSocket server, String line) throws IOException {
    try (Socket socket = connect(server)) {
        send(socket, line);
        return reader(socket).readLine();
    }
}

`;
const POOL = 'ExecutorService pool = Executors.newFixedThreadPool';
const V = 'Executors.newVirtualThreadPerTaskExecutor()';
// Q(poprawna litera, pytanie, [A, B, C, D], wyjasnienie, kod?)
const Q = (ok, q, o, w, kod) => ({ q, A: o[0], B: o[1], C: o[2], D: o[3], ok, w, ...(kod ? { kod } : {}) });
module.exports = {
  teoria: [
    { naglowek: 'O czym jest ta lekcja', tekst: 'Serwer z jednym wątkiem obsługuje jedną osobę naraz. Reszta czeka. Teraz każdy klient dostanie własny wątek. Zobaczysz też, co trzeba przy tym pilnować: liczby wątków, wspólnych danych i milczących klientów.' },
    { naglowek: 'Problem serwera jednowątkowego', nowyNaglowek: 'Jeden wątek to za mało', tekst: 'Większość rozmowy to czekanie: na klienta, bazę, inny serwer. Wątek stoi, choć procesor nic nie robi. Dlatego warto rozmawiać z wieloma klientami naraz, nawet na jednym procesorze.' },
    { naglowek: 'Restauracja z jednym kelnerem vs kelnerem na klienta', nowyNaglowek: 'Kelnerzy w restauracji', tekst: 'Jedna osoba wita gości przy drzwiach i od razu wraca po następnych. Stolikami zajmują się kelnerzy. Kelner na każdego gościa to wątek na klienta. Stała liczba kelnerów to **pula**. Gdy wszyscy są zajęci, goście czekają albo słyszą „nie ma miejsc”.' },
    { naglowek: 'Przepływ wątek-na-klienta', nowyNaglowek: 'Kto co robi?', tekst: 'Wątek przyjmujący nigdy nie rozmawia z klientem:', kod: '', grafika: { plik: 'co', svg: ['przeplyw', { title: 'Droga klienta w serwerze z pulą',
      alt: 'Jeden wątek wywołuje accept i oddaje gniazdo puli, a wątki puli prowadzą rozmowy i zamykają gniazda.',
      steps: [{ code: 'accept()', lines: ['jeden wątek,', 'tylko przyjmuje'], tone: 'net' }, { code: 'execute()', lines: ['oddaje', 'gniazdo puli'], tone: 'vio' }, { code: 'rozmowa', lines: ['osobny wątek', 'na klienta'], tone: 'ok' }, { code: 'close()', lines: ['gniazdo zamyka', 'ten, kto rozmawiał'], tone: 'host' }], note: 'Po execute() pierwszy wątek od razu wraca do accept().' }] } },
    { naglowek: 'Wzorzec „wątek na klienta” (thread-per-connection)', nowyNaglowek: 'Praktyka: najprostsza wersja', tekst: 'Jedna zmiana w pętli wystarczy, by klienci przestali na siebie czekać:', kod: `while (true) {
    Socket client = server.accept();
    Thread.ofVirtual().start(() -> talk(client)); // rozmowa obok
}

static void talk(Socket client) {
    try (client) {                                // zamyka ten, kto rozmawia
        client.setSoTimeout(5000);
        handle(client);
    } catch (IOException e) {
        log("klient: " + e);                      // błąd nie dotyka innych
    }
}` },
    { naglowek: 'Bezpieczna, ograniczona wersja demo', nowyNaglowek: 'Praktyka: pula z zatrzymaniem', tekst: '`ExecutorService` ogranicza liczbę rozmów i pozwala zaczekać na ich koniec:', kod: `ExecutorService pool = Executors.newFixedThreadPool(50);

// pętla serwera
pool.execute(() -> talk(server.accept()));   // ŹLE: accept() trafił do puli
Socket client = server.accept();             // dobrze: najpierw przyjmij
pool.execute(() -> talk(client));

// zatrzymanie
server.close();                              // 1. nikogo nowego
pool.shutdown();                             // 2. żadnych nowych zadań
pool.awaitTermination(10, TimeUnit.SECONDS); // 3. dokończ rozmowy` },
    { naglowek: 'Jak zaprojektować wielowątkowy serwer TCP', nowyNaglowek: 'Skąd wziąć wątki?', tekst: 'Trzy możliwości różnią się tym, co stanie się przy dużym ruchu:', kod: '', grafika: { plik: 'narzedzie', svg: ['warstwy', { title: '10 000 klientów naraz',
      alt: 'Nowy zwykły wątek: ryzyko braku pamięci. Pula 50: reszta czeka. Wątki wirtualne: wszyscy, ale trzeba chronić bazę.',
      rows: [{ name: 'new Thread()', desc: '10 000 wątków systemu, może zabraknąć pamięci', tag: 'ryzyko', tone: 'no' }, { name: 'pula 50', desc: '50 rozmów naraz, reszta czeka w kolejce', tag: 'kolejka', tone: 'host' }, { name: 'wątki wirtualne', desc: 'wszystkie rozmowy naraz, wątek jest lekki', tag: 'Java 21+', tone: 'ok' }], note: 'Przy wątkach wirtualnych osobno ogranicz np. połączenia z bazą.' }] } },
    { naglowek: 'Każdy klient dostaje własny obiekt Socket', nowyNaglowek: 'Co jest wspólne?', tekst: 'Zmienne w metodzie `talk()` ma każda rozmowa osobno. **Pola** serwera widzą wszystkie wątki naraz. Imię klienta w polu to przepis na odpowiedź dla niewłaściwej osoby. Liczniki trzymaj w `AtomicInteger`, a listę klientów w `ConcurrentHashMap`.' },
    { naglowek: 'Gdzie to spotkasz w praktyce', tekst: '- Tomcat ma domyślnie pulę 200 wątków na zapytania.\n- Czat i gry: jedna wiadomość idzie do wielu gniazd.\n- Kontroler Springa działa w wielu wątkach naraz.\n- `spring.threads.virtual.enabled=true` włącza wątki wirtualne.\n- Serwery Netty mają kilka wątków, które nigdy nie czekają na jednego klienta.' },
    { naglowek: 'Pułapka: nieograniczona liczba wątków przy dużym ruchu', nowyNaglowek: 'Pułapki', tekst: '- Milczący klienci zajmują całą pulę. Limit czasu jest konieczny.\n- `submit()` chowa wyjątek w `Future`. Użyj `execute()` albo własnego `try`.\n- `Executors.newFixedThreadPool()` ma kolejkę bez limitu, więc pamięć też może się skończyć.\n- Gniazdo zamknięte w wątku przyjmującym urwie rozmowę.\n- Dwa wątki piszące do jednego gniazda mogą pomieszać linie.' },
    { naglowek: 'Nieograniczone tworzenie wątków przy każdym połączeniu', nowyNaglowek: 'Źle: trzy błędy naraz', tekst: 'Ten serwer działa na pokazie, a psuje się przy ruchu:', kod: `private String name;                       // wspólne dla wszystkich klientów!

try (Socket client = server.accept()) {    // zamknie gniazdo za wcześnie
    new Thread(() -> {                     // bez limitu liczby wątków
        name = readLine(client);
        send(client, "Witaj, " + name);    // może to imię kogoś innego
    }).start();
}` },
    { naglowek: 'Naprawa: ExecutorService z ograniczoną pulą', nowyNaglowek: 'Dobrze: limit i jasna odmowa', tekst: 'Pula, krótka kolejka i odpowiedź „zajęte”, gdy brakuje miejsca:', kod: `var pool = new ThreadPoolExecutor(50, 50, 0, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(100));

Socket client = server.accept();
try {
    pool.execute(() -> talk(client));      // imię trzyma zmienna w talk()
} catch (RejectedExecutionException e) {
    try (client) {
        send(client, "zajęte, spróbuj za chwilę");
    }
}` },
    { naglowek: 'Kiedy używać wątku na klienta, a kiedy puli', nowyNaglowek: 'Kiedy co wybrać?', tekst: '- Kilku klientów, narzędzie: jeden wątek.\n- Dużo czekania i Java 21+: wątek wirtualny na klienta.\n- Dużo liczenia: pula wielkości liczby rdzeni.\n- Starsza Java: pula z limitem kolejki.\n- Strona lub API: Spring Boot, który ma to gotowe.' },
    { naglowek: 'Podsumowanie', tekst: 'Jeden wątek przyjmuje, inne rozmawiają. Gniazdo zamyka ten, kto z nim rozmawia. Dane klienta trzymaj w zmiennych metody, a wspólne w bezpiecznych klasach. Ustaw limit czasu i limit klientów. Przy zatrzymaniu: nikogo nowego, dokończ obecnych, dopiero potem przerywaj.' },
  ],
  zamiany: [], zostawUkosniki: true,
  zadania: {
    1: { prompt: 'Uruchom serwer echo, w którym każda rozmowa ma własny wątek. Połącz dwóch klientów naraz i zadaj pytania w odwrotnej kolejności niż łączenie.', hint: 'Drugi klient dostanie odpowiedź, choć pierwszy jeszcze milczy.', solution: imp(...S_IMP, ES, EX) + SERWER + main(`try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> send(client, "echo " + reader(client).readLine()));
     Socket ala = connect(server); Socket olek = connect(server)) {
    send(olek, "Olek"); // Ala połączyła się pierwsza, ale milczy
    System.out.println(reader(olek).readLine()); // echo Olek
    send(ala, "Ala");
    System.out.println(reader(ala).readLine()); // echo Ala
}`) },
    2: { prompt: 'Trzej klienci naraz wysyłają słowa, a serwer odsyła je wielkimi literami. Wypisz odpowiedzi w kolejności klientów, nie w kolejności nadejścia.', hint: 'Zbierz Future w liście i czytaj po kolei. toUpperCase(Locale.ROOT).', solution: imp(...S_IMP, ES, EX, FU, LI, AL, 'util.Locale') + SERWER + main(`try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client ->
             send(client, reader(client).readLine().toUpperCase(Locale.ROOT)))) {
    List<Future<String>> answers = new ArrayList<>();
    for (String word : List.of("żaba", "kot", "lis")) {
        answers.add(pool.submit(() -> ask(server, word)));
    }
    for (Future<String> answer : answers) System.out.println(answer.get()); // ŻABA, KOT, LIS
}`) },
    3: { prompt: 'Odpowiedź trwa 200 ms. Zmierz, jak długo trzej klienci czekają razem, gdy serwer ma jeden wątek, a jak długo przy trzech.', hint: 'Ta sama metoda, różna wielkość puli. Klientów połącz od razu.', solution: imp(...S_IMP, ES, EX, LI, AL) + SERWER + `static long measure(int threads) throws IOException {
    try (${POOL}(threads);
         ServerSocket server = start(pool, client -> {
             Thread.sleep(200); // np. pytanie do bazy
             send(client, "gotowe");
         })) {
        long start = System.nanoTime();
        List<Socket> clients = new ArrayList<>();
        for (int i = 0; i < 3; i++) clients.add(connect(server));
        for (Socket client : clients) {
            reader(client).readLine();
            client.close();
        }
        return (System.nanoTime() - start) / 1_000_000;
    }
}

` + main(`long one = measure(1), three = measure(3);
System.out.println("jeden wątek co najmniej 600 ms: " + (one >= 590)); // true
System.out.println("trzy wątki poniżej 500 ms: " + (three < 500)); // true, zwykle ok. 200
// Procesor w tym czasie nic nie robił. Zyskaliśmy, bo wątki czekały jednocześnie.`) },
    4: { prompt: 'Zaczekaj na koniec trzech rozmów przez CountDownLatch. Jedna rozmowa kończy się wyjątkiem, a licznik i tak ma dojść do zera.', hint: 'countDown() w finally. Do await() podaj limit czasu.', solution: imp(...S_IMP, ES, EX, CDL, TU, LI) + SERWER + main(`CountDownLatch finished = new CountDownLatch(3);
System.out.println("przed: " + finished.getCount()); // 3
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         try {
             send(client, "połowa to " + Integer.parseInt(reader(client).readLine()) / 2);
         } finally {
             finished.countDown(); // także po wyjątku
         }
     })) {
    for (String text : List.of("10", "ala", "8")) {
        System.out.println(text + " -> " + ask(server, text)); // dla „ala” null, bo rozmowa się urwała
    }
    System.out.println("wszyscy skończyli: " + finished.await(3, TimeUnit.SECONDS)); // true
}
System.out.println("po: " + finished.getCount()); // 0`) },
    5: { prompt: 'Połącz milczącego klienta i sprawdź, czy inny dostanie odpowiedź. Porównaj pulę z jednym wątkiem i z dwoma.', hint: 'Drugiemu klientowi ustaw limit 300 ms.', solution: imp(...S_IMP, ES, EX, STE) + SERWER + `static String test(int threads) throws IOException {
    try (${POOL}(threads);
         ServerSocket server = start(pool, client -> {
             String line = reader(client).readLine();
             if (line != null) send(client, "cześć " + line);
         });
         Socket silent = connect(server); Socket olek = connect(server)) {
        olek.setSoTimeout(300);
        send(olek, "Olek");
        return reader(olek).readLine();
    } catch (SocketTimeoutException e) {
        return "brak odpowiedzi";
    }
}

` + main(`System.out.println("1 wątek: " + test(1)); // brak odpowiedzi, zajął go milczek
System.out.println("2 wątki: " + test(2)); // cześć Olek
// Dwóch milczących zablokuje pulę z dwoma wątkami. Pomaga dopiero limit czasu.`) },
    6: { prompt: 'Nadaj wątkom rozmów nazwy „klient-1”, „klient-2”… i wypisz, kto obsłużył klienta oraz kto przyjął połączenie.', hint: 'Thread.ofPlatform().name("klient-", 1).factory() podaj do puli.', solution: imp(...S_IMP, ES, EX, C + 'ThreadFactory') + SERWER + main(`ThreadFactory names = Thread.ofPlatform().name("klient-", 1).factory();
try (ExecutorService pool = Executors.newFixedThreadPool(2, names);
     ServerSocket server = start(pool, client -> send(client, Thread.currentThread().getName()))) {
    System.out.println(ask(server, "")); // klient-1
    System.out.println(ask(server, "")); // klient-2
    System.out.println(ask(server, "")); // klient-1 lub klient-2: wątki wracają do pracy
    boolean accepting = Thread.getAllStackTraces().keySet().stream().anyMatch(t -> t.getName().equals("przyjmuje"));
    System.out.println("wątek „przyjmuje” działa: " + accepting); // true
}
// Bez nazw w zrzucie wątków zobaczysz tylko pool-1-thread-7.`) },
    7: { prompt: 'Sześciu klientów trafia do puli z dwoma wątkami. Policz największą liczbę rozmów trwających naraz.', hint: 'Zwiększ licznik na początku, zmniejsz w finally. Maksimum: accumulateAndGet(…, Math::max).', solution: imp(...S_IMP, ES, EX, LI, AL, AI) + SERWER + main(`AtomicInteger active = new AtomicInteger(), most = new AtomicInteger();
try (${POOL}(2);
     ServerSocket server = start(pool, client -> {
         most.accumulateAndGet(active.incrementAndGet(), Math::max);
         try {
             Thread.sleep(50);
             send(client, "ok");
         } finally {
             active.decrementAndGet();
         }
     })) {
    List<Socket> clients = new ArrayList<>();
    for (int i = 0; i < 6; i++) clients.add(connect(server));
    int ok = 0;
    for (Socket client : clients) {
        if ("ok".equals(reader(client).readLine())) ok++;
        client.close();
    }
    System.out.println("obsłużeni: " + ok + ", naraz najwyżej: " + most.get()); // 6 i 2
}
System.out.println("trwa teraz: " + active.get()); // 0`) },
    8: { prompt: 'Czterej klienci zwiększają wspólny licznik po 1000 razy. Pokaż, że zwykły int gubi zmiany, a AtomicInteger nie.', hint: 'Żeby błąd był widoczny, rozdziel odczyt i zapis przez Thread.yield().', solution: imp(...S_IMP, ES, EX, AI, FU, LI, AL) + SERWER + `static int plain; // pole wspólne dla wszystkich rozmów

` + main(`AtomicInteger safe = new AtomicInteger();
try (${POOL}(4);
     ExecutorService clients = Executors.newFixedThreadPool(4);
     ServerSocket server = start(pool, client -> {
         int times = Integer.parseInt(reader(client).readLine());
         for (int i = 0; i < times; i++) {
             int old = plain;
             Thread.yield(); // tu może wejść inny wątek
             plain = old + 1;
             safe.incrementAndGet();
         }
         send(client, "ok");
     })) {
    List<Future<String>> answers = new ArrayList<>();
    for (int i = 0; i < 4; i++) answers.add(clients.submit(() -> ask(server, "1000")));
    for (Future<String> answer : answers) answer.get();
}
System.out.println("AtomicInteger: " + safe.get()); // 4000
System.out.println("int zgubił zmiany: " + (plain < 4000)); // true`) },
    9: { prompt: 'Serwer trzyma imię klienta w polu. Pokaż, że Ala może dostać powitanie Olka. Napraw to zmienną lokalną.', hint: 'CyclicBarrier zatrzyma obie rozmowy między zapisem a odpowiedzią.', solution: imp(...S_IMP, ES, EX, FU, CB) + SERWER + `static volatile String shared; // jedno pole na wszystkich klientów

static String test(boolean useField) throws Exception {
    CyclicBarrier both = new CyclicBarrier(2);
    try (ExecutorService pool = ${V};
         ServerSocket server = start(pool, client -> {
             String mine = reader(client).readLine();
             shared = mine;
             both.await(); // obie rozmowy zapisały już imię
             send(client, "Witaj, " + (useField ? shared : mine));
         })) {
        Future<String> ala = pool.submit(() -> ask(server, "Ala"));
        String olek = ask(server, "Olek");
        return ala.get().equals(olek) ? "obie osoby dostały to samo imię" : ala.get() + " | " + olek;
    }
}

` + main(`System.out.println("pole: " + test(true)); // obie osoby dostały to samo imię
System.out.println("zmienna: " + test(false)); // Witaj, Ala | Witaj, Olek
// Ten sam błąd zrobisz w kontrolerze Springa, bo jeden obiekt obsługuje wszystkie zapytania.`) },
    10: { prompt: 'Każdy klient wysyła kilka liczb i słowo „suma”. Odeślij jego własną sumę, a po wszystkim wypisz sumę od wszystkich.', hint: 'Suma klienta to zmienna w rozmowie. Wspólna: LongAdder.', solution: imp(...S_IMP, ES, EX, LI, 'util.concurrent.atomic.LongAdder') + SERWER + main(`LongAdder total = new LongAdder(); // wspólny, bezpieczny
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         BufferedReader in = reader(client);
         int sum = 0; // tylko ta rozmowa
         String line;
         while ((line = in.readLine()) != null && !line.equals("suma")) {
             sum += Integer.parseInt(line);
             total.add(Integer.parseInt(line));
         }
         send(client, "twoja suma " + sum);
     });
     Socket ala = connect(server); Socket olek = connect(server)) {
    for (int i : List.of(1, 2, 3)) { // rozmowy się przeplatają
        send(ala, "" + i);
        send(olek, "" + i * 100);
    }
    send(ala, "suma");
    send(olek, "suma");
    System.out.println("Ala: " + reader(ala).readLine()); // 6
    System.out.println("Olek: " + reader(olek).readLine()); // 600
}
System.out.println("razem: " + total.sum()); // 606`) },
    11: { prompt: 'Zatrzymaj serwer w trakcie rozmowy: zamknij port, wywołaj shutdown() i zaczekaj. Klient ma dostać odpowiedź, a nowe zadanie odmowę.', hint: 'shutdown() pozwala dokończyć, awaitTermination() czeka z limitem.', solution: imp(...S_IMP, ES, EX, CDL, TU) + SERWER + main(`CountDownLatch talking = new CountDownLatch(1);
${POOL}(2);
ServerSocket server = start(pool, client -> {
    talking.countDown();
    Thread.sleep(200); // długa odpowiedź
    send(client, "zapisano");
});
try (Socket client = connect(server)) {
    talking.await();
    server.close(); // 1. nikogo nowego
    pool.shutdown(); // 2. żadnych nowych zadań
    try {
        pool.execute(() -> System.out.println("nie powinno ruszyć"));
    } catch (RejectedExecutionException e) {
        System.out.println("nowe zadanie: odmowa");
    }
    System.out.println("rozmowy skończone: " + pool.awaitTermination(3, TimeUnit.SECONDS)); // 3. true
    System.out.println("klient dostał: " + reader(client).readLine()); // zapisano
}`) },
    12: { prompt: 'Zrób logowanie do czatu: imię może być zajęte tylko raz. Gdy dwie osoby naraz podadzą „Ala”, wejdzie jedna. Po wyjściu imię się zwalnia.', hint: 'ConcurrentHashMap.putIfAbsent() sprawdza i wpisuje w jednym kroku.', solution: imp(...S_IMP, ES, EX, FU, MAP, CHM, 'util.TreeSet', SET) + SERWER + main(`Map<String, Socket> online = new ConcurrentHashMap<>();
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         BufferedReader in = reader(client);
         String name = in.readLine();
         if (online.putIfAbsent(name, client) != null) {
             send(client, "zajęte");
             return;
         }
         try {
             send(client, "witaj");
             in.readLine(); // zostaje na czacie, aż się rozłączy
         } finally {
             online.remove(name);
         }
     });
     Socket first = connect(server); Socket second = connect(server)) {
    send(first, "Ala");
    send(second, "Ala");
    Set<String> answers = new TreeSet<>(); // nie wiadomo, kto wygra
    answers.add(reader(first).readLine());
    answers.add(reader(second).readLine());
    System.out.println(answers + ", na czacie: " + online.keySet()); // [witaj, zajęte], [Ala]
    first.close();
    second.close();
    while (!online.isEmpty()) Thread.sleep(5); // serwer zauważa wyjście
    System.out.println("po wyjściu: " + ask(server, "Ala")); // witaj
}
// containsKey() i put() osobno wpuściłyby czasem obie osoby.`) },
    13: { prompt: 'Trzej klienci wysyłają naraz „duże kot”, „długość kot” i „lataj”. Polecenia trzymaj w mapie nazwa → funkcja.', hint: 'Map.of() jest niezmienna, więc wiele wątków może ją czytać bez blokad.', solution: imp(...S_IMP, ES, EX, FU, LI, AL, MAP, 'util.function.UnaryOperator') + SERWER + `static final Map<String, UnaryOperator<String>> COMMANDS = Map.of(
        "duże", String::toUpperCase,
        "długość", text -> "" + text.length());

static String answer(String line) {
    String[] parts = line.split(" ", 2);
    UnaryOperator<String> command = COMMANDS.get(parts[0]);
    return command == null ? "nie znam: " + parts[0] : command.apply(parts.length == 2 ? parts[1] : "");
}

` + main(`try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> send(client, answer(reader(client).readLine())))) {
    List<Future<String>> answers = new ArrayList<>();
    for (String line : List.of("duże kot", "długość kot", "lataj")) {
        answers.add(pool.submit(() -> ask(server, line)));
    }
    for (Future<String> answer : answers) System.out.println(answer.get()); // KOT, 3, nie znam: lataj
}`) },
    14: { prompt: 'Zapisz czas każdej rozmowy i na koniec wypisz liczbę, najkrótszy, najdłuższy oraz średni. Rozmowy trwają 50, 100 i 150 ms.', hint: 'ConcurrentLinkedQueue na wyniki, summaryStatistics() po zamknięciu puli.', solution: imp(...S_IMP, ES, EX, LI, AL, 'util.LongSummaryStatistics', 'util.Queue', C + 'ConcurrentLinkedQueue') + SERWER + main(`Queue<Long> times = new ConcurrentLinkedQueue<>();
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         long start = System.nanoTime();
         try {
             Thread.sleep(Integer.parseInt(reader(client).readLine()));
             send(client, "ok");
         } finally {
             times.add((System.nanoTime() - start) / 1_000_000);
         }
     })) {
    for (int ms : List.of(50, 100, 150)) ask(server, "" + ms);
} // zamknięcie puli czeka na wszystkie rozmowy
LongSummaryStatistics stats = times.stream().mapToLong(Long::longValue).summaryStatistics();
System.out.println("rozmów: " + stats.getCount()); // 3
System.out.printf("ok. %d, %d, średnio %.0f ms%n", stats.getMin() / 50 * 50, stats.getMax() / 50 * 50,
        Math.floor(stats.getAverage() / 50) * 50); // ok. 50, 150, średnio 100
// Średnia ukrywa pojedyncze bardzo wolne rozmowy. Patrz też na najdłuższą.`) },
    15: { prompt: 'Porównaj execute() i submit(): zadanie rzuca wyjątek. Kiedy zobaczysz błąd, a kiedy zniknie bez śladu?', hint: 'submit() chowa wyjątek w Future. Odda go dopiero get().', solution: imp(ES, EX, FU, C + 'ExecutionException', C + 'ThreadFactory') + main(`ThreadFactory factory = task -> {
    Thread thread = new Thread(task);
    thread.setUncaughtExceptionHandler((t, e) -> System.out.println("widać: " + e.getMessage()));
    return thread;
};
try (ExecutorService pool = Executors.newSingleThreadExecutor(factory)) {
    pool.execute(() -> { throw new IllegalStateException("błąd z execute"); }); // widać: błąd z execute
    Future<?> result = pool.submit(() -> { throw new IllegalStateException("błąd z submit"); });
    try {
        result.get();
    } catch (ExecutionException e) {
        System.out.println("dopiero po get(): " + e.getCause().getMessage());
    }
    pool.submit(() -> { throw new IllegalStateException("tego nie zobaczysz"); }); // cisza
}
System.out.println("koniec");
// Dlatego w rozmowie z klientem łap wyjątki samemu i zapisuj je do logu.`) },
    16: { prompt: 'Wpuszczaj najwyżej dwóch klientów naraz. Trzeci ma od razu usłyszeć „zajęte”. Gdy ktoś wyjdzie, miejsce się zwalnia.', hint: 'Semaphore.tryAcquire() nie czeka. release() w finally.', solution: imp(...S_IMP, ES, EX, SEM) + SERWER + main(`Semaphore places = new Semaphore(2);
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         if (!places.tryAcquire()) {
             send(client, "zajęte");
             return; // bez release(), bo miejsca nie dostał
         }
         try {
             send(client, "wchodź");
             reader(client).readLine(); // siedzi, aż się rozłączy
         } finally {
             places.release();
         }
     })) {
    Socket ala = connect(server);
    System.out.println("Ala: " + reader(ala).readLine()); // wchodź
    try (Socket olek = connect(server)) {
        System.out.println("Olek: " + reader(olek).readLine()); // wchodź
        try (Socket ewa = connect(server)) {
            System.out.println("Ewa: " + reader(ewa).readLine()); // zajęte
        }
        ala.close();
        while (places.availablePermits() == 0) Thread.sleep(5);
        try (Socket jan = connect(server)) {
            System.out.println("Jan po wyjściu Ali: " + reader(jan).readLine()); // wchodź
        }
    }
}`) },
    17: { prompt: 'Pokaż na żywo liczbę połączonych klientów. Połącz trzech, rozłącz jednego, potem resztę. Licznik nie może się pomylić, gdy klient zniknie nagle.', hint: 'incrementAndGet() na początku, decrementAndGet() w finally.', solution: imp(...S_IMP, ES, EX, AI, LI, AL) + SERWER + `static void waitFor(AtomicInteger counter, int value) throws InterruptedException {
    for (int i = 0; i < 400 && counter.get() != value; i++) Thread.sleep(5); // najwyżej 2 s
    System.out.println("połączonych: " + counter.get());
}

` + main(`AtomicInteger online = new AtomicInteger();
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         online.incrementAndGet();
         try {
             BufferedReader in = reader(client);
             while (in.readLine() != null) { } // do rozłączenia
         } finally {
             online.decrementAndGet(); // także po wyjątku i limicie czasu
         }
     })) {
    List<Socket> clients = new ArrayList<>();
    for (int i = 0; i < 3; i++) clients.add(connect(server));
    waitFor(online, 3); // połączonych: 3
    clients.get(0).close();
    waitFor(online, 2); // połączonych: 2
    clients.get(1).close();
    clients.get(2).close();
    waitFor(online, 0); // połączonych: 0
}`) },
    18: { prompt: 'Trzej klienci: jeden milczy. Serwer daje 300 ms na wiadomość. Pokaż, że limit dotknął tylko milczącego.', hint: 'Limit ustaw na gnieździe klienta w jego rozmowie. Milczący dostanie pożegnanie.', solution: imp(...S_IMP, ES, EX, STE) + SERWER + main(`try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         client.setSoTimeout(300);
         try {
             send(client, "cześć " + reader(client).readLine());
         } catch (SocketTimeoutException e) {
             send(client, "za długo, rozłączam");
         }
     });
     Socket silent = connect(server)) {
    System.out.println(ask(server, "Ala")); // cześć Ala
    System.out.println(ask(server, "Olek")); // cześć Olek
    System.out.println("milczek: " + reader(silent).readLine()); // za długo, rozłączam
}`) },
    19: { prompt: 'Zrób czat: linia od jednej osoby trafia do wszystkich pozostałych. Sprawdź trzy osoby i wyjście jednej z nich.', hint: 'Mapa imię → gniazdo. Błąd wysyłania do jednej osoby nie może przerwać pętli.', solution: imp(...S_IMP, ES, EX, MAP, CHM) + SERWER + `static final Map<String, Socket> ONLINE = new ConcurrentHashMap<>();

static void broadcast(String from, String text) {
    ONLINE.forEach((name, socket) -> {
        if (name.equals(from)) return;
        try {
            synchronized (socket) { // dwie wiadomości naraz nie pomieszają liter
                send(socket, from + ": " + text);
            }
        } catch (IOException e) {
            System.out.println(name + " zniknął"); // reszta i tak dostanie
        }
    });
}

static void chat(Socket client) throws IOException {
    BufferedReader in = reader(client);
    String name = in.readLine();
    ONLINE.put(name, client);
    try {
        send(client, "jesteś na czacie");
        String line;
        while ((line = in.readLine()) != null) broadcast(name, line);
    } finally {
        ONLINE.remove(name);
        broadcast(name, "wychodzę");
    }
}

static BufferedReader join(Socket socket, String name) throws IOException {
    BufferedReader in = reader(socket);
    send(socket, name);
    in.readLine(); // powitanie: serwer już nas zapisał
    return in;
}

` + main(`try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> chat(client));
     Socket ala = connect(server); Socket olek = connect(server); Socket ewa = connect(server)) {
    BufferedReader alaIn = join(ala, "Ala"), olekIn = join(olek, "Olek"), ewaIn = join(ewa, "Ewa");
    send(ala, "hej!");
    System.out.println("Olek widzi: " + olekIn.readLine()); // Ala: hej!
    System.out.println("Ewa widzi: " + ewaIn.readLine()); // Ala: hej!
    ewa.close();
    System.out.println("Ala widzi: " + alaIn.readLine()); // Ewa: wychodzę
}`) },
    20: { prompt: 'Jeden uczestnik czatu ma bardzo wolne łącze. Daj każdemu własną skrzynkę na 3 wiadomości. Gdy jest pełna, rozłącz tylko jego.', hint: 'ArrayBlockingQueue.offer() nie czeka. Sieć nie jest tu potrzebna.', solution: imp('util.List', C + 'ArrayBlockingQueue', C + 'BlockingQueue') + `static class Member {
    final String name;
    final BlockingQueue<String> box = new ArrayBlockingQueue<>(3); // opróżnia ją osobny wątek piszący
    boolean active = true;

    Member(String name) {
        this.name = name;
    }

    void deliver(String message) {
        if (active && !box.offer(message)) {
            active = false;
            System.out.println(name + " nie nadąża, rozłączam");
        }
    }
}

` + main(`Member fast = new Member("Ala"), slow = new Member("Olek");
int read = 0;
for (int i = 1; i <= 6; i++) {
    for (Member member : List.of(slow, fast)) member.deliver("wiadomość " + i);
    if (fast.box.poll() != null) read++; // Ala odbiera na bieżąco, Olek nie
}
System.out.println("Ala odebrała: " + read); // 6
System.out.println("Olek ma w skrzynce: " + slow.box.size() + ", aktywny: " + slow.active); // 3, false
// Zwykłe wysyłanie w pętli stanęłoby na Olku i Ala też by czekała.`, '') },
    21: { prompt: 'Dwie osoby wypłacają naraz po 80 zł z konta, na którym jest 100 zł. Dokładnie jedna wypłata może się udać. Powtórz próbę 200 razy.', hint: 'Sprawdzenie i zmianę obejmij jednym synchronized.', solution: imp(...S_IMP, ES, EX, FU) + SERWER + `static class Account {
    private int balance = 100;

    synchronized boolean withdraw(int amount) {
        if (balance < amount) return false; // sprawdzenie i zmiana razem
        balance -= amount;
        return true;
    }

    synchronized void reset() {
        balance = 100;
    }
}

` + main(`Account account = new Account();
int correct = 0;
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         int amount = Integer.parseInt(reader(client).readLine());
         send(client, account.withdraw(amount) ? "wypłacono" : "brak środków");
     })) {
    for (int i = 0; i < 200; i++) {
        account.reset();
        Future<String> first = pool.submit(() -> ask(server, "80"));
        String second = ask(server, "80");
        if (!first.get().equals(second)) correct++; // jedna się udała, druga nie
    }
}
System.out.println("poprawnych prób: " + correct + " z 200"); // 200
// Przy dwóch kopiach serwera synchronized nie wystarczy. Wtedy pilnuje tego baza danych.`) },
    22: { prompt: 'Napisz mały test obciążenia: 100 klientów naraz pyta serwer. Policz dobre odpowiedzi, błędy i pomyłki, czyli cudze odpowiedzi.', hint: 'Każdy wysyła własny numer i sprawdza, czy wrócił ten sam.', solution: imp(...S_IMP, ES, EX, AI) + SERWER + main(`AtomicInteger good = new AtomicInteger(), wrong = new AtomicInteger(), failed = new AtomicInteger();
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> send(client, "nr " + reader(client).readLine()))) {
    try (ExecutorService users = ${V}) {
        for (int i = 0; i < 100; i++) {
            int id = i;
            users.execute(() -> {
                try {
                    (ask(server, "" + id).equals("nr " + id) ? good : wrong).incrementAndGet();
                } catch (IOException | RuntimeException e) {
                    failed.incrementAndGet();
                }
            });
        }
    } // czeka na wszystkich użytkowników
}
System.out.println("dobre " + good + ", cudze " + wrong + ", błędy " + failed); // 100, 0, 0
// Prawdziwe obciążenie sprawdzaj z innego komputera, np. programem k6 albo JMeter.`) },
    23: { prompt: 'Pytanie do wolnego serwera pogody trwa 100 ms. Zapamiętuj wynik, by czterej klienci pytający naraz o Kraków wywołali go tylko raz.', hint: 'ConcurrentHashMap.computeIfAbsent() policzy wartość dla klucza raz.', solution: imp(...S_IMP, ES, EX, FU, LI, AL, AI, MAP, CHM) + SERWER + `static final AtomicInteger CALLS = new AtomicInteger();

static String download(String city) {
    CALLS.incrementAndGet();
    try {
        Thread.sleep(100);
    } catch (InterruptedException e) {
        throw new IllegalStateException(e);
    }
    return city + ": 5 stopni";
}

` + main(`Map<String, String> memory = new ConcurrentHashMap<>();
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client ->
             send(client, memory.computeIfAbsent(reader(client).readLine(), city -> download(city))))) {
    List<Future<String>> answers = new ArrayList<>();
    for (int i = 0; i < 4; i++) answers.add(pool.submit(() -> ask(server, "Kraków")));
    for (Future<String> answer : answers) System.out.println(answer.get()); // 4 razy to samo
}
System.out.println("pytań do serwera pogody: " + CALLS.get()); // 1
// Brakuje daty ważności: pogoda sprzed tygodnia to już zła odpowiedź.`) },
    24: { prompt: 'Dziesięciu klientów po 100 ms. Porównaj pulę 2, pulę 10 i wątki wirtualne. Wypisz czas zaokrąglony do setek ms.', hint: 'Oczekuj 10 · 100 / liczba wątków. Klienci niech pytają naraz.', solution: imp(...S_IMP, ES, EX, LI, AL) + SERWER + `static long measure(ExecutorService executor) throws IOException {
    try (executor; ServerSocket server = start(executor, client -> {
        Thread.sleep(100);
        send(client, "ok");
    })) {
        long start = System.nanoTime();
        List<Socket> clients = new ArrayList<>();
        for (int i = 0; i < 10; i++) clients.add(connect(server));
        for (Socket client : clients) {
            reader(client).readLine();
            client.close();
        }
        return (System.nanoTime() - start) / 1_000_000 / 100 * 100;
    }
}

` + main(`System.out.println("pula 2: ok. " + measure(Executors.newFixedThreadPool(2)) + " ms"); // zwykle 500
System.out.println("pula 10: ok. " + measure(Executors.newFixedThreadPool(10)) + " ms"); // zwykle 100
System.out.println("wirtualne: ok. " + measure(${V}) + " ms"); // zwykle 100
// Przy liczeniu zamiast czekania więcej wątków niż rdzeni nic nie da.`) },
    25: { prompt: 'Sprawdź, że serwer zamyka gniazdo w każdym przypadku: po zwykłej rozmowie, po błędzie i po rozłączeniu klienta.', hint: 'Zapisz gniazda w kolejce i sprawdź isClosed() po zamknięciu puli.', solution: imp(...S_IMP, ES, EX, 'util.Queue', C + 'ConcurrentLinkedQueue') + SERWER + main(`Queue<Socket> all = new ConcurrentLinkedQueue<>();
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         all.add(client);
         String line = reader(client).readLine();
         if (line == null) return; // rozłączył się
         send(client, "" + 100 / Integer.parseInt(line)); // dla 0 wyjątek
     })) {
    System.out.println(ask(server, "4")); // 25
    System.out.println(ask(server, "0")); // rozmowa przerwana…, a klient widzi null
    connect(server).close();
    while (all.size() < 3) Thread.sleep(5);
}
System.out.println(all.size() + " gniazda, zamknięte: " + all.stream().allMatch(Socket::isClosed)); // 3, true`) },
    26: { prompt: 'Zbuduj pulę z 1 wątkiem i 1 miejscem w kolejce. Trzeci klient ma dostać „zajęte”. Bez limitu zadania zbierałyby się bez końca.', hint: 'ThreadPoolExecutor z ArrayBlockingQueue rzuca RejectedExecutionException.', solution: imp(IA, SS, SO, IOE, BR, ISR, SC, REJ, CDL, TU, C + 'ArrayBlockingQueue', C + 'ThreadPoolExecutor') + `static void send(Socket socket, String line) throws IOException {
    socket.getOutputStream().write((line + "\\n").getBytes(StandardCharsets.UTF_8));
}

static String read(Socket socket) throws IOException {
    return new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8)).readLine();
}

` + main(`InetAddress home = InetAddress.getLoopbackAddress();
CountDownLatch open = new CountDownLatch(1);
try (ThreadPoolExecutor pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1));
     ServerSocket server = new ServerSocket(0, 10, home)) {
    Socket[] clients = new Socket[3];
    for (int i = 0; i < 3; i++) {
        clients[i] = new Socket(home, server.getLocalPort());
        Socket client = server.accept();
        try {
            pool.execute(() -> {
                try (client) {
                    open.await();
                    send(client, "obsłużony");
                } catch (IOException | InterruptedException e) {
                    System.out.println("przerwane");
                }
            });
        } catch (RejectedExecutionException e) {
            try (client) {
                send(client, "zajęte");
            }
        }
    }
    System.out.println("trzeci: " + read(clients[2])); // zajęte, odpowiedź od razu
    open.countDown();
    System.out.println("pierwszy: " + read(clients[0])); // obsłużony
    System.out.println("drugi: " + read(clients[1])); // obsłużony
    for (Socket client : clients) client.close();
}`) },
    27: { prompt: 'Zatrzymaj serwer, choć klient milczy. Najpierw poczekaj 200 ms, potem przerwij. Sprawdź, czy wystarczy shutdownNow().', hint: 'interrupt() nie budzi zwykłego wątku z odczytu gniazda. Budzi go zamknięcie gniazda.', solution: imp(...S_IMP, ES, EX, TU, SET, CHM) + SERWER + main(`Set<Socket> open = ConcurrentHashMap.newKeySet();
${POOL}(2);
ServerSocket server = start(pool, client -> {
    open.add(client);
    try {
        client.setSoTimeout(0); // celowo bez limitu
        reader(client).readLine();
    } finally {
        open.remove(client);
    }
});
try (Socket silent = connect(server)) {
    while (open.isEmpty()) Thread.sleep(5);
    server.close();
    pool.shutdown();
    System.out.println("grzecznie: " + pool.awaitTermination(200, TimeUnit.MILLISECONDS)); // false
    pool.shutdownNow();
    System.out.println("po interrupt: " + pool.awaitTermination(200, TimeUnit.MILLISECONDS)); // false
    for (Socket socket : open) socket.close();
    System.out.println("po zamknięciu gniazd: " + pool.awaitTermination(2, TimeUnit.SECONDS)); // true
}
// Z limitem czasu na gnieździe wystarczyłby pierwszy krok i chwila cierpliwości.`) },
    28: { prompt: 'Napisz threads(klientówNaSekundę, czasRozmowyMs): ile wątków trzeba. Sprawdź 50 klientów po 200 ms, 10 po 3 s i 1000 po 20 ms. Dodaj 20% zapasu.', hint: 'Średnio trwa naraz: liczba na sekundę razy czas w sekundach.', solution: `static int threads(int perSecond, int millis) {
    double busy = perSecond * millis / 1000.0; // tyle rozmów trwa średnio naraz
    return (int) Math.ceil(busy * 1.2);
}

` + main(`System.out.println(threads(50, 200)); // 12
System.out.println(threads(10, 3000)); // 36, mało klientów, ale długie rozmowy
System.out.println(threads(1000, 20)); // 24, dużo klientów, ale krótkie rozmowy
// Gdy rozmowa z 200 ms wydłuży się do 2 s, zamiast 12 trzeba 120 wątków. Tak wolna baza „wyczerpuje pulę”.`, '') },
    29: { prompt: 'Obsłuż wiadomości jednego klienta zawsze po kolei, a różnych klientów równolegle. Sprawdź kolejność 1, 2, 3 dla Ali i Olka.', hint: 'Jeden wątek czyta rozmowę klienta w pętli, więc kolejność jest zachowana sama.', solution: imp(...S_IMP, ES, EX, LI, MAP, CHM, 'util.ArrayList', 'util.Collections', 'util.TreeMap') + SERWER + main(`Map<String, List<String>> received = new ConcurrentHashMap<>();
try (ExecutorService pool = ${V};
     ServerSocket server = start(pool, client -> {
         BufferedReader in = reader(client);
         String name = in.readLine(), line;
         List<String> mine = received.computeIfAbsent(name, key -> Collections.synchronizedList(new ArrayList<>()));
         while ((line = in.readLine()) != null) {
             Thread.sleep(10); // praca
             mine.add(line);
         }
     });
     Socket ala = connect(server); Socket olek = connect(server)) {
    send(ala, "Ala");
    send(olek, "Olek");
    for (int i = 1; i <= 3; i++) {
        send(ala, "a" + i);
        send(olek, "o" + i);
    }
    while (received.size() < 2) Thread.sleep(5); // obie rozmowy ruszyły, można zamykać port
}
System.out.println(new TreeMap<>(received)); // {Ala=[a1, a2, a3], Olek=[o1, o2, o3]}
// Gdyby każda linia trafiała do puli jako osobne zadanie, kolejność mogłaby się zmienić.`) },
    30: { prompt: 'Złóż klasę ChatServer: limit osób, zajęte imiona, wiadomość do wszystkich, statystyki i łagodne close(). Pokaż dwie osoby i odmowę dla trzeciej.', hint: 'Połącz Semaphore, ConcurrentHashMap i pulę. close() zamyka port, a potem gniazda.', solution: imp(IA, SS, SO, IOE, BR, ISR, SC, ES, EX, SEM, MAP, CHM, AI) + `static BufferedReader reader(Socket socket) throws IOException {
    return new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
}

static void send(Socket socket, String line) throws IOException {
    synchronized (socket) {
        socket.getOutputStream().write((line + "\\n").getBytes(StandardCharsets.UTF_8));
    }
}

static class ChatServer implements AutoCloseable {
    private final ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
    private final ExecutorService pool = ${V};
    private final Map<String, Socket> online = new ConcurrentHashMap<>();
    private final Semaphore places;
    private final AtomicInteger messages = new AtomicInteger();

    ChatServer(int limit) throws IOException {
        places = new Semaphore(limit);
        Thread.ofPlatform().name("przyjmuje").start(this::accept);
    }

    int port() {
        return server.getLocalPort();
    }

    private void accept() {
        while (true) {
            try {
                Socket client = server.accept();
                pool.execute(() -> talk(client));
            } catch (IOException | RuntimeException e) {
                if (server.isClosed()) return;
            }
        }
    }

    private void talk(Socket client) {
        boolean admitted = places.tryAcquire();
        try (client) {
            if (!admitted) {
                send(client, "brak miejsc");
                return;
            }
            client.setSoTimeout(60_000);
            chat(client);
        } catch (IOException e) {
            // klient zniknął albo zamykamy serwer
        } finally {
            if (admitted) places.release();
        }
    }

    private void chat(Socket client) throws IOException {
        BufferedReader in = reader(client);
        String name = in.readLine();
        if (name == null || name.isBlank() || online.putIfAbsent(name, client) != null) {
            send(client, "imię zajęte lub puste");
            return;
        }
        try {
            send(client, "witaj, " + name);
            String line;
            while ((line = in.readLine()) != null) {
                messages.incrementAndGet();
                for (var other : online.entrySet()) {
                    if (other.getKey().equals(name)) continue;
                    try {
                        send(other.getValue(), name + ": " + line);
                    } catch (IOException e) {
                        // tamta rozmowa sama się zakończy
                    }
                }
            }
        } finally {
            online.remove(name);
        }
    }

    @Override
    public void close() throws IOException {
        server.close(); // nikogo nowego
        for (Socket socket : online.values()) socket.close(); // na czacie rozmowa sama się nie skończy
        pool.close(); // zaczekaj na wątki
        System.out.println("wiadomości: " + messages.get() + ", na czacie: " + online.size());
    }
}

` + main(`InetAddress home = InetAddress.getLoopbackAddress();
try (ChatServer chat = new ChatServer(2);
     Socket ala = new Socket(home, chat.port()); Socket olek = new Socket(home, chat.port())) {
    BufferedReader alaIn = reader(ala), olekIn = reader(olek);
    send(ala, "Ala");
    System.out.println(alaIn.readLine()); // witaj, Ala
    send(olek, "Olek");
    System.out.println(olekIn.readLine()); // witaj, Olek
    try (Socket third = new Socket(home, chat.port())) {
        System.out.println("trzeci: " + reader(third).readLine()); // brak miejsc
    }
    send(ala, "idziemy na pizzę?");
    System.out.println("Olek widzi: " + olekIn.readLine()); // Ala: idziemy na pizzę?
    send(olek, "tak!");
    System.out.println("Ala widzi: " + alaIn.readLine()); // Olek: tak!
}
// wiadomości: 2, na czacie: 0`) },
  },
  quiz: {
    1: Q('C', 'Na czym polega „wątek na klienta”?', ['Klient tworzy wątek na serwerze', 'Jeden wątek dzieli czas po równo', 'Każda rozmowa ma osobny wątek', 'Każdy klient dostaje osobny port i osobny program'], 'Wątek przyjmujący od razu wraca do accept(), a klienci na siebie nie czekają.'),
    2: Q('C', 'Czemu jeden wątek nie wystarcza przy wielu klientach?', ['Bo TCP pozwala na jedno połączenie', 'Bo wątek zapomina adresy', 'Bo gdy rozmawia z jednym, reszta czeka', 'Bo procesor wykonuje tylko jeden program dziennie'], 'Nawet milczący klient zajmuje wtedy cały serwer.'),
    3: Q('A', 'Co dostaje wątek rozmowy?', ['Socket swojego klienta', 'Cały ServerSocket', 'Listę wszystkich klientów', 'Kopię programu z własną metodą main()'], 'Nowych klientów przyjmuje tylko jeden wątek. Rozmówca zajmuje się swoim gniazdem i je zamyka.'),
    4: Q('A', 'Pętla w demonstracji przyjmuje dokładnie trzech klientów. A w prawdziwym serwerze?', ['Działa, aż ktoś zamknie ServerSocket', 'Też trzech, potem restart', '50, bo tyle ma kolejka', 'Tylu, ile procesor ma rdzeni, a resztę odrzuca'], 'Stała liczba jest wygodna w przykładzie, bo program sam się kończy.'),
    5: Q('B', 'Do czego służy CountDownLatch w przykładach z wieloma rozmowami?', ['Do liczenia bajtów', 'Żeby main() zaczekał na ich koniec', 'Do ograniczania liczby klientów', 'Do pomiaru, ile sekund trwała każda rozmowa'], 'Każda rozmowa odlicza jeden. Gdy licznik dojdzie do zera, await() wraca.'),
    6: Q('A', 'Wątki rozmów są demonami. Co to zmienia?', ['Nie utrzymują programu przy życiu', 'Działają szybciej', 'Nie widzą pól serwera', 'Klient nie może ich przerwać przez rozłączenie'], 'Po końcu main() mogą zostać urwane w połowie odpowiedzi. Przed wyjściem zaczekaj na ważne rozmowy.'),
    7: Q('B', 'Wątek jednej rozmowy rzucił nieobsłużony wyjątek. Co z innymi?', ['Kończą się wszystkie', 'Działają dalej', 'Czekają na restart', 'Dostają ten sam wyjątek przy następnym odczycie'], 'Kończy się tylko tamten wątek. Gniazdo zamknie się, jeśli było w try-with-resources.'),
    8: Q('D', 'Czemu countDown() stoi w finally?', ['Bo inaczej się nie skompiluje', 'Bo tam działa szybciej', 'Bo odlicza wtedy dwa razy', 'Bo wykona się też po wyjątku'], 'W przeciwnym razie jeden błąd sprawi, że await() nigdy się nie doczeka.'),
    9: Q('C', 'Co lepsze niż new Thread() na każde połączenie?', ['Thread.sleep() po każdym kliencie', 'Większy bufor w BufferedReader', 'Pula wątków albo wątki wirtualne', 'Drugi ServerSocket na tym samym porcie'], 'Pula ogranicza liczbę wątków, a wątki wirtualne są tak lekkie, że może ich być bardzo dużo.'),
    10: Q('A', 'Co powinien robić wątek z accept()?', ['Tylko przyjmować i oddawać dalej', 'Czytać pierwszą linię klienta', 'Zamykać gniazdo po oddaniu', 'Czekać, aż rozmowa się skończy, i dopiero wrócić'], 'Jeden odczyt w tym wątku wystarczy, by milczący klient zatrzymał przyjmowanie.'),
    11: Q('D', 'Ile różnych obiektów Socket powstanie po stronie serwera dla 5 klientów?', ['1', '2', '10', '5'], 'Każde accept() daje nowy. ServerSocket nadal jest jeden.'),
    12: Q('A', 'Która metoda gniazda na serwerze podaje port klienta?', ['getPort()', 'getLocalPort()', 'getClientPort()', 'getServerPort(true)'], 'getLocalPort() to port serwera, taki sam we wszystkich rozmowach.'),
    13: Q('B', 'Komputer ma 4 rdzenie. Czy 100 rozmów w 100 wątkach ma sens?', ['Nie, wystarczą 4 klienci', 'Tak, jeśli rozmowy głównie czekają', 'Tak, bo wątki dodają rdzeni', 'Nie, Java pozwala najwyżej na 4 wątki'], 'Czekający wątek nie zajmuje procesora. Przy samym liczeniu 100 wątków nic nie przyspieszy.'),
    14: Q('D', 'Co wypisze:', ['0', '3', '1', '2'], 'Licznik zaczyna od 3, a countDown() wywołano jeden raz.', M('', 'CountDownLatch latch = new CountDownLatch(3);\nlatch.countDown();\nSystem.out.println(latch.getCount());')),
    15: Q('B', 'Test serwera wysyła zapytania jedno po drugim. Czego nie sprawdzi?', ['Czy serwer odpowiada', 'Czy rozmowy sobie nie przeszkadzają', 'Czy port jest dobry', 'Czy odpowiedź ma właściwe kodowanie znaków'], 'Błędy ze wspólnymi polami widać dopiero, gdy klienci pytają naraz.'),
    16: Q('D', 'Co wypisze:', ['Ala Olek', 'Olek Olek', 'Ala Ala', 'Olek Ala'], 'Każde zadanie ma własną zmienną name, więc wyniki są przypisane do swoich Future.', M('static String greet(String name) {\n    return name;\n}', 'try (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    Future<String> ala = pool.submit(() -> greet("Ala"));\n    Future<String> olek = pool.submit(() -> greet("Olek"));\n    System.out.println(olek.get() + " " + ala.get());\n}')),
    17: Q('D', 'pool.execute(() -> talk(server.accept())) w pętli while. Co jest źle?', ['Nic, tak ma być', 'accept() nie działa w lambdzie', 'Każdy klient zostanie obsłużony dwa razy', 'Pętla wrzuca zadania bez końca'], 'execute() nie czeka na klienta, więc kolejka puli szybko zapełni pamięć. Najpierw accept(), potem execute().'),
    18: Q('A', 'Kto powinien zamknąć Socket klienta?', ['Wątek, który prowadzi rozmowę', 'Wątek z accept(), zaraz po execute()', 'Nikt, zniknie sam', 'Klient, a serwer ma mu tylko o tym przypomnieć'], 'Zamknięcie w wątku przyjmującym urwie rozmowę, która dopiero się zaczyna.'),
    19: Q('B', 'try (Socket client = server.accept()) { pool.execute(() -> talk(client)); }. Skutek?', ['Rozmowa trwa normalnie', 'Gniazdo zamknie się, zanim rozmowa ruszy', 'Klient zostanie przyjęty dwa razy', 'Kompilator sam przeniesie zamknięcie do lambdy'], 'execute() wraca od razu, więc blok try się kończy i zamyka gniazdo.'),
    20: Q('B', 'Imię klienta zapisano w polu serwera. Co może zobaczyć Ala?', ['Zawsze swoje imię', 'Powitanie dla Olka', 'Wyjątek o dwóch imionach', 'Puste pole, bo pola nie działają w wątkach'], 'Pole jest jedno, a rozmów wiele. Dane rozmowy trzymaj w zmiennych metody.'),
    21: Q('B', 'Pula ma 10 wątków, a łączy się 10 milczących klientów. Co z jedenastym?', ['Dostaje nowy, dodatkowy wątek', 'Czeka, choć procesor nic nie robi', 'Zajmuje miejsce pierwszego', 'Od razu dostaje błąd z listą milczących'], 'Pula jest wyczerpana czekaniem. Pomaga limit czasu na gnieździe.'),
    22: Q('C', 'Co wypisze:', ['4', '1', '2', '3'], 'Pula ma dwa wątki, więc naraz działają najwyżej dwa zadania.', M('', 'AtomicInteger active = new AtomicInteger(), most = new AtomicInteger();\ntry (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    for (int i = 0; i < 4; i++) pool.execute(() -> {\n        most.accumulateAndGet(active.incrementAndGet(), Math::max);\n        try { Thread.sleep(100); } catch (InterruptedException e) { }\n        active.decrementAndGet();\n    });\n}\nSystem.out.println(most.get());')),
    23: Q('B', '6 rozmów po 100 ms, pula ma 3 wątki. Ile to potrwa?', ['100 ms', '200 ms', '600 ms', '300 ms, po jednym na wątek'], 'Najpierw trzy rozmowy naraz, potem następne trzy. Dwie tury po 100 ms.'),
    24: Q('D', 'Co stanie się przy newFixedThreadPool(10) i 100 000 zleceń naraz?', ['Powstanie 100 000 wątków', 'Nadmiar zostanie odrzucony', 'Pula sama urośnie do 100', 'Reszta czeka w kolejce bez limitu'], 'Liczba wątków jest bezpieczna, ale pamięć już nie. Kolejkę ogranicza własny ThreadPoolExecutor.'),
    25: Q('C', 'Co wypisze:', ['przyjęte', 'kolejka', 'odmowa', '2'], 'Pierwsze zadanie zajmuje wątek, drugie kolejkę, a na trzecie nie ma miejsca.', M('', 'var pool = new ThreadPoolExecutor(1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1));\nCountDownLatch stop = new CountDownLatch(1);\nRunnable task = () -> { try { stop.await(); } catch (InterruptedException e) { } };\npool.execute(task);\npool.execute(task);\ntry {\n    pool.execute(task);\n    System.out.println("przyjęte");\n} catch (RejectedExecutionException e) {\n    System.out.println("odmowa");\n}\nstop.countDown();\npool.close();')),
    26: Q('A', 'Pula odrzuciła klienta wyjątkiem RejectedExecutionException. Co zrobić z gniazdem?', ['Odpowiedzieć „zajęte” i zamknąć', 'Zostawić, klient sam odejdzie', 'Wywołać accept() jeszcze raz', 'Obsłużyć go w wątku przyjmującym, bez limitu czasu'], 'Inaczej gniazdo zostanie otwarte, a klient będzie czekał w ciszy.'),
    27: Q('D', 'Czym różni się wątek wirtualny od zwykłego?', ['Działa tylko w chmurze', 'Nie może używać gniazd', 'Zawsze wykonuje się szybciej', 'Jest bardzo lekki, bo zarządza nim Java'], 'Gdy czeka na sieć, oddaje zwykły wątek innym. Sam kod nie liczy się przez to szybciej.'),
    28: Q('B', 'Co wypisze:', ['false', 'true', 'wyjątek', 'null'], 'Fabryka ofVirtual() tworzy wątki wirtualne, a te mają isVirtual() równe true.', M('', 'Thread thread = Thread.ofVirtual().unstarted(() -> { });\nSystem.out.println(thread.isVirtual());')),
    29: Q('A', 'Rozmowy głównie czekają, a masz Javę 21. Co wybrać?', ['Wątek wirtualny na klienta', 'Pulę równą liczbie rdzeni', 'Jeden wątek i większą kolejkę', 'Pulę 10 000 zwykłych wątków, na wszelki wypadek'], 'Kod zostaje prosty, a czekające rozmowy prawie nic nie kosztują.'),
    30: Q('D', 'Używasz wątków wirtualnych, a baza przyjmuje 20 połączeń. Co dodać?', ['Pulę 20 wątków wirtualnych', 'Thread.sleep() przed zapytaniem', 'Wyłączenie limitów w bazie', 'Semaphore albo pulę połączeń na 20'], 'Wątków może być dużo, ale baza nadal ma granice. Wątków wirtualnych nie wkłada się do puli.'),
    31: Q('A', 'Zadanie rozmowy to samo liczenie, bez czekania. Ile wątków dać?', ['Mniej więcej tyle, ile rdzeni', 'Tyle, ilu klientów', 'Zawsze 200', 'Jak najwięcej wirtualnych, bo są za darmo'], 'Dodatkowe wątki będą się tylko zmieniać na tych samych rdzeniach.'),
    32: Q('C', 'Co wypisze:', ['12', '100', '10', '250'], '50 rozmów na sekundę po 0,2 s to średnio 10 naraz.', M('', 'int perSecond = 50, millis = 200;\nSystem.out.println(perSecond * millis / 1000);')),
    33: Q('C', 'Baza zwolniła z 200 ms do 2 s. Czemu nagle brakuje wątków w puli?', ['Bo baza zabiera wątki Javie', 'Bo klientów jest 10 razy więcej', 'Bo każda rozmowa zajmuje wątek 10 razy dłużej', 'Bo wątki po 2 sekundach są usuwane z puli'], 'Ruch się nie zmienił, ale naraz trwa 10 razy więcej rozmów. Ustaw limit czasu na zapytania.'),
    34: Q('A', 'pool.submit(() -> talk(client)) i nikt nie woła get(). Co z wyjątkiem w talk()?', ['Zniknie bez śladu', 'Wypisze się na konsoli', 'Zatrzyma całą pulę', 'Wróci do wątku, który wywołał accept()'], 'submit() chowa go w Future. Łap wyjątki w talk() i zapisuj je do logu.'),
    35: Q('A', 'Co wypisze:', ['koniec', 'błąd', 'błąd koniec', 'nic, program się zatrzyma'], 'Wyjątek trafił do Future, którego nikt nie sprawdził.', M('', 'try (ExecutorService pool = Executors.newSingleThreadExecutor()) {\n    pool.submit(() -> { throw new IllegalStateException("błąd"); });\n}\nSystem.out.println("koniec");')),
    36: Q('A', 'Zwykłe count++ w wielu rozmowach. Co może pójść źle?', ['Część zmian zginie', 'Licznik zmieni typ na long', 'Wątki się zakleszczą', 'Kompilator nie pozwoli użyć pola w lambdzie'], 'To odczyt, dodanie i zapis. Dwa wątki mogą odczytać tę samą wartość. Użyj AtomicInteger.'),
    37: Q('B', 'Co wypisze:', ['zwykle mniej niż 2000', '2000', '1000', '0'], 'incrementAndGet() to jeden niepodzielny krok, więc nic nie ginie.', M('', 'AtomicInteger count = new AtomicInteger();\ntry (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    for (int i = 0; i < 2; i++) pool.execute(() -> {\n        for (int j = 0; j < 1000; j++) count.incrementAndGet();\n    });\n}\nSystem.out.println(count.get());')),
    38: Q('C', 'Lista połączonych klientów jest zmieniana przez wiele wątków. Czego użyć?', ['ArrayList', 'HashMap', 'ConcurrentHashMap', 'Zwykłej tablicy powiększanej o jeden'], 'Zwykłe kolekcje mogą zgubić wpis albo rzucić wyjątek podczas przeglądania.'),
    39: Q('D', 'Sprawdzasz containsKey("Ala"), a potem robisz put(). Czemu dwie Ale mogą wejść?', ['Bo mapa rozróżnia wielkość liter', 'Bo put() działa tylko raz', 'Bo containsKey() nic nie sprawdza', 'Bo między krokami wejdzie drugi wątek'], 'putIfAbsent() robi oba kroki razem i mówi, kto wygrał.'),
    40: Q('B', 'Co wypisze:', ['null 1', 'null 1 1', '1 1', 'null null'], 'Pierwsze wstawienie zwraca null, a drugie zastaną wartość 1 i niczego nie zmienia.', M('', 'Map<String, Integer> online = new ConcurrentHashMap<>();\nSystem.out.println(online.putIfAbsent("Ala", 1) + " " + online.putIfAbsent("Ala", 2) + " " + online.get("Ala"));')),
    41: Q('B', 'Dwa wątki piszą naraz do jednego gniazda. Co może się stać?', ['Wyjątek przy drugim zapisie', 'Linie się pomieszają', 'Druga linia przepadnie', 'Java sama ustawi je według godziny'], 'Szczególnie gdy linia idzie w kilku zapisach. Zablokuj wysyłanie całej linii albo użyj jednego wątku piszącego.'),
    42: Q('A', 'Na czacie jeden odbiorca ma wolne łącze. Jak może zaszkodzić reszcie?', ['Wysyłanie do niego zatrzyma pętlę', 'Wyśle za dużo wiadomości', 'Zajmie port serwera', 'Zmieni kolejność liter w cudzych wiadomościach'], 'write() czeka, gdy bufory są pełne. Daj każdemu osobną kolejkę i wątek piszący.'),
    43: Q('C', 'Skrzynka wolnego odbiorcy jest pełna. Co rozsądnie zrobić?', ['Powiększać ją bez końca', 'Zatrzymać cały czat', 'Rozłączyć go albo pominąć wiadomość', 'Wysłać mu wszystko jeszcze raz od początku'], 'Bez limitu jedna osoba zużyje pamięć serwera.'),
    44: Q('B', 'Co wypisze:', ['true true', 'true false', 'false true', 'false false'], 'Jest jedno miejsce i nikt go nie oddał.', M('', 'Semaphore places = new Semaphore(1);\nSystem.out.println(places.tryAcquire() + " " + places.tryAcquire());')),
    45: Q('B', 'Klient dostał „zajęte”, a kod w finally i tak woła release(). Skutek?', ['Nic złego', 'Limit rośnie z każdą odmową', 'Limit spada do zera', 'Klient zostanie obsłużony poza kolejnością'], 'Semaphore nie sprawdza, kto oddaje. Zwalniaj tylko miejsce, które naprawdę dostałeś.'),
    46: Q('A', 'Co wypisze:', ['3', '2', '1', 'wyjątek'], 'Dodatkowe release() zwiększa liczbę miejsc ponad początkową.', M('', 'Semaphore places = new Semaphore(2);\nplaces.release();\nSystem.out.println(places.availablePermits());')),
    47: Q('A', 'Gdzie zmniejszyć licznik połączonych klientów?', ['W finally rozmowy', 'Po ostatnim send()', 'W wątku z accept()', 'W programie klienta, przed rozłączeniem'], 'Klient często znika nagle. Poza finally licznik będzie rósł.'),
    48: Q('A', 'W jakiej kolejności łagodnie zatrzymać serwer z pulą?', ['server.close(), shutdown(), awaitTermination()', 'awaitTermination(), shutdown(), server.close()', 'shutdownNow(), accept(), server.close()', 'System.exit(0), a potem server.close() w tle'], 'Najpierw nikogo nowego, potem czekanie na obecnych. Dopiero po limicie przerywaj.'),
    49: Q('D', 'Czym różni się shutdown() od shutdownNow()?', ['Niczym', 'shutdown() działa tylko w testach', 'shutdownNow() czeka na wszystkie rozmowy', 'shutdown() pozwala dokończyć zadania'], 'shutdownNow() wysyła wątkom interrupt() i oddaje listę zadań, które nie ruszyły.'),
    50: Q('C', 'Czemu shutdownNow() nie kończy zwykłego wątku stojącego w readLine() na gnieździe?', ['Bo readLine() wyłącza pulę', 'Bo klient musi się na to zgodzić', 'Bo interrupt() nie przerywa tego odczytu', 'Bo readLine() działa w innym programie'], 'Obudzi go zamknięcie gniazda albo limit czasu.'),
    51: Q('C', 'Co wypisze:', ['przyjęte', 'null', 'odmowa', 'false'], 'Po shutdown() pula nie przyjmuje nowych zadań.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(1);\npool.shutdown();\ntry {\n    pool.execute(() -> { });\n    System.out.println("przyjęte");\n} catch (RejectedExecutionException e) {\n    System.out.println("odmowa");\n}')),
    52: Q('C', 'try (ExecutorService pool = …) { … }. Co robi zamykający nawias?', ['Od razu zabija wątki', 'Nic, pula działa dalej', 'Czeka, aż zadania się skończą', 'Przenosi zadania do następnej puli'], 'Tak jest od Javy 19. Jedna rozmowa bez limitu czasu zatrzyma więc zamykanie na zawsze.'),
    53: Q('C', 'Po co nadawać wątkom nazwy, np. „klient-7”?', ['Bo bez nazwy nie ruszą', 'Żeby klient widział swój numer', 'Żeby w logu było widać, która to rozmowa', 'Żeby system dał im więcej czasu procesora'], 'pool-1-thread-3 nic nie mówi, zwłaszcza gdy w programie jest kilka pul.'),
    54: Q('D', 'Serwer się „zawiesił”. Co pokaże jstack?', ['Hasła klientów', 'Listę odebranych wiadomości', 'Prędkość łącza', 'Co robi teraz każdy wątek'], 'Gdy cała pula stoi w readLine() lub w zapytaniu do bazy, masz odpowiedź.'),
    55: Q('D', 'Dwie osoby naraz wypłacają po 80 zł ze 100 zł i obie dostają pieniądze. Co zawiodło?', ['Kodowanie znaków', 'Kolejka połączeń', 'Limit czasu na gnieździe', 'Sprawdzenie i zmiana nie były razem'], 'Obie rozmowy zobaczyły 100 zł. Cały krok zamknij w synchronized albo zrób w bazie.'),
    56: Q('C', 'Co wypisze:', ['true true 20', 'true true -60', 'true false 20', 'false false 100'], 'Pierwsza wypłata zostawia 20, więc druga dostaje odmowę.', M('static int balance = 100;\n\nstatic synchronized boolean withdraw(int amount) {\n    if (balance < amount) return false;\n    balance -= amount;\n    return true;\n}', 'System.out.println(withdraw(80) + " " + withdraw(80) + " " + balance);')),
    57: Q('D', 'Serwer działa w dwóch kopiach. Czy synchronized ochroni konto?', ['Tak, działa w całej sieci', 'Tak, jeśli kod jest ten sam', 'Tak, o ile obie kopie mają pule tej samej wielkości', 'Nie, działa tylko w jednym programie'], 'Wspólnym strażnikiem może być baza danych.'),
    58: Q('A', 'Jak długo trzymać blokadę synchronized w rozmowie?', ['Tylko na czas zmiany wspólnych danych', 'Przez całą rozmowę', 'Od accept() do close()', 'Podczas czytania z sieci, bo ono trwa najdłużej'], 'Blokada na całą rozmowę zamieni serwer z powrotem w jednowątkowy.'),
    59: Q('B', 'Cała metoda talk() jest synchronized na serwerze. Skutek?', ['Klienci są obsługiwani szybciej', 'Znowu rozmawia tylko jeden naraz', 'Zniknie potrzeba zamykania gniazd', 'Każdy klient dostanie własną blokadę i serwer'], 'Wątków jest wiele, ale wszystkie stoją w kolejce do tej samej blokady.'),
    60: Q('B', 'Co wypisze:', ['0', '1', '2', '4'], 'computeIfAbsent() liczy wartość tylko przy pierwszym pytaniu o klucz.', M('', 'AtomicInteger calls = new AtomicInteger();\nMap<String, String> memory = new ConcurrentHashMap<>();\nfor (int i = 0; i < 4; i++) memory.computeIfAbsent("Kraków", c -> "wynik " + calls.incrementAndGet());\nSystem.out.println(calls.get());')),
    61: Q('B', 'Zapamiętujesz odpowiedzi w mapie i nigdy ich nie usuwasz. Co grozi?', ['Mapa zmieni kolejność', 'Stare dane i rosnąca pamięć', 'Zakleszczenie po 1000 wpisów', 'Klienci zobaczą nazwy kluczy zamiast odpowiedzi'], 'Potrzebna jest data ważności i największy rozmiar. W pracy użyj np. Caffeine.'),
    62: Q('B', 'Wiadomości jednego klienta mają być przetwarzane po kolei. Co zrobić?', ['Każdą linię dać do puli osobno', 'Czytać je w pętli w jednym wątku', 'Sortować je według długości', 'Uruchomić po jednym serwerze na wiadomość'], 'Osobne zadania w puli mogą się wyprzedzać.'),
    63: Q('B', 'Co wypisze:', ['zawsze a c b', 'a b c', 'c b a', 'za każdym razem inaczej'], 'Jeden wątek wykonuje zadania w kolejności dodania.', M('', 'StringBuffer result = new StringBuffer();\ntry (ExecutorService pool = Executors.newSingleThreadExecutor()) {\n    for (String s : List.of("a", "b", "c")) pool.execute(() -> result.append(s).append(" "));\n}\nSystem.out.println(result.toString().strip());')),
    64: Q('B', 'Trzech klientów wysłało zapytania w kolejności 1, 2, 3. W jakiej przyjdą odpowiedzi?', ['Zawsze 1, 2, 3', 'W dowolnej', 'Zawsze 3, 2, 1', 'Według alfabetycznej kolejności nazw wątków'], 'Rozmowy są niezależne. Test nie może zakładać kolejności między klientami.'),
    65: Q('B', 'Jak zebrać odpowiedzi wielu klientów w kolejności pytań?', ['Uśpić każdy wątek na sekundę', 'Trzymać listę Future i czytać po kolei', 'Dopisywać do wspólnego ArrayList', 'Pytać o każdą odpowiedź innym portem'], 'Wyniki powstają naraz, ale czytasz je w ustalonej kolejności.'),
    66: Q('A', 'Test wielu wątków przechodzi 9 razy na 10. Jak to rozumieć?', ['W kodzie lub teście jest wyścig', 'To normalne, można pominąć', 'Komputer jest za szybki', 'Trzeba uruchamiać test tylko dziewięć razy'], 'Znajdź wspólne dane albo zgadywany czas. Ponawianie testu tylko chowa błąd.'),
    67: Q('B', 'Klient rozłączył się w połowie rozmowy. Co zobaczy serwer przy czytaniu?', ['Pusty tekst w kółko', 'null albo IOException', 'Ostatnią linię jeszcze raz', 'Wiadomość „klient wyszedł” od systemu'], 'Oba przypadki kończą tylko tę rozmowę. Nie zapisuj ich jako poważnej awarii.'),
    68: Q('C', 'Czemu klient bez limitu czasu jest groźniejszy przy małej puli?', ['Bo mała pula ma mniejszy port', 'Bo wysyła więcej danych', 'Bo kilku takich zajmie wszystkie wątki', 'Bo mała pula nie obsługuje wyjątków'], 'Atakujący może celowo otworzyć wiele cichych połączeń.'),
    69: Q('C', 'Jeden adres IP otwiera 500 połączeń. Jak ochronić innych?', ['Zwiększyć pulę o 500', 'Zmienić port serwera', 'Ograniczyć liczbę połączeń na adres', 'Odpowiadać mu szybciej niż pozostałym klientom'], 'Pamiętaj, że całe biuro może mieć wspólny adres, więc limit nie może być zbyt niski.'),
    70: Q('D', 'Co wypisze:', ['[B, A]', '[A]', '[]', '[A, B]'], 'ConcurrentSkipListSet sam sortuje elementy, więc kolejność wykonania zadań nie ma znaczenia.', M('', 'Set<String> done = new ConcurrentSkipListSet<>();\ntry (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    pool.execute(() -> done.add("B"));\n    pool.execute(() -> done.add("A"));\n}\nSystem.out.println(done);')),
    71: Q('C', 'Kontroler Springa ma pole private Order current. Co to za problem?', ['Pole musi być public', 'Spring usuwa takie pola', 'Wszystkie zapytania dzielą jedno pole', 'Pole działa tylko dla pierwszych 200 zapytań'], 'Jeden obiekt kontrolera obsługuje wiele wątków. Trzymaj dane zapytania w zmiennych lub parametrach.'),
    72: Q('A', 'Ile wątków na zapytania ma domyślnie Tomcat w Spring Boot?', ['200', '1', '10 000', 'Tyle, ile jest klas w projekcie'], 'To server.tomcat.threads.max. Pozostali czekają, więc wolna baza szybko zatrzyma całą aplikację.'),
    73: Q('D', 'Co włącza spring.threads.virtual.enabled=true?', ['Drugi serwer', 'Szybszy procesor', 'Kompresję odpowiedzi', 'Obsługę zapytań w wątkach wirtualnych'], 'Wymaga Javy 21. Nadal trzeba ograniczać dostęp do bazy i cudzych usług.'),
    74: Q('D', 'Jak Netty obsługuje tysiące połączeń na kilku wątkach?', ['Rozłącza większość klientów', 'Ma ukryte tysiące wątków', 'Używa jednego gniazda dla wszystkich', 'Wątek zajmuje się tylko gotowymi gniazdami'], 'Nie wolno w nich czekać, np. na bazę, bo stanie wielu klientów naraz.'),
    75: Q('A', 'Co wypisze:', ['3', '1', '0', '6'], 'Każda rozmowa liczy we własnej zmiennej, dlatego druga nie zna sumy pierwszej.', M('static int talk(int... numbers) {\n    int sum = 0;\n    for (int n : numbers) sum += n;\n    return sum;\n}', 'talk(1, 2);\nSystem.out.println(talk(3));')),
    76: Q('B', 'Czemu StringBuilder w polu serwera to zły pomysł?', ['Bo nie zna polskich liter', 'Bo wiele wątków zmienia go naraz', 'Bo mieści 80 znaków', 'Bo StringBuilder potrzebuje własnego gniazda'], 'Teksty klientów się pomieszają. Utwórz go wewnątrz rozmowy.'),
    77: Q('D', 'SimpleDateFormat jest wspólnym polem dla rozmów. Co się stanie?', ['Daty będą zawsze po angielsku', 'Nic, jest niezmienny', 'Daty zamienią się w liczby', 'Czasem wyjdą błędne daty'], 'Ta klasa zmienia się podczas pracy. DateTimeFormatter jest niezmienny i można go dzielić.'),
    78: Q('D', 'Które obiekty można bez obaw dzielić między rozmowami?', ['ArrayList z klientami', 'BufferedReader klienta', 'StringBuilder z odpowiedzią', 'Niezmienne, np. String i Map.of()'], 'Skoro nikt ich nie zmieni, nie ma wyścigu.'),
    79: Q('C', 'Co wypisze:', ['true', '2', 'wyjątek', 'null'], 'Map.of() tworzy mapę, której nie da się zmienić.', M('', 'Map<String, Integer> prices = Map.of("buty", 200);\ntry {\n    prices.put("czapka", 50);\n    System.out.println(prices.size());\n} catch (UnsupportedOperationException e) {\n    System.out.println("wyjątek");\n}')),
    80: Q('C', 'Rozmowa A czeka na blokadę B, a B na blokadę A. Co zobaczą klienci?', ['Odpowiedzi w złej kolejności', 'Komunikat o zakleszczeniu', 'Ciszę bez końca', 'Podwójne odpowiedzi od obu rozmów'], 'Bierz blokady zawsze w tej samej kolejności. jstack sam wskaże takie zakleszczenie.'),
    81: Q('D', 'Zadanie w puli czeka na wynik innego zadania z tej samej puli. Co grozi?', ['Wynik przyjdzie dwa razy', 'Pula podwoi rozmiar', 'Zadanie stanie się demonem', 'Zabraknie wątku i obie strony utkną'], 'Przy puli z jednym wątkiem stanie się to od razu. Użyj osobnej puli.'),
    82: Q('D', 'Jak uczciwie zmierzyć, ilu klientów wytrzyma serwer?', ['Zapytać raz i pomnożyć', 'Policzyć linie kodu', 'Uruchomić klientów w tym samym programie', 'Zwiększać ruch z innego komputera i patrzeć na czasy'], 'Klienci w tym samym programie zabierają serwerowi procesor i psują wynik.'),
    83: Q('B', 'Średni czas odpowiedzi to 50 ms, ale 1% klientów czeka 8 s. Co z tego wynika?', ['Wszystko dobrze, średnia jest niska', 'Średnia ukrywa poważny problem', 'Trzeba usunąć 1% klientów', 'Pomiar jest błędny, bo średnia nie kłamie'], 'Patrz na percentyle, np. p99. Klient z dziesięcioma zapytaniami trafi na taki przypadek dość często.'),
    84: Q('C', 'Co wypisze:', ['2', '3', '1', '4'], 'Wartości mapy to liczniki, a dla olka merge() zapisało tylko jedynkę.', M('', 'Map<String, Integer> visits = new ConcurrentHashMap<>();\nfor (String who : List.of("ala", "ala", "olek", "ala")) visits.merge(who, 1, Integer::sum);\nSystem.out.println(visits.get("olek"));')),
    85: Q('D', 'Ktoś dał puli rozmów rozmiar 10 000 zwykłych wątków. Co w tym złego?', ['Java pozwala najwyżej na 1000', 'Wątki się pomylą', 'Każdy wątek potrzebuje portu', 'Pamięć i ciągłe przełączanie między wątkami'], 'Baza i tak nie przyjmie tylu zapytań. Mniejsza pula z kolejką bywa szybsza.'),
    86: Q('A', 'Które zadanie najlepiej oddać poza rozmowę z klientem?', ['Wysłanie maila po zamówieniu', 'Odczytanie zapytania', 'Sprawdzenie hasła', 'Wysłanie klientowi odpowiedzi na jego pytanie'], 'Klient nie musi na nie czekać. Zapisz zadanie trwale, żeby nie zginęło przy restarcie.'),
    87: Q('D', 'Co wypisze:', ['a 0', 'a 2', 'null 0', 'a 1'], 'poll() zabiera pierwszy element, w kolejce zostaje drugi.', M('', 'BlockingQueue<String> queue = new ArrayBlockingQueue<>(2);\nqueue.offer("a");\nqueue.offer("b");\nSystem.out.println(queue.poll() + " " + queue.size());')),
    88: Q('D', 'ThreadLocal z danymi klienta w puli nie został wyczyszczony. Co grozi?', ['Wątek się zatrzyma', 'Pula przestanie przyjmować zadania', 'Dane zapiszą się na dysk', 'Następny klient zobaczy cudze dane'], 'Wątek puli obsługuje kolejne osoby. Wołaj remove() w finally.'),
    89: Q('B', 'Czy dla każdego klienta warto otwierać osobny ServerSocket?', ['Tak, inaczej się pomieszają', 'Nie, jeden port wystarczy dla wszystkich', 'Tak, ale tylko powyżej 50 klientów', 'Nie, bo klient musi mieć własny, identyczny'], 'Rozmowy rozróżnia para: adres i port klienta.'),
    90: Q('C', 'Klient wysłał pytanie, a serwer liczy odpowiedź minutę. Co może zrobić źle zaprojektowany klient?', ['Zmienić serwerowi kod', 'Zająć mu drugi port', 'Po limicie czasu wysłać je jeszcze raz', 'Poczekać i podziękować za cierpliwość'], 'Serwer liczy wtedy to samo dwa razy. Numer zapytania pozwala rozpoznać powtórkę.'),
    91: Q('D', 'Co wypisze:', ['0', '2', '1', '3'], 'Każde zadanie odlicza w finally, także to z wyjątkiem.', M('', 'AtomicInteger finished = new AtomicInteger();\ntry (ExecutorService pool = Executors.newFixedThreadPool(2)) {\n    for (String text : List.of("1", "ala", "3")) pool.submit(() -> {\n        try {\n            return Integer.parseInt(text);\n        } finally {\n            finished.incrementAndGet();\n        }\n    });\n}\nSystem.out.println(finished.get());')),
    92: Q('C', 'Limit setSoTimeout() ustawiono w wątku przyjmującym na ServerSocket. Czy chroni pulę przed milczkami?', ['Tak, przejdzie na wszystkich klientów', 'Tak, ale dopiero od drugiego klienta', 'Nie, trzeba go ustawić na gnieździe klienta', 'Nie, w puli limity czasu w ogóle nie działają'], 'Ten na ServerSocket pilnuje tylko accept().'),
    93: Q('C', 'Kiedy jeden wątek na wszystkich klientów wystarczy?', ['Gdy klientów są tysiące', 'Gdy każda rozmowa trwa minutę', 'Gdy rozmowy są krótkie, a klientów mało', 'Gdy serwer ma dużo rdzeni i pamięci'], 'Brak wspólnych wątków to brak wyścigów. Prostota też jest zaletą.'),
    94: Q('A', 'Co wypisze:', ['true', 'false', 'null', 'wyjątek'], 'close() czeka na zadania i kończy pulę.', M('', 'ExecutorService pool = Executors.newFixedThreadPool(2);\npool.execute(() -> { });\npool.close();\nSystem.out.println(pool.isTerminated());')),
    95: Q('C', 'Czat: jak wysłać wiadomość do wszystkich, gdy jedna osoba właśnie znikła?', ['Przerwać pętlę po pierwszym błędzie', 'Zatrzymać serwer i sprawdzić sieć', 'Łapać wyjątek osobno dla każdej osoby', 'Wysłać wiadomość jeszcze raz do wszystkich'], 'Reszta ma dostać wiadomość mimo błędu jednego gniazda.'),
    96: Q('C', 'Dwie osoby wysłały wiadomość w tej samej chwili. Czy wszyscy zobaczą je w tej samej kolejności?', ['Tak, TCP to gwarantuje', 'Tak, według godziny na zegarach', 'Nie bez dodatkowej pracy', 'Nie, jedna z wiadomości zawsze przepadnie'], 'TCP pilnuje kolejności w jednym połączeniu. Wspólną da np. jedna kolejka dla całego czatu.'),
    97: Q('D', 'Rekrutacja: „jak obsłużyć wielu klientów w serwerze TCP?”', ['Otworzyć wiele portów i losować', 'Uruchomić program kilka razy', 'Zwiększyć kolejkę i czekać', 'Jeden wątek przyjmuje, pula lub wątki wirtualne rozmawiają'], 'Dodaj limity czasu, ograniczenie liczby klientów i bezpieczne wspólne dane.'),
    98: Q('A', 'Co wypisze:', ['2 0', '2 2', '0 0', '0 2'], 'Najpierw są dwa wolne miejsca, a po dwóch acquire() żadnego.', M('', 'Semaphore places = new Semaphore(2);\nint before = places.availablePermits();\nplaces.acquire(2);\nSystem.out.println(before + " " + places.availablePermits());')),
    99: Q('A', 'Przeglądasz cudzy serwer. Co sprawdzić najpierw?', ['Limity, wspólne pola i zamykanie gniazd', 'Długość nazw zmiennych', 'Liczbę komentarzy w kodzie', 'Czy numer portu jest łatwy do zapamiętania'], 'Te trzy rzeczy najczęściej psują serwer dopiero przy prawdziwym ruchu.'),
    100: Q('A', 'Które zdanie podsumowuje lekcję?', ['Jeden wątek przyjmuje, inne rozmawiają, a wszystko ma limit', 'Im więcej wątków, tym szybszy serwer', 'Wątki wirtualne zwalniają z myślenia o wspólnych danych', 'Pula sama rozłącza milczących klientów'], 'Limit wątków, limit czasu, bezpieczne dane i łagodne zatrzymanie.'),
  },
  grafiki: [
    { plik: 'q-czas', pytania: [2, 23, 21], svg: ['warstwy', { title: '6 rozmów po 100 ms',
      alt: 'Jeden wątek: 600 ms. Trzy wątki: dwie tury, 200 ms. Sześć wątków: 100 ms.',
      rows: [{ name: '1 wątek', desc: '1, 2, 3, 4, 5, 6 po kolei', tag: '600 ms', tone: 'no' }, { name: '3 wątki', desc: 'najpierw 1, 2, 3, potem 4, 5, 6', tag: '200 ms', tone: 'host' }, { name: '6 wątków', desc: 'wszystkie rozmowy naraz', tag: '100 ms', tone: 'ok' }], note: 'Tak jest, gdy rozmowa głównie czeka. Liczenia nie przyspieszysz ponad liczbę rdzeni.' }] },
    { plik: 'q-pole', pytania: [20, 71, 75], svg: ['przeplyw', { title: 'Imię w polu serwera',
      alt: 'Ala zapisuje imię w polu, Olek nadpisuje je swoim, a rozmowa Ali czyta pole i wita Olka.',
      steps: [{ code: 'rozmowa Ali', lines: ['name =', '"Ala"'], tone: 'net' }, { code: 'rozmowa Olka', lines: ['name =', '"Olek"'], tone: 'vio' }, { code: 'rozmowa Ali', lines: ['czyta name:', '"Olek"'], tone: 'host' }, { code: 'Ala widzi', lines: ['„Witaj,', 'Olek”'], tone: 'no' }],
      note: 'Zmienna w metodzie należałaby tylko do jednej rozmowy.' }] },
    { plik: 'q-gniazdo', pytania: [18, 19], svg: ['przeplyw', { title: 'Gniazdo zamknięte za wcześnie',
      alt: 'accept w try, execute oddaje zadanie i wraca, koniec try zamyka gniazdo, rozmowa zaczyna się na zamkniętym gnieździe.',
      steps: [{ code: 'try (accept)', lines: ['wątek', 'przyjmujący'], tone: 'net' }, { code: 'execute()', lines: ['wraca', 'od razu'], tone: 'vio' }, { code: '} koniec try', lines: ['zamyka', 'gniazdo'], tone: 'no' }, { code: 'rozmowa', lines: ['„Socket', 'is closed”'], tone: 'brak' }],
      note: 'Przenieś try (client) do zadania, które rozmawia.' }] },
    { plik: 'q-pula', pytania: [24, 25, 26], svg: ['warstwy', { title: 'Pula: 1 wątek, 1 miejsce w kolejce',
      alt: 'Pierwszy klient dostaje wątek, drugi miejsce w kolejce, trzeci odmowę.',
      rows: [{ name: 'klient 1', desc: 'rozmowa zaczyna się od razu', tag: 'wątek', tone: 'ok' }, { name: 'klient 2', desc: 'czeka, aż wątek się zwolni', tag: 'kolejka', tone: 'host' }, { name: 'klient 3', desc: 'RejectedExecutionException, więc „zajęte”', tag: 'odmowa', tone: 'no' }], note: 'newFixedThreadPool() nigdy nie odmawia, bo jego kolejka nie ma limitu.' }] },
    { plik: 'q-stop', pytania: [48, 49, 50], svg: ['warstwy', { title: 'Zatrzymywanie krok po kroku',
      alt: 'server.close: nikogo nowego. shutdown: obecni kończą. awaitTermination: czekanie z limitem. Zamknięcie gniazd: przerwanie opornych.',
      rows: [{ name: '1. server.close()', desc: 'nikt nowy się nie połączy', tag: 'port wolny', tone: 'net' }, { name: '2. shutdown()', desc: 'pula nie bierze nowych zadań', tag: 'obecni trwają', tone: 'vio' }, { name: '3. awaitTermination', desc: 'czekaj, ale z limitem', tag: 'np. 10 s', tone: 'ok' }, { name: '4. zamknij gniazda', desc: 'budzi wątki stojące w readLine()', tag: 'ostateczność', tone: 'no' }], note: 'Samo shutdownNow() nie przerwie zwykłemu wątkowi odczytu z sieci.' }] },
  ],
};
