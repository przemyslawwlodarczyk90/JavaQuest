module.exports = {
  '01': [
    { plik: 'most', pytania: [1, 2, 3, 64, 82], svg: ['przeplyw', {
      title: 'Jak serwer WWW trafił do bazy?',
      alt: 'Strefy są, a droga też.',
      steps: [{ code: 'edge', lines: ['strefa', 'brzegowa'], tone: 'no' }, { code: 'mgmt', lines: ['wspólny', 'korytarz'], tone: 'no' }, { code: 'db:5432', lines: ['bez udziału', 'aplikacji'], tone: 'no' }, { code: 'naprawa', lines: ['osobna sieć', 'na serwer'], tone: 'ok' }],
      note: 'Na diagramie stref tego korytarza nie widać.' }] },
    { plik: 'wyniki', pytania: [62, 63, 65, 81], svg: ['warstwy', {
      title: 'Ile zbędnych ścieżek zostało?',
      alt: 'Potrzebnych jest zawsze 7.',
      rows: [{ name: 'płaska sieć', desc: '35 otwartych', tag: '28', tone: 'no' }, { name: 'strefy i wspólne mgmt', desc: '24 otwarte', tag: '17', tone: 'no' }, { name: 'osobne sieci mgmt', desc: '20 otwartych', tag: '13', tone: 'host' }, { name: 'usługi na adresie', desc: '7 otwartych', tag: '0', tone: 'ok' }],
      note: 'Najwięcej dała zmiana adresu nasłuchu.' }] },
    { plik: 'nasluch', pytania: [4, 5, 6, 79], svg: ['warstwy', {
      title: 'Skąd widać SSH?',
      alt: 'Serwer brzegowy ma dwa adresy.',
      rows: [{ name: '0.0.0.0:22', desc: 'słucha na obu adresach', tag: 'też z internetu', tone: 'no' }, { name: '10.231.4.11:22', desc: 'słucha od strony zarządzania', tag: 'tylko jump', tone: 'ok' }],
      note: 'Sprawdź ss na hoście i skan z zewnątrz.' }] },
    { plik: 'regula', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Co zrobić z regułą bez właściciela?',
      alt: 'Ma 6 lat i komentarz „test”.',
      steps: [{ code: 'licznik', lines: ['kto używał', 'przez 90 dni?'], tone: 'net' }, { code: 'log', lines: ['zapisuj,', 'nie blokuj'], tone: 'host' }, { code: 'usuń', lines: ['gdy nikt', 'nie woła'], tone: 'ok' }, { code: 'reszta', lines: ['dostaje', 'właściciela'], tone: 'ok' }],
      note: 'Za rok ktoś będzie wiedział, po co jest.' }] },
    { plik: 'kopie', pytania: [10, 11, 12, 75], svg: ['warstwy', {
      title: 'Kto trzyma klucz do kopii?',
      alt: 'Ransomware na serwerze.',
      rows: [{ name: 'serwer wysyła kopię', desc: 'ma prawo zapisu', tag: 'kopia ginie', tone: 'no' }, { name: 'kopia sama pobiera', desc: 'serwer nie ma do niej drogi', tag: 'kopia zostaje', tone: 'ok' }],
      note: 'I odtwórz ją raz na próbę.' }] },
    { plik: 'jump', pytania: [13, 14, 15, 46, 47, 48, 66], svg: ['warstwy', {
      title: 'Którędy wchodzi administrator?',
      alt: 'Do bazy, portem 22.',
      rows: [{ name: 'z laptopa', desc: 'nikt nie sprawdza i nie nagrywa', tag: 'odrzuć', tone: 'no' }, { name: 'przez jump, z kluczem', desc: 'klucze 12 osób na dysku', tag: 'ryzyko', tone: 'host' }, { name: 'przez ProxyJump', desc: 'klucz zostaje na laptopie', tag: 'dobrze', tone: 'ok' }],
      note: 'Ominąć jump ma być niemożliwe, a nie zabronione.' }] },
    { plik: 'oob', pytania: [16, 17, 18, 67], svg: ['warstwy', {
      title: 'Którędy do zepsutej zapory?',
      alt: 'Zapora nie działa.',
      rows: [{ name: 'przez nią samą', desc: 'droga właśnie padła', tag: 'nie wejdziesz', tone: 'no' }, { name: 'osobna droga (OOB)', desc: 'inny kabel albo modem', tag: 'wejdziesz', tone: 'ok' }],
      note: 'Sprawdź ją w ćwiczeniu, zanim będzie potrzebna.' }] },
    { plik: 'granica', pytania: [19, 20, 21, 68, 69, 95, 96], svg: ['warstwy', {
      title: 'Co zatrzyma pakiet?',
      alt: 'Granica czy tylko nazwa?',
      rows: [{ name: 'VLAN bez ACL', desc: 'router przepuści', tag: 'nie', tone: 'no' }, { name: 'namespace', desc: 'porządkuje nazwy', tag: 'nie', tone: 'no' }, { name: 'NAT', desc: 'wypuszcza każdego', tag: 'nie', tone: 'no' }, { name: 'NetworkPolicy i CNI', desc: 'odrzuca spoza listy', tag: 'tak', tone: 'ok' }, { name: 'zapora między strefami', desc: 'odrzuca spoza listy', tag: 'tak', tone: 'ok' }],
      note: 'Granica jest tam, gdzie ktoś odmawia.' }] },
    { plik: 'router', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Kiedy kontener staje się routerem?',
      alt: 'Dwie sieci i ip_forward=1.',
      steps: [{ code: 'źródło', lines: ['ma trasę', 'przez niego'], tone: 'no' }, { code: 'kontener', lines: ['ip_forward', '= 1'], tone: 'no' }, { code: 'cel', lines: ['w drugiej', 'sieci'], tone: 'no' }, { code: 'naprawa', lines: ['ip_forward', '= 0'], tone: 'ok' }],
      note: 'Same dwie karty jeszcze nic nie przekazują.' }] },
    { plik: 'vlan', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Dlaczego ping przechodzi?',
      alt: 'Dwa VLAN-y i przełącznik L3.',
      steps: [{ code: 'VLAN 10', lines: ['wysyła', 'do bramy'], tone: 'net' }, { code: 'SVI', lines: ['router łączy', 'oba VLAN-y'], tone: 'no' }, { code: 'VLAN 20', lines: ['dostaje', 'pakiet'], tone: 'no' }, { code: 'ACL', lines: ['tu postaw', 'kontrolę'], tone: 'ok' }],
      note: 'VLAN rozdziela, a router łączy.' }] },
    { plik: 'monitoring', pytania: [28, 29, 30, 78, 84], svg: ['warstwy', {
      title: 'Kto do kogo dzwoni?',
      alt: 'Monitoring 300 serwerów.',
      rows: [{ name: 'wchodzi po SSH', desc: 'klucze do wszystkich', tag: 'most', tone: 'no' }, { name: 'czyta port metryk', desc: 'jeden port, bez powłoki', tag: 'mniej', tone: 'host' }, { name: 'serwery same wysyłają', desc: 'monitoring nigdzie nie wchodzi', tag: 'bez kluczy', tone: 'ok' }],
      note: 'Kto przejmie monitoring, ma to, co on.' }] },
    { plik: 'cykl', pytania: [31, 32, 33, 74], svg: ['przeplyw', {
      title: 'Czemu raport przestał działać?',
      alt: 'Rusza raz w miesiącu.',
      steps: [{ code: 'obserwacja', lines: ['dwa', 'tygodnie'], tone: 'host' }, { code: 'blokada', lines: ['raportu nie', 'było na liście'], tone: 'no' }, { code: '1. dnia', lines: ['raport', 'stoi'], tone: 'no' }, { code: 'naprawa', lines: ['wpis i', 'właściciel'], tone: 'ok' }],
      note: 'Obserwuj przez cały miesiąc.' }] },
    { plik: 'ipv6', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Ile wejść ma serwer?',
      alt: 'Reguły tylko dla IPv4.',
      rows: [{ name: 'IPv4', desc: 'zapora pilnuje', tag: 'zamknięte', tone: 'ok' }, { name: 'IPv6', desc: 'nikt nie pilnuje', tag: 'baza widoczna', tone: 'no' }, { name: 'tabela inet', desc: 'obejmuje oba', tag: 'zamknięte', tone: 'ok' }],
      note: 'Skanuj dwa razy.' }] },
    { plik: 'drukarka', pytania: [37, 38, 39, 99], svg: ['warstwy', {
      title: 'Z kim rozmawia to urządzenie?',
      alt: 'Potrzebuje niewiele.',
      rows: [{ name: 'goście', desc: 'tylko internet', tag: 'zacznij tu', tone: 'ok' }, { name: 'drukarka', desc: 'tylko serwer wydruku', tag: 'VLAN IoT', tone: 'ok' }, { name: 'kamera', desc: 'tylko rejestrator', tag: 'VLAN IoT', tone: 'ok' }],
      note: 'Mało przepływów, więc trudno coś zepsuć.' }] },
    { plik: 'test', pytania: [40, 41, 42, 73, 87], svg: ['warstwy', {
      title: 'Kiedy test naprawdę zdał?',
      alt: 'Dwie liczby naraz.',
      rows: [{ name: '0 zbędnych, 0 z 7', desc: 'wszystko wyłączone', tag: 'nie zdał', tone: 'no' }, { name: '3 zbędne, 7 z 7', desc: 'za dużo otwarte', tag: 'nie zdał', tone: 'no' }, { name: '0 zbędnych, 7 z 7', desc: 'dokładnie lista', tag: 'zdał', tone: 'ok' }],
      note: 'Porównuj zbiory na równość.' }] },
    { plik: 'any', pytania: [43, 44, 45, 97, 98], svg: ['warstwy', {
      title: 'Co dać biznesowi „do jutra”?',
      alt: '15 minut na regułę.',
      rows: [{ name: 'any-any', desc: 'wszyscy wszędzie, bez daty', tag: 'zostanie rok', tone: 'no' }, { name: 'wąska z logu', desc: 'app do api:443, właściciel', tag: 'gaśnie sama', tone: 'ok' }],
      note: 'Log mówi: skąd, dokąd, jaki port.' }] },
    { plik: 'partner', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ile widzi partner?',
      alt: 'Tunel VPN.',
      rows: [{ name: '10.0.0.0/8', desc: 'wszystkie serwery', tag: 'za dużo', tone: 'no' }, { name: 'jedna usługa', desc: 'w strefie partnerów', tag: 'tyle trzeba', tone: 'ok' }],
      note: 'Szyfr chroni drogę, a nie mówi, dokąd wolno.' }] },
    { plik: 'kierunek', pytania: [52, 53, 54, 70, 83, 91, 92], svg: ['warstwy', {
      title: 'Kto zaczyna rozmowę?',
      alt: 'Aplikacja i baza.',
      rows: [{ name: 'aplikacja, baza', desc: 'aplikacja pyta', tag: 'wolno', tone: 'ok' }, { name: 'baza, internet', desc: 'baza nie ma po co', tag: 'odrzuć', tone: 'no' }, { name: 'aplikacja, internet', desc: 'tylko przez proxy i z listy', tag: 'wybrane', tone: 'host' }],
      note: 'Zostaje odpowiedź HTTP, więc pilnuj ilości danych.' }] },
    { plik: 'mikro', pytania: [55, 56, 57, 76, 93], svg: ['warstwy', {
      title: 'Co widzi sąsiad w strefie?',
      alt: 'Usługi A i B.',
      rows: [{ name: 'jedna strefa', desc: 'zapora stoi dopiero na brzegu', tag: 'wszystko', tone: 'no' }, { name: 'zasady na usługę', desc: 'kontrola przy każdej maszynie', tag: 'tylko z listy', tone: 'ok' }],
      note: 'To samo daje port izolowany w VLAN-ie.' }] },
    { plik: 'diagram', pytania: [58, 59, 60, 80], svg: ['warstwy', {
      title: 'Czemu wierzyć?',
      alt: 'Rysunek i sieć.',
      rows: [{ name: 'diagram', desc: 'jak miało być', tag: 'zamiar', tone: 'host' }, { name: 'test wszystkich par', desc: 'jak jest dzisiaj', tag: '+17 ścieżek', tone: 'no' }, { name: 'lista i test w CI', desc: 'różnica od razu psuje build', tag: 'zgodne', tone: 'ok' }],
      note: 'Test uruchamiaj po każdej zmianie.' }] },
    { plik: 'dwie', pytania: [61, 89, 90], svg: ['warstwy', {
      title: 'Co da druga zapora?',
      alt: 'DMZ między nimi.',
      rows: [{ name: 'jedna zapora', desc: 'jedna pomyłka otwiera dom', tag: 'taniej', tone: 'host' }, { name: 'dwie różne', desc: 'trzeba dwóch pomyłek', tag: 'bezpieczniej', tone: 'ok' }, { name: 'dwie, ta sama reguła', desc: 'błąd skopiowany', tag: 'jak jedna', tone: 'no' }],
      note: 'Internet wchodzi do DMZ, a nie dalej.' }] },
    { plik: 'ile', pytania: [85, 86], svg: ['przeplyw', {
      title: 'Ile jest ścieżek?',
      alt: '12 serwerów, po 3 porty.',
      steps: [{ code: 'skąd', lines: ['12', 'serwerów'], tone: 'net' }, { code: 'dokąd', lines: ['11', 'pozostałych'], tone: 'net' }, { code: 'porty', lines: ['razy 3', '= 396'], tone: 'no' }, { code: 'potrzebne', lines: ['20,', 'czyli 5%'], tone: 'ok' }],
      note: 'Zamknij wszystko i opisz te dwadzieścia.' }] },
    { plik: 'adresy', pytania: [71, 72, 88], svg: ['warstwy', {
      title: 'Ile adresów ma ten kontener?',
      alt: 'db w dwóch sieciach.',
      rows: [{ name: 'app_db', desc: '10.231.2.13', tag: 'sprawdź', tone: 'net' }, { name: 'mgmt_db', desc: '10.231.6.13', tag: 'też sprawdź', tone: 'net' }, { name: 'internet', desc: 'internal: true', tag: 'brak drogi', tone: 'ok' }],
      note: 'Adresy wypisze docker inspect.' }] },
  ],
};
