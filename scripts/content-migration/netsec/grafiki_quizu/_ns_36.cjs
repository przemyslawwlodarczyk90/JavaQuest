module.exports = {
  '01': [
    { plik: 'siedem', pytania: [1, 2, 3, 66, 80], svg: ['warstwy', {
      title: 'Skąd się wzięło 7 dni?',
      alt: 'Pytanie: ile dni mam na oddanie kursu?',
      rows: [{ name: 'bez dokumentu', desc: 'model zgaduje', tag: '7 dni', tone: 'no' }, { name: 'z dokumentem D1', desc: 'model czyta regulamin', tag: '21 dni', tone: 'ok' }, { name: 'brak dokumentu', desc: 'aplikacja mówi wprost', tag: 'nie wiem', tone: 'net' }],
      note: 'Zdanie bez źródła to tylko domysł.' }] },
    { plik: 'prog', pytania: [4, 5, 6, 68, 91, 92], svg: ['warstwy', {
      title: 'Najbliższy nie znaczy bliski',
      alt: 'Wyniki podobieństwa z zadania.',
      rows: [{ name: 'dobre pytania', desc: 'od 0,45 do 0,62', tag: 'przechodzą', tone: 'ok' }, { name: 'próg', desc: 'ustalony na przykładach', tag: '0,44', tone: 'net' }, { name: 'bez odpowiedzi', desc: 'od 0,31 do 0,42', tag: 'odpadają', tone: 'no' }],
      note: 'Nowy model osadzeń to nowy próg.' }] },
    { plik: 'nie', pytania: [7, 8, 9, 67], svg: ['warstwy', {
      title: 'Jedno małe NIE',
      alt: 'Porównanie ze zdaniem: wolno udostępnić ten plik.',
      rows: [{ name: 'nie wolno udostępnić', desc: 'przeciwny sens, ten sam temat', tag: '0,82', tone: 'no' }, { name: 'przerwa techniczna', desc: 'inny temat', tag: '0,324', tone: 'net' }],
      note: 'O prawach decyduje kod, nie podobieństwo.' }] },
    { plik: 'dlugosc', pytania: [10, 11, 12, 70], svg: ['przeplyw', {
      title: 'Zdanie urwane w pół sł',
      alt: 'Limit 20 tokenów.',
      steps: [{ code: 'model', lines: ['pisze', 'odpowiedź'], tone: 'net' }, { code: '20 tokenów', lines: ['koniec', 'limitu'], tone: 'host' }, { code: 'length', lines: ['powód', 'zakończenia'], tone: 'no' }, { code: 'kod', lines: ['nie pokazuje', 'jako pełnej'], tone: 'ok' }],
      note: 'Pełna odpowiedź ma zwykle powód stop.' }] },
    { plik: 'tokeny', pytania: [13, 14, 15, 62, 76, 84], svg: ['warstwy', {
      title: 'Ile to kawałków?',
      alt: 'Tokenizer z labu.',
      rows: [{ name: 'zdanie po polsku', desc: 'Użytkownik zmienił hasło.', tag: '10 tokenów', tone: 'host' }, { name: 'to samo po angielsku', desc: 'więcej całych słów', tag: '6 tokenów', tone: 'ok' }, { name: '203.0.113.50', desc: 'każdy znak osobno', tag: '12 tokenów', tone: 'no' }],
      note: 'Płacisz za tokeny, nie za słowa.' }] },
    { plik: 'temperatura', pytania: [16, 17, 18, 19, 20, 21, 65], svg: ['warstwy', {
      title: 'Temperatura nie zna prawdy',
      alt: 'Pięć prób tej samej prośby.',
      rows: [{ name: 'temperatura 0', desc: 'pięć razy to samo', tag: 'powtarzalne', tone: 'net' }, { name: 'temperatura 1,5', desc: 'pięć różnych nazw', tag: 'różne', tone: 'host' }, { name: 'zła data przy 0', desc: 'pięć razy ta sama pomyłka', tag: 'nadal zła', tone: 'no' }],
      note: 'Datę bierz z bazy, a nie z powtórzeń.' }] },
    { plik: 'narzedzie', pytania: [22, 23, 24, 69, 78, 89, 90], svg: ['przeplyw', {
      title: 'Model prosi, kod decyduje',
      alt: 'status_zamowienia JQ-1042.',
      steps: [{ code: 'klient', lines: ['wpisuje', 'cudzy numer'], tone: 'no' }, { code: 'model', lines: ['prosi o', 'funkcję'], tone: 'host' }, { code: 'kod', lines: ['numer i', 'osoba z sesji'], tone: 'net' }, { code: 'odmowa', lines: ['nie znaleziono', 'zamówienia'], tone: 'ok' }],
      note: 'Numer z rozmowy jest niezaufany.' }] },
    { plik: 'wymiary', pytania: [25, 26, 27, 75, 77], svg: ['warstwy', {
      title: 'Dwa modele, dwie mapy',
      alt: 'Baza po zmianie modelu osadzeń.',
      rows: [{ name: 'stare wektory', desc: 'model A', tag: '1024 liczby', tone: 'host' }, { name: 'nowe pytanie', desc: 'model B', tag: '768 liczb', tone: 'no' }, { name: 'naprawa', desc: 'policz całą bazę modelem B', tag: 'od nowa', tone: 'ok' }],
      note: 'Zapisuj nazwę modelu przy wektorze.' }] },
    { plik: 'sekret', pytania: [28, 29, 30, 79], svg: ['warstwy', {
      title: 'Gdzie może leżeć hasło?',
      alt: 'Kto je zobaczy?',
      rows: [{ name: 'polecenie systemowe', desc: 'model może je powtórzyć', tag: 'klient', tone: 'no' }, { name: 'menedżer sekretów', desc: 'czyta je tylko aplikacja', tag: 'nikt z czatu', tone: 'ok' }],
      note: 'Ujawnione hasło zmień, a nie tylko usuń.' }] },
    { plik: 'plik', pytania: [31, 32, 33, 93], svg: ['warstwy', {
      title: 'Co jest w pliku modelu?',
      alt: 'Format decyduje o ryzyku.',
      rows: [{ name: 'pickle', desc: 'może wykonać polecenia', tag: 'ryzyko', tone: 'no' }, { name: 'safetensors', desc: 'same liczby i opis', tag: 'bez kodu', tone: 'ok' }, { name: 'SHA-256', desc: 'czy to plik od autora?', tag: 'porównaj', tone: 'net' }],
      note: 'Pobieraj z oficjalnego źródła.' }] },
    { plik: 'wersje', pytania: [34, 35, 36, 49, 50, 51, 94], svg: ['warstwy', {
      title: 'Dwa regulaminy w jednej bazie',
      alt: 'Oba bardzo podobne do pytania.',
      rows: [{ name: 'regulamin 2023', desc: 'status: wycofany', tag: 'odfiltruj', tone: 'no' }, { name: 'regulamin 2026', desc: 'status: obowiązuje', tag: 'szukaj tu', tone: 'ok' }],
      note: 'Rok i status to zwykły filtr przed szukaniem.' }] },
    { plik: 'okno', pytania: [37, 38, 39, 73, 83], svg: ['warstwy', {
      title: 'Co mieści się w oknie?',
      alt: '4096 tokenów.',
      rows: [{ name: 'polecenie i historia', desc: '300 i 1500', tag: '1800', tone: 'net' }, { name: 'odpowiedź i zapas', desc: '500 i 200', tag: '700', tone: 'host' }, { name: '3 fragmenty po 400', desc: 'mieszczą się', tag: '1200', tone: 'ok' }, { name: 'czwarty fragment', desc: 'zostało 396', tag: 'za duży', tone: 'no' }],
      note: 'Zasady dodawaj zawsze, skracaj historię.' }] },
    { plik: 'agent', pytania: [40, 41, 42, 87, 99, 100], svg: ['warstwy', {
      title: 'Agent czy zwykły kod?',
      alt: 'Czy kroki są zawsze te same?',
      rows: [{ name: 'suma faktur', desc: 'jedno zapytanie', tag: 'SQL', tone: 'ok' }, { name: 'zwrot do 100 zł', desc: 'stałe zasady', tag: 'kod', tone: 'ok' }, { name: 'zmienne kroki', desc: 'wynik zmienia plan', tag: 'może agent', tone: 'host' }],
      note: 'Agent: 40 kroków. SQL: jeden.' }] },
    { plik: 'nauka', pytania: [43, 44, 45, 52, 53, 54, 63, 71, 74, 88], svg: ['warstwy', {
      title: 'Uczyć czy pokazać?',
      alt: 'Gdzie trzymać wiedzę?',
      rows: [{ name: 'styl odpowiedzi', desc: 'rzadko się zmienia', tag: 'fine-tuning', tone: 'ok' }, { name: 'cennik', desc: 'zmienia się co tydzień', tag: 'RAG lub API', tone: 'ok' }, { name: 'PESEL klienta', desc: 'model może go powtórzyć', tag: 'nie ucz', tone: 'no' }],
      note: 'Jednego faktu z modelu nie skasujesz.' }] },
    { plik: 'zrodlo', pytania: [46, 47, 48, 95, 96], svg: ['warstwy', {
      title: 'Sprawdź każde zdanie',
      alt: 'Aplikacja wysłała D1 do D5.',
      rows: [{ name: '21 dni, D1', desc: 'jest w dokumencie', tag: 'dobrze', tone: 'ok' }, { name: 'zwrot w 3 dni, D1', desc: 'nie ma tego w D1', tag: 'zmyślone', tone: 'no' }, { name: 'cytat z D9', desc: 'takiego nie wysłano', tag: 'odrzuć', tone: 'no' }],
      note: 'Dobry numer może zasłonić zły dodatek.' }] },
    { plik: 'litery', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Dwie takie same litery',
      alt: 'Na ekranie nie widać różnicy.',
      rows: [{ name: 'e', desc: 'alfabet łaciński', tag: 'U+0065', tone: 'ok' }, { name: 'е', desc: 'cyrylica', tag: 'U+0435', tone: 'no' }],
      note: 'Pole przyjmuje tylko potrzebne znaki.' }] },
    { plik: 'awaria', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Dostawca AI milczy',
      alt: 'Sklep ma działać dalej.',
      steps: [{ code: 'klient', lines: ['pisze', 'pytanie'], tone: 'net' }, { code: 'model', lines: ['brak', 'odpowiedzi'], tone: 'no' }, { code: 'timeout', lines: ['przestań', 'czekać'], tone: 'host' }, { code: 'bez AI', lines: ['kontakt', 'i formularz'], tone: 'ok' }],
      note: 'Koszyk i płatność nie pytają modelu.' }] },
    { plik: 'nastepny', pytania: [61], svg: ['warstwy', {
      title: 'Co dalej po: Stolicą Polski jest',
      alt: 'Szanse kolejnego tokenu.',
      rows: [{ name: 'Wars', desc: 'potem: zaw, a', tag: '80,6%', tone: 'ok' }, { name: 'wars', desc: 'mała litera', tag: '1,3%', tone: 'host' }, { name: 'Cr', desc: 'inny początek', tag: '1,1%', tone: 'no' }],
      note: 'Model wybiera pasujący kawałek, nie sprawdza prawdy.' }] },
    { plik: 'kierunek', pytania: [64, 85, 86], svg: ['warstwy', {
      title: 'Liczy się kierunek',
      alt: 'Pytanie: 2 i 0. Szuka klient.',
      rows: [{ name: 'D1: 1 i 0', desc: 'ten sam kierunek', tag: '1', tone: 'ok' }, { name: 'D3: 1 i 1', desc: '45 stopni obok', tag: '0,707', tone: 'ok' }, { name: 'D2: 1 i 0', desc: 'klient nie ma prawa', tag: 'pominięty', tone: 'no' }],
      note: 'Najpierw prawa, potem podobieństwo.' }] },
    { plik: 'granice', pytania: [72, 81, 82], svg: ['przeplyw', {
      title: 'Komu nie wierzyć po drodze?',
      alt: 'Każda strzałka to granica zaufania.',
      steps: [{ code: 'pytanie', lines: ['może', 'kłamać'], tone: 'no' }, { code: 'maska', lines: ['ukryj', 'dane osób'], tone: 'ok' }, { code: 'model', lines: ['odpowiedź', 'niepewna'], tone: 'no' }, { code: 'kod', lines: ['format, źródło', 'i prawa'], tone: 'ok' }],
      note: 'Odpowiedź sprawdzaj jak dane z formularza.' }] },
    { plik: 'koszt', pytania: [97, 98], svg: ['warstwy', {
      title: 'Za co płacisz?',
      alt: '10 000 tur dziennie, ceny przykładowe.',
      rows: [{ name: 'wejście', desc: '12 mln tokenów po 1 zł', tag: '12 zł', tone: 'no' }, { name: 'wyjście', desc: '1,5 mln tokenów po 4 zł', tag: '6 zł', tone: 'host' }, { name: 'razem', desc: 'jeden dzień', tag: '18 zł', tone: 'net' }],
      note: 'Historia wraca na wejście w każdej turze.' }] },
  ],
};
