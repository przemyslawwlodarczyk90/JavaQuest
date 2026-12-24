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
  '02': [
    { plik: 'kopia', pytania: [1, 2, 3, 61, 63, 64, 85], svg: ['warstwy', {
      title: 'Kopia plików i obraz dysku',
      alt: 'Skasowana lista klientów z labu.',
      rows: [{ name: 'kopia plików', desc: 'raport.txt, foto.jpg', tag: '2 pliki', tone: 'host' }, { name: 'obraz dysku', desc: 'także _ista.csv, skasowana', tag: '3 pliki', tone: 'ok' }, { name: 'odzyskano', desc: 'nagłówek i 40 klientów', tag: '41 wierszy', tone: 'ok' }],
      note: 'Zwykła kopia bierze tylko to, co jest na liście.' }] },
    { plik: 'spis', pytania: [4, 5, 6, 75], svg: ['warstwy', {
      title: 'Co zostaje po skasowaniu?',
      alt: 'Dwa systemy plików.',
      rows: [{ name: 'FAT16', desc: 'nazwa bez pierwszej litery i dane', tag: 'odzyskasz plik', tone: 'ok' }, { name: 'ext4', desc: 'dane bez nazwy i położenia', tag: 'odzyskasz tekst', tone: 'host' }, { name: 'SSD z TRIM', desc: 'dysk czyści wolne bloki', tag: 'może nic', tone: 'no' }],
      note: 'Na ext4 podaj w raporcie sektor, a nie nazwę.' }] },
    { plik: 'przerwa', pytania: [7, 8, 9, 65, 71, 81, 82, 99], svg: ['warstwy', {
      title: 'Miejsca, których nikt nie pokazuje',
      alt: 'Dysk labu, 98 304 sektory.',
      rows: [{ name: '0 do 2047', desc: 'przed pierwszą partycją', tag: 'sprawdź', tone: 'host' }, { name: '2048 do 34815', desc: 'FAT16', tag: 'partycja', tone: 'ok' }, { name: '34816 do 40959', desc: '6144 sektory, ukryty napis', tag: '3 MiB', tone: 'no' }, { name: '40960 do 90111', desc: 'Linux', tag: 'partycja', tone: 'ok' }, { name: '90112 do 98303', desc: 'za ostatnią partycją', tag: 'sprawdź', tone: 'host' }],
      note: 'Żaden program plików nie pokaże tych przerw.' }] },
    { plik: 'mount', pytania: [10, 11, 12, 67, 68, 76, 89, 90], svg: ['warstwy', {
      title: 'Tylko podłączyłem dysk',
      alt: 'Skrót przed i po, wykonano samo ls.',
      rows: [{ name: 'zwykłe montowanie', desc: 'czas, licznik, dziennik', tag: '120 bajtów', tone: 'no' }, { name: 'samo ro', desc: 'ext4 może odtworzyć dziennik', tag: 'ryzyko', tone: 'host' }, { name: 'ro,noload', desc: 'nic nie zapisano', tag: 'bez zmian', tone: 'ok' }],
      note: 'Fizyczny dysk podłącz przez blokadę zapisu.' }] },
    { plik: 'e01', pytania: [13, 14, 15, 62, 69], svg: ['przeplyw', {
      title: 'Trzy zepsute bajty',
      alt: 'Weryfikacja E01.',
      steps: [{ code: 'E01', lines: ['suma dla', 'każdego bloku'], tone: 'ok' }, { code: 'kopiowanie', lines: ['3 bajty', 'inne'], tone: 'no' }, { code: 'ewfverify', lines: ['wynik', 'FAILURE'], tone: 'no' }, { code: 'druga kopia', lines: ['wynik', 'SUCCESS'], tone: 'ok' }],
      note: 'Badaj tylko obraz, który przeszedł kontrolę.' }] },
    { plik: 'na', pytania: [16, 17, 18, 70, 100], svg: ['warstwy', {
      title: 'Skrót, którego nie ma',
      alt: 'ewfinfo na obrazie z labu.',
      rows: [{ name: 'polecenie', desc: 'poproszono o SHA-256', tag: 'sugeruje tak', tone: 'host' }, { name: 'pole w E01', desc: 'SHA-256', tag: 'N/A', tone: 'no' }, { name: 'dziennik sprawy', desc: 'pełny SHA-256', tag: 'zapisz', tone: 'ok' }],
      note: 'Sprawdź wynik, zamiast ufać opcji.' }] },
    { plik: 'trim', pytania: [19, 20, 21, 73, 95, 96], svg: ['przeplyw', {
      title: 'Dysk sprząta sam',
      alt: 'Skasowany plik na SSD.',
      steps: [{ code: 'kasowanie', lines: ['plik znika', 'z listy'], tone: 'host' }, { code: 'TRIM', lines: ['te bloki', 'są wolne'], tone: 'host' }, { code: 'SSD', lines: ['czyści je', 'po cichu'], tone: 'no' }, { code: 'raport', lines: ['nie znaleziono,', 'a nie: nie było'], tone: 'ok' }],
      note: 'Zapytaj, czy ślad miał szansę przetrwać.' }] },
    { plik: 'bitlocker', pytania: [22, 23, 24, 93, 94], svg: ['warstwy', {
      title: 'Laptop włączony, klucza brak',
      alt: 'Dysk z BitLockerem.',
      rows: [{ name: 'teraz', desc: 'klucz jest w pamięci', tag: 'dane czytelne', tone: 'ok' }, { name: 'po wyłączeniu', desc: 'klucz znika z pamięci', tag: 'losowe bajty', tone: 'no' }, { name: 'AD, Entra, sejf', desc: 'firma może mieć klucz', tag: 'sprawdź', tone: 'net' }],
      note: 'Najpierw znajdź klucz, potem wyłączaj.' }] },
    { plik: 'minuta', pytania: [25, 26, 27, 97, 98], svg: ['warstwy', {
      title: 'Za szybko, żeby było dobrze',
      alt: 'Ile trwa obraz?',
      rows: [{ name: '3 GB z 500 GB', desc: 'po minucie', tag: 'urwany', tone: 'no' }, { name: '2 TB przy 180 MB/s', desc: 'około 3 godzin', tag: 'sam obraz', tone: 'host' }, { name: 'z weryfikacją', desc: 'około 6 godzin', tag: 'razem', tone: 'host' }, { name: 'triage', desc: 'logi, pamięć, główne ślady', tag: 'minuty', tone: 'ok' }],
      note: 'Porównaj liczbę sektorów obrazu i dysku.' }] },
    { plik: 'miniatury', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Kto dodał te pliki?',
      alt: 'Miniatury na badanym dysku.',
      rows: [{ name: 'przed przejęciem', desc: 'działał użytkownik', tag: 'dowód', tone: 'ok' }, { name: 'po przejęciu', desc: 'działał Eksplorator analityka', tag: 'ślad badania', tone: 'no' }],
      note: 'Nie kasuj ich, tylko opisz.' }] },
    { plik: 'polowa', pytania: [31, 32, 33, 72], svg: ['przeplyw', {
      title: 'Połowa pliku jest obca',
      alt: 'Klastry skasowanego zdjęcia.',
      steps: [{ code: 'klaster 1', lines: ['dane', 'zdjęcia'], tone: 'ok' }, { code: 'klaster 2', lines: ['dane', 'zdjęcia'], tone: 'ok' }, { code: 'klaster 3', lines: ['nowy', 'plik'], tone: 'no' }, { code: 'klaster 4', lines: ['nowy', 'plik'], tone: 'no' }],
      note: 'Raport podaje, gdzie kończy się prawdziwa treść.' }] },
    { plik: 'tensam', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Obraz zapisany na dowodzie',
      alt: 'Wolne miejsce to nie puste miejsce.',
      rows: [{ name: 'przed', desc: 'skasowane pliki nadal leżą', tag: 'do odzyskania', tone: 'ok' }, { name: 'zapis 40 GB', desc: 'przykrył część z nich', tag: 'stracone', tone: 'no' }, { name: 'usunięcie obrazu', desc: 'nie przywróci danych', tag: 'bez skutku', tone: 'no' }],
      note: 'Obraz zapisuj zawsze na innym dysku.' }] },
    { plik: 'dwaskroty', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Dwa skróty, oba dobre',
      alt: 'Co właściwie policzono?',
      rows: [{ name: 'plik e2.E01', desc: 'kompresja i opis sprawy', tag: 'skrót A', tone: 'net' }, { name: 'dane w środku', desc: 'bajty dysku', tag: 'skrót B', tone: 'ok' }, { name: 'e2.raw', desc: 'te same bajty dysku', tag: 'skrót B', tone: 'ok' }],
      note: 'W dzienniku napisz, czego dotyczy skrót.' }] },
    { plik: 'ddrescue', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Zepsuty dysk czytaj inaczej',
      alt: 'Kolejność pracy ddrescue.',
      steps: [{ code: 'SMART', lines: ['stan', 'dysku'], tone: 'net' }, { code: 'pierwszy raz', lines: ['tylko dobre', 'miejsca'], tone: 'ok' }, { code: 'potem', lines: ['trudne', 'miejsca'], tone: 'host' }, { code: 'mapa', lines: ['czego nie', 'odczytano'], tone: 'net' }],
      note: 'Powtarzanie dd może dobić dysk.' }] },
    { plik: 'carving', pytania: [43, 44, 45, 74, 91, 92], svg: ['warstwy', {
      title: 'Zdjęcie bez nazwy i daty',
      alt: 'Co daje początek FF D8 FF?',
      rows: [{ name: 'początek JPEG', desc: 'trzy znane bajty', tag: 'jest', tone: 'ok' }, { name: 'koniec pliku', desc: 'mógł zostać nadpisany', tag: 'nie wiadomo', tone: 'host' }, { name: 'nazwa i data', desc: 'były w systemie plików', tag: 'brak', tone: 'no' }],
      note: 'Wzorzec może leżeć na granicy dwóch buforów.' }] },
    { plik: 'baza', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Zdjęcie bazy w biegu',
      alt: 'Migawka podczas zapisu.',
      rows: [{ name: 'na dysku', desc: 'część transakcji', tag: 'w migawce', tone: 'host' }, { name: 'w pamięci', desc: 'reszta transakcji', tag: 'poza migawką', tone: 'no' }, { name: 'dziennik bazy', desc: 'dokończy lub cofnie zapis', tag: 'potrzebny', tone: 'ok' }],
      note: 'Napisz, czy baza wtedy pracowała.' }] },
    { plik: 'warstwy', pytania: [49, 50, 51, 79], svg: ['warstwy', {
      title: 'Usunięty plik w starej warstwie',
      alt: 'Obraz kontenera.',
      rows: [{ name: 'warstwa 3', desc: 'rm sekret.txt', tag: 'zasłania', tone: 'host' }, { name: 'warstwa 2', desc: 'COPY sekret.txt', tag: 'nadal jest', tone: 'no' }, { name: 'działający kontener', desc: 'pliku nie widać', tag: 'myli', tone: 'host' }],
      note: 'Odwołaj sekret i zbuduj obraz od nowa.' }] },
    { plik: 'cp', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Ten sam plik, inna data',
      alt: 'Co robi zwykłe cp?',
      rows: [{ name: 'obraz dysku', desc: 'czas zapisał system plików', tag: 'prawdziwy', tone: 'ok' }, { name: 'cp', desc: 'nowy plik, obecny czas', tag: 'dzisiaj', tone: 'no' }, { name: 'touch', desc: 'data wpisana ręcznie', tag: 'zgadywanie', tone: 'no' }],
      note: 'Oś czasu buduj z obrazu.' }] },
    { plik: 'litera', pytania: [55, 56, 57, 86], svg: ['warstwy', {
      title: 'Pierwsza litera to domysł',
      alt: 'Skasowany wpis FAT.',
      rows: [{ name: 'w dowodzie', desc: '_ista.csv', tag: 'fakt', tone: 'ok' }, { name: 'lista.csv', desc: 'pasuje, ale pista.csv też', tag: 'wniosek', tone: 'host' }, { name: 'plik LNK', desc: 'może mieć pełną nazwę', tag: 'szukaj', tone: 'net' }],
      note: 'Wpis nie mówi też, kto skasował plik.' }] },
    { plik: 'popracy', pytania: [58, 59, 60, 80], svg: ['przeplyw', {
      title: 'Skrót na początku i na końcu',
      alt: 'Kontrola kopii.',
      steps: [{ code: 'przed', lines: ['SHA-256', 'zapisany'], tone: 'ok' }, { code: 'analiza', lines: ['programy', 'czytają'], tone: 'net' }, { code: 'po', lines: ['SHA-256', 'drugi raz'], tone: 'ok' }, { code: 'różne', lines: ['wynik do', 'powtórzenia'], tone: 'no' }],
      note: 'Rozmiar może być ten sam mimo zmian.' }] },
    { plik: 'zera', pytania: [83, 84], svg: ['warstwy', {
      title: '187 razy mniej, ale nie zawsze',
      alt: 'Rozmiar E01.',
      rows: [{ name: 'dysk labu', desc: 'prawie same zera', tag: '187 razy mniej', tone: 'ok' }, { name: 'wideo, ZIP, szyfr', desc: 'nie da się już ścisnąć', tag: 'prawie tyle samo', tone: 'no' }, { name: 'nośnik docelowy', desc: 'załóż pełny rozmiar', tag: 'zapas', tone: 'net' }],
      note: 'Nie planuj miejsca według pustego dysku.' }] },
    { plik: 'ifof', pytania: [87, 88], svg: ['warstwy', {
      title: 'Jedna litera od katastrofy',
      alt: 'dd if=... of=...',
      rows: [{ name: 'if', desc: 'skąd czytasz', tag: 'dowód', tone: 'ok' }, { name: 'of', desc: 'dokąd piszesz', tag: 'nowy plik', tone: 'net' }, { name: 'zamienione', desc: 'pusty dysk nadpisuje dowód', tag: 'koniec', tone: 'no' }],
      note: 'Dysk poznaj po numerze seryjnym, a nie po sdb.' }] },
    { plik: 'mbr', pytania: [66, 77, 78], svg: ['warstwy', {
      title: 'Co mówi pierwszy sektor?',
      alt: '512 bajtów MBR.',
      rows: [{ name: 'bajty 510 i 511', desc: '55 AA', tag: 'to jest MBR', tone: 'ok' }, { name: 'typ 0x06', desc: 'FAT16', tag: 'partycja', tone: 'net' }, { name: 'typ 0x83', desc: 'Linux', tag: 'partycja', tone: 'net' }, { name: 'typ 0xEE', desc: 'podział jest w tablicy GPT', tag: 'szukaj dalej', tone: 'host' }],
      note: 'icat czyta potem plik po numerze wpisu.' }] },
  ],
  '03': [
    { plik: 'istnial', pytania: [1, 2, 3, 61, 65, 79, 99], svg: ['warstwy', {
      title: 'Był czy działał?',
      alt: 'Co naprawdę mówi ślad?',
      rows: [{ name: 'Amcache', desc: 'spis plików programów', tag: 'był', tone: 'host' }, { name: 'Shimcache', desc: 'data zmiany pliku', tag: 'był', tone: 'host' }, { name: 'Prefetch', desc: 'licznik i czas startu', tag: 'działał', tone: 'ok' }, { name: 'BAM', desc: 'ostatni czas dla konta', tag: 'działał', tone: 'ok' }],
      note: 'Dwa różne ślady startu to mocny wniosek.' }] },
    { plik: 'minuta', pytania: [4, 5, 6, 64, 87, 88], svg: ['warstwy', {
      title: '136 wpisów w jednej minucie',
      alt: 'Amcache serwera, 22:37.',
      rows: [{ name: 'DLL', desc: 'biblioteki nie startują same', tag: '104', tone: 'net' }, { name: 'EXE', desc: 'tylko te mogły działać', tag: '19', tone: 'host' }, { name: 'SYS', desc: 'sterowniki', tag: '13', tone: 'net' }],
      note: 'System spisał pliki hurtem, nikt ich nie uruchamiał.' }] },
    { plik: 'rok2007', pytania: [7, 8, 9], svg: ['warstwy', {
      title: 'Rok 2007 na nowym komputerze',
      alt: 'ISBEW64.exe w Shimcache.',
      rows: [{ name: '2007', desc: 'producent zrobił plik', tag: 'zmiana pliku', tone: 'ok' }, { name: '2017', desc: 'instalator skopiował go tutaj', tag: 'inne wpisy', tone: 'net' }, { name: 'start programu', desc: 'Shimcache tego nie podaje', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Nazwij kolumnę: zmiana pliku.' }] },
    { plik: 'licznik', pytania: [10, 11, 12, 62, 63, 83, 84], svg: ['warstwy', {
      title: '55 startów, 8 dat',
      alt: 'CMD.EXE w Prefetch.',
      rows: [{ name: 'licznik', desc: 'ile razy program ruszył', tag: '55', tone: 'net' }, { name: 'zapisane czasy', desc: 'tylko ostatnie', tag: '8', tone: 'ok' }, { name: 'bez daty', desc: 'wiadomo, że były', tag: '47', tone: 'host' }],
      note: 'Starszych dat szukaj w kopiach woluminu i logach.' }] },
    { plik: 'serwer', pytania: [13, 14, 15, 70], svg: ['warstwy', {
      title: 'Brak śladu, bo nikt nie zapisuje',
      alt: 'Katalog Prefetch jest pusty.',
      rows: [{ name: 'Windows 10', desc: 'Prefetch włączony', tag: 'brak coś mówi', tone: 'host' }, { name: 'Windows Server', desc: 'zwykle wyłączony', tag: 'nic nie mówi', tone: 'ok' }, { name: '4688 lub BAM', desc: 'działa także tutaj', tag: 'sprawdź', tone: 'net' }],
      note: 'Najpierw zapytaj, czy ślad mógł powstać.' }] },
    { plik: 'zero', pytania: [16, 17, 18, 66, 67, 68, 85, 86], svg: ['warstwy', {
      title: 'Wpis z licznikiem zero',
      alt: 'UserAssist w pliku NTUSER.DAT.',
      rows: [{ name: 'wszystkie wpisy', desc: 'nazwy w ROT13', tag: '488', tone: 'net' }, { name: 'licznik 0', desc: 'nie potwierdza otwarcia', tag: '453', tone: 'no' }, { name: 'Fxlcr.rkr', desc: 'każda litera o 13 dalej', tag: 'Skype.exe', tone: 'ok' }],
      note: 'Najpierw licznik, potem nazwa.' }] },
    { plik: 'trzydziesci', pytania: [19, 20, 21, 71, 95, 96], svg: ['warstwy', {
      title: 'Skrót z kawałka pliku',
      alt: 'Instalator, 42 164 600 bajtów.',
      rows: [{ name: 'pierwsze 31 457 280', desc: 'z tego liczy Amcache', tag: 'SHA-1', tone: 'ok' }, { name: 'ostatnie 10 707 320', desc: 'Amcache ich nie czyta', tag: 'pominięte', tone: 'no' }, { name: 'FileId', desc: 'cztery zera przed SHA-1', tag: 'usuń zera', tone: 'net' }],
      note: 'Porównuj tę samą część pliku.' }] },
    { plik: 'rok2066', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Plik z przyszłości',
      alt: 'Pole daty w programie.',
      rows: [{ name: 'dawniej', desc: 'data zrobienia programu', tag: 'data', tone: 'ok' }, { name: 'dziś', desc: 'często liczba z zawartości', tag: 'to nie data', tone: 'host' }, { name: 'reguła: data z 2066', desc: 'zgłosi też pliki Microsoftu', tag: 'fałszywy alarm', tone: 'no' }],
      note: 'Sprawdź podpis i wydawcę.' }] },
    { plik: 'restart', pytania: [25, 26, 27, 72], svg: ['przeplyw', {
      title: 'Kiedy Shimcache trafia na dysk?',
      alt: 'Komputer bez restartu.',
      steps: [{ code: 'program', lines: ['właśnie', 'rusza'], tone: 'ok' }, { code: 'pamięć', lines: ['wpis już', 'tu jest'], tone: 'ok' }, { code: 'restart', lines: ['zapis', 'do rejestru'], tone: 'net' }, { code: 'dysk', lines: ['dopiero', 'teraz'], tone: 'host' }],
      note: 'Najnowszych wpisów szukaj w zrzucie pamięci.' }] },
    { plik: 'dwapf', pytania: [28, 29, 30, 74], svg: ['warstwy', {
      title: 'Dwa pliki .pf, dwa miejsca',
      alt: 'CMD.EXE z różnymi skrótami.',
      rows: [{ name: 'System32', desc: 'zwykły cmd.exe', tag: 'normalne', tone: 'ok' }, { name: 'SysWOW64', desc: 'wersja 32-bitowa', tag: 'normalne', tone: 'ok' }, { name: 'Downloads', desc: 'kopia u użytkownika', tag: 'wyjaśnij', tone: 'no' }],
      note: 'Ścieżkę znajdziesz na liście wczytanych plików.' }] },
    { plik: 'java', pytania: [31, 32, 33, 78], svg: ['warstwy', {
      title: 'Wszystko nazywa się JAVA.EXE',
      alt: 'Która aplikacja działała?',
      rows: [{ name: 'Prefetch', desc: 'nazwa programu startowego', tag: 'JAVA.EXE', tone: 'host' }, { name: 'lista plików', desc: 'czasem ścieżka JAR', tag: 'może pomóc', tone: 'net' }, { name: '4688', desc: 'pełne polecenie z JAR', tag: 'odpowiedź', tone: 'ok' }],
      note: 'Własny log startu aplikacji też pomaga.' }] },
    { plik: 'konto', pytania: [34, 35, 36, 76], svg: ['warstwy', {
      title: 'Konto to nie człowiek',
      alt: 'BAM: konto bartek, 10:30:13.',
      rows: [{ name: 'konto', desc: 'zapisał je system', tag: 'fakt', tone: 'ok' }, { name: 'ekran i rodzic', desc: 'czy to był dwuklik?', tag: 'sprawdź', tone: 'net' }, { name: 'osoba', desc: 'ktoś obok, zdalnie, program', tag: 'nie wiadomo', tone: 'no' }],
      note: 'W raporcie napisz: w sesji konta bartek.' }] },
    { plik: 'log12', pytania: [37, 38, 39, 77], svg: ['przeplyw', {
      title: 'Ostatnie minuty są obok',
      alt: 'Gałąź rejestru i jej logi.',
      steps: [{ code: 'zmiana', lines: ['najpierw', 'LOG1, LOG2'], tone: 'ok' }, { code: 'dirty', lines: ['główny plik', 'jest starszy'], tone: 'host' }, { code: 'sam plik', lines: ['brak ostatnich', 'zmian'], tone: 'no' }, { code: 'trzy pliki', lines: ['pełny', 'stan'], tone: 'ok' }],
      note: 'Kopiuj gałąź zawsze razem z logami.' }] },
    { plik: 'parser', pytania: [40, 41, 42, 80, 91], svg: ['warstwy', {
      title: 'Dwa narzędzia, dwie odpowiedzi',
      alt: 'Ta sama gałąź rejestru.',
      rows: [{ name: 'program A', desc: 'wpis z wartościami', tag: 'wersja 1', tone: 'net' }, { name: 'program B', desc: 'ten sam wpis pusty', tag: 'wersja 2', tone: 'host' }, { name: 'surowe bajty', desc: 'co tam naprawdę jest?', tag: 'rozstrzyga', tone: 'ok' }],
      note: 'Nie głosuj i nie bierz średniej.' }] },
    { plik: 'pecmd', pytania: [43, 44, 45, 98], svg: ['przeplyw', {
      title: 'To ślad analityka',
      alt: 'PECMD.EXE w Prefetch.',
      steps: [{ code: 'przejęcie', lines: ['laptop', 'zabrany'], tone: 'net' }, { code: '14:05', lines: ['analityk', 'uruchamia'], tone: 'host' }, { code: 'Prefetch', lines: ['nowy plik', '.pf'], tone: 'host' }, { code: 'dziennik', lines: ['ta sama', 'godzina'], tone: 'ok' }],
      note: 'Oznacz wpis jako własny i zostaw go.' }] },
    { plik: 'srum', pytania: [46, 47, 48, 69, 89], svg: ['warstwy', {
      title: 'Program zniknął, licznik został',
      alt: 'SRUM i zapora.',
      rows: [{ name: 'plik programu', desc: 'skasowany', tag: 'brak', tone: 'no' }, { name: 'SRUM', desc: 'program, konto, ilość', tag: '2 GB', tone: 'ok' }, { name: 'zapora', desc: 'adres i ilość', tag: 'około 2 GB', tone: 'ok' }],
      note: 'Liczby będą podobne, bo SRUM liczy w okresach.' }] },
    { plik: 'lnk', pytania: [49, 50, 51, 75, 90], svg: ['warstwy', {
      title: 'Który nośnik miał literę E?',
      alt: 'Skrót do E:/lista.csv.',
      rows: [{ name: 'litera E', desc: 'dostaje ją każdy kolejny nośnik', tag: 'za mało', tone: 'no' }, { name: 'numer woluminu', desc: 'zapisany w LNK', tag: 'jeden nośnik', tone: 'ok' }, { name: 'ślady USB', desc: 'kiedy go podłączono', tag: 'czas', tone: 'ok' }],
      note: 'Skrót zostaje, choć nośnika już nie ma.' }] },
    { plik: 'godzina', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Równa godzina różnicy',
      alt: 'Ten sam start programu.',
      rows: [{ name: 'SIEM', desc: 'UTC', tag: '10:30', tone: 'ok' }, { name: 'drugie narzędzie', desc: 'czas lokalny, zima', tag: '11:30', tone: 'host' }, { name: 'oś', desc: 'wszystko w UTC', tag: '10:30', tone: 'ok' }],
      note: 'Najpierw sprawdź, które źródło jest lokalne.' }] },
    { plik: 'czyszczenie', pytania: [55, 56, 57, 92], svg: ['warstwy', {
      title: 'Pustka też jest śladem',
      alt: 'Prefetch pusty od wczoraj.',
      rows: [{ name: 'katalog Prefetch', desc: 'zero plików', tag: 'cicho', tone: 'host' }, { name: 'dziennik USN', desc: 'kasowanie wielu plików .pf', tag: 'z godziną', tone: 'no' }, { name: '1102', desc: 'wyczyszczono log zabezpieczeń', tag: 'z godziną', tone: 'no' }],
      note: 'Napisz, czego brak i dlaczego.' }] },
    { plik: 'skan', pytania: [58, 59, 60, 97], svg: ['przeplyw', {
      title: 'Skan zasypał ślady',
      alt: 'Dobra i zła kolejność.',
      steps: [{ code: 'pamięć', lines: ['znika', 'najszybciej'], tone: 'ok' }, { code: 'artefakty', lines: ['Prefetch,', 'rejestr, SRUM'], tone: 'ok' }, { code: 'kopia', lines: ['i jej', 'skrót'], tone: 'ok' }, { code: 'skan', lines: ['dopiero', 'teraz'], tone: 'host' }],
      note: 'Skaner uruchamia programy i może usunąć próbkę.' }] },
    { plik: 'trzyczasy', pytania: [81, 82], svg: ['przeplyw', {
      title: 'Trzy godziny jednego pliku',
      alt: 'faktura_TEST.exe',
      steps: [{ code: '10:29', lines: ['plik', 'zapisany'], tone: 'net' }, { code: '10:30:12', lines: ['program', 'rusza'], tone: 'no' }, { code: '10:31', lines: ['Amcache', 'robi wpis'], tone: 'net' }, { code: 'licznik 1', lines: ['drugiego startu', 'nie było'], tone: 'ok' }],
      note: 'Tylko Prefetch podaje tu godzinę startu.' }] },
    { plik: 'naglowek', pytania: [73, 93, 94], svg: ['warstwy', {
      title: 'Co jest na początku pliku .pf?',
      alt: 'PECmd czyta oba rodzaje.',
      rows: [{ name: 'MAM', desc: 'spakowany, Windows 10', tag: 'rozpakuj', tone: 'ok' }, { name: '....SCCA', desc: 'zwykły, na przykład Windows 7', tag: 'czytaj', tone: 'ok' }, { name: 'ogromny rozmiar', desc: 'uszkodzony plik może go podać', tag: 'ustaw limit', tone: 'no' }],
      note: 'Rozmiaru z pliku nie bierz na wiarę.' }] },
    { plik: 'wykrzyknik', pytania: [100], svg: ['warstwy', {
      title: 'Mocniejsze słowo czy mocniejszy dowód?',
      alt: 'Jak wzmocnić wniosek?',
      rows: [{ name: 'NA PEWNO!', desc: 'ten sam jeden ślad', tag: 'bez zmian', tone: 'no' }, { name: 'Prefetch i BAM', desc: 'dwa niezależne zapisy', tag: 'mocniejszy', tone: 'ok' }],
      note: 'Próg dwóch źródeł to zasada tego kursu.' }] },
  ],
  '04': [
    { plik: 'zip', pytania: [1, 2, 3, 62, 63, 81], svg: ['przeplyw', {
      title: '99 sekund życia archiwum',
      alt: 'Secret.zip w dzienniku USN.',
      steps: [{ code: '03:32:39', lines: ['archiwum', 'powstaje'], tone: 'host' }, { code: '99 sekund', lines: ['co zrobiono?', 'nie wiadomo'], tone: 'no' }, { code: '03:34:18', lines: ['archiwum', 'skasowane'], tone: 'host' }, { code: 'dziś', lines: ['w USN', 'jest ślad'], tone: 'ok' }],
      note: 'Treści ani wysłania dziennik nie pokaże.' }] },
    { plik: 'kosz', pytania: [4, 5, 6, 65], svg: ['warstwy', {
      title: 'Dwa pliki w Koszu',
      alt: 'SECRET_beth.txt po usunięciu.',
      rows: [{ name: '$RU2L112.txt', desc: 'treść pliku', tag: '$R', tone: 'net' }, { name: '$IU2L112.txt', desc: 'stara ścieżka i czas usunięcia', tag: '$I', tone: 'ok' }],
      note: 'Oba mają te same znaki po pierwszej literze.' }] },
    { plik: 'daty', pytania: [7, 8, 9, 66, 69, 83, 84], svg: ['warstwy', {
      title: 'Dwa zegary jednego pliku',
      alt: 'Beth_Secret.txt, utworzenie.',
      rows: [{ name: '$SI', desc: '18 września, 23:33:54.000', tag: 'podejrzane', tone: 'no' }, { name: '$FN', desc: '19 września, 03:34:56.970', tag: 'zgodne', tone: 'ok' }, { name: 'dziennik USN', desc: '19 września, 03:34:56', tag: 'zgodne', tone: 'ok' }, { name: 'dziennik USN', desc: 'zmiana dat lub atrybutów', tag: '03:38:20', tone: 'host' }],
      note: 'Windows w folderze pokazuje właśnie $SI.' }] },
    { plik: 'zdjecia', pytania: [10, 11, 12, 67, 87, 88], svg: ['warstwy', {
      title: '34 podejrzenia, zero oszustów',
      alt: 'Rovinj.jpg i inne pliki.',
      rows: [{ name: '$SI', desc: '2011-05-29, data ze źródła', tag: 'starsza', tone: 'net' }, { name: '$FN', desc: '2011-06-04, dzień kopiowania', tag: 'nowsza', tone: 'ok' }, { name: 'wspólne $FN', desc: 'wiele plików tego samego dnia', tag: 'kopiowanie', tone: 'ok' }],
      note: 'Jedna cecha to za mało na zarzut.' }] },
    { plik: 'nazwa', pytania: [13, 14, 15, 64, 89, 90], svg: ['przeplyw', {
      title: 'Nazwa się zmienia, numer nie',
      alt: 'Rekord 87102.',
      steps: [{ code: 'BZa04044', lines: ['plik', 'powstaje'], tone: 'net' }, { code: 'ten sam nr', lines: ['nowa', 'nazwa'], tone: 'ok' }, { code: 'Secret.zip', lines: ['archiwum', 'gotowe'], tone: 'host' }, { code: 'skasowany', lines: ['ten sam', 'numer'], tone: 'host' }],
      note: 'Szukaj po numerze, a nie po nazwie.' }] },
    { plik: 'sekwencja', pytania: [16, 17, 18, 70], svg: ['warstwy', {
      title: 'Jeden numer, dwóch właścicieli',
      alt: 'Rekord 87102, 9 sekund różnicy.',
      rows: [{ name: '87102, sekwencja 2', desc: 'Secret.zip', tag: '03:34:18', tone: 'host' }, { name: '87102, sekwencja 3', desc: '$IU2L112.txt', tag: '03:34:27', tone: 'net' }],
      note: 'Dopiero para liczb wskazuje jeden plik.' }] },
    { plik: 'ads', pytania: [19, 20, 21, 71, 72], svg: ['warstwy', {
      title: 'Pusty plik, który nie jest pusty',
      alt: 'test.txt',
      rows: [{ name: 'test.txt', desc: 'to pokazuje folder', tag: '0 bajtów', tone: 'host' }, { name: 'test.txt:WellHidden', desc: 'ukryty strumień', tag: 'dane', tone: 'no' }, { name: 'dir /r', desc: 'pokazuje oba', tag: 'sprawdź', tone: 'ok' }],
      note: 'Strumień ma własną treść i własny skrót.' }] },
    { plik: 'zone', pytania: [22, 23, 24, 95, 96], svg: ['warstwy', {
      title: 'Metka: z internetu',
      alt: 'faktura.pdf:Zone.Identifier',
      rows: [{ name: 'ZoneId=3', desc: 'strefa Internet', tag: 'pobrany', tone: 'ok' }, { name: 'HostUrl', desc: 'adres źródła', tag: 'sprawdź w proxy', tone: 'net' }, { name: 'otwarcie pliku', desc: 'metka o tym nie wie', tag: 'brak dowodu', tone: 'no' }],
      note: 'Metkę można usunąć albo zmienić.' }] },
    { plik: 'usb', pytania: [25, 26, 27, 28, 29, 30, 73, 74], svg: ['warstwy', {
      title: 'Włożony nie znaczy: skopiowano',
      alt: 'Co mówi rejestr o USB?',
      rows: [{ name: 'USBSTOR', desc: 'urządzenie i czas podłączenia', tag: 'wiadomo', tone: 'ok' }, { name: 'odłączenie', desc: 'czasem brak zapisu', tag: 'nie zgaduj', tone: 'host' }, { name: 'LNK, shellbags', desc: 'pliki i foldery z nośnika', tag: 'sprawdź', tone: 'net' }, { name: 'kopiowanie', desc: 'rejestr go nie zapisuje', tag: 'brak dowodu', tone: 'no' }],
      note: 'Podłączenie i kopiowanie to dwa osobne wnioski.' }] },
    { plik: 'numer', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kto nadał ten numer?',
      alt: 'Numer urządzenia USB.',
      rows: [{ name: '1234ABCD', desc: 'podał go sam nośnik', tag: 'producent', tone: 'ok' }, { name: 'z ampersandem', desc: 'nośnik nie podał numeru', tag: 'Windows', tone: 'host' }],
      note: 'Numer od Windows może być inny na innym komputerze.' }] },
    { plik: 'limit', pytania: [34, 35, 36, 80, 91, 92], svg: ['warstwy', {
      title: 'Dziennik pamięta tylko trochę',
      alt: 'Pytanie o 15 września.',
      rows: [{ name: '15 września', desc: 'dziennik już tego nie ma', tag: 'nie wiadomo', tone: 'no' }, { name: '17 września, 15:51', desc: 'pierwszy zachowany wpis', tag: 'początek', tone: 'host' }, { name: 'kopia woluminu', desc: 'może mieć starszy dziennik', tag: 'sprawdź', tone: 'ok' }],
      note: 'Podaj w raporcie, od kiedy są dane.' }] },
    { plik: 'deljournal', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Dlaczego nie ma dziennika?',
      alt: 'Dwie różne przyczyny.',
      rows: [{ name: 'zapełnił się', desc: 'znikają tylko stare wpisy', tag: 'normalne', tone: 'ok' }, { name: 'deletejournal', desc: 'znika całość naraz', tag: 'kto i po co?', tone: 'no' }],
      note: 'Polecenie i konto znajdziesz w logu procesów.' }] },
    { plik: 'shellbag', pytania: [40, 41, 42, 75, 85, 86], svg: ['warstwy', {
      title: 'Widział folder, nie pliki',
      alt: 'E:/Projekty/Tajne',
      rows: [{ name: 'folder', desc: 'pokazał go Eksplorator', tag: 'wiadomo', tone: 'ok' }, { name: 'pliki w środku', desc: 'shellbag o nich nie wie', tag: 'nie wiadomo', tone: 'no' }, { name: 'litera E', desc: 'mogła należeć do innych dysków', tag: 'numer woluminu', tone: 'host' }],
      note: 'Otwarcia pliku szukaj w LNK.' }] },
    { plik: 'dostep', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Data dostępu się spóźnia',
      alt: 'Plik otwarty dzisiaj.',
      rows: [{ name: 'log aplikacji', desc: 'odczyt zapisany od razu', tag: 'dzisiaj', tone: 'ok' }, { name: 'data dostępu', desc: 'Windows zmienia ją rzadko', tag: 'dawniej', tone: 'host' }],
      note: 'Ustawienie: NtfsDisableLastAccessUpdate.' }] },
    { plik: 'rekord', pytania: [46, 47, 48, 61, 76, 77], svg: ['warstwy', {
      title: 'Mały plik mieszka w rekordzie',
      alt: 'Rekord $MFT ma 1024 bajty.',
      rows: [{ name: 'nazwa i daty', desc: 'opis pliku', tag: 'zostaje', tone: 'ok' }, { name: '530 bajtów treści', desc: 'mieszczą się w środku', tag: 'zostaje', tone: 'ok' }, { name: 'znacznik', desc: 'rekord jest wolny', tag: 'skasowany', tone: 'no' }],
      note: 'Treść przetrwa, aż rekord dostanie inny plik.' }] },
    { plik: 'kopiowanie', pytania: [49, 50, 51, 68, 93, 94], svg: ['warstwy', {
      title: 'Zmieniony, zanim powstał?',
      alt: 'M to zmiana treści, B to utworzenie.',
      rows: [{ name: 'kopia', desc: 'M stare, B dzisiejsze', tag: 'nowy rekord', tone: 'ok' }, { name: 'ten sam wolumin', desc: 'przeniesienie zmienia folder', tag: 'ten sam rekord', tone: 'net' }, { name: 'inny dysk', desc: 'kopia i skasowanie źródła', tag: 'nowy rekord', tone: 'host' }],
      note: 'M starsze niż B to zwykła kopia.' }] },
    { plik: 'select', pytania: [52, 53, 54, 79], svg: ['przeplyw', {
      title: 'Który zestaw ustawień?',
      alt: 'Kopia gałęzi SYSTEM.',
      steps: [{ code: 'kopia', lines: ['brak klucza', 'CurrentControlSet'], tone: 'host' }, { code: 'Select', lines: ['wartość', 'Current'], tone: 'net' }, { code: '1', lines: ['numer', 'zestawu'], tone: 'net' }, { code: 'ControlSet001', lines: ['ten', 'czytaj'], tone: 'ok' }],
      note: 'CurrentControlSet istnieje tylko w działającym Windows.' }] },
    { plik: 'atomic', pytania: [55, 56, 57, 97, 98], svg: ['przeplyw', {
      title: 'Tak wygląda zwykły zapis',
      alt: 'Usługa Java co kilka minut.',
      steps: [{ code: 'raport.tmp', lines: ['nowy', 'plik'], tone: 'net' }, { code: 'zapis', lines: ['pełne', 'dane'], tone: 'net' }, { code: 'ATOMIC_MOVE', lines: ['zmiana', 'nazwy'], tone: 'ok' }, { code: 'raport.csv', lines: ['zawsze', 'cały'], tone: 'ok' }],
      note: 'Opisz ten wzór, zanim ktoś uzna go za ukrywanie.' }] },
    { plik: 'mikro', pytania: [58, 59, 60], svg: ['warstwy', {
      title: '29 mikrosekund to nie oszustwo',
      alt: 'Różnica między $SI i $FN.',
      rows: [{ name: '29 mikrosekund', desc: 'system zapisuje po kolei', tag: 'pomiń', tone: 'ok' }, { name: 'ponad 2 sekundy', desc: 'przykładowy próg', tag: 'sprawdź', tone: 'host' }, { name: 'poprzedni dzień', desc: 'i pełna sekunda', tag: 'badaj dokładnie', tone: 'no' }],
      note: 'Próg zawsze zapisz w raporcie.' }] },
    { plik: 'java', pytania: [78], svg: ['warstwy', {
      title: 'Datę pliku ustawi każdy program',
      alt: 'Files.setLastModifiedTime()',
      rows: [{ name: 'kopia zapasowa', desc: 'przywraca dawne daty', tag: 'normalne', tone: 'ok' }, { name: 'oszust', desc: 'wpisuje wygodną datę', tag: 'fałszerstwo', tone: 'no' }, { name: 'data w pliku', desc: 'wygląda tak samo', tag: 'nie rozróżnisz', tone: 'host' }],
      note: 'Data pliku nie jest podpisem.' }] },
    { plik: 'sam', pytania: [99, 100], svg: ['warstwy', {
      title: 'Co zebrać i czego pilnować?',
      alt: 'Gałęzie rejestru.',
      rows: [{ name: 'SYSTEM i logi', desc: 'LOG1 i LOG2 mają nowe zmiany', tag: 'razem', tone: 'ok' }, { name: 'NTUSER.DAT', desc: 'osobny dla każdego konta', tag: 'też z logami', tone: 'ok' }, { name: 'SAM', desc: 'skróty haseł', tag: 'ogranicz dostęp', tone: 'no' }],
      note: 'Zwykłe copy nie odczyta zablokowanych plików.' }] },
  ],
  '05': [
    { plik: 'pary', pytania: [1, 2, 3, 63, 64, 81, 82], svg: ['warstwy', {
      title: 'Pięć par, jedna godzina',
      alt: 'Czas serwera minus czas sieci.',
      rows: [{ name: 'logowanie 1', desc: '3600.830', tag: 'początek', tone: 'ok' }, { name: 'logowanie 2', desc: '3600.758', tag: 'początek', tone: 'ok' }, { name: 'logowanie 3', desc: '3600.784', tag: 'początek', tone: 'ok' }, { name: 'rozłączenie 1', desc: '3599.491', tag: 'koniec', tone: 'net' }, { name: 'rozłączenie 2', desc: '3599.504', tag: 'koniec', tone: 'net' }],
      note: 'Porównuj początek z początkiem, koniec z końcem.' }] },
    { plik: 'godzina', pytania: [4, 5, 6], svg: ['warstwy', {
      title: 'Plik godzinę po pobraniu?',
      alt: 'Pobranie i zapis coreupdater.exe.',
      rows: [{ name: 'sieć: pobranie', desc: '02:24:06', tag: 'zegar sieci', tone: 'net' }, { name: 'serwer: plik', desc: '03:24:12', tag: 'zegar serwera', tone: 'no' }, { name: 'serwer po korekcie', desc: '02:24:12', tag: 'około 5 s', tone: 'ok' }],
      note: 'Najpierw popraw zegar, potem szukaj przyczyny.' }] },
    { plik: 'odstaje', pytania: [7, 8, 9, 66], svg: ['warstwy', {
      title: 'Jedna data nie pasuje',
      alt: 'Beth_Secret.txt',
      rows: [{ name: '$SI', desc: '18 września, 23:33:54', tag: 'sama jedna', tone: 'no' }, { name: '$FN', desc: '19 września', tag: 'zgodne', tone: 'ok' }, { name: 'USN', desc: '19 września', tag: 'zgodne', tone: 'ok' }],
      note: 'Nie kasuj dziwnej daty, bo to może być ślad.' }] },
    { plik: 'scal', pytania: [10, 11, 12, 65, 87, 88, 93], svg: ['warstwy', {
      title: '95 wierszy w jednym',
      alt: '133 wiersze zamieniono na 39.',
      rows: [{ name: 'od i do', desc: 'około 21 sekund', tag: 'okres', tone: 'ok' }, { name: 'licznik', desc: '95 nieudanych logowań', tag: 'liczba', tone: 'ok' }, { name: 'konto i źródło', desc: 'Administrator, log Security', tag: 'skąd', tone: 'ok' }, { name: 'oryginał', desc: 'wszystkie wpisy w logu', tag: 'zostaje', tone: 'net' }],
      note: 'Suma liczników musi dać liczbę wejść.' }] },
    { plik: 'dryf', pytania: [13, 14, 15, 68, 91, 92], svg: ['przeplyw', {
      title: 'Zegar ucieka coraz bardziej',
      alt: 'Różnica w ciągu dnia.',
      steps: [{ code: '8:00', lines: ['różnica', '2 s'], tone: 'ok' }, { code: '12:00', lines: ['różnica', '18 s'], tone: 'host' }, { code: '18:00', lines: ['różnica', '42 s'], tone: 'no' }, { code: 'po NTP', lines: ['zegar', 'znów dobry'], tone: 'net' }],
      note: 'Przy dryfie jedna poprawka nie wystarczy.' }] },
    { plik: 'zmiana', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Godzina, która była dwa razy',
      alt: 'Zmiana czasu na zimowy.',
      steps: [{ code: '02:30 +02:00', lines: ['pierwszy', 'raz'], tone: 'ok' }, { code: '03:00', lines: ['zegar cofnięty', 'na 02:00'], tone: 'host' }, { code: '02:30 +01:00', lines: ['drugi', 'raz'], tone: 'net' }, { code: 'w UTC', lines: ['00:30', 'i 01:30'], tone: 'ok' }],
      note: 'Godzina bez strefy nie rozróżni tych dwóch chwil.' }] },
    { plik: 'pivot', pytania: [19, 20, 21, 67, 79, 97, 98], svg: ['warstwy', {
      title: 'Zacznij od pewnego punktu',
      alt: 'Nowa usługa coreupdater.',
      rows: [{ name: '5 minut wcześniej', desc: 'skąd wziął się plik?', tag: 'w tył', tone: 'net' }, { name: '02:27:49', desc: 'nowa usługa', tag: 'punkt startu', tone: 'no' }, { name: '5 minut później', desc: 'co zrobiła potem?', tag: 'w przód', tone: 'net' }],
      note: 'W labie to okno ma 11 wierszy.' }] },
    { plik: 'korekty', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Każdy zegar ma swoją poprawkę',
      alt: 'Jedna dla wszystkich psuje dobre.',
      rows: [{ name: 'serwer', desc: 'spieszy', tag: '-3600 s', tone: 'host' }, { name: 'DNS', desc: 'chodzi dobrze', tag: '0 s', tone: 'ok' }, { name: 'DNS po złej poprawce', desc: 'cofnięty o godzinę', tag: '-3600 s', tone: 'no' }],
      note: 'Poprawkę wylicz osobno dla każdego hosta.' }] },
    { plik: 'psort', pytania: [25, 26, 27, 85, 86], svg: ['warstwy', {
      title: 'Gdzie jest logowanie z 02:22?',
      alt: 'Filtr czyta czas zapisany w logu.',
      rows: [{ name: 'okno 02:20 do 02:30', desc: 'czas sieci', tag: 'brak wyniku', tone: 'no' }, { name: 'okno 03:20 do 03:30', desc: 'czas serwera', tag: 'jest 03:22', tone: 'ok' }, { name: 'zapas 2 minuty', desc: 'na brzegach okna', tag: 'bezpieczniej', tone: 'net' }],
      note: 'Serwer spieszy, więc do czasu sieci dodaj godzinę.' }] },
    { plik: 'dwieliczby', pytania: [28, 29, 30, 75, 76], svg: ['warstwy', {
      title: '29 309 czy 95?',
      alt: 'Dwa źródła liczą co innego.',
      rows: [{ name: 'sieć', desc: 'próby połączenia', tag: '29 309', tone: 'net' }, { name: 'log serwera', desc: 'odrzucone hasła', tag: '95', tone: 'no' }],
      note: 'Obie liczby są prawdziwe, podaj je osobno.' }] },
    { plik: 'mozliwe', pytania: [31, 32, 33, 80, 83, 89, 90], svg: ['warstwy', {
      title: 'Mógł wyjść czy wyszedł?',
      alt: 'Secret.zip i otwarte połączenia.',
      rows: [{ name: 'ZIP istniał', desc: '02:32:39 do 02:34:18', tag: 'fakt', tone: 'ok' }, { name: 'sesja RDP i port 443', desc: 'otwarte w tym czasie', tag: 'fakt', tone: 'ok' }, { name: 'wysłanie pliku', desc: 'nikt tego nie zapisał', tag: 'możliwe', tone: 'host' }],
      note: 'Szukaj pliku w ruchu albo po drugiej stronie.' }] },
    { plik: 'mapa', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Mapa zgubiła zdarzenie',
      alt: 'Dwa wpisy o tej samej chwili.',
      rows: [{ name: 'put(t, A)', desc: 'mapa ma A', tag: '1', tone: 'ok' }, { name: 'put(t, B)', desc: 'B zastępuje A', tag: 'nadal 1', tone: 'no' }, { name: 'lista', desc: 'ma A i B', tag: '2', tone: 'ok' }],
      note: 'Policz wiersze przed wczytaniem i po nim.' }] },
    { plik: 'format', pytania: [37, 38, 39, 78], svg: ['warstwy', {
      title: 'Jeden zapis, dwa dni',
      alt: '09/10/2020',
      rows: [{ name: 'Polska', desc: 'dzień, miesiąc', tag: '9 października', tone: 'host' }, { name: 'USA', desc: 'miesiąc, dzień', tag: '10 września', tone: 'host' }, { name: '2020-10-09T00:00Z', desc: 'rok, miesiąc, dzień', tag: 'jeden sens', tone: 'ok' }],
      note: 'ISO 8601 dobrze się też sortuje.' }] },
    { plik: 'widok', pytania: [40, 41, 42, 69, 70], svg: ['warstwy', {
      title: 'Ta sama chwila na dwóch ekranach',
      alt: 'Lato w Polsce.',
      rows: [{ name: 'Excel, UTC', desc: '02:22', tag: 'ta sama chwila', tone: 'ok' }, { name: 'Timesketch, lokalnie', desc: '04:22', tag: 'ta sama chwila', tone: 'ok' }, { name: 'bez nazwy strefy', desc: 'która to godzina?', tag: 'pomyłka', tone: 'no' }],
      note: 'Zmień widok albo nagłówek, nie dane.' }] },
    { plik: 'odbior', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Kiedy się stało, a kiedy doszło?',
      alt: 'Log aplikacji w SIEM.',
      steps: [{ code: '10:00', lines: ['zdarzenie', 'w aplikacji'], tone: 'ok' }, { code: 'w drodze', lines: ['kolejka,', 'brak sieci'], tone: 'host' }, { code: '10:20', lines: ['SIEM', 'przyjmuje'], tone: 'net' }, { code: 'oś', lines: ['stawia je', 'na 10:00'], tone: 'ok' }],
      note: 'Dwa czasy trzymaj w dwóch polach.' }] },
    { plik: 'przyczyna', pytania: [46, 47, 48, 73], svg: ['warstwy', {
      title: 'Po tym czy przez to?',
      alt: 'Połączenie i nowa usługa.',
      rows: [{ name: 'połączenie', desc: 'było pierwsze', tag: 'kolejność', tone: 'net' }, { name: 'usługa', desc: 'była druga', tag: 'kolejność', tone: 'net' }, { name: '7045 i polecenie', desc: 'kto ją utworzył?', tag: 'związek', tone: 'ok' }],
      note: 'Sama kolejność nie jest przyczyną.' }] },
    { plik: 'tagi', pytania: [49, 50, 51, 74], svg: ['warstwy', {
      title: 'Kto zmienił ten opis?',
      alt: 'Praca dwóch osób nad osią.',
      rows: [{ name: 'sam nowy tekst', desc: 'jakby był od początku', tag: 'nie wiadomo', tone: 'no' }, { name: 'uwaga przy wierszu', desc: 'autor, czas, powód', tag: 'wiadomo', tone: 'ok' }],
      note: 'Timesketch trzyma uwagi obok dowodu.' }] },
    { plik: 'plaso', pytania: [52, 53, 54, 61, 62], svg: ['przeplyw', {
      title: 'Skąd biorą się wiersze osi?',
      alt: 'Droga danych w plaso.',
      steps: [{ code: 'log2timeline', lines: ['czyta', 'znane formaty'], tone: 'ok' }, { code: 'pinfo', lines: ['co i ile', 'wczytano'], tone: 'net' }, { code: 'psort', lines: ['wybiera', 'i zapisuje'], tone: 'ok' }, { code: 'własny JSON', lines: ['najpierw', 'zamień na CSV'], tone: 'host' }],
      note: 'Brak wierszy może znaczyć brak parsera.' }] },
    { plik: 'zlapara', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Jedna para kłamie',
      alt: 'Różnica wobec pozostałych.',
      rows: [{ name: 'cztery pary', desc: 'prawie ta sama różnica', tag: '0,3 s', tone: 'ok' }, { name: 'piąta para', desc: 'inny port źródłowy', tag: '17 s', tone: 'no' }, { name: 'po poprawce', desc: 'właściwe połączenie', tag: '0,3 s', tone: 'ok' }],
      note: 'Dobieraj pary po porcie i adresie.' }] },
    { plik: 'przedalertem', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Atak zaczął się przed alertem',
      alt: 'Gdzie zacząć oś?',
      steps: [{ code: 'połączenie', lines: ['pierwszy', 'ślad'], tone: 'no' }, { code: 'usługa', lines: ['drugi', 'ślad'], tone: 'no' }, { code: 'alert', lines: ['ktoś', 'zauważył'], tone: 'host' }, { code: 'oś', lines: ['cofnij się', 'za śladem'], tone: 'ok' }],
      note: 'Sprawdź, jak daleko sięga każde źródło.' }] },
    { plik: 'trace', pytania: [77, 95, 96], svg: ['warstwy', {
      title: 'Co łączy wpisy najpewniej?',
      alt: 'Wspólne kolumny osi.',
      rows: [{ name: 'zbliżony czas', desc: 'w tej chwili trwa wiele żądań', tag: 'słabo', tone: 'host' }, { name: 'trace ID', desc: 'ten sam w całym żądaniu', tag: 'mocno', tone: 'ok' }, { name: 'plik i wiersz', desc: 'droga do oryginału', tag: 'sprawdzisz', tone: 'ok' }, { name: 'token, hasło', desc: 'oś czyta wiele osób', tag: 'usuń', tone: 'no' }],
      note: 'Czas zostaje, sekret nie.' }] },
    { plik: 'zegartrzeci', pytania: [99, 100], svg: ['warstwy', {
      title: 'Dwa zegary i trzeci świadek',
      alt: 'Który ma rację?',
      rows: [{ name: 'serwer', desc: '03:22', tag: 'sporny', tone: 'host' }, { name: 'sieć', desc: '02:22', tag: 'sporny', tone: 'host' }, { name: 'zaufana usługa', desc: 'niezależny czas', tag: 'rozstrzyga', tone: 'ok' }],
      note: 'Bez niego pewna jest tylko kolejność.' }] },
  ],
  '06': [
    { plik: 'nazwa', pytania: [1, 2, 3, 4, 5, 6, 66, 67, 68, 99], svg: ['warstwy', {
      title: 'Nazwa myli w obie strony',
      alt: 'Szukany plik ma 1760 bajtów.',
      rows: [{ name: 'jq-03 i jq-07', desc: 'kopia-agent, 1760 bajtów', tag: 'to ten plik', tone: 'ok' }, { name: 'jq-15', desc: 'kopia-agent, ale 39 bajtów', tag: 'fałszywy alarm', tone: 'host' }, { name: 'jq-11', desc: 'fontcache, 1760 bajtów', tag: 'pominięty', tone: 'no' }],
      note: 'Skrót wskazał jq-03, jq-07 i jq-11.' }] },
    { plik: 'trzystany', pytania: [7, 8, 9, 71, 74, 81, 82, 89, 93], svg: ['warstwy', {
      title: '19 odpowiedzi z 20',
      alt: 'Trzy stany zamiast dwóch.',
      rows: [{ name: 'trafienie', desc: 'jq-03, jq-07, jq-11', tag: '3', tone: 'no' }, { name: 'brak trafienia', desc: 'szukano i nie znaleziono', tag: '16', tone: 'ok' }, { name: 'brak odpowiedzi', desc: 'jq-20 był wyłączony', tag: '1', tone: 'host' }],
      note: 'Po włączeniu jq-20 okazał się czwartym trafieniem.' }] },
    { plik: 'spozniony', pytania: [10, 11, 12, 69, 70], svg: ['przeplyw', {
      title: 'Host sam odbiera zadanie',
      alt: 'jq-20 po włączeniu.',
      steps: [{ code: 'start', lines: ['odpowiada', '19 z 20'], tone: 'net' }, { code: 'jq-20', lines: ['włącza', 'się'], tone: 'host' }, { code: 'zadanie', lines: ['klient pyta', 'serwer'], tone: 'ok' }, { code: 'wynik', lines: ['20 z 20,', '4 trafienia'], tone: 'no' }],
      note: 'To późna odpowiedź, a nie nowe włamanie.' }] },
    { plik: 'rozmiar', pytania: [13, 14, 15, 72, 94], svg: ['warstwy', {
      title: 'Najpierw tani warunek',
      alt: 'Jak nie zatrzymać serwera?',
      rows: [{ name: 'rozmiar 1760', desc: 'zapisany w opisie pliku', tag: 'bez czytania', tone: 'ok' }, { name: 'skrót', desc: 'trzeba przeczytać cały plik', tag: 'tylko kilka', tone: 'ok' }, { name: 'skrót wszystkiego', desc: 'odczyt prawie całego dysku', tag: 'serwer zwalnia', tone: 'no' }],
      note: 'Dodaj limit czasu i procesora.' }] },
    { plik: 'bajt', pytania: [16, 17, 18, 73, 85, 86, 88], svg: ['warstwy', {
      title: 'Jeden bajt ukrywa plik',
      alt: 'Skrót i zachowanie.',
      rows: [{ name: 'ten sam plik', desc: '23d6490f...', tag: 'trafienie', tone: 'ok' }, { name: 'plik i 1 bajt', desc: 'zupełnie inny skrót', tag: 'brak trafienia', tone: 'no' }, { name: 'zadanie cron', desc: 'nadal uruchamia coś z /var/tmp', tag: 'trafienie', tone: 'ok' }],
      note: 'Szukaj też tego, co plik robi.' }] },
    { plik: 'zakres', pytania: [19, 20, 21, 91, 92], svg: ['warstwy', {
      title: 'Zbierz tyle, ile wymaga pytanie',
      alt: 'Pytanie: gdzie jest ten plik?',
      rows: [{ name: 'historia 20 osób', desc: 'strony, które ktoś odwiedzał', tag: 'za dużo', tone: 'no' }, { name: 'szukanie po skrócie', desc: 'bez prywatnych danych', tag: 'najpierw', tone: 'ok' }, { name: 'host z trafieniem', desc: 'kilka godzin wokół zdarzenia', tag: 'potem', tone: 'net' }],
      note: 'Mniejsza paczka jest też szybsza.' }] },
    { plik: 'audyt', pytania: [22, 23, 24, 97, 98], svg: ['warstwy', {
      title: 'Kto uruchomił polowanie?',
      alt: 'Wpis w dzienniku audytu.',
      rows: [{ name: 'konto zespol', desc: 'zna je pięć osób', tag: 'nie wiadomo', tone: 'no' }, { name: 'konto celina', desc: 'jedna osoba', tag: 'wiadomo', tone: 'ok' }, { name: 'kopia w SIEM', desc: 'operator jej nie zmieni', tag: 'bezpieczna', tone: 'ok' }],
      note: 'Pojedyncze zebrania są na liście flows hosta.' }] },
    { plik: 'panel', pytania: [25, 26, 27, 78], svg: ['przeplyw', {
      title: 'Jeden panel, cała flota',
      alt: 'Dlaczego to cel numer jeden?',
      steps: [{ code: 'internet', lines: ['widzi', 'panel'], tone: 'no' }, { code: 'jedno hasło', lines: ['odgadnięte', 'lub skradzione'], tone: 'no' }, { code: 'panel', lines: ['prawa', 'administratora'], tone: 'host' }, { code: '20 hostów', lines: ['przejęte', 'razem'], tone: 'no' }],
      note: 'Panel za VPN, z SSO i MFA.' }] },
    { plik: 'api', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'Administrator bez prawa do API',
      alt: 'PermissionDenied: ANY_QUERY',
      rows: [{ name: 'rola administrator', desc: 'panel działa', tag: 'API: nie', tone: 'host' }, { name: 'rola api', desc: 'zapytania skryptu', tag: 'API: tak', tone: 'ok' }, { name: 'wszystkie role', desc: 'wyciek klucza daje wszystko', tag: 'za dużo', tone: 'no' }],
      note: 'Skryptowi daj tylko to, czego używa.' }] },
    { plik: 'kape', pytania: [31, 32, 33, 64, 65, 95, 96], svg: ['przeplyw', {
      title: 'KAPE pracuje w dwóch krokach',
      alt: 'C: badany dysk, E: nośnik.',
      steps: [{ code: 'C:', lines: ['Prefetch,', 'rejestr'], tone: 'net' }, { code: 'target', lines: ['kopiuje', 'na E:'], tone: 'ok' }, { code: 'module', lines: ['czyta', 'kopię'], tone: 'ok' }, { code: 'CSV', lines: ['tabela', 'na E:'], tone: 'ok' }],
      note: 'Sam target nie zrobi tabeli.' }] },
    { plik: 'blokada', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Plik SYSTEM jest zajęty',
      alt: 'Trzy sposoby kopiowania.',
      rows: [{ name: 'zwykłe copy', desc: 'Windows używa pliku', tag: 'odmowa', tone: 'no' }, { name: 'odczyt z dysku', desc: 'omija blokadę pliku', tag: 'działa', tone: 'ok' }, { name: 'kopia VSS', desc: 'stan z jednej chwili', tag: 'działa', tone: 'ok' }],
      note: 'Potem sprawdź, czy parser czyta kopię.' }] },
    { plik: 'licencja', pytania: [37, 38, 39, 79], svg: ['warstwy', {
      title: 'Darmowy nie znaczy: do pracy',
      alt: 'KAPE i umowa.',
      rows: [{ name: 'nauka w domu', desc: 'darmowa licencja', tag: 'można', tone: 'ok' }, { name: 'płatne zlecenie', desc: 'użycie komercyjne', tag: 'nie można', tone: 'no' }, { name: 'Enterprise', desc: 'licencja od Kroll', tag: 'można', tone: 'ok' }],
      note: 'Program zadziała tak samo, umowa nie.' }] },
    { plik: 'wersja', pytania: [40, 41, 42, 80], svg: ['warstwy', {
      title: 'Artefakt się przeprowadził',
      alt: 'Zestaw triage dla Windows.',
      rows: [{ name: 'przed 0.75', desc: 'wbudowany', tag: 'jest od razu', tone: 'ok' }, { name: 'od 0.75', desc: 'Windows.Triage.Targets', tag: 'zaimportuj', tone: 'host' }, { name: 'numer wersji', desc: 'zapisz przy imporcie', tag: 'powtórzysz', tone: 'net' }],
      note: 'To zmiana wydania, a nie awaria.' }] },
    { plik: 'offline', pytania: [43, 44, 45, 77], svg: ['przeplyw', {
      title: 'Serwer bez sieci',
      alt: 'Offline collector.',
      steps: [{ code: 'zgoda', lines: ['i lista', 'artefaktów'], tone: 'net' }, { code: 'nośnik', lines: ['jeden', 'program'], tone: 'ok' }, { code: 'zbieranie', lines: ['zaszyfrowane', 'archiwum'], tone: 'ok' }, { code: 'analiza', lines: ['sprawdź', 'skrót'], tone: 'ok' }],
      note: 'Badanego hosta nie podłączaj dla wygody.' }] },
    { plik: 'usuniety', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Najpierw paczka, potem usuwanie',
      alt: 'Obcy plik na serwerze.',
      steps: [{ code: 'plik', lines: ['treść, czas,', 'właściciel'], tone: 'net' }, { code: 'paczka', lines: ['kopia', 'i skrót'], tone: 'ok' }, { code: 'usunięcie', lines: ['dopiero', 'teraz'], tone: 'ok' }, { code: 'odwrotnie', lines: ['nie ma', 'czego badać'], tone: 'no' }],
      note: 'Skasowany dowód znika razem z odpowiedziami.' }] },
    { plik: 'test', pytania: [49, 50, 51, 87, 90], svg: ['warstwy', {
      title: 'Czy pytanie w ogóle działa?',
      alt: 'Pięć próbek na hoście testowym.',
      rows: [{ name: 'próbka w /var/tmp', desc: 'właściwy plik', tag: '1 wiersz', tone: 'ok' }, { name: 'próbka jako fontcache', desc: 'inna nazwa, ta sama treść', tag: '1 wiersz', tone: 'ok' }, { name: 'inna treść', desc: 'ta sama nazwa', tag: '0 wierszy', tone: 'ok' }, { name: 'próbka w /home', desc: 'poza wzorcem', tag: '0 wierszy', tone: 'host' }],
      note: 'Zero z floty liczy się dopiero po takim teście.' }] },
    { plik: 'spis', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Host, o którym nikt nie wiedział',
      alt: 'Spis i klienci.',
      rows: [{ name: 'spis', desc: 'lista firmy', tag: 'nie ma go', tone: 'host' }, { name: 'Velociraptor', desc: 'klient odpowiada', tag: 'jest', tone: 'net' }, { name: 'właściciel', desc: 'kto go postawił i kiedy?', tag: 'wyjaśnij', tone: 'no' }],
      note: 'Zapomniany serwer rzadko dostaje poprawki.' }] },
    { plik: 'logi', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Cisza z zeszłego tygodnia',
      alt: 'Limit pliku logu.',
      rows: [{ name: 'tydzień temu', desc: 'wpisy już zastąpiono', tag: 'nie wiadomo', tone: 'no' }, { name: 'od wtorku', desc: 'najstarszy zachowany wpis', tag: 'są dane', tone: 'ok' }],
      note: 'Napisz w raporcie, od kiedy sięga log.' }] },
    { plik: 'paczka', pytania: [58, 59, 60, 61, 75, 76], svg: ['warstwy', {
      title: 'Paczka czy cały dysk?',
      alt: 'Jeden host z labu.',
      rows: [{ name: 'triage', desc: 'pliki z listy', tag: '8247 bajtów', tone: 'ok' }, { name: 'pliki na dysku', desc: 'wszystko, co istnieje', tag: '159 MB', tone: 'net' }, { name: 'pełny obraz', desc: 'także skasowane dane', tag: 'cały dysk', tone: 'host' }],
      note: 'Skasowanego pliku w paczce nie będzie.' }] },
    { plik: 'czas', pytania: [83, 84], svg: ['warstwy', {
      title: '20 dysków czy 4?',
      alt: '100 GB każdy, łącze 125 MB na sekundę.',
      rows: [{ name: '20 dysków', desc: '2000 GB', tag: '4,4 godziny', tone: 'no' }, { name: '4 dyski', desc: '400 GB', tag: '53 minuty', tone: 'ok' }, { name: '4 paczki', desc: '33 kB', tag: 'chwila', tone: 'ok' }],
      note: 'Triage wybiera, które dyski warto kopiować.' }] },
    { plik: 'slownik', pytania: [62, 63], svg: ['warstwy', {
      title: 'Pytanie, host, flota',
      alt: 'Słowa z Velociraptora.',
      rows: [{ name: 'VQL', desc: 'język pytania', tag: 'co', tone: 'net' }, { name: 'flow', desc: 'jedno zebranie z jednego hosta', tag: '1 host', tone: 'ok' }, { name: 'hunt', desc: 'to samo pytanie wszędzie', tag: 'wiele hostów', tone: 'ok' }],
      note: 'Hunt tworzy flow na każdym hoście.' }] },
    { plik: 'koniec', pytania: [100], svg: ['warstwy', {
      title: 'Czy na pewno posprzątane?',
      alt: 'To samo polowanie po usunięciu.',
      rows: [{ name: '0 trafień, 12 z 20', desc: 'ośmiu hostów nie sprawdzono', tag: 'za wcześnie', tone: 'no' }, { name: '0 trafień, 20 z 20', desc: 'odpowiedzieli wszyscy', tag: 'dobrze', tone: 'ok' }],
      note: 'Zapytaj też o zadania cron.' }] },
  ],
  '07': [
    { plik: 'deleted', pytania: [1, 2, 3, 61, 62], svg: ['przeplyw', {
      title: 'Program bez pliku',
      alt: 'Proces 121, kopia-agent.',
      steps: [{ code: 'start', lines: ['program', 'działa'], tone: 'net' }, { code: 'rm', lines: ['znika', 'nazwa'], tone: 'host' }, { code: '/proc/121/exe', lines: ['treść', 'nadal jest'], tone: 'ok' }, { code: 'kill, restart', lines: ['treść', 'znika'], tone: 'no' }],
      note: 'Skopiuj program, zanim zatrzymasz proces.' }] },
    { plik: 'apt', pytania: [4, 5, 6, 80], svg: ['warstwy', {
      title: 'Ten sam napis, dwie historie',
      alt: '(deleted) przy procesie.',
      rows: [{ name: 'po aktualizacji', desc: 'stara wersja z pakietu', tag: 'uruchom ponownie', tone: 'ok' }, { name: '/var/tmp/.cache', desc: 'obcy program, prawa roota', tag: 'zabezpiecz', tone: 'no' }],
      note: 'O ocenie decydują miejsce, czas i treść.' }] },
    { plik: 'data', pytania: [7, 8, 9, 63, 64, 65], svg: ['warstwy', {
      title: 'Kto zapisał tę datę?',
      alt: '/etc/cron.d/sysstat-old',
      rows: [{ name: 'mtime', desc: '2025-03-01, touch', tag: 'podrobiona', tone: 'no' }, { name: 'ctime', desc: '2026-12-18, jądro', tag: 'prawdziwa', tone: 'ok' }, { name: 'birth', desc: '2026-12-18, jądro', tag: 'prawdziwa', tone: 'ok' }],
      note: 'touch nie ustawi ctime na dowolny dzień.' }] },
    { plik: 'find', pytania: [10, 11, 12, 66], svg: ['warstwy', {
      title: 'Dwa pytania, dwa wyniki',
      alt: 'Szukanie nowych plików w /etc.',
      rows: [{ name: 'find -newermt', desc: 'patrzy na mtime', tag: '0 trafień', tone: 'no' }, { name: 'find -newerct', desc: 'patrzy na ctime', tag: '1 trafienie', tone: 'ok' }],
      note: 'Sprawdź pytanie na podłożonym pliku.' }] },
    { plik: 'historia', pytania: [13, 14, 15, 67, 68, 87, 88], svg: ['warstwy', {
      title: 'Historia zna tylko jedną sesję',
      alt: 'Konto deploy.',
      rows: [{ name: 'sesja 1', desc: 'zapisane polecenia', tag: '5', tone: 'ok' }, { name: 'sesja 2', desc: 'unset HISTFILE', tag: '0', tone: 'no' }, { name: 'czasy plików', desc: 'cron, usługa, who, log', tag: 'reszta zmian', tone: 'net' }],
      note: 'Brakujące polecenia opisz jako lukę.' }] },
    { plik: 'zero', pytania: [16, 17, 18, 91, 92], svg: ['warstwy', {
      title: 'Dlaczego auth.log jest pusty?',
      alt: 'Porównaj z auth.log.1.',
      rows: [{ name: 'rotacja', desc: 'auth.log.1 kończy się teraz', tag: 'bez przerwy', tone: 'ok' }, { name: 'czyszczenie', desc: 'auth.log.1 kończy się 3 dni temu', tag: 'luka', tone: 'no' }, { name: 'inny serwer', desc: 'kopia logów', tag: 'cała historia', tone: 'net' }],
      note: 'Rozmiar 0 pasuje do obu przypadków.' }] },
    { plik: 'gz', pytania: [19, 20, 21, 58, 59, 60, 69, 100], svg: ['warstwy', {
      title: 'Adres był w pliku .gz',
      alt: 'Szukanie obcego adresu.',
      rows: [{ name: 'grep auth.log*', desc: 'spakowanego nie przeczyta', tag: '0 plików', tone: 'no' }, { name: 'zgrep auth.log*', desc: 'rozpakuje w locie', tag: '1 plik', tone: 'ok' }, { name: 'auth.log.2.gz', desc: 'logowanie hasłem', tag: '9 dni temu', tone: 'host' }],
      note: 'Początek sprawy przesuwa się o 9 dni.' }] },
    { plik: 'dpkg', pytania: [22, 23, 24, 70], svg: ['warstwy', {
      title: 'Program inny niż w pakiecie',
      alt: 'dpkg -V coreutils',
      rows: [{ name: '??5??????', desc: 'inna suma kontrolna', tag: 'zmieniony', tone: 'no' }, { name: 'kopia who', desc: 'dowód, co ukrywało', tag: 'najpierw', tone: 'net' }, { name: 'plik z pakietu', desc: 'przywrócenie', tag: 'potem', tone: 'ok' }],
      note: 'Root mógł zmienić także bazę pakietów.' }] },
    { plik: 'who', pytania: [25, 26, 27, 71], svg: ['warstwy', {
      title: 'Dwa polecenia się nie zgadzają',
      alt: 'Obca sesja SSH.',
      rows: [{ name: 'who z serwera', desc: 'podmienione', tag: 'nic nie widzi', tone: 'no' }, { name: 'ss', desc: 'połączenie otwarte', tag: 'jest', tone: 'host' }, { name: 'własne narzędzie', desc: 'z czystego nośnika', tag: 'jest', tone: 'ok' }],
      note: 'Nie pytaj oszukanego programu drugi raz.' }] },
    { plik: 'fd', pytania: [28, 29, 30, 72], svg: ['przeplyw', {
      title: 'Restart zabrałby listę',
      alt: 'Plik lista.txt, 250 wierszy.',
      steps: [{ code: '/proc/121/fd', lines: ['numer 3', '(deleted)'], tone: 'host' }, { code: 'cp fd/3', lines: ['kopia', 'na inny dysk'], tone: 'ok' }, { code: 'sha256sum', lines: ['skrót', 'kopii'], tone: 'ok' }, { code: 'restart', lines: ['teraz', 'można'], tone: 'net' }],
      note: 'Skasowany plik żyje tyle, co proces.' }] },
    { plik: 'warstwa', pytania: [31, 32, 33, 75, 93], svg: ['warstwy', {
      title: 'Co znika z kontenerem?',
      alt: 'docker rm',
      rows: [{ name: 'warstwa zapisu', desc: 'wszystkie zmiany w plikach', tag: 'znika', tone: 'no' }, { name: 'obraz', desc: 'stan z początku', tag: 'zostaje', tone: 'ok' }, { name: 'wolumeny', desc: 'export ich nie zawiera', tag: 'kopiuj osobno', tone: 'host' }, { name: 'logi w SIEM', desc: 'poza kontenerem', tag: 'zostają', tone: 'ok' }],
      note: 'Najpierw diff i export, potem usuwanie.' }] },
    { plik: 'diff', pytania: [34, 35, 36, 76, 77, 96], svg: ['warstwy', {
      title: 'Trzy litery docker diff',
      alt: 'Co sprawdzić najpierw?',
      rows: [{ name: 'A', desc: 'sysstat-old, fontcache.service', tag: 'dodany', tone: 'no' }, { name: 'C', desc: '/usr/bin/who', tag: 'zmieniony', tone: 'no' }, { name: 'D', desc: 'plik z obrazu usunięto', tag: 'skasowany', tone: 'host' }],
      note: 'Cron i usługa przywracają program po restarcie.' }] },
    { plik: 'przejsciowy', pytania: [37, 38, 39, 95], svg: ['przeplyw', {
      title: 'Plik, którego diff nie widzi',
      alt: 'kopia-agent w kontenerze.',
      steps: [{ code: 'obraz', lines: ['nie ma', 'pliku'], tone: 'net' }, { code: 'w trakcie', lines: ['był', 'i działał'], tone: 'no' }, { code: 'teraz', lines: ['nie ma', 'pliku'], tone: 'net' }, { code: 'docker diff', lines: ['bez', 'różnicy'], tone: 'host' }],
      note: 'Szukaj go w /proc i w logu Falco.' }] },
    { plik: 'environ', pytania: [40, 41, 42, 78, 94], svg: ['przeplyw', {
      title: 'Hasło w załączniku',
      alt: 'Co zrobić po wklejeniu environ?',
      steps: [{ code: 'zgłoszenie', lines: ['czyta je', 'wiele osób'], tone: 'no' }, { code: 'lista', lines: ['kto mógł', 'zobaczyć?'], tone: 'net' }, { code: 'hasło', lines: ['wymień', 'na nowe'], tone: 'ok' }, { code: 'załącznik', lines: ['ogranicz', 'dostęp'], tone: 'ok' }],
      note: 'inspect.json też ma te zmienne.' }] },
    { plik: 'atime', pytania: [43, 44, 45, 73, 85], svg: ['przeplyw', {
      title: 'Badanie zostawia czas odczytu',
      alt: 'Bodyfile najpierw, treść potem.',
      steps: [{ code: 'bodyfile', lines: ['zapisz', 'czasy'], tone: 'ok' }, { code: 'sha256sum', lines: ['czyta', 'pliki'], tone: 'net' }, { code: 'atime', lines: ['dzisiejsza', 'godzina'], tone: 'host' }, { code: 'odwrotnie', lines: ['stary czas', 'przepadł'], tone: 'no' }],
      note: 'W labie cat zmienił atime o 4 sekundy.' }] },
    { plik: 'journal', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dziennik, który znika sam',
      alt: 'journald po restarcie.',
      rows: [{ name: 'brak /var/log/journal', desc: 'dziennik w pamięci', tag: 'pusty', tone: 'no' }, { name: 'z /var/log/journal', desc: 'dziennik na dysku', tag: 'zostaje', tone: 'ok' }, { name: 'kopia w SIEM', desc: 'na innym serwerze', tag: 'zostaje', tone: 'ok' }],
      note: 'Pusty dziennik nie zawsze jest czyszczeniem.' }] },
    { plik: 'restart', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Zabity proces wraca',
      alt: 'Usługa fontcache.',
      steps: [{ code: 'kill', lines: ['proces', 'znika'], tone: 'host' }, { code: 'systemd', lines: ['Restart=always', 'widzi brak'], tone: 'net' }, { code: 'start', lines: ['nowy', 'proces'], tone: 'no' }, { code: 'disable --now', lines: ['już', 'nie wraca'], tone: 'ok' }],
      note: 'Plik jednostki skopiuj przed wyłączeniem.' }] },
    { plik: 'uac', pytania: [52, 53, 54, 74, 97, 98], svg: ['warstwy', {
      title: 'Paczka z UAC',
      alt: 'Lab: 340 wpisów w 42,9 s.',
      rows: [{ name: 'czas', desc: 'rośnie z liczbą plików', tag: 'sprawdź w teście', tone: 'host' }, { name: 'uac.log', desc: 'kroki i błędy', tag: 'czy pełna?', tone: 'net' }, { name: 'SHA-256', desc: 'przed i po przeniesieniu', tag: 'czy ta sama?', tone: 'ok' }],
      note: 'Duży rozmiar nie znaczy, że paczka jest cała.' }] },
    { plik: 'ctime', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Nowy ctime, stara treść',
      alt: 'Plik aplikacji po wdrożeniu.',
      rows: [{ name: 'chown', desc: 'zmienia opis pliku', tag: 'nowy ctime', tone: 'host' }, { name: 'treść', desc: 'nikt jej nie ruszył', tag: 'stary mtime', tone: 'ok' }, { name: 'skrót', desc: 'taki sam jak w wydaniu', tag: 'zgodny', tone: 'ok' }],
      note: 'ctime nie jest też datą utworzenia.' }] },
    { plik: 'hex', pytania: [81, 82, 90], svg: ['warstwy', {
      title: 'Adres czytany od tyłu',
      alt: '0200007F:20FB, stan 01',
      rows: [{ name: '02 00 00 7F', desc: 'od końca: 7F 00 00 02', tag: '127.0.0.2', tone: 'ok' }, { name: '20FB', desc: '8192 + 240 + 11', tag: 'port 8443', tone: 'ok' }, { name: '01', desc: 'ESTABLISHED', tag: 'otwarte', tone: 'net' }],
      note: 'Portu nie odwracaj.' }] },
    { plik: 'starsza', pytania: [83, 84, 86, 89], svg: ['warstwy', {
      title: 'Która kolejność jest dziwna?',
      alt: 'mtime i czas utworzenia.',
      rows: [{ name: 'mtime po birth', desc: 'ktoś poprawił plik', tag: 'zwykłe', tone: 'ok' }, { name: 'mtime przed birth', desc: 'cp -p, tar, pakiet', tag: 'możliwe', tone: 'host' }, { name: 'mtime przed birth', desc: 'touch i zadanie z /var/tmp', tag: 'podejrzane', tone: 'no' }],
      note: 'Rozstrzyga treść i pochodzenie pliku.' }] },
    { plik: 'wyciek', pytania: [79], svg: ['przeplyw', {
      title: 'Dane właśnie wychodzą',
      alt: 'Co najpierw?',
      steps: [{ code: 'odetnij sieć', lines: ['wyciek', 'stoi'], tone: 'no' }, { code: '/proc', lines: ['proces', 'nadal żyje'], tone: 'ok' }, { code: 'kopia', lines: ['program', 'i lista'], tone: 'ok' }, { code: 'obraz', lines: ['spokojnie', 'na końcu'], tone: 'net' }],
      note: 'Odcięcie sieci zwykle nie zabija procesu.' }] },
    { plik: 'odnowa', pytania: [99], svg: ['warstwy', {
      title: 'Pięć znanych zmian i reszta',
      alt: 'Oszust miał prawa roota.',
      rows: [{ name: 'cron, usługa, who', desc: 'znalezione', tag: 'usuniesz', tone: 'ok' }, { name: 'szósta zmiana', desc: 'może ukryta', tag: 'nie wiadomo', tone: 'no' }, { name: 'nowy serwer', desc: 'czysty obraz, nowe hasła', tag: 'pewny', tone: 'ok' }],
      note: 'Dane przywróć sprzed pierwszego logowania.' }] },
  ],
  '08': [
    { plik: 'trzyslady', pytania: [1, 2, 3, 64, 67, 83], svg: ['warstwy', {
      title: 'Skasowano jeden ślad z trzech',
      alt: 'Po wyczyszczeniu danych w Chrome.',
      rows: [{ name: 'visits', desc: 'lista odwiedzonych stron', tag: '0', tone: 'no' }, { name: 'downloads', desc: 'pobranie i godzina', tag: '1', tone: 'ok' }, { name: 'łańcuch adresów', desc: 'dwa adresy', tag: '2', tone: 'ok' }, { name: 'Zone.Identifier', desc: 'przy samym pliku', tag: 'zostaje', tone: 'ok' }],
      note: 'Pobrania kasuje się w Chrome osobnym polem.' }] },
    { plik: 'lancuch', pytania: [4, 5, 6, 68], svg: ['przeplyw', {
      title: 'Adres, którego nie ma w wizytach',
      alt: 'Droga do czcionki.zip.',
      steps: [{ code: 'szukaj', lines: ['wizyta 1', 'widoczna'], tone: 'ok' }, { code: 'forum', lines: ['wizyta 2', 'widoczna'], tone: 'ok' }, { code: 'skroty', lines: ['tylko w łańcuchu', 'pobrania'], tone: 'no' }, { code: 'pliki', lines: ['czcionki.zip', '700 bajtów'], tone: 'net' }],
      note: 'Pełną drogę ma downloads_url_chains.' }] },
    { plik: 'rok1601', pytania: [7, 8, 9, 62, 63, 81, 82], svg: ['warstwy', {
      title: 'Od kiedy liczyć czas?',
      alt: '13442108375106248 w History.',
      rows: [{ name: 'od 1970', desc: 'tak liczy Firefox', tag: 'rok 2395', tone: 'no' }, { name: 'od 1601', desc: 'tak liczy Chrome', tag: '2026-12-18', tone: 'ok' }, { name: 'UTC', desc: '22:59:35', tag: 'w bazie', tone: 'ok' }, { name: 'Polska zimą', desc: 'jedna godzina więcej', tag: '23:59:35', tone: 'net' }],
      note: 'Sprawdź wzór na wizycie, której czas znasz.' }] },
    { plik: 'exfat', pytania: [10, 11, 12, 65, 66], svg: ['przeplyw', {
      title: 'Metka zgubiona po drodze',
      alt: 'Plik skopiowany na exFAT.',
      steps: [{ code: 'NTFS', lines: ['plik', 'i ZoneId=3'], tone: 'ok' }, { code: 'exFAT', lines: ['sam', 'plik'], tone: 'host' }, { code: 'NTFS', lines: ['nadal', 'bez metki'], tone: 'no' }, { code: 'History', lines: ['pobranie', 'jest'], tone: 'ok' }],
      note: 'Brak metki nie znaczy, że plik jest bezpieczny.' }] },
    { plik: 'duplikaty', pytania: [13, 14, 15, 69, 87], svg: ['warstwy', {
      title: 'Te same wpisy kilka razy',
      alt: 'Eksport UAL.',
      rows: [{ name: 'wiersze', desc: 'wszystko w pliku', tag: '9608', tone: 'host' }, { name: 'różne Id', desc: 'prawdziwe zdarzenia', tag: '5373', tone: 'ok' }],
      note: 'Licz różne Id, a nie wiersze.' }] },
    { plik: 'success', pytania: [16, 17, 18, 70, 95], svg: ['warstwy', {
      title: 'Success, które nie jest sukcesem',
      alt: '216 nieudanych logowań.',
      rows: [{ name: 'ResultStatus Success', desc: 'zapis się udał, logowanie nie', tag: '145', tone: 'no' }, { name: 'inny wynik', desc: 'to policzył zły filtr', tag: '71', tone: 'host' }, { name: 'UserLoginFailed', desc: 'pole Operation', tag: '216', tone: 'ok' }],
      note: 'W swojej aplikacji pisz UDANE albo NIEUDANE.' }] },
    { plik: 'rn', pytania: [19, 20, 21, 74, 88], svg: ['warstwy', {
      title: 'Litera m czy r i n?',
      alt: 'Dwie różne nazwy konta.',
      rows: [{ name: 'ITCompany', desc: 'prawdziwa nazwa', tag: 'm', tone: 'ok' }, { name: 'ITCornpany', desc: 'konto oszusta', tag: 'r i n', tone: 'no' }, { name: 'itcompany', desc: 'tylko mniejsze litery', tag: 'ta sama', tone: 'ok' }],
      note: 'Porównuj w programie, a nie na oko.' }] },
    { plik: 'reguly', pytania: [22, 23, 24, 25, 26, 27, 71, 72, 85, 86], svg: ['warstwy', {
      title: 'Hasło nowe, reguły stare',
      alt: 'Obie reguły nazywają się kropka.',
      rows: [{ name: 'nowe hasło', desc: 'jedno konto', tag: 'nie wystarczy', tone: 'host' }, { name: 'reguła skrzynki', desc: 'kasuje maile od ITCornpany', tag: 'jedna osoba', tone: 'no' }, { name: 'reguła transportu', desc: 'kopie na obcy Gmail', tag: 'cała firma', tone: 'no' }],
      note: 'Najpierw eksport reguł, potem usunięcie.' }] },
    { plik: 'posrednik', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Czyj to adres?',
      alt: 'Polecenie z panelu Exchange.',
      steps: [{ code: 'osoba', lines: ['loguje się', 'swój adres'], tone: 'ok' }, { code: 'panel', lines: ['klika', 'polecenie'], tone: 'net' }, { code: 'serwer', lines: ['wykonuje je', 'Microsoft'], tone: 'host' }, { code: 'wpis', lines: ['ma adres', 'serwera'], tone: 'host' }],
      note: 'Prawdziwy adres ma logowanie tej samej sesji.' }] },
    { plik: 'retencja', pytania: [31, 32, 33, 75, 76, 77, 89, 90], svg: ['warstwy', {
      title: 'Jak długo to pamiętają?',
      alt: 'Stan z grudnia 2026.',
      rows: [{ name: 'GitHub, zdarzenia Git', desc: 'klony i wypchnięcia', tag: '7 dni', tone: 'no' }, { name: 'Entra P1 i P2', desc: 'logowania', tag: '30 dni', tone: 'host' }, { name: 'M365 Standard', desc: 'dziennik działań', tag: '180 dni', tone: 'net' }, { name: 'atak sprzed 212 dni', desc: '212 minus 180', tag: 'brak 32 dni', tone: 'no' }],
      note: 'Własny SIEM ma czas ustalony przez firmę.' }] },
    { plik: 'licencja', pytania: [34, 35, 36, 78], svg: ['przeplyw', {
      title: 'Licencja nie cofa czasu',
      alt: 'Zakup po incydencie.',
      steps: [{ code: 'atak', lines: ['2 miesiące', 'temu'], tone: 'no' }, { code: 'kasowanie', lines: ['minęła', 'retencja'], tone: 'no' }, { code: 'zakup E5', lines: ['od dziś', 'dłużej'], tone: 'ok' }, { code: 'stare logi', lines: ['już ich', 'nie ma'], tone: 'host' }],
      note: 'W raporcie podaj, od kiedy są dane.' }] },
    { plik: 'klon', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Kto sklonował repozytorium?',
      alt: 'Klon sprzed 10 dni.',
      rows: [{ name: 'dziennik GitHub', desc: 'zdarzenia Git z 7 dni', tag: 'już nie ma', tone: 'no' }, { name: 'historia commitów', desc: 'nie zapisuje klonów', tag: 'nie wie', tone: 'host' }, { name: 'własny SIEM', desc: 'jeśli wysyłano dziennik', tag: 'jest', tone: 'ok' }],
      note: 'Wysyłkę włącz przed incydentem.' }] },
    { plik: 'baza', pytania: [40, 41, 42, 43, 44, 45, 61], svg: ['warstwy', {
      title: 'Nie otwieraj oryginału',
      alt: 'Plik History, baza SQLite.',
      rows: [{ name: 'zwykłe kopiowanie', desc: 'Chrome trzyma plik', tag: 'odmowa', tone: 'no' }, { name: 'VSS lub triage', desc: 'razem z -journal lub -wal', tag: 'kopia', tone: 'ok' }, { name: 'edytor na oryginale', desc: 'sam coś dopisze', tag: 'inny skrót', tone: 'no' }, { name: 'kopia do odczytu', desc: 'oryginał bez zmian', tag: 'ten sam skrót', tone: 'ok' }],
      note: 'Skrót oryginału porównaj przed i po.' }] },
    { plik: 'rozszerzenie', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Dodatek, który widzi wszystko',
      alt: 'Zainstalowany dzień przed kradzieżą.',
      rows: [{ name: 'manifest.json', desc: 'prawo: wszystkie strony', tag: 'duże', tone: 'no' }, { name: 'identyfikator', desc: 'który to dodatek w sklepie?', tag: 'sprawdź', tone: 'net' }, { name: 'data', desc: 'dzień przed kradzieżą sesji', tag: 'blisko', tone: 'host' }],
      note: 'Nazwa i ikona mogą udawać znany dodatek.' }] },
    { plik: 'edge', pytania: [49, 50, 51, 79], svg: ['przeplyw', {
      title: 'Historia analityka w dowodach',
      alt: 'Nowy profil Edge.',
      steps: [{ code: 'nowy profil', lines: ['miał być', 'pusty'], tone: 'ok' }, { code: 'Edge', lines: ['import', 'z Windows'], tone: 'host' }, { code: 'baza', lines: ['prywatne', 'strony'], tone: 'no' }, { code: 'lab', lines: ['obcy adres:', 'stop'], tone: 'ok' }],
      note: 'Lab używa nowego profilu Chrome.' }] },
    { plik: 'zakres', pytania: [52, 53, 54, 97, 98], svg: ['warstwy', {
      title: 'Jeden plik, nie całe życie',
      alt: 'Trzy profile na laptopie.',
      rows: [{ name: 'Chrome firmowy', desc: '22:50 do 23:10, jedna domena', tag: 'zacznij tutaj', tone: 'ok' }, { name: 'Firefox', desc: 'gdy wskaże go User-Agent', tag: 'może potem', tone: 'net' }, { name: 'Chrome prywatny', desc: 'potrzebna osobna podstawa', tag: 'nie ruszaj', tone: 'no' }],
      note: 'W raporcie zostają tylko potrzebne wiersze.' }] },
    { plik: 'dwakraje', pytania: [55, 56, 57, 99, 100], svg: ['warstwy', {
      title: 'Dwa kraje w 12 minut',
      alt: 'Jedno konto, dwa adresy.',
      rows: [{ name: 'VPN lub telefon', desc: 'właściciel to potwierdzi', tag: 'niewinne', tone: 'ok' }, { name: 'nowy adres', desc: 'reguły i role zaraz po wejściu', tag: 'przejęcie', tone: 'no' }, { name: 'pytanie mailem', desc: 'czyta je też złodziej', tag: 'zadzwoń', tone: 'host' }],
      note: 'Liczba logowań tego nie rozstrzyga.' }] },
    { plik: 'pobrany', pytania: [58, 59, 60, 80, 84, 91, 92], svg: ['warstwy', {
      title: 'Pobrany, otwarty, uruchomiony',
      alt: 'Trzy czynności, trzy ślady.',
      rows: [{ name: 'pobrany', desc: 'downloads, Zone.Identifier', tag: 'wiadomo', tone: 'ok' }, { name: 'otwarty', desc: 'opened=0 dotyczy przeglądarki', tag: 'sprawdź LNK', tone: 'host' }, { name: 'uruchomiony', desc: 'Prefetch, EDR', tag: 'sprawdź', tone: 'host' }, { name: 'kto siedział?', desc: 'baza tego nie wie', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Każdą czynność opisz osobnym zdaniem.' }] },
    { plik: 'role', pytania: [73], svg: ['warstwy', {
      title: 'Drugie konto administratora',
      alt: 'Co dostało ITCornpany?',
      rows: [{ name: '12:11:35', desc: 'także Global Administrator', tag: '8 ról', tone: 'no' }, { name: '12:13:13', desc: 'dostęp do cudzej poczty', tag: '3 skrzynki', tone: 'no' }, { name: '12:15:25', desc: 'poczta jako HenriettaM', tag: 'wysyłanie', tone: 'no' }],
      note: 'Reset hasła A.Thulile tego nie usuwa.' }] },
    { plik: 'operacje', pytania: [93, 94], svg: ['warstwy', {
      title: '5 wierszy, 25 operacji',
      alt: 'MailItemsAccessed z obcego adresu.',
      rows: [{ name: 'OperationCount', desc: '11 + 10 + 1 + 2 + 1', tag: '25', tone: 'ok' }, { name: 'IsThrottled False', desc: 'nic nie pominięto', tag: 'tak było', tone: 'ok' }, { name: 'IsThrottled True', desc: 'część wpisów pominięto', tag: 'mogło być więcej', tone: 'no' }],
      note: 'Ta sama wiadomość mogła wystąpić kilka razy.' }] },
    { plik: 'audyt', pytania: [96], svg: ['warstwy', {
      title: 'Co zapisać o nadaniu roli?',
      alt: 'Wpis audytu w JavaQuest.',
      rows: [{ name: 'kto, komu, co', desc: 'wykonawca, cel, rola', tag: 'zapisz', tone: 'ok' }, { name: 'przed i po', desc: 'puste, potem ADMIN', tag: 'zapisz', tone: 'ok' }, { name: 'skrót sesji', desc: 'łączy wpisy', tag: 'zapisz', tone: 'ok' }, { name: 'token sesji', desc: 'pozwala działać jako ta osoba', tag: 'nigdy', tone: 'no' }],
      note: 'Kopię wyślij do SIEM.' }] },
  ],
  '09': [
    { plik: 'przepis', pytania: [1, 2, 3, 62, 65], svg: ['przeplyw', {
      title: 'Skąd wzięło się 99 sekund?',
      alt: 'Czas istnienia Secret.zip.',
      steps: [{ code: '02:32:39', lines: ['plik', 'powstaje'], tone: 'net' }, { code: '02:34:18', lines: ['plik', 'skasowany'], tone: 'net' }, { code: 'odejmij', lines: ['60 + 39', 'sekund'], tone: 'ok' }, { code: '99 s', lines: ['szkic miał', '98'], tone: 'no' }],
      note: 'Wiersze i reguła pozwalają policzyć drugi raz.' }] },
    { plik: 'godzina', pytania: [4, 5, 6, 82], svg: ['warstwy', {
      title: 'Ta sama chwila, dwa zapisy',
      alt: 'Pierwsze udane logowanie RDP.',
      rows: [{ name: '03:21:48', desc: 'zegar spieszył o godzinę', tag: 'bez opisu', tone: 'no' }, { name: '02:21:48 UTC', desc: 'po korekcie 3600 s', tag: 'do raportu', tone: 'ok' }],
      note: 'Czas surowy zostaw w załączniku.' }] },
    { plik: 'dwieliczby', pytania: [7, 8, 9, 66], svg: ['warstwy', {
      title: 'Każda liczba potrzebuje opisu',
      alt: 'Trzy liczby z jednej sprawy.',
      rows: [{ name: '29 309', desc: 'próby połączenia, sieć', tag: 'to nie hasła', tone: 'host' }, { name: '95', desc: 'odrzucone hasła, log', tag: 'to są hasła', tone: 'ok' }, { name: '111 603', desc: 'bajty z DC01 na zewnątrz', tag: 'to nie rozmiar', tone: 'net' }],
      note: 'Napisz, co policzono i z którego pliku.' }] },
    { plik: 'pewnosc', pytania: [10, 11, 12, 63, 76, 93], svg: ['warstwy', {
      title: 'Ile naprawdę wiemy?',
      alt: 'Czy Secret.zip wysłano?',
      rows: [{ name: 'za', desc: 'ZIP istniał, połączenia otwarte', tag: 'możliwe', tone: 'ok' }, { name: 'brak', desc: 'treści ruchu i pliku u odbiorcy', tag: 'luka', tone: 'no' }, { name: 'inna wersja', desc: 'tylko usunięty', tag: 'też pasuje', tone: 'host' }],
      note: 'Uczciwe zdanie: możliwe, pewność średnia.' }] },
    { plik: 'crlf', pytania: [13, 14, 15, 73, 74, 87, 88], svg: ['warstwy', {
      title: 'Ten sam tekst, dwa skróty',
      alt: 'zdarzenia.csv',
      rows: [{ name: 'LF', desc: 'jeden bajt na końcu wiersza', tag: 'ae83785f...', tone: 'ok' }, { name: 'CRLF', desc: 'dwa bajty na końcu wiersza', tag: '88ab1804...', tone: 'no' }, { name: '.gitattributes', desc: 'oznacz dowód jako binary', tag: 'bez zamiany', tone: 'net' }],
      note: 'Nie poprawiaj dowodu, weź dobrą kopię.' }] },
    { plik: 'bajt', pytania: [16, 17, 18, 67, 90], svg: ['przeplyw', {
      title: 'Zły skrót kończy ocenę',
      alt: 'Zmieniono jeden bajt.',
      steps: [{ code: 'dowód', lines: ['1 bajt', 'inny'], tone: 'no' }, { code: 'godzina', lines: ['02:17:49 zamiast', '02:27:49'], tone: 'host' }, { code: 'SHA-256', lines: ['nie zgadza', 'się'], tone: 'no' }, { code: 'program', lines: ['przerywa', 'ocenę'], tone: 'ok' }],
      note: 'Liczby ze zmienionego dowodu nic nie znaczą.' }] },
    { plik: 'zakres', pytania: [19, 20, 21, 75, 81, 83, 91, 92], svg: ['warstwy', {
      title: 'Co widać, a co ktoś dopowiada?',
      alt: 'Trzy rodzaje zdań.',
      rows: [{ name: 'zapisano logowanie', desc: 'widać w logu', tag: 'fakt', tone: 'ok' }, { name: 'odgadnięto hasło', desc: '95 prób, potem sukces', tag: 'wniosek', tone: 'host' }, { name: 'popełnił przestępstwo', desc: 'decyduje sąd', tag: 'usuń', tone: 'no' }],
      note: 'Odpowiadaj tylko na pytania ze zlecenia.' }] },
    { plik: 'role', pytania: [22, 23, 24, 28, 29, 30, 68, 69, 71], svg: ['warstwy', {
      title: 'Kto jest kim w sprawie?',
      alt: 'Trzy role w Polsce.',
      rows: [{ name: 'świadek', desc: 'opowiada, co widział i robił', tag: 'administrator', tone: 'net' }, { name: 'biegły', desc: 'powołuje go sąd lub prokurator', tag: 'opinia', tone: 'ok' }, { name: 'autor z firmy', desc: 'zlecenie prywatne', tag: 'raport prywatny', tone: 'host' }],
      note: 'Świadek zdarzenia nie może być w sprawie biegłym.' }] },
    { plik: 'druga', pytania: [25, 26, 27, 70], svg: ['przeplyw', {
      title: 'Druga opinia od zera',
      alt: 'Dlaczego nie pokazywać pierwszej?',
      steps: [{ code: 'dowody', lines: ['te same', 'dane'], tone: 'net' }, { code: 'badanie', lines: ['bez cudzej', 'opinii'], tone: 'ok' }, { code: 'wynik', lines: ['własny', 'wniosek'], tone: 'ok' }, { code: 'porównanie', lines: ['dopiero', 'teraz'], tone: 'net' }],
      note: 'Zgodność coś znaczy, gdy nikt nie przepisywał.' }] },
    { plik: 'zrzut', pytania: [31, 32, 33, 58, 59, 60, 61], svg: ['warstwy', {
      title: 'Obrazek czy przepis?',
      alt: 'Co dostaje recenzent?',
      rows: [{ name: 'zrzut ekranu', desc: 'widać wynik, nie drogę', tag: 'nie powtórzy', tone: 'no' }, { name: 'sama nazwa plaso', desc: 'inna wersja, inny licznik', tag: 'nie powtórzy', tone: 'no' }, { name: 'polecenie i wersja', desc: 'te same dane wejściowe', tag: 'powtórzy', tone: 'ok' }],
      note: 'Druga osoba powinna dostać ten sam wynik.' }] },
    { plik: 'niewygodny', pytania: [34, 35, 36, 100], svg: ['warstwy', {
      title: 'Data, która nie pasuje',
      alt: 'Plik z 18 czy z 19 września?',
      rows: [{ name: 'usunięta z osi', desc: 'nikt nie wie, że była', tag: 'ukryta', tone: 'no' }, { name: 'na osi z opisem', desc: 'nie zgadza się z dwoma śladami', tag: 'uczciwie', tone: 'ok' }],
      note: 'Niewygodny ślad też należy do raportu.' }] },
    { plik: 'konto', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Konto ala czy Ala?',
      alt: 'Jedno logowanie w logu.',
      rows: [{ name: 'konto ala', desc: 'log to zapisał', tag: 'fakt', tone: 'ok' }, { name: 'urządzenie i MFA', desc: 'czyj telefon to zatwierdził?', tag: 'sprawdź', tone: 'net' }, { name: 'Ala', desc: 'hasło mógł mieć ktoś inny', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Najpierw zapytaj Alę innym kanałem.' }] },
    { plik: 'wersja', pytania: [40, 41, 42, 95, 96], svg: ['warstwy', {
      title: 'A gdyby było inaczej?',
      alt: 'Wniosek: hasło odgadnięto.',
      rows: [{ name: 'odgadnięto', desc: '95 prób, potem sukces', tag: 'pasuje', tone: 'ok' }, { name: 'hasło z wycieku', desc: 'seria prób też by była', tag: 'też pasuje', tone: 'host' }, { name: 'źródło hasła', desc: 'nie ma go w logu', tag: 'nie wiadomo', tone: 'no' }],
      note: 'Zapytaj, jaki ślad rozróżni obie wersje.' }] },
    { plik: 'streszczenie', pytania: [43, 44, 45, 77], svg: ['przeplyw', {
      title: 'Pierwsza strona dla zarządu',
      alt: '80 stron raportu.',
      steps: [{ code: '1 strona', lines: ['odpowiedzi', 'na pytania'], tone: 'ok' }, { code: 'ustalenia', lines: ['fakty', 'i źródła'], tone: 'net' }, { code: 'wnioski', lines: ['pewność', 'i inne wersje'], tone: 'net' }, { code: 'załączniki', lines: ['pełne', 'wyniki'], tone: 'host' }],
      note: 'Skrócić można początek, nie dowody.' }] },
    { plik: 'wydanie', pytania: [46, 47, 48, 78], svg: ['przeplyw', {
      title: 'Który plik jest final?',
      alt: 'Poprawka po wydaniu.',
      steps: [{ code: '1.0', lines: ['skrót', 'i data'], tone: 'ok' }, { code: 'błąd', lines: ['ktoś go', 'zauważa'], tone: 'host' }, { code: '1.1', lines: ['opis', 'zmiany'], tone: 'ok' }, { code: '1.0', lines: ['nadal', 'dostępna'], tone: 'net' }],
      note: 'Podmieniony po cichu plik podważa oba.' }] },
    { plik: 'ai', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Adres, którego nie ma w logu',
      alt: 'Streszczenie zrobione przez AI.',
      steps: [{ code: 'AI', lines: ['podaje', 'adres'], tone: 'host' }, { code: 'log', lines: ['szukasz', 'wiersza'], tone: 'net' }, { code: 'brak wiersza', lines: ['adres', 'usuń'], tone: 'no' }, { code: 'metoda', lines: ['opisz', 'użycie AI'], tone: 'ok' }],
      note: 'Każdy fakt musi mieć wiersz źródłowy.' }] },
    { plik: 'odbiorcy', pytania: [52, 53, 54, 97, 98], svg: ['warstwy', {
      title: 'Trzech odbiorców, te same liczby',
      alt: 'Co dostaje każdy?',
      rows: [{ name: 'zarząd', desc: 'streszczenie, skutki, decyzje', tag: '1 strona', tone: 'ok' }, { name: 'ubezpieczyciel', desc: 'daty, szkoda, koszty', tag: 'według umowy', tone: 'net' }, { name: 'hosting', desc: 'adresy, godziny, zasoby', tag: 'bez klientów', tone: 'host' }],
      note: '5870 adresów klientów nie wysyłaj nikomu.' }] },
    { plik: 'niebadane', pytania: [55, 56, 57, 94], svg: ['warstwy', {
      title: 'Dobra odpowiedź w sądzie',
      alt: 'Pytanie o plik spoza badania.',
      rows: [{ name: 'pewnie był groźny', desc: 'domysł brzmi jak wynik', tag: 'źle', tone: 'no' }, { name: 'nie badałem tego', desc: 'zgodne z listą materiału', tag: 'dobrze', tone: 'ok' }, { name: 'proszę powtórzyć', desc: 'gdy pytanie jest niejasne', tag: 'dobrze', tone: 'ok' }],
      note: 'Potem nie dopowiadaj, żeby wypełnić ciszę.' }] },
    { plik: 'uwagi', pytania: [64, 80, 99], svg: ['warstwy', {
      title: '17, 1 i 0 uwag',
      alt: 'Program sprawdza trzy wersje.',
      rows: [{ name: 'zły raport', desc: 'brak źródeł, zła godzina', tag: '17', tone: 'no' }, { name: 'szkic', desc: '98 zamiast 99', tag: '1', tone: 'host' }, { name: 'po poprawce', desc: 'liczby się zgadzają', tag: '0', tone: 'ok' }],
      note: 'Sens wniosków nadal ocenia człowiek.' }] },
    { plik: 'typy', pytania: [89], svg: ['warstwy', {
      title: '99 nie równa się 99',
      alt: 'Java, metoda equals().',
      rows: [{ name: 'Integer 99 i Integer 99', desc: 'ten sam typ', tag: 'true', tone: 'ok' }, { name: 'Integer 99 i Long 99', desc: 'różne typy', tag: 'false', tone: 'no' }],
      note: 'Ustal jeden typ liczb przed porównaniem.' }] },
    { plik: 'darek', pytania: [72, 84, 85, 86], svg: ['warstwy', {
      title: 'Czego brakuje w opinii Darka?',
      alt: 'Plik ukradziono. Podpis.',
      rows: [{ name: 'data i podpis', desc: 'są', tag: 'jest', tone: 'ok' }, { name: 'co zbadano i jak', desc: 'brak sprawozdania', tag: 'brak', tone: 'no' }, { name: 'co zobaczono', desc: 'brak spostrzeżeń', tag: 'brak', tone: 'no' }, { name: 'uzasadnienie', desc: 'skąd ten wniosek?', tag: 'brak', tone: 'no' }],
      note: 'Bez tego zostaje tylko wiara w autora.' }] },
  ],
  '10': [
    { plik: 'zegar', pytania: [1, 2, 3, 43, 44, 45, 62, 63], svg: ['warstwy', {
      title: 'Dwa zegary, jedna różnica',
      alt: 'Czas komputera i czas z sieci.',
      rows: [{ name: 'pobrany program', desc: '03:24:12 i 02:24:06', tag: '3605 s', tone: 'net' }, { name: 'start na DC01', desc: '03:56:37 i 02:56:38', tag: '3599 s', tone: 'net' }, { name: 'start na DESKTOP', desc: '03:40:49 i 02:40:49', tag: '3599 s', tone: 'net' }, { name: 'poprawka', desc: 'oba komputery', tag: 'minus 3600 s', tone: 'ok' }],
      note: 'Drobne różnice biorą się z opóźnienia zapisu.' }] },
    { plik: 'skroty', pytania: [4, 5, 6, 64, 67], svg: ['warstwy', {
      title: 'Jeden plik w czterech miejscach',
      alt: 'coreupdater.exe, 7168 bajtów.',
      rows: [{ name: 'sieć do DC01', desc: '02:24:06', tag: 'eed41b4500e4', tone: 'ok' }, { name: 'dysk DC01', desc: 'System32', tag: 'eed41b4500e4', tone: 'ok' }, { name: 'sieć do DESKTOP', desc: '02:39:58', tag: 'eed41b4500e4', tone: 'ok' }, { name: 'dysk DESKTOP', desc: 'System32', tag: 'eed41b4500e4', tone: 'ok' }],
      note: 'Równe skróty łączą ruch z dyskiem.' }] },
    { plik: 'autostart', pytania: [7, 8, 9, 65], svg: ['warstwy', {
      title: 'Dwoje bocznych drzwi',
      alt: 'Na każdej z dwóch maszyn.',
      rows: [{ name: 'usługa', desc: 'startuje z systemem', tag: 'usunięta', tone: 'ok' }, { name: 'klucz Run', desc: 'startuje przy logowaniu', tag: 'został', tone: 'no' }],
      note: 'Szukaj wszystkich miejsc, a nie pierwszego.' }] },
    { plik: 'przeskok', pytania: [10, 11, 12, 66, 71, 83, 84], svg: ['przeplyw', {
      title: 'Program zniknął, połączenie nie',
      alt: 'Serwer DC01.',
      steps: [{ code: '3644', lines: ['coreupdater', '15 sekund'], tone: 'host' }, { code: 'spoolsv', lines: ['obcy kod', 'PID 3724'], tone: 'no' }, { code: 'C2', lines: ['sesja działa', '2 h 42 min'], tone: 'no' }, { code: 'netscan', lines: ['nadal pokazuje', '3644'], tone: 'net' }],
      note: 'Netscan podaje, kto połączenie utworzył.' }] },
    { plik: 'logowanie', pytania: [13, 14, 15, 69, 79, 87], svg: ['przeplyw', {
      title: 'Dzwonek otworzył drzwi',
      alt: 'DESKTOP, czas po korekcie.',
      steps: [{ code: '04:08:16', lines: ['pulpit', 'ricksanchez'], tone: 'net' }, { code: '04:08:37', lines: ['PowerShell', 'z klucza Run'], tone: 'host' }, { code: '04:08:43', lines: ['drugi', 'PowerShell'], tone: 'host' }, { code: '04:08:45', lines: ['nowa sesja', 'C2'], tone: 'no' }],
      note: 'Najpierw odetnij sieć, potem ewentualnie loguj.' }] },
    { plik: 'koniec', pytania: [16, 17, 18, 68, 95, 96], svg: ['warstwy', {
      title: 'Kiedy to się skończyło?',
      alt: '19 września 2020, UTC.',
      rows: [{ name: '02:57:41', desc: 'koniec ostatniego RDP', tag: 'to nie koniec', tone: 'host' }, { name: '05:38:51', desc: 'ostatni pakiet C2 z DC01', tag: '3 sesje', tone: 'no' }, { name: '05:38:57', desc: 'koniec zapisu ruchu', tag: 'dalej nie wiemy', tone: 'net' }],
      note: 'Koniec nagrania to nie koniec ataku.' }] },
    { plik: 'secret', pytania: [19, 20, 21, 55, 56, 57, 74], svg: ['warstwy', {
      title: 'Co wiemy o Secret.zip?',
      alt: 'Serwer DC01.',
      rows: [{ name: 'czas życia', desc: 'od 02:32:39 do 02:34:18', tag: '99 s', tone: 'ok' }, { name: 'pliki w katalogu', desc: 'cztery krótkie teksty', tag: '674 B', tone: 'ok' }, { name: 'ruch do C2', desc: 'w tym samym czasie', tag: '6528 B', tone: 'host' }, { name: 'treść', desc: 'ruch zaszyfrowany, rekord zajęty', tag: 'brak', tone: 'no' }],
      note: 'Wysłanie możliwe, pewność średnia.' }] },
    { plik: 'loot', pytania: [22, 23, 24, 85, 86], svg: ['warstwy', {
      title: 'Jedna sekunda odstaje',
      alt: 'Ile DESKTOP wysłał do C2?',
      rows: [{ name: '02:47:06', desc: 'największa sekunda', tag: '132 192 B', tone: 'no' }, { name: 'następna', desc: 'druga największa', tag: '30 416 B', tone: 'host' }, { name: 'loot.zip', desc: 'ścieżka znaleziona w pamięci', tag: 'pasuje', tone: 'net' }],
      note: 'Szczyt mówi ile i kiedy, ale nie co.' }] },
    { plik: 'data2010', pytania: [25, 26, 27, 75], svg: ['warstwy', {
      title: '2010 czy 2020?',
      alt: 'Usługa coreupdater na DC01.',
      rows: [{ name: '14.04.2010', desc: 'nagłówek programu', tag: 'data budowy', tone: 'host' }, { name: 'zdarzenie 7045', desc: '02:27:49, 19.09.2020', tag: 'data instalacji', tone: 'ok' }],
      note: 'Na osi czasu jest 7045.' }] },
    { plik: 'sledczy', pytania: [28, 29, 30, 78], svg: ['warstwy', {
      title: 'Nie każdy nowy plik to atak',
      alt: 'ad_driver.sys w katalogu Temp.',
      rows: [{ name: 'czas pliku', desc: 'ta sama sekunda co obraz pamięci', tag: 'pasuje', tone: 'net' }, { name: 'FTK Imager', desc: 'właśnie działał', tag: 'pasuje', tone: 'net' }, { name: 'wniosek', desc: 'ślad zbierania dowodów', tag: 'opisz w raporcie', tone: 'ok' }],
      note: 'Zapisuj, co uruchamiasz na badanej maszynie.' }] },
    { plik: 'beth', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Data, którą ktoś cofnął',
      alt: 'Beth_Secret.txt',
      rows: [{ name: 'data widoczna', desc: '18.09, cofnięta', tag: 'fałszywa', tone: 'no' }, { name: 'data przy nazwie', desc: '19.09, 02:34:56', tag: 'prawdziwa', tone: 'ok' }, { name: 'dziennik USN', desc: '02:38:20 zmiana dat', tag: 'moment cofnięcia', tone: 'net' }],
      note: 'Eksplorator pokazuje tylko tę cofniętą.' }] },
    { plik: 'droga', pytania: [34, 35, 36, 61], svg: ['przeplyw', {
      title: 'Z internetu przez DC01 dalej',
      alt: 'Dwa przejścia RDP.',
      steps: [{ code: 'internet', lines: ['zgaduje', 'hasło'], tone: 'no' }, { code: 'DC01', lines: ['02:21:48', 'wejście'], tone: 'no' }, { code: 'mstsc', lines: ['02:35:55', 'z DC01'], tone: 'host' }, { code: 'DESKTOP', lines: ['druga', 'maszyna'], tone: 'no' }],
      note: 'Napraw obie maszyny naraz.' }] },
    { plik: 'netscan', pytania: [37, 38, 39], svg: ['warstwy', {
      title: 'Puste pole to nie odpowiedź',
      alt: 'Połączenia na DESKTOP.',
      rows: [{ name: 'netscan', desc: 'właściciela nie odczytano', tag: 'nie wiadomo', tone: 'host' }, { name: 'zapis ruchu', desc: 'te same porty', tag: 'pasuje', tone: 'ok' }, { name: 'pamięć PowerShell', desc: 'obszary 36, 57, 107', tag: 'obcy kod', tone: 'no' }],
      note: 'Pisz: nie odczytano, a nie: brak.' }] },
    { plik: 'admin', pytania: [40, 41, 42, 70, 90], svg: ['warstwy', {
      title: 'Czyje prawa dostanie program?',
      alt: 'Autostart działa z prawami osoby.',
      rows: [{ name: 'Domain Admins', desc: 'cała domena', tag: 'najgorzej', tone: 'no' }, { name: 'konto zwykłe', desc: 'jeden komputer', tag: 'mniejsza szkoda', tone: 'ok' }, { name: 'migawka maszyny', desc: 'bez logowania', tag: 'najlepiej', tone: 'ok' }],
      note: 'Do administracji służy osobne konto i komputer.' }] },
    { plik: 'krbtgt', pytania: [46, 47, 48, 94], svg: ['warstwy', {
      title: 'Dlaczego krbtgt dwa razy?',
      alt: 'Domena pamięta dwa klucze.',
      rows: [{ name: 'przed zmianą', desc: 'napastnik zna klucz A', tag: 'A działa', tone: 'no' }, { name: 'po pierwszej', desc: 'nowy B, poprzedni A', tag: 'A nadal działa', tone: 'host' }, { name: 'po drugiej', desc: 'nowy C, poprzedni B', tag: 'A odrzucony', tone: 'ok' }],
      note: 'Między zmianami daj czas na replikację.' }] },
    { plik: 'ulotne', pytania: [49, 50, 51, 80, 89], svg: ['przeplyw', {
      title: 'Co znika najszybciej?',
      alt: 'Kolejność na przejętej maszynie.',
      steps: [{ code: '1. sieć', lines: ['odetnij', 'kabel'], tone: 'net' }, { code: '2. pamięć', lines: ['obcy kod', 'bez pliku'], tone: 'no' }, { code: '3. dysk', lines: ['logi', 'i rejestr'], tone: 'host' }, { code: '4. restart', lines: ['dopiero', 'teraz'], tone: 'ok' }],
      note: 'Restart na początku kasuje pamięć.' }] },
    { plik: 'ioc', pytania: [52, 53, 54, 91, 92], svg: ['warstwy', {
      title: 'Co napastnik zmieni w minutę?',
      alt: 'Wskaźniki z tego przypadku.',
      rows: [{ name: 'adres IP i MD5', desc: 'nowy serwer, nowy plik', tag: 'mało trwałe', tone: 'no' }, { name: 'usługa i klucz Run', desc: 'inna nazwa', tag: 'średnio', tone: 'host' }, { name: 'spoolsv do internetu', desc: 'sposób działania', tag: 'trwalsze', tone: 'ok' }],
      note: 'Adres z 2020 roku potrzebuje daty ważności.' }] },
    { plik: 'notatka', pytania: [58, 59, 60], svg: ['warstwy', {
      title: 'Dwie godziny powstania ZIP-a',
      alt: 'Skąd pochodzi każda?',
      rows: [{ name: '02:31', desc: 'notatka autora przypadku', tag: 'przybliżona', tone: 'host' }, { name: '02:32:39', desc: 'dziennik USN', tag: 'do raportu', tone: 'ok' }],
      note: 'Różnicę wyjaśnij jednym zdaniem.' }] },
    { plik: 'plany', pytania: [76, 77, 93], svg: ['warstwy', {
      title: 'Ile dróg zostaje?',
      alt: 'Trzy plany naprawy.',
      rows: [{ name: 'plan A', desc: 'tylko DC01 i zapora', tag: '6 dróg', tone: 'no' }, { name: 'plan B', desc: 'obie maszyny i restart', tag: '3 drogi', tone: 'host' }, { name: 'plan C', desc: 'izolacja, odbudowa, nowe hasła', tag: 'cel: 0', tone: 'ok' }],
      note: 'Po planie B zostają hasło i dwa klucze Run.' }] },
    { plik: 'dwarozw', pytania: [72, 97, 98], svg: ['warstwy', {
      title: 'Co zatrzyma wejście?',
      alt: 'RDP dostępne z internetu.',
      rows: [{ name: 'VPN z MFA', desc: 'samo hasło nie wystarczy', tag: 'zatrzymuje', tone: 'ok' }, { name: 'skan co tydzień', desc: 'plik po kilku dniach', tag: 'za późno', tone: 'host' }, { name: 'dłuższe logi', desc: 'lepsze śledztwo', tag: 'nie zatrzymują', tone: 'net' }],
      note: 'Bez wejścia nie ma C2 ani wysyłania.' }] },
    { plik: 'odejmij', pytania: [81, 82], svg: ['przeplyw', {
      title: '113 sekund',
      alt: 'Usługa na DESKTOP.',
      steps: [{ code: '03:42:42', lines: ['zegar', 'komputera'], tone: 'host' }, { code: '02:42:42', lines: ['minus', 'godzina'], tone: 'ok' }, { code: '02:40:49', lines: ['sesja C2', 'z sieci'], tone: 'net' }, { code: '113 s', lines: ['1 min', '53 s'], tone: 'ok' }],
      note: 'Czasu z sieci nie poprawiasz.' }] },
    { plik: 'zero', pytania: [88], svg: ['warstwy', {
      title: 'Nie znam błędu zegara',
      alt: 'Co ma zrobić metoda popraw()?',
      rows: [{ name: 'przyjmuje 0', desc: 'wynik wygląda dobrze', tag: 'ukryty błąd', tone: 'no' }, { name: 'rzuca wyjątek', desc: 'trzeba zmierzyć zegar', tag: 'błąd widać', tone: 'ok' }],
      note: 'Brak danych to nie zero.' }] },
    { plik: 'zdania', pytania: [73, 99, 100], svg: ['warstwy', {
      title: 'Pięć zdań dla właściciela',
      alt: 'Fakt, wniosek i decyzja.',
      rows: [{ name: 'zalogowała się', desc: 'zapisane w logu', tag: 'fakt', tone: 'ok' }, { name: 'prawdopodobnie', desc: 'ruch pasuje, treści brak', tag: 'wniosek', tone: 'host' }, { name: 'prosimy o zgodę', desc: 'odcięcie, odbudowa, hasła', tag: 'decyzja', tone: 'net' }],
      note: 'Otwarcie przepisu to fakt: powstał skrót .lnk.' }] },
  ],
};
