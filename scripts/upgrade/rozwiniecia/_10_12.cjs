// 10/12 Ustawienia bazy w pliku .properties: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Adres i hasło bazy są już w jednej klasie, ale nadal w kodzie. Teraz przeniesiesz je do pliku z ustawieniami. Ten sam program połączy się z inną bazą bez ponownego budowania.\n\nPo tej lekcji będziesz umieć:\n\n- wczytać plik `.properties` i nie zgubić polskich liter,\n- zauważyć pułapki formatu: spacje, ukośniki, powtórzone klucze,\n- sprawdzić wszystkie ustawienia na starcie,\n- trzymać hasło z dala od repozytorium i logów.' },
    2: { t: 'Kod jest ten sam u Ciebie i na serwerze. Ustawienia są różne: inny adres, login, hasło. Dlatego trzymaj je poza kodem.\n\nW Javie prosty plik to `.properties`: w każdej linii `klucz=wartość`. Czyta go klasa `Properties`. Wszystkie wartości są tekstami, więc liczbę i tak lub nie musisz zamienić sam. Linia zaczynająca się od `#` to komentarz.' },
    3: { t: 'Samochód jest ten sam, a adres wpisujesz przed każdą podróżą. Nikt nie przerabia silnika, żeby pojechać do innego miasta. Program to samochód, a plik z ustawieniami to wpisany adres.\n\nLiterówka w adresie też działa podobnie: nawigacja zaprowadzi Cię gdzie indziej i nie powie, że to pomyłka. Dlatego adres sprawdza się przed ruszeniem.' },
    4: { t: 'Są dwa miejsca i różnią się w praktyce. Plik w środku programu trafia do jar podczas budowania i jest wszędzie taki sam. Plik obok programu zmienisz na serwerze bez budowania, więc tam pasują wartości, które się różnią. Plik z wnętrza czytasz przez `getResourceAsStream`, a ten obok po zwykłej ścieżce:' },
    5: { t: 'Gdy pliku nie ma w programie, dostaniesz `null`, a nie wyjątek. Sprawdź to od razu. Podaj też kodowanie: samo `load(input)` zakłada ISO-8859-1 i z „Łódź” robi krzaki:' },
    6: { t: 'Plik czyta tylko start programu. Dalej idzie gotowa fabryka, więc DAO nie wie, że jakiś plik istnieje. Metoda `require` rzuca wyjątek z nazwą klucza, gdy wartości nie ma albo jest pusta:' },
    7: { t: 'Wartość może przyjść z kilku miejsc. Ustal kolejność i trzymaj się jej. Zwykle to, co podano najbliżej uruchomienia, wygrywa z tym, co zapisano wcześniej. W logu startu napisz, skąd wzięła się wartość, bo po tygodniu nikt nie pamięta, kto ustawił zmienną na serwerze:' },
    8: { t: 'Lepiej, żeby program nie ruszył, niż żeby padł w nocy przy pierwszym zamówieniu. Na starcie sprawdź, czy są wszystkie klucze, czy liczby są liczbami i czy mieszczą się w rozsądnych granicach. Pokaż od razu całą listę braków.\n\nW logu wypisz, z jakich ustawień korzystasz, ale bez haseł. Na koniec zrób próbne połączenie: dopiero ono potwierdza adres, login i hasło razem.' },
    9: { t: '- Spring Boot: `application.properties` lub `application.yml`.\n- Osobne pliki: `application-dev`, `application-prod`.\n- Serwery: hasła w zmiennych środowiskowych albo w magazynie sekretów.\n- W repozytorium leży wzór `db.properties.example` bez haseł.\n- Przełączniki funkcji: `feature.newCart=true` włącza nowość bez wdrażania.' },
    10: { t: '- Plik z prawdziwym hasłem w Gicie. Zostaje w historii nawet po usunięciu.\n- Spacja na końcu linii: zostaje w wartości, więc hasło się nie zgadza.\n- `C:\\temp`: ukośnik i litera `t` zamieniają się w tabulator.\n- Brak klucza daje `null`, a błąd wychodzi dużo później.\n- Plik ma dwie takie same linie: wygrywa ostatnia.\n- `parseBoolean("tak")` daje `false`, bez żadnego ostrzeżenia.\n- Nieznana nazwa środowiska po cichu uruchamia ustawienia domyślne.' },
    11: { t: 'Jedna linia i hasło widzi każdy, kto czyta log. Druga część zawodzi inaczej: wyjątek mówi, że tekst był pusty, ale nie mówi, którego klucza zabrakło. Przy trzydziestu ustawieniach szukanie trwa długo:' },
    12: { t: 'Program zna rekord z typami, a nie teksty z pliku. Literówkę w nazwie pola wykryje kompilator. Hasła nie widać, bo `toString()` jest napisane ręcznie; domyślne pokazałoby każde pole. W teście taki obiekt tworzysz jedną linią, bez żadnego pliku:' },
    13: { t: '- Wartość taka sama wszędzie: zwykła stała w kodzie.\n- Różni się między serwerami: plik lub zmienna środowiskowa.\n- Sekret: poza repozytorium, z ograniczonym dostępem.\n- Zmienia ją człowiek w trakcie pracy, np. próg rabatu: tabela w bazie i ekran.\n- Znana już przy budowaniu, np. numer wersji: plik w środku programu.' },
    14: { t: 'Ustawienia trzymaj poza kodem, a hasła także poza repozytorium. Wczytaj je raz, przy starcie, sprawdź i zamień na obiekt z typami. Brak ustawienia ma zatrzymać program z jasnym opisem, a nieznana wartość nie może po cichu zamienić się w domyślną.' },
  },
  o: {
    1: { B: 'Żeby hasło było zaszyfrowane' },
    17: { D: 'W katalogu głównym, obok pom.xml' },
    18: { B: 'FileReader nie czyta plików z serwera Linux', D: 'Na serwerze nie działa ukośnik w ścieżce' },
    19: { C: 'Tak, bo getResourceAsStream działa tylko w programie' },
    20: { D: 'db.properties z hasłem zapisanym w Base64' },
    21: { A: 'Zniknie z repozytorium przy następnym commit', D: 'Git przestanie pokazywać jego starsze wersje' },
    22: { B: 'Usunąć commit, wtedy hasło jest znów bezpieczne', C: 'Sprawdzić w logach, czy ktoś się zalogował', D: 'Zmienić repozytorium na prywatne' },
    23: { B: 'Przy pierwszym połączeniu z bazą', C: 'W testach, na ustawieniach testowych' },
    24: { D: 'Wartościami domyślnymi i wpisem w logu' },
    26: { C: 'load() zgłosi nieznany klucz' },
    27: { A: 'Żeby zawsze wygrywał plik', B: 'Żeby program wziął wartość wczytaną ostatnio', C: 'Żeby wszystkie trzy były takie same' },
    28: { A: 'Ustawić adres w pliku manifestu jar', B: 'Nie da się, plik jest w programie', D: 'java -jar app.jar --D db.url=…' },
    29: { A: '-D działa tylko z klasą, a nie z plikiem jar', C: 'Nazwa z kropką nie jest dozwolona' },
    30: { B: 'Java przyjmuje tak tylko liczby', C: 'Hasło trafi do pliku db.properties', D: 'Baza odrzuci hasło podane z zewnątrz' },
    31: { A: '777, żeby każdy program mógł go wczytać', B: '644, bo zapis ma tylko właściciel', C: '711, czyli wykonywanie bez czytania' },
    32: { D: 'Nie, bo Base64 skraca hasło' },
    33: { C: 'Ochronę przed administratorem serwera', D: 'Możliwość trzymania obu plików w Gicie' },
    34: { C: 'Rekord sam wczyta plik o swojej nazwie', D: 'Properties nie da się podać do innej klasy' },
    35: { A: 'Rekord wypisuje tylko nazwy pól', C: 'toString() rekordu nie można zmienić' },
    36: { A: 'Plik zostanie zablokowany po pierwszym odczycie', B: 'DAO nie może czytać plików, tylko tabele', D: 'Hasło trafi do każdego zapytania SQL' },
    37: { D: 'Błąd przy następnym getProperty' },
    38: { B: 'Użyć tych wartości, które dało się odczytać', C: 'Wrócić do wartości domyślnych z kodu', D: 'Od razu zamknąć program' },
    39: { B: 'Zamknie stare połączenia i otworzy nowe', C: 'Zgłosi błąd przy najbliższym zapytaniu' },
    40: { A: 'W stałej, bo zmiana to jedna linia', B: 'W pliku na serwerze, z dostępem dla kierowniczki', D: 'W zmiennej środowiskowej' },
    41: { C: 'Tabela w bazie, żeby dało się to zmienić' },
    42: { C: 'db.properties w katalogu programu', D: 'settings.gradle' },
    43: { A: 'prod.properties', B: 'application.prod.yml', C: 'profile-prod.properties' },
    44: { B: 'Spring odszyfruje hasło o nazwie DB_PASSWORD', D: 'Hasło będzie puste do pierwszego logowania' },
    45: { C: 'Podaje nazwę użytkownika do tego hasła', D: 'Sprawdza, czy hasło zaczyna się od „kot”' },
    46: { D: 'Polskie litery zostaną pominięte' },
    47: { B: '10', C: 'ClassCastException' },
    48: { A: 'load() uszkodził plik przy odczycie', D: 'System Windows sam sortuje linie' },
    49: { C: 'Zapisać wielkimi literami, jak stałą', D: 'Dodać przedrostek my.' },
    50: { B: 'Zamiany na long', C: 'Sprawdzenia, czy klucz się nie powtarza', D: 'Zapisania liczby w cudzysłowie' },
    51: { B: 'Zapisać to w logu na poziomie DEBUG', C: 'Zmienić localhost na adres produkcji' },
    52: { A: 'Komentarz ostrzegawczy w pliku ustawień', B: 'Pytanie „czy na pewno?” przed testami', D: 'Nazwa bazy z dopiskiem PROD' },
    53: { C: 'Nic, bo ustawienia są tajne', D: 'Tylko liczbę wczytanych kluczy' },
    54: { B: 'Gwiazdki mogą trafić do bazy jako hasło', C: 'Log skróci długie hasło', D: 'Nic, tak maskuje się hasła' },
    55: { B: 'Adres bazy nigdy nie trafia do logu', C: 'Sterownik sam wycina hasło z adresu' },
    56: { A: 'W stałej prywatnej, bo nikt jej nie odczyta', D: 'W pliku w repozytorium prywatnym' },
    57: { A: 'Zaszyfrowany plik w środku jar', D: 'Program, który zgaduje słabe hasła' },
    58: { B: 'Nic, bo Properties ujednolici zapis', C: 'Zapisać wszystkie wielkimi literami z myślnikiem', D: 'Skrócić do url, user i password' },
    59: { B: 'Podzielić go na dziesięć mniejszych plików', C: 'Przenieść wszystkie do tabeli w bazie' },
    60: { A: 'YAML trzyma tylko teksty', B: 'YAML szyfruje wartości', D: 'YAML nie przyjmuje komentarzy' },
    61: { A: 'Napisać małymi literami: no', C: 'Dodać spację przed NO', D: 'Dopisać komentarz z nazwą kraju' },
    62: { B: 'Z pliku produkcji, bo test ma być prawdziwy', C: 'Ze zmiennych środowiskowych komputera', D: 'Z pola static klasy Config' },
    63: { B: 'Czy plik ma mniej niż 100 linii', C: 'Czy klucze są w kolejności alfabetycznej' },
    64: { A: 'Dwa razy pool.size, po jednym dla programu', D: 'pool.size=30, a programy się podzielą' },
    65: { C: 'getProperty("admins", 0) i getProperty("admins", 1)', D: 'parseList("admins") z klasy Properties' },
    67: { A: 'Wystarczy Enter i dalsza część tekstu', B: 'Objąć całość cudzysłowem', C: 'Powtórzyć klucz w każdej linii' },
    68: { A: 'Czy plik ma polskie znaki', B: 'Czy baza ma nowsze dane', D: 'Czy klucze są posortowane' },
    69: { C: 'Względem katalogu domowego użytkownika', D: 'Względem src/main/resources' },
    70: { C: 'Skopiować go do działającego kontenera i liczyć, że zostanie', D: 'Zbudować osobny obraz dla każdego serwera' },
    71: { A: 'Bo budowanie na produkcji trwa dłużej', B: 'Bo Docker pozwala na jeden obraz', C: 'Bo ustawienia są wtedy takie same' },
    72: { A: 'Sprawdzić datę zmiany pliku na serwerze', D: 'Wypisywać adres przy każdym zapytaniu' },
    73: { C: 'Baza odrzuci połączenia z tego serwera', D: 'Żaden, dopóki plik ma te same klucze' },
    74: { C: 'Dodać je tylko w pliku lokalnym', D: 'Dodać domyślną wartość null' },
    75: { A: 'Szybsze działanie nowej funkcji', B: 'Mniej kodu do utrzymania' },
    76: { A: 'Tak, bez tego getConnection nie zadziała', B: 'Tak, ale tylko raz na każde połączenie', D: 'Nie, bo Java ma sterowniki wszystkich baz' },
    77: { C: 'Tak, bo zapytania różnią się między serwerami' },
    78: { C: '0', D: '10 i ostrzeżenie w logu' },
    79: { A: 'Odczyt pliku w metodzie main', B: 'Użycie liczb zamiast tekstów' },
    80: { A: 'Nic nie zmieniać, bo obiekt jest niezmienny', D: 'Zrobić z AppSettings pole static' },
    81: { A: 'Tak, bo sterownik sprawdzi adres', D: 'Tak, jeśli pole ma limit długości' },
    82: { B: 'Czy nie jest dłuższa niż hasło', C: 'Czy zaczyna się wielką literą', D: 'Czy istnieje już taka tabela' },
    83: { A: 'Zawiera kod SQLSTATE', B: 'Pokazuje wartości wszystkich ustawień', C: 'Nie zdradza, że to problem z ustawieniami' },
    84: { D: 'Tak, bo login wystarczy do połączenia' },
    85: { C: 'Zawsze, bo baza sama pyta o hasło', D: 'Gdy konto ma tylko prawo SELECT' },
    86: { C: 'Używać jednej bazy na dwóch', D: 'Trzymać oba adresy w jednym kluczu, po przecinku' },
    87: { B: 'IOException z metody main', C: 'NullPointerException przy starcie programu' },
    88: { A: 'Adres strony głównej sklepu', D: 'Limit czasu zapytania' },
    89: { A: 'Nic, bo hasło w kopii jest nieaktywne', C: 'Kopię trzeba robić bez bazy', D: 'Hasło w kopii zmieni się razem z serwerem' },
    90: { B: 'Usunąć wiadomość, wtedy hasła są bezpieczne', C: 'Nic, bo czat jest tylko dla zespołu', D: 'Poprosić, by nikt ich nie zapisywał' },
    91: { A: 'W bazie, przy pierwszym starcie', B: 'W zmiennej środowiskowej na serwerze', C: 'W adresie bazy, jako parametr' },
    92: { B: 'Zmienić strefę bazy na strefę serwera' },
    93: { C: 'Przy każdym nowym połączeniu', D: 'Raz na każdą klasę DAO' },
    94: { D: 'Tak, pola rekordu trzeba oznaczyć volatile' },
    95: { B: 'System operacyjny przy starcie programu', C: 'Sterownik bazy' },
    96: { A: 'Występuje w kodzie więcej niż raz', B: 'Jest liczbą, a nie tekstem', D: 'Jest używane w klasie DAO' },
    97: { C: 'Przy wczytaniu pliku, bo load() sprawdzi adres', D: 'Przy kompilacji' },
    98: { C: 'Użyć wartości domyślnych', D: 'Ponawiać bez końca co sekundę' },
    99: { C: 'Sprawdź, wczytaj, połącz, utwórz obiekt' },
  },
  w: {
    1: 'Wystarczy podmienić plik i uruchomić program ponownie, a skompilowany kod jest ten sam u Ciebie i na serwerze. Plik niczego nie szyfruje, więc hasło nadal wymaga ochrony. Sterownik też jest potrzebny.',
    2: 'getProperty nie zgłasza braku, tylko oddaje null. Ten null pójdzie dalej i wybuchnie w zupełnie innym miejscu, np. w parseInt. Dlatego wymagane klucze sprawdzaj własną metodą, która poda nazwę.',
    3: 'Drugi argument to wartość domyślna, używana tylko przy braku klucza. Dobrze pasuje do limitów i liczb wierszy. Do hasła już nie, bo program ruszyłby na serwerze ze zgadywaną wartością.',
    4: 'Puste to nie brak: klucz istnieje i ma tekst o długości 0, więc wartość domyślna nie zadziała. Dlatego sprawdzaj isBlank(), a nie tylko null. Pusty wpis zostaje często po skopiowaniu wzoru.',
    5: 'Spacje wokół znaku = są pomijane, a te na końcu linii zostają. To częsty powód „złego hasła”, którego nie widać w edytorze. Dla zwykłych wartości pomaga strip(), a w logu nawiasy wokół tekstu.',
    6: 'load() czyta linie po kolei i każda następna nadpisuje poprzednią, jak put w mapie. Wygrywa ostatnia i nikt o tym nie powie. W długim pliku łatwo dopisać klucz, który już jest.',
    7: 'Znak # zaczyna komentarz tylko na początku linii. Tu należy do wartości, więc parseInt by zawiódł. Komentarz pisz w osobnej linii, nad ustawieniem.',
    8: 'Ukośnik i t zmieniły się w jeden tabulator: C, :, tabulator, e, m, p. Przy innych literach ukośnik po prostu znika, a C:\\users rzuca wyjątek, bo \\u zapowiada kod znaku. Pisz C:/temp albo dwa ukośniki.',
    9: 'Properties przyjmuje =, : i samą spację. Dlatego „moj klucz=1” da klucz „moj” z wartością „klucz=1”. Najczytelniej trzymać się jednego znaku i nie używać spacji w kluczach.',
    10: 'Liczy się tylko pierwszy znak rozdzielający, a tu jest nim = po db.url. Reszta linii, razem z dwukropkami i drugim =, należy do wartości. Adresu JDBC nie trzeba więc niczym osłaniać.',
    11: 'Brak klucza daje null, a parseInt(null) rzuca „Cannot parse null string”. Nie ma tam nazwy klucza ani pliku. Własna metoda number(settings, klucz, …) powie, czego brakuje.',
    12: 'putAll zastępuje tylko klucze z drugiego zbioru, więc baza się zmieniła, a pool.size zostało z domyślnych. Kolejność wywołań to kolejność ważności: ostatni wygrywa.',
    13: 'parseBoolean daje true tylko dla „true”, bez względu na wielkość liter. „tak”, „1” i „true ” ze spacją po cichu znaczą false. Własna metoda powinna odrzucić wszystko poza true i false.',
    14: 'Properties to mapa, a jej toString() wypisuje wszystkie klucze i wartości, bo nie wie, co jest tajne. Zasłoń hasła albo wypisuj tylko wybrane ustawienia. Raz zapisany log ma wiele kopii.',
    15: 'Klucze porównuje się znak po znaku, więc DB.user to nie db.user. Wyjątku nie ma, jest null. Trzymaj jeden zwyczaj, np. małe litery i kropki, a nazwy kluczy wpisz w kodzie raz.',
    16: 'Metoda oddaje null, a wyjątek pojawi się dopiero w load(): „inStream parameter is null”, bez nazwy pliku. Sprawdź wynik od razu i rzuć błąd z nazwą, której szukałeś.',
    17: 'Maven kopiuje resources do target/classes, a potem do pliku jar. Folder target jest kasowany przy czyszczeniu, więc nie pisz w nim ręcznie. Plik obok pom.xml do programu nie trafi.',
    18: 'Ścieżka wskazuje na katalog projektu, a na serwer trafia tylko jar. Plik siedzi w środku archiwum i dla FileReader nie istnieje. Pliki z wnętrza programu czytaj przez getResourceAsStream.',
    19: 'To zwykłe archiwum zip, więc plik wyjmie każdy, kto ma program. Hasło podaj na serwerze: w pliku poza programem, w zmiennej albo z magazynu sekretów. Wtedy jar jest jeden dla wszystkich.',
    20: 'Nowa osoba skopiuje wzór i od razu wie, jakie klucze są potrzebne. Prawdziwy plik jest w .gitignore. Base64 niczego nie chroni, a brak wzoru kończy się pytaniami o każdy klucz.',
    21: '.gitignore dotyczy tylko plików, których Git jeszcze nie śledzi. Użyj git rm --cached, wtedy plik zostanie na dysku, a zniknie z repozytorium. W historii nadal jest, więc hasło zmień.',
    22: 'Roboty przeszukują nowe commity w kilka chwil, więc uznaj hasło za znane. Zmiana w bazie od razu odbiera mu wartość. Czyszczenie historii i logi są ważne, ale dopiero potem.',
    23: 'Błąd przy wdrożeniu widzi zespół i może wrócić do starej wersji. Błąd w nocy widzi klient. Testy na ustawieniach testowych nie powiedzą, że na serwerze brakuje klucza.',
    24: 'Pierwszy wyjątek ukrywa następne, więc naprawa to trzy wdrożenia: po każdym wychodzi kolejny brak. Zbierz wszystkie w listę i dopiero wtedy zatrzymaj start.',
    25: 'Domyślne hasło ktoś zostawi na produkcji i nikt nie zauważy, a zna je każdy, kto widział kod. Lepiej zatrzymać program. Liczba wierszy na stronie z domyślną wartością nikomu nie zaszkodzi.',
    26: 'Dla Properties pool.szie to po prostu inny klucz, a brak pool.size uzupełnia wartość domyślna. Porównaj klucze z pliku ze zbiorem znanych i wypisz ostrzeżenie. Inaczej administrator uwierzy, że pula ma 50.',
    27: 'Zwykle parametr jest przed zmienną, a zmienna przed plikiem, bo to, co podano przy uruchomieniu, jest najświeższą decyzją. Bez opisu nikt nie zgadnie. W logu startu napisz, skąd jest wartość.',
    28: 'Parametr -D ustawia właściwość systemową, ale program musi sam sprawdzić System.getProperty("db.url") przed plikiem. Spring Boot robi to za Ciebie. Parametr stoi przed -jar.',
    29: 'Kolejność ma znaczenie: wszystko po app.jar to argumenty programu, a nie Javy. W naszej próbie wartość sprzed nazwy była w System.getProperty, a ta zza nazwy tylko w args.',
    30: 'Polecenie ps pokaże całą komendę innym użytkownikom, zostanie też w historii terminala. Dla zwykłych ustawień -D jest wygodne. Hasło podaj w zmiennej albo w pliku z ograniczonym dostępem.',
    31: '600 to czytanie i zapis dla właściciela, a dla innych nic. Przy 644 plik przeczyta każde konto na serwerze. Ustaw to przez chmod 600 db.properties, a właścicielem zrób konto programu.',
    32: 'Base64 to inny zapis tych samych danych, a odkodowanie nie wymaga żadnego klucza. Ochronę daje szyfrowanie z kluczem trzymanym osobno albo magazyn sekretów.',
    33: 'Kto skopiuje katalog, ma oba i odszyfruje hasło tak samo jak program. Klucz musi pochodzić z innego miejsca, np. ze zmiennej lub z usługi do sekretów. Wtedy sam plik nic nie daje.',
    34: 'settings.poolSize() to int sprawdzony na starcie, a literówkę w nazwie pola wykryje kompilator. Tekst "pool.size" występuje wtedy w jednym miejscu. Rekord niczego jednak nie szyfruje.',
    35: 'Domyślny toString() rekordu wypisuje każde pole z wartością, więc hasło też. Napisz własny. Tak samo uważaj na zrzuty błędów i narzędzia, które zamieniają obiekty na JSON.',
    36: 'Plik się nie zmienia między zapytaniami, a test DAO musiałby mieć go na dysku. Ustawienia czyta start programu, raz. DAO dostaje gotową fabrykę i nie wie, skąd wziął się adres.',
    37: 'Properties to kopia w pamięci i nie obserwuje pliku. Dlatego po zmianie ustawień zwykle robi się restart. Wczytywanie w trakcie pracy trzeba napisać samemu i sprawdzić wartości przed użyciem.',
    38: 'Najpierw zbuduj i sprawdź nowy obiekt, a dopiero potem podmień stary, więc zepsuty plik niczego nie rusza. Mieszanka starych i nowych wartości byłaby gorsza niż każda z nich.',
    39: 'Pula dostała adres przy tworzeniu i ma już otwarte połączenia, a zmiana tekstu w pamięci do niej nie dociera. Nie każde ustawienie da się zmienić w locie. Przy adresie bazy prostszy jest restart.',
    40: 'Pliki zmieniają programiści i administratorzy, a kierowniczka potrzebuje ekranu. To, czym rządzi sklep, powinno mieć też historię zmian i sprawdzenie, czy ktoś nie wpisał 0. W bazie działa bez wdrożenia.',
    41: 'Do pliku idzie to, co różni się między serwerami, a rok wszędzie ma 12 miesięcy. Zbędne ustawienia zasłaniają ważne i dają okazję do pomyłki. Stała z nazwą wystarczy.',
    42: 'Spring Boot szuka go sam, zwykle w src/main/resources. Wersja obok programu na serwerze może go nadpisać bez budowania. settings.gradle to ustawienia budowania, a nie programu.',
    43: 'Spring dokłada plik z nazwą profilu po myślniku, a jego wartości mają pierwszeństwo przed wspólnymi. W pliku profilu trzymaj więc tylko różnice, resztę zostaw w application.properties.',
    44: 'Spring podstawi wartość z ustawienia lub zmiennej o tej nazwie. Plik może leżeć w repozytorium, bo nie ma w nim sekretu. Zwykła klasa Properties nie rozwija takich wpisów i odda sam tekst.',
    45: 'Gdy zmiennej DB_PASSWORD nie ma, Spring weźmie tekst po dwukropku. Dla hasła to zły pomysł: na serwerze bez zmiennej program spróbuje „kot”, zamiast od razu powiedzieć, czego brakuje.',
    46: 'Ta wersja load() czyta każdy bajt jako osobny znak, a polska litera w UTF-8 ma dwa bajty. W naszej próbie z „Łódź” zrobiło się 7 dziwnych znaków. Podaj Reader z UTF-8.',
    47: 'getProperty oddaje tylko teksty, a dla innej wartości udaje, że klucza nie ma. Zwykłe get pokazałoby 10. Używaj setProperty: przyjmuje tylko tekst, więc kompilator zatrzyma pomyłkę.',
    48: 'store() zapisuje same klucze i wartości: w naszej próbie posortował klucze, dodał datę i zgubił komentarz. Plików pisanych ręcznie nie nadpisuj więc tą metodą, bo stracisz wyjaśnienia.',
    49: '30 sekund czy 30 milisekund? Pomyłka daje program, który czeka tysiąc razy za długo lub za krótko. Jednostka w nazwie jest widoczna wszędzie, także w kodzie. Komentarz ktoś pominie.',
    50: 'To jest liczba, ale baza nie przyjmie stu tysięcy połączeń. Ustal rozsądne granice, np. od 1 do 100, i podaj je w opisie błędu. Tak samo odrzuć zero i liczby ujemne.',
    51: 'Cichy zamiennik jest groźniejszy od błędu: program działa, ale na złej bazie. Trzymaj listę znanych nazw i dla innej zakończ start. Wpis DEBUG nikt nie przeczyta na czas.',
    52: 'Konto bez praw i zapora zatrzymają pomyłkę, nawet gdy wszyscy inni zawiodą. Komentarze i pytania działają do pierwszego pośpiechu. Zabezpieczenie nie może zależeć od poprawnego wpisu w pliku.',
    53: 'Pierwsze pytanie przy awarii to „z jaką bazą to się łączy?”. Adres i użytkownik odpowiadają na nie od razu. Hasło niczego nie wyjaśni, a w logu zobaczy je za dużo osób.',
    54: 'Kto wie, że hasło ma 6 znaków, zgaduje dużo szybciej. Zawsze wypisuj tyle samo, np. ***. Nie pokazuj też początku hasła. Wystarczy informacja, czy jest podane.',
    55: 'Maskowanie po nazwie klucza szuka password, a tu sekret siedzi w wartości db.url. Wytnij część po znaku zapytania albo podawaj hasło osobno. Adres wypisuje też sam DriverManager w opisie błędu.',
    56: 'Kod i historię widzi wiele osób, a prywatne repozytorium też ma kopie na ich komputerach. Dodaj, że hasło da się wymienić bez zmiany kodu i że nie trafia do logów.',
    57: 'Program pokazuje, kim jest, i dostaje tylko swoje hasła, a każde pytanie zostaje zapisane. Pozwala też często wymieniać hasła. W małym projekcie wystarczy zmienna lub chroniony plik.',
    58: 'Wspólny początek grupuje ustawienia i łatwiej zauważyć brak. Properties niczego nie ujednolica: DB-USER i db.user to dla niego różne klucze. Samo password nie mówi, do czego jest hasło.',
    59: 'Wyszukaj każdy klucz w kodzie: nieużywany można usunąć bez ryzyka. Podział na pliki tylko rozrzuci bałagan. Dobrze pomaga też rekord z ustawieniami, bo widać, co naprawdę jest czytane.',
    60: 'W YAML wspólny początek piszesz raz, a klucze pod nim z wcięciem. Klasa Properties go nie czyta, potrzebna jest biblioteka. Złe wcięcie zmienia znaczenie pliku i nie zawsze daje błąd.',
    61: 'YAML 1.1 traktuje no, off i yes jak wartości logiczne, bez względu na wielkość liter. Cudzysłów mówi: to tekst. Norwegia, czyli NO, jest najbardziej znaną ofiarą tej reguły.',
    62: 'new DbSettings("jdbc:h2:mem:t", "sa", "", 2) wystarczy i test działa na każdym komputerze. To zysk z oddzielenia obiektu od pliku. Odczyt pliku sprawdza osobny, mały test.',
    63: 'Dobry plik działa zawsze, a kłopoty są w pozostałych trzech przypadkach. Sprawdź też, czy opis błędu ma nazwę klucza. Podaj tekst przez StringReader, wtedy test nie potrzebuje plików.',
    64: 'Przedrostek mówi, czyje to ustawienie, a oba klucze są różne. Powtórzony pool.size oznacza tylko, że wygra ostatni, więc jeden program dostałby cudzą pulę.',
    65: 'Properties zna tylko teksty, więc listę dzielisz sam. Bez strip() drugi element to „ olek” ze spacją na początku i Olek nie dostanie praw. Sprawdź też, czy cała wartość nie jest pusta.',
    66: 'split nie znajduje przecinka i oddaje cały tekst, czyli jeden pusty element. Najpierw sprawdź isBlank() i oddaj List.of(). Inaczej administratorem zostanie użytkownik o pustej nazwie.',
    67: 'Ukośnik na końcu mówi „ciąg dalszy nastąpi”: następna linia zostaje doklejona, a jej początkowe spacje pominięte. Bez niego druga linia stałaby się osobnym kluczem. Cudzysłów trafiłby do wartości.',
    68: 'Częsty powód to drugi plik o tej samej nazwie w innym katalogu albo program, który nadal pamięta stare wartości. Wypisz pełną ścieżkę w logu startu, wtedy odpowiedź jest od razu.',
    69: 'Ścieżka bez katalogu liczy się od miejsca, w którym stoi terminal lub usługa, a nie od pliku jar. Uruchomienie z innego katalogu i plik „znika”. Podawaj pełną ścieżkę albo parametr z nią.',
    70: 'Np. -v /srv/sklep/db.properties:/app/db.properties:ro, a obraz zostaje ten sam. Hasło w Dockerfile zobaczy każdy, kto pobierze obraz. Plik skopiowany do kontenera zniknie razem z nim.',
    71: 'Testy sprawdziły konkretny plik, więc ten sam powinien trafić dalej. Osobne budowanie z innymi ustawieniami to już inny program, którego nikt nie testował. Różnią się tylko wartości z zewnątrz.',
    72: 'Commit mówi kto, kiedy i dlaczego, a powrót to jedno polecenie. Data pliku powie tylko kiedy. Historia zmian ustawień jest tak samo cenna jak historia kodu, a sekrety idą osobną drogą.',
    73: 'Prośby trafiają na różne serwery, więc jeden klient widzi błąd, a drugi nie. Bardzo trudno to odtworzyć. Ustawienia rozsyłaj narzędziem na wszystkie naraz, a nie ręcznie po jednym.',
    74: 'Starej wersji nadmiarowy klucz nie zaszkodzi, a nowa od razu go znajdzie. Odwrotna kolejność zatrzyma program na starcie. Zwykły plik lokalny nic nie mówi o serwerach.',
    75: 'Gdy nowy koszyk zawodzi, zmieniasz jedną wartość i wraca stary. Kodu jest przez to więcej, a nie mniej. Po ustabilizowaniu usuń przełącznik, bo każdy podwaja liczbę dróg do sprawdzenia.',
    76: 'Od JDBC 4 sterowniki zgłaszają się same, a DriverManager wybiera po początku adresu. Klucz db.driver spotkasz w starszych projektach. Plik jar ze sterownikiem nadal musi być dołączony.',
    77: 'Zapytanie pasuje do konkretnych kolumn i mappera, więc zmienia się razem z kodem i jego testami. Ustawienia mówią „gdzie” i „ile”. SQL poprawiony na serwerze łatwo psuje program.',
    78: 'parseInt przyjmuje tylko cyfry i ewentualny znak, więc spacja wystarczy do wyjątku. Dlatego strip() przed parseInt. Spacja na końcu linii w pliku jest niewidoczna, a opis błędu pokaże ją w cudzysłowie.',
    79: 'Pole jest jedno dla całego programu, więc wartość z pierwszego testu zostaje dla następnego. Do tego nie widać, która klasa czego potrzebuje. Podawaj rekord w konstruktorze.',
    80: 'Klasa widzi tylko to, czego używa, a sekret bazy nie krąży po programie. Test też jest krótszy: wystarczy jeden adres. Czytanie pliku w środku ukryłoby tę zależność.',
    81: 'Serwer połączyłby się z komputerem wybranym przez obcego i mógłby wysłać mu hasło. Parametry adresu JDBC potrafią też uruchamiać różne rzeczy. Adres pochodzi wyłącznie z ustawień serwera.',
    82: 'Średnik w nazwie dopisałby własny parametr do adresu, a tego przez ? się nie poda. Przepuszczaj np. [a-z0-9]+, a najlepiej sprawdzaj też, czy firma jest na liście znanych.',
    83: 'Osoba na dyżurze naprawi to bez czytania kodu, bo zna nazwę klucza i trzy miejsca, w których można go wpisać. Wartości innych ustawień nic by nie dały, a mogłyby zdradzić sekret.',
    84: 'Login pomaga w diagnozie „które to konto?”, a sam bez hasła nie wpuszcza. Klientowi strony nie jest jednak do niczego potrzebny, a atakującemu oszczędza zgadywania połowy danych.',
    85: 'Lokalna baza ma dane testowe i nikt obcy do niej nie sięga. Sieć prywatna to za mało: wystarczy jeden zainfekowany komputer. Dla produkcji puste hasło potraktuj jak brak i zatrzymaj start.',
    86: 'Wspólny plik ma wartości domyślne, a lokalny je nadpisuje, więc nikt nie zmienia ustawień kolegi. Git go pomija, więc prywatny adres nie trafi przypadkiem do commitu.',
    87: 'Wyjątek w bloku static psuje całą klasę: pierwsze użycie daje ExceptionInInitializerError, a każde następne NoClassDefFoundError. Prawdziwa przyczyna jest dopiero w „Caused by”. Zwykła metoda daje czytelniejszy błąd.',
    88: 'Sekret to coś, co daje dostęp: hasło, token, klucz prywatny. Z kluczem do bramki obcy może zlecać płatności. Pytaj: „co zrobi z tym ktoś z zewnątrz?”. Reszta z listy nic mu nie da.',
    89: 'Hasło w kopii jest takie samo i nadal działa, więc kto ją odczyta, wejdzie do bazy. Pomyśl o każdym miejscu, do którego trafia plik: kopie, zrzuty, zgłoszenia błędów.',
    90: 'Czat ma historię, kopie i wielu uczestników, a usunięta wiadomość mogła już zostać przeczytana. Nowe hasło zamyka sprawę. Na przyszłość wklejaj wersję z zasłoniętymi wartościami.',
    91: 'Numer wersji jest taki sam na każdym serwerze, bo należy do programu. Maven potrafi wstawić go do pliku w resources. Zmienna na serwerze szybko przestałaby się zgadzać z wdrożonym kodem.',
    92: 'Np. app.zone=Europe/Warsaw i ZoneId.of(…). Wtedy wynik nie zależy od tego, gdzie stoi serwer. ZoneId rzuca wyjątek dla literówki, np. Europe/Warszawa, więc sprawdzisz ją na starcie.',
    93: 'Wartości nie zmieniają się w trakcie pracy, więc dalej krąży gotowy, niezmienny obiekt. Czytanie przy każdej prośbie to zbędna praca, a połowa zapisanego pliku mogłaby zepsuć działający program.',
    94: 'Kłopot między wątkami bierze się ze zmian, a tu ich nie ma: każdy tylko czyta. Przy podmianie całego obiektu na nowy wystarczy volatile na polu, które go wskazuje.',
    95: 'Zwykłe Properties szuka dokładnie takiego klucza, więc odda null. Spring Boot dopasowuje DB_URL do db.url, ale tylko dla zmiennych środowiskowych. W pliku trzymaj jeden zapis.',
    96: 'Adres bazy jest inny na teście i na produkcji, więc nie może być w kodzie. Drugi dobry sygnał: to sekret, który trzeba umieć wymienić. Typ i liczba użyć nie mają tu znaczenia.',
    97: 'load() widzi tylko tekst, więc niczego nie zauważy. Sam początek sprawdzisz przez startsWith, ale dopiero połączenie potwierdzi adres, login i hasło. Zrób je, zanim program przyjmie klientów.',
    98: 'Chwilowa awaria minie, więc warto poczekać, ale z końcem, żeby ktoś się dowiedział. Złego ustawienia nie ponawiaj, bo wynik będzie ten sam. Rozróżnisz je po klasie błędu: 08 lub 28.',
    99: 'Każdy krok zatrzymuje program, zanim ktokolwiek zobaczy błąd. Sprawdzać można dopiero to, co wczytane, a łączyć się dopiero z poprawnym adresem. Klienci przychodzą na końcu.',
    100: 'Wspólny kod daje pewność, że działa to, co sprawdzono, a osobne ustawienia pozwalają uruchomić go wszędzie. Sprawdź je na starcie, zanim program zacznie pracę. Zgadywanie wartości tylko ukrywa brak.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: dziesięć linii pliku, sześć niespodzianek', t: 'Plik wygląda zwyczajnie, a format ma kilka własnych zasad. Każdą wartość wypisujemy w nawiasach, żeby było widać spacje.\n\n1. **Spacja na końcu** zostaje w wartości. Hasło `kot ` to nie to samo co `kot`. Spacje wokół znaku `=` znikają.\n2. **Ukośnik** rozpoczyna znak specjalny. `\\t` staje się tabulatorem, a `\\d` zwykłym `d`. Pisz dwa ukośniki albo zwykłe `/`.\n3. **Powtórzony klucz.** Wygrywa ostatnia linia, bez ostrzeżenia.\n4. **`#` w środku wartości** nie zaczyna komentarza. Komentarzem jest tylko cała linia.\n5. **Dwukropek** też rozdziela klucz i wartość, ale tylko pierwszy. Dlatego adres `jdbc:h2:…` po znaku `=` jest bezpieczny.\n6. **Kodowanie.** Ten sam plik czytany jako ISO-8859-1 psuje „Łódź”.\n\nNa końcu widać, że `parseBoolean` nie zgłasza pomyłki. Wszystko, co nie jest słowem `true`, daje `false`.', k: String.raw`static String pokaz(String wartosc) {
    return wartosc == null ? "null" : "[" + wartosc.replace("\t", "<TAB>") + "]";
}

String plik = String.join("\n",
        "# ustawienia sklepu",
        "db.url = jdbc:h2:mem:sklep",
        "db.password=kot ",
        "export.dir=C:\\temp\\dane",
        "export.ok=C:/temp/dane",
        "pool.size=5",
        "kolor=#ff0000",
        "miasto=Łódź",
        "pool.size=50",
        "promocja=tak") + "\n";
byte[] bajty = plik.getBytes(StandardCharsets.UTF_8);

Properties p = new Properties();
p.load(new InputStreamReader(new ByteArrayInputStream(bajty), StandardCharsets.UTF_8));
for (String klucz : List.of("db.url", "db.password", "export.dir", "export.ok", "pool.size", "kolor", "miasto", "db.user")) {
    System.out.println(klucz + " = " + pokaz(p.getProperty(klucz)));
}

Properties zle = new Properties();
zle.load(new ByteArrayInputStream(bajty));                   // bez kodowania: ISO-8859-1
System.out.println("miasto bez UTF-8: takie samo? " + zle.getProperty("miasto").equals("Łódź"));

System.out.println("promocja=tak: " + Boolean.parseBoolean(p.getProperty("promocja")));
System.out.println("brak z wartością domyślną: " + p.getProperty("db.user", "sa"));
// db.url = [jdbc:h2:mem:sklep]
// db.password = [kot ]
// export.dir = [C:<TAB>empdane]
// export.ok = [C:/temp/dane]
// pool.size = [50]
// kolor = [#ff0000]
// miasto = [Łódź]
// db.user = null
// miasto bez UTF-8: takie samo? false
// promocja=tak: false
// brak z wartością domyślną: sa`,
    grafika: { plik: 'linie-pliku', svg: ['tabele', { title: 'Co naprawdę przeczyta program', alt: 'Tabela pięciu linii pliku properties. Spacja na końcu hasła zostaje. Pojedyncze ukośniki zamieniają ścieżkę w tabulator i zgubione znaki. Podwójne ukośniki działają. Z dwóch takich samych kluczy wygrywa ostatni. Znak # w środku wartości nie jest komentarzem.', note: 'Przy haśle, które „na pewno jest dobre”, sprawdź długość wartości.', tables: [{ name: 'Linia i wartość', cols: ['linia w pliku', 'wartość w programie', 'uwaga'], rows: [['db.password=kot␣', '„kot␣”', 'spacja zostaje'], ['dir=C:\\temp', 'C:, tabulator, emp', 'ukośnik znika'], ['dir=C:\\\\temp', 'C:\\temp', 'dobrze'], ['size=5, niżej size=50', '50', 'wygrywa ostatnia'], ['kolor=#ff0000', '#ff0000', 'to nie komentarz'], ['miasto = Łódź', 'Łódź', 'spacje przy = znikają']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'ok', '3,1': 'host', '4,1': 'ok', '5,1': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: ustawienia sprawdzone na starcie', t: 'Program bierze wartości z trzech miejsc, sprawdza wszystkie naraz i dopiero potem łączy się z bazą.\n\n1. **Kolejność źródeł**: parametr startu, zmienna środowiskowa, plik, wartość domyślna. Pierwsze znalezione wygrywa. Nazwa `db.url` w środowisku to `DB_URL`, bo kropka jest tam niewygodna.\n2. **Źródła są zwykłymi mapami.** W prawdziwym programie podasz `System.getProperties()` i `System.getenv()`, a w teście własne mapy.\n3. **Wszystkie błędy naraz.** Klasa zbiera je do listy. Człowiek poprawia plik raz, a nie pięć razy.\n4. **Liczba z granicami.** Pula 5000 to prawdopodobnie literówka, więc program jej nie przyjmie.\n5. **Opis bez hasła**, ale z informacją, skąd wzięła się wartość.\n6. **Próbne połączenie** potwierdza całość. Dopiero teraz wiadomo, że adres, login i hasło do siebie pasują.\n\nPierwsza próba ma cztery błędy i nie rusza. Druga startuje.', k: String.raw`import java.sql.*;

record DbSettings(String url, String user, String password, int poolSize, boolean audit) {
    @Override public String toString() {
        return "DbSettings[" + url + ", " + user + ", hasło " + (password.isEmpty() ? "puste" : "***") + ", pula " + poolSize + ", audyt " + audit + "]";
    }
}

static class Settings {
    private final Map<String, String> startArgs, environment;
    private final Properties file;
    private final List<String> errors = new ArrayList<>();
    private final Map<String, String> sources = new TreeMap<>();
    Settings(Map<String, String> startArgs, Map<String, String> environment, Properties file) {
        this.startArgs = startArgs;
        this.environment = environment;
        this.file = file;
    }

    private String find(String key, String byDefault) {
        String value = startArgs.get(key), source = "parametr";
        if (value == null) { value = environment.get(key.toUpperCase(Locale.ROOT).replace('.', '_')); source = "środowisko"; }
        if (value == null) { value = file.getProperty(key); source = "plik"; }
        if (value == null) { value = byDefault; source = "domyślna"; }
        if (value != null) sources.put(key, source);
        return value;
    }
    String text(String key) {
        String value = find(key, null);
        if (value == null || value.isBlank()) { errors.add(key + ": brak wartości"); return ""; }
        if (!value.equals(value.strip())) errors.add(key + ": spacja na początku lub końcu");
        return value;
    }
    int number(String key, int byDefault, int min, int max) {
        String value = find(key, String.valueOf(byDefault));
        try {
            int n = Integer.parseInt(value.strip());
            if (n < min || n > max) errors.add(key + ": " + n + " poza zakresem " + min + "-" + max);
            return n;
        } catch (NumberFormatException e) {
            errors.add(key + ": to nie jest liczba: " + value);
            return byDefault;
        }
    }
    boolean flag(String key, boolean byDefault) {
        String value = find(key, String.valueOf(byDefault));
        if (!value.equals("true") && !value.equals("false")) errors.add(key + ": wpisz true albo false, jest " + value);
        return value.equals("true");
    }
    DbSettings load() {
        DbSettings result = new DbSettings(text("db.url"), text("db.user"), text("db.password"),
                number("pool.size", 10, 1, 100), flag("audit", false));
        if (!errors.isEmpty()) throw new IllegalStateException(String.join("\n  ", errors));
        return result;
    }
}

static Properties plik(String tresc) throws IOException {
    Properties p = new Properties();
    p.load(new StringReader(tresc));
    return p;
}

try {
    new Settings(Map.of(), Map.of(), plik("db.url=jdbc:h2:mem:cfg\ndb.password=kot \npool.size=5000\naudit=tak")).load();
} catch (IllegalStateException e) {
    System.out.println("Program nie ruszy:\n  " + e.getMessage());
}

Settings settings = new Settings(
        Map.of("pool.size", "20"),                                     // java -Dpool.size=20
        Map.of("DB_PASSWORD", "sekret", "DB_USER", "sklep"),           // ustawione na serwerze
        plik("db.url=jdbc:h2:mem:cfg\ndb.user=test\npool.size=5"));
DbSettings db = settings.load();
System.out.println(db);
System.out.println(settings.sources);
try (Connection c = DriverManager.getConnection(db.url(), db.user(), db.password())) {
    System.out.println("próbne połączenie: " + c.isValid(2));
}
// Program nie ruszy:
//   db.user: brak wartości
//   db.password: spacja na początku lub końcu
//   pool.size: 5000 poza zakresem 1-100
//   audit: wpisz true albo false, jest tak
// DbSettings[jdbc:h2:mem:cfg, sklep, hasło ***, pula 20, audyt false]
// {audit=domyślna, db.password=środowisko, db.url=plik, db.user=środowisko, pool.size=parametr}
// próbne połączenie: true` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **„Złe hasło”, choć jest dobre.** Spacja na końcu linii albo zgubiony ukośnik.\n- **Zmieniasz plik, a program używa starej wartości.** Wygrywa zmienna środowiskowa, parametr startu albo druga taka sama linia niżej.\n- **Działa w IDE, a z jar nie znajduje pliku.** Czytasz zasób ze środka programu przez zwykłą ścieżkę. Użyj `getResourceAsStream`.\n- **Krzaki zamiast polskich liter.** `load(InputStream)` bez kodowania.\n- **Włączona funkcja nie działa.** W pliku jest `tak` albo `1`, a `parseBoolean` rozumie tylko `true`.\n- **Program pada w nocy, a nie przy starcie.** Brak klucza nie został sprawdzony od razu.\n- **Hasło w logu.** Wypisano cały obiekt `Properties`.\n- **Testy zmieniają dane na prawdziwym serwerze.** Nieznane środowisko po cichu dostało ustawienia domyślne.' },
];
