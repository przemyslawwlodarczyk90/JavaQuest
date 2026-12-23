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
  '02': [
    { plik: 'zajety', pytania: [1, 2, 3, 77], svg: ['przeplyw', {
      title: 'Kto trzyma port 8080?',
      alt: 'Nowa wersja nie startuje.',
      steps: [{ code: 'bind 8080', lines: ['nowa', 'wersja'], tone: 'net' }, { code: 'zajęte', lines: ['stara', 'jeszcze żyje'], tone: 'no' }, { code: 'ss -tlnp', lines: ['pokazuje', 'PID'], tone: 'host' }, { code: 'stop', lines: ['stara kończy,', 'nowa startuje'], tone: 'ok' }],
      note: 'Najpierw sprawdź, czyj to proces.' }] },
    { plik: 'adres', pytania: [4, 5, 6, 66, 81], svg: ['warstwy', {
      title: 'Kto dodzwoni się do usługi?',
      alt: 'Adres z ss -tlnp.',
      rows: [{ name: '127.0.0.1:9090', desc: 'tylko ten komputer', tag: 'inni: odmowa', tone: 'no' }, { name: '10.60.0.1:9090', desc: 'tylko jedna karta', tag: 'jedna sieć', tone: 'host' }, { name: '0.0.0.0:8080', desc: 'wszystkie karty IPv4', tag: 'wszyscy', tone: 'ok' }],
      note: 'Lokalny test przechodzi zawsze.' }] },
    { plik: 'docker', pytania: [7, 8, 9, 93, 94], svg: ['przeplyw', {
      title: 'Gdzie ginie żądanie do kontenera?',
      alt: 'docker run -p 8080:8080.',
      steps: [{ code: 'host :8080', lines: ['Docker', 'przyjmuje'], tone: 'ok' }, { code: 'eth0', lines: ['wejście', 'do kontenera'], tone: 'ok' }, { code: '127.0.0.1', lines: ['aplikacja słucha', 'gdzie indziej'], tone: 'no' }, { code: '0.0.0.0', lines: ['po zmianie', 'działa'], tone: 'ok' }],
      note: 'Kontener ma własne 127.0.0.1.' }] },
    { plik: 'kolejka', pytania: [10, 11, 12, 78, 79, 82, 83, 84], svg: ['warstwy', {
      title: 'Sześciu klientów, backlog 2',
      alt: 'Port 7070, nikt nie woła accept.',
      rows: [{ name: 'klienci 1, 2', desc: 'miejsca w kolejce', tag: 'ESTAB', tone: 'ok' }, { name: 'klient 3', desc: 'Linux wpuszcza o jednego więcej', tag: 'ESTAB', tone: 'host' }, { name: 'klienci 4, 5, 6', desc: 'ponawiają SYN', tag: 'timeout', tone: 'no' }],
      note: 'Recv-Q 3, Send-Q 2.' }] },
    { plik: 'okno0', pytania: [13, 14, 15, 16, 17, 18, 85, 86], svg: ['przeplyw', {
      title: 'Dlaczego nadawca stoi?',
      alt: 'Liczby z laboratorium.',
      steps: [{ code: 'serwer', lines: ['aplikacja', 'nie czyta'], tone: 'no' }, { code: 'Recv-Q', lines: ['126392 B', 'bufor pełny'], tone: 'host' }, { code: 'okno 0', lines: ['nie', 'wysyłaj'], tone: 'host' }, { code: 'Send-Q', lines: ['23128 B', 'u klienta'], tone: 'net' }],
      note: 'rwnd_limited 98.5% wskazuje odbiorcę.' }] },
    { plik: 'ktowinny', pytania: [19, 20, 21, 52, 53, 54, 87, 88], svg: ['warstwy', {
      title: 'Send-Q rośnie. Kto zawinił?',
      alt: 'Zobacz drugą stronę.',
      rows: [{ name: 'Recv-Q tam pełny', desc: 'odbiorca nie czyta', tag: 'aplikacja', tone: 'host' }, { name: 'Recv-Q tam pusty', desc: 'dane nie dochodzą, retrans', tag: 'sieć', tone: 'no' }],
      note: 'Dla sieci: mtr i tcpdump.' }] },
    { plik: 'porty', pytania: [22, 23, 24, 71, 90, 91, 92], svg: ['przeplyw', {
      title: 'Kiedy skończą się porty?',
      alt: 'Zakres 32768–60999.',
      steps: [{ code: '28232', lines: ['porty', 'razem'], tone: 'net' }, { code: '60 s', lines: ['każdy czeka', 'po zamknięciu'], tone: 'host' }, { code: '470 na s', lines: ['28232 : 60', 'to granica'], tone: 'no' }, { code: 'pula', lines: ['jedno łącze,', 'wiele żądań'], tone: 'ok' }],
      note: 'Limit dotyczy jednego celu.' }] },
    { plik: 'closewait', pytania: [25, 26, 27, 70, 95, 96], svg: ['przeplyw', {
      title: 'Skąd bierze się CLOSE_WAIT?',
      alt: 'Partner zamyka pierwszy.',
      steps: [{ code: 'partner', lines: ['FIN:', 'skończyłem'], tone: 'net' }, { code: 'nasz system', lines: ['ACK,', 'CLOSE_WAIT'], tone: 'host' }, { code: 'nasz kod', lines: ['brak', 'close()'], tone: 'no' }, { code: 'po dniach', lines: ['Too many', 'open files'], tone: 'no' }],
      note: 'try-with-resources zamyka także przy błędzie.' }] },
    { plik: 'sudo', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Dlaczego brak nazwy procesu?',
      alt: 'ss -tlnp na :8080.',
      rows: [{ name: 'zwykły użytkownik', desc: 'port widać', tag: 'bez procesu', tone: 'host' }, { name: 'sudo', desc: 'port i proces', tag: 'java, PID', tone: 'ok' }],
      note: 'Opcja -p była dobra.' }] },
    { plik: 'stosy', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'localhost to dwa adresy',
      alt: 'Port 8080.',
      rows: [{ name: '127.0.0.1', desc: 'IPv4', tag: 'odmowa', tone: 'no' }, { name: '[::1]', desc: 'IPv6', tag: 'działa', tone: 'ok' }],
      note: 'Usługa powinna słuchać na obu.' }] },
    { plik: 'reuse', pytania: [34, 35, 36, 37, 38, 39], svg: ['warstwy', {
      title: 'REUSEADDR czy REUSEPORT?',
      alt: 'Podobne nazwy, inne zadania.',
      rows: [{ name: 'SO_REUSEADDR', desc: 'pomija gniazda TIME_WAIT', tag: 'po restarcie', tone: 'ok' }, { name: 'SO_REUSEPORT', desc: 'kilka procesów na porcie', tag: 'celowo', tone: 'net' }, { name: 'bez opcji', desc: 'ktoś już słucha', tag: 'bind odmówi', tone: 'no' }],
      note: 'Java na Linuksie włącza REUSEADDR sama.' }] },
    { plik: 'obcy', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Nieznany port 4444',
      alt: 'Najpierw ślady, potem usuwanie.',
      steps: [{ code: 'ss -tlnp', lines: ['jaki', 'PID'], tone: 'net' }, { code: 'lsof -p', lines: ['jakie pliki', 'i połączenia'], tone: 'net' }, { code: 'program', lines: ['gdzie leży', 'na dysku'], tone: 'host' }, { code: 'incydent', lines: ['zgłoś,', 'potem usuń'], tone: 'ok' }],
      note: 'Nazwę procesu można podrobić.' }] },
    { plik: 'win', pytania: [43, 44, 45, 76, 99, 100], svg: ['przeplyw', {
      title: 'Port zajęty w Windows',
      alt: 'Od portu do nazwy.',
      steps: [{ code: 'netstat -ano', lines: ['ostatnia', 'kolumna'], tone: 'net' }, { code: 'PID', lines: ['numer', 'procesu'], tone: 'host' }, { code: 'Get-Process', lines: ['nazwa', 'programu'], tone: 'ok' }, { code: 'stop', lines: ['zamknij', 'normalnie'], tone: 'ok' }],
      note: 'Get-NetTCPConnection też zna PID.' }] },
    { plik: 'pula', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dlaczego brakuje połączeń?',
      alt: 'Pula: 10 miejsc.',
      rows: [{ name: '10 zajętych, krótko', desc: 'zwykły szczyt', tag: 'poczekaj', tone: 'host' }, { name: '10 zajętych, długo', desc: 'wolne zapytania', tag: 'limit czasu', tone: 'no' }, { name: 'nigdy nie wracają', desc: 'wyciek w kodzie', tag: 'napraw', tone: 'no' }],
      note: 'Większa pula nie zatrzyma wycieku.' }] },
    { plik: 'synrecv', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Tysiące SYN-RECV',
      alt: 'Trzeci krok nie przychodzi.',
      steps: [{ code: 'SYN', lines: ['ktoś', 'puka'], tone: 'net' }, { code: 'SYN-ACK', lines: ['serwer', 'odpowiada'], tone: 'ok' }, { code: 'cisza', lines: ['czekanie:', 'SYN-RECV'], tone: 'no' }, { code: 'SYN cookies', lines: ['serwer nie', 'pamięta prób'], tone: 'ok' }],
      note: 'Adresy nadawców mogą być podrobione.' }] },
    { plik: 'zlysiec', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Na której sieci słucha serwis?',
      alt: 'Serwer z dwiema kartami.',
      rows: [{ name: 'adres zarządzania', desc: 'klientów tu nie ma', tag: 'źle', tone: 'no' }, { name: 'adres produkcyjny', desc: 'klienci', tag: 'dobrze', tone: 'ok' }, { name: '0.0.0.0', desc: 'obie sieci naraz', tag: 'za szeroko', tone: 'host' }],
      note: 'Popraw adres w konfiguracji.' }] },
    { plik: 'udp', pytania: [58, 59, 60, 61], svg: ['warstwy', {
      title: 'Litera zmienia wynik',
      alt: 'Usługa na UDP.',
      rows: [{ name: 'ss -tlnp', desc: 't: tylko TCP', tag: 'pusto', tone: 'no' }, { name: 'ss -ulnp', desc: 'u: tylko UDP', tag: 'jest', tone: 'ok' }],
      note: 'Ten sam numer w TCP i UDP to dwa porty.' }] },
    { plik: 'kolumny', pytania: [62, 63, 64, 65], svg: ['warstwy', {
      title: 'Te same kolumny, inny sens',
      alt: 'Najpierw sprawdź stan.',
      rows: [{ name: 'LISTEN, Recv-Q', desc: 'ile połączeń czeka', tag: 'sztuki', tone: 'net' }, { name: 'LISTEN, Send-Q', desc: 'ile jest miejsc', tag: 'sztuki', tone: 'net' }, { name: 'ESTAB, Recv-Q', desc: 'program nie odczytał', tag: 'bajty', tone: 'host' }, { name: 'ESTAB, Send-Q', desc: 'brak potwierdzenia', tag: 'bajty', tone: 'host' }],
      note: 'LISTEN liczy ludzi, ESTAB listy.' }] },
    { plik: 'objaw', pytania: [67], svg: ['warstwy', {
      title: 'Odmowa czy cisza?',
      alt: 'Co widzi klient.',
      rows: [{ name: 'RST od razu', desc: 'nikt nie słucha', tag: 'odmowa', tone: 'host' }, { name: 'brak odpowiedzi', desc: 'pakiety giną', tag: 'timeout', tone: 'no' }],
      note: 'Szybki błąd to też informacja.' }] },
    { plik: 'timewait', pytania: [68, 69, 80, 89], svg: ['przeplyw', {
      title: 'Kto czeka w TIME_WAIT?',
      alt: 'W labie zamykał serwer.',
      steps: [{ code: 'serwer', lines: ['FIN,', 'pierwszy'], tone: 'net' }, { code: 'klient', lines: ['FIN,', 'drugi'], tone: 'net' }, { code: 'serwer', lines: ['TIME_WAIT', '60 s'], tone: 'host' }, { code: 'klient', lines: ['od razu', 'wolny'], tone: 'ok' }],
      note: 'Serwer miał 7 takich gniazd, klient 0.' }] },
    { plik: 'tomcat', pytania: [72, 73], svg: ['warstwy', {
      title: 'Trzy limity w Tomcacie',
      alt: 'Domyślne wartości.',
      rows: [{ name: 'max-threads', desc: 'ile żądań naraz', tag: '200', tone: 'net' }, { name: 'max-connections', desc: 'ile otwartych połączeń', tag: '8192', tone: 'net' }, { name: 'accept-count', desc: 'ile czeka w systemie', tag: '100', tone: 'host' }],
      note: 'accept-count przycina jeszcze somaxconn.' }] },
    { plik: 'ssi', pytania: [74, 98], svg: ['warstwy', {
      title: 'Co czytać w ss -tni?',
      alt: 'Klient z laboratorium.',
      rows: [{ name: 'rwnd_limited 98.5%', desc: 'czekał na odbiorcę', tag: 'odbiorca', tone: 'no' }, { name: 'backoff 3', desc: 'pyta, czy jest miejsce', tag: 'odbiorca', tone: 'host' }, { name: 'retrans', desc: 'powtórki, tu brak', tag: 'sieć', tone: 'brak' }],
      note: 'Litera i to szczegóły TCP.' }] },
    { plik: 'lsof', pytania: [75, 97], svg: ['warstwy', {
      title: 'Port czy proces?',
      alt: 'Podobne opcje.',
      rows: [{ name: 'lsof -iTCP:8080', desc: 'port 8080', tag: 'dobrze', tone: 'ok' }, { name: 'lsof -p 8080', desc: 'proces numer 8080', tag: 'co innego', tone: 'no' }, { name: 'ss dport = :5432', desc: 'port zdalny', tag: 'baza', tone: 'net' }, { name: 'ss sport = :8080', desc: 'port lokalny', tag: 'my', tone: 'net' }],
      note: 'd jak cel, s jak źródło.' }] },
  ],
  '03': [
    { plik: 'wzorce', pytania: [1, 4, 5, 40, 71, 72], svg: ['warstwy', {
      title: 'Co znaczą flagi w tcpdump?',
      alt: 'Rozmowa klienta z bazą.',
      rows: [{ name: '[S], [S], [S]', desc: 'cisza, klient ponawia', tag: 'timeout', tone: 'no' }, { name: '[S] potem [R.]', desc: 'nikt nie słucha', tag: 'odmowa', tone: 'host' }, { name: '[S] [S.] [.] [P.]', desc: 'rozmowa trwa', tag: 'działa', tone: 'ok' }, { name: '[S] [S.] [.] [R.]', desc: 'klient zrywa', tag: 'reset', tone: 'no' }],
      note: 'S to SYN, R to reset, kropka to ACK.' }] },
    { plik: 'gdzie', pytania: [2, 3, 43, 44, 45, 85, 86], svg: ['warstwy', {
      title: 'Gdzie zginął pakiet?',
      alt: 'Nagranie po stronie bazy.',
      rows: [{ name: 'brak [S]', desc: 'zginął przed bazą', tag: 'sieć', tone: 'no' }, { name: '[S] bez [S.]', desc: 'doszedł, nikt nie odpowiada', tag: 'serwer', tone: 'host' }, { name: '[S] i [S.]', desc: 'odpowiedź była', tag: 'droga powrotna', tone: 'no' }],
      note: 'Drugie nagranie u klienta to potwierdzi.' }] },
    { plik: 'zapora', pytania: [7, 8, 9, 95, 96], svg: ['przeplyw', {
      title: 'Skąd reset po 30 minutach?',
      alt: 'Połączenie z puli.',
      steps: [{ code: 'cisza', lines: ['30 minut', 'bez ruchu'], tone: 'net' }, { code: 'zapora', lines: ['zapomina', 'połączenie'], tone: 'host' }, { code: 'zapytanie', lines: ['reset', 'albo cisza'], tone: 'no' }, { code: 'maxLifetime', lines: ['25 minut:', 'pula wymienia'], tone: 'ok' }],
      note: 'Zegar puli krótszy niż zegar zapory.' }] },
    { plik: 'pula', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Ile nowych [S] na minutę?',
      alt: 'Port 5432, liczby przykładowe.',
      rows: [{ name: '5', desc: 'połączenia używane ponownie', tag: 'pula działa', tone: 'ok' }, { name: '500', desc: 'nowe na każde zapytanie', tag: 'brak puli', tone: 'no' }],
      note: 'Każde [S] to nowe połączenie.' }] },
    { plik: 'okno', pytania: [13, 14, 15, 73, 74], svg: ['warstwy', {
      title: 'Skąd widać ruch kontenera?',
      alt: 'Trzy miejsca nasłuchu.',
      rows: [{ name: 'eth0 hosta', desc: 'nie zawsze widać', tag: 'złe okno', tone: 'no' }, { name: 'docker0 na hoście', desc: 'eth0 kontenera, bez lo', tag: 'część', tone: 'host' }, { name: '--net container:db', desc: 'eth0 i lo kontenera', tag: 'wszystko', tone: 'ok' }],
      note: 'nsenter -n daje to samo.' }] },
    { plik: 'dropped', pytania: [16, 17, 18, 76], svg: ['przeplyw', {
      title: 'Kto zgubił pakiet?',
      alt: 'packets dropped by kernel.',
      steps: [{ code: 'sieć', lines: ['pakiet', 'doszedł'], tone: 'ok' }, { code: 'aplikacja', lines: ['dostała', 'go'], tone: 'ok' }, { code: 'bufor', lines: ['brak', 'miejsca'], tone: 'no' }, { code: 'plik', lines: ['nie ma', 'pakietu'], tone: 'host' }],
      note: 'Dziurawy jest plik, a nie sieć.' }] },
    { plik: 'rotacja', pytania: [19, 20, 21, 46, 47, 48, 65, 66, 88], svg: ['warstwy', {
      title: 'Dwa rodzaje rotacji',
      alt: 'Sprawdzone na tcpdump.',
      rows: [{ name: 'bez limitu', desc: 'plik rośnie', tag: 'pełny dysk', tone: 'no' }, { name: '-C 100 -W 24', desc: '24 pliki, najstarszy znika', tag: 'w kółko', tone: 'ok' }, { name: '-G 3600 -W 24', desc: '24 pliki, po godzinie', tag: 'potem koniec', tone: 'host' }],
      note: 'Na rzadki błąd wybierz pętlę z -C.' }] },
    { plik: 'snap', pytania: [22, 23, 24, 64, 80, 97, 98], svg: ['warstwy', {
      title: 'Co zostaje z pakietu?',
      alt: 'Nagranie z -i any.',
      rows: [{ name: '-s 96', desc: '72 nagłówki i 24 treści', tag: 'flagi', tone: 'host' }, { name: '-s 0', desc: 'cały pakiet', tag: 'także treść', tone: 'ok' }],
      note: 'Uciętych bajtów nie da się odzyskać.' }] },
    { plik: 'snapsni', pytania: [87], svg: ['warstwy', {
      title: 'Czy zmieści się nazwa serwera?',
      alt: 'ClientHello, pomiar z OpenSSL.',
      rows: [{ name: '0–71', desc: 'nagłówki i flagi', tag: '-s 128 ma', tone: 'ok' }, { name: '72–127', desc: 'początek TLS', tag: '-s 128 ma', tone: 'ok' }, { name: '228–250', desc: 'nazwa serwera', tag: 'ucięta', tone: 'no' }],
      note: 'Po nazwę weź -s 0.' }] },
    { plik: 'nn', pytania: [25, 26, 27, 62], svg: ['warstwy', {
      title: 'Skąd pytania PTR?',
      alt: 'tcpdump bez -n.',
      rows: [{ name: 'bez -n', desc: 'pyta DNS o każdy adres', tag: 'śmieci', tone: 'no' }, { name: '-n', desc: 'adresy jako liczby', tag: 'lepiej', tone: 'host' }, { name: '-nn', desc: 'także porty jako liczby', tag: 'najlepiej', tone: 'ok' }],
      note: 'To ruch tcpdump, nie aplikacji.' }] },
    { plik: 'jezyki', pytania: [28, 29, 30, 61, 82, 90], svg: ['warstwy', {
      title: 'Dwa języki filtrów',
      alt: 'Ruch na porcie 443.',
      rows: [{ name: 'tcp port 443', desc: 'tcpdump, w jądrze', tag: 'przed zapisem', tone: 'ok' }, { name: 'tcp.port == 443', desc: 'Wireshark', tag: 'po zapisie', tone: 'net' }],
      note: 'Kropki i == to Wireshark.' }] },
    { plik: 'obraz', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Gdzie trzymać tcpdump?',
      alt: 'Obraz aplikacji czy osobny.',
      rows: [{ name: 'w obrazie aplikacji', desc: 'gotowy podsłuch dla włamywacza', tag: 'stale', tone: 'no' }, { name: 'w sidecarze', desc: 'znika po badaniu', tag: 'na chwilę', tone: 'ok' }],
      note: 'Obraz aplikacji zostaje mały.' }] },
    { plik: 'cap', pytania: [34, 35, 36, 75], svg: ['warstwy', {
      title: 'Kto może podsłuchiwać?',
      alt: 'Sprawdzone w Dockerze.',
      rows: [{ name: 'root', desc: 'NET_RAW domyślnie', tag: 'działa', tone: 'ok' }, { name: '--cap-drop ALL', desc: 'brak prawa', tag: 'odmowa', tone: 'no' }, { name: 'użytkownik 1000', desc: 'brak prawa', tag: 'odmowa', tone: 'no' }],
      note: 'Prawo daj sidecarowi, nie aplikacji.' }] },
    { plik: 'skan', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Klient czy skaner?',
      alt: 'Same [S] z jednego adresu.',
      rows: [{ name: '5432, 5432, 5432', desc: 'jeden port', tag: 'klient', tone: 'ok' }, { name: '22, 80, 443, 5432', desc: 'port po porcie', tag: 'skaner', tone: 'no' }],
      note: 'Zapytaj, czy to nie dział bezpieczeństwa.' }] },
    { plik: 'czasrst', pytania: [41, 42], svg: ['warstwy', {
      title: 'Ile minęło do [R.]?',
      alt: 'Czas od [S.].',
      rows: [{ name: 'kilka ms', desc: 'test portu albo kod', tag: 'celowo', tone: 'host' }, { name: 'równo 5 s', desc: 'limit czasu klienta', tag: 'ustawienie', tone: 'no' }],
      note: 'Okrągła liczba to zwykle limit.' }] },
    { plik: 'k8s', pytania: [49, 50, 51, 91, 92], svg: ['przeplyw', {
      title: 'Nagranie z poda bez wejścia na węzeł',
      alt: 'Pod działa dalej.',
      steps: [{ code: 'kubectl debug', lines: ['nowy', 'kontener'], tone: 'net' }, { code: 'wspólna sieć', lines: ['tcpdump', '-w plik'], tone: 'ok' }, { code: 'kubectl cp', lines: ['kopiuj,', 'póki działa'], tone: 'host' }, { code: 'koniec', lines: ['kontener', 'się kończy'], tone: 'brak' }],
      note: 'Po tcpdump dopisz sleep, by zdążyć.' }] },
    { plik: 'tls', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co widać w nagraniu TLS?',
      alt: 'Ten sam plik.',
      rows: [{ name: 'bez kluczy', desc: 'Application Data', tag: 'koperty', tone: 'no' }, { name: 'z keys.log', desc: 'żądania i odpowiedzi', tag: 'treść', tone: 'ok' }],
      note: 'Klucze zbieraj przed nagraniem.' }] },
    { plik: 'dostawca', pytania: [55, 56, 57, 99, 100], svg: ['przeplyw', {
      title: 'Zanim wyślesz pcap',
      alt: 'W środku są cudze dane.',
      steps: [{ code: 'zbierz mniej', lines: ['wąski', 'filtr'], tone: 'net' }, { code: 'obejrzyj', lines: ['tokeny,', 'hasła, adresy'], tone: 'host' }, { code: 'zamaskuj', lines: ['wytnij', 'resztę'], tone: 'host' }, { code: 'wyślij', lines: ['w szyfrze,', 'z umową'], tone: 'ok' }],
      note: 'Na serwerze plik ma prawa 600.' }] },
    { plik: 'pktmon', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Nagranie w Windows bez instalacji',
      alt: 'Jako administrator.',
      steps: [{ code: 'pktmon start', lines: ['--capture', '--pkt-size 0'], tone: 'net' }, { code: 'błąd', lines: ['powtórz', 'problem'], tone: 'host' }, { code: 'pktmon stop', lines: ['powstaje', 'PktMon.etl'], tone: 'net' }, { code: 'etl2pcap', lines: ['plik dla', 'Wiresharka'], tone: 'ok' }],
      note: 'Bez --pkt-size 0 dostaniesz 128 bajtów.' }] },
    { plik: 'opcje', pytania: [63, 69, 70], svg: ['warstwy', {
      title: 'Małe i duże litery',
      alt: 'Łatwo je pomylić.',
      rows: [{ name: '-d', desc: 'kod filtra', tag: 'dump', tone: 'net' }, { name: '-D', desc: 'lista kart', tag: 'devices', tone: 'net' }, { name: '-w', desc: 'zapisz plik', tag: 'write', tone: 'ok' }, { name: '-r', desc: 'czytaj plik', tag: 'read', tone: 'ok' }],
      note: 'Liczba pakietów to -c.' }] },
    { plik: 'maska', pytania: [67, 68], svg: ['warstwy', {
      title: '& czy == ?',
      alt: 'Flagi SYN i ACK.',
      rows: [{ name: '& tcp-syn', desc: '[S] i [S.]', tag: 'oba', tone: 'host' }, { name: '== tcp-syn', desc: 'tylko [S]', tag: 'jeden', tone: 'ok' }],
      note: '& pyta „czy jest”, == „czy tylko”.' }] },
    { plik: 'licz', pytania: [77, 78, 83, 84, 89], svg: ['przeplyw', {
      title: 'Skąd 19 pakietów?',
      alt: 'Pełne nagranie ma 96.',
      steps: [{ code: '[S]', lines: ['9', 'prób'], tone: 'net' }, { code: '[S.]', lines: ['9', 'odpowiedzi'], tone: 'ok' }, { code: '[R.]', lines: ['1', 'od klienta'], tone: 'no' }, { code: '19 z 96', lines: ['zostaje 20%,', 'odpada 80%'], tone: 'host' }],
      note: '9 + 9 + 1 = 19.' }] },
    { plik: 'bpf', pytania: [79], svg: ['przeplyw', {
      title: 'Co jądro sprawdza w pakiecie?',
      alt: 'Filtr ma 16 kroków.',
      steps: [{ code: 'IP?', lines: ['typ', 'ramki'], tone: 'net' }, { code: 'TCP?', lines: ['protokół', '6'], tone: 'net' }, { code: '5432?', lines: ['port', 'z obu stron'], tone: 'net' }, { code: 'SYN lub RST?', lines: ['tak:', 'do pliku'], tone: 'ok' }],
      note: 'Jedno „nie” i pakiet odpada.' }] },
    { plik: 'linia', pytania: [93, 94], svg: ['warstwy', {
      title: 'Jak czytać linię tcpdump?',
      alt: 'Oczami bazy.',
      rows: [{ name: 'eth0 In', desc: 'przyszedł do bazy', tag: 'kierunek', tone: 'net' }, { name: '172.27.0.3.55386', desc: 'adres i port klienta', tag: 'kto', tone: 'net' }, { name: 'seq 1', desc: 'zaraz po powitaniu', tag: 'numer', tone: 'host' }, { name: 'length 0', desc: 'bez danych', tag: 'treść', tone: 'brak' }],
      note: 'Klient zerwał, nim coś wysłał.' }] },
    { plik: 'cudz', pytania: [81], svg: ['warstwy', {
      title: 'Po co cudzysłów?',
      alt: 'Filtr z nawiasem.',
      rows: [{ name: 'bez', desc: 'powłoka bierze ( i | dla siebie', tag: 'błąd', tone: 'no' }, { name: 'w cudzysłowie', desc: 'cały filtr trafia do tcpdump', tag: 'działa', tone: 'ok' }],
      note: 'BPF sam cudzysłowu nie potrzebuje.' }] },
  ],
  '04': [
    { plik: 'drut', pytania: [1, 2, 3, 37, 38, 39, 90], svg: ['przeplyw', {
      title: 'Gdzie zmieniła się treść?',
      alt: 'Pole amount.',
      steps: [{ code: 'obiekt', lines: ['48500.00', 'liczba'], tone: 'ok' }, { code: 'biblioteka', lines: ['zapis', 'do JSON'], tone: 'host' }, { code: 'na kablu', lines: ['"48500.00"', 'napis'], tone: 'no' }, { code: 'partner', lines: ['czeka', 'na liczbę'], tone: 'no' }],
      note: 'Log pokazuje początek, partner widzi koniec.' }] },
    { plik: 'redirect', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Gdzie zginął token?',
      alt: 'Przekierowanie na inny adres.',
      steps: [{ code: 'GET', lines: ['z tokenem', 'do a.test'], tone: 'ok' }, { code: '302', lines: ['idź do', 'b.test'], tone: 'host' }, { code: 'GET', lines: ['bez tokenu', 'do b.test'], tone: 'no' }, { code: 'naprawa', lines: ['od razu', 'do b.test'], tone: 'ok' }],
      note: 'Klient celowo nie daje tokenu obcym.' }] },
    { plik: 'random', pytania: [7, 8, 9, 68, 86], svg: ['warstwy', {
      title: 'Które sesje się otworzą?',
      alt: 'Szukaj client_random w keys.log.',
      rows: [{ name: 'a1b2…, sesja 1', desc: 'sprzed włączenia zapisu', tag: 'brak klucza', tone: 'no' }, { name: '77fe…, sesja 2', desc: 'po restarcie', tag: 'jest klucz', tone: 'ok' }],
      note: 'Każda rozmowa ma własny numer.' }] },
    { plik: 'fs', pytania: [10, 11, 12, 64, 87, 88], svg: ['warstwy', {
      title: 'Czym otworzyć nagranie TLS?',
      alt: 'TLS 1.3 albo ECDHE.',
      rows: [{ name: 'klucz prywatny', desc: 'tylko podpisuje', tag: 'nie otworzy', tone: 'no' }, { name: 'certyfikat', desc: 'jest jawny', tag: 'nie otworzy', tone: 'no' }, { name: 'sekret sesji', desc: 'keys.log z tej rozmowy', tag: 'otworzy', tone: 'ok' }],
      note: 'Sekret trzeba zapisać w trakcie.' }] },
    { plik: 'decode', pytania: [13, 14, 15, 49, 50, 51, 61], svg: ['warstwy', {
      title: 'Co zmienia Decode As?',
      alt: 'Port 8443.',
      rows: [{ name: 'przed', desc: 'surowe TCP', tag: 'nieczytelne', tone: 'no' }, { name: '-d …==8443,tls', desc: 'te same bajty jako TLS', tag: 'nazwy pól', tone: 'ok' }, { name: 'treść', desc: 'dalej w szyfrze', tag: 'bez zmian', tone: 'brak' }],
      note: 'Reguła zostaje w profilu, więc potem ją usuń.' }] },
    { plik: 'hpack', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Dlaczego brakuje nagłówków HTTP/2?',
      alt: 'Nagłówek wysłany raz ma potem numer.',
      steps: [{ code: 'żądanie 1', lines: ['authorization', 'dostaje numer 62'], tone: 'ok' }, { code: 'żądanie 2', lines: ['tylko', '62'], tone: 'net' }, { code: 'nagranie', lines: ['od żądania 2', '62 = ?'], tone: 'no' }, { code: 'od początku', lines: ['62 =', 'authorization'], tone: 'ok' }],
      note: 'Nagrywaj od nawiązania połączenia.' }] },
    { plik: 'keylog', pytania: [19, 20, 21, 97, 98], svg: ['przeplyw', {
      title: 'Zapomniany agent na produkcji',
      alt: 'Plik kluczy i nagranie to komplet.',
      steps: [{ code: 'agent', lines: ['zapisuje', 'każdy sekret'], tone: 'no' }, { code: 'keys.log', lines: ['i pcap', 'razem'], tone: 'no' }, { code: 'czytelne', lines: ['tokeny,', 'rachunki'], tone: 'no' }, { code: 'naprawa', lines: ['usuń, zmień', 'tokeny'], tone: 'ok' }],
      note: 'Zapis kluczy tylko na testach.' }] },
    { plik: 'wyciek', pytania: [22, 23, 24, 89], svg: ['przeplyw', {
      title: 'Token wyszedł w załączniku',
      alt: 'Kolejność ma znaczenie.',
      steps: [{ code: 'sprawdź', lines: ['co jest', 'w pliku'], tone: 'net' }, { code: 'unieważnij', lines: ['tokeny', 'od razu'], tone: 'no' }, { code: 'poproś', lines: ['o usunięcie', 'pliku'], tone: 'host' }, { code: 'wyślij', lines: ['wycinek', 'bez danych'], tone: 'ok' }],
      note: 'Maskuj tokeny i numery rachunków.' }] },
    { plik: 'czas', pytania: [25, 26, 27, 99], svg: ['przeplyw', {
      title: 'Gdzie znikają 2 sekundy?',
      alt: 'Przykład z nagrania.',
      steps: [{ code: 'powitanie', lines: ['40 ms', 'droga'], tone: 'ok' }, { code: 'żądanie', lines: ['ACK', 'po 40 ms'], tone: 'ok' }, { code: 'cisza', lines: ['2000 ms', 'serwer liczy'], tone: 'no' }, { code: 'odpowiedź', lines: ['przychodzi', 'od razu'], tone: 'ok' }],
      note: 'Szybki ACK i długa cisza to serwer.' }] },
    { plik: 'straty', pytania: [28, 29, 30, 62], svg: ['warstwy', {
      title: 'Czy to przeciążone łącze?',
      alt: 'Ruch i powtórki na jednym wykresie.',
      rows: [{ name: '10:00, mały ruch', desc: '0 powtórek', tag: 'szybko', tone: 'ok' }, { name: '18:00, duży ruch', desc: '300 powtórek', tag: 'wolno', tone: 'no' }, { name: '23:00, mały ruch', desc: '0 powtórek', tag: 'szybko', tone: 'ok' }],
      note: 'Liczby przykładowe: rosną razem.' }] },
    { plik: 'pasmo', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto zajął łącze?',
      alt: 'Conversations według bajtów.',
      rows: [{ name: 'kopia → magazyn', desc: '40 GB', tag: 'winny', tone: 'no' }, { name: 'laptop → CRM', desc: '200 MB', tag: 'zwykły', tone: 'ok' }, { name: 'telefon → SIP', desc: '5 MB, dużo pakietów', tag: 'zwykły', tone: 'ok' }],
      note: 'Patrz na bajty, nie na pakiety.' }] },
    { plik: 'alert', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Skąd wiadomo, co poszło źle?',
      alt: 'Nieudane powitanie.',
      rows: [{ name: 'TLS 1.2, nagranie', desc: 'alert jawny', tag: 'czytelny', tone: 'ok' }, { name: 'TLS 1.3, nagranie', desc: 'alert zwykle w szyfrze', tag: 'nie widać', tone: 'no' }, { name: 'javax.net.debug', desc: 'widok od środka', tag: 'czytelny', tone: 'ok' }],
      note: 'Żądanie do API jeszcze nie wyszło.' }] },
    { plik: 'keepalive', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Czy połączenia są używane ponownie?',
      alt: '100 żądań.',
      rows: [{ name: '100 ClientHello', desc: 'nowy klient za każdym razem', tag: 'źle', tone: 'no' }, { name: '2 ClientHello', desc: 'wspólny klient', tag: 'dobrze', tone: 'ok' }],
      note: 'Jedno powitanie, wiele żądań.' }] },
    { plik: 'alpn', pytania: [43, 44, 45, 95, 96], svg: ['warstwy', {
      title: 'Kto wybiera HTTP/2?',
      alt: 'ALPN w TLS 1.3.',
      rows: [{ name: 'klient: h2, http/1.1', desc: 'ClientHello', tag: 'jawne', tone: 'ok' }, { name: 'klient: http/1.1', desc: 'h2 wyłączone w kodzie', tag: 'nie będzie h2', tone: 'no' }, { name: 'serwer: h2', desc: 'EncryptedExtensions', tag: 'w szyfrze', tone: 'host' }],
      note: 'Odpowiedź serwera zobaczysz z kluczami.' }] },
    { plik: 'ci', pytania: [46, 47, 48, 93], svg: ['warstwy', {
      title: 'Jak wykryć jawny HTTP?',
      alt: 'Filtr http && !tls.',
      rows: [{ name: 'GET bez TLS', desc: 'jawny tekst', tag: 'test stop', tone: 'no' }, { name: 'GET w TLS', desc: 'w środku szyfru', tag: 'w porządku', tone: 'ok' }],
      note: 'Test działa przy każdej zmianie.' }] },
    { plik: 'mitm', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Jak proxy widzi treść?',
      alt: 'Tylko środowisko testowe.',
      steps: [{ code: 'aplikacja', lines: ['ufa CA', 'proxy'], tone: 'host' }, { code: 'TLS 1', lines: ['kończy się', 'w proxy'], tone: 'net' }, { code: 'proxy', lines: ['widzi', 'treść'], tone: 'ok' }, { code: 'TLS 2', lines: ['do', 'serwera'], tone: 'net' }],
      note: 'Trzymaj to CA tylko w truststore testów.' }] },
    { plik: 'nat', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Jedna rozmowa, dwa adresy',
      alt: 'Przed NAT i za nim.',
      rows: [{ name: 'adres klienta', desc: '10.0.0.5 → 203.0.113.9', tag: 'inny', tone: 'no' }, { name: 'port klienta', desc: '51000 → 40022', tag: 'może być inny', tone: 'host' }, { name: 'client_random', desc: 'a1b2… → a1b2…', tag: 'ten sam', tone: 'ok' }],
      note: 'Czas też się zgadza.' }] },
    { plik: 'quic', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co widać bez kluczy?',
      alt: 'Transport i treść.',
      rows: [{ name: 'TCP i TLS', desc: 'numery i potwierdzenia', tag: 'część', tone: 'host' }, { name: 'QUIC', desc: 'prawie nic', tag: 'UDP 443', tone: 'no' }, { name: 'z kluczami', desc: 'treść w obu', tag: 'wszystko', tone: 'ok' }],
      note: 'Na test można wyłączyć QUIC.' }] },
    { plik: 'hello', pytania: [63, 81, 82, 94], svg: ['warstwy', {
      title: 'Co widać bez kluczy?',
      alt: 'Nagranie z laboratorium.',
      rows: [{ name: 'ClientHello, typ 1', desc: 'SNI srv, wersje', tag: 'jawne', tone: 'ok' }, { name: 'ServerHello, typ 2', desc: 'szyfr 0x1302, wersja', tag: 'jawne', tone: 'ok' }, { name: 'GET /api/orders', desc: 'ścieżka i token', tag: 'w szyfrze', tone: 'no' }],
      note: 'Prawdziwa wersja jest w supported_versions.' }] },
    { plik: 'kto', pytania: [65, 66], svg: ['warstwy', {
      title: 'Kto sam zapisze klucze?',
      alt: 'Zmienna SSLKEYLOGFILE.',
      rows: [{ name: 'przeglądarka, curl', desc: 'czyta zmienną', tag: 'tak', tone: 'ok' }, { name: 'Java', desc: 'pomija zmienną', tag: 'nie', tone: 'no' }, { name: 'Java z agentem', desc: 'jSSLKeyLog', tag: 'tak', tone: 'ok' }],
      note: 'Tylko na testach.' }] },
    { plik: 'etykiety', pytania: [67, 85], svg: ['warstwy', {
      title: 'Który sekret do czego?',
      alt: 'Nazwy w keys.log.',
      rows: [{ name: 'CLIENT_HANDSHAKE…', desc: 'powitanie, klient', tag: 'początek', tone: 'net' }, { name: 'SERVER_HANDSHAKE…', desc: 'certyfikat serwera', tag: 'początek', tone: 'net' }, { name: 'CLIENT_TRAFFIC…', desc: 'żądania', tag: 'dane', tone: 'ok' }, { name: 'SERVER_TRAFFIC…', desc: 'odpowiedzi', tag: 'dane', tone: 'ok' }],
      note: 'TRAFFIC to dane, HANDSHAKE to powitanie.' }] },
    { plik: 'stat', pytania: [69, 70, 75], svg: ['warstwy', {
      title: 'Od którego okna zacząć?',
      alt: 'Nieznany plik.',
      rows: [{ name: 'Protocol Hierarchy', desc: 'jakie protokoły', tag: 'co', tone: 'net' }, { name: 'Conversations', desc: 'pary i bajty', tag: 'kto z kim', tone: 'net' }, { name: 'Expert Information', desc: 'powtórki, RST, okno 0', tag: 'co jest nie tak', tone: 'host' }],
      note: 'Potem Follow Stream dla jednej rozmowy.' }] },
    { plik: 'tshark', pytania: [71, 72, 73, 83, 84], svg: ['warstwy', {
      title: 'Która opcja do czego?',
      alt: 'tshark i editcap.',
      rows: [{ name: '-o tls.keylog_file:…', desc: 'plik kluczy', tag: 'otwiera', tone: 'ok' }, { name: '-T fields -e pole', desc: 'wybrane pola', tag: 'wypisuje', tone: 'net' }, { name: '-z follow,tls,ascii,0', desc: 'cała rozmowa 0', tag: 'składa', tone: 'net' }, { name: '--inject-secrets', desc: 'klucze do pliku', tag: 'editcap', tone: 'host' }],
      note: 'http.file_data wychodzi szesnastkowo.' }] },
    { plik: 'dwafiltry', pytania: [74], svg: ['warstwy', {
      title: 'Dwa filtry, dwa momenty',
      alt: 'Ten sam ruch.',
      rows: [{ name: 'przechwytywania', desc: 'przed zapisem, tcp port 443', tag: 'mniejszy plik', tone: 'ok' }, { name: 'wyświetlania', desc: 'po zapisie, tls', tag: 'plik bez zmian', tone: 'host' }],
      note: 'Ukryte pakiety nadal są w pliku.' }] },
    { plik: 'liczby', pytania: [78, 80, 91, 92], svg: ['warstwy', {
      title: 'Skąd te liczby?',
      alt: 'Rozmowa z laboratorium.',
      rows: [{ name: '<- 12 ramek', desc: 'serwer 8443 do klienta', tag: '3669 B', tone: 'net' }, { name: '-> 15 ramek', desc: 'klient 32958 do serwera', tag: '3145 B', tone: 'net' }, { name: 'razem 27', desc: 'po odszyfrowaniu 4 to HTTP', tag: '6814 B', tone: 'ok' }],
      note: 'Bez kluczy HTTP jest 0.' }] },
    { plik: 'szyfr', pytania: [79], svg: ['warstwy', {
      title: 'Jak czytać kod szyfru?',
      alt: 'Zaczyna się od 0x13: TLS 1.3.',
      rows: [{ name: '0x1301', desc: 'AES-128-GCM', tag: 'TLS 1.3', tone: 'net' }, { name: '0x1302', desc: 'AES-256-GCM', tag: 'laboratorium', tone: 'ok' }, { name: '0x1303', desc: 'ChaCha20', tag: 'TLS 1.3', tone: 'net' }, { name: '0xc02f', desc: 'ECDHE-RSA-AES128', tag: 'TLS 1.2', tone: 'brak' }],
      note: 'Kod widać bez kluczy.' }] },
  ],
  '05': [
    { plik: 'lancuch', pytania: [1, 2, 3, 66, 86, 87, 88], svg: ['warstwy', {
      title: 'Czego brakuje w łańcuchu?',
      alt: 'Kod 21.',
      rows: [{ name: 'api.atlas.test', desc: 'liść, przysłany', tag: 'jest', tone: 'ok' }, { name: 'Issuing CA', desc: 'pośredni, nie przysłany', tag: 'brak', tone: 'no' }, { name: 'Root CA', desc: 'w magazynie klienta', tag: 'jest', tone: 'ok' }],
      note: 'Przeglądarka dociągnie brak, Java nie.' }] },
    { plik: 'daty', pytania: [4, 5, 6, 52, 53, 54, 69, 93, 94], svg: ['warstwy', {
      title: 'openssl x509 -checkend',
      alt: 'Czy skończy się w podanym czasie?',
      rows: [{ name: '2592000 (30 dni)', desc: 'zostało 90 dni', tag: 'kod 0', tone: 'ok' }, { name: '2592000 (30 dni)', desc: 'zostało 20 dni', tag: 'kod 1', tone: 'no' }, { name: '1209600 (14 dni)', desc: 'zostało 20 dni', tag: 'kod 0', tone: 'ok' }],
      note: 'Dni razy 86400 daje sekundy.' }] },
    { plik: 'san', pytania: [7, 8, 9, 67, 85], svg: ['warstwy', {
      title: 'Czy nazwa jest na liście?',
      alt: 'Certyfikat dla api.atlas.test.',
      rows: [{ name: 'api.atlas.test', desc: 'jest w SAN', tag: 'kod 0', tone: 'ok' }, { name: 'admin.atlas.test', desc: 'brak w SAN', tag: 'kod 62', tone: 'no' }],
      note: 'Bez -verify_hostname tego nie sprawdzisz.' }] },
    { plik: 'self', pytania: [10, 11, 12, 65], svg: ['warstwy', {
      title: 'Kto ręczy za serwer testowy?',
      alt: 'Trzy sposoby.',
      rows: [{ name: 'samopodpisany i -k', desc: 'nikt', tag: 'źle', tone: 'no' }, { name: 'samopodpisany', desc: 'nikt, błąd', tag: 'kod 18', tone: 'no' }, { name: 'własne CA testowe', desc: 'CA w truststore testów', tag: 'kod 0', tone: 'ok' }],
      note: 'Jedno CA wystarczy na wszystkie serwery.' }] },
    { plik: 'wersja', pytania: [13, 14, 15, 68], svg: ['warstwy', {
      title: 'Czy mają wspólną wersję TLS?',
      alt: 'Serwer zna tylko 1.3.',
      rows: [{ name: 'klient 1.2 i 1.3', desc: 'wspólna: 1.3', tag: 'działa', tone: 'ok' }, { name: 'klient tylko 1.2', desc: 'brak wspólnej', tag: 'alert 70', tone: 'no' }],
      note: '-tls1_2 udaje starego klienta.' }] },
    { plik: 'sni', pytania: [16, 17, 18, 61], svg: ['warstwy', {
      title: 'Który certyfikat poda serwer?',
      alt: 'Jeden adres, wiele stron.',
      rows: [{ name: 'z -servername api', desc: 'certyfikat api', tag: 'dobry', tone: 'ok' }, { name: 'bez -servername', desc: 'certyfikat domyślny', tag: 'obcy', tone: 'no' }],
      note: 'Aplikacje podają nazwę same.' }] },
    { plik: 'etapy', pytania: [19, 20, 21, 70, 71, 79, 81, 82], svg: ['przeplyw', {
      title: 'Gdzie ucieka czas?',
      alt: 'curl -w, pomiar z laboratorium.',
      steps: [{ code: 'TCP', lines: ['40,2 ms', 'jedna podróż'], tone: 'net' }, { code: 'TLS', lines: ['46,1 ms', '86,3 − 40,2'], tone: 'host' }, { code: 'czekanie', lines: ['123,2 ms', '209,5 − 86,3'], tone: 'no' }, { code: 'reszta', lines: ['0,1 ms', 'do 209,6'], tone: 'ok' }],
      note: 'curl liczy od zera, więc odejmuj.' }] },
    { plik: 'dns', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Skąd 5 sekund na nazwę?',
      alt: 'Dwa serwery DNS w resolv.conf.',
      rows: [{ name: '10.0.0.2', desc: 'milczy, czekamy 5 s', tag: 'zepsuty', tone: 'no' }, { name: '10.0.0.3', desc: 'odpowiada w 2 ms', tag: 'działa', tone: 'ok' }],
      note: 'Zapytaj każdy osobno: dig @adres.' }] },
    { plik: 'wezly', pytania: [25, 26, 27, 31, 32, 33, 72, 91, 92], svg: ['warstwy', {
      title: 'Trzy maszyny za jedną nazwą',
      alt: 'curl --resolve do każdej.',
      rows: [{ name: '10.0.8.21', desc: 'nowy certyfikat', tag: 'działa', tone: 'ok' }, { name: '10.0.8.22', desc: 'stary certyfikat', tag: 'kod 60', tone: 'no' }, { name: '10.0.8.23', desc: 'nowy certyfikat', tag: 'działa', tone: 'ok' }],
      note: 'Bez --resolve trafiasz losowo.' }] },
    { plik: 'kflag', pytania: [28, 29, 30, 73, 99, 100], svg: ['warstwy', {
      title: 'Co zauważy healthcheck?',
      alt: 'Certyfikat wygasł.',
      rows: [{ name: 'curl -k', desc: 'nie sprawdza dokumentów', tag: 'UP', tone: 'no' }, { name: 'curl --cacert', desc: 'widzi datę', tag: 'kod 60', tone: 'ok' }, { name: '--cacert --fail', desc: 'widzi datę i błąd 500', tag: '60 albo 22', tone: 'ok' }],
      note: '-k to strażnik z zamkniętymi oczami.' }] },
    { plik: 'proxy', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Dlaczego serwer idzie inną drogą?',
      alt: 'Ten sam curl.',
      steps: [{ code: 'laptop', lines: ['prosto', 'do API'], tone: 'ok' }, { code: 'serwer', lines: ['HTTPS_PROXY', 'ustawione'], tone: 'host' }, { code: 'proxy', lines: ['nie zna', 'drogi'], tone: 'no' }, { code: 'NO_PROXY', lines: ['prosto', 'do API'], tone: 'ok' }],
      note: 'curl -v pokaże, z kim się łączy.' }] },
    { plik: 'trust', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Dwie listy zaufanych',
      alt: 'CA firmy dodane do systemu.',
      rows: [{ name: 'curl', desc: 'lista systemu', tag: 'działa', tone: 'ok' }, { name: 'Java', desc: 'własny cacerts', tag: 'PKIX', tone: 'no' }, { name: 'Java z truststore', desc: 'CA dopisane', tag: 'działa', tone: 'ok' }],
      note: 'keytool -list pokaże listę Javy.' }] },
    { plik: 'starttls', pytania: [40, 41, 42, 77], svg: ['przeplyw', {
      title: 'TLS dopiero po słowie',
      alt: 'PostgreSQL na 5432.',
      steps: [{ code: 'klient', lines: ['SSLRequest,', 'po swojemu'], tone: 'net' }, { code: 'baza', lines: ['S:', 'zgoda'], tone: 'ok' }, { code: 'TLS', lines: ['zwykły', 'handshake'], tone: 'ok' }, { code: 'sprawdź', lines: ['datę', 'i nazwę'], tone: 'host' }],
      note: '-starttls robi dwa pierwsze kroki.' }] },
    { plik: 'mtls', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kto kogo sprawdza?',
      alt: 'mTLS.',
      rows: [{ name: 'Ty serwer', desc: '--cacert', tag: 'komu ufam', tone: 'net' }, { name: 'serwer Ciebie', desc: '--cert', tag: 'kim jestem', tone: 'host' }, { name: 'serwer Ciebie', desc: '--key', tag: 'że to moje', tone: 'host' }],
      note: '-k nie pomoże, gdy odmawia serwer.' }] },
    { plik: 'alpn', pytania: [46, 47, 48, 80], svg: ['warstwy', {
      title: 'Co wybrał serwer?',
      alt: 'Klient: h2, http/1.1.',
      rows: [{ name: 'serwer: http/1.1', desc: 'jedyny wspólny', tag: 'HTTP/1.1', tone: 'host' }, { name: 'serwer: h2, http/1.1', desc: 'woli h2', tag: 'HTTP/2', tone: 'ok' }],
      note: 'Włącza się to tam, gdzie kończy się TLS.' }] },
    { plik: 'token', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Token wklejony do zgłoszenia',
      alt: 'curl -v pokazuje wszystko.',
      steps: [{ code: 'curl -v', lines: ['Authorization:', 'Bearer …'], tone: 'no' }, { code: 'zgłoszenie', lines: ['czyta', 'wiele osób'], tone: 'no' }, { code: 'rotacja', lines: ['nowy', 'token'], tone: 'ok' }, { code: 'sed', lines: ['zamień', 'na ***'], tone: 'ok' }],
      note: 'Najpierw nowy token, potem sprzątanie.' }] },
    { plik: 'nonc', pytania: [55, 56, 57, 98], svg: ['warstwy', {
      title: 'Czym zapukać do portu?',
      alt: 'Od najwygodniejszego.',
      rows: [{ name: 'nc -zv -w 3', desc: 'jeśli jest', tag: 'nc', tone: 'ok' }, { name: 'curl telnet://…', desc: 'jeśli jest curl', tag: 'curl', tone: 'ok' }, { name: '/dev/tcp/host/443', desc: 'wbudowane w powłokę', tag: 'bash', tone: 'host' }],
      note: 'Zwykłe sh nie zna /dev/tcp.' }] },
    { plik: 'podroze', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Ile podróży kosztuje TLS?',
      alt: 'Jedna podróż: 40 ms.',
      rows: [{ name: 'TLS 1.3', desc: '1 podróż', tag: '40 ms', tone: 'ok' }, { name: 'TLS 1.2', desc: '2 podróże', tag: '80 ms', tone: 'host' }, { name: '600 ms', desc: '15 podróży albo', tag: 'zajęty serwer', tone: 'no' }],
      note: 'Samo liczenie szyfru to kilka ms.' }] },
    { plik: 'kody', pytania: [62, 63, 64], svg: ['warstwy', {
      title: 'Verify return code',
      alt: 'Kody z openssl.',
      rows: [{ name: '0', desc: 'w porządku', tag: 'ok', tone: 'ok' }, { name: '10', desc: 'data minęła', tag: 'expired', tone: 'no' }, { name: '18', desc: 'podpisał się sam', tag: 'self-signed', tone: 'no' }, { name: '21', desc: 'brak ogniwa', tag: 'łańcuch', tone: 'no' }, { name: '62', desc: 'inna nazwa', tag: 'hostname', tone: 'no' }],
      note: '0 bez -verify_hostname nie mówi o nazwie.' }] },
    { plik: 'exit', pytania: [74, 75, 76], svg: ['warstwy', {
      title: 'Kody wyjścia curl',
      alt: 'Warto znać te pięć.',
      rows: [{ name: '6', desc: 'nieznana nazwa', tag: 'DNS', tone: 'host' }, { name: '7', desc: 'odmowa', tag: 'port', tone: 'no' }, { name: '28', desc: 'czas minął', tag: 'cisza', tone: 'no' }, { name: '60', desc: 'brak zaufania', tag: 'certyfikat', tone: 'no' }, { name: '22', desc: 'błąd HTTP', tag: 'z --fail', tone: 'host' }],
      note: '0 to sukces, ale 500 bez --fail też.' }] },
    { plik: 'nagle', pytania: [83, 84], svg: ['warstwy', {
      title: 'Skąd 127 ms różnicy?',
      alt: 'Pomiar: ten sam kod serwera.',
      rows: [{ name: 'handshake TLS', desc: 'jedna podróż', tag: '46 ms', tone: 'host' }, { name: 'bez TCP_NODELAY', desc: 'pierwszy bajt po 208 ms', tag: 'wolno', tone: 'no' }, { name: 'z TCP_NODELAY', desc: 'pierwszy bajt po 128 ms', tag: 'szybciej', tone: 'ok' }],
      note: 'Potem użyj połączenia ponownie: 0 ms na TLS.' }] },
    { plik: 'odmowa', pytania: [89, 90], svg: ['warstwy', {
      title: 'Kod 7 czy 28?',
      alt: 'Limit czekania: 2 s.',
      rows: [{ name: 'port zamknięty', desc: 'RST po 40 ms', tag: 'kod 7', tone: 'host' }, { name: 'zapora REJECT', desc: 'RST po 40 ms', tag: 'kod 7', tone: 'host' }, { name: 'zapora DROP', desc: 'cisza, 2002 ms', tag: 'kod 28', tone: 'no' }],
      note: 'Dwa pierwsze odróżnisz tylko na serwerze.' }] },
    { plik: 'pq', pytania: [78, 95, 96], svg: ['warstwy', {
      title: 'Dlaczego powitanie jest duże?',
      alt: 'X25519MLKEM768.',
      rows: [{ name: 'X25519', desc: '32 bajty', tag: 'dziś', tone: 'net' }, { name: 'ML-KEM-768', desc: '1184 bajty', tag: 'na przyszłość', tone: 'host' }, { name: 'ClientHello', desc: 'wysłano 1627 bajtów', tag: 'razem', tone: 'ok' }],
      note: 'Złamać trzeba obie metody naraz.' }] },
    { plik: 'sciaga', pytania: [97], svg: ['warstwy', {
      title: 'Jedno polecenie na warstwę',
      alt: 'Od dołu do góry.',
      rows: [{ name: 'DNS', desc: 'dig +short', tag: 'nazwa', tone: 'net' }, { name: 'TCP', desc: 'nc -zv', tag: 'port', tone: 'net' }, { name: 'TLS', desc: 'openssl s_client', tag: 'certyfikat', tone: 'host' }, { name: 'HTTP', desc: 'curl -I', tag: 'nagłówki', tone: 'ok' }],
      note: 'Zacznij od pierwszej, która zawodzi.' }] },
  ],
  '06': [
    { plik: 'wyjscie', pytania: [1, 2, 3, 4, 5, 6, 79, 81, 82], svg: ['warstwy', {
      title: 'Czy odpowiedź wróci z Internetu?',
      alt: 'c1 pyta świat, wyniki z laboratorium.',
      rows: [{ name: 'ip_forward = 0', desc: 'host nie przekazuje', tag: 'nie wyszło', tone: 'no' }, { name: 'ip_forward = 1', desc: 'nadawca 10.88.0.11, nieznany', tag: 'nie wróciło', tone: 'no' }, { name: 'i MASQUERADE', desc: 'nadawca 198.51.100.2', tag: 'działa', tone: 'ok' }],
      note: 'Potrzebne są obie rzeczy.' }] },
    { plik: 'sieci', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Kto kogo widzi?',
      alt: 'Dwie sieci użytkownika.',
      rows: [{ name: 'app i db w net-a', desc: 'jeden most', tag: 'widzą się', tone: 'ok' }, { name: 'app w net-a, x w net-b', desc: 'dwa mosty', tag: 'nie widzą', tone: 'no' }, { name: 'po network connect', desc: 'x jest w obu', tag: 'widzą się', tone: 'ok' }],
      note: 'Izolacja jest celowa.' }] },
    { plik: 'port', pytania: [10, 11, 12, 67, 80], svg: ['przeplyw', {
      title: 'Co dzieje się z docker run -p 8080:80?',
      alt: 'Klient 198.51.100.1.',
      steps: [{ code: 'klient', lines: ['puka do', 'hosta :8080'], tone: 'net' }, { code: 'DNAT', lines: ['cel zmienia się', 'na c1:80'], tone: 'host' }, { code: 'eth0 w c1', lines: ['tu dochodzi', 'pakiet'], tone: 'ok' }, { code: '127.0.0.1', lines: ['aplikacja tutaj', 'nie usłyszy'], tone: 'no' }],
      note: 'Aplikacja musi słuchać na 0.0.0.0.' }] },
    { plik: 'ufw', pytania: [13, 14, 15, 76, 77, 89, 90], svg: ['przeplyw', {
      title: 'Dlaczego ufw nie widzi tego ruchu?',
      alt: 'Baza z -p 5432:5432.',
      steps: [{ code: 'pakiet', lines: ['do hosta', 'port 5432'], tone: 'net' }, { code: 'DNAT', lines: ['nowy cel:', 'kontener'], tone: 'host' }, { code: 'FORWARD', lines: ['DOCKER-USER', 'stoi tutaj'], tone: 'ok' }, { code: 'INPUT', lines: ['ufw czeka', 'na próżno'], tone: 'no' }],
      note: 'Najprościej: -p 127.0.0.1:5432:5432.' }] },
    { plik: 'vpn', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Gdzie jest 172.18.4.7?',
      alt: 'Ten sam zakres w firmie i w Dockerze.',
      rows: [{ name: 'br-a1b2', desc: '172.18.0.0/16, Docker', tag: 'wygrywa', tone: 'no' }, { name: 'tun0', desc: '172.18.0.0/16, firma', tag: 'niedostępna', tone: 'brak' }, { name: 'po zmianie puli', desc: 'Docker ma 10.200.x.x', tag: 'działa', tone: 'ok' }],
      note: 'Stare sieci utwórz od nowa.' }] },
    { plik: 'ct', pytania: [19, 20, 21, 95, 96], svg: ['przeplyw', {
      title: 'Skąd 4,8 miliona wpisów?',
      alt: 'Limit: 262 144.',
      steps: [{ code: '40 000 na s', lines: ['nowe', 'połączenia'], tone: 'net' }, { code: '121 s', lines: ['tyle żyje', 'wpis'], tone: 'host' }, { code: '4 840 000', lines: ['wpisów', 'naraz'], tone: 'no' }, { code: 'pule', lines: ['mniej nowych', 'połączeń'], tone: 'ok' }],
      note: 'Najdłużej czekają te już zamknięte.' }] },
    { plik: 'partner', pytania: [22, 23, 24, 78, 93, 94], svg: ['przeplyw', {
      title: 'Jaki adres widzi partner?',
      alt: 'Droga z poda.',
      steps: [{ code: 'pod', lines: ['10.244.1.7', 'tylko w klastrze'], tone: 'net' }, { code: 'NAT', lines: ['zmiana', 'nadawcy'], tone: 'host' }, { code: 'wyjście', lines: ['203.0.113.50', 'stały adres'], tone: 'ok' }, { code: 'partner', lines: ['widzi', 'tylko ten'], tone: 'ok' }],
      note: 'Na listę wpisz adres wyjścia.' }] },
    { plik: 'tryby', pytania: [25, 26, 27, 74, 75, 99, 100], svg: ['warstwy', {
      title: 'Tryby sieci Dockera',
      alt: 'Kto ma własną sieć?',
      rows: [{ name: 'sieć użytkownika', desc: 'własna, z nazwami', tag: 'zalecana', tone: 'ok' }, { name: 'bridge domyślny', desc: 'własna, bez nazw', tag: 'stara', tone: 'net' }, { name: 'host', desc: 'sieć hosta', tag: 'brak izolacji', tone: 'no' }, { name: 'container:X', desc: 'sieć kontenera X', tag: 'wspólna', tone: 'host' }, { name: 'none', desc: 'tylko lo', tag: 'odcięty', tone: 'brak' }],
      note: 'W trybie host dwa porty 8080 się zderzą.' }] },
    { plik: 'restart', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Dlaczego reguła zniknęła?',
      alt: 'Dodana ręcznie.',
      steps: [{ code: 'iptables -A', lines: ['działa', 'od razu'], tone: 'ok' }, { code: 'restart', lines: ['Docker układa', 'swoje reguły'], tone: 'host' }, { code: 'po starcie', lines: ['Twojej', 'już nie ma'], tone: 'no' }, { code: 'DOCKER-USER', lines: ['tego Docker', 'nie czyści'], tone: 'ok' }],
      note: 'Porównaj iptables-save przed i po.' }] },
    { plik: 'nazwy', pytania: [31, 32, 33, 69, 70], svg: ['warstwy', {
      title: 'Gdzie są sieci kontenerów?',
      alt: 'Trzy polecenia.',
      rows: [{ name: 'ip netns list', desc: 'tylko te z nazwą', tag: 'pusto', tone: 'no' }, { name: 'lsns -t net', desc: 'wszystkie, z PID', tag: '4711', tone: 'ok' }, { name: 'nsenter -t 4711 -n', desc: 'wejście do środka', tag: 'w sieci', tone: 'ok' }],
      note: 'Docker nie nadaje nazw.' }] },
    { plik: 'dohosta', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Internet działa, host nie',
      alt: 'Dwie drogi z kontenera.',
      rows: [{ name: 'do Internetu', desc: 'FORWARD', tag: 'przepuszcza', tone: 'ok' }, { name: 'do hosta', desc: 'INPUT', tag: 'zapora blokuje', tone: 'no' }],
      note: 'Wpuść tylko podsieć kontenerów.' }] },
    { plik: 'mtu', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Która paczka przejdzie?',
      alt: 'VXLAN zabiera 50 bajtów.',
      rows: [{ name: '1500 z kontenera', desc: 'zostaje 1450', tag: 'ginie', tone: 'no' }, { name: '200 z kontenera', desc: 'mieści się', tag: 'przechodzi', tone: 'ok' }, { name: '1450 po zmianie', desc: 'w sam raz', tag: 'przechodzi', tone: 'ok' }],
      note: 'Dlatego małe działają, a duże wiszą.' }] },
    { plik: 'hairpin', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dwie drogi do tej samej usługi',
      alt: 'Z kontenera obok.',
      rows: [{ name: 'adres publiczny', desc: 'wyjdź i zawróć', tag: 'bywa brak', tone: 'no' }, { name: 'nazwa usługi', desc: 'prosto przez most', tag: 'działa', tone: 'ok' }],
      note: 'Sąsiada wołaj po nazwie.' }] },
    { plik: 'kabel', pytania: [43, 44, 45, 62, 71, 87, 88, 98], svg: ['warstwy', {
      title: 'Dwa końce jednego kabla',
      alt: 'Para veth z laboratorium.',
      rows: [{ name: 'eth0@if4 w c1', desc: 'drugi koniec ma numer 4', tag: 'w środku', tone: 'net' }, { name: 'numer 4: veth-c1', desc: 'na hoście, wpięty w br0', tag: 'działa', tone: 'ok' }, { name: 'veth bez mostu', desc: 'wisi w powietrzu', tag: 'nie działa', tone: 'no' }],
      note: 'Numer podaje /sys/class/net/eth0/iflink.' }] },
    { plik: 'pod', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Czyj localhost?',
      alt: 'Dwa pody.',
      rows: [{ name: 'sidecar, ten sam pod', desc: 'wspólna sieć', tag: 'działa', tone: 'ok' }, { name: 'inny pod, localhost', desc: 'pyta sam siebie', tag: 'nie działa', tone: 'no' }, { name: 'inny pod, Service', desc: 'stała nazwa', tag: 'działa', tone: 'ok' }],
      note: 'Pod to jedno mieszkanie.' }] },
    { plik: 'svc', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto stoi za Service?',
      alt: 'ClusterIP 10.96.0.20.',
      rows: [{ name: 'selektor app=api', desc: 'pod app=api, gotowy', tag: 'działa', tone: 'ok' }, { name: 'selektor app=api', desc: 'pod app=api-v2', tag: 'pusto', tone: 'no' }, { name: 'selektor app=api', desc: 'pod niegotowy', tag: 'pusto', tone: 'no' }],
      note: 'Pusta lista: nie ma komu przekazać.' }] },
    { plik: 'egress', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Dokąd może iść kontener?',
      alt: 'Bez reguł i z regułami.',
      rows: [{ name: 'bez reguł', desc: 'każdy adres w firmie', tag: 'groźne', tone: 'no' }, { name: 'tylko db:5432 i DNS', desc: 'reszta zamknięta', tag: 'dobrze', tone: 'ok' }],
      note: 'Skan to jeden adres i wiele celów.' }] },
    { plik: 'fdb', pytania: [55, 56, 57, 72, 91, 92], svg: ['warstwy', {
      title: 'Skąd most wie, gdzie wysłać?',
      alt: 'Lista z laboratorium.',
      rows: [{ name: '42:ed:e8:c0:93:aa', desc: 'veth-c1', tag: 'znany', tone: 'ok' }, { name: 'e2:49:40:b9:f3:6e', desc: 'veth-c2', tag: 'znany', tone: 'ok' }, { name: 'nieznany MAC', desc: 'do wszystkich kabli', tag: 'szuka', tone: 'host' }, { name: 'setki MAC', desc: 'atak albo pętla', tag: 'alarm', tone: 'no' }],
      note: 'Uczy się z adresu nadawcy.' }] },
    { plik: 'lo', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Dlaczego 127.0.0.1 nie działa?',
      alt: 'Nowa, ręczna sieć.',
      rows: [{ name: 'lo DOWN', desc: 'tak zaczyna nowa sieć', tag: 'nie działa', tone: 'no' }, { name: 'ip link set lo up', desc: 'adres pojawia się sam', tag: 'działa', tone: 'ok' }],
      note: 'Docker robi to za Ciebie.' }] },
    { plik: 'klocki', pytania: [61, 63, 64, 65, 66, 68, 73], svg: ['warstwy', {
      title: 'Z czego składa się sieć Dockera?',
      alt: 'Od kontenera do świata.',
      rows: [{ name: 'namespace', desc: 'osobne karty i porty', tag: 'mieszkanie', tone: 'net' }, { name: 'docker0', desc: 'przełącznik i brama', tag: 'klatka', tone: 'net' }, { name: 'ip_forward', desc: 'przepuszcza', tag: 'portier', tone: 'host' }, { name: 'masquerade', desc: 'zmienia nadawcę', tag: 'adres hosta', tone: 'ok' }, { name: 'conntrack', desc: 'pamięta zamiany', tag: 'notes', tone: 'host' }],
      note: 'veth to kabel z mieszkania na klatkę.' }] },
    { plik: 'wpis', pytania: [83, 84], svg: ['warstwy', {
      title: 'Jak czytać wpis conntrack?',
      alt: 'Dwie pary adresów.',
      rows: [{ name: 'pytanie, dst', desc: '198.51.100.2:8080', tag: 'host', tone: 'net' }, { name: 'odpowiedź, src', desc: '10.88.0.11:80', tag: 'naprawdę c1', tone: 'ok' }],
      note: 'Klient widzi tylko pierwszy adres.' }] },
    { plik: 'diag', pytania: [85, 86], svg: ['przeplyw', {
      title: 'Kontener bez Internetu: po kolei',
      alt: 'Zatrzymaj się na pierwszym „nie”.',
      steps: [{ code: 'trasa', lines: ['default via', '172.17.0.1?'], tone: 'net' }, { code: 'brama', lines: ['ping', 'odpowiada?'], tone: 'net' }, { code: 'host', lines: ['ip_forward', 'równe 1?'], tone: 'host' }, { code: 'nat', lines: ['MASQUERADE', 'jest?'], tone: 'ok' }],
      note: 'Potem sprawdź DNS.' }] },
    { plik: 'c3', pytania: [97], svg: ['warstwy', {
      title: 'Czy reguła obejmie c3?',
      alt: 'ip saddr 10.88.0.0/24 masquerade.',
      rows: [{ name: 'c1 10.88.0.11', desc: 'w podsieci', tag: 'tak', tone: 'ok' }, { name: 'c3 10.88.0.13', desc: 'w podsieci', tag: 'tak', tone: 'ok' }, { name: '10.89.0.5', desc: 'poza podsiecią', tag: 'nie', tone: 'no' }],
      note: 'Jedna reguła dla całej sieci.' }] },
  ],
  '07': [
    { plik: 'objawy', pytania: [1, 2, 4, 7, 66, 67, 68, 79, 81, 82], svg: ['warstwy', {
      title: 'Jedna zapora, cztery odpowiedzi',
      alt: 'Klient Java, limit 3 s.',
      rows: [{ name: '.10 accept', desc: 'połączenie działa', tag: '15 ms', tone: 'ok' }, { name: '.20 drop', desc: 'Connect timed out', tag: '3012 ms', tone: 'no' }, { name: '.30 reject, RST', desc: 'Connection refused', tag: '9 ms', tone: 'host' }, { name: '.40 reject, ICMP', desc: 'NoRouteToHost', tag: '7 ms', tone: 'host' }],
      note: 'Czas mówi tyle samo, co nazwa błędu.' }] },
    { plik: 'liczniki', pytania: [5, 6, 57, 73, 78], svg: ['warstwy', {
      title: 'Która reguła drgnęła?',
      alt: 'Liczniki po próbie.',
      rows: [{ name: 'nft reset counters', desc: 'reguła dalej ma 2', tag: 'bez zmian', tone: 'no' }, { name: 'nft reset rules', desc: 'reguła ma 0', tag: 'wyzerowane', tone: 'ok' }, { name: 'druga próba', desc: 'drgnie jedna', tag: 'winna', tone: 'ok' }],
      note: 'Sprawdzone na nftables 1.1.3.' }] },
    { plik: 'icmp', pytania: [8, 9], svg: ['warstwy', {
      title: 'Czy to trasa, czy zapora?',
      alt: 'No route to host.',
      rows: [{ name: 'ip route get: brak', desc: 'nie ma drogi', tag: 'trasa', tone: 'host' }, { name: 'ICMP prohibited', desc: 'ktoś odmówił', tag: 'zapora', tone: 'no' }],
      note: 'tcpdump icmp pokaże, kto odesłał.' }] },
    { plik: 'syn', pytania: [10, 11, 12, 69, 83, 84], svg: ['warstwy', {
      title: 'Jak długo system puka?',
      alt: 'Zapora DROP, brak limitu w kodzie.',
      rows: [{ name: '0, 1, 3, 7, 15, 31, 63', desc: 'klasycznie, 7 pukań', tag: '127 s', tone: 'no' }, { name: '0, 1, 2, 3, 4, 5, 7…', desc: 'jądro 6.6', tag: 'ponad 130 s', tone: 'no' }, { name: 'limit w kodzie', desc: 'connectTimeout', tag: '3 s', tone: 'ok' }],
      note: 'Wątek stoi przez cały ten czas.' }] },
    { plik: 'kolej', pytania: [13, 14, 15, 70, 71, 80, 87, 88], svg: ['warstwy', {
      title: 'Czyja reguła wygra?',
      alt: 'Klient 10.90.0.20, od góry.',
      rows: [{ name: '1. drop port 8080', desc: 'pasuje, koniec', tag: 'wygrywa', tone: 'no' }, { name: '2. accept .20', desc: 'dopisana przez add', tag: 'za późno', tone: 'brak' }, { name: 'insert przed 1.', desc: 'accept .20', tag: 'wygrywa', tone: 'ok' }],
      note: 'Pierwszy wyrok kończy sprawę.' }] },
    { plik: 'ssh', pytania: [16, 17, 18, 95, 96], svg: ['przeplyw', {
      title: 'Zmiana zapory bez zamknięcia drzwi',
      alt: 'Praca przez SSH.',
      steps: [{ code: 'kopia', lines: ['zegar: cofnij', 'za 5 minut'], tone: 'host' }, { code: 'nowe', lines: ['wczytaj', 'plik'], tone: 'net' }, { code: 'druga sesja', lines: ['czy się', 'otworzy?'], tone: 'ok' }, { code: 'tak', lines: ['wyłącz', 'zegar'], tone: 'ok' }],
      note: 'Stara sesja działa zawsze, więc jej nie wierz.' }] },
    { plik: 'flush', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Co kasuje flush ruleset?',
      alt: 'Host z Dockerem.',
      rows: [{ name: 'Twoja tabela', desc: 'znika', tag: 'tak miało być', tone: 'ok' }, { name: 'DOCKER, nat', desc: 'też znika', tag: 'brak sieci', tone: 'no' }, { name: 'restart Dockera', desc: 'reguły wracają', tag: 'działa', tone: 'ok' }],
      note: 'Lepiej: flush table inet host.' }] },
    { plik: 'droga', pytania: [22, 23, 24, 61, 62, 74, 93, 94], svg: ['przeplyw', {
      title: 'Dwie drogi przez hosta',
      alt: 'Po zmianie adresu.',
      steps: [{ code: 'prerouting', lines: ['nowy adres', 'DNAT'], tone: 'host' }, { code: 'dla hosta?', lines: ['input,', 'tu jest ufw'], tone: 'net' }, { code: 'dla kontenera?', lines: ['forward,', 'DOCKER-USER'], tone: 'ok' }, { code: 'postrouting', lines: ['wyjście', 'z hosta'], tone: 'net' }],
      note: 'Ruch do kontenera omija input.' }] },
    { plik: 'rodzina', pytania: [25, 26, 27, 63], svg: ['warstwy', {
      title: 'Kogo obejmuje tabela?',
      alt: 'Słowo po table.',
      rows: [{ name: 'ip', desc: 'IPv4', tag: 'IPv6 zapomniane', tone: 'no' }, { name: 'ip6', desc: 'IPv6', tag: 'IPv4 zapomniane', tone: 'no' }, { name: 'inet', desc: 'IPv4 i IPv6', tag: 'oba', tone: 'ok' }],
      note: 'curl -4 i curl -6 to sprawdzi.' }] },
    { plik: 'trwale', pytania: [28, 29, 30, 31, 32, 33, 76], svg: ['warstwy', {
      title: 'Gdzie zapisać regułę?',
      alt: 'Zależy, kto rządzi zaporą.',
      rows: [{ name: 'nft add rule', desc: 'tylko pamięć', tag: 'znika', tone: 'no' }, { name: '/etc/nftables.conf', desc: 'bez nakładki', tag: 'zostaje', tone: 'ok' }, { name: 'ufw allow', desc: 'Ubuntu', tag: 'zostaje', tone: 'ok' }, { name: '--permanent, --reload', desc: 'firewalld, RHEL', tag: 'zostaje', tone: 'ok' }],
      note: 'Jeden host, jedno narzędzie.' }] },
    { plik: 'log', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Ile linii w dzienniku?',
      alt: 'Skaner: 5000 pakietów na minutę.',
      rows: [{ name: 'log bez limitu', desc: '5000 linii', tag: 'szum', tone: 'no' }, { name: 'limit rate 10/minute', desc: '10 linii', tag: 'czytelne', tone: 'ok' }, { name: 'licznik', desc: '5000 policzonych', tag: 'pełna liczba', tone: 'ok' }],
      note: 'Liczby przykładowe.' }] },
    { plik: 'ci', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kto puka z CI?',
      alt: 'Lista wpuszcza 10.20.0.0/16.',
      rows: [{ name: 'biuro 10.20.4.8', desc: 'na liście', tag: 'działa', tone: 'ok' }, { name: 'runner 203.0.113.40', desc: 'spoza listy', tag: 'timeout', tone: 'no' }, { name: 'runner 203.0.113.41', desc: 'jutro inny adres', tag: 'timeout', tone: 'no' }],
      note: 'Dodaj całą pulę albo własny runner.' }] },
    { plik: 'est', pytania: [40, 41, 42, 65, 99, 100], svg: ['przeplyw', {
      title: 'Dlaczego serwer „nie ma Internetu”?',
      alt: 'Output otwarty, input drop.',
      steps: [{ code: 'serwer', lines: ['pyta', 'port 443'], tone: 'ok' }, { code: 'Internet', lines: ['odpowiada na', 'port 41022'], tone: 'ok' }, { code: 'input', lines: ['nikt nie zna', '41022: drop'], tone: 'no' }, { code: 'established', lines: ['to odpowiedź:', 'wpuść'], tone: 'ok' }],
      note: 'Klienci na 8080 działaliby dalej.' }] },
    { plik: 'invalid', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Skąd ct state invalid?',
      alt: 'Dwie różne drogi.',
      steps: [{ code: 'pytanie', lines: ['drogą A,', 'obok zapory'], tone: 'net' }, { code: 'odpowiedź', lines: ['drogą B,', 'przez zaporę'], tone: 'host' }, { code: 'conntrack', lines: ['nie zna', 'początku'], tone: 'no' }, { code: 'drop', lines: ['dobry pakiet', 'odrzucony'], tone: 'no' }],
      note: 'Najlepiej, gdy obie drogi są te same.' }] },
    { plik: 'chmura', pytania: [46, 47, 48, 77, 97, 98], svg: ['przeplyw', {
      title: 'Dwie zapory w AWS',
      alt: 'Timeout do bazy.',
      steps: [{ code: 'klient', lines: ['pukanie', 'wychodzi'], tone: 'net' }, { code: 'security group', lines: ['cicho', 'odrzuca'], tone: 'no' }, { code: 'zapora hosta', lines: ['nic nie', 'widzi'], tone: 'brak' }, { code: 'Flow Logs', lines: ['zapis:', 'REJECT'], tone: 'ok' }],
      note: 'Refused w chmurze to zwykle sama aplikacja.' }] },
    { plik: 'netpol', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Czego potrzebuje pod?',
      alt: 'Polityki po obu stronach.',
      rows: [{ name: 'api: wyjście do db', desc: 'egress 5432', tag: 'potrzebne', tone: 'ok' }, { name: 'db: wejście z api', desc: 'ingress 5432', tag: 'potrzebne', tone: 'ok' }, { name: 'api: wyjście do DNS', desc: 'port 53', tag: 'zapominane', tone: 'no' }],
      note: 'Pierwsza polityka zamyka całą resztę.' }] },
    { plik: 'skan', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co widzi skaner?',
      alt: '1000 portów.',
      rows: [{ name: 'REJECT', desc: 'closed, od razu', tag: 'szybko', tone: 'no' }, { name: 'DROP', desc: 'filtered, czeka', tag: 'wolno', tone: 'ok' }, { name: 'wewnątrz firmy', desc: 'REJECT, jasny błąd', tag: 'wygodnie', tone: 'host' }],
      note: 'Cisza spowalnia, ale nie chroni usługi.' }] },
    { plik: 'trace', pytania: [55, 56, 72, 85, 86], svg: ['przeplyw', {
      title: 'Droga pakietu od 10.90.0.20',
      alt: 'nft monitor trace.',
      steps: [{ code: 'nftrace', lines: ['oznacz', 'continue'], tone: 'net' }, { code: 'reguły .10 .30', lines: ['inne', 'adresy'], tone: 'brak' }, { code: 'licznik', lines: ['policz', 'continue'], tone: 'host' }, { code: 'policy', lines: ['nikt nie', 'zdecydował: drop'], tone: 'no' }],
      note: 'continue znaczy: idź dalej.' }] },
    { plik: 'legacy', pytania: [58, 59, 60, 75], svg: ['warstwy', {
      title: 'Skąd dwie różne listy?',
      alt: 'iptables w dwóch wersjach.',
      rows: [{ name: 'iptables-nft', desc: 'zapisuje w nftables', tag: 'jedna lista', tone: 'ok' }, { name: 'iptables-legacy', desc: 'zapisuje osobno', tag: 'druga lista', tone: 'no' }],
      note: 'iptables -V powie, którą masz.' }] },
    { plik: 'polityka', pytania: [64], svg: ['warstwy', {
      title: 'Kto nie pasuje do żadnej reguły?',
      alt: 'Koniec łańcucha.',
      rows: [{ name: 'policy accept', desc: 'wchodzi', tag: 'otwarte', tone: 'no' }, { name: 'policy drop', desc: 'odpada', tag: 'zamknięte', tone: 'ok' }],
      note: 'Przy drop pamiętaj o SSH i odpowiedziach.' }] },
    { plik: 'java', pytania: [89, 90], svg: ['warstwy', {
      title: 'Od czego zacząć?',
      alt: 'Wyjątek w Javie.',
      rows: [{ name: 'UnknownHost', desc: 'dig, getent', tag: 'nazwa', tone: 'net' }, { name: 'Connection refused', desc: 'ss -tlnp na serwerze', tag: 'port', tone: 'host' }, { name: 'Connect timed out', desc: 'tcpdump na serwerze', tag: 'cisza', tone: 'no' }, { name: 'NoRouteToHost', desc: 'ip route get, tcpdump icmp', tag: 'trasa, zapora', tone: 'host' }],
      note: 'Błąd nazwy pojawia się najwcześniej.' }] },
    { plik: 'nd', pytania: [91], svg: ['warstwy', {
      title: 'Dlaczego IPv6 potrzebuje ICMP?',
      alt: 'Sprawdzone przy policy drop.',
      rows: [{ name: 'bez reguł nd-…', desc: 'nikt nie pozna MAC', tag: 'timeout', tone: 'no' }, { name: 'z regułami nd-…', desc: 'sąsiad odpowiada', tag: 'działa', tone: 'ok' }],
      note: 'W IPv4 robi to ARP, poza tabelą inet.' }] },
    { plik: 'check', pytania: [92], svg: ['warstwy', {
      title: 'Co wykryje nft -c -f?',
      alt: 'Sprawdzenie przed wczytaniem.',
      rows: [{ name: 'literówka', desc: 'błąd składni', tag: 'wykryje', tone: 'ok' }, { name: 'brak reguły SSH', desc: 'składnia dobra', tag: 'nie wykryje', tone: 'no' }],
      note: 'Dlatego i tak ustaw automatyczne cofnięcie.' }] },
  ],
  '08': [
    { plik: 'limity', pytania: [1, 3, 4, 6, 73, 74, 75, 80, 87, 88, 90], svg: ['warstwy', {
      title: 'Który limit czego pilnuje?',
      alt: 'HttpClient w Javie.',
      rows: [{ name: 'connectTimeout', desc: 'łączenie', tag: 'początek', tone: 'host' }, { name: 'timeout, do JDK 25', desc: 'do nagłówków', tag: 'bez treści', tone: 'no' }, { name: 'timeout, od JDK 26', desc: 'z treścią', tag: 'send', tone: 'ok' }, { name: 'orTimeout', desc: 'wszystko', tag: 'całość', tone: 'ok' }],
      note: 'Ta sama wolna odpowiedź: JDK 25 OK po 4,2 s, JDK 26 błąd po 2,5 s.' }] },
    { plik: 'toksyny', pytania: [2, 5, 29, 68, 69, 70, 71, 79], svg: ['warstwy', {
      title: 'Co psuje Toxiproxy, a co widzi Java?',
      alt: 'Limit żądania 2 s, JDK 25.',
      rows: [{ name: 'latency 500 ms', desc: 'działa wolniej', tag: '558 ms', tone: 'ok' }, { name: 'latency 3000 ms', desc: 'HttpTimeoutException', tag: '2012 ms', tone: 'no' }, { name: 'timeout', desc: 'HttpTimeoutException', tag: '2011 ms', tone: 'no' }, { name: 'reset_peer', desc: 'IOException', tag: '49 ms', tone: 'no' }, { name: 'bandwidth 100 KB/s', desc: 'działa mimo limitu', tag: '4087 ms', tone: 'host' }, { name: 'proxy wyłączone', desc: 'ConnectException', tag: '36 ms', tone: 'no' }],
      note: 'Każda awaria ma inny czas i inny wyjątek.' }] },
    { plik: 'pula', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Dlaczego błąd przychodzi po awarii?',
      alt: 'Partner już działa.',
      steps: [{ code: 'awaria', lines: ['połączenia', 'zerwane'], tone: 'no' }, { code: 'pula', lines: ['trzyma je', 'dalej'], tone: 'host' }, { code: 'pierwsze żądanie', lines: ['bierze', 'martwe: błąd'], tone: 'no' }, { code: 'następne', lines: ['nowe połączenie:', 'działa'], tone: 'ok' }],
      note: 'Test bez powrotu do normy tego nie pokaże.' }] },
    { plik: 'straty', pytania: [10, 11, 12, 81, 82], svg: ['warstwy', {
      title: 'Ile kosztują straty?',
      alt: '500 KB, dane z laboratorium.',
      rows: [{ name: 'bez zakłóceń', desc: 'sieć lokalna', tag: '0,0019 s', tone: 'ok' }, { name: '20 ms', desc: 'samo opóźnienie', tag: '0,143 s', tone: 'host' }, { name: '20 ms i 5% strat', desc: '33 powtórki', tag: '3,008 s', tone: 'no' }],
      note: 'Po stracie TCP zwalnia: razem 21 razy dłużej.' }] },
    { plik: 'sprzatanie', pytania: [13, 14, 15, 64, 65, 99, 100], svg: ['warstwy', {
      title: 'Czy ktoś zostawił netem?',
      alt: 'tc qdisc show.',
      rows: [{ name: 'fq_codel', desc: 'zwykła kolejka', tag: 'w porządku', tone: 'ok' }, { name: 'noqueue', desc: 'bez kolejki', tag: 'w porządku', tone: 'ok' }, { name: 'netem delay 100ms', desc: 'resztka po teście', tag: 'usuń', tone: 'no' }],
      note: 'tc qdisc del dev eth0 root przywraca domyślną.' }] },
    { plik: 'ssh', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Jak psuć sieć bezpiecznie?',
      alt: 'Praca przez SSH.',
      steps: [{ code: 'zegar', lines: ['tc qdisc del', 'za 5 minut'], tone: 'host' }, { code: 'netem', lines: ['psuj', 'i mierz'], tone: 'net' }, { code: 'odcięło Cię?', lines: ['czekaj,', 'zegar naprawi'], tone: 'ok' }, { code: 'koniec', lines: ['usuń netem', 'i zegar'], tone: 'ok' }],
      note: 'Najbezpieczniej w kontenerze.' }] },
    { plik: 'kierunek', pytania: [19, 20, 21, 61, 78], svg: ['przeplyw', {
      title: 'Dlaczego 100, a nie 200 ms?',
      alt: 'netem tylko na serwerze.',
      steps: [{ code: 'klient', lines: ['pytanie', 'wychodzi'], tone: 'net' }, { code: 'droga tam', lines: ['0 ms', 'bez netem'], tone: 'ok' }, { code: 'serwer, wyjście', lines: ['netem', 'czeka 100 ms'], tone: 'no' }, { code: 'klient', lines: ['razem', '100,3 ms'], tone: 'ok' }],
      note: 'netem po obu stronach dałby 200 ms.' }] },
    { plik: 'jitter', pytania: [22, 23, 24, 66, 85, 86], svg: ['warstwy', {
      title: 'Jak wahanie miesza kolejność?',
      alt: '100 ms ± 30 ms, przykład.',
      rows: [{ name: 'pakiet 1', desc: 'wysłany 0, w drodze 125 ms', tag: 'jest po 125', tone: 'no' }, { name: 'pakiet 2', desc: 'wysłany 20, w drodze 75 ms', tag: 'jest po 95', tone: 'ok' }, { name: 'bufor', desc: 'czeka i układa', tag: '1, 2', tone: 'ok' }],
      note: 'Drugi wyprzedził pierwszego, nic nie zginęło.' }] },
    { plik: 'duplikat', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Kto usunie powtórkę?',
      alt: 'Pakiet przyszedł dwa razy.',
      rows: [{ name: 'TCP', desc: 'jądro usuwa samo', tag: 'liczone raz', tone: 'ok' }, { name: 'UDP', desc: 'oddaje oba', tag: 'liczone dwa razy', tone: 'no' }, { name: 'UDP z numerem', desc: 'program pamięta', tag: 'liczone raz', tone: 'ok' }],
      note: 'Bez numeru program nie odróżni powtórki.' }] },
    { plik: 'bezpiecznik', pytania: [28, 30], svg: ['przeplyw', {
      title: 'Co robi bezpiecznik?',
      alt: 'Partner nie odpowiada.',
      steps: [{ code: 'zamknięty', lines: ['próbuje,', 'liczy błędy'], tone: 'ok' }, { code: 'otwarty', lines: ['nie dzwoni,', 'błąd od razu'], tone: 'no' }, { code: 'półotwarty', lines: ['kilka prób', 'na sprawdzenie'], tone: 'host' }, { code: 'zamknięty', lines: ['partner', 'wrócił'], tone: 'ok' }],
      note: 'Zła konfiguracja: nigdy się nie otwiera.' }] },
    { plik: 'sql', pytania: [31, 32, 33, 58, 59, 60, 97, 98], svg: ['warstwy', {
      title: 'Kto pilnuje czasu przy bazie?',
      alt: 'Trzy różne czekania.',
      rows: [{ name: 'connectionTimeout', desc: 'kolejka po połączenie', tag: 'pula, 30 s', tone: 'host' }, { name: 'statement timeout', desc: 'długie zapytanie', tag: 'baza', tone: 'ok' }, { name: 'socketTimeout', desc: 'cisza w sieci', tag: 'domyślnie brak', tone: 'no' }],
      note: 'Suma ma zmieścić się w limicie użytkownika.' }] },
    { plik: 'platnosc', pytania: [34, 35, 36, 93, 94], svg: ['przeplyw', {
      title: 'Skąd dwie płatności?',
      alt: 'Zerwane połączenie.',
      steps: [{ code: 'POST', lines: ['serwer', 'zapisał'], tone: 'ok' }, { code: 'RST', lines: ['odpowiedź', 'przepadła'], tone: 'no' }, { code: 'POST znowu', lines: ['ten sam', 'klucz'], tone: 'host' }, { code: 'serwer', lines: ['zna klucz:', 'stary wynik'], tone: 'ok' }],
      note: 'Bez klucza pobrałby pieniądze drugi raz.' }] },
    { plik: 'chaos', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Eksperyment z hamulcem',
      alt: 'Najpierw plan.',
      steps: [{ code: 'hipoteza', lines: ['co ma się', 'stać?'], tone: 'net' }, { code: '1% ruchu', lines: ['mały', 'zasięg'], tone: 'ok' }, { code: 'próg', lines: ['błędów za dużo?', 'stop'], tone: 'no' }, { code: 'wniosek', lines: ['popraw', 'i powtórz'], tone: 'ok' }],
      note: 'Bez progu nie ma kiedy przerwać.' }] },
    { plik: 'pasmo', pytania: [40, 41, 42, 67, 83, 84], svg: ['warstwy', {
      title: 'Ile potrwa pobieranie?',
      alt: 'Łącze 1 Mbit/s, bajty razy 8.',
      rows: [{ name: '500 KB', desc: '4 000 000 bitów', tag: '4 s', tone: 'ok' }, { name: '5 MB', desc: '40 000 000 bitów', tag: '40 s', tone: 'host' }, { name: '5 MB, limit 30 s', desc: 'przerwane', tag: 'błąd', tone: 'no' }],
      note: 'Zmierzone 4,19 s zawiera nagłówki pakietów.' }] },
    { plik: 'narzedzie', pytania: [49, 50, 51, 52, 53, 54, 77, 95, 96], svg: ['warstwy', {
      title: 'netem czy Toxiproxy?',
      alt: 'Zależy, co chcesz zepsuć.',
      rows: [{ name: 'wolna odpowiedź API', desc: 'Toxiproxy', tag: 'bez uprawnień', tone: 'ok' }, { name: 'zerwane połączenie', desc: 'Toxiproxy', tag: 'bez uprawnień', tone: 'ok' }, { name: 'straty, MTU', desc: 'netem', tag: 'NET_ADMIN', tone: 'host' }, { name: 'DNS przez UDP', desc: 'netem lub atrapa', tag: 'NET_ADMIN', tone: 'host' }],
      note: 'Toxiproxy widzi dane TCP, nie pakiety.' }] },
    { plik: 'asercja', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co sprawdza ten test?',
      alt: 'Limit w kodzie: 2 s.',
      rows: [{ name: 'jakiś wyjątek', desc: 'klient czekał 60 s', tag: 'zielony', tone: 'no' }, { name: 'typ wyjątku', desc: 'klient czekał 60 s', tag: 'zielony', tone: 'no' }, { name: 'typ i 1,9–2,6 s', desc: 'klient czekał 60 s', tag: 'czerwony', tone: 'ok' }],
      note: 'Dopiero czas ujawnia zły limit.' }] },
    { plik: 'broker', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Czy konsument wrócił?',
      alt: 'Test z Toxiproxy.',
      steps: [{ code: 'wyłącz', lines: ['proxy', 'przed brokerem'], tone: 'no' }, { code: 'włącz', lines: ['po', 'minucie'], tone: 'ok' }, { code: 'wyślij', lines: ['nową', 'wiadomość'], tone: 'net' }, { code: 'odebrana?', lines: ['dopiero to', 'jest dowód'], tone: 'ok' }],
      note: 'Samo połączenie to za mało.' }] },
    { plik: 'budzet', pytania: [89], svg: ['warstwy', {
      title: 'Jak rozdać 3 sekundy?',
      alt: 'Kroki idą po kolei.',
      rows: [{ name: 'pula', desc: 'połączenie z bazą', tag: '0,25 s', tone: 'ok' }, { name: 'zapytanie', desc: 'baza', tag: '0,5 s', tone: 'ok' }, { name: 'partner', desc: 'całe wywołanie', tag: '1,8 s', tone: 'ok' }, { name: 'zapas', desc: 'własna praca', tag: '0,45 s', tone: 'host' }],
      note: '0,25 + 0,5 + 1,8 + 0,45 = 3 s' }] },
    { plik: 'prio', pytania: [91, 92], svg: ['warstwy', {
      title: 'Opóźnij tylko jeden host',
      alt: 'Zmierzone na prio i netem.',
      rows: [{ name: '10.0.0.5', desc: 'filtr, klasa 1:3', tag: '200 ms', tone: 'host' }, { name: 'inny host, sam prio', desc: 'ruch masowy też do 1:3', tag: '200 ms', tone: 'no' }, { name: 'inny host, priomap 0', desc: 'zawsze 1:1', tag: 'poniżej 1 ms', tone: 'ok' }],
      note: 'priomap z zer trzyma resztę z dala od netem.' }] },
    { plik: 'kierunki', pytania: [72], svg: ['warstwy', {
      title: 'W którą stronę?',
      alt: 'Nazwy w Toxiproxy.',
      rows: [{ name: 'upstream', desc: 'klient do serwera', tag: 'pytanie', tone: 'net' }, { name: 'downstream', desc: 'serwer do klienta', tag: 'odpowiedź', tone: 'ok' }],
      note: 'Wolny partner to downstream.' }] },
    { plik: 'polecenie', pytania: [62, 63], svg: ['warstwy', {
      title: 'Jak czytać polecenie tc?',
      alt: 'tc qdisc add dev eth0 root netem',
      rows: [{ name: 'dev eth0', desc: 'który interfejs', tag: 'gdzie', tone: 'net' }, { name: 'delay 100ms', desc: 'opóźnienie', tag: 'zawsze', tone: 'ok' }, { name: 'delay 100ms 30ms', desc: 'drugie to wahanie', tag: '70–130 ms', tone: 'host' }],
      note: 'Słowa jitter w poleceniu nie ma.' }] },
  ],
  '09': [
    { plik: 'warstwy', pytania: [61, 62, 65, 81, 82], svg: ['warstwy', {
      title: 'Na którym piętrze stoi błąd?',
      alt: 'Od dołu do góry, jak prawdziwe połączenie.',
      rows: [{ name: 'DNS', desc: 'UnknownHost, NXDOMAIN', tag: 'nazwa', tone: 'net' }, { name: 'TCP', desc: 'refused, timed out', tag: 'port', tone: 'host' }, { name: 'TLS', desc: 'PKIX, hostname mismatch', tag: 'certyfikat', tone: 'no' }, { name: 'HTTP', desc: '4xx, 5xx albo cisza', tag: 'rozmowa', tone: 'ok' }, { name: 'aplikacja i baza', desc: 'wolno, PSQLException', tag: 'program', tone: 'ok' }],
      note: 'Pierwszy zły krok kończy szukanie niżej.' }] },
    { plik: 'sonda', pytania: [13, 68, 76, 77, 78, 83, 84], svg: ['warstwy', {
      title: 'Co zmierzyła sonda?',
      alt: 'Czas do wyniku.',
      rows: [{ name: 'refused', desc: 'TCP, ktoś odmówił', tag: '11 ms', tone: 'host' }, { name: 'drop', desc: 'TCP, cisza', tag: '2003 ms', tone: 'no' }, { name: 'zawieszony', desc: 'HTTP, cisza po TLS', tag: '2004 ms', tone: 'no' }, { name: 'wolny', desc: 'odpowiedź 200', tag: '1533 ms', tone: 'ok' }, { name: 'baza', desc: 'odpowiedź 500', tag: '76 ms', tone: 'ok' }, { name: 'konserwacja', desc: 'odpowiedź 503', tag: '74 ms', tone: 'ok' }],
      note: 'Zielone: sieć działa, problem jest wyżej.' }] },
    { plik: 'nazwa', pytania: [1, 2, 3, 79, 85, 86], svg: ['warstwy', {
      title: 'Kto zna tę nazwę?',
      alt: 'db.prod.atlas',
      rows: [{ name: 'laptop z VPN', desc: 'firmowy DNS', tag: 'zna', tone: 'ok' }, { name: 'stary klaster', desc: 'przekazuje do firmy', tag: 'zna', tone: 'ok' }, { name: 'nowy klaster', desc: 'nikt nie ustawił', tag: 'NXDOMAIN', tone: 'no' }],
      note: 'Dlatego dig rób w podzie.' }] },
    { plik: 'refused', pytania: [4, 5, 6, 7, 8, 9, 63, 64], svg: ['warstwy', {
      title: 'Odmowa czy cisza?',
      alt: 'Czas zdradza przyczynę.',
      rows: [{ name: 'kilka ms', desc: 'Connection refused', tag: 'port, usługa', tone: 'host' }, { name: 'cały limit', desc: 'Connect timed out', tag: 'zapora, trasa', tone: 'no' }],
      note: 'Przy odmowie idź do serwera, przy ciszy na drogę.' }] },
    { plik: 'san', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Czy nazwa jest na liście?',
      alt: 'Klient woła new.atlas.test.',
      rows: [{ name: 'SAN: old', desc: 'nie ma', tag: 'mismatch', tone: 'no' }, { name: 'SAN: old, new', desc: 'jest', tag: 'działa', tone: 'ok' }],
      note: 'Trzymaj obie nazwy, dopóki stara jest w użyciu.' }] },
    { plik: 'curlw', pytania: [14, 15, 75], svg: ['warstwy', {
      title: 'Gdzie zginęło 1,5 sekundy?',
      alt: 'Przykład curl -w.',
      rows: [{ name: 'DNS, TCP, TLS', desc: 'do 0,04 s', tag: 'sieć', tone: 'ok' }, { name: 'do pierwszego bajtu', desc: 'od 0,04 do 1,53 s', tag: 'serwer', tone: 'no' }, { name: 'treść', desc: 'od 1,53 do 1,54 s', tag: 'sieć', tone: 'ok' }],
      note: 'Szukaj w programie, nie w łączu.' }] },
    { plik: 'zaleznosc', pytania: [16, 17, 18, 67], svg: ['przeplyw', {
      title: 'Kto tu nie działa?',
      alt: 'API oddaje 500.',
      steps: [{ code: 'Ty', lines: ['pytasz', 'API'], tone: 'ok' }, { code: 'API', lines: ['odpowiada', '500'], tone: 'host' }, { code: 'baza', lines: ['nie odpowiada', 'API'], tone: 'no' }, { code: 'test', lines: ['z poda', 'API'], tone: 'ok' }],
      note: 'Teraz klientem jest API: zacznij od nowa.' }] },
    { plik: 'kody', pytania: [19, 20, 21, 66], svg: ['warstwy', {
      title: 'Co mówi serwer?',
      alt: 'Kod i nagłówek.',
      rows: [{ name: '503, Retry-After: 120', desc: 'wróć za 2 minuty', tag: 'planowane', tone: 'ok' }, { name: '503 bez nagłówka', desc: 'przeciążenie, awaria?', tag: 'sprawdź', tone: 'host' }, { name: '500', desc: 'błąd w programie', tag: 'szukaj w logach', tone: 'no' }],
      note: 'Dodaj losowość, żeby nie wrócić razem.' }] },
    { plik: 'hang', pytania: [22, 23, 24, 73], svg: ['przeplyw', {
      title: 'Najpierw ślady, potem restart',
      alt: 'Aplikacja milczy.',
      steps: [{ code: 'zrzut 1', lines: ['wątki czekają', 'na pulę'], tone: 'host' }, { code: 'zrzut 2', lines: ['po 5 s', 'to samo'], tone: 'host' }, { code: 'zrzut 3', lines: ['po 10 s', 'to samo'], tone: 'no' }, { code: 'restart', lines: ['teraz', 'można'], tone: 'ok' }],
      note: 'Po restarcie nie byłoby czego badać.' }] },
    { plik: 'miejsce', pytania: [25, 26, 27, 69, 95], svg: ['warstwy', {
      title: 'Skąd testować?',
      alt: 'Tam, gdzie jest kłopot.',
      rows: [{ name: 'laptop', desc: 'inny DNS, inna zapora', tag: 'myli', tone: 'no' }, { name: 'pod aplikacji', desc: 'te same warunki', tag: 'prawda', tone: 'ok' }, { name: 'Internet', desc: 'gdy puka partner', tag: 'prawda', tone: 'ok' }],
      note: 'kubectl debug dołoży narzędzia do poda.' }] },
    { plik: 'ip', pytania: [28, 29, 30, 70], svg: ['warstwy', {
      title: 'Co omija test po adresie?',
      alt: 'curl -k https://10.0.8.21',
      rows: [{ name: 'adres zamiast nazwy', desc: 'omija DNS', tag: 'podejrzany 1', tone: 'host' }, { name: '-k', desc: 'omija certyfikat', tag: 'podejrzany 2', tone: 'host' }, { name: 'TCP', desc: 'sprawdzone', tag: 'niewinny', tone: 'ok' }],
      note: 'dig zbada pierwszego, s_client drugiego.' }] },
    { plik: 'zaufanie', pytania: [31, 32, 33, 99, 100], svg: ['warstwy', {
      title: 'Kto komu ufa?',
      alt: 'Ten sam serwer partnera.',
      rows: [{ name: 'curl', desc: 'lista systemu', tag: 'urząd jest', tone: 'ok' }, { name: 'Java', desc: 'własny truststore', tag: 'brak: PKIX', tone: 'no' }],
      note: 'Dodaj urząd, a nie certyfikat serwera.' }] },
    { plik: 'wezly', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dlaczego tylko 30%?',
      alt: 'Trzy węzły za load balancerem.',
      rows: [{ name: 'węzeł 1', desc: 'odpowiada', tag: '200', tone: 'ok' }, { name: 'węzeł 2', desc: 'odpowiada', tag: '200', tone: 'ok' }, { name: 'węzeł 3', desc: 'jedna trzecia ruchu', tag: '500', tone: 'no' }],
      note: 'curl --resolve sprawdzi każdy z osobna.' }] },
    { plik: 'wdrozenie', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Czy to przez wdrożenie?',
      alt: 'Błędy od 5 minut.',
      steps: [{ code: 'diff', lines: ['co się', 'zmieniło?'], tone: 'net' }, { code: 'rollback', lines: ['ludzie', 'pracują'], tone: 'ok' }, { code: 'błąd zniknął?', lines: ['to jest', 'dowód'], tone: 'host' }, { code: 'analiza', lines: ['spokojnie,', 'poza produkcją'], tone: 'ok' }],
      note: 'Zbieżność czasu to trop, nie dowód.' }] },
    { plik: 'restart', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dlaczego restart pomaga na 20 minut?',
      alt: 'Pula 10 połączeń, przykład.',
      rows: [{ name: '0 min', desc: 'zajęte 0', tag: 'działa', tone: 'ok' }, { name: '10 min', desc: 'nieoddane 5', tag: 'działa', tone: 'host' }, { name: '20 min', desc: 'nieoddane 10', tag: 'błędy', tone: 'no' }, { name: 'restart', desc: 'zajęte 0', tag: 'od nowa', tone: 'brak' }],
      note: 'Zbierz metryki przed restartem.' }] },
    { plik: 'ping', pytania: [43, 44, 45, 46, 47, 48, 71], svg: ['warstwy', {
      title: 'Co naprawdę mówi ping?',
      alt: 'Dwa różne rodzaje ruchu.',
      rows: [{ name: 'ping tak, port nie', desc: 'zapora zatrzymuje port', tag: 'awaria', tone: 'no' }, { name: 'ping nie, port tak', desc: 'zapora zatrzymuje ICMP', tag: 'działa', tone: 'ok' }],
      note: 'Sprawdzaj ten port, którego używa klient.' }] },
    { plik: 'zgloszenie', pytania: [49, 50, 51, 74, 92, 97, 98], svg: ['warstwy', {
      title: 'Zgłoszenie, które ktoś rozwiąże',
      alt: 'Przypadek drop.',
      rows: [{ name: 'objaw', desc: 'TCP timeout, 2003 ms', tag: 'co', tone: 'ok' }, { name: 'droga', desc: '10.60.1.2 do 10.60.1.1:8002', tag: 'gdzie', tone: 'ok' }, { name: 'od kiedy, zmiana', desc: 'godzina UTC, numer', tag: 'kiedy', tone: 'ok' }, { name: 'wykluczone', desc: 'DNS działa, 8443 działa', tag: 'czego nie', tone: 'ok' }, { name: '„sieć nie działa!!!”', desc: 'nie ma czego szukać', tag: 'odbite', tone: 'no' }],
      note: 'Hasła nie są potrzebne nigdy.' }] },
    { plik: 'limit', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kto ma rację?',
      alt: 'Log mówi timeout, pcap pokazuje odpowiedź.',
      rows: [{ name: '0,0 s', desc: 'klient pyta', tag: 'start', tone: 'net' }, { name: '2,0 s', desc: 'klient rezygnuje', tag: 'log: timeout', tone: 'no' }, { name: '2,1 s', desc: 'odpowiedź dociera', tag: 'pcap: jest', tone: 'ok' }],
      note: 'Obie strony. Zabrakło 0,1 s.' }] },
    { plik: 'cache', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kto pamięta stary adres?',
      alt: '10 minut po zmianie.',
      rows: [{ name: 'dig', desc: 'pyta teraz', tag: 'nowy', tone: 'ok' }, { name: 'cache Javy', desc: 'domyślnie 30 s', tag: 'nowy', tone: 'ok' }, { name: 'połączenie w puli', desc: 'otwarte wcześniej', tag: 'stary', tone: 'no' }],
      note: 'Skróć życie połączeń w puli.' }] },
    { plik: 'trace', pytania: [58, 59, 60, 72], svg: ['przeplyw', {
      title: 'Jeden numer przez wszystkie usługi',
      alt: 'traceparent',
      steps: [{ code: 'brama', lines: ['abc123', 'w logu'], tone: 'ok' }, { code: 'api', lines: ['abc123', 'w logu'], tone: 'ok' }, { code: 'kolejka', lines: ['nie przekazała', 'numeru'], tone: 'no' }, { code: 'worker', lines: ['nowy numer', 'ślad urwany'], tone: 'brak' }],
      note: 'Wystarczy jedna usługa, by zgubić ślad.' }] },
    { plik: 'rst', pytania: [87, 88], svg: ['przeplyw', {
      title: 'Kto wysłał RST?',
      alt: 'Tylko o 2:00.',
      steps: [{ code: 'klient', lines: ['dostaje', 'RST'], tone: 'no' }, { code: 'baza', lines: ['niczego', 'nie wysłała'], tone: 'ok' }, { code: 'w środku', lines: ['zapora', 'lub NAT'], tone: 'host' }, { code: 'o 2:00', lines: ['co się', 'wtedy dzieje?'], tone: 'net' }],
      note: 'Potrzebne są nagrania z obu stron.' }] },
    { plik: 'mtr', pytania: [89, 90], svg: ['warstwy', {
      title: 'Który skok jest winny?',
      alt: 'Przykład mtr.',
      rows: [{ name: 'skok 3', desc: '40% strat, dalej 0%', tag: 'nic nie znaczy', tone: 'ok' }, { name: 'skok 5', desc: '20% strat', tag: 'tu się zaczyna', tone: 'no' }, { name: 'skok 6 i cel', desc: 'też 20% strat', tag: 'potwierdza', tone: 'no' }],
      note: 'Liczy się strata, która trwa do celu.' }] },
    { plik: 'sonda-k8s', pytania: [93, 94], svg: ['warstwy', {
      title: 'Dlaczego pod bywa niegotowy?',
      alt: 'timeoutSeconds: 1',
      rows: [{ name: 'zwykle', desc: 'odpowiedź 0,2 s', tag: 'gotowy', tone: 'ok' }, { name: 'sprzątanie pamięci', desc: 'odpowiedź 1,3 s', tag: 'niegotowy', tone: 'no' }],
      note: 'Zła ścieżka psułaby sondę zawsze.' }] },
    { plik: 'webhook', pytania: [96], svg: ['warstwy', {
      title: 'Czy partner do nas dotarł?',
      alt: 'Logi LB i WAF.',
      rows: [{ name: 'brak wpisu', desc: 'zatrzymane wcześniej', tag: 'DNS, zapora', tone: 'no' }, { name: 'wpis: odrzucone', desc: 'reguła WAF', tag: 'popraw regułę', tone: 'host' }, { name: 'wpis: przyjęte', desc: 'szukaj w aplikacji', tag: 'logi', tone: 'ok' }],
      note: 'Jedno pytanie dzieli sprawę na pół.' }] },
  ],
  '10': [
    { plik: 'etapy', pytania: [61, 73, 80, 97, 98], svg: ['warstwy', {
      title: 'Sześć awarii, co widzi Java?',
      alt: 'Etapy maratonu.',
      rows: [{ name: '1. zły adres', desc: 'Connection refused', tag: 'od razu', tone: 'host' }, { name: '2. zła trasa', desc: 'Connect timed out', tag: 'cisza', tone: 'no' }, { name: '3. zapora', desc: 'Connect timed out', tag: 'cisza', tone: 'no' }, { name: '4. brak pośredniego', desc: 'SSLHandshake, PKIX', tag: 'od razu', tone: 'host' }, { name: '5. MTU', desc: 'Read timed out', tag: 'duże wiszą', tone: 'no' }, { name: '6. martwy DNS', desc: 'działa, ale późno', tag: 'plus 2 s', tone: 'net' }],
      note: 'Etapy 2 i 3 wyglądają tak samo.' }] },
    { plik: 'strona', pytania: [21, 62, 76, 82, 95, 96], svg: ['warstwy', {
      title: 'Gdzie leży dowód?',
      alt: 'Które polecenie i na którym komputerze.',
      rows: [{ name: 'serwer: 1, 2, 3', desc: 'ss, ip route get, tcpdump', tag: 'połowa', tone: 'ok' }, { name: 'klient: 4, 6', desc: 's_client, dig', tag: 'dwa', tone: 'net' }, { name: 'droga: 5', desc: 'ping -M do, licznik ICMP', tag: 'jeden', tone: 'host' }],
      note: 'Patrząc tylko od klienta, nie rozwiążesz połowy.' }] },
    { plik: 'adres', pytania: [1, 2, 3, 81], svg: ['warstwy', {
      title: 'Kto dostanie się do usługi?',
      alt: 'Pod o adresie 10.2.2.2.',
      rows: [{ name: 'słucha na 127.0.0.1', desc: 'z tego samego poda', tag: 'działa', tone: 'ok' }, { name: 'słucha na 127.0.0.1', desc: 'z innego poda', tag: 'refused', tone: 'no' }, { name: 'słucha na 0.0.0.0', desc: 'z innego poda', tag: 'działa', tone: 'ok' }],
      note: 'System odmawia, bo pod tym adresem nikogo nie ma.' }] },
    { plik: 'powrot', pytania: [4, 5, 6, 19, 20, 63, 64, 83, 84], svg: ['przeplyw', {
      title: 'Dokąd poszła odpowiedź?',
      alt: 'Etap 2.',
      steps: [{ code: 'klient', lines: ['SYN', '10.1.1.2'], tone: 'net' }, { code: 'serwer', lines: ['dostał,', 'odpowiada'], tone: 'ok' }, { code: '10.2.2.254', lines: ['kto to?', 'cisza'], tone: 'no' }, { code: 'klient', lines: ['czeka 4 s', 'timeout'], tone: 'no' }],
      note: 'Naprawa: brama 10.2.2.1.' }] },
    { plik: 'dwa', pytania: [7, 8, 65, 75, 85, 86], svg: ['przeplyw', {
      title: 'Dowód na zaporę',
      alt: 'Etap 3.',
      steps: [{ code: 'SYN', lines: ['dochodzi', 'do serwera'], tone: 'ok' }, { code: 'SYN znowu', lines: ['ten sam', 'numer'], tone: 'host' }, { code: 'odpowiedź', lines: ['nie ma', 'SYN-ACK'], tone: 'no' }, { code: 'licznik', lines: ['reguła drop', 'rośnie'], tone: 'no' }],
      note: 'Dopiero wszystko razem wskazuje regułę.' }] },
    { plik: 'lancuch', pytania: [10, 11, 12, 25, 26, 27, 66, 67, 87, 88], svg: ['warstwy', {
      title: 'Co wysyła serwer?',
      alt: 'Klient ufa tylko urzędowi głównemu.',
      rows: [{ name: 'sam liść', desc: 'brakuje ogniwa', tag: 'kod 21', tone: 'no' }, { name: 'liść i pośredni', desc: 'droga jest cała', tag: 'kod 0', tone: 'ok' }, { name: 'curl -k', desc: 'nikt nie sprawdza', tag: 'ukryty błąd', tone: 'no' }],
      note: 'fullchain.pem zawiera oba.' }] },
    { plik: 'dziura', pytania: [13, 22, 68, 71, 77, 91, 92], svg: ['przeplyw', {
      title: 'Czarna dziura MTU',
      alt: 'Etap 5.',
      steps: [{ code: 'serwer', lines: ['pakiet', '1500 B'], tone: 'net' }, { code: 'router', lines: ['łącze 1400,', 'wyrzuca'], tone: 'no' }, { code: 'ICMP', lines: ['„za duży”', 'też wyrzucone'], tone: 'no' }, { code: 'serwer', lines: ['nie wie,', 'wysyła znowu'], tone: 'host' }],
      note: 'Mała odpowiedź mieści się i przechodzi.' }] },
    { plik: 'rozmiar', pytania: [14, 23, 69, 70, 72, 89, 90], svg: ['warstwy', {
      title: 'Skąd 1372 i 1360?',
      alt: 'Łącze o MTU 1400.',
      rows: [{ name: 'ping 1372', desc: '1372 + 8 + 20 = 1400', tag: 'przechodzi', tone: 'ok' }, { name: 'ping 1400', desc: '1400 + 8 + 20 = 1428', tag: 'ginie', tone: 'no' }, { name: 'MSS', desc: '1400 − 20 − 20', tag: '1360', tone: 'host' }],
      note: 'ping dolicza ICMP i IP, a MSS odejmuje IP i TCP.' }] },
    { plik: 'mss', pytania: [15, 24], svg: ['warstwy', {
      title: 'Jak naprawić drogę?',
      alt: 'Dwa sposoby, najlepiej oba.',
      rows: [{ name: 'MSS clamping', desc: 'router poprawia SYN', tag: '1360', tone: 'ok' }, { name: 'ICMP typ 3 kod 4', desc: 'serwer sam zmniejszy', tag: 'przepuść', tone: 'ok' }, { name: 'restart aplikacji', desc: 'te same pakiety', tag: 'bez zmian', tone: 'no' }],
      note: 'MSS działa tylko dla TCP.' }] },
    { plik: 'dns', pytania: [16, 17, 18, 58, 59, 60, 74, 93, 94], svg: ['warstwy', {
      title: 'Ile trwa pytanie o nazwę?',
      alt: 'Dwa serwery DNS na liście.',
      rows: [{ name: 'oba żyją', desc: 'pierwszy odpowiada', tag: 'ok. 1 ms', tone: 'ok' }, { name: 'pierwszy martwy', desc: 'timeout:2, potem drugi', tag: '2 s', tone: 'host' }, { name: 'oba martwe', desc: '2 s × 2 serwery', tag: '4 s', tone: 'no' }, { name: 'oba, domyślnie', desc: '5 s × 2 serwery × 2', tag: '20 s', tone: 'no' }],
      note: 'Równe sekundy w opóźnieniach to znak DNS.' }] },
    { plik: 'trwale', pytania: [9, 40, 41, 42], svg: ['warstwy', {
      title: 'Dlaczego problem wrócił?',
      alt: 'Po restarcie serwera.',
      rows: [{ name: 'nft add rule', desc: 'tylko pamięć', tag: 'znika', tone: 'no' }, { name: '/etc/nftables.conf', desc: 'zapora', tag: 'zostaje', tone: 'ok' }, { name: 'ip route replace', desc: 'tylko pamięć', tag: 'znika', tone: 'no' }, { name: 'netplan', desc: 'adresy i trasy', tag: 'zostaje', tone: 'ok' }],
      note: 'Czego nie ma w pliku, tego nie będzie.' }] },
    { plik: 'zapora', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Naprawa czy otwarcie drzwi?',
      alt: 'Przeszkadzała jedna reguła.',
      rows: [{ name: 'wyjątek dla sieci', desc: 'jeden adres i port', tag: 'działa', tone: 'ok' }, { name: 'zapora wyłączona', desc: 'wszystko otwarte', tag: 'też działa', tone: 'no' }],
      note: 'Test wyjdzie tak samo, bezpieczeństwo nie.' }] },
    { plik: 'icmp', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Które ICMP wpuścić?',
      alt: 'Z Internetu.',
      rows: [{ name: 'typ 3 kod 4', desc: '„pakiet za duży”', tag: 'wpuść', tone: 'ok' }, { name: 'echo', desc: 'ping', tag: 'z limitem', tone: 'host' }, { name: 'redirect', desc: 'zmiana trasy', tag: 'odrzuć', tone: 'no' }, { name: 'wszystko', desc: 'bez wyboru', tag: 'za dużo', tone: 'no' }],
      note: 'IPv6 potrzebuje jeszcze szukania sąsiadów.' }] },
    { plik: 'publiczny', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kto zna nazwy firmowe?',
      alt: 'db.corp.example',
      rows: [{ name: 'DNS firmowy', desc: 'zna', tag: '10.0.8.21', tone: 'ok' }, { name: '8.8.8.8', desc: 'nie zna', tag: 'NXDOMAIN', tone: 'no' }, { name: 'oba na liście', desc: 'zależy, kto odpowie', tag: 'losowo', tone: 'no' }],
      note: 'Zapasowy też musi być firmowy.' }] },
    { plik: 'raport', pytania: [37, 38, 39, 43, 44, 45, 78, 79, 99, 100], svg: ['przeplyw', {
      title: 'Jeden etap w raporcie',
      alt: 'Etap 1.',
      steps: [{ code: 'objaw', lines: ['curl: refused', 'po 0 ms'], tone: 'no' }, { code: 'dowód', lines: ['ss: słucha na', '127.0.0.1'], tone: 'host' }, { code: 'naprawa', lines: ['server.address', '0.0.0.0'], tone: 'net' }, { code: 'ten sam curl', lines: ['kod', '200'], tone: 'ok' }],
      note: 'Początek i koniec to to samo polecenie.' }] },
    { plik: 'vxlan', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dlaczego tylko między węzłami?',
      alt: 'VXLAN dokłada 50 bajtów.',
      rows: [{ name: 'ten sam węzeł', desc: '1500, bez tunelu', tag: 'działa', tone: 'ok' }, { name: 'inny węzeł', desc: '1500 + 50 = 1550', tag: 'ginie', tone: 'no' }, { name: 'inny, MTU 1450', desc: '1450 + 50 = 1500', tag: 'działa', tone: 'ok' }],
      note: 'Testuj między różnymi węzłami.' }] },
    { plik: 'vpn', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Połowa drogi przez VPN',
      alt: 'Brakuje trasy w oddziale.',
      steps: [{ code: 'centrala', lines: ['przez tunel', 'do oddziału'], tone: 'ok' }, { code: 'oddział', lines: ['odebrał,', 'odpowiada'], tone: 'ok' }, { code: 'trasa?', lines: ['nie ma: idzie', 'do Internetu'], tone: 'no' }, { code: 'centrala', lines: ['czeka', 'timeout'], tone: 'no' }],
      note: 'Sprawdź ip route get po obu stronach.' }] },
    { plik: 'ca', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Nowy wystawca certyfikatu',
      alt: 'Kto się połączy?',
      rows: [{ name: 'ma nowe CA', desc: 'serwer wysyła całość', tag: 'działa', tone: 'ok' }, { name: 'nie ma nowego CA', desc: 'serwer wysyła całość', tag: 'PKIX', tone: 'no' }, { name: 'ma nowe CA', desc: 'serwer wysyła sam liść', tag: 'PKIX', tone: 'no' }],
      note: 'Najpierw dodaj CA klientom, potem zmień certyfikat.' }] },
    { plik: 'strefa', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co zmieniła aktualizacja?',
      alt: 'firewall-cmd --list-all',
      rows: [{ name: 'przed', desc: 'porty: 22, 8080', tag: 'działa', tone: 'ok' }, { name: 'po', desc: 'porty: 22', tag: '8080 zamknięty', tone: 'no' }, { name: 'naprawa', desc: '--permanent, --reload', tag: 'działa', tone: 'ok' }],
      note: 'Aplikacji nikt nie ruszał.' }] },
  ],
};
