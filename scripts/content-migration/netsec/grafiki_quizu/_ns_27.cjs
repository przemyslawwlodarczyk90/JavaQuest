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
};
