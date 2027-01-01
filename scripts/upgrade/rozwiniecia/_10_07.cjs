// 10/07 Listy w DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient może mieć zero, jedno albo sto zamówień. DAO oddaje wtedy listę. Zobaczysz, czemu ta lista nigdy nie powinna być `null`, gdzie ją filtrować i co zrobić, gdy robi się bardzo długa.\n\nPo tej lekcji będziesz umieć:\n\n- napisać odczyt, który zawsze oddaje listę,\n- zbudować bezpieczny warunek `IN` dla wielu wartości,\n- zdecydować, co policzyć w bazie, a co w Javie,\n- uniknąć list, które rosną razem z tabelą.' },
    2: { t: 'Metoda, do której może pasować wiele wierszy, oddaje `List<Order>`. Nic nie pasuje? Oddaje pustą listę.\n\nDzięki temu wywołujący od razu może użyć pętli, `size()` i `isEmpty()`. Nie musi sprawdzać, czy lista w ogóle istnieje.\n\n`Optional` zostaw dla wyniku, który jest najwyżej jeden. Jeśli dziś każde nazwisko w tabeli jest inne, `findByLastName` i tak oddaje listę, bo jutro przyjdzie drugi Nowak.' },
    3: { t: 'Otwierasz skrzynkę, a w niej nie ma listów. Skrzynka nadal jest: możesz zajrzeć, policzyć „zero” i pójść dalej. Gdyby zamiast skrzynki była dziura w ścianie, ręka trafiłaby w pustkę. Tak działa `null`.\n\nJest jeszcze trzeci przypadek: listonosz zachorował i nikt nie sprawdził poczty. Tego nie wolno pokazać jako pustej skrzynki. W programie to awaria bazy, czyli wyjątek.' },
    4: { t: 'Te same trzy czynności, dwa różne skutki. Z pustą listą każda ma sensowny wynik: zero obrotów pętli, rozmiar 0, `isEmpty()` równe `true`. Z `null` każda kończy się wyjątkiem, i to dopiero u wywołującego, więc ślad błędu wskazuje złą klasę:' },
    5: { t: 'Lista powstaje przed pętlą, więc bez wierszy zostaje po prostu pusta. `while` zamiast `if`, bo wierszy może być wiele. `ORDER BY` ustala kolejność, a `catch` rzuca wyjątek, zamiast oddać to, co udało się zebrać. Wypisane kolumny zamiast `*` przywożą tylko potrzebne dane:' },
    6: { t: 'Znak `?` zastępuje jedną wartość. Dla listy potrzeba tylu znaków, ile wartości. Sklejasz same znaki zapytania, a wartości podajesz osobno, więc apostrof w danych niczego nie zepsuje. Pusta lista znaczy „nic nie wybrano”, dlatego metoda kończy się wtedy bez pytania bazy:' },
    7: { t: 'Baza oddaje tylko to, o co pytasz. Lista z `findAll()` przywozi wszystko, a `filter` w Javie wyrzuca większość już po podróży przez sieć. Warunek w `WHERE` może też użyć indeksu.\n\nTo samo dotyczy liczenia: `COUNT` i `SUM` odsyłają jedną liczbę, a `GROUP BY` po jednym wierszu na grupę.' },
    8: { t: 'Lista pokazuje stan z chwili odczytu. Nowe zamówienie w bazie nie pojawi się w niej samo. Usunięcie elementu z listy nie usuwa wiersza z tabeli.\n\nGdy listę oddajesz dalej, `List.copyOf(result)` zablokuje przypadkowe zmiany. Próba `add` albo `remove` skończy się wyjątkiem `UnsupportedOperationException`. Taka kopia nie przyjmuje też `null` w środku.' },
    9: { t: '- Strona z tabelą: 20 wierszy i przycisk „dalej”.\n- API: `GET /zamowienia?status=nowe` oddaje `[]`, gdy nic nie pasuje.\n- Raport: `GROUP BY` w bazie zamiast liczenia w Javie.\n- Grupy pełnych obiektów: `Collectors.groupingBy(Order::status)` na pobranej liście.\n- Słownik, np. kategorie: lista zapamiętana w programie i czyszczona po każdej zmianie.\n- Spring Data: `List<Order> findByStatus(Status status)`.' },
    10: { t: '- `null` zamiast pustej listy.\n- Brak `ORDER BY`: kolejność zmienia się bez ostrzeżenia.\n- `findAll()` na tabeli, która rośnie.\n- `JOIN` z drugą tabelą: jeden klient pojawia się trzy razy.\n- Pusta lista w `catch`: awaria udaje brak danych.\n- `NOT IN` i pusta kolumna: wiersze z `NULL` znikają z wyniku.\n- `list.remove(…)` w środku pętli `for`: zwykle `ConcurrentModificationException`, a czasem ciche pominięcie elementu.' },
    11: { t: 'Pierwszy klient bez zamówień zobaczy błąd, i to w klasie, która tylko przeszła po liście. Drugi fragment działa, ale przywozi całą tabelę dla kilku wierszy. W teście na dziesięciu zamówieniach oba wyglądają dobrze, a kłopot wychodzi dopiero u nowego klienta i na dużej tabeli:' },
    12: { t: 'Zawsze lista, zawsze ta sama kolejność i najwyżej tyle, ile trzeba. Granicę podaje wywołujący, ale usługa powinna ją obciąć, np. do 100, żeby nikt nie poprosił o milion wierszy:' },
    13: { t: '- Najwyżej jeden wynik: `Optional`.\n- Wiele wyników: `List`, może być pusta.\n- Tylko liczba lub suma: `COUNT`, `SUM`.\n- Miliony wierszy do pliku: czytaj po jednym, bez listy.\n- Mały słownik, np. kraje: `findAll()` jest w porządku.\n- Warunek, którego nie da się zapisać w SQL: filtruj w Javie, ale najpierw zawęź wynik w bazie.' },
    14: { t: 'Metoda dla wielu wyników oddaje listę, a przy braku wyników pustą. Dodaj `ORDER BY` i granicę. Filtruj, licz i sumuj w bazie. Dla wielu wartości buduj tyle znaków `?`, ile ich jest. Pamiętaj, że lista to zdjęcie z chwili odczytu, a pusta lista po awarii to kłamstwo.' },
  },
  o: {
    1: { D: 'Wyjątek „brak zamówień”, żeby przerwać pętlę' },
    7: { A: 'Wypisze 1' },
    8: { D: '2 3' },
    14: { C: 'OptionalInt.empty' },
    16: { C: 'findAll() z LIMIT 300, a potem filter', D: 'findById() dla każdego numeru od 1 do 100 000' },
    17: { B: 'Tak, bo lista zajmie całe połączenie', C: 'Nie, ale każdy odczyt musi mieć własną transakcję' },
    18: { D: 'Tak, jeśli wiersze dodano jednym INSERT' },
    19: { B: 'Czy strona ma parzysty rozmiar', D: 'Czy COUNT(*) ma ten sam warunek' },
    21: { A: 'Baza potraktuje wartości jak nazwy kolumn', C: 'Zapytanie będzie działać tylko dla jednego stanu' },
    22: { D: 'Zapytanie odda najwyżej 1000 wierszy bez błędu' },
    24: { A: 'Rekordy stracą wartości po zamknięciu połączenia', C: 'Zablokuje zapisy innym programom', D: 'Zajmie jedno połączenie z puli' },
    25: { C: 'Lista z catch nie przejdzie przez pętlę for' },
    27: { D: 'Z MAX(nr) minus MIN(nr)' },
    28: { D: 'Wołać COUNT(*) w osobnym wątku' },
    29: { B: 'OFFSET zakłada blokadę na milion wierszy' },
    30: { D: 'User, a przy wielu wynikach wyjątek' },
    31: { B: 'Deadlock: dwa zapytania czekają na siebie', D: 'Brudny odczyt' },
    32: { C: 'Pobierać kolumny po jednej, w osobnych zapytaniach', D: 'Podzielić tabelę na 15 mniejszych' },
    33: { C: 'findAll() z większą pamięcią programu' },
    34: { A: 'Nic, strumień zamyka się po ostatnim elemencie', D: 'Zamienić go na listę, a potem zamknąć DAO' },
    36: { A: 'assertFalse(result.isEmpty())', C: 'assertNotNull(result), bo to najważniejsze' },
    37: { A: 'Tylko pierwszy i ostatni element' },
    39: { D: 'Gdy kolumna nie ma indeksu' },
    40: { C: 'Brak indeksu na kolumnie z imieniem', D: 'Łukasz ma na początku spację' },
    41: { B: 'Tablica, bo ma stałą kolejność', C: 'Iterator<Order>, bo pamięta pozycję' },
    43: { D: 'Nie, sterownik sam zatrzyma się po 1000 wierszach' },
    44: { A: 'O niczym, bo LIMIT nie wpływa na sumy', C: 'Uruchomić zapytanie drugi raz bez ORDER BY', D: 'Zwiększyć limit przy każdym odczycie' },
    45: { B: 'DISTINCT zawsze gubi wiersze z NULL' },
    46: { B: '365, po jednym na dzień, i sumowanie w Javie', D: '12, ale uruchomionych w 12 wątkach' },
    47: { D: 'COUNT oddaje dla niej NULL, a JDBC pomija NULL' },
    48: { D: 'findAll() i filtry w usłudze' },
    50: { D: 'Drugie nie przyjmuje rekordów' },
    52: { D: 'DISTINCT telefon' },
    53: { A: 'size() == 0, bo isEmpty() nie rozpoznaje null', C: 'Żadne, trzeba porównać z List.of()' },
    54: { D: 'W Controllerze, przez usunięcie cudzych z listy' },
    56: { C: 'DELETE wszystkich i INSERT z nowym statusem', D: 'Zmiana obiektów w liście i commit()' },
    57: { C: 'Tylko to, czy pętla ruszy od początku' },
    58: { D: 'Znajdzie tylko te, w których sql jest pierwsze' },
    59: { D: 'Wyjątek, bo parametr nie może być null' },
    60: { D: 'Gdy wyników może być więcej niż tysiąc' },
    61: { A: 'Gdy pokazujesz wiersze po kolei na stronie', C: 'Gdy ważna jest kolejność z ORDER BY' },
    62: { B: 'Mapa nie przyjmuje rekordów jako wartości', D: 'W jednym z wierszy brakuje numeru' },
    63: { D: 'Procent na końcu wyłącza sortowanie' },
    66: { A: 'Na ORDER BY', B: 'Na rozmiar listy po toList()', D: 'Na wersję sterownika' },
    67: { C: 'Znajdzie go, ale odda bez spacji', D: 'Zgłosi błąd: różna długość tekstów' },
    68: { D: 'Tylko gdy wątki czytają ją po kolei' },
    69: { B: 'subList kopiuje 20 elementów, a oryginał znika' },
    73: { B: 'Tyle, ile mieści fetchSize' },
    74: { B: 'Zamienić na 5 i nic nie mówić', D: 'Oddać wszystkie wiersze, bo minus znaczy „bez granicy”' },
    75: { B: 'Czy lista jest typu ArrayList', C: 'Czy lista ma mniej niż 100 elementów', D: 'Czy lista jest posortowana' },
    76: { D: 'SELECT dzial FROM osoby GROUP BY id' },
    77: { B: 'Dodać fetchSize równe 1', C: 'Zmienić ArrayList na LinkedList' },
    78: { B: 'Odmówi zapytania, bo indeks jest zbyt duży', D: 'Zbuduje dla niego drugi indeks' },
    80: { C: 'Oddać List<Map<String, Object>>', D: 'Oddać ResultSet, bo zna nazwy kolumn' },
    81: { A: 'JOIN bez warunku, bo łączy wszystkie wiersze' },
    84: { A: 'Tak, bo pusta lista oznacza złe WHERE', C: 'Tak, jako ERROR, żeby ktoś to sprawdził', D: 'Nie, bo log nie przyjmuje list' },
    85: { B: 'Zatrzymają raport do czasu ich odczytania', C: 'Trafią do bazy dopiero po raporcie' },
    86: { A: 'SUM pomija wiersze bez indeksu', B: 'ORDER BY zmienił liczbę wierszy' },
    87: { D: 'Zamienić forEach na map i nic nie zbierać' },
    88: { A: 'Pustą tabelę, tak samo jak dla []', D: 'Zdanie „brak danych” z serwera' },
    89: { B: 'Zrobić pole items typu ArrayList', C: 'Dodać komentarz, że listy nie wolno zmieniać' },
    90: { D: 'findNewest() z LIMIT 1' },
    91: { C: 'Założyć, że brakuje ostatniego numeru', D: 'Dodać ORDER BY i spojrzeć na pierwszy wiersz' },
    92: { D: 'Zawsze w kolejności dodania do tabeli' },
    93: { B: 'Transakcja sama zatwierdzi się po minucie', C: 'Zapis po odczycie wymaga nowego połączenia' },
    95: { C: 'Pustą stronę, bo OFFSET straci ważność', D: 'Nowe zamówienie, bo jest najnowsze' },
    96: { C: 'Nic, bo usługa zapyta drugi raz', D: 'Program pokaże komunikat o awarii bazy' },
    98: { A: 'Gdy potrzebujesz tylko liczb w grupach', D: 'Zawsze, bo groupingBy jest krótsze niż GROUP BY' },
    99: { C: 'Pobiera wszystko, a filtruje usługa' },
  },
  w: {
    1: 'Pętla, size() i isEmpty() działają wtedy od razu, bez dodatkowego if. Brak zamówień to zwykła sytuacja nowego klienta, a nie awaria, więc wyjątek też nie pasuje. null zmusiłby każdego do pamiętania o sprawdzeniu.',
    2: 'Nikt nie ma stanu „zwrot”, więc next() od razu oddało false i pętla nie dodała niczego. Lista powstała jednak wcześniej, więc istnieje i ma rozmiar 0. Tak naturalnie wychodzi pusta lista zamiast null.',
    3: 'Pętla for woła na liście iterator(), a na null nie da się niczego zawołać. Program kończy się, zanim dojdzie do „koniec”. Z pustą listą pętla wykonałaby się zero razy i napis by się pojawił.',
    4: 'WHERE zostawiło dwa nowe zamówienia, a ORDER BY nr ustawiło je według numeru. Numer 2 ma stan „wysłane”, więc nigdy nie opuścił bazy. Bez ORDER BY wynik zwykle byłby ten sam, ale nic by tego nie gwarantowało.',
    5: 'Najpierw działa sortowanie, a dopiero potem LIMIT. DESC zaczyna od największego numeru, więc zostają 3 i 2, w tej kolejności. Tak pobiera się „ostatnie dwa zamówienia”.',
    6: 'OFFSET 10 pomija więcej wierszy, niż jest w tabeli, więc nie zostaje żaden. Strona poza końcem to pusta lista, a nie wyjątek, dlatego przycisk „dalej” nie musi się jej bać.',
    7: 'List.copyOf() daje listę tylko do odczytu i remove rzuca wyjątek, zanim program dojdzie do println. Chroni to przed zmianą z zewnątrz. Gdy chcesz zmieniać, zrób new ArrayList<>(lista).',
    8: 'Lista powstała przed usunięciem i sama się nie zmieni, więc ma 3 elementy, a tabela już tylko 2 wiersze. To dwa osobne miejsca. Aktualny stan pokaże dopiero nowe zapytanie.',
    9: 'JOIN daje wiersz na każdą parę klient i zamówienie, a Anna ma dwie takie pary. Do pytania „kto kupił” lepsze jest EXISTS, bo sprawdza klienta raz. DISTINCT też pomoże, ale dopiero po utworzeniu powtórek.',
    10: 'Dla NULL wynik porównania jest nieznany, więc wiersz 2 odpada, choć jego stan nie jest ani „nowe”, ani „wysłane”. Wiersze 1 i 3 są na liście wykluczonych. Dopisz OR status IS NULL, jeśli puste też chcesz widzieć.',
    11: 'nCopies robi listę z trzema znakami, a join łączy je przecinkiem. Powstaje sam szkielet zapytania. Wartości wstawiasz potem przez setString, więc apostrof w stanie niczego nie zepsuje.',
    12: 'Jeden znak ? to jedna wartość, więc baza szukała stanu o nazwie „nowe, wysłane”. Takiego nie ma i nikt nie zgłosił błędu, dlatego ta pomyłka bywa trudna do zauważenia. Każda wartość potrzebuje własnego znaku.',
    13: 'Pętla przy następnym kroku zauważa, że ktoś zmienił listę. Uwaga: gdy usuniesz przedostatni element, wyjątku nie ma, a ostatni zostaje po cichu pominięty. Użyj removeIf albo zbuduj nową listę.',
    14: 'Suma zaczyna od zera i nie ma czego dodać, więc zostaje 0. Baza zachowuje się inaczej: SUM bez wierszy oddaje NULL, dlatego tam piszesz COALESCE(SUM(kwota), 0).',
    15: 'Średniej z niczego nie ma, bo trzeba by dzielić przez zero, więc wynik jest pusty. 0.0 mogłoby oznaczać prawdziwą, bardzo niską średnią. Suma jest inna: dla pustej listy ma sensowną wartość 0.',
    16: 'Baza oddaje tylko pasujące wiersze, a z indeksem nie musi nawet czytać reszty. LIMIT 300 przed filtrem byłby pomyłką: weźmie pierwsze 300 zamówień, a nie 300 nowych.',
    17: 'Kłopotem jest tabela, która rośnie. Mały słownik spokojnie zmieści się w pamięci, a że prawie się nie zmienia, wynik można zapamiętać i odświeżać np. raz dziennie albo po każdej zmianie.',
    18: 'Baza oddaje wiersze tak, jak jej wygodnie, a mała tabela tylko udaje porządek. Klucz główny pilnuje różnych numerów, nie kolejności wyniku. Wystarczy UPDATE, nowy indeks albo większa tabela. Napisz ORDER BY.',
    19: 'Przy tej samej dacie baza może za każdym razem ustawić wiersze inaczej, więc jeden trafi na dwie strony, a inny na żadną. ORDER BY data, id rozstrzyga remis zawsze tak samo.',
    20: 'Nic nie wybrano, więc nic nie pasuje, a zapytanie jest zbędne. IN () w wielu bazach to błąd składni, choć H2 je przyjmuje. Pominięcie warunku pokazałoby całą tabelę, czyli dużo za dużo.',
    21: 'Apostrof w wartości zamyka tekst, a dalszy ciąg baza czyta jak polecenie. Kto poda \') OR 1=1 --, zobaczy wszystko. Sklejaj tylko znaki zapytania, a wartości podawaj przez set….',
    22: 'PostgreSQL ma w protokole limit 65 535 parametrów, a Oracle długo pozwalał na 1000 w jednej liście. Dziel numery na porcje i łącz wyniki. Przy bardzo dużych listach pomaga tabela tymczasowa i JOIN.',
    23: 'Lista to dane w pamięci Twojego programu i o bazie nic nie wie, więc commit() też nic tu nie zmieni. Wiersz usuwa dopiero DELETE. Mylić może Hibernate, który śledzi niektóre listy.',
    24: 'Lista to zdjęcie z rana: nowe zamówienia się nie pojawią, a usunięte zostaną. Nie trzyma za to ani blokady, ani połączenia. Zapamiętuj tylko z czasem ważności albo czyść po zmianie.',
    25: 'Klient zobaczy „nie masz zamówień”, a administrator nie dostanie żadnego sygnału. Rzuć wyjątek z przyczyną. Pustą listę zostaw dla sytuacji, gdy naprawdę sprawdzono i nic nie ma.',
    26: 'Pytanie było dobre, a odpowiedź to zero elementów. Klient przejdzie po pustej tablicy zwykłą pętlą. 404 oznacza, że nie ma takiego adresu albo konkretnego zamówienia, a tu lista istnieje.',
    27: 'Lista ma tylko 20 wierszy strony, więc jej rozmiar nic nie mówi o całości, a numery mają dziury. Warunek w obu zapytaniach musi być identyczny, inaczej licznik nie zgodzi się z tym, co widać.',
    28: 'Pytasz o 21 wierszy, pokazujesz 20, a obecność ostatniego mówi, że jest dalej. Kosztuje to prawie nic. COUNT w osobnym wątku nadal liczyłby wszystko, tylko w tle.',
    29: 'Baza musi znaleźć i policzyć milion wierszy, żeby wiedzieć, od którego zacząć, a potem je porzuca. Szybsze jest WHERE id > ostatni ORDER BY id LIMIT 20, bo z indeksem od razu trafia we właściwe miejsce.',
    30: 'Liczy się to, na co pozwala tabela, a nie to, co w niej akurat jest. Nazwisko nie ma UNIQUE, więc jutro mogą być dwie takie osoby. Optional zgubiłby wtedy jedną, a wyjątek zatrzymałby program bez powodu.',
    31: 'Jedno zapytanie po listę i po jednym na każdy element. Przy dziesięciu zamówieniach nikt tego nie zauważy, przy tysiącu strona stoi. Weź klientów jednym zapytaniem z IN albo od razu przez JOIN.',
    32: 'Mniej danych jedzie przez sieć i mniej pól trzeba utrzymywać. Mały rekord, np. OrderListItem, mówi też wprost, czego potrzebuje lista. Pełny obiekt zostaw dla widoku jednego zamówienia.',
    33: 'W pamięci jest wtedy tylko mała porcja, więc rozmiar tabeli nie ma znaczenia. Większa pamięć tylko odsunie kłopot do następnego roku. Ustaw fetchSize, a w PostgreSQL wyłącz też autocommit, bo inaczej go pominie.',
    34: 'Strumień czyta z otwartego wyniku, więc trzyma polecenie i połączenie, dopóki go nie zamkniesz. Dojście do końca nie wystarczy. Użyj try (var s = dao.stream()). List jest prostsza, gdy danych jest mało.',
    35: 'Remis nie ma ustalonej kolejności, więc baza raz odda jedno zamówienie pierwsze, raz drugie. Drugi warunek usuwa przypadek z testu i z programu. Porównywanie samego rozmiaru ukryłoby kłopot.',
    36: 'Jedno porównanie sprawdza liczbę, kolejność i każde pole, bo rekordy mają equals. Sprawdzenie „nie pusta” przejdzie także dla złych osób. Gdy test zawiedzie, w komunikacie zobaczysz obie listy.',
    37: 'Zbiory porównują zawartość bez kolejności. Uwaga: zbiór gubi powtórki, więc gdy są możliwe, lepiej posortować obie listy tak samo. Sam rozmiar nie zauważy, że wróciły inne wiersze.',
    38: 'Przy samych pasujących lista wygląda dobrze nawet bez warunku. Dopiero obcy wiersz w wyniku zdradzi brak WHERE. Dodaj też wiersz z pustą kolumną, bo NULL zachowuje się inaczej niż reszta.',
    39: 'Gdy cała lista jest już w pamięci, drugie zapytanie tylko po inną kolejność się nie opłaca. Przy jednej stronie z miliona Java ustawi jedynie te 20 wierszy, a nie całość, i wynik będzie zły.',
    40: 'Litera Ł ma kod większy niż wszystkie litery od A do Z, więc zwykłe porównanie daje Anna, Lena, Zenon, Łukasz. W Javie użyj Collator.getInstance(…) z polskim językiem, a w bazie odpowiedniego porównywania (collation).',
    41: 'Lista ma wygodne metody i może być tylko do odczytu, a element tablicy zawsze da się podmienić. Możesz też zmienić rodzaj listy w środku, a wywołujący nic nie zauważy. Obie zachowują kolejność.',
    42: 'Wywołujący zna tylko umowę List, więc raz oddasz ArrayList, a raz List.copyOf() i nikt nie musi poprawiać kodu. Typ zmiennej nie zmienia zużycia pamięci, bo obiekt jest ten sam.',
    43: 'Dziś 200 wierszy, za dwa lata 2 miliony, a ten sam kod nagle zabiera całą pamięć. JDBC domyślnie nie ma żadnej granicy. Dla słownika, który nie rośnie, findAll() bez limitu jest w porządku.',
    44: 'Użytkownik widzi 1000 wierszy i myśli, że to wszystko, a suma policzona z uciętej listy jest po cichu za mała. Pokaż „pierwsze 1000 z…” albo pozwól zawęzić wyszukiwanie. Sumy licz osobnym SUM.',
    45: 'Baza najpierw tworzy powtórki, potem je porównuje i usuwa, więc pracuje dwa razy. Gdy pytasz „kto ma choć jedno zamówienie”, EXISTS mówi to wprost i kończy na pierwszym trafieniu.',
    46: 'Baza policzy wszystkie grupy w jednym przejściu, a wróci najwyżej 12 wierszy. Wątki tylko podniosłyby liczbę zajętych połączeń. Miesiące bez sprzedaży nie wrócą, więc uzupełnij je zerem w Javie.',
    47: 'Grupa powstaje z wierszy, a żaden wiersz nie ma stanu „zwrot”, więc nie ma czego policzyć. Zacznij od pełnej listy stanów: mapa z zerami w Javie albo LEFT JOIN do słownika stanów.',
    48: 'Cztery opcjonalne filtry to już 16 kombinacji, a metoda na każdą jest nie do utrzymania. Obiekt filtra ma pola, które mogą być puste, a DAO dokłada warunki tylko dla podanych.',
    49: 'Strumień zużywa się przy pierwszym użyciu, a drugie rzuca IllegalStateException: „stream has already been operated upon or closed”. Lista przechowuje elementy, więc może dać nowy strumień za każdym razem.',
    50: 'stream().toList() daje listę tylko do odczytu, a przy add rzuci wyjątek. Collectors.toList() dziś oddaje ArrayList, ale tego nie obiecuje. Gdy chcesz zmieniać, napisz to wprost: new ArrayList<>(…).',
    51: 'copyOf i List.of nie przyjmują null, choć stream().toList() go przepuści. Zdarza się to przy liście telefonów, gdy ktoś nie podał numeru. Lepiej odfiltrować puste w zapytaniu.',
    52: 'Puste numery odpadną już w bazie, więc nie jadą przez sieć i nie psują listy. DISTINCT usunąłby powtórki, ale jedno NULL i tak by zostało. Porównanie = NULL nie zadziała, potrzebne jest IS NOT NULL.',
    53: 'Obie odpowiedzi są takie same, a isEmpty() czyta się jak zdanie. Żadna nie chroni przed null, dlatego DAO nigdy go nie oddaje. Dla strony ważniejsze jest zdanie „nie masz jeszcze zamówień” niż pusta tabela.',
    54: 'Cudze dane nie powinny w ogóle opuścić bazy. Ukryte na stronie widać w narzędziach przeglądarki, a filtr w Javie łatwo pominąć w następnej metodzie. Numer klienta bierz z zalogowanej sesji, a nie z adresu.',
    55: 'Pierwsze zapytanie daje zamówienia, drugie pozycje przez WHERE nr IN (…), a mapa łączy je po numerze. Liczba zapytań nie zależy wtedy od liczby zamówień. To temat następnej lekcji.',
    56: 'Jedno polecenie to jedna podróż do bazy i nie pominie wiersza dodanego w międzyczasie, jeśli pasuje do warunku. Zmiana obiektów w liście nie dotyka tabeli, a DELETE z INSERT nadałby nowe numery.',
    57: 'Baza nie zgadnie, czy zmiany są jedną sprawą. Transakcja daje „wszystko albo nic”, a try w środku pętli raport z odrzuconymi. Bez decyzji dostaniesz przypadek: 59 zapisanych i 41 nietkniętych.',
    58: 'LIKE szuka kawałka tekstu, więc „nosql” też pasuje, a procent na początku wyłącza zwykły indeks. Lista wartości w jednej kolumnie to kłopot. Tagi trzymaj w osobnej tabeli, po jednym w wierszu.',
    59: 'Nic nie jest równe NULL, nawet pusta kolumna, więc żaden wiersz nie pasuje i nie ma też wyjątku. Dla pustych potrzebne jest IS NULL. Metoda może od razu odrzucić null, żeby błąd wywołującego nie zniknął.',
    60: 'Przykładem jest zbiór uprawnień: ważne jest contains(), a nie kolejność. Typ Set mówi też wywołującemu, że powtórek nie będzie. Gdy kolejność z ORDER BY ma znaczenie, oddaj listę.',
    61: 'Szukanie w liście przegląda ją od początku, a mapa trafia od razu. Przy tysiącu zamówień i tysiącu klientów to różnica między milionem porównań a tysiącem. Do pokazywania po kolei wystarczy lista.',
    62: 'toMap wymaga różnych kluczy i przy powtórce zgłasza „Duplicate key”. Miasto powtarza się naturalnie, więc użyj groupingBy, które zbierze osoby w listy. Na małych danych testowych błąd może się nie pokazać.',
    63: 'Indeks jest ułożony od pierwszej litery, jak słownik, a przy %an% początek jest nieznany, więc baza czyta wszystko. Szukaj od początku słowa, czyli an%, albo użyj wyszukiwania pełnotekstowego.',
    64: 'Jedno zapomnienie to NullPointerException u klienta, a pusta lista nie wymaga pamiętania. Kompilator nie pomoże, bo null pasuje do typu List. Dopowiedz, że awaria to co innego i wymaga wyjątku.',
    65: 'Powód: mniej danych w sieci i możliwość użycia indeksu. Wyjątkiem jest mała lista, którą i tak już masz w pamięci, albo warunek, którego nie da się zapisać w SQL. Sama wygoda zapisu to za mało.',
    66: 'Częste powody: inna baza w ustawieniach, spacja albo inna wielkość liter w wartości, dane bez commit w konsoli. ORDER BY nigdy nie zmienia liczby wierszy. Zapisz w logu adres bazy i parametry.',
    67: 'Dla VARCHAR spacja jest zwykłym znakiem, więc teksty są różne. W naszej próbie H2 znalazło tylko wiersz bez spacji. Typ CHAR może dopełniać spacjami i porównywać inaczej. Czyść dane przy zapisie: strip().',
    68: 'Niezmiennych danych nikt nie popsuje, więc wątki mogą czytać je naraz bez żadnej ochrony. Zwykła ArrayList w czasie zmiany może zgubić element albo rzucić wyjątek. Sprawdź też, czy pola rekordów są niezmienne.',
    69: 'subList to widok na oryginał, a nie kopia, więc trzyma całe 100 000 elementów. W pamięci podręcznej oznacza to cichy wyciek. Zrób List.copyOf(list.subList(0, 20)), a duża lista będzie mogła zniknąć.',
    70: 'Tekst warunków pochodzi z kodu, a wartości idą przez znaki zapytania, więc wstrzyknięcie jest niemożliwe. Pusty tekst jako filtr szukałby osób z pustym miastem, a nie wszystkich.',
    71: 'Kolumna stoi po lewej stronie sama, więc baza może użyć indeksu i przejść od podanej daty. Funkcja na kolumnie każe policzyć ją dla każdego wiersza. Datę policz wcześniej w Javie i podaj jako parametr.',
    72: 'Data bez godziny oznacza północ, czyli początek 31 grudnia. W naszej próbie wiersz z 10:00 tego dnia wypadł z wyniku. Pisz: >= 1 grudnia i < 1 stycznia, wtedy cały ostatni dzień się mieści.',
    73: 'Bez górnej granicy ktoś wpisze size=10000000 i zajmie całą pamięć. Obetnij do ustalonego limitu, np. 100. fetchSize to co innego: mówi, ile wierszy sterownik przywozi na raz, a nie ile pokazujesz.',
    74: 'H2 rzuca przy ujemnym LIMIT wyjątek, a inne bazy mogą zachować się inaczej. Sprawdź liczby przed zapytaniem, wtedy użytkownik dostanie jasną odpowiedź zamiast 500. Zgadywanie, że chodziło o 5, ukryje błąd.',
    75: 'Na pustej liście get(0) rzuca wyjątek o indeksie poza zakresem, a lista klienta bez zamówień to codzienność. stream().findFirst() odda Optional i zmusi do decyzji, co przy braku.',
    76: 'DISTINCT zostawia każdą nazwę raz, a ORDER BY ustala kolejność. Wersja z COUNT bez GROUP BY nie zadziała. Jeszcze lepiej mieć osobną tabelę działów, bo dział bez osób też istnieje.',
    77: 'Trzy sekundy znikają w bazie, więc tam szukaj przyczyny. Plan pokaże, czy czyta całą tabelę. Pamięć podręczna ukryje kłopot i doda nowy: stare dane. Rodzaj listy w Javie nie ma tu znaczenia.',
    78: 'Indeks pomaga, gdy wybierasz małą część. Dla 95% wierszy skakanie między indeksem a tabelą kosztuje więcej niż przeczytanie jej po kolei. Dla rzadkiego „nowe” ten sam indeks zadziała świetnie.',
    79: 'Pole static jest jedno dla całego programu, więc pierwszy odczyt zobaczą wszyscy, także to, czego nie powinni. Wspólna pamięć wymaga klucza, czyli czyje to dane, i czasu ważności.',
    80: 'order.amount() mówi więcej niż wiersz[2], a kompilator pilnuje typów i literówek. Mapa z nazwami kolumn jest czytelniejsza niż tablica, ale o pomyłce w nazwie dowiesz się dopiero po uruchomieniu.',
    81: 'UNION ALL skleja oba wyniki tak, jak są. UNION dodatkowo usuwa powtórki, co kosztuje i może zgubić dwa takie same wiersze, np. dwie równe wpłaty. INTERSECT oddaje tylko część wspólną.',
    82: 'List.of() jest niezmienna, więc addAll rzuca wyjątek, nawet gdy b jest krótka. Kompilator nie ostrzeże, bo typ to nadal List. Zacznij od new ArrayList<>(a), a potem dodaj b.',
    83: 'Listy porównują elementy parami, od pierwszego, więc liczy się i zawartość, i kolejność. Rekordy mają equals od razu. Dla zwykłych klas bez equals porównałbyś adresy w pamięci i dostał false.',
    84: 'Brak zamówień nowego klienta to norma, a wpis przy każdym zasypałby log. Brak krajów w słowniku to sygnał kłopotu, bo ten wynik powinien być zawsze. Zdecyduj więc osobno dla każdej metody.',
    85: 'Lista to zdjęcie z 23:00, a zamówienia trafiają do bazy normalnie, tylko raport ich nie widzi. Zapisz w nim „stan na 23:00”, a następny niech zacznie dokładnie od tej chwili. Nic wtedy nie zginie.',
    86: 'Każde zapytanie widzi stan ze swojej chwili, a między nimi ktoś zapisał zamówienie. Policz sumę z pobranej listy albo wykonaj oba w transakcji REPEATABLE READ, która pokaże im ten sam stan.',
    87: 'Lambda może użyć zmiennej lokalnej, ale nie może jej zmieniać. mapToInt(…).sum() liczy bez takiej zmiennej. Pole static uciszyłoby kompilator, lecz dwie prośby naraz pomieszałyby sumy. Zwykła pętla for też jest dobra.',
    88: 'JavaScript na null nie ma ani length, ani map, więc strona się zatrzyma. Dla [] pokazałaby po prostu pustą tabelę. Zasada „nigdy null zamiast listy” chroni też kod po drugiej stronie sieci.',
    89: 'copyOf rzuci wyjątek dla null już przy tworzeniu i zrobi niezmienną kopię, więc późniejsza zmiana oryginału nie dotrze do koszyka. Samo pole final chroni tylko przed podmianą listy, a nie jej zawartości.',
    90: 'Zaległych zamówień może być zero albo setki, więc potrzebna jest lista. Numer i adres z UNIQUE pasują do jednego wiersza, a najnowsze wybierasz jedno, choć i jego może nie być.',
    91: 'Zbiór podanych minus zbiór znalezionych daje brakujące. Baza sama o braku nie powie, bo IN pyta „które z tych masz”. Sprawdź to przed zapisem, inaczej jedna pozycja zniknie z zamówienia po cichu.',
    92: 'IN sprawdza tylko przynależność i nie mówi nic o kolejności. Gdy chcesz tej z listy, włóż wynik do mapy id → obiekt i przejdź po swojej liście numerów. Do zwykłego porządku wystarczy ORDER BY.',
    93: 'Przez tę minutę ktoś inny mógł zmienić wiersze, a połączenie z puli jest zajęte i brakuje go innym. Czytaj krótko, myśl poza transakcją i zapisuj z warunkiem na stan lub wersję.',
    94: 'Nazwa mówi, czego szukasz i po czym, a typ List<Order> dopowiada, że wyników może być wiele. doSelect z kawałkiem SQL przenosi zapytanie do wywołującego i otwiera drogę do wstrzyknięcia.',
    95: 'Nowe zamówienie przesunęło wszystko o jeden, więc wiersz 20 jest teraz 21. i trafia na stronę 2. Przy usunięciu byłoby odwrotnie: jeden wiersz by zginął. Stronicowanie po kluczu nie ma tego kłopotu.',
    96: 'Pusta lista wygląda jak „nie ma żadnych praw”, więc program działa zgodnie z zasadami, tylko na fałszywych danych. Tu skończyło się na braku dostępu, ale przyczyny szuka się długo. Awaria musi być wyjątkiem.',
    97: 'Sterownik obcina wynik i nie informuje, że było więcej, więc suma z listy będzie za mała. LIMIT w SQL jest lepszy, bo wie o nim baza i mniej pracuje. setFetchSize to co innego: wielkość porcji.',
    98: 'Skoro wszystkie wiersze i tak są potrzebne na stronie, groupingBy ułoży je bez drugiego zapytania. Same liczby da GROUP BY, który przesyła jeden wiersz na grupę zamiast całych danych.',
    99: 'Wywołujący zawsze dostaje listę, baza przesyła tylko potrzebne wiersze, kolejność jest stała, a rozmiar ma granicę. Pozostałe metody ukrywają kłopot: null, nadmiar danych albo awarię udającą brak.',
    100: 'Pętla po pustej liście niczego nie robi i niczego nie psuje, a WHERE przesyła tylko to, co potrzebne. Lista nie odświeża się sama, a kolejność daje tylko ORDER BY. Awaria to wyjątek, a nie pusta lista.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć list, pięć niespodzianek', t: 'Każda próba używa tej samej tabeli z pięcioma zamówieniami. Jedno nie ma wpisanego statusu.\n\n1. **Brak wyników.** Lista jest pusta, a suma wynosi 0. Żadnego `if`.\n2. **`NOT IN` i puste pole.** Pytamy o wszystkie poza opłaconymi. Zamówienie bez statusu nie trafia na listę, bo porównanie z pustą wartością daje „nie wiadomo”. Trzeba dopisać `OR status IS NULL`.\n3. **Apostrof w danych.** Wartość `o\'k` przechodzi przez `?` jak każda inna. Sklejamy tylko znaki zapytania.\n4. **Lista to zdjęcie.** Po pobraniu dodajemy zamówienie. Lista nadal ma pięć elementów, a tabela sześć.\n5. **Zamrożona kopia.** `List.copyOf` nie pozwala nic dodać. Zwykła `ArrayList` pozwala, ale tabela i tak się nie zmieni.\n\nDrugi punkt jest najgroźniejszy: wynik wygląda sensownie, tylko brakuje w nim wiersza.', k: String.raw`import java.sql.*;

record Order(int number, String status, int amount) { }

static List<Order> query(Connection c, String where, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("SELECT nr, status, kwota FROM zamowienia " + where + " ORDER BY nr")) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        try (ResultSet r = p.executeQuery()) {
            List<Order> result = new ArrayList<>();
            while (r.next()) result.add(new Order(r.getInt(1), r.getString(2), r.getInt(3)));
            return result;
        }
    }
}

static String marks(Collection<?> values) {
    return String.join(", ", Collections.nCopies(values.size(), "?"));
}

static List<Integer> numery(List<Order> orders) { return orders.stream().map(Order::number).toList(); }

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:listy"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, status VARCHAR(20), kwota INT)");
    s.execute("INSERT INTO zamowienia VALUES (1, 'nowe', 10), (2, 'opłacone', 20), (3, NULL, 30), (4, 'nowe', 40), (5, 'o''k', 50)");

    List<Order> brak = query(c, "WHERE status = ?", "zwrot");
    System.out.println("brak: " + brak + ", suma " + brak.stream().mapToInt(Order::amount).sum());

    System.out.println("NOT IN: " + numery(query(c, "WHERE status NOT IN (?)", "opłacone")));
    System.out.println("z pustymi: " + numery(query(c, "WHERE status NOT IN (?) OR status IS NULL", "opłacone")));

    List<String> wybrane = List.of("nowe", "o'k");
    System.out.println("IN (" + marks(wybrane) + "): "
            + numery(query(c, "WHERE status IN (" + marks(wybrane) + ")", wybrane.toArray())));

    List<Order> zdjecie = query(c, "");
    s.execute("INSERT INTO zamowienia VALUES (6, 'nowe', 60)");
    System.out.println("zdjęcie: " + zdjecie.size() + ", teraz w tabeli: " + query(c, "").size());

    zdjecie.clear();
    System.out.println("po clear(): " + zdjecie.size() + ", w tabeli: " + query(c, "").size());
    try {
        List.copyOf(query(c, "")).clear();
    } catch (UnsupportedOperationException e) {
        System.out.println("kopia: UnsupportedOperationException");
    }
}
// brak: [], suma 0
// NOT IN: [1, 4, 5]
// z pustymi: [1, 3, 4, 5]
// IN (?, ?): [1, 4, 5]
// zdjęcie: 5, teraz w tabeli: 6
// po clear(): 0, w tabeli: 6
// kopia: UnsupportedOperationException`,
    grafika: { plik: 'co-oddac', svg: ['tabele', { title: 'Jaki typ wyniku wybrać', alt: 'Tabela pięciu pytań do bazy. Szukanie po kluczu oddaje Optional, szukanie po statusie listę, liczenie zwykłą liczbę, suma w grupach mapę, a eksport miliona wierszy nie buduje listy.', note: 'Awaria bazy to w każdym wierszu wyjątek, a nie pusty wynik.', tables: [{ name: 'Pytanie i odpowiedź', cols: ['pytanie', 'typ wyniku', 'gdy nic nie ma'], rows: [['zamówienie nr 7', 'Optional<Order>', 'Optional.empty()'], ['nowe zamówienia', 'List<Order>', 'pusta lista'], ['ile jest nowych', 'long', '0'], ['suma w każdym statusie', 'Map<String, Integer>', 'pusta mapa'], ['milion wierszy do pliku', 'po jednym wierszu', 'pusty plik']], cell: { '0,1': 'net', '1,1': 'ok', '2,1': 'host', '3,1': 'host', '4,1': 'net' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: panel zamówień', t: 'Panel sklepu potrzebuje kilku widoków tych samych danych. Każdy pobiera tylko to, co pokaże.\n\n1. **Lista z granicą.** Ktoś prosi o milion wierszy, a usługa i tak obcina do 100.\n2. **Filtr z kilku statusów.** Pusty wybór kończy się od razu, bez pytania bazy. Widać to po liczniku.\n3. **Sumy w grupach** liczy baza. Przyjeżdża jeden wiersz na status, a nie tysiąc zamówień.\n4. **`groupingBy`** ma sens, gdy i tak masz pełne obiekty na stronie i chcesz je poukładać.\n5. **Eksport** czyta wiersz po wierszu i od razu pisze do pliku. Lista nie powstaje, więc pamięci wystarczy dla dowolnie dużej tabeli. Do tego służy metoda, która dostaje funkcję dla pojedynczego wiersza.\n6. **Słownik statusów** jest zapamiętany. Drugie wywołanie nie pyta bazy. Po dodaniu statusu pamięć trzeba wyczyścić.', k: String.raw`import java.sql.*;

record Order(int number, String status, int amount) { }
interface RowMapper<T> { T map(ResultSet row) throws SQLException; }

static class OrderDao {
    private final Connection c;
    private List<String> statuses;                           // zapamiętany słownik
    int questions = 0;
    OrderDao(Connection c) { this.c = c; }

    private static Order order(ResultSet r) throws SQLException { return new Order(r.getInt("nr"), r.getString("status"), r.getInt("kwota")); }

    private <T> void each(String sql, RowMapper<T> mapper, Consumer<T> action, Object... values) {
        questions++;
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            try (ResultSet r = p.executeQuery()) { while (r.next()) action.accept(mapper.map(r)); }
        } catch (SQLException e) {
            throw new IllegalStateException("Nie odczytano zamówień", e);
        }
    }
    private <T> List<T> list(String sql, RowMapper<T> mapper, Object... values) {
        List<T> result = new ArrayList<>();
        each(sql, mapper, result::add, values);
        return result;
    }

    List<Order> findByStatuses(List<String> wanted, int limit) {
        if (wanted.isEmpty()) return List.of();
        String marks = String.join(", ", Collections.nCopies(wanted.size(), "?"));
        List<Object> values = new ArrayList<>(wanted);
        values.add(limit);
        return list("SELECT nr, status, kwota FROM zamowienia WHERE status IN (" + marks + ") ORDER BY nr LIMIT ?",
                r -> order(r), values.toArray());
    }
    Map<String, Integer> totals() {
        Map<String, Integer> result = new TreeMap<>();
        each("SELECT status, SUM(kwota) AS razem FROM zamowienia GROUP BY status",
                r -> Map.entry(r.getString("status"), r.getInt("razem")), e -> result.put(e.getKey(), e.getValue()));
        return result;
    }
    void export(Consumer<Order> action) { each("SELECT nr, status, kwota FROM zamowienia ORDER BY nr", r -> order(r), action); }

    List<String> statuses() {
        if (statuses == null) statuses = List.copyOf(list("SELECT nazwa FROM statusy ORDER BY nazwa", r -> r.getString(1)));
        return statuses;
    }
    void addStatus(String name) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("INSERT INTO statusy VALUES (?)")) { p.setString(1, name); p.executeUpdate(); }
        statuses = null;                                     // następne pytanie pójdzie do bazy
    }
}

static int granica(int prosba) { return Math.max(1, Math.min(prosba, 100)); }

Path plik = Files.createTempFile("zamowienia", ".csv");
try (Connection c = DriverManager.getConnection("jdbc:h2:mem:panel"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE statusy (nazwa VARCHAR(20) PRIMARY KEY)");
    s.execute("INSERT INTO statusy VALUES ('nowe'), ('wysłane')");
    s.execute("CREATE TABLE zamowienia AS SELECT x AS nr, CASE WHEN MOD(x, 4) = 0 THEN 'wysłane' ELSE 'nowe' END AS status, "
            + "10 AS kwota FROM SYSTEM_RANGE(1, 1000)");
    OrderDao dao = new OrderDao(c);

    System.out.println("prośba o milion: " + dao.findByStatuses(List.of("nowe"), granica(1_000_000)).size());
    dao.questions = 0;
    System.out.println("nic nie wybrano: " + dao.findByStatuses(List.of(), 10) + ", zapytań " + dao.questions);
    System.out.println("sumy: " + dao.totals());

    Map<String, List<Integer>> strona = dao.findByStatuses(List.of("nowe", "wysłane"), 6).stream()
            .collect(Collectors.groupingBy(Order::status, TreeMap::new, Collectors.mapping(Order::number, Collectors.toList())));
    System.out.println("strona: " + strona);

    try (PrintWriter out = new PrintWriter(Files.newBufferedWriter(plik))) {
        dao.export(o -> out.println(o.number() + ";" + o.status() + ";" + o.amount()));
    }
    System.out.println("linii w pliku: " + Files.readAllLines(plik).size());

    dao.questions = 0;
    dao.statuses();
    dao.statuses();
    System.out.print("słownik: zapytań " + dao.questions);
    dao.addStatus("zwrot");
    System.out.println(", po zmianie " + dao.statuses());
} finally {
    Files.delete(plik);
}
// prośba o milion: 100
// nic nie wybrano: [], zapytań 0
// sumy: {nowe=7500, wysłane=2500}
// strona: {nowe=[1, 2, 3, 5, 6], wysłane=[4]}
// linii w pliku: 1000
// słownik: zapytań 1, po zmianie [nowe, wysłane, zwrot]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Błąd tylko u nowych klientów.** Metoda oddaje `null`, gdy nic nie znalazła.\n- **Lista zmienia kolejność po odświeżeniu.** Brakuje `ORDER BY`.\n- **Brakuje wierszy z pustym polem.** `NOT IN` albo `<>` nie obejmuje `NULL`.\n- **Błąd składni, gdy nic nie zaznaczono w filtrze.** Powstało `IN ()`.\n- **Strona zwalnia co miesiąc.** `findAll()` na tabeli, która rośnie.\n- **Ten sam klient trzy razy na liście.** `JOIN` z tabelą, w której ma trzy wiersze.\n- **Nowy status nie pojawia się na liście.** Zapamiętany słownik nie został wyczyszczony.\n- **Podczas awarii strona pokazuje „brak zamówień”.** `catch` oddaje pustą listę.' },
];
