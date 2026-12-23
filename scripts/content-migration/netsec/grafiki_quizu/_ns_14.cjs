module.exports = {
  '01': [
    { plik: 'wersje', pytania: [1, 2, 3, 63, 64, 93, 99], svg: ['warstwy', {
      title: 'Co widzi podsłuchujący?',
      alt: 'Jeden odczyt SNMP.',
      rows: [{ name: 'v2c, hasło', desc: 'labPubl1c', tag: 'widać', tone: 'no' }, { name: 'v2c, odpowiedź', desc: 'Szafa A, oddzial Lodz', tag: 'widać', tone: 'no' }, { name: 'v3, nazwa', desc: 'opsmon', tag: 'widać', tone: 'host' }, { name: 'v3, reszta', desc: 'hasło i odpowiedź', tag: 'ukryte', tone: 'ok' }],
      note: 'v3 w trybie authPriv.' }] },
    { plik: 'cisza', pytania: [4, 5, 6, 7, 8, 9, 79], svg: ['warstwy', {
      title: 'Cisza czy błąd?',
      alt: 'Agent dostał złe hasło.',
      rows: [{ name: 'v2c', desc: 'jak zapora albo awaria', tag: 'cisza', tone: 'no' }, { name: 'v3', desc: 'agent liczy takie próby', tag: 'jasny błąd', tone: 'ok' }],
      note: 'Przy ciszy porównaj adres i community.' }] },
    { plik: 'procent', pytania: [10, 11, 12, 78, 83, 84], svg: ['warstwy', {
      title: 'Ile zajęte jest łącze?',
      alt: 'Płynie 17,8 Mb/s.',
      rows: [{ name: 'do prędkości portu', desc: '10 000 Mb/s', tag: '0,18%', tone: 'no' }, { name: 'do umowy', desc: '25 Mb/s', tag: '71%', tone: 'ok' }],
      note: 'Port nie wie, ile kupiliście.' }] },
    { plik: 'licznik', pytania: [13, 14, 15, 66, 67, 85, 86], svg: ['warstwy', {
      title: 'Kiedy licznik się przekręci?',
      alt: '32 bity, pełne łącze.',
      rows: [{ name: '100 Mb/s', desc: 'prawie 6 minut', tag: '344 s', tone: 'host' }, { name: '1 Gb/s', desc: 'kilka razy między odczytami', tag: '34,4 s', tone: 'no' }, { name: '10 Gb/s', desc: 'setki razy', tag: '3,4 s', tone: 'no' }, { name: '64 bity', desc: 'nawet przy 10 Gb/s', tag: 'setki lat', tone: 'ok' }],
      note: 'Odczyt co 5 minut to 300 s. Szukaj HC w nazwie.' }] },
    { plik: 'restart', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Skąd ujemny ruch?',
      alt: 'Przełącznik się zrestartował.',
      steps: [{ code: 'przed', lines: ['licznik', '9 000 000'], tone: 'net' }, { code: 'restart', lines: ['zaczyna', 'od zera'], tone: 'host' }, { code: 'po', lines: ['licznik', '2 000'], tone: 'net' }, { code: 'różnica', lines: ['wynik', 'bez sensu'], tone: 'no' }],
      note: 'sysUpTime zmalał, więc wyrzuć tę próbkę.' }] },
    { plik: 'trap', pytania: [19, 20, 21, 61, 62], svg: ['warstwy', {
      title: 'Kto powie, że łącze padło?',
      alt: 'Pakiet może zginąć.',
      rows: [{ name: 'trap', desc: 'wysłany raz, port 162', tag: 'zginął i cisza', tone: 'no' }, { name: 'INFORM', desc: 'czeka na potwierdzenie', tag: 'ponowi', tone: 'ok' }, { name: 'odpytywanie', desc: 'co minutę, port 161', tag: 'i tak zauważy', tone: 'ok' }],
      note: 'Brak trapu to nie dowód, że jest dobrze.' }] },
    { plik: 'zegar', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Co było pierwsze?',
      alt: 'Zegar routera B spieszy się o 7 minut.',
      rows: [{ name: 'router A', desc: 'łącze padło', tag: '10:05', tone: 'net' }, { name: 'router B, zapis', desc: 'zmiana konfiguracji', tag: '10:10', tone: 'no' }, { name: 'router B, naprawdę', desc: 'to było wcześniej', tag: '10:03', tone: 'ok' }],
      note: 'Bez NTP kolejność w logach kłamie.' }] },
    { plik: 'waga', pytania: [25, 26, 27, 68, 69, 82], svg: ['warstwy', {
      title: 'Co przejdzie przez próg warning?',
      alt: 'Mniejsza liczba oznacza gorzej.',
      rows: [{ name: '2 crit', desc: 'łącze padło', tag: 'przejdzie', tone: 'ok' }, { name: '4 warning', desc: 'nieudane logowanie', tag: 'przejdzie', tone: 'ok' }, { name: '5 notice', desc: 'ktoś zmienił konfigurację', tag: 'odpadnie', tone: 'no' }, { name: '7 debug', desc: 'drobiazgi', tag: 'odpadnie', tone: 'no' }],
      note: 'Próg 4 wpuszcza od 0 do 4.' }] },
    { plik: 'transport', pytania: [28, 29, 30, 58, 59, 60, 72], svg: ['warstwy', {
      title: 'Kolektor nie działa przez 5 minut',
      alt: 'Co z logami?',
      rows: [{ name: 'UDP 514', desc: 'nikt nie zauważy', tag: 'przepadły', tone: 'no' }, { name: 'TCP bez kolejki', desc: 'bufor szybko się kończy', tag: 'część zginie', tone: 'host' }, { name: 'TLS 6514 z kolejką', desc: 'czekają na dysku', tag: 'dojdą później', tone: 'ok' }],
      note: 'Podczas awarii logi są najbardziej potrzebne.' }] },
    { plik: 'kto', pytania: [31, 32, 33, 75, 76, 87, 88], svg: ['warstwy', {
      title: 'Kto wysłał najwięcej?',
      alt: 'Pobieranie pliku 40 MB.',
      rows: [{ name: 'serwer', desc: 'wysyła plik', tag: '40,27 MB', tone: 'net' }, { name: 'klient', desc: 'tylko potwierdza odbiór', tag: '0,17 MB', tone: 'host' }],
      note: 'Zaczął klient, choć wysłał mniej.' }] },
    { plik: 'skan', pytania: [34, 35, 36, 77, 89, 90], svg: ['warstwy', {
      title: 'Jedna stacja, 101 portów',
      alt: 'Po jednym pakiecie.',
      rows: [{ name: '10.0.1.2 → port 20', desc: 'SYN', tag: 'odmowa', tone: 'no' }, { name: '10.0.1.2 → port 21', desc: 'SYN', tag: 'odmowa', tone: 'no' }, { name: '… → port 120', desc: 'SYN', tag: 'odmowa', tone: 'no' }],
      note: 'Licz różne porty, bo bajtów prawie nie ma.' }] },
    { plik: 'nietypowe', pytania: [37, 38, 39, 40, 41, 42, 80], svg: ['warstwy', {
      title: 'Co tu nie pasuje?',
      alt: 'Porównaj ze zwykłym dniem.',
      rows: [{ name: '30 GB w nocy', desc: 'do nieznanego adresu', tag: 'wyciek?', tone: 'no' }, { name: 'co 60 s po 2 KB', desc: 'zawsze ten sam adres', tag: 'program C2?', tone: 'no' }, { name: '30 GB co noc', desc: 'do serwera kopii', tag: 'kopia', tone: 'ok' }],
      note: 'Bez historii nie odróżnisz ich od siebie.' }] },
    { plik: 'probki', pytania: [43, 44, 45, 74, 95, 96], svg: ['warstwy', {
      title: 'Co zobaczy sFlow 1:1000?',
      alt: 'Bierze co tysięczny pakiet.',
      rows: [{ name: 'duży plik', desc: '6099 pakietów', tag: '6 próbek', tone: 'ok' }, { name: 'skan', desc: '202 pakiety', tag: 'raczej zero', tone: 'no' }],
      note: 'Do małych rzeczy licz wszystkie pakiety.' }] },
    { plik: 'icmp', pytania: [46, 47, 48, 91, 92], svg: ['przeplyw', {
      title: 'Skąd ICMP 3.3?',
      alt: 'Klient nie poczekał.',
      steps: [{ code: 'klient', lines: ['pyta', 'z portu 41000'], tone: 'net' }, { code: 'klient', lines: ['zamyka', 'port'], tone: 'no' }, { code: 'serwer', lines: ['odpowiada', 'na 41000'], tone: 'ok' }, { code: 'klient', lines: ['odsyła', 'ICMP 3.3'], tone: 'no' }],
      note: 'Każde pytanie to nowy port i nowy przepływ.' }] },
    { plik: 'dysk', pytania: [49, 50, 51, 97, 98], svg: ['warstwy', {
      title: 'Ile miejsca na 90 dni?',
      alt: '5000 przepływów/s po 60 B.',
      rows: [{ name: 'sekunda', desc: '5000 × 60', tag: '300 kB', tone: 'net' }, { name: 'doba', desc: 'razy 86 400', tag: '26 GB', tone: 'host' }, { name: '90 dni', desc: 'razy 90', tag: '2,33 TB', tone: 'no' }],
      note: 'Starsze dane trzymaj w skrócie.' }] },
    { plik: 'eksport', pytania: [52, 53, 54, 73], svg: ['warstwy', {
      title: 'Czy widać IPv6?',
      alt: 'Zależy od wersji eksportu.',
      rows: [{ name: 'NetFlow v5', desc: 'sztywny formularz', tag: 'nie', tone: 'no' }, { name: 'NetFlow v9', desc: 'sam opisuje pola', tag: 'tak', tone: 'ok' }, { name: 'IPFIX', desc: 'standard oparty na v9', tag: 'tak', tone: 'ok' }],
      note: 'Kolektor nie pokaże tego, czego nie dostał.' }] },
    { plik: 'pri', pytania: [70, 71, 81], svg: ['warstwy', {
      title: 'Jak rozebrać <186>?',
      alt: 'Obiekt razy 8 plus ważność.',
      rows: [{ name: '186 : 8', desc: '23', tag: 'local7', tone: 'net' }, { name: 'reszta', desc: '2', tag: 'crit', tone: 'no' }, { name: 'local0.err', desc: '16 × 8 + 3', tag: '131', tone: 'ok' }],
      note: 'Reszta z dzielenia to zawsze ważność.' }] },
    { plik: 'prawa', pytania: [55, 56, 57, 94], svg: ['warstwy', {
      title: 'Co wolno monitoringowi?',
      alt: 'Trzy ograniczenia.',
      rows: [{ name: 'tylko odczyt', desc: 'bez rw w konfiguracji', tag: 'nic nie zmieni', tone: 'ok' }, { name: 'view', desc: 'wybrane gałęzie', tag: 'nie czyta reszty', tone: 'ok' }, { name: 'ACL', desc: 'jeden adres źródłowy', tag: 'obcy nie zapyta', tone: 'ok' }],
      note: 'Zmiany robi człowiek z własnym kontem.' }] },
  ],
  '02': [
    { plik: 'ping', pytania: [1, 2, 3, 61, 71, 81], svg: ['warstwy', {
      title: 'Proces HTTP nie działa',
      alt: 'Co pokazują sondy?',
      rows: [{ name: 'ICMP', desc: 'odpowiada system', tag: '100%', tone: 'host' }, { name: 'TCP', desc: 'port zamknięty', tag: '0%', tone: 'no' }, { name: 'HTTP', desc: 'nikt nie odpowiada', tag: '7,7%', tone: 'no' }],
      note: '7,7% to sonda z samego początku awarii.' }] },
    { plik: 'for', pytania: [4, 5, 6, 64, 89, 90], svg: ['przeplyw', {
      title: 'Kiedy alert ma zadzwonić?',
      alt: 'for: 6s, sonda co 2 s.',
      steps: [{ code: '1 porażka', lines: ['czeka', 'pending'], tone: 'host' }, { code: 'zaraz OK', lines: ['wraca', 'do zera'], tone: 'ok' }, { code: '3 porażki', lines: ['trwa ponad', '6 sekund'], tone: 'no' }, { code: 'firing', lines: ['budzi', 'dyżurnego'], tone: 'no' }],
      note: 'Bez for zadzwoniłby 3 razy za nic.' }] },
    { plik: 'okno', pytania: [7, 8, 9, 79, 91], svg: ['przeplyw', {
      title: 'Dlaczego za późno?',
      alt: 'Okno 30 s i for 6 s.',
      steps: [{ code: '30 s', lines: ['transfer', 'rusza'], tone: 'net' }, { code: '58 s', lines: ['średnia', 'ponad 80%'], tone: 'host' }, { code: '63,5 s', lines: ['transfer', 'się kończy'], tone: 'ok' }, { code: '64 s', lines: ['alert', 'dzwoni'], tone: 'no' }],
      note: 'Do krótkich szczytów krótsze okno.' }] },
    { plik: 'opoznienie', pytania: [10, 11, 12, 73, 82], svg: ['warstwy', {
      title: 'Pełne łącze, zero strat',
      alt: 'Ping w laboratorium.',
      rows: [{ name: 'puste łącze', desc: 'nic nie czeka', tag: '0,6 ms', tone: 'ok' }, { name: 'pełne łącze', desc: 'pakiety stoją w kolejce', tag: '40,6 ms', tone: 'no' }],
      note: 'Wykres strat w obu przypadkach pokaże zero.' }] },
    { plik: 'liczniki', pytania: [13, 14, 15, 16, 17, 18, 62, 63, 94], svg: ['warstwy', {
      title: 'Dwa liczniki, dwa kłopoty',
      alt: 'Co sprawdzić?',
      rows: [{ name: 'ifInErrors', desc: 'pakiet przyszedł zepsuty', tag: 'kabel, SFP', tone: 'no' }, { name: 'ifOutDiscards', desc: 'zdrowy, ale brak miejsca', tag: 'kolejka, QoS', tone: 'host' }],
      note: 'Restart tylko wyzeruje oba.' }] },
    { plik: 'cisza', pytania: [19, 20, 21, 75], svg: ['warstwy', {
      title: 'Exporter padł',
      alt: 'Kto to zauważy?',
      rows: [{ name: 'zwykła reguła', desc: 'brak danych to nie alarm', tag: 'cisza', tone: 'no' }, { name: 'up == 0', desc: 'nie da się odpytać', tag: 'alert', tone: 'ok' }, { name: 'absent()', desc: 'serii w ogóle nie ma', tag: 'alert', tone: 'ok' }],
      note: 'Cisza w monitoringu to nie spokój.' }] },
    { plik: 'burza', pytania: [22, 23, 24, 65, 97, 98], svg: ['warstwy', {
      title: 'Padł router oddziału',
      alt: 'Ile wiadomości dostanie dyżurny?',
      rows: [{ name: 'bez ustawień', desc: 'router, 20 hostów, 3 usługi', tag: '24', tone: 'no' }, { name: 'grupowanie', desc: 'sklejone w paczki', tag: 'kilka', tone: 'host' }, { name: 'inhibicja', desc: 'tylko przyczyna', tag: '1', tone: 'ok' }],
      note: 'equal: [site], żeby nie uciszyć innych oddziałów.' }] },
    { plik: 'koniec', pytania: [25, 26, 27, 77], svg: ['warstwy', {
      title: 'Usługa wróciła o 14:20',
      alt: 'Co wie zespół?',
      rows: [{ name: 'bez send_resolved', desc: 'szuka dalej', tag: 'traci czas', tone: 'no' }, { name: 'z send_resolved', desc: '„trwało 12 minut”', tag: 'wraca do pracy', tone: 'ok' }],
      note: 'Sprawdź to ustawienie w odbiorniku.' }] },
    { plik: 'lancuch', pytania: [28, 29, 30, 76, 95], svg: ['warstwy', {
      title: 'Ile można obiecać?',
      alt: 'Wszystko po kolei musi działać.',
      rows: [{ name: 'łącze', desc: '99,9%', tag: '99,90%', tone: 'net' }, { name: 'i router', desc: '× 99,95%', tag: '99,85%', tone: 'host' }, { name: 'i zapora', desc: '× 99,95%', tag: '99,80%', tone: 'host' }, { name: 'i serwer', desc: '× 99,9%', tag: '99,70%', tone: 'no' }],
      note: 'Całość jest słabsza niż najsłabsza część.' }] },
    { plik: 'budzet', pytania: [66, 83, 84], svg: ['warstwy', {
      title: 'Ile wolno nie działać?',
      alt: 'W ciągu 30 dni.',
      rows: [{ name: '99%', desc: 'ponad 7 godzin', tag: '432 min', tone: 'net' }, { name: '99,9%', desc: 'trochę ponad pół godziny', tag: '43,2 min', tone: 'net' }, { name: '99,95%', desc: 'połowa tego', tag: '21,6 min', tone: 'host' }, { name: '99,99%', desc: 'nikt nie zdąży wstać', tag: '4,32 min', tone: 'no' }],
      note: 'Jedna dziewiątka więcej to 10 razy mniej czasu.' }] },
    { plik: 'spalanie', pytania: [31, 32, 33, 69, 85, 86, 100], svg: ['warstwy', {
      title: 'Jak szybko znika zapas?',
      alt: 'Budżet na 30 dni.',
      rows: [{ name: 'tempo 1', desc: 'zgodnie z planem', tag: '30 dni', tone: 'ok' }, { name: 'tempo 6', desc: '5% w 6 godzin', tag: '5 dni', tone: 'host' }, { name: 'tempo 14,4', desc: '2% w godzinę', tag: '50 godzin', tone: 'no' }],
      note: 'Tempo to błędy podzielone przez dozwolone.' }] },
    { plik: 'mianownik', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Płynie 100 Mb/s',
      alt: 'Port 1 Gb/s, łącze 100 Mb/s.',
      rows: [{ name: 'przez port', desc: '100 : 1000', tag: '10%', tone: 'no' }, { name: 'przez umowę', desc: '100 : 100', tag: '100%', tone: 'ok' }],
      note: 'Alert na 80% w pierwszym nigdy nie zadzwoni.' }] },
    { plik: 'miejsce', pytania: [37, 38, 39, 40, 41, 42, 99], svg: ['warstwy', {
      title: 'Dwie sondy, cztery odpowiedzi',
      alt: 'Oddział i centrala.',
      rows: [{ name: 'obie widzą', desc: 'działa', tag: 'spokój', tone: 'ok' }, { name: 'nie widzi centrala', desc: 'oddział widzi', tag: 'łącze centrali', tone: 'host' }, { name: 'nie widzi oddział', desc: 'centrala widzi', tag: 'problem oddziału', tone: 'host' }, { name: 'żadna nie widzi', desc: 'naprawdę leży', tag: 'awaria', tone: 'no' }],
      note: 'Jedna sonda nie odróżni tych przypadków.' }] },
    { plik: 'skok', pytania: [46, 47, 48, 92], svg: ['warstwy', {
      title: '27 Mb/s na łączu 25 Mb/s?',
      alt: 'Agent odświeża licznik skokami.',
      rows: [{ name: 'okno 10 s', desc: 'trafił w nie jeden skok', tag: '27,11', tone: 'no' }, { name: 'okno 30 s', desc: 'skoki się uśredniły', tag: '25', tone: 'ok' }],
      note: 'To błąd pomiaru, a nie szybsze łącze.' }] },
    { plik: 'sli', pytania: [55, 56, 57, 78, 80], svg: ['warstwy', {
      title: 'Co dwudziesty klient dostaje 503',
      alt: 'Kto to widzi?',
      rows: [{ name: '/health', desc: 'aplikacja żyje', tag: 'UP', tone: 'no' }, { name: 'prawdziwe żądania', desc: '5% błędów', tag: '95%', tone: 'ok' }],
      note: 'Mierz to, co dostaje klient.' }] },
    { plik: 'straty', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Zginął co czwarty pakiet',
      alt: 'Sieć w laboratorium.',
      rows: [{ name: 'ICMP', desc: 'nie ponawia', tag: '77,8% udanych', tone: 'no' }, { name: 'HTTP', desc: 'TCP wysyła jeszcze raz', tag: '86,4% udanych', tone: 'host' }, { name: 'czas HTTP', desc: 'zwykle 2,8 ms', tag: '546 ms', tone: 'no' }],
      note: 'TCP zamienia straty na czekanie.' }] },
    { plik: 'trzy', pytania: [67, 68], svg: ['warstwy', {
      title: 'SLI, SLO, SLA',
      alt: 'Kto o czym mówi?',
      rows: [{ name: 'SLI', desc: 'tyle zmierzyliśmy', tag: '99,93%', tone: 'net' }, { name: 'SLO', desc: 'tyle chcemy', tag: '99,9%', tone: 'ok' }, { name: 'SLA', desc: 'tyle obiecaliśmy klientowi', tag: '99,5%', tone: 'host' }],
      note: 'Między celem a umową zostaw zapas.' }] },
    { plik: 'wykrycie', pytania: [72, 87, 88], svg: ['warstwy', {
      title: 'Na co idzie 13 sekund?',
      alt: 'Najgorszy przypadek.',
      rows: [{ name: 'sonda', desc: 'co 2 s', tag: '2 s', tone: 'net' }, { name: 'ocena reguły', desc: 'przed for i po nim', tag: '4 s', tone: 'net' }, { name: 'for', desc: 'musi potrwać', tag: '6 s', tone: 'host' }, { name: 'group_wait', desc: 'czeka na resztę', tag: '1 s', tone: 'net' }],
      note: 'W laboratorium wyszło 11,3 s.' }] },
    { plik: 'rownolegle', pytania: [96], svg: ['warstwy', {
      title: 'Dwa łącza obok siebie',
      alt: 'Muszą paść oba naraz.',
      rows: [{ name: 'pierwsze', desc: 'nie działa 0,1% czasu', tag: '99,9%', tone: 'net' }, { name: 'drugie', desc: 'nie działa 0,5% czasu', tag: '99,5%', tone: 'net' }, { name: 'oba naraz', desc: '0,001 × 0,005', tag: '99,9995%', tone: 'ok' }],
      note: 'Tylko jeśli psują się niezależnie.' }] },
    { plik: 'wyciszenie', pytania: [52, 53, 54], svg: ['warstwy', {
      title: '„Wyciszę na chwilę”',
      alt: 'Pół roku później.',
      rows: [{ name: 'bez daty', desc: 'alert działa, nikt nie słyszy', tag: 'awaria po cichu', tone: 'no' }, { name: 'z datą końca', desc: 'kończy się razem z pracami', tag: 'słychać', tone: 'ok' }],
      note: 'Przejrzyj listę wyciszeń co jakiś czas.' }] },
  ],
};
