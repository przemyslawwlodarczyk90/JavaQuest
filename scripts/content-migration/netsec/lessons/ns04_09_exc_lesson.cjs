// Generuje lekcje _ns_04_tcp_udp_quic/09_JavaNetworkExceptionsDecoded.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_09_exc_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/09_JavaNetworkExceptionsDecoded.json
// ExceptionLab przetestowany w Dockerze (eclipse-temurin:25, jadro 6.6): 10 scenariuszy, wyniki w ilustracji ns04-09-lab.
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const buildQuiz = require('./ns04_09_exc_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_09_ExceptionLab.java.txt'), 'utf8').trim();

const theory = [
  { type: 'INTRO', heading: 'Stack trace to połowa prawdy, przechwyt — druga połowa', ...img('ns04-09-stages.svg', 'Pięć etapów połączenia i wyjątki Javy: DNS — UnknownHostException; wybór trasy — Network is unreachable; connect — ConnectException, Connect timed out, NoRouteToHostException; TLS — SSLHandshakeException i Unsupported or unrecognized SSL message; dane — Read timed out, Connection reset, Broken pipe. Czas do błędu odróżnia odmowę od ciszy.'),
    body:
`Każdy Java developer zna te komunikaty z logów: *Connection refused*, *Connect timed out*, *Read timed out*, *Connection reset*, *Broken pipe*, *No route to host*, *UnknownHostException*, *PKIX path building failed*. Zwykle kończy się na „sieć nie działa, ponówmy”. Tymczasem **każdy z tych wyjątków to inny obraz w pakietach**, a więc inna przyczyna, inna warstwa i inna właściwa reakcja: jedne warto ponowić, inne należy natychmiast eskalować do zespołu sieci lub bezpieczeństwa.

W tej lekcji zbieramy wszystko z rozdziałów 02–04 w jedną mapę. W labie wywołaliśmy **dziesięć różnych wyjątków dziesięcioma scenariuszami** i zmierzyliśmy czas do błędu. Ta liczba okazuje się równie ważna jak typ wyjątku: **0–10 ms** oznacza, że ktoś aktywnie odmówił, a **pełny timeout** — że po drugiej stronie panowała cisza.

Plan: etapy połączenia (DNS → trasa → connect → TLS → dane), mapowanie każdego wyjątku na obraz w tcpdump i na warstwę, opakowania w popularnych bibliotekach (Spring \`ResourceAccessException\`, Reactor Netty \`PrematureCloseException\`, Hikari \`SQLTransientConnectionException\`), decyzja „ponów / przełącz / eskaluj” oraz **Debug Lab z planu**: z pcap i stack trace ustal przyczynę i warstwę. Cele: Network+ N10-009 (metodologia rozwiązywania problemów, narzędzia), CySA+ (analiza logów i ruchu), Security+ (TLS i PKI w praktyce).` },

  { type: 'DEFINITION', heading: 'Słownik wyjątków (java.net i javax.net.ssl)', body:
`- **UnknownHostException** — nie udało się zamienić nazwy na adres. Komunikat zdradza przyczynę: „Name or service not known” (NXDOMAIN — nazwa nie istnieje), „Temporary failure in name resolution” (DNS nieosiągalny/SERVFAIL — zmierzone w labie), na Windows „No such host is known”.
- **SocketException: Network is unreachable** — jądro nie ma trasy do celu (brak trasy domyślnej, zła maska) albo przyszedł ICMP net-unreachable; pakiet zwykle nawet nie wychodzi.
- **ConnectException: Connection refused** — na SYN przyszedł **RST** (nikt nie nasłuchuje, REJECT tcp-reset) lub ICMP port-unreachable.
- **SocketTimeoutException: Connect timed out** — SYN bez odpowiedzi do upływu connect timeoutu (DROP, host wyłączony, brak trasy powrotnej). W java.net.http: \`HttpConnectTimeoutException\`.
- **NoRouteToHostException: No route to host** — ICMP host-unreachable/host-prohibited (firewall REJECT) albo brak odpowiedzi ARP dla adresu w lokalnej podsieci.
- **SSLException: Unsupported or unrecognized SSL message** — klient TLS rozmawia z usługą, która nie mówi TLS (np. HTTPS na port HTTP).
- **SSLHandshakeException** — handshake TLS nieudany: „PKIX path building failed” (certyfikat niezaufany — brak CA w truststore, self-signed), „No subject alternative names matching…” / „No name matching…” (nazwa hosta nie pasuje), „Received fatal alert: handshake_failure” (brak wspólnych szyfrów/protokołów, wymagany certyfikat klienta), błąd ważności (certyfikat wygasł).
- **SocketTimeoutException: Read timed out** — połączenie działa, ale przez \`soTimeout\` nie przyszły żadne dane. W java.net.http: \`HttpTimeoutException: request timed out\` (do JDK 25 \`HttpRequest.timeout()\` obejmuje czekanie na nagłówki, od JDK 26 także na treść odpowiedzi).
- **SocketException: Connection reset** — przy odczycie przyszedł **RST** (druga strona/LB/firewall przerwał połączenie).
- **SocketException: Broken pipe** (lub „Connection reset by peer” przy zapisie) — zapis do połączenia, które druga strona zamknęła lub zresetowała.
- **java.net.http opakowuje inaczej niż gniazda** (sprawdzone na JDK 25): nieznana nazwa i odmowa to ten sam \`ConnectException\` z komunikatem \`null\`. Różni je dopiero przyczyna na dnie: \`UnresolvedAddressException\` (DNS) albo \`ClosedChannelException\` (refused). Gdy serwer zamknie połączenie bez odpowiedzi: \`IOException: HTTP/1.1 header parser received no bytes\`.
- **ConnectException: Connection timed out** — skończyły się próby SYN w systemie, zanim minął limit aplikacji (Windows po ok. 21 s). To cisza, a nie odmowa, choć typ jest ten sam co przy „Connection refused”.
- **Opakowania**: Spring \`RestClient\`/\`RestTemplate\` → \`ResourceAccessException: I/O error on GET request…\` (przyczyna w \`getCause()\`); WebClient → \`WebClientRequestException\`, Netty \`ReadTimeoutException\`, \`PrematureCloseException: Connection prematurely closed BEFORE response\`; JDBC → \`SQLException\` z przyczyną sieciową; Hikari → \`SQLTransientConnectionException: Connection is not available, request timed out after …\` (pula, nie sieć!).` },

  { type: 'ANALOGY', heading: 'Dzwonienie do firmy', body:
`Dzwonisz do działu w firmie:
- **UnknownHostException** — nie ma takiego numeru w książce telefonicznej (albo informacja telefoniczna nie odbiera).
- **Network is unreachable** — Twój telefon nie ma zasięgu; nawet nie zaczął dzwonić.
- **Connection refused** — centrala od razu odpowiada: „pod tym numerem wewnętrznym nikt nie pracuje”.
- **No route to host** — centrala odpowiada: „połączenia do tego budynku są zablokowane”.
- **Connect timed out** — sygnał dzwoni w nieskończoność, nikt nie podnosi (telefon wyciszony, budynek pusty, kabel przecięty).
- **SSLHandshakeException** — ktoś odebrał, ale nie potrafi wylegitymować się jako ta firma (brak ważnej legitymacji, inna nazwa na legitymacji). **Unsupported SSL message** — zadzwoniłeś z prośbą o rozmowę szyfrowaną na faks.
- **Read timed out** — rozmówca powiedział „chwileczkę” i zamilkł.
- **Connection reset** — rozmówca rzucił słuchawką w trakcie rozmowy.
- **Broken pipe** — mówisz dalej do słuchawki, choć rozmówca dawno się rozłączył.

Druga połowa diagnozy to **czas**: „odmowa w sekundę” i „sygnał przez minutę” to zupełnie różne problemy, nawet jeśli w obu przypadkach nie porozmawiałeś.` },

  { type: 'VISUAL_EXAMPLE', heading: 'Wyjątek i jego obraz w pakietach', ...img('ns04-09-peer.svg', 'Tabela: każdy wyjątek sieciowy Javy z odpowiadającym mu obrazem w przechwycie i typową przyczyną — od Connection refused z RST, przez Connect timed out z retransmisjami SYN, NoRouteToHost z ICMP, Network unreachable bez ruchu, UnknownHost z NXDOMAIN, Read timed out, Connection reset z RST, Broken pipe, po SSLHandshakeException z alertem TLS.'),
    body:
`Kiedy masz stack trace i przechwyt, połącz je tak (filtry Wiresharka po prawej):`,
    code:
`Wyjątek (JDK 25)                              │ Co w przechwycie                                 │ Filtr
──────────────────────────────────────────────┼──────────────────────────────────────────────────┼─────────────────────────────
ConnectException: Connection refused          │ SYN → RST,ACK (lub ICMP port unreachable)         │ tcp.flags.reset==1
SocketTimeoutException: Connect timed out     │ SYN, SYN, SYN… (ten sam seq), brak odpowiedzi     │ tcp.analysis.retransmission
NoRouteToHostException                        │ SYN → ICMP type 3 code 1/10/13; ARP bez odpowiedzi │ icmp.type==3 || arp
SocketException: Network is unreachable       │ nic (błąd lokalny) lub ICMP type 3 code 0         │ —
UnknownHostException                          │ DNS: rcode NXDOMAIN (3) / SERVFAIL / brak odp.    │ dns.flags.rcode!=0
SocketTimeoutException: Read timed out        │ handshake OK, żądanie wysłane i potwierdzone, cisza│ tcp.time_delta > 2
SocketException: Connection reset             │ RST od drugiej strony w trakcie połączenia        │ tcp.flags.reset==1
SocketException: Broken pipe                  │ FIN/RST od serwera, potem nasze dane → RST        │ tcp.flags.fin==1 || reset
SSLException: Unsupported … SSL message       │ ClientHello → odpowiedź nie-TLS (np. „HTTP/1.0 400”)│ tls || http
SSLHandshakeException: PKIX path building …   │ ClientHello → ServerHello, Certificate → Alert    │ tls.alert_message` },

  { type: 'CODE_BASIC', heading: 'Jak wydobyć przyczynę z opakowanych wyjątków', body:
`Biblioteki opakowują \`IOException\` we własne wyjątki. W logach i metrykach zawsze dochodź do **przyczyny źródłowej** — inaczej każdy błąd wygląda jak „I/O error”.`,
    code:
`static Throwable rootCause(Throwable t) {
    Throwable c = t;
    while (c.getCause() != null && c.getCause() != c) c = c.getCause();
    return c;
}

try {
    restClient.get().uri("https://pricing.internal/api/42").retrieve().body(Price.class);
} catch (ResourceAccessException e) {                    // Spring: „I/O error on GET request …”
    Throwable root = rootCause(e);
    log.warn("pricing niedostępny: {}: {}", root.getClass().getSimpleName(), root.getMessage());
    meterRegistry.counter("http.client.io.errors",
            "target", "pricing", "exception", root.getClass().getSimpleName()).increment();
    throw e;
}

// Typowe łańcuchy:
// ResourceAccessException → SocketTimeoutException: Connect timed out
// WebClientRequestException → ConnectException: Connection refused
// PSQLException: The connection attempt failed. → SocketTimeoutException: connect timed out
// SQLTransientConnectionException (Hikari) — BRAK przyczyny sieciowej = pula wyczerpana, nie sieć` },

  { type: 'STEP_BY_STEP', heading: 'Debug Lab z planu: 10 scenariuszy, 10 wyjątków', ...img('ns04-09-lab.svg', 'Tabela wyników labu z czasem do błędu: port zamknięty 9 ms Connection refused, DROP 3003 ms Connect timed out, REJECT 2 ms No route to host, brak trasy 0 ms Network unreachable, DNS 5 ms UnknownHost, serwer milczy 2004 ms Read timed out, RST 5 ms Connection reset, zapis po zamknięciu 326 ms Broken pipe, TLS do HTTP 163 ms Unsupported SSL message, self-signed 77 ms PKIX path building failed.'),
    body:
`Lab sprawdzony w kontenerze \`eclipse-temurin:25\` (namespace'y cli 10.9.0.1 i srv 10.9.0.2). Program \`ExceptionLab\` uruchamia złośliwe serwery i wszystkie scenariusze klienta.

1. Serwer: \`iptables -A INPUT -p tcp --dport 9090 -j DROP\`, \`… --dport 9091 -j REJECT --reject-with icmp-host-prohibited\`, \`python3 -m http.server 8080\`, \`openssl s_server -accept 8443\` z certyfikatem self-signed (\`openssl req -x509 … -subj "/CN=lab.local"\`), oraz \`java ExceptionLab.java servers\` (9100 milczy, 9101 RST po żądaniu, 9102 zamyka od razu).
2. Klient: \`ip netns exec cli java ExceptionLab.java client 10.9.0.2\` — wyniki na ilustracji (czas do błędu i pełna nazwa wyjątku).
3. Dla każdego scenariusza uruchom osobno \`tcpdump -ni vA -w scen-N.pcap\` i dopasuj obraz z tabeli w bloku „przykład wizualny”.
4. Zadanie diagnostyczne (jak na dyżurze): kolega przysyła **tylko** stack trace i czas. Ustal warstwę i przyczynę, zanim zajrzysz do pcap — potem zweryfikuj przechwytem.
5. Zwróć uwagę na pułapki z labu: \`UnknownHostException\` z komunikatem „Temporary failure in name resolution” (DNS niedostępny — w namespace nie było resolvera), a nie NXDOMAIN; \`Broken pipe\` pojawił się dopiero po 326 ms — pierwsze zapisy „przeszły” do bufora jądra, błąd zgłosił dopiero zapis po RST.
6. Wnioski: zapisz dla zespołu tabelę „wyjątek → czas → obraz w pcap → warstwa → reakcja” (ilustracja „co zrobić z wyjątkiem”).` },

  { type: 'NOTE', heading: 'Subtelności, o które potkniesz się w produkcji', ...img('ns04-09-retry.svg', 'Trzy kolumny decyzji: ponawiać z backoffem — Connection refused do innej instancji, Connection reset i Read timed out dla żądań idempotentnych, Connect timed out raz i circuit breaker; nie ponawiać, tylko naprawić konfigurację — UnknownHost, Network unreachable, NoRouteToHost, błędy TLS; uważać — POST po timeoucie, Broken pipe, przejściowe błędy DNS.'),
    body:
`- **Read timed out nie znaczy, że serwer nic nie zrobił.** Żądanie mogło zostać wykonane, a tylko odpowiedź się spóźniła — retry POST bez klucza idempotencji może zdublować operację (płatność, zamówienie).
- **Broken pipe przychodzi z opóźnieniem.** \`write()\` kopiuje dane do bufora jądra i wraca; błąd pojawia się przy kolejnym zapisie po otrzymaniu RST (w labie po 326 ms). Dane z „udanych” zapisów mogły nie dotrzeć.
- **Connection reset podczas odczytu odpowiedzi** może oznaczać: crash serwera, \`SO_LINGER(0)\`, idle timeout LB (lekcja 08), IPS wstrzykujący RST albo serwer zamykający gniazdo z nieprzeczytanymi danymi (lekcja 07).
- **Connect timed out vs Read timed out**: pierwszy — nie powstało połączenie (sieć/firewall/host), drugi — połączenie jest, aplikacja po drugiej stronie nie odpowiada na czas.
- **JVM cache'uje DNS**: \`networkaddress.cache.ttl\` (domyślnie 30 s) i negatywne odpowiedzi \`networkaddress.cache.negative.ttl\` (10 s) — przejściowy \`UnknownHostException\` może „trzymać się” jeszcze kilka sekund (lekcja 05/03).
- **Hikari SQLTransientConnectionException** bez przyczyny sieciowej = wszystkie połączenia zajęte (wolne zapytania, wyciek), a nie awaria sieci.
- **Błędy TLS to często bezpieczeństwo, nie sieć**: „PKIX path building failed” w środowisku, gdzie wcześniej działało, może oznaczać przechwycenie ruchu (proxy TLS inspection, atak MITM) — nie wyłączaj weryfikacji, eskaluj.` },

  { type: 'CODE_PRACTICAL', heading: 'ExceptionLab: 10 wyjątków na zamówienie (przetestowany)', body:
`Program ma dwa tryby: \`servers\` uruchamia trzy celowo „złośliwe” serwery (milczący, resetujący, zamykający od razu), a \`client\` przechodzi przez wszystkie scenariusze i wypisuje czas do błędu oraz pełną nazwę wyjątku. Taki program warto mieć pod ręką na szkoleniu zespołu — każdy może zobaczyć, jak wygląda dany błąd w logu i w Wiresharku.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Wykorzystanie w pracy developera i obrońcy', body:
`**Jako Java developer:**
- **Logowanie**: zawsze typ i komunikat przyczyny źródłowej, cel (host:port), czas do błędu, numer próby, identyfikator żądania (trace id). „Błąd sieci” bez tych danych jest bezużyteczny.
- **Metryki**: licznik błędów per typ przyczyny i cel (tag \`exception\`) — nagły wzrost \`ConnectException\` do jednej usługi = wdrożenie lub awaria instancji; \`SocketTimeoutException: Connect\` do wielu = sieć/firewall; \`SSLHandshakeException\` = certyfikat.
- **Polityka ponowień** dopasowana do wyjątku (ilustracja): Resilience4j \`retryExceptions\`/\`ignoreExceptions\`, circuit breaker na timeouty.
- **Testy**: Testcontainers + ToxiProxy (latency, timeout, reset_peer, down) pozwalają sprawdzić, że kod reaguje właściwie na każdy typ błędu.
- **Runbook**: tabela „wyjątek → pierwsze polecenie” — refused: \`ss -ltnp\` na celu; connect timeout: \`traceroute\`, reguły firewalla/SG; no route: firewall REJECT/ARP; unknown host: \`dig\`, \`/etc/resolv.conf\`; read timeout: metryki i thread dump celu; reset: kto wysłał RST; PKIX: \`openssl s_client -connect host:443 -showcerts\`.

**Jako obrońca:**
- **Nagłe błędy PKIX** w ruchu wychodzącym bez zmian po stronie aplikacji → możliwe przechwycenie TLS (rogue proxy, MITM); porównaj odcisk certyfikatu z oczekiwanym.
- **Masowe Connection refused/timeouty** od wielu klientów do jednej usługi to dla SOC także sygnał ataku DoS lub zmian w firewallu — koreluj z logami zmian.
- **UnknownHostException do dziwnych domen** w logach aplikacji może zdradzać próby SSRF lub złośliwe biblioteki (wywołania DGA) — zbieraj i analizuj.` },

  { type: 'PITFALL', heading: 'Częste błędy', body:
`- **„Connection refused = firewall”** — najczęściej nikt nie nasłuchuje (aplikacja nie wstała, zły port, bind na 127.0.0.1). Firewall z DROP daje timeout.
- **Łapanie \`IOException\` i retry wszystkiego** — UnknownHost, błędy TLS i Network unreachable nie miną same; retry tylko opóźnia alarm.
- **Wyłączanie weryfikacji certyfikatów** (\`TrustAllCerts\`, \`-Dcom.sun.net.ssl.checkRevocation=false\`, \`HostnameVerifier\` zwracający true) „żeby działało” — otwiera drogę do MITM. Dodaj właściwy CA do truststore.
- **Mylenie Read timed out z Connect timed out** w konfiguracji — jeden timeout na wszystko (np. 30 s) zamiast krótkiego connect (1–3 s) i dopasowanego read.
- **Logowanie samego \`e.getMessage()\` wrappera** — „I/O error on GET request for …” bez przyczyny.
- **Ignorowanie czasu do błędu** — 3003 ms i 9 ms to dwie różne historie.
- **Retry po Broken pipe/Connection reset dla nieidempotentnych żądań** bez klucza idempotencji — ryzyko duplikatów.
- **Zakładanie, że UnknownHost = literówka** — często to DNS niedostępny z danego miejsca (inny resolver w kontenerze, split-horizon — rozdział 05).` },

  { type: 'CODE_WRONG', heading: 'Źle: jeden catch na wszystko', body:
`Wszystkie błędy sieciowe traktowane tak samo: bez przyczyny w logu, z natychmiastowym retry, a na koniec z „naprawą” TLS, która wyłącza bezpieczeństwo.`,
    code:
`for (int i = 0; i < 10; i++) {
    try {
        return restTemplate.getForObject(url, Price.class);
    } catch (Exception e) {
        log.error("błąd sieci");                         // bez typu, przyczyny, celu i czasu
    }                                                     // natychmiastowy retry — także UnknownHost i PKIX
}

// „Naprawa” PKIX znaleziona w internecie:
TrustManager[] trustAll = { new X509TrustManager() {
    public void checkClientTrusted(X509Certificate[] c, String a) { }
    public void checkServerTrusted(X509Certificate[] c, String a) { }   // akceptuje KAŻDY certyfikat → MITM
    public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; } } };` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: klasyfikacja, właściwa reakcja i poprawne zaufanie', body:
`Klasyfikujemy przyczynę źródłową, ponawiamy tylko to, co ma sens (i tylko idempotentne operacje), logujemy komplet informacji. Problem PKIX rozwiązujemy dodaniem właściwego CA do truststore, nie wyłączeniem weryfikacji.`,
    code:
`enum NetFailure { REFUSED, CONNECT_TIMEOUT, READ_TIMEOUT, RESET, DNS, ROUTE, TLS, OTHER }

// Sprawdzamy cały łańcuch, nie tylko dno: java.net.http ma na dnie np. ClosedChannelException
static boolean has(Throwable t, Class<?>... types) {
    for (Throwable c = t; c != null; c = c.getCause())
        for (Class<?> type : types) if (type.isInstance(c)) return true;
    return false;
}

static NetFailure classify(Throwable t) {
    String msg = "";
    for (Throwable c = t; c != null; c = c.getCause()) msg += String.valueOf(c.getMessage()).toLowerCase() + "; ";

    if (has(t, UnknownHostException.class, UnresolvedAddressException.class)) return NetFailure.DNS;
    if (has(t, NoRouteToHostException.class) || msg.contains("unreachable")) return NetFailure.ROUTE;
    if (msg.contains("connect timed out")) return NetFailure.CONNECT_TIMEOUT;
    if (has(t, ConnectException.class)) return msg.contains("timed out") ? NetFailure.CONNECT_TIMEOUT : NetFailure.REFUSED;
    if (has(t, SocketTimeoutException.class, HttpTimeoutException.class)) return NetFailure.READ_TIMEOUT;
    if (has(t, SocketException.class, EOFException.class)) return NetFailure.RESET;   // reset, broken pipe, zamknięcie bez odpowiedzi
    if (has(t, SSLException.class)) return NetFailure.TLS;
    return NetFailure.OTHER;
}

boolean retryable(NetFailure f, boolean idempotent) {
    return switch (f) {
        case REFUSED, CONNECT_TIMEOUT -> true;                            // nowa próba (najlepiej inna instancja)
        case READ_TIMEOUT, RESET -> idempotent;                           // tylko idempotentne / z kluczem
        case DNS, ROUTE, TLS, OTHER -> false;                             // konfiguracja lub bezpieczeństwo → alarm
    };
}
// Truststore z firmowym CA zamiast „trust all”:
// keytool -importcert -alias firmowe-ca -file ca.pem -keystore truststore.p12 -storetype PKCS12
// -Djavax.net.ssl.trustStore=truststore.p12 -Djavax.net.ssl.trustStorePassword=…  (lub SSLContext w kodzie / Spring SSL bundles)` },

  { type: 'WHEN_TO_USE', heading: 'Kiedy sięgać po które narzędzie', body:
`- **Sam stack trace + czas do błędu** — pierwsza hipoteza w 30 sekund (etap i odmowa vs cisza).
- **ss / netstat po stronie celu** — przy Connection refused: czy proces nasłuchuje i na jakim adresie.
- **dig / nslookup z tego samego miejsca co aplikacja** (kontener, pod) — przy UnknownHostException.
- **openssl s_client -connect host:port -servername host -showcerts** — przy każdym błędzie TLS: łańcuch, nazwy (SAN), daty, protokoły.
- **traceroute / mtr, reguły firewalla, security groups, flow logs** — przy Connect timed out i No route to host.
- **tcpdump po stronie klienta (i serwera)** — gdy hipoteza się nie potwierdza albo trzeba udowodnić, kto wysłał RST.
- **Thread dump / metryki celu** — przy Read timed out (wolna aplikacja po drugiej stronie).
- **ToxiProxy / iptables w testach** — zawsze, gdy chcesz sprawdzić, że kod reaguje właściwie na każdy typ błędu, zanim zrobi to produkcja.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- Wyjątek mówi, **w którym etapie** padło (DNS → trasa → connect → TLS → dane); przechwyt mówi, **co przyszło z sieci**; **czas do błędu** odróżnia odmowę (ms) od ciszy (pełny timeout).
- Lab (JDK 25): refused 9 ms (RST), connect timeout 3003 ms (DROP), no route 2 ms (ICMP host-prohibited), network unreachable 0 ms (brak trasy), UnknownHost 5 ms (DNS niedostępny), read timeout 2004 ms (serwer milczy), connection reset 5 ms (RST), broken pipe 326 ms (zapis po zamknięciu), Unsupported SSL message 163 ms (TLS do HTTP), PKIX 77 ms (self-signed).
- **Ponawiaj**: refused (inna instancja), connect timeout (raz + circuit breaker), reset/read timeout tylko dla idempotentnych. **Nie ponawiaj, napraw**: DNS, trasy, REJECT, TLS.
- Dochodź do **przyczyny źródłowej** opakowanych wyjątków (Spring, Reactor Netty, JDBC); Hikari bez przyczyny sieciowej = problem puli.
- **Nigdy nie wyłączaj weryfikacji TLS** — dodaj właściwe CA; nagłe błędy PKIX mogą oznaczać przechwycenie ruchu.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
const SC = [
  ['Log: „java.net.ConnectException: Connection refused” po 9 ms do order-service:8080.', 'RST na SYN — host osiągalny, nikt nie nasłuchuje na 8080 (aplikacja nie wystartowała, zły port, bind na 127.0.0.1) lub REJECT tcp-reset. Warstwa 4. Reakcja: ss -ltnp na celu, readiness, retry do innej instancji.'],
  ['Log: „SocketTimeoutException: Connect timed out” po 3003 ms (connect timeout 3 s).', 'SYN-y bez odpowiedzi — DROP na firewallu/SG, host wyłączony, brak trasy powrotnej. Warstwa 3/4 (filtrowanie). Reakcja: traceroute, reguły firewalla/SG, flow logs; jedna ponowna próba, potem circuit breaker.'],
  ['Log: „NoRouteToHostException: No route to host” po 2 ms.', 'ICMP host-unreachable/host-prohibited (firewall REJECT) lub brak odpowiedzi ARP dla adresu w lokalnej podsieci (wtedy po ~3 s). Warstwa 3. Reakcja: reguły firewalla, istnienie hosta, ARP; nie ponawiać w pętli.'],
  ['Log: „SocketException: Network is unreachable” natychmiast.', 'Jądro klienta nie ma trasy do celu (brak default route, zła maska, brak trasy do sieci VPN). Pakiet nie wyszedł. Warstwa 3 lokalnie. Reakcja: ip route, konfiguracja sieci kontenera/hosta.'],
  ['Log: „UnknownHostException: billing.internal: Temporary failure in name resolution”.', 'DNS nieosiągalny lub SERVFAIL (nie NXDOMAIN) — resolver w kontenerze/podzie nie odpowiada lub nie zna strefy wewnętrznej. Warstwa 7 (DNS). Reakcja: dig z tego samego miejsca, /etc/resolv.conf, CoreDNS; uwaga na cache JVM.'],
  ['Log: „UnknownHostException: billng.internal: Name or service not known”.', 'NXDOMAIN — nazwa nie istnieje (literówka „billng”) lub brak rekordu w strefie widocznej z tego miejsca (split-horizon). Reakcja: poprawić konfigurację, nie ponawiać.'],
  ['Log: „SocketTimeoutException: Read timed out” po 2004 ms (soTimeout 2 s).', 'Połączenie zestawione, żądanie wysłane, brak danych od serwera przez 2 s — serwer przetwarza zbyt długo, zawieszony, czeka na swoją zależność, albo odpowiedź ginie (rzadziej). Warstwa aplikacji drugiej strony. Reakcja: metryki/thread dump celu; retry tylko idempotentnych.'],
  ['Log: „SocketException: Connection reset” przy odczycie odpowiedzi po 5 ms.', 'Przyszedł RST w trakcie połączenia: crash/restart serwera, SO_LINGER(0), idle timeout LB (pierwsze żądanie po przerwie), IPS. Reakcja: ustalić nadawcę RST (TTL, adres, czas), retry idempotentnych, poprawić konfigurację puli.'],
  ['Log: „SocketException: Broken pipe” podczas wysyłania dużego pliku po 326 ms.', 'Serwer zamknął/zresetował połączenie, a klient dalej zapisywał — np. serwer odrzucił żądanie za duże (limit rozmiaru) lub przekroczył swój timeout. Reakcja: sprawdzić limity serwera (max body size, timeouty), odpowiedź serwera przed zamknięciem (np. 413), nie ponawiać bez zmian.'],
  ['Log: „SSLException: Unsupported or unrecognized SSL message” po 163 ms.', 'Klient mówi TLS, a druga strona nie (HTTPS na port HTTP, proxy bez TLS, zły schemat w URL). Reakcja: poprawić URL/port; nie ma sensu retry.'],
  ['Log: „SSLHandshakeException: PKIX path building failed … unable to find valid certification path”.', 'Certyfikat serwera nie prowadzi do zaufanego CA w truststore klienta (self-signed, firmowe CA nieznane JVM, brak certyfikatu pośredniego, przechwycenie TLS). Reakcja: openssl s_client -showcerts, dodać właściwe CA do truststore lub naprawić łańcuch na serwerze; NIE wyłączać weryfikacji.'],
  ['Log: „SSLHandshakeException: No subject alternative names matching IP address 10.0.3.15 found”.', 'Klient łączy się po adresie IP (lub innej nazwie), a certyfikat ma SAN tylko dla nazw DNS. Reakcja: łączyć się po nazwie z certyfikatu albo wystawić certyfikat z właściwym SAN; nie wyłączać HostnameVerifier.'],
  ['Log: „SQLTransientConnectionException: HikariPool-1 - Connection is not available, request timed out after 30000ms”, bez przyczyny.', 'Pula wyczerpana — wszystkie połączenia zajęte (wolne zapytania, wyciek, za mała pula), a nie awaria sieci. Reakcja: metryki Hikari (active/pending), leakDetectionThreshold, wolne zapytania w bazie.'],
  ['Log: „reactor.netty.http.client.PrematureCloseException: Connection prematurely closed BEFORE response”.', 'Połączenie z puli zostało zamknięte przez serwer/LB przed odpowiedzią — typowo idle timeout (stale connection) lub keep-alive serwera krótszy niż maxIdleTime puli. Reakcja: maxIdleTime puli poniżej timeoutów po drodze, retry idempotentnych (lekcja 08).'],
];
for (const [p, s] of SC) ex(`Zdiagnozuj: ${p} Jaka warstwa, jaka najbardziej prawdopodobna przyczyna i jaka reakcja?`, 'Etap połączenia + czas do błędu + obraz w pakietach.', s);
const more = [
  ['Wykonaj Debug Lab z planu: uruchom ExceptionLab (serwery i klienta), zbierz pcap dla każdego scenariusza i uzupełnij tabelę „wyjątek → czas → obraz w pcap → warstwa → reakcja”.', 'Ilustracje lab i peer.', 'Wynik referencyjny (JDK 25, Linux 6.6): refused 9 ms (S → R.), connect timeout 3003 ms (retransmisje SYN), no route 2 ms (ICMP type 3 code 10), network unreachable 0 ms (brak ruchu), UnknownHost 5 ms (brak DNS — Temporary failure), read timeout 2004 ms (połączenie, potem cisza), reset 5 ms (R od serwera), broken pipe 326 ms (F/R serwera, potem nasze dane), Unsupported SSL message 163 ms (odpowiedź HTTP na ClientHello), PKIX 77 ms (Certificate, potem Alert od klienta). Reakcje wg ilustracji „co zrobić z wyjątkiem”.'],
  ['Napisz metodę rootCause(Throwable) i wyjaśnij, dlaczego logowanie tylko wrappera Spring (ResourceAccessException) utrudnia diagnozę.', 'Pętla po getCause().', 'static Throwable rootCause(Throwable t) { Throwable c = t; while (c.getCause() != null && c.getCause() != c) c = c.getCause(); return c; }. ResourceAccessException ma komunikat „I/O error on GET request for …: <komunikat przyczyny>”, ale typ zawsze ten sam — w metrykach i alertach wszystkie błędy sieci wyglądają identycznie. Typ przyczyny (ConnectException vs SocketTimeoutException vs SSLHandshakeException) wskazuje warstwę i właściwą reakcję.'],
  ['Dlaczego retry po „Read timed out” dla żądania POST /payments może być groźny i jak go zabezpieczyć?', 'Wykonanie po stronie serwera.', 'Read timeout oznacza tylko, że odpowiedź nie przyszła w czasie — serwer mógł już przetworzyć płatność. Ponowienie może obciążyć klienta dwa razy. Zabezpieczenia: klucz idempotencji (Idempotency-Key) przechowywany przez serwer, operacja „sprawdź status” przed ponowieniem, retry tylko dla GET/PUT idempotentnych, dłuższy read timeout dla operacji krytycznych.'],
  ['W logach pojawiła się nagle seria „SSLHandshakeException: PKIX path building failed” przy wywołaniach do zewnętrznego API, które wczoraj działało. Opisz kroki diagnozy z perspektywy bezpieczeństwa.', 'Zmiana certyfikatu vs przechwycenie.', 'Sprawdź openssl s_client -connect api:443 -servername api -showcerts z hosta aplikacji i z innej sieci: czy certyfikat i wystawca są te same; porównaj odcisk z oczekiwanym/publicznym (np. z CT logs, crt.sh). Jeśli z sieci firmowej widzisz inny wystawcę (np. firmowy proxy TLS) — przechwycenie przez inspekcję TLS (wymaga dodania CA lub wyjątku w proxy) albo atak MITM — eskaluj do bezpieczeństwa. Jeśli dostawca zmienił certyfikat/CA — zaktualizuj truststore (np. nowy root). Nigdy nie wyłączaj weryfikacji.'],
  ['Jak odróżnić z perspektywy klienta Javy awarię DNS od nieistniejącej nazwy?', 'Komunikat UnknownHostException, dig.', 'Komunikat: „Name or service not known” (glibc, NXDOMAIN) vs „Temporary failure in name resolution” (EAI_AGAIN — brak odpowiedzi/SERVFAIL). Potwierdzenie: dig nazwa z tego samego miejsca — status: NXDOMAIN vs SERVFAIL/timeout. Pamiętaj o cache JVM (negatywne odpowiedzi cache’owane domyślnie 10 s) i o tym, że kontener może używać innego resolvera niż host.'],
  ['Zaproponuj zestaw metryk i alertów dla klienta HTTP, który pozwoli dyżurnemu w minutę odróżnić awarię sieci od awarii zależności.', 'Typ przyczyny, cel, czas.', 'Licznik błędów z tagami target i exception (typ przyczyny źródłowej), histogram czasu do błędu, histogram czasu odpowiedzi. Alerty: wzrost ConnectException do jednego celu (instancje padły/wdrożenie), wzrost SocketTimeoutException(connect) do wielu celów (sieć/firewall), SSLHandshakeException > 0 (certyfikaty/MITM), UnknownHostException > 0 (DNS), wzrost read timeout przy normalnych connect (wolna zależność). Dashboard z podziałem po typie przyczyny.'],
  ['Dlaczego „Broken pipe” podczas wysyłania dużego żądania często oznacza odrzucenie po stronie serwera, a nie problem sieci?', 'Serwer zamyka po decyzji.', 'Serwer (lub proxy) może zdecydować o odrzuceniu już po nagłówkach — za duże body (np. limit 10 MB), brak autoryzacji, przekroczony czas — wysyła odpowiedź błędu (413/401) i zamyka połączenie, nie czytając reszty. Klient dalej zapisuje treść, dostaje RST i zgłasza Broken pipe, często zanim przeczyta odpowiedź z kodem błędu. Rozwiązanie: Expect: 100-continue, sprawdzenie limitów, odczyt odpowiedzi błędu.'],
  ['Jak przetestować w CI, że aplikacja poprawnie reaguje na Connection reset i Read timed out zależności?', 'ToxiProxy.', 'Testcontainers z ToxiProxy przed zależnością: toksyczność reset_peer (RST po zadanym czasie) i timeout (zatrzymanie danych) lub latency większe niż read timeout. Asercje: właściwy typ błędu po stronie aplikacji (np. 503 z czytelnym komunikatem), retry tylko dla idempotentnych wywołań (licznik wywołań w mocku), działanie circuit breakera, brak zawieszonych wątków, czas odpowiedzi ograniczony timeoutami.'],
  ['Opisz, jak w Wiresharku ustalić, czy Connection reset wysłał serwer, czy urządzenie pośrednie.', 'TTL, seq, czas, przechwyt po obu stronach.', 'Porównaj pole TTL pakietu RST z TTL innych pakietów od serwera (różnica = inne urządzenie wstrzyknęło RST), sprawdź numer sekwencyjny RST (urządzenia czasem używają nietypowych wartości), czas względem ostatniej aktywności (RST tuż po długiej ciszy = idle timeout LB/NAT), przechwyć ruch jednocześnie po stronie serwera — jeśli serwer nie wysłał RST, zrobiło to coś po drodze; sprawdź logi LB/IPS.'],
  ['Wyjaśnij różnicę między HttpConnectTimeoutException a HttpTimeoutException w java.net.http.', 'Connect vs request.', 'HttpConnectTimeoutException (podklasa HttpTimeoutException) — nie udało się nawiązać połączenia w czasie connectTimeout z HttpClient.Builder. HttpTimeoutException „request timed out” — połączenie było, ale odpowiedź nie przyszła w czasie HttpRequest.timeout(). Do JDK 25 limit kończy się po odebraniu nagłówków, od JDK 26 obejmuje też treść. Kolejność catch: najpierw HttpConnectTimeoutException.'],
  ['Kolega proponuje „naprawić” PKIX przez TrustManager akceptujący wszystko w środowisku testowym. Co odpowiesz i jakie bezpieczne alternatywy wskażesz?', 'MITM, wyciek do produkcji.', 'Taki TrustManager akceptuje dowolny certyfikat — każdy w sieci może podszyć się pod serwer (MITM), a kod „testowy” regularnie trafia na produkcję. Alternatywy: dodać testowe CA do truststore testów (Spring SSL bundles, -Djavax.net.ssl.trustStore), użyć certyfikatów od wewnętrznego CA, mkcert lokalnie, Testcontainers z certyfikatem i truststore generowanym w teście. Reguła analizy statycznej blokująca „trust all” (Sonar S4830).'],
  ['Dlaczego warto logować czas do błędu, a nie tylko typ wyjątku? Podaj dwa przykłady, w których typ jest ten sam, a czas zmienia diagnozę.', 'ARP vs ICMP, connect timeout.', 'NoRouteToHostException po 2 ms = ICMP host-prohibited (firewall REJECT), a po ~3000 ms = brak odpowiedzi ARP w lokalnej podsieci (host nie istnieje). SocketTimeoutException: Connect timed out równy skonfigurowanemu timeoutowi = cisza (DROP), ale jeśli timeout wynosi 30 s, a błąd przychodzi po 21 s na Windows — zadziałał systemowy limit retransmisji SYN, a nie timeout aplikacji (konfiguracja nie działa).'],
  ['Zbuduj krótki runbook „pierwsze polecenie” dla pięciu najczęstszych wyjątków.', 'Jedno polecenie na wyjątek.', 'Connection refused → na celu: ss -ltnp | grep :PORT (czy nasłuchuje, na jakim adresie). Connect timed out → z klienta: nc -vz -w 3 host port, traceroute -T -p port host; sprawdź SG/firewall. UnknownHost → z kontenera: dig nazwa; cat /etc/resolv.conf. Read timed out → na celu: metryki czasu odpowiedzi, jcmd PID Thread.print. PKIX → openssl s_client -connect host:443 -servername host -showcerts. Każdy krok z zapisem wyniku w incydencie.'],
  ['Na czym polega różnica między „Connection reset” przy odczycie a „Connection reset by peer” przy zapisie w Javie na Linuksie?', 'ECONNRESET przy read/write.', 'Oba pochodzą od ECONNRESET — druga strona przysłała RST. Przy odczycie JDK zgłasza „Connection reset”, przy zapisie — zależnie od momentu — „Broken pipe” (EPIPE, gdy gniazdo już zamknięte) albo „Connection reset by peer”. Diagnostycznie to ta sama sytuacja: połączenie nie istnieje po drugiej stronie; różni się moment, w którym aplikacja się o tym dowiedziała.'],
  ['Dlaczego UnknownHostException może utrzymywać się kilka sekund po naprawie DNS i jak to kontrolować?', 'Negatywny cache JVM.', 'JVM cache’uje negatywne wyniki rozwiązywania nazw (networkaddress.cache.negative.ttl, domyślnie 10 s) oraz pozytywne (networkaddress.cache.ttl, domyślnie 30 s bez security managera). Po naprawie DNS aplikacja przez ten czas nadal zgłasza błąd. Kontrola: ustawienie właściwości w java.security lub Security.setProperty przy starcie (nie przez -D), krótsze TTL tam, gdzie adresy często się zmieniają (lekcja 05/03).'],
  ['Jak zmapować wyjątki Javy na model OSI/TCP-IP przy raportowaniu incydentu dla zespołu sieci?', 'Warstwy 3, 4, 5–7.', 'Warstwa 3 (sieć): Network is unreachable, NoRouteToHost (ICMP/ARP). Warstwa 4 (transport): Connection refused (RST), Connect timed out (brak SYN-ACK), Connection reset, Broken pipe, Read timed out (transport działa, brak danych). Warstwa 5–7: UnknownHost (DNS), SSLHandshakeException/SSLException (TLS), błędy HTTP. Raport: warstwa, cel, czas, dowód (pcap/logi), wpływ.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
