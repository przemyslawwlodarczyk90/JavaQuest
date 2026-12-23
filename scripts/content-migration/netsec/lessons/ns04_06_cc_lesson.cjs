// Generuje lekcje _ns_04_tcp_udp_quic/06_CongestionControl.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_06_cc_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/06_CongestionControl.json
// PerfLab przetestowany w Dockerze: netem delay 40ms rate 100mbit w obie strony (RTT 80 ms), CUBIC, 3 powtorzenia.
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { MSS, ssSegmentsAfter, cwndAfter, rttsToReach, afterLoss, transferMs } = require('./ns04_06_cc_model.cjs');
const buildQuiz = require('./ns04_06_cc_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_06_PerfLab.java.txt'), 'utf8').trim();
const MB10 = 10 * 1024 * 1024;
const bdpSeg = (mbps, rtt) => Math.floor((mbps * 1e6 / 8) * (rtt / 1000) / MSS);

const theory = [
  { type: 'INTRO', heading: 'Dlaczego nowe połączenie jest wolne', ...img('ns04-06-lab.svg', 'Wykres wyników labu: pobranie 10 MB przy RTT 80 ms i łączu 100 Mb/s trwa około 1518 ms na nowym połączeniu, 963 ms na rozgrzanym, 1053 ms po dwóch sekundach bezczynności z tcp_slow_start_after_idle równym 1 i 964 ms przy wartości 0. Fizyczne minimum około 920 ms.'),
    body:
`Kontrola przepływu (lekcja 05) chroni **odbiorcę**. Ale między nadawcą a odbiorcą jest jeszcze **sieć** — routery z kolejkami, łącza współdzielone z tysiącami innych połączeń. Gdyby każdy wysyłał tyle, ile pozwala odbiorca, kolejki by się przepełniły, a Internet zatkałby się stratami (tak zdarzyło się w 1986 r. — „congestion collapse”). Dlatego nadawca utrzymuje drugie okno — **okno przeciążenia (cwnd)** — i ostrożnie sprawdza, ile sieć zniesie.

Ma to bezpośredni, mierzalny skutek dla Twojej aplikacji. W labie (RTT 80 ms, łącze 100 Mb/s) to samo pobranie 10 MB trwało **ok. 1518 ms na nowym połączeniu** i **963 ms na rozgrzanym** (fizyczne minimum ≈ 920 ms). Różnica ok. 550 ms to **slow start**: nowe połączenie zaczyna od ok. 14 KB w locie i podwaja okno co RTT. Co więcej, po **2 sekundach bezczynności** Linux domyślnie zmniejsza okno — pobranie trwało znowu dłużej (1053 ms), chyba że wyłączysz \`tcp_slow_start_after_idle\`.

W tej lekcji: cwnd vs rwnd, **slow start**, **congestion avoidance i AIMD**, reakcja na stratę (Reno ×0,5, CUBIC ×0,7), **CUBIC i BBR**, **ECN**, dlaczego pula połączeń i HTTP/2 przyspieszają duże odpowiedzi API, oraz **Performance Lab z planu**. Cele: Network+ N10-009 (wydajność, przeciążenie, QoS), CCNA v2 (TCP — mechanizmy), CySA+ (anomalie wydajności).` },

  { type: 'DEFINITION', heading: 'Słownik: kontrola przeciążenia', body:
`- **cwnd (congestion window)** — limit danych w locie wyliczany przez **nadawcę** na podstawie sygnałów z sieci. Okno efektywne = min(cwnd, rwnd).
- **initcwnd** — okno początkowe: dziś **10 segmentów** (RFC 6928) ≈ 14 KB. Linux: \`ip route … initcwnd\`.
- **Slow start** — cwnd rośnie o 1 MSS za każdy potwierdzony segment, czyli **podwaja się co RTT** (wzrost wykładniczy), aż do progu **ssthresh** albo pierwszej straty. Nazwa myląca: to najszybsza faza wzrostu.
- **ssthresh** — próg przejścia ze slow startu do unikania przeciążenia; ustawiany po stracie.
- **Congestion avoidance** — ostrożny wzrost: Reno +1 MSS na RTT (liniowo); CUBIC — według funkcji sześciennej czasu od ostatniej straty.
- **AIMD (Additive Increase, Multiplicative Decrease)** — dodawaj powoli, zmniejszaj gwałtownie; zapewnia sprawiedliwy podział łącza między połączenia.
- **Reakcja na stratę**: Reno — cwnd ×0,5; **CUBIC** — cwnd ×0,7 (β = 0,7); po timeoucie RTO — powrót do slow startu od małego okna.
- **CUBIC** — domyślny algorytm Linuksa, Windowsa i macOS; dobrze wykorzystuje łącza z dużym BDP.
- **BBR (Bottleneck Bandwidth and RTT)** — algorytm Google oparty na modelu łącza: mierzy przepustowość wąskiego gardła i minimalne RTT, nie traktuje każdej straty jako sygnału przeciążenia; ogranicza kolejki (mniej bufferbloat).
- **ECN (Explicit Congestion Notification, RFC 3168)** — router oznacza pakiet bitem CE zamiast go porzucać; odbiorca odsyła ECE, nadawca zmniejsza cwnd i potwierdza CWR.
- **Bufferbloat** — zbyt duże bufory w urządzeniach: zamiast strat rośnie opóźnienie (setki ms). Leczy się aktywnym zarządzaniem kolejką (AQM: fq_codel, CAKE) i ECN.
- **slow_start_after_idle** — Linux (\`net.ipv4.tcp_slow_start_after_idle=1\` domyślnie) zmniejsza cwnd po bezczynności dłuższej niż RTO: o połowę za każde RTO ciszy, najniżej do initcwnd. Rozgrzane połączenie musi się potem znowu rozpędzić.
- **Pacing** — rozkładanie wysyłki w czasie zamiast paczek (BBR, qdisc fq) — mniej strat w płytkich buforach.` },

  { type: 'ANALOGY', heading: 'Nowy kierowca na nieznanej autostradzie', body:
`Nadawca to kierowca ciężarówek, który nie zna natężenia ruchu na trasie.
- Pierwszego dnia wysyła **10 ciężarówek** (initcwnd). Wszystkie dojechały? Następnym razem 20, potem 40, 80… (**slow start** — wykładniczo, bo nie wie, ile autostrada zniesie).
- Gdy jakaś ciężarówka utknie w korku i nie dojedzie (**strata**), uznaje, że przesadził: zmniejsza flotę do 70% (**CUBIC**; ostrożniejszy przewoźnik Reno — o połowę) i odtąd dokłada pojazdy powoli (**congestion avoidance**).
- Mądrzejszy przewoźnik (**BBR**) nie czeka na korek: mierzy, ile ciężarówek na godzinę przejeżdża przez najwęższy most i jak długo trwa przejazd pustą drogą, i wysyła dokładnie tyle, by most był zajęty, ale bez kolejki.
- **ECN** to drogowskaz „zator za 5 km” — kierowca zwalnia, zanim ktokolwiek utknie.
- **Pula połączeń** to stały przewoźnik, który zna już trasę i jeździ pełną flotą od razu. **Nowe połączenie** to nowy przewoźnik zaczynający od 10 ciężarówek. A jeśli stały przewoźnik zrobi sobie przerwę, Linux domyślnie każe mu znowu zacząć ostrożnie (**slow start after idle**).
- Wszyscy przewoźnicy stosujący te same zasady dzielą autostradę **sprawiedliwie** — to sens AIMD.` },

  { type: 'VISUAL_EXAMPLE', heading: 'Slow start w liczbach: ile RTT trwa rozpędzanie', ...img('ns04-06-growth.svg', 'Wykres okna przeciążenia w czasie: wykładniczy wzrost w slow start do progu ssthresh, potem powolny wzrost w fazie unikania przeciążenia, a po każdej stracie redukcja do 70 procent przy CUBIC (50 procent przy Reno), co daje kształt piły.'),
    body:
`Bez strat cwnd podwaja się co RTT, a po k RTT nadawca wysłał łącznie initcwnd × (2^k − 1) segmentów. Łącze 100 Mb/s przy RTT 80 ms ma BDP ≈ ${bdpSeg(100, 80)} segmentów — slow start dochodzi do niego po ${rttsToReach(bdpSeg(100, 80))} RTT. Model z lekcji przewiduje ${transferMs(MB10, 80, 100)} ms dla 10 MB na nowym połączeniu (zmierzono ok. 1500–1650 ms) i ${transferMs(MB10, 80, 100, { init: 700, handshake: false })} ms na rozgrzanym (zmierzono 963 ms).`,
    code:
`RTT nr | cwnd [seg] | wysłano łącznie [seg] | ≈ KB
${[1, 2, 3, 4, 5, 6, 7].map((k) => `${String(k).padStart(6)} | ${String(cwndAfter(k - 1)).padStart(10)} | ${String(ssSegmentsAfter(k)).padStart(21)} | ${Math.round(ssSegmentsAfter(k) * MSS / 1024)}`).join('\n')}

Odpowiedź 20 KB (14 seg.) na nowym połączeniu: 2 RTT przesyłu (10 + 4 seg.) — stąd z handshake 3 RTT, czyli p50 64 ms przy RTT 20 ms w lekcji 04.
Odpowiedź 100 KB (≈ 71 seg.): ${rttsToReach(71) + 1} RTT; przy RTT 80 ms to ok. ${(rttsToReach(71) + 1) * 80} ms samego przesyłu + handshake + TLS.

Pomiar w labie (10 MB, RTT 80 ms, 100 Mb/s, CUBIC):
  nowe połączenie        1646 / 1518 / 1509 ms
  rozgrzane, od razu      964 /  963 /  963 ms
  po 2 s bezczynności    1175 / 1053 / 1050 ms   (slow_start_after_idle=1, domyślnie)
  po 2 s bezczynności     965 /  964 /  964 ms   (slow_start_after_idle=0)` },

  { type: 'CODE_BASIC', heading: 'Sprawdź i ustaw algorytm, okno początkowe i zachowanie po bezczynności', body:
`Te ustawienia dotyczą **nadawcy** — serwera, który wysyła duże odpowiedzi. Na typowym serwerze aplikacyjnym zwykle nic nie zmieniasz; warto jednak wiedzieć, gdzie patrzeć, gdy duże odpowiedzi przez WAN są wolne.`,
    code:
`sysctl net.ipv4.tcp_available_congestion_control   # w labie (WSL 6.6): reno cubic
sysctl net.ipv4.tcp_congestion_control             # cubic
sysctl net.ipv4.tcp_slow_start_after_idle          # 1 = zmniejsz cwnd po bezczynności
sysctl net.ipv4.tcp_ecn                            # 2 = ECN, gdy druga strona poprosi

# BBR (jeśli jądro ma moduł): zwykle razem z kolejką fq (pacing)
modprobe tcp_bbr && sysctl -w net.core.default_qdisc=fq net.ipv4.tcp_congestion_control=bbr
# Długo żyjące połączenia z przerwami (pule, gRPC): nie resetuj okna po bezczynności
sysctl -w net.ipv4.tcp_slow_start_after_idle=0
# Okno początkowe dla trasy (ostrożnie; domyślne 10 jest dobrym standardem)
ip route change default via 10.0.0.1 initcwnd 10

# Obserwacja połączenia
ss -ti dst 10.9.0.2       # cubic … cwnd:27 ssthresh:… rtt:… delivery_rate … busy: … rwnd_limited/sndbuf_limited` },

  { type: 'STEP_BY_STEP', heading: 'Performance Lab z planu: 10 MB na nowym i rozgrzanym połączeniu przy RTT 80 ms', ...img('ns04-06-timeout.svg', 'Porównanie algorytmów: Reno reaguje na straty, dodaje jeden segment na RTT i połowi okno; CUBIC rośnie funkcją sześcienną i redukuje okno do 70 procent; BBR modeluje przepustowość i minimalne RTT zamiast czekać na straty. Algorytm wybiera nadawca.'),
    body:
`Lab sprawdzony w kontenerze \`eclipse-temurin:25\` (namespace'y cli/srv), program \`PerfLab\`.

1. Łącze: \`tc qdisc add dev vB root netem delay 40ms rate 100mbit limit 1000\` w srv i to samo na vA w cli → RTT 80 ms, wąskie gardło 100 Mb/s.
2. Serwer: \`ip netns exec srv java PerfLab.java server &\` (endpoint /data, 10 MiB).
3. Klient: \`ip netns exec cli java PerfLab.java client http://10.9.0.2:8080/data 2000\` — trzy pobrania przez **jedno** połączenie keep-alive (HTTP/1.1): nowe, od razu drugie, trzecie po 2 s przerwy.
4. Wynik (mediana z 3 przebiegów): **1518 ms → 963 ms → 1053 ms**. Teoretyczne minimum: 10 MiB × 8 / 100 Mb/s ≈ 839 ms + 1 RTT ≈ 920 ms.
5. Ustaw \`ip netns exec srv sysctl -w net.ipv4.tcp_slow_start_after_idle=0\` i powtórz: trzecie pobranie **964 ms** — okno przetrwało bezczynność.
6. Sprawdź algorytmy: \`sysctl net.ipv4.tcp_available_congestion_control\`. W jądrze WSL dostępne były tylko reno i cubic — na pełnym Linuksie z modułem \`tcp_bbr\` porównaj CUBIC i BBR (szczególnie przy \`netem loss 1%\`, gdzie BBR zwykle utrzymuje wyższą przepustowość).
7. Opcjonalnie: \`ss -ti\` w trakcie transferu — obserwuj rosnące \`cwnd\`; w Wiresharku Statistics → TCP Stream Graphs → Throughput / Stevens: wyraźnie widać wykładnicze „rozpędzanie” na początku nowego połączenia.
8. Wnioski: dla dużych odpowiedzi przez WAN **reużywaj połączeń** (pula, HTTP/2), rozważ \`tcp_slow_start_after_idle=0\` na serwerach z długimi połączeniami, kompresuj odpowiedzi (mniej RTT slow startu).` },

  { type: 'NOTE', heading: 'Strata, opóźnienie i sprawiedliwość — co warto wiedzieć', ...img('ns04-06-ecn.svg', 'Mechanizm ECN: nadawca oznacza pakiety jako ECN-capable, router z aktywnym zarządzaniem kolejką przy rosnącej kolejce oznacza pakiet jako Congestion Experienced, odbiorca odsyła flagę ECE w ACK, nadawca zmniejsza okno i ustawia CWR — bez utraty pakietu.'),
    body:
`- **Strata = sygnał przeciążenia** (CUBIC, Reno). Jedna strata zmniejsza cwnd do 70% (CUBIC): z 690 segmentów do ${afterLoss(690, 'cubic')}; Reno do ${afterLoss(690, 'reno')}. Losowe straty niezwiązane z przeciążeniem (Wi-Fi, błędy linii) także obniżają przepustowość — tu BBR bywa wyraźnie lepszy.
- **Timeout RTO** cofa do slow startu z cwnd ≈ 1 segment — dlatego timeouty (lekcja 04) są tak kosztowne dla transferu.
- **Bufferbloat**: duże bufory w routerach domowych i LTE sprawiają, że CUBIC wypełnia je przed pierwszą stratą — RTT rośnie z 20 do 300+ ms, a interaktywny ruch (wideorozmowy, gry, API) cierpi. AQM (fq_codel, CAKE) i BBR ograniczają kolejki.
- **Sprawiedliwość**: N połączeń CUBIC na wspólnym łączu dostaje mniej więcej po 1/N. Aplikacja otwierająca 10 połączeń do pobierania (download managery) „zabiera” więcej pasma — działa, ale nie jest fair.
- **Okno przeciążenia jest per połączenie** — dlatego HTTP/2 (jedno, rozgrzane połączenie) jest zwykle wydajniejszy niż wiele krótkich połączeń HTTP/1.1, a HTTP/3/QUIC ma własną kontrolę przeciążenia w przestrzeni użytkownika (lekcja 11).
- **Algorytm wybiera nadawca**: pobierasz z S3 lub z API — liczy się algorytm po stronie serwera; wysyłasz duże pliki z Javy — liczy się Twój serwer.` },

  { type: 'CODE_PRACTICAL', heading: 'PerfLab: nowe, rozgrzane i „ostygłe” połączenie (przetestowany)', body:
`Klient używa jednego \`HttpClient\` z HTTP/1.1, więc trzy kolejne żądania idą tym samym połączeniem keep-alive — dzięki temu widać czysty wpływ okna przeciążenia: pierwsze żądanie płaci za handshake i slow start, drugie korzysta z rozpędzonego okna, trzecie — po bezczynności — zależy od \`tcp_slow_start_after_idle\` na serwerze.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Kontrola przeciążenia w pracy developera i obrońcy', body:
`**Jako Java developer:**
- **Pule połączeń i HTTP/2** to najtańsza optymalizacja dużych odpowiedzi przez WAN: w labie ~550 ms zysku na 10 MB przy RTT 80 ms. Krótkie odpowiedzi (kilka KB) mieszczą się w initcwnd — tam zysk to głównie brak handshake'u (lekcja 02).
- **Kompresja odpowiedzi** (gzip/br w Spring Boot: \`server.compression.enabled=true\`) zmniejsza liczbę segmentów, a więc i liczbę RTT slow startu.
- **Paginacja i strumieniowanie**: pierwsza strona wyników w 14 KB pojawia się po 1 RTT danych — użytkownik widzi coś szybciej.
- **gRPC/WebSocket/pule do baz**: połączenia z przerwami w ruchu tracą okno przez \`slow_start_after_idle\` — rozważ zmianę na serwerach wysyłających (np. serwer plików, gateway).
- **Testy wydajności przez WAN**: mierz osobno pierwsze żądanie i kolejne; „rozgrzanie” to nie tylko JIT, ale też okna TCP.

**Jako obrońca / SRE:**
- Nagły spadek przepustowości przy niezmienionym RTT i bez retransmisji → szukaj ograniczenia okna (rwnd/bufory); ze wzrostem RTT i retransmisjami → przeciążenie lub bufferbloat na ścieżce.
- **Ataki wolumetryczne** wykorzystują protokoły bez kontroli przeciążenia (UDP — lekcja 10): TCP sam zwalnia przy przeciążeniu, UDP nie. Dlatego QoS i limity na brzegu dotyczą głównie UDP.
- **QoS** (Network+): priorytetyzacja ruchu interaktywnego i AQM na łączach brzegowych ograniczają wpływ dużych transferów (backupy) na ruch aplikacyjny.` },

  { type: 'PITFALL', heading: 'Częste błędy', body:
`- **„Slow start jest wolny”** — to faza najszybszego (wykładniczego) wzrostu; „wolne” jest tylko to, że zaczyna od małego okna.
- **Mierzenie wydajności jednym żądaniem** — pierwsze żądanie płaci za handshake, TLS i slow start; wyniki „zimne” i „ciepłe” mogą różnić się o kilkadziesiąt procent.
- **Otwieranie nowego połączenia na każde duże pobranie** — każde zaczyna od 14 KB w locie.
- **Mylenie cwnd z rwnd** — mały bufor odbiorcy (lekcja 05) i przeciążenie sieci dają podobny objaw (wolny transfer), ale inne lekarstwo.
- **Włączanie BBR „bo jest szybszy”** bez testów — w sieciach z płytkimi buforami i mieszanym ruchem może być niesprawiedliwy wobec CUBIC; testuj na swojej ścieżce.
- **Podnoszenie initcwnd bez umiaru** — przy wielu nowych połączeniach naraz zwiększa straty na wąskich gardłach.
- **Ignorowanie bufferbloat** — „Internet działa, tylko wideorozmowy lagują podczas backupu” to klasyczny objaw zbyt dużych kolejek.
- **Zakładanie, że algorytm klienta przyspieszy pobieranie** — przy pobieraniu wysyła serwer.` },

  { type: 'CODE_WRONG', heading: 'Źle: duże pliki przez nowe połączenie za każdym razem', body:
`Usługa raportowa pobiera kilkadziesiąt dużych plików z innego regionu (RTT 80 ms), tworząc nowego klienta na każde pobranie i wyłączając keep-alive. Każde pobranie płaci za handshake TCP i TLS oraz za pełny slow start.`,
    code:
`for (String key : reportKeys) {                                  // np. 50 plików po 10 MB
    HttpClient client = HttpClient.newHttpClient();             // nowe połączenie (i TLS) za każdym razem
    HttpRequest req = HttpRequest.newBuilder(URI.create(storageUrl + key)).build();
    Path out = Files.createTempFile("rep", ".csv");
    client.send(req, BodyHandlers.ofFile(out));                 // ~0,5 s straty na slow start przy RTT 80 ms
}                                                                // brak kompresji, brak równoległości z limitem
// Dodatkowo na serwerze: tcp_slow_start_after_idle=1 i przerwy między plikami → nawet reużyte połączenie „stygnie”` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: jedno rozgrzane połączenie, HTTP/2, kompresja i ograniczona równoległość', body:
`Jeden klient (pula, HTTP/2 multipleksuje żądania w jednym połączeniu z rozpędzonym oknem), żądanie kompresji, ograniczona liczba równoległych pobrań (semafor), timeouty.`,
    code:
`HttpClient client = HttpClient.newBuilder()
        .version(HttpClient.Version.HTTP_2)
        .connectTimeout(Duration.ofSeconds(3))
        .build();                                                // jeden na aplikację

Semaphore parallel = new Semaphore(4);                           // nie zalewaj łącza 50 strumieniami naraz
List<CompletableFuture<Path>> all = reportKeys.stream().map(key -> {
    parallel.acquireUninterruptibly();
    HttpRequest req = HttpRequest.newBuilder(URI.create(storageUrl + key))
            .header("Accept-Encoding", "gzip")                   // mniej bajtów = mniej RTT; HttpClient sam nie rozpakuje: czytaj plik przez GZIPInputStream
            .timeout(Duration.ofMinutes(2)).build();
    return client.sendAsync(req, BodyHandlers.ofFile(tmp(key)))
            .thenApply(HttpResponse::body)
            .whenComplete((p, e) -> parallel.release());
}).toList();
CompletableFuture.allOf(all.toArray(CompletableFuture[]::new)).join();
// Serwer plików (nadawca): rozważ tcp_slow_start_after_idle=0, BBR + fq po testach na własnej ścieżce` },

  { type: 'WHEN_TO_USE', heading: 'Co zmieniać, a co zostawić', body:
`- **Zawsze** (aplikacja): reużywaj połączeń (pule, HTTP/2), kompresuj duże odpowiedzi, mierz zimne i ciepłe żądania osobno.
- **Serwery wysyłające duże dane przez WAN** (pliki, media, backup, replikacja): rozważ \`tcp_slow_start_after_idle=0\` i BBR + qdisc fq — po teście A/B na realnej ścieżce.
- **Sieci domowe/brzegowe z lagami pod obciążeniem**: AQM (fq_codel, CAKE), ECN — leczą bufferbloat.
- **Centra danych**: DCTCP/ECN, mniejsze rto_min (lekcja 04), duże initcwnd tylko w kontrolowanej sieci.
- **Nie ruszaj** algorytmu na zwykłych serwerach aplikacyjnych bez pomiaru — CUBIC jest dobrym domyślnym wyborem.
- **Diagnoza wolnego transferu**: (1) okno odbiorcy i bufory (lekcja 05), (2) straty i retransmisje (lekcja 04), (3) cwnd i RTT pod obciążeniem (ta lekcja), (4) aplikacja (czy w ogóle wysyła dane szybciej).` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- **cwnd** chroni sieć (wylicza nadawca), **rwnd** chroni odbiorcę; wysyłane jest min(cwnd, rwnd).
- **Slow start**: od initcwnd = 10 segmentów (≈ 14 KB), ×2 co RTT do ssthresh lub straty; potem **congestion avoidance** (AIMD).
- Strata: **Reno ×0,5**, **CUBIC ×0,7**; timeout RTO → powrót do slow startu. **BBR** modeluje przepustowość i minimalne RTT zamiast reagować na każdą stratę. **ECN** sygnalizuje przeciążenie bez straty.
- Lab (10 MB, RTT 80 ms, 100 Mb/s): **nowe połączenie ~1518 ms, rozgrzane 963 ms** (minimum ≈ 920 ms); po 2 s bezczynności **1053 ms** przy \`slow_start_after_idle=1\`, **964 ms** przy 0.
- Dla developera: **pule połączeń i HTTP/2**, kompresja, ograniczona równoległość; mierz zimne i ciepłe żądania osobno.
- Algorytm i ustawienia (\`tcp_congestion_control\`, \`tcp_slow_start_after_idle\`, initcwnd) dotyczą **nadawcy**; zmieniaj je tylko po teście na realnej ścieżce.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const k of [1, 2, 3, 4, 5, 7]) ex(`Nowe połączenie, initcwnd = 10, brak strat. Ile wynosi cwnd na początku RTT nr ${k + 1} i ile segmentów wysłano łącznie po ${k} RTT?`, 'cwnd = 10 · 2^k; łącznie 10 · (2^k − 1).', `cwnd = ${cwndAfter(k)} segmentów; łącznie ${ssSegmentsAfter(k)} segmentów (≈ ${Math.round(ssSegmentsAfter(k) * MSS / 1024)} KB przy MSS ${MSS}).`);
for (const [mb, rtt] of [[100, 80], [1000, 10], [50, 200], [1000, 80]]) {
  const b = bdpSeg(mb, rtt);
  ex(`Łącze ${mb >= 1000 ? `${mb / 1000} Gb/s` : `${mb} Mb/s`}, RTT ${rtt} ms. Ile segmentów (MSS ${MSS}) wynosi BDP i po ilu RTT slow start (od 10) dojdzie do tej wartości?`, 'BDP / MSS; log2(BDP / 10) w górę.', `BDP ≈ ${b} segmentów; slow start potrzebuje ok. ${rttsToReach(b)} RTT (≈ ${rttsToReach(b) * rtt} ms).`);
}
for (const [c, a] of [[690, "cubic"], [690, "reno"], [100, "cubic"], [40, "reno"], [1000, "cubic"], [200, "reno"]]) ex(`cwnd = ${c} segmentów, wykryto stratę (fast retransmit). Jakie będzie cwnd po redukcji dla ${a === 'cubic' ? 'CUBIC' : 'Reno'}?`, 'CUBIC × 0,7; Reno × 0,5.', `${afterLoss(c, a)} segmentów.`);
for (const [kb, rtt] of [[14, 80], [100, 80], [1024, 50]]) {
  const seg = Math.ceil(kb * 1024 / MSS);
  ex(`Odpowiedź ${kb} KB na nowym, dopiero co zestawionym połączeniu (initcwnd 10, łącze szybkie, RTT ${rtt} ms). Ile RTT zajmie samo przesłanie odpowiedzi?`, 'Ile rund slow startu: 10, 20, 40… segmentów.', (() => { let s = seg, r = 0, c = 10; while (s > 0) { s -= c; c *= 2; r++; } return `${seg} segmentów → ${r} RTT (≈ ${r * rtt} ms), nie licząc handshake i TLS.`; })());
}
const more = [
  ['Wykonaj Performance Lab z planu: 10 MB przy RTT 80 ms i 100 Mb/s na nowym i rozgrzanym połączeniu; dodaj pobranie po 2 s bezczynności z tcp_slow_start_after_idle=1 i 0.', 'PerfLab, netem rate + delay.', `Wynik referencyjny (mediana z 3): nowe 1518 ms, rozgrzane 963 ms, po bezczynności 1053 ms (ssai=1) i 964 ms (ssai=0). Teoretyczne minimum ≈ 920 ms. Model z lekcji: ${transferMs(MB10, 80, 100)} ms (nowe) i ${transferMs(MB10, 80, 100, { init: 700, handshake: false })} ms (rozgrzane). Różnica ~550 ms to handshake i ok. ${rttsToReach(bdpSeg(100, 80))} RTT slow startu do BDP ≈ ${bdpSeg(100, 80)} segmentów.`],
  ['Dlaczego po 2 s przerwy rozgrzane połączenie znowu pobierało dłużej i jak to zmienić?', 'tcp_slow_start_after_idle.', 'Linux domyślnie (tcp_slow_start_after_idle=1) po bezczynności dłuższej niż RTO zmniejsza cwnd (cwnd restart), zakładając, że warunki w sieci mogły się zmienić — połączenie znów musi się rozpędzać. Ustawienie 0 na serwerze (nadawcy) zachowuje okno: 964 ms zamiast 1053 ms w labie. Ma to sens dla długo żyjących połączeń z przerwami (pule, gRPC, HTTP/2 do CDN), na ścieżkach o stabilnych warunkach.'],
  ['Wyjaśnij różnicę między kontrolą przepływu a kontrolą przeciążenia, podając, kto ustala każde okno.', 'rwnd vs cwnd.', 'Kontrola przepływu chroni odbiorcę: okno rwnd ogłasza odbiorca w każdym ACK (wolne miejsce w buforze). Kontrola przeciążenia chroni sieć: okno cwnd wylicza nadawca na podstawie sygnałów (potwierdzenia, straty, ECN, pomiary RTT/przepustowości w BBR). Nadawca może mieć w locie min(rwnd, cwnd).'],
  ['Czym jest bufferbloat i jak go rozpoznasz z perspektywy użytkownika oraz w pomiarach?', 'Rosnące RTT pod obciążeniem.', 'Zbyt duże bufory w urządzeniach (router domowy, modem, kolejki LTE) przyjmują pakiety zamiast je porzucać; CUBIC zapełnia je przed pierwszą stratą, więc opóźnienie rośnie (np. z 20 do 300–1000 ms) przy pełnym wykorzystaniu łącza. Objaw: przy dużym pobieraniu/wysyłaniu „laguje” wszystko interaktywne. Pomiar: ping (lub test bufferbloat) bez obciążenia i pod obciążeniem — duża różnica RTT. Leczenie: AQM (fq_codel, CAKE) z ograniczeniem pasma tuż poniżej łącza, ECN, BBR po stronie serwerów.'],
  ['Jak działa ECN i jakie warunki muszą być spełnione, by zadziałał?', 'Negocjacja, AQM, ECE/CWR.', 'Strony negocjują ECN w handshake (SYN z ECE+CWR, SYN-ACK z ECE); pakiety danych są oznaczane w nagłówku IP jako ECT. Router z AQM przy rosnącej kolejce zamiast porzucać oznacza pakiet CE. Odbiorca odsyła flagę ECE w ACK, nadawca zmniejsza cwnd (jak po stracie) i ustawia CWR. Warunki: obsługa po obu stronach (Linux tcp_ecn=1 inicjuje, 2 tylko akceptuje), routery z AQM oznaczające CE i brak urządzeń czyszczących bity ECN.'],
  ['BBR a CUBIC: w jakim scenariuszu BBR da wyraźnie lepszą przepustowość i na co uważać przy wdrożeniu?', 'Losowe straty, duży BDP.', 'Na ścieżkach z losowymi stratami niezwiązanymi z przeciążeniem (Wi-Fi, LTE, długie łącza międzykontynentalne) CUBIC przy każdej stracie zmniejsza okno, a BBR utrzymuje tempo zgodne ze zmierzoną przepustowością wąskiego gardła — przepustowość bywa wielokrotnie wyższa i kolejki mniejsze. Uwaga: BBR (zwłaszcza v1) bywa niesprawiedliwy wobec CUBIC na wspólnych łączach z płytkimi buforami i może zwiększać straty; wymaga pacingu (qdisc fq lub wbudowany). Wdrażaj na serwerach wysyłających po teście A/B.'],
  ['Dlaczego HTTP/2 z jednym połączeniem bywa szybszy niż 6 równoległych połączeń HTTP/1.1, a kiedy może być wolniejszy?', 'Jedno rozgrzane okno vs head-of-line blocking.', 'Jedno połączenie HTTP/2 ma jeden handshake TCP+TLS i jedno rozpędzone okno przeciążenia współdzielone przez wszystkie strumienie — nowe żądania korzystają z pełnego okna od razu. Sześć połączeń HTTP/1.1 to sześć handshake’ów i sześć slow startów (choć łącznie mogą szybciej zdobyć pasmo). HTTP/2 przegrywa przy stratach: utrata jednego segmentu wstrzymuje wszystkie strumienie (head-of-line blocking w TCP) — tu pomaga HTTP/3/QUIC (lekcja 11).'],
  ['Twój test wydajności API przez WAN pokazuje, że pierwsze żądanie z każdej instancji klienta trwa 3× dłużej niż kolejne. Wymień trzy przyczyny sieciowe i jedną niesieciową.', 'Handshake, TLS, slow start, JIT.', 'Sieciowe: (1) handshake TCP (1 RTT), (2) handshake TLS (1–2 RTT) i weryfikacja certyfikatu (OCSP), (3) slow start dla większych odpowiedzi; dodatkowo pierwsze zapytanie DNS. Niesieciowa: rozgrzewanie JVM (JIT, ładowanie klas, inicjalizacja puli połączeń do bazy po stronie serwera). Rozwiązanie w teście: osobne raportowanie pierwszego żądania, faza rozgrzewki, pula połączeń.'],
  ['Policz teoretyczne minimum czasu pobrania 10 MiB przez łącze 100 Mb/s przy RTT 80 ms i porównaj z pomiarem 963 ms na rozgrzanym połączeniu.', 'Czas serializacji + 1 RTT.', 'Serializacja: 10 × 1 048 576 B × 8 / 100 000 000 b/s ≈ 839 ms; plus 1 RTT (żądanie + pierwszy bajt odpowiedzi) ≈ 80 ms → ok. 920 ms. Zmierzone 963 ms — ok. 4–5% więcej: narzut nagłówków TCP/IP (ok. 3% przy MSS 1448), nagłówki HTTP, przetwarzanie po stronie Javy. Łącze było praktycznie w pełni wykorzystane.'],
  ['Dlaczego atak wolumetryczny po UDP jest groźniejszy dla współdzielonego łącza niż duży transfer TCP?', 'Brak kontroli przeciążenia.', 'TCP reaguje na straty i ECN zmniejszając cwnd — wiele połączeń TCP dzieli łącze mniej więcej sprawiedliwie i „ustępuje” przy przeciążeniu. UDP nie ma wbudowanej kontroli przeciążenia: źródło (np. odbite odpowiedzi DNS/NTP przy amplifikacji) wysyła z pełną szybkością niezależnie od strat, wypierając ruch TCP. Dlatego ochrona przed DDoS polega na filtrowaniu i limitowaniu po stronie operatora/scrubbingu, a QoS na brzegu ogranicza UDP.'],
  ['Jakie pola w ss -ti pozwalają ocenić, czy transfer ogranicza kontrola przeciążenia?', 'cwnd, ssthresh, delivery_rate, busy.', 'cwnd i ssthresh (czy okno jest małe, czy niedawno nastąpiła redukcja), rtt i minrtt (wzrost RTT względem minimum = kolejki/bufferbloat), retrans i lost (straty), delivery_rate i pacing_rate (faktyczna przepustowość), busy oraz rwnd_limited/sndbuf_limited — jeśli ograniczeń okna odbiorcy i bufora brak, a cwnd × MSS / RTT ≈ delivery_rate, transfer ogranicza kontrola przeciążenia.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
