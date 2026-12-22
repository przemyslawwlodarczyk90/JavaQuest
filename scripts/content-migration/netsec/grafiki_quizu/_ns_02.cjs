module.exports = {
  '01': [
    { plik: 'pola-ramki', pytania: [11, 12, 13, 14, 15, 16, 34, 35, 36, 40, 41, 49], svg: ['rozbior', {
      title: 'Ramka = 14 B nagłówka + dane + 4 B FCS',
      alt: 'Ramka Ethernet ma 6 B adresu celu, 6 B adresu nadawcy, 2 B typu, od 46 do 1500 B danych i 4 B sumy FCS.',
      parts: [{ code: '6 B', name: 'MAC celu', desc: 'do kogo', tone: 'net' }, { code: '6 B', name: 'MAC nadawcy', desc: 'od kogo', tone: 'net' }, { code: '2 B', name: 'EtherType', desc: 'co jest w środku', tone: 'host' }, { code: '46–1500 B', name: 'dane', desc: 'pakiet IP', tone: 'ok' }, { code: '4 B', name: 'FCS', desc: 'suma kontrolna', tone: 'vio' }],
      note: 'Najmniej: 14 + 46 + 4 = 64 B. Najwięcej: 14 + 1500 + 4 = 1518 B.' }] },
    { plik: 'ping-mtu', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 57, 58], svg: ['warstwy', {
      title: 'Największy ping: odejmij nagłówki od MTU',
      alt: 'Dla IPv4 od MTU odejmujesz 28 B, a dla IPv6 48 B, więc przy MTU 1500 zostaje 1472 albo 1452 B danych.',
      rows: [{ name: 'IPv4, MTU 1500', desc: '1500 − 20 (IPv4) − 8 (ICMP)', tag: '1472 B', tone: 'net' }, { name: 'IPv4, MTU 1420', desc: '1420 − 20 (IPv4) − 8 (ICMP)', tag: '1392 B', tone: 'net' }, { name: 'IPv6, MTU 1500', desc: '1500 − 40 (IPv6) − 8 (ICMPv6)', tag: '1452 B', tone: 'vio' }, { name: 'IPv6, MTU 1280', desc: '1280 − 40 (IPv6) − 8 (ICMPv6)', tag: '1232 B', tone: 'vio' }],
      note: 'Zapamiętaj dwie liczby: 28 dla IPv4 i 48 dla IPv6.' }] },
    { plik: 'tunel', pytania: [17, 18, 19, 20, 21, 55, 56, 79, 80, 81, 82, 83], svg: ['warstwy', {
      title: 'Łącze ma 1500 B. Ile zostaje w tunelu?',
      alt: 'Każdy tunel odejmuje swoje nagłówki od 1500 B: PPPoE 8, GRE 24, VXLAN 50, WireGuard 80, a MSS jest jeszcze o 40 B mniejszy.',
      rows: [{ name: 'PPPoE', desc: '1500 − 8 = MTU 1492', tag: 'MSS 1452', tone: 'ok' }, { name: 'GRE', desc: '1500 − 24 = MTU 1476', tag: 'MSS 1436', tone: 'net' }, { name: 'VXLAN', desc: '1500 − 50 = MTU 1450', tag: 'MSS 1410', tone: 'host' }, { name: 'IPsec (przykład)', desc: '1500 − 73 = MTU 1427', tag: 'MSS 1387', tone: 'no' }, { name: 'WireGuard', desc: '1500 − 80 = MTU 1420', tag: 'MSS 1380', tone: 'no' }],
      note: 'MSS dla IPv4 to MTU w tunelu − 40 B: po 20 B na nagłówki IP i TCP.' }] },
    { plik: 'typ-czy-dlugosc', pytania: [22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33], svg: ['warstwy', {
      title: 'Dwa bajty po adresach MAC: długość czy typ?',
      alt: 'Wartość do 1500 to długość danych, a od 1536 to EtherType, na przykład 0x0800 dla IPv4 i 0x0806 dla ARP.',
      rows: [{ name: 'do 1500', desc: 'długość danych w starszym formacie 802.3', tag: 'długość', tone: 'brak' }, { name: 'od 1536', desc: 'EtherType, czyli co jest w środku', tag: 'typ', tone: 'ok' }, { name: 'Sieć', desc: '0x0800 IPv4 · 0x86DD IPv6 · 0x0806 ARP', tag: 'typ', tone: 'net' }, { name: 'VLAN', desc: '0x8100 jeden tag · 0x88A8 zewnętrzny z dwóch', tag: 'typ', tone: 'host' }, { name: 'Bez IP', desc: '0x88CC LLDP · 0x888E logowanie 802.1X', tag: 'typ', tone: 'vio' }],
      note: 'Granica działa, bo danych w ramce nie może być więcej niż 1500 B.' }] },
    { plik: 'tag-vlan', pytania: [37, 42, 43, 65, 66, 67, 68, 69, 70, 71, 72, 88], svg: ['rozbior', {
      title: 'Tag VLAN: 4 dodatkowe bajty po adresach MAC',
      alt: 'Między adresy MAC a typ wchodzi 0x8100 i dwa bajty z numerem VLAN, więc nagłówek rośnie z 14 do 18 B.',
      parts: [{ code: '12 B', name: 'dwa MAC', desc: 'bez zmian', tone: 'net' }, { code: '81 00', name: 'to jest tag', desc: '2 B', tone: 'host' }, { code: '00 64', name: 'VLAN 100', desc: '2 B z priorytetem', tone: 'host' }, { code: '08 00', name: 'typ: IPv4', desc: 'o 4 B dalej', tone: 'ok' }],
      note: 'Najmniejsza ramka nadal ma 64 B, a największa rośnie z 1518 do 1522 B.' }] },
    { plik: 'miejsce-na-kablu', pytania: [38, 39, 73, 74, 75, 76, 77, 78], svg: ['przeplyw', {
      title: 'Na kablu każda ramka kosztuje 38 B',
      alt: 'Do 1500 B danych dochodzi 18 B nagłówka z FCS i 20 B preambuły z przerwą, razem 1538 B.',
      steps: [{ code: '8 B', lines: ['preambuła', 'nie widać'], tone: 'brak' }, { code: '14 B', lines: ['nagłówek'], tone: 'net' }, { code: '1500 B', lines: ['dane'], tone: 'ok' }, { code: '4 B', lines: ['FCS'], tone: 'vio' }, { code: '12 B', lines: ['przerwa', 'nie widać'], tone: 'brak' }],
      note: '8 + 14 + 1500 + 4 + 12 = 1538 B. Przy danych poniżej 46 B dolicz dopełnienie.' }] },
    { plik: 'dopelnienie', pytania: [50, 64, 98, 99, 100], svg: ['rozbior', {
      title: 'Dane mają 10 B, a muszą mieć co najmniej 46 B',
      alt: 'Do 10 B danych karta dopisuje 36 B zer, żeby razem było 46 B, a cała ramka miała 64 B.',
      parts: [{ code: '14 B', name: 'nagłówek', desc: 'bez zmian', tone: 'net' }, { code: '10 B', name: 'dane', desc: 'za mało', tone: 'ok' }, { code: '36 B', name: 'zera', desc: '46 − 10', tone: 'host' }, { code: '4 B', name: 'FCS', desc: 'bez zmian', tone: 'vio' }],
      note: '14 + 46 + 4 = 64 B. Odejmuj od 46, a nie od 64.' }] },
    { plik: 'czarna-dziura', pytania: [48, 59, 60, 61, 62], svg: ['osCzasu', {
      title: 'Mały ping działa, a duże pobieranie wisi',
      alt: 'Serwer wysyła duży pakiet, router przed tunelem go odrzuca i wysyła ICMP, ale zapora blokuje tę wiadomość, więc serwer powtarza ten sam błąd.',
      actors: ['Serwer', 'Router', 'Zapora'], steps: [{ who: 0, text: '1500 B, DF', tone: 'net' }, { who: 1, text: 'za duży!', tone: 'no' }, { who: 1, text: 'ICMP: 1420', tone: 'ok' }, { who: 2, text: 'blokuje', tone: 'no' }, { who: 0, text: 'znów 1500', tone: 'no' }],
      note: 'Naprawa: przepuść ten ICMP, ustaw właściwe MTU albo zmniejsz MSS na bramie.' }] },
    { plik: 'liczniki', pytania: [44, 45, 46, 47, 51, 96], svg: ['warstwy', {
      title: 'Który licznik rośnie? To wskazuje przyczynę',
      alt: 'Błędy CRC wskazują na kabel, późne kolizje na niezgodny duplex, ramki giant na niezgodne MTU, a rx_dropped na przeciążenie.',
      rows: [{ name: 'CRC', desc: 'bity uszkodzone po drodze', tag: 'kabel, wkładka', tone: 'no' }, { name: 'Late collisions', desc: 'jedna strona full, druga half', tag: 'duplex', tone: 'host' }, { name: 'Giants', desc: 'ramka dłuższa, niż port pozwala', tag: 'MTU', tone: 'vio' }, { name: 'rx_dropped', desc: 'ramka dobra, ale system nie zdążył', tag: 'bufory, CPU', tone: 'net' }],
      note: 'Patrz, czy licznik rośnie teraz. Stara liczba może pochodzić z dawnej awarii.' }] },
  ],
  '02': [
    { plik: 'dwa-bity', pytania: [36, 37, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 99], svg: ['rozbior', {
      title: 'Pierwszy bajt 02: liczą się dwa ostatnie bity',
      alt: 'Bajt 02 to dwójkowo 00000010: przedostatni bit U/L ma wartość 1, czyli adres lokalny, a ostatni bit I/G ma wartość 0, czyli jeden odbiorca.',
      parts: [{ code: '000000', name: 'sześć bitów', desc: 'nie patrz na nie', tone: 'brak' }, { code: '1', name: 'bit U/L', desc: '1 = nadany programowo', tone: 'host' }, { code: '0', name: 'bit I/G', desc: '0 = jeden odbiorca', tone: 'net' }],
      note: 'U/L = 0: adres producenta. I/G = 1: grupa odbiorców.' }] },
    { plik: 'druga-cyfra', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], svg: ['warstwy', {
      title: 'Skrót: patrz na drugą cyfrę adresu MAC',
      alt: 'Druga cyfra 0, 4, 8 lub c oznacza zwykłą kartę, 2, 6, a lub e adres lokalny, a cyfra nieparzysta grupę odbiorców.',
      rows: [{ name: '0, 4, 8, c', desc: 'jeden odbiorca, adres producenta: 3c:52:82…', tag: 'zwykła karta', tone: 'ok' }, { name: '2, 6, a, e', desc: 'jeden odbiorca, adres nadany: da:a1:19…', tag: 'lokalny', tone: 'host' }, { name: '1, 5, 9, d', desc: 'grupa, pula z IEEE: 01:00:5e…', tag: 'grupa', tone: 'net' }, { name: '3, 7, b, f', desc: 'grupa, adres lokalny: 33:33…, ff:ff…', tag: 'grupa lokalna', tone: 'vio' }],
      note: 'Nieparzysta cyfra zawsze oznacza grupę.' }] },
    { plik: 'oui-i-zapis', pytania: [15, 16, 17, 18, 33, 34, 54, 55, 56, 57, 58, 59, 60, 61], svg: ['warstwy', {
      title: 'Jeden adres MAC, trzy zapisy',
      alt: 'Adres 3c:52:82:1a:f0:07 w Windows ma myślniki, a w Cisco trzy grupy po 4 cyfry; pierwsze 6 cyfr to zawsze producent.',
      rows: [{ name: 'Linux', desc: '3c:52:82:1a:f0:07', tag: '6 grup po 2', tone: 'net' }, { name: 'Windows', desc: '3C-52-82-1A-F0-07', tag: '6 grup po 2', tone: 'net' }, { name: 'Cisco', desc: '3c52.821a.f007', tag: '3 grupy po 4', tone: 'host' }, { name: 'Tylko OUI', desc: '3c 52 82, czyli pierwsze 24 z 48 bitów', tag: 'producent', tone: 'ok' }],
      note: 'Usuń znaki rozdzielające, a zobaczysz ten sam ciąg 12 cyfr.' }] },
    { plik: 'decyzja', pytania: [19, 20, 21, 22, 72, 73, 74, 75, 76, 77, 78, 79], svg: ['warstwy', {
      title: 'Dokąd wysłać ramkę? Sprawdź odbiorcę w tablicy',
      alt: 'Znany odbiorca na innym porcie dostaje ramkę sam, na tym samym porcie ramka jest odrzucana, a nieznany odbiorca i broadcast powodują zalanie wszystkich portów poza wejściowym.',
      rows: [{ name: 'Znany, inny port', desc: 'tylko na port z tablicy', tag: 'forward', tone: 'ok' }, { name: 'Znany, ten sam port', desc: 'odbiorca już ją dostał', tag: 'odrzuć', tone: 'no' }, { name: 'Nieznany', desc: 'wszędzie poza portem wejściowym', tag: 'zalej', tone: 'host' }, { name: 'Broadcast', desc: 'wszędzie poza portem wejściowym', tag: 'zalej', tone: 'host' }],
      note: 'Porównaj dwa porty: ten z tablicy i ten, przez który ramka weszła.' }] },
    { plik: 'uczenie', pytania: [23, 32, 43, 96, 97], svg: ['osCzasu', {
      title: 'Przełącznik uczy się z adresu nadawcy',
      alt: 'A wysyła ramkę do B, przełącznik zapisuje port A i zalewa pozostałe porty, a po odpowiedzi B zapisuje jego port i wysyła już tylko do A.',
      actors: ['Host A (p1)', 'Przełącznik', 'Host B (p2)'], steps: [{ who: 0, text: 'do B', tone: 'net' }, { who: 1, text: 'zapis A→p1', tone: 'ok' }, { who: 1, text: 'zalewa', tone: 'host' }, { who: 2, text: 'do A', tone: 'net' }, { who: 1, text: 'zapis B→p2', tone: 'ok' }, { who: 1, text: 'tylko p1', tone: 'ok' }],
      note: 'Po jednej wymianie zna oba porty. Po 300 s ciszy wpis znika.' }] },
    { plik: 'domeny', pytania: [24, 25, 26, 27, 28, 29, 30, 31, 46, 47, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89], svg: ['warstwy', {
      title: 'Kolizje licz po portach, rozgłoszenia po sieciach',
      alt: 'Hub nie dzieli niczego, przełącznik dzieli kolizje na porty, VLAN dzieli rozgłoszenia, a router dzieli jedno i drugie.',
      rows: [{ name: 'Hub', desc: 'kolizje: 1 wspólna · rozgłoszenia: 1 wspólna', tag: 'nic nie dzieli', tone: 'no' }, { name: 'Przełącznik', desc: 'kolizje: osobno na port · rozgłoszenia: 1', tag: 'dzieli kolizje', tone: 'net' }, { name: 'VLAN', desc: 'każdy VLAN to osobna domena rozgłoszeniowa', tag: 'dzieli broadcast', tone: 'host' }, { name: 'Router', desc: 'każdy interfejs osobno w obu przypadkach', tag: 'dzieli oba', tone: 'ok' }],
      note: 'Licząc porty przełącznika, dodaj też uplink do routera.' }] },
    { plik: 'od-ip-do-biurka', pytania: [44, 48, 98], svg: ['przeplyw', {
      title: 'Od adresu IP w alercie do urządzenia',
      alt: 'Adres IP i godzina prowadzą przez log DHCP do adresu MAC, tablica przełącznika wskazuje port, a dokumentacja lub 802.1X gniazdko i osobę.',
      steps: [{ code: 'alert', lines: ['adres IP', 'i godzina'], tone: 'no' }, { code: 'log DHCP', lines: ['który MAC', 'miał ten IP?'], tone: 'net' }, { code: 'przełącznik', lines: ['na którym porcie', 'jest ten MAC?'], tone: 'host' }, { code: 'biurko', lines: ['gniazdko', 'albo użytkownik'], tone: 'ok' }],
      note: 'Bez godziny możesz wskazać kogoś, kto dostał ten adres później.' }] },
    { plik: 'flapping', pytania: [40, 49, 94], svg: ['osCzasu', {
      title: 'Ten sam MAC na dwóch portach: wpis skacze',
      alt: 'Dwa urządzenia wysyłają ramki z tym samym adresem MAC, więc przełącznik za każdym razem przenosi wpis na inny port.',
      actors: ['Urządzenie 1', 'Przełącznik', 'Urządzenie 2'], steps: [{ who: 0, text: 'MAC X', tone: 'net' }, { who: 1, text: 'X → port 3', tone: 'ok' }, { who: 2, text: 'MAC X', tone: 'host' }, { who: 1, text: 'X → port 9', tone: 'no' }, { who: 0, text: 'MAC X', tone: 'net' }, { who: 1, text: 'X → port 3', tone: 'no' }],
      note: 'Skacze jeden adres: klon lub podszycie. Skacze wiele: szukaj pętli.' }] },
  ],
  '03': [
    { plik: 'solicited-node', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], svg: ['przeplyw', {
      title: 'Jak policzyć grupę solicited-node?',
      alt: 'Adres fd00:1::dead:beef rozpisujesz do końca, bierzesz 6 ostatnich cyfr ad beef i dopisujesz je po ff02::1:ff.',
      steps: [{ code: '::dead:beef', lines: ['koniec adresu,', 'po 4 cyfry'], tone: 'net' }, { code: 'ad beef', lines: ['6 ostatnich cyfr', 'de odpada'], tone: 'host' }, { code: 'ff02::1:ff', lines: ['stały początek', 'grupy'], tone: 'vio' }, { code: '…ffad:beef', lines: ['ff02::1:ffad:beef', 'gotowe'], tone: 'ok' }],
      note: 'Najpierw dopisz zera: 7:8 to 0007:0008, więc bierzesz 07 0008.' }] },
    { plik: 'mac-grupy', pytania: [11, 12, 13, 14, 15, 16, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85], svg: ['przeplyw', {
      title: 'Od adresu IPv6 do adresu MAC na ramce',
      alt: 'Z adresu 2001:db8::a:b powstaje grupa ff02::1:ff0a:000b, a z jej 8 ostatnich cyfr adres MAC 33:33:ff:0a:00:0b.',
      steps: [{ code: '::a:b', lines: ['czyli', '000a:000b'], tone: 'net' }, { code: 'ff0a:000b', lines: ['grupa: 6 cyfr', 'po ff02::1:ff'], tone: 'host' }, { code: 'ff 0a 00 0b', lines: ['8 ostatnich cyfr', 'grupy'], tone: 'vio' }, { code: '33:33:…', lines: ['33:33:ff:0a:00:0b', 'gotowy MAC'], tone: 'ok' }],
      note: 'Gdy pytanie podaje już grupę ff02::…, zacznij od trzeciego kroku.' }] },
    { plik: 'typy-nd', pytania: [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 44, 86, 87, 88, 89, 90, 91, 92, 96, 97], svg: ['warstwy', {
      title: 'Nieparzyste pytają, parzyste odpowiadają',
      alt: 'Typ 133 to pytanie o router, 134 ogłoszenie routera, 135 pytanie o sąsiada, 136 odpowiedź sąsiada, a 137 wskazanie lepszej drogi.',
      rows: [{ name: '133 RS', desc: 'Czy jest tu router?', tag: 'host → ff02::2', tone: 'net' }, { name: '134 RA', desc: 'Jestem bramą, a to jest prefiks', tag: 'router → ff02::1', tone: 'ok' }, { name: '135 NS', desc: 'Kto ma ten adres? Czy ktoś już go używa?', tag: 'jak ARP Request', tone: 'net' }, { name: '136 NA', desc: 'Ja, a to jest mój MAC', tag: 'jak ARP Reply', tone: 'ok' }, { name: '137 Redirect', desc: 'Do tego celu idź przez inny router', tag: 'router → host', tone: 'host' }],
      note: 'Solicitation to prośba, a Advertisement ogłoszenie.' }] },
    { plik: 'stany', pytania: [27, 28, 29, 30, 31, 32, 54], svg: ['warstwy', {
      title: 'Co mówi stan w ip neigh?',
      alt: 'INCOMPLETE czeka na odpowiedź, REACHABLE jest potwierdzony, STALE stary, ale używany, PROBE sprawdzany, a FAILED oznacza brak odpowiedzi.',
      rows: [{ name: 'INCOMPLETE', desc: 'pytanie wysłane, MAC jeszcze nieznany', tag: 'czeka', tone: 'net' }, { name: 'REACHABLE', desc: 'sąsiad odpowiedział niedawno', tag: 'dobrze', tone: 'ok' }, { name: 'STALE', desc: 'dawno niepotwierdzony, ale nadal używany', tag: 'też dobrze', tone: 'host' }, { name: 'PROBE', desc: 'pyta sąsiada wprost, pod starym MAC', tag: 'sprawdza', tone: 'vio' }, { name: 'FAILED', desc: 'nikt nie odpowiedział', tag: 'awaria', tone: 'no' }],
      note: 'PERMANENT wpisał człowiek: system go nie sprawdza i nie usuwa.' }] },
    { plik: 'pytanie-odpowiedz', pytania: [34, 35, 36, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75], svg: ['warstwy', {
      title: '10.0.0.20 pyta o 10.0.0.1: ramka i jej zawartość',
      alt: 'Ramka z pytaniem idzie do wszystkich, a pole Target MAC w środku ma same zera; ramka z odpowiedzią idzie już tylko do pytającego.',
      rows: [{ name: 'Pytanie: ramka', desc: 'do ff:ff:ff:ff:ff:ff', tag: 'do wszystkich', tone: 'net' }, { name: 'Pytanie: Target IP', desc: '10.0.0.1, czyli kogo szukam', tag: 'szukany adres', tone: 'net' }, { name: 'Pytanie: Target MAC', desc: '00:00:00:00:00:00, bo jeszcze nie wiem', tag: 'puste pole', tone: 'host' }, { name: 'Odpowiedź: ramka', desc: 'do MAC hosta 10.0.0.20', tag: 'tylko do niego', tone: 'ok' }],
      note: 'Same f to adres na kopercie, a same zera to puste miejsce w formularzu.' }] },
    { plik: 'garp', pytania: [38, 39, 49, 55, 95], svg: ['osCzasu', {
      title: 'Serwer zapasowy przejmuje adres i ogłasza to',
      alt: 'Klient pamięta MAC serwera A; po awarii serwer B przejmuje ten sam IP, wysyła gratuitous ARP, a klient poprawia wpis i łączy się z B.',
      actors: ['Serwer A', 'Serwer B', 'Klient'], steps: [{ who: 0, text: 'awaria', tone: 'no' }, { who: 1, text: 'bierze VIP', tone: 'host' }, { who: 1, text: 'ogłasza MAC', tone: 'vio' }, { who: 2, text: 'poprawia wpis', tone: 'net' }, { who: 2, text: 'łączy z B', tone: 'ok' }],
      note: 'Bez ogłoszenia klient dalej wysyłałby do A. W AWS to nie działa: tam zmienia się adres przez API.' }] },
    { plik: 'spoofing-obrona', pytania: [40, 41, 42, 43, 50, 58, 59, 98, 99, 100], svg: ['warstwy', {
      title: 'Ktoś podaje się za bramę. Co go zatrzyma?',
      alt: 'Fałszywe ARP zatrzymuje DAI z listą z DHCP snooping, fałszywe ogłoszenia routera RA Guard, a treść chroni TLS ze sprawdzaniem certyfikatu.',
      rows: [{ name: 'Fałszywe ARP', desc: 'DAI porównuje IP i MAC z listą z DHCP', tag: 'przełącznik', tone: 'net' }, { name: 'Fałszywe RA', desc: 'RA Guard blokuje ogłoszenia z portów hostów', tag: 'przełącznik', tone: 'host' }, { name: 'Udane podszycie', desc: 'TLS: napastnik nie ma klucza serwera', tag: 'aplikacja', tone: 'ok' }, { name: 'Ślad dla SOC', desc: 'nowy MAC bramy, odpowiedzi bez pytań', tag: 'alarm', tone: 'no' }],
      note: 'Host ze stałym IP nie ma wpisu z DHCP, więc dodaj dla niego wyjątek w DAI.' }] },
    { plik: 'dad', pytania: [45, 48, 52, 57], svg: ['osCzasu', {
      title: 'Zanim użyję adresu: czy ktoś już go ma?',
      alt: 'Nowy host pyta z adresu :: o adres, którego chce użyć; odpowiedź innego hosta oznacza, że adres jest zajęty.',
      actors: ['Nowy host', 'Inny host'], steps: [{ who: 0, text: 'NS z ::', tone: 'net' }, { who: 1, text: 'to mój adres', tone: 'no' }, { who: 0, text: 'nie używa go', tone: 'host' }],
      note: 'Cisza oznacza wolny adres. W IPv4 to samo sprawdza arping -D.' }] },
  ],
  '04': [
    { plik: 'mac-ipv4', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 54, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 92, 93, 94, 95, 96], svg: ['przeplyw', {
      title: 'Od grupy IPv4 do adresu MAC',
      alt: 'W adresie 239.200.100.50 pomijasz 239, od 200 odejmujesz 128, zamieniasz liczby na szesnastkowe i dostajesz 01:00:5e:48:64:32.',
      steps: [{ code: '200.100.50', lines: ['pomiń pierwszą', 'liczbę: 239'], tone: 'net' }, { code: '72.100.50', lines: ['druga ≥ 128?', 'odejmij 128'], tone: 'host' }, { code: '48 64 32', lines: ['zamień na', 'szesnastkowe'], tone: 'vio' }, { code: '01:00:5e:…', lines: ['01:00:5e:48:64:32', 'gotowy MAC'], tone: 'ok' }],
      note: 'Odejmujesz tylko od drugiej liczby. Dlatego 32 grupy mają ten sam MAC.' }] },
    { plik: 'mac-ipv6', pytania: [84, 85, 86, 87, 88, 89, 90, 91], svg: ['przeplyw', {
      title: 'Od grupy IPv6 do adresu MAC',
      alt: 'Grupa ff0e::101 kończy się na 00000101, co dzielisz na pary 00 00 01 01 i dopisujesz po 33:33.',
      steps: [{ code: 'ff0e::101', lines: ['grupa', 'z pytania'], tone: 'net' }, { code: '00000101', lines: ['8 ostatnich cyfr', 'dopisz zera'], tone: 'host' }, { code: '00 00 01 01', lines: ['podziel', 'na pary'], tone: 'vio' }, { code: '33:33:…', lines: ['33:33:00:00:01:01', 'gotowy MAC'], tone: 'ok' }],
      note: 'Niczego nie przeliczasz: adres IPv6 już jest szesnastkowy.' }] },
    { plik: 'tryby', pytania: [19, 50, 51, 56, 57], svg: ['warstwy', {
      title: 'Kto dostanie pakiet?',
      alt: 'Unicast trafia do jednego odbiorcy, broadcast do wszystkich w sieci, multicast do zapisanych, a anycast do najbliższego z wielu serwerów.',
      rows: [{ name: 'Unicast', desc: 'jeden wskazany odbiorca', tag: 'HTTP, baza', tone: 'net' }, { name: 'Broadcast', desc: 'wszyscy w tej sieci; router go zatrzyma', tag: 'ARP, DHCP', tone: 'no' }, { name: 'Multicast', desc: 'tylko ci, którzy się zapisali do grupy', tag: 'mDNS, OSPF', tone: 'vio' }, { name: 'Anycast', desc: 'jeden, najbliższy z wielu o tym samym adresie', tag: 'DNS, CDN', tone: 'ok' }],
      note: 'IPv6 nie ma broadcastu: zamiast niego używa grup.' }] },
    { plik: 'zakresy', pytania: [15, 16, 17, 18, 20, 21, 22, 97], svg: ['warstwy', {
      title: 'Rodzaj adresu poznasz po pierwszej liczbie',
      alt: 'Adresy do 223 są zwykłe, 224 do 239 to multicast z podzakresami 224.0.0, 232 i 239, od 240 są zarezerwowane.',
      rows: [{ name: 'do 223', desc: 'zwykły adres jednego hosta', tag: 'unicast', tone: 'net' }, { name: '224.0.0.x', desc: 'grupa w jednej sieci, router nie przekaże', tag: 'lokalny', tone: 'vio' }, { name: '232.x.x.x', desc: 'grupa z wybranym nadawcą', tag: 'SSM', tone: 'vio' }, { name: '239.x.x.x', desc: 'grupa wewnątrz firmy lub domu', tag: 'administracyjny', tone: 'vio' }, { name: 'od 240', desc: 'zarezerwowane; 255.255.255.255 to broadcast', tag: 'nie dla hostów', tone: 'brak' }],
      note: 'Pozostałe adresy od 224 do 239 to też multicast.' }] },
    { plik: 'broadcast-podsieci', pytania: [23, 24, 25, 26, 27, 28, 76, 77, 78, 79, 80, 81, 82, 83], svg: ['przeplyw', {
      title: 'Jak znaleźć broadcast sieci?',
      alt: 'Dla 192.168.0.200/27 sieć ma 32 adresy, blok z 200 zaczyna się od 192, następny od 224, więc broadcast to 223.',
      steps: [{ code: '…200/27', lines: ['32 − 27 = 5', '2^5 = 32 adresy'], tone: 'net' }, { code: '192', lines: ['początek bloku', 'z liczbą 200'], tone: 'host' }, { code: '224', lines: ['początek', 'następnej sieci'], tone: 'vio' }, { code: '223', lines: ['o jeden mniej:', 'broadcast'], tone: 'ok' }],
      note: '192 to adres sieci, 222 to ostatni host, a 223 to broadcast.' }] },
    { plik: 'zasieg-ipv6', pytania: [29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 98], svg: ['rozbior', {
      title: 'Jak czytać adres grupy ff02::fb?',
      alt: 'Początek ff oznacza multicast, czwarta cyfra zasięg: 1 komputer, 2 sieć, 5 ośrodek, e świat, a koniec fb wskazuje, kto słucha.',
      parts: [{ code: 'ff', name: 'multicast', desc: 'zawsze ff', tone: 'net' }, { code: '02', name: 'zasięg', desc: '2 = jedna sieć', tone: 'host' }, { code: '::fb', name: 'kto słucha', desc: 'fb = mDNS', tone: 'ok' }],
      note: 'Zasięg: 1 komputer, 2 sieć, 5 ośrodek, e świat. Koniec: 1 wszyscy, 2 routery, 5 OSPF.' }] },
    { plik: 'nazwy-i-porty', pytania: [39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 58, 59, 99], svg: ['warstwy', {
      title: 'Kto mówi pod którym adresem?',
      alt: 'mDNS używa 224.0.0.251 i portu 5353, LLMNR 224.0.0.252 i 5355, NBT-NS broadcastu i 137, SSDP 239.255.255.250 i 1900.',
      rows: [{ name: 'mDNS', desc: '224.0.0.251 · drukarki, telewizory', tag: 'UDP 5353', tone: 'ok' }, { name: 'LLMNR', desc: '224.0.0.252 · nazwy w Windows, wyłącz', tag: 'UDP 5355', tone: 'no' }, { name: 'NBT-NS', desc: 'broadcast · stare nazwy Windows, wyłącz', tag: 'UDP 137', tone: 'no' }, { name: 'SSDP', desc: '239.255.255.250 · urządzenia UPnP', tag: 'UDP 1900', tone: 'host' }, { name: 'OSPF i VRRP', desc: '224.0.0.5 i 224.0.0.18 · routery', tag: 'bez portów', tone: 'net' }],
      note: 'Na LLMNR i NBT-NS może odpowiedzieć każdy, także napastnik.' }] },
    { plik: 'snooping', pytania: [52, 53, 55, 63], svg: ['osCzasu', {
      title: 'Przełącznik wysyła strumień tylko chętnym',
      alt: 'Host A zapisuje się do grupy przez IGMP, przełącznik zapisuje jego port i kieruje strumień tylko tam, a host B nic nie dostaje.',
      actors: ['Nadawca', 'Przełącznik', 'Host A', 'Host B'], steps: [{ who: 2, text: 'joinGroup', tone: 'vio' }, { who: 1, text: 'zapis portu', tone: 'host' }, { who: 0, text: 'strumień', tone: 'net' }, { who: 2, text: 'dostaje', tone: 'ok' }, { who: 3, text: 'nic', tone: 'brak' }],
      note: 'Bez IGMP snooping strumień dostałby także host B.' }] },
  ],
  '05': [
    { plik: 'tci', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 78, 79, 90], svg: ['rozbior', {
      title: 'Jak odczytać TCI 0xA014?',
      alt: 'Wartość A014 dzieli się na trzy bity priorytetu 101, jeden bit DEI 0 i dwanaście bitów numeru VLAN, czyli 014 szesnastkowo, to jest 20.',
      parts: [{ code: '101', name: 'PCP = 5', desc: 'priorytet 0–7', tone: 'host' }, { code: '0', name: 'DEI', desc: '1 = odrzuć najpierw', tone: 'vio' }, { code: '014', name: 'VLAN 20', desc: '1 × 16 + 4 = 20', tone: 'ok' }],
      note: 'A to 1010, czyli 101 i 0. Trzy ostatnie cyfry szesnastkowe to zawsze numer VLAN.' }] },
    { plik: 'tci-zlozenie', pytania: [17, 18, 19, 20, 21, 22, 23, 24], svg: ['przeplyw', {
      title: 'Jak złożyć TCI dla VLAN 20 i priorytetu 5?',
      alt: 'Priorytet 5 mnożysz przez 2 i dostajesz cyfrę A, VLAN 20 zapisujesz jako 014, razem 0xA014.',
      steps: [{ code: '5 × 2 = 10', lines: ['priorytet razy 2', '(DEI = 0)'], tone: 'net' }, { code: 'A', lines: ['10 to szesnastkowo', 'pierwsza cyfra'], tone: 'host' }, { code: '014', lines: ['VLAN 20', 'na trzech cyfrach'], tone: 'vio' }, { code: '0xA014', lines: ['złóż obie części', 'A + 014'], tone: 'ok' }],
      note: 'Razy 2, bo za priorytetem stoi jeszcze bit DEI.' }] },
    { plik: 'bridge-priority', pytania: [25, 26, 27, 28, 29, 30, 31, 32, 94], svg: ['przeplyw', {
      title: 'Skąd dziwna liczba 32778?',
      alt: 'Priorytet z konfiguracji 32768 plus numer VLAN 10 daje 32778, a po dodaniu MAC powstaje Bridge ID.',
      steps: [{ code: '32768', lines: ['priorytet', 'z konfiguracji'], tone: 'net' }, { code: '+ 10', lines: ['numer VLAN', 'zawsze dodawany'], tone: 'host' }, { code: '32778', lines: ['to pokaże', 'przełącznik'], tone: 'ok' }],
      note: 'Każdy VLAN ma osobne drzewo, dlatego jego numer jest w tej liczbie.' }] },
    { plik: 'wybor-roota', pytania: [33, 34, 35, 36, 37, 38, 57, 58, 93], svg: ['przeplyw', {
      title: 'Kto zostanie root bridge?',
      alt: 'Najpierw porównaj priorytety i wybierz najniższy, a tylko przy remisie porównaj adresy MAC od lewej.',
      steps: [{ code: 'priorytet', lines: ['wybierz', 'najniższy'], tone: 'net' }, { code: 'remis?', lines: ['nie: koniec', 'tak: patrz na MAC'], tone: 'host' }, { code: 'MAC', lines: ['od lewej, bajt', 'po bajcie: niższy'], tone: 'vio' }, { code: 'root', lines: ['wszystko w STP', 'liczy się od niego'], tone: 'ok' }],
      note: 'Niska wartość MAC nie pomoże, jeśli priorytet jest wyższy.' }] },
    { plik: 'rozmiar-ramki', pytania: [39, 40, 41, 42, 43, 44, 48, 49, 89, 100], svg: ['warstwy', {
      title: 'Każdy znacznik dodaje 4 bajty',
      alt: 'Zwykła ramka ma do 1518 bajtów, z jednym znacznikiem 1522, a z dwoma 1526, przy tym samym MTU 1500.',
      rows: [{ name: 'Bez znacznika', desc: '14 + 1500 + 4', tag: '1518 B', tone: 'net' }, { name: '802.1Q', desc: '0x8100 i VLAN, dalej typ danych, np. 0x0800', tag: '1522 B', tone: 'host' }, { name: 'QinQ', desc: '0x88A8 operatora, potem 0x8100 klienta', tag: '1526 B', tone: 'vio' }],
      note: 'Numer VLAN ma 12 bitów: 4096 wartości, ale 0 i 4095 są zajęte. VXLAN ma 24 bity.' }] },
    { plik: 'access-trunk', pytania: [45, 46, 47, 50, 51, 65, 66, 67, 68, 74, 81, 99], svg: ['przeplyw', {
      title: 'Kiedy ramka ma znacznik?',
      alt: 'Komputer wysyła ramkę bez znacznika, przełącznik dodaje VLAN 10 na trunku, a drugi przełącznik zdejmuje go przed odbiorcą.',
      steps: [{ code: 'komputer A', lines: ['bez znacznika', 'port access 10'], tone: 'net' }, { code: 'SW1', lines: ['dodaje', 'znacznik VLAN 10'], tone: 'host' }, { code: 'trunk', lines: ['wiele VLAN-ów', 'lista allowed'], tone: 'vio' }, { code: 'SW2', lines: ['zdejmuje znacznik', 'i oddaje do B'], tone: 'ok' }],
      note: 'Wyjątek: native VLAN idzie trunkiem bez znacznika. Po obu stronach musi być ten sam.' }] },
    { plik: 'rozgloszenie-vlan', pytania: [83, 84, 85, 86, 87, 88], svg: ['warstwy', {
      title: 'Rozgłoszenie zostaje w swoim VLAN-ie',
      alt: 'VLAN 10 ma porty Gi1, Gi2 i Gi5, VLAN 20 Gi3, Gi4 i Gi8, a VLAN 30 Gi6 i Gi7; ramka trafia tylko do portów tej samej grupy.',
      rows: [{ name: 'VLAN 10', desc: 'Gi1 · Gi2 · Gi5', tag: '3 porty', tone: 'net' }, { name: 'VLAN 20', desc: 'Gi3 · Gi4 · Gi8', tag: '3 porty', tone: 'host' }, { name: 'VLAN 30', desc: 'Gi6 · Gi7', tag: '2 porty', tone: 'vio' }],
      note: 'Znajdź wiersz nadawcy i skreśl jego port. Reszta wiersza to odpowiedź.' }] },
    { plik: 'petla', pytania: [55, 56, 59, 80, 91, 92], svg: ['osCzasu', {
      title: 'Jedno rozgłoszenie w pętli bez STP',
      alt: 'Komputer wysyła jedno rozgłoszenie, a dwa przełączniki połączone dwoma kablami odsyłają je sobie bez końca.',
      actors: ['Komputer', 'SW1', 'SW2'], steps: [{ who: 0, text: '1 ramka', tone: 'net' }, { who: 1, text: '2 kopie', tone: 'host' }, { who: 2, text: 'odsyła', tone: 'host' }, { who: 1, text: 'znów kopie', tone: 'no' }, { who: 2, text: 'znów', tone: 'no' }, { who: 1, text: 'bez końca', tone: 'no' }],
      note: 'Ramka nie ma TTL. STP zamyka jeden z kabli, więc okrąg znika.' }] },
    { plik: 'miedzy-vlanami', pytania: [52, 53, 54, 69, 70, 82, 95], svg: ['warstwy', {
      title: 'VLAN rozdziela, a dopiero reguła broni',
      alt: 'Komputer w VLAN 10 dociera do bazy w VLAN 20 przez bramę; bez reguły brama przepuszcza wszystko.',
      rows: [{ name: 'VLAN 10', desc: 'użytkownicy, 10.10.0.0/24', tag: 'osobna sieć', tone: 'net' }, { name: 'Brama', desc: 'router albo SVI: zna drogę do obu sieci', tag: 'łączy', tone: 'host' }, { name: 'Reguła ACL', desc: 'np. tylko port 443 do serwerów', tag: 'decyduje', tone: 'no' }, { name: 'VLAN 20', desc: 'serwery, 10.20.0.0/24', tag: 'osobna sieć', tone: 'ok' }],
      note: 'Bez reguły brama przekaże każdy pakiet między VLAN-ami.' }] },
    { plik: 'port-i-straznicy', pytania: [60, 61, 62, 63, 64], svg: ['warstwy', {
      title: 'Ile czeka port i kto go pilnuje?',
      alt: 'Klasyczny STP uruchamia port po 30 do 50 sekundach, RSTP w kilka sekund, a PortFast od razu; BPDU Guard i Root Guard chronią przed obcym przełącznikiem.',
      rows: [{ name: 'STP 802.1D', desc: '(20 s) + 15 s słucha + 15 s uczy się', tag: '30–50 s', tone: 'no' }, { name: 'RSTP 802.1w', desc: 'przełączniki uzgadniają zmianę', tag: 'ok. 1–2 s', tone: 'ok' }, { name: 'PortFast', desc: 'port komputera, bez czekania', tag: 'od razu', tone: 'ok' }, { name: 'BPDU Guard', desc: 'każde BPDU na porcie komputera', tag: 'wyłącza port', tone: 'host' }, { name: 'Root Guard', desc: 'tylko BPDU lepsze niż od roota', tag: 'blokuje port', tone: 'vio' }],
      note: 'PortFast ustawiaj razem z BPDU Guard, tylko na portach komputerów.' }] },
  ],
  '06': [
    { plik: 'tryby', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 66, 67, 68, 69, 88], svg: ['warstwy', {
      title: 'Znak zachęty mówi, co możesz teraz zrobić',
      alt: 'Znak > to podgląd, # pełne uprawnienia, (config)# ustawienia urządzenia, a dopiski -if, -line i -vlan ustawienia portu, logowania i VLAN-u.',
      rows: [{ name: 'SW1>', desc: 'podgląd · wyżej: enable', tag: 'User EXEC', tone: 'brak' }, { name: 'SW1#', desc: 'show, copy, reload, debug', tag: 'Privileged EXEC', tone: 'net' }, { name: 'SW1(config)#', desc: 'hostname, username, banner, ip domain-name', tag: 'całe urządzenie', tone: 'host' }, { name: 'SW1(config-if)#', desc: 'shutdown, ip address, switchport', tag: 'jeden interfejs', tone: 'ok' }, { name: 'SW1(config-line)#', desc: 'transport input, login local, exec-timeout', tag: 'logowanie', tone: 'vio' }, { name: 'SW1(config-vlan)#', desc: 'name', tag: 'jeden VLAN', tone: 'vio' }],
      note: 'exit cofa o jeden poziom, end wraca od razu do SW1#.' }] },
    { plik: 'status-protocol', pytania: [29, 30, 31, 32], svg: ['warstwy', {
      title: 'Dwa słowa stanu: najpierw kabel, potem warstwa 2',
      alt: 'Up up oznacza działający port, administratively down wyłączenie przez człowieka, down down brak sygnału, a up down problem warstwy 2.',
      rows: [{ name: 'up / up', desc: 'sygnał jest i warstwa 2 działa', tag: 'działa', tone: 'ok' }, { name: 'admin. down / down', desc: 'ktoś wpisał shutdown', tag: 'no shutdown', tone: 'host' }, { name: 'down / down', desc: 'brak sygnału: kabel, SFP, druga strona', tag: 'sprawdź kabel', tone: 'no' }, { name: 'up / down', desc: 'sygnał jest, ale strony się nie dogadują', tag: 'sprawdź L2', tone: 'vio' }],
      note: '„administratively” znaczy: zrobił to człowiek.' }] },
    { plik: 'typy-hasel', pytania: [33, 34, 35, 36, 37, 38, 73, 74], svg: ['warstwy', {
      title: 'Wyższy numer nie zawsze znaczy lepsze hasło',
      alt: 'Typ 0 jest jawny, typ 7 odwracalny, typ 5 przestarzały, a typy 8 i 9 są zalecane.',
      rows: [{ name: 'Typ 0', desc: 'zapisane wprost', tag: 'jawne', tone: 'no' }, { name: 'Typ 7', desc: 'service password-encryption, da się odwrócić', tag: 'jak jawne', tone: 'no' }, { name: 'Typ 5', desc: 'MD5 z solą, szybkie do zgadywania', tag: 'przestarzałe', tone: 'host' }, { name: 'Typ 8', desc: 'PBKDF2-SHA-256, celowo wolny', tag: 'zalecane', tone: 'ok' }, { name: 'Typ 9', desc: 'scrypt, wolny i wymaga pamięci', tag: 'zalecane', tone: 'ok' }],
      note: 'Wpisuj secret, nigdy password.' }] },
    { plik: 'pamieci', pytania: [55, 56, 59, 60, 61, 62, 63, 95, 96], svg: ['warstwy', {
      title: 'Co przetrwa wyłączenie prądu?',
      alt: 'Running-config w RAM znika po restarcie, a startup-config w NVRAM i system IOS we Flash zostają.',
      rows: [{ name: 'RAM', desc: 'running-config: działa teraz', tag: 'znika', tone: 'no' }, { name: 'NVRAM', desc: 'startup-config: wczytana przy starcie', tag: 'zostaje', tone: 'ok' }, { name: 'Flash', desc: 'obraz systemu IOS', tag: 'zostaje', tone: 'net' }],
      note: 'copy running-config startup-config przenosi zmiany z RAM do NVRAM.' }] },
    { plik: 'filtry', pytania: [45, 46, 47, 48], svg: ['warstwy', {
      title: 'Jedna konfiguracja, cztery filtry ze słowem vty',
      alt: 'Include pokazuje pasujące linie, exclude pozostałe, begin wszystko od pierwszego trafienia, a section cały fragment z ustawieniami.',
      rows: [{ name: '| include vty', desc: 'tylko linie ze słowem vty', tag: 'same trafienia', tone: 'net' }, { name: '| exclude vty', desc: 'wszystkie linie bez słowa vty', tag: 'bez trafień', tone: 'no' }, { name: '| begin vty', desc: 'od pierwszego trafienia do końca', tag: 'reszta tekstu', tone: 'host' }, { name: '| section vty', desc: 'line vty razem z ustawieniami pod nią', tag: 'cały fragment', tone: 'ok' }],
      note: 'Do czytania konfiguracji zwykle najlepszy jest section.' }] },
    { plik: 'ktore-show', pytania: [49, 50, 51, 52, 53, 54, 57, 58, 92], svg: ['warstwy', {
      title: 'Jakie masz pytanie? Takie wybierz show',
      alt: 'Każde polecenie show odpowiada na inne pytanie: o adresy, VLAN, trunk, MAC, sąsiada, logi lub błędy.',
      rows: [{ name: 'Czy interfejs działa?', desc: 'show ip interface brief', tag: 'adres i stan', tone: 'net' }, { name: 'W jakim VLAN-ie?', desc: 'show vlan brief · show interfaces status', tag: 'porty', tone: 'ok' }, { name: 'Co niesie trunk?', desc: 'show interfaces trunk', tag: 'native, allowed', tone: 'vio' }, { name: 'Gdzie jest ten host?', desc: 'show mac address-table', tag: 'MAC → port', tone: 'host' }, { name: 'Kto jest obok?', desc: 'show cdp neighbors', tag: 'sąsiedzi', tone: 'net' }, { name: 'Co się stało?', desc: 'show logging · show version', tag: 'logi i restart', tone: 'no' }],
      note: 'Błędy CRC zobaczysz w show interfaces, dla wybranego portu.' }] },
    { plik: 'nazwy-interfejsow', pytania: [39, 40, 41, 42, 43, 44], svg: ['warstwy', {
      title: 'Skrót nazwy portu zdradza prędkość',
      alt: 'Fa to 100 Mb/s, Gi 1 Gb/s, Te 10 Gb/s, Twe 25 Gb/s, Hu 100 Gb/s, a Po to kilka połączonych łączy.',
      rows: [{ name: 'Fa', desc: 'FastEthernet', tag: '100 Mb/s', tone: 'brak' }, { name: 'Gi', desc: 'GigabitEthernet', tag: '1 Gb/s', tone: 'net' }, { name: 'Te', desc: 'TenGigabitEthernet', tag: '10 Gb/s', tone: 'ok' }, { name: 'Twe', desc: 'TwentyFiveGigE', tag: '25 Gb/s', tone: 'ok' }, { name: 'Hu', desc: 'HundredGigE', tag: '100 Gb/s', tone: 'vio' }, { name: 'Po', desc: 'Port-channel: kilka kabli jako jedno łącze', tag: 'suma łączy', tone: 'host' }],
      note: 'Gi1/0/24: przełącznik 1 w stosie, moduł 0, port 24.' }] },
    { plik: 'bezpiecznik', pytania: [64, 65, 99], svg: ['osCzasu', {
      title: 'Zmiana, która odcięła dostęp, cofa się sama',
      alt: 'Administrator ustawia reload in 10, wprowadza błędną zmianę i traci dostęp, a po 10 minutach przełącznik restartuje się do zapisanej konfiguracji.',
      actors: ['Administrator', 'Przełącznik'], steps: [{ who: 0, text: 'reload in 10', tone: 'net' }, { who: 0, text: 'zmiana ACL', tone: 'host' }, { who: 0, text: 'brak dostępu', tone: 'no' }, { who: 1, text: 'restart', tone: 'vio' }, { who: 1, text: 'stary zapis', tone: 'ok' }],
      note: 'Nie zapisuj zmiany przed sprawdzeniem. W Junosie to samo robi commit confirmed, bez restartu.' }] },
    { plik: 'dostep', pytania: [70, 71, 72, 75, 76, 77, 79, 84, 86, 87, 91, 93], svg: ['warstwy', {
      title: 'Co musi przejść ktoś, kto chce się zalogować?',
      alt: 'Dostęp chronią kolejno: lista adresów, SSH, konto imienne z limitem prób, limit bezczynności i zapis poleceń.',
      rows: [{ name: '1. Skąd?', desc: 'access-class: tylko sieć zarządzania', tag: 'adres', tone: 'net' }, { name: '2. Czym?', desc: 'transport input ssh, bez Telnetu', tag: 'szyfrowanie', tone: 'ok' }, { name: '3. Kto?', desc: 'AAA z TACACS+, blokada po złych próbach', tag: 'konto', tone: 'host' }, { name: '4. Jak długo?', desc: 'exec-timeout zamyka porzuconą sesję', tag: 'limit', tone: 'vio' }, { name: '5. Co zrobił?', desc: 'archive log config i serwer logów', tag: 'ślad', tone: 'no' }],
      note: 'Gdy sieć nie działa, zostaje konsola: kabel wpięty w urządzenie.' }] },
  ],
  '07': [
    { plik: 'bridge-id', pytania: [1, 5, 9, 14, 18, 22, 33, 34, 35, 36, 37, 38, 39, 40], svg: ['przeplyw', {
      title: 'Root to najniższy Bridge ID',
      alt: 'Bridge ID zaczyna się od priorytetu, wielokrotności 4096, do którego dodaje się numer VLAN, a przy remisie rozstrzyga niższy MAC.',
      steps: [{ code: '32768', lines: ['priorytet, zawsze', 'krotność 4096'], tone: 'net' }, { code: '+ VLAN 20', lines: ['razem 32788:', 'to widać w show'], tone: 'host' }, { code: 'MAC', lines: ['tylko przy', 'remisie'], tone: 'vio' }, { code: 'najniższy', lines: ['zostaje', 'rootem'], tone: 'ok' }],
      note: 'Niski MAC nie pomoże, jeśli priorytet jest wyższy.' }] },
    { plik: 'root-port', pytania: [2, 3, 6, 7, 10, 11, 12, 15, 16, 17, 19, 20, 23, 58, 59], svg: ['przeplyw', {
      title: 'Który port prowadzi do roota?',
      alt: 'Wybierz port z najniższym kosztem do roota, przy remisie sąsiada z niższym Bridge ID, a potem niższy numer portu sąsiada.',
      steps: [{ code: 'koszt', lines: ['zsumuj łącza', 'wybierz najmniej'], tone: 'net' }, { code: 'remis?', lines: ['sąsiad z niższym', 'Bridge ID'], tone: 'host' }, { code: 'nadal remis?', lines: ['niższy numer', 'portu sąsiada'], tone: 'vio' }, { code: 'root port', lines: ['jeden na każdym', 'poza rootem'], tone: 'ok' }],
      note: '100M kosztuje 19, więc dwa łącza 1G (4 + 4 = 8) są tańsze.' }] },
    { plik: 'role-portow', pytania: [4, 8, 13, 21, 24, 55, 56, 57, 92], svg: ['warstwy', {
      title: 'Jak znaleźć zablokowany port?',
      alt: 'Porty roota są designated, każdy inny przełącznik ma jeden root port, a na pozostałych łączach blokuje się strona dalsza od roota.',
      rows: [{ name: '1. Porty roota', desc: 'wszystkie działają', tag: 'designated', tone: 'ok' }, { name: '2. Droga do roota', desc: 'jeden port na każdym innym przełączniku', tag: 'root port', tone: 'net' }, { name: '3. Pozostałe łącza', desc: 'strona bliższa roota działa', tag: 'designated', tone: 'ok' }, { name: '4. Druga strona', desc: 'dalsza od roota; przy remisie wyższy BID', tag: 'blokada (Altn)', tone: 'no' }],
      note: 'Blokada to prawidłowy stan: port czeka jako zapas.' }] },
    { plik: 'koszty', pytania: [25, 26, 27, 28, 29, 30, 31, 32, 41, 42, 43, 44, 45, 46, 47, 83], svg: ['warstwy', {
      title: 'Szybsze łącze kosztuje mniej',
      alt: 'W metodzie short 10M kosztuje 100, 100M 19, 1G 4, a 10G 2; w metodzie long odpowiednio 2000000, 200000, 20000 i 2000.',
      rows: [{ name: '10 Mb/s', desc: 'long: 2 000 000', tag: 'short: 100', tone: 'no' }, { name: '100 Mb/s', desc: 'long: 200 000', tag: 'short: 19', tone: 'host' }, { name: '1 Gb/s', desc: 'long: 20 000', tag: 'short: 4', tone: 'net' }, { name: '10 Gb/s', desc: 'long: 2 000', tag: 'short: 2', tone: 'ok' }],
      note: 'Koszt drogi to suma łączy, np. 1G i 10G: 4 + 2 = 6.' }] },
    { plik: 'po-awarii', pytania: [84, 85, 86, 87, 88, 89], svg: ['przeplyw', {
      title: 'Pierścień po awarii łącza SW1–SW2',
      alt: 'Po awarii bezpośredniego łącza SW2 dociera do roota SW1 przez SW3 i SW4, a koszt rośnie z 4 do 12.',
      steps: [{ code: 'SW2', lines: ['stracił łącze', 'z rootem'], tone: 'no' }, { code: 'SW3', lines: ['+ 4', 'razem 4'], tone: 'host' }, { code: 'SW4', lines: ['+ 4', 'razem 8'], tone: 'host' }, { code: 'SW1 root', lines: ['+ 4', 'razem 12'], tone: 'ok' }],
      note: 'Skreśl uszkodzone łącze i policz od nowa. Jeśli było zablokowane, nic się nie zmienia.' }] },
    { plik: 'czas-przerwy', pytania: [49, 50, 51, 52, 53, 54, 60, 61, 74, 75, 90], svg: ['warstwy', {
      title: 'Skąd bierze się 50 sekund przerwy?',
      alt: 'W 802.1D mija do 20 sekund max age, 15 sekund listening i 15 sekund learning; RSTP potrzebuje około sekundy.',
      rows: [{ name: 'max age', desc: 'brak BPDU od roota (hello co 2 s)', tag: 'do 20 s', tone: 'brak' }, { name: 'listening', desc: 'sprawdza, czy nie będzie pętli', tag: '15 s', tone: 'host' }, { name: 'learning', desc: 'zapisuje MAC, jeszcze nie przekazuje', tag: '15 s', tone: 'vio' }, { name: 'forwarding', desc: 'przekazuje ramki', tag: 'po 30–50 s', tone: 'ok' }, { name: 'RSTP', desc: 'port zapasowy jest już wybrany', tag: 'ok. 1 s', tone: 'ok' }],
      note: 'Gdy pada własne łącze, max age odpada i zostaje 30 s.' }] },
    { plik: 'ochrony', pytania: [65, 66, 67, 68, 69, 70, 71, 73, 78, 79, 80, 93, 94, 95], svg: ['warstwy', {
      title: 'Która ochrona na którym porcie?',
      alt: 'PortFast i BPDU Guard są dla portów hostów, Root Guard dla portów rdzenia w stronę dostępu, a Loop Guard i UDLD dla łączy między przełącznikami.',
      rows: [{ name: 'PortFast', desc: 'port hosta: działa od razu', tag: 'Edge', tone: 'ok' }, { name: 'BPDU Guard', desc: 'port hosta: przyszło BPDU, wyłącz', tag: 'err-disabled', tone: 'no' }, { name: 'Root Guard', desc: 'rdzeń w dół: ktoś chce być rootem', tag: 'inconsistent', tone: 'host' }, { name: 'Loop Guard', desc: 'uplink: BPDU nagle ucichły', tag: 'inconsistent', tone: 'vio' }, { name: 'UDLD', desc: 'światłowód działa w jedną stronę', tag: 'wyłącza port', tone: 'net' }, { name: 'BPDU Filter', desc: 'ignoruje BPDU, więc nie widzi pętli', tag: 'unikaj', tone: 'no' }],
      note: 'inconsistent wraca samo, a err-disabled zwykle włącza człowiek.' }] },
    { plik: 'wersje', pytania: [48, 62, 63, 64, 82, 91, 100], svg: ['warstwy', {
      title: 'Cztery wersje: ile drzew i jak szybko?',
      alt: 'STP jest wolny, RSTP szybki, Rapid PVST+ ma osobne drzewo dla każdego VLAN-u, a MST kilka drzew dla grup VLAN-ów.',
      rows: [{ name: 'STP 802.1D', desc: 'jedno drzewo, BPDU tworzy tylko root', tag: 'wer. 0 · 50 s', tone: 'no' }, { name: 'RSTP 802.1w', desc: 'jedno drzewo, każdy wysyła BPDU', tag: 'wersja 2 · 1 s', tone: 'ok' }, { name: 'Rapid PVST+', desc: 'osobne drzewo na każdy VLAN', tag: '200 VLAN = 200', tone: 'net' }, { name: 'MST 802.1s', desc: 'kilka drzew dla grup VLAN-ów', tag: 'wersja 3 · 1 s', tone: 'vio' }],
      note: 'W regionie MST muszą się zgadzać: nazwa, rewizja i mapowanie VLAN-ów.' }] },
  ],
  '08': [
    { plik: 'pary-trybow', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 49, 50, 75, 79, 100], svg: ['warstwy', {
      title: 'Które tryby się dogadają?',
      alt: 'Kanał powstaje, gdy obie strony mówią tym samym protokołem i przynajmniej jedna zaczyna, albo gdy obie mają tryb on.',
      rows: [{ name: 'active + active', desc: 'LACP, obie strony pytają', tag: 'kanał', tone: 'ok' }, { name: 'active + passive', desc: 'LACP, jedna pyta, druga odpowiada', tag: 'kanał', tone: 'ok' }, { name: 'desirable + auto', desc: 'PAgP, tak samo jak wyżej', tag: 'kanał', tone: 'ok' }, { name: 'passive + passive', desc: 'obie czekają (tak samo auto + auto)', tag: 'brak', tone: 'no' }, { name: 'active + desirable', desc: 'LACP i PAgP: dwa różne języki', tag: 'brak', tone: 'no' }, { name: 'on + on', desc: 'bez rozmowy, na zaufanie', tag: 'statyczny', tone: 'host' }, { name: 'on + active', desc: 'tylko jedna strona ma kanał', tag: 'ryzyko pętli', tone: 'no' }],
      note: 'Sprawdź dwie rzeczy: ten sam protokół i ktoś, kto zaczyna.' }] },
    { plik: 'hash', pytania: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], svg: ['przeplyw', {
      title: 'Jak hash wybiera kabel?',
      alt: 'Z oktetów 11 i 50 bierzesz dwa ostatnie bity, robisz XOR i dostajesz numer łącza 1.',
      steps: [{ code: '11 i 50', lines: ['ostatnie liczby', 'adresów IP'], tone: 'net' }, { code: '11 i 10', lines: ['dwa ostatnie bity', '(przy 4 łączach)'], tone: 'host' }, { code: '01', lines: ['XOR: 1 tam,', 'gdzie bity różne'], tone: 'vio' }, { code: 'łącze 1', lines: ['zawsze to samo', 'dla tych adresów'], tone: 'ok' }],
      note: 'Przy 2 łączach bierz 1 bit, przy 8 trzy. W l3+l4 dołóż XOR obu portów.' }] },
    { plik: 'jeden-przeplyw', pytania: [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 51, 70, 84, 94], svg: ['warstwy', {
      title: 'Agregat 4 × 10G: ile dostanie transfer?',
      alt: 'Jedno połączenie dostaje najwyżej 10 Gb/s, wiele połączeń razem do 40 Gb/s, a po awarii jednego kabla do 30 Gb/s.',
      rows: [{ name: '1 połączenie', desc: 'jeden kabel, żeby pakiety się nie wyprzedzały', tag: 'do 10 Gb/s', tone: 'no' }, { name: 'Wiele połączeń', desc: 'rozchodzą się na cztery kable', tag: 'do 40 Gb/s', tone: 'ok' }, { name: '1 kabel padł', desc: 'połączenia przechodzą na trzy pozostałe', tag: 'do 30 Gb/s', tone: 'host' }],
      note: 'Pytanie o przepływ: prędkość kabla. Pytanie o sumę: kable razy prędkość.' }] },
    { plik: 'tryby-bond', pytania: [35, 36, 37, 38, 39, 40, 41, 60, 61, 74, 83, 96, 97], svg: ['warstwy', {
      title: 'Tryby bondingu: czego chcą od przełącznika?',
      alt: 'Tryby 0 i 2 wymagają kanału statycznego, tryb 4 LACP, a tryby 1, 5 i 6 działają ze zwykłymi portami.',
      rows: [{ name: '0 balance-rr', desc: 'pakiety po kolei na każdy kabel', tag: 'kanał on', tone: 'no' }, { name: '1 active-backup', desc: 'jeden pracuje, drugi czeka', tag: 'nic', tone: 'ok' }, { name: '2 balance-xor', desc: 'hash wybiera kabel', tag: 'kanał on', tone: 'host' }, { name: '3 broadcast', desc: 'kopia każdej ramki wszędzie', tag: 'specjalne', tone: 'brak' }, { name: '4 802.3ad', desc: 'LACP i hash, standard serwerów', tag: 'LACP', tone: 'ok' }, { name: '5 balance-tlb', desc: 'dzieli tylko wysyłanie', tag: 'nic', tone: 'net' }, { name: '6 balance-alb', desc: 'dzieli też odbiór, przez ARP', tag: 'nic', tone: 'net' }],
      note: 'Nie masz wpływu na przełącznik? Wybierz tryb 1.' }] },
    { plik: 'lacp-rate', pytania: [42, 43, 44, 45, 92], svg: ['osCzasu', {
      title: 'Kabel świeci, ale partner zamilkł',
      alt: 'Przy rate fast port wypada po trzech brakujących wiadomościach co sekundę, czyli po 3 sekundach; przy slow po 90 sekundach.',
      actors: ['Partner', 'Mój port'], steps: [{ who: 0, text: 'LACPDU', tone: 'ok' }, { who: 0, text: 'cisza', tone: 'no' }, { who: 1, text: 'brak nr 1', tone: 'host' }, { who: 1, text: 'brak nr 2', tone: 'host' }, { who: 1, text: 'brak nr 3', tone: 'no' }, { who: 1, text: 'wypada', tone: 'vio' }],
      note: 'fast: 3 × 1 s = 3 s. slow: 3 × 30 s = 90 s. Wyjęty kabel widać od razu.' }] },
    { plik: 'flagi', pytania: [53, 54, 55, 63, 73, 77, 78], svg: ['warstwy', {
      title: 'Litera przy porcie mówi, co poszło źle',
      alt: 'P oznacza port w kanale, I port bez partnera LACP, s niezgodne ustawienia, D brak sygnału, a H port zapasowy.',
      rows: [{ name: '(P)', desc: 'port pracuje w kanale', tag: 'dobrze', tone: 'ok' }, { name: '(I)', desc: 'brak partnera LACP, port działa osobno', tag: 'druga strona', tone: 'host' }, { name: '(s)', desc: 'inna prędkość, VLAN lub tryb', tag: 'porównaj porty', tone: 'no' }, { name: '(D)', desc: 'brak sygnału', tag: 'sprawdź kabel', tone: 'no' }, { name: '(H)', desc: 'zapas, gdy portów jest ponad 8', tag: 'czeka', tone: 'net' }],
      note: 'Przy całym kanale: SU = warstwa 2 i działa, RU = warstwa 3 i działa.' }] },
    { plik: 'wybor-hasha', pytania: [56, 57, 58, 80, 82, 85, 86, 99], svg: ['warstwy', {
      title: 'Z czego liczyć hash?',
      alt: 'Hash z MAC zawodzi za routerem, hash z IP przy jednej parze hostów, a hash z portami rozdziela także ich połączenia.',
      rows: [{ name: 'MAC (layer2)', desc: 'za routerem zawsze te same dwa adresy', tag: 'jeden kabel', tone: 'no' }, { name: 'IP (src-dst-ip)', desc: 'dobre dla wielu klientów', tag: 'zwykle dobrze', tone: 'host' }, { name: 'IP i porty', desc: 'dzieli też połączenia jednej pary hostów', tag: 'najlepiej', tone: 'ok' }],
      note: 'Każda strona wybiera kabel dla ruchu, który sama wysyła.' }] },
    { plik: 'mlag', pytania: [64, 65, 66, 87, 88, 89, 98], svg: ['warstwy', {
      title: 'Jeden serwer, dwa przełączniki',
      alt: 'Z MLAG dwa przełączniki podają jeden identyfikator i oba kable działają; bez MLAG LACP widzi dwóch partnerów i używa tylko jednego.',
      rows: [{ name: 'Bez MLAG', desc: 'dwa różne System ID, więc dwie grupy', tag: '1 kabel działa', tone: 'no' }, { name: 'Z MLAG lub vPC', desc: 'para podaje wspólny System ID', tag: 'oba działają', tone: 'ok' }, { name: 'Peer-link', desc: 'łączy parę: stan, adresy MAC, ruch', tag: 'uzgadnia', tone: 'net' }, { name: 'Orphan port', desc: 'kabel tylko do jednego z pary', tag: 'bez zapasu', tone: 'host' }],
      note: 'Gdy padnie peer-link, podrzędny wyłącza swoje porty vPC.' }] },
    { plik: 'awaria-kabla', pytania: [52, 59, 72, 91, 93], svg: ['osCzasu', {
      title: 'Jeden z kabli kanału pada',
      alt: 'Po awarii kabla przełącznik usuwa port z kanału i przenosi połączenia na pozostałe, a STP i aplikacja niczego nie zauważają.',
      actors: ['Kabel 2', 'Kanał Po1', 'STP', 'Aplikacja'], steps: [{ who: 0, text: 'awaria', tone: 'no' }, { who: 1, text: 'UNBUNDLE', tone: 'host' }, { who: 1, text: 'nowy hash', tone: 'net' }, { who: 2, text: 'bez zmian', tone: 'ok' }, { who: 3, text: 'działa', tone: 'ok' }],
      note: 'Ustaw alarm na UNBUNDLE: następna awaria może już zatrzymać usługę.' }] },
  ],
  '09': [
    { plik: 'naglowek-zapis', pytania: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 48, 49], svg: ['przeplyw', {
      title: 'Jak złożyć nagłówek: typ 5, długość 13',
      alt: 'Typ 5 mnożysz przez 2 i zapisujesz jako 0A, długość 13 jako 0D, razem 0x0A0D.',
      steps: [{ code: '5 × 2 = 10', lines: ['typ razy 2,', 'bo długość ma 9 b'], tone: 'net' }, { code: '0A', lines: ['10', 'szesnastkowo'], tone: 'host' }, { code: '0D', lines: ['długość 13', 'szesnastkowo'], tone: 'vio' }, { code: '0x0A0D', lines: ['sklej oba bajty', 'typ i długość'], tone: 'ok' }],
      note: 'Typ ma 7 bitów, a długość 9. Dlatego typ stoi o jeden bit wyżej niż pełny bajt.' }] },
    { plik: 'naglowek-odczyt', pytania: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32], svg: ['przeplyw', {
      title: 'Jak odczytać nagłówek 0x100C?',
      alt: 'Pierwszy bajt 10 szesnastkowo to 16, po podzieleniu przez 2 daje typ 8, a drugi bajt 0C to długość 12.',
      steps: [{ code: '10 | 0C', lines: ['rozdziel', 'na dwa bajty'], tone: 'net' }, { code: '10 → 16', lines: ['zamień na', 'dziesiętne'], tone: 'host' }, { code: '16 / 2 = 8', lines: ['typ 8: adres', 'zarządzania'], tone: 'vio' }, { code: '0C → 12', lines: ['długość', '12 bajtów'], tone: 'ok' }],
      note: 'Nieparzysty pierwszy bajt? Do długości dodaj 256.' }] },
    { plik: 'typy-tlv', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 47, 50, 66, 77, 84, 88], svg: ['warstwy', {
      title: 'Co jest w ogłoszeniu LLDP?',
      alt: 'Pola 1, 2, 3 i 0 są obowiązkowe, pola 4 do 8 opcjonalne, a 127 przenosi rozszerzenia.',
      rows: [{ name: '1 Chassis ID', desc: 'które urządzenie; podtyp 4 = MAC', tag: 'obowiązkowe', tone: 'ok' }, { name: '2 Port ID', desc: 'które gniazdo; podtyp 5 = nazwa', tag: 'obowiązkowe', tone: 'ok' }, { name: '3 TTL', desc: 'ile sekund pamiętać', tag: 'obowiązkowe', tone: 'ok' }, { name: '4, 5, 6', desc: 'opis portu, nazwa, system i wersja', tag: 'opcjonalne', tone: 'net' }, { name: '7, 8', desc: 'rola i adres do zarządzania', tag: 'opcjonalne', tone: 'net' }, { name: '127', desc: 'dodatki: VLAN, PoE, telefony', tag: 'opcjonalne', tone: 'vio' }, { name: '0 End', desc: 'koniec listy', tag: 'obowiązkowe', tone: 'ok' }],
      note: 'Wersja (6) i adres (8) najbardziej interesują też napastnika.' }] },
    { plik: 'ttl', pytania: [33, 34, 35, 36, 37, 38, 43, 44, 45, 46, 75, 89], svg: ['osCzasu', {
      title: 'Sąsiad zamilkł: kiedy zniknie z tabeli?',
      alt: 'Przełącznik ogłasza się co 30 sekund, a gdy zamilknie, serwer usuwa wpis dopiero po 120 sekundach od ostatniego ogłoszenia.',
      actors: ['Przełącznik', 'Serwer'], steps: [{ who: 0, text: 'ogłoszenie', tone: 'ok' }, { who: 1, text: 'zapis, 120 s', tone: 'net' }, { who: 0, text: 'cisza', tone: 'no' }, { who: 1, text: 'nadal widzi', tone: 'host' }, { who: 1, text: 'po 120 s usuwa', tone: 'vio' }],
      note: 'LLDP: 30 × 4 = 120 s. CDP: 60 × 3 = 180 s. Nikt nie odpowiada i nie przekazuje dalej.' }] },
    { plik: 'lldp-cdp', pytania: [39, 40, 41, 42, 58, 62, 71, 73, 86], svg: ['warstwy', {
      title: 'Trzy protokoły „o sąsiadach”',
      alt: 'LLDP jest normą IEEE, CDP protokołem Cisco, a Neighbor Discovery służy do znajdowania adresów MAC w IPv6.',
      rows: [{ name: 'LLDP 802.1AB', desc: '01:80:c2:00:00:0e · typ 0x88CC', tag: 'każdy producent', tone: 'ok' }, { name: 'CDP', desc: '01:00:0c:cc:cc:cc · zna VTP i native VLAN', tag: 'Cisco', tone: 'host' }, { name: 'IPv6 ND', desc: 'ICMPv6: kto ma ten adres IP?', tag: 'co innego!', tone: 'no' }],
      note: 'LLDP i CDP opisują kabel. ND jest potrzebne do wysyłania pakietów.' }] },
    { plik: 'rozmiar-tlv', pytania: [91, 92, 93, 94, 95, 96, 97, 98, 99, 100], svg: ['warstwy', {
      title: 'Ile bajtów zajmie nazwa „SW1”?',
      alt: 'Nagłówek ma 2 bajty, nazwa SW1 3 bajty, razem 5, a w polu długości stoi tylko 3.',
      rows: [{ name: 'Nagłówek', desc: '0A = typ 5 razy 2, 03 = długość', tag: '2 B', tone: 'net' }, { name: 'Wartość', desc: 'S, W, 1: każdy znak po bajcie', tag: '3 B', tone: 'host' }, { name: 'Całe pole', desc: '2 + 3', tag: '5 B', tone: 'ok' }],
      note: 'W polu długości wpisujesz 3, a nie 5. Myślniki i kropki też są znakami.' }] },
    { plik: 'gdzie-wlaczyc', pytania: [51, 52, 53, 54, 55, 56, 59, 63, 68, 72, 82, 83, 85], svg: ['warstwy', {
      title: 'Na którym porcie włączyć LLDP?',
      alt: 'Między przełącznikami i do serwerów włącz wysyłanie i odbiór, przy telefonach także, przy komputerach tylko odbiór, a do Internetu i gości nic.',
      rows: [{ name: 'Przełącznik, serwer', desc: 'pomaga znaleźć kabel', tag: 'wyślij, odbierz', tone: 'ok' }, { name: 'Telefon IP', desc: 'bez tego nie pozna voice VLAN', tag: 'wyślij, odbierz', tone: 'ok' }, { name: 'Komputer', desc: 'widzisz sąsiada, nic o sobie nie mówisz', tag: 'tylko odbiór', tone: 'host' }, { name: 'Internet, goście', desc: 'zdradza model, wersję i adres', tag: 'wyłącz', tone: 'no' }],
      note: 'Ogłoszenia nikt nie podpisuje, więc mogą być fałszywe.' }] },
    { plik: 'gdzie-serwer', pytania: [57, 60, 61, 64, 67, 69, 76, 79, 80], svg: ['przeplyw', {
      title: '„Gdzie jest wpięty mój serwer?”',
      alt: 'Serwer odbiera ogłoszenie przełącznika i z polecenia lldpcli odczytujesz nazwę, port i VLAN, które trafiają na mapę sieci.',
      steps: [{ code: 'przełącznik', lines: ['ogłasza nazwę,', 'port i VLAN'], tone: 'net' }, { code: 'serwer', lines: ['lldpcli show', 'neighbors'], tone: 'host' }, { code: 'eno1, eno2', lines: ['dwa różne', 'przełączniki?'], tone: 'vio' }, { code: 'mapa', lines: ['NetBox, LibreNMS', 'porównaj z planem'], tone: 'ok' }],
      note: 'Nic nie widać? Maszyna wirtualna albo karta zatrzymuje te ramki.' }] },
  ],
  '10': [
    { plik: 'eui64', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 74, 91, 92, 93, 94], svg: ['przeplyw', {
      title: 'Z MAC a4:83:e7:01:02:03 do końcówki IPv6',
      alt: 'MAC dzielisz na pół, wstawiasz ff:fe, w pierwszym bajcie odwracasz jeden bit i dostajesz a683:e7ff:fe01:203.',
      steps: [{ code: 'a4:83:e7', lines: ['+ 01:02:03', 'podziel na pół'], tone: 'net' }, { code: 'ff:fe', lines: ['wstaw', 'w środek'], tone: 'host' }, { code: 'a4 → a6', lines: ['odwróć drugi', 'bit od końca'], tone: 'vio' }, { code: 'a683:e7ff', lines: ['fe01:203', 'zera z przodu precz'], tone: 'ok' }],
      note: 'Na początek dopisz prefiks z sieci. Bit odwracasz, a nie dodajesz 2: 52 → 50.' }] },
    { plik: 'timery', pytania: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 53, 54, 95, 96, 97, 100], svg: ['warstwy', {
      title: 'Dzierżawa na 8 godzin',
      alt: 'Do 4 godzin klient nic nie robi, od 4 do 7 pyta swój serwer, od 7 do 8 pyta wszystkich, a po 8 godzinach traci adres.',
      rows: [{ name: '0–4 h · BOUND', desc: 'używa adresu i nic nie wysyła', tag: 'do T1 = 50%', tone: 'ok' }, { name: '4–7 h · RENEWING', desc: 'pyta tylko swój serwer', tag: 'do T2 = 87,5%', tone: 'net' }, { name: '7–8 h · REBINDING', desc: 'pyta wszystkie serwery', tag: 'do końca', tone: 'host' }, { name: 'po 8 h', desc: 'oddaje adres i zaczyna od DISCOVER', tag: 'koniec', tone: 'no' }],
      note: 'T1: podziel przez 2. T2: odejmij jedną ósmą. Gdy serwer odpowie, zegar rusza od zera.' }] },
    { plik: 'dora', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 49, 51, 52, 56, 57, 89, 98], svg: ['osCzasu', {
      title: 'Jak klient dostaje adres?',
      alt: 'Klient wysyła DISCOVER, serwer OFFER, klient REQUEST, serwer ACK, a na koniec klient sprawdza, czy adres jest wolny.',
      actors: ['Klient :68', 'Serwer :67'], steps: [{ who: 0, text: '1 DISCOVER', tone: 'net' }, { who: 1, text: '2 OFFER', tone: 'host' }, { who: 0, text: '3 REQUEST', tone: 'net' }, { who: 1, text: '5 ACK', tone: 'ok' }, { who: 0, text: 'wolny?', tone: 'vio' }],
      note: 'Zajęty: klient wysyła 4 DECLINE. Zły adres: serwer wysyła 6 NAK. 7 = oddaję, 8 = tylko dodatki.' }] },
    { plik: 'opcje', pytania: [29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 41, 42, 84, 99], svg: ['warstwy', {
      title: 'Numery opcji DHCP w grupach',
      alt: 'Opcje 1, 3 i 6 dają działającą sieć, 15 i 119 domeny, 51, 53 i 54 opisują wiadomość, a 66 i 67 start komputera bez systemu.',
      rows: [{ name: '1, 3, 6', desc: 'maska, brama, DNS', tag: 'sieć działa', tone: 'ok' }, { name: '15, 119', desc: 'jedna domena, lista domen', tag: 'krótkie nazwy', tone: 'net' }, { name: '51, 53, 54', desc: 'czas dzierżawy, typ, który serwer', tag: 'wiadomość', tone: 'host' }, { name: '66, 67', desc: 'skąd i jaki plik pobrać', tag: 'start PXE', tone: 'vio' }, { name: '42, 43', desc: 'zegar NTP, dane producenta', tag: 'dodatki', tone: 'brak' }, { name: '121', desc: 'trasy; mogą ominąć VPN', tag: 'uważaj', tone: 'no' }],
      note: 'Mylisz numery? 1, 3, 6 to kolejność, w jakiej host ich potrzebuje.' }] },
    { plik: 'pula', pytania: [43, 44, 45, 46, 47, 48, 65, 66, 82, 85, 87], svg: ['warstwy', {
      title: 'Ile adresów zostaje w puli /24?',
      alt: 'Z 256 adresów odejmujesz 2 na sieć i rozgłoszenie oraz 10 wykluczonych, więc zostają 244.',
      rows: [{ name: 'Wszystkie', desc: '2 do potęgi (32 − 24)', tag: '256', tone: 'net' }, { name: 'Sieć i broadcast', desc: 'pierwszy i ostatni adres', tag: '− 2', tone: 'no' }, { name: 'Wykluczone', desc: 'adresy wpisane ręcznie, np. brama, DNS', tag: '− 10', tone: 'host' }, { name: 'W puli', desc: 'także rezerwacje: stały adres dla MAC', tag: '244', tone: 'ok' }],
      note: 'Adres wpisany ręcznie i niewykluczony dostanie kiedyś ktoś inny.' }] },
    { plik: 'relay', pytania: [40, 55, 58, 59, 60, 90], svg: ['przeplyw', {
      title: 'Serwer DHCP stoi w innej sieci',
      alt: 'Klient woła do wszystkich, router przekazuje pytanie serwerowi razem ze swoim adresem z tej sieci, a serwer wybiera po nim pulę.',
      steps: [{ code: 'klient', lines: ['woła do', 'wszystkich'], tone: 'net' }, { code: 'relay', lines: ['dopisuje giaddr', 'i opcję 82'], tone: 'host' }, { code: 'serwer', lines: ['giaddr 10.30.0.1', '→ pula 10.30.0.x'], tone: 'vio' }, { code: 'klient', lines: ['dostaje adres', 'ze swojej sieci'], tone: 'ok' }],
      note: 'Bez relay pytanie nie wyjdzie z sieci i klient nada sobie 169.254.x.x.' }] },
    { plik: 'obcy-serwer', pytania: [61, 62, 63, 64, 83, 86, 88], svg: ['osCzasu', {
      title: 'Ktoś podłączył własny serwer DHCP',
      alt: 'Obcy serwer odpowiada pierwszy, ale przełącznik odrzuca jego ofertę na porcie użytkownika i przepuszcza tylko odpowiedź z portu zaufanego.',
      actors: ['Klient', 'Obcy serwer', 'Przełącznik', 'Dobry serwer'], steps: [{ who: 0, text: 'DISCOVER', tone: 'net' }, { who: 1, text: 'OFFER', tone: 'no' }, { who: 2, text: 'odrzuca, log', tone: 'vio' }, { who: 3, text: 'OFFER', tone: 'ok' }, { who: 2, text: 'port zaufany', tone: 'ok' }, { who: 0, text: 'dobra brama', tone: 'ok' }],
      note: 'Bez snoopingu wygrywa szybszy. Zapis MAC, IP i portu przydaje się też DAI i śledztwu.' }] },
    { plik: 'flagi-ra', pytania: [67, 69, 70, 71, 72, 73, 78], svg: ['warstwy', {
      title: 'Co router mówi hostom w RA?',
      alt: 'Flaga A pozwala utworzyć adres samodzielnie, O kieruje po dodatki do DHCPv6, a M po adres; brama zawsze pochodzi z RA.',
      rows: [{ name: 'Prefiks /64, A=1', desc: 'host sam dopisuje końcówkę', tag: 'SLAAC', tone: 'ok' }, { name: 'RDNSS', desc: 'adres serwera DNS prosto z RA', tag: 'bez serwera', tone: 'ok' }, { name: 'O=1', desc: 'DNS i domena z DHCPv6', tag: 'bezstanowy', tone: 'net' }, { name: 'M=1', desc: 'adres z DHCPv6, Android go nie weźmie', tag: 'stanowy', tone: 'host' }, { name: 'Brama', desc: 'adres link-local routera', tag: 'zawsze z RA', tone: 'vio' }],
      note: 'M jak managed: adresy. O jak other: reszta.' }] },
    { plik: 'v4-v6', pytania: [50, 68, 75, 76, 77, 79, 80], svg: ['warstwy', {
      title: 'To samo zadanie w IPv4 i IPv6',
      alt: 'DHCPv4 i DHCPv6 mają te same cztery kroki, ale inne porty, nazwy i identyfikator klienta.',
      rows: [{ name: 'Porty', desc: 'v4: klient 68, serwer 67', tag: 'v6: 546 i 547', tone: 'net' }, { name: 'Cztery kroki', desc: 'v4: Discover, Offer, Request, Ack', tag: 'v6: SARR', tone: 'host' }, { name: 'Kto pyta', desc: 'v4: adres MAC', tag: 'v6: DUID', tone: 'vio' }, { name: 'Czy adres wolny?', desc: 'v4: pytanie ARP', tag: 'v6: DAD', tone: 'ok' }, { name: 'Ochrona', desc: 'v4: DHCP snooping', tag: 'v6: RA Guard', tone: 'no' }],
      note: 'SARR = Solicit, Advertise, Request, Reply. RA Guard włącz także w sieci „tylko IPv4”.' }] },
  ],
  '11': [
    { plik: 'czestotliwosc', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 63, 64], svg: ['warstwy', {
      title: 'Z numeru kanału na częstotliwość',
      alt: 'Częstotliwość to początek pasma plus pięć razy numer kanału: 2407, 5000 albo 5950 MHz.',
      rows: [{ name: '2,4 GHz', desc: '2407 + 5 × 6 (kanał 6)', tag: '2437 MHz', tone: 'host' }, { name: '5 GHz', desc: '5000 + 5 × 36 (kanał 36)', tag: '5180 MHz', tone: 'net' }, { name: '6 GHz', desc: '5950 + 5 × 37 (kanał 37)', tag: '6135 MHz', tone: 'ok' }, { name: 'Wyjątek: kanał 14', desc: 'wzór tu nie działa, tylko Japonia', tag: '2484 MHz', tone: 'no' }],
      note: 'Numer 1 istnieje w 2,4 i w 6 GHz, więc zawsze sprawdź pasmo.' }] },
    { plik: 'kanaly', pytania: [16, 17, 18, 19, 20, 21, 43, 80, 95, 100], svg: ['warstwy', {
      title: 'Które kanały sobie przeszkadzają?',
      alt: 'Kanał ma szerokość 20 MHz, a sąsiednie numery dzieli 5 MHz, więc bez zakłóceń działają kanały odległe o co najmniej 4 numery.',
      rows: [{ name: '1 i 3', desc: '2 numery × 5 = 10 MHz odstępu', tag: 'przeszkadzają', tone: 'no' }, { name: '1 i 4', desc: '3 numery × 5 = 15 MHz odstępu', tag: 'przeszkadzają', tone: 'no' }, { name: '1 i 6', desc: '5 numerów × 5 = 25 MHz odstępu', tag: 'czysto', tone: 'ok' }, { name: '6 i 11', desc: '5 numerów × 5 = 25 MHz odstępu', tag: 'czysto', tone: 'ok' }],
      note: 'Odstęp musi mieć co najmniej 20 MHz. Dlatego używa się 1, 6 i 11.' }] },
    { plik: 'dbm', pytania: [22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 65, 66, 67], svg: ['warstwy', {
      title: 'Ile to dBm i czy wystarczy?',
      alt: 'Każde 10 dB to dziesięć razy więcej lub mniej mocy, a 3 dB to dwa razy; do rozmów potrzeba minus 67 dBm.',
      rows: [{ name: '20 dBm', desc: 'nadaje punkt dostępowy', tag: '100 mW', tone: 'net' }, { name: '0 dBm', desc: 'punkt odniesienia', tag: '1 mW', tone: 'brak' }, { name: '−30 dBm', desc: 'stoisz tuż obok punktu', tag: '1 µW', tone: 'ok' }, { name: '−67 dBm', desc: 'granica dla rozmów i wideo', tag: '0,2 nW', tone: 'host' }, { name: '−80 dBm', desc: 'wolno i z powtórkami', tag: '10 pW', tone: 'no' }],
      note: '+10 dB = × 10, +3 dB = × 2. SNR = sygnał − szum: −67 − (−92) = 25 dB.' }] },
    { plik: 'percentyle', pytania: [33, 34, 35, 36, 37, 38, 47, 48, 92], svg: ['warstwy', {
      title: 'Próbki: 2, 3, 3, 4, 40 ms',
      alt: 'Mediana wynosi 3 ms, średnia 10,4 ms, a jitter 9,5 ms, bo jedna próbka trwała 40 ms.',
      rows: [{ name: 'Mediana p50', desc: 'środkowa po ułożeniu rosnąco', tag: '3 ms', tone: 'ok' }, { name: 'Średnia', desc: '52 / 5; tyle nie trwała żadna próbka', tag: '10,4 ms', tone: 'no' }, { name: 'Jitter', desc: '(1 + 0 + 1 + 36) / 4 przerwy', tag: '9,5 ms', tone: 'host' }, { name: 'Najgorsza', desc: 'tę zapamięta użytkownik', tag: '40 ms', tone: 'vio' }],
      note: 'Do mediany układasz próbki. Do jittera zostawiasz kolejność z pomiaru.' }] },
    { plik: 'csma', pytania: [44, 45, 46, 69, 94], svg: ['osCzasu', {
      title: 'Dlaczego Wi-Fi raz działa szybko, a raz wolno?',
      alt: 'Laptop słucha kanału, czeka losową chwilę, nadaje, a gdy nie dostanie potwierdzenia, wysyła ramkę jeszcze raz.',
      actors: ['Laptop', 'Punkt Wi-Fi'], steps: [{ who: 0, text: 'słucha', tone: 'net' }, { who: 0, text: 'czeka', tone: 'host' }, { who: 0, text: 'nadaje', tone: 'net' }, { who: 1, text: 'brak ACK', tone: 'no' }, { who: 0, text: 'powtarza', tone: 'host' }, { who: 1, text: 'ACK', tone: 'ok' }],
      note: 'TCP widzi tylko dłuższy czas. Na kanale mówi jedna strona naraz.' }] },
    { plik: 'ukryta-stacja', pytania: [89, 90], svg: ['osCzasu', {
      title: 'Dwa laptopy, które się nie słyszą',
      alt: 'Laptop A prosi o głos, punkt dostępowy odpowiada CTS, laptop B słyszy zgodę i czeka, więc ramki się nie zderzają.',
      actors: ['Laptop A', 'Punkt Wi-Fi', 'Laptop B'], steps: [{ who: 0, text: 'RTS: mogę?', tone: 'net' }, { who: 1, text: 'CTS: mów, A', tone: 'ok' }, { who: 2, text: 'słyszy, czeka', tone: 'host' }, { who: 0, text: 'nadaje', tone: 'net' }, { who: 1, text: 'ACK', tone: 'ok' }],
      note: 'B nie słyszy A, ale słyszy punkt. Bez tego oba nadałyby naraz.' }] },
    { plik: 'airtime', pytania: [49, 84, 85, 86, 87, 88, 91], svg: ['warstwy', {
      title: 'Jak długo ramka 1500 B zajmuje kanał?',
      alt: 'Ramka 1500 bajtów to 12 000 bitów i zajmuje kanał od 40 mikrosekund przy 300 Mb/s do 2000 przy 6 Mb/s.',
      rows: [{ name: '300 Mb/s', desc: '12 000 bitów / 300', tag: '40 µs', tone: 'ok' }, { name: '54 Mb/s', desc: '12 000 bitów / 54', tag: '222 µs', tone: 'net' }, { name: '12 Mb/s', desc: '12 000 bitów / 12', tag: '1000 µs', tone: 'host' }, { name: '6 Mb/s', desc: '12 000 bitów / 6, a reszta czeka', tag: '2000 µs', tone: 'no' }],
      note: 'Bajty razy 8, potem podziel przez Mb/s. Wynik jest w mikrosekundach.' }] },
    { plik: 'generacje', pytania: [39, 40, 41, 42, 70], svg: ['warstwy', {
      title: 'Litery i numery Wi-Fi',
      alt: 'Standard n to Wi-Fi 4, ac to 5, ax to 6 i 6E, a be to 7.',
      rows: [{ name: '802.11n', desc: '2,4 i 5 GHz', tag: 'Wi-Fi 4', tone: 'brak' }, { name: '802.11ac', desc: 'tylko 5 GHz', tag: 'Wi-Fi 5', tone: 'net' }, { name: '802.11ax', desc: 'dzieli kanał między klientów; 6E dodaje 6 GHz', tag: 'Wi-Fi 6 i 6E', tone: 'host' }, { name: '802.11be', desc: 'kilka pasm naraz (MLO)', tag: 'Wi-Fi 7', tone: 'ok' }],
      note: 'Liczy się starsza strona: laptop z Wi-Fi 5 nie skorzysta z Wi-Fi 7.' }] },
    { plik: 'zagrozenia', pytania: [51, 52, 53, 54, 55, 56, 57, 58, 59, 78, 83, 96], svg: ['warstwy', {
      title: 'Co chroni przed czym?',
      alt: 'Fałszywa sieć wymaga sprawdzania certyfikatu, zgadywanie hasła SAE, rozłączanie PMF, a obcy punkt w firmie WIPS i 802.1X.',
      rows: [{ name: 'Fałszywa sieć', desc: 'ta sama nazwa, cudzy sprzęt', tag: 'certyfikat', tone: 'host' }, { name: 'Zgadywanie hasła', desc: 'nagranie logowania WPA2 wystarczy', tag: 'SAE lub EAP-TLS', tone: 'net' }, { name: 'Rozłączanie', desc: 'podrobiona ramka deauth', tag: 'PMF (802.11w)', tone: 'vio' }, { name: 'Obcy punkt w firmie', desc: 'ktoś wpiął własny router', tag: 'WIPS, 802.1X', tone: 'ok' }, { name: 'Podsłuch w kawiarni', desc: 'sieć bez hasła', tag: 'OWE, TLS, VPN', tone: 'ok' }, { name: 'Ukryty SSID, filtr MAC', desc: 'nazwę i MAC widać w eterze', tag: 'nie chroni', tone: 'no' }],
      note: 'Szyfrowanie nie mówi jeszcze, z kim rozmawiasz. To robi certyfikat.' }] },
    { plik: 'portal', pytania: [60, 61, 62, 81], svg: ['przeplyw', {
      title: 'Hotelowe Wi-Fi: skąd ten błąd certyfikatu?',
      alt: 'Aplikacja pyta swój serwer, ale odpowiada portal hotelu z innym certyfikatem, więc aplikacja przerywa i prosi o zalogowanie w przeglądarce.',
      steps: [{ code: 'aplikacja', lines: ['pyta', 'api.example.com'], tone: 'net' }, { code: 'portal', lines: ['odpowiada', 'zamiast serwera'], tone: 'no' }, { code: 'TLS', lines: ['certyfikat', 'nie pasuje: stop'], tone: 'vio' }, { code: 'użytkownik', lines: ['loguje się', 'w przeglądarce'], tone: 'ok' }],
      note: 'Nie wyłączaj sprawdzania: napastnik wygląda dokładnie tak samo.' }] },
    { plik: 'roaming', pytania: [50, 68, 74, 75, 79, 93], svg: ['warstwy', {
      title: 'Idziesz z laptopem przez biuro',
      alt: 'W tej samej sieci zmienia się tylko punkt dostępowy i połączenie zwykle trwa, ale przy nowym adresie IP TCP się zrywa, a QUIC działa dalej.',
      rows: [{ name: 'Nowy punkt', desc: 'ta sama nazwa, inny BSSID, ten sam IP', tag: 'krótka przerwa', tone: 'host' }, { name: 'Z 802.11r, k, v', desc: 'klucze i lista punktów gotowe wcześniej', tag: 'prawie bez', tone: 'ok' }, { name: 'Nowy IP, TCP', desc: 'WebSocket trzeba otworzyć ponownie', tag: 'zerwane', tone: 'no' }, { name: 'Nowy IP, QUIC', desc: 'połączenie ma własny numer', tag: 'trwa dalej', tone: 'ok' }],
      note: 'Za mocne punkty szkodzą: laptop trzyma się dalekiego.' }] },
    { plik: 'diagnoza', pytania: [71, 72, 73, 98, 99], svg: ['przeplyw', {
      title: 'Wolno działa: Wi-Fi czy serwer?',
      alt: 'Najpierw sprawdź sygnał, potem ping do bramy, potem do serwera; skoki już przy bramie wskazują na Wi-Fi.',
      steps: [{ code: 'sygnał', lines: ['iw dev, netsh', 'lepiej niż −67?'], tone: 'net' }, { code: 'ping brama', lines: ['skacze już tu?', 'winne Wi-Fi'], tone: 'no' }, { code: 'ping serwer', lines: ['skacze dopiero', 'tu? dalsza sieć'], tone: 'host' }, { code: 'aplikacja', lines: ['oba równe?', 'sprawdź serwer'], tone: 'ok' }],
      note: 'Porównaj też dane użytkowników: osobno Wi-Fi i osobno kabel.' }] },
  ],
  '12': [
    { plik: 'tryby-ap', pytania: [1, 2, 3, 4, 5, 33, 53], svg: ['warstwy', {
      title: 'Pięć trybów punktu dostępowego',
      alt: 'Local i FlexConnect obsługują klientów, monitor i sniffer tylko słuchają, a mesh łączy punkty radiem.',
      rows: [{ name: 'local', desc: 'cały ruch tunelem do kontrolera', tag: 'klienci: tak', tone: 'net' }, { name: 'FlexConnect', desc: 'dane wychodzą na miejscu', tag: 'klienci: tak', tone: 'ok' }, { name: 'monitor', desc: 'szuka obcych punktów na wszystkich kanałach', tag: 'tylko słucha', tone: 'host' }, { name: 'sniffer', desc: 'jeden kanał, ramki idą do Wiresharka', tag: 'tylko słucha', tone: 'vio' }, { name: 'bridge/mesh', desc: 'łączy się z siecią radiem, bez kabla', tag: 'bez kabla', tone: 'brak' }],
      note: '„Local” myli: to tryb, w którym ruch nie zostaje na miejscu.' }] },
    { plik: 'droga-ruchu', pytania: [31, 32, 54, 60, 61, 98, 100], svg: ['przeplyw', {
      title: 'Laptop w oddziale drukuje na drukarce obok',
      alt: 'W trybie central switching wydruk jedzie z oddziału do centrali i wraca do drukarki stojącej obok laptopa.',
      steps: [{ code: 'laptop', lines: ['oddział', 'Wi-Fi'], tone: 'net' }, { code: 'AP', lines: ['pakuje w tunel', '+ ok. 50–80 B'], tone: 'host' }, { code: 'kontroler', lines: ['centrala,', 'przez WAN'], tone: 'no' }, { code: 'drukarka', lines: ['znów oddział,', 'metr od laptopa'], tone: 'vio' }],
      note: 'FlexConnect skraca to do: laptop, AP, drukarka. Działa też bez centrali.' }] },
    { plik: 'beacony', pytania: [6, 7, 8, 9, 10, 11, 12, 35, 36, 81], svg: ['warstwy', {
      title: '3 nazwy sieci × 3 punkty: ile czasu znika?',
      alt: 'Dziewięć beaconów co 102,4 ms zajmuje 25 procent czasu przy 1 Mb/s, ale tylko 1,5 procent przy 24 Mb/s.',
      rows: [{ name: 'Beacon przy 1 Mb/s', desc: '2800 bitów / 1 + 50', tag: '2850 µs', tone: 'no' }, { name: '9 × 9,77 na sekundę', desc: '9 beaconów co 102,4 ms', tag: '25% czasu', tone: 'no' }, { name: 'Beacon przy 24 Mb/s', desc: '2800 bitów / 24 + 50', tag: '167 µs', tone: 'ok' }, { name: '9 × 9,77 na sekundę', desc: 'ta sama liczba beaconów', tag: '1,5% czasu', tone: 'ok' }],
      note: 'Nazwy × punkty × 9,77 × czas beaconu. Mało nazw, szybszy beacon.' }] },
    { plik: 'poe', pytania: [13, 14, 15, 16, 17, 18, 19, 20, 21, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 92], svg: ['warstwy', {
      title: 'Który standard PoE wystarczy?',
      alt: 'Na porcie przełącznika 802.3af daje 15,4 W, 802.3at 30 W, a 802.3bt 60 lub 90 W; do urządzenia dociera mniej.',
      rows: [{ name: '802.3af · PoE', desc: 'u urządzenia 12,95 W', tag: 'port 15,4 W', tone: 'net' }, { name: '802.3at · PoE+', desc: 'u urządzenia 25,5 W', tag: 'port 30 W', tone: 'ok' }, { name: '802.3bt typ 3', desc: 'u urządzenia 51 W', tag: 'port 60 W', tone: 'host' }, { name: '802.3bt typ 4', desc: 'u urządzenia ok. 71 W', tag: 'port 90 W', tone: 'vio' }],
      note: 'Sprawdź też sumę: 24 AP × 25 W = 600 W musi się zmieścić w budżecie.' }] },
    { plik: 'liczba-ap', pytania: [22, 23, 24, 25, 49, 50, 51, 52, 91, 96], svg: ['warstwy', {
      title: 'Ile punktów dostępowych kupić?',
      alt: 'Dla hali 3000 metrów i 400 urządzeń pokrycie daje 12 punktów, pojemność 14, więc wybierasz 14.',
      rows: [{ name: 'Pokrycie', desc: '3000 m² / 250 m²', tag: '12', tone: 'net' }, { name: 'Pojemność', desc: '400 urządzeń / 30, w górę', tag: '14', tone: 'host' }, { name: 'Projekt', desc: 'większa z dwóch liczb', tag: '14', tone: 'ok' }],
      note: 'W sali konferencyjnej wygrywa pojemność, w pustym magazynie pokrycie.' }] },
    { plik: 'podsieci', pytania: [74, 75, 76, 77, 78, 79, 80], svg: ['warstwy', {
      title: 'Jaka maska dla tylu klientów?',
      alt: 'Każda maska krótsza o jeden podwaja liczbę adresów: /24 mieści 254 hosty, /23 510, /22 1022, /21 2046, /20 4094.',
      rows: [{ name: '/26', desc: '2 do potęgi 6, minus 2', tag: '62', tone: 'brak' }, { name: '/24', desc: '2 do potęgi 8, minus 2', tag: '254', tone: 'net' }, { name: '/23', desc: 'dwa razy więcej niż /24', tag: '510', tone: 'net' }, { name: '/22', desc: '2 do potęgi 10, minus 2', tag: '1022', tone: 'host' }, { name: '/21', desc: 'dwa razy więcej niż /22', tag: '2046', tone: 'host' }, { name: '/20', desc: '2 do potęgi 12, minus 2', tag: '4094', tone: 'ok' }, { name: '/19', desc: 'dwa razy więcej niż /20', tag: '8190', tone: 'ok' }],
      note: 'Wybierz pierwszą liczbę nie mniejszą niż liczba klientów.' }] },
    { plik: 'start-ap', pytania: [26, 27, 28, 29, 30, 82, 83, 99], svg: ['osCzasu', {
      title: 'Nowy AP szuka kontrolera',
      alt: 'AP dostaje adres i opcję 43 z DHCP, łączy się z kontrolerem na porcie 5246, pobiera ustawienia i dopiero wtedy nadaje sieć.',
      actors: ['AP', 'DHCP', 'Kontroler'], steps: [{ who: 0, text: 'DISCOVER', tone: 'net' }, { who: 1, text: 'IP + opcja 43', tone: 'host' }, { who: 0, text: 'UDP 5246', tone: 'net' }, { who: 2, text: 'ustawienia', tone: 'vio' }, { who: 0, text: 'nadaje SSID', tone: 'ok' }],
      note: 'Utknął? Sprawdź opcję 43 lub DNS i zaporę. Dane klientów idą przez UDP 5247.' }] },
    { plik: 'rola', pytania: [37, 44, 55, 56, 58, 62, 63, 84, 93], svg: ['przeplyw', {
      title: 'Jedna nazwa sieci, różne VLAN-y',
      alt: 'Laptop pokazuje certyfikat, serwer RADIUS rozpoznaje osobę i odsyła numer VLAN-u, który musi być też na kablu do AP.',
      steps: [{ code: 'laptop', lines: ['SSID CORP', '+ certyfikat'], tone: 'net' }, { code: 'RADIUS', lines: ['UDP 1812:', 'to księgowa'], tone: 'vio' }, { code: 'odpowiedź', lines: ['VLAN 10 w polu', '…Group-ID'], tone: 'host' }, { code: 'trunk do AP', lines: ['musi mieć', 'VLAN 10'], tone: 'ok' }],
      note: 'Brak VLAN-u na trunku: jest Wi-Fi, a nie ma adresu IP.' }] },
    { plik: 'roaming', pytania: [38, 39, 40, 41, 57, 90, 97], svg: ['warstwy', {
      title: 'Co pomaga przy przejściu między AP?',
      alt: '802.11k daje listę punktów, v podpowiada przejście, r skraca logowanie, a tunel między kontrolerami zachowuje adres IP.',
      rows: [{ name: '802.11k', desc: 'lista sąsiednich punktów', tag: 'dokąd?', tone: 'net' }, { name: '802.11v', desc: 'sieć proponuje lepszy punkt', tag: 'przejdź', tone: 'host' }, { name: '802.11r', desc: 'klucze gotowe przed przejściem', tag: 'szybko', tone: 'ok' }, { name: 'Inna podsieć', desc: 'tunel do pierwszego kontrolera', tag: 'ten sam IP', tone: 'vio' }],
      note: 'Stary skaner nie łączy się z siecią? Sprawdź, czy nie przeszkadza mu 802.11r.' }] },
    { plik: 'obcy-ap', pytania: [45, 46, 47, 48, 86, 89], svg: ['warstwy', {
      title: 'Obcy punkt dostępowy: jak groźny?',
      alt: 'Obca nazwa i brak śladu w sieci to sąsiad, firmowa nazwa z obcym BSSID to evil twin, a MAC widoczny na przełączniku to rogue AP.',
      rows: [{ name: 'Sąsiad', desc: 'obca nazwa, brak na przełącznikach', tag: 'zignoruj', tone: 'ok' }, { name: 'Evil twin', desc: 'firmowa nazwa, nieznany BSSID', tag: 'alarm', tone: 'no' }, { name: 'Rogue AP', desc: 'jego MAC widać na porcie firmy', tag: 'znajdź port', tone: 'no' }, { name: 'Przejęty kontroler', desc: 'rządzi wszystkimi punktami', tag: 'najgorsze', tone: 'vio' }],
      note: 'Panel kontrolera tylko z sieci zarządzania i z logowaniem dwuetapowym.' }] },
    { plik: 'goscie', pytania: [42, 43, 59, 94], svg: ['przeplyw', {
      title: 'Droga gościa do Internetu',
      alt: 'Ruch gościa jest szyfrowany w radiu, oddzielony od innych gości i idzie tunelem do strefy DMZ, z pominięciem sieci firmy.',
      steps: [{ code: 'OWE', lines: ['szyfruje radio', 'bez hasła'], tone: 'net' }, { code: 'izolacja', lines: ['nie widzi', 'innych gości'], tone: 'host' }, { code: 'tunel', lines: ['omija sieć', 'firmy'], tone: 'vio' }, { code: 'DMZ', lines: ['tu wychodzi', 'do Internetu'], tone: 'ok' }],
      note: 'Kontroler w DMZ to guest anchor, czyli kotwica dla gości.' }] },
  ],
  '13': [
    { plik: 'decyzja', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 52, 66], svg: ['warstwy', {
      title: 'Sąsiad czy brama? Host 10.13.0.13/28',
      alt: 'Host porównuje adresy sieci swoją maską: cel w tej samej sieci dostaje pakiet wprost, inny przez bramę, a bez bramy jest błąd.',
      rows: [{ name: 'cel .14', desc: 'ta sama paczka .0–.15', tag: 'wprost', tone: 'ok' }, { name: 'cel .40, brama .1', desc: 'inna paczka, brama w mojej', tag: 'przez bramę', tone: 'net' }, { name: 'cel .40, brak bramy', desc: 'inna paczka i nie ma dokąd wysłać', tag: 'unreachable', tone: 'no' }, { name: 'cel .40, brama .17', desc: 'brama sama jest w innej paczce', tag: 'nie zadziała', tone: 'no' }],
      note: 'Liczy się maska nadawcy. Gotową odpowiedź da: ip route get.' }] },
    { plik: 'paczki', pytania: [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 43, 44, 45, 46, 47, 48, 49, 50], svg: ['warstwy', {
      title: 'Sieć i broadcast: znajdź swoją paczkę',
      alt: 'Rozmiar paczki to 256 minus liczba z maski; sieć to początek paczki, a broadcast to jej ostatni adres.',
      rows: [{ name: '/25 · po 128', desc: '.130 leży w .128–.255', tag: 'sieć .128', tone: 'net' }, { name: '/26 · po 64', desc: '.200 leży w .192–.255', tag: 'sieć .192', tone: 'net' }, { name: '/27 · po 32', desc: '.77 leży w .64–.95', tag: 'sieć .64', tone: 'host' }, { name: '/28 · po 16', desc: '.13 leży w .0–.15', tag: 'sieć .0', tone: 'host' }, { name: '/29 · po 8', desc: '.100 leży w .96–.103', tag: 'sieć .96', tone: 'vio' }, { name: '/30 · po 4', desc: '.3 leży w .0–.3', tag: 'sieć .0', tone: 'vio' }],
      note: 'Pierwszy adres to sieć, ostatni broadcast. Dla /17–/23 to samo na trzeciej liczbie.' }] },
    { plik: 'ping-mtu', pytania: [37, 38, 39, 40, 41, 42, 68, 69, 70, 71, 72, 73, 95], svg: ['warstwy', {
      title: 'Jaki -s podać w ping -M do?',
      alt: 'Od MTU odejmujesz 28 bajtów dla IPv4 lub 48 dla IPv6, więc dla MTU 1500 wychodzi 1472 albo 1452.',
      rows: [{ name: 'IPv4, MTU 1500', desc: '− 20 (IP) − 8 (ICMP)', tag: '1472', tone: 'ok' }, { name: 'IPv6, MTU 1500', desc: '− 40 (IP) − 8 (ICMP)', tag: '1452', tone: 'net' }, { name: 'IPv4, MTU 1420', desc: 'typowe w WireGuardzie: − 28', tag: '1392', tone: 'host' }, { name: 'IPv4, MTU 9000', desc: 'cała droga musi mieć 9000: − 28', tag: '8972', tone: 'vio' }],
      note: 'Dowód daje para testów: ta liczba przechodzi, a o 1 większa już nie.' }] },
    { plik: 'od-kabla', pytania: [51, 53, 74, 75, 76, 77, 78, 79, 98, 100], svg: ['przeplyw', {
      title: 'Sieć nie działa: od czego zacząć?',
      alt: 'Sprawdzaj po kolei łącze, adres i maskę, sąsiada i bramę, a na końcu trasę i usługę; zatrzymaj się na pierwszym błędzie.',
      steps: [{ code: 'ip -br link', lines: ['jest LOWER_UP?', 'nie: kabel'], tone: 'net' }, { code: 'ip -br addr', lines: ['169.254? DHCP', 'maska dobra?'], tone: 'host' }, { code: 'ip neigh', lines: ['brama FAILED?', 'może zły VLAN'], tone: 'vio' }, { code: 'route, curl', lines: ['trasa, MTU,', 'potem usługa'], tone: 'ok' }],
      note: 'Pierwszy zły krok to przyczyna. Jedna zmiana, test, notatka.' }] },
    { plik: 'duplikat', pytania: [54, 55, 56, 57, 58, 59, 97, 99], svg: ['przeplyw', {
      title: 'Dwa komputery z adresem 10.13.0.11',
      alt: 'arping dostaje odpowiedzi z dwóch adresów MAC, zmieniasz adres jednego komputera i odświeżasz pamięć ARP sąsiadów.',
      steps: [{ code: 'objaw', lines: ['raz działa,', 'raz nie'], tone: 'no' }, { code: 'arping .11', lines: ['odpowiadają', 'dwa różne MAC'], tone: 'host' }, { code: 'ns-b → .12', lines: ['najpierw spytaj:', 'arping -D'], tone: 'vio' }, { code: 'arping -U', lines: ['sąsiedzi poznają', 'nowy MAC'], tone: 'ok' }],
      note: 'Żeby nie wróciło: rezerwacje DHCP i spis adresów (IPAM).' }] },
    { plik: 'zla-maska', pytania: [60, 61, 62, 90, 92, 93, 96], svg: ['warstwy', {
      title: 'Zła maska: dwa przeciwne objawy',
      alt: 'Za wąska maska wysyła pakiety do sąsiadów przez router, a za szeroka każe szukać zdalnych hostów przez ARP.',
      rows: [{ name: 'Za wąska: /28', desc: 'do bramy .1 wprost', tag: 'działa', tone: 'ok' }, { name: 'Za wąska: /28', desc: 'do sąsiada .40 przez router', tag: 'Redirect', tone: 'host' }, { name: 'Powrót od .40', desc: 'idzie wprost: dwie różne drogi', tag: 'zapora odrzuca', tone: 'no' }, { name: 'Za szeroka: /16', desc: 'woła po ARP hosty za routerem', tag: 'cisza', tone: 'no' }],
      note: 'Test samej bramy niczego nie pokaże. Sprawdź cel z dalszej części sieci.' }] },
    { plik: 'komunikaty', pytania: [63, 64, 65, 67, 86, 87, 88, 89], svg: ['warstwy', {
      title: 'Co mówi komunikat błędu?',
      alt: 'Network unreachable to brak trasy, Host unreachable brak odpowiedzi ARP, refused brak usługi, a timeout pakiet zgubiony po drodze.',
      rows: [{ name: 'Network unreachable', desc: 'od razu: brak trasy (opcja DHCP 3)', tag: 'ip route get', tone: 'no' }, { name: 'Host unreachable', desc: 'po ok. 3 s: nikt nie odpowiada na ARP', tag: 'ip neigh', tone: 'host' }, { name: 'Connection refused', desc: 'host odpowiada, port nie słucha', tag: 'ss -ltnp', tone: 'net' }, { name: 'Timeout', desc: 'cisza: zapora lub brak drogi powrotnej', tag: 'tcpdump', tone: 'vio' }, { name: 'UnknownHost', desc: 'nazwa nie zamieniła się na adres', tag: 'resolvectl', tone: 'brak' }],
      note: 'Java: refused = ConnectException, timeout = SocketTimeoutException.' }] },
    { plik: 'lab', pytania: [80, 81, 82, 83, 84, 94], svg: ['przeplyw', {
      title: 'Osiem „komputerów” na jednym Linuksie',
      alt: 'Każdy namespace ma własną sieć, kabel veth łączy go z mostem, a skrypt check.sh sprawdza wynik.',
      steps: [{ code: 'ns-a … ns-e', lines: ['osobna sieć:', 'ip netns exec'], tone: 'net' }, { code: 'veth', lines: ['kabel z dwoma', 'końcami'], tone: 'host' }, { code: 'br-lab', lines: ['przełącznik:', 'bridge fdb show'], tone: 'vio' }, { code: 'check.sh', lines: ['PASS albo FAIL', 'także w CI'], tone: 'ok' }],
      note: 'Zmiana przez ip znika po restarcie. Trwałą wpisz w netplan lub DHCP.' }] },
  ],
};
