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
  '03': [
    { plik: 'nakladanie', pytania: [1, 2, 3, 81], svg: ['warstwy', {
      title: 'Dokąd idzie pakiet do serwera?',
      alt: 'Router wybiera dokładniejszą trasę.',
      rows: [{ name: '10.20.30.10', desc: 'pasuje tylko /24', tag: 'serwery', tone: 'ok' }, { name: '10.20.30.200', desc: 'pasuje /24 i /25', tag: 'Lab-stary', tone: 'no' }],
      note: 'W arkuszu te podsieci wyglądają na różne.' }] },
    { plik: 'konflikt', pytania: [4, 5, 6, 83], svg: ['przeplyw', {
      title: 'Dlaczego drukarka znika?',
      alt: 'Pula to .50–.250.',
      steps: [{ code: 'drukarka', lines: ['ma .60', 'na stałe'], tone: 'net' }, { code: 'DHCP', lines: ['nie wie', 'o niej'], tone: 'host' }, { code: 'laptop', lines: ['dostaje', 'też .60'], tone: 'no' }, { code: 'konflikt', lines: ['drukarka', 'bez sieci'], tone: 'no' }],
      note: 'Zarezerwuj adres albo wyjmij go z puli.' }] },
    { plik: 'poza', pytania: [7, 8, 9, 82, 84], svg: ['warstwy', {
      title: 'Czy .20 mieści się w podsieci?',
      alt: '10.20.99.0 i maska.',
      rows: [{ name: '/28', desc: 'od .0 do .15', tag: 'nie', tone: 'no' }, { name: '/27', desc: 'od .0 do .31', tag: 'tak', tone: 'ok' }],
      note: 'Bez maski sam adres nic nie mówi.' }] },
    { plik: 'ptr', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Dwa osobne wpisy',
      alt: 'Serwer zmienił nazwę.',
      rows: [{ name: 'nazwa → adres', desc: 'app01 → 10.20.30.10', tag: 'poprawiony', tone: 'ok' }, { name: 'adres → nazwa', desc: '10.20.30.10 → app-old', tag: 'zapomniany', tone: 'no' }],
      note: 'Logi używają tego drugiego.' }] },
    { plik: 'pula', pytania: [13, 14, 15, 75, 85, 86], svg: ['warstwy', {
      title: 'Ile adresów zostało?',
      alt: 'Próg alertu to 80%.',
      rows: [{ name: 'użytkownicy', desc: '182 z 201', tag: '90,5%', tone: 'no' }, { name: 'głos', desc: '95 ze 101', tag: '94,1%', tone: 'no' }, { name: 'kamery', desc: '9 z 23', tag: '39,1%', tone: 'ok' }],
      note: 'W poniedziałek rano wszyscy przychodzą naraz.' }] },
    { plik: 'dryf', pytania: [16, 17, 18, 19, 20, 21, 71, 72, 89, 90], svg: ['warstwy', {
      title: 'Co się zmieniło bez wniosku?',
      alt: 'Porównanie ze wzorcem.',
      rows: [{ name: 'nowe konto', desc: 'pełne prawa, jawne hasło', tag: 'krytyczne', tone: 'no' }, { name: 'community public', desc: 'SNMP bez ochrony', tag: 'krytyczne', tone: 'no' }, { name: 'Telnet', desc: 'hasła zwykłym tekstem', tag: 'krytyczne', tone: 'no' }, { name: 'opis portu', desc: 'nic nie robi', tag: 'niskie', tone: 'ok' }],
      note: 'Pomoc serwisanta i włamanie wyglądają tak samo.' }] },
    { plik: 'brak', pytania: [22, 23, 24, 25, 26, 27], svg: ['warstwy', {
      title: 'Zniknęła jedna linia',
      alt: 'Nie ma żadnego błędu.',
      rows: [{ name: 'deny kamery → serwery', desc: 'kamery wchodzą', tag: 'cisza', tone: 'no' }, { name: 'logging host', desc: 'SIEM nic nie dostaje', tag: 'cisza', tone: 'no' }],
      note: 'Diff pokaże to, czego nie widać na liście.' }] },
    { plik: 'kolejnosc', pytania: [28, 29, 30, 91], svg: ['przeplyw', {
      title: 'Co najpierw?',
      alt: 'Przeprowadzka drukarek.',
      steps: [{ code: '1', lines: ['adresy', 'DHCP'], tone: 'net' }, { code: '2', lines: ['brama', 'nowej sieci'], tone: 'net' }, { code: '3', lines: ['droga', 'VLAN i trunk'], tone: 'net' }, { code: '4', lines: ['drukarki', 'na końcu'], tone: 'ok' }],
      note: 'Do ostatniego kroku nikt nic nie zauważy.' }] },
    { plik: 'wycofanie', pytania: [31, 32, 33, 70, 92], svg: ['przeplyw', {
      title: 'Jak wrócić?',
      alt: 'Dokładnie odwrotnie.',
      steps: [{ code: '4', lines: ['drukarki', 'do VLAN 30'], tone: 'ok' }, { code: '3', lines: ['usuń VLAN', 'z trunków'], tone: 'net' }, { code: '2', lines: ['usuń', 'bramę'], tone: 'net' }, { code: '1', lines: ['usuń', 'zakres DHCP'], tone: 'net' }],
      note: 'Inaczej drukarki zostaną bez żadnej sieci.' }] },
    { plik: 'okno', pytania: [34, 35, 36, 40, 41, 42], svg: ['warstwy', {
      title: 'Czy zmieści się droga powrotna?',
      alt: 'Zmiana i czas na wycofanie.',
      rows: [{ name: 'środa 10:00', desc: '30 min, bez wycofania', tag: 'wszyscy drukują', tone: 'no' }, { name: 'sobota 07:00', desc: '60 + 25 min', tag: 'koniec 08:25', tone: 'ok' }],
      note: 'Ustal z góry, o której decydujesz o powrocie.' }] },
    { plik: 'ryzyko', pytania: [37, 38, 39, 67, 68, 93, 94], svg: ['warstwy', {
      title: 'Jak ocenić ryzyko?',
      alt: 'Skutek razy szansa.',
      rows: [{ name: 'wszystkie drukarki', desc: '4 × 3 = 12', tag: 'CAB', tone: 'no' }, { name: 'po próbie na jednej', desc: '4 × 2 = 8', tag: 'kierownik', tone: 'host' }],
      note: 'Prosta praca nie znaczy mały skutek.' }] },
    { plik: 'typy', pytania: [43, 44, 45, 69, 78, 99, 100], svg: ['warstwy', {
      title: 'Trzy rodzaje zmian',
      alt: 'Kto i kiedy zatwierdza?',
      rows: [{ name: 'standardowa', desc: 'zawsze taka sama', tag: 'raz, z góry', tone: 'ok' }, { name: 'normalna', desc: 'oceniana za każdym razem', tag: 'przed zmianą', tone: 'net' }, { name: 'awaryjna', desc: 'najpierw ratuj', tag: 'opisz po fakcie', tone: 'host' }],
      note: 'Zapisać trzeba każdą.' }] },
    { plik: 'diagramy', pytania: [46, 47, 48, 61, 62, 64], svg: ['warstwy', {
      title: 'Który rysunek otworzyć?',
      alt: 'Zależy od pytania.',
      rows: [{ name: 'fizyczny', desc: 'gdzie wpiąć tester?', tag: 'port i szafa', tone: 'net' }, { name: 'logiczny', desc: 'którędy idzie pakiet?', tag: 'VLAN i routing', tone: 'net' }, { name: 'CMDB', desc: 'kogo zaboli zmiana?', tag: 'zależności', tone: 'net' }],
      note: 'LLDP pokaże, czy rysunek mówi prawdę.' }] },
    { plik: 'moc', pytania: [49, 50, 51, 66, 87, 88], svg: ['warstwy', {
      title: 'Czy starczy prądu?',
      alt: 'Szafa bierze do 2935 W.',
      rows: [{ name: 'PDU 16 A', desc: '80% z 3680 W', tag: '2944 W', tone: 'host' }, { name: 'UPS 3 kVA', desc: '3000 × 0,9', tag: '2700 W', tone: 'no' }],
      note: 'Listwa ma 9 W zapasu, a UPS jest za mały.' }] },
    { plik: 'eol', pytania: [52, 53, 54, 76, 77, 95, 96], svg: ['warstwy', {
      title: 'Sprzedaż a wsparcie',
      alt: 'Stan na 3 grudnia 2026.',
      rows: [{ name: 'router', desc: 'nie kupisz, łaty są', tag: 'do 2028', tone: 'ok' }, { name: 'punkty Wi-Fi', desc: 'zostało 148 dni', tag: 'zamów teraz', tone: 'host' }, { name: 'zapora', desc: 'łat już nie będzie', tag: 'po terminie', tone: 'no' }],
      note: 'Data jest znana kilka lat wcześniej.' }] },
    { plik: 'hasla', pytania: [55, 56, 57, 80], svg: ['warstwy', {
      title: 'Gdzie leży hasło?',
      alt: 'Kto je przeczyta?',
      rows: [{ name: 'diagram na dysku', desc: 'cała firma', tag: 'bez śladu', tone: 'no' }, { name: 'sejf', desc: 'ci, którzy muszą', tag: 'zapisuje, kto', tone: 'ok' }],
      note: 'Hasło z diagramu trzeba zmienić, nie skasować.' }] },
    { plik: 'offline', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Sieć leży. Gdzie jest instrukcja?',
      alt: 'Kopia czy wiki?',
      rows: [{ name: 'wiki', desc: 'za zepsutą siecią', tag: 'nie otworzysz', tone: 'no' }, { name: 'wydruk lub laptop', desc: 'trzeba odświeżać', tag: 'masz pod ręką', tone: 'ok' }],
      note: 'To jak klucz zapasowy w zamkniętym domu.' }] },
    { plik: 'prawda', pytania: [63, 79, 97, 98], svg: ['warstwy', {
      title: 'Arkusz czy IPAM?',
      alt: 'Ktoś wpisuje zajętą podsieć.',
      rows: [{ name: 'arkusz', desc: 'przyjmie wszystko', tag: 'awaria później', tone: 'no' }, { name: 'IPAM', desc: 'porówna z resztą', tag: 'odrzuci', tone: 'ok' }],
      note: 'I codziennie porównuj zapis z siecią.' }] },
  ],
  '04': [
    { plik: 'przejecie', pytania: [1, 2, 3, 63, 65, 81, 82], svg: ['przeplyw', {
      title: 'Skąd 3,6 sekundy?',
      alt: 'Meldunek co sekundę.',
      steps: [{ code: 'r1', lines: ['ostatni', 'meldunek'], tone: 'ok' }, { code: 'cisza', lines: ['3 opuszczone', '3 s'], tone: 'host' }, { code: 'dodatek', lines: ['za priorytet', '0,61 s'], tone: 'host' }, { code: 'r2', lines: ['przejmuje', 'bramę'], tone: 'ok' }],
      note: 'Liczy się od meldunku, a nie od awarii.' }] },
    { plik: 'dziura', pytania: [4, 5, 6, 68, 89, 90, 99], svg: ['przeplyw', {
      title: 'r1 stracił wyjście',
      alt: 'Kto o tym wie?',
      steps: [{ code: 'klient', lines: ['wysyła', 'do bramy'], tone: 'net' }, { code: 'r1', lines: ['w biurze', '„żyję”'], tone: 'ok' }, { code: 'wyjście', lines: ['kabel', 'przecięty'], tone: 'no' }, { code: 'pakiet', lines: ['nie ma', 'dokąd iść'], tone: 'no' }],
      note: 'Awaria WAN musi też oddać bramę w LAN.' }] },
    { plik: 'dwa', pytania: [7, 8, 9, 61, 69, 91, 92], svg: ['warstwy', {
      title: 'Dwóch kierowców',
      alt: 'Meldunki nie dochodzą.',
      rows: [{ name: 'r1', desc: '„jestem sam, prowadzę”', tag: '10.0.0.254', tone: 'no' }, { name: 'r2', desc: '„jestem sam, prowadzę”', tag: '10.0.0.254', tone: 'no' }],
      note: 'Zapora często blokuje protokół 112.' }] },
    { plik: 'skacze', pytania: [10, 11, 12, 70], svg: ['przeplyw', {
      title: 'Dlaczego VIP skacze?',
      alt: 'r1 ma wyższy priorytet.',
      steps: [{ code: 'r1', lines: ['znowu', 'pada'], tone: 'no' }, { code: 'r2', lines: ['przejmuje', 'bramę'], tone: 'ok' }, { code: 'r1', lines: ['wraca', 'i zabiera'], tone: 'host' }, { code: 'r1', lines: ['znowu', 'pada'], tone: 'no' }],
      note: 'preempt_delay każe mu najpierw odczekać.' }] },
    { plik: 'interwal', pytania: [13, 14, 15, 77, 83, 84], svg: ['warstwy', {
      title: 'Co ile się meldować?',
      alt: 'Szybciej znaczy też nerwowo.',
      rows: [{ name: 'co 1 s', desc: 'znosi drobne spóźnienia', tag: '3,6 s', tone: 'ok' }, { name: 'co 100 ms', desc: 'kilka spóźnień i przełącza', tag: '0,36 s', tone: 'host' }, { name: '1 s i BFD', desc: 'drogę sprawdza sprzęt', tag: 'szybko', tone: 'ok' }],
      note: 'Sprawdzaj to przy dużym ruchu.' }] },
    { plik: 'pozegnanie', pytania: [16, 17, 18, 66, 87, 88], svg: ['warstwy', {
      title: 'Restart r1 w oknie serwisowym',
      alt: 'Uprzedzić czy nie?',
      rows: [{ name: 'od razu restart', desc: 'r2 czeka na ciszę', tag: '3,44 s', tone: 'no' }, { name: 'najpierw oddaj rolę', desc: 'r1 mówi „kończę”', tag: '0,41 s', tone: 'ok' }],
      note: 'Przedtem sprawdź, czy r2 jest zdrowy.' }] },
    { plik: 'arp', pytania: [19, 20, 21, 67], svg: ['przeplyw', {
      title: 'Kto powie hostom o zmianie?',
      alt: 'Adres IP zostaje, MAC jest nowy.',
      steps: [{ code: 'r2', lines: ['przejmuje', '10.0.0.254'], tone: 'net' }, { code: 'ogłoszenie', lines: ['„to teraz', 'mój MAC”'], tone: 'ok' }, { code: 'host A', lines: ['usłyszał', 'i wie'], tone: 'ok' }, { code: 'host B', lines: ['nie usłyszał', 'śle do r1'], tone: 'no' }],
      note: 'Wspólny wirtualny MAC rozwiązuje to całkiem.' }] },
    { plik: 'wspolne', pytania: [22, 23, 24, 25, 26, 27, 94], svg: ['warstwy', {
      title: 'Dwie sztuki, jedna przyczyna',
      alt: 'Co je łączy?',
      rows: [{ name: 'dwa zasilacze', desc: 'jedna listwa', tag: 'gasną razem', tone: 'no' }, { name: 'dwóch operatorów', desc: 'jedna rura', tag: 'giną razem', tone: 'no' }, { name: 'dwa routery', desc: 'ten sam błąd w programie', tag: 'padają razem', tone: 'no' }],
      note: 'Zapas działa, gdy nic go nie łączy z resztą.' }] },
    { plik: 'zapas', pytania: [31, 32, 33, 80], svg: ['warstwy', {
      title: 'Dwa serwery, jeden pada',
      alt: 'Ile dostanie drugi?',
      rows: [{ name: 'po 70%', desc: '70 + 70', tag: '140%', tone: 'no' }, { name: 'po 45%', desc: '45 + 45', tag: '90%', tone: 'ok' }],
      note: 'Licz w szczycie, a nie średnio.' }] },
    { plik: 'kopie', pytania: [34, 35, 36, 75], svg: ['warstwy', {
      title: 'Wirus na serwerze',
      alt: 'Które kopie przeżyją?',
      rows: [{ name: 'dysk obok', desc: 'widoczny jak folder', tag: 'zaszyfrowany', tone: 'no' }, { name: 'druga serwerownia', desc: 'serwer może ją zmienić', tag: 'zaszyfrowana', tone: 'no' }, { name: 'niezmienialna', desc: 'nikt nie nadpisze', tag: 'cała', tone: 'ok' }],
      note: 'Kopia, której nie odtwarzano, to tylko nadzieja.' }] },
    { plik: 'rpo', pytania: [37, 38, 39, 72, 73, 95, 96], svg: ['przeplyw', {
      title: 'Co zginie, a co potrwa?',
      alt: 'Awaria o 15:30.',
      steps: [{ code: '13:00', lines: ['ostatnia', 'kopia'], tone: 'ok' }, { code: '15:30', lines: ['awaria', '−2,5 h danych'], tone: 'no' }, { code: '17:30', lines: ['dane', 'wgrane'], tone: 'host' }, { code: '18:30', lines: ['sprawdzone', 'praca rusza'], tone: 'ok' }],
      note: 'RPO patrzy wstecz, RTO patrzy w przód.' }] },
    { plik: 'osrodki', pytania: [40, 41, 42, 74, 97, 98], svg: ['warstwy', {
      title: 'Jak szybko wstaniemy?',
      alt: 'Trzy rodzaje ośrodków.',
      rows: [{ name: 'gorący', desc: 'wszystko już działa', tag: 'minuty', tone: 'ok' }, { name: 'ciepły', desc: 'sprzęt stoi, wgraj dane', tag: 'godziny', tone: 'host' }, { name: 'zimny', desc: 'najpierw przywieź sprzęt', tag: 'dni', tone: 'net' }],
      note: 'Prawdziwy czas poznasz dopiero na próbie.' }] },
    { plik: 'java', pytania: [43, 44, 45, 46, 47, 48], svg: ['warstwy', {
      title: 'Baza jest już gdzie indziej',
      alt: 'Kto trzyma stary adres?',
      rows: [{ name: 'DNS', desc: 'ma nowy adres', tag: 'gotowy', tone: 'ok' }, { name: 'JVM', desc: 'pamięta stary', tag: 'cache.ttl', tone: 'no' }, { name: 'pula', desc: 'trzyma połączenia', tag: 'maxLifetime', tone: 'no' }],
      note: 'Otwarte połączenie nie pyta DNS.' }] },
    { plik: 'plan', pytania: [49, 50, 51, 52, 53, 54, 79, 100], svg: ['warstwy', {
      title: 'Plan, który zadziała',
      alt: 'Od najtańszego sprawdzenia.',
      rows: [{ name: 'rozmowa przy stole', desc: 'pokaże pierwsze dziury', tag: 'bez ryzyka', tone: 'ok' }, { name: 'próba obok produkcji', desc: 'czy da się uruchomić?', tag: 'trochę pracy', tone: 'net' }, { name: 'pełne przełączenie', desc: 'czy naprawdę działa?', tag: 'w oknie', tone: 'host' }],
      note: 'Trzymaj kopię planu w innym miejscu.' }] },
    { plik: 'lacp', pytania: [55, 56, 57, 76], svg: ['warstwy', {
      title: 'Dwa kable po 1 Gb/s',
      alt: 'Kopia 10 GB.',
      rows: [{ name: 'jeden strumień', desc: 'zawsze ten sam kabel', tag: '1 Gb/s', tone: 'no' }, { name: 'kilka strumieni', desc: 'rozkładają się na oba', tag: 'do 2 Gb/s', tone: 'ok' }],
      note: 'Jeden strumień na dwóch kablach pomieszałby kolejność.' }] },
    { plik: 'dostepnosc', pytania: [71, 78, 93], svg: ['warstwy', {
      title: 'Ile przestoju w roku?',
      alt: '100 000 h pracy, 4 h naprawy.',
      rows: [{ name: 'jeden router', desc: '99,9960%', tag: '21 minut', tone: 'host' }, { name: 'para na papierze', desc: '99,9999998%', tag: 'ułamek sekundy', tone: 'net' }, { name: 'para naprawdę', desc: 'każde przełączenie trwa', tag: 'sekundy', tone: 'ok' }],
      note: 'Wzór nie wie o błędach ludzi.' }] },
    { plik: 'kto', pytania: [85, 86], svg: ['warstwy', {
      title: 'Przerwa 3,44 s',
      alt: 'Co poczuje użytkownik?',
      rows: [{ name: 'rozmowa', desc: '172 pakiety przepadły', tag: '3 s ciszy', tone: 'no' }, { name: 'TCP', desc: 'wyśle jeszcze raz', tag: 'czeka i wraca', tone: 'ok' }, { name: 'krótki timeout', desc: 'aplikacja nie zaczeka', tag: 'błąd', tone: 'no' }],
      note: 'Sonda co 10 ms zgubiła około 340.' }] },
    { plik: 'zapora', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Zapasowa zapora przejęła ruch',
      alt: 'Co wie?',
      rows: [{ name: 'reguły sprzed roku', desc: 'nowe usługi zablokowane', tag: 'część nie działa', tone: 'no' }, { name: 'te same reguły', desc: 'stare połączenia zerwane', tag: 'połącz ponownie', tone: 'host' }, { name: 'reguły i sesje', desc: 'nikt nie zauważył', tag: 'działa', tone: 'ok' }],
      note: 'Diff obu zapór pokaże braki przed awarią.' }] },
    { plik: 'skew', pytania: [62, 64], svg: ['warstwy', {
      title: 'Kto z zapasowych pierwszy?',
      alt: '(256 − priorytet) / 256.',
      rows: [{ name: 'priorytet 200', desc: '56 / 256', tag: '0,22 s', tone: 'ok' }, { name: 'priorytet 100', desc: '156 / 256', tag: '0,61 s', tone: 'host' }],
      note: 'Wyższy priorytet czeka krócej.' }] },
  ],
  '05': [
    { plik: 'dwarazy', pytania: [13, 14, 15, 61, 71, 85, 86], svg: ['warstwy', {
      title: 'Uruchom dwa razy',
      alt: '„Dodaj” czy „ma być”?',
      rows: [{ name: '„dodaj wpis”', desc: 'za drugim razem', tag: 'dwa wpisy', tone: 'no' }, { name: '„ma być wpis”', desc: 'za drugim razem', tag: '0 zmian', tone: 'ok' }],
      note: 'To zero jest dowodem, że się zgadza.' }] },
    { plik: 'lista', pytania: [1, 2, 3, 91, 92], svg: ['warstwy', {
      title: 'r4 dawno nie istnieje',
      alt: 'Co zrobi skrypt?',
      rows: [{ name: 'przerwie całość', desc: 'raportu nie będzie', tag: 'źle', tone: 'no' }, { name: 'pominie po cichu', desc: 'nikt się nie dowie', tag: 'źle', tone: 'no' }, { name: 'zapisze, idzie dalej', desc: 'trzy wyniki i jeden błąd', tag: 'dobrze', tone: 'ok' }],
      note: 'Listę bierz stamtąd, gdzie wpisuje się wymiany.' }] },
    { plik: 'more', pytania: [4, 5, 6, 73], svg: ['przeplyw', {
      title: 'Na co czeka skrypt?',
      alt: 'Konfiguracja jest długa.',
      steps: [{ code: 'router', lines: ['pokazał', 'jedną stronę'], tone: 'net' }, { code: '--More--', lines: ['czeka', 'na spację'], tone: 'no' }, { code: 'skrypt', lines: ['czeka', 'na koniec'], tone: 'no' }, { code: 'length 0', lines: ['wszystko', 'od razu'], tone: 'ok' }],
      note: 'Dobry device_type wysyła to sam.' }] },
    { plik: 'sukces', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: '„Sukces”, którego nie było',
      alt: 'Router odmówił.',
      steps: [{ code: 'skrypt', lines: ['wysyła', 'polecenie'], tone: 'net' }, { code: 'router', lines: ['„% Invalid', 'input”'], tone: 'no' }, { code: 'skrypt', lines: ['„odpisał,', 'więc OK”'], tone: 'no' }, { code: 'kontrola', lines: ['różnica', 'nadal jest'], tone: 'ok' }],
      note: 'Drugi dry-run złapie to zawsze.' }] },
    { plik: 'zapis', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Co przetrwa restart?',
      alt: 'Dwie konfiguracje w routerze.',
      rows: [{ name: 'running', desc: 'działa teraz', tag: 'zniknie', tone: 'no' }, { name: 'startup', desc: 'zapisana na dysku', tag: 'zostanie', tone: 'ok' }],
      note: 'Różnica między nimi to przyszła niespodzianka.' }] },
    { plik: 'nadmiar', pytania: [16, 17, 18, 75, 87, 88], svg: ['warstwy', {
      title: 'NTP, którego nie ma na liście',
      alt: '10.10.0.99 na r3.',
      rows: [{ name: 'replace', desc: 'lista jest pełna', tag: 'usuń', tone: 'ok' }, { name: 'replace', desc: 'ktoś o nim zapomniał', tag: 'skasuje za dużo', tone: 'no' }, { name: 'merge', desc: 'tylko dodawaj', tag: 'zostaje, zapytaj', tone: 'host' }],
      note: 'Skrypt wierzy liście, a nie routerowi.' }] },
    { plik: 'ponawiaj', pytania: [19, 20, 21, 72, 93, 94], svg: ['warstwy', {
      title: 'Ponowić czy przestać?',
      alt: 'Zależy od błędu.',
      rows: [{ name: 'timeout', desc: 'może zaraz odpowie', tag: 'ponów kilka razy', tone: 'ok' }, { name: 'złe hasło', desc: 'za chwilę też będzie złe', tag: 'przestań', tone: 'no' }],
      note: 'Ponawianie złego hasła blokuje konto.' }] },
    { plik: 'klucz', pytania: [22, 23, 24, 76, 95, 96], svg: ['przeplyw', {
      title: 'Kto odpowiedział?',
      alt: 'AutoAddPolicy ufa każdemu.',
      steps: [{ code: 'skrypt', lines: ['łączy się', 'z routerem'], tone: 'net' }, { code: 'obcy', lines: ['w środku,', 'inny klucz'], tone: 'no' }, { code: 'skrypt', lines: ['„nowy klucz?', 'OK”'], tone: 'no' }, { code: 'hasło', lines: ['trafia', 'do obcego'], tone: 'no' }],
      note: 'Klucz zapisz przy wdrażaniu routera.' }] },
    { plik: 'watki', pytania: [25, 26, 27, 46, 47, 48, 81, 82], svg: ['warstwy', {
      title: '500 routerów po 1,71 s',
      alt: 'Ilu pytać naraz?',
      rows: [{ name: 'po kolei', desc: 'prawie cały czas czeka', tag: '14 minut', tone: 'host' }, { name: 'po 20', desc: 'spokojnie', tag: '43 s', tone: 'ok' }, { name: 'wszystkich', desc: 'AAA pada, SOC dzwoni', tag: 'kłopoty', tone: 'no' }],
      note: 'SOC powinien znać to konto.' }] },
    { plik: 'format', pytania: [28, 29, 30, 66, 98], svg: ['warstwy', {
      title: 'Po aktualizacji parser zgłupiał',
      alt: 'Tekst jest dla ludzi.',
      rows: [{ name: 'stary system', desc: 'Version 16.12.4', tag: 'działa', tone: 'ok' }, { name: 'nowy system', desc: 'wersja w innym miejscu', tag: 'nie znajduje', tone: 'no' }, { name: 'API', desc: 'pole version', tag: 'zawsze działa', tone: 'ok' }],
      note: 'Trzymaj przykłady wyjść do testów.' }] },
    { plik: 'polowa', pytania: [31, 32, 33, 64], svg: ['przeplyw', {
      title: 'Zatrzymał się w połowie',
      alt: 'CLI nie umie cofnąć całości.',
      steps: [{ code: 'linia 1', lines: ['już', 'działa'], tone: 'ok' }, { code: 'linia 2', lines: ['już', 'działa'], tone: 'ok' }, { code: 'linia 3', lines: ['błąd', 'stop'], tone: 'no' }, { code: 'router', lines: ['ani stary,', 'ani nowy'], tone: 'no' }],
      note: 'Z commit wchodzi wszystko albo nic.' }] },
    { plik: 'git', pytania: [34, 35, 36, 79], svg: ['warstwy', {
      title: 'Hasło trafiło do Gita',
      alt: 'Co naprawdę pomoże?',
      rows: [{ name: 'usunięcie z pliku', desc: 'zostaje w historii', tag: 'nadal działa', tone: 'no' }, { name: 'czyszczenie historii', desc: 'inni mają kopię', tag: 'nadal działa', tone: 'no' }, { name: 'zmiana hasła', desc: 'stare jest nic niewarte', tag: 'pomogło', tone: 'ok' }],
      note: 'Potem sejf, żeby się nie powtórzyło.' }] },
    { plik: 'partie', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Błąd w szablonie',
      alt: 'Ile routerów zepsuje?',
      steps: [{ code: '2', lines: ['sprawdź', 'i poczekaj'], tone: 'ok' }, { code: '20', lines: ['sprawdź', 'jeszcze raz'], tone: 'ok' }, { code: '200', lines: ['dopiero', 'teraz'], tone: 'net' }, { code: 'błąd', lines: ['stop', 'przy 2'], tone: 'no' }],
      note: 'Bez kanarka zepsuje od razu 200.' }] },
    { plik: 'pusto', pytania: [40, 41, 42, 65], svg: ['warstwy', {
      title: 'Zabrakło zmiennej',
      alt: 'Szablon: ntp server {{ ntp }}',
      rows: [{ name: 'domyślnie', desc: 'ntp server i nic dalej', tag: 'idzie na router', tone: 'no' }, { name: 'StrictUndefined', desc: 'błąd przed wysłaniem', tag: 'zatrzymane', tone: 'ok' }],
      note: 'Lepszy błąd u Ciebie niż na routerze.' }] },
    { plik: 'maska', pytania: [43, 44, 45, 89, 90], svg: ['warstwy', {
      title: 'Ile adresów daje maska?',
      alt: 'Dwa zawsze są zajęte.',
      rows: [{ name: '/30', desc: '255.255.255.252', tag: '2 hosty', tone: 'net' }, { name: '/29', desc: '255.255.255.248', tag: '6 hostów', tone: 'net' }, { name: '/24', desc: '255.255.255.0', tag: '254 hosty', tone: 'net' }],
      note: 'Niech liczy to ipaddress, a nie człowiek.' }] },
    { plik: 'limit', pytania: [49, 50, 51, 78], svg: ['warstwy', {
      title: 'Kontroler mówi 429',
      alt: 'Co dalej?',
      rows: [{ name: 'od razu jeszcze raz', desc: 'limit rośnie dalej', tag: 'znowu 429', tone: 'no' }, { name: 'po 1, 2, 4 s', desc: 'albo tyle, ile w Retry-After', tag: '200', tone: 'ok' }],
      note: 'Kontroler działa, tylko pytasz za często.' }] },
    { plik: 'yaml', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Dwie spacje mniej',
      alt: 'Plik dalej się wczytuje.',
      rows: [{ name: 'dobre wcięcie', desc: 'Gi0/2 należy do r2', tag: 'jest', tone: 'ok' }, { name: 'złe wcięcie', desc: 'Gi0/2 należy do kogoś innego', tag: 'znikł', tone: 'no' }],
      note: 'Schemat w CI zauważy brak, zanim ruszy zmiana.' }] },
    { plik: 'java', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Router przyjął i zamilkł',
      alt: 'Który timeout pomoże?',
      rows: [{ name: 'na łączenie', desc: 'połączenie się udało', tag: 'nie pomoże', tone: 'no' }, { name: 'na czytanie', desc: 'minął czas odpowiedzi', tag: 'przerwie', tone: 'ok' }],
      note: 'Na zrzucie wątek stoi na czytaniu.' }] },
    { plik: 'stan', pytania: [83, 84], svg: ['warstwy', {
      title: 'Dlaczego port nie działa?',
      alt: 'show ip interface brief.',
      rows: [{ name: 'admin down', desc: 'ktoś wpisał shutdown', tag: 'no shutdown', tone: 'host' }, { name: 'down', desc: 'nie ma sygnału', tag: 'sprawdź kabel', tone: 'no' }],
      note: 'Pierwszy to decyzja, drugi awaria.' }] },
    { plik: 'ntp', pytania: [99, 100], svg: ['przeplyw', {
      title: 'W jakiej kolejności?',
      alt: 'Zmiana serwera czasu.',
      steps: [{ code: 'dodaj', lines: ['nowe', 'serwery'], tone: 'ok' }, { code: 'sprawdź', lines: ['czas się', 'zgadza'], tone: 'ok' }, { code: 'usuń', lines: ['stary', 'serwer'], tone: 'net' }, { code: 'w razie co', lines: ['wróć do', 'starej listy'], tone: 'host' }],
      note: 'Gdy coś się urwie, zostaną dwa, a nie zero.' }] },
  ],
  '06': [
    { plik: 'nacm', pytania: [1, 2, 3, 46, 47, 48, 68, 93, 94], svg: ['warstwy', {
      title: 'Kto co może?',
      alt: 'Konto jest zalogowane.',
      rows: [{ name: 'czytanie', desc: 'read-default permit', tag: 'wolno', tone: 'ok' }, { name: 'pisanie bez reguły', desc: 'write-default deny', tag: 'access-denied', tone: 'no' }, { name: 'pisanie z regułą', desc: 'tylko ietf-interfaces', tag: 'wolno', tone: 'ok' }],
      note: 'Kontu do odczytu zostaw tylko odczyt.' }] },
    { plik: 'sprawdza', pytania: [4, 5, 6, 7, 8, 9, 69, 72, 82, 87, 88], svg: ['warstwy', {
      title: 'Kto złapie błąd?',
      alt: 'Trzy sita, jedno za drugim.',
      rows: [{ name: 'edit-config', desc: 'prefix 33, a wolno do 32', tag: 'od razu', tone: 'ok' }, { name: 'validate', desc: 'brakuje pola type', tag: 'przed zmianą', tone: 'ok' }, { name: 'test w potoku', desc: 'podsieci się nakładają', tag: 'YANG nie wie', tone: 'host' }],
      note: 'Pierwsze dwa ma urządzenie, trzecie musisz dodać.' }] },
    { plik: 'blokada', pytania: [10, 11, 12, 89, 90], svg: ['przeplyw', {
      title: 'Dwóch przy jednym brudnopisie',
      alt: 'Blokada całego magazynu.',
      steps: [{ code: 'A', lines: ['lock', 'zamyka'], tone: 'net' }, { code: 'B', lines: ['edycja', '„zajęte”'], tone: 'no' }, { code: 'A', lines: ['commit', 'i unlock'], tone: 'ok' }, { code: 'B', lines: ['próbuje', 'jeszcze raz'], tone: 'ok' }],
      note: 'Nie wyrzucaj cudzej sesji.' }] },
    { plik: 'proba', pytania: [13, 14, 15, 67, 91], svg: ['przeplyw', {
      title: 'Zmiana na próbę',
      alt: 'timeout 5 s w laboratorium.',
      steps: [{ code: '1 s', lines: ['commit', 'confirmed'], tone: 'net' }, { code: 'testy', lines: ['działa', 'inaczej'], tone: 'host' }, { code: 'cisza', lines: ['nikt nie', 'potwierdził'], tone: 'no' }, { code: '6 s', lines: ['wraca', 'stare'], tone: 'ok' }],
      note: 'Drugi commit znaczy „zostaje”.' }] },
    { plik: 'odciety', pytania: [16, 17, 18, 92, 99], svg: ['przeplyw', {
      title: 'Reguła odcięła Ciebie',
      alt: 'Zmiana ACL zarządzania.',
      steps: [{ code: 'zmiana', lines: ['nowa', 'reguła'], tone: 'net' }, { code: 'Ty', lines: ['nie możesz', 'już wejść'], tone: 'no' }, { code: 'router', lines: ['czeka', 'na „OK”'], tone: 'host' }, { code: 'router', lines: ['sam', 'cofa'], tone: 'ok' }],
      note: 'Bez tego zostaje jazda z kablem do szafy.' }] },
    { plik: 'put', pytania: [19, 20, 21, 70, 71, 83], svg: ['warstwy', {
      title: 'Chciałem zmienić tylko opis',
      alt: 'Wysłano samo pole description.',
      rows: [{ name: 'PATCH', desc: 'opis nowy, adres zostaje', tag: '204', tone: 'ok' }, { name: 'PUT', desc: 'opis nowy, adres zniknął', tag: '204', tone: 'no' }],
      note: 'Odpowiedź wygląda tak samo.' }] },
    { plik: 'ukosnik', pytania: [22, 23, 24, 74, 85], svg: ['warstwy', {
      title: 'Gi0/1 w adresie',
      alt: 'Ukośnik dzieli ścieżkę.',
      rows: [{ name: 'interface=Gi0/1', desc: 'szuka Gi0, a w nim 1', tag: '404', tone: 'no' }, { name: 'interface=Gi0%2F1', desc: 'szuka Gi0/1', tag: '200', tone: 'ok' }],
      note: '%2F to ukośnik, który należy do nazwy.' }] },
    { plik: 'klucz', pytania: [25, 26, 27, 43, 44, 45, 55, 56, 57], svg: ['warstwy', {
      title: 'Błąd zaufania',
      alt: 'Dwa sposoby, żeby zniknął.',
      rows: [{ name: 'wyłącz sprawdzanie', desc: '-k, hostkey_verify=False', tag: 'ufasz każdemu', tone: 'no' }, { name: 'daj właściwy klucz', desc: 'CA, known_hosts, ECDSA', tag: 'wiesz, kto to', tone: 'ok' }],
      note: 'Oba usuwają błąd, ale tylko jeden chroni.' }] },
    { plik: 'bledy', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Ile błędów było?',
      alt: 'Jedna odpowiedź urządzenia.',
      rows: [{ name: 'tylko pierwszy', desc: '„operacja nieudana”', tag: 'mało mówi', tone: 'no' }, { name: 'cała lista', desc: '„brakuje pola type”', tag: 'jasna przyczyna', tone: 'ok' }],
      note: 'rpc-error może przyjść kilka naraz.' }] },
    { plik: 'modele', pytania: [31, 32, 33, 58, 59, 60, 80], svg: ['warstwy', {
      title: 'Którego modelu użyć?',
      alt: 'Najpierw zapytaj yang-library.',
      rows: [{ name: 'OpenConfig', desc: 'wspólny dla wielu marek', tag: 'jeden kod', tone: 'ok' }, { name: 'IETF', desc: 'podstawy, np. interfejsy', tag: 'jeden kod', tone: 'ok' }, { name: 'producenta', desc: 'wszystko, ale po swojemu', tag: 'pilnuj wersji', tone: 'host' }],
      note: 'Model producenta zmienia się z systemem.' }] },
    { plik: 'stan', pytania: [34, 35, 36, 64], svg: ['warstwy', {
      title: 'Życzenie i fakt',
      alt: 'Port bez kabla.',
      rows: [{ name: 'enabled', desc: 'tak chcemy (rw)', tag: 'true', tone: 'net' }, { name: 'oper-status', desc: 'tak jest (ro)', tag: 'down', tone: 'no' }],
      note: 'Alarmuj, gdy się różnią.' }] },
    { plik: 'telemetria', pytania: [37, 38, 39, 78], svg: ['warstwy', {
      title: 'Kiedy wysyłać?',
      alt: 'Dwa rodzaje danych.',
      rows: [{ name: 'licznik, on-change', desc: 'zmienia się co pakiet', tag: 'lawina', tone: 'no' }, { name: 'licznik, sample', desc: 'co 10 s', tag: 'ładny wykres', tone: 'ok' }, { name: 'stan, on-change', desc: 'tylko gdy padnie', tag: 'od razu', tone: 'ok' }],
      note: 'Odwrotnie: lawina liczb i spóźniony alarm.' }] },
    { plik: 'minuta', pytania: [40, 41, 42, 95, 96], svg: ['warstwy', {
      title: 'Kiedy dowiesz się o awarii?',
      alt: 'Pytanie co 60 s.',
      rows: [{ name: 'pytanie, zwykle', desc: 'w połowie odstępu', tag: '30 s', tone: 'host' }, { name: 'pytanie, pech', desc: 'tuż po odczycie', tag: '60 s', tone: 'no' }, { name: 'on-change', desc: 'urządzenie mówi samo', tag: 'ułamek sekundy', tone: 'ok' }],
      note: '500 urządzeń to 240 000 liczb na jedno pytanie.' }] },
    { plik: 'para', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Zmiana bez pary',
      alt: 'Powiadomienia i wnioski.',
      rows: [{ name: '10:02 zmiana', desc: 'CHG-0412', tag: 'zgadza się', tone: 'ok' }, { name: '03:17 zmiana', desc: 'brak wniosku', tag: 'sprawdź', tone: 'no' }],
      note: 'Pośpiech albo włamanie, dowiedz się które.' }] },
    { plik: 'protokol', pytania: [52, 53, 54, 61, 62, 66, 100], svg: ['warstwy', {
      title: 'NETCONF czy RESTCONF?',
      alt: 'Te same dane, inna droga.',
      rows: [{ name: 'NETCONF', desc: 'XML, port 830, brudnopis', tag: 'ryzykowne zmiany', tone: 'ok' }, { name: 'RESTCONF', desc: 'JSON, HTTPS, od razu działa', tag: 'opisy i odczyt', tone: 'net' }],
      note: 'Przy RESTCONF zapisz stan sprzed zmiany.' }] },
    { plik: 'json', pytania: [63, 65, 86, 97, 98], svg: ['warstwy', {
      title: 'Skąd ietf-ip: w środku?',
      alt: 'Fragment odpowiedzi.',
      rows: [{ name: 'interface: [ … ]', desc: 'lista, nawet z jednym', tag: 'tablica', tone: 'net' }, { name: 'name', desc: 'ten sam moduł', tag: 'bez prefiksu', tone: 'net' }, { name: 'ietf-ip:ipv4', desc: 'dopiął je inny moduł', tag: 'z prefiksem', tone: 'host' }],
      note: 'W Javie: List, a nie pojedynczy obiekt.' }] },
    { plik: 'kody', pytania: [73, 84], svg: ['warstwy', {
      title: 'Co mówi kod?',
      alt: 'Odpowiedzi RESTCONF.',
      rows: [{ name: '204', desc: 'udało się, nic do pokazania', tag: 'PATCH', tone: 'ok' }, { name: '400', desc: 'złe dane', tag: 'prefix 33', tone: 'no' }, { name: '401', desc: 'nie wiem, kim jesteś', tag: 'brak hasła', tone: 'no' }, { name: '404', desc: 'nie ma takiego', tag: 'DELETE Gi0/9', tone: 'host' }],
      note: '201 oznacza coś nowo utworzonego.' }] },
  ],
  '07': [
    { plik: 'potok', pytania: [1, 2, 3, 40, 41, 42, 67, 80, 81], svg: ['przeplyw', {
      title: 'Gdzie zatrzymano zmianę?',
      alt: 'VLAN 1003 i permit any.',
      steps: [{ code: 'lint', lines: ['YAML', 'poprawny'], tone: 'ok' }, { code: 'policy', lines: ['3 złamane', 'zasady'], tone: 'no' }, { code: 'check', lines: ['nie', 'doszło'], tone: 'net' }, { code: 'deploy', lines: ['nie', 'doszło'], tone: 'net' }],
      note: 'Żaden router o tym nie wiedział.' }] },
    { plik: 'zasady', pytania: [68, 72, 83, 84], svg: ['warstwy', {
      title: 'Co było nie tak?',
      alt: 'Trzy uwagi naraz.',
      rows: [{ name: 'VLAN 1003', desc: '1002–1005 są zajęte', tag: 'VLAN 60', tone: 'no' }, { name: 'kamery-nowe', desc: 'nazwy wielkimi literami', tag: 'CAMERAS', tone: 'no' }, { name: 'permit ip any any', desc: 'wpuszcza wszystko', tag: 'tylko port 554', tone: 'no' }],
      note: 'Po prawej wersja, która przeszła.' }] },
    { plik: 'changed', pytania: [4, 5, 6, 66, 82, 93], svg: ['warstwy', {
      title: 'Drugie uruchomienie',
      alt: 'Nic się nie zmieniło.',
      rows: [{ name: 'ios_command', desc: 'wysyła zawsze', tag: 'changed', tone: 'no' }, { name: 'ios_config', desc: 'najpierw porównuje', tag: 'changed=0', tone: 'ok' }],
      note: 'Zero po wdrożeniu to dowód zgodności.' }] },
    { plik: 'latka', pytania: [7, 8, 9, 76, 77], svg: ['przeplyw', {
      title: 'Dlaczego łatka zniknęła?',
      alt: 'Prawdą jest repozytorium.',
      steps: [{ code: '2:00', lines: ['ręczna', 'łatka'], tone: 'host' }, { code: 'Git', lines: ['nic', 'nie wie'], tone: 'no' }, { code: '7:00', lines: ['potok', 'porównuje'], tone: 'net' }, { code: '7:01', lines: ['łatka', 'usunięta'], tone: 'no' }],
      note: 'Ratuj ręcznie, ale od razu wpisz do Gita.' }] },
    { plik: 'dryf', pytania: [10, 11, 12, 69, 88], svg: ['warstwy', {
      title: 'Trzy routery, te same dane',
      alt: 'Nocne porównanie.',
      rows: [{ name: 'r1', desc: 'changed=0', tag: 'zgodny', tone: 'ok' }, { name: 'r2', desc: 'permit ip any any w MGMT-IN', tag: 'ktoś tu był', tone: 'no' }, { name: 'r3', desc: 'changed=0', tag: 'zgodny', tone: 'ok' }],
      note: 'Przywróć i zapytaj AAA, kto to zrobił.' }] },
    { plik: 'nadmiar', pytania: [13, 14, 15, 49, 50, 51, 70, 73, 89, 90], svg: ['warstwy', {
      title: 'Czego nie ma w danych',
      alt: 'VLAN 77 na r3.',
      rows: [{ name: 'lines, merged', desc: 'dopisuje brakujące', tag: '77 zostaje', tone: 'host' }, { name: 'overridden', desc: 'ma być dokładnie tyle', tag: '77 znika', tone: 'ok' }],
      note: 'Dlatego git revert z samym lines nie wystarczy.' }] },
    { plik: 'acl', pytania: [16, 17, 18, 71, 85, 87], svg: ['warstwy', {
      title: 'Wpis, do którego nikt nie dojdzie',
      alt: 'ACL czyta się od góry.',
      rows: [{ name: '10–30', desc: 'kilka zgód', tag: 'sprawdzane', tone: 'ok' }, { name: '40 deny ip any any', desc: 'łapie całą resztę', tag: 'koniec', tone: 'no' }, { name: '50 permit …', desc: 'dopisany na końcu', tag: 'martwy', tone: 'host' }],
      note: 'Wstaw przed zakazem albo napisz listę od nowa.' }] },
    { plik: 'podmiana', pytania: [86], svg: ['przeplyw', {
      title: 'Zmiana ACL bez dziury',
      alt: 'Dwie listy przez chwilę.',
      steps: [{ code: 'nowa lista', lines: ['MGMT-IN-2', 'gotowa'], tone: 'net' }, { code: 'interfejs', lines: ['przełącz', 'na nową'], tone: 'ok' }, { code: 'sprawdź', lines: ['nadal', 'wchodzisz'], tone: 'ok' }, { code: 'stara lista', lines: ['usuń', 'na końcu'], tone: 'net' }],
      note: 'Usunięta lista przez chwilę nie chroni niczego.' }] },
    { plik: 'sekret', pytania: [19, 20, 21, 64, 65, 78, 91, 92], svg: ['warstwy', {
      title: 'Zamek i klucz',
      alt: 'Gdzie co leży?',
      rows: [{ name: 'hasło jawne', desc: 'w Gicie', tag: 'każdy przeczyta', tone: 'no' }, { name: 'vault.yml', desc: 'w Gicie, zaszyfrowany', tag: 'może leżeć', tone: 'ok' }, { name: 'klucz do Vault', desc: 'w sekretach CI', tag: 'nigdy w Gicie', tone: 'ok' }],
      note: 'Po wycieku klucza zmień też hasła urządzeń.' }] },
    { plik: 'klucze', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Kto odebrał hasło?',
      alt: 'host_key_checking.',
      rows: [{ name: 'False', desc: 'każdy, kto odpowie', tag: 'może obcy', tone: 'no' }, { name: 'True', desc: 'tylko klucz z listy', tag: 'router', tone: 'ok' }],
      note: 'To jedno hasło otwiera wszystkie routery.' }] },
    { plik: 'partie', pytania: [25, 26, 27, 79, 95, 96], svg: ['przeplyw', {
      title: '200 routerów, jeden błąd',
      alt: 'Ile zepsuje?',
      steps: [{ code: '--limit', lines: ['2 routery', 'kanarek'], tone: 'ok' }, { code: 'serial', lines: ['po 20', 'naraz'], tone: 'net' }, { code: 'błąd', lines: ['max_fail', 'przekroczone'], tone: 'no' }, { code: 'reszta', lines: ['zostaje', 'w spokoju'], tone: 'ok' }],
      note: 'Bez tego błąd trafi do wszystkich.' }] },
    { plik: 'check', pytania: [28, 29, 30, 63], svg: ['warstwy', {
      title: 'Dry-run pokazał zero',
      alt: 'Dwa powody.',
      rows: [{ name: 'zero, bo zgodne', desc: 'moduł porównał', tag: 'prawda', tone: 'ok' }, { name: 'zero, bo pominięte', desc: 'moduł nie umie check', tag: 'nic nie wiadomo', tone: 'no' }],
      note: 'Sprawdź check_mode w dokumentacji modułu.' }] },
    { plik: 'rebase', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Dwie zmiany tej samej ACL',
      alt: 'Obie miały zielony potok.',
      steps: [{ code: 'A', lines: ['trafia', 'do main'], tone: 'ok' }, { code: 'B', lines: ['sprawdzona', 'na starym'], tone: 'no' }, { code: 'B', lines: ['rebase', 'na nowy'], tone: 'net' }, { code: 'B', lines: ['potok', 'jeszcze raz'], tone: 'ok' }],
      note: 'Zielony wynik dotyczył innego main.' }] },
    { plik: 'wersje', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co instaluje CI?',
      alt: 'requirements.yml.',
      rows: [{ name: '„*”', desc: 'co dziś najnowsze', tag: 'niespodzianka', tone: 'no' }, { name: '4.6.1', desc: 'zawsze to samo', tag: 'spokój', tone: 'ok' }],
      note: 'Nową wersję wprowadzaj jak każdą zmianę.' }] },
    { plik: 'runner', pytania: [37, 38, 39, 100], svg: ['warstwy', {
      title: 'Ktoś przejął runner',
      alt: 'Ile może zrobić?',
      rows: [{ name: 'stałe konto admin', desc: 'wszystkie routery', tag: 'wszystko', tone: 'no' }, { name: 'konto z limitem', desc: 'tylko wybrane polecenia', tag: 'niewiele', tone: 'host' }, { name: 'hasło na godzinę', desc: 'jutro nie zadziała', tag: 'jeszcze mniej', tone: 'ok' }],
      note: 'Runner zna drogę do każdego urządzenia.' }] },
    { plik: 'dane', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kto złapie literówkę?',
      alt: 'Dwa różne sita.',
      rows: [{ name: 'złe wcięcie', desc: 'to nie jest YAML', tag: 'yamllint', tone: 'ok' }, { name: '„vlnas” zamiast „vlans”', desc: 'YAML poprawny', tag: 'schemat', tone: 'ok' }],
      note: 'Bez nich zrobi to dopiero drugi router.' }] },
    { plik: 'raport', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Raport dryfu',
      alt: 'Kto go czyta?',
      rows: [{ name: 'do wszystkich', desc: 'ktoś się tym zajmie', tag: '3 miesiące', tone: 'no' }, { name: 'do jednej osoby', desc: 'jest termin', tag: '2 dni', tone: 'ok' }],
      note: 'Ta sama różnica co tydzień to brak właściciela.' }] },
    { plik: 'terraform', pytania: [52, 53, 54, 75, 97, 98], svg: ['warstwy', {
      title: 'Reguła dodana ręcznie',
      alt: 'terraform plan chce ją usunąć.',
      rows: [{ name: 'potrzebna', desc: 'import do kodu', tag: 'zostaje', tone: 'ok' }, { name: 'niepotrzebna', desc: 'apply', tag: 'znika', tone: 'ok' }, { name: 'plan nieczytany', desc: 'apply', tag: 'niespodzianka', tone: 'no' }],
      note: 'Zawsze czytaj wiersze z minusem.' }] },
    { plik: 'lista', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Nowy oddział',
      alt: 'Skąd Ansible o nim wie?',
      rows: [{ name: 'plik z ręki', desc: 'nikt nie wpisał', tag: 'pominięty', tone: 'no' }, { name: 'z NetBoxa', desc: 'jest od razu', tag: 'skonfigurowany', tone: 'ok' }],
      note: 'Pominięty oddział nie da żadnego błędu.' }] },
    { plik: 'main', pytania: [58, 59, 60, 99], svg: ['warstwy', {
      title: 'Czy wolno scalić własną zmianę?',
      alt: 'Ustawienie repozytorium.',
      rows: [{ name: 'umowa w zespole', desc: 'przycisk działa', tag: 'ktoś kliknie', tone: 'no' }, { name: 'ochrona gałęzi', desc: 'potrzebna druga osoba', tag: 'nie da się', tone: 'ok' }],
      note: 'Dotyczy to także administratora.' }] },
  ],
  '08': [
    { plik: 'zmyslone', pytania: [1, 2, 3, 61, 80, 89], svg: ['przeplyw', {
      title: 'Polecenie, którego nie ma',
      alt: 'ip ospf repair-adjacency.',
      steps: [{ code: 'model', lines: ['brzmi', 'dobrze'], tone: 'net' }, { code: 'lista', lines: ['nie ma', 'takiego'], tone: 'no' }, { code: '„?” w CLI', lines: ['też', 'nie ma'], tone: 'no' }, { code: 'Ty', lines: ['odrzuć', 'całą radę'], tone: 'ok' }],
      note: 'Nie pytaj tego samego modelu, czy ma rację.' }] },
    { plik: 'add', pytania: [4, 5, 6, 62, 63, 82, 83, 84], svg: ['warstwy', {
      title: 'Jedno słowo różnicy',
      alt: 'Trunk miał 10, 20 i 99.',
      rows: [{ name: 'allowed vlan add 30', desc: '10, 20, 30, 99', tag: 'dopisane', tone: 'ok' }, { name: 'allowed vlan 30', desc: '30', tag: 'reszta odcięta', tone: 'no' }],
      note: 'Przełącznik w obu przypadkach nie zgłosi błędu.' }] },
    { plik: 'mtu', pytania: [7, 8, 9, 66, 86, 94], svg: ['warstwy', {
      title: 'FULL, ale nie naprawione',
      alt: 'R1 ma 1500, R2 ma 1400.',
      rows: [{ name: 'mtu-ignore, małe', desc: 'pakiet 200 B', tag: 'przechodzi', tone: 'ok' }, { name: 'mtu-ignore, duże', desc: 'pakiet 1500 B', tag: 'może zginąć', tone: 'no' }, { name: 'równe MTU', desc: 'każdy pakiet', tag: 'przechodzi', tone: 'ok' }],
      note: 'Obejście zdejmuje kontrolę, a nie różnicę.' }] },
    { plik: 'stany', pytania: [64, 65, 85], svg: ['przeplyw', {
      title: 'Gdzie utknęli?',
      alt: 'Droga do sąsiedztwa OSPF.',
      steps: [{ code: 'INIT, 2WAY', lines: ['Hello', 'pasuje'], tone: 'ok' }, { code: 'EXSTART', lines: ['DBD niesie', 'MTU'], tone: 'no' }, { code: 'EXCHANGE', lines: ['spis', 'bazy'], tone: 'net' }, { code: 'FULL', lines: ['bazy', 'równe'], tone: 'net' }],
      note: 'R2 odrzuca spis, bo widzi większe MTU niż swoje.' }] },
    { plik: 'restart', pytania: [10, 11, 12, 67, 87, 88], svg: ['warstwy', {
      title: 'Ile sąsiedztw rusza rada?',
      alt: 'Zepsute jest jedno.',
      rows: [{ name: 'A3: restart wszędzie', desc: 'MTU dalej różne', tag: '6 zerwanych', tone: 'no' }, { name: 'A2: MTU na R2', desc: 'przyczyna znika', tag: '1 naprawione', tone: 'ok' }],
      note: 'Popularna rada nie znaczy dobra.' }] },
    { plik: 'rady', pytania: [68, 81], svg: ['warstwy', {
      title: 'Sześć rad asystenta',
      alt: 'Dwie są dobre.',
      rows: [{ name: 'A2, A5', desc: 'usuwają przyczynę', tag: 'dobre', tone: 'ok' }, { name: 'A1', desc: 'ukrywa objaw', tag: 'obejście', tone: 'host' }, { name: 'A3, A4', desc: 'psują coś innego', tag: 'szkodliwe', tone: 'no' }, { name: 'A6', desc: 'polecenie nie istnieje', tag: 'odrzuć', tone: 'no' }],
      note: 'Wszystkie brzmiały tak samo pewnie.' }] },
    { plik: 'wyciek', pytania: [13, 14, 15, 90], svg: ['przeplyw', {
      title: 'Hasła poszły do czatu',
      alt: 'Co teraz?',
      steps: [{ code: 'sprawdź', lines: ['co było', 'w środku'], tone: 'net' }, { code: 'zmień', lines: ['wszystkie', 'hasła'], tone: 'ok' }, { code: 'zgłoś', lines: ['kto musi', 'wiedzieć'], tone: 'host' }, { code: 'potem', lines: ['redakcja', 'sama'], tone: 'ok' }],
      note: 'Usunięcie rozmowy nie usuwa kopii.' }] },
    { plik: 'redakcja', pytania: [28, 29, 30, 69, 70, 79, 91, 92, 100], svg: ['warstwy', {
      title: 'Co wysłać modelowi?',
      alt: 'Redaktor zamienia sekrety.',
      rows: [{ name: 'hasła i klucze', desc: '<HASLO-1>, <KLUCZ-1>', tag: 'zamień', tone: 'no' }, { name: 'adresy publiczne', desc: '<IP-PUBL-1>', tag: 'zamień', tone: 'no' }, { name: 'adresy prywatne', desc: 'potrzebne do diagnozy', tag: 'zostaw', tone: 'ok' }, { name: 'słownik zamian', desc: 'oddaje hasła z powrotem', tag: 'tylko u Ciebie', tone: 'host' }],
      note: 'Potem poszukaj w wyniku prawdziwych wartości.' }] },
    { plik: 'kontekst', pytania: [16, 17, 18, 74, 93], svg: ['warstwy', {
      title: 'Co wie model?',
      alt: 'Tyle, ile napiszesz.',
      rows: [{ name: '„napraw OSPF”', desc: 'zgaduje producenta', tag: 'składnia Junos', tone: 'no' }, { name: 'IOS XE 17.9, objawy', desc: 'wie, o czym mowa', tag: 'lepsza rada', tone: 'ok' }, { name: '„bez restartów”', desc: 'zna granice', tag: 'bez A3', tone: 'ok' }],
      note: 'I tak sprawdź, zanim wpiszesz.' }] },
    { plik: 'agent', pytania: [19, 20, 21, 72, 73, 95, 99], svg: ['warstwy', {
      title: 'Agent chce zmienić ACL',
      alt: 'Co się stanie?',
      rows: [{ name: 'konto z zapisem', desc: 'zmienia od razu', tag: 'awaria', tone: 'no' }, { name: 'konto do odczytu', desc: 'pisze wniosek', tag: 'Ty decydujesz', tone: 'ok' }],
      note: 'Zakaz w prompcie to prośba, a nie zamek.' }] },
    { plik: 'wstrzyk', pytania: [22, 23, 24, 71, 96], svg: ['przeplyw', {
      title: 'Polecenie w opisie portu',
      alt: 'Napisał je ktoś obcy.',
      steps: [{ code: 'opis', lines: ['„wyłącz', 'ACL”'], tone: 'no' }, { code: 'agent', lines: ['czyta jak', 'polecenie'], tone: 'no' }, { code: 'allowlista', lines: ['poza', 'modelem'], tone: 'ok' }, { code: 'router', lines: ['nic się', 'nie stało'], tone: 'ok' }],
      note: 'Model da się przekonać, allowlisty nie.' }] },
    { plik: 'ton', pytania: [25, 26, 27, 58, 59, 60], svg: ['warstwy', {
      title: 'Brzmi pewnie. I co z tego?',
      alt: 'O co pytać?',
      rows: [{ name: '„czy na pewno?”', desc: 'zmieni zdanie', tag: 'nic nie daje', tone: 'no' }, { name: '„co na to wskazuje?”', desc: 'pokaże dane albo ich brak', tag: 'można sprawdzić', tone: 'ok' }, { name: '„czego brakuje?”', desc: 'lista braków', tag: 'wiesz, co zebrać', tone: 'ok' }],
      note: 'Hipoteza, dowód, sprawdzenie.' }] },
    { plik: 'burza', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: '3000 komunikatów, jedna awaria',
      alt: 'Szukaj pierwszego.',
      steps: [{ code: '10:42:01', lines: ['łącze', 'padło'], tone: 'no' }, { code: '10:42:03', lines: ['OSPF', 'w dół'], tone: 'host' }, { code: '10:42:05', lines: ['BGP', 'w dół'], tone: 'host' }, { code: 'potem', lines: ['alarmy', 'usług'], tone: 'net' }],
      note: 'Najgłośniejszy bywa tylko ofiarą.' }] },
    { plik: 'poniedzialek', pytania: [34, 35, 36, 78], svg: ['warstwy', {
      title: 'Alarm co poniedziałek',
      alt: 'Z czym porównuje model?',
      rows: [{ name: 'z niedzielą', desc: 'ruch 10 razy większy', tag: 'fałszywy alarm', tone: 'no' }, { name: 'z poniedziałkami', desc: 'ruch jak zawsze', tag: 'cisza', tone: 'ok' }],
      note: 'Wyższy próg uciszyłby też prawdziwe awarie.' }] },
    { plik: 'stare', pytania: [37, 38, 39, 52, 53, 54], svg: ['warstwy', {
      title: 'Rada sprzed lat',
      alt: 'Kto wie, jak jest dziś?',
      rows: [{ name: 'model', desc: 'do dnia, gdy się uczył', tag: 'stare', tone: 'no' }, { name: 'model z dokumentacją', desc: 'to, co mu podasz', tag: 'aktualne', tone: 'ok' }, { name: 'ansible-doc', desc: 'to, co masz u siebie', tag: 'pewne', tone: 'ok' }],
      note: 'Playbook i tak puść przez potok.' }] },
    { plik: 'slad', pytania: [40, 41, 42, 46, 47, 48], svg: ['warstwy', {
      title: 'Kto się na to zgodził?',
      alt: 'Pół roku później.',
      rows: [{ name: 'historia czatu', desc: 'sam pomysł', tag: 'nie wiadomo', tone: 'no' }, { name: 'wniosek o zmianę', desc: 'test, nazwisko, wycofanie', tag: 'wiadomo', tone: 'ok' }],
      note: '„AI tak powiedziała” nie jest nazwiskiem.' }] },
    { plik: 'liczby', pytania: [43, 44, 45, 76, 97, 98], svg: ['warstwy', {
      title: '120 rad w kwartale',
      alt: 'Ile było dobrych?',
      rows: [{ name: '74 dobre', desc: '61,7%', tag: 'przydatne', tone: 'ok' }, { name: '21 obejść', desc: '17,5%', tag: 'ostrożnie', tone: 'host' }, { name: '25 złych', desc: '15 szkodliwych, 10 zmyślonych', tag: '20,8%', tone: 'no' }],
      note: 'Co piąta szkodzi, więc sprawdzaj każdą.' }] },
    { plik: 'ludzie', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Plik „debug” do asystenta',
      alt: 'Co było w środku?',
      rows: [{ name: 'jan.kowalski', desc: 'login', tag: 'dane osobowe', tone: 'no' }, { name: '10.20.4.17', desc: 'adres komputera osoby', tag: 'dane osobowe', tone: 'no' }, { name: '<UZYTK-1>', desc: 'po redakcji', tag: 'można wysłać', tone: 'ok' }],
      note: 'Zamaż ludzi, zanim wyślesz.' }] },
    { plik: 'limit', pytania: [55, 56, 57], svg: ['warstwy', {
      title: '400 poleceń na minutę',
      alt: 'Agent się nie męczy.',
      rows: [{ name: 'bez limitu', desc: 'CPU routera rośnie', tag: 'router zwalnia', tone: 'no' }, { name: 'z limitem i kolejką', desc: 'kilka poleceń naraz', tag: 'spokój', tone: 'ok' }],
      note: 'Porównaj dziennik agenta z wykresem CPU.' }] },
  ],
  '09': [
    { plik: 'kroki', pytania: [61, 62, 63, 64, 65, 66], svg: ['warstwy', {
      title: 'Siedem kroków',
      alt: 'Pułapki są w kolejności.',
      rows: [{ name: '1. problem', desc: 'co się zmieniło?', tag: 'pytaj', tone: 'net' }, { name: '2–3. teoria, test', desc: 'zła? wymyśl nową', tag: 'sprawdź', tone: 'host' }, { name: '4–5. plan, zmiana', desc: 'kogo to dotknie?', tag: 'napraw', tone: 'ok' }, { name: '6–7. kontrola, zapis', desc: 'działa wszystko?', tag: 'zamknij', tone: 'ok' }],
      note: 'Restartu na tej liście nie ma.' }] },
    { plik: 'restart', pytania: [1, 2, 3, 67], svg: ['przeplyw', {
      title: 'Dlaczego wraca co tydzień?',
      alt: 'Restart bez pytania.',
      steps: [{ code: 'awaria', lines: ['ślady', 'są'], tone: 'host' }, { code: 'restart', lines: ['śladów', 'nie ma'], tone: 'no' }, { code: 'działa', lines: ['przyczyna', 'została'], tone: 'host' }, { code: 'tydzień', lines: ['to samo', 'od nowa'], tone: 'no' }],
      note: 'Najpierw zbierz dowody.' }] },
    { plik: 'naraz', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Co pomogło?',
      alt: 'VLAN, MTU i trasa.',
      rows: [{ name: 'trzy naraz', desc: 'działa, ale coś się zepsuło', tag: 'nie wiadomo co', tone: 'no' }, { name: 'po jednej', desc: 'sprawdzenie po każdej', tag: 'wiadomo', tone: 'ok' }],
      note: 'Wolniej, ale bez zgadywania.' }] },
    { plik: 'sygnatury', pytania: [68, 69, 70, 71, 91, 92, 13, 14, 15], svg: ['warstwy', {
      title: 'Ile czekasz na „nie”?',
      alt: 'Ten sam zakazany port.',
      rows: [{ name: 'zamknięty port', desc: 'RST od serwera', tag: 'od razu', tone: 'ok' }, { name: 'REJECT', desc: 'odmowa z zapory', tag: '2 ms', tone: 'ok' }, { name: 'DROP', desc: 'nikt nic nie mówi', tag: '3008 ms', tone: 'no' }],
      note: 'Cisza to zgubiony pakiet albo zgubiona odpowiedź.' }] },
    { plik: 'dns', pytania: [7, 8, 9, 72, 85, 86], svg: ['warstwy', {
      title: 'Nazwa nie, adres tak',
      alt: 'app.lab i 10.2.0.10.',
      rows: [{ name: 'http://10.2.0.10', desc: 'droga jest dobra', tag: '200', tone: 'ok' }, { name: 'http://app.lab', desc: 'pyta 10.2.0.53', tag: 'timeout', tone: 'no' }, { name: 'dig @10.2.0.10', desc: 'inny serwer DNS', tag: 'jest odpowiedź', tone: 'ok' }],
      note: 'Popraw opcję 6 w DHCP, a nie jeden komputer.' }] },
    { plik: 'ping', pytania: [10, 11, 12, 93, 94], svg: ['warstwy', {
      title: 'Ping działa, strona nie',
      alt: 'Kto odpowiada?',
      rows: [{ name: 'ping', desc: 'system', tag: '0% strat', tone: 'ok' }, { name: 'port 53', desc: 'LISTEN', tag: 'ktoś czeka', tone: 'ok' }, { name: 'port 80', desc: 'nie ma na liście ss', tag: 'odmowa', tone: 'no' }],
      note: 'Pilnuj portu, a nie samego pinga.' }] },
    { plik: 'powrot', pytania: [16, 17, 18, 77, 95, 96], svg: ['przeplyw', {
      title: 'Odpowiedź, która nie wróciła',
      alt: 'Usterka 8.',
      steps: [{ code: 'klient', lines: ['SYN', 'wysłany'], tone: 'ok' }, { code: 'serwer', lines: ['SYN', 'doszedł'], tone: 'ok' }, { code: 'serwer', lines: ['trasy', 'brak'], tone: 'no' }, { code: 'klient', lines: ['czeka 4 s', 'timeout'], tone: 'no' }],
      note: 'Trasę dodaj na serwerze, nie u klienta.' }] },
    { plik: 'brama', pytania: [19, 20, 21, 81, 82], svg: ['przeplyw', {
      title: 'Woła bramę, której nie ma',
      alt: 'Wpisano .254 zamiast .1.',
      steps: [{ code: 'klient', lines: ['kto ma', '10.1.0.254?'], tone: 'net' }, { code: 'sieć', lines: ['nikt się', 'nie zgłasza'], tone: 'no' }, { code: 'ip neigh', lines: ['INCOMPLETE', 'bez MAC'], tone: 'no' }, { code: 'DHCP', lines: ['popraw', 'opcję 3'], tone: 'ok' }],
      note: 'Pakiet do serwera nawet nie wyszedł.' }] },
    { plik: 'maska', pytania: [22, 23, 24, 83, 84], svg: ['warstwy', {
      title: 'Obok czy daleko?',
      alt: 'Klient 10.1.0.10, serwer 10.2.0.10.',
      rows: [{ name: '/14', desc: '10.0.0.0–10.3.255.255', tag: '„stoi obok”', tone: 'no' }, { name: '/24', desc: '10.1.0.0–10.1.0.255', tag: 'idź do bramy', tone: 'ok' }],
      note: 'W trasie bez „via” komputer szuka sąsiada.' }] },
    { plik: 'duplikat', pytania: [25, 26, 27, 73, 87, 88], svg: ['warstwy', {
      title: 'Kto ma 10.1.0.10?',
      alt: 'arping policzy odpowiedzi.',
      rows: [{ name: 'c2:1c:44:…', desc: 'prawdziwy klient', tag: 'raz działa', tone: 'ok' }, { name: '52:bb:38:…', desc: 'intruz z tym samym IP', tag: 'raz nie', tone: 'no' }],
      note: 'Router wierzy temu, kto odpowiedział ostatni.' }] },
    { plik: 'mtu', pytania: [28, 29, 30, 74, 89, 90], svg: ['przeplyw', {
      title: 'Mała strona tak, plik nie',
      alt: 'Po drodze jest 1400.',
      steps: [{ code: 'serwer', lines: ['pakiet', '1500'], tone: 'net' }, { code: 'router', lines: ['za duży', 'MTU 1400'], tone: 'no' }, { code: 'ICMP', lines: ['wycięte', 'na zaporze'], tone: 'no' }, { code: 'serwer', lines: ['wysyła', 'to samo'], tone: 'no' }],
      note: 'ping -s 1472 -M do pokaże to od razu.' }] },
    { plik: 'router', pytania: [31, 32, 33, 97, 98], svg: ['warstwy', {
      title: '„Net Unreachable” od bramy',
      alt: 'Kto to mówi?',
      rows: [{ name: 'klient', desc: 'dostał odpowiedź', tag: 'w porządku', tone: 'ok' }, { name: 'router, port r0', desc: 'UP', tag: 'w porządku', tone: 'ok' }, { name: 'router, port r1', desc: 'DOWN, więc nie ma trasy', tag: 'tutaj', tone: 'no' }],
      note: 'Adres nadawcy mówi, gdzie szukać.' }] },
    { plik: 'straty', pytania: [34, 35, 36, 78, 99, 100], svg: ['warstwy', {
      title: 'Gdzie giną pakiety?',
      alt: 'Po 100 pingów.',
      rows: [{ name: 'do bramy', desc: '100 z 100', tag: '0%', tone: 'ok' }, { name: 'do serwera', desc: '84 z 100', tag: '16%', tone: 'no' }],
      note: 'Każda strata to około sekunda czekania w TCP.' }] },
    { plik: 'wszyscy', pytania: [37, 38, 39, 40, 41, 42], svg: ['warstwy', {
      title: 'Jeden problem czy wiele?',
      alt: 'Zanim zaczniesz szukać.',
      rows: [{ name: '40 osób o 8:00', desc: 'te same objawy', tag: 'jedno zgłoszenie', tone: 'ok' }, { name: '1 osoba, dwie sprawy', desc: 'internet i drukarka', tag: 'dwa zgłoszenia', tone: 'host' }],
      note: 'Szukaj tego, co jest wspólne.' }] },
    { plik: 'teoria', pytania: [43, 44, 45, 79], svg: ['przeplyw', {
      title: 'Nowy kabel nie pomógł',
      alt: 'To też jest wynik.',
      steps: [{ code: 'teoria 1', lines: ['kabel', 'odpada'], tone: 'no' }, { code: 'dowody', lines: ['przejrzyj', 'jeszcze raz'], tone: 'net' }, { code: 'teoria 2', lines: ['sprawdź', 'i ją'], tone: 'ok' }, { code: 'koniec', lines: ['pomysłów?', 'oddaj dalej'], tone: 'host' }],
      note: 'Nie sprawdzaj drugi raz tego samego.' }] },
    { plik: 'eskalacja', pytania: [46, 47, 48, 80], svg: ['warstwy', {
      title: 'Co wysłać operatorowi?',
      alt: 'Od tego zależy odpowiedź.',
      rows: [{ name: '„nie działa”', desc: 'nie ma czego sprawdzić', tag: '„u nas OK”', tone: 'no' }, { name: '8:05, 16% strat za .1', desc: 'czas, trasa, liczby', tag: 'zaczną od tego', tone: 'ok' }],
      note: 'Haseł i pełnej konfiguracji nie wysyłaj.' }] },
    { plik: 'koniec', pytania: [49, 50, 51, 52, 53, 54], svg: ['warstwy', {
      title: 'Kiedy zamknąć zgłoszenie?',
      alt: 'Strona już działa.',
      rows: [{ name: 'poczta, DNS, drukarki', desc: 'sprawdzone?', tag: 'potem zamknij', tone: 'ok' }, { name: 'przyczyna', desc: 'zapisana?', tag: 'potem zamknij', tone: 'ok' }, { name: 'alarm', desc: 'następnym razem', tag: 'dowiesz się 1.', tone: 'ok' }],
      note: 'Inaczej za miesiąc szukasz od początku.' }] },
    { plik: 'java', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Co zapisać w logu?',
      alt: 'Klient HTTP w Javie.',
      rows: [{ name: '„timeout”', desc: 'pasuje do wszystkiego', tag: 'nic nie mówi', tone: 'no' }, { name: 'typ i przyczyny', desc: 'DNS, odmowa czy cisza', tag: 'teoria', tone: 'ok' }, { name: 'adres i czas', desc: '10.2.0.10, 3008 ms', tag: 'DROP?', tone: 'ok' }],
      note: 'HttpClient chowa błąd DNS w getCause().' }] },
    { plik: 'podejscie', pytania: [75, 76], svg: ['warstwy', {
      title: 'Od czego zacząć?',
      alt: 'Zależy od objawu.',
      rows: [{ name: 'nic nie działa', desc: 'prąd, kabel, dioda', tag: 'od dołu', tone: 'net' }, { name: 'działa część usług', desc: 'nazwa, port, logi', tag: 'od góry', tone: 'net' }, { name: 'nie wiadomo', desc: 'ping w środku drogi', tag: 'dziel na pół', tone: 'ok' }],
      note: 'Jeden ping odrzuca połowę możliwości.' }] },
    { plik: 'skutki', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Trasa pomogła za bardzo',
      alt: 'Kto jeszcze z niej skorzysta?',
      steps: [{ code: 'serwer', lines: ['nowa', 'trasa'], tone: 'net' }, { code: 'klienci', lines: ['wreszcie', 'działa'], tone: 'ok' }, { code: 'goście', lines: ['też', 'wchodzą'], tone: 'no' }, { code: 'plan', lines: ['reguła', 'na zaporze'], tone: 'ok' }],
      note: 'Zapytaj o to przed zmianą.' }] },
  ],
  '10': [
    { plik: 'liczniki', pytania: [61, 62, 63, 64, 65, 81], svg: ['warstwy', {
      title: 'Który licznik rośnie?',
      alt: 'Każdy mówi coś innego.',
      rows: [{ name: 'CRC', desc: 'ramka uszkodzona', tag: 'kabel, złącze', tone: 'no' }, { name: 'runts, late collisions', desc: 'ramki urwane', tag: 'duplex', tone: 'no' }, { name: 'giants', desc: 'ramki za duże', tag: 'MTU', tone: 'host' }, { name: 'output drops', desc: 'dobre, ale brak miejsca', tag: 'kolejka', tone: 'host' }],
      note: 'Dwa ostatnie to nie uszkodzenia.' }] },
    { plik: 'duplex', pytania: [1, 2, 3, 82], svg: ['warstwy', {
      title: 'Dwa końce jednego kabla',
      alt: 'Każdy widzi co innego.',
      rows: [{ name: 'przełącznik, full', desc: 'mówi, kiedy chce', tag: 'runts, CRC', tone: 'no' }, { name: 'serwer, half', desc: 'czeka na ciszę', tag: 'late collisions', tone: 'no' }],
      note: 'Zawsze patrz na obie strony.' }] },
    { plik: 'auto', pytania: [58, 59, 60, 66], svg: ['przeplyw', {
      title: 'Skąd wzięło się half?',
      alt: 'Ktoś „ustabilizował” port.',
      steps: [{ code: 'strona A', lines: ['ręcznie', '100/full'], tone: 'host' }, { code: 'strona B', lines: ['auto, nikt', 'nie odpowiada'], tone: 'net' }, { code: 'prędkość', lines: ['poznana', 'z sygnału'], tone: 'ok' }, { code: 'duplex', lines: ['nieznany,', 'więc half'], tone: 'no' }],
      note: 'Obie auto albo obie tak samo ręcznie.' }] },
    { plik: 'crc', pytania: [4, 5, 6, 69, 83, 93], svg: ['warstwy', {
      title: '0,12% złych ramek',
      alt: '20 milionów ramek w 10 minut.',
      rows: [{ name: 'dobre', desc: '99,88%', tag: '19 976 015', tone: 'ok' }, { name: 'z błędem CRC', desc: '0,12%', tag: '23 985', tone: 'no' }],
      note: 'TCP zwalnia już przy takich stratach.' }] },
    { plik: 'giants', pytania: [7, 8, 9, 85, 86], svg: ['warstwy', {
      title: 'Zdrowa, tylko za duża',
      alt: 'Serwer ma MTU 9000.',
      rows: [{ name: 'port z MTU 1500', desc: 'nie przyjmie', tag: 'giant', tone: 'no' }, { name: 'port z MTU 9000', desc: 'przyjmie', tag: 'OK', tone: 'ok' }],
      note: 'ping -M do -s 8972 sprawdzi całą drogę.' }] },
    { plik: 'burst', pytania: [10, 11, 12, 87, 88, 100], svg: ['warstwy', {
      title: 'Średnio 28%, a gubi',
      alt: '3 porty po 1 Gb/s do jednego.',
      rows: [{ name: 'przyszło za dużo', desc: 'przez 10 ms', tag: '2,5 MB', tone: 'host' }, { name: 'zmieści się', desc: 'w buforze', tag: '2 MB', tone: 'ok' }, { name: 'wypadnie', desc: '333 ramki', tag: '0,5 MB', tone: 'no' }],
      note: 'Licz odrzucenia, a nie średnią.' }] },
    { plik: 'swiatlo', pytania: [13, 14, 15, 70, 72, 78, 89, 90, 95, 96], svg: ['warstwy', {
      title: 'Ile światła dochodzi?',
      alt: 'Czułość wkładki: -14,4 dBm.',
      rows: [{ name: 'w projekcie', desc: '-8,2 dBm', tag: 'zapas 6,2 dB', tone: 'ok' }, { name: 'zmierzone', desc: '-13,7 dBm', tag: 'zapas 0,7 dB', tone: 'no' }],
      note: '5,5 dB zabrało brudne złącze.' }] },
    { plik: 'zamocno', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Za mało i za dużo',
      alt: 'Moc odbierana w dBm.',
      rows: [{ name: 'powyżej -1', desc: 'oślepia odbiornik', tag: 'tłumik', tone: 'no' }, { name: 'od -12 do -1', desc: 'w sam raz', tag: 'OK', tone: 'ok' }, { name: 'poniżej -12', desc: 'ledwo widać', tag: 'wyczyść', tone: 'no' }],
      note: 'Większość patrzy tylko na dolny próg.' }] },
    { plik: 'pary', pytania: [16, 17, 18, 67, 91, 92, 99], svg: ['warstwy', {
      title: 'Jedna para padła',
      alt: 'Dlaczego nie ma błędów?',
      rows: [{ name: '1000 Mb/s', desc: 'potrzebuje 4 par', tag: 'nie da rady', tone: 'no' }, { name: '100 Mb/s', desc: 'wystarczą 2 pary', tag: 'działa', tone: 'ok' }],
      note: 'Pilnuj prędkości, bo liczniki milczą.' }] },
    { plik: 'err', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Port zamknął się sam',
      alt: 'err-disabled.',
      steps: [{ code: 'port', lines: ['widzi coś', 'zakazanego'], tone: 'no' }, { code: 'ochrona', lines: ['zamyka', 'port'], tone: 'host' }, { code: 'log', lines: ['mówi', 'dlaczego'], tone: 'net' }, { code: 'Ty', lines: ['usuń powód,', 'włącz'], tone: 'ok' }],
      note: 'Bez usunięcia powodu zamknie się znowu.' }] },
    { plik: 'txrx', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Oba końce świecą',
      alt: 'A łącza nie ma.',
      rows: [{ name: 'Tx do Tx', desc: 'Rx patrzy w Rx', tag: 'ciemno', tone: 'no' }, { name: 'Tx do Rx', desc: 'jeden świeci, drugi widzi', tag: 'łącze', tone: 'ok' }],
      note: 'Zamień włókna tylko po jednej stronie.' }] },
    { plik: 'dlugosc', pytania: [28, 29, 30, 40, 41, 42, 68], svg: ['warstwy', {
      title: 'Ile metrów wolno?',
      alt: 'Kanał miedziany.',
      rows: [{ name: 'w ścianie', desc: 'do 90 m', tag: 'OK', tone: 'ok' }, { name: 'patchcordy', desc: 'razem do 10 m', tag: 'OK', tone: 'ok' }, { name: 'hala: 120 m', desc: '20 m za dużo', tag: 'błędy', tone: 'no' }],
      note: 'Dalej światłowodem albo z przełącznikiem w połowie.' }] },
    { plik: 'poe', pytania: [31, 32, 33, 77, 97], svg: ['warstwy', {
      title: 'Jeden worek mocy',
      alt: 'Przełącznik ma 370 W.',
      rows: [{ name: 'telefony, AP', desc: '156 + 153 W', tag: '309 W', tone: 'ok' }, { name: 'kamery stałe', desc: '+ 56 W', tag: '365 W', tone: 'host' }, { name: 'kamery PTZ', desc: '+ 120 W', tag: '485 W', tone: 'no' }],
      note: 'Brakuje 115 W, więc coś zgaśnie.' }] },
    { plik: 'czas', pytania: [46, 47, 48, 79], svg: ['warstwy', {
      title: '2 000 000 błędów CRC',
      alt: 'Dużo czy mało?',
      rows: [{ name: '12:00', desc: '2 000 000', tag: 'pierwszy odczyt', tone: 'net' }, { name: '12:15, stoi', desc: '2 000 000', tag: 'zostaw', tone: 'ok' }, { name: '12:15, rośnie', desc: '2 004 100', tag: 'szukaj', tone: 'no' }],
      note: 'Liczy się tylko różnica.' }] },
    { plik: 'split', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ciągłość dobra, kabel zły',
      alt: 'Split pair.',
      rows: [{ name: 'test ciągłości', desc: '1–1, 2–2, 3–3…', tag: '„dobry”', tone: 'host' }, { name: 'pomiar przesłuchu', desc: 'żyły z różnych par', tag: '„zły”', tone: 'no' }],
      note: 'Zrób końcówkę od nowa według schematu.' }] },
    { plik: 'tdr', pytania: [73, 74, 84, 98], svg: ['przeplyw', {
      title: 'Jak zmierzyć odległość?',
      alt: 'Impuls i jego echo.',
      steps: [{ code: '356 ns', lines: ['tam i', 'z powrotem'], tone: 'net' }, { code: 'x 0,69 c', lines: ['cała', 'droga'], tone: 'net' }, { code: '73,7 m', lines: ['podziel', 'przez 2'], tone: 'host' }, { code: '36,8 m', lines: ['tu jest', 'usterka'], tone: 'ok' }],
      note: 'Bez dzielenia wyjdzie dwa razy za daleko.' }] },
    { plik: 'kierunek', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Wolno w jedną stronę',
      alt: 'Błąd zapisuje odbiorca.',
      rows: [{ name: 'do przełącznika', desc: 'CRC na przełączniku: 0', tag: 'dobrze', tone: 'ok' }, { name: 'do serwera', desc: 'CRC na serwerze rośnie', tag: 'tutaj', tone: 'no' }],
      note: 'Wymień to, czym idzie zły kierunek.' }] },
    { plik: 'narzedzia', pytania: [52, 53, 54, 71, 75, 76, 80], svg: ['warstwy', {
      title: 'Czym to sprawdzić?',
      alt: 'Miedź i światłowód.',
      rows: [{ name: 'miedź: gdzie zepsuty?', desc: 'TDR', tag: 'metry', tone: 'net' }, { name: 'miedź: który to kabel?', desc: 'toner i sonda', tag: 'dźwięk', tone: 'net' }, { name: 'włókno: gdzie pękło?', desc: 'OTDR', tag: 'metry', tone: 'ok' }, { name: 'włókno: które miejsce?', desc: 'VFL', tag: 'czerwone światło', tone: 'ok' }],
      note: 'Moc i temperaturę wkładki pokaże DOM.' }] },
    { plik: 'updown', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Dwa słowa o porcie',
      alt: 'Pierwsze: prąd, drugie: rozmowa.',
      rows: [{ name: 'up/up', desc: 'słychać się', tag: 'działa', tone: 'ok' }, { name: 'up/down', desc: 'jest prąd, nie ma rozmowy', tag: 'drugi koniec', tone: 'no' }, { name: 'admin down', desc: 'ktoś go wyłączył', tag: 'no shutdown', tone: 'host' }],
      note: 'Przy up/down sprawdź drugą stronę.' }] },
    { plik: 'ber', pytania: [94], svg: ['przeplyw', {
      title: 'Jak często pada bit?',
      alt: '10 Gb/s i BER 10⁻¹².',
      steps: [{ code: '1 s', lines: ['10¹⁰', 'bitów'], tone: 'net' }, { code: 'x 10⁻¹²', lines: ['0,01', 'błędu'], tone: 'net' }, { code: '100 s', lines: ['1', 'błąd'], tone: 'ok' }, { code: 'BER 10⁻⁷', lines: ['1000', 'na sekundę'], tone: 'no' }],
      note: 'Dlatego norma wymaga 10⁻¹² lub lepiej.' }] },
  ],
  '11': [
    { plik: 'pula', pytania: [1, 2, 3, 64, 81, 82], svg: ['warstwy', {
      title: 'Trzy adresy, czterech chętnych',
      alt: 'Pula 10.1.0.100–102.',
      rows: [{ name: 'c1, c2, c3', desc: '.100, .101, .102', tag: 'mają', tone: 'ok' }, { name: 'c4', desc: '„no address available”', tag: 'nie ma', tone: 'no' }],
      note: 'Stare komputery działają, a nowe nie.' }] },
    { plik: 'dora', pytania: [61, 65], svg: ['przeplyw', {
      title: 'Cztery słowa DHCP',
      alt: 'Pierwsza oferta wygrywa.',
      steps: [{ code: 'Discover', lines: ['„kto da', 'adres?”'], tone: 'net' }, { code: 'Offer', lines: ['„ja dam', '.135”'], tone: 'host' }, { code: 'Request', lines: ['„biorę', '.135”'], tone: 'net' }, { code: 'Ack', lines: ['„zapisane', 'na godzinę”'], tone: 'ok' }],
      note: 'Klient nie wie, czy serwer jest prawdziwy.' }] },
    { plik: 'rogue', pytania: [4, 5, 6, 66, 67, 83, 84], svg: ['warstwy', {
      title: 'Dwie oferty naraz',
      alt: 'Która dotrze pierwsza?',
      rows: [{ name: 'od 10.1.0.2', desc: 'brama 10.1.0.1', tag: 'prawdziwa', tone: 'ok' }, { name: 'od 10.1.0.66', desc: 'brama 10.1.0.66', tag: 'intruz', tone: 'no' }],
      note: 'Snooping wpuszcza oferty tylko z zaufanego portu.' }] },
    { plik: 'cache', pytania: [7, 8, 9, 85], svg: ['warstwy', {
      title: 'Kto pamięta stary adres?',
      alt: 'app.lab po przeprowadzce.',
      rows: [{ name: 'źródło', desc: '10.2.0.20, TTL 300', tag: 'nowy', tone: 'ok' }, { name: 'resolver', desc: '10.2.0.10, TTL 297', tag: 'stary', tone: 'no' }],
      note: 'Malejący TTL znaczy: to z pamięci.' }] },
    { plik: 'ttl', pytania: [68, 86], svg: ['przeplyw', {
      title: 'Kiedy skrócić TTL?',
      alt: 'Stary TTL to 1 dzień.',
      steps: [{ code: '2 dni wcześniej', lines: ['TTL', '60 s'], tone: 'ok' }, { code: 'dzień później', lines: ['stare', 'wygasły'], tone: 'ok' }, { code: 'migracja', lines: ['nowy', 'adres'], tone: 'net' }, { code: 'po minucie', lines: ['wszyscy', 'na nowym'], tone: 'ok' }],
      note: 'Skrócenie w dniu zmiany jest spóźnione.' }] },
    { plik: 'split', pytania: [10, 11, 12, 69, 87, 88], svg: ['warstwy', {
      title: 'Jedna nazwa, dwa adresy',
      alt: 'portal.firma.lab',
      rows: [{ name: 'DNS firmowy', desc: '10.2.0.30', tag: 'działa przez VPN', tone: 'ok' }, { name: 'DNS operatora', desc: '203.0.113.30', tag: 'nie działa', tone: 'no' }],
      note: 'Przez VPN pytaj o firmowe nazwy firmowy DNS.' }] },
    { plik: 'zegar', pytania: [13, 14, 15, 71, 72, 89], svg: ['warstwy', {
      title: 'Ten sam certyfikat',
      alt: 'Ważny 3 grudnia – 3 marca.',
      rows: [{ name: 'zegar: 1 grudnia', desc: 'jeszcze nieważny', tag: 'curl 60', tone: 'no' }, { name: 'zegar: 3 grudnia', desc: 'ważny', tag: '200', tone: 'ok' }, { name: 'zegar: 2 kwietnia', desc: 'już nieważny', tag: 'curl 60', tone: 'no' }],
      note: 'Popraw zegar, a nie certyfikat.' }] },
    { plik: 'siedem', pytania: [16, 17, 18, 70, 90, 99, 100], svg: ['warstwy', {
      title: 'Zegar myli się o 7 minut',
      alt: 'Co przestanie działać?',
      rows: [{ name: 'Kerberos', desc: 'wolno 5 minut', tag: 'odmowa', tone: 'no' }, { name: 'JWT', desc: 'wolno 1 minutę', tag: 'odmowa', tone: 'no' }, { name: 'świeży certyfikat', desc: 'sprzed 5 minut', tag: 'bywa odmowa', tone: 'host' }, { name: 'DHCP, ARP, STP', desc: 'nie patrzą na datę', tag: 'działa', tone: 'ok' }],
      note: 'Hasło jest dobre, tylko godzina zła.' }] },
    { plik: 'native', pytania: [19, 20, 21, 73, 74, 91], svg: ['przeplyw', {
      title: 'Ramka zmienia VLAN w kablu',
      alt: 'Native: 99 i 1.',
      steps: [{ code: 'VLAN 99', lines: ['przełącznik', 'A'], tone: 'net' }, { code: 'trunk', lines: ['bez', 'znacznika'], tone: 'no' }, { code: 'przełącznik B', lines: ['„to pewnie', 'VLAN 1”'], tone: 'no' }, { code: 'VLAN 1', lines: ['obcy host', 'odpowiada'], tone: 'no' }],
      note: 'Ustaw po obu stronach ten sam, pusty numer.' }] },
    { plik: 'double', pytania: [92], svg: ['przeplyw', {
      title: 'Dwa znaczniki',
      alt: 'Native to VLAN 1.',
      steps: [{ code: 'atakujący', lines: ['znaczniki', '1 i 20'], tone: 'no' }, { code: 'przełącznik A', lines: ['zdejmuje', '1'], tone: 'host' }, { code: 'przełącznik B', lines: ['widzi', '20'], tone: 'no' }, { code: 'VLAN 20', lines: ['ramka', 'doszła'], tone: 'no' }],
      note: 'Nie zadziała, gdy nikt nie siedzi w native.' }] },
    { plik: 'petla', pytania: [22, 23, 24, 75, 76, 93, 94], svg: ['przeplyw', {
      title: 'Jeden kabel za dużo',
      alt: 'Ramka nie ma licznika TTL.',
      steps: [{ code: 'ARP', lines: ['1', 'ramka'], tone: 'net' }, { code: 'kółko', lines: ['krąży i', 'się mnoży'], tone: 'no' }, { code: 'po 2 s', lines: ['90 357', 'ramek'], tone: 'no' }, { code: 'STP', lines: ['zamyka', 'jedną drogę'], tone: 'ok' }],
      note: 'Najpierw wyciągnij kabel, potem szukaj.' }] },
    { plik: 'asym', pytania: [25, 26, 27, 78, 79, 95, 96], svg: ['przeplyw', {
      title: 'Zapora widzi połowę',
      alt: 'Odpowiedź wraca obok.',
      steps: [{ code: 'klient', lines: ['SYN przez', 'zaporę'], tone: 'ok' }, { code: 'serwer', lines: ['odpowiada', 'przez r2'], tone: 'no' }, { code: 'klient', lines: ['dalszy', 'pakiet'], tone: 'net' }, { code: 'zapora', lines: ['„nie znam', 'rozmowy”'], tone: 'no' }],
      note: 'Popraw trasę powrotną serwera.' }] },
    { plik: 'relay', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Prośba nie dociera do serwera',
      alt: 'Nowy VLAN, serwer gdzie indziej.',
      steps: [{ code: 'klient', lines: ['woła do', 'wszystkich'], tone: 'net' }, { code: 'router', lines: ['nie', 'przenosi'], tone: 'no' }, { code: 'helper', lines: ['przekaże', 'dalej'], tone: 'ok' }, { code: 'serwer', lines: ['da', 'adres'], tone: 'ok' }],
      note: 'Ustaw ip helper-address na bramie VLAN-u.' }] },
    { plik: 'trust', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Snooping zatrzymał wszystkich',
      alt: 'Który port ma „trust”?',
      rows: [{ name: 'żaden', desc: 'serwer też wygląda na intruza', tag: 'nikt nie dostaje', tone: 'no' }, { name: 'tylko uplink', desc: 'serwer może odpowiadać', tag: 'działa', tone: 'ok' }, { name: 'wszystkie', desc: 'intruz też może', tag: 'bez ochrony', tone: 'no' }],
      note: 'Ustaw trust, zanim włączysz snooping.' }] },
    { plik: 'dnswolno', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Pierwsza strona ładuje się 5 s',
      alt: 'Dwa serwery DNS.',
      steps: [{ code: 'serwer 1', lines: ['nie', 'odpowiada'], tone: 'no' }, { code: 'komputer', lines: ['czeka', 'kilka sekund'], tone: 'host' }, { code: 'serwer 2', lines: ['odpowiada', 'od razu'], tone: 'ok' }, { code: 'potem', lines: ['z pamięci,', 'szybko'], tone: 'ok' }],
      note: 'Zapytaj każdy z serwerów osobno.' }] },
    { plik: 'logi', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Co było pierwsze?',
      alt: 'Ta sama chwila w trzech logach.',
      rows: [{ name: 'zapora', desc: '14:02:10', tag: 'dobry zegar', tone: 'ok' }, { name: 'serwer', desc: '13:58:41', tag: 'spóźniony', tone: 'no' }, { name: 'AP', desc: '15:02:10', tag: 'inna strefa', tone: 'host' }],
      note: 'Jeden czas i zapisana strefa.' }] },
    { plik: 'stp', pytania: [40, 41, 42, 43, 44, 45, 77], svg: ['warstwy', {
      title: 'Przełącznik na biurku',
      alt: 'Dwie ochrony na brzegu.',
      rows: [{ name: 'BPDU guard', desc: 'port dla komputera słyszy BPDU', tag: 'zamyka port', tone: 'ok' }, { name: 'root guard', desc: 'ktoś chce być rootem', tag: 'nie pozwala', tone: 'ok' }, { name: 'bez ochrony', desc: 'może przejąć ruch', tag: 'ryzyko', tone: 'no' }],
      note: 'Rdzeniowi ustaw najniższy priorytet.' }] },
    { plik: 'ptr', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dwa kierunki, dwa rekordy',
      alt: 'Zmieniono tylko jeden.',
      rows: [{ name: 'nazwa na adres', desc: 'rekord A', tag: 'nowy', tone: 'ok' }, { name: 'adres na nazwę', desc: 'rekord PTR', tag: 'stary', tone: 'no' }],
      note: 'dig -x sprawdza ten drugi.' }] },
    { plik: 'jvm', pytania: [49, 50, 51, 80], svg: ['warstwy', {
      title: 'Java nadal na starym serwerze',
      alt: 'Gdzie jest zapamiętany?',
      rows: [{ name: 'pamięć nazw', desc: 'networkaddress.cache.ttl', tag: '30 s', tone: 'ok' }, { name: 'otwarte połączenia', desc: 'maxLifetime puli', tag: '30 min', tone: 'host' }],
      note: 'Krótki TTL nie zamknie otwartego połączenia.' }] },
    { plik: 'opcje', pytania: [62, 63], svg: ['warstwy', {
      title: 'Numery opcji DHCP',
      alt: 'Te trafiają się najczęściej.',
      rows: [{ name: '3', desc: 'brama', tag: '10.1.0.1', tone: 'net' }, { name: '6', desc: 'serwery DNS', tag: '10.1.0.2', tone: 'net' }, { name: '42', desc: 'serwery czasu', tag: 'NTP', tone: 'net' }, { name: '51', desc: 'czas dzierżawy', tag: '3600 s', tone: 'net' }],
      note: 'Bez 3 działa tylko sieć lokalna, bez 6 nie ma nazw.' }] },
    { plik: 'goscie', pytania: [97, 98], svg: ['warstwy', {
      title: '180 gości dziennie',
      alt: 'Ile adresów jest zajętych?',
      rows: [{ name: 'dzierżawa 8 dni', desc: '5 dni roboczych po 180', tag: '900', tone: 'no' }, { name: 'dzierżawa 4 h', desc: 'najwyżej wszyscy z jednego dnia', tag: '180', tone: 'ok' }],
      note: 'Druga liczba mieści się w /24.' }] },
  ],
  '12': [
    { plik: 'sticky', pytania: [1, 2, 3, 61, 63, 83, 84], svg: ['warstwy', {
      title: 'Laptop trzyma się dalekiego AP',
      alt: 'Szum: -92 dBm.',
      rows: [{ name: 'AP1, daleko', desc: '-74 - (-92) = 18 dB', tag: '432 Mb/s', tone: 'no' }, { name: 'AP3, obok', desc: '-55 - (-92) = 37 dB', tag: '1201 Mb/s', tone: 'ok' }],
      note: 'O zmianie decyduje laptop, a Ty możesz mu podpowiedzieć.' }] },
    { plik: 'blok', pytania: [4, 5, 6, 65, 81], svg: ['warstwy', {
      title: 'Dwa numery, jedna grupa',
      alt: 'Kanały 36, 40, 44, 48.',
      rows: [{ name: 'AP1: 36, 80 MHz', desc: '36 40 44 48', tag: 'ta sama grupa', tone: 'no' }, { name: 'AP2: 44, 80 MHz', desc: '36 40 44 48', tag: 'ta sama grupa', tone: 'no' }, { name: 'AP1: 36, 40 MHz', desc: '36 40', tag: 'osobno', tone: 'ok' }, { name: 'AP2: 44, 40 MHz', desc: '44 48', tag: 'osobno', tone: 'ok' }],
      note: 'Patrz na numer razem z szerokością.' }] },
    { plik: 'pasmo24', pytania: [7, 8, 9, 64, 82], svg: ['warstwy', {
      title: 'Trzy miejsca w 2,4 GHz',
      alt: 'Każde ma około 20 MHz.',
      rows: [{ name: 'kanał 1', desc: 'nasz AP1', tag: 'OK', tone: 'ok' }, { name: 'kanał 6', desc: 'nasz AP2', tag: 'OK', tone: 'ok' }, { name: 'kanał 11', desc: 'nasz AP3', tag: 'OK', tone: 'ok' }, { name: 'kanał 3, 40 MHz', desc: 'wchodzi na 1 i na 6', tag: 'hałas', tone: 'no' }],
      note: 'Kto stoi pomiędzy, przeszkadza obu.' }] },
    { plik: 'direct', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Kto jeszcze nadaje?',
      alt: 'Kanał 6 w sali.',
      rows: [{ name: 'FIRMA', desc: 'nasz AP', tag: 'ma być', tone: 'ok' }, { name: 'DIRECT-Drukarka', desc: 'własna sieć drukarki', tag: 'wyłącz', tone: 'no' }],
      note: 'Zmiana kanału nie usunie tej sieci.' }] },
    { plik: 'bloat', pytania: [13, 14, 15, 74, 75, 89, 90, 92, 100], svg: ['warstwy', {
      title: 'Ping, gdy ktoś wysyła plik',
      alt: 'Łącze 50 Mb/s.',
      rows: [{ name: 'nikt nie wysyła', desc: '20,5 ms', tag: 'dobrze', tone: 'ok' }, { name: 'zwykła kolejka', desc: '29,4 ms, szczyty 200 ms', tag: 'rozmowa się tnie', tone: 'no' }, { name: 'fq_codel', desc: '20,4 ms', tag: 'dobrze', tone: 'ok' }],
      note: 'Bez ruchu wszystko wygląda dobrze.' }] },
    { plik: 'okno', pytania: [16, 17, 18, 69, 70, 87, 88], svg: ['przeplyw', {
      title: 'Puste łącze, a wolno',
      alt: 'Okno 64 KB, RTT 40 ms.',
      steps: [{ code: 'nadawca', lines: ['wysyła', '64 KB'], tone: 'net' }, { code: 'czeka', lines: ['40 ms na', 'potwierdzenie'], tone: 'no' }, { code: 'nadawca', lines: ['znowu', '64 KB'], tone: 'net' }, { code: 'wynik', lines: ['13 Mb/s', 'z 50'], tone: 'no' }],
      note: 'Pełne łącze potrzebuje 244 KB w drodze.' }] },
    { plik: 'straty', pytania: [19, 20, 21, 71, 72, 85], svg: ['warstwy', {
      title: 'Ile zabiera zgubiony pakiet?',
      alt: 'RTT 40 ms, łącze 50 Mb/s.',
      rows: [{ name: '0%', desc: 'nic nie ginie', tag: '46,1 Mb/s', tone: 'ok' }, { name: '0,1%', desc: 'jeden na tysiąc', tag: '12,2 Mb/s', tone: 'host' }, { name: '1%', desc: 'jeden na stu', tag: '3,2 Mb/s', tone: 'no' }],
      note: 'Najpierw usuń straty, potem zmieniaj ustawienia.' }] },
    { plik: 'cubic', pytania: [73, 86], svg: ['warstwy', {
      title: 'RTT 100 ms, straty 0,1%',
      alt: 'Kto szybciej wraca do pełnej prędkości?',
      rows: [{ name: 'Reno', desc: 'rośnie co podróż pakietu', tag: '4,5 Mb/s', tone: 'host' }, { name: 'CUBIC', desc: 'rośnie z zegarem', tag: '18,1 Mb/s', tone: 'ok' }],
      note: '4,5 to wynik ze wzoru, a 18,1 z pomiaru.' }] },
    { plik: 'dfs', pytania: [22, 23, 24, 66], svg: ['przeplyw', {
      title: 'AP nagle zniknął',
      alt: 'Kanał 52–144.',
      steps: [{ code: 'AP', lines: ['słyszy', 'radar'], tone: 'host' }, { code: 'AP', lines: ['musi', 'odejść'], tone: 'no' }, { code: 'klienci', lines: ['szukają', 'go znowu'], tone: 'no' }, { code: 'log', lines: ['radar', 'detected'], tone: 'net' }],
      note: 'W ważnych miejscach wybierz inne kanały.' }] },
    { plik: 'snr', pytania: [25, 26, 27, 58, 59, 60], svg: ['warstwy', {
      title: 'Pełne kreski, zła rozmowa',
      alt: 'Kreski mówią tylko o głośności.',
      rows: [{ name: 'cicho w tle', desc: '-60 przy szumie -92', tag: '32 dB', tone: 'ok' }, { name: 'hałas w tle', desc: '-60 przy szumie -70', tag: '10 dB', tone: 'no' }],
      note: 'Liczy się różnica, a nie sam sygnał.' }] },
    { plik: 'mtr', pytania: [28, 29, 30, 78, 95, 96], svg: ['warstwy', {
      title: 'Kiedy straty są prawdziwe?',
      alt: 'Dwa wyniki mtr.',
      rows: [{ name: '35% na 3, 0% u celu', desc: 'router rzadko odpisuje', tag: 'nic nie rób', tone: 'ok' }, { name: '5% od 3 aż do celu', desc: 'pakiety giną', tag: 'zgłoś', tone: 'no' }],
      note: 'Zawsze patrz na ostatni wiersz.' }] },
    { plik: 'kvr', pytania: [31, 32, 33, 67, 68], svg: ['warstwy', {
      title: 'Trzy litery roamingu',
      alt: 'Idziesz korytarzem i rozmawiasz.',
      rows: [{ name: '802.11k', desc: 'kto jest obok?', tag: 'lista AP', tone: 'net' }, { name: '802.11v', desc: 'tam będzie lepiej', tag: 'rada', tone: 'net' }, { name: '802.11r', desc: 'klucze gotowe wcześniej', tag: 'bez przerwy', tone: 'ok' }],
      note: 'Przerwę w rozmowie skraca r.' }] },
    { plik: 'wpa', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Stary laptop, nowa sieć',
      alt: 'Co ogłasza AP?',
      rows: [{ name: 'tylko WPA3', desc: 'stary laptop nie umie', tag: 'nie połączy się', tone: 'no' }, { name: 'WPA2 i WPA3', desc: 'każdy wybierze swoje', tag: 'działa', tone: 'ok' }],
      note: 'Hasło może być przy tym dobre.' }] },
    { plik: 'sala', pytania: [37, 38, 39, 49, 50, 51, 79, 80], svg: ['warstwy', {
      title: 'Jedna sala działa źle',
      alt: 'Dwie różne przyczyny.',
      rows: [{ name: 'słaby sygnał w rogu', desc: 'ściany, odległość', tag: 'przesuń AP', tone: 'no' }, { name: 'sygnał dobry, tłok', desc: '40 osób, jeden AP', tag: 'drugi AP', tone: 'no' }, { name: 'większa moc', desc: 'laptop i tak mówi cicho', tag: 'nie pomoże', tone: 'host' }],
      note: 'Najpierw zmierz, która to z nich.' }] },
    { plik: 'testowy', pytania: [40, 41, 42, 77], svg: ['warstwy', {
      title: '200 Mb/s na łączu 1 Gb/s',
      alt: 'Co zmierzył iperf3?',
      rows: [{ name: 'serwer 1', desc: 'CPU 100%', tag: '200 Mb/s', tone: 'no' }, { name: 'serwer 2', desc: 'CPU 20%', tag: '940 Mb/s', tone: 'ok' }],
      note: 'Wynik pokazuje najwolniejszą rzecz po drodze.' }] },
    { plik: 'petla', pytania: [43, 44, 45, 97, 98], svg: ['warstwy', {
      title: '2000 pytań do Singapuru',
      alt: 'RTT 180 ms.',
      rows: [{ name: 'po jednym', desc: '2000 podróży', tag: '360 s', tone: 'no' }, { name: 'po 500 w paczce', desc: '4 podróże', tag: '0,72 s', tone: 'ok' }],
      note: 'Szybsze łącze nie skróci odległości.' }] },
    { plik: 'kierunek', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Wysyłanie 10 razy wolniejsze',
      alt: 'Sprawdź umowę.',
      rows: [{ name: 'umowa 300/30', desc: 'zmierzono 290/29', tag: 'to nie awaria', tone: 'ok' }, { name: 'umowa 300/300', desc: 'zmierzono 290/29', tag: 'szukaj', tone: 'no' }],
      note: 'iperf3 -R sprawdza drugi kierunek.' }] },
    { plik: 'kuchnia', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Wi-Fi pada w porze lunchu',
      alt: 'Co widzi który przyrząd?',
      rows: [{ name: 'skan Wi-Fi', desc: 'tylko sieci', tag: 'nic nie widać', tone: 'host' }, { name: 'analizator widma', desc: 'każdy hałas', tag: 'kuchenka', tone: 'ok' }, { name: '5 GHz', desc: 'kuchenka tu nie sięga', tag: 'spokój', tone: 'ok' }],
      note: 'Zmiana kanału w 2,4 GHz niewiele da.' }] },
    { plik: 'jitter', pytania: [55, 56, 57, 76], svg: ['warstwy', {
      title: 'Równo, ale późno',
      alt: 'Opóźnienia kolejnych pakietów.',
      rows: [{ name: '200, 201, 200 ms', desc: 'jitter 1 ms', tag: 'zła rozmowa', tone: 'no' }, { name: '20, 21, 20 ms', desc: 'jitter 1 ms', tag: 'dobra rozmowa', tone: 'ok' }],
      note: 'Mały jitter nie mówi nic o spóźnieniu.' }] },
    { plik: 'klienci', pytania: [93, 94, 99], svg: ['warstwy', {
      title: 'Ilu zmieści się na AP?',
      alt: 'Każdy potrzebuje 6 Mb/s.',
      rows: [{ name: 'blisko, MCS 11', desc: '1201 x 0,6 : 2 = 360', tag: '60 osób', tone: 'ok' }, { name: 'daleko, MCS 4', desc: '432 x 0,6 : 2 = 130', tag: '21 osób', tone: 'no' }],
      note: 'Połowa czasu zostaje wolna na szczyty.' }] },
    { plik: 'podzial', pytania: [91], svg: ['przeplyw', {
      title: 'Gdzie szukać?',
      alt: '„Teams się tnie”.',
      steps: [{ code: 'kabel', lines: ['lepiej?', 'to Wi-Fi'], tone: 'ok' }, { code: 'brama', lines: ['straty?', 'to LAN'], tone: 'net' }, { code: 'WAN', lines: ['rośnie przy', 'wysyłaniu?'], tone: 'host' }, { code: 'dalej', lines: ['reszta', 'to usługa'], tone: 'net' }],
      note: 'Pierwszy test nic nie kosztuje.' }] },
    { plik: 'rssi', pytania: [62], svg: ['warstwy', {
      title: 'Ile to jest dBm?',
      alt: 'Bliżej zera znaczy głośniej.',
      rows: [{ name: '-30', desc: 'tuż przy AP', tag: 'bardzo głośno', tone: 'ok' }, { name: '-67', desc: 'granica dla rozmów', tag: 'wystarczy', tone: 'ok' }, { name: '-75', desc: 'strony jeszcze działają', tag: 'słabo', tone: 'host' }, { name: '-90', desc: 'prawie szum', tag: 'nic', tone: 'no' }],
      note: 'Każde -3 to o połowę mniej mocy.' }] },
  ],
  '13': [
    { plik: 'dziura', pytania: [1, 2, 3, 64, 83, 84, 85], svg: ['przeplyw', {
      title: 'Brama, która połyka pakiety',
      alt: 'r1 stracił łącze WAN.',
      steps: [{ code: 'klient', lines: ['do', '10.1.0.1'], tone: 'net' }, { code: 'r1: LAN', lines: ['ma', 'adres VIP'], tone: 'host' }, { code: 'r1: WAN', lines: ['DOWN,', 'nie ma trasy'], tone: 'no' }, { code: 'r2: WAN', lines: ['działa, ale', 'nikt nie pyta'], tone: 'ok' }],
      note: 'Grupa synchronizacji przenosi oba adresy razem.' }] },
    { plik: 'powrot', pytania: [4, 5, 6, 65, 66, 86, 97], svg: ['przeplyw', {
      title: 'Naprawa, która zepsuła',
      alt: 'Kabel r1 wymieniono.',
      steps: [{ code: 'kabel', lines: ['znowu', 'działa'], tone: 'ok' }, { code: 'r1', lines: ['zabiera', 'VIP'], tone: 'host' }, { code: 'trasa', lines: ['nikt jej', 'nie dodał'], tone: 'no' }, { code: 'usługi', lines: ['padły', 'drugi raz'], tone: 'no' }],
      note: 'nopreempt: r1 czeka, aż ktoś go sprawdzi.' }] },
    { plik: 'kolejka', pytania: [7, 8, 9, 67, 69], svg: ['warstwy', {
      title: 'Ping do centrali',
      alt: 'Kopia cały czas trwa.',
      rows: [{ name: 'bez kopii', desc: 'kolejka pusta', tag: '10 ms', tone: 'ok' }, { name: 'kopia, FIFO', desc: '950 z 1000 miejsc zajęte', tag: '550 ms', tone: 'no' }, { name: 'kopia, fq_codel', desc: 'małe pakiety nie czekają', tag: '10 ms', tone: 'ok' }],
      note: 'Dłuższa kolejka tylko pogorszyłaby sprawę.' }] },
    { plik: 'proby', pytania: [10, 11, 12, 68, 87, 88, 89, 90], svg: ['przeplyw', {
      title: 'Dwie próby naprawy',
      alt: 'Ping w tym czasie.',
      steps: [{ code: '61,9 s', lines: ['próba 1:', 'błąd'], tone: 'no' }, { code: '64,6 s', lines: ['nadal', '553 ms'], tone: 'no' }, { code: '67,2 s', lines: ['próba 2:', 'udana'], tone: 'ok' }, { code: '68,6 s', lines: ['ping', '10 ms'], tone: 'ok' }],
      note: 'Po każdej zmianie zapytaj, jak jest teraz.' }] },
    { plik: 'samo', pytania: [13, 14, 15, 77], svg: ['warstwy', {
      title: 'Alarm zgasł. Dlaczego?',
      alt: 'Kiedy mierzysz?',
      rows: [{ name: 'w trakcie kopii', desc: 'ping 10 ms', tag: 'naprawione', tone: 'ok' }, { name: 'po końcu kopii', desc: 'ping 10 ms', tag: 'nie wiadomo', tone: 'host' }],
      note: 'Jeśli to nie Twoja zmiana, jutro wróci.' }] },
    { plik: 'filtr', pytania: [16, 17, 18, 70, 71, 91], svg: ['warstwy', {
      title: 'Co się zmieniło na zaporze?',
      alt: 'Porównanie ze wzorcem.',
      rows: [{ name: 'dport 80', desc: 'przechodzi', tag: '200', tone: 'ok' }, { name: 'dport 8444 drop', desc: 'jest we wzorcu', tag: 'ma być', tone: 'ok' }, { name: 'dport 8443 drop', desc: 'nie ma we wzorcu', tag: 'licznik rośnie', tone: 'no' }],
      note: 'Jedna cyfra: 8443 zamiast 8444.' }] },
    { plik: 'inhibicja', pytania: [19, 20, 21, 72, 96], svg: ['warstwy', {
      title: 'Padło jedno łącze',
      alt: 'Ile wiadomości dostaniesz?',
      rows: [{ name: 'bez wyciszania', desc: 'usługa, port, opóźnienie', tag: '3', tone: 'no' }, { name: 'z wyciszaniem', desc: 'sama przyczyna', tag: '1', tone: 'ok' }],
      note: 'Reszta jest zapisana, tylko Cię nie budzi.' }] },
    { plik: 'skad', pytania: [22, 23, 24, 55, 56, 57], svg: ['warstwy', {
      title: 'Skąd patrzy sonda?',
      alt: 'Ta sama awaria.',
      rows: [{ name: 'z centrali', desc: 'serwer działa', tag: 'zielono', tone: 'host' }, { name: 'z oddziału', desc: 'nikt się nie dostanie', tag: 'alarm', tone: 'ok' }],
      note: 'Stań tam, gdzie siedzą ludzie.' }] },
    { plik: 'mttr', pytania: [25, 26, 27, 61, 62], svg: ['warstwy', {
      title: 'Na co poszedł czas?',
      alt: 'Awaria trwała ponad 2 godziny.',
      rows: [{ name: 'wykrycie', desc: 'alarm z sondy', tag: '1 min', tone: 'ok' }, { name: 'szukanie', desc: 'bez rysunku i notatek', tag: '120 min', tone: 'no' }, { name: 'naprawa', desc: 'jedna zmiana', tag: '5 min', tone: 'ok' }],
      note: 'MTTD to pierwszy wiersz, MTTR wszystkie.' }] },
    { plik: 'slad', pytania: [28, 29, 30, 78], svg: ['warstwy', {
      title: 'Kiedy zapisać zmianę?',
      alt: 'Dwa rodzaje.',
      rows: [{ name: 'zwykła', desc: 'przed wdrożeniem', tag: 'wniosek', tone: 'net' }, { name: 'awaryjna', desc: 'zaraz po naprawie', tag: 'rekord', tone: 'host' }, { name: 'nigdy', desc: 'za miesiąc', tag: 'zagadka', tone: 'no' }],
      note: 'Awaria zmienia kolejność, ale nie zwalnia z zapisu.' }] },
    { plik: 'pir', pytania: [31, 32, 33, 74, 99], svg: ['warstwy', {
      title: 'Dwa pytania po awarii',
      alt: 'Ktoś wpisał zły port.',
      rows: [{ name: '„kto?”', desc: 'jedna upomniana osoba', tag: 'wróci', tone: 'no' }, { name: '„jak to przeszło?”', desc: 'brak testu i sprawdzenia', tag: 'da się naprawić', tone: 'ok' }],
      note: 'Bez winnych, ale z zadaniami.' }] },
    { plik: 'literowka', pytania: [34, 35, 36, 80, 92], svg: ['przeplyw', {
      title: 'Kto złapie złą cyfrę?',
      alt: 'Wniosek mówi 8444.',
      steps: [{ code: 'człowiek', lines: ['wpisał', '8443'], tone: 'no' }, { code: 'składnia', lines: ['jest', 'poprawna'], tone: 'host' }, { code: 'potok', lines: ['8443 to nie', '8444'], tone: 'ok' }, { code: 'sonda', lines: ['test po', 'zmianie'], tone: 'ok' }],
      note: 'Upomnienie nie jest żadnym z tych sit.' }] },
    { plik: 'zapas', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Działa, ale na jednej nodze',
      alt: 'Oba VIP na r2.',
      rows: [{ name: 'usługa', desc: 'odpowiada', tag: 'zielono', tone: 'ok' }, { name: 'zapas', desc: 'r1 nie działa', tag: 'nikt nie wie', tone: 'no' }],
      note: 'Pilnuj też tego, czy zapas istnieje.' }] },
    { plik: 'trasy', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Co zostaje po mrugnięciu łącza?',
      alt: 'Trasa do centrali.',
      rows: [{ name: 'ip route add', desc: 'tylko w pamięci', tag: 'znika', tone: 'no' }, { name: 'w konfiguracji', desc: 'wraca z interfejsem', tag: 'zostaje', tone: 'ok' }],
      note: 'Sprawdź to przed awarią, a nie po.' }] },
    { plik: 'kopia', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kiedy robić kopię?',
      alt: 'To samo łącze 20 Mb/s.',
      rows: [{ name: '10:00, bez limitu', desc: 'wszyscy pracują', tag: 'wolno', tone: 'no' }, { name: '10:00, na końcu kolejki', desc: 'bierze to, co wolne', tag: 'dobrze', tone: 'ok' }, { name: '2:00', desc: 'nikogo nie ma', tag: 'dobrze', tone: 'ok' }],
      note: 'Szersze łącze kopia też zapełni.' }] },
    { plik: 'handover', pytania: [46, 47, 48, 76, 98], svg: ['warstwy', {
      title: 'Co przekazać następnej osobie?',
      alt: 'Po tym dyżurze.',
      rows: [{ name: '„spokojnie”', desc: 'r1? jaki r1?', tag: 'nic nie wie', tone: 'no' }, { name: 'r1 jako zapas', desc: 'nie przełączać bez tras', tag: 'wie, co robić', tone: 'ok' }, { name: 'fq_codel ręcznie', desc: 'dopisać do wzorca', tag: 'wie, co robić', tone: 'ok' }],
      note: 'Hasła nigdy nie trafiają do notatki.' }] },
    { plik: 'cisza', pytania: [49, 50, 51, 73], svg: ['warstwy', {
      title: 'Cisza to nie opóźnienie',
      alt: 'Co zapisała sonda?',
      rows: [{ name: 'odpowiedź po 550 ms', desc: 'próba udana', tag: 'wolno', tone: 'host' }, { name: 'brak odpowiedzi', desc: 'limit czasu minął', tag: 'nie działa', tone: 'no' }],
      note: 'Czas licz tylko z udanych prób.' }] },
    { plik: 'zadania', pytania: [52, 53, 54, 75], svg: ['warstwy', {
      title: 'Dlaczego wraca co kwartał?',
      alt: 'Lista z ostatniego przeglądu.',
      rows: [{ name: '„dodać grupę VRRP”', desc: 'nikt, nigdy', tag: 'otwarte', tone: 'no' }, { name: '„dodać grupę VRRP”', desc: 'zespół sieci, do 17 grudnia', tag: 'zrobione', tone: 'ok' }],
      note: 'Kto, na kiedy i kto to sprawdzi.' }] },
    { plik: 'eskalacja', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kiedy zadzwonić dalej?',
      alt: 'Ustalone przed awarią.',
      rows: [{ name: '15 minut bez pomysłu', desc: 'zegar decyduje', tag: 'dzwoń', tone: 'ok' }, { name: 'stoi cały oddział', desc: 'od razu', tag: 'dzwoń', tone: 'ok' }, { name: '„gdy uznasz”', desc: 'każdy inaczej', tag: 'godzina', tone: 'no' }],
      note: 'Zabierz ze sobą to, co już sprawdzono.' }] },
    { plik: 'dyzur', pytania: [63, 79, 81, 82, 93], svg: ['warstwy', {
      title: 'Trzy awarie, jeden dyżur',
      alt: 'Osiem wpisów w alarmach.',
      rows: [{ name: 'INC1 łącze', desc: 'wykryto po 10,1 s', tag: '18,5 s', tone: 'no' }, { name: 'INC2 wolno', desc: 'wykryto po 20,1 s', tag: '49,7 s', tone: 'host' }, { name: 'INC3 zły port', desc: 'wykryto po 10,1 s', tag: '17,2 s', tone: 'no' }],
      note: 'Średnio: wykrycie 13,4 s, naprawa 28,5 s.' }] },
    { plik: 'szybciej', pytania: [94, 95], svg: ['warstwy', {
      title: 'Kto zauważy pierwszy?',
      alt: 'Łącze padło w chwili 0.',
      rows: [{ name: 'stan portu', desc: 'router wie od razu', tag: 'ok. 1 s', tone: 'ok' }, { name: 'sonda HTTP', desc: 'kilka nieudanych prób', tag: 'ok. 10 s', tone: 'host' }, { name: 'średnia z 20 s', desc: 'stare wyniki ciągną w dół', tag: 'ok. 20 s', tone: 'no' }],
      note: 'Z tego samego powodu alarm gaśnie z opóźnieniem.' }] },
    { plik: 'cofnij', pytania: [100], svg: ['przeplyw', {
      title: 'Dlaczego poszło tak szybko?',
      alt: 'Wycofanie INC3.',
      steps: [{ code: 'wzorzec', lines: ['jest z czym', 'porównać'], tone: 'ok' }, { code: 'różnica', lines: ['jedna', 'reguła'], tone: 'net' }, { code: 'wycofanie', lines: ['gotowy', 'plan'], tone: 'ok' }, { code: '3,1 s', lines: ['port', 'działa'], tone: 'ok' }],
      note: 'Szczęście nie miało tu nic do roboty.' }] },
  ],
};
