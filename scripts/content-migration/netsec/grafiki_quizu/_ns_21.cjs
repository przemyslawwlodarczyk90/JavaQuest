module.exports = {
  '01': [
    { plik: 'most', pytania: [1, 2, 3, 64, 82], svg: ['przeplyw', {
      title: 'Jak serwer WWW trafił do bazy?',
      alt: 'Strefy są, a droga też.',
      steps: [{ code: 'edge', lines: ['strefa', 'brzegowa'], tone: 'no' }, { code: 'mgmt', lines: ['wspólny', 'korytarz'], tone: 'no' }, { code: 'db:5432', lines: ['bez udziału', 'aplikacji'], tone: 'no' }, { code: 'naprawa', lines: ['osobna sieć', 'na serwer'], tone: 'ok' }],
      note: 'Na diagramie stref tego korytarza nie widać.' }] },
    { plik: 'wyniki', pytania: [62, 63, 65, 81], svg: ['warstwy', {
      title: 'Ile zbędnych ścieżek zostało?',
      alt: 'Potrzebnych jest zawsze 7.',
      rows: [{ name: 'płaska sieć', desc: '35 otwartych', tag: '28', tone: 'no' }, { name: 'strefy i wspólne mgmt', desc: '24 otwarte', tag: '17', tone: 'no' }, { name: 'osobne sieci mgmt', desc: '20 otwartych', tag: '13', tone: 'host' }, { name: 'usługi na adresie', desc: '7 otwartych', tag: '0', tone: 'ok' }],
      note: 'Najwięcej dała zmiana adresu nasłuchu.' }] },
    { plik: 'nasluch', pytania: [4, 5, 6, 79], svg: ['warstwy', {
      title: 'Skąd widać SSH?',
      alt: 'Serwer brzegowy ma dwa adresy.',
      rows: [{ name: '0.0.0.0:22', desc: 'słucha na obu adresach', tag: 'też z internetu', tone: 'no' }, { name: '10.231.4.11:22', desc: 'słucha od strony zarządzania', tag: 'tylko jump', tone: 'ok' }],
      note: 'Sprawdź ss na hoście i skan z zewnątrz.' }] },
    { plik: 'regula', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Co zrobić z regułą bez właściciela?',
      alt: 'Ma 6 lat i komentarz „test”.',
      steps: [{ code: 'licznik', lines: ['kto używał', 'przez 90 dni?'], tone: 'net' }, { code: 'log', lines: ['zapisuj,', 'nie blokuj'], tone: 'host' }, { code: 'usuń', lines: ['gdy nikt', 'nie woła'], tone: 'ok' }, { code: 'reszta', lines: ['dostaje', 'właściciela'], tone: 'ok' }],
      note: 'Za rok ktoś będzie wiedział, po co jest.' }] },
    { plik: 'kopie', pytania: [10, 11, 12, 75], svg: ['warstwy', {
      title: 'Kto trzyma klucz do kopii?',
      alt: 'Ransomware na serwerze.',
      rows: [{ name: 'serwer wysyła kopię', desc: 'ma prawo zapisu', tag: 'kopia ginie', tone: 'no' }, { name: 'kopia sama pobiera', desc: 'serwer nie ma do niej drogi', tag: 'kopia zostaje', tone: 'ok' }],
      note: 'I odtwórz ją raz na próbę.' }] },
    { plik: 'jump', pytania: [13, 14, 15, 46, 47, 48, 66], svg: ['warstwy', {
      title: 'Którędy wchodzi administrator?',
      alt: 'Do bazy, portem 22.',
      rows: [{ name: 'z laptopa', desc: 'nikt nie sprawdza i nie nagrywa', tag: 'odrzuć', tone: 'no' }, { name: 'przez jump, z kluczem', desc: 'klucze 12 osób na dysku', tag: 'ryzyko', tone: 'host' }, { name: 'przez ProxyJump', desc: 'klucz zostaje na laptopie', tag: 'dobrze', tone: 'ok' }],
      note: 'Ominąć jump ma być niemożliwe, a nie zabronione.' }] },
    { plik: 'oob', pytania: [16, 17, 18, 67], svg: ['warstwy', {
      title: 'Którędy do zepsutej zapory?',
      alt: 'Zapora nie działa.',
      rows: [{ name: 'przez nią samą', desc: 'droga właśnie padła', tag: 'nie wejdziesz', tone: 'no' }, { name: 'osobna droga (OOB)', desc: 'inny kabel albo modem', tag: 'wejdziesz', tone: 'ok' }],
      note: 'Sprawdź ją w ćwiczeniu, zanim będzie potrzebna.' }] },
    { plik: 'granica', pytania: [19, 20, 21, 68, 69, 95, 96], svg: ['warstwy', {
      title: 'Co zatrzyma pakiet?',
      alt: 'Granica czy tylko nazwa?',
      rows: [{ name: 'VLAN bez ACL', desc: 'router przepuści', tag: 'nie', tone: 'no' }, { name: 'namespace', desc: 'porządkuje nazwy', tag: 'nie', tone: 'no' }, { name: 'NAT', desc: 'wypuszcza każdego', tag: 'nie', tone: 'no' }, { name: 'NetworkPolicy i CNI', desc: 'odrzuca spoza listy', tag: 'tak', tone: 'ok' }, { name: 'zapora między strefami', desc: 'odrzuca spoza listy', tag: 'tak', tone: 'ok' }],
      note: 'Granica jest tam, gdzie ktoś odmawia.' }] },
    { plik: 'router', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Kiedy kontener staje się routerem?',
      alt: 'Dwie sieci i ip_forward=1.',
      steps: [{ code: 'źródło', lines: ['ma trasę', 'przez niego'], tone: 'no' }, { code: 'kontener', lines: ['ip_forward', '= 1'], tone: 'no' }, { code: 'cel', lines: ['w drugiej', 'sieci'], tone: 'no' }, { code: 'naprawa', lines: ['ip_forward', '= 0'], tone: 'ok' }],
      note: 'Same dwie karty jeszcze nic nie przekazują.' }] },
    { plik: 'vlan', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Dlaczego ping przechodzi?',
      alt: 'Dwa VLAN-y i przełącznik L3.',
      steps: [{ code: 'VLAN 10', lines: ['wysyła', 'do bramy'], tone: 'net' }, { code: 'SVI', lines: ['router łączy', 'oba VLAN-y'], tone: 'no' }, { code: 'VLAN 20', lines: ['dostaje', 'pakiet'], tone: 'no' }, { code: 'ACL', lines: ['tu postaw', 'kontrolę'], tone: 'ok' }],
      note: 'VLAN rozdziela, a router łączy.' }] },
    { plik: 'monitoring', pytania: [28, 29, 30, 78, 84], svg: ['warstwy', {
      title: 'Kto do kogo dzwoni?',
      alt: 'Monitoring 300 serwerów.',
      rows: [{ name: 'wchodzi po SSH', desc: 'klucze do wszystkich', tag: 'most', tone: 'no' }, { name: 'czyta port metryk', desc: 'jeden port, bez powłoki', tag: 'mniej', tone: 'host' }, { name: 'serwery same wysyłają', desc: 'monitoring nigdzie nie wchodzi', tag: 'bez kluczy', tone: 'ok' }],
      note: 'Kto przejmie monitoring, ma to, co on.' }] },
    { plik: 'cykl', pytania: [31, 32, 33, 74], svg: ['przeplyw', {
      title: 'Czemu raport przestał działać?',
      alt: 'Rusza raz w miesiącu.',
      steps: [{ code: 'obserwacja', lines: ['dwa', 'tygodnie'], tone: 'host' }, { code: 'blokada', lines: ['raportu nie', 'było na liście'], tone: 'no' }, { code: '1. dnia', lines: ['raport', 'stoi'], tone: 'no' }, { code: 'naprawa', lines: ['wpis i', 'właściciel'], tone: 'ok' }],
      note: 'Obserwuj przez cały miesiąc.' }] },
    { plik: 'ipv6', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Ile wejść ma serwer?',
      alt: 'Reguły tylko dla IPv4.',
      rows: [{ name: 'IPv4', desc: 'zapora pilnuje', tag: 'zamknięte', tone: 'ok' }, { name: 'IPv6', desc: 'nikt nie pilnuje', tag: 'baza widoczna', tone: 'no' }, { name: 'tabela inet', desc: 'obejmuje oba', tag: 'zamknięte', tone: 'ok' }],
      note: 'Skanuj dwa razy.' }] },
    { plik: 'drukarka', pytania: [37, 38, 39, 99], svg: ['warstwy', {
      title: 'Z kim rozmawia to urządzenie?',
      alt: 'Potrzebuje niewiele.',
      rows: [{ name: 'goście', desc: 'tylko internet', tag: 'zacznij tu', tone: 'ok' }, { name: 'drukarka', desc: 'tylko serwer wydruku', tag: 'VLAN IoT', tone: 'ok' }, { name: 'kamera', desc: 'tylko rejestrator', tag: 'VLAN IoT', tone: 'ok' }],
      note: 'Mało przepływów, więc trudno coś zepsuć.' }] },
    { plik: 'test', pytania: [40, 41, 42, 73, 87], svg: ['warstwy', {
      title: 'Kiedy test naprawdę zdał?',
      alt: 'Dwie liczby naraz.',
      rows: [{ name: '0 zbędnych, 0 z 7', desc: 'wszystko wyłączone', tag: 'nie zdał', tone: 'no' }, { name: '3 zbędne, 7 z 7', desc: 'za dużo otwarte', tag: 'nie zdał', tone: 'no' }, { name: '0 zbędnych, 7 z 7', desc: 'dokładnie lista', tag: 'zdał', tone: 'ok' }],
      note: 'Porównuj zbiory na równość.' }] },
    { plik: 'any', pytania: [43, 44, 45, 97, 98], svg: ['warstwy', {
      title: 'Co dać biznesowi „do jutra”?',
      alt: '15 minut na regułę.',
      rows: [{ name: 'any-any', desc: 'wszyscy wszędzie, bez daty', tag: 'zostanie rok', tone: 'no' }, { name: 'wąska z logu', desc: 'app do api:443, właściciel', tag: 'gaśnie sama', tone: 'ok' }],
      note: 'Log mówi: skąd, dokąd, jaki port.' }] },
    { plik: 'partner', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ile widzi partner?',
      alt: 'Tunel VPN.',
      rows: [{ name: '10.0.0.0/8', desc: 'wszystkie serwery', tag: 'za dużo', tone: 'no' }, { name: 'jedna usługa', desc: 'w strefie partnerów', tag: 'tyle trzeba', tone: 'ok' }],
      note: 'Szyfr chroni drogę, a nie mówi, dokąd wolno.' }] },
    { plik: 'kierunek', pytania: [52, 53, 54, 70, 83, 91, 92], svg: ['warstwy', {
      title: 'Kto zaczyna rozmowę?',
      alt: 'Aplikacja i baza.',
      rows: [{ name: 'aplikacja, baza', desc: 'aplikacja pyta', tag: 'wolno', tone: 'ok' }, { name: 'baza, internet', desc: 'baza nie ma po co', tag: 'odrzuć', tone: 'no' }, { name: 'aplikacja, internet', desc: 'tylko przez proxy i z listy', tag: 'wybrane', tone: 'host' }],
      note: 'Zostaje odpowiedź HTTP, więc pilnuj ilości danych.' }] },
    { plik: 'mikro', pytania: [55, 56, 57, 76, 93], svg: ['warstwy', {
      title: 'Co widzi sąsiad w strefie?',
      alt: 'Usługi A i B.',
      rows: [{ name: 'jedna strefa', desc: 'zapora stoi dopiero na brzegu', tag: 'wszystko', tone: 'no' }, { name: 'zasady na usługę', desc: 'kontrola przy każdej maszynie', tag: 'tylko z listy', tone: 'ok' }],
      note: 'To samo daje port izolowany w VLAN-ie.' }] },
    { plik: 'diagram', pytania: [58, 59, 60, 80], svg: ['warstwy', {
      title: 'Czemu wierzyć?',
      alt: 'Rysunek i sieć.',
      rows: [{ name: 'diagram', desc: 'jak miało być', tag: 'zamiar', tone: 'host' }, { name: 'test wszystkich par', desc: 'jak jest dzisiaj', tag: '+17 ścieżek', tone: 'no' }, { name: 'lista i test w CI', desc: 'różnica od razu psuje build', tag: 'zgodne', tone: 'ok' }],
      note: 'Test uruchamiaj po każdej zmianie.' }] },
    { plik: 'dwie', pytania: [61, 89, 90], svg: ['warstwy', {
      title: 'Co da druga zapora?',
      alt: 'DMZ między nimi.',
      rows: [{ name: 'jedna zapora', desc: 'jedna pomyłka otwiera dom', tag: 'taniej', tone: 'host' }, { name: 'dwie różne', desc: 'trzeba dwóch pomyłek', tag: 'bezpieczniej', tone: 'ok' }, { name: 'dwie, ta sama reguła', desc: 'błąd skopiowany', tag: 'jak jedna', tone: 'no' }],
      note: 'Internet wchodzi do DMZ, a nie dalej.' }] },
    { plik: 'ile', pytania: [85, 86], svg: ['przeplyw', {
      title: 'Ile jest ścieżek?',
      alt: '12 serwerów, po 3 porty.',
      steps: [{ code: 'skąd', lines: ['12', 'serwerów'], tone: 'net' }, { code: 'dokąd', lines: ['11', 'pozostałych'], tone: 'net' }, { code: 'porty', lines: ['razy 3', '= 396'], tone: 'no' }, { code: 'potrzebne', lines: ['20,', 'czyli 5%'], tone: 'ok' }],
      note: 'Zamknij wszystko i opisz te dwadzieścia.' }] },
    { plik: 'adresy', pytania: [71, 72, 88], svg: ['warstwy', {
      title: 'Ile adresów ma ten kontener?',
      alt: 'db w dwóch sieciach.',
      rows: [{ name: 'app_db', desc: '10.231.2.13', tag: 'sprawdź', tone: 'net' }, { name: 'mgmt_db', desc: '10.231.6.13', tag: 'też sprawdź', tone: 'net' }, { name: 'internet', desc: 'internal: true', tag: 'brak drogi', tone: 'ok' }],
      note: 'Adresy wypisze docker inspect.' }] },
  ],
  '02': [
    { plik: 'polityki', pytania: [61, 62, 63, 64, 65, 81], svg: ['warstwy', {
      title: 'Co przepuści każda zapora?',
      alt: 'Pięć niepożądanych przepływów.',
      rows: [{ name: 'brak', desc: 'niczego nie sprawdza', tag: '5', tone: 'no' }, { name: 'bezstanowa', desc: 'porty w każdym pakiecie', tag: '3', tone: 'no' }, { name: 'stanowa, 443', desc: 'kto zaczął rozmowę', tag: '2', tone: 'host' }, { name: 'lista adresów', desc: 'dokąd', tag: '1', tone: 'host' }, { name: 'proxy', desc: 'do kogo, po nazwie', tag: '0', tone: 'ok' }],
      note: 'Zwykła praca działała za każdym razem.' }] },
    { plik: 'sport', pytania: [1, 2, 3], svg: ['przeplyw', {
      title: 'Jak wejść przez „odpowiedź”?',
      alt: 'Reguła: sport 443 accept.',
      steps: [{ code: 'obcy', lines: ['ustawia port', 'źródłowy 443'], tone: 'no' }, { code: 'zapora', lines: ['„to chyba', 'odpowiedź”'], tone: 'no' }, { code: 'serwer', lines: ['otwiera', 'port 22'], tone: 'no' }, { code: 'stanowa', lines: ['„nikt stąd', 'nie dzwonił”'], tone: 'ok' }],
      note: 'Port źródłowy wybiera ten, kto dzwoni.' }] },
    { plik: 'c2', pytania: [4, 5, 6, 46, 47, 48], svg: ['warstwy', {
      title: 'Co znaczy port 443?',
      alt: 'Serwer dzwoni do obcego.',
      rows: [{ name: '4444, filtr portów', desc: 'numer nie jest dozwolony', tag: 'stop', tone: 'ok' }, { name: '443, filtr portów', desc: 'numer się zgadza', tag: 'przechodzi', tone: 'no' }, { name: '443, lista celów', desc: 'celu nie ma na liście', tag: 'stop', tone: 'ok' }],
      note: 'Regularny rytm zdradza automat.' }] },
    { plik: 'cdn', pytania: [7, 8, 9, 82], svg: ['przeplyw', {
      title: 'Jeden adres, wiele firm',
      alt: '10.21.9.10.',
      steps: [{ code: 'repo.lab', lines: ['nasze', 'repozytorium'], tone: 'ok' }, { code: 'evil.lab', lines: ['obca', 'strona'], tone: 'no' }, { code: 'lista IP', lines: ['widzi ten', 'sam adres'], tone: 'no' }, { code: 'proxy', lines: ['widzi', 'nazwę'], tone: 'ok' }],
      note: 'Lista adresów starczy, gdy adres jest stały i niczyj inny.' }] },
    { plik: 'obejscie', pytania: [10, 11, 12, 74], svg: ['warstwy', {
      title: 'Jak wymusić proxy?',
      alt: 'Serwer aplikacji.',
      rows: [{ name: 'HTTPS_PROXY', desc: 'program może nie czytać', tag: 'prośba', tone: 'no' }, { name: 'zapora: tylko proxy', desc: 'innej drogi nie ma', tag: 'przymus', tone: 'ok' }],
      note: 'HttpClient z Javy tej zmiennej nie czyta.' }] },
    { plik: 'conntrack', pytania: [13, 14, 15, 67, 76, 97], svg: ['przeplyw', {
      title: 'Dlaczego zakaz nie działa?',
      alt: 'Połączenie trwa od wczoraj.',
      steps: [{ code: 'wczoraj', lines: ['połączenie', 'wolno'], tone: 'net' }, { code: 'dziś', lines: ['nowa reguła:', 'nie wolno'], tone: 'host' }, { code: 'stare', lines: ['established,', 'więc idzie'], tone: 'no' }, { code: 'usuń', lines: ['wpis', 'w conntrack'], tone: 'ok' }],
      note: 'Nową regułę sprawdzaj nowym połączeniem.' }] },
    { plik: 'flush', pytania: [16, 17, 18, 78, 98], svg: ['warstwy', {
      title: 'Co zostaje po flush?',
      alt: 'Zdalny serwer, polityka drop.',
      rows: [{ name: 'flush chain', desc: 'reguły znikają, drop zostaje', tag: 'odcięty', tone: 'no' }, { name: 'flush ruleset', desc: 'znika wszystko, także drop', tag: 'bez ochrony', tone: 'no' }, { name: 'nft -f plik', desc: 'cały plik naraz', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Zaplanuj powrót starych reguł za 2 minuty.' }] },
    { plik: 'pmtud', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Czemu duże strony stoją?',
      alt: 'Reguła: icmp drop.',
      steps: [{ code: 'serwer', lines: ['wysyła', '1500 B'], tone: 'net' }, { code: 'router', lines: ['„za duże,', 'zmniejsz”'], tone: 'host' }, { code: 'zapora', lines: ['wyrzuca', 'tę wiadomość'], tone: 'no' }, { code: 'serwer', lines: ['wysyła znów', '1500 B'], tone: 'no' }],
      note: 'Małe strony mieszczą się od razu.' }] },
    { plik: 'zaslonieta', pytania: [22, 23, 24, 71, 85, 86], svg: ['przeplyw', {
      title: 'Kto pierwszy, ten lepszy',
      alt: 'Reguły czyta się od góry.',
      steps: [{ code: 'reguła 6', lines: ['szeroka,', 'bierze wszystko'], tone: 'no' }, { code: 'reguła 14', lines: ['nic do niej', 'nie dochodzi'], tone: 'host' }, { code: 'licznik', lines: ['0', 'od roku'], tone: 'host' }, { code: 'kolejność', lines: ['wąska przed', 'szeroką'], tone: 'ok' }],
      note: 'Wyjątek, zakaz, a na końcu reguła ogólna.' }] },
    { plik: 'nazwa', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Skąd zapora zna adres partnera?',
      alt: 'Nazwa wpisana w regule.',
      steps: [{ code: 'start', lines: ['DNS mówi', '.10'], tone: 'net' }, { code: 'reguła', lines: ['zapisuje', '.10'], tone: 'host' }, { code: 'partner', lines: ['przenosi się', 'na .20'], tone: 'no' }, { code: 'reguła', lines: ['dalej', '.10'], tone: 'no' }],
      note: 'Proxy pyta DNS przy każdym połączeniu.' }] },
    { plik: 'ipv6', pytania: [28, 29, 30, 84], svg: ['warstwy', {
      title: 'Która tabela pilnuje?',
      alt: 'nftables.',
      rows: [{ name: 'ip', desc: 'tylko IPv4', tag: 'IPv6 otwarte', tone: 'no' }, { name: 'inet', desc: 'oba', tag: 'oba zamknięte', tone: 'ok' }],
      note: 'Przepuść nd-neighbor, bo to ARP w IPv6.' }] },
    { plik: 'log', pytania: [31, 32, 33, 77], svg: ['warstwy', {
      title: 'Kto decyduje o wielkości logu?',
      alt: 'Skan zapory.',
      rows: [{ name: 'każdy pakiet', desc: 'napastnik', tag: 'pełny dysk', tone: 'no' }, { name: 'limit rate i licznik', desc: 'Ty, a licznik liczy wszystko', tag: 'mały plik', tone: 'ok' }],
      note: 'Wyłączenie logu zabrałoby też dowody.' }] },
    { plik: 'asym', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Dlaczego zapora zrywa rozmowę?',
      alt: 'Dwie zapory, dwie drogi.',
      steps: [{ code: 'klient', lines: ['wychodzi', 'przez A'], tone: 'net' }, { code: 'A', lines: ['pamięta', 'rozmowę'], tone: 'ok' }, { code: 'odpowiedź', lines: ['wraca', 'przez B'], tone: 'no' }, { code: 'B', lines: ['nie zna jej:', 'invalid'], tone: 'no' }],
      note: 'Jedna droga albo wspólna pamięć.' }] },
    { plik: 'lista', pytania: [37, 38, 39, 80, 91, 92, 95, 96], svg: ['warstwy', {
      title: 'Dokąd wolno serwerowi?',
      alt: 'Lista dla każdej roli.',
      rows: [{ name: 'baza', desc: 'nigdzie', tag: 'brak wyjścia', tone: 'ok' }, { name: 'aplikacja', desc: 'pięć nazw, każda z właścicielem', tag: 'przez proxy', tone: 'ok' }, { name: 'CI', desc: 'własny magazyn paczek', tag: 'jeden cel', tone: 'ok' }, { name: 'wspólna lista', desc: 'baza też dostaje GitHuba', tag: 'za dużo', tone: 'no' }],
      note: 'CI jest groźne: cudzy kod i hasła do wdrożeń.' }] },
    { plik: 'chmura', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czyj to zasobnik?',
      alt: 'Domena dostawcy jest na liście.',
      rows: [{ name: 'nasz zasobnik', desc: 'ta sama domena', tag: 'wolno', tone: 'ok' }, { name: 'zasobnik obcego', desc: 'ta sama domena', tag: 'wyciek', tone: 'no' }, { name: 'prywatny endpoint', desc: 'polityka: tylko nasze', tag: 'rozróżnia', tone: 'ok' }],
      note: 'Dostawca zaufany, ale klientem może być każdy.' }] },
    { plik: 'aws', pytania: [43, 44, 45, 73], svg: ['warstwy', {
      title: 'Co AWS ustawia sam?',
      alt: 'Nowa Security Group.',
      rows: [{ name: 'wejście', desc: 'nic nie wchodzi', tag: 'zamknięte', tone: 'ok' }, { name: 'wyjście', desc: '0.0.0.0/0', tag: 'otwarte', tone: 'no' }],
      note: 'Spisz potrzebne cele i usuń domyślną regułę.' }] },
    { plik: 'java', pytania: [49, 50, 51, 75, 93, 94], svg: ['warstwy', {
      title: 'Co mówi wyjątek w Javie?',
      alt: 'Trzy różne błędy.',
      rows: [{ name: 'connect timed out', desc: 'nikt nie odpowiada', tag: 'ponów z limitem', tone: 'host' }, { name: 'Connection refused', desc: 'jest host, nie ma usługi', tag: 'ponów z limitem', tone: 'host' }, { name: 'Tunnel failed 403', desc: 'proxy mówi „nie”', tag: 'nie ponawiaj', tone: 'no' }],
      note: 'Przy 403 poszukaj nazwy w logu proxy.' }] },
    { plik: 'ftp', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Ile portów dla jednego partnera?',
      alt: 'Przesyłanie plików.',
      rows: [{ name: 'aktywny FTP', desc: 'nowy port na każdy plik', tag: '64 512 portów', tone: 'no' }, { name: 'FTP z helperem', desc: 'otwiera ten jeden, na chwilę', tag: 'port 21', tone: 'host' }, { name: 'SFTP', desc: 'wszystko przez jeden', tag: 'port 22', tone: 'ok' }],
      note: 'Najpierw zapytaj partnera o SFTP.' }] },
    { plik: 'wzrost', pytania: [55, 56, 57, 72, 99, 100], svg: ['przeplyw', {
      title: '600 odrzuceń na godzinę',
      alt: 'Wczoraj było 0.',
      steps: [{ code: 'rytm', lines: ['3600 : 600', '= co 6 s'], tone: 'no' }, { code: 'program', lines: ['który', 'proces?'], tone: 'net' }, { code: 'zmiana', lines: ['było', 'wdrożenie?'], tone: 'net' }, { code: 'host', lines: ['odizoluj', 'i zbadaj'], tone: 'ok' }],
      note: 'Blokada go zatrzymała, ale nie usunęła.' }] },
    { plik: 'test', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kto zauważy /16 zamiast /24?',
      alt: '65 536 adresów zamiast 256.',
      rows: [{ name: 'próby tego, co wolno', desc: 'wszystko dalej działa', tag: 'nie zauważy', tone: 'no' }, { name: 'próby tego, czego nie', desc: 'coś przeszło', tag: 'zauważy', tone: 'ok' }],
      note: 'Niech CI zatrzyma zmianę przed wdrożeniem.' }] },
    { plik: 'drop', pytania: [66, 68], svg: ['warstwy', {
      title: 'Co usłyszy klient?',
      alt: 'Odrzucony pakiet.',
      rows: [{ name: 'drop', desc: 'cisza', tag: 'czeka', tone: 'host' }, { name: 'reject', desc: '„nie wolno”', tag: 'wie od razu', tone: 'net' }, { name: 'brak reguły', desc: 'default deny', tag: 'też odrzucone', tone: 'ok' }],
      note: 'Drop na brzegu, reject wewnątrz firmy.' }] },
    { plik: 'typy', pytania: [69, 70, 79, 83], svg: ['warstwy', {
      title: 'Kto na co patrzy?',
      alt: 'Od pakietu do treści.',
      rows: [{ name: 'zapora stanowa', desc: 'kto, z kim, port', tag: 'rozmowa', tone: 'net' }, { name: 'NGFW', desc: 'także aplikacja i ataki', tag: 'aplikacja', tone: 'net' }, { name: 'WAF', desc: 'treść żądań HTTP', tag: 'strona WWW', tone: 'net' }, { name: 'filtr SNI', desc: 'nazwa podana przez klienta', tag: 'można skłamać', tone: 'no' }],
      note: 'Żadna nie zastąpi pozostałych.' }] },
    { plik: 'przeglad', pytania: [87, 88], svg: ['przeplyw', {
      title: '400 reguł. Od czego zacząć?',
      alt: 'Kolejność przeglądu.',
      steps: [{ code: '25 z any', lines: ['wpuszczają', 'najwięcej'], tone: 'no' }, { code: '90 z zerem', lines: ['wyłącz,', 'nie usuwaj'], tone: 'host' }, { code: '60 niczyich', lines: ['znajdź', 'właściciela'], tone: 'host' }, { code: 'po miesiącu', lines: ['usuń', 'zbędne'], tone: 'ok' }],
      note: 'Wyłączoną przywrócisz jednym poleceniem.' }] },
    { plik: 'tablica', pytania: [89, 90], svg: ['przeplyw', {
      title: 'Kiedy zapełni się tablica?',
      alt: '500 000 połączeń.',
      steps: [{ code: 'wpis', lines: ['320', 'bajtów'], tone: 'net' }, { code: 'pamięć', lines: ['160', 'MB'], tone: 'ok' }, { code: 'atak', lines: ['25 000', 'na sekundę'], tone: 'no' }, { code: 'pełna', lines: ['po', '20 s'], tone: 'no' }],
      note: 'Brakuje czasu, a nie pamięci.' }] },
  ],
  '03': [
    { plik: 'wildcard', pytania: [1, 2, 3, 65, 70, 83], svg: ['warstwy', {
      title: 'Które liczby muszą się zgadzać?',
      alt: 'Wpis dla kamer 10.3.30.0.',
      rows: [{ name: '0.0.0.255', desc: '10.3.30 pilnuj, reszta dowolna', tag: '10.3.30.7', tone: 'ok' }, { name: '255.255.255.0', desc: 'pilnuj tylko ostatniego zera', tag: '8.8.8.0', tone: 'no' }],
      note: '0 znaczy „pilnuj”, 255 „dowolnie”.' }] },
    { plik: 'odejmij', pytania: [62, 63, 64, 81, 82, 84, 87], svg: ['warstwy', {
      title: 'Jak policzyć wildcard?',
      alt: '255 minus każda liczba maski.',
      rows: [{ name: '/12', desc: '255.240.0.0', tag: '0.15.255.255', tone: 'net' }, { name: '/20', desc: '255.255.240.0', tag: '0.0.15.255', tone: 'net' }, { name: '/22', desc: '255.255.252.0', tag: '0.0.3.255', tone: 'net' }, { name: '/26', desc: '255.255.255.192', tag: '0.0.0.63', tone: 'net' }, { name: '/32', desc: '255.255.255.255', tag: '0.0.0.0', tone: 'net' }],
      note: 'Maska i wildcard razem dają zawsze 255.' }] },
    { plik: 'kolejnosc', pytania: [4, 5, 6, 89, 90], svg: ['przeplyw', {
      title: 'Dlaczego zakaz nie działa?',
      alt: 'SSH od użytkownika.',
      steps: [{ code: 'pakiet', lines: ['SSH do', 'administratora'], tone: 'net' }, { code: 'wpis 10', lines: ['permit ip:', 'pasuje'], tone: 'no' }, { code: 'koniec', lines: ['dalej nie', 'czyta'], tone: 'no' }, { code: 'wpis 20', lines: ['deny 22:', 'licznik 0'], tone: 'host' }],
      note: 'Zakaz musi stać przed zezwoleniem.' }] },
    { plik: 'powrot', pytania: [7, 8, 9, 58, 59, 60, 95], svg: ['przeplyw', {
      title: 'Która lista sprawdza odpowiedź?',
      alt: 'Administrator i kamera.',
      steps: [{ code: 'SYN', lines: ['lista ADMIN:', 'wolno'], tone: 'ok' }, { code: 'kamera', lines: ['odbiera', 'i odpowiada'], tone: 'net' }, { code: 'SYN-ACK', lines: ['lista IOT:', 'nie wolno'], tone: 'no' }, { code: 'admin', lines: ['czeka', 'bez końca'], tone: 'host' }],
      note: 'Pakiet, który doszedł do celu, nie był zatrzymany.' }] },
    { plik: 'sport', pytania: [10, 11, 12, 96], svg: ['warstwy', {
      title: 'Czy to odpowiedź?',
      alt: 'Pakiet z portu 443 w DMZ.',
      rows: [{ name: 'tylko port 443', desc: 'każdy może go ustawić', tag: 'wpuści każdego', tone: 'no' }, { name: 'port i established', desc: 'pierwszy pakiet nie ma ACK', tag: 'tylko odpowiedzi', tone: 'ok' }],
      note: 'Najwęziej: port usługi razem z established.' }] },
    { plik: 'dns', pytania: [13, 14, 15, 85, 86], svg: ['przeplyw', {
      title: 'Gdzie ginie odpowiedź DNS?',
      alt: 'Lista DMZ, z góry na dół.',
      steps: [{ code: '10 i 20', lines: ['tylko TCP', 'nie pasuje'], tone: 'net' }, { code: '30', lines: ['port celu 53', 'nie pasuje'], tone: 'net' }, { code: '40', lines: ['deny ip', 'any any'], tone: 'no' }, { code: 'brakuje', lines: ['UDP z portu', '53'], tone: 'ok' }],
      note: 'UDP nie ma flag, więc zostaje port źródłowy.' }] },
    { plik: 'dhcp', pytania: [16, 17, 18, 79], svg: ['przeplyw', {
      title: 'Dlaczego padło dopiero w nocy?',
      alt: 'Lista bez wpisu DHCP.',
      steps: [{ code: '16:00', lines: ['nowa lista,', 'wszystko działa'], tone: 'ok' }, { code: 'noc', lines: ['stacja chce', 'odnowić adres'], tone: 'host' }, { code: 'lista', lines: ['68 do 67:', 'nie wolno'], tone: 'no' }, { code: 'rano', lines: ['stacje', 'bez adresu'], tone: 'no' }],
      note: 'Sprawdzaj nową stacją, bo stara ma jeszcze adres.' }] },
    { plik: 'kasuj', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Co usunie „no”?',
      alt: 'Miał zniknąć jeden wpis.',
      rows: [{ name: 'no access-list 110 …', desc: 'cała lista 110', tag: 'bez filtra', tone: 'no' }, { name: 'no 20 w liście z nazwą', desc: 'jeden wiersz', tag: 'reszta zostaje', tone: 'ok' }],
      note: 'Interfejs dalej wskazuje na listę, której nie ma.' }] },
    { plik: 'pusta', pytania: [22, 23, 24, 61], svg: ['przeplyw', {
      title: 'Kiedy lista zaczyna działać?',
      alt: 'Przypięta pusta lista.',
      steps: [{ code: 'pusta', lines: ['przepuszcza', 'wszystko'], tone: 'host' }, { code: '1. wpis', lines: ['permit', 'icmp'], tone: 'net' }, { code: 'ukryte', lines: ['reszty', 'nie wolno'], tone: 'no' }, { code: 'SSH', lines: ['właśnie', 'zerwane'], tone: 'no' }],
      note: 'Najpierw cała lista, potem przypięcie.' }] },
    { plik: 'nd', pytania: [25, 26, 27, 76], svg: ['warstwy', {
      title: 'Co stoi na końcu listy IPv6?',
      alt: 'Dwa ukryte zezwolenia.',
      rows: [{ name: 'ukryte: nd-na, nd-ns', desc: 'pytania o sąsiadów', tag: 'wolno', tone: 'ok' }, { name: 'ukryte: deny', desc: 'cała reszta', tag: 'nie wolno', tone: 'host' }, { name: 'Twój deny any any', desc: 'stoi przed nimi', tag: 'IPv6 nie działa', tone: 'no' }],
      note: 'Wpisz nd-na i nd-ns przed własnym zakazem.' }] },
    { plik: 'nacl', pytania: [28, 29, 30, 73, 92], svg: ['przeplyw', {
      title: 'Na jaki port wraca odpowiedź?',
      alt: 'NACL i strona na 443.',
      steps: [{ code: 'klient', lines: ['port 50123', 'do 443'], tone: 'net' }, { code: 'wejście', lines: ['443', 'ACCEPT'], tone: 'ok' }, { code: 'odpowiedź', lines: ['z 443 do', '50123'], tone: 'net' }, { code: 'wyjście', lines: ['tylko 443:', 'REJECT'], tone: 'no' }],
      note: 'Otwórz na wyjściu 1024–65535.' }] },
    { plik: 'modele', pytania: [31, 32, 33, 74, 99, 100], svg: ['warstwy', {
      title: 'Jak zablokować jeden adres?',
      alt: '198.51.100.7 na port 22.',
      rows: [{ name: 'ACL', desc: 'wygrywa pierwszy pasujący wpis', tag: 'da się', tone: 'ok' }, { name: 'Security Group', desc: 'jedno „tak” wystarcza', tag: 'nie da się', tone: 'no' }, { name: 'NetworkPolicy', desc: 'except, gdy inna nie wpuści', tag: 'czasem', tone: 'host' }],
      note: 'Lepiej wpuścić tylko bastion.' }] },
    { plik: 'np', pytania: [34, 35, 36, 75], svg: ['warstwy', {
      title: 'Co zmienia pierwsza polityka?',
      alt: 'Ruch do poda.',
      rows: [{ name: 'brak polityk', desc: 'wchodzi każdy', tag: 'otwarte', tone: 'no' }, { name: 'tylko monitoring', desc: 'aplikacja już nie wejdzie', tag: 'za wąsko', tone: 'host' }, { name: 'dwie polityki', desc: 'monitoring i aplikacja', tag: 'suma', tone: 'ok' }],
      note: 'Polityki się dodają, a nie wykluczają.' }] },
    { plik: 'miejsce', pytania: [37, 38, 39, 66, 67, 68], svg: ['warstwy', {
      title: 'Gdzie przypiąć listę?',
      alt: 'Zależy, co widzi.',
      rows: [{ name: 'standardowa, 1–99', desc: 'zna tylko nadawcę', tag: 'blisko celu', tone: 'net' }, { name: 'rozszerzona, 100–199', desc: 'zna nadawcę, cel i port', tag: 'blisko źródła', tone: 'ok' }],
      note: 'Standardowa przy źródle odcina od wszystkiego.' }] },
    { plik: 'kierunek', pytania: [40, 41, 42, 78], svg: ['warstwy', {
      title: 'Czyj ruch widzi lista?',
      alt: 'Oczami routera.',
      rows: [{ name: 'in', desc: 'od hostów do routera', tag: 'widzi', tone: 'ok' }, { name: 'out', desc: 'to, co przechodzi dalej', tag: 'widzi', tone: 'ok' }, { name: 'ping z routera', desc: 'nie przechodzi, zaczyna się tu', tag: 'out nie widzi', tone: 'no' }],
      note: 'Dlatego sprawdzaj z hosta.' }] },
    { plik: 'sprzet', pytania: [43, 44, 45, 46, 47, 48], svg: ['warstwy', {
      title: 'Kto sprawdza pakiet?',
      alt: 'Przełącznik.',
      rows: [{ name: 'układ z TCAM', desc: 'miejsca na wpisy jest niewiele', tag: 'szybko', tone: 'ok' }, { name: 'procesor', desc: 'log albo brak miejsca', tag: '95% zajęty', tone: 'no' }],
      note: 'log tylko na ostatnim deny, a wpisy łącz.' }] },
    { plik: 'ack', pytania: [49, 50, 51, 69], svg: ['warstwy', {
      title: 'Czy to stara rozmowa?',
      alt: 'Pakiet ACK bez SYN.',
      rows: [{ name: 'established', desc: '„jest ACK, więc tak”', tag: 'wpuści', tone: 'no' }, { name: 'zapora stanowa', desc: '„nie mam jej na liście”', tag: 'odrzuci', tone: 'ok' }],
      note: 'established sprawdza flagę, a nie pamięć.' }] },
    { plik: 'spoof', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kto może nadawać z VLAN 10?',
      alt: 'Lista na wejściu.',
      rows: [{ name: '10.3.10.25', desc: 'mieszka tutaj', tag: 'wolno', tone: 'ok' }, { name: '8.8.8.8', desc: 'podrobiony nadawca', tag: 'odrzuć', tone: 'no' }],
      note: 'Dalej w sieci nikt już nie wie, kto to był.' }] },
    { plik: 'vty', pytania: [55, 56, 57, 77], svg: ['warstwy', {
      title: 'Które drzwi pilnuje lista?',
      alt: 'Router.',
      rows: [{ name: 'access-group', desc: 'ruch przez router', tag: 'do innych', tone: 'net' }, { name: 'access-class na vty', desc: 'logowanie na router', tag: 'do niego', tone: 'ok' }],
      note: 'Sprawdź próbą z sieci gości.' }] },
    { plik: 'zmiana', pytania: [80, 97, 98], svg: ['przeplyw', {
      title: 'Zmiana 300 km stąd',
      alt: 'Kolejność.',
      steps: [{ code: '1', lines: ['reload', 'in 10'], tone: 'ok' }, { code: '2', lines: ['nowa lista,', 'podmień naraz'], tone: 'net' }, { code: '3', lines: ['nowe', 'połączenie'], tone: 'net' }, { code: '4', lines: ['reload cancel', 'i zapis'], tone: 'ok' }],
      note: 'Gdy się odetniesz, router sam wróci.' }] },
    { plik: 'wynik', pytania: [71, 72], svg: ['przeplyw', {
      title: 'Sześć błędów w listach',
      alt: '12 wymagań.',
      steps: [{ code: 'spełnione', lines: ['5', 'z 12'], tone: 'host' }, { code: 'nie działa', lines: ['4', 'potrzebne'], tone: 'no' }, { code: 'dociera', lines: ['3', 'zakazane'], tone: 'no' }, { code: 'zasłonięte', lines: ['2', 'wpisy'], tone: 'host' }],
      note: 'Analizator widzi tylko zasłonięte, a nie wszystkie błędy.' }] },
    { plik: 'xor', pytania: [93, 94], svg: ['przeplyw', {
      title: 'Jak porównać adresy w Javie?',
      alt: '10.3.11.25 i 10.3.10.0.',
      steps: [{ code: 'XOR', lines: ['0.0.1.25', 'różnice'], tone: 'net' }, { code: 'wildcard', lines: ['0.0.0.255', 'można pominąć'], tone: 'net' }, { code: 'zostaje', lines: ['0.0.1.0', 'nie zero'], tone: 'no' }, { code: 'wynik', lines: ['nie', 'pasuje'], tone: 'no' }],
      note: '((ip ^ net) & ~wildcard) == 0' }] },
    { plik: 'sg', pytania: [88, 91], svg: ['warstwy', {
      title: 'Co wpisać jako źródło?',
      alt: 'Reguły dla bazy i resolvera.',
      rows: [{ name: 'adres aplikacji', desc: 'nowa kopia ma inny', tag: 'zmieniaj ciągle', tone: 'no' }, { name: 'grupa sg-app', desc: 'nowa kopia też w niej jest', tag: 'działa sama', tone: 'ok' }, { name: 'wyjątek dla DNS', desc: 'przed zakazem 10.0.0.0/8', tag: 'kolejność ACL', tone: 'host' }],
      note: 'W ACL liczy się kolejność, w grupach nie.' }] },
  ],
  '04': [
    { plik: 'kod', pytania: [1, 2, 3, 62, 64], svg: ['przeplyw', {
      title: 'Dwa zapisy, jedna ścieżka',
      alt: 'Atak z %2e.',
      steps: [{ code: 'w pakiecie', lines: ['/static/%2e%2e', '/…/etc/passwd'], tone: 'net' }, { code: 'reguła 1', lines: ['szuka liter:', 'nie ma'], tone: 'no' }, { code: 'odczytanie', lines: ['%2e to', 'kropka'], tone: 'host' }, { code: 'reguła 2', lines: ['/etc/passwd:', 'jest'], tone: 'ok' }],
      note: 'Oceniaj po odczytaniu, a nie przed.' }] },
    { plik: 'blog', pytania: [4, 5, 6, 63], svg: ['warstwy', {
      title: 'Kto tu atakuje?',
      alt: 'Oba żądania mają /etc/passwd.',
      rows: [{ name: '?q=/etc/passwd', desc: 'ktoś szuka artykułu', tag: 'czytelnik', tone: 'ok' }, { name: '/../../etc/passwd', desc: 'ktoś chce pliku', tag: 'atak', tone: 'no' }],
      note: 'Tekst jest ten sam, więc liczy się miejsce.' }] },
    { plik: 'tls', pytania: [7, 8, 9, 65, 72, 94], svg: ['przeplyw', {
      title: 'Gdzie widać treść?',
      alt: 'Droga żądania HTTPS.',
      steps: [{ code: 'internet', lines: ['zamknięta', 'koperta'], tone: 'no' }, { code: 'proxy', lines: ['otwiera', 'kopertę'], tone: 'net' }, { code: 'za proxy', lines: ['tu postaw', 'sensor'], tone: 'ok' }, { code: 'aplikacja', lines: ['jej log', 'też widzi'], tone: 'ok' }],
      note: 'Przed proxy widać tylko kto, do kogo i ile.' }] },
    { plik: 'fail', pytania: [10, 11, 12, 67, 68, 91, 92], svg: ['warstwy', {
      title: 'Co się stanie, gdy sensor padnie?',
      alt: 'Suricata na drodze.',
      rows: [{ name: 'fail-closed', desc: 'ruch stoi, nic nie ucieknie', tag: 'sieć tajna', tone: 'host' }, { name: 'fail-open', desc: 'ruch idzie, nikt nie patrzy', tag: 'szpital, sklep', tone: 'host' }],
      note: 'Wyłącz proces na próbę i zobacz.' }] },
    { plik: 'skutek', pytania: [13, 14, 15, 37, 38, 39, 66, 93], svg: ['warstwy', {
      title: 'Próba czy szkoda?',
      alt: 'Co odpowiedział serwer?',
      rows: [{ name: '404, 5000 razy', desc: 'szuka, ale nic nie znalazł', tag: 'obserwuj', tone: 'host' }, { name: '200, plik w treści', desc: 'plik wyszedł', tag: 'incydent', tone: 'no' }],
      note: 'Krzycz przy pierwszym 200.' }] },
    { plik: 'szum', pytania: [16, 17, 18, 31, 32, 33, 75], svg: ['warstwy', {
      title: 'Jak uciszyć jeden skaner?',
      alt: 'Od najwęższego.',
      rows: [{ name: 'jedna reguła i adres', desc: 'reszta dalej pilnuje', tag: 'tak zacznij', tone: 'ok' }, { name: 'jedna reguła', desc: 'ten atak milczy zawsze', tag: 'ostrożnie', tone: 'host' }, { name: 'cała kategoria', desc: 'milczą też prawdziwe ataki', tag: 'nie', tone: 'no' }],
      note: 'Potem wyślij próbny atak z innego adresu.' }] },
    { plik: 'asym', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Czemu reguły milczą?',
      alt: 'flow:established.',
      steps: [{ code: 'SYN', lines: ['sensor', 'widzi'], tone: 'ok' }, { code: 'SYN-ACK', lines: ['wraca inną', 'drogą'], tone: 'no' }, { code: 'silnik', lines: ['„to nie', 'rozmowa”'], tone: 'host' }, { code: 'reguły', lines: ['nawet nie', 'zaczynają'], tone: 'no' }],
      note: 'Doprowadź do sensora obie strony.' }] },
    { plik: 'span', pytania: [22, 23, 24, 71], svg: ['przeplyw', {
      title: 'Gdzie giną pakiety?',
      alt: 'Port lustrzany.',
      steps: [{ code: 'źródła', lines: ['2 × 8', '= 16 Gb/s'], tone: 'net' }, { code: 'SPAN', lines: ['ma', '10 Gb/s'], tone: 'no' }, { code: 'nadmiar', lines: ['znika', 'po cichu'], tone: 'no' }, { code: 'TAP', lines: ['pełna', 'kopia'], tone: 'ok' }],
      note: 'Zwykły ruch przy tym nie cierpi.' }] },
    { plik: 'xff', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Kto naprawdę dzwonił?',
      alt: 'Load balancer 10.0.0.5.',
      steps: [{ code: 'klient', lines: ['adres', '203.0.113.7'], tone: 'net' }, { code: 'LB', lines: ['zmienia', 'adres na swój'], tone: 'host' }, { code: 'nagłówek', lines: ['XFF:', '203.0.113.7'], tone: 'ok' }, { code: 'sensor', lines: ['czyta XFF', 'od LB'], tone: 'ok' }],
      note: 'Od obcego XFF nie przyjmuj.' }] },
    { plik: 'offload', pytania: [28, 29, 30, 78], svg: ['warstwy', {
      title: 'Co robi karta sieciowa?',
      alt: 'Sensor i offload.',
      rows: [{ name: 'w sieci', desc: 'trzy pakiety po 1500 B', tag: 'prawda', tone: 'ok' }, { name: 'GRO włączone', desc: 'jeden duży, 4400 B', tag: 'sensor się myli', tone: 'no' }, { name: 'GRO wyłączone', desc: 'trzy pakiety po 1500 B', tag: 'prawda', tone: 'ok' }],
      note: '-k none ukrywa tylko błędne sumy.' }] },
    { plik: 'latka', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Pięć dni bez łatki',
      alt: 'Reguła kupuje czas.',
      steps: [{ code: 'próbki', lines: ['atak i', 'dobre żądanie'], tone: 'net' }, { code: 'test', lines: ['atak tak,', 'dobre nie'], tone: 'ok' }, { code: 'drop', lines: ['na', '5 dni'], tone: 'host' }, { code: 'łatka', lines: ['naprawia', 'kod'], tone: 'ok' }],
      note: 'Bez daty reguła zostanie jedyną naprawą.' }] },
    { plik: 'dwa', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Ile razy odczytać adres?',
      alt: '%252e%252e',
      steps: [{ code: 'w pakiecie', lines: ['%252e', 'dwa razy kodowane'], tone: 'net' }, { code: 'sensor', lines: ['raz:', '%2e'], tone: 'host' }, { code: 'aplikacja', lines: ['drugi raz:', 'kropka'], tone: 'no' }, { code: 'naprawa', lines: ['czytaj raz', 'i odrzuć'], tone: 'ok' }],
      note: 'Obaj mają ocenić to samo.' }] },
    { plik: 'zeek', pytania: [43, 44, 45, 69, 70], svg: ['warstwy', {
      title: 'Kto co powie?',
      alt: 'Dwa narzędzia.',
      rows: [{ name: 'Suricata', desc: '„to jest podejrzane”', tag: 'alarm, sid', tone: 'no' }, { name: 'Zeek', desc: '„a przedtem i potem było to”', tag: 'dziennik, uid', tone: 'ok' }],
      note: 'Od alarmu idź po adresie i godzinie.' }] },
    { plik: 'rst', pytania: [46, 47, 48, 61], svg: ['przeplyw', {
      title: 'Dlaczego RST nie pomógł?',
      alt: 'IDS stoi z boku.',
      steps: [{ code: '0 ms', lines: ['serwer', 'wysyła plik'], tone: 'no' }, { code: '1 ms', lines: ['IDS dostaje', 'kopię'], tone: 'net' }, { code: '2 ms', lines: ['klient', 'ma plik'], tone: 'no' }, { code: '3 ms', lines: ['przychodzi', 'RST'], tone: 'host' }],
      note: 'Kto ma zatrzymać, musi stać na drodze.' }] },
    { plik: 'reguly', pytania: [49, 50, 51, 99, 100], svg: ['warstwy', {
      title: 'Ile kosztuje reguła?',
      alt: 'Suricata na drodze.',
      rows: [{ name: '42 tysiące reguł', desc: 'każdy pakiet czeka', tag: '+40 ms', tone: 'no' }, { name: 'reguły dla Twoich usług', desc: 'reszta wyłączona', tag: 'poniżej 5 ms', tone: 'ok' }],
      note: 'Patrz na p99, a nie na średnią.' }] },
    { plik: 'regresja', pytania: [52, 53, 54, 73, 74], svg: ['przeplyw', {
      title: 'Droga reguły do drop',
      alt: 'Suricata.',
      steps: [{ code: '-T', lines: ['czy się', 'wczyta'], tone: 'net' }, { code: '-r pcap', lines: ['czy', 'łapie'], tone: 'net' }, { code: 'alert', lines: ['tydzień na', 'żywym ruchu'], tone: 'host' }, { code: 'drop', lines: ['i nagrania', 'w CI'], tone: 'ok' }],
      note: 'Cicha reguła wygląda tak samo jak spokój.' }] },
    { plik: 'norma', pytania: [55, 56, 57, 76, 77], svg: ['warstwy', {
      title: '4 GB w nocy',
      alt: 'Znane i nieznane.',
      rows: [{ name: 'sygnatura', desc: 'nie zna tego ataku', tag: 'milczy', tone: 'no' }, { name: 'norma', desc: 'nocą bywa 200 MB', tag: 'alarm', tone: 'ok' }, { name: 'serwer kopii', desc: 'co noc, zawsze tam', tag: 'dopisz rolę', tone: 'host' }],
      note: 'Sygnatura jest dokładna, a norma czujna.' }] },
    { plik: 'domena', pytania: [58, 59, 60, 83, 84], svg: ['warstwy', {
      title: 'Czy ta nazwa pasuje?',
      alt: 'Szukamy exfil-cdn.lab.',
      rows: [{ name: 'a.exfil-cdn.lab', desc: 'subdomena', tag: 'pasuje', tone: 'no' }, { name: 'exfil-cdn.lab', desc: 'dotprefix dodał kropkę', tag: 'pasuje', tone: 'no' }, { name: 'notexfil-cdn.lab', desc: 'przed „exfil” nie ma kropki', tag: 'inna domena', tone: 'ok' }],
      note: 'dotprefix pilnuje początku, endswith końca.' }] },
    { plik: 'path', pytania: [79, 80, 95, 96], svg: ['warstwy', {
      title: 'Czy plik jest w katalogu?',
      alt: 'safe(name) w Javie.',
      rows: [{ name: '../secret.txt', desc: 'normalize i startsWith', tag: 'odrzuci', tone: 'ok' }, { name: '/etc/passwd', desc: 'resolve gubi katalog', tag: 'startsWith', tone: 'ok' }, { name: 'link na zewnątrz', desc: 'tekst wygląda dobrze', tag: 'toRealPath', tone: 'ok' }],
      note: 'Reguła w sieci daje czas, a naprawia kod.' }] },
    { plik: 'miary', pytania: [81, 82], svg: ['warstwy', {
      title: 'Jak dobra jest reguła?',
      alt: 'Trzy ataki, dwa dobre żądania.',
      rows: [{ name: 'reguła 1', desc: '2 alarmy, 1 słuszny', tag: 'prec. 50%', tone: 'no' }, { name: 'reguła 1', desc: '1 z 3 ataków', tag: 'recall 33%', tone: 'no' }, { name: 'reguła 2', desc: '2 alarmy, 2 słuszne', tag: 'prec. 100%', tone: 'ok' }, { name: 'reguła 2', desc: '2 z 3 ataków', tag: 'recall 67%', tone: 'host' }],
      note: 'Trzeci atak był w TLS.' }] },
    { plik: 'zespol', pytania: [85, 86], svg: ['przeplyw', {
      title: 'Ile alarmów da się obejrzeć?',
      alt: 'Trzy osoby.',
      steps: [{ code: 'czas', lines: ['3 × 360', 'minut'], tone: 'net' }, { code: 'jeden', lines: ['4', 'minuty'], tone: 'net' }, { code: 'razem', lines: ['270', 'dziennie'], tone: 'ok' }, { code: 'przychodzi', lines: ['12 000,', 'czyli 44 razy tyle'], tone: 'no' }],
      note: 'Resztę trzeba wyłączyć albo połączyć.' }] },
    { plik: 'kto', pytania: [87, 88, 97, 98], svg: ['warstwy', {
      title: 'Kto zobaczy to włamanie?',
      alt: 'API uruchamia curl.',
      rows: [{ name: 'Zeek', desc: 'serwer łączy się z kimś nowym', tag: 'ślad', tone: 'net' }, { name: 'WAF', desc: 'treść żądania po TLS', tag: 'próba', tone: 'net' }, { name: 'EDR', desc: 'java uruchomiła sh', tag: 'dowód', tone: 'ok' }],
      note: 'EDR widzi też ruch w jednym VLAN-ie.' }] },
    { plik: 'eve', pytania: [89, 90], svg: ['warstwy', {
      title: 'Jak policzyć alarmy w 20 GB?',
      alt: 'eve.json w Javie.',
      rows: [{ name: 'cały plik do pamięci', desc: '20 GB obiektów', tag: 'brak pamięci', tone: 'no' }, { name: 'wiersz po wierszu', desc: 'zostają tylko liczniki', tag: 'kilka MB', tone: 'ok' }],
      note: 'Ostatni wiersz bywa niepełny, więc go pomiń.' }] },
  ],
  '05': [
    { plik: 'tabela', pytania: [62, 63, 64, 70, 81, 82], svg: ['warstwy', {
      title: 'Ilu klientów odprawi WAF?',
      alt: '10 ataków i 8 zwykłych żądań.',
      rows: [{ name: 'PL1', desc: '7 ataków', tag: '4 klientów', tone: 'host' }, { name: 'PL3', desc: '8 ataków', tag: '6 klientów', tone: 'no' }, { name: 'PL4', desc: '9 ataków', tag: '7 klientów', tone: 'no' }, { name: 'PL1 po strojeniu', desc: '7 ataków', tag: '0 klientów', tone: 'ok' }],
      note: 'Dwa dodatkowe ataki PL4 stanęły przypadkiem.' }] },
    { plik: 'metoda', pytania: [1, 2, 3, 67], svg: ['przeplyw', {
      title: 'Dlaczego PUT nie działa?',
      alt: 'Reguła 911100.',
      steps: [{ code: 'PUT', lines: ['zmień', 'adres'], tone: 'net' }, { code: 'WAF', lines: ['lista: GET HEAD', 'POST OPTIONS'], tone: 'host' }, { code: 'wynik', lines: ['nie ma PUT,', 'więc 403'], tone: 'no' }, { code: 'naprawa', lines: ['dopisz PUT', 'i DELETE'], tone: 'ok' }],
      note: 'Potem wyślij SQLi, ma dalej dostać 403.' }] },
    { plik: 'litery', pytania: [4, 5, 6, 66], svg: ['warstwy', {
      title: 'Czy „ż” to atak?',
      alt: 'Reguła 920272.',
      rows: [{ name: 'PL3 blokuje', desc: 'każdy znak spoza ASCII', tag: 'brak logowania', tone: 'no' }, { name: 'PL1 blokuje, PL3 pisze', desc: 'logowanie działa', tag: 'dobrze', tone: 'ok' }],
      note: 'Hasło było dobre, tylko nie dotarło do aplikacji.' }] },
    { plik: 'wyjatek', pytania: [7, 8, 9, 31, 32, 33, 34, 35, 36, 75, 76], svg: ['warstwy', {
      title: 'Jak szeroki wyjątek?',
      alt: 'Artykuł z kodem.',
      rows: [{ name: 'cała kategoria XSS', desc: 'wszystkie strony bez ochrony', tag: 'za szeroko', tone: 'no' }, { name: 'całe /api', desc: 'wszystkie pola bez ochrony', tag: 'za szeroko', tone: 'no' }, { name: 'reguła, ścieżka, pole', desc: 'tylko treść artykułu', tag: 'dobrze', tone: 'ok' }],
      note: 'Po zmianie wyślij atak w innym polu.' }] },
    { plik: 'bola', pytania: [10, 11, 12, 65, 74, 92], svg: ['warstwy', {
      title: 'Czyje to zamówienie?',
      alt: 'GET /api/orders/1002.',
      rows: [{ name: 'WAF', desc: 'znaki są w porządku', tag: 'przepuści', tone: 'no' }, { name: 'schemat', desc: 'numer jest liczbą', tag: 'przepuści', tone: 'no' }, { name: 'aplikacja', desc: 'numer i właściciel razem', tag: '404', tone: 'ok' }],
      note: 'Sprawdź dwoma kontami.' }] },
    { plik: 'role', pytania: [13, 14, 15, 16, 17, 18], svg: ['warstwy', {
      title: 'Kto zatrzyma role=ADMIN?',
      alt: 'Dodatkowe pole w JSON.',
      rows: [{ name: 'PL3, hasło z „ż”', desc: 'zatrzymał przez „ż”', tag: 'przypadek', tone: 'no' }, { name: 'PL3, hasło ASCII', desc: 'nic nie znalazł', tag: 'przeszło', tone: 'no' }, { name: 'schemat albo DTO', desc: 'takiego pola nie zna', tag: 'odrzucone', tone: 'ok' }],
      note: 'Zawsze sprawdzaj, która reguła zadziałała.' }] },
    { plik: 'minus', pytania: [19, 20, 21, 71, 97, 98], svg: ['warstwy', {
      title: 'Kto pilnuje ilości?',
      alt: 'quantity = −5.',
      rows: [{ name: 'WAF', desc: 'minus nie jest atakiem', tag: 'przepuści', tone: 'no' }, { name: 'schemat', desc: 'minimum: 1, maximum: 99', tag: '400', tone: 'ok' }, { name: 'kod', desc: '@Min(1) @Max(99)', tag: '400', tone: 'ok' }],
      note: 'Kod też, bo nie każdy ruch idzie przez bramę.' }] },
    { plik: 'latka', pytania: [22, 23, 24, 43, 44, 45, 68], svg: ['przeplyw', {
      title: 'Życie wirtualnej łatki',
      alt: 'Parametr sort.',
      steps: [{ code: 'dziś', lines: ['wpuść tylko', 'trzy nazwy'], tone: 'host' }, { code: '4 dni', lines: ['mapa', 'w kodzie'], tone: 'ok' }, { code: 'test', lines: ['bez łatki', 'też 400'], tone: 'net' }, { code: 'koniec', lines: ['zdejmij', 'łatkę'], tone: 'ok' }],
      note: 'Bez daty zostanie na lata, a kod dalej dziurawy.' }] },
    { plik: 'lista', pytania: [69, 85, 86], svg: ['warstwy', {
      title: 'Co wpisać w łatce?',
      alt: 'sort=name.',
      rows: [{ name: 'zakaz „case when”', desc: 'napastnik użyje innego słowa', tag: 'obejdzie', tone: 'no' }, { name: 'name|price|date', desc: 'bez ^ i $ zmieści się więcej', tag: 'obejdzie', tone: 'no' }, { name: '^(name|price|date)$', desc: 'cała wartość musi pasować', tag: 'nie obejdzie', tone: 'ok' }],
      note: 'Gdy parametru brak, decyduje aplikacja.' }] },
    { plik: 'origin', pytania: [25, 26, 27, 77], svg: ['przeplyw', {
      title: 'Czemu WAF nic nie widzi?',
      alt: 'Drugie wejście.',
      steps: [{ code: 'klienci', lines: ['idą', 'przez WAF'], tone: 'ok' }, { code: 'stary DNS', lines: ['zdradza adres', 'serwera'], tone: 'host' }, { code: 'obcy', lines: ['idzie', 'prosto'], tone: 'no' }, { code: 'serwer', lines: ['wpuszczaj', 'tylko WAF'], tone: 'ok' }],
      note: 'Sprawdź, łącząc się z serwerem wprost.' }] },
    { plik: 'skok', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: '403 wzrosły dziesięć razy',
      alt: 'Atak czy my?',
      steps: [{ code: '12:00', lines: ['wdrożenie,', 'nowe pole'], tone: 'net' }, { code: '12:01', lines: ['403', 'rosną'], tone: 'no' }, { code: 'porównaj', lines: ['reguły przed', 'i po'], tone: 'host' }, { code: 'naprawa', lines: ['wyjątek', 'razem z polem'], tone: 'ok' }],
      note: 'Markdown wygląda dla WAF podejrzanie.' }] },
    { plik: 'duze', pytania: [37, 38, 39, 99, 100], svg: ['warstwy', {
      title: 'Gdzie kończy się czytanie?',
      alt: 'Duży plik.',
      rows: [{ name: 'do limitu', desc: 'WAF czyta', tag: 'sprawdzone', tone: 'ok' }, { name: 'ponad limit', desc: 'zależy od ustawienia', tag: 'przepuszczone?', tone: 'no' }, { name: 'podpisany adres', desc: 'plik omija API', tag: 'osobna droga', tone: 'ok' }],
      note: 'Adres, nagłówki i metodę sprawdzaj zawsze.' }] },
    { plik: 'hasla', pytania: [40, 41, 42, 79], svg: ['warstwy', {
      title: 'Co trafia do dziennika?',
      alt: 'Żądanie logowania.',
      rows: [{ name: 'bez maskowania', desc: 'password=Zażółć7', tag: 'hasło w logu', tone: 'no' }, { name: 'z maskowaniem', desc: 'password=***', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Usuń też stare logi.' }] },
    { plik: 'dwa', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Jak złożyć atak z kawałków?',
      alt: '?id=1&id=1 UNION…',
      steps: [{ code: 'WAF', lines: ['czyta każdy', 'osobno'], tone: 'host' }, { code: 'aplikacja', lines: ['skleja', 'oba'], tone: 'no' }, { code: 'baza', lines: ['dostaje', 'UNION'], tone: 'no' }, { code: 'naprawa', lines: ['tylko jeden', 'parametr'], tone: 'ok' }],
      note: 'Zapytanie sparametryzowane chroni w obu przypadkach.' }] },
    { plik: 'graphql', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ile kosztuje to żądanie?',
      alt: 'Jeden POST do GraphQL.',
      rows: [{ name: 'WAF', desc: '300 bajtów, zwykłe znaki', tag: 'tanie', tone: 'no' }, { name: 'baza', desc: '3 poziomy po 100 obiektów', tag: '1 000 000', tone: 'no' }, { name: 'limit kosztu', desc: 'liczy, zanim ruszy', tag: 'odmowa', tone: 'ok' }],
      note: 'Limit liczby żądań nie pomoże, bo wystarczy jedno.' }] },
    { plik: 'proby', pytania: [52, 53, 54, 95, 96], svg: ['warstwy', {
      title: 'Co z tego się udało?',
      alt: 'Jedno źródło, 10 minut.',
      rows: [{ name: '40 razy 403', desc: 'przymierzał klucze', tag: 'stanęło', tone: 'ok' }, { name: '200, 4 kB', desc: 'zwykła odpowiedź', tag: 'sprawdź', tone: 'host' }, { name: '200, 1,8 MB', desc: '450 razy więcej', tag: 'wyciek', tone: 'no' }],
      note: 'Szukaj tego, co dostało 200.' }] },
    { plik: 'jndi', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Ile zapisów ma jeden atak?',
      alt: 'Log4j.',
      rows: [{ name: '${jndi:…}', desc: 'reguła go zna', tag: 'stanie', tone: 'ok' }, { name: 'złożony z kawałków', desc: 'reguła go nie zna', tag: 'przejdzie', tone: 'no' }, { name: 'nowa biblioteka', desc: 'nie wykonuje żadnego', tag: 'nieważne', tone: 'ok' }],
      note: 'Sprawdź wersję, zanim zaczniesz spór o reguły.' }] },
    { plik: 'test', pytania: [58, 59, 60, 91], svg: ['warstwy', {
      title: 'Który WAF jest lepszy?',
      alt: 'Jedna liczba nie wystarczy.',
      rows: [{ name: 'blokuj wszystko', desc: '10 z 10 ataków', tag: '0 klientów', tone: 'no' }, { name: 'po strojeniu', desc: '7 z 10 ataków', tag: '8 z 8 klientów', tone: 'ok' }],
      note: 'Przypnij wersję, bo nowe reguły zmienią wynik.' }] },
    { plik: 'punkty', pytania: [61, 83, 84], svg: ['warstwy', {
      title: 'Kiedy WAF powie „nie”?',
      alt: 'Próg 5 punktów.',
      rows: [{ name: 'critical', desc: '5', tag: '403', tone: 'no' }, { name: 'error i notice', desc: '4 + 2 = 6', tag: '403', tone: 'no' }, { name: 'dwie warning', desc: '3 + 3 = 6', tag: '403', tone: 'no' }, { name: 'jedna error', desc: '4', tag: 'przejdzie', tone: 'ok' }],
      note: 'Sumę sprawdza 949110. Przy progu 10 przejdą wszystkie.' }] },
    { plik: 'razem', pytania: [72, 73, 87], svg: ['warstwy', {
      title: 'Kto zatrzyma który atak?',
      alt: 'Razem 9 z 10.',
      rows: [{ name: 'tylko WAF', desc: 'XSS w szukaniu, JNDI', tag: '2', tone: 'net' }, { name: 'tylko schemat', desc: 'minus, dodatkowe pole', tag: '2', tone: 'net' }, { name: 'oba', desc: 'SQLi, pliki, polecenia', tag: '5', tone: 'ok' }, { name: 'nikt', desc: 'cudze zamówienie', tag: '1', tone: 'no' }],
      note: 'Ostatnie zatrzyma tylko aplikacja.' }] },
    { plik: 'java', pytania: [78, 80, 88], svg: ['warstwy', {
      title: 'Jak naprawić to w kodzie?',
      alt: 'Java.',
      rows: [{ name: 'ORDER BY', desc: 'mapa: nazwa na kolumnę', tag: 'z Twojej listy', tone: 'ok' }, { name: 'ping', desc: 'ProcessBuilder, bez sh -c', tag: '&& to tekst', tone: 'ok' }, { name: 'Coraza, CRS', desc: 'dodatkowa warstwa', tag: 'nie zamiast', tone: 'host' }],
      note: 'PreparedStatement nie wstawi nazwy kolumny.' }] },
    { plik: 'koszt', pytania: [89, 90], svg: ['przeplyw', {
      title: 'Ile kosztuje 0,05%?',
      alt: '2 mln żądań dziennie.',
      steps: [{ code: 'blokady', lines: ['1000', 'dziennie'], tone: 'host' }, { code: 'koszyk', lines: ['4%', '= 40'], tone: 'host' }, { code: 'rezygnuje', lines: ['30%', '= 12'], tone: 'no' }, { code: 'miesiąc', lines: ['12 × 30', '= 360'], tone: 'no' }],
      note: 'Zacznij strojenie od koszyka i płatności.' }] },
    { plik: 'gdzie', pytania: [93, 94], svg: ['warstwy', {
      title: 'Gdzie postawić WAF?',
      alt: 'Sklep i panel.',
      rows: [{ name: 'CDN', desc: 'przed Twoim łączem', tag: 'zalew', tone: 'ok' }, { name: 'ingress', desc: 'przed aplikacją', tag: 'własne reguły', tone: 'ok' }, { name: 'panel firmowy', desc: 'proxy, które pyta „kto to?”', tag: 'bez internetu', tone: 'net' }],
      note: 'Panelu nie wystawiaj publicznie wcale.' }] },
  ],
  '06': [
    { plik: 'zdzieranie', pytania: [1, 2, 3, 71, 72, 83, 84], svg: ['przeplyw', {
      title: 'Jak zniknęło szyfrowanie?',
      alt: 'Poczta na porcie 587.',
      steps: [{ code: 'serwer', lines: ['„mam', 'STARTTLS”'], tone: 'ok' }, { code: 'pośrednik', lines: ['wycina', 'ten wiersz'], tone: 'no' }, { code: 'enable', lines: ['„trudno”,', 'hasło otwarcie'], tone: 'no' }, { code: 'required', lines: ['„to nie', 'wysyłam”'], tone: 'ok' }],
      note: 'Niczego nie złamano, wystarczyło wyciąć jeden wiersz.' }] },
    { plik: 'ldap', pytania: [4, 5, 6, 40, 41, 42, 78], svg: ['warstwy', {
      title: 'Czy LDAPS wystarczy?',
      alt: '5 lat na porcie 389.',
      rows: [{ name: 'do wczoraj', desc: 'hasło leciało otwarcie', tag: 'ktoś mógł mieć', tone: 'no' }, { name: 'od dziś LDAPS', desc: 'to samo hasło, nowa droga', tag: 'dalej może mieć', tone: 'host' }, { name: 'nowe hasło', desc: 'stare nie działa', tag: 'dopiero teraz', tone: 'ok' }],
      note: 'Nowa droga nie cofa starego podsłuchu.' }] },
    { plik: 'metody', pytania: [7, 8, 9, 13, 14, 15, 76], svg: ['warstwy', {
      title: 'Którędy wejdzie hasło?',
      alt: 'sshd i dwa pytania.',
      rows: [{ name: 'PasswordAuthentication', desc: 'no', tag: 'zamknięte', tone: 'ok' }, { name: 'KbdInteractive…', desc: 'yes, pyta przez PAM', tag: 'otwarte', tone: 'no' }, { name: 'publickey', desc: 'klucz', tag: 'zostaje', tone: 'ok' }],
      note: 'sshd -T pokaże, co naprawdę obowiązuje.' }] },
    { plik: 'sesja', pytania: [10, 11, 12, 77], svg: ['przeplyw', {
      title: 'Jak nie zamknąć się na zewnątrz?',
      alt: 'Zmiana sshd_config.',
      steps: [{ code: 'sshd -t', lines: ['czy plik', 'jest poprawny'], tone: 'net' }, { code: 'reload', lines: ['stare okno', 'otwarte'], tone: 'ok' }, { code: 'nowe okno', lines: ['spróbuj', 'wejść'], tone: 'net' }, { code: 'działa', lines: ['zamknij', 'stare'], tone: 'ok' }],
      note: 'Gdy już nie wejdziesz, zostaje konsola.' }] },
    { plik: 'ftps', pytania: [16, 17, 18, 69, 70, 97], svg: ['warstwy', {
      title: 'Ile portów na jeden plik?',
      alt: 'Zapora i partner.',
      rows: [{ name: 'FTPS', desc: '990 i losowy port na dane', tag: 'zapora blokuje', tone: 'no' }, { name: 'FTPS, stały zakres', desc: '990 i np. 50000–50100', tag: 'trzeba otworzyć', tone: 'host' }, { name: 'SFTP', desc: 'wszystko w SSH', tag: 'tylko 22', tone: 'ok' }],
      note: 'SFTP to nie FTP w TLS.' }] },
    { plik: 'snmp', pytania: [19, 20, 21, 68, 74], svg: ['warstwy', {
      title: 'Co widać po drodze?',
      alt: 'Monitoring routera.',
      rows: [{ name: 'v2c', desc: 'nazwa „public” i odpowiedzi', tag: 'wszystko', tone: 'no' }, { name: 'v3 authNoPriv', desc: 'odpowiedzi', tag: 'treść', tone: 'host' }, { name: 'v3 authPriv', desc: 'nic', tag: 'zaszyfrowane', tone: 'ok' }],
      note: 'Porty 161 i 162 zostają te same.' }] },
    { plik: 'telnet', pytania: [22, 23, 24, 61, 62, 82], svg: ['warstwy', {
      title: 'Co zrobić ze starym Telnetem?',
      alt: 'Przełącznik bez SSH.',
      rows: [{ name: 'nowy firmware', desc: 'może już ma SSH', tag: 'sprawdź', tone: 'ok' }, { name: 'brak nowego', desc: 'osobna sieć i wejście przez jump', tag: 'na chwilę', tone: 'host' }, { name: 'trudne hasło', desc: 'i tak leci otwarcie', tag: 'nie pomoże', tone: 'no' }],
      note: 'Wpisz datę wymiany.' }] },
    { plik: 'audyt', pytania: [25, 26, 27, 75, 87, 88], svg: ['warstwy', {
      title: 'Czy każdy „fail” jest zły?',
      alt: 'ssh-audit, 7 pozycji.',
      rows: [{ name: '3des, md5, sha1, group1', desc: 'naprawdę stare', tag: 'usuń', tone: 'no' }, { name: 'ecdsa-nistp256', desc: 'opinia autorów', tag: 'oceń', tone: 'host' }, { name: 'mldsa44', desc: 'nowszy od narzędzia', tag: 'zostaw', tone: 'ok' }],
      note: '„Unknown” znaczy „nie znam”.' }] },
    { plik: 'kara', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Dlaczego audyt przestał działać?',
      alt: 'PerSourcePenalties.',
      steps: [{ code: 'skan', lines: ['wiele połączeń', 'naraz'], tone: 'net' }, { code: 'sshd', lines: ['„to', 'atak”'], tone: 'host' }, { code: 'kara', lines: ['adres', 'odrzucany'], tone: 'no' }, { code: 'wyjątek', lines: ['tylko dla', 'audytu'], tone: 'ok' }],
      note: 'Czas kary znajdziesz w logu.' }] },
    { plik: 'host', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Z kim rozmawia skrypt?',
      alt: 'StrictHostKeyChecking.',
      rows: [{ name: 'no', desc: 'z każdym, kto odbierze', tag: 'wdroży do obcego', tone: 'no' }, { name: 'yes i known_hosts', desc: 'tylko z zapisanym kluczem', tag: 'zatrzyma się', tone: 'ok' }],
      note: 'Klucze hostów rozdaj razem z konfiguracją.' }] },
    { plik: 'mta', pytania: [34, 35, 36, 73, 95, 96], svg: ['warstwy', {
      title: 'Kto wymusi TLS między serwerami?',
      alt: 'Port 25.',
      rows: [{ name: 'samo STARTTLS', desc: '„jeśli można”', tag: 'da się wyciąć', tone: 'no' }, { name: 'MTA-STS testing', desc: 'błędy tylko w raporcie', tag: 'zacznij tak', tone: 'host' }, { name: 'MTA-STS enforce', desc: 'bez TLS nie dostarczaj', tag: 'wymusza', tone: 'ok' }],
      note: 'Po zmianie pliku zmień też id w DNS.' }] },
    { plik: 'syslog', pytania: [37, 38, 39, 67], svg: ['warstwy', {
      title: 'Ile błędów jest w tym logu?',
      alt: '514/UDP z hasłem.',
      rows: [{ name: 'droga', desc: 'otwarta', tag: 'TLS, 6514', tone: 'no' }, { name: 'treść', desc: 'hasło w logu', tag: 'usuń z kodu', tone: 'no' }, { name: 'hasło', desc: 'już wyciekło', tag: 'zmień', tone: 'no' }],
      note: 'Naprawienie jednego nie wystarczy.' }] },
    { plik: 'numer', pytania: [43, 44, 45, 99], svg: ['warstwy', {
      title: 'Co mówi numer portu?',
      alt: '443 i 587.',
      rows: [{ name: '443', desc: 'może tam być cokolwiek', tag: 'tylko numer', tone: 'no' }, { name: 'openssl s_client', desc: 'jest certyfikat czy nie', tag: 'dowód', tone: 'ok' }, { name: 'ssl.log, ten sam uid', desc: 'TLS się zaczął', tag: 'dowód', tone: 'ok' }],
      note: 'Na 587 klient może wcale nie włączyć TLS.' }] },
    { plik: 'szyfr', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Dlaczego się nie dogadali?',
      alt: 'no matching cipher found.',
      steps: [{ code: 'klient', lines: ['znam tylko', '3des'], tone: 'host' }, { code: 'serwer', lines: ['znam', 'aes, chacha'], tone: 'ok' }, { code: 'wspólne', lines: ['nic,', 'więc koniec'], tone: 'no' }, { code: 'naprawa', lines: ['nowy', 'klient'], tone: 'ok' }],
      note: 'Powrót 3DES osłabiłby wszystkich.' }] },
    { plik: 'konta', pytania: [49, 50, 51, 85, 86], svg: ['warstwy', {
      title: 'Kto ma wejść przez SSH?',
      alt: 'AllowGroups ssh-users.',
      rows: [{ name: 'administrator', desc: 'jest w grupie', tag: 'wolno', tone: 'ok' }, { name: 'www-data', desc: 'konto strony, nie jest w grupie', tag: 'odmowa', tone: 'no' }, { name: 'partner', desc: 'tylko pliki, w swoim katalogu', tag: 'bez powłoki', tone: 'host' }],
      note: 'Katalog chroot musi należeć do root.' }] },
    { plik: 'agent', pytania: [52, 53, 54, 79], svg: ['warstwy', {
      title: 'Co może root na bastionie?',
      alt: 'Droga do serwera.',
      rows: [{ name: 'agent forwarding', desc: 'poprosi Twój agent o podpis', tag: 'użyje klucza', tone: 'no' }, { name: 'ProxyJump', desc: 'widzi zaszyfrowany strumień', tag: 'nic', tone: 'ok' }, { name: 'klucz z dotknięciem', desc: 'bez palca nie podpisze', tag: 'nic', tone: 'ok' }],
      note: 'Klucza nie trzeba kopiować, żeby go użyć.' }] },
    { plik: 'mqtt', pytania: [55, 56, 57, 81], svg: ['warstwy', {
      title: 'Co jest w pierwszym pakiecie?',
      alt: 'Czujnik i broker.',
      rows: [{ name: '1883, CONNECT', desc: 'login i hasło', tag: 'każdy przeczyta', tone: 'no' }, { name: '8883, CONNECT', desc: 'w środku TLS', tag: 'nikt', tone: 'ok' }],
      note: 'Potem zamknij 1883, bo inaczej ktoś zostanie.' }] },
    { plik: 'port', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co daje port 2222?',
      alt: 'SSH z hasłem.',
      rows: [{ name: '2222 i hasło', desc: 'skaner znajdzie w minutę', tag: 'dalej zgadują', tone: 'no' }, { name: '22 i klucz', desc: 'znajdzie, ale nie wejdzie', tag: 'spokój', tone: 'ok' }],
      note: 'Zniknie hałas w logu, a nie zagrożenie.' }] },
    { plik: 'porty', pytania: [63, 64, 65, 66], svg: ['warstwy', {
      title: 'Który port po zaszyfrowaniu?',
      alt: 'Najczęściej mylone.',
      rows: [{ name: 'LDAP 389', desc: 'LDAPS', tag: '636', tone: 'net' }, { name: 'IMAP 143', desc: 'IMAPS', tag: '993', tone: 'net' }, { name: 'POP3 110', desc: 'POP3S', tag: '995', tone: 'net' }, { name: 'DNS 53', desc: 'DoT', tag: '853', tone: 'net' }],
      note: 'DoH idzie przez 443, jak zwykła strona.' }] },
    { plik: 'kwant', pytania: [80], svg: ['przeplyw', {
      title: 'Nagrać dziś, odczytać później',
      alt: 'mlkem768x25519.',
      steps: [{ code: 'dziś', lines: ['ktoś', 'nagrywa'], tone: 'host' }, { code: 'za 10 lat', lines: ['komputer', 'kwantowy'], tone: 'no' }, { code: 'x25519', lines: ['da się', 'policzyć'], tone: 'no' }, { code: 'mlkem', lines: ['dalej', 'zamknięte'], tone: 'ok' }],
      note: 'Hybryda łączy oba, więc trzeba złamać oba.' }] },
    { plik: 'test', pytania: [89, 90], svg: ['warstwy', {
      title: 'Kiedy test naprawdę chroni?',
      alt: 'Serwer bez STARTTLS.',
      rows: [{ name: 'jest wyjątek', desc: 'hasło mogło już wyjść', tag: 'za mało', tone: 'host' }, { name: 'serwer nie widział AUTH', desc: 'hasło nie wyszło', tag: 'dowód', tone: 'ok' }, { name: 'bez required', desc: 'ten sam test ma paść', tag: 'kontrola', tone: 'net' }],
      note: 'Test, który zawsze przechodzi, niczego nie sprawdza.' }] },
    { plik: 'kolejnosc', pytania: [91, 92, 98, 100], svg: ['warstwy', {
      title: 'Co naprawić najpierw?',
      alt: 'Co otworzy to hasło?',
      rows: [{ name: 'LDAP kadr', desc: 'konto w całej domenie', tag: '1', tone: 'no' }, { name: '4 przełączniki', desc: 'cała sieć', tag: '2', tone: 'host' }, { name: '35 drukarek', desc: 'informacje o drukarkach', tag: '3', tone: 'net' }],
      note: 'Licz skutek, a nie urządzenia.' }] },
    { plik: 'certy', pytania: [93, 94], svg: ['warstwy', {
      title: 'Ile wpisów trzeba pilnować?',
      alt: '120 osób, 800 serwerów.',
      rows: [{ name: 'authorized_keys', desc: '120 × 800', tag: '96 000', tone: 'no' }, { name: 'certyfikaty SSH', desc: 'jedno CA na serwerach', tag: '800', tone: 'ok' }],
      note: 'Odejście osoby: nie wydajesz następnego certyfikatu.' }] },
  ],
  '07': [
    { plik: 'naglowek', pytania: [1, 2, 3, 65, 66, 83, 84], svg: ['warstwy', {
      title: 'Czy to naprawdę szef?',
      alt: 'X-Forwarded-Email: szef.',
      rows: [{ name: 'przez proxy', desc: 'proxy wpisze prawdziwą osobę', tag: 'alice', tone: 'ok' }, { name: 'wprost do panelu', desc: 'nikt nagłówka nie poprawi', tag: '„szef”', tone: 'no' }, { name: 'panel sprawdza token', desc: 'podpisu nie da się wpisać', tag: '401', tone: 'ok' }],
      note: 'Wyślij taki nagłówek wprost i zobacz, co się stanie.' }] },
    { plik: 'siec', pytania: [4, 5, 6, 61, 62, 63], svg: ['warstwy', {
      title: 'Co widać po zalogowaniu?',
      alt: 'Potrzebny jest tylko panel.',
      rows: [{ name: 'VPN', desc: 'panel, baza, SSH', tag: '3 usługi', tone: 'no' }, { name: 'ZTNA', desc: 'samo proxy', tag: '1 usługa', tone: 'ok' }],
      note: 'Baza, której nie widać, nie da się zaatakować.' }] },
    { plik: 'bob', pytania: [7, 8, 9, 64, 87], svg: ['przeplyw', {
      title: 'Dlaczego Bob nie wszedł?',
      alt: 'Hasło było dobre.',
      steps: [{ code: 'kto to?', lines: ['Bob,', 'hasło dobre'], tone: 'ok' }, { code: 'czy wolno?', lines: ['nie ma go', 'na liście'], tone: 'no' }, { code: 'odpowiedź', lines: ['403, znam Cię,', 'ale nie'], tone: 'no' }, { code: 'dalej', lines: ['wniosek', 'do właściciela'], tone: 'net' }],
      note: '401 znaczy „nie wiem, kim jesteś”.' }] },
    { plik: 'sesja', pytania: [10, 11, 12, 86, 91, 92], svg: ['warstwy', {
      title: 'Jak długo ma dostęp złodziej?',
      alt: 'Kradzież o 11:00.',
      rows: [{ name: 'sesja 30 dni', desc: 'do końca sesji', tag: 'tygodnie', tone: 'no' }, { name: 'sesja 8 h od 9:00', desc: 'do 17:00', tag: '6 godzin', tone: 'host' }, { name: 'odświeżanie co 10 min', desc: 'zgłoszenie 11:30', tag: '40 minut', tone: 'ok' }],
      note: 'Z tych 40 minut 30 zajęło zgłoszenie.' }] },
    { plik: 'awaryjne', pytania: [13, 14, 15, 74, 89, 90], svg: ['przeplyw', {
      title: 'SSO nie działa. Kto wejdzie?',
      alt: 'Konto na czarną godzinę.',
      steps: [{ code: 'w środku', lines: ['pracują, aż', 'sesja minie'], tone: 'ok' }, { code: 'nowi', lines: ['nie wejdą', 'wcale'], tone: 'no' }, { code: 'konsola', lines: ['też chce', 'SSO'], tone: 'no' }, { code: 'break-glass', lines: ['klucz z sejfu', 'i alarm'], tone: 'ok' }],
      note: 'Próbuj raz na kwartał, że klucz nadal działa.' }] },
    { plik: 'koncentrator', pytania: [16, 17, 18, 78], svg: ['przeplyw', {
      title: 'Łatka po ośmiu miesiącach',
      alt: 'VPN stoi w internecie.',
      steps: [{ code: 'dziura', lines: ['znana', 'wszystkim'], tone: 'no' }, { code: 'łatka', lines: ['zamyka', 'dziurę'], tone: 'ok' }, { code: 'ślady', lines: ['czy ktoś', 'już wszedł?'], tone: 'host' }, { code: 'hasła', lines: ['zmień', 'wszystkie'], tone: 'ok' }],
      note: 'Łatka nie wyprosi kogoś, kto jest już w środku.' }] },
    { plik: 'phish', pytania: [19, 20, 21, 73], svg: ['przeplyw', {
      title: 'Dobre hasło, dobry kod, zły człowiek',
      alt: 'Fałszywa strona.',
      steps: [{ code: 'człowiek', lines: ['wpisuje', 'hasło i kod'], tone: 'net' }, { code: 'fałszywa', lines: ['przekazuje', 'dalej'], tone: 'no' }, { code: 'napastnik', lines: ['ma', 'sesję'], tone: 'no' }, { code: 'passkey', lines: ['tu', 'milczy'], tone: 'ok' }],
      note: 'Passkey zna adres prawdziwej strony.' }] },
    { plik: 'nazwa', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Czy to na pewno ZTNA?',
      alt: 'Sprawdź z laptopa.',
      rows: [{ name: 'ping do wszystkiego', desc: 'to VPN z nową nazwą', tag: 'za szeroko', tone: 'no' }, { name: 'skan: 1 aplikacja', desc: 'naprawdę ZTNA', tag: 'dobrze', tone: 'ok' }],
      note: 'Liczy się, dokąd laptop sięga, a nie nazwa.' }] },
    { plik: 'serwisant', pytania: [25, 26, 27, 79], svg: ['przeplyw', {
      title: 'Tydzień pracy, dwa lata dostępu',
      alt: 'Konto z zewnątrz.',
      steps: [{ code: 'zlecenie', lines: ['tydzień', 'pracy'], tone: 'net' }, { code: 'konto', lines: ['zostało', 'na zawsze'], tone: 'no' }, { code: 'naprawa', lines: ['termin', 'przy zakładaniu'], tone: 'ok' }, { code: 'koniec', lines: ['wygasa', 'samo'], tone: 'ok' }],
      note: 'Nikt nie musi pamiętać, żeby je zamknąć.' }] },
    { plik: 'most', pytania: [28, 29, 30, 52, 53, 54, 72], svg: ['warstwy', {
      title: 'Dzielić ruch czy nie?',
      alt: 'Split tunnel.',
      rows: [{ name: 'prywatny laptop', desc: 'jeden koniec w domu, drugi w firmie', tag: 'most', tone: 'no' }, { name: 'służbowy, wideo prosto', desc: 'centrala nie wozi filmów', tag: 'dobrze', tone: 'ok' }, { name: 'wszystko przez firmę', desc: 'film jedzie dwa razy', tag: 'pełne łącze', tone: 'host' }],
      note: 'Prywatnemu daj samą przeglądarkę.' }] },
    { plik: 'wyloguj', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Wylogowany, a jednak w środku',
      alt: 'Dwie sesje.',
      steps: [{ code: 'panel', lines: ['sesja', 'skasowana'], tone: 'ok' }, { code: 'dostawca', lines: ['sesja', 'trwa'], tone: 'no' }, { code: 'klik', lines: ['„znam Cię,', 'wchodź”'], tone: 'no' }, { code: 'naprawa', lines: ['wyloguj', 'też tam'], tone: 'ok' }],
      note: 'To wylogowanie nazywa się RP-initiated logout.' }] },
    { plik: 'domena', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kto może wejść do panelu admina?',
      alt: 'Dwie reguły.',
      rows: [{ name: 'email-domain', desc: 'każdy pracownik, też stażysta', tag: 'cała firma', tone: 'no' }, { name: 'grupa panel-admins', desc: 'kilka znanych osób', tag: 'kilka osób', tone: 'ok' }],
      note: 'Sprawdź zwykłym kontem, ma dostać 403.' }] },
    { plik: 'shadow', pytania: [37, 38, 39, 67, 68, 69, 95, 96], svg: ['warstwy', {
      title: 'Które narzędzie do czego?',
      alt: 'SWG, CASB, ZTNA, SD-WAN.',
      rows: [{ name: 'strony w internecie', desc: 'zły link', tag: 'SWG', tone: 'net' }, { name: 'pliki w chmurze', desc: 'prywatny dysk pracownika', tag: 'CASB z DLP', tone: 'net' }, { name: 'jedna aplikacja firmy', desc: 'partner i jego panel', tag: 'ZTNA', tone: 'ok' }, { name: 'łącza oddziałów', desc: '30 sklepów', tag: 'SD-WAN', tone: 'host' }],
      note: 'Trzy pierwsze to SSE, a wszystkie razem SASE.' }] },
    { plik: 'token', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Zalogowany, a dostaje 401',
      alt: 'Zgubiony token.',
      steps: [{ code: 'człowiek', lines: ['loguje się', 'dobrze'], tone: 'ok' }, { code: 'proxy', lines: ['nie podaje', 'tokenu'], tone: 'no' }, { code: 'aplikacja', lines: ['„kto to?”', '401'], tone: 'no' }, { code: 'naprawa', lines: ['przekaż', 'token'], tone: 'ok' }],
      note: 'Nie wyłączaj kontroli w aplikacji.' }] },
    { plik: 'aud', pytania: [43, 44, 45, 75, 76], svg: ['warstwy', {
      title: 'Dla kogo jest ten token?',
      alt: 'aud = panel.',
      rows: [{ name: 'panel', desc: 'aud się zgadza', tag: '200', tone: 'ok' }, { name: 'płatności, sam podpis', desc: 'podpis jest dobry', tag: '200, błąd', tone: 'no' }, { name: 'płatności, też aud', desc: 'nie dla mnie', tag: '401', tone: 'ok' }],
      note: 'Bilet do kina nie wpuszcza do teatru.' }] },
    { plik: 'postura', pytania: [46, 47, 48, 77], svg: ['warstwy', {
      title: 'Kogo pytać o zdrowie laptopa?',
      alt: 'Host jest zarażony.',
      rows: [{ name: 'laptop', desc: '„EDR działa”', tag: 'kłamie', tone: 'no' }, { name: 'chmura EDR', desc: 'widzi alarm', tag: 'odetnij', tone: 'ok' }, { name: 'atestacja TPM', desc: 'inny system niż zwykle', tag: 'odetnij', tone: 'ok' }],
      note: 'Chory nie wystawia sobie świadectwa.' }] },
    { plik: 'wynos', pytania: [49, 50, 51, 85], svg: ['warstwy', {
      title: 'Wolno wejść. A wynieść wszystko?',
      alt: 'System kadr.',
      rows: [{ name: 'zwykły dzień', desc: '30 rekordów', tag: 'normalnie', tone: 'ok' }, { name: 'dziś', desc: '12 000 rekordów', tag: 'alarm', tone: 'no' }, { name: 'po naprawie', desc: 'eksport do 200', tag: 'limit', tone: 'ok' }],
      note: '30 to przykład. Sprawdź, ile ta osoba bierze zwykle.' }] },
    { plik: 'kto', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kto oglądał panel 3 marca?',
      alt: 'Dwa dzienniki.',
      rows: [{ name: 'log proxy', desc: 'alice, laptop, zgoda', tag: 'kto', tone: 'ok' }, { name: 'log aplikacji', desc: 'adres proxy, strona /admin', tag: 'co', tone: 'host' }, { name: 'traceId', desc: 'ten sam w obu', tag: 'łączy', tone: 'net' }],
      note: 'Osobę bierz z tokenu, a nie z nagłówka.' }] },
    { plik: 'biuro', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Czy adres mówi, kto to?',
      alt: 'Sala konferencyjna.',
      rows: [{ name: 'pracownik', desc: 'adres z biura', tag: 'wchodzi', tone: 'ok' }, { name: 'gość z kablem', desc: 'też adres z biura', tag: 'wchodzi', tone: 'no' }, { name: 'zawsze logowanie', desc: 'gość widzi formularz', tag: 'odmowa', tone: 'ok' }],
      note: 'Adres mówi, gdzie ktoś siedzi.' }] },
    { plik: 'rachunek', pytania: [81, 82], svg: ['warstwy', {
      title: 'Ile dróg jest na zapas?',
      alt: '300 osób, 180 serwerów, 5 portów.',
      rows: [{ name: 'VPN', desc: '300 × 180 × 5', tag: '270 000', tone: 'no' }, { name: 'potrzebne', desc: '300 × 4', tag: '1200', tone: 'ok' }],
      note: '270 000 : 1200 = 225 razy mniej.' }] },
    { plik: 'role', pytania: [70, 71, 88], svg: ['warstwy', {
      title: 'Kto decyduje, a kto otwiera?',
      alt: 'Zero trust, SP 800-207.',
      rows: [{ name: 'PDP', desc: 'czyta zasady i mówi „tak” lub „nie”', tag: 'decyduje', tone: 'net' }, { name: 'PEP', desc: 'stoi przy drzwiach', tag: 'otwiera', tone: 'ok' }],
      note: 'W labie PEP to oauth2-proxy.' }] },
    { plik: 'erp', pytania: [93, 94], svg: ['warstwy', {
      title: 'Co da się schować za proxy?',
      alt: 'Wyjście z VPN.',
      rows: [{ name: 'strona WWW', desc: 'proxy przed stroną', tag: 'łatwo', tone: 'ok' }, { name: 'SSH', desc: 'pośrednik z nagraniem', tag: 'średnio', tone: 'host' }, { name: 'klient ERP', desc: 'łączy się wprost z bazą', tag: 'trudno', tone: 'no' }],
      note: 'Po przeniesieniu zamknij starą drogę.' }] },
    { plik: 'srodek', pytania: [80, 97, 98, 99, 100], svg: ['przeplyw', {
      title: 'Czego ZTNA nie widzi?',
      alt: 'Włamanie do panelu.',
      steps: [{ code: 'Alice', lines: ['przez proxy', 'do panelu'], tone: 'ok' }, { code: 'panel', lines: ['ma dziurę,', 'jest przejęty'], tone: 'no' }, { code: 'baza', lines: ['proxy tego', 'nie widzi'], tone: 'no' }, { code: 'segmentacja', lines: ['panel sięga', 'tylko do portu'], tone: 'ok' }],
      note: 'Wejścia pilnuje ZTNA, a środka zapory.' }] },
  ],
  '08': [
    { plik: 'lancuch', pytania: [1, 2, 3, 65], svg: ['przeplyw', {
      title: 'Trzy małe błędy, całe konto',
      alt: 'Z internetu do wszystkiego.',
      steps: [{ code: 'serwer', lines: ['publiczny', 'adres'], tone: 'host' }, { code: 'SSRF', lines: ['aplikacja pyta', '169.254.169.254'], tone: 'no' }, { code: 'IMDSv1', lines: ['oddaje', 'klucz roli'], tone: 'no' }, { code: 'rola *', lines: ['wolno', 'wszystko'], tone: 'no' }],
      note: 'Przerwij w jednym miejscu, a łańcuch pęknie.' }] },
    { plik: 'publiczny', pytania: [4, 5, 6, 46, 47, 48], svg: ['warstwy', {
      title: 'Kto przeczyta fakturę?',
      alt: 'Zasobnik zaszyfrowany (SSE-S3).',
      rows: [{ name: 'Principal „*”', desc: 'S3 odszyfruje każdemu', tag: 'świat', tone: 'no' }, { name: 'rola aplikacji', desc: 'S3 odszyfruje tylko jej', tag: 'aplikacja', tone: 'ok' }],
      note: 'Szyfr chroni przed kradzieżą dysku, a nie przed zgodą.' }] },
    { plik: 'zakres', pytania: [7, 8, 9, 66, 75, 85, 86], svg: ['warstwy', {
      title: 'Kto dosięgnie bazy?',
      alt: 'Port 5432, aplikacja ma 6 serwerów.',
      rows: [{ name: '10.0.0.0/8', desc: 'VPN, partnerzy, wszystko', tag: '16 777 216', tone: 'no' }, { name: 'lista adresów', desc: 'poprawiana przy skalowaniu', tag: '6', tone: 'host' }, { name: 'grupa aplikacji', desc: 'sama nadąża', tag: '6', tone: 'ok' }],
      note: 'Skaner tej pierwszej nie zgłosił.' }] },
    { plik: 'klucz', pytania: [10, 11, 12, 70, 76, 87], svg: ['przeplyw', {
      title: 'Klucz AKIA na GitHubie',
      alt: 'Commit o 14:00.',
      steps: [{ code: '14:25', lines: ['wyłącz', 'klucz'], tone: 'no' }, { code: '14:30', lines: ['co nim', 'zrobiono?'], tone: 'host' }, { code: '14:40', lines: ['usuń, co', 'zostawiono'], tone: 'net' }, { code: 'potem', lines: ['rola', 'zamiast klucza'], tone: 'ok' }],
      note: 'Usunięcie commita nic nie da, bo są kopie.' }] },
    { plik: 'gpu', pytania: [13, 14, 15], svg: ['przeplyw', {
      title: '9000 USD w jedną noc',
      alt: 'Serwery GPU w obcym regionie.',
      steps: [{ code: 'przejęcie', lines: ['ktoś ma', 'klucz'], tone: 'no' }, { code: 'RunInstances', lines: ['karty', 'graficzne'], tone: 'no' }, { code: 'odbierz', lines: ['klucz', 'i serwery'], tone: 'host' }, { code: 'SCP', lines: ['obce regiony', 'zamknięte'], tone: 'ok' }],
      note: 'Alert budżetowy to też czujnik.' }] },
    { plik: 'passrole', pytania: [16, 17, 18, 79], svg: ['przeplyw', {
      title: 'Jak zostać adminem bez awansu?',
      alt: 'iam:PassRole na „*”.',
      steps: [{ code: 'deweloper', lines: ['tworzy', 'serwer'], tone: 'net' }, { code: 'daje mu', lines: ['rolę', 'admina'], tone: 'no' }, { code: 'wchodzi', lines: ['na ten', 'serwer'], tone: 'no' }, { code: 'ma', lines: ['prawa', 'admina'], tone: 'no' }],
      note: 'Wypisz role, które wolno przekazać.' }] },
    { plik: 'dryf', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Kto cofnął poprawkę?',
      alt: 'Konsola i Terraform.',
      steps: [{ code: 'kod', lines: ['port', 'otwarty'], tone: 'no' }, { code: 'konsola', lines: ['ręcznie', 'zamknięty'], tone: 'host' }, { code: 'apply', lines: ['„w kodzie', 'otwarty”'], tone: 'no' }, { code: 'naprawa', lines: ['zmień', 'w kodzie'], tone: 'ok' }],
      note: 'plan ma pokazać zero różnic.' }] },
    { plik: 'zdarzenia', pytania: [22, 23, 24, 74], svg: ['warstwy', {
      title: 'Co zapisał CloudTrail?',
      alt: 'Ktoś pobrał pliki z S3.',
      rows: [{ name: 'zarządzanie', desc: 'kto zmienił politykę', tag: 'zapisane', tone: 'ok' }, { name: 'dane', desc: 'kto pobrał plik', tag: 'domyślnie nie', tone: 'no' }, { name: 'Flow Logs', desc: 'adresy i porty', tag: 'bez nazw plików', tone: 'host' }],
      note: 'Włącz przed wypadkiem, bo wstecz się nie da.' }] },
    { plik: 'hop', pytania: [25, 26, 27, 69], svg: ['warstwy', {
      title: 'Dlaczego kontener stracił klucze?',
      alt: 'Hop limit 1.',
      rows: [{ name: 'serwer', desc: 'jeden krok do IMDS', tag: 'dostaje token', tone: 'ok' }, { name: 'kontener', desc: 'dwa kroki, przez most', tag: 'bez tokenu', tone: 'no' }, { name: 'własna rola', desc: 'ECS albo Pod Identity', tag: 'działa', tone: 'ok' }],
      note: 'Limit 2 przywróciłby pożyczanie roli.' }] },
    { plik: 'imds', pytania: [67, 68, 89, 90], svg: ['warstwy', {
      title: 'Co umie SSRF?',
      alt: 'Napastnik podaje tylko adres.',
      rows: [{ name: 'IMDSv1', desc: 'GET pod adres', tag: 'klucz', tone: 'no' }, { name: 'IMDSv2', desc: 'PUT, nagłówek, potem GET', tag: '401', tone: 'ok' }, { name: 'kod na serwerze', desc: 'zrobi także PUT', tag: 'klucz', tone: 'no' }],
      note: 'Dlatego rola i tak ma mieć mało praw.' }] },
    { plik: 'sekret', pytania: [28, 29, 30, 80], svg: ['warstwy', {
      title: 'Gdzie leży to hasło?',
      alt: 'DB_PASSWORD.',
      rows: [{ name: 'user_data', desc: 'każdy z podglądem serwera', tag: 'widoczne', tone: 'no' }, { name: 'stan Terraform', desc: 'zwykły tekst', tag: 'widoczne', tone: 'no' }, { name: 'Secrets Manager', desc: 'pobiera tylko rola aplikacji', tag: 'ukryte', tone: 'ok' }],
      note: 'Stare hasło zmień, bo ktoś mógł je widzieć.' }] },
    { plik: 'partner', pytania: [31, 32, 33, 73], svg: ['przeplyw', {
      title: 'Cudze zlecenie u Twojego partnera',
      alt: 'ExternalId.',
      steps: [{ code: 'ktoś obcy', lines: ['prosi', 'partnera'], tone: 'no' }, { code: 'partner', lines: ['wchodzi', 'do Ciebie'], tone: 'host' }, { code: 'rola', lines: ['„podaj', 'ExternalId”'], tone: 'net' }, { code: 'brak', lines: ['odmowa', 'dla obcego'], tone: 'ok' }],
      note: 'Partner nie wie, że działa dla kogoś innego.' }] },
    { plik: 'oidc', pytania: [34, 35, 36, 88, 91, 92], svg: ['warstwy', {
      title: 'Kto może przyjąć rolę?',
      alt: 'GitHub Actions.',
      rows: [{ name: 'tylko aud', desc: 'każde repozytorium na GitHubie', tag: 'świat', tone: 'no' }, { name: 'repo:firma/*', desc: 'także to do prób', tag: 'cała firma', tone: 'host' }, { name: 'repo i gałąź main', desc: 'jedno repozytorium', tag: 'właściwe', tone: 'ok' }],
      note: 'Nowe repozytoria mają w sub też numery. Odczytaj go.' }] },
    { plik: 'slad', pytania: [37, 38, 39, 77], svg: ['przeplyw', {
      title: 'Co ktoś ukrywa o 2:14?',
      alt: 'StopLogging.',
      steps: [{ code: 'do 2:14', lines: ['co robił', 'wcześniej?'], tone: 'host' }, { code: '2:14', lines: ['logi', 'wyłączone'], tone: 'no' }, { code: 'potem', lines: ['nic', 'nie wiadomo'], tone: 'no' }, { code: 'SCP', lines: ['nie da się', 'wyłączyć'], tone: 'ok' }],
      note: 'Logi trzymaj na osobnym koncie.' }] },
    { plik: 'kolejnosc', pytania: [40, 41, 42, 64, 81, 82], svg: ['warstwy', {
      title: 'Od czego zacząć z 38 uwag?',
      alt: 'Czy prowadzi do danych?',
      rows: [{ name: 'publiczne faktury', desc: 'ktoś czyta teraz', tag: '1', tone: 'no' }, { name: 'IMDSv1', desc: 'jedno ustawienie przerywa', tag: '2', tone: 'no' }, { name: 'rola „*”', desc: 'ustal, czego używa', tag: '3', tone: 'host' }, { name: 'etykiety', desc: 'nikomu nie otwierają', tag: 'na końcu', tone: 'net' }],
      note: 'Licznik uwag spadnie szybciej, gdy zaczniesz od etykiet.' }] },
    { plik: 'endpoint', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Dokąd prowadzi endpoint S3?',
      alt: 'Serwer bez internetu.',
      rows: [{ name: 'bez polityki', desc: 'także zasobnik napastnika', tag: 'cały S3', tone: 'no' }, { name: 'ResourceOrgID', desc: 'tylko zasobniki firmy', tag: 'własne', tone: 'ok' }],
      note: 'Wyślij plik do cudzego zasobnika, ma się nie udać.' }] },
    { plik: 'snapshot', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Jak testowa kopia stała się wyciekiem?',
      alt: 'Snapshot bazy.',
      steps: [{ code: 'produkcja', lines: ['prawdziwi', 'klienci'], tone: 'net' }, { code: 'test', lines: ['ta sama', 'kopia'], tone: 'no' }, { code: 'snapshot', lines: ['dla', 'każdego'], tone: 'no' }, { code: 'naprawa', lines: ['zmyślone', 'dane'], tone: 'ok' }],
      note: '„Testowa” to tylko nazwa.' }] },
    { plik: 'uprawnienia', pytania: [52, 53, 54, 83, 84], svg: ['warstwy', {
      title: 'Ile praw potrzebuje aplikacja?',
      alt: 'Access Analyzer, 90 dni.',
      rows: [{ name: 'nadane', desc: '400', tag: 'za dużo', tone: 'no' }, { name: 'używane', desc: '6', tag: 'potrzebne', tone: 'ok' }, { name: 'raport roczny', desc: 'mógł się nie pokazać', tag: 'sprawdź osobno', tone: 'host' }],
      note: 'Bez DeleteObject przejęta aplikacja nie skasuje faktur.' }] },
    { plik: 'wyjatek', pytania: [55, 56, 57, 99, 100], svg: ['warstwy', {
      title: 'Dobry wyjątek czy zapomniana dziura?',
      alt: 'checkov:skip.',
      rows: [{ name: 'sam numer', desc: 'nikt nie wie, dlaczego', tag: 'dziura', tone: 'no' }, { name: 'powód i data', desc: 'test bez Multi-AZ, do czerwca', tag: 'świadoma zgoda', tone: 'ok' }],
      note: 'SSH otwarte dla świata nie nadaje się na wyjątek.' }] },
    { plik: 'rotacja', pytania: [58, 59, 60, 78], svg: ['przeplyw', {
      title: 'Nowe hasło, stara pamięć',
      alt: 'Pula połączeń.',
      steps: [{ code: 'start', lines: ['pobiera', 'hasło A'], tone: 'ok' }, { code: 'rotacja', lines: ['baza chce', 'hasła B'], tone: 'net' }, { code: 'aplikacja', lines: ['dalej', 'podaje A'], tone: 'no' }, { code: 'naprawa', lines: ['po błędzie', 'pobierz znowu'], tone: 'ok' }],
      note: 'Stare połączenia działają, dlatego błąd widać później.' }] },
    { plik: 'kto', pytania: [61, 62, 63], svg: ['warstwy', {
      title: 'Kto łata system?',
      alt: 'Ty czy dostawca?',
      rows: [{ name: 'EC2', desc: 'dostajesz pusty serwer', tag: 'Ty', tone: 'host' }, { name: 'RDS', desc: 'do systemu nie wejdziesz', tag: 'dostawca', tone: 'ok' }, { name: 'dane i uprawnienia', desc: 'zawsze i wszędzie', tag: 'Ty', tone: 'host' }],
      note: 'Dostawca nigdy nie odpowiada za Twoją politykę „*”.' }] },
    { plik: 'narzedzia', pytania: [71, 72, 95, 96], svg: ['warstwy', {
      title: 'Kiedy zobaczysz publiczny zasobnik?',
      alt: 'Ktoś wyklikał go w konsoli.',
      rows: [{ name: 'Checkov', desc: 'czyta tylko kod', tag: 'nie zobaczy', tone: 'no' }, { name: 'CSPM', desc: 'patrzy na to, co jest', tag: 'po fakcie', tone: 'host' }, { name: 'SCP, blokada', desc: 'nie da się go zrobić', tag: 'wcale', tone: 'ok' }],
      note: 'Każde działa w innym momencie, więc używaj wszystkich.' }] },
    { plik: 'testy', pytania: [93, 94, 97, 98], svg: ['warstwy', {
      title: 'Które testy coś dowodzą?',
      alt: 'Nowa architektura.',
      rows: [{ name: 'odmowa 22 i 5432', desc: 'przejdzie też, gdy nic nie działa', tag: 'za mało', tone: 'host' }, { name: 'zapis faktury', desc: 'aplikacja naprawdę działa', tag: 'potrzebny', tone: 'ok' }, { name: 'seria AccessDenied', desc: 'ktoś próbuje klamek', tag: 'sprawdź', tone: 'no' }],
      note: 'CloudTrail pisze w UTC, więc przelicz godziny.' }] },
  ],
  '09': [
    { plik: 'rozkaz', pytania: [1, 2, 3, 63, 64, 65], svg: ['przeplyw', {
      title: 'Dwanaście bajtów i pompa stoi',
      alt: 'Laptop z biura.',
      steps: [{ code: 'laptop', lines: ['„pompa', '= 0”'], tone: 'no' }, { code: 'sieć', lines: ['port 502', 'otwarty'], tone: 'no' }, { code: 'sterownik', lines: ['nie pyta,', 'kto mówi'], tone: 'host' }, { code: 'naprawa', lines: ['biuro bez', 'portu 502'], tone: 'ok' }],
      note: 'W ramce nie ma miejsca na hasło.' }] },
    { plik: 'zakres', pytania: [4, 5, 6, 73, 74], svg: ['warstwy', {
      title: 'Skąd wiadomo, że to złe polecenie?',
      alt: 'HMI zapisuje nastawę, wolno 40–80%.',
      rows: [{ name: 'źródło', desc: 'HMI, jak zawsze', tag: 'dobre', tone: 'ok' }, { name: 'funkcja', desc: 'zapis, jak zawsze', tag: 'dobra', tone: 'ok' }, { name: 'wartość', desc: '95%', tag: 'za dużo', tone: 'no' }],
      note: 'Granicę zna technolog, a nie lista adresów.' }] },
    { plik: 'skan', pytania: [7, 8, 9, 72], svg: ['przeplyw', {
      title: 'Skan, który zatrzymał linię',
      alt: 'Sterownik z 2006 roku.',
      steps: [{ code: 'skaner', lines: ['tysiące', 'pytań'], tone: 'net' }, { code: 'sterownik', lines: ['nie nadąża', 'i staje'], tone: 'no' }, { code: 'linia', lines: ['stoi', 'razem z nim'], tone: 'no' }, { code: 'naprawa', lines: ['słuchaj', 'kopii ruchu'], tone: 'ok' }],
      note: 'Pytać wolno dopiero w postoju.' }] },
    { plik: 'dmz', pytania: [10, 11, 12, 83, 85, 86, 90], svg: ['przeplyw', {
      title: 'Jak Excel dostanie liczby?',
      alt: 'Biuro i hala.',
      steps: [{ code: 'sterownik', lines: ['mierzy', 'poziom'], tone: 'net' }, { code: 'historian', lines: ['zapisuje', 'i wysyła'], tone: 'ok' }, { code: 'DMZ', lines: ['kopia', 'danych'], tone: 'host' }, { code: 'Excel', lines: ['czyta', 'kopię'], tone: 'ok' }],
      note: 'Nikt z biura nie zaczyna rozmowy z halą.' }] },
    { plik: 'serwis', pytania: [13, 14, 15], svg: ['przeplyw', {
      title: 'Jak wpuścić serwisanta?',
      alt: 'Dawniej RDP z internetu.',
      steps: [{ code: 'brama', lines: ['MFA', 'w DMZ'], tone: 'net' }, { code: 'operator', lines: ['zgadza', 'się'], tone: 'ok' }, { code: 'sesja', lines: ['2 godziny,', 'nagrywana'], tone: 'host' }, { code: 'koniec', lines: ['zamyka się', 'sama'], tone: 'ok' }],
      note: 'Wspólne hasło nie powie, kto to był.' }] },
    { plik: 'domena', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Dlaczego wirus z biura zamknął halę?',
      alt: 'Active Directory.',
      rows: [{ name: 'jedna domena', desc: 'hasło z biura działa na HMI', tag: 'razem', tone: 'no' }, { name: 'dwie domeny', desc: 'hasło z biura tu nie pasuje', tag: 'osobno', tone: 'ok' }],
      note: 'Potem sprawdź, czy linia pracuje bez biura.' }] },
    { plik: 'ekran', pytania: [19, 20, 21, 76, 77], svg: ['warstwy', {
      title: 'Komu wierzyć?',
      alt: 'Zbiornik się przelewa.',
      rows: [{ name: 'ekran HMI', desc: 'pokazuje, co mu wysłano', tag: '55%', tone: 'no' }, { name: 'wskaźnik na zbiorniku', desc: 'mierzy sam', tag: '98%', tone: 'ok' }, { name: 'SIS', desc: 'ma swój czujnik', tag: 'zatrzymuje', tone: 'ok' }],
      note: 'Tak działał Stuxnet: ekran był spokojny.' }] },
    { plik: 'historian', pytania: [22, 23, 24, 68], svg: ['warstwy', {
      title: 'Co wolno historianowi?',
      alt: 'Baza pomiarów.',
      rows: [{ name: 'odczyt, FC 3', desc: 'tak było zawsze', tag: 'wolno', tone: 'ok' }, { name: 'zapis, FC 16', desc: 'pierwszy raz', tag: 'przejęty?', tone: 'no' }],
      note: 'Brama puszcza od niego tylko odczyt.' }] },
    { plik: 'kopia', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Gdzie jest program sterownika?',
      alt: 'Po awarii.',
      steps: [{ code: 'sterownik', lines: ['zepsuty,', 'program też'], tone: 'no' }, { code: 'integrator', lines: ['już', 'nie istnieje'], tone: 'no' }, { code: 'bliźniak', lines: ['taka sama', 'linia'], tone: 'host' }, { code: 'odtąd', lines: ['kopia offline', 'i próba'], tone: 'ok' }],
      note: 'Kopia, której nikt nie wgrał, może nie działać.' }] },
    { plik: 'latka', pytania: [28, 29, 30, 78, 91, 92], svg: ['warstwy', {
      title: '9,8 i postój za 10 tygodni',
      alt: 'Podatność HMI.',
      rows: [{ name: 'brak drogi z biura', desc: 'trudno dojść do dziury', tag: 'można czekać', tone: 'ok' }, { name: 'dziś', desc: 'izolacja, monitoring, właściciel', tag: 'zapisz', tone: 'host' }, { name: 'nowa droga albo ataki', desc: 'ktoś już dosięgnie', tag: 'nie czekaj', tone: 'no' }],
      note: '9,8 nie wie, jak wygląda Twoja sieć.' }] },
    { plik: 'ips', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Gdzie wolno blokować samemu?',
      alt: 'IPS i „stop awaryjny”.',
      rows: [{ name: 'biuro', desc: 'fałszywy alarm przeszkadza', tag: 'wolno', tone: 'ok' }, { name: 'pętla sterowania', desc: 'fałszywy alarm może zranić', tag: 'tylko słuchaj', tone: 'no' }],
      note: 'Wyjątki ustal z automatykiem.' }] },
    { plik: 'drogi', pytania: [34, 35, 36, 37, 38, 39], svg: ['warstwy', {
      title: 'Którędy jeszcze da się wejść?',
      alt: 'Zapora ich nie widzi.',
      rows: [{ name: 'router LTE w szafie', desc: 'ruch omija zaporę', tag: 'usuń', tone: 'no' }, { name: 'pendrive', desc: 'wnosi go człowiek', tag: 'stacja skanująca', tone: 'no' }, { name: 'zapora', desc: 'tylko to, co idzie kablem', tag: 'za mało', tone: 'host' }],
      note: 'Otwórz szafy, bo w dokumentach tego nie ma.' }] },
    { plik: 'opcua', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czy OPC UA jest bezpieczne?',
      alt: 'Zależy od ustawienia.',
      rows: [{ name: 'None', desc: 'bez podpisu i szyfru', tag: 'jak Modbus', tone: 'no' }, { name: 'SignAndEncrypt', desc: 'tylko znane certyfikaty', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Dopóki None jest na liście, ktoś je wybierze.' }] },
    { plik: 'ponow', pytania: [43, 44, 45, 79], svg: ['warstwy', {
      title: 'Trzy razy to samo polecenie',
      alt: 'Odpowiedź nie przyszła.',
      rows: [{ name: '„zwiększ o 5%”', desc: '40, 45, 50, 55', tag: '+15', tone: 'no' }, { name: '„ustaw 45%”', desc: '40, 45, 45, 45', tag: '+5', tone: 'ok' }],
      note: 'Cisza nie znaczy, że nie zrobiono. Najpierw odczytaj.' }] },
    { plik: 'klucz', pytania: [46, 47, 48, 80], svg: ['warstwy', {
      title: 'W jakiej pozycji klucz?',
      alt: 'Sterownik i jego program.',
      rows: [{ name: 'REMOTE', desc: 'program zmienisz z daleka', tag: 'ryzyko', tone: 'no' }, { name: 'RUN', desc: 'pracuje, zmian nie przyjmie', tag: 'na co dzień', tone: 'ok' }],
      note: 'Co dobę porównaj program z kopią.' }] },
    { plik: 'wylot', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Czy DMZ coś zatrzymuje?',
      alt: 'RDP z biura do HMI.',
      rows: [{ name: 'to samo konto dalej', desc: 'biuro, DMZ, HMI', tag: 'korytarz', tone: 'no' }, { name: 'nowe konto i zgoda', desc: 'drugi raz trzeba się przedstawić', tag: 'śluza', tone: 'ok' }],
      note: 'Prześledź jedną sesję od początku do końca.' }] },
    { plik: 'baza', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Nowy adres. Alarm czy atak?',
      alt: 'Wymieniono HMI.',
      rows: [{ name: 'jest zgłoszenie', desc: 'robi to, co stary', tag: 'dopisz', tone: 'ok' }, { name: 'nie ma zgłoszenia', desc: 'albo robi coś innego', tag: 'sprawdzaj', tone: 'no' }],
      note: 'Po dopisaniu sprawdź, że obcy dalej alarmuje.' }] },
    { plik: 'panel', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Mała elektrownia w wyszukiwarce',
      alt: 'Panel w internecie.',
      steps: [{ code: 'robot', lines: ['przegląda', 'wszystkie adresy'], tone: 'net' }, { code: 'panel', lines: ['hasło', 'z instrukcji'], tone: 'no' }, { code: 'naprawa', lines: ['VPN', 'z MFA'], tone: 'ok' }, { code: 'sprawdź', lines: ['z zewnątrz', 'nic nie widać'], tone: 'ok' }],
      note: 'Robot nie pyta, czy jesteś duży.' }] },
    { plik: 'purdue', pytania: [66, 67, 69, 70, 71, 84], svg: ['warstwy', {
      title: 'Kto na którym piętrze?',
      alt: 'Model Purdue.',
      rows: [{ name: 'ERP', desc: 'biuro', tag: '4', tone: 'net' }, { name: 'replika, aktualizacje', desc: 'DMZ', tag: '3,5', tone: 'host' }, { name: 'historian', desc: 'zakład', tag: '3', tone: 'ok' }, { name: 'HMI, PLC, czujnik', desc: 'hala', tag: '2, 1, 0', tone: 'ok' }],
      note: 'Rzeczy wspólne stoją na 3,5.' }] },
    { plik: 'ramka', pytania: [62, 81, 82, 94], svg: ['warstwy', {
      title: 'Co mówi ta ramka?',
      alt: '000a 0000 0006 01 03 0000 0003.',
      rows: [{ name: '01', desc: 'urządzenie', tag: '1', tone: 'net' }, { name: '03', desc: 'odczyt, niczego nie zmieni', tag: 'funkcja 3', tone: 'ok' }, { name: '0000', desc: 'od rejestru', tag: '0', tone: 'net' }, { name: '0003', desc: 'ile rejestrów', tag: '3', tone: 'net' }],
      note: 'Starszy bajt stoi pierwszy.' }] },
    { plik: 'tempo', pytania: [87, 88], svg: ['warstwy', {
      title: 'Dwie dozwolone liczby, zły ruch',
      alt: 'Wolno 40–80%, najwyżej 5 punktów na minutę.',
      rows: [{ name: '45 na 50', desc: 'w zakresie, 5 punktów', tag: 'dobrze', tone: 'ok' }, { name: '45 na 79', desc: 'w zakresie, 34 punkty', tag: 'za szybko', tone: 'no' }, { name: '45 na 95', desc: 'poza zakresem', tag: 'za dużo', tone: 'no' }],
      note: 'Limit ma być w sterowniku, bo monitor tylko powie.' }] },
    { plik: 'brama', pytania: [75, 97, 98, 99], svg: ['warstwy', {
      title: 'Które urządzenie gdzie?',
      alt: 'Zapora, brama, dioda.',
      rows: [{ name: 'zapora', desc: 'adres i port', tag: '95% przejdzie', tone: 'host' }, { name: 'brama protokołowa', desc: 'funkcja, rejestr, wartość', tag: '95% stanie', tone: 'ok' }, { name: 'dioda', desc: 'tylko w jedną stronę', tag: 'do kopii danych', tone: 'net' }],
      note: 'HMI potrzebuje odpowiedzi, więc dioda odpada.' }] },
    { plik: 'okup', pytania: [58, 59, 60, 89, 95, 96], svg: ['przeplyw', {
      title: '3:20, na ekranach okup',
      alt: 'Linia pracuje.',
      steps: [{ code: 'ludzie', lines: ['kierownik', 'decyduje'], tone: 'ok' }, { code: 'ręcznie', lines: ['wskaźniki', 'na miejscu'], tone: 'host' }, { code: 'odetnij', lines: ['biuro', 'od hali'], tone: 'net' }, { code: 'nie rób', lines: ['restartu', 'HMI'], tone: 'no' }],
      note: 'Bez ćwiczenia nikt nie będzie wiedział, jak.' }] },
  ],
  '10': [
    { plik: 'przebranie', pytania: [1, 2, 3, 65, 66], svg: ['warstwy', {
      title: 'Laptop w stroju kamery',
      alt: 'Skopiował MAC i odcisk DHCP.',
      rows: [{ name: 'rozpoznanie', desc: 'wygląda jak kamera', tag: 'wpuszczony', tone: 'no' }, { name: 'polityka kamer', desc: '„kamera” chce do bazy', tag: 'zatrzymany', tone: 'ok' }, { name: 'certyfikat 802.1X', desc: 'stroju nie wystarczy założyć', tag: 'nie wejdzie', tone: 'ok' }],
      note: 'Patrz, dokąd idzie, a nie w co jest ubrany.' }] },
    { plik: 'chmura', pytania: [4, 5, 6, 92], svg: ['przeplyw', {
      title: 'Dokąd wysyła obraz kamera?',
      alt: 'Podgląd P2P.',
      steps: [{ code: 'kamera', lines: ['łączy się', 'sama'], tone: 'host' }, { code: 'chmura', lines: ['producenta,', 'poza firmą'], tone: 'no' }, { code: 'wyłącz', lines: ['funkcję', 'i wyjście'], tone: 'ok' }, { code: 'sprawdź', lines: ['czy dalej', 'nagrywa'], tone: 'ok' }],
      note: 'To nie włamanie, tylko domyślne ustawienie.' }] },
    { plik: 'paczki', pytania: [7, 8, 9, 61, 62, 63, 81], svg: ['warstwy', {
      title: 'Ile złych paczek przejdzie?',
      alt: 'Pięć prób z labu.',
      rows: [{ name: 'bez kontroli', desc: 'wszystko', tag: '5 z 5', tone: 'no' }, { name: 'suma', desc: 'podmieni ją ten, kto podmienił plik', tag: '4 z 5', tone: 'no' }, { name: 'podpis', desc: 'stara i cudza są prawdziwe', tag: '2 z 5', tone: 'host' }, { name: 'podpis, model, wersja', desc: 'nic', tag: '0 z 5', tone: 'ok' }],
      note: 'Każda kontrola odpowiada na inne pytanie.' }] },
    { plik: 'cofniecie', pytania: [10, 11, 12, 64], svg: ['przeplyw', {
      title: 'Prawdziwa, ale stara paczka',
      alt: 'Podpis się zgadza.',
      steps: [{ code: 'masz', lines: ['wersję', '4'], tone: 'ok' }, { code: 'przychodzi', lines: ['3, z dobrym', 'podpisem'], tone: 'no' }, { code: 'licznik', lines: ['3 < 4,', 'nie'], tone: 'ok' }, { code: 'wycofanie', lines: ['stary kod', 'jako 5'], tone: 'net' }],
      note: 'Wrócić do starego kodu można tylko z nowym numerem.' }] },
    { plik: 'model', pytania: [13, 14, 15, 82], svg: ['warstwy', {
      title: 'O co podpis nie pyta?',
      alt: 'Paczka CAM-9 w CAM-7.',
      rows: [{ name: 'kto wydał?', desc: 'producent', tag: 'podpis wie', tone: 'ok' }, { name: 'czy ktoś zmienił?', desc: 'nie', tag: 'podpis wie', tone: 'ok' }, { name: 'dla mnie?', desc: 'to inny model', tag: 'pole model', tone: 'no' }, { name: 'na teraz?', desc: 'stara wersja', tag: 'licznik', tone: 'no' }],
      note: 'Dwa ostatnie sprawdzasz osobno.' }] },
    { plik: 'esp', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Co to za urządzenie?',
      alt: 'Nazwa „esp”, port 6667.',
      steps: [{ code: 'nieznane', lines: ['kwarantanna', 'od razu'], tone: 'host' }, { code: 'gniazdko', lines: ['który', 'port?'], tone: 'net' }, { code: 'pokój', lines: ['czyje', 'to?'], tone: 'net' }, { code: 'decyzja', lines: ['zabierz', 'albo zapisz'], tone: 'ok' }],
      note: 'Kwarantanna to początek, a nie koniec.' }] },
    { plik: 'haslo', pytania: [19, 20, 21, 72], svg: ['warstwy', {
      title: 'Ile zdradzi jedna otwarta sztuka?',
      alt: '8000 czujników.',
      rows: [{ name: 'wspólne hasło', desc: 'pasuje do każdego', tag: '8000', tone: 'no' }, { name: 'własny certyfikat', desc: 'odwołasz tylko ten', tag: '1', tone: 'ok' }],
      note: 'Klucz trzymaj w układzie, który go nie wypuści.' }] },
    { plik: 'temat', pytania: [22, 23, 24, 87, 88], svg: ['warstwy', {
      title: 'Czy 17 może pisać jako 42?',
      alt: 'Tematy MQTT.',
      rows: [{ name: 'devices/#', desc: 'pisz, gdzie chcesz', tag: 'może', tone: 'no' }, { name: 'devices/%u/up', desc: '%u to nazwa z certyfikatu', tag: 'nie może', tone: 'ok' }],
      note: 'Sprawdzaj u odbiorcy, bo broker odmawia po cichu.' }] },
    { plik: 'zegar', pytania: [25, 26, 27, 77], svg: ['przeplyw', {
      title: 'Dlaczego zamek nie ufa nikomu?',
      alt: 'Zablokowano internet.',
      steps: [{ code: 'NTP', lines: ['nie', 'przechodzi'], tone: 'no' }, { code: 'zegar', lines: ['rok', '1970'], tone: 'no' }, { code: 'certyfikat', lines: ['„ważny', 'od 2026”'], tone: 'host' }, { code: 'naprawa', lines: ['własny', 'serwer czasu'], tone: 'ok' }],
      note: 'Certyfikaty były dobre, tylko zegar nie.' }] },
    { plik: 'fale', pytania: [28, 29, 30, 74, 80, 83, 84], svg: ['warstwy', {
      title: 'Ile sztuk zepsuje błąd 2%?',
      alt: '10 000 urządzeń.',
      rows: [{ name: 'wszystkie naraz', desc: '10 000 × 2%', tag: '200', tone: 'no' }, { name: 'fala 1%', desc: '100 × 2%', tag: 'około 2', tone: 'ok' }, { name: 'fala 1%, zero błędów', desc: '0,98^100', tag: '13% szans', tone: 'host' }],
      note: 'Dlatego po 1% idzie 10%, a nie od razu reszta.' }] },
    { plik: 'upnp', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Kto otworzył ten port?',
      alt: 'UPnP na routerze.',
      steps: [{ code: 'kamera', lines: ['„otwórz', 'mi port”'], tone: 'host' }, { code: 'router', lines: ['otwiera', 'bez pytania'], tone: 'no' }, { code: 'internet', lines: ['widzi', 'kamerę'], tone: 'no' }, { code: 'naprawa', lines: ['wyłącz', 'UPnP'], tone: 'ok' }],
      note: 'W regułach zapory tego portu nie widać.' }] },
    { plik: 'obraz', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Gdzie powstaje klucz?',
      alt: 'Klucz prywatny TLS.',
      rows: [{ name: 'w pliku firmware', desc: 'taki sam w każdej sztuce', tag: 'każdy go wyjmie', tone: 'no' }, { name: 'w układzie', desc: 'inny w każdej sztuce', tag: 'nie wychodzi', tone: 'ok' }],
      note: 'Porównaj klucze dwóch sztuk.' }] },
    { plik: 'koniec', pytania: [37, 38, 39, 93, 94], svg: ['warstwy', {
      title: 'Od czego zacząć porządki?',
      alt: '400 urządzeń.',
      rows: [{ name: 'zbędny internet', desc: '22 sztuki, godzina pracy', tag: '1', tone: 'no' }, { name: 'bez wsparcia', desc: '60 sztuk, odizoluj i wymień', tag: '2', tone: 'host' }, { name: 'bez właściciela', desc: '140 sztuk, zapytaj działy', tag: '3', tone: 'net' }],
      note: 'Izolacja bez daty wymiany zostaje na lata.' }] },
    { plik: 'drukarka', pytania: [40, 41, 42, 85], svg: ['warstwy', {
      title: 'Kto pierwszy zaczyna rozmowę?',
      alt: 'Drukarka.',
      rows: [{ name: 'serwer do drukarki', desc: 'drukuj', tag: 'tak ma być', tone: 'ok' }, { name: 'drukarka do sieci', desc: 'skan o 3:00', tag: 'przejęta', tone: 'no' }],
      note: 'Drukarka, która sama dzwoni, to od razu alarm.' }] },
    { plik: 'dlugosc', pytania: [43, 44, 45, 89, 90], svg: ['warstwy', {
      title: 'Obietnica i prawda',
      alt: 'Opcja DHCP w pakiecie.',
      rows: [{ name: 'w polu długości', desc: '200', tag: 'obietnica', tone: 'host' }, { name: 'naprawdę zostało', desc: '10 bajtów', tag: 'za mało', tone: 'no' }, { name: 'program', desc: 'sprawdza przed czytaniem', tag: 'odrzuca', tone: 'ok' }],
      note: 'Kod 0 nie ma długości, a 255 kończy listę.' }] },
    { plik: 'flota', pytania: [46, 47, 48, 100], svg: ['przeplyw', {
      title: 'Ile sztuk ma tę lukę?',
      alt: 'Odpowiedź w minuty.',
      steps: [{ code: 'luka', lines: ['w bibliotece', 'X'], tone: 'no' }, { code: 'SBOM', lines: ['które wersje', 'mają X'], tone: 'net' }, { code: 'telemetria', lines: ['ile sztuk', 'na wersję'], tone: 'net' }, { code: 'odpowiedź', lines: ['znasz', 'liczbę'], tone: 'ok' }],
      note: 'Spis zapisuj przy każdym wydaniu.' }] },
    { plik: 'uart', pytania: [49, 50, 51, 71], svg: ['warstwy', {
      title: 'Co widać po zdjęciu obudowy?',
      alt: 'Złącze UART.',
      rows: [{ name: 'otwarte', desc: 'powłoka root bez hasła', tag: 'administrator', tone: 'no' }, { name: 'zamknięte', desc: 'nic nie odpowiada', tag: 'spokój', tone: 'ok' }, { name: 'secure boot', desc: 'obcy system nie wstanie', tag: 'druga osłona', tone: 'ok' }],
      note: 'Skan sieci tego złącza nie znajdzie.' }] },
    { plik: 'izolacja', pytania: [52, 53, 54, 86], svg: ['warstwy', {
      title: 'Dlaczego termostat otworzył drzwi?',
      alt: 'Jeden VLAN dla wszystkiego.',
      rows: [{ name: 'razem', desc: 'dziura w jednym wystarczy', tag: 'drzwi otwarte', tone: 'no' }, { name: 'osobno', desc: 'termostat nie widzi zamka', tag: 'zamknięte', tone: 'ok' }],
      note: 'Zapora na brzegu nie widzi rozmów w środku.' }] },
    { plik: 'mac', pytania: [55, 56, 57, 78], svg: ['warstwy', {
      title: 'Co mówi pierwszy bajt adresu?',
      alt: '06 to 00000110.',
      rows: [{ name: 'ostatni bit', desc: '0: adres jednej karty', tag: 'nie grupowy', tone: 'net' }, { name: 'przedostatni bit', desc: '1: ktoś go wymyślił', tag: 'losowy', tone: 'host' }],
      note: 'Swoje telefony poznawaj po certyfikacie, a nie po MAC.' }] },
    { plik: 'kradziez', pytania: [58, 59, 60, 95, 96], svg: ['przeplyw', {
      title: 'Skradziono klucz producenta',
      alt: 'Co dalej?',
      steps: [{ code: 'klucz A', lines: ['ma go', 'złodziej'], tone: 'no' }, { code: 'klucz B', lines: ['znany', 'od fabryki'], tone: 'ok' }, { code: 'aktualizacja', lines: ['„nie ufaj', 'A”'], tone: 'net' }, { code: 'klucz C', lines: ['w HSM,', 'dwie osoby'], tone: 'ok' }],
      note: 'Bez B urządzenie nie wiedziałoby, komu wierzyć.' }] },
    { plik: 'opcje', pytania: [67, 68], svg: ['warstwy', {
      title: 'Skąd wiadomo, co to za urządzenie?',
      alt: 'Opcje DHCP.',
      rows: [{ name: '12', desc: 'nazwa', tag: 'cam-hala', tone: 'net' }, { name: '53', desc: 'jaki to komunikat', tag: 'DISCOVER', tone: 'net' }, { name: '55', desc: 'o co prosi i w jakiej kolejności', tag: 'odcisk', tone: 'ok' }, { name: '60', desc: 'producent', tag: 'CamCo IPC', tone: 'ok' }],
      note: 'To wskazówka, a nie dowód.' }] },
    { plik: 'cra', pytania: [75, 99], svg: ['warstwy', {
      title: 'Od kiedy i jak szybko?',
      alt: 'Cyber Resilience Act.',
      rows: [{ name: '11 września 2026', desc: 'zgłaszanie wykorzystywanych luk', tag: 'obowiązuje', tone: 'no' }, { name: '11 grudnia 2027', desc: 'reszta obowiązków', tag: 'później', tone: 'host' }, { name: 'po wykryciu', desc: 'pierwsza wiadomość', tag: '24 godziny', tone: 'no' }],
      note: 'Pełniejsze zgłoszenie: do 72 godzin.' }] },
    { plik: 'ddos', pytania: [97, 98], svg: ['przeplyw', {
      title: '50 kamer w cudzym ataku',
      alt: '400 Mb/s.',
      steps: [{ code: 'jedna', lines: ['400 : 50', '= 8 Mb/s'], tone: 'host' }, { code: 'zamknij', lines: ['wyjście', 'kamer'], tone: 'ok' }, { code: 'restart', lines: ['usuwa wirusa,', 'nie hasło'], tone: 'no' }, { code: 'hasło', lines: ['i firmware', 'nowe'], tone: 'ok' }],
      note: 'Bez nowego hasła robot wróci po chwili.' }] },
  ],
  '11': [
    { plik: 'zgubiony', pytania: [1, 2, 3, 66, 67, 77, 83, 84], svg: ['warstwy', {
      title: 'Co działa, gdy telefon jest bez sieci?',
      alt: 'Zgłoszenie po 2 godzinach.',
      rows: [{ name: 'zdalne wymazanie', desc: 'telefon musi usłyszeć', tag: 'czeka', tone: 'no' }, { name: 'zamknięcie sesji', desc: 'dzieje się na serwerze', tag: '125 minut', tone: 'ok' }, { name: 'blokada i szyfr', desc: 'już są w telefonie', tag: '0', tone: 'ok' }],
      note: '125 minut to 120 do zgłoszenia i 5 na działanie.' }] },
    { plik: 'sesja', pytania: [4, 5, 6, 90], svg: ['warstwy', {
      title: 'Jak długo złodziej czyta pocztę?',
      alt: 'Skradziony telefon.',
      rows: [{ name: 'token 90 dni', desc: 'serwer nic nie wie', tag: '90 dni', tone: 'no' }, { name: 'sesje zamknięte', desc: 'nowego tokenu nie dostanie', tag: 'do 10 minut', tone: 'ok' }],
      note: 'Potem pokaż serwerowi stary token, ma być 401.' }] },
    { plik: 'wymaz', pytania: [7, 8, 9, 65, 87], svg: ['warstwy', {
      title: 'Co zniknie z prywatnego telefonu?',
      alt: 'Pracownik odchodzi.',
      rows: [{ name: 'pełne wymazanie', desc: 'praca, zdjęcia, wszystko', tag: 'za dużo', tone: 'no' }, { name: 'selektywne', desc: 'tylko profil służbowy', tag: 'w sam raz', tone: 'ok' }],
      note: 'Ustaw to w systemie, a nie licz na uwagę człowieka.' }] },
    { plik: 'root', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Kogo zapytać o stan telefonu?',
      alt: 'Telefon z root.',
      rows: [{ name: 'aplikacja w telefonie', desc: 'powie, co jej każą', tag: 'nie wierz', tone: 'no' }, { name: 'serwer i atestacja', desc: 'sprawdza podpis producenta', tag: 'wierz', tone: 'ok' }],
      note: 'Sprawdź też, że zwykły telefon dalej wchodzi.' }] },
    { plik: 'sim', pytania: [13, 14, 15, 72], svg: ['przeplyw', {
      title: 'Jak ukraść numer?',
      alt: 'SIM swap.',
      steps: [{ code: 'oszust', lines: ['„zgubiłem', 'kartę”'], tone: 'no' }, { code: 'operator', lines: ['wydaje', 'nową'], tone: 'host' }, { code: 'SMS', lines: ['kody idą', 'do oszusta'], tone: 'no' }, { code: 'passkey', lines: ['SMS już', 'niepotrzebny'], tone: 'ok' }],
      note: 'Telefon właściciela jest cały, tylko bez zasięgu.' }] },
    { plik: 'droga', pytania: [16, 17, 18, 88], svg: ['warstwy', {
      title: 'Co zrobią ludzie po zakazie?',
      alt: 'Pełne MDM albo nic.',
      rows: [{ name: 'zakaz bez wyboru', desc: 'pliki na prywatnej poczcie', tag: 'gorzej', tone: 'no' }, { name: 'profil służbowy', desc: 'firma nie widzi zdjęć', tag: 'zgodzą się', tone: 'ok' }, { name: 'telefon firmowy', desc: 'dla tych, co nie chcą', tag: 'też dobrze', tone: 'ok' }],
      note: 'Zapytaj, czego się boją.' }] },
    { plik: 'dostep', pytania: [19, 20, 21, 68, 69, 95], svg: ['warstwy', {
      title: 'Im ważniejsze, tym więcej wymagasz',
      alt: '200 telefonów.',
      rows: [{ name: 'komunikator', desc: 'blokada i szyfr', tag: '187', tone: 'ok' }, { name: 'poczta', desc: 'i rejestracja, łatki do 90 dni', tag: '123', tone: 'host' }, { name: 'panel', desc: 'firmowy, zero uwag, do 45 dni', tag: '51', tone: 'no' }],
      note: 'Prywatny nie wejdzie do panelu, nawet zgodny.' }] },
    { plik: 'qr', pytania: [22, 23, 24, 73], svg: ['przeplyw', {
      title: 'Naklejka na parkingu',
      alt: 'Quishing.',
      steps: [{ code: 'kod QR', lines: ['adresu', 'nie widać'], tone: 'host' }, { code: 'strona', lines: ['jedna inna', 'litera'], tone: 'no' }, { code: 'hasło', lines: ['człowiek', 'wpisze'], tone: 'no' }, { code: 'passkey', lines: ['nie zna', 'tej strony'], tone: 'ok' }],
      note: 'Kłódka nic nie mówi, bo certyfikat dostanie każdy.' }] },
    { plik: 'uprawnienia', pytania: [25, 26, 27, 71], svg: ['warstwy', {
      title: 'Dlaczego skaner widzi bank?',
      alt: 'Aplikacja spoza sklepu.',
      rows: [{ name: 'aparat', desc: 'żeby zeskanować', tag: 'potrzebny', tone: 'ok' }, { name: 'ułatwienia dostępu', desc: 'czyta cały ekran', tag: 'po co?', tone: 'no' }, { name: 'spoza sklepu', desc: 'nikt jej nie sprawdził', tag: 'podejrzane', tone: 'no' }],
      note: 'Po usunięciu zmień hasło do banku.' }] },
    { plik: 'apk', pytania: [28, 29, 30, 99, 100], svg: ['warstwy', {
      title: 'Co może wiedzieć aplikacja?',
      alt: 'APK rozpakuje każdy.',
      rows: [{ name: 'klucz do płatności', desc: 'wyjmą w minutę', tag: 'na serwer', tone: 'no' }, { name: 'liczenie rabatu', desc: 'przerobią', tag: 'na serwer', tone: 'no' }, { name: 'pokazanie wyniku', desc: 'nie ma czego kraść', tag: 'w aplikacji', tone: 'ok' }],
      note: 'Klucz, który już wyszedł, zmień.' }] },
    { plik: 'rotacja', pytania: [31, 32, 33, 80, 89], svg: ['przeplyw', {
      title: 'Jak wykryć kopię tokenu?',
      alt: 'Każdy działa raz.',
      steps: [{ code: 'telefon', lines: ['oddaje A,', 'dostaje B'], tone: 'ok' }, { code: 'złodziej', lines: ['też oddaje', 'A'], tone: 'no' }, { code: 'serwer', lines: ['„A już', 'zużyto”'], tone: 'host' }, { code: 'koniec', lines: ['wyloguj', 'obu'], tone: 'ok' }],
      note: 'Serwer nie wie, który jest prawdziwy.' }] },
    { plik: 'push', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co widzi sąsiad w autobusie?',
      alt: 'Ekran jest zablokowany.',
      rows: [{ name: 'kwota i nazwisko', desc: 'wszystko', tag: 'wyciek', tone: 'no' }, { name: '„masz wiadomość”', desc: 'nic ważnego', tag: 'dobrze', tone: 'ok' }],
      note: 'Resztę pobierz po odblokowaniu.' }] },
    { plik: 'wsparcie', pytania: [37, 38, 39, 98], svg: ['warstwy', {
      title: 'Działa czy jest bezpieczny?',
      alt: 'Łatki.',
      rows: [{ name: '20 dni spóźnienia', desc: 'przypomnij i daj termin', tag: 'drobiazg', tone: 'ok' }, { name: '140 dni', desc: 'panel zamknięty', tag: 'ogranicz', tone: 'host' }, { name: 'rok po wsparciu', desc: 'łatek już nie będzie', tag: 'wymień', tone: 'no' }],
      note: 'Datę końca wsparcia sprawdź przy zakupie.' }] },
    { plik: 'kiosk', pytania: [40, 41, 42, 79], svg: ['warstwy', {
      title: 'Co ma umieć skaner?',
      alt: 'Magazyn.',
      rows: [{ name: 'zwykły Android', desc: 'filmy, sklep, przeglądarka', tag: 'za dużo', tone: 'no' }, { name: 'kiosk (COBO)', desc: 'jedna aplikacja', tag: 'tyle, ile trzeba', tone: 'ok' }],
      note: 'Przy okazji bateria wytrzyma całą zmianę.' }] },
    { plik: 'hotspot', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Którędy wyszedł laptop?',
      alt: 'Filtr stoi na łączu firmy.',
      steps: [{ code: 'laptop', lines: ['łączy się', 'z telefonem'], tone: 'host' }, { code: 'telefon', lines: ['własny', 'internet'], tone: 'no' }, { code: 'filtr', lines: ['nic', 'nie widzi'], tone: 'no' }, { code: 'naprawa', lines: ['ochrona', 'w laptopie'], tone: 'ok' }],
      note: 'W logu filtra tego nie będzie.' }] },
    { plik: 'kara', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Ile kosztuje strach?',
      alt: 'Czas do zgłoszenia.',
      rows: [{ name: 'boi się kary', desc: 'dzwoni po 4 dniach', tag: '4 dni', tone: 'no' }, { name: '„nic ci nie grozi”', desc: 'dzwoni od razu', tag: 'poniżej 2 h', tone: 'ok' }],
      note: 'Tej liczby nie skróci żaden program.' }] },
    { plik: 'kod', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co otwiera kod ekranu?',
      alt: 'Podejrzany w barze.',
      rows: [{ name: 'telefon', desc: 'kod wystarczy', tag: 'trudno', tone: 'host' }, { name: 'zmiana hasła konta', desc: 'kod też wystarczył', tag: 'nie powinien', tone: 'no' }, { name: 'po naprawie', desc: 'twarz i godzina czekania', tag: 'stanie', tone: 'ok' }],
      note: 'Dłuższy kod też da się podejrzeć.' }] },
    { plik: 'spyware', pytania: [52, 53, 54, 97], svg: ['przeplyw', {
      title: 'Ostrzeżenie od producenta',
      alt: 'Atak bez kliknięcia.',
      steps: [{ code: 'sprawdź', lines: ['na koncie,', 'nie z linku'], tone: 'net' }, { code: 'zostaw', lines: ['telefon,', 'to dowód'], tone: 'host' }, { code: 'CERT', lines: ['poproś', 'o pomoc'], tone: 'ok' }, { code: 'nowy', lines: ['tryb', 'blokady'], tone: 'ok' }],
      note: 'Wymazanie skasuje jedyne ślady.' }] },
    { plik: 'helpdesk', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: '„Tu Marek, zgubiłem telefon”',
      alt: 'Co wolno zrobić od razu?',
      rows: [{ name: 'zamknąć sesje', desc: 'najwyżej zaloguje się znowu', tag: 'od razu', tone: 'ok' }, { name: 'dodać nowy numer', desc: 'oszust dostanie konto', tag: 'nigdy tak', tone: 'no' }, { name: 'telefon do Marka', desc: 'numer weź z kadr', tag: 'potem', tone: 'net' }],
      note: 'Numer na ekranie można podrobić.' }] },
    { plik: 'ciagle', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Czy wczorajsza zgodność wystarczy?',
      alt: 'Łatki się starzeją.',
      rows: [{ name: 'raz, przy rejestracji', desc: 'po miesiącu nikt nie wie', tag: 'za mało', tone: 'no' }, { name: 'przy każdym wejściu', desc: 'stare łatki, brak poczty', tag: 'dobrze', tone: 'ok' }, { name: 'po aktualizacji', desc: 'wejście wraca samo', tag: 'bez helpdesku', tone: 'ok' }],
      note: 'Człowiek naprawi to sam.' }] },
    { plik: 'skroty', pytania: [61, 62, 63, 64], svg: ['warstwy', {
      title: 'Czyj telefon?',
      alt: 'Cztery skróty.',
      rows: [{ name: 'BYOD', desc: 'mój, używam w pracy', tag: 'mój', tone: 'host' }, { name: 'CYOD', desc: 'wybieram z listy', tag: 'zwykle firmy', tone: 'net' }, { name: 'COPE', desc: 'firmy, prywatnie też wolno', tag: 'firmy', tone: 'ok' }, { name: 'COBO', desc: 'tylko praca', tag: 'firmy', tone: 'ok' }],
      note: 'MDM pilnuje telefonu, a MAM tylko aplikacji firmowych.' }] },
    { plik: 'liczby', pytania: [70, 81, 82], svg: ['warstwy', {
      title: 'Co najbardziej zwiększy dostęp do poczty?',
      alt: '123 z 200.',
      rows: [{ name: 'brak rejestracji', desc: 'wytłumacz i ułatw', tag: '42', tone: 'no' }, { name: 'stare łatki', desc: 'przypominaj', tag: '37', tone: 'host' }, { name: 'brak blokady', desc: 'nie luzuj', tag: '9', tone: 'net' }],
      note: 'Nie dodawaj, bo jeden telefon może mieć kilka uwag.' }] },
    { plik: 'cyfry', pytania: [91, 92], svg: ['warstwy', {
      title: 'Czy złodziej zgadnie w 10 próbach?',
      alt: 'Potem telefon się wymazuje.',
      rows: [{ name: '4 cyfry', desc: '10 : 10 000', tag: '0,1%', tone: 'host' }, { name: '6 cyfr', desc: '10 : 1 000 000', tag: '0,001%', tone: 'ok' }, { name: '1234 albo data', desc: 'jest wśród pierwszych prób', tag: 'łatwo', tone: 'no' }],
      note: 'Rachunek działa tylko dla losowego kodu.' }] },
  ],
  '12': [
    { plik: 'trzy', pytania: [1, 2, 3, 66, 67, 68, 81, 82], svg: ['warstwy', {
      title: 'Jedna flaga, cały serwer',
      alt: 'Ten sam obraz, trzy uruchomienia.',
      rows: [{ name: 'utwardzony', desc: '0 uprawnień, 0 dysków hosta', tag: 'najmniej', tone: 'ok' }, { name: 'domyślny', desc: '14 uprawnień, 0 dysków hosta', tag: 'średnio', tone: 'host' }, { name: 'privileged', desc: '41 uprawnień, 29 dysków hosta', tag: 'jak root hosta', tone: 'no' }],
      note: 'Do wyjścia z ostatniego wystarczy mount.' }] },
    { plik: 'socket', pytania: [4, 5, 6, 69], svg: ['przeplyw', {
      title: 'Co znaczy „tylko do odczytu”?',
      alt: 'docker.sock:ro.',
      steps: [{ code: 'kontener', lines: ['„uruchom', 'z dyskiem /”'], tone: 'no' }, { code: 'gniazdo', lines: ['ro chroni', 'plik, nie prośby'], tone: 'host' }, { code: 'demon', lines: ['jest rootem,', 'robi to'], tone: 'no' }, { code: 'naprawa', lines: ['proxy tylko', 'z odczytami'], tone: 'ok' }],
      note: 'Kto mówi do demona, rządzi serwerem.' }] },
    { plik: 'jadro', pytania: [7, 8, 9, 61], svg: ['warstwy', {
      title: 'Co jest wspólne?',
      alt: '40 kontenerów, 40 obrazów.',
      rows: [{ name: 'obrazy', desc: 'każdy ma swój', tag: '40', tone: 'ok' }, { name: 'jądro', desc: 'jedno, z serwera', tag: '1', tone: 'no' }],
      note: 'Łata się serwer, a nie obrazy.' }] },
    { plik: 'granica', pytania: [10, 11, 12, 72, 80, 85], svg: ['warstwy', {
      title: 'Jak gruby jest mur?',
      alt: 'Obcy kod.',
      rows: [{ name: 'klasa w Javie', desc: 'SecurityManager już nie działa', tag: 'brak muru', tone: 'no' }, { name: 'kontener', desc: 'wspólne jądro', tag: 'cienki', tone: 'host' }, { name: 'mikro-VM', desc: 'własne jądro', tag: 'gruby', tone: 'ok' }],
      note: 'Potem spróbuj sięgnąć do sąsiada.' }] },
    { plik: 'vcenter', pytania: [13, 14, 15, 95, 96], svg: ['warstwy', {
      title: 'Skąd rządzi się maszynami?',
      alt: 'vCenter i konto z biura.',
      rows: [{ name: 'wspólna domena', desc: 'jedno hasło, wszystkie maszyny', tag: '20 minut', tone: 'no' }, { name: 'osobne konto i MFA', desc: 'hasło z biura nie pasuje', tag: 'stanie', tone: 'ok' }, { name: 'niezmienne kopie', desc: 'nie da się ich skasować', tag: 'odtworzysz', tone: 'ok' }],
      note: 'Alarm: dużo maszyn gaśnie i znikają migawki.' }] },
    { plik: 'migawka', pytania: [16, 17, 18, 74, 78], svg: ['warstwy', {
      title: 'Migawka czy kopia?',
      alt: 'Pada magazyn.',
      rows: [{ name: 'migawka', desc: 'leży obok maszyny', tag: 'też przepadła', tone: 'no' }, { name: 'kopia', desc: 'inne miejsce i konto', tag: 'jest', tone: 'ok' }],
      note: 'W migawce z pamięcią są hasła, więc jej pilnuj.' }] },
    { plik: 'szablon', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Jeden klucz w 50 serwerach',
      alt: 'Klonowanie.',
      steps: [{ code: 'szablon', lines: ['klucz', 'już w środku'], tone: 'no' }, { code: '50 kopii', lines: ['ten sam', 'klucz'], tone: 'no' }, { code: 'naprawa', lines: ['klucz przy', 'starcie'], tone: 'ok' }, { code: 'sprawdź', lines: ['50 różnych', 'odcisków'], tone: 'ok' }],
      note: 'Kto przejmie jeden serwer, może udawać każdy.' }] },
    { plik: 'sprawl', pytania: [22, 23, 24, 65, 91, 92], svg: ['przeplyw', {
      title: 'Jak bezpiecznie posprzątać?',
      alt: '60 zapomnianych maszyn.',
      steps: [{ code: 'ogłoś', lines: ['listę', 'i termin'], tone: 'net' }, { code: 'wyłącz', lines: ['nie usuwaj', 'jeszcze'], tone: 'host' }, { code: '30 dni', lines: ['czekaj,', 'kto zadzwoni'], tone: 'host' }, { code: 'usuń', lines: ['32 400 USD', 'rocznie mniej'], tone: 'ok' }],
      note: '60 × 45 × 12. Nowe tylko z właścicielem i datą.' }] },
    { plik: 'rola', pytania: [25, 26, 27, 73, 86], svg: ['warstwy', {
      title: 'Co może funkcja od obrazków?',
      alt: 'Biblioteka ma lukę.',
      rows: [{ name: 'rola „*”', desc: 'usunie tabelę', tag: 'wszystko', tone: 'no' }, { name: 'rola wąska', desc: 'czyta wejście, pisze wyjście', tag: '2 rzeczy', tone: 'ok' }],
      note: 'Krótkie życie funkcji nie pomaga przy szerokiej roli.' }] },
    { plik: 'statyczne', pytania: [28, 29, 30, 77, 97, 98], svg: ['przeplyw', {
      title: 'Dlaczego B widzi dane A?',
      alt: 'static List items.',
      steps: [{ code: 'wywołanie A', lines: ['lista:', 'A'], tone: 'ok' }, { code: 'uśpienie', lines: ['lista', 'zostaje'], tone: 'host' }, { code: 'wywołanie B', lines: ['lista:', 'A,B'], tone: 'no' }, { code: 'naprawa', lines: ['zmienna', 'lokalna'], tone: 'ok' }],
      note: 'W polu trzymaj tylko to, co wspólne dla wszystkich.' }] },
    { plik: 'pamiec', pytania: [31, 32, 33, 75, 76, 87, 88], svg: ['warstwy', {
      title: 'Kto zmieści się w 512 MiB?',
      alt: 'Limit kontenera.',
      rows: [{ name: '-Xmx512m', desc: 'sterta 512 i cała reszta', tag: '137', tone: 'no' }, { name: '75%', desc: 'sterta 384, reszta 128', tag: 'działa', tone: 'ok' }],
      note: '137 = 128 + 9. Zabił system, więc Java nic nie napisze.' }] },
    { plik: 'tmp', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Dlaczego upload zwraca 500?',
      alt: 'System plików tylko do odczytu.',
      steps: [{ code: 'plik', lines: ['przychodzi', 'do Tomcata'], tone: 'net' }, { code: '/tmp', lines: ['nie wolno', 'pisać'], tone: 'no' }, { code: 'naprawa', lines: ['tmpfs', 'z limitem'], tone: 'ok' }, { code: 'reszta', lines: ['dalej tylko', 'do odczytu'], tone: 'ok' }],
      note: 'Ścieżkę poda wyjątek, więc nie zgaduj.' }] },
    { plik: 'sh', pytania: [37, 38, 39, 71], svg: ['przeplyw', {
      title: 'Skąd wzięło się sh?',
      alt: 'Rodzicem jest java.',
      steps: [{ code: 'żądanie', lines: ['polecenie', 'w parametrze'], tone: 'no' }, { code: 'java', lines: ['uruchamia', 'sh'], tone: 'no' }, { code: 'dowód', lines: ['ta sama', 'sekunda'], tone: 'host' }, { code: 'naprawa', lines: ['kod, potem', 'bez powłoki'], tone: 'ok' }],
      note: 'Brak powłoki utrudni, ale dziurę łata się w kodzie.' }] },
    { plik: 'latest', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Co znaczy latest?',
      alt: 'Kod bez zmian.',
      rows: [{ name: 'wczoraj', desc: 'latest', tag: 'sha256:a1…', tone: 'net' }, { name: 'dziś', desc: 'latest', tag: 'sha256:7f…', tone: 'no' }, { name: 'przypięty', desc: '@sha256:a1…', tag: 'zawsze ten sam', tone: 'ok' }],
      note: 'Zmiana ma przyjść pull requestem.' }] },
    { plik: 'kolejka', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Ile funkcji uniesie baza?',
      alt: '100 tys. wiadomości.',
      rows: [{ name: 'bez limitu', desc: '3000 funkcji, 3000 połączeń', tag: 'baza pada', tone: 'no' }, { name: 'z limitem', desc: 'reszta czeka w kolejce', tag: 'trwa dłużej', tone: 'ok' }],
      note: 'Kolejka jest po to, żeby czekać.' }] },
    { plik: 'cofka', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Co wraca razem z migawką?',
      alt: 'Migawka sprzed miesiąca.',
      steps: [{ code: 'wraca', lines: ['dane', 'serwera'], tone: 'ok' }, { code: 'też wraca', lines: ['stare hasło', 'i dziury'], tone: 'no' }, { code: 'najpierw', lines: ['łatki', 'i hasła'], tone: 'host' }, { code: 'potem', lines: ['dopiero', 'sieć'], tone: 'ok' }],
      note: 'Lista zmian od tamtego dnia to lista rzeczy do zrobienia.' }] },
    { plik: 'goscie', pytania: [49, 50, 51, 62, 63, 64], svg: ['warstwy', {
      title: 'Którędy malware wyszedł z maszyny?',
      alt: 'VirtualBox.',
      rows: [{ name: 'błąd hiperwizora', desc: 'VM escape, bardzo rzadko', tag: 'mało możliwe', tone: 'host' }, { name: 'folder współdzielony', desc: 'to otwarte drzwi', tag: 'tędy', tone: 'no' }, { name: 'bez folderów i sieci', desc: 'nie ma dokąd', tag: 'zostaje', tone: 'ok' }],
      note: 'Schowek to też droga.' }] },
    { plik: 'env', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kto przeczyta hasło?',
      alt: 'docker inspect.',
      rows: [{ name: 'ENV', desc: 'każdy z dostępem do Dockera', tag: 'widoczne', tone: 'no' }, { name: 'plik z magazynu', desc: 'w opisie tylko ścieżka', tag: 'ukryte', tone: 'ok' }],
      note: 'Po przeniesieniu zmień hasło.' }] },
    { plik: 'ci', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Jedna linijka w pull requeście',
      alt: 'Runner privileged.',
      steps: [{ code: 'PR', lines: ['zmienia', 'skrypt builda'], tone: 'net' }, { code: 'runner', lines: ['uruchamia', 'od razu'], tone: 'host' }, { code: 'serwer', lines: ['przejęty', 'przed przeglądem'], tone: 'no' }, { code: 'naprawa', lines: ['bez roota,', 'jednorazowy'], tone: 'ok' }],
      note: 'Przegląd kodu przychodzi za późno.' }] },
    { plik: 'pids', pytania: [58, 59, 60, 70], svg: ['warstwy', {
      title: 'Który limit zatrzyma pętlę procesów?',
      alt: 'cgroups.',
      rows: [{ name: '--memory', desc: 'proces może być malutki', tag: 'nie ten', tone: 'host' }, { name: '--pids-limit 128', desc: '129. się nie uruchomi', tag: 'ten', tone: 'ok' }, { name: 'bez limitu', desc: 'pada cały serwer', tag: 'nic', tone: 'no' }],
      note: 'Po ustawieniu puść pętlę jeszcze raz.' }] },
    { plik: 'bit', pytania: [83, 84], svg: ['warstwy', {
      title: 'Co znaczy 0x400?',
      alt: 'CapEff.',
      rows: [{ name: '0x400', desc: '1024 = 2^10', tag: 'bit 10', tone: 'net' }, { name: 'bit 10', desc: 'NET_BIND_SERVICE', tag: 'porty < 1024', tone: 'host' }, { name: 'Spring na 8080', desc: '8080 jest wyżej', tag: 'niepotrzebne', tone: 'ok' }],
      note: 'Zabierz wszystkie i sprawdź, że działa.' }] },
    { plik: 'klaster', pytania: [79, 89, 90], svg: ['warstwy', {
      title: 'Kto odrzuci zły pod?',
      alt: 'Kubernetes.',
      rows: [{ name: 'Pod Security', desc: 'etykieta restricted', tag: 'najprościej', tone: 'ok' }, { name: 'Kyverno 1.20', desc: 'ValidatingPolicy z CEL', tag: 'własne reguły', tone: 'net' }, { name: 'stare ClusterPolicy', desc: '1.20 ich nie wykonuje', tag: 'nie działa', tone: 'no' }],
      note: 'Pamiętaj o initContainers, bo ruszają pierwsze.' }] },
    { plik: 'obraz', pytania: [93, 94], svg: ['warstwy', {
      title: 'Dziury, których można nie mieć',
      alt: '12 w systemie, 1 w bibliotece.',
      rows: [{ name: 'biblioteka Javy', desc: 'aplikacja jej używa', tag: 'najpierw', tone: 'no' }, { name: 'openssl', desc: 'JDK ma własny TLS', tag: 'potem', tone: 'host' }, { name: 'distroless', desc: 'curl i powłoki nie ma', tag: 'znika większość', tone: 'ok' }],
      note: 'Wyłączony skaner zostawi dziury i zabierze listę.' }] },
  ],
  '13': [
    { plik: 'ukosnik', pytania: [1, 2, 3, 65, 83, 84], svg: ['przeplyw', {
      title: 'Co robi jeden brakujący ukośnik?',
      alt: '/static../app.env.',
      steps: [{ code: 'adres', lines: ['/static', '../app.env'], tone: 'net' }, { code: 'odcina', lines: ['/static,', 'zostaje ../'], tone: 'host' }, { code: 'dokleja', lines: ['/srv/www/', 'static/../'], tone: 'no' }, { code: 'wynik', lines: ['/srv/www/', 'app.env'], tone: 'no' }],
      note: 'Poprawka: location /static/. Plik i tak trzymaj poza WWW.' }] },
    { plik: 'xuser', pytania: [4, 5, 6, 81], svg: ['przeplyw', {
      title: 'Jedno żądanie do 1204 kart',
      alt: 'X-User: admin.',
      steps: [{ code: 'ktokolwiek', lines: ['wpisuje', 'admin'], tone: 'no' }, { code: 'brzeg', lines: ['podaje', 'dalej'], tone: 'host' }, { code: 'panel', lines: ['„skoro', 'tak mówisz”'], tone: 'no' }, { code: 'naprawa', lines: ['token', 'z podpisem'], tone: 'ok' }],
      note: 'Nagłówek pisze ten, kto wysyła.' }] },
    { plik: 'strefy', pytania: [7, 8, 9, 22, 23, 24, 66], svg: ['warstwy', {
      title: 'Kto może dojść do bazy?',
      alt: 'Router z regułami i bez.',
      rows: [{ name: 'internet', desc: 'przed: tak', tag: 'po: nie', tone: 'no' }, { name: 'brzeg', desc: 'przed: tak', tag: 'po: nie', tone: 'no' }, { name: 'aplikacja', desc: 'przed: tak', tag: 'po: tak', tone: 'ok' }],
      note: 'Domyślna odmowa zamknęła 6 ustaleń z 12.' }] },
    { plik: 'falszywy', pytania: [10, 11, 12, 62, 63, 87], svg: ['warstwy', {
      title: 'Zero ryzyk. Sukces?',
      alt: 'Dwie próby w labie.',
      rows: [{ name: 'pierwsza', desc: 'ryzyka 0/12, funkcje 3/5', tag: 'nie działa', tone: 'no' }, { name: 'druga', desc: 'ryzyka 0/12, funkcje 5/5', tag: 'sukces', tone: 'ok' }],
      note: 'Wyłączony system też nie ma otwartych drzwi.' }] },
    { plik: 'przed', pytania: [13, 14, 15, 61, 64, 88], svg: ['warstwy', {
      title: 'Czy ta sonda coś widzi?',
      alt: 'Test na złym systemie.',
      rows: [{ name: 'nic nie znalazła', desc: 'a dziura jest', tag: 'zepsuta sonda', tone: 'no' }, { name: 'znalazła 12 z 12', desc: 'widzi wszystko, co znamy', tag: 'można ufać', tone: 'ok' }],
      note: 'Czujnik dymu też sprawdza się dymem.' }] },
    { plik: 'dwoje', pytania: [16, 17, 18, 67], svg: ['warstwy', {
      title: 'Pokój z dwojgiem drzwi',
      alt: 'Panel administratora.',
      rows: [{ name: '404 na brzegu', desc: 'z internetu nie wejdziesz', tag: 'osłona', tone: 'host' }, { name: 'z sieci brzegu', desc: 'wprost do panelu', tag: 'otwarte', tone: 'no' }, { name: 'token w panelu', desc: 'każdą drogą to samo pytanie', tag: 'naprawa', tone: 'ok' }],
      note: 'Zadaj to samo pytanie z każdej strefy.' }] },
    { plik: 'c2', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Do kogo dzwoni aplikacja?',
      alt: 'Port 4443.',
      steps: [{ code: 'aplikacja', lines: ['dzwoni', 'na zewnątrz'], tone: 'no' }, { code: 'proces', lines: ['który', 'i jak często?'], tone: 'host' }, { code: 'reguła', lines: ['tylko', 'do bazy'], tone: 'ok' }, { code: 'licznik', lines: ['ile razy', 'próbowano'], tone: 'net' }],
      note: 'Zablokowanie jednego adresu starczy do następnego.' }] },
    { plik: 'raport', pytania: [25, 26, 27, 72, 91, 92], svg: ['warstwy', {
      title: 'Co wolno właścicielowi?',
      alt: '„Usuńcie to z raportu”.',
      rows: [{ name: 'wymazać', desc: 'ryzyko i tak zostaje', tag: 'nie', tone: 'no' }, { name: 'przyjąć', desc: 'podpis, powód, data', tag: 'tak', tone: 'ok' }, { name: 'naprawić', desc: 'często poniżej 1000 zł', tag: 'najlepiej', tone: 'ok' }],
      note: 'Pokaż mu, ile kosztuje tańsza ochrona.' }] },
    { plik: 'klucz', pytania: [28, 29, 30, 69], svg: ['warstwy', {
      title: 'Czy wystarczy zamknąć drzwi?',
      alt: 'Hasło leżało na widoku 2 lata.',
      rows: [{ name: 'luka zamknięta', desc: 'nikt nowy nie pobierze', tag: 'połowa', tone: 'host' }, { name: 'hasło bez zmian', desc: 'kto miał, ten ma', tag: 'dalej działa', tone: 'no' }, { name: 'hasło nowe', desc: 'stare odrzucone', tag: 'koniec', tone: 'ok' }],
      note: 'Potem zajrzyj do logów.' }] },
    { plik: 'incydent', pytania: [31, 32, 33, 70, 74, 93, 94], svg: ['przeplyw', {
      title: '„Można było” czy „ktoś to zrobił”?',
      alt: 'GET app.env, kod 200.',
      steps: [{ code: '8 listopada', lines: ['ktoś pobrał', 'plik'], tone: 'no' }, { code: 'baza', lines: ['kto się', 'logował?'], tone: 'host' }, { code: 'brak logów', lines: ['nie można', 'wykluczyć'], tone: 'no' }, { code: '72 godziny', lines: ['ocena', 'naruszenia'], tone: 'net' }],
      note: 'Dzisiejsza łatka nie zmienia listopada.' }] },
    { plik: 'odbiorcy', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kto co chce wiedzieć?',
      alt: 'Jeden przegląd, trzy teksty.',
      rows: [{ name: 'dyrekcja', desc: 'skutek, stan, niewiadome, decyzja', tag: 'pół strony', tone: 'ok' }, { name: 'administrator', desc: 'reguły i kolejność', tag: 'szczegóły', tone: 'net' }, { name: 'programista', desc: 'token, konto, sekrety', tag: 'szczegóły', tone: 'net' }],
      note: '60 stron konfiguracji to brak odpowiedzi.' }] },
    { plik: 'droga', pytania: [37, 38, 39, 77, 82, 85], svg: ['warstwy', {
      title: 'Od czego zacząć?',
      alt: 'Droga do kart pacjentów.',
      rows: [{ name: 'alias i otwarta baza', desc: 'hasło, a potem wejście', tag: 'dziś', tone: 'no' }, { name: 'panel i X-User', desc: 'jedno żądanie', tag: 'dziś', tone: 'no' }, { name: 'wersja w nagłówku', desc: 'nikogo nie wpuści', tag: 'potem', tone: 'ok' }],
      note: 'Narysuj drogę, a kolejność sama się ułoży.' }] },
    { plik: 'root', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Ile daje ta sama luka?',
      alt: 'Dziura w bibliotece.',
      rows: [{ name: 'UID 0', desc: 'wszystko w systemie', tag: 'cały dom', tone: 'no' }, { name: 'UID 65534', desc: 'tylko pliki aplikacji', tag: 'jeden pokój', tone: 'ok' }],
      note: 'Sprawdź w /proc/PID/status, a nie w konfiguracji.' }] },
    { plik: 'limit', pytania: [43, 44, 45, 68], svg: ['warstwy', {
      title: 'Ile z 40 żądań przejdzie?',
      alt: 'Wszystkie w jednej chwili.',
      rows: [{ name: 'bez limitu', desc: 'każde', tag: '40', tone: 'no' }, { name: '5 na sekundę, burst 10', desc: '1 i 10 zapasu', tag: '11', tone: 'ok' }],
      note: 'Pozostałe 29 dostaje 429.' }] },
    { plik: 'http', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Logowanie z hotelu',
      alt: 'Port 80.',
      steps: [{ code: 'http://', lines: ['hasło', 'otwarcie'], tone: 'no' }, { code: '301', lines: ['idź', 'na https'], tone: 'host' }, { code: 'HSTS', lines: ['przeglądarka', 'pamięta'], tone: 'ok' }, { code: 'potem', lines: ['od razu', 'https'], tone: 'ok' }],
      note: 'Certyfikat był, tylko nikt nie kazał go użyć.' }] },
    { plik: 'kierunek', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto zaczął rozmowę?',
      alt: 'Aplikacja i baza.',
      rows: [{ name: 'aplikacja do bazy', desc: 'pytanie', tag: 'zwykła praca', tone: 'ok' }, { name: 'baza do aplikacji', desc: 'SSH na port 22', tag: 'po co?', tone: 'no' }],
      note: 'Baza odpowiada, ale nigdy nie dzwoni pierwsza.' }] },
    { plik: 'dryf', pytania: [52, 53, 54, 80], svg: ['przeplyw', {
      title: 'Jak „na chwilę” trwa miesiąc',
      alt: 'Reguła z czasu awarii.',
      steps: [{ code: 'raport', lines: ['SSH', 'zamknięte'], tone: 'ok' }, { code: 'awaria', lines: ['reguła', 'na chwilę'], tone: 'host' }, { code: 'miesiąc', lines: ['dalej', 'otwarte'], tone: 'no' }, { code: 'test co noc', lines: ['alarm', 'rano'], tone: 'ok' }],
      note: 'Wyjątek ma mieć datę i sam znikać.' }] },
    { plik: 'wniosek', pytania: [55, 56, 57, 79], svg: ['warstwy', {
      title: 'Co wolno napisać na końcu?',
      alt: 'Zbadano 12 rzeczy.',
      rows: [{ name: '„system bezpieczny”', desc: 'a trzynasta?', tag: 'za dużo', tone: 'no' }, { name: '„12 zamkniętych”', desc: 'i lista tego, czego nie badano', tag: 'uczciwie', tone: 'ok' }],
      note: 'Lista niezbadanych jest tak samo ważna.' }] },
    { plik: 'etapy', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Która zmiana zepsuła rejestrację?',
      alt: 'Dziesięć naraz.',
      steps: [{ code: 'zmiana 1', lines: ['test', '5/5'], tone: 'ok' }, { code: 'zmiana 2', lines: ['test', '5/5'], tone: 'ok' }, { code: 'zmiana 3', lines: ['test', '4/5'], tone: 'no' }, { code: 'cofnij 3', lines: ['i już', 'wiadomo'], tone: 'ok' }],
      note: 'Wszystko naraz: nie wiadomo, od czego zacząć.' }] },
    { plik: 'stride', pytania: [76, 89, 90], svg: ['warstwy', {
      title: 'Sześć pytań do jednego połączenia',
      alt: 'STRIDE, brzeg i aplikacja.',
      rows: [{ name: 'Spoofing', desc: 'ktoś udaje brzeg', tag: 'mTLS, podpis', tone: 'no' }, { name: 'Tampering', desc: 'ktoś zmienia treść', tag: 'TLS', tone: 'no' }, { name: 'Repudiation', desc: '„to nie ja”', tag: 'dziennik', tone: 'host' }, { name: 'I, D, E', desc: 'wyciek, zalew, awans', tag: 'limity, role', tone: 'net' }],
      note: 'To lista pytań, a nie wyników.' }] },
    { plik: 'dni', pytania: [86, 97, 98], svg: ['warstwy', {
      title: 'Ile to potrwa?',
      alt: '12 ustaleń.',
      rows: [{ name: 'strefy', desc: '2 dni, zamyka 6', tag: '3 na dzień', tone: 'ok' }, { name: 'token', desc: '3 dni, zamyka 2', tag: '0,67 na dzień', tone: 'host' }, { name: 'cztery drobne', desc: '4 × 0,5 = 2 dni, zamyka 4', tag: '2 na dzień', tone: 'net' }],
      note: 'Razem 7 dni. Token jest wolny, ale chroni dane, więc dziś 404.' }] },
    { plik: 'adr', pytania: [75, 95, 96], svg: ['warstwy', {
      title: 'Dlaczego baza nie ma internetu?',
      alt: 'ADR, zapis decyzji.',
      rows: [{ name: 'zysk', desc: 'danych nie da się wynieść', tag: 'po co', tone: 'ok' }, { name: 'koszt', desc: 'łatki trzeba przywieźć', tag: 'ile kosztuje', tone: 'host' }, { name: 'kopie', desc: 'zabiera je serwer kopii', tag: 'jak działa', tone: 'net' }],
      note: 'Za rok nikt nie zapyta, kto to wymyślił.' }] },
    { plik: 'zgoda', pytania: [99, 100], svg: ['warstwy', {
      title: 'Co wolno sprawdzać?',
      alt: 'Własny projekt w domu.',
      rows: [{ name: 'własny komputer', desc: 'dane zmyślone', tag: 'wolno', tone: 'ok' }, { name: 'cudzy, ze zgodą', desc: 'na piśmie, z zakresem', tag: 'wolno', tone: 'ok' }, { name: 'cudzy, bez zgody', desc: 'wygląda jak atak', tag: 'nie wolno', tone: 'no' }],
      note: '8 ryzyk i 4 funkcje, bo wyłączony też jest „bezpieczny”.' }] },
  ],
};
