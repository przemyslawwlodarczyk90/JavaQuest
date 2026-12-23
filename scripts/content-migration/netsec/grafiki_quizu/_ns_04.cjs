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
  '03': [
    { plik: 'dziura', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 46, 47, 48, 83], svg: ['skala', {
      title: 'Co powie odbiorca, gdy jest dziura?',
      alt: 'ACK zatrzymuje się na początku dziury, a SACK zgłasza to, co przyszło za nią.',
      parts: [{ label: '1:1001', sub: 'odebrane', tone: 'ok' }, { label: '1001:2001', sub: 'brakuje', tone: 'no' }, { label: '2001:3001', sub: 'odebrane', tone: 'net' }],
      marks: [{ part: 1, at: 0, label: 'ACK 1001', tone: 'no' }, { part: 2, at: 0.5, label: 'SACK {2001:3001}', tone: 'net' }],
      note: 'Gdy przyjdzie środek, ACK od razu przeskoczy na 3001.' }] },
    { plik: 'sack', pytania: [15, 16, 17, 18, 19, 20, 21, 22, 51, 52, 53, 54, 55, 85, 93], svg: ['warstwy', {
      title: 'Jak czytać bloki SACK?',
      alt: 'Blok zgłasza dane odebrane za dziurą, a najnowszy stoi pierwszy.',
      rows: [{ name: 'stykają się', desc: '2001:3001 i 3001:4001 → {2001:4001}', tag: 'jeden blok', tone: 'ok' }, { name: 'jest przerwa', desc: '2001:3001, potem 4001:5001 → {4001:5001}{2001:3001}', tag: 'dwa bloki', tone: 'net' }, { name: 'cztery bloki', desc: 'ze znacznikami czasu mieszczą się tylko trzy', tag: 'odpada stary', tone: 'host' }, { name: 'D-SACK', desc: 'zgłasza dane, które przyszły drugi raz', tag: 'duplikat', tone: 'vio' }],
      note: 'Nadawca trzyma te dane, dopóki nie potwierdzi ich zwykły ACK.' }] },
    { plik: 'nastepny', pytania: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 45, 57, 58, 60, 61, 62, 96], svg: ['przeplyw', {
      title: 'Jaki będzie następny numer?',
      alt: 'Do numeru segmentu dodajesz liczbę bajtów danych i nic więcej.',
      steps: [{ code: 'seq 1', lines: ['1448 B danych:', 'następny 1449'], tone: 'net' }, { code: 'seq 100', lines: ['0 B danych:', 'nadal 100'], tone: 'brak' }, { code: 'SYN lub FIN', lines: ['bez danych,', 'ale +1'], tone: 'host' }, { code: '4294967295', lines: ['1 B danych:', 'licznik wraca do 0'], tone: 'no' }],
      note: 'TCP numeruje bajty, a nie pakiety.' }] },
    { plik: 'wzgledne', pytania: [33, 34, 35, 36, 37, 38, 59, 63, 64, 65], svg: ['przeplyw', {
      title: 'Numer w pakiecie i na ekranie',
      alt: 'Wireshark odejmuje losowy numer początkowy, żeby liczby były krótkie.',
      steps: [{ code: '1756662395', lines: ['numer w pakiecie', '(tcp.seq_raw)'], tone: 'net' }, { code: '− 1756662189', lines: ['ISN tego', 'kierunku'], tone: 'host' }, { code: '= 206', lines: ['numer względny', 'na ekranie'], tone: 'ok' }],
      note: 'Każdy kierunek ma swój ISN. tcpdump -S pokazuje pełne numery.' }] },
    { plik: 'zakres', pytania: [39, 40, 41, 42, 43, 44, 56, 66, 84, 89, 90, 91, 92], svg: ['skala', {
      title: 'Dwie dziury z labu',
      alt: 'Rozmiar zakresu to różnica dwóch liczb, bez dodawania jedynki.',
      parts: [{ label: '399854:443294', sub: 'brakuje: 43440 B', tone: 'no' }, { label: '443294:450534', sub: 'odebrane: 7240 B', tone: 'ok' }, { label: '450534:465014', sub: 'brakuje: 14480 B', tone: 'no' }, { label: '465014:660494', sub: 'odebrane: 195480 B', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'ACK 399854', tone: 'no' }],
      note: '43440 / 1448 = 30 segmentów, a 14480 / 1448 = 10 segmentów.' }] },
    { plik: 'powtorka', pytania: [49, 50, 70, 72, 98], svg: ['osCzasu', {
      title: 'Od zguby do powtórki',
      alt: 'Trzy powtórzone ACK mówią nadawcy, że czegoś brakuje.',
      actors: ['nadawca', 'odbiorca'],
      steps: [{ who: 0, text: 'B ginie', tone: 'no' }, { who: 0, text: 'C, D, E', tone: 'net' }, { who: 1, text: '3 × ACK B', tone: 'host' }, { who: 0, text: 'znowu B', tone: 'vio' }, { who: 1, text: 'ACK za E', tone: 'ok' }],
      note: 'U odbiorcy widać duplikaty ACK, a u nadawcy obie wysyłki B.' }] },
    { plik: 'etykiety', pytania: [67, 68, 69, 71, 73, 94, 95, 99, 100], svg: ['warstwy', {
      title: 'Co mówi Wireshark, a co z tego wynika?',
      alt: 'Nie każdy czarny wiersz oznacza problem w sieci.',
      rows: [{ name: 'Dup ACK', desc: 'odbiorcy czegoś brakuje', tag: 'strata?', tone: 'no' }, { name: 'Previous not captured', desc: 'brakuje w pliku, sprawdź dalszy ciąg', tag: 'nie wiadomo', tone: 'host' }, { name: 'ACKed unseen', desc: 'dane dotarły, zgubił je tylko tcpdump', tag: 'sieć OK', tone: 'ok' }, { name: 'Out-Of-Order', desc: 'pakiet przyszedł nie po kolei', tag: 'zwykle OK', tone: 'net' }, { name: 'Spurious', desc: 'powtórka była niepotrzebna', tag: 'ACK za późno', tone: 'vio' }],
      note: 'Segment większy niż MTU to praca karty sieciowej, a nie błąd.' }] },
    { plik: 'ramka', pytania: [74, 75, 76, 77, 78, 79], svg: ['przeplyw', {
      title: 'Jak oddzielić wiadomości?',
      alt: 'TCP oddaje ciąg bajtów, więc długość wiadomości trzeba wysłać samemu.',
      steps: [{ code: '4 bajty', lines: ['ile bajtów', 'ma wiadomość'], tone: 'net' }, { code: 'limit', lines: ['za duża liczba?', 'Zamknij'], tone: 'no' }, { code: 'readNBytes(n)', lines: ['czeka na', 'całą treść'], tone: 'host' }, { code: 'wiadomość', lines: ['teraz dopiero', 'JSON'], tone: 'ok' }],
      note: 'Jedno read() może oddać pół wiadomości albo dwie naraz.' }] },
    { plik: 'potwierdzenie', pytania: [80, 81, 82, 97], svg: ['przeplyw', {
      title: 'Co naprawdę potwierdza ACK?',
      alt: 'ACK wysyła jądro, zanim program zobaczy dane.',
      steps: [{ code: 'dane', lines: ['dotarły', 'do komputera'], tone: 'net' }, { code: 'ACK TCP', lines: ['jądro ma je', 'w buforze'], tone: 'host' }, { code: 'read()', lines: ['program', 'je czyta'], tone: 'vio' }, { code: 'odpowiedź', lines: ['HTTP 200, acks=all:', 'naprawdę gotowe'], tone: 'ok' }],
      note: 'Szybki ACK i wolna odpowiedź: czekasz na aplikację.' }] },
    { plik: 'obrona', pytania: [86, 87, 88], svg: ['warstwy', {
      title: 'Numery sekwencyjne a bezpieczeństwo',
      alt: 'Losowe numery i dokładne sprawdzanie utrudniają atak komuś, kto nie widzi ruchu.',
      rows: [{ name: 'fałszywy RST', desc: 'numer musi się zgadzać co do bajtu', tag: 'RFC 5961', tone: 'ok' }, { name: 'prawie trafiony RST', desc: 'odbiorca pyta: challenge ACK', tag: 'trwa dalej', tone: 'net' }, { name: 'dwie wersje danych', desc: 'ten sam zakres, inna treść', tag: 'alarm IDS', tone: 'no' }, { name: 'SACK Panic, 2019', desc: 'błąd w jądrze, dawno poprawiony', tag: 'aktualizuj', tone: 'host' }],
      note: 'Kogoś, kto podsłuchuje ruch, zatrzyma dopiero TLS.' }] },
  ],
  '04': [
    { plik: 'rto', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 39, 40, 42, 43, 62, 92, 100], svg: ['przeplyw', {
      title: 'Skąd bierze się RTO?',
      alt: 'Do średniego czasu dodajesz zapas, a Linux daje co najmniej 200 ms zapasu.',
      steps: [{ code: 'RTT 100', lines: ['pierwszy', 'pomiar'], tone: 'net' }, { code: 'RTTVAR 50', lines: ['połowa', 'pomiaru'], tone: 'vio' }, { code: '4 × 50 = 200', lines: ['zapas,', 'w Linuksie min. 200'], tone: 'host' }, { code: 'RTO 300', lines: ['100 + 200', 'milisekund'], tone: 'ok' }],
      note: 'RTT 20 ms: zapas 40 to za mało, więc 20 + 200 = 220 ms.' }] },
    { plik: 'srtt', pytania: [9, 10, 11, 12, 13, 14, 15, 16, 41, 46, 47, 91], svg: ['przeplyw', {
      title: 'Jak zmienia się średnia?',
      alt: 'Nowy pomiar przesuwa średnią tylko o jedną ósmą różnicy.',
      steps: [{ code: 'SRTT 100', lines: ['stara', 'średnia'], tone: 'brak' }, { code: 'pomiar 140', lines: ['różnica', '40 ms'], tone: 'net' }, { code: '40 / 8 = 5', lines: ['bierzesz', 'jedną ósmą'], tone: 'host' }, { code: 'SRTT 105', lines: ['nowa', 'średnia'], tone: 'ok' }],
      note: 'Pomiarów z powtórzonych segmentów nie bierze się pod uwagę.' }] },
    { plik: 'backoff', pytania: [17, 18, 19, 20, 21, 22, 44, 45, 95], svg: ['osCzasu', {
      title: 'Czekanie rośnie dwa razy',
      alt: 'Po każdej nieudanej próbie przerwa się podwaja.',
      actors: ['wysyłka', 'czekanie'],
      steps: [{ who: 1, text: '200 ms', tone: 'net' }, { who: 0, text: 'próba 1', tone: 'brak' }, { who: 1, text: '400 ms', tone: 'host' }, { who: 0, text: 'próba 2', tone: 'brak' }, { who: 1, text: '800 ms', tone: 'no' }],
      note: 'Po trzeciej próbie: 1600 ms. Górna granica to 120 s.' }] },
    { plik: 'szansa', pytania: [23, 24, 25, 26, 27, 28, 29, 30, 93, 94], svg: ['warstwy', {
      title: 'Czy odpowiedź przejdzie bez straty?',
      alt: 'Im więcej pakietów, tym większa szansa, że któryś zginie.',
      rows: [{ name: '1%, 14 pakietów', desc: '0,99^14 = 86,9% bez straty', tag: '13,1% ze stratą', tone: 'ok' }, { name: '1%, 100 pakietów', desc: '0,99^100 = 36,6% bez straty', tag: '63,4%', tone: 'host' }, { name: '5%, 14 pakietów', desc: '0,95^14 = 48,8% bez straty', tag: '51,2%', tone: 'host' }, { name: '5%, 50 pakietów', desc: '0,95^50 = 7,7% bez straty', tag: '92,3%', tone: 'no' }],
      note: 'Najpierw policz szansę, że nic nie zginie, potem odejmij od 100%.' }] },
    { plik: 'lab', pytania: [31, 32, 33, 34, 35, 36, 37, 38, 54, 55], svg: ['warstwy', {
      title: 'Co zmieniło 5% strat?',
      alt: 'Straty najbardziej wydłużają najwolniejsze odpowiedzi.',
      rows: [{ name: '0% strat, pula', desc: 'p50 43 ms', tag: 'p99 47 ms', tone: 'ok' }, { name: '5% strat, pula', desc: 'p50 83 ms, 19 razy czekano na RTO', tag: 'p99 659 ms', tone: 'host' }, { name: '0% strat, bez puli', desc: 'p50 64 ms', tag: 'p99 70 ms', tone: 'ok' }, { name: '5% strat, bez puli', desc: 'p50 66 ms, 39 powtórzonych SYN', tag: 'p99 1337 ms', tone: 'no' }],
      note: 'Pula połączeń nie wysyła SYN, więc nie traci na nim sekundy.' }] },
    { plik: 'koszt', pytania: [48, 49, 50, 51, 52, 53, 81, 82, 83, 84, 85, 97, 98], svg: ['warstwy', {
      title: 'Ile kosztuje zgubiony segment?',
      alt: 'Cena zależy od tego, czy za zgubą dotarło coś jeszcze.',
      rows: [{ name: 'środek odpowiedzi', desc: 'następne dane dotarły, odbiorca od razu zgłasza brak', tag: 'ok. 1 RTT', tone: 'ok' }, { name: 'koniec, z TLP', desc: 'nadawca po ok. 2 RTT wysyła końcówkę na próbę', tag: 'kilka RTT', tone: 'net' }, { name: 'koniec, bez TLP', desc: 'nikt nie zgłasza braku, zostaje zegar', tag: 'min. 200 ms', tone: 'host' }, { name: 'SYN', desc: 'nie ma jeszcze pomiaru RTT', tag: '1 s', tone: 'no' }],
      note: 'Segment ze środka naprawia się szybko, a SYN najwolniej.' }] },
    { plik: 'spozniony', pytania: [56, 57, 70, 89, 90], svg: ['osCzasu', {
      title: 'Powtórka, która nie była potrzebna',
      alt: 'Dane dotarły, ale ACK się spóźnił i nadawca wysłał je drugi raz.',
      actors: ['nadawca', 'odbiorca'],
      steps: [{ who: 0, text: 'dane', tone: 'net' }, { who: 1, text: 'ma dane', tone: 'ok' }, { who: 1, text: 'ACK się spóźnia', tone: 'host' }, { who: 0, text: 'RTO: znowu dane', tone: 'no' }, { who: 1, text: 'D-SACK: już mam', tone: 'vio' }],
      note: 'Każdy późniejszy ACK potwierdza też wszystko, co było wcześniej.' }] },
    { plik: 'liczniki', pytania: [58, 59, 60, 61, 63, 64, 65, 76, 77, 78, 88], svg: ['warstwy', {
      title: 'Gdzie szukać powtórek?',
      alt: 'Każdy licznik mówi o innym rodzaju powtórki.',
      rows: [{ name: 'TcpRetransSegs', desc: 'wszystkie powtórki; podziel przez TcpOutSegs', tag: 'odsetek', tone: 'net' }, { name: 'TCPFastRetrans', desc: 'naprawione szybko', tag: 'tanie', tone: 'ok' }, { name: 'TCPTimeouts', desc: 'czekały na zegar', tag: 'drogie', tone: 'no' }, { name: 'TCPSynRetrans', desc: 'powtórzone SYN', tag: '1 s każdy', tone: 'host' }, { name: 'retrans:0/7', desc: 'teraz 0, od początku połączenia 7', tag: 'ss -ti', tone: 'vio' }],
      note: 'Jeden host: szukaj w nim. Wiele hostów: szukaj w sieci.' }] },
    { plik: 'limit', pytania: [71, 72, 73, 74, 75, 86, 87], svg: ['skala', {
      title: 'Jaki ustawić read timeout?',
      alt: 'Limit musi zmieścić zwykły czas odpowiedzi i jedno czekanie na RTO.',
      parts: [{ label: 'zwykły czas', sub: 'p99 = 250 ms', tone: 'ok' }, { label: 'jedna powtórka', sub: 'RTO: 200 ms i więcej', tone: 'host' }, { label: 'zapas', sub: 'do 600 ms', tone: 'net' }],
      marks: [{ part: 0, at: 0.3, label: '80 ms: za krótko', tone: 'no' }, { part: 2, at: 1, label: '600 ms', tone: 'ok' }],
      note: 'Ponawiaj najwyżej kilka razy, z rosnącą i losową przerwą.' }] },
    { plik: 'martwy', pytania: [66, 67, 68, 69, 99], svg: ['warstwy', {
      title: 'Druga strona zniknęła. Kiedy to zauważysz?',
      alt: 'Bez własnego limitu program czeka około kwadransa.',
      rows: [{ name: 'sam system', desc: '15 powtórek: 0,2 s, 0,4 s, 0,8 s … 120 s', tag: '924,6 s', tone: 'no' }, { name: 'tcp_retries2 = 8', desc: 'mniej powtórek, dla całego serwera', tag: 'ok. 100 s', tone: 'host' }, { name: 'TCP_USER_TIMEOUT', desc: 'limit dla jednego połączenia', tag: 'np. 30 s', tone: 'net' }, { name: 'read timeout', desc: 'limit w Twoim programie', tag: 'np. 600 ms', tone: 'ok' }],
      note: 'rto_min zmniejszaj tylko w sieci, którą w całości kontrolujesz.' }] },
  ],
  '05': [
    { plik: 'bdp', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 55, 57, 97], svg: ['skala', {
      title: 'Ile danych mieści się w drodze?',
      alt: 'Przy małym oknie nadawca większość czasu czeka na potwierdzenie.',
      parts: [{ label: '64 KiB', sub: 'wysyła', tone: 'ok' }, { label: 'czeka na ACK', sub: 'łącze stoi puste', tone: 'no' }, { label: 'czeka na ACK', sub: 'łącze stoi puste', tone: 'no' }, { label: 'czeka na ACK', sub: 'łącze stoi puste', tone: 'no' }],
      marks: [{ part: 0, at: 1, label: 'okno się skończyło', tone: 'no' }, { part: 3, at: 1, label: 'BDP: łącze pełne', tone: 'ok' }],
      note: 'BDP = szybkość w bajtach × RTT. 1 Gb/s i 80 ms: 125 000 000 × 0,08 = 10 MB.' }] },
    { plik: 'szybkosc', pytania: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 56, 72, 80, 81, 89], svg: ['warstwy', {
      title: 'Ile przejdzie w jedną sekundę?',
      alt: 'Jedno okno na jedną podróż: dłuższa droga daje wolniejszy transfer.',
      rows: [{ name: '64 KiB, 1 ms', desc: '65 536 × 8 / 0,001', tag: '524,3 Mb/s', tone: 'ok' }, { name: '64 KiB, 10 ms', desc: '65 536 × 8 / 0,01', tag: '52,4 Mb/s', tone: 'net' }, { name: '64 KiB, 80 ms', desc: '65 536 × 8 / 0,08', tag: '6,6 Mb/s', tone: 'no' }, { name: '4 MiB, 80 ms', desc: '4 194 304 × 8 / 0,08', tag: '419,4 Mb/s', tone: 'ok' }],
      note: 'Szybkość = okno × 8 / RTT.' }] },
    { plik: 'skala', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 44, 45, 46, 47, 62, 84], svg: ['przeplyw', {
      title: 'Jak odczytać okno z pakietu?',
      alt: 'Pole ma tylko 16 bitów, więc mnoży się je przez skalę z SYN.',
      steps: [{ code: 'SYN', lines: ['wscale 7,', 'ustalone raz'], tone: 'net' }, { code: 'win 502', lines: ['liczba', 'z pakietu'], tone: 'brak' }, { code: '× 2^7', lines: ['czyli', 'razy 128'], tone: 'host' }, { code: '64256 B', lines: ['prawdziwe', 'okno'], tone: 'ok' }],
      note: 'Bez przechwyconego SYN nie znasz skali i widzisz tylko 502.' }] },
    { plik: 'lab', pytania: [35, 36, 37, 38, 39, 40, 41, 42, 60, 61, 73, 99, 100], svg: ['warstwy', {
      title: 'Ten sam serwer, trzech klientów',
      alt: 'O wyniku zdecydował klient, a nie sieć.',
      rows: [{ name: 'czyta wolno', desc: '1 KiB co 50 ms, 26 razy okno 0', tag: '158 KB w 8 s', tone: 'no' }, { name: 'bufor 16 KiB', desc: 'czyta szybko, ale ma mało miejsca', tag: 'ok. 13 MB w 6 s', tone: 'host' }, { name: 'bufor domyślny', desc: 'system powiększa go do 6 MiB', tag: 'ok. 2 GB w 6 s', tone: 'ok' }],
      note: 'Ręczne ustawienie bufora wyłącza jego automatyczne powiększanie.' }] },
    { plik: 'zero', pytania: [43, 49, 50, 51, 83, 85, 91, 92, 98], svg: ['osCzasu', {
      title: 'Okno spada do zera i wraca',
      alt: 'Nadawca pyta sondą, aż odbiorca przeczyta dane i otworzy okno.',
      actors: ['nadawca', 'odbiorca'],
      steps: [{ who: 0, text: 'dane', tone: 'net' }, { who: 1, text: 'ACK, win 0', tone: 'no' }, { who: 0, text: 'sonda: już?', tone: 'host' }, { who: 1, text: 'read() programu', tone: 'vio' }, { who: 1, text: 'win 2896', tone: 'ok' }],
      note: 'Połączenie żyje, dopóki odbiorca odpowiada na sondy.' }] },
    { plik: 'zator', pytania: [52, 53, 54, 63, 64, 79, 88, 90, 96], svg: ['przeplyw', {
      title: 'Dlaczego write() stoi?',
      alt: 'Wolny program po jednej stronie zatrzymuje wątek po drugiej.',
      steps: [{ code: 'program klienta', lines: ['nie czyta', 'danych'], tone: 'no' }, { code: 'bufor klienta', lines: ['pełny: Recv-Q rośnie,', 'okno 0'], tone: 'host' }, { code: 'bufor serwera', lines: ['pełny:', 'Send-Q rośnie'], tone: 'host' }, { code: 'write()', lines: ['wątek serwera', 'czeka'], tone: 'no' }],
      note: 'Szukaj winnego tam, gdzie rośnie Recv-Q.' }] },
    { plik: 'kto', pytania: [48, 65, 66, 86, 87, 93, 94], svg: ['warstwy', {
      title: 'Kto hamuje transfer?',
      alt: 'Nadawca zawsze stosuje mniejsze z dwóch okien.',
      rows: [{ name: 'mały rwnd', desc: 'rwnd 64 KiB, cwnd 1 MiB: mało miejsca u odbiorcy', tag: 'wolno 64 KiB', tone: 'host' }, { name: 'mały cwnd', desc: 'rwnd 6 MiB, cwnd 100 KiB: sieć nie zniesie więcej', tag: 'wolno 100 KiB', tone: 'no' }, { name: 'rwnd_limited', desc: 'ss -ti: hamuje odbiorca', tag: 'jego program', tone: 'net' }, { name: 'sndbuf_limited', desc: 'ss -ti: hamuje bufor nadawcy', tag: 'tcp_wmem', tone: 'vio' }],
      note: 'rwnd chroni odbiorcę, a cwnd chroni sieć.' }] },
    { plik: 'filtry', pytania: [67, 68, 69], svg: ['warstwy', {
      title: 'Czego szukać w Wiresharku?',
      alt: 'Zero window wysyła odbiorca, a window full dotyczy nadawcy.',
      rows: [{ name: 'zero_window', desc: 'odbiorca nie ma miejsca', tag: 'win 0', tone: 'no' }, { name: 'window_full', desc: 'nadawca zużył całe okno', tag: 'czeka', tone: 'host' }, { name: 'zero_window_probe', desc: 'nadawca pyta o miejsce', tag: 'sonda', tone: 'net' }, { name: 'window_update', desc: 'program przeczytał dane', tag: 'można dalej', tone: 'ok' }],
      note: 'Przed każdą nazwą dopisz tcp.analysis.' }] },
    { plik: 'drobne', pytania: [70, 71], svg: ['przeplyw', {
      title: 'Po co czekać z małym oknem?',
      alt: 'Bez czekania łącze wozi prawie same nagłówki.',
      steps: [{ code: '1 bajt danych', lines: ['40 bajtów', 'nagłówków'], tone: 'no' }, { code: 'odbiorca czeka', lines: ['aż zwolni się', 'większe miejsce'], tone: 'host' }, { code: 'okno 1448 B', lines: ['ogłasza', 'całą porcję'], tone: 'net' }, { code: 'pełny segment', lines: ['1448 B danych,', '40 B nagłówków'], tone: 'ok' }],
      note: 'Tak działa algorytm Clarka. U nadawcy pomaga Nagle.' }] },
    { plik: 'obrona', pytania: [74, 75, 76, 77, 78, 82], svg: ['warstwy', {
      title: 'Klient czyta po kilka bajtów',
      alt: 'Zatrzymaj produkcję danych i ogranicz czas oraz liczbę połączeń.',
      rows: [{ name: 'zwykły wątek', desc: 'czeka razem z klientem', tag: '200 i koniec', tone: 'no' }, { name: 'Netty bez kontroli', desc: 'write() odkłada dane w pamięci', tag: 'brak pamięci', tone: 'no' }, { name: 'isWritable()', desc: 'przestań pisać, gdy zwróci false', tag: 'bezpiecznie', tone: 'ok' }, { name: 'Nginx z przodu', desc: 'send_timeout i limit połączeń na adres', tag: 'odcina atak', tone: 'net' }],
      note: 'Limit bezczynności nie złapie kogoś, kto odbiera po trochu.' }] },
  ],
  '06': [
    { plik: 'rozped', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 40, 41, 64, 65, 99], svg: ['warstwy', {
      title: 'Okno i suma to dwie różne liczby',
      alt: 'Okno podwaja się w każdej podróży, a suma dodaje wszystkie okna.',
      rows: [{ name: 'podróż 1', desc: 'okno 10', tag: 'razem 10', tone: 'net' }, { name: 'podróż 2', desc: 'okno 20', tag: 'razem 30', tone: 'net' }, { name: 'podróż 3', desc: 'okno 40', tag: 'razem 70', tone: 'host' }, { name: 'podróż 4', desc: 'okno 80', tag: 'razem 150', tone: 'host' }, { name: 'podróż 5', desc: 'okno 160', tag: 'razem 310', tone: 'ok' }],
      note: '14 KB mieści się w pierwszej podróży. Po k podróżach okno ma 10 × 2^k.' }] },
    { plik: 'bdp', pytania: [15, 16, 17, 18, 19, 20, 62, 63, 96, 97], svg: ['przeplyw', {
      title: 'Ile podróży do pełnej szybkości?',
      alt: 'Podwajasz 10, aż przekroczysz liczbę segmentów mieszczących się na łączu.',
      steps: [{ code: '100 Mb/s, 80 ms', lines: ['mieści się', '690 segmentów'], tone: 'net' }, { code: '6 podróży', lines: ['10 × 2^6 = 640', 'za mało'], tone: 'no' }, { code: '7 podróży', lines: ['10 × 2^7 = 1280', 'wystarczy'], tone: 'ok' }, { code: '7 × 80 ms', lines: ['560 ms', 'rozpędzania'], tone: 'host' }],
      note: 'Połączenie z puli ma to już za sobą.' }] },
    { plik: 'strata', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 42, 44, 45, 46, 47, 48, 84, 90], svg: ['warstwy', {
      title: 'Co zostaje z okna 1000?',
      alt: 'Zwykła strata zmniejsza okno, a timeout cofa na początek.',
      rows: [{ name: 'CUBIC, strata', desc: '1000 × 0,7', tag: '700', tone: 'ok' }, { name: 'Reno, strata', desc: '1000 × 0,5', tag: '500', tone: 'host' }, { name: 'timeout RTO', desc: 'nic nie wróciło, zaczyna od nowa', tag: 'ok. 1', tone: 'no' }],
      note: 'Po stracie okno rośnie powoli, żeby znów nie zatkać łącza.' }] },
    { plik: 'lab', pytania: [29, 30, 31, 32, 33, 34, 35, 36, 60, 61, 82, 87, 95], svg: ['warstwy', {
      title: '10 MB, trzy razy',
      alt: 'Najwolniejsze jest nowe połączenie, a przerwa kosztuje tylko trochę.',
      rows: [{ name: 'nowe połączenie', desc: 'otwarcie i rozpędzanie', tag: '1518 ms', tone: 'no' }, { name: 'rozgrzane', desc: 'okno jest już duże', tag: '963 ms', tone: 'ok' }, { name: 'po 2 s ciszy', desc: 'Linux zmniejszył okno (ustawienie 1)', tag: '1053 ms', tone: 'host' }, { name: 'po 2 s ciszy', desc: 'okno zostało (ustawienie 0)', tag: '964 ms', tone: 'ok' }, { name: 'granica', desc: '839 ms przesyłania + 80 ms RTT', tag: 'ok. 920 ms', tone: 'net' }],
      note: 'tcp_slow_start_after_idle zmieniasz na serwerze, który wysyła.' }] },
    { plik: 'dwaokna', pytania: [37, 38, 39, 53, 68, 74, 76], svg: ['warstwy', {
      title: 'Dwa okna, dwa zadania',
      alt: 'Nadawca nie przekracza żadnego z nich.',
      rows: [{ name: 'rwnd', desc: 'podaje odbiorca: ile zmieści jego bufor', tag: 'w każdym ACK', tone: 'net' }, { name: 'cwnd', desc: 'wylicza nadawca: ile zniesie sieć', tag: 'ss -ti', tone: 'host' }, { name: 'wolno wysłać', desc: 'mniejsze z tych dwóch', tag: 'min(…)', tone: 'ok' }],
      note: 'Pobierasz plik: cwnd ustala serwer. Każde połączenie ma własne.' }] },
    { plik: 'algorytmy', pytania: [49, 50, 51, 52, 71, 80, 86, 94], svg: ['warstwy', {
      title: 'Po czym algorytm poznaje, że ma zwolnić?',
      alt: 'Reno i CUBIC czekają na stratę, a BBR mierzy łącze.',
      rows: [{ name: 'Reno, CUBIC', desc: 'zginął pakiet', tag: 'strata', tone: 'host' }, { name: 'BBR', desc: 'mierzy szybkość i najkrótsze RTT', tag: 'pomiar', tone: 'net' }, { name: 'DCTCP', desc: 'liczy oznaczone pakiety', tag: 'centrum danych', tone: 'vio' }],
      note: 'BBR wysyła równo, a nie paczkami. Zmierz go na swojej trasie.' }] },
    { plik: 'ecn', pytania: [54, 55, 56, 57, 91, 98, 100], svg: ['przeplyw', {
      title: 'Ostrzeżenie zamiast straty',
      alt: 'Router oznacza pakiet, a nadawca zwalnia, choć nic nie zginęło.',
      steps: [{ code: 'CE', lines: ['router oznacza', 'pakiet IP'], tone: 'host' }, { code: 'ECE', lines: ['odbiorca mówi', 'o tym nadawcy'], tone: 'net' }, { code: 'mniejsze okno', lines: ['nadawca', 'zwalnia'], tone: 'vio' }, { code: 'CWR', lines: ['„już', 'zwolniłem”'], tone: 'ok' }],
      note: 'Router bez tej funkcji nadal po prostu wyrzuca pakiety.' }] },
    { plik: 'kolejka', pytania: [58, 59, 75, 79], svg: ['przeplyw', {
      title: 'Dlaczego internet zwalnia przy wysyłaniu?',
      alt: 'Długa kolejka w routerze zamienia stratę w opóźnienie.',
      steps: [{ code: 'duża wysyłka', lines: ['wypełnia', 'łącze'], tone: 'net' }, { code: 'długa kolejka', lines: ['nic nie ginie,', 'TCP nie zwalnia'], tone: 'no' }, { code: 'RTT 20 → 300', lines: ['rozmowa', 'się rwie'], tone: 'no' }, { code: 'fq_codel', lines: ['krótka kolejka,', 'RTT znów małe'], tone: 'ok' }],
      note: 'Większy bufor tylko wydłuży kolejkę.' }] },
    { plik: 'podzial', pytania: [43, 67, 77, 78, 85, 93], svg: ['warstwy', {
      title: 'Kto ile dostanie z łącza?',
      alt: 'Łącze dzieli się na połączenia, a nie na programy.',
      rows: [{ name: 'program A', desc: '1 połączenie', tag: 'ok. 1/5', tone: 'net' }, { name: 'program B', desc: '4 połączenia', tag: 'ok. 4/5', tone: 'host' }, { name: 'atak UDP', desc: 'nie zwalnia przy stratach', tag: 'ile zdoła', tone: 'no' }],
      note: 'Każdy dokłada po trochu, a po stracie mocno zmniejsza okno.' }] },
    { plik: 'wybor', pytania: [69, 70, 89, 92], svg: ['warstwy', {
      title: 'Co wybrać do pobierania?',
      alt: 'Jedno długie połączenie rozpędza się tylko raz.',
      rows: [{ name: 'nowy klient co plik', desc: 'za każdym razem otwarcie i rozpędzanie', tag: 'najwolniej', tone: 'no' }, { name: 'HTTP/2', desc: 'jedno rozpędzone połączenie, strata wstrzymuje wszystko', tag: 'szybko', tone: 'host' }, { name: 'HTTP/3 (QUIC)', desc: 'strata wstrzymuje tylko jeden strumień', tag: 'szybko', tone: 'ok' }],
      note: 'Nadal wolno? Sprawdź kolejno okno odbiorcy, straty i cwnd.' }] },
  ],
  '07': [
    { plik: 'timewait', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 44, 45, 67, 68, 69, 70, 71, 78, 79], svg: ['przeplyw', {
      title: 'Ile gniazd czeka w TIME_WAIT?',
      alt: 'Liczba zamknięć na sekundę razy 60 sekund czekania.',
      steps: [{ code: '500 na sekundę', lines: ['tyle połączeń', 'zamykasz'], tone: 'net' }, { code: '× 60 s', lines: ['tyle trwa', 'TIME_WAIT'], tone: 'host' }, { code: '30 000', lines: ['gniazd czeka', 'naraz'], tone: 'no' }, { code: '28 232 porty', lines: ['klient ma mniej,', 'więc zabraknie'], tone: 'no' }],
      note: 'Serwerowi to zwykle nie szkodzi. Klient potrzebuje puli połączeń.' }] },
    { plik: 'wyciek', pytania: [9, 10, 11, 12, 13, 14, 46, 49, 77, 85, 97], svg: ['skala', {
      title: 'Wyciek: 10 gniazd na minutę, limit 1024',
      alt: 'CLOSE_WAIT nie znika, więc liczba gniazd rośnie aż do limitu.',
      parts: [{ label: '300', sub: 'po 30 min', tone: 'ok' }, { label: '600', sub: 'po godzinie', tone: 'net' }, { label: '900', sub: 'po 1,5 h', tone: 'host' }, { label: '1024', sub: 'po 102 min', tone: 'no' }],
      marks: [{ part: 1, at: 0.5, label: 'tu widać trend', tone: 'ok' }, { part: 3, at: 1, label: 'Too many open files', tone: 'no' }],
      note: 'Czas do awarii = limit / liczba gubionych gniazd na minutę.' }] },
    { plik: 'stany', pytania: [15, 16, 17, 18, 19, 25, 41, 89, 91, 92, 100], svg: ['osCzasu', {
      title: 'Kto w jakim jest stanie?',
      alt: 'TIME_WAIT ma ten, kto zamyka pierwszy, a CLOSE_WAIT ten, kto dostał FIN.',
      actors: ['pierwszy', 'drugi'],
      steps: [{ who: 0, text: 'FIN_WAIT_1', tone: 'net' }, { who: 1, text: 'CLOSE_WAIT', tone: 'no' }, { who: 0, text: 'FIN_WAIT_2', tone: 'net' }, { who: 1, text: 'LAST_ACK', tone: 'host' }, { who: 0, text: 'TIME_WAIT', tone: 'vio' }],
      note: 'Z CLOSE_WAIT wychodzi się tylko przez close() w programie.' }] },
    { plik: 'lab', pytania: [22, 23, 24, 35, 36, 37, 38, 39, 40, 27, 72], svg: ['warstwy', {
      title: '200 żądań na trzy sposoby',
      alt: 'Miejsce i rodzaj stanu mówią, kto nie zamknął połączenia.',
      rows: [{ name: 'leak: klient', desc: 'brak close()', tag: '200 CLOSE-WAIT', tone: 'no' }, { name: 'leak: serwer', desc: 'czeka na FIN klienta', tag: '200 FIN-WAIT-2', tone: 'host' }, { name: 'fixed: klient', desc: 'zamknął poprawnie', tag: '0', tone: 'ok' }, { name: 'fixed: serwer', desc: 'zamykał pierwszy, zniknie po 60 s', tag: '200 TIME-WAIT', tone: 'vio' }, { name: 'linger: obie strony', desc: 'klient wysłał RST', tag: '0', tone: 'net' }],
      note: 'Zero przy linger nie jest zaletą: niewysłane dane przepadają.' }] },
    { plik: 'polowa', pytania: [33, 34, 42, 43, 51, 81, 82], svg: ['osCzasu', {
      title: 'Skończyłem wysyłać, ale czytam dalej',
      alt: 'FIN zamyka tylko jeden kierunek.',
      actors: ['klient', 'serwer'],
      steps: [{ who: 0, text: 'żądanie', tone: 'net' }, { who: 0, text: 'FIN', tone: 'host' }, { who: 1, text: 'liczy wynik', tone: 'brak' }, { who: 1, text: 'odpowiedź', tone: 'ok' }, { who: 1, text: 'FIN', tone: 'host' }],
      note: 'W tym czasie serwer jest w CLOSE_WAIT i to jest w porządku.' }] },
    { plik: 'rst', pytania: [21, 29, 52, 53, 54, 93, 94, 83, 84], svg: ['warstwy', {
      title: 'Skąd bierze się RST?',
      alt: 'RST kończy połączenie od razu, bez czekania i bez potwierdzenia.',
      rows: [{ name: 'nieznane połączenie', desc: 'serwer po restarcie dostał stare dane', tag: 'RST', tone: 'host' }, { name: 'nieprzeczytane dane', desc: 'close() przed końcem odpowiedzi', tag: 'RST', tone: 'no' }, { name: 'SO_LINGER(0)', desc: 'program sam kazał zerwać', tag: 'RST', tone: 'no' }, { name: 'koniec wysyłania', desc: 'zwykłe close()', tag: 'FIN', tone: 'ok' }],
      note: 'Odczyt po RST: „Connection reset”. Zapis: „Broken pipe”.' }] },
    { plik: 'szukaj', pytania: [26, 31, 48, 50, 86, 87, 88, 98], svg: ['przeplyw', {
      title: 'Jak znaleźć wyciek?',
      alt: 'Od liczby gniazd przez numer procesu do miejsca w kodzie.',
      steps: [{ code: 'ss -tan', lines: ['dużo', 'CLOSE-WAIT'], tone: 'no' }, { code: 'ss -tanp', lines: ['który proces,', 'jaki adres'], tone: 'net' }, { code: 'GC.heap_dump', lines: ['kto trzyma', 'obiekty Socket'], tone: 'vio' }, { code: 'try (…)', lines: ['zamyka też', 'po wyjątku'], tone: 'ok' }],
      note: 'Restart usuwa gniazda, ale nie błąd.' }] },
    { plik: 'zamykaj', pytania: [55, 56, 57, 58, 59, 60], svg: ['warstwy', {
      title: 'Co zamykać w Javie?',
      alt: 'Każda biblioteka ma inny obiekt, który trzyma połączenie.',
      rows: [{ name: 'java.net.http', desc: 'strumień z ofInputStream()', tag: 'body().close()', tone: 'net' }, { name: 'OkHttp', desc: 'Response', tag: 'try (…)', tone: 'net' }, { name: 'Apache HttpClient', desc: 'przeczytaj treść i zamknij odpowiedź', tag: 'try (…)', tone: 'net' }, { name: 'JDBC', desc: 'oddaj połączenie do puli', tag: 'close()', tone: 'host' }, { name: 'pętla read()', desc: 'przerwij przy −1', tag: 'potem close()', tone: 'no' }],
      note: 'Nie czekaj na GC: połączenie musi wrócić do puli od razu.' }] },
    { plik: 'cisza', pytania: [28, 61, 62, 63, 90, 32, 66, 75], svg: ['warstwy', {
      title: 'Kto powinien zamknąć pierwszy?',
      alt: 'Klient zamyka przed serwerem i load balancerem.',
      rows: [{ name: 'pula klienta', desc: 'zamyka po 50 s', tag: 'pierwsza', tone: 'ok' }, { name: 'serwer', desc: 'zamyka po 60 s', tag: 'później', tone: 'net' }, { name: 'AWS ALB', desc: 'zamyka po 60 s ciszy', tag: 'domyślnie', tone: 'host' }, { name: 'AWS NLB', desc: 'po 350 s zapomina, potem odsyła RST', tag: 'bez ostrzeżenia', tone: 'no' }],
      note: 'RST od urządzenia po drodze ma zwykle inny TTL niż pakiety serwera.' }] },
    { plik: 'koniec', pytania: [64, 65, 95, 99], svg: ['warstwy', {
      title: 'Jak znika serwer?',
      alt: 'Zwykłe zatrzymanie kończy żądania, a kill -9 urywa je w połowie.',
      rows: [{ name: 'graceful shutdown', desc: 'kończy żądania, potem zamyka', tag: 'odpowiedź cała', tone: 'ok' }, { name: 'kill -9', desc: 'żądanie było przeczytane', tag: 'FIN, brak treści', tone: 'no' }, { name: 'kill -9', desc: 'coś zostało nieprzeczytane', tag: 'RST', tone: 'no' }, { name: 'preStop', desc: 'kilka sekund, zanim zniknie z Service', tag: 'Kubernetes', tone: 'net' }],
      note: 'Od Spring Boot 3.4 graceful shutdown jest włączony domyślnie.' }] },
  ],
  '08': [
    { plik: 'sondy', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 33, 35, 36, 37, 38, 39, 41, 97], svg: ['skala', {
      title: 'Domyślny keepalive w Linuksie',
      alt: 'Najpierw dwie godziny ciszy, dopiero potem dziewięć sond.',
      parts: [{ label: '7200 s', sub: 'cisza', tone: 'brak' }, { label: '9 × 75 s', sub: '675 s sond', tone: 'host' }, { label: '7875 s', sub: 'połączenie martwe', tone: 'no' }],
      marks: [{ part: 0, at: 0.05, label: 'NAT zapomina po 350 s', tone: 'no' }, { part: 1, at: 0, label: 'pierwsza sonda', tone: 'net' }],
      note: 'Razem: czas ciszy + przerwa × liczba sond. Dla 60, 10 i 3 wychodzi 90 s.' }] },
    { plik: 'limit', pytania: [11, 12, 13, 14, 15, 16, 17, 18, 42, 43, 44, 45, 91, 86], svg: ['warstwy', {
      title: 'Czy sonda zdąży?',
      alt: 'Pierwsza sonda musi wyjść, zanim urządzenie zapomni połączenie.',
      rows: [{ name: 'ALB 60 s, sonda 30 s', desc: 'zostaje 30 s zapasu', tag: 'zdąży', tone: 'ok' }, { name: '240 s, sonda 200 s', desc: 'Azure: zostaje 40 s zapasu', tag: 'zdąży', tone: 'host' }, { name: 'NAT 350 s, sonda 7200 s', desc: 'ustawienie domyślne', tag: 'za późno', tone: 'no' }, { name: '3600 s, sonda 3600 s', desc: 'brak zapasu', tag: 'za późno', tone: 'no' }],
      note: 'Dobierz czas do najkrótszego limitu po drodze. Ping ICMP nie pomoże.' }] },
    { plik: 'nagle', pytania: [19, 20, 21, 22, 23, 24, 29, 52, 53, 54, 55, 56, 74, 88, 95], svg: ['osCzasu', {
      title: 'Dwa małe zapisy i 40 ms ciszy',
      alt: 'Nadawca czeka na ACK, a odbiorca czeka na resztę danych.',
      actors: ['klient', 'serwer'],
      steps: [{ who: 0, text: 'część 1', tone: 'net' }, { who: 0, text: 'część 2 czeka', tone: 'no' }, { who: 1, text: 'zwleka z ACK', tone: 'host' }, { who: 1, text: 'ACK po 40 ms', tone: 'host' }, { who: 0, text: 'część 2', tone: 'ok' }],
      note: '1000 wywołań po 40 ms to 40 s czekania.' }] },
    { plik: 'nodelay', pytania: [30, 57, 58, 59, 60, 61, 62, 75, 76, 96], svg: ['warstwy', {
      title: 'Jak wysłać nagłówek i treść?',
      alt: 'Najlepszy jest jeden zapis całej wiadomości.',
      rows: [{ name: '2 zapisy, Nagle', desc: 'druga część czeka na ACK', tag: '44 ms', tone: 'no' }, { name: '2 zapisy, NODELAY', desc: 'dwa małe pakiety od razu', tag: '0,19 ms', tone: 'host' }, { name: 'bufor i flush()', desc: 'jeden pakiet, nie ma na co czekać', tag: 'najlepiej', tone: 'ok' }, { name: 'getTcpNoDelay()', desc: 'false znaczy: Nagle działa', tag: 'domyślnie', tone: 'net' }],
      note: 'TCP_CORK działa podobnie, ale zbiera dane w systemie.' }] },
    { plik: 'zapomniane', pytania: [25, 27, 32, 46, 77, 78, 79, 93, 94, 99], svg: ['osCzasu', {
      title: 'Pierwsze żądanie po przerwie',
      alt: 'NAT zapomniał połączenie, a klient o tym nie wie.',
      actors: ['klient', 'NAT'],
      steps: [{ who: 0, text: 'żądanie 1: OK', tone: 'ok' }, { who: 0, text: '8 s ciszy', tone: 'brak' }, { who: 1, text: 'usuwa wpis', tone: 'host' }, { who: 0, text: 'żądanie 2', tone: 'net' }, { who: 1, text: 'wyrzuca', tone: 'no' }],
      note: 'DROP daje timeout, a RST daje „Connection reset”.' }] },
    { plik: 'naprawa', pytania: [26, 28, 31, 40, 48, 49, 50, 51, 68, 70, 84, 92, 98], svg: ['warstwy', {
      title: 'Czym to naprawić?',
      alt: 'Zamknij połączenie wcześniej albo podtrzymuj je sondami.',
      rows: [{ name: 'java.net.http', desc: 'jdk.httpclient.keepalive.timeout', tag: 'w sekundach', tone: 'net' }, { name: 'Apache HttpClient', desc: 'evictIdleConnections, validateAfterInactivity', tag: 'pula', tone: 'net' }, { name: 'HikariCP', desc: 'keepaliveTime krótszy niż limit NAT', tag: 'np. 60 s', tone: 'net' }, { name: 'zwykłe gniazdo', desc: 'setKeepAlive(true) i TCP_KEEPIDLE', tag: 'sondy', tone: 'vio' }, { name: 'powtórka', desc: 'tylko dla żądań idempotentnych', tag: 'dodatek', tone: 'host' }],
      note: 'Dłuższy read timeout nie pomoże, bo odpowiedź nie przyjdzie.' }] },
    { plik: 'kolejnosc', pytania: [47, 71, 72, 73], svg: ['skala', {
      title: 'Kto zamyka pierwszy?',
      alt: 'Klient ma najkrótszy czas, więc nigdy nie użyje zamkniętego połączenia.',
      parts: [{ label: '50 s', sub: 'pula klienta', tone: 'ok' }, { label: '60 s', sub: 'ALB', tone: 'host' }, { label: '75 s', sub: 'Nginx lub Tomcat', tone: 'net' }],
      marks: [{ part: 0, at: 1, label: 'klient zamyka sam', tone: 'ok' }, { part: 1, at: 1, label: 'ALB zamyka przed serwerem', tone: 'host' }],
      note: 'Gdy serwer zamknie przed ALB, użytkownik może dostać 502.' }] },
    { plik: 'proxy', pytania: [34, 66, 67, 81, 83, 85], svg: ['przeplyw', {
      title: 'Dlaczego sonda nie dociera do serwera?',
      alt: 'Proxy kończy połączenie klienta i otwiera drugie.',
      steps: [{ code: 'klient', lines: ['wysyła', 'sondę TCP'], tone: 'net' }, { code: 'proxy (ALB)', lines: ['odpowiada samo,', 'sonda ginie tutaj'], tone: 'host' }, { code: 'drugie TCP', lines: ['o sondzie', 'nic nie wie'], tone: 'brak' }, { code: 'ping WebSocket', lines: ['idzie do końca,', 'jak dane'], tone: 'ok' }],
      note: 'Ping aplikacji sprawdza też, czy program się nie zawiesił.' }] },
    { plik: 'podglad', pytania: [63, 64, 65, 87, 89], svg: ['warstwy', {
      title: 'Gdzie to zobaczysz?',
      alt: 'Sonda ma numer o jeden mniejszy i nie zmienia danych.',
      rows: [{ name: 'ss -tno', desc: 'timer:(keepalive,58sec,0)', tag: 'sonda za 58 s', tone: 'net' }, { name: 'Wireshark', desc: '[TCP Keep-Alive]', tag: 'to nie błąd', tone: 'ok' }, { name: 'conntrack -L', desc: 'brak wpisu na routerze', tag: 'NAT zapomniał', tone: 'no' }],
      note: 'Zero na końcu: żadna sonda nie czeka na odpowiedź.' }] },
    { plik: 'martwy', pytania: [69, 80, 82, 90], svg: ['warstwy', {
      title: 'Druga strona zniknęła bez pożegnania',
      alt: 'Dobierz sposób do tego, czy coś wysyłasz.',
      rows: [{ name: 'nic nie wysyłasz', desc: 'telefon stracił zasięg', tag: 'keepalive', tone: 'net' }, { name: 'wysyłasz dane', desc: 'brak ACK, system powtarza ok. 15 min', tag: 'USER_TIMEOUT', tone: 'host' }, { name: 'telefon', desc: 'częste sondy zużywają baterię', tag: 'rzadziej', tone: 'vio' }, { name: 'dłuższy limit', desc: 'porzucone wpisy zapychają tablicę zapory', tag: 'nie rób tego', tone: 'no' }],
      note: 'Najlepiej ustawić keepalive i TCP_USER_TIMEOUT razem.' }] },
  ],
  '09': [
    { plik: 'czas', pytania: [31, 32, 33, 34, 35, 36, 37, 38, 68, 69, 85, 90, 55], svg: ['warstwy', {
      title: 'Ile trwało, zanim przyszedł błąd?',
      alt: 'Szybki błąd to odpowiedź, a pełny limit to cisza.',
      rows: [{ name: '0 ms', desc: 'Network is unreachable: brak trasy', tag: 'lokalnie', tone: 'brak' }, { name: '2–9 ms', desc: 'refused, reset, REJECT', tag: 'ktoś odmówił', tone: 'net' }, { name: 'ok. 3 s', desc: 'No route to host: brak odpowiedzi ARP', tag: 'ta sama sieć', tone: 'host' }, { name: 'pełny limit', desc: 'connect lub read timed out', tag: 'cisza', tone: 'no' }],
      note: 'W labie limit łączenia wynosił 3 s, a odczytu 2 s.' }] },
    { plik: 'etapy', pytania: [41, 42, 43, 44, 45, 46, 47, 48, 97], svg: ['przeplyw', {
      title: 'Na którym etapie padło?',
      alt: 'Wyjątek wskazuje etap, więc wiadomo, gdzie szukać.',
      steps: [{ code: 'DNS', lines: ['UnknownHost', 'Exception'], tone: 'net' }, { code: 'trasa i SYN', lines: ['no route, refused,', 'connect timed out'], tone: 'host' }, { code: 'TLS', lines: ['SSLHandshake', 'Exception'], tone: 'vio' }, { code: 'dane', lines: ['read timed out,', 'connection reset'], tone: 'no' }],
      note: 'Etapy po lewej od błędu działają. Nie trzeba ich sprawdzać.' }] },
    { plik: 'syn', pytania: [1, 2, 3, 4, 5, 6, 21, 22, 23, 70, 71], svg: ['warstwy', {
      title: 'Co odpowiedziano na SYN?',
      alt: 'Trzy różne odpowiedzi dają trzy różne wyjątki.',
      rows: [{ name: 'RST', desc: 'nikt nie słucha na porcie', tag: 'refused', tone: 'net' }, { name: 'ICMP port unreachable', desc: 'zapora z regułą REJECT', tag: 'refused', tone: 'net' }, { name: 'ICMP host prohibited', desc: 'zapora zabrania dostępu', tag: 'No route', tone: 'host' }, { name: 'nic', desc: 'DROP albo wyłączony host', tag: 'connect timeout', tone: 'no' }],
      note: 'Brak odpowiedzi ARP w tej samej sieci: też „No route to host”.' }] },
    { plik: 'lokalnie', pytania: [7, 8, 24, 91, 9, 10, 25, 57, 58], svg: ['warstwy', {
      title: 'Gdy SYN w ogóle nie wyszedł',
      alt: 'Dwa błędy pojawiają się przed łączeniem.',
      rows: [{ name: 'brak trasy', desc: 'system nie wie, dokąd wysłać', tag: 'unreachable', tone: 'no' }, { name: 'nazwa nie istnieje', desc: 'DNS odpowiedział NXDOMAIN', tag: 'not known', tone: 'host' }, { name: 'DNS milczy', desc: 'nie wiadomo, czy nazwa istnieje', tag: 'Temporary…', tone: 'vio' }],
      note: 'Pierwszy sprawdzisz przez ip route, a dwa pozostałe przez dig.' }] },
    { plik: 'broken', pytania: [15, 16, 28, 65], svg: ['osCzasu', {
      title: 'Dlaczego Broken pipe przychodzi późno?',
      alt: 'Pierwszy zapis się udaje, a błąd zgłasza dopiero następny.',
      actors: ['klient', 'serwer'],
      steps: [{ who: 1, text: 'FIN', tone: 'host' }, { who: 0, text: 'write(): OK', tone: 'ok' }, { who: 1, text: 'RST', tone: 'no' }, { who: 0, text: 'write(): błąd', tone: 'no' }],
      note: 'Udany write() znaczy tylko, że dane są w buforze systemu.' }] },
    { plik: 'dane', pytania: [11, 12, 13, 14, 26, 27, 82], svg: ['warstwy', {
      title: 'Połączenie działało i coś poszło nie tak',
      alt: 'Cisza i RST po nawiązaniu połączenia.',
      rows: [{ name: 'ACK, potem cisza', desc: 'serwer pracuje za długo', tag: 'Read timed out', tone: 'host' }, { name: 'RST od serwera', desc: 'program zerwał połączenie', tag: 'Connection reset', tone: 'no' }, { name: 'RST po przerwie', desc: 'load balancer zapomniał połączenie', tag: 'Connection reset', tone: 'no' }, { name: 'RST z innym TTL', desc: 'wysłało je urządzenie po drodze', tag: 'sprawdź kto', tone: 'vio' }],
      note: 'Przechwyć ruch po obu stronach, żeby ustalić nadawcę.' }] },
    { plik: 'tls', pytania: [17, 18, 19, 20, 29, 30, 39, 40, 73, 74, 94, 95, 56], svg: ['warstwy', {
      title: 'Który błąd TLS?',
      alt: 'Komunikat mówi, co się nie zgadza.',
      rows: [{ name: 'Unsupported SSL message', desc: 'druga strona nie mówi TLS', tag: 'popraw port', tone: 'host' }, { name: 'PKIX path building', desc: 'nieznany urząd certyfikacji', tag: 'dodaj CA', tone: 'no' }, { name: 'No subject alternative', desc: 'inna nazwa w certyfikacie', tag: 'popraw adres', tone: 'vio' }, { name: 'handshake_failure', desc: 'różne wersje, szyfry lub brak mTLS', tag: 'ustawienia', tone: 'net' }],
      note: 'Wyłączenie sprawdzania usuwa ochronę, a nie przyczynę.' }] },
    { plik: 'ponow', pytania: [49, 50, 51, 52, 53, 54, 66, 60, 61, 100], svg: ['warstwy', {
      title: 'Czy można ponowić?',
      alt: 'Najważniejsze pytanie: czy żądanie mogło dotrzeć?',
      rows: [{ name: 'brak połączenia', desc: 'refused, connect timeout: żądanie nie dotarło', tag: 'ponów', tone: 'ok' }, { name: 'read timeout, reset', desc: 'mogło się wykonać', tag: 'tylko GET', tone: 'host' }, { name: 'DNS, trasa, TLS', desc: 'błąd ustawień, sam nie minie', tag: 'napraw', tone: 'no' }, { name: 'POST z kluczem', desc: 'serwer rozpozna powtórkę', tag: 'ponów', tone: 'ok' }],
      note: 'Zawsze z przerwą między próbami i limitem ich liczby.' }] },
    { plik: 'przyczyna', pytania: [62, 63, 64, 86, 96], svg: ['warstwy', {
      title: 'Zajrzyj do środka wyjątku',
      alt: 'Zewnętrzny wyjątek jest zawsze ten sam, więc niewiele mówi.',
      rows: [{ name: 'RestClient', desc: 'ResourceAccessException', tag: 'getCause()', tone: 'net' }, { name: 'java.net.http', desc: 'ConnectException, komunikat null', tag: 'getCause()', tone: 'net' }, { name: 'Reactor Netty', desc: 'PrematureCloseException', tag: 'stare połączenie', tone: 'host' }, { name: 'Hikari bez przyczyny', desc: 'brak wolnego połączenia w puli', tag: 'nie sieć', tone: 'no' }],
      note: 'Do metryk zapisuj cel i typ przyczyny.' }] },
    { plik: 'polecenie', pytania: [72, 78, 79, 80, 81], svg: ['warstwy', {
      title: 'Od czego zacząć?',
      alt: 'Każdy wyjątek ma swoje pierwsze polecenie.',
      rows: [{ name: 'Connection refused', desc: 'na serwerze', tag: 'ss -ltnp', tone: 'net' }, { name: 'Connect timed out', desc: 'z miejsca aplikacji, potem zapora', tag: 'nc -vz', tone: 'host' }, { name: 'UnknownHost', desc: 'z wnętrza kontenera', tag: 'dig', tone: 'vio' }, { name: 'Read timed out', desc: 'na serwerze: na co czekają wątki', tag: 'thread dump', tone: 'no' }, { name: 'PKIX', desc: 'openssl s_client', tag: '-showcerts', tone: 'ok' }],
      note: 'Sprawdzaj z tego samego miejsca, w którym działa program.' }] },
  ],
  '10': [
    { plik: 'miejsce', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 53, 55, 70, 86], svg: ['skala', {
      title: 'Ile danych zmieści się w pakiecie 1500 B?',
      alt: 'Od MTU odejmij nagłówek IP i 8 bajtów UDP.',
      parts: [{ label: '20 B', sub: 'IPv4 (IPv6: 40)', tone: 'net' }, { label: '8 B', sub: 'UDP', tone: 'host' }, { label: '1472 B', sub: 'dane (IPv6: 1452)', tone: 'ok' }],
      marks: [{ part: 2, at: 1, label: 'koniec: 1500 B', tone: 'no' }],
      note: 'Tak samo dla innego MTU: odejmij 28 dla IPv4 albo 48 dla IPv6.' }] },
    { plik: 'podzial', pytania: [9, 10, 11, 12, 13, 14, 15, 16, 40, 95, 85], svg: ['skala', {
      title: 'Datagram 3000 B w trzech pakietach',
      alt: 'Trzy tysiące osiem bajtów dzieli się po 1480, więc trzeci pakiet niesie resztę.',
      parts: [{ label: '1480 B', sub: 'z nagłówkiem UDP', tone: 'net' }, { label: '1480 B', sub: 'bez portów', tone: 'host' }, { label: '48 B', sub: 'bez portów', tone: 'host' }],
      marks: [{ part: 0, at: 0.5, label: 'MF=1', tone: 'net' }, { part: 1, at: 0.5, label: 'MF=1', tone: 'host' }, { part: 2, at: 0.5, label: 'MF=0', tone: 'host' }],
      note: 'Zapora widzi porty tylko w pierwszym kawałku.' }] },
    { plik: 'strata', pytania: [17, 18, 19, 20, 21, 22, 54, 63], svg: ['warstwy', {
      title: 'Im więcej kawałków, tym gorzej',
      alt: 'Strata jednego fragmentu niszczy cały datagram.',
      rows: [{ name: '1 pakiet, strata 1%', desc: '0,99', tag: '99%', tone: 'ok' }, { name: '3 pakiety, strata 1%', desc: '0,99 × 0,99 × 0,99', tag: '97%', tone: 'net' }, { name: '6 pakietów, strata 5%', desc: '0,95 sześć razy', tag: '73,5%', tone: 'host' }, { name: '45 pakietów, strata 1%', desc: '0,99 czterdzieści pięć razy', tag: '63,6%', tone: 'no' }],
      note: 'Trzymaj się poniżej MTU, a w Internecie ok. 1200 B.' }] },
    { plik: 'odbicie', pytania: [23, 24, 25, 26, 71, 72, 73, 74, 75, 76, 91, 92, 93], svg: ['przeplyw', {
      title: 'Atak przez odbicie',
      alt: 'Serwer odpowiada temu, czyj adres wpisano w pakiecie.',
      steps: [{ code: 'napastnik', lines: ['podaje adres', 'ofiary'], tone: 'no' }, { code: 'pytanie 60 B', lines: ['do otwartego', 'serwera DNS'], tone: 'host' }, { code: 'odpowiedź 3000 B', lines: ['50 razy', 'więcej'], tone: 'host' }, { code: 'ofiara', lines: ['dostaje dane,', 'o które nie prosiła'], tone: 'no' }],
      note: 'TCP to utrudnia: SYN-ACK trafia do ofiary, a nie do napastnika.' }] },
    { plik: 'porty', pytania: [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 68, 89, 90], svg: ['warstwy', {
      title: 'Kto używa UDP?',
      alt: 'Krótkie wiadomości, dane na żywo i tunele.',
      rows: [{ name: 'nazwy i czas', desc: 'DNS, DHCP, NTP', tag: '53, 67/68, 123', tone: 'net' }, { name: 'nadzór', desc: 'SNMP, trap, syslog, StatsD', tag: '161/162/514/8125', tone: 'host' }, { name: 'tunele', desc: 'VXLAN, WireGuard', tag: '4789, 51820', tone: 'vio' }, { name: 'strony WWW', desc: 'HTTP/3, czyli QUIC', tag: '443', tone: 'ok' }],
      note: 'Reguła dla TCP nie przepuszcza UDP o tym samym numerze.' }] },
    { plik: 'cisza', pytania: [39, 42, 43, 48, 50, 59, 66, 67], svg: ['osCzasu', {
      title: 'Nadawca nie wie, co zginęło',
      alt: 'Po send() nie przychodzi żadna informacja.',
      actors: ['nadawca', 'odbiorca'],
      steps: [{ who: 0, text: 'send() 1', tone: 'net' }, { who: 1, text: 'jest', tone: 'ok' }, { who: 0, text: 'send() 2', tone: 'net' }, { who: 1, text: 'zginął', tone: 'no' }, { who: 0, text: 'nic nie wie', tone: 'brak' }],
      note: 'W labie dotarły 783 datagramy z 1000. Wiedział o tym tylko odbiorca.' }] },
    { plik: 'java', pytania: [41, 49, 51, 58, 60, 61, 62, 96, 98, 99], svg: ['warstwy', {
      title: 'UDP w Javie: co musisz zrobić sam?',
      alt: 'System daje tylko wysyłanie i odbieranie całych wiadomości.',
      rows: [{ name: 'setSoTimeout(500)', desc: 'inaczej receive() czeka bez końca', tag: 'limit', tone: 'ok' }, { name: 'connect(serwer)', desc: 'tylko ten nadawca, widać błędy ICMP', tag: 'filtr', tone: 'net' }, { name: 'numer w wiadomości', desc: 'dopasowanie odpowiedzi i kolejność', tag: 'ponowienia', tone: 'vio' }, { name: 'ponad 65 507 B', desc: 'Message too long', tag: 'wyjątek', tone: 'no' }],
      note: 'Gdy lista rośnie, wybierz TCP albo QUIC.' }] },
    { plik: 'skan', pytania: [77, 78, 79, 100], svg: ['warstwy', {
      title: 'Co mówi skan portu UDP?',
      alt: 'Cisza może znaczyć dwie różne rzeczy.',
      rows: [{ name: 'jest odpowiedź', desc: 'usługa działa', tag: 'open', tone: 'ok' }, { name: 'ICMP unreachable', desc: 'nikt nie słucha', tag: 'closed', tone: 'net' }, { name: 'cisza', desc: 'usługa milczy albo zapora wyrzuca', tag: 'open|filtered', tone: 'host' }],
      note: 'System wysyła mało komunikatów ICMP, dlatego skan trwa długo.' }] },
    { plik: 'bufor', pytania: [80, 81, 82], svg: ['przeplyw', {
      title: 'Sieć działa, a datagramy giną',
      alt: 'Bufor zapełnia się szybciej, niż program czyta.',
      steps: [{ code: 'sieć', lines: ['datagram', 'dotarł'], tone: 'ok' }, { code: 'bufor gniazda', lines: ['pełny,', 'więc wyrzuca'], tone: 'no' }, { code: 'receive()', lines: ['program', 'nie nadąża'], tone: 'host' }, { code: 'RcvbufErrors', lines: ['tu widać', 'porzucone'], tone: 'vio' }],
      note: 'Większy bufor pomaga przy krótkich szczytach, a nie stale.' }] },
    { plik: 'dns', pytania: [37, 38, 56, 57, 87, 83, 84], svg: ['przeplyw', {
      title: 'Pytanie DNS po UDP',
      alt: 'Zwykle wystarczą dwa pakiety, a długa odpowiedź idzie przez TCP.',
      steps: [{ code: 'A? i AAAA?', lines: ['dwa pytania', 'naraz'], tone: 'net' }, { code: 'zgubione?', lines: ['5 s czekania,', 'potem ponowienie'], tone: 'no' }, { code: 'flaga TC', lines: ['odpowiedź się', 'nie zmieściła'], tone: 'host' }, { code: 'TCP 53', lines: ['to samo pytanie', 'jeszcze raz'], tone: 'ok' }],
      note: 'Długie, losowe nazwy w pytaniach mogą oznaczać tunel DNS.' }] },
  ],
  '11': [
    { plik: 'sam', pytania: [10, 11, 12, 80], svg: ['osCzasu', {
      title: 'Zginął pakiet strumienia A',
      alt: 'W QUIC czeka tylko strumień, który stracił dane.',
      actors: ['TCP: A, B, C', 'QUIC: B, C', 'QUIC: A'],
      steps: [{ who: 1, text: 'B po 10 ms', tone: 'ok' }, { who: 1, text: 'C po 12 ms', tone: 'ok' }, { who: 2, text: 'A po 42 ms', tone: 'host' }, { who: 0, text: 'wszystko 42 ms', tone: 'no' }],
      note: 'TCP oddaje dane po kolei, więc jedna luka zatrzymuje wszystkich.' }] },
    { plik: 'migracja', pytania: [4, 5, 6, 7, 8, 9, 40, 41, 42, 71], svg: ['przeplyw', {
      title: 'Telefon przechodzi z Wi-Fi na LTE',
      alt: 'Połączenie rozpoznaje Connection ID, a nie adres.',
      steps: [{ code: 'Wi-Fi', lines: ['stary adres,', 'ID = 7a'], tone: 'net' }, { code: 'LTE', lines: ['nowy adres,', 'nadal rozpoznany'], tone: 'host' }, { code: 'PATH_CHALLENGE', lines: ['serwer sprawdza', 'nowy adres'], tone: 'vio' }, { code: 'ta sama instancja', lines: ['gdy balanser', 'patrzy na ID'], tone: 'ok' }],
      note: 'Zapora i balanser patrzące tylko na adres psują migrację.' }] },
    { plik: 'varint', pytania: [37, 38, 39, 66, 67, 68, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100], svg: ['warstwy', {
      title: 'Dwa bity mówią, ile bajtów czytać',
      alt: 'Prefiks zajmuje miejsce, więc na liczbę zostaje mniej bitów.',
      rows: [{ name: '00: 1 bajt', desc: 'do 63', tag: '37 to 25', tone: 'ok' }, { name: '01: 2 bajty', desc: 'do 16 383', tag: '15293 to 7bbd', tone: 'net' }, { name: '10: 4 bajty', desc: 'do 1 073 741 823', tag: '16384: 80004000', tone: 'host' }, { name: '11: 8 bajtów', desc: 'do 2^62 − 1', tag: 'c2197c5e…', tone: 'vio' }],
      note: 'Najpierw wybierz długość, potem dodaj prefiks do pierwszego bajtu.' }] },
    { plik: 'widac', pytania: [16, 17, 18, 19, 20, 21, 22, 23, 24, 46, 47, 48, 65, 77, 78, 79], svg: ['warstwy', {
      title: 'Co widzi ktoś z boku?',
      alt: 'QUIC szyfruje prawie wszystko poza początkiem.',
      rows: [{ name: 'adresy, porty, ID', desc: 'zawsze jawne', tag: 'widać', tone: 'host' }, { name: 'Initial: nazwa serwera', desc: 'klucz liczy się z ID w pakiecie', tag: 'widać', tone: 'host' }, { name: 'spin bit', desc: 'raz na obieg, nieobowiązkowy', tag: 'czasem', tone: 'net' }, { name: 'numery, ACK, HTTP/3', desc: 'potrzebny plik kluczy albo qlog', tag: 'ukryte', tone: 'no' }],
      note: 'Dlatego IDS i pomiar RTT z boku przestają działać.' }] },
    { plik: 'powtorka', pytania: [13, 14, 15, 72, 73, 74], svg: ['osCzasu', {
      title: '0-RTT można wysłać drugi raz',
      alt: 'Serwer nie odróżni kopii od oryginału.',
      actors: ['klient', 'napastnik', 'serwer'],
      steps: [{ who: 0, text: 'POST w 0-RTT', tone: 'net' }, { who: 2, text: 'płatność 1', tone: 'ok' }, { who: 1, text: 'kopia pakietu', tone: 'no' }, { who: 2, text: 'płatność 2', tone: 'no' }],
      note: 'Na POST z nagłówkiem Early-Data: 1 odpowiedz 425.' }] },
    { plik: 'blokada', pytania: [1, 2, 3, 25, 26, 27, 43, 44, 45, 52, 53, 54], svg: ['przeplyw', {
      title: 'Zapora blokuje UDP/443',
      alt: 'Dobry klient przechodzi na TCP i użytkownik nic nie widzi.',
      steps: [{ code: 'Alt-Svc', lines: ['serwer ogłasza', 'HTTP/3'], tone: 'net' }, { code: 'UDP/443', lines: ['klient próbuje', 'QUIC'], tone: 'host' }, { code: 'brak odpowiedzi', lines: ['zapora', 'wyrzuca pakiety'], tone: 'no' }, { code: 'TCP/443', lines: ['działa dalej', 'przez HTTP/2'], tone: 'ok' }],
      note: 'Klient, który zna tylko HTTP/3, w takiej sieci nie zadziała.' }] },
    { plik: 'limit', pytania: [55, 56, 57, 58, 59, 60, 75, 76], svg: ['skala', {
      title: 'Ile może wysłać serwer, zanim sprawdzi adres?',
      alt: 'Klient wysyła 1200 bajtów, a serwer może odpowiedzieć najwyżej 3600.',
      parts: [{ label: '1200 B', sub: 'od klienta', tone: 'net' }, { label: '3 × 1200 = 3600 B', sub: 'od serwera, potem czeka', tone: 'ok' }],
      marks: [{ part: 0, at: 1, label: 'co najmniej tyle', tone: 'net' }, { part: 1, at: 1, label: 'stop', tone: 'no' }],
      note: 'Pakiet 600 B serwer odrzuci. Limit znika, gdy adres jest potwierdzony.' }] },
    { plik: 'numer', pytania: [31, 32, 33, 34, 35, 36, 69, 70], svg: ['przeplyw', {
      title: 'Jak odtworzyć numer pakietu?',
      alt: 'Początek bierzesz z ostatnich pakietów, a końcówkę z tego.',
      steps: [{ code: '0xa82f30ea', lines: ['największy', 'odebrany'], tone: 'net' }, { code: '0x9b32', lines: ['tyle jest', 'w pakiecie'], tone: 'host' }, { code: '0xa82f9b32', lines: ['pełny', 'numer'], tone: 'ok' }, { code: 'ponowienie', lines: ['zawsze ma', 'nowy numer'], tone: 'vio' }],
      note: 'Wybierz wynik najbliższy następnemu oczekiwanemu numerowi.' }] },
    { plik: 'uklad', pytania: [49, 50, 51, 61, 62, 63, 64], svg: ['warstwy', {
      title: 'Z czego składa się HTTP/3?',
      alt: 'QUIC łączy transport i szyfrowanie w jednej warstwie.',
      rows: [{ name: 'HTTP/3', desc: 'RFC 9114, w Javie od JDK 26', tag: 'aplikacja', tone: 'ok' }, { name: 'QUIC i TLS 1.3', desc: 'RFC 9000, wiadomości TLS w CRYPTO', tag: 'transport', tone: 'net' }, { name: 'UDP', desc: 'zwykle port 443', tag: 'tylko porty', tone: 'host' }, { name: 'IP', desc: 'jak zawsze', tag: 'adresy', tone: 'brak' }],
      note: 'Klucze zmieniają się: Initial, 0-RTT, Handshake, 1-RTT.' }] },
    { plik: 'klucze', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Plik kluczy to sekret',
      alt: 'Z nagraniem ruchu daje całą treść rozmowy.',
      rows: [{ name: 'nagranie ruchu', desc: 'samo pokazuje tylko szum', tag: 'bezpieczne', tone: 'net' }, { name: 'plik kluczy', desc: 'sam nie zawiera treści', tag: 'groźny', tone: 'host' }, { name: 'oba razem', desc: 'hasła, ciasteczka, dane', tag: 'cała treść', tone: 'no' }, { name: 'po analizie', desc: 'usuń plik i sprawdź, kto go czytał', tag: 'sprzątanie', tone: 'ok' }],
      note: 'Klucze zapisuj tylko w testach.' }] },
  ],
  '12': [
    { plik: 'czas', pytania: [22, 23, 24, 66, 78, 79, 89, 90, 95, 96, 98, 99, 100], svg: ['skala', {
      title: 'Gdzie poszło 412 ms?',
      alt: 'Od wysłania żądania do ostatniego bajtu najwięcej zajęło okno zerowe klienta.',
      parts: [{ label: '12 ms', sub: 'jeden obieg', tone: 'net' }, { label: '37 ms', sub: 'praca serwera', tone: 'host' }, { label: '39 ms', sub: 'przesyłanie', tone: 'ok' }, { label: '324 ms', sub: 'klient nie czyta', tone: 'no' }],
      marks: [{ part: 1, at: 1, label: 'pierwszy bajt: 48,7 ms', tone: 'host' }],
      note: 'Szybsze łącze nic tu nie da. Trzeba poprawić program klienta.' }] },
    { plik: 'luka', pytania: [4, 5, 6, 25, 26, 27, 61, 62, 93, 94], svg: ['osCzasu', {
      title: 'Zginął segment 1461',
      alt: 'Trzy powtórzone ACK wywołują ponowienie.',
      actors: ['serwer', 'klient'],
      steps: [{ who: 0, text: '1461 ginie', tone: 'no' }, { who: 0, text: '2921, 4381…', tone: 'net' }, { who: 1, text: '3 × ACK 1461', tone: 'host' }, { who: 0, text: '1461 znowu', tone: 'ok' }, { who: 1, text: 'ACK 8761', tone: 'ok' }],
      note: 'Naprawa trwała 13 ms, czyli mniej więcej jeden obieg.' }] },
    { plik: 'okno', pytania: [1, 2, 3, 34, 35, 36, 63, 68, 69, 80, 97], svg: ['osCzasu', {
      title: 'Okno spada do zera',
      alt: 'Klient nie czyta, więc serwer musi czekać.',
      actors: ['klient', 'serwer'],
      steps: [{ who: 0, text: 'okno 7296', tone: 'host' }, { who: 1, text: 'Window Full', tone: 'net' }, { who: 0, text: 'okno 0', tone: 'no' }, { who: 1, text: 'sonda', tone: 'vio' }, { who: 0, text: 'okno 65152', tone: 'ok' }],
      note: 'Okno ogłasza ten, kto odbiera dane.' }] },
    { plik: 'hamulec', pytania: [31, 32, 33, 37, 38, 39, 77], svg: ['warstwy', {
      title: 'Kto spowalnia transfer?',
      alt: 'Porównaj okno odbiorcy z danymi w drodze.',
      rows: [{ name: 'okno 0 od klienta', desc: 'program klienta nie czyta', tag: 'klient', tone: 'no' }, { name: 'okno 0 od serwera', desc: 'serwer nie nadąża odbierać pliku', tag: 'serwer', tone: 'no' }, { name: 'Window Full', desc: 'klient czyta, ale okno jest mniejsze niż BDP', tag: 'za małe okno', tone: 'host' }, { name: 'mało danych w drodze', desc: 'okno duże, hamuje cwnd nadawcy albo sieć', tag: 'nadawca', tone: 'net' }],
      note: 'Wykres Window Scaling pokazuje obie wartości naraz.' }] },
    { plik: 'skala', pytania: [16, 17, 18, 64, 65, 85, 86, 87, 88], svg: ['przeplyw', {
      title: 'Jak odczytać okno?',
      alt: 'Liczbę z nagłówka mnożysz przez skalę ustaloną w SYN.',
      steps: [{ code: 'SYN: 64 240', lines: ['bez skali,', 'tak jak jest'], tone: 'brak' }, { code: 'skala 7', lines: ['mnożnik', '2^7 = 128'], tone: 'net' }, { code: '502 × 128', lines: ['czyli', '64 256 B'], tone: 'ok' }, { code: '57 × 128', lines: ['7296 B, czyli', '4 segmenty + 1456'], tone: 'host' }],
      note: 'Bez SYN w pliku skala jest nieznana.' }] },
    { plik: 'wdrodze', pytania: [28, 29, 30, 67, 81, 82, 83, 84, 91, 92], svg: ['skala', {
      title: 'Ramka 13: 7300 bajtów w drodze',
      alt: 'Liczy się wszystko za ostatnim potwierdzeniem, razem z luką.',
      parts: [{ label: '1460 B', sub: 'potwierdzone', tone: 'ok' }, { label: '1460 B', sub: 'luka', tone: 'no' }, { label: '5840 B', sub: 'klient ma, bez ACK', tone: 'net' }],
      marks: [{ part: 0, at: 1, label: 'ACK 1461', tone: 'ok' }, { part: 2, at: 1, label: 'następny: 8761', tone: 'net' }],
      note: 'W drodze = następny numer − ostatni ACK = 8761 − 1461.' }] },
    { plik: 'zludzenia', pytania: [7, 8, 9, 10, 11, 12, 13, 14, 15, 73, 74], svg: ['warstwy', {
      title: 'To nie sieć, to pomiar',
      alt: 'Te etykiety powstają na komputerze, który przechwytuje.',
      rows: [{ name: 'luki bez duplikatów ACK', desc: 'tcpdump nie nadążył z zapisem', tag: 'dropped', tone: 'host' }, { name: 'ramki po 64 KB', desc: 'karta tnie je dopiero później', tag: 'TSO, GRO', tone: 'net' }, { name: 'zła suma kontrolna', desc: 'karta wpisuje ją na końcu', tag: 'offload', tone: 'vio' }],
      note: 'Prawdziwa strata ma ślad: duplikaty ACK i ponowienie.' }] },
    { plik: 'dopasuj', pytania: [40, 41, 42, 43, 44, 45, 46, 47, 48, 72, 19, 20, 21], svg: ['warstwy', {
      title: 'Jak połączyć log i dwa pliki?',
      alt: 'Szukaj cech, które są takie same w obu miejscach.',
      rows: [{ name: 'adresy, porty, ISN', desc: 'to samo połączenie w obu plikach', tag: 'pewne', tone: 'ok' }, { name: 'port lokalny w logu', desc: 'łączy żądanie z pakietami', tag: 'pewne', tone: 'ok' }, { name: 'numer tcp.stream', desc: 'w każdym pliku liczony od nowa', tag: 'nie', tone: 'no' }, { name: 'godzina', desc: 'najpierw sprawdź różnicę zegarów', tag: 'ostrożnie', tone: 'host' }],
      note: 'Przy NAT port lub adres po drodze się zmienia.' }] },
    { plik: 'filtr', pytania: [55, 56, 57, 70, 71, 76], svg: ['warstwy', {
      title: 'Dwa rodzaje filtrów',
      alt: 'Jeden decyduje, co zapisać, a drugi tylko ukrywa.',
      rows: [{ name: 'przechwytywania', desc: 'port 8080', tag: 'na zawsze', tone: 'no' }, { name: 'wyświetlania', desc: 'tcp.port == 8080', tag: 'można cofnąć', tone: 'ok' }, { name: 'tcp.len > 0', desc: 'ukrywa ACK, a w nich okno 0', tag: 'uważaj', tone: 'host' }, { name: 'tcp.analysis.flags', desc: 'wszystkie etykiety naraz', tag: 'na początek', tone: 'net' }],
      note: 'Etykiety wylicza Wireshark. W pliku ich nie ma.' }] },
    { plik: 'tokeny', pytania: [58, 59, 60, 75], svg: ['przeplyw', {
      title: 'Plik z ruchem to dane z produkcji',
      alt: 'Do analizy TCP wystarczą początki pakietów.',
      steps: [{ code: 'filtr i -s 128', lines: ['mniej treści', 'w pliku'], tone: 'ok' }, { code: 'zamknięty katalog', lines: ['dostęp tylko', 'dla analityka'], tone: 'net' }, { code: 'po analizie', lines: ['usuń', 'plik'], tone: 'net' }, { code: 'był token?', lines: ['unieważnij go,', 'plik to za mało'], tone: 'no' }],
      note: 'Nagłówek Authorization pozwala działać jako użytkownik.' }] },
    { plik: 'rytm', pytania: [49, 50, 51, 52, 53, 54], svg: ['warstwy', {
      title: 'Równe liczby to czyjś zegar',
      alt: 'Stały odstęp wskazuje ustawienie, a nie przypadek.',
      rows: [{ name: '40 ms lub 200 ms', desc: 'ACK zwleka, a Nagle czeka', tag: 'jeden zapis', tone: 'host' }, { name: '200 ms po stracie', desc: 'zegar RTO w Linuksie', tag: 'ponowienie', tone: 'net' }, { name: '1, 3, 7 s', desc: 'kolejne próby SYN', tag: 'łączenie', tone: 'vio' }, { name: '30, 60, 350 s', desc: 'limit bezczynności', tag: 'RST lub cisza', tone: 'no' }],
      note: 'Losowe opóźnienia wyglądałyby za każdym razem inaczej.' }] },
  ],
  '13': [
    { plik: 'syn', pytania: [1, 31, 32, 33, 34, 35, 36, 68, 81, 82, 83, 84, 88], svg: ['skala', {
      title: 'Kiedy klient ponawia SYN?',
      alt: 'Przerwy między próbami podwajają się, więc po trzech stratach mija siedem sekund.',
      parts: [{ label: '1 s', sub: 'do 2. próby', tone: 'net' }, { label: '2 s', sub: 'do 3. próby', tone: 'host' }, { label: '4 s', sub: 'do 4. próby', tone: 'no' }],
      marks: [{ part: 0, at: 0, label: 'SYN: 0 s', tone: 'ok' }, { part: 1, at: 0, label: '1 s', tone: 'net' }, { part: 1, at: 0.5, label: 'limit 2 s', tone: 'no' }, { part: 2, at: 0, label: '3 s', tone: 'host' }, { part: 2, at: 1, label: '7 s', tone: 'no' }],
      note: 'Przy tcp_syn_retries=6 razem 127 s. Jądra od 6.5 zaczynają od prób co 1 s.' }] },
    { plik: 'kolejka', pytania: [2, 3, 4, 5, 6, 7, 8, 9, 40, 41, 42, 64, 65, 66, 67, 69, 77, 89, 90], svg: ['przeplyw', {
      title: 'Gdzie przepadają połączenia?',
      alt: 'Gotowe połączenia czekają w kolejce, aż program je odbierze.',
      steps: [{ code: 'SYN, SYN-ACK', lines: ['uzgadnianie', 'w systemie'], tone: 'net' }, { code: 'Recv-Q 101', lines: ['czeka więcej,', 'niż wolno (100)'], tone: 'no' }, { code: 'accept()', lines: ['Tomcat odbiera', 'za wolno'], tone: 'host' }, { code: 'min(…)', lines: ['limit to mniejsze z', 'acceptCount, somaxconn'], tone: 'vio' }],
      note: 'Domyślnie system milczy, a z abort_on_overflow=1 wysyła RST.' }] },
    { plik: 'nadwyzka', pytania: [85, 86, 87], svg: ['skala', {
      title: 'Co się stało z 5999 połączeniami?',
      alt: 'Dwie trzecie połączyło się od razu, a jedna trzecia czekała na ponowienie.',
      parts: [{ label: '4100', sub: 'od razu, 2 ms', tone: 'ok' }, { label: '398', sub: 'po 1 s', tone: 'net' }, { label: '800', sub: 'po 3 s', tone: 'host' }, { label: '701', sub: 'po 7 s', tone: 'no' }],
      marks: [{ part: 0, at: 0.7, label: 'mediana', tone: 'ok' }, { part: 3, at: 0.9, label: 'p99', tone: 'no' }],
      note: 'Opóźnionych: 398 + 800 + 701 = 1899, czyli 31,7%.' }] },
    { plik: 'wyciek', pytania: [10, 12, 46, 47, 48, 95, 96], svg: ['skala', {
      title: 'Kiedy zabraknie deskryptorów?',
      alt: 'Dwa i pół gniazda na sekundę zapełnia wolne miejsca w 25 minut.',
      parts: [{ label: '300', sub: 'zajęte na stałe', tone: 'net' }, { label: '3796', sub: 'zapełnia CLOSE-WAIT', tone: 'host' }, { label: '4096', sub: 'limit', tone: 'no' }],
      marks: [{ part: 1, at: 0, label: 'restart', tone: 'ok' }, { part: 1, at: 1, label: 'po 25,3 min: awaria', tone: 'no' }],
      note: '3796 / 2,5 na sekundę = 1518 s. Restart cofa licznik, ale nie błąd.' }] },
    { plik: 'closewait', pytania: [11, 13, 14, 15, 61, 75, 79, 49, 50, 51], svg: ['osCzasu', {
      title: 'Kto zapomniał zamknąć?',
      alt: 'Druga strona się pożegnała, a nasz program nie wywołał close().',
      actors: ['usługa', 'system', 'program'],
      steps: [{ who: 0, text: 'FIN', tone: 'net' }, { who: 1, text: 'ACK', tone: 'ok' }, { who: 1, text: 'CLOSE-WAIT', tone: 'host' }, { who: 2, text: 'brak close()', tone: 'no' }],
      note: 'try-with-resources zamyka także po wyjątku.' }] },
    { plik: 'porty', pytania: [16, 17, 18, 55, 56, 57, 70, 71, 72, 91, 92, 93, 94], svg: ['skala', {
      title: 'Porty kończą się, zanim zaczną wracać',
      alt: 'Przy 600 połączeniach na sekundę porty znikają po 47 sekundach, a pierwszy wraca po 60.',
      parts: [{ label: '28 232 porty', sub: '600 na sekundę', tone: 'host' }, { label: '13 s bez portów', sub: 'Cannot assign requested address', tone: 'no' }],
      marks: [{ part: 0, at: 1, label: 'koniec: 47,1 s', tone: 'no' }, { part: 1, at: 1, label: 'pierwszy wraca: 60 s', tone: 'ok' }],
      note: 'Na stałe da się najwyżej 28 232 / 60 = 470,5 na sekundę.' }] },
    { plik: 'porownanie', pytania: [19, 20, 21, 62, 63], svg: ['warstwy', {
      title: 'TIME-WAIT czy CLOSE-WAIT?',
      alt: 'Pierwszy jest normalny, a drugi oznacza błąd w programie.',
      rows: [{ name: 'TIME-WAIT: kto?', desc: 'strona, która zamknęła pierwsza', tag: 'normalne', tone: 'ok' }, { name: 'TIME-WAIT: jak długo?', desc: '60 s, bez deskryptora', tag: 'samo znika', tone: 'ok' }, { name: 'CLOSE-WAIT: kto?', desc: 'strona, której program nie zamknął', tag: 'błąd', tone: 'no' }, { name: 'CLOSE-WAIT: jak długo?', desc: 'do końca procesu, z deskryptorem', tag: 'nie znika', tone: 'no' }],
      note: 'TIME-WAIT szkodzi tylko klientowi, któremu brakuje portów.' }] },
    { plik: 'bezczynne', pytania: [22, 23, 24, 25, 26, 27, 73, 74, 80, 99, 100], svg: ['skala', {
      title: 'Jak długo pula może trzymać połączenie?',
      alt: 'Połączenie bezczynne ponad 350 sekund jest martwe, choć pula o tym nie wie.',
      parts: [{ label: '0–300 s', sub: 'bezpieczne', tone: 'ok' }, { label: '300–350 s', sub: 'zapas', tone: 'host' }, { label: '350–600 s', sub: 'martwe: 5 z 12', tone: 'no' }],
      marks: [{ part: 0, at: 1, label: 'ustaw tutaj', tone: 'ok' }, { part: 1, at: 1, label: 'limit NLB', tone: 'no' }],
      note: 'RST daje „Connection reset”, a cisza daje timeout odczytu.' }] },
    { plik: 'liczniki', pytania: [28, 29, 30, 58, 59, 60, 76, 97, 98], svg: ['warstwy', {
      title: 'Który licznik mówi prawdę?',
      alt: 'Każda faza połączenia ma swój dowód.',
      rows: [{ name: 'łączenie', desc: 'ListenOverflows +2135', tag: 'winne', tone: 'no' }, { name: 'przesyłanie', desc: 'ponowienia 1244 z 621 800', tag: '0,2%: zdrowe', tone: 'ok' }, { name: 'bezczynność', desc: '5 z 12 połączeń ponad 350 s', tag: 'winne', tone: 'no' }, { name: 'zamykanie', desc: '212 razy CLOSE-WAIT do :9200', tag: 'winne', tone: 'no' }],
      note: 'Licz przyrost w czasie testu, a nie sumę od startu.' }] },
    { plik: 'kto', pytania: [37, 38, 39, 43, 44, 45, 52, 53, 54, 78], svg: ['warstwy', {
      title: 'Czego szukać w ss?',
      alt: 'Stan gniazda podpowiada, kto nie odpowiada.',
      rows: [{ name: 'SYN-SENT', desc: 'my pytamy, druga strona milczy', tag: 'zapora, trasa', tone: 'host' }, { name: 'dużo SYN-RECV', desc: 'klienci nie kończą uzgodnienia', tag: 'SYN flood', tone: 'no' }, { name: 'pełna kolejka LISTEN', desc: 'wszędzie: za mało mocy', tag: 'szczyt', tone: 'net' }, { name: 'pełna na jednej', desc: 'podział ruchu jest nierówny', tag: 'balanser', tone: 'vio' }],
      note: 'SYN cookies chronią pamięć, ale nie łącze.' }] },
  ],
};
