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
  '03': [
    { plik: 'dwa', pytania: [1, 2, 64, 66, 81], svg: ['przeplyw', {
      title: 'Jak ramka przeskakuje do VLAN 20?',
      alt: 'Native = 10, ten sam co u atakującego.',
      steps: [{ code: '10 | 20', lines: ['atakujący', 'VLAN 10'], tone: 'no' }, { code: 'sw1', lines: ['zdejmuje 10,', 'bo to native'], tone: 'host' }, { code: '20', lines: ['taka jedzie', 'trunkiem'], tone: 'no' }, { code: 'sw2', lines: ['doręcza', 'do VLAN 20'], tone: 'no' }],
      note: 'Doszło 25 z 25.' }] },
    { plik: 'native', pytania: [3, 67, 71, 79, 83], svg: ['przeplyw', {
      title: 'Co zmienia inny native?',
      alt: 'Native = 999.',
      steps: [{ code: '10 | 20', lines: ['atakujący', 'VLAN 10'], tone: 'no' }, { code: 'sw1', lines: ['10 zostaje,', 'bo native to 999'], tone: 'ok' }, { code: '10 | 20', lines: ['taka jedzie', 'trunkiem'], tone: 'host' }, { code: 'sw2', lines: ['wkłada do', 'VLAN 10'], tone: 'ok' }],
      note: 'Doszło 0, a filtru jeszcze nawet nie było.' }] },
    { plik: 'filtr', pytania: [49, 50, 51, 68, 84], svg: ['warstwy', {
      title: 'Po co jeszcze filtr na porcie?',
      alt: 'Ramka ze znacznikiem od komputera.',
      rows: [{ name: 'sam native 999', desc: 'ramka nie dojdzie, ale nikt nie wie', tag: 'po cichu', tone: 'host' }, { name: 'i filtr na porcie', desc: 'wyrzucona od razu', tag: 'licznik: 25', tone: 'ok' }],
      note: 'Zwykły komputer nigdy nie wpisuje VLAN-u.' }] },
    { plik: 'dtp', pytania: [4, 5, 6, 61, 62, 75], svg: ['przeplyw', {
      title: 'Jak zostać trunkiem?',
      alt: 'Port bez „mode access”.',
      steps: [{ code: 'port', lines: ['gotów', 'negocjować'], tone: 'host' }, { code: 'obcy', lines: ['„jestem', 'przełącznikiem”'], tone: 'no' }, { code: 'DTP', lines: ['zgoda,', 'trunk'], tone: 'no' }, { code: 'obcy', lines: ['widzi', 'wszystkie VLAN-y'], tone: 'no' }],
      note: 'Dwie linie: mode access i nonegotiate.' }] },
    { plik: 'konce', pytania: [7, 8, 9, 99, 100], svg: ['warstwy', {
      title: 'Gdzie trafi ramka bez znacznika?',
      alt: 'Dwa końce trunku.',
      rows: [{ name: '1 i 1', desc: 'oba tak samo', tag: 'dobrze', tone: 'ok' }, { name: '999 i 1', desc: 'wyszła jako 999, weszła jako 1', tag: 'zły VLAN', tone: 'no' }, { name: '999 i 999', desc: 'oba tak samo', tag: 'dobrze', tone: 'ok' }],
      note: 'Zmieniaj oba końce w jednym oknie.' }] },
    { plik: 'vtp', pytania: [10, 11, 12, 72, 88], svg: ['przeplyw', {
      title: 'Jak skasować VLAN-y w całej firmie?',
      alt: 'VTP, wyższy numer wygrywa.',
      steps: [{ code: 'firma', lines: ['rewizja 12', '20 VLAN-ów'], tone: 'ok' }, { code: 'z labu', lines: ['rewizja 40,', 'pusta lista'], tone: 'no' }, { code: 'wszyscy', lines: ['40 jest', 'nowsze'], tone: 'host' }, { code: 'firma', lines: ['rewizja 40,', 'pusta lista'], tone: 'no' }],
      note: 'transparent nikogo nie słucha.' }] },
    { plik: 'puste', pytania: [13, 14, 15, 34, 35, 36, 63, 70, 98], svg: ['warstwy', {
      title: 'Co z gniazdkiem, którego nikt nie używa?',
      alt: 'Domyślnie VLAN 1 i włączone.',
      rows: [{ name: 'zostawione', desc: 'każdy się podłączy', tag: 'otwarte', tone: 'no' }, { name: 'VLAN 999', desc: 'podłączy się, ale donikąd', tag: 'lepiej', tone: 'host' }, { name: 'shutdown i VLAN 999', desc: 'kabel nic nie daje', tag: 'zamknięte', tone: 'ok' }],
      note: 'Jeśli taki port się odezwie, to jest alarm.' }] },
    { plik: 'burza', pytania: [16, 17, 18, 73, 95], svg: ['warstwy', {
      title: 'Mały przełącznik pod biurkiem',
      alt: 'Pętla.',
      rows: [{ name: 'BPDU guard', desc: 'odezwał się przełącznik', tag: 'port wyłączony', tone: 'ok' }, { name: 'storm control', desc: 'za dużo rozgłoszeń', tag: 'nadmiar w kosz', tone: 'ok' }, { name: 'nic', desc: 'ramka krąży i się mnoży', tag: 'VLAN stoi', tone: 'no' }],
      note: 'Komputer nigdy nie wysyła BPDU.' }] },
    { plik: 'kamery', pytania: [19, 20, 21, 74, 91, 92], svg: ['warstwy', {
      title: 'Kto może rozmawiać z kamerą?',
      alt: 'Private VLAN, port isolated.',
      rows: [{ name: 'rejestrator', desc: 'po to jest', tag: 'tak', tone: 'ok' }, { name: 'druga kamera', desc: 'nie ma po co', tag: 'nie', tone: 'no' }, { name: 'internet', desc: 'producent nie musi patrzeć', tag: 'nie', tone: 'no' }],
      note: 'Zwykły VLAN zatrzyma tylko ludzi.' }] },
    { plik: 'cdp', pytania: [22, 23, 24, 78], svg: ['warstwy', {
      title: 'Co przełącznik mówi o sobie?',
      alt: 'CDP na zwykłym gniazdku.',
      rows: [{ name: 'model', desc: 'jaki to sprzęt', tag: 'każdemu', tone: 'no' }, { name: 'wersja', desc: 'których dziur szukać', tag: 'każdemu', tone: 'no' }, { name: 'adres', desc: 'dokąd się logować', tag: 'każdemu', tone: 'no' }],
      note: 'Zostaw go tylko między przełącznikami.' }] },
    { plik: 'ci', pytania: [25, 26, 27, 40, 41, 42, 60, 77, 89, 90], svg: ['przeplyw', {
      title: 'Kto pilnuje konfiguracji?',
      alt: 'Git i sprawdzarka.',
      steps: [{ code: 'zmiana', lines: ['trafia', 'do Git'], tone: 'net' }, { code: 'sprawdzarka', lines: ['brak', 'nonegotiate'], tone: 'no' }, { code: 'poprawka', lines: ['we wzorze', 'portu'], tone: 'ok' }, { code: 'co noc', lines: ['sprzęt = Git?', 'różnica: alarm'], tone: 'ok' }],
      note: 'Ręczną zmianę zdradzi porównanie.' }] },
    { plik: 'trunk', pytania: [28, 29, 30, 85, 86, 87], svg: ['warstwy', {
      title: 'Co ma przejść trunkiem?',
      alt: 'Trzy ustawienia.',
      rows: [{ name: 'allowed vlan', desc: 'tylko potrzebne, np. 10,20', tag: 'lista', tone: 'ok' }, { name: 'native vlan', desc: 'numer bez żadnych ludzi', tag: '999', tone: 'ok' }, { name: 'nonegotiate', desc: 'bez dogadywania się', tag: 'DTP cicho', tone: 'ok' }],
      note: 'Trunk łączy wszystko, więc zacznij od niego.' }] },
    { plik: 'zarz', pytania: [31, 32, 33, 55, 56, 57, 97], svg: ['warstwy', {
      title: 'Kto może się zalogować?',
      alt: 'Zarządzanie przełącznikiem.',
      rows: [{ name: 'VLAN 1 i Telnet', desc: 'każdy próbuje, hasło widać', tag: 'źle', tone: 'no' }, { name: 'osobny VLAN', desc: 'tylko administratorzy', tag: 'dobrze', tone: 'ok' }, { name: 'SSH, AAA, ACL', desc: 'zakryte i wiadomo kto', tag: 'dobrze', tone: 'ok' }],
      note: 'VLAN 1 nie da się usunąć, więc go opróżnij.' }] },
    { plik: 'goscie', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Czy 999 jest bezpieczny?',
      alt: 'Native VLAN trunku.',
      rows: [{ name: '999 bez portów', desc: 'nikt nie wyśle z niego ramki', tag: 'tak', tone: 'ok' }, { name: '999 z gośćmi', desc: 'gość jest w native', tag: 'nie', tone: 'no' }],
      note: 'Liczy się pusty VLAN, a nie sam numer.' }] },
    { plik: 'prog', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Jaki próg ustawić?',
      alt: 'Storm control i drukarka.',
      rows: [{ name: 'za nisko, shutdown', desc: 'drukarka znika z sieci', tag: 'źle', tone: 'no' }, { name: 'dopasowany, drop', desc: 'znika tylko nadmiar', tag: 'dobrze', tone: 'ok' }],
      note: 'Najpierw policz, potem ustawiaj.' }] },
    { plik: 'root', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Kto jest głównym przełącznikiem?',
      alt: 'Root guard.',
      steps: [{ code: 'nowy', lines: ['„ja jestem', 'root”'], tone: 'no' }, { code: 'niższy numer', lines: ['normalnie', 'wygrywa'], tone: 'host' }, { code: 'root guard', lines: ['zamyka', 'ten port'], tone: 'ok' }, { code: 'sprawdź', lines: ['pomyłka', 'czy atak?'], tone: 'net' }],
      note: 'Blokada zadziałała, więc jej nie wyłączaj.' }] },
    { plik: 'linux', pytania: [52, 53, 54, 80, 93, 94], svg: ['warstwy', {
      title: 'Most, który pilnuje VLAN-ów',
      alt: 'Host z maszynami.',
      rows: [{ name: 'vlan_filtering 0', desc: 'maszyna wybiera VLAN sama', tag: 'domyślnie', tone: 'no' }, { name: 'vlan_filtering 1', desc: 'każdy port ma swój VLAN', tag: 'włącz', tone: 'ok' }, { name: 'default_pvid 0', desc: 'nikt nie wpada do VLAN 1', tag: 'ustaw', tone: 'ok' }, { name: 'drop 802.1Q', desc: 'bez cudzych znaczników', tag: 'dodaj', tone: 'ok' }],
      note: 'Ustawienie w maszynie nic nie da, bo ona je zmieni.' }] },
    { plik: 'audyt', pytania: [58, 59, 69, 76], svg: ['warstwy', {
      title: 'Jak przekonać audytora?',
      alt: 'Segmentacja.',
      rows: [{ name: 'schemat', desc: 'jak miało być', tag: 'za mało', tone: 'no' }, { name: 'raport', desc: '5/36, potem 32/32', tag: 'dobrze', tone: 'ok' }, { name: 'próba przejścia', desc: '25 ramek, potem 0', tag: 'najlepiej', tone: 'ok' }],
      note: 'Wyłączony port ma mniej reguł, stąd 32 zamiast 36.' }] },
    { plik: 'wstecz', pytania: [65, 82], svg: ['przeplyw', {
      title: 'Dlaczego nie ma odpowiedzi?',
      alt: 'Double tagging.',
      steps: [{ code: 'tam', lines: ['10 | 20', 'przeszło'], tone: 'no' }, { code: 'ofiara', lines: ['odpowiada', 'zwykłą ramką'], tone: 'host' }, { code: 'VLAN 20', lines: ['atakującego', 'tu nie ma'], tone: 'ok' }, { code: 'wynik', lines: ['tylko', 'w jedną stronę'], tone: 'host' }],
      note: 'Jeden pakiet UDP czasem wystarczy.' }] },
    { plik: 'logi', pytania: [96], svg: ['warstwy', {
      title: 'Co mówi ten log?',
      alt: 'Cztery wpisy Cisco.',
      rows: [{ name: 'DTP TRUNKPORTON', desc: 'port został trunkiem', tag: 'alarm', tone: 'no' }, { name: 'PSECURE_VIOLATION', desc: 'za dużo kart na porcie', tag: 'alarm', tone: 'no' }, { name: 'LINK UPDOWN', desc: 'podłączono kabel', tag: 'zależy gdzie', tone: 'host' }, { name: 'SYS CONFIG_I', desc: 'ktoś zmienił ustawienia', tag: 'kto?', tone: 'host' }],
      note: 'Na porcie, który miał być pusty, każdy jest alarmem.' }] },
  ],
  '04': [
    { plik: 'tunel', pytania: [1, 3, 61, 62, 63, 64, 81], svg: ['przeplyw', {
      title: 'Jak plik wychodzi w pytaniach?',
      alt: '3600 bajtów, 120 pytań.',
      steps: [{ code: '30 bajtów', lines: ['kawałek', 'pliku'], tone: 'no' }, { code: '48 znaków', lines: ['część', 'nazwy'], tone: 'no' }, { code: 'resolver', lines: ['pyta dalej,', 'jak zawsze'], tone: 'host' }, { code: 'obcy', lines: ['zapisuje', 'nazwę'], tone: 'no' }],
      note: 'Odpowiedź jest nieważna, bo treść była w pytaniu.' }] },
    { plik: 'cechy', pytania: [2, 65, 79, 85, 91, 92], svg: ['warstwy', {
      title: 'Po czym poznać tunel?',
      alt: 'Dwie domeny z labu.',
      rows: [{ name: 'corp.lab', desc: '160 pytań, 4 nazwy, krótkie', tag: 'zwykłe', tone: 'ok' }, { name: 'exfil-cdn.lab', desc: '120 pytań, 120 nazw po 48 znaków', tag: 'tunel', tone: 'no' }],
      note: 'Sama liczba pytań wskazałaby niewłaściwą.' }] },
    { plik: 'dga', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Skąd tyle nieistniejących domen?',
      alt: 'NXDOMAIN.',
      rows: [{ name: 'literówka', desc: 'ta sama nazwa kilka razy', tag: '1 domena', tone: 'ok' }, { name: 'DGA', desc: 'program zgaduje adres szefa', tag: '400 domen', tone: 'no' }],
      note: 'Licz różne domeny, a nie błędy.' }] },
    { plik: 'obejscie', pytania: [7, 8, 9, 71], svg: ['przeplyw', {
      title: 'Jak ominąć RPZ?',
      alt: 'Wystarczy zapytać kogoś innego.',
      steps: [{ code: 'klient', lines: ['pyta wprost', '10.30.0.66'], tone: 'no' }, { code: 'RPZ', lines: ['nic o tym', 'nie wie'], tone: 'host' }, { code: 'zapora', lines: ['port 53 tylko', 'do resolvera'], tone: 'ok' }, { code: 'klient', lines: ['bez', 'odpowiedzi'], tone: 'ok' }],
      note: 'RPZ i zapora działają tylko razem.' }] },
    { plik: 'sierota', pytania: [10, 11, 12, 73, 74, 89, 90], svg: ['przeplyw', {
      title: 'Jak oddać komuś subdomenę?',
      alt: 'promo.firma.pl.',
      steps: [{ code: 'CNAME', lines: ['promo', 'wskazuje chmurę'], tone: 'ok' }, { code: 'zasobnik', lines: ['usunięty', 'rekord został'], tone: 'host' }, { code: 'obcy', lines: ['zakłada', 'o tej nazwie'], tone: 'no' }, { code: 'promo', lines: ['działa,', 'ale jest cudze'], tone: 'no' }],
      note: 'Najpierw usuń rekord, potem zasobnik.' }] },
    { plik: 'rejestr', pytania: [13, 14, 15, 55, 56, 57, 75], svg: ['warstwy', {
      title: 'Kto pilnuje Twojej nazwy?',
      alt: 'Trzy zabezpieczenia.',
      rows: [{ name: 'registry lock', desc: 'zmiana NS po potwierdzeniu', tag: 'delegacja', tone: 'ok' }, { name: 'CAA', desc: 'certyfikat tylko na Wasze konto', tag: 'certyfikaty', tone: 'ok' }, { name: 'alarm z CT', desc: 'ktoś dostał certyfikat', tag: 'wykrycie', tone: 'net' }],
      note: 'Kto rządzi domeną, ten dostanie certyfikat.' }] },
    { plik: 'cache', pytania: [16, 17, 18, 72, 83, 84, 100], svg: ['przeplyw', {
      title: 'Jak okłamać resolver?',
      alt: 'Kto pierwszy odpowie.',
      steps: [{ code: 'resolver', lines: ['pyta', 'o bank'], tone: 'net' }, { code: 'obcy', lines: ['odpowiada', 'szybciej'], tone: 'no' }, { code: 'cache', lines: ['kłamstwo', 'aż do TTL'], tone: 'no' }, { code: 'DNSSEC', lines: ['zły podpis,', 'do kosza'], tone: 'ok' }],
      note: 'Losowy port każe zgadywać 64 000 razy dłużej.' }] },
    { plik: 'podpis', pytania: [19, 20, 21, 76, 93, 94], svg: ['warstwy', {
      title: 'Czy winny jest podpis?',
      alt: 'dig i dig +cd.',
      rows: [{ name: 'dig', desc: 'SERVFAIL', tag: 'sprawdza', tone: 'no' }, { name: 'dig +cd', desc: 'adres przychodzi', tag: 'nie sprawdza', tone: 'host' }, { name: 'wniosek', desc: 'dane są, podpis zły', tag: 'DNSSEC', tone: 'net' }],
      note: 'Wyjątek rób dla jednej domeny, nie dla wszystkich.' }] },
    { plik: 'ampl', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Jak resolver atakuje obcego?',
      alt: 'Otwarty resolver.',
      steps: [{ code: 'obcy', lines: ['podaje adres', 'ofiary'], tone: 'no' }, { code: 'pytanie', lines: ['kilkadziesiąt', 'bajtów'], tone: 'host' }, { code: 'odpowiedź', lines: ['tysiące', 'bajtów'], tone: 'no' }, { code: 'ofiara', lines: ['dostaje', 'to wszystko'], tone: 'no' }],
      note: 'Odpowiadaj tylko swoim, reszcie REFUSED.' }] },
    { plik: 'szyfr', pytania: [25, 26, 27, 66, 67, 96, 99], svg: ['warstwy', {
      title: 'Przed kim to chroni?',
      alt: 'Trzy mechanizmy.',
      rows: [{ name: 'DoH, DoT', desc: 'kto podsłuchuje po drodze', tag: 'poufność', tone: 'net' }, { name: 'DNSSEC', desc: 'kto podmienia odpowiedź', tag: 'prawdziwość', tone: 'net' }, { name: 'RPZ', desc: 'kto ma złą domenę', tag: 'lista', tone: 'ok' }],
      note: 'Oszust też może mieć poprawny podpis.' }] },
    { plik: 'gwiazdka', pytania: [28, 29, 30, 68, 69, 70, 87, 88], svg: ['warstwy', {
      title: 'Co zatrzyma ten wpis?',
      alt: 'Strefa RPZ.',
      rows: [{ name: 'exfil-cdn.lab', desc: 'tylko sama domena', tag: 'tunel działa', tone: 'no' }, { name: '*.exfil-cdn.lab', desc: 'wszystko pod nią', tag: 'tunel stoi', tone: 'ok' }, { name: 'CNAME .', desc: 'nie ma takiej nazwy', tag: 'NXDOMAIN', tone: 'net' }, { name: 'CNAME *.', desc: 'nazwa jest, danych brak', tag: 'NODATA', tone: 'net' }],
      note: 'Wpisz oba i sprawdź oba.' }] },
    { plik: 'falsz', pytania: [31, 32, 33, 80], svg: ['warstwy', {
      title: 'Tunel czy antywirus?',
      alt: 'Obie nazwy wyglądają losowo.',
      rows: [{ name: 'tunel', desc: 'jeden komputer, nieznany program', tag: 'szukaj', tone: 'no' }, { name: 'antywirus', desc: 'wszystkie, podpisany program', tag: 'wyjątek', tone: 'ok' }],
      note: 'Po dodaniu wyjątku sprawdź, czy tunel dalej łapie.' }] },
    { plik: 'forward', pytania: [34, 35, 36, 37, 38, 39], svg: ['przeplyw', {
      title: 'Kto naprawdę pytał?',
      alt: 'Pośrednik zasłania.',
      steps: [{ code: 'laptop', lines: ['pyta', 'kontroler'], tone: 'no' }, { code: 'kontroler', lines: ['pyta w swoim', 'imieniu'], tone: 'host' }, { code: 'resolver', lines: ['zapisuje', 'kontroler'], tone: 'no' }, { code: 'log tutaj', lines: ['na kontrolerze', 'widać laptop'], tone: 'ok' }],
      note: 'Tak samo CoreDNS wie, który to pod.' }] },
    { plik: 'rebind', pytania: [40, 41, 42, 78], svg: ['przeplyw', {
      title: 'Ta sama nazwa, dwa adresy',
      alt: 'DNS rebinding.',
      steps: [{ code: 'pytanie 1', lines: ['adres', 'publiczny'], tone: 'ok' }, { code: 'kontrola', lines: ['wszystko', 'w porządku'], tone: 'ok' }, { code: 'pytanie 2', lines: ['169.254.', '169.254'], tone: 'no' }, { code: 'połączenie', lines: ['idzie', 'do środka'], tone: 'no' }],
      note: 'Łącz się z adresem, który sprawdziłeś.' }] },
    { plik: 'log4', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Jak sekret trafił do DNS?',
      alt: 'Wyrażenie w logu.',
      steps: [{ code: 'żądanie', lines: ['ktoś wpisał', 'wyrażenie'], tone: 'no' }, { code: 'biblioteka', lines: ['wstawiła', 'sekret'], tone: 'host' }, { code: 'DNS', lines: ['pyta o', 'sekret.x7…'], tone: 'no' }, { code: 'naprawa', lines: ['aktualizacja,', 'nowy sekret'], tone: 'ok' }],
      note: 'Stary sekret już ktoś ma.' }] },
    { plik: 'cichy', pytania: [46, 47, 48, 82, 86], svg: ['warstwy', {
      title: 'Co wykryje którą domenę?',
      alt: 'Jedna reguła to za mało.',
      rows: [{ name: 'exfil-cdn.lab', desc: 'długie, ciągle nowe nazwy', tag: 'reguła tunelu', tone: 'ok' }, { name: 'malware-c2.lab', desc: '6 krótkich pytań', tag: 'lista, rytm', tone: 'net' }, { name: 'powolny tunel', desc: 'mało na minutę, dużo na dobę', tag: 'suma doby', tone: 'net' }],
      note: 'Każda reguła szuka jednego zachowania.' }] },
    { plik: 'psl', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Co jest nazwą firmy?',
      alt: 'Dwie ostatnie części.',
      rows: [{ name: 'app.corp.lab', desc: 'corp.lab', tag: 'dobrze', tone: 'ok' }, { name: 'www.firma.com.pl', desc: 'com.pl', tag: 'źle', tone: 'no' }, { name: 'lista PSL', desc: 'firma.com.pl', tag: 'dobrze', tone: 'ok' }],
      note: 'Testuj na com.pl i co.uk.' }] },
    { plik: 'txt', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kto używa TXT?',
      alt: 'Zakaz całego typu.',
      rows: [{ name: 'SPF, DKIM, DMARC', desc: 'czy nadawca jest prawdziwy', tag: 'potrzebne', tone: 'ok' }, { name: 'ACME', desc: 'odnowienie certyfikatu', tag: 'potrzebne', tone: 'ok' }, { name: 'tunel', desc: 'umie użyć też innych', tag: 'nic nie da', tone: 'no' }],
      note: 'Blokuj domenę, a nie typ.' }] },
    { plik: 'trafienie', pytania: [58, 59, 60, 77, 97, 98], svg: ['przeplyw', {
      title: 'RPZ trafiło. Co dalej?',
      alt: 'To dopiero początek.',
      steps: [{ code: 'komputer', lines: ['który', 'pytał?'], tone: 'net' }, { code: 'program', lines: ['Sysmon 22,', 'eBPF'], tone: 'net' }, { code: 'przed wpisem', lines: ['co już', 'wyszło?'], tone: 'host' }, { code: 'czyszczenie', lines: ['i kilka dni', 'ciszy'], tone: 'ok' }],
      note: 'Zablokowane pytanie to nie wyleczony komputer.' }] },
    { plik: 'porty', pytania: [95], svg: ['warstwy', {
      title: 'Które porty DNS otworzyć?',
      alt: 'Klienci, tylko do resolvera.',
      rows: [{ name: 'UDP 53', desc: 'większość pytań', tag: 'tak', tone: 'ok' }, { name: 'TCP 53', desc: 'gdy odpowiedź jest za duża', tag: 'tak', tone: 'ok' }, { name: '853 na zewnątrz', desc: 'DoT i DoQ do obcych', tag: 'nie', tone: 'no' }],
      note: 'Bez TCP psują się tylko niektóre nazwy.' }] },
  ],
  '05': [
    { plik: 'klasy', pytania: [1, 2, 3, 61, 62, 95], svg: ['warstwy', {
      title: 'Co się skończyło?',
      alt: 'Trzy klasy ataków.',
      rows: [{ name: 'łącze', desc: 'bity na sekundę', tag: 'operator, CDN', tone: 'no' }, { name: 'połączenia', desc: 'pakiety na sekundę', tag: 'jądro, zapora', tone: 'host' }, { name: 'aplikacja', desc: 'żądania na sekundę', tag: 'limit, cache', tone: 'net' }],
      note: 'Pełnego łącza nie naprawisz na serwerze.' }] },
    { plik: 'syn', pytania: [4, 5, 6, 63, 64, 65, 87, 88], svg: ['przeplyw', {
      title: 'Jak odpowiadać i nic nie pamiętać?',
      alt: 'SYN cookies.',
      steps: [{ code: 'SYN', lines: ['kolejka 128', 'pełna'], tone: 'no' }, { code: 'SYN-ACK', lines: ['dane ukryte', 'w numerze'], tone: 'host' }, { code: 'ACK', lines: ['numer wraca', 'razem z danymi'], tone: 'net' }, { code: 'połączenie', lines: ['powstaje', 'dopiero teraz'], tone: 'ok' }],
      note: 'Wysłano 2375, wróciło 20.' }] },
    { plik: 'raport', pytania: [7, 8, 9, 81, 82], svg: ['warstwy', {
      title: 'Cztery miejsca po 100 ms',
      alt: 'Najwyżej 40 żądań na sekundę.',
      rows: [{ name: '60 klientów', desc: '60 : 40 = 1,5 s czekania', tag: '2 z 20', tone: 'no' }, { name: 'limit 10/s na adres', desc: 'reszta dostaje 429', tag: '20 z 20', tone: 'ok' }],
      note: 'Klient czeka najwyżej 1 s.' }] },
    { plik: 'wolne', pytania: [10, 11, 12, 66, 68], svg: ['przeplyw', {
      title: 'Dlaczego limit żądań nie zadziałał?',
      alt: 'Powolne nagłówki.',
      steps: [{ code: 'połączenie', lines: ['jest', 'otwarte'], tone: 'host' }, { code: 'nagłówek', lines: ['nigdy się', 'nie kończy'], tone: 'no' }, { code: 'limit_req', lines: ['czeka na', 'nagłówek'], tone: 'no' }, { code: 'nftables', lines: ['liczy same', 'połączenia'], tone: 'ok' }],
      note: 'Z limitem 20 na adres: 0, potem 20 z 20.' }] },
    { plik: 'proxy', pytania: [13, 14, 15, 16, 17, 18], svg: ['warstwy', {
      title: 'Kogo liczy limit?',
      alt: 'Nginx za CDN.',
      rows: [{ name: 'adres z TCP', desc: 'zawsze CDN', tag: 'wszyscy razem', tone: 'no' }, { name: 'nagłówek od każdego', desc: 'każdy wpisze, co chce', tag: 'bez limitu', tone: 'no' }, { name: 'nagłówek od CDN', desc: 'prawdziwy klient', tag: 'dobrze', tone: 'ok' }],
      note: 'Podrób nagłówek sam i sprawdź, czy dostaniesz 429.' }] },
    { plik: 'origin', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Jak ominąć CDN?',
      alt: 'Wejście od podwórka.',
      steps: [{ code: 'stary DNS', lines: ['zdradza adres', 'serwera'], tone: 'no' }, { code: 'obcy', lines: ['łączy się', 'wprost'], tone: 'no' }, { code: 'CDN', lines: ['nic o tym', 'nie wie'], tone: 'host' }, { code: 'zapora', lines: ['wpuszcza', 'tylko CDN'], tone: 'ok' }],
      note: 'Nowy adres bez zapory ktoś znajdzie znowu.' }] },
    { plik: 'koszt', pytania: [22, 23, 24, 97, 98], svg: ['warstwy', {
      title: 'Kiedy dokładanie serwerów pomaga?',
      alt: 'Trzy sytuacje.',
      rows: [{ name: 'dużo klientów', desc: 'trwale większy ruch', tag: 'pomaga', tone: 'ok' }, { name: 'stoi baza', desc: 'więcej serwerów, więcej pytań', tag: 'szkodzi', tone: 'no' }, { name: 'atak', desc: '400 instancji i rachunek', tag: 'ustaw granicę', tone: 'no' }],
      note: 'Od razu działa tylko odmowa.' }] },
    { plik: 'conntrack', pytania: [25, 26, 27, 75, 93, 94], svg: ['warstwy', {
      title: 'Jak szybko skończy się notes zapory?',
      alt: '262 144 wpisy po 30 s.',
      rows: [{ name: '8738 na sekundę', desc: '262 144 : 30', tag: 'pełny', tone: 'no' }, { name: 'dłuższe życie', desc: 'wpisy leżą dłużej', tag: 'gorzej', tone: 'no' }, { name: 'notrack dla DNS', desc: 'nic nie trzeba zapisywać', tag: 'dobrze', tone: 'ok' }],
      note: 'Alarm ustaw od 80%.' }] },
    { plik: 'burza', pytania: [28, 29, 30, 70], svg: ['warstwy', {
      title: 'Kiedy ponowić?',
      alt: 'Usługa właśnie wstaje.',
      rows: [{ name: 'od razu', desc: 'wszyscy naraz', tag: 'pada znowu', tone: 'no' }, { name: 'po 1, 2, 4 s', desc: 'wszyscy naraz, tylko rzadziej', tag: 'fale', tone: 'host' }, { name: 'i trochę losowo', desc: 'każdy kiedy indziej', tag: 'wstaje', tone: 'ok' }],
      note: 'Ludzi jest tyle samo, tylko prób pięć razy więcej.' }] },
    { plik: 'reset', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Otwórz i anuluj',
      alt: 'HTTP/2, szybkie resety.',
      steps: [{ code: 'otwórz', lines: ['serwer', 'zaczyna pracę'], tone: 'host' }, { code: 'anuluj', lines: ['strumień się', 'nie liczy'], tone: 'no' }, { code: 'znowu', lines: ['tysiące', 'razy'], tone: 'no' }, { code: 'serwer', lines: ['za dużo?', 'Rozłącza'], tone: 'ok' }],
      note: 'Połączenie jest jedno, więc limit na adres milczy.' }] },
    { plik: 'redos', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Ile prób zrobi wyrażenie?',
      alt: 'Każdy znak podwaja liczbę.',
      rows: [{ name: '10 znaków', desc: 'około tysiąca', tag: 'chwila', tone: 'ok' }, { name: '20 znaków', desc: 'około miliona', tag: 'wolno', tone: 'host' }, { name: '40 znaków', desc: 'około biliona', tag: 'rdzeń stoi', tone: 'no' }],
      note: 'Uprość wyrażenie i ogranicz długość.' }] },
    { plik: 'health', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'O co pytać instancję?',
      alt: 'Baza jest wolna.',
      rows: [{ name: 'czy baza działa?', desc: 'wszystkie mówią „nie”', tag: 'wypadają razem', tone: 'no' }, { name: 'czy Ty żyjesz?', desc: 'wszystkie mówią „tak”', tag: 'działają dalej', tone: 'ok' }],
      note: 'Wyłączenie aplikacji nie naprawi bazy.' }] },
    { plik: 'rtbh', pytania: [40, 41, 42, 71], svg: ['warstwy', {
      title: 'Co zrobi operator?',
      alt: 'Atak na jeden adres.',
      rows: [{ name: 'RTBH', desc: 'wyrzuca wszystko do tego adresu', tag: 'ratuje resztę', tone: 'no' }, { name: 'scrubbing', desc: 'wyrzuca atak, resztę przepuszcza', tag: 'ratuje i Ciebie', tone: 'ok' }],
      note: 'Umów się przed atakiem, a nie w trakcie.' }] },
    { plik: 'klucz', pytania: [43, 44, 45, 46, 47, 48, 74, 89], svg: ['warstwy', {
      title: 'Kogo liczyć?',
      alt: 'Klucz limitu.',
      rows: [{ name: 'adres IPv4', desc: '300 osób w biurze to jeden', tag: 'za szeroko', tone: 'no' }, { name: 'pełny IPv6', desc: 'co żądanie nowy adres', tag: 'za wąsko', tone: 'no' }, { name: 'prefiks /64', desc: 'cały dom razem', tag: 'dla gości', tone: 'host' }, { name: 'konto', desc: 'każdy osobno', tag: 'najlepiej', tone: 'ok' }],
      note: 'Konta nie blokuj na stałe, bo zrobi to każdy obcy.' }] },
    { plik: 'kolejka', pytania: [49, 50, 51, 76], svg: ['warstwy', {
      title: 'Dla kogo ta praca?',
      alt: 'Klient odchodzi po 10 s.',
      rows: [{ name: 'kolejka 50 tysięcy', desc: 'gotowe po 90 s', tag: 'do kosza', tone: 'no' }, { name: 'krótka kolejka', desc: 'reszta dostaje 503 od razu', tag: 'do klienta', tone: 'ok' }],
      note: 'Procesor jest zajęty w obu przypadkach.' }] },
    { plik: 'pula', pytania: [52, 53, 54, 77, 78, 91, 92], svg: ['przeplyw', {
      title: 'Gdzie jest najwęziej?',
      alt: '100 żądań na sekundę.',
      steps: [{ code: 'wątki', lines: ['200', 'miejsc'], tone: 'ok' }, { code: 'pula', lines: ['10 połączeń', 'po 200 ms'], tone: 'no' }, { code: 'przepustowość', lines: ['10 : 0,2 =', '50 na sekundę'], tone: 'no' }, { code: 'po 4 s', lines: ['wszystkie', 'wątki czekają'], tone: 'no' }],
      note: 'Więcej wątków tylko przesuwa tłok.' }] },
    { plik: 'zaslona', pytania: [55, 56, 57, 96], svg: ['warstwy', {
      title: 'Na co nikt nie patrzy?',
      alt: 'W czasie ataku.',
      rows: [{ name: 'wykres ruchu', desc: 'cały zespół', tag: 'pilnowany', tone: 'ok' }, { name: 'logowania', desc: 'alarm czeka godzinę', tag: 'nikt', tone: 'no' }, { name: 'wynoszenie danych', desc: 'ginie w tłoku', tag: 'nikt', tone: 'no' }],
      note: 'Jedna osoba ma patrzeć tylko tam.' }] },
    { plik: 'plan', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Czy plan zadziała?',
      alt: 'Telefon do operatora.',
      rows: [{ name: 'spisany', desc: 'numer sprzed dwóch lat', tag: '70 minut', tone: 'no' }, { name: 'ćwiczony', desc: 'ktoś niedawno dzwonił', tag: '10 minut', tone: 'ok' }],
      note: 'Ćwicz co pół roku i mierz czas.' }] },
    { plik: 'odbicie', pytania: [72, 73, 83, 84], svg: ['przeplyw', {
      title: 'Skąd 5 Gb/s?',
      alt: 'Wzmocnienie DNS.',
      steps: [{ code: 'obcy', lines: ['100 Mb/s', 'z cudzym adresem'], tone: 'no' }, { code: 'resolver', lines: ['60 bajtów,', 'oddaje 3000'], tone: 'host' }, { code: 'razy 50', lines: ['bo', '3000 : 60'], tone: 'no' }, { code: 'ofiara', lines: ['5 Gb/s', 'na łączu'], tone: 'no' }],
      note: 'BCP 38 nie wypuszcza cudzych adresów.' }] },
    { plik: 'wiadro', pytania: [67, 69, 85, 86], svg: ['warstwy', {
      title: 'Co z 20 żądaniami naraz?',
      alt: 'rate 10/s, burst 5, nodelay.',
      rows: [{ name: '1', desc: 'mieści się w limicie', tag: '200', tone: 'ok' }, { name: '5', desc: 'zapas, od razu dzięki nodelay', tag: '200', tone: 'ok' }, { name: '14', desc: 'za dużo naraz', tag: '429', tone: 'no' }],
      note: 'Bez nodelay zapas czeka po 100 ms.' }] },
    { plik: 'ci', pytania: [80, 99, 100], svg: ['warstwy', {
      title: 'Czy test coś mówi?',
      alt: 'Dobry klient podczas ataku.',
      rows: [{ name: 'bez ochrony 2 z 20', desc: 'atak naprawdę szkodzi', tag: 'dobry test', tone: 'ok' }, { name: 'z ochroną 20 z 20', desc: 'ochrona pomaga', tag: 'dobry wynik', tone: 'ok' }, { name: 'bez ochrony 20 z 20', desc: 'atak był za słaby', tag: 'nic nie mówi', tone: 'no' }],
      note: 'Testuj u siebie albo z pisemną zgodą.' }] },
  ],
  '06': [
    { plik: 'drzwi', pytania: [1, 2, 3, 64, 67], svg: ['warstwy', {
      title: 'Ile wejść czy ile drzwi?',
      alt: 'Dwóch gości.',
      rows: [{ name: 'klient', desc: '200 wejść, 1 port', tag: 'zwykły', tone: 'ok' }, { name: 'skaner', desc: '1000 wejść, 1000 portów', tag: 'skan', tone: 'no' }],
      note: 'Alarm od 15 różnych portów.' }] },
    { plik: 'wolny', pytania: [4, 5, 6, 65, 83, 84], svg: ['warstwy', {
      title: 'Jeden port na sekundę',
      alt: '40 portów w 40 s.',
      rows: [{ name: 'okno 10 s', desc: '10 prób, próg 20', tag: 'cisza', tone: 'no' }, { name: 'okno doby', desc: '40 różnych portów, próg 15', tag: 'alarm', tone: 'ok' }],
      note: 'Nawet próba co 5 minut da 288 na dobę.' }] },
    { plik: 'drop', pytania: [7, 8, 9, 61, 62, 66, 93, 94], svg: ['warstwy', {
      title: 'Co odpowie serwer?',
      alt: 'Na pytanie SYN.',
      rows: [{ name: 'otwarty', desc: 'SYN-ACK', tag: 'open', tone: 'ok' }, { name: 'zamknięty', desc: 'RST, od razu', tag: 'closed', tone: 'host' }, { name: 'drop', desc: 'nic, czekasz', tag: 'filtered', tone: 'no' }],
      note: 'Licz próby, bo odpowiedzi mogą zniknąć.' }] },
    { plik: 'pulapka', pytania: [10, 11, 12, 81, 95, 96], svg: ['warstwy', {
      title: 'Jak zrobić pułapkę?',
      alt: 'Port 23, nikt go nie używa.',
      rows: [{ name: 'w środku firmy', desc: 'nikt nie ma tam po co iść', tag: 'każdy to alarm', tone: 'ok' }, { name: 'w internecie', desc: 'boty pukają cały dzień', tag: 'sam szum', tone: 'no' }, { name: 'prawdziwy Telnet', desc: 'można się do niego włamać', tag: 'nowa dziura', tone: 'no' }],
      note: 'Wystarczy reguła, bez żadnej usługi.' }] },
    { plik: 'jdwp', pytania: [13, 14, 15, 28, 29, 30, 76, 77, 87], svg: ['warstwy', {
      title: 'Kto może użyć debuggera?',
      alt: 'Java, port 5005.',
      rows: [{ name: 'address=*:5005', desc: 'cała sieć, bez hasła', tag: 'wykona kod', tone: 'no' }, { name: 'address=5005', desc: 'tylko ten komputer', tag: 'lepiej', tone: 'host' }, { name: 'bez debuggera', desc: 'nikt', tag: 'na serwerze', tone: 'ok' }],
      note: 'nmap bez -sV podpisze go „avt-profile-2”.' }] },
    { plik: 'docker', pytania: [16, 17, 18, 75], svg: ['przeplyw', {
      title: 'Dlaczego ufw nie zadziałał?',
      alt: 'docker -p 6379:6379.',
      steps: [{ code: 'pakiet', lines: ['przychodzi', 'na 6379'], tone: 'no' }, { code: 'Docker', lines: ['jego reguła', 'jest wcześniej'], tone: 'host' }, { code: 'ufw', lines: ['nawet go', 'nie widzi'], tone: 'no' }, { code: 'Redis', lines: ['odpowiada', 'każdemu'], tone: 'no' }],
      note: 'Napisz -p 127.0.0.1:6379:6379.' }] },
    { plik: 'serwer', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Dlaczego serwer WWW szuka portów?',
      alt: 'Proces java.',
      steps: [{ code: 'obcy', lines: ['żądanie', 'do aplikacji'], tone: 'no' }, { code: 'dziura', lines: ['SSRF albo', 'przejęcie'], tone: 'no' }, { code: 'serwer', lines: ['sprawdza', 'sąsiadów'], tone: 'no' }, { code: 'wyjście', lines: ['tylko tam,', 'gdzie musi'], tone: 'ok' }],
      note: 'Serwer ma odpowiadać, a nie szukać.' }] },
    { plik: 'tlo', pytania: [22, 23, 24, 88, 89], svg: ['warstwy', {
      title: 'Kiedy skan jest ważny?',
      alt: 'Skąd i co potem.',
      rows: [{ name: 'internet, sam skan', desc: 'puka każdy', tag: 'tło', tone: 'ok' }, { name: 'internet i wejście', desc: 'ktoś otworzył drzwi', tag: 'sprawdź', tone: 'no' }, { name: 'ze środka', desc: 'ktoś już jest w domu', tag: 'od razu', tone: 'no' }],
      note: 'Z 552 prób najważniejsze jest 12 udanych.' }] },
    { plik: 'kierunek', pytania: [25, 26, 27, 63, 82, 86, 90], svg: ['warstwy', {
      title: 'Co się powtarza, a co zmienia?',
      alt: 'Dwa rodzaje skanu.',
      rows: [{ name: 'pionowy', desc: 'jeden komputer, wiele portów', tag: 'licz porty', tone: 'net' }, { name: 'poziomy', desc: 'jeden port, 254 komputery', tag: 'licz komputery', tone: 'net' }],
      note: 'Jedna reguła nie złapie obu.' }] },
    { plik: 'okno', pytania: [31, 32, 33, 85, 97, 98], svg: ['warstwy', {
      title: 'Własny skaner też pilnuj',
      alt: 'Wtorek, 22:00 do 23:59.',
      rows: [{ name: 'wtorek 22:30', desc: 'zgodnie z planem', tag: 'cisza', tone: 'ok' }, { name: 'niedziela 3:00', desc: 'kto to zlecił?', tag: 'alarm', tone: 'no' }, { name: 'wyjątek bez godzin', desc: 'nigdy nie krzyknie', tag: 'błąd', tone: 'no' }],
      note: '„To nasz test” sprawdź w historii zadań.' }] },
    { plik: 'blokada', pytania: [34, 35, 36, 74], svg: ['przeplyw', {
      title: 'Jak zablokować cudzymi rękami?',
      alt: 'Automat wierzy adresowi.',
      steps: [{ code: 'obcy', lines: ['SYN z adresem', 'Twojego DNS'], tone: 'no' }, { code: 'automat', lines: ['blokuje', 'ten adres'], tone: 'host' }, { code: 'firma', lines: ['nie ma', 'DNS'], tone: 'no' }, { code: 'naprawa', lines: ['tylko pełne', 'połączenia'], tone: 'ok' }],
      note: 'Podszyty nigdy nie dokończy powitania.' }] },
    { plik: 'v6', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Te same drzwi z dwóch stron',
      alt: 'Port 8081.',
      rows: [{ name: 'IPv4', desc: 'reguła jest', tag: 'zamknięte', tone: 'ok' }, { name: 'IPv6', desc: 'o regule zapomniano', tag: 'otwarte', tone: 'no' }, { name: 'tabela inet', desc: 'jedna reguła na oba', tag: 'zamknięte', tone: 'ok' }],
      note: 'nmap sprawdza IPv6 dopiero z -6.' }] },
    { plik: 'zeek', pytania: [40, 41, 42, 70], svg: ['warstwy', {
      title: 'Co znaczy stan w Zeek?',
      alt: 'conn.log.',
      rows: [{ name: 'S0', desc: 'pytanie bez odpowiedzi', tag: 'cisza', tone: 'no' }, { name: 'REJ', desc: 'odmowa', tag: 'zamknięty', tone: 'host' }, { name: 'SF', desc: 'normalna rozmowa', tag: 'udana', tone: 'ok' }],
      note: 'Kopia zapasowa ma wiele celów, ale same SF.' }] },
    { plik: 'syn', pytania: [43, 44, 45, 72], svg: ['przeplyw', {
      title: 'Dlaczego aplikacja nic nie wie?',
      alt: 'Skan SYN.',
      steps: [{ code: 'SYN', lines: ['widzi to', 'zapora'], tone: 'ok' }, { code: 'SYN-ACK', lines: ['odpowiada', 'jądro'], tone: 'host' }, { code: 'RST', lines: ['skaner', 'przerywa'], tone: 'no' }, { code: 'aplikacja', lines: ['nic nie', 'dostała'], tone: 'no' }],
      note: 'Szukaj w sieci, a nie w logu aplikacji.' }] },
    { plik: 'banner', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Co mówi strona błędu?',
      alt: 'Poproś o coś, czego nie ma.',
      rows: [{ name: 'domyślna', desc: 'wersja i cały stos', tag: 'za dużo', tone: 'no' }, { name: 'własna', desc: '„Błąd nr 7f3a”', tag: 'w sam raz', tone: 'ok' }, { name: 'log', desc: 'wszystko pod tym numerem', tag: 'dla Ciebie', tone: 'ok' }],
      note: 'Obcy zrobi to samo żądanie.' }] },
    { plik: 'ct', pytania: [49, 50, 51, 73], svg: ['przeplyw', {
      title: 'Skąd znali nazwę?',
      alt: 'test-admin.',
      steps: [{ code: 'certyfikat', lines: ['wystawiony', 'wczoraj'], tone: 'net' }, { code: 'CT', lines: ['jawny', 'spis'], tone: 'host' }, { code: 'boty', lines: ['czytają go', 'na bieżąco'], tone: 'no' }, { code: 'próby', lines: ['logowania', 'dzisiaj'], tone: 'no' }],
      note: 'Panel schowaj za VPN.' }] },
    { plik: 'ot', pytania: [52, 53, 54, 80], svg: ['warstwy', {
      title: 'Kogo nie wolno skanować?',
      alt: 'Sterownik PLC.',
      rows: [{ name: 'skan portów', desc: 'stary sterownik staje', tag: 'nie', tone: 'no' }, { name: 'słuchanie ze SPAN', desc: 'nikogo nie zaczepia', tag: 'tak', tone: 'ok' }, { name: 'bez zgody', desc: 'nawet publiczne', tag: 'nie', tone: 'no' }],
      note: 'Zacznij od listy wyłączeń.' }] },
    { plik: 'probki', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Ile skanu zobaczy router?',
      alt: '1000 portów, po jednym pakiecie.',
      rows: [{ name: 'co tysięczny pakiet', desc: 'średnio 1 z 1000', tag: 'prawie nic', tone: 'no' }, { name: 'każdy pakiet', desc: '1000 z 1000', tag: 'cały skan', tone: 'ok' }],
      note: 'Do liczenia ruchu próbki wystarczą.' }] },
    { plik: 'dryf', pytania: [58, 59, 60, 91, 92, 99], svg: ['przeplyw', {
      title: 'Skąd wziął się nowy port?',
      alt: '22, 80, 443 i nagle 8081.',
      steps: [{ code: 'zmiana', lines: ['ktoś włączył', 'Actuator'], tone: 'host' }, { code: 'CI', lines: ['porty', 'a lista'], tone: 'net' }, { code: 'różnica', lines: ['8081', 'nie ma na liście'], tone: 'no' }, { code: 'wdrożenie', lines: ['stoi, aż ktoś', 'to opisze'], tone: 'ok' }],
      note: 'Portów z Compose taki test nie zobaczy.' }] },
    { plik: 'miejsca', pytania: [68, 69, 78, 79], svg: ['warstwy', {
      title: 'Skąd patrzysz?',
      alt: 'Ten sam serwer.',
      rows: [{ name: 'z serwera', desc: 'widać też 127.0.0.1', tag: 'wszystko', tone: 'host' }, { name: 'z sieci, przedtem', desc: '5005, 6379, 8081, 9090', tag: '4 za dużo', tone: 'no' }, { name: 'z sieci, potem', desc: '22, 80, 443', tag: 'tak ma być', tone: 'ok' }],
      note: 'Usługi działają dalej, tylko lokalnie.' }] },
    { plik: 'test', pytania: [100], svg: ['warstwy', {
      title: 'Czy alarm jeszcze działa?',
      alt: 'Rok bez alarmów.',
      rows: [{ name: 'nikt nie skanował', desc: 'może', tag: 'nie wiadomo', tone: 'host' }, { name: 'reguła nie działa', desc: 'też może', tag: 'nie wiadomo', tone: 'no' }, { name: 'własny skan', desc: 'szybki i wolny', tag: 'wiadomo', tone: 'ok' }],
      note: 'Cisza sama niczego nie dowodzi.' }] },
  ],
  '07': [
    { plik: 'dowod', pytania: [1, 2, 3, 61, 64, 65], svg: ['warstwy', {
      title: 'O co pyta klient?',
      alt: 'Jak przy odbiorze paczki.',
      rows: [{ name: 'kto podpisał?', desc: 'bez tego: dowód własnej roboty', tag: 'trust-all', tone: 'no' }, { name: 'na kogo?', desc: 'bez tego: cudzy prawdziwy dowód', tag: 'verifier true', tone: 'no' }, { name: 'oba pytania', desc: 'domyślna Java', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Każde łapie kogoś innego.' }] },
    { plik: 'nazwa', pytania: [4, 5, 6, 81, 82], svg: ['warstwy', {
      title: 'Kto przejdzie?',
      alt: 'Klient łączy się z localhost.',
      rows: [{ name: 'samopodpisany', desc: 'nikt go nie podpisał', tag: 'odmowa: podpis', tone: 'ok' }, { name: 'other.lab', desc: 'prawdziwy, za darmo', tag: 'odmowa: nazwa', tone: 'ok' }, { name: 'CA inspekcji', desc: 'znane firmie', tag: 'odmowa: pin', tone: 'ok' }],
      note: 'Test nazwy rób certyfikatem od znanego CA.' }] },
    { plik: 'lancuch', pytania: [7, 8, 9, 73], svg: ['przeplyw', {
      title: 'Brakujące ogniwo',
      alt: 'PKIX path building failed.',
      steps: [{ code: 'liść', lines: ['serwer', 'wysłał'], tone: 'ok' }, { code: 'pośredni', lines: ['serwer', 'nie wysłał'], tone: 'no' }, { code: 'CA', lines: ['Java', 'zna'], tone: 'ok' }, { code: 'naprawa', lines: ['serwer wysyła', 'oba'], tone: 'ok' }],
      note: 'Przeglądarka dobiera ogniwo sama.' }] },
    { plik: 'maven', pytania: [10, 11, 12, 72], svg: ['warstwy', {
      title: 'Kto zna firmowe CA?',
      alt: 'Laptop z inspekcją TLS.',
      rows: [{ name: 'Windows', desc: 'wgrała je firma', tag: 'zna', tone: 'ok' }, { name: 'Java i Maven', desc: 'mają osobną listę', tag: 'nie zna', tone: 'no' }, { name: 'po dodaniu CA', desc: 'sprawdzanie dalej działa', tag: 'zna', tone: 'ok' }],
      note: 'Nie wyłączaj sprawdzania, tylko dopisz CA.' }] },
    { plik: 'pin', pytania: [13, 14, 15, 69, 97], svg: ['warstwy', {
      title: 'Skąd ten klucz?',
      alt: 'Ta sama domena.',
      rows: [{ name: 'dom, telefon', desc: 'klucz serwera', tag: 'zgadza się', tone: 'ok' }, { name: 'całe biuro', desc: 'firmowe CA', tag: 'inspekcja', tone: 'host' }, { name: 'jedno biuro', desc: 'wystawcy nikt nie zna', tag: 'ktoś w środku', tone: 'no' }],
      note: 'Pin nie wie dlaczego, wie tylko, że jest inaczej.' }] },
    { plik: 'rotacja', pytania: [16, 17, 18, 74, 85, 86], svg: ['warstwy', {
      title: 'Co przeżyje odnowienie?',
      alt: 'Pin.',
      rows: [{ name: 'skrót certyfikatu', desc: 'zmienia się za każdym razem', tag: 'nie', tone: 'no' }, { name: 'skrót klucza', desc: 'zostaje, póki klucz ten sam', tag: 'zwykle', tone: 'host' }, { name: 'klucz i zapasowy', desc: 'działa też po wymianie', tag: 'tak', tone: 'ok' }],
      note: 'Telefony aktualizują się miesiącami.' }] },
    { plik: 'sslmode', pytania: [19, 20, 21, 71, 95, 96], svg: ['warstwy', {
      title: 'Czy wiesz, z kim rozmawiasz?',
      alt: 'PostgreSQL, sslmode.',
      rows: [{ name: 'require', desc: 'szyfruje i o nic nie pyta', tag: 'nie', tone: 'no' }, { name: 'verify-ca', desc: 'sprawdza podpis', tag: 'prawie', tone: 'host' }, { name: 'verify-full', desc: 'podpis i nazwa', tag: 'tak', tone: 'ok' }],
      note: 'W MySQL to VERIFY_IDENTITY.' }] },
    { plik: 'mtls', pytania: [22, 23, 24, 68, 70, 90], svg: ['przeplyw', {
      title: 'Dlaczego partner nie widzi klienta?',
      alt: 'mTLS i inspekcja.',
      steps: [{ code: 'klient', lines: ['ma', 'klucz'], tone: 'ok' }, { code: 'proxy', lines: ['otwiera', 'rozmowę'], tone: 'host' }, { code: 'partner', lines: ['pyta proxy', 'o klucz'], tone: 'no' }, { code: 'naprawa', lines: ['bez', 'otwierania'], tone: 'ok' }],
      note: 'Klucza nie da się przekazać dalej, i dobrze.' }] },
    { plik: 'strip', pytania: [25, 26, 27, 66, 67], svg: ['przeplyw', {
      title: 'Kiedy można ukraść HTTPS?',
      alt: 'Pierwsza wizyta.',
      steps: [{ code: 'http://', lines: ['pierwsze', 'żądanie'], tone: 'no' }, { code: 'obcy', lines: ['zatrzymuje', 'przejście'], tone: 'no' }, { code: 'HSTS', lines: ['działa', 'od drugiej'], tone: 'host' }, { code: 'preload', lines: ['działa', 'od pierwszej'], tone: 'ok' }],
      note: 'Wpisany adres bez https zaczyna od HTTP.' }] },
    { plik: 'ssh', pytania: [28, 29, 30, 79], svg: ['warstwy', {
      title: 'Klucz hosta się zmienił',
      alt: 'Jak sprawdzić?',
      rows: [{ name: '„yes”', desc: 'wierzysz na słowo', tag: 'źle', tone: 'no' }, { name: 'odcisk tą samą siecią', desc: 'oszust poda swój', tag: 'źle', tone: 'no' }, { name: 'odcisk z konsoli', desc: 'inna droga', tag: 'dobrze', tone: 'ok' }],
      note: 'Nowy serwer i oszust wyglądają tak samo.' }] },
    { plik: 'global', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kogo dotyczy ta linijka?',
      alt: 'SSLContext.',
      rows: [{ name: 'setDefault', desc: 'każda biblioteka w JVM', tag: 'wszyscy', tone: 'no' }, { name: 'własny kontekst', desc: 'jeden klient', tag: 'jeden', tone: 'ok' }],
      note: 'Błąd widać gdzie indziej niż jego przyczynę.' }] },
    { plik: 'audyt', pytania: [34, 35, 36, 75, 76], svg: ['warstwy', {
      title: 'Czego szukać w kodzie?',
      alt: 'Ten sam projekt.',
      rows: [{ name: 'grep', desc: 'słowo, także w komentarzu', tag: '8 wierszy', tone: 'no' }, { name: 'drzewo składni', desc: 'pusta metoda', tag: '4 błędy', tone: 'ok' }],
      note: 'grep pominął właściwość, o którą nikt nie zapytał.' }] },
    { plik: 'proxy', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Skąd zielona kłódka?',
      alt: 'Proxy, które nie sprawdza.',
      steps: [{ code: 'serwer', lines: ['certyfikat', 'wygasł'], tone: 'no' }, { code: 'proxy', lines: ['nie patrzy', 'na to'], tone: 'no' }, { code: 'proxy', lines: ['podpisuje', 'swoim CA'], tone: 'host' }, { code: 'użytkownik', lines: ['widzi', 'kłódkę'], tone: 'no' }],
      note: 'Sprawdź to stroną z wygasłym certyfikatem.' }] },
    { plik: 'klucz', pytania: [40, 41, 42, 89], svg: ['warstwy', {
      title: 'Kto może być bankiem?',
      alt: 'Klucz CA inspekcji.',
      rows: [{ name: 'plik na dysku', desc: '40 osób może go skopiować', tag: 'każdy z nich', tone: 'no' }, { name: 'HSM', desc: 'podpisze, ale nie wyjdzie', tag: 'tylko proxy', tone: 'ok' }, { name: 'stare CA', desc: 'kopia działa, aż je usuniesz', tag: 'usuń', tone: 'host' }],
      note: 'Kopia pliku nie zostawia śladu.' }] },
    { plik: 'gniazdo', pytania: [43, 44, 45, 78, 55, 56, 57], svg: ['warstwy', {
      title: 'Kto sprawdza nazwę sam?',
      alt: 'Domyślnie.',
      rows: [{ name: 'HttpClient', desc: 'wie, że to HTTPS', tag: 'tak', tone: 'ok' }, { name: 'SSLSocket', desc: 'trzeba ustawić „HTTPS”', tag: 'nie', tone: 'no' }, { name: 'Kafka', desc: 'domyślnie https', tag: 'tak', tone: 'ok' }, { name: 'Kafka, puste', desc: 'puste znaczy: nie sprawdzaj', tag: 'nie', tone: 'no' }],
      note: 'Szyfrowanie działa w każdym z nich.' }] },
    { plik: 'passkey', pytania: [46, 47, 48, 77], svg: ['warstwy', {
      title: 'Czy da się oddać oszustowi?',
      alt: 'bank i bamk.',
      rows: [{ name: 'hasło', desc: 'wpiszesz wszędzie', tag: 'tak', tone: 'no' }, { name: 'kod SMS', desc: 'wpiszesz wszędzie', tag: 'tak', tone: 'no' }, { name: 'passkey', desc: 'zna tylko domenę banku', tag: 'nie', tone: 'ok' }],
      note: 'Człowiek przeoczy literę, a klucz nie.' }] },
    { plik: 'aitm', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Dlaczego krótki kod nie pomógł?',
      alt: 'Wszystko trwa sekundy.',
      steps: [{ code: 'ofiara', lines: ['wpisuje', 'hasło i kod'], tone: 'host' }, { code: 'fałszywa', lines: ['przepisuje', 'do prawdziwej'], tone: 'no' }, { code: 'sesja', lines: ['dostaje', 'ją obcy'], tone: 'no' }, { code: 'naprawa', lines: ['zamknij', 'sesje'], tone: 'ok' }],
      note: 'Nowe hasło nie zamyka starych sesji.' }] },
    { plik: 'hsts', pytania: [52, 53, 54, 91, 92], svg: ['przeplyw', {
      title: 'Jak wdrażać HSTS?',
      alt: 'Pomyłka trwa tyle co max-age.',
      steps: [{ code: 'spis', lines: ['HTTPS', 'na każdej'], tone: 'net' }, { code: '5 minut', lines: ['sprawdź,', 'co padło'], tone: 'ok' }, { code: 'miesiąc', lines: ['i sub-', 'domeny'], tone: 'host' }, { code: 'rok', lines: ['dopiero', 'teraz'], tone: 'ok' }],
      note: 'Przycisku „mimo to przejdź” nie będzie.' }] },
    { plik: 'biuro', pytania: [58, 59, 60, 98], svg: ['warstwy', {
      title: 'Awaria czy ktoś w środku?',
      alt: 'Błędy certyfikatu.',
      rows: [{ name: 'wszędzie', desc: 'zły certyfikat serwera', tag: 'awaria', tone: 'host' }, { name: 'jedno biuro', desc: 'i nowy MAC bramy', tag: 'ktoś w środku', tone: 'no' }],
      note: 'Potem włącz DAI i 802.1X.' }] },
    { plik: 'testy', pytania: [62, 63, 80, 87, 88], svg: ['warstwy', {
      title: 'Czy ten test coś mówi?',
      alt: 'Klient TLS.',
      rows: [{ name: 'dobry serwer', desc: 'zda też „ufam każdemu”', tag: 'za mało', tone: 'no' }, { name: 'samopodpisany', desc: 'ma odmówić', tag: 'potrzebny', tone: 'ok' }, { name: 'dobre CA, zła nazwa', desc: 'ma odmówić', tag: 'potrzebny', tone: 'ok' }],
      note: 'Domyślny klient nie oddał ani jednego tokenu.' }] },
    { plik: 'obejscie', pytania: [93, 94], svg: ['przeplyw', {
      title: 'Jak oszukać ten pin?',
      alt: 'Pętla po całej tablicy.',
      steps: [{ code: 'obcy liść', lines: ['własny', 'klucz'], tone: 'no' }, { code: 'dołożony', lines: ['publiczny cert', 'ofiary'], tone: 'no' }, { code: 'pętla', lines: ['znalazła', 'pin'], tone: 'host' }, { code: 'połączono', lines: ['z kluczem', 'obcego'], tone: 'no' }],
      note: 'Najpierw podpis i nazwa, a pin tylko na c[0].' }] },
    { plik: 'usl', pytania: [99, 100], svg: ['warstwy', {
      title: 'Jak ma się przedstawiać 80 usług?',
      alt: 'W klastrze.',
      rows: [{ name: 'pinning', desc: 'setki par do poprawiania', tag: 'za trudne', tone: 'no' }, { name: 'mTLS', desc: 'wymiana kluczy sama', tag: 'kto to?', tone: 'ok' }, { name: 'reguły', desc: 'orders może wołać payments', tag: 'co wolno?', tone: 'ok' }],
      note: 'Certyfikat nie mówi, co wolno.' }] },
  ],
  '08': [
    { plik: 'trzy', pytania: [1, 2, 3, 4, 5, 6, 61, 62, 67], svg: ['warstwy', {
      title: 'Który nadajnik jest prawdziwy?',
      alt: 'Wszystkie nazywają się FIRMA.',
      rows: [{ name: 'prawdziwy', desc: 'znany adres, kanał 44, 802.1X', tag: 'wszystko pasuje', tone: 'ok' }, { name: 'zły bliźniak', desc: 'obcy adres, sieć otwarta', tag: 'adres', tone: 'no' }, { name: 'klon', desc: 'znany adres, kanał 6, hasło', tag: 'reszta', tone: 'no' }],
      note: 'Nazwę i adres da się przepisać.' }] },
    { plik: 'kabel', pytania: [7, 8, 9, 75, 76], svg: ['przeplyw', {
      title: 'Jak znaleźć obcy nadajnik?',
      alt: 'Sieć „drukarka”.',
      steps: [{ code: 'w powietrzu', lines: ['adres', '…77:21'], tone: 'no' }, { code: 'w kablu', lines: ['adres', '…77:20'], tone: 'host' }, { code: 'gniazdko', lines: ['sw3', 'Gi1/0/14'], tone: 'net' }, { code: 'port', lines: ['wyłącz', 'od razu'], tone: 'ok' }],
      note: 'Radio i kabel jednego pudełka mają sąsiednie adresy.' }] },
    { plik: 'deauth', pytania: [10, 11, 12, 63, 64, 71], svg: ['przeplyw', {
      title: '„Rozłączcie się!”',
      alt: 'Podrobiona ramka.',
      steps: [{ code: 'obcy', lines: ['udaje', 'nadajnik'], tone: 'no' }, { code: 'bez PMF', lines: ['6 klientów', 'posłuchało'], tone: 'no' }, { code: 'z PMF', lines: ['brak', 'podpisu'], tone: 'ok' }, { code: 'zostają', lines: ['14', 'z 20'], tone: 'ok' }],
      note: 'ieee80211w=2 znaczy „wymagane”.' }] },
    { plik: 'kosze', pytania: [13, 14, 15, 65, 66, 85, 86], svg: ['warstwy', {
      title: 'Na co krzyczeć?',
      alt: '9 obcych nadajników.',
      rows: [{ name: 'nasza nazwa', desc: 'udaje nas', tag: 'alarm', tone: 'no' }, { name: 'nasz kabel', desc: 'wpięty u nas', tag: 'alarm', tone: 'no' }, { name: 'reszta', desc: '7 sąsiadów i telefonów', tag: 'cisza', tone: 'ok' }],
      note: '2 trafne z 9 to 22%.' }] },
    { plik: 'peap', pytania: [16, 17, 18, 72, 73, 95, 96], svg: ['warstwy', {
      title: 'Kto kogo sprawdza?',
      alt: '802.1X.',
      rows: [{ name: 'PEAP bez certyfikatu', desc: 'telefon powie każdemu', tag: 'wyłudzisz', tone: 'no' }, { name: 'PEAP, CA i nazwa', desc: 'telefon najpierw pyta', tag: 'trudno', tone: 'host' }, { name: 'EAP-TLS', desc: 'nie ma hasła do oddania', tag: 'nie wyłudzisz', tone: 'ok' }],
      note: 'Ustaw to z MDM, żeby nikt nie kliknął „pomiń”.' }] },
    { plik: 'wspolne', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Jak odebrać dostęp jednej osobie?',
      alt: 'Odeszła z firmy.',
      rows: [{ name: 'jedno hasło', desc: 'zmiana u wszystkich', tag: 'nikt nie zmienia', tone: 'no' }, { name: 'certyfikaty', desc: 'unieważniasz jeden', tag: 'tego dnia', tone: 'ok' }],
      note: 'Trzy lata bez zmiany to trzy lata odejść.' }] },
    { plik: 'stary', pytania: [22, 23, 24, 90], svg: ['warstwy', {
      title: 'Co z urządzeniem z 2014 roku?',
      alt: 'Nie umie PMF.',
      rows: [{ name: 'PMF off dla wszystkich', desc: 'cała firma słabiej', tag: 'nie', tone: 'no' }, { name: 'osobna sieć', desc: 'tylko skanery, z datą końca', tag: 'tak', tone: 'ok' }],
      note: 'Wyjątek musi mieć właściciela i termin.' }] },
    { plik: 'goscie', pytania: [25, 26, 27, 89, 99], svg: ['warstwy', {
      title: 'Kto kogo widzi?',
      alt: 'Osobne sieci.',
      rows: [{ name: 'gość, gość', desc: 'nie ma po co', tag: 'nie', tone: 'no' }, { name: 'gość, internet', desc: 'po to jest', tag: 'tak', tone: 'ok' }, { name: 'kamera, rejestrator', desc: 'po to jest', tag: 'tak', tone: 'ok' }, { name: 'kamera, internet', desc: 'nie ma po co', tag: 'nie', tone: 'no' }],
      note: 'Sprawdź dwoma laptopami.' }] },
    { plik: 'offline', pytania: [28, 29, 30, 69, 77, 83, 84], svg: ['warstwy', {
      title: 'Ile trwa zgadywanie?',
      alt: 'Milion prób na sekundę.',
      rows: [{ name: '8 cyfr', desc: '10^8 możliwości', tag: '100 s', tone: 'no' }, { name: '12 losowych znaków', desc: '62^12 możliwości', tag: '102 mln lat', tone: 'ok' }, { name: 'SAE', desc: 'każda próba przez sieć', tag: 'nie w domu', tone: 'ok' }],
      note: 'Przy WPA2 wystarczy raz nagrać powitanie.' }] },
    { plik: 'wps', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Jak ominąć najlepsze hasło?',
      alt: 'Przycisk i PIN.',
      steps: [{ code: 'hasło', lines: ['ma 30', 'znaków'], tone: 'ok' }, { code: 'WPS', lines: ['ma PIN,', '8 cyfr'], tone: 'no' }, { code: 'w częściach', lines: ['4 cyfry,', 'potem 3'], tone: 'no' }, { code: 'wejście', lines: ['bez', 'hasła'], tone: 'no' }],
      note: '10 000 + 1000 prób, a ósma cyfra jest kontrolna.' }] },
    { plik: 'ukryty', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Co daje ukrycie nazwy?',
      alt: 'Laptop w pociągu.',
      steps: [{ code: 'sieć', lines: ['milczy', 'w biurze'], tone: 'host' }, { code: 'laptop', lines: ['musi pytać', 'sam'], tone: 'no' }, { code: 'w pociągu', lines: ['„jest tu', 'FIRMA?”'], tone: 'no' }, { code: 'obcy', lines: ['zna już', 'nazwę'], tone: 'no' }],
      note: 'Nazwa to szyld, a nie zamek.' }] },
    { plik: 'losowy', pytania: [37, 38, 39, 74, 80], svg: ['warstwy', {
      title: 'Czyj to adres?',
      alt: 'Druga cyfra MAC.',
      rows: [{ name: '2, 6, A, E', desc: 'telefon wymyślił go sam', tag: 'losowy', tone: 'host' }, { name: 'inna', desc: 'nadał producent', tag: 'fabryczny', tone: 'net' }, { name: 'certyfikat', desc: 'ten sam w każdej sieci', tag: 'rozpoznasz', tone: 'ok' }],
      note: 'Każdy MAC da się podrobić, więc nie licz na listy.' }] },
    { plik: 'przejsc', pytania: [40, 41, 42, 68], svg: ['warstwy', {
      title: 'Co wybierze klient?',
      alt: 'Tryb WPA2/WPA3.',
      rows: [{ name: 'AKM 2 i 8', desc: 'może po staremu, więc to robi', tag: 'WPA2', tone: 'no' }, { name: 'tylko AKM 8', desc: 'nie ma wyboru', tag: 'WPA3', tone: 'ok' }],
      note: 'Podaj datę wyłączenia, inaczej nie nadejdzie.' }] },
    { plik: 'owe', pytania: [43, 44, 45, 70], svg: ['warstwy', {
      title: 'Co obiecuje kłódka?',
      alt: 'Kawiarnia, Enhanced Open.',
      rows: [{ name: 'nikt nie podsłucha', desc: 'rozmowa jest zaszyfrowana', tag: 'tak', tone: 'ok' }, { name: 'to nasza kawiarnia', desc: 'nikt tego nie sprawdził', tag: 'nie', tone: 'no' }],
      note: 'Dlatego dalej potrzebny jest TLS albo VPN.' }] },
    { plik: 'wips', pytania: [46, 47, 48, 79, 100], svg: ['warstwy', {
      title: 'Kogo wolno rozłączyć?',
      alt: 'Automatyczna obrona.',
      rows: [{ name: 'obcy w naszym kablu', desc: 'wyłącz port', tag: 'wolno', tone: 'ok' }, { name: 'sieć za ścianą', desc: 'obca, ale legalna', tag: 'nie wolno', tone: 'no' }],
      note: 'Do bliźniaka wyślij człowieka, a nie ramki.' }] },
    { plik: 'bajty', pytania: [49, 50, 51, 78, 81, 82, 87, 88], svg: ['warstwy', {
      title: 'Co znaczy c0 00?',
      alt: 'Najpierw młodszy bajt.',
      rows: [{ name: '0x00C0', desc: 'bity 0x40 i 0x80 ustawione', tag: 'wymagane', tone: 'ok' }, { name: '0xC000', desc: 'te bity są zerami', tag: '„brak”, błąd', tone: 'no' }, { name: '80 00', desc: 'tylko bit 0x80', tag: 'potrafi', tone: 'host' }, { name: '00 00', desc: 'żadnego bitu', tag: 'brak', tone: 'no' }],
      note: 'Program nie zgłosi błędu, tylko się pomyli.' }] },
    { plik: 'szum', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Atak czy mikrofalówka?',
      alt: 'Kamera gubi obraz.',
      rows: [{ name: 'ramki deauth', desc: 'ktoś rozłącza', tag: 'atak', tone: 'no' }, { name: 'sam szum', desc: 'nikt nic nie mówi', tag: 'zakłócenia', tone: 'host' }],
      note: 'Szum pokaże analizator widma, a nie podsłuch.' }] },
    { plik: 'kopia', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Skąd dwa laptopy?',
      alt: 'Warszawa i Gdańsk w 5 minut.',
      rows: [{ name: 'klucz w pliku', desc: 'można skopiować', tag: 'da się', tone: 'no' }, { name: 'klucz w TPM', desc: 'podpisze, ale nie wyjdzie', tag: 'nie da się', tone: 'ok' }],
      note: 'Unieważnij stary, a nowy zrób w TPM.' }] },
    { plik: 'panel', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kogo wpuszcza panel?',
      alt: 'Podsieć biura.',
      rows: [{ name: 'kto jest w biurze', desc: 'także gość z kablem', tag: 'źle', tone: 'no' }, { name: 'kto się zalogował', desc: 'i ma drugi składnik', tag: 'dobrze', tone: 'ok' }],
      note: 'Sprawdź, podłączając się jak gość.' }] },
    { plik: 'sygnal', pytania: [91, 92], svg: ['warstwy', {
      title: 'Gdzie szukać?',
      alt: 'Siła sygnału.',
      rows: [{ name: 'A: −42 dBm', desc: 'tu zacznij', tag: 'najbliżej', tone: 'ok' }, { name: 'B: −61 dBm', desc: '79 razy słabiej', tag: 'dalej', tone: 'host' }, { name: 'C: −78 dBm', desc: 'jeszcze 50 razy słabiej', tag: 'najdalej', tone: 'no' }],
      note: 'Co 10 dB to 10 razy.' }] },
    { plik: 'roznica', pytania: [97, 98], svg: ['przeplyw', {
      title: 'Kto wysłał te ramki?',
      alt: 'Kontroler i sensor.',
      steps: [{ code: 'sensor', lines: ['usłyszał', '130'], tone: 'net' }, { code: 'kontroler', lines: ['wysłał', '2'], tone: 'ok' }, { code: 'różnica', lines: ['130 − 2', '= 128'], tone: 'no' }, { code: 'restart AP', lines: ['rosną', 'obie'], tone: 'host' }],
      note: 'Dlatego licz różnicę, a nie samą liczbę.' }] },
    { plik: 'ofiara', pytania: [93, 94], svg: ['przeplyw', {
      title: 'Ktoś podał hasło bliźniakowi',
      alt: 'Pierwsza godzina.',
      steps: [{ code: 'hasło', lines: ['nowe,', 'z innej sieci'], tone: 'ok' }, { code: 'sesje', lines: ['zamknij', 'wszystkie'], tone: 'ok' }, { code: 'logi', lines: ['kto wszedł', 'i skąd'], tone: 'net' }, { code: 'inni', lines: ['kto zniknął', 'z Wi-Fi?'], tone: 'net' }],
      note: 'Samo nowe hasło nie zamyka sesji.' }] },
  ],
  '09': [
    { plik: 'pary', pytania: [1, 2, 3, 61, 74, 81, 83, 84], svg: ['warstwy', {
      title: 'Kto z kim powinien rozmawiać?',
      alt: '200 komputerów, port 445.',
      rows: [{ name: 'komputer, serwer', desc: 'wspólne pliki, wydruki', tag: 'zwykłe', tone: 'ok' }, { name: 'komputer, komputer', desc: '200 × 199 dróg, potrzebnych 0', tag: 'alarm', tone: 'no' }],
      note: 'VLAN nie rozdzieli dwóch komputerów z tej samej grupy.' }] },
    { plik: 'usluga', pytania: [4, 5, 6, 7, 8, 9, 63, 64, 71], svg: ['przeplyw', {
      title: 'Jak uruchomić program u sąsiada?',
      alt: 'Trzy kroki przez sieć.',
      steps: [{ code: 'plik', lines: ['do', 'ADMIN$'], tone: 'no' }, { code: 'svcctl', lines: ['utwórz', 'usługę'], tone: 'no' }, { code: 'start', lines: ['program', 'działa'], tone: 'no' }, { code: 'ślad', lines: ['7045', 'na celu'], tone: 'ok' }],
      note: 'Administrator robi tak samo, tylko od siebie.' }] },
    { plik: 'smb3', pytania: [10, 11, 12, 65, 78, 82, 99], svg: ['warstwy', {
      title: 'Co widać po zaszyfrowaniu?',
      alt: 'SMB3.',
      rows: [{ name: 'para komputerów', desc: 'kto z kim', tag: 'widać', tone: 'ok' }, { name: 'nazwa pliku w sieci', desc: 'zamknięty list', tag: 'nie widać', tone: 'no' }, { name: 'nazwa na komputerze', desc: 'zdarzenie 5145', tag: 'widać', tone: 'ok' }],
      note: 'Szyfruj i czytaj zdarzenia z komputerów.' }] },
    { plik: 'skad', pytania: [13, 14, 15, 16, 17, 18, 66, 69, 70], svg: ['warstwy', {
      title: 'Skąd loguje się administrator?',
      alt: 'Konto admin1.',
      rows: [{ name: 'swój komputer, .5', desc: 'zawsze stąd', tag: 'zwykłe', tone: 'ok' }, { name: 'marketing, .11', desc: 'pierwszy raz w historii', tag: 'alarm', tone: 'no' }],
      note: 'Konto jest prawdziwe, więc patrz na miejsce.' }] },
    { plik: 'winrm', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Co powie który log?',
      alt: 'Zdalny PowerShell.',
      rows: [{ name: 'sieć', desc: 'POST /wsman, kto do kogo', tag: 'że był', tone: 'net' }, { name: '4104 na celu', desc: 'treść skryptu', tag: 'co zrobił', tone: 'ok' }],
      note: 'Wpuszczaj tylko od administratorów.' }] },
    { plik: 'kopia', pytania: [22, 23, 24, 88], svg: ['warstwy', {
      title: 'Człowiek czy program?',
      alt: 'Konto svc-backup.',
      rows: [{ name: 'serwer kopii, noc', desc: 'wszystkie serwery, jak co noc', tag: 'zwykłe', tone: 'ok' }, { name: 'stacja, 14 w 20 min', desc: 'nowe komputery jeden po drugim', tag: 'alarm', tone: 'no' }],
      note: 'Konto usługi ma działać tylko z jednego miejsca.' }] },
    { plik: 'rola', pytania: [25, 26, 27, 97, 98], svg: ['warstwy', {
      title: 'Jak opisać wyjątek?',
      alt: 'Serwer wdrożeń i skaner.',
      rows: [{ name: '300 wyjątków', desc: 'po jednym na parę', tag: 'nikt nie zadba', tone: 'no' }, { name: 'rola', desc: 'skąd, kiedy, jakim kontem', tag: 'jedna reguła', tone: 'ok' }],
      note: 'Skaner z kontem dyrektora to już nie rola.' }] },
    { plik: 'baza', pytania: [28, 29, 30, 87], svg: ['przeplyw', {
      title: 'Kiedy włamywacz jest normą?',
      alt: 'Baza zrobiona wczoraj.',
      steps: [{ code: 'włamanie', lines: ['3 tygodnie', 'temu'], tone: 'no' }, { code: 'baza', lines: ['spisana', 'wczoraj'], tone: 'host' }, { code: 'reguła', lines: ['„to już', 'było”'], tone: 'no' }, { code: 'naprawa', lines: ['baza sprzed', 'włamania'], tone: 'ok' }],
      note: 'Reguła „stacja ze stacją nigdy” historii nie potrzebuje.' }] },
    { plik: 'sensor', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Dlaczego Zeek nic nie widział?',
      alt: 'ws1 i ws2 na jednym przełączniku.',
      steps: [{ code: 'ws1', lines: ['wysyła', 'do ws2'], tone: 'no' }, { code: 'przełącznik', lines: ['oddaje', 'od razu'], tone: 'host' }, { code: 'rdzeń', lines: ['nic nie', 'dostał'], tone: 'no' }, { code: 'Zeek', lines: ['stoi', 'przy rdzeniu'], tone: 'no' }],
      note: 'Zbieraj też z komputerów albo z dostępu.' }] },
    { plik: 'ssh', pytania: [34, 35, 36, 72], svg: ['warstwy', {
      title: 'Komu wierzyć?',
      alt: 'Czy logowanie się udało?',
      rows: [{ name: 'Zeek', desc: 'zgaduje po rozmiarze', tag: 'podpowiedź', tone: 'host' }, { name: 'sshd', desc: 'sam wpuszczał', tag: 'dowód', tone: 'ok' }],
      note: 'Długi komunikat potrafi zmylić Zeeka.' }] },
    { plik: 'graf', pytania: [37, 38, 39, 76, 85, 86], svg: ['przeplyw', {
      title: 'Kogo odizolować?',
      alt: 'Idź za udanymi połączeniami.',
      steps: [{ code: 'ws1', lines: ['wszedł na', 'ws2 i ws3'], tone: 'no' }, { code: 'ws2', lines: ['wszedł na', 'sql1'], tone: 'no' }, { code: 'sql1', lines: ['wszedł na', 'dc1'], tone: 'no' }, { code: 'ws4', lines: ['odmówił:', 'sprawdź logi'], tone: 'host' }],
      note: 'Wszystkie przejęte w jednej chwili.' }] },
    { plik: 'laps', pytania: [40, 41, 42, 73], svg: ['warstwy', {
      title: 'Ile drzwi otwiera jeden klucz?',
      alt: 'Lokalny administrator.',
      rows: [{ name: 'jedno hasło', desc: 'skrót z ws1 pasuje wszędzie', tag: '400 drzwi', tone: 'no' }, { name: 'LAPS', desc: 'każdy komputer ma inne', tag: '1 drzwi', tone: 'ok' }],
      note: 'Sprawdź na dwóch komputerach, a nie w raporcie.' }] },
    { plik: 'k8s', pytania: [43, 44, 45, 75, 93, 94], svg: ['warstwy', {
      title: 'Kto może wejść do poda?',
      alt: 'Kubernetes.',
      rows: [{ name: 'bez polityk', desc: 'każdy z każdym', tag: 'domyślnie', tone: 'no' }, { name: 'polityka bez CNI', desc: 'zapisana, ale nikt nie czyta', tag: 'dalej każdy', tone: 'no' }, { name: 'polityka i CNI', desc: 'tylko wymienieni', tag: 'działa', tone: 'ok' }],
      note: 'Na wyjściu pamiętaj też o DNS.' }] },
    { plik: 'java', pytania: [46, 47, 48, 80], svg: ['przeplyw', {
      title: 'Dlaczego sklep puka do domeny?',
      alt: 'Proces java, port 445.',
      steps: [{ code: 'żądanie', lines: ['przez dziurę', 'w aplikacji'], tone: 'no' }, { code: 'java', lines: ['uruchamia', 'polecenie'], tone: 'no' }, { code: '445', lines: ['do kontrolera', 'domeny'], tone: 'no' }, { code: 'wyjście', lines: ['tylko baza', 'i API'], tone: 'ok' }],
      note: 'Odrzucenie na 445 potraktuj jak alarm.' }] },
    { plik: 'dhcp', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Czyj to był adres?',
      alt: '10.70.0.11.',
      rows: [{ name: 'wczoraj 14:00', desc: 'laptop Anny', tag: 'to był on', tone: 'no' }, { name: 'dziś 9:00', desc: 'laptop Piotra', tag: 'niewinny', tone: 'ok' }],
      note: 'Dopisz nazwę komputera od razu.' }] },
    { plik: 'druk', pytania: [52, 53, 54, 79, 90], svg: ['warstwy', {
      title: 'Drukarka przestała działać',
      alt: 'Po segmentacji.',
      rows: [{ name: 'wyjątek', desc: 'otwarte też dla włamywacza', tag: 'nie', tone: 'no' }, { name: 'serwer wydruku', desc: 'nikt nie łączy się z biurkiem', tag: 'tak', tone: 'ok' }],
      note: 'Najpierw tylko zapisuj, co by zablokowało.' }] },
    { plik: 'strata', pytania: [55, 56, 57, 77], svg: ['warstwy', {
      title: 'Czy brak wpisu coś znaczy?',
      alt: 'capture_loss.log.',
      rows: [{ name: '0,1%', desc: 'sensor widział prawie wszystko', tag: 'raczej nie było', tone: 'ok' }, { name: '18%', desc: 'zgubił prawie co piąty', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Alarmuj, gdy strata przekroczy 1%.' }] },
    { plik: 'bastion', pytania: [58, 59, 60, 95, 96], svg: ['warstwy', {
      title: 'Co da skradzione hasło?',
      alt: 'Bastion.',
      rows: [{ name: 'samo hasło', desc: 'wszystkie serwery', tag: 'całość', tone: 'no' }, { name: 'passkey', desc: 'hasła nie wystarczy', tag: 'nic', tone: 'ok' }, { name: 'osobne konta', desc: 'stacje osobno, serwery osobno', tag: 'jedna warstwa', tone: 'ok' }],
      note: 'Remote Credential Guard nie zostawia hasła na stacji.' }] },
    { plik: 'zapora', pytania: [67, 68, 89, 100], svg: ['warstwy', {
      title: 'Czy blokada jest dobra?',
      alt: 'Dwa pomiary z labu.',
      rows: [{ name: 'atak', desc: '9 z 9 odrzucone', tag: 'ma stanąć', tone: 'ok' }, { name: 'zwykła praca', desc: '5 z 5 działa', tag: 'ma iść', tone: 'ok' }],
      note: 'Blokadę, która przeszkadza, ktoś szybko wyłączy.' }] },
    { plik: 'logon', pytania: [91, 92], svg: ['przeplyw', {
      title: 'Jak złożyć historię?',
      alt: 'Ten sam Logon ID.',
      steps: [{ code: '4624', lines: ['kto', 'wszedł'], tone: 'net' }, { code: '4672', lines: ['ma prawa', 'administratora'], tone: 'host' }, { code: '5145', lines: ['jaki', 'plik'], tone: 'net' }, { code: '7045', lines: ['nowa', 'usługa'], tone: 'no' }],
      note: '7045 numeru nie ma, więc dopasuj po czasie.' }] },
  ],
  '10': [
    { plik: 'rundy', pytania: [25, 26, 27, 61, 62, 63, 64, 87], svg: ['warstwy', {
      title: 'Po co trzy rundy?',
      alt: 'Bez jednej z nich wynik nic nie mówi.',
      rows: [{ name: 'BASE', desc: 'sama zwykła praca', tag: '0 alarmów', tone: 'ok' }, { name: 'OPEN', desc: 'bot bez ochrony', tag: '123 z 124', tone: 'no' }, { name: 'DEF', desc: 'ten sam bot, pełna ochrona', tag: '0 z 124', tone: 'ok' }],
      note: 'Zero w DEF liczy się tylko, gdy w OPEN były szkody.' }] },
    { plik: 'kto', pytania: [3, 6, 9, 12, 15, 18, 65, 66, 67, 68, 69], svg: ['warstwy', {
      title: 'Co zatrzymało co?',
      alt: 'Sześć klas, sześć zabezpieczeń.',
      rows: [{ name: 'ARP', desc: 'DAI na przełączniku', tag: '20 do 0', tone: 'ok' }, { name: 'tunel DNS', desc: 'RPZ w resolverze', tag: '60 do 0', tone: 'ok' }, { name: 'DNS obok', desc: 'zapora', tag: '10 do 0', tone: 'ok' }, { name: 'usługi', desc: '127.0.0.1 i zapora', tag: '4 do 0', tone: 'ok' }, { name: 'tokeny', desc: 'sprawdzanie certyfikatu', tag: '10 do 0', tone: 'ok' }, { name: 'zalew', desc: 'limit_req', tag: '19 do 0', tone: 'ok' }],
      note: 'Żadne nie zastąpi pozostałych.' }] },
    { plik: 'arp', pytania: [1, 2, 49, 50, 51, 89, 90], svg: ['przeplyw', {
      title: 'Jak doszło do kradzieży?',
      alt: '10:01 do 10:07.',
      steps: [{ code: '10:01', lines: ['skan', '200 portów'], tone: 'host' }, { code: '10:03', lines: ['brama ma', 'MAC bota'], tone: 'no' }, { code: '10:05', lines: ['token', 'u bota'], tone: 'no' }, { code: '10:07', lines: ['tunel', 'od ofiary'], tone: 'no' }],
      note: 'Odizoluj oba komputery, bo ofiara też już atakuje.' }] },
    { plik: 'tunel', pytania: [4, 5], svg: ['przeplyw', {
      title: 'Czyj adres widać?',
      alt: 'Tunel DNS.',
      steps: [{ code: '10.80.0.10', lines: ['pyta', 'resolver'], tone: 'no' }, { code: '10.80.0.80', lines: ['pyta dalej,', 'w swoim imieniu'], tone: 'host' }, { code: 'obcy', lines: ['widzi', '.80'], tone: 'net' }, { code: 'log', lines: ['resolvera', 'zna .10'], tone: 'ok' }],
      note: 'Dlatego szukaj w logu resolvera.' }] },
    { plik: 'trzy', pytania: [7, 8, 40, 41, 42, 74], svg: ['warstwy', {
      title: 'Którędy zapytać DNS?',
      alt: 'Trzy drogi.',
      rows: [{ name: 'przez resolver', desc: 'sprawdza listę', tag: 'RPZ', tone: 'ok' }, { name: 'wprost, port 53', desc: 'resolver nic nie wie', tag: 'zapora', tone: 'ok' }, { name: 'DoH, port 443', desc: 'wygląda jak strona', tag: 'zostaje', tone: 'no' }],
      note: 'Serwerowi daj listę miejsc, do których wolno.' }] },
    { plik: 'nasluch', pytania: [10, 11], svg: ['warstwy', {
      title: 'Dla kogo działa ta usługa?',
      alt: 'ss -ltn.',
      rows: [{ name: '0.0.0.0:6379', desc: 'każdy w sieci', tag: 'odsłonięta', tone: 'no' }, { name: '127.0.0.1:6379', desc: 'tylko ten serwer', tag: 'schowana', tone: 'ok' }],
      note: 'Adres przed portem jest tu najważniejszy.' }] },
    { plik: 'klient', pytania: [13, 14, 52, 53, 54, 93], svg: ['warstwy', {
      title: 'Kiedy klient odda token?',
      alt: 'Certyfikat bota.',
      rows: [{ name: '--insecure', desc: 'o nic nie pyta', tag: 'odda', tone: 'no' }, { name: 'obce CA na liście', desc: 'pyta, ale zna oszusta', tag: 'odda', tone: 'no' }, { name: 'dobra lista CA', desc: 'pyta i odmawia', tag: 'nie odda', tone: 'ok' }],
      note: 'Listę CA porównuj ze wzorcem z MDM.' }] },
    { plik: 'zalew', pytania: [16, 17, 79], svg: ['warstwy', {
      title: 'Kto zajął miejsca?',
      alt: '60 żądań bota naraz.',
      rows: [{ name: 'bez limitu', desc: 'bot ma wszystkie', tag: '1 z 20', tone: 'no' }, { name: 'limit_req', desc: 'bot ma swoje 10/s, resztę 429', tag: '20 z 20', tone: 'ok' }],
      note: 'Liczy się użytkownik, a nie liczba 429.' }] },
    { plik: 'cisza', pytania: [19, 20, 21, 70, 71, 72, 83, 84], svg: ['przeplyw', {
      title: 'Dlaczego alarm zniknął?',
      alt: 'Runda DEF.',
      steps: [{ code: 'bot', lines: ['20 fałszywych', 'ARP'], tone: 'no' }, { code: 'przełącznik', lines: ['wyrzuca,', 'licznik 20'], tone: 'ok' }, { code: 'sensor', lines: ['nic nie', 'widzi'], tone: 'host' }, { code: 'SIEM', lines: ['weź też', 'licznik'], tone: 'ok' }],
      note: 'Cisza w sensorze to nie brak ataku.' }] },
    { plik: 'prio', pytania: [22, 23, 24, 73], svg: ['warstwy', {
      title: 'Skąd 26 zamiast 20?',
      alt: 'Dwie reguły tc.',
      rows: [{ name: 'bez numerów', desc: '„wyrzuć” sprawdzane pierwsze', tag: '26', tone: 'no' }, { name: 'prio 1, prio 2', desc: 'najpierw „przepuść swoje”', tag: '20', tone: 'ok' }],
      note: 'Wynik „0 podmian” był w obu taki sam.' }] },
    { plik: 'wyj', pytania: [28, 29, 30, 97, 98], svg: ['warstwy', {
      title: 'Czy wyjątek nie jest za szeroki?',
      alt: 'Antywirus i monitoring.',
      rows: [{ name: 'bez podania gdzie', desc: 'także dla włamywacza', tag: 'za szeroki', tone: 'no' }, { name: 'kto, dokąd, port', desc: 'tylko to, co potrzebne', tag: 'dobry', tone: 'ok' }, { name: 'test z tego adresu', desc: 'inny port ma alarmować', tag: 'sprawdzony', tone: 'ok' }],
      note: 'Przejęty monitoring nie może być niewidzialny.' }] },
    { plik: 'deny', pytania: [31, 32, 33, 88], svg: ['przeplyw', {
      title: 'Co przestało działać?',
      alt: 'Zapora: tylko 80 i 443.',
      steps: [{ code: 'lista', lines: ['strona, HTTPS,', 'DNS, brama'], tone: 'net' }, { code: 'próba', lines: ['DNS', 'nie działa'], tone: 'no' }, { code: 'licznik', lines: ['odrzucony', 'port 53'], tone: 'host' }, { code: 'naprawa', lines: ['UDP i TCP', '53'], tone: 'ok' }],
      note: 'Listę zwykłej pracy powtarzaj po każdej zmianie.' }] },
    { plik: 'miara', pytania: [34, 35, 36, 76, 82, 95], svg: ['warstwy', {
      title: 'Co powiedzieć zarządowi?',
      alt: 'Dwie liczby.',
      rows: [{ name: '16723 blokady', desc: 'jak głośny był bot', tag: 'nic nie mówi', tone: 'no' }, { name: '20 z 20', desc: 'ludzie mogli pracować', tag: 'mówi', tone: 'ok' }, { name: '0 z 6 klas', desc: 'żaden atak nie przeszedł', tag: 'mówi', tone: 'ok' }],
      note: 'Dodaj, czego nie sprawdzono.' }] },
    { plik: 'tlum', pytania: [37, 38, 39, 75, 91, 92], svg: ['warstwy', {
      title: 'Dlaczego limit na adres zawiódł?',
      alt: '5000 adresów.',
      rows: [{ name: 'jeden adres', desc: '2 na sekundę, limit 10', tag: 'w porządku', tone: 'ok' }, { name: 'razem', desc: '5000 × 2 = 10 000', tag: '250 razy za dużo', tone: 'no' }],
      note: 'Licz też razem i postaw z przodu CDN.' }] },
    { plik: 'nowa', pytania: [43, 44, 45, 94], svg: ['warstwy', {
      title: 'Co złapie nową domenę?',
      alt: 'Zarejestrowaną dziś.',
      rows: [{ name: 'lista RPZ', desc: 'zna tylko wczorajsze', tag: 'nie', tone: 'no' }, { name: 'zachowanie', desc: '30 długich, nowych nazw', tag: 'tak', tone: 'ok' }],
      note: 'Wpis na listę niech potwierdza człowiek.' }] },
    { plik: 'zmiany', pytania: [46, 47, 48, 77], svg: ['warstwy', {
      title: 'Która zmiana zepsuła?',
      alt: 'HTTPS nie działa.',
      rows: [{ name: 'pięć naraz', desc: 'pięciu podejrzanych', tag: 'cofasz wszystko', tone: 'no' }, { name: 'po jednej', desc: 'zawsze ta ostatnia', tag: 'cofasz jedną', tone: 'ok' }],
      note: 'Po każdej powtórz ten sam zestaw prób.' }] },
    { plik: 'zegar', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Co było pierwsze?',
      alt: 'Zegary różnią się o 4 minuty.',
      rows: [{ name: 'sensor 10:03', desc: 'skan', tag: 'naprawdę 10:03', tone: 'net' }, { name: 'serwer 10:01', desc: 'logowanie, zegar się spóźnia', tag: 'naprawdę 10:05', tone: 'host' }],
      note: 'Bez poprawki logowanie wygląda na wcześniejsze.' }] },
    { plik: 'ryzyko', pytania: [58, 59, 60, 78, 96], svg: ['warstwy', {
      title: 'Zabezpieczone przed czym?',
      alt: 'Co zostaje.',
      rows: [{ name: 'ARP: DAI', desc: 'host działa pod swoim adresem', tag: 'zostaje', tone: 'host' }, { name: 'DNS: RPZ', desc: 'nowa domena, DoH', tag: 'zostaje', tone: 'host' }, { name: 'zalew: limit', desc: 'tysiące adresów', tag: 'zostaje', tone: 'host' }],
      note: 'Każdy wiersz ma mieć osobę i test.' }] },
    { plik: 'kolejnosc', pytania: [85, 86], svg: ['warstwy', {
      title: 'Od czego zacząć?',
      alt: 'Ile zepsuje pomyłka?',
      rows: [{ name: 'certyfikat w kliencie', desc: 'jedna aplikacja', tag: 'najpierw', tone: 'ok' }, { name: 'limit_req', desc: 'sprawdź przez dry_run', tag: 'potem', tone: 'host' }, { name: 'DAI', desc: 'cały VLAN', tag: 'na końcu', tone: 'no' }],
      note: 'Najpierw zapisuj, a dopiero potem blokuj.' }] },
    { plik: 'siodma', pytania: [80, 99, 100], svg: ['warstwy', {
      title: 'Jak dodać siódmą klasę?',
      alt: 'SMB między komputerami.',
      rows: [{ name: 'skutek', desc: 'ile plików zapisano', tag: '5, potem 0', tone: 'ok' }, { name: 'zwykła praca', desc: 'serwer plików działa', tag: 'ma działać', tone: 'ok' }, { name: 'miejsce', desc: 'lab albo pisemna zgoda', tag: 'obowiązkowo', tone: 'no' }],
      note: 'Licz pliki, a nie pakiety.' }] },
  ],
};
