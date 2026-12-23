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
};
