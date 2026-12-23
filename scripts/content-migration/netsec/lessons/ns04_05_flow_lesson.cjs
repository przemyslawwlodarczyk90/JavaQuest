// Generuje lekcje _ns_04_tcp_udp_quic/05_FlowControlAndWindows.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_05_flow_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/05_FlowControlAndWindows.json
// FlowLab przetestowany w Dockerze (netns, RTT 10 ms): zero window, write() zablokowany 4692 ms, 2 GB vs 13 MB (bufor 16 KiB).
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { bdpBytes, maxMbps, minWscale, scaled, fmtB } = require('./ns04_05_flow_model.cjs');
const buildQuiz = require('./ns04_05_flow_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_05_FlowLab.java.txt'), 'utf8').trim();
const f1 = (x) => String(Math.round(x * 10) / 10).replace('.', ',');

const theory = [
  { type: 'INTRO', heading: 'Odbiorca ma prawo powiedzieć „wolniej”', ...img('ns04-05-edges.svg', 'Strumień bajtów nadawcy podzielony na cztery części: wysłane i potwierdzone, wysłane czekające na ACK, które wolno wysłać od razu, oraz poza oknem. Okno zaczyna się od ostatniego ACK i ma szerokość ogłoszoną przez odbiorcę, ograniczoną także oknem przeciążenia. Okno zero zatrzymuje nadawcę i blokuje write w Javie.'),
    body:
`Szybki serwer może wysyłać dane znacznie szybciej, niż wolny klient je przetwarza. Gdyby TCP po prostu słał dalej, bufor odbiorcy by się przepełnił i dane trzeba by wyrzucać. Zamiast tego odbiorca w **każdym ACK** ogłasza, ile ma wolnego miejsca — to **okno odbiorcze (rwnd)**. Nadawca nigdy nie wysyła więcej niepotwierdzonych bajtów, niż to okno pozwala. Ten mechanizm to **kontrola przepływu (flow control)**.

Ma on dwie twarze, które zobaczysz w produkcji. Pierwsza: **wolny konsument zatrzymuje nadawcę**. W naszym labie klient Javy czytał 1 KB co 50 ms, ogłosił **zero window**, a \`write()\` po stronie serwera czekał **4,7 sekundy**. Sieć była w porządku — winna była aplikacja. Druga: **za małe okno ogranicza przepustowość** nawet przy idealnej sieci. Klient z buforem odbiorczym 16 KiB pobrał w 6 s **13 MB**, a ten sam klient z domyślnym (autotuning) buforem — **2 GB**. Granicę wyznacza **bandwidth-delay product**.

W tej lekcji: okno odbiorcze i przesuwne okno, **skalowanie okna** (RFC 7323), **zero window i sondy okna**, BDP i wydajność transferu, bufory gniazda (\`SO_RCVBUF\`/\`SO_SNDBUF\`) i autotuning Linuksa, wolny konsument jako przyczyna zatrzymania nadawcy (także jako wektor ataku slow read) oraz **Failure Lab z planu** z przechwytem ZeroWindow. Cele: Network+ N10-009 (wydajność, przepustowość, opóźnienie), CCNA v2 (TCP — kontrola przepływu, okna), Security+ (DoS warstwy aplikacji).` },

  { type: 'DEFINITION', heading: 'Słownik: okna i bufory', body:
`- **Okno odbiorcze (rwnd, receive window)** — liczba bajtów, które odbiorca jest gotów przyjąć ponad ostatni ACK; wolne miejsce w jego buforze odbiorczym.
- **Pole Window** — 16 bitów w nagłówku TCP (maks. 65 535). Rzeczywiste okno = Window × 2^wscale.
- **Window Scale (RFC 7323)** — opcja negocjowana w SYN/SYN-ACK; przesunięcie 0–14 (maks. okno ok. 1 GiB). Każda strona ogłasza własny mnożnik dla swojego okna; nie da się go zmienić po handshake.
- **Przesuwne okno (sliding window)** — nadawca może mieć w locie bajty od ostatniego ACK do ACK + okno; każdy ACK przesuwa i zmienia okno.
- **Okno efektywne** = min(rwnd, cwnd) — rwnd chroni odbiorcę, cwnd (okno przeciążenia, lekcja 06) chroni sieć.
- **Zero Window** — odbiorca ogłasza okno 0: bufor pełny. Nadawca wstrzymuje dane i uruchamia **persist timer**: wysyła **sondy okna (window probe)**, by nie przegapić otwarcia okna.
- **Window Update** — ACK bez nowych danych, który tylko zwiększa okno (aplikacja przeczytała dane).
- **Bufor odbiorczy / nadawczy** — pamięć jądra na dane przychodzące (czekające na \`read()\`) i wychodzące (zapisane przez \`write()\`, jeszcze niepotwierdzone). W Javie: \`setReceiveBufferSize\` / \`setSendBufferSize\` (SO_RCVBUF / SO_SNDBUF).
- **Autotuning** — Linux sam powiększa bufory w zakresie \`net.ipv4.tcp_rmem\` / \`tcp_wmem\` (w labie: odbiór do 6 MiB, wysyłka do 4 MiB). **Ręczne ustawienie SO_RCVBUF wyłącza autotuning** dla tego gniazda (a Linux podwaja podaną wartość: 16 KiB → 32 KiB w \`ss -m\`).
- **BDP (Bandwidth-Delay Product)** = przepustowość × RTT — tyle bajtów musi być w locie, by wykorzystać łącze. Maks. przepustowość połączenia ≈ okno / RTT.
- **Silly Window Syndrome** — patologiczne wysyłanie malutkich segmentów przy prawie zamkniętym oknie; zapobiegają mu algorytmy Clarka (odbiorca) i Nagle'a (nadawca).
- **Backpressure** — ogólna nazwa sygnału „zwolnij” od konsumenta do producenta; okno TCP to backpressure w warstwie transportowej.` },

  { type: 'ANALOGY', heading: 'Taśma z bagażami na lotnisku', body:
`Nadawca to obsługa wrzucająca walizki na taśmę, odbiorca — pasażer, który je zdejmuje, a taśma to bufor odbiorczy.
- Na wyświetlaczu nad taśmą stale widnieje: „wolnych miejsc: 12” (**okno odbiorcze**). Obsługa wrzuca najwyżej tyle walizek, ile jest miejsc.
- Gdy pasażer zdejmuje walizki wolno, wyświetlacz pokazuje „0” (**zero window**) — obsługa przestaje dokładać i co jakiś czas zerka na wyświetlacz (**sonda okna**). Walizki piętrzą się na wózku obsługi (**bufor nadawczy**), aż ten też się zapełni — wtedy kierowca wózka stoi i czeka (**zablokowany write()**).
- Pasażer zdejmie jedną walizkę → „wolnych miejsc: 1” → obsługa dokłada dokładnie jedną (**window update**, w labie: win 2896 → 2896 B danych).
- Taśma może być bardzo szybka (**przepustowość**) i długa (**RTT**) — żeby była zawsze pełna, na całej jej długości muszą leżeć walizki: ich liczba to **BDP**. Krótka taśma odbiorcy (mały bufor) sprawia, że większość czasu jeździ pusta, choć obsługa mogłaby pracować szybciej.
- Wyświetlacz ma tylko dwie cyfry (pole 16 bitów) — dlatego na starcie umawia się mnożnik: „każda jednostka to 128 walizek” (**skalowanie okna**).` },

  { type: 'VISUAL_EXAMPLE', heading: 'Prawdziwy przechwyt: zero window od wolnego klienta Javy', ...img('ns04-05-zero.svg', 'Sekwencja z przechwytu: serwer wysyła dane, klient ogłasza okno 1448, potem okno zero, po przeczytaniu przez aplikację okno 2896 (window update), serwer wysyła dokładnie tyle danych i znów okno zero. W labie 26 segmentów z oknem zero i write zablokowany na 4692 ms.'),
    body:
`Fragment przechwytu z labu (klient z buforem 16 KiB czyta 1 KiB co 50 ms) oraz stan obu gniazd w \`ss\` po 4 s. Klient ma w kolejce odbiorczej 27 728 B, których aplikacja jeszcze nie przeczytała; serwer ma 162 176 B w kolejce nadawczej, których nie wolno mu wysłać. Pole \`rwnd_limited:3212ms(99.4%)\` mówi wprost: przez 99,4% czasu nadawcę ograniczało okno odbiorcy, nie sieć.`,
    code:
`S→K  seq 26065:28961, ack 1, win 510, length 2896
K→S  ack 28961, win 1448, length 0
S→K  seq 28961:30409, ack 1, win 510, length 1448
K→S  ack 30409, win 0, length 0                 ← ZERO WINDOW
K→S  ack 30409, win 2896, length 0              ← window update (aplikacja przeczytała)
S→K  seq 30409:33305, ack 1, win 510, length 2896
K→S  ack 33305, win 0, length 0

ss klient:  ESTAB  Recv-Q 27728  Send-Q 0       10.9.0.1:32912 → 10.9.0.2:9001
ss serwer:  ESTAB  Recv-Q 0      Send-Q 162176  … wscale:0,7 rtt:46.4/8.0 cwnd:27
            busy:3232ms rwnd_limited:3212ms(99.4%) notsent:162176
serwer (Java): write() czekał 4692 ms (wysłano dotąd 256 KB)
klient (Java): odebrano 158 KB w 8,0 s` },

  { type: 'CODE_BASIC', heading: 'Bufory gniazda w Javie: kiedy ustawiać, a kiedy zostawić', body:
`Domyślnie zostaw bufory jądru (autotuning). Jeśli musisz je ustawić — zrób to **przed \`connect()\`** (dla \`ServerSocket\` przed \`bind()\`), bo skalowanie okna negocjuje się w SYN. Pamiętaj, że to wyłącza autotuning.`,
    code:
`Socket s = new Socket();
System.out.println(s.getReceiveBufferSize());       // 65536: Java podaje połowę bufora z jądra (131072) — autotuning aktywny
s.setReceiveBufferSize(4 * 1024 * 1024);            // PRZED connect: wpływa na wscale w SYN; wyłącza autotuning
s.connect(new InetSocketAddress("data.internal", 9000), 2000);

ServerSocket server = new ServerSocket();
server.setReceiveBufferSize(4 * 1024 * 1024);       // dla połączeń przyjmowanych — PRZED bind
server.bind(new InetSocketAddress(9000));

// NIO: nieblokujący zapis zwraca liczbę zapisanych bajtów — 0 = bufor nadawczy pełny (backpressure)
int written = channel.write(buffer);
if (written == 0) key.interestOps(SelectionKey.OP_WRITE);   // poczekaj na wolne miejsce, nie kręć się w pętli

# Linux — sprawdź limity i rzeczywiste bufory
sysctl net.ipv4.tcp_rmem net.ipv4.tcp_wmem          # 4096 131072 6291456 / 4096 16384 4194304 (lab)
ss -tmi dst 10.9.0.2                                 # skmem:(r…,rb…,t…,tb…) — rb32768 po setReceiveBufferSize(16384)` },

  { type: 'STEP_BY_STEP', heading: 'Failure Lab z planu: klient Java, który czyta wolno', ...img('ns04-05-bdp.svg', 'Wykres wyników labu w skali logarytmicznej: klient z domyślnym buforem odebrał około 2 GB w 6 sekund, klient z buforem 16 KiB około 13 MB, a wolny klient czytający 1 KiB co 50 ms tylko 158 KB w 8 sekund przy oknie zero.'),
    body:
`Lab sprawdzony w kontenerze \`eclipse-temurin:25\` (namespace'y cli/srv, \`netem delay 5ms\` w obie strony → RTT ok. 10 ms), program \`FlowLab\` z bloku „kod praktyczny”.

1. Serwer: \`ip netns exec srv java FlowLab.java server 9001 &\` — wysyła bloki po 64 KiB przez 6 s i raportuje każde \`write()\` dłuższe niż 200 ms.
2. Przechwyt: \`ip netns exec cli tcpdump -ni vA -w zw.pcap tcp port 9001 &\`.
3. Wolny klient: \`ip netns exec cli java FlowLab.java client 10.9.0.2 9001 slow\` (bufor 16 KiB, 1 KiB co 50 ms).
4. Po ok. 4 s: \`ss -tn\` w cli (Recv-Q klienta rośnie) i \`ss -tni\` w srv (Send-Q serwera, \`rwnd_limited\`).
5. Wynik z labu: serwer — \`write() czekał 4692 ms\`, w 6 s przekazał do gniazda tylko 384 KB; klient odebrał 158 KB w 8 s; 26 segmentów z \`win 0\`; serwer \`rwnd_limited 99,4%\`.
6. Wireshark: \`tcp.analysis.zero_window\`, \`tcp.analysis.zero_window_probe\`, \`tcp.analysis.window_update\`, \`tcp.analysis.window_full\` (nadawca wypełnił ogłoszone okno). Statistics → TCP Stream Graphs → Window Scaling pokaże okno spadające do zera.
7. Porównanie przepustowości (ten sam RTT 10 ms, klient czyta ile się da): tryb \`fast16\` (bufor 16 KiB) — **13 248 KB w 6,2 s**; tryb \`fast\` (autotuning) — **2 064 256 KB w 6,0 s**. Różnica ok. 155× wynika wyłącznie z okna.
8. Wnioski: (a) zero window = problem konsumenta, nie sieci; (b) wątek serwera Javy zablokowany na \`write()\` to zasób zajęty przez wolnego klienta; (c) nie ustawiaj małych buforów — ograniczysz przepustowość na łączach z dużym RTT.` },

  { type: 'NOTE', heading: 'BDP: matematyka wydajności transferu', ...img('ns04-05-budget.svg', 'Tabela BDP: 100 Mb/s przy 10 ms to około 122 KiB, 1 Gb/s przy 10 ms około 1,19 MiB, 1 Gb/s przy 80 ms około 9,5 MiB; okno 64 KiB bez skalowania ogranicza połączenie do około 52 Mb/s przy 10 ms i 6,5 Mb/s przy 80 ms.'),
    body:
`- **BDP = przepustowość × RTT**. 1 Gb/s × 10 ms = ${fmtB(bdpBytes(1000, 10))}; 1 Gb/s × 80 ms (Europa–USA) = ${fmtB(bdpBytes(1000, 80))}; 10 Gb/s × 1 ms (w DC) = ${fmtB(bdpBytes(10000, 1))}.
- **Maks. przepustowość jednego połączenia ≈ okno / RTT**. Okno 64 KiB (bez skalowania): przy 10 ms ok. ${f1(maxMbps(65535, 10))} Mb/s, przy 80 ms ok. ${f1(maxMbps(65535, 80))} Mb/s. Okno 4 MiB przy 80 ms: ok. ${f1(maxMbps(4194304, 80))} Mb/s.
- **Skalowanie okna**: by ogłosić 9,5 MiB, potrzeba wscale co najmniej ${minWscale(bdpBytes(1000, 80))} (65 535 × 2^${minWscale(bdpBytes(1000, 80))} ≥ BDP). Pole Window 502 przy wscale 7 = ${scaled(502, 7)} B.
- Dlatego **kopiowanie danych między kontynentami** (backup, replikacja bazy, pobieranie artefaktów) bywa wolne, choć łącze ma 1 Gb/s: ogranicza okno (bufory), nie pasmo. Pomaga: większe bufory (tcp_rmem/wmem), wiele równoległych połączeń, protokoły z większym oknem.
- **Wolny konsument** ogranicza bardziej niż sieć: w labie 20 KB/s odczytu = 20 KB/s transferu, niezależnie od 2 GB możliwych.
- \`ss -ti\` pokazuje przyczynę ograniczenia: \`rwnd_limited\` (okno odbiorcy), \`sndbuf_limited\` (bufor nadawczy), \`cwnd\` i \`busy\` (lekcja 06).` },

  { type: 'CODE_PRACTICAL', heading: 'FlowLab: zero window, zablokowany write() i wpływ bufora (przetestowany)', body:
`Jeden plik, dwa tryby. Serwer mierzy, jak długo blokuje się każde \`write()\` — to bezpośredni pomiar backpressure TCP w Javie. Klient w trybie \`slow\` symuluje aplikację, która wolno przetwarza dane (np. zapisuje każdy rekord do wolnej bazy), \`fast16\` — szybki odczyt z małym buforem, \`fast\` — szybki odczyt z autotuningiem.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Kontrola przepływu w pracy developera i obrońcy', body:
`**Jako Java developer:**
- **Streaming do wolnych klientów** (pobieranie plików, Server-Sent Events, eksport CSV): w modelu „wątek na żądanie” (Tomcat) wątek stoi na \`write()\` tak długo, jak klient nie czyta. Setki wolnych klientów (urządzenia mobilne) = wyczerpana pula wątków. Rozwiązania: limity czasu zapisu, asynchroniczne I/O (WebFlux/Netty z backpressure), wirtualne wątki (tanie blokowanie), CDN dla plików.
- **Kafka, bazy, kolejki**: konsument, który przetwarza wolniej, niż broker wysyła, w końcu ogłasza zero window — w metrykach widać lag, a na brokerze rosnące Send-Q. Parametry \`receive.buffer.bytes\`/\`send.buffer.bytes\` (konsument Kafki: domyślnie 64 KB; -1 = ustawienia systemu) mają znaczenie przy replikacji między regionami.
- **Netty**: \`Channel.isWritable()\` i \`WRITE_BUFFER_WATER_MARK\` — przestań zapisywać, gdy bufor przekroczy górny próg; to jawne backpressure zamiast zapełniania pamięci.
- **Transfery między regionami** (S3, replikacja, backup): wolne mimo dużego pasma? Policz BDP i sprawdź okno w \`ss -ti\` / Wiresharku.

**Jako obrońca:**
- **Slow read DoS** (np. narzędzia typu slowhttptest) — atakujący pobiera odpowiedź bardzo wolno, ogłaszając małe okno, i trzyma zasoby serwera (wątki, pamięć, gniazda). Obrona: timeouty zapisu i minimalna szybkość transferu (np. \`send_timeout\` w Nginx, limity w load balancerze/WAF), limit połączeń na IP, ograniczenie czasu trwania żądania.
- **Wskaźniki**: wiele połączeń z dużym Send-Q i oknem bliskim zera od tych samych adresów; w przechwycie seria \`win 0\` / sond okna.` },

  { type: 'PITFALL', heading: 'Częste błędy', body:
`- **„Zero window = problem sieci”** — to sygnał od aplikacji odbiorcy, że nie czyta (lub czyta za wolno). Szukaj w kodzie konsumenta.
- **Ustawianie małego SO_RCVBUF/SO_SNDBUF „żeby oszczędzić pamięć”** — wyłącza autotuning i obcina przepustowość na łączach z dużym RTT (w labie 155×).
- **Ustawianie bufora po \`connect()\`** — skalowanie okna jest już wynegocjowane; większy bufor nie zwiększy okna ponad to, co pozwala wscale.
- **Middlebox usuwający opcję Window Scale** — okno zostaje ograniczone do 64 KiB, transfer jest „dziwnie wolny” na długich trasach.
- **Mylenie rwnd i cwnd** — rwnd ogranicza odbiorca (bufor), cwnd — sieć (przeciążenie). W \`ss -ti\`: \`rwnd_limited\` vs ograniczenie przez \`cwnd\`.
- **Brak timeoutu zapisu** — wątek wysyłający do martwego lub wolnego klienta czeka bez końca; Java nie ma timeoutu na \`write()\` w blokującym API gniazd — potrzebny osobny mechanizm (asynchroniczność, zamknięcie gniazda z zewnątrz, limity serwera). Tomcat ma własny: przerywa zapis, gdy klient przez \`connection-timeout\` nie odbierze ani bajtu.
- **Duże bufory „na zapas” wszędzie** — tysiące połączeń × MiB bufora to gigabajty RAM; lepiej autotuning z sensownymi górnymi limitami.
- **Interpretacja pola Window bez wscale** — „win 502” to 64 256 B przy wscale 7; Wireshark przelicza tylko, jeśli widział handshake.` },

  { type: 'CODE_WRONG', heading: 'Źle: eksport dla wolnych klientów na wątkach puli Tomcata', body:
`Każdy klient pobierający duży eksport zajmuje wątek puli na cały czas transferu. Gdy klient czyta powoli (słaby internet, celowy slow read), \`write()\` blokuje się na zero window, a pula 200 wątków kończy się po 200 takich klientach.`,
    code:
`@GetMapping("/export")
public void export(HttpServletResponse resp) throws IOException {
    resp.setContentType("text/csv");
    OutputStream out = resp.getOutputStream();
    for (Order o : orderRepository.findAll()) {          // dodatkowo: wszystko do pamięci
        out.write(toCsv(o));                              // blokuje się na wolnym kliencie (zero window)
    }
}
// Tomcat przerwie zapis dopiero, gdy klient przez server.tomcat.connection-timeout (domyślnie 60 s) nic nie odbierze;
// kto odbiera choć trochę, zajmuje wątek dalej. Brak też limitu połączeń na klienta
// skutek: wątki http-nio-…-exec stoją w NioEndpoint$NioSocketWrapper.doWrite, nowe żądania czekają na wolny wątek` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: strumień z backpressure i limitami', body:
`WebFlux/Netty zapisuje tylko wtedy, gdy kanał jest zapisywalny (\`isWritable\`) — wolny klient spowalnia produkcję danych, ale nie blokuje wątków. Do tego limit czasu i stronicowanie z bazy.`,
    code:
`@GetMapping(value = "/export", produces = "text/csv")
public Flux<DataBuffer> export(DataBufferFactory bf) {
    return orderRepository.streamAll()                      // reaktywne źródło (R2DBC) — pobiera tyle, ile zażąda subskrybent
            .map(o -> bf.wrap(toCsv(o)))
            .limitRate(256)                                  // backpressure: porcje po 256 elementów
            .timeout(Duration.ofSeconds(30));                // brak postępu przez 30 s → przerwij (slow read)
}

// Netty/Reactor Netty: domyślne znaczniki wodne bufora zapisu
// .option(ChannelOption.WRITE_BUFFER_WATER_MARK, new WriteBufferWaterMark(32 * 1024, 64 * 1024))
// Na brzegu (Nginx/LB): send_timeout 30s; limit_conn per IP; maksymalny czas żądania
// Alternatywa przy wątkach blokujących: wirtualne wątki (Java 21+) — zablokowany write() nie zajmuje wątku platformy` },

  { type: 'WHEN_TO_USE', heading: 'Kiedy stroić okna i bufory', body:
`- **Zostaw autotuning** w zdecydowanej większości aplikacji — nie ustawiaj SO_RCVBUF/SO_SNDBUF.
- **Zwiększ górne limity tcp_rmem/tcp_wmem** na hostach przesyłających duże dane po długich trasach (replikacja międzyregionalna, backup), gdy BDP przekracza domyślne maksimum (np. 10 Gb/s × 50 ms ≈ 60 MiB).
- **Ustaw bufory jawnie** tylko z powodem: dedykowany transfer z pomiarem BDP, ograniczenie pamięci przy setkach tysięcy połączeń (np. broker WebSocket) — świadomie, z testem przepustowości.
- **Rozwiązuj wolnych konsumentów w aplikacji**: asynchroniczność, kolejki, batchowanie zapisu do bazy, skalowanie konsumentów — a nie przez bufory.
- **Diagnozuj**: zero window → konsument; \`rwnd_limited\` przy szybkim konsumencie → za małe bufory/wscale; ograniczenie przez cwnd → sieć/przeciążenie (lekcja 06).
- **Bezpieczeństwo**: timeouty zapisu, minimalna szybkość, limity połączeń — zawsze na publicznych endpointach streamingowych.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- **Okno odbiorcze (rwnd)** = wolne miejsce w buforze odbiorcy, ogłaszane w każdym ACK; nadawca nie przekracza go (przesuwne okno). Okno efektywne = min(rwnd, cwnd).
- Pole Window ma 16 bitów; **Window Scale** (RFC 7323, 0–14, negocjowane w SYN) mnoży je przez 2^wscale.
- **Zero window** → nadawca wstrzymuje dane i wysyła sondy; po odczycie przez aplikację przychodzi **window update**. W labie: 26 × win 0, \`write()\` serwera zablokowany 4,7 s, \`rwnd_limited 99,4%\`.
- **BDP = przepustowość × RTT**; maks. przepustowość ≈ okno / RTT. Bufor 16 KiB vs autotuning: 13 MB vs 2 GB w 6 s przy RTT 10 ms.
- Linux autotuning (\`tcp_rmem\`, \`tcp_wmem\`); **ręczne SO_RCVBUF wyłącza autotuning**, jądro podwaja podaną wartość; ustawiaj przed \`connect()\`/\`bind()\`.
- Wolny konsument blokuje wątki nadawcy (Tomcat) — używaj backpressure (WebFlux/Netty), wirtualnych wątków, timeoutów i limitów; **slow read** to znany wektor DoS.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const [mb, rtt] of [[100, 10], [1000, 10], [1000, 80], [10000, 1], [50, 300]]) {
  ex(`Policz BDP dla łącza ${mb >= 1000 ? `${mb / 1000} Gb/s` : `${mb} Mb/s`} i RTT ${rtt} ms. Jakie najmniejsze wscale pozwoli ogłosić takie okno?`, 'BDP = (b/s ÷ 8) × RTT; 65 535 × 2^wscale ≥ BDP.', `BDP = ${fmtB(bdpBytes(mb, rtt))} (${Math.round(bdpBytes(mb, rtt))} B); wscale ≥ ${minWscale(bdpBytes(mb, rtt))}.`);
}
for (const [w, rtt] of [[65535, 10], [65535, 80], [4194304, 80], [32768, 10]]) {
  ex(`Okno ${fmtB(w)}, RTT ${rtt} ms, łącze dużo szybsze. Jaka jest maksymalna przepustowość jednego połączenia?`, 'okno / RTT.', `≈ ${f1(maxMbps(w, rtt))} Mb/s (${f1(maxMbps(w, rtt) / 8)} MB/s).`);
}
for (const [field, ws] of [[502, 7], [1161, 7], [65535, 0], [2048, 10]]) {
  ex(`Pole Window = ${field}, uzgodnione wscale = ${ws}. Jakie jest rzeczywiste okno?`, 'Window × 2^wscale.', `${field} × 2^${ws} = ${scaled(field, ws)} B (${fmtB(scaled(field, ws))}).`);
}
const more = [
  ['Wykonaj Failure Lab z planu: klient Java czytający wolno; zbierz przechwyt z ZeroWindow, stan ss po obu stronach i czas blokady write() serwera; porównaj przepustowość z buforem 16 KiB i domyślnym.', 'FlowLab slow / fast16 / fast.', 'Wynik referencyjny (RTT 10 ms): slow — 26 segmentów z win 0, klient Recv-Q 27 728 B, serwer Send-Q 162 176 B i rwnd_limited 3212 ms (99,4%), write() czekał 4692 ms, klient odebrał 158 KB w 8 s. fast16 — 13 248 KB w 6,2 s (wscale klienta 0, bufor 32 KiB po podwojeniu); fast — 2 064 256 KB w 6,0 s (bufor do 6 MiB). Wnioski: zero window to wolny konsument; mały bufor ogranicza przepustowość ~155×.'],
  ['Replikacja bazy między Frankfurtem a Wirginią (RTT 90 ms) osiąga 45 Mb/s przy łączu 1 Gb/s i zerowych stratach. Co sprawdzisz i jak przyspieszysz transfer?', 'BDP, okno, bufory, wscale.', `BDP = 1 Gb/s × 90 ms ≈ ${fmtB(bdpBytes(1000, 90))}. 45 Mb/s × 90 ms ≈ 506 KB — tyle wynosi efektywne okno. Sprawdź: ss -ti (rwnd_limited, sndbuf_limited, wscale), tcp_rmem/tcp_wmem po obu stronach (maksimum < BDP?), czy aplikacja nie ustawia małych buforów, czy middlebox nie usuwa wscale. Przyspieszenie: zwiększ maksima tcp_rmem/tcp_wmem do ≥ 12–16 MiB, usuń ręczne SO_RCVBUF, kilka równoległych strumieni, kompresja danych.`],
  ['Dlaczego setReceiveBufferSize wywołane po connect() może nie dać efektu dla dużych okien?', 'wscale w SYN.', 'Mnożnik okna (wscale) jest ustalany w SYN na podstawie rozmiaru bufora w momencie nawiązywania połączenia i nie może się zmienić. Jeśli przy connect() bufor był mały (np. wscale 0 lub 2), ogłaszane okno pozostaje ograniczone do 65 535 × 2^wscale, nawet gdy później bufor powiększysz. Dla ServerSocket ustaw bufor przed bind(), bo przyjmowane gniazda go dziedziczą.'],
  ['Serwis Spring MVC z eksportem plików przestaje odpowiadać w godzinach szczytu; thread dump pokazuje setki wątków w NioEndpoint$NioSocketWrapper.doWrite. Co się dzieje?', 'Zero window, blokujący write, pula wątków.', 'Wątki Tomcata zapisują odpowiedzi do klientów, którzy odbierają wolno (mobilni, przeciążeni lub celowy slow read): okno klienta spada do zera, bufor nadawczy się zapełnia, write() blokuje wątek. Pula (domyślnie 200 wątków) jest zajęta przez transfery, więc nowe żądania czekają. Tomcat przerwie zapis (ClientAbortException z SocketTimeoutException) dopiero wtedy, gdy klient przez connection-timeout, domyślnie 60 s, nie odbierze nic; wolny, ale czytający klient trzyma wątek dalej. Działania: przenieść eksport na asynchroniczny stos (WebFlux) lub wirtualne wątki, generować plik do magazynu obiektów i dawać link (CDN), timeouty zapisu i limity na LB, osobna pula dla eksportu.'],
  ['Jak w Wiresharku odróżnisz problem wolnego odbiorcy od problemu sieci przy wolnym transferze?', 'zero_window, window_full vs retransmisje.', 'Wolny odbiorca: tcp.analysis.zero_window, window_full (nadawca wysłał całe ogłoszone okno i czeka), window_update po odczytach, brak retransmisji; wykres Window Scaling pokazuje okno przy zerze. Sieć: retransmisje, duplikaty ACK, rosnące RTT, okno odbiorcy duże i niewykorzystane (bytes in flight < rwnd), ograniczenie przez cwnd (lekcja 06).'],
  ['Opisz atak slow read i trzy techniczne środki obrony na poziomie serwera/LB.', 'Małe okno, długie trzymanie zasobów.', 'Atakujący otwiera wiele połączeń, wysyła poprawne żądania o duże zasoby i odbiera odpowiedzi bardzo wolno, ogłaszając małe lub zerowe okno; serwer trzyma wątki, bufory i gniazda. Obrona: timeout zapisu i minimalna szybkość transferu (Nginx send_timeout, min data rate w LB), limit jednoczesnych połączeń na IP (limit_conn), maksymalny czas trwania żądania i ograniczenie rozmiaru odpowiedzi; architektonicznie — serwer zdarzeniowy (Nginx, Netty) przed aplikacją, który buforuje odpowiedzi.'],
  ['Dlaczego Linux pokazuje rb32768, skoro aplikacja ustawiła setReceiveBufferSize(16384)?', 'Podwajanie na narzut.', 'Linux podwaja wartość SO_RCVBUF podaną przez aplikację, rezerwując część na struktury wewnętrzne (narzut sk_buff); okno ogłaszane jest mniejsze niż cały bufor. Dlatego ss -m pokazuje rb32768, a getReceiveBufferSize() w Javie zwraca 16384, bo Java na Linuksie dzieli odczytaną wartość przez dwa. Jednocześnie ustawienie wyłączyło autotuning dla tego gniazda.'],
  ['Czym jest Silly Window Syndrome i jak zapobiegają mu odbiorca i nadawca?', 'Clark, Nagle.', 'Gdy odbiorca czyta po kilka bajtów i od razu ogłasza tak małe okno, a nadawca od razu wypełnia je malutkim segmentem, łącze zalewają segmenty z 40 B nagłówków i kilkoma bajtami danych. Odbiorca (Clark): nie ogłasza okna, dopóki nie zwolni się co najmniej min(MSS, połowa bufora). Nadawca (Nagle, lekcja 08): wstrzymuje małe segmenty, dopóki są niepotwierdzone dane, i wysyła pełny MSS, gdy okno pozwala.'],
  ['Jak Netty realizuje backpressure przy zapisie i co się stanie, jeśli je zignorujesz?', 'isWritable, water mark.', 'Kanał ma bufor wychodzący z progami WRITE_BUFFER_WATER_MARK (np. 32/64 KiB); po przekroczeniu górnego isWritable() zwraca false i wywoływane jest channelWritabilityChanged — handler powinien przestać produkować dane, aż kanał znów będzie zapisywalny. Jeśli zignorujesz, writeAndFlush kolejkuje dane w pamięci bez końca — przy wolnym kliencie rośnie zużycie pamięci (direct buffers) aż do OutOfMemoryError.'],
  ['Konsument Kafki w innym regionie (RTT 70 ms) ma rosnący lag, choć CPU jest niskie, a broker ma zapas. Jakie parametry sieciowe sprawdzisz?', 'receive.buffer.bytes, BDP, fetch.', 'Domyślny receive.buffer.bytes konsumenta (64 KB) ogranicza okno: 64 KiB / 70 ms ≈ 7,5 Mb/s na połączenie. Ustaw receive.buffer.bytes=-1 (autotuning systemu) lub większą wartość, zwiększ fetch.max.bytes/max.partition.fetch.bytes, sprawdź ss -ti na połączeniach do brokerów (rwnd_limited), ewentualnie więcej konsumentów/partycji. Po stronie brokera — socket.send.buffer.bytes.'],
  ['Dlaczego zero window nie zrywa połączenia, nawet jeśli trwa minutami? Kiedy połączenie zostanie zerwane?', 'Persist timer, sondy.', 'Przy zerowym oknie nadawca wysyła sondy okna z rosnącymi odstępami (persist timer, backoff); odbiorca odpowiada ACK z oknem 0 — połączenie żyje. Zerwanie nastąpi, gdy sondy przestaną dostawać odpowiedzi (odbiorca zniknął) — po wyczerpaniu tcp_retries2 lub szybciej przy TCP_USER_TIMEOUT. Dlatego wolny, ale żywy klient może trzymać połączenie bez końca — potrzebne są limity aplikacyjne.'],
  ['Policz, ile pamięci jądra mogą zająć bufory przy 50 000 połączeń WebSocket, jeśli autotuning pozwala na 6 MiB odbioru i 4 MiB wysyłki na gniazdo w najgorszym przypadku. Co z tego wynika?', 'Mnożenie, limity tcp_mem.', '50 000 × (6 + 4) MiB = 500 000 MiB ≈ 488 GiB — w praktyce nieosiągalne; ogranicza to globalny limit net.ipv4.tcp_mem (presja pamięci zmniejsza bufory). Wniosek: dla wielu małych, długich połączeń (WebSocket, MQTT) rozważ mniejsze maksima tcp_rmem/tcp_wmem lub jawne, małe bufory, i monitoruj sockstat (TCP mem) — przy jednoczesnej świadomości, że ograniczasz przepustowość pojedynczego połączenia.'],
  ['Na podstawie ss -ti serwera z labu: „wscale:0,7 rtt:46.438/8.036 cwnd:27 rwnd_limited:3212ms(99.4%) notsent:162176”. Zinterpretuj każde pole.', 'Kierunki wscale, rtt, ograniczenia.', 'wscale:0,7 — klient ogłosił wscale 0 (mały bufor 16 KiB, okno maks. 65 535 B), serwer 7; rtt 46,4 ms przy minrtt 10,2 ms — opóźnienie urosło przez sondy/kolejkowanie przy zero window; cwnd:27 — sieć pozwalałaby na 27 segmentów w locie; rwnd_limited 99,4% — przez prawie cały czas ograniczało okno odbiorcy; notsent:162176 — tyle bajtów aplikacja zapisała, a jądro jeszcze nie wysłało (czekają na okno).'],
  ['Wyjaśnij związek okna TCP z backpressure w Reactive Streams (request(n)).', 'Ten sam wzorzec na różnych warstwach.', 'Oba mechanizmy pozwalają konsumentowi sygnalizować producentowi, ile danych może przyjąć: TCP — oknem w bajtach w każdym ACK; Reactive Streams — Subscription.request(n) w elementach. W Reactor Netty są połączone: gdy subskrybent nie żąda kolejnych elementów, Netty przestaje czytać z gniazda (autoRead=false), bufor odbiorczy się zapełnia i TCP ogłasza zero window — backpressure propaguje się aż do nadawcy w drugiej aplikacji.'],
  ['Czym różni się rwnd od cwnd i jak w ss -ti rozpoznasz, które z nich ogranicza transfer?', 'Odbiorca vs sieć.', 'rwnd (okno odbiorcze) ogłasza odbiorca — wolne miejsce w jego buforze; cwnd (okno przeciążenia) wylicza nadawca na podstawie sygnałów z sieci (straty, ECN, RTT). Nadawca wysyła min(rwnd, cwnd). W ss -ti: rwnd_limited:Xms(Y%) — ograniczał odbiorca; sndbuf_limited — za mały bufor nadawczy (aplikacja zapisuje za mało lub bufor mały); brak tych pól przy busy ≈ czasie transferu i cwnd małym przy stratach — ogranicza sieć (lekcja 06).'],
  ['Dlaczego wirtualne wątki (Java 21+) łagodzą problem wolnych klientów w serwerze blokującym, ale go nie usuwają?', 'Tani wątek vs zasoby połączenia.', 'Zablokowany write() na wirtualnym wątku nie zajmuje wątku platformy — wątek nośny wraca do puli, więc tysiące wolnych klientów nie blokują obsługi innych żądań. Każde połączenie nadal zajmuje jednak gniazdo, bufory jądra, pamięć sterty (stos wirtualnego wątku, obiekty odpowiedzi) i limity serwera (max-connections). Przy ataku slow read nadal potrzebne są timeouty, minimalna szybkość i limity połączeń.'],
  ['Jakie filtry Wiresharka pozwolą szybko policzyć epizody zero window i sondy okna w przechwycie z produkcji?', 'tcp.analysis.*', 'tcp.analysis.zero_window (segmenty ogłaszające okno 0), tcp.analysis.zero_window_probe (sondy nadawcy), tcp.analysis.zero_window_probe_ack (odpowiedzi), tcp.analysis.window_update, tcp.analysis.window_full. Statistics → Conversations z filtrem pokazuje, których połączeń dotyczy; Expert Information grupuje zdarzenia; kolumna tcp.window_size (przeliczone) pokazuje okno w bajtach.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
