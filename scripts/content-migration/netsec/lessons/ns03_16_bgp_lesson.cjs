// Generuje lekcje _ns_03_ip_i_routing/16_DynamicRoutingAndBgp.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns03_16_bgp_lesson.cjs src/main/resources/content/_ns_03_ip_i_routing/16_DynamicRoutingAndBgp.json
// Kod Javy (BgpBestPath) jest w ns03_16_BgpBestPath.java.txt — przetestowany na JDK 25.
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { hasLoop, prepend } = require('./ns03_16_bgp_model.cjs');
const { SCENARIOS, describe, lpm } = require('./ns03_16_bgp_scenarios.cjs');
const buildQuiz = require('./ns03_16_bgp_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns03_16_BgpBestPath.java.txt'), 'utf8').trim();

// ---------- TEORIA ----------
const theory = [
  { type: 'INTRO', heading: 'Jak Internet wie, którędy wysłać Twój pakiet', ...img('ns03-16-internet.svg', 'Schemat Internetu jako sieci systemów autonomicznych: dwa operatorzy tranzytowi Tier 1 połączeni peeringiem, ISP, chmura i CDN połączone w punkcie wymiany ruchu IXP, firma z multihomingiem podłączona do ISP i CDN. Linie ciągłe oznaczają tranzyt, przerywane peering.'),
    body:
`W lekcjach 07–08 tablicę routingu wypełniałeś ręcznie (routing statyczny), w lekcji 14 zrobił to za Ciebie **OSPF** wewnątrz jednej organizacji. Ale żaden router w Polsce nie ma ręcznie wpisanej trasy do serwerów Google w Kalifornii — a mimo to pakiet z Twojej aplikacji Java tam trafia. Robi to **BGP (Border Gateway Protocol, RFC 4271)**: protokół, którym ok. 75 tysięcy niezależnych sieci — **systemów autonomicznych (AS)** — mówi sobie nawzajem „przeze mnie dojdziesz do tych prefiksów”.

BGP nie szuka najszybszej drogi jak OSPF. To protokół **polityk i umów biznesowych**: operator wybiera ścieżkę, za którą mniej płaci, a nie tę z najmniejszym opóźnieniem. Dlatego ruch z Warszawy do Krakowa potrafi przejść przez Frankfurt, a „ping do chmury” zmienia się po zmianie operatora. BGP to też najbardziej kruchy element Internetu: jeden błędny wpis potrafi przekierować ruch całego kraju (route leak, hijack) albo — jak u Facebooka w październiku 2021 — sprawić, że firma sama zniknie z Internetu.

Dla Java developera BGP nie jest egzotyką: używają go **Calico i MetalLB** w Kubernetes, połączenia **AWS Direct Connect / Azure ExpressRoute / VPN site-to-site** z dynamicznym routingiem, sieci centrów danych **leaf-spine** (RFC 7938) i każdy **CDN z anycastem**.

W tej lekcji: routing statyczny vs dynamiczny, IGP vs EGP, systemy autonomiczne i numery AS, sesje BGP, **AS_PATH** i ochrona przed pętlą, **proces wyboru najlepszej ścieżki** (z implementacją w Javie), polityki (LOCAL_PREF, prepending, MED, communities), eBGP i iBGP, anycast, route leaks i hijacking, wstęp do RPKI (szczegóły w lekcji 17) oraz **zadanie z planu**: w looking glass prześledź, jak ogłaszany jest prefiks dużego dostawcy chmury. Cele: Network+ N10-009 (protokoły routingu, BGP), CCNA v2 (porównanie protokołów, AD), Security+ (zagrożenia infrastruktury sieciowej).` },

  { type: 'DEFINITION', heading: 'Słownik routingu dynamicznego i BGP', body:
`- **Routing statyczny** — trasy wpisane ręcznie; przewidywalny, zero narzutu, ale nie reaguje na awarie (bez dodatków jak IP SLA).
- **Routing dynamiczny** — routery wymieniają informacje i same przeliczają trasy po zmianach.
- **IGP (Interior Gateway Protocol)** — routing **wewnątrz** jednej organizacji: OSPF, IS-IS, (RIP, EIGRP). Cel: najkrótsza/najtańsza ścieżka, szybka zbieżność.
- **EGP (Exterior Gateway Protocol)** — routing **między** organizacjami; dziś praktycznie jedyny to **BGP-4**.
- **Typy algorytmów**: **distance vector** (RIP — „sąsiad mówi, ile skoków”, max 15), **link state** (OSPF, IS-IS — każdy zna mapę), **path vector** (BGP — ogłoszenie niesie listę AS-ów na ścieżce).
- **System autonomiczny (AS)** — zbiór sieci pod jedną administracją z jedną polityką routingu; numer **ASN** przydziela RIR (w Europie RIPE NCC). 2-bajtowe 1–65535, 4-bajtowe do 4 294 967 295 (RFC 6793). Prywatne: **64512–65534** i 4200000000–4294967294; do dokumentacji: **64496–64511** (RFC 5398).
- **Prefiks** — blok adresów ogłaszany w BGP (np. 142.250.0.0/15). W globalnej tablicy przyjmuje się zwykle nie dłuższe niż **/24 (IPv4)** i **/48 (IPv6)**.
- **Sesja BGP (peer, neighbor)** — połączenie **TCP na porcie 179** między dwoma routerami, skonfigurowane ręcznie po obu stronach (BGP nie odkrywa sąsiadów sam).
- **eBGP / iBGP** — sesja między różnymi AS / wewnątrz jednego AS.
- **UPDATE** — komunikat ogłaszający nowe prefiksy z atrybutami albo wycofujący je (**withdraw**).
- **Atrybuty ścieżki**: **AS_PATH** (lista AS-ów), **NEXT_HOP**, **LOCAL_PREF** (preferencja wewnątrz AS), **MED** (podpowiedź dla sąsiada), **ORIGIN** (IGP/EGP/INCOMPLETE), **COMMUNITY** (etykiety polityk).
- **Tranzyt** — płatna usługa „dostarczę ruch do całego Internetu”; **peering** — wzajemna wymiana ruchu własnych klientów, zwykle bez opłat, często w **IXP** (np. PLIX, EPIX, DE-CIX).
- **Multihoming** — podłączenie AS do co najmniej dwóch operatorów (redundancja i sterowanie ruchem).
- **Anycast** — ten sam prefiks ogłaszany z wielu miejsc; ruch trafia do „najbliższego” wg BGP.
- **Route leak** — ogłoszenie tras dalej, niż pozwalają umowy (np. klient przekazuje trasy jednego dostawcy drugiemu); **hijack** — ogłoszenie cudzego prefiksu (błąd lub atak).
- **RPKI / ROA / ROV** — kryptograficzne potwierdzenie, który AS może ogłaszać dany prefiks, i odrzucanie ogłoszeń nieważnych (lekcja 17).` },

  { type: 'ANALOGY', heading: 'Firmy kurierskie i umowy między nimi', body:
`Wyobraź sobie świat, w którym nie ma jednej poczty, tylko tysiące **firm kurierskich (AS-ów)**. Każda obsługuje swój teren i ma swoich klientów (prefiksy).
- Firmy zawierają **umowy**: mała firma **płaci** dużej za doręczanie paczek w całym kraju (**tranzyt**), dwie podobne firmy wymieniają się paczkami swoich klientów za darmo (**peering**) na wspólnym terminalu (**IXP**).
- Każda firma wysyła sąsiadom **komunikaty**: „przeze mnie doręczysz do ulic X, Y, Z — przez firmy A → B → C” (**UPDATE z AS_PATH**). Firma, która w liście widzi samą siebie, odrzuca komunikat (**ochrona przed pętlą**).
- Kierownik zmiany **wybiera trasę wg zasad firmy**, a nie wg mapy: najpierw „naszych preferowanych partnerów” (**LOCAL_PREF**), potem „trasę przez najmniej firm” (**długość AS_PATH**), dalej drobne kryteria. Najkrótsza fizycznie droga przegrywa z tańszą umową.
- Jeśli nie chcesz, żeby paczki do Ciebie szły przez drogi magazyn zapasowy, w komunikacie przez niego **dopisujesz się kilka razy** — trasa „wygląda na dłuższą” (**prepending**).
- **Hijack** to firma, która ogłasza „doręczam na ulicę Kwiatową 1–50” zamiast prawdziwego właściciela „Kwiatowa 1–100” — bardziej szczegółowa obietnica wygrywa i paczki trafiają do niej (**longest prefix match**).
- **RPKI** to rejestr notarialny: „ulicę Kwiatową obsługuje wyłącznie firma 64500” — kurierzy sprawdzający rejestr odrzucą fałszywą obietnicę.` },

  { type: 'VISUAL_EXAMPLE', heading: 'AS_PATH krok po kroku — skąd router wie, przez kogo idzie trasa', ...img('ns03-16-aspath.svg', 'Propagacja ogłoszenia prefiksu 142.250.0.0/15 z AS 15169 przez AS 3356 i AS 64510 do AS 64500; każdy AS dopisuje swój numer na początku AS_PATH. Ochrona przed pętlą: odrzucenie ogłoszenia z własnym numerem AS. Prepending: wydłużenie AS_PATH na łączu zapasowym, aby ruch przychodził łączem głównym.'),
    body:
`Google (AS 15169) ogłasza 142.250.0.0/15. Każdy AS, który przekazuje ogłoszenie dalej przez eBGP, **dopisuje swój numer na początku** AS_PATH. Pierwszy numer to sąsiad, od którego mamy trasę, **ostatni to AS pochodzenia (origin AS)** — właściciel prefiksu. Tak samo czytasz wynik \`show ip bgp\` i dane z looking glass:`,
    code:
`AS 15169 ogłasza 142.250.0.0/15          AS_PATH: 15169
AS 3356 przekazuje dalej                 AS_PATH: 3356 15169
AS 64510 (Twój ISP) przekazuje dalej     AS_PATH: 64510 3356 15169
AS 64500 (Ty) widzi                      AS_PATH: 64510 3356 15169   → next hop: router ISP

Pętla:      AS 64500 dostaje AS_PATH "3356 64500 15169" → hasLoop = ${hasLoop([3356, 64500, 15169], 64500)} → odrzuca
Prepending: AS 64500 ogłasza łączem zapasowym AS_PATH "${prepend([], 64500, 3).join(' ')}"
            reszta Internetu widzi przez zapas ścieżkę dłuższą o 2 → wybiera łącze główne

Przykładowy wiersz "show ip bgp" (Cisco / FRR):
     Network            Next Hop        Metric LocPrf Weight Path
 *>  142.250.0.0/15     198.51.100.1         0    100      0 64510 3356 15169 i
 *                      203.0.113.1          0    100      0 64511 1299 15169 i
 "*" = ważna, ">" = najlepsza (instalowana w tablicy routingu), "i" na końcu = ORIGIN IGP` },

  { type: 'CODE_BASIC', heading: 'eBGP w FRR: sesja, ogłoszenie prefiksu i proste polityki', body:
`FRR (Free Range Routing) to otwartoźródłowy router dla Linuksa — ten sam, którego używa Calico, wiele przełączników SONiC/Cumulus i laby w kontenerach. Poniżej firma AS 64500 z dwoma operatorami: główny AS 64510 (LOCAL_PREF 200 na trasach od niego), zapasowy AS 64511 (prepending na ogłoszeniach wychodzących). Na Cisco IOS składnia jest prawie identyczna (\`router bgp\`, \`neighbor … remote-as\`, \`route-map\`).`,
    code:
`! Komentarze na końcu wierszy usuń przed wklejeniem, router przyjmuje je tylko w osobnym wierszu:
! sed -E 's/[[:space:]]+!.*//' plik.conf
router bgp 64500
 bgp router-id 192.0.2.1
 neighbor 198.51.100.1 remote-as 64510          ! operator główny
 neighbor 198.51.100.1 description ISP-GLOWNY
 neighbor 203.0.113.1 remote-as 64511           ! operator zapasowy
 neighbor 203.0.113.1 description ISP-ZAPAS
 !
 address-family ipv4 unicast
  network 192.0.2.0/24                          ! nasz prefiks (musi być w tablicy routingu!)
  neighbor 198.51.100.1 route-map OD-GLOWNEGO in
  neighbor 198.51.100.1 route-map DO-ISP out
  neighbor 203.0.113.1  route-map DO-ZAPASU out
  neighbor 203.0.113.1  route-map OD-ZAPASU in
 exit-address-family
!
ip prefix-list NASZE seq 10 permit 192.0.2.0/24
!
route-map OD-GLOWNEGO permit 10
 set local-preference 200                       ! wychodzimy łączem głównym
route-map OD-ZAPASU permit 10                   ! (FRR: bez route-map in eBGP nie przyjmie nic — RFC 8212)
route-map DO-ISP permit 10
 match ip address prefix-list NASZE             ! ogłaszamy WYŁĄCZNIE swoje prefiksy
route-map DO-ZAPASU permit 10
 match ip address prefix-list NASZE
 set as-path prepend 64500 64500                ! do nas wchodzą łączem głównym

# Weryfikacja:
vtysh -c "show bgp summary"                     # stan sesji, liczba odebranych prefiksów
vtysh -c "show bgp ipv4 unicast 8.8.8.0/24"     # wszystkie ścieżki i która jest najlepsza
vtysh -c "show bgp neighbors 198.51.100.1 advertised-routes"` },

  { type: 'STEP_BY_STEP', heading: 'Zadanie z planu: prześledź w looking glass, jak ogłaszany jest prefiks chmury', body:
`**Looking glass** to publiczny podgląd tablicy BGP routerów operatorów — możesz zobaczyć Internet „oczami” routera w Amsterdamie czy Nowym Jorku. Prześledź prefiks, pod którym działa Twój ulubiony serwis w chmurze (przykład: AWS AS 16509, Google AS 15169, Microsoft AS 8075, Cloudflare AS 13335).

1. **Znajdź prefiks i AS pochodzenia.** \`dig +short api.twojaaplikacja.example\` → adres, potem \`whois -h whois.cymru.com " -v 8.8.8.8"\` albo wyszukaj adres w **bgp.tools** / **bgp.he.net** / **RIPEstat**: zobaczysz najdłuższy ogłaszany prefiks (np. 8.8.8.0/24) i origin AS (15169).
2. **Sprawdź, ile prefiksów ogłasza AS.** W bgp.he.net zakładka „Prefixes v4/v6” — duzi dostawcy chmury ogłaszają tysiące prefiksów, często bardziej szczegółowe /24 dla poszczególnych regionów.
3. **Zajrzyj do RouteViews** (kolektor tras z setek sesji): \`telnet route-views.routeviews.org\` (login rviews), potem \`show ip bgp 8.8.8.0/24\` — dostaniesz dziesiątki ścieżek z różnych sieci świata. Odczytaj AS_PATH, zaznaczoną najlepszą (\`>\`) i atrybuty.
4. **Porównaj z widokiem z Polski** — looking glass polskiego operatora lub RIPE RIS (ris.ripe.net, „Looking Glass”). Czy ścieżka idzie przez IXP (krótka, np. 1–2 AS), czy przez tranzyt?
5. **Zweryfikuj RPKI.** RIPEstat → „RPKI Validation” albo w bgp.tools: czy dla pary prefiks + origin AS istnieje ROA i status jest **Valid**? (szczegóły — lekcja 17).
6. **Połącz z traceroute.** \`mtr -z 8.8.8.8\` (lub \`traceroute -A\`) pokazuje numer AS przy każdym skoku — porównaj kolejne AS-y z AS_PATH z looking glass. Zwróć uwagę: traceroute pokazuje ruch **w jedną stronę**, odpowiedź może wracać inną drogą (routing asymetryczny).
7. **Zapisz wnioski**: prefiks, origin AS, liczba widocznych ścieżek, typowa długość AS_PATH, czy jest anycast (ten sam prefiks z wielu lokalizacji — np. różne „najbliższe” węzły w traceroute z różnych krajów), status RPKI.

Dla ćwiczenia „na żywo” uruchom lab: dwa kontenery z FRR (\`frrouting/frr\`) w jednej sieci Dockera, konfiguracja z bloku wyżej z AS 64500 i 64510 — obserwuj, jak sesja przechodzi przez stany **Idle → Connect/Active → OpenSent → OpenConfirm → Established** (\`show bgp summary\`, \`debug bgp neighbor-events\`).` },

  { type: 'NOTE', heading: 'eBGP vs iBGP, zbieżność i dystans administracyjny', body:
`- **eBGP** (różne AS) — domyślnie sąsiad musi być bezpośrednio podłączony (TTL 1), next hop zmienia się na własny adres, AS_PATH jest wydłużana. **Dystans administracyjny 20** — wygrywa z OSPF (110).
- **iBGP** (ten sam AS) — rozprowadza trasy z Internetu między routerami brzegowymi i rdzeniem. AS_PATH się nie zmienia, więc ochronę przed pętlą zapewnia zasada **„trasy z iBGP nie przekazuje się innym sąsiadom iBGP”** → potrzebna **pełna siatka (full mesh)** sesji albo **route reflectors**. Next hop domyślnie się **nie** zmienia (stąd \`next-hop-self\` na routerze brzegowym). **AD 200** — przegrywa z każdym IGP.
- **IGP dalej jest potrzebny**: BGP niesie prefiksy Internetu, a OSPF/IS-IS mówi, jak dojść do next hopów i adresów loopback routerów (lekcja 14).
- **Timery**: KEEPALIVE co 60 s, **hold time 180 s** (Cisco, profil „traditional” FRR); profil „datacenter” FRR: 3/9 s. Wykrycie awarii po 3 minutach to wieczność — w praktyce stosuje się **BFD** (detekcja w milisekundach) albo zanik łącza fizycznego.
- **Zbieżność BGP jest wolna** — globalna tablica to ok. **1 mln prefiksów IPv4 i ponad 200 tys. IPv6**; przeliczenie i propagacja zmian w Internecie trwają od sekund do minut. W tym czasie ruch może krążyć lub ginąć — dla aplikacji Java wygląda to jak seria timeoutów do jednego regionu.
- **Typowy brzeg firmy nie potrzebuje pełnej tablicy** — wystarczy trasa domyślna od każdego operatora albo „default + trasy klientów operatora”.
- **Bezpieczeństwo sesji**: hasło TCP-MD5 (RFC 2385) lub nowsze **TCP-AO** (RFC 5925), **GTSM / ttl-security** (RFC 5082: przyjmuj tylko pakiety z TTL 255 — sesji nie da się „zaatakować” z daleka), **maximum-prefix**, filtry prefiksów, ACL na port 179 od nieznanych źródeł.` },

  { type: 'CODE_PRACTICAL', heading: 'Proces wyboru najlepszej ścieżki — zaimplementowany w Javie', ...img('ns03-16-bestpath.svg', 'Kolejność wyboru najlepszej ścieżki BGP: weight, LOCAL_PREF, trasa lokalna, długość AS_PATH, ORIGIN, MED przy tym samym sąsiednim AS, eBGP przed iBGP, metryka IGP do next hop, najniższy Router ID. LOCAL_PREF steruje ruchem wychodzącym, AS_PATH prepending i MED — przychodzącym.'),
    body:
`Router porównuje ścieżki do **tego samego prefiksu** kryterium po kryterium — **pierwsza różnica rozstrzyga**. Poniższy program (przetestowany na JDK 25) implementuje uproszczoną kolejność FRR/Cisco bez weight. Zwróć uwagę na **MED**: porównuje się go tylko między ścieżkami od tego samego sąsiedniego AS, więc nie da się go wyrazić jako zwykłego \`Comparator\` — jest osobnym etapem filtrowania. Uruchom: \`java BgpBestPath.java\`.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Gdzie spotkasz BGP jako developer i jako obrońca', ...img('ns03-16-anycast.svg', 'Porównanie: anycast — ten sam prefiks ogłaszany z wielu lokalizacji kieruje użytkowników do najbliższej kopii; hijack — ogłoszenie bardziej szczegółowych prefiksów /25 przejmuje ruch do /24 właściciela dzięki zasadzie najdłuższego prefiksu. Obrona: RPKI, filtrowanie, monitoring.'),
    body:
`**Jako Java developer:**
- **Kubernetes**: Calico ogłasza przez BGP podsieci podów do routerów centrum danych; **MetalLB w trybie BGP** ogłasza adresy Service typu LoadBalancer (każdy węzeł to sąsiad BGP, ruch rozkłada ECMP).
- **Chmura hybrydowa**: AWS Direct Connect, Site-to-Site VPN z dynamicznym routingiem, Transit Gateway, Azure ExpressRoute, GCP Cloud Router — wszystkie wymieniają trasy przez BGP (często z prywatnym ASN, np. 64512 po stronie AWS). Gdy „nagle nie ma połączenia z on-prem”, pierwsze pytanie brzmi: czy sesja BGP jest Established i czy prefiksy są ogłaszane.
- **Anycast i CDN**: 1.1.1.1, 8.8.8.8, Cloudflare, Route 53 — jeden adres, wiele lokalizacji. Zmiana trasy BGP w trakcie długiego połączenia TCP/WebSocket może przenieść je do innej lokalizacji (RST) — przewiduj reconnect.
- **Opóźnienia i koszty**: inna ścieżka AS = inny RTT i czasem inny koszt transferu (egress). Pomiary latencji z różnych regionów czytaj razem z AS_PATH.
- **Awarie**: wycofanie tras (Facebook 2021, wiele awarii chmur) wygląda w aplikacji jak \`UnknownHostException\` (DNS niedostępny) albo \`connect timed out\` do całego regionu.

**Jako obrońca (blue team):**
- Monitorowanie własnych prefiksów: alerty o nowym origin AS lub bardziej szczegółowym prefiksie (bgp.tools, Cloudflare Radar Route Leak Detection, BGPalerter od NTT, RIPE RIS Live).
- ROA w RPKI dla prefiksów firmy (u RIR), wymaganie ROV i filtrów od operatorów; MANRS jako zbiór dobrych praktyk.
- Hardening routerów brzegowych: filtry in/out, max-prefix, GTSM, uwierzytelnianie sesji, logowanie zmian stanu sesji do SIEM.
- **Blackholing (RTBH)**: przy DDoS ogłoszenie atakowanego /32 z community BLACKHOLE (65535:666, RFC 7999) — operator porzuca ruch przed Twoim łączem (kosztem niedostępności tego adresu).` },

  { type: 'PITFALL', heading: 'Częste błędy i nieporozumienia', body:
`- **„BGP wybiera najszybszą ścieżkę”** — nie. Wybiera wg polityk i długości AS_PATH; o opóźnieniu nic nie wie.
- **„Krótsza AS_PATH zawsze wygra”** — tylko przy równym LOCAL_PREF (i weight). Prepending nie przekona sąsiada, który ustawił sobie LOCAL_PREF.
- **Zapominanie o longest prefix match** — wybór najlepszej ścieżki BGP dotyczy ścieżek do **tego samego** prefiksu. Bardziej szczegółowy prefiks (np. /25 przy /24) wygrywa w tablicy routingu niezależnie od atrybutów — na tym polega hijack i… celowe sterowanie ruchem.
- **Ogłaszanie wszystkiego wszystkim** — brak filtra out u klienta z dwoma operatorami = **route leak**: Twój AS staje się tranzytem między operatorami (incydenty typu Verizon/DQE 2019).
- **Prefiks w \`network\` bez trasy w tablicy routingu** — BGP go nie ogłosi (potrzebna trasa, np. statyczna do Null0 dla agregatu).
- **Zbyt długie prefiksy** — /25–/32 zwykle są odrzucane przez operatorów; najmniejsza ogłaszana jednostka w IPv4 to /24.
- **iBGP bez next-hop-self i bez IGP** — trasy są widoczne, ale „niedostępne” (next hop nieosiągalny).
- **Hold time 180 s bez BFD** — trzy minuty czarnej dziury po awarii, której nie wykrywa łącze fizyczne.
- **MED porównywany między różnymi operatorami** — domyślnie tylko dla tego samego sąsiedniego AS; \`always-compare-med\` zmienia to i bywa źródłem niespodzianek.
- **Traceroute jako dowód ścieżki powrotnej** — routing w Internecie jest często **asymetryczny**.` },

  { type: 'CODE_WRONG', heading: 'Źle: multihoming bez filtrów i zabezpieczeń', body:
`Typowy „działa, więc zostawiamy” — sesje do dwóch operatorów bez polityk. Firma przekazuje trasy od jednego operatora drugiemu i staje się tranzytem dla obcego ruchu.`,
    code:
`router bgp 64500
 neighbor 198.51.100.1 remote-as 64510
 neighbor 203.0.113.1  remote-as 64511
 address-family ipv4 unicast
  redistribute connected               ! ogłasza WSZYSTKIE sieci podłączone (także prywatne, zarządzania)
  redistribute static
  neighbor 198.51.100.1 activate       ! brak route-map out → trasy od AS 64511 idą do AS 64510 (route leak)
  neighbor 203.0.113.1  activate       ! brak route-map in  → przyjmujemy każdy prefiks, także fałszywy
  ! brak maximum-prefix                → pełna tablica (1 mln tras) może wyczerpać pamięć routera
  ! brak password / ttl-security       → sesja podatna na reset spoofowanym TCP RST
  ! brak RPKI                          → hijack przyjmowany bez zastrzeżeń
 exit-address-family` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: ogłaszam tylko swoje, przyjmuję z kontrolą, chronię sesję', body:
`Zasada: **out** — tylko własne prefiksy (prefix-list + filtr AS_PATH „pochodzące ode mnie”), **in** — odrzucaj bogony, zbyt długie prefiksy, własne prefiksy wracające z zewnątrz i nieważne RPKI; sesje z hasłem, GTSM i limitem prefiksów; zmiany stanu do SIEM.`,
    code:
`! Komentarze na końcu wierszy usuń przed wklejeniem, router przyjmuje je tylko w osobnym wierszu:
! sed -E 's/[[:space:]]+!.*//' plik.conf
router bgp 64500
 bgp router-id 192.0.2.1
 neighbor 198.51.100.1 remote-as 64510
 neighbor 198.51.100.1 password <sekret>
 neighbor 198.51.100.1 ttl-security hops 1            ! GTSM (RFC 5082)
 neighbor 198.51.100.1 bfd                            ! szybka detekcja awarii
 address-family ipv4 unicast
  network 192.0.2.0/24
  neighbor 198.51.100.1 route-map OD-ISP in
  neighbor 198.51.100.1 route-map DO-ISP out
  neighbor 198.51.100.1 maximum-prefix 1100000 90 restart 30
 exit-address-family
!
bgp as-path access-list TYLKO-MOJE seq 5 permit ^$    ! pusta AS_PATH = trasy pochodzące z mojego AS
ip prefix-list NASZE seq 10 permit 192.0.2.0/24
ip prefix-list ZLE   seq 10 permit 192.0.2.0/24 le 32 ! moje prefiksy wracające z zewnątrz
ip prefix-list ZLE   seq 20 permit 10.0.0.0/8 le 32   ! bogony (RFC 1918, 100.64/10, 127/8 …)
ip prefix-list ZLE   seq 30 permit 0.0.0.0/0 ge 25    ! dłuższe niż /24
!
route-map DO-ISP permit 10
 match ip address prefix-list NASZE
 match as-path TYLKO-MOJE
route-map OD-ISP deny 5
 match rpki invalid                                   ! ROV (wymaga rpki cache — lekcja 17)
route-map OD-ISP deny 10
 match ip address prefix-list ZLE
route-map OD-ISP permit 20
 set local-preference 200
!
log syslog informational                              ! "%ADJCHANGE" / "neighbor Down" → SIEM` },

  { type: 'WHEN_TO_USE', heading: 'Statyczny, OSPF czy BGP?', body:
`- **Routing statyczny** — mała sieć, jedno wyjście do Internetu, trasa do VPN z jednym tunelem, „ostatnia deska ratunku” (floating static z wyższym AD). Zero narzutu, ale ręczna obsługa awarii.
- **OSPF / IS-IS (IGP)** — wewnątrz organizacji z wieloma routerami i redundantnymi łączami: szybka zbieżność, najkrótsza ścieżka, mało polityk. Lekcja 14.
- **eBGP** — gdy łączysz się z **innym AS**: multihoming do kilku operatorów z własną pulą adresów (PI/PA) i ASN, połączenia z chmurą (Direct Connect, ExpressRoute, VPN z dynamicznym routingiem), peering w IXP, anycast własnej usługi.
- **BGP wewnątrz centrum danych** — fabryki leaf-spine (RFC 7938: eBGP między warstwami, każdy przełącznik własny prywatny ASN), Kubernetes (Calico, MetalLB, Cilium) — BGP skaluje się do ogromnej liczby tras i daje precyzyjne polityki.
- **Nie potrzebujesz BGP**, jeśli masz jednego operatora i adresy od niego (PA) — operator ogłasza je w swoim agregacie, Tobie wystarczy trasa domyślna.
- **Dla aplikacji**: zamiast liczyć na szybkość zbieżności BGP, projektuj odporność wyżej — wiele regionów, DNS/GSLB z health checkami, krótkie timeouty i retry.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- **Statyczny** routing = ręcznie, **dynamiczny** = protokół. **IGP** (OSPF, IS-IS) działa wewnątrz organizacji, **EGP** (BGP) między **systemami autonomicznymi**.
- BGP to protokół **path vector** na **TCP 179**; sąsiedzi konfigurowani ręcznie; stany sesji Idle → Connect/Active → OpenSent → OpenConfirm → **Established**.
- **AS_PATH** = lista AS-ów, przez które przeszło ogłoszenie; ostatni to **origin AS**; własny numer w AS_PATH = **pętla, odrzuć**.
- **Wybór najlepszej ścieżki**: (weight) → **LOCAL_PREF** (wyższy) → trasa lokalna → **krótsza AS_PATH** → ORIGIN (IGP < EGP < ?) → **MED** (niższy, ten sam sąsiedni AS) → eBGP przed iBGP → niższa metryka IGP → niższy Router ID.
- Ruch **wychodzący** sterujesz LOCAL_PREF, **przychodzący** — prepending, MED, communities, bardziej szczegółowymi prefiksami.
- **AD**: eBGP 20, iBGP 200. iBGP wymaga full mesh lub route reflectorów i działającego IGP.
- **Longest prefix match** działa przed atrybutami BGP — podstawa **anycastu**, sterowania ruchem i **hijacków**.
- Obrona: filtry in/out, max-prefix, GTSM i uwierzytelnianie sesji, **RPKI/ROV**, monitoring własnych prefiksów (lekcja 17).
- Dla developera: BGP siedzi w Kubernetes (Calico, MetalLB), w łączach do chmury i w każdym CDN; awaria BGP wygląda w Javie jak \`UnknownHostException\` i timeouty — odporność buduj na poziomie aplikacji i wielu regionów.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();

for (const s of SCENARIOS) {
  ex(`${s.label}. Ścieżki: ${s.paths.map(describe).join('; ')}. Którą ścieżkę wybierze router i które kryterium rozstrzyga?`,
    'Porównuj kryteria po kolei: weight, LOCAL_PREF, lokalna, długość AS_PATH, ORIGIN, MED (ten sam sąsiedni AS), eBGP/iBGP, IGP, Router ID.',
    `Wygrywa: ${s.winner}. Rozstrzyga kryterium: ${s.decidedBy}.`);
}

for (const [asPath, me] of [[[3356, 64500, 15169], 64500], [[1299, 174, 16509], 64500]]) {
  ex(`Router w AS ${me} otrzymuje ogłoszenie z AS_PATH „${asPath.join(' ')}”. Czy je przyjmie? Jaki jest origin AS?`, 'Własny numer w AS_PATH = pętla.',
    `${hasLoop(asPath, me) ? `Odrzuci — AS_PATH zawiera ${me} (pętla).` : 'Przyjmie — brak własnego numeru w AS_PATH.'} Origin AS: ${asPath[asPath.length - 1]} (ostatni na liście).`);
}

const hij = [['203.0.113.0/24', 'AS 64500 (właściciel)'], ['203.0.113.0/25', 'AS 64666 (hijack)'], ['203.0.113.128/25', 'AS 64666 (hijack)'], ['0.0.0.0/0', 'trasa domyślna']];
for (const dst of ['203.0.113.10', '203.0.113.200']) {
  const w = lpm(hij, dst);
  ex(`W tablicy są trasy: ${hij.map(([p, a]) => `${p} → ${a}`).join(', ')}. Dokąd trafi pakiet do ${dst} i dlaczego atrybuty BGP nie mają tu znaczenia?`, 'Longest prefix match przed wyborem ścieżki.',
    `Do ${w[1]} — najdłuższy pasujący prefiks to ${w[0]}. Wybór najlepszej ścieżki BGP porównuje tylko ścieżki do tego samego prefiksu; /25 i /24 to różne wpisy, a w tablicy routingu wygrywa dłuższy prefiks.`);
}

const more = [
  ['Wykonaj zadanie z planu: w looking glass (RouteViews, RIPE RIS lub bgp.tools) prześledź prefiks, pod którym działa wybrany serwis dużego dostawcy chmury. Zapisz prefiks, origin AS, przykładowe AS_PATH, liczbę ścieżek i status RPKI.', 'dig → whois.cymru.com / bgp.tools → show ip bgp <prefiks> na route-views.', 'Przykład dla 8.8.8.8: najdłuższy prefiks 8.8.8.0/24, origin AS 15169 (Google). Na route-views widać kilkadziesiąt ścieżek, zwykle o długości 2–3 AS (np. „3356 15169”, „6939 15169”, „1299 15169”) — Google peeruje bezpośrednio z większością dużych sieci. Ten sam prefiks jest ogłaszany z wielu lokalizacji (anycast) — traceroute z różnych krajów kończy się w różnych miastach. RPKI: istnieje ROA dla AS 15169, status Valid. Wnioski dla aplikacji: krótka ścieżka AS = zwykle niski RTT; awaria jednej lokalizacji anycast jest maskowana przez BGP.'],
  ['Porównaj routing statyczny, OSPF i BGP pod względem: kto wylicza trasy, reakcji na awarię, skalowalności i zastosowania.', 'Ręcznie, link state, path vector.', 'Statyczny: administrator, brak reakcji na awarię (bez IP SLA/floating static), skala — kilka tras, zastosowanie — małe sieci, trasa domyślna. OSPF: każdy router liczy SPF z mapy topologii (link state), zbieżność w sekundach lub poniżej, skala — setki/tysiące routerów w jednej organizacji (obszary), metryka koszt łącza. BGP: path vector, decyzje wg polityk i AS_PATH, wolna zbieżność (sekundy–minuty, hold 180 s bez BFD), skala — cały Internet (ok. 1 mln prefiksów IPv4), zastosowanie — między organizacjami, multihoming, chmura, DC fabric.'],
  ['Opisz stany sesji BGP i podaj, co najczęściej oznacza sesja „utknięta” w stanie Active.', 'Idle, Connect, Active, OpenSent, OpenConfirm, Established.', 'Idle (czeka na start) → Connect (próba zestawienia TCP 179) → Active (próba nieudana, ponawia i nasłuchuje) → OpenSent (wysłano OPEN) → OpenConfirm (odebrano OPEN, czeka na KEEPALIVE) → Established (wymiana UPDATE). Utknięcie w Active = TCP 179 się nie zestawia: zły adres sąsiada, brak trasy do niego, firewall/ACL blokujący 179, druga strona nie ma skonfigurowanej sesji, multihop eBGP bez ebgp-multihop/ttl-security. Wiadomość NOTIFICATION w logu (np. bad peer AS, hold timer expired) wskazuje błąd po zestawieniu TCP.'],
  ['Wyjaśnij, czym jest route leak, i opisz incydent, w którym mała sieć stała się tranzytem dla dużej części Internetu. Jakie filtry by temu zapobiegły?', 'Klient przekazuje trasy dostawcy innemu dostawcy.', 'Route leak: AS ogłasza trasy dalej, niż wynika z relacji biznesowych — typowo klient z dwoma dostawcami przekazuje trasy od jednego drugiemu, a ten (bez filtrów na kliencie) propaguje je do Internetu. W czerwcu 2019 firma-klient dwóch operatorów przekazała Verizonowi bardziej szczegółowe trasy otrzymane od drugiego dostawcy (wygenerowane u niego przez optymalizator BGP), a Verizon bez filtrów rozpropagował je dalej — ruch do dużych serwisów (m.in. Cloudflare) przeszedł przez małą sieć i utonął. Zapobieganie: filtr out u klienta (tylko własne prefiksy, AS_PATH ^$), filtry prefiksów i max-prefix u dostawcy na sesji klienta (z IRR/RPKI), RFC 8212 (domyślne odrzucanie bez polityki), w przyszłości ASPA i role BGP (RFC 9234, atrybut OTC).'],
  ['Twoja aplikacja w AWS eu-central-1 łączy się z bazą on-prem przez Site-to-Site VPN z BGP. Po pracach w serwerowni połączenia od rana kończą się „connect timed out”. Jak zdiagnozujesz problem od strony BGP?', 'Stan sesji, ogłaszane i odbierane prefiksy, tablice routingu VPC.', 'Sprawdź w konsoli AWS status tunelu i BGP (UP/DOWN, liczba odebranych tras). Po stronie on-prem: show bgp summary (Established?), advertised-routes do AWS — czy prefiks podsieci bazy jest nadal ogłaszany (np. zniknęła trasa w tablicy, którą eksportował network, zmieniona route-map lub prefix-list), received-routes od AWS (CIDR VPC). W VPC: tablica routingu podsieci aplikacji — czy ma propagowaną trasę do sieci on-prem przez VGW/TGW (route propagation). Typowe przyczyny: przeniesiona podsieć bez aktualizacji prefix-listy, za długi prefiks, przekroczony limit tras na sesji VPN (AWS: 100 tras), wygaśnięcie hold timera przez firewall blokujący 179 w tunelu.'],
  ['Dlaczego iBGP wymaga pełnej siatki lub route reflectorów? Policz liczbę sesji iBGP w pełnej siatce dla 10 i 50 routerów.', 'Zasada split horizon iBGP; n(n−1)/2.', `iBGP nie zmienia AS_PATH, więc nie wykryje pętli — dlatego trasy z iBGP nie przekazuje się innym sąsiadom iBGP. Każdy router musi więc mieć sesję z każdym: n(n−1)/2 sesji — dla 10 routerów ${10 * 9 / 2}, dla 50 routerów ${50 * 49 / 2}. Route reflector (RFC 4456) może odbijać trasy do klientów (z atrybutami ORIGINATOR_ID i CLUSTER_LIST chroniącymi przed pętlą) — wtedy każdy klient potrzebuje tylko sesji do 1–2 reflektorów.`],
  ['Jak działa anycast przez BGP i dlaczego jest skuteczny przeciw DDoS? Jaką pułapkę stanowi dla długich połączeń TCP?', 'Ten sam prefiks z wielu lokalizacji.', 'Ten sam prefiks (np. 1.1.1.0/24) ogłaszany jest z wielu lokalizacji tym samym origin AS; każda sieć wybiera najlepszą ścieżkę wg BGP, więc użytkownicy trafiają do różnych, zwykle bliskich węzłów. DDoS z botnetu rozkłada się na wszystkie lokalizacje — żadna nie przyjmuje całości, a lokalizację przeciążoną można wycofać. Pułapka: zmiana tras BGP w trakcie długiego połączenia TCP (WebSocket, gRPC stream) może skierować pakiety do innego węzła, który nie zna połączenia i odpowie RST — klient musi umieć się ponownie połączyć. Dlatego anycast jest naturalny dla UDP/DNS i krótkich połączeń HTTP.'],
  ['Opisz, co się stało w awarii Facebooka 4 października 2021 od strony BGP i DNS, i jakie wnioski płyną dla projektowania systemów.', 'Wycofane trasy do serwerów DNS.', 'Polecenie wykonane podczas prac utrzymaniowych odcięło szkieletową sieć łączącą centra danych. Serwery DNS Facebooka, które przy utracie łączności z DC same wycofują swoje ogłoszenia BGP (by nie kierować ruchu do niezdrowej lokalizacji), zrobiły to jednocześnie — prefiksy z autorytatywnymi DNS zniknęły z Internetu. Resolvery na świecie zwracały SERVFAIL, aplikacje — UnknownHostException; wewnętrzne narzędzia i dostęp fizyczny też zależały od tej samej sieci, więc naprawa trwała ok. 6 godzin. Wnioski: automaty samoleczące potrzebują bezpiecznika „nie wycofuj wszystkiego naraz”, narzędzia awaryjne i dostęp out-of-band nie mogą zależeć od produkcji, DNS warto mieć u więcej niż jednego dostawcy/w niezależnej sieci.'],
  ['Policz, ile prefiksów /24 można ogłosić z bloku /20 i dlaczego firma czasem ogłasza zarówno agregat /20, jak i wybrane /24.', '2^(24−20).', `Blok /20 zawiera ${2 ** (24 - 20)} prefiksów /24. Agregat /20 zapewnia osiągalność całości (i mniejszy wpływ na globalną tablicę), a bardziej szczegółowe /24 pozwalają sterować ruchem (np. /24 dla usług w regionie A ogłaszane tylko przez łącze A — longest prefix match ściągnie ruch tam) oraz utrudniają hijack — ktoś ogłaszający cały /20 lub jego część /21–/23 przegra z Twoimi /24. Koszt: więcej wpisów w tablicy Internetu, dlatego dłuższe niż /24 są odrzucane.`],
  ['Napisz w Javie metodę hasLoop(List<Integer> asPath, int myAs) i prepend(List<Integer> asPath, int as, int times), a potem pokaż wynik dla AS_PATH [64510, 3356] i prependingu 3 razy AS 64500.', 'List.contains, Collections.nCopies.', `static boolean hasLoop(List<Integer> p, int me) { return p.contains(me); }\nstatic List<Integer> prepend(List<Integer> p, int as, int n) { var r = new ArrayList<Integer>(Collections.nCopies(n, as)); r.addAll(p); return r; }\nprepend([64510, 3356], 64500, 3) = [${prepend([64510, 3356], 64500, 3).join(', ')}]; hasLoop([64510, 3356], 64500) = ${hasLoop([64510, 3356], 64500)}.`],
  ['Jak skonfigurujesz monitoring prefiksów firmy, aby wykryć hijack lub nieplanowane wycofanie? Co powinien zawierać alert do SOC?', 'BGPalerter, RIS Live, bgp.tools, Cloudflare Radar.', 'Narzędzie (np. BGPalerter z danymi RIPE RIS Live, alerty bgp.tools/Cloudflare Radar) z listą prefiksów firmy, dozwolonymi origin AS i oczekiwanymi długościami. Wykrywane zdarzenia: nowy origin AS (hijack/błąd), bardziej szczegółowy prefiks (sub-prefix hijack), zmiana upstreamów, wycofanie prefiksu (widoczność spada poniżej progu), status RPKI Invalid. Alert do SOC: prefiks, obserwowany origin AS i AS_PATH, liczba kolektorów, które to widzą, czas pierwszej obserwacji, oczekiwany stan, sugerowane działanie (kontakt z NOC operatora, ogłoszenie bardziej szczegółowych prefiksów, eskalacja). Zdarzenia sesji z routerów (ADJCHANGE) — do SIEM.'],
  ['Dlaczego LOCAL_PREF steruje ruchem wychodzącym, a prepending i MED — przychodzącym? Podaj przykład dla firmy z łączem głównym i zapasowym.', 'Kto podejmuje decyzję.', 'LOCAL_PREF jest atrybutem wewnątrz Twojego AS — wpływa na wybór ścieżki przez Twoje routery, czyli na to, którędy ruch WYCHODZI (np. trasy od operatora głównego LOCAL_PREF 200, od zapasowego 100). Ruchem PRZYCHODZĄCYM decydują routery innych AS-ów — możesz je tylko „przekonać”: prepending wydłuża AS_PATH ogłoszeń przez zapas, MED podpowiada sąsiadowi z kilkoma łączami, którego użyć, community operatora (np. „ustaw u siebie LOCAL_PREF 50”) przekazuje prośbę, a bardziej szczegółowy prefiks przez łącze główne wygrywa zawsze (LPM).'],
  ['Jakie zabezpieczenia sesji BGP wdrożysz na routerze brzegowym i przed czym każde chroni?', 'MD5/TCP-AO, GTSM, max-prefix, filtry, RPKI, ACL.', 'TCP-MD5 lub TCP-AO — przed wstrzyknięciem spoofowanych segmentów (np. RST zrywający sesję) i nieautoryzowanym sąsiadem. GTSM/ttl-security — odrzuca pakiety sesji z TTL < 254, więc atakujący spoza bezpośredniego łącza nie dotrze do procesu BGP. ACL na TCP 179 tylko od adresów sąsiadów. maximum-prefix — przed zalaniem tablicy (błąd sąsiada, pełna tablica zamiast default). Filtry prefiksów i AS_PATH in/out — przed route leak i przyjmowaniem bogonów/własnych prefiksów. RPKI ROV — przed hijackiem origin. BFD — szybkie wykrycie awarii. Logowanie zmian sesji do SIEM.'],
  ['Wyjaśnij, czym są BGP communities, i podaj trzy przykłady ich użycia (w tym jedno defensywne).', 'Etykiety 32-bitowe ASN:wartość, well-known.', 'Community to etykieta dołączona do trasy (standardowa 32-bit zapisywana ASN:wartość, RFC 1997; large community 3×32 bity, RFC 8092 — dla 4-bajtowych ASN). Pozwala przekazać intencję polityki zamiast konfigurować ją ręcznie u sąsiada. Przykłady: well-known NO_EXPORT (nie ogłaszaj poza swój AS/konfederację); community operatora „prepend 2× do peerów w DE” lub „ustaw LOCAL_PREF 50” (sterowanie ruchem przychodzącym); BLACKHOLE 65535:666 (RFC 7999) — defensywnie przy DDoS: ogłaszasz atakowany /32 z tym community, operator porzuca ruch do niego na swoim brzegu (RTBH), chroniąc Twoje łącze i resztę adresów.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
