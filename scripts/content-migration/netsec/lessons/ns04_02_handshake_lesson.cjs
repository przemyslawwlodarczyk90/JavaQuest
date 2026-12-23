// Generuje lekcje _ns_04_tcp_udp_quic/02_TcpHandshakeAndStateMachine.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_02_handshake_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/02_TcpHandshakeAndStateMachine.json
// HandshakeProbe i wszystkie pomiary (przechwyt, retransmisje SYN, wyjatki dla REJECT/DROP) z Dockera: eclipse-temurin:25, jadro 6.6.
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { synSchedule, handshake, rttToFirstByte } = require('./ns04_02_handshake_model.cjs');
const buildQuiz = require('./ns04_02_handshake_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_02_HandshakeProbe.java.txt'), 'utf8').trim();

const theory = [
  { type: 'INTRO', heading: 'Zanim wyślesz pierwszy bajt: uzgodnienie połączenia', ...img('ns04-02-handshake.svg', 'Wymiana trzech segmentów z przechwytu w labie: SYN klienta z losowym ISN 3368035312 i opcjami MSS 1460, SACK, znaczniki czasu, skalowanie okna 7; SYN-ACK serwera z ISN 128997693 i ack 3368035313; ACK klienta z ack 128997694. Stany: SYN_SENT, SYN_RECEIVED, ESTABLISHED.'),
    body:
`Każde \`connect()\` w Javie — do bazy, do Kafki, do API — zaczyna się od **three-way handshake**: SYN → SYN-ACK → ACK. To jeden pełny RTT, zanim aplikacja wyśle choćby bajt, a przy TLS dochodzą kolejne. W handshake'u strony uzgadniają **początkowe numery sekwencyjne (ISN)** i **opcje**, które obowiązują do końca połączenia: rozmiar segmentu (MSS), skalowanie okna, SACK, znaczniki czasu.

To również miejsce, w którym rodzi się większość wyjątków sieciowych Javy. **Connection refused** to odpowiedź RST w kilka milisekund. **Connect timed out** to cisza — SYN-y wysyłane w próżnię, aż minie timeout. Bez ustawionego timeoutu wątek potrafi czekać **ponad 2 minuty** na Linuksie (zmierzyliśmy 131–135 s) i ok. **21 s** na Windowsie.

W tej lekcji: przebieg handshake'u na prawdziwym przechwycie, dlaczego ISN jest losowy, opcje negocjowane w SYN, **pełna maszyna stanów TCP (RFC 9293)**, kolejka SYN, **SYN flood i SYN cookies**, retransmisje SYN i czas \`connect()\`, oraz **Packet Lab z planu**: przechwycisz handshake i porównasz port zamknięty (RST), odrzucany (REJECT) i filtrowany (DROP) — z wyjątkami Javy zmierzonymi w labie. Cele: Network+ N10-009 (TCP, flagi, porty), CCNA v2 (TCP vs UDP, handshake), Security+ (SYN flood, skanowanie portów jako wskaźnik), CySA+ (analiza pakietów).` },

  { type: 'DEFINITION', heading: 'Słownik: handshake i stany', body:
`- **Flagi TCP**: **SYN** (synchronizacja numerów, start), **ACK** (pole ack jest ważne), **FIN** (koniec wysyłania), **RST** (natychmiastowe przerwanie / odmowa), **PSH** (przekaż od razu aplikacji), **URG** (rzadko używane), **ECE/CWR** (ECN, lekcja 06). W tcpdump: S, S. (SYN-ACK), . (ACK), F, R, P.
- **ISN (Initial Sequence Number)** — początkowy numer sekwencyjny każdej strony; 32-bitowy, generowany **nieprzewidywalnie** (RFC 6528: funkcja skrótu z krotki, sekretu i zegara).
- **Three-way handshake**: SYN (seq = ISN_k) → SYN-ACK (seq = ISN_s, ack = ISN_k + 1) → ACK (ack = ISN_s + 1). SYN i FIN zużywają po jednym numerze sekwencyjnym.
- **Opcje w SYN**: **MSS** (największy ładunek segmentu, typowo 1460 przy MTU 1500), **Window Scale** (mnożnik okna 2^n, RFC 7323), **SACK Permitted** (selektywne potwierdzenia, RFC 2018), **Timestamps** (pomiar RTT, ochrona przed zawinięciem numerów, RFC 7323), opcjonalnie **TFO** (TCP Fast Open, RFC 7413). Opcja nieuzgodniona w SYN/SYN-ACK nie może być użyta później.
- **Stany** (RFC 9293 — aktualna specyfikacja TCP z 2022 r., zastąpiła RFC 793): CLOSED, LISTEN, SYN_SENT, SYN_RECEIVED, ESTABLISHED, FIN_WAIT_1, FIN_WAIT_2, CLOSE_WAIT, CLOSING, LAST_ACK, TIME_WAIT.
- **Połączenie półotwarte** — serwer w SYN_RECEIVED czeka na ACK; trzymane w **kolejce SYN**.
- **SYN flood** — zalewanie serwera SYN-ami (często ze sfałszowanych adresów), by wypełnić kolejkę SYN.
- **SYN cookies** — gdy kolejka SYN jest pełna, serwer nie zapamiętuje stanu, tylko koduje go w swoim ISN; prawdziwy klient odsyła ACK z ack = cookie + 1 i serwer odtwarza połączenie. Linux: \`net.ipv4.tcp_syncookies=1\` (domyślnie; włączane przy przepełnieniu).
- **RST (reset)** — odpowiedź na SYN do portu, na którym nikt nie nasłuchuje (port zamknięty), albo przerwanie istniejącego połączenia.
- **DROP vs REJECT** — firewall może pakiet porzucić po cichu (DROP → klient czeka do timeoutu) albo odrzucić z odpowiedzią (RST lub ICMP → klient dostaje błąd od razu).
- **Retransmisja SYN** — brak SYN-ACK po RTO (początkowo 1 s) powoduje ponowne wysłanie SYN; liczba prób: Linux \`tcp_syn_retries\` (domyślnie 6), Windows 4 (w starszych wersjach 2; pokaże to \`netsh int tcp show global\`).` },

  { type: 'ANALOGY', heading: 'Telefon z przedstawieniem się', body:
`Handshake to początek rozmowy telefonicznej, w której obie strony muszą się upewnić, że słyszą siebie nawzajem:
- **SYN**: „Halo, tu Ania, będę numerować swoje zdania od 3368035312. Mówię zdaniami do 1460 słów” (ISN + MSS).
- **SYN-ACK**: „Słyszę Cię, czekam na Twoje zdanie nr 3368035313. Ja jestem Bartek, numeruję od 128997693” (ack + własny ISN).
- **ACK**: „Słyszę Cię, czekam na Twoje 128997694” — od tej chwili obie strony wiedzą, że łączność działa **w obie strony**.
- Numeracja zaczyna się od **losowej** liczby, żeby ktoś podsłuchujący z boku nie mógł wtrącić się z fałszywym zdaniem, zgadując numer (atak na przewidywalne ISN z lat 90.).
- **Connection refused** to „abonent nie przyjmuje połączeń” — szybka, jasna odpowiedź (RST). **Timeout** to sygnał, który dzwoni w pustkę: nie wiesz, czy numer nie istnieje, czy ktoś wyciszył telefon (DROP), więc próbujesz ponownie po 1 s, 2 s, 4 s…
- **SYN flood** to tysiące głuchych telefonów, które zajmują wszystkie linie centrali; **SYN cookies** to centrala, która nie trzyma linii dla dzwoniących, tylko daje im numer zwrotny z zaszytą informacją — oddzwoni tylko ten, kto naprawdę słyszał odpowiedź.` },

  { type: 'VISUAL_EXAMPLE', heading: 'Maszyna stanów TCP — co oznacza każdy stan w ss', ...img('ns04-02-states.svg', 'Uproszczona maszyna stanów TCP: CLOSED, przez connect do SYN_SENT lub przez listen do LISTEN i SYN_RECEIVED, następnie ESTABLISHED; zamykanie aktywne FIN_WAIT_1, FIN_WAIT_2, TIME_WAIT; zamykanie pasywne CLOSE_WAIT i LAST_ACK, potem CLOSED.'),
    body:
`Stany zobaczysz w \`ss -tan\` (Linux) lub \`netstat -an\` (Windows). Ich **liczebność** to szybka diagnoza — poniżej typowe obrazy i co znaczą (zamykanie połączeń szczegółowo w lekcji 07):`,
    code:
`$ ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c | sort -rn
   1840 ESTAB          normalna praca: otwarte połączenia
    512 TIME-WAIT      ta strona zamykała pierwsza; dużo = brak keep-alive (lekcja 07)
    220 CLOSE-WAIT     druga strona zamknęła, a NASZA aplikacja nie zamknęła gniazda → wyciek w kodzie!
    150 SYN-RECV       półotwarte po stronie serwera; nagły wzrost = SYN flood lub zgubione ACK
     40 SYN-SENT       klient czeka na SYN-ACK: cel nie odpowiada (DROP, zła trasa, host wyłączony)
     12 LISTEN         gniazda nasłuchujące
      3 FIN-WAIT-2     zamknęliśmy, czekamy na FIN drugiej strony

# stany w Wiresharku: filtry
tcp.flags.syn == 1 && tcp.flags.ack == 0     # tylko SYN (nowe połączenia, skany)
tcp.flags.reset == 1                         # wszystkie RST
tcp.analysis.retransmission && tcp.flags.syn == 1   # retransmitowane SYN = cel milczy` },

  { type: 'CODE_BASIC', heading: 'Timeout połączenia w kliencie Java: każda biblioteka ma swój', body:
`Domyślne zachowanie wielu klientów to „czekaj tyle, ile system” — czyli minuty. Ustawiaj **connect timeout** jawnie i **odróżniaj go od innych timeoutów**: oczekiwania na wolne połączenie z puli, odczytu i całego żądania.`,
    code:
`// Czysty socket
Socket s = new Socket();
s.connect(new InetSocketAddress("db.internal", 5432), 2_000);     // connect timeout 2 s (bez niego: ~2 min na Linuksie)
s.setSoTimeout(5_000);                                             // read timeout — to coś innego!

// java.net.http.HttpClient
HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();

// PostgreSQL JDBC (sekundy!) + HikariCP
jdbc:postgresql://db.internal:5432/app?connectTimeout=2&socketTimeout=30
hikari.connection-timeout=3000      // ile wątek czeka na WOLNE połączenie z puli — nie handshake TCP

// Spring WebClient (Reactor Netty)
HttpClient.create().option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 2000)` },

  { type: 'STEP_BY_STEP', heading: 'Packet Lab z planu: handshake i porty otwarty / zamknięty / filtrowany', ...img('ns04-02-evidence.svg', 'Tabela z labu: port otwarty — pełny handshake w 13 ms; zamknięty — RST i ConnectException Connection refused natychmiast; REJECT z ICMP port unreachable — również Connection refused; REJECT z ICMP host prohibited — NoRouteToHostException; DROP — retransmisje SYN i SocketTimeoutException po 8 sekundach.'),
    body:
`Lab sprawdzony w kontenerze \`eclipse-temurin:25\` (jądro 6.6). Dwa namespace'y: klient 10.9.0.1 i serwer 10.9.0.2.

1. \`docker run --rm -it --privileged -v "$PWD:/lab" eclipse-temurin:25 bash\` → \`apt-get update && apt-get install -y iproute2 iptables python3 tcpdump\`.
2. Topologia: \`ip netns add cli; ip netns add srv; ip link add vA type veth peer name vB; ip link set vA netns cli; ip link set vB netns srv\`, adresy 10.9.0.1/24 i 10.9.0.2/24, interfejsy w górę.
3. Serwer: \`ip netns exec srv python3 -m http.server 8080 --bind 10.9.0.2 &\`; port 9999 zostaw pusty (zamknięty); \`ip netns exec srv iptables -A INPUT -p tcp --dport 9090 -j DROP\` (filtrowany).
4. Przechwyt: \`ip netns exec cli tcpdump -ni vA -w /lab/handshake.pcap tcp &\`.
5. Sonda: \`ip netns exec cli java /lab/HandshakeProbe.java 10.9.0.2 8080 9999 9090\`. Wynik z labu: 8080 **otwarty po 13 ms**; 9999 **ConnectException: Connection refused po 0 ms**; 9090 **SocketTimeoutException: Connect timed out po 8009 ms**.
6. W Wiresharku (lub \`tcpdump -r\`) odczytaj w SYN: \`mss 1460, sackOK, TS val … ecr 0, nop, wscale 7\`, okno 64240. Dla 9999: \`[S]\` i od razu \`[R.]\` z \`ack = ISN + 1\`. Dla 9090: ten sam SYN (ten sam seq!) powtarzany — na jądrze 6.6 co 1 s (\`tcp_syn_linear_timeouts=4\`), na starszych 1, 2, 4… s.
7. Rozszerzenie: dodaj reguły \`REJECT --reject-with icmp-port-unreachable\` (Java: Connection refused), \`icmp-host-prohibited\` (NoRouteToHostException), \`icmp-net-unreachable\` (SocketException: Network is unreachable) — wszystkie trzy wyniki zmierzone w labie. Spróbuj też połączyć się z nieistniejącym adresem w tej samej podsieci (10.9.0.77): po ok. 3 s nieudanych zapytań ARP — \`NoRouteToHostException\`.` },

  { type: 'NOTE', heading: 'Ile trwa connect() do celu, który milczy', ...img('ns04-02-retries.svg', 'Oś czasu retransmisji SYN: Linux klasycznie wysyła SYN w 0, 1, 3, 7, 15, 31, 63 s i zgłasza błąd po ok. 127–131 s; Linux 6.x z liniowymi timeoutami co 1 s na początku, błąd zmierzony po 135 s; przy tcp_syn_retries 2 błąd po 7 s; starszy Windows wysyła SYN w 0, 3 i 9 s i kończy po ok. 21 s.'),
    body:
`- Gdy SYN-ACK nie przychodzi, klient ponawia SYN po RTO. Klasycznie RTO zaczyna od 1 s i podwaja się: wysyłki w ${synSchedule(6).sends.join(', ')} s, błąd ok. ${synSchedule(6).giveUp} s po starcie (\`tcp_syn_retries=6\`; zmierzyliśmy 131 s).
- Nowsze jądra Linuksa (np. 6.6) mają \`net.ipv4.tcp_syn_linear_timeouts=4\` — pierwsze retransmisje co 1 s (zmierzone: 0, 1, 2, 3, 4, 5, 7 s), potem wykładniczo; łącznie zmierzyliśmy **135 s**.
- \`tcp_syn_retries=2\` → wysyłki ${synSchedule(2).sends.join(', ')} s, błąd po ${synSchedule(2).giveUp} s (zmierzone 7,1 s).
- **Windows**: błąd po ok. **21 s** (zmierzone na Windows 11: 21,0 s). W starszych wersjach SYN wychodził w 0, 3 i 9 s. Windows 11 ma początkowe RTO 1 s i do 4 powtórek, więc wysyła SYN częściej, ale poddaje się po podobnym czasie.
- Serwer też ponawia **SYN-ACK** (\`tcp_synack_retries=5\`) — dlatego zgubiony ACK klienta nie zrywa połączenia od razu.
- Wniosek: **connect timeout w aplikacji** (1–3 s w sieci wewnętrznej, 3–10 s przez Internet) jest jedynym sensownym sposobem na kontrolę — zmienianie sysctl na serwerach aplikacyjnych to ostateczność.
- Jedna utrata SYN = **co najmniej 1 s** opóźnienia nawiązania połączenia. To dlatego przy 1% utraty pakietów p99 czasu odpowiedzi skacze o ponad sekundę (lekcja 04), a pule połączeń są tak ważne.` },

  { type: 'CODE_PRACTICAL', heading: 'HandshakeProbe: z wyjątku do odpowiedzi na SYN (przetestowany)', body:
`Sonda z labu klasyfikuje wynik \`connect()\` na podstawie typu wyjątku. Zwróć uwagę na kolejność \`catch\`: \`SocketTimeoutException\` i \`ConnectException\` dziedziczą po \`IOException\`, \`NoRouteToHostException\` po \`SocketException\`. W logach produkcyjnych zawsze zapisuj **czas do błędu** — 0 ms i 8000 ms to dwie zupełnie różne diagnozy.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Handshake w codziennej pracy developera i obrońcy', body:
`**Jako Java developer:**
- **Koszt nowego połączenia**: 1 RTT na TCP + 1 RTT na TLS 1.3 (2 RTT na TLS 1.2) + 1 RTT na żądanie. Przy RTT 80 ms (Europa–USA) to ${rttToFirstByte({ tls: '1.3' })} RTT = ${rttToFirstByte({ tls: '1.3' }) * 80} ms do pierwszego bajtu odpowiedzi; przy połączeniu z puli — 80 ms. Pule połączeń i keep-alive to nie mikrooptymalizacja.
- **Kubernetes i rolling update**: pod, który już nie przyjmuje połączeń (port zamknięty), odpowiada RST → klient dostaje \`Connection refused\`; usunięty pod z nieaktualnym wpisem w Service → SYN w próżnię i timeout. Właściwe readiness probes i preStop eliminują oba.
- **Health checki load balancera** często są tylko handshake'iem TCP — „zdrowy” serwer może mieć zawieszoną aplikację. Sprawdzaj HTTP \`/actuator/health\`.
- **Różne timeouty**: connect timeout (handshake), pool timeout (oczekiwanie na połączenie z puli), read timeout (cisza w trakcie), request timeout (całość) — każdy chroni przed czym innym.

**Jako obrońca:**
- **SYN flood**: rośnie liczba SYN-RECV, w logach jądra „possible SYN flooding on port … Sending cookies”. Obrona: SYN cookies (domyślnie włączone), ochrona DDoS u dostawcy/CDN, limity w firewallu, \`tcp_max_syn_backlog\`.
- **Skanowanie portów** wygląda jak seria SYN do wielu portów z jednego źródła (odpowiedzi RST dla zamkniętych). To wskaźnik rekonesansu w SIEM/IDS (np. reguły Suricaty, Zeek \`conn.log\` ze stanami S0 i REJ).
- **DROP na brzegu, REJECT wewnątrz**: na granicy z Internetem DROP nie zdradza skanerom, co istnieje; wewnątrz sieci REJECT daje aplikacjom szybki, czytelny błąd zamiast minutowych timeoutów.` },

  { type: 'PITFALL', heading: 'Częste błędy i mity', body:
`- **Brak connect timeout** — domyślne \`new Socket(host, port)\` lub klient bez konfiguracji czeka 2+ minuty na Linuksie; wątki puli się kończą i awaria jednej zależności kładzie cały serwis.
- **„Connection refused” = firewall** — zwykle nie: to RST od hosta, na którym nikt nie nasłuchuje (aplikacja nie wystartowała, zły port, bind na 127.0.0.1). Firewall z DROP daje timeout; z REJECT — refused lub \`No route to host\`.
- **„Timeout = serwer przeciążony”** — częściej: zły adres, brak trasy powrotnej, security group/firewall z DROP, wyłączony host.
- **Mylenie Hikari connectionTimeout z timeoutem TCP** — pierwszy dotyczy czekania na wolne połączenie w puli.
- **Zakładanie, że ACK w handshake'u niesie dane** — może (TFO, a nawet zwykły ACK z danymi żądania), więc w Wiresharku pierwszy segment z danymi bywa trzecim pakietem.
- **Przewidywalne ISN** — dawne systemy generowały ISN zgodnie z prostym licznikiem, co umożliwiało wstrzykiwanie fałszywych segmentów bez podsłuchu; dziś losowość ISN (RFC 6528) jest obowiązkowa — nie „optymalizuj” tego w żadnym stosie.
- **Health check TCP jako dowód zdrowia** — handshake obsługuje jądro, nawet gdy JVM wisi w pełnym GC.
- **Wyłączanie SYN cookies „bo psują opcje”** — współczesne jądra kodują opcje w znaczniku czasu; korzyść ochrony przewyższa koszt.` },

  { type: 'CODE_WRONG', heading: 'Źle: klient bez timeoutów i bez rozróżniania błędów', body:
`Typowy kod „integracyjny”: brak timeoutów, ten sam retry dla każdego błędu, utrata informacji o przyczynie.`,
    code:
`public String call(String host, int port, String msg) {
    for (int i = 0; i < 5; i++) {
        try (Socket s = new Socket(host, port)) {          // connect bez timeoutu: do ~2 min na Linuksie
            s.getOutputStream().write(msg.getBytes());
            return new String(s.getInputStream().readAllBytes());   // read bez timeoutu: może wisieć wiecznie
        } catch (IOException e) {
            log.warn("błąd sieci, ponawiam");                // bez typu wyjątku i czasu — diagnoza niemożliwa
        }                                                    // natychmiastowy retry: 5 × 2 min = 10 min wątku
    }
    throw new IllegalStateException("nie działa");
}` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: jawne timeouty, klasyfikacja i sensowny retry', body:
`Connect i read timeout, log z typem wyjątku i czasem, retry tylko dla błędów przejściowych i z odstępem. Odmowa (RST) do jednej instancji to sygnał, by spróbować innej, a nie młotkować tę samą.`,
    code:
`public String call(InetSocketAddress addr, String msg) throws IOException {
    IOException last = null;
    for (int attempt = 1; attempt <= 3; attempt++) {
        long t0 = System.nanoTime();
        try (Socket s = new Socket()) {
            s.connect(addr, 2_000);                                   // handshake maks. 2 s
            s.setSoTimeout(5_000);                                    // odpowiedź maks. 5 s ciszy
            s.getOutputStream().write(msg.getBytes(StandardCharsets.UTF_8));
            return new String(s.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        } catch (SocketTimeoutException | ConnectException | NoRouteToHostException e) {
            last = e;
            log.warn("connect {} próba {}: {} po {} ms", addr, attempt, e, (System.nanoTime() - t0) / 1_000_000);
            sleepWithJitter(200L * (1L << attempt));                  // 400, 800, 1600 ms ± losowo
        }
    }
    throw last;
}` },

  { type: 'WHEN_TO_USE', heading: 'Jak dobrać timeouty i reakcję na błędy połączenia', body:
`- **Connect timeout**: w sieci wewnętrznej/klastrze 0,5–2 s (handshake trwa zwykle < 10 ms, a pojedyncza utrata SYN to i tak 1 s); przez Internet 3–10 s. Krócej niż RTO SYN (1 s) — tylko jeśli masz alternatywny cel.
- **Read timeout**: wg SLA zależności (p99 + zapas), nie „na wszelki wypadek 60 s”.
- **Connection refused** (szybka odmowa): nie ponawiaj w tej samej instancji natychmiast — zmień instancję (load balancing po stronie klienta) lub użyj backoffu; często oznacza wdrożenie albo restart.
- **Connect timed out**: zależność lub sieć milczy — circuit breaker (np. Resilience4j), żeby nie zużywać wątków na kolejne próby.
- **NoRouteToHost / Network unreachable**: problem konfiguracji sieci (trasy, ARP, firewall REJECT z ICMP) — alarmuj zespół platformy, retry nic nie da.
- **SYN cookies, tcp_max_syn_backlog** — konfiguracja serwerów brzegowych i load balancerów; na typowym serwerze aplikacyjnym za LB zostaw domyślne.
- **DROP vs REJECT** w politykach firewalla: DROP na granicy z Internetem, REJECT w sieciach wewnętrznych i dla ruchu wychodzącego aplikacji.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- Handshake: **SYN (seq=ISN_k) → SYN-ACK (seq=ISN_s, ack=ISN_k+1) → ACK (ack=ISN_s+1)**; kosztuje 1 RTT, TLS dodaje 1–2 RTT.
- **ISN jest losowy** (RFC 6528) — ochrona przed wstrzykiwaniem segmentów i pomyleniem starych pakietów z nowym połączeniem.
- Opcje (**MSS, Window Scale, SACK, Timestamps**) negocjuje się tylko w SYN/SYN-ACK.
- Stany (RFC 9293): LISTEN, SYN_SENT, SYN_RECEIVED, ESTABLISHED, FIN_WAIT_1/2, CLOSE_WAIT, LAST_ACK, TIME_WAIT; liczności w \`ss\` to szybka diagnoza (CLOSE_WAIT = wyciek w aplikacji, SYN-RECV = flood, SYN-SENT = cel milczy).
- **Odpowiedzi na SYN**: SYN-ACK (otwarty), RST lub ICMP port-unreachable (\`Connection refused\`, natychmiast), ICMP host-prohibited (\`NoRouteToHostException\`), cisza/DROP (\`Connect timed out\` po timeoucie).
- Bez timeoutu \`connect()\` czeka ok. **2 min** na Linuksie i **21 s** na Windowsie — zawsze ustawiaj connect timeout i odróżniaj go od timeoutu puli i odczytu.
- **SYN flood** wypełnia kolejkę SYN; **SYN cookies** pozwalają obsłużyć prawdziwych klientów bez trzymania stanu.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const [c, sv] of [[3368035312, 128997693], [1000, 5000], [4294967295, 77], [0, 4294967295]]) {
  const h = handshake(c, sv);
  ex(`Klient wysyła SYN z seq=${c}, serwer wybiera ISN=${sv}. Podaj seq i ack w SYN-ACK oraz ack w ACK klienta.`, 'SYN zużywa 1 numer; arytmetyka modulo 2^32.', `SYN-ACK: seq=${h.synAck.seq}, ack=${h.synAck.ack}. ACK: seq=${h.ack.seq}, ack=${h.ack.ack}.`);
}
for (const r of [1, 3, 6]) {
  const sch = synSchedule(r);
  ex(`Linux w trybie klasycznym (RTO 1 s, podwajane), tcp_syn_retries=${r}, cel milczy. Kiedy zostaną wysłane SYN-y i po ilu sekundach connect() bez timeoutu aplikacji zgłosi błąd?`, 'Wysyłki co RTO, RTO × 2; po ostatniej jeszcze jedno RTO.', `Wysyłki: ${sch.sends.join(', ')} s; błąd po ok. ${sch.giveUp} s.`);
}
for (const [rtt, tls] of [[80, '1.3'], [80, '1.2'], [2, '1.3']]) {
  const n = rttToFirstByte({ tls });
  ex(`RTT ${rtt} ms, nowe połączenie HTTPS z TLS ${tls}. Ile RTT i ile ms minie do pierwszego bajtu odpowiedzi (pomijając czas serwera)? A przy połączeniu z puli?`, 'TCP 1 RTT + TLS + żądanie 1 RTT.', `${n} RTT ≈ ${n * rtt} ms; z puli (połączenie i TLS już zestawione) 1 RTT ≈ ${rtt} ms.`);
}
const more = [
  ['Wykonaj Packet Lab z planu: przechwyć handshake do portu otwartego, zamkniętego i filtrowanego; odczytaj opcje z SYN i porównaj zachowanie Javy.', 'HandshakeProbe + tcpdump.', 'Wynik referencyjny z labu: 8080 — S, S., . (opcje w SYN: mss 1460, sackOK, TS, nop, wscale 7; okno 64240), Java połączyła się po 13 ms. 9999 — S, potem natychmiast R. z ack = ISN+1; ConnectException: Connection refused po 0 ms. 9090 (DROP) — ten sam SYN (identyczny seq) powtarzany co 1 s na jądrze 6.6, brak odpowiedzi; SocketTimeoutException: Connect timed out po 8009 ms (timeout 8 s). Wniosek: szybka odmowa = host żyje, cisza = filtr/brak hosta/brak trasy.'],
  ['Dlaczego ISN jest losowy? Opisz zagrożenie, przed którym chroni, i drugi powód techniczny.', 'Wstrzykiwanie segmentów, stare duplikaty.', 'Przy przewidywalnym ISN atakujący bez podsłuchu może sfałszować segmenty z adresem zaufanego hosta i trafić w okno numerów — wstrzyknąć dane lub zestawić połączenie w jego imieniu (klasyczny atak z lat 90. na usługi ufające adresom IP). Losowy ISN (RFC 6528: skrót z krotki, sekretu i zegara) sprawia, że trzeba zgadnąć 32 bity. Drugi powód: segmenty z poprzedniego wcielenia tej samej krotki nie zostaną wzięte za dane nowego połączenia.'],
  ['W ss na serwerze API widzisz 2000 połączeń w SYN-RECV i komunikat „possible SYN flooding on port 443. Sending cookies.” w dmesg. Co się dzieje i co robisz?', 'Kolejka SYN, cookies, DDoS.', 'Kolejka SYN przepełniona — prawdopodobnie SYN flood (często ze sfałszowanych adresów) lub masowa utrata ACK. Jądro przeszło na SYN cookies, więc prawdziwi klienci nadal mogą się łączyć. Działania: potwierdź źródła (tcpdump, rozkład adresów, TTL), włącz/zwiększ ochronę u dostawcy (AWS Shield, Cloudflare), limity w firewallu, ewentualnie zwiększ tcp_max_syn_backlog; zgłoś incydent; po zdarzeniu — alert na metrykę SYN-RECV i liczbę wysłanych cookies (nstat TcpExtSyncookiesSent).'],
  ['Aplikacja zgłasza „Connection refused” do usługi w Kubernetes zaraz po wdrożeniu nowej wersji. Wyjaśnij mechanizm i naprawę.', 'RST z poda bez nasłuchu, readiness.', 'Ruch trafił do poda, w którym kontener działa, ale aplikacja jeszcze nie otworzyła portu (lub już go zamknęła przy wyłączaniu) — jądro odpowiada na SYN RST, a Java zgłasza ConnectException. Naprawa: readiness probe sprawdzająca gotowość aplikacji (HTTP), preStop z krótkim opóźnieniem i graceful shutdown (server.shutdown=graceful), żeby endpoint zniknął z Service, zanim proces przestanie nasłuchiwać; po stronie klienta — retry idempotentnych żądań z backoffem.'],
  ['Wyjaśnij różnicę między connectTimeout PostgreSQL JDBC a connection-timeout HikariCP. Która wartość zadziała, gdy baza jest za firewallem z DROP?', 'Handshake vs oczekiwanie na pulę.', 'connectTimeout (JDBC, w sekundach) ogranicza nawiązanie połączenia TCP/uwierzytelnienie z bazą — przy DROP to on przerwie próbę. Hikari connection-timeout to czas, jaki wątek aplikacji czeka na wolne połączenie z puli (gdy wszystkie są zajęte lub pula próbuje dopiero otworzyć nowe). Przy DROP oba się przenikają: Hikari czeka na połączenie, które sterownik próbuje otworzyć — bez connectTimeout sterownik czeka na systemowy timeout, a Hikari zgłosi „Connection is not available, request timed out”. Ustaw oba: connectTimeout < connection-timeout.'],
  ['Policz MSS dla MTU 1500, 9001 (jumbo w AWS) i 1420 (WireGuard), zakładając IPv4 i TCP bez opcji.', 'MTU − 40.', 'MSS = MTU − 20 (IP) − 20 (TCP): 1460, 8961, 1380. Przy IPv6 odejmij 60: 1440, 8941, 1360. Wartość ogłaszana w SYN to MSS, a nie MTU; znaczniki czasu zabierają z każdego segmentu kolejne 12 B ładunku.'],
  ['Dlaczego health check TCP (sam handshake) jest słabszy niż HTTP /actuator/health? Podaj scenariusz, w którym daje fałszywie dobry wynik.', 'Handshake obsługuje jądro.', 'Handshake realizuje jądro i kolejka accept — połączenie zostanie zestawione nawet wtedy, gdy JVM jest w długim pełnym GC, wszystkie wątki Tomcata wiszą na bazie albo aplikacja jest w stanie błędu. Health check TCP zwróci „zdrowy”, load balancer będzie kierował ruch, a użytkownicy dostaną timeouty. Check HTTP przechodzi przez całą aplikację (i może sprawdzać zależności), więc wykrywa te stany.'],
  ['Jak w Zeek (conn.log) lub w Wiresharku odróżnić skan portów od normalnego ruchu? Jakie wskaźniki przekażesz do SIEM?', 'S0, REJ, wiele portów.', 'Skan SYN: jedno źródło wysyła SYN do wielu portów/hostów w krótkim czasie, większość bez handshake: w Zeek stany S0 (SYN bez odpowiedzi — filtrowane) i REJ (odpowiedź RST — zamknięte), krótkie czasy, brak danych. W Wiresharku: Statistics → Conversations/Endpoints, filtr tcp.flags.syn==1 && tcp.flags.ack==0 z liczbą unikalnych tcp.dstport. Wskaźniki do SIEM: źródłowy IP, liczba unikalnych portów/hostów na minutę, odsetek S0/REJ, przedział czasu; korelacja z późniejszymi udanymi połączeniami z tego samego źródła.'],
  ['Opisz, jak działają SYN cookies, i dlaczego chronią przed SYN flood ze sfałszowanych adresów.', 'Stan w ISN.', 'Przy przepełnionej kolejce SYN serwer nie zapamiętuje połączenia, tylko wylicza swój ISN jako kryptograficzny skrót z krotki, sekretu, czasu i zakodowanego MSS (cookie) i wysyła SYN-ACK. Prawdziwy klient odsyła ACK z ack = cookie + 1 — serwer weryfikuje skrót i dopiero wtedy tworzy połączenie (od razu w ESTABLISHED). Sfałszowane źródła nigdy nie odbiorą SYN-ACK, więc nie odeślą poprawnego ACK — nie zużywają pamięci serwera.'],
  ['Na Windows aplikacja Java bez connect timeoutu zgłasza błąd po ok. 21 s, a ta sama na Linuksie po ok. 2 minutach. Wyjaśnij różnicę.', 'Liczba retransmisji i RTO.', 'Starsze wersje Windows ponawiają SYN 2 razy z początkowym RTO 3 s podwajanym: wysyłki w 0, 3, 9 s i rezygnacja po ok. 21 s. Windows 11 ma RTO 1 s i do 4 powtórek (netsh int tcp show global), a na próbę też poddał się po 21 s. Linux ponawia 6 razy (tcp_syn_retries) z RTO 1 s podwajanym (lub na początku liniowo w nowszych jądrach) — łącznie ok. 127–135 s. Aplikacja nie powinna polegać na żadnej z tych wartości — connect timeout ustawia się jawnie.'],
  ['Wymień trzy sposoby, w jakie może „zniknąć” SYN-ACK, i jak to rozpoznasz w przechwycie po stronie klienta.', 'Trasa powrotna, firewall, kolejka.', 'Brak trasy powrotnej lub asymetryczny routing przez stanowy firewall (SYN-ACK porzucony, bo firewall nie widział SYN) — klient widzi tylko retransmisje SYN; serwer z pełną kolejką SYN bez cookies porzuca SYN — j.w.; firewall/security group po stronie klienta blokujący ruch przychodzący — przechwyt na interfejsie klienta może pokazać SYN-ACK (przechwyt jest przed filtrem INPUT), ale gniazdo go nie dostaje. Rozróżnisz, przechwytując po obu stronach i na pośrednich punktach.'],
  ['Dlaczego w Wiresharku numer seq pierwszego segmentu z danymi po handshake wynosi 1, skoro ISN był 3368035312?', 'Numery względne.', 'Wireshark domyślnie pokazuje numery względne (relative): odejmuje ISN danej strony. SYN ma relative seq 0, a ponieważ SYN zużywa jeden numer, pierwszy bajt danych ma seq 1 (absolutnie 3368035313). Ustawienie Protocols → TCP → Relative sequence numbers albo pole tcp.seq_raw pokazuje wartości bezwzględne.'],
  ['Jak bezpiecznie zmierzyć w produkcji, ile połączeń kończy się Connection refused, a ile timeoutem, bez przechwytywania pakietów?', 'Metryki klienta, nstat.', 'Po stronie aplikacji: metryki per typ wyjątku i cel (Micrometer counter z tagami exception i host), histogram czasu do błędu. Po stronie systemu: nstat -az TcpAttemptFails (nieudane próby połączeń), TcpOutRsts i TcpExtTCPTimeouts, ss -tan state syn-sent (bieżące oczekiwania). Na brzegu: logi firewalla (DROP/REJECT) i flow logi chmury (REJECT w VPC Flow Logs).'],
  ['Czym różni się TCP Fast Open od zwykłego handshake i jakie ma ograniczenie bezpieczeństwa?', 'Dane w SYN, cookie, replay.', 'TFO (RFC 7413) pozwala klientowi, który wcześniej otrzymał od serwera cookie, wysłać dane już w SYN — serwer może je przekazać aplikacji przed zakończeniem handshake, oszczędzając 1 RTT przy kolejnych połączeniach. Ograniczenia: dane w SYN mogą zostać powtórzone (duplikat SYN), więc nadają się tylko dla operacji idempotentnych; middleboxy bywają niekompatybilne, dlatego TFO jest mało rozpowszechnione — podobny kompromis ma 0-RTT w TLS 1.3 i QUIC (lekcja 11).'],
  ['Klient łączy się z bazą przez NAT bramy, a połączenia w puli „umierają” po nocy i pierwsze zapytanie rano wisi. Czy to problem handshake? Jak to odróżnisz?', 'Nie — idle timeout; lekcja 08.', 'To nie handshake: połączenie było zestawione, ale NAT/firewall usunął jego wpis po czasie bezczynności, więc rano pakiety giną (albo dostają RST). W przechwycie zobaczysz retransmisje danych w istniejącym połączeniu (bez SYN), a w Javie Read timed out lub Connection reset, nie Connect timed out. Rozwiązanie: keepalive TCP lub walidacja/odświeżanie połączeń w puli (Hikari keepaliveTime, maxLifetime krótszy niż idle timeout NAT) — szczegóły w lekcji 08.'],
  ['Zaprojektuj test integracyjny (Testcontainers lub ToxiProxy), który sprawdzi, że klient poprawnie obsługuje port zamknięty i cel milczący.', 'RST vs DROP, asercje czasu.', 'Przypadek 1: połączenie z portem, na którym nic nie nasłuchuje (np. zatrzymany kontener) — oczekuj ConnectException w czasie < 100 ms i poprawnego przełączenia na drugą instancję. Przypadek 2: ToxiProxy z toksycznością timeout lub kontener z regułą iptables DROP — oczekuj SocketTimeoutException po ok. skonfigurowanym connect timeout (np. 2 s ± 200 ms), aktywacji circuit breakera i braku zablokowanych wątków (asercja na liczbie aktywnych wątków puli). Mierz czas, nie tylko typ wyjątku.'],
  ['W przechwycie z labu SYN ma opcję wscale 7 i win 64240, a ACK klienta ma win 502. Jakie jest rzeczywiste okno w ACK i dlaczego w SYN okno nie jest skalowane?', 'Okno × 2^wscale; skalowanie dopiero po handshake.', 'Mnożnik 2^7 = 128, więc w ACK okno = 502 × 128 = 64256 B (≈ wartość z SYN). W samym SYN i SYN-ACK pole okna nie jest skalowane (RFC 7323) — skalowanie obowiązuje dopiero, gdy obie strony je uzgodniły, czyli od segmentów po handshake. Wireshark pokazuje oba pola: tcp.window_size_value (surowe) i tcp.window_size (przeliczone), o ile widział handshake.'],
  ['Przyporządkuj wyjątki Javy z labu do reguł firewalla po stronie serwera: REJECT icmp-port-unreachable, REJECT tcp-reset, REJECT icmp-host-prohibited, REJECT icmp-net-unreachable, DROP.', 'Wyniki zmierzone w labie.', 'icmp-port-unreachable → ConnectException: Connection refused; tcp-reset → ConnectException: Connection refused (tak samo jak zamknięty port); icmp-host-prohibited → NoRouteToHostException: No route to host; icmp-net-unreachable → SocketException: Network is unreachable; DROP → SocketTimeoutException: Connect timed out (po czasie connect timeout). Wszystkie odmowy przychodzą w ~0 ms, DROP kosztuje pełny timeout.'],
  ['Na serwerze aplikacyjnym rośnie liczba połączeń w CLOSE_WAIT do bazy — tysiące po kilku godzinach. Czy to problem sieci? Gdzie szukać przyczyny?', 'Strona pasywna nie zamknęła gniazda.', 'CLOSE_WAIT oznacza, że druga strona (baza lub proxy) przysłała FIN, a NASZA aplikacja nie wywołała close() na gnieździe. To błąd w kodzie lub bibliotece: niezamknięte połączenie/strumień (brak try-with-resources), wyciek z puli, połączenia porzucone po wyjątku. Sieć jest w porządku. Diagnoza: ss -tanp state close-wait (proces, cel), zrzut sterty/wątków, logi wycieków puli (Hikari leakDetectionThreshold). Szczegóły w lekcji 07.'],
  ['Połączenie z nieistniejącym adresem w tej samej podsieci (10.9.0.77) kończy się po ok. 3 s NoRouteToHostException, a z nieistniejącym adresem w Internecie — timeoutem. Dlaczego?', 'ARP vs routing.', 'Adres w tej samej podsieci jest osiągany bezpośrednio: jądro musi poznać MAC przez ARP. Po kilku nieudanych zapytaniach ARP (ok. 3 s) sąsiad jest oznaczany jako nieosiągalny (FAILED), a gniazdo dostaje EHOSTUNREACH → NoRouteToHostException. Dla adresu w innej sieci pakiet idzie do bramy (której MAC jest znany), a dalej znika po drodze — nikt nie odsyła błędu, więc klient retransmituje SYN do timeoutu.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
