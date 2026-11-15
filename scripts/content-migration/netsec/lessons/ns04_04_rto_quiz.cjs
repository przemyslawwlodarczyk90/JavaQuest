// Quiz (100 pytan) do lekcji _ns_04/04_RetransmissionAndRto.
const { quizBuilder } = require('./lib.cjs');
const { rtoTrace, backoff, pAnyLoss } = require('./ns04_04_rto_model.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111544);
  const ms = (x) => `${String(x).replace('.', ',')} ms`;

  // 1) RTO po pierwszej probce (8)
  for (const [r, mode] of [[100, 'linux'], [20, 'linux'], [300, 'linux'], [1, 'linux'], [100, 'rfc'], [400, 'rfc'], [50, 'linux'], [1000, 'rfc']]) {
    const v = rtoTrace([r], mode)[0].rto;
    add(`Pierwsza próbka RTT = ${r} ms. Jakie RTO wyliczy ${mode === 'rfc' ? 'RFC 6298 (min. 1 s)' : 'Linux (SRTT + max(4·RTTVAR, 200 ms))'}?`, ms(v), [ms(r), ms(r * 2), ms(v + 200), ms(r + 200), ms(1000), ms(3 * r)].filter((x) => x !== ms(v)), 'Pierwsza próbka: SRTT = R, RTTVAR = R/2.');
  }
  // 2) SRTT/RTTVAR po drugiej probce (8)
  for (const [a, b2] of [[100, 140], [100, 60], [20, 30], [200, 600], [50, 70], [80, 120], [10, 30], [300, 100]]) {
    const t = rtoTrace([a, b2], 'linux')[1];
    add(`Próbki RTT: ${a}, potem ${b2} ms. Jakie jest SRTT po drugiej próbce?`, ms(t.srtt), [ms((a + b2) / 2), ms(b2), ms(a), ms(Math.round((0.75 * a + 0.25 * b2) * 100) / 100)].filter((x) => x !== ms(t.srtt)), 'SRTT = 7/8·SRTT + 1/8·R.');
  }
  // 3) Backoff (6)
  for (const [rto, k] of [[200, 3], [224, 2], [1000, 3], [300, 4], [500, 1], [366, 3]]) {
    const v = backoff(rto, k + 1)[k];
    add(`RTO = ${rto} ms. Jaki timeout obowiązuje po ${k} kolejnych nieudanych retransmisjach?`, ms(v), [ms(rto * (k + 1)), ms(rto), ms(v * 2), ms(rto + 200 * k)].filter((x) => x !== ms(v)), 'Podwajanie: RTO · 2^k.');
  }
  // 4) Prawdopodobienstwo (8)
  const pc = (x) => `${(Math.round(x * 1000) / 10).toFixed(1).replace('.', ',')}%`;
  for (const [p, k] of [[0.01, 14], [0.05, 14], [0.01, 30], [0.05, 50], [0.001, 700], [0.02, 50], [0.01, 100], [0.1, 10]]) {
    const v = pc(pAnyLoss(p, k));
    add(`Niezależna utrata ${String(p * 100).replace('.', ',')}% i ${k} pakietów. Szansa na co najmniej jedną stratę?`, v, [pc(p), pc(Math.min(1, p * k * 1.5)), pc((1 - p) ** k), pc(p / k), pc(pAnyLoss(p, k) / 2), pc(Math.min(0.999, pAnyLoss(p, k) + 0.1))].filter((x) => x !== v), '1 − (1 − p)^k.');
  }
  // 5) Wyniki labu (8)
  const lab = [
    ['p99 przy 0% strat z pulą', '47 ms', ['659 ms', '1337 ms', '200 ms']],
    ['p99 przy 5% strat z pulą', '659 ms', ['47 ms', '1337 ms', '83 ms']],
    ['p99 przy 5% strat bez puli', '1337 ms', ['659 ms', '70 ms', '3380 ms']],
    ['p50 przy 5% strat z pulą', '83 ms', ['659 ms', '43 ms', '292 ms']],
    ['liczba żądań ≥ 1 s przy 5% strat bez puli (na 400)', '37', ['0', '4', '200']],
    ['liczba powtórzonych SYN przy 5% strat bez puli', '39', ['0', '360', '745']],
    ['liczba timeoutów RTO na serwerze przy 5% strat z pulą', '19', ['295', '79', '0']],
    ['liczba fast retransmit na serwerze przy 5% strat z pulą', '295', ['19', '79', '745']],
  ];
  for (const [q, a, w] of lab) add(`Wynik Failure Lab (400 × 20 KB, RTT 20 ms): ${q}?`, a, w, 'Pomiar z labu w Dockerze.');

  // 6) Fakty (62)
  const facts = [
    ['Co oznacza RTO?', 'Czas oczekiwania na ACK, po którym segment jest retransmitowany', ['Czas życia pakietu', 'Rozmiar okna', 'Czas handshake'], 'Retransmission Timeout.'],
    ['Który dokument opisuje obliczanie RTO?', 'RFC 6298', ['RFC 793', 'RFC 2018', 'RFC 9000'], 'SRTT, RTTVAR.'],
    ['Wagi w RFC 6298 dla SRTT i RTTVAR to:', 'alfa = 1/8, beta = 1/4', ['alfa = 1/2, beta = 1/2', 'alfa = 1/4, beta = 1/8', 'alfa = 1, beta = 0'], 'K = 4.'],
    ['Minimalne RTO wg RFC 6298 to:', '1 s', ['200 ms', '10 ms', '3 s'], 'Linux stosuje inne minimum.'],
    ['Jak Linux liczy RTO (zmierzone w labie)?', 'SRTT + max(4·RTTVAR, 200 ms)', ['max(1 s, SRTT + 4·RTTVAR)', 'Zawsze 200 ms', '2 × SRTT'], 'ss -ti: rtt 20,8 → rto 224.'],
    ['Maksymalne RTO w Linuksie:', '120 s', ['60 s', '1 s', 'Bez limitu'], 'TCP_RTO_MAX.'],
    ['Co dzieje się z RTO po timeoucie?', 'Podwaja się (exponential backoff)', ['Spada o połowę', 'Wraca do 200 ms', 'Nie zmienia się'], 'Do 120 s.'],
    ['Na czym polega algorytm Karna?', 'Nie używa próbek RTT z segmentów retransmitowanych', ['Podwaja okno', 'Wysyła 3 duplikaty ACK', 'Szyfruje ACK'], 'Dwuznaczność próbki.'],
    ['Co usuwa dwuznaczność próbek RTT po retransmisji?', 'Opcja znaczników czasu TCP', ['SACK', 'Nagle', 'ECN'], 'TS ecr wskazuje kopię.'],
    ['Po ilu duplikatach ACK klasycznie następuje fast retransmit?', '3', ['1', '2', '10'], 'RFC 5681.'],
    ['Ile mniej więcej kosztuje strata naprawiona przez fast retransmit?', 'Około 1 RTT', ['Minimum 1 s', '120 s', 'Nic'], 'Szybka ścieżka.'],
    ['Kiedy strata wymaga czekania na RTO?', 'Gdy nie przychodzą duplikaty ACK — np. zginął ostatni segment, SYN lub wszystkie ACK', ['Zawsze', 'Gdy działa SACK', 'Nigdy'], 'Wolna ścieżka.'],
    ['Co robi Tail Loss Probe?', 'Po ok. 2 SRTT bez ACK wysyła sondę, by wywołać SACK i uniknąć RTO', ['Zamyka połączenie', 'Zmniejsza MSS', 'Wysyła RST'], 'RFC 8985.'],
    ['Co to jest RACK?', 'Wykrywanie strat na podstawie czasu i potwierdzeń późniejszych segmentów', ['Algorytm kontroli przeciążenia', 'Typ ramki Ethernet', 'Protokół routingu'], 'Domyślny w Linuksie.'],
    ['Ile kosztuje utrata SYN?', 'Co najmniej 1 s', ['200 ms', '1 RTT', 'Nic — SYN się nie gubi'], 'Początkowe RTO.'],
    ['Dlaczego pula połączeń zmniejszyła p99 w labie?', 'Brak handshake, więc brak sekundowych opóźnień z utraconych SYN', ['Bo wyłącza retransmisje', 'Bo używa UDP', 'Bo zwiększa MTU'], '39 SYN-retrans bez puli.'],
    ['Strata pakietów najsilniej wpływa na:', 'Ogon rozkładu (p95/p99)', ['Medianę', 'Liczbę żądań', 'Rozmiar odpowiedzi'], 'Mediana prawie bez zmian.'],
    ['Co to jest spurious retransmission?', 'Zbędna retransmisja segmentu, który już dotarł', ['Utrata SYN', 'Duplikat ACK', 'Retransmisja RST'], 'Opóźniony ACK.'],
    ['Co pozwala wykryć zbędne retransmisje?', 'D-SACK, F-RTO, znaczniki czasu', ['ICMP', 'ARP', 'DNS'], 'I cofnąć zmniejszenie okna.'],
    ['Który licznik nstat liczy timeouty retransmisji?', 'TcpExtTCPTimeouts', ['TcpExtTCPFastRetrans', 'TcpActiveOpens', 'IpInDiscards'], 'Najdroższe zdarzenia.'],
    ['Który licznik liczy wszystkie retransmitowane segmenty?', 'TcpRetransSegs', ['TcpOutRsts', 'TcpInErrs', 'TcpExtListenDrops'], 'Odsetek względem OutSegs.'],
    ['Który licznik liczy powtórzone SYN?', 'TcpExtTCPSynRetrans', ['TcpExtSyncookiesSent', 'TcpAttemptFails', 'TcpExtTCPLossProbes'], 'Sekundowe opóźnienia.'],
    ['Co pokazuje pole „retrans:0/7” w ss -ti?', '0 bieżących i 7 łącznych retransmisji w połączeniu', ['7% strat', '7 ms RTT', '0 bajtów w locie'], 'Bieżące/łącznie.'],
    ['Co pokazuje „rtt:100.696/0.119” w ss -ti?', 'SRTT 100,696 ms i zmienność 0,119 ms', ['RTT min/max', 'RTO i RTT', 'Okno i MSS'], 'rtt/rttvar.'],
    ['Filtr Wiresharka pokazujący retransmisje:', 'tcp.analysis.retransmission', ['tcp.flags.reset == 1', 'tcp.window_size == 0', 'tcp.len == 0'], 'Także fast.'],
    ['Filtr pokazujący szybkie retransmisje:', 'tcp.analysis.fast_retransmission', ['tcp.analysis.zero_window', 'tcp.analysis.keep_alive', 'tcp.flags.syn == 1'], 'Po dup ACK.'],
    ['Który wykres Wiresharka pokazuje „schodki” retransmisji?', 'TCP Stream Graph → Stevens / tcptrace', ['I/O Graph z DNS', 'Flow Graph ICMP', 'Endpoints'], 'Statistics.'],
    ['Ile trwa, zanim Linux zerwie połączenie z milczącym odbiorcą przy tcp_retries2=15?', 'Ok. 924,6 s (ok. 15 min)', ['Ok. 2 min', 'Ok. 21 s', 'Nigdy'], '200 ms podwajane do 120 s.'],
    ['Co oznacza tcp_retries2?', 'Liczbę retransmisji danych, po której połączenie jest zrywane', ['Liczbę SYN', 'Liczbę keepalive', 'Rozmiar bufora'], 'Domyślnie 15.'],
    ['Do czego służy TCP_USER_TIMEOUT?', 'Ogranicza czas, przez jaki dane mogą pozostać niepotwierdzone, zanim połączenie zostanie zerwane', ['Ustawia connect timeout', 'Wyłącza Nagle', 'Zmienia MSS'], 'Netty epoll: EpollChannelOption.TCP_USER_TIMEOUT.'],
    ['Gdzie ma sens obniżanie rto_min?', 'W sieci centrum danych z RTT < 1 ms i kontrolą obu końców', ['W Internecie publicznym', 'Na łączach satelitarnych', 'Nigdzie'], 'ip route … rto_min.'],
    ['Czym grozi zbyt niskie RTO w Internecie?', 'Fałszywymi retransmisjami i dodatkowym obciążeniem', ['Utratą DNS', 'Większym MTU', 'Niczym'], 'Spurious.'],
    ['Read timeout krótszy od RTO przy stratach powoduje:', 'Zamianę naprawialnych strat w błędy aplikacji', ['Szybsze odpowiedzi', 'Brak retransmisji', 'Większe okno'], 'Dobierz z zapasem.'],
    ['Jak dobrać read timeout do zależności?', 'p99 zależności + zapas na co najmniej jedną retransmisję po RTO', ['Równy medianie', '1 ms', 'Nieskończony'], 'Z budżetem SLA.'],
    ['Co to są hedged requests?', 'Wysłanie drugiego żądania do innej repliki po przekroczeniu np. p95 i użycie szybszej odpowiedzi', ['Żądania z podpisem', 'Żądania przez UDP', 'Żądania bez timeoutu'], '„The Tail at Scale”.'],
    ['Dlaczego retry bez backoffu bywa szkodliwy?', 'Wzmacnia ruch podczas problemu (retry storm)', ['Bo TCP go blokuje', 'Bo wymaga TLS', 'Nie jest szkodliwy'], 'Backoff + jitter + limit.'],
    ['Retry żądań POST wymaga:', 'Idempotencji (np. klucza Idempotency-Key)', ['Wyłączenia TLS', 'HTTP/1.0', 'Nowego portu'], 'Unikanie podwójnych operacji.'],
    ['Odsetek retransmisji w Prometheusie liczysz jako:', 'rate(Tcp_RetransSegs) / rate(Tcp_OutSegs)', ['rate(Tcp_InSegs)', 'TcpExtTCPTimeouts × 100', 'Tcp_CurrEstab'], 'node_exporter.'],
    ['Wzrost retransmisji na wielu hostach jednocześnie wskazuje raczej na:', 'Problem sieci (łącze, switch, przeciążenie)', ['Błąd jednej aplikacji', 'Wyciek pamięci JVM', 'Błąd DNS'], 'Korelacja.'],
    ['Wzrost retransmisji na jednym hoście wskazuje raczej na:', 'Problem tego hosta (karta, kabel, sterownik, obciążenie)', ['Awarię Internetu', 'Błąd BGP', 'Atak na DNS'], 'Lokalnie.'],
    ['Czemu netem warto stosować po obu stronach?', 'Bo utrata ACK i żądań to też straty, z innym skutkiem', ['Bo netem działa tylko tak', 'Bo inaczej nie ma opóźnienia', 'Nie trzeba'], 'Realizm testu.'],
    ['Polecenie dodające 5% strat i 10 ms opóźnienia na interfejsie eth0:', 'tc qdisc add dev eth0 root netem delay 10ms loss 5%', ['ip link set eth0 loss 5', 'iptables -A OUTPUT -j LOSS', 'ethtool -K eth0 loss on'], 'netem.'],
    ['Jakie RTO ma połączenie przed pierwszą próbką RTT?', '1 s (początkowe)', ['200 ms', '0', '120 s'], 'TCP_TIMEOUT_INIT.'],
    ['Dlaczego początek połączenia jest najbardziej wrażliwy na straty?', 'Bo RTO jest jeszcze wysokie (1 s) i mało danych w locie, by wywołać duplikaty ACK', ['Bo nie ma numerów sekwencyjnych', 'Bo TLS wyłącza retransmisje', 'Nie jest'], 'SYN, pierwsze dane.'],
    ['Czym jest fast recovery?', 'Kontynuacją wysyłania podczas naprawy straty bez powrotu do slow start', ['Szybkim zamykaniem', 'Kompresją', 'Szyfrowaniem'], 'RFC 5681.'],
    ['Które RFC opisuje odzyskiwanie strat oparte na SACK?', 'RFC 6675', ['RFC 6298', 'RFC 1918', 'RFC 4271'], 'SACK-based recovery.'],
    ['Które RFC opisuje RACK-TLP?', 'RFC 8985', ['RFC 6298', 'RFC 2018', 'RFC 793'], '2021.'],
    ['Czy retransmisja TCP jest widoczna dla aplikacji Javy?', 'Nie bezpośrednio — tylko jako większe opóźnienie (lub błąd po timeoucie)', ['Tak, jako wyjątek', 'Tak, jako zdublowane dane', 'Tak, w logach JVM'], 'Strumień pozostaje kompletny.'],
    ['Czy TCP powtórzy dane po stronie aplikacji (np. drugie żądanie HTTP)?', 'Nie — powtarza segmenty w ramach połączenia, nie żądania aplikacji', ['Tak, zawsze', 'Tylko w HTTP/2', 'Tylko dla GET'], 'Retry to sprawa aplikacji.'],
    ['Co oznacza wysoki odsetek TCPTimeouts względem FastRetrans?', 'Straty, których nie da się wykryć duplikatami (końce odpowiedzi, utrata ACK, małe okna)', ['Brak strat', 'Błąd DNS', 'Zbyt duże okno'], 'Sprawdź ścieżkę powrotną.'],
    ['Utrata ACK (a nie danych) powoduje zwykle:', 'Timeout RTO i spurious retransmission, jeśli ACK nie dotrze w porę', ['Natychmiastowy RST', 'Zmianę ISN', 'Brak skutków'], 'Kumulatywny ACK pomaga.'],
    ['Dlaczego kumulatywny ACK łagodzi utratę pojedynczych ACK?', 'Kolejny ACK potwierdza też wcześniejsze dane', ['Bo ACK jest szyfrowany', 'Bo ACK nie ginie', 'Nie łagodzi'], 'Odporność.'],
    ['Co mierzy kolumna tcp.analysis.ack_rtt w Wiresharku?', 'Czas między segmentem a potwierdzającym go ACK', ['Czas DNS', 'Czas handshake TLS', 'TTL'], 'Próbki RTT.'],
    ['Przy RTT 0,3 ms strata naprawiona po RTO Linuksa dodaje ok.:', '200 ms', ['0,3 ms', '1 s', '2 min'], 'Minimum ponad SRTT.'],
    ['Wzór na szansę co najmniej jednej straty wśród k pakietów:', '1 − (1 − p)^k', ['p · k zawsze dokładnie', 'p^k', '1 − p'], 'Niezależne straty.'],
    ['Dlaczego większe odpowiedzi są bardziej narażone na opóźnienia przy stratach?', 'Więcej pakietów = większa szansa, że któryś zginie', ['Bo mają mniejsze RTO', 'Bo nie mają ACK', 'Nie są'], '1 − (1 − p)^k.'],
    ['Co robi exponential backoff na zatłoczonym łączu?', 'Ogranicza tempo ponownych prób, dając sieci czas na odciążenie', ['Zwiększa ruch', 'Wyłącza TCP', 'Zmienia trasę'], 'Stabilność Internetu.'],
    ['Narzędzie do symulacji strat w testach Javy bez roota:', 'ToxiProxy (np. toksyczność timeout/limit_data/latency)', ['ping', 'nslookup', 'jstack'], 'Testcontainers + ToxiProxy.'],
    ['Co zwykle widać w Wiresharku przy utracie danych w środku transferu?', 'Duplikaty ACK z SACK, potem (fast) retransmisję', ['Tylko RST', 'Tylko SYN', 'Nic'], 'Lekcja 03 i 04.'],
    ['Utrata ostatniego segmentu bez TLP oznacza czekanie na:', 'RTO', ['3 duplikaty ACK', 'FIN', 'DNS'], 'Brak sygnału.'],
    ['Wartość tcp_retries2 domyślnie wynosi:', '15', ['3', '6', '120'], 'Ok. 15 minut.'],
    ['Pierwsze RTO po próbce 20,8 ms na Linuksie wyniosło w labie:', '224 ms', ['20,8 ms', '1000 ms', '41,6 ms'], 'ss -ti.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
