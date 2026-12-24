module.exports = {
  '01': [
    { plik: 'kurtka', pytania: [1, 2, 3, 61, 62, 66, 67, 79], svg: ['warstwy', {
      title: 'Zdjął czerwoną kurtkę',
      alt: 'Co przetrwa zmianę atakującego?',
      rows: [{ name: 'adres IP', desc: 'zmiana zajmuje minutę', tag: '0 zmian', tone: 'no' }, { name: 'skrót pliku', desc: 'wystarczy jeden bajt', tag: '1 zmiana', tone: 'no' }, { name: 'nazwa narzędzia', desc: 'musi wziąć inne', tag: '2 zmiany', tone: 'host' }, { name: 'zachowanie', desc: 'musi działać inaczej', tag: '4 zmiany', tone: 'ok' }],
      note: 'Im wyżej w piramidzie, tym bardziej boli go zmiana.' }] },
    { plik: 'numer', pytania: [4, 5, 6, 75], svg: ['warstwy', {
      title: 'Stary numer, nowy właściciel',
      alt: 'Adres z chmury na liście.',
      rows: [{ name: 'dawniej', desc: 'serwer atakującego', tag: 'alarm słuszny', tone: 'ok' }, { name: 'dziś', desc: 'ten sam adres ma zwykły klient', tag: 'fałszywy alarm', tone: 'no' }],
      note: 'Każdy adres na liście dostaje datę końca.' }] },
    { plik: 'kamera', pytania: [7, 8, 9, 64, 65, 76, 89, 94], svg: ['warstwy', {
      title: 'Zakleiłeś kamerę',
      alt: 'Trzy wersje tej samej reguły.',
      rows: [{ name: 'v1', desc: '120 fałszywych alarmów', tag: '5 z 6 testów', tone: 'host' }, { name: 'v2: bez ci-01', desc: '0 alarmów, 2 ataki przeszły', tag: '4 z 6 testów', tone: 'no' }, { name: 'v3: wąski wyjątek', desc: '0 alarmów', tag: '6 z 6 testów', tone: 'ok' }],
      note: 'Na wykresie alarmów v2 i v3 wyglądają tak samo.' }] },
    { plik: 'przepustka', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Wszedł za kimś z przepustką',
      alt: 'Wyjątek: zaczyna się od ./gradlew.',
      rows: [{ name: './gradlew test', desc: 'zwykła kompilacja', tag: 'cisza', tone: 'ok' }, { name: './gradlew test; id', desc: 'początek się zgadza', tag: 'alarm', tone: 'no' }],
      note: 'Średnik, kreska albo ampersand ma zawsze dzwonić.' }] },
    { plik: 'pole', pytania: [13, 14, 15, 72, 91], svg: ['przeplyw', {
      title: 'Pusty wynik to nie błąd',
      alt: 'Aktualizacja agenta logów.',
      steps: [{ code: 'przed', lines: ['rodzic', '100% zdarzeń'], tone: 'ok' }, { code: 'po', lines: ['proces_nadrzedny', 'rodzic: 0%'], tone: 'no' }, { code: 'reguła', lines: ['pyta o', 'rodzic'], tone: 'host' }, { code: 'wynik', lines: ['pusto,', 'błędu brak'], tone: 'no' }],
      note: 'Pilnuj, ile zdarzeń ma potrzebne pole.' }] },
    { plik: 'jan', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Jan, w dowodzie John',
      alt: 'Jak system zapisuje powłokę?',
      rows: [{ name: 'sh', desc: 'na jednym obrazie', tag: 'reguła łapie', tone: 'ok' }, { name: 'dash', desc: 'na Debianie', tag: 'przeszło', tone: 'no' }, { name: 'sh, bash, dash', desc: 'wszystkie z firmy w teście', tag: 'łapie', tone: 'ok' }],
      note: 'Sprawdź, co naprawdę zapisuje każdy system.' }] },
    { plik: 'okno', pytania: [19, 20, 21, 81, 82, 83, 85, 86, 88], svg: ['warstwy', {
      title: 'Drzwi pilnowane, wszedł oknem',
      alt: 'Reguła: java uruchamia powłokę.',
      rows: [{ name: 'powłoka z javy', desc: 'po to jest', tag: 'łapie', tone: 'ok' }, { name: 'kod w samej JVM', desc: 'nie ma nowego procesu', tag: 'nie widzi', tone: 'no' }, { name: 'inny czujnik', desc: 'na przykład ruch wychodzący', tag: 'łapie', tone: 'ok' }],
      note: 'Zapisz, czego reguła nie widzi, i postaw drugą.' }] },
    { plik: 'instrukcja', pytania: [22, 23, 24, 71], svg: ['warstwy', {
      title: 'Dzwoni, i co teraz?',
      alt: 'Treść alertu.',
      rows: [{ name: '„podejrzana aktywność”', desc: 'nie wiadomo, co robić', tag: 'zamknięty', tone: 'no' }, { name: 'co, gdzie, dlaczego', desc: 'odnośnik do instrukcji', tag: 'działanie', tone: 'ok' }],
      note: 'Najpierw zapisz reakcję, dopiero potem zapytanie.' }] },
    { plik: 'przeglad', pytania: [25, 26, 27, 55, 56, 57, 78, 80, 95, 96], svg: ['warstwy', {
      title: 'Zero trafień, i co dalej?',
      alt: 'Przegląd reguł.',
      rows: [{ name: 'test przechodzi', desc: 'rzadkie, ale groźne', tag: 'zostaje', tone: 'ok' }, { name: 'brak danych', desc: 'nie ma czego czytać', tag: 'napraw źródło', tone: 'host' }, { name: 'ryzyko zniknęło', desc: 'nie ma czego pilnować', tag: 'wycofaj', tone: 'net' }],
      note: 'Gaśnica nieużyta od roku nie jest zbędna.' }] },
    { plik: 'noc', pytania: [28, 29, 30, 63, 74, 77, 87, 93], svg: ['przeplyw', {
      title: '2000 alarmów w pierwszą noc',
      alt: 'Droga nowej reguły.',
      steps: [{ code: 'test ataku', lines: ['złapała', 'złodzieja'], tone: 'ok' }, { code: '30 dni wstecz', lines: ['ilu sąsiadów', 'też złapie?'], tone: 'host' }, { code: 'obserwacja', lines: ['zapisuje,', 'nie dzwoni'], tone: 'host' }, { code: 'dyżur', lines: ['teraz może', 'dzwonić'], tone: 'ok' }],
      note: 'Policz hałas przed wdrożeniem, a nie w nocy.' }] },
    { plik: 'biuro', pytania: [31, 32, 33, 34, 35, 36, 84], svg: ['warstwy', {
      title: 'Wygląda jak atak, a to praca',
      alt: 'Dwa legalne przypadki.',
      rows: [{ name: '24 osoby, 1 adres', desc: 'biuro po awarii, potem weszli', tag: 'swoi', tone: 'ok' }, { name: 'wiele kont, obcy adres', desc: 'potem jedno udane', tag: 'atak', tone: 'no' }, { name: 'Ansible i cron', desc: 'jest w repozytorium', tag: 'swoje', tone: 'ok' }],
      note: 'Zwolnij konkretny przypadek, a nie całe konto root.' }] },
    { plik: 'gasnice', pytania: [37, 38, 39, 68, 69, 70, 99, 100], svg: ['warstwy', {
      title: '500 gaśnic, a ile działa?',
      alt: 'Dashboard z regułami.',
      rows: [{ name: 'wszystkie reguły', desc: 'ładna liczba na slajd', tag: '500', tone: 'host' }, { name: 'bez danych od miesiąca', desc: 'nie zadzwonią', tag: '120', tone: 'no' }, { name: 'z testem', desc: 'sprawdzone', tag: '40', tone: 'ok' }],
      note: 'Licz tylko te, które zadzwoniły na próbie.' }] },
    { plik: 'plyty', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Odtwarzacz bez płyt',
      alt: 'Najpierw dane, potem reguła.',
      steps: [{ code: 'źródło', lines: ['czy ktoś', 'to zbiera?'], tone: 'ok' }, { code: 'hosty', lines: ['z ilu', 'maszyn?'], tone: 'ok' }, { code: 'opóźnienie', lines: ['jak', 'szybko?'], tone: 'ok' }, { code: 'reguła', lines: ['teraz', 'ma sens'], tone: 'ok' }],
      note: 'Poprawianie zapytania nie doda danych.' }] },
    { plik: 'umowa', pytania: [43, 44, 45, 97, 98], svg: ['przeplyw', {
      title: 'Log to umowa',
      alt: 'Zmiana event.action.',
      steps: [{ code: 'stara nazwa', lines: ['reguły', 'działają'], tone: 'ok' }, { code: 'obie naraz', lines: ['14 dni', 'na zmianę'], tone: 'ok' }, { code: 'nowa nazwa', lines: ['reguły', 'poprawione'], tone: 'ok' }, { code: 'test w CI', lines: ['nie puści', 'niespodzianki'], tone: 'ok' }],
      note: 'Dla Was to tekst, a SOC na nim polega.' }] },
    { plik: 'git', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Kto to zmienił i po co?',
      alt: 'Zmiana reguły.',
      rows: [{ name: 'wprost w konsoli', desc: 'pamięta tylko autor', tag: 'nie ma powrotu', tone: 'no' }, { name: 'przez repozytorium', desc: 'kto, kiedy, dlaczego, test', tag: 'jest powrót', tone: 'ok' }],
      note: 'Jeśli w Gicie jest co innego niż w konsoli, już wiesz.' }] },
    { plik: 'kabel', pytania: [49, 50, 51, 73, 92], svg: ['przeplyw', {
      title: 'Dzwonek dobry, kabel przecięty',
      alt: 'Próbne zdarzenie.',
      steps: [{ code: 'agent', lines: ['wysyła', 'próbę'], tone: 'ok' }, { code: 'mapowanie', lines: ['gubi', 'pole'], tone: 'no' }, { code: 'reguła', lines: ['nic nie', 'dostała'], tone: 'host' }, { code: 'telefon', lines: ['cisza', '= awaria'], tone: 'no' }],
      note: 'Test samej reguły tego nie wykryje. Oznacz próbę.' }] },
    { plik: 'budziki', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Dwa budziki na jedną godzinę',
      alt: 'Dwie reguły na to samo.',
      rows: [{ name: 'dostawca', desc: 'te same dane testowe', tag: 'porównaj', tone: 'host' }, { name: 'własna', desc: 'te same dane testowe', tag: 'porównaj', tone: 'ok' }],
      note: 'Zostaw lepszą i zapisz, czemu drugiej nie ma.' }] },
    { plik: 'ffmpeg', pytania: [58, 59, 60, 90], svg: ['warstwy', {
      title: 'Aplikacja robi coś nowego',
      alt: 'ffmpeg z procesu java.',
      rows: [{ name: 'bez uprzedzenia', desc: 'SOC dowiaduje się z alarmów', tag: 'seria alarmów', tone: 'no' }, { name: 'zgłoszone wcześniej', desc: 'test: tu ma być cisza', tag: 'spokój', tone: 'ok' }],
      note: 'Nie wyłączaj reguły dla całej javy.' }] },
  ],
  '02': [
    { plik: 'przemianowana', pytania: [1, 2, 3, 61, 62, 63, 73], svg: ['przeplyw', {
      title: 'Ulica przemianowana i podzielona',
      alt: 'Taktyka Defense Evasion.',
      steps: [{ code: 'do v18', lines: ['Defense Evasion', 'TA0005'], tone: 'host' }, { code: 'v19', lines: ['podział', 'na dwie'], tone: 'net' }, { code: 'Stealth', lines: ['chowa się', 'TA0005'], tone: 'ok' }, { code: 'Impairment', lines: ['psuje ochronę', 'TA0112'], tone: 'ok' }],
      note: 'Każdą regułę przejrzyj, zanim wybierzesz nową nazwę.' }] },
    { plik: 'nastepca', pytania: [4, 5, 6, 37, 38, 39, 64, 74, 87, 88, 91, 92], svg: ['przeplyw', {
      title: 'Sprawę prowadzi teraz kto inny',
      alt: 'Unieważniona technika.',
      steps: [{ code: 'T1562.001', lines: ['revoked', '= true'], tone: 'no' }, { code: 'revoked-by', lines: ['strzałka', 'do następcy'], tone: 'host' }, { code: 'T1685', lines: ['nowy', 'numer'], tone: 'ok' }, { code: 'człowiek', lines: ['czy opis', 'pasuje?'], tone: 'ok' }],
      note: 'Nie ma strzałki? Wtedy decyduje człowiek.' }] },
    { plik: 'kamera', pytania: [7, 8, 9, 71, 80, 81, 82], svg: ['warstwy', {
      title: 'Kamera to nie strażnik',
      alt: '369 technik z labu.',
      rows: [{ name: 'brak danych', desc: 'nie ma kamery', tag: '99', tone: 'no' }, { name: 'część danych', desc: 'widać tylko kawałek', tag: '230', tone: 'host' }, { name: 'dane', desc: 'nagrywa, nikt nie patrzy', tag: '33', tone: 'host' }, { name: 'reguła bez testu', desc: 'ktoś chyba patrzy', tag: '3', tone: 'net' }, { name: 'reguła z testem', desc: 'zadzwoniła na próbie', tag: '4', tone: 'ok' }],
      note: 'Jeden zielony kolor zlewa te pięć stanów.' }] },
    { plik: 'okna', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Zamknięto jedno okno',
      alt: 'Technika T1053.',
      rows: [{ name: 'T1053.003 cron', desc: 'reguła działa', tag: 'zamknięte', tone: 'ok' }, { name: 'T1053.006 timer systemd', desc: 'tędy wszedł', tag: 'otwarte', tone: 'no' }],
      note: 'Licz okna, a nie domy.' }] },
    { plik: 'zakupy', pytania: [13, 14, 15, 68, 69, 70, 90], svg: ['przeplyw', {
      title: 'Kupuj po jednym i licz',
      alt: 'Techniki z kompletem danych.',
      steps: [{ code: 'start', lines: ['5 źródeł', '35'], tone: 'host' }, { code: '+ polecenia', lines: ['Command', '59'], tone: 'ok' }, { code: '+ pliki', lines: ['File Access', '89'], tone: 'ok' }, { code: '+ trzy kolejne', lines: ['treść, ruch, zmiany', '186'], tone: 'ok' }],
      note: 'Po każdym zakupie policz zysk od nowa.' }] },
    { plik: 'zupa', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Przepis na trzy składniki',
      alt: 'Powłoka uniksowa na Linuksie.',
      rows: [{ name: 'mapa danych', desc: 'jest 1 z 3 komponentów', tag: 'część danych', tone: 'host' }, { name: 'próba reguły', desc: 'atak wywołał alert', tag: 'działa', tone: 'ok' }],
      note: 'O regule mówi próba, a nie lista składników.' }] },
    { plik: 'winda', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Parter i awaria windy',
      alt: 'Firma z samym Linuksem.',
      rows: [{ name: 'Linux, kontenery', desc: 'to mamy', tag: 'na mapie', tone: 'ok' }, { name: 'Windows, macOS', desc: 'tego u nas nie ma', tag: 'poza mapą', tone: 'host' }],
      note: 'Nie zaznaczaj ich jako „pokryte”.' }] },
    { plik: 'rowery', pytania: [22, 23, 24, 72, 83, 84], svg: ['warstwy', {
      title: 'Popularne nie znaczy Twoje',
      alt: 'Serwer API sklepu.',
      rows: [{ name: 'T1566.001 załącznik', desc: '89 użyć, ale nikt tu nie czyta poczty', tag: 'mniej ważne', tone: 'host' }, { name: 'T1105 pobranie', desc: '120 użyć, częste po włamaniu', tag: 'pilne', tone: 'no' }],
      note: 'Popularność to podpowiedź, a nie Twoje ryzyko.' }] },
    { plik: 'okladka', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Nie oceniaj po okładce',
      alt: 'Suspicious Java Activity.',
      rows: [{ name: 'tytuł', desc: 'każdy myśli o czym innym', tag: 'zgadywanie', tone: 'no' }, { name: 'warunek reguły', desc: 'java uruchamia powłokę', tag: 'T1059.004', tone: 'ok' }],
      note: 'Napisz jedno zdanie uzasadnienia i daj drugiej osobie.' }] },
    { plik: 'plot', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Dziury w płocie nie ma na mapie',
      alt: 'Cudze zamówienia przez API.',
      rows: [{ name: 'ATT&CK', desc: 'zachowania włamywaczy', tag: 'nie ma', tone: 'no' }, { name: 'OWASP API', desc: 'błędy w aplikacjach', tag: 'jest', tone: 'ok' }, { name: 'własna reguła', desc: 'jedno konto, dużo cudzych', tag: 'napisz sam', tone: 'ok' }],
      note: 'Tylko Ty wiesz, które zamówienie jest czyje.' }] },
    { plik: 'straz', pytania: [31, 32, 33, 40, 41, 42], svg: ['warstwy', {
      title: '„Mamy EDR” to za mało',
      alt: 'O co zapytać źródło.',
      rows: [{ name: 'na ilu serwerach?', desc: 'agent jest na 60%', tag: 'luka 40%', tone: 'no' }, { name: 'jak długo pamięta?', desc: 'dzień, a szukacie po tygodniu', tag: 'za krótko', tone: 'no' }, { name: 'do kiedy naprawa?', desc: 'termin i nazwisko', tag: 'zapisane', tone: 'ok' }],
      note: 'Porównaj spis serwerów z tymi, które coś przysyłają.' }] },
    { plik: 'linijka', pytania: [34, 35, 36, 97], svg: ['warstwy', {
      title: 'Zmienili linijkę, nie pokój',
      alt: 'Dwa raporty, te same reguły.',
      rows: [{ name: 'stara wersja', desc: 'lista technik sprzed zmiany', tag: '73%', tone: 'host' }, { name: 'nowa wersja', desc: 'inna lista, wynik niższy', tag: 'spadek', tone: 'no' }],
      note: 'Policz raz w obu wersjach, a zobaczysz, co naprawdę się zmieniło.' }] },
    { plik: 'schowal', pytania: [43, 44, 45, 93], svg: ['warstwy', {
      title: 'Schował się czy wyłączył kamerę?',
      alt: 'Po co to zrobił?',
      rows: [{ name: 'usunął plik po sobie', desc: 'zaciera ślady', tag: 'Stealth', tone: 'net' }, { name: 'zatrzymał EDR', desc: 'psuje ochronę', tag: 'Impairment', tone: 'no' }, { name: 'wysłał dane', desc: 'wynosi łup', tag: 'Exfiltration', tone: 'host' }],
      note: 'Pytaj o cel, a nie o użyte polecenie.' }] },
    { plik: 'karteczka', pytania: [46, 47, 48, 75], svg: ['przeplyw', {
      title: 'Karteczka dla robota',
      alt: 'Pośredni prompt injection.',
      steps: [{ code: 'obcy', lines: ['ukrył rozkaz', 'w dokumencie'], tone: 'no' }, { code: 'użytkownik', lines: ['prosi', 'o streszczenie'], tone: 'ok' }, { code: 'chatbot', lines: ['czyta', 'i słucha'], tone: 'no' }, { code: 'narzędzie', lines: ['niech pyta', 'człowieka'], tone: 'ok' }],
      note: 'T1698: rozkaz przyszedł w treści. T1699: pisze go sam rozmówca.' }] },
    { plik: 'folia', pytania: [49, 50, 51, 77], svg: ['warstwy', {
      title: 'Folia z innej mapy',
      alt: 'Warstwa Navigatora.',
      rows: [{ name: 'warstwa z v18', desc: 'numery nie trafiają w pola', tag: 'brak kolorów', tone: 'no' }, { name: 'warstwa z v20', desc: 'ta sama wersja co mapa', tag: 'kolory są', tone: 'ok' }],
      note: 'Zajrzyj do pola versions.attack.' }] },
    { plik: 'przepis', pytania: [52, 53, 54, 65, 66], svg: ['warstwy', {
      title: 'Przepis to nie obiad',
      alt: 'Z czego składa się opis.',
      rows: [{ name: 'DET', desc: 'jak rozpoznać technikę', tag: 'strategia', tone: 'net' }, { name: 'AN', desc: 'jak na danym systemie', tag: 'analityka', tone: 'net' }, { name: 'Twoja reguła', desc: 'pola, progi, wyjątki, test', tag: 'gotowe', tone: 'ok' }],
      note: 'Skopiowane dosłownie albo milczy, albo krzyczy.' }] },
    { plik: 'najnowsze', pytania: [55, 56, 57], svg: ['warstwy', {
      title: '„Najnowsze” za każdym razem inne',
      alt: 'Plik ATT&CK w CI.',
      rows: [{ name: 'bez wersji', desc: 'jutro przyjdzie coś innego', tag: 'niespodzianka', tone: 'no' }, { name: 'wersja i SHA-256', desc: 'zawsze ten sam plik', tag: 'spokój', tone: 'ok' }],
      note: 'Tak samo jak z zależnościami w buildzie.' }] },
    { plik: 'dziura', pytania: [58, 59, 60, 98], svg: ['warstwy', {
      title: 'Wszyscy omijają dziurę',
      alt: 'Co zrobić z luką?',
      rows: [{ name: 'dane', desc: 'zacznij zbierać', tag: 'decyzja', tone: 'ok' }, { name: 'reguła', desc: 'napisz i sprawdź', tag: 'decyzja', tone: 'ok' }, { name: 'zamknij drogę', desc: 'na przykład blokada wyjścia', tag: 'decyzja', tone: 'ok' }, { name: 'akceptuj', desc: 'z podpisem i datą', tag: 'decyzja', tone: 'net' }],
      note: 'Brak wpisu znaczy, że nikt o niej nie zdecydował.' }] },
    { plik: 'lejek', pytania: [85, 86, 95, 96], svg: ['przeplyw', {
      title: 'Od „mamy log” do „wykryje”',
      alt: '40 technik w zakresie.',
      steps: [{ code: 'dane', lines: ['24 z 40', '60%'], tone: 'host' }, { code: 'reguły', lines: ['12 z 40', '30%'], tone: 'host' }, { code: 'testy', lines: ['6 z 40', '15%'], tone: 'net' }, { code: 'zadzwoniło', lines: ['5 z 40', '12,5%'], tone: 'ok' }],
      note: 'Zacznij od naprawy tej jednej, która oblała.' }] },
    { plik: 'gigabajt', pytania: [89], svg: ['warstwy', {
      title: 'Ile dostaję za gigabajt?',
      alt: 'Techniki na 1 GB dziennie.',
      rows: [{ name: 'ruch: przepływy', desc: '20 technik / 2 GB', tag: '10', tone: 'ok' }, { name: 'polecenia', desc: '24 techniki / 8 GB', tag: '3', tone: 'host' }, { name: 'ruch: treść', desc: '22 techniki / 60 GB', tag: '0,37', tone: 'no' }],
      note: 'Największy zysk nie zawsze jest najtańszy.' }] },
  ],
  '03': [
    { plik: 'literowka', pytania: [1, 2, 3, 72, 93], svg: ['warstwy', {
      title: '„Kowalksi” w książce telefonicznej',
      alt: 'ParentImge zamiast ParentImage.',
      rows: [{ name: 'sigma check', desc: 'gramatyka się zgadza', tag: 'przeszło', tone: 'no' }, { name: 'lista pól z logów', desc: 'nie ma takiego pola', tag: 'błąd', tone: 'ok' }, { name: 'próbny atak', desc: 'miał zadzwonić, milczy', tag: 'błąd', tone: 'ok' }],
      note: 'Walidator nie zna nazw Twoich pól.' }] },
    { plik: 'slownik', pytania: [4, 5, 6, 43, 44, 45, 66, 67], svg: ['przeplyw', {
      title: 'Sól czy NaCl?',
      alt: 'Droga reguły do SIEM.',
      steps: [{ code: 'Sigma', lines: ['pole', 'Image'], tone: 'host' }, { code: 'pipeline', lines: ['słownik', 'nazw'], tone: 'ok' }, { code: 'backend', lines: ['język', 'SIEM-a'], tone: 'net' }, { code: 'zapytanie', lines: ['process.', 'executable'], tone: 'ok' }],
      note: 'Bez słownika zapytanie jest poprawne i nic nie znajduje.' }] },
    { plik: 'listonosz', pytania: [7, 8, 9, 10, 11, 12, 70], svg: ['warstwy', {
      title: 'Listonosz czy cały budynek?',
      alt: 'Trzy wersje wyjątku.',
      rows: [{ name: 'bez wyjątku', desc: 'zatrzymuje każdego listonosza', tag: '40 pomyłek', tone: 'host' }, { name: 'cały ci-01', desc: 'przepuszcza też złodzieja', tag: 'atak przeszedł', tone: 'no' }, { name: 'host, konto, polecenie', desc: '„; id” na końcu dzwoni', tag: '0 pomyłek', tone: 'ok' }],
      note: 'Znak $ zamyka polecenie, więc nic się nie doklei.' }] },
    { plik: 'literki', pytania: [13, 14, 15, 71, 83], svg: ['warstwy', {
      title: 'Napisane po literce',
      alt: 'Ładunek JNDI w nagłówku.',
      rows: [{ name: '${jndi:…}', desc: 'wprost', tag: 'złapany', tone: 'ok' }, { name: '${${lower:j}ndi:…}', desc: 'przez lower', tag: 'złapany', tone: 'ok' }, { name: '${${::-j}${::-n}di:…}', desc: 'po literce', tag: 'przeszedł', tone: 'no' }],
      note: 'Wszystkich sztuczek nie wypiszesz. Załataj bibliotekę.' }] },
    { plik: 'przepustka', pytania: [16, 17, 18, 84, 89], svg: ['warstwy', {
      title: 'Przepustka bez zdjęcia',
      alt: 'Konto svc-raport.',
      rows: [{ name: 'wyjątek: konto', desc: '52 000 rekordów z obcego adresu', tag: 'cisza', tone: 'no' }, { name: 'wyjątek: konto i adres', desc: 'tylko 10.20.7.15', tag: 'alarm', tone: 'ok' }],
      note: 'Skradzione hasło użyte gdzie indziej ma dzwonić.' }] },
    { plik: 'torby', pytania: [19, 20, 21, 95, 96], svg: ['warstwy', {
      title: 'Wynosi po małej torbie',
      alt: '5 eksportów po 900.',
      rows: [{ name: 'próg 1000 naraz', desc: '900 to mniej niż 1000', tag: 'cisza', tone: 'no' }, { name: 'event_count', desc: 'liczy sztuki, nie rekordy', tag: '5', tone: 'host' }, { name: 'suma w godzinę', desc: '5 x 900', tag: '4500', tone: 'ok' }],
      note: 'Licz, ile wziął razem, a nie za jednym razem.' }] },
    { plik: 'sasiedzi', pytania: [22, 23, 24, 73], svg: ['przeplyw', {
      title: 'Jeden pożar, pięć telefonów',
      alt: 'Spraying na 14 kont.',
      steps: [{ code: '10. konto', lines: ['próg', 'alert'], tone: 'no' }, { code: '11., 12., 13.', lines: ['okno idzie', 'trzy alerty'], tone: 'host' }, { code: '14. konto', lines: ['piąty', 'alert'], tone: 'host' }, { code: 'jedna sprawa', lines: ['jeden adres,', '14 kont'], tone: 'ok' }],
      note: 'Łącz alerty po adresie.' }] },
    { plik: 'licznik', pytania: [25, 26, 27, 87, 88], svg: ['warstwy', {
      title: 'W połowie wyzerowano licznik',
      alt: '14 kont, próg 10.',
      rows: [{ name: 'kubełek do 10:50', desc: '7 kont', tag: 'cisza', tone: 'no' }, { name: 'kubełek od 10:50', desc: '7 kont', tag: 'cisza', tone: 'no' }, { name: 'okno przesuwne', desc: '14 kont', tag: 'alarm', tone: 'ok' }],
      note: 'Dodaj do testów atak na samej granicy.' }] },
    { plik: 'zegarek', pytania: [28, 29, 30, 69, 74, 97, 98], svg: ['przeplyw', {
      title: 'Zegarek na pełne pięć minut',
      alt: 'Sukces był przed błędami.',
      steps: [{ code: '11:36:40', lines: ['sukces', 'naprawdę'], tone: 'ok' }, { code: '11:37:40', lines: ['pierwszy', 'błąd'], tone: 'host' }, { code: 'kubełek', lines: ['błąd ma teraz', '11:35:00'], tone: 'no' }, { code: 'wynik', lines: ['„błąd był', 'wcześniej”'], tone: 'no' }],
      note: 'Porównuj prawdziwe godziny, a nie początki kubełków.' }] },
    { plik: 'tlumacz', pytania: [31, 32, 33], svg: ['warstwy', {
      title: '„Nie znam tego słowa”',
      alt: 'Reguły 05 i 08 w czterech językach.',
      rows: [{ name: 'KQL', desc: '05: nie, 08: nie', tag: 'napisz sam', tone: 'host' }, { name: 'ES|QL, Lucene', desc: '05: tak, 08: nie', tag: 'napisz 08', tone: 'host' }, { name: 'SPL', desc: '05: tak, 08: tak', tag: 'sprawdź sens', tone: 'net' }],
      note: 'Odmowa jest lepsza niż złe tłumaczenie.' }] },
    { plik: 'liczba', pytania: [34, 35, 36], svg: ['warstwy', {
      title: '„9” większe od „14200”',
      alt: 'Pole records.',
      rows: [{ name: 'tekst', desc: 'porównuje pierwszy znak: 9 i 1', tag: '9 > 14200', tone: 'no' }, { name: 'liczba', desc: 'porównuje wartość', tag: '14200 > 9', tone: 'ok' }],
      note: 'Sprawdź 900, 1000 i 14200.' }] },
    { plik: 'apteka', pytania: [37, 38, 39, 99, 100], svg: ['przeplyw', {
      title: 'Nie łykaj całej apteki',
      alt: 'Reguły z SigmaHQ.',
      steps: [{ code: 'tysiące', lines: ['całe', 'repozytorium'], tone: 'no' }, { code: 'dane', lines: ['co', 'zbierasz?'], tone: 'host' }, { code: '30 dni', lines: ['ile razy', 'zadzwoni?'], tone: 'host' }, { code: 'kilkanaście', lines: ['z testem', 'i opiekunem'], tone: 'ok' }],
      note: 'Własne wyjątki trzymaj osobno.' }] },
    { plik: 'kotlet', pytania: [40, 41, 42, 91], svg: ['warstwy', {
      title: 'Szukasz „kot”, trafiasz w „kotlet”',
      alt: 'Wzorzec sh.',
      rows: [{ name: 'contains: sh', desc: '/usr/bin/ssh, /usr/share', tag: 'trafia', tone: 'no' }, { name: 'endswith: /sh', desc: '/usr/bin/ssh', tag: 'nie trafia', tone: 'ok' }, { name: 'endswith: /sh', desc: '/bin/sh', tag: 'trafia', tone: 'ok' }],
      note: 'Ukośnik i koniec ścieżki załatwiają sprawę.' }] },
    { plik: 'zbieracz', pytania: [46, 47, 48, 68, 79], svg: ['warstwy', {
      title: 'Jedna zbiera, druga dzwoni',
      alt: 'Reguła bazowa i korelacja.',
      rows: [{ name: 'logowanie_blad', desc: 'każda pomyłka, po cichu', tag: 'zbiera', tone: 'net' }, { name: 'value_count', desc: '10 różnych kont w 10 minut', tag: 'dzwoni', tone: 'ok' }],
      note: 'Połączone są przez pole name.' }] },
    { plik: 'komu', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Coś się stało, nie wiem komu',
      alt: 'Co widać w alercie?',
      rows: [{ name: 'tylko adres i liczba', desc: 'trzeba szukać samemu', tag: 'stracony czas', tone: 'no' }, { name: 'kto, gdzie, odnośnik', desc: 'można od razu ocenić', tag: 'decyzja', tone: 'ok' }],
      note: 'Korelacja często gubi te pola. Dopisz je.' }] },
    { plik: 'pesel', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Dwie osoby z jednym numerem',
      alt: 'Skopiowany UUID.',
      rows: [{ name: 'reguła A', desc: 'to samo id, wdrożona pierwsza', tag: 'znikła', tone: 'no' }, { name: 'reguła B', desc: 'to samo id, wdrożona druga', tag: 'została', tone: 'host' }],
      note: 'CI ma odrzucić drugi taki sam numer.' }] },
    { plik: 'kartka', pytania: [55, 56, 57, 75], svg: ['warstwy', {
      title: 'Kartkę zdjęto, zamek działa',
      alt: 'Reguła deprecated.',
      rows: [{ name: 'repozytorium', desc: 'oznaczona jako wycofana', tag: 'nie ma', tone: 'host' }, { name: 'SIEM', desc: 'nikt jej nie usunął', tag: 'dalej dzwoni', tone: 'no' }, { name: 'po uzgodnieniu', desc: 'SIEM taki jak repozytorium', tag: 'nie ma', tone: 'ok' }],
      note: 'Wdrożenie ma też zabierać, a nie tylko dodawać.' }] },
    { plik: 'pomylka', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Każdy się czasem pomyli',
      alt: 'Sukces po błędach.',
      rows: [{ name: '1 błąd i sukces', desc: 'zwykła literówka', tag: 'cisza', tone: 'ok' }, { name: '3 błędy i sukces', desc: 'ktoś niewyspany', tag: 'cisza', tone: 'ok' }, { name: '5 błędów i sukces', desc: 'to już zgadywanie', tag: 'alarm', tone: 'no' }],
      note: 'Test na trzy literówki pilnuje, żeby tak zostało.' }] },
    { plik: 'spojniki', pytania: [62, 63, 64, 92], svg: ['warstwy', {
      title: 'Kiedy „i”, a kiedy „lub”?',
      alt: 'Budowa bloku.',
      rows: [{ name: 'pola w bloku', desc: 'muszą się zgadzać wszystkie', tag: 'AND', tone: 'net' }, { name: 'lista wartości', desc: 'wystarczy jedna', tag: 'OR', tone: 'ok' }, { name: 'lista z |all', desc: 'muszą być wszystkie', tag: 'AND', tone: 'net' }, { name: 'lista map', desc: 'wystarczy jedna mapa', tag: 'OR', tone: 'ok' }],
      note: 'Cztery przypadki, które najłatwiej pomylić.' }] },
    { plik: 'narzedzia', pytania: [76, 77, 78, 80, 82], svg: ['warstwy', {
      title: 'Kto na co patrzy?',
      alt: 'Trzy języki reguł.',
      rows: [{ name: 'Sigma', desc: 'logi', tag: 'dziennik', tone: 'net' }, { name: 'YARA', desc: 'pliki i pamięć', tag: 'przedmioty', tone: 'net' }, { name: 'Suricata', desc: 'ruch w sieci', tag: 'listy', tone: 'net' }],
      note: 'Każdą regułę sprawdź tam, gdzie ma działać.' }] },
  ],
  '04': [
    { plik: 'walizka', pytania: [1, 2, 3, 46, 47, 48, 63, 69, 94], svg: ['warstwy', {
      title: 'Czytasz walizkę z zewnątrz',
      alt: 'Reguła na spakowany JAR.',
      rows: [{ name: 'nazwa Sync.class', desc: 'naklejka na wierzchu', tag: 'widać', tone: 'host' }, { name: 'domena w klasie', desc: 'ubranie ściśnięte w środku', tag: 'nie widać', tone: 'no' }, { name: 'po rozpakowaniu', desc: 'walizka otwarta', tag: 'widać', tone: 'ok' }],
      note: 'Naklejkę złodziej zerwie w minutę. Otwieraj walizki.' }] },
    { plik: 'wsrodku', pytania: [4, 5, 6, 80], svg: ['przeplyw', {
      title: 'Walizka w walizce',
      alt: 'Fat JAR Spring Boot.',
      steps: [{ code: 'app.jar', lines: ['otwarta', 'sprawdzona'], tone: 'ok' }, { code: 'BOOT-INF/lib', lines: ['leży', 'kolejny JAR'], tone: 'host' }, { code: 'zly.jar', lines: ['nikt go', 'nie otworzył'], tone: 'no' }, { code: 'klasa', lines: ['tu jest', 'malware'], tone: 'no' }],
      note: 'Schodź głębiej, ale z limitem.' }] },
    { plik: 'janusz', pytania: [7, 8, 9, 64, 66, 67, 71], svg: ['warstwy', {
      title: 'Szukasz Jana, trafiasz na Janusza',
      alt: '1792 czyste JAR-y.',
      rows: [{ name: 'java/lang/Runtime', desc: 'łapie też RuntimeException', tag: '1160', tone: 'no' }, { name: 'to samo z fullword', desc: 'słowo ma się tu skończyć', tag: '365', tone: 'host' }, { name: 'proces, cron i powłoka', desc: 'trzy cechy naraz', tag: '0', tone: 'ok' }],
      note: 'Zobacz, co stoi zaraz za trafieniem.' }] },
    { plik: 'odcisk', pytania: [10, 11, 12, 97, 98], svg: ['warstwy', {
      title: 'Zmienił jedną literę',
      alt: 'Co przeżyje przeróbkę?',
      rows: [{ name: 'skrót', desc: 'odcisk palca: tylko ten plik', tag: 'przepada', tone: 'no' }, { name: 'domena, nazwa', desc: 'podmienione w minutę', tag: 'przepada', tone: 'no' }, { name: 'co plik robi', desc: 'proces, cron i powłoka', tag: 'zostaje', tone: 'ok' }],
      note: 'Skrót nadal się przyda, żeby znaleźć ten sam plik na innych hostach.' }] },
    { plik: 'schowki', pytania: [13, 14, 15, 16, 17, 18, 70, 89, 90], svg: ['warstwy', {
      title: 'Gdzie schował ścieżkę?',
      alt: '/etc/cron.d/ w czterech postaciach.',
      rows: [{ name: 'wprost', desc: 'zwykły tekst', tag: 'reguła cron', tone: 'ok' }, { name: 'Base64', desc: 'szyfr dla dzieci', tag: 'base64', tone: 'ok' }, { name: 'XOR', desc: 'każda litera zamieniona kluczem', tag: 'xor', tone: 'ok' }, { name: 'tablica bajtów', desc: 'po literce, całości nie ma', tag: 'nic nie trafia', tone: 'no' }],
      note: 'Tu pilnuj samej czynności: java pisze do crona.' }] },
    { plik: 'namiot', pytania: [19, 20, 21, 78, 95, 96], svg: ['przeplyw', {
      title: 'Z paczki wyskoczył cyrkowy namiot',
      alt: 'Bomba ZIP.',
      steps: [{ code: '40 KB', lines: ['mała', 'paczka'], tone: 'host' }, { code: 'rozpakuj', lines: ['dziesiątki', 'gigabajtów'], tone: 'no' }, { code: 'limit', lines: ['plik, suma,', 'głębokość, czas'], tone: 'ok' }, { code: 'stop', lines: ['odrzuć', 'plik'], tone: 'ok' }],
      note: 'Licz bajty sam. Rozmiar w nagłówku może kłamać.' }] },
    { plik: 'litera', pytania: [22, 23, 24, 85, 100], svg: ['warstwy', {
      title: 'Sprawdź każdą literę w bibliotece',
      alt: 'Wolny wzorzec.',
      rows: [{ name: '{ 00 }', desc: 'jeden bajt, jest wszędzie', tag: 'cała noc', tone: 'no' }, { name: '„cmd”', desc: 'trzy litery, trafią się przypadkiem', tag: 'pełno pomyłek', tone: 'no' }, { name: '/etc/cron.d/', desc: 'długi i rzadki', tag: 'szybko', tone: 'ok' }],
      note: 'Kompilator sam ostrzega. Popraw albo uzasadnij.' }] },
    { plik: 'hydraulik', pytania: [25, 26, 27, 86], svg: ['warstwy', {
      title: 'Hydraulik też nosi łom',
      alt: 'Legalny agent monitoringu.',
      rows: [{ name: 'wykreśl crona z reguły', desc: 'puści też złodzieja', tag: 'za szeroko', tone: 'no' }, { name: 'zwolnij ten skrót', desc: 'sprawdzony plik od dostawcy', tag: 'w sam raz', tone: 'ok' }],
      note: 'Sprawdź podpis. Nazwę każdy może sobie wpisać.' }] },
    { plik: 'dwoch', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Łom ma jeden, latarkę drugi',
      alt: 'Cechy w dwóch klasach.',
      rows: [{ name: 'klasa A', desc: 'uruchamia proces', tag: 'sama: nic', tone: 'host' }, { name: 'klasa B', desc: 'zna ścieżkę crona', tag: 'sama: nic', tone: 'host' }, { name: 'cały JAR', desc: 'złóż wyniki razem', tag: 'podejrzany', tone: 'ok' }],
      note: 'YARA ogląda każdy plik osobno.' }] },
    { plik: 'ciasno', pytania: [31, 32, 33, 72], svg: ['warstwy', {
      title: 'Każda walizka jest ciasna',
      alt: 'Entropia pliku.',
      rows: [{ name: 'cały JAR', desc: 'kompresja, więc zawsze wysoka', tag: 'nic nie mówi', tone: 'no' }, { name: 'wpis po rozpakowaniu', desc: 'dalej ciasny? to ciekawe', tag: 'jedna z cech', tone: 'ok' }],
      note: 'Sama ciasnota nie znaczy, że w środku jest broń.' }] },
    { plik: 'kuchnia', pytania: [34, 35, 36, 99], svg: ['warstwy', {
      title: 'Paczka z trucizną w kuchni',
      alt: 'Gdzie oglądać próbkę?',
      rows: [{ name: 'laptop', desc: 'widzi całą firmę', tag: 'nigdy', tone: 'no' }, { name: 'piaskownica', desc: 'bez wyjścia do firmy', tag: 'tu', tone: 'ok' }, { name: 'szafa na próbki', desc: 'lista osób z dostępem', tag: 'przechowuj', tone: 'ok' }],
      note: '„Ostrożnie” na zwykłym laptopie nie wystarczy.' }] },
    { plik: 'list', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'List z PIN-em u obcego',
      alt: 'Publiczny skaner plików.',
      rows: [{ name: 'cały plik', desc: 'razem z kluczami', tag: 'inni zobaczą', tone: 'no' }, { name: 'sam skrót', desc: 'niczego nie zdradza', tag: 'zacznij tu', tone: 'ok' }],
      note: 'Klucze już wysłane? Wymień je od razu.' }] },
    { plik: 'pudelko', pytania: [40, 41, 42, 62], svg: ['warstwy', {
      title: 'Na pudełku „cukierki”',
      alt: 'Pierwsze bajty pliku.',
      rows: [{ name: '50 4B 03 04', desc: 'ZIP, czyli też JAR', tag: 'archiwum', tone: 'net' }, { name: 'CA FE BA BE', desc: 'skompilowana klasa', tag: '.class', tone: 'net' }, { name: 'końcówka .png', desc: 'wpisał ją nadawca', tag: 'nie wierz', tone: 'no' }],
      note: 'Skaner patrzy do środka, a nie na etykietę.' }] },
    { plik: 'osiedle', pytania: [43, 44, 45, 68, 81, 82], svg: ['warstwy', {
      title: 'Nowy pies od razu na osiedle',
      alt: 'Reguła z internetu.',
      rows: [{ name: 'bez próby', desc: '300 serwerów pierwszej nocy', tag: 'chaos', tone: 'no' }, { name: 'czyste pliki w CI', desc: 'ma być zero trafień', tag: 'spokój', tone: 'ok' }],
      note: 'Czyste pliki weź własne: aplikacje i obrazy.' }] },
    { plik: 'skladnik', pytania: [49, 50, 51, 61, 73, 74], svg: ['warstwy', {
      title: 'Składnik bez przepisu',
      alt: 'error[E022].',
      rows: [{ name: 'strings', desc: '$a i $b', tag: 'dwa składniki', tone: 'host' }, { name: 'condition: $a', desc: '$b nikt nie użył', tag: 'błąd', tone: 'no' }, { name: 'dopisz albo skreśl', desc: 'sprawdzi to CI', tag: 'działa', tone: 'ok' }],
      note: 'YARA pyta, czy o czymś nie zapomniałeś.' }] },
    { plik: 'koperta', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'List w zaklejonej kopercie',
      alt: 'Klasa zaszyfrowana na dysku.',
      steps: [{ code: 'dysk', lines: ['szyfr,', 'nic nie widać'], tone: 'no' }, { code: 'ładowanie', lines: ['odszyfruj', 'i załaduj'], tone: 'host' }, { code: 'pamięć', lines: ['klasa', 'bez koperty'], tone: 'ok' }, { code: 'dowód', lines: ['zapisz', 'i policz skrót'], tone: 'ok' }],
      note: 'Po restarcie nic nie zostanie, więc nie wyłączaj.' }] },
    { plik: 'noz', pytania: [55, 56, 57, 76, 79], svg: ['warstwy', {
      title: 'Nóż w szufladzie to nie napad',
      alt: 'Co mówi trafienie?',
      rows: [{ name: 'YARA', desc: 'taki plik tu leży', tag: 'znaleziono', tone: 'host' }, { name: 'historia procesów', desc: 'czy ktoś go użył', tag: 'uruchomiono?', tone: 'no' }, { name: 'brak trafienia', desc: 'nic z listy nie pasuje', tag: 'nie „czysty”', tone: 'host' }],
      note: 'W raporcie pisz to osobno.' }] },
    { plik: 'bomba', pytania: [58, 59, 60, 77, 83, 84, 92], svg: ['warstwy', {
      title: 'Sprawdzał bombę, odpalając ją',
      alt: 'Jak zajrzeć do klasy?',
      rows: [{ name: 'Class.forName', desc: 'rusza blok static', tag: 'wybuch', tone: 'no' }, { name: 'javap -v', desc: 'czyta jak książkę', tag: 'bezpiecznie', tone: 'ok' }, { name: 'skaner bajtów', desc: 'osobny proces', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Piaskownica w tej samej JVM to za słaba ściana.' }] },
    { plik: 'procent', pytania: [87, 88], svg: ['warstwy', {
      title: 'Mały procent z dużej liczby',
      alt: '2 000 000 plików, 0,1% pomyłek.',
      rows: [{ name: 'słuszne', desc: 'złośliwe pliki', tag: '10', tone: 'ok' }, { name: 'pomyłki', desc: '2 000 000 x 0,001', tag: '2000', tone: 'no' }, { name: 'celność', desc: '10 z 2010', tag: '0,5%', tone: 'host' }],
      note: '200 pomyłek na jedno słuszne trafienie.' }] },
    { plik: 'wynik', pytania: [91, 93], svg: ['warstwy', {
      title: 'Kiedy wpuścić plik?',
      alt: 'Przesłane pliki.',
      rows: [{ name: 'czysty', desc: 'ta wersja reguł', tag: 'wpuść', tone: 'ok' }, { name: 'za długo albo błąd', desc: 'nie wiesz, co to', tag: 'odrzuć', tone: 'no' }, { name: 'zmiana reguł', desc: 'stary wynik nieważny', tag: 'skanuj znów', tone: 'host' }],
      note: '„Nie zdążyłem” nie znaczy „czysty”.' }] },
  ],
  '05': [
    { plik: 'bomba', pytania: [1, 2, 3], svg: ['warstwy', {
      title: '„Bomba” w recenzji filmu',
      alt: 'python-requests w ruchu.',
      rows: [{ name: 'szukaj wszędzie', desc: 'post na forum o bibliotece', tag: 'alarm', tone: 'no' }, { name: 'http.user_agent', desc: 'tylko pole nadawcy', tag: 'cisza', tone: 'ok' }],
      note: 'Bufor mówi, w której rubryce patrzeć.' }] },
    { plik: 'zdjecie', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Zdjęcie jednego złodzieja',
      alt: 'Kto wychodzi z serwera?',
      rows: [{ name: 'lista złych', desc: 'python-requests tak, curl nie', tag: 'przeszedł', tone: 'no' }, { name: 'lista swoich', desc: 'swój jest tylko klient Javy', tag: 'curl zgłoszony', tone: 'ok' }],
      note: 'Lista złych nigdy nie jest pełna.' }] },
    { plik: 'kotlet', pytania: [7, 8, 9, 73, 89, 90], svg: ['warstwy', {
      title: 'Kot i kotlet',
      alt: 'Reguła na zly.example.',
      rows: [{ name: 'zly.example', desc: 'kropka z przodu, koniec z tyłu', tag: 'pasuje', tone: 'ok' }, { name: 'a.zly.example', desc: 'dziecko tej domeny', tag: 'pasuje', tone: 'ok' }, { name: 'niezly.example', desc: 'przed „zly” nie ma kropki', tag: 'nie pasuje', tone: 'host' }, { name: 'zly.example.com', desc: 'to nie jest koniec nazwy', tag: 'nie pasuje', tone: 'host' }],
      note: 'dotprefix pilnuje początku, a endswith końca.' }] },
    { plik: 'tabliczka', pytania: [10, 11, 12, 70, 97, 98], svg: ['warstwy', {
      title: 'Tabliczka na drzwiach',
      alt: 'SSH na dwóch portach.',
      rows: [{ name: 'po numerze portu', desc: '443 wygląda jak HTTPS', tag: 'przeszło', tone: 'no' }, { name: 'po protokole', desc: 'ssh to ssh na każdym porcie', tag: 'alarm', tone: 'ok' }],
      note: 'Potem sprawdź, jaki program je otworzył. Może to Git.' }] },
    { plik: 'tegopana', pytania: [13, 14, 15, 71, 81], svg: ['przeplyw', {
      title: '„Tego pana już zgłaszałem”',
      alt: 'Jeden alert na 600 sekund.',
      steps: [{ code: 'SSH na 443', lines: ['ten sam', 'adres'], tone: 'host' }, { code: 'alert', lines: ['cisza na', '600 s'], tone: 'ok' }, { code: 'SSH na 4444', lines: ['100 sekund', 'później'], tone: 'no' }, { code: 'reguła', lines: ['ten adres', 'już był'], tone: 'no' }],
      note: 'W dzienniku połączeń drugi tunel nadal widać.' }] },
    { plik: 'klasa', pytania: [16, 17, 18, 66, 67], svg: ['przeplyw', {
      title: 'Zadzwonił czy wszedł?',
      alt: 'Pobranie pliku .class.',
      steps: [{ code: 'pytanie', lines: ['daj', 'Applet.class'], tone: 'host' }, { code: 'karteczka', lines: ['flowbits', 'bez alertu'], tone: 'net' }, { code: '404', lines: ['nic nie', 'dostał: cisza'], tone: 'ok' }, { code: 'CA FE BA BE', lines: ['dostał', 'klasę: alarm'], tone: 'no' }],
      note: 'Samo pytanie mówi tylko, czego ktoś chciał.' }] },
    { plik: 'mleko', pytania: [19, 20, 21, 83], svg: ['warstwy', {
      title: 'Mleczarz też przychodzi co dzień',
      alt: 'Połączenia co minutę.',
      rows: [{ name: 'monitoring', desc: 'GET do znanego adresu', tag: 'swój', tone: 'ok' }, { name: 'beacon', desc: 'mały POST do obcego adresu', tag: 'atak', tone: 'no' }],
      note: 'Reguła tylko liczy. Równości odstępów nie mierzy.' }] },
    { plik: 'progi', pytania: [22, 23, 24, 72, 76, 77, 91], svg: ['warstwy', {
      title: 'Trzy sposoby na dziesięć listów',
      alt: '30 trafień w jednym oknie, N = 10.',
      rows: [{ name: 'limit', desc: 'pierwsze 10, potem cisza', tag: '10 alertów', tone: 'host' }, { name: 'threshold', desc: 'co dziesiąty', tag: '3 alerty', tone: 'net' }, { name: 'both', desc: 'po dziesięciu, tylko raz', tag: '1 alert', tone: 'ok' }],
      note: 'both to czekanie na N i jeden telefon na okno.' }] },
    { plik: 'nazwisko', pytania: [25, 26, 27, 68, 69], svg: ['warstwy', {
      title: 'Długie nazwisko to nie przestępstwo',
      alt: 'Szukanie DGA.',
      rows: [{ name: 'po wyglądzie nazwy', desc: 'googletagmanager.com', tag: '15 pomyłek', tone: 'no' }, { name: 'seria NXDOMAIN', desc: 'ciągle „nie ma takiej nazwy”', tag: '0 pomyłek', tone: 'ok' }],
      note: 'Wylosowane nazwy zwykle nie istnieją.' }] },
    { plik: 'kapie', pytania: [28, 29, 30, 85, 86], svg: ['warstwy', {
      title: 'Kapie za wolno na to wiadro',
      alt: 'Próg 10 w oknie.',
      rows: [{ name: 'DGA co 2 minuty', desc: 'w 60 s jest najwyżej 1', tag: 'cisza', tone: 'no' }, { name: 'beacon co 120 s', desc: 'w 900 s zmieści się najwyżej 8', tag: 'cisza', tone: 'no' }, { name: 'SIEM, cała doba', desc: '720 prób co 2 minuty', tag: 'widać', tone: 'ok' }],
      note: 'Dziesięć żądań ma dziewięć przerw: 9 x 120 = 1080 s.' }] },
    { plik: 'budynek', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Strażnik nie zna Waszego budynku',
      alt: 'HOME_NET.',
      rows: [{ name: 'bez 10.20.0.0/16', desc: 'serwery są dla niego obce', tag: 'milczy', tone: 'no' }, { name: 'z 10.20.0.0/16', desc: 'wie, co jest w środku', tag: 'pilnuje', tone: 'ok' }],
      note: 'Zrób próbny atak w każdej podsieci.' }] },
    { plik: 'koperta', pytania: [34, 35, 36, 64, 80, 88], svg: ['warstwy', {
      title: 'List w zaklejonej kopercie',
      alt: 'Co widać w HTTPS?',
      rows: [{ name: 'adres strony, treść', desc: 'w środku koperty', tag: 'nie widać', tone: 'no' }, { name: 'nazwa serwera (SNI)', desc: 'zwykle na kopercie', tag: 'często widać', tone: 'host' }, { name: 'kiedy i ile', desc: 'waga i data', tag: 'widać', tone: 'ok' }],
      note: 'O treść zapytaj logi aplikacji.' }] },
    { plik: 'literowka', pytania: [37, 38, 39, 74, 75], svg: ['przeplyw', {
      title: 'http.useragent bez podkreślnika',
      alt: 'Droga reguły.',
      steps: [{ code: 'PR', lines: ['nowa', 'reguła'], tone: 'host' }, { code: 'suricata -T', lines: ['nie zna', 'tego słowa'], tone: 'no' }, { code: 'CI', lines: ['nie puszcza', 'dalej'], tone: 'ok' }, { code: 'czujnik', lines: ['działa', 'po staremu'], tone: 'ok' }],
      note: '-T sprawdza reguły, a -r czyta nagranie.' }] },
    { plik: 'przedarta', pytania: [40, 41, 42, 78], svg: ['przeplyw', {
      title: 'Kartka przedarta na pół',
      alt: 'Nagłówek w dwóch pakietach.',
      steps: [{ code: 'pakiet 1', lines: ['początek:', 'python-'], tone: 'no' }, { code: 'pakiet 2', lines: ['reszta:', 'requests'], tone: 'no' }, { code: 'Suricata', lines: ['skleja', 'strumień'], tone: 'ok' }, { code: 'bufor', lines: ['całe', 'słowo'], tone: 'ok' }],
      note: 'Najpierw skleja, dopiero potem czyta.' }] },
    { plik: 'rozmowa', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Słyszysz jedną stronę rozmowy',
      alt: 'Ruch asymetryczny.',
      rows: [{ name: 'SYN', desc: '„halo?”', tag: 'słychać', tone: 'ok' }, { name: 'SYN-ACK', desc: 'odpowiedź idzie inną drogą', tag: 'nie słychać', tone: 'no' }, { name: 'established', desc: 'czy ktoś odebrał?', tag: 'nie zadziała', tone: 'no' }],
      note: 'Popraw podsłuch, a nie reguły.' }] },
    { plik: 'numery', pytania: [46, 47, 48, 49, 50, 51, 61, 62, 79], svg: ['warstwy', {
      title: 'Numer i wydanie',
      alt: 'sid i rev.',
      rows: [{ name: 'zmiana treści, rev 1', desc: 'dwie wersje nie do rozróżnienia', tag: 'bałagan', tone: 'no' }, { name: 'ten sam sid', desc: 'dwie reguły, zostaje jedna', tag: 'znika', tone: 'no' }, { name: 'sid od miliona, rev +1', desc: 'CI sprawdza powtórki', tag: 'porządek', tone: 'ok' }],
      note: 'sid mówi która reguła, a rev która jej wersja.' }] },
    { plik: 'kajdanki', pytania: [52, 53, 54], svg: ['przeplyw', {
      title: 'Nowy ochroniarz bez kajdanek',
      alt: 'Od alertu do blokady.',
      steps: [{ code: 'alert', lines: ['tylko', 'patrzy'], tone: 'ok' }, { code: 'przegląd', lines: ['kogo by', 'zatrzymał?'], tone: 'host' }, { code: 'powrót', lines: ['plan', 'gotowy'], tone: 'ok' }, { code: 'drop', lines: ['teraz może', 'blokować'], tone: 'no' }],
      note: 'Od razu z drop zatrzymał płatności klientów.' }] },
    { plik: 'buty', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Dwie osoby w takich samych butach',
      alt: 'Odcisk JA4.',
      rows: [{ name: 'firmowe narzędzie', desc: 'ta sama biblioteka TLS', tag: 'ten sam odcisk', tone: 'ok' }, { name: 'złośliwy program', desc: 'ta sama biblioteka TLS', tag: 'ten sam odcisk', tone: 'no' }],
      note: 'Dodaj cel i proces. Sam odcisk nie rozstrzygnie.' }] },
    { plik: 'celnik', pytania: [58, 59, 60, 95, 96], svg: ['warstwy', {
      title: 'Celnik z 60 000 pytań',
      alt: 'Za dużo reguł.',
      rows: [{ name: 'wszystkie reguły', desc: 'kolejka ucieka bokiem', tag: 'gubi pakiety', tone: 'no' }, { name: 'tylko Wasze systemy', desc: 'zdąży sprawdzić każdego', tag: 'strata bliska 0', tone: 'ok' }],
      note: 'Zgubiony pakiet to atak, którego nikt nie zobaczy.' }] },
    { plik: 'dwarazy', pytania: [92, 94, 99, 100], svg: ['warstwy', {
      title: 'Nagranie kontra życie',
      alt: 'Test na pcap.',
      rows: [{ name: 'ten sam pcap', desc: 'dwa silniki, te same trafienia?', tag: 'porównanie', tone: 'ok' }, { name: 'zero pomyłek w teście', desc: 'ruch był wymyślony', tag: 'to nie zero', tone: 'host' }],
      note: 'Prawdziwy ruch jest dziwniejszy, niż wymyślisz.' }] },
  ],
  '06': [
    { plik: 'pizza', pytania: [1, 2, 3, 65, 73, 81], svg: ['warstwy', {
      title: 'Za każdym razem nowa pizza',
      alt: 'To samo wdrożenie dwa razy.',
      rows: [{ name: 'POST bez numeru', desc: 'za drugim razem 6 reguł', tag: 'kopie', tone: 'no' }, { name: 'PUT ze stałym id', desc: 'za drugim razem 3 bez zmian', tag: 'spokój', tone: 'ok' }],
      note: 'Powtórzenie ma niczego nie zmieniać.' }] },
    { plik: 'sloik', pytania: [4, 5, 6, 64, 69], svg: ['warstwy', {
      title: 'Etykieta ta sama, w słoiku co innego',
      alt: 'Skąd wziąć skrót?',
      rows: [{ name: 'pole skrot w SIEM', desc: 'zapisane przy wdrożeniu', tag: 'kłamie', tone: 'no' }, { name: 'policzony teraz', desc: 'z treści i z „włączona”', tag: 'widać zmianę', tone: 'ok' }],
      note: 'Wyłącz regułę ręcznie i sprawdź, czy plan to pokaże.' }] },
    { plik: 'zeszyt', pytania: [7, 8, 9, 67, 68, 76, 87], svg: ['przeplyw', {
      title: 'Dwie osoby, jeden zeszyt',
      alt: 'Zapis z warunkiem.',
      steps: [{ code: 'plan', lines: ['czyta', 'wersję 7'], tone: 'ok' }, { code: 'analityk', lines: ['zapisuje', 'wersję 8'], tone: 'host' }, { code: 'potok', lines: ['„tylko gdy', 'nadal 7”'], tone: 'net' }, { code: '409', lines: ['czytaj', 'od nowa'], tone: 'ok' }],
      note: 'Nie zapisuj na siłę, bo skasujesz cudzą pracę.' }] },
    { plik: 'sito', pytania: [10, 11, 12, 61, 62, 83, 84], svg: ['przeplyw', {
      title: 'Coraz droższe sita',
      alt: 'Osiem zmian w labie.',
      steps: [{ code: 'lint', lines: ['sekundy', 'zatrzymał 4'], tone: 'ok' }, { code: 'test', lines: ['w prawdziwym', 'silniku: 3'], tone: 'ok' }, { code: 'przegląd', lines: ['czy to', 'ma sens?'], tone: 'host' }, { code: 'wdrożenie', lines: ['przeszła', '1 zmiana'], tone: 'net' }],
      note: 'Literówki łapie maszyna, a sens ocenia człowiek.' }] },
    { plik: 'cyfra', pytania: [13, 14, 15, 71, 80], svg: ['warstwy', {
      title: 'Zmieniono jedną cyfrę',
      alt: 'Próg z 1000 na 2000.',
      rows: [{ name: 'eksport 14 200', desc: 'stary próg: alarm', tag: 'nowy: alarm', tone: 'host' }, { name: 'eksport 1000', desc: 'stary próg: alarm', tag: 'nowy: cisza', tone: 'no' }],
      note: 'Testuj na samym progu, a nie daleko za nim.' }] },
    { plik: 'zatyczka', pytania: [16, 17, 18, 72, 95, 96], svg: ['warstwy', {
      title: 'Zdjęto zatyczkę',
      alt: 'Próba na historii.',
      rows: [{ name: '60 trafień', desc: 'limit to 5 na regułę', tag: 'nie wchodzi', tone: 'no' }, { name: 'średnio 1,5 dziennie', desc: 'a może 40 jednego dnia?', tag: 'sprawdź szczyt', tone: 'host' }],
      note: 'Średnia potrafi schować jeden okropny dzień.' }] },
    { plik: 'dym', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Zaklejony czujnik dymu',
      alt: 'Wyjątek w regule 01.',
      rows: [{ name: './gradlew test', desc: 'uczciwa kompilacja', tag: 'ma milczeć', tone: 'ok' }, { name: './gradlew test; id', desc: 'doklejone polecenie', tag: 'ma dzwonić', tone: 'no' }],
      note: 'Obie próby muszą przejść naraz.' }] },
    { plik: 'lodowka', pytania: [22, 23, 24, 79, 85, 86], svg: ['przeplyw', {
      title: 'Pusta lista, pusta lodówka',
      alt: 'Plan wyłącza za dużo.',
      steps: [{ code: 'checkout', lines: ['nie', 'powiódł się'], tone: 'no' }, { code: 'katalog', lines: ['zero', 'reguł'], tone: 'no' }, { code: 'plan', lines: ['wyłącz', '200'], tone: 'no' }, { code: 'limit 10%', lines: ['stop,', 'pytaj ludzi'], tone: 'ok' }],
      note: 'Zgoda ma być jednorazowa i z listą reguł.' }] },
    { plik: 'przesylka', pytania: [25, 26, 27, 66, 77, 91], svg: ['warstwy', {
      title: 'Numer przesyłki',
      alt: 'Drugie uruchomienie.',
      rows: [{ name: 'numer losowy', desc: 'listonosz nie pamięta', tag: '7 kopii', tone: 'no' }, { name: 'reguła + zdarzenie', desc: 'ten sam numer, już był', tag: '0 nowych', tone: 'ok' }],
      note: 'To samo zdarzenie zawsze dostaje ten sam numer.' }] },
    { plik: 'jan', pytania: [28, 29, 30], svg: ['warstwy', {
      title: '„Jan” i „jan”',
      alt: 'Ta sama reguła, dwa silniki.',
      rows: [{ name: 'silnik z testu', desc: 'to samo słowo', tag: 'trafia', tone: 'ok' }, { name: 'SIEM', desc: 'dwa różne słowa', tag: 'milczy', tone: 'no' }],
      note: 'Testuj tam, gdzie reguła będzie działać.' }] },
    { plik: 'klucze', pytania: [31, 32, 33, 74], svg: ['warstwy', {
      title: 'Klucze na stole przy gościach',
      alt: 'Kto widzi klucz do SIEM?',
      rows: [{ name: 'PR z forka', desc: 'może go napisać każdy', tag: 'bez klucza', tone: 'no' }, { name: 'gałąź główna', desc: 'po akceptacji', tag: 'z kluczem', tone: 'ok' }],
      note: 'Klucz, który wyciekł, wymień od razu.' }] },
    { plik: 'rocznik', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Który to rocznik?',
      alt: 'Co zapisać w alercie.',
      rows: [{ name: 'sama nazwa', desc: 'wersji było kilka', tag: 'nie wiadomo', tone: 'no' }, { name: 'id i wersja', desc: 'wiadomo, co działało', tag: 'jasne', tone: 'ok' }],
      note: 'Dzisiejsza treść reguły może być już inna.' }] },
    { plik: 'kartka', pytania: [37, 38, 39, 70], svg: ['warstwy', {
      title: 'Wyrwana kartka',
      alt: 'Wycofanie reguły.',
      rows: [{ name: 'usuń', desc: 'stare alerty prowadzą donikąd', tag: 'dziura', tone: 'no' }, { name: 'wyłącz i opisz', desc: 'jest do czego wrócić', tag: 'porządek', tone: 'ok' }],
      note: 'Za rok ktoś zapyta, dlaczego jej nie ma.' }] },
    { plik: 'egzamin', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Nikt nie oblał, bo nikt nie przyszedł',
      alt: 'Zielony potok.',
      rows: [{ name: '0 testów, 0 błędów', desc: 'zmieniono nazwę katalogu', tag: 'to błąd', tone: 'no' }, { name: '40 testów, 0 błędów', desc: 'ktoś naprawdę sprawdził', tag: 'zielone', tone: 'ok' }],
      note: 'Nagły spadek liczby testów też zatrzymaj.' }] },
    { plik: 'listy', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Prawdziwi klienci w ćwiczeniach',
      alt: 'Co zrobić z danymi w Gicie?',
      steps: [{ code: 'zakres', lines: ['co i', 'od kiedy?'], tone: 'host' }, { code: 'usuń', lines: ['także', 'z historii'], tone: 'no' }, { code: 'oceń', lines: ['czy to', 'naruszenie?'], tone: 'host' }, { code: 'wymyśl', lines: ['sztuczne', 'dane'], tone: 'ok' }],
      note: 'Usunięty plik nadal leży w historii.' }] },
    { plik: 'malarze', pytania: [46, 47, 48, 75], svg: ['przeplyw', {
      title: 'Dwóch malarzy, jedna ściana',
      alt: 'Jedno wdrożenie naraz.',
      steps: [{ code: 'PR 1', lines: ['maluje', 'na biało'], tone: 'ok' }, { code: 'PR 2', lines: ['czeka', 'w kolejce'], tone: 'host' }, { code: 'PR 2', lines: ['teraz', 'jego kolej'], tone: 'ok' }, { code: 'plan', lines: ['zero', 'zmian'], tone: 'ok' }],
      note: 'Bez kolejki wychodzą paski.' }] },
    { plik: 'listonosz', pytania: [49, 50, 51, 93, 94], svg: ['warstwy', {
      title: 'Listonosz z kluczami do domu',
      alt: 'Co może klucz potoku?',
      rows: [{ name: 'reguły u siebie', desc: 'po to jest', tag: 'tak', tone: 'ok' }, { name: 'kasowanie logów', desc: 'spróbuj, ma być odmowa', tag: 'nie', tone: 'no' }, { name: 'konta i klaster', desc: 'do niczego niepotrzebne', tag: 'nie', tone: 'no' }],
      note: 'Kto przejmie potok, wyłączy Wam alarmy.' }] },
    { plik: 'tlumacz', pytania: [52, 53, 54, 97], svg: ['warstwy', {
      title: 'Nowy tłumacz tłumaczy inaczej',
      alt: 'Aktualizacja konwertera.',
      rows: [{ name: 'YAML', desc: 'nikt go nie ruszał', tag: 'bez zmian', tone: 'ok' }, { name: 'zapytanie w SIEM', desc: 'inne niż wczoraj', tag: 'zmienione', tone: 'no' }],
      note: 'Przypnij wersję i pokazuj różnicę zapytań.' }] },
    { plik: 'zegarek', pytania: [55, 56, 57, 99, 100], svg: ['warstwy', {
      title: 'Cofnąłeś wszystko, nie jedną rzecz',
      alt: 'Powrót do v1.',
      rows: [{ name: 'zepsuta reguła', desc: 'po to wracasz', tag: 'naprawiona', tone: 'ok' }, { name: 'podatny wyjątek', desc: 'był w v1', tag: 'wrócił', tone: 'no' }],
      note: 'Najpierw plan. Czasem wystarczy cofnąć jedną regułę.' }] },
    { plik: 'noc', pytania: [89, 90, 92], svg: ['przeplyw', {
      title: 'Zmiana o trzeciej w nocy',
      alt: 'Pilna ścieżka.',
      steps: [{ code: 'zmiana', lines: ['z numerem', 'incydentu'], tone: 'host' }, { code: 'termin', lines: ['sama', 'wygasa'], tone: 'ok' }, { code: 'rano', lines: ['do Gita', 'albo cofnij'], tone: 'ok' }, { code: 'próba', lines: ['dzwoni', 'telefon?'], tone: 'ok' }],
      note: 'Dopisek ołówkiem ktoś kiedyś nadpisze.' }] },
  ],
  '07': [
    { plik: 'pamiec', pytania: [1, 2, 3, 61, 62, 63, 82], svg: ['warstwy', {
      title: 'Nauczył się zadań na pamięć',
      alt: 'Ten sam zestaw reguł.',
      rows: [{ name: 'znane nagrania', desc: 'oglądał je przy pisaniu', tag: '12 z 12', tone: 'host' }, { name: 'nowe nagrania', desc: 'widzi je pierwszy raz', tag: '3 z 6', tone: 'no' }],
      note: 'Podawaj oba wyniki. Drugi mówi więcej.' }] },
    { plik: 'pies', pytania: [4, 5, 6, 80], svg: ['warstwy', {
      title: 'Pies to nie tylko mały i brązowy',
      alt: 'Trzy nagrania mshta.',
      rows: [{ name: 'VBScript', desc: 'reguła na vbscript: łapie', tag: 'wykryty', tone: 'ok' }, { name: 'JavaScript i SCT', desc: 'nie ma tego słowa', tag: 'pominięty', tone: 'no' }, { name: 'plik HTA', desc: 'nie ma tego słowa', tag: 'pominięty', tone: 'no' }],
      note: 'Wspólne dla wszystkich: mshta uruchomiło inny program.' }] },
    { plik: 'nazwisko', pytania: [7, 8, 9, 72], svg: ['warstwy', {
      title: 'Nie przedstawił się',
      alt: 'Mimikatz przez PowerShell.',
      rows: [{ name: 'słowo mimikatz', desc: 'w poleceniu go nie ma', tag: 'cisza', tone: 'no' }, { name: 'odczyt LSASS', desc: 'ktoś zagląda do sejfu', tag: 'alarm', tone: 'ok' }],
      note: 'Patrz, co robi, a nie jak się nazywa.' }] },
    { plik: 'sejf', pytania: [10, 11, 12, 69, 70, 83, 84], svg: ['warstwy', {
      title: 'Zapytał czy zajrzał?',
      alt: 'GrantedAccess do LSASS.',
      rows: [{ name: '0x1000', desc: 'podstawowe informacje', tag: 'nie czyta', tone: 'ok' }, { name: '0x1400', desc: '0x1000 i 0x0400', tag: 'nie czyta', tone: 'ok' }, { name: '0x1410', desc: 'jest bit 0x10', tag: 'czyta pamięć', tone: 'no' }, { name: '0x1fffff', desc: 'pełny dostęp', tag: 'czyta pamięć', tone: 'no' }],
      note: 'Z 63 podejść do sejfu tylko 4 miały ten bit.' }] },
    { plik: 'kabel', pytania: [13, 14, 15, 75, 81, 97], svg: ['przeplyw', {
      title: 'Gdzie urwał się kabel?',
      alt: 'Od ataku do reakcji.',
      steps: [{ code: 'agent', lines: ['zapisał?', 'napraw dane'], tone: 'net' }, { code: 'SIEM', lines: ['dotarło?', 'napraw drogę'], tone: 'net' }, { code: 'reguła', lines: ['zadzwoniła?', 'popraw ją'], tone: 'host' }, { code: 'człowiek', lines: ['odebrał?', 'popraw proces'], tone: 'ok' }],
      note: 'Nagranie omija dwa pierwsze kroki.' }] },
    { plik: 'zamek', pytania: [16, 17, 18, 79], svg: ['warstwy', {
      title: 'Zamek zadziałał, a alarm?',
      alt: 'Antywirus usunął plik.',
      rows: [{ name: 'zamek', desc: 'złodziej nie wszedł', tag: 'działa', tone: 'ok' }, { name: 'alarm', desc: 'nie miał okazji zadzwonić', tag: 'nie wiadomo', tone: 'host' }],
      note: 'Zapisz „zatrzymane” i sprawdź alarm osobno.' }] },
    { plik: 'okno', pytania: [19, 20, 21, 73, 74], svg: ['przeplyw', {
      title: 'Zostawione otwarte okno',
      alt: 'Test zapory, port 450.',
      steps: [{ code: 'przeczytaj', lines: ['co zrobi', 'i jak cofnąć'], tone: 'ok' }, { code: 'migawka', lines: ['stan', 'sprzed testu'], tone: 'ok' }, { code: 'test', lines: ['otwiera', 'port 450'], tone: 'no' }, { code: 'sprzątanie', lines: ['cofnij', 'i sprawdź'], tone: 'ok' }],
      note: '„Zamkniemy przy okazji” zwykle znaczy nigdy.' }] },
    { plik: 'salon', pytania: [22, 23, 24, 89, 90], svg: ['warstwy', {
      title: 'Gaszenie pożaru w salonie',
      alt: 'Gdzie uruchamiać testy?',
      rows: [{ name: 'laptop firmowy', desc: 'wyłączył sobie dziennik', tag: 'nigdy', tone: 'no' }, { name: 'maszyna do ćwiczeń', desc: 'migawka, tylko droga do logów', tag: 'tu', tone: 'ok' }],
      note: 'Zgodę daje właściciel maszyny, a nie tester.' }] },
    { plik: 'straz', pytania: [25, 26, 27, 93], svg: ['warstwy', {
      title: 'Próbny alarm bez uprzedzenia',
      alt: 'Dyżur i test.',
      rows: [{ name: 'nikt nie wie', desc: 'straż jedzie na sygnale', tag: 'stracony dzień', tone: 'no' }, { name: 'godzina i numer testu', desc: 'ktoś powie „to nasze”', tag: 'dwie minuty', tone: 'ok' }],
      note: 'Numer nadaje środowisko, a nie klient.' }] },
    { plik: 'kukla', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Poznaje kukłę, nie człowieka',
      alt: 'Reguła na „atomic testing”.',
      rows: [{ name: 'nazwa z testu', desc: '„atomic testing”', tag: 'alarm', tone: 'host' }, { name: 'inna nazwa', desc: 'to samo działanie', tag: 'cisza', tone: 'no' }, { name: 'sam dodany wpis', desc: 'dowolna nazwa', tag: 'alarm', tone: 'ok' }],
      note: 'Złodziej nie podpisze się „to jest test”.' }] },
    { plik: 'dwiekamery', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Zobaczyła go inna kamera',
      alt: 'PowerDump czyta SAM.',
      rows: [{ name: 'reguła SAM', desc: 'przy tym sejfie', tag: 'śpi', tone: 'no' }, { name: 'reguła LSASS', desc: 'na korytarzu', tag: 'widzi', tone: 'ok' }],
      note: 'W raporcie napisz jedno i drugie.' }] },
    { plik: 'omowiony', pytania: [34, 35, 36, 78], svg: ['przeplyw', {
      title: 'Omówiony sprawdzian to ćwiczenie',
      alt: 'Życie zestawu ślepego.',
      steps: [{ code: 'nowy', lines: ['nikt go', 'nie widział'], tone: 'ok' }, { code: 'wynik', lines: ['pierwszy', '3 z 6'], tone: 'host' }, { code: 'poprawka', lines: ['reguły już', 'go znają'], tone: 'no' }, { code: 'regresja', lines: ['pilnuje', 'starych'], tone: 'net' }],
      note: 'Na następną ocenę weź nowe nagrania.' }] },
    { plik: 'klucz', pytania: [37, 38, 39, 99], svg: ['warstwy', {
      title: 'Jeden klucz to nie cały zamek',
      alt: 'Raport z testów.',
      rows: [{ name: '„technika pokryta”', desc: 'sprawdzono jeden sposób', tag: 'obiecuje za dużo', tone: 'no' }, { name: 'lista prób', desc: 'co, jak i z jakim wynikiem', tag: 'uczciwie', tone: 'ok' }],
      note: 'Licz wykryte próby, a nie liczbę zdarzeń.' }] },
    { plik: 'skrzynka', pytania: [40, 41, 42, 94], svg: ['przeplyw', {
      title: 'Do skrzynki raz na godzinę',
      alt: 'Alert po 47 minutach.',
      steps: [{ code: 'atak', lines: ['godzina', '12:13'], tone: 'no' }, { code: 'zapis', lines: ['po kilku', 'sekundach'], tone: 'ok' }, { code: 'reguła', lines: ['rusza dopiero', 'o 13:00'], tone: 'host' }, { code: 'alert', lines: ['47 minut', 'później'], tone: 'no' }],
      note: 'Zmierz całą drogę. Test ma mieć limit czasu.' }] },
    { plik: 'wyciszony', pytania: [43, 44, 45, 98], svg: ['warstwy', {
      title: 'Telefon był wyciszony',
      alt: 'Alert bez odpowiedzi.',
      rows: [{ name: 'reguła', desc: 'zadzwoniła', tag: 'działa', tone: 'ok' }, { name: 'priorytet', desc: 'najniższy, nikt nie patrzy', tag: 'do poprawy', tone: 'no' }, { name: 'dyżurny', desc: 'potwierdza w ustalonym czasie', tag: 'koniec testu', tone: 'ok' }],
      note: 'Zmienianie zapytania tu nie pomoże.' }] },
    { plik: 'formularz', pytania: [46, 47, 48, 96], svg: ['warstwy', {
      title: 'Stary formularz bez rubryki',
      alt: 'Nagranie z 2020 roku.',
      rows: [{ name: 'stary agent', desc: 'nie ma tego pola', tag: 'reguła milczy', tone: 'no' }, { name: 'Wasz agent', desc: 'pole jest', tag: 'reguła działa', tone: 'ok' }],
      note: 'Testuj na nagraniu i na tym, co macie dziś.' }] },
    { plik: 'drzwi', pytania: [49, 50, 51, 71, 87, 88, 92], svg: ['warstwy', {
      title: 'Dwa klucze, te same drzwi',
      alt: 'Wyłączenie EventLog.',
      rows: [{ name: 'reg.exe', desc: 'wpisał Start = 4', tag: 'ten sam skutek', tone: 'no' }, { name: 'PowerShell', desc: 'wpisał Start = 4', tag: 'ten sam skutek', tone: 'no' }, { name: 'reguła na wpis', desc: 'Sysmon 13, wartość 4', tag: 'łapie oba', tone: 'ok' }],
      note: 'Pytaj o wpis, a nie o długopis.' }] },
    { plik: 'przycisk', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Przycisk „otwórz wszystkie drzwi”',
      alt: 'Endpoint do testów.',
      rows: [{ name: 'w paczce na produkcji', desc: 'nacisnąć może każdy', tag: 'włamanie', tone: 'no' }, { name: 'tylko w testach CI', desc: 'w paczce go nie ma', tag: 'spokój', tone: 'ok' }],
      note: 'Wyłącznik w ustawieniach ktoś kiedyś przestawi.' }] },
    { plik: 'kasa', pytania: [55, 56, 57, 58, 59, 60, 77], svg: ['warstwy', {
      title: 'Co jest w nagraniu?',
      alt: 'Materiał do testów.',
      rows: [{ name: 'hasła w poleceniach', desc: 'widzi je cały zespół', tag: 'wymień je', tone: 'no' }, { name: 'gałąź master', desc: 'jutro będzie inna', tag: 'przypnij commit', tone: 'host' }, { name: 'czyste i przypięte', desc: 'zawsze ten sam wynik', tag: 'dobre', tone: 'ok' }],
      note: 'Inny wynik ma znaczyć, że zmieniła się reguła.' }] },
    { plik: 'dwadziescia', pytania: [85, 86], svg: ['warstwy', {
      title: 'Dwadzieścia prób',
      alt: 'Gdzie się gubią?',
      rows: [{ name: 'dane dotarły', desc: '17 z 20', tag: '85%', tone: 'net' }, { name: 'alert powstał', desc: '11 z 20', tag: '55%', tone: 'host' }, { name: 'reakcja na czas', desc: '8 z 20', tag: '40%', tone: 'ok' }],
      note: '17 bez 11 to 6: dane są, a nikt nie dzwoni.' }] },
  ],
  '08': [
    { plik: 'kaganiec', pytania: [1, 2, 3, 61, 62, 74, 81], svg: ['warstwy', {
      title: 'Kaganiec czy nauka?',
      alt: 'Tydzień alertów i ataki testowe.',
      rows: [{ name: 'bez zmian', desc: 'szczeka na każdego', tag: '1725, 6 z 6', tone: 'host' }, { name: 'całe konta', desc: 'założony kaganiec', tag: '63, 2 z 6', tone: 'no' }, { name: 'konkretna czynność', desc: 'zna listonosza', tag: '24, 6 z 6', tone: 'ok' }],
      note: 'Sama cisza niczego nie dowodzi.' }] },
    { plik: 'torba', pytania: [4, 5, 6, 7, 8, 9, 70], svg: ['warstwy', {
      title: 'Listonosz z inną torbą',
      alt: 'Konto, program i skrót skryptu.',
      rows: [{ name: 'wszystko jak co dzień', desc: '672 razy w tygodniu', tag: 'cisza', tone: 'ok' }, { name: 'inny skrót skryptu', desc: 'kurtka ta sama, torba nie', tag: 'alarm', tone: 'no' }, { name: 'inny program', desc: 'konto to samo, droga inna', tag: 'alarm', tone: 'no' }],
      note: 'Nowy skrót dopisz dopiero po potwierdzeniu.' }] },
    { plik: 'telefon', pytania: [10, 11, 12, 69], svg: ['warstwy', {
      title: 'Kolega kupił trzeci telefon',
      alt: 'Wyjątek z listą adresów VPN.',
      rows: [{ name: 'dwa znane adresy', desc: 'pierwszy tydzień', tag: '49 alertów', tone: 'ok' }, { name: 'doszedł trzeci', desc: 'drugi tydzień', tag: '115 alertów', tone: 'no' }, { name: 'czy laptop firmowy?', desc: 'adres nieważny', tag: '10 alertów', tone: 'ok' }],
      note: 'Pytaj, czy sprzęt jest swój, a nie skąd dzwoni.' }] },
    { plik: 'przepustka', pytania: [13, 14, 15, 63, 64, 82], svg: ['przeplyw', {
      title: 'Wyrobił sobie własną przepustkę',
      alt: 'Atak PD-3.',
      steps: [{ code: 'hasło', lines: ['już', 'skradzione'], tone: 'no' }, { code: 'urządzenie', lines: ['rejestruje', 'własne'], tone: 'no' }, { code: 'logowanie', lines: ['„znane', 'urządzenie”'], tone: 'host' }, { code: 'nowa reguła', lines: ['świeża', 'przepustka'], tone: 'ok' }],
      note: 'Osobny dzwonek na nowe urządzenie użyte w nowym miejscu.' }] },
    { plik: 'piwnica', pytania: [16, 17, 18, 19, 20, 21], svg: ['warstwy', {
      title: 'Zalana piwnica i kapiący kran',
      alt: 'Próg na błędy 5xx.',
      rows: [{ name: 'awaria płatności', desc: 'setki błędów naraz', tag: 'przekroczony', tone: 'host' }, { name: '30 i 12 prób ataku', desc: 'poniżej 50', tag: 'nie widać', tone: 'no' }, { name: 'odrzucone klasy', desc: 'licz osobno, w 2 godzinach', tag: 'widać', tone: 'ok' }],
      note: 'Pytaj, jaki to błąd i od kogo, a nie ile.' }] },
    { plik: 'trzeszczy', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Dzwoni ze starego telefonu',
      alt: 'InvalidClassException od partnera.',
      rows: [{ name: 'partner', desc: 'umowa, stara biblioteka', tag: 'raz na dwa dni', tone: 'ok' }, { name: 'obcy adres', desc: 'seria różnych klas', tag: 'atak', tone: 'no' }],
      note: 'Wąska zgoda z datą, a potem aktualizacja klienta.' }] },
    { plik: 'abonament', pytania: [25, 26, 27, 78, 99], svg: ['przeplyw', {
      title: 'Abonament skończył się w piątek',
      alt: 'Życie wyjątku.',
      steps: [{ code: 'dziś', lines: ['powód,', 'właściciel, data'], tone: 'ok' }, { code: 'przypomnienie', lines: ['14 dni', 'wcześniej'], tone: 'host' }, { code: 'decyzja', lines: ['odnów', 'albo usuń'], tone: 'ok' }, { code: 'po terminie', lines: ['alerty', 'wracają'], tone: 'no' }],
      note: 'Nieużywany od 60 dni? Usuń po sprawdzeniu testów.' }] },
    { plik: 'przegrodki', pytania: [28, 29, 30, 89], svg: ['warstwy', {
      title: 'Jedno pudełko „FP”',
      alt: 'Dlaczego zamknięto alert?',
      rows: [{ name: 'błąd reguły', desc: 'popraw regułę', tag: 'inżynier', tone: 'host' }, { name: 'legalne działanie', desc: 'może wyjątek', tag: 'właściciel', tone: 'ok' }, { name: 'błąd danych', desc: 'duplikat, zły zegar', tag: 'źródło logów', tone: 'net' }, { name: 'próba bez skutku', desc: 'ktoś jednak próbował', tag: 'sprawdź innych', tone: 'no' }],
      note: 'Osobne przegródki mówią, co i kto ma naprawić.' }] },
    { plik: 'sprawdzian', pytania: [31, 32, 33, 76], svg: ['warstwy', {
      title: 'Te same zadania co na lekcji',
      alt: 'Na czym oceniać?',
      rows: [{ name: 'tydzień strojenia', desc: 'te zadania już zna', tag: 'piękny wynik', tone: 'host' }, { name: 'następny tydzień', desc: 'nowe zadania i nowe ataki', tag: 'prawdziwy wynik', tone: 'ok' }],
      note: 'Dopieszczanie na starych danych poprawia tylko papier.' }] },
    { plik: 'szuflada', pytania: [34, 35, 36, 65, 71, 72, 95, 96], svg: ['warstwy', {
      title: 'Jedna szuflada na całą pocztę',
      alt: 'Klucz grupowania.',
      rows: [{ name: 'nazwa reguły', desc: 'atak pod spodem', tag: 'ukryty', tone: 'no' }, { name: 'konto', desc: '08:00 i 09:38 razem', tag: 'ukryty', tone: 'no' }, { name: 'konto, program, skrót', desc: '740 zdarzeń, 10 spraw', tag: 'osobno', tone: 'ok' }],
      note: 'Nowy host albo wyższa waga ma zadzwonić ponownie.' }] },
    { plik: 'album', pytania: [37, 38, 39, 77], svg: ['warstwy', {
      title: 'Wyrzucono aparat z albumem',
      alt: 'Reguła była głośna.',
      rows: [{ name: 'wyłącz zapis', desc: 'po włamaniu nie ma zdjęć', tag: 'przepadło', tone: 'no' }, { name: 'zmień alert', desc: 'zdarzenia zostają', tag: 'dowód zostaje', tone: 'ok' }],
      note: 'Ciszej ma być w telefonie, a nie w logach.' }] },
    { plik: 'zawiasy', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Drzwi zdjęte z zawiasów',
      alt: 'Wyjątek po skanie.',
      rows: [{ name: '10.0.0.0/8', desc: 'cała firma', tag: 'za szeroko', tone: 'no' }, { name: 'jeden adres skanera', desc: 'w zgłoszonych godzinach', tag: 'w sam raz', tone: 'ok' }],
      note: 'Mniejsza podsieć to wciąż za dużo sąsiadów.' }] },
    { plik: 'codziennie', pytania: [43, 44, 45, 75, 94], svg: ['warstwy', {
      title: 'Złodziej też bywa punktualny',
      alt: 'Codzienne połączenie.',
      rows: [{ name: 'ma właściciela', desc: '„to moje” i zgłoszenie', tag: 'wyjątek', tone: 'ok' }, { name: 'nikt go nie zna', desc: '„zawsze tak było”', tag: 'śledztwo', tone: 'no' }],
      note: 'Beacon właśnie na tym polega, że się powtarza.' }] },
    { plik: 'pozar', pytania: [46, 47, 48, 66, 67, 68], svg: ['warstwy', {
      title: 'Alarm pożarowy raz na kwartał',
      alt: 'Dwie miary reguły.',
      rows: [{ name: 'precyzja', desc: 'z tych, co dzwonią, ile ma rację', tag: 'ze zgłoszeń', tone: 'host' }, { name: 'czułość', desc: 'ze wszystkich ataków ile złapie', tag: 'z prób', tone: 'ok' }],
      note: 'Niska precyzja nie boli, gdy dzwoni raz na kwartał.' }] },
    { plik: 'kopie', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Klucz do piwnicy na pięć drzwi',
      alt: 'Skopiowany wyjątek.',
      rows: [{ name: 'jedna reguła', desc: 'tu go sprawdzono', tag: 'dobrze', tone: 'ok' }, { name: 'pięć innych', desc: 'nikt nie zapytał, co za nimi', tag: 'ślepe plamy', tone: 'no' }],
      note: 'Ten sam program w innej regule znaczy co innego.' }] },
    { plik: 'mundur', pytania: [52, 53, 54, 80], svg: ['warstwy', {
      title: 'Listonosz zmienił mundur',
      alt: 'Nowa wersja aplikacji.',
      rows: [{ name: 'złe dane klienta', desc: 'to on się pomylił', tag: '400', tone: 'ok' }, { name: 'awaria', desc: 'to my zepsuliśmy', tag: '500', tone: 'no' }, { name: 'odrzucona klasa', desc: 'osobna nazwa zdarzenia', tag: 'alarm', tone: 'host' }],
      note: 'Połóż dzień wdrożenia obok dnia skoku.' }] },
    { plik: 'pokretlo', pytania: [55, 56, 57, 87, 88], svg: ['warstwy', {
      title: 'Skąd się wzięło 37?',
      alt: 'Dobór progu z historii.',
      rows: [{ name: 'mediana 2', desc: 'zwykłe okno', tag: 'cisza', tone: 'ok' }, { name: 'p99 = 14', desc: '100 okien z 10 000 jest wyżej', tag: 'okolice progu', tone: 'host' }, { name: 'maksimum 60', desc: 'biuro po awarii czy atak?', tag: 'sprawdź', tone: 'no' }],
      note: 'Zapisz w PR, na jakich danych wybrano próg.' }] },
    { plik: 'pozary', pytania: [58, 59, 60, 79], svg: ['warstwy', {
      title: '42 telefony, dwa pożary',
      alt: 'Alerty i ataki.',
      rows: [{ name: 'alerty', desc: 'tyle razy ktoś dzwonił', tag: '42', tone: 'host' }, { name: 'ataki', desc: 'tyle razy się paliło', tag: '2', tone: 'no' }],
      note: 'Licz pożary, a nie telefony.' }] },
    { plik: 'czas', pytania: [90, 97, 98], svg: ['warstwy', {
      title: 'Kto zabiera najwięcej czasu?',
      alt: 'Liczba razy czas obsługi.',
      rows: [{ name: 'B: 40 po 45 min', desc: 'mało, ale każdy boli', tag: '1800 min', tone: 'no' }, { name: 'A: 300 po 2 minuty', desc: 'drugie miejsce', tag: '600 min', tone: 'host' }, { name: 'D: 5 po 60 minut', desc: 'sprawdź, jak ważne', tag: '300 min', tone: 'host' }, { name: 'C: 900 po 10 sekund', desc: 'dużo, ale szybko', tag: '150 min', tone: 'ok' }],
      note: 'Do B dodaj kontekst, żeby nikt nie szukał go ręcznie.' }] },
    { plik: 'bilans', pytania: [83, 84], svg: ['warstwy', {
      title: 'Wyszło ciszej i gorzej',
      alt: '500 alertów po zmianie na 40.',
      rows: [{ name: 'precyzja', desc: '0,8% i potem 7,5%', tag: 'lepiej', tone: 'ok' }, { name: 'czułość', desc: '80% i potem 60%', tag: 'gorzej', tone: 'no' }],
      note: 'Zniknął jeden rodzaj ataku. Zbadaj go przed wdrożeniem.' }] },
  ],
  '09': [
    { plik: 'hotel', pytania: [1, 2, 3, 61, 62, 63, 80, 85], svg: ['warstwy', {
      title: 'Karta otwiera cudze pokoje',
      alt: 'Konto u8 i faktury.',
      rows: [{ name: 'odmowy 403', desc: 'zamek nie pisnął', tag: '0', tone: 'host' }, { name: 'cudze faktury z 204', desc: 'drzwi się otworzyły', tag: '39', tone: 'no' }],
      note: 'Pytaj, czyj jest pokój, a nie czy zamek zadziałał.' }] },
    { plik: 'klamki', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Szarpie za klamki po kolei',
      alt: 'Konto u7.',
      rows: [{ name: '30 razy 403', desc: 'zamki trzymają', tag: 'ktoś próbuje', tone: 'host' }, { name: 'czy coś puściło?', desc: 'sprawdź odczyty tego konta', tag: 'najważniejsze', tone: 'no' }],
      note: 'Odmowy mówią tylko o drzwiach zamkniętych.' }] },
    { plik: 'wolno', pytania: [7, 8, 9, 64, 82], svg: ['warstwy', {
      title: 'Jedna klamka co osiem minut',
      alt: 'Konto u9.',
      rows: [{ name: 'okno 5 minut', desc: 'jedna faktura, zwykły gość', tag: 'nie widać', tone: 'no' }, { name: 'okno 6 godzin', desc: 'dziesięć cudzych', tag: 'alert po 80 min', tone: 'ok' }],
      note: 'Cierpliwego złodzieja łapie długie okno.' }] },
    { plik: 'grafik', pytania: [10, 11, 12, 86], svg: ['warstwy', {
      title: 'Sprzątaczka ma grafik',
      alt: 'Wsparcie i 40 cudzych faktur.',
      rows: [{ name: 'odczyt ze zgłoszeniem', desc: 'klient prosił o pomoc', tag: 'cisza', tone: 'ok' }, { name: 'odczyt bez zgłoszenia', desc: 'nikt nie prosił', tag: 'alarm', tone: 'no' }],
      note: 'Nie zwalniaj całego działu z kontroli.' }] },
    { plik: 'literki', pytania: [13, 14, 15, 65, 78, 84, 93, 94], svg: ['przeplyw', {
      title: 'Słowo powiedziane po literce',
      alt: 'JNDI w nagłówku.',
      steps: [{ code: 'nagłówek', lines: ['słowo', 'w kawałkach'], tone: 'host' }, { code: 'normalizacja', lines: ['złóż je', 'jak biblioteka'], tone: 'net' }, { code: 'reguła', lines: ['teraz widzi', '3 z 3'], tone: 'ok' }, { code: 'host', lines: ['czy java coś', 'uruchomiła?'], tone: 'no' }],
      note: 'Bez składania reguła widziała 1 z 3.' }] },
    { plik: 'paczki', pytania: [16, 17, 18, 19, 20, 21, 66], svg: ['warstwy', {
      title: 'Bomba czy pogięta paczka?',
      alt: 'Import pliku.',
      rows: [{ name: 'klasa spoza listy', desc: 'ktoś podał zakazaną paczkę', tag: 'alarm', tone: 'no' }, { name: 'uszkodzony plik', desc: 'paczka tylko się pogięła', tag: 'zwykły błąd', tone: 'ok' }],
      note: 'Dwie nazwy zdarzeń i dwie wagi.' }] },
    { plik: 'noc', pytania: [22, 23, 24, 74, 87, 88], svg: ['warstwy', {
      title: 'Klucz dorobiony w nocy',
      alt: 'Zmiana roli i zegar.',
      rows: [{ name: 'w logu', desc: 'zapisane w UTC', tag: '23:10', tone: 'net' }, { name: 'w Polsce', desc: 'zimą godzina później', tag: '00:10', tone: 'host' }],
      note: 'Sprawdź dyżur i zgłoszenie. Strefę licz z Europe/Warsaw.' }] },
    { plik: 'portfel', pytania: [25, 26, 27, 28, 29, 30, 68, 75], svg: ['warstwy', {
      title: 'Tłum czy jeden portfel?',
      alt: 'Kupony.',
      rows: [{ name: 'LATO10', desc: '40 użyć, każdy ze swoją kartą', tag: 'wyprzedaż', tone: 'ok' }, { name: 'jedna karta', desc: '8 kont, ten sam portfel', tag: 'nadużycie', tone: 'no' }],
      note: 'Licz konta na kartę, a nie użycia kuponu.' }] },
    { plik: 'skrzynka', pytania: [31, 32, 33, 34, 35, 36, 67, 89, 90], svg: ['przeplyw', {
      title: 'Nowe nazwisko na skrzynce',
      alt: 'Przejęcie konta u60.',
      steps: [{ code: '6 błędów', lines: ['zgaduje', 'hasło'], tone: 'host' }, { code: 'wejście', lines: ['nieznane', 'urządzenie'], tone: 'no' }, { code: 'e-mail', lines: ['zmieniony', 'na swój'], tone: 'no' }, { code: 'zakup', lines: ['wszystko', 'w 8 minut'], tone: 'no' }],
      note: 'Dzwoń na stary numer. Nowy podał już złodziej.' }] },
    { plik: 'rubryka', pytania: [37, 38, 39, 69, 70, 95, 96], svg: ['warstwy', {
      title: 'Dopisał cały wiersz w rubryce „imię”',
      alt: 'Wstrzyknięcie do logu.',
      rows: [{ name: 'zwykły tekst', desc: 'nowa linia tworzy nowy wiersz', tag: 'fałszywy wpis', tone: 'no' }, { name: 'JSON', desc: 'nowa linia zapisana jako zwykły tekst', tag: 'jedno zdarzenie', tone: 'ok' }],
      note: 'Nie wycinaj dziwnych znaków, bo to dowód.' }] },
    { plik: 'koperta', pytania: [40, 41, 42, 81], svg: ['warstwy', {
      title: 'Nadawca wpisał, co chciał',
      alt: 'X-Forwarded-For.',
      rows: [{ name: 'nagłówek od klienta', desc: 'cudzy adres', tag: 'usuń na wejściu', tone: 'no' }, { name: 'adres połączenia', desc: 'kto naprawdę stał', tag: 'wierz', tone: 'ok' }],
      note: 'Ufaj tylko temu, co dopisało Twoje proxy.' }] },
    { plik: 'straz', pytania: [43, 44, 45, 77], svg: ['warstwy', {
      title: '„Coś się zepsuło”',
      alt: 'Jeden kod na wszystko.',
      rows: [{ name: 'złe dane', desc: 'klient się pomylił', tag: '400', tone: 'ok' }, { name: 'awaria', desc: 'my zawiniliśmy', tag: '500', tone: 'host' }, { name: 'atak', desc: 'osobny error.type', tag: 'alarm', tone: 'no' }],
      note: 'Straż musi wiedzieć, do czego jedzie.' }] },
    { plik: 'mikrofon', pytania: [46, 47, 48, 72, 98], svg: ['przeplyw', {
      title: 'Mikrofon jest, nikt nie mówi',
      alt: 'Zdarzenia odmowy.',
      steps: [{ code: 'odmowa', lines: ['Spring', 'mówi „nie”'], tone: 'host' }, { code: 'publisher', lines: ['ogłasza to', 'jeśli jest'], tone: 'no' }, { code: 'listener', lines: ['słyszy', 'i zapisuje'], tone: 'net' }, { code: 'test', lines: ['1 odmowa', '1 zdarzenie'], tone: 'ok' }],
      note: 'Bez publishera listener czeka na próżno.' }] },
    { plik: 'czapka', pytania: [49, 50, 51, 79], svg: ['warstwy', {
      title: 'Szukał po czapce',
      alt: 'Reguła na tekst komunikatu.',
      rows: [{ name: 'tekst dla ludzi', desc: 'ktoś go poprawi', tag: 'reguła milknie', tone: 'no' }, { name: 'event.action', desc: 'stała nazwa', tag: 'działa dalej', tone: 'ok' }],
      note: 'Czapkę można zmienić w każdej chwili.' }] },
    { plik: 'donos', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Podał się za Ciebie',
      alt: 'Blokada konta jako broń.',
      rows: [{ name: 'blokada konta', desc: 'cierpi właściciel', tag: 'atak się udał', tone: 'no' }, { name: 'zwolnij źródło', desc: 'cierpi ten, kto puka', tag: 'lepiej', tone: 'ok' }],
      note: 'Nazwa konta mówi, kogo udaje, a nie kim jest.' }] },
    { plik: 'numery', pytania: [55, 56, 57, 71, 73, 83], svg: ['warstwy', {
      title: 'Zdjęto numery z pokoi',
      alt: 'UUID zamiast kontroli.',
      rows: [{ name: 'sam UUID', desc: 'kto zna drogę, wejdzie', tag: 'dziura', tone: 'no' }, { name: 'sprawdzenie właściciela', desc: 'cudze daje 404', tag: 'zamek', tone: 'ok' }],
      note: '404 nie zdradza nawet, że pokój istnieje.' }] },
    { plik: 'ksero', pytania: [58, 59, 60, 76, 91, 92], svg: ['warstwy', {
      title: 'Kserokopie kart w zeszycie',
      alt: 'Numer karty w logu.',
      rows: [{ name: 'pełny numer', desc: 'czyta go pół firmy', tag: 'usuń i z kopii', tone: 'no' }, { name: 'SHA-256 numeru', desc: 'komputer sprawdzi wszystkie', tag: 'da się odgadnąć', tone: 'no' }, { name: 'token operatora', desc: 'sam znaczek', tag: 'może zostać', tone: 'ok' }],
      note: 'CVV nie wolno przechowywać wcale.' }] },
    { plik: 'sito', pytania: [97, 99, 100], svg: ['warstwy', {
      title: 'Najpierw odsiej swoje',
      alt: '50 000 klientów po 30 odczytów.',
      rows: [{ name: 'wszystkie odczyty', desc: '50 000 × 30', tag: '1 500 000', tone: 'no' }, { name: 'tylko cudze', desc: 'zwykły klient nie ma ich', tag: 'garstka', tone: 'ok' }],
      note: 'Reguła ma mało pracy, gdy dostaje tylko cudze.' }] },
  ],
  '10': [
    { plik: 'slusarz', pytania: [1, 2, 3, 63, 64, 81, 82], svg: ['warstwy', {
      title: 'Klucz pasuje do swojego zamka',
      alt: 'Trzy zbiory nagrań, wersja v2.',
      rows: [{ name: 'do pisania', desc: 'na nich powstały reguły', tag: '6 z 6', tone: 'host' }, { name: 'odłożone', desc: 'poprawiano po nich', tag: '11 z 14', tone: 'host' }, { name: 'końcowe', desc: 'nikt pod nie nie poprawiał', tag: '2 z 3', tone: 'ok' }],
      note: 'Trzy nagrania to mało. Nie licz z nich procentów.' }] },
    { plik: 'zdalnie', pytania: [4, 5, 6, 68, 69, 70, 87, 88], svg: ['przeplyw', {
      title: 'Czy zrobiono to z daleka?',
      alt: 'Korelacja usługi.',
      steps: [{ code: '5145', lines: ['ktoś sięga', 'do svcctl'], tone: 'host' }, { code: '7045', lines: ['przybyła', 'usługa'], tone: 'host' }, { code: 'ten sam host', lines: ['w ciągu', 'minuty'], tone: 'net' }, { code: 'alert', lines: ['bez względu', 'na narzędzie'], tone: 'ok' }],
      note: 'Każde z osobna bywa niewinne.' }] },
    { plik: 'sasiad', pytania: [7, 8, 9, 61, 72, 89, 90], svg: ['warstwy', {
      title: 'Złodzieja zatrzymał pies sąsiada',
      alt: 'Właściwa reguła czy inna?',
      rows: [{ name: 'Twój alarm', desc: 'reguła tej techniki', tag: '2 z 4', tone: 'ok' }, { name: 'pies sąsiada', desc: 'przypadkowe trafienie', tag: '1 z 4', tone: 'host' }, { name: 'nic', desc: 'nikt nie zauważył', tag: '1 z 4', tone: 'no' }],
      note: 'Sąsiad może się wyprowadzić. Licz go osobno.' }] },
    { plik: 'celnik', pytania: [10, 11, 12], svg: ['warstwy', {
      title: 'Celnik pyta tylko o pistolety',
      alt: 'Plik zapisany przez C$.',
      rows: [{ name: 'exe, dll', desc: 'są na liście', tag: 'zatrzymany', tone: 'ok' }, { name: 'xml', desc: 'MSBuild umie go uruchomić', tag: 'przejechał', tone: 'no' }],
      note: 'Na liście ma być wszystko, co da się uruchomić.' }] },
    { plik: 'gosc', pytania: [13, 14, 15, 66, 93], svg: ['warstwy', {
      title: 'Gość bez torby',
      alt: 'Polecenie w sesji WinRM.',
      rows: [{ name: 'proces potomny', desc: 'nie powstał', tag: 'reguła czeka', tone: 'no' }, { name: 'start wsmprovhost', desc: 'widać samo wejście', tag: 'jest ślad', tone: 'ok' }, { name: 'logi PowerShell', desc: 'co robił w środku', tag: 'treść', tone: 'net' }],
      note: 'Na laptop prawie nikt nie wchodzi zdalnie.' }] },
    { plik: 'inkasent', pytania: [16, 17, 18, 67, 85, 86], svg: ['warstwy', {
      title: 'Inkasent chodzi od drzwi do drzwi',
      alt: 'Procesy z WMI przez miesiąc.',
      rows: [{ name: 'bez wyjątku', desc: 'dzwoni przy każdej wizycie', tag: '1809', tone: 'no' }, { name: 'wyjątek dla agenta', desc: 'jego teczka i konto', tag: '9', tone: 'ok' }],
      note: 'Teczki nie może podmienić zwykły użytkownik.' }] },
    { plik: 'kluczyki', pytania: [19, 20, 21, 75], svg: ['warstwy', {
      title: 'Kluczyki kuriera, inny samochód',
      alt: 'Konto svc-deploy.',
      rows: [{ name: 'konto i 10.0.5.10', desc: 'zwykła dostawa', tag: 'cisza', tone: 'ok' }, { name: 'konto z innego adresu', desc: 'ktoś ma jego kluczyki', tag: 'alarm', tone: 'no' }],
      note: 'Wyjątek na samo konto milczałby w obu przypadkach.' }] },
    { plik: 'okna', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Jedno zamknięte okno z czterech',
      alt: 'Mapa technik.',
      rows: [{ name: 'zielone pole', desc: '„dom zamknięty”', tag: 'ukrywa trzy okna', tone: 'no' }, { name: '1/4', desc: 'wiadomo, co zostało', tag: 'uczciwie', tone: 'ok' }],
      note: 'Kolor nie mówi, czego brakuje.' }] },
    { plik: 'tylne', pytania: [25, 26, 27, 30, 78, 80, 84], svg: ['warstwy', {
      title: 'Tylne drzwi obok sejfu',
      alt: 'Zerologon.',
      rows: [{ name: 'hasło kontrolera', desc: 'zmienia je sobie sam', tag: 'zwykle', tone: 'ok' }, { name: '4742 od ANONYMOUS', desc: 'zmienił je ktoś anonimowy', tag: 'alarm', tone: 'no' }, { name: 'aktualizacja', desc: 'zamyka te drzwi', tag: 'najpierw to', tone: 'ok' }],
      note: 'Rzadkie, ale skutkiem jest cała domena.' }] },
    { plik: 'dosiadl', pytania: [28, 29, 71, 77], svg: ['warstwy', {
      title: 'Dosiadł się do stolika',
      alt: 'Skradziony bilet Kerberosa.',
      rows: [{ name: 'nowa sesja', desc: 'jest logowanie typu 9', tag: 'reguła widzi', tone: 'ok' }, { name: 'bieżąca sesja', desc: 'nie ma żadnego logowania', tag: 'reguła milczy', tone: 'no' }],
      note: 'Szukaj, kto poza lsass.exe łączy się z portem 88.' }] },
    { plik: 'zasilanie', pytania: [31, 32, 33, 83], svg: ['warstwy', {
      title: 'Kamera bez zasilania',
      alt: 'Audyt udziałów, zdarzenie 5145.',
      rows: [{ name: 'laptopy', desc: 'audyt włączony', tag: 'reguła działa', tone: 'ok' }, { name: 'serwery', desc: 'audyt wyłączony, zero zdarzeń', tag: 'reguła ślepa', tone: 'no' }],
      note: 'Licz zdarzenia na host, a zauważysz ciszę.' }] },
    { plik: 'szyba', pytania: [34, 35, 36, 73], svg: ['warstwy', {
      title: 'Zajrzał przez szybę i poszedł',
      alt: 'Test ujemny: sc query.',
      rows: [{ name: 'jest svcctl, brak 7045', desc: 'tylko patrzył', tag: 'cisza słuszna', tone: 'ok' }, { name: 'nie ma żadnych danych', desc: 'nikt nie nagrywał', tag: 'test nieważny', tone: 'no' }],
      note: 'Najpierw sprawdź, czy zajrzenie się zapisało.' }] },
    { plik: 'odpowiedzi', pytania: [37, 38, 39, 76, 100], svg: ['przeplyw', {
      title: 'Zna już odpowiedzi',
      alt: 'Zużyty zbiór.',
      steps: [{ code: 'wynik', lines: ['odłożone', '7 z 14'], tone: 'host' }, { code: 'poprawki', lines: ['po obejrzeniu', 'odpowiedzi'], tone: 'no' }, { code: 'ten sam test', lines: ['11 z 14', 'już nie dowodzi'], tone: 'no' }, { code: 'nowy zbiór', lines: ['nietknięty', '2 z 3'], tone: 'ok' }],
      note: 'Kolejność widać w historii repozytorium.' }] },
    { plik: 'raport', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Raport co rano',
      alt: 'Excel na FIN-07.',
      rows: [{ name: 'FIN-07', desc: 'właściciel to potwierdził', tag: 'wyjątek', tone: 'ok' }, { name: 'inny host', desc: 'to samo konto', tag: 'alarm', tone: 'no' }],
      note: 'Zgoda dotyczy miejsca, a nie tylko konta.' }] },
    { plik: 'psy', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Trzydzieści psów i nikt ich nie karmi',
      alt: 'Skopiowane reguły.',
      rows: [{ name: '30 obcych', desc: 'bez właściciela i testu', tag: 'szczekają', tone: 'no' }, { name: '6 swoich', desc: 'właściciel, test, koszt', tag: 'pilnują', tone: 'ok' }],
      note: 'Reszta poczeka, aż ktoś się nią zajmie.' }] },
    { plik: 'zdanie', pytania: [49, 50, 51], svg: ['warstwy', {
      title: 'Zdanie o kimś, kto nie istnieje',
      alt: 'Konwersja do ES|QL.',
      rows: [{ name: 'składnia', desc: 'bez błędów', tag: 'przeszła', tone: 'host' }, { name: 'pole w indeksie', desc: 'ParentImage tu nie ma', tag: 'zero wyników', tone: 'no' }, { name: 'test na danych', desc: 'trafia w próbny atak', tag: 'wdrażaj', tone: 'ok' }],
      note: 'Poprawne zapytanie może zawsze zwracać nic.' }] },
    { plik: 'dcom', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Kilkoro drzwi, jedna kamera',
      alt: 'Warianty DCOM.',
      rows: [{ name: 'aplikacje Office', desc: 'reguła na nie patrzy', tag: 'widać', tone: 'ok' }, { name: 'ShellWindows', desc: 'rusza z Eksploratora', tag: 'nie widać', tone: 'no' }],
      note: 'Dołóż logowanie sieciowe z tej samej minuty.' }] },
    { plik: 'dzwonek', pytania: [55, 56, 57, 58, 59, 60, 99], svg: ['warstwy', {
      title: 'Dobry dzwonek to nie drzwi',
      alt: 'Czy jesteśmy chronieni?',
      rows: [{ name: 'detekcja', desc: 'dzwoni, gdy ktoś wejdzie', tag: '17 z 20', tone: 'host' }, { name: 'instrukcja', desc: 'co zrobić po dzwonku', tag: '3 kroki', tone: 'net' }, { name: 'zapora i uprawnienia', desc: 'nie wpuszczają', tag: 'ochrona', tone: 'ok' }],
      note: 'Zarządowi powiedz o wszystkich trzech.' }] },
    { plik: 'koszt', pytania: [62, 74, 79], svg: ['warstwy', {
      title: 'Ile zyskaliśmy i ile to kosztuje',
      alt: 'Sprint w liczbach.',
      rows: [{ name: 'przed', desc: 'właściwa reguła', tag: '1 z 20', tone: 'no' }, { name: 'po', desc: 'właściwa reguła', tag: '17 z 20', tone: 'ok' }, { name: 'cena', desc: 'alerty na miesiąc', tag: '43', tone: 'host' }],
      note: 'Bez wyjątków byłoby ich 3327.' }] },
    { plik: 'cisza', pytania: [95, 96], svg: ['warstwy', {
      title: 'Cisza, która niepokoi',
      alt: 'Reguła 08 milczy.',
      rows: [{ name: 'zwykle', desc: '14 alertów na miesiąc', tag: 'to norma', tone: 'ok' }, { name: 'dwa tygodnie zera', desc: 'nazwy hostów? brak danych?', tag: 'sprawdź', tone: 'no' }],
      note: 'Najpewniejszy jest próbny atak przez całą drogę.' }] },
  ],
};
