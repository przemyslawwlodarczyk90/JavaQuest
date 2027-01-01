// 12/10 Enumy i konwertery: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Baza zna liczby, teksty i daty. Nie zna twojego enuma `Priority` ani listy tagów. Zobacz, jak zapisać takie wartości, żeby za rok nadal znaczyły to samo.\n\nPo tej lekcji będziesz umieć:\n\n- bezpiecznie zapisać enum,\n- dodać nową stałą bez awarii,\n- napisać i przetestować własny konwerter,\n- wybrać sposób zapisu listy tagów.' },
    2: { t: '- `ORDINAL`: zapisuje **pozycję** stałej, np. `2`. Tak działa enum bez żadnej adnotacji.\n- `STRING`: zapisuje **nazwę**, np. `HIGH`.\n- `AttributeConverter`: zapisuje to, co **sam** wymyślisz, np. kod `30`.\n\nKonwerter działa dla każdego typu, nie tylko dla enuma. Zamienia zawsze **jedną** wartość na **jedną** kolumnę. Gdy obiekt ma zająć kilka kolumn, użyj `@Embeddable`.' },
    3: { t: 'W zeszycie zapisujesz: „nagroda dla osoby numer 2 w kolejce”. Jutro ktoś stanie z przodu i nagrodę dostanie kto inny.\n\nZapis imienia działa niezależnie od kolejki. Tak samo `STRING` nie zależy od kolejności stałych.\n\nKonwerter to tłumacz: jedno słowo zna Java, drugie baza. Musi umieć tłumaczyć w obie strony i nie może niczego zgubić.' },
    4: { t: 'Wszystkie trzy zapisy dotyczą tej samej stałej `HIGH`. Pozycja zależy od kolejności w pliku, a nazwa i własny kod są przypisane do stałej na dobre:' },
    5: { t: 'W zapytaniu możesz napisać nazwę stałej wprost albo podać ją jako parametr. Parametr musi być enumem, bo takiego typu jest pole:' },
    6: { t: 'Stara baza trzyma rozmiary jako `10` i `30`? Napisz konwerter i wskaż go nad polem. Kody są tu przypisane do stałych na sztywno, więc nie zależą od ich kolejności. Przerwy między nimi pozwolą kiedyś wstawić `20`:' },
    7: { t: '1. Zapis: `convertToDatabaseColumn` zamienia wartość z Javy na kolumnę.\n2. Odczyt: `convertToEntityAttribute` robi odwrotnie.\n3. Obie metody dostają także **`null`**.\n\nWażna zasada: po zamianie tam i z powrotem ma wyjść **to samo**. Inaczej obiekt w pamięci różni się od wiersza w bazie, a przy listach Hibernate wyśle nawet zbędny `UPDATE`.\n\nNieznany kod zgłoś wyjątkiem. Ciche `null` ukryłoby błąd w danych. Konwerter działa dla każdego wiersza, więc nie pytaj w nim bazy ani innych serwerów.' },
    8: { t: '`@Converter(autoApply = true)` działa na każde pole danego typu, bez `@Convert`.\n\n- Dobre dla własnego typu, np. `Size`.\n- Złe dla `String` albo `Boolean`: zmieni wszystkie takie pola w programie.\n\nKlasę konwertera trzeba wtedy zarejestrować przez `addAnnotatedClass`. Spring Boot znajduje ją sam. Gdy o tym zapomnisz, enum po cichu zapisze się jako pozycja.' },
    9: { t: 'Enumy to zwykle status zamówienia, rola i rodzaj płatności. Konwertery ratują przy starych bazach: `T`/`N` zamiast `true`/`false`, daty zapisane jako tekst, kody liczbowe.\n\nTypów z `java.time` nie musisz zamieniać. Hibernate zna `LocalDate`, `Instant` i `UUID`. Adnotacja `@Temporal` ze starego kodu dotyczy tylko `java.util.Date` i `Calendar`.\n\nGdy wartości mają zmieniać ludzie, a nie programiści, enum się nie nada. Zrób tabelę.' },
    10: { t: '- Kolumna `STRING` też zna tylko **stare nazwy**. Hibernate tworzy ją jako listę dozwolonych wartości, więc nowa stała wymaga migracji bazy.\n- `order by t.priority` sortuje **alfabetycznie**: HIGH, LOW, MEDIUM.\n- Zmiana nazwy `HIGH` na `URGENT` w kodzie: stare wiersze przestaną się wczytywać.\n- `@Enumerated` i `@Convert` na jednym polu: konwerter zostanie pominięty.\n- Zmiana adnotacji z `ORDINAL` na `STRING` bez migracji: w bazie nadal są liczby.' },
    11: { t: 'Wiersz z liczbą `2` oznaczał `HIGH`. Po zmianie kodu znaczy `MEDIUM` i nikt nie dostanie żadnego błędu. Program działa, tylko pilne zadania przestały być pilne:' },
    12: { t: 'Kolejność w kodzie nie ma znaczenia. Baza musi tylko poznać nową nazwę, **zanim** ruszy nowy program. Usuwanie stałej idzie odwrotnie: najpierw popraw wiersze, potem kod:' },
    13: { t: '- PostgreSQL i H2: zwykłe pole `List<String>` zapisze się jako **tablica**. Konwerter jest zbędny.\n- Tagi z własną stroną i licznikiem: osobna encja.\n- Tekst po przecinku: tylko, gdy taka kolumna już istnieje. Uważaj na przecinek w tagu i na pustą listę.\n\nW tekście trudno też szukać: `LIKE \'%java%\'` znajdzie również `javascript`.' },
    14: { t: '`"".split(",")` daje listę z **jednym pustym** tekstem, a nie pustą listę. Dlatego pustą listę zapisz jako `null`. Zwracaj `ArrayList`, żeby dało się dopisać tag.\n\nPrzecinka w środku tagu ten konwerter nie obroni. Sprawdź to przy przyjmowaniu danych i odrzuć taki tag z jasnym komunikatem, zanim trafi do bazy i rozpadnie się na dwa:' },
    15: { t: '- Enum zapisuj jako `STRING`. Zapis pozycji to cicha pułapka.\n- Nowa stała: najpierw baza, potem program.\n- Konwerter pisz tylko wtedy, gdy baza wymaga innego zapisu.\n- Sprawdź go testem bez bazy: każda wartość, `null` i nieznany kod.\n- Zanim zmienisz nazwę stałej, zajrzyj do danych, API i konfiguracji.' },
  },
  o: {
    2: { C: 'Hibernate nie wczyta liczby do enuma' },
    4: { A: 'Zamienią się znaczeniami', B: 'Przestaną się wczytywać', D: 'Trzeba je zapisać jeszcze raz' },
    5: { A: 'Hibernate zmieni je przy starcie', C: 'Wczytają się jako null', D: 'Wczytają się jako pierwsza stała' },
    6: { A: 'Zapisze się jej pozycja', B: 'Zapisze się null', C: 'Baza sama dopisze nową nazwę' },
    7: { B: 'Najpierw nowy program, potem migracja bazy', C: 'Sam program, Hibernate poprawi kolumnę', D: 'Bez znaczenia, STRING przyjmie każdą nazwę' },
    9: { C: 'order by ordinal(priority)', D: 'Nie da się, trzeba sortować w Javie' },
    10: { C: 'Hibernate zamieni tekst na enum' },
    12: { A: 'valueOf przyjmuje tylko pozycję', B: 'Trzeba podać „Priority.high”', D: 'valueOf działa tylko w metodach enuma' },
    13: { A: 'X to encja, Y to tabela', C: 'X to typ kolumny, Y to typ w Javie', D: 'X to typ pola, Y to typ klucza' },
    14: { B: 'convertToDatabaseEntity', C: 'convertFromEntityAttribute' },
    18: { A: 'Hibernate nie przyjmie null z konwertera', B: 'null zostanie zamieniony na pierwszą stałą', C: 'Wiersz zniknie z wyników' },
    20: { A: 'Rejestruje konwerter w bazie', B: 'Zamienia wartości już zapisane w bazie', D: 'Używa go tylko w zapytaniach HQL' },
    21: { A: 'Hibernate nie pozwala na dwa takie same typy', C: 'Zadziała tylko przy odczycie', D: 'Ominie pola z @Column' },
    22: { A: 'Zadziałają po kolei oba', B: 'Hibernate zgłosi błąd przy starcie', C: '@Enumerated zostanie pominięte' },
    23: { D: 'Nic, nie zostanie wywołany' },
    27: { B: 'Dodać spację po przecinku', C: 'Sortować tagi przed zapisem', D: 'Zwiększyć długość kolumny' },
    28: { A: 'Błąd przy starcie, bo brak konwertera', B: 'Zapisze się tylko pierwszy tekst', D: 'Powstanie druga tabela, jak przy @ElementCollection' },
    29: { A: 'Nie, bo tagi rozdziela przecinek', C: 'Tak, i to poprawny wynik', D: 'Nie, LIKE szuka całych słów' },
    32: { A: 'E-mail zapisze się dwa razy', B: 'Odczyt zgłosi wyjątek', D: 'UNIQUE przestanie działać na tej kolumnie' },
    33: { A: 'Zawsze zwraca tekst, bo jest czytelny', C: 'Nigdy nie zwraca null', D: 'Zapisuje wartość krótszą niż w Javie' },
    34: { A: 'Tak, dostaje do tego sesję', B: 'Tak, przez własną fabrykę', C: 'Tak, o ile robi to przy odczycie' },
    35: { B: 'Tak, każda encja ma własny konwerter', C: 'Tak, jeśli pole jest prywatne', D: 'Tak, dzięki temu pamięta ostatnią wartość' },
    36: { B: "where convert(a.active) = 'T'", D: 'where a.active is not null' },
    37: { A: 'Tak, zamienia ją na java.sql.Date', C: 'Tak, chyba że doda się @Temporal', D: 'Tylko gdy pole może być null' },
    38: { A: 'Zajmuje więcej miejsca niż DATE', B: 'Hibernate nie odczyta kropek', C: 'Nie da się na nim założyć indeksu' },
    39: { B: 'Do LocalDate i LocalDateTime', C: 'Do pól, które wygasają po czasie', D: 'Do pól pomijanych przy zapisie' },
    40: { B: 'W konwerterze statusu', D: 'W pliku tłumaczeń' },
    41: { C: 'Pole Role z sumą pozycji', D: 'Tekst z rolami po przecinku' },
    42: { A: 'Enum zapisywany jako STRING', B: 'Enum z konwerterem', C: 'Enum z dodatkową stałą OTHER' },
    43: { B: 'Gdy wartości jest bardzo dużo', C: 'Gdy lista często się zmienia', D: 'Gdy nazwy wpisują klienci' },
    44: { A: 'Hibernate wymaga wielokrotności dziesięciu', B: 'Liczby zajmują wtedy tyle samo miejsca', D: 'Żeby nie pomylić ich z pozycjami' },
    45: { A: 'NOT NULL na kolumnie', C: 'UNIQUE na kolumnie', D: 'Mniejszy typ, np. SMALLINT' },
    46: { A: 'Tak, w bazie jest inny tekst', B: 'Tak, jeśli nikt nie zna konwertera', C: 'Tak, przy długich tekstach' },
    47: { B: 'Tak, konwerter zaszyfruje parametr tak samo', C: 'Tak, po dodaniu indeksu', D: 'Tak, ale tylko w natywnym SQL' },
    48: { A: 'Tak, algorytmem AES', B: 'Tak, przez Base64', D: 'Nie, wystarczy ukryć pole w JSON' },
    49: { A: 'JSON, bo to jedna kolumna', C: 'Konwerter na tekst po przecinku', D: 'Bez różnicy dla raportu' },
    50: { A: 'Po jednej pustej kolumnie na każde możliwe pole', B: 'Enum z zapisem ORDINAL', C: 'Osobna tabela dla każdego kształtu' },
    51: { B: 'Nic, Hibernate zamieni je przy odczycie', C: 'Zmienię tylko typ kolumny na VARCHAR', D: 'Dodam konwerter bez migracji' },
    52: { A: 'Z alfabetycznej listy nazw', B: 'Z obecnej kolejności w enumie', D: 'Z najczęstszych wartości w tabeli' },
    53: { A: 'Zapisywać i czytać tylko nowy format', C: 'Zapisywać oba formaty do jednej kolumny', D: 'Zwracać null dla starego formatu' },
    54: { A: 'W nazwach stałych, po polsku', B: 'W bazie zamiast nazwy stałej', C: 'W metodzie name()' },
    56: { A: 'Dodam drugą stałą WYSOKI', B: 'Zapiszę tekst w bazie', D: 'Zmienię nazwę stałej na polską' },
    58: { A: 'Zawsze, w każdym switch', B: 'Gdy switch ma gałąź default', C: 'Gdy enum jest zapisywany jako STRING' },
    59: { B: 'Nie, encja ma najwyżej jeden', C: 'Tak, jeśli mają ten sam typ kolumny', D: 'Tak, ale tylko z autoApply' },
    60: { A: 'Tak, gdy zwróci tablicę', B: 'Tak, z dwoma @Column', D: 'Tak, jeśli kolumny mają ten sam typ' },
    61: { A: 'Dokładność kwoty', C: 'Informację o walucie', D: 'Możliwość odczytu w Javie' },
    62: { A: 'Pozycją z enuma', B: 'Pełną nazwą po polsku', C: 'Własnym numerem nadanym przy dodawaniu' },
    67: { B: 'Do zapisu kilku stałych w jednej kolumnie', C: 'Do sortowania stałych alfabetycznie', D: 'Do zamiany enuma na tekst' },
    68: { A: 'W application.properties', B: 'Nad każdym polem, przez @Convert', D: 'W pliku schema.sql' },
    69: { A: 'Czy kolumna ma indeks', C: 'Czy pole jest prywatne', D: 'Czy enum ma toString' },
    70: { A: 'Nie da się, potrzebna jest sesja', B: 'Zapisując encję w H2', C: 'Udając EntityManager' },
    71: { B: 'SELECT COUNT(*) FROM purchase', C: 'SELECT MAX(status) FROM purchase', D: 'SELECT status FROM purchase LIMIT 1' },
    72: { A: 'Uprawnień do tabeli', B: 'Indeksu na kolumnie', D: 'Nazwy kolumny po polsku' },
    73: { A: 'Kilka megabajtów', C: 'Połowę tabeli', D: 'Nic, nazwa zajmuje tyle samo' },
    74: { A: 'Usunę ją od razu z enuma', B: 'Przesunę ją na koniec enuma', C: 'Usunę ją, a Hibernate wczyta null' },
    75: { B: 'Przyjąć pierwszą stałą', C: 'Pominąć taki wiersz bez śladu', D: 'Nadpisać ją znaną wartością' },
    76: { A: 'Żadne, UNKNOWN się nie zapisuje', B: 'Hibernate zgłosi błąd już przy odczycie', D: 'Zmieni się znaczenie pozostałych stałych' },
    77: { A: 'Tak, jak na każdym polu', C: 'Tak, ale tylko dla enumów', D: 'Tak, jeśli zwraca liczbę' },
    78: { A: 'Tekst w switch jest niedozwolony', B: 'Enum pozwala pominąć gałęzie', C: 'Tekst trzeba najpierw zamienić na liczbę' },
    79: { B: 'Nazwisko klienta', C: 'Opis produktu', D: 'Nazwę ulicy' },
    80: { A: 'Tak, dla każdego typu spoza java.lang', B: 'Nie, trzeba przejść na String', D: 'Tak, bo to klasy z java.util' },
    81: { A: 'Jedno wywołanie, Hibernate je połączy', C: 'Żadnego, konwerter działa przy zapisie', D: 'Po jednym na każdy różny kod' },
    82: { A: 'Pozycję, np. 2', B: 'Kod z konwertera', C: 'Obiekt ze wszystkimi polami enuma' },
    83: { B: 'Tylko do klasy enuma', C: 'Tylko do kodu, IDE zmieni resztę', D: 'Do konwertera, reszta się dostosuje' },
    84: { B: 'a.name().equals(b.name())', D: 'a.compareTo(b) == 0' },
    85: { A: 'ORDINAL, bo jest szybszy', C: 'ORDINAL, bo jest domyślny', D: 'Bez różnicy, Hibernate pilnuje obu' },
    86: { A: 'Dla każdego enuma', B: 'Dla każdej daty', C: 'Gdy obiekt ma zająć kilka kolumn' },
    87: { C: 'Błąd przy starcie', D: 'STRING, od Hibernate 6' },
    88: { A: 'Zawsze jako tekst po przecinku', B: 'Zawsze przez @ElementCollection', D: 'Po jednej kolumnie na tag' },
    89: { A: 'Zmianę adnotacji na STRING i nic więcej', C: 'Dodanie nowych stałych na początku', D: 'Dodanie @Convert obok @Enumerated' },
    90: { A: 'Czy HIGH.name() to „HIGH”', B: 'Czy enum ma trzy stałe', C: 'Czy zapis encji nie rzuca wyjątku' },
    92: { A: 'STRING i sortowanie w Javie', B: 'STRING i order by desc', D: 'ORDINAL bez żadnych testów' },
    93: { A: 'Nie, parametr trzeba zamienić samemu', C: 'Tylko przy autoApply = true', D: 'Tylko w natywnym SQL' },
    94: { A: 'Koszulki LARGE', B: 'Koszulki LARGE, jeśli jest @Convert', C: 'Wszystkie koszulki' },
    95: { B: 'Tak, trzeba użyć konwertera z bazą', C: 'Tak, values() czyta plik klasy', D: 'Nie, bo wynik zapamiętuje Hibernate' },
    96: { A: 'Tak, enum może mieć pola', B: 'Tak, bo odczyt jest szybki', D: 'Nie, enum nie może mieć pól' },
    97: { A: 'Wartość DEFAULT w kolumnie', C: 'Ochronę przed zmianą wartości', D: 'Zamianę NULL z bazy na MEDIUM' },
    98: { A: 'Sama nazwa nowej stałej', B: 'Lista klas używających enuma', C: 'Liczba wierszy w tabeli' },
    100: { A: 'Pisz konwerter dla każdego enuma', B: 'Zapisuj pozycje, bo są krótkie', D: 'Trzymaj złożone dane w jednym tekście po przecinku' },
  },
  w: {
    1: 'Bez adnotacji zapisuje się pozycja liczona od zera: LOW 0, MEDIUM 1, HIGH 2. Nazwę zobaczyłbyś dopiero po dodaniu EnumType.STRING. Ktoś, kto patrzy tylko na tabelę, nie zgadnie, co znaczy 2.',
    2: 'Liczba 2 zostaje w bazie, ale wskazuje już inną stałą. Nie zobaczysz wyjątku, tylko błędne priorytety, dlatego trudno to zauważyć. Samo sortowanie i odczyt liczb działają bez problemu.',
    3: 'Zapisuje się sama nazwa stałej, bez nazwy enuma i bez pozycji. Dzięki temu tabelę zrozumie także człowiek i inny program. Nazwa pochodzi z name(), więc własne toString() niczego tu nie zmieni.',
    4: 'W bazie są nazwy, a te się nie zmieniły, więc każdy wiersz znaczy to samo. Przy ORDINAL ta sama zmiana zamieniłaby priorytety miejscami. To główny powód wyboru STRING.',
    5: 'W bazie nadal jest słowo HIGH, a program takiej stałej już nie zna, więc odczyt kończy się wyjątkiem. IDE zmieni kod, ale nie dane. Najpierw napisz migrację z UPDATE.',
    6: 'Hibernate tworzy kolumnę z listą dozwolonych nazw, a stara lista nie zna URGENT. update nie poprawi istniejącego ograniczenia. Na świeżej bazie testowej błędu nie będzie, więc dodaj nazwę w migracji.',
    7: 'Nowy program mógłby zapisać wartość, której stara kolumna nie przyjmie. Odwrotnie jest bezpiecznie: stary program po prostu nie używa nowej nazwy. Przy usuwaniu stałej kolejność się odwraca.',
    8: 'Baza sortuje nazwy alfabetycznie, bo widzi tylko tekst. Kolejności z Javy nie zna. Wynik wygląda na przypadkowy i łatwo go przeoczyć, gdy w teście są tylko dwa zadania.',
    9: 'case przypisuje każdej nazwie liczbę i po niej sortuje baza. Samo desc odwróci tylko alfabet: MEDIUM, LOW, HIGH. Inne rozwiązanie to konwerter z rosnącymi kodami, wtedy zadziała zwykły order by.',
    10: 'Pole jest typu Priority, więc parametr też musi nim być, nawet jeśli w kolumnie leży tekst. Hibernate sprawdza typ przed wysłaniem zapytania. Tekst zamień przez Priority.valueOf("HIGH").',
    11: 'Hibernate wie, że priority jest enumem, więc HIGH oznacza jego stałą, a nie nazwę kolumny. Pasuje jedno zadanie. Literówkę w nazwie wykryje przy tworzeniu zapytania.',
    12: 'valueOf porównuje nazwę znak po znaku, a „high” to nie „HIGH”. Dla danych od użytkownika użyj toUpperCase(Locale.ROOT) i obsłuż IllegalArgumentException, bo ktoś wpisze też zupełnie inne słowo.',
    13: 'Kolejność łatwo zapamiętać: najpierw Java, potem baza. Przykład: AttributeConverter<Size, Integer> zapisuje rozmiar jako liczbę. Odwrócenie typów skończy się błędem przy kompilacji metod.',
    14: 'Nazwa mówi, dokąd idzie wartość: do kolumny bazy. Odczyt obsługuje convertToEntityAttribute, czyli „do pola encji”. Innych metod interfejs nie wymaga.',
    15: 'Konwerter zapisał pole code, a nie nazwę ani pozycję. Dlatego kolejność stałych i ich nazwy możesz tu zmieniać swobodnie. Umową z bazą stają się same kody.',
    16: 'Przy odczycie konwerter zamienił liczbę z powrotem na stałą, więc reszta programu nie wie nawet, że w bazie jest 30. Wypisuje się nazwa stałej, bo println używa toString().',
    17: 'Size.of zgłosiło błąd, a Hibernate opakował go w swój. Prawdziwą przyczynę pokaże getCause(). To lepsze niż zgadywanie rozmiaru: od razu wiesz, że w tabeli są złe dane.',
    18: 'null znaczy „brak wartości”, a tu wartość jest, tylko nieznana. Przy następnym zapisie program mógłby nawet nadpisać nieznany kod pustą wartością i dane przepadłyby na dobre.',
    19: 'W zapytaniu podajesz enum, a konwerter zamieni go na 30, więc warunek pasuje do jednej koszulki. Typ kolumny cię nie obchodzi. W natywnym SQL musiałbyś już sam wpisać 30.',
    20: 'Nie trzeba wtedy pisać @Convert, a nowa encja nie zapomni o konwerterze. Dobre dla własnych typów, które wszędzie zapisuje się tak samo. Danych już zapisanych w bazie to nie zmienia.',
    21: 'Konwerter do jednego pola zacząłby zmieniać imiona, adresy i opisy. Skutki zobaczysz dopiero w danych. Lepiej wskazać go przez @Convert przy tym jednym polu albo zrobić własny typ, np. Email.',
    22: 'Hibernate daje pierwszeństwo @Enumerated i nic o tym nie mówi, więc w kolumnie zobaczysz nazwę zamiast kodu. Usuń @Enumerated, jeśli chcesz używać własnego kodu. Zwykłe @Column może zostać.',
    23: 'Konwerter działa także dla pustej kolumny, więc obie metody muszą sprawdzić null. Inaczej zobaczysz NullPointerException przy pierwszym wierszu bez wartości, często dopiero na prawdziwych danych.',
    24: 'Dobry konwerter zapisał pustą listę jako null, a przy odczycie oddał pustą listę. Bez tego w bazie znalazłby się pusty tekst, a z niego powstałaby lista z jednym pustym tagiem.',
    25: 'split zawsze oddaje przynajmniej jeden kawałek, a dla pustego tekstu jest nim pusty tekst. Przez to pusta lista tagów wraca jako lista z jednym pustym tagiem, widocznym na stronie.',
    26: 'Przecinek w pierwszym tagu rozdzielił go na dwa: „od 1” i „5 zł”, a trzeci to „promocja”. Zapis się udał, więc błąd wychodzi dopiero przy odczycie. Takiej wartości nie da się już pewnie odtworzyć.',
    27: 'Wtedy baza sama pilnuje granic między wartościami i żaden znak nie jest zakazany. Spacja po przecinku tylko utrudni odczyt. Inny znak rozdzielający przesuwa kłopot na później.',
    28: 'Hibernate 6 zna typ tablicowy i użyje go, gdy baza go obsługuje. Możesz szukać przez array_contains. W starszych poradnikach zobaczysz jeszcze konwertery albo drugą tabelę.',
    29: 'LIKE nie zna granic tagów, widzi tylko litery obok siebie, a „javascript” zaczyna się od „java”. To kolejny powód, by trzymać tagi osobno: porównujesz wtedy całe wartości.',
    30: 'Konwerter zwraca ArrayList, więc można do niej dopisać, a Hibernate porównuje listę ze stanem z odczytu i wykrywa zmianę. Wysyła UPDATE całej kolumny, a nie jednego tagu.',
    31: 'Taka lista ma stały rozmiar: elementy można podmieniać, ale nie dodawać. Błąd wyjdzie dopiero przy pierwszej próbie dopisania. Zwróć new ArrayList<>(…), a kłopot zniknie.',
    32: 'W obiekcie jest jeszcze „Ala@X.pl”, a w wierszu „ala@x.pl”, więc porównanie obu wartości da false. Lepiej poprawić e-mail w konstruktorze encji, wtedy obie strony od początku mają to samo.',
    33: 'Inaczej obiekt zmienia się od samego zapisu i odczytu, a Hibernate może wysyłać zbędne UPDATE. Łatwo to sprawdzić testem bez bazy, w pętli po wszystkich wartościach enuma.',
    34: 'Działa dla każdego wiersza, więc lista 1000 pozycji oznaczałaby 1000 dodatkowych zapytań. Poza tym nie dostaje sesji. Dodatkowe dane pobierz w serwisie jednym zapytaniem.',
    35: 'Hibernate tworzy jeden konwerter i współdzieli go między wątkami, więc zmienne pole mieszałoby wartości różnych użytkowników. Stałe, np. DateTimeFormatter, są bezpieczne.',
    36: 'W HQL używasz typu z Javy, a zamianą na T zajmuje się konwerter. Gdy stary zapis kiedyś zniknie, zapytania zostaną bez zmian. Litery T użyjesz tylko w natywnym SQL.',
    37: 'Hibernate zna typy java.time i sam zamieni datę w obie strony. @Temporal też jest zbędne. Konwerter przyda się dopiero, gdy data jest zapisana jako tekst w starej bazie.',
    38: '02.01.2027 stanie przed 31.12.2026, bo tekst porównuje się od lewej, od dnia. Zakresy dat też zawiodą. Zmień typ kolumny na DATE, jeśli możesz, a jeśli nie, użyj konwertera.',
    39: 'Stare Date i Calendar nie mówią, czy ważna jest data, godzina czy obie. @Temporal to dopowiada. Przy java.time jest niepotrzebne, bo sam typ mówi, czy ma godzinę.',
    40: 'Reguła jest wtedy jedna, obok danych, których dotyczy, i można ją sprawdzić bez bazy. W kontrolerach powstałyby różne wersje. Konwerter ma tylko zamieniać wartość, a nie decydować.',
    41: 'Każda rola to wiersz w drugiej tabeli, więc może ich być dowolnie wiele i łatwo po nich szukać. Set pilnuje, by się nie powtarzały. Pamiętaj o @Enumerated(EnumType.STRING).',
    42: 'Enum zmienia się razem z kodem, więc każda nowa kategoria wymagałaby wydania programu. Dane zmieniane przez ludzi powinny być w bazie. Stała OTHER tylko ukryje brak.',
    43: 'Na przykład switch po statusie: kompilator wskaże brakujący przypadek, a literówka się nie skompiluje. Gdy lista jest długa, zmienna albo wpisywana przez ludzi, lepsza jest tabela.',
    44: 'Nowy rozmiar pomiędzy dostanie 15 i nie trzeba zmieniać starych wierszy. Sortowanie po kolumnie nadal da kolejność ważności. Hibernate niczego tu nie wymaga, kody wybierasz sam.',
    45: 'Baza sprawdzi także zapisy wykonane poza twoim programem. NOT NULL pilnuje tylko obecności wartości, a mniejszy typ i tak zmieści 99. Przy nowym rozmiarze pamiętaj o zmianie tej reguły.',
    46: 'Ukrycie zapisu to nie ochrona: wystarczy rzut oka na tabelę. Do prawdziwej ochrony użyj sprawdzonego algorytmu, np. AES-GCM, i klucza trzymanego poza bazą i poza kodem.',
    47: 'Losowy początek sprawia, że ten sam numer daje za każdym razem inny zapis, więc parametr nie pasuje do kolumny. To zaleta szyfrowania. Do szukania dodaje się osobną kolumnę ze skrótem z kluczem (HMAC).',
    48: 'Haseł nie trzeba odczytywać, wystarczy je sprawdzić. To, co zaszyfrowane, ktoś z kluczem odczyta, a Base64 nie wymaga nawet klucza. bcrypt jest celowo wolny, co utrudnia zgadywanie.',
    49: 'Miasto jest wtedy zwykłą kolumną, po której łatwo grupować i założyć indeks. W JSON lub CSV baza musi najpierw rozłożyć tekst każdego wiersza. JSON zostaw dla danych, których nie liczysz.',
    50: 'Każdy wiersz może mieć tam inne pola, a baza nadal umie po nich szukać. Hibernate obsługuje ją przez @JdbcTypeCode(SqlTypes.JSON) i bibliotekę JSON, np. Jackson. Stałe pola trzymaj w kolumnach.',
    51: 'Hibernate zmieni sposób czytania, a nie zapisane liczby. Dodaj nową kolumnę, przepisz wartości przez CASE, sprawdź i dopiero wtedy usuń starą. Kopia zapasowa przed startem to konieczność.',
    52: 'Dane z różnych okresów mogły używać innej kolejności, bo ktoś kiedyś wstawił stałą w środku. Obecna kolejność mówi tylko o nowych wierszach. Sprawdź to w gicie przed zmianą.',
    53: 'Stare wiersze jeszcze istnieją, a przez chwilę działają też dwie wersje programu. Czytaj oba, zapisuj jeden. Po przepisaniu wszystkich wierszy można usunąć obsługę starego formatu.',
    54: 'Nazwa stałej jest dla kodu i bazy, a napis dla człowieka może się zmieniać i mieć kilka języków. Polska nazwa stałej związałaby te dwie sprawy. name() nie da się nadpisać.',
    55: 'Metoda name() zawsze daje nazwę stałej i nie można jej nadpisać, więc zmiana napisu nie zepsuje danych. toString() widać tylko przy wypisywaniu. Dlatego można je zmieniać bez obaw.',
    56: 'Reszta programu widzi już tylko Priority.HIGH, a zmiana formularza dotknie jednej klasy. Druga stała o tym samym znaczeniu zepsułaby liczniki i warunki. Nieznany tekst odrzuć z komunikatem.',
    57: 'Hibernate nie zgaduje: brak wartości w bazie to brak wartości w polu. Jeśli priorytet jest obowiązkowy, dodaj nullable = false i wartość początkową w klasie. switch na null rzuciłby wyjątek.',
    58: 'Wyrażenie musi dać wynik dla każdej stałej, więc kompilator pokaże brak. default ukryłby brakujący przypadek i nowy status trafiłby do złej gałęzi. Zwykły switch też nie ostrzeże.',
    59: 'Wskazujesz je osobno przez @Convert, a każde pole może mieć inny typ i inną kolumnę. Uważaj tylko, by dwa konwertery z autoApply nie dotyczyły tego samego typu.',
    60: 'Konwerter zamienia jedną wartość na jedną wartość, bo tak wygląda jego metoda. Kwotę i walutę w dwóch kolumnach zapiszesz przez @Embeddable. Upychanie obu w jednym tekście utrudni zapytania.',
    61: 'Baza widzi tekst, więc SUM nie zadziała, a sortowanie będzie alfabetyczne. Kwota i waluta nie giną, tylko trudno ich użyć. Dwie kolumny z @Embeddable są wygodniejsze.',
    62: 'Kod jest stały, krótki i zrozumiały dla innych systemów. Nazwy krajów potrafią się zmieniać i mają wersje językowe. Własna numeracja działałaby tylko w twojej bazie.',
    63: 'Hibernate utworzył kolumnę, która zna tylko LOW, MEDIUM i HIGH, więc baza odrzuca resztę, nawet gdy omijasz encje. To dobra ochrona, ale oznacza też migrację przy nowej stałej.',
    64: 'Job używa pozycji, a liczba 1 to druga stała, bo liczymy od zera. Wiersz mógł dodać dowolny program, Hibernate i tak odczyta go jako MEDIUM. Tu widać, jak łatwo o pomyłkę.',
    65: 'Pole enum może być puste, tak jak każdy obiekt. Pierwsza stała nie jest wartością domyślną: tak działa tylko 0 dla int. Jeśli LOW ma być domyślne, ustaw je w klasie.',
    66: 'Parametr może być listą enumów, a Hibernate rozwinie ją w kilka wartości. Pasują HIGH i MEDIUM, więc wynik to 2. Pustej listy lepiej nie wysyłać, bo nic nie znajdzie.',
    67: 'Jest mały i szybki, np. dla zestawu dozwolonych statusów: EnumSet.of(NEW, PAID). To zwykły Set w Javie, więc sposób zapisu w bazie trzeba ustalić osobno, np. przez @ElementCollection.',
    68: 'Spring Boot przeszukuje te same pakiety co przy encjach. Gdy konwerter leży gdzie indziej, nie zadziała i nic o tym nie powie. Bez Springa dodaj go przez addAnnotatedClass albo do persistence.xml.',
    69: 'Niezarejestrowanej klasy Hibernate nie widzi, więc enum zapisał się jako pozycja: 0, 1, 2. Błędu nie ma. Test, który sprawdza kolumnę natywnym SQL, wykryłby to od razu.',
    70: 'To zwykła klasa, więc utwórz ją przez new i wywołaj obie metody. Sprawdź wszystkie wartości, null i nieznany kod. Test trwa milisekundy, a wyłapie większość pomyłek.',
    71: 'DISTINCT pokaże każdą użytą wartość raz, a ty porównasz wynik ze stałymi enuma. Nieznane nazwy zatrzymałyby odczyt po wdrożeniu. LIMIT 1 pokaże tylko jeden, być może poprawny wiersz.',
    72: 'Znaczenie zna tylko kod Javy, a raport go nie widzi. Ktoś zgadnie i pomyli się w zestawieniu. STRING jest czytelny także dla ludzi i programów spoza projektu.',
    73: 'Nazwa ma kilka liter, a liczba jeden lub kilka bajtów, więc różnica na tysiącu wierszy to kilka kilobajtów. Zwykle nie warto za to płacić ryzykiem pomyłki.',
    74: 'Usunięcie stałej, którą nadal mają wiersze, zatrzyma ich odczyt wyjątkiem. Możesz też zostawić stałą i oznaczyć ją @Deprecated, wtedy historia dalej się wczyta.',
    75: 'Na przykład wartość UNKNOWN tylko do odczytu albo jasny błąd z numerem wiersza. Zgadywanie i nadpisywanie zniszczyłoby cudze dane. Najlepiej uzgodnić nowe wartości wcześniej.',
    76: 'Przy zapisie konwerter zamieni UNKNOWN na swój kod, a oryginalne 99 przepadnie. Wystarczy, że ktoś zmieni w tej encji inne pole. Dopóki kod nie jest znany, nie pozwalaj jej zapisać.',
    77: 'JPA wyłącza konwertery dla @Id, @Version i relacji. Klucz ma być prostą wartością, np. liczbą lub UUID. Dla klucza z kilku pól jest @EmbeddedId.',
    78: 'Tekst „PIAD” skompiluje się bez uwag i po cichu nie trafi do żadnej gałęzi, a stała PIAD nie istnieje. switch po tekście jest dozwolony, tylko mniej bezpieczny.',
    79: 'Ma krótką listę wartości znaną programowi, od której zależy działanie kodu. Nazwisko, opis i ulicę może wpisać każdy i nie da się ich wyliczyć z góry.',
    80: 'Hibernate zapisze Currency jako kod, np. „PLN”, i sam go odczyta. Zanim napiszesz konwerter, sprawdź listę obsługiwanych typów w dokumentacji. Mniej własnego kodu to mniej testów.',
    81: 'Konwerter działa dla każdego wiersza osobno i nie wie o pozostałych. Przy odpowiedzi 50 ms lista czeka 10 sekund. Tłumacz kody poza nim, najlepiej jednym zapytaniem o wszystkie.',
    82: 'Tak działa Jackson: używa nazwy, a konwerter JPA dotyczy tylko bazy. Nazwa stałej staje się więc częścią umowy z klientem i jej zmiana zepsuje cudzy program.',
    83: 'IDE zmieni kod Javy, ale nie dane w tabeli, nie pliki ustawień i nie programy klientów. Nieładna nazwa często jest tańsza niż taka zmiana. Napis dla ludzi możesz zmienić bez ryzyka.',
    84: 'Każda stała istnieje w programie raz, więc == wystarczy i działa też, gdy jedna strona to null. Wywołanie metody na null dałoby wyjątek. == pilnuje też, by oba typy były te same.',
    85: 'Dodaj, że nowa stała i tak może wymagać migracji ograniczenia w bazie, a sortowanie będzie alfabetyczne. ORDINAL jest domyślny, ale domyślny nie znaczy bezpieczny.',
    86: 'Przykład: T i N ze starego systemu albo zaszyfrowane pole. Dla zwykłego enuma wystarczy STRING, a daty z java.time Hibernate zna. Kilka kolumn to zadanie dla @Embeddable.',
    87: 'Tak mówi JPA i Hibernate się tego trzyma. Dlatego przy przeglądzie kodu szukaj pól enum bez @Enumerated. Dodaj też, czym to grozi: nowa stała w środku zmienia stare dane.',
    88: 'Zapytaj, jak tagi będą wyszukiwane i czy mają własne dane. Tablica jest najprostsza, tabela najbardziej przenośna, a encja potrzebna, gdy tag ma opis lub licznik. CSV to ostateczność.',
    89: 'Sama zmiana adnotacji zepsułaby odczyt liczb zapisanych w bazie. Komentarz i test od razu chronią przed nową stałą w środku, a migrację można wtedy przygotować bez pośpiechu.',
    90: 'Test padnie, gdy ktoś wstawi stałą w środku, czyli dokładnie wtedy, gdy dane zmieniłyby znaczenie. Sama liczba stałych nie wykryje zamiany miejsc. Sprawdź pozycję każdej stałej.',
    91: 'Nikt nie wskazał konwertera, więc zapisała się pozycja: SMALL 0, LARGE 1. Istnienie klasy konwertera nie wystarcza. Dodaj @Convert nad polem albo autoApply w konwerterze.',
    92: 'Baza posortuje liczby i użyje indeksu, a kody nie zależą od kolejności w pliku. Przy STRING desc odwróci tylko alfabet. Sortowanie w Javie wymaga wczytania całej tabeli.',
    93: 'Hibernate wie z mapowania, jak zapisane jest pole, i tak samo zamienia parametr. autoApply nie ma tu znaczenia. W natywnym SQL sam podajesz wartość z kolumny, np. 30.',
    94: 'Natywny SQL widzi kolumny, nie enumy, więc porównujesz liczbę z tekstem. Część baz zgłosi błąd, inne spróbują zamiany. Pytaj o 30 albo użyj HQL, w którym wpiszesz stałą.',
    95: 'Pętla po kilku elementach trwa ułamek mikrosekundy, a zapytanie do bazy tysiące razy dłużej. Przy setkach stałych można przygotować mapę. Najpierw mierz, potem przyspieszaj.',
    96: 'Każda podwyżka wymagałaby nowej wersji programu, a dawne ceny by przepadły. Enum może mieć pola, tylko niech będą to rzeczy stałe, np. kod. Ceny trzymaj w tabeli.',
    97: 'Java ustawia ją przy new, więc nowy obiekt nie będzie pusty. NULL z bazy nadal wczyta się jako null. Dla wierszy dodawanych poza programem potrzebne byłoby DEFAULT w bazie.',
    98: 'Osoba wdrażająca musi wiedzieć, czy najpierw zmienić bazę, czy program, i co z czym się zamienia. Dopisz też, jak sprawdzić wynik i jak wrócić do poprzedniego stanu.',
    99: 'Baza widzi tekst, więc układa go jak w słowniku: HIGH, LOW, MEDIUM. Pozostałe trzy zdania są źródłem prawdziwych awarii: przesunięte pozycje, wyjątek przy null i odrzucona nowa nazwa.',
    100: 'Nazwa albo stały kod są bezpieczniejsze niż pozycja w pliku, bo dane żyją dłużej niż jedna wersja programu. Konwerter to narzędzie na szczególne przypadki, a nie obowiązek.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: nowa stała i stare dane', t: 'Program w pierwszej wersji zna trzy priorytety. W drugiej ktoś dopisał `NORMAL` w środku. Obie wersje czytają **tę samą tabelę**. Kolumna `a` jest zapisana jako pozycja, a `b` jako nazwa.\n\n1. **Zapis starą wersją.** Zadanie ma `HIGH` w obu kolumnach. W bazie jest `2` oraz `HIGH`.\n2. **Odczyt nową wersją.** Pozycja `2` znaczy teraz `MEDIUM`. Nikt nie zgłosił błędu. Nazwa nadal znaczy `HIGH`.\n3. **Zapis nowej stałej.** `NORMAL` nie mieści się na liście wartości, którą Hibernate utworzył razem z tabelą. Baza odmawia. To dobrze: lepszy głośny błąd niż ciche zepsucie danych.\n4. **Migracja.** Zmieniamy typ kolumny i zapis działa.\n\nKolejność przy wdrożeniu jest więc zawsze taka sama: najpierw baza, potem program.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.JDBCException;
import org.hibernate.cfg.Configuration;

enum OldPriority { LOW, MEDIUM, HIGH }

enum NewPriority { LOW, NORMAL, MEDIUM, HIGH }

@Entity
@Table(name = "task")
class OldTask {
    @Id Integer id;
    @Enumerated(EnumType.ORDINAL) OldPriority a;
    @Enumerated(EnumType.STRING) OldPriority b;
}

@Entity
@Table(name = "task")
class NewTask {
    @Id Integer id;
    @Enumerated(EnumType.ORDINAL) NewPriority a;
    @Enumerated(EnumType.STRING) NewPriority b;
}

static SessionFactory factory(Class<?> entity, String schema) {
    return new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1")
            .setProperty("hibernate.hbm2ddl.auto", schema)
            .addAnnotatedClass(entity).buildSessionFactory();
}

SessionFactory v1 = factory(OldTask.class, "create");                // pierwsza wersja tworzy tabele
v1.inTransaction(session -> {
    OldTask task = new OldTask();
    task.id = 1; task.a = OldPriority.HIGH; task.b = OldPriority.HIGH;
    session.persist(task);
    session.flush();
    Object[] row = session.createNativeQuery("select a, cast(b as varchar) from task", Object[].class).getSingleResult();
    System.out.println("1. w bazie: " + row[0] + " oraz " + row[1]);
});
v1.close();

SessionFactory v2 = factory(NewTask.class, "none");                  // druga wersja, ta sama tabela
v2.inSession(session -> {
    NewTask task = session.find(NewTask.class, 1);
    System.out.println("2. pozycja: " + task.a + ", nazwa: " + task.b);
});

Runnable save = () -> v2.inTransaction(session -> {
    NewTask task = new NewTask();
    task.id = 2; task.a = NewPriority.NORMAL; task.b = NewPriority.NORMAL;
    session.persist(task);
});
try {
    save.run();
} catch (JDBCException e) {
    System.out.println("3. baza odmawia, zadan: " + v2.fromSession(s -> s.createSelectionQuery("select count(*) from NewTask", Long.class).getSingleResult()));
}

v2.inTransaction(session -> session.createNativeMutationQuery("alter table task alter column b varchar(20)").executeUpdate());
save.run();
System.out.println("4. po migracji: " + v2.fromSession(s -> s.find(NewTask.class, 2).b));
v2.close();
// Wynik:
// 1. w bazie: 2 oraz HIGH
// 2. pozycja: MEDIUM, nazwa: HIGH
// 3. baza odmawia, zadan: 1
// 4. po migracji: NORMAL`,
    grafika: { plik: 'zmiana-enuma', svg: ['tabele', { title: 'Zmieniasz enum. Co ze starymi wierszami?', alt: 'Tabela czterech zmian w enumie i trzech sposobów zapisu. Stała dopisana na końcu jest bezpieczna dla pozycji i kodu. Stała w środku i zmiana kolejności psują pozycje po cichu. Zmiana nazwy psuje zapis nazwy, a własny kod wytrzymuje wszystko.', note: 'Własny kod wytrzymuje najwięcej, ale trzeba napisać konwerter.', tables: [{ name: 'Stare dane po zmianie kodu', cols: ['zmiana w enumie', 'ORDINAL', 'STRING', 'własny kod'], rows: [['nowa stała na końcu', 'dobrze', 'dobrze', 'dobrze'], ['nowa stała w środku', 'ciche zło', 'dobrze', 'dobrze'], ['inna kolejność', 'ciche zło', 'dobrze', 'dobrze'], ['zmiana nazwy stałej', 'dobrze', 'wyjątek', 'dobrze']], cell: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,1': 'no', '1,2': 'ok', '1,3': 'ok', '2,1': 'no', '2,2': 'ok', '2,3': 'ok', '3,1': 'ok', '3,2': 'host', '3,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: stara baza z kodami', t: 'Tabela `product` istnieje od lat. Rozmiar trzyma jako `10` i `30`, dostępność jako `T` i `N`, a tagi jako tekst po przecinku. Encja ma wyglądać normalnie, więc trzy konwertery tłumaczą w obie strony.\n\n1. **Test bez bazy.** Każdą wartość zamieniamy tam i z powrotem. Ma wyjść to samo, także dla `null`. Taki test działa w ułamku sekundy i łapie większość błędów.\n2. **`SizeConverter`** szuka stałej po kodzie. Nieznany kod to wyjątek z podaną wartością.\n3. **`YesNoConverter`** nie ma `autoApply`. Dotyczy tylko pola, nad którym stoi `@Convert`.\n4. **`TagsConverter`** pilnuje pustej listy i przecinka w środku tagu.\n5. **Szukanie.** W zapytaniu piszesz `Size.LARGE`, a do bazy idzie `30`.\n6. **Zły wiersz.** Ktoś wpisał ręcznie `99`. Odczyt kończy się jasnym błędem, a nie produktem bez rozmiaru.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

enum Size {
    SMALL(10), LARGE(30);
    final int code;
    Size(int code) { this.code = code; }
    static Size of(int code) {
        for (Size size : values()) if (size.code == code) return size;
        throw new IllegalArgumentException("nieznany kod rozmiaru: " + code);
    }
}

@Converter
class SizeConverter implements AttributeConverter<Size, Integer> {
    @Override public Integer convertToDatabaseColumn(Size value) { return value == null ? null : value.code; }
    @Override public Size convertToEntityAttribute(Integer column) { return column == null ? null : Size.of(column); }
}

@Converter
class YesNoConverter implements AttributeConverter<Boolean, String> {
    @Override public String convertToDatabaseColumn(Boolean value) { return value == null ? null : value ? "T" : "N"; }
    @Override public Boolean convertToEntityAttribute(String column) { return column == null ? null : column.equals("T"); }
}

@Converter
class TagsConverter implements AttributeConverter<List<String>, String> {
    @Override public String convertToDatabaseColumn(List<String> value) {
        if (value == null || value.isEmpty()) return null;
        for (String tag : value) if (tag.contains(",")) throw new IllegalArgumentException("przecinek w tagu: " + tag);
        return String.join(",", value);
    }
    @Override public List<String> convertToEntityAttribute(String column) {
        return column == null ? new ArrayList<>() : new ArrayList<>(List.of(column.split(",")));
    }
}

@Entity
class Product {
    @Id Integer id;
    @Convert(converter = SizeConverter.class) Size size;
    @Convert(converter = YesNoConverter.class) @Column(name = "in_stock") Boolean inStock;
    @Convert(converter = TagsConverter.class) List<String> tags = new ArrayList<>();
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static <J, D> void roundTrip(AttributeConverter<J, D> converter, List<J> values) {
    for (J value : values) {
        J back = converter.convertToEntityAttribute(converter.convertToDatabaseColumn(value));
        if (!Objects.equals(value, back)) throw new AssertionError(value + " wrocilo jako " + back);
    }
}

roundTrip(new SizeConverter(), Arrays.asList(Size.SMALL, Size.LARGE, null));
roundTrip(new YesNoConverter(), Arrays.asList(true, false, null));
roundTrip(new TagsConverter(), List.of(List.of(), List.of("java"), List.of("java", "sql")));
System.out.println("1. konwertery w porzadku");

SessionFactory factory = factory(Product.class);
factory.inTransaction(session -> {
    Product cup = new Product();
    cup.id = 1; cup.size = Size.LARGE; cup.inStock = true; cup.tags.addAll(List.of("nowy", "promocja"));
    session.persist(cup);
});
factory.inSession(session -> {
    Object[] row = session.createNativeQuery("select size, in_stock, tags from product", Object[].class).getSingleResult();
    System.out.println("2. w bazie: " + Arrays.toString(row));
    Product found = session.createSelectionQuery("from Product where size = :size", Product.class).setParameter("size", Size.LARGE).getSingleResult();
    System.out.println("3. w Javie: " + found.size + " " + found.inStock + " " + found.tags);
});

factory.inTransaction(session -> session.createNativeMutationQuery("insert into product (id, size, in_stock) values (2, 99, 'N')").executeUpdate());
try {
    factory.inSession(session -> session.find(Product.class, 2));
} catch (PersistenceException e) {
    System.out.println("4. " + e.getCause().getMessage());
}
factory.close();
// Wynik:
// 1. konwertery w porzadku
// 2. w bazie: [30, T, nowy,promocja]
// 3. w Javie: LARGE true [nowy, promocja]
// 4. nieznany kod rozmiaru: 99` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W kolumnie są liczby 0, 1, 2.** Brakuje `@Enumerated(EnumType.STRING)`.\n- **Po wydaniu priorytety się pomieszały.** Ktoś dopisał stałą w środku enuma zapisanego jako pozycja.\n- **„No enum constant …” przy odczycie.** Zmieniono nazwę stałej, a w bazie jest stara.\n- **Zapis nowej stałej kończy się błędem bazy.** Kolumna zna tylko stare nazwy. Potrzebna migracja.\n- **Sortowanie po priorytecie jest dziwne.** Nazwy układają się alfabetycznie.\n- **Konwerter się nie uruchamia.** Jest obok niego `@Enumerated` albo klasy nie zarejestrowano.\n- **Przy każdym zapisie leci zbędny `UPDATE`.** Po zamianie tam i z powrotem wychodzi inna wartość.\n- **Pusta lista tagów ma jeden pusty element.** To `"".split(",")`. Pustą listę zapisuj jako `null`.' },
];
