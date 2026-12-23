module.exports = {
  '01': [
    { plik: 'nazwy', pytania: [1, 2, 3, 43, 44, 45, 63, 64, 81, 82, 88, 99], svg: ['warstwy', {
      title: 'Kto zna nazwę db?',
      alt: 'Zależy od sieci kontenera.',
      rows: [{ name: 'domyślny most', desc: 'pyta DNS hosta', tag: 'nie zna', tone: 'no' }, { name: 'sieć użytkownika', desc: 'pyta 127.0.0.11', tag: 'zna', tone: 'ok' }, { name: 'host', desc: 'pyta DNS hosta', tag: 'nie zna', tone: 'no' }, { name: 'none', desc: 'nie ma sieci', tag: 'brak', tone: 'brak' }],
      note: 'Nazwy kontenerów zna tylko DNS Dockera.' }] },
    { plik: 'izolacja', pytania: [4, 5, 6, 55, 56, 57, 66, 85, 86], svg: ['warstwy', {
      title: 'Co wpuści sieć B?',
      alt: 'Kontener z sieci A, Docker 29.',
      rows: [{ name: 'port bez -p', desc: 'po IP kontenera', tag: 'timeout', tone: 'ok' }, { name: 'port z -p', desc: 'po IP kontenera', tag: 'wchodzi', tone: 'no' }, { name: '-p 127.0.0.1', desc: 'przez adres hosta', tag: 'refused', tone: 'ok' }, { name: '-p 127.0.0.1', desc: 'po IP kontenera', tag: 'wchodzi', tone: 'no' }, { name: 'network connect', desc: 'po nazwie', tag: 'wchodzi', tone: 'host' }],
      note: 'Zmierzone. Nie publikuj, jeśli nie musisz.' }] },
    { plik: 'porty', pytania: [7, 8, 9, 10, 11, 12, 68], svg: ['warstwy', {
      title: 'Do kogo należy port 8080?',
      alt: 'Dwie takie same aplikacje.',
      rows: [{ name: 'host, pierwsza', desc: 'port hosta 8080', tag: 'działa', tone: 'ok' }, { name: 'host, druga', desc: 'port hosta 8080', tag: 'zajęty', tone: 'no' }, { name: 'bridge, pierwsza', desc: '-p 8080:8080', tag: 'działa', tone: 'ok' }, { name: 'bridge, druga', desc: '-p 8081:8080', tag: 'działa', tone: 'ok' }],
      note: 'W trybie host -p jest pomijane.' }] },
    { plik: 'vpn', pytania: [13, 14, 15, 74, 91, 92], svg: ['warstwy', {
      title: 'Która trasa wygra?',
      alt: 'Cel: 172.20.5.5 w firmie.',
      rows: [{ name: '172.16.0.0/12', desc: 'VPN', tag: 'przegrywa', tone: 'brak' }, { name: '172.20.0.0/16', desc: 'most Dockera', tag: 'wygrywa', tone: 'no' }, { name: 'po zmianie puli', desc: 'Docker używa 10.200.x', tag: 'VPN', tone: 'ok' }],
      note: 'Dokładniejsza trasa zawsze wygrywa.' }] },
    { plik: 'mac', pytania: [16, 17, 18, 22, 23, 24, 70, 71], svg: ['warstwy', {
      title: 'Ile adresów MAC widzi switch?',
      alt: 'Laptop i dwa kontenery.',
      rows: [{ name: 'macvlan', desc: 'laptop + 2 kontenery', tag: '3 MAC', tone: 'no' }, { name: 'ipvlan', desc: 'wszyscy ten sam', tag: '1 MAC', tone: 'ok' }, { name: 'bridge', desc: 'schowane za NAT', tag: '1 MAC', tone: 'ok' }],
      note: 'Wi-Fi i port security nie lubią obcych MAC.' }] },
    { plik: 'macvlan', pytania: [19, 20, 21, 80], svg: ['warstwy', {
      title: 'Kto dosięgnie kontenera macvlan?',
      alt: 'Adres 192.168.1.50.',
      rows: [{ name: 'inny komputer w LAN', desc: 'przez switch', tag: 'działa', tone: 'ok' }, { name: 'drugi kontener macvlan', desc: 'tryb bridge', tag: 'działa', tone: 'ok' }, { name: 'host', desc: 'ta sama karta', tag: 'nie działa', tone: 'no' }, { name: 'host z macvlan', desc: 'własny podinterfejs', tag: 'działa', tone: 'ok' }],
      note: 'Test z hosta nic nie mówi o usłudze.' }] },
    { plik: 'overlay', pytania: [25, 26, 27, 72], svg: ['przeplyw', {
      title: 'Droga między węzłami',
      alt: 'Overlay w Swarm.',
      steps: [{ code: 'kontener A', lines: ['wysyła', 'ramkę'], tone: 'net' }, { code: 'węzeł 1', lines: ['pakuje', 'w UDP 4789'], tone: 'ok' }, { code: 'zapora', lines: ['blokuje', 'UDP 4789?'], tone: 'no' }, { code: 'węzeł 2', lines: ['rozpakowuje', 'dla B'], tone: 'ok' }],
      note: 'Na jednym węźle zapory po drodze nie ma.' }] },
    { plik: 'mtu', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Czy paczka się zmieści?',
      alt: 'VXLAN dokłada 50 bajtów.',
      rows: [{ name: 'kontener 1500', desc: '1550 na łączu 1500', tag: 'za duża', tone: 'no' }, { name: 'kontener 1450', desc: '1500 na łączu 1500', tag: 'mieści się', tone: 'ok' }, { name: 'kontener 1450', desc: '1500 na łączu 1400', tag: 'za duża', tone: 'no' }],
      note: 'Ustaw o 50 mniej, niż ma łącze.' }] },
    { plik: 'wyjscie', pytania: [31, 32, 33, 34, 35, 36, 69], svg: ['warstwy', {
      title: 'Kto wyjdzie do Internetu?',
      alt: 'Trzy sieci.',
      rows: [{ name: 'zwykła bridge', desc: 'eth0 i MASQUERADE', tag: 'wyjdzie', tone: 'ok' }, { name: 'internal: true', desc: 'eth0 bez wyjścia', tag: 'nie wyjdzie', tone: 'no' }, { name: 'none', desc: 'tylko lo', tag: 'nie wyjdzie', tone: 'no' }],
      note: 'docker inspect pokaże, którą masz.' }] },
    { plik: 'nat', pytania: [37, 38, 39, 73, 77, 78, 79, 83, 84], svg: ['przeplyw', {
      title: 'Jaki adres zobaczy partner?',
      alt: 'Ten sam ping w dwóch miejscach.',
      steps: [{ code: 'kontener', lines: ['172.17.0.2', 'nadawca'], tone: 'ok' }, { code: 'docker0', lines: ['172.17.0.2', 'bez zmian'], tone: 'net' }, { code: 'MASQUERADE', lines: ['podmiana', 'przy wyjściu'], tone: 'host' }, { code: 'eth0', lines: ['192.168.65.3', 'nadawca'], tone: 'no' }],
      note: 'Partner nigdy nie widzi adresu kontenera.' }] },
    { plik: 'vm', pytania: [40, 41, 42, 75], svg: ['warstwy', {
      title: 'Gdzie jest „host”?',
      alt: 'Docker Desktop na Windows.',
      rows: [{ name: 'Windows', desc: 'przeglądarka', tag: 'localhost', tone: 'net' }, { name: 'maszyna wirtualna', desc: 'tu działa Docker', tag: '„host”', tone: 'host' }, { name: '-p 8080:8080', desc: 'łączy oba', tag: 'działa', tone: 'ok' }],
      note: 'Dlatego --network host bywa niewidoczny.' }] },
    { plik: 'testy', pytania: [46, 47, 48, 97, 98], svg: ['warstwy', {
      title: 'Która baza odpowie?',
      alt: 'Dwa testy, nazwa db.',
      rows: [{ name: 'wspólna sieć', desc: '172.19.0.2 i 172.19.0.3', tag: 'losowo', tone: 'no' }, { name: 'sieć testu 1', desc: 'jedno db', tag: 'swoja', tone: 'ok' }, { name: 'sieć testu 2', desc: 'jedno db', tag: 'swoja', tone: 'ok' }],
      note: 'DNS podał oba adresy, bez błędu.' }] },
    { plik: 'cache', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto pamięta stary adres?',
      alt: 'Baza dostała nowe IP.',
      rows: [{ name: 'DNS Dockera', desc: 'od razu', tag: 'nowy', tone: 'ok' }, { name: 'Java', desc: 'do 30 s domyślnie', tag: 'stary', tone: 'no' }, { name: 'pula', desc: 'do końca połączenia', tag: 'stary', tone: 'no' }],
      note: 'Skróć pamięć Javy i życie połączeń.' }] },
    { plik: 'mosty', pytania: [52, 53, 54, 61, 62, 95, 96], svg: ['warstwy', {
      title: 'Co to za interfejs?',
      alt: 'Lista z ip link.',
      rows: [{ name: 'docker0', desc: 'domyślny most', tag: 'jeden', tone: 'ok' }, { name: 'br-018508c8e06c', desc: 'most jednej sieci', tag: 'brama', tone: 'net' }, { name: 'veth0106e07', desc: 'kabel kontenera', tag: 'jeden', tone: 'host' }],
      note: 'Numer po br- to początek ID sieci.' }] },
    { plik: 'widok', pytania: [58, 59, 60, 67, 87, 89, 90], svg: ['warstwy', {
      title: 'Co widzi kontener?',
      alt: 'Wynik ip link.',
      rows: [{ name: 'bridge', desc: 'lo i eth0', tag: 'siebie', tone: 'ok' }, { name: 'host', desc: 'lo, eth0, docker0, 10 mostów', tag: 'wszystko', tone: 'no' }, { name: 'none', desc: 'lo', tag: 'nic', tone: 'brak' }],
      note: 'Agent potrzebuje host, zwykła aplikacja nie.' }] },
    { plik: 'polecenia', pytania: [65, 76], svg: ['warstwy', {
      title: 'Dwa sposoby na sieć',
      alt: 'Przy starcie i później.',
      rows: [{ name: '--network-alias', desc: 'druga nazwa w DNS', tag: 'przy starcie', tone: 'ok' }, { name: 'network connect', desc: 'druga karta sieciowa', tag: 'w trakcie', tone: 'ok' }],
      note: 'Żaden z nich nie otwiera portu na hoście.' }] },
    { plik: 'lan', pytania: [93, 94], svg: ['warstwy', {
      title: 'Sieć macvlan w biurze',
      alt: 'Adres 192.168.1.50.',
      rows: [{ name: '-o parent=eth0', desc: 'karta fizyczna', tag: 'którędy', tone: 'net' }, { name: '--ip 192.168.1.50', desc: 'stały adres', tag: 'kto', tone: 'ok' }, { name: 'DHCP bez .50', desc: 'nikt inny go nie dostanie', tag: 'bez konfliktu', tone: 'host' }],
      note: 'Zapomniane DHCP: dwa urządzenia, jeden adres.' }] },
  ],
  '02': [
    { plik: 'bind', pytania: [1, 2, 3, 25, 26, 27, 63, 73, 76, 81, 82], svg: ['warstwy', {
      title: 'Dlaczego połączenie od razu się zamyka?',
      alt: 'Opublikowany port, dwie konfiguracje bazy.',
      rows: [{ name: 'słucha na 127.0.0.1', desc: 'ruch wchodzi przez eth0', tag: 'nikt nie odbiera', tone: 'no' }, { name: 'słucha na 0.0.0.0', desc: 'ruch wchodzi przez eth0', tag: 'odpowiada', tone: 'ok' }],
      note: '-p prowadzi na kartę kontenera, a nie na jego localhost.' }] },
    { plik: 'localhost', pytania: [4, 5, 6, 64, 77, 83, 85], svg: ['warstwy', {
      title: 'Kto to jest localhost?',
      alt: 'Zależy, kto pyta.',
      rows: [{ name: 'host', desc: 'localhost = host', tag: 'port z -p', tone: 'ok' }, { name: 'kontener app', desc: 'localhost = app', tag: 'brak bazy', tone: 'no' }, { name: 'kontener app', desc: 'db = kontener bazy', tag: 'odpowiada', tone: 'ok' }],
      note: 'W laboratorium: localhost odmowa, db odpowiedź.' }] },
    { plik: 'dohosta', pytania: [7, 8, 9, 55, 56, 57, 65], svg: ['warstwy', {
      title: 'Z kontenera do hosta',
      alt: 'Usługa na hoście słucha na 127.0.0.1.',
      rows: [{ name: 'Docker Desktop', desc: 'host.docker.internal', tag: 'działa', tone: 'ok' }, { name: 'Docker Desktop', desc: '172.17.0.1', tag: 'refused', tone: 'no' }, { name: 'serwer Linux', desc: 'adres mostu', tag: 'refused', tone: 'no' }, { name: 'Linux, bind na moście', desc: 'adres mostu', tag: 'działa', tone: 'ok' }],
      note: 'Dwa pierwsze wiersze zmierzone na Windows.' }] },
    { plik: 'otwarte', pytania: [10, 11, 12, 34, 35, 36, 61, 62, 78, 87, 88], svg: ['warstwy', {
      title: 'Kto wejdzie do bazy?',
      alt: 'Laptop w hotelowym Wi-Fi.',
      rows: [{ name: '-p 5432:5432', desc: 'IPv4 i IPv6, wszystkie karty', tag: 'cały hotel', tone: 'no' }, { name: '-p 127.0.0.1:5432:5432', desc: 'tylko ten komputer', tag: 'Ty', tone: 'ok' }, { name: 'bez -p', desc: 'tylko sieć Dockera', tag: 'kontenery', tone: 'ok' }],
      note: 'docker port pokaże 0.0.0.0 i [::].' }] },
    { plik: 'ufw', pytania: [13, 14, 15, 70, 71, 89, 90], svg: ['przeplyw', {
      title: 'Dlaczego ufw nie widzi pakietu?',
      alt: 'ufw deny 5432',
      steps: [{ code: 'pakiet', lines: ['cel: host', 'port 5432'], tone: 'net' }, { code: 'DNAT', lines: ['nowy cel:', 'kontener'], tone: 'host' }, { code: 'FORWARD', lines: ['DOCKER-USER', 'tu filtruj'], tone: 'ok' }, { code: 'INPUT', lines: ['tu czeka', 'ufw'], tone: 'brak' }],
      note: 'Pakiet do kontenera nigdy nie trafia do INPUT.' }] },
    { plik: 'linux', pytania: [16, 17, 18, 66, 84], svg: ['warstwy', {
      title: 'Kto zna host.docker.internal?',
      alt: 'Ten sam obraz, dwa miejsca.',
      rows: [{ name: 'laptop, Desktop', desc: 'nazwa jest od razu', tag: 'działa', tone: 'ok' }, { name: 'CI na Linuksie', desc: 'nazwy nie ma', tag: 'UnknownHost', tone: 'no' }, { name: 'CI z --add-host', desc: 'host-gateway', tag: 'działa', tone: 'ok' }],
      note: 'W Compose to samo robi extra_hosts.' }] },
    { plik: 'drzwi', pytania: [19, 20, 21, 39, 58, 59, 60, 67, 68, 80, 86], svg: ['warstwy', {
      title: 'Która liczba dla kogo?',
      alt: 'ports: 15432:5432',
      rows: [{ name: 'z hosta', desc: 'localhost:15432', tag: 'lewa', tone: 'ok' }, { name: 'z kontenera', desc: 'db:5432', tag: 'prawa', tone: 'ok' }, { name: 'z kontenera', desc: 'db:15432', tag: 'refused', tone: 'no' }],
      note: 'Między kontenerami ports nie jest potrzebne.' }] },
    { plik: 'expose', pytania: [22, 23, 24, 69, 72], svg: ['warstwy', {
      title: 'Co otwiera port?',
      alt: 'docker port pokaże wynik.',
      rows: [{ name: 'EXPOSE 8080', desc: 'notatka w obrazie', tag: 'nic', tone: 'no' }, { name: '-p 8080:8080', desc: 'port 8080', tag: 'otwarty', tone: 'ok' }, { name: '-P', desc: 'losowy port z EXPOSE', tag: 'otwarty', tone: 'host' }],
      note: 'Pusty docker port: nic nie opublikowano.' }] },
    { plik: 'redis', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Jak otworzyć Redis bezpiecznie?',
      alt: 'Aplikacja w innym kontenerze.',
      rows: [{ name: 'bind 127.0.0.1', desc: 'aplikacja nie wejdzie', tag: 'za ciasno', tone: 'no' }, { name: '0.0.0.0, bez hasła, -p', desc: 'każdy wejdzie', tag: 'za szeroko', tone: 'no' }, { name: '0.0.0.0, hasło, bez -p', desc: 'tylko sieć Dockera', tag: 'dobrze', tone: 'ok' }],
      note: 'redis-cli w środku działa w każdym wariancie.' }] },
    { plik: 'hba', pytania: [31, 32, 33, 75, 91, 92], svg: ['warstwy', {
      title: 'Sieć czy lista gości?',
      alt: 'Co widzi aplikacja.',
      rows: [{ name: 'Connection refused', desc: 'nikt nie odebrał', tag: 'sieć', tone: 'host' }, { name: 'timeout', desc: 'cisza', tag: 'sieć', tone: 'no' }, { name: 'FATAL: no pg_hba…', desc: 'odpowiedziała baza', tag: 'pg_hba.conf', tone: 'ok' }],
      note: 'Tekst od bazy dowodzi, że sieć działa.' }] },
    { plik: 'zajety', pytania: [37, 38, 40, 41, 42, 97], svg: ['warstwy', {
      title: 'Czyj jest port 5432?',
      alt: 'Dwa zespoły, jeden serwer.',
      rows: [{ name: 'zespół A', desc: 'host 5432, kontener 5432', tag: 'działa', tone: 'ok' }, { name: 'zespół B', desc: 'host 5432, kontener 5432', tag: 'zajęty', tone: 'no' }, { name: 'zespół B', desc: 'host 25432, kontener 5432', tag: 'działa', tone: 'ok' }],
      note: 'Konflikt dotyczy tylko lewej liczby.' }] },
    { plik: 'losowy', pytania: [43, 44, 45, 94], svg: ['warstwy', {
      title: 'Pod który port trafi test?',
      alt: 'Testcontainers wylosował 49213.',
      rows: [{ name: 'localhost:5432', desc: 'lokalna baza albo nic', tag: 'groźne', tone: 'no' }, { name: 'getMappedPort', desc: '49213', tag: 'dobra baza', tone: 'ok' }, { name: 'getJdbcUrl', desc: 'cały adres', tag: 'dobra baza', tone: 'ok' }],
      note: 'Numer zmienia się przy każdym uruchomieniu.' }] },
    { plik: 'vpn', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Kto zepsuł drogę do hosta?',
      alt: 'Ten sam test z kontenera.',
      rows: [{ name: 'VPN wyłączony', desc: 'host odpowiada', tag: 'działa', tone: 'ok' }, { name: 'VPN włączony', desc: 'ruch idzie do firmy', tag: 'nie działa', tone: 'no' }, { name: 'split tunnel', desc: 'lokalne zostaje lokalne', tag: 'działa', tone: 'ok' }],
      note: 'Zmienia się tylko VPN, więc to on.' }] },
    { plik: 'health', pytania: [49, 50, 51, 95, 96], svg: ['warstwy', {
      title: 'Zielony, a nie działa',
      alt: 'Usługa słucha na 127.0.0.1.',
      rows: [{ name: 'healthcheck', desc: 'pyta od środka', tag: 'zielony', tone: 'ok' }, { name: 'klient', desc: 'puka z zewnątrz', tag: 'reset', tone: 'no' }],
      note: 'Test musi iść tą samą drogą co klient.' }] },
    { plik: 'biuro', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kto ma mieć dostęp?',
      alt: 'Adres przed portem.',
      rows: [{ name: '127.0.0.1', desc: 'ten komputer', tag: 'za ciasno', tone: 'no' }, { name: '192.168.1.10', desc: 'sieć biurowa', tag: 'dobrze', tone: 'ok' }, { name: '0.0.0.0', desc: 'wszystkie sieci', tag: 'za szeroko', tone: 'no' }],
      note: 'Do tego zapora dla wybranych adresów.' }] },
    { plik: 'ssl', pytania: [74, 99, 100], svg: ['warstwy', {
      title: 'Co znaczy 0000000804d2162f?',
      alt: 'Pierwsza wiadomość do PostgreSQL.',
      rows: [{ name: '00000008', desc: 'długość', tag: '8 bajtów', tone: 'net' }, { name: '04d2162f', desc: 'kod SSLRequest', tag: 'umiesz TLS?', tone: 'net' }, { name: 'S albo N', desc: 'odpowiedź bazy', tag: 'tak, nie', tone: 'ok' }],
      note: 'docker-proxy nie umie odpowiedzieć literą.' }] },
    { plik: 'skad', pytania: [79, 93], svg: ['warstwy', {
      title: 'Jaki adres wpisać?',
      alt: 'SPRING_DATASOURCE_URL',
      rows: [{ name: 'IDE na hoście', desc: 'localhost:15432', tag: 'port hosta', tone: 'ok' }, { name: 'aplikacja w Compose', desc: 'db:5432', tag: 'nazwa usługi', tone: 'ok' }, { name: 'kontener do hosta', desc: 'host.docker.internal:5432', tag: 'nazwa hosta', tone: 'ok' }],
      note: 'Najpierw zapytaj: skąd się łączę?' }] },
    { plik: 'tunel', pytania: [98], svg: ['przeplyw', {
      title: 'Dostęp z IDE bez otwierania bazy',
      alt: 'Tunel SSH.',
      steps: [{ code: 'IDE', lines: ['localhost', '15432'], tone: 'ok' }, { code: 'SSH', lines: ['szyfrowany', 'tunel'], tone: 'net' }, { code: 'serwer', lines: ['127.0.0.1', '15432'], tone: 'ok' }, { code: 'baza', lines: ['kontener', '5432'], tone: 'ok' }],
      note: 'Z sieci widać tylko port SSH.' }] },
  ],
  '03': [
    { plik: 'macierz', pytania: [1, 2, 3, 65, 75, 76, 81, 82, 89], svg: ['warstwy', {
      title: 'Kto dojdzie do bazy?',
      alt: 'Laboratorium: trzy sieci.',
      rows: [{ name: 'proxy do api', desc: 'wspólna frontend', tag: 'OK', tone: 'ok' }, { name: 'proxy do db', desc: 'brak wspólnej sieci', tag: 'nie zna nazwy', tone: 'no' }, { name: 'api do db', desc: 'wspólna backend', tag: 'OK', tone: 'ok' }, { name: 'backup do db', desc: 'wspólna dbonly', tag: 'OK', tone: 'ok' }, { name: 'backup do api', desc: 'brak wspólnej sieci', tag: 'nie zna nazwy', tone: 'no' }],
      note: 'Bez wspólnej sieci nie ma nawet nazwy.' }] },
    { plik: 'alias', pytania: [4, 5, 6, 63, 83, 84], svg: ['warstwy', {
      title: 'Gdzie działa alias postgres?',
      alt: 'Wpisany tylko w backend.',
      rows: [{ name: 'api w backend', desc: 'postgres', tag: '10.231.2.3', tone: 'ok' }, { name: 'backup w dbonly', desc: 'postgres', tag: 'brak', tone: 'no' }, { name: 'backup w dbonly', desc: 'db', tag: '10.231.3.3', tone: 'ok' }],
      note: 'Nazwa usługi działa wszędzie, alias tylko u siebie.' }] },
    { plik: 'internal', pytania: [7, 8, 9, 10, 11, 12, 64, 77, 79, 85, 86], svg: ['warstwy', {
      title: 'Kto wyjdzie na świat?',
      alt: 'Wynik ip route.',
      rows: [{ name: 'api: frontend, backend', desc: 'jest default', tag: 'wyjdzie', tone: 'ok' }, { name: 'db: backend, dbonly', desc: 'brak default', tag: 'unreachable', tone: 'no' }, { name: 'db: nazwa z Internetu', desc: 'DNS nie pyta dalej', tag: 'brak nazwy', tone: 'no' }],
      note: 'Zmierzone w Dockerze 29.' }] },
    { plik: 'pool', pytania: [13, 14, 15, 91, 92], svg: ['warstwy', {
      title: 'Czyje są te adresy?',
      alt: 'Dwa projekty, jeden host.',
      rows: [{ name: 'projekt A', desc: '10.231.1.0/24', tag: 'działa', tone: 'ok' }, { name: 'projekt B', desc: '10.231.1.0/24', tag: 'Pool overlaps', tone: 'no' }, { name: 'projekt B', desc: '10.231.2.0/24', tag: 'działa', tone: 'ok' }],
      note: 'default-address-pools rozda wolne kawałki samo.' }] },
    { plik: 'vpn', pytania: [16, 17, 18, 66], svg: ['warstwy', {
      title: 'Dokąd pojedzie ruch do firmy?',
      alt: 'Cel: 172.20.5.5.',
      rows: [{ name: 'Compose wziął 172.20.x', desc: 'most br-', tag: 'do kontenerów', tone: 'no' }, { name: 'własna 10.231.1.0/24', desc: 'VPN', tag: 'do firmy', tone: 'ok' }],
      note: 'ip route get pokaże to w jednej linii.' }] },
    { plik: 'ports', pytania: [19, 20, 21, 70], svg: ['warstwy', {
      title: 'Czy ten port się otworzy?',
      alt: 'ports: 18096:8000',
      rows: [{ name: 'tylko internal', desc: 'docker port: pusto', tag: 'odmowa', tone: 'no' }, { name: 'zwykła sieć', desc: 'docker port: 18096', tag: 'działa', tone: 'ok' }, { name: 'host do kontenera', desc: 'po IP, sieć internal', tag: 'działa', tone: 'host' }],
      note: 'internal chroni przed światem, a nie przed hostem.' }] },
    { plik: 'projekty', pytania: [22, 23, 24, 61, 67, 74], svg: ['warstwy', {
      title: 'Jak połączyć dwa projekty?',
      alt: 'Sieć: projekt_nazwa.',
      rows: [{ name: 'a_default', desc: 'tylko projekt A', tag: 'osobno', tone: 'no' }, { name: 'b_default', desc: 'tylko projekt B', tag: 'osobno', tone: 'no' }, { name: 'edge, external', desc: 'proxy i aplikacje', tag: 'razem', tone: 'ok' }],
      note: 'Sieć external tworzysz ręcznie, jeden raz.' }] },
    { plik: 'pghba', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Kogo wpuści pg_hba?',
      alt: 'API po kolejnym up.',
      rows: [{ name: 'reguła 10.231.2.4/32', desc: 'API ma teraz .7', tag: 'odrzucone', tone: 'no' }, { name: 'reguła 10.231.2.0/24', desc: 'cała podsieć', tag: 'wpuszczone', tone: 'ok' }],
      note: 'Podsieć jest stała, adres kontenera nie.' }] },
    { plik: 'repliki', pytania: [28, 29, 30, 68, 97, 98], svg: ['warstwy', {
      title: 'Do kogo trafi żądanie?',
      alt: 'Trzy kopie api.',
      rows: [{ name: 'DNS', desc: 'podaje 3 adresy', tag: 'także chory', tone: 'no' }, { name: 'proxy ze sprawdzaniem', desc: 'omija chory', tag: '2 zdrowe', tone: 'ok' }],
      note: 'DNS nie wie, kto jest gotowy.' }] },
    { plik: 'nazwa', pytania: [31, 32, 33, 43, 44, 45, 62], svg: ['warstwy', {
      title: 'Jaką nazwę wpisać?',
      alt: 'Usługa db w projekcie sklep.',
      rows: [{ name: 'sklep-db-1', desc: 'zmieni się z projektem', tag: 'kruche', tone: 'no' }, { name: 'links: db:baza', desc: 'stary sposób', tag: 'zbędne', tone: 'no' }, { name: 'db', desc: 'nazwa usługi', tag: 'stałe', tone: 'ok' }, { name: 'postgres', desc: 'alias w tej sieci', tag: 'stałe', tone: 'ok' }],
      note: 'Numer na końcu zdradza nazwę kontenera.' }] },
    { plik: 'dns', pytania: [34, 35, 36, 55, 56, 57, 73, 95, 96], svg: ['warstwy', {
      title: 'Kto zna nazwę db?',
      alt: 'Trzy miejsca, jedno pytanie.',
      rows: [{ name: 'usługa w Compose', desc: 'pyta 127.0.0.11', tag: 'zna', tone: 'ok' }, { name: 'network_mode: host', desc: 'pyta DNS komputera', tag: 'nie zna', tone: 'no' }, { name: 'IDE na komputerze', desc: 'pyta DNS komputera', tag: 'nie zna', tone: 'no' }, { name: 'IDE', desc: 'localhost i port', tag: 'działa', tone: 'ok' }],
      note: 'Poza Compose używaj portu, a nie nazwy.' }] },
    { plik: 'test', pytania: [37, 38, 39, 93, 94], svg: ['warstwy', {
      title: 'Który wynik jest groźny?',
      alt: 'Test izolacji w CI.',
      rows: [{ name: 'proxy do api', desc: 'miało działać: OK', tag: 'dobrze', tone: 'ok' }, { name: 'proxy do db', desc: 'miało nie działać: FAIL', tag: 'dobrze', tone: 'ok' }, { name: 'proxy do db', desc: 'miało nie działać: OK', tag: 'dziura', tone: 'no' }, { name: 'api do db', desc: 'miało działać: FAIL', tag: 'awaria', tone: 'host' }],
      note: 'Sprawdzaj też to, co ma się nie udać.' }] },
    { plik: 'v6', pytania: [40, 41, 42, 71, 99, 100], svg: ['warstwy', {
      title: 'Drugie drzwi: IPv6',
      alt: 'Po enable_ipv6: true.',
      rows: [{ name: '0.0.0.0:8080', desc: 'reguły IPv4', tag: 'pilnowane', tone: 'ok' }, { name: '[::]:8080', desc: 'brak reguł IPv6', tag: 'otwarte', tone: 'no' }, { name: '127.0.0.1:8080', desc: 'tylko ten komputer', tag: 'zamknięte', tone: 'ok' }],
      note: 'Prywatne adresy IPv6 zaczynają się od fd.' }] },
    { plik: 'admin', pytania: [46, 47, 48, 90], svg: ['warstwy', {
      title: 'Gdzie postawić pgAdmin?',
      alt: 'Panel sięga do bazy.',
      rows: [{ name: 'frontend i ports 80', desc: 'każdy z Internetu', tag: 'za szeroko', tone: 'no' }, { name: 'sieć admin', desc: '127.0.0.1 i tunel', tag: 'administrator', tone: 'ok' }],
      note: 'Uruchamiaj go tylko wtedy, gdy jest potrzebny.' }] },
    { plik: 'redis', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ile warstw chroni Redis?',
      alt: 'Od najsłabszej.',
      rows: [{ name: 'ports, bez hasła', desc: 'nic', tag: 'każdy wejdzie', tone: 'no' }, { name: 'ports i hasło', desc: 'jedna warstwa', tag: 'zgadywanie', tone: 'host' }, { name: 'backend i hasło', desc: 'sieć i hasło', tag: 'dobrze', tone: 'ok' }],
      note: 'Otwarty Redis boty znajdują bardzo szybko.' }] },
    { plik: 'cache', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kto pamięta stary adres?',
      alt: 'Baza dostała nowe IP.',
      rows: [{ name: 'DNS Dockera', desc: 'od razu', tag: 'nowy', tone: 'ok' }, { name: 'Java', desc: 'do 30 s domyślnie', tag: 'stary', tone: 'no' }, { name: 'pula połączeń', desc: 'do zamknięcia', tag: 'stary', tone: 'no' }],
      note: 'dig pokaże nowy i zmyli.' }] },
    { plik: 'metryki', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Jak zebrać metryki z bazy?',
      alt: 'Bez otwierania jej portu.',
      steps: [{ code: 'Prometheus', lines: ['sieć', 'monitoring'], tone: 'net' }, { code: 'exporter', lines: ['w obu', 'sieciach'], tone: 'ok' }, { code: 'backend', lines: ['sieć', 'internal'], tone: 'net' }, { code: 'db', lines: ['port', 'schowany'], tone: 'ok' }],
      note: 'Pośrednik ma nogę w każdej z sieci.' }] },
    { plik: 'karty', pytania: [72, 78, 80, 87, 88], svg: ['warstwy', {
      title: 'Skąd dwie karty w api?',
      alt: 'Jedna na każdą sieć.',
      rows: [{ name: 'eth0', desc: '10.231.2.2, backend', tag: 'do bazy', tone: 'ok' }, { name: 'eth1', desc: '10.231.1.3, frontend', tag: 'proxy i świat', tone: 'ok' }, { name: 'lo', desc: '127.0.0.1', tag: 'sam do siebie', tone: 'brak' }],
      note: 'Droga domyślna idzie przez zwykłą sieć.' }] },
    { plik: 'depends', pytania: [69], svg: ['warstwy', {
      title: 'Co daje depends_on?',
      alt: 'A czego nie daje.',
      rows: [{ name: 'depends_on', desc: 'kolejność startu', tag: 'tak', tone: 'ok' }, { name: 'depends_on', desc: 'wspólna sieć', tag: 'nie', tone: 'no' }, { name: 'networks', desc: 'wspólna sieć', tag: 'tak', tone: 'ok' }],
      note: 'Można na siebie czekać i się nie widzieć.' }] },
  ],
  '04': [
    { plik: 'wyscig', pytania: [1, 2, 3, 61, 62, 63, 77, 78, 81], svg: ['warstwy', {
      title: 'Kto poczeka na bazę?',
      alt: 'Baza ruszyła 4 s po aplikacji.',
      rows: [{ name: '1 (domyślnie)', desc: 'jedna próba', tag: 'koniec po 4,7 s', tone: 'no' }, { name: '30000', desc: 'próbuje do 30 s', tag: 'OK po 14 s', tone: 'ok' }, { name: '−1', desc: 'wstaje bez bazy', tag: 'błędy 500', tone: 'host' }, { name: 'service_healthy', desc: 'start po bazie', tag: 'OK po 0,3 s', tone: 'ok' }],
      note: 'initializationFailTimeout to milisekundy.' }] },
    { plik: 'wyjatek', pytania: [4, 5, 6, 13, 14, 16, 17, 46, 47, 48, 55, 56, 57, 68, 93], svg: ['warstwy', {
      title: 'Dokąd doszło połączenie?',
      alt: 'Od najwcześniejszego błędu.',
      rows: [{ name: 'UnknownHost', desc: 'nazwa, sieć', tag: 'nie ruszyło', tone: 'no' }, { name: 'Connection refused', desc: 'port, listen_addresses', tag: 'do kontenera', tone: 'host' }, { name: 'no pg_hba.conf entry', desc: 'adres', tag: 'do bazy', tone: 'ok' }, { name: 'password failed', desc: 'hasło', tag: 'do bazy', tone: 'ok' }],
      note: 'FATAL pisze baza, więc sieć działa.' }] },
    { plik: 'petla', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Pętla restartów',
      alt: 'restart: always',
      steps: [{ code: 'start', lines: ['złe hasło', 'w konfiguracji'], tone: 'host' }, { code: 'błąd', lines: ['aplikacja', 'kończy się'], tone: 'no' }, { code: 'restart', lines: ['to samo', 'hasło'], tone: 'net' }, { code: 'log', lines: ['czytaj', 'pierwszy błąd'], tone: 'ok' }],
      note: 'Restart nie poprawi konfiguracji.' }] },
    { plik: 'sleep', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Czy 10 sekund wystarczy?',
      alt: 'Start bazy, przykład.',
      rows: [{ name: 'laptop', desc: 'baza gotowa po 3 s', tag: 'czeka 7 s na nic', tone: 'host' }, { name: 'zajęte CI', desc: 'baza gotowa po 14 s', tag: 'za wcześnie', tone: 'no' }, { name: 'healthcheck', desc: 'baza gotowa', tag: 'rusza od razu', tone: 'ok' }],
      note: 'Czekaj na znak, a nie na zegar.' }] },
    { plik: 'hba', pytania: [15, 69, 70, 83, 84], svg: ['warstwy', {
      title: 'Który wiersz zadziała?',
      alt: 'Od góry, klient 10.231.2.7 bez TLS.',
      rows: [{ name: 'hostssl 10.231.2.0/24', desc: 'klient bez TLS', tag: 'nie pasuje', tone: 'host' }, { name: 'host 0.0.0.0/0 reject', desc: 'pasuje każdy', tag: 'odmowa', tone: 'no' }, { name: 'ten sam klient z TLS', desc: 'pasuje pierwszy', tag: 'pyta o hasło', tone: 'ok' }],
      note: 'Reject na samej górze zablokuje wszystkich.' }] },
    { plik: 'ssl', pytania: [19, 20, 21, 71, 72, 74, 80, 85, 86], svg: ['warstwy', {
      title: 'Co sprawdza sslmode?',
      alt: 'Szyfrowanie, urząd, nazwa.',
      rows: [{ name: 'disable', desc: 'nic', tag: 'otwarty tekst', tone: 'no' }, { name: 'prefer', desc: 'szyfruje, jeśli się da', tag: 'domyślny', tone: 'no' }, { name: 'require', desc: 'szyfruje', tag: 'nie wie, z kim', tone: 'host' }, { name: 'verify-ca', desc: 'szyfruje, urząd', tag: 'bez nazwy', tone: 'host' }, { name: 'verify-full', desc: 'szyfruje, urząd, nazwa', tag: 'pełny', tone: 'ok' }],
      note: 'pg_stat_ssl pokaże true już przy require.' }] },
    { plik: 'ca', pytania: [22, 23, 24, 73, 94], svg: ['warstwy', {
      title: 'Według czego sprawdzać?',
      alt: 'sslmode=verify-full',
      rows: [{ name: 'bez sslrootcert', desc: '~/.postgresql/root.crt', tag: 'brak pliku', tone: 'no' }, { name: 'cacerts Javy', desc: 'nie jest używany', tag: 'nic nie da', tone: 'no' }, { name: 'sslrootcert=…', desc: 'wskazany plik', tag: 'działa', tone: 'ok' }],
      note: 'Ścieżka musi istnieć w kontenerze.' }] },
    { plik: 'san', pytania: [25, 26, 27, 87, 88], svg: ['warstwy', {
      title: 'Czy nazwa się zgadza?',
      alt: 'Certyfikat: postgres.atlas.internal',
      rows: [{ name: 'URL: db', desc: 'inna nazwa', tag: 'odrzucony', tone: 'no' }, { name: 'URL: ta sama nazwa', desc: 'alias w sieci', tag: 'działa', tone: 'ok' }, { name: 'nowy certyfikat z db', desc: 'URL: db', tag: 'działa', tone: 'ok' }, { name: 'bez sprawdzania', desc: 'każdy serwer', tag: 'groźne', tone: 'no' }],
      note: 'openssl: dodaj -starttls postgres.' }] },
    { plik: 'off', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kto umie szyfrować?',
      alt: 'SHOW ssl',
      rows: [{ name: 'off, verify-full', desc: 'klient żąda', tag: 'nie połączy', tone: 'no' }, { name: 'off, prefer', desc: 'klient odpuszcza', tag: 'otwarty tekst', tone: 'host' }, { name: 'on, verify-full', desc: 'oba umieją', tag: 'działa', tone: 'ok' }],
      note: 'Oficjalny obraz ma ssl wyłączone.' }] },
    { plik: 'redis', pytania: [31, 32, 33, 34, 35, 36, 75, 76, 89, 90], svg: ['warstwy', {
      title: 'Co odpowie Redis?',
      alt: 'PING z innego kontenera.',
      rows: [{ name: 'bez hasła', desc: 'PONG', tag: 'każdy wejdzie', tone: 'no' }, { name: 'requirepass, bez hasła', desc: 'NOAUTH', tag: 'stop', tone: 'ok' }, { name: 'requirepass, z hasłem', desc: 'PONG', tag: 'wszystko wolno', tone: 'host' }, { name: 'konto ACL', desc: 'PONG, bez FLUSHALL', tag: 'tyle, ile trzeba', tone: 'ok' }],
      note: 'NOAUTH znaczy, że sieć działa.' }] },
    { plik: 'trust', pytania: [18, 37, 38, 39], svg: ['warstwy', {
      title: 'Dlaczego baza dalej wpuszcza?',
      alt: 'Zmienne działają tylko raz.',
      rows: [{ name: 'pierwszy start', desc: 'trust trafia do pg_hba', tag: 'zapisane', tone: 'host' }, { name: 'usunięta zmienna', desc: 'pg_hba bez zmian', tag: 'dalej trust', tone: 'no' }, { name: 'poprawiony pg_hba', desc: 'scram-sha-256', tag: 'pyta o hasło', tone: 'ok' }],
      note: 'Tak samo jest ze zmianą POSTGRES_PASSWORD.' }] },
    { plik: 'sondy', pytania: [40, 41, 42, 49, 50, 51, 99, 100], svg: ['warstwy', {
      title: 'Co zrobi Kubernetes, gdy baza padnie?',
      alt: 'Baza w której sondzie?',
      rows: [{ name: 'w liveness', desc: 'restart wszystkich', tag: 'gorzej', tone: 'no' }, { name: 'w readiness', desc: 'brak ruchu, pod żyje', tag: 'poczeka', tone: 'ok' }, { name: 'w żadnej', desc: 'ruch dalej idzie', tag: 'błędy 500', tone: 'host' }],
      note: 'Restart aplikacji nie naprawi bazy.' }] },
    { plik: 'noc', pytania: [43, 44, 45, 95], svg: ['warstwy', {
      title: 'Kto pierwszy zamknie połączenie?',
      alt: 'Zapora zrywa po 60 min ciszy.',
      rows: [{ name: 'maxLifetime 120 min', desc: 'zapora pierwsza', tag: 'reset rano', tone: 'no' }, { name: 'maxLifetime 25 min', desc: 'pula pierwsza', tag: 'działa', tone: 'ok' }, { name: 'keepalive co 5 min', desc: 'nie ma ciszy', tag: 'działa', tone: 'ok' }],
      note: 'Liczby przykładowe.' }] },
    { plik: 'health', pytania: [52, 53, 54, 79, 91, 92], svg: ['warstwy', {
      title: 'Za wcześnie uznana za chorą',
      alt: 'Baza wstaje 3 minuty.',
      rows: [{ name: '5 s × 6 prób', desc: '30 s cierpliwości', tag: 'unhealthy', tone: 'no' }, { name: 'start_period 240 s', desc: 'próby się nie liczą', tag: 'healthy', tone: 'ok' }],
      note: 'Po starcie zostaje krótka cierpliwość: 30 s.' }] },
    { plik: 'dwarazy', pytania: [58, 59, 60, 97, 98], svg: ['przeplyw', {
      title: 'Dlaczego „ready” jest dwa razy?',
      alt: 'Obraz postgres, pierwszy start.',
      steps: [{ code: 'start próbny', lines: ['tworzy', 'konta'], tone: 'host' }, { code: 'ready nr 1', lines: ['jeszcze', 'nie teraz'], tone: 'no' }, { code: 'restart', lines: ['baza', 'znika na chwilę'], tone: 'no' }, { code: 'ready nr 2', lines: ['teraz', 'można'], tone: 'ok' }],
      note: 'pg_isready -h 127.0.0.1 nie da się nabrać.' }] },
    { plik: 'czeka', pytania: [64, 65, 66, 67, 82], svg: ['warstwy', {
      title: 'Kto na co czeka?',
      alt: 'Nazwy łatwo pomylić.',
      rows: [{ name: 'depends_on', desc: 'start kontenera', tag: 'Compose', tone: 'host' }, { name: 'service_healthy', desc: 'gotowa baza', tag: 'Compose', tone: 'ok' }, { name: 'connectionTimeout', desc: 'wolne połączenie', tag: 'pula, 30 s', tone: 'ok' }, { name: 'Kubernetes', desc: 'brak depends_on', tag: 'czeka aplikacja', tone: 'host' }],
      note: 'Aplikacja i tak powinna umieć poczekać.' }] },
    { plik: 'klucz', pytania: [96], svg: ['warstwy', {
      title: 'Która nazwa zadziała?',
      alt: 'Redis w Spring Boot 3 i nowszych.',
      rows: [{ name: 'spring.redis.…', desc: 'stara nazwa', tag: 'pominięta', tone: 'no' }, { name: 'spring.data.redis.…', desc: 'nowa nazwa', tag: 'działa', tone: 'ok' }],
      note: 'Zła nazwa nie daje błędu.' }] },
  ],
  '05': [
    { plik: 'selektor', pytania: [1, 2, 3, 64, 87, 88], svg: ['warstwy', {
      title: 'Kogo znajdzie Service?',
      alt: 'Selektor: app=api',
      rows: [{ name: 'app=api, gotowy', desc: 'pasuje', tag: 'ruch', tone: 'ok' }, { name: 'app=api, niegotowy', desc: 'pasuje, ale czeka', tag: 'bez ruchu', tone: 'host' }, { name: 'app=api-v2', desc: 'inna etykieta', tag: 'nie znaleziony', tone: 'no' }],
      note: 'Pusta lista Endpoints: sprawdź etykiety.' }] },
    { plik: 'port', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Który port gdzie?',
      alt: 'port 80, targetPort 8080',
      steps: [{ code: 'klient', lines: ['api', 'port 80'], tone: 'net' }, { code: 'Service', lines: ['zamienia na', 'targetPort'], tone: 'host' }, { code: 'pod', lines: ['8080,', 'tu słucha'], tone: 'ok' }, { code: '8081?', lines: ['nikt nie', 'słucha: refused'], tone: 'no' }],
      note: 'Nazwany port usuwa tę pomyłkę.' }] },
    { plik: 'ready', pytania: [7, 8, 9, 68, 78, 83], svg: ['przeplyw', {
      title: 'Od sondy do braku ruchu',
      alt: 'Jeden pod niegotowy.',
      steps: [{ code: 'kubelet', lines: ['sonda', 'nie przeszła'], tone: 'no' }, { code: 'EndpointSlice', lines: ['ready:', 'false'], tone: 'host' }, { code: 'kube-proxy', lines: ['usuwa', 'regułę'], tone: 'net' }, { code: 'Service', lines: ['2 pody', 'zamiast 3'], tone: 'ok' }],
      note: 'Pod żyje i wróci, gdy sonda przejdzie.' }] },
    { plik: 'sondy', pytania: [10, 11, 12, 69], svg: ['warstwy', {
      title: 'Baza padła. Co zrobi klaster?',
      alt: 'Zależy, która sonda o nią pyta.',
      rows: [{ name: 'liveness', desc: 'restart wszystkich podów', tag: 'gorzej', tone: 'no' }, { name: 'readiness', desc: 'ruch wstrzymany', tag: 'poczeka', tone: 'ok' }],
      note: 'Restart aplikacji nie naprawi bazy.' }] },
    { plik: 'zamykanie', pytania: [13, 14, 15, 93, 94], svg: ['przeplyw', {
      title: 'Pod odchodzi bez 502',
      alt: 'preStop i graceful.',
      steps: [{ code: 'decyzja', lines: ['pod do', 'usunięcia'], tone: 'net' }, { code: 'preStop 5 s', lines: ['spóźnieni', 'obsłużeni'], tone: 'host' }, { code: 'graceful', lines: ['kończy', 'zaczęte'], tone: 'ok' }, { code: 'koniec', lines: ['nikt już', 'nie dzwoni'], tone: 'ok' }],
      note: 'Bez preStop spóźnieni dostają 502.' }] },
    { plik: 'grpc', pytania: [16, 17, 18, 40, 41, 42, 66, 91, 92], svg: ['warstwy', {
      title: 'Kiedy wybierany jest pod?',
      alt: '100 żądań, 3 pody.',
      rows: [{ name: '100 krótkich połączeń', desc: 'losowanie 100 razy', tag: 'po około 33', tone: 'ok' }, { name: 'jedno połączenie HTTP/2', desc: 'losowanie 1 raz', tag: '100, 0, 0', tone: 'no' }, { name: 'klient round_robin', desc: '3 połączenia', tag: 'po około 33', tone: 'ok' }],
      note: 'Service nie widzi żądań w środku połączenia.' }] },
    { plik: 'ndots', pytania: [19, 20, 21, 46, 47, 48, 72, 85, 86], svg: ['warstwy', {
      title: 'O co naprawdę pyta pod?',
      alt: 'api.partner.com, ndots:5, namespace shop.',
      rows: [{ name: 'próba 1', desc: 'api.partner.com.shop.svc.cluster.local', tag: 'NXDOMAIN', tone: 'no' }, { name: 'próba 2', desc: 'api.partner.com.svc.cluster.local', tag: 'NXDOMAIN', tone: 'no' }, { name: 'próba 3', desc: 'api.partner.com.cluster.local', tag: 'NXDOMAIN', tone: 'no' }, { name: 'próba 4', desc: 'api.partner.com', tag: 'adres', tone: 'ok' }],
      note: 'Z kropką na końcu od razu próba 4.' }] },
    { plik: 'nazwa', pytania: [22, 23, 24, 71, 99, 100], svg: ['warstwy', {
      title: 'Jak zawołać usługę?',
      alt: 'Pod w web, usługa w backend.',
      rows: [{ name: 'api', desc: 'szuka api.web…', tag: 'nie ma', tone: 'no' }, { name: 'api.backend', desc: 'usługa i namespace', tag: 'działa', tone: 'ok' }, { name: 'pełna nazwa', desc: 'api.backend.svc.cluster.local', tag: 'działa', tone: 'ok' }],
      note: 'Krótka nazwa działa tylko u siebie.' }] },
    { plik: 'nodeport', pytania: [25, 26, 27, 67, 95, 96], svg: ['przeplyw', {
      title: 'Gdzie ginie ruch z biura?',
      alt: 'NodePort 30080.',
      steps: [{ code: 'biuro', lines: ['puka na', '30080'], tone: 'net' }, { code: 'zapora chmury', lines: ['portu nie', 'zna: cisza'], tone: 'no' }, { code: 'węzeł', lines: ['przekazałby', 'do poda'], tone: 'ok' }, { code: 'pod', lines: ['działa,', 'z klastra OK'], tone: 'ok' }],
      note: 'Klientom daj LoadBalancer lub Ingress.' }] },
    { plik: 'policy', pytania: [28, 29, 30, 76], svg: ['warstwy', {
      title: 'Czyj adres zobaczy pod?',
      alt: 'externalTrafficPolicy',
      rows: [{ name: 'Cluster', desc: 'działa każdy węzeł', tag: 'adres węzła', tone: 'host' }, { name: 'Local, węzeł z podem', desc: 'bez przekazania', tag: 'adres klienta', tone: 'ok' }, { name: 'Local, węzeł bez poda', desc: 'nie ma komu oddać', tag: 'cisza', tone: 'no' }],
      note: 'Domyślne jest Cluster.' }] },
    { plik: 'bind', pytania: [31, 32, 33, 97], svg: ['warstwy', {
      title: 'Zielona sonda, a nie działa',
      alt: 'Aplikacja na 127.0.0.1.',
      rows: [{ name: 'sonda exec', desc: 'pyta od środka', tag: 'zielona', tone: 'ok' }, { name: 'Service', desc: 'puka na adres poda', tag: 'refused', tone: 'no' }, { name: 'po zmianie na 0.0.0.0', desc: 'obie drogi', tag: 'działa', tone: 'ok' }],
      note: 'Sonda httpGet wykryłaby to od razu.' }] },
    { plik: 'pule', pytania: [34, 35, 36, 77, 79], svg: ['warstwy', {
      title: 'Czyje są te adresy?',
      alt: 'Trzy różne pule.',
      rows: [{ name: '10.42.x.x', desc: 'pody', tag: 'klaster', tone: 'ok' }, { name: '10.43.x.x', desc: 'Service i DNS', tag: 'klaster', tone: 'net' }, { name: '10.42.x.x w firmie', desc: 'baza on-premise', tag: 'konflikt', tone: 'no' }],
      note: 'Uzgodnij pule przed postawieniem klastra.' }] },
    { plik: 'wejscie', pytania: [37, 38, 39, 74], svg: ['warstwy', {
      title: 'Jak wejść z zewnątrz?',
      alt: 'Trzy sposoby.',
      rows: [{ name: 'port-forward', desc: 'jeden pod, jedno okno', tag: 'do testów', tone: 'host' }, { name: 'NodePort', desc: 'adres węzła', tag: 'do prób', tone: 'host' }, { name: 'Ingress, LoadBalancer', desc: 'stały adres', tag: 'produkcja', tone: 'ok' }],
      note: 'Zamkniesz okno i port-forward znika.' }] },
    { plik: 'headless', pytania: [43, 44, 45, 73], svg: ['warstwy', {
      title: 'Co odpowie DNS?',
      alt: 'Trzy pody Kafki.',
      rows: [{ name: 'zwykły Service', desc: 'jeden wspólny adres', tag: '10.43.5.5', tone: 'host' }, { name: 'headless', desc: 'adresy podów', tag: '3 adresy', tone: 'ok' }, { name: 'kafka-0.kafka-headless', desc: 'konkretny pod', tag: '1 adres', tone: 'ok' }],
      note: 'headless poznasz po ClusterIP: None.' }] },
    { plik: 'debug', pytania: [49, 50, 51, 75, 98], svg: ['warstwy', {
      title: 'Skąd wziąć narzędzia?',
      alt: 'Obraz bez curl i ss.',
      rows: [{ name: 'kubectl exec', desc: 'tylko to, co w obrazie', tag: 'brak ss', tone: 'no' }, { name: 'curl w obrazie', desc: 'na stałe w produkcji', tag: 'ryzyko', tone: 'no' }, { name: 'kubectl debug', desc: 'osobny kontener', tag: 'działa', tone: 'ok' }],
      note: 'Aplikacja nie jest restartowana.' }] },
    { plik: 'sesja', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Gdzie jest moja sesja?',
      alt: 'Dwa pody.',
      rows: [{ name: 'pamięć poda A', desc: 'żądanie do A', tag: 'zalogowany', tone: 'ok' }, { name: 'pamięć poda A', desc: 'żądanie do B', tag: 'kto to?', tone: 'no' }, { name: 'wspólny Redis', desc: 'żądanie do A lub B', tag: 'zalogowany', tone: 'ok' }],
      note: 'Service nie wie nic o sesjach.' }] },
    { plik: 'bokiem', pytania: [55, 56, 57, 70, 84, 89, 90], svg: ['warstwy', {
      title: 'Którędy do niegotowego poda?',
      alt: 'Zmierzone w laboratorium.',
      rows: [{ name: 'przez Service', desc: 'reguły już nie ma', tag: 'nie dojdzie', tone: 'ok' }, { name: 'wprost po IP', desc: 'readiness nie jest zaporą', tag: 'odpowiada', tone: 'host' }, { name: 'NetworkPolicy', desc: 'prawdziwa zapora', tag: 'zamknięte', tone: 'ok' }],
      note: 'Test po IP oddziela winę poda od Service.' }] },
    { plik: 'losowanie', pytania: [65, 80, 81, 82], svg: ['warstwy', {
      title: 'Skąd równe szanse?',
      alt: '60 połączeń, 3 pody.',
      rows: [{ name: 'reguła 1: 0,333', desc: 'z 60 bierze 20', tag: 'zostaje 40', tone: 'ok' }, { name: 'reguła 2: 0,5', desc: 'z 40 bierze 20', tag: 'zostaje 20', tone: 'ok' }, { name: 'reguła 3: reszta', desc: 'bierze 20', tag: 'zostaje 0', tone: 'ok' }],
      note: 'W teście wyszło 25, 16 i 19, bo to losowanie.' }] },
    { plik: 'tryb', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Gdzie szukać reguł?',
      alt: 'Zależy od trybu.',
      rows: [{ name: 'iptables', desc: 'iptables-save', tag: 'KUBE-SVC', tone: 'ok' }, { name: 'nftables', desc: 'nft list ruleset', tag: 'nowszy', tone: 'ok' }, { name: 'IPVS', desc: 'ipvsadm -Ln', tag: 'wycofywany', tone: 'host' }, { name: 'eBPF, Cilium', desc: 'cilium service list', tag: 'bez kube-proxy', tone: 'net' }],
      note: 'Zły dobór narzędzia pokaże pustkę.' }] },
    { plik: 'kto', pytania: [61, 62, 63], svg: ['warstwy', {
      title: 'Kto za co odpowiada?',
      alt: 'Sieć w klastrze.',
      rows: [{ name: 'CNI', desc: 'adres poda', tag: '10.42.0.12', tone: 'ok' }, { name: 'kube-proxy', desc: 'adres Service', tag: '10.43.60.199', tone: 'net' }, { name: 'CoreDNS', desc: 'nazwa', tag: 'api', tone: 'host' }],
      note: 'Adresu Service nie ma na żadnej karcie.' }] },
  ],
  '06': [
    { plik: 'sni', pytania: [1, 2, 3, 65, 80, 85, 86, 95], svg: ['warstwy', {
      title: 'Który certyfikat dostaniesz?',
      alt: 'Traefik, nazwa w -servername.',
      rows: [{ name: 'shop.lab.test', desc: 'Secret pasuje', tag: 'właściwy', tone: 'ok' }, { name: 'inny.lab.test', desc: 'nieznana nazwa', tag: 'zastępczy', tone: 'no' }, { name: 'bez nazwy (po IP)', desc: 'nie wiadomo, o kogo chodzi', tag: 'zastępczy', tone: 'no' }, { name: 'Secret gdzie indziej', desc: 'kontroler go nie znajdzie', tag: 'zastępczy', tone: 'no' }],
      note: 'Zastępczy: TRAEFIK DEFAULT CERT.' }] },
    { plik: 'kod', pytania: [4, 5, 6, 22, 23, 24, 25, 26, 27, 76], svg: ['warstwy', {
      title: 'Kto odpowiedział błędem?',
      alt: 'Kod mówi, gdzie szukać.',
      rows: [{ name: '404 page not found', desc: 'brak trasy', tag: 'kontroler', tone: 'no' }, { name: '413', desc: 'ciało za duże', tag: 'limit rozmiaru', tone: 'host' }, { name: '502', desc: 'zła odpowiedź aplikacji', tag: 'aplikacja, port', tone: 'host' }, { name: '503', desc: 'brak gotowych podów', tag: 'Service', tone: 'host' }, { name: '504', desc: 'za długo', tag: 'limit czasu', tone: 'host' }],
      note: '404 może też wysłać sama aplikacja.' }] },
    { plik: 'prefix', pytania: [7, 8, 9, 66, 67, 82, 87, 88, 96], svg: ['warstwy', {
      title: 'Co pasuje do Prefix /orders?',
      alt: 'Standard i Traefik z laboratorium.',
      rows: [{ name: '/orders/123', desc: 'standard: tak', tag: 'Traefik: tak', tone: 'ok' }, { name: '/ordersX', desc: 'standard: nie', tag: 'Traefik: tak', tone: 'no' }, { name: '/ordersX, Exact', desc: 'standard: nie', tag: 'Traefik: nie', tone: 'ok' }],
      note: 'O dostępie i tak decyduje aplikacja.' }] },
    { plik: 'redirect', pytania: [10, 11, 12, 81], svg: ['przeplyw', {
      title: 'Od http do https',
      alt: 'Port 80 musi umieć przekierować.',
      steps: [{ code: 'http://', lines: ['klient', 'na port 80'], tone: 'net' }, { code: '301', lines: ['idź na', 'https'], tone: 'host' }, { code: 'https://', lines: ['port 443', 'z TLS'], tone: 'ok' }, { code: 'HSTS', lines: ['następnym razem', 'od razu 443'], tone: 'ok' }],
      note: 'W laboratorium na 80 było 404.' }] },
    { plik: 'naglowki', pytania: [13, 14, 15, 69, 70, 77, 79, 83], svg: ['przeplyw', {
      title: 'Co widzi Spring?',
      alt: 'Adresy z laboratorium.',
      steps: [{ code: 'klient', lines: ['10.42.0.27', 'https'], tone: 'net' }, { code: 'Traefik', lines: ['kończy TLS', '10.42.0.7'], tone: 'host' }, { code: 'nagłówki', lines: ['For: …0.27', 'Proto: https'], tone: 'ok' }, { code: 'Spring', lines: ['od …0.7', 'po http'], tone: 'no' }],
      note: 'Prawda o kliencie jest tylko w nagłówkach.' }] },
    { plik: 'ufaj', pytania: [16, 17, 18, 19, 20, 21, 68, 84], svg: ['warstwy', {
      title: 'Komu wierzyć w X-Forwarded-For?',
      alt: 'forward-headers-strategy',
      rows: [{ name: 'none', desc: 'adres kontrolera', tag: 'jeden adres', tone: 'no' }, { name: 'framework', desc: 'wierzy każdemu', tag: 'można podrobić', tone: 'host' }, { name: 'native + lista proxy', desc: 'wierzy tylko proxy', tag: 'właściwy adres', tone: 'ok' }],
      note: 'Przy framework obcych musi zatrzymać sieć.' }] },
    { plik: 'cisza', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Dlaczego zrywa po minucie?',
      alt: 'Limit ciszy w proxy: 60 s.',
      rows: [{ name: '60 s ciszy', desc: 'proxy sprząta', tag: 'zerwane', tone: 'no' }, { name: 'ping co 30 s', desc: 'ciągle coś płynie', tag: 'działa', tone: 'ok' }],
      note: 'Stały czas zerwania wskazuje na limit.' }] },
    { plik: 'dwa', pytania: [31, 32, 33, 78, 99, 100], svg: ['warstwy', {
      title: 'Dwa połączenia, dwa protokoły',
      alt: 'Każde ustala się osobno.',
      rows: [{ name: 'klient → Traefik', desc: 'HTTP/2 z TLS', tag: 'ustalone w ALPN', tone: 'ok' }, { name: 'Traefik → REST', desc: 'HTTP/1.1', tag: 'wystarczy', tone: 'ok' }, { name: 'Traefik → gRPC', desc: 'HTTP/1.1', tag: 'błąd', tone: 'no' }, { name: 'Traefik → gRPC', desc: 'h2c albo h2', tag: 'działa', tone: 'ok' }],
      note: 'h2c to HTTP/2 bez szyfrowania.' }] },
    { plik: 'klasa', pytania: [34, 35, 36, 61, 62], svg: ['warstwy', {
      title: 'Kto zajmie się tym Ingress?',
      alt: 'ingressClassName',
      rows: [{ name: 'traefik', desc: 'jeden wskazany', tag: 'działa', tone: 'ok' }, { name: 'puste, jedna domyślna', desc: 'weźmie domyślny', tag: 'działa', tone: 'host' }, { name: 'puste, brak domyślnej', desc: 'nikt albo wszyscy', tag: 'losowo', tone: 'no' }],
      note: 'Sam obiekt Ingress nic nie robi.' }] },
    { plik: 'secret', pytania: [37, 38, 39, 63, 64, 73], svg: ['warstwy', {
      title: 'Czy wolno użyć tego Secretu?',
      alt: 'Trasa w shop.',
      rows: [{ name: 'Ingress, Secret w shop', desc: 'ten sam namespace', tag: 'tak', tone: 'ok' }, { name: 'Ingress, Secret w infra', desc: 'inny namespace', tag: 'nie', tone: 'no' }, { name: 'ReferenceGrant', desc: 'właściciel się zgodził', tag: 'tak', tone: 'ok' }],
      note: 'Typ Secretu: kubernetes.io/tls.' }] },
    { plik: 'cert', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Kto pamięta o dacie?',
      alt: 'Certyfikat ważny 90 dni.',
      rows: [{ name: 'człowiek', desc: 'kalendarz', tag: 'kiedyś zapomni', tone: 'no' }, { name: 'cert-manager', desc: 'wymienia sam', tag: 'zwykle działa', tone: 'ok' }, { name: 'alert 30 dni', desc: 'pilnuje automatu', tag: 'jest czas', tone: 'ok' }],
      note: 'Datę czytaj z działającego serwera.' }] },
    { plik: 'role', pytania: [43, 44, 45, 71, 72, 91, 92, 97], svg: ['warstwy', {
      title: 'Kto pisze który plik?',
      alt: 'Gateway API.',
      rows: [{ name: 'GatewayClass', desc: 'jaki kontroler', tag: 'dostawca', tone: 'net' }, { name: 'Gateway', desc: 'porty i certyfikat', tag: 'platforma', tone: 'host' }, { name: 'HTTPRoute', desc: 'ścieżki, wagi 90/10', tag: 'zespół aplikacji', tone: 'ok' }],
      note: 'W Ingress wagi są tylko w adnotacjach.' }] },
    { plik: 'retry', pytania: [46, 47, 48, 93, 94], svg: ['przeplyw', {
      title: 'Skąd 9 wywołań?',
      alt: '3 próby i 3 próby.',
      steps: [{ code: 'użytkownik', lines: ['1', 'żądanie'], tone: 'ok' }, { code: 'aplikacja', lines: ['3', 'próby'], tone: 'host' }, { code: 'mesh', lines: ['po 3 na', 'każdą próbę'], tone: 'no' }, { code: 'usługa', lines: ['dostaje', '9 wywołań'], tone: 'no' }],
      note: 'Ponawiaj tylko w jednej warstwie.' }] },
    { plik: 'sidecar', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Kto wstał pierwszy?',
      alt: 'Aplikacja przed proxy.',
      steps: [{ code: 'aplikacja', lines: ['startuje', 'i dzwoni'], tone: 'net' }, { code: 'proxy', lines: ['jeszcze', 'nie działa'], tone: 'no' }, { code: 'błąd', lines: ['pierwsze', 'połączenia'], tone: 'no' }, { code: 'po zmianie', lines: ['proxy wstaje', 'pierwsze'], tone: 'ok' }],
      note: 'Pomaga natywny sidecar Kubernetes.' }] },
    { plik: 'mtls', pytania: [52, 53, 54, 74, 75, 98], svg: ['warstwy', {
      title: 'Kogo wpuści usługa?',
      alt: 'PeerAuthentication',
      rows: [{ name: 'PERMISSIVE, z mesh', desc: 'certyfikat', tag: 'wejdzie', tone: 'ok' }, { name: 'PERMISSIVE, spoza', desc: 'bez certyfikatu', tag: 'wejdzie', tone: 'host' }, { name: 'STRICT, z mesh', desc: 'certyfikat', tag: 'wejdzie', tone: 'ok' }, { name: 'STRICT, spoza', desc: 'bez certyfikatu', tag: 'odmowa', tone: 'no' }],
      note: 'Najpierw przenieś klientów, potem STRICT.' }] },
    { plik: 'host', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kogo łapie reguła?',
      alt: 'Żądanie z nazwą abc.test.',
      rows: [{ name: 'bez host', desc: 'każda nazwa i samo IP', tag: 'aplikacja', tone: 'no' }, { name: 'host: shop.example', desc: 'tylko ta nazwa', tag: '404', tone: 'ok' }],
      note: 'Skanery chodzą po adresach IP.' }] },
    { plik: 'rewrite', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Gdzie zginął styl strony?',
      alt: 'Publicznie /shop.',
      steps: [{ code: '/shop/', lines: ['kontroler', 'obcina /shop'], tone: 'host' }, { code: 'aplikacja', lines: ['daje link', '/css/a.css'], tone: 'net' }, { code: '/css/a.css', lines: ['brak reguły', '404'], tone: 'no' }, { code: 'context-path', lines: ['link', '/shop/css'], tone: 'ok' }],
      note: 'Aplikacja musi znać swoją publiczną ścieżkę.' }] },
    { plik: 'czas', pytania: [89, 90], svg: ['warstwy', {
      title: 'Na co idzie czas?',
      alt: 'RTT 40 ms, TLS 1.3.',
      rows: [{ name: 'TCP', desc: '1 podróż', tag: '40 ms', tone: 'host' }, { name: 'TLS', desc: '1 podróż', tag: '40 ms', tone: 'host' }, { name: 'żądanie', desc: '1 podróż', tag: '40 ms', tone: 'ok' }, { name: 'kontroler', desc: 'praca', tag: 'kilka ms', tone: 'ok' }],
      note: 'Następne żądanie płaci już tylko 40 ms.' }] },
  ],
  '07': [
    { plik: 'macierz', pytania: [1, 2, 3, 61, 76, 77, 78, 86], svg: ['warstwy', {
      title: 'Kto do kogo dojdzie?',
      alt: 'Wyniki z laboratorium po otwarciu dróg.',
      rows: [{ name: 'frontend → api', desc: 'wpisane na listę', tag: 'tak', tone: 'ok' }, { name: 'api → db', desc: 'wpisane na listę', tag: 'tak', tone: 'ok' }, { name: 'prom → api', desc: 'namespace monitoring', tag: 'tak', tone: 'ok' }, { name: 'frontend → db', desc: 'brak zgody', tag: 'nie', tone: 'no' }, { name: 'intruz → api', desc: 'brak zgody', tag: 'nie', tone: 'no' }],
      note: 'Bez polityk wszystkie pięć: tak.' }] },
    { plik: 'dns', pytania: [4, 5, 6, 75, 81, 82], svg: ['przeplyw', {
      title: 'Dlaczego UnknownHost?',
      alt: 'Default deny bez wyjątku.',
      steps: [{ code: 'aplikacja', lines: ['pyta o', 'nazwę api'], tone: 'net' }, { code: 'polityka', lines: ['wyjście', 'zabronione'], tone: 'no' }, { code: 'CoreDNS', lines: ['działa, ale', 'nic nie słyszy'], tone: 'host' }, { code: 'po 5 s', lines: ['brak', 'odpowiedzi'], tone: 'no' }],
      note: 'Intruz z innego namespace nazwę poznał.' }] },
    { plik: 'goscie', pytania: [7, 8, 9, 10, 11, 12, 28, 29, 30, 43, 44, 45], svg: ['warstwy', {
      title: 'O kim łatwo zapomnieć?',
      alt: 'Goście spoza namespace.',
      rows: [{ name: 'kontroler Ingress', desc: 'port aplikacji', tag: '502', tone: 'no' }, { name: 'Prometheus', desc: 'port metryk', tag: 'brak metryk', tone: 'no' }, { name: 'API serwer', desc: 'webhook', tag: 'wdrożenia stoją', tone: 'no' }, { name: 'health check LB', desc: 'port węzła', tag: 'węzeł chory', tone: 'no' }],
      note: 'Dopisz ich, zanim włączysz default deny.' }] },
    { plik: 'cni', pytania: [13, 14, 15, 70, 71], svg: ['warstwy', {
      title: 'Kto pilnuje polityki?',
      alt: 'Ten sam plik, różne CNI.',
      rows: [{ name: 'sam flannel', desc: 'nikt', tag: 'ruch przechodzi', tone: 'no' }, { name: 'k3s: kube-router', desc: 'program na węźle', tag: 'blokuje', tone: 'ok' }, { name: 'Calico, Cilium', desc: 'program na węźle', tag: 'blokuje', tone: 'ok' }],
      note: 'Kubernetes przyjmie politykę także bez strażnika.' }] },
    { plik: 'andor', pytania: [16, 17, 18, 66, 67, 83, 84, 87], svg: ['warstwy', {
      title: 'Jeden myślnik różnicy',
      alt: 'Namespace monitoring, etykieta frontend.',
      rows: [{ name: 'jeden punkt (AND)', desc: 'frontend z monitoring', tag: 'wejdzie', tone: 'ok' }, { name: 'jeden punkt (AND)', desc: 'prom z monitoring', tag: 'nie wejdzie', tone: 'no' }, { name: 'dwa punkty (OR)', desc: 'prom z monitoring', tag: 'wejdzie', tone: 'host' }, { name: 'dwa punkty (OR)', desc: 'frontend z shop', tag: 'wejdzie', tone: 'host' }],
      note: 'Dwa myślniki wpuszczają więcej osób.' }] },
    { plik: 'etykieta', pytania: [19, 20, 21, 68], svg: ['warstwy', {
      title: 'Kto wystawia przepustkę?',
      alt: 'Etykieta namespace.',
      rows: [{ name: 'team=payments', desc: 'dopisze ją zespół', tag: 'do podrobienia', tone: 'no' }, { name: 'kubernetes.io/…name', desc: 'wpisuje Kubernetes', tag: 'pewna', tone: 'ok' }],
      note: 'Pełna nazwa: kubernetes.io/metadata.name.' }] },
    { plik: 'egress', pytania: [22, 23, 24, 93, 94], svg: ['warstwy', {
      title: 'Co zrobi przejęty pod?',
      alt: 'Baza ma tylko politykę Ingress.',
      rows: [{ name: 'obcy → baza', desc: 'Ingress', tag: 'zamknięte', tone: 'ok' }, { name: 'baza → Internet', desc: 'brak polityki Egress', tag: 'otwarte', tone: 'no' }, { name: 'po default deny egress', desc: 'baza → Internet', tag: 'zamknięte', tone: 'ok' }],
      note: 'Wejście i wyjście to dwie osobne bramki.' }] },
    { plik: 'odmowa', pytania: [25, 26, 27, 74, 89, 90], svg: ['warstwy', {
      title: 'Jak wygląda zakaz?',
      alt: 'Ta sama polityka.',
      rows: [{ name: 'kube-router (k3s)', desc: 'odpowiada „nie”', tag: 'refused, 5 ms', tone: 'host' }, { name: 'Calico, Cilium', desc: 'milczy', tag: 'timeout', tone: 'no' }, { name: 'port bez usługi', desc: 'odpowiada „nie”', tag: 'refused', tone: 'host' }],
      note: 'Refused nie zawsze znaczy: nikt nie słucha.' }] },
    { plik: 'partner', pytania: [31, 32, 33, 72, 91, 100], svg: ['warstwy', {
      title: 'Jak wpuścić partnera?',
      alt: 'Adres spoza klastra.',
      rows: [{ name: 'podSelector', desc: 'zna tylko pody', tag: 'nie pomoże', tone: 'no' }, { name: 'ipBlock', desc: '203.0.113.0/24, port 443', tag: 'stałe adresy', tone: 'ok' }, { name: 'toFQDNs (Cilium)', desc: 'api.stripe.com', tag: 'zmienne adresy', tone: 'ok' }],
      note: 'Zwykła polityka nie zna nazw domen.' }] },
    { plik: 'hostnet', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kogo widzi polityka?',
      alt: 'Adres poda i węzła.',
      rows: [{ name: 'zwykły pod', desc: 'własny adres 10.42.0.12', tag: 'pilnowany', tone: 'ok' }, { name: 'hostNetwork: true', desc: 'adres węzła', tag: 'pominięty', tone: 'no' }],
      note: 'Dla węzła potrzebna jest osobna ochrona.' }] },
    { plik: 'nowy', pytania: [37, 38, 39, 62, 63], svg: ['warstwy', {
      title: 'Co wolno w nowym namespace?',
      alt: 'Polityka działa tylko u siebie.',
      rows: [{ name: 'brak polityk', desc: 'wszystko', tag: 'otwarty', tone: 'no' }, { name: 'podSelector: {}', desc: 'bez reguł', tag: 'nic nie wolno', tone: 'ok' }, { name: 'szablon', desc: 'polityka od startu', tag: 'zamknięty', tone: 'ok' }],
      note: '{} znaczy: każdy pod w tym namespace.' }] },
    { plik: 'stan', pytania: [40, 41, 42, 65], svg: ['warstwy', {
      title: 'Czy odpowiedź przejdzie?',
      alt: 'Zgoda: api → db.',
      rows: [{ name: 'api pyta db', desc: 'nowe połączenie', tag: 'wolno', tone: 'ok' }, { name: 'db odpowiada api', desc: 'ta sama rozmowa', tag: 'wolno', tone: 'ok' }, { name: 'db dzwoni do api', desc: 'nowe połączenie', tag: 'nie wolno', tone: 'no' }],
      note: 'Nie dopisuj reguł dla odpowiedzi.' }] },
    { plik: 'etykiety', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dlaczego polityka jest martwa?',
      alt: 'podSelector: app=api',
      rows: [{ name: 'app=api', desc: 'pasuje', tag: 'chroniony', tone: 'ok' }, { name: 'app.kubernetes.io/name', desc: 'to inna etykieta', tag: 'bez ochrony', tone: 'no' }],
      note: 'Brak pasujących podów nie daje błędu.' }] },
    { plik: 'l7', pytania: [49, 50, 51, 73, 99], svg: ['warstwy', {
      title: 'Co widzi strażnik?',
      alt: 'DELETE /api/orders na port 8080.',
      rows: [{ name: 'NetworkPolicy', desc: 'adres i port', tag: 'przepuści', tone: 'no' }, { name: 'CiliumNetworkPolicy', desc: 'także metodę i ścieżkę', tag: 'zatrzyma', tone: 'ok' }, { name: 'AuthorizationPolicy', desc: 'także metodę i ścieżkę', tag: 'zatrzyma', tone: 'ok' }],
      note: 'Dozwolone miało być tylko GET.' }] },
    { plik: 'tcp53', pytania: [52, 53, 54, 69, 95, 96], svg: ['przeplyw', {
      title: 'Dlaczego tylko niektóre nazwy?',
      alt: 'Otwarty jest tylko UDP 53.',
      steps: [{ code: 'pytanie', lines: ['UDP', 'przechodzi'], tone: 'ok' }, { code: 'odpowiedź', lines: ['za duża,', 'ucięta (TC)'], tone: 'host' }, { code: 'ponowienie', lines: ['TCP 53', 'zamknięte'], tone: 'no' }, { code: 'aplikacja', lines: ['czeka', 'i błąd'], tone: 'no' }],
      note: 'Zawsze otwieraj UDP i TCP.' }] },
    { plik: 'ci', pytania: [55, 56, 57, 97, 98], svg: ['warstwy', {
      title: 'Kiedy test ma być czerwony?',
      alt: 'Oczekiwanie i wynik.',
      rows: [{ name: 'ma działać, działa', desc: 'zgodnie z planem', tag: 'zielony', tone: 'ok' }, { name: 'ma być zakaz, jest', desc: 'zgodnie z planem', tag: 'zielony', tone: 'ok' }, { name: 'ma działać, stoi', desc: 'ktoś to zgłosi', tag: 'czerwony', tone: 'no' }, { name: 'ma być zakaz, działa', desc: 'nikt tego nie zgłosi', tag: 'czerwony', tone: 'no' }],
      note: 'Test uruchom z poda o tych samych etykietach.' }] },
    { plik: 'dwie', pytania: [58, 59, 60, 80, 85, 88], svg: ['przeplyw', {
      title: 'Dwie bramki po drodze',
      alt: 'frontend → db.',
      steps: [{ code: 'frontend', lines: ['chce do', 'bazy'], tone: 'net' }, { code: 'egress', lines: ['wolno tylko', 'do api'], tone: 'no' }, { code: 'ingress', lines: ['baza wpuszcza', 'tylko api'], tone: 'no' }, { code: 'db', lines: ['nic nie', 'dostaje'], tone: 'host' }],
      note: 'Sprawdź polityki źródła i celu.' }] },
    { plik: 'suma', pytania: [64, 79, 92], svg: ['warstwy', {
      title: 'Co daje sześć polityk?',
      alt: 'Zgody się dodają, kolejność bez znaczenia.',
      rows: [{ name: 'default-deny', desc: 'wybiera wszystkich', tag: 'zamyka', tone: 'no' }, { name: 'allow-dns', desc: 'port 53', tag: 'otwiera', tone: 'ok' }, { name: 'frontend-egress', desc: 'do api', tag: 'otwiera', tone: 'ok' }, { name: 'api-ingress, api-egress', desc: 'od frontend, do db', tag: 'otwiera', tone: 'ok' }, { name: 'db-ingress', desc: 'od api', tag: 'otwiera', tone: 'ok' }],
      note: 'Wdrażając, zamknij dopiero na końcu.' }] },
  ],
  '08': [
    { plik: 'wyjscie', pytania: [1, 2, 3, 4, 5, 6, 62, 63, 79, 83, 84, 85, 86], svg: ['warstwy', {
      title: 'Kto wyjdzie do Internetu?',
      alt: 'Trasa i publiczny adres.',
      rows: [{ name: 'IGW, jest publiczny IP', desc: 'brama zamienia adres', tag: 'wyjdzie', tone: 'ok' }, { name: 'IGW, brak publicznego', desc: 'nie ma na co zamienić', tag: 'odrzucony', tone: 'no' }, { name: 'NAT, brak publicznego', desc: 'NAT użycza swojego', tag: 'wyjdzie', tone: 'ok' }, { name: 'brak trasy', desc: 'pakiet przepada', tag: 'cisza', tone: 'no' }],
      note: 'Sama trasa do IGW nie wystarczy.' }] },
    { plik: 'ecr', pytania: [7, 8, 9, 71, 72, 93], svg: ['warstwy', {
      title: 'Czego potrzebuje ECS bez NAT?',
      alt: 'Pobranie obrazu i start.',
      rows: [{ name: 'ecr.api, ecr.dkr', desc: 'interface', tag: 'opis obrazu', tone: 'net' }, { name: 'S3', desc: 'gateway', tag: 'warstwy obrazu', tone: 'ok' }, { name: 'secretsmanager', desc: 'interface', tag: 'hasła', tone: 'net' }, { name: 'logs', desc: 'interface', tag: 'dzienniki', tone: 'net' }],
      note: 'Gateway mają tylko S3 i DynamoDB.' }] },
    { plik: 'koszt', pytania: [10, 11, 12, 43, 44, 45, 76, 99, 100], svg: ['warstwy', {
      title: 'Za co zapłacisz przy 2 TB z S3?',
      alt: 'Bez cen, same składniki.',
      rows: [{ name: 'NAT w innej AZ', desc: 'GB w NAT, GB między AZ', tag: 'najdrożej', tone: 'no' }, { name: 'NAT w tej samej AZ', desc: 'GB w NAT', tag: 'drogo', tone: 'host' }, { name: 'gateway endpoint', desc: 'nic', tag: 'za darmo', tone: 'ok' }],
      note: 'NAT kosztuje też za każdą godzinę.' }] },
    { plik: 'awaria', pytania: [13, 14, 15, 95, 96], svg: ['warstwy', {
      title: 'Padła strefa A. Co z B?',
      alt: 'Wyjście przez NAT.',
      rows: [{ name: 'jeden NAT, w A', desc: 'B traci wyjście', tag: 'stoi', tone: 'no' }, { name: 'NAT w A i w B', desc: 'B używa swojego', tag: 'działa', tone: 'ok' }],
      note: 'Partnerowi podaj adresy obu NAT.' }] },
    { plik: 'peering', pytania: [16, 17, 18, 73, 74, 91], svg: ['przeplyw', {
      title: 'Czy A dojdzie do C?',
      alt: 'Peering A–B i B–C.',
      steps: [{ code: 'A', lines: ['zna', 'B'], tone: 'ok' }, { code: 'B', lines: ['nie przekaże', 'dalej'], tone: 'no' }, { code: 'C', lines: ['zna', 'B'], tone: 'ok' }, { code: 'A–C lub TGW', lines: ['potrzebne', 'połączenie'], tone: 'net' }],
      note: 'Peering działa tylko między dwiema sieciami.' }] },
    { plik: 'kolizja', pytania: [19, 20, 21, 55, 56, 57, 89, 90], svg: ['warstwy', {
      title: 'Czy adresy się nie zderzą?',
      alt: 'Firma: 10.0.0.0/12.',
      rows: [{ name: '10.0.0.0/16', desc: 'w środku 10.0–10.15', tag: 'kolizja', tone: 'no' }, { name: '10.64.0.0/16', desc: 'poza zakresem firmy', tag: 'dobrze', tone: 'ok' }, { name: 'PrivateLink', desc: 'jedna usługa', tag: 'bez znaczenia', tone: 'net' }],
      note: '/12 kończy się na 10.15.255.255.' }] },
    { plik: 'eks', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Ile podów się zmieści?',
      alt: 'Każdy pod bierze adres z podsieci.',
      rows: [{ name: '/24', desc: '251 adresów', tag: 'mało', tone: 'no' }, { name: '/22', desc: '1019 adresów', tag: 'wystarczy', tone: 'ok' }, { name: '/20', desc: '4091 adresów', tag: 'dużo', tone: 'ok' }],
      note: 'Węzły też biorą adresy.' }] },
    { plik: 'rds', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Troje otwartych drzwi',
      alt: 'Baza widoczna z Internetu.',
      rows: [{ name: 'publicly_accessible', desc: 'true', tag: 'zmień na false', tone: 'no' }, { name: 'grupa podsieci', desc: 'publiczna', tag: 'zmień na db', tone: 'no' }, { name: 'zapora', desc: '0.0.0.0/0', tag: 'tylko SG app', tone: 'no' }],
      note: 'Zamknij wszystkie, nie tylko jedne.' }] },
    { plik: 'kierunek', pytania: [28, 29, 30, 31, 32, 33, 64, 65, 77], svg: ['warstwy', {
      title: 'Którymi drzwiami?',
      alt: 'Wchodzenie i wychodzenie.',
      rows: [{ name: 'aplikacja → partner', desc: 'NAT', tag: '198.51.100.20', tone: 'ok' }, { name: 'partner → aplikacja', desc: 'ALB', tag: 'otwarte', tone: 'ok' }, { name: 'partner → NAT', desc: 'nie zna rozmowy', tag: 'cisza', tone: 'no' }],
      note: 'Do allowlisty partnera: adres NAT.' }] },
    { plik: 'lambda', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Gdzie postawić Lambdę?',
      alt: 'Musi wołać API z Internetu.',
      rows: [{ name: 'poza VPC', desc: 'sieć AWS', tag: 'wyjdzie', tone: 'ok' }, { name: 'podsieć publiczna', desc: 'brak publicznego IP', tag: 'nie wyjdzie', tone: 'no' }, { name: 'prywatna z NAT', desc: 'adres NAT', tag: 'wyjdzie', tone: 'ok' }],
      note: 'Podłącz do VPC tylko, gdy musi.' }] },
    { plik: 'dns', pytania: [37, 38, 39, 52, 53, 54], svg: ['warstwy', {
      title: 'Dokąd prowadzi nazwa usługi?',
      alt: 'Interface endpoint.',
      rows: [{ name: 'prywatny DNS wyłączony', desc: 'adres publiczny', tag: 'przez NAT', tone: 'no' }, { name: 'prywatny DNS włączony', desc: 'adres 10.x', tag: 'przez endpoint', tone: 'ok' }],
      note: 'Sprawdzisz to przez nslookup z instancji.' }] },
    { plik: 'role', pytania: [40, 41, 42, 46, 47, 48, 61, 66, 75], svg: ['warstwy', {
      title: 'Trasa mówi, jaka to podsieć',
      alt: 'Cel dla 0.0.0.0/0.',
      rows: [{ name: 'igw-…', desc: 'publiczna', tag: 'ALB, NAT', tone: 'net' }, { name: 'nat-…', desc: 'prywatna z wyjściem', tag: 'aplikacje', tone: 'ok' }, { name: 'brak', desc: 'izolowana, tylko local', tag: 'baza', tone: 'host' }],
      note: 'Nazwa i tag nie mają znaczenia.' }] },
    { plik: 'sdk', pytania: [49, 50, 51, 94], svg: ['przeplyw', {
      title: 'Dlaczego start trwa 2 minuty?',
      alt: 'Brak drogi do Secrets Manager.',
      steps: [{ code: 'próba 1', lines: ['cisza', 'timeout'], tone: 'no' }, { code: 'próba 2', lines: ['cisza', 'timeout'], tone: 'no' }, { code: 'próba 3', lines: ['cisza', 'timeout'], tone: 'no' }, { code: 'błąd', lines: ['dopiero po', '2 minutach'], tone: 'host' }],
      note: 'Skróć limity SDK i dodaj endpoint.' }] },
    { plik: 'bastion', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Jak wejść na serwer?',
      alt: 'Instancja w podsieci prywatnej.',
      rows: [{ name: 'SSH z domu', desc: 'brak publicznego adresu', tag: 'nie dojdzie', tone: 'no' }, { name: 'publiczny bastion', desc: 'port 22 na świat', tag: 'ryzyko', tone: 'host' }, { name: 'Session Manager', desc: 'instancja sama dzwoni', tag: 'bez portu 22', tone: 'ok' }],
      note: 'Session Manager też wymaga wyjścia lub endpointów.' }] },
    { plik: 'rezerwa', pytania: [67, 68, 69, 70, 81, 82], svg: ['warstwy', {
      title: 'Które adresy zabiera AWS?',
      alt: '10.0.1.0/24',
      rows: [{ name: '10.0.1.0', desc: 'sieć', tag: 'zajęty', tone: 'no' }, { name: '10.0.1.1', desc: 'router VPC', tag: 'zajęty', tone: 'no' }, { name: '10.0.1.2', desc: 'DNS', tag: 'zajęty', tone: 'no' }, { name: '10.0.1.3', desc: 'na zapas', tag: 'zajęty', tone: 'no' }, { name: '10.0.1.255', desc: 'rozgłoszeniowy', tag: 'zajęty', tone: 'no' }],
      note: '256 − 5 = 251, a w /28: 16 − 5 = 11.' }] },
    { plik: 'prefiks', pytania: [78, 87, 88], svg: ['warstwy', {
      title: 'Która trasa wygra?',
      alt: 'Z priv-a do S3 (203.0.113.200).',
      rows: [{ name: '203.0.113.128/25', desc: 'endpoint S3', tag: 'wygrywa', tone: 'ok' }, { name: '0.0.0.0/0', desc: 'NAT', tag: 'przegrywa', tone: 'host' }],
      note: 'Dokładniejsza trasa zawsze wygrywa.' }] },
    { plik: 'cisza', pytania: [80, 97, 98], svg: ['warstwy', {
      title: 'Brak trasy czy zapora?',
      alt: 'Oba dają timeout.',
      rows: [{ name: 'Flow Logs: REJECT', desc: 'zapora', tag: 'SG lub NACL', tone: 'host' }, { name: 'tablica: brak 0.0.0.0/0', desc: 'nie ma drogi', tag: 'trasa', tone: 'no' }, { name: 'Reachability Analyzer', desc: 'powie wprost', tag: 'bez ruchu', tone: 'ok' }],
      note: 'Connection refused przysłałby dopiero cel.' }] },
    { plik: 'link', pytania: [92], svg: ['warstwy', {
      title: 'Ile otwierasz sąsiadowi?',
      alt: 'Dostęp do jednej bazy.',
      rows: [{ name: 'peering', desc: 'droga do całej sieci', tag: 'pilnuje zapora', tone: 'host' }, { name: 'PrivateLink', desc: 'jedna usługa', tag: 'nic więcej', tone: 'ok' }],
      note: 'PrivateLink działa w jedną stronę.' }] },
  ],
  '09': [
    { plik: 'powrot', pytania: [1, 2, 3, 73, 78, 79, 81, 82, 86], svg: ['przeplyw', {
      title: 'Gdzie ginie odpowiedź?',
      alt: 'NACL: tylko port 5432.',
      steps: [{ code: 'app', lines: ['z portu', '50000'], tone: 'net' }, { code: 'db', lines: ['pytanie', 'przyjęte'], tone: 'ok' }, { code: 'NACL db', lines: ['odpowiedź na', '50000: DENY'], tone: 'no' }, { code: 'app', lines: ['czeka', '3 s: timeout'], tone: 'no' }],
      note: 'Otwórz na wyjściu porty 1024–65535.' }] },
    { plik: 'kolejnosc', pytania: [4, 5, 6, 66, 67, 83, 84, 98], svg: ['warstwy', {
      title: 'Kto pierwszy, ten decyduje',
      alt: 'NACL z wariantu C.',
      rows: [{ name: '90 deny', desc: 'pasuje', tag: '5 pakietów', tone: 'no' }, { name: '100 allow', desc: 'nikt tu nie dochodzi', tag: '0 pakietów', tone: 'host' }, { name: '* deny', desc: 'nikt tu nie dochodzi', tag: '0 pakietów', tone: 'host' }],
      note: 'Mniejszy numer jest czytany wcześniej.' }] },
    { plik: 'grupa', pytania: [7, 8, 9, 28, 29, 30, 70, 92], svg: ['warstwy', {
      title: 'Kogo wpuści reguła „z sg-app”?',
      alt: 'Baza, port 5432.',
      rows: [{ name: 'zadanie z sg-app', desc: 'dowolny adres', tag: 'wejdzie', tone: 'ok' }, { name: 'zadanie z sg-web', desc: 'ta sama podsieć', tag: 'nie wejdzie', tone: 'no' }, { name: 'nowa instancja z sg-app', desc: 'nowy adres', tag: 'wejdzie', tone: 'ok' }],
      note: 'Grupa działa jak wejściówka.' }] },
    { plik: 'nowy', pytania: [10, 11, 12, 77], svg: ['warstwy', {
      title: 'Jaki jest NACL na starcie?',
      alt: 'Bez żadnych zmian.',
      rows: [{ name: 'domyślny', desc: '100 allow all', tag: 'wszystko wolno', tone: 'host' }, { name: 'własny', desc: 'tylko * deny', tag: 'nic nie wolno', tone: 'no' }],
      note: 'We własnym dopisz obie strony.' }] },
    { plik: 'porty', pytania: [13, 14, 15, 68, 69], svg: ['warstwy', {
      title: 'Skąd dzwoni klient?',
      alt: 'Porty efemeryczne.',
      rows: [{ name: 'Linux', desc: '32768–60999', tag: 'część', tone: 'host' }, { name: 'Windows', desc: '49152–65535', tag: 'część', tone: 'host' }, { name: 'NAT, load balancer', desc: '1024–65535', tag: 'szeroko', tone: 'host' }, { name: 'reguła NACL', desc: '1024–65535', tag: 'obejmie każdego', tone: 'ok' }],
      note: 'Zakres jednego systemu odetnie resztę.' }] },
    { plik: 'nat', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Kto odpowiada: NAT czy serwer?',
      alt: 'Droga powrotna z Internetu.',
      steps: [{ code: 'serwer', lines: ['203.0.113.50', 'odpowiada'], tone: 'net' }, { code: 'NAT', lines: ['oddaje', 'instancji'], tone: 'ok' }, { code: 'NACL', lines: ['źródło:', '203.0.113.50'], tone: 'host' }, { code: 'instancja', lines: ['trzeba wpuścić', '1024–65535'], tone: 'ok' }],
      note: 'NACL widzi adres serwera, nie NAT.' }] },
    { plik: 'swiat', pytania: [19, 20, 21, 22, 23, 24], svg: ['warstwy', {
      title: 'Co widzi skaner?',
      alt: 'Źródło 0.0.0.0/0.',
      rows: [{ name: '5432 dla świata', desc: 'baza', tag: 'tylko hasło', tone: 'no' }, { name: '22 dla świata', desc: 'SSH', tag: 'ciągłe próby', tone: 'no' }, { name: '5432 z sg-app', desc: 'baza', tag: 'nic nie widać', tone: 'ok' }, { name: 'Session Manager', desc: 'brak portu 22', tag: 'nic nie widać', tone: 'ok' }],
      note: 'Sprawdź też ::/0, czyli IPv6.' }] },
    { plik: 'egress', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Dokąd może wyjść aplikacja?',
      alt: 'Zawężone wyjście w SG.',
      rows: [{ name: 'baza', desc: 'na liście', tag: 'wyjdzie', tone: 'ok' }, { name: 'partner', desc: 'brak na liście', tag: 'cisza', tone: 'no' }, { name: 'partner', desc: 'dopisany, port 443', tag: 'wyjdzie', tone: 'ok' }],
      note: 'Reguły wejścia nie mają tu znaczenia.' }] },
    { plik: 'limit', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Ile reguł zmieści NACL?',
      alt: 'Na jeden kierunek.',
      rows: [{ name: 'domyślnie', desc: '20', tag: 'limit', tone: 'host' }, { name: 'po prośbie', desc: '40', tag: 'więcej nie można', tone: 'no' }, { name: 'połączone zakresy', desc: '2 × /25 to jeden /24', tag: 'mniej reguł', tone: 'ok' }],
      note: 'Szczegóły trzymaj w SG.' }] },
    { plik: 'brak', pytania: [34, 35, 36, 88, 95], svg: ['warstwy', {
      title: 'Co mówi zapis?',
      alt: 'Połączenie nie działa.',
      rows: [{ name: 'REJECT na wejściu', desc: 'SG lub NACL', tag: 'zapora', tone: 'no' }, { name: 'REJECT na wyjściu', desc: 'NACL', tag: 'zapora', tone: 'no' }, { name: 'sam ACCEPT', desc: 'trasa lub aplikacja', tag: 'to nie zapora', tone: 'host' }],
      note: 'Brak REJECT to też wskazówka.' }] },
    { plik: 'czas', pytania: [37, 38, 39, 74], svg: ['warstwy', {
      title: 'Kiedy zobaczysz rekord?',
      alt: 'Zdarzenie o 12:00.',
      rows: [{ name: 'okno 10 min', desc: 'zapis po oknie', tag: 'około 12:10', tone: 'host' }, { name: 'okno 1 min', desc: 'zapis po oknie', tag: 'około 12:01', tone: 'ok' }],
      note: 'Do tego dolicz czas dostarczenia.' }] },
    { plik: 'alb', pytania: [40, 41, 42, 89, 90], svg: ['warstwy', {
      title: 'Cztery reguły NACL aplikacji',
      alt: 'ALB → app:8080, app → db:5432.',
      rows: [{ name: 'wejście z ALB', desc: '8080', tag: 'pytanie ALB', tone: 'ok' }, { name: 'wyjście do ALB', desc: '1024–65535', tag: 'odpowiedź', tone: 'host' }, { name: 'wyjście do db', desc: '5432', tag: 'pytanie do bazy', tone: 'ok' }, { name: 'wejście z db', desc: '1024–65535', tag: 'odpowiedź', tone: 'host' }],
      note: 'Najczęściej brakuje odpowiedzi.' }] },
    { plik: 'dwie', pytania: [43, 44, 45, 61, 62, 63, 64, 65, 91, 97], svg: ['warstwy', {
      title: 'SG i NACL',
      alt: 'Dwie różne zapory.',
      rows: [{ name: 'gdzie', desc: 'SG: karta sieciowa', tag: 'NACL: podsieć', tone: 'net' }, { name: 'pamięć', desc: 'SG: pamięta', tag: 'NACL: nie', tone: 'ok' }, { name: 'zakaz', desc: 'SG: tylko zgody', tag: 'NACL: deny', tone: 'host' }, { name: 'kolejność', desc: 'SG: suma reguł', tag: 'NACL: numery', tone: 'net' }],
      note: 'Szczegóły w SG, grube zakazy w NACL.' }] },
    { plik: 'refused', pytania: [46, 47, 48, 72], svg: ['warstwy', {
      title: 'Cisza czy odmowa?',
      alt: 'Co widzi Java.',
      rows: [{ name: 'timeout', desc: 'ktoś milczy', tag: 'zapora, trasa', tone: 'no' }, { name: 'refused', desc: 'maszyna odpowiada „nie”', tag: 'baza, port', tone: 'host' }],
      note: 'Refused znaczy: zapory przepuściły.' }] },
    { plik: 'konta', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Baza w innym koncie',
      alt: 'Połączenie przez peering.',
      rows: [{ name: 'sama nazwa grupy', desc: 'konto jej nie zna', tag: 'błąd', tone: 'no' }, { name: 'numer konta i grupa', desc: 'peering w regionie', tag: 'działa', tone: 'ok' }, { name: 'CIDR partnera', desc: 'zakres adresów', tag: 'działa', tone: 'ok' }],
      note: 'Sprawdź wyjście u nas i wejście u nich.' }] },
    { plik: 'karta', pytania: [52, 53, 54, 55, 56, 57, 87], svg: ['warstwy', {
      title: 'Czyją grupę widzi baza?',
      alt: 'Każdy ma inną kartę.',
      rows: [{ name: 'zwykły pod w EKS', desc: 'karta węzła', tag: 'grupa węzła', tone: 'host' }, { name: 'pod z SG for Pods', desc: 'własna karta', tag: 'grupa poda', tone: 'ok' }, { name: 'zadanie ECS awsvpc', desc: 'własna karta', tag: 'grupa zadania', tone: 'ok' }, { name: 'Lambda w VPC', desc: 'własna karta', tag: 'grupa funkcji', tone: 'ok' }],
      note: 'Do reguły bazy wpisz tę grupę.' }] },
    { plik: 'drift', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Dlaczego reguła zniknęła?',
      alt: 'Konsola i Terraform.',
      steps: [{ code: 'konsola', lines: ['reguła', 'dodana ręcznie'], tone: 'host' }, { code: 'kod', lines: ['nic o niej', 'nie wie'], tone: 'net' }, { code: 'apply', lines: ['przywraca', 'stan z kodu'], tone: 'no' }, { code: 'reguła', lines: ['dopisz', 'do kodu'], tone: 'ok' }],
      note: 'terraform plan pokaże to wcześniej.' }] },
    { plik: 'cztery', pytania: [71, 80], svg: ['warstwy', {
      title: 'Ile reguł na jedną rozmowę?',
      alt: 'app → db:5432, dwie podsieci.',
      rows: [{ name: 'NACL', desc: 'pytanie: 2, odpowiedź: 2', tag: '4', tone: 'host' }, { name: 'SG', desc: 'wyjście app, wejście db', tag: '2', tone: 'ok' }],
      note: 'SG sama przepuszcza odpowiedzi.' }] },
    { plik: 'rekord', pytania: [75, 76, 85, 93, 94], svg: ['warstwy', {
      title: 'Jak czytać rekord?',
      alt: 'Odpowiedź z wariantu A.',
      rows: [{ name: '10.0.21.10, port 5432', desc: 'źródło', tag: 'mówi baza', tone: 'net' }, { name: '10.0.11.10, port 50000', desc: 'cel', tag: 'do aplikacji', tone: 'net' }, { name: '6', desc: 'protokół', tag: 'TCP', tone: 'ok' }, { name: 'REJECT', desc: 'akcja', tag: 'odrzucony', tone: 'no' }, { name: 'OK', desc: 'stan zapisu', tag: 'nie pakietu', tone: 'host' }],
      note: 'Treści pakietu tu nie ma.' }] },
    { plik: 'para', pytania: [96, 99, 100], svg: ['warstwy', {
      title: 'A czy D?',
      alt: 'Klient w obu ma timeout.',
      rows: [{ name: 'A na karcie bazy', desc: 'ACCEPT, potem REJECT', tag: 'ginie odpowiedź', tone: 'no' }, { name: 'D na karcie bazy', desc: 'sam REJECT', tag: 'ginie pytanie', tone: 'no' }, { name: 'tcpdump na kliencie', desc: 'SYN i cisza', tag: 'nie rozróżni', tone: 'host' }],
      note: 'Różnicę widać tylko po stronie bazy.' }] },
  ],
  '10': [
    { plik: 'kod', pytania: [1, 2, 3, 46, 47, 48, 55, 56, 57, 63, 64, 65, 66, 81, 82, 95, 96], svg: ['warstwy', {
      title: 'Kto napisał ten błąd?',
      alt: 'Kod ALB i kod celu.',
      rows: [{ name: '500 / 500', desc: 'aplikacja', tag: 'czytaj jej logi', tone: 'net' }, { name: '502 / −', desc: 'rozmowa się urwała', tag: 'keep-alive', tone: 'no' }, { name: '503 / −', desc: 'w grupie nie ma celów', tag: 'target-health', tone: 'no' }, { name: '504 / −', desc: 'cel nie zdążył', tag: 'czas, zapora', tone: 'host' }],
      note: 'Same niezdrowe cele: ALB i tak próbuje (fail open).' }] },
    { plik: 'health', pytania: [4, 5, 6, 70, 85, 86], svg: ['warstwy', {
      title: 'Co ALB uzna za zdrowe?',
      alt: 'Matcher: 200.',
      rows: [{ name: '/', desc: '302 na /login', tag: 'chory', tone: 'no' }, { name: '/actuator/…/readiness', desc: '200', tag: 'zdrowy', tone: 'ok' }, { name: '/, matcher 302', desc: 'zawsze 302', tag: 'fałszywe zdrowie', tone: 'host' }],
      note: 'Pełna ścieżka: /actuator/health/readiness.' }] },
    { plik: 'keepalive', pytania: [7, 8, 9, 68, 79, 83, 84], svg: ['przeplyw', {
      title: 'Dlaczego co drugie to 502?',
      alt: 'Cel zamyka po 1,5 s, żądania co 2 s.',
      steps: [{ code: 'żądanie 1', lines: ['nowe połączenie', '200'], tone: 'ok' }, { code: 'cisza 2 s', lines: ['cel zamknął', 'ALB nie wie'], tone: 'host' }, { code: 'żądanie 2', lines: ['stare połączenie', '502'], tone: 'no' }, { code: 'żądanie 3', lines: ['nowe połączenie', '200'], tone: 'ok' }],
      note: 'Cel ma czekać dłużej niż ALB: 75 s i 60 s.' }] },
    { plik: 'kolejnosc', pytania: [10, 11, 12, 69, 87, 88, 100], svg: ['warstwy', {
      title: 'Kto kończy pierwszy?',
      alt: 'Zamykanie zadania.',
      rows: [{ name: 'graceful', desc: '20 s', tag: 'kończy żądania', tone: 'ok' }, { name: 'stopTimeout', desc: '30 s', tag: 'potem SIGKILL', tone: 'host' }, { name: 'deregistration', desc: '35 s', tag: 'ALB czeka', tone: 'net' }],
      note: 'Bez graceful żądania w toku dostają 502.' }] },
    { plik: 'raport', pytania: [13, 14, 15, 93, 94], svg: ['warstwy', {
      title: 'Raport trwa 90 s',
      alt: 'Limit ciszy 60 s.',
      rows: [{ name: 'czekaj na wynik', desc: '60 s i koniec', tag: '504', tone: 'no' }, { name: 'limit 120 s', desc: 'dziś wystarczy', tag: 'a jutro?', tone: 'host' }, { name: '202 i numer', desc: 'wynik później', tag: 'działa', tone: 'ok' }],
      note: 'Klient odbiera raport osobnym żądaniem.' }] },
    { plik: 'sg', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Czemu Target.Timeout?',
      alt: 'Zapora celu.',
      rows: [{ name: 'wpuszcza klientów', desc: 'a puka ALB', tag: 'cisza', tone: 'no' }, { name: 'wpuszcza adresy ALB', desc: 'te się zmieniają', tag: 'do czasu', tone: 'host' }, { name: 'wpuszcza SG ALB', desc: 'zawsze aktualna', tag: 'działa', tone: 'ok' }],
      note: 'Port musi być portem aplikacji.' }] },
    { plik: 'baza', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Baza padła. Co ze stroną?',
      alt: 'Czy health check pyta o bazę?',
      rows: [{ name: 'tak', desc: 'ECS wymienia zadania', tag: 'nic nie działa', tone: 'no' }, { name: 'nie', desc: 'część funkcji działa', tag: 'lepiej', tone: 'ok' }],
      note: 'Nowe zadania też nie dostaną bazy.' }] },
    { plik: 'wolne', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Dlaczego wdrożenie trwa 6 minut?',
      alt: 'Żądania trwają 1 s.',
      rows: [{ name: '300 s (domyślnie)', desc: 'ALB czeka 5 minut', tag: 'wolno', tone: 'no' }, { name: '30 s', desc: 'z zapasem', tag: 'dobrze', tone: 'ok' }, { name: '0 s', desc: 'urywa rozmowy', tag: '502', tone: 'no' }],
      note: 'To deregistration delay.' }] },
    { plik: 'adres', pytania: [25, 26, 27, 71, 72, 97], svg: ['warstwy', {
      title: 'Czyj adres zobaczy aplikacja?',
      alt: 'Klient 203.0.113.77.',
      rows: [{ name: 'ALB', desc: 'adres ALB', tag: 'jest w nagłówku', tone: 'host' }, { name: 'NLB z zachowaniem', desc: 'adres klienta', tag: 'wprost', tone: 'ok' }, { name: 'NLB z PROXY v2', desc: 'adres NLB', tag: 'przed danymi', tone: 'host' }],
      note: 'Nagłówek nazywa się X-Forwarded-For.' }] },
    { plik: 'nlb', pytania: [28, 29, 30, 98], svg: ['warstwy', {
      title: 'Kogo ma wpuścić zapora?',
      alt: 'NLB zachowuje adres klienta.',
      rows: [{ name: 'tylko adres NLB', desc: 'a widać klienta', tag: 'cisza', tone: 'no' }, { name: 'adresy klientów', desc: 'widać klienta', tag: 'działa', tone: 'ok' }, { name: 'SG samego NLB', desc: 'od 2023', tag: 'działa', tone: 'ok' }],
      note: 'Pamiętaj też o health checkach NLB.' }] },
    { plik: 'proxy', pytania: [31, 32, 33, 73, 74, 89, 90], svg: ['warstwy', {
      title: '28 bajtów przed HTTP',
      alt: 'PROXY v2 z laboratorium.',
      rows: [{ name: '12 B', desc: 'podpis z QUIT', tag: 'stały', tone: 'net' }, { name: '4 B', desc: '21 11 000c', tag: 'v2, TCP/IPv4', tone: 'net' }, { name: '8 B', desc: '203.0.113.77, 10.0.11.10', tag: 'adresy', tone: 'ok' }, { name: '4 B', desc: 'c93a, 20fb', tag: '51514, 8443', tone: 'ok' }],
      note: 'Kto tego nie zna, odpowie 400.' }] },
    { plik: 'ws', pytania: [34, 35, 36, 67], svg: ['warstwy', {
      title: 'Kiedy ALB zerwie WebSocket?',
      alt: 'Limit ciszy 60 s.',
      rows: [{ name: 'ping co 30 s', desc: 'cisza najwyżej 30 s', tag: 'działa', tone: 'ok' }, { name: 'ping co 90 s', desc: 'cisza 60 s', tag: 'zerwany', tone: 'no' }, { name: 'brak pingu', desc: 'cisza 60 s', tag: 'zerwany', tone: 'no' }],
      note: 'Liczy się przerwa, nie długość rozmowy.' }] },
    { plik: 'canary', pytania: [37, 38, 39, 76, 78, 80, 91, 92], svg: ['warstwy', {
      title: '10% czego?',
      alt: 'Wagi 90/10.',
      rows: [{ name: 'Route 53', desc: 'odpowiedzi DNS', tag: 'zmiana po TTL', tone: 'host' }, { name: 'ALB', desc: 'żądania', tag: 'zmiana od razu', tone: 'ok' }],
      note: 'Jedna odpowiedź DNS może obsłużyć całą firmę.' }] },
    { plik: 'failover', pytania: [40, 41, 42, 77], svg: ['warstwy', {
      title: 'Skąd Route 53 wie o awarii?',
      alt: 'Główny adres nie działa.',
      rows: [{ name: 'bez health checku', desc: 'uważa, że zdrowy', tag: 'stary adres', tone: 'no' }, { name: 'z health checkiem', desc: 'widzi awarię', tag: 'zapasowy', tone: 'ok' }],
      note: 'Klienci przejdą dopiero po TTL.' }] },
    { plik: 'apex', pytania: [43, 44, 45, 75], svg: ['warstwy', {
      title: 'Co wpisać do DNS?',
      alt: 'Nazwa ma prowadzić do ALB.',
      rows: [{ name: 'example.com, CNAME', desc: 'zasady DNS', tag: 'nie wolno', tone: 'no' }, { name: 'www.…, CNAME', desc: 'inna nazwa', tag: 'wolno', tone: 'ok' }, { name: 'example.com, alias', desc: 'Route 53 wstawia adres', tag: 'wolno', tone: 'ok' }],
      note: 'Na wierzchołku strefy są też NS i SOA.' }] },
    { plik: 'gc', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ile wybaczy próg?',
      alt: 'Jedna pauza GC.',
      rows: [{ name: 'próg 1', desc: 'jedna porażka', tag: 'wypada', tone: 'no' }, { name: 'próg 3', desc: 'jedna porażka', tag: 'zostaje', tone: 'ok' }, { name: 'próg 3', desc: 'trzy porażki', tag: 'wypada', tone: 'host' }],
      note: 'Trzy z rzędu to już awaria.' }] },
    { plik: 'lancuch', pytania: [52, 53, 54, 99], svg: ['warstwy', {
      title: 'Kto zamknie ciche połączenie?',
      alt: 'Zawsze ten, kto wysyła żądania.',
      rows: [{ name: 'klient', desc: '50 s', tag: 'pierwszy', tone: 'ok' }, { name: 'ALB', desc: '60 s', tag: 'drugi', tone: 'net' }, { name: 'Tomcat', desc: '75 s', tag: 'ostatni', tone: 'host' }],
      note: 'Odwrotna kolejność daje sporadyczne 502.' }] },
    { plik: 'logi', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co zostanie po 502?',
      alt: 'Tydzień później.',
      rows: [{ name: 'metryki', desc: 'ile było 502', tag: 'bez szczegółów', tone: 'host' }, { name: 'access logi', desc: 'które żądanie i cel', tag: 'w S3', tone: 'ok' }],
      note: 'Access logi są domyślnie wyłączone.' }] },
    { plik: 'albnlb', pytania: [61, 62], svg: ['warstwy', {
      title: 'Co rozumie load balancer?',
      alt: 'ALB i NLB.',
      rows: [{ name: 'ALB', desc: 'host, ścieżka, nagłówki', tag: 'warstwa 7', tone: 'ok' }, { name: 'NLB', desc: 'adres i port', tag: 'warstwa 4', tone: 'net' }],
      note: 'NLB ma stałe adresy, ALB je zmienia.' }] },
  ],
  '11': [
    { plik: 'piec', pytania: [4, 5, 6, 61, 62, 63, 79, 80, 81, 82], svg: ['warstwy', {
      title: 'Pięć przyczyn po kolei',
      alt: 'Objaw przed każdą naprawą.',
      rows: [{ name: '1. DNS', desc: 'stary adres', tag: 'błąd', tone: 'no' }, { name: '2. trasa', desc: 'brak drogi powrotnej', tag: 'timeout', tone: 'no' }, { name: '3. SG', desc: 'tylko port 22', tag: 'timeout', tone: 'no' }, { name: '4. zapora systemu', desc: '8080 zamknięty', tag: 'timeout', tone: 'no' }, { name: '5. bind', desc: '127.0.0.1', tag: 'refused', tone: 'host' }],
      note: 'Po piątej poprawce: 200 OK.' }] },
    { plik: 'dns', pytania: [1, 2, 3, 16, 17, 18, 78, 93, 94], svg: ['warstwy', {
      title: 'Który adres zostanie po stop i start?',
      alt: 'Co wpisać do DNS.',
      rows: [{ name: 'automatyczny adres', desc: 'wraca do puli', tag: 'zmieni się', tone: 'no' }, { name: 'Elastic IP', desc: 'przypisany do konta', tag: 'zostaje', tone: 'ok' }, { name: 'alias do ALB', desc: 'Route 53 pilnuje', tag: 'zawsze aktualny', tone: 'ok' }],
      note: 'Reboot nie zmienia adresu, stop zmienia.' }] },
    { plik: 'bramki', pytania: [7, 8, 9, 10, 11, 12, 83, 84, 100], svg: ['warstwy', {
      title: 'Która zapora zatrzymała?',
      alt: 'Port 8080.',
      rows: [{ name: 'SG', desc: 'Flow Logs: REJECT', tag: 'konsola AWS', tone: 'no' }, { name: 'zapora systemu', desc: 'ACCEPT, SYN w tcpdump', tag: 'w instancji', tone: 'host' }, { name: 'nie doszło do ENI', desc: 'brak zapisu', tag: 'DNS, adres', tone: 'net' }],
      note: 'Zapory systemu konsola AWS nie pokaże.' }] },
    { plik: 'bind', pytania: [13, 14, 15, 95, 96], svg: ['warstwy', {
      title: 'Test, który oszukuje',
      alt: 'Aplikacja na 127.0.0.1:8080.',
      rows: [{ name: 'curl localhost', desc: 'od środka', tag: '200', tone: 'host' }, { name: 'curl adres instancji', desc: 'jak klient', tag: 'refused', tone: 'no' }, { name: 'ss -tlnp', desc: '127.0.0.1:8080', tag: 'widać winę', tone: 'ok' }],
      note: 'Testuj po adresie, nie po localhost.' }] },
    { plik: 'ssm', pytania: [19, 20, 21, 64, 65, 91, 92], svg: ['warstwy', {
      title: 'Czego potrzebuje Session Manager?',
      alt: 'Bez portu 22.',
      rows: [{ name: 'agent SSM', desc: 'program na instancji', tag: 'dzwoni', tone: 'ok' }, { name: 'rola', desc: 'SSMManagedInstanceCore', tag: 'wolno mu', tone: 'ok' }, { name: 'droga na 443', desc: 'NAT lub endpointy', tag: 'dojdzie', tone: 'ok' }],
      note: 'Brak jednej rzeczy: TargetNotConnected.' }] },
    { plik: 'ssh', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Kto widzi port 22?',
      alt: 'Reguła SG.',
      rows: [{ name: '0.0.0.0/0', desc: 'cały świat', tag: 'ciągłe próby', tone: 'no' }, { name: 'port 2222', desc: 'cały świat', tag: 'nadal otwarty', tone: 'host' }, { name: 'brak reguły, SSM', desc: 'nikt', tag: 'spokój', tone: 'ok' }],
      note: 'Sprawdź też ::/0.' }] },
    { plik: 'hop', pytania: [25, 26, 27, 71, 72, 73, 74, 87, 89, 90], svg: ['przeplyw', {
      title: 'Gdzie ginie token?',
      alt: 'Hop limit 1, kontener za mostem.',
      steps: [{ code: 'IMDS', lines: ['wysyła', 'TTL 1'], tone: 'net' }, { code: 'instancja', lines: ['odebrała', 'TTL 1'], tone: 'ok' }, { code: 'przekazanie', lines: ['1 − 1', '= 0'], tone: 'no' }, { code: 'kontener', lines: ['nic nie', 'dostał'], tone: 'no' }],
      note: 'Z hop limit 2 token dochodzi.' }] },
    { plik: 'ssrf', pytania: [28, 29, 30, 67, 68, 69, 70, 75, 85, 86], svg: ['warstwy', {
      title: 'Co ukradnie zwykłe GET?',
      alt: 'Aplikacja pobiera podany adres.',
      rows: [{ name: 'IMDSv1', desc: 'GET wystarczy', tag: 'klucze roli', tone: 'no' }, { name: 'IMDSv2, GET', desc: 'brak tokenu', tag: '401', tone: 'ok' }, { name: 'IMDSv2, PUT i GET', desc: 'token w nagłówku', tag: '200', tone: 'net' }],
      note: 'SSRF zwykle nie wyśle PUT z nagłówkiem.' }] },
    { plik: 'role', pytania: [31, 32, 33, 88, 97, 98], svg: ['warstwy', {
      title: 'Kto dostanie klucze?',
      alt: 'Host z trzema kontenerami.',
      rows: [{ name: 'hop limit 2', desc: 'każdy kontener', tag: 'za szeroko', tone: 'no' }, { name: 'hop limit 1', desc: 'żaden za mostem', tag: 'wąsko', tone: 'ok' }, { name: 'rola zadania', desc: 'każdy swoje', tag: 'najlepiej', tone: 'ok' }],
      note: 'Zawsze wymagaj HttpTokens=required.' }] },
    { plik: 'start', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Kto wstał pierwszy?',
      alt: 'Po restarcie instancji.',
      steps: [{ code: 'system', lines: ['startuje', 'usługi'], tone: 'net' }, { code: 'aplikacja', lines: ['łączy się', 'z bazą'], tone: 'no' }, { code: 'sieć', lines: ['gotowa', 'za późno'], tone: 'host' }, { code: 'po zmianie', lines: ['aplikacja', 'czeka na sieć'], tone: 'ok' }],
      note: 'After i Wants: network-online.target.' }] },
    { plik: 'logi', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Co zostanie po instancji?',
      alt: 'Autoskalowanie ją usunęło.',
      rows: [{ name: 'plik na dysku', desc: 'znika z maszyną', tag: 'nic', tone: 'no' }, { name: 'CloudWatch Agent', desc: 'wysłane na bieżąco', tag: 'logi', tone: 'ok' }],
      note: 'Kopia przy wyłączaniu może nie zdążyć.' }] },
    { plik: 'nacl', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Co mówi para zapisów?',
      alt: 'Karta instancji.',
      rows: [{ name: 'REJECT na wejściu', desc: 'pytanie zatrzymane', tag: 'SG lub NACL', tone: 'no' }, { name: 'ACCEPT i REJECT', desc: 'odpowiedź zatrzymana', tag: 'NACL', tone: 'no' }, { name: 'ACCEPT i ACCEPT', desc: 'zapory przepuściły', tag: 'szukaj dalej', tone: 'ok' }],
      note: 'NACL: na wyjściu 1024–65535.' }] },
    { plik: 'analyzer', pytania: [43, 44, 45, 77], svg: ['warstwy', {
      title: 'Co wie Reachability Analyzer?',
      alt: 'Czyta ustawienia, nie wysyła ruchu.',
      rows: [{ name: 'trasa, SG, NACL', desc: 'sprawdzi', tag: 'wskaże regułę', tone: 'ok' }, { name: 'zapora systemu', desc: 'nie zna', tag: 'sprawdź sam', tone: 'no' }, { name: 'czy aplikacja słucha', desc: 'nie zna', tag: 'sprawdź sam', tone: 'no' }],
      note: 'Zielony wynik to jeszcze nie działająca strona.' }] },
    { plik: 'alb', pytania: [46, 47, 48, 49, 50, 51, 99], svg: ['warstwy', {
      title: 'Dlaczego ALB mówi: chory?',
      alt: 'Aplikacja działa.',
      rows: [{ name: 'Target.Timeout', desc: 'SG nie zna ALB', tag: 'reguła z sg-alb', tone: 'no' }, { name: 'refused na 8080', desc: 'aplikacja na 8081', tag: 'jeden port', tone: 'no' }, { name: 'zły kod', desc: 'ścieżka health', tag: 'popraw ścieżkę', tone: 'host' }],
      note: 'Powód pokaże describe-target-health.' }] },
    { plik: 'pliki', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Gdzie ustawić limit plików?',
      alt: 'Usługa systemd.',
      rows: [{ name: 'ulimit w konsoli', desc: 'Twoja sesja', tag: 'nie działa', tone: 'no' }, { name: 'limits.conf', desc: 'logowanie ludzi', tag: 'nie działa', tone: 'no' }, { name: 'LimitNOFILE', desc: 'plik usługi', tag: 'działa', tone: 'ok' }],
      note: 'Sprawdź /proc/PID/limits.' }] },
    { plik: 'sprzatanie', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co cofnąć po incydencie?',
      alt: 'Lista zmian „na chwilę”.',
      rows: [{ name: '8080 dla świata', desc: 'reguła z sg-alb', tag: 'zmień', tone: 'no' }, { name: '22 dla świata', desc: 'SSM', tag: 'usuń', tone: 'no' }, { name: 'firewalld wyłączony', desc: 'włącz z regułą 8080', tag: 'przywróć', tone: 'no' }, { name: 'hop limit 2', desc: 'potrzebny kontenerom?', tag: 'sprawdź', tone: 'host' }],
      note: 'Zapisuj zmiany już w trakcie.' }] },
    { plik: 'eic', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Jak dojść do podsieci prywatnej?',
      alt: 'Bez publicznego adresu.',
      rows: [{ name: 'zwykły Connect', desc: 'z Internetu', tag: 'nie dojdzie', tone: 'no' }, { name: 'Connect Endpoint', desc: 'wejście w VPC, SSH', tag: 'dojdzie', tone: 'ok' }, { name: 'Session Manager', desc: 'bez SSH', tag: 'dojdzie', tone: 'ok' }],
      note: 'Publiczny adres to krok wstecz.' }] },
    { plik: 'adresy', pytania: [66, 76], svg: ['warstwy', {
      title: 'Skąd SDK weźmie klucze?',
      alt: 'Pierwsze trafienie wygrywa.',
      rows: [{ name: '1. zmienne', desc: 'środowiskowe', tag: 'najpierw', tone: 'host' }, { name: '2. profil', desc: 'plik', tag: 'potem', tone: 'host' }, { name: '3. rola zadania', desc: 'ECS, EKS', tag: 'potem', tone: 'ok' }, { name: '4. IMDS', desc: '169.254.169.254', tag: 'na końcu', tone: 'net' }],
      note: 'Stara zmienna zasłoni dobrą rolę.' }] },
  ],
  '12': [
    { plik: 'etapy', pytania: [58, 59, 71, 72, 80, 91], svg: ['warstwy', {
      title: 'Cztery naprawy, cztery przyczyny',
      alt: 'Co działa po każdej naprawie.',
      rows: [{ name: 'stan zastany', desc: 'działa tylko ALB', tag: 'baza −, świat −', tone: 'no' }, { name: '1. trasa do NAT', desc: 'bez zmiany objawu', tag: 'baza −, świat −', tone: 'host' }, { name: '2. NAT publiczny', desc: 'wraca Internet', tag: 'baza −, świat +', tone: 'net' }, { name: '3. SG bazy', desc: 'bez zmiany objawu', tag: 'baza −, świat +', tone: 'host' }, { name: '4. NACL bazy', desc: 'wraca baza', tag: 'baza +, świat +', tone: 'ok' }],
      note: 'Dwie naprawy nic nie zmieniły, a były potrzebne.' }] },
    { plik: 'igw', pytania: [1, 2, 3, 62, 66, 78, 83, 84], svg: ['warstwy', {
      title: 'Którędy z podsieci prywatnej?',
      alt: '0.0.0.0/0 w tablicy aplikacji.',
      rows: [{ name: 'do IGW', desc: 'brak publicznego IP', tag: 'przepada', tone: 'no' }, { name: 'do NAT z EIP', desc: 'NAT użycza adresu', tag: 'działa', tone: 'ok' }, { name: 'IGW i EIP instancji', desc: 'aplikacja widoczna', tag: 'obejście', tone: 'host' }],
      note: 'Świat widzi EIP NAT.' }] },
    { plik: 'petla', pytania: [4, 5, 6, 63, 64, 65, 85, 86], svg: ['przeplyw', {
      title: 'NAT w złej podsieci',
      alt: 'Po pierwszej poprawce.',
      steps: [{ code: 'EC2', lines: ['wysyła', 'do NAT'], tone: 'net' }, { code: 'NAT', lines: ['stoi w podsieci', 'aplikacji'], tone: 'host' }, { code: 'tablica app', lines: ['0.0.0.0/0', 'do NAT'], tone: 'no' }, { code: 'znów NAT', lines: ['ruch wraca', 'do siebie'], tone: 'no' }],
      note: 'Stan „available” o tym nie powie.' }] },
    { plik: 'baza', pytania: [7, 8, 9, 10, 11, 12, 16, 17, 18, 67, 68, 69, 87, 88, 89, 90, 95, 96], svg: ['warstwy', {
      title: 'Ten sam timeout, inny dowód',
      alt: 'Flow Logs karty bazy.',
      rows: [{ name: 'przed poprawką SG', desc: 'wejście REJECT', tag: 'winna SG', tone: 'no' }, { name: 'po poprawce SG', desc: 'wejście ACCEPT, wyjście REJECT', tag: 'winna NACL', tone: 'host' }, { name: 'po poprawce NACL', desc: 'ACCEPT i ACCEPT', tag: 'działa', tone: 'ok' }],
      note: 'Zmieniony dowód to krok naprzód.' }] },
    { plik: 'port', pytania: [46, 47, 48, 77, 79], svg: ['przeplyw', {
      title: 'Na jaki port wraca odpowiedź?',
      alt: 'Port klienta 40000.',
      steps: [{ code: 'EC2', lines: ['z portu 40000', 'na 5432'], tone: 'net' }, { code: 'baza', lines: ['z portu 5432', 'na 40000'], tone: 'ok' }, { code: 'NACL', lines: ['wypuszcza tylko', 'na 5432'], tone: 'no' }, { code: 'odpowiedź', lines: ['nie pasuje', 'odrzucona'], tone: 'no' }],
      note: 'Na wyjściu otwórz 1024–65535.' }] },
    { plik: 'czas', pytania: [13, 14, 15, 75, 97], svg: ['warstwy', {
      title: 'Ile czeka użytkownik?',
      alt: 'Sieć milczy.',
      rows: [{ name: 'connectionTimeout 30 s', desc: 'domyślnie', tag: '30 s', tone: 'no' }, { name: 'connectionTimeout 3 s', desc: 'szybki błąd', tag: '3 s', tone: 'ok' }, { name: 'większa pula', desc: 'więcej czekających', tag: '30 s', tone: 'host' }],
      note: 'Krótki limit nie naprawia sieci.' }] },
    { plik: 'drift', pytania: [19, 20, 21, 74], svg: ['przeplyw', {
      title: 'Dlaczego błąd wrócił?',
      alt: 'Naprawa tylko w konsoli.',
      steps: [{ code: 'konsola', lines: ['reguła', 'poprawiona'], tone: 'ok' }, { code: 'kod', lines: ['nadal', 'z błędem'], tone: 'host' }, { code: 'apply', lines: ['robi tak,', 'jak w kodzie'], tone: 'net' }, { code: 'sieć', lines: ['znów', 'z błędem'], tone: 'no' }],
      note: 'terraform plan pokaże to wcześniej.' }] },
    { plik: 'otwarte', pytania: [22, 23, 24, 28, 29, 30, 76], svg: ['warstwy', {
      title: 'Działa. Ale jakim kosztem?',
      alt: 'Naprawy po omacku.',
      rows: [{ name: '0.0.0.0/0 do bazy', desc: 'łączy się każdy', tag: 'dziura', tone: 'no' }, { name: 'EIP na instancji', desc: 'ominięty ALB', tag: 'dziura', tone: 'no' }, { name: '5432 od sg-app', desc: 'tylko aplikacja', tag: 'dobrze', tone: 'ok' }],
      note: 'Działa to nie to samo co naprawione.' }] },
    { plik: 'izolacja', pytania: [25, 26, 27, 70, 93, 94], svg: ['warstwy', {
      title: 'Kiedy „brak drogi” to sukces?',
      alt: 'Testy po wdrożeniu.',
      rows: [{ name: 'ALB do aplikacji', desc: 'ma być', tag: 'droga jest', tone: 'ok' }, { name: 'aplikacja do bazy', desc: 'ma być', tag: 'droga jest', tone: 'ok' }, { name: 'baza do Internetu', desc: 'ma nie być', tag: 'brak drogi', tone: 'host' }, { name: 'Internet do aplikacji', desc: 'z pominięciem ALB', tag: 'brak drogi', tone: 'host' }],
      note: 'Dwa ostatnie mają się nie udać.' }] },
    { plik: 'testy', pytania: [34, 35, 36, 37, 38, 39, 73, 92, 98], svg: ['warstwy', {
      title: 'Który test to złapie?',
      alt: 'Zepsuta droga do bazy.',
      rows: [{ name: '/health przez ALB', desc: 'aplikacja żyje', tag: 'zielony', tone: 'no' }, { name: 'Reachability Analyzer', desc: 'ustawienia sieci', tag: 'czerwony', tone: 'ok' }, { name: 'readiness z bazą', desc: 'prawdziwe połączenie', tag: 'czerwony', tone: 'ok' }],
      note: 'Readiness z bazą stosuj z rozwagą.' }] },
    { plik: 'strefy', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Działa w AZ-a, w AZ-b nie',
      alt: 'Tablice obu stref.',
      rows: [{ name: 'AZ-a', desc: '0.0.0.0/0 do swojego NAT', tag: 'działa', tone: 'ok' }, { name: 'AZ-b', desc: 'trasy brak lub zła', tag: 'cisza', tone: 'no' }, { name: 'po zmianie', desc: 'każda strefa ma swój NAT', tag: 'działają obie', tone: 'ok' }],
      note: 'Porównaj tablice obok siebie.' }] },
    { plik: 'macierz', pytania: [61, 81, 82], svg: ['warstwy', {
      title: 'Co mówi działający ALB?',
      alt: 'ALB OK, baza i Internet nie.',
      rows: [{ name: 'IGW, ALB, aplikacja', desc: 'leżą na dobrej drodze', tag: 'wykluczone', tone: 'ok' }, { name: 'droga do bazy', desc: 'SG, NACL', tag: 'sprawdź', tone: 'no' }, { name: 'droga do Internetu', desc: 'trasa, NAT', tag: 'sprawdź', tone: 'no' }],
      note: 'Dwie drogi badaj osobno.' }] },
    { plik: 'dns', pytania: [49, 50, 51, 52, 53, 54], svg: ['warstwy', {
      title: 'Nazwa działa, połączenie nie',
      alt: 'Sprawdzaj po kolei.',
      rows: [{ name: 'getent hosts', desc: 'jest adres', tag: 'DNS dobry', tone: 'ok' }, { name: 'nc na 5432', desc: 'cisza', tag: 'zapora lub trasa', tone: 'no' }, { name: 'wyjście aplikacji', desc: 'SG, NACL', tag: 'sprawdź', tone: 'host' }, { name: 'wejście do bazy', desc: 'SG, NACL', tag: 'sprawdź', tone: 'host' }],
      note: 'Potem to samo dla drogi powrotnej.' }] },
    { plik: 'slady', pytania: [31, 32, 33, 55, 56, 57], svg: ['warstwy', {
      title: 'Co zostanie po restarcie?',
      alt: 'Instancja aplikacji.',
      rows: [{ name: 'zła reguła i trasa', desc: 'są poza instancją', tag: 'zostają', tone: 'no' }, { name: 'logi na instancji', desc: 'mogą zniknąć', tag: 'zabierz przed', tone: 'host' }, { name: 'Flow Logs', desc: 'zapisane w AWS', tag: 'zostają', tone: 'ok' }],
      note: 'Flow Logs trzeba włączyć wcześniej.' }] },
    { plik: 'partner', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Partner odrzuca, sieć działa',
      alt: 'Lista dozwolonych adresów.',
      rows: [{ name: 'stary EIP NAT', desc: 'jest na liście', tag: 'już nieużywany', tone: 'host' }, { name: 'nowy EIP NAT', desc: 'nie ma go na liście', tag: 'odmowa', tone: 'no' }, { name: 'po zgłoszeniu', desc: 'jest na liście', tag: 'działa', tone: 'ok' }],
      note: 'Najlepiej zachowaj EIP przy migracji.' }] },
    { plik: 'narzedzia', pytania: [99, 100], svg: ['warstwy', {
      title: 'To samo w AWS',
      alt: 'Symulator i prawdziwa chmura.',
      rows: [{ name: 'liczniki reguł', desc: 'VPC Flow Logs', tag: 'co odrzucono', tone: 'ok' }, { name: 'ip route get', desc: 'Reachability Analyzer', tag: 'którędy', tone: 'ok' }, { name: 'tcpdump', desc: 'Traffic Mirroring', tag: 'kopia pakietów', tone: 'net' }],
      note: 'Na EC2 tcpdump działa zwyczajnie.' }] },
  ],
};
