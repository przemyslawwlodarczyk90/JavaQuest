// Generuje lekcje _ns_04_tcp_udp_quic/08_KeepaliveNagleDelayedAck.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_08_keep_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/08_KeepaliveNagleDelayedAck.json
// KeepLab przetestowany w Dockerze: cli → rtr (NAT, conntrack established 5 s, DROP INVALID) → srv.
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const buildQuiz = require('./ns04_08_keep_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_08_KeepLab.java.txt'), 'utf8').trim();
const kaDetect = (idle, intvl, cnt) => idle + intvl * cnt;
const hms = (s) => `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min ${s % 60} s`;

const theory = [
  { type: 'INTRO', heading: 'Trzy mechanizmy, które psują aplikacje po cichu', ...img('ns04-08-timeline.svg', 'Sekwencja: pierwsze żądanie przechodzi przez NAT i dostaje odpowiedź; po 8 sekundach ciszy NAT usuwa wpis po swoim timeoucie bezczynności; drugie żądanie na połączeniu z puli jest porzucane jako nieznane, a klient Java dostaje timeout po 5 sekundach albo Connection reset.'),
    body:
`Ta lekcja dotyczy trzech mechanizmów TCP. Każdy z nich ma dobry cel, ale w połączeniu ze współczesną infrastrukturą (load balancery, NAT, chmura) daje klasyczne „niewyjaśnione” problemy produkcyjne:
- **„Pierwsze żądanie po przerwie zawsze pada.”** Połączenie leży w puli, a load balancer albo NAT po kilku minutach bezczynności usuwa je ze swojej tablicy, nic nikomu nie mówiąc. Rano pierwsze żądanie dostaje timeout albo „Connection reset”, drugie działa. Odtworzyliśmy to w labie: NAT z timeoutem 5 s, 8 s ciszy → **HttpTimeoutException po 5004 ms**. Poprawka konfiguracją puli → **HTTP 200 po 4 ms**.
- **„Każde wywołanie trwa równo 40 ms, choć serwer odpowiada w mikrosekundach.”** To spotkanie **algorytmu Nagle'a** u nadawcy z **delayed ACK** u odbiorcy. W labie: **44 ms** na wymianę z Nagle'em, **0,19 ms** z \`TCP_NODELAY\`.
- **„Martwe połączenie wisi godzinami.”** Domyślny **TCP keepalive** w Linuksie zaczyna sprawdzać partnera dopiero po **2 godzinach** ciszy.

W tej lekcji: TCP keepalive vs HTTP keep-alive, timeouty bezczynności load balancerów i NAT (np. 350 s AWS NLB/NAT Gateway) a pule połączeń, Nagle + delayed ACK, \`TCP_NODELAY\`, parametry \`tcp_keepalive_*\` i ustawienia w Javie (\`ExtendedSocketOptions\`, \`jdk.httpclient.keepalive.timeout\`) oraz **Failure Lab z planu**. Cele: Network+ N10-009 (rozwiązywanie problemów z połączeniami, NAT), CCNA v2 (TCP), Security+ (urządzenia stanowe i ich timeouty).` },

  { type: 'DEFINITION', heading: 'Słownik', body:
`- **TCP keepalive (SO_KEEPALIVE)** — po okresie ciszy jądro wysyła puste sondy (ACK z seq − 1); żywy partner odpowiada ACK, martwy — nie (lub RST). Cel: wykryć martwego partnera i podtrzymać wpis w urządzeniach stanowych.
- **Parametry Linuksa**: \`net.ipv4.tcp_keepalive_time\` = 7200 s (pierwsza sonda po 2 h ciszy), \`tcp_keepalive_intvl\` = 75 s, \`tcp_keepalive_probes\` = 9 → martwy partner wykryty po ${hms(kaDetect(7200, 75, 9))}. W Javie per gniazdo: \`ExtendedSocketOptions.TCP_KEEPIDLE\`, \`TCP_KEEPINTERVAL\`, \`TCP_KEEPCOUNT\` (JDK 11+).
- **HTTP keep-alive (połączenie trwałe)** — wiele żądań HTTP w jednym połączeniu TCP (domyślne w HTTP/1.1); po czasie bezczynności klient lub serwer zamyka połączenie (Tomcat \`keepAliveTimeout\` domyślnie równy connectionTimeout, czyli 60 s w Spring Boot; java.net.http — \`jdk.httpclient.keepalive.timeout\`).
- **Idle timeout urządzeń stanowych** — NAT, firewall, load balancer usuwają wpis połączenia po czasie ciszy: AWS ALB 60 s (domyślnie), AWS NLB i NAT Gateway 350 s, Azure Load Balancer 4 min (domyślnie). Po usunięciu kolejne pakiety są porzucane lub dostają RST.
- **Stale connection** — połączenie, które obie strony uważają za ESTABLISHED, a urządzenie po drodze już zapomniało.
- **Algorytm Nagle'a** (RFC 896) — gdy są niepotwierdzone dane, nadawca **wstrzymuje małe segmenty** i skleja je, aż przyjdzie ACK lub uzbiera się pełny MSS. Ogranicza zalew „tinygramów”.
- **Delayed ACK** (RFC 1122) — odbiorca nie potwierdza każdego segmentu od razu, tylko czeka (Linux min. ok. 40 ms, Windows klasycznie 200 ms, a w Windows 11 z szablonem „Internet” 40 ms) na drugi segment lub dane zwrotne, by „podpiąć” ACK. Wysyła ACK najpóźniej przy co drugim pełnym segmencie.
- **TCP_NODELAY** — wyłącza Nagle'a dla gniazda (Java: \`setTcpNoDelay(true)\`); małe zapisy idą od razu.
- **TCP_QUICKACK / TCP_CORK** — linuksowe opcje: natychmiastowy ACK (chwilowo) / „korek” sklejający zapisy do jego zdjęcia.
- **Write-write-read** — wzorzec dwóch małych zapisów i odczytu odpowiedzi; idealne warunki dla 40-milisekundowego zakleszczenia Nagle + delayed ACK.` },

  { type: 'ANALOGY', heading: 'Portier, który zapomina gości', body:
`**Idle timeout** to portier w budynku (NAT/LB), który zapisuje, kto do kogo przyszedł. Jeśli przez 5 minut nic się nie dzieje, wykreśla gościa z listy. Gość (połączenie z puli) nadal siedzi w sali konferencyjnej, a gospodarz (serwer) nadal na niego czeka — ale gdy gość wyjdzie po kawę i wróci, portier go nie wpuści (**DROP**) albo wyrzuci (**RST**). Rozwiązania: gość co kilka minut macha portierowi (**TCP keepalive**) albo sam wychodzi przed upływem 5 minut i wraca jako nowy gość (**krótszy idle timeout puli**).

**Nagle i delayed ACK** to dwóch uprzejmych kolegów. Nadawca (Nagle): „nie będę wysyłał pojedynczych słów, poczekam, aż poprzednie zostanie potwierdzone, i wyślę więcej naraz”. Odbiorca (delayed ACK): „nie będę potwierdzał od razu, poczekam chwilę, może sam będę miał coś do odpowiedzenia”. Gdy nadawca wysłał pół zdania i czeka na potwierdzenie, a odbiorca czeka na drugą połowę, żeby odpowiedzieć — **obaj czekają grzecznie ok. 40 ms**, aż skończy się cierpliwość odbiorcy (timer delayed ACK). Wystarczy, że nadawca powie całe zdanie naraz (**jeden write()**) albo przestanie czekać (**TCP_NODELAY**).` },

  { type: 'VISUAL_EXAMPLE', heading: 'Nagle + delayed ACK na osi czasu', ...img('ns04-08-nagle.svg', 'Diagram: klient wysyła nagłówek, drugi mały zapis jest wstrzymany przez algorytm Nagle’a, bo pierwszy nie jest potwierdzony; serwer opóźnia ACK o około 40 milisekund; dopiero po ACK klient wysyła treść i dostaje odpowiedź. W labie 44 ms na wymianę z Nagle’em i 0,19 ms z TCP_NODELAY.'),
    body:
`Klient wysyła żądanie dwoma wywołaniami \`write()\` (100 B nagłówka i 100 B treści) bez bufora i czeka na 1-bajtową odpowiedź. Serwer odpowiada dopiero po otrzymaniu całych 200 B. Pomiar ze 200 wymian w sieci bez opóźnień:`,
    code:
`ip netns exec cli java KeepLab.java nagle 10.9.0.2 9000 on    →  TCP_NODELAY=false: średnio 44.09 ms na wymianę
ip netns exec cli java KeepLab.java nagle 10.9.0.2 9000 off   →  TCP_NODELAY=true:  średnio 0.19 ms na wymianę

Co się dzieje przy Nagle'u:
  t=0       klient: write(nagłówek)  → segment wysłany (brak niepotwierdzonych danych)
  t=0       klient: write(treść)     → WSTRZYMANY (są niepotwierdzone dane, segment < MSS)
  t=0..40   serwer: ma 100 B z 200 → nie odpowiada; delayed ACK czeka na dane zwrotne lub drugi segment
  t≈40 ms   serwer: timer delayed ACK → wysyła ACK
  t≈40 ms   klient: ACK przyszedł → wysyła treść; serwer odpowiada natychmiast
Wynik: każde wywołanie kosztuje ok. 40 ms „ciszy”, choć obie strony są bezczynne.` },

  { type: 'CODE_BASIC', heading: 'Ustawienia w Javie: keepalive, idle timeout puli, TCP_NODELAY', body:
`Każdy klient ma inne pokrętła. Klucz to **dopasowanie czasów** do najkrótszego idle timeoutu na ścieżce i unikanie małych zapisów.`,
    code:
`// 1. Surowe gniazdo: TCP keepalive krótszy niż idle timeout NAT/LB (JDK 11+)
Socket s = new Socket();
s.setKeepAlive(true);
s.setOption(ExtendedSocketOptions.TCP_KEEPIDLE, 60);        // pierwsza sonda po 60 s ciszy
s.setOption(ExtendedSocketOptions.TCP_KEEPINTERVAL, 10);    // kolejne co 10 s
s.setOption(ExtendedSocketOptions.TCP_KEEPCOUNT, 3);        // 3 nieudane → zerwij (wykrycie w ok. 90 s)
s.setTcpNoDelay(true);                                      // protokoły żądanie–odpowiedź

// 2. java.net.http.HttpClient — czas bezczynności połączeń w puli (sekundy, właściwość systemowa)
//    -Djdk.httpclient.keepalive.timeout=30         (HTTP/1.1)
//    -Djdk.httpclient.keepalive.timeout.h2=30      (HTTP/2)

// 3. Apache HttpClient 5 — zamykaj bezczynne i sprawdzaj przed użyciem
PoolingHttpClientConnectionManager cm = PoolingHttpClientConnectionManagerBuilder.create()
        .setDefaultConnectionConfig(ConnectionConfig.custom()
                .setTimeToLive(TimeValue.ofMinutes(5))
                .setValidateAfterInactivity(TimeValue.ofSeconds(10)).build()).build();
CloseableHttpClient http = HttpClients.custom().setConnectionManager(cm)
        .evictIdleConnections(TimeValue.ofSeconds(50)).build();   // < ALB 60 s

// 4. HikariCP — połączenia JDBC przez NAT/firewall
spring.datasource.hikari.keepalive-time=60000          # ping bezczynnych połączeń co 60 s (< 350 s NAT GW)
spring.datasource.hikari.max-lifetime=1800000          # wymiana połączeń co 30 min

// 5. Reactor Netty (WebClient)
ConnectionProvider.builder("api").maxIdleTime(Duration.ofSeconds(50)).maxLifeTime(Duration.ofMinutes(5)).build();` },

  { type: 'STEP_BY_STEP', heading: 'Failure Lab z planu: „pierwsze żądanie po przerwie zawsze pada”', ...img('ns04-08-lab.svg', 'Wyniki labu z NAT o timeoucie bezczynności 5 sekund: domyślny HttpClient dostaje timeout po 5004 ms, z jdk.httpclient.keepalive.timeout równym 3 sekundy drugie żądanie działa po 4 ms; gniazdo bez keepalive dostaje Read timed out, a z TCP keepalive co 2 sekundy wymiana działa.'),
    body:
`Lab sprawdzony w kontenerze \`eclipse-temurin:25\` z trzema namespace'ami: klient (10.1.0.2) → router z NAT (10.1.0.1 / 10.9.0.1) → serwer (10.9.0.2).

1. Router jak brama NAT w chmurze: \`iptables -t nat -A POSTROUTING -o r1 -j MASQUERADE\`, \`iptables -A FORWARD -m conntrack --ctstate INVALID -j DROP\`, \`sysctl net.netfilter.nf_conntrack_tcp_loose=0\`.
2. Skrócony „idle timeout”: \`sysctl -w net.netfilter.nf_conntrack_tcp_timeout_established=5\` (w AWS NAT Gateway to 350 s — w labie 5 s, żeby nie czekać).
3. Serwer: \`ip netns exec srv java KeepLab.java server &\`.
4. Odtworzenie błędu: \`ip netns exec cli java KeepLab.java idle http://10.9.0.2:8080/ 8000\` → żądanie 1: **HTTP 200**, 8 s ciszy, żądanie 2: **HttpTimeoutException po 5004 ms**. Dowód: \`conntrack -L\` w rtr przed i po przerwie — wpis znika; tcpdump po stronie serwera nie widzi drugiego żądania.
5. Poprawka 1 (pula): \`java -Djdk.httpclient.keepalive.timeout=3 KeepLab.java idle …\` → klient sam zamyka bezczynne połączenie po 3 s, drugie żądanie idzie nowym połączeniem: **HTTP 200 po 4 ms**.
6. Poprawka 2 (TCP keepalive): \`KeepLab.java tcpka 10.9.0.2 9000 off 8000\` → **Read timed out po 5006 ms**; \`… on 8000\` (sondy co 2 s) → **OK po 1 ms** — sondy odświeżają wpis conntrack.
7. Zasada do zapamiętania: **idle puli < keep-alive serwera < idle timeout urządzeń**, albo TCP keepalive krótszy niż najkrótszy idle timeout. Dodatkowo retry dla idempotentnych żądań jako siatka bezpieczeństwa.` },

  { type: 'NOTE', heading: 'Liczby i domyślne wartości, które musisz znać', ...img('ns04-08-liveness.svg', 'Porównanie: TCP keepalive wysyła puste sondy po okresie ciszy, by wykryć martwego partnera i podtrzymać wpis w NAT, domyślnie w Linuksie po 2 godzinach; HTTP keep-alive to ponowne użycie połączenia dla wielu żądań, zamykane po czasie bezczynności. Zasada doboru czasów: pula klienta krótsza niż serwer i niż urządzenia pośrednie.'),
    body:
`- **Linux TCP keepalive**: 7200 s + 9 × 75 s = **${kaDetect(7200, 75, 9)} s (${hms(kaDetect(7200, 75, 9))})** do wykrycia martwego partnera. Pierwsza sonda po 2 h — dłużej niż idle timeout **każdego** popularnego LB/NAT, więc domyślny keepalive niczego nie „podtrzyma”.
- **Ustawienie praktyczne**: TCP_KEEPIDLE 60 s, INTERVAL 10 s, COUNT 3 → wykrycie po ${kaDetect(60, 10, 3)} s i podtrzymanie wpisów w urządzeniach z timeoutem ≥ 60 s.
- **Idle timeouty**: AWS ALB 60 s (domyślnie, konfigurowalny), AWS NLB 350 s (konfigurowalny w nowszych wersjach), AWS NAT Gateway 350 s, Azure Load Balancer 4 min (domyślnie, konfigurowalny). Firewalle korporacyjne: często 30–60 min.
- **Serwery**: Spring Boot/Tomcat — keep-alive do 60 s bezczynności (connection-timeout) i do 100 żądań na połączenie (max-keep-alive-requests); Nginx \`keepalive_timeout 75s\`.
- **Delayed ACK**: Linux ok. 40 ms (min.); Windows według dokumentacji Microsoftu 200 ms, ale w Windows 11 szablon „Internet” ma 40 ms, a „Compat” 200 ms (sprawdź: \`Get-NetTCPSetting | Select SettingName, DelayedAckTimeout\`). Zakleszczenie Nagle + delayed ACK kosztuje tyle, ile czeka odbiorca.
- **Nagle**: włączony domyślnie dla każdego gniazda TCP w Javie (\`getTcpNoDelay() == false\`). Netty, gRPC-Java, sterowniki PostgreSQL i wiele klientów HTTP domyślnie ustawiają TCP_NODELAY.
- **Kubernetes**: conntrack węzła (\`nf_conntrack_tcp_timeout_established\` domyślnie 5 dni w Linuksie, ale bywa obniżany) i kube-proxy też mogą „zapominać” połączenia.` },

  { type: 'CODE_PRACTICAL', heading: 'KeepLab: idle timeout NAT, TCP keepalive i Nagle (przetestowany)', body:
`Jeden plik z czterema trybami: serwer (HTTP i surowy TCP), \`idle\` (pula java.net.http i przerwa), \`tcpka\` (surowe gniazdo z keepalive lub bez) oraz \`nagle\` (write-write-read z Nagle'em lub bez). Wyniki z labu są w komentarzach i na ilustracji. Zwróć uwagę na import \`jdk.net.ExtendedSocketOptions\` — to standardowy moduł JDK (jdk.net), nie zewnętrzna biblioteka.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Gdzie to spotkasz w pracy', body:
`**Jako Java developer:**
- **Pule HTTP do usług za LB** (ALB, NLB, Ingress): ustaw idle w puli poniżej idle timeoutu LB; włącz walidację połączeń przed użyciem (Apache \`validateAfterInactivity\`) lub retry idempotentnych żądań. Typowy objaw braku: \`NoHttpResponseException\`, \`Connection reset\`, \`HttpTimeoutException\` „tylko rano”.
- **Pule JDBC przez NAT Gateway / firewall**: Hikari \`keepalive-time\` (np. 60 s) i \`max-lifetime\` krótszy niż timeouty urządzeń/bazy; inaczej pierwsze zapytanie po nocy dostaje „Connection reset” lub wisi do socketTimeout.
- **Długie połączenia** (WebSocket, gRPC streaming, Kafka, MQTT): heartbeat aplikacyjny (ping/pong WebSocket, gRPC \`keepAliveTime\`) lub TCP keepalive — inaczej LB zamknie bezczynny strumień.
- **Protokoły żądanie–odpowiedź na własnych gniazdach** (Redis, Memcached, binarne protokoły): składaj żądanie w buforze i wysyłaj jednym \`write()\`; włącz \`TCP_NODELAY\`. Objaw zapomnienia: stałe ~40 ms (Linux) lub do ~200 ms (starszy Windows) na wywołanie.
- **Testy wydajności**: jeśli p50 wynosi równo 40 ms przy lokalnym serwerze — szukaj Nagle + delayed ACK, nie „wolnej bazy”.

**Jako obrońca / SRE:**
- Urządzenia stanowe (firewall, NAT) mają ograniczone tablice połączeń — idle timeout to ochrona przed ich wyczerpaniem (także przed atakami trzymającymi tysiące bezczynnych sesji). Nie wydłużaj go bez potrzeby — skróć idle po stronie aplikacji.
- **Wykrywanie**: wzrost „Connection reset” i timeoutów na pierwszym żądaniu po przerwie, w logach LB — zamknięcia z powodu idle; korelacja z porą dnia (po nocy, po weekendzie).
- **TCP keepalive a prywatność/koszty**: sondy co kilka sekund na tysiącach połączeń mobilnych zużywają baterię i transfer — dobieraj interwały świadomie.` },

  { type: 'PITFALL', heading: 'Częste błędy', body:
`- **Mylenie TCP keepalive z HTTP keep-alive** — pierwszy to sondy jądra, drugi to ponowne użycie połączenia; konfiguruje się je zupełnie inaczej.
- **Liczenie na domyślny TCP keepalive** — pierwsza sonda po 2 h; LB i NAT zapomną połączenie dużo wcześniej.
- **Idle w puli dłuższy niż timeout LB** — gwarantowane „stale connections”.
- **Wydłużanie idle timeoutu LB „żeby działało”** zamiast naprawy puli — przenosi problem i zużywa zasoby urządzenia.
- **Dwa małe write() bez bufora** (nagłówek, potem treść) — klasyczne 40 ms; \`BufferedOutputStream\` + \`flush()\` po całym komunikacie albo \`TCP_NODELAY\`.
- **TCP_NODELAY bez buforowania** — wtedy każdy mały zapis to osobny pakiet (40 B nagłówków na kilka bajtów danych): więcej pakietów, większe obciążenie. Najlepiej: bufor + NODELAY.
- **Retry nieidempotentnego POST po „Connection reset”** — żądanie mogło dotrzeć do serwera przed resetem; tylko z kluczem idempotencji.
- **Za krótkie interwały keepalive na urządzeniach mobilnych** — bateria i koszty transferu; dla IoT/mobile stosuj dłuższe heartbeaty aplikacyjne.` },

  { type: 'CODE_WRONG', heading: 'Źle: pula bez limitu bezczynności i dwa małe zapisy', body:
`Klient trzyma połączenia w nieskończoność (za NLB z timeoutem 350 s) i wysyła każde żądanie dwoma zapisami bez bufora. Skutek: pierwsze żądanie po przerwie pada, a każde pozostałe kosztuje ~40 ms.`,
    code:
`// Pula Apache bez evictIdleConnections i bez walidacji
CloseableHttpClient http = HttpClients.custom()
        .setConnectionManager(new PoolingHttpClientConnectionManager())   // połączenia żyją dowolnie długo
        .build();

// Własny protokół do usługi cenowej (gniazdo z puli)
OutputStream out = socket.getOutputStream();          // bez bufora, Nagle włączony (domyślnie)
out.write(header);                                    // 1. mały segment — wysłany
out.write(payload);                                   // 2. czeka na ACK (Nagle) — serwer czeka z ACK (delayed ACK)
int status = socket.getInputStream().read();          // każde wywołanie ≈ 40 ms (Linux) / do 200 ms (starszy Windows)` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: dopasowane czasy, walidacja, jeden zapis', body:
`Idle w puli poniżej najkrótszego timeoutu po drodze, walidacja po bezczynności, retry tylko dla idempotentnych żądań; komunikat budowany w buforze i wysyłany jednym zapisem z \`TCP_NODELAY\`.`,
    code:
`PoolingHttpClientConnectionManager cm = PoolingHttpClientConnectionManagerBuilder.create()
        .setDefaultConnectionConfig(ConnectionConfig.custom()
                .setValidateAfterInactivity(TimeValue.ofSeconds(10))
                .setTimeToLive(TimeValue.ofMinutes(5)).build())
        .build();
CloseableHttpClient http = HttpClients.custom()
        .setConnectionManager(cm)
        .evictIdleConnections(TimeValue.ofSeconds(300))           // < NLB 350 s
        .setRetryStrategy(new DefaultHttpRequestRetryStrategy(1, TimeValue.ofMilliseconds(100)))  // tylko idempotentne
        .build();

// Własny protokół: cały komunikat w jednym write()
socket.setTcpNoDelay(true);
DataOutputStream out = new DataOutputStream(new BufferedOutputStream(socket.getOutputStream(), 8192));
out.write(header);
out.write(payload);
out.flush();                                           // jeden segment (lub kilka pełnych) — bez czekania na ACK
int status = socket.getInputStream().read();           // ≈ RTT zamiast RTT + 40 ms` },

  { type: 'WHEN_TO_USE', heading: 'Który mechanizm wybrać', body:
`- **Krótszy idle w puli** (najprostsze i najpewniejsze) — dla klientów HTTP/JDBC rozmawiających przez LB/NAT: idle < najkrótszy timeout na ścieżce.
- **TCP keepalive (krótkie parametry)** — dla długich połączeń, które muszą przetrwać ciszę (konsole administracyjne, tunelowanie, replikacja), i do szybkiego wykrywania martwych partnerów po stronie serwera.
- **Heartbeat aplikacyjny** (WebSocket ping, gRPC keepalive, Kafka heartbeat) — gdy potrzebujesz sprawdzić także aplikację, nie tylko jądro, albo działasz przez proxy L7, które nie przepuszcza sond TCP.
- **Walidacja przed użyciem / retry** — siatka bezpieczeństwa dla przypadków, których czasy nie wyłapią.
- **TCP_NODELAY** — protokoły żądanie–odpowiedź, interaktywne (RPC, bazy, gry, terminale). **Nagle zostaw** dla strumieni wielu drobnych zapisów, w których opóźnienie nie ma znaczenia (logi, telemetria) — albo buforuj w aplikacji.
- **Buforowanie zapisu** — zawsze, niezależnie od Nagle'a: jeden komunikat = jeden \`write()\`/\`flush()\`.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- **TCP keepalive** (sondy jądra) ≠ **HTTP keep-alive** (ponowne użycie połączenia).
- Linux: pierwsza sonda po **7200 s**, łącznie ${hms(kaDetect(7200, 75, 9))} do wykrycia martwego partnera; w Javie per gniazdo \`ExtendedSocketOptions.TCP_KEEPIDLE/INTERVAL/COUNT\`.
- **Idle timeouty** urządzeń (ALB 60 s, NLB/NAT GW 350 s, Azure LB 4 min) usuwają połączenia po cichu → „pierwsze żądanie po przerwie pada”. Lab: **HttpTimeoutException po 5004 ms**; poprawka \`jdk.httpclient.keepalive.timeout=3\` → **HTTP 200 po 4 ms**; TCP keepalive co 2 s → **OK**.
- Zasada: **idle puli < keep-alive serwera < idle timeout urządzeń** (lub keepalive krótszy niż najkrótszy timeout), plus walidacja/retry idempotentnych żądań.
- **Nagle + delayed ACK** przy write-write-read: ok. 40 ms (Linux) / do 200 ms (starszy Windows) na wymianę. Lab: **44,09 ms vs 0,19 ms** z \`TCP_NODELAY\`.
- Lekarstwo: **jeden write() na komunikat** (bufor + flush) i \`TCP_NODELAY\` dla protokołów żądanie–odpowiedź.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const [i, v, c] of [[7200, 75, 9], [60, 10, 3], [300, 30, 5], [30, 5, 4], [2, 2, 3], [120, 20, 6]]) {
  ex(`Parametry TCP keepalive: idle ${i} s, interwał ${v} s, liczba sond ${c}. Po jakim czasie ciszy martwy partner zostanie wykryty?`, 'idle + interwał × liczba sond.', `${i} + ${v} × ${c} = ${kaDetect(i, v, c)} s (${hms(kaDetect(i, v, c))}).`);
}
for (const [idle, dev, name] of [[7200, 350, 'AWS NLB'], [60, 350, 'AWS NAT Gateway'], [300, 60, 'AWS ALB'], [200, 240, 'Azure LB (4 min)']]) {
  ex(`Połączenie przez ${name} (idle timeout ${dev} s). TCP keepalive: pierwsza sonda po ${idle} s ciszy. Czy wpis w urządzeniu przetrwa długą ciszę?`, 'Sonda musi przyjść przed upływem idle timeoutu.', idle < dev ? `Tak — sonda po ${idle} s < ${dev} s odświeża wpis (o ile urządzenie liczy sondy jako ruch; kolejne sondy muszą przychodzić częściej niż co ${dev} s).` : `Nie — urządzenie usunie wpis po ${dev} s, a pierwsza sonda przyjdzie dopiero po ${idle} s. Ustaw TCP_KEEPIDLE < ${dev} s albo zamykaj bezczynne połączenia wcześniej.`);
}
for (const [n, d] of [[1000, 40], [1000, 200], [50, 40], [20000, 40]]) {
  ex(`Usługa wykonuje ${n} wywołań sekwencyjnie wzorcem write-write-read; delayed ACK odbiorcy to ${d} ms. Ile czasu „zmarnuje” na zakleszczeniu Nagle + delayed ACK?`, 'liczba wywołań × opóźnienie.', `${n} × ${d} ms = ${n * d} ms (${(n * d) / 1000} s). Z jednym write() lub TCP_NODELAY — praktycznie zero.`);
}
const more = [
  ['Wykonaj Failure Lab z planu: NAT z idle timeout 5 s, żądanie, 8 s ciszy, drugie żądanie; potem poprawka konfiguracją puli i wariant z TCP keepalive.', 'KeepLab idle / tcpka, conntrack -L.', 'Wynik referencyjny: domyślny HttpClient — żądanie 1 HTTP 200, żądanie 2 HttpTimeoutException po 5004 ms (wpis conntrack wygasł, pakiety porzucone jako INVALID). -Djdk.httpclient.keepalive.timeout=3 — klient zamknął bezczynne połączenie po 3 s, żądanie 2 HTTP 200 po 4 ms przez nowe połączenie. Surowe gniazdo: bez keepalive Read timed out po 5006 ms; z TCP_KEEPIDLE=2 s OK po 1 ms. Zasada: idle puli < idle urządzeń lub keepalive krótszy niż najkrótszy timeout.'],
  ['Wyjaśnij różnicę między TCP keepalive a HTTP keep-alive i podaj, jak skonfigurować każdy z nich w aplikacji Spring Boot z java.net.http.HttpClient.', 'Sondy jądra vs ponowne użycie.', 'TCP keepalive: jądro wysyła puste sondy po okresie ciszy, wykrywa martwego partnera i podtrzymuje wpisy NAT — konfiguracja per gniazdo (SO_KEEPALIVE + ExtendedSocketOptions) lub globalnie (sysctl tcp_keepalive_*); java.net.http nie udostępnia opcji gniazd. HTTP keep-alive: wiele żądań HTTP na jednym połączeniu; w java.net.http czas bezczynności w puli ustawia -Djdk.httpclient.keepalive.timeout (HTTP/1.1) i .h2 (HTTP/2); po stronie serwera Spring Boot: server.tomcat.keep-alive-timeout i max-keep-alive-requests.'],
  ['Pierwsze zapytanie JDBC rano kończy się „Connection reset”, kolejne działają. Baza jest w innym VPC, ruch idzie przez NAT Gateway. Diagnoza i naprawa?', 'Idle timeout 350 s, Hikari.', 'Połączenia w puli Hikari przez noc są bezczynne; NAT Gateway po 350 s usuwa ich wpisy. Rano sterownik używa połączenia z puli — NAT nie zna krotki i odpowiada RST (lub porzuca → timeout). Naprawa: spring.datasource.hikari.keepalive-time=60000 (ping bezczynnych połączeń co 60 s < 350 s), max-lifetime krótszy niż timeouty bazy/urządzeń (np. 30 min), ewentualnie tcpKeepAlive=true w sterowniku PostgreSQL z krótszymi parametrami systemowymi; alternatywnie ruch przez VPC peering/PrivateLink zamiast NAT.'],
  ['Mikroserwis wywołuje Redis własnym klientem i każde GET trwa ok. 40 ms przy lokalnej sieci. Co sprawdzisz w kodzie i w przechwycie?', 'Nagle + delayed ACK.', 'W kodzie: czy komenda jest wysyłana kilkoma małymi write() (np. osobno nagłówek protokołu RESP i argumenty) bez bufora, i czy gniazdo ma TCP_NODELAY. W przechwycie: drugi segment żądania wysyłany dopiero po ACK od serwera, a ten ACK przychodzi ok. 40 ms po pierwszym segmencie (delayed ACK). Naprawa: składać komendę w buforze i wysyłać jednym flush(), włączyć setTcpNoDelay(true) — gotowe klienty (Lettuce, Jedis) robią to domyślnie.'],
  ['Dlaczego TCP_NODELAY bez buforowania w aplikacji może pogorszyć wydajność?', 'Tinygramy.', 'Z wyłączonym Nagle’em każdy write() idzie od razu jako osobny segment. Jeśli aplikacja zapisuje dane po kilka bajtów (np. pisze JSON znak po znaku przez niebuforowany strumień), powstają setki pakietów z 40+ B nagłówków na kilka bajtów danych — rośnie liczba pakietów, obciążenie CPU, przerwań i sieci. Właściwie: buforować komunikat w aplikacji (BufferedOutputStream, ByteBuffer) i włączyć NODELAY — wtedy pełne komunikaty idą od razu, bez zakleszczenia.'],
  ['WebSocket do przeglądarki zrywa się po dokładnie 60 s bezczynności za AWS ALB. Jak to naprawić po stronie aplikacji i infrastruktury?', 'Heartbeat, idle timeout.', 'ALB domyślnie zamyka połączenia bezczynne 60 s (dotyczy też WebSocket). Aplikacja: heartbeat ping/pong co np. 30 s (Spring WebSocket/STOMP heartbeat, sockjs) — ruch odświeża licznik bezczynności; klient wznawia połączenie przy zerwaniu. Infrastruktura: zwiększyć idle timeout ALB (np. do 300 s) dla tej usługi, jeśli heartbeat jest niepożądany. TCP keepalive nie pomoże, bo ALB terminuje TCP i liczy ruch na poziomie HTTP/WebSocket.'],
  ['Opisz, jak w przechwycie rozpoznać sondę TCP keepalive i odpowiedź na nią.', 'Seq − 1, len 0 lub 1.', 'Sonda keepalive to segment z flagą ACK, numerem sekwencyjnym o 1 mniejszym niż następny oczekiwany (seq = SND.NXT − 1) i zerową (lub 1-bajtową) długością danych, wysłany po okresie ciszy; Wireshark oznacza ją [TCP Keep-Alive], a odpowiedź partnera (ACK z poprawnym ack) — [TCP Keep-Alive ACK]. Filtr: tcp.analysis.keep_alive || tcp.analysis.keep_alive_ack. Brak odpowiedzi przez COUNT sond → jądro zrywa połączenie (Java: Connection timed out / reset).'],
  ['Na starszym serwerze Windows ta sama usługa z wzorcem write-write-read jest wyraźnie wolniejsza niż na Linuksie (ok. 200 ms vs 40 ms na wywołanie). Dlaczego?', 'Delayed ACK Windows.', 'Windows klasycznie opóźnia ACK do 200 ms, Linux — ok. 40 ms. W Windows 11 szablon „Internet” ma już 40 ms; wartość pokaże Get-NetTCPSetting (pole DelayedAckTimeout). Zakleszczenie Nagle + delayed ACK trwa do wygaśnięcia timera odbiorcy, więc na takim serwerze kosztuje do 200 ms. Naprawa jest ta sama: jeden write() na komunikat i TCP_NODELAY po stronie nadawcy.'],
  ['Zaprojektuj dobór czasów dla łańcucha: klient Java → ALB (60 s) → Tomcat (keep-alive 60 s) → usługa.', 'Najkrótszy timeout wygrywa.', 'Najkrótszy idle na ścieżce to 60 s (ALB i Tomcat). Pula klienta: idle np. 50 s (jdk.httpclient.keepalive.timeout=50 lub evictIdleConnections 50 s), żeby to klient zamykał bezczynne połączenia przed ALB. Po stronie ALB → Tomcat: keep-alive Tomcata dłuższy niż idle ALB (np. 75 s), by to ALB zamykał połączenia do backendu, a nie backend (unikniesz 502 z ALB). Plus retry idempotentnych żądań na wypadek wyścigu.'],
  ['Dlaczego wydłużanie idle timeoutu firewalla do 24 h „bo aplikacja ma problem” jest złą praktyką bezpieczeństwa i wydajności?', 'Tablica stanów, DoS.', 'Firewall/NAT ma ograniczoną tablicę połączeń; długi idle timeout powoduje, że porzucone połączenia (klienci, którzy zniknęli bez FIN) zajmują wpisy godzinami — rośnie ryzyko wyczerpania tablicy (także celowego: atakujący otwiera tysiące bezczynnych połączeń). Pogarsza też widoczność i rotację sesji. Właściwie: aplikacja dopasowuje się do timeoutu (krótszy idle puli, keepalive/heartbeat), a timeout urządzenia pozostaje rozsądny.'],
  ['Na serwerze widać tysiące połączeń ESTABLISHED od klientów mobilnych, którzy dawno zniknęli (bez FIN). Jak je sprzątnąć?', 'Keepalive po stronie serwera, user timeout.', 'Klienci zniknęli (utrata zasięgu, NAT operatora zapomniał), serwer nie dostał FIN/RST i — jeśli sam nic nie wysyła — połączenie trwa w nieskończoność. Rozwiązania: TCP keepalive po stronie serwera z krótkimi parametrami (np. 60/10/3 → ok. 90 s), heartbeat aplikacyjny z timeoutem po stronie serwera (np. brak pong przez 2 min → zamknij), TCP_USER_TIMEOUT dla połączeń, na które serwer wysyła dane, limity czasu sesji.'],
  ['Wyjaśnij, co robi ExtendedSocketOptions.TCP_KEEPIDLE i dlaczego to rozwiązanie jest lepsze niż zmiana sysctl tcp_keepalive_time na całym hoście.', 'Per gniazdo vs globalnie.', 'TCP_KEEPIDLE ustawia per gniazdo czas ciszy przed pierwszą sondą (TCP_KEEPINTERVAL — odstęp sond, TCP_KEEPCOUNT — liczbę), więc konfiguracja jest częścią aplikacji, przenośna między środowiskami i nie wpływa na inne procesy. Zmiana sysctl dotyczy wszystkich gniazd z SO_KEEPALIVE na hoście (lub w namespace), wymaga uprawnień i bywa niemożliwa w kontenerach/PaaS. Uwaga: opcje wymagają włączenia SO_KEEPALIVE (setKeepAlive(true)).'],
  ['Jak sprawdzić, czy gniazdo w Javie ma włączony Nagle i keepalive, oraz jak zobaczyć timery keepalive w Linuksie?', 'getTcpNoDelay, ss -o.', 'W Javie: socket.getTcpNoDelay() (false = Nagle włączony), socket.getKeepAlive(), socket.getOption(ExtendedSocketOptions.TCP_KEEPIDLE). W Linuksie: ss -tno pokazuje timery połączeń, np. timer:(keepalive,58sec,0) — rodzaj timera, czas do najbliższej sondy i liczbę wysłanych sond bez odpowiedzi.'],
  ['Dlaczego proxy L7 (np. ALB, Envoy) nie „widzi” sond TCP keepalive klienta jako aktywności HTTP?', 'Terminacja TCP.', 'Proxy L7 terminuje połączenie TCP klienta i otwiera osobne do backendu. Sondy keepalive są obsługiwane przez stos TCP proxy na odcinku klient–proxy i nie są ruchem HTTP; licznik bezczynności na poziomie HTTP/WebSocket (idle timeout) może je ignorować, a do backendu w ogóle nie trafiają. Dlatego dla długich połączeń przez proxy L7 stosuje się heartbeat aplikacyjny (ping/pong) albo konfiguruje idle timeout proxy.'],
  ['Czym jest TCP_CORK i kiedy bywa lepszy od TCP_NODELAY?', 'Korek na zapisy.', 'TCP_CORK (Linux) wstrzymuje wysyłanie częściowych segmentów, dopóki aplikacja nie „zdejmie korka” — pozwala złożyć nagłówki i treść (np. nagłówek HTTP + plik przez sendfile) w pełne segmenty bez względu na ACK. Bywa lepszy od NODELAY przy wysyłaniu dużych odpowiedzi z wielu części (serwery plików, Nginx z tcp_nopush). W Javie nie ma go w standardowym API — używają go natywne transporty (Netty epoll: EpollChannelOption.TCP_CORK).'],
  ['Opisz test integracyjny, który wykryje problem „stale connection” przed produkcją.', 'ToxiProxy, krótki idle.', 'Uruchom serwis i zależność za proxy, które zrywa bezczynne połączenia (ToxiProxy z toksycznością „reset_peer” po czasie, iptables/conntrack z krótkim timeoutem w kontenerze, albo serwer testowy zamykający połączenia po 2 s bez FIN). Scenariusz: wywołanie, przerwa dłuższa niż idle timeout, kolejne wywołanie — asercja sukcesu w czasie < 1 s (konfiguracja puli lub retry działa) i brak błędów w logach. Uruchamiaj dla każdego klienta (HTTP, JDBC, Redis).'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
