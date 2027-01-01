// 09/18 model domenowy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Umiesz już zamienić wiersz w obiekt. Teraz pytanie: co ten obiekt ma umieć? Zamówienie z minus trzema kubkami nie powinno w ogóle powstać. W tej lekcji zbudujesz klasy, które same pilnują swoich zasad.\n\nPo tej lekcji będziesz umieć:\n\n- umieścić zasadę tam, gdzie nie da się jej pominąć,\n- odróżnić encję od wartości i dobrze je porównywać,\n- zapisać dozwolone przejścia między stanami,\n- sprawdzić zasady testem bez bazy.' },
    2: { t: 'Domena to temat, którym zajmuje się program: sklep, szkoła, przychodnia. Model domenowy to klasy opisujące ten temat jego słowami: zamówienie, pozycja, kwota. Mają dane i zasady, np. „opłaconego zamówienia nie można zmienić”. O tabelach nic nie wiedzą.\n\nTabela mówi, jak dane są zapisane, a klasa, co znaczą. Często są podobne, ale nie muszą: adres to trzy kolumny w tabeli zamówień, a w Javie osobny rekord. To samo zamówienie powstanie z bazy, z JSON albo ręcznie w teście i zawsze będzie miało te same zasady. Programista i klient sklepu mówią wtedy tym samym językiem.' },
    3: { t: 'Automat ma w środku monety i puszki, ale nie sięgasz tam ręką. Naciskasz przycisk, a on sprawdza, czy zapłacono i czy jest puszka. Gdyby klapa była otwarta, każdy musiałby sam pamiętać o zapłacie. Dobra klasa działa jak zamknięty automat: ma przyciski, a nie otwartą klapę. Kto z niej korzysta, nie musi znać wszystkich zasad na pamięć.' },
    4: { t: 'Ta sama zasada „ilość większa od zera” w dwóch wersjach. Po lewej pilnuje jej każdy, kto dodaje pozycję, więc wystarczy jeden zapominalski. Po prawej pilnuje jej sam obiekt i nie ma drogi obok:' },
    5: { t: 'Lista jest prywatna. Dodać można tylko przez `add()`, a na zewnątrz wychodzi kopia. Suma jest liczona z pozycji, więc nigdy się z nimi nie rozjedzie. Zwróć uwagę, że nie ma tu ani jednego słowa o SQL, dlatego do testu wystarczy `new Cart()`:' },
    6: { t: 'Kwota nie ma numeru. Dwa razy 5 zł to ta sama kwota. Rekord sam porówna pola, a dodawanie tworzy nową kwotę. Konstruktor ustala dwa miejsca po przecinku, bo dla `BigDecimal` 5 i 5.00 nie są równe. Kwota bez waluty niewiele znaczy, więc obie idą razem:' },
    7: { t: 'Zamówienie przechodzi przez stany. Każda strzałka to jedna metoda, która najpierw sprawdza, czy wolno. Czego nie ma na rysunku, tego nie da się zrobić, np. wysłać nieopłaconego zamówienia. Wczytanie z bazy to co innego: tam odtwarzasz zapisany stan osobną metodą, bez ponownego płacenia i wysyłania:' },
    8: { t: '- Encja ma numer. Klient nr 7 po zmianie nazwiska to nadal ten sam klient.\n- Wartość nie ma numeru: kwota, adres, e-mail. Zmieniasz ją, wstawiając nową.\n- Encje porównuj po numerze, a wartości po wszystkich polach.\n- Agregat to grupa obiektów z jednym wejściem. Zamówienie razem z pozycjami to całość: pozycję zmieniasz przez zamówienie, bo ono zna stan i pilnuje sumy.\n\nPytanie pomocnicze: czy obchodzi Cię „który to egzemplarz”? O klienta tak, o banknot nie.' },
    9: { t: '- Zasady sklepu, banku, wypożyczalni.\n- Klasy z `@Entity` w Hibernate też mogą mieć zasady w środku.\n- Testy: zasady sprawdzasz bez bazy, w milisekundach.\n- Metoda `create()` zamiast publicznego konstruktora: każde nowe zamówienie zaczyna z poprawnym stanem.\n- Rozmowa z klientem: metody nazywają się tak, jak mówi firma.' },
    10: { t: '- `setStatus()` pozwala ominąć każdą zasadę.\n- `getItems()` oddające prawdziwą listę to otwarta klapa.\n- `equals()` po wszystkich polach encji: po zmianie nazwiska klient ginie w `HashSet`.\n- Zapytanie SQL w klasie zamówienia: nie przetestujesz jej bez bazy.\n- Najpierw zmiana pola, potem sprawdzenie: po wyjątku zostaje obiekt zmieniony do połowy.\n- Jedna klasa na wszystko, z czterdziestoma polami.' },
    11: { t: 'Wystarczy, że jedno miejsce zapomni o `if`. Taką klasę z samymi getterami i setterami nazywa się modelem anemicznym. Zasady istnieją, ale są rozsypane po całym programie i każda kopia może się różnić:' },
    12: { t: 'Metoda mówi, co się dzieje, i sama sprawdza, czy wolno. Formularz, import i test przechodzą przez te same drzwi. Złe dane dają `IllegalArgumentException`, a dobra prośba w złej chwili `IllegalStateException`:' },
    13: { t: '- Są zasady: klasa z metodami.\n- Sama wartość: rekord z kontrolą w konstruktorze.\n- Kilka znanych stanów: `enum` i metody przejść.\n- Zwykła lista do pokazania: prosty rekord bez zasad.\n- Warunki, które się łączy: `Predicate` z `and` i `or`.\n- Zasada dotyczy wielu obiektów, np. unikalny e-mail: reguła w bazie, bo jeden klient nie zna innych.' },
    14: { t: 'Klasa z dziedziny trzyma dane razem z zasadami. Zamiast `setStatus` daj `pay()` i `ship()`. Listy oddawaj jako kopie. Encję poznajesz po numerze, a wartość po zawartości. O bazie ta klasa nie wie, więc sprawdzisz ją zwykłym testem. Reguły w tabeli zostaw jako ostatnią zaporę, bo do bazy piszą też inni.' },
  },
  o: {
    20: { C: 'Tak, ale dopiero po nowym logowaniu' },
    30: { D: 'Zmienia się dopiero po opłaceniu' },
    37: { B: 'Napisów nie da się porównać przez equals()' },
    42: { C: 'W kontrolerze, który przyjmuje żądanie' },
    43: { D: 'Gdy zasady sprawdza już formularz' },
    52: { A: 'Baza, przy zapisie sumy', D: 'Kontroler, przed odpowiedzią' },
    70: { D: 'Zwracaj boolean zamiast wyjątku' },
    73: { B: 'Jedną klasę i Map na dane księgowości' },
    91: { D: 'Zamówienie zostaje anulowane' },
    92: { C: 'Baza, usuwając wiersz zamówienia' },
  },
  w: {
    1: 'W sklepie to zamówienie i koszyk, w przychodni wizyta. Tabela może wyglądać zupełnie inaczej, np. trzy kolumny adresu to w Javie jeden rekord. Klasy mówią, co dane znaczą, a nie jak są zapisane.',
    2: 'Przy worku każde miejsce musi pamiętać o sprawdzeniu, a wystarczy jedno, które zapomni. Obiekt z zasadami też ma pola, tylko nie pozwala wpisać do nich czegokolwiek.',
    3: 'Formularz, import i test przechodzą przez te same drzwi. Zmiana zasady to zmiana w jednym miejscu. Wyjątek można rzucić gdziekolwiek, ale tylko tutaj nikt go nie ominie.',
    4: 'To dwa osobne obiekty, a == porównuje, czy to ten sam. O zawartość pyta equals(). Rekord niczego tu nie zmienia, więc wartości porównuj zawsze przez equals().',
    5: 'Rekord sam dostaje equals() po wszystkich polach, a oba punkty mają 1 i 2. Dla wartości to dokładnie to, czego chcesz. W zwykłej klasie trzeba by tę metodę napisać.',
    6: 'Zwykła klasa bez własnego equals() porównuje jak ==. Numer się zgadza, ale Java nie wie, że to on decyduje. Dla encji napisz equals() i hashCode() po numerze.',
    7: 'Metoda oddała prawdziwą listę, więc każdy może ją zmienić z pominięciem zasad. private i final chronią tylko samo pole, a nie jego zawartość. Oddawaj List.copyOf().',
    8: 'List.copyOf() daje listę tylko do odczytu. Próba dodania kończy się od razu i w miejscu, gdzie popełniono błąd, a koszyk zostaje cały. Wypisanie już się nie wykona.',
    9: 'Kopia pamięta stan z chwili utworzenia, a „b” doszło później i tylko do oryginału. Dlatego kopia nadaje się na zewnątrz: nikt nie zobaczy przez nią listy w połowie zmian.',
    10: 'unmodifiableList to widok na tę samą listę, a nie kopia. Przez widok nie dodasz, ale zmiany właściciela widać. Gdy ma zostać stan z danej chwili, użyj List.copyOf().',
    11: 'plus() oddało nową kwotę, ale nikt jej nie zapisał. Trzeba napisać a = a.plus(b). Tak samo działa String: toUpperCase() też nie zmienia oryginału.',
    12: 'BigDecimal w equals() patrzy też na liczbę miejsc, więc 5 i 5.00 to dla niego co innego. Dlatego Money ustawia setScale(2) w konstruktorze i dwie takie kwoty są już równe.',
    13: 'Konstruktor rekordu sprawdza dane przed utworzeniem, więc zły produkt nigdy nie zaistnieje. Kompilator widzi tylko int i się na to godzi. Błąd wychodzi przy uruchomieniu.',
    14: 'W skróconym konstruktorze możesz poprawić parametr, a dopiero potem trafia on do pola. Spacje znikają raz, w jednym miejscu, i nikt nie musi o nich pamiętać przy porównywaniu.',
    15: 'Kod hash policzono dla „Nowak”, a potem nazwisko się zmieniło. HashSet szuka teraz w innym miejscu, choć obiekt nadal tam leży. Encję porównuj po numerze, bo on się nie zmienia.',
    16: 'Zamówienie jest nowe, a ship() wymaga opłaconego. Metoda sama broni kolejności i stan zostaje NOWE. Zwykły setter przepuściłby to bez słowa.',
    17: 'Brakuje sprawdzenia kwoty. Wypłata minus 30 przeszła przez warunek i dodała pieniądze: 100 - 50 + 30 = 80. Sprawdzaj też, czy kwota jest większa od zera.',
    18: 'Wizyty 10–11 i 11–12 tylko się stykają, bo 11 nie jest mniejsze od 11, więc po zaprzeczeniu jest true. 10–12 i 11–13 mają wspólną godzinę, więc drugi wynik też jest true.',
    19: 'Nie pytasz „które 100 zł”, liczy się tylko ile i w jakiej walucie. O klienta pytasz: który Jan Nowak, więc klient ma numer. Zapis w bazie niczego tu nie rozstrzyga.',
    20: 'Encja trwa mimo zmian, tak jak Ty po zmianie adresu. Gdyby porównywać pola, stare zamówienia straciłyby właścicielkę. Dlatego porównujesz po numerze.',
    21: 'Zmiana to wstawienie nowego obiektu, a drugi właściciel dalej trzyma stary. Przy wspólnym zmiennym adresie przeprowadzka jednej osoby przeniosłaby obie i nikt nie wiedziałby dlaczego.',
    22: 'Setter przyjmie każdy stan i nie zapyta o płatność. pay() i ship() mówią, co się dzieje, i sprawdzają, czy wolno. W teście setter działa, i to jest pułapka.',
    23: 'Mówi językiem firmy: zamówienie się anuluje i trzeba podać powód. Z setFlag2 nikt nic nie wyczyta, a process() może znaczyć wszystko.',
    24: 'Prosty test „pustego nie opłacisz” wymagałby serwera, tabel i danych. Do tego zmiana bazy ruszałaby zasady płatności. Zapis zostaw osobnej klasie.',
    25: 'Szybkie testy uruchamia się bez zastanowienia, więc błąd wychodzi po minucie, a nie po tygodniu. Kilka testów z bazą i tak zostaw, żeby sprawdzić zapis i mapowanie.',
    26: 'Java daje jasny komunikat, a baza jest ostatnią zaporą. Ręczny UPDATE, skrypt albo drugi program omijają Twoje klasy. Podwójna kontrola kosztuje mało, a zły wiersz dużo.',
    27: 'Zamówienie i jego pozycje to całość. Pozycję zmieniasz przez zamówienie, bo ono pilnuje sumy i stanu. Z funkcjami agregującymi w SQL, np. SUM, łączy je tylko nazwa.',
    28: 'Pozycja nie wie, że zamówienie jest opłacone ani jaki jest limit. Daj order.changeQuantity(…), a pozycję zrób niezmienną. Wtedy nie ma drogi z pominięciem zasad.',
    29: 'Numer trzyma agregaty osobno i nie wczytuje pół bazy przy jednym zamówieniu. Potrzebne dane, np. adres dostawy, skopiuj. Pełny klient ciągnąłby też swoje zamówienia.',
    30: 'Klient umówił się na cenę z dnia zakupu. Pozycja musi ją skopiować, a nie czytać z produktu. Inaczej po podwyżce zmieniłyby się stare rachunki i nic by się nie zgadzało.',
    31: 'Produkt może zmienić nazwę albo zniknąć, a dokument z przeszłości ma zostać taki sam. JOIN zadziała, ale pokaże dzisiejszą nazwę. To kopia zrobiona celowo, a nie zbędne powtórzenie.',
    32: 'Dwie kopie tej samej informacji kiedyś się rozjadą, bo ktoś zmieni pozycję i zapomni o sumie. Zapisuj ją dopiero, gdy pomiar pokaże potrzebę, i zmieniaj w jednej metodzie.',
    33: 'Test napisany dziś przejdzie, a za tydzień padnie, choć nikt nie ruszał kodu. Podaj datę jako parametr albo użyj Clock. Sprawdzisz wtedy dowolny dzień, także 29 lutego.',
    34: 'Lista przyjmie null bez protestu, a NullPointerException poleci w innej metodzie i o innej porze. Objects.requireNonNull(product) w add() pokaże winnego od razu.',
    35: 'Argument pasuje do ilości -3, która zawsze jest zła. State mówi: teraz nie wolno, choć kiedy indziej by było można. Wywołujący wie dzięki temu, czy poprawić dane, czy odświeżyć ekran.',
    36: 'Java nie cofa zmian w polach, to potrafi tylko baza. Po wyjątku obiekt ma nowy stan, ale nie ma reszty. Najpierw sprawdź wszystko, dopiero potem zmieniaj.',
    37: 'Napis przyjmie każdy tekst, więc warunek equals("opłacone") po cichu przestanie pasować. Enum ma skończoną listę wartości, a literówkę wykryje kompilator.',
    38: 'Trzy boolean to osiem kombinacji, a sensowne są cztery. Każdy warunek musiałby o tym pamiętać. Jeden enum ma tylko te stany, które naprawdę istnieją.',
    39: 'Nie da się wtedy wysłać bez numeru ani mieć numeru bez wysłania. Metoda łączy obie rzeczy. Komentarz przy pustym polu nikogo do niczego nie zmusza.',
    40: 'Mając Email, wiesz, że jest poprawny, i nie sprawdzasz go w dziesięciu klasach. Nie pomylisz go też z imieniem podanym w złej kolejności. W bazie zapiszesz zwykły tekst z jego pola.',
    41: 'Wszystkie trzy to int, więc kompilator nie zaprotestuje i pieniądze trafią gdzie indziej. Typy AccountId i Money sprawiają, że zamiana się nie skompiluje.',
    42: 'Operacja nie należy do jednego konta, a żadne nie powinno grzebać w polach drugiego. Usługa ustala kolejność, a każde konto dalej pilnuje swoich zasad.',
    43: 'Wiersz listy na stronie niczego nie pilnuje, bo nikt go nie zmienia. Temu służy DTO z następnej lekcji. Formularz można ominąć, więc nie zwalnia on modelu z zasad.',
    44: 'Nie ma tu zasad do pilnowania ani stanów do zmiany. Dokładanie warstw bez potrzeby też utrudnia pracę. ResultSet za to nie przeżyje zamknięcia połączenia.',
    45: 'Nikt nie utworzy zamówienia od razu wysłanego ani bez klienta. Nazwa metody mówi też, co się dzieje, a konstruktor zawsze nazywa się tak samo.',
    46: 'Wołanie pay() mogłoby jeszcze raz wysłać mail albo zapisać dzisiejszą datę. Odtworzenie to nie to samo co działanie: tamto już się kiedyś wydarzyło. restore() tylko ustawia pola.',
    47: 'Historia była poprawna według dawnych zasad. Wyjątek przy odczycie zablokowałby klientowi listę zamówień, a obcięcie zmieniłoby rachunek. Sprawdzaj nowe działania, a nie przeszłość.',
    48: 'Mail, magazyn i statystyka słuchają osobno, a nowy odbiorca nie zmienia klasy zamówienia. Zamówienie mówi tylko, co się stało. Wysłaniem zajmuje się ktoś, kto zna pocztę.',
    49: 'Faktu nie da się odrzucić, można na niego tylko zareagować. Polecenie ShipOrder może się nie udać. Czas w nazwie od razu mówi, z czym masz do czynienia.',
    50: 'Inaczej klient dostanie wiadomość o wysyłce, której nie ma w bazie, bo zapis się cofnął. Maila nie da się odwołać. Po commit() wiadomo, że zmiana jest trwała.',
    51: 'Nowy rodzaj rabatu to nowa klasa albo lambda, bez ruszania zamówienia. Łańcuch if rośnie przy każdej promocji, a trzy boolean pozwalają włączyć dwa rabaty naraz.',
    52: 'To zasada zamówienia, więc powinna działać dla każdego rabatu, także tego dopisanego za rok. CHECK w bazie tylko odrzuciłby zapis, a klient zobaczyłby błąd zamiast darmowych zakupów.',
    53: 'Warunek „duże i od VIP” czyta się jak zdanie: isLarge().and(isVip()). Sam warunek jest zapisany raz i ma nazwę. Zapytań SQL to nie przyspiesza, bo działa w Javie.',
    54: 'Wczytanie miliona zamówień, żeby zostawić dziesięć, zajmie pamięć i sieć. WHERE może użyć indeksu i odda same pasujące. Predicate zostaw dla obiektów, które już masz.',
    55: 'Zmiana czcionki na paragonie nie powinna dotykać klasy, która liczy pieniądze. Do tego dojdą HTML, PDF i mail. Osobna klasa odczyta potrzebne dane przez metody zamówienia.',
    56: 'Każda grupa zmienia się z innego powodu i ma własne zasady. Address, Payment i Complaint będą prostsze osobno. Komentarze niczego nie rozdzielą, a Map zgubi typy.',
    57: 'Adres może być trzema kolumnami w orders, a w Javie osobnym rekordem, i kwota podobnie. Liczba tabel wynika z zapisu, liczba klas ze znaczenia.',
    58: 'Zmiana tylko jednej strony daje zawodnika, który gra w drużynie, a drużyna go nie zna. Niech tylko Team.join() zmienia obie. Często wystarczy związek w jedną stronę.',
    59: 'Drużyna pyta graczy, gracz drużynę i tak w kółko, aż skończy się stos. Jedna strona powinna wypisać tylko nazwę drugiej. Ten sam problem ma zamiana na JSON.',
    60: 'To wygodne i zwykle wystarcza, a metody z zasadami mogą zostać w środku. Osobne klasy robi się, gdy tabela i pojęcia bardzo się różnią. Rekordy akurat encjami być nie mogą.',
    61: 'Hibernate go znajdzie, a Twój kod z innych pakietów nie użyje go przypadkiem. Zasad nie trzeba usuwać: create() dalej sprawdza dane przy każdym nowym zamówieniu.',
    62: '10/3 to 3,333… bez końca, a BigDecimal nie chce sam decydować, gdzie uciąć. Podaj liczbę miejsc i sposób zaokrąglenia: divide(x, 2, RoundingMode.HALF_UP).',
    63: 'Resztę trzeba komuś dodać: 33.34, 33.33, 33.33. Suma musi wrócić do 100. Przy tysiącu rachunków takie zgubione grosze zauważy księgowość.',
    64: '5 zł + 5 € to nie 10. Przeliczanie potrzebuje kursu i daty, więc należy do osobnej klasy. Wyjątek od razu pokaże miejsce, w którym ktoś pomieszał waluty.',
    65: 'Sama liczba 100 nic nie mówi, gdy sklep wejdzie do drugiego kraju, a starych danych nikt już wtedy nie rozróżni. Dwie kolumny kosztują niewiele. double zgubiłby do tego grosze.',
    66: 'final broni tylko przed podmianą listy na inną. Dodać do niej element może każdy, kto ją trzyma, także ten, kto przekazał ją do konstruktora. Kopia przecina ten związek.',
    67: 'Obie kopie są poprawne z osobna i żadna nie wie o drugiej. Pola prywatne chronią przed kodem, a nie przed drugim serwerem. Zderzenie wykryje UPDATE … WHERE wersja = ?.',
    68: 'Klasa widzi tylko siebie, a o wszystkich klientach wie baza. SELECT przed zapisem też nie wystarczy, bo dwie osoby mogą sprawdzić naraz. Pewność daje dopiero UNIQUE.',
    69: 'Usługa: wczytaj, order.pay(), zapisz. Zasady siedzą przy danych, których dotyczą, więc druga usługa ich nie pominie. Teraz każda musiałaby powtórzyć pięć warunków.',
    70: 'Zamiast pytać obiekt o stan i decydować za niego, każ mu coś zrobić. Decyzja zostaje w środku i jest jedna. Metody, które coś zwracają, nadal są w porządku.',
    71: 'Warunek jest zapisany raz, więc przycisk i płatność nigdy się nie rozjadą. Kopia w JavaScript zestarzeje się przy pierwszej zmianie zasady. Serwer i tak sprawdzi ją ponownie w pay().',
    72: 'Każda rozmowa wymaga tłumaczenia, a przy tłumaczeniu rodzą się pomyłki. Wspólny język skraca drogę od prośby do kodu. Zmianę nazwy IDE zrobi w minutę.',
    73: 'Sprzedaż pyta o rabaty, księgowość o NIP i terminy. Łączy je numer klienta. Jedna wspólna klasa rośnie i nikt nie wie, które pola są ważne i kiedy bywają puste.',
    74: 'Formularz podpowiada od razu, zanim klient wyśle dane. Żądanie można jednak wysłać z jego pominięciem, więc ostatnie słowo ma serwer. Baza dokłada jeszcze własne reguły.',
    75: 'Lepiej, gdy zły stan nie może powstać: sprawdza konstruktor i każda metoda zmieniająca. Reguła „pamiętaj, żeby wywołać” zawiedzie przy pierwszym pośpiechu.',
    76: 'Lista błędów jest dla człowieka, a konstruktor jest zaporą dla programu. Jedno nie zastępuje drugiego. Gdyby usunąć sprawdzanie z konstruktora, import wpuściłby złe dane.',
    77: 'Umowne -1 kiedyś trafi do zapytania albo do adresu strony. NewOrder po prostu nie ma numeru, więc nikt o niego nie zapyta. UUID znasz jeszcze przed zapisem.',
    78: 'Oba mają 0, więc HashSet uzna drugi za powtórkę i go nie doda. Nie poleci żaden wyjątek. Zapisz w equals(), że obiekty bez numeru nie są równe, albo używaj UUID.',
    79: 'Klasy obiektu nie zmienisz w trakcie, a klient może zostać VIP jutro. Pole z rodzajem rabatu da się podmienić. Dziedziczenie pasuje do cech, które nigdy się nie zmieniają.',
    80: 'Karta ma końcówkę numeru, a przelew tytuł, więc każdy rekord ma tylko swoje pola. switch po typie dopilnuje, by obsłużyć każdy rodzaj. Wielka klasa z null zmuszałaby do zgadywania.',
    81: 'Kompilator pokaże wszystkie miejsca do poprawy, zanim program ruszy. Gałąź default by to ukryła: nowy rodzaj płatności po cichu trafiłby do „pozostałych”.',
    82: 'Tabela często ma numer wiersza, ale firma nie pyta o „pozycję nr 8123”. Zmianę zrobisz podmianą całej pozycji. Encją staje się dopiero wtedy, gdy ma własne życie, np. osobną reklamację.',
    83: 'Agregat to całość, więc zapisuje się cały albo wcale. Pół zamówienia łamie zasady, np. suma nie zgadza się z pozycjami. Auto-commit zapisałby każde polecenie osobno.',
    84: 'Zmiana telefonu klienta wczytałaby 50 000 wierszy. Zamówienie zna numer klienta i to wystarczy, żeby pobrać je osobno. Tablica zajęłaby dokładnie tyle samo pamięci.',
    85: 'Reszta programu prosi o zamówienie i nie wie, skąd się wzięło. Dzięki temu bazę da się zmienić, a zasady przetestować bez niej. To temat rozdziału o DAO.',
    86: 'Sklep podniesie próg do 1200, a w siódmym miejscu zostanie stary. Jedna metoda hasDiscount() i jedna stała załatwiają sprawę. Kompilator powtórzonych liczb nie zgłasza.',
    87: 'Pomyłka > zamiast >= wychodzi tylko dokładnie na 200. Sąsiednie wartości pokazują, że granica jest tam, gdzie trzeba. 100 i 300 przejdą nawet przy złym warunku.',
    88: 'Dodaj przykłady: klient i kwota. Oba mogą leżeć w bazie, więc to nie jest różnica. Wartość jest zwykle niezmienna i dobrze pasuje do rekordu.',
    89: 'Powiedz też, kiedy to wystarcza: w prostym programie, który tylko zapisuje i pokazuje dane. Liczba klas nie ma tu znaczenia, liczy się to, gdzie mieszkają zasady.',
    90: 'Po usunięciu settera kompilator pokaże, kto go używał. Każde takie miejsce to pytanie: co naprawdę się tu działo? Pisanie wszystkiego od nowa gubi zasady, o których nikt już nie pamięta.',
    91: 'Stan OPLACONE zatrzyma drugie wywołanie. Przy dwóch serwerach każde kliknięcie może trafić na inną kopię, więc potrzebna jest też kontrola w bazie, np. unikalny numer operacji.',
    92: 'Zamówienie wie, że je anulowano, a magazyn wie, co zrobić z towarem. Gdyby zamówienie zmieniało obcą tabelę, każda zmiana magazynu ruszałaby jego klasę.',
    93: 'Zmiana kształtu odpowiedzi dla aplikacji mobilnej nie może ruszać zasad płatności. Listy, mapy i wyjątki to zwykła Java i nie wiążą modelu z żadnym zewnętrznym światem.',
    94: 'Bazę wymienisz bez dotykania zasad, a nową stronę dopiszesz obok starej. Zasady żyją najdłużej, więc niech od niczego nie zależą.',
    95: 'order.pay(limit) da się sprawdzić zwykłym testem, bez drugiego systemu. Zamówienie zna zasadę, a usługa wie, skąd wziąć liczbę. HTTP w środku zatrzymałby testy przy każdej awarii sieci.',
    96: 'Doprowadź obiekt do stanu metodami: create(), pay(). Test sprawdzi przy okazji prawdziwą drogę. Pole „tylko do testu” wygląda dla innych jak zaproszenie.',
    97: 'from, to i strefa to pewnie Period, a ulica, kod i miasto to Address. Nazwana grupa dostaje własne zasady, np. koniec po początku, zapisane w jednym miejscu.',
    98: 'Każdy pilnuje tego, co widzi. Wizyta zna swój początek i koniec, ale nie zna innych wizyt. Kalendarz zna wszystkie, więc to on wykryje nakładanie.',
    99: 'Oba serwery widziały wolne miejsce, bo żaden jeszcze nie zapisał. Sama pamięć programu tego nie rozwiąże. Ostateczną ochronę da ograniczenie w bazie albo blokada.',
    100: 'Baza, strona i JSON korzystają z modelu, zamiast być w środku. Settery i zasady w kontrolerze prowadzą z powrotem do worka na dane, którego każdy musi pilnować osobno.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: cztery drogi do zepsutego obiektu', t: 'Obiekt może się zepsuć, choć każda metoda z osobna wygląda niewinnie. Uruchom cztery krótkie próby.\n\n1. **Oddana prawdziwa lista.** Ktoś z zewnątrz dodaje pozycję z ilością −3 i suma spada poniżej zera. Metoda `add()` nic o tym nie wie.\n2. **Kopia listy.** Ta sama próba kończy się wyjątkiem `UnsupportedOperationException`, a koszyk jest cały.\n3. **Najpierw zmiana, potem sprawdzenie.** Wypłata rzuca wyjątek, ale saldo jest już ujemne. Kto złapie wyjątek, pracuje dalej na zepsutym koncie.\n4. **Porównywanie encji po wszystkich polach.** Klientka wychodzi za mąż i `HashSet` przestaje ją widzieć. Zbiór szuka w miejscu wyliczonym z nowego nazwiska, a ona leży w miejscu ze starego.\n\nWspólny wniosek: dobra klasa sprawdza na początku metody, zmienia dopiero na końcu i nie oddaje swoich wnętrzności.', k: String.raw`record Item(String name, int price, int quantity) { int value() { return price * quantity; } }

static class Cart {
    private final List<Item> items = new ArrayList<>();
    void add(Item item) {
        if (item.quantity() <= 0) throw new IllegalArgumentException("Ilość: " + item.quantity());
        items.add(item);
    }
    int total() { return items.stream().mapToInt(Item::value).sum(); }
    List<Item> prawdziwa() { return items; }
    List<Item> kopia() { return List.copyOf(items); }
}

static class Account {
    int balance = 50;
    void zle(int amount) {
        balance -= amount;
        if (balance < 0) throw new IllegalStateException("Za mało środków");
    }
    void dobrze(int amount) {
        if (amount > balance) throw new IllegalStateException("Za mało środków");
        balance -= amount;
    }
}

static class Customer {
    final int id;
    String name;
    Customer(int id, String name) { this.id = id; this.name = name; }
    @Override public boolean equals(Object o) { return o instanceof Customer c && id == c.id && name.equals(c.name); }
    @Override public int hashCode() { return Objects.hash(id, name); }      // nazwisko się zmienia
}

Cart cart = new Cart();
cart.add(new Item("kubek", 20, 2));
cart.prawdziwa().add(new Item("talerz", 30, -3));
System.out.println("suma po obejściu: " + cart.total());

Cart drugi = new Cart();
drugi.add(new Item("kubek", 20, 2));
try {
    drugi.kopia().add(new Item("talerz", 30, -3));
} catch (UnsupportedOperationException e) {
    System.out.println("kopia odmawia, suma: " + drugi.total());
}

Account a = new Account(), b = new Account();
try { a.zle(80); } catch (IllegalStateException e) { System.out.println("źle: saldo " + a.balance); }
try { b.dobrze(80); } catch (IllegalStateException e) { System.out.println("dobrze: saldo " + b.balance); }

Set<Customer> klienci = new HashSet<>();
Customer anna = new Customer(7, "Nowak");
klienci.add(anna);
anna.name = "Kowalska";
System.out.println("zbiór widzi Annę: " + klienci.contains(anna) + ", a ma elementów: " + klienci.size());
// suma po obejściu: -50
// kopia odmawia, suma: 40
// źle: saldo -30
// dobrze: saldo 50
// zbiór widzi Annę: false, a ma elementów: 1`,
    grafika: { plik: 'encja-wartosc', svg: ['tabele', { title: 'Encja czy wartość', alt: 'Porównanie encji i wartości. Encja ma numer, jest porównywana po numerze i można ją zmieniać metodami. Wartość nie ma numeru, jest porównywana po wszystkich polach i przy zmianie powstaje nowa.', note: 'Pytanie pomocnicze: czy obchodzi mnie, który to egzemplarz?', tables: [{ name: 'Dwa rodzaje obiektów', cols: ['pytanie', 'encja', 'wartość'], rows: [['przykład', 'klient, zamówienie', 'kwota, adres, e-mail'], ['czy ma numer', 'tak', 'nie'], ['kiedy równe', 'ten sam numer', 'te same pola'], ['jak zmienić', 'metodą, np. pay()', 'utworzyć nową'], ['w Javie', 'klasa', 'record']], cell: { '1,1': 'ok', '1,2': 'no', '2,1': 'net', '2,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zamówienie pilnuje samo siebie', t: 'Całe zamówienie ze stanami, kwotą i zasadami. Nie ma tu bazy, a mimo to da się sprawdzić wszystko.\n\n1. **`Money`** pilnuje, żeby nikt nie dodał złotówek do euro.\n2. **`Order.create()`** to jedyny sposób na nowe zamówienie. Zawsze zaczyna jako `NOWE` i puste.\n3. **`Order.restore()`** odtwarza zamówienie z bazy. Ustawia zapisany stan bez płacenia od nowa. Dzięki dwóm nazwom nikt nie pomyli nowego z wczytanym.\n4. **`change()`** sprawdza przejście w jednym miejscu. Metody `pay()` i `ship()` mówią tylko, skąd i dokąd idą.\n5. **Warunki jako `Predicate`**: „opłacone” i „duże” mają nazwy i można je łączyć. Ten pomysł nazywa się Specification. Opłaca się, gdy te same warunki wracają w wielu miejscach.\n\nFunkcja `proba` zastępuje tu test: wykonuje krok i wypisuje odmowę. W projekcie byłby to zwykły test JUnit z `assertThrows`, też bez bazy.', k: String.raw`enum Status { NOWE, OPLACONE, WYSLANE }

record Money(BigDecimal amount, String currency) {
    Money { amount = amount.setScale(2, RoundingMode.HALF_UP); }
    static Money zl(String amount) { return new Money(new BigDecimal(amount), "PLN"); }
    Money plus(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("Różne waluty");
        return new Money(amount.add(other.amount), currency);
    }
    Money times(int n) { return new Money(amount.multiply(BigDecimal.valueOf(n)), currency); }
}

record Item(String name, Money price, int quantity) {
    Item {
        if (quantity <= 0) throw new IllegalArgumentException("Ilość musi być dodatnia: " + quantity);
    }
}

static final class Order {
    private final long id;
    private final List<Item> items;
    private Status status;

    private Order(long id, List<Item> items, Status status) {
        this.id = id;
        this.items = new ArrayList<>(items);
        this.status = status;
    }
    static Order create(long id) { return new Order(id, List.of(), Status.NOWE); }
    static Order restore(long id, List<Item> items, Status status) { return new Order(id, items, status); }

    void add(Item item) {
        if (status != Status.NOWE) throw new IllegalStateException("Nie można dodać, stan: " + status);
        items.add(item);
    }
    void pay() {
        if (items.isEmpty()) throw new IllegalStateException("Puste zamówienie");
        change(Status.NOWE, Status.OPLACONE);
    }
    void ship() { change(Status.OPLACONE, Status.WYSLANE); }

    private void change(Status from, Status to) {
        if (status != from) throw new IllegalStateException("Nie ma drogi " + status + " -> " + to);
        status = to;
    }
    Money total() {
        return items.stream().map(i -> i.price().times(i.quantity())).reduce(Money.zl("0"), Money::plus);
    }
    Status status() { return status; }

    @Override public boolean equals(Object o) { return o instanceof Order other && id == other.id; }
    @Override public int hashCode() { return Long.hashCode(id); }
    @Override public String toString() { return "nr " + id + " " + status + " " + total().amount(); }
}

static void proba(String co, Runnable krok) {
    try {
        krok.run();
        System.out.println(co + ": tak");
    } catch (IllegalStateException | IllegalArgumentException e) {
        System.out.println(co + ": nie, " + e.getMessage());
    }
}

Order order = Order.create(1);
proba("zapłać puste", order::pay);
proba("minus trzy kubki", () -> order.add(new Item("kubek", Money.zl("19.90"), -3)));
proba("dwa kubki", () -> order.add(new Item("kubek", Money.zl("19.90"), 2)));
proba("wyślij przed zapłatą", order::ship);
proba("zapłać", order::pay);
proba("zapłać drugi raz", order::pay);
proba("dołóż talerz", () -> order.add(new Item("talerz", Money.zl("30"), 1)));
System.out.println(order);

Order zBazy = Order.restore(2, List.of(new Item("lampa", Money.zl("250"), 1)), Status.OPLACONE);
Predicate<Order> oplacone = o -> o.status() == Status.OPLACONE;
Predicate<Order> duze = o -> o.total().amount().compareTo(new BigDecimal("200")) > 0;
System.out.println("opłacone i duże: " + Stream.of(order, zBazy).filter(oplacone.and(duze)).toList());
System.out.println("ta sama encja: " + order.equals(Order.create(1)) + ", ta sama kwota: " + Money.zl("5").equals(Money.zl("5.00")));
// zapłać puste: nie, Puste zamówienie
// minus trzy kubki: nie, Ilość musi być dodatnia: -3
// dwa kubki: tak
// wyślij przed zapłatą: nie, Nie ma drogi NOWE -> WYSLANE
// zapłać: tak
// zapłać drugi raz: nie, Nie ma drogi OPLACONE -> OPLACONE
// dołóż talerz: nie, Nie można dodać, stan: OPLACONE
// nr 1 OPLACONE 39.80
// opłacone i duże: [nr 2 OPLACONE 250.00]
// ta sama encja: true, ta sama kwota: true` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **W bazie są zamówienia z ujemną ilością.** Zasadę sprawdza tylko formularz, a import ją omija.\n- **Zmieniło się coś, czego nikt nie zmieniał.** Klasa oddała na zewnątrz prawdziwą listę.\n- **`contains()` mówi „nie ma”, a obiekt jest w zbiorze.** `hashCode()` liczony z pola, które się zmieniło.\n- **Po złapanym wyjątku dane są dziwne.** Metoda najpierw zmienia, a dopiero potem sprawdza.\n- **Kwoty 5 i 5.00 nie są równe.** `BigDecimal` bez ustalonej liczby miejsc po przecinku.\n- **Test zasady potrzebuje bazy.** W klasie z dziedziny siedzi SQL albo połączenie.\n- **Wczytanie opłaconego zamówienia rzuca wyjątek.** Odczyt z bazy używa `pay()`, a powinien odtworzyć stan osobną metodą.' },
];
