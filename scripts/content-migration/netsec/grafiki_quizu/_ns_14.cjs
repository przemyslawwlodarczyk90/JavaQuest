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
};
