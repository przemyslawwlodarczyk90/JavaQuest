module.exports = {
  '01': [
    { plik: 'dwaa', pytania: [1, 2, 3, 61, 62], svg: ['warstwy', {
      title: 'Ile osób ma literę A?',
      alt: 'Zadanie: ogłoszenie incydentu.',
      rows: [{ name: 'zero osób A', desc: 'nikt nie ma prawa zdecydować', tag: 'stoi', tone: 'no' }, { name: 'dwie osoby A', desc: 'każda czeka na drugą', tag: 'stoi', tone: 'no' }, { name: 'jedna osoba A', desc: 'decyduje, a zastępca czeka w odwodzie', tag: 'działa', tone: 'ok' }],
      note: 'Wykonawców R może być wielu, A zawsze jedna.' }] },
    { plik: 'dowody', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Dowody bez właściciela',
      alt: 'Serwer usunięto przed zrobieniem kopii.',
      rows: [{ name: 'pierwszy plan', desc: 'R: Darek, A: nikt', tag: 'kopii brak', tone: 'no' }, { name: 'poprawiony plan', desc: 'R: Celina i Darek, A: Ala', tag: 'kopia jest', tone: 'ok' }],
      note: 'Osoba A pilnuje, by kopia powstała przed naprawą.' }] },
    { plik: 'raci', pytania: [7, 8, 9, 63, 64], svg: ['warstwy', {
      title: 'Cztery litery RACI',
      alt: 'Zgłoszenie do urzędu po poprawce.',
      rows: [{ name: 'R wykonuje', desc: 'Ala i Darek piszą zgłoszenie', tag: 'praca', tone: 'ok' }, { name: 'A odpowiada', desc: 'Ewa zatwierdza i wysyła', tag: 'decyzja', tone: 'ok' }, { name: 'C doradza', desc: 'Filip czyta przed wysłaniem', tag: 'przed', tone: 'net' }, { name: 'I dowiaduje się', desc: 'dostaje wiadomość o wyniku', tag: 'po', tone: 'host' }],
      note: 'W pierwszym planie brakowało litery R.' }] },
    { plik: 'nieobecnosc', pytania: [10, 11, 12, 77, 78], svg: ['warstwy', {
      title: 'Ile zadań staje bez jednej osoby?',
      alt: 'Pierwszy plan i plan poprawiony.',
      rows: [{ name: 'bez Ali', desc: 'w pierwszym planie 4', tag: 'teraz 1', tone: 'host' }, { name: 'bez Celiny', desc: 'w pierwszym planie 4', tag: 'teraz 0', tone: 'ok' }, { name: 'bez Darka', desc: 'w pierwszym planie 4', tag: 'teraz 0', tone: 'ok' }, { name: 'bez Ewy', desc: 'w pierwszym planie 3', tag: 'teraz 0', tone: 'ok' }],
      note: 'Usuwaj z macierzy po jednej osobie i licz luki.' }] },
    { plik: 'luka', pytania: [13, 14, 15, 81, 82], svg: ['warstwy', {
      title: 'Ostatnia luka w planie',
      alt: 'Decyzja o wyłączeniu usługi, gdy nie ma Ali.',
      rows: [{ name: 'Ewa, litera A', desc: 'może zdecydować', tag: 'jest', tone: 'ok' }, { name: 'Ala, jedyne R', desc: 'nieobecna, brak danych do decyzji', tag: 'luka', tone: 'no' }, { name: 'Darek, drugie R', desc: 'przygotuje dane zamiast Ali', tag: 'naprawa', tone: 'ok' }],
      note: 'Drugie A dla Darka byłoby nowym błędem.' }] },
    { plik: 'powrot', pytania: [16, 17, 18, 69, 76], svg: ['przeplyw', {
      title: 'Praca wraca do analizy',
      alt: 'Dziennik incydentu z labu.',
      steps: [{ code: '15:30', lines: ['odtworzenie', 'zaczyna się'], tone: 'ok' }, { code: '17:05', lines: ['nieznany proces', 'znów analiza'], tone: 'no' }, { code: '18:15', lines: ['usunięcie', 'drugi raz'], tone: 'host' }, { code: '20:00', lines: ['odtworzenie', 'od nowa'], tone: 'ok' }],
      note: 'Drugi powrót tego dnia. Pierwszy był o 10:20.' }] },
    { plik: 'klasy', pytania: [19, 20, 21, 71, 86], svg: ['warstwy', {
      title: 'Zdarzenie, awaria czy incydent?',
      alt: 'Pytaj o skutek i przyczynę.',
      rows: [{ name: 'skan /wp-login.php', desc: 'nic się nie stało', tag: 'zdarzenie', tone: 'ok' }, { name: 'błąd wdrożenia', desc: 'strona stoi, obcych śladów brak', tag: 'awaria', tone: 'host' }, { name: 'obcy proces na CPU', desc: 'ktoś działa na serwerze', tag: 'incydent', tone: 'no' }],
      note: 'Nowy fakt może zmienić klasę.' }] },
    { plik: 'klucz', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Klucz publiczny przez 20 minut',
      alt: 'Czego nie widać w logach?',
      rows: [{ name: 'użycie klucza', desc: 'CloudTrail od chwili publikacji', tag: 'sprawdzisz', tone: 'ok' }, { name: 'skopiowanie klucza', desc: 'ktoś mógł go tylko zapisać', tag: 'nie widać', tone: 'no' }, { name: 'historia Gita', desc: 'klucz zostaje po usunięciu pliku', tag: 'odwołaj', tone: 'host' }],
      note: 'Brak użycia dziś nie znaczy braku użycia jutro.' }] },
    { plik: 'rodo', pytania: [25, 26, 27, 72, 85], svg: ['warstwy', {
      title: 'Naruszenie danych bez włamania',
      alt: 'RODO pyta o skutek, a nie o hakera.',
      rows: [{ name: 'lista do złej osoby', desc: 'obcy widzi dane klientów', tag: 'oceń', tone: 'no' }, { name: 'płace u kolegi z firmy', desc: 'nie miał prawa ich widzieć', tag: 'oceń', tone: 'no' }, { name: 'alert CPU', desc: 'danych osób nie dotyczy', tag: 'nie teraz', tone: 'ok' }],
      note: 'Wpis do rejestru robisz także przy małym ryzyku.' }] },
    { plik: 'laptop', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Zgubiony laptop',
      alt: 'Co może zrobić znalazca?',
      rows: [{ name: 'wyłączony, zaszyfrowany', desc: 'nie odczyta dysku bez klucza', tag: 'małe ryzyko', tone: 'ok' }, { name: 'odblokowany', desc: 'widzi pliki i pocztę', tag: 'duże ryzyko', tone: 'no' }, { name: 'otwarte sesje', desc: 'działają do odwołania', tag: 'odwołaj', tone: 'host' }],
      note: 'Zapisz, na jakiej podstawie oceniono ryzyko.' }] },
    { plik: 'kanal', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Oszust czyta Wasz czat',
      alt: 'Który kanał jest bezpieczny?',
      rows: [{ name: 'firmowy komunikator', desc: 'oszust ma w nim konto', tag: 'przejęty', tone: 'no' }, { name: 'nowy pokój tamże', desc: 'administrator też go zobaczy', tag: 'niepewny', tone: 'no' }, { name: 'telefony z planu', desc: 'inne konta i inna sieć', tag: 'drugi kanał', tone: 'ok' }],
      note: 'Ustal go przed incydentem.' }] },
    { plik: 'planwiki', pytania: [34, 35, 36, 75, 100], svg: ['warstwy', {
      title: 'Gdzie leży plan?',
      alt: 'Główny serwer jest odcięty.',
      rows: [{ name: 'wiki na serwerze', desc: 'odcięta razem z nim', tag: 'niedostępna', tone: 'no' }, { name: 'wydruk', desc: 'działa bez sieci i hasła', tag: 'dostępny', tone: 'ok' }, { name: 'kopia poza firmą', desc: 'gdy nie ma wstępu do biura', tag: 'dostępna', tone: 'ok' }],
      note: 'Sprawdź dostęp poza siecią firmy.' }] },
    { plik: 'ssh', pytania: [37, 38, 39], svg: ['warstwy', {
      title: '„Tylko sprawdzę” zostawia ślady',
      alt: 'Co zmienia zwykłe logowanie?',
      rows: [{ name: 'logowanie SSH', desc: 'nowe wpisy w logach', tag: 'ślad', tone: 'host' }, { name: 'polecenia', desc: 'dopisują się do historii', tag: 'ślad', tone: 'host' }, { name: 'edycja pliku', desc: 'nowy czas zmiany', tag: 'ślad zatarty', tone: 'no' }],
      note: 'Najpierw zgoda prowadzącego i wpis w dzienniku.' }] },
    { plik: 'kierownik', pytania: [40, 41, 42, 73, 74], svg: ['warstwy', {
      title: 'Kto co robi w incydencie?',
      alt: 'Trzy role, trzy zajęcia.',
      rows: [{ name: 'kierownik', desc: 'cele, zadania, rozmowa z biznesem', tag: 'koordynuje', tone: 'net' }, { name: 'prowadzący technicznie', desc: 'dowody i propozycje działań', tag: 'analizuje', tone: 'ok' }, { name: 'protokolant', desc: 'czas, fakty, decyzje', tag: 'zapisuje', tone: 'host' }],
      note: 'Jedna osoba może łączyć role, jeśli to zapisano.' }] },
    { plik: 'wiem', pytania: [43, 44, 45, 80], svg: ['warstwy', {
      title: 'Trzy rodzaje zdań',
      alt: 'Dziesiąta minuta incydentu.',
      rows: [{ name: 'wiem', desc: 'obcy adres pobierał pliki, jest log', tag: 'fakt', tone: 'ok' }, { name: 'przypuszczam', desc: 'wszedł skradzionym kluczem', tag: 'sprawdź', tone: 'host' }, { name: 'nie wiem', desc: 'logów bazy nikt nie czytał', tag: 'zadanie', tone: 'net' }],
      note: '„Na pewno nic nie wyciekło” nie ma tu dowodu.' }] },
    { plik: 'zamkniecie', pytania: [46, 47, 48, 79, 97, 98], svg: ['warstwy', {
      title: 'Usługa działa. Czy można zamknąć?',
      alt: 'Warunki zamknięcia incydentu.',
      rows: [{ name: 'strona działa', desc: 'klienci mogą kupować', tag: 'za mało', tone: 'host' }, { name: 'klucze i sesje', desc: 'obce dostępy odwołane', tag: 'konieczne', tone: 'ok' }, { name: 'droga wejścia', desc: 'znana albo opisany jej brak', tag: 'konieczna', tone: 'ok' }, { name: 'obserwacja', desc: 'bez nowych śladów', tag: 'konieczna', tone: 'ok' }],
      note: 'Restart nie unieważnia skradzionego klucza.' }] },
    { plik: 'malafirma', pytania: [49, 50, 51, 95, 96], svg: ['warstwy', {
      title: 'Plan dla trzech osób',
      alt: 'Role dopasowane do ludzi.',
      rows: [{ name: 'właścicielka', desc: 'decyzje, klienci, prawo', tag: 'A', tone: 'net' }, { name: 'programista', desc: 'kierowanie, aplikacja, dziennik', tag: 'kilka ról', tone: 'ok' }, { name: 'administrator', desc: 'blokady, dowody, odtworzenie', tag: 'R', tone: 'ok' }, { name: 'firma zewnętrzna', desc: 'gdy podejrzany jest ktoś z zespołu', tag: 'na telefon', tone: 'host' }],
      note: 'Zapisz też, kto kogo zastępuje.' }] },
    { plik: 'prog', pytania: [52, 53, 54, 89, 90], svg: ['warstwy', {
      title: 'Ogłosić czy czekać?',
      alt: 'Dyżurny nie umie wyjaśnić faktu.',
      rows: [{ name: 'ogłoś po 15 minutach', desc: 'pomyłka: kilkanaście minut pracy', tag: 'tanio', tone: 'ok' }, { name: 'czekaj na pewność', desc: 'atak trwa całą noc', tag: 'drogo', tone: 'no' }],
      note: 'Wagę można potem obniżyć.' }] },
    { plik: 'dziennik', pytania: [55, 56, 57, 93, 94], svg: ['warstwy', {
      title: 'Wpis, który da się sprawdzić',
      alt: 'Ta sama chwila, dwa zapisy.',
      rows: [{ name: 'rano wyłączono', desc: 'nie wiadomo kiedy i przez kogo', tag: 'bezużyteczny', tone: 'no' }, { name: '07:16 UTC', desc: 'zgadza się z logami serwera', tag: 'czas', tone: 'ok' }, { name: 'Ala, Celina', desc: 'jedna zdecydowała, druga wykonała', tag: 'osoby', tone: 'ok' }, { name: 'test: 503', desc: 'blokada naprawdę działa', tag: 'dowód', tone: 'ok' }],
      note: 'Pisz od razu, a nie następnego dnia z pamięci.' }] },
    { plik: 'csf', pytania: [65, 66, 67, 68, 87, 88], svg: ['warstwy', {
      title: 'Sześć funkcji CSF 2.0',
      alt: 'Gdzie pasuje dane działanie?',
      rows: [{ name: 'GOVERN', desc: 'budżet i role; nowa w wersji 2.0', tag: 'na co dzień', tone: 'net' }, { name: 'IDENTIFY', desc: 'spis systemów', tag: 'na co dzień', tone: 'net' }, { name: 'PROTECT', desc: 'kopie i podział sieci', tag: 'na co dzień', tone: 'net' }, { name: 'DETECT', desc: 'reguła SIEM', tag: 'w incydencie', tone: 'no' }, { name: 'RESPOND', desc: 'izolacja hosta', tag: 'w incydencie', tone: 'no' }, { name: 'RECOVER', desc: 'odtworzenie usługi', tag: 'w incydencie', tone: 'no' }],
      note: 'Od Rev. 3 z 2025 roku NIST opisuje tak reagowanie.' }] },
    { plik: 'minuty', pytania: [70, 83, 84], svg: ['warstwy', {
      title: 'Na co poszły 24 h 50 min?',
      alt: 'Czas w fazach, razem 1490 minut.',
      rows: [{ name: 'analiza', desc: '195 minut', tag: '13,1%', tone: 'net' }, { name: 'powstrzymanie', desc: '165 minut', tag: '11,1%', tone: 'net' }, { name: 'usunięcie', desc: '255 minut', tag: '17,1%', tone: 'net' }, { name: 'odtworzenie', desc: '875 minut, w tym noc obserwacji', tag: '58,7%', tone: 'host' }],
      note: 'Zapisuj osobno pracę i samą obserwację.' }] },
  ],
};
