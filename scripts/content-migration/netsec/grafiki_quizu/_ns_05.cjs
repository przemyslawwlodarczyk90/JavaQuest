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
};
