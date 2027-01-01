// 13/06 Commons Lang: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Formularz przysłał `null` zamiast imienia i program padł. Commons Lang ma setki małych metod, które **nie boją się null**, i spotkasz je w większości starszych projektów w Javie.\n\nPo tej lekcji będziesz umieć:\n\n- bezpiecznie sprawdzać i poprawiać napisy z zewnątrz,\n- pilnować danych na wejściu metody przez `Validate`,\n- rozpoznać, kiedy wystarczy sama Java, a kiedy „odporność na null” tylko ukrywa błąd.' },
    2: { t: 'Zbiór gotowych metod statycznych, dodatek do `java.lang`:\n\n- `StringUtils`: napisy,\n- `ObjectUtils`: wartości zastępcze,\n- `Validate`: kontrola danych,\n- `ArrayUtils`: tablice,\n- `NumberUtils`: zamiana napisów na liczby.\n\nNie tworzysz żadnych obiektów i nic nie ustawiasz: wołasz metodę przez nazwę klasy.\n\nBierz wersję **3.18.0** lub nowszą. Starsze mają lukę CVE-2025-48924. Pakiet to `org.apache.commons.lang3`. Ten bez trójki, `commons.lang`, to stara, porzucona biblioteka 2.x, a Spring ma jeszcze własne `StringUtils`. Uważaj, co podpowiada IDE.' },
    3: { t: '`name.isBlank()` to pytanie **do osoby** w mieszkaniu. Gdy nikogo nie ma, robi się awantura: wyjątek.\n\n`StringUtils.isBlank(name)` to pytanie **do portiera**. On spokojnie odpowie: „nikogo nie ma”.\n\nTechnicznie: metody zwykłej nie da się wywołać na `null`, bo nie ma obiektu, który by ją wykonał. Metoda statyczna dostaje `null` jako zwykły argument i może go sprawdzić.' },
    4: { t: '`isEmpty` nie widzi problemu w samych spacjach. `isBlank` widzi. Do formularzy prawie zawsze chcesz `isBlank`, bo użytkownik, który wpisał trzy spacje, nic nie wpisał.' },
    5: { t: 'Podajesz napis jako **argument**, więc może to być `null`. Dla `null` metody zwykle oddają `null` (`trim`), pusty napis (`trimToEmpty`) albo `false`. Napisy są niezmienne, więc wynik trzeba **zapisać**:' },
    6: { t: '`getIfNull` zastąpiło w wersji 3.18 dawne `defaultIfNull`. Tablica w Javie ma stały rozmiar, więc `ArrayUtils.add` tworzy **nową**, większą i przepisuje elementy. W pętli to bardzo wolne: użyj `ArrayList`.\n\nWartość zastępcza, którą trzeba dopiero policzyć lub pobrać z bazy, podaj jako funkcję: `getIfNull(value, () -> loadFromDatabase())`. Inaczej policzy się zawsze, także wtedy, gdy nie jest potrzebna.' },
    7: { t: '1. Sprawdza warunek.\n2. Dobrze? Program idzie dalej.\n3. Źle? Rzuca wyjątek z **twoim** komunikatem.\n\nRodzaj wyjątku mówi, co poszło źle:\n\n- `notNull`: `NullPointerException`.\n- `isTrue`: `IllegalArgumentException`, czyli zły argument.\n- `validState`: `IllegalStateException`, czyli zły moment.\n- `notBlank`: dla `null` pierwszy, dla spacji drugi.\n\nZawsze podawaj własny komunikat. Domyślny „The validated character sequence is blank” nie mówi, o które pole chodzi.\n\n`Validate` kończy na **pierwszym** błędzie, więc pasuje na początek metody lub konstruktora. Do formularza lepsze jest `@Valid`, które zbierze wszystkie błędy naraz.' },
    8: { t: '- `RandomStringUtils.secure()`: losowanie, którego nie da się przewidzieć. Do haseł startowych, tokenów i kodów.\n- `RandomStringUtils.insecure()`: szybkie, **tylko** do testów. Kto zna kilka wyników, może obliczyć następne.\n\nPrzykład: `RandomStringUtils.insecure().nextAlphabetic(8)`. Stare `randomAlphabetic(8)` jest przestarzałe.\n\nGórna granica w `randomInt(1, 7)` **nie wypada**, więc to zwykła kostka. Gdy test używa losowych danych, wypisz je przy błędzie, bo inaczej nie odtworzysz awarii.' },
    9: { t: 'Coraz częściej tak:\n\n- `Objects.equals(a, b)`: porównanie z `null`.\n- `Objects.requireNonNullElse(a, b)`: wartość zastępcza.\n- `"NEW".equals(status)`: stała po lewej, więc `null` nie szkodzi.\n- `"ab".repeat(3)`, `text.strip()`, `text.isBlank()`.\n\nDla jednej metody nie dodawaj biblioteki: to kolejna rzecz do aktualizowania i możliwe luki. Często jednak lang3 już jest w projekcie, bo przyszła z inną zależnością. Jeśli jej używasz, dopisz ją jawnie do `pom.xml`.' },
    10: { t: '- **`isNumeric("-1")` i `isNumeric("1.5")` dają false.** Metoda szuka samych cyfr. Do liczb służy `NumberUtils.isParsable`.\n- **`toInt("abc", 0)` ukrywa literówkę.** Cena „12o” stanie się zerem.\n- **`ArrayUtils.add` zwraca nową tablicę.** Zapisz wynik!\n- **`StringUtils.split("a,,b", \',\')` gubi puste pole** i przesuwa kolumny. Użyj `splitPreserveAllTokens`.\n- **`join` wpisuje w miejsce `null` nic**, a `String.join` słowo „null”.\n- **`StringUtils.equals` i `contains` są od 3.18 przestarzałe.** Nowe: `Strings.CS` (rozróżnia wielkość liter) i `Strings.CI` (nie rozróżnia).\n- **Twarda spacja** z Worda to dla `trim` i `isBlank` zwykły znak.' },
    11: { t: 'Chcesz sprawdzić, czy pole jest puste, a dostajesz wyjątek. Warunek zadziałałby dla pustego napisu, ale nie dla braku pola:' },
    12: { t: 'Działa dla `null`, pustego napisu i samych spacji, a całość mieści się w jednej linii:' },
    13: { t: '- Dane z zewnątrz, często `null`: Commons.\n- Skracanie, dopełnianie, wycinanie: Commons.\n- Masz pewność, że nie ma `null`: zwykła Java.\n- `null` oznacza **błąd** w programie: nie ukrywaj go, użyj `Objects.requireNonNull`.\n\nTo ostatnie jest najważniejsze. Pole „pseudonim” może być puste i wartość zastępcza ma sens. Zamówienie bez klienta to błąd: pusty napis na fakturze zauważysz po miesiącu, a wyjątek w teście od razu.' },
    14: { t: '- `StringUtils`: `isBlank`, `isNoneBlank`, `trimToNull`, `defaultIfBlank`, `abbreviate`, `leftPad`, `left`, `right`, `join`, `countMatches`, `stripAccents`.\n- `Strings.CI`: porównania bez względu na wielkość liter.\n- `ObjectUtils`: `getIfNull`, `firstNonNull`.\n- `Validate`: `notNull`, `notBlank`, `isTrue`, `validState`.\n- `ArrayUtils`: `add`, `remove` (pozycja), `removeElement` (wartość), `contains`, `toObject`.\n- `NumberUtils`: `toInt("abc", 0)`, `isParsable`.\n- `EnumUtils.getEnum`: `null` zamiast wyjątku.\n- `StopWatch`, `Pair`, `Range`: pomiar czasu, para, zakres.' },
    15: { t: '- Metody statyczne z Commons Lang przyjmują `null` jako zwykły argument.\n- `isBlank` do formularzy, `Validate` na wejściu metod, `secure()` do tajnych danych.\n- Metody zwracają nowe napisy i tablice, więc zapisuj wynik.\n- Sprawdź najpierw, czy nie wystarczy sama Java, i nie ukrywaj `null`, który jest błędem.' },
  },
  o: {
    4: { A: 'Metoda zmienia null na spację', B: 'Metoda łapie NullPointerException' },
    11: { C: 'StringUtils.isAlphanumeric', D: 'StringUtils.isBlank' },
    13: { A: 'Niczym, zero jest bezpieczne', C: 'Zatrzyma cały program', D: 'Zaokrągli cenę w dół' },
    15: { B: 'To znany błąd biblioteki', C: 'Bo metoda jest statyczna', D: 'Bo tablica musi być final' },
    16: { A: 'Nic, metoda jest szybka', B: 'Podzielić pracę na wątki' },
    22: { A: '3.0', C: 'Dowolna, o ile używasz Javy 21' },
    23: { B: 'Usunąć starter Springa', C: 'Skopiować plik jar do lib', D: 'Nie da się, wybiera Spring' },
    31: { B: 'Sprawdza, czy pole to enum', C: 'Zapisuje stan do pliku', D: 'Porównuje dwa obiekty' },
    32: { A: 'Zmienić język systemu', B: 'Użyć notNull zamiast notBlank' },
    33: { D: 'Skrót z adresu e-mail' },
    34: { A: 'Do haseł startowych', B: 'Do kluczy API' },
    35: { B: 'Zakres liczy się od zera', C: 'To literówka, ma być 6', D: 'Bo dolna granica nie wypada' },
    36: { A: 'Uruchamiać go do skutku', B: 'Usunąć ten test' },
    38: { A: 'Do ukrywania danych', B: 'Do zapisu imion klientów' },
    40: { A: 'Usuwa też spacje w środku', B: 'Zwraca liczbę znaków' },
    42: { A: 'Tak, będzie czytelniej', B: 'Tak, ale tylko do testów' },
    43: { B: 'getIfNull z pustym klientem', C: 'if, który po cichu pomija zapis', D: 'StringUtils.isBlank' },
    44: { A: 'Nigdy, zawsze pomagają', B: 'Przy bardzo długich napisach' },
    51: { B: 'Tworzy z tablicy listę', C: 'Wypisuje tablicę', D: 'Kopiuje tablicę' },
    52: { A: 'Mapą z jednym wpisem', B: 'Tablicą dwuelementową' },
    53: { A: 'Rekord jest szybszy', C: 'Zajmuje mniej pamięci', D: 'Pair nie ma equals' },
    54: { A: 'Losuje liczbę', B: 'Tworzy tablicę liczb' },
    57: { A: 'Obojętnie, metody są te same', D: 'java.lang' },
    58: { A: 'To nowsza wersja', B: 'To wersja do testów' },
    59: { B: 'Jest częścią Javy', C: 'Dodało ją IDE', D: 'Dopisał ją Maven' },
    60: { A: 'W samej Javie', B: 'W Commons IO' },
    63: { B: 'StringUtils.trim(text)', C: 'text.substring(50)', D: 'text.substring(0, 50)' },
    68: { A: 'Usuwa puste pola', B: 'Łączy oba napisy' },
    71: { B: 'Tak, jak każdą spację', C: 'Tak, ale tylko z lang3', D: 'Tylko w systemie Windows' },
    72: { A: 'Zmiana hasła klienta', B: 'capitalize przed zapisem' },
    73: { A: 'Jeden, przez new', C: 'Jeden wspólny na program', D: 'Po jednym na napis' },
    76: { A: 'Trzeba przepisać kod na String', B: 'Commons spowalnia aplikację' },
    77: { A: 'import …StringUtils.*', C: 'import …isBlank', D: 'Nie da się, trzeba pełnej nazwy' },
    78: { A: 'Nic, to poprawny zapis', B: 'Metoda zwróci zły typ' },
    79: { B: 'Pyta bazę w tle', C: 'Zapamiętuje poprzedni wynik', D: 'Zamienia null na pusty napis' },
    81: { C: 'isBlank przy każdym polu', D: 'try z catch (NullPointerException)' },
    82: { A: 'W widoku HTML', B: 'W zapytaniu SQL' },
    83: { B: 'Działa tylko w testach', C: 'Sprawdza tylko null', D: 'Niczym, to inna nazwa' },
    84: { A: 'Napis jest za krótki', B: 'To błąd biblioteki' },
    85: { A: 'Nic, to dwie nazwy', C: 'isEmpty jest nowsze', D: 'isBlank działa na listach' },
    86: { A: 'Bez niej Spring nie wystartuje', B: 'Jest szybsza od String' },
    87: { B: 'new Random()', C: 'Math.random()', D: 'Skrót z daty i godziny' },
    88: { A: 'Łapać go wszędzie', B: 'Zwracać null zamiast wyjątków' },
    89: { A: 'Zostawić, działa poprawnie', C: 'Dodać log w catch', D: 'Złapać szerzej, Exception' },
    90: { A: 'W porządku, wygląda losowo', B: 'Wydłuż hasło do 20 znaków' },
    91: { B: 'W porządku, tablica urosła', C: 'Użyj addAll', D: 'Zrób pole final' },
    93: { A: 'Metod nie wolno łączyć', C: 'Każda kopiuje cały program', D: 'Przestaje być odporny na null' },
    94: { A: 'Obie, jedna po drugiej', B: 'Żadna, budowanie się przerwie' },
    95: { B: 'Napis ma złe kodowanie', C: 'Brakuje pamięci', D: 'Brakuje importu w kodzie' },
    100: { A: 'Dodawaj ją do każdego projektu', B: 'Nowa Java w pełni ją zastąpiła' },
  },
  w: {
    1: 'Metoda jest statyczna, więc null to dla niej zwykły argument, a w środku ma warunek właśnie na taki przypadek. Brak napisu liczy się jako „nic nie wpisano”. Zwykłe nick.isBlank() rzuciłoby tu wyjątek.',
    2: 'Napis ma długość 3, więc dla isEmpty nie jest pusty. isBlank szuka choć jednego znaku, który nie jest odstępem, i go nie znajduje. W formularzu trzy spacje to brak odpowiedzi, dlatego używaj tam isBlank.',
    3: 'Wywołanie po kropce wymaga obiektu, a null znaczy „nie ma obiektu”. Java rzuca NullPointerException i od Javy 14 podaje w komunikacie nazwę zmiennej. isBlank nawet nie zacznie działać, więc nie zwróci ani true, ani false.',
    4: 'Przed kropką stoi nazwa klasy, a nie zmienna, więc nie ma czego wywołać „na null”. Metoda dostaje wartość i sama pyta if (cs == null). Nic nie łapie ani nie zamienia, to po prostu sprawdzenie na początku.',
    5: 'isBlank uznaje dwie spacje za brak treści, więc metoda oddaje „gość”. Tak samo zadziała dla null i dla "". Dla napisu „Ola” zwróci go bez zmian. Jedna linia zastępuje trzy warunki.',
    6: 'Spacja to jeden znak, więc napis nie jest pusty i zostaje. Nawiasy w wydruku pokazują, że w środku coś jest. Różnica Empty i Blank jest taka sama w całej bibliotece: Blank zalicza do pustych także same odstępy.',
    7: 'Limit 10 dotyczy całego wyniku, a trzy kropki zajmują trzy miejsca, więc zostaje 7 liter. Pomyłką jest liczenie kropek ponad limit. Dzięki temu wynik na pewno zmieści się w kolumnie na 10 znaków.',
    8: 'Druga liczba to długość całego wyniku, a nie liczba dopisanych zer. Do „7” brakuje dwóch znaków, więc powstaje 007. Dopisywanie z prawej robi rightPad i to on dałby 700.',
    9: 'Napis jest już dłuższy niż 3, więc nie ma czego dopełniać i wraca bez zmian. To celowe: ucięcie numeru faktury byłoby cichą utratą danych. Do przycinania służą left, right i truncate.',
    10: 'Metoda sprawdza znak po znaku, czy każdy jest cyfrą. Minus i kropka cyframi nie są. Pasuje do kodu PIN czy numeru klienta, a nie do kwot. Uwaga: przyjmuje też cyfry innych pism, np. arabskie.',
    11: 'isParsable sprawdza, czy napis da się zamienić na liczbę metodami Javy: dopuszcza minus na początku i jedną kropkę. Przecinka nie zna, więc „1,5” z polskiego formularza odrzuci.',
    12: 'Zamiana się nie udaje, a metoda zamiast wyjątku oddaje wartość z drugiego argumentu. Tak samo potraktuje null oraz „ 5” ze spacją na początku. Integer.parseInt rzuciłby NumberFormatException.',
    13: 'Ktoś wpisze „12o” zamiast „120” i produkt trafi do sklepu za darmo. Zero wygląda jak poprawna cena, więc nic nie zaalarmuje. Wartość zastępcza ma sens np. dla numeru strony, a nie dla pieniędzy.',
    14: 'Metoda oddała nową tablicę z czterema liczbami, a kod jej nie zapisał. Zmienna grades wskazuje starą, trzyelementową. Popraw na grades = ArrayUtils.add(grades, 5). Kompilator o tym nie ostrzega.',
    15: 'Długość tablicy ustala się przy tworzeniu i nie da się jej zmienić. Metoda robi więc nową, o jeden dłuższą, i przepisuje elementy. ArrayList pod spodem postępuje podobnie, tylko robi zapas miejsca.',
    16: 'Każde add kopiuje wszystko od początku: 1 + 2 + 3 + … + 100 000 to około 5 miliardów przepisań. ArrayList powiększa się z zapasem, więc kopiuje rzadko. Na końcu zamienisz ją na tablicę jednym wywołaniem.',
    17: 'Metoda traktuje kilka przecinków obok siebie jak jeden, więc zostają „a” i „b”. W wierszu z brakującą drugą kolumną trzecia wskoczy na jej miejsce. String.split z Javy środkowe puste pole by zachował.',
    18: 'Ta metoda oddaje [a, , b], więc kolumny zostają na miejscu, także puste na końcu wiersza. String.split z Javy te końcowe pomija. Prawdziwy CSV miewa przecinki w cudzysłowach i wymaga osobnej biblioteki.',
    19: 'StringUtils.join traktuje null w tablicy jak pusty napis, więc między przecinkami nic nie ma. String.join z Javy wpisałby słowo null: a,null,b. Przy zamianie jednej metody na drugą wynik się zmieni.',
    20: 'null znaczy „nie znaleziono”, a pusty napis znaczyłby „znaczniki są, ale nic między nimi”. Dzięki temu odróżnisz oba przypadki. Wołając na wyniku np. length(), bez sprawdzenia dostaniesz NullPointerException.',
    21: 'Gdy znaku nie ma, wszystko jest „przed” nim, a „po” nim nie ma nic. Przy wierszu „klucz=wartość” brak znaku rozpoznasz więc po pustej wartości, ale tak samo wygląda „klucz=”. Jeśli to ważne, sprawdź znak osobno.',
    22: 'W starszych bardzo długa nazwa podana do ClassUtils.getClass mogła przepełnić stos i zatrzymać wątek. Luka jest w bibliotece, więc wersja Javy nic nie zmienia. Sprawdź swoją przez mvn dependency:tree.',
    23: 'Wersje bibliotek trzyma nadrzędny pom Springa we właściwościach, a wpis w twoim pom.xml ma pierwszeństwo. Dopisz <commons-lang3.version>3.18.0</commons-lang3.version>. Ręcznie skopiowany jar dałby dwie wersje naraz.',
    24: 'Objects.equals też nie boi się null i nie wymaga biblioteki. Strings.CS przyda się dla innych typów tekstu niż String. Przez == porównasz adresy, a nie treść, co raz zadziała, a raz nie.',
    25: 'CI to skrót od case insensitive, czyli „bez względu na wielkość liter”, a CS od case sensitive. Metody mają te same nazwy: equals, contains, startsWith. Wybór widać więc od razu w wywołaniu.',
    26: 'Nazwę zmieniono, by pasowała do innych metod: getIfNull, getIfBlank, getIfEmpty. Stara działa, ale jest oznaczona jako przestarzała i kiedyś zniknie. IDE zwykle samo zaproponuje zamianę.',
    27: 'Metoda idzie od lewej i zatrzymuje się na pierwszej wartości, która nie jest null, czyli „b”. Kolejność to priorytet: ustawienie użytkownika, potem z pliku, na końcu domyślne.',
    28: 'Nie ma czego oddać, więc wraca null, bez wyjątku. Podaj na końcu pewną wartość, np. "Kraków", a null się nie pojawi. Podobne metody w Guavie rzucają w tej sytuacji wyjątek, więc nie myl ich.',
    29: 'Warunek dotyczy argumentu, więc typ wyjątku mówi: „podałeś coś złego”. NullPointerException rzuca notNull. Taki błąd oznacza pomyłkę w kodzie, który wołał, a nie awarię plików czy sieci, jak IOException.',
    30: 'Dla null leci NullPointerException z twoim komunikatem, więc „OK” się nie wypisze. Dla samych spacji byłby to IllegalArgumentException. Jeśli łapiesz ten błąd wyżej, pamiętaj o obu typach.',
    31: 'Argument jest dobry, ale obiekt jest w złym stanie: wypłata z zamkniętego konta. Stąd IllegalStateException. Rozróżnienie pomaga wołającemu: tu nie pomoże poprawienie kwoty, trzeba najpierw otworzyć konto.',
    32: 'Domyślny tekst nie mówi, czy chodzi o login, hasło, czy miasto. Możesz też wstawić wartości, np. isTrue(age >= 0, "Wiek: %d", age). Kosztuje to jedno zdanie, a oszczędza szukanie w kodzie.',
    33: 'secure() korzysta z SecureRandom, którego kolejnych wyników nie da się wyliczyć. Czas i zwykły generator mają wąski zakres możliwych wartości, więc atakujący je po prostu sprawdzi i przejmie konto.',
    34: 'W teście nikt nie zgaduje wartości, a liczy się szybkość. Krótki kod SMS właśnie dlatego, że jest krótki, musi być nieprzewidywalny i mieć limit prób. Nazwa insecure ma cię powstrzymać przed pomyłką.',
    35: 'Zakres to „od 1 włącznie do 7 wyłącznie”, więc wypadają liczby od 1 do 6. Tak samo działa substring czy subList. Zysk: długość zakresu to po prostu różnica granic, 7 − 1 = 6.',
    36: 'Losowanie znajdzie dziwny przypadek, np. imię z jedną literą, ale przy następnym uruchomieniu da już inne dane. Komunikat z wartością pozwala odtworzyć błąd. Potem dopisz ten przypadek jako zwykły, stały test.',
    37: 'Litery z ogonkami to litera i znak nad lub pod nią, a metoda usuwa ten znak. „ł” jest osobną literą bez takiego rozkładu, więc biblioteka obsługuje je dodatkowo. Wielkość liter się nie zmienia.',
    38: 'Adres /artykuly/zolw łatwo wpisać i wysłać, a wyszukiwarka znajdzie „zolw”, gdy ktoś nie ma polskich liter. W danych klienta zostaw oryginał, bo na umowie musi być Łukasz. Tajności to nie daje.',
    39: 'Metoda usuwa odstępy z brzegów, a każdy ciąg spacji w środku zamienia na jedną. trim poprawiłby tylko brzegi i zostawił „a   b”. Przydaje się przed porównaniem danych przepisywanych ręcznie.',
    40: 'Bez tego masz trzy rodzaje „nic”: null, pusty napis i spacje. trimToNull sprowadza je do jednego, więc wystarczy jeden warunek albo kolumna w bazie z NULL. Spacje w środku tekstu zostają.',
    41: 'Metoda oddaje a, a gdy to null, drugi argument. Drugi nie może być null, bo dostaniesz wyjątek, i tu jest surowsza niż getIfNull. orElse istnieje w Optional, a nie na zwykłym napisie.',
    42: 'repeat jest w klasie String od Javy 11. Biblioteka dla jednej metody to dodatkowy plik, aktualizacje i sprawdzanie luk. Zacznij jej używać, gdy naprawdę potrzebujesz kilku rzeczy, których Java nie ma.',
    43: 'Wyjątek na wejściu wskazuje miejsce, które zgubiło klienta. Pusty klient albo ciche pominięcie przeniosą kłopot dalej: na fakturę, do raportu, do bazy. isBlank sprawdza napisy, a nie obiekty.',
    44: 'Metoda odporna na null mówi „nic się nie stało”, także gdy stało się coś złego. „Klient: ” z pustą nazwą na fakturze jest gorszy niż wyjątek w teście. Pytaj: czy brak tej wartości jest normalny?',
    45: 'b-an-an-a: fragment „an” pojawia się dwa razy. Po znalezieniu metoda szuka dalej za nim, więc wystąpienia się nie nakładają: w „aaa” fragment „aa” policzy raz.',
    46: 'Metoda rusza tylko pierwszą literę, a resztę przepisuje, więc NOWAK zostaje wielkimi. Osobne słowa ją nie obchodzą. Do każdego słowa z osobna służy WordUtils z biblioteki Commons Text.',
    47: 'Najpierw toLowerCase daje „ola”, potem capitalize podnosi pierwszą literę. Samo capitalize dałoby „OLA”, a swapCase „Ola” tylko przypadkiem, bo odwraca każdą literę. Uważaj na nazwiska typu McDonald.',
    48: 'Pozycje zaczynają się od 0, więc 0 znaczyłoby „jest na początku”. −1 nie może być prawdziwą pozycją, dlatego służy jako „nie ma”. Sprawdź wynik, zanim użyjesz go jako indeksu.',
    49: 'Drugi argument to pozycja, a liczymy od 0, więc pozycja 1 to liczba 6. Zostaje [5, 7] w nowej tablicy, oryginał się nie zmienia. Kłopot robi int[], bo pozycja i wartość wyglądają tak samo.',
    50: 'removeElement szuka wartości i usuwa pierwsze jej wystąpienie, a gdy jej nie ma, oddaje kopię bez zmian. remove(tablica, 6) przy trzech elementach rzuci IndexOutOfBoundsException, bo nie ma takiej pozycji.',
    51: 'Typy ogólne, np. List<Integer>, nie przyjmują int, tylko obiekty Integer. Metoda opakowuje każdą liczbę. W drugą stronę działa toPrimitive, które na elemencie null rzuci wyjątek.',
    52: 'Pair trzyma dwie wartości, getLeft() i getRight(), i ma equals. Wygodne na chwilę, np. do zwrócenia dwóch rzeczy z metody. Po tygodniu nikt nie pamięta, czym było left, więc lepszy jest rekord.',
    53: 'score.points() mówi, co to za liczba, a pair.getRight() każe szukać w kodzie. Do tego kompilator nie pomyli Score z parą o innym znaczeniu. Szybkość i pamięć są podobne, a equals mają oba.',
    54: 'Range.of(0, 130).contains(age) czyta się jak zdanie i obejmuje obie granice. To inaczej niż w losowaniu, gdzie górna odpada. Zakres niczego nie losuje i nie tworzy listy liczb, trzyma tylko końce.',
    55: 'Pierwszy tekst jest dla true, a drugi dla false. Jest też wersja z trzecim tekstem dla null, gdy typ to Boolean. Przydaje się w raportach. W zwykłym kodzie wystarczy zapis active ? "tak" : "nie".',
    56: 'Metoda zna m.in. true, yes, on, y i t. „tak” nie rozpoznaje i oddaje false, bez ostrzeżenia. Użyj toBooleanObject, który dla nieznanego słowa zwróci null, i wtedy zgłoś błąd.',
    57: 'Springowa klasa o tej samej nazwie nie ma m.in. isBlank ani defaultIfBlank i służy głównie samemu Springowi. Zły import poznasz po tym, że metoda „nie istnieje”. Możesz też ukryć go w podpowiedziach IDE.',
    58: 'lang bez trójki to linia 2.x, od lat bez poprawek, także bezpieczeństwa. Pakiet zmieniono, by obie mogły działać obok siebie. Zmiana importu zwykle wystarcza, choć kilka metod ma nowe nazwy.',
    59: 'Zależności mają swoje zależności, a Maven pobiera wszystkie. Jeśli tamta biblioteka przestanie używać lang3, twój kod nagle się nie skompiluje. Wpis w pom.xml chroni przed tym i pokazuje, czego używasz.',
    60: 'Metody do zamiany tekstu na HTML, JSON i podobne przeniesiono do Commons Text, a w lang3 zostały jako przestarzałe. W Springu jest też HtmlUtils. Szablony Thymeleaf robią to same.',
    61: 'right liczy od końca, więc oddaje cztery ostatnie cyfry: 3456. Typowe użycie to końcówka numeru karty. Gdy napis jest krótszy, dostaniesz go w całości, bez wyjątku.',
    62: 'substring wymaga, by koniec mieścił się w napisie, a left bierze „najwyżej 5”. Niczego nie dopełnia, od tego jest rightPad. Dzięki temu nie musisz pisać Math.min(5, text.length()).',
    63: 'truncate zostawi najwyżej 50 znaków i nie padnie przy krótszym opisie ani przy null. substring(0, 50) rzuci wyjątek dla krótkich. Zastanów się jednak, czy użytkownik wie, że tekst zostanie ucięty.',
    64: 'Trzy kropki zajęłyby cały limit, więc biblioteka wymaga co najmniej 4 i rzuca IllegalArgumentException „Minimum abbreviation width is 4”. Zwraca uwagę, gdy szerokość liczysz w kodzie i wyjdzie za mała.',
    65: 'Napis, którego nie ma, nie zawiera niczego, więc wynik to false, bez wyjątku. Tak samo dla null jako szukanego tekstu. Zwykłe text.contains("a") padłoby na zmiennej równej null.',
    66: 'Tylko tutaj metoda jest wołana na zmiennej, która może być null. "NEW" jest stałą i zawsze istnieje, a dwie pozostałe dostają status jako argument. Dlatego wielu programistów pisze stałą po lewej.',
    67: 'isBlank łączy oba warunki. a.isBlank() padnie przy null, isEmpty przepuści same spacje, a a == "" porównuje adresy, a nie treść. Krótszy warunek trudniej też pomylić przy kopiowaniu.',
    68: 'None Blank znaczy „żaden nie jest pusty”, czyli wszystkie mają treść. Przydaje się na wejściu logowania. Pola niczego nie tracą, metoda tylko odpowiada. Gdy chcesz powiedzieć, które pole jest puste, sprawdzaj osobno.',
    69: 'Any to „którekolwiek”, więc jeden brak wystarcza do true. To dokładne przeciwieństwo isNoneBlank. Gdy oba są puste, też dostaniesz true. Do „wszystkie puste” służy isAllBlank.',
    70: 'Metoda oddaje null zamiast wyjątku, co jest wygodne przy danych z zewnątrz, ale wymaga sprawdzenia. Color.valueOf rzuciłoby IllegalArgumentException. Wielkość liter ma znaczenie, chyba że użyjesz getEnumIgnoreCase.',
    71: 'trim usuwa zwykłą spację i znaki sterujące, a twarda spacja ma numer 160 i zostaje. isBlank też uznaje ją za treść. Zamień ją wcześniej: text.replace(\'\\u00A0\', \' \'). Zdradza ją długość napisu.',
    72: 'Dla equals „ola@example.com ” i „ola@example.com” to różne napisy, a spacji nie widać. Obetnij ją przy rejestracji i przy logowaniu. Uwaga: haseł nie przycinaj, bo spacja może być ich częścią.',
    73: 'Metody statyczne należą do klasy, więc nie potrzebują obiektu. Wewnątrz nic nie jest zapamiętywane i dlatego można ich używać z wielu wątków naraz bez żadnych zabezpieczeń.',
    74: 'Napis w Javie nie może się zmienić, więc metoda oddaje nowy, a zmienna dalej wskazuje stary. Trzeba napisać name = StringUtils.trim(name). To samo dotyczy każdej metody na napisach.',
    75: 'createStarted() od razu włącza pomiar, a getTime() podaje milisekundy. Do szukania wolnych miejsc to za mało, bo pierwsze uruchomienia w Javie są wolniejsze. Rzetelne porównania robi JMH.',
    76: '2 ns to dwie miliardowe sekundy. Jedno zapytanie do bazy trwa setki tysięcy razy dłużej, więc zmiana nic nie da. Wybieraj według czytelności i odporności na null, a mierz to, co naprawdę trwa.',
    77: 'Import statyczny pozwala wołać metodę bez nazwy klasy. Przy wielu takich importach czytelnik nie wie, skąd jest metoda, więc zostaw go dla dwóch, trzech częstych. Zwykły import działa na klasy, nie na metody.',
    78: 'Java oblicza argumenty przed wywołaniem metody, więc zapytanie pójdzie także wtedy, gdy value jest podane. Wynik będzie dobry, tylko niepotrzebnie drogi. Podaj funkcję: getIfNull(value, () -> loadFromDatabase()).',
    79: 'Przekazujesz przepis, a nie wynik. Metoda uruchomi go dopiero, gdy zobaczy null. Ta sama różnica dzieli orElse i orElseGet w Optional, a w logach log.debug(text) i log.debug(() -> text).',
    80: 'Wyjątek od razu kończy metodę, więc dwa kolejne Validate się nie wykonają. Użytkownik poprawia błędy po jednym. Do formularza zbierz je w liście albo użyj @Valid.',
    81: 'Spring sprawdza wszystkie pola, zanim wywoła twoją metodę, i odsyła 400 z listą błędów. Wyjątek z Validate w kontrolerze dałby domyślnie 500 i tylko pierwszy błąd.',
    82: 'Zatrzymujesz złe dane, zanim cokolwiek się zmieni, więc obiekt nie zostanie w połowie poprawiony. W konstruktorze masz dodatkowo pewność, że błędny obiekt w ogóle nie powstanie.',
    83: 'assert jest domyślnie wyłączony i trzeba go włączyć opcją -ea, więc na serwerze zwykle nic nie sprawdza. Validate to zwykły kod i działa zawsze. Dlatego assert nie nadaje się do pilnowania danych.',
    84: 'isCreatable rozumie zapis z kodu Javy, w którym 0 na początku oznacza liczbę ósemkową, a cyfry 9 tam nie ma. Przyjmie za to „0x1F”. Dla danych od ludzi używaj isParsable, które „09” zaakceptuje.',
    85: 'Zacznij od przykładu z trzema spacjami: isEmpty daje false, isBlank true. Dodaj, że w StringUtils obie przyjmują null, a w klasie String isBlank jest od Javy 11 i na null rzuci wyjątek.',
    86: 'Pokaż obie strony: część metod Java już przejęła, np. repeat i isBlank, ale abbreviate, leftPad czy defaultIfBlank nadal trzeba by pisać. Zakończ tym, że dla jednej metody biblioteki nie dodajesz.',
    87: 'Oba korzystają z bezpiecznego źródła losowości. Random i Math.random() mają krótki stan wewnętrzny, z którego da się wyliczyć następne wartości, a datę można zgadnąć. Dodaj, że token powinien wygasać.',
    88: 'Chodzi o to, żeby null nie wędrował po programie: sprawdź na wejściu, zwracaj Optional lub pustą listę, a przy porównaniach stawiaj stałą po lewej. Łapanie NPE ukrywa błąd zamiast go naprawić.',
    89: 'catch złapie też NullPointerException z zupełnie innego miejsca w bloku i uzna go za puste imię. Jeden warunek mówi wprost, o co chodzi. Szerszy catch lub log tylko pogorszą sprawę.',
    90: 'Wynik insecure() wygląda losowo, ale jego ciąg da się odtworzyć. Dłuższe hasło nic nie zmieni, bo problemem jest źródło, a nie długość. Hasło startowe powinno też wymagać zmiany po pierwszym logowaniu.',
    91: 'Metoda oddaje nową tablicę, a tu nikt jej nie odbiera, więc x nigdzie nie trafi. Napisz items = ArrayUtils.add(items, x) albo użyj listy. Pole final uniemożliwiłoby nawet tę poprawkę.',
    92: 'Metoda zamienia null na "", a inne napisy oddaje bez zmian. Wersję z drugim argumentem oznaczono jako przestarzałą. W samej Javie to samo robi Objects.toString(text, "").',
    93: 'Gdy wynik jest zły, nie wiadomo, który z dziesięciu kroków zawinił, a w debuggerze trudno się zatrzymać w środku. Rozbij to na zmienne z nazwami. Kompilatorowi i pamięci długa linia nie przeszkadza.',
    94: 'Maven wybiera tę, która jest bliżej twojego projektu w drzewie, a nie zawsze nowszą. Sprawdź wynik przez mvn dependency:tree. Jeśli wybrał za starą, wpisz właściwą wersję wprost w pom.xml.',
    95: 'Kod skompilowano z klasą Strings, a na serwerze jest lang3 sprzed 3.18, gdzie jej nie ma. Brak importu zatrzymałby już kompilację. Szukaj starej wersji w drzewie zależności lub w katalogu serwera.',
    96: 'append if missing to „dopisz, jeśli brakuje”. „raport.txt” ma już końcówkę, więc zostaje. Wersja Strings.CI nie dopisze drugiej także do „raport.TXT”. Zwykłe dodanie napisów dałoby raport.txt.txt.',
    97: 'countMatches zwraca int, czyli liczbę wystąpień fragmentu. trim i join oddają napis, a isBlank wartość logiczną. Typ wyniku często zdradza nazwa: is… odpowiada tak lub nie, count… liczy.',
    98: 'ObjectUtils ma getIfNull i firstNonNull. Validate sprawdza warunki, ArrayUtils pracuje na tablicach, a RandomStringUtils losuje napisy. Nazwy klas mówią, na czym pracują, więc łatwo zgadnąć, gdzie szukać.',
    99: 'isNumeric dopuszcza tylko cyfry, a minus cyfrą nie jest. ArrayUtils.add oddaje nową tablicę, abbreviate mieści kropki w limicie, a insecure() da się przewidzieć, więc haseł nim nie twórz.',
    100: 'Biblioteka daje wygodę przy danych z zewnątrz, ale nie decyduje, czy null jest normalny, czy jest błędem. To pytanie zostaje dla ciebie. I pamiętaj o wersji 3.18.0 lub nowszej.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jeden napis, kilka odpowiedzi', t: 'Te same dane wkładamy do podobnych metod. Różnice są małe, a potrafią popsuć import pliku.\n\n1. **Puste czy nie?** `isEmpty` przepuszcza same spacje, `isBlank` nie.\n2. **`trimToNull` i `trimToEmpty`.** Ta sama praca, inny wynik dla pustego tekstu. Do bazy zwykle chcesz `null`, na ekran pusty tekst.\n3. **Dzielenie `a,,c`.** `split` z Commons daje dwa pola i przesuwa kolumny. `splitPreserveAllTokens` daje trzy.\n4. **Koniec linii `a,b,,`.** Tu potyka się sama Java: `String.split` ucina puste pola z końca.\n5. **Sklejanie z `null`.** Java wpisuje słowo „null”, Commons zostawia puste miejsce.\n6. **Czy to liczba?** `isNumeric` zna tylko cyfry, więc odrzuca `-1` i `1.5`. `isParsable` je przyjmuje.\n7. **`toInt` z wartością zastępczą.** Literówka „12o” zamienia się po cichu w zero.', k: String.raw`import org.apache.commons.lang3.StringUtils;
import org.apache.commons.lang3.Strings;
import org.apache.commons.lang3.math.NumberUtils;

String[] values = {null, "", "   ", " ola "};
for (String value : values) {
    System.out.println("1-2. [" + value + "] isEmpty " + StringUtils.isEmpty(value) + ", isBlank " + StringUtils.isBlank(value)
            + ", trimToNull [" + StringUtils.trimToNull(value) + "], trimToEmpty [" + StringUtils.trimToEmpty(value) + "]");
}
System.out.println("3. split: " + Arrays.toString(StringUtils.split("a,,c", ',')) + ", PreserveAllTokens: " + Arrays.toString(StringUtils.splitPreserveAllTokens("a,,c", ',')));
System.out.println("4. Java: " + "a,b,,".split(",").length + " pola, z limitem -1: " + "a,b,,".split(",", -1).length + ", Commons: " + StringUtils.splitPreserveAllTokens("a,b,,", ',').length);
List<String> parts = Arrays.asList("Ala", null, "Nowak");
System.out.println("5. Java: " + String.join("-", parts) + ", Commons: " + StringUtils.join(parts, "-"));
for (String text : List.of("12", "-1", "1.5", "12o")) {
    System.out.println("6. " + text + ": isNumeric " + StringUtils.isNumeric(text) + ", isParsable " + NumberUtils.isParsable(text));
}
System.out.println("7. toInt: " + NumberUtils.toInt("12o", 0));
System.out.println("8. bez wielkosci liter: " + Strings.CI.equals("OLA", "ola") + ", z null: " + Strings.CI.equals("OLA", null));
// Wynik:
// 1-2. [null] isEmpty true, isBlank true, trimToNull [null], trimToEmpty []
// 1-2. [] isEmpty true, isBlank true, trimToNull [null], trimToEmpty []
// 1-2. [   ] isEmpty false, isBlank true, trimToNull [null], trimToEmpty []
// 1-2. [ ola ] isEmpty false, isBlank false, trimToNull [ola], trimToEmpty [ola]
// 3. split: [a, c], PreserveAllTokens: [a, , c]
// 4. Java: 2 pola, z limitem -1: 4, Commons: 4
// 5. Java: Ala-null-Nowak, Commons: Ala--Nowak
// 6. 12: isNumeric true, isParsable true
// 6. -1: isNumeric false, isParsable true
// 6. 1.5: isNumeric false, isParsable true
// 6. 12o: isNumeric false, isParsable false
// 7. toInt: 0
// 8. bez wielkosci liter: true, z null: false`,
    grafika: { plik: 'java-commons', svg: ['tabele', { title: 'Commons Lang i to samo w samej Javie', alt: 'Tabela sześciu zadań z metodą z Commons Lang i odpowiednikiem w samej Javie. Dla porównania, powtarzania i wartości zastępczej Java wystarcza. Dla skracania, dopełniania z lewej i wycinania między znacznikami nie ma jednej metody.', note: 'Gdy środkowa kolumna jest zielona, biblioteka nie jest potrzebna.', tables: [{ name: 'Czy potrzebujesz biblioteki?', cols: ['zadanie', 'sama Java', 'Commons Lang'], rows: [['porównaj z null', 'Objects.equals(a, b)', 'Strings.CS.equals(a, b)'], ['wartość zastępcza', 'requireNonNullElse(a, b)', 'getIfNull(a, b)'], ['powtórz tekst', '"ab".repeat(3)', 'repeat("ab", 3)'], ['pusty lub null', 'a == null || a.isBlank()', 'isBlank(a)'], ['skróć z kropkami', 'kilka linii', 'abbreviate(a, 10)'], ['tekst między znakami', 'kilka linii', 'substringBetween(...)']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '4,1': 'no', '5,1': 'no', '3,2': 'ok', '4,2': 'ok', '5,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: import klientów z pliku', t: 'Plik ma kolumny: imię, miasto, wiek, telefon. Dane są brudne: spacje, puste pola, literówki. Dobre wiersze zamieniamy w rekordy, a złe zbieramy z numerem linii.\n\n1. **Podział z zachowaniem pustych pól.** Liczba kolumn musi się zgadzać, bo inaczej miasto trafi do wieku.\n2. **Czyszczenie.** `trimToNull` dla danych, `defaultIfBlank` dla pola, które może być puste.\n3. **Wiek sprawdzamy, zanim go zamienimy.** `toInt` z zerem ukryłby literówkę.\n4. **Rekord pilnuje siebie.** `Validate` w konstruktorze rzuca wyjątek z naszym komunikatem. Pętla go łapie i zapisuje linię.\n5. **Tabela na ekran.** `rightPad` i `leftPad` wyrównują kolumny, `abbreviate` skraca długie imię.\n6. **Ukryty telefon.** Zostawiamy trzy ostatnie cyfry.\n\nProgram przetwarza cały plik mimo złych linii. Użytkownik dostaje pełną listę poprawek za jednym razem.', k: String.raw`import org.apache.commons.lang3.StringUtils;
import org.apache.commons.lang3.Validate;
import org.apache.commons.lang3.math.NumberUtils;

record Client(String name, String city, int age, String phone) {
    Client {
        Validate.notBlank(name, "brak imienia");
        Validate.inclusiveBetween(0, 130, age, "wiek poza zakresem: " + age);
    }
    String hiddenPhone() {
        return phone == null ? "-" : StringUtils.repeat('*', Math.max(0, phone.length() - 3)) + StringUtils.right(phone, 3);
    }
}

static Client parse(String line) {
    String[] fields = StringUtils.splitPreserveAllTokens(line, ';');
    Validate.isTrue(fields.length == 4, "kolumn %d zamiast 4", fields.length);
    String age = StringUtils.trimToEmpty(fields[2]);
    Validate.isTrue(NumberUtils.isDigits(age), "wiek to nie liczba: '%s'", age);
    return new Client(StringUtils.capitalize(StringUtils.trimToEmpty(fields[0])),
            StringUtils.defaultIfBlank(fields[1], "nieznane").strip(),
            NumberUtils.toInt(age), StringUtils.trimToNull(StringUtils.deleteWhitespace(fields[3])));
}

String file = """
        ola;Krakow;31;600 100 200
          jan ;;45;
        ;Opole;20;1
        ewa;Gdynia;3o;5
        ala;Opole
        krzysztof jerzy;Lodz;52;501502503
        zofia;Ustka;200;7
        """;

List<Client> clients = new ArrayList<>();
List<String> problems = new ArrayList<>();
int number = 0;
for (String line : file.lines().toList()) {
    number++;
    try {
        clients.add(parse(line));
    } catch (IllegalArgumentException e) {
        problems.add("linia " + number + ": " + e.getMessage());
    }
}
for (Client client : clients) {
    System.out.println(StringUtils.rightPad(StringUtils.abbreviate(client.name(), 10), 11) + StringUtils.rightPad(client.city(), 9)
            + StringUtils.leftPad(String.valueOf(client.age()), 3) + "  " + client.hiddenPhone());
}
System.out.println("--- do poprawy: " + problems.size());
problems.forEach(System.out::println);
// Wynik:
// Ola        Krakow    31  ******200
// Jan        nieznane  45  -
// Krzyszt... Lodz      52  ******503
// --- do poprawy: 4
// linia 3: brak imienia
// linia 4: wiek to nie liczba: '3o'
// linia 5: kolumn 2 zamiast 4
// linia 7: wiek poza zakresem: 200` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„package org.apache.commons.lang does not exist”.** Brakuje trójki w nazwie pakietu albo zależności w `pom.xml`.\n- **Kolumny w imporcie są przesunięte.** `split` zgubił puste pole. Użyj `splitPreserveAllTokens`.\n- **Nowy element nie pojawił się w tablicy.** `ArrayUtils.add` zwraca nową. Zapisz wynik.\n- **Cena jest równa zeru.** `toInt` z wartością zastępczą ukrył literówkę.\n- **Liczba ujemna jest odrzucana.** `isNumeric` zna tylko cyfry. Użyj `isParsable`.\n- **Pole „puste” przechodzi przez `isBlank`.** Ma w środku twardą spację. Zamień ją na zwykłą.\n- **W tekście pojawiło się słowo „null”.** Skleiła je Java. Użyj `StringUtils.join` albo odrzuć braki.\n- **IDE przekreśla `StringUtils.equals`.** Od wersji 3.18 jest `Strings.CS` i `Strings.CI`.' },
];
