// Generuje lekcje _ns_04_tcp_udp_quic/01_PortsSocketsAndEphemeralPorts.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_01_ports_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/01_PortsSocketsAndEphemeralPorts.json
// PortLab przetestowany w Dockerze (eclipse-temurin:25, --privileged): porty efemeryczne, BindException przy zakresie 40000-40004,
// ponowne uzycie tych samych portow do innego celu (127.0.0.2).
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { RANGES, size, maxConcurrent, maxRate, portClass } = require('./ns04_01_ports_model.cjs');
const buildQuiz = require('./ns04_01_ports_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_01_PortLab.java.txt'), 'utf8').trim();
const L = size(32768, 60999), Wn = size(49152, 65535);

const theory = [
  { type: 'INTRO', heading: 'Port to nie połączenie — i od tego zaczyna się połowa awarii', ...img('ns04-01-tuple.svg', 'Serwer z jednym gniazdem nasłuchującym na porcie 8080 i czterema gniazdami połączeń ESTABLISHED z różnymi klientami; połączenie identyfikuje pięć elementów: protokół, IP i port źródłowy, IP i port docelowy; ten sam port klienta może być użyty do różnych celów.'),
    body:
`Rozdział 03 dostarczył pakiet do właściwego **hosta**. Ale na hoście działa naraz przeglądarka, baza, Twój Spring Boot i agent monitoringu — system musi wiedzieć, której **aplikacji** oddać dane. Do tego służą **porty** warstwy transportowej, a parę „adres IP + port” po stronie programu reprezentuje **gniazdo (socket)**.

Najważniejsza myśl tej lekcji: **połączenie TCP identyfikuje cała krotka** (protokół, IP źródłowy, port źródłowy, IP docelowy, port docelowy) — tzw. **5-tuple**. Serwer na porcie 8080 nie ma „jednego połączenia na porcie” — ma jedno gniazdo nasłuchujące i tyle gniazd połączeń, ilu klientów. Klient przy każdym połączeniu dostaje od systemu **port efemeryczny** (tymczasowy), a tych jest skończenie wiele: Linux ma ich domyślnie **${L}**, Windows **${Wn}**.

Z tego wynikają realne awarie, które spotkasz jako Java developer: \`BindException: Cannot assign requested address\` w serwisie, który na każde żądanie tworzy nowe połączenie HTTP; \`Address already in use\` przy restarcie aplikacji; timeouty połączeń, gdy kolejka **accept** jest pełna, bo Tomcat czeka na bazę i doszedł do limitu otwartych połączeń; porty wyczerpane na bramie NAT w chmurze.

W tej lekcji: porty i ich klasy (z listą portów do egzaminu Network+), gniazda w Javie, **bind / listen / accept / connect**, kolejki SYN i accept, **backlog**, zakresy portów efemerycznych w Linuksie i Windowsie, matematyka wyczerpania portów, \`SO_REUSEADDR\` i \`SO_REUSEPORT\`, oraz **Guided Lab z planu**: serwer echo w Javie + \`ss -tanp\`. Cele: Network+ N10-009 (porty i protokoły, TCP/UDP), CCNA v2 (porty warstwy transportowej), Security+ (porty a powierzchnia ataku).` },

  { type: 'DEFINITION', heading: 'Słownik: porty i gniazda', body:
`- **Port** — 16-bitowy numer (0–65535) w nagłówku TCP/UDP, wskazujący aplikację na hoście. TCP i UDP mają **osobne** przestrzenie portów (TCP 53 i UDP 53 to dwa różne porty).
- **Klasy portów (IANA)**: **0–1023 systemowe (well-known)** — usługi standardowe; na Linuksie bind wymaga roota lub uprawnienia CAP_NET_BIND_SERVICE; **1024–49151 zarejestrowane** — np. 3306 MySQL, 5432 PostgreSQL, 8080; **49152–65535 dynamiczne/prywatne** — zalecany zakres efemeryczny.
- **Gniazdo (socket)** — punkt końcowy komunikacji w systemie operacyjnym; w Javie \`Socket\`, \`ServerSocket\`, \`SocketChannel\`, \`DatagramSocket\`. W Linuksie to deskryptor pliku (stąd limit \`ulimit -n\`).
- **5-tuple** — (protokół, IP źr., port źr., IP doc., port doc.) — jednoznacznie identyfikuje połączenie; dla danego protokołu mówi się o **4-tuple**.
- **bind** — przypisanie gniazdu lokalnego adresu i portu (\`0.0.0.0\` / \`::\` = wszystkie interfejsy; \`127.0.0.1\` = tylko lokalnie). Port 0 = „wybierz dowolny wolny”.
- **listen** — przełączenie gniazda w tryb nasłuchu (stan **LISTEN**) z kolejką o długości **backlog**.
- **accept** — pobranie gotowego połączenia z kolejki; zwraca **nowe** gniazdo.
- **connect** — klient inicjuje połączenie (SYN); jeśli wcześniej nie było bind, jądro wybiera **port efemeryczny**.
- **Kolejka SYN** — połączenia półotwarte (otrzymano SYN, wysłano SYN-ACK). **Kolejka accept** — połączenia zestawione, czekające na \`accept()\`; jej limit to min(backlog, \`net.core.somaxconn\`).
- **Port efemeryczny** — tymczasowy port klienta; zakres: Linux \`net.ipv4.ip_local_port_range\` (domyślnie 32768–60999), Windows \`netsh int ipv4 show dynamicport tcp\` (49152–65535).
- **TIME_WAIT** — stan strony, która zamknęła połączenie pierwsza; na Linuksie trwa **60 s** i blokuje tę krotkę (szczegóły w lekcji 07).
- **SO_REUSEADDR** — pozwala serwerowi zbindować port, choć istnieją jeszcze połączenia w TIME_WAIT z tym portem (szybki restart).
- **SO_REUSEPORT** — wiele gniazd (procesów, wątków) nasłuchuje na tym samym porcie, a jądro rozkłada nowe połączenia między nie (Linux 3.9+).` },

  { type: 'ANALOGY', heading: 'Biurowiec z recepcją', body:
`Host to **biurowiec** pod jednym adresem (IP). Porty to **numery pokojów**: w pokoju 443 siedzi dział HTTPS, w 5432 — baza PostgreSQL.
- **bind** to przypisanie działu do pokoju; **listen** — powieszenie na drzwiach tabliczki „przyjmujemy interesantów” i postawienie krzeseł w poczekalni (**backlog**).
- Interesant (klient) przychodzi z własnym **numerem bloczka** z automatu (port efemeryczny) — dzięki temu recepcja rozróżnia dwóch interesantów z tej samej firmy (ten sam IP).
- Recepcja (**jądro**) najpierw rejestruje zgłoszenie (**kolejka SYN**), potem sadza interesanta w poczekalni (**kolejka accept**). Pracownik działu (**accept()**) prosi kolejną osobę do **osobnego stanowiska** (nowe gniazdo) — pokój i drzwi zostają wolne dla następnych.
- Gdy wszyscy pracownicy są zajęci, poczekalnia się zapełnia, a nowi interesanci są odprawiani (pełna kolejka accept).
- Automat ma skończoną liczbę bloczków (**zakres efemeryczny**). Firma, która wysyła tysiące gońców do tego samego okienka i każe im po wizycie czekać minutę w drzwiach (**TIME_WAIT**), w końcu zostanie bez bloczków — **wyczerpanie portów**.
- Ten sam numer bloczka może być użyty w tym samym czasie do **innego** okienka — unikalna musi być para „bloczek + okienko”, nie sam bloczek.` },

  { type: 'VISUAL_EXAMPLE', heading: 'Co dzieje się w jądrze między connect() a accept()', ...img('ns04-01-listener.svg', 'Cykl życia gniazd: klient tworzy Socket i wywołuje connect, jądro przydziela port efemeryczny i wysyła SYN; serwer wykonuje bind, listen i accept. Między nimi kolejka SYN z połączeniami półotwartymi oraz kolejka accept z połączeniami gotowymi, ograniczona przez backlog i net.core.somaxconn.'),
    body:
`Handshake TCP (lekcja 02) obsługuje **jądro**, nie Twoja aplikacja. Połączenie jest zestawione, zanim kod Javy zawoła \`accept()\`. Jeżeli aplikacja nie nadąża, rosną kolejki — i to widać w \`ss\` oraz w licznikach jądra:`,
    code:
`$ ss -ltn                       # gniazda nasłuchujące
State  Recv-Q Send-Q Local Address:Port
LISTEN 0      100          *:8080      # Send-Q = limit kolejki accept (backlog), Recv-Q = ile czeka teraz
LISTEN 101    100          *:8081      # Recv-Q > Send-Q → kolejka pełna, nowe połączenia są odrzucane/porzucane

$ nstat -az TcpExtListenOverflows TcpExtListenDrops      # ile razy kolejka accept się przepełniła
$ sysctl net.core.somaxconn net.ipv4.tcp_max_syn_backlog # górny limit backlogu i kolejki SYN

Domyślne backlogi: new ServerSocket(port) → 50; Tomcat (Spring Boot) server.tomcat.accept-count → 100;
net.core.somaxconn w nowych jądrach (5.4+) → 4096 (wcześniej 128). Efektywny limit = min(backlog, somaxconn).` },

  { type: 'CODE_BASIC', heading: 'Gniazda w Javie: najprostszy serwer i klient', body:
`Minimum, które pokazuje wszystkie wywołania. Zwróć uwagę na \`new ServerSocket(0)\` — system przydzieli wolny port; tak działają testy integracyjne Spring Boot z \`webEnvironment = RANDOM_PORT\` (\`server.port=0\`), dzięki czemu testy nie kolidują o port.`,
    code:
`try (ServerSocket server = new ServerSocket()) {
    server.bind(new InetSocketAddress("127.0.0.1", 0), 50);     // bind + listen; port 0 → dowolny wolny
    int port = server.getLocalPort();                            // np. 41237

    try (Socket client = new Socket()) {
        client.connect(new InetSocketAddress("127.0.0.1", port), 1000);   // SYN, port efemeryczny klienta
        try (Socket accepted = server.accept()) {                // NOWE gniazdo dla tego połączenia
            System.out.println("klient:  " + client.getLocalPort() + " -> " + client.getPort());
            System.out.println("serwer:  " + accepted.getLocalPort() + " <- " + accepted.getPort());
            // klient:  51832 -> 41237
            // serwer:  41237 <- 51832     ta sama krotka widziana z dwóch stron
        }
    }
}` },

  { type: 'STEP_BY_STEP', heading: 'Guided Lab z planu: serwer echo w Javie + ss -tanp', ...img('ns04-01-observe.svg', 'Wynik ss -tanp dla serwera echo w Javie: gniazdo LISTEN na porcie 7000 z backlogiem 128 i pary gniazd ESTABLISHED dla każdego połączenia z portami efemerycznymi 44422 i 44432; objaśnienia kolumn Recv-Q i Send-Q.'),
    body:
`Program \`PortLab\` (blok „kod praktyczny”) uruchamia serwer echo na porcie 7000 i otwiera N połączeń do podanych celów, trzymając je otwarte. Lab sprawdzony w kontenerze \`eclipse-temurin:25\`.

1. Uruchom kontener: \`docker run --rm -it --privileged -v "$PWD:/lab" eclipse-temurin:25 bash\`, potem \`apt-get update && apt-get install -y iproute2 procps\`.
2. Sprawdź ustawienia: \`sysctl net.ipv4.ip_local_port_range net.core.somaxconn\` → \`32768 60999\`, \`4096\`.
3. \`java -Dhold=60000 /lab/PortLab.java 3 127.0.0.1 &\` — trzy połączenia trzymane przez minutę.
4. \`ss -tanp '( sport = :7000 or dport = :7000 )'\` — zobaczysz **jedno** LISTEN (Send-Q 128 = backlog) i **dwa** wiersze ESTAB na każde połączenie (oba końce są w tym samym procesie). Porty klienta w teście: 44422, 44432, 44434 — efemeryczne; Linux przy \`connect()\` preferuje parzyste, nieparzyste zostawiając dla \`bind()\`.
5. **Wyczerpanie**: \`sysctl -w net.ipv4.ip_local_port_range="40000 40004"\` i \`java /lab/PortLab.java 7 127.0.0.1 127.0.0.2\`. Wynik z testu: pięć połączeń do 127.0.0.1 (porty 40000–40004), szóste kończy się **\`BindException: Cannot assign requested address\`**.
6. **4-tuple w praktyce**: w tym samym przebiegu do drugiego celu 127.0.0.2 udało się otworzyć znowu pięć połączeń — **z tymi samymi portami 40000–40004**. Unikalna musi być cała krotka, więc liczba portów ogranicza połączenia **do jednego celu**, nie w ogóle.
7. Zakończ: \`exit\` (namespace kontenera znika razem ze zmienionym sysctl).` },

  { type: 'NOTE', heading: 'Matematyka wyczerpania portów efemerycznych', ...img('ns04-01-ranges.svg', 'Oś portów od 0 do 65535: systemowe 0–1023, zarejestrowane 1024–49151, dynamiczne 49152–65535; zakres efemeryczny Linuksa 32768–60999 (28232 porty) i Windowsa 49152–65535 (16384 porty). Limity: 28232 jednoczesne połączenia do jednego celu, ok. 470 nowych połączeń na sekundę przy TIME_WAIT 60 s; objaw wyczerpania BindException.'),
    body:
`- Zakres Linuksa ${RANGES.linux.lo}–${RANGES.linux.hi} = **${L}** portów; Windows i IANA ${RANGES.windows.lo}–${RANGES.windows.hi} = **${Wn}**.
- **Jednocześnie** z jednego IP źródłowego do jednego celu (IP:port): maks. **${maxConcurrent(32768, 60999)}** połączeń (Linux). Do 3 adresów IP backendu: ${maxConcurrent(32768, 60999, 3)}.
- **Tempo nowych połączeń**: jeśli klient zamyka pierwszy, każdy port po zamknięciu siedzi **60 s w TIME_WAIT**. Maks. tempo do jednego celu ≈ ${L} / 60 ≈ **${maxRate(32768, 60999)} połączeń/s**. Serwis, który robi 1000 żądań/s do jednego API i otwiera nowe połączenie na każde żądanie, **wyczerpie porty po ok. ${Math.round(L / 1000)} s** (28232 / 1000). Przez pierwsze 60 s żaden port nie wraca do puli, więc liczy się samo tempo zużycia. W teście z zakresem 1000 portów i tempem 100/s błąd pojawił się po 10 s.
- Na Windowsie zakres jest mniejszy, a TIME_WAIT dłuższy (parametr TcpTimedWaitDelay) — problem pojawia się jeszcze szybciej; Java zgłasza wtedy \`BindException: Address already in use: connect\`.
- **Uwaga**: TIME_WAIT na Linuksie to stała 60 s; parametr \`tcp_fin_timeout\` dotyczy stanu FIN_WAIT_2, nie TIME_WAIT — częsta pomyłka w poradnikach.
- **Bramy NAT** mają ten sam problem dla całej firmy: AWS NAT Gateway obsługuje do 55 000 jednoczesnych połączeń do każdego unikalnego celu; przekroczenie widać w metryce ErrorPortAllocation.
- Środki zaradcze w kolejności: **pula połączeń i keep-alive** (rozwiązanie właściwe), więcej adresów docelowych/źródłowych, szerszy zakres (np. 15000–64999 — uważaj na porty usług), \`net.ipv4.tcp_tw_reuse=1\` dla połączeń wychodzących.` },

  { type: 'CODE_PRACTICAL', heading: 'PortLab: serwer echo, porty efemeryczne i wyczerpanie (przetestowany)', body:
`Serwer na wirtualnych wątkach (JDK 21+) obsługuje każde połączenie osobno; klient otwiera po N połączeń do każdego celu i wypisuje krotki. Wyjątek przy wyczerpaniu łapiemy i drukujemy — w prawdziwym serwisie to samo zobaczysz w logach jako przyczynę „losowych” błędów połączeń.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Gdzie to spotkasz w pracy', body:
`**Jako Java developer:**
- **Klient HTTP tworzony na każde żądanie** (\`HttpClient.newHttpClient()\` w metodzie, \`new RestTemplate()\` bez puli) — każde żądanie to nowe połączenie, nowy port, TIME_WAIT; przy ruchu rzędu setek żądań/s do jednego API — \`Cannot assign requested address\`.
- **Pule połączeń**: HikariCP (baza), pula HttpClient/Apache HttpClient/OkHttp/Reactor Netty — trzymają kilka–kilkadziesiąt połączeń zamiast tysięcy.
- **Testy**: port 0 i \`@SpringBootTest(webEnvironment = RANDOM_PORT)\`, Testcontainers z mapowaniem na losowy port hosta — koniec „Address already in use” w CI.
- **Kontenery**: \`EXPOSE\` w Dockerfile niczego nie otwiera; mapowanie \`-p 8080:8080\` tak. Aplikacja w kontenerze nasłuchująca na \`127.0.0.1\` jest niedostępna z zewnątrz — bind na \`0.0.0.0\`.
- **Kubernetes**: NodePort domyślnie z zakresu 30000–32767 (celowo poniżej zakresu efemerycznego Linuksa); \`containerPort\` to tylko informacja.
- **Netty / serwery reaktywne** używają \`SO_REUSEPORT\` (transport epoll), by kilka pętli zdarzeń przyjmowało połączenia na tym samym porcie.

**Jako obrońca:**
- **Porty = powierzchnia ataku**: \`ss -ltnp\` / \`netstat -ano\` na serwerach, skan nmap z zewnątrz, porównanie z listą zatwierdzonych usług (Security+: wyłącz zbędne usługi, zasada najmniejszej funkcjonalności).
- Usługi administracyjne (Actuator na 8081, JMX, debug 5005) bind tylko na \`127.0.0.1\` lub sieć zarządzania.
- Nagły wzrost połączeń w TIME_WAIT/SYN_RECV lub przepełnień kolejki accept to sygnał przeciążenia albo ataku (SYN flood — lekcja 02).` },

  { type: 'PITFALL', heading: 'Częste błędy', body:
`- **„Na porcie może być tylko jedno połączenie”** — nie; port serwera obsługuje tysiące połączeń, bo różnią się krotką.
- **Mylenie BindException po stronie serwera i klienta**: „Address already in use: bind” = ktoś już nasłuchuje na tym porcie (albo brak SO_REUSEADDR przy restarcie); „Cannot assign requested address” przy \`connect\` = brak wolnych portów efemerycznych (albo bind na adres, którego host nie ma).
- **Bind na 127.0.0.1 w kontenerze** — aplikacja „działa”, ale z hosta i innych kontenerów jest niedostępna.
- **Zwiększanie backlogu zamiast naprawy przyczyny** — pełna kolejka accept zwykle oznacza zajęte wątki (blokujące wywołania bazy/API); większa kolejka tylko wydłuża czas oczekiwania.
- **Ustawianie backlogu wyższego niż somaxconn** — jądro i tak przytnie do \`net.core.somaxconn\`.
- **Zakres efemeryczny nachodzący na porty usług** — rozszerzony zakres zawierający np. 8080 sprawi, że klient „zajmie” port, na którym po restarcie chce wystartować serwis. Pomaga \`net.ipv4.ip_local_reserved_ports\`.
- **Wyłączanie keep-alive „bo tak prościej”** — zamienia jedno połączenie na tysiące i przenosi problem na porty, TIME_WAIT i handshake TLS.
- **tcp_tw_recycle** z dawnych poradników — usunięty z Linuksa (4.12), psuł połączenia klientów za NAT.` },

  { type: 'CODE_WRONG', heading: 'Źle: nowy klient i nowe połączenie na każde żądanie', body:
`Kod przechodzi testy i działa na środowisku deweloperskim. Pod ruchem produkcyjnym (np. 800 żądań/s do jednego API) wyczerpuje porty efemeryczne w niecałą minutę.`,
    code:
`public Price fetchPrice(String sku) throws Exception {
    HttpClient client = HttpClient.newHttpClient();          // nowa pula, nowy wątek selektora — co żądanie
    HttpRequest req = HttpRequest.newBuilder(URI.create("https://pricing.internal/api/" + sku)).build();
    return parse(client.send(req, BodyHandlers.ofString()).body());   // brak timeoutu żądania
}                                                     // pula ginie razem z klientem — połączenie nie zostanie użyte ponownie
// skutki: nowe połączenie TCP + handshake TLS na każde żądanie, port w TIME_WAIT na 60 s,
// po ~${Math.round(L / 800)} s: java.net.BindException: Cannot assign requested address` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: jeden klient na aplikację, pula i limity', body:
`Jedna instancja \`HttpClient\` (wątkowo bezpieczna) jako bean; połączenia są utrzymywane i używane wielokrotnie. Dodatkowo timeouty, a w Linuksie monitoring liczby połączeń i TIME_WAIT.`,
    code:
`@Configuration
class HttpConfig {
    @Bean
    HttpClient httpClient() {
        return HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .version(HttpClient.Version.HTTP_2)            // HTTP/2: wiele żądań w jednym połączeniu
                .build();                                       // pula połączeń z keep-alive wbudowana
    }
}

@Service
class PricingClient {
    private final HttpClient client;
    PricingClient(HttpClient client) { this.client = client; }

    Price fetchPrice(String sku) throws Exception {
        HttpRequest req = HttpRequest.newBuilder(URI.create("https://pricing.internal/api/" + sku))
                .timeout(Duration.ofSeconds(3)).build();
        return parse(client.send(req, BodyHandlers.ofString()).body());
    }
}
// Monitoring (Linux): ss -s; ss -tan state time-wait | wc -l; ss -tan dst :443 | wc -l
// Alert, gdy liczba połączeń do jednego celu zbliża się do rozmiaru zakresu efemerycznego` },

  { type: 'WHEN_TO_USE', heading: 'Kiedy sięgać po które ustawienie', body:
`- **bind na 0.0.0.0 / ::** — usługi publiczne i w kontenerach; **127.0.0.1** — usługi tylko lokalne (sidecar, panele admina, debug).
- **Port 0** — testy, narzędzia, klienty pasywnego FTP; nigdy dla usług, do których ktoś musi trafić bez wykrywania (service discovery).
- **SO_REUSEADDR** — serwery, które muszą szybko wstać po restarcie (JDK na Linuksie/macOS domyślnie włącza je dla \`ServerSocket\`).
- **SO_REUSEPORT** (\`StandardSocketOptions.SO_REUSEPORT\`, JDK 9+, Linux/macOS) — wiele procesów/pętli zdarzeń na jednym porcie z rozkładem przez jądro; również do restartów bez przestoju (stary i nowy proces jednocześnie).
- **Większy backlog / accept-count** — przy krótkich pikach ruchu; przy stałym przeciążeniu najpierw skaluj obsługę (wątki, instancje, asynchroniczność).
- **Szerszy zakres efemeryczny / tcp_tw_reuse** — dla proxy, bram API i klientów o bardzo wysokim tempie połączeń, gdy pula już jest użyta.
- **Pula połączeń** — zawsze, gdy rozmawiasz wielokrotnie z tym samym serwerem (HTTP, baza, Redis, Kafka).` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- Port (0–65535) wskazuje aplikację; klasy: **0–1023** systemowe, **1024–49151** zarejestrowane, **49152–65535** dynamiczne. TCP i UDP mają osobne porty.
- Połączenie identyfikuje **5-tuple**; port serwera obsługuje tysiące połączeń, a ten sam port klienta może iść do różnych celów.
- Serwer: **bind → listen (backlog) → accept** (nowe gniazdo); klient: **connect** z portem **efemerycznym**.
- Jądro trzyma **kolejkę SYN** i **kolejkę accept**; limit accept = min(backlog, \`somaxconn\`); \`ss -ltn\` Recv-Q/Send-Q i \`ListenOverflows\` pokażą przepełnienie.
- Zakres efemeryczny: Linux **32768–60999 (${L})**, Windows **49152–65535 (${Wn})**; przy TIME_WAIT 60 s maks. ~**${maxRate(32768, 60999)} nowych połączeń/s** do jednego celu.
- Wyczerpanie: **\`BindException: Cannot assign requested address\`** — lekarstwo to **pula połączeń i keep-alive**.
- \`SO_REUSEADDR\` — szybki restart; \`SO_REUSEPORT\` — wiele gniazd na jednym porcie.
- Porty to powierzchnia ataku: inwentaryzuj (\`ss -ltnp\`, nmap), bindy administracyjne tylko lokalnie.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const [lo, hi] of [[32768, 60999], [49152, 65535], [1024, 65535], [15000, 64999], [40000, 40004]]) {
  ex(`Zakres portów efemerycznych ${lo}–${hi}. Ile to portów i ile maksymalnie jednoczesnych połączeń z jednego IP do jednego celu (IP:port)?`, 'hi − lo + 1.', `${size(lo, hi)} portów → maks. ${size(lo, hi)} jednoczesnych połączeń do jednego celu (do każdego innego celu — kolejne ${size(lo, hi)}).`);
}
for (const [lo, hi, tw] of [[32768, 60999, 60], [49152, 65535, 120], [15000, 64999, 60]]) {
  ex(`Klient zamyka połączenia jako pierwszy (TIME_WAIT ${tw} s), zakres ${lo}–${hi}. Ile maksymalnie nowych połączeń na sekundę utrzyma do jednego celu?`, 'Rozmiar zakresu / czas TIME_WAIT.', `${size(lo, hi)} / ${tw} ≈ ${maxRate(lo, hi, tw)} połączeń/s; powyżej tej wartości porty zaczną się kończyć.`);
}
for (const [dst, src] of [[3, 1], [4, 2]]) {
  ex(`Bramka API (Linux, domyślny zakres) łączy się z backendem pod ${dst} adresami IP, mając ${src} adres(y) źródłowe. Ile jednoczesnych połączeń może maksymalnie utrzymać do portu 8080 backendu?`, 'Krotka: każdy (src IP, dst IP) ma osobną pulę portów.', `${size(32768, 60999)} × ${dst} × ${src} = ${maxConcurrent(32768, 60999, dst, src)}.`);
}
for (const p of [22, 443, 3306, 8080, 51514]) {
  ex(`Do jakiej klasy IANA należy port ${p}? Czy na Linuksie zwykły użytkownik może zbindować na nim serwer (bez dodatkowych uprawnień)?`, '0–1023 / 1024–49151 / 49152–65535.', `Port ${p}: ${portClass(p)}. ${p <= 1023 ? 'Bind wymaga roota lub CAP_NET_BIND_SERVICE (albo obniżonego net.ipv4.ip_unprivileged_port_start, jak w kontenerach Dockera).' : 'Tak — porty od 1024 są dostępne dla zwykłych użytkowników.'}`);
}
const more = [
  ['Wykonaj Guided Lab z planu: uruchom PortLab z 3 połączeniami i opisz wynik ss -tanp; następnie zawęź zakres do 40000–40004 i uruchom 7 połączeń do 127.0.0.1 i 127.0.0.2.', 'LISTEN, ESTAB ×2, BindException, 4-tuple.', 'Wynik referencyjny: jedno LISTEN *:7000 z Send-Q 128 (backlog) i po dwa wiersze ESTAB na połączenie (klient i serwer w jednym procesie), porty klientów efemeryczne (np. 44422, 44432, 44434 — parzyste). Po zawężeniu: pięć połączeń do 127.0.0.1 na portach 40000–40004, szóste: BindException: Cannot assign requested address; do 127.0.0.2 znowu pięć połączeń na TYCH SAMYCH portach 40000–40004, szóste — wyjątek. Wniosek: limit portów dotyczy jednego celu, bo unikalna jest cała krotka.'],
  ['Klienci serwisu Spring Boot zgłaszają timeouty połączenia pod obciążeniem, a ss -ltn pokazuje dla :8080 Recv-Q 101, Send-Q 100. Co się dzieje i co zrobić?', 'Kolejka accept pełna.', 'Kolejka accept (limit 100 = server.tomcat.accept-count) jest pełna: jądro zestawia połączenia, ale aplikacja nie nadąża ich przyjmować, bo wątki Tomcata (domyślnie 200) czekają na wolną bazę lub zewnętrzne API, a liczba otwartych połączeń doszła do server.tomcat.max-connections (domyślnie 8192). Dopiero wtedy Tomcat przestaje wołać accept(). Linux domyślnie porzuca nowe SYN po cichu, więc klient widzi timeout, a nie odmowę (RST pojawi się tylko przy net.ipv4.tcp_abort_on_overflow=1). Diagnoza: thread dump (gdzie wiszą wątki), metryki puli bazy (HikariCP pending), nstat ListenOverflows. Naprawa: przyczyna blokowania (timeouty i rozmiar puli do bazy, circuit breaker), skalowanie poziome; zwiększenie accept-count tylko łagodzi krótkie piki.'],
  ['Wyjaśnij różnicę między „java.net.BindException: Address already in use” przy starcie aplikacji a „Cannot assign requested address” przy wywołaniu zewnętrznego API.', 'Serwer vs klient.', 'Pierwszy to błąd bind po stronie serwera: port nasłuchu jest zajęty przez inny proces (sprawdź ss -ltnp / netstat -ano, np. poprzednia instancja nie zakończyła się) albo — bez SO_REUSEADDR — istnieją połączenia w TIME_WAIT na tym porcie. Drugi pojawia się przy connect po stronie klienta: jądro nie może przydzielić portu efemerycznego (wszystkie zajęte do tego celu, np. TIME_WAIT przez brak keep-alive) lub próbowano zbindować adres, którego host nie ma.'],
  ['Dlaczego aplikacja w kontenerze Dockera „działa” (curl localhost:8080 wewnątrz kontenera odpowiada), a z hosta przez -p 8080:8080 nie odpowiada?', 'Bind na loopback.', 'Aplikacja zbindowała się na 127.0.0.1 (np. server.address=127.0.0.1 lub domyślna konfiguracja narzędzia deweloperskiego). Loopback kontenera to jego własny namespace — ruch z mapowania portów przychodzi na interfejs eth0 kontenera, na którym nikt nie nasłuchuje. Naprawa: bind na 0.0.0.0 (lub ::), a ograniczanie dostępu — mapowaniem -p 127.0.0.1:8080:8080 na hoście lub regułami sieci.'],
  ['Jak sprawdzić na Linuksie i na Windowsie, jaki proces nasłuchuje na porcie 8080 i jakie są zakresy portów efemerycznych?', 'ss/netstat, sysctl/netsh.', 'Linux: ss -ltnp \'sport = :8080\' (kolumna users z PID), lsof -iTCP:8080 -sTCP:LISTEN; zakres: sysctl net.ipv4.ip_local_port_range. Windows: netstat -ano | findstr :8080 (PID), Get-NetTCPConnection -LocalPort 8080 -State Listen w PowerShell, tasklist /fi "PID eq …"; zakres: netsh int ipv4 show dynamicport tcp.'],
  ['Opisz, jak działa SO_REUSEPORT i podaj dwa zastosowania w świecie Javy.', 'Rozkład połączeń przez jądro.', 'Kilka gniazd (w jednym lub wielu procesach, z tym samym UID) ustawia SO_REUSEPORT i binduje ten sam adres:port; jądro Linuksa rozdziela nowe połączenia między nie (hash krotki), więc każde gniazdo ma własną kolejkę accept — mniej rywalizacji. Zastosowania: Netty z transportem epoll i kilkoma pętlami zdarzeń przyjmującymi połączenia; restart bez przestoju — nowa wersja procesu startuje na tym samym porcie, zanim stara przestanie przyjmować połączenia. W Javie: StandardSocketOptions.SO_REUSEPORT (JDK 9+, Linux/macOS).'],
  ['Zinwentaryzuj porty nasłuchujące na serwerze aplikacyjnym i zaproponuj, które powinny zostać ograniczone (perspektywa Security+).', 'ss -ltnp, nmap, zasada minimalnej funkcjonalności.', 'Przykład wyniku ss -ltnp: 0.0.0.0:22 sshd, 0.0.0.0:8080 java (API), 0.0.0.0:8081 java (Actuator), 0.0.0.0:5005 java (debug JDWP!), 127.0.0.1:5432 postgres, 0.0.0.0:9100 node_exporter. Działania: wyłączyć JDWP w produkcji (zdalne wykonanie kodu), Actuator i node_exporter tylko w sieci zarządzania/Prometheus (bind lub firewall), SSH tylko z bastionu, Postgres na loopback OK. Weryfikacja z zewnątrz: nmap -sT -p- host z innej podsieci; porównanie z listą zatwierdzonych usług i monitoring zmian.'],
  ['AWS NAT Gateway zgłasza ErrorPortAllocation. Co to oznacza i jak zareagujesz jako developer i jako inżynier platformy?', '55 000 połączeń do jednego celu.', 'NAT Gateway nie może przydzielić portu źródłowego — przekroczono ok. 55 000 jednoczesnych połączeń do tego samego celu (IP, port, protokół), zwykle przez wiele instancji otwierających nowe połączenia do jednego zewnętrznego API bez puli lub z bardzo długimi połączeniami. Developer: pula i keep-alive, ograniczenie równoległości, cache, HTTP/2. Platforma: rozdzielenie ruchu na kilka NAT Gateway/adresów IP (dodatkowe prywatne IP na NAT GW), VPC endpoints dla usług AWS (ruch nie idzie przez NAT), monitoring metryk ActiveConnectionCount i ErrorPortAllocation.'],
  ['Dlaczego test integracyjny powinien startować serwer na porcie 0, a nie na stałym 8080? Pokaż, jak to wygląda w Spring Boot.', 'Kolizje w CI, równoległe testy.', 'Stały port koliduje z innymi testami uruchamianymi równolegle, z lokalnie działającą aplikacją lub z portem w TIME_WAIT po poprzednim teście — test pada z „Address already in use”. Port 0 oddaje wybór jądru. Spring Boot: @SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT) i @LocalServerPort int port; w czystej Javie new ServerSocket(0).getLocalPort(); Testcontainers mapuje porty kontenerów na losowe porty hosta (getMappedPort).'],
  ['Wyjaśnij, czemu zwiększenie backlogu do 65535 w ServerSocket nie dało efektu na Linuksie.', 'somaxconn.', 'Jądro przycina backlog do wartości net.core.somaxconn (np. 4096 w jądrach 5.4+, 128 w starszych). Efektywny limit = min(backlog, somaxconn) — widać go w kolumnie Send-Q dla gniazda LISTEN w ss -ltn. Aby go podnieść, trzeba zmienić również sysctl (w Kubernetes — przez securityContext.sysctls, bo somaxconn jest per namespace sieciowy). Zwykle jednak problemem nie jest długość kolejki, tylko zbyt wolne przyjmowanie połączeń.'],
  ['Wymień porty dla: SSH, DNS, HTTPS, SMTP z uwierzytelnianiem (submission), LDAPS, RDP, PostgreSQL, Redis, Kafka, NTP (z protokołem transportowym).', 'Lista do Network+.', 'SSH TCP 22; DNS UDP/TCP 53; HTTPS TCP 443 (HTTP/3 — UDP 443); SMTP submission TCP 587 (SMTPS 465); LDAPS TCP 636; RDP TCP/UDP 3389; PostgreSQL TCP 5432; Redis TCP 6379; Kafka TCP 9092; NTP UDP 123.'],
  ['Masz 1500 żądań/s do jednego zewnętrznego API i nowe połączenie na każde żądanie (Linux, domyślnie). Po jakim czasie porty się skończą i ile połączeń wystarczyłoby przy puli z keep-alive, jeśli średni czas żądania to 40 ms?', 'Bilans portów; prawo Little’a.', `Zużycie: 1500 portów/s, a pierwszy port wróci do puli dopiero po 60 s TIME_WAIT. ${L} / 1500 ≈ ${Math.round(L / 1500)} s, więc porty skończą się, zanim cokolwiek się zwolni. Z pulą: potrzebna liczba równoczesnych połączeń ≈ tempo × czas = 1500 × 0,04 = 60 połączeń (z zapasem np. 80–100) — utrzymywanych stale, bez TIME_WAIT.`],
  ['Na serwerze Windows usługa Java zgłasza „BindException: Address already in use: connect” przy wywołaniach do innego serwisu. Jak potwierdzisz wyczerpanie portów i jakie masz opcje?', 'netstat, netsh dynamicport.', 'Potwierdzenie: netstat -ano -p tcp | find /c "TIME_WAIT" oraz liczba połączeń do celu (netstat -ano | findstr <IP:port>), porównanie z rozmiarem zakresu (netsh int ipv4 show dynamicport tcp — domyślnie 49152–65535, 16384 porty). Opcje: pula połączeń i keep-alive w kliencie (właściwe), poszerzenie zakresu: netsh int ipv4 set dynamicport tcp start=10000 num=55535 (uważając na porty usług), skrócenie TIME_WAIT (TcpTimedWaitDelay w rejestrze) jako ostateczność.'],
  ['Rozszerzasz na Linuksie zakres efemeryczny do 10000–65000, ale na hoście działa usługa na porcie 15672 (RabbitMQ). Jak uniknąć kolizji?', 'ip_local_reserved_ports.', 'Port 15672 wpada do nowego zakresu — wychodzące połączenie może go zająć jako efemeryczny i usługa nie wystartuje po restarcie (Address already in use). Rozwiązanie: sysctl -w net.ipv4.ip_local_reserved_ports=15672,5672,8080 (lista portów/zakresów wyłączonych z przydziału efemerycznego) — utrwalone w /etc/sysctl.d/. Alternatywnie zakres rozszerzony tylko powyżej portów usług.'],
  ['Czym różni się kolejka SYN od kolejki accept i jak podejrzeć każdą z nich na Linuksie?', 'SYN_RECV vs ESTAB czekające na accept.', 'Kolejka SYN trzyma połączenia półotwarte (otrzymano SYN, wysłano SYN-ACK, czekamy na ACK) — stan SYN-RECV: ss -tan state syn-recv | wc -l; limit tcp_max_syn_backlog, przy zalaniu pomagają SYN cookies (lekcja 02). Kolejka accept trzyma połączenia ESTABLISHED, których aplikacja jeszcze nie pobrała accept() — dla gniazda LISTEN: ss -ltn (Recv-Q = bieżąca długość, Send-Q = limit), przepełnienia: nstat -az TcpExtListenOverflows. Pierwsza rośnie przy ataku SYN flood lub utracie ACK, druga — gdy aplikacja nie nadąża.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
