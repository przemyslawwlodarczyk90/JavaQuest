// Quiz (100 pytan) do lekcji _ns_04/09_JavaNetworkExceptionsDecoded.
const { quizBuilder } = require('./lib.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111549);
  const EX = ['ConnectException: Connection refused', 'SocketTimeoutException: Connect timed out', 'NoRouteToHostException: No route to host', 'SocketException: Network is unreachable',
    'UnknownHostException', 'SocketTimeoutException: Read timed out', 'SocketException: Connection reset', 'SocketException: Broken pipe',
    'SSLException: Unsupported or unrecognized SSL message', 'SSLHandshakeException: PKIX path building failed'];
  const pick = (i) => [EX[(i + 1) % 10], EX[(i + 4) % 10], EX[(i + 7) % 10]];

  // 1) Scenariusz → wyjatek (20)
  const S = [
    ['SYN dostaje odpowiedź RST (nikt nie nasłuchuje)', 0], ['SYN dostaje ICMP port-unreachable', 0], ['firewall porzuca SYN (DROP)', 1], ['host docelowy wyłączony, brak odpowiedzi', 1],
    ['firewall odpowiada ICMP host-prohibited', 2], ['adres w lokalnej podsieci nie odpowiada na ARP', 2], ['klient nie ma trasy domyślnej', 3], ['brak trasy do sieci VPN w tablicy klienta', 3],
    ['nazwa ma literówkę (NXDOMAIN)', 4], ['resolver DNS w kontenerze nie odpowiada', 4], ['serwer przyjął połączenie i nie odpowiada przez soTimeout', 5], ['serwer czeka na wolną bazę dłużej niż read timeout', 5],
    ['serwer wysyła RST w trakcie odpowiedzi', 6], ['load balancer zapomniał bezczynne połączenie i odpowiada RST', 6], ['klient zapisuje dane po tym, jak serwer zamknął połączenie', 7], ['serwer odrzucił za duże body i zamknął, a klient wysyła dalej', 7],
    ['HTTPS wysłany na port 80 (HTTP)', 8], ['klient TLS łączy się z proxy bez TLS', 8], ['serwer ma certyfikat self-signed', 9], ['certyfikat wystawiło firmowe CA nieznane JVM', 9],
  ];
  S.forEach(([q, i]) => add(`Jaki wyjątek zobaczy Java, gdy: ${q}?`, EX[i], pick(i), 'Mapa wyjątków z lekcji.'));

  // 2) Wyjatek → obraz w przechwycie (10)
  const IMG = ['SYN → RST,ACK', 'SYN, SYN, SYN… bez odpowiedzi', 'SYN → ICMP typ 3 (host prohibited)', 'brak ruchu — błąd lokalny', 'DNS: NXDOMAIN / SERVFAIL / brak odpowiedzi',
    'połączenie zestawione, potem cisza', 'RST w trakcie połączenia', 'FIN/RST od serwera, potem nasze dane', 'ClientHello → odpowiedź nie-TLS', 'ClientHello → Certificate → Alert od klienta'];
  EX.forEach((e, i) => add(`Jak w przechwycie wygląda zwykle „${e}”?`, IMG[i], [IMG[(i + 2) % 10], IMG[(i + 5) % 10], IMG[(i + 8) % 10]], 'Obraz w pakietach.'));

  // 3) Czas z labu (10)
  const T = ['9 ms', '3003 ms', '2 ms', '0 ms', '5 ms', '2004 ms', '5 ms', '326 ms', '163 ms', '77 ms'];
  const TW = ['ok. 2 min', '21 s', '60 s', '1 s'];
  EX.forEach((e, i) => add(`Po ilu ms zgłoszono w labie „${e}”?`, T[i], [...new Set([...TW, T[(i + 1) % 10], T[(i + 3) % 10]])].filter((x) => x !== T[i]), 'Pomiar z labu (connect timeout 3 s, soTimeout 2 s).'));

  // 4) Warstwa (8)
  const LAY = [
    ['Network is unreachable', 'Sieciowa (L3) — lokalna tablica routingu'], ['NoRouteToHostException', 'Sieciowa (L3) — ICMP/ARP'],
    ['Connection refused', 'Transportowa (L4) — RST'], ['Connect timed out', 'Transportowa (L4) — brak SYN-ACK (często filtrowanie)'],
    ['UnknownHostException', 'Aplikacyjna — DNS'], ['SSLHandshakeException', 'Prezentacji/aplikacji — TLS'],
    ['Read timed out', 'Aplikacja drugiej strony (transport działa)'], ['Connection reset', 'Transportowa (L4) — RST w trakcie'],
  ];
  const LW = ['Fizyczna (L1)', 'Łącza danych (L2) — VLAN', 'Aplikacyjna — DNS', 'Transportowa (L4) — RST', 'Sieciowa (L3) — ICMP/ARP', 'Prezentacji/aplikacji — TLS'];
  for (const [e, a] of LAY) add(`Której warstwy dotyczy najczęściej „${e}”?`, a, LW.filter((x) => x !== a), 'Mapowanie na model warstwowy.');

  // 5) Reakcja (8)
  const R = [
    ['Connection refused od jednej instancji', 'Ponów do innej instancji (z backoffem)'], ['UnknownHostException NXDOMAIN', 'Nie ponawiaj — popraw nazwę/konfigurację DNS'],
    ['SSLHandshakeException PKIX', 'Nie ponawiaj — dodaj właściwe CA lub napraw łańcuch'], ['Read timed out dla POST bez klucza idempotencji', 'Nie ponawiaj automatycznie — sprawdź status operacji'],
    ['Connection reset dla GET', 'Ponów (idempotentne)'], ['Connect timed out do wielu celów naraz', 'Circuit breaker i eskalacja do sieci'],
    ['NoRouteToHostException po 2 ms', 'Nie ponawiaj — sprawdź firewall REJECT'], ['SSLException Unsupported SSL message', 'Popraw schemat/port w URL'],
  ];
  const RW = ['Ponów natychmiast w pętli', 'Wyłącz weryfikację certyfikatów', 'Zwiększ heap JVM', 'Ponów (idempotentne)', 'Popraw schemat/port w URL', 'Circuit breaker i eskalacja do sieci'];
  for (const [e, a] of R) add(`Właściwa reakcja na: ${e}?`, a, RW.filter((x) => x !== a), 'Polityka ponowień.');

  // 6) Fakty (44)
  const facts = [
    ['Co oznacza komunikat UnknownHostException „Name or service not known”?', 'NXDOMAIN — nazwa nie istnieje', ['DNS nieosiągalny', 'Zły certyfikat', 'Port zamknięty'], 'glibc EAI_NONAME.'],
    ['Co oznacza „Temporary failure in name resolution”?', 'DNS nie odpowiedział lub zwrócił SERVFAIL', ['Nazwa nie istnieje', 'Brak trasy', 'RST'], 'EAI_AGAIN — zmierzone w labie.'],
    ['Komunikat UnknownHostException na Windows przy NXDOMAIN:', 'No such host is known', ['Connection refused', 'Network is unreachable', 'Broken pipe'], 'Inny system.'],
    ['Jaki wyjątek java.net.http zgłasza przy przekroczeniu connectTimeout?', 'HttpConnectTimeoutException', ['HttpTimeoutException „request timed out”', 'UncheckedIOException', 'IllegalStateException'], 'Podklasa HttpTimeoutException.'],
    ['Jaki wyjątek java.net.http zgłasza, gdy odpowiedź nie przyszła w HttpRequest.timeout()?', 'HttpTimeoutException: request timed out', ['HttpConnectTimeoutException', 'ConnectException', 'SSLException'], 'Timeout żądania.'],
    ['Jak Spring RestTemplate/RestClient opakowuje błędy I/O?', 'ResourceAccessException („I/O error on … request”)', ['HttpClientErrorException', 'NullPointerException', 'BeanCreationException'], 'Przyczyna w getCause().'],
    ['Co zwykle oznacza PrematureCloseException w Reactor Netty?', 'Połączenie zamknięte przez drugą stronę/LB przed odpowiedzią (np. stale connection)', ['Błąd DNS', 'Zły certyfikat', 'Pełny dysk'], 'Lekcja 08.'],
    ['SQLTransientConnectionException z Hikari bez przyczyny sieciowej oznacza:', 'Wyczerpaną pulę połączeń', ['Awarię sieci', 'Błąd DNS', 'Zły certyfikat'], 'Wolne zapytania/wyciek.'],
    ['Dlaczego Broken pipe pojawia się z opóźnieniem?', 'write() kopiuje do bufora jądra; błąd zgłasza dopiero zapis po RST', ['Bo Java buforuje wyjątki', 'Bo DNS jest wolny', 'Nie pojawia się z opóźnieniem'], 'W labie 326 ms.'],
    ['Czy po Read timed out serwer mógł wykonać operację?', 'Tak — mogła spóźnić się tylko odpowiedź', ['Nie, nigdy', 'Tylko dla GET', 'Tylko w HTTP/2'], 'Idempotencja.'],
    ['Najczęstsza przyczyna Connection refused w Kubernetes:', 'Pod, którego aplikacja jeszcze/już nie nasłuchuje', ['Wygasły certyfikat', 'Brak DNS', 'Zbyt duże MTU'], 'Readiness, graceful shutdown.'],
    ['Connection refused po 0–10 ms oznacza, że:', 'Host jest osiągalny i aktywnie odmówił', ['Host nie istnieje', 'Pakiety giną', 'DNS nie działa'], 'Szybka odmowa.'],
    ['Connect timed out równy skonfigurowanemu timeoutowi oznacza:', 'Ciszę — SYN bez odpowiedzi', ['Aktywną odmowę', 'Błąd TLS', 'Brak nazwy'], 'DROP, brak hosta.'],
    ['ICMP typ 3 kod 10 to:', 'Host administratively prohibited', ['Port unreachable', 'Time exceeded', 'Echo reply'], 'REJECT icmp-host-prohibited.'],
    ['ICMP typ 3 kod 3 to:', 'Port unreachable', ['Host unreachable', 'Fragmentation needed', 'Network unreachable'], 'Java: Connection refused.'],
    ['Które polecenie pokaże łańcuch certyfikatów serwera?', 'openssl s_client -connect host:443 -servername host -showcerts', ['dig host', 'ss -ltnp', 'traceroute host'], 'Diagnoza TLS.'],
    ['Co oznacza „No subject alternative names matching IP address”?', 'Łączysz się po IP, a certyfikat obejmuje tylko nazwy DNS', ['Certyfikat wygasł', 'Port zamknięty', 'Zły CA'], 'Weryfikacja nazwy.'],
    ['„Received fatal alert: handshake_failure” zwykle oznacza:', 'Brak wspólnych szyfrów/protokołów lub wymagany certyfikat klienta', ['Zły DNS', 'Pełną kolejkę accept', 'Brak trasy'], 'Negocjacja TLS.'],
    ['Dlaczego nie wyłączać weryfikacji certyfikatów („trust all”)?', 'Umożliwia atak MITM — każdy może podszyć się pod serwer', ['Bo spowalnia aplikację', 'Bo nie działa w Javie', 'Można w produkcji'], 'Sonar S4830.'],
    ['Bezpieczne rozwiązanie PKIX dla firmowego CA:', 'Dodać CA do truststore (keytool -importcert / SSL bundles)', ['TrustManager akceptujący wszystko', 'Wyłączenie HostnameVerifier', 'Przejście na HTTP'], 'Właściwe zaufanie.'],
    ['Nagłe błędy PKIX bez zmian w aplikacji mogą oznaczać:', 'Przechwycenie TLS (proxy inspekcji lub MITM) albo zmianę CA dostawcy', ['Brak RAM', 'Zły port', 'Wolną bazę'], 'Eskaluj.'],
    ['Pierwsze polecenie przy Connection refused:', 'ss -ltnp na hoście docelowym', ['openssl s_client', 'dig', 'jstat'], 'Czy nasłuchuje.'],
    ['Pierwsze polecenie przy UnknownHostException w kontenerze:', 'dig nazwa (z wnętrza kontenera) i cat /etc/resolv.conf', ['ss -ltnp na serwerze', 'ping 8.8.8.8 zawsze', 'jstack'], 'Ten sam resolver co aplikacja.'],
    ['Pierwsze polecenie przy Connect timed out:', 'nc -vz -w 3 host port / traceroute -T oraz reguły firewalla/SG', ['openssl s_client', 'jmap', 'ulimit -n'], 'Filtrowanie.'],
    ['Pierwsze działanie przy Read timed out:', 'Metryki i thread dump usługi docelowej', ['Wyłączenie TLS', 'Zmiana DNS', 'Restart klienta'], 'Wolna aplikacja.'],
    ['Jak ustalić, kto wysłał RST?', 'Porównać TTL, adres i czas RST; przechwyt po obu stronach; logi LB/IPS', ['Po porcie źródłowym klienta', 'Po rozmiarze okna klienta', 'Nie da się'], 'Dowód.'],
    ['Domyślny TTL cache DNS pozytywnego w JVM (bez security managera):', '30 s', ['0 s', '24 h', '10 s'], 'networkaddress.cache.ttl.'],
    ['Domyślny TTL negatywnego cache DNS w JVM:', '10 s', ['30 s', '0 s', '1 h'], 'networkaddress.cache.negative.ttl.'],
    ['Co daje logowanie czasu do błędu?', 'Odróżnienie aktywnej odmowy od ciszy i ARP od ICMP', ['Nic', 'Szybszy GC', 'Lepszy DNS'], 'Druga połowa diagnozy.'],
    ['Metryka błędów klienta HTTP powinna mieć tagi:', 'cel (target) i typ przyczyny źródłowej (exception)', ['Tylko nazwę aplikacji', 'Tylko kod HTTP', 'Rozmiar heap'], 'Micrometer.'],
    ['Którą toksyczność ToxiProxy użyjesz do testu Connection reset?', 'reset_peer', ['latency', 'bandwidth', 'slicer'], 'RST po czasie.'],
    ['Którą toksyczność ToxiProxy użyjesz do testu Read timed out?', 'timeout (lub latency > read timeout)', ['reset_peer', 'slicer', 'limit_data zawsze'], 'Cisza.'],
    ['Dlaczego Connect timed out na Windows bywa krótszy niż ustawiony timeout aplikacji?', 'System kończy próby SYN po ok. 21 s niezależnie od dłuższego timeoutu', ['Bo Java go skraca', 'Bo DNS', 'Nie bywa'], 'TcpMaxConnectRetransmissions.'],
    ['NoRouteToHost po ok. 3 s (a nie 2 ms) wskazuje raczej na:', 'Brak odpowiedzi ARP — host w podsieci nie istnieje', ['Firewall REJECT', 'Błąd TLS', 'Brak DNS'], 'Lekcja 02.'],
    ['Czy Network is unreachable generuje ruch w sieci?', 'Zwykle nie — błąd zgłasza lokalne jądro', ['Tak, ICMP echo', 'Tak, ARP broadcast zawsze', 'Tak, DNS'], 'Brak trasy.'],
    ['UnknownHostException do losowo wyglądających domen w logach aplikacji to dla SOC sygnał:', 'Możliwego SSRF lub złośliwego kodu (np. DGA)', ['Prawidłowej pracy', 'Błędu GC', 'Zbyt małego MTU'], 'Analizuj.'],
    ['Masowe Connection refused od wielu klientów do jednej usługi mogą oznaczać:', 'Awarię/wdrożenie usługi lub zmianę w firewallu (REJECT)', ['Brak DNS u klientów', 'Wyciek pamięci klientów', 'Błąd certyfikatu'], 'Koreluj ze zmianami.'],
    ['Jaki wyjątek dostaniesz, łącząc się SSLSocketem z serwerem HTTP bez TLS?', 'SSLException: Unsupported or unrecognized SSL message', ['PKIX path building failed', 'Connection refused', 'UnknownHostException'], 'Zmierzone: 163 ms.'],
    ['Jaki komunikat PKIX zobaczyliśmy w labie dla certyfikatu self-signed?', 'unable to find valid certification path to requested target', ['certificate expired', 'handshake_failure', 'bad_record_mac'], 'SunCertPathBuilderException.'],
    ['Co to jest przyczyna źródłowa (root cause) wyjątku w Javie?', 'Najgłębszy wyjątek w łańcuchu getCause()', ['Pierwsza linia stack trace', 'Komunikat wrappera', 'Kod HTTP'], 'Do niego dochodzimy.'],
    ['Czy SocketTimeoutException zawsze oznacza ten sam problem?', 'Nie — „Connect timed out” i „Read timed out” to różne etapy', ['Tak', 'Tylko dla TLS', 'Tylko dla UDP'], 'Czytaj komunikat.'],
    ['Reguła analizy statycznej przeciw „trust all”:', 'Sonar S4830 (Server certificates should be verified)', ['PMD UnusedImports', 'Checkstyle Indentation', 'SpotBugs DM_GC'], 'Zapobieganie.'],
    ['Dlaczego w testach nie stosować TrustManagera akceptującego wszystko?', 'Taki kod łatwo trafia do produkcji; lepiej testowe CA w truststore', ['Bo nie działa', 'Bo jest wolny', 'Można bez obaw'], 'Bezpieczne alternatywy.'],
    ['Kolejność catch dla java.net.http:', 'Najpierw HttpConnectTimeoutException, potem HttpTimeoutException', ['Odwrotnie', 'Bez znaczenia', 'Tylko IOException'], 'Podklasa przed nadklasą.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
