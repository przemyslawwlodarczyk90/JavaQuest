// Generuje lekcje _ns_04_tcp_udp_quic/04_RetransmissionAndRto.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_04_rto_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/04_RetransmissionAndRto.json
// Pomiary: Docker (netns, netem delay 10ms w obie strony, loss 0% / 5%), RetransLab.java; RTO Linuksa z ss -ti.
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { rtoTrace, backoff, pAnyLoss } = require('./ns04_04_rto_model.cjs');
const buildQuiz = require('./ns04_04_rto_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const LAB = fs.readFileSync(path.join(__dirname, 'ns04_04_RetransLab.java.txt'), 'utf8').trim();
const EST = fs.readFileSync(path.join(__dirname, 'ns04_04_RtoEstimator.java.txt'), 'utf8').trim();
const pct = (x) => `${Math.round(x * 1000) / 10}%`.replace('.', ',');
const retries2 = String(backoff(200, 16).reduce((a, b) => a + b, 0) / 1000).replace('.', ',');

const theory = [
  { type: 'INTRO', heading: 'Utrata pakietu nie psuje średniej — psuje ogon', ...img('ns04-04-p99.svg', 'Wykres słupkowy wyników labu: bez strat p50 43 ms i p99 47 ms z pulą, 64 i 70 ms przy nowym połączeniu; przy 5 procentach strat z pulą p50 83 ms i p99 659 ms, bez puli p50 66 ms i p99 1337 ms; 37 żądań ponad sekundę z powodu utraconych SYN.'),
    body:
`TCP naprawia utratę pakietów w sposób niewidoczny dla aplikacji: segment ginie, nadawca go powtarza, a Java dostaje komplet bajtów. Pytanie brzmi tylko: **ile to trwa**. Jeżeli strata zostanie zauważona po duplikatach ACK, kosztuje ok. jeden RTT. Jeżeli trzeba czekać na **timeout (RTO)**, kosztuje setki milisekund, a dla utraconego SYN — pełną sekundę.

Zmierzyliśmy to w labie (400 żądań po 20 KB, RTT 20 ms). Bez strat p99 wynosiło 47 ms. Przy **5% strat** i połączeniach z puli p99 wzrosło do **659 ms**, a przy nowym połączeniu na każde żądanie do **1337 ms** — 37 żądań przekroczyło sekundę. Mediana urosła najwyżej o 40 ms. To dlatego „u mnie działa” (średnio) i „klienci zgłaszają timeouty” (ogon) mogą być prawdziwe jednocześnie.

W tej lekcji: jak TCP mierzy RTT i liczy **RTO** (RFC 6298 i zmierzony wariant Linuksa), **exponential backoff**, **algorytm Karna**, **duplikaty ACK i fast retransmit**, SACK/RACK i **Tail Loss Probe**, retransmisje fałszywe (spurious), ile trwa \`connect()\` przy utracie SYN i dlaczego połączenie z milczącym odbiorcą umiera dopiero po ok. **15 minutach**, oraz **Failure Lab z planu**: netem loss 5%, filtr \`tcp.analysis.retransmission\` i wpływ na p99 API. Cele: Network+ N10-009 (wydajność, utrata pakietów, narzędzia), CCNA v2 (TCP — niezawodność), CySA+ (analiza ruchu i wydajności).` },

  { type: 'DEFINITION', heading: 'Słownik: retransmisje i timery', body:
`- **RTT (Round-Trip Time)** — czas od wysłania segmentu do otrzymania potwierdzającego go ACK.
- **SRTT** — wygładzone RTT: SRTT ← 7/8·SRTT + 1/8·R. **RTTVAR** — wygładzona zmienność: RTTVAR ← 3/4·RTTVAR + 1/4·|SRTT − R| (RFC 6298).
- **RTO (Retransmission Timeout)** — po ilu ms bez ACK nadawca powtarza najstarszy niepotwierdzony segment. RFC 6298: RTO = max(1 s, SRTT + 4·RTTVAR). **Linux**: RTO ≈ SRTT + max(4·RTTVAR, 200 ms) — zmierzyliśmy \`ss -ti\`: RTT 20,8 ms → rto 224, RTT 100,7 → 304, RTT 200,8 → 404. Maksimum 120 s.
- **Exponential backoff** — po każdym kolejnym timeoucie RTO się podwaja (do 120 s).
- **Algorytm Karna** — z segmentów retransmitowanych nie bierze się próbek RTT (nie wiadomo, którą kopię potwierdzono); znaczniki czasu TCP usuwają tę niejednoznaczność.
- **Duplikat ACK** — powtórzony ACK po segmencie poza kolejnością (lekcja 03).
- **Fast retransmit** (RFC 5681) — retransmisja po 3 duplikatach ACK bez czekania na RTO; **fast recovery** — kontynuacja wysyłania w trakcie naprawy.
- **SACK-based recovery** (RFC 6675) i **RACK-TLP** (RFC 8985) — współczesne wykrywanie strat na podstawie SACK i czasu (Linux domyślnie używa RACK).
- **TLP (Tail Loss Probe)** — gdy brak ACK po ok. 2 SRTT, nadawca wysyła sondę (ostatni segment), by wywołać SACK i uniknąć długiego RTO, gdy zginął **koniec** odpowiedzi.
- **Spurious retransmission** — zbędna retransmisja (oryginał dotarł, ACK się spóźnił); wykrywana przez D-SACK, F-RTO (RFC 5682) i znaczniki czasu.
- **tcp_retries2** — ile razy Linux retransmituje dane, zanim zerwie połączenie (domyślnie 15 → ok. ${retries2} s). **tcp_syn_retries** — dla SYN (lekcja 02).
- **TCP_USER_TIMEOUT** — opcja gniazda ograniczająca, jak długo niepotwierdzone dane mogą czekać, zanim połączenie zostanie zerwane.` },

  { type: 'ANALOGY', heading: 'Kurier, który czeka na podpis', body:
`Kurier (nadawca) wysyła paczki i czeka na potwierdzenia odbioru (ACK).
- Z doświadczenia wie, ile zwykle trwa droga tam i z powrotem (**SRTT**) i jak bardzo bywa zmienna (**RTTVAR**). Ustala sobie limit: „jeśli po tylu minutach nie ma podpisu, wysyłam ponownie” (**RTO**) — z zapasem, żeby nie wysyłać dubli przy pierwszym korku.
- Jeśli odbiorca dostał paczki 4, 5 i 6, ale nie 3, dzwoni trzy razy: „wciąż czekam na trójkę!” (**duplikaty ACK**). Kurier nie czeka do limitu, tylko od razu wysyła trójkę (**fast retransmit**).
- Gorzej, gdy zginęła **ostatnia** paczka — odbiorca nie ma powodu dzwonić, bo nie wie, że coś jeszcze miało przyjść. Kurier czeka do limitu (**RTO**). Sprytny kurier po krótkim czasie wysyła jeszcze raz ostatnią paczkę „na próbę” (**Tail Loss Probe**).
- Jeśli i druga próba przepadnie, kurier czeka dwa razy dłużej, potem cztery razy (**backoff**) — żeby nie zasypywać zakorkowanej drogi kolejnymi paczkami.
- Gdy podpis przyjdzie po drugiej wysyłce, kurier nie wie, której paczki dotyczy — więc nie liczy tego czasu do swojej średniej (**Karn**), chyba że na potwierdzeniu jest godzina nadania (**znaczniki czasu**).` },

  { type: 'VISUAL_EXAMPLE', heading: 'Jak RTO reaguje na skok opóźnienia', ...img('ns04-04-rto.svg', 'Wykres: próbki RTT około 100 ms z jednym skokiem do 400 ms, wygładzone SRTT oraz RTO Linuksa, które po skoku wzrasta do około 520 ms i powoli opada. Wzory RFC 6298: SRTT, RTTVAR, RTO oraz wariant Linuksa z minimum 200 ms ponad SRTT.'),
    body:
`Te same próbki RTT przeliczone oboma wariantami (model z lekcji i program w Javie dają identyczne liczby). Zwróć uwagę: wg RFC 6298 przy RTT rzędu 100 ms RTO stoi na minimum 1 s; Linux ma minimum 200 ms ponad SRTT, więc reaguje szybciej. Jedna próbka 400 ms podnosi RTO do ok. 523 ms i zanika po kilku kolejnych próbkach.`,
    code:
`RTT [ms]  | SRTT     RTTVAR   | RTO Linux  | RTO RFC 6298
${rtoTrace([100, 120, 90, 110, 400, 100, 100, 100], 'linux').map((t, i) => `${String(t.r).padStart(8)}  | ${String(t.srtt).padStart(7)}  ${String(t.rttvar).padStart(6)}   | ${String(t.rto).padStart(9)}  | ${String(rtoTrace([100, 120, 90, 110, 400, 100, 100, 100], 'rfc')[i].rto).padStart(8)}`).join('\n')}

Pomiar (ss -ti) w labie:  rtt:20.839 → rto:224   rtt:100.696 → rto:304   rtt:200.782 → rto:404
Kolejne timeouty bez ACK (backoff): ${backoff(366, 5).map(Math.round).join(' → ')} ms …` },

  { type: 'CODE_BASIC', heading: 'Obserwuj retransmisje bez Wiresharka: ss i nstat', body:
`Zanim sięgniesz po przechwyt, sprawdź liczniki jądra. \`ss -ti\` pokazuje RTT, RTO i retransmisje **każdego połączenia**, a \`nstat\` — globalne liczniki od ostatniego odczytu. Te same liczby wystawia node_exporter (\`node_netstat_Tcp_RetransSegs\`), więc nadają się na alerty.`,
    code:
`$ ss -tin dst 10.9.0.2
ESTAB 0 0 10.9.0.1:51234 10.9.0.2:8080
     cubic wscale:7,7 rto:224 rtt:20.8/0.09 mss:1448 cwnd:10 bytes_acked:20412
     retrans:0/3 lost:0 rcv_rtt:21 …        # retrans: bieżące / łącznie w tym połączeniu

$ nstat -az TcpRetransSegs TcpExtTCPFastRetrans TcpExtTCPTimeouts TcpExtTCPLossProbes TcpExtTCPSynRetrans
TcpRetransSegs        360    # wszystkie retransmitowane segmenty
TcpExtTCPFastRetrans  295    # naprawione szybko (dup ACK / SACK / RACK)
TcpExtTCPTimeouts      19    # naprawione dopiero po RTO — najdroższe
TcpExtTCPLossProbes    79    # sondy TLP
TcpExtTCPSynRetrans     0    # powtórzone SYN (1 s każdy!)

# Prometheus: odsetek retransmisji
rate(node_netstat_Tcp_RetransSegs[5m]) / rate(node_netstat_Tcp_OutSegs[5m])` },

  { type: 'STEP_BY_STEP', heading: 'Failure Lab z planu: netem loss 5% i p99 odpowiedzi API', ...img('ns04-04-backoff.svg', 'Porównanie: fast retransmit — gdy ginie segment w środku, odbiorca wysyła trzy duplikaty ACK i nadawca powtarza segment po około jednym RTT; timeout RTO — gdy ginie ostatni segment, SYN lub ACK, brak sygnału i czekanie minimum około 200 ms (dla SYN 1 s) z podwajaniem; Tail Loss Probe łagodzi ten przypadek.'),
    body:
`Lab sprawdzony w kontenerze \`eclipse-temurin:25\`: namespace'y \`cli\` (10.9.0.1) i \`srv\` (10.9.0.2), program \`RetransLab\` z bloku „kod praktyczny”.

1. Opóźnienie w obie strony (RTT ok. 20 ms): \`ip netns exec srv tc qdisc add dev vB root netem delay 10ms\` i to samo dla \`vA\` w \`cli\`.
2. Serwer: \`ip netns exec srv java RetransLab.java server &\` (endpoint \`/data\`, 20 000 B).
3. Pomiar bazowy: \`ip netns exec cli java RetransLab.java client http://10.9.0.2:8080/data 400 pooled\`, potem \`… fresh\`. Wynik: **p50 43 / p99 47 ms** (pula), **64 / 70 ms** (nowe połączenie — dodatkowy RTT na handshake).
4. Straty: \`tc qdisc replace … netem delay 10ms loss 5%\` po obu stronach. Przed każdym pomiarem \`nstat -n\` (zeruje odczyt).
5. Wynik z pulą: **p50 83, p90 292, p99 659 ms**; serwer: 360 retransmisji, w tym 295 fast, 19 timeoutów RTO, 79 sond TLP.
6. Wynik bez puli: **p50 66, p90 543, p99 1337 ms, max 3380 ms**, **37 żądań ≥ 1 s**; klient: 39 powtórzonych SYN — każdy to co najmniej 1 s.
7. Przechwyt i filtry: \`tcpdump -w loss.pcap\` w \`cli\`, w Wiresharku \`tcp.analysis.retransmission\`, \`tcp.analysis.fast_retransmission\`, \`tcp.analysis.duplicate_ack\`; kolumna \`tcp.analysis.ack_rtt\`. Statistics → TCP Stream Graphs → Stevens pokaże „schodki” przy retransmisjach.
8. Wnioski do zapisania: która część strat była naprawiana szybko, a która po RTO; jak pula połączeń zmniejsza wpływ (brak utraconych SYN); jaki read timeout jest bezpieczny (dłuższy niż kilka RTO, ale krótszy niż budżet SLA).` },

  { type: 'NOTE', heading: 'Liczby, które warto znać na pamięć', ...img('ns04-04-karn.svg', 'Dwuznaczność pomiaru RTT: oryginalny segment wysłany w chwili 0, retransmisja po 300 ms, ACK w 340 ms — nie wiadomo, czy RTT wynosi 340 czy 40 ms. Algorytm Karna pomija takie próbki; znaczniki czasu TCP rozwiązują problem.'),
    body:
`- **Minimalne RTO Linuksa**: 200 ms ponad SRTT (\`tcp_rto_min\`, można obniżyć per trasa: \`ip route change … rto_min 50ms\` — w centrach danych). W sieci lokalnej to „wieczność” wobec RTT < 1 ms — jeden timeout to +200 ms do odpowiedzi.
- **Utracony SYN**: 1 s (RFC 6298 dla SYN), potem backoff — dlatego połączenia z puli są odporniejsze.
- **Prawdopodobieństwo**: przy niezależnej utracie p i odpowiedzi z k pakietów szansa na co najmniej jedną stratę = 1 − (1 − p)^k. Dla p = 1% i k = 14 (20 KB): ${pct(pAnyLoss(0.01, 14))}; dla p = 5%: ${pct(pAnyLoss(0.05, 14))}. Dlatego nawet 1% strat wyraźnie podnosi p95/p99.
- **Połączenie z milczącym odbiorcą** (zniknął host, zerwany NAT): Linux retransmituje dane \`tcp_retries2=15\` razy z backoffem od 200 ms do 120 s — zrywa połączenie dopiero po ok. **${retries2} s (15,4 min)**. Bez read timeoutu wątek Javy czeka tyle samo.
- **Retransmisje w okolicach 1–2%** na serwerze to sygnał do zbadania; powyżej kilku procent — wyraźna degradacja.
- **Karn**: próbki RTT z retransmitowanych segmentów są pomijane, a podwojone RTO zostaje do pierwszej „czystej” próbki — znaczniki czasu pozwalają mierzyć mimo retransmisji.` },

  { type: 'CODE_PRACTICAL', heading: 'RetransLab: pomiar p50/p99 przy stratach (przetestowany)', body:
`Jeden plik: tryb \`server\` (com.sun.net.httpserver, keep-alive) i \`client\`, który wysyła N żądań po kolei przez **wspólny** \`HttpClient\` (pula, keep-alive) albo przez **nowego** klienta na każde żądanie (nowe połączenie, nowy SYN). Wynik to percentyle czasu odpowiedzi i liczba żądań ≥ 1 s. Pod nim estymator RTO z tej lekcji — ten sam algorytm, który liczy jądro.`,
    code: `${LAB}\n\n// ------------------------------------------------------------\n${EST}` },

  { type: 'USAGE', heading: 'Retransmisje w pracy developera i obrońcy', body:
`**Jako Java developer:**
- **SLA na p99, nie na średniej**: utrata pakietów, RTO i utracone SYN-y dokładają setki ms i sekundy w ogonie. Monitoruj percentyle (Micrometer histogramy, \`http.server.requests\`), nie tylko średnią.
- **Read timeout a RTO**: timeout krótszy niż ~2–3 RTO (np. 300 ms przy RTT 100 ms przez WAN) zamieni zwykłą, naprawialną stratę w błąd aplikacji. Ustal timeout z p99 zależności + zapas na jedną retransmisję.
- **Retry z budżetem**: ponowienie żądania po timeoucie powtarza to, co TCP i tak próbuje naprawić; stosuj backoff z losowością, limit prób i tylko dla operacji idempotentnych (Resilience4j Retry + TimeLimiter).
- **Hedged requests** dla krytycznych odczytów: po przekroczeniu p95 wyślij drugie żądanie do innej repliki i weź szybszą odpowiedź (technika z „The Tail at Scale”).
- **Połączenie z martwym hostem**: bez read timeoutu (lub TCP_USER_TIMEOUT, keepalive — lekcja 08) wątek wisi ok. 15 minut, zanim jądro zerwie połączenie.

**Jako obrońca / SRE:**
- Nagły wzrost \`TcpRetransSegs\` na wielu hostach naraz: problem sieci (łącze, przeciążony switch, DDoS w pobliżu); na jednym hoście — karta, kabel, sterownik lub sam host.
- Wysoki odsetek **TcpExtTCPTimeouts** wobec FastRetrans: straty na końcach odpowiedzi lub utrata ACK — sprawdź ścieżkę powrotną.
- Retransmisje w przechwycie bywają skutkiem ataku (zalanie łącza) albo urządzenia IPS porzucającego pakiety — koreluj z logami firewalla i NetFlow.` },

  { type: 'PITFALL', heading: 'Częste błędy', body:
`- **Patrzenie na średnią** — 5% strat podniosło medianę o 40 ms (43 → 83 ms), a p99 o ponad 600 ms (47 → 659 ms).
- **Read timeout równy „typowemu czasowi odpowiedzi”** — każda retransmisja po RTO kończy się błędem i retry, które zwiększa obciążenie.
- **Mylenie retransmisji TCP z retry w aplikacji** — TCP powtarza segmenty w ramach połączenia; retry aplikacji tworzy nowe żądanie (często nowe połączenie, nowy SYN).
- **„Retransmisje w Wiresharku = problem sieci”** — pojedyncze, w tym spurious, są normalne; patrz na odsetek i wpływ na czas.
- **Zbyt agresywne obniżanie tcp_rto_min w Internecie** — więcej fałszywych retransmisji i dodatkowe obciążenie łącza; ma sens w kontrolowanej sieci DC.
- **Wyłączanie SACK lub znaczników czasu** „dla wydajności” — pogarsza odzyskiwanie i pomiar RTT.
- **Test z netem tylko w jedną stronę** — utrata ACK też jest stratą; testuj oba kierunki.
- **Brak TCP_USER_TIMEOUT/keepalive przy długich połączeniach** (gRPC stream, WebSocket, JDBC) — „martwe” połączenia wiszą minutami.` },

  { type: 'CODE_WRONG', heading: 'Źle: timeout bez zapasu i retry, który dobija zależność', body:
`Timeout ustawiony „na p50”, natychmiastowy retry bez limitu i bez sprawdzenia idempotentności. Każda strata pakietu kończy się błędem, a każdy błąd — kolejną falą żądań.`,
    code:
`HttpClient client = HttpClient.newHttpClient();
HttpRequest req = HttpRequest.newBuilder(URI.create("https://payments.internal/charge"))
        .timeout(Duration.ofMillis(80))                         // p50 = 60 ms → każda retransmisja (RTO ≥ 200 ms) = timeout
        .POST(BodyPublishers.ofString(body)).build();           // POST bez klucza idempotencji

for (int i = 0; ; i++) {                                         // bez limitu prób
    try { return client.send(req, BodyHandlers.ofString()); }
    catch (HttpTimeoutException e) { /* od razu jeszcze raz */ } // burza ponowień, możliwe podwójne obciążenie karty
}` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: timeout z zapasem na retransmisję, budżet ponowień, idempotencja', body:
`Timeout dobrany z p99 zależności i zapasem na jedną retransmisję (RTO), maksymalnie 3 próby z wykładniczym odstępem i losowością, klucz idempotencji dla POST, metryka retry.`,
    code:
`HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build();   // jeden bean

RetryConfig cfg = RetryConfig.custom()
        .maxAttempts(3)
        .intervalFunction(IntervalFunction.ofExponentialRandomBackoff(Duration.ofMillis(100), 2.0, 0.5))
        .retryExceptions(HttpTimeoutException.class, ConnectException.class)
        .build();
Retry retry = Retry.of("payments", cfg);                         // metryki: resilience4j.retry.calls

String idempotencyKey = UUID.randomUUID().toString();            // ten sam klucz we wszystkich próbach
HttpRequest req = HttpRequest.newBuilder(URI.create("https://payments.internal/charge"))
        .timeout(Duration.ofMillis(600))                        // p99 zależności 250 ms + zapas na RTO
        .header("Idempotency-Key", idempotencyKey)
        .POST(BodyPublishers.ofString(body)).build();

HttpResponse<String> resp = Retry.decorateCheckedSupplier(retry, () -> client.send(req, BodyHandlers.ofString())).get();` },

  { type: 'WHEN_TO_USE', heading: 'Co stroić, a czego nie ruszać', body:
`- **Najpierw aplikacja**: pula połączeń (eliminuje SYN i handshake TLS), timeouty z zapasem, retry z budżetem, histogramy p99 — to daje najwięcej i nie wymaga roota.
- **ss -ti / nstat / node_exporter** — zawsze przy podejrzeniu sieci; alert na odsetek retransmisji i na TcpExtTCPTimeouts.
- **Przechwyt (Wireshark)** — gdy liczniki potwierdzają problem i trzeba ustalić, gdzie i kiedy giną pakiety (przechwyt po obu stronach).
- **rto_min per trasa** — tylko w sieci DC z RTT < 1 ms i kontrolą nad oboma końcami (np. ruch między mikroserwisami w jednej strefie).
- **TCP_USER_TIMEOUT** (Netty epoll: \`EpollChannelOption.TCP_USER_TIMEOUT\`) i keepalive — dla długich połączeń, by martwe wykrywać w sekundach zamiast 15 minut.
- **tcp_retries2** — obniżanie globalne (np. do 8 ≈ 100 s) rozważ na serwerach, które muszą szybko porzucać martwych klientów; ostrożnie w sieciach z długimi przerwami (Wi-Fi, mobilne).
- **Nie ruszaj** algorytmów odzyskiwania (RACK, SACK, F-RTO) — domyślne ustawienia jądra są dobre.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- TCP mierzy RTT i liczy **RTO**: SRTT ← 7/8·SRTT + 1/8·R, RTTVAR ← 3/4·RTTVAR + 1/4·|SRTT − R|; RFC: max(1 s, SRTT + 4·RTTVAR); **Linux ≈ SRTT + max(4·RTTVAR, 200 ms)** (zmierzone).
- Bez ACK RTO się **podwaja** (do 120 s); **Karn** — nie mierz RTT na retransmisjach (chyba że ze znacznikami czasu).
- **Fast retransmit** po 3 duplikatach ACK (i SACK/RACK) kosztuje ~1 RTT; **timeout RTO** — setki ms; **utracony SYN** — 1 s; **TLP** ratuje utratę końcówki odpowiedzi.
- Lab: 5% strat → p99 659 ms z pulą i 1337 ms bez puli (37/400 żądań ≥ 1 s); mediana urosła najwyżej o 40 ms — **strata żyje w ogonie**.
- Połączenie z milczącym odbiorcą Linux zrywa po ok. **${retries2} s** (\`tcp_retries2=15\`) — aplikacja potrzebuje własnych timeoutów.
- Narzędzia: \`ss -ti\` (rto, rtt, retrans), \`nstat\` (TcpRetransSegs, TCPTimeouts, TCPFastRetrans, TCPLossProbes, TCPSynRetrans), Wireshark \`tcp.analysis.retransmission\`.
- Dla developera: pula połączeń, timeouty z zapasem na retransmisję, retry z budżetem i idempotencją, SLA na p99.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const [s, mode] of [[[100], 'linux'], [[100], 'rfc'], [[20, 20], 'linux'], [[100, 140], 'linux'], [[200, 200, 600], 'linux'], [[50, 50, 50], 'rfc']]) {
  const t = rtoTrace(s, mode);
  ex(`Próbki RTT: ${s.join(', ')} ms. Policz SRTT, RTTVAR i RTO po każdej próbce wg ${mode === 'rfc' ? 'RFC 6298 (minimum 1 s)' : 'wariantu Linuksa (SRTT + max(4·RTTVAR, 200 ms))'}.`, 'Pierwsza próbka: SRTT = R, RTTVAR = R/2; dalej najpierw RTTVAR (ze starym SRTT), potem SRTT.', t.map((x, i) => `${i + 1}) SRTT ${x.srtt}, RTTVAR ${x.rttvar}, RTO ${x.rto} ms`).join('; ') + '.');
}
for (const [rto, n] of [[200, 5], [366, 4], [1000, 4]]) {
  ex(`RTO wynosi ${rto} ms, a kolejne retransmisje też giną. Po ilu ms od wysłania oryginału nastąpią kolejne ${n} retransmisje?`, 'Każdy timeout podwaja RTO; licz sumy narastająco.', (() => { let t = 0; return backoff(rto, n).map((v) => { t += v; return `${Math.round(t)} ms`; }).join(', '); })() + '.');
}
for (const [p, k] of [[0.01, 14], [0.05, 14], [0.01, 100], [0.001, 700], [0.02, 50]]) {
  ex(`Niezależna utrata ${p * 100}% pakietów, odpowiedź wymaga ${k} pakietów. Jakie jest prawdopodobieństwo, że co najmniej jeden zginie?`, '1 − (1 − p)^k.', `1 − (1 − ${p})^${k} ≈ ${pct(pAnyLoss(p, k))}.`);
}
const more = [
  ['Wykonaj Failure Lab z planu: netem loss 5% (oba kierunki, RTT 20 ms), 400 żądań po 20 KB z pulą i bez; zmierz p50/p99, policz retransmisje i opisz wnioski.', 'RetransLab + nstat + Wireshark.', 'Wynik referencyjny: bez strat p50/p99 = 43/47 ms (pula) i 64/70 ms (bez puli). Z 5% strat: pula 83/659 ms (p90 292), serwer 360 retransmisji (295 fast, 19 RTO, 79 TLP); bez puli 66/1337 ms (max 3380), 37 żądań ≥ 1 s, 39 powtórzonych SYN. Wnioski: strata żyje w ogonie; pula eliminuje koszt utraconych SYN; read timeout musi mieć zapas na RTO; alertuj na p99 i odsetek retransmisji.'],
  ['Dlaczego bez strat p50 wynosi 43 ms, choć RTT to 20 ms (odpowiedź 20 KB z puli)?', 'Sprawdź, czy ostatni kawałek nie czeka na ACK.', 'To dwie podróże zamiast jednej, a winny jest algorytm Nagle’a (lekcja 08). Serwer z JDK (HttpServer) wysyła od razu pełne segmenty, a ostatni, niepełny kawałek wstrzymuje do chwili, gdy klient potwierdzi poprzednie. Sprawdzenie w labie: po uruchomieniu serwera z -Dsun.net.httpserver.nodelay=true p50 z puli spadło z 44 do 24 ms, czyli do ok. 1 RTT. Okno przeciążenia nie ogranicza tu połączenia z puli, bo po kilku odpowiedziach urosło ponad 14 segmentów. Ogranicza za to nowe połączenie: startuje ono od 10 segmentów (initcwnd), więc 14 segmentów wymaga 2 RTT, a z handshake robi się 3 RTT, czyli 64 ms — tyle samo z Nagle’em i bez niego.'],
  ['Wyjaśnij, czemu utrata ostatniego segmentu odpowiedzi jest dla TCP gorsza niż utrata segmentu w środku i co robi Tail Loss Probe.', 'Brak duplikatów ACK.', 'Po zgubionym segmencie w środku przychodzą kolejne, odbiorca wysyła duplikaty ACK/SACK i nadawca naprawia stratę po ~1 RTT (fast retransmit). Gdy ginie ostatni segment, nie ma kolejnych danych, więc nie ma duplikatów — nadawca czekałby na RTO (≥ 200 ms). TLP po ok. 2 SRTT bez ACK wysyła sondę (ostatni segment lub nowe dane); odpowiedź SACK/ACK ujawnia stratę i pozwala naprawić ją szybką ścieżką. W labie: 79 sond TLP.'],
  ['Twoja usługa ma read timeout 100 ms do API w innym regionie (RTT 70 ms, p99 90 ms). Przy 0,5% strat rośnie liczba błędów. Dlaczego i jaki timeout zaproponujesz?', 'RTO Linuksa ≥ SRTT + 200 ms.', 'Każda strata naprawiana po RTO dodaje co najmniej ~270 ms (SRTT 70 + 200), a fast retransmit ~70 ms — timeout 100 ms zamienia każdą stratę na błąd. Propozycja: timeout ≥ p99 + jedna retransmisja po RTO, np. 400–500 ms, z jednym retry z backoffem dla idempotentnych żądań; ewentualnie hedged request po p95. Monitoruj odsetek timeoutów i p99.'],
  ['Aplikacja Java wysyła dane do serwera, który nagle zniknął (wyłączony bez FIN/RST). Jak długo write()/read() może nie zgłaszać błędu na Linuksie i jak to skrócić?', 'tcp_retries2, TCP_USER_TIMEOUT, read timeout.', `Wysłane dane są retransmitowane tcp_retries2=15 razy z backoffem od RTO (≥ 200 ms) do 120 s — połączenie zostaje zerwane po ok. ${retries2} s; read() bez timeoutu czeka tyle samo (lub dłużej, jeśli nic nie wysyłamy — wtedy aż do keepalive). Skrócenie: setSoTimeout / timeout żądania w kliencie, TCP_USER_TIMEOUT (Netty epoll), TCP keepalive z krótkimi parametrami (lekcja 08), globalnie niższe tcp_retries2 na serwerze.`],
  ['W Wiresharku widzisz [TCP Spurious Retransmission]. Co to znaczy i kiedy staje się problemem?', 'Oryginał dotarł, ACK opóźniony.', 'Nadawca powtórzył segment, który odbiorca już miał — zwykle RTO upłynął, bo ACK się spóźnił (kolejka, zmiana trasy, delayed ACK) lub zginął. Odbiorca odpowiada D-SACK, a algorytmy (F-RTO, Eifel/znaczniki czasu) cofają niepotrzebne zmniejszenie okna. Pojedyncze są nieszkodliwe; seria oznacza RTO za niskie względem zmienności RTT (np. zbyt agresywne rto_min) albo silne opóźnienia ACK — marnuje to pasmo i obniża przepustowość.'],
  ['Policz z liczników nstat z labu (pula, 5% strat), jaki odsetek retransmisji był naprawiany szybko, a jaki po timeoucie.', '295 fast, 19 RTO, 79 TLP, 360 łącznie.', 'Fast retransmit: 295/360 ≈ 82%; sondy TLP: 79 zdarzeń (część retransmisji to sondy); timeouty RTO: 19 zdarzeń. Większość strat naprawiona w ~1 RTT; najdroższe były timeouty (≥ ~220 ms każdy) — to one tworzą p99 ok. 659 ms. Odsetek retransmitowanych segmentów można policzyć jako TcpRetransSegs / TcpOutSegs.'],
  ['Jak zbudujesz alert w Prometheusie wykrywający problem z siecią na podstawie retransmisji? Podaj zapytanie i próg.', 'node_netstat_Tcp_RetransSegs / OutSegs.', 'Zapytanie: rate(node_netstat_Tcp_RetransSegs[5m]) / rate(node_netstat_Tcp_OutSegs[5m]) > 0.02 przez 10 minut (2% segmentów retransmitowanych) z etykietą instance; drugi alert na rate(node_netstat_TcpExt_TCPTimeouts[5m]) rosnące skokowo. Korelacja: jeśli alert dotyczy wielu hostów w jednej strefie — sieć; jednego hosta — host/karta. Dodaj p99 czasu odpowiedzi usług, żeby ocenić wpływ.'],
  ['Opisz algorytm Karna i wyjaśnij, czemu znaczniki czasu TCP pozwalają go „obejść”.', 'Dwuznaczność próbki.', 'Po retransmisji nadawca nie wie, czy ACK dotyczy oryginału, czy kopii — próbka RTT mogłaby być zawyżona (od oryginału) albo zaniżona (od kopii). Karn: nie aktualizuj SRTT/RTTVAR próbkami z retransmitowanych segmentów i zachowaj podwojone RTO do pierwszej poprawnej próbki. Opcja Timestamps: nadawca wpisuje TS val, odbiorca odsyła go w TS ecr — wiadomo, którą kopię potwierdzono, więc próbka jest jednoznaczna.'],
  ['Czym różni się fast retransmit oparty na 3 duplikatach ACK od RACK (RFC 8985)?', 'Liczenie duplikatów vs czas.', 'Klasyczny fast retransmit uznaje segment za utracony po 3 duplikatach ACK — zawodzi przy małej liczbie segmentów w locie (brak 3 duplikatów) i przy zmianie kolejności pakietów (fałszywe alarmy). RACK (Recent ACKnowledgment) uznaje segment za utracony, gdy potwierdzono segment wysłany później, a od wysłania utraconego minęło więcej niż RTT plus okno tolerancji na zmianę kolejności — działa niezależnie od liczby duplikatów; z TLP tworzy RACK-TLP, domyślny w Linuksie.'],
  ['Dlaczego test opóźnienia/strat z netem tylko na interfejsie serwera nie oddaje rzeczywistości? Jak przygotować wiarygodny test?', 'Oba kierunki, rozkład strat.', 'netem na egress serwera gubi tylko dane serwera, a ACK i żądania klienta przechodzą bez strat — w rzeczywistości straty dotyczą obu kierunków (utrata ACK wywołuje inne zachowanie, np. RTO bez dziur w danych). Wiarygodny test: netem po obu stronach (lub na routerze pośrednim), realistyczny rozkład (loss z korelacją, np. „loss 1% 25%” dla paczek), jitter, test na wielu połączeniach i z obciążeniem, pomiar percentyli, a nie średnich.'],
  ['Twój serwis jest w tej samej strefie co baza (RTT 0,3 ms), ale przy rzadkich stratach zapytania trwają +200 ms. Skąd te 200 ms i co można zrobić?', 'Minimalne RTO Linuksa.', 'RTO Linuksa ≈ SRTT + max(4·RTTVAR, 200 ms) — przy RTT 0,3 ms timeout wynosi ok. 200 ms, więc strata naprawiana po RTO dodaje ok. 200 ms. Możliwości: zbadać przyczynę strat (przeciążone kolejki, karta), obniżyć rto_min dla trasy do bazy (ip route change <sieć> via … rto_min 20ms) — tylko w kontrolowanej sieci DC, skorzystać z hedged requests dla odczytów, pilnować, by straty były naprawiane fast retransmitem (więcej danych w locie, TLP).'],
  ['Wyjaśnij, dlaczego pula połączeń zmniejszyła p99 z 1337 ms do 659 ms w labie, choć straty były takie same.', 'Brak handshake, brak utraconych SYN.', 'Przy nowym połączeniu na każde żądanie każde żądanie zaczyna się od SYN — utrata SYN (lub SYN-ACK) kosztuje minimum 1 s (RTO dla SYN), a to zdarzyło się 39 razy na 400 żądań (≈ 37 żądań ≥ 1 s). Połączenie z puli ma już zmierzone RTT (krótsze RTO ≈ 220 ms), nie potrzebuje handshake i ma większe okno przeciążenia. Dodatkowo mniej pakietów na żądanie = mniejsza szansa na stratę.'],
  ['Na serwerze Linux widzisz rto:1000 dla połączenia, które dopiero wysłało SYN-ACK, a po kilku wymianach rto:224. Dlaczego?', 'Początkowe RTO.', 'Przed pierwszą próbką RTT jądro używa początkowego RTO = 1 s (RFC 6298, TCP_TIMEOUT_INIT). Po pierwszych pomiarach RTT (np. 20,8 ms) RTO spada do SRTT + max(4·RTTVAR, 200 ms) ≈ 224 ms. Dlatego straty na początku połączenia (SYN, SYN-ACK, pierwsze dane) są najdroższe.'],
  ['Dlaczego retry w aplikacji przy timeoucie może pogorszyć sytuację podczas problemu sieciowego? Jak temu zapobiec?', 'Wzmocnienie ruchu.', 'Podczas strat odpowiedzi i tak docierają, tylko później — natychmiastowy retry dubluje żądania (serwer wykonuje je dwa razy), zwiększa ruch na i tak przeciążonym łączu i powoduje kolejne straty i timeouty (retry storm). Zapobieganie: limit prób, wykładniczy backoff z losowością, retry budget (np. ≤ 10% ruchu), circuit breaker, idempotencja, timeout z zapasem na jedną retransmisję TCP.'],
  ['Odczytaj z wiersza ss -ti: „rto:304 rtt:100.696/0.119 retrans:0/7 lost:0”. Co oznaczają pola i czy połączenie ma problem?', 'rto, rtt/rttvar, retrans bieżące/łącznie.', 'rto:304 — bieżący timeout retransmisji 304 ms (≈ SRTT 100,7 + 200 ms minimum Linuksa); rtt:100.696/0.119 — wygładzone RTT 100,7 ms i jego zmienność 0,119 ms (bardzo stabilne łącze); retrans:0/7 — teraz 0 niepotwierdzonych retransmisji, łącznie 7 w historii połączenia; lost:0 — brak segmentów uznanych obecnie za utracone. Problemu nie ma, o ile 7 retransmisji to mały ułamek wysłanych segmentów (porównaj z segs_out).'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
