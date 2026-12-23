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
  '03': [
    { plik: 'klasy', pytania: [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 55, 59, 63, 67, 71, 75, 79, 83, 87, 91, 95, 100], svg: ['warstwy', {
      title: 'Co mówi pierwsza cyfra?',
      alt: 'Pierwsza cyfra wskazuje, kto ma zrobić następny krok.',
      rows: [{ name: '1xx', desc: 'właściwa odpowiedź jeszcze przyjdzie', tag: 'czekaj', tone: 'brak' }, { name: '2xx', desc: 'sukces, ale 202 to jeszcze nie koniec', tag: 'sprawdź wynik', tone: 'ok' }, { name: '3xx', desc: 'idź pod inny adres lub użyj kopii (304)', tag: 'jeszcze krok', tone: 'net' }, { name: '4xx', desc: 'problem w żądaniu', tag: 'popraw', tone: 'host' }, { name: '5xx', desc: 'zawiódł serwer lub brama', tag: 'szukaj w logach', tone: 'no' }],
      note: '429 to wyjątek w 4xx: wystarczy poczekać.' }] },
    { plik: 'sukces', pytania: [1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14, 16], svg: ['warstwy', {
      title: 'Który to sukces?',
      alt: 'Kody 2xx różnią się tym, co już się stało i co dostajesz.',
      rows: [{ name: '200', desc: 'oto wynik', tag: 'czytaj treść', tone: 'ok' }, { name: '201', desc: 'powstało coś nowego', tag: 'weź Location', tone: 'ok' }, { name: '202', desc: 'przyjęte, jeszcze niezrobione', tag: 'pytaj o stan', tone: 'host' }, { name: '204', desc: 'zrobione, nic do pokazania', tag: 'nie czytaj', tone: 'brak' }],
      note: 'Raport po 202 może jeszcze nie istnieć.' }] },
    { plik: 'fragment', pytania: [17, 18, 20, 29, 30, 32], svg: ['warstwy', {
      title: 'Całość, fragment czy własna kopia?',
      alt: 'Odpowiedź zależy od tego, o co zapytał klient.',
      rows: [{ name: 'zwykły GET', desc: 'cały plik', tag: '200', tone: 'ok' }, { name: 'GET z Range', desc: 'tylko wskazane bajty', tag: '206', tone: 'net' }, { name: 'GET z If-None-Match', desc: 'bez zmian, użyj kopii', tag: '304', tone: 'host' }],
      note: 'Nie doklejaj odpowiedzi 200 do pobranego fragmentu.' }] },
    { plik: 'przekierowania', pytania: [21, 22, 24, 25, 26, 28, 33, 34, 36, 37, 38, 40], svg: ['warstwy', {
      title: 'Które przekierowanie?',
      alt: 'Zadaj dwa pytania: na stałe czy na chwilę i czy POST ma zostać POST.',
      rows: [{ name: '301', desc: 'na stałe, POST może zmienić się w GET', tag: 'stałe', tone: 'host' }, { name: '308', desc: 'na stałe, metoda zostaje', tag: 'stałe', tone: 'ok' }, { name: '307', desc: 'na chwilę, metoda zostaje', tag: 'chwilowe', tone: 'ok' }, { name: '303', desc: 'pobierz wynik przez GET', tag: 'po POST', tone: 'net' }],
      note: 'Nowy adres jest zawsze w polu Location.' }] },
    { plik: 'dostep', pytania: [45, 46, 48, 49, 50, 52, 53, 54, 56, 57, 58, 60], svg: ['warstwy', {
      title: '401, 403, 404 czy 405?',
      alt: 'Każdy kod mówi o innej przeszkodzie.',
      rows: [{ name: '401', desc: 'nie wiem, kim jesteś', tag: 'zaloguj się', tone: 'host' }, { name: '403', desc: 'wiem, ale nie wolno', tag: 'uprawnienia', tone: 'no' }, { name: '404', desc: 'nic tu nie ma albo to ukrywam', tag: 'adres', tone: 'brak' }, { name: '405', desc: 'zła metoda, dobre są w Allow', tag: 'metoda', tone: 'net' }],
      note: 'Ponowne logowanie pomaga tylko przy 401.' }] },
    { plik: 'dane', pytania: [41, 42, 44, 69, 70, 72, 73, 74, 76], svg: ['warstwy', {
      title: 'Co jest nie tak z danymi?',
      alt: 'Serwer sprawdza kolejno: format, zapis i sens.',
      rows: [{ name: '415', desc: 'XML zamiast JSON', tag: 'zły format', tone: 'host' }, { name: '400', desc: 'niedomknięty nawias', tag: 'zły zapis', tone: 'no' }, { name: '422', desc: 'wiek: −5', tag: 'zły sens', tone: 'net' }],
      note: 'Dokumentacja API może używać 400 także dla złego sensu.' }] },
    { plik: 'stan', pytania: [61, 62, 64, 65, 66, 68], svg: ['warstwy', {
      title: '409 czy 412?',
      alt: 'Przy 412 warunek postawił klient, a przy 409 kolizję zgłasza serwer.',
      rows: [{ name: '409', desc: 'anuluj wysłane zamówienie', tag: 'zły moment', tone: 'host' }, { name: '412', desc: 'If-Match: v1, a jest już v2', tag: 'stara wersja', tone: 'no' }],
      note: 'W obu wypadkach najpierw pobierz obecny stan.' }] },
    { plik: 'limit', pytania: [77, 78, 80, 89, 90, 92], svg: ['warstwy', {
      title: 'Zwolnić czy poczekać na naprawę?',
      alt: 'Rozstrzyga, czy problem ma jeden klient, czy wszyscy.',
      rows: [{ name: '429', desc: 'ty pytasz za często', tag: 'zwolnij', tone: 'host' }, { name: '503', desc: 'usługa nie obsłuży nikogo', tag: 'spróbuj później', tone: 'no' }],
      note: 'Retry-After podaje czas czekania. Miej limit prób.' }] },
    { plik: 'brama', pytania: [81, 82, 84, 85, 86, 88, 93, 94, 96], svg: ['przeplyw', {
      title: '500, 502 czy 504?',
      alt: 'Kod zależy od tego, co brama dostała od aplikacji.',
      steps: [{ code: 'aplikacja', lines: ['własny błąd:', '500'], tone: 'no' }, { code: 'brama', lines: ['dostała złą', 'odpowiedź: 502'], tone: 'host' }, { code: 'brama', lines: ['nie doczekała się:', '504'], tone: 'host' }, { code: 'uwaga', lines: ['aplikacja mogła', 'dokończyć zapis'], tone: 'net' }],
      note: 'Przy 502 i 504 zacznij od logu bramy.' }] },
    { plik: 'bezkodu', pytania: [97, 98, 99], svg: ['przeplyw', {
      title: 'Kiedy w ogóle jest kod?',
      alt: 'Kod istnieje dopiero wtedy, gdy ktoś odpowiedział przez HTTP.',
      steps: [{ code: 'DNS', lines: ['błąd nazwy:', 'brak kodu'], tone: 'no' }, { code: 'TCP i TLS', lines: ['brak połączenia:', 'brak kodu'], tone: 'no' }, { code: 'HTTP', lines: ['odpowiedź 404', 'też ma treść'], tone: 'ok' }, { code: '5xx po POST', lines: ['zapis mógł', 'się udać'], tone: 'host' }],
      note: 'Wyjątek w programie nie zawsze znaczy brak odpowiedzi.' }] },
  ],
  '04': [
    { plik: 'pola', pytania: [1, 2, 3, 4, 10, 14, 19, 22, 28, 38, 39], svg: ['warstwy', {
      title: 'O czym mówi to pole?',
      alt: 'Jedne pola wyrażają życzenie klienta, a inne opisują to, co naprawdę wysłano.',
      rows: [{ name: 'Accept', desc: 'chcę JSON', tag: 'życzenie', tone: 'net' }, { name: 'Accept-Encoding', desc: 'umiem rozpakować gzip', tag: 'życzenie', tone: 'net' }, { name: 'Content-Type', desc: 'to jest JSON, znaki UTF-8', tag: 'fakt', tone: 'ok' }, { name: 'Content-Encoding', desc: 'spakowano gzip', tag: 'fakt', tone: 'ok' }, { name: 'Vary', desc: 'od czego zależy wersja', tag: 'dla pamięci', tone: 'host' }],
      note: 'Transfer-Encoding dotyczy tylko przesyłania w kawałkach.' }] },
    { plik: 'droga', pytania: [9, 12, 21, 23, 24, 27, 32, 37], svg: ['przeplyw', {
      title: 'Gdzie mierzysz rozmiar?',
      alt: 'Ta sama odpowiedź ma różny rozmiar przed i po rozpakowaniu.',
      steps: [{ code: 'tekst', lines: ['przed kompresją', '1100 B'], tone: 'ok' }, { code: 'gzip', lines: ['Content-Length:', '42'], tone: 'net' }, { code: 'sieć', lines: ['płyną', '42 B'], tone: 'net' }, { code: 'po rozpakowaniu', lines: ['znowu', '1100 B'], tone: 'ok' }],
      note: 'Biblioteka mogła już rozpakować dane za ciebie.' }] },
    { plik: 'wagi', pytania: [5, 6, 7, 8, 25, 26, 36], svg: ['warstwy', {
      title: 'Jak czytać q?',
      alt: 'Waga 0 to zakaz, a każda większa to zgoda.',
      rows: [{ name: 'brak q', desc: 'to samo co 1', tag: 'pełna zgoda', tone: 'ok' }, { name: 'q=0.5', desc: 'może być, wolę coś innego', tag: 'drugi wybór', tone: 'net' }, { name: 'q=0', desc: 'tego nie przyjmę', tag: 'zakaz', tone: 'no' }, { name: 'q=1.2', desc: 'poza zakresem od 0 do 1', tag: 'błąd', tone: 'host' }],
      note: 'Kolejność na liście nie decyduje. Remis rozstrzyga serwer.' }] },
    { plik: 'neg1', pytania: [41, 42], svg: ['warstwy', {
      title: 'Negocjacja 1: co wybierze serwer?',
      alt: 'JSON ma wagę 1, a tekst 0,5.',
      rows: [{ name: 'JSON, q = 1', desc: 'wyższa waga', tag: 'wybrany', tone: 'ok' }, { name: 'tekst, q = 0,5', desc: 'dozwolony, niższa waga', tag: 'w odwodzie', tone: 'brak' }],
      note: 'Dozwolonych typów: 2.' }] },
    { plik: 'neg2', pytania: [43, 44], svg: ['warstwy', {
      title: 'Negocjacja 2: co wybierze serwer?',
      alt: 'JSON ma wagę 0,4, a tekst 0,8.',
      rows: [{ name: 'JSON, q = 0,4', desc: 'dozwolony, niższa waga', tag: 'w odwodzie', tone: 'brak' }, { name: 'tekst, q = 0,8', desc: 'wyższa waga', tag: 'wybrany', tone: 'ok' }],
      note: 'Dozwolonych typów: 2.' }] },
    { plik: 'neg3', pytania: [45, 46], svg: ['warstwy', {
      title: 'Negocjacja 3: co wybierze serwer?',
      alt: 'JSON ma wagę 0, a tekst 1.',
      rows: [{ name: 'JSON, q = 0', desc: 'zakaz', tag: 'nie', tone: 'no' }, { name: 'tekst, q = 1', desc: 'jedyny dozwolony', tag: 'wybrany', tone: 'ok' }],
      note: 'Dozwolonych typów: 1.' }] },
    { plik: 'neg4', pytania: [47, 48], svg: ['warstwy', {
      title: 'Negocjacja 4: co wybierze serwer?',
      alt: 'JSON ma wagę 1, a tekst 0.',
      rows: [{ name: 'JSON, q = 1', desc: 'jedyny dozwolony', tag: 'wybrany', tone: 'ok' }, { name: 'tekst, q = 0', desc: 'zakaz', tag: 'nie', tone: 'no' }],
      note: 'Dozwolonych typów: 1.' }] },
    { plik: 'neg5', pytania: [49, 50], svg: ['warstwy', {
      title: 'Negocjacja 5: co wybierze serwer?',
      alt: 'JSON ma wagę 0,7, a tekst 0,7.',
      rows: [{ name: 'JSON, q = 0,7', desc: 'remis, JSON wygrywa', tag: 'wybrany', tone: 'ok' }, { name: 'tekst, q = 0,7', desc: 'remis, JSON wygrywa', tag: 'w odwodzie', tone: 'brak' }],
      note: 'Dozwolonych typów: 2.' }] },
    { plik: 'neg6', pytania: [51, 52], svg: ['warstwy', {
      title: 'Negocjacja 6: co wybierze serwer?',
      alt: 'JSON ma wagę 0, a tekst 0.',
      rows: [{ name: 'JSON, q = 0', desc: 'zakaz', tag: 'nie', tone: 'no' }, { name: 'tekst, q = 0', desc: 'zakaz', tag: 'nie', tone: 'no' }],
      note: 'Dozwolonych typów: 0. Typowa odpowiedź: 406.' }] },
    { plik: 'neg7', pytania: [53, 54], svg: ['warstwy', {
      title: 'Negocjacja 7: co wybierze serwer?',
      alt: 'JSON ma wagę 0,2, a tekst 0,9.',
      rows: [{ name: 'JSON, q = 0,2', desc: 'dozwolony, niższa waga', tag: 'w odwodzie', tone: 'brak' }, { name: 'tekst, q = 0,9', desc: 'wyższa waga', tag: 'wybrany', tone: 'ok' }],
      note: 'Dozwolonych typów: 2.' }] },
    { plik: 'neg8', pytania: [55, 56], svg: ['warstwy', {
      title: 'Negocjacja 8: co wybierze serwer?',
      alt: 'JSON ma wagę 0,9, a tekst 0,2.',
      rows: [{ name: 'JSON, q = 0,9', desc: 'wyższa waga', tag: 'wybrany', tone: 'ok' }, { name: 'tekst, q = 0,2', desc: 'dozwolony, niższa waga', tag: 'w odwodzie', tone: 'brak' }],
      note: 'Dozwolonych typów: 2.' }] },
    { plik: 'neg9', pytania: [57, 58], svg: ['warstwy', {
      title: 'Negocjacja 9: co wybierze serwer?',
      alt: 'JSON ma wagę 0,1, a tekst 0.',
      rows: [{ name: 'JSON, q = 0,1', desc: 'jedyny dozwolony', tag: 'wybrany', tone: 'ok' }, { name: 'tekst, q = 0', desc: 'zakaz', tag: 'nie', tone: 'no' }],
      note: 'Dozwolonych typów: 1.' }] },
    { plik: 'neg10', pytania: [59, 60], svg: ['warstwy', {
      title: 'Negocjacja 10: co wybierze serwer?',
      alt: 'JSON ma wagę 0, a tekst 0,1.',
      rows: [{ name: 'JSON, q = 0', desc: 'zakaz', tag: 'nie', tone: 'no' }, { name: 'tekst, q = 0,1', desc: 'jedyny dozwolony', tag: 'wybrany', tone: 'ok' }],
      note: 'Dozwolonych typów: 1.' }] },
    { plik: 'rozm1', pytania: [61, 62, 63, 64], svg: ['warstwy', {
      title: 'Rozmiar 1: co jest czym?',
      alt: 'Przed kompresją 1100 B, po kompresji 42 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '1100 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '42 B', tone: 'net' }, { name: 'ubyło', desc: '1100 − 42', tag: '1058 B', tone: 'ok' }],
      note: 'Redukcja: 1 − 42 / 1100 = 96,18%.' }] },
    { plik: 'rozm2', pytania: [65, 66, 67, 68], svg: ['warstwy', {
      title: 'Rozmiar 2: co jest czym?',
      alt: 'Przed kompresją 1000 B, po kompresji 500 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '1000 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '500 B', tone: 'net' }, { name: 'ubyło', desc: '1000 − 500', tag: '500 B', tone: 'ok' }],
      note: 'Redukcja: 1 − 500 / 1000 = 50%.' }] },
    { plik: 'rozm3', pytania: [69, 70, 71, 72], svg: ['warstwy', {
      title: 'Rozmiar 3: co jest czym?',
      alt: 'Przed kompresją 2000 B, po kompresji 300 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '2000 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '300 B', tone: 'net' }, { name: 'ubyło', desc: '2000 − 300', tag: '1700 B', tone: 'ok' }],
      note: 'Redukcja: 1 − 300 / 2000 = 85%.' }] },
    { plik: 'rozm4', pytania: [73, 74, 75, 76], svg: ['warstwy', {
      title: 'Rozmiar 4: co jest czym?',
      alt: 'Przed kompresją 100 B, po kompresji 120 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '100 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '120 B', tone: 'net' }, { name: 'przybyło', desc: '100 − 120', tag: '−20 B', tone: 'no' }],
      note: 'Redukcja: 1 − 120 / 100 = −20% (dane urosły).' }] },
    { plik: 'rozm5', pytania: [77, 78, 79, 80], svg: ['warstwy', {
      title: 'Rozmiar 5: co jest czym?',
      alt: 'Przed kompresją 64 B, po kompresji 80 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '64 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '80 B', tone: 'net' }, { name: 'przybyło', desc: '64 − 80', tag: '−16 B', tone: 'no' }],
      note: 'Redukcja: 1 − 80 / 64 = −25% (dane urosły).' }] },
    { plik: 'rozm6', pytania: [81, 82, 83, 84], svg: ['warstwy', {
      title: 'Rozmiar 6: co jest czym?',
      alt: 'Przed kompresją 4096 B, po kompresji 1024 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '4096 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '1024 B', tone: 'net' }, { name: 'ubyło', desc: '4096 − 1024', tag: '3072 B', tone: 'ok' }],
      note: 'Redukcja: 1 − 1024 / 4096 = 75%.' }] },
    { plik: 'rozm7', pytania: [85, 86, 87, 88], svg: ['warstwy', {
      title: 'Rozmiar 7: co jest czym?',
      alt: 'Przed kompresją 8000 B, po kompresji 1000 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '8000 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '1000 B', tone: 'net' }, { name: 'ubyło', desc: '8000 − 1000', tag: '7000 B', tone: 'ok' }],
      note: 'Redukcja: 1 − 1000 / 8000 = 87,5%.' }] },
    { plik: 'rozm8', pytania: [89, 90, 91, 92], svg: ['warstwy', {
      title: 'Rozmiar 8: co jest czym?',
      alt: 'Przed kompresją 1500 B, po kompresji 600 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '1500 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '600 B', tone: 'net' }, { name: 'ubyło', desc: '1500 − 600', tag: '900 B', tone: 'ok' }],
      note: 'Redukcja: 1 − 600 / 1500 = 60%.' }] },
    { plik: 'rozm9', pytania: [93, 94, 95, 96], svg: ['warstwy', {
      title: 'Rozmiar 9: co jest czym?',
      alt: 'Przed kompresją 500 B, po kompresji 100 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '500 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '100 B', tone: 'net' }, { name: 'ubyło', desc: '500 − 100', tag: '400 B', tone: 'ok' }],
      note: 'Redukcja: 1 − 100 / 500 = 80%.' }] },
    { plik: 'rozm10', pytania: [97, 98, 99, 100], svg: ['warstwy', {
      title: 'Rozmiar 10: co jest czym?',
      alt: 'Przed kompresją 12000 B, po kompresji 9000 B.',
      rows: [{ name: 'przed', desc: 'tyle wróci po rozpakowaniu', tag: '12000 B', tone: 'ok' }, { name: 'w sieci', desc: 'to wpisz w Content-Length', tag: '9000 B', tone: 'net' }, { name: 'ubyło', desc: '12000 − 9000', tag: '3000 B', tone: 'ok' }],
      note: 'Redukcja: 1 − 9000 / 12000 = 25%.' }] },
    { plik: 'kody', pytania: [17, 18, 20], svg: ['warstwy', {
      title: '406 czy 415?',
      alt: 'Rozstrzyga, której wiadomości dotyczy problem.',
      rows: [{ name: '415', desc: 'nie rozumiem tego, co przysłałeś', tag: 'Content-Type', tone: 'host' }, { name: '406', desc: 'nie mam tego, co chcesz', tag: 'Accept', tone: 'net' }, { name: '200, zła treść', desc: 'typ JSON, a w środku HTML', tag: 'sprawdź treść', tone: 'no' }],
      note: 'Nagłówek jest tylko deklaracją.' }] },
    { plik: 'vary', pytania: [15, 16, 35, 40], svg: ['przeplyw', {
      title: 'Czemu pamięć oddała zły format?',
      alt: 'Bez Vary pośrednik uważa wszystkie wersje adresu za jedną.',
      steps: [{ code: 'klient A', lines: ['/report', 'chce JSON'], tone: 'net' }, { code: 'pamięć', lines: ['zapisuje JSON', 'bez Vary'], tone: 'host' }, { code: 'klient B', lines: ['/report', 'chce tekst'], tone: 'net' }, { code: 'błąd', lines: ['dostaje', 'JSON'], tone: 'no' }],
      note: 'Pomaga Vary: Accept. O prywatności decyduje Cache-Control.' }] },
    { plik: 'koszt', pytania: [11, 13, 29, 30, 31, 33, 34], svg: ['warstwy', {
      title: 'Czy kompresja się opłaca?',
      alt: 'Zysk zależy od danych, a rozpakowanie potrzebuje limitu.',
      rows: [{ name: 'długi tekst, JSON', desc: 'dużo powtórzeń', tag: 'tak', tone: 'ok' }, { name: 'kilkadziesiąt bajtów', desc: 'dodatek większy od zysku', tag: 'nie', tone: 'brak' }, { name: 'zdjęcie JPEG', desc: 'już skompresowane', tag: 'nie', tone: 'brak' }, { name: 'paczka od obcego', desc: '1 MB może dać 1 GB', tag: 'ustaw limit', tone: 'no' }],
      note: 'Kompresja nie szyfruje, a rozmiar może zdradzić sekret.' }] },
  ],
  '05': [
    { plik: 'obieg', pytania: [1, 2, 3, 4, 81, 84, 85, 92], svg: ['przeplyw', {
      title: 'Kto co wysyła?',
      alt: 'Atrybuty zostają w przeglądarce, a do serwera wraca tylko nazwa i wartość.',
      steps: [{ code: 'serwer', lines: ['Set-Cookie: sid=…', '+ Secure, HttpOnly'], tone: 'net' }, { code: 'przeglądarka', lines: ['zapisuje', 'razem z atrybutami'], tone: 'ok' }, { code: 'żądanie', lines: ['Cookie: sid=…', 'bez atrybutów'], tone: 'net' }, { code: 'serwer', lines: ['szuka sesji', 'po numerze'], tone: 'ok' }],
      note: 'Numer nie musi zawierać żadnych danych konta.' }] },
    { plik: 'zakres', pytania: [5, 6, 7, 8, 9, 10, 11, 12], svg: ['warstwy', {
      title: 'Dokąd poleci ciasteczko?',
      alt: 'Dopisanie Domain poszerza zakres, a nie zawęża.',
      rows: [{ name: 'bez Domain', desc: 'tylko api.example.test', tag: 'najwęziej', tone: 'ok' }, { name: 'Domain=example.test', desc: 'api, blog i każda inna subdomena', tag: 'szeroko', tone: 'host' }],
      note: 'Jedna słaba subdomena wystarczy, by je przejąć.' }] },
    { plik: 'path', pytania: [13, 14, 15, 16, 17, 18, 19, 20, 96], svg: ['warstwy', {
      title: 'Co rozdziela aplikacje na jednym hoście?',
      alt: 'Ścieżka i port nie chronią jednej aplikacji przed drugą.',
      rows: [{ name: 'Path=/admin', desc: 'leci do /admin/users, nie do /api', tag: 'tylko porządek', tone: 'host' }, { name: 'inny port', desc: 'te same ciasteczka na :3000 i :8080', tag: 'brak granicy', tone: 'no' }, { name: 'inny host', desc: 'osobne ciasteczka', tag: 'granica', tone: 'ok' }],
      note: 'Dlatego dwie aplikacje na localhost wylogowują się nawzajem.' }] },
    { plik: 'atrybuty', pytania: [21, 22, 23, 24, 25, 26, 27, 28, 82, 98], svg: ['warstwy', {
      title: 'Przed czym chroni ten atrybut?',
      alt: 'Każdy atrybut zatrzymuje jedno zagrożenie, a nie wszystkie.',
      rows: [{ name: 'Secure', desc: 'podsłuch na zwykłym HTTP', tag: 'tylko w drodze', tone: 'net' }, { name: 'HttpOnly', desc: 'odczyt sid przez skrypt', tag: 'nie usuwa XSS', tone: 'net' }, { name: 'SameSite', desc: 'wysyłanie z obcych stron', tag: 'nie zawsze CSRF', tone: 'net' }],
      note: 'Potrzebujesz wszystkich trzech naraz.' }] },
    { plik: 'samesite', pytania: [29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40], svg: ['warstwy', {
      title: 'Wejście z obcej strony: czy sid poleci?',
      alt: 'Zależy od ustawienia i od tego, czy to link, czy formularz.',
      rows: [{ name: 'Strict', desc: 'nawet kliknięty link bez sid', tag: 'nigdy', tone: 'no' }, { name: 'Lax', desc: 'link tak, obcy formularz POST nie', tag: 'zależy', tone: 'host' }, { name: 'None + Secure', desc: 'zawsze, wymaga HTTPS', tag: 'tak', tone: 'ok' }, { name: 'None bez Secure', desc: 'przeglądarka odrzuca', tag: 'odrzucone', tone: 'no' }],
      note: 'Strict może zepsuć powrót z zewnętrznego logowania.' }] },
    { plik: 'prefiks', pytania: [41, 42, 43, 44], svg: ['warstwy', {
      title: 'Czego wymaga __Host-?',
      alt: 'Wszystkie trzy warunki muszą być spełnione jednocześnie.',
      rows: [{ name: 'Secure', desc: 'musi być', tag: 'wymagane', tone: 'ok' }, { name: 'Path=/', desc: 'dokładnie ten zapis', tag: 'wymagane', tone: 'ok' }, { name: 'Domain', desc: 'nie może wystąpić', tag: 'zakazane', tone: 'no' }],
      note: 'Jeden błąd i przeglądarka odrzuca ciasteczko.' }] },
    { plik: 'dwa', pytania: [45, 46, 47, 48, 86, 87], svg: ['warstwy', {
      title: 'Dlaczego sid nie chce zniknąć?',
      alt: 'Ciasteczko rozpoznaje się po nazwie, domenie i ścieżce razem.',
      rows: [{ name: 'sid, Path=/', desc: 'pierwsze', tag: 'zostaje', tone: 'host' }, { name: 'sid, Path=/admin', desc: 'drugie, ta sama nazwa', tag: 'zostaje', tone: 'host' }, { name: 'Max-Age=0, Path=/', desc: 'kasuje tylko pierwsze', tag: 'pasuje zakres', tone: 'ok' }],
      note: 'Podaj przy kasowaniu ten sam zakres co przy tworzeniu.' }] },
    { plik: 'fixation', pytania: [49, 50, 51, 52, 83, 89, 94], svg: ['przeplyw', {
      title: 'Jak ktoś wchodzi bez hasła?',
      alt: 'Napastnik zna numer sesji, zanim ofiara się zaloguje.',
      steps: [{ code: 'napastnik', lines: ['podrzuca ofierze', 'sid=123'], tone: 'host' }, { code: 'ofiara', lines: ['loguje się,', 'sid nadal 123'], tone: 'no' }, { code: 'napastnik', lines: ['używa 123:', 'jest na koncie'], tone: 'no' }, { code: 'obrona', lines: ['nowy losowy sid,', 'stary: 401'], tone: 'ok' }],
      note: 'Numer wymieniaj zawsze po zalogowaniu.' }] },
    { plik: 'logout', pytania: [53, 54, 55, 56, 57, 58, 59, 60, 88, 91, 93, 99, 100], svg: ['warstwy', {
      title: 'Wylogowano. Czy stary numer działa?',
      alt: 'O ważności sesji decyduje serwer, a nie przeglądarka.',
      rows: [{ name: 'tylko ciasteczko', desc: 'przeglądarka zapomniała, serwer nie', tag: 'stary sid: 200', tone: 'no' }, { name: 'ciasteczko i serwer', desc: 'wpis skasowany', tag: 'stary sid: 401', tone: 'ok' }, { name: 'minął limit czasu', desc: 'ciasteczko jeszcze jest', tag: 'stary sid: 401', tone: 'ok' }],
      note: 'Sprawdź to, wysyłając zapisany stary numer.' }] },
    { plik: 'pamiec', pytania: [61, 62, 63, 64], svg: ['przeplyw', {
      title: 'Jak zobaczyć cudze konto?',
      alt: 'Wspólna pamięć zna adres, ale nie wie, kto pyta.',
      steps: [{ code: 'Anna', lines: ['GET /me', 'przez CDN'], tone: 'net' }, { code: 'CDN', lines: ['zapisuje', 'odpowiedź Anny'], tone: 'host' }, { code: 'Jan', lines: ['GET /me', 'ten sam adres'], tone: 'net' }, { code: 'błąd', lines: ['Jan widzi', 'dane Anny'], tone: 'no' }],
      note: 'Dane konta: Cache-Control: no-store lub private.' }] },
    { plik: 'site', pytania: [65, 66, 67, 68, 69, 70, 71, 72], svg: ['warstwy', {
      title: 'app i api: ta sama strona?',
      alt: 'Witryna i origin to dwie różne granice.',
      rows: [{ name: 'witryna (site)', desc: 'https + example.test, zgodne', tag: 'ta sama', tone: 'ok' }, { name: 'origin', desc: 'app… i api… to różne hosty', tag: 'inny', tone: 'host' }, { name: 'fetch', desc: 'ciasteczka tylko z credentials', tag: 'poproś', tone: 'net' }, { name: 'odczyt', desc: 'serwer musi zgodzić się w CORS', tag: 'osobna zgoda', tone: 'net' }],
      note: 'Wysłanie ciasteczka nie daje prawa do odczytu odpowiedzi.' }] },
    { plik: 'csrf', pytania: [73, 74, 75, 76, 90, 95], svg: ['przeplyw', {
      title: 'Kto naprawdę zlecił przelew?',
      alt: 'Przeglądarka dołącza ciasteczko sama, bez zgody człowieka.',
      steps: [{ code: 'obca strona', lines: ['wysyła formularz', 'do banku'], tone: 'no' }, { code: 'przeglądarka', lines: ['dołącza', 'sid'], tone: 'host' }, { code: 'bank bez obrony', lines: ['widzi konto', 'i wykonuje'], tone: 'no' }, { code: 'bank z tokenem', lines: ['brak tokenu:', 'odmowa'], tone: 'ok' }],
      note: 'Ważna sesja mówi, czyje to konto, a nie, kto chciał.' }] },
    { plik: 'log', pytania: [77, 78, 79, 80], svg: ['warstwy', {
      title: 'Co wolno zapisać w logu?',
      alt: 'Aktywny numer sesji działa jak hasło.',
      rows: [{ name: 'sid=9f3a…', desc: 'kto przeczyta, wejdzie na konto', tag: 'nigdy', tone: 'no' }, { name: 'numer żądania', desc: 'łączy wpisy, nie loguje', tag: 'dobrze', tone: 'ok' }, { name: 'skrót sid', desc: 'rozpoznaje sesję, nie otwiera jej', tag: 'dobrze', tone: 'ok' }],
      note: 'Ujawnione sesje od razu unieważnij.' }] },
  ],
  '06': [
    { plik: 'cykl', pytania: [1, 2, 7, 8, 9, 10, 35, 36, 39, 40, 83, 87, 95, 99], svg: ['przeplyw', {
      title: 'Skąd bierze się raport przy 304?',
      alt: 'Przy 304 treść jest z kopii klienta, a przy 200 z serwera.',
      steps: [{ code: '200, ETag v1', lines: ['treść płynie,', 'klient ją zapisuje'], tone: 'ok' }, { code: 'masz v1?', lines: ['pytanie:', 'If-None-Match'], tone: 'net' }, { code: '304', lines: ['bez treści:', 'weź kopię'], tone: 'host' }, { code: '200, ETag v2', lines: ['raport zmieniony:', 'nowa treść'], tone: 'ok' }],
      note: 'Puste body przy 304 nie oznacza pustego raportu.' }] },
    { plik: 'zasady', pytania: [13, 14, 15, 16, 17, 18, 19, 20, 81, 82, 86], svg: ['warstwy', {
      title: 'Kto może trzymać kopię?',
      alt: 'no-cache pozwala zapisać, a no-store tego zabrania.',
      rows: [{ name: 'no-store', desc: 'nikt, nic nie zapisuj', tag: 'zakaz zapisu', tone: 'no' }, { name: 'no-cache', desc: 'zapisz, ale pytaj za każdym razem', tag: 'zawsze pytaj', tone: 'host' }, { name: 'private', desc: 'tylko przeglądarka, bez CDN', tag: 'jeden użytkownik', tone: 'net' }, { name: 's-maxage=10', desc: 'CDN: 10 s, mimo max-age=60', tag: 'tylko wspólna', tone: 'net' }],
      note: 'Żadne z nich nie szyfruje treści.' }] },
    { plik: 'uzycie', pytania: [3, 4, 5, 6, 84, 94, 96], svg: ['warstwy', {
      title: 'Jest kopia. Co dalej?',
      alt: 'Świeżą kopię oddajesz od razu, a o nieświeżą pytasz serwer.',
      rows: [{ name: 'wiek < limit', desc: 'świeża (fresh)', tag: 'bez żądania', tone: 'ok' }, { name: 'wiek = limit', desc: 'już nieświeża (stale)', tag: 'zapytaj', tone: 'host' }, { name: 'wiek > limit', desc: 'może być nadal dobra', tag: 'zapytaj', tone: 'host' }],
      note: 'Nieświeża nie znaczy zmieniona.' }] },
    { plik: 'brak', pytania: [11, 12, 93], svg: ['przeplyw', {
      title: 'Dostałem 304, a nie mam kopii',
      alt: 'Trzeba zapytać ponownie, tym razem bez warunku.',
      steps: [{ code: 'klient', lines: ['wysyła ETag,', 'kopii już nie ma'], tone: 'host' }, { code: '304', lines: ['„użyj swojej”', 'a jej brak'], tone: 'no' }, { code: 'klient', lines: ['pyta ponownie', 'bez warunku'], tone: 'net' }, { code: '200', lines: ['przychodzi', 'cała treść'], tone: 'ok' }],
      note: 'Nie zapisuj pustego pliku jako raportu.' }] },
    { plik: 'wariant', pytania: [21, 22, 23, 24, 91], svg: ['warstwy', {
      title: 'Jeden adres, kilka kopii',
      alt: 'Pamięć trzyma osobną kopię dla każdej wersji wymienionej w Vary.',
      rows: [{ name: '/raport, język pl', desc: 'po polsku', tag: 'kopia 1', tone: 'ok' }, { name: '/raport, język en', desc: 'po angielsku', tag: 'kopia 2', tone: 'net' }, { name: '/raport, pl, gzip', desc: 'te same słowa, inne bajty', tag: 'kopia 3', tone: 'host' }],
      note: 'Vary: Accept-Language, Accept-Encoding' }] },
    { plik: 'etag', pytania: [25, 26, 27, 28, 29, 30, 88, 89], svg: ['warstwy', {
      title: 'Czy W/"v1" pasuje do "v1"?',
      alt: 'Do odczytu wystarcza słaba zgodność, a do zapisu potrzebna jest dokładna.',
      rows: [{ name: 'If-None-Match', desc: 'odczyt: czy kopia wystarczy?', tag: 'tak, pasuje', tone: 'ok' }, { name: 'If-Match', desc: 'zapis: czy to dokładnie ta wersja?', tag: 'nie pasuje: 412', tone: 'no' }, { name: 'If-Modified-Since', desc: 'data, tylko do sekundy', tag: 'pomijana', tone: 'brak' }],
      note: 'Gdy jest If-None-Match, data się nie liczy.' }] },
    { plik: 'konta', pytania: [31, 32, 33, 34, 85, 90, 92, 98, 100], svg: ['przeplyw', {
      title: 'Raport A na ekranie B',
      alt: 'Kopia może być świeża, a mimo to przeznaczona dla kogoś innego.',
      steps: [{ code: 'konto A', lines: ['GET /raport', '200'], tone: 'net' }, { code: 'CDN', lines: ['zapisuje pod', 'samym adresem'], tone: 'host' }, { code: 'konto B', lines: ['GET /raport', 'ten sam adres'], tone: 'net' }, { code: 'wyciek', lines: ['B widzi', 'raport A'], tone: 'no' }],
      note: 'Dane konta: no-store albo private. Sprawdź dwoma kontami.' }] },
    { plik: 'age', pytania: [37, 38], svg: ['warstwy', {
      title: 'max-age=60, Age: 20. Ile zostało?',
      alt: 'Czas spędzony u pośrednika też się liczy.',
      rows: [{ name: 'u pośrednika', desc: 'kopia już tam leżała', tag: '20 s', tone: 'host' }, { name: 'zostało', desc: '60 − 20', tag: '40 s', tone: 'ok' }],
      note: 'Nie licz od nowa od chwili odebrania.' }] },
    { plik: 'wiek1', pytania: [41, 42, 43, 44], svg: ['warstwy', {
      title: 'Świeżość 1: limit 60 s',
      alt: 'Teraz wiek to 0 s, a po 5 s będzie to 5 s.',
      rows: [{ name: 'teraz', desc: 'wiek 0 s, zostało: 60 − 0 = 60', tag: 'świeża', tone: 'ok' }, { name: 'po 5 s', desc: 'wiek 5 s, zostało: 60 − 5 = 55', tag: 'świeża', tone: 'ok' }],
      note: 'Nowy wiek: 0 + 5 = 5 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek2', pytania: [45, 46, 47, 48], svg: ['warstwy', {
      title: 'Świeżość 2: limit 60 s',
      alt: 'Teraz wiek to 10 s, a po 20 s będzie to 30 s.',
      rows: [{ name: 'teraz', desc: 'wiek 10 s, zostało: 60 − 10 = 50', tag: 'świeża', tone: 'ok' }, { name: 'po 20 s', desc: 'wiek 30 s, zostało: 60 − 30 = 30', tag: 'świeża', tone: 'ok' }],
      note: 'Nowy wiek: 10 + 20 = 30 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek3', pytania: [49, 50, 51, 52], svg: ['warstwy', {
      title: 'Świeżość 3: limit 60 s',
      alt: 'Teraz wiek to 59 s, a po 1 s będzie to 60 s.',
      rows: [{ name: 'teraz', desc: 'wiek 59 s, zostało: 60 − 59 = 1', tag: 'świeża', tone: 'ok' }, { name: 'po 1 s', desc: 'wiek 60 s, zostało: 60 − 60 = 0', tag: 'nieświeża', tone: 'host' }],
      note: 'Nowy wiek: 59 + 1 = 60 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek4', pytania: [53, 54, 55, 56], svg: ['warstwy', {
      title: 'Świeżość 4: limit 60 s',
      alt: 'Teraz wiek to 60 s, a po 1 s będzie to 61 s.',
      rows: [{ name: 'teraz', desc: 'wiek 60 s, zostało: 60 − 60 = 0', tag: 'nieświeża', tone: 'host' }, { name: 'po 1 s', desc: 'wiek 61 s, zostało: 60 − 61 = −1, czyli 0', tag: 'nieświeża', tone: 'host' }],
      note: 'Nowy wiek: 60 + 1 = 61 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek5', pytania: [57, 58, 59, 60], svg: ['warstwy', {
      title: 'Świeżość 5: limit 60 s',
      alt: 'Teraz wiek to 61 s, a po 10 s będzie to 71 s.',
      rows: [{ name: 'teraz', desc: 'wiek 61 s, zostało: 60 − 61 = −1, czyli 0', tag: 'nieświeża', tone: 'host' }, { name: 'po 10 s', desc: 'wiek 71 s, zostało: 60 − 71 = −11, czyli 0', tag: 'nieświeża', tone: 'host' }],
      note: 'Nowy wiek: 61 + 10 = 71 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek6', pytania: [61, 62, 63, 64], svg: ['warstwy', {
      title: 'Świeżość 6: limit 30 s',
      alt: 'Teraz wiek to 12 s, a po 18 s będzie to 30 s.',
      rows: [{ name: 'teraz', desc: 'wiek 12 s, zostało: 30 − 12 = 18', tag: 'świeża', tone: 'ok' }, { name: 'po 18 s', desc: 'wiek 30 s, zostało: 30 − 30 = 0', tag: 'nieświeża', tone: 'host' }],
      note: 'Nowy wiek: 12 + 18 = 30 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek7', pytania: [65, 66, 67, 68], svg: ['warstwy', {
      title: 'Świeżość 7: limit 120 s',
      alt: 'Teraz wiek to 80 s, a po 50 s będzie to 130 s.',
      rows: [{ name: 'teraz', desc: 'wiek 80 s, zostało: 120 − 80 = 40', tag: 'świeża', tone: 'ok' }, { name: 'po 50 s', desc: 'wiek 130 s, zostało: 120 − 130 = −10, czyli 0', tag: 'nieświeża', tone: 'host' }],
      note: 'Nowy wiek: 80 + 50 = 130 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek8', pytania: [69, 70, 71, 72], svg: ['warstwy', {
      title: 'Świeżość 8: limit 300 s',
      alt: 'Teraz wiek to 300 s, a po 20 s będzie to 320 s.',
      rows: [{ name: 'teraz', desc: 'wiek 300 s, zostało: 300 − 300 = 0', tag: 'nieświeża', tone: 'host' }, { name: 'po 20 s', desc: 'wiek 320 s, zostało: 300 − 320 = −20, czyli 0', tag: 'nieświeża', tone: 'host' }],
      note: 'Nowy wiek: 300 + 20 = 320 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek9', pytania: [73, 74, 75, 76], svg: ['warstwy', {
      title: 'Świeżość 9: limit 0 s',
      alt: 'Teraz wiek to 1 s, a po 5 s będzie to 6 s.',
      rows: [{ name: 'teraz', desc: 'wiek 1 s, zostało: 0 − 1 = −1, czyli 0', tag: 'nieświeża', tone: 'host' }, { name: 'po 5 s', desc: 'wiek 6 s, zostało: 0 − 6 = −6, czyli 0', tag: 'nieświeża', tone: 'host' }],
      note: 'Nowy wiek: 1 + 5 = 6 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
    { plik: 'wiek10', pytania: [77, 78, 79, 80], svg: ['warstwy', {
      title: 'Świeżość 10: limit 90 s',
      alt: 'Teraz wiek to 20 s, a po 30 s będzie to 50 s.',
      rows: [{ name: 'teraz', desc: 'wiek 20 s, zostało: 90 − 20 = 70', tag: 'świeża', tone: 'ok' }, { name: 'po 30 s', desc: 'wiek 50 s, zostało: 90 − 50 = 40', tag: 'świeża', tone: 'ok' }],
      note: 'Nowy wiek: 20 + 30 = 50 s. Świeża tylko wtedy, gdy wiek < limit.' }] },
  ],
  '07': [
    { plik: 'reuse', pytania: [1, 2, 19, 20, 81, 82, 96, 97], svg: ['przeplyw', {
      title: 'Skąd numery 1, 1, 1, 2?',
      alt: 'Numer zmienia się dopiero po zamknięciu połączenia.',
      steps: [{ code: 'żądanie 1', lines: ['otwiera połączenie', 'numer 1'], tone: 'net' }, { code: 'żądania 2 i 3', lines: ['to samo połączenie', 'numer 1'], tone: 'ok' }, { code: 'odpowiedź 3', lines: ['Connection: close', 'treść kompletna'], tone: 'host' }, { code: 'żądanie 4', lines: ['nowe połączenie', 'numer 2'], tone: 'net' }],
      note: 'Cztery żądania, dwa połączenia.' }] },
    { plik: 'klient', pytania: [3, 4, 84], svg: ['warstwy', {
      title: 'Jeden klient czy sto?',
      alt: 'Każdy klient ma własne połączenia i nie dzieli się nimi.',
      rows: [{ name: 'nowy na każde żądanie', desc: '100 żądań: 100 razy TCP i TLS', tag: 'wolno', tone: 'no' }, { name: 'jeden wspólny', desc: '100 żądań tymi samymi połączeniami', tag: 'szybko', tone: 'ok' }],
      note: 'Trzymaj jednego klienta na całą aplikację.' }] },
    { plik: 'wyciek', pytania: [5, 6, 25, 26, 31, 32, 83, 85, 89, 94, 100], svg: ['przeplyw', {
      title: 'Jak zatkać pulę?',
      alt: 'Porzucony strumień trzyma połączenie i nikt inny z niego nie skorzysta.',
      steps: [{ code: 'ofInputStream', lines: ['treść jeszcze', 'płynie'], tone: 'net' }, { code: 'wyjątek', lines: ['kod wychodzi', 'bez zamknięcia'], tone: 'host' }, { code: 'połączenie', lines: ['zajęte', 'bez końca'], tone: 'no' }, { code: 'naprawa', lines: ['try (InputStream …)', 'zamyka zawsze'], tone: 'ok' }],
      note: 'Sprawdzaj głównie drogę z błędem.' }] },
    { plik: 'etapy', pytania: [7, 8, 9, 10, 17, 18, 33, 34, 86, 91], svg: ['warstwy', {
      title: 'Gdzie żądanie traci czas?',
      alt: 'Deadline obejmuje wszystkie etapy, a connect timeout tylko jeden.',
      rows: [{ name: '1. kolejka', desc: 'czeka w programie na wolne miejsce', tag: 'brak pakietów', tone: 'host' }, { name: '2. łączenie', desc: 'SYN, potem TLS', tag: 'connect timeout', tone: 'net' }, { name: '3. status', desc: 'serwer pracuje', tag: 'jeszcze nie cały', tone: 'net' }, { name: '4. treść', desc: 'bajty płyną do ostatniego', tag: 'teraz sukces', tone: 'ok' }],
      note: 'Nie ma SYN? Żądanie stoi jeszcze w kolejce.' }] },
    { plik: 'cisza', pytania: [11, 12, 23, 24, 92], svg: ['przeplyw', {
      title: 'Czemu pierwsze żądanie rano pada?',
      alt: 'Pośrednik zamknął ciche połączenie, a klient o tym nie wie.',
      steps: [{ code: 'cisza', lines: ['10 minut', 'bez ruchu'], tone: 'brak' }, { code: 'zapora', lines: ['zapomina', 'połączenie'], tone: 'host' }, { code: 'klient', lines: ['używa starego', 'i ma błąd'], tone: 'no' }, { code: 'nowe', lines: ['ustanowione', 'działa'], tone: 'ok' }],
      note: 'Klient powinien zamykać ciche połączenia pierwszy.' }] },
    { plik: 'rozmiar', pytania: [13, 14, 15, 16, 29, 30, 35, 36, 87, 88, 95, 99], svg: ['warstwy', {
      title: 'Kolejka rośnie. Powiększyć pulę?',
      alt: 'Większa pula pomaga tylko wtedy, gdy dalsza usługa ma zapas.',
      rows: [{ name: 'usługa ma zapas', desc: 'pula rzeczywiście hamuje', tag: 'powiększ', tone: 'ok' }, { name: 'usługa przeciążona', desc: 'kolejka przeniesie się do niej', tag: 'nie powiększaj', tone: 'no' }, { name: 'żądania trwają długo', desc: 'skróć czas zajęcia', tag: 'najpierw to', tone: 'net' }, { name: 'jeden wolny cel', desc: 'daj mu osobny limit', tag: 'odizoluj', tone: 'host' }],
      note: 'Zawsze ogranicz też długość kolejki.' }] },
    { plik: 'h2', pytania: [21, 22, 93], svg: ['warstwy', {
      title: '20 żądań naraz: ile połączeń?',
      alt: 'W HTTP/2 wiele żądań dzieli jedno połączenie.',
      rows: [{ name: 'HTTP/1.1', desc: 'jedno żądanie na połączenie', tag: '20 połączeń', tone: 'host' }, { name: 'HTTP/2', desc: '20 strumieni w jednym połączeniu', tag: '1 połączenie', tone: 'ok' }],
      note: 'W HTTP/2 pilnuj limitu strumieni.' }] },
    { plik: 'dns', pytania: [27, 28, 90], svg: ['przeplyw', {
      title: 'DNS zmieniony, a ruch idzie po staremu',
      alt: 'Otwarte połączenie nie pyta DNS ponownie.',
      steps: [{ code: 'start', lines: ['DNS: stary adres', 'połączenie A'], tone: 'net' }, { code: 'zmiana', lines: ['DNS: nowy adres', 'A bez zmian'], tone: 'host' }, { code: 'stare A', lines: ['nadal stary', 'serwer'], tone: 'no' }, { code: 'nowe B', lines: ['pyta DNS:', 'nowy serwer'], tone: 'ok' }],
      note: 'Ustal, jak długo połączenie może żyć.' }] },
    { plik: 'poj1', pytania: [41, 42, 43, 44], svg: ['warstwy', {
      title: 'Pojemność 1: czy pula 16 wystarczy?',
      alt: 'Potrzeba średnio 20 miejsc, a pula ma 16.',
      rows: [{ name: 'potrzeba', desc: '100/s × 0,2 s', tag: '20 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 125% puli', tag: '16 miejsc', tone: 'no' }, { name: 'granica', desc: '16 / 0,2 s', tag: '80/s', tone: 'net' }],
      note: 'Brakuje 20 − 16 = 4 miejsc.' }] },
    { plik: 'poj2', pytania: [45, 46, 47, 48], svg: ['warstwy', {
      title: 'Pojemność 2: czy pula 24 wystarczy?',
      alt: 'Potrzeba średnio 20 miejsc, a pula ma 24.',
      rows: [{ name: 'potrzeba', desc: '80/s × 0,25 s', tag: '20 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 83,33% puli', tag: '24 miejsc', tone: 'ok' }, { name: 'granica', desc: '24 / 0,25 s', tag: '96/s', tone: 'net' }],
      note: 'Zapas: 24 − 20 = 4 miejsc.' }] },
    { plik: 'poj3', pytania: [49, 50, 51, 52], svg: ['warstwy', {
      title: 'Pojemność 3: czy pula 4 wystarczy?',
      alt: 'Potrzeba średnio 4 miejsc, a pula ma 4.',
      rows: [{ name: 'potrzeba', desc: '40/s × 0,1 s', tag: '4 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 100% puli', tag: '4 miejsc', tone: 'host' }, { name: 'granica', desc: '4 / 0,1 s', tag: '40/s', tone: 'net' }],
      note: 'Wystarcza na styk, bez zapasu.' }] },
    { plik: 'poj4', pytania: [53, 54, 55, 56], svg: ['warstwy', {
      title: 'Pojemność 4: czy pula 30 wystarczy?',
      alt: 'Potrzeba średnio 30 miejsc, a pula ma 30.',
      rows: [{ name: 'potrzeba', desc: '200/s × 0,15 s', tag: '30 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 100% puli', tag: '30 miejsc', tone: 'host' }, { name: 'granica', desc: '30 / 0,15 s', tag: '200/s', tone: 'net' }],
      note: 'Wystarcza na styk, bez zapasu.' }] },
    { plik: 'poj5', pytania: [57, 58, 59, 60], svg: ['warstwy', {
      title: 'Pojemność 5: czy pula 8 wystarczy?',
      alt: 'Potrzeba średnio 6 miejsc, a pula ma 8.',
      rows: [{ name: 'potrzeba', desc: '120/s × 0,05 s', tag: '6 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 75% puli', tag: '8 miejsc', tone: 'ok' }, { name: 'granica', desc: '8 / 0,05 s', tag: '160/s', tone: 'net' }],
      note: 'Zapas: 8 − 6 = 2 miejsc.' }] },
    { plik: 'poj6', pytania: [61, 62, 63, 64], svg: ['warstwy', {
      title: 'Pojemność 6: czy pula 12 wystarczy?',
      alt: 'Potrzeba średnio 20 miejsc, a pula ma 12.',
      rows: [{ name: 'potrzeba', desc: '50/s × 0,4 s', tag: '20 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 166,67% puli', tag: '12 miejsc', tone: 'no' }, { name: 'granica', desc: '12 / 0,4 s', tag: '30/s', tone: 'net' }],
      note: 'Brakuje 20 − 12 = 8 miejsc.' }] },
    { plik: 'poj7', pytania: [65, 66, 67, 68], svg: ['warstwy', {
      title: 'Pojemność 7: czy pula 16 wystarczy?',
      alt: 'Potrzeba średnio 20 miejsc, a pula ma 16.',
      rows: [{ name: 'potrzeba', desc: '250/s × 0,08 s', tag: '20 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 125% puli', tag: '16 miejsc', tone: 'no' }, { name: 'granica', desc: '16 / 0,08 s', tag: '200/s', tone: 'net' }],
      note: 'Brakuje 20 − 16 = 4 miejsc.' }] },
    { plik: 'poj8', pytania: [69, 70, 71, 72], svg: ['warstwy', {
      title: 'Pojemność 8: czy pula 20 wystarczy?',
      alt: 'Potrzeba średnio 30 miejsc, a pula ma 20.',
      rows: [{ name: 'potrzeba', desc: '300/s × 0,1 s', tag: '30 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 150% puli', tag: '20 miejsc', tone: 'no' }, { name: 'granica', desc: '20 / 0,1 s', tag: '200/s', tone: 'net' }],
      note: 'Brakuje 30 − 20 = 10 miejsc.' }] },
    { plik: 'poj9', pytania: [73, 74, 75, 76], svg: ['warstwy', {
      title: 'Pojemność 9: czy pula 30 wystarczy?',
      alt: 'Potrzeba średnio 30 miejsc, a pula ma 30.',
      rows: [{ name: 'potrzeba', desc: '60/s × 0,5 s', tag: '30 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 100% puli', tag: '30 miejsc', tone: 'host' }, { name: 'granica', desc: '30 / 0,5 s', tag: '60/s', tone: 'net' }],
      note: 'Wystarcza na styk, bez zapasu.' }] },
    { plik: 'poj10', pytania: [77, 78, 79, 80], svg: ['warstwy', {
      title: 'Pojemność 10: czy pula 25 wystarczy?',
      alt: 'Potrzeba średnio 20 miejsc, a pula ma 25.',
      rows: [{ name: 'potrzeba', desc: '1000/s × 0,02 s', tag: '20 miejsc', tone: 'net' }, { name: 'jest', desc: 'to 80% puli', tag: '25 miejsc', tone: 'ok' }, { name: 'granica', desc: '25 / 0,02 s', tag: '1250/s', tone: 'net' }],
      note: 'Zapas: 25 − 20 = 5 miejsc.' }] },
  ],
  '08': [
    { plik: 'przeplot', pytania: [1, 2, 3, 80], svg: ['przeplyw', {
      title: 'Mała odpowiedź nie czeka na dużą',
      alt: 'Ramki dwóch strumieni jadą na zmianę jednym połączeniem.',
      steps: [{ code: 'strumień 1', lines: ['DATA eksportu', 'część 1'], tone: 'host' }, { code: 'strumień 3', lines: ['podsumowanie', 'całe, koniec'], tone: 'ok' }, { code: 'strumień 1', lines: ['DATA eksportu', 'część 2'], tone: 'host' }, { code: 'strumień 1', lines: ['koniec', 'eksportu'], tone: 'host' }],
      note: 'Strumień 3 skończył się, choć 1 nadal trwał.' }] },
    { plik: 'tcp', pytania: [4, 5, 6, 72], svg: ['przeplyw', {
      title: 'Zgubiony pakiet zatrzymuje oba strumienie',
      alt: 'TCP oddaje bajty po kolei i nie zna strumieni.',
      steps: [{ code: 'pakiet 1', lines: ['strumień 1', 'odebrany'], tone: 'ok' }, { code: 'pakiet 2', lines: ['strumień 1', 'zgubiony'], tone: 'no' }, { code: 'pakiet 3', lines: ['strumień 3', 'doszedł, ale czeka'], tone: 'host' }, { code: 'ponowienie 2', lines: ['teraz oddane:', '2 i 3'], tone: 'ok' }],
      note: 'Osobne strumienie w transporcie daje dopiero HTTP/3.' }] },
    { plik: 'kredyt', pytania: [7, 8, 9, 10, 11, 12, 69], svg: ['warstwy', {
      title: 'Kto wstrzymał dane?',
      alt: 'Do wysłania potrzebny jest kredyt strumienia i połączenia jednocześnie.',
      rows: [{ name: 'swój 0, wspólny 900', desc: 'stoi tylko ten jeden', tag: 'UPDATE dla niego', tone: 'host' }, { name: 'swój 500, wspólny 0', desc: 'stoją wszystkie', tag: 'UPDATE nr 0', tone: 'no' }, { name: 'swój 500, wspólny 900', desc: 'płynie', tag: 'do 500 B', tone: 'ok' }],
      note: 'Kredyt dosyła odbiorca, gdy przeczyta treść.' }] },
    { plik: 'limit', pytania: [13, 14, 15, 58, 59, 60, 77], svg: ['przeplyw', {
      title: 'Gdzie czeka trzecie żądanie?',
      alt: 'Po zniknięciu jednej kolejki żądania mogą stanąć w następnej.',
      steps: [{ code: 'klient', lines: ['limit 2 strumieni:', 'trzeci czeka'], tone: 'host' }, { code: 'sieć', lines: ['jedno połączenie', 'płynie'], tone: 'ok' }, { code: 'aplikacja', lines: ['przyjęła', '100 żądań'], tone: 'net' }, { code: 'baza', lines: ['jeden pracownik:', '99 czeka'], tone: 'no' }],
      note: 'Zmierz czas czekania na każdym etapie.' }] },
    { plik: 'koniec', pytania: [16, 17, 18, 63, 64, 65], svg: ['przeplyw', {
      title: 'Kiedy odpowiedź jest gotowa?',
      alt: 'END_HEADERS kończy nagłówki, a END_STREAM całą odpowiedź.',
      steps: [{ code: 'HEADERS', lines: ['END_HEADERS:', 'koniec nagłówków'], tone: 'host' }, { code: 'DATA', lines: ['treść', 'płynie'], tone: 'net' }, { code: 'DATA', lines: ['treść', 'płynie'], tone: 'net' }, { code: 'DATA', lines: ['END_STREAM:', 'teraz gotowe'], tone: 'ok' }],
      note: 'Czas mierz do END_STREAM.' }] },
    { plik: 'anuluj', pytania: [19, 20, 21, 22, 23, 24, 70, 71], svg: ['warstwy', {
      title: 'Użytkownik anuluje raport',
      alt: 'Przerwij jeden strumień, a nie całe połączenie.',
      rows: [{ name: 'request.close(kod)', desc: 'RST_STREAM: kończy się raport', tag: 'lista działa', tone: 'ok' }, { name: 'session.destroy()', desc: 'koniec połączenia', tag: 'lista urwana', tone: 'no' }],
      note: 'Sprawdź, czy inne żądanie doszło do końca.' }] },
    { plik: 'hpack', pytania: [25, 26, 27, 67, 68], svg: ['przeplyw', {
      title: 'Co znaczy numer 62?',
      alt: 'HPACK wysyła numer z tabeli, którą trzeba budować od początku.',
      steps: [{ code: 'żądanie 1', lines: ['cookie: sid=9f…', 'cały tekst'], tone: 'net' }, { code: 'tabela', lines: ['62 =', 'cookie: sid=9f…'], tone: 'ok' }, { code: 'żądanie 2', lines: ['wysyła tylko', 'numer 62'], tone: 'ok' }, { code: 'spóźniony', lines: ['nie ma tabeli:', '62 = ?'], tone: 'no' }],
      note: 'Nagrywaj ruch od początku połączenia.' }] },
    { plik: 'kompresja', pytania: [28, 29, 30], svg: ['warstwy', {
      title: 'gzip czy HPACK?',
      alt: 'Każdy zmniejsza inną część odpowiedzi.',
      rows: [{ name: 'nagłówki', desc: 'cookie, accept, user-agent', tag: 'HPACK', tone: 'net' }, { name: 'treść', desc: 'JSON, HTML', tag: 'gzip', tone: 'ok' }],
      note: 'Mierz obie części osobno.' }] },
    { plik: 'blok', pytania: [31, 32, 33, 78], svg: ['warstwy', {
      title: 'Czego nie wolno przeplatać?',
      alt: 'Części jednego bloku nagłówków muszą iść jedna za drugą.',
      rows: [{ name: 'HEADERS 1', desc: 'brak END_HEADERS, blok trwa', tag: 'początek', tone: 'net' }, { name: 'DATA 3', desc: 'obca ramka w środku', tag: 'błąd', tone: 'no' }, { name: 'CONTINUATION 1', desc: 'END_HEADERS', tag: 'koniec bloku', tone: 'net' }],
      note: 'Po END_HEADERS przeplot znów jest dozwolony.' }] },
    { plik: 'pola', pytania: [34, 35, 36, 43, 44, 45, 46, 47, 48, 62, 74, 75], svg: ['warstwy', {
      title: 'Co zmienia się w nagłówkach?',
      alt: 'HTTP/2 ma własne zasady zapisu pól.',
      rows: [{ name: 'GET /raport', desc: 'teraz :method i :path, na początku', tag: 'przed resztą', tone: 'net' }, { name: 'X-Request-ID', desc: 'teraz x-request-id', tag: 'małe litery', tone: 'net' }, { name: '200 OK', desc: 'teraz :status: 200', tag: 'osobne pole', tone: 'net' }, { name: 'Transfer-Encoding', desc: 'kawałki zastąpiły ramki DATA', tag: 'zakazane', tone: 'no' }],
      note: 'Zwykle robi to za ciebie biblioteka.' }] },
    { plik: 'odcinki', pytania: [37, 38, 39, 40, 41, 42, 73, 76], svg: ['przeplyw', {
      title: 'h2 w przeglądarce, a dalej?',
      alt: 'Każdy odcinek ma własne połączenie i własną wersję.',
      steps: [{ code: 'przeglądarka', lines: ['widzi tylko', 'h2'], tone: 'ok' }, { code: 'proxy', lines: ['kończy pierwsze', 'połączenie'], tone: 'host' }, { code: 'odcinek 2', lines: ['HTTP/1.1', 'z logu proxy'], tone: 'net' }, { code: 'aplikacja', lines: ['nie wie nic', 'o h2'], tone: 'net' }],
      note: 'Zmierz oba odcinki osobno.' }] },
    { plik: 'goaway', pytania: [49, 50, 51, 52, 53, 54], svg: ['przeplyw', {
      title: 'GOAWAY: co można powtórzyć?',
      alt: 'Serwer podaje ostatni numer, który mógł obsłużyć.',
      steps: [{ code: 'GOAWAY', lines: ['ostatni numer:', '5'], tone: 'host' }, { code: 'strumień 5', lines: ['mógł się wykonać:', 'sprawdź'], tone: 'no' }, { code: 'strumień 7', lines: ['nieruszony:', 'można powtórzyć'], tone: 'ok' }, { code: 'nowe żądania', lines: ['idą', 'nową sesją'], tone: 'ok' }],
      note: 'Zapis powtarzaj z kluczem idempotencji.' }] },
    { plik: 'ramka', pytania: [55, 56, 57, 61, 66, 79], svg: ['skala', {
      title: 'Z czego składa się ramka?',
      alt: 'Nagłówek ma zawsze 9 bajtów, a Length mówi tylko o treści za nim.',
      parts: [{ label: 'Length', sub: '3 B', tone: 'net' }, { label: 'typ', sub: '1 B', tone: 'host' }, { label: 'flagi', sub: '1 B', tone: 'host' }, { label: 'strumień', sub: '4 B', tone: 'net' }, { label: 'treść', sub: 'do 16 384 B', tone: 'ok' }],
      marks: [],
      note: 'Numer strumienia 0 oznacza całe połączenie.' }] },
    { plik: 'kr1', pytania: [81, 82], svg: ['warstwy', {
      title: 'Kredyt 1: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 500 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'wystarcza', tag: '1000 B', tone: 'brak' }, { name: 'kredyt połączenia', desc: 'najmniejszy', tag: '500 B', tone: 'ok' }, { name: 'gotowa treść', desc: 'część poczeka: 300 B', tag: '800 B', tone: 'brak' }],
      note: 'Ramek: 1. Razem 500 + 1 × 9 = 509 B.' }] },
    { plik: 'kr2', pytania: [83, 84], svg: ['warstwy', {
      title: 'Kredyt 2: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 0 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'najmniejszy', tag: '0 B', tone: 'no' }, { name: 'kredyt połączenia', desc: 'wystarcza', tag: '1200 B', tone: 'brak' }, { name: 'gotowa treść', desc: 'część poczeka: 700 B', tag: '700 B', tone: 'brak' }],
      note: 'Nic nie wychodzi: 0 ramek, 0 B.' }] },
    { plik: 'kr3', pytania: [85, 86], svg: ['warstwy', {
      title: 'Kredyt 3: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 0 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'wystarcza', tag: '700 B', tone: 'brak' }, { name: 'kredyt połączenia', desc: 'najmniejszy', tag: '0 B', tone: 'no' }, { name: 'gotowa treść', desc: 'część poczeka: 700 B', tag: '700 B', tone: 'brak' }],
      note: 'Nic nie wychodzi: 0 ramek, 0 B.' }] },
    { plik: 'kr4', pytania: [87, 88], svg: ['warstwy', {
      title: 'Kredyt 4: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 16384 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'najmniejszy', tag: '16384 B', tone: 'ok' }, { name: 'kredyt połączenia', desc: 'wystarcza', tag: '65535 B', tone: 'brak' }, { name: 'gotowa treść', desc: 'część poczeka: 3616 B', tag: '20000 B', tone: 'brak' }],
      note: 'Ramek: 17. Razem 16384 + 17 × 9 = 16537 B.' }] },
    { plik: 'kr5', pytania: [89, 90], svg: ['warstwy', {
      title: 'Kredyt 5: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 2048 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'wystarcza', tag: '4096 B', tone: 'brak' }, { name: 'kredyt połączenia', desc: 'najmniejszy', tag: '2048 B', tone: 'ok' }, { name: 'gotowa treść', desc: 'część poczeka: 6144 B', tag: '8192 B', tone: 'brak' }],
      note: 'Ramek: 3. Razem 2048 + 3 × 9 = 2075 B.' }] },
    { plik: 'kr6', pytania: [91, 92], svg: ['warstwy', {
      title: 'Kredyt 6: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 120 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'wystarcza', tag: '300 B', tone: 'brak' }, { name: 'kredyt połączenia', desc: 'wystarcza', tag: '900 B', tone: 'brak' }, { name: 'gotowa treść', desc: 'cała wyjdzie', tag: '120 B', tone: 'ok' }],
      note: 'Ramek: 1. Razem 120 + 1 × 9 = 129 B.' }] },
    { plik: 'kr7', pytania: [93, 94], svg: ['warstwy', {
      title: 'Kredyt 7: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 10 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'wystarcza', tag: '65535 B', tone: 'brak' }, { name: 'kredyt połączenia', desc: 'wystarcza', tag: '65535 B', tone: 'brak' }, { name: 'gotowa treść', desc: 'cała wyjdzie', tag: '10 B', tone: 'ok' }],
      note: 'Ramek: 1. Razem 10 + 1 × 9 = 19 B.' }] },
    { plik: 'kr8', pytania: [95, 96], svg: ['warstwy', {
      title: 'Kredyt 8: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 1024 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'najmniejszy', tag: '1024 B', tone: 'ok' }, { name: 'kredyt połączenia', desc: 'najmniejszy', tag: '1024 B', tone: 'ok' }, { name: 'gotowa treść', desc: 'cała wyjdzie', tag: '1024 B', tone: 'ok' }],
      note: 'Ramek: 2. Razem 1024 + 2 × 9 = 1042 B.' }] },
    { plik: 'kr9', pytania: [97, 98], svg: ['warstwy', {
      title: 'Kredyt 9: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 4000 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'wystarcza', tag: '5000 B', tone: 'brak' }, { name: 'kredyt połączenia', desc: 'najmniejszy', tag: '4000 B', tone: 'ok' }, { name: 'gotowa treść', desc: 'część poczeka: 5000 B', tag: '9000 B', tone: 'brak' }],
      note: 'Ramek: 4. Razem 4000 + 4 × 9 = 4036 B.' }] },
    { plik: 'kr10', pytania: [99, 100], svg: ['warstwy', {
      title: 'Kredyt 10: ile teraz wyjdzie?',
      alt: 'Decyduje najmniejsza z trzech liczb: 12000 B.',
      rows: [{ name: 'kredyt strumienia', desc: 'wystarcza', tag: '16000 B', tone: 'brak' }, { name: 'kredyt połączenia', desc: 'najmniejszy', tag: '12000 B', tone: 'ok' }, { name: 'gotowa treść', desc: 'część poczeka: 2000 B', tag: '14000 B', tone: 'brak' }],
      note: 'Ramek: 12. Razem 12000 + 12 × 9 = 12108 B.' }] },
  ],
  '09': [
    { plik: 'odkrycie', pytania: [4, 5, 6, 55, 56, 57, 66, 69], svg: ['przeplyw', {
      title: 'Skąd klient wie o h3?',
      alt: 'Alt-Svc działa od drugiego połączenia, a rekord DNS już od pierwszego.',
      steps: [{ code: '1. wejście', lines: ['TCP, h2', 'klient nie wie'], tone: 'net' }, { code: 'odpowiedź', lines: ['Alt-Svc:', 'h3=":443"'], tone: 'host' }, { code: '2. wejście', lines: ['UDP, QUIC', 'h3'], tone: 'ok' }, { code: 'rekord HTTPS', lines: ['alpn="h3":', 'h3 od razu'], tone: 'ok' }],
      note: 'Otwarty port bez ogłoszenia nic nie da.' }] },
    { plik: 'udp', pytania: [1, 2, 3, 7, 8, 9, 37, 38, 39, 62, 63], svg: ['warstwy', {
      title: 'Port 443 otwarty, a h3 nie działa',
      alt: 'TCP/443 i UDP/443 to dwie osobne reguły zapory.',
      rows: [{ name: 'TCP/443', desc: 'HTTP/1.1 i h2', tag: 'otwarte', tone: 'ok' }, { name: 'UDP/443', desc: 'QUIC i h3', tag: 'często blokada', tone: 'no' }, { name: 'przeglądarka', desc: 'próbuje UDP, potem wraca do TCP', tag: 'działa h2', tone: 'host' }],
      note: 'Blokada bywa celowa. Zapisz ją w zasadach firmy.' }] },
    { plik: 'migracja', pytania: [10, 11, 12, 76], svg: ['przeplyw', {
      title: 'Telefon zmienia Wi-Fi na LTE',
      alt: 'Adres się zmienia, a rozmowę rozpoznaje Connection ID.',
      steps: [{ code: 'Wi-Fi', lines: ['adres A', 'serwer 1'], tone: 'ok' }, { code: 'LTE', lines: ['adres B', 'to samo ID'], tone: 'net' }, { code: 'LB po adresie', lines: ['wybiera', 'serwer 2: błąd'], tone: 'no' }, { code: 'LB po ID', lines: ['wybiera', 'serwer 1: działa'], tone: 'ok' }],
      note: 'W TCP zmiana adresu zawsze zrywa połączenie.' }] },
    { plik: 'zerortt', pytania: [13, 14, 15, 16, 17, 18, 73, 74, 75], svg: ['przeplyw', {
      title: 'Skąd druga płatność?',
      alt: 'Dane 0-RTT można wysłać ponownie, więc zapis trzeba odrzucić.',
      steps: [{ code: 'klient', lines: ['POST /payments', 'w 0-RTT'], tone: 'net' }, { code: 'napastnik', lines: ['wysyła paczkę', 'drugi raz'], tone: 'no' }, { code: 'krawędź', lines: ['dopisuje', 'Early-Data: 1'], tone: 'host' }, { code: 'aplikacja', lines: ['zapis:', '425'], tone: 'ok' }],
      note: 'Dodatkowo chroni klucz idempotencji.' }] },
    { plik: 'qpack', pytania: [19, 20, 21, 65, 80], svg: ['przeplyw', {
      title: 'Jedno żądanie czeka, drugie idzie',
      alt: 'Czekają tylko te żądania, które potrzebują zgubionego wpisu.',
      steps: [{ code: 'wpis 62', lines: ['do tabeli', 'zgubiony'], tone: 'no' }, { code: 'strumień 0', lines: ['używa 62', 'czeka'], tone: 'host' }, { code: 'strumień 4', lines: ['nie używa 62', 'idzie dalej'], tone: 'ok' }, { code: 'ponowienie', lines: ['wpis 62 jest:', '0 rusza'], tone: 'ok' }],
      note: 'W HTTP/2 zgubiony pakiet zatrzymałby wszystkie.' }] },
    { plik: 'ma', pytania: [22, 23, 24, 58, 59, 60, 67, 68], svg: ['przeplyw', {
      title: 'Jak wycofać h3?',
      alt: 'Klienci pamiętają ogłoszenie, więc najpierw trzeba je skrócić.',
      steps: [{ code: 'dziś', lines: ['ma=86400', 'pamięć na dobę'], tone: 'host' }, { code: 'krok 1', lines: ['ma=60', 'albo clear'], tone: 'net' }, { code: 'krok 2', lines: ['odczekaj', 'starą dobę'], tone: 'net' }, { code: 'krok 3', lines: ['zamknij', 'UDP/443'], tone: 'ok' }],
      note: 'Zrób to osobno dla każdego adresu strony.' }] },
    { plik: 'odcinki', pytania: [25, 26, 27, 34, 35, 36, 49, 50, 51], svg: ['przeplyw', {
      title: 'CDN ma h3. A Spring?',
      alt: 'Każdy odcinek ma swoją wersję i swój log.',
      steps: [{ code: 'przeglądarka', lines: ['h3', 'przez UDP'], tone: 'ok' }, { code: 'CDN', lines: ['kończy', 'QUIC'], tone: 'host' }, { code: 'drugi odcinek', lines: ['h2 lub HTTP/1.1', 'przez TCP'], tone: 'net' }, { code: 'Spring', lines: ['nie widzi', 'h3'], tone: 'net' }],
      note: 'Zapisuj wersję w logu na obu odcinkach.' }] },
    { plik: 'zysk', pytania: [28, 29, 30, 52, 53, 54], svg: ['warstwy', {
      title: 'Kiedy h3 pomaga?',
      alt: 'Zysk zależy od sieci użytkownika.',
      rows: [{ name: 'serwerownia', desc: 'nic nie ginie, więcej pracy procesora', tag: 'bez zysku', tone: 'no' }, { name: 'domowe łącze', desc: 'mało strat', tag: 'mały zysk', tone: 'host' }, { name: 'telefon w pociągu', desc: 'straty i zmiany sieci', tag: 'duży zysk', tone: 'ok' }],
      note: 'Decyduj po pomiarach prawdziwych użytkowników.' }] },
    { plik: 'cert', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Jaki certyfikat pod innym adresem?',
      alt: 'Zmienia się miejsce, a nie tożsamość strony.',
      rows: [{ name: 'strona', desc: 'atlas.example', tag: 'tego chce klient', tone: 'net' }, { name: 'Alt-Svc', desc: 'alt.atlas.example', tag: 'tylko adres', tone: 'host' }, { name: 'cert dla atlas', desc: 'nazwa strony się zgadza', tag: 'przyjęty', tone: 'ok' }, { name: 'cert dla alt', desc: 'inna nazwa', tag: 'odrzucony', tone: 'no' }],
      note: 'Inaczej każdy mógłby przejąć ruch.' }] },
    { plik: 'retry', pytania: [43, 44, 45, 46, 47, 48], svg: ['warstwy', {
      title: 'Błąd na strumieniu. Powtórzyć?',
      alt: 'Najpierw ustal, czy serwer mógł już coś zrobić.',
      rows: [{ name: 'GOAWAY, wyższy numer', desc: 'serwer nie ruszył', tag: 'powtórz', tone: 'ok' }, { name: 'REQUEST_REJECTED', desc: 'serwer nie ruszył', tag: 'powtórz', tone: 'ok' }, { name: 'inny reset, GET', desc: 'odczyt nic nie zmienia', tag: 'powtórz', tone: 'ok' }, { name: 'inny reset, POST', desc: 'zapis mógł się wykonać', tag: 'tylko z kluczem', tone: 'no' }],
      note: 'Klucz idempotencji pozwala rozpoznać powtórkę.' }] },
    { plik: 'wersje', pytania: [61, 64, 70, 71, 72, 79], svg: ['warstwy', {
      title: 'Co się zmieniło od HTTP/2?',
      alt: 'Część zadań HTTP przejął QUIC.',
      rows: [{ name: 'transport', desc: 'było TCP', tag: 'UDP + QUIC', tone: 'net' }, { name: 'szyfrowanie', desc: 'było osobno', tag: 'TLS 1.3 w QUIC', tone: 'net' }, { name: 'numery żądań', desc: 'było 1, 3, 5', tag: '0, 4, 8', tone: 'host' }, { name: 'kredyt', desc: 'było WINDOW_UPDATE', tag: 'robi to QUIC', tone: 'net' }],
      note: 'Metody i statusy zostały te same.' }] },
    { plik: 'limit', pytania: [31, 32, 33, 77, 78], svg: ['przeplyw', {
      title: 'Po co limit 3 razy?',
      alt: 'Bez limitu serwer mógłby zalać cudzy komputer.',
      steps: [{ code: 'klient', lines: ['1200 B', 'adres niepewny'], tone: 'net' }, { code: 'serwer', lines: ['najwyżej', '3600 B'], tone: 'host' }, { code: 'klient', lines: ['potwierdza', 'adres'], tone: 'ok' }, { code: 'serwer', lines: ['wysyła', 'bez limitu 3×'], tone: 'ok' }],
      note: 'Zbyt ostry limit UDP na zaporze zepsuje powitanie.' }] },
    { plik: 'amp1', pytania: [81, 82], svg: ['warstwy', {
      title: 'Amplifikacja 1: czy lot się zmieści?',
      alt: 'Przyszło 1200 B, więc przed sprawdzeniem adresu wolno wysłać 3600 B.',
      rows: [{ name: 'wolno', desc: '3 × 1200', tag: '3600 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '3000 B', tone: 'ok' }, { name: 'czeka', desc: 'cały lot mieści się w limicie', tag: '0 B', tone: 'ok' }],
      note: 'Zapas: 600 B.' }] },
    { plik: 'amp2', pytania: [83, 84], svg: ['warstwy', {
      title: 'Amplifikacja 2: czy lot się zmieści?',
      alt: 'Przyszło 2400 B, więc przed sprawdzeniem adresu wolno wysłać 7200 B.',
      rows: [{ name: 'wolno', desc: '3 × 2400', tag: '7200 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '9000 B', tone: 'host' }, { name: 'czeka', desc: '9000 − 7200', tag: '1800 B', tone: 'no' }],
      note: 'Reszta poczeka na potwierdzenie adresu.' }] },
    { plik: 'amp3', pytania: [85, 86], svg: ['warstwy', {
      title: 'Amplifikacja 3: czy lot się zmieści?',
      alt: 'Przyszło 1200 B, więc przed sprawdzeniem adresu wolno wysłać 3600 B.',
      rows: [{ name: 'wolno', desc: '3 × 1200', tag: '3600 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '5200 B', tone: 'host' }, { name: 'czeka', desc: '5200 − 3600', tag: '1600 B', tone: 'no' }],
      note: 'Reszta poczeka na potwierdzenie adresu.' }] },
    { plik: 'amp4', pytania: [87, 88], svg: ['warstwy', {
      title: 'Amplifikacja 4: czy lot się zmieści?',
      alt: 'Przyszło 1350 B, więc przed sprawdzeniem adresu wolno wysłać 4050 B.',
      rows: [{ name: 'wolno', desc: '3 × 1350', tag: '4050 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '4000 B', tone: 'ok' }, { name: 'czeka', desc: 'cały lot mieści się w limicie', tag: '0 B', tone: 'ok' }],
      note: 'Zapas: 50 B.' }] },
    { plik: 'amp5', pytania: [89, 90], svg: ['warstwy', {
      title: 'Amplifikacja 5: czy lot się zmieści?',
      alt: 'Przyszło 3600 B, więc przed sprawdzeniem adresu wolno wysłać 10800 B.',
      rows: [{ name: 'wolno', desc: '3 × 3600', tag: '10800 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '8000 B', tone: 'ok' }, { name: 'czeka', desc: 'cały lot mieści się w limicie', tag: '0 B', tone: 'ok' }],
      note: 'Zapas: 2800 B.' }] },
    { plik: 'amp6', pytania: [91, 92], svg: ['warstwy', {
      title: 'Amplifikacja 6: czy lot się zmieści?',
      alt: 'Przyszło 1200 B, więc przed sprawdzeniem adresu wolno wysłać 3600 B.',
      rows: [{ name: 'wolno', desc: '3 × 1200', tag: '3600 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '3600 B', tone: 'ok' }, { name: 'czeka', desc: 'cały lot mieści się w limicie', tag: '0 B', tone: 'ok' }],
      note: 'Zapas: 0 B.' }] },
    { plik: 'amp7', pytania: [93, 94], svg: ['warstwy', {
      title: 'Amplifikacja 7: czy lot się zmieści?',
      alt: 'Przyszło 2400 B, więc przed sprawdzeniem adresu wolno wysłać 7200 B.',
      rows: [{ name: 'wolno', desc: '3 × 2400', tag: '7200 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '7300 B', tone: 'host' }, { name: 'czeka', desc: '7300 − 7200', tag: '100 B', tone: 'no' }],
      note: 'Reszta poczeka na potwierdzenie adresu.' }] },
    { plik: 'amp8', pytania: [95, 96], svg: ['warstwy', {
      title: 'Amplifikacja 8: czy lot się zmieści?',
      alt: 'Przyszło 1500 B, więc przed sprawdzeniem adresu wolno wysłać 4500 B.',
      rows: [{ name: 'wolno', desc: '3 × 1500', tag: '4500 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '6000 B', tone: 'host' }, { name: 'czeka', desc: '6000 − 4500', tag: '1500 B', tone: 'no' }],
      note: 'Reszta poczeka na potwierdzenie adresu.' }] },
    { plik: 'amp9', pytania: [97, 98], svg: ['warstwy', {
      title: 'Amplifikacja 9: czy lot się zmieści?',
      alt: 'Przyszło 4800 B, więc przed sprawdzeniem adresu wolno wysłać 14400 B.',
      rows: [{ name: 'wolno', desc: '3 × 4800', tag: '14400 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '12000 B', tone: 'ok' }, { name: 'czeka', desc: 'cały lot mieści się w limicie', tag: '0 B', tone: 'ok' }],
      note: 'Zapas: 2400 B.' }] },
    { plik: 'amp10', pytania: [99, 100], svg: ['warstwy', {
      title: 'Amplifikacja 10: czy lot się zmieści?',
      alt: 'Przyszło 1252 B, więc przed sprawdzeniem adresu wolno wysłać 3756 B.',
      rows: [{ name: 'wolno', desc: '3 × 1252', tag: '3756 B', tone: 'net' }, { name: 'lot serwera', desc: 'certyfikat i reszta powitania', tag: '3756 B', tone: 'ok' }, { name: 'czeka', desc: 'cały lot mieści się w limicie', tag: '0 B', tone: 'ok' }],
      note: 'Zapas: 0 B.' }] },
  ],
  '10': [
    { plik: 'budowa', pytania: [1, 2, 3, 61, 62, 63, 80], svg: ['skala', {
      title: 'Gdzie w adresie jest host?',
      alt: 'Host stoi po ostatnim @, a przed pierwszym /, ? lub #.',
      parts: [{ label: 'https://', sub: 'schemat', tone: 'brak' }, { label: 'atlas.example@', sub: 'nazwa użytkownika', tone: 'host' }, { label: 'evil.example', sub: 'host', tone: 'no' }, { label: '/login', sub: 'ścieżka', tone: 'net' }, { label: '#top', sub: 'nie idzie dalej', tone: 'brak' }],
      marks: [],
      note: 'Początek adresu może napisać każdy.' }] },
    { plik: 'porownanie', pytania: [4, 5, 6, 7, 8, 9], svg: ['warstwy', {
      title: 'Czy to nasz host?',
      alt: 'Porównuj cały host, a nie kawałek napisu.',
      rows: [{ name: 'atlas.example.evil…', desc: 'startsWith go przepuści', tag: 'host: evil', tone: 'no' }, { name: 'evil.example#@atlas…', desc: 'contains go przepuści', tag: 'host: evil', tone: 'no' }, { name: 'notatlas.example', desc: 'endsWith go przepuści', tag: 'host: obcy', tone: 'no' }, { name: 'atlas.example', desc: 'równy wpisowi na liście', tag: 'nasz', tone: 'ok' }],
      note: 'Najpierw parser, potem equals na getHost().' }] },
    { plik: 'ip', pytania: [13, 14, 15, 73, 76, 91, 92, 93, 94], svg: ['warstwy', {
      title: 'Jeden komputer, wiele zapisów',
      alt: 'Filtr szukający napisu 127.0.0.1 przepuści pozostałe.',
      rows: [{ name: '127.0.0.1', desc: 'zwykły zapis', tag: '127.0.0.1', tone: 'net' }, { name: '2130706433', desc: 'jedna liczba, 127 × 256³ + 1', tag: '127.0.0.1', tone: 'no' }, { name: '0x7f.1', desc: '0x7f = 127, reszta zerami', tag: '127.0.0.1', tone: 'no' }],
      note: 'Najpierw zamień na adres IP, potem sprawdzaj.' }] },
    { plik: 'return', pytania: [16, 17, 18, 19, 20, 21, 49, 50, 51, 74, 79, 95, 96, 97, 98], svg: ['warstwy', {
      title: 'Które returnTo wypuszcza na obcą stronę?',
      alt: 'Test „zaczyna się od /” nie wystarcza.',
      rows: [{ name: '/raporty', desc: 'ścieżka na naszej stronie', tag: 'bezpieczne', tone: 'ok' }, { name: '//evil.example', desc: 'inny host, ten sam schemat', tag: 'obca strona', tone: 'no' }, { name: '/\\evil.example', desc: 'przeglądarka zamieni na //', tag: 'obca strona', tone: 'no' }, { name: 'javascript:…', desc: 'uruchomi kod po kliknięciu', tag: 'atak', tone: 'no' }],
      note: 'Dopuść tylko ścieżkę z jednym / na początku.' }] },
    { plik: 'dekod', pytania: [22, 23, 24, 65], svg: ['przeplyw', {
      title: 'Jak .. przechodzi przez filtr?',
      alt: 'Filtr sprawdza wartość przed drugim dekodowaniem.',
      steps: [{ code: 'klient', lines: ['%252e%252e', 'wysyła'], tone: 'net' }, { code: 'brama', lines: ['po 1. dekodowaniu', '%2e%2e'], tone: 'host' }, { code: 'filtr', lines: ['nie widzi ..', 'przepuszcza'], tone: 'host' }, { code: 'aplikacja', lines: ['po 2. dekodowaniu', '.. i obcy plik'], tone: 'no' }],
      note: 'Dekoduj raz i sprawdzaj to, czego użyjesz.' }] },
    { plik: 'kody', pytania: [25, 26, 27, 31, 32, 33, 66, 67, 68], svg: ['warstwy', {
      title: 'POST i przekierowanie: co dojdzie?',
      alt: 'Kody 307 i 308 zachowują metodę i treść.',
      rows: [{ name: '301, 302', desc: 'zwykle zamieniane na GET', tag: 'bez treści', tone: 'no' }, { name: '303', desc: 'zawsze GET, po formularzu', tag: 'bez treści', tone: 'net' }, { name: '307', desc: 'chwilowe', tag: 'POST z treścią', tone: 'ok' }, { name: '308', desc: 'na stałe, zapamiętane', tag: 'POST z treścią', tone: 'ok' }],
      note: '301 i 308 zostają w pamięci przeglądarki.' }] },
    { plik: 'prg', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'F5 bez drugiego zamówienia',
      alt: 'Po 303 ostatnim żądaniem jest zwykły odczyt.',
      steps: [{ code: 'POST', lines: ['/zamowienie', 'zapis'], tone: 'net' }, { code: '303', lines: ['Location:', '/potwierdzenie'], tone: 'host' }, { code: 'GET', lines: ['/potwierdzenie', 'strona'], tone: 'ok' }, { code: 'F5', lines: ['powtarza', 'tylko GET'], tone: 'ok' }],
      note: 'Bez 303 klawisz F5 powtórzyłby POST.' }] },
    { plik: 'klient', pytania: [34, 35, 36, 37, 38, 39, 69, 70, 77, 78], svg: ['warstwy', {
      title: 'Kto idzie za przekierowaniem?',
      alt: 'Każdy klient ma inne ustawienie domyślne.',
      rows: [{ name: 'HttpClient', desc: 'domyślnie NEVER', tag: 'oddaje 302', tone: 'host' }, { name: 'Redirect.NORMAL', desc: 'nie zejdzie z https na http', tag: 'idzie dalej', tone: 'ok' }, { name: 'curl', desc: 'dopiero z opcją -L', tag: 'oddaje 302', tone: 'host' }, { name: 'przeglądarka', desc: 'sama', tag: 'idzie dalej', tone: 'ok' }],
      note: 'Pętlę przerywa limit: w labie po 5 żądaniach.' }] },
    { plik: 'ssrf', pytania: [40, 41, 42], svg: ['przeplyw', {
      title: 'Dobry adres, zły drugi skok',
      alt: 'Sprawdzić trzeba każdy skok, a nie tylko pierwszy.',
      steps: [{ code: 'kontrola', lines: ['publiczny adres:', 'przechodzi'], tone: 'ok' }, { code: 'obcy serwer', lines: ['302 na', '169.254.169.254'], tone: 'host' }, { code: 'klient', lines: ['idzie sam,', 'bez kontroli'], tone: 'no' }, { code: 'skutek', lines: ['dane maszyny', 'wyciekają'], tone: 'no' }],
      note: 'Wyłącz automat i sprawdzaj każdy Location.' }] },
    { plik: 'rebinding', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Adres zmienia się po kontroli',
      alt: 'Między sprawdzeniem a połączeniem DNS podał inny adres.',
      steps: [{ code: 'kontrola', lines: ['DNS: publiczny', 'adres dobry'], tone: 'ok' }, { code: 'chwila', lines: ['napastnik zmienia', 'swój DNS'], tone: 'host' }, { code: 'połączenie', lines: ['DNS: 10.0.0.5', 'sieć prywatna'], tone: 'no' }, { code: 'naprawa', lines: ['łącz się z IP', 'z kontroli'], tone: 'ok' }],
      note: 'Nie pytaj DNS drugi raz.' }] },
    { plik: 'crlf', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Skąd dodatkowy nagłówek?',
      alt: 'Zakodowany koniec linii tworzy nową linię w odpowiedzi.',
      steps: [{ code: 'returnTo', lines: ['/x%0d%0a', 'Set-Cookie: a=1'], tone: 'host' }, { code: 'serwer', lines: ['dekoduje', 'koniec linii'], tone: 'host' }, { code: 'Location: /x', lines: ['pierwsza', 'linia'], tone: 'net' }, { code: 'Set-Cookie', lines: ['nowy', 'nagłówek'], tone: 'no' }],
      note: 'Odrzuć wartość ze znakami sterującymi.' }] },
    { plik: 'spacja', pytania: [52, 53, 54, 64, 75], svg: ['warstwy', {
      title: 'Plik „Q 4.pdf” w adresie',
      alt: 'Plus oznacza spację tylko w formularzu.',
      rows: [{ name: 'URLEncoder', desc: 'Q+4.pdf', tag: 'zły plik', tone: 'no' }, { name: 'UriComponentsBuilder', desc: 'Q%204.pdf', tag: 'dobry plik', tone: 'ok' }, { name: 'kodowane dwa razy', desc: 'Q%25204.pdf', tag: 'zły plik', tone: 'no' }],
      note: 'W ścieżce + jest zwykłym plusem.' }] },
    { plik: 'parsery', pytania: [10, 11, 12, 55, 56, 57, 71, 72, 89, 90], svg: ['warstwy', {
      title: 'Jeden adres, dwa wyniki',
      alt: 'Sprawdzaj i pobieraj tym samym parserem.',
      rows: [{ name: 'atlas_reports.example', desc: 'Java: null', tag: 'inaczej: cała', tone: 'host' }, { name: '2130706433', desc: 'Java: ta sama liczba', tag: 'inaczej: 127…', tone: 'no' }, { name: '/\\evil.example', desc: 'Java: wyjątek', tag: 'inaczej: evil', tone: 'no' }],
      note: '„Inaczej” to wynik przeglądarki i Node.' }] },
    { plik: 'port', pytania: [58, 59, 60, 87, 88], svg: ['warstwy', {
      title: 'Czy to ten sam adres?',
      alt: 'Przeglądarka usuwa domyślny port i zapisuje host małymi literami.',
      rows: [{ name: 'https://atlas.example', desc: 'port domyślny', tag: '443', tone: 'ok' }, { name: 'https://ATLAS.Example', desc: 'wielkość liter bez znaczenia', tag: '443', tone: 'ok' }, { name: '…example:443', desc: 'port zapisany wprost', tag: '443', tone: 'ok' }, { name: '…example:8443', desc: 'inny port', tag: '8443', tone: 'no' }],
      note: 'Porównuj schemat, host i port osobno.' }] },
    { plik: 'malpa', pytania: [81, 82, 83, 84, 85, 86, 99, 100], svg: ['warstwy', {
      title: 'Znajdź host',
      alt: 'Najpierw szukaj końca hosta, dopiero potem znaku @.',
      rows: [{ name: 'atlas…@evil…/login', desc: '@ przed końcem hosta', tag: 'evil', tone: 'no' }, { name: 'evil…#@atlas…', desc: '# kończy host wcześniej', tag: 'evil', tone: 'no' }, { name: 'evil…?@atlas…', desc: '? kończy host wcześniej', tag: 'evil', tone: 'no' }, { name: 'atlas…\\@evil…', desc: 'przeglądarka: \\ kończy host', tag: 'atlas', tone: 'host' }],
      note: 'W ostatnim przypadku Java rzuca wyjątek.' }] },
  ],
  '11': [
    { plik: 'odczyt', pytania: [1, 2, 3, 58, 59, 60, 63, 74], svg: ['przeplyw', {
      title: '200 w logu, błąd w konsoli',
      alt: 'Przeglądarka ukrywa odpowiedź, choć serwer wykonał żądanie.',
      steps: [{ code: 'skrypt', lines: ['GET z :5173', 'do :8080'], tone: 'net' }, { code: 'serwer', lines: ['wykonuje,', '200'], tone: 'ok' }, { code: 'przeglądarka', lines: ['szuka zgody:', 'brak'], tone: 'host' }, { code: 'skrypt', lines: ['nie widzi', 'odpowiedzi'], tone: 'no' }],
      note: 'Zgoda to nagłówek Access-Control-Allow-Origin.' }] },
    { plik: 'cookies', pytania: [4, 5, 6, 52, 53, 54, 69], svg: ['warstwy', {
      title: 'Żądanie z ciasteczkiem: jaka zgoda?',
      alt: 'Potrzebny jest dokładny adres i osobna zgoda na ciasteczka.',
      rows: [{ name: '*', desc: 'gwiazdka z ciasteczkami', tag: 'zakazane', tone: 'no' }, { name: 'sam dokładny adres', desc: 'brak zgody na ciasteczka', tag: 'błąd', tone: 'no' }, { name: 'adres + Credentials', desc: 'oba nagłówki naraz', tag: 'działa', tone: 'ok' }],
      note: 'Allow-Credentials musi mieć wartość true.' }] },
    { plik: 'preflight', pytania: [7, 8, 9, 49, 50, 51, 64, 67, 68, 70], svg: ['przeplyw', {
      title: 'O co pyta przeglądarka?',
      alt: 'Właściwe żądanie wychodzi dopiero po pełnej zgodzie.',
      steps: [{ code: 'OPTIONS', lines: ['chcę: DELETE,', 'authorization'], tone: 'net' }, { code: '204', lines: ['wolno: GET, POST,', 'authorization'], tone: 'host' }, { code: 'porównanie', lines: ['DELETE', 'nie ma na liście'], tone: 'no' }, { code: 'DELETE', lines: ['w ogóle', 'nie wychodzi'], tone: 'brak' }],
      note: 'Gwiazdka nie obejmuje nagłówka Authorization.' }] },
    { plik: 'spring', pytania: [10, 11, 12, 77], svg: ['przeplyw', {
      title: 'OPTIONS dostaje 401',
      alt: 'Pytanie wstępne nie ma tokenu, więc musi je obsłużyć filtr CORS.',
      steps: [{ code: 'OPTIONS', lines: ['nigdy nie ma', 'tokenu'], tone: 'net' }, { code: 'bez http.cors()', lines: ['sprawdzanie', 'tokenu: 401'], tone: 'no' }, { code: 'z http.cors()', lines: ['filtr CORS', 'odpowiada 2xx'], tone: 'ok' }, { code: 'żądanie', lines: ['token nadal', 'sprawdzany'], tone: 'ok' }],
      note: 'permitAll usunie błąd, ale otworzy API.' }] },
    { plik: 'odbijanie', pytania: [13, 14, 15, 16, 17, 18], svg: ['przeplyw', {
      title: 'Konsola czysta, dane wyciekły',
      alt: 'Serwer, który zgadza się na każdy adres, oddaje dane obcej stronie.',
      steps: [{ code: 'ofiara', lines: ['zalogowana,', 'wchodzi na evil'], tone: 'net' }, { code: 'evil.example', lines: ['fetch do API', 'z ciasteczkiem'], tone: 'no' }, { code: 'serwer', lines: ['odbija:', 'evil.example wolno'], tone: 'no' }, { code: 'evil.example', lines: ['czyta', 'dane ofiary'], tone: 'no' }],
      note: 'Zawsze testuj z obcym adresem.' }] },
    { plik: 'dopasowanie', pytania: [19, 20, 21, 37, 38, 39, 40, 41, 42, 61, 62], svg: ['warstwy', {
      title: 'Czy to jest https://app.atlas.example?',
      alt: 'Zgadzać się muszą schemat, host i port.',
      rows: [{ name: 'app.atlas.example/', desc: 'ukośnik na końcu wpisu', tag: 'nie pasuje', tone: 'no' }, { name: 'app.atlas.example:8443', desc: 'inny port', tag: 'nie pasuje', tone: 'no' }, { name: 'http://app.atlas…', desc: 'inny schemat', tag: 'nie pasuje', tone: 'no' }, { name: 'evilatlas.example', desc: 'endsWith bez kropki', tag: 'obca domena!', tone: 'no' }, { name: 'https://app.atlas…', desc: 'znak po znaku to samo', tag: 'pasuje', tone: 'ok' }],
      note: 'Skopiuj wartość z nagłówka Origin.' }] },
    { plik: 'vary', pytania: [22, 23, 24, 71], svg: ['przeplyw', {
      title: 'Błąd pojawia się tylko czasem',
      alt: 'Pamięć oddaje jednej stronie zgodę przeznaczoną dla innej.',
      steps: [{ code: 'app', lines: ['pyta przez CDN', '200'], tone: 'net' }, { code: 'CDN', lines: ['zapisuje zgodę', 'dla app'], tone: 'host' }, { code: 'admin', lines: ['pyta o ten sam', 'adres'], tone: 'net' }, { code: 'admin', lines: ['dostaje zgodę', 'dla app: błąd'], tone: 'no' }],
      note: 'Pomaga nagłówek Vary: Origin.' }] },
    { plik: 'ktory', pytania: [25, 26, 27, 46, 47, 48, 72, 73], svg: ['warstwy', {
      title: 'Który nagłówek naprawi problem?',
      alt: 'Nazwy są podobne, ale dotyczą różnych rzeczy.',
      rows: [{ name: 'Allow-Headers', desc: 'co skrypt może wysłać', tag: 'żądanie', tone: 'net' }, { name: 'Expose-Headers', desc: 'co skrypt może przeczytać', tag: 'odpowiedź', tone: 'ok' }, { name: 'Max-Age', desc: 'jak długo pamiętać zgodę', tag: 'OPTIONS', tone: 'host' }],
      note: 'Bez Max-Age zgoda działa tylko 5 sekund.' }] },
    { plik: 'csrf', pytania: [28, 29, 30, 75], svg: ['przeplyw', {
      title: 'CORS zablokował, a zmiana została',
      alt: 'Obce żądanie dotarło, ukryta została tylko odpowiedź.',
      steps: [{ code: 'evil.example', lines: ['POST text/plain', 'bez OPTIONS'], tone: 'no' }, { code: 'serwer', lines: ['zapisuje', 'zmianę'], tone: 'no' }, { code: 'przeglądarka', lines: ['ukrywa', 'odpowiedź'], tone: 'host' }, { code: 'napastnik', lines: ['nie musi', 'jej czytać'], tone: 'no' }],
      note: 'Chroni token CSRF i przyjmowanie samego JSON.' }] },
    { plik: 'kto', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Kogo zatrzymuje CORS?',
      alt: 'CORS działa tylko w przeglądarce, więc API musi samo sprawdzać token.',
      rows: [{ name: 'skrypt obcej strony', desc: 'przeglądarka ukrywa odpowiedź', tag: 'zatrzymany', tone: 'ok' }, { name: 'curl', desc: 'nie zna CORS', tag: 'ma dane', tone: 'no' }, { name: 'inny serwer', desc: 'nie zna CORS', tag: 'ma dane', tone: 'no' }],
      note: 'Wszystkich zatrzyma dopiero sprawdzanie tokenu.' }] },
    { plik: 'dwa', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Skąd dwie zgody?',
      alt: 'Nginx i aplikacja dopisują ten sam nagłówek niezależnie.',
      steps: [{ code: 'Spring', lines: ['dodaje', 'Allow-Origin'], tone: 'net' }, { code: 'nginx', lines: ['dodaje', 'drugi raz'], tone: 'host' }, { code: 'odpowiedź', lines: ['dwie', 'wartości'], tone: 'no' }, { code: 'naprawa', lines: ['jedna warstwa', 'ustawia CORS'], tone: 'ok' }],
      note: 'Przeglądarka przyjmuje dokładnie jedną wartość.' }] },
    { plik: 'subdomeny', pytania: [43, 44, 45, 76, 78], svg: ['warstwy', {
      title: 'Kogo wpuszcza *.atlas.example?',
      alt: 'Wzorzec obejmuje każdą subdomenę, także z cudzym kodem.',
      rows: [{ name: 'app.atlas.example', desc: 'nasza aplikacja', tag: 'potrzebne', tone: 'ok' }, { name: 'pages.atlas.example', desc: 'strony pisane przez klientów', tag: 'cudzy kod', tone: 'no' }, { name: 'stara.atlas.example', desc: 'porzucona, można ją przejąć', tag: 'ryzyko', tone: 'no' }],
      note: 'Lepsza jest lista pełnych adresów.' }] },
    { plik: 'dev', pytania: [55, 56, 57, 79], svg: ['warstwy', {
      title: 'U mnie działa, na produkcji nie',
      alt: 'Proxy Vite ukrywa różnicę adresów.',
      rows: [{ name: 'lokalnie', desc: 'strona i API przez :5173', tag: 'jeden adres', tone: 'ok' }, { name: 'produkcja', desc: 'app… i api…', tag: 'dwa adresy', tone: 'no' }, { name: 'naprawa 1', desc: 'ustaw CORS w API', tag: 'dwa adresy', tone: 'ok' }, { name: 'naprawa 2', desc: 'proxy także na produkcji', tag: 'jeden adres', tone: 'ok' }],
      note: 'Testuj z prawdziwymi nazwami.' }] },
    { plik: 'proste', pytania: [65, 66, 81, 83, 85, 87, 89, 91, 93, 95, 97, 99], svg: ['warstwy', {
      title: 'Czy będzie OPTIONS?',
      alt: 'Bez pytania przechodzi tylko to, co umiał zwykły formularz.',
      rows: [{ name: 'GET bez dodatków', desc: 'także z ciasteczkiem', tag: 'nie', tone: 'ok' }, { name: 'POST text/plain', desc: 'tak wysyła formularz', tag: 'nie', tone: 'ok' }, { name: 'POST JSON', desc: 'formularz tego nie umie', tag: 'tak', tone: 'host' }, { name: 'nagłówek Authorization', desc: 'przy każdej metodzie', tag: 'tak', tone: 'host' }, { name: 'PUT, DELETE', desc: 'zawsze', tag: 'tak', tone: 'host' }],
      note: 'Adres strony i ustawienia serwera tego nie zmieniają.' }] },
    { plik: 'wynik', pytania: [80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100], svg: ['warstwy', {
      title: 'Dziesięć scenariuszy, sześć błędów',
      alt: 'Najpierw sprawdź zgodę na OPTIONS, potem zgodę w odpowiedzi.',
      rows: [{ name: '1 i 7', desc: 'brak Allow-Origin', tag: 'ukryta', tone: 'no' }, { name: '2 i 10', desc: 'ciasteczko bez dobrej zgody', tag: 'ukryta', tone: 'no' }, { name: '3 i 4', desc: 'OPTIONS bez zgody', tag: 'nie wysłano', tone: 'no' }, { name: '5, 6 i 9', desc: 'wszystko się zgadza', tag: 'działa', tone: 'ok' }, { name: '8', desc: 'obca strona czyta dane', tag: 'luka!', tone: 'no' }],
      note: 'W 8 brak błędu oznacza dziurę.' }] },
  ],
  '12': [
    { plik: 'cisza', pytania: [1, 2, 3, 13, 14, 15, 68, 69, 80], svg: ['przeplyw', {
      title: 'Zerwanie zawsze po 60 s ciszy',
      alt: 'Pośrednik zamyka połączenie, które zbyt długo milczy.',
      steps: [{ code: 'zdarzenie', lines: ['odlicza się', 'od zera'], tone: 'ok' }, { code: 'cisza', lines: ['20, 40, 59 s', 'nic nie płynie'], tone: 'host' }, { code: '60 s', lines: ['proxy', 'zamyka'], tone: 'no' }, { code: 'z sygnałem', lines: ['co 20 s', 'odlicza od nowa'], tone: 'ok' }],
      note: 'Przeglądarka pokaże 1006, a serwer nic nie wysłał.' }] },
    { plik: 'odstep', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Jaki odstęp przy limicie 60 s?',
      alt: 'Sygnał musi przyjść wyraźnie przed końcem limitu.',
      rows: [{ name: 'co 90 s', desc: 'połączenia już nie ma', tag: 'za późno', tone: 'no' }, { name: 'co 59 s', desc: 'małe opóźnienie i koniec', tag: 'ryzyko', tone: 'host' }, { name: 'co 20 s', desc: 'jeden zgubiony nie szkodzi', tag: 'dobrze', tone: 'ok' }],
      note: 'Liczy się najkrótszy limit na całej drodze.' }] },
    { plik: 'bufor', pytania: [4, 5, 6, 58, 59, 60, 78], svg: ['warstwy', {
      title: 'Zdarzenia przychodzą paczkami',
      alt: 'Proxy czeka, aż uzbiera większą porcję.',
      rows: [{ name: '10:00:01', desc: 'serwer wysyła zdarzenie 1', tag: 'czeka w proxy', tone: 'host' }, { name: '10:00:04', desc: 'serwer wysyła zdarzenie 2', tag: 'oba naraz', tone: 'no' }, { name: 'bez bufora', desc: 'każde przechodzi od razu', tag: 'płynnie', tone: 'ok' }],
      note: 'proxy_buffering off tylko dla adresu strumienia.' }] },
    { plik: 'wznow', pytania: [7, 8, 9, 65], svg: ['przeplyw', {
      title: 'Co przegapiłem?',
      alt: 'Numer ostatniego zdarzenia pozwala dosłać brakujące.',
      steps: [{ code: 'id: 1', lines: ['klient', 'zapamiętuje'], tone: 'ok' }, { code: 'przerwa', lines: ['powstają', '2 i 3'], tone: 'no' }, { code: 'powrót', lines: ['Last-Event-ID:', '1'], tone: 'net' }, { code: 'serwer', lines: ['dosyła', '2 i 3'], tone: 'ok' }],
      note: 'Bez id serwer nie wie, co wysłać.' }] },
    { plik: 'upgrade', pytania: [10, 11, 12, 61, 70, 79], svg: ['przeplyw', {
      title: 'Dlaczego 400 za nginx?',
      alt: 'Upgrade dotyczy jednego odcinka i proxy samo go nie przekaże.',
      steps: [{ code: 'klient', lines: ['Upgrade:', 'websocket'], tone: 'net' }, { code: 'nginx', lines: ['bez ustawień', 'usuwa'], tone: 'host' }, { code: 'aplikacja', lines: ['zwykły GET:', '400'], tone: 'no' }, { code: 'po naprawie', lines: ['Upgrade dochodzi:', '101'], tone: 'ok' }],
      note: 'Ustaw proxy_set_header Upgrade i Connection.' }] },
    { plik: 'origin', pytania: [16, 17, 18, 73], svg: ['przeplyw', {
      title: 'Obca strona czyta czat',
      alt: 'Ciasteczko dołącza się samo, więc serwer musi sprawdzić Origin.',
      steps: [{ code: 'ofiara', lines: ['zalogowana,', 'wchodzi na evil'], tone: 'net' }, { code: 'evil.example', lines: ['new WebSocket', 'do Atlasu'], tone: 'no' }, { code: 'przeglądarka', lines: ['dołącza', 'ciasteczko'], tone: 'host' }, { code: 'serwer', lines: ['obcy Origin:', '403'], tone: 'ok' }],
      note: 'Bez tej kontroli evil czytałby wiadomości.' }] },
    { plik: 'prawa', pytania: [19, 20, 21, 55, 56, 57], svg: ['warstwy', {
      title: 'Kiedy sprawdzać uprawnienia?',
      alt: 'Jedno sprawdzenie przy wejściu nie wystarcza.',
      rows: [{ name: 'przy wejściu', desc: 'kim jesteś?', tag: 'potrzebne', tone: 'ok' }, { name: 'przy subskrypcji', desc: 'czy wolno ci słuchać g2?', tag: 'potrzebne', tone: 'ok' }, { name: 'w trakcie', desc: 'czy konto nadal jest aktywne?', tag: 'potrzebne', tone: 'ok' }],
      note: 'Połączenie może trwać wiele godzin.' }] },
    { plik: 'instancje', pytania: [22, 23, 24, 76], svg: ['przeplyw', {
      title: 'Dlaczego część nic nie dostaje?',
      alt: 'Każda kopia aplikacji zna tylko własnych klientów.',
      steps: [{ code: 'kopia A', lines: ['ocena quizu', 'zdarzenie'], tone: 'net' }, { code: 'klient A', lines: ['połączony z A', 'dostaje'], tone: 'ok' }, { code: 'klient B', lines: ['połączony z B', 'nic'], tone: 'no' }, { code: 'RabbitMQ', lines: ['przekazuje', 'do A i B'], tone: 'ok' }],
      note: 'Przy jednej kopii tego błędu nie widać.' }] },
    { plik: 'limit6', pytania: [25, 26, 27, 74], svg: ['warstwy', {
      title: 'Sześć kart i koniec',
      alt: 'W HTTP/1.1 przeglądarka otwiera zwykle 6 połączeń do hosta.',
      rows: [{ name: 'karty 1–6', desc: 'każda trzyma strumień SSE', tag: '6 z 6 zajęte', tone: 'host' }, { name: 'zwykłe żądanie', desc: 'czeka w przeglądarce', tag: 'nie wychodzi', tone: 'no' }, { name: 'HTTP/2', desc: 'wszystko jednym połączeniem', tag: 'działa', tone: 'ok' }],
      note: 'Serwer nie widzi tego problemu w logach.' }] },
    { plik: 'token', pytania: [28, 29, 30, 52, 53, 54], svg: ['warstwy', {
      title: 'Gdzie włożyć token?',
      alt: 'Adres trafia do logów, a HTTPS chroni tylko drogę.',
      rows: [{ name: '/ws?token=…', desc: 'zostaje w logach i historii', tag: 'źle', tone: 'no' }, { name: 'ciasteczko', desc: 'nie ma go w adresie', tag: 'sprawdź Origin', tone: 'ok' }, { name: 'pierwsza wiadomość', desc: 'nie trafia do logu dostępu', tag: 'dobrze', tone: 'ok' }],
      note: 'Zawsze przez wss://, nigdy przez ws://.' }] },
    { plik: 'lawina', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Wszyscy wracają naraz',
      alt: 'Losowe opóźnienie rozkłada ponowne połączenia w czasie.',
      rows: [{ name: 'bez opóźnienia', desc: '3000 klientów w 1 s', tag: '3000/s', tone: 'no' }, { name: 'stałe 10 s', desc: 'ten sam tłum, tylko później', tag: '3000/s', tone: 'no' }, { name: 'losowo 0–30 s', desc: 'tłum się rozkłada', tag: 'około 100/s', tone: 'ok' }],
      note: 'Przy wdrożeniu zamykaj połączenia partiami.' }] },
    { plik: 'kody', pytania: [34, 35, 36, 66, 77], svg: ['warstwy', {
      title: 'Co znaczy ta liczba?',
      alt: 'Numery ramek i kody zamknięcia to dwie różne listy.',
      rows: [{ name: '0x9 i 0xA', desc: 'ping i pong z tymi samymi danymi', tag: 'ramki', tone: 'net' }, { name: '0x8', desc: 'pożegnanie', tag: 'ramka', tone: 'net' }, { name: '1000, 1001', desc: 'zwykły koniec, odejście', tag: 'kody', tone: 'ok' }, { name: '1009', desc: 'za duża wiadomość', tag: 'kod', tone: 'no' }, { name: '1006', desc: 'wpisuje sama przeglądarka', tag: 'kod', tone: 'host' }],
      note: 'Na każdy ping musi przyjść pong.' }] },
    { plik: 'ramka', pytania: [37, 38, 39, 67, 72], svg: ['skala', {
      title: 'Ramka „hi” od klienta',
      alt: 'Klient maskuje każdą ramkę, a serwer żadnej.',
      parts: [{ label: '81', sub: 'tekst, koniec', tone: 'net' }, { label: '82', sub: 'maska + 2 B', tone: 'host' }, { label: '37 fa 21 3d', sub: 'klucz maski', tone: 'host' }, { label: '5f 93', sub: 'ukryte „hi”', tone: 'ok' }],
      marks: [],
      note: 'Bez maski drugi bajt to 02 i serwer kończy połączenie.' }] },
    { plik: 'zasoby', pytania: [40, 41, 42, 43, 44, 45], svg: ['warstwy', {
      title: 'Jak jeden klient zatrzyma serwer?',
      alt: 'Brak limitów pozwala zużyć pamięć albo wszystkie wątki.',
      rows: [{ name: 'wiadomość 200 MB', desc: 'serwer zbiera ją w pamięci', tag: 'limit i 1009', tone: 'no' }, { name: 'wieczne czekanie', desc: 'każde trzyma wątek', tag: 'limit 30 s', tone: 'no' }],
      note: 'Limit sprawdzaj tuż poniżej i tuż powyżej.' }] },
    { plik: 'sse', pytania: [49, 50, 51, 62, 64], svg: ['warstwy', {
      title: 'Co zobaczy skrypt strony?',
      alt: 'Komentarz podtrzymuje połączenie, a skrypt go nie widzi.',
      rows: [{ name: ': keepalive', desc: 'linia od dwukropka', tag: 'nic', tone: 'ok' }, { name: 'data:', desc: 'puste zdarzenie', tag: 'puste okienko', tone: 'no' }, { name: 'data: ocena 5', desc: 'prawdziwe zdarzenie', tag: 'powiadomienie', tone: 'ok' }],
      note: 'Typ odpowiedzi: text/event-stream.' }] },
    { plik: 'wybor', pytania: [63, 75], svg: ['warstwy', {
      title: 'Który kanał wybrać?',
      alt: 'Liczy się to, kto dużo mówi.',
      rows: [{ name: 'SSE', desc: 'serwer mówi, klient słucha', tag: 'powiadomienia', tone: 'ok' }, { name: 'WebSocket', desc: 'mówią obie strony', tag: 'czat, gra', tone: 'net' }, { name: 'long polling', desc: 'klient pyta w kółko', tag: 'awaryjnie', tone: 'host' }],
      note: 'W Spring MVC strumień SSE to SseEmitter.' }] },
    { plik: 'accept', pytania: [71, 81, 83, 85, 87, 89, 91, 93, 95, 97, 99], svg: ['przeplyw', {
      title: 'Jak powstaje Accept?',
      alt: 'Serwer skleja klucz z GUID, liczy SHA-1 i koduje wynik.',
      steps: [{ code: 'klucz', lines: ['od klienta,', 'bez dekodowania'], tone: 'net' }, { code: '+ GUID', lines: ['258EAFA5-…', 'bez spacji'], tone: 'host' }, { code: 'SHA-1', lines: ['wynik ma', '20 bajtów'], tone: 'net' }, { code: 'Base64', lines: ['28 znaków,', 'ostatni to ='], tone: 'ok' }],
      note: 'To nie hasło, tylko dowód, że serwer zna WebSocket.' }] },
    { plik: 'nagl1', pytania: [82], svg: ['warstwy', {
      title: 'Ramka 1: nagłówek dla 5 B',
      alt: 'Razem 2 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: '5 ≤ 125, mieści się w podstawie', tag: '0 B', tone: 'brak' }, { name: 'maska', desc: 'serwer nie maskuje', tag: '0 B', tone: 'brak' }],
      note: '2 + 0 + 0 = 2 B' }] },
    { plik: 'nagl2', pytania: [84], svg: ['warstwy', {
      title: 'Ramka 2: nagłówek dla 125 B',
      alt: 'Razem 2 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: '125 ≤ 125, mieści się w podstawie', tag: '0 B', tone: 'brak' }, { name: 'maska', desc: 'serwer nie maskuje', tag: '0 B', tone: 'brak' }],
      note: '2 + 0 + 0 = 2 B' }] },
    { plik: 'nagl3', pytania: [86], svg: ['warstwy', {
      title: 'Ramka 3: nagłówek dla 126 B',
      alt: 'Razem 4 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: '126–65535', tag: '2 B', tone: 'host' }, { name: 'maska', desc: 'serwer nie maskuje', tag: '0 B', tone: 'brak' }],
      note: '2 + 2 + 0 = 4 B' }] },
    { plik: 'nagl4', pytania: [88], svg: ['warstwy', {
      title: 'Ramka 4: nagłówek dla 1000 B',
      alt: 'Razem 8 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: '126–65535', tag: '2 B', tone: 'host' }, { name: 'maska', desc: 'wysyła klient', tag: '4 B', tone: 'host' }],
      note: '2 + 2 + 4 = 8 B' }] },
    { plik: 'nagl5', pytania: [90], svg: ['warstwy', {
      title: 'Ramka 5: nagłówek dla 65535 B',
      alt: 'Razem 4 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: '126–65535', tag: '2 B', tone: 'host' }, { name: 'maska', desc: 'serwer nie maskuje', tag: '0 B', tone: 'brak' }],
      note: '2 + 2 + 0 = 4 B' }] },
    { plik: 'nagl6', pytania: [92], svg: ['warstwy', {
      title: 'Ramka 6: nagłówek dla 65536 B',
      alt: 'Razem 10 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: 'od 65536 w górę', tag: '8 B', tone: 'host' }, { name: 'maska', desc: 'serwer nie maskuje', tag: '0 B', tone: 'brak' }],
      note: '2 + 8 + 0 = 10 B' }] },
    { plik: 'nagl7', pytania: [94], svg: ['warstwy', {
      title: 'Ramka 7: nagłówek dla 0 B',
      alt: 'Razem 6 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: '0 ≤ 125, mieści się w podstawie', tag: '0 B', tone: 'brak' }, { name: 'maska', desc: 'wysyła klient', tag: '4 B', tone: 'host' }],
      note: '2 + 0 + 4 = 6 B' }] },
    { plik: 'nagl8', pytania: [96], svg: ['warstwy', {
      title: 'Ramka 8: nagłówek dla 200 B',
      alt: 'Razem 8 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: '126–65535', tag: '2 B', tone: 'host' }, { name: 'maska', desc: 'wysyła klient', tag: '4 B', tone: 'host' }],
      note: '2 + 2 + 4 = 8 B' }] },
    { plik: 'nagl9', pytania: [98], svg: ['warstwy', {
      title: 'Ramka 9: nagłówek dla 70000 B',
      alt: 'Razem 14 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: 'od 65536 w górę', tag: '8 B', tone: 'host' }, { name: 'maska', desc: 'wysyła klient', tag: '4 B', tone: 'host' }],
      note: '2 + 8 + 4 = 14 B' }] },
    { plik: 'nagl10', pytania: [100], svg: ['warstwy', {
      title: 'Ramka 10: nagłówek dla 30 B',
      alt: 'Razem 6 bajtów nagłówka.',
      rows: [{ name: 'podstawa', desc: 'rodzaj ramki, maska, krótka długość', tag: '2 B', tone: 'net' }, { name: 'dodatkowa długość', desc: '30 ≤ 125, mieści się w podstawie', tag: '0 B', tone: 'brak' }, { name: 'maska', desc: 'wysyła klient', tag: '4 B', tone: 'host' }],
      note: '2 + 0 + 4 = 6 B' }] },
  ],
  '13': [
    { plik: 'status', pytania: [1, 2, 3, 64, 65, 66, 67], svg: ['przeplyw', {
      title: 'Same 200, a klienci narzekają',
      alt: 'Wynik gRPC przychodzi na końcu, a nie w statusie HTTP.',
      steps: [{ code: 'HEADERS', lines: [':status: 200', 'na początku'], tone: 'ok' }, { code: 'DATA', lines: ['wiadomość', 'albo nic'], tone: 'net' }, { code: 'trailer', lines: ['grpc-status: 5', 'NOT_FOUND'], tone: 'no' }, { code: 'wykres', lines: ['liczy tylko 200:', 'brak błędów'], tone: 'host' }],
      note: 'Licz błędy według grpc-status i metody.' }] },
    { plik: 'balans', pytania: [4, 5, 6, 72, 77], svg: ['warstwy', {
      title: 'Trzy pody, pracuje jeden',
      alt: 'Balancer warstwy 4 rozdziela połączenia, a nie wywołania.',
      rows: [{ name: 'warstwa 4, pod 1', desc: '1 połączenie, 1000 wywołań', tag: 'zajęty', tone: 'no' }, { name: 'warstwa 4, pody 2 i 3', desc: 'brak połączeń', tag: 'bez pracy', tone: 'brak' }, { name: 'warstwa 7', desc: 'po około 333 wywołania na pod', tag: 'równo', tone: 'ok' }],
      note: 'gRPC trzyma jedno połączenie bardzo długo.' }] },
    { plik: 'deadline', pytania: [7, 8, 9, 58, 59, 60], svg: ['przeplyw', {
      title: 'Ile czasu zostało?',
      alt: 'Każda usługa dostaje tylko resztę czasu klienta.',
      steps: [{ code: 'klient', lines: ['czeka', '300 ms'], tone: 'net' }, { code: 'usługa B', lines: ['zużyła 100,', 'zostaje 200 ms'], tone: 'ok' }, { code: 'usługa C', lines: ['zużyła 150,', 'zostaje 50 ms'], tone: 'ok' }, { code: 'własny limit', lines: ['30 s:', 'praca na darmo'], tone: 'no' }],
      note: 'Bez deadline wątki czekają bez końca.' }] },
    { plik: 'numery', pytania: [10, 11, 12, 69, 70], svg: ['warstwy', {
      title: 'Co wolno zmienić w .proto?',
      alt: 'Na łączu idzie numer pola, a nie jego nazwa.',
      rows: [{ name: 'nowe pole, nowy numer', desc: 'stary klient je pominie', tag: 'wolno', tone: 'ok' }, { name: 'zmiana nazwy', desc: 'numer zostaje', tag: 'wolno', tone: 'ok' }, { name: 'zmiana numeru', desc: 'wynik trafi w pole id', tag: 'złe dane', tone: 'no' }, { name: 'usunięcie pola', desc: 'numer wpisz w reserved', tag: 'z reserved', tone: 'host' }],
      note: 'Zgodność niech sprawdza CI.' }] },
    { plik: 'ujemne', pytania: [13, 14, 15, 68], svg: ['warstwy', {
      title: 'Dlaczego −1 zajmuje 10 bajtów?',
      alt: 'Ujemna liczba jest zapisywana na 64 bitach, po 7 w bajcie.',
      rows: [{ name: 'int32 = 1', desc: 'jedna grupa 7 bitów', tag: '1 B', tone: 'ok' }, { name: 'int32 = −1', desc: '64 bity / 7, w górę', tag: '10 B', tone: 'no' }, { name: 'sint32 = −1', desc: 'ZigZag zamienia −1 na 1', tag: '1 B', tone: 'ok' }],
      note: 'Do każdej wartości dochodzi jeszcze klucz pola.' }] },
    { plik: 'nplus1', pytania: [16, 17, 18, 74], svg: ['przeplyw', {
      title: '51 zapytań zamiast 2',
      alt: 'Program pyta bazę osobno o każdego ucznia.',
      steps: [{ code: 'lista', lines: ['1 zapytanie:', '50 uczniów'], tone: 'net' }, { code: 'bez grupowania', lines: ['50 razy', 'po postęp'], tone: 'no' }, { code: 'razem', lines: ['1 + 50', '= 51'], tone: 'no' }, { code: 'DataLoader', lines: ['1 + 1', '= 2'], tone: 'ok' }],
      note: 'Sprawdź liczbę zapytań dla dłuższej listy.' }] },
    { plik: 'glebokosc', pytania: [19, 20, 21, 76], svg: ['warstwy', {
      title: 'Jak małe zapytanie zabija bazę?',
      alt: 'Każde przejście przez grupę mnoży liczbę uczniów przez 30.',
      rows: [{ name: 'moja grupa', desc: '30 uczniów', tag: '30', tone: 'ok' }, { name: 'ich grupa', desc: '30 × 30', tag: '900', tone: 'host' }, { name: 'jeszcze raz', desc: '30 × 900', tag: '27 000', tone: 'no' }, { name: 'i jeszcze raz', desc: '30 × 27 000', tag: '810 000', tone: 'no' }],
      note: 'Odmów przed wykonaniem: limit głębokości i kosztu.' }] },
    { plik: 'aliasy', pytania: [22, 23, 24, 73], svg: ['warstwy', {
      title: 'Jedno żądanie, 10 000 prób',
      alt: 'Limit liczył koperty, a nie to, co jest w środku.',
      rows: [{ name: 'log HTTP', desc: 'POST /graphql, 200', tag: '1 żądanie', tone: 'host' }, { name: 'a1: kod(„A001”)', desc: 'pierwsza próba', tag: '1 operacja', tone: 'no' }, { name: 'a2: kod(„A002”)', desc: 'i tak dalej', tag: '10 000 razem', tone: 'no' }],
      note: 'Licz operacje i pola, nie żądania.' }] },
    { plik: 'dostep', pytania: [25, 26, 27, 28, 29, 30, 52, 53, 54], svg: ['warstwy', {
      title: 'Zalogowany, ale czy uprawniony?',
      alt: 'Uprawnienia sprawdza się przy każdym obiekcie, każdą drogą.',
      rows: [{ name: 'mój postęp', desc: 'właściciel się zgadza', tag: 'dane', tone: 'ok' }, { name: 'cudzy przez id', desc: 'sprawdź w resolverze', tag: 'odmowa', tone: 'no' }, { name: 'cudzy przez grupę', desc: 'ten sam resolver', tag: 'odmowa', tone: 'no' }, { name: 'cudza subskrypcja', desc: 'sprawdź na początku', tag: 'odmowa', tone: 'no' }],
      note: 'Ukryty schemat nie zastępuje tej kontroli.' }] },
    { plik: 'waf', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Dlaczego WAF milczy?',
      alt: 'Reguły szukają tekstu, a protobuf wysyła numery i bajty.',
      rows: [{ name: 'JSON', desc: '"score": 92', tag: 'WAF widzi nazwę', tone: 'ok' }, { name: 'protobuf', desc: '18 5c', tag: 'WAF nie rozumie', tone: 'no' }, { name: 'usługa', desc: 'zna schemat i sens danych', tag: 'tu sprawdzaj', tone: 'ok' }],
      note: 'WAF to dodatkowa warstwa, a nie jedyna.' }] },
    { plik: 'cache', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Dlaczego baza dostała więcej pytań?',
      alt: 'CDN zapisuje odpowiedzi na GET, a na POST zwykle nie.',
      rows: [{ name: 'REST: GET /kursy', desc: 'kopia w CDN', tag: 'baza odpoczywa', tone: 'ok' }, { name: 'POST /graphql', desc: 'każde idzie do bazy', tag: 'duży ruch', tone: 'no' }, { name: 'GET z numerem', desc: 'persisted query, znów kopia', tag: 'baza odpoczywa', tone: 'ok' }],
      note: 'Tak zapisuj tylko dane publiczne.' }] },
    { plik: 'web', pytania: [37, 38, 39, 78], svg: ['przeplyw', {
      title: 'Przeglądarka i gRPC',
      alt: 'Potrzebny jest tłumacz, bo skrypt nie widzi trailerów.',
      steps: [{ code: 'skrypt', lines: ['gRPC-Web', 'przez fetch'], tone: 'net' }, { code: 'Envoy', lines: ['przenosi trailer', 'do treści'], tone: 'host' }, { code: 'usługa', lines: ['zwykłe', 'gRPC'], tone: 'ok' }, { code: 'bez proxy', lines: ['brak wyniku:', 'nie działa'], tone: 'no' }],
      note: 'Druga możliwość to zwykła brama REST.' }] },
    { plik: 'rozmiar', pytania: [40, 41, 42, 63], svg: ['warstwy', {
      title: 'Wiadomość 200 MB',
      alt: 'Serwer trzyma całą wiadomość w pamięci, więc potrzebny jest limit.',
      rows: [{ name: 'limit 4 MB', desc: 'domyślny w Javie', tag: 'odmowa: kod 8', tone: 'ok' }, { name: 'limit wyłączony', desc: '200 MB × liczba klientów', tag: 'brak pamięci', tone: 'no' }, { name: 'duże dane', desc: 'strumień po kawałku', tag: 'dobrze', tone: 'ok' }],
      note: 'Prefiks gRPC: 1 B flagi i 4 B długości.' }] },
    { plik: 'log', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Co zapisać z metadanych?',
      alt: 'Token w logu działa tak samo jak token u użytkownika.',
      rows: [{ name: 'authorization: eyJ…', desc: 'każdy czytający log go użyje', tag: 'wyciek', tone: 'no' }, { name: 'authorization: ***', desc: 'widać, że token był', tag: 'dobrze', tone: 'ok' }],
      note: 'Stare tokeny z logów trzeba unieważnić.' }] },
    { plik: 'kontrakt', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: '92 czy "92"?',
      alt: 'Test porównuje odpowiedź z opisem i zatrzymuje zmianę.',
      steps: [{ code: 'opis', lines: ['score:', 'liczba'], tone: 'ok' }, { code: 'nowy kod', lines: ['score:', '"92"'], tone: 'no' }, { code: 'CI', lines: ['porównuje', 'i zatrzymuje'], tone: 'host' }, { code: 'produkcja', lines: ['strona', 'działa dalej'], tone: 'ok' }],
      note: 'Zepsuj typ na próbę i sprawdź, czy test to wykryje.' }] },
    { plik: 'duplikat', pytania: [49, 50, 51], svg: ['przeplyw', {
      title: 'Skąd drugi raport?',
      alt: 'Klient nie wie, że pierwszy zapis się udał.',
      steps: [{ code: 'POST', lines: ['raport', 'powstał'], tone: 'ok' }, { code: 'timeout', lines: ['odpowiedź', 'zginęła'], tone: 'host' }, { code: 'drugi POST', lines: ['bez klucza:', 'drugi raport'], tone: 'no' }, { code: 'drugi POST', lines: ['ten sam klucz:', 'jeden raport'], tone: 'ok' }],
      note: 'Policz wpisy w bazie, a nie kody odpowiedzi.' }] },
    { plik: 'errors', pytania: [55, 56, 57, 75], svg: ['warstwy', {
      title: '200 i puste pole',
      alt: 'GraphQL oddaje resztę danych, a błąd wpisuje obok.',
      rows: [{ name: 'status', desc: '200', tag: 'wygląda dobrze', tone: 'host' }, { name: 'data', desc: 'imię: Ala, postęp: null', tag: 'część jest', tone: 'ok' }, { name: 'errors', desc: 'path: postęp', tag: 'tu jest błąd', tone: 'no' }],
      note: 'null bez komunikatu wygląda jak brak wyników.' }] },
    { plik: 'bajty', pytania: [61, 62], svg: ['skala', {
      title: 'Z czego składa się 08 96 01?',
      alt: 'Najpierw klucz pola, a potem liczba po 7 bitów od najmłodszych.',
      parts: [{ label: '08', sub: 'pole 1, typ 0', tone: 'net' }, { label: '96', sub: '22 i „dalej”', tone: 'host' }, { label: '01', sub: '1 × 128', tone: 'ok' }],
      marks: [],
      note: '22 + 128 = 150' }] },
    { plik: 'rodzaje', pytania: [71], svg: ['warstwy', {
      title: 'Cztery rodzaje wywołań',
      alt: 'Każda strona mówi raz albo wiele razy.',
      rows: [{ name: 'unary', desc: 'pytanie → odpowiedź', tag: '1 i 1', tone: 'net' }, { name: 'server streaming', desc: 'pytanie → wiele odpowiedzi', tag: '1 i wiele', tone: 'net' }, { name: 'client streaming', desc: 'wiele danych → podsumowanie', tag: 'wiele i 1', tone: 'net' }, { name: 'bidirectional', desc: 'rozmowa', tag: 'wiele i wiele', tone: 'net' }],
      note: '2 × 2 = 4' }] },
    { plik: 'wiad1', pytania: [81, 82], svg: ['warstwy', {
      title: 'Wiadomość 1: skąd 3 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = 150', desc: 'klucz + liczba', tag: '3 B', tone: 'net' }],
      note: 'Razem 3 B. Z ramką gRPC: 8 B.' }] },
    { plik: 'wiad2', pytania: [80, 83, 84], svg: ['warstwy', {
      title: 'Wiadomość 2: skąd 13 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = 7', desc: 'klucz + liczba', tag: '2 B', tone: 'net' }, { name: 'tenant = t1', desc: 'klucz + długość + tekst', tag: '4 B', tone: 'net' }, { name: 'score = 92', desc: 'klucz + liczba', tag: '2 B', tone: 'net' }, { name: 'lessons = 3 szt.', desc: 'klucz + długość + liczby', tag: '5 B', tone: 'net' }],
      note: '2 + 4 + 2 + 5 = 13 B Z ramką gRPC: 18 B.' }] },
    { plik: 'wiad3', pytania: [85, 86], svg: ['warstwy', {
      title: 'Wiadomość 3: skąd 15 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = 300', desc: 'klucz + liczba', tag: '3 B', tone: 'net' }, { name: 'tenant = atlas', desc: 'klucz + długość + tekst', tag: '7 B', tone: 'net' }, { name: 'score = 1000', desc: 'klucz + liczba', tag: '3 B', tone: 'net' }, { name: 'draft = true', desc: 'klucz + 01', tag: '2 B', tone: 'net' }],
      note: '3 + 7 + 3 + 2 = 15 B Z ramką gRPC: 20 B.' }] },
    { plik: 'wiad4', pytania: [79, 87, 88], svg: ['warstwy', {
      title: 'Wiadomość 4: skąd 18 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = 1', desc: 'klucz + liczba', tag: '2 B', tone: 'net' }, { name: 'tenant = łódź', desc: 'klucz + długość + tekst', tag: '9 B', tone: 'net' }, { name: 'score = 5', desc: 'klucz + liczba', tag: '2 B', tone: 'net' }, { name: 'lessons = 2 szt.', desc: 'klucz + długość + liczby', tag: '5 B', tone: 'net' }],
      note: '2 + 9 + 2 + 5 = 18 B Z ramką gRPC: 23 B.' }] },
    { plik: 'wiad5', pytania: [89, 90], svg: ['warstwy', {
      title: 'Wiadomość 5: skąd 0 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'wszystkie pola', desc: 'wartości domyślne są pomijane', tag: '0 B', tone: 'brak' }],
      note: 'Razem 0 B. Z ramką gRPC: 5 B.' }] },
    { plik: 'wiad6', pytania: [91, 92], svg: ['warstwy', {
      title: 'Wiadomość 6: skąd 19 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = 42', desc: 'klucz + liczba', tag: '2 B', tone: 'net' }, { name: 'tenant = acme', desc: 'klucz + długość + tekst', tag: '6 B', tone: 'net' }, { name: 'score = −1', desc: 'klucz + liczba', tag: '11 B', tone: 'no' }],
      note: '2 + 6 + 11 = 19 B Z ramką gRPC: 24 B.' }] },
    { plik: 'wiad7', pytania: [93, 94], svg: ['warstwy', {
      title: 'Wiadomość 7: skąd 15 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = 16384', desc: 'klucz + liczba', tag: '4 B', tone: 'net' }, { name: 'tenant = t1', desc: 'klucz + długość + tekst', tag: '4 B', tone: 'net' }, { name: 'draft = true', desc: 'klucz + 01', tag: '2 B', tone: 'net' }, { name: 'lessons = 1 szt.', desc: 'klucz + długość + liczby', tag: '5 B', tone: 'net' }],
      note: '4 + 4 + 2 + 5 = 15 B Z ramką gRPC: 20 B.' }] },
    { plik: 'wiad8', pytania: [95, 96], svg: ['warstwy', {
      title: 'Wiadomość 8: skąd 20 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = 2', desc: 'klucz + liczba', tag: '2 B', tone: 'net' }, { name: 'tenant = x', desc: 'klucz + długość + tekst', tag: '3 B', tone: 'net' }, { name: 'score = 150', desc: 'klucz + liczba', tag: '3 B', tone: 'net' }, { name: 'lessons = 10 szt.', desc: 'klucz + długość + liczby', tag: '12 B', tone: 'net' }],
      note: '2 + 3 + 3 + 12 = 20 B Z ramką gRPC: 25 B.' }] },
    { plik: 'wiad9', pytania: [97, 98], svg: ['warstwy', {
      title: 'Wiadomość 9: skąd 15 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = −5', desc: 'klucz + liczba', tag: '11 B', tone: 'no' }, { name: 'tenant = t9', desc: 'klucz + długość + tekst', tag: '4 B', tone: 'net' }],
      note: '11 + 4 = 15 B Z ramką gRPC: 20 B.' }] },
    { plik: 'wiad10', pytania: [99, 100], svg: ['warstwy', {
      title: 'Wiadomość 10: skąd 35 B?',
      alt: 'Suma bajtów pól, które naprawdę są wysyłane.',
      rows: [{ name: 'id = 99', desc: 'klucz + liczba', tag: '2 B', tone: 'net' }, { name: 'tenant (20 znaków)', desc: 'klucz + długość + tekst', tag: '22 B', tone: 'net' }, { name: 'score = 2000000000', desc: 'klucz + liczba', tag: '6 B', tone: 'net' }, { name: 'draft = true', desc: 'klucz + 01', tag: '2 B', tone: 'net' }, { name: 'lessons = 1 szt.', desc: 'klucz + długość + liczby', tag: '3 B', tone: 'net' }],
      note: '2 + 22 + 6 + 2 + 3 = 35 B Z ramką gRPC: 40 B.' }] },
  ],
  '14': [
    { plik: 'dns', pytania: [1, 2, 3], svg: ['warstwy', {
      title: 'DNS płaci tylko pierwszy',
      alt: 'Adres po pierwszym pytaniu jest już zapamiętany.',
      rows: [{ name: 'pierwsze żądanie', desc: 'DNS 180 ms i nowe połączenie', tag: '413 ms', tone: 'host' }, { name: 'kolejne żądania', desc: 'adres i połączenie gotowe', tag: 'bez DNS', tone: 'ok' }],
      note: 'Poprawę mierz na pierwszym żądaniu.' }] },
    { plik: 'partner', pytania: [4, 5, 6, 67, 78], svg: ['warstwy', {
      title: 'Cudzy DNS zatrzymuje Twoją stronę',
      alt: 'Zwykły skrypt w nagłówku wstrzymuje rysowanie strony.',
      rows: [{ name: 'zwykły script', desc: 'strona czeka 2174 ms', tag: 'pusty ekran', tone: 'no' }, { name: 'async', desc: 'strona rysuje się od razu', tag: 'nikt nie czeka', tone: 'ok' }, { name: 'Initiator', desc: 'kto dołączył ten skrypt', tag: 'tu szukaj', tone: 'net' }],
      note: 'Serwer partnera odpowiedział w 30 ms, a DNS trwał 2100.' }] },
    { plik: 'gdzie', pytania: [7, 8, 9, 52, 53, 54, 63], svg: ['warstwy', {
      title: 'Gdzie ginie 900 ms?',
      alt: 'Porównaj czas u użytkownika z czasem w logu aplikacji.',
      rows: [{ name: 'użytkownik', desc: 'TTFB', tag: '900 ms', tone: 'no' }, { name: 'aplikacja', desc: 'czas w logu', tag: '60 ms', tone: 'ok' }, { name: 'po drodze', desc: 'sieć, proxy, kolejka', tag: '840 ms', tone: 'host' }],
      note: 'Gdyby log też pokazał 900 ms, szukaj w aplikacji.' }] },
    { plik: 'kolejka', pytania: [13, 14, 15, 68], svg: ['warstwy', {
      title: 'Dlaczego obrazek czeka?',
      alt: 'W HTTP/1.1 przeglądarka otwiera zwykle 6 połączeń do hosta.',
      rows: [{ name: 'żądania 1–6', desc: 'zajmują wszystkie połączenia', tag: 'trwają', tone: 'net' }, { name: 'hero.webp', desc: 'stoi w przeglądarce', tag: '650 ms', tone: 'no' }, { name: 'serwer', desc: 'odpowiada od razu po żądaniu', tag: '30 ms', tone: 'ok' }],
      note: 'HTTP/2 wysyła wszystko jednym połączeniem.' }] },
    { plik: 'ssl', pytania: [16, 17, 18, 19, 20, 21, 62], svg: ['warstwy', {
      title: 'ssl jest już w connect',
      alt: 'Dodanie ssl drugi raz zawyża wynik.',
      rows: [{ name: 'TCP', desc: '380 − 330', tag: '50 ms', tone: 'net' }, { name: 'ssl', desc: 'część connect', tag: '330 ms', tone: 'host' }, { name: 'connect', desc: 'TCP + ssl', tag: '380 ms', tone: 'ok' }, { name: 'connect + ssl', desc: '330 policzone dwa razy', tag: '710 ms: źle', tone: 'no' }],
      note: 'Do sumy bierz tylko connect.' }] },
    { plik: 'minus', pytania: [22, 23, 24, 61], svg: ['warstwy', {
      title: 'Co zrobić z −1?',
      alt: '−1 znaczy „tego etapu nie było”.',
      rows: [{ name: 'dns, connect, ssl', desc: 'gotowe połączenie', tag: '−1, −1, −1', tone: 'brak' }, { name: 'zwykła suma', desc: 'odejmuje 3 ms', tag: '939 ms: źle', tone: 'no' }, { name: 'max(0, x)', desc: 'brak etapu to zero', tag: '942 ms', tone: 'ok' }],
      note: 'Wpisu nie usuwaj, bo żądanie było prawdziwe.' }] },
    { plik: 'sekrety', pytania: [25, 26, 27, 28, 29, 30, 31, 32, 33, 69, 70], svg: ['warstwy', {
      title: 'Gdzie w HAR jest sekret?',
      alt: 'Trzeba wyczyścić wszystkie miejsca, a nie same nagłówki.',
      rows: [{ name: 'headers', desc: 'Cookie, Set-Cookie, Authorization', tag: 'sesja', tone: 'no' }, { name: 'url', desc: '?token=abc123', tag: 'token', tone: 'no' }, { name: 'queryString', desc: 'ten sam token drugi raz', tag: 'token', tone: 'no' }, { name: 'postData', desc: 'password=…', tag: 'hasło', tone: 'no' }],
      note: 'Plik już wysłany? Odwołaj sesję i zmień hasło.' }] },
    { plik: 'curl', pytania: [34, 35, 36, 71, 80], svg: ['warstwy', {
      title: 'Co wkleiłeś na czat?',
      alt: 'Copy as cURL kopiuje całe żądanie razem z Twoją sesją.',
      rows: [{ name: 'curl https://atlas…', desc: 'adres', tag: 'można', tone: 'ok' }, { name: '-b SESSION=…', desc: 'przepustka do Twojego konta', tag: 'usuń', tone: 'no' }, { name: '-H Authorization', desc: 'token', tag: 'usuń', tone: 'no' }, { name: '--data …', desc: 'czasem hasło', tag: 'sprawdź', tone: 'host' }],
      note: 'Ujawnioną sesję trzeba odwołać.' }] },
    { plik: 'kanarek', pytania: [37, 38, 39, 66], svg: ['warstwy', {
      title: 'Jak zapytać tylko kanarka?',
      alt: 'Nazwa musi zostać prawdziwa, a zmienia się tylko adres.',
      rows: [{ name: 'https://192.0.2.10', desc: 'certyfikat nie pasuje do adresu', tag: 'błąd', tone: 'no' }, { name: 'zmiana DNS', desc: 'dotyka wszystkich', tag: 'ryzyko', tone: 'host' }, { name: '--resolve', desc: 'inny adres, ta sama nazwa', tag: 'dobrze', tone: 'ok' }],
      note: 'Host i SNI zostają takie jak na produkcji.' }] },
    { plik: 'repo', pytania: [40, 41, 42, 43, 44, 45, 72], svg: ['przeplyw', {
      title: 'Token trafił do repozytorium',
      alt: 'Usunięcie pliku nie usuwa go ze starych commitów.',
      steps: [{ code: 'commit 1', lines: ['environment.json', 'z tokenem'], tone: 'no' }, { code: 'commit 2', lines: ['plik', 'usunięty'], tone: 'host' }, { code: 'historia', lines: ['commit 1', 'nadal go ma'], tone: 'no' }, { code: 'naprawa', lines: ['unieważnij', 'token'], tone: 'ok' }],
      note: 'Tak samo z publiczną przestrzenią: wymień klucze.' }] },
    { plik: 'mitm', pytania: [46, 47, 48, 49, 50, 51, 74], svg: ['przeplyw', {
      title: 'Jak proxy czyta HTTPS?',
      alt: 'Szyfr nie jest złamany: są dwa osobne połączenia.',
      steps: [{ code: 'klient', lines: ['ufa CA', 'mitmproxy'], tone: 'host' }, { code: 'mitmproxy', lines: ['widzi', 'zwykły tekst'], tone: 'no' }, { code: 'serwer', lines: ['drugie połączenie', 'TLS'], tone: 'net' }, { code: 'pinning', lines: ['aplikacja odmawia', 'obcemu CA'], tone: 'ok' }],
      note: 'Po testach usuń CA z systemu, przeglądarki i JDK.' }] },
    { plik: 'pomiar', pytania: [55, 56, 57, 79], svg: ['warstwy', {
      title: 'Szybko, ale tylko u autora',
      alt: 'Pliki z pamięci przeglądarki nie idą przez sieć.',
      rows: [{ name: 'autor', desc: '(disk cache)', tag: '0 B z sieci', tone: 'host' }, { name: 'nowy gość', desc: 'pobiera wszystko', tag: 'tak mierz', tone: 'ok' }, { name: 'Disable cache', desc: 'działa przy otwartych DevTools', tag: 'jak nowy gość', tone: 'net' }],
      note: 'Porównuj pierwszą wizytę z pierwszą.' }] },
    { plik: 'logi', pytania: [58, 59, 60, 76], svg: ['warstwy', {
      title: 'Dokąd trafił token z logu?',
      alt: 'Wyłączenie zapisu nie usuwa istniejących kopii.',
      rows: [{ name: 'log aplikacji', desc: 'Authorization: Bearer …', tag: 'kopia 1', tone: 'no' }, { name: 'system logów', desc: 'to samo, widzi więcej osób', tag: 'kopia 2', tone: 'no' }, { name: 'naprawa', desc: 'wyłącz zapis, unieważnij tokeny', tag: 'oba kroki', tone: 'ok' }],
      note: 'Logi nagłówków włączaj tylko w testach.' }] },
    { plik: 'curlw', pytania: [64, 65], svg: ['skala', {
      title: 'Liczniki curla biegną od startu',
      alt: 'Czas etapu to różnica dwóch sąsiednich liczników.',
      parts: [{ label: 'DNS', sub: '0–180 ms', tone: 'net' }, { label: 'TCP', sub: '180–215', tone: 'host' }, { label: 'TLS', sub: '215–275', tone: 'no' }, { label: 'czekanie', sub: '275–396', tone: 'ok' }, { label: 'treść', sub: '396–411', tone: 'net' }],
      marks: [],
      note: 'TLS = time_appconnect − time_connect = 275 − 215 = 60 ms' }] },
    { plik: 'wpis1', pytania: [77, 81, 82], svg: ['warstwy', {
      title: 'Wpis 1, dokument: 413 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'kolejka (blocked)', desc: 'czeka na połączenie', tag: '2 ms', tone: 'net' }, { name: 'DNS', desc: 'najdłuższy etap', tag: '180 ms', tone: 'no' }, { name: 'TCP connect', desc: 'część connect', tag: '35 ms', tone: 'net' }, { name: 'TLS', desc: 'część connect', tag: '60 ms', tone: 'net' }, { name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'czeka na serwer', tag: '120 ms', tone: 'net' }, { name: 'transfer (receive)', desc: 'pobiera dane', tag: '15 ms', tone: 'net' }],
      note: '2 + 180 + 35 + 60 + 1 + 120 + 15 = 413 ms' }] },
    { plik: 'wpis2', pytania: [83, 84], svg: ['warstwy', {
      title: 'Wpis 2, app.js: 942 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'kolejka (blocked)', desc: 'czeka na połączenie', tag: '1 ms', tone: 'net' }, { name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'czeka na serwer', tag: '40 ms', tone: 'net' }, { name: 'transfer (receive)', desc: 'najdłuższy etap', tag: '900 ms', tone: 'no' }],
      note: '1 + 1 + 40 + 900 = 942 ms' }] },
    { plik: 'wpis3', pytania: [85, 86], svg: ['warstwy', {
      title: 'Wpis 3, /api/me: 1459 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'kolejka (blocked)', desc: 'czeka na połączenie', tag: '3 ms', tone: 'net' }, { name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'najdłuższy etap', tag: '1450 ms', tone: 'no' }, { name: 'transfer (receive)', desc: 'pobiera dane', tag: '5 ms', tone: 'net' }],
      note: '3 + 1 + 1450 + 5 = 1459 ms' }] },
    { plik: 'wpis4', pytania: [87, 88], svg: ['warstwy', {
      title: 'Wpis 4, font z CDN: 448 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'DNS', desc: 'szuka adresu', tag: '12 ms', tone: 'net' }, { name: 'TCP connect', desc: 'część connect', tag: '50 ms', tone: 'net' }, { name: 'TLS', desc: 'najdłuższy etap', tag: '330 ms', tone: 'no' }, { name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'czeka na serwer', tag: '25 ms', tone: 'net' }, { name: 'transfer (receive)', desc: 'pobiera dane', tag: '30 ms', tone: 'net' }],
      note: '12 + 50 + 330 + 1 + 25 + 30 = 448 ms' }] },
    { plik: 'wpis5', pytania: [89, 90], svg: ['warstwy', {
      title: 'Wpis 5, /api/reports: 98 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'najdłuższy etap', tag: '85 ms', tone: 'no' }, { name: 'transfer (receive)', desc: 'pobiera dane', tag: '12 ms', tone: 'net' }],
      note: '1 + 85 + 12 = 98 ms' }] },
    { plik: 'wpis6', pytania: [91, 92], svg: ['warstwy', {
      title: 'Wpis 6, hero.webp: 721 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'kolejka (blocked)', desc: 'najdłuższy etap', tag: '650 ms', tone: 'no' }, { name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'czeka na serwer', tag: '30 ms', tone: 'net' }, { name: 'transfer (receive)', desc: 'pobiera dane', tag: '40 ms', tone: 'net' }],
      note: '650 + 1 + 30 + 40 = 721 ms' }] },
    { plik: 'wpis7', pytania: [93, 94], svg: ['warstwy', {
      title: 'Wpis 7, skrypt partnera: 2174 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'kolejka (blocked)', desc: 'czeka na połączenie', tag: '1 ms', tone: 'net' }, { name: 'DNS', desc: 'najdłuższy etap', tag: '2100 ms', tone: 'no' }, { name: 'TCP connect', desc: 'część connect', tag: '15 ms', tone: 'net' }, { name: 'TLS', desc: 'część connect', tag: '25 ms', tone: 'net' }, { name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'czeka na serwer', tag: '30 ms', tone: 'net' }, { name: 'transfer (receive)', desc: 'pobiera dane', tag: '2 ms', tone: 'net' }],
      note: '1 + 2100 + 15 + 25 + 1 + 30 + 2 = 2174 ms' }] },
    { plik: 'wpis8', pytania: [10, 11, 12, 95, 96], svg: ['warstwy', {
      title: 'Wpis 8, /api/progress: 1813 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'kolejka (blocked)', desc: 'czeka na połączenie', tag: '2 ms', tone: 'net' }, { name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'czeka na serwer', tag: '210 ms', tone: 'net' }, { name: 'transfer (receive)', desc: 'najdłuższy etap', tag: '1600 ms', tone: 'no' }],
      note: '2 + 1 + 210 + 1600 = 1813 ms' }] },
    { plik: 'wpis9', pytania: [97, 98], svg: ['warstwy', {
      title: 'Wpis 9, /login: 106 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'kolejka (blocked)', desc: 'czeka na połączenie', tag: '1 ms', tone: 'net' }, { name: 'wysyłanie', desc: 'wysyła pytanie', tag: '2 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'najdłuższy etap', tag: '95 ms', tone: 'no' }, { name: 'transfer (receive)', desc: 'pobiera dane', tag: '8 ms', tone: 'net' }],
      note: '1 + 2 + 95 + 8 = 106 ms' }] },
    { plik: 'wpis10', pytania: [99, 100], svg: ['warstwy', {
      title: 'Wpis 10, /api/search: 38 ms',
      alt: 'Etapy, które naprawdę się odbyły.',
      rows: [{ name: 'wysyłanie', desc: 'wysyła pytanie', tag: '1 ms', tone: 'net' }, { name: 'TTFB (wait)', desc: 'najdłuższy etap', tag: '33 ms', tone: 'no' }, { name: 'transfer (receive)', desc: 'pobiera dane', tag: '4 ms', tone: 'net' }],
      note: '1 + 33 + 4 = 38 ms' }] },
  ],
  '15': [
    { plik: 'cache', pytania: [1, 2, 3, 49, 50, 51, 61, 62, 78, 81, 82, 83, 84], svg: ['przeplyw', {
      title: 'Skąd Bartek ma dane Ali?',
      alt: 'public pozwala proxy zapisać odpowiedź dla wszystkich.',
      steps: [{ code: 'Ala', lines: ['/api/me', '{user: ala}'], tone: 'net' }, { code: 'proxy', lines: ['public:', 'zapisuje'], tone: 'host' }, { code: 'Bartek', lines: ['ten sam adres', '/api/me'], tone: 'net' }, { code: 'proxy', lines: ['oddaje kopię', '{user: ala}'], tone: 'no' }],
      note: 'Naprawa: private, no-store. Kopię zdradza nagłówek Age.' }] },
    { plik: 'sciezka', pytania: [4, 5, 6, 63, 72, 85, 86, 87, 88], svg: ['przeplyw', {
      title: 'Zalogowany, a jednak 401',
      alt: 'Ciasteczko idzie tylko pod swój Path.',
      steps: [{ code: 'POST /login', lines: ['Set-Cookie:', 'Path=/login'], tone: 'host' }, { code: 'przeglądarka', lines: ['/api/me nie leży', 'pod /login'], tone: 'net' }, { code: '/api/me', lines: ['bez ciasteczka:', '401'], tone: 'no' }, { code: 'Path=/', lines: ['z ciasteczkiem:', '200'], tone: 'ok' }],
      note: 'Hasło było dobre, zawiódł adres ciasteczka.' }] },
    { plik: 'schemat', pytania: [7, 8, 9, 65, 66, 74, 91, 92], svg: ['przeplyw', {
      title: 'Skąd http w adresie?',
      alt: 'TLS kończy się na proxy, więc aplikacja widzi samo http.',
      steps: [{ code: 'klient', lines: ['https://', 'atlas.example'], tone: 'ok' }, { code: 'proxy TLS', lines: ['dalej idzie', 'http'], tone: 'host' }, { code: 'aplikacja', lines: ['Location:', 'http://…/panel'], tone: 'no' }, { code: 'naprawa', lines: ['Location:', '/panel'], tone: 'ok' }],
      note: 'Względny adres zachowa https.' }] },
    { plik: 'odswiez', pytania: [10, 11, 12, 64, 89, 90], svg: ['warstwy', {
      title: 'Co powtórzy odświeżenie?',
      alt: 'Odświeżenie powtarza ostatnie żądanie.',
      rows: [{ name: 'POST → 200 z HTML', desc: 'ostatni był POST', tag: 'wyśle ponownie', tone: 'no' }, { name: 'POST → 302 → GET', desc: 'przeglądarka zwykle zmienia na GET', tag: 'działa', tone: 'host' }, { name: 'POST → 303 → GET', desc: 'standard nakazuje GET', tag: 'pewne', tone: 'ok' }, { name: 'POST → 307 → POST', desc: 'hasło idzie pod nowy adres', tag: 'źle', tone: 'no' }],
      note: 'Po formularzu użyj 303.' }] },
    { plik: 'origin', pytania: [13, 14, 15, 67, 93, 94], svg: ['przeplyw', {
      title: 'Serwer zgadza się na każdego',
      alt: 'Odbijanie Origin podpisuje zgodę każdej stronie.',
      steps: [{ code: 'evil.example', lines: ['fetch', 'z ciasteczkiem'], tone: 'no' }, { code: 'z błędem', lines: ['zgoda:', 'evil.example'], tone: 'no' }, { code: 'evil.example', lines: ['czyta', 'dane ofiary'], tone: 'no' }, { code: 'po naprawie', lines: ['brak zgody:', 'nic nie czyta'], tone: 'ok' }],
      note: 'Testuj zawsze z obcym adresem.' }] },
    { plik: 'vary', pytania: [16, 17, 18, 68, 95, 96], svg: ['warstwy', {
      title: 'Cudza zgoda z CDN',
      alt: 'Odpowiedź zależy od Origin i cache musi o tym wiedzieć.',
      rows: [{ name: 'bez Vary', desc: 'jedna kopia dla wszystkich', tag: 'zgoda dla app', tone: 'no' }, { name: 'Vary: Origin, app', desc: 'osobna kopia', tag: 'zgoda dla app', tone: 'ok' }, { name: 'Vary: Origin, admin', desc: 'osobna kopia', tag: 'zgoda dla admin', tone: 'ok' }],
      note: 'Błąd bywa losowy: zależy, kto zapytał pierwszy.' }] },
    { plik: 'cisza', pytania: [19, 20, 21, 40, 41, 42, 71, 97, 98], svg: ['warstwy', {
      title: 'Co wysłać, gdy nic się nie dzieje?',
      alt: 'Proxy mierzy ciszę, a skrypt widzi tylko zdarzenia.',
      rows: [{ name: 'nic', desc: 'proxy zamyka po 60 s', tag: 'zerwanie', tone: 'no' }, { name: 'data:', desc: 'połączenie trwa', tag: 'puste okienko', tone: 'host' }, { name: ': keepalive', desc: 'połączenie trwa, skrypt nic nie widzi', tag: 'dobrze', tone: 'ok' }],
      note: 'Pierwszy sygnał od razu, następne co 15–30 s.' }] },
    { plik: 'close', pytania: [22, 23, 24, 69, 70, 73, 79, 99, 100], svg: ['warstwy', {
      title: '5 żądań, ile powitań?',
      alt: 'Connection: close kończy połączenie po każdej odpowiedzi.',
      rows: [{ name: 'z close', desc: '5 × TCP i 5 × TLS', tag: '5 SYN', tone: 'no' }, { name: 'bez close', desc: '1 × TCP i 1 × TLS', tag: '1 SYN', tone: 'ok' }],
      note: 'Policz SYN i porównaj z liczbą żądań.' }] },
    { plik: 'odcinki', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Które połączenie się zrywa?',
      alt: 'Proxy ma dwa osobne połączenia.',
      rows: [{ name: 'klient ↔ proxy', desc: 'trwa i służy wielu żądaniom', tag: 'dobrze', tone: 'ok' }, { name: 'proxy ↔ aplikacja', desc: 'nowe dla każdego żądania', tag: 'tu jest błąd', tone: 'no' }],
      note: 'W nginx sprawdź keepalive w bloku upstream.' }] },
    { plik: 'droga', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Dlaczego lokalnie działa?',
      alt: 'Błąd widać dopiero wtedy, gdy ktoś po drodze go wykorzysta.',
      rows: [{ name: 'public', desc: 'cache oddaje cudze dane', tag: 'po drodze: cache', tone: 'no' }, { name: 'Location z http', desc: 'TLS kończy się wcześniej', tag: 'proxy TLS', tone: 'no' }, { name: 'cichy strumień', desc: 'mija limit ciszy', tag: 'limit proxy', tone: 'no' }, { name: 'lokalnie', desc: 'nie ma nikogo po drodze', tag: 'działa', tone: 'ok' }],
      note: 'Testuj tą samą drogą co użytkownik.' }] },
    { plik: 'samesite', pytania: [28, 29, 30, 31, 32, 33], svg: ['warstwy', {
      title: 'Kiedy ciasteczko pójdzie?',
      alt: 'SameSite patrzy, skąd przychodzisz.',
      rows: [{ name: 'Strict, link z poczty', desc: 'wejście z innej strony', tag: 'nie wysłane', tone: 'no' }, { name: 'Strict, klik wewnątrz', desc: 'ta sama strona', tag: 'wysłane', tone: 'ok' }, { name: 'Lax, link z poczty', desc: 'zwykłe kliknięcie', tag: 'wysłane', tone: 'ok' }, { name: 'Lax, obcy POST', desc: 'próba CSRF', tag: 'nie wysłane', tone: 'ok' }],
      note: 'Powód blokady pokazuje DevTools przy Set-Cookie.' }] },
    { plik: 'forward', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Komu wierzyć w X-Forwarded-Host?',
      alt: 'Każdy klient może wpisać dowolną wartość.',
      steps: [{ code: 'napastnik', lines: ['X-Forwarded-Host:', 'evil.example'], tone: 'no' }, { code: 'aplikacja', lines: ['wierzy', 'każdemu'], tone: 'host' }, { code: 'link w poczcie', lines: ['https://', 'evil.example/…'], tone: 'no' }, { code: 'proxy', lines: ['nadpisuje', 'cudzą wartość'], tone: 'ok' }],
      note: 'Aplikacja ma ufać tylko adresom swojego proxy.' }] },
    { plik: 'wstecz', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Wylogowany, a dane widać',
      alt: 'Wstecz pokazuje kopię bez pytania serwera.',
      steps: [{ code: 'strona', lines: ['z danymi', 'zapisana'], tone: 'host' }, { code: 'wyloguj', lines: ['sesja', 'zakończona'], tone: 'ok' }, { code: 'Wstecz', lines: ['kopia', 'z przeglądarki'], tone: 'no' }, { code: 'no-store', lines: ['brak kopii:', 'ekran logowania'], tone: 'ok' }],
      note: 'private nie wystarcza: pozwala na kopię w przeglądarce.' }] },
    { plik: 'metoda', pytania: [46, 47, 48, 52, 53, 54, 75], svg: ['przeplyw', {
      title: 'Od objawu do testu',
      alt: 'Ten sam dowód sprawdza błąd, naprawę i przyszłość.',
      steps: [{ code: 'sonda', lines: ['przed zmianą:', '5 połączeń'], tone: 'no' }, { code: 'poprawka', lines: ['usuń', 'jedną przyczynę'], tone: 'host' }, { code: 'ta sama sonda', lines: ['po zmianie:', '1 połączenie'], tone: 'ok' }, { code: 'test w CI', lines: ['pilnuje', 'tego wyniku'], tone: 'net' }],
      note: 'Bez testu błąd może wrócić po pół roku.' }] },
    { plik: 'kolejnosc', pytania: [58, 59, 60, 76], svg: ['warstwy', {
      title: 'Co naprawić najpierw?',
      alt: 'Zapytaj, czy szkodę da się cofnąć.',
      rows: [{ name: 'cudze dane z cache', desc: 'wycieku nie da się cofnąć', tag: '1: teraz', tone: 'no' }, { name: 'CORS dla każdego', desc: 'wycieku nie da się cofnąć', tag: '1: teraz', tone: 'no' }, { name: 'powrót do logowania', desc: 'nikt nie pracuje', tag: '2: potem', tone: 'host' }, { name: 'SSE, połączenia', desc: 'przeszkadza, ale nie szkodzi', tag: '3: na końcu', tone: 'ok' }],
      note: 'Wyciek zatrzymaj nawet prostym obejściem.' }] },
    { plik: 'zgloszenie', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Ciasteczko w zgłoszeniu',
      alt: 'Usunięcie tekstu nie unieważnia skopiowanej sesji.',
      rows: [{ name: '1', desc: 'odwołaj sesję na serwerze', tag: 'najpierw', tone: 'ok' }, { name: '2', desc: 'usuń z opisu, załączników i historii', tag: 'potem', tone: 'net' }, { name: '3', desc: 'używaj konta testowego', tag: 'na przyszłość', tone: 'net' }],
      note: 'Skopiowane ciasteczko działa bez hasła i MFA.' }] },
    { plik: 'slady', pytania: [80], svg: ['warstwy', {
      title: 'Dlaczego 10 sond na 6 błędów?',
      alt: 'Niektóre błędy zostawiają dwa ślady.',
      rows: [{ name: 'cache', desc: 'Cache-Control, dane Bartka', tag: '2', tone: 'net' }, { name: 'ciasteczko', desc: 'Path, status /api/me', tag: '2', tone: 'net' }, { name: 'przekierowanie', desc: 'status, Location', tag: '2', tone: 'net' }, { name: 'CORS', desc: 'Allow-Origin, Vary', tag: '2', tone: 'net' }, { name: 'SSE i połączenia', desc: 'po jednym śladzie', tag: '2', tone: 'net' }],
      note: '2 + 2 + 2 + 2 + 2 = 10' }] },
  ],
};
