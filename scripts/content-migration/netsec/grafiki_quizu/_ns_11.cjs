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
};
