module.exports = {
  '01': [
    { plik: 'gwiazdki', pytania: [1, 2, 3, 79], svg: ['przeplyw', {
      title: 'Router 4 milczy, ale przekazuje pakiety',
      alt: 'Wiersz 4 to gwiazdki, lecz wiersz 5 i cel odpowiadają, więc pakiety przechodzą przez router 4.',
      steps: [{ code: 'wiersz 3', lines: ['odpowiada', '12 ms'], tone: 'ok' }, { code: 'wiersz 4', lines: ['* * *', 'nie odpowiada'], tone: 'host' },
        { code: 'wiersz 5', lines: ['odpowiada', '18 ms'], tone: 'ok' }, { code: 'cel', lines: ['odpowiada', '19 ms, straty 0%'], tone: 'ok' }],
      note: 'Czasy są przykładowe. Awaria routera 4 dałaby gwiazdki aż do końca.' }] },
    { plik: 'peering', pytania: [7, 8, 9, 71, 72, 73, 83], svg: ['warstwy', {
      title: 'Peering skraca drogę, ale nie wozi cudzego ruchu',
      alt: 'Peering skrócił w labie drogę z 5 do 3 kroków, ale partner nie przewiezie za darmo ruchu do kolejnego partnera.',
      rows: [{ name: 'Tranzyt', desc: 'Dom → A → X → Y → B → Sklep', tag: '5 kroków', tone: 'host' }, { name: 'Peering A–B', desc: 'Dom → A → B → Sklep', tag: '3 kroki', tone: 'ok' },
        { name: 'Peering A–B i B–C', desc: 'A → B → C: B musiałby wozić obcy ruch za darmo', tag: 'brak drogi', tone: 'no' }],
      note: 'Kroki to strzałki między sieciami, a nie liczba sieci ani routerów.' }] },
    { plik: 'wspoldzielenie', pytania: [10, 11, 12, 62, 63, 64, 87], svg: ['warstwy', {
      title: 'Łącze 1 Mb/s: ile osób naraz?',
      alt: 'Rezerwacja mieści zawsze 10 osób, a pakiety pozwalają obsłużyć 35 z szansą tłoku 0,042%; przy 60 osobach rośnie ona do 3,4%.',
      rows: [{ name: 'Rezerwacja, 10 osób', desc: '10 × 100 kb/s; miejsce zajęte także podczas ciszy', tag: 'tłok 0%', tone: 'net' },
        { name: 'Pakiety, 35 osób', desc: 'średnio nadaje 3,5 osoby; tłok raz na ok. 2400 chwil', tag: 'tłok 0,042%', tone: 'ok' },
        { name: 'Pakiety, 60 osób', desc: 'średnio nadaje 6 osób; tłok raz na ok. 29 chwil', tag: 'tłok 3,4%', tone: 'no' }],
      note: 'Tłok jest wtedy, gdy naraz nadaje więcej niż 10 osób. Każda nadaje przez 10% czasu.' }] },
    { plik: 'adres-w-logu', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Dlaczego aplikacja widzi 10.4.7.20?',
      alt: 'Proxy na brzegu widzi publiczny adres klienta, a aplikacja widzi tylko prywatny adres proxy, więc blokada musi działać na brzegu.',
      steps: [{ code: 'Klient', lines: ['adres publiczny', '203.0.113.7'], tone: 'net' }, { code: 'Proxy na brzegu', lines: ['widzi 203.0.113.7', 'tu ustaw blokadę'], tone: 'ok' }, { code: 'Aplikacja', lines: ['widzi 10.4.7.20,', 'czyli adres proxy'], tone: 'host' }],
      note: 'Blokada 10.4.7.20 w aplikacji odcięłaby wszystkich, którzy wchodzą przez proxy.' }] },
    { plik: 'zapas', pytania: [28, 29, 30, 31, 32, 33, 89, 90], svg: ['warstwy', {
      title: 'Czy firma ma łączność? Dwie różne awarie',
      alt: 'Dwóch operatorów w jednym wejściu chroni przed awarią operatora, ale nie przed przecięciem kabla; dopiero światłowód i LTE innego operatora chronią przed obiema awariami.',
      rows: [{ name: 'Jeden operator', desc: 'awaria operatora: stoi · przecięty kabel: stoi', tag: 'brak zapasu', tone: 'no' },
        { name: 'Dwóch, jeden kabel', desc: 'awaria operatora: działa · przecięty kabel: stoi', tag: 'pozorny zapas', tone: 'host' },
        { name: 'Światłowód i LTE', desc: 'awaria operatora: działa · przecięty kabel: działa', tag: 'zapas', tone: 'ok' }],
      note: 'LTE musi być od innego operatora. Dowodem jest dopiero próba z odłączonym łączem.' }] },
    { plik: 'kolejnosc', pytania: [46, 47, 48], svg: ['osCzasu', {
      title: 'Odpowiedź na żądanie 2 wraca pierwsza',
      alt: 'Serwer kończy łatwiejsze żądanie 2 wcześniej, więc klient musi dopasować odpowiedzi po identyfikatorze, a nie po kolejności.',
      actors: ['Klient', 'Serwer'], steps: [{ who: 0, text: 'żądanie id=1', tone: 'net' }, { who: 0, text: 'żądanie id=2', tone: 'vio' }, { who: 1, text: 'odp. id=2', tone: 'vio' }, { who: 1, text: 'odp. id=1', tone: 'net' }],
      note: 'Kolejność wysłania: 1, 2. Kolejność odpowiedzi: 2, 1. Łączy je tylko id.' }] },
    { plik: 'konflikt-vpn', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Dokąd laptop w domu wyśle pakiet do serwera w biurze?',
      alt: 'Gdy dom i biuro mają ten sam zakres, laptop szuka serwera u siebie w domu; przy różnych zakresach wysyła pakiet przez VPN.',
      rows: [{ name: 'Dom', desc: '192.168.1.0/24', tag: 'laptop', tone: 'net' }, { name: 'Biuro 192.168.1.0/24', desc: 'cel 192.168.1.20: „to moja sieć”, szuka w domu', tag: 'nie dotrze', tone: 'no' },
        { name: 'Biuro 10.37.20.0/24', desc: 'cel 10.37.20.20: „inna sieć”, wysyła przez VPN', tag: 'dotrze', tone: 'ok' }],
      note: 'VPN może być połączony poprawnie, a serwer i tak nieosiągalny.' }] },
    { plik: 'zakres-172', pytania: [75, 97, 98], svg: ['skala', {
      title: 'Które adresy 172.x są prywatne?',
      alt: 'Prywatny jest tylko środkowy zakres od 172.16.0.0 do 172.31.255.255; adresy 172.32.0.5 i 172.40.5.1 są już publiczne.',
      parts: [{ label: '172.0–172.15', sub: 'publiczne', tone: 'no' }, { label: '172.16–172.31', sub: 'prywatne: 172.16.0.0/12', tone: 'ok' }, { label: '172.32–172.255', sub: 'publiczne', tone: 'no' }],
      marks: [{ part: 1, at: 0.28, label: '172.20.5.1', tone: 'ok' }, { part: 2, at: 0.05, label: '172.32.0.5', tone: 'no' }, { part: 2, at: 0.55, label: '172.40.5.1', tone: 'no' }],
      note: 'Szerokość pól nie jest w skali. Sam początek „172.” niczego nie rozstrzyga.' }] },
  ],
  '02': [
    { plik: 'gdzie-awaria', pytania: [1, 2, 3, 93, 94], svg: ['przeplyw', {
      title: 'Ping bramy działa, Internet nie: gdzie szukać?',
      alt: 'Odpowiedź bramy potwierdza laptop, Wi-Fi lub kabel i bramę, więc usterki trzeba szukać dopiero za bramą.',
      steps: [{ code: 'Laptop', lines: ['karta i adres', 'DZIAŁA'], tone: 'ok' }, { code: 'Wi-Fi / switch', lines: ['sieć lokalna', 'DZIAŁA'], tone: 'ok' }, { code: 'Brama', lines: ['odpowiada na ping', 'DZIAŁA'], tone: 'ok' },
        { code: 'Operator', lines: ['łącze i trasa', 'SPRAWDŹ'], tone: 'host' }, { code: 'Internet', lines: ['adres, potem DNS', 'BRAK'], tone: 'no' }],
      note: 'Ostatni sprawny punkt to brama. Tego, co jest przed nią, nie wymieniaj.' }] },
    { plik: 'sasiad-czy-brama', pytania: [7, 8, 9, 67, 83, 84], svg: ['warstwy', {
      title: 'Laptop 192.168.1.23: wprost czy przez bramę?',
      alt: 'O tym, czy cel jest sąsiadem, decyduje maska: 192.168.2.40 jest obcy przy /24, ale jest sąsiadem przy /22; brama spoza sieci jest błędem.',
      rows: [{ name: 'maska /24', desc: 'cel 192.168.1.40; sąsiedzi: 192.168.1.1–254', tag: 'wprost', tone: 'ok' }, { name: 'maska /24', desc: 'cel 192.168.2.40 jest poza zakresem', tag: 'przez bramę', tone: 'net' },
        { name: 'maska /22', desc: 'cel 192.168.2.40; zakres 192.168.0.0–192.168.3.255', tag: 'wprost', tone: 'ok' }, { name: 'maska /24', desc: 'brama 192.168.2.1 jest poza siecią laptopa', tag: 'błąd', tone: 'no' }],
      note: 'Podobny adres to za mało. Rozstrzyga maska.' }] },
    { plik: 'nauka-switcha', pytania: [10, 11, 12, 69, 70, 71], svg: ['przeplyw', {
      title: 'Switch uczy się z adresu nadawcy',
      alt: 'Pierwsza ramka idzie na trzy porty, bo switch nie zna odbiorcy; po odpowiedzi drukarki kolejna ramka idzie już tylko na jeden port.',
      steps: [{ code: '1. Laptop pyta', lines: ['wchodzi portem 1', 'wychodzi: 2, 3, 4', 'zapis: laptop = 1'], tone: 'host' }, { code: '2. Drukarka odpowiada', lines: ['wchodzi portem 2', 'wychodzi: 1', 'zapis: drukarka = 2'], tone: 'ok' },
        { code: '3. Laptop drukuje', lines: ['wchodzi portem 1', 'wychodzi: 2', 'oba adresy znane'], tone: 'ok' }],
      note: 'Rozesłanie na wszystkie pozostałe porty zdarza się tylko przy nieznanym odbiorcy i przy ramce do wszystkich.' }] },
    { plik: 'mac-na-odcinku', pytania: [13, 14, 15, 72, 73, 85], svg: ['warstwy', {
      title: 'Jeden pakiet do sklepu, dwa odcinki',
      alt: 'Za routerem IP celu zostaje bez zmian, oba adresy MAC są nowe, a TTL spada z 64 na 63.',
      rows: [{ name: 'IP celu', desc: 'przed: 203.0.113.10 · za routerem: 203.0.113.10', tag: 'bez zmian', tone: 'ok' }, { name: 'MAC celu', desc: 'przed: domowy router · za routerem: router operatora', tag: 'nowy', tone: 'host' },
        { name: 'MAC nadawcy', desc: 'przed: laptop · za routerem: domowy router', tag: 'nowy', tone: 'host' }, { name: 'TTL', desc: 'przed: 64 · za routerem: 63', tag: 'o 1 mniej', tone: 'vio' }],
      note: 'IP mówi, dokąd w ogóle. MAC mówi, kto jest następny.' }] },
    { plik: 'loopback-kontenera', pytania: [16, 17, 18, 65, 89], svg: ['warstwy', {
      title: '127.0.0.1 oznacza „ja sam”, także w kontenerze',
      alt: 'Kontener pytający 127.0.0.1 trafia do siebie, a aplikacja słuchająca tylko na 127.0.0.1 nie przyjmie ruchu z mostu; pomagają nazwa usługi i nasłuch na 0.0.0.0.',
      rows: [{ name: 'Kontener → 127.0.0.1', desc: 'pyta sam siebie, a nie komputer z bazą', tag: 'nie działa', tone: 'no' }, { name: 'Kontener → baza', desc: 'nazwa usługi w tej samej sieci Dockera', tag: 'działa', tone: 'ok' },
        { name: 'Nasłuch 127.0.0.1', desc: 'ruch z komputera przychodzi na eth0 kontenera', tag: 'nie działa', tone: 'no' }, { name: 'Nasłuch 0.0.0.0', desc: 'wszystkie interfejsy kontenera, także eth0', tag: 'działa', tone: 'ok' }],
      note: 'Pytaj zawsze: czyj to loopback?' }] },
    { plik: 'publikacja-portu', pytania: [19, 20, 21, 76], svg: ['rozbior', {
      title: 'Kto wejdzie na opublikowany port?',
      alt: 'Pierwszy człon opcji -p to adres na komputerze: 127.0.0.1 ogranicza dostęp do tego komputera, a jego brak otwiera port na wszystkich interfejsach.',
      parts: [{ code: '127.0.0.1', name: 'adres na komputerze', desc: 'brak = wszystkie interfejsy', tone: 'ok' }, { code: ':5432', name: 'port na komputerze', desc: 'tu łączy się programista', tone: 'net' }, { code: ':5432', name: 'port w kontenerze', desc: 'tu słucha baza', tone: 'vio' }],
      note: '-p 5432:5432 zobaczy całe biuro. -p 127.0.0.1:5432:5432 tylko ten komputer.' }] },
    { plik: 'aws-droga', pytania: [22, 23, 24, 26, 91, 92], svg: ['przeplyw', {
      title: 'Serwer w AWS nie odpowiada: sprawdzaj w kolejności drogi',
      alt: 'Adres i trasa doprowadzają pakiet, security group decyduje o wpuszczeniu, a dopiero potem odpowiada proces; cisza wskazuje regułę, a szybka odmowa brak procesu.',
      steps: [{ code: 'Adres', lines: ['czy serwer ma', 'publiczny adres?'], tone: 'net' }, { code: 'Tablica tras', lines: ['dokąd wysłać', 'pakiet dalej?'], tone: 'net' }, { code: 'Security group', lines: ['czy wpuścić?', 'blokada: cisza'], tone: 'host' }, { code: 'Proces', lines: ['czy słucha?', 'brak: szybka odmowa'], tone: 'ok' }],
      note: 'Trasa nie otwiera portu, a otwarty port nie daje trasy.' }] },
    { plik: 'petla-ttl', pytania: [34, 35, 36, 74], svg: ['osCzasu', {
      title: 'Pętla między routerami A i B kończy się dzięki TTL',
      alt: 'Dwa routery odsyłają pakiet do siebie, TTL maleje przy każdym przejściu, a przy zerze router usuwa pakiet i wysyła Time Exceeded.',
      actors: ['Router A', 'Router B'], steps: [{ who: 0, text: 'TTL 4 → 3', tone: 'net' }, { who: 1, text: 'TTL 3 → 2', tone: 'net' }, { who: 0, text: 'TTL 2 → 1', tone: 'host' }, { who: 1, text: 'TTL 1 → 0: STOP', tone: 'no' }],
      note: 'Traceroute pokaże A, B, A, B. Większy TTL tylko wydłuży krążenie.' }] },
    { plik: 'drugi-router', pytania: [40, 41, 42, 95, 96], svg: ['warstwy', {
      title: 'Drugie pudełko w domu: router czy punkt dostępowy?',
      alt: 'Drugie pudełko jako router tworzy osobną sieć i ukrywa drukarkę, a jako punkt dostępowy zostawia wszystkich w jednej sieci.',
      rows: [{ name: 'Drukarka', desc: '192.168.1.40, sieć pierwszego pudełka', tag: 'gabinet', tone: 'net' }, { name: 'Tryb: router', desc: 'laptop 192.168.50.x, brama 192.168.50.1: inna sieć', tag: 'nie widzi', tone: 'no' }, { name: 'Tryb: punkt dost.', desc: 'laptop 192.168.1.x, brama 192.168.1.1: ta sama sieć', tag: 'widzi', tone: 'ok' }],
      note: 'Internet działa w obu trybach, dlatego sam test strony niczego nie wykryje.' }] },
  ],
  '03': [
    { plik: 'siatka-koszt', pytania: [7, 36, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55], svg: ['warstwy', {
      title: 'Siatka pełna: n(n − 1)/2 łączy, n − 1 portów na węzeł',
      alt: 'Liczba łączy w siatce pełnej rośnie kwadratowo: 10 dla 5 węzłów, 45 dla 10, 435 dla 30 i 4950 dla 100, a każdy węzeł potrzebuje n − 1 portów.',
      rows: [{ name: '5 węzłów', desc: '5 × 4 / 2 · każdy węzeł: 4 porty', tag: '10 łączy', tone: 'ok' }, { name: '10 węzłów', desc: '10 × 9 / 2 · każdy węzeł: 9 portów', tag: '45 łączy', tone: 'net' },
        { name: '30 węzłów', desc: '30 × 29 / 2 · każdy węzeł: 29 portów', tag: '435 łączy', tone: 'host' }, { name: '100 węzłów', desc: '100 × 99 / 2 · każdy węzeł: 99 portów', tag: '4950 łączy', tone: 'no' }],
      note: 'Dzielisz przez 2, bo kabel A–B i kabel B–A to ten sam kabel.' }] },
    { plik: 'liczenie-laczy', pytania: [56, 57, 58, 59, 71, 72, 73, 74, 75, 82, 83, 85], svg: ['warstwy', {
      title: 'Ile łączy? Najpierw sprawdź, co liczysz jako węzeł',
      alt: 'Gwiazda i hub-and-spoke mają tyle łączy, ile jest hostów lub oddziałów, pierścień tyle, ile węzłów, a drzewo o jedno mniej niż wszystkich węzłów.',
      rows: [{ name: 'Gwiazda', desc: '6 hostów i dodatkowo przełącznik', tag: '6 łączy', tone: 'net' }, { name: 'Hub-and-spoke', desc: '6 oddziałów i dodatkowo centrala', tag: '6 łączy', tone: 'net' },
        { name: 'Pierścień', desc: '6 węzłów, ostatni łączy się z pierwszym', tag: '6 łączy', tone: 'ok' }, { name: 'Drzewo', desc: '6 węzłów razem z przełącznikami: 6 − 1', tag: '5 łączy', tone: 'host' }, { name: 'Siatka pełna', desc: '6 węzłów: 6 × 5 / 2', tag: '15 łączy', tone: 'no' }],
      note: 'Pytanie o hosty nie liczy przełącznika. Pytanie o wszystkie węzły już go zawiera.' }] },
    { plik: 'spine-leaf', pytania: [11, 12, 17, 18, 60, 61, 62, 63, 64, 88, 98], svg: ['przeplyw', {
      title: 'Spine-leaf: zawsze trzy przełączniki między serwerami',
      alt: 'Ruch między serwerami na różnych leafach przechodzi przez leaf, jeden z równorzędnych spine i drugi leaf; awaria jednego z czterech spine zabiera tylko jedną czwartą przepustowości.',
      steps: [{ code: 'Serwer A', lines: ['wysyła dane'] }, { code: 'Leaf 1', lines: ['ma łącze do', 'każdego spine'], tone: 'net' }, { code: 'Spine 1–4', lines: ['jeden z czterech', 'awaria: −25%'], tone: 'host' }, { code: 'Leaf 7', lines: ['ma łącze do', 'każdego spine'], tone: 'net' }, { code: 'Serwer B', lines: ['odbiera dane'] }],
      note: 'Leafy nie łączą się ze sobą. Liczba łączy to liczba spine razy liczba leafów.' }] },
    { plik: 'nadsubskrypcja', pytania: [16, 65, 66, 67, 68, 69, 70], svg: ['rozbior', {
      title: 'Nadsubskrypcja: suma w dół podzielona przez sumę w górę',
      alt: '48 portów po 25 Gb/s do serwerów daje 1200 Gb/s, a 6 portów po 100 Gb/s do spine 600 Gb/s, więc nadsubskrypcja wynosi 2:1.',
      parts: [{ code: '48 × 25', name: 'w dół: 1200 Gb/s', desc: 'porty do serwerów', tone: 'net' }, { code: '6 × 100', name: 'w górę: 600 Gb/s', desc: 'porty do spine', tone: 'host' }, { code: '2 : 1', name: '1200 / 600', desc: 'przy pełnym ruchu: połowa', tone: 'vio' }],
      note: 'Nie porównuj samych liczb portów ani samych prędkości. Liczy się iloczyn.' }] },
    { plik: 'jedna-awaria', pytania: [3, 4, 5, 6, 30, 40, 84, 95], svg: ['warstwy', {
      title: 'Co odetnie jedna awaria?',
      alt: 'Przerwany kabel zatrzymuje całą magistralę, w gwieździe odcina jeden host, a dwukierunkowy pierścień go omija; w gwieździe groźna jest awaria przełącznika.',
      rows: [{ name: 'Magistrala', desc: 'przerwany wspólny kabel', tag: 'staje całość', tone: 'no' }, { name: 'Gwiazda', desc: 'przerwany kabel jednego hosta', tag: 'jeden host', tone: 'ok' }, { name: 'Gwiazda', desc: 'awaria centralnego przełącznika', tag: 'staje całość', tone: 'no' },
        { name: 'Pierścień dwukierunk.', desc: 'jedna przerwa: ruch idzie drugą stroną', tag: 'działa', tone: 'ok' }, { name: 'Pierścień jednokier.', desc: 'jedna przerwa: ruch nie zawróci', tag: 'traci część', tone: 'host' }],
      note: 'SPOF to element, którego jedna awaria zatrzymuje całą usługę lub segment.' }] },
    { plik: 'zasieg', pytania: [19, 21, 22, 23, 76, 77, 78, 79, 80], svg: ['przeplyw', {
      title: 'Sieci od najmniejszego do największego zasięgu',
      alt: 'PAN obejmuje kilka metrów, LAN budynek, CAN kilka budynków jednej organizacji, MAN miasto, a WAN kraje i kontynenty.',
      steps: [{ code: 'PAN', lines: ['kilka metrów', 'zegarek, słuchawki'], tone: 'net' }, { code: 'LAN / WLAN', lines: ['dom lub piętro', 'kabel / Wi-Fi'], tone: 'net' }, { code: 'CAN', lines: ['kilka budynków', 'uczelnia, fabryka'], tone: 'ok' }, { code: 'MAN', lines: ['miasto', 'sieć operatora'], tone: 'host' }, { code: 'WAN', lines: ['kraj i dalej', 'oddziały, Internet'], tone: 'vio' }],
      note: 'SAN nie jest na tej osi: to sieć do pamięci masowej, nazwana od przeznaczenia.' }] },
    { plik: 'promien-razenia', pytania: [25, 27, 34, 35, 94, 100], svg: ['warstwy', {
      title: 'Napastnik przejął proxy. Dokąd ma drogę?',
      alt: 'W płaskiej sieci przejęte proxy ma drogę do bazy i wszystkich usług, a po podziale na sieci widzi tylko aplikację.',
      rows: [{ name: 'Płaska sieć', desc: 'proxy → aplikacja, panel, Redis, baza', tag: 'wszystko', tone: 'no' }, { name: 'Sieci edge i data', desc: 'proxy → aplikacja; baza jest w innej sieci', tag: 'jedna usługa', tone: 'ok' }, { name: 'Sieć internal', desc: 'baza nie ma drogi do Internetu', tag: 'bez wyjścia', tone: 'ok' }],
      note: 'Promień rażenia to wszystko, do czego przejęty element ma drogę.' }] },
  ],
  '04': [
    { plik: 'protokoly', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 89], svg: ['warstwy', {
      title: 'Protokół i jego warstwa',
      alt: 'Protokoły usług są w warstwie 7, postać danych i TLS w 6, porty w 4, adresy IP w 3, a adresy MAC i VLAN w 2.',
      rows: [{ name: '7 aplikacji', desc: 'HTTP, DNS, DHCP, SSH, SMTP, IMAP, FTP, LDAP, SNMP, NTP', tag: 'usługa', tone: 'vio' }, { name: '6 prezentacji', desc: 'TLS, UTF-8, kompresja', tag: 'postać danych', tone: 'no' }, { name: '5 sesji', desc: 'usługa sesji NetBIOS', tag: 'dialog', tone: 'brak' },
        { name: '4 transportowa', desc: 'TCP, UDP', tag: 'port', tone: 'host' }, { name: '3 sieciowa', desc: 'IPv4, IPv6, ICMP, IPsec, OSPF', tag: 'adres IP', tone: 'net' }, { name: '2 łącza danych', desc: 'Ethernet, ARP, 802.1Q, PPP', tag: 'adres MAC', tone: 'ok' }],
      note: 'Protokół z własnym portem działa nad transportem, a nie w nim.' }] },
    { plik: 'pdu', pytania: [24, 25, 26, 27, 28, 81, 88, 90], svg: ['przeplyw', {
      title: 'Każda warstwa pakuje dane w swoją kopertę',
      alt: 'Dane aplikacji dostają nagłówek TCP i stają się segmentem, potem nagłówek IP i są pakietem, potem adresy MAC oraz FCS i są ramką, a na końcu bitami.',
      steps: [{ code: 'Dane', lines: ['warstwy 5–7', 'np. żądanie HTTP'], tone: 'vio' }, { code: 'Segment', lines: ['warstwa 4', '+ porty'], tone: 'host' }, { code: 'Pakiet', lines: ['warstwa 3', '+ adresy IP'], tone: 'net' }, { code: 'Ramka', lines: ['warstwa 2', '+ MAC i FCS'], tone: 'ok' }, { code: 'Bity', lines: ['warstwa 1', 'sygnał'] }],
      note: 'W UDP zamiast segmentu jest datagram. Router wymienia ramkę, a pakiet zostaje.' }] },
    { plik: 'urzadzenia', pytania: [29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 82, 86, 94, 99, 100], svg: ['warstwy', {
      title: 'Co urządzenie czyta, taka jest jego warstwa',
      alt: 'Hub nic nie czyta, przełącznik czyta adres MAC, router adres IP, load balancer L4 port, a reverse proxy i WAF treść HTTP.',
      rows: [{ name: 'Reverse proxy, WAF', desc: 'ścieżkę, nagłówki i treść HTTP po zakończeniu TLS', tag: 'warstwa 7', tone: 'vio' }, { name: 'Load balancer L4', desc: 'adres IP i port, ale nie ścieżkę', tag: 'warstwa 4', tone: 'host' }, { name: 'Router', desc: 'docelowy adres IP', tag: 'warstwa 3', tone: 'net' },
        { name: 'Przełącznik, most, AP', desc: 'docelowy adres MAC', tag: 'warstwa 2', tone: 'ok' }, { name: 'Hub, repeater', desc: 'nic: powtarza sygnał', tag: 'warstwa 1' }],
      note: 'Pytaj: jakiej informacji to urządzenie potrzebuje do decyzji?' }] },
    { plik: 'komunikaty', pytania: [42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 92, 98], svg: ['warstwy', {
      title: 'Komunikat mówi, gdzie połączenie się zatrzymało',
      alt: 'Brak sygnału to warstwa 1, brak odpowiedzi ARP to 2, brak trasy to 3, odmowa i zerwanie to 4, błąd certyfikatu to 6, a kod 503 to 7.',
      rows: [{ name: 'HTTP 503', desc: 'odpowiedź przyszła, więc niższe warstwy działają', tag: 'warstwa 7', tone: 'vio' }, { name: 'PKIX, expired', desc: 'port działa, zawiódł certyfikat lub szyfr', tag: 'warstwa 6', tone: 'no' }, { name: 'refused, reset', desc: 'przyszedł RST: host i trasa działają', tag: 'warstwa 4', tone: 'host' },
        { name: 'No route to host', desc: 'nie ma drogi do sieci lub hosta', tag: 'warstwa 3', tone: 'net' }, { name: 'ARP INCOMPLETE', desc: 'sąsiad nie podał swojego MAC', tag: 'warstwa 2', tone: 'ok' }, { name: 'NO-CARRIER, CRC', desc: 'brak sygnału lub uszkodzone medium', tag: 'warstwa 1' }],
      note: 'UnknownHostException to DNS: aplikacja nie zaczęła jeszcze łączyć się z serwerem.' }] },
    { plik: 'refused-timeout', pytania: [75, 76], svg: ['osCzasu', {
      title: '„Refused” to odpowiedź, „timeout” to cisza',
      alt: 'Przy odmowie serwer odsyła RST, więc host i trasa działają; przy przekroczeniu czasu na SYN nie przychodzi żadna odpowiedź.',
      actors: ['Klient', 'Serwer'], steps: [{ who: 0, text: 'SYN na port A', tone: 'net' }, { who: 1, text: 'RST: refused', tone: 'host' }, { who: 0, text: 'SYN na port B', tone: 'net' }, { who: 0, text: 'cisza: timeout', tone: 'no' }],
      note: 'Odmowa: sprawdź usługę na porcie. Cisza: sprawdź firewall i trasę.' }] },
    { plik: 'atak-obrona', pytania: [52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 83, 95], svg: ['warstwy', {
      title: 'Atak i obrona na tej samej osi warstw',
      alt: 'Każda warstwa ma własne ataki i własną obronę: od zamkniętej szafy w warstwie 1 po poprawny kod i WAF w warstwie 7.',
      rows: [{ name: '7: SQL injection, XSS', desc: 'obrona: poprawny kod, WAF, wykrywanie logowań', tag: 'treść', tone: 'vio' }, { name: '6: SSL stripping', desc: 'obrona: TLS i HSTS (sam HSTS to nagłówek z warstwy 7)', tag: 'szyfrowanie', tone: 'no' }, { name: '4: SYN flood, skan', desc: 'obrona: SYN cookies, firewall stanowy', tag: 'port', tone: 'host' },
        { name: '3: IP spoofing', desc: 'obrona: ACL, sprawdzanie adresu źródłowego', tag: 'adres IP', tone: 'net' }, { name: '2: ARP, MAC, VLAN', desc: 'obrona: Dynamic ARP Inspection, port security, 802.1X', tag: 'ramka', tone: 'ok' }, { name: '1: podpięcie kabla', desc: 'obrona: zamknięta szafa, wyłączone gniazda', tag: 'sygnał' }],
      note: 'Obrona w głąb: gdy jedna warstwa zawiedzie, zatrzymuje następna.' }] },
    { plik: 'narzedzia', pytania: [69, 70, 71, 72, 73, 74, 78], svg: ['przeplyw', {
      title: 'Diagnoza od dołu: jedno pytanie, jedno polecenie',
      alt: 'Od dołu sprawdzasz kolejno sygnał, sąsiada, trasę, port, TLS i aplikację; pierwszy krok, który zawiedzie, wskazuje warstwę.',
      steps: [{ code: 'ethtool', lines: ['warstwa 1', 'jest sygnał?'] }, { code: 'ip neigh', lines: ['warstwa 2', 'jest sąsiad?'], tone: 'ok' }, { code: 'ip route', lines: ['warstwa 3', 'jest trasa?'], tone: 'net' }, { code: 'nc -zv', lines: ['warstwa 4', 'port działa?'], tone: 'host' }, { code: 'openssl', lines: ['warstwa 6', 'działa TLS?'], tone: 'no' }, { code: 'curl -v', lines: ['warstwa 7', 'jest odpowiedź?'], tone: 'vio' }],
      note: 'Zatrzymaj się na pierwszym kroku, który nie działa.' }] },
  ],
  '05': [
    { plik: 'pozycje-bajtow', pytania: [6, 74, 75, 76, 77, 78, 79, 80, 81, 82], svg: ['warstwy', {
      title: 'Gdzie w ramce leży dane pole? Licz od zera',
      alt: 'Ethernet zajmuje bajty 0–13, IPv4 14–33, a TCP 34–53; do początku nagłówka dodajesz pozycję pola wewnątrz niego.',
      rows: [{ name: 'Ethernet: 0–13', desc: 'MAC celu 0 · MAC nadawcy 6 · EtherType 12', tag: '14 bajtów', tone: 'ok' }, { name: 'IPv4: 14–33', desc: 'TTL 22 · Protocol 23 · IP nadawcy 26 · IP celu 30', tag: '20 bajtów', tone: 'net' },
        { name: 'TCP: 34–53', desc: 'port źródłowy 34 · port docelowy 36 · flagi 47', tag: '20 bajtów', tone: 'host' }, { name: 'Dane: od 54', desc: 'GET /users/42 HTTP/1.1 …', tag: '79 bajtów', tone: 'vio' }],
      note: 'Przykład: TTL to pozycja 8 w IPv4, a IPv4 zaczyna się od 14, więc 14 + 8 = 22.' }] },
    { plik: 'mtu-mss', pytania: [7, 8, 9, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 67], svg: ['warstwy', {
      title: 'MSS = MTU − nagłówek IP − nagłówek TCP',
      alt: 'Przy MTU 1500 na dane zostaje 1460 bajtów w IPv4, 1440 w IPv6 i 1448 w IPv4 ze znacznikami czasu; mniejsze MTU tunelu zmniejsza MSS o tyle samo.',
      rows: [{ name: 'IPv4', desc: '1500 − 20 − 20', tag: 'MSS 1460', tone: 'net' }, { name: 'IPv4 + znaczniki czasu', desc: '1500 − 20 − 32', tag: 'MSS 1448', tone: 'net' }, { name: 'IPv6', desc: '1500 − 40 − 20', tag: 'MSS 1440', tone: 'vio' }, { name: 'IPv4 w tunelu', desc: '1420 − 20 − 20', tag: 'MSS 1380', tone: 'host' }],
      note: 'Nagłówka Ethernet (14 B) i FCS (4 B) nie odejmujesz: leżą poza MTU.' }] },
    { plik: 'na-kablu', pytania: [12, 51, 52, 53, 54, 55, 56, 70], svg: ['warstwy', {
      title: 'Ile miejsca zajmują dane na kablu?',
      alt: 'Stały koszt wynosi 78 bajtów na segment, więc 1460 bajtów danych daje wydajność 94,9%, a jeden bajt tylko 1,2%.',
      rows: [{ name: '1460 B danych', desc: 'ramka 1518 B + 20 B preambuły i przerwy = 1538 B', tag: '94,9%', tone: 'ok' }, { name: '100 B danych', desc: 'ramka 158 B + 20 B = 178 B', tag: '56,2%', tone: 'host' }, { name: '1 B danych', desc: 'ramka 59 B, dopełniona do 64 B, + 20 B = 84 B', tag: '1,2%', tone: 'no' }],
      note: 'Ramka to 14 + 20 + 20 + dane + 4, ale nie mniej niż 64 bajty.' }] },
    { plik: 'strumien', pytania: [20, 21, 22], svg: ['osCzasu', {
      title: 'Dwa zapisy, jeden odczyt: TCP nie zna granic wiadomości',
      alt: 'Nadawca wykonał dwa zapisy po 100 bajtów, a odbiorca dostał najpierw 130, a potem 70 bajtów, więc granice wiadomości musi wyznaczyć sam protokół aplikacji.',
      actors: ['Nadawca', 'Odbiorca'], steps: [{ who: 0, text: 'write 100 B', tone: 'net' }, { who: 0, text: 'write 100 B', tone: 'vio' }, { who: 1, text: 'read: 130 B', tone: 'no' }, { who: 1, text: 'read: 70 B', tone: 'no' }],
      note: 'Przykładowy podział. Pomaga długość na początku wiadomości, readFully i limit rozmiaru.' }] },
    { plik: 'co-zmienia', pytania: [16, 17, 18, 19, 28, 99, 100], svg: ['warstwy', {
      title: 'Co zmienia w pakiecie każdy element na drodze?',
      alt: 'Przełącznik nic nie zmienia, router wymienia adresy MAC i zmniejsza TTL, NAT podmienia adres i port nadawcy, a reverse proxy otwiera nowe połączenie.',
      rows: [{ name: 'Przełącznik', desc: 'nic: przekazuje tę samą ramkę', tag: 'bez zmian', tone: 'ok' }, { name: 'Router', desc: 'oba adresy MAC, TTL o 1 mniej, suma nagłówka IP', tag: 'nowa ramka', tone: 'net' }, { name: 'NAT', desc: 'dodatkowo adres IP i port nadawcy', tag: 'inny nadawca', tone: 'host' }, { name: 'Reverse proxy', desc: 'kończy połączenie i otwiera własne do aplikacji', tag: 'nowe TCP', tone: 'no' }],
      note: 'Dlatego ten sam klient ma różne adresy w różnych logach.' }] },
    { plik: 'flagi-tcp', pytania: [64, 65, 66], svg: ['rozbior', {
      title: 'Bajt flag TCP 0x18 = 0x10 + 0x08',
      alt: 'W bajcie 0x18 włączone są bity 0x10 i 0x08, czyli ACK i PSH; SYN i ACK dałyby 0x12.',
      parts: [{ code: '1', name: 'ACK', desc: '0x10: włączona', tone: 'ok' }, { code: '1', name: 'PSH', desc: '0x08: włączona', tone: 'ok' }, { code: '0', name: 'RST', desc: '0x04' }, { code: '0', name: 'SYN', desc: '0x02' }, { code: '0', name: 'FIN', desc: '0x01' }],
      note: 'SYN + ACK to 0x02 + 0x10 = 0x12. Sam SYN to 0x02.' }] },
    { plik: 'dwa-bajty', pytania: [57, 58, 59, 60, 61, 62, 98], svg: ['rozbior', {
      title: 'Bajty 1f 90 to port 8080',
      alt: 'Pierwszy bajt jest starszy: 1f to 31, razy 256 daje 7936, a po dodaniu 144 z bajtu 90 wychodzi 8080.',
      parts: [{ code: '1f', name: 'starszy bajt = 31', desc: '31 × 256 = 7936', tone: 'net' }, { code: '90', name: 'młodszy bajt = 144', desc: '144 × 1 = 144', tone: 'host' }, { code: '8080', name: 'suma', desc: '7936 + 144', tone: 'ok' }],
      note: 'Odwrócona kolejność dałaby 90 1f, czyli 36895.' }] },
    { plik: 'co-jest-w-srodku', pytania: [10, 11, 30, 31, 42, 43, 44, 45, 46, 47, 48, 49, 50, 71], svg: ['przeplyw', {
      title: 'Każdy nagłówek mówi, co jest w środku',
      alt: 'EtherType w ramce wskazuje IPv4, pole Protocol w IP wskazuje TCP, a port w TCP wskazuje aplikację.',
      steps: [{ code: 'Ramka', lines: ['EtherType', '0x0800 = IPv4', '0x86DD = IPv6', '0x0806 = ARP'], tone: 'ok' }, { code: 'Pakiet IP', lines: ['Protocol', '6 = TCP, 17 = UDP', '1 = ICMP, 50 = ESP', '89 = OSPF'], tone: 'net' }, { code: 'Segment TCP', lines: ['port docelowy', '8080 = aplikacja', '443 = HTTPS', '5432 = PostgreSQL'], tone: 'host' }, { code: 'Aplikacja', lines: ['czyta dane', 'z gniazda'], tone: 'vio' }],
      note: 'Trzy pola, trzy pytania: który protokół sieciowy, który transport, który program.' }] },
  ],
  '06': [
    { plik: 'fazy-curl', pytania: [17, 18, 66, 67, 68], svg: ['przeplyw', {
      title: 'curl -w podaje czas od startu: fazy dostaniesz przez odejmowanie',
      alt: 'Wartości curl -w rosną od startu, więc czas każdej fazy to różnica dwóch kolejnych; tutaj najdłużej, 32 ms, trwa czekanie na serwer.',
      steps: [{ code: 'dns 4', lines: ['od startu', 'DNS: 4 ms'], tone: 'net' }, { code: 'connect 6', lines: ['6 − 4', 'TCP: 2 ms'], tone: 'net' }, { code: 'tls 11', lines: ['11 − 6', 'TLS: 5 ms'], tone: 'net' }, { code: 'ttfb 43', lines: ['43 − 11', 'serwer: 32 ms'], tone: 'no' }, { code: 'total 46', lines: ['46 − 43', 'transfer: 3 ms'], tone: 'net' }],
      note: 'W czekaniu na serwer jest też jeden RTT. Dane z labu w tej lekcji, w milisekundach.' }] },
    { plik: 'skladowe', pytania: [3, 36, 37, 38, 39, 40, 41, 96, 97, 98, 99, 100], svg: ['warstwy', {
      title: 'Cztery składowe opóźnienia: od czego zależą?',
      alt: 'Szybsze łącze skraca tylko transmisję; propagacja zależy od odległości, kolejkowanie od ruchu, a przetwarzanie od pracy urządzenia.',
      rows: [{ name: 'Przetwarzanie', desc: 'praca routera: nagłówek i trasa', tag: 'mikrosekundy', tone: 'brak' }, { name: 'Kolejkowanie', desc: 'ruch na łączu: ile pakietów czeka przed Twoim', tag: '0 do setek ms', tone: 'no' }, { name: 'Transmisja', desc: 'rozmiar / szybkość łącza: 1500 B przy 100 Mb/s', tag: '0,12 ms', tone: 'host' }, { name: 'Propagacja', desc: 'odległość × 5 µs na km: 1000 km', tag: '5 ms', tone: 'net' }],
      note: 'Zapytaj, co się zmieniło: urządzenie, ruch, rozmiar czy odległość?' }] },
    { plik: 'odleglosc-rtt', pytania: [4, 24, 31, 32, 33, 34, 35], svg: ['warstwy', {
      title: 'Najmniejszy możliwy RTT: 1 ms na każde 100 km światłowodu',
      alt: 'Sygnał potrzebuje 5 mikrosekund na kilometr w jedną stronę, więc 200 km daje RTT 2 ms, 2000 km 20 ms, a 15 000 km 150 ms.',
      rows: [{ name: '200 km', desc: 'tam 1 ms, z powrotem 1 ms', tag: 'RTT 2 ms', tone: 'ok' }, { name: '2000 km', desc: 'tam 10 ms, z powrotem 10 ms', tag: 'RTT 20 ms', tone: 'net' }, { name: '6000 km', desc: 'tam 30 ms, z powrotem 30 ms', tag: 'RTT 60 ms', tone: 'host' }, { name: '15 000 km', desc: 'tam 75 ms, z powrotem 75 ms', tag: 'RTT 150 ms', tone: 'no' }],
      note: 'Tego nie skróci szersze łącze. Pomaga bliższy serwer i mniej rund.' }] },
    { plik: 'okno-czeka', pytania: [8, 9, 42, 43, 44, 45, 46, 47, 48, 49, 50, 86, 87, 88, 89, 90, 92], svg: ['osCzasu', {
      title: 'Za małe okno: nadawca czeka zamiast wysyłać',
      alt: 'Nadawca wysyła jedno okno i czeka cały RTT na potwierdzenie, więc przepływność nie przekroczy okna podzielonego przez RTT.',
      actors: ['Nadawca', 'Odbiorca'], steps: [{ who: 0, text: 'okno 64 KiB', tone: 'net' }, { who: 0, text: 'czeka', tone: 'no' }, { who: 1, text: 'potwierdza', tone: 'ok' }, { who: 0, text: 'okno 64 KiB', tone: 'net' }, { who: 0, text: 'czeka', tone: 'no' }],
      note: '64 KiB na każde 100 ms to 5,24 Mb/s. Żeby nie czekać, okno musi mieć rozmiar: przepustowość × RTT.' }] },
    { plik: 'srednia-mediana', pytania: [11, 12, 13, 74, 75, 76, 77, 93], svg: ['rozbior', {
      title: 'Pięć żądań: mediana 12 ms, średnia 49,2 ms',
      alt: 'Po ułożeniu czasów 10, 11, 12, 13 i 200 ms środkowy wynik to 12 ms, a jeden wolny wynik podnosi średnią do 49,2 ms, choć nikt tyle nie czekał.',
      parts: [{ code: '10', name: 'najszybsze', desc: 'pierwsze', tone: 'ok' }, { code: '11', name: 'szybkie', desc: 'drugie', tone: 'ok' }, { code: '12', name: 'mediana', desc: 'środek', tone: 'net' }, { code: '13', name: 'szybkie', desc: 'czwarte', tone: 'ok' }, { code: '200', name: 'długi ogon', desc: 'zawyża średnią', tone: 'no' }],
      note: 'Najpierw ułóż wyniki od najmniejszego. Dopiero potem szukaj mediany i percentyli.' }] },
    { plik: 'little', pytania: [14, 59, 60, 61, 62, 94], svg: ['rozbior', {
      title: 'Prawo Little’a: ile żądań trwa jednocześnie?',
      alt: '200 żądań na sekundę razy 0,25 sekundy daje średnio 50 żądań obsługiwanych jednocześnie.',
      parts: [{ code: '200/s', name: 'tempo', desc: 'ile przychodzi', tone: 'net' }, { code: '× 0,25 s', name: 'czas obsługi', desc: 'zawsze w sekundach', tone: 'host' }, { code: '= 50', name: 'jednocześnie', desc: 'tyle wątków lub połączeń', tone: 'vio' }],
      note: 'Gdy czas wzrośnie do 2 s, przy tym samym ruchu trwa ich naraz 400.' }] },
    { plik: 'jitter', pytania: [6, 27, 78, 79, 80, 81, 91], svg: ['rozbior', {
      title: 'Jitter dla RTT 20, 22, 20, 24, 20 ms',
      alt: 'Między pięcioma pomiarami są cztery różnice: 2, 2, 4 i 4 ms, więc jitter jako ich średnia wynosi 3 ms.',
      parts: [{ code: '2', name: '20 → 22', desc: 'w górę', tone: 'net' }, { code: '2', name: '22 → 20', desc: 'w dół', tone: 'net' }, { code: '4', name: '20 → 24', desc: 'w górę', tone: 'host' }, { code: '4', name: '24 → 20', desc: 'w dół', tone: 'host' }, { code: '3 ms', name: 'jitter', desc: '12 / 4', tone: 'vio' }],
      note: 'Znak nie ma znaczenia. Pięć pomiarów daje cztery różnice, więc dzielisz przez 4.' }] },
    { plik: 'bity-bajty', pytania: [22, 23, 63, 64, 65, 69, 70, 71, 72, 73], svg: ['przeplyw', {
      title: 'Plik w bajtach, łącze w bitach: najpierw jedna jednostka',
      alt: 'Plik 1 GB to 8000 megabitów, więc na łączu 100 Mb/s pobiera się 80 sekund, a nie 10.',
      steps: [{ code: '1 GB', lines: ['rozmiar pliku', '= 1000 MB'], tone: 'net' }, { code: '× 8', lines: ['bajt ma 8 bitów', '= 8000 Mb'], tone: 'host' }, { code: '/ 100 Mb/s', lines: ['szybkość łącza', '= 12,5 MB/s'], tone: 'net' }, { code: '80 s', lines: ['bez nagłówków', 'i czekania'], tone: 'ok' }],
      note: 'Pominięcie × 8 daje 10 s, czyli wynik 8 razy za mały.' }] },
    { plik: 'fan-out', pytania: [55, 56, 57, 58], svg: ['warstwy', {
      title: 'Im więcej wywołań, tym częściej trafiasz na wolne',
      alt: 'Gdy każde wywołanie jest wolne w 1% przypadków, przy 5 wywołaniach wolne jest 4,9% żądań, przy 50 już 39,5%, a przy 200 aż 86,6%.',
      rows: [{ name: '1 wywołanie', desc: '1 − 0,99', tag: '1%', tone: 'ok' }, { name: '5 wywołań', desc: '1 − 0,99 do potęgi 5', tag: '4,9%', tone: 'net' }, { name: '20 wywołań', desc: '1 − 0,99 do potęgi 20', tag: '18,2%', tone: 'net' }, { name: '50 wywołań', desc: '1 − 0,99 do potęgi 50', tag: '39,5%', tone: 'host' }, { name: '200 wywołań', desc: '1 − 0,99 do potęgi 200', tag: '86,6%', tone: 'no' }],
      note: 'Samo dodawanie po 1% zawyża wynik, a przy 200 wywołaniach dałoby 200%.' }] },
  ],
  '07': [
    { plik: 'dwa-filtry', pytania: [33, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77], svg: ['przeplyw', {
      title: 'Dwa filtry: jeden przed zapisem, drugi po zapisie',
      alt: 'Filtr BPF decyduje przed zapisem, więc pominięte pakiety przepadają, a filtr wyświetlania tylko ukrywa pakiety, które nadal są w pliku.',
      steps: [{ code: 'karta', lines: ['wszystkie pakiety'], tone: 'net' }, { code: 'filtr BPF', lines: ['tcp port 443', 'reszta przepada'], tone: 'no' }, { code: 'plik pcap', lines: ['tylko to,', 'co przeszło'], tone: 'host' }, { code: 'filtr widoku', lines: ['tcp.port == 443', 'reszta ukryta'], tone: 'ok' }],
      note: 'Nie znasz przyczyny? Zapisz szerzej, a zawężaj dopiero w Wiresharku.' }] },
    { plik: 'bpf-wireshark', pytania: [1, 2, 3, 4, 5, 6, 7, 8], svg: ['warstwy', {
      title: 'Ten sam warunek w dwóch językach',
      alt: 'Filtry BPF po lewej mają odpowiedniki w Wiresharku: host to ip.addr, src host to ip.src, a dst port to dstport.',
      rows: [{ name: 'host 10.0.0.5', desc: 'ip.addr == 10.0.0.5', tag: 'oba kierunki', tone: 'net' }, { name: 'src host 10.0.0.5', desc: 'ip.src == 10.0.0.5', tag: 'tylko nadawca', tone: 'host' }, { name: 'net 192.168.1.0/24', desc: 'ip.addr == 192.168.1.0/24', tag: 'cała podsieć', tone: 'net' }, { name: 'tcp port 443', desc: 'tcp.port == 443', tag: 'oba kierunki', tone: 'net' }, { name: 'dst port 8080', desc: 'tcp.dstport == 8080 || udp.dstport == 8080', tag: 'tylko cel', tone: 'host' }],
      note: 'Po lewej tcpdump, po prawej Wireshark. Bez src i dst liczą się oba kierunki.' }] },
    { plik: 'opcje-tcpdump', pytania: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 36], svg: ['rozbior', {
      title: 'Jedno polecenie tcpdump, część po części',
      alt: 'Opcja -i wybiera interfejs, -nn wyłącza nazwy, -c ogranicza liczbę pakietów, -s liczbę bajtów z pakietu, a -w zapisuje plik.',
      parts: [{ code: '-i eth0', name: 'skąd', desc: 'interfejs', tone: 'net' }, { code: '-nn', name: 'bez nazw', desc: 'same liczby', tone: 'ok' }, { code: '-c 50', name: 'ile pakietów', desc: 'potem koniec', tone: 'host' }, { code: '-s 128', name: 'ile bajtów', desc: 'z każdego pakietu', tone: 'host' }, { code: '-w a.pcap', name: 'dokąd', desc: 'zapis do pliku', tone: 'vio' }],
      note: 'Odczyt: -r. Lista interfejsów: -D. Tekst: -A. Adresy MAC: -e. Nowy plik co N sekund: -G.' }] },
    { plik: 'gdzie-sluchac', pytania: [27, 28, 29, 30, 31, 32, 38, 44], svg: ['warstwy', {
      title: 'Gdzie stanąć, żeby zobaczyć ten ruch?',
      alt: 'Każdy ruch widać w innym miejscu: lokalny na lo, między kontenerami na bridge, po NAT na karcie hosta, a wielu serwerów na porcie SPAN.',
      rows: [{ name: 'lo', desc: 'aplikacja i baza na 127.0.0.1', tag: 'jeden host', tone: 'ok' }, { name: 'bridge Dockera', desc: 'rozmowa dwóch kontenerów', tag: 'adresy 172.x', tone: 'net' }, { name: 'karta hosta', desc: 'ruch kontenera na zewnątrz', tag: 'już po NAT', tone: 'host' }, { name: 'obie strony proxy', desc: 'kto pierwszy zerwał połączenie', tag: 'dwa zapisy', tone: 'vio' }, { name: 'SPAN lub TAP', desc: 'ruch wielu serwerów dla sensora', tag: 'kopia ruchu', tone: 'net' }],
      note: 'Pusty zapis często znaczy: zły interfejs, a nie brak ruchu.' }] },
    { plik: 'flagi', pytania: [23, 52, 53, 60, 61, 62, 63, 86], svg: ['osCzasu', {
      title: 'Litery tcpdump w jednym połączeniu',
      alt: 'Połączenie zaczyna się od [S], serwer odpowiada [S.], klient potwierdza [.], wysyła dane z [P.], a kończy przez [F.].',
      actors: ['Klient', 'Serwer :80'], steps: [{ who: 0, text: '[S] SYN', tone: 'net' }, { who: 1, text: '[S.]', tone: 'ok' }, { who: 0, text: '[.] ACK', tone: 'net' }, { who: 0, text: '[P.] GET', tone: 'host' }, { who: 1, text: '[P.] 200', tone: 'host' }, { who: 0, text: '[F.] FIN', tone: 'vio' }],
      note: 'Kropka to ACK. Zamknięty port odpowiedziałby na [S] resetem: [R.].' }] },
    { plik: 'co-widac-w-tls', pytania: [22, 40, 41, 82, 93, 98], svg: ['warstwy', {
      title: 'HTTPS z TLS 1.3 bez kluczy: co widać?',
      alt: 'Bez kluczy sesji widać adresy, porty i nazwę serwera w ClientHello, ale certyfikat, nagłówki HTTP i treść są zaszyfrowane.',
      rows: [{ name: 'IP, porty, rozmiary', desc: 'potrzebne do dostarczenia pakietu', tag: 'widać', tone: 'ok' }, { name: 'ClientHello', desc: 'nazwa serwera (SNI), jeśli nie ma ECH', tag: 'widać', tone: 'ok' }, { name: 'Certyfikat', desc: 'w TLS 1.2 był jeszcze jawny', tag: 'zaszyfrowany', tone: 'no' }, { name: 'HTTP', desc: 'ścieżka, ciasteczka, treść', tag: 'zaszyfrowane', tone: 'no' }],
      note: 'Plik z SSLKEYLOGFILE odsłania wszystko, więc używaj go tylko w labie.' }] },
    { plik: 'ktory-widok', pytania: [39, 50, 51, 88, 89, 90, 91, 92], svg: ['warstwy', {
      title: 'Najpierw pytanie, potem widok Wiresharka',
      alt: 'Protocol Hierarchy pokazuje protokoły, Conversations pary hostów, IO Graphs zmiany w czasie, Expert Information problemy, a Follow TCP Stream treść rozmowy.',
      rows: [{ name: 'Protocol Hierarchy', desc: 'Co w ogóle jest w tym pliku?', tag: 'protokoły', tone: 'net' }, { name: 'Conversations', desc: 'Kto z kim wymienił najwięcej danych?', tag: 'pary hostów', tone: 'net' }, { name: 'IO Graphs', desc: 'Kiedy ruch wzrósł albo spadł?', tag: 'wykres', tone: 'host' }, { name: 'Expert Information', desc: 'Gdzie są retransmisje i resety?', tag: 'problemy', tone: 'no' }, { name: 'Follow TCP Stream', desc: 'Co powiedziały sobie obie strony?', tag: 'treść', tone: 'ok' }],
      note: 'Dobra kolejność dla nieznanego pliku: od góry do dołu.' }] },
    { plik: 'suma-offload', pytania: [48], svg: ['przeplyw', {
      title: 'Dlaczego suma kontrolna wygląda na błędną?',
      alt: 'Wireshark kopiuje pakiet, zanim karta sieciowa wpisze sumę kontrolną, dlatego na nadawcy widać błędną sumę, a w sieci jest już poprawna.',
      steps: [{ code: 'system', lines: ['tworzy pakiet', 'suma niegotowa'], tone: 'net' }, { code: 'Wireshark', lines: ['kopiuje teraz', 'i widzi błąd'], tone: 'no' }, { code: 'karta', lines: ['liczy sumę', 'i wpisuje ją'], tone: 'host' }, { code: 'kabel', lines: ['suma jest', 'poprawna'], tone: 'ok' }],
      note: 'Masz wątpliwość? Sprawdź ten sam pakiet u odbiorcy.' }] },
  ],
  '08': [
    { plik: 'dwa-polaczenia', pytania: [19, 23, 27, 40, 50, 56, 86, 87, 90], svg: ['przeplyw', {
      title: 'Router przekazuje pakiet, proxy zaczyna nowe połączenie',
      alt: 'Połączenie 1 biegnie od laptopa przez router do proxy, a połączenie 2, z nowymi adresami i portami, od proxy do aplikacji.',
      steps: [{ code: 'laptop', lines: ['10.10.1.10', 'port 45678'], tone: 'net' }, { code: 'router', lines: ['zmienia nadawcę', 'to samo TCP'], tone: 'host' }, { code: 'proxy', lines: ['koniec TCP nr 1', 'początek TCP nr 2'], tone: 'vio' }, { code: 'aplikacja', lines: ['10.30.0.20', 'port 8080'], tone: 'ok' }],
      note: 'Dlatego 45678 widać w P1 i P2, a w P3 jest już inny port: 38210.' }] },
    { plik: 'mac', pytania: [1, 2, 8, 9, 15, 16, 28, 83, 91], svg: ['warstwy', {
      title: 'Żądanie: na każdym odcinku inna ramka',
      alt: 'W P1 ramka idzie od laptopa do routera, w P2 od routera do proxy, a w P3 od proxy do aplikacji, więc adresy MAC są za każdym razem inne.',
      rows: [{ name: 'P1: laptop → router', desc: '…0a:0a:01:0a → …0a:0a:01:01', tag: 'sieć lan', tone: 'net' }, { name: 'P2: router → proxy', desc: '…0a:14:00:02 → …0a:14:00:0a', tag: 'sieć wan', tone: 'host' }, { name: 'P3: proxy → aplikacja', desc: '…0a:1e:00:0a → …0a:1e:00:14', tag: 'sieć app', tone: 'ok' }],
      note: 'W labie MAC zawiera adres IP: 0a:14:00:02 szesnastkowo to 10.20.0.2.' }] },
    { plik: 'mac-odpowiedz', pytania: [58, 59, 65, 66, 72, 73], svg: ['warstwy', {
      title: 'Odpowiedź: te same odcinki w drugą stronę',
      alt: 'Odpowiedź idzie od aplikacji do proxy, potem od proxy do routera i od routera do laptopa, a w każdej sieci adresy MAC są zamienione względem żądania.',
      rows: [{ name: 'P3: aplikacja → proxy', desc: '…0a:1e:00:14 → …0a:1e:00:0a', tag: 'sieć app', tone: 'ok' }, { name: 'P2: proxy → router', desc: '…0a:14:00:0a → …0a:14:00:02', tag: 'sieć wan', tone: 'host' }, { name: 'P1: router → laptop', desc: '…0a:0a:01:01 → …0a:0a:01:0a', tag: 'sieć lan', tone: 'net' }],
      note: 'Zapytaj: kto w tej sieci wysyła i do kogo? Reszta wynika sama.' }] },
    { plik: 'adresy-zadania', pytania: [3, 4, 5, 6, 10, 11, 12, 13, 17, 18, 20, 22, 48, 84], svg: ['warstwy', {
      title: 'Żądanie: adresy IP i porty w trzech punktach',
      alt: 'Między P1 a P2 zmienia się tylko adres nadawcy, a w P3 wszystkie adresy i porty są nowe, bo to inne połączenie.',
      rows: [{ name: 'P1: przed NAT', desc: '10.10.1.10:45678 → 10.20.0.10:80', tag: 'laptop', tone: 'net' }, { name: 'P2: po NAT', desc: '10.20.0.2:45678 → 10.20.0.10:80', tag: 'inny nadawca', tone: 'host' }, { name: 'P3: za proxy', desc: '10.30.0.10:38210 → 10.30.0.20:8080', tag: 'wszystko nowe', tone: 'ok' }],
      note: 'NAT zmienia jedno pole. Proxy zmienia cztery, bo otwiera własne połączenie.' }] },
    { plik: 'adresy-odpowiedzi', pytania: [60, 61, 62, 63, 67, 68, 69, 70, 74, 75, 76, 77, 88], svg: ['warstwy', {
      title: 'Odpowiedź: nadawca i odbiorca zamienieni',
      alt: 'Aplikacja odpowiada proxy, proxy odpowiada na adres 10.20.0.2, a router przywraca adres laptopa 10.10.1.10.',
      rows: [{ name: 'P3: od aplikacji', desc: '10.30.0.20:8080 → 10.30.0.10:38210', tag: 'do proxy', tone: 'ok' }, { name: 'P2: od proxy', desc: '10.20.0.10:80 → 10.20.0.2:45678', tag: 'do routera', tone: 'host' }, { name: 'P1: za routerem', desc: '10.20.0.10:80 → 10.10.1.10:45678', tag: 'do laptopa', tone: 'net' }],
      note: 'Między P2 a P1 router odczytał z conntrack, kto czeka na odpowiedź.' }] },
    { plik: 'ttl', pytania: [7, 14, 21, 64, 71, 78, 79, 80, 81, 82, 85], svg: ['warstwy', {
      title: 'TTL: kto wysłał pakiet i czy minął już router?',
      alt: 'Żądanie ma TTL 64 w P1 i 63 w P2, odpowiedź odwrotnie, a w P3 obie strony mają 64, bo nie ma tam routera.',
      rows: [{ name: 'Żądanie, P1 → P2', desc: 'P1: 64, router odejmuje 1, P2: 63', tag: '64 → 63', tone: 'net' }, { name: 'Odpowiedź, P2 → P1', desc: 'P2: 64, router odejmuje 1, P1: 63', tag: '64 → 63', tone: 'host' }, { name: 'P3, oba kierunki', desc: 'nowe pakiety, brak routera po drodze', tag: '64', tone: 'ok' }],
      note: 'Najpierw znajdź nadawcę pakietu. Od niego licz routery.' }] },
    { plik: 'kto-co-widzi', pytania: [24, 25, 26, 47, 89, 93, 94, 95, 96, 97, 98], svg: ['warstwy', {
      title: 'Kogo każdy z nich uważa za klienta?',
      alt: 'Tylko router zna adres laptopa; proxy widzi adres routera, a aplikacja widzi adres proxy i dopiero z nagłówka poznaje adres routera.',
      rows: [{ name: 'Router', desc: '10.10.1.10 i 10.20.0.2, zapisane w conntrack', tag: 'zna laptop', tone: 'ok' }, { name: 'Proxy', desc: '10.20.0.2, bo NAT już zmienił adres', tag: 'zna router', tone: 'host' }, { name: 'Aplikacja: pakiet', desc: '10.30.0.10, czyli getRemoteAddr()', tag: 'zna proxy', tone: 'no' }, { name: 'Aplikacja: nagłówek', desc: 'X-Forwarded-For: 10.20.0.2', tag: 'zna router', tone: 'host' }],
      note: 'Do laptopa prowadzi tylko zapis z routera.' }] },
    { plik: 'lancuch-dowodow', pytania: [31, 39, 45, 52], svg: ['przeplyw', {
      title: 'Od alertu w aplikacji do konkretnego laptopa',
      alt: 'Log aplikacji prowadzi przez identyfikator żądania do logu proxy, stamtąd adres i port do logu NAT, a adres prywatny do logu DHCP z nazwą laptopa.',
      steps: [{ code: 'aplikacja', lines: ['X-Request-ID', 'boss-001'], tone: 'ok' }, { code: 'proxy', lines: ['10.20.0.2', 'port 45678'], tone: 'vio' }, { code: 'NAT', lines: ['port 45678', 'to 10.10.1.10'], tone: 'host' }, { code: 'DHCP', lines: ['kto miał wtedy', '10.10.1.10?'], tone: 'net' }],
      note: 'Brak jednego logu albo zły zegar przerywa cały łańcuch.' }] },
    { plik: 'falszywy-xff', pytania: [32, 33, 54], svg: ['przeplyw', {
      title: 'Nagłówek X-Forwarded-For może napisać każdy',
      alt: 'Klient wpisuje w nagłówku fałszywy adres 10.0.0.1; własne proxy musi go usunąć i wpisać adres, który samo widzi.',
      steps: [{ code: 'obcy klient', lines: ['XFF: 10.0.0.1', 'zmyślony adres'], tone: 'no' }, { code: 'własne proxy', lines: ['usuwa ten wpis', 'dodaje prawdziwy'], tone: 'ok' }, { code: 'aplikacja', lines: ['ufa wpisowi', 'tylko od proxy'], tone: 'net' }],
      note: 'Gdy proxy przepuści fałszywy wpis, aplikacja może uznać obcego za swojego.' }] },
  ],
};
