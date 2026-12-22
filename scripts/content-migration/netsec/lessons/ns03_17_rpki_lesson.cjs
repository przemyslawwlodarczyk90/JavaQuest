// Generuje lekcje _ns_03_ip_i_routing/17_RoutingSecurityRpkiAndBgpIncidents.json.
// Uzycie: node scripts/content-migration/netsec/lessons/ns03_17_rpki_lesson.cjs src/main/resources/content/_ns_03_ip_i_routing/17_RoutingSecurityRpkiAndBgpIncidents.json
// Kod Javy (RovValidator) jest w ns03_17_RovValidator.java.txt — przetestowany na JDK 25 (wyniki zgodne z modelem JS).
const fs = require('fs');
const path = require('path');
const { exerciseBuilder, writeLesson } = require('./lib.cjs');
const { SCEN } = require('./ns03_17_rpki_scenarios.cjs');
const buildQuiz = require('./ns03_17_rpki_quiz.cjs');

const img = (file, alt) => ({ image: 'netsec/' + file, imageAlt: alt });
const JAVA = fs.readFileSync(path.join(__dirname, 'ns03_17_RovValidator.java.txt'), 'utf8').trim();
const pick = (...ids) => SCEN.filter((s) => ids.includes(s.id));

// ---------- TEORIA ----------
const theory = [
  { type: 'INTRO', heading: 'Internet działa na zaufaniu — i dlatego bywa porywany', ...img('ns03-17-authorization.svg', 'Łańcuch RPKI: kotwica zaufania RIR podpisuje certyfikat zasobów firmy, ten podpisuje ROA z prefiksem, maxLength i ASN; obiekty są w repozytorium, walidator pobiera je, sprawdza podpisy i tworzy VRP, które router otrzymuje protokołem RTR i używa do walidacji pochodzenia tras.'),
    body:
`W lekcji 16 widziałeś, że BGP przyjmuje ogłoszenie „przeze mnie dojdziesz do 192.0.2.0/24” na słowo honoru. Pierwotny protokół nie ma żadnego mechanizmu, który sprawdziłby, czy ogłaszający **ma prawo** do prefiksu. Skutki znasz z nagłówków:
- **2008 — YouTube**: operator z Pakistanu, wykonując krajową blokadę, ogłosił bardziej szczegółowy prefiks YouTube'a (/24 z jego /22); ogłoszenie wyciekło do świata i przez ok. 2 godziny YouTube był niedostępny globalnie.
- **2018 — Amazon Route 53**: przejęte na ok. 2 godziny prefiksy serwerów DNS Amazona; fałszywy DNS kierował użytkowników portfela kryptowalut na podstawioną stronę — skradziono kryptowaluty.
- **2019 — route leak przez Verizon**: trasy wygenerowane przez optymalizator BGP przeciekły przez małą firmę do dużego operatora; ruch do Cloudflare, AWS i innych utknął w małej sieci.
- **2020 — Rostelecom**: tysiące prefiksów m.in. Akamai, Cloudflare, AWS ogłoszonych z niewłaściwego AS.
- **2022 — KlaySwap**: przejęcie prefiksu serwerów, z których serwowano popularną bibliotekę JavaScript (SDK) — podmieniony skrypt kradł kryptowaluty użytkowników.
- **2024 — 1.1.1.1**: ogłoszenie 1.1.1.1/32 z obcego AS i przeciek 1.1.1.0/24; sieci stosujące walidację RPKI odrzuciły fałszywą trasę, inne nie.
- **2021 — Facebook** to przypomnienie, że największą awarię potrafi wywołać **własny** błąd (lekcja 16), a nie atak.

Odpowiedzią jest **RPKI (Resource Public Key Infrastructure)**: kryptograficzny rejestr „kto ma prawo ogłaszać jaki prefiks”, i **ROV (Route Origin Validation, RFC 6811)**, czyli odrzucanie tras, które tę deklarację łamią. W tej lekcji: łańcuch RPKI, ROA i maxLength, algorytm ROV (zaimplementujesz go w Javie), konfiguracja walidatora i routera, granice ROV (forged origin, route leaks, ASPA), MANRS, filtrowanie i ochrona sesji (TCP-AO), monitoring jako kontrola wykrywająca oraz **zadanie z planu**: status RPKI prefiksów dostawcy w RIPEstat i skutki nieważnej ROA. Cele: Security+ SY0-701/801 (zagrożenia infrastruktury, kontrole wykrywające i prewencyjne), Network+ (bezpieczeństwo routingu), CCNA (koncepcje bezpieczeństwa sieci).` },

  { type: 'DEFINITION', heading: 'Słownik bezpieczeństwa routingu', body:
`- **RPKI** — PKI dla zasobów internetowych: certyfikaty X.509 poświadczają, że posiadacz kontroluje dane bloki adresów i numery AS (architektura: RFC 6480).
- **Trust Anchor (TA)** — korzeń zaufania; jest ich pięć — po jednym na każdy **RIR**: RIPE NCC (Europa), ARIN, APNIC, LACNIC, AFRINIC.
- **ROA (Route Origin Authorization)** — podpisany obiekt: „prefiks P może być ogłaszany przez AS X, do długości maxLength” (RFC 6482, zaktualizowany przez RFC 9582).
- **maxLength** — najdłuższy prefiks, jaki wolno ogłosić z tej ROA. Brak = długość prefiksu ROA. RFC 9319 zaleca **unikać luźnego maxLength** — każdy dozwolony, a nieogłaszany sub-prefiks to furtka dla forged-origin hijacku.
- **ROA AS0** — ROA z ASN 0 oznacza „tej przestrzeni nikt nie powinien ogłaszać” (np. nieużywane bloki); każda trasa w tym zakresie jest Invalid.
- **Walidator / Relying Party (RP)** — oprogramowanie, które pobiera obiekty z repozytoriów (rsync, RRDP), sprawdza podpisy, manifesty i CRL i tworzy listę **VRP**: Routinator, rpki-client, FORT.
- **VRP (Validated ROA Payload)** — zweryfikowana krotka (prefiks, maxLength, ASN), której używa router.
- **RTR (RPKI-to-Router, RFC 8210)** — prosty protokół, którym walidator przekazuje VRP do routerów (port IANA 323; Routinator domyślnie 3323).
- **ROV (Route Origin Validation, RFC 6811)** — klasyfikacja każdej trasy jako **Valid**, **Invalid** albo **NotFound**.
- **Origin AS** — ostatni AS w AS_PATH (właściciel). **Nie mylić** z atrybutem ORIGIN (IGP/EGP/INCOMPLETE).
- **Hijack** — ogłoszenie cudzego prefiksu; **sub-prefix hijack** — bardziej szczegółowego; **forged-origin hijack** — z doklejonym prawdziwym AS na końcu AS_PATH, żeby oszukać ROV.
- **Route leak (RFC 7908)** — propagacja trasy wbrew relacjom (klient przekazuje trasy dostawcy innemu dostawcy).
- **ASPA (Autonomous System Provider Authorization)** — nowszy obiekt RPKI: „moimi dostawcami są AS Y i Z”; pozwala wykrywać route leaks i część forged-origin. **BGPsec (RFC 8205)** — podpisywanie całej ścieżki; praktycznie niewdrożony.
- **IRR** (RIPE DB, RADB) — bazy obiektów route/as-set, z których operatorzy budują filtry prefiksów (np. narzędziem bgpq4); bez kryptografii, ale powszechne.
- **MANRS** — inicjatywa „Mutually Agreed Norms for Routing Security”: filtrowanie, anti-spoofing, koordynacja, walidacja globalna.
- **TCP-AO (RFC 5925)** — uwierzytelnianie segmentów sesji BGP, następca TCP-MD5.` },

  { type: 'ANALOGY', heading: 'Księga wieczysta dla adresów', body:
`Prefiks to działka, AS to właściciel, ogłoszenie BGP to tablica „tu buduje firma X”.
- Bez RPKI każdy może wbić na cudzej działce tablicę „to moje” — i kierowcy (routery) jej uwierzą. Jeśli wbije tablicę na **mniejszym** kawałku działki (sub-prefiks), kierowcy wybiorą jego, bo „bardziej szczegółowe” wygrywa.
- **RPKI** to **księga wieczysta**: notariusz (RIR, Trust Anchor) poświadcza, że działka należy do firmy X, a firma wystawia pełnomocnictwo (**ROA**): „na działce 192.0.2.0/24 może budować tylko wykonawca AS64496, a działkę wolno dzielić najwyżej do /24” (**maxLength**).
- **Walidator** to urzędnik, który co kilka minut przepisuje z ksiąg aktualną listę pełnomocnictw (**VRP**) i rozdaje ją policji drogowej (routerom).
- **ROV** to kontrola tablic: zgodna z księgą — **Valid**; działka jest w księdze, ale tablica się nie zgadza — **Invalid**; działki w księdze nie ma — **NotFound** (nie wiemy, więc nie karzemy).
- **Forged origin** to oszust, który pisze na tablicy „buduje oszust **dla** firmy X” — urzędnik patrzy tylko na ostatnie nazwisko i przepuszcza. Dlatego potrzebny jest kolejny rejestr: „firma X współpracuje wyłącznie z podwykonawcami Y i Z” (**ASPA**).
- **Route leak** to podwykonawca, który zaczyna kierować na działkę cały ruch miasta, choć nie ma do tego umowy — z księgą wszystko się zgadza, łamie umowę, nie własność.` },

  { type: 'VISUAL_EXAMPLE', heading: 'Algorytm ROV na przykładach', ...img('ns03-17-results.svg', 'Schemat walidacji pochodzenia trasy: jeśli żaden VRP nie obejmuje prefiksu — NotFound; jeśli obejmuje i któryś ma ten sam ASN różny od zera oraz maxLength nie mniejszy niż długość trasy — Valid; w przeciwnym razie Invalid.'),
    body:
`Dwa pytania w ustalonej kolejności: (1) czy jakikolwiek VRP **obejmuje** prefiks trasy — jeśli nie, **NotFound**; (2) czy któryś z obejmujących VRP **pasuje** — ten sam ASN (różny od 0) i długość trasy ≤ maxLength — jeśli tak, **Valid**, w przeciwnym razie **Invalid**. Wyniki poniżej policzył model z tej lekcji (ten sam algorytm co program w Javie):`,
    code: pick('01', '02', '03', '04', '05', '07', '09', '10', '14', '17', '23', '25').map((s) => `${s.setLabel.padEnd(0)}\n  trasa ${s.prefix.padEnd(20)} AS_PATH ${s.asPath.join(' ').padEnd(12)} → ${s.state.padEnd(8)} (${s.reason})`).join('\n') },

  { type: 'CODE_BASIC', heading: 'Walidator Routinator + ROV w FRR', body:
`Typowe wdrożenie u operatora lub w firmie z własnym AS: **dwa niezależne walidatory** (np. Routinator i rpki-client — różne implementacje chronią przed błędem jednej) i routery pobierające VRP przez RTR. Polityka zalecana dziś przez MANRS i większość operatorów: **odrzucaj Invalid**, Valid i NotFound przyjmuj normalnie. FRR musi mieć załadowany moduł rpki (bgpd uruchomiony z \`-M rpki\`).`,
    code:
`# Walidator w kontenerze (RTR na 3323, HTTP/metryki na 8323)
docker run -d --name routinator --restart unless-stopped -p 3323:3323 -p 8323:8323 nlnetlabs/routinator
# Pierwsze pobranie wszystkich repozytoriów trwa kilka minut, dopiero potem są wyniki
curl -s http://localhost:8323/api/v1/validity/AS13335/1.1.1.0/24              # jaki stan ma ta para?
curl -s http://localhost:8323/status | head                                  # świeżość danych, liczba VRP
curl -s http://localhost:8323/metrics | grep -i "vrps_total"                  # do Prometheusa → alert przy spadku

! FRR (bgpd z -M rpki). Komentarze na końcu wierszy usuń przed wklejeniem: sed -E 's/[[:space:]]+!.*//' plik.conf
rpki
 rpki cache tcp 192.0.2.53 3323 preference 1          ! walidator 1
 rpki cache tcp 192.0.2.54 3323 preference 2          ! walidator 2 (inna implementacja)
exit
!
route-map OD-OPERATORA deny 10
 match rpki invalid                                   ! ROV: Invalid odrzucamy
route-map OD-OPERATORA permit 20                      ! Valid i NotFound — dalej zwykła polityka
!
router bgp 64496
 neighbor 198.51.100.1 remote-as 64510
 address-family ipv4 unicast
  neighbor 198.51.100.1 route-map OD-OPERATORA in
 exit-address-family

# Weryfikacja
vtysh -c "show rpki cache-connection"                 # czy sesje RTR działają
vtysh -c "show rpki prefix-table" | head              # VRP otrzymane z walidatora
vtysh -c "show bgp ipv4 unicast 1.1.1.0/24"           # stan walidacji przy ścieżce` },

  { type: 'STEP_BY_STEP', heading: 'Zadanie z planu: status RPKI prefiksów dostawcy w RIPEstat', body:
`Wybierz dostawcę, z którego korzysta Twoja aplikacja (chmura, CDN, dostawca API płatności) i sprawdź, czy jego prefiksy są chronione.

1. **Ustal prefiksy i origin AS.** \`dig +short api.dostawca.example\` → adres; w RIPEstat (stat.ripe.net) wpisz adres — widget „Routing Status” pokaże ogłaszający prefiks i origin AS. Alternatywnie \`whois -h whois.cymru.com " -v <adres>"\`.
2. **Sprawdź walidację.** W RIPEstat widget „RPKI Validation” albo zapytanie API:
   \`curl -s "https://stat.ripe.net/data/rpki-validation/data.json?resource=AS13335&prefix=1.1.1.0/24" | jq .data.status\`
   Wynik: valid / invalid / unknown (= NotFound) oraz lista pasujących ROA z maxLength.
3. **Przejrzyj wszystkie prefiksy AS.** Widget „Announced Prefixes” + walidacja każdego (lub bgp.tools — kolumna RPKI). Zanotuj: ile prefiksów Valid, ile NotFound, czy są Invalid.
4. **Oceń maxLength.** Czy ROA mają minimalny maxLength (RFC 9319), czy np. /16 z maxLength /24 przy ogłaszanym tylko /16? Luźny maxLength = możliwy forged-origin sub-prefix hijack.
5. **Porównaj z lokalnym walidatorem.** \`routinator validate --asn <AS> --prefix <prefiks>\` — wynik powinien być ten sam (różnice = nieświeże dane).
6. **Opisz skutki nieważnej ROA** (część zadania z planu): jeśli właściciel opublikuje ROA z błędnym ASN lub za krótkim maxLength, jego **prawdziwe** ogłoszenia staną się Invalid. Sieci stosujące ROV (dziś większość dużych operatorów tranzytowych i chmur) odrzucą je — klienci z tych sieci stracą dostęp, choć „nic się nie zmieniło w BGP”. Częściowa niedostępność zależna od sieci klienta to typowy podpis tego błędu.
7. **Wniosek dla zespołu**: dostawcy z prefiksami NotFound są bardziej podatni na hijack — to argument w ocenie ryzyka dostawcy (vendor risk) i za stosowaniem TLS z weryfikacją certyfikatu wszędzie.` },

  { type: 'NOTE', heading: 'Granice ROV i co je uzupełnia', ...img('ns03-17-limits.svg', 'Tabela scenariuszy dla prefiksu 192.0.2.0/24 z ROA dla AS64496: hijack obcym origin AS i sub-prefix hijack są Invalid i zostaną odrzucone; zbyt szczegółowy prefiks tego samego AS też Invalid; forged origin z doklejonym prawdziwym AS i route leak są Valid i przechodzą — pomagają ASPA, role BGP i monitoring; błędna ROA właściciela unieważnia własne trasy.'),
    body:
`- **ROV sprawdza tylko parę (prefiks, origin AS)**. Atakujący, który dopisze prawdziwy AS na końcu ścieżki (**forged origin**), przejdzie — chyba że ogłasza dłuższy prefiks niż maxLength. Dlatego minimalny maxLength ma znaczenie.
- **Route leak** zwykle zachowuje prawdziwy origin → **Valid**. Pomagają: filtry na sesjach klientów (tylko ich prefiksy z IRR/RPKI), **peerlock** (nie przyjmuj od klientów tras z AS-ami wielkich operatorów w ścieżce), **role BGP i atrybut OTC (RFC 9234)**, **ASPA**.
- **NotFound nie znaczy „bezpieczne”** — tylko „brak deklaracji”. Ok. połowa przestrzeni nadal nie ma ROA (pokrycie stale rośnie, zwłaszcza w regionie RIPE NCC).
- **Działanie ROV zależy od innych sieci**. Twoje ROA chronią Cię tylko u tych operatorów, którzy odrzucają Invalid; Twoja polityka ROV chroni Twoich użytkowników przed cudzymi hijackami.
- **Dostępność walidatora**: gdy router traci wszystkie sesje RTR, po wygaśnięciu danych przestaje klasyfikować trasy (wszystko staje się NotFound) — ochrona znika po cichu. Dwa walidatory + alert.
- **Ochrona sesji** (lekcja 16): TCP-AO/MD5, GTSM, max-prefix, filtry — RPKI ich nie zastępuje.
- **Kontrole wykrywające**: RPKI jest prewencją; monitoring ogłoszeń (RIPE RIS Live, BGPStream, BGPalerter, bgp.tools) wykrywa to, czego prewencja nie złapie, i to, że ktoś inny Cię nie filtruje.` },

  { type: 'CODE_PRACTICAL', heading: 'Walidator ROV w Javie (IPv4 i IPv6, przetestowany)', body:
`Pełny algorytm RFC 6811 mieści się w kilkudziesięciu liniach. Prefiks to para (bity sieci jako \`BigInteger\`, długość) — dzięki temu ten sam kod obsługuje IPv4 i IPv6. Zwróć uwagę na trzy detale: \`InetAddress.getByName\` z literałem IP nie wykonuje zapytania DNS; ROA AS0 nigdy nie daje Valid; wystarczy **jeden** pasujący VRP. Uruchom: \`java RovValidator.java\` — oczekiwany wynik: VALID, INVALID (maxLength), INVALID (obcy AS), VALID, INVALID, VALID, INVALID (/64 > 48), INVALID (AS0), NOT_FOUND. W produkcji takie sprawdzenie przydaje się np. w narzędziu, które przed zmianą ROA symuluje wpływ na wszystkie aktualnie ogłaszane trasy.`,
    code: JAVA },

  { type: 'USAGE', heading: 'Gdzie to dotyka Java developera i obrońcy', ...img('ns03-17-response.svg', 'Pięć kroków reakcji na alert BGP: wykryj (monitoring nowego origin, sub-prefiksu, widoczności), potwierdź z wielu kolektorów i sond usługi, ogranicz ogłaszając bardziej szczegółowe prefiksy, eskaluj do NOC operatorów z dowodami, zamknij poprawką ROA i raportem. Lista błędów do uniknięcia.'),
    body:
`**Jako Java developer:**
- **TLS jest Twoją ostatnią linią obrony.** Przy hijacku ruch trafia do obcej sieci — jeśli klient weryfikuje certyfikat i nazwę hosta (domyślnie w \`HttpClient\`), atakujący bez ważnego certyfikatu dostanie tylko błąd handshake'u. Nigdy nie wyłączaj weryfikacji („trust all”), nawet „tymczasowo”.
- **Certyfikaty DV a BGP**: hijack prefiksu serwera może pozwolić atakującemu przejść walidację domeny u CA. Dlatego Let's Encrypt i inne CA weryfikują domenę z wielu punktów sieci (multi-perspective validation), a Ty możesz ograniczyć wystawców rekordem **CAA** w DNS.
- **Skrypty z cudzych serwerów** (przypadek KlaySwap): skrypt ładowany z cudzego serwera może zostać podmieniony — **Subresource Integrity** (atrybut integrity) w frontendzie, przypinanie wersji i weryfikacja sum w buildzie.
- **Objawy w aplikacji**: nagłe \`SSLHandshakeException\` (certyfikat nie pasuje), wzrost RTT do jednego dostawcy, timeouty tylko z części sieci klientów — sprawdź routing, zanim zaczniesz debugować kod.

**Jako obrońca:**
- Utwórz **ROA dla wszystkich prefiksów firmy** (panel RIR — w Europie hosted RPKI w portalu RIPE NCC), z minimalnym maxLength, także dla AS-ów dostawców ochrony DDoS, którzy ogłaszają Twoje prefiksy w razie ataku.
- **ROA AS0** dla bloków, których nie używasz.
- Monitoring: BGPalerter (alerty o nowym origin, sub-prefiksie, utracie widoczności, Invalid) → SIEM/on-call.
- Wymagaj od operatorów ROV i filtrów (MANRS) — to kryterium w ocenie dostawcy; zgłaszaj incydenty z dowodami (kroki na ilustracji).` },

  { type: 'PITFALL', heading: 'Najczęstsze błędy przy wdrażaniu RPKI', body:
`- **Zapomniany drugi ASN** — prefiks ogłaszany także przez dostawcę ochrony DDoS, drugi AS firmy lub chmurę (BYOIP) bez ROA dla tych AS → w razie przełączenia trasy są Invalid i znikają u połowy Internetu.
- **Za luźny maxLength** (/16 z maxLength /24) — pozwala na forged-origin sub-prefix hijack; RFC 9319: ROA powinna odpowiadać faktycznie ogłaszanym prefiksom.
- **Za ciasny maxLength** — ROA /22 bez maxLength, a firma ogłasza /24 dla ruchu w regionie → własne /24 są Invalid.
- **Zmiana ROA bez symulacji** — publikacja błędnej ROA działa w kilka–kilkanaście minut na całym świecie; sprawdź najpierw wpływ (walidator, narzędzia RIR pokazują, które ogłaszane trasy staną się Invalid).
- **Migracja operatora w złej kolejności** — usunięcie starej ROA przed przełączeniem lub brak nowej ROA przed pierwszym ogłoszeniem. Poprawnie: dodaj ROA dla nowego AS → potwierdź → przełącz → usuń starą.
- **Jeden walidator, bez monitoringu** — awaria lub nieświeże dane po cichu wyłączają ROV.
- **Mylenie origin AS z sąsiadem** — origin to OSTATNI AS w AS_PATH, sąsiad to pierwszy.
- **„Valid = bezpieczne”** — route leak i forged origin też bywają Valid.
- **Wygasłe certyfikaty / niedziałające repozytorium** przy delegated RPKI (własny CA) — ROA znikają, trasy stają się NotFound. Hosted RPKI u RIR zdejmuje ten obowiązek z firmy.` },

  { type: 'CODE_WRONG', heading: 'Źle: ROA i polityka, które dają fałszywe poczucie bezpieczeństwa', body:
`Firma „wdrożyła RPKI” — ROA istnieje, router ma rpki — ale każdy element ma dziurę.`,
    code:
`# ROA w portalu RIR
Prefiks 198.51.100.0/22   maxLength 24   AS64500      # ogłaszany jest tylko /22 → dwa /23 i cztery /24 do przejęcia (forged origin)
# brak ROA dla AS dostawcy DDoS (AS64520), który ogłasza /24 w razie ataku → w kryzysie ruch znika

! FRR
rpki
 rpki cache tcp 192.0.2.53 3323 preference 1          ! jedyny walidator, bez monitoringu
exit
route-map OD-OPERATORA permit 10
 match rpki invalid
 set local-preference 50                              ! Invalid tylko „mniej lubiany” — przy braku innej trasy i tak wygra
route-map OD-OPERATORA permit 20
!
! brak filtrów prefiksów od klientów, brak max-prefix, brak monitoringu ogłoszeń,
! brak procedury: kto i jak zmienia ROA` },

  { type: 'CODE_RIGHT', heading: 'Dobrze: minimalne ROA, odrzucanie Invalid, nadmiarowość i monitoring', body:
`Każdy prefiks ma ROA dokładnie na to, co jest ogłaszane, plus wpisy dla AS-ów, które legalnie mogą ogłaszać firmę. Invalid jest odrzucany. Dwa walidatory i alarm. Monitoring jako kontrola wykrywająca.`,
    code:
`# ROA (minimalne, RFC 9319)
198.51.100.0/22   maxLength 22   AS64500              # agregat
198.51.101.0/24   maxLength 24   AS64500              # /24 ogłaszany dla regionu
198.51.100.0/22   maxLength 24   AS64520              # dostawca DDoS: ogłasza /24 tylko w razie ataku (świadoma decyzja)
203.0.113.0/24    maxLength 24   AS0                  # nieużywany blok: nikt nie ma go ogłaszać

! FRR
rpki
 rpki cache tcp 192.0.2.53 3323 preference 1          ! Routinator
 rpki cache tcp 192.0.2.54 3323 preference 2          ! rpki-client (inna implementacja)
exit
route-map OD-OPERATORA deny 10
 match rpki invalid
route-map OD-OPERATORA permit 20

# BGPalerter — config.yml (fragment) + prefixes.yml
#   198.51.100.0/22: { asn: [64500], ignoreMorespecifics: false, description: "produkcja" }
#   monitory: hijack, newprefix, visibility, rpki (Invalid/brak ROA), path (nieoczekiwany sąsiad)
#   raporty → Slack/e-mail/syslog → SIEM, dyżur on-call
# Prometheus: alert, gdy liczba VRP spada o >10% lub dane walidatora starsze niż 1 h
# Procedura zmian ROA: zgłoszenie zmiany, symulacja wpływu, okno, weryfikacja z RIPEstat` },

  { type: 'WHEN_TO_USE', heading: 'Co wdrożyć, w zależności od tego, kim jesteś', body:
`- **Firma bez własnego AS (adresy od operatora, chmura)** — nie tworzysz ROA (robi to operator/chmura). Twoje działania: TLS z weryfikacją wszędzie, CAA w DNS, SRI dla skryptów z CDN, wybór dostawców z ROA i ROV, monitoring dostępności z wielu regionów.
- **Firma z własnymi adresami PI / BYOIP w chmurze** — ROA dla każdego prefiksu (także dla AS chmury przy BYOIP — AWS, Azure i GCP wymagają ROA dla swojego AS), minimalny maxLength, ROA AS0 dla nieużywanych bloków, monitoring BGPalerter.
- **Firma z własnym AS i sesjami BGP** — wszystko powyżej + ROV „odrzucaj Invalid” na routerach brzegowych, dwa walidatory, filtry i max-prefix, TCP-AO/MD5 i GTSM, logi sesji do SIEM.
- **Operator / ISP** — dodatkowo filtry klientów z IRR/RPKI (bgpq4), peerlock, role BGP (RFC 9234), ASPA gdy dostępne, BCP 38 (anti-spoofing), działania MANRS, kontakt NOC w PeeringDB.
- **Nie warto**: tworzyć własnego CA RPKI (delegated) bez zespołu, który utrzyma repozytorium 24/7 — hosted RPKI u RIR jest prostsze i bezpieczniejsze.` },

  { type: 'SUMMARY', heading: 'Podsumowanie', body:
`- BGP z natury ufa ogłoszeniom — stąd hijacki (YouTube 2008, Route 53 2018, KlaySwap 2022) i route leaks (2019).
- **RPKI**: Trust Anchor (5 RIR) → certyfikat zasobów → **ROA** (prefiks, maxLength, ASN) → repozytorium → **walidator** (Routinator, rpki-client, FORT) → **VRP** → router przez **RTR**.
- **ROV (RFC 6811)**: brak pokrywającego VRP → **NotFound**; pokrycie i dopasowanie (ASN ≠ 0, długość ≤ maxLength) → **Valid**; pokrycie bez dopasowania → **Invalid**. Jeden pasujący VRP wystarczy.
- Polityka: **odrzucaj Invalid**; NotFound to nie „bezpieczne”, tylko „nieznane”.
- **Granice**: forged origin i route leaks bywają Valid → minimalny maxLength (RFC 9319), ASPA, role BGP (RFC 9234), peerlock, filtry IRR, monitoring.
- **Ryzyka własne**: zapomniany ASN dostawcy DDoS lub chmury, zła kolejność przy migracji, jeden walidator — Twoja ROA potrafi wyłączyć Ci Internet.
- **Dla developera**: TLS z weryfikacją, CAA, SRI i monitoring z wielu regionów chronią aplikację, gdy routing zawiedzie.` },
];

// ---------- ZADANIA ----------
const { exercises, ex } = exerciseBuilder();
for (const s of pick('01', '02', '03', '04', '05', '07', '09', '10', '13', '14', '17', '19', '23', '25')) {
  ex(`${s.setLabel}. Trasa ${s.prefix}, AS_PATH ${s.asPath.join(' ')}. Jaki stan ROV i dlaczego?`, 'Najpierw pokrycie, potem dopasowanie: ASN (≠ 0) i długość ≤ maxLength.', `${s.state} — ${s.reason}. Origin AS = ${s.origin} (ostatni w AS_PATH).`);
}
const more = [
  ['Wykonaj zadanie z planu: sprawdź w RIPEstat status RPKI wszystkich prefiksów wybranego dostawcy (np. AS13335) i opisz skutki nieważnej ROA.', 'Announced Prefixes + RPKI Validation, API rpki-validation.', 'Przykładowy wynik dla dużego CDN: wszystkie prefiksy Valid, ROA z maxLength równym ogłaszanej długości lub /24; brak Invalid. Skutki nieważnej ROA (np. ROA z błędnym ASN po migracji): prawdziwe ogłoszenia stają się Invalid, sieci stosujące ROV (większość dużych tranzytów i chmur) je odrzucają — część klientów traci dostęp, inni (bez ROV) dalej działają; objaw to niedostępność zależna od sieci klienta, rozwiązanie — poprawienie ROA (propagacja w kilkanaście minut) i procedura zmian z symulacją wpływu.'],
  ['Firma ma 198.51.100.0/22 i ROA z maxLength 24, ale ogłasza tylko /22. Opisz atak, który umożliwia ta ROA, i poprawkę.', 'Forged origin + sub-prefiks.', 'Atakujący ogłasza 198.51.101.0/24 z AS_PATH kończącą się na prawdziwym AS64500 (forged origin). ROV: VRP obejmuje, ASN zgadza się, /24 ≤ 24 → Valid. /24 jest bardziej szczegółowy niż /22, więc wygrywa w tablicach routingu — ruch do części adresów trafia do atakującego. Poprawka: maxLength 22 (ROA dokładnie na ogłaszany prefiks, RFC 9319); wtedy /24 będzie Invalid i odrzucony przez sieci z ROV. Jeśli /24 bywają potrzebne — osobne ROA tylko dla tych /24.'],
  ['Zaplanuj zmianę operatora z AS64496 na AS64511 dla prefiksu 192.0.2.0/24 tak, by nie stracić dostępności u sieci stosujących ROV.', 'Dwie ROA na czas migracji.', 'Kroki: 1) dodaj ROA 192.0.2.0/24 maxLength 24 AS64511 (stara zostaje); 2) odczekaj propagację (co najmniej kilkadziesiąt minut) i potwierdź w RIPEstat oraz lokalnym walidatorze, że para (192.0.2.0/24, AS64511) jest Valid; 3) przełącz ogłoszenia na nowego operatora, sprawdź widoczność w kolektorach; 4) po zakończeniu okna i potwierdzeniu, że stary AS nie ogłasza prefiksu, usuń starą ROA. Przez cały czas oba ogłoszenia są Valid.'],
  ['Dlaczego route leak z 2019 roku nie zostałby zatrzymany przez ROV, a co by go zatrzymało?', 'Origin bez zmian.', 'W przecieku trasy miały prawdziwy origin AS (a nawet były bardziej szczegółowe trasy z optymalizatora, ale z poprawnym origin) — ROV sprawdza tylko parę prefiks + origin, więc wynik byłby Valid (lub NotFound bez ROA; w części przypadków bardziej szczegółowe prefiksy byłyby Invalid przez maxLength). Zatrzymałyby go: filtry prefiksów i max-prefix na sesji z klientem u dużego operatora, peerlock, role BGP z atrybutem OTC (RFC 9234), ASPA (klient nie jest dostawcą dla dostawcy), wyłączenie eksportu tras z optymalizatorów.'],
  ['Opisz, jak zbudujesz monitoring prefiksów firmy z BGPalerter i co dokładnie ma trafić do SIEM.', 'prefixes.yml, monitory, reporty.', 'BGPalerter z danymi RIPE RIS Live; prefixes.yml: każdy prefiks z dozwolonymi ASN, ignoreMorespecifics: false, grupa (dyżur). Monitory: hijack (inny origin), newprefix (nowy sub-prefiks), visibility (spadek widoczności, np. po własnym błędzie), path (nieoczekiwane AS w ścieżce), rpki (Invalid lub brak ROA). Reporty: syslog/HTTP do SIEM i komunikator dyżuru. W SIEM: czas UTC, prefiks, obserwowany origin i AS_PATH, liczba kolektorów, typ alertu, oczekiwany stan; korelacja z sondami syntetycznymi aplikacji (DNS, TCP, TLS) i z kalendarzem zmian sieciowych.'],
  ['Wyjaśnij różnicę między stanem ROV a polityką routera. Podaj dwie różne polityki i ich skutki.', 'Klasyfikacja vs decyzja.', 'Stan (Valid/Invalid/NotFound) to wynik klasyfikacji według VRP. Polityka to decyzja w route-map: (a) „deny Invalid” — trasa Invalid nie trafia do tablicy; przy hijacku zostaje tylko prawdziwa trasa (lub żadna, jeśli prawdziwej nie ma); zalecane. (b) „Invalid → niższy LOCAL_PREF” — Invalid przegrywa z inną ścieżką do TEGO SAMEGO prefiksu, ale sub-prefix hijack i tak wygrywa przez longest prefix match, a gdy innej ścieżki brak, Invalid jest używany — ochrona iluzoryczna; bywa etapem przejściowym przy wdrożeniu (najpierw tylko logowanie i analiza wpływu).'],
  ['Co się stanie z ochroną ROV, gdy router straci połączenie RTR z jedynym walidatorem? Jak to wykryć i jak temu zapobiec?', 'Wygasanie danych, NotFound.', 'Router przez pewien czas (expire interval z RTR, typowo do 2 h) używa ostatnich VRP; po wygaśnięciu kasuje je i wszystkie trasy stają się NotFound — Invalid przestają być odrzucane, ochrona znika po cichu, bez awarii ruchu. Wykrywanie: monitoring „show rpki cache-connection”, liczby VRP na routerze, metryk walidatora (czas ostatniej aktualizacji). Zapobieganie: dwa walidatory w różnych lokalizacjach i różnych implementacjach, alerty, procedura odtworzenia.'],
  ['Jak TLS chroni aplikację Java przed skutkami hijacku prefiksu serwera API, a czego nie chroni?', 'Poufność i integralność vs dostępność.', 'Jeśli klient weryfikuje łańcuch certyfikatu i nazwę hosta, atakujący, który przejął ruch, nie przedstawi ważnego certyfikatu dla domeny API — handshake kończy się SSLHandshakeException, dane i tokeny nie wyciekają (poufność, integralność, uwierzytelnienie serwera). TLS nie chroni dostępności (usługa jest niedostępna dla przejętej części Internetu), nie chroni przed atakującym, który zdobył certyfikat DV dzięki hijackowi podczas walidacji domeny (stąd multi-perspective validation w CA i CAA), ani przed ruchem bez TLS (np. DNS bez DNSSEC).'],
  ['Dlaczego zaleca się dwa walidatory różnych implementacji (np. Routinator i rpki-client)?', 'Błąd oprogramowania, awaria, nieświeże dane.', 'Błąd w jednej implementacji (parsowanie obiektów, obsługa nowego typu, crash przy uszkodzonym repozytorium) albo awaria serwera nie powinny wyłączać ROV ani — gorzej — produkować błędnej listy VRP. Router z dwoma źródłami RTR przełączy się na drugie; porównywanie liczby VRP z obu walidatorów wykrywa anomalie (np. nagły spadek po błędzie repozytorium RIR).'],
  ['Przy BYOIP (przeniesieniu własnych adresów do AWS) dostawca wymaga ROA. Dlaczego i dla jakiego AS?', 'Chmura ogłasza Twój prefiks.', 'Po BYOIP prefiks firmy jest ogłaszany do Internetu przez AS chmury (np. AS16509 Amazon). Bez ROA autoryzującej ten AS (a przy istniejącej ROA tylko dla AS firmy) ogłoszenie byłoby Invalid i odrzucane przez sieci z ROV. Dlatego tworzysz ROA: prefiks, maxLength zgodny z tym, co chmura ogłasza (np. /24), ASN chmury — i dopiero potem uruchamiasz ogłaszanie. Proces jest zarazem dowodem, że kontrolujesz prefiks.'],
  ['Ułóż szablon zgłoszenia incydentu BGP do NOC operatora, który ogłasza Twój prefiks.', 'Fakty, czas UTC, dowody.', 'Temat: „Unauthorized announcement of 198.51.100.0/24 (AS64500) from AS64666”. Treść: czas pierwszej obserwacji (UTC); prefiks; prawowity origin AS i link do ROA (stan Valid dla AS64500, Invalid dla AS64666); obserwowane AS_PATH z co najmniej dwóch kolektorów (RIPE RIS, RouteViews) z linkami; wpływ (niedostępność usługi X z sieci Y); prośba: wycofanie ogłoszenia i sprawdzenie filtrów na sesji klienta; kontakt 24/7. Bez oskarżeń o intencję. Kontakty NOC: PeeringDB, whois (abuse-c), grupy operatorskie.'],
  ['Dlaczego NotFound jest akceptowany przez routery, a nie odrzucany jak Invalid?', 'Pokrycie ROA nie jest pełne.', 'Duża część przestrzeni adresowej nadal nie ma ROA (pokrycie wynosi ok. połowy prefiksów i rośnie). Odrzucanie NotFound odcięłoby ogromną część Internetu. NotFound oznacza tylko „właściciel nie złożył deklaracji” — nie ma podstaw, by uznać trasę za fałszywą. Invalid oznacza sprzeczność z deklaracją właściciela, dlatego jest odrzucany.'],
  ['Wymień trzy kontrole prewencyjne i dwie wykrywające dla bezpieczeństwa routingu w firmie z własnym AS (terminologia Security+).', 'Prewencja vs detekcja.', 'Prewencyjne: ROA z minimalnym maxLength (i ROA AS0), ROV „deny Invalid” na routerach brzegowych, filtry prefiksów i max-prefix na sesjach, TCP-AO i GTSM, ACL na port 179. Wykrywające: monitoring ogłoszeń (BGPalerter/RIS Live, bgp.tools), logowanie zmian sesji BGP i metryk walidatora do SIEM, sondy syntetyczne usług z wielu regionów. Korygujące: procedura reakcji (ogłoszenie bardziej szczegółowych prefiksów, eskalacja do NOC).'],
  ['Policz: ile prefiksów /24 może zostać przejętych metodą forged-origin przy ROA 10.0.0.0/16 (dla przykładu) z maxLength 24, jeśli firma ogłasza tylko /16?', '2^(24−16).', `Wszystkie ${2 ** (24 - 16)} prefiksów /24 (oraz /17–/23) są „dozwolone” przez ROA, a nie są ogłaszane — każdy z nich atakujący może ogłosić z doklejonym prawdziwym AS i dostanie Valid; bardziej szczegółowy prefiks wygra longest prefix match. Przy maxLength 16 wszystkie byłyby Invalid.`],
  ['Jak ograniczyć ryzyko, że Twoja aplikacja (frontend) wczyta podmieniony skrypt z CDN po przejęciu prefiksu serwera, z którego go pobiera (jak KlaySwap)?', 'SRI, self-hosting, CSP.', 'Subresource Integrity: <script src=... integrity="sha384-..." crossorigin> — przeglądarka odrzuci zmieniony plik. Hostowanie krytycznych bibliotek u siebie (z weryfikacją sum w buildzie, lockfile). Content-Security-Policy ograniczająca źródła skryptów. TLS z HSTS (podmiana wymagałaby też certyfikatu). Monitoring integralności zasobów i alerty z raportów CSP.'],
  ['Czym różni się IRR od RPKI i dlaczego operatorzy używają obu?', 'Kryptografia vs zasięg i historia.', 'IRR (RIPE DB, RADB, inne) to bazy obiektów route/route6 i as-set utrzymywane przez właścicieli i operatorów; część baz nie weryfikuje uprawnień (można w nich zarejestrować cudzy prefiks), dane bywają nieaktualne. RPKI jest kryptograficznie powiązane z przydziałem RIR — mocniejszy dowód, ale opisuje tylko origin. Operatorzy budują filtry prefiksów dla klientów z IRR (bgpq4 z as-set), uzupełniając je ROV — IRR daje listę „co klient może ogłaszać”, RPKI weryfikuje „kto jest właścicielem”.'],
];
for (const [p, h, s] of more) ex(p, h, s);
if (exercises.length !== 30) throw new Error('zadania ' + exercises.length);

const quiz = buildQuiz();
writeLesson(process.argv[2], theory, exercises, quiz);
