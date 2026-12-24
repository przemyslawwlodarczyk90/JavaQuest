module.exports = {
  '01': [
    { plik: 'luka', pytania: [1, 2, 3, 61, 66, 83, 84, 94], svg: ['przeplyw', {
      title: 'Kto miał dysk E2?',
      alt: 'Każde przekazanie potrzebuje wpisu.',
      steps: [{ code: 'Celina', lines: ['oddaje', 'Darkowi'], tone: 'ok' }, { code: 'Darek', lines: ['oddaje', 'komu?'], tone: 'no' }, { code: 'sejf', lines: ['oddaje', 'Filipowi'], tone: 'ok' }, { code: 'korekta', lines: ['nowy wpis ze', 'źródłem'], tone: 'net' }],
      note: 'Skrót dysku był zgodny, brakowało tylko podpisu.' }] },
    { plik: 'skrot', pytania: [4, 5, 6, 55, 56, 57, 64, 67], svg: ['warstwy', {
      title: 'Co mówi skrót, a czego nie?',
      alt: 'Ten sam SHA-256.',
      rows: [{ name: 'bajty', desc: 'takie same jak przy pobraniu', tag: 'mówi', tone: 'ok' }, { name: 'prawda', desc: 'plik mógł być podrobiony wcześniej', tag: 'nie mówi', tone: 'no' }, { name: 'zegar', desc: 'godzina w pliku może być zła', tag: 'nie mówi', tone: 'no' }, { name: 'osoba', desc: 'skrót nie zna nikogo', tag: 'nie mówi', tone: 'no' }],
      note: 'Dlatego szukaj drugiego, niezależnego źródła.' }] },
    { plik: 'zegary', pytania: [7, 8, 9, 68, 69, 85, 86], svg: ['warstwy', {
      title: 'Odejmij to, o ile zegar spieszył',
      alt: 'Trzy źródła z labu.',
      rows: [{ name: 'serwer WWW, 06:04:45', desc: 'zegar dobry', tag: '06:04:45', tone: 'ok' }, { name: 'SRV-WEB1, 07:05:12', desc: 'minus 60 minut', tag: '06:05:12', tone: 'host' }, { name: 'laptop, 07:13:31', desc: 'minus 67 minut', tag: '06:06:31', tone: 'host' }],
      note: 'Oryginalnych godzin nie zmieniaj, dopisz nową kolumnę.' }] },
    { plik: 'lancuch', pytania: [10, 11, 12, 73, 74, 79, 80], svg: ['przeplyw', {
      title: 'Poprawka, która psuje resztę',
      alt: 'Każdy wiersz zna skrót poprzedniego.',
      steps: [{ code: 'wiersz 7', lines: ['ten sam', 'skrót'], tone: 'ok' }, { code: 'wiersz 8', lines: ['ktoś', 'poprawił'], tone: 'no' }, { code: 'wiersz 9', lines: ['też inny', 'skrót'], tone: 'no' }, { code: 'kopia', lines: ['stary skrót', 'gdzie indziej'], tone: 'net' }],
      note: 'Tak samo działają commity w Git.' }] },
    { plik: 'ulotne', pytania: [13, 14, 15, 62], svg: ['warstwy', {
      title: 'Co zniknie po wyłączeniu?',
      alt: 'Zbieraj od góry.',
      rows: [{ name: 'pamięć i procesy', desc: 'sekundy, minuty', tag: 'znika', tone: 'no' }, { name: 'połączenia', desc: 'sekundy, minuty', tag: 'znika', tone: 'no' }, { name: '/tmp w pamięci', desc: 'do restartu', tag: 'znika', tone: 'host' }, { name: 'logi na dysku', desc: 'do rotacji', tag: 'godziny, dni', tone: 'net' }, { name: 'dysk', desc: 'lata', tag: 'zostaje', tone: 'ok' }],
      note: 'Gdy pamięci nie ma, sprawdź EDR i drugi host.' }] },
    { plik: 'szkoda', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Dowód czy pliki ludzi?',
      alt: 'Trwa szyfrowanie udziału.',
      rows: [{ name: 'zrzut przez 40 minut', desc: 'kolejne pliki giną', tag: 'nie teraz', tone: 'no' }, { name: 'odcięcie udziału', desc: 'sekundy, pamięć zostaje', tag: 'najpierw', tone: 'ok' }, { name: 'zrzut pamięci', desc: 'zaraz po odcięciu', tag: 'potem', tone: 'net' }],
      note: 'Zapisz, kto i dlaczego tak zdecydował.' }] },
    { plik: 'kopia', pytania: [19, 20, 21, 70, 88], svg: ['przeplyw', {
      title: 'Oryginał do sejfu, praca na kopii',
      alt: 'Bezpieczna kolejność.',
      steps: [{ code: 'dysk', lines: ['blokada', 'zapisu'], tone: 'ok' }, { code: 'obraz', lines: ['kopia', 'i skrót'], tone: 'ok' }, { code: 'oryginał', lines: ['zamknięty', 'w sejfie'], tone: 'net' }, { code: 'badanie', lines: ['tylko na', 'kopii'], tone: 'ok' }],
      note: 'Kopię można zepsuć i zrobić od nowa.' }] },
    { plik: 'strefa', pytania: [22, 23, 24, 77], svg: ['warstwy', {
      title: 'Ta sama godzina, dwa momenty',
      alt: '10:00 w logu bez strefy, zimą.',
      rows: [{ name: 'czas polski', desc: 'UTC+1', tag: '09:00 UTC', tone: 'host' }, { name: 'czas irlandzki', desc: 'UTC+0', tag: '10:00 UTC', tone: 'net' }, { name: 'zapis z +01:00', desc: 'nie trzeba zgadywać', tag: 'jeden moment', tone: 'ok' }],
      note: 'W logach aplikacji pisz UTC z milisekundami.' }] },
    { plik: 'obok', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Skrót obok pliku',
      alt: 'Kto może zmienić oba?',
      rows: [{ name: 'ten sam katalog', desc: 'zmień plik, policz nowy skrót', tag: 'zgadza się', tone: 'no' }, { name: 'dziennik sprawy', desc: 'stary skrót zostaje', tag: 'nie pasuje', tone: 'ok' }],
      note: 'Kontrola działa, gdy skrót leży gdzie indziej.' }] },
    { plik: 'telefon', pytania: [28, 29, 30, 89, 90], svg: ['warstwy', {
      title: 'Pytanie wyznacza granicę',
      alt: 'Potrzebny jeden kod logowania.',
      rows: [{ name: 'cały telefon', desc: 'zdjęcia i rozmowy', tag: 'za dużo', tone: 'no' }, { name: 'jeden kod', desc: 'to, o co pytano', tag: 'wystarczy', tone: 'ok' }, { name: 'zbadaj serwer', desc: 'kiedy koniec?', tag: 'złe pytanie', tone: 'host' }],
      note: 'Najpierw pytanie i podstawa prawna.' }] },
    { plik: 'sektory', pytania: [31, 32, 33, 76, 93], svg: ['warstwy', {
      title: 'Zera zamiast danych',
      alt: 'Trzech procent dysku nie odczytano.',
      rows: [{ name: 'rozmiar obrazu', desc: 'taki sam jak dysku', tag: 'myli', tone: 'host' }, { name: 'zakres bez odczytu', desc: 'wpisano zera', tag: 'brak danych', tone: 'no' }, { name: 'raport', desc: 'podaje numery sektorów', tag: 'uczciwy', tone: 'ok' }],
      note: 'Brak pliku w obrazie to nie dowód, że go nie było.' }] },
    { plik: 'rotacja', pytania: [34, 35, 36, 81, 82], svg: ['warstwy', {
      title: 'Co zniknie pierwsze?',
      alt: 'Logi z krótką rotacją i duży dysk.',
      rows: [{ name: 'ekran i zegar', desc: 'sekundy pracy', tag: '1', tone: 'ok' }, { name: 'pamięć', desc: 'znika po wyłączeniu', tag: '2', tone: 'ok' }, { name: 'logi', desc: 'znikną po rotacji', tag: '3', tone: 'host' }, { name: 'obraz dysku', desc: 'trwa godzinami, dysk poczeka', tag: '4', tone: 'net' }],
      note: 'Decyduje czas życia, a nie wielkość.' }] },
    { plik: 'hipoteza', pytania: [37, 38, 39, 97, 98], svg: ['warstwy', {
      title: 'Szukaj dowodu przeciw sobie',
      alt: 'Teza: Bartek zrobił to celowo.',
      rows: [{ name: 'pasujący ślad', desc: 'zawsze się jakiś znajdzie', tag: 'mało mówi', tone: 'host' }, { name: 'ten sam błąd u innych', desc: 'znana biblioteka', tag: 'osłabia', tone: 'ok' }, { name: 'ukryte zmiany, logi', desc: 'ktoś zacierał ślady', tag: 'wspiera', tone: 'no' }],
      note: 'Teza, która przetrwa próbę obalenia, jest mocniejsza.' }] },
    { plik: 'wersje', pytania: [40, 41, 42, 75], svg: ['warstwy', {
      title: 'Dwie osoby, dwa wyniki',
      alt: 'Co musi być takie samo?',
      rows: [{ name: 'kopia', desc: 'ten sam skrót', tag: 'sprawdź', tone: 'ok' }, { name: 'wersja narzędzia', desc: 'inna czyta inaczej', tag: 'różnica', tone: 'no' }, { name: 'ustawienia', desc: 'strefa, filtr, zakres', tag: 'sprawdź', tone: 'host' }],
      note: 'Zapisuj wersję razem z wynikiem.' }] },
    { plik: 'hold', pytania: [43, 44, 45, 71], svg: ['przeplyw', {
      title: 'Automat usunie dowód',
      alt: 'Poczta z retencją 30 dni.',
      steps: [{ code: 'dzień 0', lines: ['atak', 'na firmę'], tone: 'no' }, { code: 'dzień 30', lines: ['automat', 'usuwa'], tone: 'no' }, { code: 'dzień 60', lines: ['sprawa', 'nadal trwa'], tone: 'host' }, { code: 'legal hold', lines: ['usuwanie', 'wstrzymane'], tone: 'ok' }],
      note: 'Wstrzymaj usuwanie na początku sprawy.' }] },
    { plik: 'slad', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Badający też zostawia ślad',
      alt: 'Obcy program w pamięci.',
      rows: [{ name: 'nazwa', desc: 'oszust może ją skopiować', tag: 'za mało', tone: 'no' }, { name: 'dziennik', desc: 'godzina i wersja narzędzia', tag: 'pasuje', tone: 'ok' }, { name: 'skrót', desc: 'jest na liście znanych', tag: 'potwierdza', tone: 'ok' }],
      note: 'Swoje działania zapisuj od razu.' }] },
    { plik: 'edytor', pytania: [49, 50, 51, 87, 91], svg: ['warstwy', {
      title: 'Gdzie jest różnica?',
      alt: 'Skrót kopii się nie zgadza.',
      rows: [{ name: 'na końcu', desc: 'plik był nadal dopisywany', tag: 'dłuższy', tone: 'net' }, { name: 'w każdym wierszu', desc: 'edytor zmienił końce wierszy', tag: 'LF i CRLF', tone: 'host' }, { name: 'jedna godzina', desc: '06:05 zmieniono na 06:25', tag: 'zbadaj', tone: 'no' }, { name: 'brak końca', desc: 'kopia się urwała', tag: 'mniej bajtów', tone: 'host' }],
      note: 'W każdym wypadku wróć do dobrej kopii.' }] },
    { plik: 'wieczor', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Wpis z pamięci',
      alt: 'Kiedy oddano dysk?',
      rows: [{ name: 'wieczorem', desc: 'chyba po czternastej', tag: 'niepewne', tone: 'no' }, { name: 'rejestr wejść', desc: 'ma własny zegar', tag: 'źródło', tone: 'ok' }, { name: 'korekta', desc: 'około 16:10 i skąd to wiadomo', tag: 'uczciwa', tone: 'ok' }],
      note: 'Zapisuj w chwili przekazania.' }] },
    { plik: 'migawka', pytania: [58, 59, 60, 95, 96], svg: ['warstwy', {
      title: 'Migawka bez numeru',
      alt: 'Dowód w chmurze.',
      rows: [{ name: 'nazwa i data', desc: 'podobne mają inne migawki', tag: 'za mało', tone: 'no' }, { name: 'ID, konto, region', desc: 'dokładnie jedna migawka', tag: 'dowód', tone: 'ok' }, { name: 'osobne konto', desc: 'oszust jej nie usunie', tag: 'bezpieczna', tone: 'ok' }],
      note: 'ID zastępuje numer seryjny dysku.' }] },
    { plik: 'minimum', pytania: [65, 99, 100], svg: ['warstwy', {
      title: 'Pięć rzeczy zawsze',
      alt: 'Nawet przy zwykłej awarii.',
      rows: [{ name: 'czas i osoba', desc: 'kto i kiedy', tag: 'minuta', tone: 'ok' }, { name: 'polecenie', desc: 'dokładnie to, co wpisano', tag: 'minuta', tone: 'ok' }, { name: 'skrót i kopia', desc: 'poza serwerem', tag: 'minuty', tone: 'ok' }, { name: 'możliwa sprawa karna', desc: 'świadek, plomby, prawnik', tag: 'dodatkowo', tone: 'host' }],
      note: 'Awaria może się później okazać włamaniem.' }] },
    { plik: 'wolne', pytania: [72], svg: ['warstwy', {
      title: 'Skasowany nie znaczy usunięty',
      alt: 'Dwa rodzaje kopii.',
      rows: [{ name: 'kopia plików', desc: 'bierze tylko to, co widać', tag: 'bez skasowanych', tone: 'no' }, { name: 'kopia bit po bicie', desc: 'także wolne miejsce', tag: 'ze skasowanymi', tone: 'ok' }],
      note: 'Dane leżą tam, dopóki coś ich nie nadpisze.' }] },
    { plik: 'abc', pytania: [92], svg: ['warstwy', {
      title: 'Trzy znane początki skrótów',
      alt: 'Szybki test własnego programu.',
      rows: [{ name: 'ba7816bf', desc: 'SHA-256 tekstu abc', tag: 'dobry wynik', tone: 'ok' }, { name: 'e3b0c442', desc: 'SHA-256 pustego pliku', tag: 'nic nie czytasz', tone: 'no' }, { name: 'd41d8cd9', desc: 'MD5 pustego pliku', tag: 'zły algorytm', tone: 'no' }],
      note: 'e3b0c442 często zdradza pustą kopię.' }] },
  ],
};
