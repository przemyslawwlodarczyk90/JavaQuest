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
};
