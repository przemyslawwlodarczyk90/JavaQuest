// Generuje lekcje _ns_03_ip_i_routing/18_BossWhereDidMyPacketGo.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns03_18_boss_lesson.cjs src/main/resources/content/_ns_03_ip_i_routing/18_BossWhereDidMyPacketGo.json
// Lab (SETUP/CHECK/FIXES) i PacketDetective przetestowane w Dockerze (--privileged, debian:12 i eclipse-temurin:25).
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { SETUP, CHECK, FIXES, FAULTS } = require('./ns03_18_boss_lab.cjs');
const { parse } = require('./ns03_04_cidr_model.cjs');
const buildQuiz = require('./ns03_18_boss_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns03_18_PacketDetective.java.txt'), 'utf8').trim();
const p25 = parse('10.1.0.130/25');

// ---------- TEORIA ----------
const theory = [
  { type: 'INTRO', heading: 'Boss rozdziału: cztery usterki, zero wskazówek', ...img('ns03-18-topology.svg', 'Topologia Boss Lab: klient 10.1.0.130 w LAN 10.1.0.0/24, router R1 (10.1.0.1, 172.16.12.1/30), R2 (172.16.12.2/30, 172.16.23.1/30), R3 z NAT (172.16.23.2/30, 203.0.113.1/24) i serwer 203.0.113.10 z HTTP na porcie 8080. Łącze R2–R3 ma MTU 1400. Cel: check.sh 5 na 5.'),
    body:
`Zgłoszenie z produkcji brzmi zawsze tak samo: **„aplikacja nie łączy się z serwerem”**. Nikt nie powie Ci, że winna jest maska, brak trasy powrotnej, NAT czy MTU — musisz to udowodnić sam, pakiet po pakiecie.

Ten Boss łączy cały rozdział: **adresację i maski** (04–06), **tablice routingu i trasy statyczne** (07–08), **NAT** (09), **ICMP i traceroute** (10), **MTU i Path MTU Discovery** (11). Budujesz w Linuksie pięć przestrzeni nazw sieciowych (**network namespaces** — te same, na których stoją kontenery Dockera i pody Kubernetes): klient, trzy routery i serwer HTTP. Skrypt \`setup.sh\` wprowadza **cztery ukryte usterki**. Twoje zadanie:

1. doprowadzić \`check.sh\` do wyniku **5/5**,
2. dla każdej usterki zapisać **objaw → dowód → przyczynę → poprawkę**,
3. zebrać **pcap dowodowy** (tcpdump) dla co najmniej dwóch usterek,
4. uruchomić sondę Java i powiązać wyjątki z warstwami.

Nie czytaj \`setup.sh\` w poszukiwaniu odpowiedzi — w prawdziwej sieci nie ma skryptu, który zdradza, co zepsuto. Używaj wyłącznie narzędzi diagnostycznych. Rozwiązanie jest na końcu lekcji (blok „Rozwiązanie”) — zajrzyj tam dopiero po własnej próbie.

Cele: Network+ N10-009 domena 5 (metodologia rozwiązywania problemów, narzędzia), CCNA v2 (weryfikacja routingu IPv4, NAT), CySA+ (analiza ruchu jako dowód).` },

  { type: 'DEFINITION', heading: 'Zasady gry i słownik dowodów', body:
`- **Objaw** — co widzi użytkownik lub aplikacja: „Network is unreachable”, timeout połączenia, wiszące pobieranie.
- **Dowód** — obserwacja, którą każdy może powtórzyć: wyjście \`ip route\`, licznik reguły \`iptables -v\`, linia z \`tcpdump\`. Hipoteza bez dowodu to zgadywanie.
- **Przyczyna źródłowa** — najmniejsza zmiana konfiguracji, która tłumaczy objaw (a nie „restart pomógł”).
- **Network namespace** — osobny stos sieciowy jądra Linuksa (interfejsy, trasy, reguły iptables). \`ip netns exec r2 <polecenie>\` uruchamia polecenie „wewnątrz” routera R2; \`ip -n r2 …\` to skrót dla poleceń ip.
- **veth** — wirtualny kabel: para interfejsów, co wejdzie jednym końcem, wyjdzie drugim.
- **Droga powrotna** — trasa, którą wraca odpowiedź; routing jest **niezależny w każdą stronę** i każdy router decyduje sam.
- **\`ip route get <adres>\`** — pyta jądro: „którędy wysłałbyś pakiet do tego adresu?”. Najszybszy test tablicy routingu.
- **Liczniki reguł** — \`iptables -L -v -n\` i \`-t nat -L -v -n\` pokazują, ile pakietów pasowało do każdej reguły. Licznik 0 przy regule, która „powinna działać”, to mocny dowód.
- **\`ping -M do -s N\`** — ping z ustawionym DF i ładunkiem N bajtów; pakiet IP ma N + 28 B (ICMP 8 + IP 20). Narzędzie do mierzenia MTU ścieżki.
- **Czarna dziura PMTUD** — za duże pakiety z DF są porzucane, a ICMP „Fragmentation Needed” nie dociera do nadawcy (lekcja 11).
- **pcap dowodowy** — zapis \`tcpdump -w plik.pcap\` z miejsca, w którym widać problem; dołączasz go do opisu incydentu.` },

  { type: 'ANALOGY', heading: 'List, który nie dotarł', body:
`Wysyłasz list (pakiet) przez cztery urzędy pocztowe (routery). Odpowiedź nie przychodzi. Gdzie szukać?
- **Zła maska** — myślisz, że skrzynka pocztowa (brama) stoi na innej ulicy niż Twoja, więc nawet nie wychodzisz z domu: „nie mam jak tam dojść”.
- **Brak drogi powrotnej** — list dociera, adresat odpisuje, ale urząd w połowie drogi nie zna Twojej ulicy i odsyła odpowiedź „gdzieś dalej”, a tamten urząd odsyła ją z powrotem. List krąży, aż zniszczy się od stempli (TTL).
- **Brak NAT** — wysyłasz list z adresem zwrotnym „pokój 130 w biurowcu”, bez nazwy ulicy. Adresat nie wie, dokąd odpisać. Recepcja (NAT) miała podmieniać adres zwrotny na adres biurowca — ale tylko dla pokojów 1–127.
- **Czarna dziura PMTUD** — krótkie kartki przechodzą, ale paczka nie mieści się w okienku jednego urzędu. Urzędnik powinien odesłać „paczka za duża, max 1400” — tylko że ma zakaz wysyłania jakiejkolwiek korespondencji (blokada ICMP). Nadawca wysyła tę samą paczkę w nieskończoność.
- **tcpdump** to kamera przy okienku: zamiast pytać „czy list przeszedł?”, oglądasz nagranie.` },

  { type: 'STEP_BY_STEP', heading: 'Uruchom lab (izolowany kontener, 2 minuty)', body:
`Lab działa w dowolnym Linuksie z uprawnieniami root; najbezpieczniej w jednorazowym kontenerze uprzywilejowanym (namespace'y nie dotkną Twojego systemu):

1. \`docker run --rm -it --privileged -v "$PWD:/lab" debian:12 bash\`
2. W kontenerze: \`apt-get update && apt-get install -y iproute2 iptables procps python3 curl iputils-ping tcpdump traceroute\`
3. Zapisz \`setup.sh\` i \`check.sh\` (poniżej i w bloku „kod podstawowy”), uruchom \`bash setup.sh\`, potem \`bash check.sh\` — startujesz od **0/5**.
4. Pomocnik: \`x() { ip netns exec "$@"; }\` — wtedy \`x r2 ip route\`, \`x client ping 10.1.0.1\`.
5. Pracuj metodą z następnego bloku, zapisuj każdą obserwację.
6. pcap: \`x r2 tcpdump -ni b0 -w /lab/petla.pcap icmp &\`, wykonaj test, \`kill %1\` — plik otworzysz w Wiresharku na hoście.

Po zakończeniu \`exit\` — kontener i wszystkie namespace'y znikają. (Wersja z FRR zamiast tras statycznych: zainstaluj \`frr\` i uruchom OSPF jak w lekcji 14 — usterka 2 przybiera wtedy postać „LAN nieogłoszony w OSPF”.)`,
    code: SETUP },

  { type: 'VISUAL_EXAMPLE', heading: 'Metoda: skok po skoku, w obie strony', ...img('ns03-18-method.svg', 'Metoda diagnozy w sześciu krokach: adres i maska, pierwszy skok i ARP, kolejne skoki z ping i traceroute, droga powrotna z ip route get i tcpdump, translacja NAT z licznikami reguł, rozmiar pakietu z ping -M do i dużą odpowiedzią HTTP.'),
    body:
`Nie skacz od razu do „to pewnie firewall”. Idź od siebie w stronę celu i przy każdym skoku sprawdzaj **oba kierunki**. Każdy test, który przechodzi, wyklucza całą klasę przyczyn. Przykładowa sekwencja poleceń dla tego labu:`,
    code:
`x client ip -br addr; x client ip route                 # 1. adres, maska, trasa domyślna
x client ping -c1 10.1.0.1; x client ip neigh            # 2. brama i ARP
x client traceroute -n 203.0.113.10                      # 3. kolejne skoki ("*" = brak ICMP z danego skoku)
x client ping -c1 172.16.12.2                            #    pojedyncze routery
for r in r1 r2 r3; do echo $r; x $r ip route get 10.1.0.130; done   # 4. droga powrotna
x r2 tcpdump -lni b0 -v icmp                             #    ta sama odpowiedź z malejącym TTL = pętla
x server tcpdump -lni eth0 icmp or tcp port 8080         # 5. jaki adres źródłowy widzi serwer?
x r3 iptables -t nat -L POSTROUTING -v -n                #    liczniki reguł NAT
x client curl -v -m10 -o /dev/null http://203.0.113.10:8080/big.bin   # 6. najpierw duży transfer...
x client ping -c1 -M do -s 1372 203.0.113.10             #    ...potem rozmiar: 1372 + 28 = 1400
x client ping -c1 -M do -s 1472 203.0.113.10             #    1472 + 28 = 1500
x client ip route flush cache                            #    usuń zapamiętane MTU, inaczej curl nagle zadziała
x r3 iptables -L -v -n                                   #    co filtruje sam router?` },

  { type: 'CODE_BASIC', heading: 'Test akceptacyjny check.sh', body:
`\`check.sh\` jest Twoją definicją „naprawione”. Kolejność testów odpowiada kolejności warstw: najpierw pierwszy skok, potem dalsze routery, potem cel, a na końcu **duża** odpowiedź HTTP — bo „ping działa” nie znaczy „aplikacja działa”. Wynik 4/5 z czerwonym tylko ostatnim testem to klasyczny podpis problemu z MTU.`,
    code: CHECK },

  { type: 'NOTE', heading: 'Wskazówki bez spoilerów', body:
`- **„Network is unreachable” natychmiast** (bez czekania) oznacza, że pakiet nawet nie opuścił hosta — jądro nie znalazło trasy. Szukaj u siebie: adres, maska, trasa domyślna. Policz, czy brama mieści się w Twojej podsieci.
- **Router odpowiada, następny nie** — nie zakładaj, że „następny nie działa”. Twój ping do R2 dociera; pytanie brzmi, czy **odpowiedź R2** wie, jak wrócić. Sprawdź \`ip route get\` na routerze, który nie odpowiada.
- **Timeout bez żadnego ICMP** — pakiet gdzieś utonął. Postaw tcpdump **na drugim końcu**: jeśli żądanie dociera do celu, problem jest na drodze powrotnej albo w translacji adresów.
- **Adres prywatny po stronie „Internetu”** — serwer w Internecie nie ma tras do 10.0.0.0/8; jeśli widzi taki adres źródłowy, NAT nie zadziałał. Licznik reguły powie Ci, czy pasowała.
- **Małe działa, duże wisi** — prawie zawsze MTU. Policz MTU ścieżki pingami z DF; sprawdź, czy routery mogą wysyłać ICMP.
- **Gwiazdka w traceroute** nie oznacza awarii — tylko to, że dany skok nie odesłał ICMP Time Exceeded. Ale router, który nie odsyła *żadnych* ICMP, nie odeśle też „Fragmentation Needed”.
- **Jedna zmiana na raz** i po każdej \`check.sh\` — inaczej nie wiesz, co naprawiło problem.` },

  { type: 'CODE_PRACTICAL', heading: 'Sonda Java: z wyjątku do warstwy (przetestowana na każdym etapie labu)', ...img('ns03-18-pmtud.svg', 'Sekwencja czarnej dziury PMTUD: klient wysyła SYN z MSS 1460 i żądanie GET; małe nagłówki HTTP wracają, ale segment 1500 bajtów z DF nie mieści się na łączu MTU 1400 przy R3, a komunikat ICMP Fragmentation Needed jest blokowany przez regułę OUTPUT na R3; serwer retransmituje bez końca, curl kończy się timeoutem.'),
    body:
`Aplikacja Java widzi te same usterki jako różne wyjątki — jeśli umiesz je czytać, wiesz, od której warstwy zacząć. Uruchom w namespace klienta: \`x client java PacketDetective.java\` (obraz \`eclipse-temurin:25\` + pakiety z kroku 2). Wyniki zmierzone w labie:

- start: oba pliki → SocketException „Network is unreachable” (natychmiast),
- po naprawie maski: oba → ConnectException „HTTP connect timed out” (po 2 s),
- po naprawie trasy i NAT: small.txt → OK, HTTP 200; big.bin → brak pełnej odpowiedzi w 5 s,
- po naprawie ICMP: oba OK (big.bin 200 000 B),
- port zamknięty (9999): ConnectException po RST (natychmiast).

Ważny szczegół: do JDK 25 włącznie \`HttpRequest.timeout()\` pilnuje czasu tylko do **nagłówków** odpowiedzi (od JDK 26 obejmuje też treść) — przy czarnej dziurze PMTUD nagłówki przychodzą, a treść utyka, więc bez limitu na całą wymianę (\`sendAsync(...).get(5, SECONDS)\`) wątek wisi bez końca.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Te same usterki w Twojej codziennej pracy', ...img('ns03-18-loop.svg', 'Pętla routingu na drodze powrotnej: R2 nie ma trasy do 10.1.0.0/24 i wysyła odpowiedź trasą domyślną do R3, a R3 odsyła ją do R2; tcpdump na R2 pokazuje tę samą odpowiedź z TTL 64, potem 63. Naprawa: trasa do 10.1.0.0/24 przez R1 na R2.'),
    body:
`- **Zła maska**: ręcznie skonfigurowany kontener lub VM, błędny zakres w DHCP, podsieć Dockera nachodząca na sieć firmową (lekcja 06) — aplikacja „nie widzi” bazy w sąsiedniej sieci.
- **Brak drogi powrotnej**: nowa podsieć w VPC dodana do tablicy tylko po jednej stronie peeringu/VPN, sieć on-prem nieogłoszona przez BGP do chmury (lekcja 16), pod w Kubernetes z CIDR-em, którego nie zna router — połączenie wychodzi, odpowiedź nie wraca. Security Group/NSG są stanowe, ale **tablice routingu nie**.
- **NAT nie obejmuje podsieci**: nowa podsieć prywatna w AWS bez trasy 0.0.0.0/0 do NAT Gateway; reguła MASQUERADE z węższym prefiksem po rozbudowie sieci; Docker z \`iptables: false\`. Objaw w Javie: \`HTTP connect timed out\` do zewnętrznego API, podczas gdy z innej podsieci działa.
- **Czarna dziura PMTUD**: VPN/IPsec, WireGuard, VXLAN w overlayu Kubernetes, GRE — każdy tunel zmniejsza MTU; do tego „hardening” blokujący cały ICMP. Objaw: małe żądania REST działają, duże odpowiedzi JSON, upload pliku albo handshake TLS z dużym łańcuchem certyfikatów wiszą.
- **Jako obrońca**: pcap i liczniki reguł to **dowody** w raporcie z incydentu; polityka „blokuj cały ICMP” jest antywzorcem (RFC 4890 dla IPv6 wprost wymienia komunikaty, których filtrować nie wolno) — przepuszczaj typy niezbędne (3/4 Fragmentation Needed, 11 Time Exceeded, 0/8 z limitem).` },

  { type: 'PITFALL', heading: 'Pułapki podczas walki z Bossem', body:
`- **Naprawianie objawu zamiast przyczyny** — dodanie trasy domyślnej na serwerze „żeby odpowiedzi wracały” maskuje brak NAT. W Internecie nikt nie doda trasy do Twojej sieci prywatnej.
- **Testowanie tylko pingiem** — ping 84-bajtowy przejdzie przez czarną dziurę PMTUD. Zawsze testuj też duży transfer.
- **Patrzenie tylko w jedną stronę** — trasa „tam” działa (trasa domyślna), więc „routing jest OK”. Sprawdź \`ip route get\` adresu klienta na każdym routerze.
- **Mylenie podsieci z zakresem** — 10.1.0.0/25 to tylko adresy 10.1.0.0–10.1.0.127; adres .130 do niej nie należy (należy do ${p25.network}/25: ${p25.network} – ${p25.broadcast}).
- **Wyłączenie całego firewalla „na chwilę”** — naprawi czarną dziurę, ale zostawi router bez ochrony i bez wiedzy, która reguła była winna. Szukaj konkretnej reguły po licznikach.
- **Kilka zmian naraz** — jeśli po trzech zmianach działa, nie wiesz, która była potrzebna, a dwie pozostałe mogą być nowymi usterkami.
- **tcpdump w złym miejscu** — przechwytywanie na kliencie nie pokaże, czy żądanie dotarło do serwera. Stawiaj sondy na obu końcach i na podejrzanym skoku.
- **Ping, który ukrywa usterkę** — po „Frag needed (mtu = 1400)” klient pamięta MTU 1400 przez 10 minut (\`ip route get 203.0.113.10\` pokazuje \`cache … mtu 1400\`). Nowe połączenia ogłaszają MSS 1360, więc duży plik nagle się pobiera, choć niczego nie naprawiono. Przed kolejnym testem: \`ip route flush cache\`.
- **Zapomniany \`-n\`** — tcpdump i traceroute próbują rozwiązywać nazwy DNS (którego w labie nie ma) i „wiszą”, myląc diagnozę.` },

  { type: 'CODE_WRONG', heading: 'Źle: „naprawy”, które przechodzą check.sh albo psują dowody', body:
`Niektóre z tych zmian zazielenią część testów, inne nie dadzą nic. Żadna nie usuwa przyczyny, a część otwiera nowe dziury.`,
    code:
`x server ip route add default via 203.0.113.1      # „serwer już widzi klienta” — maskuje brak NAT; w Internecie niemożliwe
x client ip route add default via 10.1.0.1 dev eth0 onlink  # wymusza bramę spoza podsieci — działa, ale maska dalej zła (DHCP i tak ją nadpisze)
x r3 iptables -F; x r3 iptables -P OUTPUT ACCEPT    # cały firewall R3 wyczyszczony — PMTUD działa, ochrona zniknęła
x r2 ip route replace default via 172.16.12.1       # default R2 w stronę R1 — wraca do klienta, ale ruch do Internetu krąży R1↔R2
for i in client r1 r2 r3 server; do x $i ip link set dev lo mtu 9000; done   # zmiana MTU na złym interfejsie: nic nie daje
ip link set eth0 mtu 1400                           # na HOŚCIE, nie w namespace — zmieniasz sieć swojej maszyny
# brak notatek: „coś zmieniłem i działa” — nie ma dowodu, nie ma lekcji na przyszłość` },

  { type: 'CODE_RIGHT', heading: 'Rozwiązanie: cztery usterki z dowodami (zajrzyj po własnej próbie)', body:
`${FAULTS.map(([name, sym, ev, cause, fix, ref], i) => `**${i + 1}. ${name}** (lekcje ${ref})\n- Objaw: ${sym}.\n- Dowód: ${ev}.\n- Przyczyna: ${cause}.\n- Poprawka: ${fix}.`).join('\n\n')}

Po poprawkach \`check.sh\` daje **5/5**, a log serwera pokazuje klienta jako **203.0.113.1** (adres po NAT). Uwaga z testu: MSS clamping na R3 (\`--clamp-mss-to-pmtu\`) sam też usuwa czarną dziurę dla TCP, bo Linux bierze mniejsze z MTU tras w obu kierunkach — ale nie pomoże UDP ani ICMP, dlatego podstawą jest przepuszczenie ICMP typ 3 kod 4.`,
    code: FIXES },

  { type: 'WHEN_TO_USE', heading: 'Kiedy sięgać po którą technikę', body:
`- **\`ip -br addr\` + liczenie podsieci** — zawsze na początku i zawsze, gdy błąd pojawia się natychmiast (\`Network is unreachable\`).
- **\`ip route get\`** — gdy ping do jednego routera działa, a do następnego nie; sprawdzaj na każdym skoku dla adresu **źródłowego** (droga powrotna).
- **tcpdump na obu końcach** — gdy jest timeout bez komunikatu ICMP; rozstrzyga „nie dotarło” vs „dotarło, ale nie wróciło”.
- **Liczniki iptables/nft** — gdy podejrzewasz NAT lub filtr; zeruj (\`-Z\`), wykonaj test, odczytaj.
- **\`ping -M do -s\` i duży transfer** — gdy małe działa, a duże nie; przy każdym tunelu i VPN.
- **traceroute -n** — orientacyjnie do mapy skoków; gwiazdki interpretuj ostrożnie (filtr ICMP ≠ awaria).
- **Sonda w Javie / logi aplikacji** — gdy masz dostęp tylko do aplikacji: typ wyjątku wskazuje warstwę (natychmiastowy błąd = lokalnie, connect timeout = SYN bez odpowiedzi, RST = port zamknięty, timeout odczytu przy działającym połączeniu = dane giną po drodze).` },

  { type: 'SUMMARY', heading: 'Podsumowanie: czego nauczył Cię Boss', body:
`- Diagnoza to **łańcuch dowodów**: objaw → hipoteza → test → dowód → poprawka → \`check.sh\`.
- **Maska** decyduje, kto jest „lokalny”: brama musi leżeć w Twojej podsieci (10.1.0.130/25 to sieć ${p25.network}/25, brama 10.1.0.1 jest poza nią).
- **Routing jest jednokierunkowy** — każdy router musi znać drogę **powrotną**; brak trasy przy obecnej trasie domyślnej daje pętlę i ICMP Time Exceeded.
- **NAT** musi obejmować wszystkie podsieci wychodzące; adres prywatny po stronie publicznej = translacja nie zadziałała (licznik reguły = 0).
- **MTU**: tunel 1400 + zablokowany ICMP = czarna dziura PMTUD — małe działa, duże wisi. Przepuszczaj ICMP 3/4, rozważ MSS clamping.
- **Java**: \`Network is unreachable\` (lokalnie), \`HTTP connect timed out\` (SYN bez odpowiedzi), \`ConnectException\` z RST (port zamknięty), zawieszona treść odpowiedzi (MTU) — i zawsze limit czasu na **całą** wymianę.
- Artefakty Bossa: opis czterech przyczyn, poprawki, pcap dowodowy, \`check.sh\` 5/5. Następny rozdział: TCP, UDP i QUIC od środka.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
FAULTS.forEach(([name, sym, ev, cause, fix]) => {
  ex(`Objaw w labie: ${sym}. Jak zebrać dowód i jaka jest przyczyna?`, 'Metoda skok po skoku, oba kierunki.', `Usterka: ${name}. Dowód: ${ev}. Przyczyna: ${cause}. Poprawka: ${fix}.`);
});
for (const [host, gw] of [['10.1.0.130/25', '10.1.0.1'], ['10.1.0.130/24', '10.1.0.1'], ['192.168.10.70/26', '192.168.10.1'], ['172.16.5.20/22', '172.16.4.1'], ['10.0.0.200/27', '10.0.0.193']]) {
  const p = parse(host);
  const ok = parse(`${gw}/${p.prefix}`).net === p.net;
  ex(`Host ma adres ${host} i bramę ${gw}. Czy brama jest w jego podsieci? Podaj zakres podsieci hosta.`, 'Wyznacz adres sieci i broadcast dla prefiksu hosta.',
    `Podsieć ${p.network}/${p.prefix}: ${p.network} – ${p.broadcast}. Brama ${gw} ${ok ? 'jest w tej podsieci — konfiguracja poprawna' : 'jest POZA podsiecią — jądro odrzuci trasę domyślną („Nexthop has invalid gateway”), a połączenia skończą się „Network is unreachable”'}.`);
}
for (const [rule, src] of [['10.1.0.0/25', '10.1.0.130'], ['10.1.0.0/24', '10.1.0.130'], ['10.20.0.0/20', '10.20.17.5'], ['192.168.0.0/16', '192.168.200.9']]) {
  const r = parse(rule);
  const hit = parse(`${src}/${r.prefix}`).net === r.net;
  ex(`Reguła NAT: MASQUERADE -s ${rule}. Czy pakiet od ${src} zostanie przetłumaczony?`, 'Czy adres źródłowy mieści się w prefiksie reguły?',
    `${rule} obejmuje ${r.network} – ${r.broadcast}. ${src} ${hit ? 'mieści się — zostanie przetłumaczony' : 'NIE mieści się — wyjdzie z adresem prywatnym, a odpowiedzi nie wrócą'}.`);
}
for (const mtu of [1500, 1400, 1420, 1280]) {
  ex(`Ścieżka ma MTU ${mtu}. Jaki największy ładunek przejdzie w ping -M do -s N i jakie MSS powinien ogłaszać TCP (IPv4, bez opcji)?`, 'IP 20 + ICMP 8; IP 20 + TCP 20.', `N = ${mtu} − 28 = ${mtu - 28} B; MSS = ${mtu} − 40 = ${mtu - 40} B.`);
}
const more = [
  ['Wykonaj Boss Lab z planu: uruchom setup.sh, doprowadź check.sh do 5/5, zapisz objaw, dowód, przyczynę i poprawkę każdej usterki, zbierz pcap dla co najmniej dwóch.', 'Metoda z bloku wizualnego, jedna zmiana na raz.', `Oczekiwany przebieg: 0/5 → (maska /24) 1/5 → (trasa 10.1.0.0/24 na R2) 2/5 → (NAT dla /24) 4/5 → (ICMP 3/4 z R3) 5/5. Pcapy: petla.pcap z r2 b0 (ta sama odpowiedź echo reply z TTL 64, 63…), nat.pcap z server eth0 (źródło 10.1.0.130 przed naprawą, 203.0.113.1 po), pmtud.pcap z server eth0 (retransmisje segmentów 1500 B bez ACK). Opis czterech usterek jak w bloku „Rozwiązanie”.`],
  ['Dlaczego po naprawie maski klient pinguje R1, ale nie R2, skoro R2 ma trasę domyślną?', 'Trasa domyślna R2 prowadzi w złą stronę.', 'Żądanie do R2 dociera (R1 ma trasę domyślną do R2). R2 wysyła odpowiedź do 10.1.0.130 — nie ma trasy do 10.1.0.0/24, więc używa trasy domyślnej do R3. R3 ma trasę 10.1.0.0/24 via R2 i odsyła pakiet z powrotem. R2 wysyła go do R3 jeszcze raz (w tcpdump TTL 64, potem 63), a wracający pakiet ze swoim własnym adresem źródłowym odrzuca. Odpowiedź serwera krążyłaby dłużej: R2↔R3 aż do TTL 0 i ICMP Time Exceeded. W obu przypadkach klient nie dostaje nic.'],
  ['Wyjaśnij, dlaczego traceroute z klienta pokazuje gwiazdkę na trzecim skoku, a mimo to dochodzi do celu (po naprawie trzech pierwszych usterek).', 'Kto wysyła ICMP Time Exceeded.', 'Trzeci skok to R3 — sondzie z TTL 3 kończy się TTL na R3, który powinien odesłać ICMP Time Exceeded, ale reguła OUTPUT -p icmp -j DROP blokuje wszystkie ICMP generowane przez R3. Sonda z TTL 4 przechodzi przez R3 (FORWARD nie jest blokowany) i dociera do serwera. Gwiazdka nie oznacza awarii skoku — tylko brak ICMP; tu jest jednak wskazówką, że R3 nie wyśle też „Fragmentation Needed”.'],
  ['Uruchom PacketDetective na każdym etapie labu i przyporządkuj wyjątki do usterek.', 'Natychmiast / connect timeout / brak treści.', 'Start: SocketException „Network is unreachable” natychmiast (maska — brak trasy na kliencie). Po masce: ConnectException „HTTP connect timed out” (SYN dociera do serwera bez NAT lub odpowiedź krąży — brak SYN-ACK). Po trasie i NAT: small.txt OK, big.bin — brak pełnej odpowiedzi w 5 s (PMTUD). Po ICMP: oba OK. Port 9999: ConnectException po RST — host osiągalny, port zamknięty.'],
  ['Dlaczego HttpRequest.timeout() nie chroni przed czarną dziurą PMTUD i jak to naprawić w kodzie produkcyjnym?', 'Timeout do nagłówków.', 'Do JDK 25 włącznie timeout żądania w java.net.http obejmuje tylko oczekiwanie na nagłówki odpowiedzi (od JDK 26 także treść); przy czarnej dziurze PMTUD nagłówki (mały segment) docierają, a duże segmenty treści giną — odczyt treści czeka bez końca. Naprawa: limit na całą wymianę (sendAsync(...).orTimeout(...) lub get(timeout)), w innych klientach — read/socket timeout na każdy odczyt (Apache HttpClient, OkHttp readTimeout, JDBC socketTimeout), plus metryki czasu całkowitego.'],
  ['Zaproponuj trzy sposoby zapobiegania czarnej dziurze PMTUD w sieci z tunelami i oceń każdy.', 'ICMP, MSS clamping, MTU interfejsów.', 'Przepuszczanie ICMP typ 3 kod 4 (IPv6: Packet Too Big) na routerach i firewallach — rozwiązanie właściwe, działa dla każdego protokołu. MSS clamping na routerze tunelu — naprawia TCP bez zmian na hostach, nie pomaga UDP/QUIC. Obniżenie MTU na hostach/kontenerach (np. MTU sieci overlay = MTU fizyczne − narzut) — przewidywalne, wymaga spójnej konfiguracji. Dodatkowo PLPMTUD (RFC 4821/8899, Linux tcp_mtu_probing) — nadawca sam sonduje rozmiar bez zależności od ICMP.'],
  ['Przeprojektuj lab tak, żeby usterkę 2 można było odtworzyć z OSPF (FRR) zamiast tras statycznych. Jak brzmiałaby przyczyna i dowód?', 'Sieć LAN nieogłoszona.', 'R1, R2, R3 z FRR i OSPF area 0 na łączach /30; na R1 brak „network 10.1.0.0/24 area 0” (lub interfejs lan0 nie objęty OSPF). Dowód: vtysh -c "show ip ospf database" i "show ip route ospf" na R2 — brak 10.1.0.0/24; R3 ma statyczną/domyślną. Poprawka: dodać LAN do OSPF jako passive-interface (ogłaszany, bez sąsiedztw na porcie klientów).'],
  ['Napisz raport z incydentu (5–7 zdań) dla usterki NAT, jakby zdarzyła się w produkcji po rozbudowie sieci biura.', 'Oś czasu, wpływ, przyczyna, dowód, działania.', 'Przykład: „Od 09:12 nowi pracownicy (adresy 10.1.0.128–255 przydzielane od dziś przez DHCP) nie mieli dostępu do Internetu; pozostali bez zakłóceń. Wpływ: ok. 40 osób, 2 h. Przyczyna: reguła MASQUERADE na routerze brzegowym obejmowała tylko 10.1.0.0/25, a zakres DHCP rozszerzono do /24. Dowód: tcpdump na łączu do ISP pokazał pakiety ze źródłem 10.1.0.1xx; licznik reguły NAT nie rósł dla tych adresów. Naprawa 11:05: reguła dla 10.1.0.0/24. Działania: przegląd zmian sieci obejmujący NAT, ACL i trasy; test akceptacyjny z adresem z nowego zakresu.”'],
  ['Jak bezpiecznie zebrać pcap dowodowy w produkcji (a nie w labie)?', 'Filtr, limit, ochrona danych.', 'Uzgodnij zakres i zgodę (dane osobowe w ruchu!), przechwytuj z precyzyjnym filtrem BPF (host, port, protokół), ogranicz rozmiar (-c, -C/-W rotacja, -s snaplen np. 128 B dla samych nagłówków), zapisz do pliku (-w) zamiast wypisywać, zanotuj czas, interfejs i miejsce, policz sumę SHA-256 pliku, przechowuj zgodnie z polityką (dostęp ograniczony, retencja), usuń po zamknięciu incydentu. W chmurze — VPC Traffic Mirroring lub flow logs zamiast pełnych pakietów, gdy wystarczą metadane.'],
  ['Dlaczego Boss każe uruchamiać lab w kontenerze --privileged, a nie bezpośrednio na laptopie? Jakie ryzyka ogranicza ta decyzja?', 'Izolacja zmian.', 'Lab modyfikuje tablice routingu, reguły iptables, sysctl i tworzy interfejsy; w kontenerze wszystko dzieje się we własnych namespace\'ach kontenera i znika po exit. Na laptopie błędne polecenie (np. ip link set eth0 mtu 1400 albo iptables -F bez ip netns exec) zmieniłoby sieć hosta, mogło odciąć VPN firmowy lub zostawić trwałe zmiany. --privileged jest potrzebne do tworzenia namespace\'ów i reguł — dlatego kontener ma być jednorazowy i nie powinien uruchamiać niezaufanego kodu.'],
  ['Na podstawie labu opisz różnicę między ICMP Destination Unreachable a brakiem jakiejkolwiek odpowiedzi i jak każde z nich objawia się w Javie.', 'REJECT vs DROP, unreachable vs timeout.', 'Destination Unreachable (lub TCP RST) to szybka, jednoznaczna informacja: Java rzuca od razu NoRouteToHostException / ConnectException („Connection refused”) / SocketException „Network is unreachable”. Brak odpowiedzi (DROP, pętla, brak NAT, czarna dziura) daje tylko upływ czasu: HttpConnectTimeoutException / SocketTimeoutException — po czasie równym timeoutowi. Dlatego REJECT jest przyjaźniejszy dla aplikacji wewnątrz sieci, a DROP stosuje się na brzegu wobec nieznanego ruchu; a timeouty w kodzie muszą być zawsze ustawione.'],
  ['Policz, ile prefiksów /25 i ile adresów hostów ma sieć 10.1.0.0/24 i pokaż, jak zakres DHCP 10.1.0.100–10.1.0.200 „rozjeżdża się” z regułą NAT dla /25.', 'Granica .127/.128.', '10.1.0.0/24 = dwa /25: 10.1.0.0/25 (hosty .1–.126, broadcast .127) i 10.1.0.128/25 (hosty .129–.254, broadcast .255). Zakres DHCP .100–.200 obejmuje 28 adresów w pierwszej połówce (.100–.127; .127 i tak jest broadcastem /25, ale w sieci /24 to zwykły host) i 73 w drugiej (.128–.200). Reguła -s 10.1.0.0/25 przetłumaczy tylko .100–.127 — ok. 72% klientów DHCP straci Internet.'],
];
more.push(['Zaproponuj testy automatyczne (CI), które wychwyciłyby każdą z czterech usterek przed wdrożeniem zmian w sieci.', 'Test na każdą warstwę i duży transfer.', 'Maska: walidacja konfiguracji (brama w podsieci — np. skrypt z Python ipaddress lub Batfish) dla każdego zakresu DHCP. Droga powrotna: test dwukierunkowy z hostów w każdej podsieci (ping + ip route get na routerach; Batfish „reachability” w obie strony). NAT: test z adresu z KAŻDEJ podsieci (w tym najwyższego adresu zakresu DHCP) do zewnętrznego celu + sprawdzenie, że źródło po stronie publicznej jest adresem NAT. MTU: ping -M do -s (MTU−28) przez każdy tunel i pobranie pliku > 100 kB; plus lint reguł firewalla wykrywający „DROP całego ICMP”. Całość jako check.sh w pipeline na środowisku testowym (np. containerlab).']);
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
