module.exports = {
  '01': [
    { plik: 'skan', pytania: [1, 2, 3], svg: ['warstwy', {
      title: 'Klient czy skan?',
      alt: 'Ten sam serwer.',
      rows: [{ name: 'klient', desc: '1 port, rozmowa do końca', tag: 'zwykły', tone: 'ok' }, { name: '10.20.0.66', desc: '1200 portów, same SYN', tag: 'skan', tone: 'no' }],
      note: 'Port, który odpowiedział SYN-ACK, jest otwarty.' }] },
    { plik: 'arp', pytania: [4, 5, 6, 7, 8, 9, 46, 47, 48, 67, 68], svg: ['przeplyw', {
      title: 'Kto jest bramą?',
      alt: '10.20.0.1.',
      steps: [{ code: 'obcy', lines: ['ogłasza:', 'brama to ja'], tone: 'no' }, { code: 'ofiara', lines: ['wierzy', 'i zapisuje'], tone: 'host' }, { code: 'ruch', lines: ['idzie', 'przez niego'], tone: 'no' }, { code: 'DAI', lines: ['odrzuca', 'ogłoszenie'], tone: 'ok' }],
      note: 'Adres IP jest dobry, a MAC cudzy.' }] },
    { plik: 'syn', pytania: [10, 11, 12, 61, 66, 69, 73, 82, 85, 86], svg: ['przeplyw', {
      title: 'Dlaczego serwer nie odpowiada?',
      alt: '30000 SYN w 90 sekund.',
      steps: [{ code: 'SYN', lines: ['zmyślony', 'adres'], tone: 'no' }, { code: 'SYN-ACK', lines: ['serwer', 'odpowiada'], tone: 'host' }, { code: 'czeka', lines: ['ACK nie', 'przyjdzie'], tone: 'no' }, { code: 'cookies', lines: ['nic nie', 'pamięta'], tone: 'ok' }],
      note: '30000 : 90 = 333 na sekundę.' }] },
    { plik: 'dns', pytania: [13, 14, 15, 65, 70, 75, 81, 87, 88], svg: ['przeplyw', {
      title: 'Jak dane wychodzą przez DNS?',
      alt: '400 pytań po 35 bajtów.',
      steps: [{ code: '35 bajtów', lines: ['kawałek', 'danych'], tone: 'no' }, { code: 'nazwa', lines: ['56 znaków', '.exfil-cdn.net'], tone: 'no' }, { code: 'resolver', lines: ['pyta', 'dalej'], tone: 'host' }, { code: 'obcy', lines: ['odczytuje', 'z nazwy'], tone: 'no' }],
      note: '400 × 35 = 14000 bajtów.' }] },
    { plik: 'beacon', pytania: [16, 17, 18, 19, 20, 21, 22, 23, 24, 71, 72, 76, 83, 84], svg: ['warstwy', {
      title: 'Kto się melduje, a kto aktualizuje?',
      alt: 'Wszyscy łączą się równo.',
      rows: [{ name: 'zegar', desc: 'co 60 s, do bramy w firmie', tag: 'zwykłe', tone: 'ok' }, { name: '5 komputerów', desc: 'co 300 s, wszystkie w to samo miejsce', tag: 'zwykłe', tone: 'ok' }, { name: '10.20.0.122', desc: 'co 60 s, tylko on tam chodzi', tag: 'C2', tone: 'no' }],
      note: 'Równy odstęp to za mało, żeby alarmować.' }] },
    { plik: 'podsluch', pytania: [25, 26, 27, 63, 74, 89, 90, 98], svg: ['warstwy', {
      title: 'Gdzie widać podsłuch?',
      alt: 'Ktoś tylko słucha.',
      rows: [{ name: 'przepływy', desc: 'nic nie wysłał', tag: 'brak śladu', tone: 'no' }, { name: 'karta sieciowa', desc: 'tryb promiscuous', tag: 'ślad', tone: 'ok' }, { name: 'przełącznik', desc: 'kopia ruchu, SPAN', tag: 'ślad', tone: 'ok' }],
      note: 'Najpewniej jest szyfrować.' }] },
    { plik: 'gdzie', pytania: [28, 29, 30, 62, 64, 91, 92, 97], svg: ['warstwy', {
      title: 'Kto co widzi?',
      alt: 'Cztery źródła.',
      rows: [{ name: 'przełącznik', desc: 'kto kłamie w ARP', tag: 'L2', tone: 'net' }, { name: 'przepływy', desc: 'skan, SYN flood, C2', tag: 'L3/L4', tone: 'net' }, { name: 'resolver', desc: 'długie nazwy', tag: 'L7', tone: 'net' }, { name: 'zapora', desc: 'to, co przez nią przechodzi', tag: 'brzeg sieci', tone: 'host' }],
      note: 'Jedno źródło nie wystarczy.' }] },
    { plik: 'omija', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kogo pyta serwer?',
      alt: 'Lista złych domen jest w resolverze.',
      rows: [{ name: 'firmowy resolver', desc: 'sprawdza listę', tag: 'dobrze', tone: 'ok' }, { name: '8.8.8.8, port 53', desc: 'nikt nie sprawdza', tag: 'zablokuj', tone: 'no' }, { name: 'DoH, port 443', desc: 'wygląda jak strona', tag: 'po adresie', tone: 'host' }],
      note: 'Na zewnątrz ma pytać tylko resolver.' }] },
    { plik: 'tls', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Skąd nagle błędy certyfikatu?',
      alt: 'SSLHandshakeException.',
      rows: [{ name: 'wygasł', desc: 'wystawca bez zmian', tag: 'odnów', tone: 'host' }, { name: 'firmowe proxy', desc: 'wystawcą jest firma', tag: 'dodaj urząd', tone: 'net' }, { name: 'ktoś w środku', desc: 'wystawcy nikt nie zna', tag: 'szukaj', tone: 'no' }],
      note: 'Wyłączenie sprawdzania ukryje wszystkie trzy.' }] },
    { plik: 'wolne', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Dlaczego padło przy małym ruchu?',
      alt: 'Slowloris.',
      rows: [{ name: 'ruch', desc: 'kilka znaków na sekundę', tag: 'mały', tone: 'ok' }, { name: 'wątki', desc: 'każdy czeka na resztę', tag: 'zajęte', tone: 'no' }, { name: 'limit czasu', desc: 'kto nie zdąży, wypada', tag: 'wolne', tone: 'ok' }],
      note: 'Patrz na otwarte połączenia, a nie na bajty.' }] },
    { plik: 'jawne', pytania: [40, 41, 42, 55, 56, 57, 80], svg: ['warstwy', {
      title: 'Co przeczyta podsłuchujący?',
      alt: 'Cztery protokoły.',
      rows: [{ name: 'SNMPv2c', desc: 'hasło „public”', tag: 'wszystko', tone: 'no' }, { name: 'HTTP', desc: 'login i hasło', tag: 'wszystko', tone: 'no' }, { name: 'SNMPv3 authPriv', desc: 'zakryte', tag: 'nic', tone: 'ok' }, { name: 'HTTPS', desc: 'z kim i ile, ale nie co', tag: 'trochę', tone: 'host' }],
      note: '„W środku firmy” to żadna ochrona.' }] },
    { plik: 'bok', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kto z kim powinien rozmawiać?',
      alt: 'Port 445.',
      rows: [{ name: 'komputer, serwer', desc: 'pliki', tag: 'zwykłe', tone: 'ok' }, { name: 'komputer, komputer', desc: 'nie ma po co', tag: 'sprawdź', tone: 'no' }],
      note: 'Zapora na brzegu tego ruchu nie widzi.' }] },
    { plik: 'skaner', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Jak zrobić wyjątek?',
      alt: 'Własny skaner firmy.',
      rows: [{ name: 'wyłącz regułę', desc: 'prawdziwy skan też umknie', tag: 'nie', tone: 'no' }, { name: 'adres', desc: 'także w dzień, gdy go przejmą', tag: 'za szeroko', tone: 'host' }, { name: 'adres i godziny', desc: 'tylko gdy ma skanować', tag: 'tak', tone: 'ok' }],
      note: 'Porównaj z planem skanowania.' }] },
    { plik: 'koparka', pytania: [52, 53, 54, 94], svg: ['przeplyw', {
      title: 'Co mówi port 3333?',
      alt: 'Kopanie kryptowalut.',
      steps: [{ code: 'port 3333', lines: ['łączy się', 'z pulą'], tone: 'host' }, { code: 'program', lines: ['ktoś go', 'uruchomił'], tone: 'no' }, { code: 'dziura', lines: ['którędy', 'wszedł?'], tone: 'no' }, { code: 'teraz', lines: ['odetnij,', 'szukaj'], tone: 'ok' }],
      note: 'Zakaz wychodzenia zatrzyma koparkę i C2.' }] },
    { plik: 'test', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Czy reguła jest gotowa?',
      alt: 'Dwa testy.',
      rows: [{ name: 'atak', desc: 'ma krzyczeć', tag: '.122', tone: 'ok' }, { name: 'zwykły ruch', desc: 'ma milczeć', tag: '0', tone: 'ok' }, { name: 'wersja naiwna', desc: '6 pomyłek na 7', tag: 'nie', tone: 'no' }],
      note: 'Sprawdź na zapisie z zeszłego tygodnia.' }] },
    { plik: 'netflow', pytania: [77, 78], svg: ['warstwy', {
      title: 'Co wie które narzędzie?',
      alt: 'O tej samej rozmowie.',
      rows: [{ name: 'NetFlow', desc: 'kto, z kim, ile', tag: 'rachunek', tone: 'net' }, { name: 'Zeek', desc: 'także nazwy, adresy stron', tag: 'dziennik', tone: 'net' }, { name: 'pcap', desc: 'każdy bajt', tag: 'nagranie', tone: 'host' }],
      note: 'Im więcej wiesz, tym więcej to kosztuje.' }] },
    { plik: 'wolno', pytania: [79, 99, 100], svg: ['warstwy', {
      title: 'Gdzie wolno to ćwiczyć?',
      alt: 'Skan i podszywanie.',
      rows: [{ name: 'własny lab', desc: 'odcięty od sieci', tag: 'tak', tone: 'ok' }, { name: 'firma', desc: 'pisemna zgoda i zakres', tag: 'po zgodzie', tone: 'host' }, { name: 'cudza sieć', desc: 'bez zgody', tag: 'przestępstwo', tone: 'no' }],
      note: 'Zgoda ustna się nie liczy.' }] },
    { plik: 'playbook', pytania: [95, 96], svg: ['przeplyw', {
      title: 'MAC bramy się zmienił',
      alt: 'Pierwsze 15 minut.',
      steps: [{ code: 'wymiana?', lines: ['zapytaj', 'sieciowców'], tone: 'net' }, { code: 'port', lines: ['Gi1/0/17', 'czyj to?'], tone: 'host' }, { code: 'wyłącz', lines: ['ten', 'port'], tone: 'ok' }, { code: 'ofiary', lines: ['kto przez', 'niego szedł'], tone: 'net' }],
      note: 'Restart bramy nic nie da.' }] },
  ],
};
