module.exports = {
  '01': [
    { plik: 'dwa', pytania: [1, 2, 3, 61, 62, 78, 81, 82], svg: ['przeplyw', {
      title: 'Czemu aplikacja widzi http?',
      alt: 'Strategia none, laboratorium.',
      steps: [{ code: 'klient', lines: ['10.111.0.50', 'https'], tone: 'ok' }, { code: 'nginx', lines: ['kończy TLS,', 'łączy się od nowa'], tone: 'net' }, { code: 'aplikacja', lines: ['widzi 10.111.0.100', 'i http'], tone: 'host' }, { code: 'link', lines: ['http://shop.lab.test', '/orders/1'], tone: 'no' }],
      note: 'Prawdę zna tylko proxy i musi ją podać.' }] },
    { plik: 'petla', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Pętla przekierowań',
      alt: 'Wymuszony HTTPS bez X-Forwarded-Proto.',
      steps: [{ code: 'klient', lines: ['prosi', 'po https'], tone: 'ok' }, { code: 'proxy', lines: ['podaje dalej', 'po http'], tone: 'net' }, { code: 'aplikacja', lines: ['widzi http,', 'odsyła na https'], tone: 'no' }, { code: 'klient', lines: ['znów prosi', 'po https'], tone: 'host' }],
      note: 'I tak bez końca.' }] },
    { plik: 'oauth', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Czemu IdP odmawia?',
      alt: 'Zapisane: https://shop…/callback.',
      rows: [{ name: 'http://shop…', desc: 'zły schemat', tag: 'odmowa', tone: 'no' }, { name: 'https://app:8080…', desc: 'nazwa wewnętrzna', tag: 'odmowa', tone: 'no' }, { name: 'https://shop…', desc: 'znak po znaku', tag: 'zgoda', tone: 'ok' }],
      note: 'IdP porównuje cały adres.' }] },
    { plik: 'wybor', pytania: [13, 14, 15, 16, 17, 18, 67, 68, 69, 80, 83, 84], svg: ['warstwy', {
      title: '6.6.6.6, 10.111.0.50: kto jest klientem?',
      alt: 'Pierwszy adres podrobił klient.',
      rows: [{ name: 'framework', desc: 'pierwszy z lewej', tag: '6.6.6.6', tone: 'no' }, { name: 'native, tylko nginx', desc: 'od prawej, nieznany', tag: '10.111.0.50', tone: 'ok' }, { name: 'native, podsieć', desc: 'klient uznany za proxy', tag: '6.6.6.6', tone: 'no' }, { name: 'nginx nadpisuje', desc: 'jest jeden wpis', tag: '10.111.0.50', tone: 'ok' }],
      note: 'Prawa strona listy jest Twoja, lewa cudza.' }] },
    { plik: 'forwarded', pytania: [49, 50, 51, 64, 65, 66, 70, 97, 98], svg: ['warstwy', {
      title: 'Boczne wejście: Forwarded',
      alt: 'Zmierzone, Boot 3.4, framework.',
      rows: [{ name: 'X-Forwarded-For', desc: 'od proxy: 10.111.0.50', tag: 'pominięty', tone: 'host' }, { name: 'Forwarded', desc: 'od klienta: 6.6.6.6', tag: 'użyty', tone: 'no' }, { name: 'link', desc: 'http://evil.example/…', tag: 'podrobiony', tone: 'no' }, { name: 'proxy usuwa Forwarded', desc: 'zostaje X-Forwarded-*', tag: 'działa', tone: 'ok' }],
      note: 'Nadpisanie samego X-Forwarded-For nie wystarcza.' }] },
    { plik: 'naglowki', pytania: [52, 53, 54, 63, 93], svg: ['warstwy', {
      title: 'Który nagłówek co mówi?',
      alt: 'Klient: https://shop.lab.test.',
      rows: [{ name: 'X-Forwarded-For', desc: 'adres klienta', tag: 'remoteAddr', tone: 'net' }, { name: 'X-Forwarded-Proto', desc: 'https', tag: 'scheme, isSecure', tone: 'ok' }, { name: 'X-Forwarded-Host', desc: 'shop.lab.test', tag: 'host w linku', tone: 'net' }, { name: 'X-Forwarded-Port', desc: '443', tag: 'port w linku', tone: 'ok' }],
      note: 'Brak Port: w linku może zostać :8080.' }] },
    { plik: 'bokiem', pytania: [19, 20, 21, 88], svg: ['warstwy', {
      title: 'Kto może wejść na 8080?',
      alt: 'Aplikacja za proxy.',
      rows: [{ name: 'każdy z biura', desc: 'omija proxy i TLS', tag: 'dziura', tone: 'no' }, { name: 'inny port', desc: 'skaner go znajdzie', tag: 'dziura', tone: 'no' }, { name: 'tylko proxy', desc: 'reguła zapory', tag: 'dobrze', tone: 'ok' }],
      note: 'Sprawdź to skanem, a nie konfiguracją proxy.' }] },
    { plik: 'reset', pytania: [22, 23, 24, 95, 96], svg: ['przeplyw', {
      title: 'Link do resetu od oszusta',
      alt: 'Host podany przez atakującego.',
      steps: [{ code: 'atakujący', lines: ['Host:', 'evil.example'], tone: 'no' }, { code: 'aplikacja', lines: ['buduje link', 'z tej nazwy'], tone: 'host' }, { code: 'mail', lines: ['prawdziwy,', 'zły link'], tone: 'no' }, { code: 'ofiara', lines: ['klika,', 'oddaje token'], tone: 'no' }],
      note: 'Adres do maili weź z konfiguracji.' }] },
    { plik: 'java', pytania: [25, 26, 27, 28, 29, 30, 73, 74, 75, 89], svg: ['warstwy', {
      title: 'Czego słucha Java?',
      alt: 'Wyjście przez proxy.',
      rows: [{ name: 'HTTPS_PROXY', desc: 'zmienna dla curl', tag: 'ignoruje', tone: 'no' }, { name: 'http.proxyHost', desc: 'tylko adresy http://', tag: 'nie dla https', tone: 'host' }, { name: 'https.proxyHost', desc: 'adresy https://', tag: 'działa', tone: 'ok' }, { name: 'http.nonProxyHosts', desc: 'wyjątki, też dla https', tag: 'idzie prosto', tone: 'ok' }],
      note: 'Wzorce w nonProxyHosts oddziela znak |.' }] },
    { plik: 'inspekcja', pytania: [31, 32, 33, 77, 91, 92], svg: ['warstwy', {
      title: 'Kto ufa certyfikatowi proxy?',
      alt: 'Proxy zagląda do TLS.',
      rows: [{ name: 'curl', desc: 'lista systemu', tag: 'CA jest', tone: 'ok' }, { name: 'Java', desc: 'własny truststore', tag: 'brak CA: PKIX', tone: 'no' }, { name: 'Java po imporcie', desc: 'CA dodane', tag: 'działa', tone: 'ok' }, { name: 'trust-all', desc: 'przyjmie każdego', tag: 'niebezpieczne', tone: 'no' }],
      note: 'Wystawcę pokaże openssl s_client.' }] },
    { plik: 'kody', pytania: [34, 35, 36, 55, 56, 57, 76], svg: ['warstwy', {
      title: 'Kto odmówił?',
      alt: 'Klient wychodzi przez proxy.',
      rows: [{ name: '407', desc: 'proxy: przedstaw się', tag: 'Authenticator', tone: 'host' }, { name: '403 na CONNECT', desc: 'proxy: nie wolno', tag: 'lista domen', tone: 'no' }, { name: '401', desc: 'partner: kim jesteś', tag: 'dane partnera', tone: 'net' }],
      note: 'Najpierw sprawdź log proxy.' }] },
    { plik: 'widzi', pytania: [37, 38, 39, 71, 72, 79, 90], svg: ['warstwy', {
      title: 'Co widzi proxy?',
      alt: 'Adres z tokenem po znaku zapytania.',
      rows: [{ name: 'http://', desc: 'cały adres i treść', tag: 'widzi token', tone: 'no' }, { name: 'https://', desc: 'CONNECT host:443', tag: 'tylko nazwa', tone: 'ok' }, { name: 'https:// z inspekcją', desc: 'cały adres i treść', tag: 'widzi token', tone: 'host' }],
      note: 'Token wysyłaj w nagłówku, po HTTPS.' }] },
    { plik: 'hsts', pytania: [40, 41, 42, 85, 86], svg: ['warstwy', {
      title: 'Zły Location: kto to zauważy?',
      alt: 'http:// zamiast https://.',
      rows: [{ name: 'przeglądarka z HSTS', desc: 'sama poprawia', tag: 'nie widać', tone: 'host' }, { name: 'bez HSTS', desc: 'idzie po http', tag: 'ryzyko', tone: 'no' }, { name: 'klient API', desc: 'nie zna HSTS', tag: 'idzie po http', tone: 'no' }],
      note: 'Ciasteczko bez Secure ma tę samą przyczynę.' }] },
    { plik: 'alb', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Co ALB zrobi z X-Forwarded-For?',
      alt: 'Klient przysłał 6.6.6.6.',
      rows: [{ name: 'append', desc: '6.6.6.6, prawdziwy adres', tag: 'domyślnie', tone: 'ok' }, { name: 'preserve', desc: '6.6.6.6', tag: 'tylko kłamstwo', tone: 'no' }, { name: 'remove', desc: 'nic', tag: 'brak danych', tone: 'host' }],
      note: 'Przy append czytaj listę od prawej.' }] },
    { plik: 'lancuch', pytania: [46, 47, 48, 87], svg: ['warstwy', {
      title: 'Dwa proxy, które znasz?',
      alt: 'Lista: klient, proxy 1. Łączy się proxy 2.',
      rows: [{ name: 'tylko proxy 2', desc: 'stop na proxy 1', tag: 'zły adres', tone: 'no' }, { name: 'proxy 1 i proxy 2', desc: 'stop na kliencie', tag: 'dobry adres', tone: 'ok' }, { name: 'zaufaj wszystkim', desc: 'pierwszy z lewej', tag: 'da się oszukać', tone: 'no' }],
      note: 'Lista ma obejmować każde proxy na drodze.' }] },
    { plik: 'klient', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Który klient czyta opcje JVM?',
      alt: '-Dhttps.proxyHost ustawione.',
      rows: [{ name: 'RestTemplate', desc: 'klient z JDK', tag: 'czyta', tone: 'ok' }, { name: 'HttpClient z JDK', desc: 'domyślny ProxySelector', tag: 'czyta', tone: 'ok' }, { name: 'WebClient', desc: 'Reactor Netty', tag: 'nie czyta', tone: 'no' }],
      note: 'Netty: proxyWithSystemProperties().' }] },
    { plik: 'nginxlog', pytania: [99, 100], svg: ['warstwy', {
      title: 'Co zapisać w logu nginx?',
      alt: 'Zmienne do log_format.',
      rows: [{ name: '$upstream_response_time', desc: 'czas aplikacji', tag: 'jej wina?', tone: 'ok' }, { name: '$request_time', desc: 'całość, z klientem', tag: 'łącze?', tone: 'net' }, { name: '$http_x_forwarded_for', desc: 'co przysłał klient', tag: 'kłamie?', tone: 'host' }],
      note: '$proxy_add_… ma już dopisany adres.' }] },
    { plik: 'limit', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Limit na adres',
      alt: '100 klientów za jednym proxy.',
      rows: [{ name: 'adres proxy', desc: 'wspólny licznik', tag: 'blokada całości', tone: 'no' }, { name: 'surowy nagłówek', desc: 'klient sam go pisze', tag: 'łatwo ominąć', tone: 'no' }, { name: 'po RemoteIpValve', desc: 'każdy ma swój', tag: 'działa', tone: 'ok' }],
      note: 'W kodzie używaj getRemoteAddr().' }] },
  ],
  '02': [
    { plik: 'ukosnik', pytania: [1, 2, 3, 61, 62, 81, 82], svg: ['warstwy', {
      title: 'Jeden ukośnik zmienia ścieżkę',
      alt: 'location /api/, żądanie /api/orders.',
      rows: [{ name: 'http://api', desc: 'nic po nazwie', tag: '/api/orders', tone: 'host' }, { name: 'http://api/', desc: '/api/ zamienione na /', tag: '/orders', tone: 'ok' }, { name: 'http://api/v2/', desc: '/api/ zamienione na /v2/', tag: '/v2/orders', tone: 'net' }],
      note: 'Która wersja jest dobra, zależy od aplikacji.' }] },
    { plik: 'host', pytania: [4, 5, 6, 63, 64, 99], svg: ['przeplyw', {
      title: 'Skąd 400 z Tomcata?',
      alt: 'Brak proxy_set_header Host.',
      steps: [{ code: 'klient', lines: ['Host:', 'shop.example'], tone: 'ok' }, { code: 'nginx', lines: ['wpisuje', 'spring_bad'], tone: 'host' }, { code: 'Tomcat', lines: ['podkreślnik', 'w nazwie'], tone: 'no' }, { code: 'klient', lines: ['dostaje', '400'], tone: 'no' }],
      note: 'Ustaw Host $host.' }] },
    { plik: 'keepalive', pytania: [7, 8, 9, 65, 66, 78, 87, 88], svg: ['warstwy', {
      title: '50 żądań, ile połączeń?',
      alt: 'Pomiar, nginx 1.27.',
      rows: [{ name: 'bez keepalive', desc: '50 połączeń', tag: '50 TIME_WAIT', tone: 'no' }, { name: 'z keepalive', desc: '2 stałe połączenia', tag: '0 TIME_WAIT', tone: 'ok' }],
      note: 'Od nginx 1.29.7 keepalive jest domyślny.' }] },
    { plik: 'lawina', pytania: [10, 11, 12, 68, 69, 70, 79, 100], svg: ['przeplyw', {
      title: 'Jedno żądanie wyłącza wszystko',
      alt: 'Limit 1 s, max_fails=1, raport 2,5 s.',
      steps: [{ code: 'serwer A', lines: ['nie zdążył w 1 s', 'skreślony'], tone: 'no' }, { code: 'serwer B', lines: ['nie zdążył w 1 s', 'skreślony'], tone: 'no' }, { code: 'klient', lines: ['po 2 s', '504'], tone: 'host' }, { code: 'następni', lines: ['przez 10 s', '502'], tone: 'no' }],
      note: 'Oba serwery były zdrowe.' }] },
    { plik: 'eksport', pytania: [13, 14, 15, 67], svg: ['warstwy', {
      title: 'Eksport CSV trwa 90 s',
      alt: 'Limit 60 s ciszy.',
      rows: [{ name: 'czeka na całość', desc: '60 s bez bajtu', tag: '504', tone: 'no' }, { name: 'wysyła po kawałku', desc: 'cisza krótka', tag: 'działa', tone: 'ok' }, { name: 'przyjmij, oddaj później', desc: '202 i numer', tag: 'działa', tone: 'ok' }],
      note: 'Limit liczy ciszę, a nie cały czas.' }] },
    { plik: 'rozmiar', pytania: [16, 17, 18, 72, 73, 94], svg: ['warstwy', {
      title: 'Kto odrzucił zdjęcie 4 MB?',
      alt: 'Domyślne limity.',
      rows: [{ name: 'nginx', desc: '1 MB', tag: '413', tone: 'no' }, { name: 'Spring, plik', desc: '1 MB', tag: 'też za mało', tone: 'host' }, { name: 'ścieżka uploadu', desc: '20m w obu miejscach', tag: 'działa', tone: 'ok' }],
      note: 'urt=- znaczy, że aplikacja nic nie dostała.' }] },
    { plik: 'dwarazy', pytania: [19, 20, 21, 83, 84, 91], svg: ['przeplyw', {
      title: 'Raport policzony dwa razy',
      alt: 'Klient wysłał jedno żądanie.',
      steps: [{ code: 'nginx', lines: ['pyta A', 'czeka 1 s'], tone: 'net' }, { code: 'serwer A', lines: ['liczy dalej', 'sam dla siebie'], tone: 'host' }, { code: 'nginx', lines: ['pyta B', 'czeka 1 s'], tone: 'net' }, { code: 'klient', lines: ['dostaje 504', 'po 2 s'], tone: 'no' }],
      note: 'W logu: ua=A, B, us=504, 504.' }] },
    { plik: 'ws', pytania: [22, 23, 24, 75, 92], svg: ['przeplyw', {
      title: 'Gdzie zniknął Upgrade?',
      alt: 'WebSocket przez nginx.',
      steps: [{ code: 'przeglądarka', lines: ['wysyła', 'Upgrade'], tone: 'ok' }, { code: 'nginx', lines: ['nie przekazuje', 'dalej'], tone: 'no' }, { code: 'aplikacja', lines: ['widzi zwykłe', 'żądanie'], tone: 'host' }, { code: 'klient', lines: ['400', 'lub 426'], tone: 'no' }],
      note: 'Dopisz oba nagłówki i HTTP/1.1.' }] },
    { plik: 'cisza', pytania: [25, 26, 27, 28, 29, 30], svg: ['warstwy', {
      title: 'Rozmowa na żywo przez nginx',
      alt: 'Dwa różne kłopoty.',
      rows: [{ name: 'WebSocket, cisza 60 s', desc: 'proxy_read_timeout', tag: 'zerwany', tone: 'no' }, { name: 'WebSocket, ping co 30 s', desc: 'cisza przerwana', tag: 'działa', tone: 'ok' }, { name: 'SSE z buforem', desc: 'zbiera w paczki', tag: 'spóźnione', tone: 'no' }, { name: 'SSE bez bufora', desc: 'od razu', tag: 'na żywo', tone: 'ok' }],
      note: 'Bufor wyłącz tylko dla ścieżki SSE.' }] },
    { plik: 'dns', pytania: [31, 32, 33, 97, 98], svg: ['przeplyw', {
      title: '502 po przeprowadzce backendu',
      alt: 'nginx pyta DNS raz.',
      steps: [{ code: 'start nginx', lines: ['zapamiętał', '10.0.1.5'], tone: 'net' }, { code: 'backend', lines: ['teraz', '10.0.1.9'], tone: 'ok' }, { code: 'DNS', lines: ['zna', 'nowy adres'], tone: 'ok' }, { code: 'nginx', lines: ['puka do', '10.0.1.5: 502'], tone: 'no' }],
      note: 'Reload, zmienna z resolver albo resolve.' }] },
    { plik: 'rozklad', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Po równo, ale czego?',
      alt: 'A dostał długie żądania.',
      rows: [{ name: 'round robin, A', desc: '10 żądań, 9 trwa', tag: 'przeciążony', tone: 'no' }, { name: 'round robin, B', desc: '10 żądań, 1 trwa', tag: 'nudzi się', tone: 'host' }, { name: 'least_conn', desc: 'tam, gdzie trwa mniej', tag: 'równo', tone: 'ok' }],
      note: 'Równa liczba to nie równa praca.' }] },
    { plik: 'awaria', pytania: [37, 38, 39, 76, 77, 80, 90, 96], svg: ['warstwy', {
      title: 'Kto zauważy zatrzymaną instancję?',
      alt: 'Instancja b nie działa.',
      rows: [{ name: 'nginx, max_fails', desc: 'po błędzie klienta', tag: 'klient czeka', tone: 'host' }, { name: 'Caddy, health_uri', desc: 'sam pyta co chwilę', tag: 'omija b', tone: 'ok' }],
      note: 'Aktywne sprawdzanie w nginx jest płatne.' }] },
    { plik: 'post', pytania: [40, 41, 42, 71, 74, 85, 86, 89], svg: ['warstwy', {
      title: 'Czy wolno powtórzyć POST?',
      alt: 'Pierwszy serwer zawiódł.',
      rows: [{ name: 'nie dało się połączyć', desc: 'nic nie wysłano', tag: 'bezpiecznie', tone: 'ok' }, { name: 'brak odpowiedzi', desc: 'mógł już zapisać', tag: 'ryzyko duplikatu', tone: 'no' }, { name: 'klucz idempotencji', desc: 'serwer pozna powtórkę', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'nginx sam nie powtarza POST po wysłaniu.' }] },
    { plik: 'acme', pytania: [43, 44, 45, 95], svg: ['warstwy', {
      title: 'Jak Caddy zdobywa certyfikat?',
      alt: 'Domena musi być Twoja.',
      rows: [{ name: 'porty 80 i 443 otwarte', desc: 'urząd puka i sprawdza', tag: 'jest', tone: 'ok' }, { name: 'porty zamknięte', desc: 'urząd nie dochodzi', tag: 'brak', tone: 'no' }, { name: 'DNS challenge', desc: 'wpis w strefie', tag: 'jest', tone: 'ok' }],
      note: 'Powód odmowy jest w logu Caddy.' }] },
    { plik: 'gc', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Pauza GC 1,5 s',
      alt: 'Czy instancja wypadnie?',
      rows: [{ name: 'limit 1 s', desc: 'nie zdąży', tag: 'wypada, wraca', tone: 'no' }, { name: 'limit 3 s', desc: 'zdąży', tag: 'zostaje', tone: 'ok' }],
      note: 'Za długi limit opóźni wykrycie awarii.' }] },
    { plik: 'czasy', pytania: [49, 50, 51, 52, 53, 54, 93], svg: ['warstwy', {
      title: 'Kto był wolny?',
      alt: 'Czasy z logu nginx.',
      rows: [{ name: 'rt=8,0 urt=0,05', desc: 'aplikacja szybka', tag: 'klient, łącze', tone: 'host' }, { name: 'urt=1,5 uct=1,4', desc: 'długie łączenie', tag: 'pełna kolejka', tone: 'no' }, { name: 'urt=1,5 uct=0,0', desc: 'długa odpowiedź', tag: 'aplikacja', tone: 'net' }],
      note: 'rt to całość, urt backend, uct łączenie.' }] },
    { plik: 'reload', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Zmiana nie weszła',
      alt: 'Błąd w pliku konfiguracji.',
      rows: [{ name: 'reload', desc: 'zostaje stara wersja', tag: 'działa stara', tone: 'host' }, { name: 'restart', desc: 'nie wstanie', tag: 'awaria', tone: 'no' }, { name: 'nginx -t && reload', desc: 'błąd zatrzyma', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'nginx -t poda numer wiersza.' }] },
    { plik: 'cors', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Ile nagłówków CORS?',
      alt: 'Access-Control-Allow-Origin.',
      rows: [{ name: 'proxy i aplikacja', desc: 'dwa nagłówki', tag: 'odrzucone', tone: 'no' }, { name: 'tylko aplikacja', desc: 'jeden', tag: 'przyjęte', tone: 'ok' }, { name: 'tylko proxy', desc: 'jeden', tag: 'przyjęte', tone: 'ok' }],
      note: 'curl nie zgłosi błędu, przeglądarka tak.' }] },
  ],
  '03': [
    { plik: 'wolna', pytania: [1, 2, 3, 63, 64, 81, 82], svg: ['warstwy', {
      title: 'Wolna instancja c',
      alt: '120 żądań, c wolniejsza o 400 ms.',
      rows: [{ name: 'round robin', desc: 'a 40, b 40, c 40', tag: '3,3 s', tone: 'no' }, { name: 'least_conn', desc: 'a 54, b 54, c 12', tag: '2,1 s', tone: 'ok' }],
      note: 'least_conn patrzy, ile pracy trwa.' }] },
    { plik: 'wdrozenie', pytania: [4, 5, 6, 7, 8, 9, 72, 73, 85, 86, 99, 100], svg: ['warstwy', {
      title: 'Ile błędów przy wdrożeniu?',
      alt: 'Pomiar pod obciążeniem.',
      rows: [{ name: 'immediate', desc: 'urwane w połowie', tag: '4 błędy', tone: 'no' }, { name: 'graceful', desc: 'nowe trafiają na zamknięte', tag: '1 błąd', tone: 'host' }, { name: 'drain i graceful', desc: 'nikt nie puka', tag: '0 błędów', tone: 'ok' }],
      note: 'Najpierw odetnij ruch, potem zatrzymuj.' }] },
    { plik: 'czas', pytania: [10, 11, 12, 71, 77, 87, 88], svg: ['warstwy', {
      title: 'Czy zdąży przed SIGKILL?',
      alt: 'preStop 10 s, zamykanie do 20 s.',
      rows: [{ name: 'grace period 5 s', desc: 'ucięte w preStop', tag: '137', tone: 'no' }, { name: 'grace period 30 s', desc: 'na styk', tag: 'bez zapasu', tone: 'host' }, { name: 'grace period 40 s', desc: '10 + 20 i zapas', tag: 'zdąży', tone: 'ok' }],
      note: 'Zegar rusza już razem z preStop.' }] },
    { plik: 'pid', pytania: [13, 14, 15, 97, 98], svg: ['warstwy', {
      title: 'Kto dostanie SIGTERM?',
      alt: 'Pomiar: proces numer 1.',
      rows: [{ name: 'sh -c w 21-jre', desc: 'PID 1 to sh', tag: 'Java nie wie', tone: 'no' }, { name: 'sh -c w Alpine', desc: 'jedno polecenie: Java', tag: 'łagodnie', tone: 'host' }, { name: 'exec java', desc: 'PID 1 to Java', tag: 'łagodnie', tone: 'ok' }, { name: '["java", …]', desc: 'PID 1 to Java', tag: 'łagodnie', tone: 'ok' }],
      note: 'Nie licz na powłokę, pisz exec.' }] },
    { plik: 'hash', pytania: [16, 17, 18, 66, 67, 68, 83, 84], svg: ['warstwy', {
      title: 'Dodajesz czwarty serwer',
      alt: '300 kluczy, pomiar.',
      rows: [{ name: 'hash modulo', desc: 'przeniesione 221', tag: '74%', tone: 'no' }, { name: 'hash consistent', desc: 'przeniesione 71', tag: '24%', tone: 'ok' }, { name: 'dokąd?', desc: 'wszystkie 71 do nowego', tag: 'reszta bez zmian', tone: 'net' }],
      note: '74% przeniesionych to pusty cache.' }] },
    { plik: 'grpc', pytania: [19, 20, 21, 61, 62, 93, 94], svg: ['warstwy', {
      title: 'Nowe pody bez pracy',
      alt: 'gRPC, jedno długie połączenie.',
      rows: [{ name: 'L4', desc: 'wybór przy łączeniu', tag: 'stary pod', tone: 'no' }, { name: 'L4, maxConnectionAge', desc: 'łączy się co jakiś czas', tag: 'czasem nowy', tone: 'host' }, { name: 'L7', desc: 'wybór przy wywołaniu', tag: 'każdy pod', tone: 'ok' }],
      note: 'L4 dzieli połączenia, L7 żądania.' }] },
    { plik: 'sticky', pytania: [22, 23, 24, 25, 26, 27, 78, 89, 90], svg: ['warstwy', {
      title: 'Gdzie trafi klient i jego sesja?',
      alt: 'Trzy sposoby.',
      rows: [{ name: 'ip_hash', desc: 'cała firma to jeden adres', tag: 'tłok', tone: 'no' }, { name: 'hash po ciasteczku', desc: 'każdy osobno', tag: 'do wdrożenia', tone: 'host' }, { name: 'sesja w Redis', desc: 'dowolna instancja', tag: 'przetrwa', tone: 'ok' }],
      note: 'Najlepiej, gdy instancja nic nie pamięta.' }] },
    { plik: 'sondy', pytania: [28, 29, 30, 31, 32, 33, 74, 75, 76, 91, 92], svg: ['warstwy', {
      title: 'Baza padła. Co zrobi Kubernetes?',
      alt: 'Gdzie sprawdzasz bazę?',
      rows: [{ name: 'w liveness', desc: 'restart wszystkich', tag: 'gorzej', tone: 'no' }, { name: 'w readiness', desc: 'zabiera cały ruch', tag: '503', tone: 'host' }, { name: 'nigdzie', desc: 'część funkcji działa', tag: 'lepiej', tone: 'ok' }],
      note: 'Liveness: czy restart coś naprawi?' }] },
    { plik: 'zimny', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Pierwsze sekundy po starcie',
      alt: 'Java musi się rozgrzać.',
      steps: [{ code: 'start', lines: ['proces żyje', 'brak gotowości'], tone: 'net' }, { code: 'rozgrzewka', lines: ['własne żądania,', 'pula do bazy'], tone: 'host' }, { code: 'gotowa', lines: ['trochę', 'ruchu'], tone: 'ok' }, { code: 'pełny udział', lines: ['po chwili', '(slow start)'], tone: 'ok' }],
      note: 'Bez tego pierwsi klienci czekają.' }] },
    { plik: 'wagi', pytania: [37, 38, 39, 65], svg: ['warstwy', {
      title: '80 żądań, wagi 3 i 1',
      alt: 'Pomiar.',
      rows: [{ name: 'a, weight=3', desc: '3 części po 20', tag: '60', tone: 'ok' }, { name: 'b, weight=1', desc: '1 część', tag: '20', tone: 'net' }],
      note: 'Bez wag byłoby po 40.' }] },
    { plik: 'sprawdzanie', pytania: [40, 41, 42, 79, 95, 96], svg: ['warstwy', {
      title: 'Kto pierwszy zauważy awarię?',
      alt: 'Dwa rodzaje sprawdzania.',
      rows: [{ name: 'pasywne', desc: 'błąd klienta', tag: 'klient', tone: 'no' }, { name: 'aktywne', desc: 'pyta co kilka sekund', tag: 'load balancer', tone: 'ok' }],
      note: 'Najlepiej mieć oba.' }] },
    { plik: 'flap', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Jedna spóźniona odpowiedź',
      alt: 'Pauza GC.',
      rows: [{ name: 'próg 1', desc: 'wypada i zaraz wraca', tag: 'miganie', tone: 'no' }, { name: 'próg 3', desc: 'zostaje', tag: 'spokój', tone: 'ok' }, { name: 'próg 20', desc: 'awaria też zostaje', tag: 'za późno', tone: 'host' }],
      note: 'Próg to wybór: spokój albo szybkość.' }] },
    { plik: 'drain', pytania: [46, 47, 48, 49, 50, 51, 80], svg: ['warstwy', {
      title: 'Jak długo czekać na koniec?',
      alt: 'Instancja wyjęta z puli.',
      rows: [{ name: '300 s, żądania po 1 s', desc: 'czeka bez powodu', tag: 'wolno', tone: 'host' }, { name: '0 s', desc: 'urywa rozmowy', tag: 'błędy', tone: 'no' }, { name: '35 s', desc: 'najdłuższe i zapas', tag: 'dobrze', tone: 'ok' }, { name: 'WebSocket', desc: 'sam się nie kończy', tag: 'potrzebny limit', tone: 'no' }],
      note: 'Klient WebSocket ma łączyć się od nowa.' }] },
    { plik: 'backup', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kiedy wejdzie backup?',
      alt: 'Główny serwer ma kłopot.',
      rows: [{ name: 'główny wolny', desc: 'wciąż na liście', tag: 'nie wejdzie', tone: 'no' }, { name: 'główny daje 500', desc: 'wciąż na liście', tag: 'nie wejdzie', tone: 'no' }, { name: 'główny skreślony', desc: 'nie ma innych', tag: 'wejdzie', tone: 'ok' }],
      note: 'Sprawdź to, zanim będzie potrzebny.' }] },
    { plik: 'zone', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kto zna prawdę o obciążeniu?',
      alt: 'nginx z czterema procesami.',
      rows: [{ name: 'bez zone', desc: 'każdy liczy swoje', tag: 'cztery zdania', tone: 'no' }, { name: 'z zone', desc: 'wspólna pamięć', tag: 'jedno zdanie', tone: 'ok' }, { name: 'dwa osobne nginx', desc: 'zone nie pomoże', tag: 'dwa zdania', tone: 'host' }],
      note: 'zone działa w obrębie jednej maszyny.' }] },
    { plik: 'powtorka', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: '„Bez błędów”, a dwa razy',
      alt: 'Ponowienie przy wdrożeniu.',
      steps: [{ code: 'instancja A', lines: ['zapisała', 'płatność'], tone: 'ok' }, { code: 'A znika', lines: ['odpowiedź', 'ginie'], tone: 'no' }, { code: 'nginx', lines: ['zleca to samo', 'instancji B'], tone: 'host' }, { code: 'klient', lines: ['widzi 200,', 'a są dwie'], tone: 'no' }],
      note: 'Szukaj dwóch adresów w $upstream_addr.' }] },
  ],
  '04': [
    { plik: 'trzy', pytania: [61, 63, 64, 70, 81], svg: ['warstwy', {
      title: 'Trzy kody, trzy historie',
      alt: 'Co proxy przeżyło z backendem.',
      rows: [{ name: '502', desc: 'rozmowa się nie udała', tag: 'odmowa, zerwanie', tone: 'no' }, { name: '503', desc: 'nie ma komu przekazać', tag: 'brak, limit', tone: 'host' }, { name: '504', desc: 'nikt nie zdążył', tag: 'czas minął', tone: 'net' }],
      note: 'Zwykle pisze je proxy, a nie aplikacja.' }] },
    { plik: 'port', pytania: [1, 2, 3, 62, 82], svg: ['warstwy', {
      title: 'Aplikacja działa, a jest 502',
      alt: 'Wdrożenie zmieniło port na 8081.',
      rows: [{ name: 'test na :8081', desc: 'wprost do aplikacji', tag: '200', tone: 'host' }, { name: 'nginx na :8080', desc: 'nikt nie słucha', tag: '502, uct=-', tone: 'no' }, { name: 'jeden wspólny port', desc: 'ustawiony raz', tag: '200', tone: 'ok' }],
      note: 'Testuj tą samą drogą, którą idzie klient.' }] },
    { plik: 'kill', pytania: [4, 5, 6, 65, 83, 84], svg: ['warstwy', {
      title: 'Co znaczy kod wyjścia?',
      alt: 'Kontener się zatrzymał.',
      rows: [{ name: '137, OOMKilled=true', desc: 'zabrakło pamięci', tag: 'SIGKILL', tone: 'no' }, { name: '137, OOMKilled=false', desc: 'ktoś go zabił', tag: 'SIGKILL', tone: 'host' }, { name: '143', desc: 'grzeczna prośba', tag: 'SIGTERM', tone: 'ok' }, { name: '1', desc: 'błąd programu', tag: 'jest w logu', tone: 'net' }],
      note: 'Po SIGKILL w logu nie ma nic.' }] },
    { plik: 'keepalive', pytania: [7, 8, 9, 99, 100], svg: ['warstwy', {
      title: 'Kto zamknie ciche połączenie?',
      alt: 'ALB czeka 60 s.',
      rows: [{ name: 'Tomcat 20 s', desc: 'zamyka pierwszy', tag: 'czasem 502', tone: 'no' }, { name: 'Tomcat 60 s', desc: 'rzut monetą', tag: 'czasem 502', tone: 'host' }, { name: 'Tomcat 75 s', desc: 'pierwszy jest ALB', tag: 'spokój', tone: 'ok' }],
      note: 'Kończyć ma ten, kto wysyła żądania.' }] },
    { plik: 'nagl', pytania: [10, 11, 12, 13, 14, 15], svg: ['warstwy', {
      title: '502, choć backend odpowiada',
      alt: 'Co napisze log błędów proxy.',
      rows: [{ name: 'too big header', desc: 'za duże ciasteczka', tag: 'większy bufor', tone: 'no' }, { name: 'błąd TLS lub 400', desc: 'http do portu https', tag: 'https://', tone: 'no' }, { name: 'wszystko pasuje', desc: '200', tag: 'działa', tone: 'ok' }],
      note: 'Log aplikacji tego nie pokaże.' }] },
    { plik: 'limit', pytania: [16, 17, 18, 68, 69, 80, 85, 86, 98], svg: ['warstwy', {
      title: '10 żądań naraz, limit 2 na sekundę',
      alt: 'Pomiar w nginx.',
      rows: [{ name: 'domyślnie', desc: '1 × 200, 9 × 503', tag: 'udaje awarię', tone: 'no' }, { name: 'limit_req_status 429', desc: '1 × 200, 9 × 429', tag: 'mówi prawdę', tone: 'ok' }],
      note: 'Zapas na skok ruchu daje burst.' }] },
    { plik: 'pusto', pytania: [19, 20, 21, 22, 23, 24, 66, 67, 91, 92], svg: ['warstwy', {
      title: 'Nie ma zdrowych backendów',
      alt: 'Kto jaki kod zwróci?',
      rows: [{ name: 'nginx', desc: 'no live upstreams', tag: '502', tone: 'no' }, { name: 'Caddy, Envoy, Ingress', desc: 'nie ma komu dać', tag: '503', tone: 'host' }, { name: 'ALB, same chore', desc: 'próbuje wszystkich', tag: 'fail open', tone: 'net' }, { name: 'ALB, pusta grupa', desc: 'nie ma kogo pytać', tag: '503', tone: 'host' }],
      note: 'Ten sam kłopot, różne kody.' }] },
    { plik: 'envoy', pytania: [25, 26, 27], svg: ['warstwy', {
      title: '503 z Envoy: które?',
      alt: 'Flaga w access logu.',
      rows: [{ name: 'UO', desc: 'za dużo naraz', tag: 'limit', tone: 'host' }, { name: 'UH', desc: 'brak zdrowych', tag: 'sprawdzanie', tone: 'no' }, { name: 'UF', desc: 'nie da się połączyć', tag: 'port, sieć', tone: 'no' }],
      note: 'Bez flagi sam kod nic nie wyjaśnia.' }] },
    { plik: 'watki', pytania: [28, 29, 30, 71, 75, 87, 89, 90, 97], svg: ['przeplyw', {
      title: 'Czemu /ping dostaje 504?',
      alt: '4 wątki, limit nginx 3 s.',
      steps: [{ code: '4 wolne', lines: ['zajęły', 'wszystkie wątki'], tone: 'no' }, { code: '/ping', lines: ['staje', 'w kolejce'], tone: 'host' }, { code: 'nginx', lines: ['czeka 3 s', 'i kończy'], tone: 'net' }, { code: 'klient', lines: ['504, choć praca', 'trwa 0 ms'], tone: 'no' }],
      note: 'Liczy się czekanie, a nie sama praca.' }] },
    { plik: 'hikari', pytania: [31, 32, 33], svg: ['warstwy', {
      title: '504, a baza się nudzi',
      alt: 'Pula 10 połączeń, 50 chętnych.',
      rows: [{ name: '10 wątków', desc: 'ma połączenie', tag: 'pracuje', tone: 'ok' }, { name: '40 wątków', desc: 'czeka na połączenie', tag: 'pending = 40', tone: 'no' }, { name: 'baza', desc: 'widzi tylko 10', tag: 'niskie CPU', tone: 'net' }],
      note: 'Najwięcej daje krótsza transakcja.' }] },
    { plik: 'nio', pytania: [34, 35, 36, 72, 73, 88], svg: ['warstwy', {
      title: 'Zielony test, a klient czeka',
      alt: 'Wszystkie wątki zajęte.',
      rows: [{ name: 'test TCP', desc: 'połączenie przyjęte', tag: 'zielony', tone: 'host' }, { name: 'uct', desc: 'łączenie', tag: '0,000 s', tone: 'ok' }, { name: 'urt', desc: 'czekanie na wątek', tag: '3,001 s', tone: 'no' }],
      note: 'Drzwi otwarte, nikt nie podchodzi.' }] },
    { plik: 'duch', pytania: [37, 38, 39, 78], svg: ['przeplyw', {
      title: 'Błąd, a zamówienie jest',
      alt: '504 nie zatrzymuje aplikacji.',
      steps: [{ code: 'klient', lines: ['składa', 'zamówienie'], tone: 'net' }, { code: 'proxy', lines: ['po 5 s', 'daje 504'], tone: 'no' }, { code: 'aplikacja', lines: ['po 7 s', 'zapisuje'], tone: 'host' }, { code: 'klient', lines: ['próbuje znowu:', 'są dwa'], tone: 'no' }],
      note: 'Pomoże klucz idempotencji.' }] },
    { plik: 'klient', pytania: [40, 41, 42, 43, 44, 45, 77], svg: ['warstwy', {
      title: 'Klient nie doczekał',
      alt: 'Kto jak to zapisze?',
      rows: [{ name: 'nginx', desc: '499', tag: 'tylko w logu', tone: 'host' }, { name: 'ALB', desc: '460', tag: 'tylko w logu', tone: 'host' }, { name: 'aplikacja', desc: 'kończy pracę', tag: 'dla nikogo', tone: 'no' }],
      note: 'Najpierw porównaj limity czasu.' }] },
    { plik: 'actuator', pytania: [46, 47, 48, 74, 76], svg: ['warstwy', {
      title: 'Metryki w czasie zatoru',
      alt: 'Wątki aplikacji zajęte.',
      rows: [{ name: 'ten sam port', desc: 'ta sama kolejka', tag: 'cisza', tone: 'no' }, { name: 'osobny port', desc: 'własne wątki', tag: 'działa', tone: 'ok' }],
      note: 'Nie wystawiaj tego portu na świat.' }] },
    { plik: 'failover', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Baza zmieniła adres',
      alt: 'Co zrobią połączenia?',
      rows: [{ name: 'bez limitu odczytu', desc: 'czekają na stary adres', tag: 'minuty', tone: 'no' }, { name: 'limit odczytu', desc: 'przerywa po kilku s', tag: 'nowa próba', tone: 'ok' }, { name: 'krótki TTL w Javie', desc: 'pyta DNS ponownie', tag: 'nowy adres', tone: 'ok' }],
      note: 'Potrzebne są oba ustawienia.' }] },
    { plik: 'budzet', pytania: [52, 53, 54, 93, 94], svg: ['warstwy', {
      title: 'Kto ma się poddać pierwszy?',
      alt: 'Od klienta w głąb.',
      rows: [{ name: 'klient', desc: '30 s', tag: 'czeka najdłużej', tone: 'ok' }, { name: 'ALB', desc: '25 s', tag: 'krócej', tone: 'net' }, { name: 'nginx', desc: '22 s', tag: 'jeszcze krócej', tone: 'net' }, { name: 'zapytanie do bazy', desc: '20 s', tag: 'pierwsze', tone: 'host' }],
      note: 'Raport 45 s: przyjmij i oddaj później.' }] },
    { plik: 'kto', pytania: [55, 56, 57, 58, 59, 60, 79, 95, 96], svg: ['warstwy', {
      title: 'Kto napisał ten kod?',
      alt: 'status i upstream_status.',
      rows: [{ name: '503 i −', desc: 'proxy, limit', tag: 'log proxy', tone: 'host' }, { name: '502 i 502', desc: 'rozmowa zerwana', tag: 'log proxy', tone: 'no' }, { name: '503 i 503', desc: 'aplikacja', tag: 'log aplikacji', tone: 'net' }],
      note: 'Od tego zacznij, potem szukaj przyczyny.' }] },
  ],
  '05': [
    { plik: 'wyciek', pytania: [1, 2, 3, 71, 82, 83, 84, 99], svg: ['przeplyw', {
      title: 'Jak Bob dostał dane Alicji?',
      alt: 'public, max-age=60 na profilu.',
      steps: [{ code: 'Alicja', lines: ['pyta o profil', 'MISS'], tone: 'net' }, { code: 'CDN', lines: ['zapisuje kopię', 'dla wszystkich'], tone: 'no' }, { code: 'Bob', lines: ['pyta o profil', 'HIT'], tone: 'host' }, { code: 'Bob', lines: ['widzi', 'dane Alicji'], tone: 'no' }],
      note: 'Dla danych użytkownika: private, no-store.' }] },
    { plik: 'front', pytania: [4, 5, 6, 67, 70, 81, 96], svg: ['warstwy', {
      title: 'Co jak długo trzymać?',
      alt: 'Strona i jej pliki.',
      rows: [{ name: 'index.html, 1 h', desc: 'stary przez godzinę', tag: 'źle', tone: 'no' }, { name: 'index.html, no-cache', desc: 'zawsze pyta', tag: 'nowy od razu', tone: 'ok' }, { name: 'app.3f9a1c.js, rok', desc: 'nowa wersja, nowa nazwa', tag: 'bez pytania', tone: 'ok' }],
      note: 'Hash w nazwie zastępuje purge.' }] },
    { plik: 'cena', pytania: [7, 8, 9, 68, 85, 86], svg: ['przeplyw', {
      title: 'Kiedy zobaczę nową cenę?',
      alt: 's-maxage=6, pomiar w nginx.',
      steps: [{ code: 'zmiana ceny', lines: ['CDN nic', 'nie wie'], tone: 'host' }, { code: 'do 6 s', lines: ['HIT', 'stara cena'], tone: 'no' }, { code: 'po 6 s', lines: ['STALE', 'stara, pobiera nową'], tone: 'net' }, { code: 'następny', lines: ['HIT', 'nowa cena'], tone: 'ok' }],
      note: 'Szybciej: purge zaraz po zmianie.' }] },
    { plik: 'klucz', pytania: [10, 11, 12, 72, 91, 92], svg: ['warstwy', {
      title: 'Ten sam wynik, inny adres',
      alt: 'Pomiar wyszukiwania.',
      rows: [{ name: 'q=kawa', desc: 'pierwszy raz', tag: 'MISS', tone: 'net' }, { name: 'q=kawa', desc: 'ten sam adres', tag: 'HIT', tone: 'ok' }, { name: 'q=kawa&utm_source=…', desc: 'dopisek z kampanii', tag: 'MISS', tone: 'no' }, { name: 'q=herbata', desc: 'inny wynik', tag: 'MISS', tone: 'net' }],
      note: 'Do klucza weź tylko q.' }] },
    { plik: 'vary', pytania: [13, 14, 15, 16, 17, 18, 76, 77], svg: ['warstwy', {
      title: 'Ile kopii zrobi Vary?',
      alt: 'Od czego zależy treść?',
      rows: [{ name: 'brak Vary', desc: 'jedna dla wszystkich', tag: 'zły język', tone: 'no' }, { name: 'Accept-Language', desc: 'po jednej na język', tag: 'dobrze', tone: 'ok' }, { name: 'User-Agent, Cookie', desc: 'po jednej na osobę', tag: 'brak trafień', tone: 'no' }],
      note: 'Najprościej mieć język w adresie.' }] },
    { plik: 'awaria', pytania: [19, 20, 21, 69, 73, 74, 87, 88], svg: ['warstwy', {
      title: 'Origin nie działa. Co widzi klient?',
      alt: 'Pomiar.',
      rows: [{ name: 'plik z hashem', desc: 'świeża kopia', tag: '200 HIT', tone: 'ok' }, { name: 'katalog', desc: 'stara kopia', tag: '200 STALE', tone: 'host' }, { name: 'profil, no-store', desc: 'nie ma kopii', tag: '504', tone: 'no' }],
      note: 'Dla profilu przygotuj ładny komunikat.' }] },
    { plik: 'origin', pytania: [22, 23, 24, 79, 89, 90], svg: ['warstwy', {
      title: 'Kto wejdzie wprost do originu?',
      alt: 'Z pominięciem CDN.',
      rows: [{ name: '0.0.0.0/0', desc: 'każdy', tag: 'omija WAF', tone: 'no' }, { name: 'lista adresów CDN', desc: 'także cudze CloudFront', tag: 'prawie dobrze', tone: 'host' }, { name: 'lista i sekret', desc: 'tylko Twój CDN', tag: 'dobrze', tone: 'ok' }],
      note: 'Sekret to nagłówek dodawany przez CDN.' }] },
    { plik: 'deception', pytania: [25, 26, 27, 78, 93, 94, 100], svg: ['przeplyw', {
      title: 'Profil udaje plik .css',
      alt: '/api/me/avatar.css.',
      steps: [{ code: 'ofiara', lines: ['klika link,', 'jest zalogowana'], tone: 'host' }, { code: 'aplikacja', lines: ['pomija końcówkę,', 'daje profil'], tone: 'no' }, { code: 'CDN', lines: ['widzi .css', 'i zapisuje'], tone: 'no' }, { code: 'atakujący', lines: ['pobiera', 'kopię'], tone: 'no' }],
      note: 'Aplikacja ma odpowiedzieć 404.' }] },
    { plik: 'poison', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Jedno żądanie zatruwa wszystkich',
      alt: 'Nagłówka nie ma w kluczu.',
      steps: [{ code: 'atakujący', lines: ['X-Forwarded-Host:', 'evil.example'], tone: 'no' }, { code: 'aplikacja', lines: ['wstawia go', 'do adresu skryptu'], tone: 'host' }, { code: 'CDN', lines: ['zapisuje', 'jak zwykłą'], tone: 'no' }, { code: 'wszyscy', lines: ['dostają', 'obcy skrypt'], tone: 'no' }],
      note: 'Nie buduj strony z tego nagłówka.' }] },
    { plik: 'cookie', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Sesja w kopii strony',
      alt: 'Set-Cookie w publicznej odpowiedzi.',
      steps: [{ code: 'Alicja', lines: ['dostaje', 'Set-Cookie: A'], tone: 'net' }, { code: 'CDN', lines: ['zapisuje całość', 'z ciasteczkiem'], tone: 'no' }, { code: 'Bob', lines: ['dostaje', 'Set-Cookie: A'], tone: 'host' }, { code: 'Bob', lines: ['jest', 'Alicją'], tone: 'no' }],
      note: 'Publiczna odpowiedź nie nadaje sesji.' }] },
    { plik: 'etag', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co oszczędza ETag?',
      alt: 'Odpowiedź 304.',
      rows: [{ name: 'ShallowEtagHeaderFilter', desc: 'baza i treść, potem ETag', tag: 'tylko transfer', tone: 'host' }, { name: 'checkNotModified', desc: 'najpierw wersja', tag: 'transfer i praca', tone: 'ok' }],
      note: '304 nie znaczy, że nic nie policzono.' }] },
    { plik: 'nic304', pytania: [37, 38, 39, 80, 97, 98], svg: ['przeplyw', {
      title: 'Kto zgubił pytanie?',
      alt: 'nginx z włączonym cache.',
      steps: [{ code: 'przeglądarka', lines: ['If-None-Match:', 'index-7'], tone: 'ok' }, { code: 'nginx', lines: ['nie przekazuje', 'pytania'], tone: 'no' }, { code: 'origin', lines: ['widzi zwykłe', 'żądanie'], tone: 'host' }, { code: 'odpowiedź', lines: ['200, całość,', 'zamiast 304'], tone: 'no' }],
      note: 'Dla HTML wyłącz proxy_cache.' }] },
    { plik: 'security', pytania: [40, 41, 42, 95], svg: ['warstwy', {
      title: 'Skąd wzięło się no-store?',
      alt: 'Spring Security.',
      rows: [{ name: 'brak nagłówka', desc: 'filtr dopisuje', tag: 'no-store', tone: 'host' }, { name: 'kontroler ustawił', desc: 'filtr nie rusza', tag: 'Twój nagłówek', tone: 'ok' }, { name: 'wyłączone wszędzie', desc: 'brak ochrony', tag: 'ryzyko', tone: 'no' }],
      note: 'Zrób wyjątek tylko dla publicznych.' }] },
    { plik: 'droga', pytania: [43, 44, 45, 46, 47, 48], svg: ['warstwy', {
      title: 'Dwa odcinki drogi',
      alt: 'Klient, CDN, origin.',
      rows: [{ name: 'klient do CDN', desc: 'HTTPS', tag: 'kłódka', tone: 'ok' }, { name: 'CDN do originu, HTTP', desc: 'otwarty tekst', tag: 'podsłuch', tone: 'no' }, { name: 'CDN do originu, HTTPS', desc: 'certyfikat sprawdzony', tag: 'dobrze', tone: 'ok' }, { name: 'adres w logu', desc: 'CDN, nie klient', tag: 'czytaj nagłówek', tone: 'host' }],
      note: 'Kłódka mówi tylko o pierwszym odcinku.' }] },
    { plik: 'dwacache', pytania: [49, 50, 51, 63, 66], svg: ['warstwy', {
      title: 'Gdzie leży stara kopia?',
      alt: 'Po purge.',
      rows: [{ name: 'CDN', desc: 'wyczyszczony', tag: 'nowa', tone: 'ok' }, { name: 'przeglądarka', desc: 'purge jej nie dotyczy', tag: 'stara', tone: 'no' }],
      note: 'Przeglądarce krótko, CDN dłużej.' }] },
    { plik: 'tlum', pytania: [52, 53, 54, 75], svg: ['warstwy', {
      title: 'Kopia wygasła, pyta 1000 osób',
      alt: 'Ile pytań do originu?',
      rows: [{ name: 'bez ochrony', desc: 'każdy osobno', tag: '1000', tone: 'no' }, { name: 'proxy_cache_lock', desc: 'jeden pobiera, reszta czeka', tag: '1', tone: 'ok' }, { name: 'stale-while-reval.', desc: 'reszta dostaje starą', tag: '1', tone: 'ok' }],
      note: 'Regularne skoki co max-age to ten objaw.' }] },
    { plik: 'bledy', pytania: [55, 56, 57], svg: ['warstwy', {
      title: '500 przez pięć minut',
      alt: 'Origin naprawiony po 10 s.',
      rows: [{ name: 'błąd trzymany 5 min', desc: 'ludzie widzą 500', tag: 'za długo', tone: 'no' }, { name: 'błąd trzymany 5 s', desc: 'chroni origin', tag: 'dobrze', tone: 'ok' }],
      note: 'Aplikacja jest już zdrowa, winna jest kopia.' }] },
    { plik: 's3', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kto pobierze plik z S3?',
      alt: 'Plik prywatny.',
      rows: [{ name: 'publiczny bucket', desc: 'każdy', tag: 'wyciek', tone: 'no' }, { name: 'OAC', desc: 'tylko przez CDN', tag: 'ale każdy', tone: 'host' }, { name: 'OAC i podpisany adres', desc: 'wybrane osoby, do czasu', tag: 'dobrze', tone: 'ok' }],
      note: 'OAC nie sprawdza, kim jest człowiek.' }] },
    { plik: 'slowa', pytania: [64, 65], svg: ['warstwy', {
      title: 'no-cache to nie no-store',
      alt: 'Co wolno zrobić z kopią?',
      rows: [{ name: 'no-cache', desc: 'zapisz, ale pytaj', tag: 'przed użyciem', tone: 'host' }, { name: 'no-store', desc: 'nie zapisuj', tag: 'nigdzie', tone: 'no' }, { name: 'private', desc: 'tylko przeglądarka', tag: 'CDN nie', tone: 'net' }],
      note: 'Nazwa no-cache myli prawie każdego.' }] },
    { plik: 'pop', pytania: [61, 62], svg: ['warstwy', {
      title: 'Skąd przychodzi odpowiedź?',
      alt: 'Klient w Warszawie.',
      rows: [{ name: 'PoP w pobliżu', desc: 'ma kopię', tag: 'szybko', tone: 'ok' }, { name: 'origin daleko', desc: 'gdy kopii nie ma', tag: 'wolniej', tone: 'host' }],
      note: 'Bliższy PoP wybiera anycast albo DNS.' }] },
  ],
  '06': [
    { plik: 'klucz', pytania: [1, 2, 3, 7, 8, 9, 79, 100], svg: ['warstwy', {
      title: 'Kogo właściwie liczysz?',
      alt: 'Po czym rozróżniasz klientów.',
      rows: [{ name: 'adres za NAT', desc: '1000 osób, 1 limit', tag: 'blokada firmy', tone: 'no' }, { name: 'adres za CDN', desc: 'wszyscy, 1 limit', tag: 'blokada świata', tone: 'no' }, { name: 'botnet', desc: '1 osoba, 1000 limitów', tag: 'nie działa', tone: 'no' }, { name: 'klient z tokenu', desc: '1 osoba, 1 limit', tag: 'dobrze', tone: 'ok' }],
      note: 'Adres zostaw na ruch bez logowania.' }] },
    { plik: 'wspolny', pytania: [4, 5, 6, 42, 71, 87, 88, 98], svg: ['warstwy', {
      title: 'Ile przejdzie na start?',
      alt: 'Kubełek ma 10 żetonów.',
      rows: [{ name: '2 bramy, Redis', desc: 'jeden wspólny kubełek', tag: '10', tone: 'ok' }, { name: '2 bramy, każda swój', desc: 'dwa kubełki', tag: '20', tone: 'host' }, { name: '5 bram, każda swój', desc: 'pięć kubełków', tag: '50', tone: 'no' }],
      note: 'Skalowanie nie może zmieniać limitu.' }] },
    { plik: 'burza', pytania: [10, 11, 12, 25, 26, 27, 69, 78, 92], svg: ['przeplyw', {
      title: 'Jak odmowa tworzy tłok',
      alt: 'Klient ponawia od razu.',
      steps: [{ code: 'limit', lines: ['odmawia', '429'], tone: 'host' }, { code: 'klient', lines: ['próbuje znowu', 'po 1 ms'], tone: 'no' }, { code: 'brama', lines: ['odmawia', 'jeszcze raz'], tone: 'host' }, { code: 'ruch', lines: ['rośnie', '5 razy'], tone: 'no' }],
      note: 'Pomoże Retry-After i losowa przerwa.' }] },
    { plik: 'redis', pytania: [13, 14, 15, 16, 17, 18, 72, 73, 85, 86, 99], svg: ['warstwy', {
      title: 'Redis padł. Co robi limiter?',
      alt: '15 żądań w laboratorium.',
      rows: [{ name: 'timeout 500 ms', desc: 'przepuszcza, ale czeka', tag: '0,61 s każde', tone: 'no' }, { name: 'timeout 50 ms', desc: 'przepuszcza szybko', tag: 'prawie nic', tone: 'host' }, { name: 'i limit lokalny', desc: 'liczy z grubsza', tag: 'ochrona zostaje', tone: 'ok' }],
      note: 'Zero odmów to wtedy zły znak.' }] },
    { plik: 'login', pytania: [19, 20, 21, 90, 95, 96], svg: ['warstwy', {
      title: 'Kto zatrzyma kogo?',
      alt: 'Trzy miejsca na limit.',
      rows: [{ name: 'CDN i WAF', desc: 'zalew z botnetu', tag: 'po adresie', tone: 'net' }, { name: 'brama', desc: 'klient ponad plan', tag: 'po kluczu', tone: 'ok' }, { name: 'aplikacja', desc: 'zgadywanie haseł', tag: 'po loginie', tone: 'host' }],
      note: 'Tylko aplikacja wie, czy hasło było dobre.' }] },
    { plik: 'okno', pytania: [22, 23, 24, 74, 80, 84], svg: ['przeplyw', {
      title: 'Dwa limity w sekundę',
      alt: 'Fixed window, 50 na 10 s.',
      steps: [{ code: '0,5 s przed', lines: ['wysyła 30', 'przeszły'], tone: 'host' }, { code: 'granica okna', lines: ['licznik', 'spada do 0'], tone: 'no' }, { code: '0,5 s po', lines: ['wysyła 30', 'przeszły'], tone: 'host' }, { code: 'razem', lines: ['60 w ciągu', 'jednej sekundy'], tone: 'no' }],
      note: 'Limit na 10 s wynosił 50.' }] },
    { plik: 'kody', pytania: [28, 29, 30, 68, 77], svg: ['warstwy', {
      title: 'Który kod dostanie klient?',
      alt: 'Trzy różne odmowy.',
      rows: [{ name: '403', desc: 'nie podał klucza', tag: 'kto pyta?', tone: 'net' }, { name: '429', desc: 'za dużo żądań', tag: 'zwolnij', tone: 'ok' }, { name: '503 z limitu nginx', desc: 'udaje awarię', tag: 'popraw na 429', tone: 'no' }],
      note: '429 nie psuje wskaźnika dostępności.' }] },
    { plik: 'koszt', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Ile kosztuje raport?',
      alt: 'Limit klienta: 10 żetonów.',
      rows: [{ name: 'każdy po 1', desc: '10 raportów naraz', tag: 'baza pada', tone: 'no' }, { name: 'raport za 10', desc: '1 raport', tag: 'baza żyje', tone: 'ok' }, { name: 'odczyt za 1', desc: '10 odczytów', tag: 'bez zmian', tone: 'ok' }],
      note: 'Ustawia to requestedTokens.' }] },
    { plik: 'brakklucza', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Żądanie bez X-Api-Key',
      alt: 'Co zrobi brama?',
      rows: [{ name: 'deny-empty-key=false', desc: 'przechodzi bez limitu', tag: '200', tone: 'no' }, { name: 'deny-empty-key=true', desc: 'odmowa', tag: '403', tone: 'ok' }],
      note: 'Sprawdź to jednym poleceniem curl.' }] },
    { plik: 'petla', pytania: [37, 38, 39, 62], svg: ['warstwy', {
      title: 'Jeden filtr czeka na bazę',
      alt: 'Ile żądań stoi?',
      rows: [{ name: 'WebFlux, JDBC w filtrze', desc: 'jeden wątek na wielu', tag: 'setki stoją', tone: 'no' }, { name: 'WebFlux, bez czekania', desc: 'wątek wraca do pracy', tag: 'nikt', tone: 'ok' }, { name: 'MVC', desc: 'każde ma swój wątek', tag: 'tylko to jedno', tone: 'ok' }],
      note: 'Niskie CPU i duże opóźnienie to ten znak.' }] },
    { plik: 'partner', pytania: [43, 44, 45, 91], svg: ['przeplyw', {
      title: 'Zwolnij, zanim partner odmówi',
      alt: 'Limit partnera: 50 na sekundę.',
      steps: [{ code: 'aplikacja', lines: ['chce wysłać', '80 na sekundę'], tone: 'host' }, { code: 'RateLimiter', lines: ['przepuszcza', '45 na sekundę'], tone: 'ok' }, { code: 'reszta', lines: ['czeka', 'w kolejce'], tone: 'net' }, { code: 'partner', lines: ['nie musi', 'odmawiać'], tone: 'ok' }],
      note: 'Zostaw mały zapas, tu 5.' }] },
    { plik: 'plany', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Darmowi zabierają płacącym',
      alt: 'Jeden limit czy osobne?',
      rows: [{ name: 'wspólny limit', desc: 'wszyscy po równo', tag: 'pro cierpi', tone: 'no' }, { name: 'free: 2 na s', desc: 'mały kubełek', tag: '10', tone: 'net' }, { name: 'pro: 20 na s', desc: 'duży kubełek', tag: '100', tone: 'ok' }],
      note: 'Klucz mówi kto, a plan ile.' }] },
    { plik: 'ttl', pytania: [49, 50, 51, 70], svg: ['warstwy', {
      title: 'Co zostaje w Redis?',
      alt: 'Klient przestał wysyłać.',
      rows: [{ name: 'bez TTL', desc: 'wpis na zawsze', tag: 'TTL −1', tone: 'no' }, { name: 'RedisRateLimiter', desc: 'wpis znika', tag: 'TTL 4 s', tone: 'ok' }],
      note: 'Szukaj przez --scan, nie KEYS.' }] },
    { plik: 'umowa', pytania: [52, 53, 54], svg: ['warstwy', {
      title: '„1000 na dobę” to nie 12 na sekundę',
      alt: 'Policz na dobę.',
      rows: [{ name: '12 na sekundę', desc: '× 86 400 s', tag: '1 036 800', tone: 'no' }, { name: 'okno dobowe', desc: 'liczy zużycie', tag: '1000', tone: 'ok' }, { name: 'i kubełek', desc: 'chroni przed skokiem', tag: 'na sekundę', tone: 'ok' }],
      note: 'Potrzebne są oba limity.' }] },
    { plik: 'timeout', pytania: [55, 56, 57, 40, 41], svg: ['warstwy', {
      title: 'Usługa odpowiada za wolno',
      alt: 'Co robi brama?',
      rows: [{ name: 'bez limitu', desc: 'trzyma połączenia', tag: 'staje wszystko', tone: 'no' }, { name: 'connect-timeout', desc: 'łączy się szybko', tag: 'nie wystarczy', tone: 'host' }, { name: 'response-timeout', desc: 'przerywa czekanie', tag: 'reszta działa', tone: 'ok' }],
      note: 'Jedna wolna usługa nie może zająć bramy.' }] },
    { plik: 'skoki', pytania: [58, 59, 60, 67, 82], svg: ['warstwy', {
      title: 'Kiedy wpadają żetony?',
      alt: '5 na sekundę.',
      rows: [{ name: 'w głowie', desc: 'po jednym', tag: 'co 200 ms', tone: 'net' }, { name: 'RedisRateLimiter', desc: 'po pięć naraz', tag: 'co 1 s', tone: 'host' }, { name: 'Bucket4j', desc: 'płynnie', tag: 'dokładniej', tone: 'ok' }],
      note: 'Średnia w obu przypadkach ta sama.' }] },
    { plik: 'algorytm', pytania: [61, 63, 75, 76, 83], svg: ['warstwy', {
      title: 'Który algorytm do czego?',
      alt: '90 żądań w modelu.',
      rows: [{ name: 'token bucket', desc: 'krótkie serie wolno', tag: '32', tone: 'ok' }, { name: 'leaky bucket', desc: 'równe tempo, czekanie', tag: '32', tone: 'net' }, { name: 'sliding window', desc: 'dokładna kwota', tag: '50', tone: 'ok' }, { name: 'fixed window', desc: 'proste, ale nieszczelne', tag: '80', tone: 'no' }],
      note: 'Fixed i sliding miały limit 50 na 10 s.' }] },
    { plik: 'rachunek', pytania: [64, 65, 66, 81, 93, 97], svg: ['warstwy', {
      title: 'Ile przejdzie w 10 s?',
      alt: '50 żądań na sekundę, razem 500.',
      rows: [{ name: 'zapas', desc: 'pełny kubełek', tag: '10', tone: 'net' }, { name: 'dosypane', desc: '5 × 10 s', tag: '50', tone: 'net' }, { name: '200', desc: '10 + 50', tag: '60', tone: 'ok' }, { name: '429', desc: '500 − 60', tag: '440', tone: 'no' }],
      note: 'Najczęściej zapomina się o zapasie.' }] },
    { plik: 'xff', pytania: [89, 94], svg: ['warstwy', {
      title: 'Który adres jest prawdziwy?',
      alt: 'X-Forwarded-For za jednym proxy.',
      rows: [{ name: 'pierwszy wpis', desc: 'wpisał go klient', tag: 'może kłamać', tone: 'no' }, { name: 'ostatni wpis', desc: 'dopisało Twoje proxy', tag: 'pewny', tone: 'ok' }, { name: 'getRemoteAddress', desc: 'samo proxy', tag: 'to nie klient', tone: 'host' }],
      note: 'Dla jednego proxy: maxTrustedIndex(1).' }] },
  ],
  '07': [
    { plik: 'czas', pytania: [1, 4, 62, 64, 66, 81, 85], svg: ['warstwy', {
      title: 'Co mówi czas odpowiedzi?',
      alt: 'Pomiar z laboratorium.',
      rows: [{ name: '0,005 s', desc: 'ktoś odmówił', tag: 'zamknięty port', tone: 'no' }, { name: '1,00 s', desc: 'ktoś przerwał', tag: 'timeout proxy', tone: 'host' }, { name: 'około 3 s', desc: 'ktoś szukał nazwy', tag: 'DNS', tone: 'net' }, { name: '4 do 5 s', desc: 'ktoś szukał drogi', tag: 'zła trasa', tone: 'no' }],
      note: 'Równy czas zdradza zegar, a nie pracę.' }] },
    { plik: 'nazwa', pytania: [2, 3, 63, 82], svg: ['warstwy', {
      title: 'Kogo zapytać o nazwę?',
      alt: 'shop-api.',
      rows: [{ name: 'nslookup z laptopa', desc: 'inny DNS', tag: 'myli', tone: 'no' }, { name: 'nslookup z proxy', desc: 'ten sam DNS', tag: 'NXDOMAIN', tone: 'ok' }],
      note: 'Pytaj stamtąd, skąd wychodzi żądanie.' }] },
    { plik: 'port', pytania: [5, 6, 65, 83, 84, 99], svg: ['warstwy', {
      title: 'Dwa numery, które się nie spotkały',
      alt: '502 w kilka milisekund.',
      rows: [{ name: 'proxy puka', desc: '8080', tag: 'odmowa', tone: 'no' }, { name: 'aplikacja słucha', desc: '8081', tag: 'cisza w logu', tone: 'host' }, { name: 'jedna zmienna', desc: '8080 i 8080', tag: '200', tone: 'ok' }],
      note: 'W Kubernetes to targetPort i port aplikacji.' }] },
    { plik: 'ucina', pytania: [7, 8, 9, 10, 11, 12, 67, 86], svg: ['przeplyw', {
      title: 'Czemu log aplikacji jest pusty?',
      alt: 'Limit w proxy 1 s.',
      steps: [{ code: '0 s', lines: ['żądanie', 'trafia do aplikacji'], tone: 'net' }, { code: '1 s', lines: ['proxy ucina', '504'], tone: 'no' }, { code: 'do 4 s', lines: ['aplikacja dalej', 'szuka bazy'], tone: 'host' }, { code: 'ponad 4 s', lines: ['dopiero teraz', 'pisze błąd'], tone: 'no' }],
      note: 'Podnieś limit, a zobaczysz prawdziwy błąd.' }] },
    { plik: 'trasa', pytania: [13, 14, 15, 43, 44, 45, 68, 69, 70, 87, 88], svg: ['warstwy', {
      title: 'Która trasa wygra?',
      alt: 'Droga do 10.117.3.10.',
      rows: [{ name: '10.117.3.10/32', desc: 'przez bramę, której nie ma', tag: 'wygrywa', tone: 'no' }, { name: '10.117.3.0/24', desc: 'wprost', tag: 'przegrywa', tone: 'host' }, { name: 'po usunięciu /32', desc: 'zostaje /24', tag: 'baza działa', tone: 'ok' }],
      note: 'Wygrywa dłuższy prefiks, nie nowszy wpis.' }] },
    { plik: 'cert', pytania: [16, 17, 18, 46, 47, 48, 71, 72], svg: ['warstwy', {
      title: 'Dlaczego baza nie przeszła?',
      alt: 'Aplikacja łączy się z db.',
      rows: [{ name: 'SAN: db-legacy.lab', desc: 'inna nazwa', tag: 'kod 62', tone: 'no' }, { name: 'SAN: db', desc: 'ta sama nazwa', tag: 'kod 0', tone: 'ok' }, { name: 'SAN: obie', desc: 'na czas zmiany nazwy', tag: 'kod 0', tone: 'ok' }],
      note: 'Ważna data i dobre CA nie wystarczą.' }] },
    { plik: 'sslmode', pytania: [19, 20, 21, 73, 89, 90], svg: ['warstwy', {
      title: 'Co sprawdza sslmode?',
      alt: 'pgjdbc.',
      rows: [{ name: 'require', desc: 'szyfruje', tag: 'nie wie z kim', tone: 'no' }, { name: 'verify-ca', desc: 'i podpis CA', tag: 'nie zna nazwy', tone: 'host' }, { name: 'verify-full', desc: 'i nazwę', tag: 'wszystko', tone: 'ok' }],
      note: 'Popraw certyfikat, a nie sprawdzanie.' }] },
    { plik: 'pula', pytania: [22, 23, 24, 49, 50, 51, 74, 75, 92, 98], svg: ['warstwy', {
      title: 'Lista czeka za raportami',
      alt: 'Pula 2 połączeń, 4 raporty naraz.',
      rows: [{ name: 'raport 1 i 2', desc: 'trzymają po 1,5 s', tag: '2 zajęte', tone: 'host' }, { name: 'raport 3 i 4', desc: 'stoją w kolejce', tag: 'czekają', tone: 'net' }, { name: 'lista zamówień', desc: 'czeka 1 s', tag: '500', tone: 'no' }],
      note: 'Raportom daj osobny limit.' }] },
    { plik: 'zmienna', pytania: [25, 26, 27, 76, 93, 94], svg: ['warstwy', {
      title: 'Jak Spring czyta nazwę zmiennej?',
      alt: 'Końcówka po HIKARI_.',
      rows: [{ name: 'MAXIMUM_POOL_SIZE', desc: 'maximum.pool.size', tag: 'pominięta', tone: 'no' }, { name: 'MAXIMUMPOOLSIZE', desc: 'maximumpoolsize', tag: 'działa', tone: 'ok' }],
      note: 'Podkreślnik zamienia się w kropkę.' }] },
    { plik: 'start', pytania: [28, 29, 30, 77], svg: ['przeplyw', {
      title: 'Zła nazwa budzi bazę przy starcie',
      alt: 'CONNECTION_TIMEOUT.',
      steps: [{ code: 'Spring', lines: ['czyta jako', 'connection.timeout'], tone: 'host' }, { code: 'szuka', lines: ['właściwości', 'connection'], tone: 'net' }, { code: 'woła', lines: ['getConnection()', 'przy starcie'], tone: 'no' }, { code: 'baza leży', lines: ['aplikacja', 'nie wstaje'], tone: 'no' }],
      note: 'Dobrze: CONNECTIONTIMEOUT.' }] },
    { plik: 'sondy', pytania: [31, 32, 33, 78, 79, 97], svg: ['warstwy', {
      title: 'Kto zauważy awarię?',
      alt: '502 dla wszystkich.',
      rows: [{ name: 'liveness', desc: 'proces żyje', tag: 'zielona', tone: 'host' }, { name: 'test na :8080', desc: 'omija proxy', tag: 'może być zielony', tone: 'host' }, { name: 'test drogą klienta', desc: 'DNS, TLS, proxy, baza', tag: 'czerwony', tone: 'ok' }],
      note: 'Liveness mówi prawdę, tylko o czym innym.' }] },
    { plik: 'naraz', pytania: [34, 35, 36, 55, 56, 57, 95], svg: ['warstwy', {
      title: 'Co właściwie pomogło?',
      alt: 'Dwa sposoby naprawiania.',
      rows: [{ name: 'pięć zmian naraz', desc: 'działa, nie wiadomo czemu', tag: 'wróci', tone: 'no' }, { name: 'jedna zmiana, pomiar', desc: 'wiadomo, co pomogło', tag: 'zapisane', tone: 'ok' }],
      note: 'Notuj godzinę, zmianę i wynik.' }] },
    { plik: 'limity', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Limit 300 s w każdej warstwie',
      alt: 'Baza nie odpowiada.',
      rows: [{ name: '300 s wszędzie', desc: 'wątki stoją', tag: 'wszystko wisi', tone: 'no' }, { name: 'coraz krócej w głąb', desc: 'błąd z właściwej warstwy', tag: 'wiadomo kto', tone: 'ok' }],
      note: 'Długi limit nie naprawia, tylko ukrywa.' }] },
    { plik: 'wglab', pytania: [40, 41, 42, 61], svg: ['przeplyw', {
      title: 'Idź tą drogą co żądanie',
      alt: 'Sześć usterek po kolei.',
      steps: [{ code: 'proxy', lines: ['nazwa', 'port, timeout'], tone: 'net' }, { code: 'system', lines: ['trasa', 'do bazy'], tone: 'net' }, { code: 'TLS', lines: ['nazwa', 'w certyfikacie'], tone: 'net' }, { code: 'pula', lines: ['dopiero', 'pod obciążeniem'], tone: 'net' }],
      note: 'Zmiana objawu to postęp, nie koniec.' }] },
    { plik: 'smoke', pytania: [52, 53, 54, 80], svg: ['warstwy', {
      title: 'Zielony test, a klient ma 502',
      alt: 'Pod jaki adres puka test?',
      rows: [{ name: 'localhost:8080', desc: 'tylko aplikacja', tag: '200', tone: 'no' }, { name: 'https://sklep', desc: 'DNS, TLS, proxy', tag: '502', tone: 'ok' }],
      note: 'Drugi test mówi prawdę o kliencie.' }] },
    { plik: 'proces', pytania: [58, 59, 60, 96], svg: ['warstwy', {
      title: 'Gdzie zatrzymać złą zmianę?',
      alt: 'Porządki w konfiguracji.',
      rows: [{ name: 'przegląd', desc: 'druga osoba', tag: 'zła nazwa', tone: 'ok' }, { name: 'automat', desc: 'porty i klucze', tag: 'zły port', tone: 'ok' }, { name: 'wdrożenie po kawałku', desc: 'mała część ruchu', tag: 'mało szkód', tone: 'host' }, { name: 'nikt nie patrzy', desc: 'wszyscy klienci', tag: 'awaria', tone: 'no' }],
      note: 'Szukaj luki w procesie, nie winnego.' }] },
    { plik: 'rachunek', pytania: [91], svg: ['warstwy', {
      title: 'Ile połączeń naprawdę potrzeba?',
      alt: 'Liczba na sekundę × czas trwania.',
      rows: [{ name: 'lista', desc: '20 × 0,01 s', tag: '0,2', tone: 'ok' }, { name: 'raporty', desc: '4 naraz', tag: '4', tone: 'host' }, { name: 'z zapasem', desc: 'na skoki ruchu', tag: '10', tone: 'net' }],
      note: '20 żądań na sekundę to nie 20 połączeń.' }] },
  ],
};
