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
};
