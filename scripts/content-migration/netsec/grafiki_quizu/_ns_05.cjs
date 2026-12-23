module.exports = {
  '01': [
    { plik: 'zimna', pytania: [1, 2, 3, 68, 77, 78, 93, 94, 43, 44, 45], svg: ['skala', {
      title: 'Skąd się biorą 53 ms?',
      alt: 'Resolver z pustą pamięcią pyta trzy serwery po kolei, więc czasy się dodają.',
      parts: [{ label: '1 ms', sub: 'do resolvera', tone: 'net' }, { label: '18 ms', sub: 'serwer główny', tone: 'host' }, { label: '25 ms', sub: 'serwer example', tone: 'vio' }, { label: '9 ms', sub: 'serwer strefy', tone: 'ok' }],
      marks: [{ part: 1, at: 0, label: 'pytanie 1', tone: 'host' }, { part: 2, at: 0, label: 'pytanie 2', tone: 'vio' }, { part: 3, at: 0, label: 'pytanie 3', tone: 'ok' }, { part: 3, at: 1, label: 'razem 53 ms', tone: 'no' }],
      note: 'Każde pytanie zależy od poprzedniej odpowiedzi, dlatego nie można ich wysłać naraz.' }] },
    { plik: 'pamiec', pytania: [95, 96, 99, 52, 53, 54, 55, 56, 57], svg: ['warstwy', {
      title: 'Co resolver jeszcze pamięta?',
      alt: 'Im więcej zostało w pamięci, tym mniej pytań trzeba wysłać.',
      rows: [{ name: 'nic', desc: 'trzy pytania od początku', tag: '53 ms', tone: 'no' }, { name: 'delegację (doba)', desc: 'jedno pytanie do serwera strefy', tag: '10 ms', tone: 'host' }, { name: 'adresy A (60 s)', desc: 'żadnego pytania', tag: '1 ms', tone: 'ok' }],
      note: 'Każdy rekord wygasa według własnego TTL.' }] },
    { plik: 'bledy', pytania: [7, 8, 9, 10, 11, 12, 16, 17, 18, 49, 50, 51, 65, 66], svg: ['warstwy', {
      title: 'Co mówi kod odpowiedzi?',
      alt: 'Tylko NXDOMAIN oznacza, że nazwa nie istnieje.',
      rows: [{ name: 'NXDOMAIN', desc: 'nazwy nie ma: literówka lub brak wpisu', tag: 'popraw nazwę', tone: 'no' }, { name: 'NOERROR, pusto', desc: 'nazwa jest, brakuje rekordu tego typu', tag: 'dodaj typ', tone: 'host' }, { name: 'SERVFAIL', desc: 'resolver nie zdołał sprawdzić', tag: 'resolver', tone: 'vio' }, { name: 'REFUSED', desc: 'serwer nie chce odpowiadać', tag: 'uprawnienia', tone: 'net' }],
      note: 'Java zgłasza za każdym razem UnknownHostException.' }] },
    { plik: 'negatywna', pytania: [4, 5, 6, 67, 97, 98], svg: ['skala', {
      title: 'Jak długo widać stary błąd?',
      alt: 'Rekord dodany po minucie jest niewidoczny jeszcze przez cztery minuty.',
      parts: [{ label: '60 s', sub: 'rekordu nie ma', tone: 'no' }, { label: '240 s', sub: 'jest, ale go nie widać', tone: 'host' }, { label: 'potem', sub: 'nowe pytanie', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'NXDOMAIN', tone: 'no' }, { part: 1, at: 0, label: 'dodano rekord', tone: 'net' }, { part: 2, at: 0, label: 'po 300 s', tone: 'ok' }],
      note: 'min(TTL rekordu SOA, pole minimum) = min(3600, 300).' }] },
    { plik: 'flagi', pytania: [19, 20, 21, 61, 62, 85, 86, 87, 88, 89, 90], svg: ['warstwy', {
      title: 'Kto odpowiada? Zobacz we flagach',
      alt: 'Bit AA ma serwer strefy, a RA resolver.',
      rows: [{ name: '0x0100', desc: 'RD: klient prosi o pełną odpowiedź', tag: 'pytanie', tone: 'net' }, { name: '0x8000', desc: 'QR: zapytaj następny serwer', tag: 'delegacja', tone: 'brak' }, { name: '0x8400', desc: 'QR + AA: serwer, który ma strefę', tag: 'serwer strefy', tone: 'ok' }, { name: '0x8180', desc: 'QR + RD + RA: resolver', tag: 'resolver', tone: 'vio' }, { name: '0x8183', desc: 'to samo, na końcu kod 3', tag: 'NXDOMAIN', tone: 'no' }],
      note: 'QR = 8000, AA = 0400, RD = 0100, RA = 0080.' }] },
    { plik: 'rozmiar', pytania: [64, 81, 82, 83, 84, 79, 100], svg: ['skala', {
      title: 'Z czego składa się pytanie?',
      alt: 'Nagłówek, nazwa oraz typ i klasa dają 35 bajtów, a OPT dodaje jedenaście.',
      parts: [{ label: '12 B', sub: 'nagłówek', tone: 'net' }, { label: '19 B', sub: '4 + 6 + 8 + 1', tone: 'ok' }, { label: '4 B', sub: 'typ i klasa', tone: 'host' }, { label: '11 B', sub: 'OPT', tone: 'vio' }],
      marks: [{ part: 1, at: 0, label: 'bajt 12', tone: 'ok' }, { part: 2, at: 1, label: '35 B', tone: 'host' }, { part: 3, at: 1, label: '46 B', tone: 'vio' }],
      note: 'Odpowiedź powtarza pierwsze 35 B i dodaje rekordy: 17 + 16 + 16 = 84 B.' }] },
    { plik: 'wskazniki', pytania: [71, 72, 91, 92], svg: ['skala', {
      title: 'Dokąd prowadzi wskaźnik?',
      alt: 'Wskaźnik podaje numer bajtu, od którego trzeba czytać nazwę.',
      parts: [{ label: '03 api', sub: '4 bajty', tone: 'net' }, { label: '05 atlas', sub: '6 bajtów', tone: 'ok' }, { label: '07 example 00', sub: '9 bajtów', tone: 'ok' }, { label: '16 B', sub: 'typ, klasa, CNAME', tone: 'brak' }, { label: '02 lb c0 10', sub: 'w rekordzie CNAME', tone: 'host' }],
      marks: [{ part: 0, at: 0, label: 'c0 0c = 12', tone: 'net' }, { part: 1, at: 0, label: 'c0 10 = 16', tone: 'ok' }, { part: 4, at: 0, label: 'c0 2f = 47', tone: 'host' }],
      note: 'c0 mówi „to wskaźnik”. Liczbą jest dopiero reszta.' }] },
    { plik: 'droga', pytania: [31, 32, 33, 34, 35, 36, 37, 38, 39, 74], svg: ['warstwy', {
      title: 'Kto czyta plik hosts?',
      alt: 'dig pokazuje tylko DNS, dlatego może różnić się od aplikacji.',
      rows: [{ name: 'dig', desc: 'pyta serwer DNS wprost', tag: 'nie czyta', tone: 'host' }, { name: 'getent', desc: 'idzie drogą systemu', tag: 'czyta zawsze', tone: 'ok' }, { name: 'Java InetAddress', desc: 'system i pamięć JVM (30 s)', tag: 'czyta', tone: 'ok' }, { name: 'DnsNameResolver', desc: 'własny kod Netty', tag: 'raz', tone: 'no' }],
      note: 'Sprawdzaj na hoście aplikacji, nie na laptopie.' }] },
    { plik: 'tcp', pytania: [13, 14, 15, 63, 69, 70], svg: ['przeplyw', {
      title: 'Dlaczego ginie tylko duża odpowiedź?',
      alt: 'Obcięta odpowiedź wymaga powtórzenia przez TCP, a zapora je blokuje.',
      steps: [{ code: 'UDP/53', lines: ['klient', 'pyta'], tone: 'net' }, { code: 'TC=1', lines: ['odpowiedź się', 'nie mieści'], tone: 'host' }, { code: 'TCP/53', lines: ['klient pyta', 'jeszcze raz'], tone: 'net' }, { code: 'zapora', lines: ['połączenie wisi', 'do limitu'], tone: 'no' }],
      note: 'Sprawdzisz to jednym poleceniem: dig +tcp.' }] },
    { plik: 'timeout', pytania: [46, 47, 48], svg: ['skala', {
      title: 'Dlaczego dokładnie 5 sekund?',
      alt: 'System czeka pięć sekund na pierwszy serwer i dopiero potem pyta drugi.',
      parts: [{ label: '5 s', sub: 'pierwszy serwer milczy', tone: 'no' }, { label: 'kilka ms', sub: 'drugi odpowiada', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pytanie', tone: 'net' }, { part: 1, at: 0, label: 'limit glibc', tone: 'host' }],
      note: 'Zapytaj każdy serwer z listy osobno: dig @adres.' }] },
    { plik: 'podszycie', pytania: [40, 41, 42, 80], svg: ['przeplyw', {
      title: 'Co musi się zgadzać?',
      alt: 'Resolver przyjmuje odpowiedź tylko wtedy, gdy pasują adresy, port i identyfikator.',
      steps: [{ code: 'adres', lines: ['odpowiada ten,', 'kogo pytano'], tone: 'net' }, { code: 'port', lines: ['losowy,', '16 bitów'], tone: 'host' }, { code: 'ID', lines: ['losowe,', '16 bitów'], tone: 'host' }, { code: 'przyjęta', lines: ['gdy zgadza się', 'wszystko'], tone: 'ok' }],
      note: 'Sam identyfikator da się zgadnąć: ma 65 536 wartości.' }] },
  ],
  '02': [
    { plik: 'cname', pytania: [1, 2, 3, 4, 5, 6, 64], svg: ['przeplyw', {
      title: 'Gdzie zniknął rekord TXT?',
      alt: 'CNAME odsyła każde pytanie pod inną nazwę, więc rekord obok niego jest niewidoczny.',
      steps: [{ code: 'www TXT ?', lines: ['resolver pyta', 'o weryfikację'], tone: 'net' }, { code: 'CNAME lb', lines: ['odpowiedź: szukaj', 'pod inną nazwą'], tone: 'host' }, { code: 'lb TXT ?', lines: ['resolver idzie', 'do celu'], tone: 'net' }, { code: 'brak', lines: ['nasz TXT został', 'przy www'], tone: 'no' }],
      note: 'Domena główna ma SOA i NS, dlatego CNAME nie może tam stać.' }] },
    { plik: 'spf', pytania: [7, 8, 9, 69, 78, 89, 90, 99], svg: ['skala', {
      title: 'Ile razy SPF pyta DNS?',
      alt: 'Jedenaste zapytanie przekracza limit, więc cały rekord przestaje działać.',
      parts: [{ label: '7', sub: 'include', tone: 'host' }, { label: '2', sub: 'a oraz mx', tone: 'net' }, { label: '1', sub: 'exists', tone: 'vio' }, { label: '1', sub: 'redirect', tone: 'no' }],
      marks: [{ part: 2, at: 1, label: 'limit: 10', tone: 'host' }, { part: 3, at: 1, label: '11: permerror', tone: 'no' }],
      note: 'ip4, ip6 i all nie pytają DNS, więc się nie liczą.' }] },
    { plik: 'poczta', pytania: [10, 11, 12, 40, 41, 42, 43, 44, 45, 70, 71, 72, 91, 92], svg: ['warstwy', {
      title: 'Gdzie leży który rekord poczty?',
      alt: 'Trzy rekordy TXT mają trzy różne miejsca i trzy zadania.',
      rows: [{ name: 'atlas.example', desc: 'SPF: kto może wysyłać, tylko jeden rekord', tag: 'v=spf1', tone: 'net' }, { name: 's1._domainkey', desc: 'DKIM: klucz do podpisu, osobny dla systemu', tag: 'p=klucz', tone: 'ok' }, { name: '_dmarc', desc: 'DMARC: co zrobić z niezgodną pocztą', tag: 'p=reject', tone: 'vio' }],
      note: 'RFC 9989 usunął pct. Do prób służy t=y.' }] },
    { plik: 'mx', pytania: [13, 14, 15, 65, 66, 85, 86], svg: ['warstwy', {
      title: 'Czy zapas działa po awarii mx1?',
      alt: 'Trzeci serwer jest aliasem pierwszego, więc pada razem z nim.',
      rows: [{ name: '10 mx1', desc: 'pierwszy wybór', tag: 'awaria', tone: 'no' }, { name: '20 mx2', desc: 'przejmuje pocztę', tag: 'działa', tone: 'ok' }, { name: '30 backup-mail', desc: 'CNAME prowadzi do mx1', tag: 'awaria', tone: 'no' }],
      note: 'Mniejsza liczba oznacza pierwszeństwo.' }] },
    { plik: 'srv', pytania: [16, 17, 18, 19, 20, 21, 67, 80, 87, 88, 100], svg: ['skala', {
      title: 'Jak klient wybiera serwer?',
      alt: 'Wagi dzielą ruch wewnątrz grupy, a wyższy priorytet czeka na awarię całej grupy.',
      parts: [{ label: 'dc1', sub: '60%', tone: 'ok' }, { label: 'dc2', sub: '30%', tone: 'net' }, { label: 'dc3', sub: '10%', tone: 'host' }, { label: 'dc-dr', sub: 'brak adresu', tone: 'no' }],
      marks: [{ part: 0, at: 0, label: 'priorytet 10', tone: 'ok' }, { part: 3, at: 0, label: 'priorytet 20: zapas', tone: 'no' }],
      note: 'Zapas bez rekordu A nie zadziała, a na co dzień nikt tego nie widzi.' }] },
    { plik: 'caa', pytania: [22, 23, 24, 25, 26, 27, 73, 93, 94], svg: ['warstwy', {
      title: 'Który rekord CAA obowiązuje?',
      alt: 'Urząd idzie w górę i zatrzymuje się przy pierwszym znalezionym zbiorze.',
      rows: [{ name: 'api', desc: 'własnego nie ma, więc szukaj wyżej', tag: 'brak', tone: 'brak' }, { name: 'atlas.example', desc: 'decyduje także dla api', tag: 'letsencrypt.org', tone: 'ok' }, { name: 'shop', desc: 'własny zbiór, wyżej się nie patrzy', tag: 'sectigo.com', tone: 'host' }],
      note: 'Zbiory się nie sumują.' }] },
    { plik: 'fcrdns', pytania: [28, 29, 30, 55, 56, 57, 76, 82, 95, 96], svg: ['przeplyw', {
      title: 'Czy droga powrotna się zgadza?',
      alt: 'Adres prowadzi do nazwy, a nazwa musi prowadzić z powrotem do tego samego adresu.',
      steps: [{ code: '…100.25', lines: ['łączy się', 'z odbiorcą'], tone: 'net' }, { code: 'PTR', lines: ['mail.atlas.example,', 'strefa dostawcy'], tone: 'host' }, { code: 'A ?', lines: ['nazwa nie ma', 'adresu'], tone: 'no' }, { code: 'odmowa', lines: ['krąg się', 'nie zamyka'], tone: 'no' }],
      note: 'Dla .80 działa: PTR wskazuje lb, a lb ma adres .80.' }] },
    { plik: 'odwrotna', pytania: [74, 75, 81, 83, 84], svg: ['warstwy', {
      title: 'Jak odwrócić adres?',
      alt: 'Nazwa odwrotna zaczyna się od końca adresu.',
      rows: [{ name: '198.51.100.80', desc: '80.100.51.198.in-addr.arpa', tag: '4 liczby', tone: 'net' }, { name: '2001:db8::80', desc: '0.8.0.0 … 8.b.d.0.1.0.0.2.ip6.arpa', tag: '32 cyfry', tone: 'vio' }],
      note: 'W IPv6 najpierw rozwiń skrót :: do pełnych zer.' }] },
    { plik: 'przejecie', pytania: [46, 47, 48, 58, 59, 60], svg: ['przeplyw', {
      title: 'Jak obcy przejmuje subdomenę?',
      alt: 'Alias pozostawiony po usuniętym zasobie może przejąć każdy, kto utworzy go ponownie.',
      steps: [{ code: 'CNAME', lines: ['promo wskazuje', 'zasób w chmurze'], tone: 'net' }, { code: 'zasób usunięty', lines: ['rekord DNS', 'zostaje'], tone: 'host' }, { code: 'obcy', lines: ['tworzy zasób', 'o tej nazwie'], tone: 'no' }, { code: 'nasza domena', lines: ['pokazuje', 'cudzą treść'], tone: 'no' }],
      note: 'Najpierw usuń rekord DNS, potem zasób.' }] },
    { plik: 'soa', pytania: [49, 50, 51, 52, 53, 54], svg: ['warstwy', {
      title: 'Czy serwery mają tę samą strefę?',
      alt: 'Zapasowy serwer pobiera strefę tylko wtedy, gdy numer seryjny wzrósł.',
      rows: [{ name: 'numer ten sam', desc: 'treść zmieniona, zapas nic nie pobiera', tag: 'zwiększ numer', tone: 'no' }, { name: 'numer wyższy', desc: 'zapas pobiera nową strefę', tag: 'dobrze', tone: 'ok' }, { name: 'numer niższy na zapasie', desc: 'transfer nie działa', tag: 'sprawdź TCP/53', tone: 'host' }],
      note: 'Dwa serwery NS umieść w różnych sieciach.' }] },
    { plik: 'rdata', pytania: [62, 63, 97, 98], svg: ['skala', {
      title: 'Ile bajtów ma cel rekordu SRV?',
      alt: 'Trzy liczby zajmują sześć bajtów, a nazwa dziewiętnaście.',
      parts: [{ label: '2 B', sub: 'priorytet', tone: 'net' }, { label: '2 B', sub: 'waga', tone: 'host' }, { label: '2 B', sub: 'port', tone: 'vio' }, { label: '19 B', sub: 'dc1.atlas.example', tone: 'ok' }],
      marks: [{ part: 3, at: 0, label: '6 B', tone: 'vio' }, { part: 3, at: 1, label: '25 B', tone: 'ok' }],
      note: 'A ma 4 B, AAAA 16 B, a CNAME do lb.atlas.example 18 B.' }] },
  ],
  '03': [
    { plik: 'okno', pytania: [1, 2, 3, 19, 20, 21, 43, 44, 45, 73, 79, 85, 86], svg: ['skala', {
      title: 'Jak długo widać stary adres?',
      alt: 'Czasy trzech warstw się dodają, a najdłużej trzyma adres pula połączeń.',
      parts: [{ label: '300 s', sub: 'resolver', tone: 'net' }, { label: '30 s', sub: 'JVM', tone: 'host' }, { label: '1800 s', sub: 'pula połączeń', tone: 'no' }],
      marks: [{ part: 0, at: 0, label: 'zmiana rekordu', tone: 'ok' }, { part: 2, at: 1, label: '2130 s', tone: 'no' }],
      note: 'Przy 60 + 30 + 180 zmiana dociera w 270 s.' }] },
    { plik: 'zawsze', pytania: [4, 5, 6, 63, 74, 91, 92], svg: ['warstwy', {
      title: 'Co trzyma adres do restartu?',
      alt: 'Trzy miejsca nigdy nie pytają DNS ponownie.',
      rows: [{ name: 'ttl = -1', desc: 'JVM pamięta bez końca', tag: 'ustaw 30', tone: 'no' }, { name: 'static final', desc: 'InetSocketAddress utworzony raz', tag: 'twórz na nowo', tone: 'no' }, { name: 'max-lifetime = 0', desc: 'połączenia puli żyją bez limitu', tag: 'ustaw limit', tone: 'no' }],
      note: 'createUnresolved nie pomoże: zwykły Socket go odrzuci.' }] },
    { plik: 'obnizanie', pytania: [7, 8, 9, 70, 80, 83, 84], svg: ['skala', {
      title: 'Kiedy obniżyć TTL?',
      alt: 'Trzeba odczekać cały stary TTL, zanim zmieni się adres.',
      parts: [{ label: 'niedziela 10:00', sub: 'TTL 86 400 na 60', tone: 'host' }, { label: '24 godziny', sub: 'stare kopie wygasają', tone: 'net' }, { label: 'poniedziałek 10:00', sub: 'zmiana adresu', tone: 'ok' }],
      marks: [{ part: 2, at: 1, label: 'po 60 s nowy adres', tone: 'ok' }],
      note: 'Obniżenie pięć minut wcześniej nic nie da.' }] },
    { plik: 'odliczanie', pytania: [37, 38, 39, 66, 69, 81, 82], svg: ['skala', {
      title: 'Jaki TTL zobaczy klient?',
      alt: 'Resolver oddaje tylko czas, który pozostał do końca ważności rekordu.',
      parts: [{ label: '200 s', sub: 'już minęło', tone: 'brak' }, { label: '100 s', sub: 'zostało', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: '12:00:00', tone: 'net' }, { part: 1, at: 0, label: '12:03:20', tone: 'host' }, { part: 1, at: 1, label: '12:05:00', tone: 'no' }],
      note: 'Pytania klientów nie przedłużają tego czasu.' }] },
    { plik: 'ttl2', pytania: [76, 87, 88], svg: ['skala', {
      title: 'Dlaczego nowy adres widać po 2,4 s?',
      alt: 'Pamięć wygasa po dwóch sekundach, a następna próbka wypada w 2,4 sekundy.',
      parts: [{ label: '0,0', sub: 'pyta: .80', tone: 'net' }, { label: '0,6', sub: 'pamięć: .80', tone: 'brak' }, { label: '1,2', sub: 'pamięć: .80', tone: 'brak' }, { label: '1,8', sub: 'pamięć: .80', tone: 'brak' }, { label: '2,4', sub: 'pyta: .90', tone: 'ok' }, { label: '3,0', sub: 'pamięć: .90', tone: 'ok' }],
      marks: [{ part: 0, at: 0.8, label: 'zmiana: 0,3 s', tone: 'host' }, { part: 4, at: 0, label: 'koniec pamięci', tone: 'no' }],
      note: 'Dwa pytania do resolvera na sześć próbek.' }] },
    { plik: 'koszt', pytania: [13, 14, 15, 40, 41, 42, 64, 77, 89, 90, 97, 98], svg: ['warstwy', {
      title: 'Ile kosztuje krótka pamięć?',
      alt: 'Bez pamięci liczba zapytań rośnie razem z liczbą połączeń.',
      rows: [{ name: 'ttl = 0', desc: '500 połączeń/s × 40 instancji', tag: '20 000/s', tone: 'no' }, { name: 'ttl = 5', desc: '40 instancji × 12 nazw / 5', tag: '96/s', tone: 'host' }, { name: 'ttl = 30', desc: '40 instancji × 12 nazw / 30', tag: '16/s', tone: 'ok' }],
      note: 'Po restarcie pamięć jest pusta i wszyscy pytają naraz.' }] },
    { plik: 'blad', pytania: [10, 11, 12, 62, 93, 94, 99, 100], svg: ['skala', {
      title: 'Kiedy zniknie zapamiętany błąd?',
      alt: 'Brak nazwy pamięta najpierw resolver, a potem jeszcze przez chwilę Java.',
      parts: [{ label: '1 min', sub: 'rekordu nie ma', tone: 'no' }, { label: '14 min', sub: 'resolver pamięta brak', tone: 'host' }, { label: '10 s', sub: 'JVM pamięta błąd', tone: 'vio' }],
      marks: [{ part: 0, at: 0, label: '9:00', tone: 'no' }, { part: 1, at: 0, label: '9:01 rekord', tone: 'net' }, { part: 2, at: 0, label: '9:15', tone: 'host' }, { part: 2, at: 1, label: '9:15:10', tone: 'ok' }],
      note: 'Najpierw dodaj rekord, potem uruchom aplikację.' }] },
    { plik: 'awaria', pytania: [16, 17, 18, 34, 35, 36, 65, 71, 78, 95, 96], svg: ['warstwy', {
      title: 'Co się dzieje, gdy DNS nie działa?',
      alt: 'stale.ttl pozwala użyć ostatniego adresu, zamiast zgłaszać błąd.',
      rows: [{ name: 'wpis jest ważny', desc: 'JVM nie pyta DNS', tag: 'działa', tone: 'ok' }, { name: 'wygasł, stale = 0', desc: 'pyta i dostaje błąd', tag: 'UnknownHost', tone: 'no' }, { name: 'wygasł, stale = 10', desc: 'pyta, a po błędzie bierze stary adres', tag: 'działa', tone: 'host' }],
      note: 'Ustaw limit, bo przy długiej awarii stary adres może być nieprawdziwy.' }] },
    { plik: 'polaczenie', pytania: [22, 23, 24, 55, 56, 57, 58, 59, 60, 72], svg: ['warstwy', {
      title: 'Kto zapyta DNS po zmianie?',
      alt: 'Otwarte połączenie nie pyta DNS, dopóki nie zostanie zamknięte.',
      rows: [{ name: 'nowe połączenie', desc: 'pyta, gdy wygaśnie pamięć', tag: 'przechodzi', tone: 'ok' }, { name: 'pula JDBC', desc: 'dopiero po maxLifetime', tag: 'do 30 min', tone: 'host' }, { name: 'gRPC i HTTP/2', desc: 'jedno połączenie na wszystko', tag: 'bez limitu', tone: 'no' }, { name: 'telefon klienta', desc: 'własna biblioteka HTTP', tag: 'nieznane', tone: 'vio' }],
      note: 'Stary serwer wyłącz, gdy ruch na nim spadnie do zera.' }] },
    { plik: 'zapozno', pytania: [25, 26, 27, 61, 67, 68], svg: ['przeplyw', {
      title: 'Dlaczego ustawienie nie działa?',
      alt: 'JVM czyta politykę raz, przy pierwszym rozwiązaniu nazwy.',
      steps: [{ code: 'start JVM', lines: ['czyta plik', 'java.security'], tone: 'ok' }, { code: 'pierwsza nazwa', lines: ['polityka ustalona', 'na stałe'], tone: 'host' }, { code: 'Spring', lines: ['setProperty', 'po czasie'], tone: 'no' }, { code: 'ttl = 30', lines: ['zmiana', 'nie działa'], tone: 'no' }],
      note: 'Ustaw to w pliku albo w pierwszej linii main.' }] },
    { plik: 'rozne', pytania: [28, 29, 30, 31, 32, 33, 52, 53, 54], svg: ['warstwy', {
      title: 'Czyja to pamięć?',
      alt: 'Każda warstwa ma własne ustawienie i nie słucha pozostałych.',
      rows: [{ name: 'Windows', desc: 'ipconfig /displaydns', tag: 'TTL z DNS', tone: 'net' }, { name: 'systemd-resolved', desc: 'resolvectl statistics', tag: 'TTL z DNS', tone: 'net' }, { name: 'InetAddress', desc: 'networkaddress.cache.ttl', tag: '30 s', tone: 'host' }, { name: 'Netty', desc: 'DnsNameResolver, ttl min i max', tag: 'TTL z DNS', tone: 'vio' }],
      note: 'W kontenerze zwykle nie ma pamięci systemu.' }] },
  ],
  '04': [
    { plik: 'punkt', pytania: [1, 2, 3, 43, 44, 45, 52, 53, 54, 99], svg: ['warstwy', {
      title: 'Skąd zadano pytanie?',
      alt: 'Każde miejsce pyta inny serwer, więc odpowiedzi mogą się różnić.',
      rows: [{ name: 'laptop przez VPN', desc: 'resolver firmowy', tag: '198.51.100.82', tone: 'net' }, { name: 'węzeł klastra', desc: 'resolver węzła, inny niż w podzie', tag: 'może się różnić', tone: 'brak' }, { name: 'pod aplikacji', desc: 'resolver klastra pamięta błąd', tag: 'NXDOMAIN', tone: 'no' }],
      note: 'Liczy się tylko pomiar z miejsca, w którym działa aplikacja.' }] },
    { plik: 'wiek', pytania: [4, 5, 6, 78, 85, 86, 95, 96], svg: ['skala', {
      title: 'Co mówi TTL 212 przy SOA?',
      alt: 'Od zapamiętania błędu minęło 88 sekund, a pozostało 212.',
      parts: [{ label: '88 s', sub: 'minęło', tone: 'brak' }, { label: '212 s', sub: 'zostało', tone: 'no' }, { label: 'potem', sub: 'nowe pytanie', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'NXDOMAIN zapamiętany', tone: 'no' }, { part: 1, at: 0, label: 'pomiar dig', tone: 'net' }, { part: 2, at: 0, label: '300 s', tone: 'ok' }],
      note: 'Szybciej: usuń z pamięci tylko tę nazwę.' }] },
    { plik: 'podpis', pytania: [7, 8, 9, 65, 69, 87, 88, 98], svg: ['warstwy', {
      title: 'Co zmienia +cd?',
      alt: 'Jedyną różnicą jest sprawdzanie podpisów, więc to ono zawodzi.',
      rows: [{ name: 'bez +cd', desc: 'resolver sprawdza podpisy, 412 ms', tag: 'SERVFAIL', tone: 'no' }, { name: 'z +cd', desc: 'ta sama nazwa bez sprawdzania, 38 ms', tag: 'NOERROR', tone: 'ok' }, { name: 'EDE 7', desc: 'podpisy wygasły, naprawia właściciel strefy', tag: 'zgłoś', tone: 'host' }],
      note: 'Nie wyłączaj sprawdzania na stałe.' }] },
    { plik: 'pusty', pytania: [10, 11, 12, 13, 14, 15], svg: ['warstwy', {
      title: 'Co ukrywa pusty +short?',
      alt: 'Pusty wynik może mieć trzy różne przyczyny.',
      rows: [{ name: 'NXDOMAIN', desc: 'nazwy nie ma', tag: 'sprawdź nazwę', tone: 'no' }, { name: 'NOERROR, ANSWER 0', desc: 'brakuje rekordu tego typu', tag: 'sprawdź typ', tone: 'host' }, { name: 'SERVFAIL', desc: 'resolver nie zdołał odpowiedzieć', tag: 'spróbuj +cd', tone: 'vio' }],
      note: 'Zawsze zapisuj status z pełnego wyjścia dig.' }] },
    { plik: 'duza', pytania: [16, 17, 18, 68, 79, 89, 90], svg: ['skala', {
      title: 'Dlaczego dig przeszedł na TCP?',
      alt: 'Odpowiedź jest ponad dwa razy większa niż bufor UDP.',
      parts: [{ label: '1232 B', sub: 'tyle przyjmie UDP', tone: 'ok' }, { label: '1639 B', sub: 'nie zmieści się', tone: 'no' }],
      marks: [{ part: 0, at: 1, label: 'TC: powtórz przez TCP', tone: 'host' }, { part: 1, at: 1, label: '2871 B', tone: 'no' }],
      note: 'Zapora musi przepuszczać port 53 dla UDP i TCP.' }] },
    { plik: 'czekanie', pytania: [19, 20, 21, 22, 23, 24, 71, 72, 91, 92], svg: ['warstwy', {
      title: 'Ile trwa czekanie na martwy serwer?',
      alt: 'System po pięciu sekundach pyta następny serwer, a całą listę przechodzi dwa razy.',
      rows: [{ name: 'dig @martwy', desc: '3 próby po 5 s', tag: '15 s', tone: 'no' }, { name: 'jedyny martwy', desc: 'system: 2 próby po 5 s i błąd', tag: '10 s', tone: 'no' }, { name: 'drugi działa', desc: 'system: 5 s i pytanie do drugiego', tag: '5 s', tone: 'host' }, { name: 'Alpine (musl)', desc: 'pyta wszystkie serwery naraz', tag: 'bez opóźnienia', tone: 'ok' }],
      note: 'Czasy systemu zmierzone: 10,0 s i 5,0 s.' }] },
    { plik: 'serwer', pytania: [25, 26, 27, 58, 59, 60, 63, 64, 66, 67, 70, 77, 83, 84, 93, 94], svg: ['warstwy', {
      title: 'Kto odpowiedział?',
      alt: 'Flagi i linia SERVER mówią, czy to źródło, czy pośrednik.',
      rows: [{ name: 'aa', desc: 'serwer strefy, pełny TTL', tag: 'źródło', tone: 'ok' }, { name: 'ra', desc: 'resolver, TTL maleje', tag: 'pośrednik', tone: 'net' }, { name: 'ad', desc: 'resolver sprawdził podpisy', tag: 'ufaj swojemu', tone: 'vio' }, { name: 'REFUSED, bez ra', desc: 'serwer strefy, pytany o obcą nazwę', tag: 'zmień serwer', tone: 'no' }],
      note: 'Linia SERVER podaje adres, port i UDP albo TCP.' }] },
    { plik: 'narzedzia', pytania: [28, 29, 30, 34, 35, 36, 61, 62, 73, 74, 75], svg: ['warstwy', {
      title: 'Co widzi które narzędzie?',
      alt: 'Tylko część narzędzi czyta plik hosts tak jak aplikacja.',
      rows: [{ name: 'dig, host, drill', desc: 'serwer DNS wprost', tag: 'bez hosts', tone: 'net' }, { name: 'getent ahosts', desc: 'plik hosts, potem DNS', tag: 'jak Java', tone: 'ok' }, { name: 'Resolve-DnsName', desc: 'plik hosts, pamięć Windows, DNS', tag: 'jak Windows', tone: 'ok' }, { name: '… -DnsOnly', desc: 'tylko DNS', tag: 'bez hosts', tone: 'net' }],
      note: 'Pamięci JVM nie pokaże żadne z nich.' }] },
    { plik: 'omija', pytania: [31, 32, 33, 40, 41, 42, 46, 47, 48, 76], svg: ['przeplyw', {
      title: 'Kto omija resolver firmowy?',
      alt: 'Dwa narzędzia pytają Internet, więc nie widzą nazw wewnętrznych.',
      steps: [{ code: 'aplikacja', lines: ['resolver firmowy:', 'adres prywatny'], tone: 'ok' }, { code: 'curl', lines: ['resolver firmowy:', 'tak jak aplikacja'], tone: 'ok' }, { code: 'dig +trace', lines: ['od serwerów głównych:', 'adres publiczny'], tone: 'host' }, { code: 'przeglądarka', lines: ['może mieć DoH:', 'adres publiczny'], tone: 'host' }],
      note: 'Dwa widoki tej samej nazwy mogą być zamierzone.' }] },
    { plik: 'czasy', pytania: [37, 38, 39, 80, 81, 82, 97], svg: ['warstwy', {
      title: 'Co mówi czas zapytania?',
      alt: 'Krótki czas i zmniejszony TTL oznaczają odpowiedź z pamięci.',
      rows: [{ name: '3 ms', desc: 'TTL 41 z 60: kopia ma 19 s', tag: 'z pamięci', tone: 'ok' }, { name: '38 ms', desc: 'resolver pytał dalej', tag: 'pierwszy raz', tone: 'net' }, { name: '412 ms', desc: 'wiele serwerów i ponowień', tag: 'szukaj błędu', tone: 'no' }],
      note: 'Zapytaj drugi raz: z pamięci powinno być kilka ms.' }] },
    { plik: 'czyszczenie', pytania: [49, 50, 51, 100], svg: ['warstwy', {
      title: 'Jak wyczyścić pamięć resolvera?',
      alt: 'Usunięcie jednej nazwy naprawia problem bez szkody dla innych.',
      rows: [{ name: 'rndc flushname', desc: 'jedna nazwa', tag: 'bezpieczne', tone: 'ok' }, { name: 'rndc flush', desc: 'wszystkie nazwy, skok zapytań', tag: 'spowalnia', tone: 'no' }, { name: '/etc/hosts', desc: 'wpis bez terminu ważności', tag: 'nie rób tego', tone: 'no' }],
      note: 'Możesz też poczekać, aż TTL dojdzie do zera.' }] },
  ],
  '05': [
    { plik: 'lancuch', pytania: [1, 2, 3, 55, 56, 57, 63, 64, 65, 78, 83, 84, 86], svg: ['przeplyw', {
      title: 'Kto za kogo ręczy?',
      alt: 'Rodzic wskazuje klucz strefy, a ten poświadcza klucz, który podpisuje dane.',
      steps: [{ code: 'DS u rodzica', lines: ['skrót klucza', '52141'], tone: 'net' }, { code: 'KSK 257', lines: ['52141 podpisuje', 'listę kluczy'], tone: 'ok' }, { code: 'ZSK 256', lines: ['56298 podpisuje', 'dane strefy'], tone: 'ok' }, { code: 'RRSIG + A', lines: ['podpisany', 'adres'], tone: 'ok' }],
      note: 'Jedno złe ogniwo wystarczy, by cała odpowiedź była odrzucona.' }] },
    { plik: 'okno', pytania: [4, 5, 6, 34, 35, 36, 70, 87, 88], svg: ['skala', {
      title: 'Kiedy podpis jest ważny?',
      alt: 'Poza datami ważności podpis jest odrzucany, choć dane się nie zmieniły.',
      parts: [{ label: '178 h', sub: 'minęło', tone: 'ok' }, { label: '158 h', sub: 'zostało', tone: 'host' }, { label: 'wygasł', sub: 'EDE 7, SERVFAIL', tone: 'no' }],
      marks: [{ part: 0, at: 0, label: '20.11', tone: 'net' }, { part: 1, at: 0, label: '27.11 10:00', tone: 'net' }, { part: 2, at: 0, label: '4.12', tone: 'no' }],
      note: 'Zły zegar resolvera daje ten sam błąd dla wszystkich domen.' }] },
    { plik: 'rotacja', pytania: [7, 8, 9, 71, 95, 96], svg: ['skala', {
      title: 'Jak wymienić klucz KSK?',
      alt: 'Przez pewien czas muszą działać oba klucze i oba wpisy u rodzica.',
      parts: [{ label: '1. dodaj', sub: 'drugi klucz KSK', tone: 'net' }, { label: '2. czekaj', sub: 'TTL kluczy', tone: 'brak' }, { label: '3. nowy DS', sub: 'obok starego', tone: 'host' }, { label: '4. czekaj', sub: 'TTL rekordu DS', tone: 'brak' }, { label: '5. usuń', sub: 'stary DS i klucz', tone: 'ok' }],
      marks: [{ part: 4, at: 0, label: 'dopiero teraz', tone: 'no' }],
      note: 'Usunięcie starego klucza na początku daje EDE 9.' }] },
    { plik: 'stany', pytania: [10, 11, 12, 68, 69, 93, 94, 99, 100], svg: ['warstwy', {
      title: 'Co zrobi resolver?',
      alt: 'Brak podpisu jest dozwolony tylko wtedy, gdy rodzic go nie obiecywał.',
      rows: [{ name: 'secure', desc: 'podpis pasuje', tag: 'adres i ad', tone: 'ok' }, { name: 'insecure', desc: 'rodzic nie ma DS, podpisu nie oczekiwano', tag: 'adres bez ad', tone: 'brak' }, { name: 'bogus', desc: 'DS jest, a podpis nie pasuje', tag: 'SERVFAIL', tone: 'no' }],
      note: 'Java zgłosi wtedy UnknownHostException, ale nie poda fałszywego adresu.' }] },
    { plik: 'wyjatek', pytania: [13, 14, 15, 58, 59, 60, 76], svg: ['warstwy', {
      title: 'Jeden partner ma zły podpis. Co robić?',
      alt: 'Wyjątek dla jednej domeny zachowuje ochronę wszystkich pozostałych.',
      rows: [{ name: 'wyłącz walidację', desc: 'wszystkie domeny bez ochrony', tag: 'nie', tone: 'no' }, { name: 'domain-insecure', desc: 'tylko partner.example, z datą końca', tag: 'dobrze', tone: 'ok' }, { name: 'zgłoś partnerowi', desc: 'tylko on może podpisać strefę', tag: 'konieczne', tone: 'net' }],
      note: 'Podpis nic nie daje, jeśli nikt go nie sprawdza.' }] },
    { plik: 'dwie', pytania: [19, 20, 21, 22, 23, 24, 61, 62, 77], svg: ['warstwy', {
      title: 'Co chroni DNSSEC, a co DoH?',
      alt: 'Jedno potwierdza prawdziwość danych, a drugie ukrywa pytanie.',
      rows: [{ name: 'zwykły DNS', desc: 'każdy widzi pytanie, odpowiedź można podrobić', tag: 'brak ochrony', tone: 'no' }, { name: 'DoT, DoH, DoQ', desc: 'nikt po drodze nie widzi pytania', tag: 'poufność', tone: 'net' }, { name: 'DNSSEC', desc: 'danych nie da się zmienić bez śladu', tag: 'prawdziwość', tone: 'ok' }],
      note: 'Flaga ad z obcej sieci niczego nie dowodzi.' }] },
    { plik: 'porty', pytania: [16, 17, 18, 25, 26, 27, 72, 73, 75], svg: ['warstwy', {
      title: 'Którym portem idzie pytanie?',
      alt: 'Zapora rozpozna DoT po porcie, a DoH wygląda jak zwykła strona.',
      rows: [{ name: 'DNS', desc: 'jawny, UDP i TCP', tag: '53', tone: 'brak' }, { name: 'DoT', desc: 'łatwo zablokować', tag: '853/TCP', tone: 'host' }, { name: 'DoQ', desc: 'ten sam numer, inny protokół', tag: '853/UDP', tone: 'host' }, { name: 'DoH', desc: 'ginie w ruchu HTTPS', tag: '443/TCP', tone: 'net' }],
      note: 'DoH w przeglądarce omija resolver firmowy i nazwy wewnętrzne.' }] },
    { plik: 'rozmiar', pytania: [28, 29, 30, 66, 67, 79, 91, 92], svg: ['skala', {
      title: 'Ile bajtów ma podpis?',
      alt: 'Podpis ECDSA jest cztery razy krótszy niż RSA 2048.',
      parts: [{ label: '18 B', sub: 'pola stałe', tone: 'net' }, { label: '15 B', sub: 'atlas.example.', tone: 'ok' }, { label: '64 B', sub: 'podpis ECDSA', tone: 'host' }],
      marks: [{ part: 2, at: 1, label: 'razem 97 B', tone: 'host' }],
      note: 'Z RSA 2048: 18 + 15 + 256 = 289 B. Duże odpowiedzi wymagają TCP.' }] },
    { plik: 'usuwanie', pytania: [31, 32, 33, 49, 50, 51], svg: ['skala', {
      title: 'Jak wyłączyć DNSSEC?',
      alt: 'Rodzic musi najpierw przestać obiecywać podpis.',
      parts: [{ label: '1. usuń DS', sub: 'u rejestratora', tone: 'net' }, { label: '2. odczekaj', sub: 'TTL rekordu DS', tone: 'host' }, { label: '3. wyłącz', sub: 'podpisy w strefie', tone: 'ok' }],
      marks: [{ part: 2, at: 0, label: 'nikt już nie oczekuje podpisu', tone: 'ok' }],
      note: 'W odwrotnej kolejności domena znika: DS jest, a podpisów brak.' }] },
    { plik: 'nsec', pytania: [37, 38, 39, 40, 41, 42], svg: ['warstwy', {
      title: 'Jak udowodnić, że nazwy nie ma?',
      alt: 'Dowód w NSEC podaje następną nazwę wprost, a w NSEC3 tylko jej skrót.',
      rows: [{ name: 'NSEC', desc: 'po api jest dopiero lb', tag: 'czytelne nazwy', tone: 'no' }, { name: 'NSEC3, 0 iteracji', desc: 'skróty zamiast nazw', tag: 'zalecane', tone: 'ok' }, { name: 'NSEC3, 100 iteracji', desc: 'więcej pracy dla resolvera', tag: 'pomijane', tone: 'host' }],
      note: 'Nazw wrażliwych nie trzymaj w publicznej strefie.' }] },
    { plik: 'kotwica', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Który klucz podpisuje szczyt DNS?',
      alt: 'Od października 2026 potrzebny jest klucz KSK-2024.',
      rows: [{ name: 'KSK-2017', desc: 'numer 20326', tag: 'do 11.10.2026', tone: 'brak' }, { name: 'KSK-2024', desc: 'numer 38696', tag: 'podpisuje teraz', tone: 'ok' }],
      note: 'Resolver bez nowego klucza odrzuci wszystkie podpisane domeny.' }] },
    { plik: 'doh', pytania: [74, 97, 98], svg: ['skala', {
      title: 'Skąd tyle liter A w adresie DoH?',
      alt: 'Wiadomość zaczyna się od zer, a base64 zamienia je na litery A.',
      parts: [{ label: '00 00', sub: 'ID = 0', tone: 'net' }, { label: '01 00', sub: 'flagi: RD', tone: 'ok' }, { label: '00 01', sub: 'jedno pytanie', tone: 'ok' }, { label: '00 00 …', sub: 'liczniki', tone: 'brak' }, { label: '03 api …', sub: 'nazwa', tone: 'host' }],
      marks: [{ part: 0, at: 0, label: 'AAABAAABAAAA', tone: 'net' }],
      note: 'Stałe ID daje stały adres URL, więc odpowiedź można zapamiętać.' }] },
  ],
  '06': [
    { plik: 'zacmienie', pytania: [1, 2, 3, 52, 53, 54, 62, 77, 85, 86], svg: ['przeplyw', {
      title: 'Dlaczego w biurze nazwy nie ma?',
      alt: 'Serwer wewnętrzny uważa swoją kopię za pełną i nie pyta Internetu.',
      steps: [{ code: 'status ?', lines: ['pyta pracownik', 'z biura'], tone: 'net' }, { code: 'kopia strefy', lines: ['nie ma w niej', 'nazwy status'], tone: 'host' }, { code: 'NXDOMAIN', lines: ['koniec, bez pytania', 'Internetu'], tone: 'no' }, { code: 'Internet', lines: ['ta sama nazwa:', '203.0.113.70'], tone: 'ok' }],
      note: 'Trzymaj nazwy wewnętrzne w osobnej strefie zamiast w kopii.' }] },
    { plik: 'widoki', pytania: [4, 5, 6, 34, 35, 36, 61, 78, 81, 82, 83], svg: ['warstwy', {
      title: 'Który widok odpowie?',
      alt: 'Adres pytającego decyduje, a wygrywa pierwszy pasujący widok.',
      rows: [{ name: '10.1.5.40 (biuro)', desc: 'widok wewnętrzny', tag: '10.1.10.20', tone: 'ok' }, { name: '10.8.3.7 (VPN)', desc: 'widok wewnętrzny', tag: '10.1.10.20', tone: 'ok' }, { name: '203.0.113.200', desc: 'widok zewnętrzny', tag: '198.51.100.20', tone: 'net' }],
      note: 'Widok z any musi być ostatni, bo pasuje do każdego.' }] },
    { plik: 'trasy', pytania: [7, 8, 9, 13, 14, 15, 67, 68, 69, 79, 87, 88, 93, 94], svg: ['warstwy', {
      title: 'Którym łączem pójdzie pytanie?',
      alt: 'Wygrywa najdłuższa pasująca reguła.',
      rows: [{ name: 'db.atlas.internal', desc: 'pasuje ~atlas.internal', tag: 'tunel VPN', tone: 'ok' }, { name: 'portal.atlas.example', desc: '~atlas.example dłuższe niż ~.', tag: 'tunel VPN', tone: 'ok' }, { name: 'www.github.example', desc: 'pasuje tylko ~.', tag: 'Wi-Fi hotelu', tone: 'host' }],
      note: 'Bez reguł nazwy firmowe trafią do resolvera hotelu.' }] },
    { plik: 'tunel', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Cały DNS przez VPN czy tylko firmowy?',
      alt: 'Oba ustawienia są poprawne, ale mają inną cenę.',
      rows: [{ name: 'wszystko tunelem', desc: 'firma widzi i filtruje każdą nazwę', tag: 'wolniej', tone: 'host' }, { name: 'tylko firmowe', desc: 'reszta idzie najkrótszą drogą', tag: 'szybciej', tone: 'ok' }],
      note: 'Zmierz obie drogi, zanim wybierzesz.' }] },
    { plik: 'partner', pytania: [10, 11, 12, 40, 41, 42, 63, 89, 90, 91, 92], svg: ['przeplyw', {
      title: 'Kogo pyta resolver o domenę partnera?',
      alt: 'Reguła kieruje jedną domenę do wskazanego serwera i nie szuka jej w Internecie.',
      steps: [{ code: 'biuro', lines: ['pyta o', 'api.partner'], tone: 'net' }, { code: 'resolver', lines: ['reguła: ta domena', 'do 10.20.0.53'], tone: 'ok' }, { code: 'łącze działa', lines: ['odpowiedź', '10.20.5.10'], tone: 'ok' }, { code: 'łącze padło', lines: ['forward only:', 'SERVFAIL'], tone: 'no' }],
      note: 'forward first zapamiętałby mylące NXDOMAIN z Internetu.' }] },
    { plik: 'przejecie', pytania: [19, 20, 21, 22, 23, 24, 58, 59, 60, 70, 71, 95, 96], svg: ['przeplyw', {
      title: 'Jak obcy trafia pod naszą nazwę?',
      alt: 'Alias został po usuniętym zasobie, więc każdy może utworzyć go ponownie.',
      steps: [{ code: 'old-shop', lines: ['CNAME prowadzi', 'do chmury'], tone: 'net' }, { code: 'zasób usunięty', lines: ['alias', 'zostaje'], tone: 'host' }, { code: 'obcy', lines: ['tworzy zasób', 'o tej nazwie'], tone: 'no' }, { code: 'skutek', lines: ['cudza strona', 'i certyfikat'], tone: 'no' }],
      note: 'Najpierw usuń rekord, potem zasób.' }] },
    { plik: 'nazwy', pytania: [28, 29, 30, 31, 32, 33, 64, 65, 66, 84, 99, 100], svg: ['warstwy', {
      title: 'Jak nazwać strefę wewnętrzną?',
      alt: 'Bezpieczna jest nazwa zarezerwowana albo własna domena.',
      rows: [{ name: 'atlas.internal', desc: 'zarezerwowane przez ICANN', tag: 'dobrze', tone: 'ok' }, { name: 'corp.atlas.example', desc: 'subdomena własnej domeny', tag: 'dobrze', tone: 'ok' }, { name: 'atlas.local', desc: 'zajęte przez mDNS, opóźnienia', tag: 'źle', tone: 'no' }, { name: 'atlas.corp, .lan', desc: 'pytania wyciekają do Internetu', tag: 'źle', tone: 'no' }],
      note: 'home.arpa jest przeznaczone dla sieci domowych.' }] },
    { plik: 'wyciek', pytania: [25, 26, 27, 72, 80, 97, 98], svg: ['warstwy', {
      title: 'Który adres nie powinien być publiczny?',
      alt: 'Adres prywatny w publicznej strefie nie daje dostępu, ale zdradza budowę sieci.',
      rows: [{ name: 'www', desc: '198.51.100.10', tag: 'publiczny', tone: 'ok' }, { name: 'vpn', desc: '198.51.100.30', tag: 'publiczny', tone: 'ok' }, { name: 'jira-int', desc: '10.1.20.15', tag: 'wyciek', tone: 'no' }],
      note: 'Szukaj: 10/8, 172.16/12 i 192.168/16.' }] },
    { plik: 'rebinding', pytania: [43, 44, 45, 73], svg: ['przeplyw', {
      title: 'Jak strona z Internetu sięga do sieci?',
      alt: 'Ta sama nazwa najpierw wskazuje serwer napastnika, a potem adres wewnętrzny.',
      steps: [{ code: '1. wejście', lines: ['zla.example to', 'serwer napastnika'], tone: 'net' }, { code: '2. zmiana DNS', lines: ['zla.example to', 'teraz 10.1.20.15'], tone: 'host' }, { code: '3. żądanie', lines: ['przeglądarka: to', 'ta sama strona'], tone: 'no' }, { code: '4. obrona', lines: ['resolver odrzuca,', 'Host się nie zgadza'], tone: 'ok' }],
      note: 'Zapora tego nie widzi, bo ruch jest wewnętrzny.' }] },
    { plik: 'kto', pytania: [37, 38, 39, 49, 50, 51, 55, 56, 57, 74, 75, 76], svg: ['warstwy', {
      title: 'Czemu tu nazwa nie działa?',
      alt: 'Każde miejsce ma własne ustawienia DNS.',
      rows: [{ name: 'kontener', desc: 'nie zna reguł VPN komputera', tag: 'podaj DNS', tone: 'host' }, { name: 'funkcja w VPC', desc: 'strefa niepowiązana z siecią', tag: 'powiąż', tone: 'host' }, { name: 'laptop w hotelu', desc: 'dokleja domenę hotelu', tag: 'pełna nazwa', tone: 'net' }, { name: 'dig +trace', desc: 'pyta tylko Internet', tag: 'użyj @serwer', tone: 'brak' }],
      note: 'Dobry adres to nie wszystko: potrzebna jest trasa i zgoda zapory.' }] },
    { plik: 'certyfikat', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Skąd certyfikat dla nazwy wewnętrznej?',
      alt: 'Publiczny urząd musi sprawdzić, do kogo należy nazwa.',
      rows: [{ name: 'db.atlas.internal', desc: 'publiczny urząd odmówi', tag: 'własny urząd', tone: 'host' }, { name: 'db.corp.atlas.example', desc: 'dowód przez rekord DNS', tag: 'publiczny', tone: 'ok' }],
      note: 'Nazwy z publicznych certyfikatów widać w rejestrach CT.' }] },
  ],
  '07': [
    { plik: 'proby', pytania: [1, 2, 3, 4, 5, 6, 67, 77, 78, 81, 82, 83, 84, 85, 86, 99], svg: ['warstwy', {
      title: 'O co naprawdę pyta pod?',
      alt: 'Nazwa z małą liczbą kropek jest najpierw sprawdzana z każdą końcówką.',
      rows: [{ name: 'cache', desc: '4 końcówki i sama nazwa, nic nie pasuje', tag: '10 pytań', tone: 'no' }, { name: 'cache.data', desc: 'trafia druga końcówka', tag: '4 pytania', tone: 'ok' }, { name: 'api.github.example', desc: 'trafia dopiero sama nazwa', tag: '10 pytań', tone: 'host' }, { name: 'api.github.example.', desc: 'kropka: jedna próba', tag: '2 pytania', tone: 'ok' }],
      note: 'Każda próba to dwa pytania: A i AAAA.' }] },
    { plik: 'ndots', pytania: [63, 68, 69, 79, 87, 88, 89, 90], svg: ['warstwy', {
      title: 'Czy nazwa jest już pełna?',
      alt: 'Decyduje liczba kropek w porównaniu z ndots albo kropka na końcu.',
      rows: [{ name: '2 kropki, ndots:5', desc: '2 < 5, najpierw końcówki', tag: '10 pytań', tone: 'no' }, { name: '4 kropki, ndots:5', desc: '4 < 5, też najpierw końcówki', tag: '10 pytań', tone: 'no' }, { name: '2 kropki, ndots:2', desc: 'wystarczy, od razu nazwa', tag: '2 pytania', tone: 'ok' }, { name: 'kropka na końcu', desc: 'zawsze pełna', tag: '2 pytania', tone: 'ok' }],
      note: 'kafka.data.svc.cluster.local ma cztery kropki.' }] },
    { plik: 'piec', pytania: [7, 8, 9, 73], svg: ['skala', {
      title: 'Skąd równe 5 sekund?',
      alt: 'Jedno z dwóch pytań ginie, a system czeka do końca limitu.',
      parts: [{ label: 'kilka ms', sub: 'jest A, brak AAAA', tone: 'ok' }, { label: '5 s', sub: 'czekanie na zgubione', tone: 'no' }, { label: 'ponowienie', sub: 'odpowiedź w kilka ms', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'A i AAAA razem', tone: 'net' }, { part: 2, at: 0, label: 'limit minął', tone: 'no' }],
      note: 'Pomaga single-request-reopen albo pamięć DNS na węźle.' }] },
    { plik: 'uslugi', pytania: [10, 11, 12, 46, 47, 48, 65, 91, 92], svg: ['warstwy', {
      title: 'Co DNS mówi o usłudze?',
      alt: 'Zwykła usługa ma jeden stały adres, a headless podaje adresy podów.',
      rows: [{ name: 'cache.data', desc: 'zwykła usługa, adres stały', tag: '10.96.40.12', tone: 'ok' }, { name: 'kafka.data', desc: 'headless, gotowe pody', tag: '3 adresy', tone: 'net' }, { name: 'kafka-1.kafka.data', desc: 'jeden pod, po restarcie inny', tag: '10.244.2.17', tone: 'host' }, { name: 'brak gotowych', desc: 'headless bez podów', tag: 'brak adresu', tone: 'no' }],
      note: 'Po błędzie klient powinien zapytać o nazwę ponownie.' }] },
    { plik: 'polityka', pytania: [13, 14, 15, 43, 44, 45, 62, 70], svg: ['warstwy', {
      title: 'Kogo pyta pod?',
      alt: 'Pod z siecią węzła potrzebuje osobnej polityki, żeby znać nazwy klastra.',
      rows: [{ name: 'ClusterFirst', desc: 'domyślna, zwykły pod', tag: 'DNS klastra', tone: 'ok' }, { name: '… + hostNetwork', desc: 'ta sama polityka, sieć węzła', tag: 'DNS węzła', tone: 'no' }, { name: '…WithHostNet', desc: 'sieć węzła, nazwy klastra', tag: 'DNS klastra', tone: 'ok' }, { name: 'Default', desc: 'wcale nie jest domyślna', tag: 'DNS węzła', tone: 'host' }],
      note: 'Końcówki z węzła trafiają też na listę search w podzie.' }] },
    { plik: 'petla', pytania: [19, 20, 21, 75], svg: ['przeplyw', {
      title: 'Skąd pętla w CoreDNS?',
      alt: 'Pytanie wraca do serwera, który je wysłał.',
      steps: [{ code: 'pod', lines: ['pyta o nazwę', 'z Internetu'], tone: 'net' }, { code: 'CoreDNS', lines: ['czyta adres', 'z pliku węzła'], tone: 'host' }, { code: '127.0.0.53', lines: ['to adres lokalny:', 'znowu CoreDNS'], tone: 'no' }, { code: 'loop', lines: ['wykrywa powrót', 'i zatrzymuje'], tone: 'no' }],
      note: 'Podaj w forward adres prawdziwego serwera.' }] },
    { plik: 'docker', pytania: [22, 23, 24, 25, 26, 27, 61], svg: ['warstwy', {
      title: 'Kiedy kontenery widzą się po nazwach?',
      alt: 'Wbudowany DNS działa tylko w sieciach utworzonych przez użytkownika.',
      rows: [{ name: 'sieć domyślna', desc: 'kopia ustawień komputera', tag: 'brak nazw', tone: 'no' }, { name: 'własna sieć', desc: '127.0.0.11 zna kontenery', tag: 'są nazwy', tone: 'ok' }, { name: 'Compose', desc: 'tworzy własną sieć sam', tag: 'są nazwy', tone: 'ok' }],
      note: 'Po restarcie kontener może dostać nowy adres.' }] },
    { plik: 'koszt', pytania: [28, 29, 30, 55, 56, 57, 71, 72, 80, 95, 96, 97, 98], svg: ['warstwy', {
      title: 'Ile pytań na sekundę dostaje CoreDNS?',
      alt: 'Najwięcej daje pamiętanie odpowiedzi po stronie klienta.',
      rows: [{ name: 'ndots:5, bez pamięci', desc: '60 × 50 × 10', tag: '30 000/s', tone: 'no' }, { name: 'kropka, bez pamięci', desc: '60 × 50 × 2', tag: '6000/s', tone: 'host' }, { name: 'pamięć JVM 30 s', desc: '60 × 10 / 30', tag: '20/s', tone: 'ok' }],
      note: '60 podów, każdy otwiera 50 połączeń na sekundę.' }] },
    { plik: 'droga', pytania: [34, 35, 36, 37, 38, 39, 49, 50, 51, 76, 100], svg: ['przeplyw', {
      title: 'Którędy idzie pytanie o db.atlas.internal?',
      alt: 'Zapora musi przepuścić port 53, a CoreDNS musi znać właściwy serwer.',
      steps: [{ code: 'pod', lines: ['pyta o', 'db.atlas.internal'], tone: 'net' }, { code: 'NetworkPolicy', lines: ['port 53', 'UDP i TCP'], tone: 'host' }, { code: 'CoreDNS', lines: ['reguła dla', 'atlas.internal'], tone: 'ok' }, { code: '10.1.0.53', lines: ['serwer firmowy', 'zna adres'], tone: 'ok' }],
      note: 'Tysiące losowych nazw na tej drodze mogą oznaczać wyciek danych.' }] },
    { plik: 'srv', pytania: [40, 41, 42, 64, 66, 93, 94], svg: ['skala', {
      title: 'Z czego składa się nazwa SRV?',
      alt: 'Bez nazwy portu nie da się zbudować rekordu SRV.',
      parts: [{ label: '_broker', sub: 'nazwa portu', tone: 'host' }, { label: '_tcp', sub: 'protokół', tone: 'net' }, { label: 'kafka', sub: 'usługa', tone: 'ok' }, { label: 'data', sub: 'przestrzeń', tone: 'ok' }, { label: 'svc', sub: 'stałe', tone: 'brak' }, { label: 'cluster.local', sub: 'klaster', tone: 'brak' }],
      marks: [{ part: 0, at: 0, label: 'pole name w usłudze', tone: 'host' }],
      note: 'Odpowiedź 0 33 9092: priorytet, waga i port.' }] },
    { plik: 'roznice', pytania: [16, 17, 18, 31, 32, 33, 52, 53, 54, 58, 59, 60, 74], svg: ['warstwy', {
      title: 'Dobra nazwa, a klient zawodzi. Czemu?',
      alt: 'Ta sama odpowiedź DNS może działać inaczej w różnych programach.',
      rows: [{ name: 'Alpine, stary musl', desc: 'nie pyta ponownie przez TCP', tag: 'musl 1.2.4+', tone: 'host' }, { name: 'kropka w nazwie', desc: 'nie pasuje do certyfikatu', tag: 'ndots:2', tone: 'host' }, { name: 'adres IPv6', desc: 'jest w DNS, ale brak trasy', tag: 'napraw trasę', tone: 'no' }, { name: 'distroless', desc: 'nie ma dig ani powłoki', tag: 'kubectl debug', tone: 'net' }],
      note: 'Mierz z tego samego poda, w którym działa aplikacja.' }] },
  ],
  '08': [
    { plik: 'os1', pytania: [41, 42, 43, 44], svg: ['skala', {
      title: 'Oś 1: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 0 z TTL 300 jest ważna do chwili 300.',
      parts: [{ label: '60 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '30 s', sub: 'już nieaktualny', tone: 'host' }, { label: '210 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 0', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 60', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 90', tone: 'net' }, { part: 3, at: 0, label: 'koniec 300', tone: 'no' }],
      note: '0 + 300 = 300. Od zmiany do końca: 240 s. Nowa kopia do 330.' }] },
    { plik: 'os2', pytania: [45, 46, 47, 48], svg: ['skala', {
      title: 'Oś 2: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 10 z TTL 180 jest ważna do chwili 190.',
      parts: [{ label: '70 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '20 s', sub: 'już nieaktualny', tone: 'host' }, { label: '90 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 10', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 80', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 100', tone: 'net' }, { part: 3, at: 0, label: 'koniec 190', tone: 'no' }],
      note: '10 + 180 = 190. Od zmiany do końca: 110 s. Nowa kopia do 220.' }] },
    { plik: 'os3', pytania: [49, 50, 51, 52], svg: ['skala', {
      title: 'Oś 3: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 20 z TTL 600 jest ważna do chwili 620.',
      parts: [{ label: '180 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '40 s', sub: 'już nieaktualny', tone: 'host' }, { label: '380 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 20', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 200', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 240', tone: 'net' }, { part: 3, at: 0, label: 'koniec 620', tone: 'no' }],
      note: '20 + 600 = 620. Od zmiany do końca: 420 s. Nowa kopia do 650.' }] },
    { plik: 'os4', pytania: [53, 54, 55, 56], svg: ['skala', {
      title: 'Oś 4: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 45 z TTL 120 jest ważna do chwili 165.',
      parts: [{ label: '25 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '20 s', sub: 'już nieaktualny', tone: 'host' }, { label: '75 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 45', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 70', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 90', tone: 'net' }, { part: 3, at: 0, label: 'koniec 165', tone: 'no' }],
      note: '45 + 120 = 165. Od zmiany do końca: 95 s. Nowa kopia do 195.' }] },
    { plik: 'os5', pytania: [57, 58, 59, 60], svg: ['skala', {
      title: 'Oś 5: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 100 z TTL 3600 jest ważna do chwili 3700.',
      parts: [{ label: '500 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '100 s', sub: 'już nieaktualny', tone: 'host' }, { label: '3000 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 100', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 600', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 700', tone: 'net' }, { part: 3, at: 0, label: 'koniec 3700', tone: 'no' }],
      note: '100 + 3600 = 3700. Od zmiany do końca: 3100 s. Nowa kopia do 3730.' }] },
    { plik: 'os6', pytania: [61, 62, 63, 64], svg: ['skala', {
      title: 'Oś 6: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 180 z TTL 600 jest ważna do chwili 780.',
      parts: [{ label: '120 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '150 s', sub: 'już nieaktualny', tone: 'host' }, { label: '330 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 180', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 300', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 450', tone: 'net' }, { part: 3, at: 0, label: 'koniec 780', tone: 'no' }],
      note: '180 + 600 = 780. Od zmiany do końca: 480 s. Nowa kopia do 810.' }] },
    { plik: 'os7', pytania: [65, 66, 67, 68], svg: ['skala', {
      title: 'Oś 7: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 200 z TTL 90 jest ważna do chwili 290.',
      parts: [{ label: '20 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '30 s', sub: 'już nieaktualny', tone: 'host' }, { label: '40 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 200', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 220', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 250', tone: 'net' }, { part: 3, at: 0, label: 'koniec 290', tone: 'no' }],
      note: '200 + 90 = 290. Od zmiany do końca: 70 s. Nowa kopia do 320.' }] },
    { plik: 'os8', pytania: [69, 70, 71, 72], svg: ['skala', {
      title: 'Oś 8: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 240 z TTL 240 jest ważna do chwili 480.',
      parts: [{ label: '60 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '120 s', sub: 'już nieaktualny', tone: 'host' }, { label: '60 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 240', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 300', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 420', tone: 'net' }, { part: 3, at: 0, label: 'koniec 480', tone: 'no' }],
      note: '240 + 240 = 480. Od zmiany do końca: 180 s. Nowa kopia do 510.' }] },
    { plik: 'os9', pytania: [73, 74, 75, 76], svg: ['skala', {
      title: 'Oś 9: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 300 z TTL 180 jest ważna do chwili 480.',
      parts: [{ label: '50 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '50 s', sub: 'już nieaktualny', tone: 'host' }, { label: '80 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 300', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 350', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 400', tone: 'net' }, { part: 3, at: 0, label: 'koniec 480', tone: 'no' }],
      note: '300 + 180 = 480. Od zmiany do końca: 130 s. Nowa kopia do 510.' }] },
    { plik: 'os10', pytania: [77, 78, 79, 80], svg: ['skala', {
      title: 'Oś 10: do kiedy żyje stara kopia?',
      alt: 'Kopia pobrana w chwili 360 z TTL 720 jest ważna do chwili 1080.',
      parts: [{ label: '140 s', sub: 'stary adres, zgodny', tone: 'ok' }, { label: '120 s', sub: 'już nieaktualny', tone: 'host' }, { label: '460 s', sub: 'zostało', tone: 'no' }, { label: '30 s', sub: 'nowa kopia', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'pobranie 360', tone: 'net' }, { part: 1, at: 0, label: 'zmiana 500', tone: 'host' }, { part: 2, at: 0, label: 'sprawdzenie 620', tone: 'net' }, { part: 3, at: 0, label: 'koniec 1080', tone: 'no' }],
      note: '360 + 720 = 1080. Od zmiany do końca: 580 s. Nowa kopia do 1110.' }] },
    { plik: 'gdzie', pytania: [1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 83, 89], svg: ['warstwy', {
      title: 'Kto jeszcze pamięta stary adres?',
      alt: 'Każda warstwa ma własną pamięć i własny sposób sprawdzenia.',
      rows: [{ name: 'strefa', desc: 'źródło, ma już .20', tag: 'pytaj wprost', tone: 'ok' }, { name: 'resolver', desc: 'kopia .10, zostało 40 s', tag: 'poczekaj', tone: 'host' }, { name: 'stary proces JVM', desc: 'zapamiętał .10, nowy ma .20', tag: 'porównaj', tone: 'host' }, { name: 'sesja z puli', desc: 'otwarta wcześniej do .10', tag: 'otwórz nową', tone: 'no' }],
      note: 'Zmiana w DNS nie przenosi otwartych połączeń.' }] },
    { plik: 'kody', pytania: [13, 14, 15, 16, 17, 18, 20, 24, 82, 86, 98], svg: ['warstwy', {
      title: 'Co mówi odpowiedź DNS?',
      alt: 'Cisza, brak nazwy, brak typu i błąd to cztery różne sytuacje.',
      rows: [{ name: 'NXDOMAIN', desc: 'nazwy nie ma, także z pamięci', tag: 'sprawdź nazwę', tone: 'no' }, { name: 'NOERROR, pusto', desc: 'nazwa jest, brak tego typu', tag: 'brak AAAA', tone: 'brak' }, { name: 'SERVFAIL', desc: 'resolver nie zdołał ustalić', tag: 'szukaj dowodów', tone: 'host' }, { name: 'timeout', desc: 'nikt nie odpowiedział', tag: 'sprawdź sieć', tone: 'net' }],
      note: 'Wynik SERVFAIL też może pochodzić z pamięci.' }] },
    { plik: 'podpis', pytania: [21, 22, 23, 84, 85], svg: ['przeplyw', {
      title: 'Gdzie urwał się łańcuch?',
      alt: 'Rodzic i dziecko muszą wskazywać ten sam klucz.',
      steps: [{ code: 'rodzic', lines: ['DS wskazuje', 'klucz dziecka'], tone: 'net' }, { code: 'dziecko', lines: ['DNSKEY to', 'ten sam klucz?'], tone: 'host' }, { code: 'RRSIG', lines: ['podpis pasuje', 'i jest ważny?'], tone: 'host' }, { code: 'zegar', lines: ['czas resolvera', 'jest dobry?'], tone: 'ok' }],
      note: 'Sprawdzaj od góry: pierwsze „nie” wskazuje przyczynę.' }] },
    { plik: 'przestrzen', pytania: [29, 30, 31, 32, 81], svg: ['przeplyw', {
      title: 'Czemu krótka nazwa nie działa?',
      alt: 'System dokleja przestrzeń poda, a usługa jest w innej.',
      steps: [{ code: 'pod w app', lines: ['pyta o', 'cache'], tone: 'net' }, { code: 'system', lines: ['dokleja app:', 'cache.app.svc…'], tone: 'host' }, { code: 'CoreDNS', lines: ['działa, ale', 'takiej nazwy brak'], tone: 'no' }, { code: 'pełna nazwa', lines: ['cache.data.svc…', 'znaleziona'], tone: 'ok' }],
      note: 'Jedna działająca nazwa dowodzi, że serwer odpowiada.' }] },
    { plik: 'transport', pytania: [33, 34, 35, 36], svg: ['przeplyw', {
      title: 'Dlaczego pełna odpowiedź nie dociera?',
      alt: 'Odpowiedź jest za duża na UDP, a TCP jest zablokowane.',
      steps: [{ code: 'UDP', lines: ['pytanie', 'przechodzi'], tone: 'ok' }, { code: 'TC', lines: ['odpowiedź', 'obcięta'], tone: 'host' }, { code: 'TCP', lines: ['zapora', 'nie wpuszcza'], tone: 'no' }, { code: 'naprawa', lines: ['otwórz 53', 'dla TCP'], tone: 'ok' }],
      note: 'Kolejne próby przez UDP dadzą ten sam wynik.' }] },
    { plik: 'odbior', pytania: [37, 38, 39, 40, 90], svg: ['przeplyw', {
      title: 'Adres jest dobry. Co dalej?',
      alt: 'Trzy dowody po kolei: nazwa, połączenie i operacja.',
      steps: [{ code: '1. nazwa', lines: ['oczekiwany', 'adres'], tone: 'ok' }, { code: '2. port', lines: ['odpowiedź RST:', 'tu szukaj'], tone: 'no' }, { code: '3. operacja', lines: ['sprawdź', 'po naprawie'], tone: 'host' }, { code: 'koniec', lines: ['wszystko działa', 'u zgłaszającego'], tone: 'ok' }],
      note: 'RST nie świadczy o błędzie w DNS.' }] },
    { plik: 'widoki', pytania: [25, 26, 27, 28, 92, 95, 96], svg: ['warstwy', {
      title: 'Który wynik jest prawdziwy?',
      alt: 'Dwie różne odpowiedzi mogą być jednocześnie poprawne.',
      rows: [{ name: 'biuro', desc: 'resolver firmowy, widok wewnętrzny', tag: 'adres prywatny', tone: 'ok' }, { name: 'Internet', desc: 'resolver publiczny', tag: 'adres publiczny', tone: 'net' }, { name: 'dig +trace', desc: 'pomija resolver firmowy', tag: 'jak Internet', tone: 'host' }],
      note: 'O tym, co jest poprawne, decyduje plan, a nie zgodność wyników.' }] },
  ],
};
