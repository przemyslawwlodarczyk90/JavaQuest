module.exports = {
  '01': [
    { plik: 'connect', pytania: [1, 2, 3, 4, 5, 6, 65, 66, 67, 89, 90], svg: ['warstwy', {
      title: 'Odmowa czy cisza?',
      alt: 'Pomiar connect.',
      rows: [{ name: 'zamknięty port', desc: 'RST', tag: '10 ms', tone: 'no' }, { name: 'cisza, timeout 1,5 s', desc: 'brak odpowiedzi na SYN', tag: '1503 ms', tone: 'host' }, { name: 'cisza, bez timeoutu', desc: 'system ponawia SYN', tag: 'około 2 min', tone: 'no' }],
      note: 'Odmowa to też odpowiedź: sieć działa.' }] },
    { plik: 'polotwarte', pytania: [7, 8, 9, 34, 35, 36], svg: ['przeplyw', {
      title: 'Połączenie, którego już nie ma',
      alt: 'Serwer stracił zasilanie.',
      steps: [{ code: 'serwer', lines: ['znika', 'bez FIN'], tone: 'no' }, { code: 'klient', lines: ['widzi', 'ESTAB'], tone: 'host' }, { code: 'read()', lines: ['czeka', 'bez końca'], tone: 'no' }, { code: 'SO_TIMEOUT', lines: ['przerywa', 'po 5 s'], tone: 'ok' }],
      note: 'ESTAB to tylko zdanie jednej strony.' }] },
    { plik: 'strumien', pytania: [10, 11, 12, 69, 99], svg: ['przeplyw', {
      title: 'Trzy wiadomości, jeden odczyt',
      alt: 'TCP to strumień.',
      steps: [{ code: 'write 1', lines: ['{"id":1}', 'wysłane'], tone: 'net' }, { code: 'write 2 i 3', lines: ['{"id":2}', '{"id":3}'], tone: 'net' }, { code: 'bufor', lines: ['leżą razem', 'bez granic'], tone: 'host' }, { code: 'read()', lines: ['oddaje', 'wszystkie trzy'], tone: 'no' }],
      note: 'Granicę musi wyznaczyć ramka.' }] },
    { plik: 'kawalek', pytania: [13, 14, 15, 70, 71, 81], svg: ['warstwy', {
      title: 'Ile odda read()?',
      alt: 'Ramka ma 12 bajtów.',
      rows: [{ name: 'pierwszy read()', desc: 'tyle, ile już przyszło', tag: '9', tone: 'no' }, { name: 'drugi read()', desc: 'reszta', tag: '3', tone: 'host' }, { name: 'readFully', desc: 'czyta do skutku', tag: '12', tone: 'ok' }],
      note: 'Na localhost zwykle przychodzi wszystko naraz.' }] },
    { plik: 'nagle', pytania: [16, 17, 18, 73, 74, 75, 85, 86], svg: ['przeplyw', {
      title: 'Skąd się bierze 40 ms?',
      alt: 'Dwa małe write().',
      steps: [{ code: 'klient', lines: ['wysyła', 'nagłówek'], tone: 'net' }, { code: 'klient', lines: ['z treścią czeka', 'na ACK'], tone: 'host' }, { code: 'serwer', lines: ['z ACK czeka', 'na resztę'], tone: 'no' }, { code: 'po 40 ms', lines: ['serwer ustępuje', 'rusza dalej'], tone: 'ok' }],
      note: 'Jeden zapis całej ramki usuwa problem.' }] },
    { plik: 'dlugosc', pytania: [19, 20, 21, 72, 82], svg: ['warstwy', {
      title: 'Klient pisze: długość 2 GB',
      alt: 'Co zrobi serwer?',
      rows: [{ name: 'bez limitu', desc: 'new byte[2 000 000 000]', tag: 'OOM', tone: 'no' }, { name: 'z limitem 64 KiB', desc: 'odrzuca', tag: 'zamyka', tone: 'ok' }],
      note: 'Sprawdź długość przed utworzeniem tablicy.' }] },
    { plik: 'backlog', pytania: [22, 23, 24, 62, 63, 64, 83, 84], svg: ['warstwy', {
      title: 'Backlog 2, sześciu klientów',
      alt: 'Serwer nie woła accept().',
      rows: [{ name: 'klient 1, 2, 3', desc: 'czekają w kolejce', tag: 'połączeni, 0 ms', tone: 'ok' }, { name: 'klient 4, 5, 6', desc: 'brak miejsca, cisza', tag: 'timeout, 1 s', tone: 'no' }],
      note: 'W logu aplikacji nie ma po nich śladu.' }] },
    { plik: 'pula', pytania: [25, 26, 27, 61, 79, 91, 92], svg: ['warstwy', {
      title: '4 klientów, 2 wątki, praca 0,5 s',
      alt: 'Połączenie to jeszcze nie obsługa.',
      rows: [{ name: 'klient 1 i 2', desc: 'connect 0 ms', tag: '502 ms', tone: 'ok' }, { name: 'klient 3 i 4', desc: 'connect 0 ms', tag: '1002 ms', tone: 'no' }, { name: 'wątki wirtualne', desc: 'każdy ma swój', tag: 'około 500 ms', tone: 'ok' }],
      note: 'Łączy jądro, a odpowiada wątek.' }] },
    { plik: 'wyciek', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Liczba otwartych plików',
      alt: 'Ruch jest równy.',
      rows: [{ name: 'bez close', desc: '100, 500, 1024', tag: 'awaria', tone: 'no' }, { name: 'try-with-resources', desc: '100, 98, 101', tag: 'spokój', tone: 'ok' }],
      note: 'Wyższy limit tylko odkłada awarię.' }] },
    { plik: 'koniec', pytania: [31, 32, 33, 52, 53, 54, 77], svg: ['warstwy', {
      title: 'Jak zakończyć rozmowę?',
      alt: 'Co dostanie druga strona.',
      rows: [{ name: 'shutdownOutput()', desc: 'koniec moich danych', tag: 'można czytać', tone: 'ok' }, { name: 'close()', desc: 'koniec w obie strony', tag: 'FIN', tone: 'host' }, { name: 'SO_LINGER(0)', desc: 'zerwanie', tag: 'RST', tone: 'no' }],
      note: 'Bez sygnału końca obie strony czekają.' }] },
    { plik: 'slowloris', pytania: [37, 38, 39, 87, 88], svg: ['warstwy', {
      title: 'Jeden bajt co 4 s',
      alt: 'SO_TIMEOUT = 5 s, ramka 64 KiB.',
      rows: [{ name: 'SO_TIMEOUT', desc: 'liczy od nowa', tag: '3 doby', tone: 'no' }, { name: 'termin dla ramki', desc: 'liczy od początku', tag: 'po 30 s koniec', tone: 'ok' }],
      note: 'Limit ciszy nie działa, gdy nie ma ciszy.' }] },
    { plik: 'deser', pytania: [40, 41, 42, 78], svg: ['warstwy', {
      title: 'Co przychodzi z sieci?',
      alt: 'Dwa sposoby czytania.',
      rows: [{ name: 'ObjectInputStream', desc: 'dane i klasy nadawcy', tag: 'obcy kod', tone: 'no' }, { name: 'JSON, Protobuf', desc: 'same dane', tag: 'sprawdź je', tone: 'ok' }],
      note: 'TLS chroni drogę, a nie treść.' }] },
    { plik: 'bind', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Address already in use',
      alt: 'ServerSocket na Linuksie.',
      rows: [{ name: 'TIME_WAIT', desc: 'stare połączenia', tag: 'bind działa', tone: 'ok' }, { name: 'LISTEN', desc: 'żywy proces', tag: 'bind odmawia', tone: 'no' }],
      note: 'SO_REUSEADDR jest tu domyślnie włączone.' }] },
    { plik: 'okno', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dlaczego upload jest wolny?',
      alt: 'Okno 64 KiB.',
      rows: [{ name: 'RTT 1 ms', desc: '64 KiB co 1 ms', tag: 'ok. 524 Mb/s', tone: 'ok' }, { name: 'RTT 100 ms', desc: '64 KiB co 100 ms', tag: 'ok. 5 Mb/s', tone: 'no' }],
      note: 'Okno podzielone przez RTT daje prędkość.' }] },
    { plik: 'keepalive', pytania: [49, 50, 51, 76, 95, 96], svg: ['warstwy', {
      title: 'Kto pierwszy: NAT czy keepalive?',
      alt: 'Cisza na połączeniu.',
      rows: [{ name: '2 min, TCP_KEEPIDLE', desc: 'pierwsza sonda', tag: 'NAT pamięta', tone: 'ok' }, { name: '5 min', desc: 'NAT zapomina', tag: 'martwe', tone: 'no' }, { name: '2 h, domyślnie', desc: 'pierwsza sonda', tag: 'za późno', tone: 'no' }],
      note: 'Sonda musi zdążyć przed NAT.' }] },
    { plik: 'test', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: 'Zielone testy, błąd u klienta',
      alt: 'Co widzi test?',
      rows: [{ name: 'localhost', desc: 'całość naraz', tag: 'zielony', tone: 'host' }, { name: 'po 7 bajtów', desc: 'cięte ramki', tag: 'łapie błąd', tone: 'ok' }, { name: 'dwie w jednym write', desc: 'sklejone ramki', tag: 'łapie błąd', tone: 'ok' }],
      note: 'Potnij także cztery bajty długości.' }] },
    { plik: 'jednostki', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co znaczy 30000?',
      alt: 'Limit na odczyt.',
      rows: [{ name: 'setSoTimeout', desc: 'milisekundy', tag: '30 s', tone: 'ok' }, { name: 'pgjdbc socketTimeout', desc: 'sekundy', tag: '8 h 20 min', tone: 'no' }],
      note: 'Wymuś awarię i zmierz czas.' }] },
    { plik: 'jstack', pytania: [97, 98], svg: ['warstwy', {
      title: '200 wątków RUNNABLE',
      alt: 'Czy naprawdę pracują?',
      rows: [{ name: 'jstack', desc: 'read na gnieździe', tag: 'RUNNABLE', tone: 'host' }, { name: 'CPU', desc: 'prawie zero', tag: 'czekają', tone: 'no' }, { name: 'ss -tnp', desc: 'adres partnera', tag: 'wiadomo na kogo', tone: 'ok' }],
      note: 'RUNNABLE w read() to czekanie na sieć.' }] },
  ],
  '02': [
    { plik: 'bufor', pytania: [1, 2, 3, 40, 41, 42, 78, 89, 90], svg: ['przeplyw', {
      title: 'Doszło, a i tak zginęło',
      alt: 'Odbiorca stoi 200 ms.',
      steps: [{ code: 'sieć', lines: ['dowozi', '10 MB na s'], tone: 'ok' }, { code: 'bufor', lines: ['ma miejsce', 'na 200 KB'], tone: 'host' }, { code: 'program', lines: ['pauza GC', '200 ms'], tone: 'no' }, { code: 'jądro', lines: ['wyrzuca', 'ok. 1,8 MB'], tone: 'no' }],
      note: 'Rośnie wtedy UdpRcvbufErrors.' }] },
    { plik: 'obciecie', pytania: [4, 5, 6, 65], svg: ['warstwy', {
      title: 'Datagram 1200 B, tablica 100 B',
      alt: 'Co odda receive()?',
      rows: [{ name: 'pierwsze receive()', desc: 'początek', tag: '100 B', tone: 'host' }, { name: 'pozostałe 1100 B', desc: 'znikają', tag: 'bez wyjątku', tone: 'no' }, { name: 'drugie receive()', desc: 'następny datagram', tag: 'albo czeka', tone: 'net' }],
      note: 'W TCP reszta by poczekała, w UDP nie.' }] },
    { plik: 'pakiet', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Kto skraca pakiet?',
      alt: 'Pomiar na JDK 21 i 25.',
      rows: [{ name: 'po receive() 10 B', desc: 'następny 1200 B', tag: 'cały', tone: 'ok' }, { name: 'po setLength(4)', desc: 'następny 500 B', tag: 'tylko 4 B', tone: 'no' }],
      note: 'Do odpowiedzi użyj osobnego pakietu.' }] },
    { plik: 'wisi', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Jak obudzić receive()?',
      alt: 'Aplikacja się zamyka.',
      rows: [{ name: 'running = false', desc: 'wątek tego nie widzi', tag: 'wisi', tone: 'no' }, { name: 'setSoTimeout(1000)', desc: 'sprawdza co sekundę', tag: 'kończy', tone: 'ok' }, { name: 'close()', desc: 'rzuca wyjątek', tag: 'kończy', tone: 'ok' }],
      note: 'Flagę sprawdzi tylko wątek, który nie czeka.' }] },
    { plik: 'fragmenty', pytania: [13, 14, 15, 64], svg: ['warstwy', {
      title: '8 KB w sześciu kawałkach',
      alt: 'Każdy kawałek ginie w 1% przypadków.',
      rows: [{ name: '1200 B', desc: 'jeden kawałek', tag: '1% strat', tone: 'ok' }, { name: '8 KB', desc: 'sześć kawałków', tag: 'ok. 6% strat', tone: 'no' }],
      note: 'Brak jednego kawałka niszczy całość.' }] },
    { plik: 'port', pytania: [16, 17, 18, 68, 69, 87, 88], svg: ['warstwy', {
      title: 'Zamknięty port: kto się dowie?',
      alt: 'Druga strona odsyła ICMP.',
      rows: [{ name: 'po connect()', desc: 'PortUnreachableException', tag: 'od razu', tone: 'ok' }, { name: 'bez connect()', desc: 'nic, tylko timeout', tag: 'nie wie', tone: 'no' }],
      note: 'connect() w UDP niczego nie wysyła.' }] },
    { plik: 'multicast', pytania: [19, 20, 21, 22, 23, 24, 72, 74, 75, 76, 95, 96], svg: ['warstwy', {
      title: 'Dokąd dojdzie multicast?',
      alt: 'Grupa 239.1.2.3.',
      rows: [{ name: 'ta sama sieć, joinGroup', desc: 'jedna kopia dla każdego', tag: 'dojdzie', tone: 'ok' }, { name: 'bez joinGroup', desc: 'system nie przekaże', tag: 'nic', tone: 'no' }, { name: 'inna podsieć', desc: 'TTL 1 i router', tag: 'zwykle nic', tone: 'no' }, { name: 'AWS, Kubernetes', desc: 'sieć nie przenosi', tag: 'nic', tone: 'no' }],
      note: 'W chmurze pytaj API albo DNS.' }] },
    { plik: 'duplikat', pytania: [25, 26, 27, 70], svg: ['przeplyw', {
      title: 'Zginęło potwierdzenie, nie wiadomość',
      alt: 'Skąd druga kopia?',
      steps: [{ code: 'nadawca', lines: ['wysyła', 'nr 17'], tone: 'net' }, { code: 'odbiorca', lines: ['wykonał,', 'wysłał ACK'], tone: 'ok' }, { code: 'ACK', lines: ['ginie', 'po drodze'], tone: 'no' }, { code: 'nadawca', lines: ['wysyła znowu', 'nr 17'], tone: 'host' }],
      note: 'Odbiorca ma poznać numer i nie robić nic.' }] },
    { plik: 'kolejnosc', pytania: [28, 29, 30, 81, 86], svg: ['warstwy', {
      title: 'Przyszło: 1, 3, 2, 3',
      alt: 'Co zrobić z numerem?',
      rows: [{ name: '1', desc: 'oczekiwany', tag: 'przetwórz', tone: 'ok' }, { name: '3', desc: 'brakuje 2', tag: 'poczekaj', tone: 'host' }, { name: '2', desc: 'luka wypełniona', tag: 'przetwórz 2 i 3', tone: 'ok' }, { name: '3', desc: 'już był', tag: 'pomiń', tone: 'no' }],
      note: 'Przy samych cenach starsze po prostu odrzuć.' }] },
    { plik: 'amplif', pytania: [31, 32, 33, 34, 35, 36, 79, 91, 92], svg: ['przeplyw', {
      title: 'Cudzy adres na kopercie',
      alt: 'Pytanie 40 B, odpowiedź 4000 B.',
      steps: [{ code: 'atakujący', lines: ['pyta jako', 'ofiara'], tone: 'no' }, { code: 'serwer', lines: ['wierzy', 'adresowi'], tone: 'host' }, { code: 'serwer', lines: ['wysyła', '100 razy więcej'], tone: 'no' }, { code: 'ofiara', lines: ['jest', 'zalana'], tone: 'no' }],
      note: 'Najpierw sprawdź, komu odpowiadasz.' }] },
    { plik: 'syslog', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Logi podczas awarii',
      alt: 'Dziesięć razy więcej niż zwykle.',
      rows: [{ name: 'syslog po UDP', desc: 'nadmiar wyrzucony', tag: 'giną', tone: 'no' }, { name: 'TCP bez bufora', desc: 'aplikacja czeka', tag: 'ryzyko', tone: 'host' }, { name: 'agent z dyskiem', desc: 'zapisuje i wyśle', tag: 'są', tone: 'ok' }],
      note: 'UDP gubi wtedy, gdy logi są najważniejsze.' }] },
    { plik: 'tempo', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Wysyłasz coraz szybciej',
      alt: 'Łącze 10 Mb/s.',
      rows: [{ name: '5 Mb/s', desc: 'mieści się', tag: '0% strat', tone: 'ok' }, { name: '10 Mb/s', desc: 'na styk', tag: 'pierwsze straty', tone: 'host' }, { name: '20 Mb/s', desc: 'połowa bez miejsca', tag: 'ok. 50% strat', tone: 'no' }],
      note: 'TCP zwolni samo, UDP nie.' }] },
    { plik: 'rozmiar', pytania: [46, 47, 48, 61, 62, 63], svg: ['warstwy', {
      title: 'Skąd 65 507?',
      alt: 'Największy datagram po IPv4.',
      rows: [{ name: 'cały pakiet IP', desc: '16 bitów', tag: '65 535', tone: 'net' }, { name: 'nagłówek IP', desc: 'minus', tag: '20', tone: 'host' }, { name: 'nagłówek UDP', desc: 'minus', tag: '8', tone: 'host' }, { name: 'dane', desc: 'zostaje', tag: '65 507', tone: 'ok' }],
      note: 'Jeden bajt więcej i send() rzuca wyjątek.' }] },
    { plik: 'quic', pytania: [49, 50, 51, 80, 98], svg: ['przeplyw', {
      title: 'HTTP/3 nie przeszło',
      alt: 'UDP 443 zablokowany.',
      steps: [{ code: 'klient', lines: ['próbuje', 'UDP 443'], tone: 'net' }, { code: 'zapora', lines: ['odrzuca', 'po cichu'], tone: 'no' }, { code: 'klient', lines: ['wraca', 'do TCP 443'], tone: 'host' }, { code: 'strona', lines: ['działa', 'przez HTTP/2'], tone: 'ok' }],
      note: 'Sprawdzisz to przez curl --http3-only.' }] },
    { plik: 'limit', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Odbiorca nie żyje',
      alt: 'Powtórka co 50 ms.',
      rows: [{ name: 'bez limitu', desc: '20 prób na sekundę', tag: 'bez końca', tone: 'no' }, { name: '5 prób, coraz rzadziej', desc: '50, 100, 200, 400 ms', tag: 'jasny błąd', tone: 'ok' }],
      note: 'Ktoś wyżej musi się dowiedzieć o porażce.' }] },
    { plik: 'nat', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co pamięta NAT?',
      alt: 'Cisza w rozmowie UDP.',
      rows: [{ name: 'ping co 25 s', desc: 'rozmowa trwa', tag: 'odpowiedź wraca', tone: 'ok' }, { name: 'minuta ciszy', desc: 'NAT zapomniał', tag: 'nic nie wraca', tone: 'no' }],
      note: 'Ping musi wychodzić od środka.' }] },
    { plik: 'dns', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Za duża odpowiedź DNS',
      alt: 'Znacznik TC.',
      steps: [{ code: 'klient', lines: ['pyta', 'przez UDP'], tone: 'net' }, { code: 'serwer', lines: ['nie mieści się', 'TC = 1'], tone: 'host' }, { code: 'klient', lines: ['pyta znowu', 'przez TCP 53'], tone: 'net' }, { code: 'zapora', lines: ['blokuje', 'TCP 53'], tone: 'no' }],
      note: 'Port 53 otwórz dla UDP i TCP.' }] },
    { plik: 'arq', pytania: [66, 67, 71, 83, 84], svg: ['warstwy', {
      title: 'Ile powtórek na 200 wiadomości?',
      alt: 'Strata 10% w każdą stronę.',
      rows: [{ name: 'wiadomość dojdzie', desc: '9 na 10', tag: '0,9', tone: 'net' }, { name: 'ACK wróci', desc: '9 na 10', tag: '0,9', tone: 'net' }, { name: 'oba naraz', desc: '0,9 × 0,9', tag: '0,81', tone: 'host' }, { name: 'powtórki', desc: '200 / 0,81 − 200', tag: 'ok. 47, było 46', tone: 'ok' }],
      note: 'Wiele wiadomości w drodze skraca czekanie.' }] },
    { plik: 'selector', pytania: [77, 93, 94], svg: ['warstwy', {
      title: 'Co zwraca pusty kanał?',
      alt: 'Trzy różne wyniki.',
      rows: [{ name: 'DatagramSocket', desc: 'czeka', tag: 'blokuje', tone: 'host' }, { name: 'DatagramChannel', desc: 'receive()', tag: 'null', tone: 'ok' }, { name: 'SocketChannel', desc: 'read()', tag: '0 albo −1', tone: 'net' }],
      note: 'Czytaj w pętli, aż zobaczysz null.' }] },
  ],
};
