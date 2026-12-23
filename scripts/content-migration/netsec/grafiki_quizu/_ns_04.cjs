module.exports = {
  '01': [
    { plik: 'klasy', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 80, 81], svg: ['skala', {
      title: 'Trzy klasy portów IANA',
      alt: 'Granice klas to 1024 i 49152: port tuż przed granicą należy jeszcze do poprzedniej klasy.',
      parts: [{ label: '0 – 1023', sub: 'systemowe (well-known)', tone: 'no' }, { label: '1024 – 49151', sub: 'zarejestrowane', tone: 'net' }, { label: '49152 – 65535', sub: 'dynamiczne, prywatne', tone: 'ok' }],
      marks: [{ part: 0, at: 0.2, label: '22', tone: 'no' }, { part: 0, at: 0.55, label: '443', tone: 'no' }, { part: 1, at: 0.2, label: '3306', tone: 'net' }, { part: 1, at: 0.5, label: '8080', tone: 'net' }, { part: 2, at: 0.3, label: '51514', tone: 'ok' }],
      note: 'Na Linuksie port poniżej 1024 wymaga roota albo CAP_NET_BIND_SERVICE.' }] },
    { plik: 'krotka', pytania: [15, 16, 17, 18, 19, 20, 51, 52, 53, 54, 98, 99], svg: ['warstwy', {
      title: 'Kiedy to jest inne połączenie?',
      alt: 'Wystarczy, że różni się jeden element krotki, i powstaje osobne połączenie.',
      rows: [{ name: 'klient A, port 50000', desc: '→ serwer X, port 443', tag: 'połączenie 1', tone: 'net' }, { name: 'klient A, port 50001', desc: '→ serwer X, port 443: inny port klienta', tag: 'połączenie 2', tone: 'net' }, { name: 'klient A, port 50000', desc: '→ serwer Y, port 443: inny serwer', tag: 'połączenie 3', tone: 'ok' }, { name: 'klient B, port 50000', desc: '→ serwer X, port 443: inny klient', tag: 'połączenie 4', tone: 'ok' }, { name: 'klient A, port 50000', desc: '→ serwer X, port 443: wszystko takie samo', tag: 'błąd', tone: 'no' }],
      note: 'Każda para adresów IP ma własne 28232 porty do użycia.' }] },
    { plik: 'tempo', pytania: [9, 10, 11, 12, 13, 14, 67, 71, 84, 85, 86, 93, 94], svg: ['przeplyw', {
      title: 'Skąd się bierze limit 470 na sekundę?',
      alt: 'Port po zamknięciu połączenia odpoczywa 60 sekund, więc pula wraca powoli.',
      steps: [{ code: '28232 porty', lines: ['cała pula', 'do jednego celu'], tone: 'net' }, { code: 'połączenie', lines: ['bierze', 'jeden port'], tone: 'host' }, { code: 'TIME_WAIT 60 s', lines: ['port zajęty,', 'choć nic nie robi'], tone: 'no' }, { code: '28232 / 60', lines: ['ok. 470 nowych', 'połączeń na sekundę'], tone: 'vio' }],
      note: 'Pula połączeń używa kilkudziesięciu portów w kółko i problem znika.' }] },
    { plik: 'zakresy', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 64, 65, 66, 82, 83, 87], svg: ['warstwy', {
      title: 'Zakresy portów, które warto znać',
      alt: 'Liczba portów to koniec minus początek plus jeden.',
      rows: [{ name: 'Kubernetes NodePort', desc: '30000–32767, kończy się przed zakresem Linuksa', tag: '2768', tone: 'vio' }, { name: 'Linux, efemeryczne', desc: '32768–60999: 60999 − 32768 + 1', tag: '28232', tone: 'net' }, { name: 'Windows, efemeryczne', desc: '49152–65535: 65535 − 49152 + 1', tag: '16384', tone: 'host' }, { name: 'lab z lekcji', desc: '40000–40004: 40004 − 40000 + 1', tag: '5', tone: 'ok' }],
      note: 'Port usługi w środku zakresu? Dopisz go do ip_local_reserved_ports.' }] },
    { plik: 'kolejki', pytania: [55, 56, 57, 58, 59, 60, 61, 62, 63, 92], svg: ['przeplyw', {
      title: 'Dwie kolejki przed aplikacją',
      alt: 'Jądro zestawia połączenie samo, a aplikacja dopiero odbiera je przez accept.',
      steps: [{ code: 'SYN', lines: ['kolejka SYN:', 'połączenie w połowie'], tone: 'net' }, { code: 'ACK', lines: ['kolejka accept:', 'gotowe, czeka'], tone: 'host' }, { code: 'accept()', lines: ['aplikacja dostaje', 'nowe gniazdo'], tone: 'ok' }, { code: 'pełna kolejka', lines: ['SYN ginie,', 'klient czeka'], tone: 'no' }],
      note: 'ss -ltn: Recv-Q to liczba czekających, Send-Q to limit kolejki.' }] },
    { plik: 'bind', pytania: [68, 72, 73, 74, 75, 76, 96], svg: ['warstwy', {
      title: 'Gdzie słucha aplikacja?',
      alt: 'Adres podany przy bind decyduje, kto w ogóle może się połączyć.',
      rows: [{ name: '127.0.0.1:8080', desc: 'tylko programy na tym samym hoście lub w kontenerze', tag: 'lokalnie', tone: 'host' }, { name: '0.0.0.0:8080', desc: 'wszystkie interfejsy IPv4', tag: 'z zewnątrz', tone: 'ok' }, { name: 'port 0', desc: 'system wybiera wolny port, dobry do testów', tag: 'losowy', tone: 'net' }, { name: 'EXPOSE 8080', desc: 'tylko opis w Dockerfile', tag: 'nie otwiera', tone: 'brak' }, { name: '-p 8080:8080', desc: 'Docker kieruje ruch na eth0 kontenera', tag: 'otwiera', tone: 'ok' }],
      note: 'Aplikacja na 127.0.0.1 w kontenerze nie zobaczy ruchu z -p.' }] },
    { plik: 'opcje', pytania: [69, 70, 77, 78, 79], svg: ['warstwy', {
      title: 'Podobne nazwy, różne zadania',
      alt: 'REUSEADDR pomaga przy restarcie, a REUSEPORT dzieli ruch między gniazda.',
      rows: [{ name: 'SO_REUSEADDR', desc: 'start mimo starych połączeń w TIME_WAIT', tag: 'szybki restart', tone: 'ok' }, { name: 'SO_REUSEPORT', desc: 'kilka gniazd słucha na jednym porcie', tag: 'podział ruchu', tone: 'net' }, { name: 'TIME_WAIT', desc: '60 s u tego, kto zamknął pierwszy', tag: 'stała', tone: 'host' }, { name: 'tcp_fin_timeout', desc: 'dotyczy FIN_WAIT_2, a nie TIME_WAIT', tag: 'inny stan', tone: 'no' }],
      note: 'Skrócenie tcp_fin_timeout nie uwolni portów z TIME_WAIT.' }] },
    { plik: 'poczta', pytania: [31, 36, 38, 44, 46], svg: ['warstwy', {
      title: 'Porty poczty',
      alt: 'SMTP wysyła pocztę, a POP3 i IMAP ją odbierają.',
      rows: [{ name: 'serwer → serwer', desc: 'SMTP', tag: '25', tone: 'net' }, { name: 'aplikacja → serwer', desc: 'SMTP submission: po zalogowaniu', tag: '587 / 465', tone: 'ok' }, { name: 'odbiór: IMAP', desc: 'poczta zostaje na serwerze', tag: '143 / 993', tone: 'host' }, { name: 'odbiór: POP3', desc: 'poczta zwykle schodzi na urządzenie', tag: '110 / 995', tone: 'vio' }],
      note: 'Druga liczba to wersja z szyfrowaniem TLS od pierwszego bajtu.' }] },
    { plik: 'uslugi', pytania: [32, 33, 34, 35, 37, 39, 40, 41, 43, 45, 100], svg: ['warstwy', {
      title: 'TCP czy UDP?',
      alt: 'Krótkie pytania sieciowe idą zwykle po UDP, a rozmowy i pliki po TCP.',
      rows: [{ name: 'UDP 53, 67, 123', desc: 'DNS, serwer DHCP, NTP', tag: 'krótkie pytania', tone: 'net' }, { name: 'UDP 161, 162, 514', desc: 'SNMP: pytania i zgłoszenia, syslog', tag: 'monitoring', tone: 'net' }, { name: 'UDP 69', desc: 'TFTP, bez logowania', tag: 'proste pliki', tone: 'host' }, { name: 'TCP 80, 443', desc: 'HTTP, HTTPS', tag: 'strony i API', tone: 'ok' }, { name: 'TCP 389, 636', desc: 'LDAP, LDAPS', tag: 'katalog osób', tone: 'ok' }],
      note: 'DNS używa też TCP 53, gdy odpowiedź jest duża.' }] },
    { plik: 'ryzyko', pytania: [29, 30, 42, 47, 48, 49, 50, 88, 89, 95, 97], svg: ['warstwy', {
      title: 'Co nie powinno być widoczne z Internetu?',
      alt: 'Bazy, pulpit zdalny i debugger powinny być dostępne tylko z zaufanej sieci.',
      rows: [{ name: '22, 3389', desc: 'SSH i pulpit zdalny RDP', tag: 'VPN lub bastion', tone: 'host' }, { name: '23', desc: 'Telnet: hasła bez szyfrowania', tag: 'wyłącz', tone: 'no' }, { name: '445', desc: 'SMB, pliki Windows', tag: 'tylko LAN', tone: 'no' }, { name: '1433, 3306, 5432', desc: 'MS SQL, MySQL, PostgreSQL', tag: 'sieć aplikacji', tone: 'host' }, { name: '5005', desc: 'debugger Javy: obcy uruchomi swój kod', tag: 'nigdy na prod', tone: 'no' }],
      note: 'ss -ltnp pokaże, co słucha, a nmap, co widać z zewnątrz.' }] },
  ],
  '02': [
    { plik: 'numery', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 49, 50, 52, 54, 88], svg: ['przeplyw', {
      title: 'Skąd bierze się „+1”?',
      alt: 'Każda strona potwierdza numer drugiej strony powiększony o jeden, bo SYN zajmuje jeden numer.',
      steps: [{ code: 'SYN', lines: ['klient:', 'seq 1000'], tone: 'net' }, { code: 'SYN-ACK', lines: ['serwer: seq 5000,', 'ack 1001'], tone: 'host' }, { code: 'ACK', lines: ['klient: seq 1001,', 'ack 5001'], tone: 'net' }, { code: 'dane', lines: ['pierwszy bajt', 'ma numer 1001'], tone: 'ok' }],
      note: 'Po 4294967295 licznik wraca do 0.' }] },
    { plik: 'czekanie', pytania: [13, 14, 15, 16, 17, 18, 19, 20, 71, 72, 73, 84], svg: ['warstwy', {
      title: 'Ile trwa cisza?',
      alt: 'Każda dodatkowa powtórka mniej więcej podwaja czas do błędu.',
      rows: [{ name: '1 powtórka', desc: 'SYN w 0, 1 s, potem jeszcze 2 s czekania', tag: '3 s', tone: 'ok' }, { name: '2 powtórki', desc: 'SYN w 0, 1, 3 s, potem 4 s czekania', tag: '7 s', tone: 'ok' }, { name: '3 powtórki', desc: 'SYN w 0, 1, 3, 7 s, potem 8 s czekania', tag: '15 s', tone: 'host' }, { name: '6 powtórek', desc: 'SYN w 0, 1, 3, 7, 15, 31, 63 s, potem 64 s czekania', tag: '127 s', tone: 'no' }, { name: 'Windows', desc: 'limit systemu, zmierzony na Windows 11', tag: '21 s', tone: 'vio' }],
      note: 'Linux klasycznie, bez limitu w aplikacji. Ustaw connect timeout.' }] },
    { plik: 'podroze', pytania: [21, 22, 23, 24, 25, 26, 51, 86, 87], svg: ['warstwy', {
      title: 'Ile podróży do pierwszego bajtu?',
      alt: 'Nowe połączenie kosztuje kilka podróży, a gotowe z puli tylko jedną.',
      rows: [{ name: 'HTTP bez TLS', desc: 'TCP + żądanie', tag: '2 × RTT', tone: 'net' }, { name: 'HTTPS, TLS 1.3', desc: 'TCP + TLS + żądanie', tag: '3 × RTT', tone: 'host' }, { name: 'HTTPS, TLS 1.2', desc: 'TCP + TLS + TLS + żądanie', tag: '4 × RTT', tone: 'no' }, { name: 'połączenie z puli', desc: 'tylko żądanie', tag: '1 × RTT', tone: 'ok' }],
      note: 'Przy RTT 80 ms: 160, 240, 320 i 80 ms.' }] },
    { plik: 'wyjatki', pytania: [27, 28, 29, 30, 31, 32, 33, 34, 62, 63, 64, 65, 92, 93, 94, 99], svg: ['warstwy', {
      title: 'Co odpowiedziała sieć?',
      alt: 'Szybki błąd to czyjaś odmowa, a długie czekanie to cisza.',
      rows: [{ name: 'RST albo ICMP port', desc: 'ConnectException: Connection refused', tag: 'ok. 0 ms', tone: 'host' }, { name: 'ICMP host-prohibited', desc: 'NoRouteToHostException', tag: 'ok. 0 ms', tone: 'host' }, { name: 'ICMP net-unreachable', desc: 'SocketException: Network is unreachable', tag: 'ok. 0 ms', tone: 'host' }, { name: 'brak ARP w tej sieci', desc: 'NoRouteToHostException', tag: 'ok. 3 s', tone: 'vio' }, { name: 'DROP, host wyłączony', desc: 'SocketTimeoutException: Connect timed out', tag: 'cały limit', tone: 'no' }],
      note: 'Zapisuj w logu czas do błędu, a nie tylko nazwę wyjątku.' }] },
    { plik: 'otwieranie', pytania: [35, 36, 37, 43, 47, 79, 85], svg: ['osCzasu', {
      title: 'Stany przy otwieraniu',
      alt: 'Klient jest gotowy chwilę wcześniej niż serwer, bo serwer czeka jeszcze na trzeci pakiet.',
      actors: ['klient', 'serwer'],
      steps: [{ who: 1, text: 'LISTEN', tone: 'brak' }, { who: 0, text: 'SYN_SENT', tone: 'net' }, { who: 1, text: 'SYN_RECEIVED', tone: 'host' }, { who: 0, text: 'ESTABLISHED', tone: 'ok' }, { who: 1, text: 'ESTABLISHED', tone: 'ok' }],
      note: 'To wszystko robi jądro, jeszcze zanim aplikacja wywoła accept().' }] },
    { plik: 'zamykanie', pytania: [38, 39, 40, 41, 42, 48], svg: ['osCzasu', {
      title: 'Stany przy zamykaniu',
      alt: 'TIME_WAIT dostaje ten, kto zamknął pierwszy, a CLOSE_WAIT ten, kto jeszcze nie zamknął.',
      actors: ['pierwszy', 'drugi'],
      steps: [{ who: 0, text: 'FIN_WAIT_1', tone: 'net' }, { who: 1, text: 'CLOSE_WAIT', tone: 'no' }, { who: 0, text: 'FIN_WAIT_2', tone: 'net' }, { who: 1, text: 'LAST_ACK', tone: 'host' }, { who: 0, text: 'TIME_WAIT', tone: 'vio' }, { who: 1, text: 'CLOSED', tone: 'brak' }],
      note: 'Z CLOSE_WAIT wychodzi się tylko przez close() w programie.' }] },
    { plik: 'duzo', pytania: [44, 45, 46, 68, 69, 70, 74, 75], svg: ['warstwy', {
      title: 'Dużo gniazd w jednym stanie',
      alt: 'Stan, którego jest najwięcej, wskazuje, po której stronie szukać.',
      rows: [{ name: 'SYN-RECV', desc: 'klienci nie kończą handshake', tag: 'SYN flood?', tone: 'no' }, { name: 'SYN-SENT', desc: 'cel nie odpowiada na SYN', tag: 'DROP, trasa', tone: 'host' }, { name: 'CLOSE-WAIT', desc: 'nasz program nie woła close()', tag: 'błąd w kodzie', tone: 'no' }, { name: 'TIME-WAIT', desc: 'to my zamykaliśmy jako pierwsi', tag: 'brak keep-alive', tone: 'net' }],
      note: 'Przy ataku pomagają SYN cookies: serwer nie musi nic pamiętać.' }] },
    { plik: 'opcje', pytania: [55, 56, 57, 58, 59, 89, 97, 98, 100], svg: ['warstwy', {
      title: 'Co jest w opcjach SYN?',
      alt: 'Te ustawienia podaje się tylko na początku połączenia.',
      rows: [{ name: 'mss 1460', desc: 'największa porcja danych: 1500 − 40', tag: 'rozmiar', tone: 'net' }, { name: 'wscale 7', desc: 'późniejsze okna mnoży się przez 128', tag: 'okno', tone: 'host' }, { name: 'sackOK', desc: 'umiem powiedzieć, którego kawałka brakuje', tag: 'straty', tone: 'ok' }, { name: 'TS val / ecr', desc: 'pomiar czasu podróży', tag: 'RTT', tone: 'vio' }, { name: 'nop', desc: 'wypełniacz do równych 4 bajtów', tag: 'nic', tone: 'brak' }],
      note: 'Okno w samym SYN (64240) nie jest jeszcze mnożone.' }] },
    { plik: 'slady', pytania: [60, 61, 66, 67, 76, 77, 78, 90], svg: ['warstwy', {
      title: 'Trzy odpowiedzi na SYN w narzędziach',
      alt: 'Tę samą sytuację tcpdump i Zeek zapisują różnymi skrótami.',
      rows: [{ name: 'port otwarty', desc: 'tcpdump: [S], potem [S.] i [.]', tag: 'Zeek: SF', tone: 'ok' }, { name: 'port zamknięty', desc: 'tcpdump: [S], potem [R.]', tag: 'Zeek: REJ', tone: 'host' }, { name: 'cisza', desc: 'tcpdump: ten sam [S] kilka razy', tag: 'Zeek: S0', tone: 'no' }, { name: 'skan portów', desc: 'wiele [S] z jednego adresu na różne porty', tag: 'REJ i S0', tone: 'vio' }],
      note: 'Kropka w tcpdump oznacza ACK. SF: połączenie otwarte i zamknięte.' }] },
    { plik: 'limity', pytania: [80, 81, 82, 83], svg: ['warstwy', {
      title: 'Cztery różne limity czasu',
      alt: 'Każdy limit pilnuje innego etapu, więc jeden nie zastąpi pozostałych.',
      rows: [{ name: 'czekanie na pulę', desc: 'Hikari connection-timeout', tag: 'ms', tone: 'vio' }, { name: 'połączenie', desc: 'connect(adres, ms), connectTimeout w HttpClient', tag: 'ms / Duration', tone: 'net' }, { name: 'połączenie z bazą', desc: 'connectTimeout w adresie PostgreSQL JDBC', tag: 'sekundy!', tone: 'no' }, { name: 'odczyt', desc: 'setSoTimeout: cisza przy jednym read()', tag: 'ms', tone: 'host' }],
      note: 'connectTimeout=5000 w JDBC to ponad godzina.' }] },
    { plik: 'asymetria', pytania: [95, 96], svg: ['przeplyw', {
      title: 'Dlaczego zapora odrzuca SYN-ACK?',
      alt: 'Zapora przepuszcza odpowiedź tylko wtedy, gdy widziała pytanie.',
      steps: [{ code: 'SYN', lines: ['idzie przez', 'zaporę A'], tone: 'net' }, { code: 'zapora A', lines: ['zapamiętuje', 'połączenie'], tone: 'ok' }, { code: 'SYN-ACK', lines: ['wraca przez', 'zaporę B'], tone: 'host' }, { code: 'zapora B', lines: ['nie zna go', 'i odrzuca'], tone: 'no' }],
      note: 'Oba kierunki muszą iść przez tę samą zaporę.' }] },
  ],
};
