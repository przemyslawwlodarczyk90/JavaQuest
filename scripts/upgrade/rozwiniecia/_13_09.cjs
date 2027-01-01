// 13/09 Guava, kolekcje niezmienne: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Oddajesz listę innej klasie, a ona dopisuje do niej swoje rzeczy. Twój koszyk ma nagle produkt, którego nikt nie zamawiał, i nie wiadomo, kto to zrobił. Jak temu zapobiec? Dać listę, której **nikt nie zmieni**.\n\nPo tej lekcji będziesz umieć:\n\n- odróżnić prawdziwą kopię od widoku,\n- chronić stan klasy na wejściu i na wyjściu,\n- wybrać między `List.of` z Javy a kolekcjami z Guavy.' },
    2: { t: 'Biblioteka Google z kolekcjami i narzędziami. Dziś poznasz jej **niezmienne** kolekcje:\n\n- `ImmutableList`, `ImmutableSet`, `ImmutableMap`.\n\nRaz utworzone, zostają takie na zawsze. Nie przyjmują też `null`: wyjątek „at index 1” poda nawet pozycję.\n\nCo z tego masz? Taką listę może czytać wiele wątków bez blokad, możesz ją oddać obcemu kodowi i nic się nie stanie, a jako klucz mapy nie zmieni swojego `hashCode`.\n\nGuava miała to na długo przed Javą: `List.of` doszło dopiero w Javie 9. Dlatego spotkasz ją w wielu starszych projektach.' },
    3: { t: '- **Kopia** to zdjęcie pokoju: potem możesz przestawić meble, a zdjęcie się nie zmieni.\n- **Widok** to okno: nie przestawisz przez nie mebli, ale **widzisz** każdą zmianę.\n\n`ImmutableList.copyOf` robi zdjęcie, `Collections.unmodifiableList` daje okno.\n\nOba mają swoje miejsce. Zdjęcie, gdy dane mają zostać takie jak teraz. Okno, gdy odbiorca ma widzieć stan bieżący, ale nic w nim nie ruszać.' },
    4: { t: 'Oryginalna lista ma `[1]`. Tworzysz obie wersje, a potem dodajesz do oryginału 2. Kopia zostaje przy `[1]`, a widok pokazuje `[1, 2]`:' },
    5: { t: '`of` dla znanych elementów, `copyOf` dla gotowej kolekcji. Kopiowanie listy, która już jest niezmienna, nic nie kosztuje: dostajesz ten sam obiekt. Możesz więc wołać `copyOf` w każdym konstruktorze bez obaw.\n\nMetoda `add` istnieje, bo wymaga jej typ `List`, więc kod się skompiluje, a padnie dopiero w działaniu:' },
    6: { t: 'Gdy elementy zbierasz w pętli albo zależą od warunku. Dodawanie po jednym do gotowej listy kopiowałoby ją za każdym razem, a budowniczy zbiera wszystko i robi listę **raz**:' },
    7: { t: '1. `builder()` daje zwykły, zmienny pojemnik.\n2. `add` dokłada elementy. `null` odrzuca od razu, więc błąd wskaże właściwe miejsce.\n3. `build()` robi z nich niezmienną listę.\n\nBudowniczego można używać dalej. Gotowa lista już się **nie zmieni**, a następne `build()` da drugą, dłuższą.\n\nW mapach zwróć uwagę na powtórzone klucze: zwykłe `build()` rzuci wyjątek, a `buildKeepingLast()` zostawi ostatnią wartość.' },
    8: { t: '- **Kolejność**: `Set.of` i `Map.of` mogą ją zmieniać przy każdym uruchomieniu, celowo. Guava trzyma kolejność dodania, więc wynik w testach i w JSON jest powtarzalny. `List.of` kolejność trzyma zawsze.\n- **Powtórki**: `Set.of("a", "a")` rzuca wyjątek, `ImmutableSet.of("a", "a")` go pomija.\n- **Pytanie o null**: `List.of(1).contains(null)` rzuca wyjątek, a w Guavie daje `false`.\n- **Typ**: `ImmutableList` **w nazwie** mówi, że się nie zmieni. Samo `List` tego nie mówi. IDE przekreśli też `add`.' },
    9: { t: '- `Lists.partition(list, 100)`: paczki po 100.\n- `Sets.union`, `intersection`, `difference`: suma, część wspólna, różnica.\n- `Maps.difference(old, now)`: co doszło, co zniknęło i co ma inną wartość. Przydaje się do porównania ustawień.\n- `Maps.uniqueIndex(users, User::id)`: mapa po numerze. Dwa takie same numery to wyjątek.\n- `Sets.combinations(players, 2)`: wszystkie pary graczy.\n- `Lists.cartesianProduct`: każdy kolor z każdym rozmiarem.' },
    10: { t: '- **`Sets.intersection` i `Lists.transform` to widoki.** Liczą od nowa przy każdym odczycie! Funkcja, która pyta bazę, zapyta ją także przy wypisaniu listy.\n- **Lista jest niezmienna, ale obiekty w środku mogą się zmieniać.** Trzymaj w niej rekordy, napisy i daty.\n- **`final` to nie to samo.** Chroni tylko zmienną: `list.add(...)` nadal działa.\n- **`ImmutableMap` nie przyjmie dwa razy tego samego klucza.**\n- **`Arrays.asList` nie jest niezmienne.** `set` działa, a `add` rzuca wyjątek.' },
    11: { t: 'Każdy `size()` i każda pętla przelicza część wspólną od nowa. Wynik jest dobry, tylko policzony tysiące razy:' },
    12: { t: '`immutableCopy()` zamienia widok w gotowy zbiór. Liczenie odbywa się raz, a zmienna ma typ, który mówi, że wynik się nie zmieni:' },
    13: { t: '- **Nowy projekt, zwykła lista**: `List.of`, `List.copyOf`, `stream.toList()`.\n- **Stała kolejność w zbiorze i mapie, budowniczy, operacje na zbiorach**: Guava.\n- **Pola encji Hibernate**: zwykłe `List` lub `Set`, bo Hibernate podstawia własną kolekcję. Kopię oddawaj na zewnątrz.\n\nNiezależnie od wyboru kopiuj **dwa razy**: w konstruktorze, bo ten, kto podał listę, nadal ją trzyma, i w getterze, jeśli w środku masz listę zmienną. To kopia obronna.\n\nGuavy nie dodawaj dla jednej metody. Jest spora, a konflikty jej wersji to częsta przyczyna `NoSuchMethodError`. Z publicznych metod biblioteki zwracaj zwykłe `List`.' },
    14: { t: '- `of`, `copyOf`, `builder`.\n- `ImmutableSortedSet`, `ImmutableSortedMap`: posortowane.\n- `ImmutableList.sortedCopyOf(list)`: posortowana kopia.\n- `ImmutableMap.builder().buildKeepingLast()`: przy powtórce zostaje ostatnia wartość.\n- `toImmutableList()`: na końcu strumienia.\n- `Sets.powerSet`, `Sets.combinations`: wszystkie podzbiory i wybory.\n- `immutableCopy()`: gotowy zbiór z widoku.\n- W samej Javie: `List.of`, `List.copyOf`, `Collections.unmodifiableList` (widok), `list.reversed()` (widok, Java 21).' },
    15: { t: '- Oddawaj na zewnątrz kopie niezmienne, a nie swoje robocze listy.\n- Pamiętaj, co jest kopią, a co widokiem. Widok pokazuje cudze zmiany i liczy od nowa.\n- Niezmienna lista nie zamraża obiektów w środku.\n- W prostych przypadkach wystarczą `List.of` i `List.copyOf`.' },
  },
  o: {
    1: { A: 'Ma ustalony limit elementów', C: 'Zmienną oznaczono jako final', D: 'Jest zawsze posortowana' },
    13: { A: 'Do sortowania gotowej listy', C: 'Do usuwania powtórek', D: 'Do zmiany gotowej listy' },
    16: { A: 'Dodać final do zmiennej', B: 'Wywołać copyOf dwa razy' },
    20: { A: 'Trzy mapy po 10 par', B: 'Tyle par się nie zmieści' },
    25: { A: 'Tworzy kopię obu zbiorów', C: 'Sortuje wynik', D: 'Czeka na blokadę' },
    26: { A: 'Gdy wynik trafi do innego wątku', B: 'Gdy czytasz go w pętli' },
    28: { A: 'Nic, wynik jest zapamiętany', B: 'Zmiana danych w bazie' },
    30: { A: 'Baza przyjmuje najwyżej 100 wierszy', B: 'Zachować kolejność wierszy' },
    37: { A: 'Kopia zawsze będzie świeższa', C: 'copyOf usunie wtedy null', D: 'Obie listy da się potem rozdzielić' },
    39: { B: 'Bo List nie ma metody get', C: 'Bo odczyt jest szybszy', D: 'By wołający mógł ją rozszerzyć' },
    41: { A: 'Nic, pole jest prywatne', C: 'Lista skopiuje się za każdym razem', D: 'Getter zwróci null' },
    42: { A: 'Pole musi być public', B: 'Lista straci kolejność' },
    43: { B: 'Nie, potrzebna jest blokada', C: 'Tak, ale tylko jeden element', D: 'Tylko w bloku synchronized' },
    44: { A: 'Zawołasz add', B: 'Zmienisz typ zmiennej na List' },
    45: { A: 'Nic, to zwykły koszt', C: 'Lista gubi kolejność', D: 'Po 65 536 elementach padnie' },
    55: { C: 'Bez końcówki', D: '-server' },
    56: { A: 'Tak, jest bezpieczniejsza', B: 'Tak, dla szybkości' },
    57: { A: 'OutOfMemoryError', C: 'FileNotFoundException', D: 'NumberFormatException' },
    58: { A: 'Jest szybsza od innych', B: 'Jest przestarzała' },
    60: { A: 'Napis ma złe cudzysłowy', B: 'Liczby zmieniają format' },
    62: { A: 'Doda na końcu', B: 'Zastąpi ostatni element' },
    64: { A: 'Zajmuje za dużo pamięci', B: 'Nie da się jej wypisać' },
    67: { B: 'Dwa razy więcej', C: 'Zawsze dokładnie tyle samo', D: 'Więcej, bo pamięta historię' },
    72: { A: 'Nic, kopia jest darmowa', B: 'Kopiować w kilku wątkach' },
    73: { A: 'null value', C: 'invalid list', D: 'element 2 is null' },
    74: { A: 'Tak, dane będą bezpieczne', B: 'Tak, przy małej liście' },
    75: { B: 'Nic, działa od razu', C: 'Adnotacja @JsonProperty', D: 'Pusty konstruktor klasy' },
    76: { A: 'Nie mają metody equals', B: 'Są wolniejsze od List' },
    83: { B: 'Zwracają listę niezmienną', C: 'Gubią kolejność', D: 'Nie przyjmują typów generycznych' },
    85: { A: 'To dwie nazwy tego samego', C: 'Drugie to widok, pierwsze kopia', D: 'Drugie pozwala na add' },
    86: { A: 'Mniejsze zużycie pamięci', B: 'Szybsze zmiany danych' },
    87: { B: 'Kopia zapasowa bazy danych', C: 'Kopia klasy pod inną nazwą', D: 'Zapis obiektu do pliku' },
    88: { A: 'Tak, final blokuje add', B: 'Tak, od Javy 9' },
    89: { A: 'W porządku, to getter', C: 'Dodaj final do pola', D: 'Zmień typ na ArrayList' },
    90: { A: 'W porządku, to widok', B: 'Podziel pętlę na wątki' },
    91: { B: 'W porządku, policzy się raz', C: 'Dodaj Lists.reverse', D: 'Zamień listę na Set' },
    92: { A: 'Złapiesz i zignorujesz wyjątek', B: 'Zmienisz typ parametru na ArrayList' },
    93: { A: 'Brakuje klucza a', C: 'Wartości mają różne typy', D: 'Mapa jest za mała' },
    100: { A: 'Zawsze oddawaj swoją listę roboczą', B: 'Słowo final chroni każdą listę' },
  },
  w: {
    1: 'Metody add, remove i set rzucają UnsupportedOperationException, więc zawartość zostaje taka jak przy utworzeniu. final to co innego: nie pozwala podmienić zmiennej, ale samą listę można dalej zmieniać.',
    2: 'Metoda add należy do typu List, więc kompilator ją przepuszcza. ImmutableList rzuca w niej wyjątek i lista zostaje taka, jaka była. Gdyby zmienna miała typ ImmutableList, IDE przekreśliłoby add.',
    3: 'copyOf przepisał elementy do nowej listy, więc dodanie 2 do oryginału jej nie dotyczy. Wyjątku nie ma, bo zmieniasz oryginał, a nie kopię. To zdjęcie stanu z chwili wywołania.',
    4: 'unmodifiableList nic nie kopiuje, tylko zagląda do oryginału, więc pokazuje też dwójkę. Zmienić listy przez niego się nie da. Kto oddaje taki widok jako „niezmienny”, zaskoczy odbiorcę przy pierwszej zmianie.',
    5: 'List.copyOf tworzy osobną, niezmienną listę. unmodifiableList i subList to widoki na oryginał, a Arrays.asList jest widokiem na tablicę. Uwaga: copyOf rzuci wyjątek, gdy w liście jest null.',
    6: 'Zbiór trzyma każdy element raz, więc drugie „a” znika bez wyjątku. Kolejność jest taka, jak podano: c, a, b. HashSet mógłby je pomieszać, a posortowane wyszłyby z ImmutableSortedSet.',
    7: 'Set.of uznaje, że skoro wypisujesz elementy ręcznie, powtórka to pomyłka, i rzuca IllegalArgumentException. Set.copyOf tak nie robi: pominie powtórki. ImmutableSet pomija je w obu przypadkach.',
    8: 'Java miesza kolejność inną liczbą przy każdym starcie, żeby nikt na niej nie polegał. Test, który porównuje wypisany zbiór, raz przejdzie, a raz nie. ImmutableSet albo LinkedHashSet trzymają kolejność.',
    9: 'Kolejność jest częścią tego, czym jest lista: element ma pozycję 0, 1 i tak dalej. Losowa bywa tylko w Set.of i Map.of. To częsta nadmierna ostrożność po poznaniu tamtej pułapki.',
    10: 'Kolekcje Immutable odrzucają null już przy tworzeniu, a komunikat „at index 1” wskazuje pozycję. Zysk: null nie powędruje dalej. Gdy brak wartości jest dozwolony, pomiń go przed utworzeniem listy.',
    11: 'Pytanie o null jest dozwolone, a odpowiedź brzmi „nie ma”. Zabronione jest dopiero włożenie. Tu Guava jest łagodniejsza od List.of, co ujawnia się przy zamianie jednej na drugą.',
    12: 'List.of rzuca NullPointerException nawet przy samym pytaniu, także w indexOf. Kod, który działał na ArrayList, może więc paść po zamianie na List.of. Sprawdź null, zanim zapytasz.',
    13: 'Budowniczy to zmienny pojemnik na czas zbierania, a build() robi z niego gotową listę. Przydaje się w pętli i przy warunkach. Gotowej listy nie zmienia, tylko tworzy nową.',
    14: 'build() robi osobną listę z tego, co było w pojemniku, więc first zostaje przy [1]. Drugie build() dałoby [1, 2]. Można więc zbudować kilka wersji, z których każda jest niezależna.',
    15: 'Lista pilnuje, które obiekty w niej są, a nie tego, co dzieje się w ich wnętrzu. StringBuilder można zmieniać i zmiana jest widoczna. Dlatego w środku trzymaj obiekty niezmienne, np. String.',
    16: 'Gdy i lista, i elementy są niezmienne, nie ma czego zepsuć. String, liczby, LocalDate i rekordy z takimi polami są bezpieczne. Podwójne copyOf nic nie da, bo kopiuje tylko odnośniki do tych samych obiektów.',
    17: 'final mówi: ta zmienna zawsze wskaże tę samą listę. list.add(…) nadal działa, bo zmienia listę, a nie zmienną. Potrzebujesz obu rzeczy: final i niezmiennej zawartości, np. List.of.',
    18: 'Dwie wartości dla jednego klucza to zwykle pomyłka, więc metoda rzuca wyjątek „Multiple entries with same key: a=2 and a=1”. HashMap po cichu zostawiłaby 2. Map.of też rzuca wyjątek.',
    19: 'Ta wersja build świadomie pozwala na powtórki i zostawia ostatnią wartość. Pasuje do nakładania ustawień: najpierw domyślne, potem własne. Zwykłe build() rzuciłoby tu wyjątek.',
    20: 'Metoda of ma osobne wersje dla 1, 2 … 10 par, więc przy trzydziestu się nie skompiluje. Budowniczy nie ma limitu. W czystej Javie jest tak samo: Map.of do 10 par, potem Map.ofEntries.',
    21: 'Część wspólna to elementy obecne w obu zbiorach: 2 i 3. Wszystkie cztery dałoby union. Kolejność wyniku jest taka jak w pierwszym zbiorze. Wynik jest widokiem, a nie nową kolekcją.',
    22: 'Od pierwszego zbioru odejmujesz drugi: 2 i 3 są w obu, więc zostaje 1. Zamiana argumentów da 4. [1, 4], czyli to, co jest tylko w jednym z nich, daje symmetricDifference.',
    23: 'Wynik nie ma własnych danych, tylko sprawdza oba zbiory w chwili pytania. Po dodaniu trójki wspólne są 2 i 3. Gdyby to była kopia, zostałoby 1. Takie zmiany potrafią zaskoczyć w odległym miejscu kodu.',
    24: 'immutableCopy() przelicza wynik raz i zapisuje go w osobnym zbiorze, więc nic już nie jest liczone od nowa. clear() i add() na widoku rzucą wyjątek, bo jest tylko do odczytu.',
    25: 'Widok nie pamięta wyniku, więc size() sprawdza każdy element pierwszego zbioru w drugim. Przy 10 000 obrotów i dużych zbiorach to miliardy sprawdzeń. Zrób kopię przed pętlą.',
    26: 'Jedno przejście kosztuje tyle samo co utworzenie kopii, a oszczędzasz pamięć na drugi zbiór. Przy wielu odczytach kopia się zwraca. Do innego wątku widoku nie dawaj, bo sięga do zmiennych danych.',
    27: 'Lists.transform nie zapisuje wyników, tylko woła funkcję przy każdym get, więc ruszy dwa razy. stream().map(…).toList() policzyłby raz i zapamiętał. Dlatego transform pasuje tylko do tanich funkcji.',
    28: 'Wypisanie listy, pętla i size razem mogą dać kilka kompletów zapytań. W dodatku każde może zwrócić inny wynik. Użyj stream().map(…).toList(), a najlepiej jednego zapytania o wszystkie dane.',
    29: 'Drugi argument to rozmiar paczki, a nie liczba paczek: dwie pełne i jedna z resztą. Przy pomyłce wyszłoby [[1, 2, 3], [4, 5]]. Paczki są widokami na oryginalną listę.',
    30: 'Jedno wielkie zapytanie zajmuje pamięć, długo trzyma blokady i po błędzie cofa się w całości. Paczka po 500 wierszy mieści się w limitach, a powtarzasz tylko tę, która zawiodła.',
    31: 'Drugi argument, now, to prawa strona, więc są tam klucze, których nie było w old. Zniknięte poda entriesOnlyOnLeft(). Trzymaj stałą kolejność argumentów: stare, potem nowe.',
    32: 'Klucz jest w obu mapach, a wartości się różnią. Dostajesz parę: leftValue() to stara, a rightValue() nowa. Gotowy materiał na wpis „port: 80 → 8080” w historii zmian.',
    33: 'Nazwa mówi unique, czyli klucze mają być jedyne. Komunikat sam podpowiada Multimaps.index, gdy powtórki są dozwolone. Collectors.toMap z Javy też rzuci wyjątek w tej sytuacji.',
    34: 'stream().toList() oddaje listę niezmienną. collect(Collectors.toList()) zwykle da ArrayList, którą można zmieniać, i tego lepiej nie zakładać. W Guavie to samo robi toImmutableList().',
    35: 'stream().toList() przepuszcza null, bo zastępuje starszy sposób, który na to pozwalał. List.of, List.copyOf i ImmutableList odrzucają. Lista niezmienna nie zawsze znaczy więc „bez null”.',
    36: 'Skoro listy nikt nie zmieni, kopia niczym by się nie różniła, więc Guava oddaje ten sam obiekt. Tak samo robi List.copyOf dla List.of. Uwaga: porównanie == pokazuje tu tylko ciekawostkę, do treści służy equals.',
    37: 'Ochrona w konstruktorze i w getterze nic nie kosztuje, gdy dane już są niezmienne, więc możesz ją stosować zawsze. Koszt pojawia się tylko przy zwykłej ArrayList, czyli tam, gdzie kopia jest potrzebna.',
    38: 'Umowa typu List mówi: równe są listy z tymi samymi elementami w tej samej kolejności, a klasa nie ma znaczenia. Dlatego w testach możesz porównać wynik Guavy ze zwykłym List.of.',
    39: 'Sam typ List nie zdradza, czy wolno wołać add. ImmutableList mówi to wprost, także w podpowiedziach IDE. Minus: wołający też musi mieć Guavę, więc w bibliotece dla innych lepsze jest List.',
    40: 'Przyjmuj szeroko, żeby wołający mógł podać to, co ma, a kopię zrób w środku. ImmutableList zmuszałaby go do zamiany, a ArrayList odrzuciłaby List.of. Object odebrałby sprawdzanie typów.',
    41: 'Wołający dostaje twoją listę, a nie kopię, więc order.getItems().clear() opróżni zamówienie. private chroni zmienną, a nie obiekt, który oddajesz. Zwróć List.copyOf(list) albo widok tylko do odczytu.',
    42: 'Pole i zmienna wołającego wskazują tę samą listę, więc jego późniejsze add zmieni twój obiekt. Napisz this.list = List.copyOf(list). To druga połowa kopii obronnej, o której łatwo zapomnieć.',
    43: 'Kłopoty z wątkami biorą się ze zmian: jeden pisze, gdy drugi czyta. Tu nikt nie pisze, więc blokada jest zbędna. Warunek: elementy w środku też muszą być niezmienne.',
    44: 'Stara lista zostaje, a ty tworzysz nową ze starych elementów i jednego więcej. Kto trzyma starą, nic nie zauważy. Zmiana typu zmiennej na List nic nie da, bo obiekt jest ten sam.',
    45: 'Przy ostatnim elemencie kopiujesz 99 999 poprzednich, razem około 5 miliardów przepisań. Budowniczy zbiera wszystko w powiększanej tablicy i kopiuje raz. Zasada jest ta sama co przy sklejaniu napisów w pętli.',
    46: 'Zbiór usuwa drugą dziesiątkę, a Sorted ustawia resztę rosnąco. ImmutableSet zachowałby [30, 10, 20]. Własny porządek podasz przez orderedBy(comparator). Elementy muszą dać się porównać.',
    47: 'Każdy element może być w podzbiorze albo nie: 2 · 2 · 2 = 8, razem z pustym i całym. Podzbiory powstają dopiero w trakcie przeglądania, więc sam powerSet zajmuje mało pamięci.',
    48: '2 do potęgi 30 to 1 073 741 824. Dla 31 elementów Guava rzuci wyjątek „Too many elements to create power set: 31 > 30”. Gdy potrzebujesz tylko małych wyborów, użyj combinations.',
    49: 'Każdy z 4 graczy gra z 3 innymi, co daje 12, ale mecz Ola–Jan i Jan–Ola to jeden, więc dzielimy na 2. combinations nie patrzy na kolejność. 12 wyszłoby dla meczu i rewanżu.',
    50: 'Dla każdego z 3 kolorów są 4 rozmiary: 3 · 4 = 12. Dodawanie (7) liczyłoby osobne listy, a nie pary. Przy trzeciej cesze mnożysz dalej, więc liczba wariantów rośnie szybko.',
    51: 'Widok czyta oryginał od końca, więc dopisana na końcu trójka staje się pierwsza. Kopia zostałaby przy [2, 1]. To kolejna metoda Guavy, której nazwa nie zdradza, że oddaje widok.',
    52: 'Od Javy 21 listy mają reversed(). To też widok i działa w obie strony: dodanie na końcu widoku dopisze element na początku oryginału. Dla kopii napisz new ArrayList<>(list.reversed()).',
    53: 'Collections.reverse przestawia elementy w liście, którą podasz, i nic nie zwraca. Na niezmiennej liście rzuci UnsupportedOperationException. Lists.reverse oryginału nie rusza i oddaje widok.',
    54: 'Zapis to groupId:artifactId, czyli com.google.guava:guava. Wersja ma końcówkę, np. 33.4.0-jre. Pakiet w kodzie to com.google.common, co bywa mylące przy szukaniu biblioteki po nazwie klasy.',
    55: '-jre jest dla zwykłej Javy i ma metody oparte na nowszych klasach. -android działa na starszych telefonach i części z nich nie ma. Zły wybór skończy się brakiem metody w działaniu.',
    56: 'Sama Java daje wtedy to samo bez dodatkowego pliku, aktualizacji i konfliktów wersji. Guavę dodaj, gdy użyjesz kilku rzeczy, których Java nie ma, np. Multimap albo operacji na zbiorach.',
    57: 'Do programu trafia jedna wersja, a druga biblioteka woła metodę, której w niej nie ma. Kod się kompiluje, a pada w działaniu. Sprawdź mvn dependency:tree i ustal wersję w dependencyManagement.',
    58: 'Autorzy nie obiecują, że metoda zostanie w następnej wersji. We własnej aplikacji poprawisz jedną linię, ale biblioteka używana przez innych zepsuje się u nich. Przestarzałe metody mają inną adnotację, @Deprecated.',
    59: 'Wpisy wychodzą tak, jak je dodałeś, więc wynik jest powtarzalny. HashMap i Map.of tego nie obiecują. Posortowaną wersję daje ImmutableSortedMap, a w czystej Javie kolejność trzyma LinkedHashMap.',
    60: 'Map.of celowo zmienia kolejność między uruchomieniami, więc napis bywa {b=2, a=1}. Porównuj mapy przez equals, które na kolejność nie patrzy. Taki test potrafi przechodzić u ciebie, a padać na serwerze.',
    61: 'Lista z Arrays.asList opakowuje tablicę: rozmiar jest stały, ale elementy można podmieniać. Zmiana trafi też do tablicy, z której powstała. Prawdziwie niezmienną da List.of("a", "b").',
    62: 'Tablica pod spodem ma stałą długość, więc nie ma gdzie dopisać i leci UnsupportedOperationException. Potrzebujesz listy, która rośnie? new ArrayList<>(Arrays.asList(…)).',
    63: 'static final chroni zmienną, a List.of zawartość, więc razem dają prawdziwą stałą. Przy tablicy każdy może napisać DAYS[0] = "x", a przy ArrayList dodać element. Zmiana dotknęłaby całego programu.',
    64: 'final pilnuje tylko, na którą tablicę wskazuje zmienna. COLORS[0] = "x" z dowolnej klasy zmieni „stałą” wszystkim. Zamień ją na List.of albo zwracaj kopię przez clone().',
    65: 'Zbiór bierze każdy element raz i trzyma kolejność pierwszych wystąpień, więc [b, a, b] da [b, a]. To wygodny sposób na usunięcie powtórek. Set.of w tej sytuacji rzuciłby wyjątek.',
    66: 'LinkedHashSet pamięta kolejność dodania, a distinct() zostawia pierwsze wystąpienie. HashSet i Set.copyOf kolejności nie obiecują, a TreeSet posortuje. Na małych danych HashSet często wygląda dobrze, i to myli.',
    67: 'ArrayList trzyma wolne miejsca na przyszłe elementy, a niezmienna lista ma tablicę na wymiar. Przy dużej liczbie małych list robi to różnicę. Historii zmian nie ma, bo nie ma zmian.',
    68: 'sort przestawia elementy w miejscu, a to zmiana, więc rzuca wyjątek, nawet gdy lista już jest posortowana. Zrób kopię: list.stream().sorted().toList() albo ImmutableList.sortedCopyOf(list).',
    69: 'Widok nie wiedziałby, do którego zbioru dodać, więc każda zmiana rzuca UnsupportedOperationException. Dodaj element do jednego ze zbiorów źródłowych, a w wyniku pojawi się sam.',
    70: 'retainAll usuwa ze zbioru a wszystko, czego nie ma w b, więc tracisz pierwotne dane. Sets.intersection niczego nie zmienia. Bez Guavy: skopiuj a do nowego HashSet i dopiero na kopii zawołaj retainAll.',
    71: 'Widok sprawdza warunek przy każdym odczycie, więc nowy pasujący wpis od razu w nim widać. Działa to też w drugą stronę: put na widoku trafi do oryginału, a wartość niespełniająca warunku rzuci wyjątek.',
    72: 'Każdy getter przepisuje 5 milionów odnośników, a woła go zapewne kilka miejsc na raz. Trzymaj w polu gotową, niezmienną listę i zwracaj ją bez kopiowania. Druga możliwość to unmodifiableList.',
    73: 'Dostajesz NullPointerException „at index 1”, a liczenie zaczyna się od 0, więc chodzi o drugi element. Przy liście z pliku od razu wiesz, który wiersz sprawdzić. List.of podaje mniej wygodny komunikat.',
    74: 'Hibernate wstawia w pole własną listę, która śledzi zmiany i ładuje dane na żądanie, a nie umie zrobić ImmutableList. Pole ma być typu List lub Set. Niezmienną kopię oddawaj w getterze.',
    75: 'Jackson nie zna klas Guavy, więc bez modułu nie wie, jak utworzyć ImmutableList. Moduł trzeba dodać do projektu i zarejestrować. Pole zwykłego typu List i List.copyOf w konstruktorze załatwią to bez dodatków.',
    76: 'Kto użyje twojej biblioteki, dostanie Guavę w narzuconej wersji i ryzyko konfliktu ze swoją. Zwracaj List, a w środku używaj, czego chcesz. To samo dotyczy typów z każdej innej biblioteki.',
    77: 'Chodzi o powtarzalność, a nie o szybkość: ImmutableSet wypisze elementy w kolejności dodania, a Set.of za każdym razem może inaczej. Jeszcze lepiej porównywać zbiory przez equals, a nie jako napisy.',
    78: 'Podpowiedzi zależą od typu zmiennej, a List ma normalne add. Błąd wyjdzie dopiero w działaniu. Zmień typ zmiennej na ImmutableList, a IDE pokaże add przekreślone, bo Guava oznaczyła je jako przestarzałe.',
    79: 'Nowa ArrayList dostaje te same elementy i można ją zmieniać, a stara zostaje. Rzutowanie skończy się ClassCastException, bo obiekt jest innej klasy. List.copyOf znów da listę niezmienną.',
    80: 'Usuwanie to zmiana, więc rzuca wyjątek. Odczyt, czyli get, stream, contains, działa jak zawsze. Do pominięcia elementu użyj strumienia z filter i toList(), co da nową listę.',
    81: 'Zawsze dostajesz tę samą, wspólną pustą listę, więc nic to nie kosztuje. To dobry wynik metody, gdy nic nie znaleziono: pętla po niej nie zrobi żadnego obrotu, a wołający nie sprawdza null.',
    82: 'Guava miała je kilka lat przed Javą 9 z 2017 roku i dlatego jest w tylu starszych projektach. Przy przenoszeniu na List.of uważaj na różnice: powtórki w Set.of i contains(null).',
    83: 'Przed Javą 7 trzeba było pisać typ dwa razy: new ArrayList<Map<String, Integer>>(). Metoda to skracała. Dziś puste <> robi to samo, więc zostaje tylko zbędna zależność.',
    84: 'Widok sięga do twojej mapy, więc pokazuje bieżący stan, a zmian nie przyjmie. Kopia pokazałaby stan z chwili wywołania. Uwaga: gdy mapę zmieniasz w innym wątku, oryginałem powinna być ConcurrentHashMap.',
    85: 'Podaj przykład: tworzysz widok, zmieniasz oryginał i zmiana jest w nim widoczna. W kopii nie. Dodaj metody: unmodifiableList kontra List.copyOf. To pytanie sprawdza, czy rozumiesz odnośniki.',
    86: 'Wymień trzy: wątki bez blokad, nikt nie zmieni danych za plecami, stały hashCode. Dodaj uczciwie koszt: każda zmiana to nowy obiekt, więc pamięci idzie więcej, a nie mniej.',
    87: 'Klasa kopiuje listę, gdy ją dostaje, i gdy ją oddaje, więc nikt z zewnątrz nie zmieni jej stanu. Powiedz też, kiedy kopia jest zbędna: dla String, LocalDate i list już niezmiennych.',
    88: 'final nie pozwala przypisać zmiennej innej listy, ale add i clear nadal działają. private też nie wystarczy, jeśli oddajesz tę listę w getterze. Potrzebna jest niezmienna zawartość: List.copyOf.',
    89: 'Ktoś napisze cart.getItems().clear() i opróżni koszyk z pominięciem twoich reguł. final w polu tego nie zatrzyma. Zwróć List.copyOf(items) albo Collections.unmodifiableList(items).',
    90: 'Zbiory się w pętli nie zmieniają, więc wynik jest za każdym razem ten sam, a liczysz go 10 000 razy. Jedno immutableCopy() przed pętlą rozwiązuje sprawę. Wątki tylko rozłożyłyby zbędną pracę.',
    91: 'transform woła loadAvatar przy każdym get, więc wyświetlenie strony i zapis do logu to dwa pobrania. stream().map(this::loadAvatar).toList() pobierze raz. Nazwa load w funkcji to dobry sygnał ostrzegawczy.',
    92: 'Metoda, która sortuje cudzą listę, zmienia dane wołającego, i wyjątek tylko to ujawnił. Zrób new ArrayList<>(list) i sortuj kopię. Parametr ArrayList przeniósłby kłopot na każdego, kto woła.',
    93: 'Komunikat podaje obie wartości, więc łatwo znaleźć miejsce. HashMap po cichu zostawiłaby jedną i błąd wyszedłby po tygodniach. Usuń powtórkę, a jeśli ma być dozwolona, użyj buildKeepingLast().',
    94: 'unmodifiableList daje widok: zmiany w oryginale są w nim widoczne. Pozostałe przepisują elementy do nowej listy. Kopie są zawsze płytkie, więc same obiekty w środku pozostają wspólne.',
    95: 'Pole players jest final, ale lista pod nim może być zwykłą ArrayList, którą ktoś trzyma i zmienia. Dodaj zwarty konstruktor: players = List.copyOf(players);. Dopiero wtedy rekord jest naprawdę niezmienny.',
    96: 'Porównania map i operacji na zbiorach bez zmiany oryginałów Java nie ma gotowych. List.of, new ArrayList<>() i "ab".repeat(3) już ma, więc tam Guava nic nie dodaje.',
    97: 'List.copyOf jest w Javie od wersji 10. Klasy z „s” na końcu, czyli Sets, Lists i Maps, pochodzą z pakietu com.google.common.collect. Wyjątek od tej wskazówki to Collections i Arrays, które są z Javy.',
    98: 'copyOf w nazwie oznacza kopię, i w Guavie, i w Javie. Sets.union i unmodifiableList to widoki na dane źródłowe, więc pokażą późniejsze zmiany.',
    99: 'ImmutableSet pomija powtórki, a Set.of uznaje je za błąd. Set.of kolejności nie trzyma, Lists.transform liczy przy każdym odczycie, a obiekty wewnątrz niezmiennej listy nadal można zmieniać.',
    100: 'Najwięcej błędów bierze się z oddania własnej listy albo z wzięcia widoku za kopię. final zawartości nie chroni. Narzędzie jest mniej ważne: w prostych przypadkach wystarczą List.of i List.copyOf.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: kopia, widok i liczenie od nowa', t: 'Zaczynamy od listy `[1]` i robimy z niej kilka rzeczy naraz.\n\n1. **Kopia i widok.** Po dodaniu 2 do oryginału kopia ma nadal `[1]`, a widok `[1, 2]`.\n2. **Kopia kopii.** `copyOf` niezmiennej listy oddaje **ten sam** obiekt. Nic nie kopiuje.\n3. **`Lists.transform` to widok.** Liczymy wywołania funkcji. Dwa wypisania listy z trzema elementami to sześć wywołań. Gotowa kopia liczy trzy razy i koniec.\n4. **Zmienny obiekt w środku.** Lista jest niezmienna, a jej zawartość i tak się zmieniła.\n5. **Pytanie o `null`.** `List.of` rzuca wyjątek, Guava odpowiada `false`.\n6. **Powtórzony klucz.** `build()` rzuca wyjątek, `buildKeepingLast()` bierze ostatni.', k: String.raw`import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.Lists;

List<Integer> numbers = new ArrayList<>(List.of(1));
ImmutableList<Integer> copy = ImmutableList.copyOf(numbers);
List<Integer> view = Collections.unmodifiableList(numbers);
numbers.add(2);
System.out.println("1. kopia " + copy + ", widok " + view);
System.out.println("2. copyOf kopii to ten sam obiekt: " + (ImmutableList.copyOf(copy) == copy));

int[] calls = {0};
List<String> lazy = Lists.transform(List.of("a", "b", "c"), text -> { calls[0]++; return text.toUpperCase(); });
String twice = "" + lazy + lazy;
int lazyCalls = calls[0];
calls[0] = 0;
List<String> ready = ImmutableList.copyOf(lazy);
twice = "" + ready + ready;
System.out.println("3. widok: wywolan " + lazyCalls + ", kopia: " + calls[0]);

ImmutableList<StringBuilder> builders = ImmutableList.of(new StringBuilder("kot"));
builders.getFirst().append("ka");
System.out.println("4. w srodku: " + builders);

try {
    List.of(1).contains(null);
} catch (NullPointerException e) {
    System.out.println("5. List.of: NullPointerException, Guava: " + ImmutableList.of(1).contains(null));
}

ImmutableMap.Builder<String, Integer> prices = ImmutableMap.<String, Integer>builder().put("kubek", 20).put("kubek", 25);
try {
    prices.buildOrThrow();
} catch (IllegalArgumentException e) {
    System.out.println("6. powtorzony klucz: wyjatek, buildKeepingLast: " + prices.buildKeepingLast());
}
// Wynik:
// 1. kopia [1], widok [1, 2]
// 2. copyOf kopii to ten sam obiekt: true
// 3. widok: wywolan 6, kopia: 3
// 4. w srodku: [kotka]
// 5. List.of: NullPointerException, Guava: false
// 6. powtorzony klucz: wyjatek, buildKeepingLast: {kubek=25}`,
    grafika: { plik: 'kopia-widok', svg: ['tabele', { title: 'Kopia, widok czy zwykła lista?', alt: 'Tabela sześciu sposobów oddania listy: zwykła lista, final, Arrays.asList, unmodifiableList, List.copyOf i ImmutableList.copyOf. Pokazano, czy odbiorca może ją zmienić i czy zobaczy późniejsze zmiany oryginału. Kopie chronią w obu przypadkach.', note: 'Dwa razy „nie” daje tylko kopia.', tables: [{ name: 'Oddajesz swoją listę', cols: ['co oddajesz', 'odbiorca ją zmieni?', 'zobaczy twoje zmiany?'], rows: [['samą listę', 'tak', 'tak'], ['pole z final', 'tak', 'tak'], ['Arrays.asList(tablica)', 'set tak, add nie', 'tak'], ['unmodifiableList', 'nie', 'tak'], ['List.copyOf', 'nie', 'nie'], ['ImmutableList.copyOf', 'nie', 'nie']], cell: { '0,1': 'no', '0,2': 'no', '1,1': 'no', '1,2': 'no', '2,1': 'host', '2,2': 'no', '3,1': 'ok', '3,2': 'host', '4,1': 'ok', '4,2': 'ok', '5,1': 'ok', '5,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: ustawienia, których nikt nie podmieni', t: 'Program ma ustawienia i listę serwerów. Przy ponownym wczytaniu pokazuje, **co** się zmieniło, i dzieli serwery na paczki.\n\n1. **`Settings` kopiuje na wejściu.** Kto podał mapę, nadal ją trzyma i może zmienić. Nasza kopia już tego nie zobaczy.\n2. **Na wyjściu kopia nie jest potrzebna.** Pola są niezmienne, więc oddajemy je wprost.\n3. **Typ `ImmutableMap` w polu rekordu** mówi czytelnikowi, że nikt tego nie ruszy. Konstruktor przyjmuje zwykłe `Map` i `List` w metodzie `of`.\n4. **`Maps.difference`** dzieli klucze na cztery grupy: takie same, zmienione, tylko stare i tylko nowe.\n5. **Podmiana całości.** Nowe ustawienia to nowy obiekt. Inny wątek widzi albo komplet starych, albo komplet nowych, nigdy mieszankę. Dlatego pole jest `volatile`.\n6. **`Lists.partition`** tnie listę na paczki po dwa.', k: String.raw`import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.Lists;
import com.google.common.collect.MapDifference;
import com.google.common.collect.Maps;

record Settings(ImmutableMap<String, String> values, ImmutableList<String> servers) {
    static Settings of(Map<String, String> values, List<String> servers) {
        return new Settings(ImmutableMap.copyOf(values), ImmutableList.copyOf(servers));
    }
}

class Application {
    private volatile Settings settings;
    Application(Settings settings) { this.settings = settings; }

    Settings settings() { return settings; }

    List<String> reload(Settings next) {
        MapDifference<String, String> difference = Maps.difference(settings.values(), next.values());
        List<String> report = new ArrayList<>();
        difference.entriesDiffering().forEach((key, pair) -> report.add("zmiana " + key + ": " + pair.leftValue() + " -> " + pair.rightValue()));
        difference.entriesOnlyOnLeft().forEach((key, value) -> report.add("usunieto " + key));
        difference.entriesOnlyOnRight().forEach((key, value) -> report.add("dodano " + key + "=" + value));
        settings = next;                                        // jedna podmiana, komplet nowych ustawien
        return report;
    }
}

Map<String, String> fromFile = new LinkedHashMap<>();
fromFile.put("port", "8080");
fromFile.put("jezyk", "pl");
fromFile.put("debug", "true");
List<String> servers = new ArrayList<>(List.of("s1", "s2", "s3", "s4", "s5"));

Application application = new Application(Settings.of(fromFile, servers));
fromFile.put("port", "1");                                      // ktos psuje mape po fakcie
servers.clear();
System.out.println("po zabawie z oryginalem: " + application.settings());

try {
    application.settings().servers().add("obcy");
} catch (UnsupportedOperationException e) {
    System.out.println("dopisanie z zewnatrz: odmowa");
}

Map<String, String> next = new LinkedHashMap<>(application.settings().values());
next.put("port", "9090");
next.remove("debug");
next.put("limit", "50");
application.reload(Settings.of(next, application.settings().servers())).forEach(System.out::println);
System.out.println("paczki: " + Lists.partition(application.settings().servers(), 2));
// Wynik:
// po zabawie z oryginalem: Settings[values={port=8080, jezyk=pl, debug=true}, servers=[s1, s2, s3, s4, s5]]
// dopisanie z zewnatrz: odmowa
// zmiana port: 8080 -> 9090
// usunieto debug
// dodano limit=50
// paczki: [[s1, s2], [s3, s4], [s5]]` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`UnsupportedOperationException` przy `add`.** Lista jest niezmienna. Zrób `new ArrayList<>(lista)`, jeśli chcesz ją zmieniać.\n- **Lista zmienia się sama.** Masz widok albo ktoś trzyma oryginał. Zrób kopię.\n- **Program zwalnia przy zwykłym czytaniu.** `transform` lub `intersection` liczy od nowa. Dodaj `copyOf`.\n- **`NullPointerException: at index 2`.** W danych jest `null`. Odfiltruj go przed kopiowaniem.\n- **„Multiple entries with same key”.** Dwa takie same klucze. Sprawdź dane albo użyj `buildKeepingLast`.\n- **Test raz przechodzi, raz nie.** Kolejność w `Set.of` i `Map.of` jest losowa. Porównuj zbiory albo użyj Guavy.\n- **`NoSuchMethodError` w klasie z `com.google`.** Dwie wersje Guavy. Sprawdź `mvn dependency:tree`.\n- **Zmienił się obiekt w niezmiennej liście.** Zamrożona jest lista, a nie jej elementy.' },
];
