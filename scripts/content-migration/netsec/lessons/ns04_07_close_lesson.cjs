// Generuje lekcje _ns_04_tcp_udp_quic/07_ConnectionTeardownTimeWaitCloseWait.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_07_close_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/07_ConnectionTeardownTimeWaitCloseWait.json
// CloseLab przetestowany w Dockerze: leak → 200 CLOSE-WAIT / 200 FIN-WAIT-2; fixed → 200 TIME-WAIT na serwerze; linger → RST, brak stanow.
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const buildQuiz = require('./ns04_07_close_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_07_CloseLab.java.txt'), 'utf8').trim();

const theory = [
  { type: 'INTRO', heading: 'Połączenie trzeba umieć zakończyć', ...img('ns04-07-states.svg', 'Sekwencja zamknięcia: strona A wysyła FIN i przechodzi do FIN_WAIT_1, po ACK do FIN_WAIT_2; strona B po otrzymaniu FIN jest w CLOSE_WAIT, aż aplikacja wywoła close i wyśle FIN (LAST_ACK); A potwierdza i przechodzi do TIME_WAIT na 60 sekund. TIME_WAIT ma strona zamykająca pierwsza, CLOSE_WAIT strona, która dostała FIN.'),
    body:
`Otwarcie połączenia to trzy segmenty. Zamknięcie — zwykle cztery, bo **każdy kierunek zamyka się osobno**: strona, która skończyła wysyłać, wysyła **FIN**, a druga potwierdza i zamyka swój kierunek, kiedy sama skończy. Po drodze pojawiają się stany, które znasz z \`ss\` i z incydentów: **TIME_WAIT** i **CLOSE_WAIT**.

To jedna z najbardziej praktycznych lekcji dla Java developera. Tysiące połączeń w **CLOSE_WAIT** to niemal zawsze **błąd w Twoim kodzie**: druga strona już się rozłączyła, a aplikacja nie wywołała \`close()\` — gniazda, deskryptory i pamięć wyciekają, aż do „Too many open files”. Tysiące połączeń w **TIME_WAIT** to zwykle skutek zamykania połączeń po każdym żądaniu (brak keep-alive). Do tego **RST**: twarde przerwanie, które w Javie widać jako „Connection reset”.

Wszystko sprawdziliśmy w labie: 200 żądań do serwera, który zamyka połączenie po odpowiedzi. Klient bez \`close()\` → **200 × CLOSE-WAIT** u klienta i **200 × FIN-WAIT-2** na serwerze. Klient z try-with-resources → **0** u klienta i **200 × TIME-WAIT** na serwerze (to serwer zamykał pierwszy). Klient z \`SO_LINGER(0)\` → **RST**, zero stanów po obu stronach.

W tej lekcji: czterofazowe zamknięcie i **half-close**, **RST** i jego przyczyny, **TIME_WAIT** — po co istnieje i kto go ma, **CLOSE_WAIT** jako wyciek zasobów, \`SO_LINGER(0)\`, nadmiar TIME_WAIT przy braku keep-alive oraz **Debug Lab z planu**. Cele: Network+ N10-009 (TCP, rozwiązywanie problemów), CCNA v2 (TCP — sesje), CySA+ (analiza stanów połączeń).` },

  { type: 'DEFINITION', heading: 'Słownik zamykania połączeń', body:
`- **FIN** — „skończyłem wysyłać”; zużywa jeden numer sekwencyjny, druga strona potwierdza go ACK. Po otrzymaniu FIN \`read()\` w Javie zwraca **-1** (EOF).
- **Zamknięcie aktywne** — strona, która pierwsza wysyła FIN (wywołała \`close()\`): FIN_WAIT_1 → FIN_WAIT_2 → **TIME_WAIT** → CLOSED.
- **Zamknięcie pasywne** — strona, która dostała FIN: **CLOSE_WAIT** (czeka, aż aplikacja wywoła \`close()\`) → LAST_ACK → CLOSED.
- **Half-close** — jeden kierunek zamknięty, drugi otwarty: \`socket.shutdownOutput()\` wysyła FIN, ale nadal można czytać.
- **TIME_WAIT** — stan strony zamykającej aktywnie przez **2×MSL**; w Linuksie stałe **60 s**. Cele: (1) móc powtórzyć ostatni ACK, gdyby zginął, (2) przeczekać spóźnione segmenty starego połączenia, zanim ta sama krotka zostanie użyta ponownie.
- **CLOSE_WAIT** — druga strona zamknęła, nasza aplikacja jeszcze nie. Trwa **bez limitu czasu** — jądro czeka na aplikację.
- **FIN_WAIT_2** — wysłaliśmy FIN i dostaliśmy ACK, czekamy na FIN drugiej strony; dla gniazd, które aplikacja już zamknęła (osierocone), Linux kończy go po \`tcp_fin_timeout\` (domyślnie 60 s).
- **LAST_ACK** — strona pasywna wysłała własny FIN i czeka na ostatni ACK.
- **RST (reset)** — natychmiastowe przerwanie bez uzgadniania: odpowiedź na segment do nieistniejącego połączenia, \`close()\` z nieprzeczytanymi danymi w buforze, \`SO_LINGER(0)\`, timeout bezczynności load balancera/firewalla, wysłanie danych do procesu po restarcie. Odbiorca RST porzuca stan od razu (bez TIME_WAIT).
- **SO_LINGER** — opcja gniazda: \`setSoLinger(true, 0)\` sprawia, że \`close()\` wysyła RST i porzuca niewysłane dane; \`setSoLinger(true, n)\` każe \`close()\` czekać do n s na wysłanie danych.
- **Gniazdo osierocone (orphan)** — zamknięte przez aplikację, ale jeszcze obsługiwane przez jądro (FIN_WAIT, LAST_ACK, TIME_WAIT).` },

  { type: 'ANALOGY', heading: 'Kończenie rozmowy telefonicznej', body:
`Rozmowa (połączenie) ma dwa kierunki: Ty mówisz, rozmówca mówi.
- „To wszystko z mojej strony” (**FIN**). Rozmówca: „Rozumiem” (**ACK**) — ale może jeszcze coś dopowiedzieć (**half-close**). Gdy skończy: „Ja też kończę” (**FIN**), Ty: „Dobrze, pa” (**ACK**).
- Po ostatnim „pa” jeszcze chwilę trzymasz słuchawkę przy uchu (**TIME_WAIT**) — jeśli rozmówca nie usłyszał Twojego „pa” i powtórzy „ja też kończę”, możesz odpowiedzieć ponownie. Trzyma słuchawkę ten, kto **pierwszy** powiedział „to wszystko”.
- **CLOSE_WAIT** to sytuacja, w której rozmówca dawno się pożegnał, a Ty nadal siedzisz z otwartą linią, bo zapomniałeś odłożyć słuchawkę. Linia jest zajęta, rachunek rośnie — i nikt poza Tobą tego nie naprawi.
- **RST** to rzucenie słuchawką w pół zdania: rozmowa kończy się od razu, bez pożegnań, a to, co jeszcze miało być powiedziane, przepada.
- **Load balancer z idle timeout** to centrala, która po kilku minutach ciszy po cichu rozłącza linię — następne Twoje „halo” trafia w pustkę albo w komunikat „połączenie przerwane” (RST).` },

  { type: 'VISUAL_EXAMPLE', heading: 'Trzy sposoby zamknięcia — wynik z labu', ...img('ns04-07-lab.svg', 'Wyniki labu dla 200 żądań: wariant bez zamykania gniazd daje 200 połączeń CLOSE-WAIT u klienta i 200 FIN-WAIT-2 na serwerze; wariant z try-with-resources nie zostawia nic u klienta, a serwer ma 200 TIME-WAIT; wariant z SO_LINGER 0 wysyła RST i nie zostawia stanów po żadnej stronie.'),
    body:
`Serwer \`python3 -m http.server\` (HTTP/1.0) zamyka połączenie zaraz po wysłaniu odpowiedzi — jest stroną **aktywną**. Klient \`CloseLab\` wykonuje 200 żądań w trzech wariantach; po 5 s liczymy stany \`ss -tan\` po obu stronach oraz flagi pierwszego połączenia z przechwytu.`,
    code:
`wariant  | klient (ss -tan)  | serwer (ss -tan)  | flagi pierwszego połączenia
---------+-------------------+-------------------+-------------------------------------------
leak     | 200 CLOSE-WAIT    | 200 FIN-WAIT-2    | S  S.  .  P.  .  P.  .  P.  .  F.         (klient nie odpowiada FIN)
fixed    | —                 | 200 TIME-WAIT     | S  S.  .  P.  .  P.  .  P.  .  F.  F.  .  (czyste zamknięcie)
linger   | —                 | —                 | S  S.  .  P.  .  P.  .  P.  .  F.  R.     (RST zamiast FIN)

Wnioski:
- CLOSE-WAIT jest po stronie, która NIE wywołała close() — tu klient (wyciek w kodzie).
- Serwer w FIN-WAIT-2 czeka na FIN klienta; osierocone gniazda Linux sprząta po tcp_fin_timeout (60 s).
- TIME-WAIT trafił do serwera, bo to on zamykał pierwszy (HTTP/1.0 bez keep-alive).
- RST od klienta kasuje stan serwera natychmiast — bez TIME-WAIT, ale też bez gwarancji dostarczenia danych.` },

  { type: 'CODE_BASIC', heading: 'Zamykanie w Javie: try-with-resources i half-close', ...img('ns04-07-half-close.svg', 'Half-close: klient wysyła żądanie i wywołuje shutdownOutput, co wysyła FIN; serwer czyta do końca danych, przetwarza i wysyła odpowiedź, po czym zamyka; klient czyta odpowiedź do końca i zamyka gniazdo. close zamyka oba kierunki, shutdownOutput tylko wysyłanie.'),
    body:
`Każdy zasób sieciowy zamykaj w \`try-with-resources\` — także obiekty klientów HTTP, które „trzymają” połączenie (odpowiedzi, strumienie, encje). Half-close przydaje się w prostych protokołach „wyślij wszystko, potem czytaj”.`,
    code:
`// 1. Gniazdo: close() zawsze, także po wyjątku
try (Socket s = new Socket()) {
    s.connect(addr, 2000);
    s.setSoTimeout(5000);
    s.getOutputStream().write(request);
    s.shutdownOutput();                              // FIN: „koniec żądania”, ale czytamy dalej (half-close)
    byte[] response = s.getInputStream().readAllBytes();   // do EOF (-1) = FIN serwera
}

// 2. java.net.http — strumień odpowiedzi trzeba zamknąć (inaczej połączenie nie wróci do puli)
HttpResponse<InputStream> resp = client.send(req, BodyHandlers.ofInputStream());
try (InputStream body = resp.body()) {
    process(body);
}

// 3. Apache HttpClient 5 / OkHttp — zamykaj odpowiedź
try (CloseableHttpResponse r = httpClient.execute(get)) { EntityUtils.consume(r.getEntity()); }
try (Response r = okHttp.newCall(request).execute()) { return r.body().string(); }` },

  { type: 'STEP_BY_STEP', heading: 'Debug Lab z planu: serwis z tysiącami CLOSE_WAIT', ...img('ns04-07-diagnosis.svg', 'Tabela diagnozy: dużo TIME_WAIT dotyczy strony zamykającej pierwsza i zwykle oznacza brak keep-alive; rosnące CLOSE_WAIT to wyciek w naszej aplikacji; dużo FIN_WAIT_2 oznacza wyciek po drugiej stronie; LAST_ACK — utrata pakietów; RST zamiast FIN — przerwanie połączenia, w Javie Connection reset.'),
    body:
`Odtwórz incydent i znajdź przyczynę tak, jak na produkcji. Lab sprawdzony w kontenerze \`eclipse-temurin:25\` (namespace'y cli/srv).

1. Serwer: \`ip netns exec srv python3 -m http.server 8080 --bind 10.9.0.2 &\` (zamyka po każdej odpowiedzi).
2. „Wadliwy serwis”: \`ip netns exec cli java -Dhold=60000 CloseLab.java leak 200 10.9.0.2 8080 &\`.
3. **Objaw**: \`ip netns exec cli ss -tan state close-wait | wc -l\` → **200** (w produkcji: rośnie z każdą godziną). Po stronie serwera: \`ss -tan state fin-wait-2\` → 200.
4. **Który proces?** \`ss -tanp state close-wait\` → kolumna \`users:(("java",pid=…,fd=…))\`; liczba deskryptorów: \`ls /proc/<pid>/fd | wc -l\`, limit: \`cat /proc/<pid>/limits | grep "open files"\`.
5. **Gdzie w kodzie?** Zrzut sterty (\`jcmd <pid> GC.heap_dump\`) i wyszukanie obiektów \`Socket\`/\`SocketImpl\` oraz ścieżki referencji (tu: statyczna lista \`leaked\`); w realnych aplikacjach — niezamknięte \`ResponseBody\`/\`InputStream\`/\`CloseableHttpResponse\`. Pomocne: OkHttp loguje „A connection to … was leaked”, Hikari — \`leakDetectionThreshold\`.
6. **Naprawa**: try-with-resources wokół odpowiedzi/gniazda (\`CloseLab fixed\`). Wynik: u klienta 0 stanów, na serwerze 200 × TIME-WAIT, które znikną po 60 s.
7. **Porównanie z RST**: \`CloseLab linger\` — klient odpowiada na FIN serwera RST-em, żadna ze stron nie ma stanów. Szybko, ale ryzykownie (utrata danych) — nie jako „naprawa” wycieku.
8. **Zapobieganie**: alert na liczbę CLOSE_WAIT per proces (node_exporter \`node_sockstat\` + skrypt / eksporter), test obciążeniowy z kontrolą deskryptorów, reguły statycznej analizy (SpotBugs/Sonar: OBL_UNSATISFIED_OBLIGATION, „resources should be closed”).` },

  { type: 'NOTE', heading: 'TIME_WAIT bez paniki: kiedy to problem, a kiedy nie', body:
`- **TIME_WAIT jest normalny** i chroni poprawność TCP. Na serwerze HTTP z keep-alive jest go mało; bez keep-alive — liczba ≈ tempo zamknięć × 60 s (np. 500 zamknięć/s → ok. 30 000 gniazd w TIME_WAIT).
- **Koszt** TIME_WAIT po stronie serwera jest niewielki (mała struktura w jądrze, port nasłuchu jest wspólny). **Po stronie klienta** każdy TIME_WAIT blokuje krotkę z portem efemerycznym → wyczerpanie portów (lekcja 01).
- **Kto ma TIME_WAIT?** Ten, kto zamyka pierwszy. HTTP/1.1 z keep-alive — zwykle klient zamyka bezczynne połączenia z puli; serwer zamyka po \`Connection: close\` lub po swoim timeoucie keep-alive.
- **Lekarstwa** w kolejności: keep-alive i pula połączeń (mniej zamknięć), \`net.ipv4.tcp_tw_reuse=1\` dla połączeń wychodzących, szerszy zakres portów. **Nie** \`tcp_tw_recycle\` (usunięty) i **nie** \`SO_LINGER(0)\` jako „sposób na TIME_WAIT”.
- **CLOSE_WAIT nie mija sam** — jądro nie ma dla niego timeoutu. Jedyne lekarstwo to \`close()\` w aplikacji (albo restart procesu, który zamknie deskryptory).
- **RST przy close() z nieprzeczytanymi danymi**: jeśli zamykasz gniazdo, a w buforze odbiorczym leżą nieprzeczytane bajty, Linux wysyła RST zamiast FIN (RFC 2525). Druga strona może wtedy stracić część odpowiedzi — czytaj do końca lub świadomie przerywaj.
- **Load balancery**: AWS ALB zamyka bezczynne połączenia po 60 s (domyślnie), NLB po 350 s bez powiadomienia — kolejny pakiet klienta dostaje RST. Klient Javy widzi „Connection reset” przy pierwszym żądaniu po przerwie (lekcja 08).` },

  { type: 'CODE_PRACTICAL', heading: 'CloseLab: wyciek, poprawka i RST (przetestowany)', body:
`Trzy warianty klienta w jednym pliku. Wariant \`leak\` symuluje typowy wyciek — referencja do gniazda trafia do kolekcji (cache, mapa sesji, lista „do sprzątnięcia później”) i nikt nie woła \`close()\`. Uwaga: wyciek widać tylko, dopóki proces żyje — po zakończeniu JVM system zamknie wszystkie deskryptory, dlatego w labie \`-Dhold\` trzyma proces przy życiu.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Zamykanie połączeń w pracy developera i obrońcy', body:
`**Jako Java developer:**
- **CLOSE_WAIT w klientach HTTP**: niezamknięte \`InputStream\` z \`HttpURLConnection\`, \`CloseableHttpResponse\` w Apache HttpClient, \`ResponseBody\` w OkHttp, \`BodyHandlers.ofInputStream()\` w java.net.http. Połączenie nie wraca do puli i nie jest zamykane — gdy serwer je zamknie, u Ciebie zostaje CLOSE_WAIT.
- **Bazy danych**: połączenia JDBC wyjęte z puli i niezwrócone (brak \`close()\` na \`Connection\`) — Hikari wykryje to \`leakDetectionThreshold\`, a po zamknięciu przez bazę zobaczysz CLOSE_WAIT.
- **Graceful shutdown** (Spring Boot \`server.shutdown=graceful\`, od wersji 3.4 domyślnie): serwer przestaje przyjmować nowe żądania, kończy trwające i dopiero potem zamyka połączenia — klienci nie dostają odpowiedzi urwanej w połowie.
- **Keep-alive po obu stronach**: timeout keep-alive serwera powinien być **dłuższy** niż czas bezczynności połączeń w puli klienta — wtedy zamyka klient (TIME_WAIT u klienta, ale bez wyścigów i RST przy ponownym użyciu).
- **Long-polling, WebSocket, gRPC**: zamykaj strumienie jawnie; obsłuż EOF (-1) jako sygnał końca, a nie błąd.

**Jako obrońca / SRE:**
- **Monitoring**: liczba gniazd per stan (\`ss -s\`, node_exporter \`node_sockstat_TCP_tw\`, \`node_netstat_Tcp_CurrEstab\`), CLOSE_WAIT per proces, deskryptory vs limit.
- **RST w przechwycie**: ustal, kto go wysłał (adres źródłowy, TTL — urządzenie pośrednie ma inny TTL niż serwer). IPS i firewalle też „wstrzykują” RST, by zrywać zakazane połączenia — to normalne narzędzie obrony, ale bywa źródłem tajemniczych „Connection reset”.
- **Ataki**: zalewanie RST/FIN (ochrona: RFC 5961, losowe porty i ISN), wyczerpywanie zasobów połączeniami trzymanymi w FIN_WAIT_2/CLOSE_WAIT po stronie serwera (limity, timeouty).` },

  { type: 'PITFALL', heading: 'Częste błędy', body:
`- **„CLOSE_WAIT to problem sieci/serwera”** — to stan po **naszej** stronie: druga strona zamknęła, nasza aplikacja nie. Szukaj w kodzie.
- **„TIME_WAIT trzeba wyeliminować”** — to element poprawności TCP; problemem jest dopiero wyczerpanie portów u klienta.
- **SO_LINGER(0) „na TIME_WAIT”** — zamienia zamknięcie w RST: dane w buforze przepadają, druga strona widzi „Connection reset”.
- **Mylenie tcp_fin_timeout z TIME_WAIT** — to limit dla osieroconych FIN_WAIT_2; TIME_WAIT w Linuksie to stałe 60 s.
- **Zamykanie strumienia zamiast całej odpowiedzi** lub odwrotnie — w bibliotekach HTTP zamknięcie strumienia treści zwraca połączenie do puli; porzucenie odpowiedzi bez czytania i bez zamykania = wyciek.
- **Ignorowanie EOF** — pętla \`while (true) in.read(buf)\` bez sprawdzenia -1 kręci się w nieskończoność po FIN drugiej strony (100% CPU, CLOSE_WAIT).
- **Keep-alive serwera krótszy niż pula klienta** — klient wysyła żądanie na połączeniu, które serwer właśnie zamyka → wyścig, „Connection reset” lub „NoHttpResponseException”.
- **close() bez przeczytania odpowiedzi** — przy nieprzeczytanych danych jądro wyśle RST; serwer może zalogować błędy „broken pipe”.` },

  { type: 'CODE_WRONG', heading: 'Źle: odpowiedź HTTP, której nikt nie zamyka', body:
`Klasyczny wyciek: metoda sprawdza tylko status i porzuca odpowiedź. Połączenie nie wraca do puli, a gdy serwer je zamknie (timeout keep-alive), u nas zostaje CLOSE_WAIT. Po kilku dniach — „Too many open files”.`,
    code:
`public boolean isAvailable(String sku) throws IOException {
    CloseableHttpResponse resp = httpClient.execute(new HttpGet(inventoryUrl + sku));   // Apache HttpClient
    return resp.getCode() == 200;                    // brak close(), treść nieprzeczytana → połączenie „wisi”
}

public String fetch(URL url) throws IOException {
    HttpURLConnection c = (HttpURLConnection) url.openConnection();
    InputStream in = c.getInputStream();
    String first = new BufferedReader(new InputStreamReader(in)).readLine();
    return first;                                     // strumień nigdy nie zamknięty
}
// ss -tanp state close-wait | grep java | wc -l   → 1200, 2400, 4800 … rośnie z każdym dniem` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: try-with-resources, konsumpcja treści i alarm', body:
`Odpowiedź zamykana zawsze; treść skonsumowana (połączenie wraca do puli zamiast być zrywane); metryka deskryptorów i alert, zanim zabraknie limitu.`,
    code:
`public boolean isAvailable(String sku) throws IOException {
    try (CloseableHttpResponse resp = httpClient.execute(new HttpGet(inventoryUrl + sku))) {
        EntityUtils.consume(resp.getEntity());        // dociągnij treść → połączenie wraca do puli
        return resp.getCode() == 200;
    }
}

public String fetch(URL url) throws IOException {
    HttpURLConnection c = (HttpURLConnection) url.openConnection();
    c.setConnectTimeout(2000); c.setReadTimeout(5000);
    try (InputStream in = c.getInputStream()) {
        return new String(in.readAllBytes(), StandardCharsets.UTF_8);
    }
}

// Micrometer: process.files.open / process.files.max (ProcessorMetrics/FileDescriptorMetrics)
// Alert: process_files_open_files / process_files_max_files > 0.8
// Linux: liczba CLOSE_WAIT per proces → eksporter lub cron + node_exporter textfile` },

  { type: 'WHEN_TO_USE', heading: 'Jak zamykać: close, shutdownOutput, SO_LINGER', body:
`- **close() w try-with-resources** — domyślnie, zawsze. Zamyka oba kierunki FIN-em; jądro dośle dane z bufora.
- **shutdownOutput()** — gdy protokół wymaga sygnału „koniec danych” przy dalszym czytaniu odpowiedzi (proste protokoły, przesyłanie plików bez długości).
- **SO_LINGER(true, n)** — gdy \`close()\` musi poczekać na dostarczenie danych (rzadko; blokuje wątek).
- **SO_LINGER(true, 0) / RST** — świadome przerwanie połączenia z klientem naruszającym protokół lub przy natychmiastowym zwalnianiu zasobów (np. testy, proxy przerywające upstream po timeoucie). Nie jako „optymalizacja TIME_WAIT”.
- **Keep-alive i pule** — gdy łączysz się wielokrotnie z tym samym serwerem; zamykaj bezczynne połączenia z puli przed timeoutem serwera/LB.
- **Graceful shutdown** — zawsze przy wdrożeniach (Spring \`server.shutdown=graceful\`, od Boot 3.4 domyślnie; preStop w Kubernetes).` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- Zamknięcie TCP to **FIN w każdą stronę** osobno (zwykle 4 segmenty); możliwy **half-close** (\`shutdownOutput\`).
- **Aktywna strona**: FIN_WAIT_1 → FIN_WAIT_2 → **TIME_WAIT (60 s w Linuksie)**; **pasywna**: **CLOSE_WAIT** → LAST_ACK.
- **TIME_WAIT** ma ten, kto zamyka pierwszy; jest normalny — problemem bywa tylko wyczerpanie portów u klienta (lekarstwo: keep-alive, pula, tcp_tw_reuse).
- **CLOSE_WAIT** = nasza aplikacja nie zamknęła gniazda; nie ma timeoutu — to wyciek do naprawienia w kodzie (try-with-resources, zamykanie odpowiedzi HTTP i połączeń JDBC).
- **RST** przerywa natychmiast: brak gniazda, \`SO_LINGER(0)\`, \`close()\` z nieprzeczytanymi danymi, timeout LB/firewalla; w Javie „Connection reset”.
- Lab: leak → 200 CLOSE-WAIT (klient) / 200 FIN-WAIT-2 (serwer); fixed → 200 TIME-WAIT na serwerze; linger → RST i brak stanów.
- Diagnoza: \`ss -tan state …\`, \`ss -tanp\` (PID), deskryptory w \`/proc/<pid>/fd\`, zrzut sterty, alert na otwarte pliki.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const [rate, sec] of [[500, 60], [100, 60], [2000, 60], [50, 120], [1000, 60], [20, 60], [300, 60]]) {
  ex(`Serwer zamyka połączenia jako pierwszy w tempie ${rate}/s (TIME_WAIT ${sec} s). Ile gniazd w TIME_WAIT będzie średnio w stanie ustalonym?`, 'Prawo Little’a: tempo × czas.', `${rate} × ${sec} = ${rate * sec} gniazd w TIME_WAIT.`);
}
for (const [leakPerMin, limit] of [[10, 1024], [3, 65536], [50, 4096]]) {
  const h = Math.round((limit / leakPerMin / 60) * 10) / 10;
  ex(`Usługa „gubi” ${leakPerMin} połączeń na minutę (CLOSE_WAIT), limit deskryptorów procesu to ${limit}. Po jakim czasie (w przybliżeniu, pomijając inne deskryptory) pojawi się „Too many open files”?`, 'limit / tempo wycieku.', `${limit} / ${leakPerMin} ≈ ${Math.round(limit / leakPerMin)} min ≈ ${String(h).replace('.', ',')} h. CLOSE_WAIT nie wygasa — bez naprawy awaria jest pewna.`);
}
const scen = [
  ['Klient zamyka pierwszy połączenie z serwerem (HTTP/1.1, klient zamyka bezczynne połączenia puli).', 'Klient: FIN_WAIT_1 → FIN_WAIT_2 → TIME_WAIT (60 s). Serwer: CLOSE_WAIT (krótko, do close()) → LAST_ACK → CLOSED.'],
  ['Serwer HTTP/1.0 zamyka po odpowiedzi, klient poprawnie zamyka gniazdo po EOF.', 'Serwer: FIN_WAIT_1 → FIN_WAIT_2 → TIME_WAIT. Klient: CLOSE_WAIT (do close()) → LAST_ACK → CLOSED. W labie: 200 × TIME-WAIT na serwerze.'],
  ['Serwer zamyka po odpowiedzi, klient nigdy nie wywołuje close().', 'Klient: CLOSE_WAIT bez końca (wyciek). Serwer: FIN_WAIT_2 — osierocone gniazdo sprzątnięte po tcp_fin_timeout (60 s). W labie: 200 CLOSE-WAIT / 200 FIN-WAIT-2.'],
  ['Klient ustawia SO_LINGER(0) i zamyka po odebraniu odpowiedzi.', 'Klient wysyła RST: obie strony od razu CLOSED, brak TIME_WAIT. Ewentualne dane w buforach przepadają.'],
  ['Obie strony wywołują close() jednocześnie.', 'Jednoczesne zamknięcie: obie w FIN_WAIT_1, obie dostają FIN → CLOSING → po ACK → TIME_WAIT po obu stronach.'],
];
for (const [s, a] of scen) ex(`Jakie stany przejdą obie strony? ${s}`, 'Aktywna: FIN_WAIT, TIME_WAIT; pasywna: CLOSE_WAIT, LAST_ACK.', a);
const more = [
  ['Wykonaj Debug Lab z planu: odtwórz CLOSE_WAIT w kliencie Javy, znajdź proces i miejsce w kodzie, napraw try-with-resources i porównaj stany po obu stronach.', 'CloseLab leak/fixed/linger, ss -tanp, heap dump.', 'Wynik referencyjny: leak — 200 × CLOSE-WAIT u klienta (ss -tanp pokazuje proces java i deskryptory), 200 × FIN-WAIT-2 na serwerze; w zrzucie sterty 200 obiektów Socket trzymanych przez statyczną listę. fixed — 0 stanów u klienta, 200 × TIME-WAIT na serwerze (zniknie po 60 s). linger — RST od klienta, brak stanów po obu stronach. Przyczyna: brak close(); naprawa: try-with-resources; zapobieganie: alert na CLOSE_WAIT i otwarte pliki, analiza statyczna.'],
  ['Dlaczego TIME_WAIT trwa 2×MSL i dlaczego w Linuksie to 60 s?', 'Ostatni ACK, stare duplikaty.', 'TIME_WAIT zabezpiecza dwie rzeczy: jeśli ostatni ACK zginie, druga strona powtórzy FIN, a my musimy umieć odpowiedzieć (inaczej dostałaby RST); oraz spóźnione segmenty starego połączenia muszą wygasnąć w sieci, zanim ta sama krotka zostanie użyta ponownie — inaczej mogłyby zostać przyjęte jako dane nowego połączenia. MSL (Maximum Segment Lifetime) to szacowany maksymalny czas życia segmentu; Linux przyjmuje stałe TCP_TIMEWAIT_LEN = 60 s.'],
  ['Na serwerze aplikacyjnym jest 25 000 połączeń w TIME_WAIT do bazy PostgreSQL. Czy to problem i co zrobisz?', 'Kto zamyka, porty efemeryczne.', 'To serwer aplikacyjny (klient bazy) zamyka połączenia pierwszy — prawdopodobnie brak puli lub pula z bardzo krótkim maxLifetime/idleTimeout, albo kod otwierający nowe połączenie na każde zapytanie. Problem: 25 000 krotek do jednego celu (IP:5432) to blisko limitu 28 232 portów efemerycznych — jeszcze trochę ruchu i pojawi się BindException: Cannot assign requested address. Działania: pula (HikariCP) z rozsądnym maxLifetime (np. 30 min), sprawdzenie, czy kod nie omija puli, ewentualnie tcp_tw_reuse=1.'],
  ['Twój serwis loguje „java.net.SocketException: Connection reset” przy pierwszym żądaniu po kilku minutach przerwy do usługi za AWS NLB. Wyjaśnij mechanizm.', 'Idle timeout, RST.', 'NLB śledzi połączenia i po 350 s bezczynności usuwa je ze swojej tablicy bez powiadamiania stron. Klient nadal ma połączenie w puli (ESTABLISHED). Gdy wysyła żądanie, NLB nie zna połączenia i odpowiada RST → „Connection reset”. Naprawa: zamykanie bezczynnych połączeń w puli przed upływem timeoutu (np. idle 60 s), TCP keepalive krótszy niż 350 s albo retry dla idempotentnych żądań (lekcja 08).'],
  ['Wyjaśnij, dlaczego close() może wysłać RST zamiast FIN, i pokaż, jak tego uniknąć w kliencie HTTP.', 'Nieprzeczytane dane.', 'Linux (zgodnie z RFC 2525) wysyła RST, jeśli aplikacja zamyka gniazdo, a w buforze odbiorczym są jeszcze nieprzeczytane dane — sygnalizuje drugiej stronie, że dane nie zostały przyjęte. Klient HTTP, który czyta tylko nagłówki/status i zamyka połączenie, wywołuje RST, a serwer może zalogować „broken pipe”/„connection reset”. Unikanie: dociągnięcie treści (EntityUtils.consume, body().close() w OkHttp, readAllBytes) albo świadome przerwanie żądania (abort) tam, gdzie treść jest ogromna i niepotrzebna.'],
  ['Jak ustalić z przechwytu, kto wysłał RST: serwer, load balancer czy firewall?', 'Adresy, TTL, czas.', 'Sprawdź adres źródłowy i port RST (czy pochodzi z adresu serwera, czy VIP LB), wartość TTL w nagłówku IP (inne niż w pozostałych pakietach serwera → urządzenie pośrednie), numer sekwencyjny (urządzenia wstrzykujące RST często mają nietypowe seq/ack), czas względem ostatniej aktywności (RST tuż po przerwie = idle timeout). Porównaj przechwyty po obu stronach LB/firewalla oraz logi urządzeń (np. „TCP reset-both” w firewallu).'],
  ['Pętla odczytu w Javie po zamknięciu połączenia przez serwer zużywa 100% CPU. Dlaczego i jak to naprawić?', 'EOF -1.', 'Po otrzymaniu FIN read() zwraca -1 natychmiast przy każdym wywołaniu. Pętla typu while (true) { int n = in.read(buf); if (n > 0) process(); } nie sprawdza -1, więc kręci się bez blokowania — 100% CPU, a gniazdo zostaje w CLOSE_WAIT. Naprawa: while ((n = in.read(buf)) != -1) { … } i close() po wyjściu z pętli (try-with-resources).'],
  ['Wyjaśnij, czemu ustawienie keep-alive timeout serwera krótszego niż idle timeout puli klienta prowadzi do błędów.', 'Wyścig przy ponownym użyciu.', 'Serwer zamyka bezczynne połączenie (FIN) po swoim timeoucie, ale klient jeszcze trzyma je w puli jako dostępne. Jeśli klient wyśle żądanie w momencie, gdy FIN jest w drodze lub już dotarł (CLOSE_WAIT u klienta, a pula tego nie sprawdziła), serwer odpowie RST albo zamknie bez odpowiedzi — klient dostaje „Connection reset” lub NoHttpResponseException. Zasada: idle timeout puli klienta krótszy niż keep-alive serwera/LB; walidacja połączeń przed użyciem; retry idempotentnych żądań.'],
  ['Czym różni się „Connection reset” od „Broken pipe” w Javie? (zapowiedź lekcji 09)', 'Odczyt vs zapis po RST.', '„Connection reset” — zgłaszane zwykle przy odczycie, gdy przyszedł RST (połączenie przerwane przez drugą stronę lub urządzenie pośrednie). „Broken pipe” — przy zapisie do połączenia, które druga strona już zamknęła/zresetowała (system zwraca EPIPE). Oba oznaczają, że połączenie nie istnieje po drugiej stronie; różni się moment wykrycia.'],
  ['Jak graceful shutdown w Spring Boot wpływa na zamykanie połączeń z klientami podczas wdrożenia?', 'Kończenie żądań przed zamknięciem gniazd.', 'Przy server.shutdown=graceful serwer przestaje przyjmować nowe połączenia/żądania, czeka (spring.lifecycle.timeout-per-shutdown-phase) na zakończenie trwających i dopiero wtedy zamyka gniazda — klienci dostają kompletne odpowiedzi i FIN. Od Spring Boot 3.4 to ustawienie domyślne. Gdy proces zginie nagle (kill -9), gniazda zamyka jądro. Sprawdzone w labie: jeśli serwer przeczytał całe żądanie, klient dostaje FIN, czyli read() zwraca -1 bez odpowiedzi; jeśli coś zostało nieprzeczytane, dostaje RST („Connection reset”). Zapis do takiego połączenia kończy się „Broken pipe”. W Kubernetes dochodzi preStop sleep, by endpoint zniknął z Service przed zamknięciem.'],
  ['Jak zbudować alert wykrywający wyciek CLOSE_WAIT, zanim dojdzie do awarii?', 'Trend, per proces, deskryptory.', 'Metryki: liczba gniazd CLOSE_WAIT per proces (np. skrypt ss -tanp state close-wait co minutę → textfile collector node_exportera), process_files_open_files i process_files_max_files z Micrometer. Alert: CLOSE_WAIT > 100 przez 15 min albo stały wzrost (deriv > 0 przez godzinę), otwarte pliki > 80% limitu. W runbooku: ss -tanp, identyfikacja celu (adres drugiej strony wskazuje bibliotekę/klienta), heap dump, naprawa w kodzie.'],
  ['Dlaczego RST jest używany przez systemy IPS i firewalle, i jak to wygląda z perspektywy aplikacji?', 'Aktywne zrywanie połączeń.', 'Urządzenia IPS/NGFW, wykrywając zakazany ruch (sygnatura ataku, kategoria URL, polityka DLP), mogą wstrzyknąć RST do obu stron, natychmiast zrywając sesję — to skuteczna kontrola prewencyjna. Aplikacja widzi „Connection reset” w losowym momencie transferu. Rozpoznanie: RST z adresem serwera, ale innym TTL i nietypowym seq; logi IPS z tym samym czasem i krotką. Developer zgłasza zespołowi bezpieczeństwa, zamiast „naprawiać” retry.'],
  ['Ile czasu gniazdo osierocone może pozostać w FIN_WAIT_2 i od czego to zależy?', 'tcp_fin_timeout.', 'Dla gniazd, które aplikacja już zamknęła (osieroconych), Linux ogranicza FIN_WAIT_2 parametrem net.ipv4.tcp_fin_timeout (domyślnie 60 s) — potem gniazdo jest usuwane. Jeśli aplikacja wykonała tylko shutdownOutput (half-close) i nadal trzyma gniazdo, FIN_WAIT_2 może trwać dowolnie długo, bo strona czeka na dane drugiej strony.'],
  ['Zaplanuj test integracyjny, który wykryje wyciek połączeń HTTP w kodzie klienta przed wdrożeniem.', 'Licznik połączeń, wiele wywołań.', 'Uruchom serwer testowy (MockWebServer/WireMock) zamykający połączenia po odpowiedzi lub z krótkim keep-alive; wykonaj np. 1000 wywołań metody klienta; sprawdź, że liczba otwartych deskryptorów procesu (UnixOperatingSystemMXBean.getOpenFileDescriptorCount) nie rośnie liniowo, a pula ma oczekiwaną liczbę połączeń (metryki puli). Dodatkowo włącz w testach wykrywanie wycieków biblioteki (OkHttp, Hikari leakDetectionThreshold) i reguły analizy statycznej.'],
  ['Opisz, co zobaczysz w ss na kliencie i serwerze, gdy klient wywoła shutdownOutput(), a serwer jeszcze przetwarza żądanie.', 'Half-close.', 'Klient: FIN_WAIT_2 (wysłał FIN, dostał ACK, nadal czyta). Serwer: CLOSE_WAIT — to normalne, bo serwer przeczytał EOF żądania i dopiero przygotowuje odpowiedź. Po wysłaniu odpowiedzi i close() serwer przechodzi do LAST_ACK, klient po FIN serwera do TIME_WAIT.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
