module.exports = {
  '01': [
    { plik: 'autobus', pytania: [1, 2, 3, 66, 78, 96], svg: ['warstwy', {
      title: 'Autobus też jeździ co pięć minut',
      alt: 'Dwa regularne połączenia.',
      rows: [{ name: 'agent monitoringu', desc: 'odchylenie 0,01 s', tag: 'znany właściciel', tone: 'ok' }, { name: 'C2', desc: 'odchylenie 0,21 s', tag: 'zaraz po pliku', tone: 'no' }],
      note: 'O winie decyduje historia, a nie rytm.' }] },
    { plik: 'herbata', pytania: [4, 5, 6, 62, 70, 81, 92], svg: ['warstwy', {
      title: 'Na pudełku „herbata”',
      alt: 'Plik faktura_4471.pdf.',
      rows: [{ name: 'nazwa i nagłówek', desc: 'ktoś je po prostu wpisał', tag: 'PDF', tone: 'host' }, { name: 'pierwsze bajty', desc: '50 4B 03 04, czyli PK', tag: 'ZIP lub JAR', tone: 'no' }],
      note: 'Zajrzyj do środka, ale za szybą.' }] },
    { plik: 'cukierek', pytania: [7, 8, 9], svg: ['przeplyw', {
      title: 'Cukierek od nieznajomego',
      alt: 'Od pobrania do C2.',
      steps: [{ code: '45,1 s', lines: ['pobranie', 'pliku'], tone: 'no' }, { code: 'przerwa', lines: ['osiem', 'sekund'], tone: 'net' }, { code: '53,1 s', lines: ['nowa domena', 'i port 8443'], tone: 'no' }, { code: 'sprawdź', lines: ['ten sam adres', 'u innych'], tone: 'ok' }],
      note: 'To silny ślad, ale nie dowód uruchomienia.' }] },
    { plik: 'walizka', pytania: [10, 11, 12, 77, 95], svg: ['warstwy', {
      title: 'Szeptał, aż wyniósł walizkę',
      alt: 'Dziewięć połączeń z C2.',
      rows: [{ name: 'osiem połączeń', desc: 'szept', tag: 'około 1,8 kB', tone: 'host' }, { name: 'jedno połączenie', desc: 'walizka na zewnątrz', tag: '182 kB', tone: 'no' }],
      note: 'Wagę znasz, zawartości nie. Tak napisz w raporcie.' }] },
    { plik: 'sklep', pytania: [13, 14, 15, 61, 80], svg: ['warstwy', {
      title: 'Była w sklepie, ale nic nie kupiła',
      alt: 'Dwa laptopy i ta sama strona.',
      rows: [{ name: 'lap-marek', desc: 'otworzył i pobrał plik', tag: 'ofiara', tone: 'no' }, { name: 'lap-anna', desc: 'otworzyła stronę główną', tag: 'do sprawdzenia', tone: 'host' }],
      note: '„Do sprawdzenia” to nie „zainfekowany”.' }] },
    { plik: 'pokoj', pytania: [16, 17, 18, 64, 82], svg: ['warstwy', {
      title: 'Wczoraj w tym pokoju spał ktoś inny',
      alt: 'Adres i dzierżawa DHCP.',
      rows: [{ name: 'adres IP', desc: 'numer pokoju', tag: 'zmienia gościa', tone: 'host' }, { name: 'DHCP ACK z tej godziny', desc: 'księga meldunkowa', tag: 'nazwa i MAC', tone: 'ok' }],
      note: 'Dzisiejsza lista gości nic nie powie o wczoraj.' }] },
    { plik: 'buty', pytania: [19, 20, 21, 73, 83, 84], svg: ['warstwy', {
      title: 'Pytasz o numer buta bosą osobę',
      alt: '334 ramki z adresem C2 na 4059.',
      rows: [{ name: '!(ip.addr == X)', desc: 'wszystko oprócz tego adresu', tag: '3725', tone: 'ok' }, { name: 'ip.addr != X', desc: 'wypada ARP i IPv6', tag: '3672', tone: 'host' }, { name: 'any_ne', desc: 'prawie wszystko, także C2', tag: '4006', tone: 'no' }],
      note: '334 i 3725 daje 4059. Rachunek się zgadza.' }] },
    { plik: 'koperta', pytania: [22, 23, 24, 43, 44, 45, 67, 68], svg: ['warstwy', {
      title: 'Co widać na zaklejonej kopercie?',
      alt: 'TLS 1.3.',
      rows: [{ name: 'na kopercie', desc: 'SNI, adres, czas, waga', tag: 'widać', tone: 'ok' }, { name: 'w środku', desc: 'certyfikat, treść, nazwy plików', tag: 'nie widać', tone: 'no' }],
      note: 'Pracuj na tym, co jest na kopercie.' }] },
    { plik: 'listonosz', pytania: [25, 26, 27, 79], svg: ['warstwy', {
      title: 'Kartka „jestem listonoszem”',
      alt: 'User-Agent z labu.',
      rows: [{ name: 'nagłówek', desc: 'Java-http-client', tag: 'tylko napis', tone: 'host' }, { name: 'proces na laptopie', desc: 'uruchomiono curl', tag: 'prawda', tone: 'ok' }],
      note: 'Wpisać można cokolwiek.' }] },
    { plik: 'granat', pytania: [28, 29, 30, 74], svg: ['warstwy', {
      title: 'Czy to zabawka?',
      alt: 'Wyeksportowany plik.',
      rows: [{ name: 'otwarcie u siebie', desc: 'teraz są dwa laptopy do badania', tag: 'nigdy', tone: 'no' }, { name: 'skrót i typ', desc: 'bez uruchamiania', tag: 'najpierw', tone: 'ok' }, { name: 'piaskownica', desc: 'maszyna za szybą', tag: 'potem', tone: 'ok' }],
      note: 'Ostrożność to nie zabezpieczenie.' }] },
    { plik: 'biurko', pytania: [31, 32, 33, 75], svg: ['warstwy', {
      title: 'Zdjęcie biurka z hasłami',
      alt: 'Co wysłać na zewnątrz?',
      rows: [{ name: 'cały pcap', desc: 'ciasteczka, adresy, rozmowy', tag: 'zostaje w firmie', tone: 'no' }, { name: 'skrót pliku', desc: 'odcisk palca', tag: 'można', tone: 'ok' }],
      note: 'Usunięcie wpisu nie cofa pobrań.' }] },
    { plik: 'kartki', pytania: [34, 35, 36, 89, 93], svg: ['warstwy', {
      title: 'Książka z wyrwanymi kartkami',
      alt: '12% odrzuconych pakietów.',
      rows: [{ name: 'brak śladu', desc: 'może był na wyrwanej kartce', tag: 'nie wiadomo', tone: 'no' }, { name: 'dropped i luki TCP', desc: 'ile i których brakuje', tag: 'zapisz to', tone: 'ok' }],
      note: 'Napraw zbieranie, zanim znów będzie potrzebne.' }] },
    { plik: 'mleko', pytania: [37, 38, 39, 63], svg: ['warstwy', {
      title: 'Duża ciężarówka z mlekiem',
      alt: 'Najwięcej bajtów.',
      rows: [{ name: 'pierwsze miejsce', desc: '3242 kB, aktualizacja', tag: 'legalne', tone: 'ok' }, { name: 'drugie miejsce', desc: '241 kB, głównie w górę', tag: 'serwer C2', tone: 'no' }],
      note: 'Największe rzadko znaczy najgroźniejsze.' }] },
    { plik: 'zegary', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dwa zegary w dwóch krajach',
      alt: 'Różnica równo godziny.',
      rows: [{ name: 'SIEM', desc: 'czas UTC', tag: 'np. 12:00', tone: 'net' }, { name: 'Wireshark', desc: 'czas lokalny zimą', tag: 'np. 13:00', tone: 'host' }],
      note: 'Ustaw wszędzie UTC i sprawdź zegar czujnika.' }] },
    { plik: 'klucz', pytania: [46, 47, 48, 90], svg: ['warstwy', {
      title: 'W labie dostałeś klucz',
      alt: 'Treść rozmowy z C2.',
      rows: [{ name: 'lab', desc: 'klucze sesji zapisano do pliku', tag: 'treść widać', tone: 'ok' }, { name: 'produkcja', desc: 'kluczy nikt nie zapisuje', tag: 'zostaje laptop', tone: 'host' }],
      note: 'Laptop widział treść przed zaszyfrowaniem.' }] },
    { plik: 'paczka', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Droga pusta, a paczka idzie długo',
      alt: 'Zero retransmisji.',
      rows: [{ name: 'sieć', desc: 'nic nie ginie po drodze', tag: 'w porządku', tone: 'ok' }, { name: 'serwer', desc: 'od pytania do odpowiedzi', tag: 'zmierz', tone: 'host' }],
      note: 'Szybsze łącze nie przyspieszy magazynu.' }] },
    { plik: 'wypozyczalnia', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Auto z wypożyczalni',
      alt: 'Adres C2 w chmurze.',
      rows: [{ name: 'mapa', desc: 'miasto centrum danych', tag: 'wypożyczalnia', tone: 'host' }, { name: 'kto wynajął', desc: 'tego mapa nie pokaże', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Nie wpisuj kraju napastnika do raportu.' }] },
    { plik: 'bloto', pytania: [55, 56, 57, 58, 59, 60], svg: ['przeplyw', {
      title: 'Błoto na bucie',
      alt: 'Droga do pliku.',
      steps: [{ code: 'poczta', lines: ['Referer', 'mówi skąd'], tone: 'host' }, { code: '/f/4471', lines: ['302:', 'idź obok'], tone: 'net' }, { code: 'pliki.', lines: ['tu był', 'plik'], tone: 'no' }, { code: 'sprzątanie', lines: ['usuń list,', 'zablokuj obie'], tone: 'ok' }],
      note: '302 nie ma pliku, ma tylko nowy adres.' }] },
    { plik: 'odstepy', pytania: [65, 85, 86], svg: ['warstwy', {
      title: 'Pięć połączeń, cztery odstępy',
      alt: 'Średni odstęp.',
      rows: [{ name: 'od pierwszego', desc: '73,0 − 53,1', tag: '19,9 s', tone: 'net' }, { name: 'średnio', desc: '19,9 / 4', tag: 'około 5 s', tone: 'ok' }],
      note: 'Pięć punktów to mało. Zbierz dłuższy zapis.' }] },
    { plik: 'trwale', pytania: [99, 100], svg: ['warstwy', {
      title: 'Co napastnik zmieni najłatwiej?',
      alt: 'Jak długo działa wskaźnik.',
      rows: [{ name: 'skrót pliku', desc: 'wystarczy jeden bajt', tag: 'chwila', tone: 'no' }, { name: 'adres IP', desc: 'jutro ma go ktoś inny', tag: 'nadaj termin', tone: 'host' }, { name: 'zachowanie', desc: 'PDF, który jest ZIP-em', tag: 'najtrwalsze', tone: 'ok' }],
      note: 'Na zachowaniu warto zbudować regułę.' }] },
  ],
  '02': [
    { plik: 'goscie', pytania: [1, 2, 3, 4, 5, 6, 69, 70, 82], svg: ['warstwy', {
      title: 'Kto siedzi najdłużej?',
      alt: 'Połączenia dłuższe niż 4 godziny.',
      rows: [{ name: '158,4 h', desc: 'dwie bazy kopiują dane', tag: 'legalne', tone: 'ok' }, { name: '9,0 h', desc: 'komunikator, 24 laptopy', tag: 'legalne', tone: 'ok' }, { name: '31,0 h', desc: 'jeden laptop, nikt inny go nie zna', tag: 'sprawdź', tone: 'no' }],
      note: 'Pytaj też, ile osób zna tego gościa.' }] },
    { plik: 'pukanie', pytania: [7, 8, 9, 62, 63, 81, 83], svg: ['warstwy', {
      title: 'Puka do 45 mieszkań',
      alt: 'Port 445 i stany połączeń.',
      rows: [{ name: 'S0', desc: 'nikt nie otworzył', tag: '40 razy', tone: 'host' }, { name: 'REJ', desc: 'ktoś krzyknął „odejdź”', tag: '5 razy', tone: 'no' }],
      note: 'Tak wygląda skan. Policz pukania według źródła.' }] },
    { plik: 'telefon', pytania: [10, 11, 12, 72, 88], svg: ['warstwy', {
      title: 'Codziennie o tej samej porze',
      alt: 'Nazwy, które wracają.',
      rows: [{ name: 'kx7-sync.example', desc: 'lap-12, 5 dni, nikt nie zna', tag: 'sprawdź', tone: 'no' }, { name: 'kopie.example', desc: 'serwer kopii, 7 dni', tag: 'legalne', tone: 'ok' }],
      note: 'Obie spełniają warunek. Różni je właściciel.' }] },
    { plik: 'guziki', pytania: [13, 14, 15, 71], svg: ['warstwy', {
      title: 'Raz w sklepie z guzikami',
      alt: '18 nazw widzianych u jednego hosta.',
      rows: [{ name: 'raz i nigdy więcej', desc: 'każdy ma takie wizyty', tag: '14 nazw', tone: 'ok' }, { name: 'wracają', desc: 'dopiero te są ciekawe', tag: '2 nazwy', tone: 'no' }, { name: 'jedna wizyta, ale...', desc: '31 h i 420 MB, inne ślady', tag: '2 nazwy', tone: 'host' }],
      note: 'Rzadkość bez powtórki niewiele znaczy.' }] },
    { plik: 'smieciarka', pytania: [16, 17, 18, 19, 20, 21, 73, 89], svg: ['warstwy', {
      title: 'Śmieciarka i szafa o wpół do trzeciej',
      alt: 'Duże wysyłki.',
      rows: [{ name: 'srv-kopie', desc: '2 GB, co noc o 01:00, ta sama trasa', tag: 'legalne', tone: 'ok' }, { name: 'lap-19', desc: '420 MB, raz, o 02:39, obcy adres', tag: 'sprawdź', tone: 'no' }],
      note: 'Wagę znasz. O zawartość zapytaj laptop.' }] },
    { plik: 'milczenie', pytania: [22, 23, 24, 74, 85, 86], svg: ['przeplyw', {
      title: 'Uznał, że gość wyszedł',
      alt: 'Sesja na porcie 9000.',
      steps: [{ code: 'rozmowa', lines: ['jeden', 'heartbeat'], tone: 'ok' }, { code: 'cisza', lines: ['10 minut,', 'limit to 5'], tone: 'no' }, { code: 'nowy wpis', lines: ['i tak', '13 razy'], tone: 'host' }, { code: 'sklejanie', lines: ['te same adresy', 'i porty'], tone: 'net' }],
      note: '12 przerw po 10 minut to około 2 godzin.' }] },
    { plik: 'znajomy', pytania: [25, 26, 27, 75], svg: ['warstwy', {
      title: 'Portier zna tego gościa',
      alt: 'Ta sama cisza, inny limit.',
      rows: [{ name: 'nieznany protokół', desc: 'czeka 5 minut', tag: '13 wpisów', tone: 'host' }, { name: 'SSH', desc: 'czeka godzinę', tag: '1 wpis', tone: 'ok' }],
      note: 'Zeek rozpoznał SSH i wie, że lubi milczeć.' }] },
    { plik: 'wyjscie', pytania: [28, 29, 30, 65, 66, 93, 94], svg: ['warstwy', {
      title: 'Wpis dopiero przy wyjściu',
      alt: 'Połączenie nadal trwa.',
      rows: [{ name: 'conn.log', desc: 'pisze, gdy gość wychodzi', tag: 'jeszcze pusto', tone: 'no' }, { name: 'obchód co 30 minut', desc: 'kto jest w budynku teraz', tag: 'widać', tone: 'ok' }],
      note: 'Długi tunel bez obchodu zobaczysz dopiero po fakcie.' }] },
    { plik: 'sasiad', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Wziął go za sąsiada',
      alt: 'Site::local_nets.',
      rows: [{ name: 'adres na liście swoich', desc: 'swoich nie zgłasza', tag: 'cisza', tone: 'no' }, { name: 'lista poprawiona', desc: 'tylko 10.0.0.0/8', tag: 'jedno zgłoszenie', tone: 'ok' }],
      note: 'Lista swoich ma być Twoja, a nie domyślna.' }] },
    { plik: 'drzemka', pytania: [34, 35, 36, 78], svg: ['warstwy', {
      title: 'Portier przysypia',
      alt: 'capture_loss.log.',
      rows: [{ name: 'brak wpisu', desc: 'mógł wejść podczas drzemki', tag: 'nie wiadomo', tone: 'no' }, { name: 'CPU i licznik karty', desc: 'ile i kiedy gubi', tag: 'zmierz', tone: 'host' }],
      note: 'W raporcie napisz, z których godzin brakuje danych.' }] },
    { plik: 'apteka', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Drzwi z napisem „apteka”',
      alt: 'Port 443 bez service.',
      rows: [{ name: 'numer portu', desc: 'to tylko napis', tag: 'nie dowód', tone: 'host' }, { name: 'pierwsze bajty', desc: 'co naprawdę mówią', tag: 'odpowiedź', tone: 'ok' }],
      note: 'Puste pole znaczy „nie rozpoznałem”.' }] },
    { plik: 'nozyczki', pytania: [40, 41, 42, 79], svg: ['warstwy', {
      title: 'Listy przycięte nożyczkami',
      alt: 'Tysiące wpisów w weird.log.',
      rows: [{ name: 'na kablu', desc: 'cały pakiet', tag: 'był w porządku', tone: 'ok' }, { name: 'w pliku', desc: 'ustawienie -s ucięło koniec', tag: 'stąd wpisy', tone: 'host' }],
      note: 'To ślad po nożyczkach, a nie po ataku.' }] },
    { plik: 'grzecznie', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Złodziej też zamyka drzwi',
      alt: 'Stan SF.',
      rows: [{ name: 'SF', desc: 'wyszedł grzecznie', tag: 'nic nie mówi', tone: 'host' }, { name: 'czas, cel, ilu klientów', desc: 'kto to był', tag: 'to pytaj', tone: 'ok' }],
      note: 'Tunel też kończy się stanem SF.' }] },
    { plik: 'pizza', pytania: [46, 47, 48, 67], svg: ['warstwy', {
      title: 'Zadzwonił i zamówił pizzę',
      alt: 'orig 0 bajtów, resp 3 GB.',
      rows: [{ name: 'orig', desc: 'laptop, ten, kto zadzwonił', tag: '0 B', tone: 'net' }, { name: 'resp', desc: 'serwer, przysłał pizzę', tag: '3 GB', tone: 'ok' }],
      note: 'To pobranie. Dzwoniący nie musi być nadawcą.' }] },
    { plik: 'szatnia', pytania: [49, 50, 51, 61, 95, 96], svg: ['warstwy', {
      title: 'Numerek z innej szatni',
      alt: 'Zeek i Suricata.',
      rows: [{ name: 'uid', desc: 'zna go tylko ten Zeek', tag: 'nie pasuje', tone: 'no' }, { name: 'Community ID', desc: 'liczony z adresów i portów', tag: 'taki sam w obu', tone: 'ok' }],
      note: 'Zapytanie DNS to osobna rozmowa, więc ma inne uid.' }] },
    { plik: 'zeszyt', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'W którym zeszycie szukać?',
      alt: 'Długie połączenie.',
      steps: [{ code: 'początek', lines: ['ts wskazuje', 'ten dzień'], tone: 'net' }, { code: 'trwa', lines: ['przez noc', 'brak wpisu'], tone: 'host' }, { code: 'koniec', lines: ['dopiero teraz', 'powstaje wpis'], tone: 'ok' }, { code: 'szukaj', lines: ['w zeszycie', 'z tego dnia'], tone: 'ok' }],
      note: 'Przeszukuj też kilka następnych dni.' }] },
    { plik: 'biuro', pytania: [55, 56, 57, 80], svg: ['warstwy', {
      title: 'Alarm na każdego, kto siedzi długo',
      alt: 'Próg czasu.',
      rows: [{ name: 'sam czas', desc: 'dzwoni na ludzi w biurze', tag: '120 alertów', tone: 'no' }, { name: 'czas i jeden klient', desc: 'zostaje obcy gość', tag: '1 alert', tone: 'ok' }],
      note: 'Wyższy próg godzin przepuściłby też tunel.' }] },
    { plik: 'kartki', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Zeszyt, z którego nikt nie wyrywa',
      alt: 'Tabela w skrypcie.',
      rows: [{ name: 'bez terminu', desc: 'rośnie bez końca', tag: 'pamięć pełna', tone: 'no' }, { name: 'create_expire', desc: 'stare kartki znikają same', tag: 'stały rozmiar', tone: 'ok' }],
      note: 'Restart co noc skasuje też to, co potrzebne.' }] },
    { plik: 'dysk', pytania: [91, 92], svg: ['warstwy', {
      title: 'Lekki zeszyt i ciężkie nagrania',
      alt: 'Dysk 20 TB.',
      rows: [{ name: 'logi na rok', desc: '2,5 GB × 365', tag: '0,9 TB', tone: 'ok' }, { name: 'pełny pcap', desc: '19 000 GB / 900', tag: '21 dni', tone: 'host' }],
      note: 'Zeszyt trzymaj rok, a nagrania parę tygodni.' }] },
    { plik: 'milioner', pytania: [99, 100], svg: ['warstwy', {
      title: 'Milioner wchodzi do baru',
      alt: 'Wysyłki laptopów w MB.',
      rows: [{ name: 'średnia', desc: 'jeden 420 ciągnie wszystko', tag: '87,5', tone: 'no' }, { name: 'mediana', desc: '(21 + 22) / 2', tag: '21,5', tone: 'ok' }],
      note: 'Mediana ledwo drgnie, więc widać, kto odstaje.' }] },
  ],
  '03': [
    { plik: 'klamka', pytania: [1, 2, 3, 4, 5, 6, 67, 81], svg: ['warstwy', {
      title: 'Klamka czy ciężarówka?',
      alt: 'Ten sam alert SQL injection.',
      rows: [{ name: 'kod 400', desc: 'drzwi nie puściły', tag: '373 B', tone: 'host' }, { name: 'kod 200, zwykły rozmiar', desc: 'niewinne wyszukiwanie', tag: '2 969 B', tone: 'ok' }, { name: 'kod 200, ogromny', desc: 'wyjechała cała baza', tag: '1 454 318 B', tone: 'no' }],
      note: 'Patrz na to, co wyszło, a nie tylko na nazwę alertu.' }] },
    { plik: 'manekin', pytania: [7, 8, 9, 89, 90], svg: ['warstwy', {
      title: 'Alarm pomylił człowieka z manekinem',
      alt: '„student union select committee”.',
      rows: [{ name: 'dwa słowa', desc: 'union i select', tag: 'fałszywy alarm', tone: 'no' }, { name: 'całe zdanie', desc: 'union select ... from', tag: 'prawdziwa próba', tone: 'ok' }],
      note: 'Dziurę i tak zamykają zapytania parametryzowane.' }] },
    { plik: 'oddzwon', pytania: [10, 11, 12, 13, 14, 15, 68, 87, 88], svg: ['przeplyw', {
      title: 'Liścik „oddzwoń”',
      alt: 'JNDI w nagłówku.',
      steps: [{ code: 'liścik', lines: ['dostały go', 'oba serwery'], tone: 'host' }, { code: 'odpowiedź', lines: ['oba dały', 'kod 200'], tone: 'net' }, { code: '10.28.3.80', lines: ['nie zadzwonił', 'próba'], tone: 'ok' }, { code: '10.28.3.21', lines: ['zadzwonił', 'po sekundzie'], tone: 'no' }],
      note: 'Kod 200 znaczy tylko, że skrzynka przyjęła liścik.' }] },
    { plik: 'kamery', pytania: [16, 17, 18, 82], svg: ['warstwy', {
      title: 'Dwie kamery, jeden człowiek',
      alt: 'Ten sam flow_id.',
      rows: [{ name: 'alert 8', desc: 'prosi o plik passwd', tag: 'wchodzi', tone: 'host' }, { name: 'alert 9', desc: 'plik jest w odpowiedzi', tag: 'wychodzi z nim', tone: 'no' }],
      note: 'Jedna sprawa. Ważniejszy jest skutek.' }] },
    { plik: 'straznik', pytania: [19, 20, 21, 22, 23, 24, 83], svg: ['warstwy', {
      title: 'Strażnik i baza, która dzwoni',
      alt: 'Dwa alerty o curl.',
      rows: [{ name: 'monitoring', desc: 'co minutę ta sama trasa', tag: 'legalne', tone: 'ok' }, { name: 'serwer bazy', desc: 'pobrał program i długo rozmawiał', tag: 'incydent', tone: 'no' }],
      note: 'Zwolnij strażnika, a nie wszystkich w kurtkach.' }] },
    { plik: 'pieczec', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Paczka z programem',
      alt: 'Plik zaczyna się od MZ.',
      rows: [{ name: 'MZ', desc: 'to znaczy tylko „program”', tag: 'jeszcze nic', tone: 'host' }, { name: 'domena, podpis, skrót', desc: 'paczka ma pieczęć producenta', tag: 'wpuść', tone: 'ok' }],
      note: 'Nazwę „update” może mieć każdy plik.' }] },
    { plik: 'dkim', pytania: [28, 29, 30, 80], svg: ['warstwy', {
      title: 'Długie pytanie poczty',
      alt: 'Alert o długiej nazwie DNS.',
      rows: [{ name: 'serwer poczty', desc: 'w odpowiedzi v=DKIM1', tag: 'legalne', tone: 'ok' }, { name: 'zwykły laptop', desc: 'setki długich nazw', tag: 'sprawdź', tone: 'no' }],
      note: 'Wyjątek daj tylko poczcie i tylko dla DKIM.' }] },
    { plik: 'numer', pytania: [31, 32, 33, 84], svg: ['warstwy', {
      title: 'Nie ma takiego numeru',
      alt: 'Domena .top.',
      rows: [{ name: 'NXDOMAIN', desc: 'rozmowy nie było', tag: 'bez skutku', tone: 'ok' }, { name: 'skąd miał link?', desc: 'ktoś mu go podał', tag: 'sprawdź', tone: 'host' }],
      note: 'Za pomyłkę w numerze nie odłącza się laptopa.' }] },
    { plik: 'inspektor', pytania: [34, 35, 36, 69, 70], svg: ['warstwy', {
      title: 'Inspektor puka do wszystkich',
      alt: 'Skan 60 adresów.',
      rows: [{ name: 'w zgłoszonym oknie', desc: 'pukanie prawdziwe i zamówione', tag: 'legalne', tone: 'ok' }, { name: 'poza oknem', desc: 'ten sam komputer', tag: 'alarm', tone: 'no' }],
      note: 'To nie fałszywy alarm. Reguła powiedziała prawdę.' }] },
    { plik: 'klucze', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Klucz za kluczem',
      alt: '14 sesji SSH w minutę.',
      rows: [{ name: 'Suricata', desc: 'widzi czternaście prób', tag: 'skutku nie zna', tone: 'host' }, { name: 'log sshd', desc: 'żaden klucz nie pasował', tag: 'bez skutku', tone: 'ok' }],
      note: 'Schowaj drzwi za VPN, zamiast zmieniać port.' }] },
    { plik: 'pocztowka', pytania: [43, 44, 45, 71, 100], svg: ['warstwy', {
      title: 'Hasło na pocztówce',
      alt: 'Basic po HTTP.',
      rows: [{ name: 'dziś', desc: 'każdy po drodze może przeczytać', tag: 'zła konfiguracja', tone: 'no' }, { name: 'TLS i nowe hasło', desc: 'pocztówka w kopercie', tag: 'naprawione', tone: 'ok' }],
      note: 'Napastnika nie ma, ale praca jest: dla właściciela usługi.' }] },
    { plik: 'wyjscie', pytania: [46, 47, 48, 74], svg: ['warstwy', {
      title: 'Alarm przy wyjściu ze sklepu',
      alt: 'direction: to_client.',
      rows: [{ name: 'src_ip', desc: 'sklep, bo to on odpowiada', tag: 'nasz serwer', tone: 'net' }, { name: 'dest_ip', desc: 'ten, kto przyszedł', tag: 'napastnik', tone: 'no' }],
      note: 'Blokada src_ip odcięłaby własny serwer.' }] },
    { plik: 'kamera', pytania: [49, 50, 51, 63], svg: ['warstwy', {
      title: 'Kamera drzwi nie zamknie',
      alt: 'action: allowed.',
      rows: [{ name: 'IDS', desc: 'ogląda kopię ruchu', tag: 'nic nie blokuje', tone: 'host' }, { name: 'IPS', desc: 'stoi na drodze', tag: 'może zatrzymać', tone: 'ok' }],
      note: '„allowed” nie znaczy, że ruch był dobry.' }] },
    { plik: 'koperty', pytania: [52, 53, 54, 78], svg: ['warstwy', {
      title: 'Listy już w kopertach',
      alt: 'TLS dochodzi do serwerów.',
      rows: [{ name: 'przed balanserem', desc: 'widać tylko kopertę', tag: 'URL ukryty', tone: 'no' }, { name: 'za balanserem albo log', desc: 'list już otwarty', tag: 'URL widać', tone: 'ok' }],
      note: 'Nowe reguły nie prześwietlą papieru.' }] },
    { plik: 'listonosz', pytania: [55, 56, 57, 97, 98], svg: ['warstwy', {
      title: 'Wszystko przynosi ten sam listonosz',
      alt: 'Adres CDN.',
      rows: [{ name: 'src_ip', desc: 'adres pośrednika', tag: 'to nie nadawca', tone: 'host' }, { name: 'od swojego proxy', desc: 'prawdziwy klient', tag: 'wierz', tone: 'ok' }, { name: 'od klienta', desc: 'wpisze, co zechce', tag: 'nie wierz', tone: 'no' }],
      note: 'Blokując CDN, odetniesz wszystkich.' }] },
    { plik: 'gazety', pytania: [58, 59, 60, 75, 76, 93, 94], svg: ['warstwy', {
      title: 'Wszystkie gazety świata',
      alt: 'Zestaw ET Open.',
      rows: [{ name: '9000 alertów INFO', desc: 'nikt ich nie czyta', tag: 'szum', tone: 'no' }, { name: 'wybrane kategorie', desc: 'to, co stoi za czujnikiem', tag: 'na biurko', tone: 'ok' }, { name: 'INFO i HUNTING', desc: 'gdy masz czas i pytanie', tag: 'do szafy', tone: 'net' }],
      note: 'Reguł nie jest za mało, tylko za dużo.' }] },
    { plik: 'kolejka', pytania: [64, 65, 66, 91, 92], svg: ['warstwy', {
      title: 'Jedynka nie zawsze pierwsza',
      alt: 'Severity i skutek.',
      rows: [{ name: 'sev 1, kod 404', desc: 'zamknięta klamka', tag: 'może poczekać', tone: 'host' }, { name: 'sev 2, treść passwd', desc: 'plik już wyszedł', tag: 'teraz', tone: 'no' }],
      note: 'Z 14 jedynek tylko 6 dotyczyło incydentów.' }] },
    { plik: 'pamiec', pytania: [85, 86], svg: ['warstwy', {
      title: 'Dwa przejścia przez duży plik',
      alt: 'Grupowanie po flow_id.',
      rows: [{ name: 'pierwsze', desc: 'zapisz numery z alertów', tag: 'mała lista', tone: 'net' }, { name: 'drugie', desc: 'zbierz tylko te rozmowy', tag: 'mieści się', tone: 'ok' }],
      note: 'flow_id czytaj jako long, bo ma do 64 bitów.' }] },
    { plik: 'kartka', pytania: [77, 95, 96], svg: ['warstwy', {
      title: 'Cisza z wyrwanej kartki',
      alt: 'kernel_drops 8%.',
      rows: [{ name: 'alert, który przyszedł', desc: 'dalej jest faktem', tag: 'wierz', tone: 'ok' }, { name: 'alert, którego nie ma', desc: 'może przepadł', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Napisz „nierozstrzygnięte” i czego brakuje.' }] },
    { plik: 'powtorka', pytania: [99], svg: ['warstwy', {
      title: 'Puść nagranie jeszcze raz',
      alt: 'Po zmianie reguł.',
      rows: [{ name: 'siedem ważnych', desc: 'mają zadzwonić jak dawniej', tag: 'zostaje 7', tone: 'ok' }, { name: 'szum', desc: 'ma zniknąć', tag: 'mniej', tone: 'net' }],
      note: 'Sam mniejszy licznik niczego nie dowodzi.' }] },
  ],
  '04': [
    { plik: 'plecak', pytania: [1, 2, 3, 61, 62], svg: ['warstwy', {
      title: 'Te same rzeczy, inna kolejność',
      alt: '8 połączeń Chromium.',
      rows: [{ name: 'JA3', desc: 'patrzy na kolejność', tag: '8 różnych', tone: 'no' }, { name: 'JA4', desc: 'najpierw układa alfabetycznie', tag: '1 odcisk', tone: 'ok' }],
      note: 'Przeglądarka losuje kolejność rozszerzeń.' }] },
    { plik: 'bilet', pytania: [4, 5, 6, 66], svg: ['warstwy', {
      title: 'Za drugim razem ma bilet',
      alt: 'Java HttpClient.',
      rows: [{ name: 'pierwsza wizyta', desc: '13 rozszerzeń', tag: 'odcisk nr 1', tone: 'net' }, { name: 'powrót', desc: '14, bo doszło pre_shared_key', tag: 'odcisk nr 2', tone: 'net' }],
      note: 'Ta sama aplikacja. Zapisz w spisie oba odciski.' }] },
    { plik: 'przebranie', pytania: [7, 8, 9, 70, 71, 81], svg: ['warstwy', {
      title: 'Listonosz bez torby i czapki',
      alt: 'Mówi, że jest Chrome.',
      rows: [{ name: 'prawdziwy Chrome', desc: 'SNI, ALPN h2, GREASE', tag: '15 szyfrów', tone: 'ok' }, { name: 'podejrzany', desc: 'nie ma żadnej z tych rzeczy', tag: '4 szyfry', tone: 'no' }],
      note: 'User-Agent zmieni każdy, a powitanie mało kto.' }] },
    { plik: 'kurtki', pytania: [10, 11, 12, 75, 80], svg: ['warstwy', {
      title: 'Zakaz niebieskich kurtek',
      alt: 'Blokada odcisku curl.',
      rows: [{ name: 'aktualizacje, CI', desc: 'noszą tę samą kurtkę', tag: 'zablokowane', tone: 'no' }, { name: 'kurtka, miejsce i rola', desc: 'trzy cechy razem', tag: 'trafia celniej', tone: 'ok' }],
      note: 'Odcisk opisuje bibliotekę, a nie zamiary.' }] },
    { plik: 'buty', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Złodziej zmienił buty',
      alt: 'Zły program użył curl.',
      rows: [{ name: 'odcisk', desc: 'nowe buty, nowy ślad', tag: 'przepadł', tone: 'no' }, { name: 'cel i rytm', desc: 'chodzi tam gdzie zawsze', tag: 'zostały', tone: 'ok' }],
      note: 'Dopisanie nowych butów starczy do następnej pary.' }] },
    { plik: 'dowod', pytania: [16, 17, 18, 82], svg: ['warstwy', {
      title: 'Dowód wypisany własną ręką',
      alt: 'Dwa certyfikaty w TLS 1.2.',
      rows: [{ name: 'stary.example', desc: 'wystawiło Lab CA, 3 miesiące', tag: 'zwykły', tone: 'ok' }, { name: 'podejrzany serwer', desc: 'CN=localhost, sam sobie, 10 lat', tag: 'dziwny', tone: 'no' }],
      note: 'Dziwny to jeszcze nie winny. Sprawdź wcześniej.' }] },
    { plik: 'drukarka', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Drukarka wypisała sobie dowód',
      alt: 'Samopodpisany certyfikat.',
      rows: [{ name: '200 drukarek', desc: 'prosto z fabryki', tag: 'wyjątek', tone: 'ok' }, { name: 'adres z Internetu', desc: 'ten sam certyfikat', tag: 'sprawdź', tone: 'no' }],
      note: 'Zgoda dotyczy sieci drukarek, a nie certyfikatu.' }] },
    { plik: 'drzwi', pytania: [22, 23, 24, 67], svg: ['warstwy', {
      title: 'Dowód pokazany za drzwiami',
      alt: 'Kiedy widać certyfikat?',
      rows: [{ name: 'TLS 1.2', desc: 'pokazuje go na korytarzu', tag: 'widać', tone: 'ok' }, { name: 'TLS 1.3', desc: 'najpierw zamyka drzwi', tag: 'nie widać', tone: 'host' }],
      note: 'Wersję odczytasz z ServerHello.' }] },
    { plik: 'ech', pytania: [25, 26, 27, 28, 29, 30, 68, 69, 97, 98], svg: ['warstwy', {
      title: 'Koperta w kopercie',
      alt: 'ECH.',
      rows: [{ name: 'tylko 0xfe0d', desc: 'pusty plecak na niby', tag: 'nazwę widać', tone: 'ok' }, { name: 'prawdziwe ECH', desc: 'na wierzchu adres poczty', tag: 'nazwa ukryta', tone: 'no' }, { name: 'laptop', desc: 'wie, co otworzył', tag: 'zapytaj jego', tone: 'net' }],
      note: 'Klucz do ECH klient bierze z DNS.' }] },
    { plik: 'ubranie', pytania: [31, 32, 33, 99, 100], svg: ['przeplyw', {
      title: 'Aplikacja dostała nowe ubranie',
      alt: 'Aktualizacja JDK.',
      steps: [{ code: 'kod', lines: ['bez', 'zmian'], tone: 'ok' }, { code: 'nowe JDK', lines: ['powitanie', 'jest inne'], tone: 'host' }, { code: 'partner', lines: ['nie poznaje', 'i odrzuca'], tone: 'no' }, { code: 'porównaj', lines: ['stare i nowe', 'ClientHello'], tone: 'net' }],
      note: 'Obejście tylko dla jednego klienta i z datą końca.' }] },
    { plik: 'bracia', pytania: [34, 35, 36, 72], svg: ['warstwy', {
      title: 'Te same buty, inne czapki',
      alt: 'Dwa klienty HTTP z JDK.',
      rows: [{ name: 'HttpClient', desc: '31 szyfrów, ALPN h2', tag: 't13d3113h2', tone: 'net' }, { name: 'HttpURLConnection', desc: '31 szyfrów, bez ALPN', tag: 't13d311200', tone: 'net' }],
      note: 'Środkowa część odcisku jest taka sama.' }] },
    { plik: 'listy', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Skleił dwie listy zakupów',
      alt: 'Własny kod JA4.',
      rows: [{ name: 'zwykła lista', desc: 'signature_algorithms, pierwsza lista', tag: 'bierz', tone: 'ok' }, { name: 'ta z dopiskiem _cert', desc: 'druga, wysyła ją Java', tag: 'pomiń', tone: 'no' }],
      note: 'SHA-256 liczy dobrze, tylko dostał za dużo.' }] },
    { plik: 'plaszcz', pytania: [40, 41, 42, 79], svg: ['warstwy', {
      title: 'Płaszcz pożyczony od proxy',
      alt: 'Gdzie stoi kamera?',
      rows: [{ name: 'przed proxy', desc: 'każdy w swoim ubraniu', tag: 'laptopy', tone: 'ok' }, { name: 'za proxy', desc: 'wszyscy w jednym płaszczu', tag: 'odcisk proxy', tone: 'no' }],
      note: 'Za proxy laptopów nie rozróżnisz.' }] },
    { plik: 'kapielowy', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Strój kąpielowy w serwerowni',
      alt: 'Chromium na serwerze Java.',
      rows: [{ name: 'laptop', desc: 'przeglądarka', tag: 'zwyczajne', tone: 'ok' }, { name: 'serwer Java', desc: 'przeglądarki tu nie ma', tag: 'sprawdź', tone: 'no' }],
      note: 'Testy albo włamanie. Rozstrzygnie lista procesów.' }] },
    { plik: 'kartka', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Nie pytał o drogę',
      alt: 'TLS bez DNS i bez SNI.',
      rows: [{ name: 'zwykły program', desc: 'pyta DNS i podaje nazwę', tag: 'zwyczajne', tone: 'ok' }, { name: 'ten', desc: 'miał adres na kartce', tag: 'dziwne', tone: 'no' }],
      note: 'Na serwerze sprawdź to szybko.' }] },
    { plik: 'klodka', pytania: [49, 50, 51, 76, 91, 92], svg: ['warstwy', {
      title: 'Oszust z prawdziwym dowodem',
      alt: 'Ważny certyfikat phishingu.',
      rows: [{ name: 'kłódka', desc: 'to na pewno ta domena', tag: 'tylko tyle', tone: 'host' }, { name: 'wiek domeny i CT', desc: 'od kiedy istnieje', tag: 'to oceniaj', tone: 'ok' }],
      note: 'Certyfikat dostaje każdy, kto ma domenę.' }] },
    { plik: 'wieszak', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kurtka zdjęta z wieszaka',
      alt: 'Dopuszczony odcisk JVM.',
      rows: [{ name: 'zgoda na kurtkę', desc: 'złodziej też ją włożył', tag: 'wpuszczony', tone: 'no' }, { name: 'zgoda na adresy', desc: 'dokąd wolno chodzić', tag: 'zatrzymany', tone: 'ok' }],
      note: 'Na przejętym serwerze odcisk jest ten sam.' }] },
    { plik: 'rozbior', pytania: [63, 64, 65, 83, 84], svg: ['warstwy', {
      title: 'Czytanie bez narzędzi',
      alt: 'Pierwsza część: t13d3113h2.',
      rows: [{ name: 't i 13', desc: 'TCP, najwyżej TLS 1.3', tag: 'protokół', tone: 'net' }, { name: 'd', desc: 'jest nazwa; i znaczy brak', tag: 'SNI', tone: 'net' }, { name: '31 i 13', desc: 'szyfry i rozszerzenia', tag: 'liczby', tone: 'net' }, { name: 'h2', desc: '00 znaczy brak', tag: 'ALPN', tone: 'net' }],
      note: 'Bez GREASE: tych wartości się nie liczy.' }] },
    { plik: 'nazwa', pytania: [78, 85, 87, 88], svg: ['warstwy', {
      title: 'Co zmienia brak nazwy?',
      alt: 'curl do nazwy i do adresu IP.',
      rows: [{ name: 'z nazwą', desc: 't13d3012h2', tag: '12 rozszerzeń', tone: 'ok' }, { name: 'bez nazwy', desc: 't13i3011h2', tag: '11 rozszerzeń', tone: 'host' }, { name: 'oba skróty', desc: 'szyfry i rozszerzenia', tag: 'bez zmian', tone: 'net' }],
      note: 'To ta sama biblioteka, tylko inny rodzaj celu.' }] },
    { plik: 'swiadek', pytania: [95, 96], svg: ['warstwy', {
      title: 'Świadek, który mówi dwa razy',
      alt: 'Ile to naprawdę dowodów?',
      rows: [{ name: 'brak SNI, rzadki JA4', desc: 'jedno wynika z drugiego', tag: 'jeden świadek', tone: 'host' }, { name: 'rytm 2 s', desc: 'niczego nie powtarza', tag: 'osobny świadek', tone: 'ok' }, { name: 'znana chmura', desc: 'wynajmie ją każdy', tag: 'prawie nic', tone: 'no' }],
      note: 'Nie dodawaj pełnych punktów za to samo.' }] },
  ],
  '05': [
    { plik: 'koperty', pytania: [1, 2, 3, 61, 79], svg: ['warstwy', {
      title: 'Treść w numerze mieszkania',
      alt: 'Szybki tunel t-kanal.example.',
      rows: [{ name: 'dom', desc: 'zawsze ta sama domena', tag: '1', tone: 'net' }, { name: 'mieszkania', desc: 'każde inne i bardzo długie', tag: '1400', tone: 'no' }],
      note: 'Zamknij cały dom, a nie jedno mieszkanie.' }] },
    { plik: 'kartka', pytania: [4, 5, 6, 55, 56, 57, 78, 89], svg: ['warstwy', {
      title: 'Jedna kartka co dwanaście minut',
      alt: 'Dwa tunele i dwa okna.',
      rows: [{ name: 'szybki', desc: 'setka nazw po 45 sekundach', tag: 'okno 5 minut', tone: 'ok' }, { name: 'wolny', desc: '120 nazw na dobę', tag: 'okno 24 godziny', tone: 'ok' }, { name: 'próg na minutę', desc: 'wolnego nie zauważy', tag: 'cisza', tone: 'no' }],
      note: 'Potrzebne są oba okna naraz.' }] },
    { plik: 'antywirus', pytania: [7, 8, 9, 28, 29, 30], svg: ['warstwy', {
      title: 'Wszyscy pytają o to samo',
      alt: 'Legalne długie nazwy.',
      rows: [{ name: 'reputacja plików', desc: '40 hostów, jedna odpowiedź', tag: 'legalne', tone: 'ok' }, { name: 'tunel', desc: '1 host, 1400 odpowiedzi', tag: 'atak', tone: 'no' }],
      note: 'Zgodę daj tej domenie i temu programowi.' }] },
    { plik: 'pomylki', pytania: [10, 11, 12, 19, 20, 21, 66, 87], svg: ['warstwy', {
      title: 'Ile różnych numerów?',
      alt: 'Dużo NXDOMAIN.',
      rows: [{ name: 'poczta', desc: 'jedna czarna lista', tag: '1 domena', tone: 'ok' }, { name: 'serwer CI', desc: '300 razy ta sama nazwa', tag: '1 domena', tone: 'host' }, { name: 'DGA', desc: 'ciągle nowe numery', tag: 'setki domen', tone: 'no' }],
      note: 'Licz różne domeny, a nie pukania.' }] },
    { plik: 'numery', pytania: [13, 14, 15, 62, 81], svg: ['przeplyw', {
      title: 'Dzwoni, aż ktoś odbierze',
      alt: 'DGA na lap-19.',
      steps: [{ code: 'nazwy', lines: ['wymyśla', 'po kolei'], tone: 'host' }, { code: 'NXDOMAIN', lines: ['nie ma', 'takiej'], tone: 'net' }, { code: 'jedna', lines: ['ktoś', 'odbiera'], tone: 'no' }, { code: 'Ty', lines: ['zablokuj ją', 'i zbadaj host'], tone: 'ok' }],
      note: 'Najważniejsza jest ta jedna udana odpowiedź.' }] },
    { plik: 'slowa', pytania: [16, 17, 18, 67, 68], svg: ['warstwy', {
      title: 'Ładne słowa, ten sam nawyk',
      alt: 'Średnia entropia nazw DGA.',
      rows: [{ name: 'losowe litery', desc: 'widać, że dziwne', tag: '3,39', tone: 'host' }, { name: 'polskie słowa', desc: 'wyglądają zwyczajnie', tag: '3,29', tone: 'host' }, { name: 'zachowanie', desc: 'setki obcych domen', tag: 'widać oba', tone: 'ok' }],
      note: 'Entropia ich nie rozróżni. Zachowanie tak.' }] },
    { plik: 'telemetria', pytania: [22, 23, 24, 65, 82], svg: ['warstwy', {
      title: 'Wyglądają jak bliźnięta',
      alt: 'Jeden host, ponad 100 losowych nazw.',
      rows: [{ name: 'metryki-app', desc: 'w odpowiedziach wracały dane', tag: '94 różne', tone: 'no' }, { name: 'telemetria-ide', desc: 'zawsze to samo', tag: '1 odpowiedź', tone: 'host' }],
      note: 'Stała odpowiedź nie jest alibi. Zapytaj właściciela.' }] },
    { plik: 'biuro', pytania: [25, 26, 27, 71, 93, 94], svg: ['warstwy', {
      title: 'Co pół godziny biuro w innym mieście',
      alt: 'Fast flux i CDN.',
      rows: [{ name: 'promocja-bank', desc: '211 adresów, trzy sieci', tag: 'blokuj nazwę', tone: 'no' }, { name: 'wideo CDN', desc: '7 adresów, jedna sieć', tag: 'zwyczajne', tone: 'ok' }],
      note: 'Adresy jutro będą inne, a nazwa zostanie.' }] },
    { plik: 'sonda', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Trzy bezsensowne słowa',
      alt: 'Start przeglądarki.',
      rows: [{ name: 'przeglądarka', desc: 'trzy słowa bez kropki', tag: 'test resolvera', tone: 'ok' }, { name: 'DGA', desc: 'setki pełnych domen', tag: 'atak', tone: 'no' }],
      note: 'Brak odpowiedzi to dla niej dobra wiadomość.' }] },
    { plik: 'cisza', pytania: [34, 35, 36, 76, 91, 92], svg: ['warstwy', {
      title: 'Jeździ, a nie pyta o drogę',
      alt: 'Cisza w DNS.',
      rows: [{ name: 'ruch 443', desc: 'jest go dużo', tag: 'laptop pracuje', tone: 'host' }, { name: 'pytania DNS', desc: 'ani jednego od rana', tag: 'inny resolver', tone: 'no' }],
      note: 'DoH idzie portem 443, jak zwykłe strony.' }] },
    { plik: 'sekretarka', pytania: [37, 38, 39, 98], svg: ['warstwy', {
      title: 'Sekretarka dzwoni za wszystkich',
      alt: 'Kto naprawdę pytał?',
      rows: [{ name: 'log zapory', desc: 'widać tylko kontroler domeny', tag: 'za późno', tone: 'no' }, { name: 'log kontrolera', desc: 'widać laptop', tag: 'tu szukaj', tone: 'ok' }],
      note: 'W Kubernetes tak samo: pytaj CoreDNS o adres poda.' }] },
    { plik: 'okienko', pytania: [40, 41, 42, 74], svg: ['warstwy', {
      title: 'Zamknięte okienko pocztowe',
      alt: 'Blokada wszystkich TXT.',
      rows: [{ name: 'SPF, DKIM, DMARC', desc: 'poczta też tu chodzi', tag: 'zepsute', tone: 'no' }, { name: 'tunel', desc: 'przejdzie na rekordy A', tag: 'działa dalej', tone: 'no' }, { name: 'limit na domenę', desc: 'patrzy na zachowanie', tag: 'trafia', tone: 'ok' }],
      note: 'Typ rekordu to zły powód do blokady.' }] },
    { plik: 'nazwisko', pytania: [43, 44, 45, 73], svg: ['warstwy', {
      title: '„Ulica Długa” to nie nazwisko',
      alt: 'sklep.co.uk.',
      rows: [{ name: 'dwie etykiety', desc: 'co.uk, setki firm naraz', tag: 'jeden worek', tone: 'no' }, { name: 'Public Suffix List', desc: 'sklep.co.uk', tag: 'osobny wiersz', tone: 'ok' }],
      note: 'Lista mówi, gdzie kończy się końcówka.' }] },
    { plik: 'blok', pytania: [46, 47, 48, 72], svg: ['warstwy', {
      title: 'Blok z trzema tysiącami mieszkań',
      alt: 'Pasywny DNS.',
      rows: [{ name: 'ten sam adres', desc: 'wspólny budynek', tag: 'to za mało', tone: 'host' }, { name: 'ten sam czas i ślady', desc: 'ten lokator', tag: 'blokuj', tone: 'ok' }],
      note: 'Zamykając blok, odetniesz niewinnych.' }] },
    { plik: 'legitymacja', pytania: [49, 50, 51, 75], svg: ['warstwy', {
      title: 'Zapukał i pokazał legitymację',
      alt: 'Pytanie o domenę napastnika.',
      rows: [{ name: 'ze swojego laptopa', desc: 'pytanie trafia do niego', tag: 'wie o Tobie', tone: 'no' }, { name: 'archiwum', desc: 'pasywny DNS już to wie', tag: 'po cichu', tone: 'ok' }],
      note: 'Serwer nazw tej domeny należy do napastnika.' }] },
    { plik: 'kurier', pytania: [52, 53, 54, 97], svg: ['warstwy', {
      title: 'Klient wpisał, dokąd jedzie kurier',
      alt: 'Parametr w nazwie hosta.',
      rows: [{ name: 'nazwa od klienta', desc: 'adres układa klient', tag: 'SSRF i wyciek', tone: 'no' }, { name: 'numer z listy', desc: 'adres wstawiasz Ty', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Serwer niech pyta tylko o domeny z listy.' }] },
    { plik: 'sklep', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Nowy sklep na rogu',
      alt: 'Domena z wczoraj.',
      rows: [{ name: 'jest właściciel', desc: 'jest zgłoszenie i RDAP', tag: 'do spisu', tone: 'ok' }, { name: 'nikt nic nie wie', desc: 'podobna do banku', tag: 'sprawdź', tone: 'no' }],
      note: 'Każda domena była kiedyś nowa.' }] },
    { plik: 'entropia', pytania: [70, 85, 86], svg: ['warstwy', {
      title: 'Krótkie słowo nie dosięgnie',
      alt: 'Największa możliwa entropia.',
      rows: [{ name: '4 różne znaki', desc: 'log2(4)', tag: '2', tone: 'net' }, { name: '10 znaków', desc: 'log2(10), poniżej progu 3,5', tag: '3,32', tone: 'host' }, { name: '32 znaki', desc: 'log2(32)', tag: '5', tone: 'net' }],
      note: 'Jeden próg dla różnych długości myli.' }] },
    { plik: 'bajty', pytania: [83, 84], svg: ['warstwy', {
      title: 'Ile mieści się na kopercie?',
      alt: '100 znaków base32.',
      rows: [{ name: 'jedna nazwa', desc: '100 × 5 bitów / 8', tag: '62,5 B', tone: 'net' }, { name: 'szybki tunel', desc: '1400 nazw', tag: '87,5 kB', tone: 'no' }, { name: 'wolny tunel', desc: '120 krótszych nazw', tag: '2,1 kB na dobę', tone: 'no' }],
      note: 'Na film za mało, na hasło aż nadto.' }] },
    { plik: 'reguly', pytania: [63, 64, 99, 100], svg: ['warstwy', {
      title: 'Jedna głośna, druga pewna',
      alt: '1000 domen, 4 złośliwe.',
      rows: [{ name: 'A: 25 alertów', desc: 'precyzja 16%, czułość 100%', tag: 'do przeglądu', tone: 'host' }, { name: 'B: 3 alerty', desc: 'precyzja 100%, czułość 75%', tag: 'niech dzwoni', tone: 'ok' }],
      note: 'Nie trzeba wybierać. Używaj obu.' }] },
  ],
  '06': [
    { plik: 'zegar', pytania: [1, 2, 3, 4, 5, 6, 7, 8, 9, 49, 50, 51, 69, 75], svg: ['warstwy', {
      title: 'Zegar na ścianie czy intruz?',
      alt: 'Równe kroki.',
      rows: [{ name: 'monitoring', desc: 'chodzi tam 40 laptopów', tag: 'legalne', tone: 'ok' }, { name: 'licencja', desc: 'jeden laptop, ale od tygodnia', tag: 'legalne', tone: 'ok' }, { name: 'beacon', desc: 'jeden laptop i nowy cel', tag: 'sprawdź', tone: 'no' }],
      note: 'Rytm mają wszyscy trzej. Pytaj, ilu i od kiedy.' }] },
    { plik: 'kawa', pytania: [10, 11, 12, 63, 64], svg: ['warstwy', {
      title: 'Strażnik poszedł na kawę',
      alt: 'Beacon z przerwą 3,5 godziny.',
      rows: [{ name: 'odchylenie / średnia', desc: 'jedna przerwa wszystko psuje', tag: '5,01', tone: 'no' }, { name: 'mediana i MAD', desc: 'patrzą na zwykły krok', tag: '120 s i 6 s', tone: 'ok' }],
      note: 'Dalej chodzi co dwie minuty.' }] },
    { plik: 'okno', pytania: [13, 14, 15, 40, 41, 42, 76], svg: ['warstwy', {
      title: 'Ile trzeba słuchać?',
      alt: 'Beacon co 2 godziny.',
      rows: [{ name: '5 minut', desc: 'najwyżej jeden krok', tag: 'nic nie widać', tone: 'no' }, { name: 'doba', desc: '12 kroków', tag: 'widać rytm', tone: 'ok' }],
      note: 'Przy pięciu krokach napisz „jeszcze nie wiem”.' }] },
    { plik: 'losowy', pytania: [16, 17, 18, 67, 82, 95], svg: ['warstwy', {
      title: 'Chodzi, kiedy chce',
      alt: 'Całkiem losowe odstępy.',
      rows: [{ name: 'kto chodzi równo?', desc: 'nie usłyszy go', tag: '0,67, za mało', tone: 'no' }, { name: 'kto jest nowy?', desc: 'jeden laptop, nowy cel', tag: 'znajdzie', tone: 'ok' }],
      note: 'Potrzebne są obie listy.' }] },
    { plik: 'ksiazki', pytania: [19, 20, 21, 70, 71], svg: ['warstwy', {
      title: 'Biblioteka po jednej książce',
      alt: '48 wysyłek po 3 MB.',
      rows: [{ name: 'limit 500 MB na raz', desc: 'każda książka się mieści', tag: 'cisza', tone: 'no' }, { name: 'suma z doby', desc: 'półka jest pusta', tag: 'ok. 143 MB', tone: 'ok' }],
      note: 'Licz razem to, co wysłała ta sama para.' }] },
    { plik: 'wywoz', pytania: [22, 23, 24, 25, 26, 27, 72, 73], svg: ['warstwy', {
      title: 'Śmieciarka i konto w banku',
      alt: 'Porównanie z własną historią.',
      rows: [{ name: 'srv-kopie', desc: 'zawsze około 3 GB co noc', tag: 'zwyczajne', tone: 'ok' }, { name: 'lap-33', desc: 'zwykle do 21,5 MB, dziś 626,9', tag: 'zapytaj', tone: 'no' }],
      note: 'Znana chmura to bank. Konto może być prywatne.' }] },
    { plik: 'ciezarowka', pytania: [28, 29, 30, 80, 93, 94], svg: ['przeplyw', {
      title: 'Ciężarówka w środku nocy',
      alt: '900 MB o 02:24.',
      steps: [{ code: 'sieć', lines: ['ile i dokąd', 'wyjechało'], tone: 'net' }, { code: 'laptop', lines: ['kto, czym', 'i jakie pliki'], tone: 'ok' }, { code: 'droga', lines: ['zablokuj', 'cel'], tone: 'no' }, { code: 'pamięć', lines: ['zachowaj,', 'nie wyłączaj'], tone: 'host' }],
      note: 'Statystyka mówi, gdzie patrzeć. Dowód jest na hoście.' }] },
    { plik: 'zegarki', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Trzydzieści nowych zegarków',
      alt: 'Nowa usługa o poranku.',
      rows: [{ name: 'zgłoszenie i podpis', desc: 'wiadomo, kto je rozdał', tag: 'legalne', tone: 'ok' }, { name: 'brak zgłoszenia', desc: 'zaraza też się tak szerzy', tag: 'sprawdź', tone: 'no' }],
      note: 'Reguła na 2 hosty pominie oba przypadki.' }] },
    { plik: 'lawka', pytania: [34, 35, 36, 77, 97, 98], svg: ['warstwy', {
      title: 'Siedział tak długo, że uznano go za sąsiada',
      alt: 'Profil znanych celów.',
      rows: [{ name: 'automat po tygodniu', desc: 'wystarczy poczekać', tag: 'zatruty profil', tone: 'no' }, { name: 'ktoś potwierdza', desc: 'zapisane kto i kiedy', tag: 'znany cel', tone: 'ok' }],
      note: '„Długo” to nie to samo co „dobrze”.' }] },
    { plik: 'autobus', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Wszyscy wsiadają do autobusu',
      alt: 'Firmowe proxy.',
      rows: [{ name: 'przystanek', desc: 'jeden adres dla całej firmy', tag: 'cel nieznany', tone: 'no' }, { name: 'kierowca', desc: 'log proxy zna domenę', tag: 'cel znany', tone: 'ok' }],
      note: 'Wyjątek dla proxy wyłączyłby wykrywanie wszystkim.' }] },
    { plik: 'wiezowiec', pytania: [43, 44, 45, 89], svg: ['warstwy', {
      title: 'Numer budynku i nazwisko',
      alt: 'Jeden adres CDN.',
      rows: [{ name: 'grupuj po IP', desc: 'tysiąc rodzin naraz', tag: 'tłum', tone: 'no' }, { name: 'grupuj po domenie', desc: 'widać jednego gościa', tag: 'rzadki cel', tone: 'ok' }],
      note: 'SNI to nazwisko na domofonie.' }] },
    { plik: 'siedzi', pytania: [46, 47, 48, 90], svg: ['warstwy', {
      title: 'Wszedł raz i siedzi',
      alt: 'Tunel przez 30 godzin.',
      rows: [{ name: 'odstępy', desc: 'jeden początek, brak kroków', tag: 'brak odstępów', tone: 'no' }, { name: 'duration', desc: 'jak długo siedzi', tag: '30 godzin', tone: 'ok' }],
      note: 'Rytm i długość to dwie osobne reguły.' }] },
    { plik: 'krok', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Słyszysz co tysięczny krok',
      alt: 'Próbkowanie 1:1000.',
      rows: [{ name: 'próbki', desc: 'rytm ginie', tag: 'wygląda losowo', tone: 'no' }, { name: 'pełny log', desc: 'wszystkie połączenia', tag: 'rytm widać', tone: 'ok' }],
      note: 'Zepsute są dane, a nie metoda.' }] },
    { plik: 'pozar', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Ktoś krzyknął „pożar!”',
      alt: 'Treść alertu.',
      rows: [{ name: 'samo „C2”', desc: 'gdzie? dlaczego?', tag: 'od zera', tone: 'no' }, { name: 'powody i wykres', desc: 'co ile, u ilu, od kiedy', tag: 'minuta pracy', tone: 'ok' }],
      note: 'Wyższa waga bez powodu tylko głośniej krzyczy.' }] },
    { plik: 'kwartal', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Raz na kwartał więcej papierów',
      alt: 'Wysyłka 25 MB.',
      rows: [{ name: 'profil z 7 dni', desc: 'pięć razy więcej', tag: 'alarm', tone: 'host' }, { name: 'profil z kwartału', desc: 'tyle co ostatnio', tag: 'zwyczajne', tone: 'ok' }],
      note: 'Tydzień nigdy nie zobaczy końca marca.' }] },
    { plik: 'metody', pytania: [65, 66, 68], svg: ['warstwy', {
      title: 'Cztery sita',
      alt: 'Ile alertów, ile beaconów z pięciu?',
      rows: [{ name: 'odchylenie / średnia', desc: 'monitoring na każdym laptopie', tag: '194, ma 2', tone: 'no' }, { name: 'mediana i MAD', desc: 'lepiej, ale głośno', tag: '148, ma 4', tone: 'host' }, { name: 'do tego ≤ 2 hosty', desc: 'tłum odpada', tag: '6, znalazło 4', tone: 'ok' }, { name: 'i nowy cel', desc: 'odpada licencja', tag: '5, znalazło 4', tone: 'ok' }],
      note: 'Najwięcej dało pytanie „ilu tam chodzi?”.' }] },
    { plik: 'mad', pytania: [83, 84, 85], svg: ['warstwy', {
      title: 'Kto stoi w środku?',
      alt: 'Odstępy z jedną przerwą.',
      rows: [{ name: 'odstępy', desc: '58 59 60 60 61 62 3600', tag: 'środek 60', tone: 'net' }, { name: 'odległości', desc: '0 0 1 1 2 2 3540', tag: 'środek 1', tone: 'ok' }, { name: 'średnia', desc: '3960 / 7', tag: '565,7', tone: 'no' }],
      note: 'Średnia podaje odstęp, który nigdy nie wystąpił.' }] },
    { plik: 'jitter', pytania: [62, 87, 88], svg: ['warstwy', {
      title: 'Trochę wcześniej, trochę później',
      alt: '300 s i odchylenie 50%.',
      rows: [{ name: 'najwcześniej', desc: '300 − 150', tag: '150 s', tone: 'net' }, { name: 'najpóźniej', desc: '300 + 150', tag: '450 s', tone: 'net' }, { name: 'w 8 godzin', desc: '28 800 / 300', tag: 'około 96 razy', tone: 'ok' }],
      note: 'Im więcej kroków, tym łatwiej poznać chód.' }] },
    { plik: 'zero', pytania: [91, 92], svg: ['warstwy', {
      title: 'Pięć razy zero to zero',
      alt: 'Próg z własnej historii.',
      rows: [{ name: 'dzień roboczy', desc: '130 / 20', tag: '6,5 raza', tone: 'no' }, { name: 'sobota', desc: '5 × 0, każdy mail to alarm', tag: 'dodaj minimum', tone: 'host' }],
      note: 'Stały próg, np. 20 MB, uspokaja weekendy.' }] },
    { plik: 'uprzejmosc', pytania: [79, 99, 100], svg: ['warstwy', {
      title: 'Żeby nie zapukali naraz',
      alt: 'Zadanie na wielu instancjach.',
      rows: [{ name: 'bez rozrzutu', desc: 'wszystkie w tej samej sekundzie', tag: 'tłok', tone: 'no' }, { name: 'mały jitter', desc: 'po kolei', tag: 'spokojnie', tone: 'ok' }, { name: 'cisza', desc: 'miał dzwonić, a nie dzwoni', tag: 'też alarm', tone: 'host' }],
      note: 'Opisz zadanie, żeby SOC je poznał.' }] },
  ],
  '07': [
    { plik: 'skany', pytania: [1, 2, 3, 4, 5, 6, 68, 69], svg: ['warstwy', {
      title: 'Ulica i okna',
      alt: 'Dwa kształty skanu.',
      rows: [{ name: 'poziomy', desc: 'jedno pytanie do 121 domów', tag: 'port 22', tone: 'no' }, { name: 'pionowy', desc: 'jeden dom, każde okno', tag: '400 portów', tone: 'no' }],
      note: 'Policz osobno adresy i osobno porty.' }] },
    { plik: 'inspektor', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Inspektor, którego sami zamówiliśmy',
      alt: 'Skan o trzeciej w nocy.',
      rows: [{ name: 'adres i pora', desc: 'tylko nasz skaner', tag: 'pomiń', tone: 'ok' }, { name: 'sama pora', desc: 'każdy skan o trzeciej', tag: 'furtka', tone: 'no' }],
      note: 'Złodziej też umie nastawić budzik.' }] },
    { plik: 'dzwonki', pytania: [10, 11, 12, 67], svg: ['warstwy', {
      title: '238 dzwoniących',
      alt: 'Źródła odrzuconych połączeń.',
      rows: [{ name: 'z Internetu', desc: 'szum, jak u każdego', tag: '236', tone: 'host' }, { name: 'z wnętrza sieci', desc: 'tu zacznij', tag: '2', tone: 'no' }],
      note: 'Zwykłe dzwonki licz, ale nie budź nimi ludzi.' }] },
    { plik: 'droga', pytania: [13, 14, 15, 72, 81, 99], svg: ['przeplyw', {
      title: 'Kolega, który nigdy tam nie chodził',
      alt: 'Ruch boczny od app-3.',
      steps: [{ code: '13:00', lines: ['pyta', '121 domów'], tone: 'host' }, { code: '13:18', lines: ['szarpie', '400 okien ci'], tone: 'host' }, { code: '13:36', lines: ['siedzi', 'na ci po SSH'], tone: 'no' }, { code: '13:43', lines: ['ci dzwoni', 'na port 3333'], tone: 'no' }],
      note: 'Ważna jest nowa para maszyn i to, co było potem.' }] },
    { plik: 'magazyn', pytania: [16, 17, 18, 19, 20, 21, 70, 85], svg: ['warstwy', {
      title: 'Śmieciarka i złodziej w jednym magazynie',
      alt: 'Co wysłała baza w nocy.',
      rows: [{ name: 'kopia', desc: '3978 MB tam, gdzie co noc', tag: 'znany cel', tone: 'ok' }, { name: 'obcy adres', desc: '30 wpisów, razem 1199,6 MB', tag: 'nowy cel', tone: 'no' }],
      note: 'Rozmiar nie zdradza winnego. Zdradza go cel.' }] },
    { plik: 'rachunek', pytania: [22, 23, 24, 71, 95], svg: ['warstwy', {
      title: 'Jedna rozmowa na dwóch rachunkach',
      alt: 'Wyciek liczony podwójnie.',
      rows: [{ name: 'licznik bazy', desc: 'tyle naprawdę wyszło', tag: '1199,6 MB', tone: 'ok' }, { name: 'licznik bazy i NAT', desc: 'ta sama rozmowa dwa razy', tag: '2399,2 MB', tone: 'no' }],
      note: 'Czytaj jeden licznik, najlepiej ten przy hoście.' }] },
    { plik: 'minutnik', pytania: [25, 26, 27, 73, 79], svg: ['warstwy', {
      title: 'Nowa linijka co minutę',
      alt: 'Koparka na porcie 3333.',
      rows: [{ name: 'na rachunku', desc: '617 linijek', tag: 'wygląda na tłum', tone: 'host' }, { name: 'naprawdę', desc: 'te same dwa numery', tag: 'jedna, 10,3 h', tone: 'no' }],
      note: 'Połącz wpisy z tymi samymi adresami i portami.' }] },
    { plik: 'licznik', pytania: [28, 29, 30, 31, 32, 33, 62, 63, 86], svg: ['warstwy', {
      title: '„Nie wiem” i „wiem, że nic”',
      alt: 'SKIPDATA i NODATA.',
      rows: [{ name: 'SKIPDATA', desc: 'licznik zgasł', tag: 'nie wiem', tone: 'no' }, { name: 'NODATA', desc: 'licznik działał, cisza', tag: 'zero', tone: 'ok' }],
      note: 'Zero w miejscu „nie wiem” to zgadywanie.' }] },
    { plik: 'portier', pytania: [34, 35, 36, 66, 92, 93], svg: ['warstwy', {
      title: 'Portier wpuścił do holu',
      alt: 'Co znaczy ACCEPT?',
      rows: [{ name: 'przepływ', desc: 'wszedł do budynku', tag: 'ACCEPT', tone: 'net' }, { name: 'log SSH', desc: 'czy ktoś otworzył drzwi', tag: 'tu sprawdź', tone: 'ok' }],
      note: 'Napisz „dotarł do drzwi”, a nie „włamał się”.' }] },
    { plik: 'kto', pytania: [37, 38, 39, 83, 84], svg: ['warstwy', {
      title: 'Kto zadzwonił pierwszy?',
      alt: 'Baza i aplikacja.',
      rows: [{ name: 'wysłał samo SYN', desc: 'port tymczasowy 45120', tag: 'dzwoni', tone: 'net' }, { name: 'odpowiada z 5432', desc: 'stoi po lewej, bo teraz mówi', tag: 'odbiera', tone: 'ok' }],
      note: 'Lewa strona wpisu to mówiący, a nie dzwoniący.' }] },
    { plik: 'szyba', pytania: [40, 41, 42, 74, 82], svg: ['warstwy', {
      title: 'Szyba pękła przed rzutem kamienia',
      alt: 'Oś czasu tej nocy.',
      rows: [{ name: '01:00', desc: 'baza wysyła dane', tag: 'skutek?', tone: 'no' }, { name: '13:00', desc: 'zaczyna się skan', tag: 'przyczyna?', tone: 'host' }],
      note: 'Skan tego nie zrobił. Szukaj wcześniejszego wejścia.' }] },
    { plik: 'infolinia', pytania: [43, 44, 45, 75, 94], svg: ['warstwy', {
      title: 'Rozmów z tą infolinią nie ma na rachunku',
      alt: 'Wbudowany DNS w VPC.',
      rows: [{ name: 'Flow Logs', desc: 'pomijają wbudowany DNS', tag: 'nie widać', tone: 'no' }, { name: 'log resolvera', desc: 'ma każde pytanie', tag: 'tu szukaj', tone: 'ok' }],
      note: 'Włącz go dziś. Wczorajszych pytań nikt nie odtworzy.' }] },
    { plik: 'szlaban', pytania: [46, 47, 48, 80, 87, 88], svg: ['warstwy', {
      title: 'Szlaban czy zepsuta baza?',
      alt: 'Połączenie z bazą nie wychodzi.',
      rows: [{ name: 'REJECT', desc: 'pakiet nie dojechał', tag: 'popraw reguły', tone: 'no' }, { name: 'ACCEPT i RST', desc: 'dom stoi, sklepu brak', tag: 'popraw usługę', tone: 'host' }],
      note: 'Większa pula połączeń nie podniesie szlabanu.' }] },
    { plik: 'kropka', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Paczka z Holandii, sklep z Polski',
      alt: 'Kraj adresu IP.',
      rows: [{ name: 'kropka na mapie', desc: 'biuro dostawcy CDN', tag: 'słaby ślad', tone: 'host' }, { name: 'domena i sieć', desc: 'czyje to naprawdę', tag: 'mocny ślad', tone: 'ok' }],
      note: 'Kraj niech dodaje punkty, ale sam nie dzwoni.' }] },
    { plik: 'dzwonek', pytania: [52, 53, 54, 78], svg: ['warstwy', {
      title: 'Zapisany co tysięczny dzwonek',
      alt: 'Próbkowanie na routerze.',
      rows: [{ name: 'duży transfer', desc: 'miliony pakietów', tag: 'zostanie ślad', tone: 'ok' }, { name: 'mały skan', desc: '60 krótkich pakietów', tag: 'pewnie przepadł', tone: 'no' }],
      note: 'W ważnym miejscu zapisuj wszystko.' }] },
    { plik: 'pokoj', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Kto mieszkał w pokoju 23?',
      alt: 'Adres użyty ponownie.',
      rows: [{ name: 'dzisiejsza lista', desc: 'nowy gość, niewinny', tag: 'zły trop', tone: 'no' }, { name: 'księga tamtego dnia', desc: 'interfejs i godzina', tag: 'właściwy gość', tone: 'ok' }],
      note: 'Adres to numer pokoju, a nie nazwisko.' }] },
    { plik: 'archiwum', pytania: [58, 59, 60, 90], svg: ['warstwy', {
      title: 'Jeden list, całe archiwum',
      alt: 'Zapytanie w Athenie.',
      rows: [{ name: 'SELECT * bez daty', desc: 'czyta wszystkie dni', tag: 'drogo', tone: 'no' }, { name: 'dzień i 3 kolumny', desc: 'czyta jedną półkę', tag: 'tanio', tone: 'ok' }],
      note: 'Płacisz za przeczytane, a nie za znalezione.' }] },
    { plik: 'flagi', pytania: [64, 65], svg: ['przeplyw', {
      title: 'Dodaj cyfry i czytaj',
      alt: 'Flagi TCP w przepływie.',
      steps: [{ code: '1', lines: ['FIN', 'koniec'], tone: 'net' }, { code: '2', lines: ['SYN', 'początek'], tone: 'net' }, { code: '4', lines: ['RST', 'odmowa'], tone: 'no' }, { code: '16', lines: ['ACK', 'potwierdzam'], tone: 'net' }],
      note: '18 = 2 + 16. 19 = 2 + 16 + 1.' }] },
    { plik: 'miejsce', pytania: [76, 89], svg: ['warstwy', {
      title: 'Ile miejsca zajmie billing?',
      alt: '190 bajtów na wpis.',
      rows: [{ name: 'ta sieć', desc: '28 000 wpisów', tag: '5,3 MB na dobę', tone: 'ok' }, { name: '2000 razy większa', desc: '56 milionów wpisów', tag: '10,6 GB na dobę', tone: 'host' }, { name: 'przez rok', desc: '365 dni', tag: '3,9 TB', tone: 'no' }],
      note: 'Okno 1 minuty zamiast 10 doda kolejnych wpisów.' }] },
    { plik: 'billing', pytania: [61, 96, 97, 98, 100], svg: ['warstwy', {
      title: 'Billing, a nie nagranie',
      alt: 'Kto odpowie na które pytanie?',
      rows: [{ name: 'ile i dokąd', desc: 'numery, czas, długość', tag: 'przepływy', tone: 'net' }, { name: 'jakie rekordy', desc: 'treść zapytań', tag: 'audyt bazy', tone: 'ok' }, { name: 'kto zmienił reguły', desc: 'działania na koncie', tag: 'CloudTrail', tone: 'ok' }],
      note: 'Jedno źródło nie opowie całej historii.' }] },
  ],
  '08': [
    { plik: 'pudelko', pytania: [1, 2, 3, 64], svg: ['warstwy', {
      title: 'Książka zważona z pudełkiem',
      alt: 'Obiekt „wyslij” i arkusz.',
      rows: [{ name: 'cały formularz', desc: 'pudełko, list i książka', tag: '60 325 B', tone: 'no' }, { name: 'sam arkusz', desc: 'po wyjęciu z pudełka', tag: '60 004 B', tone: 'ok' }],
      note: '321 bajtów różnicy to nagłówki i granice części.' }] },
    { plik: 'paczki', pytania: [4, 5, 6, 65], svg: ['warstwy', {
      title: 'Książka w dwóch paczkach',
      alt: 'Dwie odpowiedzi 206.',
      rows: [{ name: 'bajty 0–49999', desc: 'pierwsza paczka', tag: '50 000', tone: 'net' }, { name: 'bajty 50000–89999', desc: 'druga paczka', tag: '40 000', tone: 'net' }, { name: 'razem', desc: 'po kolei i ze sprawdzonym skrótem', tag: '90 000', tone: 'ok' }],
      note: 'Numery stron są w nagłówku Content-Range.' }] },
    { plik: 'list', pytania: [7, 8, 9, 87], svg: ['przeplyw', {
      title: 'Arkusz przepisany na litery',
      alt: 'Załącznik w pliku .eml.',
      steps: [{ code: 'list', lines: ['plik', '.eml'], tone: 'host' }, { code: 'część', lines: ['znajdź', 'załącznik'], tone: 'net' }, { code: 'base64', lines: ['litery', 'na bajty'], tone: 'net' }, { code: 'skrót', lines: ['zgadza się', 'z oryginałem'], tone: 'ok' }],
      note: 'Zmiana końcówki na .xlsx tego nie zrobi.' }] },
    { plik: 'kartki', pytania: [10, 11, 12, 63, 71], svg: ['warstwy', {
      title: 'Dużo kartek, zero treści',
      alt: 'Ten sam ruch zapisany trzy razy.',
      rows: [{ name: 'pełny zapis', desc: '9 obiektów', tag: '4 dobre', tone: 'ok' }, { name: 'po 200 bajtów', desc: '46 obiektów', tag: '0 dobrych', tone: 'no' }, { name: 'bez 2 pakietów', desc: '7 obiektów', tag: '4 dobre', tone: 'host' }],
      note: 'Liczba obiektów to nie wynik.' }] },
    { plik: 'dziura', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Wyrwana kartka',
      alt: 'Brak segmentu TCP.',
      rows: [{ name: 'wpisać tam zera', desc: 'powstanie inny plik', tag: 'nie rób', tone: 'no' }, { name: 'opisać brak', desc: 'całość wziąć z serwera', tag: 'uczciwie', tone: 'ok' }],
      note: 'Filtr lost_segment pokaże, gdzie brakuje kartki.' }] },
    { plik: 'gzip', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Ta sama książka, inna waga',
      alt: 'Treść gzip i plik CSV.',
      rows: [{ name: 'skrót spakowanej', desc: 'to, co szło w ruchu', tag: 'inny', tone: 'host' }, { name: 'skrót po gzip -d', desc: 'to, co było na dysku', tag: 'zgodny', tone: 'ok' }],
      note: 'Porównuj zawsze tę samą postać.' }] },
    { plik: 'pocztowka', pytania: [19, 20, 21, 22, 23, 24, 67, 68, 79, 82, 93], svg: ['warstwy', {
      title: 'Hasło na pocztówce',
      alt: 'FTP i TFTP bez szyfrowania.',
      rows: [{ name: 'FTP', desc: 'hasło konta kopie', tag: 'zmień', tone: 'no' }, { name: 'TFTP', desc: 'konfiguracja z sekretem', tag: 'zmień', tone: 'no' }, { name: 'SFTP, HTTPS', desc: 'zaklejona koperta', tag: 'tędy', tone: 'ok' }],
      note: 'Nowe hasło bez koperty też ktoś przeczyta.' }] },
    { plik: 'faktura', pytania: [25, 26, 27, 59, 78], svg: ['warstwy', {
      title: 'Nazwał się fakturą',
      alt: 'Plik faktura.jar.',
      rows: [{ name: 'dwuklik', desc: 'uruchamia program', tag: 'za późno', tone: 'no' }, { name: 'spis i skrót', desc: 'oglądasz, nie uruchamiając', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Najpierw typ i skrót, potem maszyna za szybą.' }] },
    { plik: 'kartoteka', pytania: [28, 29, 30, 70, 91], svg: ['warstwy', {
      title: 'Nie ma go w kartotece',
      alt: 'Skrót nieznany w VirusTotal.',
      rows: [{ name: 'co to znaczy?', desc: 'jeszcze nikt go nie zgłosił', tag: 'nie wiem', tone: 'host' }, { name: 'czego nie znaczy?', desc: 'że jest dobry', tag: 'nie czysty', tone: 'no' }],
      note: 'Zbadaj go u siebie, za szybą.' }] },
    { plik: 'targ', pytania: [31, 32, 33, 69, 92], svg: ['warstwy', {
      title: 'Teczka klientów na targu',
      alt: 'Co wysłać do publicznego skanera?',
      rows: [{ name: 'cały plik', desc: 'obcy mogą go pobrać', tag: 'wyciek', tone: 'no' }, { name: 'sam skrót', desc: 'wystarczy, żeby zapytać', tag: 'zwykle dobrze', tone: 'ok' }, { name: 'skrót umowy', desc: 'zdradza, że ją masz', tag: 'uważaj', tone: 'host' }],
      note: 'Co raz wysłane, tego nie cofniesz.' }] },
    { plik: 'nazwa', pytania: [34, 35, 36, 77, 85, 86], svg: ['warstwy', {
      title: '„Proszę wstawić do sypialni”',
      alt: 'Nazwa z cudzego nagłówka.',
      rows: [{ name: '../../autostart', desc: 'zapis poza katalogiem', tag: 'ktoś obcy rządzi', tone: 'no' }, { name: '67a44898fde3…', desc: 'nazwę nadajesz Ty', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Oryginalną nazwę wpisz tylko do opisu.' }] },
    { plik: 'kucharz', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kucharz podał danie i zemdlał',
      alt: 'Kod wyjścia 139.',
      rows: [{ name: 'plik jest', desc: 'ale może być ucięty', tag: 'nie ufaj', tone: 'host' }, { name: 'drugie narzędzie', desc: 'ten sam skrót', tag: 'ufaj', tone: 'ok' }],
      note: 'W raporcie napisz też, że program się wywrócił.' }] },
    { plik: 'poczty', pytania: [40, 41, 42, 66, 81, 99], svg: ['warstwy', {
      title: 'Jedna książka, dwie poczty',
      alt: 'klienci.xlsx.',
      rows: [{ name: 'WWW', desc: '203.0.113.45', tag: '67a44898…', tone: 'no' }, { name: 'e-mail', desc: 'przez 192.0.2.25', tag: '67a44898…', tone: 'no' }],
      note: 'Skrót ten sam, więc plik ten sam. Kto wysłał, nie wiadomo.' }] },
    { plik: 'koperta', pytania: [43, 44, 45, 80], svg: ['warstwy', {
      title: 'Zaklejona koperta',
      alt: 'Plik przesłany przez TLS.',
      rows: [{ name: 'pcap', desc: 'kto, dokąd i kiedy', tag: 'bez treści', tone: 'host' }, { name: 'serwer lub host', desc: 'tam koperta jest otwarta', tag: 'weź stąd', tone: 'ok' }],
      note: 'Nowsze narzędzie do eksportu nic tu nie zmieni.' }] },
    { plik: 'plomba', pytania: [46, 47, 48, 76], svg: ['warstwy', {
      title: 'Plomba na pudełku',
      alt: 'Skrót pliku pcap.',
      rows: [{ name: 'mówi', desc: 'nikt nic nie zmienił', tag: 'od policzenia', tone: 'ok' }, { name: 'nie mówi', desc: 'czy wszystko tam włożono', tag: 'inne pytanie', tone: 'no' }],
      note: 'Zapisz, kto miał pudełko i kiedy.' }] },
    { plik: 'ulotki', pytania: [49, 50, 51, 72, 73, 98], svg: ['warstwy', {
      title: 'Zbierał każdą ulotkę',
      alt: 'Magazyn plików Suricaty.',
      rows: [{ name: 'wszystkie pliki', desc: 'dysk i dane osobowe', tag: 'rośnie', tone: 'no' }, { name: 'skróty wszystkich', desc: 'kilkadziesiąt bajtów', tag: 'lekko', tone: 'ok' }, { name: 'wybrane pliki', desc: 'programy i skrypty', tag: 'z terminem', tone: 'ok' }],
      note: 'Większy dysk zapełni się tak samo.' }] },
    { plik: 'klucz', pytania: [52, 53, 54, 100], svg: ['warstwy', {
      title: 'Zdjęcie klucza w dwudziestu miejscach',
      alt: 'Hasło w raporcie.',
      rows: [{ name: 'zamazać hasło', desc: 'kopie nadal je mają', tag: 'za mało', tone: 'no' }, { name: 'zmienić hasło', desc: 'stary klucz nie pasuje', tag: 'działa', tone: 'ok' }],
      note: 'W raporcie podaj numer dowodu, a nie sekret.' }] },
    { plik: 'wpisy', pytania: [55, 56, 57, 74, 97], svg: ['warstwy', {
      title: 'Trzy wpisy, jedna książka',
      alt: 'aktualizacja.bin w Suricacie.',
      rows: [{ name: '50 000', desc: 'pierwsza część', tag: 'nie porównuj', tone: 'host' }, { name: '40 000', desc: 'druga część', tag: 'nie porównuj', tone: 'host' }, { name: '90 000', desc: 'całość', tag: 'ten skrót', tone: 'ok' }],
      note: 'To było jedno pobranie w dwóch żądaniach.' }] },
    { plik: 'nakladka', pytania: [83, 84], svg: ['warstwy', {
      title: 'Dwie paczki z tymi samymi stronami',
      alt: 'Plik 90 000 B w trzech częściach.',
      rows: [{ name: '0–39999', desc: 'weź całą', tag: '40 000', tone: 'ok' }, { name: '40000–59999', desc: 'weź całą', tag: '20 000', tone: 'ok' }, { name: '50000–89999', desc: 'pierwsze 10 000 już masz', tag: '30 000', tone: 'host' }],
      note: 'Wspólne strony się różnią? Sprawdź ETag.' }] },
    { plik: 'czterysta', pytania: [95, 96], svg: ['przeplyw', {
      title: 'Czterysta pudełek na stole',
      alt: 'Od czego zacząć?',
      steps: [{ code: '1', lines: ['skróty', 'i duplikaty'], tone: 'ok' }, { code: '2', lines: ['znane pliki', 'odłóż'], tone: 'ok' }, { code: '3', lines: ['typ inny', 'niż nazwa'], tone: 'no' }, { code: '4', lines: ['reszta', 'po kolei'], tone: 'host' }],
      note: 'Obrazek, który jest programem, idzie na początek.' }] },
  ],
  '09': [
    { plik: 'klamki', pytania: [1, 2, 3, 61, 62, 81], svg: ['warstwy', {
      title: 'Sześćdziesiąt klamek',
      alt: 'Skan serwera srv-www.',
      rows: [{ name: 'otwarte', desc: 'odpowiedź SYN+ACK', tag: '80 i 8080', tone: 'no' }, { name: 'pozostałe 58', desc: 'nikt nie wpuścił', tag: 'odłóż', tone: 'ok' }],
      note: 'Następnego śladu szukaj za tymi, które puściły.' }] },
    { plik: 'kartka', pytania: [4, 5, 6, 7, 8, 9, 63, 73, 91], svg: ['przeplyw', {
      title: 'Kartka z kodem przy drzwiach',
      alt: 'Od /actuator/env do panelu.',
      steps: [{ code: '41,6 s', lines: ['env oddaje', 'kod panelu'], tone: 'no' }, { code: '45,0 s', lines: ['bez kodu', '401'], tone: 'net' }, { code: '45,0 s', lines: ['z kodem', '200'], tone: 'no' }, { code: '48,0 s', lines: ['zostawia', 'pudełko'], tone: 'no' }],
      note: 'Nie zgadywał hasła. Przeczytał je.' }] },
    { plik: 'pudelko', pytania: [10, 11, 12, 64, 82, 86], svg: ['warstwy', {
      title: 'Pudełko na zapleczu',
      alt: 'wtyczka.jar w panelu.',
      rows: [{ name: 'skasować od razu', desc: 'znika dowód, gość zostaje', tag: 'nie rób', tone: 'no' }, { name: 'skrót i porównanie', desc: 'czy to nasza wtyczka?', tag: 'najpierw to', tone: 'ok' }],
      note: 'Potem obejrzyj cały serwer, a nie samą wtyczkę.' }] },
    { plik: 'widac', pytania: [13, 14, 15, 40, 41, 42, 72, 79, 85], svg: ['warstwy', {
      title: 'Co widać, a co tylko pasuje',
      alt: 'Pewność w raporcie.',
      rows: [{ name: 'pobranie agent.bin', desc: 'jest w pakietach', tag: 'fakt', tone: 'ok' }, { name: 'uruchomienie kodu', desc: 'pasuje do kolejności', tag: 'prawdopodobne', tone: 'host' }, { name: 'start procesu', desc: 'pcap tego nie pokaże', tag: 'zapytaj EDR', tone: 'no' }],
      note: 'Kupił nóż. Czy nim ciął, tego nie widziano.' }] },
    { plik: 'elf', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Pierwsze litery zdradzają',
      alt: 'Plik agent.bin.',
      rows: [{ name: 'nazwa .bin', desc: 'ktoś ją wpisał', tag: 'nic nie mówi', tone: 'host' }, { name: '7F i ELF', desc: 'początek pliku', tag: 'program Linuksa', tone: 'no' }],
      note: 'Zbadaj go za szybą, a nie na swoim laptopie.' }] },
    { plik: 'zegar', pytania: [19, 20, 21, 22, 23, 24, 65, 66, 67, 75], svg: ['warstwy', {
      title: 'Najrówniej tyka niewinny',
      alt: 'Dwa regularne ruchy.',
      rows: [{ name: 'lap-ola', desc: '5,0 s bez odchyleń, od początku', tag: 'monitoring', tone: 'ok' }, { name: 'srv-www', desc: '4,9 s, zaczął po pobraniu', tag: 'C2', tone: 'no' }],
      note: 'Patrz, dokąd dzwoni i od kiedy.' }] },
    { plik: 'drzwi', pytania: [25, 26, 27, 68, 69, 83, 88], svg: ['warstwy', {
      title: 'Pukał do domów, których nie ma',
      alt: 'Ile adresów sprawdził srv-www?',
      rows: [{ name: 'TCP', desc: 'tylko istniejące domy', tag: '3', tone: 'no' }, { name: 'ARP', desc: 'każde „kto tu mieszka?”', tag: '30', tone: 'ok' }],
      note: 'Bez odpowiedzi ARP pakiet SYN nie wychodzi.' }] },
    { plik: 'walizka', pytania: [28, 29, 30, 31, 32, 33, 70, 71, 84], svg: ['warstwy', {
      title: 'Spakowane próżniowo',
      alt: 'Od bazy do wysyłki.',
      rows: [{ name: 'z bazy', desc: '102 293 B', tag: 'luzem', tone: 'host' }, { name: 'wysłane', desc: '17 642 B, początek 1F 8B', tag: 'gzip', tone: 'no' }, { name: 'po rozpakowaniu', desc: 'wiersze bez nagłówka', tag: '2400 osób', tone: 'no' }],
      note: 'Mniej bajtów nie znaczy mniej danych.' }] },
    { plik: 'czujki', pytania: [34, 35, 36, 74], svg: ['warstwy', {
      title: 'Czujki były tylko przy oknach',
      alt: 'Alerty i cała historia.',
      rows: [{ name: 'alerty zobaczyły', desc: 'skan, env, ELF, wysyłkę', tag: '4 kroki', tone: 'ok' }, { name: 'nie zobaczyły', desc: 'logowania, wtyczki, ARP, bazy', tag: 'luka', tone: 'no' }],
      note: 'Dołóż czujki tam, gdzie ich brakowało.' }] },
    { plik: 'plakietka', pytania: [37, 38, 39, 77], svg: ['warstwy', {
      title: 'Plakietka „Java”',
      alt: 'Kto naprawdę dzwoni?',
      rows: [{ name: 'User-Agent', desc: 'Java-http-client', tag: 'każdy to wpisze', tone: 'host' }, { name: 'JA4', desc: 'podaje rękę jak curl', tag: 'trudniej udać', tone: 'ok' }],
      note: 'Nie szukaj błędu w bibliotece, której tam nie było.' }] },
    { plik: 'zakaz', pytania: [43, 44, 45, 80, 96], svg: ['warstwy', {
      title: 'Zakaz wstępu i wisząca kartka',
      alt: 'Zalecenie po incydencie.',
      rows: [{ name: 'blokada adresu', desc: 'jutro przyjdzie z innego', tag: 'za mało', tone: 'no' }, { name: 'zamknięte env', desc: 'kartka zdjęta', tag: 'przyczyna', tone: 'ok' }, { name: 'nowe hasła', desc: 'panel i baza', tag: 'stary kod martwy', tone: 'ok' }],
      note: 'Usuń powód, a nie jednego gościa.' }] },
    { plik: 'imie', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Woła sam siebie',
      alt: 'Dziwna nazwa w DNS przy starcie.',
      rows: [{ name: 'nazwa kontenera', desc: 'jedna, zawsze ta sama', tag: 'własne imię', tone: 'ok' }, { name: 'DGA', desc: 'setki różnych nazw', tag: 'atak', tone: 'no' }],
      note: 'Zapisz skreślony trop. Ktoś też na niego trafi.' }] },
    { plik: 'ciasto', pytania: [49, 50, 51, 76], svg: ['warstwy', {
      title: 'Ciasto upieczone drugi raz',
      alt: 'Dwa uruchomienia labu.',
      rows: [{ name: 'wczoraj', desc: 'raport i prawda.json', tag: 'pasują do siebie', tone: 'ok' }, { name: 'dziś', desc: 'raport i prawda.json', tag: 'pasują do siebie', tone: 'ok' }, { name: 'pomieszane', desc: 'różne skróty', tag: 'nic nie znaczy', tone: 'no' }],
      note: 'Porównuj tylko to, co z jednego pieczenia.' }] },
    { plik: 'kolumny', pytania: [52, 53, 54, 89, 90], svg: ['warstwy', {
      title: 'Co było w walizce?',
      alt: 'Pytanie kierownika o hasła.',
      rows: [{ name: 'w tym pliku', desc: 'id, imię, e-mail', tag: 'bez haseł', tone: 'ok' }, { name: 'wcześniej', desc: 'kamery jeszcze nie było', tag: 'nie wiemy', tone: 'no' }],
      note: '72 godziny liczą się od stwierdzenia naruszenia.' }] },
    { plik: 'kamera', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: 'Kamera włączona minutę przed',
      alt: 'Początek zapisu.',
      rows: [{ name: 'pcap', desc: 'od minuty przed skanem', tag: 'krótko', tone: 'host' }, { name: 'log WWW', desc: 'ścieżki z 90 dni', tag: 'długo', tone: 'ok' }, { name: 'przepływy', desc: 'adresy i porty', tag: 'długo', tone: 'ok' }],
      note: 'Pisz „pierwszy widoczny kontakt”.' }] },
    { plik: 'prad', pytania: [58, 59, 60, 95], svg: ['warstwy', {
      title: 'Nie gaś światła',
      alt: 'Izolacja serwera.',
      rows: [{ name: 'wyłączenie', desc: 'znikają klucze i procesy', tag: 'ślady przepadły', tone: 'no' }, { name: 'odcięcie sieci', desc: 'napastnik też traci dostęp', tag: 'ślady zostają', tone: 'ok' }],
      note: 'Potem zrzut pamięci, a na końcu dysk.' }] },
    { plik: 'wyjscie', pytania: [78, 87], svg: ['warstwy', {
      title: 'Trzy kroki przez jedne drzwi',
      alt: 'Lista dozwolonych wyjść.',
      rows: [{ name: 'pobranie', desc: 'agent.bin', tag: 'stop', tone: 'ok' }, { name: 'meldowanie', desc: 'co 4,9 s na port 443', tag: 'stop', tone: 'ok' }, { name: 'wysyłka', desc: '2400 rekordów', tag: 'stop', tone: 'ok' }],
      note: 'Serwer aplikacji ma krótką listę znajomych.' }] },
    { plik: 'admin', pytania: [97, 98], svg: ['warstwy', {
      title: 'A może to administrator?',
      alt: 'Druga hipoteza.',
      rows: [{ name: 'za', desc: 'prawdziwe konto i plik JAR', tag: 'pasuje', tone: 'host' }, { name: 'przeciw', desc: 'skan i szukanie /.env', tag: 'nie pasuje', tone: 'no' }, { name: 'rozstrzygnie', desc: 'zgłoszenie i właściciel konta', tag: 'zapytaj', tone: 'ok' }],
      note: 'Zapisana i skreślona hipoteza wzmacnia raport.' }] },
    { plik: 'kolega', pytania: [99, 100], svg: ['warstwy', {
      title: 'Daj raport koledze',
      alt: 'Czy da się to powtórzyć?',
      rows: [{ name: 'ten sam wynik', desc: 'filtry i numery ramek są', tag: 'dobry raport', tone: 'ok' }, { name: 'utknął', desc: 'brakuje polecenia', tag: 'popraw', tone: 'no' }],
      note: 'Napisz też, czego nie wiesz i kto to wie.' }] },
    { plik: 'pamiec', pytania: [92], svg: ['warstwy', {
      title: 'Lista, która tylko rośnie',
      alt: 'Mapa nieudanych logowań.',
      rows: [{ name: 'bez sprzątania', desc: 'każda pomyłka zostaje', tag: 'brak pamięci', tone: 'no' }, { name: 'z terminem', desc: 'starsze niż okno znikają', tag: 'stały rozmiar', tone: 'ok' }],
      note: 'Napastnik może wysłać miliony zmyślonych nazw.' }] },
  ],
};
