module.exports = {
  '01': [
    { plik: 'budowa', pytania: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 49, 50, 58], svg: ['przeplyw', {
      title: 'Z czego składa się wiadomość?',
      alt: 'Pusta linia oddziela pola od treści.',
      steps: [{ code: 'pierwsza linia', lines: ['GET /a?x=1', 'HTTP/1.1'], tone: 'net' }, { code: 'pola', lines: ['Host:', 'api.example.test'], tone: 'ok' }, { code: 'pusta linia', lines: ['CRLF CRLF', '4 bajty'], tone: 'host' }, { code: 'treść', lines: ['może jej', 'nie być'], tone: 'brak' }],
      note: 'Część adresu po # zostaje w przeglądarce.' }] },
    { plik: 'koniec', pytania: [22, 23, 24, 25, 26, 33, 34, 55, 60], svg: ['warstwy', {
      title: 'Skąd wiadomo, gdzie jest koniec?',
      alt: 'O obecności treści decyduje najpierw metoda i kod, dopiero potem długość.',
      rows: [{ name: 'HEAD, 204, 304', desc: 'treści nie ma, nawet gdy podano długość', tag: '0 B', tone: 'no' }, { name: 'chunked', desc: 'czytaj do zerowego kawałka', tag: 'rozmiar 0', tone: 'ok' }, { name: 'Content-Length', desc: 'czytaj dokładnie tyle bajtów', tag: 'np. 10 B', tone: 'ok' }, { name: 'brak obu, odpowiedź', desc: 'czytaj do zamknięcia', tag: 'bez pewności', tone: 'host' }],
      note: 'Żądanie bez obu pól nie ma treści.' }] },
    { plik: 'chunked', pytania: [27, 28, 29, 30, 31, 32], svg: ['skala', {
      title: 'Jak czytać kawałki?',
      alt: 'Rozmiar jest szesnastkowy i nie obejmuje CRLF.',
      parts: [{ label: '3', sub: 'rozmiar', tone: 'net' }, { label: 'Atl', sub: '3 bajty', tone: 'ok' }, { label: '2', sub: 'rozmiar', tone: 'net' }, { label: 'as', sub: '2 bajty', tone: 'ok' }, { label: '0', sub: 'koniec', tone: 'no' }],
      marks: [{ part: 4, at: 0, label: 'dalej tylko trailer', tone: 'no' }],
      note: 'Razem: Atlas, 5 bajtów. Każdą część kończy CRLF. Rozmiar A to 10.' }] },
    { plik: 'odczyty', pytania: [15, 16, 20, 42, 45, 48, 53], svg: ['skala', {
      title: 'Dlaczego jeden odczyt to za mało?',
      alt: 'Porcje z sieci nie pokrywają się z wiadomością.',
      parts: [{ label: '7 B', sub: 'odczyt 1', tone: 'ok' }, { label: '7 B', sub: 'odczyt 2', tone: 'ok' }, { label: '…', sub: 'kolejne', tone: 'brak' }, { label: '1 B', sub: 'odczyt 16', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'początek', tone: 'net' }, { part: 3, at: 1, label: 'cała odpowiedź', tone: 'ok' }],
      note: 'Przebieg z lekcji: 16 odczytów buforem 7 B.' }] },
    { plik: 'czekanie', pytania: [21, 39, 44, 59], svg: ['warstwy', {
      title: 'Mam 200. Czy to już wszystko?',
      alt: 'Kod przychodzi przed treścią, więc nie dowodzi jej kompletności.',
      rows: [{ name: 'przyszło 10 z 10 B', desc: 'połączenie nadal otwarte', tag: 'gotowe', tone: 'ok' }, { name: 'przyszło 8 z 10 B', desc: 'połączenie zamknięte', tag: 'niepełne', tone: 'no' }, { name: 'czekam na zamknięcie', desc: 'a serwer trzyma połączenie', tag: 'zawieszenie', tone: 'host' }],
      note: 'Zapisz długość zapowiedzianą, odebraną i powód końca.' }] },
    { plik: 'sprzeczne', pytania: [35, 36, 37, 38, 52], svg: ['przeplyw', {
      title: 'Czym grozi niejasny koniec?',
      alt: 'Proxy i serwer mogą inaczej podzielić te same bajty.',
      steps: [{ code: 'żądanie', lines: ['długość i chunked', 'jednocześnie'], tone: 'host' }, { code: 'proxy', lines: ['wierzy', 'jednemu polu'], tone: 'net' }, { code: 'serwer', lines: ['wierzy', 'drugiemu'], tone: 'net' }, { code: 'skutek', lines: ['reszta staje się', 'ukrytym żądaniem'], tone: 'no' }],
      note: 'Dlatego sprzeczne wiadomości się odrzuca.' }] },
    { plik: 'pola', pytania: [6, 13, 14, 17, 19, 46, 47, 51, 57], svg: ['warstwy', {
      title: 'Co mówi które pole?',
      alt: 'Każde pole odpowiada na inne pytanie o wiadomość.',
      rows: [{ name: 'Accept', desc: 'jaką odpowiedź chcę dostać', tag: 'prośba', tone: 'net' }, { name: 'Content-Type', desc: 'czym jest dołączona treść', tag: 'typ, charset', tone: 'ok' }, { name: 'Content-Encoding', desc: 'jak ją skompresowano', tag: 'np. gzip', tone: 'host' }, { name: 'Transfer-Encoding', desc: 'jak ją podzielono w drodze', tag: 'chunked', tone: 'brak' }],
      note: 'Content-Length liczy bajty po kompresji, bez pól.' }] },
    { plik: 'jawne', pytania: [40, 41, 56], svg: ['przeplyw', {
      title: 'Gdzie widać hasło?',
      alt: 'TLS chroni tylko odcinek do miejsca, w którym się kończy.',
      steps: [{ code: 'klient', lines: ['Authorization', 'jawnie'], tone: 'host' }, { code: 'sieć', lines: ['TLS:', 'zaszyfrowane'], tone: 'ok' }, { code: 'proxy', lines: ['kończy TLS,', 'widzi wszystko'], tone: 'no' }, { code: 'serwer', lines: ['dalszy odcinek', 'może być jawny'], tone: 'host' }],
      note: 'Samo HTTP niczego nie szyfruje.' }] },
    { plik: 'proba1', pytania: [61, 62, 63, 64], svg: ['skala', {
      title: 'Próba 1: ile to bajtów?',
      alt: 'Treść: Atlas. Razem 5 bajtów w UTF-8.',
      parts: [{ label: 'A', sub: '1 B', tone: 'ok' }, { label: 't', sub: '1 B', tone: 'ok' }, { label: 'l', sub: '1 B', tone: 'ok' }, { label: 'a', sub: '1 B', tone: 'ok' }, { label: 's', sub: '1 B', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'razem 5 B', tone: 'net' }],
      note: 'Kawałek chunked: 5. Bufor 3 B: co najmniej 2 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba2', pytania: [65, 66, 67, 68], svg: ['skala', {
      title: 'Próba 2: ile to bajtów?',
      alt: 'Treść: Zażółć. Razem 10 bajtów w UTF-8.',
      parts: [{ label: 'Z', sub: '1 B', tone: 'ok' }, { label: 'a', sub: '1 B', tone: 'ok' }, { label: 'ż', sub: '2 B', tone: 'host' }, { label: 'ó', sub: '2 B', tone: 'host' }, { label: 'ł', sub: '2 B', tone: 'host' }, { label: 'ć', sub: '2 B', tone: 'host' }],
      marks: [{ part: 0, at: 0, label: 'razem 10 B', tone: 'net' }],
      note: 'Kawałek chunked: A. Bufor 3 B: co najmniej 4 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba3', pytania: [69, 70, 71, 72], svg: ['skala', {
      title: 'Próba 3: ile to bajtów?',
      alt: 'Treść: żółw. Razem 7 bajtów w UTF-8.',
      parts: [{ label: 'ż', sub: '2 B', tone: 'host' }, { label: 'ó', sub: '2 B', tone: 'host' }, { label: 'ł', sub: '2 B', tone: 'host' }, { label: 'w', sub: '1 B', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'razem 7 B', tone: 'net' }],
      note: 'Kawałek chunked: 7. Bufor 3 B: co najmniej 3 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba4', pytania: [73, 74, 75, 76], svg: ['skala', {
      title: 'Próba 4: ile to bajtów?',
      alt: 'Treść: API 200. Razem 7 bajtów w UTF-8.',
      parts: [{ label: 'API', sub: '3 B', tone: 'ok' }, { label: 'spacja', sub: '1 B', tone: 'ok' }, { label: '200', sub: '3 B', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'razem 7 B', tone: 'net' }],
      note: 'Kawałek chunked: 7. Bufor 3 B: co najmniej 3 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba5', pytania: [77, 78, 79, 80], svg: ['skala', {
      title: 'Próba 5: ile to bajtów?',
      alt: 'Treść: Łódź. Razem 7 bajtów w UTF-8.',
      parts: [{ label: 'Ł', sub: '2 B', tone: 'host' }, { label: 'ó', sub: '2 B', tone: 'host' }, { label: 'd', sub: '1 B', tone: 'ok' }, { label: 'ź', sub: '2 B', tone: 'host' }],
      marks: [{ part: 0, at: 0, label: 'razem 7 B', tone: 'net' }],
      note: 'Kawałek chunked: 7. Bufor 3 B: co najmniej 3 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba6', pytania: [81, 82, 83, 84], svg: ['skala', {
      title: 'Próba 6: ile to bajtów?',
      alt: 'Treść: emoji. Razem 4 bajtów w UTF-8.',
      parts: [{ label: '🙂', sub: '4 B', tone: 'host' }],
      marks: [{ part: 0, at: 0, label: 'razem 4 B', tone: 'net' }],
      note: 'Kawałek chunked: 4. Bufor 3 B: co najmniej 2 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba7', pytania: [85, 86, 87, 88], svg: ['skala', {
      title: 'Próba 7: ile to bajtów?',
      alt: 'Treść: abc i nowa linia. Razem 4 bajtów w UTF-8.',
      parts: [{ label: 'abc', sub: '3 B', tone: 'ok' }, { label: '\\n', sub: '1 B', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'razem 4 B', tone: 'net' }],
      note: 'Kawałek chunked: 4. Bufor 3 B: co najmniej 2 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba8', pytania: [89, 90, 91, 92], svg: ['skala', {
      title: 'Próba 8: ile to bajtów?',
      alt: 'Treść: krótki JSON. Razem 11 bajtów w UTF-8.',
      parts: [{ label: '{', sub: '1 B', tone: 'ok' }, { label: '"ok"', sub: '4 B', tone: 'ok' }, { label: ':', sub: '1 B', tone: 'ok' }, { label: 'true', sub: '4 B', tone: 'ok' }, { label: '}', sub: '1 B', tone: 'ok' }],
      marks: [{ part: 0, at: 0, label: 'razem 11 B', tone: 'net' }],
      note: 'Kawałek chunked: B. Bufor 3 B: co najmniej 4 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba9', pytania: [93, 94, 95, 96], svg: ['skala', {
      title: 'Próba 9: ile to bajtów?',
      alt: 'Treść: 漢字. Razem 6 bajtów w UTF-8.',
      parts: [{ label: '漢', sub: '3 B', tone: 'host' }, { label: '字', sub: '3 B', tone: 'host' }],
      marks: [{ part: 0, at: 0, label: 'razem 6 B', tone: 'net' }],
      note: 'Kawałek chunked: 6. Bufor 3 B: co najmniej 2 odcz. Po HEAD: 0 B.' }] },
    { plik: 'proba10', pytania: [97, 98, 99, 100], svg: ['skala', {
      title: 'Próba 10: ile to bajtów?',
      alt: 'Treść: pusty tekst. Razem 0 bajtów w UTF-8.',
      parts: [{ label: 'pusto', sub: '0 B', tone: 'brak' }],
      marks: [{ part: 0, at: 0, label: 'razem 0 B', tone: 'net' }],
      note: 'Kawałek chunked: 0. Bufor 3 B: co najmniej 0 odcz. Po HEAD: 0 B.' }] },
  ],
  '02': [
    { plik: 'macierz', pytania: [1, 2, 4, 6, 7, 11, 12, 16, 17, 21, 22, 26, 27, 31, 32, 34, 36, 37, 97], svg: ['warstwy', {
      title: 'Odczyt czy zmiana? Czy można powtórzyć?',
      alt: 'PUT i DELETE zmieniają dane, a mimo to można je powtórzyć.',
      rows: [{ name: 'GET, HEAD, OPTIONS', desc: 'tylko odczyt', tag: 'można powtórzyć', tone: 'ok' }, { name: 'TRACE', desc: 'odczyt, zwykle wyłączony', tag: 'można powtórzyć', tone: 'brak' }, { name: 'PUT, DELETE', desc: 'zmieniają stan, skutek ten sam', tag: 'można powtórzyć', tone: 'net' }, { name: 'POST, PATCH', desc: 'zmieniają stan, skutek może się dodać', tag: 'bez gwarancji', tone: 'no' }],
      note: 'Każda metoda tylko do odczytu jest też idempotentna.' }] },
    { plik: 'cele', pytania: [3, 8, 9, 10, 13, 14, 15, 18, 19, 20, 23, 28, 33, 38, 96], svg: ['warstwy', {
      title: 'Która metoda do czego?',
      alt: 'Metoda mówi, o co prosisz, a nie co akurat zrobi serwer.',
      rows: [{ name: 'GET / HEAD', desc: 'treść i pola / same pola', tag: 'odczyt', tone: 'ok' }, { name: 'OPTIONS / TRACE', desc: 'co wolno / co doszło', tag: 'pytanie', tone: 'brak' }, { name: 'PUT / PATCH', desc: 'cały stan / tylko fragment', tag: 'zmiana', tone: 'net' }, { name: 'POST', desc: 'przetwórz dane po swojemu', tag: 'np. utwórz', tone: 'host' }, { name: 'DELETE', desc: 'ma tego nie być', tag: 'usuń', tone: 'no' }],
      note: 'PUT bez pola może je usunąć, a PATCH je zostawi.' }] },
    { plik: 'put', pytania: [24, 25, 41, 42, 43, 44], svg: ['warstwy', {
      title: 'Dwa razy PUT. Co zostaje?',
      alt: 'Liczy się stan zasobu, a nie liczba wpisów w logu.',
      rows: [{ name: 'po 1. PUT', desc: '/reports/42 = monthly', tag: '1 zasób', tone: 'ok' }, { name: 'po 2. PUT', desc: '/reports/42 = monthly', tag: '1 zasób', tone: 'ok' }, { name: 'audyt', desc: 'zapisał obie próby', tag: '2 wpisy', tone: 'brak' }],
      note: 'Sprawdzaj zasób, a nie dziennik.' }] },
    { plik: 'delete', pytania: [29, 30, 45, 46, 47, 48, 81], svg: ['warstwy', {
      title: '204, potem 404. Czy to błąd?',
      alt: 'Kody są różne, ale zasobu nie ma w obu wypadkach.',
      rows: [{ name: '1. DELETE', desc: 'było co usunąć', tag: '204', tone: 'ok' }, { name: '2. DELETE', desc: 'już nie było', tag: '404', tone: 'net' }, { name: 'stan', desc: 'po obu próbach', tag: 'brak zasobu', tone: 'ok' }],
      note: 'Klient powinien uznać oba kody za sukces usuwania.' }] },
    { plik: 'timeout', pytania: [73, 74, 75, 76, 85, 94], svg: ['przeplyw', {
      title: 'Timeout. Czy zapis się udał?',
      alt: 'Zgubiła się odpowiedź, a nie zapis.',
      steps: [{ code: 'klient', lines: ['wysyła', 'POST'], tone: 'net' }, { code: 'serwer', lines: ['zapisuje', 'raport'], tone: 'ok' }, { code: 'odpowiedź', lines: ['ginie', 'po drodze'], tone: 'no' }, { code: 'klient', lines: ['wie tylko, że', 'minął czas'], tone: 'host' }],
      note: 'Najpierw sprawdź wynik po numerze operacji.' }] },
    { plik: 'klucz', pytania: [35, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 84, 86, 87], svg: ['warstwy', {
      title: 'Jak serwer rozpozna powtórkę?',
      alt: 'Klucz oznacza jedną sprawę, a nie jedną próbę.',
      rows: [{ name: 'POST bez klucza ×2', desc: 'dwa polecenia', tag: '2 raporty', tone: 'no' }, { name: 'ten sam klucz ×2', desc: 'ta sama treść', tag: '1 raport', tone: 'ok' }, { name: 'nowy klucz w pętli', desc: 'każda próba to nowa sprawa', tag: '2 raporty', tone: 'no' }, { name: 'ten sam, inna treść', desc: 'umowa złamana', tag: 'odmowa', tone: 'host' }],
      note: 'Klucz utwórz raz, przed pierwszą próbą.' }] },
    { plik: 'wersja', pytania: [61, 62, 63, 64, 90, 91], svg: ['przeplyw', {
      title: 'Jak nie zniszczyć cudzej zmiany?',
      alt: 'Warunek wersji zatrzymuje zapis oparty na starych danych.',
      steps: [{ code: 'A czyta', lines: ['dostaje', 'v1'], tone: 'net' }, { code: 'B zapisuje', lines: ['teraz jest', 'v2'], tone: 'ok' }, { code: 'A wysyła', lines: ['If-Match:', 'v1'], tone: 'host' }, { code: 'serwer', lines: ['v1 to nie v2:', '412'], tone: 'no' }],
      note: 'A pobiera v2, nanosi zmianę i próbuje ponownie.' }] },
    { plik: 'patch', pytania: [5, 39, 40, 65, 66, 67, 68, 69, 70, 71, 72], svg: ['warstwy', {
      title: 'Czy ten PATCH można powtórzyć?',
      alt: 'Rozstrzyga treść zmiany, a nie nazwa metody.',
      rows: [{ name: 'ustaw status: done', desc: 'done, po powtórce też done', tag: 'można', tone: 'ok' }, { name: 'dodaj 1', desc: '5, 6, po powtórce 7', tag: 'nie można', tone: 'no' }, { name: 'done + e-mail', desc: 'status ten sam, dwa listy', tag: 'sprawdź skutki', tone: 'host' }],
      note: 'Gdy się da, zamień dodawanie na ustawianie wartości.' }] },
    { plik: 'wyscig', pytania: [77, 78, 79, 80, 88, 89], svg: ['przeplyw', {
      title: 'Dwa serwery, jeden klucz. Co się stanie?',
      alt: 'Bez wspólnego sprawdzenia oba serwery wykonają tę samą pracę.',
      steps: [{ code: 'serwer A', lines: ['klucz w pamięci?', 'nie ma'], tone: 'host' }, { code: 'serwer B', lines: ['klucz w pamięci?', 'też nie ma'], tone: 'host' }, { code: 'oba', lines: ['wykonują', '2 zapisy'], tone: 'no' }, { code: 'wspólna baza', lines: ['unikalny klucz:', 'wygrywa jeden'], tone: 'ok' }],
      note: 'Klucz i skutek zapisuj w jednej transakcji.' }] },
    { plik: 'decyzja', pytania: [92, 93, 95, 98, 99, 100], svg: ['warstwy', {
      title: 'Ponowić czy nie?',
      alt: 'Ponawia się tylko to, co może samo minąć, i zawsze z limitem.',
      rows: [{ name: 'GET, zerwane łącze', desc: 'odczyt niczego nie zepsuje', tag: 'ponów', tone: 'ok' }, { name: 'POST z kluczem', desc: 'API obiecuje jeden wynik', tag: 'ponów', tone: 'ok' }, { name: '401 lub 403', desc: 'powtórka nic nie zmieni', tag: 'nie ponawiaj', tone: 'no' }, { name: '202', desc: 'przyjęte, jeszcze niegotowe', tag: 'sprawdź wynik', tone: 'net' }],
      note: 'Ustal liczbę prób i łączny czas.' }] },
    { plik: 'link', pytania: [82, 83], svg: ['przeplyw', {
      title: 'Czemu GET nie może usuwać?',
      alt: 'Linki otwierają też programy, bez zgody człowieka.',
      steps: [{ code: '/delete-all', lines: ['zwykły link', 'w wiadomości'], tone: 'net' }, { code: 'robot', lines: ['otwiera go', 'dla podglądu'], tone: 'host' }, { code: 'serwer', lines: ['wykonuje', 'usuwanie'], tone: 'no' }, { code: 'poprawnie', lines: ['DELETE i', 'uprawnienia'], tone: 'ok' }],
      note: 'Log lub metryka przy GET jest dozwolona.' }] },
  ],
};
