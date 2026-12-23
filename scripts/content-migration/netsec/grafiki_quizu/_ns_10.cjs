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
};
