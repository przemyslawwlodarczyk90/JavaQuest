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
};
