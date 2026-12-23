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
  '02': [
    { plik: 'dhcp', pytania: [1, 2, 3, 52, 53, 54, 62, 66, 67, 71, 81, 89], svg: ['przeplyw', {
      title: 'Kto pierwszy, ten wygrywa',
      alt: 'Dwa serwery DHCP.',
      steps: [{ code: 'ofiara', lines: ['kto da', 'adres?'], tone: 'net' }, { code: 'prawdziwy', lines: ['brama', '10.20.0.1'], tone: 'ok' }, { code: 'obcy', lines: ['brama', '10.20.0.66'], tone: 'no' }, { code: 'snooping', lines: ['obcego', 'wyrzuca'], tone: 'ok' }],
      note: 'Bez ochrony doszły 4 fałszywe oferty.' }] },
    { plik: 'arp', pytania: [4, 5, 6, 34, 35, 36, 61, 70, 79], svg: ['przeplyw', {
      title: 'Jak ukraść ruch jednym zdaniem?',
      alt: 'ARP bez sprawdzania.',
      steps: [{ code: 'obcy', lines: ['„10.20.0.1', 'to ja”'], tone: 'no' }, { code: 'ofiara', lines: ['wierzy', 'od razu'], tone: 'host' }, { code: 'ruch', lines: ['idzie', 'przez obcego'], tone: 'no' }, { code: 'DAI', lines: ['20 z 20', 'wyrzucone'], tone: 'ok' }],
      note: 'Zapora za routerem nic z tego nie widzi.' }] },
    { plik: 'mac', pytania: [7, 8, 9, 64, 68, 69, 82], svg: ['przeplyw', {
      title: 'Po co zalewać tablicę MAC?',
      alt: '3 wpisy, potem 503.',
      steps: [{ code: 'tablica', lines: ['miejsca', 'jest mało'], tone: 'host' }, { code: '500 kart', lines: ['zmyślone', 'adresy'], tone: 'no' }, { code: 'pełna', lines: ['ramki idą', 'do wszystkich'], tone: 'no' }, { code: 'limit', lines: ['2–3 na', 'port'], tone: 'ok' }],
      note: 'Wtedy każdy słyszy cudze rozmowy.' }] },
    { plik: 'druk', pytania: [10, 11, 12, 63, 75, 87], svg: ['warstwy', {
      title: 'Kto jest na liście DAI?',
      alt: 'Lista z DHCP snooping.',
      rows: [{ name: 'komputer', desc: 'wziął adres z DHCP', tag: 'jest', tone: 'ok' }, { name: 'drukarka', desc: 'adres wpisany ręcznie', tag: 'nie ma', tone: 'no' }, { name: 'ARP ACL', desc: 'dopisujesz drukarkę sam', tag: 'jest', tone: 'ok' }],
      note: 'Kogo nie ma na liście, tego sieć nie słyszy.' }] },
    { plik: 'trust', pytania: [13, 14, 15, 85, 99], svg: ['warstwy', {
      title: 'Któremu portowi ufać?',
      alt: 'DHCP snooping.',
      rows: [{ name: 'uplink', desc: 'za nim stoi serwer DHCP', tag: 'ufaj', tone: 'ok' }, { name: 'porty ludzi', desc: 'serwer nie ma prawa tam stać', tag: 'nie ufaj', tone: 'no' }, { name: 'nikomu', desc: 'nikt nie dostanie adresu', tag: 'awaria', tone: 'host' }],
      note: 'show ip dhcp snooping pokaże zaufane.' }] },
    { plik: 'telefon', pytania: [16, 17, 18, 86], svg: ['warstwy', {
      title: 'Ile adresów ma jedno biurko?',
      alt: 'Port security.',
      rows: [{ name: 'telefon IP', desc: '1 adres', tag: '1', tone: 'net' }, { name: 'komputer za nim', desc: '1 adres', tag: '2', tone: 'net' }, { name: 'zapas', desc: 'nowy laptop', tag: '3', tone: 'ok' }],
      note: 'Przy limicie 1 port sam się wyłączy.' }] },
    { plik: 'op82', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Dlaczego serwer DHCP milczy?',
      alt: 'Opcja 82.',
      steps: [{ code: 'klient', lines: ['pyta', 'o adres'], tone: 'ok' }, { code: 'przełącznik', lines: ['dopisuje:', 'port 7'], tone: 'host' }, { code: 'serwer', lines: ['nie zna', 'dopisku'], tone: 'no' }, { code: 'naprawa', lines: ['bez dopisku', 'albo relay'], tone: 'ok' }],
      note: 'Powód jest w logu serwera, a nie u klienta.' }] },
    { plik: 'flap', pytania: [22, 23, 24, 41], svg: ['warstwy', {
      title: 'Jeden MAC na dwóch portach',
      alt: 'Co to może być?',
      rows: [{ name: 'przeniesiona maszyna', desc: 'raz i spokój', tag: 'zwykłe', tone: 'ok' }, { name: 'pętla', desc: 'skacze bez przerwy', tag: 'STP', tone: 'host' }, { name: 'ktoś się podszył', desc: 'drukarka w dwóch pokojach', tag: 'szukaj', tone: 'no' }],
      note: 'Patrz, jak często się to zdarza.' }] },
    { plik: 'v6', pytania: [25, 26, 27, 72, 73, 93, 94], svg: ['warstwy', {
      title: 'Co pilnuje IPv6?',
      alt: 'DAI i snooping są dla IPv4.',
      rows: [{ name: 'fałszywy router', desc: 'ICMPv6 typ 134', tag: 'RA Guard', tone: 'ok' }, { name: 'fałszywy DHCPv6', desc: 'inne okienko z adresami', tag: 'DHCPv6 Guard', tone: 'ok' }, { name: 'fałszywy sąsiad', desc: 'NDP zamiast ARP', tag: 'ND Inspection', tone: 'ok' }],
      note: 'IPv6 działa, nawet gdy nikt go nie włączał.' }] },
    { plik: 'pula', pytania: [28, 29, 30, 90], svg: ['przeplyw', {
      title: 'Po co brać wszystkie adresy?',
      alt: 'Dwa ataki jeden po drugim.',
      steps: [{ code: 'obcy', lines: ['setki pytań', 'o adres'], tone: 'no' }, { code: 'prawdziwy', lines: ['nie ma już', 'nic do dania'], tone: 'host' }, { code: 'ofiara', lines: ['pyta', 'o adres'], tone: 'net' }, { code: 'obcy', lines: ['odpowiada', 'tylko on'], tone: 'no' }],
      note: 'Zatrzyma to limit pytań na porcie.' }] },
    { plik: 'most', pytania: [31, 32, 33, 49, 50, 51, 95], svg: ['warstwy', {
      title: 'Czy ktoś tego pilnuje?',
      alt: 'Most w Linuksie i Docker.',
      rows: [{ name: 'przełącznik', desc: 'port security, DAI', tag: 'po włączeniu', tone: 'ok' }, { name: 'most w Linuksie', desc: 'sam nic nie sprawdza', tag: 'nie', tone: 'no' }, { name: 'osobna sieć', desc: 'obcy nie dosięgnie bazy', tag: 'nie musi', tone: 'ok' }],
      note: 'Odbierz też kontenerom NET_RAW.' }] },
    { plik: 'licz', pytania: [37, 38, 39, 83, 84], svg: ['warstwy', {
      title: 'Co mówią liczniki?',
      alt: 'Port atakującego.',
      rows: [{ name: 'prio 20: 3', desc: 'mówi o sobie prawdę', tag: 'przepuszczone', tone: 'ok' }, { name: 'prio 22: 20', desc: 'podaje się za bramę', tag: 'wyrzucone', tone: 'no' }, { name: 'prio 99: 500', desc: 'zmyślone karty', tag: 'wyrzucone', tone: 'no' }],
      note: 'Karane jest kłamstwo, a nie sam komputer.' }] },
    { plik: 'kto', pytania: [40, 42, 76, 97, 98], svg: ['warstwy', {
      title: 'Czym się wykazujesz?',
      alt: 'Kontrola na porcie.',
      rows: [{ name: 'MAC', desc: 'przepisany z naklejki', tag: 'podrobisz', tone: 'no' }, { name: '802.1X, hasło', desc: 'można podejrzeć', tag: 'trudniej', tone: 'host' }, { name: '802.1X, certyfikat', desc: 'EAP-TLS, klucz nie wychodzi', tag: 'nie podrobisz', tone: 'ok' }],
      note: 'Limit adresów zostaw, ale nie jako dowód.' }] },
    { plik: 'tryb', pytania: [43, 44, 45, 65], svg: ['warstwy', {
      title: 'Co zrobi przełącznik?',
      alt: 'Port security, violation.',
      rows: [{ name: 'protect', desc: 'wyrzuca po cichu', tag: 'nikt nie wie', tone: 'no' }, { name: 'restrict', desc: 'wyrzuca i zapisuje', tag: 'wiadomo', tone: 'ok' }, { name: 'shutdown', desc: 'wyłącza cały port', tag: 'wiadomo', tone: 'host' }],
      note: 'Zapis wyślij jeszcze do SIEM.' }] },
    { plik: 'sala', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dokąd prowadzi to gniazdko?',
      alt: 'Sala konferencyjna.',
      rows: [{ name: 'VLAN serwerów', desc: 'gość widzi serwery', tag: 'źle', tone: 'no' }, { name: 'VLAN gości', desc: 'tylko internet', tag: 'dobrze', tone: 'ok' }, { name: 'nieużywane', desc: 'port wyłączony', tag: 'dobrze', tone: 'ok' }],
      note: 'Kartka „nie podłączać” to nie ochrona.' }] },
    { plik: 'tls', pytania: [55, 56, 57, 78, 96], svg: ['warstwy', {
      title: 'Co widzi ten w środku?',
      alt: 'Po udanym ARP spoofingu.',
      rows: [{ name: 'HTTP', desc: 'hasło, treść, wszystko', tag: 'czyta', tone: 'no' }, { name: 'HTTPS', desc: 'z kim rozmawiasz', tag: 'nie czyta', tone: 'ok' }, { name: 'HTTPS i „trust all”', desc: 'przyjmiesz jego certyfikat', tag: 'czyta', tone: 'no' }],
      note: 'Błąd certyfikatu to jedyne ostrzeżenie.' }] },
    { plik: 'wraca', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Port wraca sam',
      alt: 'errdisable recovery.',
      steps: [{ code: 'atak', lines: ['port', 'wyłączony'], tone: 'no' }, { code: '30 s', lines: ['port', 'wraca'], tone: 'host' }, { code: 'atak', lines: ['od', 'nowa'], tone: 'no' }, { code: 'alarm', lines: ['po drugim', 'razie'], tone: 'ok' }],
      note: 'Automat nie sprawdza, czy przyczyna zniknęła.' }] },
    { plik: 'kolejn', pytania: [74, 80, 88, 100], svg: ['przeplyw', {
      title: 'W jakiej kolejności włączać?',
      alt: '200 komputerów, 15 drukarek.',
      steps: [{ code: 'snooping', lines: ['zbiera', 'listę'], tone: 'net' }, { code: 'ARP ACL', lines: ['dopisz', 'drukarki'], tone: 'net' }, { code: 'DAI', lines: ['teraz ma', 'z czym porównać'], tone: 'ok' }, { code: 'ping', lines: ['czy zwykła', 'praca działa'], tone: 'ok' }],
      note: 'show ip dhcp snooping binding pokaże listę.' }] },
    { plik: 'stary', pytania: [91, 92], svg: ['warstwy', {
      title: 'A gdy przełącznik nie ma DAI?',
      alt: 'Dwa sposoby na hoście.',
      rows: [{ name: 'arpwatch', desc: 'pisze, gdy MAC się zmieni', tag: 'wykryje', tone: 'host' }, { name: 'stały wpis bramy', desc: 'cudze ogłoszenia nic nie dają', tag: 'obroni', tone: 'ok' }],
      note: 'Przy wymianie routera popraw stały wpis.' }] },
  ],
};
