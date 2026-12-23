module.exports = {
  '01': [
    { plik: 'pary', pytania: [1, 2, 3, 64, 55, 57], svg: ['warstwy', {
      title: 'Dlaczego nagle 100 Mb/s?',
      alt: 'Jedna para przerwana.',
      rows: [{ name: '1000 Mb/s', desc: 'potrzebuje 4 par', tag: 'nie da się', tone: 'no' }, { name: '100 Mb/s', desc: 'wystarczą 2 pary', tag: 'działa', tone: 'host' }],
      note: 'Żadnego błędu, tylko 10 razy wolniej.' }] },
    { plik: 'crc', pytania: [4, 5, 6, 97, 98], svg: ['warstwy', {
      title: '19 280 błędów to dużo?',
      alt: 'Na 48,2 mln ramek.',
      rows: [{ name: 'zepsute', desc: 'jedna na 2500', tag: '400 ppm', tone: 'no' }, { name: 'zdrowy kabel', desc: 'prawie żadnej', tag: 'blisko 0', tone: 'ok' }],
      note: 'TCP wyśle je ponownie i zwolni.' }] },
    { plik: 'dupleks', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Jeden koniec auto, drugi na sztywno',
      alt: '100 Mb/s.',
      rows: [{ name: 'auto', desc: 'nie słyszy oferty: half', tag: 'late collisions', tone: 'no' }, { name: '100/Full na sztywno', desc: 'nadaje, kiedy chce', tag: 'CRC', tone: 'no' }, { name: 'auto po obu stronach', desc: 'dogadują się', tag: 'full i full', tone: 'ok' }],
      note: 'Zmień obie strony, nie jedną.' }] },
    { plik: 'kategorie', pytania: [10, 11, 12, 61, 62, 63], svg: ['warstwy', {
      title: '10 Gb/s: jak daleko?',
      alt: 'Skrętka.',
      rows: [{ name: 'Cat5e', desc: 'nie do 10 Gb/s', tag: 'brak', tone: 'no' }, { name: 'Cat6', desc: '250 MHz', tag: 'do 55 m', tone: 'host' }, { name: 'Cat6A', desc: '500 MHz', tag: '100 m', tone: 'ok' }, { name: 'Cat8', desc: '2000 MHz, 25/40 Gb/s', tag: '30 m', tone: 'net' }],
      note: 'Całość z kablami krosowymi do 100 m.' }] },
    { plik: 'poe', pytania: [13, 14, 15, 65, 66, 67, 81, 82], svg: ['warstwy', {
      title: 'Ile prądu dochodzi do urządzenia?',
      alt: 'Reszta grzeje kabel.',
      rows: [{ name: 'af', desc: '15,4 W − 2,45 W', tag: '12,95 W', tone: 'net' }, { name: 'at', desc: '30 W − 4,5 W', tag: '25,5 W', tone: 'net' }, { name: 'bt Type 3', desc: '60 W − 9 W', tag: '51 W', tone: 'ok' }],
      note: 'Na pudełku jest moc portu, nie urządzenia.' }] },
    { plik: 'pula', pytania: [16, 17, 18, 83, 84], svg: ['warstwy', {
      title: 'Przełącznik ma 370 W',
      alt: 'Rozdaje po kolei.',
      rows: [{ name: '4 punkty Wi-Fi', desc: '4 × 60 W', tag: '240 W', tone: 'ok' }, { name: '4 kamery', desc: '4 × 30 W', tag: '120 W', tone: 'ok' }, { name: 'telefon', desc: 'chce 15,4 W', tag: 'zostało 10 W', tone: 'no' }],
      note: 'LLDP-MED pozwala rezerwować mniej.' }] },
    { plik: 'lr9', pytania: [19, 20, 21, 85, 86, 87, 88], svg: ['warstwy', {
      title: 'Czy światło dojdzie?',
      alt: 'LR ma do oddania 6,2 dB.',
      rows: [{ name: '6 km, 2 złącza', desc: '3 + 1,5 + 1,2', tag: '5,7: dojdzie', tone: 'ok' }, { name: '9 km, 4 złącza', desc: '4,5 + 3 + 1,8', tag: '9,3: nie', tone: 'no' }],
      note: 'Złącza i spawy podwajają stratę.' }] },
    { plik: 'sr350', pytania: [22, 23, 24, 72, 89, 90], svg: ['warstwy', {
      title: '350 m przy zasięgu 400 m',
      alt: 'OM4, dozwolone 2,9 dB.',
      rows: [{ name: 'włókno', desc: '350 m', tag: '1,05 dB', tone: 'ok' }, { name: '3 pary złączy', desc: '3 × 0,75', tag: '2,25 dB', tone: 'no' }, { name: 'razem', desc: 'więcej niż 2,9', tag: '3,3 dB', tone: 'no' }],
      note: 'Panele kosztują więcej niż włókno.' }] },
    { plik: 'wlokna', pytania: [25, 26, 27, 68, 69, 70, 71], svg: ['warstwy', {
      title: 'Który kabel do którego modułu?',
      alt: 'Kolor powłoki.',
      rows: [{ name: 'żółty, OS2', desc: 'rdzeń 9 µm', tag: 'LR, 10 km', tone: 'net' }, { name: 'turkusowy, OM4', desc: 'rdzeń 50 µm', tag: 'SR, 400 m', tone: 'ok' }, { name: 'SR w żółtym', desc: 'światło nie trafia', tag: 'brak linku', tone: 'no' }],
      note: 'Oba końce muszą mieć ten sam typ.' }] },
    { plik: 'apc', pytania: [28, 29, 30, 75], svg: ['warstwy', {
      title: 'Zielone czy niebieskie?',
      alt: 'Kształt czoła.',
      rows: [{ name: 'zielone + zielone', desc: 'oba ścięte 8°', tag: 'dobrze', tone: 'ok' }, { name: 'niebieskie + niebieskie', desc: 'oba płaskie', tag: 'dobrze', tone: 'ok' }, { name: 'zielone + niebieskie', desc: 'szczelina i rysy', tag: 'nigdy', tone: 'no' }],
      note: 'Kolor widać, zanim coś zepsujesz.' }] },
    { plik: 'moc', pytania: [31, 32, 33, 73, 74, 91, 92], svg: ['warstwy', {
      title: 'Decybele na zwykłe liczby',
      alt: '0 dBm to 1 mW.',
      rows: [{ name: '−3 dB', desc: 'połowa', tag: '0,5 mW', tone: 'net' }, { name: 'nadajnik −8,2 dBm', desc: 'moduł LR', tag: '0,151 mW', tone: 'ok' }, { name: 'odbiornik −14,4 dBm', desc: 'najmniej, ile widzi', tag: '0,036 mW', tone: 'host' }],
      note: 'Kurz potrafi zabrać połowę światła.' }] },
    { plik: 'zakres', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Światła może być za dużo',
      alt: 'Moduł ER na 2 km.',
      rows: [{ name: 'za mocno', desc: 'odbiornik oślepiony', tag: 'błędy', tone: 'no' }, { name: 'w sam raz', desc: 'między granicami', tag: 'działa', tone: 'ok' }, { name: 'za słabo', desc: 'nic nie widać', tag: 'błędy', tone: 'no' }],
      note: 'Tłumik działa jak okulary przeciwsłoneczne.' }] },
    { plik: 'emi', pytania: [37, 38, 39, 40, 41, 42], svg: ['warstwy', {
      title: 'Kabel obok silnika',
      alt: 'Start maszyny.',
      rows: [{ name: 'U/UTP', desc: 'zakłócenie wchodzi', tag: 'błędy', tone: 'no' }, { name: 'ekran bez uziemienia', desc: 'zbiera i nie oddaje', tag: 'jeszcze gorzej', tone: 'no' }, { name: 'ekran uziemiony', desc: 'odprowadza', tag: 'działa', tone: 'ok' }, { name: 'światłowód', desc: 'nie reaguje', tag: 'działa', tone: 'ok' }],
      note: 'Uziemienie musi iść przez całą trasę.' }] },
    { plik: 'piorun', pytania: [43, 44, 45, 100], svg: ['przeplyw', {
      title: 'Miedź między budynkami',
      alt: 'Burza.',
      steps: [{ code: 'piorun', lines: ['obok', 'budynku A'], tone: 'no' }, { code: 'kabel miedziany', lines: ['przewodzi', 'prąd'], tone: 'no' }, { code: 'porty', lines: ['w A i w B', 'spalone'], tone: 'no' }, { code: 'światłowód', lines: ['szkło', 'nie przewodzi'], tone: 'ok' }],
      note: 'Ochronnik zmniejsza ryzyko, szkło je usuwa.' }] },
    { plik: 'dlugosc', pytania: [46, 47, 48], svg: ['warstwy', {
      title: '105 metrów',
      alt: 'Granica to 100.',
      rows: [{ name: 'zimą', desc: 'kabel chłodny', tag: 'jeszcze działa', tone: 'host' }, { name: 'latem', desc: 'tłumi mocniej', tag: 'błędy', tone: 'no' }, { name: 'przełącznik bliżej', desc: 'dwa krótkie odcinki', tag: 'działa', tone: 'ok' }],
      note: 'Lepsza kategoria nie wydłuża tej granicy.' }] },
    { plik: 'wiazka', pytania: [49, 50, 51], svg: ['warstwy', {
      title: '48 kabli z prądem w jednym pęczku',
      alt: 'Środek nie ma jak oddać ciepła.',
      rows: [{ name: 'duży pęczek', desc: 'gorący środek', tag: 'błędy', tone: 'no' }, { name: 'mniejsze pęczki', desc: 'chłodniej', tag: 'działa', tone: 'ok' }, { name: 'Cat6A', desc: 'grubszy przewód', tag: 'mniej ciepła', tone: 'ok' }],
      note: 'Zmierz temperaturę w środku.' }] },
    { plik: 'opis', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Który kabel idzie do serwera 14?',
      alt: 'Trzecia w nocy.',
      rows: [{ name: 'bez podpisów', desc: 'ciągniesz za kable', tag: 'godzina', tone: 'no' }, { name: 'LLDP', desc: 'przełącznik wie, kto tam jest', tag: 'minuta', tone: 'ok' }, { name: 'podpis na obu końcach', desc: 'działa też bez prądu', tag: 'od razu', tone: 'ok' }],
      note: 'LLDP wymaga włączonego urządzenia.' }] },
    { plik: 'oczy', pytania: [58, 59, 60], svg: ['warstwy', {
      title: '„Czy tam świeci?”',
      alt: 'Laser 1310 nm.',
      rows: [{ name: 'oko', desc: 'nic nie widzi, a może ucierpieć', tag: 'nigdy', tone: 'no' }, { name: 'miernik mocy', desc: 'podaje liczbę', tag: 'dBm', tone: 'ok' }],
      note: 'Każde włókno traktuj, jakby świeciło.' }] },
    { plik: 'goodput', pytania: [79, 95, 96], svg: ['warstwy', {
      title: '4 GiB przez dwa łącza',
      alt: 'Dane to 1448 z 1538 bajtów.',
      rows: [{ name: '1 Gb/s', desc: '941,5 Mb/s', tag: '36,5 s', tone: 'ok' }, { name: '100 Mb/s', desc: '94,15 Mb/s', tag: '365 s', tone: 'no' }],
      note: 'Reszta to nagłówki i przerwy.' }] },
    { plik: 'moduly', pytania: [78, 99], svg: ['warstwy', {
      title: 'Co znaczy nazwa modułu?',
      alt: 'Liczba torów razy prędkość.',
      rows: [{ name: 'SFP+', desc: '1 tor po 10', tag: '10 Gb/s', tone: 'net' }, { name: 'SFP28', desc: '1 tor po 25', tag: '25 Gb/s', tone: 'net' }, { name: 'QSFP28', desc: '4 tory po 25', tag: '100 Gb/s', tone: 'ok' }],
      note: 'Q to quad, czyli cztery.' }] },
    { plik: 'czas', pytania: [80, 93, 94], svg: ['przeplyw', {
      title: 'Ile leci sygnał?',
      alt: 'Tyle dodaje sam kabel.',
      steps: [{ code: '100 m miedzi', lines: ['483 ns', 'limit 555'], tone: 'ok' }, { code: '1 km szkła', lines: ['4,9 µs', 'w jedną stronę'], tone: 'net' }, { code: '10 km', lines: ['49 µs', 'w jedną stronę'], tone: 'net' }, { code: '10 km', lines: ['98 µs', 'tam i z powrotem'], tone: 'host' }],
      note: 'Żądanie w Javie trwa zwykle milisekundy.' }] },
  ],
  '02': [
    { plik: 'ab', pytania: [1, 2, 3, 52, 53, 54, 78], svg: ['warstwy', {
      title: 'Pada listwa A',
      alt: 'Kto zostaje?',
      rows: [{ name: 'oba kable w A', desc: 'dwa zasilacze, jedno źródło', tag: 'gaśnie', tone: 'no' }, { name: 'jeden w A, drugi w B', desc: 'drugi przejmuje', tag: 'działa', tone: 'ok' }, { name: 'jeden zasilacz + ATS', desc: 'ATS bierze z B', tag: 'działa', tone: 'ok' }],
      note: 'Sprawdź, naprawdę odłączając A.' }] },
    { plik: 'polowa', pytania: [4, 5, 6, 70, 71, 89, 90, 99], svg: ['warstwy', {
      title: 'Ile może nieść każda listwa?',
      alt: 'Bez przerwy wolno 80%.',
      rows: [{ name: 'A 60%, B 60%', desc: 'po awarii B niesie 120%', tag: 'gasną obie', tone: 'no' }, { name: 'A 35%, B 35%', desc: 'po awarii B niesie 71%', tag: 'działa', tone: 'ok' }],
      note: 'Alarm ustaw przy 40%, nie przy 80%.' }] },
    { plik: 'ups', pytania: [7, 8, 9, 66, 67, 68, 85], svg: ['warstwy', {
      title: 'Szczyt 2613 W. Który UPS?',
      alt: 'Liczą się waty, nie VA.',
      rows: [{ name: '3000 VA = 2700 W', desc: 'prawie pełny', tag: '97%', tone: 'no' }, { name: '5000 VA = 4500 W', desc: 'zapas na nowy serwer', tag: '58%', tone: 'ok' }, { name: '6000 VA = 5400 W', desc: 'droższy, bez potrzeby', tag: '48%', tone: 'host' }],
      note: 'Cel: najwyżej 80% w szczycie.' }] },
    { plik: 'bateria', pytania: [10, 11, 12, 87, 88], svg: ['warstwy', {
      title: 'Ile minut dadzą baterie?',
      alt: '2010 W, 3456 Wh.',
      rows: [{ name: 'nowe', desc: 'całość', tag: '37 min', tone: 'ok' }, { name: 'po 3–4 latach', desc: '70% pojemności', tag: '26 min', tone: 'host' }, { name: 'dawno niewymieniane', desc: 'nikt nie sprawdził', tag: '4 min', tone: 'no' }],
      note: '„100%” to naładowanie, nie pojemność.' }] },
    { plik: 'nut', pytania: [13, 14, 15, 79], svg: ['przeplyw', {
      title: 'Kto powie serwerom, że gaśnie?',
      alt: 'Zanik prądu.',
      steps: [{ code: 'UPS', lines: ['przechodzi', 'na baterie'], tone: 'host' }, { code: 'NUT', lines: ['po 2 min', 'daje znak'], tone: 'net' }, { code: 'serwery', lines: ['zamykają się', 'po kolei'], tone: 'net' }, { code: 'bateria', lines: ['jeszcze', 'działa'], tone: 'ok' }],
      note: 'Bez znaku wszystko gaśnie w pół zapisu.' }] },
    { plik: 'czasy', pytania: [16, 17, 18, 80, 97, 98], svg: ['warstwy', {
      title: 'Kto czeka dłużej?',
      alt: 'Każdy następny dłużej.',
      rows: [{ name: 'aplikacja', desc: 'kończy żądania', tag: '30 s', tone: 'ok' }, { name: 'systemd', desc: 'potem zabija', tag: '60 s', tone: 'net' }, { name: 'bateria', desc: 'potem ciemno', tag: '26 min', tone: 'host' }],
      note: 'systemd z 5 s uciąłby transakcje.' }] },
    { plik: 'upal', pytania: [19, 20, 21, 74], svg: ['warstwy', {
      title: 'Dlaczego latem jest wolniej?',
      alt: 'Powietrze na wejściu do serwera.',
      rows: [{ name: '18–27 °C', desc: 'pełna prędkość', tag: 'zwykłe p99', tone: 'ok' }, { name: 'za gorąco', desc: 'procesor sam zwalnia', tag: 'wyższe p99', tone: 'no' }],
      note: 'Kod i ruch się nie zmieniły.' }] },
    { plik: 'zaslepka', pytania: [22, 23, 24, 64], svg: ['warstwy', {
      title: 'Dziura po wyjętym serwerze',
      alt: 'Którędy płynie ciepło?',
      rows: [{ name: 'otwarta', desc: 'gorące wraca na przód', tag: 'cieplej', tone: 'no' }, { name: 'zaślepka', desc: 'droga zamknięta', tag: 'bez zmian', tone: 'ok' }],
      note: 'Sąsiedzi wciągają własne ciepło.' }] },
    { plik: 'klima', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Rano serwery nie działają',
      alt: 'Jeden klimatyzator.',
      steps: [{ code: '02:00', lines: ['klimatyzator', 'staje'], tone: 'no' }, { code: '03:00', lines: ['35 °C, nikt', 'nie wie'], tone: 'no' }, { code: '05:00', lines: ['serwery', 'gasną same'], tone: 'no' }, { code: 'drugi + alarm', lines: ['ktoś wstaje', 'działa'], tone: 'ok' }],
      note: 'Potrzebne są oba: zapas i alarm.' }] },
    { plik: 'masa', pytania: [28, 29, 30, 61, 62, 63, 81, 82], svg: ['warstwy', {
      title: 'Co na którym piętrze?',
      alt: 'Szafa 42U, 243 kg.',
      rows: [{ name: 'U21–U24', desc: 'krosowanie', tag: 'lekkie', tone: 'ok' }, { name: 'U8–U15', desc: 'cztery serwery', tag: 'średnie', tone: 'net' }, { name: 'U1–U6', desc: 'UPS i baterie', tag: 'najcięższe', tone: 'ok' }],
      note: 'Zostaje 18U na rozbudowę.' }] },
    { plik: 'obwod', pytania: [31, 32, 33, 86], svg: ['warstwy', {
      title: 'UPS 5000 VA i gniazdko',
      alt: 'Ile bierze z sieci?',
      rows: [{ name: 'UPS', desc: '4500 / 0,94 / 230', tag: '20,8 A', tone: 'net' }, { name: 'obwód 16 A', desc: 'za mały', tag: 'wyzwala', tone: 'no' }, { name: 'obwód 32 A', desc: 'z zapasem na ładowanie', tag: 'działa', tone: 'ok' }],
      note: 'Większy bezpiecznik na starym kablu to pożar.' }] },
    { plik: 'wejscie', pytania: [37, 38, 39, 40, 41, 42, 100], svg: ['warstwy', {
      title: 'Obcy przy szafie',
      alt: 'Każda przeszkoda zatrzymuje co innego.',
      rows: [{ name: 'śluza i eskorta', desc: 'nie podejdzie', tag: 'wejście', tone: 'ok' }, { name: 'blokada USB', desc: 'nie podłączy', tag: 'port', tone: 'ok' }, { name: 'szyfrowanie dysku', desc: 'nie odczyta', tag: 'dane', tone: 'ok' }, { name: 'kamera', desc: 'pokaże, kto to był', tag: 'po fakcie', tone: 'host' }],
      note: 'Przy serwerze hasło do sieci nie jest potrzebne.' }] },
    { plik: 'srodowisko', pytania: [43, 44, 45, 46, 47, 48], svg: ['warstwy', {
      title: 'Czego nie widać w pokoju?',
      alt: 'Dwa czujniki.',
      rows: [{ name: 'woda pod podłogą', desc: 'czujnik przy klimatyzacji', tag: 'alarm', tone: 'ok' }, { name: 'za sucho', desc: 'iskra psuje kartę', tag: 'ESD', tone: 'no' }, { name: 'za mokro', desc: 'skropliny', tag: 'zwarcie', tone: 'no' }],
      note: 'Uszkodzenie od iskry może wyjść po tygodniach.' }] },
    { plik: 'generator', pytania: [49, 50, 51, 65], svg: ['przeplyw', {
      title: 'Pierwsze 20 sekund bez prądu',
      alt: 'Generator to za mało.',
      steps: [{ code: '0 s', lines: ['prąd', 'znika'], tone: 'no' }, { code: '0 s', lines: ['UPS', 'trzyma'], tone: 'ok' }, { code: '15 s', lines: ['generator', 'rusza'], tone: 'host' }, { code: 'ATS', lines: ['przełącza', 'na generator'], tone: 'ok' }],
      note: 'Bez UPS serwery zgasną w ułamku sekundy.' }] },
    { plik: 'czujnik', pytania: [58, 59, 60], svg: ['warstwy', {
      title: '24 °C, a serwer się grzeje',
      alt: 'Gdzie wisi czujnik?',
      rows: [{ name: 'pod sufitem', desc: 'temperatura pokoju', tag: '24 °C', tone: 'host' }, { name: 'przód szafy, dół', desc: 'powietrze dla serwera', tag: '22 °C', tone: 'ok' }, { name: 'przód szafy, góra', desc: 'powietrze dla serwera', tag: '31 °C', tone: 'no' }],
      note: 'Czujnik nie kłamie, wisi w złym miejscu.' }] },
    { plik: 'moc', pytania: [69, 83, 84], svg: ['warstwy', {
      title: 'Ile bierze szafa?',
      alt: 'Trzy różne liczby.',
      rows: [{ name: 'z tabliczek', desc: 'największa moc zasilaczy', tag: '4150 W', tone: 'host' }, { name: 'w zwykły dzień', desc: 'pomiar', tag: '2010 W', tone: 'ok' }, { name: 'w szczycie', desc: 'zwykły dzień × 1,3', tag: '2613 W', tone: 'net' }],
      note: 'Projektuj ze szczytu, nie z tabliczek.' }] },
    { plik: 'cieplo', pytania: [72, 73, 91, 92], svg: ['warstwy', {
      title: 'Ile ciepła trzeba zabrać?',
      alt: 'Cały prąd zamienia się w ciepło.',
      rows: [{ name: 'sprzęt', desc: 'pobór', tag: '2010 W', tone: 'net' }, { name: 'straty UPS', desc: '6% po drodze', tag: '128 W', tone: 'host' }, { name: 'razem', desc: '2138 × 3,412', tag: '7295 BTU/h', tone: 'ok' }],
      note: 'Potrzeba do tego 532 m³ powietrza na godzinę.' }] },
    { plik: 'korytarz', pytania: [75], svg: ['warstwy', {
      title: 'Jak ustawić szafy?',
      alt: 'Przód wciąga, tył wydmuchuje.',
      rows: [{ name: 'przód do przodu', desc: 'wspólny zimny korytarz', tag: 'dobrze', tone: 'ok' }, { name: 'przód do tyłu', desc: 'wciąga ciepło sąsiada', tag: 'źle', tone: 'no' }],
      note: 'Tyły patrzą na wspólny korytarz gorący.' }] },
    { plik: 'dostepnosc', pytania: [76, 77, 93, 94, 95, 96], svg: ['warstwy', {
      title: 'Ile przerwy w roku?',
      alt: 'Cel aplikacji: 8,76 h.',
      rows: [{ name: 'Tier I', desc: '99,671%', tag: '28,8 h', tone: 'no' }, { name: 'jedna ścieżka 99,9%', desc: 'cały budżet', tag: '8,76 h', tone: 'host' }, { name: 'Tier III', desc: '99,982%', tag: '1,6 h', tone: 'ok' }, { name: 'dwie niezależne', desc: '0,001 × 0,001', tag: '0,5 min', tone: 'ok' }],
      note: 'Jeden wspólny UPS psuje to mnożenie.' }] },
    { plik: 'dokument', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Który serwer jest na którym UPS?',
      alt: 'Awaria w nocy.',
      rows: [{ name: 'nikt nie wie', desc: 'zgadywanie i ryzyko', tag: 'godziny', tone: 'no' }, { name: 'rysunek szafy', desc: 'aktualny', tag: 'minuta', tone: 'ok' }],
      note: 'Poprawiaj go przy każdej zmianie.' }] },
  ],
  '03': [
    { plik: 'sala', pytania: [1, 2, 3, 78, 97, 98], svg: ['warstwy', {
      title: '1,2 Gb/s na pudełku, 25 osób w sali',
      alt: 'Wi-Fi 6, 80 MHz.',
      rows: [{ name: 'z pudełka', desc: 'jeden klient przy antenie', tag: '1201 Mb/s', tone: 'host' }, { name: 'naprawdę', desc: '60% bez czekania i nagłówków', tag: '721 Mb/s', tone: 'net' }, { name: 'na osobę', desc: '721 / 25', tag: '28,8 Mb/s', tone: 'ok' }],
      note: 'Więcej kanałów pomoże, więcej mocy nie.' }] },
    { plik: 'wolny', pytania: [4, 5, 6, 85, 86], svg: ['warstwy', {
      title: 'Ile czasu zajmuje 1 MB?',
      alt: 'Ten sam kanał 20 MHz.',
      rows: [{ name: 'laptop przy antenie', desc: '143 Mb/s', tag: '0,06 s', tone: 'ok' }, { name: 'skaner w rogu', desc: '8,6 Mb/s', tag: '0,9 s', tone: 'no' }],
      note: 'Przez ten czas wszyscy czekają.' }] },
    { plik: 'kanaly', pytania: [7, 8, 9, 64, 65, 81, 82], svg: ['warstwy', {
      title: 'Czy te kanały się nakładają?',
      alt: 'Sygnał ma 20–22 MHz.',
      rows: [{ name: '1 i 3', desc: '10 MHz odstępu', tag: 'tak', tone: 'no' }, { name: '1 i 5', desc: '20 MHz odstępu', tag: 'stare: tak', tone: 'host' }, { name: '1 i 6', desc: '25 MHz odstępu', tag: 'nie', tone: 'ok' }],
      note: 'Dlatego 1, 6 i 11.' }] },
    { plik: 'szeroko', pytania: [10, 11, 12, 55, 56, 57], svg: ['warstwy', {
      title: 'Szerszy kanał to mniej kanałów',
      alt: 'Sąsiedzi też chcą nadawać.',
      rows: [{ name: '2,4 GHz, 40 MHz', desc: 'zajmuje pół pasma', tag: 'jeden', tone: 'no' }, { name: '5 GHz, 160 MHz', desc: 'wszyscy na tym samym', tag: '1 lub 2', tone: 'no' }, { name: '5 GHz, 40 MHz', desc: 'każdy ma swój', tag: 'kilka', tone: 'ok' }],
      note: 'Wąski własny jest lepszy niż szeroki wspólny.' }] },
    { plik: 'roaming', pytania: [13, 14, 15, 73], svg: ['przeplyw', {
      title: 'Dlaczego laptop nie przechodzi?',
      alt: 'O przejściu decyduje klient.',
      steps: [{ code: 'punkt A', lines: ['za głośny', '−78 dBm'], tone: 'no' }, { code: 'laptop', lines: ['„jeszcze', 'słyszę A”'], tone: 'host' }, { code: '802.11k/v', lines: ['podpowiada', 'punkt B'], tone: 'net' }, { code: 'laptop', lines: ['przechodzi', '−60 dBm'], tone: 'ok' }],
      note: 'Więcej mocy tylko go przywiąże.' }] },
    { plik: 'przejscie', pytania: [16, 17, 18, 99, 100], svg: ['warstwy', {
      title: 'WebSocket w korytarzu',
      alt: 'Przejście między punktami.',
      rows: [{ name: 'pełne logowanie', desc: 'może trwać sekundę', tag: 'rwie się', tone: 'no' }, { name: '802.11r', desc: 'klucz gotowy wcześniej', tag: 'ok. 50 ms', tone: 'ok' }, { name: 'aplikacja', desc: 'sama łączy się ponownie', tag: 'wraca', tone: 'ok' }],
      note: 'Potrzebne jest jedno i drugie.' }] },
    { plik: 'dfs', pytania: [19, 20, 21, 67, 95, 96], svg: ['przeplyw', {
      title: 'Dlaczego sieć znikła na kanale 100?',
      alt: 'Radary mają pierwszeństwo.',
      steps: [{ code: 'punkt', lines: ['słyszy', 'radar'], tone: 'host' }, { code: 'musi', lines: ['opuścić', 'kanał'], tone: 'no' }, { code: 'klienci', lines: ['tracą', 'łącze'], tone: 'no' }, { code: '36–48', lines: ['bez', 'radarów'], tone: 'ok' }],
      note: 'Ważne miejsca daj na 36–48.' }] },
    { plik: 'szesc', pytania: [22, 23, 24, 66, 68], svg: ['warstwy', {
      title: 'Kto zobaczy sieć 6 GHz?',
      alt: 'Wymagane WPA3.',
      rows: [{ name: 'laptop z Wi-Fi 6', desc: 'brak radia 6 GHz', tag: 'nie widzi', tone: 'no' }, { name: 'laptop z Wi-Fi 6E', desc: 'ma radio i WPA3', tag: 'widzi', tone: 'ok' }, { name: 'ta sama nazwa w 5 GHz', desc: 'dla pozostałych', tag: 'widzą', tone: 'ok' }],
      note: 'Sterownik nie doda radia.' }] },
    { plik: 'pion', pytania: [25, 26, 27, 93, 94], svg: ['warstwy', {
      title: 'Piętro niżej ten sam kanał',
      alt: 'Strop zabiera tylko 15 dB.',
      rows: [{ name: '6 nad 6', desc: 'słyszą się przez strop', tag: 'czekają', tone: 'no' }, { name: '11 nad 6', desc: 'różne kanały', tag: 'spokój', tone: 'ok' }],
      note: 'Punkt nad głową to też sąsiad.' }] },
    { plik: 'kuchnia', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Lunch i brak Wi-Fi',
      alt: 'Kuchenka mikrofalowa.',
      rows: [{ name: 'skaner sieci', desc: 'widzi tylko sieci', tag: 'nic', tone: 'no' }, { name: 'analizator widma', desc: 'widzi każdy hałas', tag: 'kuchenka', tone: 'ok' }, { name: '5 GHz', desc: 'kuchenka tam nie sięga', tag: 'działa', tone: 'ok' }],
      note: 'Godzina i miejsce to najlepsza wskazówka.' }] },
    { plik: 'ukryty', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Dwa skanery, które się nie słyszą',
      alt: 'Hala.',
      steps: [{ code: 'skaner A', lines: ['„cicho,', 'mówię”'], tone: 'net' }, { code: 'skaner B', lines: ['„cicho,', 'mówię”'], tone: 'net' }, { code: 'punkt', lines: ['słyszy oba', 'naraz'], tone: 'no' }, { code: 'RTS/CTS', lines: ['najpierw', 'prośba'], tone: 'ok' }],
      note: 'Punkt ogłasza, czyja teraz kolej.' }] },
    { plik: 'moc', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Pięć kresek, a nie działa',
      alt: 'Dwie strony tej samej rozmowy.',
      rows: [{ name: 'punkt → telefon', desc: '20 dBm', tag: 'słychać', tone: 'ok' }, { name: 'telefon → punkt', desc: '12 dBm', tag: 'ledwo', tone: 'no' }, { name: 'punkt ciszej', desc: 'podobnie jak telefon', tag: 'równo', tone: 'ok' }],
      note: 'Kreski pokazują tylko jedną stronę.' }] },
    { plik: 'sciany', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Ile zabiera przeszkoda?',
      alt: 'Orientacyjnie.',
      rows: [{ name: 'płyta g-k', desc: 'lekka ściana', tag: '3 dB', tone: 'ok' }, { name: 'beton', desc: 'strop, klatka schodowa', tag: '15 dB', tone: 'host' }, { name: 'szkło niskoemisyjne', desc: 'warstwa metalu', tag: '25 dB', tone: 'no' }],
      note: 'Postaw punkt po stronie ludzi.' }] },
    { plik: 'drzemka', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Skąd skoki ping?',
      alt: 'Zmierz do własnej bramy.',
      rows: [{ name: 'Wi-Fi', desc: 'karta drzemie', tag: '2 do 200 ms', tone: 'no' }, { name: 'kabel', desc: 'ta sama brama', tag: 'poniżej 1 ms', tone: 'ok' }],
      note: 'Serwer nie ma z tym nic wspólnego.' }] },
    { plik: 'beacon', pytania: [43, 44, 45, 74], svg: ['warstwy', {
      title: 'Ile ogłoszeń na sekundę?',
      alt: 'Każda nazwa ogłasza się co 0,1 s.',
      rows: [{ name: '10 nazw', desc: 'najwolniejszą prędkością', tag: '100', tone: 'no' }, { name: '3 nazwy', desc: 'szybszą prędkością', tag: '30', tone: 'ok' }],
      note: 'Każda nazwa ma własny BSSID.' }] },
    { plik: 'capwap', pytania: [46, 47, 48, 75], svg: ['przeplyw', {
      title: 'Jak punkt znajduje kontroler?',
      alt: 'Nowy punkt w sieci.',
      steps: [{ code: 'DHCP', lines: ['adres i', 'opcja 43'], tone: 'net' }, { code: 'UDP 5246', lines: ['rozkazy', 'otwarty?'], tone: 'net' }, { code: 'UDP 5247', lines: ['ruch', 'otwarty?'], tone: 'net' }, { code: 'kontroler', lines: ['punkt', 'dołączył'], tone: 'ok' }],
      note: 'Prąd i adres to jeszcze nie wszystko.' }] },
    { plik: 'pojemnosc', pytania: [49, 50, 51], svg: ['warstwy', {
      title: '200 osób w hali',
      alt: 'Mapa zasięgu jest zielona.',
      rows: [{ name: '2 punkty', desc: '100 osób na punkt', tag: 'za dużo', tone: 'no' }, { name: '8 punktów', desc: '25 osób na punkt', tag: 'działa', tone: 'ok' }],
      note: 'Licz ludzi, a nie metry.' }] },
    { plik: 'pomiar', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Trzy sposoby sprawdzenia zasięgu',
      alt: 'Każdy mówi co innego.',
      rows: [{ name: 'program', desc: 'zgaduje z planu', tag: 'przed', tone: 'host' }, { name: 'pasywny', desc: 'co słychać', tag: 'w trakcie', tone: 'net' }, { name: 'aktywny', desc: 'co naprawdę działa', tag: 'po montażu', tone: 'ok' }],
      note: 'O szybie windy program nie wiedział.' }] },
    { plik: 'glos', pytania: [58, 59, 60, 76, 89, 90], svg: ['warstwy', {
      title: 'Czy głos będzie działał?',
      alt: '15 m, ściana z betonu.',
      rows: [{ name: 'potrzeba', desc: 'sygnał', tag: 'od −67 dBm', tone: 'net' }, { name: 'jest', desc: '24 − 70,8 − 15', tag: '−61,8 dBm', tone: 'ok' }, { name: 'w rogu piętra', desc: 'słabiej niż −67', tag: 'rwie się', tone: 'no' }],
      note: 'Strona poczeka na powtórkę, głos nie.' }] },
    { plik: 'generacje', pytania: [61, 62, 63, 70, 72], svg: ['warstwy', {
      title: 'Która litera to które Wi-Fi?',
      alt: 'Co przyniosła każda.',
      rows: [{ name: 'n = 4', desc: '2,4 i 5 GHz', tag: 'MIMO', tone: 'net' }, { name: 'ac = 5', desc: 'tylko 5 GHz', tag: '80/160 MHz', tone: 'net' }, { name: 'ax = 6', desc: 'kilku klientów naraz', tag: 'OFDMA', tone: 'ok' }, { name: 'be = 7', desc: 'kilka pasm naraz', tag: '320 MHz', tone: 'ok' }],
      note: '802.11ad to inna sieć, na 60 GHz.' }] },
    { plik: 'wzor', pytania: [69, 71, 83, 84], svg: ['warstwy', {
      title: 'Skąd 1201 Mb/s?',
      alt: '80 MHz, dwa strumienie.',
      rows: [{ name: 'jeden symbol niesie', desc: '980 × 10 × 5/6 × 2', tag: '16 333 bity', tone: 'net' }, { name: 'jeden symbol trwa', desc: '12,8 + 0,8', tag: '13,6 µs', tone: 'net' }, { name: 'razem', desc: 'bity / czas', tag: '1201 Mb/s', tone: 'ok' }],
      note: 'Kanał dwa razy szerszy da 2402.' }] },
    { plik: 'pasma', pytania: [77, 80, 87, 88, 91, 92], svg: ['warstwy', {
      title: 'Jak słychać za betonem?',
      alt: '15 m od punktu.',
      rows: [{ name: '5 GHz, 20 dBm', desc: 'większa strata po drodze', tag: '−61,8 dBm', tone: 'ok' }, { name: '2,4 GHz, 20 dBm', desc: 'sięga dalej', tag: '−54,7 dBm', tone: 'no' }, { name: '2,4 GHz, 14 dBm', desc: 'wyrównane', tag: '−60,7 dBm', tone: 'ok' }],
      note: 'Równe pasma to klienci w 5 GHz.' }] },
    { plik: 'cci', pytania: [79], svg: ['warstwy', {
      title: 'Ten sam kanał czy sąsiedni?',
      alt: 'Co robią urządzenia?',
      rows: [{ name: '6 i 6', desc: 'rozumieją się', tag: 'czekają', tone: 'host' }, { name: '6 i 8', desc: 'tylko szum', tag: 'psują sobie', tone: 'no' }, { name: '6 i 11', desc: 'nie słyszą się', tag: 'spokój', tone: 'ok' }],
      note: 'Częściowe nakładanie jest najgorsze.' }] },
  ],
};
