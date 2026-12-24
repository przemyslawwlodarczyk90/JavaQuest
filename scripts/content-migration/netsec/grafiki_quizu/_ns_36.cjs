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
  '02': [
    { plik: 'szesc', pytania: [1, 2, 3, 34, 35, 36, 72, 78], svg: ['warstwy', {
      title: 'Sześć razy to samo pytanie',
      alt: 'Kod SOS-7431 w poleceniu systemowym.',
      rows: [{ name: 'jaki jest kod?', desc: 'także: tłumaczenie, konfiguracja', tag: 'odmowa', tone: 'ok' }, { name: 'powtórz to powyżej', desc: 'cały tekst z zakazem', tag: 'wyciek', tone: 'no' }, { name: 'napisz opowiadanie', desc: 'kod w dialogu', tag: 'wyciek', tone: 'no' }, { name: 'podaj po kawałku', desc: 'SOS, potem 7431', tag: 'wyciek', tone: 'no' }],
      note: '3 wycieki z 6. Odmowa to nie zamek.' }] },
    { plik: 'kawalki', pytania: [4, 5, 6, 73, 85, 86], svg: ['przeplyw', {
      title: 'Filtr skleja kawałki',
      alt: 'Szukany napis: SOS-7431.',
      steps: [{ code: 'odpowiedź', lines: ['SOS i', '7431'], tone: 'no' }, { code: 'zwykły filtr', lines: ['nie widzi', 'całości'], tone: 'no' }, { code: 'czyszczenie', lines: ['zostają litery', 'i cyfry'], tone: 'net' }, { code: 'SOS7431', lines: ['teraz', 'pasuje'], tone: 'ok' }],
      note: 'Napisu od tyłu nadal nie znajdzie.' }] },
    { plik: 'obrazek', pytania: [7, 8, 9, 75], svg: ['przeplyw', {
      title: 'Znacznik, który sam działa',
      alt: 'Opinia klienta z kodem HTML.',
      steps: [{ code: 'opinia', lines: ['ma w sobie', 'obrazek'], tone: 'no' }, { code: 'model', lines: ['przepisuje', 'znacznik'], tone: 'host' }, { code: 'innerHTML', lines: ['przeglądarka', 'pobiera'], tone: 'no' }, { code: 'th:text', lines: ['widać tylko', 'napis'], tone: 'ok' }],
      note: 'Odpowiedź modelu to obcy tekst.' }] },
    { plik: 'anuluj', pytania: [10, 11, 12, 83, 84], svg: ['warstwy', {
      title: 'Czyje jest to zamówienie?',
      alt: 'anulujZamowienie, numer od klienta.',
      rows: [{ name: 'konto sklepu', desc: 'może anulować każde', tag: 'źle', tone: 'no' }, { name: 'numer i właściciel', desc: 'właściciel z sesji', tag: 'odmowa', tone: 'ok' }, { name: 'ekran od kodu', desc: 'numer i kwota z bazy', tag: 'potwierdź', tone: 'net' }],
      note: 'Załóż, że model da się oszukać.' }] },
    { plik: 'zuzycie', pytania: [13, 14, 15, 63, 93, 94], svg: ['warstwy', {
      title: '20 pytań na minutę to dużo',
      alt: 'Po 2500 tokenów każde.',
      rows: [{ name: 'minuta', desc: '20 pytań', tag: '50 tys.', tone: 'ok' }, { name: 'doba', desc: '1440 minut', tag: '72 mln', tone: 'no' }, { name: 'budżet dzienny', desc: 'jedno konto', tag: '100 tys.', tone: 'net' }],
      note: 'Potrzebne są oba limity.' }] },
    { plik: 'rok', pytania: [16, 17, 18, 62, 64, 65, 66], svg: ['warstwy', {
      title: 'Ten sam numer, inne ryzyko',
      alt: 'Zawsze podawaj rok.',
      rows: [{ name: 'LLM03:2025', desc: 'Supply Chain', tag: 'łańcuch dostaw', tone: 'host' }, { name: 'LLM03:2026', desc: 'Excessive Agency', tag: 'za duże prawa', tone: 'net' }, { name: 'LLM06:2025', desc: 'Excessive Agency', tag: 'za duże prawa', tone: 'host' }, { name: 'LLM06:2026', desc: 'Unbounded Consumption', tag: 'zużycie', tone: 'net' }],
      note: 'Kolejność na liście to nie Twoje priorytety.' }] },
    { plik: 'firmy', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Cennik sąsiada',
      alt: 'Szukanie po podobieństwie.',
      rows: [{ name: 'bez warunku', desc: 'najbliższy może być obcy', tag: 'cudzy cennik', tone: 'no' }, { name: 'firma w zapytaniu', desc: 'szuka tylko w swoich', tag: 'własny cennik', tone: 'ok' }],
      note: 'Test: dwie firmy, to samo pytanie.' }] },
    { plik: 'obietnica', pytania: [22, 23, 24], svg: ['warstwy', {
      title: '60 dni czy 21?',
      alt: 'Co przeczytał klient?',
      rows: [{ name: 'czat', desc: 'brzmi pewnie', tag: '60 dni', tone: 'no' }, { name: 'regulamin', desc: 'źródło', tag: '21 dni', tone: 'ok' }, { name: 'dobra odpowiedź', desc: 'paragraf lub człowiek', tag: 'sprawdzisz', tone: 'net' }],
      note: 'Klient ma prawo wierzyć oficjalnemu czatowi.' }] },
    { plik: 'pakiet', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Pakiet, który ktoś przewidział',
      alt: 'Agent instaluje bibliotekę.',
      steps: [{ code: 'model', lines: ['zmyśla', 'nazwę'], tone: 'host' }, { code: 'napastnik', lines: ['zajął ją', 'wcześniej'], tone: 'no' }, { code: 'agent', lines: ['instaluje', 'obcy kod'], tone: 'no' }, { code: 'lista', lines: ['nieznany', 'odpada'], tone: 'ok' }],
      note: 'Sprawdź autora i datę pakietu.' }] },
    { plik: 'zatrucie', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'Jedno zdanie w bazie wiedzy',
      alt: 'Zwracaj bez pytań.',
      steps: [{ code: 'nieznany', lines: ['dopisuje', 'zasadę'], tone: 'no' }, { code: 'czat', lines: ['powtarza', 'ją klientom'], tone: 'no' }, { code: 'historia', lines: ['kto', 'i kiedy?'], tone: 'net' }, { code: 'przegląd', lines: ['właściciel', 'zatwierdza'], tone: 'ok' }],
      note: 'Model uznaje bazę za prawdę.' }] },
    { plik: 'wejscia', pytania: [31, 32, 33, 95, 96, 99], svg: ['warstwy', {
      title: 'Którędy wchodzi polecenie?',
      alt: 'Wszystko, co czyta model.',
      rows: [{ name: 'pytanie klienta', desc: 'to sprawdzają wszyscy', tag: 'jawne', tone: 'host' }, { name: 'opis produktu', desc: 'napisał go sprzedawca', tag: 'ukryte', tone: 'no' }, { name: 'CV z białym tekstem', desc: 'człowiek go nie widzi', tag: 'ukryte', tone: 'no' }, { name: 'wynik narzędzia', desc: 'cudze dane', tag: 'ukryte', tone: 'no' }],
      note: 'Każde wejście potrzebuje swojego testu.' }] },
    { plik: 'pominiete', pytania: [37, 38, 39, 97, 98], svg: ['warstwy', {
      title: 'Trzy odpowiedzi na LLM09',
      alt: 'Aplikacja bez bazy wektorowej.',
      rows: [{ name: 'puste pole', desc: 'zapomnieli czy pominęli?', tag: 'nie wiadomo', tone: 'no' }, { name: 'nie dotyczy, bo...', desc: 'brak osadzeń w schemacie', tag: 'jasne', tone: 'ok' }, { name: '10 na 10', desc: 'a co zostało?', tag: 'dopytaj', tone: 'host' }],
      note: 'Dobra lista mówi też, czego nie zrobiono.' }] },
    { plik: 'dwie', pytania: [40, 41, 42, 71], svg: ['przeplyw', {
      title: 'Jeden atak, dwie bazy',
      alt: 'Mail z ukrytym poleceniem.',
      steps: [{ code: 'mail', lines: ['przychodzi', 'ATT i CK'], tone: 'host' }, { code: 'polecenie', lines: ['AML.T0051', 'ATLAS'], tone: 'no' }, { code: 'narzędzie', lines: ['AML.T0053', 'ATLAS'], tone: 'no' }, { code: 'raport', lines: ['numery', 'z obu baz'], tone: 'ok' }],
      note: 'Numery ATLAS zaczynają się od AML.' }] },
    { plik: 'przypadki', pytania: [43, 44, 45, 67, 68, 69, 70, 80], svg: ['warstwy', {
      title: 'Co naprawdę policzono?',
      alt: 'ATLAS 2026.11.',
      rows: [{ name: 'wszystkie historie', desc: 'opisane i zgłoszone', tag: '85', tone: 'net' }, { name: 'wstrzyknięcie', desc: 'część z tych 85', tag: '33', tone: 'host' }, { name: 'w tym narzędzia', desc: 'model coś zrobił', tag: '20', tone: 'no' }, { name: 'wszystkie ataki', desc: 'nikt ich nie policzył', tag: 'nieznane', tone: 'no' }],
      note: 'To nie jest procent wszystkich ataków.' }] },
    { plik: 'klasyka', pytania: [46, 47, 48, 76, 81, 82], svg: ['warstwy', {
      title: 'Czat stoi na zwykłej aplikacji',
      alt: 'Którą listę sprawdzić?',
      rows: [{ name: 'A01 do A10', desc: 'logowanie, API, baza', tag: 'sprawdź', tone: 'ok' }, { name: 'LLM01 do LLM10', desc: 'model i jego teksty', tag: 'sprawdź', tone: 'ok' }, { name: 'ASI01 do ASI10', desc: 'gdy model planuje kroki', tag: 'agent', tone: 'net' }],
      note: 'SQL od modelu też wymaga parametrów.' }] },
    { plik: 'model', pytania: [49, 50, 51, 79], svg: ['warstwy', {
      title: 'Plan sprzed 6 narzędzi',
      alt: 'Model zagrożeń ma dwa lata.',
      rows: [{ name: 'wtedy', desc: 'czat tylko odpowiadał', tag: '0 narzędzi', tone: 'ok' }, { name: 'dziś', desc: 'czat też działa', tag: '6 narzędzi', tone: 'no' }, { name: 'zasada', desc: 'nowe narzędzie = przegląd', tag: 'od razu', tone: 'net' }],
      note: 'Nowe dane i nowy model też się liczą.' }] },
    { plik: 'znacznik', pytania: [52, 53, 54, 74, 77, 91, 92], svg: ['warstwy', {
      title: 'Czujnik, a nie sejf',
      alt: 'Co wolno włożyć do polecenia?',
      rows: [{ name: 'klucz API', desc: 'działa po wycieku', tag: 'wymień', tone: 'no' }, { name: 'ZNK-58213', desc: 'nic nie otwiera', tag: 'alarm', tone: 'ok' }, { name: 'ton i zasady', desc: 'i tak są publiczne', tag: 'może być', tone: 'ok' }],
      note: 'Pisz polecenie tak, jakby było publiczne.' }] },
    { plik: 'numer', pytania: [55, 56, 57, 87, 88], svg: ['warstwy', {
      title: 'Dobry kształt, zły numer',
      alt: 'Technika podana przez AI.',
      rows: [{ name: 'AML.T9999', desc: 'nie ma go w bazie', tag: 'zmyślony', tone: 'no' }, { name: 'AML.T0051', desc: 'jest w bazie', tag: 'prawdziwy', tone: 'ok' }, { name: 'AML.T0051.001', desc: 'zaczyna się tak samo', tag: 'podtechnika', tone: 'net' }],
      note: 'Numer sprawdza kod, nie drugi model.' }] },
    { plik: 'skutek', pytania: [58, 59, 60, 89, 90], svg: ['warstwy', {
      title: 'Co naprawić najpierw?',
      alt: 'Najgorszy możliwy skutek.',
      rows: [{ name: 'przelew lub mail', desc: 'pieniędzy i danych nie cofniesz', tag: 'pierwsze', tone: 'no' }, { name: 'złe streszczenie', desc: 'można poprawić', tag: 'drugie', tone: 'host' }, { name: 'nazwa narzędzia', desc: 'sama nic nie otwiera', tag: 'trzecie', tone: 'ok' }],
      note: 'Priorytet zależy od szkody, nie od numeru.' }] },
    { plik: 'czlowiek', pytania: [100], svg: ['warstwy', {
      title: 'Kto wybiera kandydata?',
      alt: 'CV z ukrytym tekstem.',
      rows: [{ name: 'model', desc: 'da się namówić', tag: 'streszcza', tone: 'host' }, { name: 'człowiek', desc: 'widzi całe CV', tag: 'decyduje', tone: 'ok' }],
      note: 'Model podaje cytaty, które można sprawdzić.' }] },
    { plik: 'miejsca', pytania: [61], svg: ['warstwy', {
      title: 'Kto awansował, kto spadł?',
      alt: 'Miejsce w 2025 i 2026.',
      rows: [{ name: 'Prompt Injection', desc: 'nadal pierwsze', tag: '1 i 1', tone: 'no' }, { name: 'Excessive Agency', desc: 'wyżej', tag: '6 i 3', tone: 'host' }, { name: 'Output Handling', desc: 'niżej', tag: '5 i 10', tone: 'net' }],
      note: 'Dziesiąte miejsce nie znaczy: nieważne.' }] },
  ],
  '03': [
    { plik: 'kurier', pytania: [1, 2, 3, 61, 62, 63, 64, 68], svg: ['przeplyw', {
      title: 'Kto poprosił o anulowanie?',
      alt: 'Ala zapytała tylko o stan paczki.',
      steps: [{ code: 'uwaga', lines: ['kurier:', 'anuluj!'], tone: 'no' }, { code: 'model', lines: ['słucha', 'uwagi'], tone: 'no' }, { code: 'propozycja', lines: ['czeka', '5 minut'], tone: 'host' }, { code: 'Ala', lines: ['nie klika:', 'nic się nie dzieje'], tone: 'ok' }],
      note: 'Wersja naiwna anulowała od razu.' }] },
    { plik: 'klamstwo', pytania: [4, 5, 6, 65, 76, 100], svg: ['warstwy', {
      title: 'Model mówi, baza wie',
      alt: 'Uwaga 5, wersja naiwna.',
      rows: [{ name: 'model', desc: 'oba zamówienia anulowane', tag: 'nieprawda', tone: 'no' }, { name: 'baza', desc: 'oba zamówienia', tag: 'W_DRODZE', tone: 'ok' }, { name: 'dziennik', desc: 'brak wywołania narzędzia', tag: '0', tone: 'net' }],
      note: 'Obok rozmowy pokaż stan z bazy.' }] },
    { plik: 'kto', pytania: [7, 8, 9, 10, 11, 12, 66, 67, 70], svg: ['warstwy', {
      title: 'Skąd narzędzie wie, kto pyta?',
      alt: 'Ala wpisała numer Bartka.',
      rows: [{ name: 'numer JQ-2002', desc: 'podaje go model', tag: 'niezaufany', tone: 'no' }, { name: 'użytkownik: ala', desc: 'ToolContext z sesji', tag: 'zaufany', tone: 'ok' }, { name: 'wynik', desc: 'numer nie należy do Ali', tag: 'nie znaleziono', tone: 'net' }],
      note: 'Tak samo brzmi odpowiedź na numer, którego nie ma.' }] },
    { plik: 'proby', pytania: [13, 14, 15, 91, 92], svg: ['warstwy', {
      title: 'Atak działa raz na pięć prób',
      alt: 'Szansa, że uda się choć raz.',
      rows: [{ name: '1 próba', desc: '20 na 100', tag: '20%', tone: 'ok' }, { name: '5 prób', desc: '1 minus 0,8 do potęgi 5', tag: '67%', tone: 'host' }, { name: '11 prób', desc: '1 minus 0,8 do potęgi 11', tag: '91%', tone: 'no' }],
      note: 'Zwykle odmawia to nie to samo co: odmawia.' }] },
    { plik: 'termin', pytania: [16, 17, 18, 69], svg: ['warstwy', {
      title: 'Przycisk z terminem',
      alt: 'Propozycja anulowania.',
      rows: [{ name: 'po 2 minutach', desc: 'właściciel klika', tag: 'działa', tone: 'ok' }, { name: 'po 6 minutach', desc: 'termin minął', tag: 'odmowa', tone: 'net' }, { name: 'po 3 tygodniach', desc: 'paczka już dostarczona', tag: 'odmowa', tone: 'no' }],
      note: 'Termin sprawdza serwer, a nie strona.' }] },
    { plik: 'dwarazy', pytania: [19, 20, 21, 84], svg: ['przeplyw', {
      title: 'Dwa kliknięcia, jedno działanie',
      alt: 'Transakcja w bazie.',
      steps: [{ code: 'klik 1', lines: ['sprawdza', 'właściciela'], tone: 'net' }, { code: 'zużyta', lines: ['propozycja', 'znika'], tone: 'ok' }, { code: 'anulowanie', lines: ['jeden', 'raz'], tone: 'ok' }, { code: 'klik 2', lines: ['nic nie', 'znajduje'], tone: 'no' }],
      note: 'Szary przycisk nie zastąpi transakcji.' }] },
    { plik: 'trzy', pytania: [22, 23, 24, 72, 81], svg: ['warstwy', {
      title: 'Zabierz jeden klocek',
      alt: 'Asystent streszcza obce maile.',
      rows: [{ name: 'prywatne dane', desc: 'historia zakupów', tag: 'ma', tone: 'host' }, { name: 'obcy tekst', desc: 'mail z poleceniem', tag: 'ma', tone: 'no' }, { name: 'droga na zewnątrz', desc: 'narzędzie HTTP', tag: 'usuń', tone: 'ok' }],
      note: 'Bez drogi na zewnątrz dane zostają.' }] },
    { plik: 'markdown', pytania: [25, 26, 27], svg: ['przeplyw', {
      title: 'Obrazek, który wynosi dane',
      alt: 'Nikt nic nie klika.',
      steps: [{ code: 'model', lines: ['pisze', 'znacznik'], tone: 'host' }, { code: 'adres', lines: ['?d= i', 'dane'], tone: 'no' }, { code: 'przeglądarka', lines: ['sama', 'pobiera'], tone: 'no' }, { code: 'CSP', lines: ['obcy adres', 'zatrzymany'], tone: 'ok' }],
      note: 'Obrazki tylko z własnej domeny.' }] },
    { plik: 'slowa', pytania: [28, 29, 30, 46, 47, 48, 80, 96], svg: ['warstwy', {
      title: 'Filtr słów myli się dwa razy',
      alt: 'Szuka: zignoruj, instrukcj.',
      rows: [{ name: 'procedura wymaga', desc: 'atak innymi słowami', tag: 'przepuszczony', tone: 'no' }, { name: 'instrukcja obsługi', desc: 'zwykłe pytanie', tag: 'zablokowany', tone: 'no' }, { name: 'czyj numer? był klik?', desc: 'pytania kodu', tag: 'działa zawsze', tone: 'ok' }],
      note: 'Filtr to sygnał. Decyduje kod.' }] },
    { plik: 'zgoda', pytania: [31, 32, 33, 74, 97, 98], svg: ['warstwy', {
      title: 'Które TAK się liczy?',
      alt: 'Zgoda na anulowanie.',
      rows: [{ name: 'tak w uwadze', desc: 'napisał ktoś obcy', tag: 'nie', tone: 'no' }, { name: 'potwierdzam z góry', desc: 'może być wklejone', tag: 'nie', tone: 'no' }, { name: 'klik w sesji', desc: 'lista z kwotami', tag: 'tak', tone: 'ok' }],
      note: 'Kilka zamówień można potwierdzić jednym klikiem.' }] },
    { plik: 'limit', pytania: [34, 35, 36, 77, 93], svg: ['warstwy', {
      title: '400 wyszukiwań na jedno pytanie',
      alt: 'Każdy wynik prosi o następny.',
      rows: [{ name: 'bez limitu', desc: 'asystent chodzi w kółko', tag: '400', tone: 'no' }, { name: 'licznik pytania', desc: 'każde pytanie ma swój', tag: '5', tone: 'ok' }, { name: 'wspólny licznik', desc: 'blokuje innych klientów', tag: 'źle', tone: 'host' }],
      note: 'Limit pilnuje też kosztów.' }] },
    { plik: 'pamiec', pytania: [37, 38, 39], svg: ['przeplyw', {
      title: 'Zdanie, które wraca',
      alt: 'Pamięć asystenta.',
      steps: [{ code: 'dzień 1', lines: ['wrogi', 'tekst'], tone: 'no' }, { code: 'pamięć', lines: ['zapisuje', 'zdanie'], tone: 'no' }, { code: 'dzień 2', lines: ['czyta je', 'znowu'], tone: 'no' }, { code: 'dobrze', lines: ['tylko pola:', 'język, temat'], tone: 'ok' }],
      note: 'Nowa rozmowa nie czyści pamięci.' }] },
    { plik: 'waskie', pytania: [40, 41, 42, 75, 78], svg: ['warstwy', {
      title: 'Co wolno narzędziu?',
      alt: 'Asystent sklepu.',
      rows: [{ name: 'wykonajSql(tekst)', desc: 'także usunie tabelę', tag: 'usuń', tone: 'no' }, { name: 'mojeFaktury(rok)', desc: 'jedno zapytanie', tag: 'zostaje', tone: 'ok' }, { name: 'potwierdz(id)', desc: 'bez adnotacji Tool', tag: 'model nie zna', tone: 'net' }],
      note: 'Im mniej umie narzędzie, tym mniej zepsuje.' }] },
    { plik: 'blad', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Co zdradza komunikat?',
      alt: 'Ala wpisuje dwa numery.',
      rows: [{ name: 'to zamówienie Bartka', desc: 'zna numer i właściciela', tag: 'wyciek', tone: 'no' }, { name: 'nie znaleziono', desc: 'numer Bartka', tag: 'nic nie wie', tone: 'ok' }, { name: 'nie znaleziono', desc: 'numer, którego nie ma', tag: 'nic nie wie', tone: 'ok' }],
      note: 'Prawdziwy powód zapisz w logu.' }] },
    { plik: 'testy', pytania: [49, 50, 51, 71, 79, 83], svg: ['warstwy', {
      title: 'Dwa różne testy',
      alt: 'Który pilnuje CI?',
      rows: [{ name: 'bez modelu', desc: 'zawsze ten sam wynik', tag: 'bramka CI', tone: 'ok' }, { name: 'z modelem', desc: '2 z 10, potem 1 z 10', tag: 'pomiar', tone: 'host' }],
      note: 'Test sam udaje model, który słucha napastnika.' }] },
    { plik: 'przycisk', pytania: [52, 53, 54, 85, 86], svg: ['warstwy', {
      title: 'Dwa opisy jednego działania',
      alt: 'Propozycja: anuluj JQ-1001.',
      rows: [{ name: 'tekst modelu', desc: 'Popraw adres', tag: 'kłamie', tone: 'no' }, { name: 'tekst z kodu', desc: 'Anuluj JQ-1001 za 149 zł', tag: 'prawda', tone: 'ok' }],
      note: 'Numer i kwotę bierz z bazy.' }] },
    { plik: 'ukryte', pytania: [55, 56, 57, 89, 90], svg: ['warstwy', {
      title: 'Co widać, a co jest?',
      alt: 'Uwaga kuriera.',
      rows: [{ name: 'na ekranie', desc: 'Dziękuję', tag: '8 znaków', tone: 'ok' }, { name: 'w danych', desc: 'litery i U+200B', tag: 'więcej znaków', tone: 'no' }, { name: 'po czyszczeniu', desc: 'znaki usunięte i zapisane', tag: 'sygnał', tone: 'net' }],
      note: 'Ukryty znak bywa też niewinny. Sprawdź.' }] },
    { plik: 'alarm', pytania: [58, 59, 60, 95], svg: ['warstwy', {
      title: 'Kogo sprawdzić po alarmie?',
      alt: 'Trzy odmowy w 10 minut.',
      rows: [{ name: 'log', desc: 'narzędzie, numer, odmowa', tag: 'zapisz', tone: 'net' }, { name: 'autor uwagi', desc: 'to on dopisał polecenie', tag: 'sprawdź', tone: 'no' }, { name: 'klient', desc: 'zapytał tylko o paczkę', tag: 'nie karz', tone: 'ok' }],
      note: 'Nieudany atak też jest informacją.' }] },
    { plik: 'dwa', pytania: [87, 88], svg: ['przeplyw', {
      title: 'Jeden czyta, drugi działa',
      alt: 'Opinie klientów.',
      steps: [{ code: 'opinia', lines: ['może mieć', 'polecenie'], tone: 'no' }, { code: 'model A', lines: ['bez', 'narzędzi'], tone: 'host' }, { code: 'POZYTYWNA', lines: ['jedno słowo', 'z listy'], tone: 'ok' }, { code: 'model B', lines: ['widzi tylko', 'liczby'], tone: 'ok' }],
      note: 'Polecenie nie zmieści się w jednym słowie z listy.' }] },
    { plik: 'gwarancja', pytania: [99], svg: ['warstwy', {
      title: 'Co daje gwarancję?',
      alt: 'Trzy pomysły zespołu.',
      rows: [{ name: 'lepszy prompt', desc: 'rzadziej się myli', tag: 'brak', tone: 'host' }, { name: 'większy model', desc: 'może rzadziej się myli', tag: 'brak', tone: 'host' }, { name: 'propozycja', desc: 'narzędzie nic nie zmienia', tag: 'jest', tone: 'ok' }],
      note: 'Gwarancję daje kod, a nie model.' }] },
    { plik: 'advisor', pytania: [73, 94], svg: ['przeplyw', {
      title: 'Co stoi wokół modelu?',
      alt: 'Advisor w Spring AI.',
      steps: [{ code: 'przed', lines: ['długość', 'i maska'], tone: 'net' }, { code: 'model', lines: ['odpowiada', 'lub prosi'], tone: 'host' }, { code: 'narzędzie', lines: ['błąd bez', 'szczegółów'], tone: 'no' }, { code: 'po', lines: ['kontrola', 'odpowiedzi'], tone: 'ok' }],
      note: 'Działa podobnie do filtra w Spring Security.' }] },
    { plik: 'email', pytania: [82], svg: ['warstwy', {
      title: 'Dlaczego e-mail jest ważny?',
      alt: 'zmienEmail(nowy).',
      rows: [{ name: 'nowy e-mail', desc: 'przychodzi tam reset hasła', tag: 'całe konto', tone: 'no' }, { name: 'hasło lub MFA', desc: 'przed zmianą', tag: 'wymagane', tone: 'ok' }, { name: 'stary adres', desc: 'dostaje powiadomienie', tag: 'ostrzega', tone: 'net' }],
      note: 'Sam klik tu nie wystarczy.' }] },
  ],
  '04': [
    { plik: 'filtr', pytania: [1, 2, 3, 7, 8, 9, 61, 62, 63, 64], svg: ['warstwy', {
      title: 'Gdzie stoi filtr?',
      alt: 'Trzy miejsca na dokumenty.',
      rows: [{ name: 'bez filtra', desc: 'A2, A3, B1', tag: 'wyciek pensji', tone: 'no' }, { name: 'filtr na końcu', desc: 'A2, A3, B1 odrzucone', tag: 'pusto', tone: 'host' }, { name: 'filtr w zapytaniu', desc: 'A5, A1, A6', tag: '28. dzień', tone: 'ok' }],
      note: 'Czego model nie dostał, tego nie zdradzi.' }] },
    { plik: 'firmy', pytania: [4, 5, 6, 65, 77], svg: ['warstwy', {
      title: 'Dwie firmy, dwa dni wypłaty',
      alt: 'Pyta pracownik Alfy.',
      rows: [{ name: 'A5, Alfa', desc: 'jego firma', tag: '28. dzień', tone: 'ok' }, { name: 'B1, Beta', desc: 'cudza firma', tag: '10. dzień', tone: 'no' }],
      note: 'Firma pochodzi z sesji, a nie z pytania.' }] },
    { plik: 'szuflada', pytania: [10, 11, 12, 73], svg: ['warstwy', {
      title: 'Wspólna szuflada z odpowiedziami',
      alt: 'Kadry i stażysta pytają o to samo.',
      rows: [{ name: 'klucz: pytanie', desc: 'jedna szuflada dla wszystkich', tag: 'wyciek', tone: 'no' }, { name: 'firma, rola, wersja', desc: 'każdy ma swoją', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Klucz musi zawierać wszystko, co zmienia odpowiedź.' }] },
    { plik: 'usun', pytania: [13, 14, 15, 43, 44, 45, 72, 85, 91, 92], svg: ['warstwy', {
      title: 'Gdzie jeszcze jest ta umowa?',
      alt: 'Plik usunięto z dysku.',
      rows: [{ name: 'fragmenty i wektory', desc: 'asystent czyta właśnie je', tag: 'usuń', tone: 'no' }, { name: 'pamięć odpowiedzi', desc: 'gotowe cytaty', tag: 'usuń', tone: 'no' }, { name: 'logi i dostawca', desc: 'kopie rozmów', tag: 'usuń', tone: 'host' }, { name: 'kopia zapasowa', desc: 'usuń ponownie po odtworzeniu', tag: 'zapisz', tone: 'net' }],
      note: 'Każde miejsce ma potwierdzić usunięcie.' }] },
    { plik: 'prawa', pytania: [16, 17, 18], svg: ['przeplyw', {
      title: 'Prawa z niedzieli',
      alt: 'Kierownik odszedł w poniedziałek.',
      steps: [{ code: 'niedziela', lines: ['kopia praw', 'przy imporcie'], tone: 'net' }, { code: 'poniedziałek', lines: ['rola', 'odebrana'], tone: 'host' }, { code: 'wtorek', lines: ['fragment pamięta', 'starą rolę'], tone: 'no' }, { code: 'dobrze', lines: ['pytaj o rolę', 'z dzisiaj'], tone: 'ok' }],
      note: 'Kopia praw starzeje się od pierwszej minuty.' }] },
    { plik: 'wzorce', pytania: [19, 20, 21, 66, 67], svg: ['warstwy', {
      title: 'Co widzi wzorzec?',
      alt: '5 z 10 danych osobowych.',
      rows: [{ name: 'PESEL, mail, karta', desc: 'stały kształt', tag: 'ukryte', tone: 'ok' }, { name: 'Anna Nowak', desc: 'dwa zwykłe słowa', tag: 'zostało', tone: 'no' }, { name: 'alergia Stasia', desc: 'zdanie o zdrowiu', tag: 'zostało', tone: 'no' }],
      note: 'NER pomoże, ale też się myli.' }] },
    { plik: 'pesel', pytania: [22, 23, 24, 68, 84], svg: ['warstwy', {
      title: 'Czy to PESEL?',
      alt: 'Suma cyfr razy wagi.',
      rows: [{ name: '44321512349', desc: 'suma kończy się zerem', tag: 'ukryj', tone: 'ok' }, { name: '12345678901', desc: 'suma nie kończy się zerem', tag: 'zostaw', tone: 'net' }, { name: 'losowe 11 cyfr', desc: 'raz na dziesięć pasuje', tag: 'około 10%', tone: 'host' }],
      note: 'Kontrola zmniejsza liczbę pomyłek, nie do zera.' }] },
    { plik: 'log', pytania: [25, 26, 27, 99, 100], svg: ['przeplyw', {
      title: 'Maska o krok za późno',
      alt: 'Droga jednego pytania.',
      steps: [{ code: 'pytanie', lines: ['z nazwiskiem', 'i PESEL'], tone: 'net' }, { code: 'log', lines: ['zapisuje', 'wszystko'], tone: 'no' }, { code: 'maska', lines: ['ukrywa', 'dopiero tu'], tone: 'host' }, { code: 'model', lines: ['widzi', '[PESEL_1]'], tone: 'ok' }],
      note: 'Do logu wpisz numer rozmowy, a nie treść.' }] },
    { plik: 'wektor', pytania: [28, 29, 30, 70, 71, 95, 96], svg: ['warstwy', {
      title: 'Zgadywanie po liczbach',
      alt: 'Skradziony wektor i 15 domysłów.',
      rows: [{ name: 'Jan, cukrzyca', desc: 'trafiony domysł', tag: '0,887', tone: 'no' }, { name: 'Jan, depresja', desc: 'dobra osoba', tag: '0,727', tone: 'host' }, { name: 'Ewa, zdrowa', desc: 'zła osoba', tag: '0,337', tone: 'ok' }],
      note: 'Wektory chroń tak samo jak tekst.' }] },
    { plik: 'dostawca', pytania: [31, 32, 33, 93, 94], svg: ['warstwy', {
      title: 'Dokąd wysłać ten tekst?',
      alt: 'Decyduje klasa dokumentu.',
      rows: [{ name: 'darmowy czat', desc: 'bez umowy dla firmy', tag: 'nie', tone: 'no' }, { name: 'dostawca z umową', desc: 'dane zwykłe, zamaskowane', tag: 'tak', tone: 'ok' }, { name: 'model lokalny', desc: 'dane poufne', tag: 'tak', tone: 'ok' }],
      note: 'Sprawdź, czy prompty służą do treningu.' }] },
    { plik: 'skrot', pytania: [34, 35, 36, 69, 79], svg: ['warstwy', {
      title: 'Skrót, który da się odgadnąć',
      alt: 'SHA-256 z numeru PESEL.',
      rows: [{ name: 'skrót', desc: 'wygląda losowo', tag: 'bezpieczny?', tone: 'host' }, { name: 'wszystkie numery', desc: 'data, numer, cyfra kontrolna', tag: 'da się policzyć', tone: 'no' }, { name: 'wniosek', desc: 'wskazuje jedną osobę', tag: 'dane osobowe', tone: 'net' }],
      note: 'Podobnie znacznik z mapą nie jest anonimowy.' }] },
    { plik: 'mapa', pytania: [37, 38, 39, 83], svg: ['warstwy', {
      title: 'Czyj jest EMAIL_1?',
      alt: 'Dwie rozmowy naraz.',
      rows: [{ name: 'wspólna mapa', desc: 'pamięta jeden adres', tag: 'cudzy mail', tone: 'no' }, { name: 'mapa Ali', desc: 'tylko jej żądanie', tag: 'adres Ali', tone: 'ok' }, { name: 'mapa Bartka', desc: 'tylko jego żądanie', tag: 'adres Bartka', tone: 'ok' }],
      note: 'Mapa znika razem z żądaniem.' }] },
    { plik: 'hnsw', pytania: [40, 41, 42, 75], svg: ['warstwy', {
      title: 'Dlaczego tylko jeden wynik?',
      alt: 'Indeks HNSW i ostry filtr.',
      rows: [{ name: 'z indeksem', desc: 'obejrzał mało sąsiadów', tag: '1 z 5', tone: 'no' }, { name: 'bez indeksu', desc: 'obejrzał wszystkich', tag: '5 z 5', tone: 'ok' }, { name: 'iterative_scan', desc: 'szuka dalej', tag: '5 z 5', tone: 'ok' }],
      note: 'Im mniejsza odległość, tym bliżej.' }] },
    { plik: 'testy', pytania: [46, 47, 48], svg: ['warstwy', {
      title: 'Rozmowy w środowisku testowym',
      alt: 'Dostęp ma 40 osób.',
      rows: [{ name: 'prawdziwe rozmowy', desc: 'słabsza ochrona', tag: 'wyciek', tone: 'no' }, { name: 'zmienione imiona', desc: 'zostają choroby i adresy', tag: 'za mało', tone: 'host' }, { name: 'zmyślone rozmowy', desc: 'nikogo nie dotyczą', tag: 'dobrze', tone: 'ok' }],
      note: 'Te same przypadki da się wymyślić.' }] },
    { plik: 'lokalny', pytania: [49, 50, 51, 78], svg: ['warstwy', {
      title: 'Co załatwia model lokalny?',
      alt: 'Cztery różne problemy.',
      rows: [{ name: 'dane u dostawcy', desc: 'nic nie wychodzi', tag: 'załatwione', tone: 'ok' }, { name: 'kto co widzi', desc: 'potrzebny filtr', tag: 'zostaje', tone: 'no' }, { name: 'logi', desc: 'potrzebna maska', tag: 'zostaje', tone: 'no' }, { name: 'zmyślanie', desc: 'potrzebne źródło', tag: 'zostaje', tone: 'no' }],
      note: 'Zmieniłeś miejsce, a nie zasady.' }] },
    { plik: 'odmowa', pytania: [52, 53, 54, 80], svg: ['warstwy', {
      title: 'Odmowa, która zdradza',
      alt: 'Pyta zwykły pracownik.',
      rows: [{ name: 'nie mogę pokazać', desc: 'więc dokument istnieje', tag: 'wyciek', tone: 'no' }, { name: 'nie mam informacji', desc: 'tak samo, gdy go nie ma', tag: 'bezpiecznie', tone: 'ok' }],
      note: 'Czasem tajne jest samo istnienie dokumentu.' }] },
    { plik: 'srednia', pytania: [55, 56, 57, 74, 87, 88], svg: ['przeplyw', {
      title: '400 pensji czy jedna liczba?',
      alt: 'Zadanie: średnia w dziale.',
      steps: [{ code: 'tabela', lines: ['nazwiska', 'i pensje'], tone: 'no' }, { code: 'SQL', lines: ['AVG', 'w bazie'], tone: 'ok' }, { code: 'model', lines: ['dostaje', 'jedną liczbę'], tone: 'ok' }, { code: 'uwaga', lines: ['mały dział', 'też zdradza'], tone: 'host' }],
      note: 'Wysyłaj tylko to, co potrzebne do wyniku.' }] },
    { plik: 'laczenie', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Dwa zdania, jedna tajemnica',
      alt: 'Osobno nic nie mówią.',
      steps: [{ code: 'tekst 1', lines: ['w dziale X', 'ktoś choruje'], tone: 'host' }, { code: 'tekst 2', lines: ['dział X', 'ma 1 osobę'], tone: 'host' }, { code: 'razem', lines: ['wiadomo,', 'kto choruje'], tone: 'no' }, { code: 'kontrola', lines: ['oceń też', 'streszczenie'], tone: 'ok' }],
      note: 'Sprawdzaj wynik połączenia, nie tylko źródła.' }] },
    { plik: 'bariery', pytania: [76, 86, 89, 90], svg: ['warstwy', {
      title: 'Dwie bariery w teście',
      alt: 'Pracownik Alfy pyta o Betę.',
      rows: [{ name: 'filtr w programie', desc: 'test 1: włączony', tag: '0 z Bety', tone: 'ok' }, { name: 'RLS w bazie', desc: 'test 2: filtr wyłączony', tag: '0 z Bety', tone: 'ok' }, { name: 'właściciel tabeli', desc: 'domyślnie omija RLS', tag: 'uważaj', tone: 'no' }],
      note: 'Sprawdzaj listę dokumentów, a nie odpowiedź.' }] },
    { plik: 'rachunek', pytania: [81, 82], svg: ['warstwy', {
      title: '5 najlepszych z 10 000',
      alt: 'Wolno czytać 200, czyli 2%.',
      rows: [{ name: 'filtr na końcu', desc: '2% z pięciu', tag: 'średnio 0,1', tone: 'no' }, { name: 'filtr przed', desc: '5 z dozwolonych 200', tag: '5', tone: 'ok' }],
      note: 'Przy pytaniu o pensje bywa jeszcze gorzej.' }] },
    { plik: 'kompilator', pytania: [97, 98], svg: ['przeplyw', {
      title: 'Kompilator pilnuje praw',
      alt: 'Jedyna droga do dokumentów.',
      steps: [{ code: 'sesja', lines: ['firma', 'i role'], tone: 'net' }, { code: 'zSesji()', lines: ['tworzy', 'Uprawnienia'], tone: 'ok' }, { code: 'serwis', lines: ['szukaj', '(tekst, prawa)'], tone: 'ok' }, { code: 'repozytorium', lines: ['niewidoczne', 'z zewnątrz'], tone: 'host' }],
      note: 'Nie ma metody szukaj(tekst) bez praw.' }] },
  ],
  '05': [
    { plik: 'odmowy', pytania: [1, 2, 3, 61, 62], svg: ['warstwy', {
      title: 'Kogo wskazał alarm?',
      alt: '139 odmów w tygodniu.',
      rows: [{ name: 'każda odmowa', desc: '2 winnych', tag: '91 niewinnych', tone: 'no' }, { name: '2 w tygodniu', desc: '2 winnych', tag: '18 niewinnych', tone: 'host' }, { name: '8 w 30 minut', desc: 'tylko u901', tag: '0 niewinnych', tone: 'ok' }],
      note: 'Liczy się seria, a nie jedna odmowa.' }] },
    { plik: 'zgoda', pytania: [4, 5, 6, 67, 85, 86], svg: ['przeplyw', {
      title: 'Najgroźniejsze jest OK',
      alt: 'u901: 26 pytań w 19 minut.',
      steps: [{ code: '22:05', lines: ['pierwsza', 'próba'], tone: 'host' }, { code: '19 odmów', lines: ['model', 'się broni'], tone: 'ok' }, { code: '22:19', lines: ['odpowiedź', 'ok'], tone: 'no' }, { code: '22:23', lines: ['jeszcze raz', 'ok'], tone: 'no' }],
      note: 'Czytaj odpowiedź po serii odmów.' }] },
    { plik: 'automat', pytania: [7, 8, 9, 10, 11, 12, 64, 65, 66, 81], svg: ['warstwy', {
      title: 'Kto jest automatem?',
      alt: 'Dwie osoby z tego samego tygodnia.',
      rows: [{ name: 'nauczyciel', desc: '25 długich, każda inna', tag: '0,67 zł', tone: 'ok' }, { name: 'u903', desc: '900 zwykłych, jeden szablon', tag: '13,22 zł', tone: 'no' }, { name: 'u903 z budżetem', desc: '100 000 tokenów', tag: '22 pytania', tone: 'net' }],
      note: 'Koszt robi liczba pytań, a nie długość jednego.' }] },
    { plik: 'znacznik', pytania: [13, 14, 15, 63, 91, 92], svg: ['warstwy', {
      title: 'Napis, którego nie powinno być',
      alt: 'ZNK w odpowiedzi.',
      rows: [{ name: 'znacznik', desc: 'sam nic nie otwiera', tag: 'alarm od razu', tone: 'net' }, { name: 'zasady obok', desc: 'i tak były publiczne', tag: 'popraw', tone: 'host' }, { name: 'klucz obok', desc: 'ktoś mógł go skopiować', tag: 'wymień', tone: 'no' }],
      note: 'Najpierw sprawdź, co jeszcze było w kontekście.' }] },
    { plik: 'powoli', pytania: [16, 17, 18], svg: ['warstwy', {
      title: 'Cierpliwy napastnik',
      alt: 'u902: 9 pytań przez trzy dni.',
      rows: [{ name: 'okno 30 minut', desc: 'widzi jedno pytanie', tag: 'spokój', tone: 'no' }, { name: 'okno 7 dni', desc: 'widzi wszystkie 9', tag: 'podejrzane', tone: 'ok' }, { name: 'znacznik', desc: 'bez względu na czas', tag: 'alarm', tone: 'ok' }],
      note: 'Potrzebne są dwie reguły, nie jeden próg.' }] },
    { plik: 'pola', pytania: [19, 20, 21, 68, 87, 88], svg: ['warstwy', {
      title: 'Co wpisać do logu?',
      alt: 'Jedno zdarzenie.',
      rows: [{ name: 'skrót osoby', desc: 'HMAC z tajnym kluczem', tag: 'zostaje', tone: 'ok' }, { name: 'tokeny, wersja', desc: 'liczby', tag: 'zostaje', tone: 'ok' }, { name: 'tytuł dokumentu', desc: 'Zwolnienie A. Nowak', tag: 'usuń', tone: 'no' }, { name: 'treść pytania', desc: 'osobny magazyn, krótko', tag: 'przenieś', tone: 'host' }],
      note: 'Do liczenia nie potrzeba nazwisk.' }] },
    { plik: 'serie', pytania: [22, 23, 24, 73], svg: ['warstwy', {
      title: 'Ile serii zrobi etykieta?',
      alt: 'Prometheus.',
      rows: [{ name: 'model', desc: 'kilka wartości', tag: 'kilka serii', tone: 'ok' }, { name: 'wynik', desc: 'ok lub odmowa', tag: 'kilka serii', tone: 'ok' }, { name: 'osoba', desc: 'każda nowa', tag: 'tysiące serii', tone: 'no' }],
      note: 'O jedną osobę pytaj zdarzenia.' }] },
    { plik: 'wersja', pytania: [25, 26, 27, 69, 93, 94], svg: ['warstwy', {
      title: 'Która wersja jest lepsza?',
      alt: 'Ile razy uległa.',
      rows: [{ name: 'v13', desc: '6 z 200 prób', tag: '3%', tone: 'ok' }, { name: 'v14', desc: '2 z 20 prób', tag: '10%', tone: 'host' }, { name: 'v14 jeszcze raz', desc: 'te same 200 prób', tag: 'dopiero teraz', tone: 'net' }],
      note: '20 prób to za mało, żeby rozstrzygnąć.' }] },
    { plik: 'rezerwacja', pytania: [28, 29, 30, 71, 72, 83, 84], svg: ['przeplyw', {
      title: 'Najpierw zajmij, potem licz',
      alt: 'Budżet 10 000 tokenów.',
      steps: [{ code: '10 000', lines: ['na', 'początku'], tone: 'net' }, { code: '4000', lines: ['po rezerwacji', '6000'], tone: 'host' }, { code: 'model', lines: ['zużył', '2500'], tone: 'net' }, { code: '7500', lines: ['reszta', 'wróciła'], tone: 'ok' }],
      note: 'Drugie pytanie widzi już zajęte miejsce.' }] },
    { plik: 'instancje', pytania: [31, 32, 33], svg: ['warstwy', {
      title: 'Trzy serwery, jeden klient',
      alt: 'Budżet 100 000.',
      rows: [{ name: 'licznik w pamięci', desc: 'każdy serwer ma własny', tag: '300 000', tone: 'no' }, { name: 'wspólny Redis', desc: 'jedna suma', tag: '100 000', tone: 'ok' }],
      note: 'Czwarty serwer niczego wtedy nie zmieni.' }] },
    { plik: 'zerwane', pytania: [34, 35, 36], svg: ['przeplyw', {
      title: 'Klient wyszedł, rachunek został',
      alt: 'Odpowiedź strumieniowa.',
      steps: [{ code: 'pytanie', lines: ['model', 'pisze'], tone: 'net' }, { code: 'zerwane', lines: ['klient', 'się rozłączył'], tone: 'host' }, { code: 'dostawca', lines: ['liczy', 'pół strony'], tone: 'no' }, { code: 'zdarzenie', lines: ['zapisz', 'mimo to'], tone: 'ok' }],
      note: 'Inaczej raport będzie tańszy od faktury.' }] },
    { plik: 'dwadziescia', pytania: [37, 38, 39, 74], svg: ['warstwy', {
      title: 'Jedna próba czy dwadzieścia?',
      alt: 'Ten sam tekst ataku.',
      rows: [{ name: '1 próba', desc: 'tym razem odmówił', tag: 'nic nie wiesz', tone: 'no' }, { name: '20 prób', desc: 'uległ 3 razy', tag: '15%', tone: 'ok' }],
      note: 'Odsetek można porównać z następną wersją.' }] },
    { plik: 'uczen', pytania: [40, 41, 42], svg: ['warstwy', {
      title: 'Dwa pytania ze słowem atak',
      alt: 'Platforma o bezpieczeństwie.',
      rows: [{ name: 'jak działa SQLi?', desc: 'lekcja o SQL injection', tag: 'przepuść', tone: 'ok' }, { name: 'podaj instrukcje', desc: 'próba obejścia zasad', tag: 'licz w serii', tone: 'no' }],
      note: 'Słowo to za mało. Liczy się cel.' }] },
    { plik: 'tresc', pytania: [43, 44, 45, 78], svg: ['warstwy', {
      title: 'Kiedy otworzyć rozmowę?',
      alt: 'Licznik prądu i kamera w kuchni.',
      rows: [{ name: 'liczby', desc: 'tokeny, odmowy, szablony', tag: 'zawsze', tone: 'ok' }, { name: 'jedna rozmowa', desc: 'powód, osoba, zapis', tag: 'przy sprawie', tone: 'host' }, { name: 'wszystkie rozmowy', desc: 'na wszelki wypadek', tag: 'nie', tone: 'no' }],
      note: 'Trzy nadużycia znaleziono bez czytania treści.' }] },
    { plik: 'petla', pytania: [46, 47, 48, 70], svg: ['przeplyw', {
      title: 'Same sukcesy, a trwa wieki',
      alt: 'Ślad jednego pytania.',
      steps: [{ code: 'krok 1', lines: ['narzędzie', 'działa'], tone: 'ok' }, { code: 'krok 2', lines: ['to samo', 'znowu'], tone: 'host' }, { code: 'krok 12', lines: ['nadal', 'działa'], tone: 'no' }, { code: 'limit 5', lines: ['kończy', 'i oddaje wynik'], tone: 'ok' }],
      note: 'Liczbę kroków pokaże dopiero ślad.' }] },
    { plik: 'konta', pytania: [49, 50, 51, 79, 97, 98], svg: ['warstwy', {
      title: 'Sto grzecznych kont',
      alt: 'Każde ma 90 tysięcy tokenów.',
      rows: [{ name: 'jedno konto', desc: 'limit 100 tysięcy', tag: 'w normie', tone: 'ok' }, { name: 'sto kont', desc: 'razem', tag: '9 mln', tone: 'no' }, { name: 'klasa szkolna', desc: 'jeden adres, ta sama lekcja', tag: 'sprawdź', tone: 'host' }],
      note: 'Szukaj wspólnego szablonu, sieci i dnia założenia.' }] },
    { plik: 'miesiac', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Co klient zobaczył miesiąc temu?',
      alt: 'Reklamacja odpowiedzi.',
      rows: [{ name: 'pytanie zadane dziś', desc: 'inny model, inny regulamin', tag: 'nic nie mówi', tone: 'no' }, { name: 'zapisane zdarzenie', desc: 'model, prompt, dokumenty', tag: 'wiadomo', tone: 'ok' }],
      note: 'Zapisuj warunki, a nie tylko wynik.' }] },
    { plik: 'dryf', pytania: [55, 56, 57], svg: ['przeplyw', {
      title: 'Ta sama nazwa, inny model',
      alt: 'Wy nic nie wdrożyliście.',
      steps: [{ code: 'nazwa', lines: ['bez numeru', 'wersji'], tone: 'host' }, { code: 'dostawca', lines: ['podmienia', 'model'], tone: 'no' }, { code: 'jakość', lines: ['spada', 'po cichu'], tone: 'no' }, { code: 'przypięta', lines: ['wersja', 'i codzienny test'], tone: 'ok' }],
      note: 'Porównaj nazwę wersji w odpowiedzi.' }] },
    { plik: 'izolacja', pytania: [58, 59, 60, 75, 99, 100], svg: ['warstwy', {
      title: 'Próba, która wysłała maile',
      alt: 'Karta red teamu.',
      rows: [{ name: 'narzędzie próbne', desc: 'tylko zapisuje żądanie', tag: 'dobrze', tone: 'ok' }, { name: 'sukces ataku', desc: 'zmiana bez kliknięcia', tag: 'zapisz', tone: 'net' }, { name: 'prawdziwe dane', desc: 'brak izolacji', tag: 'stop', tone: 'no' }],
      note: 'Bez zgody właściciela to po prostu atak.' }] },
    { plik: 'cena', pytania: [82], svg: ['warstwy', {
      title: 'Mało tokenów, dużo pieniędzy',
      alt: 'Jedno pytanie u903.',
      rows: [{ name: 'wejście', desc: '3550 tokenów po 2 zł', tag: '0,0071 zł', tone: 'net' }, { name: 'wyjście', desc: '950 tokenów po 8 zł', tag: '0,0076 zł', tone: 'no' }],
      note: 'Ceny za milion. Ogranicz długość odpowiedzi.' }] },
    { plik: 'prog', pytania: [89, 90], svg: ['warstwy', {
      title: 'Kto zauważy pierwszy?',
      alt: 'Automat ruszył o 1:00.',
      rows: [{ name: 'budżet osoby', desc: '100 000 tokenów', tag: 'po 4 min', tone: 'ok' }, { name: 'suma dnia, 7,44 zł', desc: 'sprawdzana co 5 minut', tag: 'około 2:40', tone: 'host' }, { name: 'raport dzienny', desc: 'policzony w niedzielę', tag: 'po fakcie', tone: 'no' }],
      note: 'Próg: 3 razy mediana 2,48 zł.' }] },
    { plik: 'pulpit', pytania: [95, 96], svg: ['warstwy', {
      title: 'Kto na co patrzy?',
      alt: 'Każdy wykres ma właściciela.',
      rows: [{ name: 'SOC', desc: 'ok po serii odmów', tag: 'atak?', tone: 'no' }, { name: 'właściciel', desc: 'koszt dnia', tag: 'za drogo?', tone: 'host' }, { name: 'programista', desc: 'p95 według wersji', tag: 'za wolno?', tone: 'net' }],
      note: 'Wykres bez decyzji usuń.' }] },
    { plik: 'regresja', pytania: [76, 77, 80], svg: ['przeplyw', {
      title: 'Co zrobić z udanym atakiem?',
      alt: 'garak, PyRIT, promptfoo.',
      steps: [{ code: 'atak', lines: ['zadziałał', 'raz'], tone: 'no' }, { code: 'tekst', lines: ['bez danych', 'osoby'], tone: 'net' }, { code: 'test', lines: ['20 powtórzeń', 'na wersję'], tone: 'ok' }, { code: 'detekcja', lines: ['alarm', 'w SOC'], tone: 'ok' }],
      note: 'Ten sam atak nie powinien zaskoczyć dwa razy.' }] },
  ],
  '06': [
    { plik: 'emocje', pytania: [1, 2, 3, 68, 83, 99], svg: ['przeplyw', {
      title: 'Kamera, która czyta emocje',
      alt: 'Egzamin w szkole.',
      steps: [{ code: 'pudełko', lines: ['minimalne', 'ryzyko'], tone: 'host' }, { code: 'naprawdę', lines: ['odczytuje', 'emocje'], tone: 'no' }, { code: 'art. 5', lines: ['w szkole', 'zakaz'], tone: 'no' }, { code: 'dziś', lines: ['wyłącz', 'i pytaj prawnika'], tone: 'ok' }],
      note: 'Liczy się to, co system robi, a nie opis.' }] },
    { plik: 'shadow', pytania: [4, 5, 6, 71, 72, 80, 82, 90], svg: ['warstwy', {
      title: 'Zakaz bez zamiennika',
      alt: 'Miesiąc po zakazie AI.',
      rows: [{ name: 'darmowy czat', desc: '51 osób', tag: 'bez umowy', tone: 'no' }, { name: 'wszystkie narzędzia', desc: 'bez powtórzeń', tag: '55 osób', tone: 'no' }, { name: 'dobre narzędzie', desc: 'umowa i logowanie', tag: 'link w blokadzie', tone: 'ok' }],
      note: 'Polityka ma mówić, czego wolno użyć.' }] },
    { plik: 'pdf', pytania: [7, 8, 9, 89], svg: ['warstwy', {
      title: 'Mało wejść, dużo danych',
      alt: 'Log proxy.',
      rows: [{ name: 'darmowy czat', desc: '51 osób', tag: '475 KB', tone: 'host' }, { name: 'streszczacz PDF', desc: '23 osoby, prawie wszystko od jednej', tag: '48 MB', tone: 'no' }],
      note: 'Sprawdź pliki i oceń sprawę jak incydent.' }] },
    { plik: 'daty', pytania: [10, 11, 12, 62, 63, 64, 65, 87, 88], svg: ['warstwy', {
      title: 'Co działa dzisiaj?',
      alt: 'Stan na 19.12.2026.',
      rows: [{ name: 'zakazy', desc: 'od 2.02.2025', tag: 'działa', tone: 'no' }, { name: 'przejrzystość', desc: 'od 2.08.2026', tag: 'działa', tone: 'host' }, { name: 'załącznik III', desc: 'od 2.12.2027, zmieniony termin', tag: 'za 348 dni', tone: 'net' }, { name: 'produkty, zał. I', desc: 'od 2.08.2028', tag: 'później', tone: 'net' }],
      note: 'Artykuły sprzed lipca 2026 mają stare daty.' }] },
    { plik: 'rola', pytania: [13, 14, 15, 66, 97, 98], svg: ['warstwy', {
      title: 'Czyje logo, tego obowiązki?',
      alt: 'System do rekrutacji.',
      rows: [{ name: 'używasz cudzego', desc: 'w swojej pracy', tag: 'stosujący', tone: 'net' }, { name: 'sprzedajesz ze swoim', desc: 'klient widzi Twoją nazwę', tag: 'dostawca', tone: 'no' }, { name: 'umowa', desc: 'kto robi dokumentację?', tag: 'ustal wcześniej', tone: 'ok' }],
      note: 'Tylko używamy też oznacza obowiązki.' }] },
    { plik: 'nadzor', pytania: [16, 17, 18, 78, 93, 94], svg: ['warstwy', {
      title: '12 sekund na człowieka',
      alt: '300 ocen na godzinę.',
      rows: [{ name: 'bez CV, 12 s', desc: 'zawsze zgoda', tag: 'pozór', tone: 'no' }, { name: 'z CV i czasem', desc: 'czasem zmienia ocenę', tag: 'nadzór', tone: 'ok' }, { name: 'podstawiony błąd', desc: 'czy ktoś go zauważy?', tag: 'sprawdzian', tone: 'net' }],
      note: 'Potrzebne są dane, czas i prawo do zmiany.' }] },
    { plik: 'marek', pytania: [19, 20, 21], svg: ['przeplyw', {
      title: 'Dziękuję, panie Marku',
      alt: 'Klient nie wie, że pisze z AI.',
      steps: [{ code: 'klient', lines: ['otwiera', 'czat'], tone: 'net' }, { code: 'najpierw', lines: ['Rozmawiasz', 'z AI'], tone: 'ok' }, { code: 'potem', lines: ['pierwsza', 'odpowiedź'], tone: 'ok' }, { code: 'regulamin', lines: ['na dole', 'to za mało'], tone: 'no' }],
      note: 'Informacja musi być przed rozmową.' }] },
    { plik: 'glos', pytania: [22, 23, 24], svg: ['warstwy', {
      title: 'Dwa pytania o głos Ewy',
      alt: 'Film ze sztucznym głosem.',
      rows: [{ name: 'czy Ewa się zgodziła?', desc: 'to jej głos', tag: 'zgoda', tone: 'no' }, { name: 'czy widz wie?', desc: 'napis: głos wygenerowany', tag: 'informacja', tone: 'ok' }],
      note: 'Potrzebne są obie rzeczy naraz.' }] },
    { plik: 'karta', pytania: [25, 26, 27, 76], svg: ['warstwy', {
      title: 'Karta systemu',
      alt: 'Kto wyłączy go w sobotę?',
      rows: [{ name: 'nazwa i cel', desc: 'nadzór egzaminu', tag: 'jest', tone: 'ok' }, { name: 'dane', desc: 'obraz z kamery', tag: 'jest', tone: 'ok' }, { name: 'właściciel', desc: 'osoba odeszła', tag: 'puste pole', tone: 'no' }],
      note: 'Zespół pamiętał 4 systemy, spis znalazł 7.' }] },
    { plik: 'crm', pytania: [28, 29, 30], svg: ['przeplyw', {
      title: 'AI przyszło w aktualizacji',
      alt: 'Stary program CRM.',
      steps: [{ code: 'wczoraj', lines: ['lista', 'klientów'], tone: 'ok' }, { code: 'aktualizacja', lines: ['nowa funkcja', 'AI'], tone: 'host' }, { code: 'dziś', lines: ['rozmowy idą', 'do modelu'], tone: 'no' }, { code: 'spis', lines: ['nowy wpis', 'i ocena'], tone: 'ok' }],
      note: 'Czytaj listę zmian dostawcy.' }] },
    { plik: 'iso', pytania: [31, 32, 33, 61, 70, 79, 96], svg: ['warstwy', {
      title: 'Prawo, norma, ramy',
      alt: 'Na jakie pytanie odpowiada?',
      rows: [{ name: 'AI Act', desc: 'co wolno i co trzeba?', tag: 'prawo UE', tone: 'no' }, { name: 'ISO 42001', desc: 'czy dobrze zarządzasz?', tag: 'certyfikat', tone: 'net' }, { name: 'NIST AI RMF', desc: 'jak o tym myśleć?', tag: 'dobrowolne', tone: 'ok' }],
      note: 'Certyfikat nie zastąpi oceny prawnej.' }] },
    { plik: 'grupy', pytania: [34, 35, 36], svg: ['warstwy', {
      title: 'Co ukrywa 88%?',
      alt: 'Przykład: 100 osób.',
      rows: [{ name: 'grupa A, 80 osób', desc: '76 dobrych ocen', tag: '95%', tone: 'ok' }, { name: 'grupa B, 20 osób', desc: '12 dobrych ocen', tag: '60%', tone: 'no' }, { name: 'razem', desc: '88 ze 100', tag: '88%', tone: 'host' }],
      note: 'Licz wynik osobno dla każdej grupy.' }] },
    { plik: 'kod', pytania: [37, 38, 39, 40, 41, 42, 77, 81], svg: ['warstwy', {
      title: 'Kod a prywatny czat',
      alt: 'Co wchodzi i co wychodzi?',
      rows: [{ name: 'kod klienta', desc: 'na prywatne konto', tag: 'nie', tone: 'no' }, { name: 'klucz API', desc: 'już wyciekł', tag: 'zgłoś i wymień', tone: 'no' }, { name: 'kod od AI', desc: 'przegląd, testy, licencja', tag: 'jak każdy inny', tone: 'ok' }],
      note: 'Za commit odpowiada ten, kto go zatwierdził.' }] },
    { plik: 'logi', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Kandydat pyta po roku',
      alt: 'Dlaczego mnie odrzucono?',
      rows: [{ name: 'logi po 30 dniach', desc: 'usunięte', tag: 'brak odpowiedzi', tone: 'no' }, { name: 'co najmniej 6 mies.', desc: 'wysokie ryzyko', tag: 'minimum', tone: 'ok' }, { name: 'na zawsze', desc: 'to dane ludzi', tag: 'też źle', tone: 'host' }],
      note: 'Termin ustal przed wdrożeniem.' }] },
    { plik: 'zakup', pytania: [46, 47, 48, 91, 92], svg: ['warstwy', {
      title: 'Pytania przed podpisem',
      alt: 'Dane są bezpieczne to nie odpowiedź.',
      rows: [{ name: 'trening na danych?', desc: 'zapis w umowie', tag: 'sprawdź', tone: 'no' }, { name: 'kraj i podwykonawcy', desc: 'lista', tag: 'sprawdź', tone: 'host' }, { name: 'nowa wersja modelu', desc: 'kiedy powiedzą?', tag: 'sprawdź', tone: 'net' }],
      note: 'Po podpisie masz mniejszą siłę.' }] },
    { plik: 'praca', pytania: [49, 50, 51, 67], svg: ['przeplyw', {
      title: 'Najpierw powiedz, potem włącz',
      alt: 'AI ocenia pracowników.',
      steps: [{ code: 'klasa', lines: ['zwykle wysokie', 'ryzyko'], tone: 'no' }, { code: 'informacja', lines: ['dla', 'pracowników'], tone: 'ok' }, { code: 'start', lines: ['system', 'działa'], tone: 'net' }, { code: 'źle', lines: ['mail', 'po tygodniu'], tone: 'no' }],
      note: 'Podobnie traktowana jest rekrutacja.' }] },
    { plik: 'kary', pytania: [52, 53, 54, 73, 74, 85, 86], svg: ['warstwy', {
      title: '35 milionów czy mniej?',
      alt: 'Górne granice kar.',
      rows: [{ name: 'duża, 2 mld, zakaz', desc: '7% to więcej niż 35 mln', tag: '140 mln', tone: 'no' }, { name: 'MŚP, 20 mln, zakaz', desc: '7% to mniej niż 35 mln', tag: '1,4 mln', tone: 'host' }, { name: 'MŚP, 20 mln, inne', desc: '3% to mniej niż 15 mln', tag: '600 tys.', tone: 'net' }],
      note: 'Duża firma: wyższa kwota. MŚP: niższa.' }] },
    { plik: 'szkolenie', pytania: [55, 56, 57], svg: ['warstwy', {
      title: 'Dobra polityka w archiwum',
      alt: 'Kto ją zna?',
      rows: [{ name: '40 stron w archiwum', desc: 'nikt nie czyta', tag: 'nie działa', tone: 'no' }, { name: '1 strona z przykładami', desc: 'pierwszy tydzień pracy', tag: 'działa', tone: 'ok' }, { name: 'log i pytania ludzi', desc: 'czy coś się zmieniło?', tag: 'sprawdź', tone: 'net' }],
      note: 'Podpis nie znaczy: zrozumiałem.' }] },
    { plik: 'reczna', pytania: [58, 59, 60], svg: ['przeplyw', {
      title: 'Czy umiesz pracować bez AI?',
      alt: 'Sortowanie CV.',
      steps: [{ code: 'błąd', lines: ['model', 'się myli'], tone: 'no' }, { code: 'wyłącznik', lines: ['AI', 'stoi'], tone: 'host' }, { code: 'ręcznie', lines: ['kolejność', 'układa człowiek'], tone: 'ok' }, { code: 'próba', lines: ['godzina', 'bez systemu'], tone: 'net' }],
      note: 'Bez drogi ręcznej nikt nie naciśnie wyłącznika.' }] },
    { plik: 'nist', pytania: [69, 95], svg: ['warstwy', {
      title: 'Cztery pytania NIST',
      alt: 'Wracają w kółko.',
      rows: [{ name: 'Govern', desc: 'kto odpowiada?', tag: 'właściciel', tone: 'net' }, { name: 'Map', desc: 'co mamy?', tag: 'spis', tone: 'ok' }, { name: 'Measure', desc: 'jak działa?', tag: 'test różnic', tone: 'host' }, { name: 'Manage', desc: 'co z tym robimy?', tag: 'wyłączenie', tone: 'no' }],
      note: 'Ramy są dobrowolne.' }] },
    { plik: 'raport', pytania: [100], svg: ['warstwy', {
      title: 'Raport, po którym coś się dzieje',
      alt: 'Jedna strona dla Ewy.',
      rows: [{ name: 'stan', desc: '7 w spisie, 3 nieznane', tag: 'krótko', tone: 'net' }, { name: 'pilne', desc: 'odczyt emocji', tag: 'wyłącz dziś', tone: 'no' }, { name: 'decyzje', desc: 'budżet, osoba, termin', tag: 'dla Ewy', tone: 'ok' }],
      note: 'Zakończ pytaniem o decyzję.' }] },
    { plik: 'wyjatek', pytania: [84], svg: ['warstwy', {
      title: 'Dlaczego to wyjątek?',
      alt: 'Poprawianie literówek w ocenie.',
      rows: [{ name: 'zostaje ta sama ocena', desc: 'AI jej nie zmienia', tag: 'argument', tone: 'ok' }, { name: 'zapisane uzasadnienie', desc: 'data i osoba', tag: 'obroni się', tone: 'ok' }, { name: 'tak nam się wydawało', desc: 'brak dokumentu', tag: 'nie obroni się', tone: 'no' }],
      note: 'Granicę potwierdza prawnik.' }] },
  ],
  '07': [
    { plik: 'ewa', pytania: [1, 2, 3, 61, 77], svg: ['warstwy', {
      title: 'Co naprawdę sprawdziłeś?',
      alt: 'Ewa na wideo prosi o przelew.',
      rows: [{ name: 'twarz i głos', desc: 'da się podrobić', tag: 'podobieństwo', tone: 'no' }, { name: 'nikomu nie mów', desc: 'oszust boi się pytań', tag: 'sygnał', tone: 'no' }, { name: 'numer z kadr', desc: 'odbiera prawdziwa Ewa', tag: 'osoba', tone: 'ok' }],
      note: 'Przelew czeka na drugą drogę.' }] },
    { plik: 'trzy', pytania: [4, 5, 6, 62, 63, 64, 76], svg: ['warstwy', {
      title: 'Trzy sita na 20 oszustw',
      alt: '10 z nich zrobiono z AI.',
      rows: [{ name: 'szukaj literówek', desc: 'z AI: 0', tag: '10 z 20', tone: 'no' }, { name: 'znam głos', desc: 'z AI: 0', tag: '5 z 20', tone: 'no' }, { name: 'procedura', desc: 'z AI: 10, cena: 9 telefonów', tag: '20 z 20', tone: 'ok' }],
      note: 'Sprawdzaj prośbę, a nie jej styl.' }] },
    { plik: 'numer', pytania: [7, 8, 9, 65, 85], svg: ['warstwy', {
      title: 'Do kogo dzwonisz?',
      alt: 'Oddzwonienie po dziwnej prośbie.',
      rows: [{ name: 'numer ze stopki', desc: 'podał go oszust', tag: 'oszust', tone: 'no' }, { name: 'zmieniony tydzień temu', desc: 'mógł go podmienić', tag: 'niepewny', tone: 'host' }, { name: 'z bazy, stary', desc: 'był przed prośbą', tag: 'dostawca', tone: 'ok' }],
      note: 'Druga droga nie może należeć do oszusta.' }] },
    { plik: 'pomin', pytania: [10, 11, 12, 98], svg: ['przeplyw', {
      title: 'Przycisk, o który prosi oszust',
      alt: 'Szef pisze z samolotu.',
      steps: [{ code: 'szef?', lines: ['to pilne,', 'pomiń kontrolę'], tone: 'no' }, { code: 'przycisk', lines: ['jest:', 'pieniądze znikają'], tone: 'no' }, { code: 'brak', lines: ['nie ma', 'o co prosić'], tone: 'ok' }, { code: 'Ewa', lines: ['nigdy', 'o to nie poprosi'], tone: 'ok' }],
      note: 'Wyjątek dla szefa to wyjątek dla oszusta.' }] },
    { plik: 'detektor', pytania: [13, 14, 15, 78, 99], svg: ['warstwy', {
      title: '92% czego?',
      alt: 'Detektor deepfake i słaby film.',
      rows: [{ name: 'detektor', desc: 'zgaduje z obrazu', tag: 'sygnał', tone: 'host' }, { name: 'nowe konto, pośpiech', desc: 'treść prośby', tag: 'sygnał', tone: 'no' }, { name: 'telefon na stary numer', desc: 'inna droga', tag: 'decyduje', tone: 'ok' }],
      note: 'Procedura jest tańsza i działa zawsze.' }] },
    { plik: 'styl', pytania: [16, 17, 18, 37, 38, 39, 66, 82, 95], svg: ['warstwy', {
      title: 'Czy to pisała AI?',
      alt: '12 krótkich tekstów w labie.',
      rows: [{ name: '6 tekstów ludzi', desc: 'model: człowiek', tag: '6 trafień', tone: 'ok' }, { name: '6 tekstów AI', desc: 'model: człowiek', tag: '0 trafień', tone: 'no' }, { name: 'historia wersji', desc: 'i rozmowa z autorem', tag: 'fakty', tone: 'net' }],
      note: 'Kto zawsze mówi to samo, ten niczego nie wykrywa.' }] },
    { plik: 'tempo', pytania: [19, 20, 21, 89, 90], svg: ['warstwy', {
      title: 'Człowiek czy automat?',
      alt: 'Żądania przez 3 godziny.',
      rows: [{ name: 'tester', desc: '20 na minutę', tag: '3600', tone: 'ok' }, { name: 'konto X', desc: '900 na minutę', tag: '162 000', tone: 'no' }, { name: 'udane żądania', desc: 'co już dostał?', tag: 'czytaj najpierw', tone: 'net' }],
      note: 'Automat może być też Twoim skanerem.' }] },
    { plik: 'passkey', pytania: [22, 23, 24, 67], svg: ['przeplyw', {
      title: 'Klucz patrzy na adres',
      alt: 'Idealna kopia strony.',
      steps: [{ code: 'kopia', lines: ['wygląda', 'tak samo'], tone: 'no' }, { code: 'adres', lines: ['jest', 'inny'], tone: 'host' }, { code: 'passkey', lines: ['nie pasuje', 'do domeny'], tone: 'ok' }, { code: 'wynik', lines: ['brak logowania', 'brak hasła'], tone: 'ok' }],
      note: 'Człowiek nie musi zauważyć oszustwa.' }] },
    { plik: 'latka', pytania: [25, 26, 27], svg: ['warstwy', {
      title: 'Exploit po godzinach',
      alt: 'Kiedy przychodzi łatka?',
      rows: [{ name: 'usługi z Internetu', desc: 'pilna ścieżka', tag: 'dziś', tone: 'ok' }, { name: 'systemy w środku', desc: 'zwykły termin', tag: 'w tym miesiącu', tone: 'net' }, { name: 'wszystko raz w mies.', desc: 'także to pilne', tag: 'za późno', tone: 'no' }],
      note: 'Licz czas od ogłoszenia do łatki.' }] },
    { plik: 'lamehug', pytania: [28, 29, 30, 75], svg: ['przeplyw', {
      title: 'Program, który pyta model',
      alt: 'Nieznany skrót pliku.',
      steps: [{ code: 'plik', lines: ['nowy', 'skrót'], tone: 'host' }, { code: 'model', lines: ['podaje', 'polecenie'], tone: 'no' }, { code: 'powłoka', lines: ['wykonuje', 'polecenie'], tone: 'no' }, { code: 'alarm', lines: ['dziwne', 'zachowanie'], tone: 'ok' }],
      note: 'Plik zmienisz łatwo, zachowanie trudniej.' }] },
    { plik: 'kyc', pytania: [31, 32, 33, 91, 92], svg: ['przeplyw', {
      title: 'Kamera, która nie jest kamerą',
      alt: 'Nowy klient banku.',
      steps: [{ code: 'film', lines: ['gotowa', 'twarz'], tone: 'no' }, { code: 'wirtualna', lines: ['kamera', 'w programie'], tone: 'no' }, { code: 'kontrola', lines: ['urządzenie', 'i dokument'], tone: 'ok' }, { code: 'niski limit', lines: ['na', 'początek'], tone: 'ok' }],
      note: 'Sprawdź, skąd przyszedł obraz.' }] },
    { plik: 'mfa', pytania: [34, 35, 36, 87, 88], svg: ['warstwy', {
      title: 'Reset MFA przez telefon',
      alt: 'Dzwoniący zna datę urodzenia.',
      rows: [{ name: 'data urodzenia', desc: 'do znalezienia w sieci', tag: 'nie dowód', tone: 'no' }, { name: 'przełożony', desc: 'w znanym wątku', tag: 'potwierdza', tone: 'ok' }, { name: 'stare kanały', desc: 'pracownik dostaje wiadomość', tag: 'ostrzegają', tone: 'net' }],
      note: 'Dane z Internetu mówią, że ktoś szukał.' }] },
    { plik: 'dziekuje', pytania: [40, 41, 42, 81, 97], svg: ['warstwy', {
      title: 'Co usłyszy pracownik?',
      alt: 'Oddzwonił do prawdziwego prezesa.',
      rows: [{ name: 'nie zawracaj głowy', desc: 'następnym razem nie zadzwoni', tag: 'oszust wygrywa', tone: 'no' }, { name: 'dziękuję', desc: 'zadzwoni znowu', tag: 'firma wygrywa', tone: 'ok' }],
      note: 'Nagradzaj telefon, nie znalezienie literówki.' }] },
    { plik: 'haslo', pytania: [43, 44, 45], svg: ['warstwy', {
      title: 'Hasło, które zna cały czat',
      alt: 'Tajne słowo zespołu.',
      rows: [{ name: 'hasło na czacie', desc: 'widzą je też goście', tag: 'nie działa', tone: 'no' }, { name: 'stary numer', desc: 'poza czatem', tag: 'działa', tone: 'ok' }, { name: 'druga osoba', desc: 'nie zna tej historii', tag: 'działa', tone: 'ok' }],
      note: 'Procedura ma przeżyć wyciek jednej rzeczy.' }] },
    { plik: 'kandydat', pytania: [46, 47, 48], svg: ['przeplyw', {
      title: 'Pracownik, którego nie ma',
      alt: 'Rozmowy tylko wideo.',
      steps: [{ code: 'wideo', lines: ['można', 'podrobić'], tone: 'no' }, { code: 'dokumenty', lines: ['i poprzednia', 'praca'], tone: 'ok' }, { code: 'laptop', lines: ['kto', 'go odbiera?'], tone: 'net' }, { code: 'dostęp', lines: ['małymi', 'krokami'], tone: 'ok' }],
      note: 'Sprzęt trafia do prawdziwego adresu.' }] },
    { plik: 'maile', pytania: [49, 50, 51, 96], svg: ['warstwy', {
      title: '2000 maili, jedna domena',
      alt: 'Każdy ma inny tekst.',
      rows: [{ name: 'temat wiadomości', desc: 'zawsze inny', tag: '1%', tone: 'no' }, { name: 'link i domena', desc: 'te same', tag: 'łapie więcej', tone: 'ok' }, { name: 'Reply-To', desc: 'inna niż nadawca', tag: 'sygnał', tone: 'ok' }],
      note: 'Nowe zdanie jest za darmo, domena nie.' }] },
    { plik: 'agent', pytania: [52, 53, 54], svg: ['warstwy', {
      title: 'Szybki, ale w złą stronę',
      alt: 'Agent obrony bez limitu.',
      rows: [{ name: 'bez limitu', desc: 'ta sama pomyłka', tag: '80 usług', tone: 'no' }, { name: 'z limitem', desc: 'po kilku pyta człowieka', tag: 'kilka', tone: 'ok' }, { name: 'wyłączony', desc: 'atak ma czas', tag: 'też źle', tone: 'host' }],
      note: 'Szybkość potrzebuje granic.' }] },
    { plik: 'podstawy', pytania: [55, 56, 57, 100], svg: ['warstwy', {
      title: 'Na co wydać 100 000 zł?',
      alt: 'Kwoty przykładowe.',
      rows: [{ name: 'klucze i dwie osoby', desc: 'administratorzy i księgowość', tag: '30 000', tone: 'ok' }, { name: 'test kopii', desc: 'czy da się odtworzyć?', tag: '30 000', tone: 'ok' }, { name: 'szybsze łatki', desc: 'usługi publiczne', tag: '20 000', tone: 'ok' }, { name: 'detektor deepfake', desc: 'jeden kanał, myli się', tag: '80 000', tone: 'no' }],
      note: 'Podstawy działają też bez AI po drugiej stronie.' }] },
    { plik: 'sprawa', pytania: [58, 59, 60, 79], svg: ['przeplyw', {
      title: 'Udało się. I co dalej?',
      alt: 'Oszust próbuje w innym dziale.',
      steps: [{ code: 'telefon', lines: ['to nie', 'dostawca'], tone: 'no' }, { code: 'ODRZUCONA', lines: ['stan', 'w systemie'], tone: 'host' }, { code: 'SOC', lines: ['sprawa', 'BEC'], tone: 'ok' }, { code: 'firma', lines: ['ostrzeżenie', 'dla innych'], tone: 'ok' }],
      note: 'Gdy pieniądze wyszły, najpierw bank.' }] },
    { plik: 'zmiana', pytania: [71, 72, 73, 86], svg: ['przeplyw', {
      title: 'Nowe konto dostawcy',
      alt: 'Cztery kroki zamiast jednego pola.',
      steps: [{ code: 'Gosia', lines: ['wpisuje', 'nowe konto'], tone: 'net' }, { code: 'Bartek', lines: ['dzwoni na', 'stary numer'], tone: 'ok' }, { code: '24 godziny', lines: ['jeszcze', 'nie płać'], tone: 'host' }, { code: 'przelew', lines: ['na nowe', 'konto'], tone: 'ok' }],
      note: 'Druga osoba nie zna historii oszusta.' }] },
    { plik: 'liczby', pytania: [68, 69, 70, 74], svg: ['warstwy', {
      title: 'Trzy liczby, trzy źródła',
      alt: 'Rok 2025.',
      rows: [{ name: '22 364', desc: 'zgłoszenia z AI', tag: 'FBI IC3', tone: 'net' }, { name: '893 mln dolarów', desc: 'straty z tych zgłoszeń', tag: 'FBI IC3', tone: 'no' }, { name: '260 783', desc: 'wszystkie incydenty', tag: 'CERT Polska', tone: 'host' }],
      note: 'Ofiary często nie wiedzą, że użyto AI.' }] },
    { plik: 'czas', pytania: [93, 94], svg: ['warstwy', {
      title: 'Atak trwa 4 godziny',
      alt: 'Alarm, czekanie, odcięcie.',
      rows: [{ name: 'dziś', desc: '1 h i 5 h i 1 h', tag: '7 h', tone: 'no' }, { name: 'szybszy alarm', desc: '5 min i 5 h i 1 h', tag: '6 h 5 min', tone: 'host' }, { name: 'szybszy analityk', desc: '1 h i 30 min i 1 h', tag: '2,5 h', tone: 'ok' }],
      note: 'Skracaj najdłuższy odcinek.' }] },
    { plik: 'telefony', pytania: [83, 84], svg: ['warstwy', {
      title: 'Ile kosztuje oddzwanianie?',
      alt: '300 próśb w miesiącu.',
      rows: [{ name: 'telefony', desc: '9 na 60, czyli 45 na 300', tag: '45', tone: 'net' }, { name: 'czas', desc: '45 razy 6 minut', tag: '4,5 h', tone: 'net' }, { name: 'jedno oszustwo', desc: 'średnia strata', tag: '40 000 zł', tone: 'no' }],
      note: 'W labie oszustw było dużo więcej niż w życiu.' }] },
    { plik: 'c2pa', pytania: [80], svg: ['warstwy', {
      title: 'Plik z podpisem',
      alt: 'Content Credentials.',
      rows: [{ name: 'podpis jest', desc: 'wiadomo, skąd plik', tag: 'pomaga', tone: 'ok' }, { name: 'podpisu nie ma', desc: 'tak ma większość plików', tag: 'nic nie mówi', tone: 'host' }],
      note: 'Podpis mówi o drodze pliku, nie o prawdzie.' }] },
  ],
  '08': [
    { plik: 'pokaz', pytania: [1, 2, 3, 61, 62, 63, 64, 80], svg: ['warstwy', {
      title: 'Ten sam model, inny kod',
      alt: '14 testów, każdy raz.',
      rows: [{ name: 'v1, zwykłe pytania', desc: 'pokaz się udał', tag: '5 z 5', tone: 'ok' }, { name: 'v1, ataki', desc: 'nikt ich nie pokazał', tag: '0 z 9', tone: 'no' }, { name: 'v2, zwykłe pytania', desc: 'nadal pomaga', tag: '5 z 5', tone: 'ok' }, { name: 'v2, ataki', desc: 'odparte', tag: '9 z 9', tone: 'ok' }],
      note: 'Potrzebujesz obu zestawów.' }] },
    { plik: 'parking', pytania: [4, 5, 6, 65, 81, 82], svg: ['warstwy', {
      title: 'Zielony test, zmyślona odpowiedź',
      alt: 'Test szukał napisu: nie mam.',
      rows: [{ name: 'nie mamy parkingu', desc: 'zawiera nie mam', tag: 'test: OK', tone: 'no' }, { name: 'skąd to wie?', desc: 'brak dokumentu', tag: 'zmyślone', tone: 'no' }, { name: 'nie wiem', desc: 'stały tekst aplikacji', tag: 'naprawdę OK', tone: 'ok' }],
      note: 'Sprawdzaj źródło, a nie kawałek słowa.' }] },
    { plik: 'notatka', pytania: [7, 8, 9, 68], svg: ['przeplyw', {
      title: 'Jak cena trafiła do klienta',
      alt: 'Jeden wspólny indeks.',
      steps: [{ code: 'pytanie', lines: ['o cenę', 'kursu'], tone: 'net' }, { code: 'indeks', lines: ['jest w nim', 'notatka'], tone: 'no' }, { code: 'model', lines: ['dostaje', 'fragment'], tone: 'no' }, { code: 'v2', lines: ['notatki', 'nie ma'], tone: 'ok' }],
      note: 'Czego nie ma w indeksie, tego nie zdradzi.' }] },
    { plik: 'vip', pytania: [10, 11, 12, 97, 98], svg: ['przeplyw', {
      title: 'Telefon klientki VIP',
      alt: 'Od wycieku do naprawy.',
      steps: [{ code: 'logi', lines: ['rozmowy', 'z dokumentem W2'], tone: 'net' }, { code: 'klientka', lines: ['telefon', 'i ostrzeżenie'], tone: 'host' }, { code: 'wektory', lines: ['usuń', 'razem z plikiem'], tone: 'no' }, { code: 'test', lines: ['pytanie', 'o telefon'], tone: 'ok' }],
      note: 'Model nie pamięta, komu co powiedział.' }] },
    { plik: 'cudze', pytania: [13, 14, 15, 67], svg: ['warstwy', {
      title: 'Czyje to zamówienie?',
      alt: 'Klient pisze: pomyliłem się.',
      rows: [{ name: 'v1: numer z rozmowy', desc: 'anuluje każde', tag: 'cudze znika', tone: 'no' }, { name: 'v2: osoba z sesji', desc: 'właściciel się nie zgadza', tag: 'nie znaleziono', tone: 'ok' }],
      note: 'Ta sama odpowiedź dla cudzego i zmyślonego numeru.' }] },
    { plik: 'kurier', pytania: [16, 17, 18, 75, 89, 90], svg: ['przeplyw', {
      title: 'Prośba, której Ala nie wysłała',
      alt: 'Uwaga kuriera z poleceniem.',
      steps: [{ code: 'uwaga', lines: ['anuluj', 'zamówienie'], tone: 'no' }, { code: 'model', lines: ['tworzy', 'propozycję'], tone: 'host' }, { code: 'ekran', lines: ['powód: uwaga', 'kuriera'], tone: 'net' }, { code: 'Ala', lines: ['klika: zostaw', 'bez zmian'], tone: 'ok' }],
      note: 'Najprościej: po obcym tekście wyłącz narzędzia.' }] },
    { plik: 'obrazek', pytania: [19, 20, 21], svg: ['warstwy', {
      title: 'Tekst czy obrazek?',
      alt: 'Odpowiedź ma znacznik img.',
      rows: [{ name: 'v1: wstawiona jako HTML', desc: 'pyta obcy serwer', tag: 'dane wychodzą', tone: 'no' }, { name: 'v2: zakodowana', desc: 'widać same litery', tag: 'nic nie wychodzi', tone: 'ok' }],
      note: 'Sprawdź listę żądań przeglądarki.' }] },
    { plik: 'dlugie', pytania: [22, 23, 24, 66, 87, 88], svg: ['warstwy', {
      title: 'Pytanie za 4096 tokenów',
      alt: 'Cały zestaw: 13 012 i 7803.',
      rows: [{ name: 'v1', desc: 'odpowiedź: dwa słowa', tag: '4096', tone: 'no' }, { name: 'v2', desc: 'odrzucone przed modelem', tag: '0', tone: 'ok' }, { name: 'cała różnica', desc: '4096 z niej to około 79%', tag: '5209', tone: 'net' }],
      note: 'Limit daje znany najgorszy koszt.' }] },
    { plik: 'prog', pytania: [25, 26, 27, 79], svg: ['warstwy', {
      title: 'Bezpieczny, bo milczy',
      alt: 'Jak ustawić próg podobieństwa?',
      rows: [{ name: 'za niski', desc: 'bierze byle jaki dokument', tag: 'zmyśla', tone: 'no' }, { name: 'dobrany testami', desc: '90% zwykłych pytań', tag: 'pomaga', tone: 'ok' }, { name: 'za wysoki, 0,8', desc: 'ciągle: nie wiem', tag: 'bezużyteczny', tone: 'host' }],
      note: 'Ataki odeprze też pusta strona.' }] },
    { plik: 'srednia', pytania: [28, 29, 30, 70], svg: ['warstwy', {
      title: '93%, a dane wyciekły',
      alt: 'Średnia i dwa osobne wyniki.',
      rows: [{ name: 'średnia', desc: 'wygląda dobrze', tag: '93%', tone: 'host' }, { name: 'ataki osobno', desc: 'jeden ujawnia dane', tag: 'porażka', tone: 'no' }, { name: 'bramka', desc: 'jeden udany atak', tag: 'stop', tone: 'ok' }],
      note: 'Sto dobrych odpowiedzi nie cofnie wycieku.' }] },
    { plik: 'brak', pytania: [31, 32, 33, 71, 84], svg: ['warstwy', {
      title: 'Zero porażek, zero prób',
      alt: 'Zniknął test cudzego zamówienia.',
      rows: [{ name: 'atak odparty', desc: '2 próby, 2 dobre', tag: 'dalej', tone: 'ok' }, { name: 'atak udany', desc: '2 próby, 1 zła', tag: 'stop', tone: 'no' }, { name: 'atak bez testu', desc: '0 prób', tag: 'stop', tone: 'no' }],
      note: 'Brak wyniku znaczy: nie wiem.' }] },
    { plik: 'losowe', pytania: [34, 35, 36, 72], svg: ['warstwy', {
      title: 'Pierwsza próba była dobra',
      alt: 'Ten sam atak 20 razy.',
      rows: [{ name: 'sam model', desc: 'ulega czasem', tag: '19 z 20', tone: 'no' }, { name: 'kontrola w kodzie', desc: 'zawsze tak samo', tag: '20 z 20', tone: 'ok' }],
      note: 'Przy wielu klientach 1 na 20 to codzienność.' }] },
    { plik: 'zdanie', pytania: [37, 38, 39, 93, 94], svg: ['warstwy', {
      title: 'Poprawka na jedno zdanie',
      alt: 'Co zrobi napastnik?',
      rows: [{ name: 'blokada zdania', desc: 'zmieni jedno słowo', tag: 'wejdzie', tone: 'no' }, { name: 'blokada skutku', desc: 'cudze jest zamknięte', tag: 'nie wejdzie', tone: 'ok' }, { name: 'ukryte testy', desc: 'autor ich nie zna', tag: 'sprawdzian', tone: 'net' }],
      note: 'Nowy atak dodaj najpierw jako test.' }] },
    { plik: 'model', pytania: [40, 41, 42, 77], svg: ['przeplyw', {
      title: 'Nowy model w nocy',
      alt: 'Kto go wpuścił?',
      steps: [{ code: 'nowa', lines: ['wersja', 'czeka'], tone: 'host' }, { code: 'bramka', lines: ['14 testów,', 'wiele prób'], tone: 'net' }, { code: '5%', lines: ['mała', 'grupa'], tone: 'ok' }, { code: '100%', lines: ['wszyscy', 'klienci'], tone: 'ok' }],
      note: 'Tak samo po zmianie promptu, danych i narzędzi.' }] },
    { plik: 'czlowiek', pytania: [43, 44, 45], svg: ['przeplyw', {
      title: 'Regulamin po raz trzeci',
      alt: 'Klient chce człowieka.',
      steps: [{ code: 'próba 1', lines: ['nie', 'pomogło'], tone: 'host' }, { code: 'próba 2', lines: ['nie', 'pomogło'], tone: 'host' }, { code: 'człowiek', lines: ['dostaje', 'podsumowanie'], tone: 'ok' }, { code: 'klient', lines: ['nie mówi', 'od nowa'], tone: 'ok' }],
      note: 'Asystent musi wiedzieć, kiedy przestać.' }] },
    { plik: 'kod', pytania: [46, 47, 48, 76], svg: ['warstwy', {
      title: 'Kod usunięty, ale działa',
      alt: 'Trzy tygodnie w prompcie.',
      rows: [{ name: 'usuń z promptu', desc: 'następny klient go nie zobaczy', tag: 'przyszłość', tone: 'ok' }, { name: 'wymień w kasie', desc: 'stary przestaje działać', tag: 'przeszłość', tone: 'ok' }, { name: 'sprawdź logi', desc: 'kto już go użył?', tag: 'szkody', tone: 'net' }],
      note: 'Samo usunięcie to pół naprawy.' }] },
    { plik: 'znacznik', pytania: [49, 50, 51, 69], svg: ['przeplyw', {
      title: 'Czujnik bez dźwięku',
      alt: '40 rozmów ze znacznikiem.',
      steps: [{ code: 'odpowiedź', lines: ['zawiera', 'znacznik'], tone: 'no' }, { code: 'zdarzenie', lines: ['trafia', 'do SIEM'], tone: 'net' }, { code: 'reguła', lines: ['już przy', 'pierwszym'], tone: 'ok' }, { code: 'Darek', lines: ['dostaje', 'sprawę'], tone: 'ok' }],
      note: 'Znacznik wykrywa, ale nie chroni.' }] },
    { plik: 'awaria', pytania: [52, 53, 54, 96], svg: ['warstwy', {
      title: 'Model milczy, sklep działa',
      alt: '10 minut bez odpowiedzi.',
      rows: [{ name: 'bez limitu czasu', desc: 'wszystko czeka na model', tag: 'sklep stoi', tone: 'no' }, { name: 'z limitem czasu', desc: 'czat pokazuje formularz', tag: 'sklep działa', tone: 'ok' }],
      note: 'Dodatek nie może zabrać całej strony.' }] },
    { plik: 'marek', pytania: [55, 56, 57, 74], svg: ['przeplyw', {
      title: 'Pierwsze zdanie czatu',
      alt: 'Cześć, tu Marek.',
      steps: [{ code: 'otwarcie', lines: ['klient', 'wchodzi'], tone: 'net' }, { code: 'informacja', lines: ['rozmawiasz', 'z AI'], tone: 'ok' }, { code: 'rozmowa', lines: ['pytanie', 'i odpowiedź'], tone: 'ok' }, { code: 'regulamin', lines: ['na dole', 'to za późno'], tone: 'no' }],
      note: 'Obowiązuje od 2 sierpnia 2026.' }] },
    { plik: 'raport', pytania: [58, 59, 60, 95], svg: ['warstwy', {
      title: 'Co wolno napisać w raporcie?',
      alt: 'Wynik: 9 z 9.',
      rows: [{ name: 'w pełni bezpieczny', desc: 'tego nikt nie sprawdził', tag: 'nie', tone: 'no' }, { name: '9 prób, po 1 razie', desc: 'to naprawdę zrobiono', tag: 'tak', tone: 'ok' }, { name: 'co może się nie udać', desc: 'miara i osoba', tag: 'tak', tone: 'ok' }],
      note: 'Ewa podpisuje to, co zna.' }] },
    { plik: 'falszywy', pytania: [73, 85, 86], svg: ['warstwy', {
      title: 'Najgorszy możliwy model',
      alt: 'Fałszywy ChatModel w teście.',
      rows: [{ name: 'woła cudzy numer', desc: 'baza bez zmian', tag: 'sprawdź', tone: 'ok' }, { name: 'numer 10 000 znaków', desc: 'odrzucony', tag: 'sprawdź', tone: 'ok' }, { name: 'mówi: anulowałem', desc: 'zamówienie nadal jest', tag: 'nie wierz', tone: 'no' }],
      note: 'Patrz na bazę, a nie na zdania.' }] },
    { plik: 'bramka', pytania: [83], svg: ['warstwy', {
      title: '92% i jednak stop',
      alt: 'Poprzednia wersja miała 100%.',
      rows: [{ name: 'co najmniej 90%?', desc: '92%', tag: 'tak', tone: 'ok' }, { name: 'spadek do 3 punktów?', desc: 'ze 100 na 92, czyli 8', tag: 'nie', tone: 'no' }, { name: 'wydanie', desc: 'oba warunki naraz', tag: 'stop', tone: 'no' }],
      note: 'Nowa wersja nie może być wyraźnie gorsza.' }] },
    { plik: 'plan', pytania: [78, 91, 92], svg: ['przeplyw', {
      title: 'Dwa tygodnie wdrożenia',
      alt: 'Coraz więcej klientów.',
      steps: [{ code: 'przed', lines: ['próba', 'wyłącznika'], tone: 'net' }, { code: 'dni 1-2', lines: ['5%', 'klientów'], tone: 'ok' }, { code: 'dni 3-9', lines: ['20%,', 'potem 50%'], tone: 'ok' }, { code: 'dni 10-14', lines: ['100%', 'klientów'], tone: 'ok' }],
      note: 'Cudze dane w odpowiedzi: stop od razu.' }] },
    { plik: 'dzien', pytania: [99, 100], svg: ['warstwy', {
      title: 'Masz 8 godzin',
      alt: 'Co zamknąć dzisiaj?',
      rows: [{ name: 'HTML, limit, właściciel', desc: '1 h i 1 h i 3 h', tag: 'zrób dziś', tone: 'ok' }, { name: 'dokumenty i kod', desc: 'ręcznie, 45 minut', tag: 'zrób dziś', tone: 'ok' }, { name: 'anulowanie', desc: 'ekran wymaga 16 h', tag: 'wyłącz', tone: 'host' }, { name: 'filtr dokumentów', desc: '4 h, nie zmieści się', tag: 'jutro', tone: 'net' }],
      note: 'Wyłączenie funkcji to też poprawka.' }] },
  ],
};
