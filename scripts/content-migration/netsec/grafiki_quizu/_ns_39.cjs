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
};
