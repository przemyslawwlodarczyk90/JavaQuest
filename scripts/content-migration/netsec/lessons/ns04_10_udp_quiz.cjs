// Quiz (100 pytan) do lekcji _ns_04/10_UdpAndItsUseCases.
const { quizBuilder } = require('./lib.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111550);
  const s = (x) => String(x);
  const frags = (n, mtu = 1500) => Math.ceil((n + 8) / (Math.floor((mtu - 20) / 8) * 8));

  // 1) Maks. ladunek bez fragmentacji (8)
  for (const [mtu, v6] of [[1500, false], [1500, true], [1420, false], [9001, false], [1280, true], [1492, false], [1450, false], [576, false]]) {
    const v = s(mtu - (v6 ? 40 : 20) - 8);
    add(`Maks. ładunek UDP bez fragmentacji przy MTU ${mtu} (${v6 ? 'IPv6' : 'IPv4'})?`, v, [s(mtu - 28 + (v6 ? 20 : 0) + 8), s(mtu - 8), s(mtu), s(mtu - (v6 ? 60 : 40))].filter((x) => x !== v), 'MTU − IP − 8.');
  }
  // 2) Liczba fragmentow (8)
  for (const n of [3000, 1473, 8000, 65507, 1472, 20000, 1000, 4000]) {
    const v = s(frags(n));
    add(`Na ile pakietów IP (MTU 1500) trafi datagram UDP z ${n} B danych?`, v, [s(frags(n) + 1), s(Math.max(1, frags(n) - 1)), s(Math.ceil(n / 1500)), s(frags(n) + 2)].filter((x, i, a) => x !== v && a.indexOf(x) === i).concat([s(frags(n) + 3)]), '(dane + 8) / 1480, w górę.');
  }
  // 3) Prawdopodobienstwo dostarczenia (6)
  const pc = (x) => `${(Math.round(x * 1000) / 10).toFixed(1).replace('.', ',')}%`;
  for (const [p, k] of [[0.01, 3], [0.01, 45], [0.05, 6], [0.02, 10], [0.1, 2], [0.01, 1]]) {
    const v = pc((1 - p) ** k);
    add(`Strata ${String(p * 100).replace('.', ',')}% na pakiet, datagram w ${k} fragmentach. Szansa dostarczenia całości?`, v, [pc(1 - p * k * 1.5), pc(1 - p), pc(p), pc(((1 - p) ** k) / 2)].filter((x) => x !== v), '(1 − p)^k.');
  }
  // 4) Amplifikacja (4)
  for (const [req, resp, name] of [[60, 3000, 'DNS'], [90, 2700, 'SSDP'], [52, 3640, 'CLDAP'], [15, 750000, 'memcached']]) {
    const v = `ok. ${Math.round(resp / req)}×`;
    add(`${name}: zapytanie ${req} B, odpowiedź ${resp} B. Współczynnik amplifikacji?`, v, [`ok. ${Math.round(req / resp * 100) / 100}×`, `ok. ${Math.round(resp / req) * 10}×`, `ok. ${Math.round(resp - req)}×`, '1×'].filter((x) => x !== v), 'odpowiedź / zapytanie.');
  }
  // 5) Porty uslug UDP (10)
  const P = [['DNS', '53'], ['NTP', '123'], ['syslog', '514'], ['StatsD', '8125'], ['SNMP (zapytania)', '161'], ['SNMP trap', '162'], ['TFTP', '69'], ['DHCP serwer', '67'], ['VXLAN', '4789'], ['WireGuard (domyślnie)', '51820']];
  const all = P.map(([, x]) => x);
  P.forEach(([n, port], i) => add(`Na jakim porcie UDP działa ${n}?`, port, [all[(i + 2) % 10], all[(i + 5) % 10], all[(i + 8) % 10]], 'Lista portów.'));
  // 6) Lab (8)
  const L = [
    ['Jakie zapytania DNS wysłał resolver dla api.lab?', 'A? i AAAA? równolegle z jednego portu', ['Tylko A?', 'ANY?', 'MX?']],
    ['Co odpowiedział dnsmasq na AAAA? api.lab?', 'Refused', ['A 10.9.0.2', 'NXDOMAIN', 'Brak odpowiedzi']],
    ['Ile odpowiedzi dostał nadawca metryk StatsD?', 'Zero', ['Jedną na metrykę', 'Jedną zbiorczą', 'ACK TCP']],
    ['Co się stało z datagramem 3000 B?', 'Pofragmentowany na 3 pakiety IP', ['Odrzucony', 'Wysłany w 1 pakiecie', 'Zamieniony na TCP']],
    ['Co zgłosiła Java przy 65 508 B?', 'SocketException: Message too long', ['Nic', 'Connection refused', 'BufferOverflowException']],
    ['Ile z 1000 datagramów dotarło przy netem loss 20%?', '783', ['1000', '200', '0']],
    ['Co wiedział nadawca o stratach w serii 1000 datagramów?', 'Nic — UDP nie informuje o stratach', ['Dostał 217 błędów', 'Dostał ICMP o każdej stracie', 'Retransmitował brakujące']],
    ['Co oznaczało „bad udp cksum” w tcpdump na nadawcy?', 'Offload sumy kontrolnej do karty sieciowej', ['Uszkodzone pakiety', 'Atak', 'Błąd Javy']],
  ];
  for (const [q, a, w] of L) add(`Packet Lab: ${q}`, a, w, 'Pomiar z labu w Dockerze.');

  // 7) Fakty (56)
  const facts = [
    ['Ile bajtów ma nagłówek UDP?', '8', ['20', '40', '12'], 'Porty, długość, suma.'],
    ['Jakie pola ma nagłówek UDP?', 'Port źródłowy, port docelowy, długość, suma kontrolna', ['Seq, ack, okno, flagi', 'TTL, protokół, adresy', 'Typ, kod, suma'], 'Tylko 4 pola.'],
    ['Który dokument definiuje UDP?', 'RFC 768', ['RFC 793', 'RFC 9000', 'RFC 1918'], '1980.'],
    ['Czy UDP potwierdza dostarczenie?', 'Nie', ['Tak, ACK', 'Tylko dla DNS', 'Tylko w IPv6'], 'Zawodny.'],
    ['Czy UDP zachowuje granice wiadomości?', 'Tak — jeden send() to jeden datagram', ['Nie, to strumień', 'Tylko do 512 B', 'Tylko w multicast'], 'Inaczej niż TCP.'],
    ['Czy UDP gwarantuje kolejność?', 'Nie', ['Tak', 'Tylko w LAN', 'Tylko z SACK'], 'Aplikacja numeruje.'],
    ['Czy UDP ma kontrolę przeciążenia?', 'Nie — wysyła tak szybko, jak aplikacja', ['Tak, CUBIC', 'Tak, slow start', 'Tylko dla QUIC wbudowaną w UDP'], 'QUIC ma własną.'],
    ['Czy suma kontrolna UDP jest obowiązkowa?', 'W IPv6 tak, w IPv4 opcjonalna', ['Zawsze opcjonalna', 'Zawsze obowiązkowa', 'Nie istnieje'], '0 = brak w IPv4.'],
    ['Maksymalny ładunek UDP w IPv4:', '65 507 B', ['65 535 B', '1472 B', '65 527 B'], '65 535 − 20 − 8.'],
    ['Co dzieje się z datagramem, gdy zginie jeden z jego fragmentów?', 'Cały datagram jest tracony', ['Dociera bez tego fragmentu', 'Fragment jest retransmitowany', 'Zamienia się na TCP'], 'Brak retransmisji.'],
    ['Zalecany rozmiar bufora EDNS0 od DNS Flag Day 2020:', '1232 B', ['512 B', '4096 B', '65 535 B'], 'Unikanie fragmentacji.'],
    ['Klasyczny limit odpowiedzi DNS po UDP:', '512 B', ['1232 B', '1500 B', '64 KB'], 'RFC 1035.'],
    ['Co robi resolver, gdy odpowiedź DNS ma flagę TC?', 'Ponawia zapytanie po TCP', ['Odrzuca ją', 'Używa połowy', 'Zgłasza błąd zawsze'], 'Truncated.'],
    ['Które API Javy służy do UDP?', 'DatagramSocket / DatagramChannel', ['ServerSocket', 'HttpClient', 'SSLSocket'], 'Datagramy.'],
    ['Co trzeba ustawić, by receive() nie czekał w nieskończoność?', 'setSoTimeout', ['setTcpNoDelay', 'setKeepAlive', 'setReuseAddress'], 'Inaczej wisi.'],
    ['Co zgłasza Java na połączonym DatagramSocket po ICMP port unreachable?', 'PortUnreachableException', ['ConnectException', 'UnknownHostException', 'BindException'], 'connect() na gnieździe UDP.'],
    ['Po co connect() na DatagramSocket?', 'Ustala domyślny cel i odbiera tylko od niego (oraz błędy ICMP)', ['Wykonuje handshake', 'Włącza TCP', 'Szyfruje'], 'Bez handshake.'],
    ['Który wyjątek przy datagramie > 65 507 B?', 'SocketException: Message too long', ['BufferOverflowException', 'IOException: Broken pipe', 'Brak wyjątku'], 'Zmierzone.'],
    ['Dlaczego Micrometer StatsD ogranicza rozmiar pakietu (maxPacketLength)?', 'By uniknąć fragmentacji i utraty metryk', ['Bo StatsD nie obsługuje UDP', 'Bo TCP tego wymaga', 'Bez powodu'], 'Ok. 1400 B.'],
    ['Format linii StatsD:', 'nazwa:wartość|typ (np. orders.created:1|c)', ['JSON', 'protobuf', 'SQL'], 'Prosty tekst.'],
    ['Typ „c” w StatsD oznacza:', 'Licznik (counter)', ['Gauge', 'Timer', 'Set'], 'g = gauge, ms = timer.'],
    ['Dlaczego metryki często wysyła się po UDP?', 'Wysyłka nie blokuje aplikacji, nawet gdy kolektor nie działa', ['Bo UDP jest szyfrowany', 'Bo gwarantuje dostarczenie', 'Bo TCP nie działa z metrykami'], 'Kompromis.'],
    ['Czym ryzykujesz, wysyłając logi audytowe po UDP syslog?', 'Utratą zdarzeń bez śladu i brakiem szyfrowania', ['Nadmiarem duplikatów', 'Zbyt wolnym DNS', 'Niczym'], 'TCP/TLS RFC 5425.'],
    ['Który protokół HTTP działa na UDP?', 'HTTP/3 (QUIC)', ['HTTP/1.1', 'HTTP/2', 'WebSocket'], 'Port 443/UDP.'],
    ['Dlaczego gry i VoIP używają UDP?', 'Aktualność ważniejsza niż kompletność; brak head-of-line blocking', ['Bo UDP jest szyfrowany', 'Bo TCP nie obsługuje dźwięku', 'Bo UDP ma większe pakiety'], 'Spóźnione = bezużyteczne.'],
    ['Narzut VXLAN zmniejsza MTU poda do:', '1450 B (przy fizycznym 1500)', ['1500 B', '1280 B', '9000 B'], '50 B narzutu.'],
    ['Co to jest atak reflection/amplification?', 'Małe zapytania ze sfałszowanym źródłem ofiary wywołują duże odpowiedzi kierowane do ofiary', ['Zalewanie SYN', 'Podsłuch Wi-Fi', 'Przejęcie BGP'], 'Możliwe dzięki UDP.'],
    ['Dlaczego TCP jest mniej podatny na odbicie niż UDP?', 'Handshake weryfikuje, że nadawca odbiera pakiety pod swoim adresem', ['Bo jest szyfrowany', 'Bo ma większy nagłówek', 'Nie jest'], 'SYN-ACK trafia do prawdziwego adresu.'],
    ['Które usługi są klasycznymi wzmacniaczami UDP?', 'DNS, NTP, memcached, SSDP, CLDAP', ['SSH, HTTPS, SMTP', 'BGP, OSPF, RIP', 'LDAPS, IMAPS, POP3S'], 'Publicznie wystawione.'],
    ['Co to jest BCP 38?', 'Filtrowanie pakietów ze sfałszowanym adresem źródłowym na brzegu sieci', ['Standard DNS', 'Algorytm przeciążenia', 'Format logów'], 'Anti-spoofing.'],
    ['Co to jest Response Rate Limiting (RRL)?', 'Ograniczanie tempa identycznych odpowiedzi serwera DNS — utrudnia amplifikację', ['Szyfrowanie DNS', 'Cache DNS', 'Typ rekordu'], 'Serwery autorytatywne.'],
    ['Dlaczego otwarty resolver DNS jest problemem?', 'Każdy w Internecie może użyć go jako wzmacniacza', ['Bo jest wolny', 'Bo nie obsługuje IPv6', 'Nie jest problemem'], 'Odpowiadaj tylko swoim.'],
    ['Wynik skanowania portu UDP bez odpowiedzi oznacza:', 'Otwarty lub filtrowany (open|filtered)', ['Na pewno zamknięty', 'Na pewno otwarty', 'Błąd skanera'], 'Niejednoznaczność.'],
    ['Zamknięty port UDP zwykle odpowiada:', 'ICMP port unreachable', ['RST', 'SYN-ACK', 'Nic zawsze'], 'Odpowiednik RST.'],
    ['Dlaczego skan UDP jest wolny?', 'Jądra ograniczają tempo komunikatów ICMP unreachable', ['Bo UDP ma handshake', 'Bo pakiety są duże', 'Nie jest wolny'], 'Rate limit ICMP.'],
    ['Który licznik pokazuje porzucenia UDP z powodu pełnego bufora odbiorczego?', 'UdpRcvbufErrors (nstat) / receive buffer errors (netstat -su)', ['TcpRetransSegs', 'IpForwDatagrams', 'TcpExtListenDrops'], 'Wolny odbiorca.'],
    ['Jak zmniejszyć porzucenia UDP po stronie odbiorcy?', 'Większy SO_RCVBUF, osobny wątek odbioru, SO_REUSEPORT', ['TCP_NODELAY', 'setKeepAlive', 'Mniejsze MTU'], 'Nadążanie.'],
    ['Czy zwiększanie SO_RCVBUF dla UDP ma sens?', 'Tak — chroni przed porzuceniami przy chwilowych skokach ruchu', ['Nie, nigdy', 'Tylko dla TCP', 'Wyłącza UDP'], 'Inaczej niż w TCP.'],
    ['Na czym polega tunelowanie DNS?', 'Kodowaniu danych w zapytaniach i odpowiedziach DNS do domeny atakującego', ['Szyfrowaniu DNS (DoH)', 'Cache DNS', 'Anycast DNS'], 'Eksfiltracja.'],
    ['Wskaźnik tunelowania DNS w logach:', 'Długie, losowe subdomeny i duża liczba unikalnych zapytań do jednej domeny', ['Krótkie nazwy', 'Odpowiedzi A', 'Czas TTL 300'], 'Entropia.'],
    ['Dlaczego firewalle często porzucają fragmenty IP?', 'Utrudniają inspekcję (brak nagłówków L4 w kolejnych fragmentach) i bywają używane w atakach', ['Bo są zbyt małe', 'Bo nie mają TTL', 'Nie porzucają'], 'Unikaj fragmentacji.'],
    ['Bezpieczny rozmiar datagramu przez Internet (zalecenia QUIC/DNS):', 'ok. 1200 B', ['8 KB', '64 KB', '100 B'], 'Poniżej MTU ścieżki.'],
    ['Domyślny timeout resolvera glibc (na zapytanie):', '5 s', ['1 ms', '30 s', '2 min'], 'Utrata pakietu DNS boli.'],
    ['Czy UDP obsługuje multicast?', 'Tak (np. mDNS, SSDP)', ['Nie', 'Tylko w IPv6', 'Tylko TCP'], 'Wysyłka do grupy.'],
    ['Który protokół tunelowy VPN działa na UDP 51820 domyślnie?', 'WireGuard', ['OpenVPN TCP', 'PPTP', 'L2TP bez IPsec'], 'Konfigurowalny.'],
    ['Port QUIC/HTTP3:', 'UDP 443', ['TCP 443', 'UDP 53', 'UDP 8125'], 'Ten sam numer co HTTPS.'],
    ['Port memcached, który był źródłem rekordowych ataków amplifikacyjnych:', 'UDP 11211', ['TCP 6379', 'UDP 53', 'TCP 5432'], 'Nie wystawiaj publicznie.'],
    ['Co powinna zrobić publiczna usługa UDP przed wysłaniem dużej odpowiedzi nieznanemu klientowi?', 'Zweryfikować adres (np. token/cookie) lub ograniczyć odpowiedź do rozmiaru zapytania', ['Wysłać od razu', 'Wysłać dwa razy', 'Zamienić na TCP po cichu'], 'QUIC: limit 3×.'],
    ['Ile razy większą odpowiedź może wysłać serwer QUIC przed weryfikacją adresu klienta?', 'Najwyżej 3× więcej niż otrzymał', ['Dowolnie', '100×', '0'], 'Ochrona przed amplifikacją (RFC 9000).'],
    ['Co to jest DTLS?', 'TLS dla datagramów (UDP)', ['DNS po TLS', 'TCP z TLS', 'Typ ICMP'], 'Szyfrowanie UDP.'],
    ['Jak Wireshark pokaże fragment IP?', 'Flaga MF (More Fragments) / pole Fragment offset', ['Flaga SYN', 'Pole Window', 'Opcja SACK'], 'ip.flags.mf == 1.'],
    ['Czy czysty UDP potrzebuje portu efemerycznego po stronie klienta?', 'Tak — gniazdo dostaje lokalny port, na który wracają odpowiedzi', ['Nie', 'Tylko dla DNS', 'Tylko w IPv6'], 'Jak w TCP.'],
    ['Dlaczego NAT bywa problemem dla UDP?', 'Wpisy UDP w NAT wygasają szybko (często po kilkudziesięciu sekundach) — potrzebne keepalive', ['Bo NAT nie obsługuje UDP', 'Bo UDP nie ma portów', 'Nie bywa'], 'Lekcja 08.'],
    ['Kiedy NIE używać UDP?', 'Gdy dane muszą dotrzeć w całości i w kolejności, a rozmiar jest duży', ['Do DNS', 'Do metryk', 'Do VoIP'], 'Wymyślasz TCP od nowa.'],
    ['Co zrobić zamiast własnego niezawodnego protokołu na UDP?', 'Użyć QUIC (lub TCP)', ['Wysyłać każdy datagram 3 razy', 'Wyłączyć sumy kontrolne', 'Zwiększyć MTU do 64 KB'], 'Gotowe rozwiązania.'],
    ['Co oznacza „open|filtered” w nmap dla UDP?', 'Brak odpowiedzi — port może być otwarty albo filtrowany', ['Port na pewno otwarty', 'Port zamknięty', 'Błąd skanu'], 'Niejednoznaczność UDP.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
