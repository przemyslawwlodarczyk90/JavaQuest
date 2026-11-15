// Quiz (100 pytan) do lekcji _ns_04/06_CongestionControl.
const { quizBuilder } = require('./lib.cjs');
const { MSS, ssSegmentsAfter, cwndAfter, rttsToReach, afterLoss } = require('./ns04_06_cc_model.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111546);
  const s = (x) => String(x);
  const bdpSeg = (mbps, rtt) => Math.floor((mbps * 1e6 / 8) * (rtt / 1000) / MSS);

  // 1) cwnd po k RTT (8)
  for (const k of [0, 1, 2, 3, 4, 5, 6, 8]) {
    const v = s(cwndAfter(k));
    add(`Slow start od initcwnd = 10, bez strat. Jakie cwnd po ${k} RTT?`, v, [s(10 + 10 * k), s(10 * k || 1), s(cwndAfter(k) * 2), s(cwndAfter(k) + 1)].filter((x) => x !== v), '10 · 2^k.');
  }
  // 2) Segmenty lacznie (6)
  for (const k of [1, 2, 3, 4, 5, 7]) {
    const v = s(ssSegmentsAfter(k));
    add(`Ile segmentów wyśle łącznie nowe połączenie w pierwszych ${k} RTT slow startu (initcwnd 10)?`, v, [s(cwndAfter(k)), s(10 * k), s(ssSegmentsAfter(k) + 10), s(cwndAfter(k - 1)), s(ssSegmentsAfter(k) * 2 + 5), s(ssSegmentsAfter(k) + 1)].filter((x) => x !== v), '10 · (2^k − 1).');
  }
  // 3) RTT do BDP (6)
  for (const [mb, rtt] of [[100, 80], [1000, 10], [50, 200], [1000, 80], [10, 20], [10000, 1]]) {
    const v = s(rttsToReach(bdpSeg(mb, rtt)));
    add(`Ile RTT slow startu (od 10 segmentów) potrzeba, by dojść do BDP łącza ${mb >= 1000 ? `${mb / 1000} Gb/s` : `${mb} Mb/s`} przy RTT ${rtt} ms (MSS ${MSS})?`, v, ['0', '1', '3', '5', '7', '9', '12'].filter((x) => x !== v), `BDP ≈ ${bdpSeg(mb, rtt)} segmentów.`);
  }
  // 4) Redukcja po stracie (8)
  for (const [c, a] of [[690, 'cubic'], [690, 'reno'], [100, 'cubic'], [100, 'reno'], [40, 'cubic'], [1000, 'reno'], [1000, 'cubic'], [16, 'reno']]) {
    const v = s(afterLoss(c, a));
    add(`cwnd = ${c}, strata wykryta przez fast retransmit. cwnd po redukcji (${a === 'cubic' ? 'CUBIC' : 'Reno'})?`, v, [s(afterLoss(c, a === 'cubic' ? 'reno' : 'cubic')), s(1), s(c), s(c - 1)].filter((x) => x !== v), 'CUBIC × 0,7, Reno × 0,5.');
  }
  // 5) Wyniki labu (8)
  const L = [
    ['czas pobrania 10 MB na nowym połączeniu (mediana)', 'ok. 1518 ms', ['ok. 963 ms', 'ok. 920 ms', 'ok. 5 s']],
    ['czas na rozgrzanym połączeniu', 'ok. 963 ms', ['ok. 1518 ms', 'ok. 80 ms', 'ok. 2 s']],
    ['czas po 2 s bezczynności przy slow_start_after_idle=1', 'ok. 1053 ms', ['ok. 963 ms', 'ok. 1518 ms', 'ok. 3 s']],
    ['czas po 2 s bezczynności przy slow_start_after_idle=0', 'ok. 964 ms', ['ok. 1053 ms', 'ok. 1518 ms', 'ok. 500 ms']],
    ['teoretyczne minimum dla 10 MiB przy 100 Mb/s i RTT 80 ms', 'ok. 920 ms', ['ok. 80 ms', 'ok. 100 ms', 'ok. 10 s']],
    ['algorytmy dostępne w jądrze WSL w labie', 'reno i cubic', ['tylko bbr', 'cubic, bbr, dctcp', 'żaden']],
    ['domyślny algorytm w labie', 'cubic', ['bbr', 'reno', 'vegas']],
    ['domyślna wartość tcp_slow_start_after_idle', '1', ['0', '2', '10']],
  ];
  for (const [q, a, w] of L) add(`Performance Lab (10 MB, RTT 80 ms, 100 Mb/s): ${q}?`, a, w, 'Pomiar z labu w Dockerze.');

  // 6) Fakty (64)
  const facts = [
    ['Kto wylicza okno przeciążenia (cwnd)?', 'Nadawca', ['Odbiorca', 'Router', 'Serwer DNS'], 'Na podstawie sygnałów z sieci.'],
    ['Co chroni kontrola przeciążenia?', 'Sieć (kolejki, wspólne łącza)', ['Bufor odbiorcy', 'Pamięć JVM', 'Dysk'], 'Kontrola przepływu chroni odbiorcę.'],
    ['Okno efektywne nadawcy to:', 'min(cwnd, rwnd)', ['cwnd + rwnd', 'max(cwnd, rwnd)', 'zawsze cwnd'], 'Oba ograniczenia.'],
    ['Ile wynosi typowe initcwnd?', '10 segmentów (ok. 14 KB)', ['1 segment', '64 KB', '1 MB'], 'RFC 6928.'],
    ['Jak rośnie cwnd w slow start?', 'Podwaja się co RTT', ['O 1 MSS na RTT', 'Liniowo o 10%', 'Nie rośnie'], 'Wykładniczo.'],
    ['Jak rośnie cwnd w congestion avoidance (Reno)?', 'O ok. 1 MSS na RTT', ['Podwaja się co RTT', 'Rośnie o 70%', 'Spada'], 'Additive increase.'],
    ['Co oznacza AIMD?', 'Additive Increase, Multiplicative Decrease', ['Adaptive IP MTU Discovery', 'Automatic Interface Mode Detection', 'ACK-Induced Multiplexed Delivery'], 'Sprawiedliwy podział.'],
    ['Do ilu procent CUBIC zmniejsza cwnd po stracie?', '70%', ['50%', '10%', '0%'], 'β = 0,7.'],
    ['Do ilu procent Reno zmniejsza cwnd po stracie (fast recovery)?', '50%', ['70%', '90%', '0%'], 'Połowa.'],
    ['Co dzieje się z cwnd po timeoucie RTO?', 'Powrót do slow startu od bardzo małego okna', ['Nic', 'Podwojenie', 'Redukcja do 70%'], 'Kosztowne.'],
    ['Czym jest ssthresh?', 'Progiem przejścia ze slow startu do congestion avoidance', ['Maksymalnym MTU', 'Rozmiarem bufora odbiorcy', 'Limitem portów'], 'Ustalany po stracie.'],
    ['Który algorytm jest domyślny w Linuksie?', 'CUBIC', ['Reno', 'BBR', 'Vegas'], 'Także Windows i macOS.'],
    ['Na czym opiera się BBR?', 'Na modelu łącza: przepustowości wąskiego gardła i minimalnym RTT', ['Tylko na stratach', 'Na liczbie portów', 'Na DNS'], 'Google.'],
    ['Gdzie BBR zwykle wygrywa z CUBIC?', 'Na ścieżkach z losowymi stratami i dużym BDP', ['W sieci bez strat i z małym RTT zawsze', 'Przy UDP', 'Nigdzie'], 'Straty ≠ przeciążenie.'],
    ['Czego BBR potrzebuje do dobrego działania?', 'Pacingu (np. qdisc fq)', ['Wyłączonego SACK', 'IPv6', 'MTU 9000'], 'Rozkładanie wysyłki.'],
    ['Jak sprawdzić dostępne algorytmy w Linuksie?', 'sysctl net.ipv4.tcp_available_congestion_control', ['ip route show', 'ss -ltn', 'ethtool -k'], 'W labie: reno cubic.'],
    ['Kto decyduje o algorytmie przy pobieraniu pliku z S3?', 'Serwer (nadawca danych)', ['Twoja aplikacja Java', 'Router domowy', 'DNS'], 'Algorytm nadawcy.'],
    ['Co robi ECN?', 'Pozwala routerowi zasygnalizować przeciążenie bez porzucania pakietu', ['Szyfruje ruch', 'Zwiększa MTU', 'Wyłącza retransmisje'], 'RFC 3168.'],
    ['Który bit ustawia router przy przeciążeniu w ECN?', 'CE (Congestion Experienced) w nagłówku IP', ['SYN', 'RST', 'DF'], 'Odbiorca odsyła ECE.'],
    ['Jaką flagą TCP odbiorca informuje nadawcę o oznaczeniu CE?', 'ECE', ['CWR', 'PSH', 'URG'], 'Nadawca odpowiada CWR.'],
    ['Co oznacza tcp_ecn=2 w Linuksie?', 'Akceptuj ECN, gdy druga strona go zaproponuje', ['Wyłącz ECN', 'Zawsze wymuszaj ECN', 'Używaj tylko w IPv6'], 'Domyślne.'],
    ['Czym jest bufferbloat?', 'Wzrostem opóźnienia przez zbyt duże bufory zamiast strat', ['Przepełnieniem dysku', 'Zbyt dużym MTU', 'Wyciekiem pamięci'], 'Lagi pod obciążeniem.'],
    ['Co leczy bufferbloat?', 'AQM (fq_codel, CAKE) i ECN', ['Większe bufory', 'Wyłączenie TCP', 'Większe initcwnd'], 'Krótkie kolejki.'],
    ['Co robi tcp_slow_start_after_idle=1?', 'Zmniejsza cwnd po bezczynności dłuższej niż RTO', ['Wyłącza slow start', 'Zwiększa initcwnd', 'Wyłącza keepalive'], 'Domyślne.'],
    ['Kiedy warto ustawić tcp_slow_start_after_idle=0?', 'Na serwerach wysyłających przez długo żyjące połączenia z przerwami', ['Na każdym laptopie', 'Na routerach', 'Nigdy'], 'Pule, gRPC, CDN.'],
    ['Dlaczego pula połączeń przyspiesza duże odpowiedzi przez WAN?', 'Połączenie ma już rozpędzone okno i nie potrzebuje handshake', ['Bo zmniejsza RTT', 'Bo omija TCP', 'Bo zwiększa MTU'], 'Lab: ~550 ms.'],
    ['Dlaczego kompresja odpowiedzi zmniejsza wpływ slow startu?', 'Mniej segmentów = mniej rund slow startu', ['Bo zwiększa cwnd', 'Bo wyłącza ACK', 'Nie zmniejsza'], 'gzip/br.'],
    ['Odpowiedź 14 KB na nowym połączeniu zmieści się w:', 'Pierwszym oknie (initcwnd 10 segmentów)', ['Trzech RTT', 'Jednym bajcie', 'Żadnym oknie'], '10 × 1448 B.'],
    ['Czy nazwa „slow start” oznacza, że to najwolniejsza faza wzrostu okna?', 'Nie — to wzrost wykładniczy, wolny jest tylko punkt startu', ['Tak', 'Tylko w BBR', 'Tylko w IPv6'], 'Myląca nazwa.'],
    ['Czym był „congestion collapse” z 1986 r.?', 'Załamaniem przepustowości Internetu przez brak kontroli przeciążenia', ['Atakiem DDoS', 'Awarią DNS', 'Błędem BGP'], 'Początek algorytmów Jacobsona.'],
    ['Dlaczego wiele równoległych połączeń TCP „zabiera” więcej pasma?', 'Każde ma własne cwnd, a AIMD dzieli łącze na połączenia, nie na aplikacje', ['Bo omijają kontrolę przeciążenia', 'Bo używają UDP', 'Nie zabierają'], 'Download managery.'],
    ['Okno przeciążenia jest utrzymywane:', 'Osobno dla każdego połączenia', ['Wspólnie dla hosta', 'Przez router', 'Przez DNS'], 'Dlatego HTTP/2 pomaga.'],
    ['Dlaczego HTTP/2 może cierpieć przy stratach?', 'Utrata segmentu wstrzymuje wszystkie strumienie w jednym połączeniu TCP', ['Bo nie ma kontroli przeciążenia', 'Bo używa UDP', 'Nie cierpi'], 'Head-of-line blocking.'],
    ['Który protokół przenosi kontrolę przeciążenia do przestrzeni użytkownika?', 'QUIC (HTTP/3)', ['TCP', 'ARP', 'ICMP'], 'Lekcja 11.'],
    ['Co to jest pacing?', 'Rozkładanie wysyłki segmentów w czasie zamiast paczek', ['Kompresja nagłówków', 'Szyfrowanie', 'Zmiana MSS'], 'Mniej strat w płytkich buforach.'],
    ['Jak ustawić initcwnd dla trasy w Linuksie?', 'ip route change … initcwnd N', ['sysctl net.ipv4.initcwnd', 'ss -initcwnd', 'ethtool -K initcwnd'], 'Per trasa.'],
    ['Dlaczego nie zwiększać initcwnd bez umiaru?', 'Wiele nowych połączeń naraz może przeciążyć wąskie gardło i zwiększyć straty', ['Bo spowalnia DNS', 'Bo wyłącza TLS', 'Nie ma przeciwwskazań'], 'Kompromis.'],
    ['Pole „cwnd:27” w ss -ti oznacza:', '27 segmentów dozwolonych w locie przez kontrolę przeciążenia', ['27 KB okna odbiorcy', '27 retransmisji', '27 ms RTT'], 'Segmenty.'],
    ['Wzrost RTT pod obciążeniem przy braku strat sugeruje:', 'Kolejki/bufferbloat na ścieżce', ['Brak DNS', 'Zero window', 'Błąd certyfikatu'], 'minrtt vs rtt.'],
    ['Wolny transfer bez strat, z dużym oknem odbiorcy i małym cwnd — co sprawdzić?', 'Czy połączenie nie jest świeże/bezczynne (slow start) i jakie są sygnały przeciążenia', ['Zero window', 'Pełny dysk klienta', 'Port efemeryczny'], 'ss -ti.'],
    ['Co wpływa na sprawiedliwy podział łącza między połączeniami TCP?', 'AIMD — wszyscy rosną powoli i redukują multiplikatywnie', ['DNS', 'Losowe porty', 'TLS'], 'Konwergencja.'],
    ['Dlaczego ataki wolumetryczne często używają UDP?', 'UDP nie ma kontroli przeciążenia i nie zwalnia przy stratach', ['Bo UDP jest szyfrowany', 'Bo TCP jest szybszy', 'Bo UDP ma handshake'], 'Lekcja 10.'],
    ['QoS na łączu brzegowym pomaga, bo:', 'Priorytetyzuje ruch interaktywny względem masowych transferów', ['Zwiększa pasmo', 'Wyłącza TCP', 'Szyfruje ruch'], 'Network+.'],
    ['DCTCP stosuje się głównie w:', 'Centrach danych z ECN', ['Sieciach domowych', 'Łączach satelitarnych', 'Sieciach 2G'], 'Krótkie kolejki.'],
    ['Co mierzy delivery_rate w ss -ti?', 'Ostatnio zmierzoną szybkość dostarczania danych', ['Rozmiar bufora', 'Liczbę portów', 'RTO'], 'Przepustowość.'],
    ['Pierwsze żądanie w teście wydajności jest wolniejsze także dlatego, że:', 'Połączenie przechodzi handshake i slow start', ['Serwer jest zawsze zimny', 'DNS nie działa', 'TCP nie ma okna'], 'Mierz osobno.'],
    ['Jak Wireshark pokazuje rozpędzanie się połączenia?', 'TCP Stream Graphs → Stevens / Throughput', ['Protocol Hierarchy', 'Endpoints', 'Expert Info DNS'], 'Wykres wykładniczy na starcie.'],
    ['Losowe straty na Wi-Fi a CUBIC:', 'Obniżają przepustowość, bo CUBIC traktuje je jak przeciążenie', ['Nie mają wpływu', 'Zwiększają przepustowość', 'Wyłączają TCP'], 'BBR odporniejszy.'],
    ['Co dzieje się, gdy wiele połączeń rozpoczyna slow start jednocześnie (np. po restarcie usługi)?', 'Mogą chwilowo przeciążyć wąskie gardło (burst) i spowodować straty', ['Nic', 'Zwiększa to przepustowość bez skutków', 'TCP to blokuje'], 'Thundering herd.'],
    ['Czy algorytm kontroli przeciążenia można ustawić per gniazdo w Linuksie?', 'Tak — opcja TCP_CONGESTION (w Javie przez natywne biblioteki, np. Netty epoll)', ['Nie, tylko globalnie', 'Tylko w Windows', 'Tylko w IPv6'], 'setsockopt.'],
    ['Strumień 10 MB przez łącze 100 Mb/s trwa minimalnie ok.:', '0,84 s serializacji', ['0,084 s', '8,4 s', '84 s'], '10 MiB × 8 / 100 Mb/s.'],
    ['Narzut nagłówków TCP/IP przy MSS 1448 wynosi ok.:', '3–4%', ['30%', '0%', '50%'], '52 B na 1448 B danych (z TS).'],
    ['Co zrobić, gdy duże pobrania między regionami są wolne mimo pul połączeń?', 'Sprawdzić bufory/okna (lekcja 05), straty i RTT, rozważyć BBR na nadawcy, równoległe strumienie', ['Wyłączyć TCP', 'Zmniejszyć MTU do 576', 'Wyłączyć keep-alive'], 'Diagnoza warstwowa.'],
    ['Jakie zjawisko pokazuje „piła” na wykresie cwnd?', 'Cykliczny wzrost i redukcję po stratach (AIMD)', ['Retransmisje SYN', 'Zero window', 'Zamykanie połączeń'], 'Sawtooth.'],
    ['Czy ECN całkowicie zastępuje straty jako sygnał?', 'Nie — działa tylko, gdy wspierają go strony i routery z AQM', ['Tak', 'Tylko w UDP', 'Tylko w IPv4'], 'Uzupełnienie.'],
    ['Najprostsza zmiana w aplikacji Java przyspieszająca wiele dużych pobrań z jednego serwera:', 'Jeden współdzielony HttpClient (HTTP/2) zamiast nowego na każde pobranie', ['Większy heap', 'Wyłączenie GC', 'Zmiana portu'], 'Rozgrzane okno.'],
    ['Co oznacza „sprawiedliwość” (fairness) w kontekście TCP?', 'Połączenia na wspólnym wąskim gardle dostają zbliżony udział pasma', ['Równe MTU', 'Równe porty', 'Równe ISN'], 'Cel AIMD.'],
    ['BBR v1 bywa krytykowany za:', 'Niesprawiedliwość wobec CUBIC i większe straty przy płytkich buforach', ['Brak działania w Linuksie', 'Brak pacingu', 'Używanie UDP'], 'Testuj.'],
    ['Wynik 1053 ms po bezczynności zamiast 963 ms wynika z:', 'Resetu okna przeciążenia po bezczynności', ['Nowego handshake TLS', 'Utraty pakietów', 'Zmiany trasy'], 'slow_start_after_idle.'],
    ['Różnica ok. 550 ms między nowym a rozgrzanym połączeniem w labie wynika głównie z:', 'Handshake i ok. 7 RTT slow startu', ['Garbage collectora', 'DNS', 'Retransmisji SYN'], 'RTT 80 ms.'],
    ['Po ilu RTT slow start dochodzi do ok. 690 segmentów (BDP 100 Mb/s × 80 ms)?', 'ok. 7', ['1', '3', '20'], '10 · 2^7 = 1280 > 690.'],
    ['Które RFC opisuje ECN?', 'RFC 3168', ['RFC 6298', 'RFC 2018', 'RFC 1918'], 'Explicit Congestion Notification.'],
    ['Które RFC zwiększyło okno początkowe do 10 segmentów?', 'RFC 6928', ['RFC 793', 'RFC 7323', 'RFC 9000'], 'IW10.'],
    ['Co oznacza flaga CWR wysłana przez nadawcę?', 'Że zmniejszył okno w odpowiedzi na ECE', ['Że zamyka połączenie', 'Że wznawia slow start zawsze', 'Że zmienia MSS'], 'Congestion Window Reduced.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
