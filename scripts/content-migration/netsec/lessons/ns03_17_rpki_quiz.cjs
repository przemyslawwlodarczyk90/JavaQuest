// Quiz (100 pytan) do lekcji _ns_03/17_RoutingSecurityRpkiAndBgpIncidents.
const { quizBuilder } = require('./lib.cjs');
const { SCEN } = require('./ns03_17_rpki_scenarios.cjs');

module.exports = function buildQuiz() {
  const { quiz, add } = quizBuilder(2026111517);
  const STATES = ['Valid', 'Invalid', 'NotFound', 'Zależy od LOCAL_PREF'];
  const REASONS = ['pasuje VRP', 'prefiks dłuższy niż maxLength', 'origin AS nie zgadza się z żadnym VRP', 'żaden VRP nie obejmuje prefiksu', 'ROA AS0 — tej przestrzeni nikt nie powinien ogłaszać'];

  // 1) Stan ROV dla 25 scenariuszy
  for (const s of SCEN) {
    add(`[${s.id}] ${s.setLabel}. Trasa ${s.prefix}, AS_PATH ${s.asPath.join(' ')}. Jaki stan ROV?`, s.state, STATES.filter((x) => x !== s.state), s.reason + '.');
  }
  // 2) Powod dla 15 scenariuszy
  for (const s of SCEN.filter((_, i) => i % 5 !== 4).slice(0, 15)) {
    const r = s.reason.startsWith('pasuje') ? 'pasuje VRP' : s.reason;
    add(`[${s.id}] Dlaczego trasa ${s.prefix} z origin AS${s.origin} ma stan ${s.state} (${s.setLabel})?`, r, REASONS.filter((x) => x !== r), `${s.state}.`);
  }
  // 3) Origin AS (5)
  for (const p of [[3356, 64496], [64666, 64496], [174, 3356, 64500], [6939, 1299, 64511, 64511], [5617, 64499]]) {
    const o = `AS${p[p.length - 1]}`;
    add(`AS_PATH „${p.join(' ')}”. Który AS ROV porówna z VRP?`, o, [`AS${p[0]}`, ...p.slice(1, -1).map((x) => `AS${x}`), 'Wszystkie AS-y z AS_PATH', 'AS routera, który waliduje'], 'Origin AS to ostatni w AS_PATH.');
  }

  // 4) Fakty (55)
  const facts = [
    ['Który dokument definiuje Route Origin Validation?', 'RFC 6811', ['RFC 4271', 'RFC 8205', 'RFC 1918'], 'Trzy stany.'],
    ['Jakie trzy stany zwraca ROV?', 'Valid, Invalid, NotFound', ['Allow, Deny, Log', 'Accepted, Rejected, Pending', 'Green, Yellow, Red'], 'RFC 6811.'],
    ['Co zawiera ROA?', 'Prefiks, maxLength i ASN uprawniony do ogłaszania', ['Hasło sesji BGP', 'Pełną AS_PATH', 'Adres routera brzegowego'], 'Podpisana autoryzacja pochodzenia.'],
    ['Ile jest kotwic zaufania (Trust Anchor) RPKI?', 'Pięć — po jednej na każdy RIR', ['Jedna — IANA', 'Trzynaście, jak serwerów root DNS', 'Tyle, ilu operatorów Tier 1'], 'RIPE NCC, ARIN, APNIC, LACNIC, AFRINIC.'],
    ['Który RIR obsługuje Europę (w tym Polskę)?', 'RIPE NCC', ['ARIN', 'APNIC', 'LACNIC'], 'Hosted RPKI w portalu RIPE NCC.'],
    ['Co robi walidator RPKI (relying party)?', 'Pobiera obiekty RPKI, weryfikuje podpisy i tworzy listę VRP', ['Ogłasza prefiksy do Internetu', 'Szyfruje sesje BGP', 'Przydziela numery AS'], 'Routinator, rpki-client, FORT.'],
    ['Czym jest VRP?', 'Zweryfikowaną krotką prefiks–maxLength–ASN', ['Wirtualnym routerem', 'Typem sesji VPN', 'Kluczem prywatnym RIR'], 'Validated ROA Payload.'],
    ['Którym protokołem router otrzymuje VRP?', 'RTR (RPKI-to-Router, RFC 8210)', ['SNMP', 'BGP UPDATE', 'DNS'], 'Router nie sprawdza kryptografii sam.'],
    ['Na jakim porcie domyślnie nasłuchuje RTR Routinatora?', '3323', ['179', '443', '53'], 'IANA rezerwuje 323; Routinator domyślnie 3323.'],
    ['Co oznacza ROA z ASN 0?', 'Że prefiksu nikt nie powinien ogłaszać', ['Że każdy może go ogłaszać', 'Że prefiks jest prywatny RFC 1918', 'Że ROA wygasła'], 'Ochrona nieużywanej przestrzeni.'],
    ['Co się dzieje, gdy ROA pomija maxLength?', 'maxLength równa się długości prefiksu z ROA', ['maxLength = 32', 'ROA jest nieważna', 'maxLength = 24'], 'Najbezpieczniejsza wartość.'],
    ['Co zaleca RFC 9319 w sprawie maxLength?', 'Unikać luźnego maxLength; ROA powinna odpowiadać faktycznie ogłaszanym prefiksom', ['Zawsze ustawiać /24', 'Zawsze ustawiać /32', 'Nie używać ROA'], 'Forged-origin sub-prefix hijack.'],
    ['Ile pasujących VRP potrzeba, by trasa była Valid?', 'Jeden', ['Wszystkie obejmujące', 'Co najmniej dwa', 'Zero'], 'Wystarczy jedno dopasowanie.'],
    ['Jaka polityka ROV jest dziś zalecana przez MANRS i dużych operatorów?', 'Odrzucać Invalid, przyjmować Valid i NotFound', ['Odrzucać NotFound', 'Przyjmować wszystko i tylko logować', 'Odrzucać Valid z długą AS_PATH'], 'NotFound to brak deklaracji.'],
    ['Dlaczego obniżenie LOCAL_PREF dla Invalid nie chroni przed sub-prefix hijackiem?', 'Bo bardziej szczegółowy prefiks wygrywa w tablicy routingu niezależnie od LOCAL_PREF', ['Bo LOCAL_PREF nie istnieje w eBGP', 'Bo RPKI tego zabrania', 'Chroni w pełni'], 'Longest prefix match.'],
    ['Co to jest forged-origin hijack?', 'Ogłoszenie z doklejonym prawdziwym origin AS na końcu AS_PATH', ['Ogłoszenie z AS0', 'Zmiana hasła sesji', 'Ogłoszenie prefiksu prywatnego'], 'Oszukuje ROV.'],
    ['Czy ROV zatrzyma typowy route leak?', 'Zwykle nie — origin AS pozostaje prawdziwy', ['Tak, zawsze', 'Tak, jeśli AS_PATH jest długa', 'Tylko w IPv6'], 'Pomagają ASPA, RFC 9234, filtry.'],
    ['Co opisuje obiekt ASPA?', 'Listę dostawców (upstreamów) danego AS', ['Listę prefiksów firmy', 'Klucz sesji BGP', 'Adresy serwerów DNS'], 'Wykrywa leaks i część forged-origin.'],
    ['Co wprowadza RFC 9234?', 'Role BGP i atrybut OTC przeciw route leaks', ['Format ROA', 'Protokół RTR', 'BGPsec'], 'Only To Customer.'],
    ['Dlaczego BGPsec (RFC 8205) praktycznie nie jest używany?', 'Wymaga podpisów na każdym skoku i wsparcia w całej ścieżce — duży koszt i brak korzyści przy częściowym wdrożeniu', ['Bo jest zakazany', 'Bo działa tylko w IPv4', 'Bo zastąpił go TLS'], 'ASPA jest prostszą alternatywą.'],
    ['Czym jest route leak wg RFC 7908?', 'Propagacją ogłoszeń poza zamierzony zakres wynikający z relacji', ['Wyciekiem kluczy RPKI', 'Utratą pakietów', 'Ogłoszeniem AS0'], 'Np. od dostawcy do dostawcy.'],
    ['Co się stało z YouTube w 2008 roku?', 'Bardziej szczegółowy prefiks ogłoszony przez obcy AS przejął ruch globalnie', ['Wygasła domena', 'Awaria DNSSEC', 'Atak DDoS na serwery'], 'Sub-prefix hijack.'],
    ['Jaki był cel przejęcia prefiksów Route 53 w 2018 roku?', 'Podstawienie odpowiedzi DNS i kradzież kryptowalut', ['Wyłączenie poczty', 'Kopanie kryptowalut', 'Test operatora'], 'DNS jako cel hijacku.'],
    ['Co pokazał incydent KlaySwap (2022)?', 'Hijack prefiksu serwera biblioteki JS pozwolił podmienić skrypt w aplikacji', ['Że TLS jest zbędny', 'Że ROV szkodzi', 'Że AS0 nie działa'], 'SRI i kontrola zależności.'],
    ['Co było przyczyną awarii Facebooka w 2021 roku?', 'Własny błąd konfiguracji, po którym wycofano trasy do serwerów DNS', ['Hijack z zagranicy', 'Błędna ROA', 'Atak na RPKI'], 'Nie każdy incydent to atak.'],
    ['Co dzieje się z ochroną ROV, gdy router traci sesje RTR na dłużej niż czas wygaśnięcia danych?', 'VRP wygasają, wszystkie trasy stają się NotFound i Invalid nie są odrzucane', ['Router odrzuca cały ruch', 'Router sam weryfikuje podpisy', 'Nic się nie zmienia'], 'Cicha utrata ochrony.'],
    ['Dlaczego warto mieć dwa walidatory różnych implementacji?', 'Odporność na awarię i błąd jednej implementacji', ['Bo RTR wymaga dwóch', 'Żeby podwoić liczbę ROA', 'Żeby szyfrować VRP'], 'Routinator + rpki-client.'],
    ['Czym różni się origin AS od atrybutu ORIGIN?', 'Origin AS to ostatni AS w AS_PATH; ORIGIN to IGP/EGP/INCOMPLETE', ['To to samo', 'ORIGIN to pierwszy AS', 'Origin AS to Router ID'], 'Częsta pomyłka.'],
    ['Który AS walidujesz w trasie z AS_PATH „3356 64496”?', 'AS64496', ['AS3356', 'Oba', 'Żaden'], 'Ostatni.'],
    ['Co trzeba zrobić przed włączeniem ochrony DDoS, w której dostawca ogłasza Twój prefiks ze swojego AS?', 'Dodać ROA dla AS dostawcy', ['Usunąć wszystkie ROA', 'Wyłączyć ROV', 'Ustawić AS0'], 'Inaczej ogłoszenie będzie Invalid.'],
    ['Przy BYOIP w chmurze ROA musi autoryzować:', 'AS dostawcy chmury, który ogłasza Twój prefiks', ['Tylko AS firmy', 'AS0', 'Każdy AS'], 'Np. AS16509.'],
    ['Poprawna kolejność migracji ROA przy zmianie operatora:', 'Dodaj nową ROA → potwierdź → przełącz → usuń starą', ['Usuń starą → przełącz → dodaj nową', 'Przełącz → dodaj nową', 'Ustaw AS0 na czas migracji'], 'Bez okna Invalid.'],
    ['Co oznacza stan NotFound?', 'Brak ROA obejmującej prefiks — właściciel nie złożył deklaracji', ['Prefiks jest fałszywy', 'Trasa nie istnieje', 'Walidator nie działa'], 'Nie „bezpieczne”, tylko „nieznane”.'],
    ['Do czego służy IRR (np. RIPE DB, RADB)?', 'Do rejestrowania obiektów route/as-set, z których buduje się filtry prefiksów', ['Do podpisywania ROA', 'Do szyfrowania BGP', 'Do przydziału adresów IPv6'], 'bgpq4.'],
    ['Czym jest MANRS?', 'Inicjatywą norm bezpieczeństwa routingu (filtrowanie, anti-spoofing, koordynacja, walidacja)', ['Protokołem routingu', 'Typem ROA', 'Firmą CDN'], 'Mutually Agreed Norms for Routing Security.'],
    ['Co chroni TCP-AO?', 'Integralność i autentyczność segmentów sesji BGP', ['Pochodzenie prefiksów', 'Treść HTTP', 'Rekordy DNS'], 'Następca TCP-MD5.'],
    ['Które narzędzie monitoruje Twoje prefiksy i alarmuje o hijacku?', 'BGPalerter (z danymi RIPE RIS Live)', ['Wireshark', 'nmap', 'JMeter'], 'Kontrola wykrywająca.'],
    ['RPKI w terminologii Security+ to głównie kontrola:', 'Prewencyjna (techniczna)', ['Wykrywająca', 'Fizyczna', 'Odstraszająca'], 'Monitoring to detekcja.'],
    ['Monitoring ogłoszeń BGP to kontrola:', 'Wykrywająca', ['Prewencyjna', 'Kompensacyjna', 'Fizyczna'], 'Wykrywa to, czego prewencja nie złapie.'],
    ['Jak TLS z weryfikacją certyfikatu pomaga przy hijacku prefiksu API?', 'Atakujący bez ważnego certyfikatu nie podszyje się pod serwer — klient zgłosi błąd handshake', ['Przywraca poprawną trasę', 'Blokuje ogłoszenie BGP', 'Nie pomaga wcale'], 'Poufność tak, dostępność nie.'],
    ['Czego TLS nie zapewni przy hijacku?', 'Dostępności usługi', ['Poufności', 'Integralności', 'Uwierzytelnienia serwera'], 'Ruch i tak trafia w złe miejsce.'],
    ['Dlaczego CA weryfikują domenę z wielu punktów sieci?', 'Żeby hijack BGP w jednym miejscu nie pozwolił zdobyć certyfikatu DV', ['Żeby przyspieszyć wydanie', 'Bo wymaga tego DNSSEC', 'Żeby obniżyć koszty'], 'Multi-perspective validation.'],
    ['Który rekord DNS ogranicza, jakie CA mogą wystawić certyfikat dla domeny?', 'CAA', ['MX', 'SRV', 'PTR'], 'Uzupełnienie ochrony.'],
    ['Co chroni frontend przed podmienionym skryptem z cudzego serwera?', 'Subresource Integrity (atrybut integrity z hashem)', ['Cookie SameSite', 'CORS', 'HTTP/2'], 'Przeglądarka sprawdza hash.'],
    ['Objaw błędnej ROA właściciela to najczęściej:', 'Niedostępność usługi tylko z sieci stosujących ROV', ['Niedostępność dla wszystkich', 'Wolniejszy DNS', 'Błędy 500 aplikacji'], 'Zależne od sieci klienta.'],
    ['Co sprawdza zapytanie RIPEstat rpki-validation?', 'Stan walidacji pary prefiks + origin AS i pasujące ROA', ['Czas odpowiedzi serwera', 'Stan sesji BGP', 'Certyfikat TLS'], 'resource=AS…&prefix=…'],
    ['Co pokazuje „show rpki cache-connection” w FRR?', 'Stan połączeń RTR z walidatorami', ['Tablicę ARP', 'Listę ROA w RIR', 'Stan OSPF'], 'Czy ochrona działa.'],
    ['Którą klauzulą route-map w FRR odrzucisz trasy Invalid?', 'deny z „match rpki invalid”', ['permit z „set local-preference 0”', 'match as-path ^$', 'set community no-export'], 'Polityka zalecana.'],
    ['Czym jest hosted RPKI?', 'Prowadzeniem CA i publikacją ROA przez RIR w jego portalu', ['Własnym serwerem walidatora', 'Usługą DNS', 'Typem sesji BGP'], 'Prostsze niż delegated.'],
    ['Czym ryzykuje firma z delegated RPKI (własny CA)?', 'Wygaśnięciem certyfikatów lub awarią repozytorium — ROA znikają', ['Niczym', 'Utratą numeru AS', 'Blokadą IPv6'], 'Wymaga utrzymania 24/7.'],
    ['Jaki skutek ma ROA 10.0.0.0/16 maxLength 24 przy ogłaszanym tylko /16?', 'Wszystkie nieogłaszane /17–/24 mogą być przejęte forged-origin z wynikiem Valid', ['Żaden', 'Wszystkie trasy są Invalid', 'Prefiks staje się NotFound'], 'RFC 9319.'],
    ['Peerlock to:', 'Odrzucanie od klientów tras zawierających w AS_PATH dużych operatorów, z którymi masz peering', ['Szyfrowanie sesji peeringowych', 'Blokada portu 179', 'Typ ROA'], 'Przeciw route leaks.'],
    ['BCP 38 dotyczy:', 'Filtrowania pakietów ze sfałszowanym adresem źródłowym (anti-spoofing)', ['Walidacji ROA', 'Formatu AS_PATH', 'DNSSEC'], 'Ingress filtering.'],
    ['Gdzie w FRR wskazuje się walidator RPKI?', 'W sekcji rpki: „rpki cache tcp <adres> <port> preference <n>”', ['W router ospf', 'W ip prefix-list', 'W line vty'], 'bgpd musi mieć moduł -M rpki.'],
    ['Po co ROA AS0 dla nieużywanego bloku?', 'Żeby każde ogłoszenie tego bloku było Invalid i odrzucane', ['Żeby przyspieszyć routing', 'Żeby zwolnić blok w RIR', 'Żeby włączyć IPv6'], 'Squatting nieużywanej przestrzeni.'],
  ];
  for (const [q, a, w, e] of facts) add(q, a, w, e);
  if (quiz.length !== 100) throw new Error('quiz ' + quiz.length);
  return quiz;
};
