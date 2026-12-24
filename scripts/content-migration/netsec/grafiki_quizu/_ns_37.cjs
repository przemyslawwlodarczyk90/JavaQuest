module.exports = {
  '01': [
    { plik: 'klucz', pytania: [1, 2, 3, 65, 69], svg: ['przeplyw', {
      title: 'Reguła, która czeka na darmo',
      alt: 'Odczyt klucza prywatnego.',
      steps: [{ code: 'krok', lines: ['odczyt', 'klucza'], tone: 'net' }, { code: 'czujnik', lines: ['nie zapisuje', 'odczytów'], tone: 'no' }, { code: 'SIEM', lines: ['nie dostaje', 'niczego'], tone: 'no' }, { code: 'reguła', lines: ['włączona', 'i ślepa'], tone: 'host' }],
      note: 'Napraw czujnik, a potem powtórz krok.' }] },
    { plik: 'rundy', pytania: [4, 5, 6, 64, 66, 70, 85], svg: ['warstwy', {
      title: 'Trzy rundy jednego ćwiczenia',
      alt: '5 kroków i zwykła kopia zapasowa.',
      rows: [{ name: 'runda 1', desc: '2 alarmy, kopia bez alarmu', tag: 'ślepe miejsca', tone: 'no' }, { name: 'runda 2', desc: '5 alarmów, kopia alarmuje', tag: 'za szeroko', tone: 'host' }, { name: 'runda 3', desc: '5 alarmów, kopia bez alarmu', tag: 'cel', tone: 'ok' }],
      note: 'Reguła ma też umieć milczeć.' }] },
    { plik: 'petla', pytania: [7, 8, 9, 61, 74], svg: ['przeplyw', {
      title: 'Kwadrans zamiast roku',
      alt: 'Tak działa purple team.',
      steps: [{ code: 'krok', lines: ['tester robi', 'i mówi'], tone: 'no' }, { code: 'ślad', lines: ['obrońca', 'szuka'], tone: 'net' }, { code: 'poprawka', lines: ['od razu', 'razem'], tone: 'host' }, { code: 'ten sam', lines: ['krok jeszcze', 'raz'], tone: 'ok' }],
      note: 'Co zostało, dostaje osobę i datę.' }] },
    { plik: 'nazwa', pytania: [10, 11, 12, 63], svg: ['warstwy', {
      title: 'Nazwa czy zachowanie?',
      alt: 'Tester zmienił nazwę pliku.',
      rows: [{ name: 'reguła na nazwę', desc: 'nowa nazwa', tag: 'cisza', tone: 'no' }, { name: 'reguła na zachowanie', desc: 'nowa nazwa, ten sam czyn', tag: 'alarm', tone: 'ok' }],
      note: 'Nazwę zmienia się w sekundę.' }] },
    { plik: 'macierz', pytania: [13, 14, 15], svg: ['warstwy', {
      title: 'Skąd ten zielony kolor?',
      alt: 'Tablica z technikami na ścianie.',
      rows: [{ name: 'reguła jest włączona', desc: 'nikt jej nie próbował', tag: 'nadzieja', tone: 'host' }, { name: 'próba rok temu', desc: 'dużo się zmieniło', tag: 'za stara', tone: 'host' }, { name: 'próba w tym miesiącu', desc: 'był krok i był alarm', tag: 'dowód', tone: 'ok' }],
      note: 'Koloruj wynik próby, a nie zakup.' }] },
    { plik: 'czas', pytania: [16, 17, 18, 73], svg: ['warstwy', {
      title: 'Tysiące wpisów, jeden test',
      alt: 'Jak znaleźć swój krok?',
      rows: [{ name: 'mniej więcej o 14', desc: 'tysiące wpisów', tag: 'zgadywanie', tone: 'no' }, { name: '14:03:27, lab-07', desc: 'konto pt-test', tag: 'kilka wpisów', tone: 'ok' }],
      note: 'Najpierw sprawdź, czy zegary są zgodne.' }] },
    { plik: 'sprzatanie', pytania: [19, 20, 21, 78, 88], svg: ['warstwy', {
      title: 'Co zostaje po ćwiczeniu?',
      alt: 'Tego samego dnia.',
      rows: [{ name: 'konto pt-test', desc: 'prawa administratora', tag: 'usuń', tone: 'no' }, { name: 'wyjątek w antywirusie', desc: 'dodany do testu', tag: 'usuń', tone: 'no' }, { name: 'reguły i karty', desc: 'test do powtarzania', tag: 'zostaw', tone: 'ok' }],
      note: 'Porównaj z listą zmian, nie z pamięcią.' }] },
    { plik: 'ludzie', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Dwa zdania o tej samej luce',
      alt: 'Co trafi do raportu?',
      rows: [{ name: 'analityk nie zauważył', desc: 'wstyd', tag: 'ukryje następną', tone: 'no' }, { name: 'brak zapisu odczytów', desc: 'zadanie', tag: 'naprawimy', tone: 'ok' }],
      note: 'Raport opisuje system, a nie ludzi.' }] },
    { plik: 'poziomy', pytania: [25, 26, 27, 28, 29, 30, 67, 79, 83, 84], svg: ['warstwy', {
      title: 'Pięć poziomów wyniku',
      alt: 'Co stało się z krokiem?',
      rows: [{ name: '0 niewidoczne', desc: 'nie ma śladu', tag: 'nic', tone: 'no' }, { name: '1 zapisane', desc: 'leży w logu', tag: 'nikt nie wie', tone: 'host' }, { name: '2 alarm', desc: 'czeka w kolejce', tag: 'nieotwarty', tone: 'host' }, { name: '3 obsłużone', desc: 'ktoś zareagował w czasie', tag: 'dobrze', tone: 'ok' }, { name: '4 zatrzymane', desc: 'potrzebny też alarm', tag: 'napastnik szuka', tone: 'net' }],
      note: 'Blokada bez alarmu to cisza w SOC.' }] },
    { plik: 'zakres', pytania: [31, 32, 33, 68, 71], svg: ['przeplyw', {
      title: 'Skrypt, który umie odmówić',
      alt: 'Pisemna zgoda na lab-07.',
      steps: [{ code: 'zgoda', lines: ['adresy', 'i czas'], tone: 'net' }, { code: 'skrypt', lines: ['porównuje', 'adres'], tone: 'host' }, { code: 'lab-07', lines: ['jest', 'na liście'], tone: 'ok' }, { code: 'dostawca', lines: ['nie ma go:', 'odmowa'], tone: 'no' }],
      note: 'Bez zgody test może być przestępstwem.' }] },
    { plik: 'dlaczego', pytania: [34, 35, 36, 72, 81], svg: ['przeplyw', {
      title: 'Od straty do testu',
      alt: 'Sklep z bazą zamówień.',
      steps: [{ code: 'strata', lines: ['znika', 'baza'], tone: 'no' }, { code: 'droga', lines: ['ktoś usuwa', 'kopie'], tone: 'host' }, { code: 'technika', lines: ['numer', 'T1490'], tone: 'net' }, { code: 'test', lines: ['na kopii', 'testowej'], tone: 'ok' }],
      note: 'Technika jest na końcu, a nie na początku.' }] },
    { plik: 'regresja', pytania: [37, 38, 39, 58, 59, 60, 99, 100], svg: ['przeplyw', {
      title: 'Dawniej działało',
      alt: 'Jak szybko zauważysz awarię?',
      steps: [{ code: 'styczeń', lines: ['test', 'zaliczony'], tone: 'ok' }, { code: 'marzec', lines: ['aktualizacja', 'agenta'], tone: 'host' }, { code: 'kwiecień', lines: ['test co miesiąc', 'awaria widoczna'], tone: 'ok' }, { code: 'styczeń', lines: ['test co rok', 'dopiero teraz'], tone: 'no' }],
      note: 'Najpierw sprawdź, czy krok się wykonał.' }] },
    { plik: 'cel', pytania: [40, 41, 42, 75], svg: ['warstwy', {
      title: 'Nie wszystko trzeba blokować',
      alt: 'Cel osobny dla każdego kroku.',
      rows: [{ name: 'nazwa komputera', desc: 'robią to zwykłe programy', tag: 'zapisz', tone: 'net' }, { name: 'odczyt klucza', desc: 'rzadki i groźny', tag: 'alarm', tone: 'host' }, { name: 'usuwanie kopii', desc: 'duża strata', tag: 'zatrzymaj', tone: 'no' }],
      note: 'Kilka drobnych kroków po kolei to też alarm.' }] },
    { plik: 'dziesiec', pytania: [43, 44, 45, 80], svg: ['warstwy', {
      title: '10 sekund, bo czekali',
      alt: 'Dwa rodzaje prób.',
      rows: [{ name: 'zapowiedziana', desc: 'uczymy się i poprawiamy', tag: 'nauka', tone: 'ok' }, { name: 'niezapowiedziana', desc: 'ktoś zaufany wie', tag: 'prawdziwy czas', tone: 'net' }],
      note: 'Nie mieszaj tych dwóch wyników.' }] },
    { plik: 'jeden', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Jeden z 31 serwerów',
      alt: 'Gdzie jest nowa wersja?',
      rows: [{ name: 'serwer z testu', desc: 'nowa wersja', tag: 'widzi', tone: 'ok' }, { name: '30 pozostałych', desc: 'stara wersja', tag: 'nie widzi', tone: 'no' }, { name: 'losowy inny', desc: 'tam zrób próbę', tag: 'sprawdzian', tone: 'net' }],
      note: 'Dobry wynik mówi o jednym hoście.' }] },
    { plik: 'zmyslony', pytania: [49, 50, 51, 82], svg: ['warstwy', {
      title: 'Test bez prawdziwego klucza',
      alt: 'Reguła patrzy na odczyt.',
      rows: [{ name: 'klucz produkcyjny', desc: 'trafia do logów i na laptop', tag: 'ryzyko', tone: 'no' }, { name: 'zmyślony klucz', desc: 'ten sam odczyt', tag: 'ten sam alarm', tone: 'ok' }],
      note: 'Nieszkodliwy znacznik zamiast exploita.' }] },
    { plik: 'policja', pytania: [52, 53, 54, 62, 87], svg: ['przeplyw', {
      title: 'Czy to ćwiczenie?',
      alt: 'Dyżurny kierownik widzi atak.',
      steps: [{ code: 'alarm', lines: ['dziwne', 'działanie'], tone: 'no' }, { code: 'telefon', lines: ['white', 'team'], tone: 'net' }, { code: '5 minut', lines: ['jasna', 'odpowiedź'], tone: 'ok' }, { code: 'STOP', lines: ['może powiedzieć', 'każdy'], tone: 'host' }],
      note: 'Ktoś zaufany musi wiedzieć i odebrać.' }] },
    { plik: 'granica', pytania: [55, 56, 57, 97], svg: ['warstwy', {
      title: 'Czego reguła nie zobaczy?',
      alt: 'Reguła z rundy 3.',
      rows: [{ name: 'ZIP w tmp/', desc: 'sprawdzone w labie', tag: 'alarm', tone: 'ok' }, { name: 'ZIP w innym katalogu', desc: 'znana granica', tag: 'cisza', tone: 'no' }, { name: 'następny test', desc: 'inne miejsce i kolejność', tag: 'z datą', tone: 'net' }],
      note: 'Zapisz granicę, zanim znajdzie ją ktoś inny.' }] },
    { plik: 'sekwencja', pytania: [89, 90], svg: ['przeplyw', {
      title: 'Kopia czy kradzież?',
      alt: 'Trzy kroki w 10 minut.',
      steps: [{ code: 'czyta', lines: ['robi to', 'i kopia'], tone: 'net' }, { code: 'pakuje', lines: ['robi to', 'i kopia'], tone: 'net' }, { code: 'wysyła', lines: ['obcy', 'adres'], tone: 'no' }, { code: 'czeka', lines: ['11 minut', 'i reguła milczy'], tone: 'host' }],
      note: 'Odróżnia je adres docelowy.' }] },
    { plik: 'wagi', pytania: [91, 92], svg: ['warstwy', {
      title: '40% czy 33%?',
      alt: 'Runda 1, wagi od 1 do 5.',
      rows: [{ name: 'bez wag', desc: '2 kroki z 5', tag: '40%', tone: 'host' }, { name: 'z wagami', desc: '1 + 4 z 15', tag: '33%', tone: 'net' }, { name: 'brak klucza', desc: 'waga 5', tag: 'to boli', tone: 'no' }],
      note: 'Obok procentu pokaż listę luk.' }] },
    { plik: 'p3', pytania: [86], svg: ['warstwy', {
      title: 'Pogorszone czy nowa luka?',
      alt: 'Porównanie dwóch rund.',
      rows: [{ name: 'przed: tak, po: nie', desc: 'ktoś coś zepsuł', tag: 'pogorszone', tone: 'no' }, { name: 'przed: nie, po: nie', desc: 'nigdy nie działało', tag: 'luka', tone: 'host' }, { name: 'przed: nie, po: tak', desc: 'poprawka pomogła', tag: 'poprawa', tone: 'ok' }],
      note: 'Pogorszenie zwykle ma datę zmiany.' }] },
    { plik: 'cudzy', pytania: [95, 96], svg: ['warstwy', {
      title: 'Jeden cudzy numer czy trzydzieści?',
      alt: 'Krok w API sklepu.',
      rows: [{ name: '1 cudzy numer', desc: 'stary link z maila', tag: 'zapisz', tone: 'ok' }, { name: '10 różnych w 5 min', desc: 'jedno konto', tag: 'alarm', tone: 'no' }],
      note: 'Zdarzenie ma konto, wynik i powód.' }] },
    { plik: 'agenda', pytania: [93, 94], svg: ['przeplyw', {
      title: 'Trzy godziny dla 4 osób',
      alt: 'Poprawka trwa za długo?',
      steps: [{ code: 'krok', lines: ['20 minut', 'z poprawką'], tone: 'net' }, { code: 'za długo', lines: ['na listę', 'i dalej'], tone: 'host' }, { code: 'łańcuch', lines: ['wszystkie kroki', 'po kolei'], tone: 'ok' }, { code: 'koniec', lines: ['sprzątanie', 'i terminy'], tone: 'ok' }],
      note: 'Jedna poprawka nie może zjeść reszty.' }] },
  ],
};
