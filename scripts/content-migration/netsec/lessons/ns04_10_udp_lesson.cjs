// Generuje lekcje _ns_04_tcp_udp_quic/10_UdpAndItsUseCases.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns04_10_udp_lesson.cjs src/main/resources/content/_ns_04_tcp_udp_quic/10_UdpAndItsUseCases.json
// UdpLab przetestowany w Dockerze (netns, dnsmasq jako DNS, netem loss 20%).
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const buildQuiz = require('./ns04_10_udp_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns04_10_UdpLab.java.txt'), 'utf8').trim();
const frags = (n, mtu = 1500) => Math.ceil((n + 8) / (Math.floor((mtu - 20) / 8) * 8));

const theory = [
  { type: 'INTRO', heading: 'Protokół, który niczego nie obiecuje', ...img('ns04-10-header.svg', 'Nagłówek UDP o długości 8 bajtów: port źródłowy, port docelowy, długość i suma kontrolna, a za nim dane do 65 507 bajtów w IPv4. UDP nie ma połączenia, numerów sekwencyjnych, potwierdzeń, retransmisji ani kontroli przeciążenia, ale zachowuje granice wiadomości.'),
    body:
`Po sześciu lekcjach o mechanizmach TCP czas na jego przeciwieństwo. **UDP (User Datagram Protocol, RFC 768)** dodaje do IP tylko **porty** i **sumę kontrolną** — 8 bajtów nagłówka. Nie ma połączenia, handshake'u, potwierdzeń, retransmisji, kolejności ani kontroli przeciążenia. Wysyłasz datagram i nie wiesz, czy dotarł.

Brzmi jak wada, a jednak UDP niesie dziś ogromną część Internetu: każde **zapytanie DNS** Twojej aplikacji, synchronizację czasu (**NTP**), logi **syslog**, metryki **StatsD** z Micrometera, rozmowy wideo, gry, tunele **WireGuard** i **VXLAN** w Kubernetes, a od niedawna także **HTTP/3 (QUIC)**. Wszędzie tam „spóźnione = bezużyteczne” albo aplikacja sama woli zdecydować, co ponowić.

W labie zmierzyliśmy, jak to wygląda z Javy:
- DNS wysłał zapytania A i AAAA równolegle po UDP/53;
- metryki StatsD poszły jako pojedyncze datagramy bez odpowiedzi;
- datagram 3000 B rozpadł się na **3 fragmenty IP**, a 65 508 B dał \`Message too long\`;
- przy 20% strat dotarło **783 z 1000** datagramów — a nadawca nic o tym nie wiedział.

W tej lekcji: nagłówek UDP, brak połączenia, kolejności i retransmisji, zastosowania (DNS, NTP, syslog, StatsD, streaming, gry, QUIC), rozmiar datagramu i fragmentacja, UDP w Javie (\`DatagramSocket\`, \`DatagramChannel\`) oraz zapowiedź części II: **reflection/amplification** — UDP jako broń w atakach DDoS. Cele: Network+ N10-009 (TCP vs UDP, porty usług), CCNA v2 (porównanie TCP i UDP), Security+ (ataki amplifikacyjne).` },

  { type: 'DEFINITION', heading: 'Słownik UDP', body:
`- **Datagram** — samodzielna wiadomość UDP; jeden \`send()\` = jeden datagram = jeden \`receive()\`. **Granice wiadomości są zachowane** (w przeciwieństwie do strumienia TCP).
- **Nagłówek UDP** (8 B): port źródłowy, port docelowy, długość (nagłówek + dane), suma kontrolna (w IPv4 opcjonalna, w IPv6 obowiązkowa).
- **Bezpołączeniowość** — brak handshake'u i stanu; pierwszy datagram niesie już dane (zero RTT na zestawienie).
- **Zawodność** — datagramy mogą zginąć, zostać zduplikowane albo przyjść w innej kolejności; UDP o tym nie informuje.
- **Maksymalny rozmiar** — w IPv4 65 507 B danych (65 535 − 20 IP − 8 UDP). Bez fragmentacji przy MTU 1500: **1472 B** (IPv4), **1452 B** (IPv6).
- **Fragmentacja IP** — datagram większy niż MTU jest dzielony na fragmenty; utrata **jednego** fragmentu = utrata całego datagramu.
- **ICMP port unreachable** — odpowiedź hosta na datagram do portu, na którym nikt nie słucha (odpowiednik RST w TCP); dla „połączonego” gniazda Javy objawia się \`PortUnreachableException\`.
- **Multicast/broadcast** — UDP pozwala wysyłać do grupy odbiorców (mDNS, SSDP, protokoły wykrywania); TCP — nie.
- **Typowe porty**: DNS 53, DHCP 67/68, TFTP 69, NTP 123, SNMP 161/162, syslog 514, StatsD 8125, QUIC/HTTP3 443, WireGuard 51820, VXLAN 4789, RTP — zakresy dynamiczne.
- **Reflection/amplification** — atakujący wysyła małe zapytania z **podrobionym adresem źródłowym ofiary** do usług UDP (DNS, NTP, memcached, SSDP, CLDAP), które odpowiadają ofierze wielokrotnie większymi odpowiedziami. Możliwe, bo UDP nie ma handshake'u potwierdzającego adres.
- **BCP 38** — filtrowanie ruchu ze sfałszowanymi adresami źródłowymi na brzegu sieci; podstawowa obrona przed spoofingiem.` },

  { type: 'ANALOGY', heading: 'Pocztówki zamiast rozmowy telefonicznej', body:
`TCP to rozmowa telefoniczna: najpierw nawiązujesz połączenie, rozmówca potwierdza, co usłyszał, a gdy coś zaginie — powtarzasz. **UDP to pocztówki.**
- Każda pocztówka jest **osobną, kompletną wiadomością** (granice zachowane) — nie trzeba się umawiać, po prostu wrzucasz ją do skrzynki (**brak handshake'u**).
- Poczta nie potwierdza doręczenia; pocztówka może zaginąć, dojść dwa razy albo wyprzedzić wcześniejszą (**zawodność**).
- Na pocztówce mieści się ograniczona ilość tekstu. Dłuższy list pocięty na kilka pocztówek (**fragmentacja**) jest bezużyteczny, jeśli zaginie choć jedna część.
- Dla **wyników meczu na żywo** (gra, wideo, metryki) pocztówki są idealne — spóźniona informacja i tak nikogo nie interesuje.
- **Amplifikacja** to złośliwy żart: wysyłasz do sklepu wysyłkowego kartkę „proszę o katalog” z **cudzym adresem zwrotnym**. Sklep wysyła ofierze kilogramowy katalog. Tysiące takich kartek = skrzynka ofiary zasypana. Sklep nie sprawdził, kto naprawdę pytał — dokładnie tak jak usługa UDP bez handshake'u.` },

  { type: 'VISUAL_EXAMPLE', heading: 'Packet Lab: co pokazał przechwyt', ...img('ns04-10-lab.svg', 'Wyniki labu: zapytania DNS A i AAAA wysłane równolegle i odpowiedź A 10.9.0.2; metryki StatsD jako pojedyncze datagramy bez odpowiedzi; datagram 3000 bajtów pofragmentowany na 3 części; 65 508 bajtów — Message too long; przy 20 procentach strat dotarło 783 z 1000 datagramów; bad udp cksum to offload.'),
    body:
`Fragment przechwytu \`tcpdump -ni vA -vv udp\` po stronie klienta (10.9.0.1) z labu oraz wyniki programu \`UdpLab\`. Zwróć uwagę: resolver wysłał **dwa zapytania naraz** (A i AAAA) z tego samego portu — UDP nie potrzebuje „otwierania” niczego.`,
    code:
`10.9.0.1.37952 > 10.9.0.2.53: 18836+ A? api.lab. (25)
10.9.0.1.37952 > 10.9.0.2.53: 6059+ AAAA? api.lab. (25)
10.9.0.2.53 > 10.9.0.1.37952: 18836* q: A? api.lab. 1/0/0 api.lab. A 10.9.0.2 (41)
10.9.0.2.53 > 10.9.0.1.37952: 6059 Refused q: AAAA? api.lab. 0/0/0 (25)

10.9.0.1.55537 > 10.9.0.2.8125: UDP, length 27     „orders.created:1|c|#env:lab”  (StatsD)
10.9.0.1.40805 > 10.9.0.2.8125: UDP, length 3000   IP: flags [+], length 1500 → 3 fragmenty (1500 + 1500 + 68 B)

UdpLab size:   1000 B wysłano | 3000 B wysłano | 65507 B wysłano | 65508 B: SocketException: Message too long
UdpLab burst:  wysłano 1000 datagramów (netem loss 20%) → odbiornik: łącznie 783

Uwaga: „[bad udp cksum 0x1447 -> 0x31f4!]” w tcpdump na NADAWCY to offload sumy kontrolnej
(jądro zostawia ją karcie sieciowej, a przechwyt widzi pakiet przed jej wyliczeniem) — nie błąd.` },

  { type: 'CODE_BASIC', heading: 'UDP w Javie: wyślij, odbierz, ustaw limit czasu', body:
`Podstawowe API to \`DatagramSocket\` i \`DatagramPacket\`. Brak strumieni — każdy pakiet osobno. Jeśli oczekujesz odpowiedzi (jak DNS), **sam** ustawiasz timeout i decydujesz o ponowieniu.`,
    code:
`// Zapytanie–odpowiedź po UDP z własnym timeoutem i ponowieniem
try (DatagramSocket s = new DatagramSocket()) {
    s.setSoTimeout(500);                                         // bez tego receive() czeka w nieskończoność
    InetSocketAddress server = new InetSocketAddress("10.9.0.2", 9876);
    byte[] req = "PING 42".getBytes(StandardCharsets.UTF_8);
    for (int attempt = 1; attempt <= 3; attempt++) {
        s.send(new DatagramPacket(req, req.length, server));
        try {
            DatagramPacket resp = new DatagramPacket(new byte[1500], 1500);
            s.receive(resp);                                     // jeden datagram = jedna wiadomość
            System.out.println(new String(resp.getData(), 0, resp.getLength(), StandardCharsets.UTF_8));
            break;
        } catch (SocketTimeoutException e) {
            System.out.println("brak odpowiedzi, próba " + attempt); // retry robi APLIKACJA, nie protokół
        }
    }
}

// Spring Boot + Micrometer StatsD (fire-and-forget po UDP)
// management.statsd.metrics.export.enabled=true
// management.statsd.metrics.export.flavor=datadog      # etsy | datadog | telegraf | sysdig
// management.statsd.metrics.export.host=statsd.internal
// management.statsd.metrics.export.port=8125` },

  { type: 'STEP_BY_STEP', heading: 'Packet Lab z planu: zapytanie DNS i datagram StatsD z aplikacji', body:
`Lab sprawdzony w kontenerze \`eclipse-temurin:25\` (namespace'y cli 10.9.0.1 i srv 10.9.0.2).

1. DNS w labie: \`apt-get install -y dnsmasq\`; w srv: \`dnsmasq --no-daemon --no-resolv --no-hosts --listen-address=10.9.0.2 --bind-interfaces --address=/api.lab/10.9.0.2 &\`.
2. Resolver dla klienta: \`mkdir -p /etc/netns/cli && echo "nameserver 10.9.0.2" > /etc/netns/cli/resolv.conf\` — \`ip netns exec cli\` podmieni nim /etc/resolv.conf.
3. Przechwyt: \`ip netns exec cli tcpdump -ni vA -vv -w udp.pcap udp &\`; odbiornik: \`ip netns exec srv java UdpLab.java sink 8125 &\`.
4. DNS z Javy: \`ip netns exec cli java UdpLab.java dns api.lab\` → w pcap dwa zapytania (A, AAAA) i odpowiedzi. W Wiresharku: filtr \`dns\`, kolumny \`dns.qry.name\`, \`dns.flags.rcode\`, czas odpowiedzi \`dns.time\`.
5. StatsD: \`java UdpLab.java statsd 10.9.0.2 8125\` → trzy datagramy z tekstem w formacie \`nazwa:wartość|typ|#tagi\` (dokładnie to wysyła Micrometer \`micrometer-registry-statsd\`). Brak odpowiedzi — i dobrze: metryki nie mogą spowalniać aplikacji.
6. Rozmiary: \`java UdpLab.java size 10.9.0.2 8125\` → 3000 B jako 3 fragmenty IP (\`ip.flags.mf == 1\` w Wiresharku), 65 508 B → \`SocketException: Message too long\`.
7. Straty: \`tc qdisc add dev vA root netem loss 20%\` w cli, \`java UdpLab.java burst 10.9.0.2 8126 1000\` → odebrano **783**; nadawca nie dostaje żadnego sygnału.
8. Wnioski: (a) UDP zachowuje granice wiadomości, (b) niezawodność i rozmiar to odpowiedzialność aplikacji, (c) metryki po UDP tracą próbki pod obciążeniem sieci — to świadomy kompromis.` },

  { type: 'NOTE', heading: 'Rozmiar i fragmentacja — liczby do zapamiętania', ...img('ns04-10-size.svg', 'Tabela rozmiarów datagramu UDP: do 512 bajtów klasyczny DNS, do 1232 zalecany EDNS0, do 1472 bez fragmentacji przy MTU 1500, od 1473 do 65 507 fragmentacja IP, 65 507 maksimum IPv4, od 65 508 Java zgłasza Message too long.'),
    body:
`- Maks. ładunek UDP bez fragmentacji: MTU − 20 (IPv4) − 8 = **1472 B** przy MTU 1500; w IPv6 MTU − 40 − 8 = **1452 B**; w tunelu WireGuard (MTU 1420) — 1392 B (IPv4).
- Fragment IPv4 niesie wielokrotność 8 B: przy MTU 1500 maks. 1480 B ładunku IP. Datagram 3000 B (3008 B z nagłówkiem UDP) → **${frags(3000)} fragmenty**; 65 507 B → ${frags(65507)} fragmentów.
- Utrata fragmentu = utrata datagramu: przy stracie p na pakiet i k fragmentach szansa dostarczenia = (1 − p)^k. Dla p = 1% i 45 fragmentów — tylko ok. ${Math.round(0.99 ** 45 * 100)}%.
- **DNS**: klasycznie 512 B po UDP; z EDNS0 większe odpowiedzi, a od DNS Flag Day 2020 zalecany bufor **1232 B**. Za duża odpowiedź → flaga TC (truncated) i ponowienie po **TCP** (rozdział 05).
- Wiele firewalli i chmur porzuca fragmenty IP (problem bezpieczeństwa i wydajności) — protokoły na UDP (QUIC, DNS, WireGuard) celowo trzymają się poniżej MTU.
- **Brak kontroli przeciążenia**: UDP wysyła tak szybko, jak aplikacja każe. Strumień UDP bez własnej kontroli tempa może zagłodzić ruch TCP na wspólnym łączu (lekcja 06).` },

  { type: 'CODE_PRACTICAL', heading: 'UdpLab: DNS, StatsD, rozmiar i straty (przetestowany)', body:
`Program ma pięć trybów — odbiornik (\`sink\`), wysyłanie metryk StatsD, zapytanie DNS przez \`InetAddress\`, test rozmiarów i serię 1000 numerowanych datagramów. Wszystkie wyniki z labu są na ilustracji i w bloku „przykład wizualny”. Zwróć uwagę, że w trybie \`burst\` nadawca kończy pracę zadowolony — tylko odbiornik wie, że 217 datagramów zginęło.`,
    code: JAVA },

  { type: 'USAGE', heading: 'UDP w pracy developera i obrońcy', ...img('ns04-10-policy.svg', 'Tabela zastosowań UDP: DNS, NTP, syslog i StatsD, DHCP i SNMP, VoIP i gry, QUIC i HTTP/3, tunele WireGuard i VXLAN, z uzasadnieniem; aplikacja na UDP musi sama zapewnić timeouty, numerację, kontrolę rozmiaru i tempa oraz bezpieczeństwo.'),
    body:
`**Jako Java developer:**
- **DNS** — każde \`InetAddress.getByName\`, każde połączenie do usługi po nazwie zaczyna się od datagramów UDP; utrata pakietu DNS = opóźnienie o timeout resolvera (glibc domyślnie 5 s!) — rozdział 05.
- **Metryki** (Micrometer StatsD, DogStatsD, Telegraf) — UDP, by wysyłka metryk nigdy nie blokowała aplikacji; pod presją sieci część próbek zginie, a zbyt duże pakiety metryk (wiele linii w jednym datagramie) mogą przekroczyć MTU — Micrometer ma \`maxPacketLength\` (domyślnie 1400 B).
- **Logi** — syslog po UDP (514) może gubić wpisy; dla logów audytowych i bezpieczeństwa wybieraj TCP/TLS (RFC 5425) lub agenta z buforem.
- **Kubernetes** — sieci overlay (VXLAN 4789, WireGuard 51820) przenoszą Twój ruch TCP w datagramach UDP: stąd mniejsze MTU wewnątrz klastra.
- **Własne protokoły na UDP** (gry, telemetria IoT) — numeracja, potwierdzenia tam, gdzie trzeba, kontrola tempa, limit rozmiaru, uwierzytelnienie (DTLS lub podpisy), ochrona przed odbiciem (odpowiedź nie większa niż zapytanie, dopóki adres nie jest zweryfikowany).

**Jako obrońca:**
- **Amplifikacja (zapowiedź części II)**: DNS (otwarte resolvery, odpowiedzi ANY), NTP (monlist), memcached (UDP 11211 — rekordowe współczynniki), SSDP, CLDAP. Obrona: nie wystawiaj takich usług publicznie po UDP, rate limiting odpowiedzi (RRL w DNS), BCP 38 u operatorów, ochrona DDoS u dostawcy.
- **Skanowanie UDP** jest wolne i niejednoznaczne (brak odpowiedzi = otwarty LUB filtrowany; ICMP port unreachable = zamknięty) — skanery robią to ostrożnie, a IDS wykrywa serie ICMP unreachable.
- **Eksfiltracja przez DNS** (tunelowanie danych w zapytaniach) — wykrywanie po długości i entropii nazw, liczbie zapytań do jednej domeny (rozdział 05 i część II).` },

  { type: 'PITFALL', heading: 'Częste błędy', body:
`- **Brak timeoutu przy \`receive()\`** — wątek czeka w nieskończoność na odpowiedź, która zginęła.
- **Zakładanie, że datagram dotarł** — UDP nie zgłasza strat; „wysłano” w logu nadawcy nic nie znaczy.
- **Duże datagramy** — 8 KB „bo się zmieści” = 6 fragmentów, każdy może zginąć lub zostać odfiltrowany. Trzymaj się poniżej MTU ścieżki (najbezpieczniej ok. 1200 B przez Internet).
- **Brak kontroli tempa** — wysyłanie „ile wlezie” zalewa bufory odbiorcy (porzucenia w jądrze: \`netstat -su\` → receive buffer errors) i łącze.
- **Mały bufor odbiorczy** przy szybkim strumieniu — gubisz datagramy w jądrze, choć sieć jest w porządku; zwiększ \`SO_RCVBUF\` (tu, w przeciwieństwie do TCP, ma to sens) i odbieraj w osobnym wątku.
- **Odpowiadanie większymi pakietami niż zapytanie** w publicznej usłudze UDP — tworzysz wzmacniacz DDoS.
- **Logi bezpieczeństwa po UDP** — utrata zdarzeń w krytycznym momencie (np. pod atakiem).
- **Interpretacja „bad udp cksum” jako błędu** — to offload na nadawcy.` },

  { type: 'CODE_WRONG', heading: 'Źle: klient UDP bez timeoutu, z dużym datagramem i bez kontroli', body:
`Klient wysyła duży datagram, czeka bez limitu na odpowiedź i nie odróżnia odpowiedzi od przypadkowych pakietów — bo „UDP jest prosty”.`,
    code:
`DatagramSocket s = new DatagramSocket();
byte[] payload = objectMapper.writeValueAsBytes(bigReport);        // 20 KB → 14 fragmentów IP
s.send(new DatagramPacket(payload, payload.length, InetAddress.getByName("collector"), 9999));
DatagramPacket resp = new DatagramPacket(new byte[512], 512);
s.receive(resp);                                                    // bez timeoutu: wisi, gdy cokolwiek zginie
process(resp.getData());                                            // przyjmuje datagram od KOGOKOLWIEK, bez sprawdzenia nadawcy
// brak: limitu rozmiaru, numeru żądania, ponowień, uwierzytelnienia; gniazdo nigdy nie zamykane` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: małe datagramy, timeout, korelacja i weryfikacja nadawcy', body:
`Datagram poniżej MTU, identyfikator żądania do korelacji odpowiedzi, sprawdzenie nadawcy, timeout i ograniczona liczba ponowień. Duże dane — po TCP/HTTP, nie po UDP.`,
    code:
`static final int MAX_DATAGRAM = 1200;                               // bezpiecznie poniżej MTU ścieżki

Optional<byte[]> request(InetSocketAddress server, byte[] body) throws IOException {
    if (body.length + 8 > MAX_DATAGRAM) throw new IllegalArgumentException("za duże dla UDP — użyj HTTP");
    long id = ThreadLocalRandom.current().nextLong();
    ByteBuffer req = ByteBuffer.allocate(8 + body.length).putLong(id).put(body);
    try (DatagramSocket s = new DatagramSocket()) {
        s.connect(server);                                          // przyjmuj tylko od tego nadawcy (+ PortUnreachableException)
        s.setSoTimeout(300);
        for (int attempt = 0; attempt < 3; attempt++) {
            s.send(new DatagramPacket(req.array(), req.capacity()));
            try {
                DatagramPacket p = new DatagramPacket(new byte[MAX_DATAGRAM], MAX_DATAGRAM);
                s.receive(p);
                ByteBuffer r = ByteBuffer.wrap(p.getData(), 0, p.getLength());
                if (r.remaining() >= 8 && r.getLong() == id)                 // odpowiedź na NASZE żądanie
                    return Optional.of(Arrays.copyOfRange(p.getData(), 8, p.getLength()));
            } catch (SocketTimeoutException e) { /* ponów z tym samym id */ }
        }
    }
    return Optional.empty();                                        // świadoma obsługa braku odpowiedzi
}` },

  { type: 'WHEN_TO_USE', heading: 'TCP czy UDP?', body:
`- **TCP**: dane muszą dotrzeć w całości i w kolejności (API, bazy, pliki, logi audytowe), rozmiar dowolny, chcesz gotowej kontroli przeciążenia — czyli w zdecydowanej większości aplikacji biznesowych.
- **UDP**: krótkie wymiany zapytanie–odpowiedź (DNS), dane, które szybko tracą wartość (wideo, głos, stan gry, metryki), multicast/broadcast, tunele i protokoły z własną niezawodnością (QUIC, WireGuard).
- **QUIC/HTTP3** zamiast „własnego protokołu na UDP”, gdy potrzebujesz niezawodności bez head-of-line blocking (lekcja 11).
- **Metryki po UDP** — gdy utrata części próbek jest akceptowalna, a blokowanie aplikacji nie; **po TCP/HTTP** (Prometheus scrape, OTLP) — gdy liczy się kompletność.
- **Nie używaj UDP** dla dużych transferów i danych krytycznych bez zbudowania niezawodności — wymyślasz TCP od nowa, zwykle gorzej.
- **Bezpieczeństwo**: każda publiczna usługa UDP to potencjalny wzmacniacz — ograniczaj odpowiedzi przed weryfikacją adresu, stosuj rate limiting.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- **UDP** = IP + porty + suma kontrolna (8 B nagłówka); bez połączenia, potwierdzeń, retransmisji, kolejności i kontroli przeciążenia; **zachowuje granice wiadomości**.
- Zastosowania: DNS (53), NTP (123), DHCP (67/68), SNMP (161/162), syslog (514), StatsD (8125), VoIP/wideo/gry, QUIC/HTTP3 (443), WireGuard (51820), VXLAN (4789).
- Rozmiar: bez fragmentacji ≤ **1472 B** (IPv4, MTU 1500); maks. **65 507 B**; więcej → \`Message too long\`. Fragmenty zwiększają ryzyko utraty i bywają filtrowane.
- Lab: DNS A i AAAA równolegle po UDP/53; StatsD bez odpowiedzi; 3000 B → 3 fragmenty; 20% strat → **783/1000** i zero sygnału dla nadawcy.
- W Javie: \`DatagramSocket\`/\`DatagramChannel\`, **zawsze timeout**, korelacja odpowiedzi, sprawdzanie nadawcy, małe datagramy; niezawodność to zadanie aplikacji.
- Bezpieczeństwo: brak handshake'u umożliwia **spoofing i amplifikację** (DNS, NTP, memcached, SSDP, CLDAP) — obrona: nie wystawiać wzmacniaczy, rate limiting, BCP 38, ochrona DDoS.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const [mtu, v6] of [[1500, false], [1500, true], [1420, false], [9001, false], [1280, true], [1492, false], [1450, false]]) {
  const v = mtu - (v6 ? 40 : 20) - 8;
  ex(`Jaki jest maksymalny ładunek UDP bez fragmentacji przy MTU ${mtu} w ${v6 ? 'IPv6' : 'IPv4'}?`, 'MTU − nagłówek IP − 8 B UDP.', `${mtu} − ${v6 ? 40 : 20} − 8 = ${v} B.`);
}
for (const n of [3000, 1473, 8000, 65507, 1472, 20000]) {
  ex(`Datagram UDP z ${n} B danych przez łącze IPv4 o MTU 1500. Na ile fragmentów IP zostanie podzielony?`, 'Ładunek IP = dane + 8 B; maks. 1480 B na fragment (wielokrotność 8).', `${n} + 8 = ${n + 8} B ładunku IP → ${frags(n)} ${frags(n) === 1 ? 'pakiet (bez fragmentacji)' : 'fragmenty'}.`);
}
for (const [p, k] of [[0.01, 3], [0.01, 45], [0.05, 6]]) {
  ex(`Strata ${p * 100}% na pakiet, datagram dzielony na ${k} fragmentów. Jakie jest prawdopodobieństwo dostarczenia całego datagramu?`, '(1 − p)^k.', `(1 − ${p})^${k} ≈ ${String(Math.round((1 - p) ** k * 1000) / 10).replace('.', ',')}%.`);
}
for (const [req, resp, name] of [[60, 3000, 'DNS (duża odpowiedź)'], [90, 2700, 'SSDP'], [52, 3640, 'CLDAP'], [15, 750000, 'memcached stats']]) {
  ex(`Usługa ${name}: zapytanie ${req} B, odpowiedź ${resp} B. Jaki jest współczynnik amplifikacji i ile ruchu trafi do ofiary przy 100 Mb/s zapytań ze sfałszowanym źródłem?`, 'odpowiedź / zapytanie.', `Współczynnik ≈ ${Math.round(resp / req)}×; do ofiary ok. ${Math.round(100 * resp / req)} Mb/s (${String(Math.round(resp / req / 10) / 100).replace('.', ',')} Gb/s) — o ile odpowiadające serwery mają taką przepustowość.`);
}
const more = [
  ['Wykonaj Packet Lab z planu: przechwyć zapytanie DNS i datagram StatsD z aplikacji Java, zbadaj fragmentację i straty.', 'UdpLab dns/statsd/size/burst, dnsmasq, netem.', 'Wynik referencyjny: dwa zapytania (A? i AAAA? api.lab.) z jednego portu źródłowego do 10.9.0.2:53, odpowiedź A 10.9.0.2 (AAAA — Refused od dnsmasq); trzy datagramy StatsD (27, 43, 27 B) bez żadnej odpowiedzi; 3000 B → 3 fragmenty IP (MF=1 w pierwszych dwóch); 65 508 B → SocketException: Message too long; przy netem loss 20% odebrano 783 z 1000 datagramów. Wnioski: granice wiadomości zachowane, niezawodność i rozmiar po stronie aplikacji, „bad udp cksum” na nadawcy to offload.'],
  ['Dlaczego Micrometer wysyła metryki StatsD po UDP, a nie po TCP? Jakie są koszty tej decyzji?', 'Nieblokowanie aplikacji vs kompletność.', 'UDP nie wymaga połączenia ani potwierdzeń — wysyłka metryki to jedno wywołanie send() bez czekania; awaria lub przeciążenie kolektora nie spowalnia aplikacji (brak backpressure, brak zawieszonych wątków). Koszt: metryki mogą ginąć bez śladu (przeciążona sieć, pełny bufor odbiorcy), kolejność nie jest gwarantowana, a za duże pakiety ulegają fragmentacji — dlatego maxPacketLength ok. 1400 B. Gdy kompletność jest ważna — Prometheus (pull po HTTP) lub OTLP po gRPC/HTTP.'],
  ['Twoja aplikacja odbiera telemetrię IoT po UDP i gubi ok. 5% datagramów, choć sieć nie ma strat. Jak to zdiagnozujesz i naprawisz?', 'Bufor odbiorczy, wątek odbioru.', 'Sprawdź licznik porzuceń w jądrze: netstat -su (receive buffer errors / RcvbufErrors) lub nstat -az UdpRcvbufErrors — rośnie, gdy aplikacja nie nadąża odbierać i bufor gniazda się zapełnia. Naprawa: większy SO_RCVBUF (setReceiveBufferSize, plus net.core.rmem_max), osobny wątek tylko do receive() i kolejka do przetwarzania, kilka gniazd z SO_REUSEPORT, DatagramChannel z NIO; ograniczenie tempa nadawców.'],
  ['Opisz atak reflection/amplification na przykładzie DNS i podaj trzy środki obrony (po stronie operatora usługi i sieci).', 'Spoofing źródła, odpowiedź > zapytanie.', 'Atakujący z botnetu wysyła do tysięcy otwartych resolverów DNS małe zapytania (np. o duże odpowiedzi, ANY/TXT/DNSSEC) z adresem źródłowym podrobionym na adres ofiary; resolvery wysyłają ofierze wielokrotnie większe odpowiedzi, zalewając jej łącze. Możliwe, bo UDP nie potwierdza adresu nadawcy. Obrona: nie wystawiać otwartych resolverów (odpowiadać tylko własnym klientom), Response Rate Limiting na serwerach autorytatywnych, minimalne odpowiedzi na ANY, BCP 38/uRPF u operatorów, ochrona DDoS (scrubbing, anycast) po stronie ofiary.'],
  ['Czym różni się „otwarty” port UDP od „zamkniętego” z perspektywy skanera i dlaczego skan UDP jest niejednoznaczny?', 'ICMP port unreachable, brak odpowiedzi.', 'Zamknięty port UDP zwykle odpowiada ICMP port unreachable. Otwarty port często nie odpowiada nic (usługa ignoruje niepoprawne datagramy). Filtrowany port też nie odpowiada (firewall porzuca). Brak odpowiedzi = otwarty lub filtrowany (nmap: open|filtered). Dodatkowo jądra ograniczają tempo wysyłania ICMP, więc skan UDP jest powolny. Skanery wysyłają specyficzne dla usługi zapytania (DNS, SNMP), by sprowokować odpowiedź.'],
  ['Wyjaśnij, czym jest PortUnreachableException w Javie i kiedy się pojawia.', 'connect() na DatagramSocket.', 'Gdy DatagramSocket jest „połączony” (connect(adres)), jądro przypisuje do gniazda odebrane komunikaty ICMP port unreachable dotyczące tego adresu — kolejne send()/receive() może zgłosić java.net.PortUnreachableException. Na niepołączonym gnieździe takie ICMP są ignorowane (nie wiadomo, którego celu dotyczą). To szybki sygnał, że po drugiej stronie nikt nie nasłuchuje (odpowiednik Connection refused).'],
  ['Dlaczego pod Kubernetes z siecią VXLAN aplikacja widzi MTU 1450 zamiast 1500?', 'Narzut kapsułkowania.', 'VXLAN zamyka ramkę Ethernet poda w datagram UDP (port 4789): dodatkowe nagłówki to zewnętrzny IPv4 (20 B) + UDP (8 B) + VXLAN (8 B) + wewnętrzny Ethernet (14 B) = 50 B. Przy MTU fizycznym 1500 dla interfejsu poda zostaje 1450 B. Zbyt duże pakiety poda wymagałyby fragmentacji zewnętrznego datagramu lub byłyby porzucane — stąd mniejsze MTU w podach (lekcja 03/11).'],
  ['Jakie trzy rzeczy musisz zaimplementować, budując prosty protokół zapytanie–odpowiedź na UDP, których nie potrzebujesz w TCP?', 'Timeout/retry, korelacja, rozmiar.', 'Timeout i ponowienia (oraz ich limit), korelację odpowiedzi z zapytaniem (identyfikator żądania — także ochrona przed duplikatami i spóźnionymi odpowiedziami), kontrolę rozmiaru (datagramy poniżej MTU lub własną fragmentację), a przy większym ruchu — kontrolę tempa. Do tego bezpieczeństwo: weryfikacja nadawcy/uwierzytelnienie (DTLS, MAC), ochrona przed odbiciem.'],
  ['Dlaczego syslog po UDP nie nadaje się do logów audytowych i jak to rozwiązać?', 'Utrata bez śladu.', 'Datagramy syslog mogą ginąć (przeciążenie sieci, kolektora, bufora) bez żadnego sygnału — w krytycznym momencie (atak, awaria) tracisz dowody. Brak szyfrowania i uwierzytelnienia (podsłuch, podrabianie wpisów). Rozwiązanie: syslog po TCP z TLS (RFC 5425), agent z lokalnym buforem na dysku (Fluent Bit, Vector, Filebeat) wysyłający niezawodnie do SIEM, monitoring luk w strumieniu zdarzeń.'],
  ['Na czym polega tunelowanie danych w DNS i jak je wykryć?', 'Dane w nazwach i odpowiedziach.', 'Złośliwe oprogramowanie koduje dane w etykietach zapytań (np. base32 w subdomenach domeny kontrolowanej przez atakującego), a odpowiedzi (TXT, NULL) niosą polecenia — ruch przechodzi przez firmowy resolver, nawet gdy inne kanały są zablokowane. Wykrywanie: nietypowo długie i losowe (wysoka entropia) nazwy, duża liczba unikalnych subdomen jednej domeny, rzadkie typy rekordów (TXT/NULL), duży wolumen zapytań z jednego hosta, nowe domeny. Narzędzia: logi resolvera, Zeek dns.log, reguły SIEM.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
