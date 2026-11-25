const {makeLesson,b}=require('./netsec_evidence_lesson.cjs');
const theory=[
b('INTRO','Atlas dostał HTTP/3, a część biur nadal widzi h2','Zespół Atlasu włączył HTTP/3 na krawędzi. W DevTools jedni widzą h3, inni h2, a w sieci firmowej pierwsze wejście bywa wolniejsze. Rozdzielisz cztery sprawy: jak klient odkrywa HTTP/3, co QUIC zmienia w transporcie, co zostaje z semantyki HTTP i jak bezpiecznie obsłużyć 0-RTT w aplikacji Java.\n\nTransport QUIC opisuje lekcja 04/11. Tutaj patrzysz z poziomu HTTP i operacji. Liczby w zadaniach pochodzą z prostych modeli i nie są benchmarkiem produkcji.'),
b('DEFINITION','HTTP/3 to semantyka HTTP mapowana na QUIC','RFC 9114 przenosi metody, statusy, pola i pseudo-nagłówki (:method, :scheme, :authority, :path, :status) na strumienie QUIC. QUIC działa nad UDP, ma wbudowany TLS 1.3 (RFC 9001) i sam zapewnia niezawodność, porządek w obrębie strumienia oraz kontrolę przeciążenia.\n\nKażde żądanie zajmuje osobny dwukierunkowy strumień inicjowany przez klienta (ID 0, 4, 8…). Utrata pakietu wstrzymuje tylko strumienie, których bajty zginęły; inne strumienie mogą dalej dostarczać dane aplikacji. To główna różnica wobec HTTP/2 na jednym TCP.',{diagram:'layers'}),
b('ANALOGY','Kurierzy zamiast jednej taśmy','W HTTP/2 wszystkie teczki jadą jedną taśmą: gdy jedna paczka spadnie, taśma staje dla wszystkich. W HTTP/3 każda teczka ma własnego kuriera na wspólnej drodze. Zgubiona paczka zatrzymuje tylko jej kuriera. Droga, czyli przepustowość i kontrola przeciążenia, pozostaje jednak wspólna. Analogia nie opisuje szyfrowania ani QPACK.'),
b('VISUAL_EXAMPLE','Jak klient trafia na HTTP/3','Przeglądarka nie zna z góry wsparcia HTTP/3 serwera. Typowa droga: pierwsze połączenie TCP+TLS z ALPN h2 albo http/1.1, odpowiedź z polem Alt-Svc: h3=":443"; ma=86400, a kolejne połączenia próbują QUIC na UDP/443. Rekord DNS HTTPS (RFC 9460) z alpn="h3" pozwala spróbować HTTP/3 już przy pierwszym połączeniu.\n\nKlient zwykle ściga QUIC z TCP albo ma krótki limit czasu. Gdy UDP jest blokowany, wraca do h2 i na pewien czas oznacza alternatywę jako zepsutą.',{diagram:'discovery'}),
b('CODE_BASIC','Ogłoszenie HTTP/3 na krawędzi','Serwer brzegowy musi nasłuchiwać na UDP/443 i ogłaszać alternatywę w odpowiedziach TCP. Pusty host w Alt-Svc oznacza ten sam host. Parametr ma podaje czas życia wpisu w sekundach (domyślnie 86400). Wartość clear usuwa alternatywy dla danego originu. Certyfikat musi być ważny dla originu, nie tylko dla adresu alternatywy.',{code:`# nginx 1.25+ (moduł http_v3); fragment bloku server
listen 443 ssl;          # TCP: HTTP/1.1 i HTTP/2
listen 443 quic reuseport; # UDP: HTTP/3
http2 on;
add_header Alt-Svc 'h3=":443"; ma=86400' always;

# Firewall: otwórz UDP/443, nie tylko TCP/443.
# DNS (opcjonalnie): atlas.example. HTTPS 1 . alpn="h3,h2"`}),
b('CODE_PRACTICAL','Laboratorium: odkrywanie i fallback','Skrypt modeluje pamięć Alt-Svc klienta, rekord HTTPS, blokadę UDP, oznaczanie alternatywy jako zepsutej, wygaśnięcie ma, persist, clear i budżet antyamplifikacyjny. To model decyzji z asercjami, nie implementacja QUIC. Prawdziwy ruch sprawdzisz curl zbudowanym z HTTP/3: curl -sv --http3-only https://twoja-domena/ albo w DevTools w kolumnie Protocol.',{code:`node scripts/content-migration/netsec/lessons/ns06_09_h3_discovery_lab.cjs

h2 -> Alt-Svc -> h3 -> UDP blocked -> h2 (broken 5 min)
   -> ma/persist/clear -> HTTPS RR -> 3x budget
RESULT: OK

# Ruch rzeczywisty (curl z obsługą HTTP/3):
curl -sv --http3-only https://atlas.example/health -o /dev/null
# Szukaj: "using HTTP/3" i nagłówka alt-svc w odpowiedzi h2.`}),
b('STEP_BY_STEP','Diagnoza „dlaczego nie h3?”','1. Sprawdź, czy odpowiedź h2 niesie Alt-Svc z h3 i rozsądnym ma.\n2. Sprawdź rekord DNS HTTPS i jego alpn, jeśli go używasz.\n3. Zweryfikuj UDP/443 na całej drodze: firewall, security group, load balancer.\n4. Zbadaj wynik wyścigu QUIC kontra TCP po stronie klienta (net-export w Chrome, qlog).\n5. Porównaj sieć domową z firmową; proxy i inspekcja TLS często wymuszają TCP.\n6. Dopiero potem oceniaj wydajność: na stabilnym łączu zysk bywa mały, na stratnym i mobilnym większy.'),
b('DEFINITION','Strumienie sterujące i QPACK','Poza strumieniami żądań każda strona otwiera jednokierunkowy strumień sterujący (typ 0x00), zaczynający się od SETTINGS. QPACK (RFC 9204) zastępuje HPACK. Zmiany tablicy dynamicznej płyną osobnym strumieniem enkodera (0x02), a potwierdzenia strumieniem dekodera (0x03). Bez tego rozdziału zgubiony pakiet z aktualizacją tablicy blokowałby wszystkie żądania.\n\nStrumień żądania odwołujący się do jeszcze nieodebranego wpisu jest zablokowany. Ich liczbę ogranicza SETTINGS_QPACK_BLOCKED_STREAMS, a domyślna pojemność tablicy dynamicznej wynosi 0.',{diagram:'qpack'}),
b('USAGE','Ramki HTTP/3 są prostsze niż w HTTP/2','HTTP/3 ma ramki DATA (0x00), HEADERS (0x01), SETTINGS (0x04) i GOAWAY (0x07); push w praktyce zniknął z przeglądarek. Nie ma tu CONTINUATION, WINDOW_UPDATE ani PING: kontrolę przepływu, utrzymanie połączenia i resetowanie strumieni realizuje QUIC (MAX_STREAM_DATA, RESET_STREAM, STOP_SENDING). Priorytety opisuje RFC 9218 (pole Priority, PRIORITY_UPDATE).\n\nW Javie od JDK 26 (JEP 517) java.net.http.HttpClient obsługuje HTTP/3. Typowy backend Spring zostawia jednak HTTP/3 na krawędzi, a do aplikacji idzie h2 albo HTTP/1.1.',{code:`// JDK 26+: sprawdź Javadoc swojej wersji (JEP 517).
var client = HttpClient.newBuilder()
    .version(HttpClient.Version.HTTP_3)
    .build();
var req = HttpRequest.newBuilder(URI.create("https://atlas.example/health"))
    .setOption(HttpOption.H3_DISCOVERY,
               HttpOption.Http3DiscoveryMode.ANY) // lub ALT_SVC, HTTP_3_URI_ONLY
    .build();
var resp = client.send(req, BodyHandlers.ofString());
System.out.println(resp.version()); // HTTP_3 albo fallback HTTP_2`}),
b('PITFALL','0-RTT przyspiesza, ale może zostać powtórzone','Przy wznowieniu sesji klient może wysłać żądanie w 0-RTT, zanim handshake się zakończy. Takie dane atakujący może powtórzyć (replay). TLS 1.3 nie daje tu ochrony przed powtórzeniem na poziomie aplikacji.\n\nRFC 8470: pośrednik przekazujący żądanie z early data dodaje Early-Data: 1, a serwer może odpowiedzieć 425 Too Early. Klient ponawia wtedy po pełnym handshake’u. Na krawędzi dopuszczaj 0-RTT tylko dla bezpiecznych, idempotentnych żądań, a zapisy chroń kluczem idempotencji.'),
b('NOTE','Migracja połączenia, load balancery i obserwowalność','QUIC identyfikuje połączenie przez Connection ID, nie 5-tuple. Telefon może zmienić Wi-Fi na LTE bez nowego handshake’u, po walidacji ścieżki (PATH_CHALLENGE). Load balancer L4 hashujący po adresie i porcie rozrzuci wtedy pakiety po złych instancjach; potrzebny jest routing po Connection ID (QUIC-LB) albo terminacja na brzegu.\n\nDla blue teamu ważne jest, że ładunek i większość nagłówków QUIC są szyfrowane, a inspekcja TLS w proxy nie działa jak dla TCP. Wiele firm celowo blokuje UDP/443, żeby wymusić ruch przez inspekcję; zapisz to w polityce, zamiast uznawać za awarię. Do analizy własnego ruchu używaj qlog i SSLKEYLOGFILE w Wiresharku na labie.',{diagram:'diagnosis'}),
b('CODE_WRONG','Endpoint zapisu przyjmuje early data bez kontroli','Krawędź ma włączone 0-RTT, a kontroler płatności nie rozróżnia żądań z early data. Powtórzony datagram może utworzyć drugą płatność, zanim aplikacja zobaczy jakikolwiek błąd.',{code:`# nginx: 0-RTT włączone globalnie
ssl_early_data on;
# brak proxy_set_header Early-Data $ssl_early_data;

@PostMapping("/payments")
Payment pay(@RequestBody PayCmd cmd) {
    return payments.create(cmd); // replay = duplikat
}`}),
b('CODE_RIGHT','Przekaż sygnał i odrzuć niebezpieczne early data','Krawędź przekazuje Early-Data: 1, a filtr odrzuca metody nieidempotentne kodem 425. Klient ponowi żądanie po zakończeniu handshake’u. Klucz idempotencji chroni dodatkowo przed powtórzeniami z innych przyczyn.',{code:`# nginx
ssl_early_data on;
proxy_set_header Early-Data $ssl_early_data;

@Component
class TooEarlyFilter extends OncePerRequestFilter {
  private static final Set<String> SAFE = Set.of("GET", "HEAD", "OPTIONS");
  @Override
  protected void doFilterInternal(HttpServletRequest rq, HttpServletResponse rs,
                                  FilterChain chain) throws IOException, ServletException {
    if ("1".equals(rq.getHeader("Early-Data")) && !SAFE.contains(rq.getMethod())) {
      rs.setStatus(425); // Too Early, RFC 8470
      return;
    }
    chain.doFilter(rq, rs);
  }
}`}),
b('SUMMARY','Kryteria odbioru wdrożenia HTTP/3','Wdrożenie jest gotowe, gdy: UDP/443 jest otwarty tam, gdzie powinien; Alt-Svc lub rekord HTTPS ogłasza h3; fallback do h2 działa i jest monitorowany; load balancer obsługuje migrację połączeń albo HTTP/3 kończy się na brzegu; 0-RTT jest ograniczone do bezpiecznych żądań; logi krawędzi zapisują wersję protokołu. Nie oceniaj zysku po jednym teście z szybkiego łącza.\n\nCertyfikaty: Network+ (porty i protokoły, UDP/443), Security+ (szyfrowanie w tranzycie, replay), CCNA (polityki firewall).\n\nŹródła:\nHTTP/3, RFC 9114 — https://www.rfc-editor.org/rfc/rfc9114.html\nQPACK, RFC 9204 — https://www.rfc-editor.org/rfc/rfc9204.html\nQUIC, RFC 9000 — https://www.rfc-editor.org/rfc/rfc9000.html\nAlt-Svc, RFC 7838 — https://www.rfc-editor.org/rfc/rfc7838.html\nHTTPS RR, RFC 9460 — https://www.rfc-editor.org/rfc/rfc9460.html\nEarly-Data i 425, RFC 8470 — https://www.rfc-editor.org/rfc/rfc8470.html\nJEP 517 — https://openjdk.org/jeps/517')
];
const cases=[
['Biuro bez h3','W domu DevTools pokazuje h3, w biurze zawsze h2, a odpowiedzi mają Alt-Svc z h3.','Sieć firmowa najpewniej blokuje UDP/443 i klient wraca do TCP','Sprawdzić politykę firewalla i proxy dla UDP/443 z biura oraz log net-export klienta','Polityka jest udokumentowana, a fallback h2 działa bez błędów dla użytkowników','Brak h3 w jednej sieci nie musi oznaczać błędu serwera.'],
['Brak ogłoszenia','Serwer nasłuchuje na UDP/443, ale żadna przeglądarka nie próbuje QUIC.','Klient nie dostaje informacji o alternatywie HTTP/3','Odczytać nagłówki odpowiedzi h2 pod kątem Alt-Svc i sprawdzić rekord DNS HTTPS','Odpowiedzi lub DNS ogłaszają h3, a kolejne połączenia używają QUIC','Przeglądarka nie skanuje portów UDP na własną rękę.'],
['Zamknięty UDP w chmurze','Alt-Svc ogłasza h3, lecz security group przepuszcza tylko TCP/443.','Ogłoszona alternatywa jest nieosiągalna i każdy klient traci czas na próbę','Porównać reguły security group i listenera LB z ogłoszonym portem UDP','UDP/443 jest otwarty albo ogłoszenie zostało usunięte, a czas pierwszego bajtu nie rośnie','Ogłaszaj tylko to, co da się osiągnąć.'],
['Rozrzucone pakiety','Po przejściu telefonu z Wi-Fi na LTE połączenia h3 zrywają się za load balancerem L4.','Load balancer kieruje po 5-tuple, więc migracja trafia na inną instancję','Sprawdzić algorytm hashowania LB i to, czy routing uwzględnia Connection ID','Po zmianie sieci połączenie trwa albo kończy się na brzegu terminującym QUIC','QUIC identyfikuje połączenie przez Connection ID.'],
['Podwójna płatność','Po wznowieniu sesji pojawiają się dwie identyczne płatności z tym samym czasem.','Żądanie zapisu przyjęto w 0-RTT i zostało powtórzone','Sprawdzić log krawędzi pod kątem early data i obecność Early-Data w żądaniu do aplikacji','Zapisy z early data dostają 425 albo są chronione kluczem idempotencji','0-RTT nie chroni przed replay na poziomie aplikacji.'],
['Brak nagłówka Early-Data','Krawędź akceptuje 0-RTT, ale aplikacja nigdy nie widzi Early-Data: 1.','Pośrednik nie przekazuje sygnału early data do backendu','Przejrzeć konfigurację proxy pod kątem przekazywania zmiennej early data','Backend otrzymuje Early-Data: 1 dla żądań z 0-RTT i reaguje zgodnie z polityką','Bez sygnału aplikacja nie odróżni early data.'],
['Zablokowane strumienie QPACK','Pod stratą pakietów kilka żądań czeka mimo dobrego łącza dla innych strumieni.','Żądania odwołują się do wpisów QPACK, które jeszcze nie dotarły','Porównać w qlog stan strumienia enkodera i liczbę zablokowanych strumieni','Liczba zablokowanych strumieni mieści się w SETTINGS_QPACK_BLOCKED_STREAMS, a opóźnienia znikają po dostarczeniu wpisu','Tablica dynamiczna może tworzyć zależność między strumieniami.'],
['Zbyt długie ma','Po wyłączeniu HTTP/3 klienci przez dobę próbują QUIC i wracają z opóźnieniem.','Klienci pamiętają starą alternatywę z dużym ma','Odczytać wcześniejsze wartości Alt-Svc i czas ich ogłoszenia','Wyłączanie poprzedza krótkie ma albo clear, a próby QUIC wygasają','Planuj wycofanie zmian razem z czasem życia wpisów.'],
['h3 do backendu?','Dokumentacja twierdzi, że aplikacja Spring działa na HTTP/3, bo CDN pokazuje h3.','Pomylono protokół na krawędzi z protokołem do aplikacji','Zebrać wersję protokołu osobno dla klient–CDN i CDN–origin','Dokumentacja opisuje oba odcinki zgodnie z logami','Każdy odcinek za pośrednikiem to osobne połączenie.'],
['Wolniej po h3','Test syntetyczny z serwerowni pokazuje gorszy czas h3 niż h2.','Pomiar z szybkiego, bezstratnego łącza nie pokazuje zalet QUIC','Porównać rozkłady RUM z sieci mobilnych i stratnych z testem syntetycznym','Decyzja opiera się na percentylach użytkowników z różnych sieci','QUIC zyskuje najbardziej przy stratach i zmianach sieci.'],
['Zbyt agresywny limit','Krawędź ogranicza UDP do kilku pakietów na sekundę na klienta i pierwszy lot się zatrzymuje.','Limit ruchu UDP przycina handshake QUIC','Porównać licznik odrzuconych pakietów UDP z czasem handshake’u','Limity chronią przed zalewem, nie zrywając poprawnych handshake’ów','Ochrona DDoS dla UDP wymaga strojenia pod QUIC.'],
['Brak wersji w logach','Incydent: nie wiadomo, czy błędy dotyczyły klientów h2 czy h3.','Logi dostępu nie zapisują wersji protokołu','Sprawdzić format logu krawędzi i pola przekazywane do SIEM','Każdy wpis zawiera wersję HTTP, co pozwala filtrować incydent','Bez danych nie rozdzielisz przyczyn.'],
['Inspekcja omija ruch','Proxy z inspekcją TLS nie widzi części ruchu stacji, która łączy się na UDP/443.','Ruch QUIC omija kontrolę zaprojektowaną dla TCP','Zestawić logi firewalla dla UDP/443 z listą przeglądarek i ich polityk','Polityka jawnie blokuje albo dopuszcza QUIC, a SOC wie, gdzie ma widoczność','Decyzja o QUIC to decyzja o widoczności.'],
['Certyfikat innego hosta','Alt-Svc wskazuje alt.atlas.example, a klient odrzuca połączenie h3.','Certyfikat alternatywy nie jest ważny dla originu','Sprawdzić SAN certyfikatu podawanego na UDP pod kątem nazwy originu','Certyfikat na alternatywie obejmuje origin i połączenie h3 przechodzi','Alternatywa nie zmienia tożsamości originu.'],
['GOAWAY przy wdrożeniu','Podczas restartu instancji klienci h3 dostają błędy dla nowych żądań na starym połączeniu.','Klient lub serwer nie obsługuje wygaszania połączenia przez GOAWAY','Sprawdzić, czy serwer wysyła GOAWAY przed zamknięciem i czy klient otwiera nowe połączenie','Restart kończy przyjęte żądania i przenosi nowe na świeże połączenie','Wygaszanie wymaga współpracy obu stron.'],
['Retry POST po resecie','Klient ponawia POST po RESET_STREAM bez klucza idempotencji i tworzy duplikat.','Ponowienie zapisu nie ma kontraktu idempotencji','Sprawdzić kod błędu resetu oraz obecność Idempotency-Key w żądaniu','Ponowienie korzysta z klucza, a serwer zwraca wynik pierwszej operacji','Wersja HTTP nie zastępuje idempotencji.'],
['Mylący wykres strat','Dashboard pokazuje straty TCP, choć większość ruchu przeszła na QUIC.','Metryki obejmują tylko jeden transport','Porównać udział h3 w logach z zakresem metryk sieciowych','Dashboard pokazuje osobno metryki TCP i QUIC','Zmiana transportu zmienia źródła telemetrii.'],
['Przeciążony serwer na UDP','Po włączeniu h3 rośnie zużycie CPU krawędzi przy tym samym ruchu.','Szyfrowanie i obsługa QUIC w przestrzeni użytkownika kosztują więcej CPU','Zmierzyć CPU na żądanie dla h2 i h3 oraz włączenie GSO/GRO','Planowanie pojemności uwzględnia koszt CPU QUIC','QUIC zwykle działa poza jądrem.'],
['Pierwsze wejście bez h3','Nowi użytkownicy zawsze zaczynają od h2 mimo poprawnego Alt-Svc.','Bez rekordu HTTPS klient poznaje h3 dopiero po pierwszej odpowiedzi','Sprawdzić rekord DNS HTTPS z alpn h3 i wsparcie klienta','Rekord HTTPS jest opublikowany, a pierwsze połączenia mogą użyć h3','Alt-Svc działa od drugiego połączenia.'],
['Clear nie działa','Po wysłaniu Alt-Svc: clear klienci nadal próbują h3 na innym originie.','Clear dotyczy tylko originu, którego odpowiedź go niesie','Sprawdzić, z jakiego originu wysłano clear i które originy mają wpisy','Każdy origin, z którego wycofano h3, wysłał clear lub krótkie ma','Pamięć Alt-Svc jest per origin.']
];
const facts=[
['Który dokument definiuje HTTP/3?','RFC 9114','RFC 9113','RFC 7540','RFC 2616','RFC 9113 to HTTP/2.'],
['Nad jakim protokołem transportowym działa QUIC?','UDP','TCP','SCTP','ICMP','QUIC sam realizuje niezawodność nad UDP.'],
['Jaki port i protokół trzeba zwykle otworzyć dla HTTP/3?','UDP/443','TCP/80','UDP/53','TCP/8443','HTTP/3 zwykle używa tego samego numeru portu co HTTPS, ale UDP.'],
['Która wersja TLS jest wbudowana w QUIC?','TLS 1.3','TLS 1.2','SSL 3.0','TLS 1.0','RFC 9001 opisuje użycie TLS 1.3 w QUIC.'],
['Jaki mechanizm kompresji pól używa HTTP/3?','QPACK','HPACK','gzip','Brotli','QPACK zaprojektowano pod niezależne strumienie.'],
['Jaki identyfikator ALPN oznacza HTTP/3?','h3','h2','http/1.1','quic','Ten sam token pojawia się w Alt-Svc i w rekordzie HTTPS.'],
['Jaka jest domyślna wartość ma w Alt-Svc?','86400 sekund','3600 sekund','0 sekund','7 dni','Bez ma wpis żyje 24 godziny.'],
['Co oznacza Alt-Svc: clear?','Usunięcie alternatyw dla tego originu','Wyczyszczenie cache HTTP','Reset połączenia TCP','Usunięcie ciasteczek','Clear dotyczy wpisów Alt-Svc.'],
['Który rekord DNS pozwala ogłosić h3 przed pierwszym połączeniem?','HTTPS (RFC 9460)','MX','PTR','CAA','Zawiera m.in. parametr alpn.'],
['Jakie ID mają strumienie żądań inicjowane przez klienta?','0, 4, 8…','1, 3, 5…','2, 6, 10…','Tylko 0','Dwa najmłodsze bity 00 oznaczają dwukierunkowy strumień klienta.'],
['Czym rozpoczyna się strumień sterujący HTTP/3?','Ramką SETTINGS','Ramką DATA','Ramką GOAWAY','Ramką HEADERS','SETTINGS musi być pierwszą ramką strumienia sterującego.'],
['Czy HTTP/3 ma ramkę WINDOW_UPDATE?','Nie, kontrolę przepływu daje QUIC','Tak, identyczną jak HTTP/2','Tak, ale tylko dla push','Tylko dla strumienia 0','QUIC używa MAX_DATA i MAX_STREAM_DATA.'],
['Co sygnalizuje status 425?','Too Early: żądanie z early data odrzucone','Brak autoryzacji','Przekroczony limit żądań','Konflikt wersji','Klient może ponowić po zakończeniu handshake’u.'],
['Jaki nagłówek dodaje pośrednik dla żądania z 0-RTT według RFC 8470?','Early-Data: 1','Upgrade: h3','Alt-Used','Retry-After','Dzięki temu origin może podjąć decyzję.'],
['Jakie główne ryzyko niesie 0-RTT?','Możliwość powtórzenia żądania (replay)','Brak szyfrowania','Wyłączenie certyfikatów','Utrata semantyki metod','Dlatego ogranicza się je do żądań bezpiecznych.'],
['Przez co QUIC identyfikuje połączenie?','Connection ID','Wyłącznie 5-tuple','Numer portu klienta','Adres MAC','Dzięki temu możliwa jest migracja.'],
['Ile razy więcej bajtów serwer QUIC może wysłać przed walidacją adresu?','3','1','10','2','Limit antyamplifikacyjny z RFC 9000.'],
['Jaki minimalny rozmiar ma datagram UDP z pakietem Initial klienta?','1200 B','576 B','1500 B','64 B','Wypełnienie wspiera limit amplifikacji i sprawdzenie MTU.'],
['Od której wersji JDK HttpClient obsługuje HTTP/3 (JEP 517)?','JDK 26','JDK 11','JDK 17','JDK 21','Na starszych JDK klient pozostaje przy h2 lub HTTP/1.1.'],
['Czy utrata pakietu jednego strumienia QUIC wstrzymuje inne strumienie?','Nie, jeśli nie zależą od zgubionych danych','Tak, zawsze wszystkie','Tak, ale tylko POST','Tylko przy TLS 1.2','Wyjątkiem są zależności QPACK i wspólna kontrola przeciążenia.']
];
const inputs=[[1200,3000],[2400,9000],[1200,5200],[1350,4000],[3600,8000],[1200,3600],[2400,7300],[1500,6000],[4800,12000],[1252,3756]];
const drills=inputs.map(([received,flight],i)=>{
 const budget=3*received;
 const sendNow=Math.min(flight,budget);
 const wait=Math.max(0,flight-budget);
 return {
  prompt:'Amplifikacja '+(i+1)+' — oblicz budżet serwera QUIC.\nPrzed walidacją adresu serwer odebrał od klienta '+received+' B w datagramach UDP. Pierwszy lot serwera (Initial + Handshake z certyfikatem) ma '+flight+' B. Model: limit 3× odebrane bajty, liczone są całe datagramy UDP, bez retransmisji.',
  hint:'Budżet = 3 × odebrane bajty. Teraz wysłane = min(lot, budżet), reszta czeka na kolejne bajty klienta lub walidację adresu.',
  solution:'Budżet przed walidacją: '+budget+' B. Serwer wyśle teraz '+sendNow+' B, a '+wait+' B musi poczekać. '+(wait>0?'Duży łańcuch certyfikatów dodaje tu opóźnienie; pomaga krótszy łańcuch lub kompresja certyfikatów.':'Pierwszy lot mieści się w limicie.')+' To model liczbowy, nie zapis prawdziwego handshake’u.',
  questions:[
   ['Amplifikacja '+(i+1)+' — ile bajtów serwer może wysłać przed walidacją adresu?',budget,[received,2*received,4*received],'Limit RFC 9000 to trzykrotność odebranych bajtów.'],
   ['Amplifikacja '+(i+1)+' — ile bajtów pierwszego lotu musi poczekać?',wait,[flight,Math.abs(flight-received),wait+600],'Odejmij budżet od rozmiaru lotu; wynik nie może być ujemny.']
  ]
 };
});
makeLesson({
out:process.argv[2]||'src/main/resources/content/_ns_06_http/09_Http3OverQuic.json',
prefix:'ns06-09',seed:60609,theory,cases,facts,drills,
diagrams:[
 ['layers','Ta sama semantyka, inny transport',[
 ['HTTP/1.1 i HTTP/2','TLS 1.2/1.3 nad TCP','Jedna kolejka bajtów TCP'],
 ['HTTP/3','QPACK + ramki HTTP/3','Semantyka bez zmian'],
 ['QUIC nad UDP','TLS 1.3 wbudowany','Niezależne strumienie']
 ],'Utrata pakietu w QUIC wstrzymuje tylko strumienie, których dane zginęły.'],
 ['discovery','Odkrywanie HTTP/3 przez klienta',[
 ['Pierwsze połączenie','TCP + TLS, ALPN h2','Odpowiedź: Alt-Svc h3'],
 ['Kolejne połączenie','QUIC na UDP/443','Lub od razu: DNS HTTPS'],
 ['UDP zablokowany','Fallback do h2','h3 oznaczone jako zepsute']
 ],'Alt-Svc jest pamiętany per origin przez ma sekund; clear usuwa wpisy.'],
 ['qpack','Strumienie jednego połączenia HTTP/3',[
 ['Żądania','Dwukierunkowe: 0, 4, 8','HEADERS + DATA'],
 ['Sterujący','Jednokierunkowy typ 0x00','SETTINGS, GOAWAY'],
 ['QPACK','Enkoder 0x02, dekoder 0x03','Aktualizacje tablicy']
 ],'Żądanie odwołujące się do brakującego wpisu QPACK jest zablokowane.'],
 ['diagnosis','Gdzie szukać przyczyny braku h3',[
 ['Ogłoszenie','Alt-Svc, rekord HTTPS','Wartość ma i clear'],
 ['Droga','UDP/443: FW, SG, LB','Routing po Connection ID'],
 ['Klient i aplikacja','Fallback, 0-RTT, 425','Wersja protokołu w logach']
 ],'Brak h3 w sieci firmowej bywa świadomą polityką, nie awarią.']
]});
