// Quiz (100 pytan) do lekcji _ns_04/08_KeepaliveNagleDelayedAck.
const { quizBuilder } = require('./lib.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111548);
  const s = (x) => String(x);
  const det = (i, v, c) => i + v * c;

  // 1) Czas wykrycia (10)
  for (const [i, v, c] of [[7200, 75, 9], [60, 10, 3], [300, 30, 5], [30, 5, 4], [2, 2, 3], [120, 20, 6], [600, 60, 5], [10, 1, 10], [45, 15, 2], [1800, 75, 9]]) {
    const val = `${det(i, v, c)} s`;
    add(`TCP keepalive: idle ${i} s, interwał ${v} s, ${c} sond. Po ilu sekundach ciszy martwy partner zostanie wykryty?`, val, [`${i} s`, `${i + v} s`, `${v * c} s`, `${i * c} s`, `${det(i, v, c) * 2} s`].filter((x) => x !== val), 'idle + interwał × sondy.');
  }
  // 2) Czy wpis przetrwa (8)
  for (const [idle, dev] of [[7200, 350], [60, 350], [300, 60], [200, 240], [30, 60], [400, 350], [3600, 3600], [10, 5]]) {
    const ok = idle < dev;
    add(`Idle timeout urządzenia ${dev} s, pierwsza sonda keepalive po ${idle} s ciszy. Czy wpis przetrwa długą ciszę?`, ok ? 'Tak — sonda przyjdzie przed wygaśnięciem' : 'Nie — wpis wygaśnie przed pierwszą sondą', ['Tak — sonda przyjdzie przed wygaśnięciem', 'Nie — wpis wygaśnie przed pierwszą sondą', 'Zależy tylko od Nagle’a', 'Keepalive nie ma wpływu na urządzenia'], 'Sonda < idle timeout.');
  }
  // 3) Koszt Nagle (6)
  for (const [n, d] of [[1000, 40], [1000, 200], [50, 40], [20000, 40], [10, 200], [500, 40]]) {
    const v = `${(n * d) / 1000} s`;
    add(`${n} sekwencyjnych wywołań write-write-read, delayed ACK ${d} ms. Ile czasu zmarnuje zakleszczenie Nagle + delayed ACK?`, v, [`${(n * d) / 1000 / 2} s`, `${n / 1000} s`, `${(n * d) / 100} s`, '0 s'].filter((x) => x !== v), 'n × opóźnienie ACK.');
  }
  // 4) Lab (8)
  const L = [
    ['Wynik drugiego żądania domyślnego HttpClient po 8 s ciszy (NAT 5 s)', 'HttpTimeoutException po ok. 5004 ms', ['HTTP 200 po 4 ms', 'ConnectException natychmiast', 'UnknownHostException']],
    ['Wynik z -Djdk.httpclient.keepalive.timeout=3', 'HTTP 200 po ok. 4 ms (nowe połączenie)', ['Timeout po 5 s', 'Connection reset', 'BindException']],
    ['Wynik surowego gniazda bez keepalive po 8 s ciszy', 'Read timed out po ok. 5006 ms', ['OK po 1 ms', 'Connection refused', 'Broken pipe']],
    ['Wynik gniazda z TCP keepalive co 2 s', 'OK po ok. 1 ms', ['Read timed out', 'Connection reset', 'No route to host']],
    ['Średni czas wymiany z Nagle’em (write-write-read)', 'ok. 44 ms', ['ok. 0,19 ms', 'ok. 200 ms', 'ok. 5 s']],
    ['Średni czas wymiany z TCP_NODELAY', 'ok. 0,19 ms', ['ok. 44 ms', 'ok. 40 ms', 'ok. 1 s']],
    ['Jak w labie zasymulowano idle timeout NAT?', 'nf_conntrack_tcp_timeout_established=5 + DROP INVALID', ['tc netem loss 100%', 'iptables REJECT na porcie 8080', 'Zmiana MTU']],
    ['Dlaczego drugie żądanie nie dostało RST, tylko timeout?', 'Router porzucał pakiety nieznanego połączenia (DROP INVALID)', ['Bo serwer był wyłączony', 'Bo DNS nie działał', 'Bo był włączony Nagle']],
  ];
  for (const [q, a, w] of L) add(`Failure Lab: ${q}?`, a, w, 'Pomiar z labu w Dockerze.');

  // 5) Fakty (68)
  const facts = [
    ['Czym jest TCP keepalive?', 'Pustymi sondami jądra po okresie ciszy, wykrywającymi martwego partnera', ['Ponownym użyciem połączenia HTTP', 'Algorytmem kontroli przeciążenia', 'Nagłówkiem HTTP'], 'SO_KEEPALIVE.'],
    ['Czym jest HTTP keep-alive?', 'Wysyłaniem wielu żądań HTTP w jednym połączeniu TCP', ['Sondami jądra', 'Szyfrowaniem połączenia', 'Kompresją'], 'Połączenie trwałe.'],
    ['Domyślny tcp_keepalive_time w Linuksie:', '7200 s', ['60 s', '75 s', '350 s'], '2 godziny.'],
    ['Domyślny tcp_keepalive_intvl:', '75 s', ['7200 s', '10 s', '1 s'], 'Odstęp sond.'],
    ['Domyślny tcp_keepalive_probes:', '9', ['3', '15', '1'], 'Liczba sond.'],
    ['Po jakim czasie domyślny keepalive Linuksa wykryje martwego partnera?', 'ok. 2 h 11 min', ['ok. 1 min', 'ok. 15 min', 'nigdy'], '7200 + 9 × 75.'],
    ['Czy SO_KEEPALIVE jest domyślnie włączony dla gniazd Javy?', 'Nie', ['Tak', 'Tylko dla ServerSocket', 'Tylko w Windows'], 'setKeepAlive(true).'],
    ['Którą klasą ustawisz w Javie czas do pierwszej sondy per gniazdo?', 'jdk.net.ExtendedSocketOptions.TCP_KEEPIDLE', ['StandardSocketOptions.SO_LINGER', 'HttpClient.Builder', 'SocketTimeoutException'], 'JDK 11+.'],
    ['Czy opcje TCP_KEEPIDLE działają bez SO_KEEPALIVE?', 'Nie — trzeba włączyć setKeepAlive(true)', ['Tak', 'Tylko na Windows', 'Tylko w UDP'], 'Wymagane.'],
    ['Domyślny idle timeout AWS ALB:', '60 s', ['350 s', '4 min', '2 h'], 'Konfigurowalny.'],
    ['Idle timeout AWS NAT Gateway dla TCP:', '350 s', ['60 s', '7200 s', '5 s'], 'Po nim wpis znika.'],
    ['Idle timeout AWS NLB (domyślnie):', '350 s', ['60 s', '30 s', '24 h'], 'Konfigurowalny w nowszych wersjach.'],
    ['Domyślny idle timeout Azure Load Balancer:', '4 min', ['60 s', '350 s', '2 h'], 'Konfigurowalny.'],
    ['Objaw „stale connection” w kliencie Javy:', 'Pierwsze żądanie po przerwie: timeout lub Connection reset, kolejne działają', ['Każde żądanie trwa 40 ms', 'UnknownHostException', 'Wolny DNS'], 'Idle timeout.'],
    ['Zasada doboru czasów bezczynności:', 'Idle puli klienta < keep-alive serwera < idle timeout urządzeń po drodze', ['Wszystkie równe', 'Pula najdłuższa', 'Bez znaczenia'], 'Zamyka klient.'],
    ['Jak ustawić czas bezczynności połączeń w puli java.net.http?', '-Djdk.httpclient.keepalive.timeout (sekundy)', ['HttpClient.Builder.keepAlive()', 'setSoTimeout', 'Nie da się'], 'Właściwość systemowa.'],
    ['Który parametr Hikari pinguje bezczynne połączenia?', 'keepaliveTime', ['maximumPoolSize', 'connectionTimeout', 'autoCommit'], 'Np. 60 s.'],
    ['Co robi evictIdleConnections w Apache HttpClient?', 'Zamyka połączenia bezczynne dłużej niż zadany czas', ['Zwiększa pulę', 'Wyłącza keep-alive', 'Szyfruje'], 'Mniej stale connections.'],
    ['Co robi validateAfterInactivity w Apache HttpClient 5?', 'Sprawdza połączenie przed użyciem, jeśli było bezczynne dłużej niż zadany czas', ['Wyłącza walidację', 'Zamyka pulę', 'Ustawia Nagle'], 'Siatka bezpieczeństwa.'],
    ['Na czym polega algorytm Nagle’a?', 'Wstrzymuje małe segmenty, gdy są niepotwierdzone dane', ['Opóźnia ACK', 'Zwiększa okno', 'Wyłącza retransmisje'], 'RFC 896.'],
    ['Na czym polega delayed ACK?', 'Odbiorca czeka chwilę z ACK, by dołączyć go do danych lub drugiego segmentu', ['Nadawca czeka z danymi', 'Router opóźnia pakiety', 'ACK jest szyfrowany'], 'RFC 1122.'],
    ['Minimalne opóźnienie delayed ACK w Linuksie to ok.:', '40 ms', ['200 ms', '1 ms', '1 s'], 'Zmierzone 44 ms.'],
    ['Klasyczne opóźnienie delayed ACK w Windows (według dokumentacji Microsoftu) to ok.:', '200 ms', ['40 ms', '1 ms', '2 s'], 'Gorzej przy zakleszczeniu.'],
    ['Który wzorzec wywołuje zakleszczenie Nagle + delayed ACK?', 'write-write-read (dwa małe zapisy, potem odczyt)', ['write-read', 'read-read', 'jeden duży write'], 'Klasyka.'],
    ['Jak wyłączyć Nagle’a w Javie?', 'socket.setTcpNoDelay(true)', ['setKeepAlive(false)', 'setSoLinger(true, 0)', 'setReceiveBufferSize(0)'], 'TCP_NODELAY.'],
    ['Czy Nagle jest domyślnie włączony dla gniazd Javy?', 'Tak (TCP_NODELAY = false)', ['Nie', 'Tylko na Windows', 'Tylko w HTTP/2'], 'getTcpNoDelay().'],
    ['Najlepsze rozwiązanie zakleszczenia Nagle + delayed ACK:', 'Wysyłać cały komunikat jednym write() (bufor + flush), opcjonalnie TCP_NODELAY', ['Zwiększyć timeout', 'Wyłączyć ACK', 'Zmniejszyć MTU'], 'Mniej segmentów.'],
    ['Ryzyko TCP_NODELAY bez buforowania:', 'Wiele małych pakietów (tinygramy) i większe obciążenie', ['Brak', 'Utrata danych', 'Wyłączenie TLS'], 'Buforuj w aplikacji.'],
    ['Do czego służy TCP_CORK w Linuksie?', 'Wstrzymuje częściowe segmenty do „zdjęcia korka”', ['Wyłącza keepalive', 'Szyfruje dane', 'Zmienia port'], 'Składanie odpowiedzi.'],
    ['Do czego służy TCP_QUICKACK?', 'Chwilowo wymusza natychmiastowe ACK', ['Wyłącza ACK', 'Zwiększa okno', 'Włącza Nagle’a'], 'Linux.'],
    ['Jak Wireshark oznacza sondę keepalive?', '[TCP Keep-Alive]', ['[TCP Retransmission]', '[TCP Dup ACK]', '[TCP ZeroWindow]'], 'tcp.analysis.keep_alive.'],
    ['Numer sekwencyjny sondy keepalive to:', 'Następny oczekiwany minus 1', ['0', 'Losowy', 'ISN'], 'Wymusza ACK.'],
    ['Jak zobaczyć timery keepalive w Linuksie?', 'ss -tno (timer:(keepalive,…))', ['ip link', 'netstat -r', 'arp -a'], 'Opcja -o.'],
    ['Dlaczego proxy L7 może ignorować sondy TCP keepalive klienta?', 'Bo terminuje TCP i liczy bezczynność na poziomie HTTP/WebSocket', ['Bo blokuje ICMP', 'Bo nie obsługuje TCP', 'Nie ignoruje'], 'Heartbeat aplikacyjny.'],
    ['Co rozwiązuje zrywanie WebSocket za ALB po 60 s ciszy?', 'Heartbeat ping/pong częściej niż co 60 s lub dłuższy idle timeout ALB', ['TCP_NODELAY', 'Większy MTU', 'SO_LINGER(0)'], 'Ruch aplikacyjny.'],
    ['Pierwsze zapytanie JDBC rano przez NAT GW kończy się Connection reset. Najprostsza poprawka?', 'Hikari keepaliveTime krótszy niż 350 s', ['Większy heap', 'Wyłączenie puli', 'Zmiana portu bazy'], 'Ping bezczynnych.'],
    ['Dlaczego nie wydłużać idle timeoutu firewalla bez potrzeby?', 'Ograniczona tablica stanów — porzucone sesje ją zapychają (także celowo)', ['Bo spowalnia DNS', 'Bo wyłącza TLS', 'Nie ma przeciwwskazań'], 'Bezpieczeństwo i zasoby.'],
    ['Retry po „Connection reset” jest bezpieczny dla:', 'Żądań idempotentnych (lub z kluczem idempotencji)', ['Każdego POST', 'Tylko DELETE', 'Żadnego'], 'Żądanie mogło dotrzeć.'],
    ['Domyślny max-keep-alive-requests Tomcata w Spring Boot:', '100', ['1', '10 000', 'bez limitu'], 'Potem zamyka.'],
    ['Domyślny keepalive_timeout Nginx:', '75 s', ['5 s', '350 s', '2 h'], 'Konfiguracja serwera.'],
    ['Dlaczego Tomcat za ALB powinien mieć keep-alive dłuższy niż idle ALB?', 'By to ALB zamykał połączenia do backendu (unikanie błędów 502)', ['By oszczędzać RAM', 'By wyłączyć TLS', 'Nie powinien'], 'Kto zamyka, ten wygrywa wyścig.'],
    ['Stałe ~40 ms p50 w lokalnym teście żądanie–odpowiedź sugeruje:', 'Nagle + delayed ACK', ['Wolną bazę', 'Utratę pakietów', 'DNS'], 'Sprawdź zapisy.'],
    ['Gotowe klienty (Netty, gRPC-Java, Lettuce) zwykle:', 'Włączają TCP_NODELAY domyślnie', ['Wymuszają Nagle’a', 'Wyłączają TCP', 'Używają UDP'], 'Protokoły RPC.'],
    ['Kiedy zostawić Nagle’a włączonego?', 'Przy strumieniach drobnych zapisów, gdzie opóźnienie nie ma znaczenia (np. logi)', ['Przy RPC', 'Przy bazach danych', 'Przy grach'], 'Mniej pakietów.'],
    ['Co to jest stale connection?', 'Połączenie uznawane przez strony za żywe, zapomniane przez urządzenie po drodze', ['Połączenie w TIME_WAIT', 'Połączenie bez TLS', 'Połączenie UDP'], 'Idle timeout.'],
    ['Co się dzieje z pakietem nieznanego połączenia na NAT z DROP INVALID?', 'Jest porzucany — klient czeka do timeoutu', ['Dostaje RST zawsze', 'Jest przekazany', 'Zmienia port'], 'Lab.'],
    ['Co zobaczy klient, gdy LB odpowie na nieznane połączenie RST?', 'Connection reset', ['Read timed out', 'UnknownHostException', 'Connection refused przy connect'], 'Np. NLB.'],
    ['TCP keepalive po stronie serwera pomaga, gdy:', 'Klienci znikają bez FIN (mobilni) i trzeba sprzątnąć połączenia', ['Serwer wysyła duże pliki', 'DNS jest wolny', 'Brakuje portów'], 'Wykrycie martwych.'],
    ['Heartbeat aplikacyjny ma przewagę nad TCP keepalive, bo:', 'Sprawdza także aplikację i przechodzi przez proxy L7', ['Jest szybszy w jądrze', 'Nie wymaga sieci', 'Nie ma przewagi'], 'Ping/pong.'],
    ['Zbyt częste sondy keepalive na urządzeniach mobilnych powodują:', 'Zużycie baterii i transferu', ['Utratę danych', 'Błędy TLS', 'Nic'], 'Dobieraj interwały.'],
    ['Opcja gRPC-Java dla heartbeat:', 'keepAliveTime w kanale', ['maxInboundMessageSize', 'usePlaintext', 'directExecutor'], 'Ping HTTP/2.'],
    ['Reactor Netty: parametr ograniczający bezczynność połączeń w puli:', 'maxIdleTime w ConnectionProvider', ['wiretap', 'compress', 'secure'], 'WebClient.'],
    ['TCP keepalive wysyła dane aplikacji?', 'Nie — puste sondy (lub 1 bajt śmieci)', ['Tak, ostatni komunikat', 'Tak, nagłówki HTTP', 'Tak, ping ICMP'], 'Na poziomie TCP.'],
    ['Czy ICMP ping podtrzyma wpis TCP w NAT?', 'Nie — wpis dotyczy konkretnej krotki TCP', ['Tak', 'Tylko w IPv6', 'Tylko w LB'], 'Inna krotka.'],
    ['W którym miejscu zmierzyć, czy urządzenie zapomniało połączenie?', 'conntrack -L na routerze / logi LB / przechwyt po obu stronach', ['jstack', 'dig', 'ulimit'], 'Dowód.'],
    ['Dlaczego starszy Windows i Linux różnią się czasem zakleszczenia Nagle?', 'Różne domyślne opóźnienia delayed ACK (200 vs ok. 40 ms)', ['Różne MTU', 'Różne porty', 'Nie różnią się'], 'Odbiorca decyduje.'],
    ['Co mówi pole timer:(keepalive,58sec,0) w ss?', 'Do najbliższej sondy 58 s, wysłano 0 sond bez odpowiedzi', ['RTO = 58 s', 'TIME_WAIT 58 s', 'Okno 58'], 'ss -o.'],
    ['Co robi TCP_USER_TIMEOUT w porównaniu z keepalive?', 'Ogranicza czas niepotwierdzonych danych (gdy wysyłamy), keepalive działa w ciszy', ['To samo', 'Wyłącza keepalive', 'Zmienia MSS'], 'Uzupełniają się.'],
    ['Długie połączenia przez NAT operatora komórkowego (CGNAT) często mają idle timeout:', 'Krótki — nawet kilka minut lub mniej', ['Kilka dni', 'Brak', 'Dokładnie 2 h'], 'Heartbeat w aplikacjach mobilnych.'],
    ['Domyślne zachowanie java.net.http bez ustawień: czy zamyka bezczynne połączenia?', 'Tak — po czasie jdk.httpclient.keepalive.timeout (domyślna wartość JDK)', ['Nigdy', 'Po każdym żądaniu', 'Po 2 h zawsze'], 'Ustaw poniżej idle LB.'],
    ['Pierwsze żądanie po weekendzie pada, kolejne działają — co sprawdzić najpierw?', 'Idle timeouty LB/NAT i konfigurację bezczynności puli', ['Certyfikat TLS', 'Rozmiar heap', 'Strefę czasową'], 'Klasyka.'],
    ['Co oznacza „NoHttpResponseException” w Apache HttpClient zwykle?', 'Serwer zamknął połączenie z puli bez odpowiedzi (wyścig keep-alive)', ['DNS nie działa', 'Zły certyfikat', 'Brak portów'], 'Walidacja/retry.'],
    ['Delayed ACK wysyła ACK najpóźniej przy:', 'Co drugim pełnym segmencie lub po wygaśnięciu timera', ['Każdym bajcie', 'Co 100 segmentach', 'Tylko przy FIN'], 'Kompromis.'],
    ['Jak sprawdzić w Javie, czy Nagle jest włączony?', 'socket.getTcpNoDelay() == false', ['socket.getKeepAlive()', 'socket.isBound()', 'socket.getSoLinger()'], 'Domyślnie false.'],
    ['Keepalive ustawiony globalnie sysctl dotyczy:', 'Wszystkich gniazd z SO_KEEPALIVE na hoście (w namespace)', ['Tylko Javy', 'Tylko UDP', 'Tylko serwerów'], 'Per gniazdo lepiej.'],
    ['Najprostsza „siatka bezpieczeństwa” na stale connection w kliencie HTTP:', 'Retry idempotentnych żądań', ['Wyłączenie puli', 'Restart JVM', 'Większy timeout'], 'Plus właściwe czasy.'],
    ['Czy zwiększenie read timeoutu rozwiąże stale connection przez NAT z DROP?', 'Nie — tylko wydłuży oczekiwanie przed błędem', ['Tak', 'Tak, przy 60 s', 'Tylko w HTTP/2'], 'Przyczyna to idle timeout.'],
    ['Który moduł JDK zawiera ExtendedSocketOptions?', 'jdk.net', ['java.sql', 'java.desktop', 'jdk.httpserver'], 'Standardowy moduł JDK.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
