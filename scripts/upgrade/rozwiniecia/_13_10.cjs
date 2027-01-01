// 13/10 Guava, Multimap i inne struktury: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: '`Map<String, Map<String, List<Integer>>>`. Kto to przeczyta? I kto pamięta, żeby przy pierwszej ocenie utworzyć obie brakujące kolekcje? Guava ma gotowe struktury na takie sytuacje. Każda ma prostą nazwę i jedno zadanie.\n\nPo tej lekcji będziesz umieć:\n\n- dobrać strukturę do pytania, które zadajesz danym,\n- uniknąć typowych pomyłek z `size()` i widokami,\n- ocenić, kiedy wystarczy zwykły strumień z `groupingBy`.' },
    2: { t: '- `Multimap`: jeden klucz, **wiele** wartości.\n- `Multiset`: **liczy** powtórzenia.\n- `BiMap`: szukasz w **obie** strony.\n- `Table`: **wiersz i kolumna**, jak w arkuszu.\n\nWszystkie da się zastąpić zwykłymi mapami. Różnica: tu pustą listę, licznik czy drugą mapę prowadzi biblioteka, a nie ty.\n\nTworzysz je metodą `create()`, a nie przez `new`: `HashBiMap.create()`. Pierwszy człon nazwy mówi, co jest w środku. `ArrayListMultimap` trzyma wartości w liście, a `HashMultimap` w zbiorze.' },
    3: { t: '- `Multimap`: uczeń i wszystkie jego oceny.\n- `Multiset`: ile razy padło każde słowo na lekcji.\n- `BiMap`: numer w dzienniku i nazwisko.\n- `Table`: uczeń × przedmiot = ocena.\n\nZauważ, że wybór zależy od **pytania**, a nie od danych. Te same oceny to `Multimap`, gdy pytasz „jakie oceny ma Ala?”, a `Table`, gdy pytasz „jaką ocenę ma Ala z polskiego?” i „kto co dostał z polskiego?”.' },
    4: { t: 'Każda zastępuje kawałek kodu, który inaczej piszesz sam, zwykle z warunkiem „a co, jeśli jeszcze tego nie ma”. To właśnie ten warunek najczęściej się zapomina.' },
    5: { t: 'Nie tworzysz list sam, a brak klucza daje **pustą** listę. Typ zmiennej `ListMultimap` zamiast `Multimap` sprawia, że `get` zwraca `List`, więc możesz pytać o kolejność i `get(0)`.\n\nWybierz odmianę według danych: dwie piątki to dwie oceny, więc lista. Ten sam tag dwa razy to nadal jeden tag, więc `HashMultimap`:' },
    6: { t: '`inverse()` odwraca mapę, `row` i `column` wycinają fragment tabeli. Pustej komórki `Table` nie zamienia na nic: `get` zwraca `null`. Dlatego `int grade = grades.get("Jan", "polski")` może rzucić `NullPointerException`:' },
    7: { t: '`inverse()` nie robi kopii. To **ta sama** mapa oglądana z drugiej strony.\n\n1. Dodajesz wpis w jednej.\n2. Druga od razu go widzi.\n\nDlatego wartości też muszą być **jedyne**: gdyby Nowak miał numer 1 i 7, pytanie „jaki numer ma Nowak?” nie miałoby odpowiedzi. Kod kraju i jego nazwa pasują. Osoba i miasto już nie.\n\nSzybkie szukanie w obie strony kosztuje pamięć, bo w środku są dwa indeksy.' },
    8: { t: 'Tu `remove` zabiera **jedną** sztukę. W `Bag` z Commons zabierał wszystkie! `size()` liczy sztuki, a `elementSet()` podaje różne elementy.\n\nDwa takie zbiory są równe, gdy mają te same elementy i liczby sztuk, więc sprawdzenie anagramu to jedno `equals`:' },
    9: { t: 'Dane masz już w liście? Wystarczy strumień:\n\n- `groupingBy(User::city)`: grupy,\n- `groupingBy(x -> x, counting())`: liczniki.\n\nGuava wygrywa, gdy struktura żyje **dłużej** i stale do niej dokładasz, np. zdarzenia napływają cały dzień. Strumień musiałby za każdym razem liczyć wszystko od początku.\n\nInna różnica: dla brakującej grupy wynik `groupingBy` zwróci `null`, a `Multimap` pustą listę. Jeśli w projekcie nie ma Guavy, a liczysz raz, `merge` załatwi sprawę.' },
    10: { t: '- **`BiMap.put` z zajętą wartością rzuca wyjątek.** To dobrze, bo pokazuje konflikt.\n- **`Multimap.size()` liczy pary, a nie klucze.** Uczniów da `keySet().size()`.\n- **`multimap.get(key)` to widok**: `add` na nim zmienia mapę, a dokładanie w trakcie pętli po nim rzuci wyjątek.\n- **Uczeń bez ocen znika.** `Multimap` nie trzyma kluczy bez wartości.\n- **`HashMultimap` pomija powtórzone pary.** Dwa takie same zakupy zapiszą się raz.\n- **Wiele wątków**: żadna z tych struktur nie ma ochrony. Potrzebne jest `Multimaps.synchronizedListMultimap`.' },
    11: { t: 'Zwykła mapa by to przyjęła i nikt by nie zauważył, że Nowak ma dwa numery. `BiMap` odmawia i podaje, która wartość jest zajęta:' },
    12: { t: '`forcePut` **usuwa** starą parę i wstawia nową. Używaj, gdy naprawdę chcesz zmienić numer. Wstawiony wszędzie „żeby nie było wyjątków” po cichu kasuje dane:' },
    13: { t: 'Piąta przydatna struktura. Zamiast drabinki `if` wpisujesz przedziały:\n\n- `Range.closedOpen(0, 18)`: od 0 do 17,\n- `Range.atLeast(18)`: od 18 w górę.\n\n`ages.get(17)` od razu zwróci właściwą nazwę, a dla −1 da `null`, bo żaden przedział nie pasuje.\n\n**Closed** znaczy, że granica należy, a **open**, że nie. Zapis closedOpen sprawia, że sąsiednie przedziały stykają się bez dziur i bez nakładania. Gdy dołożysz przedział, który nachodzi na stary, nowy wygrywa we wspólnej części.\n\nDziała też dla dat, np. cennik ważny w różnych okresach. W czystej Javie podobnie użyjesz `TreeMap` i `floorEntry`.' },
    14: { t: '- `Multimap`: `put`, `get`, `putAll`, `replaceValues`, `removeAll`, `asMap`, `entries`.\n- `Multimaps.index(users, User::city)`: grupowanie listy.\n- `Multiset`: `count`, `elementSet`, `setCount`, `add(x, 3)`.\n- `Multisets.copyHighestCountFirst`: najczęstsze na początku.\n- `BiMap`: `inverse`, `forcePut`.\n- `Table`: `row`, `column`, `cellSet`. `TreeBasedTable` jest posortowana.\n- `RangeMap`: `TreeRangeMap.create()`.\n- `EvictingQueue.create(5)`: tylko 5 ostatnich.\n- `ImmutableListMultimap.copyOf`: bezpieczna kopia do oddania na zewnątrz.' },
    15: { t: '- Dobierz strukturę do pytania, a kod sam się skróci.\n- `size()` liczy pary, `get` i `inverse()` to widoki, a `BiMap` wymaga jedynych wartości.\n- Do jednorazowego grupowania wystarczy strumień, do jednego licznika `merge`.\n- Z publicznych metod zwracaj zwykłe kolekcje, żeby nie narzucać Guavy.' },
  },
  o: {
    1: { C: 'Multiset' },
    5: { A: 'Do sortowania elementów', C: 'Do łączenia dwóch map', D: 'Do usuwania powtórzeń' },
    7: { B: 'Na nic, to te same metody', C: 'Multiset nie liczy sztuk', D: 'Multiset gubi null' },
    10: { A: 'Powtórzone klucze', B: 'Stałą kolejność wpisów' },
    16: { A: 'Osoba i miasto', B: 'Produkt i cena' },
    17: { A: 'Tabelą w bazie danych', C: 'Listą list o równej długości', D: 'Mapą z jednym kluczem i dwiema wartościami' },
    22: { A: 'Table z dwoma wartościami', B: 'BiMap' },
    23: { B: 'Nie, rekord nie może być kluczem', C: 'Tylko przy małych danych', D: 'Tak, ale wtedy brak odczytu' },
    25: { A: 'Przedział nie ma granic', C: 'Granice nie należą', D: 'Przedziału nie da się zmienić' },
    27: { B: 'Zajmują mniej pamięci', C: 'Są szybciej przeszukiwane', D: 'Inne odmiany są przestarzałe' },
    34: { A: 'Dodać final do zmiennej', B: 'Zadeklarować wynik jako Collection' },
    36: { A: 'Tak, get zwróci pustą listę', B: 'Tak, wystarczy keySet' },
    38: { A: 'Collectors.joining', B: 'Collectors.toSet' },
    43: { D: 'Multimap.create()' },
    44: { A: 'Zajmuje mniej pamięci', B: 'Przyjmuje więcej wartości' },
    45: { A: 'Mapa z kolejnością dodania', C: 'Mapa z jedną wartością na klucz', D: 'Mapa bezpieczna dla wątków' },
    46: { A: 'Nic, ma wbudowane blokady', B: 'Zapis się tylko spowolni' },
    47: { B: 'Nic nie robić, Jackson ją zna', C: 'Dodać @JsonProperty do pola', D: 'Zapisać wynik toString' },
    48: { A: 'Tak, jak zwykła mapa', B: 'Tak, z adnotacją @OneToMany' },
    50: { A: 'groupingBy przy każdym pytaniu', B: 'BiMap' },
    56: { A: 'Żadna, działają tak samo', B: 'W Multimap to zawsze kopia bez powtórek' },
    57: { A: 'Nie liczy powtórzeń', C: 'Jest tylko do odczytu', D: 'Pamięta kolejność dodania' },
    58: { A: 'Nic, napis jest zawsze ten sam', B: 'Liczniki mogą się zmienić' },
    61: { A: 'Czy oba zbiory są równe', C: 'Czy mają wspólny element', D: 'Czy magazyn jest posortowany' },
    62: { A: 'Sumę obu zbiorów', B: 'To, co doszło' },
    64: { A: 'Wyjątek o nakładaniu', B: 'Stary zostanie bez zmian' },
    65: { A: 'HashMap i containsKey', C: 'LinkedHashMap i get', D: 'TreeSet i first' },
    66: { A: 'Zgubiona kolejność kluczy', B: 'Powtórzone wartości' },
    68: { A: 'Pierwsza nie ma metody row', B: 'Druga nie ma kolumn' },
    70: { A: 'Dodam Guavę do projektu', B: 'Dodam Commons Collections' },
    71: { D: 'multimapOfIntegers' },
    72: { A: 'Tak, jest najczytelniejsza', B: 'Tak, zwrócone jako Object' },
    73: { A: 'Procesor, bo pracy jest mniej', C: 'Baza, bo zapytań jest mniej', D: 'Nikt, to tylko nazwa' },
    74: { A: 'Tyle samo', B: 'Mniej, bo wartości są jedyne' },
    75: { B: 'Znajduje od razu', C: 'Rzuca wyjątek', D: 'Sortuje i dzieli na pół' },
    76: { A: 'Nic, hashCode liczy się raz', B: 'Dostaniesz wyjątek przy zmianie' },
    81: { A: 'Rośnie bez limitu', C: 'Trzyma elementy posortowane', D: 'Rzuca wyjątek, gdy jest pełna' },
    83: { B: 'Tak, tylko dla int i long', C: 'Tak, dla każdego Number', D: 'Tylko dla liczb i znaków' },
    84: { A: 'BiMap<LocalDate, Price>', B: 'Multiset<Price>' },
    85: { A: 'put z tym samym kluczem', C: 'BiMap<K, V>', D: 'TreeMap<K, V>' },
    86: { A: 'Do liczenia wartości', B: 'Do bezpiecznej pracy wątków' },
    87: { B: 'Multiset jest posortowany', C: 'Set przyjmuje powtórki', D: 'Niczym, to stara nazwa Set' },
    88: { A: 'Zawsze jej używam', B: 'Gdy danych jest dużo' },
    89: { A: 'W porządku, size liczy klucze', C: 'Użyj entries().size()', D: 'Użyj values().size()' },
    90: { A: 'W porządku, brak wyjątków', B: 'Dodaj catch wokół forcePut' },
    91: { B: 'W porządku, zbiór jest szybszy', C: 'Użyj BiMap', D: 'Użyj Multiset klientów' },
    92: { A: 'W porządku, jest czytelnie', B: 'Multiset przedziałów' },
    95: { B: 'Wyjątek o powtórce', C: 'Tylko ostatni', D: 'Tylko pierwszy' },
    100: { A: 'Mapa map jest najczytelniejsza', B: 'BiMap pasuje do każdych danych' },
  },
  w: {
    1: 'Multi znaczy „wiele”, a map to przypisanie wartości do klucza. BiMap wymaga jednej, jedynej wartości, Multiset liczy sztuki elementów bez kluczy, a Table ma dwa klucze i jedną wartość.',
    2: 'Drugie put dokłada ocenę do listy pod kluczem Ala, zamiast zastąpić pierwszą. Kolejność jest taka jak dodawanie, bo w środku jest ArrayList. Zwykła mapa zostawiłaby samo 4.',
    3: 'Multimap nigdy nie zwraca null dla brakującego klucza, więc pętla po wyniku jest zawsze bezpieczna. Samo pytanie nie dodaje Zoe do mapy. Uwaga: asMap().get("Zoe") daje już null, jak zwykła mapa.',
    4: 'size liczy pary klucz–wartość, czyli oceny: dwie Ali i jedna Jana. Liczbę uczniów da keySet().size(), tu 2. To najczęstsza pomyłka po przejściu ze zwykłej mapy, gdzie obie liczby są takie same.',
    5: 'To zbiór z licznikami: pamięta, ile razy dodano każdy element. Powtórzeń nie usuwa, tylko je zlicza, a posortowaną wersję daje dopiero TreeMultiset. Przydaje się do słów, głosów i stanów magazynu.',
    6: 'remove zabiera jedną sztukę, tak jak w liście, więc z trzech zostają dwie. Wszystkie naraz usuniesz przez setCount("a", 0). Zero wyszłoby w worku Bag z Commons Collections.',
    7: 'Bag.remove(x) usuwa wszystkie sztuki, a Multiset.remove(x) jedną. Kod się skompiluje, a stany magazynu zaczną się różnić. Inaczej zachowuje się też add: Bag zwraca false przy powtórce, a Multiset true.',
    8: 'Czego nie ma, tego jest zero sztuk, więc wynik można od razu dodać lub porównać. Zwykła mapa liczników oddałaby null i trzeba by pamiętać o getOrDefault. Wyjątku nie ma nigdy.',
    9: 'size liczy sztuki: dwa koty i pies to 3. elementSet zbiera różne elementy, więc są 2. Dzieląc pierwszą liczbę przez drugą, dowiesz się, ile razy średnio pada jedno słowo.',
    10: 'W środku są dwa indeksy: po kluczu i po wartości, więc szukanie działa od razu w obie strony. W HashMap trzeba przejrzeć wszystkie wpisy. Klucze w żadnej z nich nie mogą się powtarzać.',
    11: 'inverse zamienia strony: nazwisko staje się kluczem, a numer wartością. Pytasz więc o Nowaka i dostajesz 1. Sama BiMap się nie zmienia, a obie strony pokazują te same dane.',
    12: 'Gdyby Nowak miał numery 1 i 7, inverse nie wiedziałaby, który oddać. Dlatego put rzuca IllegalArgumentException „value already present: Nowak”. Zwykła mapa przyjęłaby oba wpisy bez słowa.',
    13: 'forcePut zwalnia zajętą wartość: usuwa parę 1–Nowak i wstawia 7–Nowak. W mapie nadal jest jeden wpis. Pytanie o numer 1 da teraz null, więc upewnij się, że nikt go już nie używa.',
    14: 'Wartość „Lis” jest wolna, a klucz 1 dostaje ją zamiast „Nowak”, jak w zwykłej mapie. Wyjątek pojawia się tylko przy powtórzonej wartości pod innym kluczem. „Nowak” przestaje istnieć po obu stronach.',
    15: 'numbers to nie kopia, tylko druga strona tej samej mapy, więc nowy wpis widać od razu. Działa to też odwrotnie: put na numbers zmieni register. Kopię zrobisz przez ImmutableBiMap.copyOf.',
    16: 'Jeden pokój ma jednego lokatora i odwrotnie, więc żadna strona się nie powtarza. W jednym mieście mieszka wiele osób, a cenę 10 zł ma wiele produktów. Tam druga para rzuciłaby wyjątek.',
    17: 'Wartość wskazują dwa klucze: wiersz i kolumna, np. uczeń i przedmiot. Zastępuje mapę map i sama tworzy brakujące wiersze. Z bazą danych łączy ją tylko nazwa, wszystko jest w pamięci.',
    18: 'row oddaje cały wiersz jako mapę: przedmiot i ocena. Ucznia w wyniku nie ma, bo to o niego pytałeś. Wynik jest widokiem, więc dopisanie do niego zmieni tabelę.',
    19: 'column wycina kolumnę: kto i jaką ocenę ma z polskiego. W HashBasedTable jest to wolniejsze niż row, bo trzeba zajrzeć do każdego wiersza. Częste pytania ustaw więc jako wiersz.',
    20: 'Pusta komórka daje null, tak jak w zwykłej mapie. Pustą listę zwraca tylko Multimap, bo ona trzyma kolekcje. Sprawdź wynik albo użyj contains("Ala", "polski").',
    21: 'Metoda oddaje null typu Integer, a przypisanie do int wymaga liczby, więc zamiana rzuca NullPointerException. Kompilator nic nie powie. Zero by myliło: „nie ma oceny” to nie to samo co ocena 0.',
    22: 'Table ma tylko dwa klucze. Rekord Key(year, city, product) łączy trzy wartości w jeden klucz z gotowym equals i hashCode, a nazwy pól tłumaczą kod. Czwarty składnik dopiszesz potem bez przebudowy.',
    23: 'Mapa z kluczem Key(student, subject) znajdzie jedną ocenę równie szybko i nie wymaga Guavy. Table wygrywa, gdy często pytasz o cały wiersz lub kolumnę. Rekord świetnie nadaje się na klucz.',
    24: 'closedOpen(0, 18) nie obejmuje 18, a atLeast(18) już tak, więc wynik to „dorosły”. Granica należy dokładnie do jednego przedziału, dlatego nie ma wątpliwości ani wyjątku.',
    25: 'Closed, czyli domknięty: 1 i 5 też się liczą. open(1, 5) dałoby dla liczb całkowitych 2, 3 i 4. W zapisie to nawiasy: kwadratowy znaczy „należy”, a okrągły „nie należy”.',
    26: 'Lewa granica jest closed, więc 1 należy, a prawa open, więc 5 już nie. Zawiera liczby 1, 2, 3 i 4. Tak samo działa substring czy subList: początek wchodzi, koniec nie.',
    27: 'Koniec jednego jest początkiem następnego: [0, 18) i [18, …), więc 18 należy tylko do drugiego. Przy closed po obu stronach ta liczba trafiłaby do dwóch, a przy open do żadnego.',
    28: 'Żaden przedział nie zawiera −1, więc wraca null, a nie najbliższy przedział. Sprawdź wynik albo dodaj lessThan(0) z nazwą w rodzaju „błędny wiek”. Dziury w skali pokaże test na granicach.',
    29: 'HashMultimap trzyma pod kluczem zbiór, a ten nie przyjmie „java” drugi raz. put zwraca wtedy false, ale rzadko kto to sprawdza. Dobre dla tagów, złe dla ocen i zakupów.',
    30: 'Pod kluczem jest lista, a lista pozwala na powtórzenia, więc obie pary zostają. Tak samo policzyłaby dwie piątki Ali. Wybór odmiany to decyzja, czy powtórka coś znaczy.',
    31: 'Dwie piątki z klasówek to dwie oceny i średnia musi je obie policzyć. HashMultimap zostawiłaby jedną, a błąd w średniej nikomu nie rzuciłby się w oczy. BiMap padłaby już na drugiej piątce w klasie.',
    32: 'Tag przypisany dwa razy znaczy to samo co raz, a zbiór sam pominie powtórkę. Przy ArrayListMultimap strona pokazałaby „java, java”. Jeśli tagi mają iść alfabetycznie, weź TreeMultimap.',
    33: 'get oddaje widok połączony z mapą, więc add tworzy klucz Ala z oceną 6. Bywa wygodne, ale ktoś, kto dostał „tylko listę ocen”, zmieni ci dane. Oddawaj kopię: List.copyOf(grades.get("Ala")).',
    34: 'Kopia jest osobna i niezmienna, więc oryginał jest bezpieczny. final chroni tylko zmienną, a zmiana typu na Collection nadal zostawia metodę add. Dla jednego klucza wystarczy List.copyOf.',
    35: 'Multimap nie przechowuje pustych kolekcji: znika ostatnia wartość, znika klucz. containsKey("Jan") da false, a get("Jan") pustą listę. Jan bez ocen jest nie do odróżnienia od nieznanej osoby.',
    36: 'keySet pokaże tylko tych, którzy mają choć jedną ocenę. Raport „kto nie ma ocen” byłby zawsze pusty. Trzymaj osobną listę uczniów, a o oceny pytaj Multimap. Sztuczna ocena zero zepsułaby średnie.',
    37: 'index woła podaną funkcję dla każdego słowa, a jej wynik jest kluczem: długość 3 mają kot i lew. Wynik jest niezmienny. Pełną mapę {3=[kot, lew], 4=[pies]} zobaczysz, wypisując całe byLength.',
    38: 'groupingBy(String::length) da Map<Integer, List<String>>, bez biblioteki. Różnica: dla brakującej grupy zwykła mapa zwróci null. toSet zbiera wszystko do jednego zbioru, a joining do napisu.',
    39: 'Metoda tworzy nowy zbiór ułożony od największej liczby sztuk, a „x 2” to sposób wypisania licznika. Oryginał zostaje w swojej kolejności. Trzy najczęstsze weźmiesz przez elementSet().stream().limit(3).',
    40: 'setCount ustawia liczbę wprost, bez względu na to, ile było. add("a", 10) dołożyłoby dziesięć do obecnych. Zero usuwa element, a liczba ujemna rzuca IllegalArgumentException.',
    41: 'Drugi argument mówi, ile sztuk dołożyć: 2 + 3 = 5. To nie jest ustawienie wartości, od tego jest setCount. Pomyłka tych dwóch metod przy przyjęciu towaru zawyży albo skasuje stan.',
    42: 'Kolejka ma miejsce na dwa elementy, więc trójka wypycha jedynkę. Wyjątku nie ma i nikt nie dowie się, że coś wypadło. Do zadań, które trzeba wykonać, taka kolejka się nie nadaje.',
    43: 'Konstruktor jest prywatny, więc new się nie skompiluje. Metody create() nie wymagają powtarzania typów, a mogą też przyjąć gotową mapę do skopiowania. of() mają wersje niezmienne, np. ImmutableListMultimap.of().',
    44: 'Multimap nie zdradza, co jest pod kluczem, więc get oddaje ogólne Collection, bez get(0). ListMultimap obiecuje listę i kolejność. SetMultimap odpowiednio zbiór. Obiekt w środku może być ten sam.',
    45: 'Tree w nazwie znaczy „posortowane”, i dla kluczy, i dla wartości. Wartości są też bez powtórek, bo to zbiory. Budowniczy pozwala dobrać obie strony osobno, np. treeKeys() i arrayListValues().',
    46: 'Oba wątki mogą naraz powiększać tę samą listę i jeden wpis zginie albo poleci wyjątek. Zabezpiecz całość przez Multimaps.synchronizedListMultimap albo użyj ConcurrentHashMap z listami bezpiecznymi dla wątków.',
    47: 'Bez modułu Jackson nie rozumie Multimap. asMap() daje zwykłą mapę kluczy i kolekcji, którą zapisze jako {"Ala": [5, 4]}. Wynik toString to napis dla człowieka i nie jest poprawnym JSON.',
    48: 'Hibernate zna List, Set i Map z samej Javy, bo podstawia tam własne kolekcje. Trzymaj w encji zwykłą listę, a do Multimap przepisz dane w serwisie, jeśli tam ich potrzebujesz.',
    49: 'Dane są gotowe, a wynik potrzebny raz, więc jedna linia strumienia wystarczy i nie wymaga biblioteki. Table potrzebuje dwóch kluczy, RangeMap przedziałów, a BiMap jedynych wartości.',
    50: 'Każde zdarzenie to jedno put, a pytanie o grupę kosztuje tyle co odczyt z mapy. groupingBy przy każdym pytaniu przeglądałby cały dzień od nowa. Pomyśl też, kiedy usuwać stare dane.',
    51: 'Każdy klucz występuje raz, a obok jest kolekcja jego wartości: idealne do forEach. To widok na te same dane. Uwaga na get: dla brakującego klucza zwróci tu null, inaczej niż sama Multimap.',
    52: 'Każda para klucz i wartość to osobny wpis, więc Ala pojawi się dwa razy. To wygodne przy zapisie do tabeli w bazie. Jeden wpis z całą listą daje asMap().entrySet().',
    53: 'Dostajesz kolekcję usuniętych ocen, którą można jeszcze wypisać lub przenieść. Klucz znika razem z nimi. Dla nieznanego klucza wróci pusta kolekcja, a nie null.',
    54: 'Metoda usuwa jedną pasującą parę, więc druga piątka zostaje. Wszystkie oceny Ali naraz usunie removeAll("Ala"). Wynik true mówi, że taka para w ogóle była.',
    55: 'Po odwróceniu kluczem jest 1, a wartościami oba produkty, bo pod jednym kluczem może być ich wiele. BiMap rzuciłaby wyjątek już przy drugim put. Wynik jest osobną, niezmienną mapą.',
    56: 'BiMap musi z wartości dać jeden klucz, więc pilnuje jedyności. Multimap odda wszystkie klucze naraz. Gdy wartości się powtarzają, np. miasto wielu osób, wybierz Multimap.',
    57: 'TreeMultiset trzyma elementy posortowane, więc wypisanie jest powtarzalne i masz firstEntry(). Ceną jest trochę wolniejsze dodawanie. Liczy tak samo. Różnica jest ta sama co między TreeSet i HashSet.',
    58: 'HashMultiset nie obiecuje kolejności, więc po dodaniu elementu napis może się przestawić, choć liczniki są dobre. Porównuj przez equals lub count, a jeśli musisz przez napis, użyj TreeMultiset.',
    59: 'Umowa mówi: równe elementy z równą liczbą sztuk. Kolejność i klasa się nie liczą, a sam rozmiar nie wystarczy, bo [a, a] i [a, b] też mają po dwa. Ze zwykłą listą Multiset nigdy nie będzie równy.',
    60: 'Oba zbiory mają po jednym k, o i t, a kolejność dodania nie ma znaczenia. Zwykły Set pomyliłby „ala” z „al”, bo gubi powtórzoną literę. Przed porównaniem słów zamień je na małe litery.',
    61: 'Dla każdego towaru sprawdza, czy w magazynie jest co najmniej tyle sztuk, ile w zamówieniu. Zwykłe containsAll zapyta tylko, czy towar jest, i przepuści zamówienie na pięć przy stanie jeden.',
    62: 'Od pierwszego odejmuje drugi, sztuka po sztuce: było 5, jest 3, więc ubyły 2. To, co doszło, pokaże odwrotna kolejność argumentów. Liczb ujemnych nie zobaczysz, takie elementy są pomijane.',
    63: 'Poniżej 10 i od 10 włącznie: każda liczba trafia do dokładnie jednego przedziału. Wersja z greaterThan(10) gubi dokładnie 10 sztuk, a pozostałe mają dziesiątkę w obu. Zawsze testuj wartość na granicy.',
    64: 'Nowy przedział wycina swój fragment ze starego: [1, 10] z a i [5, 6] z b dają trzy kawałki. Kolejność dodawania ma więc znaczenie. Wyjątek o nakładaniu rzuca wersja niezmienna, ImmutableRangeMap.',
    65: 'Kluczem jest początek przedziału, a floorEntry(17) znajdzie największy klucz nie większy niż 17. Dla liczby przed pierwszym przedziałem dostaniesz null. Końców nie zapisujesz, więc dziur w skali nie wyrazisz.',
    66: 'map.get("Jan") daje null, gdy Jan nie ma żadnej oceny, a wywołanie .get(…) na null rzuca wyjątek. Table oddaje null dopiero na końcu, więc sprawdzasz go raz. Druga droga to getOrDefault(…, Map.of()).',
    67: 'Każda komórka zna getRowKey(), getColumnKey() i getValue(), więc jedna pętla wystarczy do zapisu całej tabeli. Odwiedzane są tylko wypełnione komórki, a puste trzeba pokazać samemu.',
    68: 'TreeBasedTable trzyma wiersze i kolumny po kolei, więc wydruk zawsze wygląda tak samo. HashBasedTable jest szybsza przy dodawaniu, ale kolejności nie obiecuje. Metody obie mają te same.',
    69: 'HashMultimap i HashBiMap przyjmą null, a Table i wersje Immutable rzucą wyjątek. Nikt tego nie pamięta, więc przyjmij prostą zasadę: nie wkładaj null do żadnej. Brak wartości to po prostu brak wpisu.',
    70: 'counts.merge(word, 1, Integer::sum) to jedna linia w pętli. Biblioteka to dodatkowy plik, aktualizacje i ryzyko konfliktu wersji. Guavę rozważ, gdy takich miejsc jest więcej.',
    71: 'Nazwa mówi, co jest wartością (oceny) i co kluczem (uczeń). Czytelnik nie musi szukać deklaracji. Typ w nazwie, jak multimapOfIntegers, powtarza tylko to, co i tak widzi kompilator.',
    72: 'Wołający nie musi wtedy znać Guavy ani mieć jej w projekcie, a rekord Grade(student, subject, value) ma nazwane pola. Table zostaw w środku metody jako narzędzie do liczenia.',
    73: 'Szybkość i pamięć są podobne, bo w środku też są mapy. Zyskujesz nazwy row i column zamiast get(…).get(…) oraz mniej miejsc na zapomniany null. To dobry powód, bo kod czyta się częściej, niż pisze.',
    74: 'Każda para jest w dwóch indeksach: po kluczu i po wartości. To cena za szybkie szukanie w obie strony. Przy kilkuset wpisach nie ma to znaczenia, przy milionach warto się zastanowić.',
    75: 'HashMap ma indeks tylko po kluczu, więc szukanie wartości to przegląd wpis po wpisie, średnio pół miliona porównań przy trafieniu. containsValue działa tak samo wolno. BiMap ma też indeks wartości i znajdzie ją od razu.',
    76: 'Wpis leży w miejscu wybranym według dawnego hashCode, a szukanie idzie według nowego. Wartości nadal zajmują pamięć, tylko nie da się ich odczytać po kluczu. Używaj niezmiennych kluczy: String, liczb, rekordów.',
    77: 'Mapa jest pusta, gdy nie ma ani jednej pary, także po usunięciu wszystkich wartości. Zwykła Map z pustymi listami w środku powiedziałaby false. To kolejny skutek tego, że puste klucze nie istnieją.',
    78: 'Metoda sprawdza konkretną parę: ta osoba i ta ocena. containsKey zapyta tylko o Alę, a containsValue o to, czy ktokolwiek ma piątkę. Liczbę ocen Ali da get("Ala").size().',
    79: 'Każda wartość z listy staje się osobną parą pod kluczem Ala, a dotychczasowe oceny zostają. put przyjmuje tylko jedną wartość. Drugie putAll przyjmuje całą inną Multimap.',
    80: 'Stare oceny Ali znikają, a zostaje sama szóstka. Metoda zwraca usunięte wartości, więc możesz je zapisać w historii. Inni uczniowie zostają bez zmian. Do dokładania służy put.',
    81: 'Przy pełnej kolejce add wyrzuca najstarszy element, więc rozmiar nie rośnie. ArrayDeque rośnie bez końca i sam musisz pilnować limitu. Pasuje do listy „ostatnio oglądane”.',
    82: 'Początek większy od końca to prawie zawsze zamienione argumenty, więc metoda rzuca „Invalid range: [5..1]”. Pusty przedział zapiszesz jako closedOpen(5, 5). Sprawdź kolejność dat od użytkownika, zanim ją podasz.',
    83: 'Wystarczy typ, który da się porównać, czyli z Comparable: LocalDate, String, BigDecimal. Przydatne: Range.closed(start, end).contains(today). Uwaga na napisy: porządek według znaków nie jest polskim alfabetem.',
    84: 'Przedziałem jest okres, a wartością cena, więc get(data) zwróci cenę z tego dnia. BiMap odrzuciłaby drugi okres z tą samą ceną. Zapisuj okresy jako closedOpen, żeby się stykały.',
    85: 'Zacznij od czystej Javy: computeIfAbsent(key, k -> new ArrayList<>()).add(value). Potem dodaj Multimap i różnicę: pusta lista zamiast null. put z tym samym kluczem zastąpiłby poprzednią wartość.',
    86: 'Podaj przykład: kod kraju i nazwa. Dodaj warunek, że wartości muszą być jedyne, i koszt: dwa indeksy w pamięci. Bez Guavy trzeba by utrzymywać dwie mapy i pilnować, żeby się zgadzały.',
    87: 'Set odpowiada „czy jest?”, a Multiset także „ile razy?” przez count. Oba nie obiecują kolejności, chyba że w wersji Tree. Dobry przykład to licznik słów albo stan magazynu.',
    88: 'Odpowiedź pokazuje, że liczysz koszty: aktualizacje, luki, konflikty wersji. Podaj konkrety: List.of zamiast ImmutableList.of, groupingBy przy jednorazowym grupowaniu. Ilość danych nie jest tu powodem.',
    89: 'size liczy pary, więc klasa z 25 uczniami i 200 ocenami pokaże 200 uczniów. entries() i values() dadzą tę samą, złą liczbę. Dodaj test z uczniem, który ma dwie oceny, a błąd wyjdzie od razu.',
    90: 'Wyjątek z put ostrzegał o prawdziwym konflikcie: dwa numery dla jednej osoby. forcePut usuwa starą parę bez śladu. Używaj go tylko tam, gdzie zmiana numeru jest zamierzona, i zapisz ją w logu.',
    91: 'Klient kupił dwa razy ten sam kubek, a zbiór zapisze to raz i rachunek będzie za niski. ArrayListMultimap zachowa oba zakupy. Taki błąd łatwo przeoczyć, bo test z różnymi produktami przejdzie.',
    92: 'Przedziały stają się danymi: można je wczytać z pliku lub bazy i sprawdzić jednym testem. W długiej drabince łatwo o dziurę na granicy. TreeMap wystarczy, gdy przedziały stykają się bez przerw.',
    93: 'Ktoś próbuje dać Nowakowi drugi numer. Multimap przyjęłaby to bez słowa, Multiset doliczyłby sztukę. Sprawdź dane, zanim sięgniesz po forcePut, bo powodem bywa dwóch różnych Nowaków.',
    94: 'copyOf w nazwie zawsze oznacza osobną kopię. get, inverse i asMap pokazują żywe dane: zmiana mapy jest w nich widoczna, a zmiana w nich trafia do mapy. Na zewnątrz oddawaj kopię.',
    95: 'index grupuje, więc powtórzony klucz jest normalny i oba elementy trafiają do jednej listy. Maps.uniqueIndex rzuciłby wyjątek, bo obiecuje jeden element na klucz. Wybór zależy od tego, czy powtórka to błąd.',
    96: 'Wiersz i kolumna razem są kluczem, więc ostatnia wartość zastępuje poprzednie, a put zwraca starą. Jeśli chcesz zachować kilka ocen z przedmiotu, wartością musi być lista albo użyj Multimap z rekordem jako kluczem.',
    97: 'Multiset jest kolekcją elementów z licznikami i nie ma metody get(klucz). BiMap, HashBiMap i LinkedHashMap to mapy. Multimap też formalnie nie jest typem Map, dopóki nie zawołasz asMap().',
    98: 'RangeMap przypisuje wartość przedziałowi. Table to wiersz i kolumna, Multiset liczy sztuki, a jedynych wartości wymaga BiMap. Multimap właśnie pozwala na wiele wartości pod kluczem.',
    99: 'Tak działa zwykła umowa Collection, a wyjątkiem jest Bag, który zabiera wszystko. BiMap.put przy zajętej wartości rzuca wyjątek, Multimap.get daje pustą kolekcję, a Table.get zwraca null.',
    100: 'Pytanie „ile razy?” prowadzi do Multiset, „co ma ten klucz?” do Multimap, „czyj to numer?” do BiMap, a „kto i z czego?” do Table. Do jednorazowego grupowania wystarczy strumień.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co naprawdę jest w środku?', t: 'Każdy krok to jedna pomyłka, którą łatwo popełnić, gdy myśli się o tych strukturach jak o zwykłych mapach.\n\n1. **`size()` w `Multimap`.** Ala ma dwie oceny, Jan jedną. Wynik to 3, a nie 2.\n2. **`get` daje widok.** Dodajemy 6 do listy zwróconej przez `get` i ocena trafia do dziennika.\n3. **Uczeń bez ocen.** Po usunięciu jedynej oceny Jan znika także z `keySet`.\n4. **Lista i zbiór.** Dwie piątki Ali: `ArrayListMultimap` trzyma obie, `HashMultimap` jedną.\n5. **`Multiset.remove`** zabiera jedną sztukę.\n6. **`BiMap`.** `put` z zajętym nazwiskiem rzuca wyjątek. `forcePut` kasuje starą parę.\n7. **Pusta komórka w `Table`** to `null`, a nie pusta wartość. Przypisanie do `int` dałoby wyjątek.', k: String.raw`import com.google.common.collect.*;

ListMultimap<String, Integer> grades = ArrayListMultimap.create();
grades.put("Ala", 5);
grades.put("Ala", 5);
grades.put("Jan", 3);
System.out.println("1. size " + grades.size() + ", uczniow " + grades.keySet().size());

grades.get("Ala").add(6);
System.out.println("2. po dodaniu do widoku: " + grades.get("Ala"));

grades.remove("Jan", 3);
System.out.println("3. Jan jest: " + grades.containsKey("Jan") + ", jego oceny: " + grades.get("Jan"));

SetMultimap<String, Integer> unique = HashMultimap.create(grades);
System.out.println("4. lista: " + grades.get("Ala").size() + ", zbior: " + unique.get("Ala").size());

Multiset<String> words = HashMultiset.create(List.of("kot", "pies", "kot", "kot"));
words.remove("kot");
System.out.println("5. kot: " + words.count("kot") + ", wszystkich " + words.size() + ", roznych " + words.elementSet().size());

BiMap<Integer, String> register = HashBiMap.create();
register.put(1, "Nowak");
try {
    register.put(7, "Nowak");
} catch (IllegalArgumentException e) {
    System.out.println("6. put: " + e.getMessage());
}
register.forcePut(7, "Nowak");
System.out.println("   forcePut: " + register + ", numer Nowaka: " + register.inverse().get("Nowak"));

Table<String, String, Integer> table = HashBasedTable.create();
table.put("Ala", "polski", 4);
System.out.println("7. Ala z matematyki: " + table.get("Ala", "matematyka") + ", wiersz Jana: " + table.row("Jan"));
// Wynik:
// 1. size 3, uczniow 2
// 2. po dodaniu do widoku: [5, 5, 6]
// 3. Jan jest: false, jego oceny: []
// 4. lista: 3, zbior: 2
// 5. kot: 2, wszystkich 3, roznych 2
// 6. put: value already present: Nowak
//    forcePut: {7=Nowak}, numer Nowaka: 7
// 7. Ala z matematyki: null, wiersz Jana: {}`,
    grafika: { plik: 'pytanie-struktura', svg: ['tabele', { title: 'Od pytania do struktury', alt: 'Tabela pięciu pytań z pasującą strukturą i odpowiedzią przy braku danych: Multimap zwraca pustą listę, Multiset zero, BiMap null, Table null, RangeMap null.', note: 'Sprawdź ostatnią kolumnę, zanim przypiszesz wynik do int.', tables: [{ name: 'Pięć pytań', cols: ['pytanie', 'struktura', 'gdy nic nie ma'], rows: [['jakie oceny ma Ala?', 'Multimap', 'pusta lista'], ['ile razy padło słowo?', 'Multiset', '0'], ['czyj jest numer 7?', 'BiMap', 'null'], ['co Ala ma z polskiego?', 'Table', 'null'], ['w którym progu jest 17?', 'RangeMap', 'null']], cell: { '0,1': 'net', '1,1': 'net', '2,1': 'net', '3,1': 'net', '4,1': 'net', '0,2': 'ok', '1,2': 'ok', '2,2': 'host', '3,2': 'host', '4,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: dziennik klasy', t: 'Oceny napływają przez cały rok, więc dziennik trzyma je w gotowych strukturach zamiast liczyć wszystko od nowa.\n\n1. **`register`** to `BiMap`: numer i uczeń. Nauczyciel podaje numer, a rodzic pyta o nazwisko.\n2. **`grades`** to `Table`, w której każda komórka ma listę ocen. Dzięki temu jedno `add` obsługuje dowolny przedmiot.\n3. **`levels`** to `RangeMap`. Średnia 4,75 trafia prosto do „bardzo dobry”. Przedziały stykają się i nie ma dziur.\n4. **`counter`** to `Multiset` wszystkich wystawionych stopni. `copyHighestCountFirst` układa je od najczęstszego.\n5. **Na zewnątrz zwykłe typy.** Metody zwracają `Map` i `String`. Kto używa dziennika, nie musi znać Guavy.\n6. **Nieznany numer** daje wyjątek z komunikatem, a nie `null`, który wybuchnie trzy metody dalej.', k: String.raw`import com.google.common.collect.*;

class SchoolRegister {
    private final BiMap<Integer, String> register = HashBiMap.create();
    private final Table<String, String, List<Integer>> grades = TreeBasedTable.create();
    private final Multiset<Integer> counter = TreeMultiset.create();
    private final RangeMap<Double, String> levels = ImmutableRangeMap.<Double, String>builder()
            .put(Range.closedOpen(1.0, 1.75), "niedostateczny")
            .put(Range.closedOpen(1.75, 3.5), "dostateczny")
            .put(Range.closedOpen(3.5, 4.75), "dobry")
            .put(Range.closed(4.75, 6.0), "bardzo dobry")
            .build();

    void enroll(int number, String name) { register.put(number, name); }

    void grade(int number, String subject, int grade) {
        String name = register.get(number);
        if (name == null) throw new IllegalArgumentException("nie ma numeru " + number);
        if (!grades.contains(name, subject)) grades.put(name, subject, new ArrayList<>());
        grades.get(name, subject).add(grade);
        counter.add(grade);
    }
    int numberOf(String name) { return register.inverse().get(name); }

    Map<String, String> report(String name) {                   // przedmiot -> srednia i slowna ocena
        Map<String, String> report = new LinkedHashMap<>();
        grades.row(name).forEach((subject, list) -> {
            double average = list.stream().mapToInt(Integer::intValue).average().orElseThrow();
            report.put(subject, average + " " + levels.get(average));
        });
        return report;
    }
    Map<String, List<Integer>> subject(String subject) { return new TreeMap<>(grades.column(subject)); }

    String popular() {
        return Multisets.copyHighestCountFirst(counter).entrySet().stream()
                .map(entry -> entry.getElement() + " (" + entry.getCount() + ")").collect(Collectors.joining(", "));
    }
}

SchoolRegister school = new SchoolRegister();
school.enroll(1, "Ala");
school.enroll(7, "Nowak");
for (int grade : new int[] {5, 4, 5, 5}) school.grade(1, "polski", grade);
school.grade(1, "matematyka", 3);
school.grade(7, "polski", 1);
school.grade(7, "polski", 2);

System.out.println("Ala: " + school.report("Ala"));
System.out.println("Nowak, numer " + school.numberOf("Nowak") + ": " + school.report("Nowak"));
System.out.println("polski: " + school.subject("polski"));
System.out.println("najczestsze: " + school.popular());
System.out.println("nieobecna Zoe: " + school.report("Zoe"));
for (Runnable mistake : List.<Runnable>of(() -> school.grade(9, "polski", 5), () -> school.enroll(8, "Ala"))) {
    try {
        mistake.run();
    } catch (IllegalArgumentException e) {
        System.out.println("odmowa: " + e.getMessage());
    }
}
// Wynik:
// Ala: {matematyka=3.0 dostateczny, polski=4.75 bardzo dobry}
// Nowak, numer 7: {polski=1.5 niedostateczny}
// polski: {Ala=[5, 4, 5, 5], Nowak=[1, 2]}
// najczestsze: 5 (3), 1 (1), 2 (1), 3 (1), 4 (1)
// nieobecna Zoe: {}
// odmowa: nie ma numeru 9
// odmowa: value already present: Ala` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Uczniów jest więcej, niż powinno.** `Multimap.size()` liczy pary. Użyj `keySet().size()`.\n- **Mapa zmienia się „sama”.** Ktoś dopisał coś do listy z `get`. To widok. Oddawaj kopię.\n- **`ConcurrentModificationException`.** Zmieniasz `Multimap` w pętli po jej widoku.\n- **Zginął drugi taki sam zakup.** To `HashMultimap`. Weź `ArrayListMultimap`.\n- **`NullPointerException` przy `int`.** `Table.get` zwróciło `null`. Przypisz do `Integer` i sprawdź.\n- **„value already present”.** Ta wartość ma już inny klucz w `BiMap`. Sprawdź dane, zanim użyjesz `forcePut`.\n- **Po `forcePut` brakuje wpisu.** Usunęło starą parę. Tak ma działać.\n- **Wynik zależy od kolejności wątków.** Żadna z tych struktur nie chroni się sama.' },
];
