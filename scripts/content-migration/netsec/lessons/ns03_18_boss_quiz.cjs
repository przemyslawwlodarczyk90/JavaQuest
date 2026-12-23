// Quiz (100 pytan) do lekcji _ns_03/18_BossWhereDidMyPacketGo.
const { quizBuilder } = require('./lib.cjs');
const { parse } = require('./ns03_04_cidr_model.cjs');

const inNet = (cidr, ip) => { const p = parse(cidr); return parse(`${ip}/${p.prefix}`).net === p.net; };

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111518);

  // 1) Brama w podsieci? (12)
  for (const [host, gw] of [['10.1.0.130/25', '10.1.0.1'], ['10.1.0.130/24', '10.1.0.1'], ['10.1.0.20/25', '10.1.0.1'], ['192.168.1.200/26', '192.168.1.129'],
    ['192.168.1.200/26', '192.168.1.193'], ['172.16.0.50/28', '172.16.0.49'], ['172.16.0.50/28', '172.16.0.33'], ['10.10.10.10/30', '10.10.10.9'],
    ['10.10.10.10/30', '10.10.10.13'], ['172.20.5.5/22', '172.20.4.1'], ['172.20.5.5/23', '172.20.3.1'], ['10.0.255.10/16', '10.0.0.1']]) {
    const p = parse(host);
    const ok = inNet(`${p.network}/${p.prefix}`, gw);
    const a = ok ? 'Tak — brama jest w podsieci hosta' : 'Nie — brama jest poza podsiecią, trasa domyślna nie zadziała';
    add(`Host ${host}, brama ${gw}. Czy konfiguracja jest poprawna?`, a,
      ['Tak — brama jest w podsieci hosta', 'Nie — brama jest poza podsiecią, trasa domyślna nie zadziała', 'Tak, brama może być w dowolnej sieci prywatnej', 'Nie — brama musi mieć adres .254'],
      `Podsieć hosta: ${p.network} – ${p.broadcast}.`);
  }

  // 2) Zakres podsieci (8)
  for (const host of ['10.1.0.130/25', '10.1.0.130/26', '10.1.0.130/27', '192.168.5.77/28', '172.16.12.2/30', '172.16.23.1/30', '10.20.17.5/20', '203.0.113.10/24']) {
    const p = parse(host);
    const a = `${p.network} – ${p.broadcast}`;
    const alt = [parse(`${p.ip}/${p.prefix - 1}`), parse(`${p.ip}/${Math.min(p.prefix + 1, 31)}`), parse(`${p.ip}/${p.prefix - 2}`)].map((q) => `${q.network} – ${q.broadcast}`);
    add(`Jaki zakres adresów obejmuje podsieć hosta ${host}?`, a, [...alt, `${p.ip} – ${p.broadcast}`], `Prefiks /${p.prefix} = blok ${p.size} adresów.`);
  }

  // 3) Regula NAT obejmuje zrodlo? (10)
  for (const [rule, src] of [['10.1.0.0/25', '10.1.0.130'], ['10.1.0.0/25', '10.1.0.100'], ['10.1.0.0/24', '10.1.0.130'], ['10.1.0.0/24', '10.1.1.5'], ['10.20.0.0/20', '10.20.17.5'],
    ['10.20.0.0/20', '10.20.15.250'], ['192.168.0.0/16', '192.168.200.9'], ['172.16.0.0/12', '172.32.0.1'], ['172.16.0.0/12', '172.31.255.1'], ['10.1.0.128/25', '10.1.0.127']]) {
    const hit = inNet(rule, src);
    add(`Reguła: iptables -t nat -A POSTROUTING -s ${rule} -o wan0 -j MASQUERADE. Czy pakiet od ${src} zostanie przetłumaczony?`,
      hit ? 'Tak' : 'Nie — wyjdzie z niezmienionym adresem',
      ['Tak', 'Nie — wyjdzie z niezmienionym adresem', 'Tylko jeśli to ICMP', 'Tylko przy włączonym ip_forward na serwerze'],
      `${rule} = ${parse(rule).network} – ${parse(rule).broadcast}.`);
  }

  // 4) MTU -> ladunek ping i MSS (12)
  for (const mtu of [1500, 1400, 1420, 1280, 1450, 9000]) {
    add(`Ścieżka ma MTU ${mtu}. Jaki największy ładunek N przejdzie w „ping -M do -s N” (IPv4)?`, String(mtu - 28), [String(mtu - 20), String(mtu - 40), String(mtu - 8), String(mtu)], 'IP 20 B + ICMP 8 B.');
    add(`Ścieżka ma MTU ${mtu}. Jakie MSS powinien użyć TCP (IPv4, bez opcji)?`, String(mtu - 40), [String(mtu - 28), String(mtu - 20), String(mtu - 60), String(mtu)], 'IP 20 B + TCP 20 B.');
  }

  // 5) Objaw -> usterka (16)
  const F = ['zła maska / brak trasy domyślnej na kliencie', 'brak drogi powrotnej na routerze', 'brak NAT dla podsieci klienta', 'czarna dziura PMTUD', 'port zamknięty na serwerze'];
  const sym = [
    ['ping bramy kończy się natychmiast „connect: Network is unreachable”', 0],
    ['Java: SocketException „Network is unreachable” bez żadnego oczekiwania', 0],
    ['ip route na kliencie nie pokazuje „default via”, a dodanie jej kończy się „Nexthop has invalid gateway”', 0],
    ['klient pinguje R1, nie pinguje R2; tcpdump na R2 pokazuje tę samą odpowiedź z TTL 64, potem 63', 1],
    ['ip route get 10.1.0.130 na R2 wskazuje „via 172.16.23.2” (w stronę Internetu)', 1],
    ['nadawca odpowiedzi dostaje ICMP Time Exceeded, choć cel jest dwa skoki dalej', 1],
    ['tcpdump na serwerze w Internecie pokazuje źródło 10.1.0.130', 2],
    ['licznik reguły MASQUERADE stoi na 0, mimo że klient wysyła ruch', 2],
    ['z jednej połowy LAN-u Internet działa, z drugiej nie', 2],
    ['ping i mała odpowiedź HTTP działają, duży plik wisi po nagłówkach', 3],
    ['curl dostaje „HTTP 200”, pobiera 0 B treści i kończy się kodem 28', 3],
    ['tcpdump na serwerze: ten sam segment 1500 B retransmitowany bez ACK', 3],
    ['problem pojawił się po włączeniu VPN i reguły „DROP całe ICMP”', 3],
    ['Java: ConnectException natychmiast, tcpdump pokazuje RST od serwera', 4],
    ['curl: „Connection refused”, ping do serwera działa', 4],
    ['nc -zv serwer 8080 zwraca od razu „refused”, a serwer jest osiągalny', 4],
  ];
  for (const [s, i] of sym) add(`Objaw: ${s}. Najbardziej prawdopodobna usterka?`, F[i], F.filter((_, j) => j !== i), 'Dopasuj objaw do warstwy.');

  // 6) Fakty i narzedzia (42)
  const facts = [
    ['Co robi „ip netns exec r2 ip route”?', 'Pokazuje tablicę routingu w przestrzeni nazw sieciowych r2', ['Pokazuje trasy hosta', 'Tworzy namespace r2', 'Usuwa trasy w r2'], 'Polecenie wewnątrz namespace.'],
    ['Czym jest para veth?', 'Wirtualnym kablem — dwa połączone interfejsy', ['Wirtualnym przełącznikiem L3', 'Tunelem IPsec', 'Interfejsem loopback'], 'Co wejdzie jednym końcem, wyjdzie drugim.'],
    ['Na czym opierają się kontenery Dockera i pody Kubernetes w warstwie sieci?', 'Na network namespaces i parach veth', ['Na VLAN-ach 802.1Q', 'Na osobnych kartach sieciowych', 'Na tunelach GRE zawsze'], 'Ten sam mechanizm co w labie.'],
    ['Co pokazuje „ip route get 10.1.0.130”?', 'Którą trasą i interfejsem jądro wysłałoby pakiet do tego adresu', ['Czy host 10.1.0.130 odpowiada', 'Adres MAC hosta', 'Historię tras'], 'Szybki test tablicy routingu.'],
    ['Dlaczego routing trzeba sprawdzać w obu kierunkach?', 'Bo każdy router decyduje niezależnie, a droga powrotna może nie istnieć lub być inna', ['Bo pakiety zawsze wracają tą samą drogą', 'Bo ICMP tego wymaga', 'Bo NAT odwraca trasy'], 'Routing jest jednokierunkowy.'],
    ['Co oznacza ICMP Time Exceeded otrzymany przez nadawcę?', 'TTL pakietu spadł do zera po drodze (np. pętla lub traceroute)', ['Port jest zamknięty', 'Pakiet był za duży', 'Brak trasy do sieci'], 'Typ 11.'],
    ['Jaki komunikat ICMP jest niezbędny dla PMTUD w IPv4?', 'Typ 3 kod 4 — Fragmentation Needed', ['Typ 0 — Echo Reply', 'Typ 5 — Redirect', 'Typ 11 — Time Exceeded'], 'Niesie MTU następnego skoku.'],
    ['Odpowiednik „Fragmentation Needed” w IPv6 to:', 'ICMPv6 Packet Too Big (typ 2)', ['Neighbor Solicitation', 'Router Advertisement', 'Echo Request'], 'RFC 4890: nie filtrować.'],
    ['Co oznacza gwiazdka w traceroute?', 'Brak ICMP Time Exceeded od danego skoku w wyznaczonym czasie', ['Awarię skoku', 'Pętlę routingu', 'Zbyt duże MTU'], 'Często filtr ICMP.'],
    ['Dlaczego „ping działa” nie dowodzi, że aplikacja działa?', 'Ping używa małych pakietów i ICMP, a problem może dotyczyć dużych segmentów TCP lub portu', ['Bo ping jest szyfrowany', 'Bo ping omija routing', 'To dowodzi'], 'Testuj też duży transfer.'],
    ['Co pokazuje „iptables -t nat -L POSTROUTING -v -n”?', 'Reguły NAT z licznikami pakietów i bajtów', ['Tablicę ARP', 'Trasy statyczne', 'Otwarte porty'], '-v = liczniki.'],
    ['Jak wyzerować liczniki reguł przed testem?', 'iptables -Z (dla tabeli nat: iptables -t nat -Z)', ['iptables -F', 'iptables -X', 'ip route flush'], '-F usuwa reguły!'],
    ['Co robi „iptables -F”?', 'Usuwa wszystkie reguły w łańcuchach tabeli', ['Zeruje liczniki', 'Zapisuje reguły na dysk', 'Pokazuje reguły'], 'Nie używaj jako „diagnozy”.'],
    ['Dlaczego serwer w Internecie nie odpowie na pakiet ze źródłem 10.1.0.130?', 'Bo w Internecie nie ma tras do adresów prywatnych RFC 1918', ['Bo port jest zamknięty', 'Bo TTL jest za mały', 'Bo MTU jest za duże'], 'Dlatego potrzebny NAT.'],
    ['Co to jest MSS clamping?', 'Zmniejszanie pola MSS w pakietach SYN na routerze do wartości pasującej do MTU ścieżki', ['Fragmentowanie UDP', 'Zwiększanie MTU tunelu', 'Blokowanie ICMP'], 'TCPMSS --clamp-mss-to-pmtu.'],
    ['Czego nie naprawi MSS clamping?', 'Ruchu UDP (np. QUIC) i ICMP z za dużymi pakietami', ['Ruchu HTTP/1.1', 'Ruchu HTTPS po TCP', 'Ruchu SSH'], 'Dotyczy tylko TCP.'],
    ['Które flagi tcpdump unikają rozwiązywania nazw?', '-n', ['-v', '-w', '-c'], 'Inaczej czeka na DNS.'],
    ['Jak zapisać przechwycony ruch do pliku dla Wiresharka?', 'tcpdump -w plik.pcap', ['tcpdump -r plik.pcap', 'tcpdump > plik.txt', 'tcpdump -A'], '-r czyta plik.'],
    ['Po co ograniczać snaplen (-s) przy przechwytywaniu w produkcji?', 'Żeby zapisać tylko nagłówki i ograniczyć dane osobowe oraz rozmiar', ['Żeby przyspieszyć sieć', 'Żeby odszyfrować TLS', 'Żeby zmienić MTU'], 'Minimalizacja danych.'],
    ['Co mierzy „ping -M do -s 1372” na ścieżce z MTU 1400?', 'Wysyła pakiet IP o rozmiarze dokładnie 1400 B z DF — powinien przejść', ['Pakiet 1372 B — za mały do testu', 'Pakiet 1428 B — nie przejdzie', 'Ustawia MTU na 1372'], '1372 + 28.'],
    ['Jaki błąd zgłosi ping z DF większym niż MTU, jeśli router odeśle ICMP?', '„Frag needed and DF set (mtu = …)”', ['„Destination Host Unreachable”', '„Request timed out” zawsze', '„TTL expired”'], 'PMTUD działa.'],
    ['Jaki wyjątek Java zobaczysz, gdy jądro nie ma trasy do celu?', 'SocketException „Network is unreachable” (natychmiast)', ['SocketTimeoutException po 30 s', 'UnknownHostException', 'SSLHandshakeException'], 'Pakiet nie opuszcza hosta.'],
    ['Co w java.net.http oznacza HttpConnectTimeoutException?', 'SYN nie dostał odpowiedzi w czasie connectTimeout', ['Serwer odesłał RST', 'DNS nie odpowiedział', 'Certyfikat wygasł'], 'Pakiet zginął po drodze lub odpowiedź nie wróciła.'],
    ['Co obejmuje HttpRequest.timeout() w java.net.http w JDK 25 i starszych?', 'Czas do otrzymania nagłówków odpowiedzi', ['Cały transfer treści', 'Tylko DNS', 'Tylko handshake TLS'], 'Treść wymaga osobnego limitu.'],
    ['Jak ograniczyć czas całej wymiany z treścią w HttpClient?', 'sendAsync(...).get(timeout) lub orTimeout(...) na CompletableFuture', ['Zwiększyć connectTimeout', 'Wyłączyć keep-alive', 'Ustawić HTTP/1.0'], 'Limit na całość.'],
    ['ConnectException „Connection refused” w Javie oznacza zwykle:', 'Host odpowiedział RST — port zamknięty lub REJECT', ['Pakiet utknął w pętli', 'Brak NAT', 'MTU za małe'], 'Szybka, jednoznaczna odpowiedź.'],
    ['Którą regułą przepuścisz tylko ICMP Fragmentation Needed z routera?', 'iptables -A OUTPUT -p icmp --icmp-type fragmentation-needed -j ACCEPT', ['iptables -A INPUT -p tcp --dport 3 -j ACCEPT', 'iptables -P OUTPUT DROP', 'iptables -t nat -A OUTPUT -p icmp -j MASQUERADE'], 'Przed regułą DROP.'],
    ['Który łańcuch iptables obejmuje pakiety generowane przez sam router (np. jego ICMP)?', 'OUTPUT', ['FORWARD', 'PREROUTING', 'INPUT'], 'FORWARD — ruch przechodzący.'],
    ['Który łańcuch obejmuje ruch przechodzący przez router?', 'FORWARD', ['OUTPUT', 'INPUT', 'POSTROUTING w tabeli filter'], 'Tranzyt.'],
    ['Co musi być włączone, żeby Linux działał jako router?', 'net.ipv4.ip_forward = 1', ['net.ipv4.tcp_syncookies = 1', 'net.ipv4.icmp_echo_ignore_all = 1', 'net.core.somaxconn = 4096'], 'Przekazywanie pakietów.'],
    ['Dlaczego lab uruchamiamy w jednorazowym kontenerze --privileged?', 'Zmiany tras, reguł i interfejsów nie dotkną hosta i znikną po wyjściu', ['Bo jest szybszy', 'Bo namespace\'y nie działają na hoście', 'Bo Docker szyfruje ruch'], 'Izolacja zmian.'],
    ['Dlaczego wprowadzać jedną zmianę na raz?', 'Żeby wiedzieć, która zmiana usunęła problem, i nie wprowadzić nowych usterek', ['Bo iptables przyjmuje jedną regułę', 'Bo tak każe RFC', 'Nie ma to znaczenia'], 'Metoda naukowa.'],
    ['Dlaczego dodanie trasy domyślnej na serwerze „naprawiające” ping jest złą poprawką?', 'Maskuje brak NAT — w prawdziwym Internecie nikt nie doda trasy do Twojej sieci prywatnej', ['Bo spowalnia serwer', 'Bo psuje DNS', 'To dobra poprawka'], 'Objaw vs przyczyna.'],
    ['Jaka metoda rozstrzyga „pakiet nie dotarł” vs „dotarł, ale odpowiedź nie wróciła”?', 'tcpdump po stronie odbiorcy', ['ping z większym TTL', 'restart aplikacji', 'zmiana DNS'], 'Sonda na drugim końcu.'],
    ['Co jest typową przyczyną czarnej dziury PMTUD w chmurze i Kubernetes?', 'Tunele/overlay (VPN, VXLAN, WireGuard) zmniejszające MTU plus filtrowany ICMP', ['Zbyt krótki TTL', 'Brak IPv6', 'Za mało portów efemerycznych'], 'Narzut enkapsulacji.'],
    ['Co zrobi R2 z pakietem do 10.1.0.130, mając tylko trasę domyślną w stronę R3?', 'Wyśle go do R3 — w złą stronę', ['Odrzuci go z ICMP unreachable', 'Wyśle do wszystkich interfejsów', 'Zapyta ARP o 10.1.0.130'], 'Domyślna łapie wszystko.'],
    ['Dlaczego w pętli R2↔R3 pakiet w końcu znika?', 'TTL maleje o 1 na każdym skoku i przy 0 router go porzuca', ['Bo NAT go usuwa', 'Bo MTU maleje', 'Nie znika — krąży wiecznie'], 'Ochrona przed nieskończoną pętlą.'],
    ['Który artefakt jest najlepszym dowodem usterki NAT?', 'pcap z łącza publicznego ze źródłem prywatnym + licznik reguły NAT = 0', ['Zrzut ekranu z przeglądarki', 'Log aplikacji „timeout”', 'Restart routera'], 'Powtarzalna obserwacja.'],
    ['RFC 4890 dotyczy:', 'Zaleceń filtrowania ICMPv6 — których komunikatów nie wolno blokować', ['Formatu nagłówka TCP', 'Adresów prywatnych IPv4', 'Protokołu BGP'], 'Np. Packet Too Big.'],
    ['Po co w check.sh test dużej odpowiedzi HTTP?', 'Wykrywa problemy MTU/PMTUD niewidoczne dla pinga i małych odpowiedzi', ['Mierzy przepustowość dysku', 'Sprawdza DNS', 'Testuje TLS'], '200 000 B.'],
    ['Wynik check.sh 4/5 z czerwonym tylko testem dużej odpowiedzi wskazuje na:', 'Problem z MTU/PMTUD', ['Złą maskę', 'Brak NAT', 'Brak trasy powrotnej'], 'Wszystko inne działa.'],
    ['Co oznacza „Nexthop has invalid gateway” przy dodawaniu trasy domyślnej?', 'Brama nie leży w żadnej podsieci podłączonej do hosta', ['Brama nie odpowiada na ping', 'Trasa już istnieje', 'Brak uprawnień'], 'Sprawdź maskę.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
