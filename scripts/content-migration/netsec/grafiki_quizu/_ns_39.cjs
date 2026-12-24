module.exports = {
  '01': [
    { plik: 'pudelko', pytania: [1, 2, 3, 85, 86], svg: ['warstwy', {
      title: 'Pudełko w pudełku',
      alt: 'Gdzie jest log4j-core 2.11.2?',
      rows: [{ name: 'pom.xml', desc: 'nie ma wpisu', tag: 'nic nie widać', tone: 'no' }, { name: 'szukaj.jar', desc: 'duży, kupiony program', tag: 'zajrzyj', tone: 'host' }, { name: 'log4j-core 2.11.2', desc: 'JAR w środku JAR-a', tag: 'podatny', tone: 'no' }, { name: 'SBOM obrazu', desc: 'spis tego, co w środku', tag: 'widać', tone: 'ok' }],
      note: 'Szukaj w obrazie, nie tylko w kodzie.' }] },
    { plik: 'sklep', pytania: [4, 5, 6, 72, 82], svg: ['przeplyw', {
      title: 'Sekunda, która zmienia wszystko',
      alt: 'Usługa sklep.',
      steps: [{ code: 'HTTP', lines: ['próba', 'w logu'], tone: 'host' }, { code: 'LDAP', lines: ['połączenie', 'wyszło'], tone: 'no' }, { code: 'java', lines: ['uruchamia', 'sh i curl'], tone: 'no' }, { code: 'obrona', lines: ['odetnij', 'i zapisz ślady'], tone: 'ok' }],
      note: 'Sklep nie ma powodu uruchamiać powłoki.' }] },
    { plik: 'trzy', pytania: [7, 8, 9, 71, 83], svg: ['warstwy', {
      title: 'Podatna, atakowana, przejęta',
      alt: 'To trzy różne pytania.',
      rows: [{ name: 'faktury 2.17.1', desc: 'jest próba, wersja dobra', tag: 'bez skutku', tone: 'ok' }, { name: 'kursy 2.14.1', desc: 'jest próba, wyjście stoi', tag: 'podatna', tone: 'host' }, { name: 'sklep 2.14.1', desc: 'próba, połączenie, obcy proces', tag: 'przejęta', tone: 'no' }],
      note: 'Próba to jeszcze nie włamanie.' }] },
    { plik: 'kursy', pytania: [10, 11, 12, 74], svg: ['warstwy', {
      title: 'Jedna droga zamknięta',
      alt: 'Usługa kursy.',
      rows: [{ name: 'LDAP 1389', desc: 'firewall nie przepuszcza', tag: 'zamknięte', tone: 'ok' }, { name: 'DNS i inne porty', desc: 'może być druga droga', tag: 'sprawdź', tone: 'host' }, { name: 'biblioteka 2.14.1', desc: 'luka nadal jest', tag: 'załataj', tone: 'no' }],
      note: 'Po łacie zostaw też blokadę.' }] },
    { plik: 'raporty', pytania: [13, 14, 15, 73, 79, 81], svg: ['przeplyw', {
      title: 'Trujący list z drugiej ręki',
      alt: 'Raportów nikt nie odwiedził.',
      steps: [{ code: 'napastnik', lines: ['wysyła', 'tekst'], tone: 'no' }, { code: 'sklep', lines: ['zapisuje', 'go w logu'], tone: 'host' }, { code: 'raporty', lines: ['czytają', 'ten log'], tone: 'net' }, { code: 'DNS', lines: ['wychodzi', 'o 10:41'], tone: 'no' }],
      note: 'Poprawka jest potrzebna także w środku sieci.' }] },
    { plik: 'waf', pytania: [16, 17, 18, 70, 75, 91], svg: ['warstwy', {
      title: '2 z 7 czy 7 z 7?',
      alt: 'Dwie reguły w labie.',
      rows: [{ name: 'dokładny napis', desc: 'szuka jednego zapisu', tag: '2 z 7', tone: 'no' }, { name: 'po uproszczeniu', desc: 'ukrycia znikają', tag: '7 z 7', tone: 'ok' }, { name: 'jutro nowe ukrycie', desc: 'reguła może go nie znać', tag: 'nie wiadomo', tone: 'host' }, { name: 'dobra wersja', desc: 'zapis nie ma znaczenia', tag: 'działa', tone: 'ok' }],
      note: 'WAF pomaga, ale nie naprawia.' }] },
    { plik: 'apicore', pytania: [19, 20, 21, 62], svg: ['warstwy', {
      title: 'Podobna nazwa, inna część',
      alt: 'Co skaner naprawdę znalazł?',
      rows: [{ name: 'log4j-api', desc: 'sama wtyczka', tag: 'bez tej luki', tone: 'ok' }, { name: 'log4j-core', desc: 'zamienia tekst na wartości', tag: 'tu była luka', tone: 'no' }, { name: 'Logback', desc: 'inna biblioteka', tag: 'bez tej luki', tone: 'ok' }],
      note: 'Zapisz dowód, że core nie ma w obrazie.' }] },
    { plik: 'pamiec', pytania: [22, 23, 24, 77], svg: ['warstwy', {
      title: 'Nowy plik, stary proces',
      alt: 'Podmieniono JAR bez restartu.',
      rows: [{ name: 'dysk', desc: 'nowa wersja', tag: 'skan zielony', tone: 'ok' }, { name: 'pamięć procesu', desc: 'klasy z chwili startu', tag: 'stara wersja', tone: 'no' }, { name: 'po restarcie', desc: 'klasy wczytane od nowa', tag: 'nowa wersja', tone: 'ok' }],
      note: 'Porównaj czas startu z czasem podmiany.' }] },
    { plik: 'grudzien', pytania: [25, 26, 27, 66, 67, 80], svg: ['przeplyw', {
      title: 'Cztery poprawki w jednym miesiącu',
      alt: 'Grudzień 2021.',
      steps: [{ code: '2.15.0', lines: ['10 grudnia', 'niepełna'], tone: 'host' }, { code: '2.16.0', lines: ['13-14 grudnia', 'druga'], tone: 'host' }, { code: '2.17.0', lines: ['17-18 grudnia', 'blokada usługi'], tone: 'host' }, { code: '2.17.1', lines: ['28 grudnia', 'następna luka'], tone: 'net' }],
      note: 'Dziś bierz wersję, którą wskazuje Apache.' }] },
    { plik: 'flaga', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Flaga na chwilę',
      alt: 'formatMsgNoLookups w 2.14.1.',
      rows: [{ name: 'zwykła treść wpisu', desc: 'w labie bez połączenia', tag: 'pomogła', tone: 'ok' }, { name: 'inne ustawienia', desc: 'Apache ostrzega', tag: 'może nie pomóc', tone: 'no' }, { name: 'wspierana wersja', desc: 'flaga niepotrzebna', tag: 'cel', tone: 'ok' }],
      note: 'Obejście potrzebuje daty końca.' }] },
    { plik: 'wsrodku', pytania: [31, 32, 33, 78], svg: ['warstwy', {
      title: 'Nowy zamek, stary gość',
      alt: 'Załatano przejęty serwer.',
      rows: [{ name: 'łata', desc: 'zatrzyma następnych', tag: 'nowy zamek', tone: 'ok' }, { name: 'konto, klucz, zadanie', desc: 'droga powrotna włamywacza', tag: 'zostały', tone: 'no' }, { name: 'nowy serwer', desc: 'i nowe sekrety', tag: 'czysto', tone: 'ok' }],
      note: 'Jeden usunięty plik to za mało.' }] },
    { plik: 'dostawca', pytania: [34, 35, 36, 95], svg: ['warstwy', {
      title: 'Dostawca milczy',
      alt: 'Panel w Internecie, cztery dni.',
      rows: [{ name: 'czekać', desc: 'nie wiadomo, czy podatny', tag: 'ryzyko', tone: 'no' }, { name: 'VPN i lista osób', desc: 'panel działa dla kilku', tag: 'lepiej', tone: 'host' }, { name: 'wyłączyć', desc: 'jeśli da się bez niego', tag: 'najbezpieczniej', tone: 'ok' }],
      note: 'Milczenie nie znaczy: nie dotyczy.' }] },
    { plik: 'zmiana', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Kto zastąpi Darka?',
      alt: 'Akcja trwa wiele dni.',
      steps: [{ code: '0-12 h', lines: ['Darek', 'prowadzi'], tone: 'ok' }, { code: 'przekazanie', lines: ['notatka', 'i lista zadań'], tone: 'net' }, { code: '12-24 h', lines: ['Celina', 'prowadzi'], tone: 'ok' }, { code: '31 h', lines: ['jedna osoba', 'pomija klaster'], tone: 'no' }],
      note: 'Zastępstwo zaplanuj pierwszego dnia.' }] },
    { plik: 'pdfgen', pytania: [40, 41, 42, 93, 94], svg: ['warstwy', {
      title: 'Java coś uruchomiła',
      alt: 'Co przepuścić?',
      rows: [{ name: 'java i pdfgen, noc', desc: 'znana ścieżka i konto', tag: 'wyjątek', tone: 'ok' }, { name: 'java i sh', desc: 'nie ma powodu', tag: 'alarm', tone: 'no' }, { name: 'java i curl', desc: 'pobiera coś z sieci', tag: 'alarm', tone: 'no' }],
      note: 'Osobna reguła działa także bez próby w HTTP.' }] },
    { plik: 'wyjscie', pytania: [43, 44, 45, 87, 88], svg: ['warstwy', {
      title: 'Z kim rozmawia usługa?',
      alt: 'Usługa kursy.',
      rows: [{ name: 'baza, SSO, płatności', desc: 'potrzebne do pracy', tag: 'wolno', tone: 'ok' }, { name: 'firmowy DNS', desc: 'z limitem i logiem', tag: 'wolno', tone: 'host' }, { name: 'reszta Internetu', desc: 'także LDAP i RMI', tag: 'stop', tone: 'no' }],
      note: 'Po zmianie zrób próbny zakup.' }] },
    { plik: 'kanarek', pytania: [46, 47, 48, 64, 65], svg: ['warstwy', {
      title: 'Do kogo dzwoni test?',
      alt: 'Ten sam wynik, inny słuchacz.',
      rows: [{ name: 'obca strona', desc: 'zna już Twój adres i lukę', tag: 'wyciek', tone: 'no' }, { name: 'własny kanarek', desc: 'tylko liczy połączenia', tag: 'u Ciebie', tone: 'ok' }],
      note: 'Test wymaga też zgody właściciela.' }] },
    { plik: 'historia', pytania: [49, 50, 51, 96], svg: ['przeplyw', {
      title: 'Czego już nie widać?',
      alt: 'Logi HTTP z 7 dni.',
      steps: [{ code: 'dzień 0', lines: ['pierwsza', 'próba?'], tone: 'no' }, { code: 'dni 0-7', lines: ['logi', 'skasowane'], tone: 'no' }, { code: 'dni 7-14', lines: ['logi', 'są'], tone: 'ok' }, { code: 'dzień 14', lines: ['zaczyna się', 'badanie'], tone: 'net' }],
      note: 'DNS lub firewall mogą pamiętać dłużej.' }] },
    { plik: 'powrot', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Cofnięcie z luką w środku',
      alt: 'Plan powrotu.',
      steps: [{ code: '2.14.1', lines: ['stary', 'obraz'], tone: 'no' }, { code: 'łata', lines: ['nowe', 'wydanie'], tone: 'ok' }, { code: 'błąd', lines: ['trzeba', 'cofnąć'], tone: 'host' }, { code: 'dokąd?', lines: ['obraz', 'też z łatą'], tone: 'ok' }],
      note: 'Sprawdź wersję w obrazie zapasowym.' }] },
    { plik: 'piecset', pytania: [55, 56, 57], svg: ['warstwy', {
      title: '500 ataków?',
      alt: 'Co policzyć osobno?',
      rows: [{ name: 'zapisy w logu', desc: 'ten sam skaner', tag: '500', tone: 'host' }, { name: 'przejęte usługi', desc: 'obcy proces, ruch, plik', tag: 'policz osobno', tone: 'no' }],
      note: 'Liczba prób nie mówi o skutku.' }] },
    { plik: 'szablon', pytania: [58, 59, 60, 100], svg: ['przeplyw', {
      title: 'Luka wróciła po roku',
      alt: 'Stary szablon.',
      steps: [{ code: 'szablon', lines: ['stary', 'JAR'], tone: 'no' }, { code: 'kopia', lines: ['nowy', 'projekt'], tone: 'host' }, { code: 'CI', lines: ['zakazana', 'wersja'], tone: 'no' }, { code: 'stop', lines: ['budowanie', 'przerwane'], tone: 'ok' }],
      note: 'Napraw szablon, nie tylko projekty.' }] },
    { plik: 'lookup', pytania: [63, 76, 92], svg: ['przeplyw', {
      title: 'Tekst, który stał się poleceniem',
      alt: 'Log4j 2.14.1.',
      steps: [{ code: 'tekst', lines: ['szukano:', 'polecenie jndi'], tone: 'host' }, { code: 'log4j-core', lines: ['rozwija', 'ten zapis'], tone: 'no' }, { code: 'sieć', lines: ['dzwoni pod', 'cudzy adres'], tone: 'no' }, { code: 'dobra wersja', lines: ['zapisuje', 'sam tekst'], tone: 'ok' }],
      note: 'Parametr {} w starej wersji też był badany.' }] },
    { plik: 'wiadomosc', pytania: [89, 90], svg: ['warstwy', {
      title: 'Co napisać klientom?',
      alt: 'Znasz próby, nie znasz skutku.',
      rows: [{ name: 'dane są bezpieczne', desc: 'jutro może się okazać inaczej', tag: 'zgadujesz', tone: 'no' }, { name: 'dane skradziono', desc: 'nie ma na to dowodu', tag: 'zgadujesz', tone: 'no' }, { name: 'badamy, wieści o 18:00', desc: 'napisz także bez nowości', tag: 'prawda', tone: 'ok' }],
      note: 'Godzina następnej wiadomości uspokaja.' }] },
    { plik: 'spis', pytania: [97, 98, 99], svg: ['warstwy', {
      title: 'Pięć dni czy kwadrans?',
      alt: 'Czy to mamy? 80 usług.',
      rows: [{ name: 'ręczny spis', desc: '2 osoby po 5 dni', tag: '5 dni w ciemno', tone: 'no' }, { name: 'SBOM w jednej bazie', desc: 'jedno zapytanie', tag: '15 minut', tone: 'ok' }],
      note: 'Mierz do ostatniej poprawionej usługi.' }] },
  ],
  '02': [
    { plik: 'klasa', pytania: [1, 2, 3, 69], svg: ['warstwy', {
      title: 'Skąd wzięła się ta klasa?',
      alt: 'Ten sam commit.',
      rows: [{ name: 'repozytorium', desc: 'Raport', tag: '1 klasa', tone: 'ok' }, { name: 'maszyna główna', desc: 'Raport i Dodatek', tag: '2 klasy', tone: 'no' }, { name: 'maszyna kontrolna', desc: 'Raport', tag: '1 klasa', tone: 'ok' }],
      note: 'Podpis pliku głównego jest poprawny.' }] },
    { plik: 'minuta', pytania: [62, 63, 68, 70], svg: ['przeplyw', {
      title: 'Podmiana na minutę',
      alt: 'Dlaczego repozytorium jest czyste?',
      steps: [{ code: 'źródło', lines: ['dobry', 'kod'], tone: 'ok' }, { code: 'budowanie', lines: ['podmiana', 'na chwilę'], tone: 'no' }, { code: 'źródło', lines: ['znów', 'dobre'], tone: 'ok' }, { code: 'podpis', lines: ['na złym', 'pliku'], tone: 'no' }],
      note: 'Podpis nie wie, co było wcześniej.' }] },
    { plik: 'roznica', pytania: [4, 5, 6, 85], svg: ['warstwy', {
      title: 'Różny skrót to jeszcze nie atak',
      alt: 'Co się różni w środku?',
      rows: [{ name: 'data plików', desc: 'inna godzina budowania', tag: 'zwykłe', tone: 'ok' }, { name: 'kod klas', desc: 'inna wersja JDK', tag: 'wyrównaj', tone: 'host' }, { name: 'dodatkowa klasa', desc: 'nikt jej nie zna', tag: 'incydent', tone: 'no' }],
      note: 'Najpierw te same narzędzia.' }] },
    { plik: 'token', pytania: [7, 8, 72, 73, 81], svg: ['warstwy', {
      title: '403 wejścia, 400 przepustek',
      alt: 'Porównanie dwóch dzienników.',
      rows: [{ name: 'chmura', desc: 'logowania tokenem', tag: '403', tone: 'net' }, { name: 'IdP', desc: 'wydane tokeny', tag: '400', tone: 'net' }, { name: 'x1, x2, x3', desc: 'nikt ich nie wydał', tag: '3', tone: 'no' }],
      note: 'Podrobione albo zgubiono log.' }] },
    { plik: 'klucz', pytania: [9, 49, 50, 51, 88], svg: ['warstwy', {
      title: 'Stary klucz musi umrzeć',
      alt: 'Komu ufa chmura?',
      rows: [{ name: 'sam nowy certyfikat', desc: 'stary nadal jest na liście', tag: 'stary działa', tone: 'no' }, { name: 'stary usunięty', desc: 'token starym kluczem', tag: 'odmowa', tone: 'ok' }],
      note: 'Sprawdź to próbą, nie datą.' }] },
    { plik: 'trzydziesci', pytania: [10, 11, 12, 74], svg: ['warstwy', {
      title: 'Z 3 zrobiło się 33',
      alt: 'Zniknęło 30 wpisów IdP.',
      rows: [{ name: '30 tokenów', desc: 'z godzin przerwy', tag: 'brak logu', tone: 'host' }, { name: '3 tokeny', desc: 'spoza przerwy', tag: 'podejrzane', tone: 'no' }],
      note: 'Brak logów ukrywa prawdziwy problem.' }] },
    { plik: 'telefon', pytania: [13, 14, 15, 67], svg: ['przeplyw', {
      title: 'Czy to Twój telefon?',
      alt: 'Drugi telefon w MFA.',
      steps: [{ code: 'noc', lines: ['nowy', 'telefon'], tone: 'host' }, { code: 'pytanie', lines: ['rozmowa', 'z pracownikiem'], tone: 'net' }, { code: 'nie', lines: ['to nie', 'jego'], tone: 'no' }, { code: 'konto', lines: ['zbadaj', 'całe'], tone: 'ok' }],
      note: 'Tak zaczęło się wykrycie w FireEye.' }] },
    { plik: 'cisza', pytania: [16, 17, 18, 66], svg: ['przeplyw', {
      title: 'Test 15 minut, cisza 12 dni',
      alt: 'Jak ominięto test?',
      steps: [{ code: '0-15 min', lines: ['test', 'zielony'], tone: 'ok' }, { code: 'do 14 dni', lines: ['program', 'czeka'], tone: 'host' }, { code: 'dzień 12', lines: ['pyta', 'nowe domeny'], tone: 'no' }, { code: 'alarm', lines: ['działa', 'stale'], tone: 'ok' }],
      note: 'Oglądaj DNS od dnia instalacji.' }] },
    { plik: 'ci', pytania: [19, 20, 21, 79], svg: ['warstwy', {
      title: 'Od PR do produkcji',
      alt: 'Gdzie leży klucz?',
      rows: [{ name: 'CI z kluczem SSH', desc: 'kod z PR sięgnie po klucz', tag: 'produkcja', tone: 'no' }, { name: 'osobny krok wdrożenia', desc: 'po zgodzie, krótki token', tag: 'kontrola', tone: 'ok' }],
      note: 'CI wykonuje cudzy kod z pluginów.' }] },
    { plik: 'piec', pytania: [22, 23, 24, 77], svg: ['przeplyw', {
      title: 'Pięć miesięcy przed łatą',
      alt: 'Co się działo w tym czasie?',
      steps: [{ code: 'dzień 0', lines: ['zła wersja', 'zainstalowana'], tone: 'no' }, { code: 'miesiące', lines: ['konta, chmura', 'sekrety'], tone: 'host' }, { code: 'łata', lines: ['drzwi', 'zamknięte'], tone: 'ok' }, { code: 'badanie', lines: ['od dnia 0', 'a nie od łaty'], tone: 'net' }],
      note: 'Łata nie cofa tego, co już zrobiono.' }] },
    { plik: 'dwoje', pytania: [25, 26, 27, 83], svg: ['warstwy', {
      title: 'Dwie maszyny, jeden klucz',
      alt: 'Czy to naprawdę niezależne?',
      rows: [{ name: 'Celina i Celina', desc: 'jedno przejęte konto', tag: 'oba złe', tone: 'no' }, { name: 'Celina i Marek', desc: 'trzeba przejąć dwa konta', tag: 'trudniej', tone: 'ok' }],
      note: 'Liczą się osoby, nie nazwy serwerów.' }] },
    { plik: 'maka', pytania: [28, 29, 30, 78], svg: ['warstwy', {
      title: 'Zgodne i złe',
      alt: 'Wspólny kompilator.',
      rows: [{ name: 'jeden zły kompilator', desc: 'oba pliki takie same', tag: 'nie widać', tone: 'no' }, { name: 'dwa źródła narzędzi', desc: 'różnica się pokaże', tag: 'widać', tone: 'ok' }, { name: 'zły kod w Gicie', desc: 'oba pliki takie same', tag: 'czyta człowiek', tone: 'host' }],
      note: 'Zgodność nie znaczy: dobrze.' }] },
    { plik: 'aktualizacje', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Bać się aktualizacji?',
      alt: 'Dwa różne ryzyka.',
      rows: [{ name: 'nigdy', desc: 'znane luki zostają', tag: 'groźne', tone: 'no' }, { name: 'od razu wszędzie', desc: 'zła wersja trafi do każdego', tag: 'groźne', tone: 'no' }, { name: 'etapami', desc: 'kilka maszyn i kontrola', tag: 'rozsądne', tone: 'ok' }],
      note: 'Sprawdzaj też pochodzenie pliku.' }] },
    { plik: 'hasla', pytania: [34, 35, 36, 91, 92], svg: ['warstwy', {
      title: 'Jeden program, 400 haseł',
      alt: 'Gdy przejmą serwer nadzoru.',
      rows: [{ name: 'jedno konto do sieci', desc: 'otwiera wszystko', tag: '400 urządzeń', tone: 'no' }, { name: 'konto na oddział', desc: 'otwiera jeden oddział', tag: 'mniej szkody', tone: 'ok' }],
      note: 'Mierz czas odcięcia ostatniego konta.' }] },
    { plik: 'podpis', pytania: [37, 38, 39, 40, 41, 42, 76, 89], svg: ['warstwy', {
      title: 'Kto trzyma pieczątkę?',
      alt: 'Podpis i zapis pochodzenia.',
      rows: [{ name: 'skrypt projektu', desc: 'zmieni go każdy PR', tag: 'cudza ręka', tone: 'no' }, { name: 'platforma', desc: 'zapisuje, co zbudowano', tag: 'pochodzenie', tone: 'ok' }, { name: 'osobna usługa', desc: 'podpisuje po kontroli', tag: 'podpis', tone: 'ok' }],
      note: 'Projekt może poprosić, nie decydować.' }] },
    { plik: 'retencja', pytania: [43, 44, 45, 95], svg: ['przeplyw', {
      title: 'Logi krótsze niż atak',
      alt: '160 dni i 30 dni.',
      steps: [{ code: 'dzień 0', lines: ['atak', 'początek'], tone: 'no' }, { code: 'dni 0-130', lines: ['logów', 'już nie ma'], tone: 'no' }, { code: 'dni 130-160', lines: ['logi', 'są'], tone: 'ok' }, { code: 'dziś', lines: ['raport', 'mówi o luce'], tone: 'net' }],
      note: 'Zapisz w raporcie, czego nie widać.' }] },
    { plik: 'osiemnascie', pytania: [46, 47, 48, 64, 65], svg: ['warstwy', {
      title: 'Kto był naprawdę celem?',
      alt: 'Trzy różne pytania.',
      rows: [{ name: 'miał zatrutą wersję', desc: 'pobrał aktualizację', tag: 'ok. 18 000', tone: 'host' }, { name: 'napastnik poszedł dalej', desc: 'wybrane firmy i urzędy', tag: 'ok. 100 i 9', tone: 'no' }],
      note: 'Wersja to początek pytania, nie odpowiedź.' }] },
    { plik: 'data', pytania: [52, 53, 54, 71, 97, 98], svg: ['warstwy', {
      title: 'Kiedy dwa JAR-y są równe?',
      alt: 'Powtarzalne budowanie.',
      rows: [{ name: 'stała data', desc: 'outputTimestamp', tag: 'potrzebne', tone: 'ok' }, { name: 'stałe wersje', desc: 'JDK, Maven, pluginy', tag: 'potrzebne', tone: 'ok' }, { name: 'SNAPSHOT', desc: 'jutro może być inny', tag: 'psuje', tone: 'no' }, { name: 'ścieżka w pliku', desc: 'inny katalog ją pokaże', tag: 'psuje', tone: 'no' }],
      note: 'Potem każda różnica coś znaczy.' }] },
    { plik: 'edr', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Szybciej, ale po ciemku',
      alt: 'Agent na serwerze CI.',
      rows: [{ name: 'wyłączony', desc: 'nikt nic nie widzi', tag: 'brak alarmu', tone: 'no' }, { name: 'włączony', desc: 'próbny proces widać', tag: 'do 5 minut', tone: 'ok' }],
      note: 'Wyjątek ma mieć właściciela i datę.' }] },
    { plik: 'oauth', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Hasło nowe, dostęp stary',
      alt: 'Aplikacja czyta skrzynki.',
      rows: [{ name: 'nowe hasła osób', desc: 'aplikacja ma własny klucz', tag: 'czyta dalej', tone: 'no' }, { name: 'zgoda usunięta', desc: 'klucz nic nie otwiera', tag: 'koniec', tone: 'ok' }],
      note: 'Po ataku przejrzyj nowe zgody.' }] },
    { plik: 'trzeci', pytania: [86, 90], svg: ['warstwy', {
      title: 'Dwa głosy przeciw jednemu',
      alt: 'Po co trzecie budowanie?',
      rows: [{ name: 'maszyna 1', desc: '02a1...', tag: 'inny', tone: 'no' }, { name: 'maszyna 2', desc: '8198...', tag: 'taki sam', tone: 'ok' }, { name: 'maszyna 3', desc: '8198...', tag: 'taki sam', tone: 'ok' }],
      note: 'Przy dwóch wynikach nie wiesz, który jest zły.' }] },
    { plik: 'uczenie', pytania: [93, 94], svg: ['warstwy', {
      title: 'Czego uczy się alarm?',
      alt: '30 dni obserwacji serwera.',
      rows: [{ name: 'atak już trwa', desc: 'uznasz go za zwykły ruch', tag: 'cisza', tone: 'no' }, { name: 'lista dozwolonych', desc: 'reszta nie przejdzie', tag: 'blokada', tone: 'ok' }],
      note: 'Alarm mówi po fakcie, lista zatrzymuje.' }] },
    { plik: 'runner', pytania: [99, 100], svg: ['warstwy', {
      title: 'Co zostaje po zadaniu?',
      alt: 'Mały zespół, małe koszty.',
      rows: [{ name: 'stała maszyna', desc: 'wczorajszy plik nadal jest', tag: 'zostaje', tone: 'no' }, { name: 'świeży runner', desc: 'zaczyna od zera', tag: 'znika', tone: 'ok' }, { name: 'token OIDC', desc: 'na jedno zadanie', tag: 'wygasa', tone: 'ok' }],
      note: 'Stały klucz działa do wykrycia wycieku.' }] },
  ],
  '03': [
    { plik: 'dwiedrogi', pytania: [1, 2, 3, 67, 70], svg: ['warstwy', {
      title: 'Łatka zamyka jedną drogę',
      alt: 'Zajęte z 400 komputerów.',
      rows: [{ name: 'bez łatki, sama luka', desc: 'robak używa luki', tag: '162', tone: 'host' }, { name: 'łatka, sama luka', desc: 'nie ma drogi', tag: '1', tone: 'ok' }, { name: 'łatka, luka i hasła', desc: 'wchodzi hasłem', tag: '400', tone: 'no' }],
      note: 'Druga droga to wspólne hasło.' }] },
    { plik: 'admin', pytania: [4, 5, 6], svg: ['przeplyw', {
      title: 'Hasło zostaje w pamięci',
      alt: 'Administrator domeny na laptopie.',
      steps: [{ code: 'naprawa', lines: ['admin', 'się loguje'], tone: 'host' }, { code: 'pamięć', lines: ['zostaje', 'ślad hasła'], tone: 'no' }, { code: 'robak', lines: ['zabiera go', 'z laptopa'], tone: 'no' }, { code: 'dalej', lines: ['otwiera', 'całą domenę'], tone: 'no' }],
      note: 'To konto ma działać tylko z osobnych stacji.' }] },
    { plik: 'obie', pytania: [7, 8, 9, 71, 72, 93], svg: ['warstwy', {
      title: 'Jedna ochrona haseł to za mało',
      alt: 'Model luki i haseł, z 400.',
      rows: [{ name: 'różne hasła lokalne', desc: 'zostaje admin domeny', tag: '400', tone: 'no' }, { name: 'admin poza stacjami', desc: 'zostaje hasło lokalne', tag: '400', tone: 'no' }, { name: 'obie razem', desc: 'zostaje sama luka', tag: '162', tone: 'host' }, { name: 'obie i łatka wszędzie', desc: 'nie ma żadnej drogi', tag: '1', tone: 'ok' }],
      note: 'Zamknij wszystkie drogi naraz.' }] },
    { plik: 'sciany', pytania: [10, 11, 12, 73, 81], svg: ['warstwy', {
      title: 'Ile daje ściana?',
      alt: 'Model luki i haseł, z 400.',
      rows: [{ name: 'płaska sieć', desc: 'każdy widzi każdego', tag: '400', tone: 'no' }, { name: '10 podsieci', desc: 'stoi jedna po 40 maszyn', tag: '40', tone: 'ok' }],
      note: 'W tym jednym pokoju nadal się pali.' }] },
    { plik: 'kopia', pytania: [13, 14, 15, 52, 53, 54, 74, 82, 88], svg: ['warstwy', {
      title: 'Która kopia przeżyje?',
      alt: 'Robak ma prawa serwera.',
      rows: [{ name: 'stale podłączona', desc: 'to samo konto może kasować', tag: 'zniszczona', tone: 'no' }, { name: 'offline', desc: 'nie ma do niej drogi', tag: 'zostaje', tone: 'ok' }, { name: 'nieprzećwiczona', desc: 'zielone kółko od roku', tag: 'nie wiadomo', tone: 'host' }],
      note: 'Serwer kopii sam przychodzi po dane.' }] },
    { plik: 'tozsamosc', pytania: [16, 17, 18, 76, 78, 89], svg: ['przeplyw', {
      title: 'Pliki są, a nikt nie wejdzie',
      alt: 'Kolejność powrotu.',
      steps: [{ code: 'sieć', lines: ['drogi', 'i DNS'], tone: 'net' }, { code: 'czas', lines: ['bez niego', 'brak logowania'], tone: 'net' }, { code: 'domena', lines: ['kto może', 'wejść?'], tone: 'host' }, { code: 'usługi', lines: ['sklep', 'i pliki'], tone: 'ok' }],
      note: 'Ćwicz powrót bez głównej domeny.' }] },
    { plik: 'wylacznik', pytania: [19, 20, 21, 65, 77], svg: ['warstwy', {
      title: 'Domena, która pomaga',
      alt: 'WannaCry pyta przed startem.',
      rows: [{ name: 'domena odpowiada', desc: 'robak kończy pracę', tag: 'stop', tone: 'ok' }, { name: 'domena zablokowana', desc: 'robak rusza dalej', tag: 'szkoda', tone: 'no' }, { name: 'nowa wersja', desc: 'może wcale nie pytać', tag: 'brak hamulca', tone: 'host' }],
      note: 'Przeczytaj analizę, zanim zablokujesz.' }] },
    { plik: 'wiper', pytania: [22, 23, 24, 68, 99, 100], svg: ['warstwy', {
      title: 'Okup czy maska?',
      alt: 'Czy klucz w ogóle istnieje?',
      rows: [{ name: 'ransomware', desc: 'klucz bywa u napastnika', tag: 'może oddać', tone: 'host' }, { name: 'wiper', desc: 'klucza nie da się użyć', tag: 'dane przepadły', tone: 'no' }, { name: 'kopia offline', desc: 'nie pyta o klucz', tag: 'wracasz', tone: 'ok' }],
      note: 'Najpierw: czy to możliwe? Potem: czy płacić?' }] },
    { plik: 'rtg', pytania: [25, 26, 27, 91, 92], svg: ['warstwy', {
      title: 'Aparat bez łatki',
      alt: '12 starych urządzeń.',
      rows: [{ name: 'zwykła podsieć', desc: 'widzi go całe biuro', tag: 'luka czeka', tone: 'no' }, { name: 'własna strefa', desc: 'widzi go jeden serwer', tag: 'trudno dojść', tone: 'ok' }, { name: 'ściana między nimi', desc: 'jeden nie zajmie reszty', tag: '1 z 12', tone: 'ok' }],
      note: 'Planuj razem z personelem medycznym.' }] },
    { plik: 'powrot', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Czysta maszyna w chorej sieci',
      alt: '20 stacji zajętych drugi raz.',
      steps: [{ code: 'odtworzona', lines: ['czysta', 'stacja'], tone: 'ok' }, { code: 'stara sieć', lines: ['ta sama', 'droga'], tone: 'no' }, { code: 'najpierw', lines: ['łatka, hasło', 'segment'], tone: 'net' }, { code: 'doba', lines: ['bez', 'zakażenia'], tone: 'ok' }],
      note: 'Sprawdź jedną, zanim zrobisz dwieście.' }] },
    { plik: 'internet', pytania: [31, 32, 33, 75], svg: ['warstwy', {
      title: 'Odcięli Internet, a robak idzie',
      alt: 'SMB, port 445.',
      rows: [{ name: 'firma do świata', desc: 'kabel odłączony', tag: 'stop', tone: 'ok' }, { name: 'stacja do stacji', desc: '445 nadal otwarty', tag: 'idzie dalej', tone: 'no' }],
      note: 'Zamknij przełączniki i firewall na stacjach.' }] },
    { plik: 'medoc', pytania: [34, 35, 36, 66], svg: ['przeplyw', {
      title: 'Jak wszedł NotPetya?',
      alt: 'Program do podatków.',
      steps: [{ code: 'dostawca', lines: ['przejęty', 'serwer'], tone: 'no' }, { code: 'aktualizacja', lines: ['zatruta', 'wersja'], tone: 'no' }, { code: 'program', lines: ['wysokie', 'prawa'], tone: 'host' }, { code: 'sieć', lines: ['cała', 'firma'], tone: 'no' }],
      note: 'Osobna maszyna zatrzymałaby szkodę na sobie.' }] },
    { plik: 'drukarka', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Jedna drukarka, stara droga',
      alt: 'SMBv1 w firmie.',
      rows: [{ name: 'SMBv1 dla wszystkich', desc: 'z powodu jednej drukarki', tag: 'luka wszędzie', tone: 'no' }, { name: 'drukarka za ścianą', desc: 'widzi ją serwer wydruku', tag: 'luka obok', tone: 'host' }, { name: 'nowa drukarka', desc: 'SMBv1 niepotrzebne', tag: 'luki nie ma', tone: 'ok' }],
      note: 'Wyjątek też ma mieć datę końca.' }] },
    { plik: 'bazy', pytania: [40, 41, 42, 79], svg: ['warstwy', {
      title: 'Ten sam błąd w Javie',
      alt: 'Dziesięć usług, jedna przejęta.',
      rows: [{ name: 'wspólne hasło', desc: 'otwiera wszystkie bazy', tag: '10 baz', tone: 'no' }, { name: 'osobne hasła', desc: 'otwiera swoją bazę', tag: '1 baza', tone: 'ok' }],
      note: 'Jeden token do wszystkiego to klucz do hotelu.' }] },
    { plik: 'kontakty', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Gdzie jest numer telefonu?',
      alt: 'Robak wyłączył Teams.',
      rows: [{ name: 'w Teams', desc: 'program nie działa', tag: 'brak', tone: 'no' }, { name: 'w poczcie', desc: 'może zaraz zniknąć', tag: 'niepewne', tone: 'host' }, { name: 'na papierze', desc: 'działa bez prądu', tag: 'jest', tone: 'ok' }],
      note: 'Ćwicz zbiórkę: 15 minut bez poczty.' }] },
    { plik: 'spis', pytania: [46, 47, 48, 97], svg: ['przeplyw', {
      title: 'Komputer, którego nie ma',
      alt: 'Stary serwer wrócił.',
      steps: [{ code: 'spis', lines: ['nie zna', 'tej maszyny'], tone: 'no' }, { code: 'DHCP', lines: ['dał jej', 'adres'], tone: 'host' }, { code: 'porównanie', lines: ['jest obca', 'maszyna'], tone: 'net' }, { code: 'osobna sieć', lines: ['czeka', 'na łatkę'], tone: 'ok' }],
      note: 'Procent łatek nie widzi maszyn spoza spisu.' }] },
    { plik: 'kierunek', pytania: [49, 50, 51, 87], svg: ['warstwy', {
      title: 'Kto do kogo może przez SMB?',
      alt: 'Praca i robak.',
      rows: [{ name: 'stacja do serwera', desc: 'ludzie otwierają pliki', tag: 'wolno', tone: 'ok' }, { name: 'stacja do stacji', desc: 'prawie nikt nie potrzebuje', tag: 'stop', tone: 'no' }, { name: 'serwer do stacji', desc: 'niepotrzebne', tag: 'stop', tone: 'no' }],
      note: 'Zabierz robakowi drogę, a ludziom zostaw pliki.' }] },
    { plik: 'model', pytania: [55, 56, 57], svg: ['warstwy', {
      title: '13 to nie obietnica',
      alt: 'Średnia z 40 prób.',
      rows: [{ name: 'model', desc: '400 maszyn, znane drogi', tag: 'średnio 13', tone: 'net' }, { name: 'Twoja firma', desc: 'wyjątki i drogi spoza spisu', tag: 'nie wiadomo', tone: 'host' }],
      note: 'Raport mówi też, czego nie policzono.' }] },
    { plik: 'osiem', pytania: [58, 59, 60, 64, 98], svg: ['przeplyw', {
      title: 'Osiem tygodni na łatkę',
      alt: 'Wiosna 2017.',
      steps: [{ code: '14 marca', lines: ['łatka', 'MS17-010'], tone: 'ok' }, { code: '14 kwietnia', lines: ['EternalBlue', 'w sieci'], tone: 'no' }, { code: '12 maja', lines: ['atak', 'WannaCry'], tone: 'no' }, { code: '27 czerwca', lines: ['atak', 'NotPetya'], tone: 'no' }],
      note: 'Kiedyś to nie jest data.' }] },
    { plik: 'jeden', pytania: [61, 80, 85], svg: ['warstwy', {
      title: 'Dlaczego minuty są ważne?',
      alt: '30 stacji w 12 minut.',
      rows: [{ name: 'zwykły program', desc: 'czeka na kliknięcie', tag: 'jedna maszyna', tone: 'host' }, { name: 'robak', desc: 'sam szuka następnej', tag: 'cała sieć', tone: 'no' }, { name: 'najpierw odetnij', desc: 'analiza potem', tag: 'mniejsza szkoda', tone: 'ok' }],
      note: 'Promień szkody: ile zajmie od jednej?' }] },
    { plik: 'zasieg', pytania: [83, 84], svg: ['warstwy', {
      title: 'Dokąd dojdzie z A?',
      alt: 'Metoda zasieg(), biuro do biura.',
      rows: [{ name: 'B, biuro', desc: 'to samo hasło co A', tag: 'zajęta', tone: 'no' }, { name: 'C, produkcja', desc: 'hasło pasuje, nie ma drogi', tag: 'bezpieczna', tone: 'ok' }],
      note: 'Potrzebne są dwie rzeczy: droga i wejście.' }] },
    { plik: 'budzet', pytania: [94, 96], svg: ['warstwy', {
      title: 'Po co ściana, gdy wynik to 1?',
      alt: 'Łatka i obie ochrony haseł.',
      rows: [{ name: 'wszystko zrobione', desc: 'tak zakłada model', tag: '1', tone: 'ok' }, { name: 'pominięta maszyna', desc: 'stare hasło lub brak łatki', tag: 'znów więcej', tone: 'no' }, { name: 'ściana obok', desc: 'szkoda zostaje w strefie', tag: 'zapas', tone: 'ok' }],
      note: 'Ochronę potwierdza odrzucona próba.' }] },
  ],
  '04': [
    { plik: 'pol', pytania: [1, 2, 3, 63, 64, 93, 94], svg: ['warstwy', {
      title: 'Pół sekundy za dużo',
      alt: 'Czas logowania SSH.',
      rows: [{ name: 'stara liblzma', desc: 'zwykłe wahanie do 0,05 s', tag: '0,299 s', tone: 'ok' }, { name: 'nowa liblzma', desc: 'ktoś robi dodatkową pracę', tag: '0,807 s', tone: 'no' }, { name: 'różnica', desc: 'próg alarmu 0,15 s', tag: '0,508 s', tone: 'host' }],
      note: 'Alarm mówi: wyjaśnij, a nie: włamanie.' }] },
    { plik: 'wzorzec', pytania: [4, 5, 6, 73, 80, 83], svg: ['przeplyw', {
      title: 'Skąd jest ten plik?',
      alt: 'build-to-host.m4.',
      steps: [{ code: 'paczka', lines: ['jest plik', '274 wiersze'], tone: 'host' }, { code: 'repozytorium', lines: ['nie ma', 'tego pliku'], tone: 'no' }, { code: 'gnulib', lines: ['wzorzec', 'pliku'], tone: 'net' }, { code: 'porównaj', lines: ['inne tylko', 'lata w wierszu 3'], tone: 'ok' }],
      note: 'Nie bierz wzorca z badanej paczki.' }] },
    { plik: 'binarne', pytania: [7, 8, 9, 66, 88], svg: ['warstwy', {
      title: 'Plik, którego nie da się przeczytać',
      alt: 'Test z zepsutym archiwum.',
      rows: [{ name: 'sam plik', desc: 'opis: nowe ziarno losowe', tag: 'trzeba wierzyć', tone: 'no' }, { name: 'plik i skrypt', desc: 'każdy zrobi go od zera', tag: 'da się sprawdzić', tone: 'ok' }],
      note: 'W dwóch takich plikach ukryto furtkę xz.' }] },
    { plik: 'nacisk', pytania: [10, 11, 12, 52, 53, 54, 69], svg: ['przeplyw', {
      title: '28 miesięcy zaufania',
      alt: 'Projekt xz.',
      steps: [{ code: '10.2021', lines: ['pierwsza', 'poprawka'], tone: 'ok' }, { code: '2022', lines: ['obcy ludzie', 'naciskają'], tone: 'host' }, { code: '12.2022', lines: ['dostaje', 'prawa'], tone: 'host' }, { code: '02.2024', lines: ['furtka', 'w wydaniu'], tone: 'no' }],
      note: 'Prawdziwa pomoc nie żąda kluczy.' }] },
    { plik: 'siedem', pytania: [13, 14, 15, 46, 47, 48, 79, 90], svg: ['warstwy', {
      title: 'Co daje czekanie?',
      alt: 'Złe xz było w sieci 34 dni.',
      rows: [{ name: 'pierwszy dzień', desc: 'skaner: 0, testy zielone', tag: 'nic nie widać', tone: 'no' }, { name: 'po 7 dniach', desc: 'część złych wydań już znana', tag: 'lepiej', tone: 'host' }, { name: 'po 34 dniach', desc: 'sprawa xz wyszła na jaw', tag: 'wiadomo', tone: 'ok' }],
      note: 'Pilnej łatki nie odkładaj.' }] },
    { plik: 'dwalitery', pytania: [16, 17, 18, 75], svg: ['warstwy', {
      title: 'Ta sama nazwa, inny kod',
      alt: 'Skaner znalazł xz.',
      rows: [{ name: 'liblzma 5.6.1', desc: 'biblioteka Linuksa', tag: 'furtka', tone: 'no' }, { name: 'org.tukaani:xz', desc: 'biblioteka Javy', tag: 'bez furtki', tone: 'ok' }],
      note: 'Obraz z Linuksem sprawdź osobno.' }] },
    { plik: 'gdzie', pytania: [19, 20, 21, 85, 86], svg: ['warstwy', {
      title: 'Serwery czyste, a reszta?',
      alt: 'Gdzie szukać 5.6.1?',
      rows: [{ name: '80 serwerów', desc: 'stabilny system', tag: 'czyste', tone: 'ok' }, { name: '3 laptopy', desc: 'system testowy', tag: 'zła wersja', tone: 'no' }, { name: 'obraz CI', desc: 'buduje programy dla innych', tag: 'zła wersja', tone: 'no' }],
      note: 'Pytaj menedżer pakietów, nie podejrzany program.' }] },
    { plik: 'posel', pytania: [22, 23, 24, 43, 44, 45], svg: ['warstwy', {
      title: 'Wyłączyć test, bo krzyczy?',
      alt: 'Valgrind i fuzzing.',
      rows: [{ name: 'wyłącz bez powodu', desc: 'problem zostaje', tag: 'cisza', tone: 'no' }, { name: 'znajdź wersję', desc: 'od kiedy tak się dzieje?', tag: 'przyczyna', tone: 'ok' }, { name: 'wyjątek', desc: 'powód, osoba, data końca', tag: 'kontrola', tone: 'host' }],
      note: 'Ostrzeżenie mogło dotyczyć właśnie furtki.' }] },
    { plik: 'podpis', pytania: [25, 26, 27, 78, 89], svg: ['warstwy', {
      title: 'Co przeszło dobrze?',
      alt: 'Złe wydanie xz 5.6.1.',
      rows: [{ name: 'podpis', desc: 'podpisał prawdziwy opiekun', tag: 'zgodny', tone: 'host' }, { name: 'suma SHA-256', desc: 'to ta sama zła paczka', tag: 'zgodna', tone: 'host' }, { name: 'własne budowanie', desc: 'wynik jest inny', tag: 'różnica', tone: 'ok' }],
      note: 'Podpis mówi kto, a nie co.' }] },
    { plik: 'jeden', pytania: [28, 29, 30, 81], svg: ['warstwy', {
      title: 'Ile osób stoi za kodem?',
      alt: 'Udział najaktywniejszej osoby.',
      rows: [{ name: 'hibernate-orm', desc: 'wynik 7,2', tag: '38%', tone: 'ok' }, { name: 'jackson-databind', desc: 'wynik 7,8', tag: '81%', tone: 'host' }, { name: 'flyway', desc: 'wynik 4,8', tag: '93%', tone: 'no' }],
      note: 'Dobry wynik i jedna osoba mogą iść w parze.' }] },
    { plik: 'gson', pytania: [31, 32, 33, 34, 35, 36, 74, 84], svg: ['warstwy', {
      title: 'Dodatkowa klasa: dobra czy zła?',
      alt: 'Pytanie brzmi: z czego powstała?',
      rows: [{ name: 'GsonBuildConfig', desc: 'szablon jest w repozytorium', tag: 'znana', tone: 'ok' }, { name: 'inna klasa', desc: 'nikt nie wie, skąd jest', tag: 'zatrzymaj', tone: 'no' }],
      note: 'Zbuduj ten sam tag i zobacz, czy się pojawi.' }] },
    { plik: 'bezssh', pytania: [37, 38, 39, 58, 59, 60, 67], svg: ['warstwy', {
      title: 'Zła wersja, a furtka śpi',
      alt: 'Co było potrzebne do ataku?',
      rows: [{ name: 'x86-64 z sshd', desc: 'cała droga jest gotowa', tag: 'groźne', tone: 'no' }, { name: 'obraz bez SSH', desc: 'nie ma sshd', tag: 'wymień', tone: 'host' }, { name: 'ARM', desc: 'znany kod się nie włącza', tag: 'wymień', tone: 'host' }],
      note: 'Złej wersji nie trzymamy w żadnym wypadku.' }] },
    { plik: 'zgloszenia', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Kto przeczyta ostrzeżenie?',
      alt: 'Skrzynka na zgłoszenia luk.',
      rows: [{ name: 'jedna osoba', desc: 'może je schować', tag: 'cisza', tone: 'no' }, { name: 'dwie osoby', desc: 'druga zapyta, co dalej', tag: 'dobrze', tone: 'ok' }, { name: 'publicznie', desc: 'czytają też napastnicy', tag: 'za wcześnie', tone: 'host' }],
      note: 'W xz taki dostęp miał napastnik.' }] },
    { plik: 'wynik', pytania: [49, 50, 51, 76, 77], svg: ['warstwy', {
      title: 'Czy niski wynik to furtka?',
      alt: 'OpenSSF Scorecard, grudzień 2026.',
      rows: [{ name: 'pgjdbc', desc: 'dobre zwyczaje', tag: '8,1', tone: 'ok' }, { name: 'xz', desc: 'tu była furtka', tag: '5,8', tone: 'no' }, { name: 'lombok', desc: 'furtki nie znaleziono', tag: '3,6', tone: 'host' }],
      note: 'Wynik mówi o zwyczajach, nie o ludziach.' }] },
    { plik: 'slad', pytania: [55, 56, 57, 99], svg: ['warstwy', {
      title: 'Wejście bez hasła',
      alt: 'Trzy dni ze złą wersją.',
      rows: [{ name: 'dziennik logowań', desc: 'nie musi nic pokazać', tag: 'cisza', tone: 'host' }, { name: 'cofnięcie wersji', desc: 'skopiowane sekrety zostają', tag: 'za mało', tone: 'no' }, { name: 'nowy serwer i klucze', desc: 'stare nic nie otwierają', tag: 'dobrze', tone: 'ok' }],
      note: 'Brak śladu to nie dowód, że nikt nie wszedł.' }] },
    { plik: 'droga', pytania: [65, 68], svg: ['przeplyw', {
      title: 'Od paczki do SSH',
      alt: 'Dlaczego repozytorium nie wystarczyło?',
      steps: [{ code: 'repozytorium', lines: ['dziwne pliki', 'testowe'], tone: 'host' }, { code: 'paczka', lines: ['dodatkowy', 'skrypt'], tone: 'no' }, { code: 'liblzma', lines: ['furtka', 'w środku'], tone: 'no' }, { code: 'sshd', lines: ['ładuje ją', 'przez systemd'], tone: 'no' }],
      note: 'Sam OpenSSH nie używa liblzma.' }] },
    { plik: 'paczka', pytania: [71, 72, 91, 92], svg: ['warstwy', {
      title: '117 plików w godzinę',
      alt: 'xz 5.6.4, dobra wersja.',
      rows: [{ name: 'repozytorium', desc: 'tu czytasz kod', tag: '489 plików', tone: 'net' }, { name: 'paczka', desc: 'to instalujesz', tag: '605 plików', tone: 'net' }, { name: 'tylko w paczce', desc: '96 354 wiersze', tag: '117 plików', tone: 'host' }, { name: 'jak sprawdzić?', desc: 'zrób od nowa i porównaj', tag: 'bez czytania', tone: 'ok' }],
      note: 'Prościej: buduj wprost z repozytorium.' }] },
    { plik: 'budowanie', pytania: [82, 97, 98], svg: ['warstwy', {
      title: 'Które biblioteki najpierw?',
      alt: '300 bibliotek, 4 godziny.',
      rows: [{ name: 'Lombok, wtyczki', desc: 'zmieniają to, co powstaje', tag: 'najpierw', tone: 'no' }, { name: 'Spring Security', desc: 'sprawdza logowanie', tag: 'najpierw', tone: 'no' }, { name: 'Jackson', desc: 'czyta cudze dane', tag: 'najpierw', tone: 'no' }, { name: 'reszta', desc: 'skaner i opóźnienie wersji', tag: 'automat', tone: 'ok' }],
      note: 'Potem patrz głównie na zmiany.' }] },
    { plik: 'wydanie', pytania: [87, 100], svg: ['przeplyw', {
      title: 'Kto ma zrobić paczkę?',
      alt: 'Laptop czy automat?',
      steps: [{ code: 'tag', lines: ['kod', 'po przeglądzie'], tone: 'net' }, { code: 'automat', lines: ['czysta', 'maszyna'], tone: 'ok' }, { code: 'paczka', lines: ['zawsze', 'tak samo'], tone: 'ok' }, { code: 'laptop', lines: ['może dodać', 'cichy plik'], tone: 'no' }],
      note: 'Pliki ze złej maszyny zbuduj ponownie.' }] },
    { plik: 'attck', pytania: [95, 96], svg: ['warstwy', {
      title: 'Co mówi numer techniki?',
      alt: 'T1195.001.',
      rows: [{ name: 'co zrobiono', desc: 'zatruta zależność', tag: 'wiadomo', tone: 'ok' }, { name: 'gdzie szukać', desc: 'paczka i repozytorium', tag: 'wiadomo', tone: 'ok' }, { name: 'kto to był', desc: 'tego numer nie mówi', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Osoby za kontem Jia Tan nie ustalono publicznie.' }] },
  ],
  '05': [
    { plik: 'udaje', pytania: [1, 2, 3, 66, 67, 68], svg: ['warstwy', {
      title: 'Strona, która mówi: nie ma mnie',
      alt: 'human2.aspx.',
      rows: [{ name: 'bez hasła', desc: '203.0.113.5', tag: '404', tone: 'host' }, { name: 'z hasłem', desc: '203.0.113.77', tag: '200 i pliki', tone: 'no' }, { name: 'dysk serwera', desc: 'plik leży obok human.aspx', tag: 'jest', tone: 'no' }],
      note: 'Sprawdzaj dysk, nie tylko przeglądarkę.' }] },
    { plik: 'firmy', pytania: [4, 5, 6, 70], svg: ['warstwy', {
      title: 'Ile firm bierze jeden adres?',
      alt: 'Dziennik z labu.',
      rows: [{ name: 'zwykły klient', desc: 'swoje pliki', tag: '1 firma', tone: 'ok' }, { name: 'alarm', desc: 'coś jest nie tak', tag: '6 firm', tone: 'host' }, { name: 'złodziej', desc: '15 minut', tag: '38 firm', tone: 'no' }],
      note: 'Alarm przy szóstej ratuje pozostałe 32.' }] },
    { plik: 'czterydni', pytania: [7, 8, 9, 64, 65, 75, 87], svg: ['przeplyw', {
      title: 'Cztery dni przed ogłoszeniem',
      alt: 'Maj i czerwiec 2023.',
      steps: [{ code: '27 maja', lines: ['ataki', 'trwają'], tone: 'no' }, { code: '31 maja', lines: ['producent', 'ogłasza'], tone: 'host' }, { code: '1 czerwca', lines: ['firma', 'łata'], tone: 'ok' }, { code: 'śledztwo', lines: ['cofa się', 'do 27 maja'], tone: 'net' }],
      note: 'Łatka zamyka drzwi, nie cofa kradzieży.' }] },
    { plik: 'podwykonawca', pytania: [10, 11, 12, 74, 88], svg: ['przeplyw', {
      title: 'Nie mam MOVEit, a dane wyciekły',
      alt: 'Kto miał Twoje pliki?',
      steps: [{ code: 'Twoja firma', lines: ['lista', 'płac'], tone: 'net' }, { code: 'biuro płac', lines: ['ma program', 'MOVEit'], tone: 'host' }, { code: 'luka', lines: ['złodziej', 'kopiuje'], tone: 'no' }, { code: 'list', lines: ['Twoi ludzie', 'w wycieku'], tone: 'no' }],
      note: 'Trzymaj spis: kto ma jakie dane.' }] },
    { plik: 'bajty', pytania: [13, 14, 15, 76, 81, 96], svg: ['warstwy', {
      title: 'Co powie dziennik WWW?',
      alt: 'Serwer IIS.',
      rows: [{ name: 'c-ip', desc: 'kto pobierał', tag: 'jest', tone: 'ok' }, { name: 'sc-bytes', desc: 'ile wyszło, włącz sam', tag: 'często brak', tone: 'no' }, { name: 'treść POST', desc: 'sam atak', tag: 'nie ma', tone: 'no' }],
      note: 'Sprawdź to dziś próbnym pobraniem.' }] },
    { plik: 'trzywarianty', pytania: [16, 17, 18, 72, 91, 92], svg: ['warstwy', {
      title: 'Która reguła widzi więcej?',
      alt: 'Trzy wersje tego samego ataku.',
      rows: [{ name: 'nazwa human2.aspx', desc: 'tylko znana kampania', tag: '1 z 3', tone: 'no' }, { name: 'nowa strona', desc: 'każdy dodany plik', tag: '2 z 3', tone: 'host' }, { name: 'pliki ponad 5 firm', desc: 'sama szkoda', tag: '3 z 3', tone: 'ok' }],
      note: 'Reguła z nazwą ma mieć datę końca.' }] },
    { plik: 'partner', pytania: [19, 20, 21, 73, 84], svg: ['warstwy', {
      title: 'Duży ruch, ale swój',
      alt: 'Reguła ponad 500 MB.',
      rows: [{ name: 'partner w nocy', desc: 'znany adres i godzina', tag: 'wyjątek', tone: 'ok' }, { name: 'nieznany adres', desc: '1,54 GB w 15 minut', tag: 'alarm', tone: 'no' }, { name: 'wyższy próg', desc: 'złodziej też się zmieści', tag: 'zły pomysł', tone: 'host' }],
      note: 'Wyjątek: jeden adres, godzina i cel.' }] },
    { plik: 'dwadni', pytania: [22, 23, 24, 77, 89, 90], svg: ['warstwy', {
      title: 'Ile może wynieść złodziej?',
      alt: '400 plików dziennie.',
      rows: [{ name: 'trzymane 5 lat', desc: '400 x 365 x 5', tag: '730 000', tone: 'no' }, { name: 'trzymane 2 dni', desc: '400 x 2', tag: '800', tone: 'ok' }, { name: 'archiwum', desc: 'inna sieć, gdy każe prawo', tag: 'poza zasięgiem', tone: 'net' }],
      note: 'Nie ma pliku, nie ma wycieku.' }] },
    { plik: 'kopia', pytania: [25, 26, 27, 98], svg: ['przeplyw', {
      title: 'Kopia ze złodziejem w środku',
      alt: 'Która data jest bezpieczna?',
      steps: [{ code: '27 maja', lines: ['plik', 'złodzieja'], tone: 'no' }, { code: '30 maja', lines: ['kopia', 'całości'], tone: 'host' }, { code: 'powrót', lines: ['webshell', 'też wraca'], tone: 'no' }, { code: 'lepiej', lines: ['czysty system', 'same dane'], tone: 'ok' }],
      note: 'Porównaj datę kopii z pierwszym śladem.' }] },
    { plik: 'klucz', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Klucz leżał w ustawieniach',
      alt: 'Magazyn w chmurze.',
      rows: [{ name: 'zostawić', desc: 'ktoś mógł go skopiować', tag: 'otwiera', tone: 'no' }, { name: 'nowa nazwa', desc: 'to nadal ten sam klucz', tag: 'otwiera', tone: 'no' }, { name: 'nowy klucz', desc: 'stary jest wyłączony', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Nie czekaj na dowód użycia.' }] },
    { plik: 'health', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Health Check Service',
      alt: 'Kto założył to konto?',
      rows: [{ name: 'nazwa', desc: 'brzmi jak część systemu', tag: 'uspokaja', tone: 'host' }, { name: 'opis', desc: 'napisał go zakładający', tag: 'nic nie dowodzi', tone: 'host' }, { name: 'data i twórca', desc: 'noc ataku, nikt z zespołu', tag: 'alarm', tone: 'no' }],
      note: 'Alarm ma budzić każde nowe konto admina.' }] },
    { plik: 'waf', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'WAF milczy, więc spokój?',
      alt: 'Nowa, nieznana luka.',
      rows: [{ name: 'WAF', desc: 'zna tylko stare ataki', tag: 'cisza', tone: 'host' }, { name: 'dysk', desc: 'obcy plik', tag: 'ślad', tone: 'no' }, { name: 'dziennik aplikacji', desc: 'dziwne pobrania', tag: 'ślad', tone: 'no' }],
      note: 'Trzy źródła widzą więcej niż jedno.' }] },
    { plik: 'obietnica', pytania: [37, 38, 39, 63, 80, 99, 100], svg: ['warstwy', {
      title: 'Zapłać, a usuniemy',
      alt: 'Dane zostały skopiowane.',
      rows: [{ name: 'kopia zapasowa', desc: 'danych wcale nie straciłeś', tag: 'nie pomaga', tone: 'host' }, { name: 'słowo złodzieja', desc: 'kopię robi się w sekundę', tag: 'bez dowodu', tone: 'no' }, { name: 'zawiadomienie', desc: 'klienci mogą uważać', tag: 'potrzebne', tone: 'ok' }],
      note: 'Ostrzeż przed prośbą o nowy numer konta.' }] },
    { plik: 'przedpokoj', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Przedpokój czy sejf?',
      alt: 'Serwer wymiany plików.',
      rows: [{ name: 'widzi bazę płac', desc: 'włamanie idzie dalej', tag: 'wszystko', tone: 'no' }, { name: 'widzi swoją kolejkę', desc: 'włamanie tu się kończy', tag: 'jedna rzecz', tone: 'ok' }],
      note: 'Ściana działa także przed nieznaną luką.' }] },
    { plik: 'weekend', pytania: [43, 44, 45, 71], svg: ['przeplyw', {
      title: '240 sekund w długi weekend',
      alt: 'Kto odbierze telefon?',
      steps: [{ code: '03:00', lines: ['pierwsze', 'zapytanie'], tone: 'host' }, { code: '03:04', lines: ['kradzież', 'trwa'], tone: 'no' }, { code: '03:19', lines: ['koniec', '1,54 GB'], tone: 'no' }, { code: 'wtorek', lines: ['ktoś czyta', 'maila'], tone: 'no' }],
      note: 'Zrób próbny alarm w święto.' }] },
    { plik: 'czyj', pytania: [46, 47, 48, 85, 86], svg: ['warstwy', {
      title: 'Jaki plik? A czyj?',
      alt: 'GET /pliki/77, prosi firma A.',
      rows: [{ name: 'tylko numer', desc: 'plik firmy B wychodzi', tag: '200', tone: 'no' }, { name: 'numer i firma', desc: 'firma z tokenu, nie z adresu', tag: '404', tone: 'ok' }],
      note: 'Prawdziwy powód zapisz w dzienniku.' }] },
    { plik: 'kolumna', pytania: [49, 50, 51, 61, 79], svg: ['warstwy', {
      title: 'Gdzie parametr nie pomoże?',
      alt: 'Zapytanie z sortowaniem.',
      rows: [{ name: 'wartość', desc: 'WHERE firma = :firma', tag: 'parametr', tone: 'ok' }, { name: 'nazwa kolumny', desc: 'ORDER BY z tekstu klienta', tag: 'luka', tone: 'no' }, { name: 'nazwa z listy', desc: 'data albo rozmiar', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Czego nie ma na liście, to nie przechodzi.' }] },
    { plik: 'zapis', pytania: [52, 53, 54, 93, 94, 95], svg: ['warstwy', {
      title: 'Kto może dodać stronę?',
      alt: 'Katalog aplikacji.',
      rows: [{ name: 'Tomcat może pisać', desc: 'napastnik też może', tag: 'webshell', tone: 'no' }, { name: 'tylko do odczytu', desc: 'zapis odrzucony', tag: 'odmowa', tone: 'ok' }, { name: 'załączniki', desc: 'osobny magazyn', tag: 'poza aplikacją', tone: 'net' }],
      note: 'SQL injection to nadal osobny problem.' }] },
    { plik: 'umowa', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Po ilu dniach dadzą znać?',
      alt: 'Umowa z podwykonawcą.',
      rows: [{ name: 'niezwłocznie', desc: 'każdy rozumie inaczej', tag: '40 dni', tone: 'no' }, { name: 'w 24 godziny', desc: 'nawet niepełna wiadomość', tag: '1 dzień', tone: 'ok' }],
      note: 'Dopisz też, co i jak długo przechowuje.' }] },
    { plik: 'pudelka', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Ukradli zamknięte pudełka',
      alt: 'Pliki zaszyfrowane.',
      rows: [{ name: 'HTTPS', desc: 'chroni tylko drogę', tag: 'plik otwarty', tone: 'no' }, { name: 'klucz na serwerze', desc: 'ukradną go razem z plikiem', tag: 'plik otwarty', tone: 'no' }, { name: 'klucz u odbiorcy', desc: 'serwer go nie zna', tag: 'plik zamknięty', tone: 'ok' }],
      note: 'Nazwy plików też potrafią zdradzić dużo.' }] },
    { plik: 'wolny', pytania: [83, 82], svg: ['warstwy', {
      title: 'Cierpliwy złodziej',
      alt: 'Okno czasu w regule.',
      rows: [{ name: 'szybki', desc: 'wiele firm w jednym oknie', tag: 'alarm', tone: 'ok' }, { name: 'wolny', desc: 'po jednej firmie na okno', tag: 'cisza', tone: 'no' }, { name: 'druga reguła', desc: 'nowy plik na serwerze', tag: 'alarm', tone: 'ok' }],
      note: 'Połącz regułę początku i regułę szkody.' }] },
  ],
  '06': [
    { plik: 'martwe', pytania: [1, 2, 3, 61, 78], svg: ['warstwy', {
      title: 'Konto, którego nikt nie pilnuje',
      alt: 'vpn077.',
      rows: [{ name: '410 dni bez użycia', desc: 'nikt nie zauważy obcego', tag: 'cisza', tone: 'host' }, { name: 'hasło z wycieku', desc: 'napastnik je przepisuje', tag: 'znane', tone: 'no' }, { name: 'brak MFA', desc: 'nic więcej nie trzeba', tag: 'otwarte', tone: 'no' }, { name: 'wyłączone konto', desc: 'próba budzi alarm', tag: 'zamknięte', tone: 'ok' }],
      note: 'Tak weszli do Colonial Pipeline.' }] },
    { plik: 'procent', pytania: [4, 5, 6, 70, 71, 72], svg: ['warstwy', {
      title: '95,8% brzmi dobrze',
      alt: '240 kont VPN.',
      rows: [{ name: 'z MFA', desc: 'ładny procent', tag: '230', tone: 'ok' }, { name: 'bez MFA', desc: 'o tych raport milczy', tag: '10', tone: 'host' }, { name: 'bez MFA i z wyciekiem', desc: 'wejście samym hasłem', tag: '2', tone: 'no' }],
      note: 'Napastnik nie potrzebuje średniej.' }] },
    { plik: 'zasieg', pytania: [7, 8, 9, 52, 53, 54, 63, 83], svg: ['warstwy', {
      title: 'Działa, czy sprawdzone?',
      alt: 'Produkcja po ataku na biuro.',
      rows: [{ name: 'pompy pracują', desc: 'lampka zielona', tag: 'brak objawów', tone: 'host' }, { name: 'ruch IT i OT', desc: 'nikt nie zajrzał', tag: 'nie wiemy', tone: 'no' }, { name: 'po kontroli', desc: 'połączenia zamknięte', tag: 'sprawdzone', tone: 'ok' }],
      note: 'Brak objawów to jeszcze nie wynik.' }] },
    { plik: 'faktury', pytania: [10, 11, 12], svg: ['przeplyw', {
      title: 'Hala działa, a firma stoi',
      alt: 'Czego potrzebuje produkcja?',
      steps: [{ code: 'zamówienie', lines: ['z biura', 'komu?'], tone: 'net' }, { code: 'hala', lines: ['robi', 'towar'], tone: 'ok' }, { code: 'faktura', lines: ['system', 'zaszyfrowany'], tone: 'no' }, { code: 'papier', lines: ['zapis', 'na potem'], tone: 'ok' }],
      note: 'Narysuj całą drogę, nie tylko maszyny.' }] },
    { plik: 'wspolne', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Drzwi w ścianie',
      alt: 'Serwis producenta.',
      rows: [{ name: 'jedno konto', desc: 'wchodzi do biura i do hali', tag: 'łączy sieci', tone: 'no' }, { name: 'własne konto, na czas', desc: 'przez serwer pośredni', tag: 'widać kto', tone: 'ok' }],
      note: 'Dłuższe wspólne hasło nadal jest wspólne.' }] },
    { plik: 'dlugie', pytania: [16, 17, 18], svg: ['warstwy', {
      title: '20 znaków i nic z tego',
      alt: 'Hasło w cudzym wycieku.',
      rows: [{ name: 'zgadywanie', desc: 'trwałoby bardzo długo', tag: 'mocne', tone: 'ok' }, { name: 'przepisanie z listy', desc: 'trwa sekundę', tag: 'bezbronne', tone: 'no' }, { name: 'nowe hasło i klucz', desc: 'samo hasło nie wystarczy', tag: 'dobrze', tone: 'ok' }],
      note: 'Miernik siły nie zna wycieków.' }] },
    { plik: 'okup', pytania: [19, 20, 21, 22, 23, 24, 65, 66, 67, 93, 94], svg: ['warstwy', {
      title: 'Co daje zapłata?',
      alt: 'Colonial, 75 bitcoinów.',
      rows: [{ name: 'narzędzie', desc: 'działało bardzo wolno', tag: 'ratowały kopie', tone: 'host' }, { name: 'pieniądze', desc: 'wróciło 63,7 z 75 monet', tag: '85%, wyjątek', tone: 'host' }, { name: 'skradzione dane', desc: 'nikt nie udowodni usunięcia', tag: 'brak dowodu', tone: 'no' }, { name: 'sankcje', desc: 'zapłata może łamać prawo', tag: 'spytaj prawnika', tone: 'no' }],
      note: 'Najpierw kopie, prawnik i policja.' }] },
    { plik: 'umowa', pytania: [25, 26, 27, 80], svg: ['przeplyw', {
      title: 'Umowa się skończyła, konto nie',
      alt: 'Kto miał je wyłączyć?',
      steps: [{ code: 'umowa', lines: ['koniec', 'rok temu'], tone: 'net' }, { code: 'dział IT', lines: ['nikt', 'nie powiedział'], tone: 'host' }, { code: 'konto', lines: ['nadal', 'wpuszcza'], tone: 'no' }, { code: 'automat', lines: ['koniec umowy', 'zamyka konto'], tone: 'ok' }],
      note: 'To samo dotyczy kont technicznych.' }] },
    { plik: 'strony', pytania: [28, 29, 30, 76, 77], svg: ['warstwy', {
      title: '80 stron planu',
      alt: 'Praca bez komputerów.',
      rows: [{ name: 'dokument', desc: 'co powinno się udać', tag: 'nadzieja', tone: 'host' }, { name: 'rozmowa przy stole', desc: 'kto o czym decyduje', tag: 'wychodzą braki', tone: 'net' }, { name: 'zmiana bez IT', desc: '4 godziny ręcznie', tag: 'umiemy', tone: 'ok' }],
      note: 'Ćwicz co pół roku.' }] },
    { plik: 'noc', pytania: [31, 32, 33, 95, 96], svg: ['przeplyw', {
      title: '03:12, konto po roku przerwy',
      alt: 'Co robi SOC?',
      steps: [{ code: 'sygnał', lines: ['martwe konto', 'się budzi'], tone: 'host' }, { code: 'sprzęt', lines: ['nikt go', 'nie zna'], tone: 'no' }, { code: 'telefon', lines: ['numer', 'z listy kadr'], tone: 'net' }, { code: 'nie ja', lines: ['sesja', 'zamknięta'], tone: 'ok' }],
      note: 'Nie dzwoń na numer podany przy logowaniu.' }] },
    { plik: 'wylacz', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Kabel czy prąd?',
      alt: 'Zaatakowany serwer.',
      rows: [{ name: 'wyłącz prąd', desc: 'pamięć znika', tag: 'brak dowodów', tone: 'no' }, { name: 'odetnij sieć', desc: 'napastnik nie ma dostępu', tag: 'dowody są', tone: 'ok' }],
      note: 'W pamięci może leżeć nawet klucz.' }] },
    { plik: 'informacja', pytania: [37, 38, 39, 46, 47, 48], svg: ['warstwy', {
      title: 'Kto powie to pierwszy?',
      alt: 'Pierwsza godzina.',
      rows: [{ name: 'firma milczy', desc: 'zdjęcie ekranu w sieci', tag: 'plotka', tone: 'no' }, { name: 'dwa różne terminy', desc: 'ludzie kupują na zapas', tag: 'kolejki', tone: 'no' }, { name: 'jeden wspólny tekst', desc: 'firma i urząd mówią to samo', tag: 'spokój', tone: 'ok' }],
      note: 'Krótko i w ciągu 60 minut.' }] },
    { plik: 'piecset', pytania: [40, 41, 42, 91, 92], svg: ['warstwy', {
      title: '90 000 sztuk na linię',
      alt: 'Kto sprawdza plan?',
      rows: [{ name: 'biuro', desc: 'może się pomylić lub być przejęte', tag: '90 000', tone: 'no' }, { name: 'linia bez limitu', desc: 'robi, co każą', tag: 'awaria', tone: 'no' }, { name: 'linia z limitem 0-500', desc: 'odrzuca plan', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Linia sama pobiera plan i sama go bada.' }] },
    { plik: 'sterownik', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Płyta bez odtwarzacza',
      alt: 'Kopia sterownika.',
      steps: [{ code: 'plik', lines: ['kopia', 'jest'], tone: 'ok' }, { code: 'program', lines: ['był', 'w biurze'], tone: 'no' }, { code: 'licencja', lines: ['czy', 'działa?'], tone: 'host' }, { code: 'laptop', lines: ['zestaw', 'obok hali'], tone: 'ok' }],
      note: 'Odtwórz zapasowy sterownik bez sieci biura.' }] },
    { plik: 'numer', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Numer w zaszyfrowanej poczcie',
      alt: 'Jak zebrać zespół?',
      rows: [{ name: 'poczta', desc: 'atak ją zabrał', tag: 'brak numeru', tone: 'no' }, { name: 'kartka w portfelu', desc: 'atak jej nie sięga', tag: 'jest numer', tone: 'ok' }],
      note: 'Próba: wszyscy razem w 15 minut.' }] },
    { plik: 'awaryjne', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Konto na najgorszy dzień',
      alt: 'Nie ma MFA. Co zamiast?',
      rows: [{ name: 'hasło w sejfie', desc: 'nikt go nie zna na co dzień', tag: 'ochrona', tone: 'ok' }, { name: 'alarm', desc: 'budzi dwie osoby', tag: 'ochrona', tone: 'ok' }, { name: 'nic z tego', desc: 'cichy wyjątek', tag: 'otwarte drzwi', tone: 'no' }],
      note: 'Po użyciu zmień hasło.' }] },
    { plik: 'prog', pytania: [58, 59, 60, 73, 74, 81, 82], svg: ['warstwy', {
      title: 'Stop czy dalej?',
      alt: 'Postój 8 mln, awaria 60 mln.',
      rows: [{ name: 'szansa 10%', desc: 'średnio 6 mln', tag: 'taniej dalej', tone: 'host' }, { name: 'próg 13,3%', desc: '8 / 60', tag: 'po równo', tone: 'net' }, { name: 'szansa 20%', desc: 'średnio 12 mln', tag: 'taniej stanąć', tone: 'no' }, { name: 'ktoś może ucierpieć', desc: 'nie liczysz pieniędzy', tag: 'stop', tone: 'ok' }],
      note: 'Zapytaj, skąd wzięto szansę.' }] },
    { plik: 'trzecia', pytania: [75, 89, 90], svg: ['warstwy', {
      title: 'Jest trzecia droga',
      alt: 'Postój 4,5 mln, awaria 30 mln.',
      rows: [{ name: 'próg', desc: '4,5 / 30', tag: '15%', tone: 'net' }, { name: 'ocena zespołu', desc: 'niepewna i blisko progu', tag: '10%', tone: 'host' }, { name: 'pół dnia kontroli', desc: 'kosztuje 0,75 mln', tag: 'wiesz więcej', tone: 'ok' }],
      note: 'Kontrola jest tańsza niż pomyłka.' }] },
    { plik: 'maj', pytania: [62, 64, 68, 69], svg: ['przeplyw', {
      title: 'Pięć dni bez rurociągu',
      alt: 'Maj 2021.',
      steps: [{ code: '29 kwietnia', lines: ['wejście', 'przez VPN'], tone: 'no' }, { code: '7 maja', lines: ['biuro', 'zaszyfrowane'], tone: 'no' }, { code: '7 maja', lines: ['rurociąg', 'stop'], tone: 'host' }, { code: '12 maja', lines: ['powrót', 'do pracy'], tone: 'ok' }],
      note: 'Pompy były sprawne, zaatakowano biuro.' }] },
    { plik: 'decyzje', pytania: [85, 86], svg: ['warstwy', {
      title: 'Dwa konta bez MFA',
      alt: 'Program przeglad().',
      rows: [{ name: 'bezmfa', desc: 'hasła nikt nie zna', tag: 'POPRAW', tone: 'host' }, { name: 'wyciek', desc: 'hasło jest na liście', tag: 'WYLACZ_TERAZ', tone: 'no' }, { name: 'brak daty użycia', desc: 'nie wiemy, więc nie ryzykujemy', tag: 'WYLACZ_TERAZ', tone: 'no' }],
      note: 'Brak danych nie znaczy: w porządku.' }] },
    { plik: 'kolumny', pytania: [84, 99, 100], svg: ['warstwy', {
      title: 'Trzy kolumny dla zarządu',
      alt: '15 minut przed spotkaniem.',
      rows: [{ name: 'wiemy', desc: '60 serwerów zaszyfrowanych', tag: 'fakt', tone: 'ok' }, { name: 'przypuszczamy', desc: 'hasło było w wycieku', tag: 'domysł', tone: 'host' }, { name: 'nie wiemy', desc: 'czy użyto serwera serwisu', tag: 'puste pole', tone: 'no' }],
      note: 'Puste pole jest lepsze niż zmyślone.' }] },
    { plik: 'wydatki', pytania: [97, 98, 87, 88], svg: ['warstwy', {
      title: '300 tysięcy czy 2 miliony?',
      alt: 'Masz milion.',
      rows: [{ name: 'klucze i porządek', desc: 'zamyka 2 znane wejścia', tag: '300 tys.', tone: 'ok' }, { name: 'nowy panel SOC', desc: 'pokaże ładniej włamanie', tag: '2 mln', tone: 'no' }],
      note: 'Na końcu spróbuj wejść samym hasłem.' }] },
  ],
  '07': [
    { plik: 'opaska', pytania: [1, 2, 3, 61, 70], svg: ['przeplyw', {
      title: 'Hasło jest już za Tobą',
      alt: 'Co jest w pliku HAR?',
      steps: [{ code: 'logowanie', lines: ['hasło', 'i MFA'], tone: 'ok' }, { code: 'sesja', lines: ['ciasteczko', 'jak opaska'], tone: 'net' }, { code: 'plik HAR', lines: ['kopia', 'opaski'], tone: 'host' }, { code: 'złodziej', lines: ['wchodzi', 'bez pytania'], tone: 'no' }],
      note: 'Nikt nie pyta o hasło po raz drugi.' }] },
    { plik: 'zamek', pytania: [4, 5, 6, 78], svg: ['warstwy', {
      title: 'Nowy zamek, złodziej w środku',
      alt: 'Co zamyka sesję?',
      rows: [{ name: 'zmiana hasła', desc: 'otwarta sesja może trwać dalej', tag: 'za mało', tone: 'no' }, { name: 'wyloguj wszędzie', desc: 'serwer kończy każdą sesję', tag: 'kopia: 401', tone: 'ok' }, { name: 'tokeny odświeżania', desc: 'unieważnij je osobno', tag: 'koniec', tone: 'ok' }],
      note: 'Potem sprawdź, co konto zmieniło.' }] },
    { plik: 'czyszczenie', pytania: [7, 8, 9, 71, 72, 73, 83, 84], svg: ['warstwy', {
      title: 'Ile sekretów zostało?',
      alt: 'Plik z 10 sekretami.',
      rows: [{ name: 'bez Authorization', desc: 'token był też w odpowiedzi', tag: '10', tone: 'no' }, { name: 'bez znanych nagłówków', desc: 'treść i adresy zostały', tag: '7', tone: 'no' }, { name: 'lista dozwolonych pól', desc: 'nieznane nie przechodzi', tag: '0', tone: 'ok' }],
      note: 'Napis: oczyszczony, niczego nie dowodzi.' }] },
    { plik: 'starehaslo', pytania: [10, 11, 12, 67, 68], svg: ['przeplyw', {
      title: 'Hasło nie psuje się ze starości',
      alt: 'Kampania Snowflake 2024.',
      steps: [{ code: '2020', lines: ['wirus', 'na laptopie'], tone: 'no' }, { code: 'wyciek', lines: ['hasło', 'na liście'], tone: 'no' }, { code: '2024', lines: ['hasło', 'nadal działa'], tone: 'host' }, { code: 'klucz', lines: ['hasło już', 'nie działa'], tone: 'ok' }],
      note: 'Porównaj datę hasła z datą wycieku.' }] },
    { plik: 'swiat', pytania: [13, 14, 15, 82], svg: ['warstwy', {
      title: 'Jeden serwer, cały świat',
      alt: 'Konto usługi.',
      rows: [{ name: 'bez listy sieci', desc: 'hasło działa zewsząd', tag: 'otwarte', tone: 'no' }, { name: 'jeden adres', desc: 'obcy dostaje odmowę', tag: 'zamknięte', tone: 'ok' }],
      note: 'Próba: połącz się z telefonu.' }] },
    { plik: 'zgloszenia', pytania: [16, 17, 18, 65], svg: ['przeplyw', {
      title: 'Drugi klient mówi to samo',
      alt: 'Okta, jesień 2023.',
      steps: [{ code: '29.09', lines: ['zgłasza', '1Password'], tone: 'host' }, { code: '02.10', lines: ['zgłasza', 'BeyondTrust'], tone: 'host' }, { code: '16.10', lines: ['znaleziono', 'konto'], tone: 'net' }, { code: '17.10', lines: ['konto', 'wyłączone'], tone: 'ok' }],
      note: 'Dwa podobne zgłoszenia to jeden incydent.' }] },
    { plik: 'drogi', pytania: [19, 20, 21, 91], svg: ['warstwy', {
      title: 'Ten sam plik, inny ekran',
      alt: 'Co zapisuje dziennik?',
      rows: [{ name: 'ekran zgłoszenia', desc: 'zdarzenie, którego szukano', tag: 'widać', tone: 'ok' }, { name: 'zakładka z plikami', desc: 'zdarzenie innego rodzaju', tag: 'pominięto', tone: 'no' }],
      note: 'Otwórz plik każdą drogą i sprawdź dziennik.' }] },
    { plik: 'profil', pytania: [22, 23, 24, 64], svg: ['przeplyw', {
      title: 'Hasło pojechało do domu',
      alt: 'Konto usługi w Okcie.',
      steps: [{ code: 'laptop', lines: ['firmowy', 'sprzęt'], tone: 'ok' }, { code: 'profil', lines: ['prywatny', 'Google'], tone: 'host' }, { code: 'hasło', lines: ['zapisane', 'w profilu'], tone: 'no' }, { code: 'dom', lines: ['poza', 'firmą'], tone: 'no' }],
      note: 'Wyłącz prywatne profile na laptopach firmy.' }] },
    { plik: 'minuty', pytania: [25, 26, 27, 74], svg: ['warstwy', {
      title: 'Ile czasu zostało złodziejowi?',
      alt: 'Zaczyna 45 minut po logowaniu.',
      rows: [{ name: 'sesja 12 godzin', desc: '720 - 45', tag: '675 minut', tone: 'no' }, { name: 'sesja 60 minut', desc: '60 - 45', tag: '15 minut', tone: 'host' }, { name: 'sesja 30 minut', desc: 'już wygasła', tag: '0 minut', tone: 'ok' }],
      note: 'Administrator pracuje minuty, nie godziny.' }] },
    { plik: 'proxy', pytania: [28, 29, 30, 75, 76, 97], svg: ['warstwy', {
      title: 'To samo Wi-Fi',
      alt: 'Kopia tokenu, sesja 12 godzin.',
      rows: [{ name: 'sprawdzanie sieci', desc: 'adres jest ten sam', tag: '675 minut', tone: 'no' }, { name: 'klucz urządzenia', desc: 'kopia nie ma klucza', tag: '0 minut', tone: 'ok' }],
      note: 'Adres mówi skąd, a nie kto.' }] },
    { plik: 'wejscie', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Ktoś dobudował drzwi',
      alt: 'Nowy dostawca logowania.',
      steps: [{ code: 'sesja', lines: ['skradziona', 'administratora'], tone: 'no' }, { code: 'dostawca', lines: ['dodany', 'po cichu'], tone: 'no' }, { code: 'hasło', lines: ['zmienione', 'nic nie daje'], tone: 'host' }, { code: 'dwie osoby', lines: ['zgoda', 'i alarm'], tone: 'ok' }],
      note: 'Sprawdź, kto dodał i z jakiej sesji.' }] },
    { plik: 'eksport', pytania: [34, 35, 36], svg: ['warstwy', {
      title: '300 GB zamiast 2 GB',
      alt: 'Konto hurtowni danych.',
      rows: [{ name: 'zwykły dzień', desc: 'raport', tag: '2 GB', tone: 'ok' }, { name: 'dziś', desc: '150 razy więcej', tag: '300 GB', tone: 'no' }, { name: 'limit', desc: 'większy czeka na zgodę', tag: 'stop', tone: 'net' }],
      note: 'Sprawdź pytania, adres i cel.' }] },
    { plik: 'pomoc', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Klucz dla pomocy dostawcy',
      alt: 'Potrzebny dwa razy w roku.',
      rows: [{ name: 'stały dostęp', desc: 'działa każdego dnia', tag: '365 dni', tone: 'no' }, { name: 'dostęp na zgodę', desc: 'sam się zamyka', tag: '4 godziny', tone: 'ok' }],
      note: 'Przez resztę roku przyda się tylko złodziejowi.' }] },
    { plik: 'jedenaste', pytania: [40, 41, 42, 79, 87], svg: ['przeplyw', {
      title: 'Dziesięć razy nie, raz tak',
      alt: 'Powiadomienia MFA.',
      steps: [{ code: '1-10', lines: ['użytkownik', 'odrzuca'], tone: 'ok' }, { code: '11', lines: ['ma', 'dość'], tone: 'host' }, { code: 'tak', lines: ['napastnik', 'wchodzi'], tone: 'no' }, { code: 'FIDO2', lines: ['klucz zna', 'adres strony'], tone: 'ok' }],
      note: 'Seria próśb to alarm sama w sobie.' }] },
    { plik: 'log', pytania: [43, 44, 45, 93], svg: ['warstwy', {
      title: 'Log jak pęk kluczy',
      alt: 'Czyta go 60 osób.',
      rows: [{ name: 'pełny nagłówek', desc: 'każdy może wejść jako klient', tag: 'sesja', tone: 'no' }, { name: 'skrót sesji', desc: 'da się porównać, nie da wejść', tag: 'bezpieczny', tone: 'ok' }],
      note: 'Próba: szukaj próbnego tokenu w logach.' }] },
    { plik: 'siedem', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dziennik pamięta 7 dni',
      alt: 'Włamanie sprzed 19 dni.',
      rows: [{ name: 'ostatnie 7 dni', desc: 'u dostawcy', tag: 'widać', tone: 'ok' }, { name: 'wcześniejsze 12 dni', desc: 'początek włamania', tag: 'przepadło', tone: 'no' }, { name: 'własna kopia', desc: 'co najmniej rok', tag: 'całość', tone: 'ok' }],
      note: 'Włącz eksport przed włamaniem.' }] },
    { plik: 'piec', pytania: [49, 50, 51, 77], svg: ['przeplyw', {
      title: 'Jeden laptop, pięć firm',
      alt: 'Współpracownik.',
      steps: [{ code: 'prywatny', lines: ['laptop', 'do wszystkiego'], tone: 'host' }, { code: 'wirus', lines: ['zbiera', 'hasła'], tone: 'no' }, { code: 'konta', lines: ['do pięciu', 'firm'], tone: 'no' }, { code: 'zasada', lines: ['tylko sprzęt', 'zarządzany'], tone: 'ok' }],
      note: 'Umowa nie usuwa wirusa.' }] },
    { plik: 'dwakonta', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Gdzie leży mocny klucz?',
      alt: 'Administrator i poczta.',
      rows: [{ name: 'jedno konto', desc: 'obcy mail trafia do admina', tag: 'klik i koniec', tone: 'no' }, { name: 'konto do poczty', desc: 'bez praw administratora', tag: 'mała szkoda', tone: 'host' }, { name: 'konto admina', desc: 'nie ma skrzynki', tag: 'brak linków', tone: 'ok' }],
      note: 'Osobne konto i osobny komputer.' }] },
    { plik: 'oryginal', pytania: [55, 56, 57, 98], svg: ['warstwy', {
      title: 'Złodziej przy oryginale',
      alt: 'Klucz jest w laptopie.',
      rows: [{ name: 'kopia tokenu', desc: 'obcy komputer, brak klucza', tag: 'odmowa', tone: 'ok' }, { name: 'przejęty laptop', desc: 'token i klucz na miejscu', tag: 'wchodzi', tone: 'no' }, { name: 'kolejność', desc: 'odetnij, potem nowa sesja', tag: 'tak', tone: 'net' }],
      note: 'Tu pomaga EDR, a nie sam klucz.' }] },
    { plik: 'drzwi', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Jeden klucz, 84 drzwi',
      alt: 'Przejęty dostawca logowania.',
      rows: [{ name: 'bez listy', desc: 'nie wiadomo, gdzie biec', tag: '84 aplikacje', tone: 'no' }, { name: '10 najważniejszych', desc: 'osobny plan dla każdej', tag: 'wiadomo', tone: 'ok' }],
      note: 'Spisz też, kto ma tam mocne prawa.' }] },
    { plik: 'liczby', pytania: [62, 63, 66, 69], svg: ['warstwy', {
      title: 'Okta czy Snowflake?',
      alt: 'Dwie różne sprawy.',
      rows: [{ name: 'Okta: pliki', desc: 'ze zgłoszeń klientów', tag: '134', tone: 'host' }, { name: 'Okta: przejęte sesje', desc: 'część z tych klientów', tag: '5', tone: 'no' }, { name: 'Snowflake', desc: 'firmy powiadomione', tag: 'ok. 165', tone: 'net' }],
      note: 'W Snowflake wchodzono kontami klientów.' }] },
    { plik: 'punkty', pytania: [89, 90], svg: ['warstwy', {
      title: 'Które konto najpierw?',
      alt: 'etl_prod.',
      rows: [{ name: 'hasło u programu', desc: 'zamiast klucza', tag: '3', tone: 'host' }, { name: 'starsze niż rok', desc: 'z 2021', tag: '2', tone: 'host' }, { name: 'pełny eksport', desc: 'wszystkie dane', tag: '3', tone: 'host' }, { name: 'cały świat', desc: 'brak listy sieci', tag: '2', tone: 'host' }],
      note: 'Razem 10. Nieużywane wyłącz bez liczenia.' }] },
    { plik: 'wyslij', pytania: [92, 95, 96], svg: ['przeplyw', {
      title: 'Jak wysłać nagranie?',
      alt: 'Plik HAR dla pomocy.',
      steps: [{ code: 'konto testowe', lines: ['bez', 'ważnych praw'], tone: 'ok' }, { code: 'czyszczenie', lines: ['lista', 'dozwolonych'], tone: 'ok' }, { code: 'wysyłka', lines: ['przez', 'formularz'], tone: 'net' }, { code: 'po wszystkim', lines: ['wyloguj', 'i usuń'], tone: 'ok' }],
      note: 'Pomyłkę zgłoś od razu.' }] },
    { plik: 'dwaadresy', pytania: [85, 86, 94], svg: ['warstwy', {
      title: 'Nowy adres: kradzież?',
      alt: 'Jedna sesja.',
      rows: [{ name: 'Wi-Fi i komórka', desc: 'wychodzisz z domu', tag: 'zwykłe', tone: 'ok' }, { name: 'dwa adresy naraz', desc: 'ta sama sesja', tag: 'podejrzane', tone: 'no' }, { name: 'nowy administrator', desc: 'wyłącz, nie usuwaj', tag: 'dowód', tone: 'net' }],
      note: 'Sama zmiana adresu to za mało.' }] },
  ],
  '08': [
    { plik: 'siedemdziesiat', pytania: [1, 2, 61, 63], svg: ['przeplyw', {
      title: '78 minut na świecie',
      alt: '19 lipca 2024, czas UTC.',
      steps: [{ code: '04:09', lines: ['rusza', 'nowa reguła'], tone: 'host' }, { code: 'zaraz potem', lines: ['niebieski', 'ekran'], tone: 'no' }, { code: '05:27', lines: ['producent', 'cofa plik'], tone: 'ok' }, { code: 'kolejne dni', lines: ['ręczna', 'naprawa'], tone: 'host' }],
      note: 'Cofnięcie pliku nie włącza komputerów.' }] },
    { plik: 'przerwa', pytania: [4, 5, 6, 70, 71, 72, 78, 99], svg: ['warstwy', {
      title: 'Kto był szybszy: plik czy alarm?',
      alt: '2000 stacji, alarm po 78 minutach.',
      rows: [{ name: 'wszyscy naraz', desc: 'brak przerwy', tag: 'padło 2000', tone: 'no' }, { name: 'przerwa 60 minut', desc: 'krótsza niż 78', tag: 'padło 1208', tone: 'no' }, { name: 'przerwa 120 minut', desc: 'dłuższa niż 78', tag: 'padło 20', tone: 'ok' }],
      note: 'Przerwa musi być dłuższa od alarmu.' }] },
    { plik: 'kasy', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Sto takich samych laptopów',
      alt: 'Kto był w pierwszej grupie?',
      rows: [{ name: 'laptopy informatyków', desc: 'sprawdzone', tag: 'działa', tone: 'ok' }, { name: 'kasy w sklepach', desc: 'nikt nie zapytał', tag: 'nie startują', tone: 'no' }, { name: 'każdy ważny typ', desc: 'po jednej maszynie', tag: 'dobra próba', tone: 'ok' }],
      note: 'Liczy się różnorodność, nie liczba.' }] },
    { plik: 'klucze', pytania: [10, 11, 12, 76, 77, 82, 92], svg: ['warstwy', {
      title: 'Klucz w zamkniętym domu',
      alt: '48 cyfr BitLocker.',
      rows: [{ name: 'tylko na serwerze', desc: 'serwer też nie działa', tag: 'brak klucza', tone: 'no' }, { name: 'druga kopia poza domeną', desc: 'dostępna w dniu awarii', tag: 'otwierasz', tone: 'ok' }],
      note: 'Sprawdź pięć losowych stacji.' }] },
    { plik: 'kolejnosc', pytania: [13, 14, 15, 40, 41, 42, 75], svg: ['warstwy', {
      title: 'Kto pierwszy?',
      alt: '10 techników, 15 minut na stację.',
      rows: [{ name: '60 najważniejszych', desc: 'pacjenci i płatności', tag: '1,5 godziny', tone: 'ok' }, { name: 'następne 280', desc: 'razem 340', tag: '8,5 godziny', tone: 'net' }, { name: 'wszystkie 2000', desc: 'biuro na końcu', tag: '50 godzin', tone: 'host' }],
      note: 'Kto głośniej dzwoni, ten nie jest ważniejszy.' }] },
    { plik: 'oszust', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Darmowa naprawa z maila',
      alt: 'Dzień po głośnej awarii.',
      rows: [{ name: 'link w wiadomości', desc: 'logo umie skopiować każdy', tag: 'oszust', tone: 'no' }, { name: 'strona producenta', desc: 'adres wpisany ręcznie', tag: 'instrukcja', tone: 'ok' }, { name: 'strona firmy', desc: 'ludzie wiedzą, gdzie szukać', tag: 'jeden adres', tone: 'ok' }],
      note: 'Podaj dobry adres, zanim zrobi to oszust.' }] },
    { plik: 'usunac', pytania: [19, 20, 21, 49, 50, 51, 87, 88], svg: ['warstwy', {
      title: 'Usunąć czy mieć dwa?',
      alt: 'Po awarii ochrony.',
      rows: [{ name: 'usunąć EDR', desc: 'nikt nie zobaczy ataku', tag: 'duże ryzyko', tone: 'no' }, { name: 'dwa różne EDR', desc: 'padnie połowa, pracy więcej', tag: 'drogo', tone: 'host' }, { name: 'jeden i etapy', desc: 'zły plik trafia do 1%', tag: 'dobry wybór', tone: 'ok' }],
      note: 'Dwa programy tylko tam, gdzie boli.' }] },
    { plik: 'gwiazdka', pytania: [22, 23, 24, 65], svg: ['warstwy', {
      title: 'Gwiazdka ukryła błąd',
      alt: 'Pole 21, a program ma 20.',
      rows: [{ name: 'gwiazdka', desc: 'program tam nie zagląda', tag: 'test zielony', tone: 'host' }, { name: 'dokładna wartość', desc: 'program szuka pola 21', tag: 'awaria', tone: 'no' }, { name: 'dobry test', desc: 'każde pole po kolei', tag: 'widać błąd', tone: 'ok' }],
      note: 'Błąd czekał od lutego do lipca.' }] },
    { plik: 'dwadziescia', pytania: [25, 26, 27, 64, 66], svg: ['warstwy', {
      title: '21 czy 20?',
      alt: 'Kto ile liczył?',
      rows: [{ name: 'reguła', desc: 'oczekuje', tag: '21', tone: 'host' }, { name: 'walidator', desc: 'ta sama pomyłka', tag: '21', tone: 'no' }, { name: 'program', desc: 'tyle naprawdę dostaje', tag: '20', tone: 'ok' }],
      note: 'Pytaj program, a nie dokument.' }] },
    { plik: 'dom', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Laptop w domu',
      alt: 'Dlaczego zdalnie się nie da?',
      steps: [{ code: 'start', lines: ['laptop', 'się włącza'], tone: 'host' }, { code: 'ekran', lines: ['niebieski', 'i znowu'], tone: 'no' }, { code: 'sieć', lines: ['dopiero', 'po logowaniu'], tone: 'no' }, { code: 'pomoc', lines: ['telefon', 'lub kurier'], tone: 'ok' }],
      note: 'Serwery wróciły, a laptopy czekają.' }] },
    { plik: 'pobrano', pytania: [31, 32, 33], svg: ['warstwy', {
      title: '100% wdrożone. I co z tego?',
      alt: 'Co naprawdę wiesz?',
      rows: [{ name: 'plik pobrano', desc: 'doszedł do stacji', tag: 'początek', tone: 'host' }, { name: 'po restarcie', desc: 'czy wstała?', tag: 'ważniejsze', tone: 'net' }, { name: 'zgłasza się po 30 min', desc: 'pracuje normalnie', tag: 'dowód', tone: 'ok' }],
      note: 'Cisza to problem, a nie zgoda.' }] },
    { plik: 'pody', pytania: [34, 35, 36, 79, 80, 89, 90], svg: ['warstwy', {
      title: 'Dwanaście kopii, jeden zły plik',
      alt: 'Aplikacja Java.',
      rows: [{ name: 'wszystkie naraz', desc: 'restart wczyta to samo', tag: '0 z 12', tone: 'no' }, { name: 'najpierw jedna', desc: 'reszta na starej wersji', tag: '11 z 12', tone: 'ok' }, { name: 'zły plik odrzucony', desc: 'działa ostatnia dobra wersja', tag: '12 z 12', tone: 'ok' }],
      note: 'Kopie nie chronią przed wspólnym błędem.' }] },
    { plik: 'teams', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Gdzie są numery?',
      alt: 'Komputery nie działają.',
      steps: [{ code: 'numery', lines: ['są', 'w Teams'], tone: 'host' }, { code: 'Teams', lines: ['jest na', 'laptopie'], tone: 'host' }, { code: 'laptop', lines: ['niebieski', 'ekran'], tone: 'no' }, { code: 'kartka', lines: ['działa', 'zawsze'], tone: 'ok' }],
      note: 'Zbierzcie się raz bez laptopów.' }] },
    { plik: 'dwakanaly', pytania: [43, 44, 45, 95], svg: ['warstwy', {
      title: 'Dwoje drzwi',
      alt: 'Co wstrzymała firma?',
      rows: [{ name: 'nowa wersja programu', desc: 'firma czeka na etapy', tag: 'wstrzymane', tone: 'ok' }, { name: 'nowe reguły', desc: 'szły od razu do wszystkich', tag: 'otwarte', tone: 'no' }],
      note: 'Pytaj dostawcę o każdy kanał osobno.' }] },
    { plik: 'arkusz', pytania: [46, 47, 48, 91], svg: ['warstwy', {
      title: 'Klucze na czacie',
      alt: 'Dostęp ma 400 osób.',
      rows: [{ name: 'usunięcie arkusza', desc: 'zrzuty ekranu zostają', tag: 'za mało', tone: 'no' }, { name: 'wymiana kluczy', desc: 'stare nic nie otworzą', tag: 'dobrze', tone: 'ok' }, { name: 'raport', desc: 'numer klucza, bez cyfr', tag: 'bezpieczny', tone: 'ok' }],
      note: 'Awaria minie, a arkusz zostanie.' }] },
    { plik: 'kwadrans', pytania: [52, 53, 54, 73, 74, 81], svg: ['warstwy', {
      title: '5 minut na papierze',
      alt: 'Jedna naprawa.',
      rows: [{ name: 'plan', desc: 'samo klikanie', tag: '5 minut', tone: 'host' }, { name: 'naprawdę', desc: 'dojście, klucz, start', tag: '15 minut', tone: 'no' }, { name: 'termin dla ludzi', desc: 'ze zmierzonego czasu', tag: 'uczciwy', tone: 'ok' }],
      note: 'Zmierz dziesięć pełnych napraw.' }] },
    { plik: 'atakczy', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: 'Atak czy awaria?',
      alt: '07:20, nie działa 900 komputerów.',
      rows: [{ name: 'grupa awaria', desc: 'co mają tylko zepsute?', tag: 'plik z 04:09', tone: 'host' }, { name: 'grupa atak', desc: 'obce logowania, dziwny ruch', tag: 'brak śladów', tone: 'net' }, { name: 'nazwa sprawy', desc: 'zmienia się po dowodach', tag: 'spokojnie', tone: 'ok' }],
      note: 'Dwie małe grupy pracują jednocześnie.' }] },
    { plik: 'wnioski', pytania: [58, 59, 60, 100], svg: ['przeplyw', {
      title: 'Żeby nie było drugi raz',
      alt: 'Po awarii.',
      steps: [{ code: 'brak', lines: ['kto to', 'poprawi?'], tone: 'host' }, { code: 'termin', lines: ['jaki', 'dzień?'], tone: 'net' }, { code: 'próba', lines: ['5 maszyn', 'udaje awarię'], tone: 'net' }, { code: 'stop', lines: ['wdrożenie', 'staje samo'], tone: 'ok' }],
      note: 'Podpis pod raportem niczego nie zatrzyma.' }] },
    { plik: 'jadro', pytania: [67, 68, 69], svg: ['warstwy', {
      title: 'Dlaczego padł cały komputer?',
      alt: 'Ten sam błąd, inne miejsce.',
      rows: [{ name: 'zwykły program', desc: 'zamyka się sam', tag: 'komputer działa', tone: 'host' }, { name: 'sterownik w jądrze', desc: 'środek systemu', tag: 'niebieski ekran', tone: 'no' }],
      note: 'Nikt nic nie ukradł, a praca stanęła.' }] },
    { plik: 'limit', pytania: [83, 84], svg: ['warstwy', {
      title: 'Kiedy się zatrzymać?',
      alt: 'Limit: 2% niesprawnych.',
      rows: [{ name: '1 z 20', desc: 'w małej grupie to dużo', tag: '5%, stop', tone: 'no' }, { name: 'co czwarta', desc: 'druga grupa', tag: '25%, stop', tone: 'no' }, { name: 'wszystkie zdrowe', desc: 'można iść dalej', tag: '0%, dalej', tone: 'ok' }],
      note: 'Trzecia grupa w ogóle nie rusza.' }] },
    { plik: 'sto20', pytania: [85, 86], svg: ['przeplyw', {
      title: 'Ile czekać?',
      alt: 'Czas do następnej grupy.',
      steps: [{ code: '0', lines: ['pierwsza', 'grupa'], tone: 'net' }, { code: '90 minut', lines: ['ktoś', 'zauważa'], tone: 'host' }, { code: '120 minut', lines: ['ktoś', 'decyduje'], tone: 'host' }, { code: 'potem', lines: ['następna', 'grupa'], tone: 'ok' }],
      note: 'Pilna reguła: krócej, ale też od małej grupy.' }] },
    { plik: 'laptopy', pytania: [97, 98], svg: ['warstwy', {
      title: 'Czy 60 laptopów się zwróci?',
      alt: 'Po 3000 zł za sztukę.',
      rows: [{ name: 'zakup', desc: '60 x 3000', tag: '180 000 zł', tone: 'host' }, { name: 'jedna awaria', desc: 'skrócona o godzinę', tag: '40 000 zł', tone: 'ok' }, { name: 'zwrot', desc: '180 000 / 40 000', tag: '4,5 awarii', tone: 'net' }],
      note: 'Gdy chodzi o życie, nie licz pieniędzy.' }] },
  ],
  '09': [
    { plik: 'tunel', pytania: [1, 2, 3, 68, 69], svg: ['przeplyw', {
      title: 'Boczna droga',
      alt: 'Tunnel7 na routerze.',
      steps: [{ code: 'pakiet', lines: ['jedzie', 'do serwera'], tone: 'ok' }, { code: 'router', lines: ['wkłada go', 'do tunelu'], tone: 'host' }, { code: '203.0.113.60', lines: ['ktoś obcy', 'czyta'], tone: 'no' }, { code: 'serwer', lines: ['dostaje go', 'jak zwykle'], tone: 'ok' }],
      note: 'Wszystko działa, więc nikt nie dzwoni.' }] },
    { plik: 'cisza', pytania: [4, 5, 6, 82], svg: ['przeplyw', {
      title: 'Router przestał mówić',
      alt: 'Od 02:14.',
      steps: [{ code: '02:13', lines: ['ostatnie', 'zdarzenie'], tone: 'ok' }, { code: '02:14', lines: ['wiersz logging', 'usunięty'], tone: 'no' }, { code: 'ping', lines: ['nadal', 'odpowiada'], tone: 'host' }, { code: '02:19', lines: ['alarm:', 'cisza'], tone: 'ok' }],
      note: 'Ustaw alarm także na brak zdarzeń.' }] },
    { plik: 'acl', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'O jedną osobę za dużo',
      alt: 'Kto wejdzie do panelu?',
      rows: [{ name: '10.0.9.0/24', desc: 'sieć administracyjna', tag: 'wpuść', tone: 'ok' }, { name: 'adres z Internetu', desc: 'nikt nie zna autora', tag: 'wpuść', tone: 'no' }, { name: 'reszta', desc: 'odmowa', tag: 'stop', tone: 'net' }],
      note: 'Sprawdź próbą z zewnątrz.' }] },
    { plik: 'typ7', pytania: [10, 11, 12, 13, 14, 15], svg: ['warstwy', {
      title: 'Hasło na routerze',
      alt: 'Jak jest zapisane?',
      rows: [{ name: 'typ 7', desc: 'tylko przestawione znaki', tag: 'odwrócisz', tone: 'no' }, { name: 'typ 8 lub 9', desc: 'skrót, liczony wolno', tag: 'nie odwrócisz', tone: 'ok' }, { name: 'jedno wspólne konto', desc: 'nie wiadomo, kto zmienił', tag: 'słabo', tone: 'host' }],
      note: 'Stare hasło wymień wszędzie, gdzie działa.' }] },
    { plik: 'zbedne', pytania: [16, 17, 18, 19, 20, 21, 64], svg: ['warstwy', {
      title: 'Drzwi, których nikt nie używa',
      alt: 'Zarządzacie przez SSH.',
      rows: [{ name: 'Smart Install, 4786', desc: 'ustawienia bez hasła', tag: 'no vstack', tone: 'no' }, { name: 'panel WWW', desc: 'luka była w samym panelu', tag: 'wyłącz', tone: 'no' }, { name: 'SSH', desc: 'z jednej sieci', tag: 'zostaje', tone: 'ok' }],
      note: 'Inny numer portu to żadna ochrona.' }] },
    { plik: 'span', pytania: [22, 23, 24, 67, 86], svg: ['przeplyw', {
      title: 'Kopia rozmowy',
      alt: 'SPAN na przełączniku.',
      steps: [{ code: 'serwer', lines: ['wysyła', 'dane'], tone: 'ok' }, { code: 'przełącznik', lines: ['robi', 'kopię'], tone: 'host' }, { code: 'VLAN 900', lines: ['ktoś', 'słucha'], tone: 'no' }, { code: 'zgłoszenie', lines: ['cel i dzień', 'końca'], tone: 'ok' }],
      note: 'Kopia płatności jest groźniejsza niż drukarki.' }] },
    { plik: 'portier', pytania: [25, 26, 27, 73, 85], svg: ['przeplyw', {
      title: 'Fałszywy portier',
      alt: 'TACACS+, port 49.',
      steps: [{ code: 'administrator', lines: ['wpisuje', 'hasło'], tone: 'ok' }, { code: 'router', lines: ['pyta', 'serwer'], tone: 'net' }, { code: 'obcy serwer', lines: ['zbiera', 'hasła'], tone: 'no' }, { code: 'wejście', lines: ['jak', 'administrator'], tone: 'no' }],
      note: 'Router ma znać tylko dwa swoje serwery.' }] },
    { plik: 'snmp', pytania: [28, 29, 30, 78], svg: ['warstwy', {
      title: 'public i prawo zapisu',
      alt: 'SNMP z sieci biura.',
      rows: [{ name: 'public, RW', desc: 'każdy może zmienić router', tag: 'otwarte', tone: 'no' }, { name: 'nowe słowo, v2c', desc: 'płynie otwartym tekstem', tag: 'za mało', tone: 'host' }, { name: 'SNMPv3, odczyt', desc: 'jeden serwer nadzoru', tag: 'dobrze', tone: 'ok' }],
      note: 'Zmiana przez SNMP nie wygląda jak logowanie.' }] },
    { plik: 'klucz', pytania: [31, 32, 33, 89], svg: ['przeplyw', {
      title: 'Dziura zamknięta, gość został',
      alt: 'Załatany router.',
      steps: [{ code: 'luka', lines: ['ktoś', 'wchodzi'], tone: 'no' }, { code: 'klucz SSH', lines: ['dodaje', 'własny'], tone: 'no' }, { code: 'łatka', lines: ['luki', 'już nie ma'], tone: 'ok' }, { code: 'nadal', lines: ['wchodzi', 'kluczem'], tone: 'no' }],
      note: 'Postaw od nowa z czystego obrazu i wzorca.' }] },
    { plik: 'restart', pytania: [34, 35, 36, 79], svg: ['warstwy', {
      title: 'Zanim wyłączysz',
      alt: 'Co zniknie po restarcie?',
      rows: [{ name: 'połączenia i procesy', desc: 'są tylko w pamięci', tag: 'przepadną', tone: 'no' }, { name: 'logi na serwerze', desc: 'leżą gdzie indziej', tag: 'zostaną', tone: 'ok' }, { name: 'sąsiednie urządzenia', desc: 'widziały ruch', tag: 'zostaną', tone: 'ok' }],
      note: 'Najpierw zapisz, potem restart.' }] },
    { plik: 'terminy', pytania: [37, 38, 39, 97, 98], svg: ['warstwy', {
      title: 'Ile masz czasu?',
      alt: 'Trzy urządzenia.',
      rows: [{ name: 'router wewnętrzny', desc: 'bez wpisu KEV', tag: 'do 30 dni', tone: 'ok' }, { name: 'VPN z Internetu, KEV', desc: 'luki ktoś już używa', tag: '24-48 godzin', tone: 'no' }, { name: 'bez wsparcia', desc: 'łatki nie będzie', tag: 'odetnij dziś', tone: 'no' }],
      note: 'Stare urządzenie wymień, nie obserwuj.' }] },
    { plik: 'dwazrodla', pytania: [40, 41, 42, 55, 56, 57, 76], svg: ['warstwy', {
      title: 'Czy router mówi prawdę?',
      alt: 'Pytasz podejrzanego.',
      rows: [{ name: 'lista ustawień', desc: 'pokazuje ją sam router', tag: 'może kłamać', tone: 'host' }, { name: 'skan z zewnątrz', desc: 'widać port 22122', tag: 'coś tu jest', tone: 'no' }, { name: 'skrót obrazu systemu', desc: 'porównany z producentem', tag: 'drugie źródło', tone: 'ok' }],
      note: 'Ten sam ekran drugi raz to nie nowy dowód.' }] },
    { plik: 'git', pytania: [43, 44, 45, 83], svg: ['warstwy', {
      title: 'Hasło w kopii',
      alt: 'Repozytorium czyta 80 osób.',
      rows: [{ name: 'usunięty wiersz', desc: 'historia nadal go pamięta', tag: 'widać', tone: 'no' }, { name: 'nowe hasło', desc: 'stare nic nie otwiera', tag: 'dobrze', tone: 'ok' }, { name: 'w pliku', desc: 'tylko odwołanie do sejfu', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Raport różnic też nie może zdradzać haseł.' }] },
    { plik: 'odczyt', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Miał tylko czytać',
      alt: 'Program zmienił 60 routerów.',
      rows: [{ name: 'nazwa konta: odczyt', desc: 'router jej nie rozumie', tag: 'zapisuje', tone: 'no' }, { name: 'rola tylko odczyt', desc: 'zapis odrzucony', tag: 'odmowa', tone: 'ok' }],
      note: 'Zmiany puszczaj osobno i po zgodzie.' }] },
    { plik: 'jadlokalny', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Wszyscy są 127.0.0.1',
      alt: 'Logowanie przez tunel.',
      steps: [{ code: 'Ala', lines: ['203.0.113.5', 'naprawdę'], tone: 'ok' }, { code: 'tunel', lines: ['kończy się', 'na serwerze'], tone: 'net' }, { code: 'dziennik', lines: ['widzi', '127.0.0.1'], tone: 'host' }, { code: 'odpowiedź', lines: ['sesje', 'tunelu'], tone: 'ok' }],
      note: 'Zapisuj człowieka i serwer źródłowy.' }] },
    { plik: 'partner', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Zaufany sąsiad',
      alt: 'Stałe łącze z partnerem.',
      rows: [{ name: 'wszystko wolno', desc: 'jego włamanie jest też Twoje', tag: 'otwarte', tone: 'no' }, { name: 'dwie usługi', desc: 'reszta się odbija', tag: 'mały kłopot', tone: 'ok' }],
      note: 'Umowa opisuje, a zapora ogranicza.' }] },
    { plik: 'koperta', pytania: [58, 59, 60, 66, 80, 94], svg: ['warstwy', {
      title: 'List zaklejony, koperta nie',
      alt: 'Kto widzi po drodze?',
      rows: [{ name: 'treść rozmowy', desc: 'zaszyfrowana', tag: 'ukryta', tone: 'ok' }, { name: 'kto, z kim, kiedy', desc: 'potrzebne do dostarczenia', tag: 'widać', tone: 'no' }, { name: 'nazwa hosta', desc: 'często płynie otwarcie', tag: 'widać', tone: 'no' }],
      note: 'Nie wpisuj numeru pacjenta w nazwę.' }] },
    { plik: 'szesc', pytania: [70, 71, 72, 84], svg: ['warstwy', {
      title: 'Sześć routerów, każdy zdrowy?',
      alt: 'Wzorzec ma 11 reguł.',
      rows: [{ name: 'ping', desc: 'odpowiada cała szóstka', tag: 'wszystko gra', tone: 'host' }, { name: 'r-brzeg-1', desc: 'zgodny ze wzorcem', tag: '0 różnic', tone: 'ok' }, { name: 'r-magazyn', desc: 'SSH, TACACS+, SNMP', tag: '4 różnice', tone: 'no' }],
      note: 'Każda różnica ma mieć autora i powód.' }] },
    { plik: 'kev', pytania: [74, 75, 91, 92], svg: ['warstwy', {
      title: '20% czego?',
      alt: 'KEV, wpisy z 2026 roku.',
      rows: [{ name: 'luki 20 producentów', desc: '77 z 377', tag: '20%', tone: 'ok' }, { name: 'nie znaczy', desc: '20% ataków', tag: 'tego nie wiemy', tone: 'no' }, { name: 'uwaga', desc: 'producent robi też inne rzeczy', tag: 'przybliżenie', tone: 'host' }],
      note: 'KEV liczy luki, a nie włamania.' }] },
    { plik: 'osobna', pytania: [77, 81, 87, 88], svg: ['warstwy', {
      title: 'Osobne drzwi dla administratora',
      alt: 'Skąd widać port zarządzania?',
      rows: [{ name: 'z biura', desc: 'laptop z wirusem', tag: 'nie widać', tone: 'ok' }, { name: 'sieć administracyjna', desc: 'serwer pośredni i MFA', tag: 'wchodzisz', tone: 'ok' }, { name: 'sam VLAN', desc: 'ten sam przełącznik', tag: 'zostaje ryzyko', tone: 'host' }],
      note: 'Sprawdź obie próby: udaną i odrzuconą.' }] },
    { plik: 'lata', pytania: [61, 62, 63], svg: ['przeplyw', {
      title: 'Cicho przez lata',
      alt: 'Salt Typhoon.',
      steps: [{ code: '2021', lines: ['początek', 'działań'], tone: 'no' }, { code: 'znane luki', lines: ['łatki', 'już były'], tone: 'host' }, { code: 'jesień 2024', lines: ['świat', 'się dowiaduje'], tone: 'host' }, { code: '08.2025', lines: ['wspólne', 'ostrzeżenie'], tone: 'ok' }],
      note: 'Szpieg nie prosi o okup, więc go nie widać.' }] },
    { plik: 'dwiewersje', pytania: [99, 100, 90], svg: ['warstwy', {
      title: 'Dwie wiadomości, te same fakty',
      alt: 'Podejrzany router.',
      rows: [{ name: 'dla zespołu', desc: 'adres tunelu i godzina', tag: 'szczegóły', tone: 'net' }, { name: 'dla klientów', desc: 'co wiemy i kiedy następna', tag: 'krótko', tone: 'ok' }, { name: 'adres w Internecie', desc: 'napastnik zmieni drogę', tag: 'jeszcze nie', tone: 'no' }],
      note: 'Sprawdź też, dokąd router prowadził.' }] },
  ],
  '10': [
    { plik: 'godziny', pytania: [1, 2, 3, 63, 64, 65, 81, 93, 94], svg: ['warstwy', {
      title: 'Kiedy zniknęła zła wersja?',
      alt: 'axios 1.14.1, od 00:21 UTC.',
      rows: [{ name: 'opiekun', desc: '03:15', tag: '174 minuty', tone: 'ok' }, { name: 'GTIG', desc: '03:20', tag: '179 minut', tone: 'net' }, { name: 'Datadog', desc: '03:40', tag: '199 minut', tone: 'host' }],
      note: 'Zapisz zakres, sprawdzaj dłuższe okno.' }] },
    { plik: 'sto', pytania: [4, 5, 6, 69], svg: ['warstwy', {
      title: '100 milionów czego?',
      alt: 'Jedna liczba, dwa zdania.',
      rows: [{ name: 'w źródle', desc: 'pobrania w tygodniu', tag: '100 mln', tone: 'ok' }, { name: 'w szkicu', desc: 'ofiary ataku', tag: 'zmyślone', tone: 'no' }],
      note: 'Jedna osoba pobiera paczkę wiele razy.' }] },
    { plik: 'portale', pytania: [7, 8, 9, 79, 83], svg: ['przeplyw', {
      title: 'Dwa portale, jeden świadek',
      alt: 'Ile masz dowodów?',
      steps: [{ code: 'raport A', lines: ['pierwszy', 'tekst'], tone: 'ok' }, { code: 'portal 1', lines: ['powtarza', 'raport A'], tone: 'host' }, { code: 'portal 2', lines: ['powtarza', 'raport A'], tone: 'host' }, { code: 'razem', lines: ['jedno', 'źródło'], tone: 'no' }],
      note: 'Szukaj śladu, który nie zna pierwszego.' }] },
    { plik: 'technika', pytania: [10, 11, 12, 52, 53, 54, 74, 86], svg: ['warstwy', {
      title: 'Czy ktoś to opisał?',
      alt: 'Tabela technik.',
      rows: [{ name: 'zatruta biblioteka', desc: 'opisana w trzech raportach', tag: 'wpisz', tone: 'ok' }, { name: 'phishing', desc: 'bo często się zdarza', tag: 'zgadywanie', tone: 'no' }, { name: 'drogi wejścia brak', desc: 'czeka na dowód', tag: 'nieznane', tone: 'net' }],
      note: 'Pięć z dowodem jest lepsze niż czterdzieści.' }] },
    { plik: 'zegar', pytania: [13, 14, 15, 61, 72, 73], svg: ['warstwy', {
      title: 'Ta sama chwila',
      alt: '31 marca 2026.',
      rows: [{ name: 'UTC', desc: 'jeden zegar dla wszystkich', tag: '00:21', tone: 'ok' }, { name: 'Warszawa', desc: 'czas letni, +2', tag: '02:21', tone: 'host' }, { name: 'pomieszane', desc: 'skutek przed przyczyną', tag: 'zła kolejność', tone: 'no' }],
      note: 'Przelicz wszystko, zanim ułożysz kolejność.' }] },
    { plik: 'pomeczu', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Po meczu każdy wie',
      alt: 'Jak pisać o zespole?',
      rows: [{ name: 'powinni byli wiedzieć', desc: 'znasz już wynik', tag: 'niesprawiedliwe', tone: 'no' }, { name: 'co widzieli o 00:30', desc: 'tylko tyle mieli', tag: 'uczciwe', tone: 'ok' }, { name: 'jakiego sygnału brakło', desc: 'da się go dodać', tag: 'przydatne', tone: 'ok' }],
      note: 'Szukaj brakującej lampki, a nie winnego.' }] },
    { plik: 'skaner', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Czy skaner by zdążył?',
      alt: 'Pobranie po 20 minutach.',
      steps: [{ code: '00:21', lines: ['zła wersja', 'wydana'], tone: 'no' }, { code: '00:41', lines: ['Twoje CI', 'pobiera'], tone: 'no' }, { code: 'później', lines: ['skaner', 'poznaje ślad'], tone: 'host' }, { code: '7 dni', lines: ['CI jeszcze', 'nie bierze'], tone: 'ok' }],
      note: 'Każdy pomysł połóż na osi czasu.' }] },
    { plik: 'daszek', pytania: [22, 23, 24, 66, 67], svg: ['warstwy', {
      title: 'Mały znak, duża różnica',
      alt: '1000 budowań w ciągu doby.',
      rows: [{ name: '^ bez pliku blokady', desc: 'weź nowsze, jeśli jest', tag: '119 złych', tone: 'no' }, { name: 'npm ci, plik blokady', desc: 'bierze tylko znaną wersję', tag: '0 złych', tone: 'ok' }, { name: 'wiek 7 dni', desc: 'nowe musi poczekać', tag: '0 złych', tone: 'ok' }],
      note: 'Zmiana bez pliku blokady ma zatrzymać CI.' }] },
    { plik: 'unasczysto', pytania: [25, 26, 27, 43, 44, 45, 88], svg: ['warstwy', {
      title: 'U nas czysto? Skąd wiesz?',
      alt: 'Gdzie mogła być zła wersja?',
      rows: [{ name: 'plik blokady', desc: 'brak złej wersji', tag: 'nie', tone: 'ok' }, { name: 'budowania z tej nocy', desc: 'trzeba przejrzeć', tag: 'sprawdź', tone: 'host' }, { name: 'brak dziennika', desc: 'nikt tego nie zobaczy', tag: 'nieznane', tone: 'no' }],
      note: 'Każda usługa: tak, nie albo nieznane.' }] },
    { plik: 'skrypt', pytania: [28, 29, 30, 68, 89], svg: ['warstwy', {
      title: 'Skrypt nie ruszył',
      alt: 'Opcja ignore-scripts.',
      rows: [{ name: 'skrypt instalacji', desc: 'zatrzymany', tag: 'nie ruszył', tone: 'ok' }, { name: 'zły pakiet', desc: 'nadal leży w projekcie', tag: 'jest', tone: 'no' }, { name: 'nowe budowanie', desc: 'bez złego pakietu', tag: 'czysto', tone: 'ok' }],
      note: 'Liczba pobrań się nie zmienia: 119.' }] },
    { plik: 'megafon', pytania: [31, 32, 33], svg: ['przeplyw', {
      title: 'Podpalacz z megafonem',
      alt: 'Przejęte konto opiekuna.',
      steps: [{ code: 'ludzie', lines: ['zgłaszają', 'problem'], tone: 'ok' }, { code: 'konto', lines: ['usuwa', 'zgłoszenia'], tone: 'no' }, { code: 'drugi', lines: ['opiekun', 'widzi to'], tone: 'net' }, { code: '01:38', lines: ['pisze', 'do npm'], tone: 'ok' }],
      note: 'Miej drogę bez głównego konta.' }] },
    { plik: 'droga', pytania: [34, 35, 36, 62, 78], svg: ['warstwy', {
      title: 'Inna droga wydania',
      alt: 'Kto wydał tę wersję?',
      rows: [{ name: '1.14.0', desc: 'automat, jak zawsze', tag: 'ostatnia dobra', tone: 'ok' }, { name: '1.14.1', desc: 'człowiek z konta', tag: 'zatruta', tone: 'no' }],
      note: 'Ostrzegaj, gdy zmienia się sposób wydania.' }] },
    { plik: 'kto', pytania: [37, 38, 39, 70, 82, 84], svg: ['warstwy', {
      title: 'Fakt czy ocena?',
      alt: 'Jak pewne jest to zdanie?',
      rows: [{ name: 'wydano 1.14.1', desc: 'widać w rejestrze', tag: 'fakt', tone: 'ok' }, { name: 'zrobiła to UNC1069', desc: 'tak uważa zespół GTIG', tag: 'ocena', tone: 'host' }, { name: 'ile było ofiar', desc: 'nikt nie policzył', tag: 'nie wiemy', tone: 'net' }],
      note: 'Przy ocenie zawsze podaj, czyja jest.' }] },
    { plik: 'klik', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Raport, który gryzie',
      alt: 'Adres napastnika w tekście.',
      rows: [{ name: 'zwykły link', desc: 'jedno kliknięcie', tag: 'niebezpieczne', tone: 'no' }, { name: 'zla[.]example', desc: 'przeczytasz, nie klikniesz', tag: 'bezpieczne', tone: 'ok' }, { name: 'zrzut ekranu', desc: 'też może pokazać adres', tag: 'sprawdź', tone: 'host' }],
      note: 'Raport ma uczyć, a nie robić ofiary.' }] },
    { plik: 'niezgodny', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Raport, który nie pasuje',
      alt: 'Co z nim zrobić?',
      rows: [{ name: 'pominąć', desc: 'ktoś go kiedyś znajdzie', tag: 'brak zaufania', tone: 'no' }, { name: 'mały przypis', desc: 'mało kto przeczyta', tag: 'za mało', tone: 'host' }, { name: 'osobny akapit', desc: 'czy zmienia wniosek?', tag: 'uczciwie', tone: 'ok' }],
      note: 'Zapytaj, dlaczego widzieli co innego.' }] },
    { plik: 'link', pytania: [49, 50, 51, 71], svg: ['warstwy', {
      title: 'Link umarł',
      alt: 'Co zostaje z dowodu?',
      rows: [{ name: 'sam link', desc: 'strona zniknęła', tag: 'nic', tone: 'no' }, { name: 'tytuł, autor, data', desc: 'można poszukać', tag: 'coś', tone: 'host' }, { name: 'kopia i skrót pliku', desc: 'widać też podmianę', tag: 'wszystko', tone: 'ok' }],
      note: 'Zapisz także dzień, w którym czytałeś.' }] },
    { plik: 'nazwisko', pytania: [55, 56, 57, 80], svg: ['warstwy', {
      title: 'Nazwisko to za mało',
      alt: 'Log klienta w portfolio.',
      rows: [{ name: 'nazwisko', desc: 'zamienione', tag: 'ukryte', tone: 'ok' }, { name: 'adres i numer klienta', desc: 'koledzy go poznają', tag: 'zostały', tone: 'no' }, { name: 'dane wymyślone', desc: 'ten sam wniosek', tag: 'bezpieczne', tone: 'ok' }],
      note: 'Nie pokazuj też złośliwych plików.' }] },
    { plik: 'czujnosc', pytania: [58, 59, 60, 77, 99], svg: ['warstwy', {
      title: 'Zwiększyć czujność?',
      alt: 'Jak zapisać zadanie?',
      rows: [{ name: 'zwiększyć czujność', desc: 'kto, kiedy, jak?', tag: 'życzenie', tone: 'no' }, { name: '7 dni opóźnienia', desc: 'Bartek, do piątku', tag: 'zadanie', tone: 'host' }, { name: 'i próba', desc: 'świeża wersja odrzucona', tag: 'sprawdzone', tone: 'ok' }],
      note: 'Osoba, termin i próba.' }] },
    { plik: 'trzyszanse', pytania: [76, 85, 90], svg: ['przeplyw', {
      title: 'Trzy szanse',
      alt: 'Kiedy można było to zauważyć?',
      steps: [{ code: 'przed', lines: ['nowy sposób', 'wydania'], tone: 'net' }, { code: 'w trakcie', lines: ['skrypt', 'łączy się'], tone: 'host' }, { code: 'po', lines: ['zła wersja', 'w historii'], tone: 'no' }, { code: 'mniej kluczy', lines: ['mniejsza', 'szkoda'], tone: 'ok' }],
      note: 'Opisz wszystkie trzy, a nie tylko ostatnią.' }] },
    { plik: 'kontrola', pytania: [97, 98], svg: ['warstwy', {
      title: 'Skąd wiesz, że test działa?',
      alt: 'Skrypt tworzy zwykły plik.',
      rows: [{ name: 'bez ochrony', desc: 'skrypt działa', tag: 'plik jest', tone: 'host' }, { name: 'z ochroną', desc: 'skrypt zatrzymany', tag: 'pliku nie ma', tone: 'ok' }, { name: 'tylko druga próba', desc: 'może skrypt był zepsuty', tag: 'nic nie wiesz', tone: 'no' }],
      note: 'Najpierw pokaż, że plik umie powstać.' }] },
    { plik: 'punkty', pytania: [95, 96, 100], svg: ['warstwy', {
      title: '16 punktów i nadal nie',
      alt: 'Próg: 15 i po 2 w każdej części.',
      rows: [{ name: 'cztery części', desc: 'ładne, po 3 lub 4', tag: '15', tone: 'ok' }, { name: 'źródła', desc: 'prawie ich nie ma', tag: '1', tone: 'no' }, { name: 'razem', desc: 'suma jest, podstawy brak', tag: '16, popraw', tone: 'host' }],
      note: 'Recenzent: jedna pochwała, dwie poprawki.' }] },
  ],
};
