module.exports = {
  '01': [
    { plik: 'brama254', pytania: [1, 2, 3, 83, 84], svg: ['przeplyw', {
      title: 'Dlaczego 172.16.5.5 nie odpowiada?',
      alt: 'Brama domyślna działa, ale to nie ta.',
      steps: [{ code: '172.16.5.5', lines: ['trasa', '172.16.0.0/16'], tone: 'net' }, { code: 'via 10.50.0.254', lines: ['brama', 'z tablicy'], tone: 'host' }, { code: 'ARP', lines: ['kto ma', 'ten adres?'], tone: 'host' }, { code: 'cisza', lines: ['stan', 'INCOMPLETE'], tone: 'no' }],
      note: 'Pierwszy pakiet nawet nie wyszedł.' }] },
    { plik: 'nosnik', pytania: [4, 5, 6, 62, 87], svg: ['warstwy', {
      title: 'Czy karta naprawdę działa?',
      alt: 'Flagi z ip link.',
      rows: [{ name: 'UP i LOWER_UP', desc: 'włączona i ma sygnał', tag: 'działa', tone: 'ok' }, { name: 'samo UP', desc: 'włączona, brak sygnału', tag: 'kabel, port', tone: 'no' }, { name: 'brak obu', desc: 'wyłączona', tag: 'ip link set up', tone: 'host' }],
      note: 'Bez sygnału nie sprawdzaj jeszcze tras.' }] },
    { plik: 'vpn', pytania: [7, 8, 9, 93], svg: ['warstwy', {
      title: 'Dlaczego VPN wygrywa z default?',
      alt: 'Cel: 8.8.8.8.',
      rows: [{ name: '0.0.0.0/1 przez tun0', desc: 'adresy do 127, dokładniejsza', tag: 'wygrywa', tone: 'ok' }, { name: '128.0.0.0/1 przez tun0', desc: 'adresy od 128', tag: 'nie pasuje', tone: 'brak' }, { name: 'default przez eth0', desc: '/0, najmniej dokładna', tag: 'przegrywa', tone: 'no' }],
      note: 'Domową drukarkę może objąć trasa VPN.' }] },
    { plik: 'petla', pytania: [94], svg: ['przeplyw', {
      title: 'Po co osobna trasa do serwera VPN?',
      alt: 'Serwer VPN przez eth0, /32.',
      steps: [{ code: 'dane', lines: ['aplikacja', 'wysyła'], tone: 'net' }, { code: 'tun0', lines: ['szyfruje', 'i pakuje'], tone: 'host' }, { code: '/32', lines: ['paczka do', 'serwera VPN'], tone: 'ok' }, { code: 'eth0', lines: ['wychodzi', 'na świat'], tone: 'ok' }],
      note: 'Bez /32 paczka wróciłaby do tun0, w kółko.' }] },
    { plik: 'docker', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Gdzie jest 172.17.5.5?',
      alt: 'Dwie sieci o tych samych adresach.',
      rows: [{ name: 'Docker', desc: '172.17.0.0/16 na tym hoście', tag: 'wygrywa', tone: 'no' }, { name: 'firma', desc: '172.17.x.x za VPN', tag: 'niedostępna', tone: 'brak' }, { name: 'po zmianie', desc: 'Docker ma inne adresy', tag: 'działa', tone: 'ok' }],
      note: 'Adresy zmienia się w daemon.json.' }] },
    { plik: 'src', pytania: [13, 14, 15, 78], svg: ['warstwy', {
      title: 'Jakim adresem podpisze się pakiet?',
      alt: 'Baza wpuszcza tylko 192.168.77.0/24.',
      rows: [{ name: 'trasa przez veth-a', desc: 'src 10.50.0.10', tag: 'odmowa', tone: 'no' }, { name: 'reguła albo bind', desc: 'src 192.168.77.1', tag: 'wpuszcza', tone: 'ok' }],
      note: 'Liczy się adres użyty, nie posiadany.' }] },
    { plik: 'metryka', pytania: [16, 17, 18, 66, 82, 95], svg: ['warstwy', {
      title: 'Która z równych tras?',
      alt: 'Cel: 203.0.113.7.',
      rows: [{ name: 'metryka 50', desc: 'via 10.50.0.1', tag: 'używana', tone: 'ok' }, { name: 'metryka 200', desc: 'via 10.50.0.254', tag: 'zapas', tone: 'net' }],
      note: 'Mniejsza liczba wygrywa.' }] },
    { plik: 'wyjatki', pytania: [19, 20, 21, 77, 88], svg: ['warstwy', {
      title: 'Brak trasy czy cicha brama?',
      alt: 'Zmierzone w Javie 21.',
      rows: [{ name: 'brak trasy', desc: 'Network is unreachable', tag: 'od razu', tone: 'no' }, { name: 'brama milczy', desc: 'NoRouteToHostException', tag: 'po ok. 3 s', tone: 'host' }],
      note: 'Czas do błędu podpowiada przyczynę.' }] },
    { plik: 'trwale', pytania: [22, 23, 24, 76], svg: ['warstwy', {
      title: 'Co przetrwa restart?',
      alt: 'Ta sama trasa, dwa miejsca.',
      rows: [{ name: 'ip route add', desc: 'tylko pamięć jądra', tag: 'znika', tone: 'no' }, { name: 'netplan, NetworkManager', desc: 'plik na dysku', tag: 'zostaje', tone: 'ok' }],
      note: 'Polecenie jest dobre do próby.' }] },
    { plik: 'liczniki', pytania: [25, 26, 27, 28, 29, 30, 89, 90], svg: ['warstwy', {
      title: 'errors czy dropped?',
      alt: 'ip -s link, dwa odczyty.',
      rows: [{ name: 'errors', desc: 'pakiet uszkodzony', tag: 'kabel, port', tone: 'no' }, { name: 'dropped', desc: 'pakiet cały, brak miejsca', tag: 'bufory, CPU', tone: 'host' }],
      note: 'Ważne, czy liczba rośnie.' }] },
    { plik: 'rpf', pytania: [31, 32, 33, 55, 56, 57], svg: ['przeplyw', {
      title: 'Dlaczego pakiet z eth1 ginie?',
      alt: 'Dwa łącza, jedna trasa domyślna.',
      steps: [{ code: 'eth1', lines: ['pytanie', 'przychodzi'], tone: 'net' }, { code: 'trasa', lines: ['odpowiedź', 'idzie eth0'], tone: 'host' }, { code: 'rp_filter=1', lines: ['inna droga,', 'odrzuć'], tone: 'no' }, { code: 'reguła from', lines: ['wraca', 'przez eth1'], tone: 'ok' }],
      note: 'Każde łącze potrzebuje własnej tablicy.' }] },
    { plik: 'v4v6', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dwie osobne sieci w jednej karcie',
      alt: 'curl -4 i curl -6.',
      rows: [{ name: 'ip -6 route', desc: 'jest default', tag: 'działa', tone: 'ok' }, { name: 'ip -4 route', desc: 'brak default', tag: 'nie działa', tone: 'no' }],
      note: 'Kabel jest dobry, brakuje części IPv4.' }] },
    { plik: 'duplikat', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Jeden adres, dwa urządzenia',
      alt: 'ip neigh, dwa odczyty.',
      rows: [{ name: '10:00', desc: 'MAC aa:aa', tag: 'serwer', tone: 'ok' }, { name: '10:02', desc: 'MAC bb:bb', tag: 'ktoś inny', tone: 'no' }],
      note: 'Ten sam IP, inny MAC: konflikt.' }] },
    { plik: 'wsl', pytania: [40, 41, 42, 75], svg: ['warstwy', {
      title: 'Kto wejdzie do usługi w WSL2?',
      alt: 'Dwa tryby sieci.',
      rows: [{ name: 'NAT, Ty', desc: 'przez localhost', tag: 'działa', tone: 'ok' }, { name: 'NAT, kolega', desc: 'widzi tylko Windows', tag: 'nie wejdzie', tone: 'no' }, { name: 'mirrored, kolega', desc: 'te same karty co Windows', tag: 'wejdzie', tone: 'ok' }],
      note: 'Sprawdź też zaporę Windows.' }] },
    { plik: 'winmetr', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Którą trasę wybierze Windows?',
      alt: 'Interfejs + trasa, niższa suma.',
      rows: [{ name: 'kabel: 5 + 0', desc: 'suma 5', tag: 'wygrywa', tone: 'no' }, { name: 'VPN: 25 + 0', desc: 'suma 25', tag: 'omijany', tone: 'brak' }, { name: 'VPN ręcznie: 1 + 0', desc: 'suma 1', tag: 'wygrywa', tone: 'ok' }],
      note: 'Liczby przykładowe.' }] },
    { plik: 'mtu', pytania: [46, 47, 48, 80], svg: ['warstwy', {
      title: 'Dlaczego duże pakiety giną?',
      alt: 'Tunel przenosi 1450 bajtów.',
      rows: [{ name: 'mały: 200', desc: 'mieści się', tag: 'przechodzi', tone: 'ok' }, { name: 'duży: 1500', desc: 'za duży', tag: 'ginie', tone: 'no' }, { name: 'po zmianie: 1450', desc: 'w sam raz', tag: 'przechodzi', tone: 'ok' }],
      note: 'ping -s 1422 i 28 nagłówków to 1450.' }] },
    { plik: 'pod', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Droga z poda do bazy w firmie',
      alt: 'Trasa musi być w obie strony.',
      steps: [{ code: 'pod', lines: ['ip route', 'get'], tone: 'net' }, { code: 'węzeł', lines: ['przekazuje', 'dalej'], tone: 'net' }, { code: 'sieć chmury', lines: ['trasa', 'do firmy'], tone: 'no' }, { code: 'baza', lines: ['trasa', 'powrotna'], tone: 'host' }],
      note: 'Trasę dodaje się w chmurze, nie w podzie.' }] },
    { plik: 'json', pytania: [52, 53, 54, 70, 99], svg: ['warstwy', {
      title: 'Tekst czy JSON?',
      alt: 'Skrypt po aktualizacji systemu.',
      rows: [{ name: 'ifconfig', desc: 'układ się zmienia', tag: 'psuje się', tone: 'no' }, { name: 'ip -br', desc: 'krótszy, ale tekst', tag: 'ryzyko', tone: 'host' }, { name: 'ip -j i jq', desc: 'nazwane pola', tag: 'działa', tone: 'ok' }],
      note: 'Tekst jest dla ludzi, JSON dla programów.' }] },
    { plik: 'scope', pytania: [58, 59, 60, 91, 92], svg: ['warstwy', {
      title: 'Dokąd dotrze adres IPv6?',
      alt: 'Adresy z ip -6 addr.',
      rows: [{ name: '::1', desc: 'ten komputer', tag: 'host', tone: 'brak' }, { name: 'fe80::…', desc: 'jeden segment', tag: 'link', tone: 'no' }, { name: '2001:db8:50::10', desc: 'także dalej', tag: 'global', tone: 'ok' }],
      note: 'Router nie przekazuje fe80::.' }] },
    { plik: 'ktore', pytania: [61, 63, 71, 72], svg: ['warstwy', {
      title: 'Które polecenie do czego?',
      alt: 'Po prawej stara nazwa.',
      rows: [{ name: 'ip link', desc: 'karty i sygnał', tag: 'ifconfig', tone: 'net' }, { name: 'ip addr', desc: 'moje adresy', tag: 'ifconfig', tone: 'net' }, { name: 'ip route get', desc: 'droga do celu', tag: 'brak', tone: 'ok' }, { name: 'ip neigh', desc: 'MAC sąsiadów', tag: 'arp', tone: 'net' }],
      note: 'ip route zastępuje route.' }] },
    { plik: 'stany', pytania: [64, 100], svg: ['warstwy', {
      title: 'Co znaczy stan sąsiada?',
      alt: 'ip neigh.',
      rows: [{ name: 'REACHABLE', desc: 'odpowiedział niedawno', tag: 'dobrze', tone: 'ok' }, { name: 'STALE', desc: 'dawno nie sprawdzany', tag: 'normalne', tone: 'net' }, { name: 'INCOMPLETE', desc: 'pytamy, cisza', tag: 'kłopot', tone: 'no' }, { name: 'FAILED', desc: 'nie odpowiedział', tag: 'kłopot', tone: 'no' }],
      note: 'Zacznij od bramy.' }] },
    { plik: 'prefiks', pytania: [65, 81, 96], svg: ['warstwy', {
      title: 'Która trasa pasuje najlepiej?',
      alt: 'Tablica z laboratorium.',
      rows: [{ name: '192.168.77.9', desc: '192.168.77.0/24', tag: 'dummy0', tone: 'net' }, { name: '172.16.5.5', desc: '172.16.0.0/16', tag: '10.50.0.254', tone: 'ok' }, { name: '8.8.8.8', desc: 'tylko default', tag: '10.50.0.1', tone: 'host' }],
      note: 'Im większa liczba po /, tym dokładniej.' }] },
    { plik: 'reguly', pytania: [67, 68, 79, 85, 86], svg: ['warstwy', {
      title: 'Która tablica dla którego adresu?',
      alt: 'Cel: 1.1.1.1. Czytaj od góry.',
      rows: [{ name: '0: local', desc: 'moje własne adresy', tag: 'nie pasuje', tone: 'brak' }, { name: '1000: from 192.168.77', desc: 'tablica 100', tag: 'dla .77.1', tone: 'ok' }, { name: '32766: main', desc: 'wszyscy pozostali', tag: 'dla 10.50.0.10', tone: 'net' }, { name: '32767: default', desc: 'zwykle pusta', tag: 'nie dochodzi', tone: 'brak' }],
      note: 'Pierwsza, która da trasę, kończy szukanie.' }] },
    { plik: 'protok', pytania: [69], svg: ['warstwy', {
      title: 'Skąd wzięła się trasa?',
      alt: 'Słowo po proto.',
      rows: [{ name: 'proto kernel', desc: 'dodana razem z adresem', tag: 'jądro', tone: 'ok' }, { name: 'proto dhcp', desc: 'z serwera DHCP', tag: 'sieć', tone: 'net' }, { name: 'proto static', desc: 'z konfiguracji', tag: 'administrator', tone: 'host' }],
      note: 'scope link znaczy: bez bramy.' }] },
    { plik: 'win', pytania: [73, 74, 97, 98], svg: ['warstwy', {
      title: 'To samo w Windows',
      alt: 'Cztery pytania.',
      rows: [{ name: 'ipconfig /all', desc: 'adresy, DNS, DHCP', tag: 'ip addr', tone: 'net' }, { name: 'Find-NetRoute', desc: 'droga do adresu', tag: 'ip route get', tone: 'ok' }, { name: 'Get-NetNeighbor', desc: 'MAC sąsiadów', tag: 'ip neigh', tone: 'net' }, { name: 'Test-NetConnection', desc: 'czy port odpowiada', tag: 'nc', tone: 'ok' }],
      note: 'Po prawej odpowiednik w Linuksie.' }] },
  ],
};
