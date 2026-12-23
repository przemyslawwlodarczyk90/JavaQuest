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
  '04': [
    { plik: 'blizniak', pytania: [1, 2, 3, 77, 91, 92, 100], svg: ['przeplyw', {
      title: 'Podstawiony punkt na parkingu',
      alt: 'Ta sama nazwa sieci.',
      steps: [{ code: 'laptop', lines: ['słyszy', '„Firma-WiFi”'], tone: 'net' }, { code: 'serwer', lines: ['pokaż', 'certyfikat'], tone: 'net' }, { code: 'obcy CA', lines: ['laptop', 'odmawia'], tone: 'ok' }, { code: 'bez sprawdzania', lines: ['laptop', 'podaje hasło'], tone: 'no' }],
      note: 'Tylko certyfikat odróżnia prawdziwą sieć.' }] },
    { plik: 'peap', pytania: [4, 5, 6, 75, 96], svg: ['warstwy', {
      title: 'PEAP: szyfrowany, ale z kim?',
      alt: 'Hasło w tunelu.',
      rows: [{ name: 'serwer sprawdzony', desc: 'rozmowa z naszym RADIUS', tag: 'bezpiecznie', tone: 'ok' }, { name: 'serwer niesprawdzony', desc: 'odpowiedź dostaje oszust', tag: 'hasło znane', tone: 'no' }],
      note: 'Dłuższe hasło nie pomoże.' }] },
    { plik: 'psk', pytania: [7, 8, 9, 62, 81], svg: ['warstwy', {
      title: 'Jedno hasło dla wszystkich',
      alt: 'Kto je zna po 5 latach?',
      rows: [{ name: 'WPA2-PSK', desc: 'każdy, kto kiedyś pracował', tag: 'wszyscy', tone: 'no' }, { name: 'WPA3-SAE', desc: 'jak wyżej, ale bez zgadywania', tag: 'wszyscy', tone: 'host' }, { name: '802.1X', desc: 'każdy ma własne wejście', tag: 'jedna osoba', tone: 'ok' }],
      note: 'Osobne wejście można zamknąć jednej osobie.' }] },
    { plik: 'daty', pytania: [10, 11, 12, 52, 53, 54, 89, 90], svg: ['warstwy', {
      title: 'Kto się nie połączy?',
      alt: 'Skończyła się ważność.',
      rows: [{ name: 'certyfikat laptopa', desc: 'odpada ten jeden', tag: 'error 10', tone: 'host' }, { name: 'certyfikat serwera', desc: 'odpadają wszyscy naraz', tag: 'cisza', tone: 'no' }, { name: 'odnowienie w 70–80%', desc: 'sam, z zapasem', tag: 'nikt', tone: 'ok' }],
      note: 'Data końca jest znana od pierwszego dnia.' }] },
    { plik: 'bledy', pytania: [13, 14, 15, 71, 72, 73, 87, 88], svg: ['warstwy', {
      title: 'Co mówi odmowa?',
      alt: 'Kto i czego nie uznał.',
      rows: [{ name: 'error 20', desc: 'serwer nie zna wystawcy', tag: 'obcy CA', tone: 'no' }, { name: 'error 10', desc: 'serwer patrzy na datę', tag: 'po terminie', tone: 'host' }, { name: 'unknown CA', desc: 'klient nie ufa serwerowi', tag: 'odmawia klient', tone: 'net' }, { name: 'Domain mismatch', desc: 'klientowi nie pasuje nazwa', tag: 'odmawia klient', tone: 'net' }],
      note: 'Odmowa często znaczy, że wszystko działa.' }] },
    { plik: 'odwolanie', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Skradziony laptop',
      alt: 'Certyfikat jeszcze ważny.',
      steps: [{ code: 'konto', lines: ['usunięte,', 'laptop wchodzi'], tone: 'no' }, { code: 'CA', lines: ['certyfikat', 'odwołany'], tone: 'net' }, { code: 'RADIUS', lines: ['sprawdza', 'listę'], tone: 'net' }, { code: 'laptop', lines: ['dostaje', 'odmowę'], tone: 'ok' }],
      note: 'Lista bez sprawdzania nic nie daje.' }] },
    { plik: 'skok', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Setki odmów w minutę',
      alt: 'Policz powody.',
      rows: [{ name: 'ten sam powód', desc: 'u wszystkich', tag: 'nasza zmiana', tone: 'host' }, { name: 'różne powody', desc: 'z jednego miejsca', tag: 'ktoś próbuje', tone: 'no' }],
      note: 'Alarm ustaw na nagły wzrost.' }] },
    { plik: 'pmf', pytania: [22, 23, 24, 65], svg: ['warstwy', {
      title: '„Rozłącz się!”',
      alt: 'Kto to powiedział?',
      rows: [{ name: 'bez PMF', desc: 'klient wierzy każdemu', tag: 'rozłączony', tone: 'no' }, { name: 'z PMF', desc: 'ramka musi być podpisana', tag: 'odrzuca fałszywą', tone: 'ok' }],
      note: 'Bez nasłuchu wygląda to na słaby zasięg.' }] },
    { plik: 'przejscie', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Tryb przejściowy',
      alt: 'Tak silny jak słabsza połowa.',
      rows: [{ name: 'WPA2 i WPA3', desc: 'można zmusić do WPA2', tag: 'słabszy', tone: 'no' }, { name: 'tylko WPA3', desc: 'nie ma do czego zejść', tag: 'silny', tone: 'ok' }, { name: 'stare urządzenia', desc: 'osobna nazwa i sieć', tag: 'z datą końca', tone: 'host' }],
      note: 'Policz, kto jeszcze używa WPA2.' }] },
    { plik: 'goscie', pytania: [28, 29, 30, 57, 97], svg: ['warstwy', {
      title: 'Dokąd dojdzie gość?',
      alt: 'Sprawdź z jego sieci.',
      rows: [{ name: 'tylko inna nazwa', desc: 'widzi serwery', tag: 'wszędzie', tone: 'no' }, { name: 'osobny VLAN i ACL', desc: 'adresy prywatne zakazane', tag: 'tylko internet', tone: 'ok' }],
      note: 'Nazwa sieci to tylko etykieta.' }] },
    { plik: 'rogue', pytania: [31, 32, 33, 78], svg: ['przeplyw', {
      title: 'Prywatny router pod biurkiem',
      alt: 'Obca nazwa, nasz kabel.',
      steps: [{ code: 'powietrze', lines: ['nieznany', 'nadajnik'], tone: 'host' }, { code: 'przełącznik', lines: ['ten MAC', 'jest na porcie 14'], tone: 'net' }, { code: 'port 14', lines: ['wyłączony', 'od razu'], tone: 'ok' }, { code: '802.1X', lines: ['następny', 'nie wejdzie'], tone: 'ok' }],
      note: 'Punkt sąsiada na naszym porcie nie wisi.' }] },
    { plik: 'blast', pytania: [34, 35, 36, 76], svg: ['przeplyw', {
      title: 'Odmowa zamieniona na zgodę',
      alt: 'RADIUS bez podpisu.',
      steps: [{ code: 'RADIUS', lines: ['wysyła', 'Reject'], tone: 'net' }, { code: 'ktoś po drodze', lines: ['zmienia', 'na Accept'], tone: 'no' }, { code: 'punkt', lines: ['wierzy', 'i wpuszcza'], tone: 'no' }, { code: 'z atrybutem 80', lines: ['fałsz', 'widać'], tone: 'ok' }],
      note: 'Docelowo całość w TLS, na porcie 2083.' }] },
    { plik: 'zaufanie', pytania: [37, 38, 39, 93, 94], svg: ['warstwy', {
      title: 'Komu ma ufać laptop?',
      alt: 'Trzy ustawienia profilu.',
      rows: [{ name: 'publiczne CA', desc: 'certyfikat kupi każdy', tag: 'każdemu', tone: 'no' }, { name: 'nasze CA', desc: 'także drukarce i WWW', tag: 'zbyt wielu', tone: 'host' }, { name: 'nasze CA + nazwa', desc: 'radius.lab.test', tag: 'jednemu', tone: 'ok' }],
      note: 'Potrzebne są oba warunki naraz.' }] },
    { plik: 'pseudonim', pytania: [40, 41, 42, 74, 95], svg: ['warstwy', {
      title: 'Dwa imiona w jednym logowaniu',
      alt: 'PEAP.',
      rows: [{ name: 'w powietrzu', desc: 'widzi każdy', tag: 'anonymous', tone: 'host' }, { name: 'w tunelu', desc: 'widzi tylko serwer', tag: 'alice', tone: 'ok' }],
      note: 'Do logów zapisuj imię z tunelu.' }] },
    { plik: 'iot', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kamera obok laptopów',
      alt: 'Ktoś przejął kamerę.',
      rows: [{ name: 'wspólna sieć i hasło', desc: 'jest już w środku', tag: 'laptopy', tone: 'no' }, { name: 'osobny VLAN i klucz', desc: 'dojdzie do rejestratora', tag: 'i koniec', tone: 'ok' }],
      note: 'Każda kamera powinna mieć własny klucz.' }] },
    { plik: 'historia', pytania: [46, 47, 48, 61, 64, 79], svg: ['warstwy', {
      title: 'Czego używać?',
      alt: 'Od najstarszego.',
      rows: [{ name: 'WEP, RC4', desc: 'łamie się w minuty', tag: 'nigdy', tone: 'no' }, { name: 'WPA, TKIP', desc: 'łatka na stare urządzenia', tag: 'nigdy', tone: 'no' }, { name: 'WPA2, AES', desc: 'hasło można zgadywać', tag: 'długie hasło', tone: 'host' }, { name: 'WPA3, SAE', desc: 'zgadywanie odpada', tag: 'tak', tone: 'ok' }],
      note: 'Dłuższy klucz WEP niczego nie zmienia.' }] },
    { plik: 'sasiad', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Kogo wolno rozłączyć?',
      alt: 'System WIPS.',
      rows: [{ name: 'punkt sąsiada', desc: 'cudza sieć', tag: 'nie wolno', tone: 'no' }, { name: 'router na kablu firmy', desc: 'nasza sieć', tag: 'tak', tone: 'ok' }],
      note: 'Resztę zgłoś, zamiast atakować.' }] },
    { plik: 'log', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kto był w sieci we wtorek?',
      alt: 'Po incydencie.',
      rows: [{ name: 'auth = no', desc: 'domyślnie', tag: 'nie wiadomo', tone: 'no' }, { name: 'auth = yes', desc: 'tylko na tym serwerze', tag: 'zniknie z nim', tone: 'host' }, { name: 'auth = yes i SIEM', desc: 'kopia gdzie indziej', tag: 'wiadomo', tone: 'ok' }],
      note: 'Po fakcie nie da się tego dopisać.' }] },
    { plik: 'role', pytania: [67, 68, 69, 70, 85, 86], svg: ['przeplyw', {
      title: 'Kto decyduje, czy wpuścić?',
      alt: '802.1X.',
      steps: [{ code: 'laptop', lines: ['prosi', 'EAP-TLS'], tone: 'net' }, { code: 'punkt', lines: ['tylko', 'pośredniczy'], tone: 'host' }, { code: 'RADIUS', lines: ['UDP 1812', 'decyduje'], tone: 'net' }, { code: 'Accept', lines: ['punkt', 'otwiera port'], tone: 'ok' }],
      note: 'Challenge po drodze znaczy: mów dalej.' }] },
    { plik: 'zgadywanie', pytania: [80, 82, 83, 84], svg: ['warstwy', {
      title: 'Ile trwa zgadywanie hasła WPA2?',
      alt: 'Jeden rdzeń, 236 prób na sekundę.',
      rows: [{ name: '8 małych liter', desc: 'karta graficzna: dni', tag: '28 lat', tone: 'no' }, { name: '4 losowe słowa', desc: '7776 do potęgi 4', tag: '490 tysięcy lat', tone: 'ok' }, { name: 'hasło z wycieku', desc: 'jest na liście', tag: 'od razu', tone: 'no' }],
      note: 'WPA3-SAE nie pozwala zgadywać z nagrania.' }] },
    { plik: 'owe', pytania: [66, 98], svg: ['warstwy', {
      title: 'Sieć dla gości bez hasła',
      alt: 'Kto może podsłuchać?',
      rows: [{ name: 'otwarta', desc: 'każdy w kawiarni', tag: 'wszystko', tone: 'no' }, { name: 'OWE', desc: 'każdy gość ma swój klucz', tag: 'nic', tone: 'ok' }],
      note: 'OWE nie mówi jednak, czyja to sieć.' }] },
  ],
  '05': [
    { plik: 'gniazdko', pytania: [1, 2, 3, 55, 56, 57], svg: ['warstwy', {
      title: 'Obcy laptop w wolnym gniazdku',
      alt: 'Sala konferencyjna.',
      rows: [{ name: 'port bez pytania', desc: 'VLAN firmowy', tag: 'widzi serwery', tone: 'no' }, { name: 'port z 802.1X', desc: 'najpierw „kto to?”', tag: 'kwarantanna', tone: 'ok' }, { name: 'port wyłączony', desc: 'nikt go nie używa', tag: 'nic', tone: 'ok' }],
      note: 'Trzeciej możliwości nie zostawiaj.' }] },
    { plik: 'naprawa', pytania: [4, 5, 6, 65, 72, 76, 80, 83, 84], svg: ['przeplyw', {
      title: 'Znany laptop bez poprawek',
      alt: 'Droga powrotna bez wyjmowania kabla.',
      steps: [{ code: 'certyfikat', lines: ['dobry', 'stan zły'], tone: 'host' }, { code: 'VLAN 900', lines: ['tylko', 'poprawki'], tone: 'net' }, { code: 'CoA', lines: ['„zapytaj', 'jeszcze raz”'], tone: 'net' }, { code: 'VLAN 10', lines: ['sieć', 'firmowa'], tone: 'ok' }],
      note: 'Bez CoA czekasz do następnego sprawdzenia.' }] },
    { plik: 'decyzje', pytania: [7, 8, 9, 10, 11, 12, 64, 66, 100], svg: ['warstwy', {
      title: 'Kto dokąd trafi?',
      alt: 'Wyniki laboratorium.',
      rows: [{ name: 'dobry certyfikat i stan', desc: 'sieć firmowa', tag: 'VLAN 10', tone: 'ok' }, { name: 'znana drukarka', desc: 'tylko druk', tag: 'VLAN 40', tone: 'net' }, { name: 'nieznany MAC', desc: 'portal i rejestracja', tag: 'VLAN 999', tone: 'host' }, { name: 'certyfikat obcego CA', desc: 'error 20', tag: 'Reject', tone: 'no' }],
      note: 'Accept nie znaczy jeszcze „wszędzie”.' }] },
    { plik: 'podszycie', pytania: [13, 14, 15, 67, 69, 88, 89, 90], svg: ['warstwy', {
      title: 'Laptop udaje drukarkę',
      alt: 'Adres przepisany z naklejki.',
      rows: [{ name: 'sama lista MAC', desc: 'adres się zgadza', tag: 'VLAN 40', tone: 'no' }, { name: 'wąska lista reguł', desc: 'dojdzie tylko do wydruku', tag: 'mała szkoda', tone: 'ok' }, { name: 'profilowanie', desc: 'drukarka jak Windows?', tag: 'alarm', tone: 'ok' }],
      note: 'MAC nie jest sekretem.' }] },
    { plik: 'pxe', pytania: [16, 17, 18, 70, 91, 92], svg: ['przeplyw', {
      title: 'Dlaczego PXE nie startuje?',
      alt: '30 s razy 3 próby.',
      steps: [{ code: '0 s', lines: ['stacja prosi', 'o adres'], tone: 'net' }, { code: '30 s', lines: ['stacja', 'się poddaje'], tone: 'no' }, { code: '90 s', lines: ['port', 'się otwiera'], tone: 'host' }, { code: '10 s × 3', lines: ['po zmianie', '30 s'], tone: 'ok' }],
      note: 'Albo przepuść DHCP i PXE od razu.' }] },
    { plik: 'hostmode', pytania: [19, 20, 21, 37, 38, 39, 73, 93], svg: ['warstwy', {
      title: 'Ile urządzeń na jednym porcie?',
      alt: 'Tryby portu.',
      rows: [{ name: 'single-host', desc: 'drugie nie wejdzie', tag: '1', tone: 'host' }, { name: 'multi-domain', desc: 'telefon i komputer', tag: '1 + 1', tone: 'ok' }, { name: 'multi-auth', desc: 'każde pytane osobno', tag: 'wiele', tone: 'ok' }, { name: 'multi-host', desc: 'reszta wchodzi za pierwszym', tag: 'bez pytania', tone: 'no' }],
      note: 'Telefon z komputerem: multi-domain.' }] },
    { plik: 'mostek', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Maszyna wirtualna na laptopie',
      alt: 'Co widzi przełącznik?',
      rows: [{ name: 'mostek', desc: 'drugi MAC na porcie', tag: 'naruszenie', tone: 'no' }, { name: 'NAT', desc: 'tylko MAC laptopa', tag: 'działa', tone: 'ok' }],
      note: 'Laptop i certyfikat są w porządku.' }] },
    { plik: 'awaria', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'RADIUS nie odpowiada',
      alt: 'Kto wejdzie do sieci?',
      rows: [{ name: 'jeden serwer', desc: 'nowe urządzenia czekają', tag: 'nikt nowy', tone: 'no' }, { name: 'dwa serwery', desc: 'drugi przejmuje', tag: 'wszyscy', tone: 'ok' }, { name: 'critical VLAN', desc: 'ustalone wcześniej miejsce', tag: 'ograniczony', tone: 'host' }],
      note: 'Kto wszedł wcześniej, zwykle nadal działa.' }] },
    { plik: 'coa', pytania: [28, 29, 30, 71], svg: ['przeplyw', {
      title: 'EDR znalazł wirusa',
      alt: 'Kto odetnie laptop?',
      steps: [{ code: 'EDR', lines: ['wykrywa', 'wirusa'], tone: 'host' }, { code: 'NAC', lines: ['zmienia', 'decyzję'], tone: 'net' }, { code: 'UDP 3799', lines: ['CoA do', 'przełącznika'], tone: 'net' }, { code: 'kwarantanna', lines: ['po kilku', 'sekundach'], tone: 'ok' }],
      note: 'Bez CoA laptop zostaje w VLAN 10.' }] },
    { plik: 'etapy', pytania: [31, 32, 33, 34, 35, 36, 74, 75, 95, 96], svg: ['przeplyw', {
      title: 'Jak włączyć NAC bez przestoju?',
      alt: 'Po kolei, grupami.',
      steps: [{ code: 'monitor', lines: ['patrzy,', 'nie blokuje'], tone: 'net' }, { code: 'low-impact', lines: ['DHCP i PXE', 'od razu'], tone: 'host' }, { code: 'closed', lines: ['tylko', 'EAPOL'], tone: 'ok' }, { code: 'od razu closed', lines: ['pół firmy', 'bez sieci'], tone: 'no' }],
      note: 'Każdy etap ma mieć datę końca.' }] },
    { plik: 'urlop', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Laptop po urlopie',
      alt: 'Certyfikat skończył się w szufladzie.',
      rows: [{ name: 'odnowienie w biurze', desc: 'nie wejdzie, żeby odnowić', tag: 'kwarantanna', tone: 'no' }, { name: 'przez VPN lub MDM', desc: 'odnowi się w domu', tag: 'działa', tone: 'ok' }],
      note: 'Kod 10 w logu: data, a nie wystawca.' }] },
    { plik: 'kwarantanna', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Co wolno w kwarantannie?',
      alt: 'Lista na porcie.',
      rows: [{ name: 'DHCP i DNS', desc: 'żeby w ogóle działać', tag: 'tak', tone: 'ok' }, { name: 'portal', desc: 'żeby się zgłosić', tag: 'tak', tone: 'ok' }, { name: 'serwery i internet', desc: 'wtedy to zwykła sieć', tag: 'nie', tone: 'no' }],
      note: 'Nazwa VLAN-u niczego nie zatrzymuje.' }] },
    { plik: 'aplikacja', pytania: [46, 47, 48, 97, 98], svg: ['warstwy', {
      title: '„Z tej sieci są tylko pracownicy”',
      alt: 'Aplikacja HR.',
      rows: [{ name: 'sprawdza adres', desc: 'podszyty też go ma', tag: 'wpuszcza', tone: 'no' }, { name: 'sprawdza użytkownika', desc: 'logowanie w aplikacji', tag: 'wie, kto to', tone: 'ok' }],
      note: 'Adres to podpowiedź, a nie tożsamość.' }] },
    { plik: 'ot', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Ponowne pytanie o tożsamość',
      alt: 'Ta sama przerwa, inna cena.',
      rows: [{ name: 'laptop', desc: 'nikt nie zauważy', tag: 'sekunda', tone: 'ok' }, { name: 'sterownik w hali', desc: 'linia staje', tag: 'przestój', tone: 'no' }],
      note: 'Hala potrzebuje własnej polityki.' }] },
    { plik: 'vlan40', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Zgoda jest, a sieci nie ma',
      alt: 'Drukarka na nowym piętrze.',
      steps: [{ code: 'RADIUS', lines: ['Accept,', 'VLAN 40'], tone: 'ok' }, { code: 'przełącznik', lines: ['nie ma', 'VLAN 40'], tone: 'no' }, { code: 'port', lines: ['nie', 'działa'], tone: 'no' }, { code: 'nazwa', lines: ['taka sama', 'wszędzie'], tone: 'ok' }],
      note: 'Skargę zapisze przełącznik, nie serwer.' }] },
    { plik: 'wczoraj', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Kto był wczoraj na porcie 12?',
      alt: 'Trzy miejsca.',
      rows: [{ name: 'lista sesji', desc: 'tylko ta chwila', tag: 'nie wie', tone: 'no' }, { name: 'accounting', desc: 'początek i koniec', tag: 'wie', tone: 'ok' }, { name: 'kopia w SIEM', desc: 'zostaje dłużej', tag: 'wie', tone: 'ok' }],
      note: 'Po fakcie nie da się tego dopisać.' }] },
    { plik: 'atrybuty', pytania: [61, 62, 63, 81, 82], svg: ['warstwy', {
      title: 'Co serwer mówi przełącznikowi?',
      alt: 'Odpowiedź dla laptopa Alice.',
      rows: [{ name: 'Tunnel-Type', desc: 'rodzaj przypisania', tag: 'VLAN', tone: 'net' }, { name: 'Tunnel-Medium-Type', desc: 'jaka sieć', tag: 'IEEE-802', tone: 'net' }, { name: 'Private-Group-Id', desc: 'numer VLAN', tag: '10', tone: 'ok' }, { name: 'Filter-Id', desc: 'nazwa listy reguł', tag: 'corp', tone: 'ok' }],
      note: 'Lista corp musi już być na przełączniku.' }] },
    { plik: 'mab', pytania: [68, 87, 99], svg: ['przeplyw', {
      title: 'Urządzenie, które nie odpowiada',
      alt: 'Od 802.1X do MAB.',
      steps: [{ code: 'przełącznik', lines: ['pyta', 'trzy razy'], tone: 'net' }, { code: 'drukarka', lines: ['nie zna', '802.1X'], tone: 'host' }, { code: 'MAB', lines: ['Call-Check', 'i MAC'], tone: 'net' }, { code: 'RADIUS', lines: ['zna MAC', 'VLAN 40'], tone: 'ok' }],
      note: 'Laptop umie odpowiedzieć, więc ma certyfikat.' }] },
    { plik: 'nieudane', pytania: [85, 86], svg: ['warstwy', {
      title: 'Zły certyfikat, a potem MAB',
      alt: 'Dokąd wolno wpuścić?',
      rows: [{ name: 'auth-fail VLAN', desc: 'osobne miejsce', tag: 'dobrze', tone: 'ok' }, { name: 'kwarantanna', desc: 'portal i nic więcej', tag: 'dobrze', tone: 'ok' }, { name: 'sieć firmowa', desc: 'bocznymi drzwiami', tag: 'nigdy', tone: 'no' }],
      note: 'Po odmowie nie może być szerzej.' }] },
  ],
  '06': [
    { plik: 'rura', pytania: [1, 2, 3, 71, 72, 87, 88, 89, 90], svg: ['warstwy', {
      title: 'Dwa łącza, jedna koparka',
      alt: 'MPLS i światłowód.',
      rows: [{ name: 'ta sama rura', desc: 'koparka przecina oba', tag: '158 min/rok', tone: 'no' }, { name: 'osobne trasy', desc: 'zostaje drugie', tag: '54 min/rok', tone: 'ok' }, { name: 'kabel i radio', desc: 'nie ma wspólnej rury', tag: 'bezpieczniej', tone: 'ok' }],
      note: 'Dwie faktury nie znaczą dwóch dróg.' }] },
    { plik: 'brownout', pytania: [4, 5, 6, 68, 69, 95], svg: ['warstwy', {
      title: 'Internet działa, ale słabo',
      alt: '10 minut pogorszenia.',
      rows: [{ name: 'stała droga', desc: 'głos zostaje na złym łączu', tag: '10 min', tone: 'no' }, { name: 'SD-WAN', desc: 'po 3 złych pomiarach', tag: '0,3 min', tone: 'ok' }],
      note: 'Strona poczeka, rozmowa nie.' }] },
    { plik: 'rundy', pytania: [7, 8, 9, 97, 98], svg: ['warstwy', {
      title: '200 zapytań na jeden ekran',
      alt: 'Liczy się droga, nie prędkość.',
      rows: [{ name: 'w centrali', desc: '200 × 0,3 ms', tag: '60 ms', tone: 'ok' }, { name: '1500 km dalej', desc: '200 × 22 ms', tag: '4,4 s', tone: 'no' }, { name: 'jedno zapytanie', desc: '1 × 22 ms', tag: '22 ms', tone: 'ok' }],
      note: 'Szybsze łącze nie skróci drogi.' }] },
    { plik: 'cgnat', pytania: [10, 11, 12, 78, 99, 100], svg: ['przeplyw', {
      title: 'Połączenie, o którym zapomniano',
      alt: 'Punkt na LTE.',
      steps: [{ code: 'baza', lines: ['połączenie', 'otwarte'], tone: 'net' }, { code: 'cisza', lines: ['kilka', 'minut'], tone: 'host' }, { code: 'operator', lines: ['usuwa', 'wpis'], tone: 'no' }, { code: 'odzew co 60 s', lines: ['wpis', 'zostaje'], tone: 'ok' }],
      note: 'Obie strony myślą, że wciąż działa.' }] },
    { plik: 'mathis', pytania: [13, 14, 15, 76, 77, 85, 86], svg: ['warstwy', {
      title: 'Ile wyciśnie jedno połączenie TCP?',
      alt: 'Łącza mają ponad 100 Mb/s.',
      rows: [{ name: 'światłowód', desc: '16 ms, 0,01% strat', tag: '88 Mb/s', tone: 'ok' }, { name: 'LTE', desc: '45 ms, 0,5% strat', tag: '4,4 Mb/s', tone: 'host' }, { name: 'satelita GEO', desc: '600 ms, 0,1% strat', tag: '0,7 Mb/s', tone: 'no' }],
      note: 'Szybsze łącze nic nie da, kilka strumieni tak.' }] },
    { plik: 'histereza', pytania: [16, 17, 18, 67, 96], svg: ['warstwy', {
      title: 'Kiedy zmienić łącze?',
      alt: 'Jak w termostacie.',
      rows: [{ name: 'po każdym pomiarze', desc: 'tam i z powrotem', tag: 'rwie się', tone: 'no' }, { name: 'odejście', desc: 'po 3 złych', tag: '30 s', tone: 'ok' }, { name: 'powrót', desc: 'po 6 dobrych', tag: '60 s', tone: 'ok' }],
      note: 'Powrót ma być trudniejszy niż odejście.' }] },
    { plik: 'saas', pytania: [19, 20, 21, 70], svg: ['przeplyw', {
      title: 'Dlaczego Microsoft 365 jest wolny?',
      alt: 'Droga przez centralę.',
      steps: [{ code: 'oddział', lines: ['wysyła', 'do centrali'], tone: 'net' }, { code: 'centrala', lines: ['firewall', 'dla wszystkich'], tone: 'no' }, { code: 'Microsoft', lines: ['dopiero', 'teraz'], tone: 'host' }, { code: 'ochrona w chmurze', lines: ['prosto', 'z oddziału'], tone: 'ok' }],
      note: 'Centrala ma blisko i nie widzi problemu.' }] },
    { plik: 'mpls', pytania: [22, 23, 24, 64, 79], svg: ['warstwy', {
      title: 'Czy MPLS szyfruje?',
      alt: 'Co widzi operator?',
      rows: [{ name: 'sam MPLS', desc: 'oddziela klientów', tag: 'czyta treść', tone: 'no' }, { name: 'MPLS i IPsec', desc: 'szyfrujesz sam', tag: 'nic', tone: 'ok' }],
      note: '„Prywatna” znaczy wydzielona, nie ukryta.' }] },
    { plik: 'router', pytania: [25, 26, 27, 73, 74, 92, 93, 94], svg: ['warstwy', {
      title: 'Ile minut bez sieci w roku?',
      alt: 'Trzy łącza.',
      rows: [{ name: 'jeden MPLS, router', desc: 'wszystko pojedyncze', tag: '315 min', tone: 'no' }, { name: '3 łącza, 1 router', desc: 'router to 52,6 z tego', tag: '53,6 min', tone: 'host' }, { name: '3 łącza, 2 routery', desc: 'nic pojedynczego', tag: '1,1 min', tone: 'ok' }],
      note: 'Czwarte łącze nic by nie zmieniło.' }] },
    { plik: 'sla', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kto ma rację?',
      alt: 'Reklamacja u operatora.',
      rows: [{ name: 'operator', desc: 'swój wykres', tag: 'dowód', tone: 'net' }, { name: 'Ty bez sond', desc: '„było wolno”', tag: 'wrażenie', tone: 'no' }, { name: 'Ty z sondami', desc: 'zapis z całego miesiąca', tag: 'dowód', tone: 'ok' }],
      note: 'Pomiaru z przeszłości nie zrobisz dziś.' }] },
    { plik: 'klasy', pytania: [31, 32, 33, 58, 59, 60], svg: ['warstwy', {
      title: 'Łącze pełne w poniedziałek o 9:00',
      alt: 'Kto pierwszy?',
      rows: [{ name: 'bez klas', desc: 'wygrywa, kto śle najwięcej', tag: 'ERP czeka', tone: 'no' }, { name: 'głos i ERP', desc: 'mają pierwszeństwo', tag: 'działa', tone: 'ok' }, { name: 'wideo i poprawki', desc: 'dostają resztę', tag: 'wolniej', tone: 'host' }],
      note: 'Średnia z tygodnia tego nie pokaże.' }] },
    { plik: 'nowy', pytania: [34, 35, 36, 55, 56, 57], svg: ['warstwy', {
      title: 'Oddział otwiera się za tydzień',
      alt: 'Co jest dostępne?',
      rows: [{ name: 'światłowód', desc: 'za trzy miesiące', tag: 'potem', tone: 'host' }, { name: 'LTE, 5G, LEO', desc: 'od pierwszego dnia', tag: 'teraz', tone: 'ok' }, { name: 'LTE po przyłączeniu', desc: 'zostaje jako zapas', tag: 'na awarię', tone: 'ok' }],
      note: 'Zasięg sprawdź w środku budynku.' }] },
    { plik: 'upload', pytania: [37, 38, 39], svg: ['warstwy', {
      title: '„1 Gb/s” z reklamy',
      alt: 'Zmierz w obie strony.',
      rows: [{ name: 'pobieranie', desc: 'to widać w reklamie', tag: '1000 Mb/s', tone: 'ok' }, { name: 'wysyłanie', desc: 'to widać w umowie', tag: 'np. 100 Mb/s', tone: 'no' }],
      note: 'Kopie i pliki lecą tą drugą drogą.' }] },
    { plik: 'adres', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Nowe łącze, a tunelu nie ma',
      alt: 'Internet przy tym działa.',
      steps: [{ code: 'nowe łącze', lines: ['inny', 'adres'], tone: 'host' }, { code: 'centrala', lines: ['zna', 'stary'], tone: 'no' }, { code: 'UDP 4500', lines: ['operator', 'blokuje?'], tone: 'no' }, { code: 'stały adres', lines: ['i NAT-T', 'działa'], tone: 'ok' }],
      note: 'Adres od 100.64 zdradza CGNAT.' }] },
    { plik: 'fizyka', pytania: [43, 44, 45, 62, 81, 82], svg: ['warstwy', {
      title: 'Ile trwa sama droga tam i z powrotem?',
      alt: 'Światłowód, 5 µs na kilometr.',
      rows: [{ name: '300 km', desc: '45 rund w 200 ms', tag: '4,4 ms', tone: 'ok' }, { name: '1500 km', desc: '9 rund', tag: '22 ms', tone: 'host' }, { name: '7000 km', desc: 'jedna runda', tag: '103 ms', tone: 'no' }],
      note: 'Światła nie przyspieszysz, możesz pytać rzadziej.' }] },
    { plik: 'warianty', pytania: [46, 47, 48, 75, 91], svg: ['warstwy', {
      title: 'Który wariant dla 5 oddziałów?',
      alt: 'Cena i przestój w roku.',
      rows: [{ name: 'A: sam MPLS', desc: '24 zł za Mb/s', tag: '315 min', tone: 'no' }, { name: 'C: trzy łącza', desc: '1,28 zł za Mb/s', tag: '54 min', tone: 'host' }, { name: 'D: C i drugi router', desc: '1,39 zł za Mb/s', tag: '1 min', tone: 'ok' }],
      note: 'Najtańszy nie znaczy najlepszy.' }] },
    { plik: 'orkiestrator', pytania: [49, 50, 51, 65, 66, 80], svg: ['warstwy', {
      title: 'Jedno konto, wszystkie oddziały',
      alt: 'Panel SD-WAN.',
      rows: [{ name: 'samo hasło', desc: 'ktoś zmienia politykę', tag: 'wszędzie', tone: 'no' }, { name: 'drugi składnik', desc: 'samo hasło nie wystarczy', tag: 'chroni', tone: 'ok' }, { name: 'alarm przy zmianie', desc: 'widać od razu', tag: 'minuty', tone: 'ok' }],
      note: 'Routery wykonują każdy rozkaz z panelu.' }] },
    { plik: 'satelita', pytania: [52, 53, 54, 61, 63, 83, 84], svg: ['warstwy', {
      title: 'Rozmowa przez satelitę',
      alt: 'Wolno 150 ms w jedną stronę.',
      rows: [{ name: 'GEO, 35 786 km', desc: 'samo światło', tag: '239 ms', tone: 'no' }, { name: 'LEO, 550 km', desc: 'samo światło', tag: '4 ms', tone: 'ok' }],
      note: 'Lepszy kodek nie skróci drogi.' }] },
  ],
  '07': [
    { plik: 'kabel', pytania: [1, 2, 3, 66, 81, 82], svg: ['warstwy', {
      title: 'Co widać na kablu?',
      alt: 'To samo żądanie.',
      rows: [{ name: 'bez tunelu', desc: 'login, hasło, rachunek', tag: 'wszystko', tone: 'no' }, { name: 'GRE', desc: 'zapakowane, nie ukryte', tag: 'wszystko', tone: 'no' }, { name: 'WireGuard', desc: 'UDP między końcami', tag: 'nic', tone: 'ok' }],
      note: 'Base64 to zapis, a nie szyfr.' }] },
    { plik: 'mtu', pytania: [4, 5, 6, 7, 8, 9, 80], svg: ['przeplyw', {
      title: 'Małe działa, duże wisi',
      alt: 'Tunel zabiera 80 bajtów.',
      steps: [{ code: 'pytanie', lines: ['małe,', 'przechodzi'], tone: 'ok' }, { code: 'odpowiedź', lines: ['1500,', 'nie mieści się'], tone: 'no' }, { code: 'komunikat ICMP', lines: ['firewall', 'go wycina'], tone: 'no' }, { code: 'MSS 1380', lines: ['obie strony', 'wiedzą'], tone: 'ok' }],
      note: 'Strona ucina się zawsze w tym samym miejscu.' }] },
    { plik: 'petla', pytania: [10, 11, 12, 79, 95], svg: ['przeplyw', {
      title: 'Tunel, który wysyła sam siebie',
      alt: 'Full tunnel bez wyjątku.',
      steps: [{ code: 'pakiet', lines: ['wchodzi', 'do wg0'], tone: 'net' }, { code: 'zaszyfrowany', lines: ['do centrali', 'przez wg0?'], tone: 'no' }, { code: 'znowu', lines: ['do', 'wg0'], tone: 'no' }, { code: 'trasa /32', lines: ['zwykłym', 'łączem'], tone: 'ok' }],
      note: 'Bardziej szczegółowa trasa wygrywa.' }] },
    { plik: 'allowed', pytania: [13, 14, 15, 74, 75, 93, 94], svg: ['warstwy', {
      title: 'Klucz się zgadza, a adres?',
      alt: 'AllowedIPs.',
      rows: [{ name: '10.99.0.2', desc: 'jest na liście', tag: 'przyjęty', tone: 'ok' }, { name: '10.99.0.50', desc: 'nie ma na liście', tag: 'odrzucony', tone: 'no' }, { name: 'lista 0.0.0.0/0', desc: 'może udawać każdego', tag: 'wszystko', tone: 'no' }],
      note: 'Przy wysyłaniu ta sama lista to trasy.' }] },
    { plik: 'natt', pytania: [16, 17, 18, 55, 56, 57, 62, 63, 64], svg: ['warstwy', {
      title: 'Co przejdzie przez NAT?',
      alt: 'NAT zmienia adresy i szuka portów.',
      rows: [{ name: 'AH', desc: 'podpisuje także adresy', tag: 'nie', tone: 'no' }, { name: 'samo ESP', desc: 'nie ma portów', tag: 'raczej nie', tone: 'host' }, { name: 'ESP w UDP 4500', desc: 'ma port', tag: 'tak', tone: 'ok' }],
      note: 'Uzgadnianie na UDP 500 udaje się mimo to.' }] },
    { plik: 'krypto', pytania: [19, 20, 21, 22, 23, 24, 97, 98], svg: ['warstwy', {
      title: 'Co zostawić w propozycjach?',
      alt: 'IPsec.',
      rows: [{ name: '3DES, grupa 2', desc: 'za słabe', tag: 'usuń', tone: 'no' }, { name: 'IKEv1 aggressive', desc: 'wysyła skrót hasła', tag: 'usuń', tone: 'no' }, { name: 'IKEv2, AES-GCM, PFS', desc: 'nowy klucz dla sesji', tag: 'zostaw', tone: 'ok' }],
      note: 'Jedna stara pozycja może kiedyś wygrać.' }] },
    { plik: 'dns', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Kto odpowie na nazwę firmową?',
      alt: 'Laptop w domu, split tunnel.',
      rows: [{ name: 'publiczny serwer', desc: 'poznaje nazwy z firmy', tag: 'wyciek', tone: 'no' }, { name: 'split DNS', desc: 'firmowe nazwy przez VPN', tag: 'w firmie', tone: 'ok' }],
      note: 'Sama nazwa też dużo mówi.' }] },
    { plik: 'split', pytania: [28, 29, 30, 77, 78, 96], svg: ['warstwy', {
      title: 'Laptop w dwóch sieciach',
      alt: 'Dokąd idzie ruch?',
      rows: [{ name: 'split', desc: 'internet prosto', tag: 'bez wglądu', tone: 'host' }, { name: 'full', desc: 'wszystko przez firmę', tag: 'wolniej', tone: 'host' }, { name: 'split z ochroną', desc: 'EDR i mały dostęp', tag: 'rozsądnie', tone: 'ok' }],
      note: 'Tunel jest szyfrowany w obu trybach.' }] },
    { plik: 'brama', pytania: [31, 32, 33, 49, 50, 51, 99], svg: ['warstwy', {
      title: 'Brama VPN w internecie',
      alt: 'Co ją otwiera?',
      rows: [{ name: 'dziura bez łatki', desc: 'omija logowanie', tag: 'łatka w dniach', tone: 'no' }, { name: 'samo hasło', desc: 'hasła wyciekają', tag: 'drugi składnik', tone: 'no' }, { name: 'klucz sprzętowy', desc: 'nie działa na podróbce', tag: 'chroni', tone: 'ok' }],
      note: 'Panel zarządzania schowaj przed internetem.' }] },
    { plik: 'klucze', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Jeden klucz na 20 laptopów',
      alt: 'Zginął jeden.',
      rows: [{ name: 'wspólny klucz', desc: 'wymiana na wszystkich', tag: '20', tone: 'no' }, { name: 'klucz na laptop', desc: 'skreślasz jeden', tag: '1', tone: 'ok' }],
      note: 'Przy wspólnym nie wiesz też, który to był.' }] },
    { plik: 'cisza', pytania: [37, 38, 39, 58, 59, 60], svg: ['przeplyw', {
      title: 'Tunel za NAT-em operatora',
      alt: 'Kilka minut ciszy.',
      steps: [{ code: 'oddział', lines: ['długo', 'milczy'], tone: 'host' }, { code: 'operator', lines: ['usuwa', 'wpis'], tone: 'no' }, { code: 'centrala', lines: ['nie może', 'się odezwać'], tone: 'no' }, { code: 'co 25 s', lines: ['mały', 'pakiet'], tone: 'ok' }],
      note: 'Interfejs jest „up” nawet bez drugiej strony.' }] },
    { plik: 'adresy', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Ten sam numer po obu stronach',
      alt: 'Gdzie jest 192.168.1.5?',
      rows: [{ name: 'w domu', desc: 'własna sieć jest bliżej', tag: 'tu trafi', tone: 'host' }, { name: 'w firmie', desc: 'pytanie nie wejdzie do tunelu', tag: 'nie trafi', tone: 'no' }, { name: 'osobne numery', desc: 'nie ma wątpliwości', tag: 'działa', tone: 'ok' }],
      note: 'Gdy nie da się zmienić: NAT na granicy.' }] },
    { plik: 'koperty', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Koperta w kopercie',
      alt: 'Ile zostaje dla poda?',
      rows: [{ name: 'łącze', desc: 'cały pakiet', tag: '1500', tone: 'net' }, { name: 'po WireGuard', desc: 'minus 80', tag: '1420', tone: 'net' }, { name: 'po VXLAN', desc: 'minus 50', tag: '1370', tone: 'ok' }],
      note: 'Każdy zespół liczy tylko swoją kopertę.' }] },
    { plik: 'zapas', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Padła brama w centrali',
      alt: 'Co z oddziałem?',
      rows: [{ name: 'jeden tunel', desc: 'nie ma drugiej drogi', tag: 'odcięty', tone: 'no' }, { name: 'dwa tunele i BGP', desc: 'drugi przejmuje sam', tag: 'działa', tone: 'ok' }],
      note: 'Zapas włączany ręcznie czeka na człowieka.' }] },
    { plik: 'dostep', pytania: [52, 53, 54, 100], svg: ['warstwy', {
      title: 'Zalogowany programista',
      alt: 'Dokąd wolno?',
      rows: [{ name: 'cała sieć', desc: 'także produkcja', tag: 'za dużo', tone: 'no' }, { name: 'podsieci testowe', desc: 'tyle, ile trzeba', tag: 'dobrze', tone: 'ok' }],
      note: 'Kto przejmie laptop, dostanie to samo.' }] },
    { plik: 'handshake', pytania: [61, 67, 68, 76, 83, 84], svg: ['przeplyw', {
      title: 'WireGuard: jedna runda',
      alt: 'UDP 51820.',
      steps: [{ code: '148 B', lines: ['„to ja”', 'z oddziału'], tone: 'net' }, { code: '92 B', lines: ['„zgoda”', 'z centrali'], tone: 'net' }, { code: 'dane', lines: ['od razu', 'szyfrowane'], tone: 'ok' }, { code: 'co 2 min', lines: ['nowe', 'klucze'], tone: 'ok' }],
      note: 'Same 148 bez 92: druga strona milczy.' }] },
    { plik: 'rozmiary', pytania: [69, 72, 85, 86, 87, 88], svg: ['warstwy', {
      title: 'Ping 100 bajtów w tunelu',
      alt: 'Co się dokłada?',
      rows: [{ name: 'ping z nagłówkami', desc: '100 + 8 + 20', tag: '128 B', tone: 'net' }, { name: 'WireGuard', desc: '16 + 16', tag: '160 B', tone: 'net' }, { name: 'na kablu', desc: 'UDP 8, IP 20', tag: '188 B', tone: 'ok' }],
      note: 'Krótsze pakiety są dopełniane do 16.' }] },
    { plik: 'liczby', pytania: [70, 71, 89, 90], svg: ['warstwy', {
      title: 'Skąd te liczby?',
      alt: 'Łącze 1500.',
      rows: [{ name: 'MTU wg0', desc: '1500 − 80', tag: '1420', tone: 'ok' }, { name: 'największy ping', desc: '1420 − 28', tag: '1392', tone: 'net' }, { name: 'największy MSS', desc: '1420 − 40', tag: '1380', tone: 'net' }],
      note: '80, bo koperta może być z IPv6.' }] },
    { plik: 'esp', pytania: [65, 73, 91, 92], svg: ['warstwy', {
      title: 'Pakiet 1400 bajtów w ESP',
      alt: 'Tryb tunelowy.',
      rows: [{ name: 'nowy nagłówek IP', desc: 'koperta', tag: '20', tone: 'net' }, { name: 'SPI, numer, IV', desc: '8 + 8', tag: '16', tone: 'net' }, { name: 'wyrównanie i podpis', desc: '4 + 16', tag: '20', tone: 'net' }, { name: 'razem', desc: 'z NAT-T jeszcze 8', tag: '1456 B', tone: 'ok' }],
      note: 'Stary pakiet jest w środku w całości.' }] },
  ],
  '08': [
    { plik: 'mtu', pytania: [1, 2, 3, 70, 71, 87, 88], svg: ['przeplyw', {
      title: 'Dlaczego duże odpowiedzi giną?',
      alt: 'Pod 1500, nakładka 1450.',
      steps: [{ code: '/health', lines: ['200 B', 'przechodzi'], tone: 'ok' }, { code: 'duży JSON', lines: ['1500 B', 'wychodzi z poda'], tone: 'net' }, { code: 'most', lines: ['mieści', '1450'], tone: 'no' }, { code: 'cisza', lines: ['brak', 'komunikatu'], tone: 'no' }],
      note: 'Most nie umie napisać „za duże”.' }] },
    { plik: 'naprawa', pytania: [72, 89, 90], svg: ['warstwy', {
      title: 'Dwie naprawy MTU',
      alt: 'Największy ping w nakładce.',
      rows: [{ name: 'nic nie robisz', desc: 'host 1500, nakładka 1450', tag: '1422', tone: 'no' }, { name: 'mniejsze paczki', desc: 'host 1450', tag: '1422', tone: 'ok' }, { name: 'szersza droga', desc: 'pod spodem 9000', tag: '1472', tone: 'ok' }],
      note: 'W cudzej chmurze zostaje pierwsza naprawa.' }] },
    { plik: 'vni', pytania: [4, 5, 6, 63, 64, 83, 84], svg: ['warstwy', {
      title: 'Ta sama podsieć, inne VNI',
      alt: '172.16.10.0/24.',
      rows: [{ name: 'VNI 10010', desc: 'h1 i h2', tag: 'słyszą się', tone: 'ok' }, { name: 'VNI 10020', desc: 'h3 pyta tylko u siebie', tag: 'cisza', tone: 'no' }, { name: 'brama', desc: 'łączy obie sieci', tag: 'z regułami', tone: 'net' }],
      note: 'VNI: 16,7 mln sieci. VLAN: 4094.' }] },
    { plik: 'slonie', pytania: [7, 8, 9, 80, 95, 96], svg: ['warstwy', {
      title: 'Cztery drogi i cztery słonie',
      alt: 'Kopie bazy po 40 Gb/s.',
      rows: [{ name: 'droga 1', desc: 'dwa słonie', tag: '82,4 Gb/s', tone: 'no' }, { name: 'droga 2', desc: 'jeden słoń', tag: '42,6 Gb/s', tone: 'host' }, { name: 'droga 3', desc: 'sama drobnica', tag: '2,6 Gb/s', tone: 'ok' }, { name: 'droga 4', desc: 'jeden słoń', tag: '42,4 Gb/s', tone: 'host' }],
      note: 'Hasz nie wie, że przepływ jest wielki.' }] },
    { plik: 'nadsub', pytania: [10, 11, 12, 67, 91, 92], svg: ['warstwy', {
      title: 'Ile wejdzie, a ile wyjdzie?',
      alt: '48 serwerów po 25 Gb/s.',
      rows: [{ name: '4 spine', desc: '1200 w dół, 400 w górę', tag: '3:1', tone: 'host' }, { name: '6 spine', desc: '600 w górę', tag: '2:1', tone: 'ok' }, { name: '12 spine', desc: '1200 w górę', tag: '1:1', tone: 'ok' }],
      note: 'Spark potrafi wysyłać ze wszystkich naraz.' }] },
    { plik: 'stp', pytania: [13, 14, 15, 68, 99, 100], svg: ['warstwy', {
      title: 'Dwa łącza w górę. Ile pracuje?',
      alt: 'Stare i nowe centrum danych.',
      rows: [{ name: 'STP', desc: 'drugie czeka w rezerwie', tag: '50%', tone: 'no' }, { name: 'ECMP', desc: 'oba naraz', tag: '100%', tone: 'ok' }, { name: 'awaria 1 z 4 spine', desc: 'reszta przejmuje', tag: '75%', tone: 'host' }],
      note: 'Samo wyłączenie STP zrobi pętlę.' }] },
    { plik: 'evpn', pytania: [16, 17, 18, 76, 85, 86], svg: ['warstwy', {
      title: 'Skąd wiadomo, gdzie jest h2?',
      alt: 'Dwa sposoby.',
      rows: [{ name: 'flood-and-learn', desc: 'pyta wszystkich', tag: 'hałas', tone: 'no' }, { name: 'EVPN', desc: 'VTEP-y same się informują', tag: 'od razu', tone: 'ok' }],
      note: 'W laboratorium działał pierwszy sposób.' }] },
    { plik: 'strefy', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Usługa tu, baza tam',
      alt: 'Chmura, dwie strefy.',
      rows: [{ name: 'ta sama strefa', desc: 'blisko', tag: 'zwykle gratis', tone: 'ok' }, { name: 'inna strefa', desc: '1–2 ms na każde pytanie', tag: 'płatne', tone: 'no' }],
      note: 'Drugą strefę zostaw na awarię.' }] },
    { plik: 'icmp', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Wiadomość, której zabroniono',
      alt: 'ICMP typ 3, kod 4.',
      steps: [{ code: 'nadawca', lines: ['śle', '1500 B'], tone: 'net' }, { code: 'router', lines: ['„za duże,', 'wyślij 1400”'], tone: 'host' }, { code: 'ACL', lines: ['wyrzuca', 'wiadomość'], tone: 'no' }, { code: 'przepuszczone', lines: ['nadawca', 'zmniejsza'], tone: 'ok' }],
      note: 'W IPv6 to samo: Packet Too Big.' }] },
    { plik: 'koperta', pytania: [25, 26, 27, 61, 77, 81, 82], svg: ['warstwy', {
      title: 'Koperta VXLAN',
      alt: 'Co widać na spine?',
      rows: [{ name: 'na wierzchu', desc: 'adresy VTEP', tag: '10.0.1.1', tone: 'net' }, { name: 'w środku', desc: 'prawdziwe adresy', tag: '172.16.10.1', tone: 'ok' }, { name: 'dodatek', desc: '14 + 20 + 8 + 8', tag: '50 B', tone: 'host' }],
      note: 'Filtr na adres poda szuka na wierzchu.' }] },
    { plik: 'entropia', pytania: [28, 29, 30, 69, 93, 98], svg: ['warstwy', {
      title: 'Cztery drogi, a ruch na jednej',
      alt: 'Port źródłowy koperty.',
      rows: [{ name: 'stały numer', desc: 'wszystko wygląda tak samo', tag: '1 droga', tone: 'no' }, { name: 'z wnętrza przepływu', desc: 'każdy przepływ inny', tag: '4 drogi', tone: 'ok' }, { name: 'losowy co pakiet', desc: 'miesza kolejność', tag: 'TCP zwalnia', tone: 'no' }],
      note: 'Jeden przepływ, zawsze jedna droga.' }] },
    { plik: 'leaf', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Nowy przełącznik bez sieci',
      alt: 'show bgp summary.',
      rows: [{ name: 'Active', desc: 'nadal próbuje', tag: 'brak sesji', tone: 'no' }, { name: 'Established', desc: 'zna sąsiadów', tag: 'działa', tone: 'ok' }],
      note: 'Każdy leaf twórz z tego samego wzoru.' }] },
    { plik: 'kontroler', pytania: [34, 35, 36, 74, 75], svg: ['warstwy', {
      title: 'Padł kontroler SDN',
      alt: 'Co przestaje działać?',
      rows: [{ name: 'nowe polityki', desc: 'nie ma kto wydać rozkazu', tag: 'stoi', tone: 'no' }, { name: 'ruch pakietów', desc: 'według ostatnich rozkazów', tag: 'płynie', tone: 'ok' }],
      note: 'Trzy sztuki kontrolera zamiast jednej.' }] },
    { plik: 'brama', pytania: [37, 38, 39, 46, 47, 48], svg: ['warstwy', {
      title: 'Dwie osobne sieci i brama',
      alt: 'Czy VNI to zapora?',
      rows: [{ name: 'samo VNI', desc: 'bezpośrednio się nie widzą', tag: 'oddziela', tone: 'host' }, { name: 'brama bez reguł', desc: 'łączy je z powrotem', tag: 'wszystko wolno', tone: 'no' }, { name: 'brama z regułami', desc: 'tylko to, co trzeba', tag: 'zapora', tone: 'ok' }],
      note: 'Dwóch klientów z 10.0.0.0/24: osobne VRF.' }] },
    { plik: 'podwojnie', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Pod w maszynie w chmurze',
      alt: 'Ile kopert?',
      rows: [{ name: 'VXLAN w CNI', desc: 'chmura pakuje drugi raz', tag: 'dwie', tone: 'no' }, { name: 'adresy z VPC', desc: 'pod ma prawdziwy adres', tag: 'jedna', tone: 'ok' }],
      note: 'Adresów z VPC ubywa wtedy szybciej.' }] },
    { plik: 'udp', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Datagram większy niż droga',
      alt: 'UDP nie pilnuje tego za Ciebie.',
      rows: [{ name: '3000 B', desc: 'trzy kawałki, każdy ważny', tag: 'gubi się całość', tone: 'no' }, { name: '1200 B', desc: 'mieści się wszędzie', tag: 'w całości', tone: 'ok' }],
      note: 'Na laptopie z 1500 błędu nie widać.' }] },
    { plik: 'kolejka', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Średnia dobra, p99 zły',
      alt: 'Zator na jedną sekundę.',
      rows: [{ name: 'wykres co 5 minut', desc: '40% zajętości', tag: 'nic nie widać', tone: 'no' }, { name: 'liczniki kolejek', desc: 'ile czekało i odpadło', tag: 'widać', tone: 'ok' }],
      note: 'Większy bufor tylko wydłuża kolejkę.' }] },
    { plik: 'chmura', pytania: [52, 53, 54, 78, 79], svg: ['warstwy', {
      title: 'Kto łata system?',
      alt: 'Trzy modele.',
      rows: [{ name: 'IaaS', desc: 'dostajesz maszynę', tag: 'Ty', tone: 'no' }, { name: 'PaaS', desc: 'dostajesz bazę', tag: 'dostawca', tone: 'ok' }, { name: 'SaaS', desc: 'dostajesz aplikację', tag: 'dostawca', tone: 'ok' }],
      note: 'Dane i uprawnienia są zawsze Twoje.' }] },
    { plik: 'firewall', pytania: [55, 56, 57, 97], svg: ['warstwy', {
      title: 'Rozmowa dwóch sąsiadów',
      alt: 'Gdzie stoi kontrola?',
      rows: [{ name: 'jeden firewall', desc: 'wszyscy przez jedne drzwi', tag: 'zator', tone: 'no' }, { name: 'przy każdym serwerze', desc: 'rośnie razem z siecią', tag: 'bez zatoru', tone: 'ok' }],
      note: 'Tak działa security group w chmurze.' }] },
    { plik: 'sciezka', pytania: [65, 66, 73, 94], svg: ['przeplyw', {
      title: 'Z szafy 1 do szafy 3',
      alt: 'Zawsze tyle samo.',
      steps: [{ code: 'serwer', lines: ['szafa 1', 'wysyła'], tone: 'net' }, { code: 'leaf 1', lines: ['w górę', 'skok 1'], tone: 'net' }, { code: 'spine', lines: ['w dół', 'skok 2'], tone: 'net' }, { code: 'leaf 3', lines: ['szafa 3', 'odbiera'], tone: 'ok' }],
      note: 'Spine nie muszą się łączyć ze sobą.' }] },
  ],
  '09': [
    { plik: 'kolejka', pytania: [1, 2, 3, 69, 70, 71, 72, 85, 86], svg: ['warstwy', {
      title: 'Głos przy zapchanym łączu',
      alt: '10 Mb/s i cztery duże pobierania.',
      rows: [{ name: 'jedna kolejka', desc: '998 pakietów przed głosem', tag: '978 ms', tone: 'no' }, { name: 'pas dla głosu', desc: 'omija kolejkę', tag: '0,1 ms', tone: 'ok' }, { name: 'fq_codel', desc: 'kolejka tylko 10 pakietów', tag: '1,1 ms', tone: 'ok' }],
      note: 'Pobieranie wszędzie tak samo szybkie: 9,4 Mb/s.' }] },
    { plik: 'bufor', pytania: [4, 5, 6, 68, 73, 81, 82], svg: ['przeplyw', {
      title: 'Skąd sekunda opóźnienia?',
      alt: 'Bufor na 1000 pakietów.',
      steps: [{ code: 'TCP', lines: ['nic nie', 'ginie'], tone: 'net' }, { code: 'więc śle', lines: ['coraz', 'więcej'], tone: 'host' }, { code: 'bufor', lines: ['1000 ×', '1,21 ms'], tone: 'no' }, { code: 'czekanie', lines: ['ponad', 'sekunda'], tone: 'no' }],
      note: 'Większy bufor to tylko dłuższa kolejka.' }] },
    { plik: 'gdzie', pytania: [7, 8, 9, 77, 99], svg: ['warstwy', {
      title: 'Gdzie stoi kolejka?',
      alt: 'Port 1 Gb/s, łącze 100 Mb/s.',
      rows: [{ name: 'wysyłasz 1 Gb/s', desc: 'kolejka u operatora', tag: 'nic nie możesz', tone: 'no' }, { name: 'wysyłasz 95 Mb/s', desc: 'kolejka u Ciebie', tag: 'działają reguły', tone: 'ok' }],
      note: 'Reguły układają tylko to, co czeka u Ciebie.' }] },
    { plik: 'zaufanie', pytania: [10, 11, 12, 78, 95, 96], svg: ['warstwy', {
      title: 'Kto może napisać „pilne”?',
      alt: 'Etykieta EF.',
      rows: [{ name: 'telefon', desc: 'do 100 kb/s', tag: 'wierzymy', tone: 'ok' }, { name: 'komputer', desc: 'zeruj albo sprawdź', tag: 'nie wierzymy', tone: 'no' }, { name: 'serwer firmy', desc: 'pod kontrolą', tag: 'wierzymy', tone: 'ok' }],
      note: 'Gdy wszyscy są pilni, nikt nie jest.' }] },
    { plik: 'limit', pytania: [13, 14, 15, 75, 87, 88, 100], svg: ['warstwy', {
      title: 'Ile rozmów mieści się w 1 Mb/s?',
      alt: 'Jedna to 95,2 kb/s na kablu.',
      rows: [{ name: '10 rozmów', desc: '952 kb/s', tag: 'mieszczą się', tone: 'ok' }, { name: '12 rozmów', desc: '1142 kb/s', tag: 'trochę ginie', tone: 'no' }, { name: 'bez limitu', desc: 'ktoś zajmie wszystko', tag: 'głodzi resztę', tone: 'no' }],
      note: 'Sam dźwięk to 64, reszta to opakowanie.' }] },
    { plik: 'wiadro', pytania: [16, 17, 18, 67, 93, 94], svg: ['warstwy', {
      title: 'Zryw 60 000 bajtów',
      alt: 'Wolno 2 Mb/s, wiadro 15 000.',
      rows: [{ name: 'policing', desc: 'przepuszcza 27 000', tag: 'ginie 33 000', tone: 'no' }, { name: 'shaping', desc: 'przepuszcza wszystko', tag: '+132 ms', tone: 'ok' }],
      note: 'U Ciebie pakiet poczeka, u operatora zginie.' }] },
    { plik: 'wideo', pytania: [19, 20, 21, 28, 29, 30], svg: ['warstwy', {
      title: 'Do której klasy wideo?',
      alt: 'Łącze jest pełne.',
      rows: [{ name: 'domyślna', desc: 'walczy z aktualizacją', tag: 'zamiera', tone: 'no' }, { name: 'EF, razem z głosem', desc: 'zajmuje pas głosu', tag: 'rwie rozmowy', tone: 'no' }, { name: 'AF41', desc: 'ma swój kawałek', tag: 'działa', tone: 'ok' }],
      note: 'Aktualizacje oznacz jako CS1.' }] },
    { plik: 'znika', pytania: [22, 23, 24], svg: ['przeplyw', {
      title: 'Kto zdjął etykietę?',
      alt: 'tcpdump po obu stronach.',
      steps: [{ code: 'aplikacja', lines: ['ustawia', '0xb8'], tone: 'ok' }, { code: 'Twój router', lines: ['wysyła', '0xb8'], tone: 'ok' }, { code: 'operator', lines: ['zeruje', '0x0'], tone: 'no' }, { code: 'druga strona', lines: ['dostaje', '0x0'], tone: 'no' }],
      note: 'Musi to być w umowie z operatorem.' }] },
    { plik: 'system', pytania: [25, 26, 27, 79], svg: ['warstwy', {
      title: 'Ten sam kod Javy',
      alt: 'setTrafficClass(0xB8).',
      rows: [{ name: 'Linux', desc: 'działa od razu', tag: 'tos 0xb8', tone: 'ok' }, { name: 'Windows', desc: 'bez błędu i bez skutku', tag: 'tos 0x0', tone: 'no' }, { name: 'Windows i GPO', desc: 'polityka systemu', tag: 'tos 0xb8', tone: 'ok' }],
      note: 'Podaj 0xB8, a nie 46.' }] },
    { plik: 'klasy', pytania: [31, 32, 33, 62, 65], svg: ['warstwy', {
      title: 'Ile klas wystarczy?',
      alt: 'Od najpilniejszej.',
      rows: [{ name: 'EF, 46', desc: 'głos', tag: 'pierwszy', tone: 'ok' }, { name: 'AF41, 34', desc: 'wideo', tag: 'ma swoje', tone: 'net' }, { name: 'AF21, 18', desc: 'aplikacje', tag: 'ma swoje', tone: 'net' }, { name: 'CS1, 8', desc: 'kopie, aktualizacje', tag: 'ustępuje', tone: 'host' }],
      note: 'Czternastu nikt nie zapamięta.' }] },
    { plik: 'kierunek', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Centrala słyszy przerwy',
      alt: 'Reguły działają przy wysyłaniu.',
      rows: [{ name: 'centrala → oddział', desc: 'reguły są', tag: 'słychać', tone: 'ok' }, { name: 'oddział → centrala', desc: 'reguł brak', tag: 'rwie się', tone: 'no' }],
      note: 'Każda strona układa to, co wysyła.' }] },
    { plik: 'radio', pytania: [37, 38, 39, 80], svg: ['warstwy', {
      title: 'Ostatnie metry w powietrzu',
      alt: 'Telefon na Wi-Fi.',
      rows: [{ name: 'bez WMM', desc: 'wszyscy czekają tak samo', tag: 'rwie się', tone: 'no' }, { name: 'WMM', desc: 'głos czeka krócej', tag: 'słychać', tone: 'ok' }],
      note: 'Sprawdź, czy EF trafia do głosu, nie wideo.' }] },
    { plik: 'retransmisje', pytania: [40, 41, 42, 76, 91, 92], svg: ['warstwy', {
      title: 'Więcej powtórek, a lepiej?',
      alt: 'FIFO i fq_codel.',
      rows: [{ name: 'FIFO', desc: '402 powtórki', tag: '978 ms', tone: 'no' }, { name: 'fq_codel', desc: '797 powtórek', tag: '1,1 ms', tone: 'ok' }],
      note: 'Prędkość w obu przypadkach ok. 9,4 Mb/s.' }] },
    { plik: 'tlo', pytania: [43, 44, 45, 97, 98], svg: ['warstwy', {
      title: 'Replikacja w godzinach pracy',
      alt: 'Jak ma ustąpić?',
      rows: [{ name: 'bez etykiety', desc: 'stoi razem z ludźmi', tag: 'przeszkadza', tone: 'no' }, { name: 'CS1', desc: 'jedzie, gdy jest miejsce', tag: 'ustępuje', tone: 'ok' }, { name: 'limit w aplikacji', desc: 'działa w każdej sieci', tag: 'ustępuje', tone: 'ok' }],
      note: 'W Javie: setTrafficClass(0x20).' }] },
    { plik: 'tunel', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Etykieta w zaklejonej kopercie',
      alt: 'Router czyta tylko wierzch.',
      rows: [{ name: 'EF tylko w środku', desc: 'pilnego nie widać', tag: 'czeka', tone: 'no' }, { name: 'EF także na wierzchu', desc: 'treść nadal tajna', tag: 'jedzie', tone: 'ok' }],
      note: 'Przepisz, zanim zaszyfrujesz.' }] },
    { plik: 'test', pytania: [49, 50, 51], svg: ['warstwy', {
      title: '„Test QoS wypadł dobrze”',
      alt: 'Ile było ruchu?',
      rows: [{ name: 'puste łącze', desc: 'każdy jedzie szybko', tag: 'nic nie mówi', tone: 'no' }, { name: 'zapchane łącze', desc: 'widać, kto pierwszy', tag: 'prawdziwy wynik', tone: 'ok' }],
      note: 'Zrób to poza godzinami pracy.' }] },
    { plik: 'jitter', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Średnio 20 ms, a rozmowa zła',
      alt: 'Dwie rozmowy.',
      rows: [{ name: '19, 20, 21 ms', desc: 'równo', tag: 'słychać', tone: 'ok' }, { name: '5, 5, 50 ms', desc: 'raz tak, raz tak', tag: 'rwie się', tone: 'no' }],
      note: 'Obie mają tę samą średnią.' }] },
    { plik: 'poziom', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Do ilu zwalniać?',
      alt: 'Łącze 100 Mb/s.',
      rows: [{ name: '80 Mb/s', desc: 'co piąty megabit stoi', tag: 'za mało', tone: 'host' }, { name: '90–95 Mb/s', desc: 'kolejka u Ciebie', tag: 'dobrze', tone: 'ok' }, { name: '100 Mb/s', desc: 'kolejka wraca do operatora', tag: 'za dużo', tone: 'no' }],
      note: 'Podnoś, aż zacznie rosnąć opóźnienie.' }] },
    { plik: 'ecn', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Jak powiedzieć „zwolnij”?',
      alt: 'Kolejka zaczyna rosnąć.',
      rows: [{ name: 'bez ECN', desc: 'wyrzuca pakiet', tag: 'powtórka', tone: 'host' }, { name: 'z ECN', desc: 'zaznacza pakiet', tag: 'bez powtórki', tone: 'ok' }],
      note: 'Obie strony muszą się na to umówić.' }] },
    { plik: 'bajt', pytania: [61, 63, 64, 89, 90], svg: ['warstwy', {
      title: 'Skąd 0xb8?',
      alt: 'Jeden bajt w nagłówku IP.',
      rows: [{ name: '6 bitów DSCP', desc: '46 × 4', tag: '184 = 0xb8', tone: 'ok' }, { name: '2 bity ECN', desc: 'maska 0xfc je pomija', tag: '0–3', tone: 'host' }],
      note: '0x2e to samo 46 bez przesunięcia.' }] },
    { plik: 'ramka', pytania: [74, 83, 84], svg: ['warstwy', {
      title: 'Jak długo wyjeżdża jedna ramka?',
      alt: '1514 bajtów.',
      rows: [{ name: '10 Mb/s', desc: 'głos może tyle czekać', tag: '1,21 ms', tone: 'host' }, { name: '100 Mb/s', desc: 'prawie nic', tag: '0,12 ms', tone: 'ok' }, { name: '1 Gb/s', desc: 'nic', tag: '0,012 ms', tone: 'ok' }],
      note: 'Ramki w drodze nikt nie przerywa.' }] },
  ],
  '10': [
    { plik: 'nakladanie', pytania: [1, 2, 3, 63, 64, 83, 84, 100], svg: ['przeplyw', {
      title: 'Dlaczego odpowiedź nie wraca?',
      alt: '10.20.5.0 w oddziale i w centrali.',
      steps: [{ code: 'telefon', lines: ['10.20.5.7', 'pyta'], tone: 'net' }, { code: 'tunel', lines: ['pytanie', 'dochodzi'], tone: 'ok' }, { code: 'centrala', lines: ['„to moja', 'sieć”'], tone: 'no' }, { code: 'odpowiedź', lines: ['zostaje', 'w centrali'], tone: 'no' }],
      note: 'Oddział ma brać tylko z 10.30.0.0/20.' }] },
    { plik: 'miejsca', pytania: [4, 5, 6, 7, 8, 9, 65, 66, 67, 81, 82], svg: ['warstwy', {
      title: 'Ile miejsc ma podsieć?',
      alt: 'Minus sieć, rozgłoszenie i brama.',
      rows: [{ name: '/28', desc: '16 kamer się nie zmieści', tag: '13', tone: 'no' }, { name: '/27', desc: '16 kamer', tag: '29', tone: 'ok' }, { name: '/26', desc: '104 laptopy się nie zmieszczą', tag: '61', tone: 'no' }, { name: '/25', desc: '104 laptopy', tag: '125', tone: 'ok' }],
      note: 'Licz urządzenia razy 1,3, a nie ludzi.' }] },
    { plik: 'vlan1', pytania: [10, 11, 12, 68, 80], svg: ['warstwy', {
      title: 'Zapomniany port',
      alt: 'Dokąd prowadzi?',
      rows: [{ name: 'zarząd w VLAN 1', desc: 'port ma go od początku', tag: 'do przełączników', tone: 'no' }, { name: 'zarząd w VLAN 99', desc: 'trzeba dostać dostęp', tag: 'donikąd', tone: 'ok' }],
      note: 'Mocne hasło nie schowa ekranu logowania.' }] },
    { plik: 'wifi', pytania: [13, 14, 15, 69], svg: ['warstwy', {
      title: 'Ktoś odszedł z firmy',
      alt: 'Czy wejdzie do Wi-Fi?',
      rows: [{ name: 'wspólne hasło', desc: 'nadal je pamięta', tag: 'tak', tone: 'no' }, { name: 'certyfikat', desc: 'skreślony jeden', tag: 'nie', tone: 'ok' }],
      note: 'Blokada konta nie zmieni wspólnego hasła.' }] },
    { plik: 'goscie', pytania: [16, 17, 18, 52, 53, 54, 70], svg: ['warstwy', {
      title: 'Sieć dla gości',
      alt: 'Dwa osobne pytania.',
      rows: [{ name: 'Open', desc: 'słychać za ścianą', tag: 'podsłuch', tone: 'no' }, { name: 'OWE', desc: 'szyfruje bez hasła', tag: 'cisza', tone: 'ok' }, { name: 'permit any', desc: 'widać drukarki', tag: 'do firmy', tone: 'no' }, { name: 'zakaz prywatnych', desc: 'reszta dozwolona', tag: 'do internetu', tone: 'ok' }],
      note: 'Sprawdź to, łącząc się jak gość.' }] },
    { plik: 'kanaly', pytania: [19, 20, 21, 71, 85, 86], svg: ['warstwy', {
      title: 'Piętro 1 w wersji v1',
      alt: '6, 11, 3, 1.',
      rows: [{ name: '3 obok 1', desc: '10 MHz odstępu', tag: 'zakłóca', tone: 'no' }, { name: '3 i 6', desc: '15 MHz odstępu', tag: 'zakłóca', tone: 'no' }, { name: 'po zmianie na 1', desc: 'sąsiedzi mają 11 i 6', tag: 'spokój', tone: 'ok' }],
      note: 'Potrzeba ponad 20 MHz.' }] },
    { plik: 'poe', pytania: [22, 23, 24, 72, 73, 87, 88], svg: ['warstwy', {
      title: 'Czy starczy prądu z przełącznika?',
      alt: 'Potrzeba 1302 W.',
      rows: [{ name: 'v1: jeden', desc: 'brakuje 932 W', tag: '370 W', tone: 'no' }, { name: 'jeden większy', desc: 'brakuje 562 W', tag: '740 W', tone: 'no' }, { name: 'v2: dwa większe', desc: 'zostaje 178 W', tag: '1480 W', tone: 'ok' }],
      note: 'Ostatnio podłączone zostają bez prądu.' }] },
    { plik: 'ups', pytania: [25, 26, 27, 74, 89, 90], svg: ['warstwy', {
      title: 'O czym zapomniał rachunek UPS?',
      alt: 'Prąd wychodzi też kablami.',
      rows: [{ name: 'sama szafa', desc: '1300 z 1350 W', tag: '96%', tone: 'host' }, { name: 'szafa i PoE', desc: '2211 z 1350 W', tag: '164%', tone: 'no' }, { name: 'v2', desc: '2211 z 4500 W', tag: '49%', tone: 'ok' }],
      note: 'Telefony i Wi-Fi piją prąd przez przełącznik.' }] },
    { plik: 'wan', pytania: [28, 29, 30, 75, 91, 92], svg: ['warstwy', {
      title: 'Ile minut bez sieci w roku?',
      alt: 'Cel: 52,6.',
      rows: [{ name: 'v1', desc: 'wspólna rura, jeden router', tag: '160 min', tone: 'no' }, { name: 'v2', desc: 'osobne drogi, 5G, dwa routery', tag: '2 sekundy', tone: 'ok' }],
      note: 'Szybkość łącza niczego tu nie zmienia.' }] },
    { plik: 'mtu', pytania: [31, 32, 33, 76, 93, 94, 99], svg: ['warstwy', {
      title: 'Mały ekran działa, raport wisi',
      alt: 'Szyfrowanie dokłada 64 bajty.',
      rows: [{ name: 'MTU 1500', desc: '1500 + 64 = 1564', tag: 'nie mieści się', tone: 'no' }, { name: 'MTU 1400', desc: '1400 + 64 = 1464', tag: 'mieści się', tone: 'ok' }, { name: 'MSS 1360', desc: '1400 − 40', tag: 'TCP o tym wie', tone: 'ok' }],
      note: 'Zwykły ping jest mały i zawsze przejdzie.' }] },
    { plik: 'glos', pytania: [34, 35, 36, 77, 95], svg: ['warstwy', {
      title: '12 rozmów po 95,2 kb/s',
      alt: 'Razem 1142 kb/s.',
      rows: [{ name: 'v1: 1000', desc: 'odpada z każdej po trochu', tag: 'rwie się', tone: 'no' }, { name: 'v2: 1500', desc: 'jest zapas', tag: 'słychać', tone: 'ok' }],
      note: 'Łącze może być przy tym w połowie puste.' }] },
    { plik: 'shaping', pytania: [37, 38, 39, 78], svg: ['warstwy', {
      title: 'Port 1 Gb/s, łącze 100 Mb/s',
      alt: 'Gdzie stoi kolejka?',
      rows: [{ name: 'bez zwalniania', desc: 'u operatora', tag: 'reguły bezradne', tone: 'no' }, { name: '95 Mb/s', desc: 'u nas', tag: 'reguły działają', tone: 'ok' }],
      note: 'Równe 100 odda kolejkę operatorowi.' }] },
    { plik: 'pilne', pytania: [40, 41, 42, 96], svg: ['warstwy', {
      title: 'Komu wierzyć, że jest pilny?',
      alt: 'Etykieta EF.',
      rows: [{ name: 'telefon', desc: 'ma powód', tag: 'tak', tone: 'ok' }, { name: 'laptop', desc: 'program sam ją ustawił', tag: 'nie', tone: 'no' }],
      note: 'Inaczej pas głosu zapełnią pliki.' }] },
    { plik: 'nac', pytania: [43, 44, 45, 46, 47, 48, 79, 97, 98], svg: ['warstwy', {
      title: 'Dokąd trafi podszyta drukarka?',
      alt: 'Adres przepisany z naklejki.',
      rows: [{ name: 'v1', desc: 'wszystkie laptopy', tag: 'VLAN 10', tone: 'no' }, { name: 'v2', desc: 'tylko serwer wydruku', tag: 'VLAN 30', tone: 'ok' }, { name: 'nieznany MAC', desc: 'może się tylko zgłosić', tag: 'VLAN 999', tone: 'ok' }],
      note: 'Domyślna odpowiedź to „nie znam, czekaj”.' }] },
    { plik: 'testy', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Ta sama aplikacja, dwa miejsca',
      alt: 'Skąd testować?',
      rows: [{ name: 'centrala', desc: 'blisko, bez tunelu', tag: 'działa', tone: 'host' }, { name: 'oddział', desc: 'tunel, MTU, opóźnienie', tag: 'raport wisi', tone: 'no' }],
      note: 'Odbiór rób tam, gdzie siedzą ludzie.' }] },
    { plik: 'spis', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Który port to kamera?',
      alt: 'Po roku.',
      rows: [{ name: 'w głowie kolegi', desc: 'kolega odszedł', tag: 'godziny', tone: 'no' }, { name: 'NetBox i naklejka', desc: 'poprawiane przy zmianie', tag: 'minuta', tone: 'ok' }],
      note: 'LLDP i tablica MAC pomogą odtworzyć spis.' }] },
    { plik: 'wynik', pytania: [61, 62], svg: ['warstwy', {
      title: 'Ta sama lista, dwie wersje',
      alt: '18 pytań do projektu.',
      rows: [{ name: 'v1, na szybko', desc: 'działa pierwszego dnia', tag: '2 z 18', tone: 'no' }, { name: 'v2, policzony', desc: 'działa po roku', tag: '18 z 18', tone: 'ok' }],
      note: 'Większość błędów wychodzi po miesiącach.' }] },
    { plik: 'ipsec', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Tunel wstał. Czy jest bezpieczny?',
      alt: 'Propozycje szyfrów.',
      rows: [{ name: '3DES, SHA1', desc: 'działa, ale za słabe', tag: 'usuń', tone: 'no' }, { name: 'AES-GCM, ECP', desc: 'po obu stronach', tag: 'zostaw', tone: 'ok' }],
      note: 'Stare „na wszelki wypadek” kiedyś wygra.' }] },
  ],
};
