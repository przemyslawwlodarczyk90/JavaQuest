// Quiz (100 pytan) do lekcji _ns_04/01_PortsSocketsAndEphemeralPorts.
const { quizBuilder } = require('./lib.cjs');
const { size, maxConcurrent, maxRate, portClass } = require('./ns04_01_ports_model.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111541);
  const n = (x) => String(x);

  // 1) Rozmiar zakresu (8)
  for (const [lo, hi] of [[32768, 60999], [49152, 65535], [1024, 65535], [15000, 64999], [40000, 40004], [10000, 65535], [32768, 61000], [50000, 50999]]) {
    const v = size(lo, hi);
    add(`Ile portów zawiera zakres ${lo}–${hi}?`, n(v), [n(v - 1), n(v + 1), n(hi - lo + 2), n(Math.round(v / 2))].filter((x) => x !== n(v)), 'hi − lo + 1.');
  }
  // 2) Tempo nowych polaczen (6)
  for (const [lo, hi, tw] of [[32768, 60999, 60], [49152, 65535, 120], [49152, 65535, 60], [15000, 64999, 60], [10000, 65535, 60], [32768, 60999, 30]]) {
    const v = maxRate(lo, hi, tw);
    add(`Zakres ${lo}–${hi}, TIME_WAIT ${tw} s, klient zamyka pierwszy. Ile maks. nowych połączeń/s do jednego celu?`, `ok. ${v}`, [`ok. ${v * 2}`, `ok. ${Math.floor(v / 2)}`, `ok. ${size(lo, hi)}`, `ok. ${v * 10}`], 'Rozmiar zakresu / TIME_WAIT.');
  }
  // 3) Jednoczesne polaczenia (6)
  for (const [dst, src] of [[1, 1], [2, 1], [3, 1], [1, 2], [4, 2], [10, 1]]) {
    const v = maxConcurrent(32768, 60999, dst, src);
    add(`Linux, domyślny zakres. Ile maks. jednoczesnych połączeń do portu 443 przy ${dst} IP docelowych i ${src} IP źródłowych?`, n(v), [n(size(32768, 60999)), n(v * 2), n(65535 * dst), n(v + 1024)].filter((x) => x !== n(v)), 'Każda para (src IP, dst IP) ma własną pulę portów.');
  }
  // 4) Klasa portu (8)
  const CL = ['systemowy (well-known)', 'zarejestrowany', 'dynamiczny/prywatny', 'zarezerwowany dla IPv6'];
  for (const p of [22, 443, 1023, 1024, 3306, 8080, 49151, 49152]) add(`Do jakiej klasy IANA należy port ${p}?`, portClass(p), CL.filter((x) => x !== portClass(p)), '0–1023 / 1024–49151 / 49152–65535.');
  // 5) Porty uslug (22)
  const svc = [
    ['SSH', 'TCP 22'], ['Telnet', 'TCP 23'], ['SMTP (między serwerami)', 'TCP 25'], ['DNS', 'UDP/TCP 53'], ['DHCP (serwer)', 'UDP 67'], ['TFTP', 'UDP 69'], ['HTTP', 'TCP 80'],
    ['POP3', 'TCP 110'], ['NTP', 'UDP 123'], ['IMAP', 'TCP 143'], ['SNMP (zapytania)', 'UDP 161'], ['LDAP', 'TCP 389'], ['HTTPS', 'TCP 443'], ['SMB', 'TCP 445'],
    ['syslog', 'UDP 514'], ['SMTP submission', 'TCP 587'], ['LDAPS', 'TCP 636'], ['IMAPS', 'TCP 993'], ['MS SQL Server', 'TCP 1433'], ['MySQL', 'TCP 3306'], ['RDP', 'TCP 3389'], ['PostgreSQL', 'TCP 5432'],
  ];
  const all = svc.map(([, p]) => p).concat(['TCP 6379', 'TCP 9092', 'TCP 8443', 'UDP 162']);
  svc.forEach(([name, port], i) => add(`Jaki port domyślnie używa ${name}?`, port, [all[(i + 3) % all.length], all[(i + 7) % all.length], all[(i + 11) % all.length], all[(i + 13) % all.length]], 'Lista do Network+.'));

  // 6) Fakty (50)
  const facts = [
    ['Co jednoznacznie identyfikuje połączenie TCP?', '5-tuple: protokół, IP i port źródłowy, IP i port docelowy', ['Sam port docelowy', 'Adres MAC klienta', 'Numer sekwencyjny'], 'Cała krotka.'],
    ['Ile połączeń może obsłużyć serwer na jednym porcie 8080?', 'Wiele tysięcy — każde ma inną krotkę', ['Jedno', '65535 łącznie dla hosta', '1024'], 'Port ≠ połączenie.'],
    ['Czy ten sam port efemeryczny klienta może być jednocześnie użyty do dwóch różnych serwerów?', 'Tak — krotki są różne', ['Nie, nigdy', 'Tylko w UDP', 'Tylko przez IPv6'], 'Pokazał to lab.'],
    ['Czy TCP 53 i UDP 53 to ten sam port?', 'Nie — TCP i UDP mają osobne przestrzenie portów', ['Tak', 'Tylko na Windows', 'Tylko dla DNS'], 'Protokół jest częścią krotki.'],
    ['Co zwraca accept()?', 'Nowe gniazdo dla przyjętego połączenia', ['To samo gniazdo nasłuchujące', 'Numer portu', 'Adres MAC'], 'LISTEN zostaje.'],
    ['Kto wykonuje three-way handshake po stronie serwera?', 'Jądro systemu — zanim aplikacja wywoła accept()', ['Aplikacja w accept()', 'JVM w GC', 'Load balancer zawsze'], 'Kolejki w jądrze.'],
    ['Co trafia do kolejki accept?', 'Połączenia zestawione (ESTABLISHED) czekające na accept()', ['Pakiety SYN bez odpowiedzi', 'Dane HTTP', 'Połączenia w TIME_WAIT'], 'Półotwarte są w kolejce SYN.'],
    ['Jaki jest efektywny limit kolejki accept na Linuksie?', 'min(backlog z listen, net.core.somaxconn)', ['Zawsze 128', 'backlog z listen bez ograniczeń', 'ulimit -n'], 'Jądro przycina.'],
    ['Jaki jest domyślny backlog w new ServerSocket(port)?', '50', ['128', '4096', '1'], 'Javadoc ServerSocket.'],
    ['Jaki jest domyślny server.tomcat.accept-count w Spring Boot?', '100', ['50', '200', '8192'], 'Długość kolejki.'],
    ['Co pokazują kolumny Recv-Q / Send-Q dla gniazda LISTEN w ss -ltn?', 'Bieżącą długość kolejki accept / jej limit', ['Bajty odebrane / wysłane', 'Liczbę wątków', 'Numer PID'], 'Inaczej niż dla ESTAB.'],
    ['Co oznacza Recv-Q > 0 dla gniazda ESTAB?', 'Dane czekają w buforze, aż aplikacja je przeczyta', ['Kolejka accept jest pełna', 'Połączenie jest zamykane', 'Brak portów'], 'Wolny konsument.'],
    ['Który licznik jądra pokazuje przepełnienia kolejki accept?', 'TcpExtListenOverflows (nstat)', ['TcpRetransSegs', 'IpInReceives', 'TcpActiveOpens'], 'nstat -az.'],
    ['Jaki jest domyślny zakres efemeryczny Linuksa?', '32768–60999', ['49152–65535', '1024–5000', '1024–65535'], 'ip_local_port_range.'],
    ['Jaki jest domyślny zakres efemeryczny Windows?', '49152–65535', ['32768–60999', '1025–5000', '1024–49151'], 'netsh int ipv4 show dynamicport tcp.'],
    ['Ile portów ma domyślny zakres efemeryczny Linuksa?', '28232', ['16384', '32768', '65535'], '60999 − 32768 + 1.'],
    ['Jaki wyjątek Java zgłasza na Linuksie przy wyczerpaniu portów efemerycznych podczas connect?', 'BindException: Cannot assign requested address', ['ConnectException: Connection refused', 'UnknownHostException', 'SocketTimeoutException: Read timed out'], 'Pokazał to lab.'],
    ['„Address already in use” przy starcie serwera oznacza zwykle:', 'Port nasłuchu jest zajęty przez inny proces lub poprzednią instancję', ['Brak portów efemerycznych', 'Brak DNS', 'Zbyt mały backlog'], 'ss -ltnp.'],
    ['Ile trwa TIME_WAIT na Linuksie?', '60 s (stała TCP_TIMEWAIT_LEN)', ['tcp_fin_timeout, domyślnie 60 s', '2 s', '240 s'], 'tcp_fin_timeout dotyczy FIN_WAIT_2.'],
    ['Którą stronę obciąża TIME_WAIT?', 'Stronę, która zamknęła połączenie pierwsza', ['Zawsze serwer', 'Zawsze klienta', 'Load balancer'], 'Active close.'],
    ['Najlepsze lekarstwo na wyczerpanie portów przy wywołaniach API:', 'Pula połączeń z keep-alive', ['Restart serwera co godzinę', 'Wyłączenie keep-alive', 'Zwiększenie backlogu'], 'Mniej nowych połączeń.'],
    ['Co robi bind na port 0?', 'System wybiera dowolny wolny port', ['Wyłącza gniazdo', 'Nasłuchuje na wszystkich portach', 'Używa portu 80'], 'Testy, RANDOM_PORT.'],
    ['Jak Spring Boot uruchamia serwer na losowym porcie w teście?', '@SpringBootTest(webEnvironment = RANDOM_PORT)', ['@MockBean', '@DirtiesContext', '@Transactional'], 'Z @LocalServerPort.'],
    ['Co oznacza bind na 0.0.0.0?', 'Nasłuch na wszystkich interfejsach IPv4', ['Brak nasłuchu', 'Tylko loopback', 'Adres rozgłoszeniowy'], 'Dla IPv6: ::.'],
    ['Aplikacja w kontenerze nasłuchuje na 127.0.0.1. Co z mapowaniem -p 8080:8080?', 'Nie zadziała — ruch przychodzi na eth0 kontenera, nie na loopback', ['Zadziała', 'Zadziała tylko po HTTPS', 'Zadziała dla IPv6'], 'Bind na 0.0.0.0.'],
    ['Co robi EXPOSE w Dockerfile?', 'Tylko dokumentuje port — nie otwiera go ani nie mapuje', ['Otwiera port w firewallu', 'Mapuje port na host', 'Zmienia bind aplikacji'], 'Mapowanie to -p.'],
    ['Do czego służy SO_REUSEADDR na serwerze?', 'Pozwala zbindować port mimo połączeń w TIME_WAIT (szybki restart)', ['Rozkłada połączenia między procesy', 'Szyfruje połączenia', 'Zwiększa backlog'], 'Restart bez czekania.'],
    ['Do czego służy SO_REUSEPORT?', 'Wiele gniazd nasłuchuje na tym samym porcie, jądro rozdziela połączenia', ['Pozwala na dwa protokoły na jednym porcie', 'Wyłącza TIME_WAIT', 'Przyspiesza DNS'], 'Linux 3.9+.'],
    ['Od której wersji JDK dostępne jest StandardSocketOptions.SO_REUSEPORT?', 'JDK 9', ['JDK 1.4', 'JDK 21', 'Nie istnieje'], 'Linux/macOS.'],
    ['Kto może na Linuksie zbindować port 80 bez dodatkowej konfiguracji?', 'root lub proces z CAP_NET_BIND_SERVICE', ['Każdy użytkownik', 'Tylko JVM', 'Tylko systemd'], 'Porty < 1024.'],
    ['Który sysctl obniża granicę portów uprzywilejowanych?', 'net.ipv4.ip_unprivileged_port_start', ['net.core.somaxconn', 'net.ipv4.tcp_tw_reuse', 'net.ipv4.ip_forward'], 'Docker ustawia 0 w kontenerach.'],
    ['Domyślny zakres NodePort w Kubernetes to:', '30000–32767', ['32768–60999', '1–1023', '49152–65535'], 'Poza zakresem efemerycznym Linuksa.'],
    ['Jak wyłączyć porty usług z przydziału efemerycznego?', 'net.ipv4.ip_local_reserved_ports', ['net.ipv4.ip_local_port_range=0', 'iptables -j DROP', 'ulimit -n'], 'Lista portów/zakresów.'],
    ['Dlaczego tcp_tw_recycle zniknął z Linuksa?', 'Psuł połączenia klientów za NAT; usunięto go w jądrze 4.12', ['Bo zastąpił go IPv6', 'Bo był zbyt wolny', 'Nadal jest domyślny'], 'Nie stosuj starych poradników.'],
    ['Co daje net.ipv4.tcp_tw_reuse=1?', 'Pozwala ponownie użyć krotki w TIME_WAIT dla nowych połączeń wychodzących (gdy bezpieczne)', ['Skraca TIME_WAIT po stronie serwera', 'Wyłącza keep-alive', 'Zwiększa somaxconn'], 'Wymaga znaczników czasu TCP.'],
    ['Ile jednoczesnych połączeń do jednego celu obsługuje AWS NAT Gateway (na adres IP)?', 'Do 55 000', ['Do 1024', 'Bez limitu', 'Do 65535 łącznie dla VPC'], 'ErrorPortAllocation.'],
    ['Linux przy connect() preferuje porty:', 'Parzyste (nieparzyste zostawia dla bind())', ['Nieparzyste', 'Kolejne od 1024', 'Losowe z całego 0–65535'], 'Od jądra 4.6.'],
    ['Jak sprawdzisz, jaki proces nasłuchuje na porcie 8080 w Linuksie?', 'ss -ltnp \'sport = :8080\'', ['ip route', 'dig 8080', 'arp -a'], 'Kolumna users.'],
    ['Jak sprawdzisz to samo na Windows?', 'netstat -ano | findstr :8080', ['ipconfig /all', 'nslookup 8080', 'route print'], 'PID w ostatniej kolumnie.'],
    ['Dlaczego gniazdo zużywa deskryptor pliku na Linuksie?', 'Bo gniazdo jest plikiem w sensie systemu — obowiązuje limit ulimit -n', ['Bo zapisuje dane na dysk', 'Bo JVM tak wymaga', 'Nie zużywa'], '„Too many open files”.'],
    ['Wyjątek „Too many open files” w serwerze Java oznacza zwykle:', 'Wyczerpany limit deskryptorów — np. niezamykane gniazda', ['Pełny dysk', 'Brak portów efemerycznych zawsze', 'Za mały heap'], 'ulimit -n, wycieki.'],
    ['Pełna kolejka accept najczęściej oznacza:', 'Aplikacja nie nadąża przyjmować połączeń (zajęte wątki)', ['Atak na DNS', 'Brak portów efemerycznych', 'Zbyt długie TIME_WAIT'], 'Zbadaj thread dump.'],
    ['Czemu nie warto tworzyć nowego HttpClient na każde żądanie?', 'Każdy klient ma własną pulę — połączenia nie są ponownie używane', ['Bo HttpClient jest niebezpieczny wątkowo', 'Bo wymaga restartu JVM', 'To dobra praktyka'], 'Jeden bean na aplikację.'],
    ['HTTP/2 zmniejsza liczbę połączeń, bo:', 'Wiele żądań jest multipleksowanych w jednym połączeniu', ['Używa UDP', 'Wyłącza TLS', 'Nie używa portów'], 'Strumienie.'],
    ['Na którym porcie domyślnie nasłuchuje JDWP (debug) w wielu konfiguracjach i dlaczego to ryzyko?', '5005 — zdalny debugger pozwala wykonać dowolny kod', ['22 — SSH', '443 — HTTPS', '9090 — Prometheus'], 'Wyłącz w produkcji.'],
    ['Co jest dobrą praktyką dla Actuatora w produkcji?', 'Osobny port zarządzania dostępny tylko z sieci monitoringu', ['Publiczny port 80', 'Wyłączone uwierzytelnianie', 'Ten sam port co API bez ograniczeń'], 'management.server.port.'],
    ['Narzędzie do zewnętrznej weryfikacji otwartych portów:', 'nmap', ['ping', 'traceroute', 'whois'], 'Skan z innej podsieci.'],
    ['Port źródłowy połączenia klienta jest zwykle:', 'Efemeryczny — wybrany przez system', ['Równy portowi serwera', 'Zawsze 1024', 'Zawsze 80'], 'Chyba że klient zbinduje go jawnie.'],
    ['Co się stanie, gdy klient zbinduje jawnie stały port źródłowy i otworzy drugie połączenie do tego samego celu?', 'Błąd — krotka byłaby identyczna', ['Zadziała normalnie', 'System zmieni port docelowy', 'Połączenia się połączą'], 'Unikalność krotki.'],
    ['Które gniazdo w Javie służy do UDP?', 'DatagramSocket (lub DatagramChannel)', ['ServerSocket', 'SSLSocket', 'HttpClient'], 'Brak połączenia.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
