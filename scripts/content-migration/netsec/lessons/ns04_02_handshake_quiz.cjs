// Quiz (100 pytan) do lekcji _ns_04/02_TcpHandshakeAndStateMachine.
const { quizBuilder } = require('./lib.cjs');
const { synSchedule, handshake, rttToFirstByte } = require('./ns04_02_handshake_model.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111542);
  const n = (x) => String(x);

  // 1) Numery w handshake (12)
  for (const [c, sv] of [[1000, 5000], [3368035312, 128997693], [4294967295, 77], [0, 4294967295], [123456, 654321], [2147483647, 1]]) {
    const h = handshake(c, sv);
    add(`SYN klienta: seq=${c}. Serwer wybiera ISN=${sv}. Jakie ack będzie w SYN-ACK?`, n(h.synAck.ack), [n(c), n(sv + 1), n(c + 2), n(sv)].filter((x) => x !== n(h.synAck.ack)), 'ISN klienta + 1 (mod 2^32).');
    add(`SYN klienta: seq=${c}, SYN-ACK serwera: seq=${sv}. Jakie ack wyśle klient w trzecim segmencie?`, n(h.ack.ack), [n(sv), n(c + 1), n(sv + 2), n(c)].filter((x) => x !== n(h.ack.ack)), 'ISN serwera + 1 (mod 2^32).');
  }
  // 2) Retransmisje SYN (8)
  for (const r of [1, 2, 3, 4, 5, 6]) {
    const g = synSchedule(r).giveUp;
    add(`Linux klasycznie (RTO 1 s, podwajane), tcp_syn_retries=${r}, cel milczy. Po ilu sekundach connect() bez timeoutu zgłosi błąd?`, `ok. ${g} s`, [`ok. ${g * 2 + 1} s`, `ok. ${r} s`, `ok. ${Math.max(1, (g - 1) / 2)} s`, `ok. ${r * 3} s`, `ok. ${g + 60} s`].filter((x) => x !== `ok. ${g} s`), 'Suma 1 + 2 + 4 + … (r+1 składników).');
  }
  add('Kiedy klasyczny Linux wysyła SYN przy tcp_syn_retries=3 do milczącego celu?', '0, 1, 3, 7 s', ['0, 1, 2, 3 s', '0, 3, 9 s', '0, 2, 4, 6 s'], 'RTO 1, 2, 4.');
  add('Ile trwa domyślnie nieudany connect() na Windows?', 'ok. 21 s', ['ok. 2 min', 'ok. 3 s', 'ok. 75 s'], 'SYN w 0, 3, 9 s.');
  // 3) RTT do pierwszego bajtu (6)
  for (const [rtt, tls] of [[80, '1.3'], [80, '1.2'], [20, '1.3'], [150, '1.2'], [50, 'none'], [100, '1.3']]) {
    const v = rttToFirstByte({ tls }) * rtt;
    add(`RTT ${rtt} ms, nowe połączenie ${tls === 'none' ? 'HTTP bez TLS' : `HTTPS z TLS ${tls}`}. Ile ms do pierwszego bajtu odpowiedzi (bez czasu serwera)?`, `${v} ms`, [`${rtt} ms`, `${v + rtt} ms`, `${v - rtt} ms`, `${v * 2} ms`].filter((x) => x !== `${v} ms`), 'TCP 1 RTT + TLS (1.3: 1, 1.2: 2) + żądanie 1 RTT.');
  }
  // 4) Wyjatki Javy (8)
  const EX = ['ConnectException: Connection refused', 'SocketTimeoutException: Connect timed out', 'NoRouteToHostException: No route to host', 'SocketException: Network is unreachable'];
  for (const [sit, a] of [['port zamknięty (nikt nie nasłuchuje)', 0], ['firewall DROP na porcie', 1], ['REJECT --reject-with tcp-reset', 0], ['REJECT --reject-with icmp-port-unreachable', 0], ['REJECT --reject-with icmp-host-prohibited', 2], ['REJECT --reject-with icmp-net-unreachable', 3], ['nieistniejący adres w tej samej podsieci (brak odpowiedzi ARP)', 2], ['host w Internecie wyłączony, brak odpowiedzi', 1]]) {
    add(`Co zgłosi Java przy connect (timeout 8 s), gdy: ${sit}?`, EX[a], EX.filter((_, i) => i !== a), 'Wyniki zmierzone w labie.');
  }
  // 5) Stany (14)
  const ST = [
    ['Stan klienta po wysłaniu SYN, przed SYN-ACK', 'SYN_SENT', ['SYN_RECEIVED', 'LISTEN', 'ESTABLISHED']],
    ['Stan serwera po otrzymaniu SYN i wysłaniu SYN-ACK', 'SYN_RECEIVED', ['SYN_SENT', 'ESTABLISHED', 'LISTEN']],
    ['Stan gniazda serwera po listen()', 'LISTEN', ['SYN_SENT', 'CLOSED', 'ESTABLISHED']],
    ['Stan strony, która zamknęła pierwsza i otrzymała już FIN drugiej strony', 'TIME_WAIT', ['CLOSE_WAIT', 'LAST_ACK', 'LISTEN']],
    ['Stan strony, która otrzymała FIN, a aplikacja jeszcze nie wywołała close()', 'CLOSE_WAIT', ['TIME_WAIT', 'FIN_WAIT_2', 'SYN_SENT']],
    ['Stan po wysłaniu własnego FIN, przed otrzymaniem ACK', 'FIN_WAIT_1', ['FIN_WAIT_2', 'CLOSE_WAIT', 'LAST_ACK']],
    ['Stan po otrzymaniu ACK na nasz FIN, ale przed FIN drugiej strony', 'FIN_WAIT_2', ['FIN_WAIT_1', 'TIME_WAIT', 'CLOSE_WAIT']],
    ['Stan strony pasywnej po wysłaniu własnego FIN', 'LAST_ACK', ['TIME_WAIT', 'CLOSE_WAIT', 'FIN_WAIT_1']],
    ['Normalny stan wymiany danych', 'ESTABLISHED', ['SYN_SENT', 'LISTEN', 'TIME_WAIT']],
    ['Duża liczba tego stanu na serwerze oznacza zwykle wyciek gniazd w aplikacji', 'CLOSE_WAIT', ['TIME_WAIT', 'ESTABLISHED', 'LISTEN']],
    ['Nagły wzrost tego stanu na serwerze może oznaczać SYN flood', 'SYN_RECEIVED', ['SYN_SENT', 'CLOSE_WAIT', 'FIN_WAIT_2']],
    ['Wiele połączeń klienta w tym stanie oznacza, że cel nie odpowiada na SYN', 'SYN_SENT', ['SYN_RECEIVED', 'TIME_WAIT', 'LAST_ACK']],
    ['Stan, w którym nie ma żadnego połączenia (punkt startowy i końcowy)', 'CLOSED', ['LISTEN', 'TIME_WAIT', 'ESTABLISHED']],
    ['Stan trwający na Linuksie 60 s po aktywnym zamknięciu', 'TIME_WAIT', ['CLOSE_WAIT', 'FIN_WAIT_2', 'LAST_ACK']],
  ];
  for (const [q, a, w] of ST) add(`${q} to:`, a, w, 'RFC 9293.');

  // 6) Fakty (50)
  const facts = [
    ['Ile segmentów liczy uzgodnienie połączenia TCP?', 'Trzy: SYN, SYN-ACK, ACK', ['Dwa: SYN, ACK', 'Cztery', 'Jeden'], 'Three-way handshake.'],
    ['Ile RTT kosztuje sam handshake TCP przed wysłaniem danych?', '1 RTT', ['0 RTT', '2 RTT', '3 RTT'], 'Dane mogą iść z trzecim segmentem.'],
    ['Ile dodatkowych RTT dodaje pełny handshake TLS 1.3?', '1 RTT', ['2 RTT', '0 RTT', '3 RTT'], 'TLS 1.2: 2 RTT.'],
    ['Dlaczego ack w SYN-ACK to ISN klienta + 1?', 'Bo flaga SYN zużywa jeden numer sekwencyjny', ['Bo pierwszy bajt danych ma numer 0', 'Bo serwer dodaje losową wartość', 'Bo tak każe IP'], 'Podobnie FIN.'],
    ['Który dokument jest aktualną specyfikacją TCP?', 'RFC 9293', ['RFC 793', 'RFC 2616', 'RFC 9000'], 'Z 2022 r., zastąpił RFC 793.'],
    ['Dlaczego ISN musi być nieprzewidywalny?', 'Utrudnia wstrzykiwanie sfałszowanych segmentów i podszywanie się', ['Przyspiesza transmisję', 'Zmniejsza MTU', 'Jest wymagany przez DNS'], 'RFC 6528.'],
    ['Gdzie negocjuje się MSS, window scale i SACK?', 'W segmentach SYN i SYN-ACK', ['W każdym segmencie', 'W FIN', 'W ICMP'], 'Tylko na starcie.'],
    ['Co oznacza opcja „sackOK” w SYN?', 'Nadawca obsługuje selektywne potwierdzenia (SACK)', ['Połączenie jest szyfrowane', 'Okno jest zerowe', 'Pakiet jest fragmentem'], 'RFC 2018.'],
    ['Co oznacza „wscale 7”?', 'Pole okna będzie mnożone przez 2^7 = 128', ['Okno ma 7 bajtów', '7 retransmisji', 'TTL 7'], 'RFC 7323.'],
    ['Jaki MSS ogłosi host z MTU 1500 (IPv4)?', '1460', ['1500', '1480', '1440'], 'MTU − 40.'],
    ['Do czego służą znaczniki czasu TCP (TS val/ecr)?', 'Do pomiaru RTT i ochrony przed zawinięciem numerów sekwencyjnych', ['Do synchronizacji zegara systemowego', 'Do szyfrowania', 'Do logowania w SIEM'], 'PAWS.'],
    ['Jak tcpdump oznacza SYN-ACK?', '[S.]', ['[S]', '[R.]', '[F.]'], 'Kropka = ACK.'],
    ['Jak tcpdump oznacza reset z potwierdzeniem?', '[R.]', ['[S.]', '[P.]', '[.]'], 'Odpowiedź na SYN do zamkniętego portu.'],
    ['Co host odsyła na SYN do portu, na którym nikt nie nasłuchuje?', 'RST', ['SYN-ACK', 'Nic', 'ICMP Echo Reply'], 'Port zamknięty.'],
    ['Co klient widzi, gdy firewall robi DROP na SYN?', 'Brak odpowiedzi i retransmisje SYN do timeoutu', ['Natychmiastowy RST', 'ICMP port unreachable', 'SYN-ACK bez danych'], 'Cisza.'],
    ['Czym różni się REJECT od DROP?', 'REJECT odsyła odpowiedź (RST lub ICMP), DROP porzuca po cichu', ['DROP jest szybszy dla klienta', 'REJECT działa tylko w UDP', 'Niczym'], 'Szybki błąd vs timeout.'],
    ['Gdzie zwykle stosuje się DROP, a gdzie REJECT?', 'DROP na granicy z Internetem, REJECT wewnątrz sieci', ['Odwrotnie', 'DROP wszędzie', 'REJECT tylko na serwerach DNS'], 'Kompromis ukrycia i diagnozy.'],
    ['Jaki filtr Wiresharka pokaże tylko pierwsze SYN-y?', 'tcp.flags.syn == 1 && tcp.flags.ack == 0', ['tcp.flags.reset == 1', 'tcp.len > 0', 'tcp.flags.fin == 1'], 'Bez SYN-ACK.'],
    ['Jaki filtr pokaże retransmitowane SYN-y?', 'tcp.analysis.retransmission && tcp.flags.syn == 1', ['tcp.flags.push == 1', 'tcp.window_size == 0', 'icmp'], 'Cel milczy.'],
    ['Co to jest SYN flood?', 'Zalewanie serwera SYN-ami, by wypełnić kolejkę połączeń półotwartych', ['Zbyt duże MTU', 'Duża liczba FIN', 'Atak na DNS'], 'DoS warstwy 4.'],
    ['Jak działają SYN cookies?', 'Serwer koduje stan połączenia w swoim ISN zamiast trzymać go w kolejce', ['Wysyła ciasteczko HTTP', 'Szyfruje SYN', 'Wyłącza retransmisje'], 'Stan odtwarzany z ACK.'],
    ['Domyślna wartość net.ipv4.tcp_syncookies na Linuksie:', '1 — cookies używane przy przepełnieniu kolejki SYN', ['0 — wyłączone', '2 — zawsze', 'Brak takiego parametru'], 'Sprawdzone w labie.'],
    ['Domyślna wartość net.ipv4.tcp_syn_retries:', '6', ['2', '3', '15'], 'Sprawdzone w labie.'],
    ['Domyślna wartość net.ipv4.tcp_synack_retries:', '5', ['1', '6', '15'], 'Serwer ponawia SYN-ACK.'],
    ['Co wprowadza tcp_syn_linear_timeouts w nowszych jądrach?', 'Pierwsze retransmisje SYN co stałe RTO (1 s) zamiast podwajania', ['Wyłącza retransmisje', 'Szyfruje SYN', 'Zmienia MSS'], 'Zmierzone: 0, 1, 2, 3, 4, 5, 7 s.'],
    ['Jaki komunikat w dmesg sygnalizuje przepełnienie kolejki SYN?', '„possible SYN flooding on port … Sending cookies”', ['„Out of memory”', '„NETDEV WATCHDOG”', '„nf_conntrack: table full”'], 'Sygnał dla SOC.'],
    ['Który licznik pokazuje wysłane SYN cookies?', 'TcpExtSyncookiesSent (nstat)', ['TcpOutRsts', 'IpForwDatagrams', 'TcpPassiveOpens'], 'nstat -az.'],
    ['Jak w Zeek conn.log wygląda próba połączenia bez odpowiedzi?', 'Stan S0', ['Stan SF', 'Stan REJ', 'Stan RSTO'], 'SF = normalne zakończenie.'],
    ['Jak w Zeek conn.log wygląda odrzucenie RST?', 'Stan REJ', ['Stan S0', 'Stan SF', 'Stan OTH'], 'Port zamknięty.'],
    ['Skan portów w ruchu sieciowym to najczęściej:', 'Wiele SYN z jednego źródła do wielu portów, mało pełnych połączeń', ['Wiele FIN z serwera', 'Duże pakiety UDP', 'Retransmisje danych'], 'Wskaźnik rekonesansu.'],
    ['Dlaczego health check TCP może zwrócić „zdrowy” dla zawieszonej aplikacji?', 'Handshake obsługuje jądro, nie aplikacja', ['Bo TCP jest szyfrowany', 'Bo health check używa UDP', 'Nie może'], 'Używaj HTTP health.'],
    ['Co oznacza hikari connection-timeout?', 'Czas oczekiwania wątku na wolne połączenie z puli', ['Czas handshake TCP', 'Czas zapytania SQL', 'Czas życia połączenia'], 'Inny niż connectTimeout JDBC.'],
    ['W jakich jednostkach podaje się connectTimeout w URL PostgreSQL JDBC?', 'W sekundach', ['W milisekundach', 'W minutach', 'W RTT'], 'Częsta pomyłka.'],
    ['Co robi Socket.setSoTimeout(5000)?', 'Ustawia timeout odczytu (read), nie połączenia', ['Ustawia connect timeout', 'Zamyka gniazdo po 5 s', 'Ustawia keepalive'], 'Connect timeout podaje się w connect().'],
    ['Jak ustawić connect timeout w java.net.http.HttpClient?', 'HttpClient.newBuilder().connectTimeout(Duration)', ['HttpRequest.timeout()', 'System.setProperty("timeout")', 'Nie da się'], 'Request timeout to inna rzecz.'],
    ['Pojedyncza utrata SYN opóźnia nawiązanie połączenia o co najmniej:', 'ok. 1 s (początkowe RTO)', ['ok. 1 ms', 'ok. 200 ms', 'ok. 1 min'], 'Wpływ na p99.'],
    ['Co to jest połączenie półotwarte (half-open) w kontekście handshake?', 'Serwer wysłał SYN-ACK i czeka na ACK', ['Połączenie po FIN jednej strony', 'Połączenie bez TLS', 'Połączenie UDP'], 'Kolejka SYN.'],
    ['Czym jest TCP Fast Open?', 'Wysyłaniem danych już w SYN przy kolejnych połączeniach (z cookie)', ['Szybszym zamykaniem połączeń', 'Wyłączeniem handshake', 'Zwiększeniem MSS'], 'RFC 7413.'],
    ['Jakie ryzyko niosą dane w SYN (TFO) i 0-RTT?', 'Możliwość powtórzenia (replay) — tylko dla operacji idempotentnych', ['Utrata szyfrowania', 'Zbyt duże pakiety', 'Brak'], 'Duplikaty.'],
    ['Wireshark pokazuje seq=1 dla pierwszego bajtu danych, bo:', 'Używa numerów względnych (od ISN)', ['ISN zawsze wynosi 0', 'Pomija SYN', 'To błąd przechwytu'], 'tcp.seq_raw = wartość bezwzględna.'],
    ['Pole okna w samym SYN jest:', 'Nieskalowane — skalowanie działa po handshake', ['Skalowane przez wscale', 'Zawsze 0', 'Zawsze 65535'], 'RFC 7323.'],
    ['Co oznacza RST w trakcie istniejącego połączenia?', 'Natychmiastowe przerwanie; Java zgłosi Connection reset', ['Normalne zamknięcie', 'Prośbę o retransmisję', 'Zmianę okna'], 'Lekcja 07 i 09.'],
    ['W Kubernetes Connection refused tuż po wdrożeniu najczęściej oznacza:', 'Ruch trafił do poda, którego aplikacja jeszcze/już nie nasłuchuje', ['Błąd DNS', 'Pełny dysk', 'Wygasły certyfikat'], 'Readiness i graceful shutdown.'],
    ['Który typ wyjątku ma sens ponawiać w INNEJ instancji usługi?', 'ConnectException: Connection refused', ['IllegalArgumentException', 'NullPointerException', 'SSLHandshakeException z powodu złego certyfikatu'], 'Instancja nie przyjmuje połączeń.'],
    ['Przy których błędach retry zwykle nie pomoże?', 'NoRouteToHost / Network unreachable — problem konfiguracji sieci', ['Krótkotrwała utrata pakietów', 'Restart jednej instancji', 'Chwilowe przeciążenie'], 'Eskaluj.'],
    ['Co mierzyć w logach, by odróżnić odmowę od ciszy?', 'Czas od startu connect() do wyjątku', ['Rozmiar pakietu', 'Numer portu klienta', 'Wersję JDK'], '0 ms vs pełny timeout.'],
    ['Firewall stanowy przepuszcza SYN-ACK, bo:', 'Widział wcześniej SYN wychodzący i śledzi połączenie (conntrack)', ['Przepuszcza wszystko', 'SYN-ACK nie jest filtrowany', 'Ma regułę dla portu 0'], 'Asymetria routingu to psuje.'],
    ['Dlaczego asymetryczny routing przez stanowy firewall psuje handshake?', 'Firewall widzi tylko SYN-ACK bez SYN i odrzuca go jako nieznane połączenie', ['Bo zmienia MSS', 'Bo wyłącza SACK', 'Nie psuje'], 'Stan INVALID.'],
    ['Opcja NOP w SYN służy do:', 'Wyrównania kolejnych opcji do granicy 4 bajtów', ['Wyłączenia opcji', 'Szyfrowania', 'Oznaczenia końca połączenia'], 'No-Operation.'],
    ['Pierwszy SYN w labie miał win 64240. Skąd ta liczba?', '44 × 1460 (wielokrotność MSS) — domyślne okno początkowe Linuksa', ['Maksymalne okno TCP', 'Losowa wartość', 'MTU × 40'], '64240 = 44 × 1460.'],
    ['Ile mniej więcej trwa nieudany ARP, zanim Java zgłosi NoRouteToHostException dla adresu w tej samej podsieci?', 'ok. 3 s', ['ok. 0 ms', 'ok. 2 min', 'ok. 21 s'], 'Zmierzone w labie (3072 ms).'],
    ['Co ogłasza strona w opcji MSS?', 'Największy ładunek TCP, jaki chce odbierać w jednym segmencie', ['Rozmiar okna', 'MTU interfejsu', 'Liczbę retransmisji'], 'Każda strona ogłasza swój.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
