// 10/06 Optional w DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Szukasz użytkownika nr 7, a takiego nie ma. Co ma oddać DAO? W tej lekcji poznasz odpowiedź, o której nie da się zapomnieć: `Optional`. Nauczysz się też wygodnie z nim pracować.\n\nPo tej lekcji będziesz umieć:\n\n- wybrać między `Optional`, listą i zwykłą wartością,\n- zdecydować, co znaczy brak: błąd, zastępstwo czy nic,\n- uniknąć zastępstwa liczonego niepotrzebnie,\n- odróżnić brak wiersza od awarii bazy.' },
    2: { t: '`Optional<User>` mówi już w typie: „może być, a może nie być”. Używaj go tam, gdzie wynik jest najwyżej jeden: `findById`, `findByEmail`.\n\n- Może być wiele wyników? Oddaj listę, choćby pustą.\n- Wynik jest zawsze, np. `count()`? Oddaj zwykłą wartość.\n\nLiczy się to, na co pozwala tabela, a nie to, co w niej akurat leży. Adres z `UNIQUE` pasuje do `Optional`, a nazwisko już nie, nawet jeśli dziś każde jest inne.' },
    3: { t: 'Dostajesz pudełko. Buty mogą w nim być albo nie. Zanim włożysz nogę, zaglądasz do środka. Z `null` jest inaczej: ktoś podaje Ci buty, wkładasz nogę i dopiero wtedy odkrywasz, że nic tam nie ma.\n\nPudełka nie da się pomylić z butami: `findById(7).email()` się nie skompiluje, bo `Optional` nie ma metody `email()`. Kompilator zmusza Cię, żeby najpierw zajrzeć.' },
    4: { t: 'DAO tylko odpowiada „nie ma”. Co z tego wynika, wie dopiero kod, który pytał: przy edycji konta to błąd, a przy rejestracji dobra wiadomość, bo adres jest wolny. Najpierw odpowiedz sobie, co znaczy brak:' },
    5: { t: 'Usługa zamienia brak na wyjątek, który mówi, czego nie znaleziono. Podajesz przepis `() -> new …`, więc wyjątek powstanie tylko wtedy, gdy będzie potrzebny. Zwykłe `get()` rzuca ten sam typ, ale z opisem „No value present”, który nie mówi nic o numerze:' },
    6: { t: '`ifPresent` uruchamia funkcję tylko dla pełnego wyniku, a dla pustego nic nie robi. Pasuje do działań takich jak wiadomość albo wpis do loga. Gdy brak też wymaga reakcji, weź `ifPresentOrElse`:' },
    7: { t: '`map` zmienia zawartość, a puste zostawia puste: funkcja w ogóle się wtedy nie uruchamia. Cały łańcuch działa więc bez ani jednego `if`.\n\n`flatMap` przydaje się, gdy funkcja sama oddaje `Optional`, np. drugie DAO. Zwykłe `map` dałoby wtedy pudełko w pudełku:' },
    8: { t: '`Optional.of(x)` nie przyjmuje `null`. `Optional.ofNullable(x)` zamienia `null` na puste. `a.or(() -> b)` próbuje drugiego źródła dopiero wtedy, gdy pierwsze jest puste, np. najpierw pamięć, potem baza.\n\nUwaga: osoba bez telefonu i osoba, której nie ma, to dwie różne rzeczy. Po `map(User::phone)` obie wyglądają tak samo. Jeśli odpowiedź ma być inna, sprawdź najpierw osobę, a potem telefon.' },
    9: { t: '- Spring Data: `findById` oddaje `Optional`.\n- Usługa: `orElseThrow`, a Controller zamienia wyjątek na 404.\n- Strumienie: `findFirst()` i `max()` też oddają `Optional`.\n- Ustawienia: wartość z pliku albo domyślna.\n- Szukanie dwoma sposobami: po adresie, a gdy brak, po nazwie użytkownika, czyli `findByEmail(x).or(() -> findByLogin(x))`.' },
    10: { t: '- `orElse(policz())`: `policz()` rusza zawsze, także gdy wynik jest.\n- `get()` bez sprawdzenia: ten sam kłopot co z `null`.\n- `Optional` jako parametr albo pole klasy: zwykle tylko utrudnia.\n- `Optional<List<…>>`: dwa rodzaje „nic”. Wystarczy pusta lista.\n- Metoda DAO, która zamiast `Optional.empty()` oddaje `null`: kompilator tego nie zauważy.\n- `catch`, który oddaje `Optional.empty()`: awaria bazy udaje, że konta nie ma.' },
    11: { t: 'Anna jest w bazie, a mimo to powstaje niepotrzebne konto gościa. Java oblicza argument metody, zanim ją zawoła, więc `orElse` nie ma szansy tego zatrzymać. Druga linia kończy się wyjątkiem bez słowa o tym, kogo szukano:' },
    12: { t: '`orElseGet` dostaje przepis, a nie gotową wartość. Funkcja uruchomi się wyłącznie dla pustego wyniku. Gotowy napis może zostać w zwykłym `orElse`, bo nic nie trzeba liczyć:' },
    13: { t: 'Metody, które przydają się po odczycie z DAO. Pierwsze trzy i `ifPresentOrElse` kończą łańcuch, a `map`, `flatMap`, `filter` i `or` oddają nadal `Optional`, więc można pisać dalej. Gdy nie wiesz, którą wybrać, zacznij od pytania, co ma się stać przy braku:' },
    14: { t: '- Numer przyszedł z adresu strony: `orElseThrow` i 404.\n- Logowanie: `filter` i jedna odpowiedź dla złego adresu i hasła.\n- Pole do pokazania: `map` i `orElse`.\n- Kilka źródeł danych: `or`.\n- Działanie bez wyniku: `ifPresent`.\n- Potrzebujesz tylko „czy jest”: osobne `existsBy…`.' },
    15: { t: 'DAO oddaje `Optional`, gdy wynik jest najwyżej jeden, i nigdy zamiast niego nie oddaje `null`. Usługa decyduje, co znaczy brak: błąd, zastępstwo czy nic. Kosztowne zastępstwo daj do `orElseGet`, a `get()` bez sprawdzenia omijaj. Pusty wynik znaczy „sprawdziłem, nie ma”, więc przy awarii rzuć wyjątek. `Optional` służy czytelności, a nie szybkości.' },
  },
  o: {
    1: { A: 'Zawsze, także gdy pasuje wiele osób', C: 'Tylko gdy kolumna w tabeli może być pusta' },
    6: { D: 'Optional[1]' },
    12: { A: 'Optional.empty' },
    15: { D: 'NoSuchElementException' },
    17: { D: 'Baza sama uzupełni w nim brakujące dane' },
    18: { C: 'get(), bo wyjątek i tak poleci', D: 'orElse(new Order()) z pustymi polami' },
    20: { A: 'Nic, puste pudełko i pusta lista mówią co innego' },
    22: { B: 'Zostawić, a w środku sprawdzać city == null', D: 'Metoda z parametrem Object' },
    25: { D: 'insertGuest() ruszy, ale rollback cofnie wiersz' },
    28: { A: 'Dwa komunikaty wymagają dwóch zapytań do bazy', C: 'Optional nie rozróżnia dwóch wyjątków' },
    30: { C: 'findFirst() zgłosi, że wierszy jest za dużo', D: 'Trafią do listy w środku Optional' },
    31: { A: 'Wziąć ostatni, bo jest nowszy', C: 'Usunąć po cichu nowszy wiersz' },
    33: { D: 'Oddaje pusty Optional i zapisuje ostrzeżenie w logu' },
    36: { D: 'Jedna w orElse, bo sprawdza null' },
    37: { D: 'Zostawić zapis, ale zamienić map na filter' },
    38: { D: 'Że lambda nie może rzucać wyjątku w pętli' },
    40: { A: 'sprawdzić, czy result.get() == expected', C: 'assertTrue(result.isPresent())' },
    41: { D: 'List<Integer> z jednym elementem' },
    42: { B: 'Tak, bo COUNT oddaje NULL dla pustej tabeli', C: 'Tak, bo tabeli może nie być', D: 'Nie, bo Optional przyjmuje tylko rekordy' },
    44: { D: 'Odda pierwszego użytkownika z tabeli' },
    46: { D: 'Mapa zapamięta pierwszy znaleziony obiekt dla każdego numeru' },
    47: { C: 'Tekst „brak rabatu”' },
    48: { C: '3, czyli środek skali', D: 'Wyjątek, bo dzielimy przez zero' },
    49: { D: 'Przenieść orElseThrow do każdego Controllera' },
    51: { C: 'Trzeba zapytać jeszcze raz, z orElseThrow' },
    52: { C: 'null, żeby odróżnić awarię od braku', D: 'Ostatni poprawnie odczytany wiersz' },
    53: { B: 'Zwykłe działanie, bo sterownik ponowi zapytanie', D: 'Stare dane z poprzedniego odczytu' },
    55: { B: 'orElse działa tylko z tekstem i liczbami', C: 'orElseGet jest starsze i dziś się go unika' },
    56: { D: 'W metodach usługi, bo tam zawsze potrzebny jest wyjątek' },
    57: { B: 'boolean next(Task t)' },
    59: { A: 'Nie skompiluje się bez rzutowania' },
    60: { C: 'Zawołać findById trzeci raz i porównać' },
    62: { C: 'flatMap wymaga, by każdy klient miał firmę', D: 'Zmieni kolejność klientów na liście' },
    63: { C: '204, bo nie ma treści' },
    64: { D: '204, bo lista nie ma elementów' },
    65: { D: 'Pusty Optional, a wiersz trafi do logu' },
    66: { D: 'Podania klasy wyjątku w nawiasie: <Exception>' },
    68: { A: 'Sterownik tak zapisuje kolumny, które mogą być puste', C: 'Z kopiowania danych między H2 a PostgreSQL', D: 'Z typu kolumny VARCHAR zamiast CHAR' },
    69: { B: 'update zmieni dwa wiersze' },
    71: { C: 'Nie, bo Optional nie przyjmuje rekordów' },
    72: { D: 'Osobna klasa wyjątku NoThemeException' },
    73: { A: 'Bo długi token zapełni plik z logiem', D: 'Bo pusty wynik oznacza błąd bazy' },
    75: { A: 'Zmienna sama dostaje wartość domyślną', B: 'Brak zawsze kończy się wyjątkiem', C: 'Wartość jest liczona dopiero przy użyciu' },
    76: { D: 'Żadne, Optional jest tylko do odczytu' },
    77: { D: 'list.stream().filter(Optional::isEmpty).toList()' },
    78: { C: 'Bo == rzuca wyjątek dla pustego Optional' },
    79: { A: 'Nigdy, test musi mieć opis', B: 'Tylko gdy w środku jest liczba', C: 'Gdy opt ma wartość null' },
    80: { D: 'Trzeba zmienić kolumnę w tabeli na NULL' },
    81: { B: 'Sterownik JDBC przy zamykaniu wyniku' },
    82: { C: 'Podstawić najbardziej podobny kod', D: 'Odpowiedzieć 500 i zapisać błąd' },
    84: { D: 'Żadna, lepsza jest getUser(id)' },
    85: { D: 'orElseGet(() -> save(u))' },
    88: { A: 'Tak, null w JSON jest zabroniony i trzeba dać tekst', D: 'Nie, bo klient sam zamieni null na 0' },
    89: { D: 'findOldest z ORDER BY i LIMIT 1' },
    90: { C: 'Pusty Optional, bo ofNullable go rozpozna', D: 'NullPointerException przy starcie' },
    91: { C: 'Zostaną tylko te sprzed ostatniego SELECT' },
    92: { D: 'Zawołać usługę w try i nic nie sprawdzać' },
    93: { A: 'Użytkownik z najmniejszym numerem', D: 'Lista wszystkich użytkowników' },
    94: { C: 'Bo bez Optional nie da się użyć wyjątku własnej klasy' },
    96: { A: 'Mapa go nie przyjmuje, bo nie ma equals', C: 'hashCode() pustego Optional rzuca wyjątek', D: 'Mapa z takim kluczem gubi kolejność' },
    97: { B: 'Wyjątek z kodem SQL', D: 'null, żeby odróżnić ją od nieistniejącej' },
    99: { A: 'Łańcuch ma więcej niż dwie metody', B: 'Metoda nazywa się find, a nie get', C: 'Wynik trafia do map, a potem do orElse' },
  },
  w: {
    1: 'Numer i adres z UNIQUE pasują do jednego wiersza albo żadnego, i dokładnie to mówi Optional. Dla wielu wyników wystarczy lista, bo ona umie być pusta. count() ma wynik zawsze, więc pudełko nic nie wnosi.',
    2: 'names.get(9) oddaje null, a ofNullable zamienia go na pusty Optional, którego wydruk to Optional.empty. To nadal obiekt, więc możesz na nim wołać map i orElse. Zapis Optional[null] nie istnieje.',
    3: 'Java oblicza argument, zanim zawoła metodę, więc guest.apply() wykonało się raz, choć Anna była w środku. Wynik został od razu porzucony. Przy zapisie do bazy zostałby po nim zbędny wiersz.',
    4: 'orElseGet dostaje przepis, a nie gotową wartość. Wynik był, więc nikt przepisu nie użył i licznik został na zerze. Różnica jest widoczna tylko w kodzie, bo obie metody oddają tu Annę.',
    5: 'get() na pustym wyniku rzuca wyjątek z opisem „No value present”, który nie mówi, czego szukano. To ten sam kłopot co z null, tylko o krok wcześniej. Lepsze jest orElseThrow z własnym opisem.',
    6: 'map zamienia zawartość na wynik funkcji, ale oddaje nadal pudełko, stąd Optional[4]. Samą liczbę wyjmiesz np. przez orElse(0). Dzięki temu po jednym map możesz pisać następne.',
    7: 'Na pustym map nic nie robi, więc length() się nie wykona i nie ma NullPointerException. Pusty wynik dochodzi do orElse, które podaje 0. Tak brak przechodzi przez cały łańcuch bez if.',
    8: 'Gdy funkcja w map odda null, wynik staje się pusty. Wygodne, ale coś ginie: tak samo wygląda Olek bez telefonu i osoba, której nie ma. Jeśli odpowiedź ma być inna, sprawdź to osobno.',
    9: 'Funkcja sama oddała Optional, a map zawsze wkłada wynik do pudełka, więc powstało pudełko w pudełku. Z takiego typu trudno korzystać dalej. Do funkcji, które oddają Optional, służy flatMap.',
    10: 'flatMap bierze Optional z funkcji i oddaje go wprost, bez dokładania drugiego. Przydaje się, gdy drugie DAO też oddaje Optional, np. findUser(1).flatMap(u -> findAddress(u.id())).',
    11: 'Adres nie kończy się na @firma.pl, więc filter zamienił pełny wynik na pusty, a orElse podało zastępstwo. filter niczego nie rzuca: niepasująca wartość wygląda potem tak samo jak brak.',
    12: 'Pierwsze źródło było puste, więc or() użyło przepisu na drugie. orElse wyjęło z niego sam tekst, dlatego nie ma napisu Optional[…]. „nikt” zobaczysz dopiero, gdy zawiodą oba źródła.',
    13: 'Optional.stream() daje jeden element albo żadnego, a flatMap skleja te małe strumienie w jeden. Puste po prostu znikają. Samo map zostawiłoby na liście strumienie zamiast osób.',
    14: 'Wynik jest pusty, więc rusza druga funkcja, bez argumentu. Wykona się zawsze dokładnie jedna z dwóch. Zwykłe ifPresent nic by nie wypisało i brak przeszedłby niezauważony.',
    15: 'Wiersz jest, ale telefon to NULL, więc ofNullable zrobiło puste, takie samo jak przy braku osoby. Program kłamie, że Olka nie ma. Rozdziel oba pytania: najpierw czy jest wiersz, potem czy jest telefon.',
    16: 'findFirst() znalazło element, ale jest nim null, a Optional nie potrafi go przechować, więc leci NullPointerException. Pusty wynik dostałbyś tylko dla pustej listy. Mapper powinien oddawać obiekty, nigdy null.',
    17: 'findById(9).email() się nie skompiluje, więc musisz zdecydować, co dalej. Z null dowiesz się dopiero przy uruchomieniu, często w innej klasie. Błąd nadal da się zrobić, np. przez get(), ale widać go w kodzie.',
    18: 'Wyjątek z numerem zatrzymuje sprawę tam, gdzie powstała. Puste zamówienie poszłoby dalej jak prawdziwe, a null wybuchłby kilka klas później. get() też rzuci, ale bez słowa o numerze 58.',
    19: 'Lambda to przepis: wyjątek powstanie dopiero przy pustym wyniku. Tworzenie wyjątku zbiera ślad stosu, co kosztuje, a zwykle nie jest potrzebne. To ta sama leniwość co w orElseGet.',
    20: 'Wywołujący musiałby sprawdzać dwa rodzaje „nic”: puste pudełko i pudełko z pustą listą. Pusta lista mówi to samo i od razu działa w pętli. Różnica „nie ma klienta” należy do innej metody.',
    21: 'Optional powstał jako typ wyniku. setObject z Optional rzuca w H2 błąd zapisu obiektu, bo ta klasa nie jest Serializable, a część bibliotek do JSON wymaga dodatku. Trzymaj zwykłe pole, a Optional oddawaj z metody.',
    22: 'Wołający nie musi niczego opakowywać, a nazwa mówi, czego szuka. Do tego Optional.of(null) rzuca wyjątek, więc parametr miałby aż trzy stany: null, puste i pełne. Przy wielu filtrach zrób obiekt z filtrami.',
    23: 'Oba zapisy działają tak samo. Drugi jest krótszy i nie da się w nim zgubić sprawdzenia, bo get() w ogóle znika. Porównanie z null niczego nie da: pusty Optional to też obiekt.',
    24: 'Metoda z typem Optional nigdy nie powinna oddać null, a kompilator tego nie pilnuje. Dopisanie sprawdzenia null u siebie ukryje błąd. Znajdź metodę, która oddała null, i zamień go na empty().',
    25: 'Argument liczony jest przed wywołaniem orElse, więc INSERT wykona się zawsze. Sam wynik będzie dobry, dlatego błąd zauważysz dopiero po liczbie gości w tabeli. Użyj orElseGet(() -> users.insertGuest()).',
    26: 'Gotowej stałej nie trzeba liczyć, więc różnicy nie ma, a zapis jest krótszy. orElseGet zostaw dla zapytań, zapisów i drogich obliczeń. „Zawsze orElseGet” tylko dokłada strzałek.',
    27: 'Po map obie sytuacje są puste, więc jednym łańcuchem ich nie rozróżnisz. Najpierw orElseThrow dla osoby, czyli 404, a potem telefon z zastępstwem „nie podano”. get() dla brakującej osoby rzuci wyjątek bez opisu.',
    28: 'Kto wpisze cudzy adres, po komunikacie pozna, czy ta osoba ma konto. Daj jedno zdanie: „zły adres lub hasło”. Podobnie przy przypominaniu hasła: „jeśli konto istnieje, wysłaliśmy wiadomość”.',
    29: 'Brak osoby daje puste od razu, a złe hasło zamienia pełny wynik na pusty w filter. Oba przypadki kończą się tym samym wyjątkiem, więc odpowiedź nie zdradza, który zaszedł.',
    30: 'Metoda weźmie pierwszy wiersz, a reszty nie odczyta i nie zgłosi błędu. Miasto nie jest unikalne, a Optional obiecuje „najwyżej jeden”. Typ wyniku ma pasować do tabeli, więc tu oddaj listę.',
    31: 'Dwa konta z jednym adresem to zepsute dane, a cichy wybór tylko odłoży kłopot: raz zaloguje się jedna osoba, raz druga. UNIQUE nie dopuści do powtórki. Usuwać kont bez pytania też nie wolno.',
    32: 'of rzuci NullPointerException, a ofNullable odda puste. Wybór zależy od znaczenia: gdy null to zwykły brak, weź ofNullable, a gdy byłby błędem programisty, of pokaże go od razu.',
    33: 'Obie metody oddają wartość, a dla pustego rzucają NoSuchElementException z opisem „No value present”. Nazwa orElseThrow uczciwie ostrzega, get wygląda niewinnie. W usłudze podaj własny wyjątek z numerem.',
    34: 'To ważna część umowy: brak wiersza jest zwykłą odpowiedzią, a nie wyjątkiem ani null. Test nic nie mówi o innych wierszach ani o kolumnach. Mapper sprawdza osobny test z istniejącym wierszem.',
    35: 'existsByEmail nie przywozi danych i mówi wprost, o co pytasz. count() == 1 liczy całą tabelę, więc odpowiada na inne pytanie. Pamiętaj, że przed wyścigiem i tak chroni dopiero UNIQUE.',
    36: 'Pusty Optional omija map i trafia do orElse, więc nie piszesz żadnego if. Warunki są w środku biblioteki. Łańcuch czyta się jak zdanie: znajdź, weź imię, a jak nie ma, powiedz „Gość”.',
    37: 'map najlepiej czyta się, gdy tylko przekształca. Zapis ukryty w lambdzie łatwo przeoczyć, a wyjątek ma nieczytelny ślad. Wyjmij obiekt przez orElseThrow i dalej pisz zwykłe linie.',
    38: 'Lambda może użyć zmiennej lokalnej tylko wtedy, gdy ta się nie zmienia, bo dostaje kopię jej wartości. Pomaga int number = id; w środku pętli. W pętli for (int id : ids) zmienna jest za każdym razem nowa.',
    39: 'equals porównuje zawartość, a dwa puste nie mają jej wcale, więc są równe bez względu na typ w nawiasach. Dlatego w teście możesz pisać assertEquals(Optional.empty(), wynik).',
    40: 'Jedna linia sprawdza naraz, że wynik jest i że ma dobre pola, bo rekord ma gotowe equals. Samo isPresent() nie zauważy złej osoby, a == porównuje adresy obiektów, więc da false także dla równych.',
    41: 'Zero mogłoby być prawdziwym największym wynikiem, a -1 ktoś weźmie kiedyś za liczbę i doda. Typ z Optional mówi, że pustka jest możliwa. MAX w bazie oddaje wtedy NULL, więc nie czytaj go przez getInt.',
    42: 'Policzenie zera wierszy daje 0, więc wynik jest zawsze. NULL mogą oddać SUM, MAX, MIN i AVG, bo nie mają z czego policzyć. Brak tabeli to wyjątek, a nie pusty wynik.',
    43: 'Stara metoda oczekuje null jako „brak”, więc zamieniasz go w ostatniej chwili przed wywołaniem. W środku własnego programu trzymaj Optional, inaczej wracasz do pamiętania o sprawdzeniach.',
    44: 'Typ User nie mówi, że wyniku może nie być, więc łatwo o tym zapomnieć i zobaczyć NullPointerException u klienta. Przy Optional<User> zapomnienie kończy się błędem kompilacji.',
    45: 'or() dostaje przepis i użyje go tylko, gdy pamięć nic nie ma. Argument orElse liczony jest zawsze, więc pierwszy zapis pyta bazę za każdym razem, a przy pustej bazie jeszcze rzuca przez get().',
    46: 'computeIfAbsent nie zapisuje null. W naszej próbie trzy pytania o brakujący numer uruchomiły funkcję trzy razy, a mapa została pusta. Trzymaj w mapie Optional: pusty to zwykła wartość, więc zostanie zapamiętany.',
    47: 'Nie każda wartość domyślna to brak danych. Jeśli program tak samo liczy cenę bez rabatu i z rabatem 0, zero upraszcza rachunek. Optional wybierz, gdy „nie ustalono” ma dać inny efekt, np. pytanie do handlowca.',
    48: 'Zero wyglądałoby na bardzo zły produkt i zepsułoby sortowanie po ocenie. Pusty wynik mówi prawdę, a strona pokaże „brak ocen”. AVG w bazie też oddaje wtedy NULL, a nie błąd dzielenia.',
    49: 'Opis i typ wyjątku są wtedy w jednym miejscu, a poprawka obejmuje wszystkie użycia. Nazwa require od razu mówi, że brak skończy się wyjątkiem. Przeniesienie do Controllera tylko powieli kod gdzie indziej.',
    50: 'DAO nie wie, czy brak jest zły. To samo pytanie przy rejestracji oznacza coś dobrego: adres jest wolny. Dlatego DAO odpowiada, a usługa ocenia. Mapper w ogóle nie rusza, gdy nie ma wiersza.',
    51: 'Pytanie brzmiało „czy ktoś ma ten adres”, a odpowiedź „nikt” otwiera drogę do zapisu. Gdyby DAO samo rzucało wyjątek, rejestracja musiałaby go łapać, żeby działać. UNIQUE nadal jest potrzebne na wypadek wyścigu.',
    52: 'Pusty wynik mówi „sprawdziłem, nie ma”, a przy awarii nikt nie sprawdził. Ktoś mógłby wtedy założyć drugie konto. null jako trzeci stan też jest zły, bo nikt się go tu nie spodziewa.',
    53: 'Klient dostaje spokojne „nie ma takiego konta” i próbuje się rejestrować, a administrator nie widzi awarii, bo wyjątek zniknął. Rzuć własny z przyczyną, wtedy Controller odpowie 500, a log powie dlaczego.',
    54: 'Optional to mały obiekt tworzony w ułamku mikrosekundy, a zapytanie przez sieć trwa tysiące razy dłużej. Unikaj go tylko w bardzo gorących pętlach bez bazy i dopiero po zmierzeniu.',
    55: 'Obie oddają to samo, różni je chwila liczenia zastępstwa. Dodaj przykład: orElse(insertGuest()) zapisze gościa nawet wtedy, gdy użytkownik jest. Dla gotowej stałej wystarczy orElse.',
    56: 'Optional powstał jako typ wyniku metody. W polu przeszkadza przy zapisie, w parametrze zmusza do opakowywania, a zamiast listy dodaje drugi rodzaj „nic”. findById i findFirst() to jego naturalne miejsca.',
    57: 'find i Optional razem mówią: może nie być. Nazwa get często sugeruje, że wynik jest zawsze, a null o niczym nie ostrzega. Lista z jednym elementem kazałaby zgadywać, czy bywa ich więcej.',
    58: 'map wyjmuje adres, a filter zamienia pusty tekst na pusty wynik. Dzięki temu „brak osoby”, „brak adresu” i „adres ze spacji” obsłużysz jednym orElse. W bazie nic się nie zmienia.',
    59: 'Pusty obiekt ma typ User, więc nikt nie zauważy, że to atrapa, a user.email() odda null i błąd wyjdzie dużo dalej. Sztuczny obiekt ma sens tylko wtedy, gdy świadomie znaczy „gość” i ma dobre pola.',
    60: 'Każde findById to osobne zapytanie, a między nimi ktoś może usunąć wiersz, więc wyniki mogą się różnić. Zapisz wynik w zmiennej: jedna podróż do bazy i jedna, spójna odpowiedź.',
    61: 'flatMap łączy dwa „może nie być” w jedno, a map na końcu wybiera nazwę. Brak klienta i brak firmy dają pusty wynik bez żadnego if. Zapis z map i get() rzuciłby wyjątek dla klienta bez firmy.',
    62: 'Łańcuch wygląda na jedną linię, a wysyła 500 zapytań, po jednym na klienta. To N+1. Jedno zapytanie z LEFT JOIN przywiezie klientów razem z firmami. Licz zapytania, a nie linie.',
    63: 'Adres wskazuje konkretnego klienta, a takiego nie ma, więc 404. Usługa rzuca „nie znaleziono”, a Controller zamienia to na kod. 200 z null kazałoby odbiorcy zgadywać, a 500 sugeruje awarię.',
    64: 'Pytanie było poprawne, a odpowiedź to „zero osób”. Lista istnieje, tylko nie ma elementów, więc klient przejdzie po niej zwykłą pętlą. 404 zostaw dla adresu konkretnej osoby.',
    65: 'findFirst() chce włożyć pierwszy element do Optional, a null tam nie wejdzie. Ślad pokaże strumień, a nie mapper, więc powodu szuka się długo. Mapper powinien oddać obiekt albo rzucić jasny błąd.',
    66: 'Exception jest sprawdzany, a orElseThrow przekazuje typ wyjątku dalej, więc kompilator widzi go w Twojej metodzie. Własne „nie znaleziono” zwykle dziedziczy po RuntimeException, żeby tego uniknąć.',
    67: 'orElse(null) wyjmuje sam tekst albo null, a setString z null wstawia NULL. toString() zapisałoby tekst „Optional[600]”, get() rzuciłoby wyjątek dla pustego, a setObject z Optional kończy się błędem zapisu.',
    68: 'Sklejanie tekstów i String.valueOf() wołają toString(), a ten dokłada słowo Optional i nawiasy. Kolumna VARCHAR przyjmie wszystko, więc błąd wychodzi późno. Najpierw wyjmij wartość, potem zapisz.',
    69: 'Między pytaniem a zapisem jest przerwa i obie prośby zobaczą „nie ma”. Optional opisuje wynik, ale niczego nie blokuje. Pomoże klucz główny i jedno polecenie MERGE lub ON CONFLICT.',
    70: 'Gdy funkcja w map odda null, wynik staje się pusty, a następne map się nie uruchomi. To wygodny sposób na głębokie pola. Pamiętaj tylko, że nie dowiesz się, czego zabrakło: osoby, adresu czy miasta.',
    71: 'Pusty wynik nie powie, czy adres był zajęty, czy padła baza, a przy zapisie powód jest ważny. save oddaje więc zapisany obiekt albo rzuca wyjątek o jasnej nazwie. Optional pasuje do szukania.',
    72: 'Decyzja o wartości domyślnej zapada raz, w usłudze, a reszta dostaje gotowy motyw i nie wie, że go brakowało. Oddawanie Optional aż do strony oznacza ten sam orElse w wielu miejscach.',
    73: 'Kto zna token, ten jest zalogowany, a logi czyta wiele osób i trafiają one do kopii. Pusty wynik może też oznaczać literówkę w prawdziwym tokenie. Zapisz najwyżej kilka pierwszych znaków. Tak samo nie loguj haseł.',
    74: 'Największego elementu z niczego nie ma, więc biblioteka oddaje pusty Optional zamiast null albo wyjątku. To ten sam pomysł co w Twoim DAO. Dla sum jest inaczej: sum() pustej listy to 0.',
    75: 'Znak zapytania przy typie działa jak ostrzeżenie: wartości może nie być, a kompilator pilnuje, żebyś obsłużył brak. Różni się zapis, bo tam nie ma osobnego pudełka, tylko sam typ.',
    76: 'map oddaje Optional z wynikiem funkcji, więc zmienioną kopię możesz przekazać dalej. ifPresent ma typ void i nic z niego nie dostaniesz. Pasuje do działań: wyślij, zapisz, wypisz.',
    77: 'Puste dają zero elementów, a pełne po jednym, więc zostają same osoby. map(Optional::get) rzuci wyjątek na pierwszym pustym, a remove(null) nic nie znajdzie, bo pusty Optional to nie null.',
    78: 'Operator == pyta, czy to ten sam obiekt. Dwa pudełka z Anną dają false, choć zawartość jest równa. Kompilator nie ostrzega, więc test będzie zawodził bez jasnego powodu. Użyj equals.',
    79: 'W teście brak i tak ma go zatrzymać, a ślad stosu pokaże dokładną linię, więc opis niewiele doda. W programie ten sam wyjątek czyta ktoś po fakcie i bez kodu przed oczami, więc tam podaj numer.',
    80: 'Wszędzie, gdzie ktoś użył User, typ przestanie pasować i kompilator pokaże listę miejsc. To praca, ale bezpieczna, bo żadne nie zostanie pominięte. Zmiana w drugą stronę też zostanie wykryta.',
    81: 'null pasuje do każdego typu obiektowego, więc kompilator milczy, choć umowa jest złamana. Wywołujący dostanie NullPointerException na samym .map(). IDE zwykle pokazuje ostrzeżenie, a test pustej gałęzi to potwierdzi.',
    82: '„Nie podał kodu” i „podał zły” to dwa różne braki. Ciche pominięcie skończy się reklamacją, bo klient liczył na niższą cenę. Przy braku kodu idź dalej, a przy nieznanym odpowiedz jasnym komunikatem.',
    83: 'or() dostaje przepis i sięga po niego tylko dla pustego wyniku, a numer 1 istnieje. Gdyby go nie było, zapytania byłyby dwa. Z orElse i gotowym argumentem dwa poszłyby zawsze.',
    84: 'Nazwa require mówi, że brak skończy się wyjątkiem, a find, że trzeba go obsłużyć. Stała umowa w nazwach oszczędza zaglądania do środka. getUser zostawia czytelnika z pytaniem, co przy braku.',
    85: 'Nie potrzebujesz wyniku, tylko działania, a ifPresent mówi to wprost. map z return u; udaje przekształcenie i czytelnik szuka, gdzie wynik jest używany. orElseGet ruszyłoby odwrotnie: gdy osoby nie ma.',
    86: 'next() mówi, czy jest wiersz, więc od razu wiadomo, które pudełko oddać. of pasuje, bo mapper nigdy nie powinien dać null. Optional z ResultSet w środku byłby bezużyteczny, bo wynik zaraz się zamknie.',
    87: 'UNIQUE nie dopuszcza dwóch takich adresów, więc wynik ma najwyżej jeden wiersz. Bez UNIQUE LIMIT 1 tylko ukryłby powtórki: metoda działałaby spokojnie na zepsutych danych.',
    88: 'Obie formy są poprawne w JSON i obie znaczą „nie podano”, ale odbiorca musi wiedzieć, której się spodziewać. Ustalcie jedną i opiszcie ją. Tekst „null” byłby zwykłym napisem i trafiłby na ekran.',
    89: 'Osób o nazwisku Nowak może być wiele, więc Optional zgubiłby resztę. Numer i adres z UNIQUE są pojedyncze, a najstarszą osobę wybierasz jedną, przy remisie według numeru.',
    90: 'dao.find już oddaje Optional, a ofNullable włożyło go do drugiego, więc typ to Optional<Optional<User>> i nie pasuje do zmiennej. Przypisz wynik wprost. Opakowuj tylko to, co może być null.',
    91: 'Pusty Optional to zwykła odpowiedź, więc transakcja nie wie o żadnym kłopocie i commit() zatwierdzi wcześniejsze zapisy. orElseThrow zamieni brak na wyjątek, a ten uruchomi rollback.',
    92: 'assertThrows przechodzi tylko, gdy wyjątek naprawdę poleci, i oddaje go do dalszych sprawdzeń. try bez sprawdzenia przejdzie także wtedy, gdy usługa nic nie rzuci. Sam typ wystarczy, jeśli opis często się zmienia.',
    93: 'WHERE id = NULL nigdy nie pasuje, więc pusty wynik ukryłby błąd wywołującego: gdzieś zgubiono numer. Wyjątek pokaże go od razu. Typ int w parametrze usuwa kłopot, bo null tam nie wejdzie.',
    94: 'Rejestracja cieszy się z braku, strona główna pokazuje gościa, a edycja zgłasza 404. Jedna metoda DAO obsłuży wszystkie trzy, jeśli nie zdecyduje za nie. Dlatego decyzja stoi w usłudze.',
    95: 'Przepis w or() uruchamia się tylko dla pustego i sam oddaje Optional, więc łańcuch może trwać dalej. orElse zakończyłoby go zwykłą wartością. Krótsza droga to if (found.isEmpty()) w osobnej linii.',
    96: 'Działa, bo Optional ma equals i hashCode, ale nikt się tego nie spodziewa i każde szukanie wymaga opakowania. Wartością mapy bywa sensownie, np. w pamięci, która zapisuje także „nie ma”.',
    97: 'Dla zwykłego użytkownika usunięta osoba nie istnieje, więc warunek NOT usuniety daje puste, a strona 404. null złamałby umowę. Dla administratora zrób osobną metodę, np. findByIdIncludingDeleted.',
    98: 'orElse kończy łańcuch, bo oddaje już zwykły tekst, a String nie ma metody map. Dlatego zmiana wielkości liter musi być wcześniej. filter potrzebuje warunku, a nie funkcji oddającej tekst.',
    99: 'Para isPresent() i get() to dłuższy zapis sprawdzania null i tak samo łatwo zgubić pierwszą połowę. map, orElse i ifPresent mówią to samo krócej. Długi łańcuch z przekształceń jest w porządku.',
    100: 'Raz będzie to 404, raz „Gość”, a raz dobra wiadomość: adres jest wolny. DAO tego nie wie, więc tylko odpowiada. Awaria to wyjątek, a dla wielu wyników zostaje lista.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co się naprawdę uruchomiło', t: 'Każda metoda zastępcza wypisuje, że ruszyła. Dzięki temu widać to, czego zwykle nie widać.\n\n1. **`orElse(gość())`** uruchamia `gość()`, choć Anna jest. Java liczy argument przed wywołaniem metody.\n2. **`orElseGet(() -> gość())`** przy pełnym wyniku milczy. Funkcja ruszy dopiero dla pustego.\n3. **`map` na pustym** nie woła swojej funkcji. Dlatego w środku nie trzeba sprawdzać `null`.\n4. **`or`** pyta drugie źródło tylko wtedy, gdy pierwsze nic nie miało.\n5. **`map`, które daje `null`**, zamienia całość na puste. Ewa jest, ale nie ma telefonu, i wynik wygląda tak samo jak dla osoby, której nie ma.\n6. **`map` a `flatMap`.** Gdy funkcja sama oddaje `Optional`, po `map` masz pudełko w pudełku.\n\nPunkt piąty bywa przyczyną mylących komunikatów: „nie ma takiej osoby”, choć brakuje tylko telefonu.', k: String.raw`record User(int id, String name, String phone) { }

static final Map<Integer, User> BAZA = Map.of(1, new User(1, "Anna", "111"), 2, new User(2, "Ewa", null));
static final Map<String, Integer> ADRESY = Map.of("Anna", 10);

static Optional<User> findById(int id) { return Optional.ofNullable(BAZA.get(id)); }
static Optional<Integer> findAddress(User u) { return Optional.ofNullable(ADRESY.get(u.name())); }

static User gosc() {
    System.out.println("   (tworzę gościa)");
    return new User(0, "Gość", null);
}
static Optional<User> zArchiwum(int id) {
    System.out.println("   (pytam archiwum o " + id + ")");
    return Optional.of(new User(id, "Dawny", null));
}

System.out.println("orElse, Anna jest:");
System.out.println("   " + findById(1).orElse(gosc()).name());
System.out.println("orElseGet, Anna jest:");
System.out.println("   " + findById(1).orElseGet(() -> gosc()).name());
System.out.println("orElseGet, nr 9 nie ma:");
System.out.println("   " + findById(9).orElseGet(() -> gosc()).name());

System.out.println("or: ");
System.out.println("   " + findById(1).or(() -> zArchiwum(1)).map(User::name));
System.out.println("   " + findById(9).or(() -> zArchiwum(9)).map(User::name));

System.out.println("telefon Anny: " + findById(1).map(User::phone));
System.out.println("telefon Ewy:  " + findById(2).map(User::phone));
System.out.println("telefon nr 9: " + findById(9).map(User::phone));

System.out.println("map:     " + findById(1).map(u -> findAddress(u)));
System.out.println("flatMap: " + findById(1).flatMap(u -> findAddress(u)));

try {
    Optional.of(BAZA.get(9));
} catch (NullPointerException e) {
    System.out.println("of(null): NullPointerException");
}
// orElse, Anna jest:
//    (tworzę gościa)
//    Anna
// orElseGet, Anna jest:
//    Anna
// orElseGet, nr 9 nie ma:
//    (tworzę gościa)
//    Gość
// or: 
//    Optional[Anna]
//    (pytam archiwum o 9)
//    Optional[Dawny]
// telefon Anny: Optional[111]
// telefon Ewy:  Optional.empty
// telefon nr 9: Optional.empty
// map:     Optional[Optional[10]]
// flatMap: Optional[10]
// of(null): NullPointerException`,
    grafika: { plik: 'co-ruszy', svg: ['tabele', { title: 'Która funkcja ruszy', alt: 'Tabela metod Optional. Argument orElse jest liczony zawsze. Funkcje w orElseGet, or i orElseThrow ruszają tylko dla pustego wyniku, a funkcje w map, flatMap, filter i ifPresent tylko dla pełnego.', note: 'Funkcję w nawiasie Java uruchomi w razie potrzeby. Gotowy argument policzy od razu.', tables: [{ name: 'Pełny i pusty wynik', cols: ['metoda', 'gdy jest', 'gdy pusto'], rows: [['orElse(policz())', 'liczy na darmo', 'liczy'], ['orElseGet(() -> policz())', 'nic', 'liczy'], ['orElseThrow(() -> …)', 'nic', 'tworzy wyjątek'], ['or(() -> drugie())', 'nic', 'pyta drugie'], ['map, flatMap, filter', 'rusza', 'nic'], ['ifPresent(…)', 'rusza', 'nic']], cell: { '0,1': 'no', '0,2': 'net', '1,2': 'net', '2,2': 'net', '3,2': 'net', '4,1': 'ok', '5,1': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: logowanie i profil', t: 'Trzy różne odpowiedzi na „nie ma”. DAO za każdym razem robi to samo: oddaje `Optional`.\n\n1. **Profil**: brak osoby to błąd. `orElseThrow` daje wyjątek z numerem, a Controller zamienia go na 404.\n2. **Rejestracja**: brak to dobra wiadomość, bo adres jest wolny.\n3. **Logowanie**: `filter` sprawdza hasło. Zły adres i złe hasło dają tę samą odpowiedź. Inaczej obcy mógłby sprawdzać, kto ma konto.\n4. **Szukanie dwoma sposobami**: najpierw po adresie, a gdy brak, po nazwie. Drugie zapytanie idzie tylko w razie potrzeby i widać to po liczniku.\n5. **Awaria to nie brak.** Po usunięciu tabeli `findByEmail` rzuca wyjątek. Gdyby oddało `Optional.empty()`, strona powiedziałaby „adres wolny”.\n\nHasło jest tu zwykłym napisem, żeby kod był krótki. W prawdziwym programie zapisuje się jego skrót, np. bcrypt.', k: String.raw`import java.sql.*;

record User(int id, String email, String login, String password) { }

static class UserDao {
    private final Connection c;
    int questions = 0;
    UserDao(Connection c) { this.c = c; }

    private Optional<User> one(String column, Object value) {          // nazwa kolumny tylko z tej klasy
        questions++;
        String sql = "SELECT id, email, login, haslo FROM uzytkownicy WHERE " + column + " = ?";
        try (PreparedStatement p = c.prepareStatement(sql)) {
            p.setObject(1, value);
            try (ResultSet r = p.executeQuery()) {
                if (!r.next()) return Optional.empty();
                return Optional.of(new User(r.getInt(1), r.getString(2), r.getString(3), r.getString(4)));
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Nie odczytano użytkownika", e);   // awaria, nie brak
        }
    }
    Optional<User> findById(int id) { return one("id", id); }
    Optional<User> findByEmail(String email) { return one("email", email); }
    Optional<User> findByLogin(String login) { return one("login", login); }
}

record Pages(UserDao users) {
    String profile(int id) {
        try {
            User user = users.findById(id).orElseThrow(() -> new NoSuchElementException("nie ma użytkownika nr " + id));
            return "200 " + user.login();
        } catch (NoSuchElementException e) {
            return "404 " + e.getMessage();
        }
    }
    String canRegister(String email) {
        return users.findByEmail(email).isEmpty() ? "adres wolny" : "adres zajęty";
    }
    String login(String who, String password) {
        return users.findByEmail(who)
                .or(() -> users.findByLogin(who))
                .filter(u -> u.password().equals(password))
                .map(u -> "witaj, " + u.login())
                .orElse("zły login lub hasło");
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:logowanie"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE uzytkownicy (id INT PRIMARY KEY, email VARCHAR(50) UNIQUE, login VARCHAR(20) UNIQUE, haslo VARCHAR(50))");
    s.execute("INSERT INTO uzytkownicy VALUES (1, 'anna@x.pl', 'ania', 'kot')");
    UserDao users = new UserDao(c);
    Pages pages = new Pages(users);

    System.out.println(pages.profile(1) + " | " + pages.profile(7));
    System.out.println(pages.canRegister("anna@x.pl") + " | " + pages.canRegister("olek@x.pl"));

    for (String[] proba : new String[][]{{"anna@x.pl", "kot"}, {"ania", "kot"}, {"ania", "pies"}, {"nikt", "kot"}}) {
        users.questions = 0;
        System.out.println(proba[0] + "/" + proba[1] + ": " + pages.login(proba[0], proba[1]) + ", zapytań " + users.questions);
    }

    users.findById(1).ifPresentOrElse(u -> System.out.println("wysyłam do " + u.email()), () -> System.out.println("nie ma do kogo"));
    s.execute("DROP TABLE uzytkownicy");
    try {
        System.out.println(pages.canRegister("nowy@x.pl"));
    } catch (IllegalStateException e) {
        System.out.println("awaria: " + e.getMessage());
    }
}
// 200 ania | 404 nie ma użytkownika nr 7
// adres zajęty | adres wolny
// anna@x.pl/kot: witaj, ania, zapytań 1
// ania/kot: witaj, ania, zapytań 2
// ania/pies: zły login lub hasło, zapytań 2
// nikt/kot: zły login lub hasło, zapytań 2
// wysyłam do anna@x.pl
// awaria: Nie odczytano użytkownika` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W bazie przybywa kont gościa.** `orElse(createGuest())` zamiast `orElseGet`.\n- **`No value present` bez słowa o numerze.** Ktoś użył `get()`. Daj `orElseThrow` z opisem.\n- **`NullPointerException` w samym `Optional.of`.** Wartość może być pusta. Użyj `ofNullable`.\n- **`NullPointerException` na metodzie `isPresent()`.** DAO oddało `null` zamiast pustego `Optional`.\n- **W wyniku jest `Optional[Optional[…]]`.** `map` tam, gdzie powinno być `flatMap`.\n- **„Nie ma takiej osoby”, choć jest.** Pusty był telefon, a nie osoba.\n- **Podczas awarii każdy adres jest „wolny”.** `catch` oddaje `Optional.empty()`.' },
];
