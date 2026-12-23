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
      rows: [{ name: 'setSoTimeout', desc: 'milisekundy', tag: '30 s', tone: 'ok' }, { name: 'pgjdbc: gniazdo', desc: 'sekundy', tag: '8 h 20 min', tone: 'no' }],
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
  '03': [
    { plik: 'flip', pytania: [1, 2, 3, 61, 64], svg: ['warstwy', {
      title: 'Bufor na 16 bajtów, dane DATA',
      alt: 'Co wyśle write()?',
      rows: [{ name: 'bez flip()', desc: 'pos=4 lim=16', tag: '12 zer', tone: 'no' }, { name: 'po flip()', desc: 'pos=0 lim=4', tag: 'DATA', tone: 'ok' }, { name: 'po clear()', desc: 'pos=0 lim=16', tag: 'DATA i 12 zer', tone: 'host' }],
      note: 'write() bierze bajty od pos do lim.' }] },
    { plik: 'compact', pytania: [62, 63, 81, 82, 90], svg: ['przeplyw', {
      title: 'Co zostaje po odczycie?',
      alt: 'HELLO, odczytano HE.',
      steps: [{ code: 'przed', lines: ['HELLO', 'pos=2 lim=5'], tone: 'net' }, { code: 'compact()', lines: ['LLO na początku', 'pos=3 lim=16'], tone: 'ok' }, { code: 'put(!)', lines: ['LLO!', 'pos=4'], tone: 'ok' }, { code: 'flip()', lines: ['do odczytu', 'LLO!'], tone: 'ok' }],
      note: 'clear() zgubiłby LLO.' }] },
    { plik: 'opwrite', pytania: [4, 5, 6, 68, 83, 84], svg: ['warstwy', {
      title: 'Kiedy prosić o OP_WRITE?',
      alt: 'Co robi select().',
      rows: [{ name: 'zawsze', desc: 'miejsce jest prawie zawsze', tag: 'CPU 100%', tone: 'no' }, { name: 'gdy coś zostało', desc: 'budzi, gdy zwolni się miejsce', tag: 'dobrze', tone: 'ok' }, { name: 'nic nie zostało', desc: 'śpi', tag: 'CPU 0%', tone: 'ok' }],
      note: 'Po wysłaniu reszty zrezygnuj z OP_WRITE.' }] },
    { plik: 'remove', pytania: [7, 8, 9, 69], svg: ['warstwy', {
      title: 'Kto czyści gotowe klucze?',
      alt: 'Drugi obrót pętli.',
      rows: [{ name: 'bez remove()', desc: 'stary klucz nadal tam jest', tag: 'read = 0', tone: 'no' }, { name: 'z remove()', desc: 'tylko nowe zdarzenia', tag: 'dobrze', tone: 'ok' }],
      note: 'Selektor dokłada, a wyjmujesz Ty.' }] },
    { plik: 'zapis', pytania: [10, 11, 12, 67], svg: ['warstwy', {
      title: '8 MiB do kogoś, kto nie czyta',
      alt: 'Kolejne write().',
      rows: [{ name: 'pierwszy write()', desc: 'bufory jądra', tag: '2 625 195 B', tone: 'host' }, { name: 'drugi write()', desc: 'brak miejsca', tag: '0 B', tone: 'no' }, { name: 'zostaje u Ciebie', desc: 'czeka na OP_WRITE', tag: '5 763 413 B', tone: 'net' }],
      note: 'Zero to nie błąd, tylko „później”.' }] },
    { plik: 'blokada', pytania: [13, 14, 15, 76, 87, 88], svg: ['warstwy', {
      title: 'Zapytanie 50 ms w pętli',
      alt: '2000 żądań na sekundę.',
      rows: [{ name: 'w pętli', desc: '1000 / 50', tag: '20 na sekundę', tone: 'no' }, { name: 'w pięciu pętlach', desc: '5 × 20', tag: '100 na sekundę', tone: 'no' }, { name: 'poza pętlą', desc: 'czekają inne wątki', tag: 'wystarczy', tone: 'ok' }],
      note: 'Limitem zostaje wtedy pula bazy.' }] },
    { plik: 'direct', pytania: [16, 17, 18, 77, 97, 98], svg: ['warstwy', {
      title: 'Gdzie jest ta pamięć?',
      alt: 'Direct buffer memory.',
      rows: [{ name: 'jmap, wykres sterty', desc: 'prawie pusta', tag: 'nic nie widać', tone: 'no' }, { name: 'NMT', desc: 'pamięć poza stertą', tag: 'widać', tone: 'ok' }, { name: 'pula buforów', desc: 'te same bufory', tag: 'stały rozmiar', tone: 'ok' }],
      note: 'W Netty każdy bufor trzeba oddać: release().' }] },
    { plik: 'wolny', pytania: [19, 20, 21, 80], svg: ['przeplyw', {
      title: 'Jeden klient, który nie czyta',
      alt: 'Skąd biorą się gigabajty.',
      steps: [{ code: 'serwer', lines: ['szykuje', 'odpowiedzi'], tone: 'net' }, { code: 'gniazdo', lines: ['pełne', 'write() = 0'], tone: 'host' }, { code: 'kolejka', lines: ['rośnie', 'w pamięci'], tone: 'no' }, { code: 'limit 1 MB', lines: ['przestań czytać', 'albo zamknij'], tone: 'ok' }],
      note: 'W Netty pilnuje tego isWritable().' }] },
    { plik: 'limity', pytania: [22, 23, 24, 25, 26, 27, 85, 86], svg: ['warstwy', {
      title: 'Co skończy się pierwsze?',
      alt: '100 000 połączeń.',
      rows: [{ name: 'wątek na połączenie', desc: 'liczba wątków, pamięć', tag: 'pids.max', tone: 'no' }, { name: 'Selector', desc: 'otwarte pliki', tag: 'ulimit -n', tone: 'host' }],
      note: 'Sprawdzaj limit procesu, nie konsoli.' }] },
    { plik: 'pamiec', pytania: [28, 29, 30, 71, 72, 73, 74, 93], svg: ['warstwy', {
      title: '10 000 połączeń',
      alt: 'Pomiar z laboratorium.',
      rows: [{ name: 'wątek na połączenie', desc: '10 026 wątków', tag: '502 MB', tone: 'no' }, { name: 'Selector', desc: '20 wątków', tag: '61 MB', tone: 'ok' }, { name: 'pusta JVM', desc: '18 wątków', tag: '40 MB', tone: 'net' }],
      note: 'Połączenia prawie zawsze milczą.' }] },
    { plik: 'register', pytania: [31, 32, 33, 75], svg: ['warstwy', {
      title: 'register(), gdy pętla śpi w select()',
      alt: 'Pomiar na trzech wersjach.',
      rows: [{ name: 'JDK 8', desc: 'czeka na koniec select', tag: 'wisi 3,5 s', tone: 'no' }, { name: 'JDK 21 i 25', desc: 'wraca po 3 do 7 ms', tag: 'kanału nie widać', tone: 'host' }, { name: 'kolejka i wakeup()', desc: 'pętla robi to sama', tag: 'od razu', tone: 'ok' }],
      note: 'Bez wakeup() klient poczeka na każdej wersji.' }] },
    { plik: 'koniec', pytania: [34, 35, 36, 65, 66], svg: ['warstwy', {
      title: 'Co znaczy wynik?',
      alt: 'Kanał nieblokujący.',
      rows: [{ name: 'read() = 0', desc: 'teraz nic nie ma', tag: 'czekaj', tone: 'net' }, { name: 'read() = −1', desc: 'druga strona skończyła', tag: 'zamknij', tone: 'no' }, { name: 'accept() = null', desc: 'nikt nie czeka', tag: 'czekaj', tone: 'net' }],
      note: 'Bez zamknięcia po −1 uciekają deskryptory.' }] },
    { plik: 'ramki', pytania: [37, 38, 39, 89], svg: ['przeplyw', {
      title: 'Półtorej wiadomości w buforze',
      alt: 'Co z tym zrobić?',
      steps: [{ code: 'odczyt', lines: ['cała ramka', 'i pół drugiej'], tone: 'net' }, { code: 'wyjmij', lines: ['całą', 'pierwszą'], tone: 'ok' }, { code: 'druga', lines: ['niepełna:', 'reset()'], tone: 'host' }, { code: 'compact()', lines: ['zostaw ją', 'do dalszych'], tone: 'ok' }],
      note: 'Brak kawałka to nie błąd.' }] },
    { plik: 'rdzenie', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Średnie CPU 12%, a jest wolno',
      alt: 'Osiem rdzeni.',
      rows: [{ name: 'jeden Selector', desc: 'rdzeń 1', tag: '100%', tone: 'no' }, { name: 'pozostałe 7', desc: 'nie mają pracy', tag: '0%', tone: 'host' }, { name: '8 pętli', desc: 'każda na swoim', tag: 'równo', tone: 'ok' }],
      note: 'Zawsze patrz na każdy rdzeń osobno.' }] },
    { plik: 'cisza', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Żywy czy martwy?',
      alt: 'Od 10 minut nic nie przyszło.',
      rows: [{ name: 'ss', desc: 'ESTAB u obu', tag: 'nie odróżni', tone: 'no' }, { name: 'selektor', desc: 'nie ma zdarzenia', tag: 'milczy', tone: 'host' }, { name: 'czas ostatnich danych', desc: 'za długo cicho', tag: 'zamknij', tone: 'ok' }],
      note: 'setSoTimeout nie działa w tym trybie.' }] },
    { plik: 'tomcat', pytania: [46, 47, 48, 78, 91, 92], svg: ['warstwy', {
      title: '9000 połączeń do Tomcata',
      alt: 'Gdzie kto czeka?',
      rows: [{ name: '200', desc: 'mają wątek', tag: 'pracują', tone: 'ok' }, { name: 'do 8192', desc: 'pilnuje ich Poller', tag: 'otwarte', tone: 'net' }, { name: 'następne ok. 100', desc: 'kolejka systemu', tag: 'bez obsługi', tone: 'host' }, { name: 'reszta', desc: 'cisza na SYN', tag: 'timeout', tone: 'no' }],
      note: 'Więcej połączeń niż wątków to norma.' }] },
    { plik: 'webflux', pytania: [49, 50, 51, 94], svg: ['warstwy', {
      title: 'JDBC w WebFlux',
      alt: '4 pętle, jedna czeka na bazę.',
      rows: [{ name: 'w pętli', desc: 'co czwarty klient stoi', tag: 'źle', tone: 'no' }, { name: 'boundedElastic', desc: 'czeka osobny wątek', tag: 'dobrze', tone: 'ok' }, { name: 'Mono.just(jdbc…)', desc: 'nadal w pętli', tag: 'źle', tone: 'no' }],
      note: 'Wskaże to BlockHound w testach.' }] },
    { plik: 'kafka', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'send() miało nie czekać',
      alt: 'Broker nie nadąża.',
      steps: [{ code: 'aplikacja', lines: ['wysyła', 'szybciej'], tone: 'net' }, { code: 'bufor', lines: ['32 MB', 'pełny'], tone: 'host' }, { code: 'send()', lines: ['czeka do', 'max.block.ms'], tone: 'no' }, { code: 'potem', lines: ['rzuca', 'wyjątek'], tone: 'no' }],
      note: 'Zdecyduj, co zrobić, gdy brak miejsca.' }] },
    { plik: 'connect', pytania: [58, 59, 60, 79, 95, 96], svg: ['przeplyw', {
      title: 'connect() zwrócił false',
      alt: 'Tryb nieblokujący.',
      steps: [{ code: 'connect()', lines: ['zaczyna', 'false'], tone: 'net' }, { code: 'selektor', lines: ['zgłasza', 'OP_CONNECT'], tone: 'net' }, { code: 'finishConnect()', lines: ['kończy albo', 'rzuca błąd'], tone: 'ok' }, { code: 'brak zdarzenia', lines: ['mija Twój', 'termin'], tone: 'no' }],
      note: 'false to „w toku”, a nie „nie udało się”.' }] },
    { plik: 'pomiar', pytania: [55, 56, 57, 99, 100], svg: ['warstwy', {
      title: 'Ile naprawdę czekał klient?',
      alt: 'Dane czekały 40 ms na pętlę.',
      rows: [{ name: 'zegar w pętli', desc: 'tylko obsługa', tag: '2 ms', tone: 'no' }, { name: 'zegar od wysłania', desc: 'czekanie i obsługa', tag: '42 ms', tone: 'ok' }],
      note: 'Podawaj p50 i p99, nie samą średnią.' }] },
  ],
  '04': [
    { plik: 'blok', pytania: [1, 2, 3, 4, 5, 6, 67, 68, 69, 70, 81], svg: ['warstwy', {
      title: '/fast, które nic nie robi',
      alt: 'p50, dwie pętle.',
      rows: [{ name: 'samo /fast', desc: 'nikt nie przeszkadza', tag: '8,7 ms', tone: 'ok' }, { name: 'obok sleep w pętli', desc: 'czeka za cudzym snem', tag: '604,5 ms', tone: 'no' }, { name: 'obok sleep poza pętlą', desc: 'śpi inny wątek', tag: '3 ms', tone: 'ok' }],
      note: 'Przy tym wszystkim CPU jest niskie.' }] },
    { plik: 'refcnt', pytania: [7, 8, 9, 72, 73, 74, 75], svg: ['przeplyw', {
      title: 'Kto odda bufor?',
      alt: 'Licznik użyć.',
      steps: [{ code: 'utworzenie', lines: ['refCnt', '1'], tone: 'net' }, { code: 'retain()', lines: ['ktoś jeszcze', '2'], tone: 'host' }, { code: 'release() ×2', lines: ['oba oddane', '0, wraca'], tone: 'ok' }, { code: 'bez release()', lines: ['GC zabrał obiekt', 'LEAK'], tone: 'no' }],
      note: 'Oddaje ten, kto używa ostatni.' }] },
    { plik: 'podwojne', pytania: [10, 11, 12, 85], svg: ['przeplyw', {
      title: 'Dwa razy oddany bufor',
      alt: 'IllegalReferenceCountException.',
      steps: [{ code: 'handler 1', lines: ['przekazuje', 'dalej'], tone: 'net' }, { code: 'handler 1', lines: ['i oddaje', 'refCnt = 0'], tone: 'no' }, { code: 'handler 2', lines: ['chce', 'czytać'], tone: 'host' }, { code: 'handler 2', lines: ['dostaje', 'wyjątek'], tone: 'no' }],
      note: 'Po fireChannelRead bufor nie jest Twój.' }] },
    { plik: 'body', pytania: [13, 14, 15, 86, 89, 90], svg: ['warstwy', {
      title: 'Kiedy połączenie wraca do puli?',
      alt: 'WebClient.',
      rows: [{ name: 'tylko status', desc: 'ciało nieprzeczytane', tag: 'zajęte', tone: 'no' }, { name: 'bodyToMono', desc: 'przeczytane', tag: 'wraca', tone: 'ok' }, { name: 'releaseBody()', desc: 'wyrzucone', tag: 'wraca', tone: 'ok' }],
      note: 'Większa pula tylko dłużej się napełnia.' }] },
    { plik: 'zapis', pytania: [16, 17, 18, 78], svg: ['warstwy', {
      title: 'Klient odbiera 1 MB/s, Ty piszesz 10',
      alt: 'Po 60 sekundach.',
      rows: [{ name: 'bez isWritable()', desc: '540 MB w pamięci', tag: 'OOM', tone: 'no' }, { name: 'z isWritable()', desc: 'piszesz, gdy jest miejsce', tag: 'stała pamięć', tone: 'ok' }],
      note: 'Progi tylko dają znak, zatrzymać się musisz sam.' }] },
    { plik: 'blpop', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'BLPOP na wspólnym połączeniu',
      alt: 'Jedno połączenie, wiele wątków.',
      rows: [{ name: 'BLPOP 30 s', desc: 'czeka na element', tag: '30 s', tone: 'host' }, { name: 'GET za nim', desc: 'czeka w kolejce', tag: 'do 30 s', tone: 'no' }, { name: 'BLPOP osobno', desc: 'GET idzie od razu', tag: '1 ms', tone: 'ok' }],
      note: 'Redis się w tym czasie nudzi.' }] },
    { plik: 'grupy', pytania: [22, 23, 24, 46, 47, 48], svg: ['warstwy', {
      title: 'Ile wątków po 1000 żądań?',
      alt: 'Grupa po 8 wątków.',
      rows: [{ name: 'nowa za każdym razem', desc: '8 × 1000', tag: '8000', tone: 'no' }, { name: 'jedna wspólna', desc: 'zawsze te same', tag: '8', tone: 'ok' }],
      note: 'Na koniec zawołaj shutdownGracefully().' }] },
    { plik: 'tlocal', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Cudze dane w wątku pętli',
      alt: 'ThreadLocal.',
      steps: [{ code: 'Alicja', lines: ['zapis:', 'user = Alicja'], tone: 'net' }, { code: 'Alicja', lines: ['czeka', 'na bazę'], tone: 'host' }, { code: 'Bob', lines: ['ten sam', 'wątek'], tone: 'net' }, { code: 'Bob', lines: ['odczyt:', 'Alicja'], tone: 'no' }],
      note: 'Zapisuj przy kanale, a nie przy wątku.' }] },
    { plik: 'idle', pytania: [28, 29, 30, 79, 93], svg: ['warstwy', {
      title: 'Cisza przez 60 sekund',
      alt: 'Kto zamknie połączenie?',
      rows: [{ name: 'nic nie ustawiono', desc: 'nikt', tag: 'zostaje', tone: 'no' }, { name: 'IdleStateHandler', desc: 'tylko daje znać', tag: 'zostaje', tone: 'host' }, { name: 'i ctx.close()', desc: 'Twoja obsługa zdarzenia', tag: 'zamknięte', tone: 'ok' }],
      note: 'Sam handler nie wystarczy.' }] },
    { plik: 'future', pytania: [31, 32, 33, 84], svg: ['warstwy', {
      title: 'Gdzie podział się błąd zapisu?',
      alt: 'writeAndFlush().',
      rows: [{ name: 'try/catch', desc: 'błąd przychodzi później', tag: 'nic', tone: 'no' }, { name: 'addListener', desc: 'czeka na wynik', tag: 'przyczyna w logu', tone: 'ok' }],
      note: 'write() oddaje obietnicę, nie wynik.' }] },
    { plik: 'agregator', pytania: [34, 35, 36, 66], svg: ['warstwy', {
      title: '100 osób wysyła pliki po 200 MB',
      alt: 'Ile pamięci?',
      rows: [{ name: 'agregator, 200 MB', desc: '100 × 200 MB', tag: '20 GB', tone: 'no' }, { name: 'kawałkami na dysk', desc: '100 × 64 KB', tag: '6 MB', tone: 'ok' }, { name: 'limit 64 KB', desc: 'za duże', tag: '413', tone: 'host' }],
      note: 'Licz zawsze najgorszy przypadek.' }] },
    { plik: 'grpc', pytania: [37, 38, 39, 97, 98], svg: ['przeplyw', {
      title: 'Jak zaprosić ruch na nowe pody?',
      alt: 'maxConnectionAge 5 min.',
      steps: [{ code: 'klient', lines: ['trzyma', 'stary pod'], tone: 'host' }, { code: 'serwer', lines: ['po 5 min', 'GOAWAY'], tone: 'net' }, { code: 'klient', lines: ['łączy się', 'od nowa'], tone: 'net' }, { code: 'NLB', lines: ['wybiera', 'także nowe'], tone: 'ok' }],
      note: 'NLB wybiera tylko przy łączeniu.' }] },
    { plik: 'rodzaj', pytania: [40, 41, 42, 43, 44, 45, 87], svg: ['warstwy', {
      title: 'Czeka czy liczy?',
      alt: 'Oba zatrzymują pętlę.',
      rows: [{ name: 'czeka: JDBC, plik', desc: 'CPU niskie', tag: 'boundedElastic', tone: 'host' }, { name: 'liczy: kompresja', desc: 'CPU wysokie', tag: 'parallel', tone: 'no' }],
      note: 'BlockHound znajdzie tylko czekanie.' }] },
    { plik: 'natywny', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Epoll nie działa w obrazie',
      alt: 'Co się stanie?',
      rows: [{ name: 'zły procesor lub libc', desc: 'nie wczyta biblioteki', tag: 'NIO', tone: 'host' }, { name: 'dobra wersja', desc: 'wczyta', tag: 'epoll', tone: 'ok' }],
      note: 'Aplikacja działa w obu przypadkach.' }] },
    { plik: 'kolejka', pytania: [52, 53, 54, 99, 100], svg: ['warstwy', {
      title: 'Zadania czekają na pętlę',
      alt: 'Co mówi CPU?',
      rows: [{ name: 'CPU niskie', desc: 'ktoś blokuje', tag: 'przenieś go', tone: 'no' }, { name: 'CPU wysokie', desc: 'za dużo pracy', tag: 'dołóż mocy', tone: 'host' }, { name: 'kolejka pusta', desc: 'zadanie w < 1 ms', tag: 'zdrowo', tone: 'ok' }],
      note: 'Krótkie skoki kolejki są normalne.' }] },
    { plik: 'petle', pytania: [55, 56, 57, 82], svg: ['warstwy', {
      title: '4 z klientów śpią w pętli',
      alt: 'Ilu innych ucierpi?',
      rows: [{ name: '2 pętle', desc: 'obie zajęte', tag: 'wszyscy', tone: 'no' }, { name: '8 pętli', desc: 'do 4 zajętych', tag: 'do połowy', tone: 'host' }, { name: 'praca poza pętlą', desc: 'żadna', tag: 'nikt', tone: 'ok' }],
      note: 'Więcej pętli zmniejsza pecha, nie błąd.' }] },
    { plik: 'test', pytania: [58, 59, 60, 76, 88], svg: ['warstwy', {
      title: 'Który test wykryje blokowanie?',
      alt: 'Ten sam błąd w kodzie.',
      rows: [{ name: 'jeden klient', desc: 'nikt inny nie czeka', tag: 'zielony', tone: 'no' }, { name: 'BlockHound', desc: 'widzi czekanie', tag: 'wskaże linię', tone: 'ok' }, { name: 'szybkie obok wolnych', desc: 'p99 szybkich rośnie', tag: 'pokaże skutek', tone: 'ok' }],
      note: 'Najlepiej mieć oba.' }] },
    { plik: 'potok', pytania: [61, 62, 63, 64, 65, 94], svg: ['przeplyw', {
      title: 'Droga żądania przez potok',
      alt: 'Od głowy do ogona.',
      steps: [{ code: 'głowa', lines: ['bajty', 'z sieci'], tone: 'net' }, { code: 'codec', lines: ['części', 'HTTP'], tone: 'net' }, { code: 'aggregator', lines: ['całe', 'żądanie'], tone: 'net' }, { code: 'app', lines: ['Twój', 'kod'], tone: 'ok' }],
      note: 'Odpowiedź wraca w drugą stronę.' }] },
    { plik: 'indeksy', pytania: [71], svg: ['warstwy', {
      title: 'Dwa znaczniki zamiast jednego',
      alt: 'Zapisano 5 bajtów, przeczytano 2.',
      rows: [{ name: 'ByteBuffer', desc: 'jeden position', tag: 'potrzebny flip()', tone: 'host' }, { name: 'ByteBuf', desc: 'reader = 2, writer = 5', tag: 'bez flip()', tone: 'ok' }],
      note: 'Najczęstszy błąd NIO tu znika.' }] },
    { plik: 'wybor', pytania: [80, 91, 92, 95, 96], svg: ['warstwy', {
      title: 'Na czym to napisać?',
      alt: 'Zależnie od zadania.',
      rows: [{ name: 'brama API', desc: 'Spring Cloud Gateway', tag: 'gotowe filtry', tone: 'ok' }, { name: 'usługa z JDBC', desc: 'MVC, wątki wirtualne', tag: 'prosty kod', tone: 'ok' }, { name: 'własny protokół', desc: 'Netty', tag: 'pełna kontrola', tone: 'net' }, { name: 'surowe NIO', desc: 'do nauki', tag: 'dużo pracy', tone: 'host' }],
      note: 'JDBC w WebFlux to zwykle zły wybór.' }] },
  ],
  '05': [
    { plik: 'limity', pytania: [1, 2, 3, 61, 62, 63, 89, 99], svg: ['warstwy', {
      title: 'Co pilnuje którego etapu?',
      alt: 'JDK HttpClient.',
      rows: [{ name: 'łączenie', desc: 'connectTimeout', tag: 'domyślnie brak', tone: 'net' }, { name: 'czekanie na nagłówki', desc: 'timeout żądania', tag: 'domyślnie brak', tone: 'host' }, { name: 'ciało', desc: 'limit na całość', tag: 'domyślnie brak', tone: 'no' }],
      note: 'Bez ustawień klient czeka bez końca.' }] },
    { plik: 'cialo', pytania: [4, 5, 6, 64, 65], svg: ['warstwy', {
      title: 'Ciało płynie 4 s, limit wynosi 1 s',
      alt: 'Kto to przerwie?',
      rows: [{ name: 'timeout żądania', desc: 'stop na nagłówkach', tag: '200 po 4 s', tone: 'no' }, { name: 'limit na całość', desc: 'liczy też ciało', tag: 'przerwane', tone: 'ok' }, { name: 'JDK 26 i nowsze', desc: 'timeout liczy też ciało', tag: 'przerwane', tone: 'ok' }],
      note: 'Timeout działa, tylko mierzy co innego.' }] },
    { plik: 'anuluj', pytania: [66, 82], svg: ['warstwy', {
      title: 'Limit minął. Co z pobieraniem?',
      alt: 'Pomiar na JDK 21 i 25.',
      rows: [{ name: 'orTimeout', desc: 'przestajesz czekać', tag: 'trwa w tle', tone: 'no' }, { name: 'get + cancel(true)', desc: 'zrywa połączenie', tag: 'koniec', tone: 'ok' }],
      note: 'Oba zwolnią Twój wątek.' }] },
    { plik: 'status', pytania: [7, 8, 9, 67, 83, 84], svg: ['warstwy', {
      title: 'Co zwraca send()?',
      alt: 'Wyjątek czy odpowiedź?',
      rows: [{ name: '200', desc: 'odpowiedź', tag: 'czytaj', tone: 'ok' }, { name: '503', desc: 'też odpowiedź', tag: 'ponów później', tone: 'host' }, { name: '400', desc: 'też odpowiedź', tag: 'nie ponawiaj', tone: 'no' }, { name: 'zerwane połączenie', desc: 'IOException', tag: 'ponów GET', tone: 'host' }],
      note: 'Najpierw kod, dopiero potem treść.' }] },
    { plik: 'klient', pytania: [10, 11, 12, 75], svg: ['warstwy', {
      title: '1000 żądań',
      alt: 'Ile kosztuje klient?',
      rows: [{ name: 'nowy za każdym razem', desc: '1000 razy TCP i TLS', tag: 'wątki rosną', tone: 'no' }, { name: 'jeden wspólny', desc: 'zna otwarte połączenia', tag: 'stała liczba', tone: 'ok' }],
      note: 'Numer w HttpClient-N zdradza winnego.' }] },
    { plik: 'redirect', pytania: [13, 14, 15, 68, 69], svg: ['warstwy', {
      title: 'Partner odpowiada 302',
      alt: 'Co zrobi klient?',
      rows: [{ name: 'NEVER (domyślne)', desc: 'oddaje 302', tag: 'puste ciało', tone: 'host' }, { name: 'NORMAL', desc: 'idzie, ale nie z https na http', tag: 'dane', tone: 'ok' }, { name: 'ALWAYS', desc: 'idzie wszędzie', tag: 'niebezpieczne', tone: 'no' }],
      note: 'Przeglądarka idzie sama, więc „działa”.' }] },
    { plik: 'klucz', pytania: [16, 17, 18, 93, 94], svg: ['warstwy', {
      title: 'Przekierowanie na obcy host',
      alt: 'Pomiar na JDK 21 i 25.',
      rows: [{ name: 'Authorization', desc: 'JDK usuwa', tag: 'nie dotrze', tone: 'ok' }, { name: 'X-Api-Key', desc: 'JDK go nie zna', tag: 'dotrze', tone: 'no' }],
      note: 'Idź tylko do hostów, które znasz.' }] },
    { plik: 'cisza', pytania: [19, 20, 21, 76, 78, 95, 96], svg: ['przeplyw', {
      title: 'Kto zamknie pierwszy?',
      alt: 'Partner trzyma 20 s, klient 30 s.',
      steps: [{ code: '0 s', lines: ['ostatnie', 'żądanie'], tone: 'net' }, { code: '20 s', lines: ['partner', 'zamyka'], tone: 'host' }, { code: 'ok. 20 s', lines: ['klient wysyła', 'w to samo'], tone: 'net' }, { code: 'wynik', lines: ['brak', 'odpowiedzi'], tone: 'no' }],
      note: 'Ustaw u siebie mniej, na przykład 15 s.' }] },
    { plik: 'tempo', pytania: [22, 23, 24, 70, 71, 72, 80, 87], svg: ['warstwy', {
      title: '20 żądań po 300 ms',
      alt: 'Pomiar z laboratorium.',
      rows: [{ name: 'po kolei', desc: '1 naraz', tag: '6198 ms', tone: 'no' }, { name: 'semafor 5', desc: '5 naraz', tag: '1258 ms', tone: 'ok' }, { name: 'bez limitu', desc: '20 naraz', tag: '341 ms', tone: 'host' }],
      note: 'Najszybciej nie znaczy najlepiej dla partnera.' }] },
    { plik: 'pamiec', pytania: [25, 26, 27, 77], svg: ['warstwy', {
      title: '10 raportów po 300 MB naraz',
      alt: 'Ile sterty?',
      rows: [{ name: 'ofString', desc: 'cały w pamięci', tag: 'ponad 3 GB', tone: 'no' }, { name: 'ofFile', desc: 'prosto na dysk', tag: 'prawie nic', tone: 'ok' }],
      note: 'Licz rozmiar razy liczba naraz.' }] },
    { plik: 'strumien', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kiedy połączenie jest wolne?',
      alt: 'ofInputStream.',
      rows: [{ name: 'porzucony strumień', desc: 'nikt go nie zamknął', tag: 'zajęte', tone: 'no' }, { name: 'try-with-resources', desc: 'zamyka też po wyjątku', tag: 'wolne', tone: 'ok' }],
      note: 'Klient bez limitu po prostu otworzy następne.' }] },
    { plik: 'h2', pytania: [31, 32, 33, 91, 92], svg: ['warstwy', {
      title: 'NLB i 6 instancji partnera',
      alt: 'Sto żądań naraz.',
      rows: [{ name: 'HTTP/2', desc: '1 połączenie', tag: '1 instancja', tone: 'no' }, { name: 'HTTP/1.1', desc: 'do 100 połączeń', tag: 'wszystkie', tone: 'ok' }],
      note: 'NLB rozdziela połączenia, a nie żądania.' }] },
    { plik: 'zaufanie', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Certyfikat z firmowego urzędu',
      alt: 'Trzy ustawienia.',
      rows: [{ name: 'domyślna lista JDK', desc: 'nie zna urzędu', tag: 'PKIX', tone: 'no' }, { name: 'dodany urząd', desc: 'zna i sprawdza', tag: 'działa', tone: 'ok' }, { name: 'bez sprawdzania', desc: 'ufa każdemu', tag: 'groźne', tone: 'no' }],
      note: 'Przeglądarka ma często własną listę.' }] },
    { plik: 'pierwsze', pytania: [37, 38, 39, 74], svg: ['przeplyw', {
      title: 'Dlaczego pierwsze żądanie trwa dłużej?',
      alt: 'Każdy krok to czas.',
      steps: [{ code: 'DNS', lines: ['znajdź', 'adres'], tone: 'net' }, { code: 'TCP', lines: ['połącz', 'się'], tone: 'net' }, { code: 'TLS', lines: ['ustal', 'szyfrowanie'], tone: 'net' }, { code: 'żądanie', lines: ['następne', 'od tego miejsca'], tone: 'ok' }],
      note: 'Jedno żądanie przy starcie i keep-alive.' }] },
    { plik: 'przerwij', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Zgubiona prośba o koniec',
      alt: 'InterruptedException.',
      steps: [{ code: 'interrupt()', lines: ['prośba', 'flaga = true'], tone: 'net' }, { code: 'sleep, send', lines: ['wyjątek', 'flaga = false'], tone: 'host' }, { code: 'pusty catch', lines: ['nikt', 'nie wie'], tone: 'no' }, { code: 'interrupt()', lines: ['flaga', '= true'], tone: 'ok' }],
      note: 'Po ustawieniu flagi zakończ pracę.' }] },
    { plik: 'reaktor', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Klient JDK w WebFlux',
      alt: 'Czy wątek pętli jest wolny?',
      rows: [{ name: 'sendAsync().join()', desc: 'czeka', tag: 'zablokowany', tone: 'no' }, { name: 'Mono.fromFuture', desc: 'wróci, gdy przyjdzie', tag: 'wolny', tone: 'ok' }],
      note: 'Nazwa „async” nic nie da, gdy zaraz czekasz.' }] },
    { plik: 'duplikat', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Skąd drugie zamówienie?',
      alt: 'POST bez klucza.',
      steps: [{ code: 'POST', lines: ['partner', 'zapisuje'], tone: 'net' }, { code: 'odpowiedź', lines: ['ginie', 'po drodze'], tone: 'host' }, { code: 'klient', lines: ['wysyła', 'jeszcze raz'], tone: 'net' }, { code: 'partner', lines: ['zapisuje', 'drugie'], tone: 'no' }],
      note: 'Klucz idempotencji pozwala poznać powtórkę.' }] },
    { plik: 'awarie', pytania: [55, 56, 57, 85, 86, 100], svg: ['warstwy', {
      title: 'Co udaje WireMock?',
      alt: 'Trzy różne awarie.',
      rows: [{ name: 'withFixedDelay', desc: 'cisza, potem całość', tag: 'timeout żądania', tone: 'net' }, { name: 'ChunkedDribbleDelay', desc: 'ciało po kawałku', tag: 'limit na całość', tone: 'host' }, { name: 'withFault', desc: 'zerwane połączenie', tag: 'IOException', tone: 'no' }],
      note: 'Mockito nie ma sieci, więc tego nie pokaże.' }] },
    { plik: 'budzik', pytania: [81], svg: ['warstwy', {
      title: 'Limit czasu w onNext',
      alt: 'Serwer milczy w połowie ciała.',
      rows: [{ name: 'sprawdzanie w onNext', desc: 'nikt nie zawoła', tag: 'czeka bez końca', tone: 'no' }, { name: 'osobny budzik', desc: 'zadzwoni sam', tag: 'przerwane', tone: 'ok' }],
      note: 'Potrzebny budzik, a nie zegarek.' }] },
    { plik: 'spring', pytania: [52, 53, 54, 90], svg: ['warstwy', {
      title: 'setReadTimeout(1 s), ciało 4 s',
      alt: 'Spring na JDK HttpClient, pomiar.',
      rows: [{ name: 'Spring 6.1.3', desc: 'tylko nagłówki', tag: '200 po 4 s', tone: 'no' }, { name: 'Spring 6.2.5', desc: 'także ciało', tag: 'błąd po 1 s', tone: 'ok' }],
      note: 'Metryki dostajesz w RestClient z Boota.' }] },
  ],
  '06': [
    { plik: 'fabryki', pytania: [1, 2, 3, 34, 35, 36, 61, 62, 80], svg: ['warstwy', {
      title: 'Co ustawiła za Ciebie fabryka?',
      alt: 'Domyślne zachowanie.',
      rows: [{ name: 'Simple', desc: 'bez limitu czasu', tag: 'wisi bez końca', tone: 'no' }, { name: 'JDK', desc: 'bez limitu połączeń', tag: 'zaleje partnera', tone: 'host' }, { name: 'HC5', desc: '5 na host, 25 razem', tag: 'ma kolejkę', tone: 'net' }],
      note: 'Czas ustaw w każdej z nich.' }] },
    { plik: 'builder', pytania: [4, 5, 6, 65], svg: ['warstwy', {
      title: 'Skąd wziąć RestClient?',
      alt: 'Metryki http.client.requests.',
      rows: [{ name: 'RestClient.create()', desc: 'sam klient', tag: 'brak metryk', tone: 'no' }, { name: 'wstrzyknięty Builder', desc: 'klient i ustawienia Boota', tag: 'są metryki', tone: 'ok' }],
      note: 'Oba działają tak samo, więc brak widać późno.' }] },
    { plik: 'szablon', pytania: [7, 8, 9, 74, 99], svg: ['warstwy', {
      title: 'Milion zamówień w Prometheusie',
      alt: 'Etykieta uri.',
      rows: [{ name: '"/orders/" + id', desc: '/orders/1, /orders/2 …', tag: '1 000 000', tone: 'no' }, { name: '"/orders/{id}", id', desc: '/orders/{id}', tag: '1', tone: 'ok' }],
      note: 'Każda inna wartość to nowy wykres.' }] },
    { plik: 'pula', pytania: [10, 11, 12, 66, 67, 83, 84], svg: ['warstwy', {
      title: '20 wywołań, 5 połączeń',
      alt: 'Odpowiedź trwa 300 ms.',
      rows: [{ name: '5', desc: 'rozmawia', tag: 'leased = 5', tone: 'ok' }, { name: '15', desc: 'stoi u nas', tag: 'pending = 15', tone: 'host' }, { name: '4 tury', desc: 'po 300 ms', tag: '1566 ms', tone: 'net' }],
      note: 'Partner nie wie o tych, którzy czekają.' }] },
    { plik: 'czekanie', pytania: [13, 14, 15, 16, 17, 18, 68, 69, 82, 98], svg: ['warstwy', {
      title: 'Ile czekać na miejsce w puli?',
      alt: '20 wywołań, 5 połączeń.',
      rows: [{ name: '200 ms', desc: 'za krótko na turę', tag: '15 błędów', tone: 'host' }, { name: '2 s', desc: 'wszyscy się doczekali', tag: '0 błędów', tone: 'ok' }, { name: '3 min (domyślnie)', desc: 'użytkownik dawno odszedł', tag: '504 z proxy', tone: 'no' }],
      note: 'Wybierz tyle, ile może czekać użytkownik.' }] },
    { plik: 'ponowienia', pytania: [19, 20, 21, 78], svg: ['warstwy', {
      title: 'Co HC5 ponawia sam?',
      alt: 'Pomiar na HC5 5.4.2.',
      rows: [{ name: 'POST i 503', desc: '2 żądania', tag: 'ponawia', tone: 'no' }, { name: 'GET i 429', desc: '2 żądania', tag: 'ponawia', tone: 'host' }, { name: 'POST i zerwanie', desc: '1 żądanie', tag: 'nie ponawia', tone: 'ok' }, { name: 'GET lub POST i 500', desc: '1 żądanie', tag: 'nie ponawia', tone: 'ok' }],
      note: 'disableAutomaticRetries() i decydujesz sam.' }] },
    { plik: 'cisza', pytania: [22, 23, 24, 93, 94], svg: ['przeplyw', {
      title: 'Błąd po przerwie',
      alt: 'Partner zamyka po 15 s.',
      steps: [{ code: '0 s', lines: ['ostatnie', 'żądanie'], tone: 'net' }, { code: '10 s', lines: ['u Ciebie', 'zamknij'], tone: 'ok' }, { code: '15 s', lines: ['partner', 'zamyka'], tone: 'host' }, { code: '20 s', lines: ['stare połączenie', 'to błąd'], tone: 'no' }],
      note: 'Zamknij pierwszy.' }] },
    { plik: 'dns', pytania: [25, 26, 27, 77, 89, 90], svg: ['przeplyw', {
      title: 'DNS się zmienił, a ruch nie',
      alt: 'timeToLive 5 min.',
      steps: [{ code: '0 min', lines: ['DNS mówi', 'nowy adres'], tone: 'net' }, { code: 'w puli', lines: ['połączenia', 'do starego'], tone: 'host' }, { code: '5 min', lines: ['połączenie', 'idzie do kosza'], tone: 'net' }, { code: 'nowe', lines: ['pyta DNS', 'i trafia dobrze'], tone: 'ok' }],
      note: 'Otwarte połączenie nie pyta DNS.' }] },
    { plik: 'status', pytania: [28, 29, 30, 72, 73, 86], svg: ['warstwy', {
      title: 'Partner zwrócił 503',
      alt: 'Co dostanie Twój kod?',
      rows: [{ name: 'exchange', desc: 'odpowiedź do ręki', tag: 'sprawdź sam', tone: 'host' }, { name: 'retrieve', desc: 'wyjątek', tag: 'dla 4xx i 5xx', tone: 'ok' }, { name: 'i onStatus', desc: 'własny wyjątek', tag: 'z Retry-After', tone: 'ok' }],
      note: 'defaultStatusHandler działa dla każdej metody.' }] },
    { plik: 'exchange', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Trzy wywołania i pula',
      alt: 'Pomiar w Springu 6.2.5.',
      rows: [{ name: 'exchange(…)', desc: 'Spring zamyka', tag: 'leased = 0', tone: 'ok' }, { name: 'exchange(…, false)', desc: 'nikt nie zamknął', tag: 'leased = 3', tone: 'no' }],
      note: 'Po pięciu takich pula na host jest pełna.' }] },
    { plik: 'blok', pytania: [37, 38, 39, 40, 41, 42, 91, 92], svg: ['warstwy', {
      title: 'Który klient do czego?',
      alt: 'Wątki.',
      rows: [{ name: 'MVC', desc: 'RestClient', tag: 'prosto', tone: 'ok' }, { name: 'MVC', desc: 'WebClient i block()', tag: 'zbędne', tone: 'host' }, { name: 'WebFlux', desc: 'WebClient', tag: 'naturalnie', tone: 'ok' }, { name: 'WebFlux', desc: 'block()', tag: 'wyjątek', tone: 'no' }],
      note: 'Współbieżność w MVC dają wątki wirtualne.' }] },
    { plik: 'zegar', pytania: [43, 44, 45, 71], svg: ['warstwy', {
      title: 'Bajt co 900 ms, limit 1 s',
      alt: 'Po minucie.',
      rows: [{ name: 'responseTimeout', desc: 'rusza od nowa co bajt', tag: 'dalej czeka', tone: 'no' }, { name: 'limit na całość', desc: 'jeden zegar', tag: 'przerwane', tone: 'ok' }],
      note: 'Krótszy responseTimeout tu nie pomoże.' }] },
    { plik: 'przyczyna', pytania: [46, 47, 48, 70], svg: ['warstwy', {
      title: 'ResourceAccessException',
      alt: 'Co jest w środku?',
      rows: [{ name: 'ConnectionRequest…', desc: 'brak miejsca w puli', tag: 'u nas', tone: 'net' }, { name: 'SocketTimeout', desc: 'partner milczy', tag: 'u partnera', tone: 'host' }, { name: 'Connect', desc: 'nikt nie słucha', tag: 'port, adres', tone: 'no' }],
      note: 'Szukaj „Caused by”, a nie samego komunikatu.' }] },
    { plik: 'metryka', pytania: [55, 56, 57, 75, 87, 88], svg: ['warstwy', {
      title: 'Status w metryce',
      alt: 'Czy odpowiedź przyszła?',
      rows: [{ name: '200', desc: 'tak', tag: 'sukces', tone: 'ok' }, { name: '503', desc: 'tak', tag: 'awaria partnera', tone: 'host' }, { name: 'CLIENT_ERROR', desc: 'nie', tag: 'patrz: exception', tone: 'no' }],
      note: 'CLIENT_ERROR to nie jest błąd 4xx.' }] },
    { plik: 'testy', pytania: [58, 59, 60, 97], svg: ['warstwy', {
      title: 'Co sprawdza test?',
      alt: 'Ten sam klient.',
      rows: [{ name: 'Mockito', desc: 'gotowy obiekt', tag: 'bez sieci', tone: 'no' }, { name: 'WireMock', desc: 'pula, limity, 503', tag: 'prawdziwe', tone: 'ok' }],
      note: 'verify liczy żądania, pula liczy zajęte.' }] },
    { plik: 'rachunek', pytania: [81], svg: ['warstwy', {
      title: 'Ile połączeń potrzeba?',
      alt: '40 wywołań na sekundę.',
      rows: [{ name: 'odpowiedź 200 ms', desc: '40 × 0,2', tag: '8', tone: 'ok' }, { name: 'odpowiedź 1 s', desc: '40 × 1', tag: '40', tone: 'no' }],
      note: 'Gdy partner zwalnia, potrzeba rośnie.' }] },
    { plik: 'interfejs', pytania: [63, 64, 85], svg: ['przeplyw', {
      title: 'Kto wysyła żądanie?',
      alt: '@HttpExchange.',
      steps: [{ code: 'Twój interfejs', lines: ['order(7)', 'bez kodu'], tone: 'net' }, { code: 'fabryka proxy', lines: ['tworzy', 'obiekt'], tone: 'net' }, { code: 'RestClient', lines: ['wysyła', 'GET'], tone: 'net' }, { code: 'wynik', lines: ['Item', 'id = 7'], tone: 'ok' }],
      note: 'Piszesz tylko interfejs.' }] },
    { plik: 'wspolne', pytania: [49, 50, 51, 79, 95, 96], svg: ['warstwy', {
      title: 'Gdzie ustawić limity?',
      alt: 'Boot 3.4.',
      rows: [{ name: 'spring.http.client.*', desc: 'dla wszystkich', tag: 'domyślne', tone: 'ok' }, { name: 'requestFactory(…)', desc: 'dla jednego partnera', tag: 'wyjątek', tone: 'net' }],
      note: 'server.tomcat.* dotyczy ruchu przychodzącego.' }] },
  ],
  '07': [
    { plik: 'watki', pytania: [1, 2, 3, 4, 5, 6, 61, 62, 63, 64, 81, 82], svg: ['warstwy', {
      title: 'Partner milczy, /ping go nie potrzebuje',
      alt: '10 wątków, 15 żądań do partnera.',
      rows: [{ name: 'bez limitu', desc: '10 z 10 wątków czeka', tag: '/ping: 000', tone: 'no' }, { name: 'limit 500 ms', desc: 'wątki wracają', tag: '/ping: 6 ms', tone: 'ok' }],
      note: 'Partner nie działa w obu przypadkach.' }] },
    { plik: 'marne', pytania: [7, 8, 9, 89, 90], svg: ['przeplyw', {
      title: 'Praca dla nikogo',
      alt: 'Klient czeka 3 s, serwis 30 s.',
      steps: [{ code: '0 s', lines: ['klient', 'pyta'], tone: 'net' }, { code: '3 s', lines: ['klient', 'odchodzi'], tone: 'host' }, { code: '3 do 30 s', lines: ['serwis', 'pracuje'], tone: 'no' }, { code: '30 s', lines: ['odpowiedź', 'do nikogo'], tone: 'no' }],
      note: 'Przekaż dalej, ile czasu zostało.' }] },
    { plik: 'kolejnosc', pytania: [10, 11, 12, 40, 41, 42, 75], svg: ['warstwy', {
      title: 'Kto podda się pierwszy?',
      alt: 'Od klienta w głąb.',
      rows: [{ name: 'klient', desc: 'czeka najdłużej', tag: '10 s', tone: 'net' }, { name: 'proxy', desc: 'zdąży oddać błąd', tag: '5 s', tone: 'net' }, { name: 'serwis', desc: 'wie, co zawiodło', tag: '3 s', tone: 'ok' }, { name: 'baza', desc: 'poddaje się pierwsza', tag: '2 s', tone: 'ok' }],
      note: 'Przy równych limitach nie wiadomo, kto zawinił.' }] },
    { plik: 'dobor', pytania: [13, 14, 15, 72, 73, 74, 85, 86], svg: ['warstwy', {
      title: 'Gdzie postawić limit?',
      alt: 'p50 = 82 ms, p99 = 200 ms.',
      rows: [{ name: '100 ms', desc: 'odcina zdrowe odpowiedzi', tag: 'ok. 30%', tone: 'no' }, { name: '400 ms', desc: 'odcina tylko awarie', tag: 'prawie 0%', tone: 'ok' }, { name: '30 s', desc: 'w awarii nie chroni', tag: 'wątki stoją', tone: 'no' }],
      note: 'Średnia (89 ms) to zły doradca.' }] },
    { plik: 'jednostki', pytania: [16, 17, 18, 19, 20, 21, 67, 68, 91], svg: ['warstwy', {
      title: 'Co znaczy 5000?',
      alt: 'Ta sama liczba, dwa ustawienia.',
      rows: [{ name: 'Hikari: czekanie', desc: 'milisekundy', tag: '5 s', tone: 'ok' }, { name: 'pgjdbc: gniazdo', desc: 'sekundy', tag: '83 min', tone: 'no' }],
      note: 'Domyślnie: 30 s i bez limitu.' }] },
    { plik: 'proby', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Budżet 3 s i trzy próby',
      alt: 'Partner milczy.',
      rows: [{ name: '3 próby po 3 s', desc: 'nikt nie zsumował', tag: '9 s', tone: 'no' }, { name: '3 próby po 0,9 s', desc: 'razem w budżecie', tag: '2,7 s', tone: 'ok' }],
      note: 'Dolicz też przerwy między próbami.' }] },
    { plik: 'przerwij', pytania: [25, 26, 27, 77], svg: ['warstwy', {
      title: 'Limit minął. Co z zadaniem?',
      alt: 'CompletableFuture.',
      rows: [{ name: 'orTimeout', desc: 'budzi czekającego', tag: 'zadanie trwa', tone: 'no' }, { name: 'cancel(true)', desc: 'też tylko oznacza wynik', tag: 'zadanie trwa', tone: 'no' }, { name: 'limit w kliencie HTTP', desc: 'przerywa czekanie', tag: 'koniec', tone: 'ok' }],
      note: 'Limit musi być tam, gdzie wątek czeka.' }] },
    { plik: 'baza', pytania: [28, 29, 30, 79, 92], svg: ['warstwy', {
      title: 'Kto przerwie zapytanie?',
      alt: 'Raport liczy się godzinę.',
      rows: [{ name: 'statement_timeout', desc: 'baza', tag: 'koniec pracy', tone: 'ok' }, { name: 'socketTimeout', desc: 'sterownik', tag: 'baza liczy dalej', tone: 'host' }, { name: 'lock_timeout', desc: 'liczy czekanie na blokadę', tag: 'nie przerwie', tone: 'no' }],
      note: 'Ustaw osobny limit dla raportów.' }] },
    { plik: 'transakcja', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Baza czeka na cudzy serwis',
      alt: 'idle in transaction.',
      steps: [{ code: 'BEGIN', lines: ['UPDATE', 'blokada'], tone: 'net' }, { code: 'HTTP', lines: ['partner', 'myśli 20 s'], tone: 'no' }, { code: 'baza', lines: ['trzyma', 'blokadę'], tone: 'host' }, { code: 'COMMIT', lines: ['dopiero', 'teraz'], tone: 'net' }],
      note: 'Zadzwoń przed transakcją albo po niej.' }] },
    { plik: 'port', pytania: [37, 38, 39, 78], svg: ['warstwy', {
      title: 'Skąd wziąć metryki w awarii?',
      alt: 'Wątki aplikacji zajęte.',
      rows: [{ name: 'ten sam port', desc: 'ta sama kolejka', tag: 'brak metryk', tone: 'no' }, { name: 'management.server.port', desc: 'własne wątki', tag: 'działa', tone: 'ok' }],
      note: 'Sama zmiana ścieżki niczego nie rozdzieli.' }] },
    { plik: 'domyslne', pytania: [34, 35, 36, 43, 44, 45, 46, 47, 48, 66], svg: ['warstwy', {
      title: 'Ile czekają, gdy nic nie ustawisz?',
      alt: 'Wartości domyślne.',
      rows: [{ name: 'JDK HttpClient, gRPC', desc: 'nikt nie ustawił', tag: 'bez końca', tone: 'no' }, { name: 'Kafka send()', desc: 'max.block.ms', tag: '60 s', tone: 'host' }, { name: 'Redis (Lettuce)', desc: 'commandTimeout', tag: '60 s', tone: 'host' }, { name: 'Hikari', desc: 'czekanie na pulę', tag: '30 s', tone: 'host' }],
      note: 'To też decyzja, tylko nie Twoja.' }] },
    { plik: 'budzet', pytania: [49, 50, 51, 69, 70], svg: ['przeplyw', {
      title: 'Budżet 300 ms',
      alt: 'Ile dostanie partner?',
      steps: [{ code: 'klient', lines: ['daje', '300 ms'], tone: 'net' }, { code: 'serwis', lines: ['własna praca', '−15 ms'], tone: 'host' }, { code: 'zapas', lines: ['na odpowiedź', '−10 ms'], tone: 'host' }, { code: 'partner', lines: ['dostaje', '275 ms'], tone: 'ok' }],
      note: 'Każdy odejmuje swoje i podaje resztę.' }] },
    { plik: 'prog', pytania: [52, 53, 54, 71], svg: ['warstwy', {
      title: 'Zostało mało czasu. Pytać?',
      alt: 'Partner odpowiada zwykle w 80 ms.',
      rows: [{ name: '15 ms', desc: 'bez szans', tag: '504 od razu', tone: 'ok' }, { name: '150 ms', desc: 'zdąży prawie zawsze', tag: 'pytaj', tone: 'ok' }, { name: 'próg 500 ms', desc: 'odrzuca dobre żądania', tag: 'za ostrożnie', tone: 'no' }],
      note: 'Próg ustaw blisko zwykłego czasu.' }] },
    { plik: 'test', pytania: [55, 56, 57, 87, 88], svg: ['warstwy', {
      title: 'Test wolnego partnera',
      alt: 'WireMock odpowiada po 20 s.',
      rows: [{ name: '15 żądań /checkout', desc: 'partner nie działa', tag: '503 po 0,5 s', tone: 'ok' }, { name: '/ping w tym czasie', desc: 'nie potrzebuje partnera', tag: 'poniżej 100 ms', tone: 'ok' }, { name: 'cały test', desc: '@Timeout', tag: '5 s', tone: 'net' }],
      note: 'Wyślij więcej żądań, niż masz wątków.' }] },
    { plik: 'wirtualne', pytania: [58, 59, 60, 80, 95, 96], svg: ['warstwy', {
      title: 'Co skończy się pierwsze?',
      alt: 'Partner milczy, brak limitów.',
      rows: [{ name: 'zwykłe wątki', desc: '200 wątków', tag: 'stoi serwis', tone: 'no' }, { name: 'wątki wirtualne', desc: '10 połączeń do bazy', tag: 'stoi baza', tone: 'no' }, { name: 'limity czasu i liczby', desc: 'nic', tag: 'działa', tone: 'ok' }],
      note: 'Tłok tylko zmienia miejsce.' }] },
    { plik: 'rownolegle', pytania: [83, 84], svg: ['warstwy', {
      title: 'Płatność 450 ms i rabat 150 ms',
      alt: 'Ile trwa krok?',
      rows: [{ name: 'po kolei', desc: '450 + 150', tag: '600 ms', tone: 'host' }, { name: 'równolegle', desc: 'dłuższy z nich', tag: '450 ms', tone: 'ok' }],
      note: 'Brak rabatu nie powinien psuć zakupu.' }] },
    { plik: 'zegar', pytania: [93, 94], svg: ['warstwy', {
      title: 'Jak zapisać termin?',
      alt: 'Zegar odbiorcy spieszy się o 2 s.',
      rows: [{ name: '„do 12:00:05”', desc: 'jego zdaniem jest 12:00:06', tag: 'już po czasie', tone: 'no' }, { name: '„zostało 1000 ms”', desc: 'liczy od odebrania', tag: 'działa', tone: 'ok' }],
      note: 'Czas w drodze odejmij z zapasem.' }] },
    { plik: 'hedge', pytania: [99, 100], svg: ['przeplyw', {
      title: 'Drugie pytanie do innej kopii',
      alt: 'p95 = 150 ms.',
      steps: [{ code: '0 ms', lines: ['pytam', 'kopię A'], tone: 'net' }, { code: '150 ms', lines: ['A milczy,', 'pytam B'], tone: 'host' }, { code: '180 ms', lines: ['B', 'odpowiada'], tone: 'ok' }, { code: 'potem', lines: ['odpowiedź A', 'niepotrzebna'], tone: 'host' }],
      note: 'Tylko dla żądań, które można powtórzyć.' }] },
  ],
  '08': [
    { plik: 'warstwy', pytania: [1, 2, 3, 61, 62, 63, 79, 81, 82, 99], svg: ['przeplyw', {
      title: 'Jedno kliknięcie, partner leży',
      alt: 'Trzy warstwy po 3 próby.',
      steps: [{ code: 'A', lines: ['3 próby', '3 żądania'], tone: 'net' }, { code: 'B', lines: ['razy 3', '9 żądań'], tone: 'host' }, { code: 'C', lines: ['razy 3', '27 żądań'], tone: 'no' }, { code: 'retry tylko w A', lines: ['B i C przekazują', '3 żądania'], tone: 'ok' }],
      note: 'Próby w warstwach się mnożą.' }] },
    { plik: 'fale', pytania: [4, 5, 6, 67, 68, 69, 70, 83, 84], svg: ['warstwy', {
      title: '50 klientów wraca po awarii',
      alt: 'Najwięcej żądań w 50 ms.',
      rows: [{ name: 'ta sama przerwa', desc: 'wracają razem', tag: '38', tone: 'no' }, { name: 'losowa przerwa', desc: 'każdy kiedy indziej', tag: '14', tone: 'ok' }, { name: 'razem', desc: 'w obu przypadkach', tag: '200', tone: 'net' }],
      note: 'Losowanie zmienia chwilę, a nie liczbę.' }] },
    { plik: 'duplikat', pytania: [7, 8, 9, 73, 74, 75, 76, 100], svg: ['przeplyw', {
      title: 'Jedno kliknięcie, dwa zamówienia',
      alt: 'Serwer liczy 1,5 s.',
      steps: [{ code: '0 s', lines: ['POST', 'serwer pracuje'], tone: 'net' }, { code: '1 s', lines: ['klient ma dość', 'i ponawia'], tone: 'host' }, { code: '1,5 s', lines: ['pierwsze', 'gotowe'], tone: 'net' }, { code: '2,5 s', lines: ['bez klucza', 'drugie'], tone: 'no' }],
      note: 'Z tym samym kluczem zostaje jedno.' }] },
    { plik: 'co', pytania: [10, 11, 12, 37, 38, 39, 65, 66, 91, 92], svg: ['warstwy', {
      title: 'Czy próbować jeszcze raz?',
      alt: 'Zależnie od odpowiedzi.',
      rows: [{ name: 'zerwane połączenie', desc: 'może minąć samo', tag: 'po przerwie', tone: 'ok' }, { name: '503, 429', desc: 'serwer podał czas', tag: 'wtedy, gdy każe', tone: 'ok' }, { name: '400, 404', desc: 'za chwilę będzie tak samo', tag: 'nie', tone: 'no' }],
      note: 'POST tylko z kluczem idempotencji.' }] },
    { plik: 'czas', pytania: [13, 14, 15, 93, 94], svg: ['warstwy', {
      title: '3 próby, przerwy 0,2 i 0,4 s',
      alt: 'Budżet 3 s.',
      rows: [{ name: 'limit 2 s', desc: '6 + 0,6', tag: '6,6 s', tone: 'no' }, { name: 'limit 0,8 s', desc: '2,4 + 0,6', tag: '3 s', tone: 'host' }, { name: 'limit = reszta czasu', desc: 'ostatnia próba krótsza', tag: 'do 3 s', tone: 'ok' }],
      note: 'Dolicz przerwy, nie tylko próby.' }] },
    { plik: 'ukryte', pytania: [16, 17, 18, 22, 23, 24, 52, 53, 54, 78, 95], svg: ['warstwy', {
      title: 'Kto jeszcze ponawia?',
      alt: 'Gdy nic nie ustawisz.',
      rows: [{ name: 'Apache HC5', desc: 'raz po 429 i 503', tag: 'także POST', tone: 'no' }, { name: 'Istio', desc: '2 razy', tag: 'wybrane błędy', tone: 'host' }, { name: 'AWS SDK', desc: 'ma własne próby', tag: 'sprawdź ile', tone: 'host' }],
      note: 'Zanim dodasz swoje, policz cudze.' }] },
    { plik: 'nginx', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Raport policzony dwa razy',
      alt: 'proxy_next_upstream z timeout.',
      steps: [{ code: 'nginx', lines: ['pyta', 'serwer A'], tone: 'net' }, { code: 'A', lines: ['liczy', 'za długo'], tone: 'host' }, { code: 'nginx', lines: ['pyta', 'serwer B'], tone: 'net' }, { code: 'A i B', lines: ['liczą', 'to samo'], tone: 'no' }],
      note: 'Wyłącz to tylko dla tej ścieżki.' }] },
    { plik: 'budzet', pytania: [25, 26, 27, 71, 72, 87, 88], svg: ['warstwy', {
      title: '100 żądań, partner leży',
      alt: 'Ile do niego dotrze?',
      rows: [{ name: '3 próby bez budżetu', desc: '100 × 3', tag: '300', tone: 'no' }, { name: 'budżet 10%', desc: '100 i 16 ponowień', tag: '116', tone: 'ok' }, { name: 'bezpiecznik', desc: 'po kilku błędach stop', tag: 'prawie 0', tone: 'ok' }],
      note: 'W zwykły dzień budżet nikomu nie przeszkadza.' }] },
    { plik: 'klucz', pytania: [28, 29, 30, 89, 90], svg: ['warstwy', {
      title: 'Znam ten klucz. Co dalej?',
      alt: 'Zależnie od zapisu.',
      rows: [{ name: 'gotowe, ta sama treść', desc: 'oddaj zapisany wynik', tag: '200', tone: 'ok' }, { name: 'ktoś jeszcze pracuje', desc: 'niech poczeka', tag: '409', tone: 'host' }, { name: 'inna treść', desc: 'błąd klienta', tag: '422', tone: 'no' }],
      note: 'Obok klucza zapisz skrót treści.' }] },
    { plik: 'wyscig', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Kiedy zapisać klucz?',
      alt: 'Dwa żądania prawie naraz.',
      steps: [{ code: 'żądanie 1', lines: ['zapisuje', '„zaczynam”'], tone: 'ok' }, { code: 'żądanie 2', lines: ['ten sam', 'klucz'], tone: 'net' }, { code: 'baza', lines: ['indeks', 'odmawia'], tone: 'ok' }, { code: 'żądanie 2', lines: ['czeka', 'na wynik'], tone: 'host' }],
      note: 'Zapisany po pracy klucz przepuściłby oba.' }] },
    { plik: 'transakcja', pytania: [34, 35, 36, 55, 56, 57], svg: ['warstwy', {
      title: 'Gdzie ponawiać błąd 40001?',
      alt: 'Transakcja i pętla.',
      rows: [{ name: 'pętla w środku', desc: 'transakcja już zerwana', tag: 'nie zadziała', tone: 'no' }, { name: 'pętla na zewnątrz', desc: 'nowy BEGIN i nowe dane', tag: 'działa', tone: 'ok' }],
      note: 'Przerwy w środku trzymałyby blokady.' }] },
    { plik: 'ile', pytania: [40, 41, 42, 77], svg: ['warstwy', {
      title: 'Ile prób ma sens?',
      alt: 'Każda udaje się w połowie.',
      rows: [{ name: '1', desc: '50% sukcesów', tag: 'za mało', tone: 'host' }, { name: '3', desc: '87,5% sukcesów', tag: 'rozsądnie', tone: 'ok' }, { name: '10', desc: '99,9% sukcesów', tag: '10 × ruch', tone: 'no' }],
      note: 'maxAttempts=3 to 1 próba i 2 ponowienia.' }] },
    { plik: 'kafka', pytania: [43, 44, 45, 96], svg: ['przeplyw', {
      title: 'Skąd duplikat w Kafce?',
      alt: 'Potwierdzenie zginęło.',
      steps: [{ code: 'producent', lines: ['wysyła', 'nr 7'], tone: 'net' }, { code: 'broker', lines: ['zapisuje,', 'ack ginie'], tone: 'host' }, { code: 'producent', lines: ['jeszcze raz', 'nr 7'], tone: 'net' }, { code: 'broker', lines: ['zna nr 7', 'pomija'], tone: 'ok' }],
      note: 'Dwa send() to dwa różne numery.' }] },
    { plik: 'metryki', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co widać na wykresie?',
      alt: 'Udało się za trzecim razem.',
      rows: [{ name: 'wynik końcowy', desc: '200', tag: 'wszystko dobrze', tone: 'host' }, { name: 'retry.calls', desc: 'sukces po ponowieniu', tag: 'coś się psuje', tone: 'ok' }],
      note: 'Druga liczba ostrzega wcześniej.' }] },
    { plik: 'obwod', pytania: [49, 50, 51, 80], svg: ['warstwy', {
      title: 'Bezpiecznik otwarty, a retry próbuje',
      alt: 'CallNotPermittedException.',
      rows: [{ name: 'traktowany jak błąd', desc: 'czeka i pyta znowu', tag: '3 odmowy', tone: 'no' }, { name: 'ignorowany', desc: 'odpowiedź od razu', tag: '1 odmowa', tone: 'ok' }],
      note: 'Retry otacza bezpiecznik, a nie odwrotnie.' }] },
    { plik: 'test', pytania: [58, 59, 60, 97, 98], svg: ['warstwy', {
      title: 'Trzy testy ponawiania',
      alt: 'Ile żądań dostał WireMock?',
      rows: [{ name: '503 zawsze', desc: '3 próby i koniec', tag: '3', tone: 'ok' }, { name: '400', desc: 'bez ponowień', tag: '1', tone: 'ok' }, { name: '503, potem 200', desc: 'udało się', tag: '2', tone: 'ok' }],
      note: 'Licz u partnera, a nie u siebie.' }] },
    { plik: 'metody', pytania: [64], svg: ['warstwy', {
      title: 'To samo żądanie dwa razy',
      alt: 'Stan na końcu.',
      rows: [{ name: 'PUT ilość = 5', desc: '5', tag: 'bez zmian', tone: 'ok' }, { name: 'DELETE', desc: 'nie ma', tag: 'bez zmian', tone: 'ok' }, { name: 'POST zamówienie', desc: 'dwa zamówienia', tag: 'inny stan', tone: 'no' }],
      note: 'Drugi DELETE może dać 404 i to jest w porządku.' }] },
    { plik: 'platnosc', pytania: [85, 86], svg: ['przeplyw', {
      title: 'Bank milczy. Co powiedzieć klientowi?',
      alt: 'Po trzeciej próbie.',
      steps: [{ code: 'płatność', lines: ['3 próby', 'ten sam klucz'], tone: 'net' }, { code: 'klient', lines: ['widzi', '„w toku”'], tone: 'host' }, { code: 'serwis', lines: ['pyta bank', 'później'], tone: 'net' }, { code: 'klient', lines: ['dostaje', 'prawdziwy wynik'], tone: 'ok' }],
      note: 'Nie zgaduj ani „tak”, ani „nie”.' }] },
  ],
  '09': [
    { plik: 'stany', pytania: [10, 11, 12, 61, 62, 63], svg: ['przeplyw', {
      title: 'Jak obwód wraca do pracy?',
      alt: 'Trzy stany.',
      steps: [{ code: 'CLOSED', lines: ['przepuszcza', 'i liczy'], tone: 'ok' }, { code: 'OPEN', lines: ['odmawia', 'od razu'], tone: 'no' }, { code: 'HALF_OPEN', lines: ['po 3 s', 'trzy próby'], tone: 'host' }, { code: 'wynik', lines: ['udane: CLOSED', 'nie: OPEN'], tone: 'net' }],
      note: 'Bez ruchu i automatu zostanie otwarty.' }] },
    { plik: 'okno', pytania: [64, 65, 66, 81], svg: ['warstwy', {
      title: 'Okno 10 wywołań, próg 50%',
      alt: 'Partner zaczyna zwracać 503.',
      rows: [{ name: '4 błędy, 6 sukcesów', desc: '40%', tag: 'CLOSED', tone: 'ok' }, { name: '5 błędów, 5 sukcesów', desc: '50%', tag: 'OPEN', tone: 'no' }, { name: 'następne 20', desc: 'nie idą do partnera', tag: 'odmowa od razu', tone: 'host' }],
      note: 'Stare sukcesy też liczą się do okna.' }] },
    { plik: 'klient', pytania: [1, 2, 3, 76], svg: ['warstwy', {
      title: 'Czyja to wina?',
      alt: 'Co liczy obwód?',
      rows: [{ name: '503, timeout', desc: 'partner ma kłopot', tag: 'licz', tone: 'no' }, { name: '400, 404', desc: 'złe pytanie klienta', tag: 'pomiń', tone: 'ok' }],
      note: 'Inaczej kilku klientów odetnie wszystkich.' }] },
    { plik: 'noc', pytania: [4, 5, 6, 83, 84], svg: ['warstwy', {
      title: 'Dwa błędy w nocy',
      alt: 'Próg 50%.',
      rows: [{ name: 'minimum 2', desc: '2 z 2 to 100%', tag: 'OPEN', tone: 'no' }, { name: 'minimum 20', desc: 'za mało danych', tag: 'CLOSED', tone: 'ok' }],
      note: 'Wyższy próg nie pomoże przy 100%.' }] },
    { plik: 'wolny', pytania: [7, 8, 9, 67, 68, 82], svg: ['warstwy', {
      title: 'Partner odpowiada po 2 s',
      alt: 'Błędów jest zero.',
      rows: [{ name: 'liczy tylko błędy', desc: '0%', tag: 'CLOSED, stoimy', tone: 'no' }, { name: 'wolne od 500 ms', desc: 'ponad 50% wolnych', tag: 'OPEN', tone: 'ok' }],
      note: 'Domyślnie wolne jest dopiero po minucie.' }] },
    { plik: 'migotanie', pytania: [13, 14, 15], svg: ['przeplyw', {
      title: 'Obwód otwiera się i zamyka',
      alt: 'Partner wstaje 30 s.',
      steps: [{ code: '3 s', lines: ['jedna próba', 'udana'], tone: 'host' }, { code: 'CLOSED', lines: ['cały ruch', 'naraz'], tone: 'no' }, { code: 'partner', lines: ['pada', 'znowu'], tone: 'no' }, { code: 'dłuższa przerwa', lines: ['i więcej prób', 'spokój'], tone: 'ok' }],
      note: 'Wydłużaj przerwę po każdej nieudanej próbie.' }] },
    { plik: 'zastepstwo', pytania: [16, 17, 18, 87, 88], svg: ['warstwy', {
      title: 'Partner padł. Co pokazać?',
      alt: 'Plan awaryjny.',
      rows: [{ name: 'pusta lista', desc: 'klient: „gdzie zamówienia?”', tag: 'ukrywa', tone: 'no' }, { name: '„cena z 12:03”', desc: 'wiadomo, że stara', tag: 'uczciwe', tone: 'ok' }, { name: '„zapłacono”', desc: 'bez sprawdzenia', tag: 'strata', tone: 'no' }],
      note: 'Licz odpowiedzi zastępcze i ustaw alarm.' }] },
    { plik: 'kaskada', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Plan awaryjny, który też pada',
      alt: 'Fallback woła drugi serwis.',
      steps: [{ code: 'partner A', lines: ['timeout', '2 s'], tone: 'no' }, { code: 'fallback', lines: ['woła', 'serwis B'], tone: 'host' }, { code: 'serwis B', lines: ['timeout', '2 s'], tone: 'no' }, { code: 'z pamięci', lines: ['bez sieci', 'od razu'], tone: 'ok' }],
      note: 'Plan awaryjny nie może potrzebować sieci.' }] },
    { plik: 'posrednik', pytania: [22, 23, 24, 25, 26, 27, 78, 93, 94], svg: ['warstwy', {
      title: 'Kto obsługuje adnotację?',
      alt: 'Pośrednik Springa.',
      rows: [{ name: 'inny bean → quote()', desc: 'przez pośrednika', tag: 'działa', tone: 'ok' }, { name: 'this.quote()', desc: 'prosto do obiektu', tag: 'omija', tone: 'no' }, { name: 'client.licznik', desc: 'pole pośrednika', tag: 'null', tone: 'no' }],
      note: 'Tak samo jest z @Transactional i @Async.' }] },
    { plik: 'wspolny', pytania: [28, 29, 30, 46, 47, 48, 80], svg: ['warstwy', {
      title: 'Ile obwodów?',
      alt: 'Awaria jednego partnera.',
      rows: [{ name: 'jeden na wszystko', desc: 'odcina też zdrowych', tag: 'za mało', tone: 'no' }, { name: 'jeden na partnera', desc: 'odcina tylko chorego', tag: 'dobrze', tone: 'ok' }, { name: 'w każdej instancji', desc: 'decydują osobno', tag: 'to normalne', tone: 'net' }],
      note: 'Ta sama nazwa to ten sam obwód.' }] },
    { plik: 'grodz', pytania: [31, 32, 33, 69, 72, 97, 98], svg: ['warstwy', {
      title: '20 raportów naraz, 20 wątków',
      alt: 'Co z /ping?',
      rows: [{ name: 'bez grodzi', desc: 'raporty mają 20 wątków', tag: 'stoi', tone: 'no' }, { name: 'gródź 5', desc: 'raporty mają 5 wątków', tag: 'działa', tone: 'ok' }],
      note: '15 raportów dostało odmowę w 0,09 s.' }] },
    { plik: 'rozmiar', pytania: [34, 35, 36, 85, 86], svg: ['warstwy', {
      title: 'Ile miejsc dać raportom?',
      alt: '4 na sekundę, każdy 1,5 s.',
      rows: [{ name: 'średnio trwa naraz', desc: '4 × 1,5', tag: '6', tone: 'net' }, { name: 'z zapasem na serie', desc: 'trochę więcej', tag: '8 do 10', tone: 'ok' }, { name: 'długie czekanie', desc: 'trzyma wątek', tag: 'unikaj', tone: 'no' }],
      note: 'Czekający na miejsce też zajmuje wątek.' }] },
    { plik: 'tempo', pytania: [37, 38, 39, 70, 71], svg: ['warstwy', {
      title: 'Kto czego pilnuje?',
      alt: 'I jaki wyjątek rzuca?',
      rows: [{ name: 'obwód', desc: 'czy partner żyje', tag: 'CallNot…', tone: 'net' }, { name: 'gródź', desc: 'ile trwa naraz', tag: 'BulkheadFull…', tone: 'net' }, { name: 'ogranicznik tempa', desc: 'ile na sekundę', tag: 'RequestNot…', tone: 'net' }],
      note: 'Każdy liczy osobno w każdej instancji.' }] },
    { plik: 'kolejnosc', pytania: [40, 41, 42, 75, 89, 90], svg: ['warstwy', {
      title: 'Gdzie dać fallbackMethod?',
      alt: 'Pierwsza próba: 503, druga: 200.',
      rows: [{ name: 'na @CircuitBreaker', desc: 'retry nie widzi błędu', tag: 'zastępstwo', tone: 'no' }, { name: 'na @Retry', desc: 'ponawia, potem zastępstwo', tag: 'sukces', tone: 'ok' }],
      note: 'Odmowy obwodu dopisz do pomijanych w retry.' }] },
    { plik: 'limiter', pytania: [43, 44, 45, 73, 74], svg: ['warstwy', {
      title: 'Kto zatrzyma czekający wątek?',
      alt: 'TimeLimiter 1 s.',
      rows: [{ name: 'zwraca String', desc: 'czeka w tym samym wątku', tag: 'nikt', tone: 'no' }, { name: 'zwraca Future', desc: 'pracuje inny wątek', tag: 'przestajesz stać', tone: 'ok' }, { name: 'limit w kliencie HTTP', desc: 'sam przerywa', tag: 'klient', tone: 'ok' }],
      note: 'Zacznij od limitu w kliencie.' }] },
    { plik: 'prace', pytania: [49, 50, 51, 79, 95, 96], svg: ['przeplyw', {
      title: 'Partner zapowiada przerwę',
      alt: '02:00 do 02:30.',
      steps: [{ code: '01:59', lines: ['FORCED_OPEN', 'ręcznie'], tone: 'net' }, { code: 'klient', lines: ['komunikat', 'od razu'], tone: 'ok' }, { code: 'partner', lines: ['ma', 'spokój'], tone: 'ok' }, { code: '02:30', lines: ['wróć do', 'CLOSED'], tone: 'net' }],
      note: 'DISABLED zrobiłby odwrotnie: przepuszcza wszystko.' }] },
    { plik: 'wykres', pytania: [52, 53, 54, 77, 91, 92], svg: ['warstwy', {
      title: 'Co widać podczas awarii?',
      alt: 'Obwód otwarty.',
      rows: [{ name: 'http.client.requests', desc: 'żądań po prostu brak', tag: 'mylące', tone: 'host' }, { name: 'not_permitted_calls', desc: 'ilu odmówiono', tag: 'rośnie', tone: 'ok' }, { name: 'state', desc: 'oś czasu stanów', tag: 'OPEN', tone: 'ok' }],
      note: 'Po awarii od razu widać kolejność zdarzeń.' }] },
    { plik: 'odmowa', pytania: [55, 56, 57, 58, 59, 60], svg: ['warstwy', {
      title: 'Czy to partner zawiódł?',
      alt: 'Skąd błąd w obwodzie?',
      rows: [{ name: '503 od partnera', desc: 'partner', tag: 'licz', tone: 'no' }, { name: 'BulkheadFull', desc: 'nasza gródź', tag: 'pomiń', tone: 'ok' }, { name: 'zły jeden serwer', desc: 'Envoy go odstawi', tag: 'siatka', tone: 'net' }],
      note: 'Partner o odmowie grodzi nawet nie wie.' }] },
    { plik: 'test', pytania: [99, 100], svg: ['przeplyw', {
      title: 'Test całej drogi',
      alt: 'WireMock.',
      steps: [{ code: '503', lines: ['sprawdź:', 'OPEN'], tone: 'no' }, { code: 'po 3 s', lines: ['sprawdź:', 'HALF_OPEN'], tone: 'host' }, { code: '200', lines: ['partner', 'wrócił'], tone: 'net' }, { code: 'sprawdź:', lines: ['znowu', 'CLOSED'], tone: 'ok' }],
      note: 'Powrót psuje się równie często jak otwarcie.' }] },
  ],
  '10': [
    { plik: 'trzy', pytania: [1, 2, 3, 55, 56, 57, 65, 66, 67, 97], svg: ['warstwy', {
      title: 'Kiedy wątki wirtualne pomogą?',
      alt: 'Pomiar z laboratorium.',
      rows: [{ name: 'czekanie na partnera', desc: '400 żądań po 1 s', tag: '8,8 → 2,6 s', tone: 'ok' }, { name: 'baza, pula 10', desc: '200 żądań po 0,2 s', tag: '4,3 → 4,3 s', tone: 'no' }],
      note: 'Pomagają w czekaniu, a nie w kolejce do bazy.' }] },
    { plik: 'cpu', pytania: [4, 5, 6, 58, 59, 60, 68, 99, 100], svg: ['warstwy', {
      title: '80 obliczeń na 2 rdzeniach',
      alt: 'Pomiar po rozgrzewce.',
      rows: [{ name: '50 zwykłych wątków', desc: 'przepychają się', tag: '4,3 do 8 s', tone: 'no' }, { name: 'wątki wirtualne', desc: '2 nośniki', tag: '2,5 s', tone: 'ok' }, { name: '2 zwykłe wątki', desc: 'tyle co rdzeni', tag: '2,5 s', tone: 'ok' }],
      note: 'Liczy się liczba wątków, a nie ich rodzaj.' }] },
    { plik: 'limit', pytania: [7, 8, 9, 76, 88], svg: ['warstwy', {
      title: 'Ile wywołań naraz do partnera?',
      alt: 'Ten sam ruch.',
      rows: [{ name: 'dawna pula Tomcata', desc: 'przypadkiem najwyżej 200', tag: 'spokój', tone: 'host' }, { name: 'wirtualne bez limitu', desc: 'ile przyjdzie', tag: '429, 503', tone: 'no' }, { name: 'semafor 50', desc: 'napisane wprost', tag: 'spokój', tone: 'ok' }],
      note: 'Limit zniknął razem z pulą.' }] },
    { plik: 'kolejka', pytania: [10, 11, 12, 83, 84], svg: ['warstwy', {
      title: 'Gdzie stoją klienci?',
      alt: 'Pula 10 połączeń, 50 zapytań na sekundę.',
      rows: [{ name: 'zwykłe wątki', desc: 'przed Tomcatem', tag: 'czekają', tone: 'host' }, { name: 'wirtualne', desc: 'przed pulą do bazy', tag: 'czekają', tone: 'host' }, { name: 'krótkie czekanie', desc: 'szybka odmowa', tag: 'wolne miejsce', tone: 'ok' }],
      note: 'Kolejka się nie skraca, tylko przenosi.' }] },
    { plik: 'pinning', pytania: [13, 14, 15, 69, 70, 71, 72, 73, 74, 85, 86, 98], svg: ['warstwy', {
      title: '100 wątków śpi po 100 ms',
      alt: 'synchronized, 4 nośniki.',
      rows: [{ name: 'JDK 21', desc: 'śpiący trzyma nośnik', tag: '2545 ms', tone: 'no' }, { name: 'JDK 21, ReentrantLock', desc: 'oddaje nośnik', tag: '133 ms', tone: 'ok' }, { name: 'JDK 25', desc: 'oddaje nośnik', tag: '150 ms', tone: 'ok' }],
      note: 'Winnego wskaże jdk.VirtualThreadPinned.' }] },
    { plik: 'tlocal', pytania: [16, 17, 18, 77, 93, 94], svg: ['warstwy', {
      title: 'Bufor 1 MB w ThreadLocal',
      alt: 'Ile pamięci?',
      rows: [{ name: '200 zwykłych wątków', desc: '200 × 1 MB', tag: '200 MB', tone: 'host' }, { name: '5000 wirtualnych', desc: '5000 × 1 MB', tag: '5 GB', tone: 'no' }, { name: 'ScopedValue', desc: 'tylko mały kontekst', tag: 'prawie nic', tone: 'ok' }],
      note: 'Wątek na jedno żądanie nic nie użyje drugi raz.' }] },
    { plik: 'zrzut', pytania: [19, 20, 21, 78], svg: ['warstwy', {
      title: 'Kto pokaże wątki wirtualne?',
      alt: 'Zrzut wątków.',
      rows: [{ name: 'jstack, kill -3', desc: 'tylko zwykłe', tag: 'puste', tone: 'no' }, { name: 'Thread.dump_to_file', desc: 'wszystkie', tag: 'plik JSON', tone: 'ok' }],
      note: 'JSON da się policzyć i pogrupować.' }] },
    { plik: 'alarm', pytania: [22, 23, 24, 89, 90], svg: ['warstwy', {
      title: 'Na co ustawić alarm?',
      alt: 'Po przejściu na wirtualne.',
      rows: [{ name: 'liczba wątków', desc: 'nie ma końca', tag: 'nic nie mówi', tone: 'no' }, { name: 'czekający na pulę', desc: 'połączeń jest 10', tag: 'mówi wszystko', tone: 'ok' }, { name: 'wątków przybywa', desc: 'a ruch ten sam', tag: 'brak limitu', tone: 'host' }],
      note: 'Pilnuj tego, co może się skończyć.' }] },
    { plik: 'poczekalnia', pytania: [25, 26, 27, 79], svg: ['przeplyw', {
      title: '400 klientów w jednej chwili',
      alt: 'accept-count = 100.',
      steps: [{ code: 'SYN', lines: ['400', 'przychodzi'], tone: 'net' }, { code: 'poczekalnia', lines: ['100', 'miejsc'], tone: 'host' }, { code: 'pozostali', lines: ['cisza', 'timeout'], tone: 'no' }, { code: 'accept-count', lines: ['1000', 'wystarczy'], tone: 'ok' }],
      note: 'Sprawdź też net.core.somaxconn.' }] },
    { plik: 'polaczenia', pytania: [28, 29, 30, 81, 82], svg: ['warstwy', {
      title: 'Skąd 2,6 s zamiast 1 s?',
      alt: '400 wywołań partnera naraz.',
      rows: [{ name: 'czekanie na partnera', desc: 'wszyscy razem', tag: '1 s', tone: 'ok' }, { name: '400 nowych połączeń', desc: 'i jeden klient HTTP', tag: 'reszta', tone: 'no' }, { name: 'otwarte połączenia', desc: 'gotowe od razu', tag: 'oszczędność', tone: 'ok' }],
      note: 'Znikło jedno wąskie miejsce, widać następne.' }] },
    { plik: 'pula', pytania: [31, 32, 33, 75], svg: ['warstwy', {
      title: 'Czy robić pulę?',
      alt: 'Koszt wątku.',
      rows: [{ name: 'zwykły wątek', desc: 'drogi', tag: 'pula ma sens', tone: 'net' }, { name: 'wirtualny', desc: 'prawie darmowy', tag: 'nowy na zadanie', tone: 'ok' }],
      note: 'Liczbę ogranicza semafor, a nie pula.' }] },
    { plik: 'nosnik', pytania: [62, 63], svg: ['przeplyw', {
      title: 'Dwa nośniki, tysiące wątków',
      alt: 'Co się dzieje przy czekaniu.',
      steps: [{ code: 'wątek A', lines: ['pracuje', 'na nośniku'], tone: 'net' }, { code: 'wątek A', lines: ['czeka na dane,', 'schodzi'], tone: 'host' }, { code: 'wątek B', lines: ['wchodzi', 'na ten nośnik'], tone: 'ok' }, { code: 'dane są', lines: ['A wraca', 'na dowolny'], tone: 'net' }],
      note: 'Obliczenia nośnika nie oddają.' }] },
    { plik: 'blokuje', pytania: [34, 35, 36, 40, 41, 42], svg: ['warstwy', {
      title: 'Kto nie odda nośnika?',
      alt: 'JDK 25.',
      rows: [{ name: 'czekanie na sieć', desc: 'schodzi', tag: 'oddaje', tone: 'ok' }, { name: 'długie liczenie', desc: 'pracuje', tag: 'trzyma', tone: 'no' }, { name: 'kod w C (JNI)', desc: 'JVM go nie odłoży', tag: 'trzyma', tone: 'no' }],
      note: 'Takie zadania daj osobnym zwykłym wątkom.' }] },
    { plik: 'narasta', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Połączenie na wątek',
      alt: 'Stara biblioteka.',
      rows: [{ name: '200 zwykłych wątków', desc: 'używane w kółko', tag: '200 połączeń', tone: 'host' }, { name: 'wirtualne', desc: 'każdy nowy', tag: 'tysiące', tone: 'no' }],
      note: 'Szukaj nowszej wersji biblioteki.' }] },
    { plik: 'model', pytania: [43, 44, 45, 95, 96], svg: ['warstwy', {
      title: 'Który model wybrać?',
      alt: 'Nowy serwis.',
      rows: [{ name: '5 pytań do API', desc: 'MVC, wątki wirtualne', tag: 'zwykły kod', tone: 'ok' }, { name: 'strumień bez końca', desc: 'WebFlux', tag: 'umie „wolniej”', tone: 'ok' }, { name: '1000 zwykłych wątków', desc: 'działa', tag: 'dużo pamięci', tone: 'host' }],
      note: 'Dla zwykłego I/O zysk jest podobny.' }] },
    { plik: 'fanout', pytania: [46, 47, 48, 91, 92], svg: ['przeplyw', {
      title: 'Jedno z pięciu wywołań padło',
      alt: 'Co z resztą?',
      steps: [{ code: 'ceny', lines: ['błąd', 'po 50 ms'], tone: 'no' }, { code: 'CompletableFuture', lines: ['reszta pracuje', 'na darmo'], tone: 'host' }, { code: 'wspólny zakres', lines: ['reszta', 'anulowana'], tone: 'ok' }, { code: 'polecenia', lines: ['po terminie', 'pusta lista'], tone: 'net' }],
      note: 'Zadania mają zaczynać się i kończyć razem.' }] },
    { plik: 'kontekst', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Gdzie zginął traceId?',
      alt: 'Nowe zadanie, nowy wątek.',
      steps: [{ code: 'żądanie', lines: ['wątek 1', 'traceId = 7'], tone: 'net' }, { code: 'submit()', lines: ['nowy', 'wątek 2'], tone: 'net' }, { code: 'log', lines: ['wątek 2', 'traceId pusty'], tone: 'no' }, { code: 'przeniesiony', lines: ['kontekst', 'traceId = 7'], tone: 'ok' }],
      note: 'Micrometer umie to przenieść sam.' }] },
    { plik: 'async', pytania: [52, 53, 54], svg: ['warstwy', {
      title: '1000 zadań @Async',
      alt: 'Ile rusza naraz?',
      rows: [{ name: 'dawna pula 8', desc: 'reszta w kolejce', tag: '8', tone: 'host' }, { name: 'wirtualne', desc: 'nikt nie czeka', tag: '1000', tone: 'no' }, { name: 'concurrency-limit 20', desc: 'ustawione wprost', tag: '20', tone: 'ok' }],
      note: 'Boot przełącza @Async razem z Tomcatem.' }] },
    { plik: 'little', pytania: [87], svg: ['warstwy', {
      title: 'Ile żądań trwa naraz?',
      alt: '500 na sekundę, każde 0,92 s.',
      rows: [{ name: 'potrzeba', desc: '500 × 0,92', tag: '460', tone: 'net' }, { name: 'Tomcat domyślnie', desc: 'zwykłe wątki', tag: '200', tone: 'no' }, { name: 'wirtualne', desc: 'bez limitu wątków', tag: '460', tone: 'ok' }],
      note: 'Każdy partner dostanie około 150 naraz.' }] },
  ],
  '11': [
    { plik: 'pula', pytania: [1, 2, 3, 67, 68, 69, 70, 80, 81, 82, 98, 99], svg: ['przeplyw', {
      title: 'Pula pełna, a baza nic nie robi',
      alt: 'Kto trzyma połączenia?',
      steps: [{ code: 'BEGIN', lines: ['bierze', 'połączenie'], tone: 'net' }, { code: 'POST /pay', lines: ['8 s czeka', 'na partnera'], tone: 'no' }, { code: 'następny', lines: ['nie ma wolnych', 'błąd po 1 s'], tone: 'no' }, { code: 'poprawka', lines: ['HTTP przed', 'transakcją'], tone: 'ok' }],
      note: 'Ta sama pula 5: było 5 z 10, jest 10 z 10.' }] },
    { plik: 'osiv', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Jak długo trzymasz połączenie?',
      alt: 'open-in-view.',
      rows: [{ name: 'true (domyślnie)', desc: 'aż do końca odpowiedzi', tag: 'długo', tone: 'no' }, { name: 'false', desc: 'tylko transakcja', tag: 'krótko', tone: 'ok' }],
      note: 'Po wyłączeniu wczytaj dane w serwisie.' }] },
    { plik: 'suma', pytania: [7, 8, 9, 85], svg: ['warstwy', {
      title: 'Ile połączeń na instancję?',
      alt: 'max_connections = 200.',
      rows: [{ name: 'dla innych', desc: 'administracja i zapas', tag: '20', tone: 'net' }, { name: 'na 8 instancji', desc: '180 / 8', tag: '22', tone: 'net' }, { name: 'z zapasem na wdrożenie', desc: 'na chwilę jest ich więcej', tag: '16 do 20', tone: 'ok' }],
      note: 'Liczy się suma ze wszystkich podów.' }] },
    { plik: 'cisza', pytania: [10, 11, 12, 74, 86, 95, 96], svg: ['przeplyw', {
      title: 'Błąd przy pierwszym zapytaniu rano',
      alt: 'NLB pamięta 350 s.',
      steps: [{ code: 'wieczór', lines: ['ostatnie', 'zapytanie'], tone: 'net' }, { code: 'po 350 s', lines: ['NLB', 'zapomina'], tone: 'host' }, { code: 'rano', lines: ['zapytanie', 'RST'], tone: 'no' }, { code: 'co 120 s', lines: ['keepalive', 'NLB pamięta'], tone: 'ok' }],
      note: 'Odzywaj się częściej, niż trwa jego cierpliwość.' }] },
    { plik: 'wyciek', pytania: [13, 14, 15, 71], svg: ['warstwy', {
      title: 'leakDetectionThreshold',
      alt: 'Od kiedy działa?',
      rows: [{ name: '1000 ms', desc: 'Hikari ostrzega raz przy starcie', tag: 'wyłączone', tone: 'no' }, { name: '2000 ms', desc: 'najmniej, ile wolno', tag: 'działa', tone: 'ok' }, { name: '5000 ms', desc: 'mniej fałszywych alarmów', tag: 'wygodnie', tone: 'ok' }],
      note: 'Cisza w logach nie znaczy, że wycieku nie ma.' }] },
    { plik: 'limity', pytania: [16, 17, 18, 19, 20, 21, 22, 24, 76, 77, 78, 87, 88], svg: ['warstwy', {
      title: 'Kto przerwał zapytanie?',
      alt: 'pg_sleep(5).',
      rows: [{ name: 'statement_timeout 1 s', desc: 'baza przestaje', tag: 'połączenie dobre', tone: 'ok' }, { name: 'socketTimeout 3 s', desc: 'baza pracuje dalej', tag: 'do wyrzucenia', tone: 'no' }],
      note: 'Baza ma przerywać pierwsza, sterownik na końcu.' }] },
    { plik: 'blokady', pytania: [23], svg: ['warstwy', {
      title: 'Klient poszedł, blokada została',
      alt: 'Gdzie szukać?',
      rows: [{ name: 'pg_locks', desc: 'kto trzyma', tag: 'sesja 101', tone: 'no' }, { name: 'pg_blocking_pids', desc: 'kto na kogo czeka', tag: '102 na 101', tone: 'host' }],
      note: 'Sesja 101 może nie mieć już klienta.' }] },
    { plik: 'tls', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Co daje sslmode?',
      alt: 'Połączenie z bazą.',
      rows: [{ name: 'disable', desc: 'nic', tag: 'widać dane', tone: 'no' }, { name: 'require', desc: 'szyfruje', tag: 'nie wie z kim', tone: 'host' }, { name: 'verify-full', desc: 'szyfruje, wystawca, nazwa', tag: 'pewność', tone: 'ok' }],
      note: 'SCRAM chroni hasło, ale nie dane.' }] },
    { plik: 'pgbouncer', pytania: [28, 29, 30, 31, 32, 33, 79, 93, 94], svg: ['przeplyw', {
      title: 'PgBouncer w trybie transaction',
      alt: 'Dwa połączenia z bazą.',
      steps: [{ code: 'transakcja 1', lines: ['połączenie A', 'SET, S_1'], tone: 'net' }, { code: 'koniec', lines: ['A dostaje', 'ktoś inny'], tone: 'host' }, { code: 'transakcja 2', lines: ['połączenie B', 'nie zna S_1'], tone: 'no' }, { code: 'wyjście', lines: ['ustawienia', 'w roli'], tone: 'ok' }],
      note: 'Nic, co trwa dłużej niż transakcja, nie zostaje.' }] },
    { plik: 'czekanie', pytania: [34, 35, 36, 72], svg: ['warstwy', {
      title: 'Ile czekać na wolne połączenie?',
      alt: 'connectionTimeout.',
      rows: [{ name: '30 s (domyślnie)', desc: 'proxy dawno odpuściło', tag: '504', tone: 'no' }, { name: '1 s', desc: 'jasna odpowiedź', tag: '503 od razu', tone: 'ok' }],
      note: 'Wątek nie stoi wtedy na darmo.' }] },
    { plik: 'token', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Token IAM w puli',
      alt: 'Ważny 15 minut.',
      steps: [{ code: '0:00', lines: ['logowanie', 'działa'], tone: 'ok' }, { code: '0:16', lines: ['stare połączenia', 'działają'], tone: 'ok' }, { code: '0:16', lines: ['nowe, stary token', 'odmowa'], tone: 'no' }, { code: '0:16', lines: ['nowe, świeży token', 'działa'], tone: 'ok' }],
      note: 'Token jest potrzebny tylko przy logowaniu.' }] },
    { plik: 'failover', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Baza zmieniła serwer',
      alt: 'DNS już wskazuje nowy.',
      steps: [{ code: 'połączenia', lines: ['zostały', 'przy starym'], tone: 'no' }, { code: 'JVM', lines: ['chwilę pamięta', 'stary adres'], tone: 'host' }, { code: 'maxLifetime', lines: ['wymienia', 'połączenia'], tone: 'net' }, { code: 'nowe', lines: ['trafiają', 'dobrze'], tone: 'ok' }],
      note: 'targetServerType=primary znajdzie główny serwer.' }] },
    { plik: 'podpis', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kto zajął 60 połączeń?',
      alt: 'application_name.',
      rows: [{ name: 'PostgreSQL JDBC Driver', desc: 'wszyscy tacy sami', tag: 'nie wiadomo', tone: 'no' }, { name: 'order-service', desc: 'ApplicationName w adresie', tag: 'wiadomo', tone: 'ok' }],
      note: 'Jeden dopisek w adresie bazy.' }] },
    { plik: 'rozmiar', pytania: [46, 47, 48, 49, 50, 51, 97], svg: ['warstwy', {
      title: 'Czy większa pula pomoże?',
      alt: 'Transakcja trzyma 8 s.',
      rows: [{ name: 'pula 5', desc: '5 / 8', tag: '0,6 na sekundę', tone: 'no' }, { name: 'pula 50', desc: '50 / 8', tag: '6 na sekundę', tone: 'host' }, { name: 'pula 5, 10 ms', desc: '5 / 0,01', tag: 'do 500', tone: 'ok' }],
      note: 'Skróć trzymanie, a nie powiększaj pulę.' }] },
    { plik: 'status', pytania: [52, 53, 54, 64, 65], svg: ['warstwy', {
      title: 'Litera w ReadyForQuery',
      alt: 'Co się dzieje w sesji?',
      rows: [{ name: 'I', desc: 'nic nie trwa', tag: 'wolna', tone: 'ok' }, { name: 'T', desc: 'transakcja otwarta', tag: 'trwa', tone: 'net' }, { name: 'E', desc: 'był błąd', tag: 'tylko rollback', tone: 'no' }],
      note: 'Zignorowany wyjątek zostawia E.' }] },
    { plik: 'stany', pytania: [55, 56, 57, 91, 100], svg: ['warstwy', {
      title: 'Która sesja jest zła?',
      alt: 'pg_stat_activity.',
      rows: [{ name: 'active', desc: 'pracuje', tag: 'dobrze', tone: 'ok' }, { name: 'idle', desc: 'wolne połączenie', tag: 'dobrze', tone: 'ok' }, { name: 'idle in transaction', desc: 'trzyma i nic nie robi', tag: 'problem', tone: 'no' }],
      note: 'Bezpiecznik zakończy ją za Ciebie.' }] },
    { plik: 'logowanie', pytania: [58, 59, 60, 61, 62, 83, 84], svg: ['przeplyw', {
      title: 'Ile kosztuje nowe połączenie?',
      alt: 'Każdy krok to podróż przez sieć.',
      steps: [{ code: 'TCP', lines: ['połączenie', '1'], tone: 'net' }, { code: 'Startup', lines: ['odpowiedź: 10', '2'], tone: 'net' }, { code: 'dowód hasła 1', lines: ['odpowiedź: 11', '3'], tone: 'host' }, { code: 'dowód hasła 2', lines: ['wchodzisz', '4'], tone: 'ok' }],
      note: 'Po 20 ms każda to 80 ms, dlatego jest pula.' }] },
    { plik: 'jednostki', pytania: [75], svg: ['warstwy', {
      title: 'Co znaczy 30?',
      alt: 'Ten sam plik ustawień.',
      rows: [{ name: 'Hikari', desc: 'milisekundy', tag: '0,03 s', tone: 'no' }, { name: 'pgjdbc', desc: 'sekundy', tag: '30 s', tone: 'ok' }],
      note: '30000 w pgjdbc to ponad osiem godzin.' }] },
    { plik: 'outbox', pytania: [89, 90], svg: ['przeplyw', {
      title: 'Zamówienie i płatność bez luki',
      alt: 'Transakcje krótkie.',
      steps: [{ code: 'jedna transakcja', lines: ['zamówienie', 'i zadanie'], tone: 'net' }, { code: 'awaria', lines: ['zadanie', 'czeka w bazie'], tone: 'host' }, { code: 'po starcie', lines: ['płatność', 'z kluczem'], tone: 'net' }, { code: 'potem', lines: ['stan', 'PAID'], tone: 'ok' }],
      note: 'Zadanie może ruszyć dwa razy, klucz to wyłapie.' }] },
  ],
  '12': [
    { plik: 'truststore', pytania: [1, 2, 3, 4, 5, 6, 83, 84], svg: ['warstwy', {
      title: 'Komu ufa JVM?',
      alt: 'Trzy listy wystawców.',
      rows: [{ name: 'cacerts', desc: 'publiczni', tag: 'API firmy: PKIX', tone: 'host' }, { name: 'trustStore=firma.p12', desc: 'tylko firma', tag: 'internet: PKIX', tone: 'no' }, { name: 'cacerts + firma', desc: 'wszyscy potrzebni', tag: 'działa', tone: 'ok' }],
      note: 'Opcja JVM podmienia listę, a nie dopisuje.' }] },
    { plik: 'trustall', pytania: [7, 8, 9, 71, 82, 89, 90, 98], svg: ['przeplyw', {
      title: 'Jak pozbyć się trust-all?',
      alt: 'Bez zatrzymania integracji.',
      steps: [{ code: 's_client', lines: ['kto jest', 'wystawcą?'], tone: 'net' }, { code: 'dodaj', lines: ['tego', 'wystawcę'], tone: 'net' }, { code: 'usuń', lines: ['puste', 'metody'], tone: 'ok' }, { code: 'test', lines: ['podszywacz', 'odrzucony'], tone: 'ok' }],
      note: 'Sama zmiana kodu zatrzyma integrację.' }] },
    { plik: 'nazwa', pytania: [10, 11, 12, 65, 66, 67, 68, 81, 95, 99], svg: ['warstwy', {
      title: 'other.lab z certyfikatem dla server.lab',
      alt: 'Kto to zauważy?',
      rows: [{ name: 'SSLSocket', desc: 'sprawdza tylko wystawcę', tag: 'połączono', tone: 'no' }, { name: 'SSLSocket + „HTTPS”', desc: 'wystawca i nazwa', tag: 'odrzucono', tone: 'ok' }, { name: 'HttpClient', desc: 'wystawca i nazwa', tag: 'odrzucono', tone: 'ok' }],
      note: 'Prawdziwy dokument, ale na inne nazwisko.' }] },
    { plik: 'netty', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Klient Netty a nazwa serwera',
      alt: 'Ustawienie domyślne.',
      rows: [{ name: '4.1', desc: 'nie sprawdza', tag: 'włącz sam', tone: 'no' }, { name: '4.2', desc: 'sprawdza', tag: 'gotowe', tone: 'ok' }],
      note: 'Sprawdź testem z inną nazwą.' }] },
    { plik: 'sni', pytania: [16, 17, 18, 69, 70, 87, 88], svg: ['przeplyw', {
      title: 'Który certyfikat poda Ingress?',
      alt: 'Nazwa w pierwszej wiadomości.',
      steps: [{ code: 'po nazwie', lines: ['SNI:', 'sklep.pl'], tone: 'ok' }, { code: 'Ingress', lines: ['certyfikat', 'sklep.pl'], tone: 'ok' }, { code: 'po IP', lines: ['SNI:', 'brak'], tone: 'no' }, { code: 'Ingress', lines: ['certyfikat', 'domyślny'], tone: 'no' }],
      note: 'Przy IP ustaw nazwę przez setServerNames.' }] },
    { plik: 'san', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Serwer ma nową nazwę',
      alt: 'Certyfikat jeszcze nie.',
      rows: [{ name: 'SAN: stary.pl', desc: 'łączysz się z nowy.pl', tag: 'odrzucono', tone: 'no' }, { name: 'SAN: stary.pl, nowy.pl', desc: 'na czas zmiany', tag: 'obie działają', tone: 'ok' }],
      note: 'Wystawca jest dobry, nie jego szukaj.' }] },
    { plik: 'mtls', pytania: [22, 23, 24, 25, 26, 27, 73, 74, 80, 86], svg: ['warstwy', {
      title: 'Partner chce Twój certyfikat',
      alt: 'Co mu pokazałeś?',
      rows: [{ name: 'nic', desc: 'brak KeyManagera', tag: 'cert…_required', tone: 'no' }, { name: 'zły cel albo wystawca', desc: 'EKU serverAuth', tag: 'bad_certificate', tone: 'no' }, { name: 'clientAuth, znany CA', desc: 'zgadza się', tag: 'wchodzisz', tone: 'ok' }],
      note: 'TrustManager tu nie pomoże, to Twój dokument.' }] },
    { plik: 'wersje', pytania: [28, 29, 30, 31, 32, 33, 76, 77, 92], svg: ['warstwy', {
      title: 'Czy mają wspólną wersję?',
      alt: 'Klient i serwer.',
      rows: [{ name: '1.2 i 1.3', desc: 'klient do 1.2, serwer od 1.3', tag: 'protocol_version', tone: 'no' }, { name: '1.2, 1.3 i 1.2, 1.3', desc: 'obie znają 1.3', tag: 'TLS 1.3', tone: 'ok' }, { name: '1.0', desc: 'zablokowane w JDK', tag: 'proxy przed nim', tone: 'host' }],
      note: 'Nie schodź poniżej 1.2.' }] },
    { plik: 'rotacja', pytania: [34, 35, 36, 37, 38, 39], svg: ['przeplyw', {
      title: 'Nowy certyfikat na dysku',
      alt: 'Kto go zauważy?',
      steps: [{ code: 'plik', lines: ['nowy', 'na dysku'], tone: 'net' }, { code: 'bez ustawienia', lines: ['stary', 'do restartu'], tone: 'no' }, { code: 'reload-on-update', lines: ['serwer', 'poda nowy'], tone: 'ok' }, { code: 'klient HTTP', lines: ['zbuduj', 'od nowa'], tone: 'host' }],
      note: 'Alarm ustaw 30 dni przed końcem.' }] },
    { plik: 'klucz', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Klucz prywatny w Git',
      alt: 'W tej kolejności.',
      steps: [{ code: 'nowy klucz', lines: ['stary uznaj', 'za znany'], tone: 'no' }, { code: 'odwołaj', lines: ['stary', 'certyfikat'], tone: 'no' }, { code: 'sejf', lines: ['Vault albo', 'menedżer'], tone: 'ok' }, { code: 'skan', lines: ['przy każdej', 'zmianie'], tone: 'ok' }],
      note: 'Usunięcie pliku zostawia go w historii.' }] },
    { plik: 'globalnie', pytania: [43, 44, 45, 46, 47, 48], svg: ['warstwy', {
      title: 'Jak szeroko działa ustawienie?',
      alt: 'Jedna JVM.',
      rows: [{ name: 'setDefault…Verifier', desc: 'każde HttpsURLConnection', tag: 'cała JVM', tone: 'no' }, { name: 'javax.net.debug', desc: 'każde połączenie', tag: 'cała JVM', tone: 'no' }, { name: 'ustawienie klienta', desc: 'jeden klient', tag: 'tylko on', tone: 'ok' }],
      note: 'Skróty z testów trafiają tak na produkcję.' }] },
    { plik: 'ldaps', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kto sprawdza nazwę przy LDAPS?',
      alt: 'Java.',
      rows: [{ name: 'wbudowany klient LDAP', desc: 'sam, od 2018 roku', tag: 'tak', tone: 'ok' }, { name: 'własne gniazdo', desc: 'dopiero z „LDAPS”', tag: 'nie', tone: 'no' }],
      note: 'Sprawdź, łącząc się po innej nazwie.' }] },
    { plik: 'silnik', pytania: [52, 53, 54, 78, 94], svg: ['przeplyw', {
      title: 'Co musisz obsłużyć w SSLEngine?',
      alt: 'Każdy krok ma pułapkę.',
      steps: [{ code: 'unwrap', lines: ['bajty z sieci', 'połowa rekordu'], tone: 'net' }, { code: 'UNDERFLOW', lines: ['doczytaj', 'i powtórz'], tone: 'host' }, { code: 'OVERFLOW', lines: ['większy bufor', 'i powtórz'], tone: 'host' }, { code: 'pominięte', lines: ['dane', 'giną'], tone: 'no' }],
      note: 'Netty SslHandler robi to za Ciebie.' }] },
    { plik: 'ip', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Łączysz się z 10.0.0.7',
      alt: 'Co jest w certyfikacie?',
      rows: [{ name: 'DNS:server.lab', desc: 'adresu nie ma', tag: 'odrzucono', tone: 'no' }, { name: 'IP:10.0.0.7', desc: 'adres pasuje', tag: 'działa', tone: 'ok' }],
      note: 'Łatwiej łączyć się po nazwie.' }] },
    { plik: 'inspekcja', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Dlaczego każda strona ma jednego wystawcę?',
      alt: 'Proxy z inspekcją.',
      steps: [{ code: 'aplikacja', lines: ['rozmawia', 'z proxy'], tone: 'net' }, { code: 'proxy', lines: ['własny', 'certyfikat'], tone: 'host' }, { code: 'proxy', lines: ['otwiera drugie', 'połączenie'], tone: 'host' }, { code: 'serwer', lines: ['widzi', 'proxy'], tone: 'net' }],
      note: 'mTLS puść bokiem, proxy nie ma klucza.' }] },
    { plik: 'menedzery', pytania: [61, 62, 63, 64, 72], svg: ['warstwy', {
      title: 'Dwa menedżery w SSLContext',
      alt: 'Łatwo je pomylić.',
      rows: [{ name: 'KeyManager', desc: 'mój certyfikat i klucz', tag: 'kim jestem', tone: 'net' }, { name: 'TrustManager', desc: 'lista wystawców', tag: 'komu ufam', tone: 'ok' }],
      note: 'null znaczy: weź domyślne.' }] },
    { plik: 'tozsamosc', pytania: [75, 85], svg: ['warstwy', {
      title: 'Skąd wiesz, kto dzwoni?',
      alt: 'order-service.',
      rows: [{ name: 'nagłówek X-User', desc: 'wpisze każdy', tag: 'nie wierz', tone: 'no' }, { name: 'adres IP', desc: 'zmienia się', tag: 'nie wierz', tone: 'no' }, { name: 'certyfikat', desc: 'trzeba mieć klucz', tag: 'getPeerPrincipal', tone: 'ok' }],
      note: 'Rolę przypisz do nazwy z certyfikatu.' }] },
    { plik: 'rtt', pytania: [91], svg: ['warstwy', {
      title: 'Ile podróży przed danymi?',
      alt: 'Nowe połączenie, bez TCP.',
      rows: [{ name: 'TLS 1.2', desc: 'najpierw uzgodnij, potem klucz', tag: '2', tone: 'host' }, { name: 'TLS 1.3', desc: 'klucz od razu w pierwszej', tag: '1', tone: 'ok' }],
      note: 'Przy 100 ms to o 100 ms szybciej.' }] },
    { plik: 'modele', pytania: [93], svg: ['warstwy', {
      title: 'TLS dla wielu połączeń',
      alt: 'Ile pracy?',
      rows: [{ name: 'ręczny SSLEngine', desc: 'wszystkie stany sam', tag: 'tygodnie', tone: 'no' }, { name: 'Netty SslHandler', desc: 'gotowe', tag: 'znajomość Netty', tone: 'ok' }, { name: 'wątki wirtualne', desc: 'zwykły SSLServerSocket', tag: 'najprościej', tone: 'ok' }],
      note: 'Czekający wątek wirtualny prawie nie kosztuje.' }] },
    { plik: 'lancuch', pytania: [97, 100], svg: ['przeplyw', {
      title: 'Brakujące ogniwo',
      alt: 'Java nie szuka go sama.',
      steps: [{ code: 'serwer', lines: ['wysyła tylko', 'swój'], tone: 'no' }, { code: 'pośredni', lines: ['brak', 'w łańcuchu'], tone: 'no' }, { code: 'główny CA', lines: ['znany', 'Javie'], tone: 'ok' }, { code: 'napraw', lines: ['serwer wysyła', 'pełny łańcuch'], tone: 'ok' }],
      note: 'Przeglądarka często znajdzie je i ukryje błąd.' }] },
    { plik: 'testy', pytania: [96], svg: ['warstwy', {
      title: 'Trzy testy, które muszą odrzucić',
      alt: 'Serwer z laboratorium.',
      rows: [{ name: 'nieznany CA', desc: 'łapie trust-all', tag: 'odrzuć', tone: 'ok' }, { name: 'inna nazwa', desc: 'łapie brak „HTTPS”', tag: 'odrzuć', tone: 'ok' }, { name: 'po terminie', desc: 'łapie brak dat', tag: 'odrzuć', tone: 'ok' }],
      note: 'Poprawny serwer niczego nie wykryje.' }] },
  ],
  '13': [
    { plik: 'kaskada', pytania: [1, 2, 3, 81, 82], svg: ['przeplyw', {
      title: 'Dlaczego nie działa nawet /ping?',
      alt: 'C zwalnia do 3 s.',
      steps: [{ code: 'C', lines: ['odpowiada', 'po 3 s'], tone: 'no' }, { code: 'B', lines: ['20 wątków', 'czeka'], tone: 'no' }, { code: 'A', lines: ['20 wątków', 'po 0,5 s'], tone: 'no' }, { code: '/ping', lines: ['brak wątku', 'stoi'], tone: 'no' }],
      note: '40 żądań × 6 s to 240 wątków, a jest 20.' }] },
    { plik: 'mnozenie', pytania: [4, 5, 6, 28, 29, 30, 65, 83, 84, 73], svg: ['przeplyw', {
      title: 'Jedno żądanie, ile trafi do C?',
      alt: 'Trzy próby w A i w B.',
      steps: [{ code: 'klient', lines: ['1', 'żądanie'], tone: 'net' }, { code: 'A', lines: ['3 próby', '3'], tone: 'host' }, { code: 'B', lines: ['razy 3', '9'], tone: 'no' }, { code: 'próby tylko w A', lines: ['limit 10%', 'najwyżej 1,1'], tone: 'ok' }],
      note: 'Zmierzono 5,4, bo zabrakło wątków.' }] },
    { plik: 'czasy', pytania: [7, 8, 9, 60, 64, 70, 99, 100], svg: ['warstwy', {
      title: 'Kto czeka krócej, niż trwa praca?',
      alt: 'Każdy musi czekać dłużej od następnego.',
      rows: [{ name: 'klient 5 s, A do 6 s', desc: 'A kończy po odejściu klienta', tag: 'źle', tone: 'no' }, { name: 'A 2 s, B do 6 s', desc: 'B kończy po odejściu A', tag: 'źle', tone: 'no' }, { name: 'klient 5 s, A 1 s', desc: 'reszta dla B i C', tag: 'dobrze', tone: 'ok' }],
      note: 'Licz próby razy timeout.' }] },
    { plik: 'budzet', pytania: [10, 11, 12, 43, 44, 45, 71, 72, 85, 86, 94], svg: ['przeplyw', {
      title: 'Ile czasu dostaje każda warstwa?',
      alt: 'Budżet 1000 ms.',
      steps: [{ code: 'A', lines: ['1000 ms', 'kończy w 981'], tone: 'net' }, { code: 'B', lines: ['resztę', 'kończy w 968'], tone: 'net' }, { code: 'C', lines: ['resztę', 'kończy w 960'], tone: 'net' }, { code: 'C', lines: ['czas minął', '504'], tone: 'ok' }],
      note: 'Bez tego C pracuje 3 s dla nikogo.' }] },
    { plik: 'span', pytania: [13, 14, 15, 78, 97, 98], svg: ['warstwy', {
      title: 'Gdzie zniknęły 2 sekundy?',
      alt: 'To samo żądanie z dwóch stron.',
      rows: [{ name: 'widzi A', desc: 'czekanie i praca', tag: '2000 ms', tone: 'no' }, { name: 'widzi B', desc: 'tylko praca', tag: '56 ms', tone: 'ok' }, { name: 'różnica', desc: 'kolejka do wątków', tag: '1944 ms', tone: 'host' }],
      note: 'Mierz zawsze po obu stronach.' }] },
    { plik: 'ogon', pytania: [16, 17, 18, 79, 95, 96], svg: ['przeplyw', {
      title: 'C już działa, a klient czeka',
      alt: 'p99 po naprawie.',
      steps: [{ code: 's20', lines: ['C', 'naprawione'], tone: 'ok' }, { code: 's20', lines: ['p99', '3070 ms'], tone: 'no' }, { code: 's22', lines: ['p99', '1503 ms'], tone: 'host' }, { code: 's24', lines: ['p99', '67 ms'], tone: 'ok' }],
      note: 'Kolejka musi się opróżnić.' }] },
    { plik: 'watki', pytania: [19, 20, 21, 63], svg: ['warstwy', {
      title: 'Czy więcej wątków pomoże?',
      alt: '40 żądań/s, czekanie 6 s.',
      rows: [{ name: '20 wątków', desc: 'pełne po 0,5 s', tag: 'kaskada', tone: 'no' }, { name: '200 wątków', desc: 'pełne po 5 s', tag: 'kaskada', tone: 'no' }, { name: 'czekanie 1 s, gródź 10', desc: 'A zajmuje najwyżej 10', tag: 'działa', tone: 'ok' }],
      note: 'Skróć czekanie, nie wydłużaj kolejki.' }] },
    { plik: 'skalowanie', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Dołożyć kopie A?',
      alt: 'Trzy wykresy obok siebie.',
      rows: [{ name: 'CPU w A', desc: 'prawie nic', tag: 'niskie', tone: 'ok' }, { name: 'wątki w A', desc: 'wszystkie czekają', tag: '20/20', tone: 'no' }, { name: 'ruch na C', desc: 'rośnie z każdą kopią', tag: 'za duży', tone: 'no' }],
      note: 'Kopie A dokładają pytań do C.' }] },
    { plik: 'sonda', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'O co ma pytać sonda?',
      alt: 'C leży, A jest zdrowe.',
      rows: [{ name: 'liveness pyta C', desc: 'A dostaje restart', tag: 'gorzej', tone: 'no' }, { name: 'liveness: tylko proces', desc: 'A zostaje', tag: 'dobrze', tone: 'ok' }],
      note: 'Restart A nie naprawi C.' }] },
    { plik: 'jitter', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kiedy wracają klienci?',
      alt: 'Ta sama awaria.',
      rows: [{ name: 'stała przerwa', desc: 'wszyscy w tej samej chwili', tag: 'fala', tone: 'no' }, { name: 'losowa od zera', desc: 'każdy kiedy indziej', tag: 'równo', tone: 'ok' }],
      note: 'Dłuższa stała przerwa tylko przesunie falę.' }] },
    { plik: 'wolne', pytania: [34, 35, 36, 76], svg: ['warstwy', {
      title: 'C odpowiada po 1,9 s',
      alt: 'Limit 2 s.',
      rows: [{ name: 'obwód liczy błędy', desc: 'błędów zero', tag: 'zamknięty', tone: 'no' }, { name: 'wolne od 400 ms', desc: 'wszystkie wolne', tag: 'otwiera się', tone: 'ok' }],
      note: 'Granica musi leżeć poniżej limitu.' }] },
    { plik: 'powrot', pytania: [37, 38, 39, 89, 90], svg: ['przeplyw', {
      title: 'Życie obwodu w laboratorium',
      alt: 'Okno 20, minimum 10.',
      steps: [{ code: '10 wolnych', lines: ['i dopiero', 'OPEN'], tone: 'no' }, { code: '2 s', lines: ['503', 'od razu'], tone: 'host' }, { code: '3 próby', lines: ['na C', 'HALF_OPEN'], tone: 'net' }, { code: 'udane', lines: ['znowu', 'CLOSED'], tone: 'ok' }],
      note: 'Przejście musi zrobić się samo.' }] },
    { plik: 'grodz', pytania: [40, 41, 42, 75, 91, 92], svg: ['warstwy', {
      title: 'Gródź na 10 miejsc',
      alt: 'Przychodzi 40 na sekundę, każde trwa 1 s.',
      rows: [{ name: 'przechodzi', desc: '10 miejsc', tag: '10 na sekundę', tone: 'net' }, { name: 'czekanie 5 s', desc: 'czekający trzymają wątki', tag: '20/20', tone: 'no' }, { name: 'bez czekania', desc: '30 odmów na sekundę', tag: '10/20', tone: 'ok' }],
      note: 'Czekanie na miejsce też zajmuje wątek.' }] },
    { plik: 'zegary', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Jak przekazać termin?',
      alt: 'Zegar B spieszy się o 2 s.',
      rows: [{ name: '„do 12:00:01”', desc: 'u B już minęło', tag: 'rezygnuje', tone: 'no' }, { name: '„zostało 800 ms”', desc: 'znaczy to samo wszędzie', tag: 'działa', tone: 'ok' }],
      note: 'Tak samo robi grpc-timeout.' }] },
    { plik: 'petla', pytania: [49, 50, 51, 61, 80], svg: ['warstwy', {
      title: 'Co robi test, gdy system zwalnia?',
      alt: 'Odpowiedź po 3 s zamiast 50 ms.',
      rows: [{ name: '20 użytkowników', desc: 'czekają, więc wysyłają mniej', tag: '7 na sekundę', tone: 'no' }, { name: 'stałe tempo', desc: 'wysyła dalej', tag: '40 na sekundę', tone: 'ok' }],
      note: 'Prawdziwi klienci nie zwalniają razem z Tobą.' }] },
    { plik: 'slad', pytania: [52, 53, 54, 77], svg: ['przeplyw', {
      title: 'Gdzie urywa się ślad?',
      alt: 'Nagłówek traceparent.',
      steps: [{ code: 'A', lines: ['ślad', '8e60'], tone: 'net' }, { code: 'własny klient', lines: ['bez', 'nagłówka'], tone: 'no' }, { code: 'B', lines: ['nowy ślad', 'fad5'], tone: 'no' }, { code: 'Builder Springa', lines: ['B dalej', '8e60'], tone: 'ok' }],
      note: 'Wstrzyknij builder, nie twórz własnego.' }] },
    { plik: 'zapas', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Czego potrzebuje plan awaryjny?',
      alt: 'C leży.',
      rows: [{ name: 'inny adres w C', desc: 'to samo C', tag: 'też leży', tone: 'no' }, { name: 'ostatnia wartość', desc: 'własna pamięć', tag: 'działa', tone: 'ok' }],
      note: 'Narysuj strzałki i poszukaj tej do C.' }] },
    { plik: 'spoznione', pytania: [58, 59], svg: ['przeplyw', {
      title: 'W logu 200, u klienta błąd',
      alt: 'Oba zapisy są prawdziwe.',
      steps: [{ code: '0 s', lines: ['klient', 'pyta A'], tone: 'net' }, { code: '5 s', lines: ['klient', 'rezygnuje'], tone: 'no' }, { code: '5,6 s', lines: ['A', 'kończy: 200'], tone: 'host' }, { code: 'odbiorcy', lines: ['już', 'nie ma'], tone: 'no' }],
      note: 'Log mówi, co wysłano, a nie co dotarło.' }] },
    { plik: 'wyniki', pytania: [62, 66, 67, 68, 69, 93], svg: ['warstwy', {
      title: 'Ta sama awaria, dwa kody',
      alt: 'C wolne przez 12 s.',
      rows: [{ name: 'szczyt wywołań C', desc: '216 na sekundę', tag: 'teraz 42', tone: 'ok' }, { name: 'praca C dla nikogo', desc: '120 razy po 3 s', tag: 'teraz 0', tone: 'ok' }, { name: 'udane odpowiedzi', desc: '0 z 320', tag: 'teraz też 0', tone: 'host' }],
      note: 'Odporność ogranicza szkody, a C nie przyspieszy.' }] },
    { plik: 'zetony', pytania: [74, 87, 88], svg: ['warstwy', {
      title: 'Budżet ponowień 10%',
      alt: '40 żądań na sekundę.',
      rows: [{ name: 'przybywa', desc: '40 × 0,1', tag: '4 na sekundę', tone: 'net' }, { name: 'zapas', desc: 'tylko raz', tag: '5', tone: 'net' }, { name: 'razem', desc: '44 zamiast 40', tag: '1,1 raza', tone: 'ok' }],
      note: 'Bez budżetu ruch mógłby się podwoić.' }] },
  ],
};
