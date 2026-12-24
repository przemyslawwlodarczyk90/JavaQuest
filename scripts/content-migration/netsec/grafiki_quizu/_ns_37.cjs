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
  '02': [
    { plik: 'success', pytania: [1, 2, 3, 25, 26, 27, 68, 78], svg: ['warstwy', {
      title: 'Co znaczy success?',
      alt: 'Panel Caldery i SIEM.',
      rows: [{ name: 'success, jest alarm', desc: 'krok działał', tag: 'wykryty', tone: 'ok' }, { name: 'success, brak alarmu', desc: 'krok działał', tag: 'niewykryty', tone: 'no' }, { name: 'błąd', desc: 'krok się nie wykonał', tag: 'brak próby', tone: 'host' }],
      note: 'Caldera nie wie, co zobaczyła obrona.' }] },
    { plik: 'tar', pytania: [4, 5, 6, 66, 67, 69], svg: ['warstwy', {
      title: 'zip, 7z i tar',
      alt: 'Spakowanie dokumentów.',
      rows: [{ name: 'reguła na programy', desc: 'zna zip i 7z, a był tar', tag: 'cisza', tone: 'no' }, { name: 'reguła na plik', desc: 'powstał plik .tgz', tag: 'alarm', tone: 'ok' }],
      note: 'Przed poprawką 3 z 5 technik, po poprawkach 5 z 5.' }] },
    { plik: 'daty', pytania: [7, 8, 9, 46, 47, 48], svg: ['warstwy', {
      title: 'Plik z 2020 roku',
      alt: 'Kto zmienił datę i gdzie?',
      rows: [{ name: 'autostart', desc: 'program podał starą datę', tag: 'alarm', tone: 'no' }, { name: 'kopia przez rsync', desc: 'zachowuje stare daty', tag: 'cisza', tone: 'ok' }],
      note: 'Reguła na cały system zasypałaby alarmami.' }] },
    { plik: 'sprzatanie', pytania: [10, 11, 12, 70, 71, 74, 93], svg: ['przeplyw', {
      title: 'Finished to nie koniec',
      alt: 'Co jest na hoście?',
      steps: [{ code: 'kroki', lines: ['2 pliki', 'i agent'], tone: 'no' }, { code: 'sprzątanie', lines: ['usuwa', '2 pliki'], tone: 'net' }, { code: 'agent', lines: ['nadal', 'pyta'], tone: 'no' }, { code: 'stop', lines: ['zatrzymaj', 'agenta'], tone: 'ok' }],
      note: 'Sprawdź host, a nie tylko panel.' }] },
    { plik: 'agent', pytania: [13, 14, 15, 63, 79], svg: ['przeplyw', {
      title: 'Masz dla mnie polecenie?',
      alt: 'Agent tydzień po teście.',
      steps: [{ code: 'agent', lines: ['pyta co', 'kilka sekund'], tone: 'host' }, { code: 'serwer', lines: ['ktoś go', 'przejmuje'], tone: 'no' }, { code: 'polecenie', lines: ['trafia', 'na host'], tone: 'no' }, { code: 'migawka', lines: ['agenta', 'już nie ma'], tone: 'ok' }],
      note: 'Zapomniany agent to gotowe wejście.' }] },
    { plik: 'panel', pytania: [16, 17, 18, 72], svg: ['warstwy', {
      title: 'Kto może wydawać polecenia?',
      alt: 'Panel Caldery.',
      rows: [{ name: 'hasło admin, cała firma', desc: 'znają je wszyscy', tag: 'każdy', tone: 'no' }, { name: 'własne hasło, w firmie', desc: 'można je zgadywać', tag: 'ryzyko', tone: 'host' }, { name: 'własne hasło, lokalnie', desc: 'port niewidoczny z firmy', tag: 'tylko Ty', tone: 'ok' }],
      note: 'Tryb insecure tylko w odciętym labie.' }] },
    { plik: 'cve', pytania: [19, 20, 21, 73], svg: ['przeplyw', {
      title: 'Luka w narzędziu do testów',
      alt: 'Serwer Caldera 4.2.0.',
      steps: [{ code: 'obcy', lines: ['wysyła', 'żądanie'], tone: 'no' }, { code: 'serwer', lines: ['uruchamia', 'jego kod'], tone: 'no' }, { code: 'agenci', lines: ['słuchają', 'serwera'], tone: 'host' }, { code: 'aktualna', lines: ['wersja', 'przed startem'], tone: 'ok' }],
      note: 'Lab też trzeba aktualizować.' }] },
    { plik: 'sandcat', pytania: [22, 23, 24, 77], svg: ['warstwy', {
      title: 'Co zostaje po zmianie nazwy?',
      alt: 'Plik agenta ma nową nazwę.',
      rows: [{ name: 'nazwa sandcat', desc: 'zniknęła', tag: 'cisza', tone: 'no' }, { name: 'odczyt klucza', desc: 'nadal jest', tag: 'alarm', tone: 'ok' }, { name: 'zapis w autostarcie', desc: 'nadal jest', tag: 'alarm', tone: 'ok' }],
      note: 'Napastnik i tak użyje innego programu.' }] },
    { plik: 'profil', pytania: [28, 29, 30, 43, 44, 45], svg: ['warstwy', {
      title: '120 gotowych kroków',
      alt: 'Przeczytaj, zanim uruchomisz.',
      rows: [{ name: 'odczytaj nazwę', desc: 'niczego nie zmienia', tag: 'zostaw', tone: 'ok' }, { name: 'zmień zaporę', desc: 'odcina host', tag: 'usuń', tone: 'no' }, { name: 'zakończ java', desc: 'zatrzymuje sklep', tag: 'usuń', tone: 'no' }],
      note: 'Małe konto agenta ogranicza skutki pomyłki.' }] },
    { plik: 'izolacja', pytania: [31, 32, 33, 75, 87], svg: ['przeplyw', {
      title: 'Czy lab jest zamknięty?',
      alt: 'Trzy próby przed startem.',
      steps: [{ code: 'trasa', lines: ['nie ma', 'drogi'], tone: 'ok' }, { code: 'DNS', lines: ['nie zna', 'nazw'], tone: 'ok' }, { code: 'curl', lines: ['kod', '000'], tone: 'ok' }, { code: 'foldery', lines: ['wspólne', 'wyłączone'], tone: 'host' }],
      note: 'Tutaj błąd jest dobrym wynikiem.' }] },
    { plik: 'dziesiec', pytania: [34, 35, 36], svg: ['warstwy', {
      title: '10 alarmów i 5 kroków',
      alt: 'Przykład: każdy krok dwa razy.',
      rows: [{ name: '5 technik po 2 alarmy', desc: 'policz techniki', tag: '5 z 5', tone: 'ok' }, { name: '1 technika, 10 alarmów', desc: 'cztery bez alarmu', tag: '1 z 5', tone: 'no' }],
      note: 'Ta sama liczba alarmów, inny wynik.' }] },
    { plik: 'milczy', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Agent się nie zgłasza',
      alt: 'Serwer działa.',
      steps: [{ code: 'log', lines: ['co pisze', 'agent?'], tone: 'net' }, { code: 'adres', lines: ['czy to ten', 'serwer?'], tone: 'host' }, { code: 'procesor', lines: ['czy plik', 'pasuje?'], tone: 'host' }, { code: 'grupa', lines: ['agent', 'na liście'], tone: 'ok' }],
      note: 'Zacznij od loga agenta.' }] },
    { plik: 'zakres', pytania: [40, 41, 42, 95, 96], svg: ['warstwy', {
      title: 'Lab, jeden host, reszta',
      alt: 'Droga na produkcję.',
      rows: [{ name: 'lab', desc: 'cały profil', tag: 'jest zgoda', tone: 'ok' }, { name: 'nieważny host', desc: 'kilka odczytów', tag: 'nowa zgoda', tone: 'host' }, { name: 'cała produkcja', desc: 'cały profil', tag: 'nie', tone: 'no' }],
      note: 'Noc nie zmienia zakresu zgody.' }] },
    { plik: 'soc', pytania: [49, 50, 51, 91, 92], svg: ['warstwy', {
      title: 'Kto wie o ćwiczeniu?',
      alt: 'SOC odizolował host.',
      rows: [{ name: 'SOC', desc: 'zrobił to, co powinien', tag: 'to też wynik', tone: 'ok' }, { name: 'prowadzący', desc: 'dalej czy stop?', tag: 'decyduje', tone: 'net' }, { name: 'koniec', desc: 'cofnij wyjątki, powiedz SOC', tag: 'znów prawdziwe', tone: 'no' }],
      note: 'Ktoś musi umieć powiedzieć: to my.' }] },
    { plik: 'plan', pytania: [52, 53, 54, 76], svg: ['warstwy', {
      title: 'Czyj to plan?',
      alt: 'Firma ma Linuksa w chmurze.',
      rows: [{ name: 'grupa z atakiem na AD', desc: 'nie ma czego atakować', tag: 'odrzuć', tone: 'no' }, { name: 'odczyt klucza SSH', desc: 'masz takie serwery', tag: 'weź', tone: 'ok' }, { name: 'klucz do chmury', desc: 'masz takie konto', tag: 'weź', tone: 'ok' }],
      note: 'Do jednej techniki wystarczy mały test.' }] },
    { plik: 'wersja', pytania: [55, 56, 57, 97, 98], svg: ['warstwy', {
      title: '67% czy 75%?',
      alt: 'Grudzień: 16 z 24 technik.',
      rows: [{ name: 'styczeń, 20 technik', desc: '12 wykrytych', tag: '60%', tone: 'host' }, { name: 'grudzień, te same 20', desc: '15 wykrytych', tag: '75%', tone: 'ok' }, { name: 'grudzień, 4 nowe', desc: '1 wykryta', tag: '25%', tone: 'no' }],
      note: 'Porównuj ten sam zestaw i tę samą wersję.' }] },
    { plik: 'hasla', pytania: [58, 59, 60, 99], svg: ['warstwy', {
      title: 'Raport, który sam wycieka',
      alt: 'Krok wypisał plik konfiguracji.',
      rows: [{ name: 'prawdziwe hasło', desc: 'trafia do raportu', tag: 'wymień je', tone: 'no' }, { name: 'zmyślone hasło', desc: 'ten sam ślad w logu', tag: 'bez szkody', tone: 'ok' }],
      note: 'Reguła nie wie, które jest prawdziwe.' }] },
    { plik: 'slownik', pytania: [61, 64, 65, 80], svg: ['przeplyw', {
      title: 'Od kroku do operacji',
      alt: 'Słowa z Caldery.',
      steps: [{ code: 'zdolność', lines: ['jeden', 'krok'], tone: 'net' }, { code: 'profil', lines: ['kilka', 'kroków'], tone: 'net' }, { code: 'planer', lines: ['wybiera', 'następny'], tone: 'host' }, { code: 'operacja', lines: ['profil', 'na hostach'], tone: 'ok' }],
      note: 'Zdolność ma numer techniki.' }] },
    { plik: 'curl', pytania: [81, 82], svg: ['warstwy', {
      title: 'Obcy skrypt czy znacznik?',
      alt: 'Ten sam test bez ryzyka.',
      rows: [{ name: 'pobierz i uruchom', desc: 'jutro może robić co innego', tag: 'obcy kod', tone: 'no' }, { name: 'echo do pliku', desc: 'sh i nowy plik', tag: 'ten sam ślad', tone: 'ok' }],
      note: 'Zapisz własny znacznik i jego sprzątanie.' }] },
    { plik: 'granice', pytania: [83, 84, 88], svg: ['warstwy', {
      title: 'Co naprawdę zatrzyma zły krok?',
      alt: 'Trzy zabezpieczenia.',
      rows: [{ name: 'lista zakazanych słów', desc: 'skrypt je ukryje', tag: 'sito', tone: 'host' }, { name: 'małe konto i sieć', desc: 'nie ma dokąd wyjść', tag: 'granica', tone: 'ok' }, { name: 'migawka', desc: 'cofa także nieznane', tag: 'powrót', tone: 'ok' }],
      note: 'Czytanie poleceń i tak jest potrzebne.' }] },
    { plik: 'procent', pytania: [85, 86], svg: ['warstwy', {
      title: 'Osiem kroków, siedem prób',
      alt: 'Gdzie giną techniki?',
      rows: [{ name: 'wykonane', desc: '1 z 8 się nie udał', tag: '7', tone: 'net' }, { name: 'zdarzenie', desc: '5 z 7', tag: '71%', tone: 'ok' }, { name: 'alarm', desc: '3 z 7', tag: '43%', tone: 'host' }, { name: 'reakcja', desc: '2 z 7', tag: '29%', tone: 'no' }],
      note: 'Dwie techniki mają dane, a nie mają reguły.' }] },
    { plik: 'klucze', pytania: [89, 90], svg: ['warstwy', {
      title: 'Kto może czytać klucz?',
      alt: 'Reguła z listą dozwolonych.',
      rows: [{ name: 'sshd, ssh-agent', desc: 'ich zwykła praca', tag: 'cisza', tone: 'ok' }, { name: 'program wdrożeń', desc: 'sprawdź na prawdziwym', tag: 'cisza', tone: 'ok' }, { name: 'cat, agent, inne', desc: 'nie ma ich na liście', tag: 'alarm', tone: 'no' }],
      note: 'Nazwa agenta nie ma tu znaczenia.' }] },
    { plik: 'limit', pytania: [94], svg: ['przeplyw', {
      title: 'Test, który umie przestać',
      alt: 'Limit 5 minut.',
      steps: [{ code: 'start', lines: ['operacja', 'przez API'], tone: 'net' }, { code: 'pytaj', lines: ['czy już', 'koniec?'], tone: 'host' }, { code: 'koniec', lines: ['porównaj', 'z alarmami'], tone: 'ok' }, { code: '5 minut', lines: ['test pada', 'z powodem'], tone: 'no' }],
      note: 'Bez limitu CI czekałoby do rana.' }] },
    { plik: 'spray', pytania: [100], svg: ['warstwy', {
      title: '10 kont, 10 pomyłek',
      alt: 'Jedno hasło, jeden adres.',
      rows: [{ name: 'patrz na konto', desc: '1 zła próba', tag: 'zwykła pomyłka', tone: 'host' }, { name: 'patrz na adres', desc: '10 kont w chwilę', tag: 'alarm', tone: 'no' }],
      note: 'Licz różne konta z jednego adresu.' }] },
  ],
};
