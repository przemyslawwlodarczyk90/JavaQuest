// 11/12 Zależności w Mavenie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Wpisujesz jedną bibliotekę, a Maven pobiera całe drzewo. Zwykle to wygoda. Czasem jednak dwie biblioteki chcą różnych wersji trzeciej i program pada dopiero po uruchomieniu. Nauczysz się czytać drzewo i samemu decydować o wersjach.\n\nPo tej lekcji będziesz umieć:\n\n- dobrać zakres do tego, gdzie biblioteka jest potrzebna,\n- znaleźć w drzewie, kto przyniósł daną wersję,\n- powiedzieć, dlaczego wygrała starsza,\n- ustalić wersję w jednym miejscu i to sprawdzić.' },
    2: { t: '- **Bezpośrednia**: wpisana w twoim `pom.xml`.\n- **Przechodnia**: potrzebna bibliotece, którą wpisałeś.\n- **Zakres (scope)**: gdzie biblioteka jest dostępna: w kodzie, w testach czy dopiero przy uruchomieniu.\n\nSkąd Maven zna przechodnie? Obok każdego JAR-a w repozytorium leży plik `.pom` z listą tego, czego biblioteka potrzebuje. Pobrane pliki zostają w `~/.m2/repository` i służą wszystkim twoim projektom.' },
    3: { t: 'Zapraszasz Alę, a ona przyprowadza Jana. Tomek też chce przyjść z Janem, ale innym. Przy stole jest tylko jedno krzesło dla Jana. Maven sadza tego, kogo zaprosił ktoś **bliżej ciebie**, a nie tego „lepszego”.\n\nJeśli zaprosisz Jana osobiście, sprawa jest jasna: nikt nie jest bliżej niż ty.' },
    4: { t: 'Bez wpisu `scope` biblioteka ma zakres `compile` i jest dostępna wszędzie. Węższy zakres to nie ozdoba: kompilator nie pozwoli wtedy użyć klasy tam, gdzie jej potem zabraknie:' },
    5: { t: 'Dane skopiuj ze strony biblioteki w Maven Central, zamiast pisać z pamięci. Literówka w nazwie grupy może prowadzić do cudzego pakietu. JUnit dostaje zakres `test`, więc nie trafi do programu:' },
    6: { t: 'Pokazuje, kto co przyniósł. `-Dverbose` pokaże też wersje, które przegrały. W przykładzie obie wersje `low` są tak samo daleko, więc wygrała ta od biblioteki wpisanej wcześniej, choć jest starsza:' },
    7: { t: 'Wpis w `dependencyManagement` niczego nie dodaje. Mówi tylko: „jeśli ktoś przyniesie `low`, ma to być 2.0”. Dopisz komentarz z powodem, np. numer luki, bo za rok nikt nie będzie wiedział, czy wpis można usunąć:' },
    8: { t: 'Biblioteki z jednej rodziny (JUnit, Spring, Jackson) muszą mieć pasujące wersje. **BOM** to lista takich wersji od autorów. Dołączasz ją raz w `dependencyManagement` z `<scope>import</scope>`, a dalej wpisujesz biblioteki bez numerów.\n\nAktualizujesz wtedy jeden numer, a cała rodzina zmienia się razem. Wpisanie ręcznie innej wersji tylko jednej biblioteki psuje ten zestaw, bo nikt go w takim składzie nie testował.' },
    9: { t: '- Spring Boot: jeden numer w `parent` ustala setki wersji.\n- Skaner bezpieczeństwa zgłasza lukę w bibliotece, której nie wpisywałeś: szukasz jej w drzewie.\n- `NoSuchMethodError` po dodaniu nowej biblioteki.\n- Za duża paczka: ktoś przyniósł niepotrzebne dodatki.' },
    10: { t: '- Wygrywa wersja **najbliższa** w drzewie, a nie najnowsza. Przy tej samej odległości: pierwsza na liście.\n- Zmiana kolejności wpisów w `pom.xml` może więc zmienić program.\n- Klasa z biblioteki przechodniej działa, dopóki ktoś ją przynosi. Używasz jej wprost? Wpisz ją.\n- `exclusions` na zapas: brak klasy zobaczysz dopiero po uruchomieniu.\n- Ta sama biblioteka pod nową nazwą grupy to dla Mavena coś innego. Konfliktu nie zgłosi, a klasy będą podwójne.\n- Zakres `system` wskazuje ścieżkę na jednym komputerze. Na CI jej nie będzie.' },
    11: { t: '`other` potrzebuje `low 2.0`, ale wygrywa 1.0, bo `high` jest pierwszy. Kompilator tego nie zauważy: twój kod nie używa `low` wprost, a gotowych klas nikt ponownie nie sprawdza:' },
    12: { t: 'Ustal wersję, sprawdź drzewo i uruchom testy. Wtyczka enforcer z regułą `dependencyConvergence` zatrzyma następny taki konflikt, zanim zobaczy go klient:' },
    13: { t: '- Zła wersja biblioteki przechodniej: `dependencyManagement`.\n- Używasz jej w swoim kodzie: zwykły wpis w `dependencies`.\n- Biblioteka jest zbędna albo zdublowana pod inną nazwą: `exclusions`.\n- Rodzina bibliotek: BOM.\n\nPrzed dodaniem czegokolwiek zapytaj jeszcze: czy naprawdę tego potrzebuję? Każda biblioteka działa z prawami twojego programu i wymaga aktualizacji.' },
    15: { t: '- Wpisuj to, czego używasz, z właściwym zakresem.\n- Po każdej zmianie obejrzyj drzewo, bo jedna biblioteka może przynieść kilkanaście innych.\n- Przy konflikcie wygrywa najbliższa, więc o wersji decyduj sam.\n- Podnoś wersje regularnie, małymi krokami, z testami.' },
  },
  o: {
    13: { A: 'Wpisano tę bibliotekę dwa razy', C: 'Użyto zbyt nowej wersji Javy', D: 'Ustawiono bibliotece zakres import' },
    17: { C: 'Biblioteki, które mają nowszą wersję' },
    20: { A: 'Wykluczyć ją i nie dodawać niczego w zamian' },
    23: { D: 'Zakazuje wszystkich zależności przechodnich' },
    26: { A: 'Maven pominie ją, gdy jej nie znajdzie', B: 'Pobierze się dopiero przy uruchomieniu' },
    27: { C: 'JAVA_HOME/lib/repository/gson' },
    29: { C: 'install:install-file na każdym laptopie' },
    30: { A: 'Pomija testy tej biblioteki', C: 'Wymaga praw administratora' },
    35: { C: 'W nazwie artifactId każdej z nich', D: 'W exclusions projektu nadrzędnego' },
    37: { D: 'Zmieni się wersja Javy w projekcie' },
    47: { D: '-X' },
    48: { A: 'Pobierają się za każdym razem w całości', D: 'Nie mają zależności przechodnich' },
    50: { A: 'Imię osoby, która go dodała', B: 'Opis działania biblioteki', C: 'Datę wydania tej wersji' },
    52: { A: 'Zawiera sumę kontrolną pliku JAR' },
    55: { B: 'Maven sprawdza tylko pierwszy poziom drzewa', C: 'Maven ma limit liczby bibliotek' },
    56: { B: 'Dodać zakres test na próbę', D: 'Sprawdzić, czy projekt się kompiluje' },
    60: { B: 'Tę, którą pobrał jako pierwszą' },
    66: { A: 'Żeby Maven szybciej budował drzewo', B: 'Żeby ustalić wersje bibliotek', C: 'Żeby spakować biblioteki razem z programem' },
    69: { C: 'Bez różnicy, Maven zapamięta wersję', D: 'Zakres [2.11,3.0)' },
    73: { C: 'Została w ~/.m2, więc Maven ją dołącza', D: 'exclusions działa dopiero po clean' },
    78: { A: 'Ma niski numer wersji', C: 'Wymaga starszej wersji Javy' },
    80: { A: 'Liczba testów w projekcie', B: 'Wolne miejsce w ~/.m2', D: 'Czy biblioteka ma dobry zakres' },
    81: { A: 'Zostawić, bo tylko zapisuje logi', C: 'Ustawić mu zakres test', D: 'Ustalić wersję 1.2.17 w dependencyManagement' },
    84: { D: 'W wyniku mvn help:effective-pom' },
    86: { B: 'Tak, projekt się nie skompiluje', C: 'Nie, Maven połączy je w jedną' },
    87: { B: 'Usunąć stare wersje z ~/.m2' },
    89: { A: 'Tuż przed wydaniem', C: 'Raz na kilka lat, wszystko naraz', D: 'Dopiero po zgłoszeniu luki' },
    90: { C: 'main, test, resources, target' },
    95: { C: 'Program nie zdoła wystartować' },
    98: { A: 'Liczba pobrań i najnowszy numer' },
  },
  w: {
    1: 'To zależność przechodnia. Maven odczytał ją z pliku .pom biblioteki Gson. JDK zawiera tylko standardowe klasy, a każdy projekt zaczyna z pustą listą.',
    2: 'Obie są tak samo daleko, więc wygrywa pierwsza na liście. Ivy i Gradle wzięłyby nowszą. Błędu nie będzie, a słowo „omitted” zobaczysz dopiero z -Dverbose.',
    3: 'Twój wpis jest na pierwszym poziomie drzewa. Sprawdź, czy other działa ze starszą wersją. Kolejność wpisów liczy się tylko przy tej samej odległości.',
    4: 'Zwykle działa inna wersja biblioteki niż ta, z którą kompilowano kod. Drzewo pokaże, która wygrała i kto ją przyniósł. Metoda istnieje, tylko w innym pliku.',
    5: 'Sam niczego nie pobiera. Działa też na biblioteki przechodnie. Częsta pomyłka: ktoś dopisuje tu nową bibliotekę i dziwi się, że kod jej nie widzi.',
    6: 'Nie trafi wtedy do programu ani do użytkowników twojej biblioteki. Kompilator nie pozwoli też przypadkiem użyć JUnit w zwykłym kodzie.',
    7: 'Kod go nie dotyka, ale program potrzebuje go po starcie. Kompilator nie pozwoli przypadkiem użyć jego klas, więc zmiana bazy będzie łatwiejsza.',
    8: 'Tomcat ma ją u siebie. Druga kopia w WAR potrafi powodować konflikty klas. runtime odpada, bo kod serwletu używa tych klas już przy kompilacji.',
    9: 'Czyli jest dostępna wszędzie. Dlatego przy JUnit trzeba dopisać test. Brak zakresu nie jest błędem, więc zapomnienia nikt nie zgłosi.',
    10: 'Zobaczysz „package … does not exist”. Przenieś kod do src/test/java. To dobra wiadomość: błąd wychodzi od razu, a nie u klienta.',
    11: 'Importujesz go w dependencyManagement i wpisujesz biblioteki bez numerów. Żadna z nich nie trafia do projektu, dopóki jej sam nie wpiszesz.',
    12: 'W zwykłych dependencies zakres import nie działa. Typ pom mówi, że to sam opis, bez JAR-a. BOM-ów może być kilka, a pierwszy ma pierwszeństwo.',
    13: 'Bez BOM-u każda biblioteka musi mieć własny numer. Zdarza się to przy kopiowaniu samej sekcji dependencies z innego projektu.',
    14: 'Do zmiany wersji lepsze jest dependencyManagement. Po wykluczeniu uruchom program i testy, bo kompilator nie powie, że biblioteka była jednak potrzebna.',
    15: 'Pojawi się NoClassDefFoundError, czasem dopiero w rzadko używanej funkcji. Kompilator sprawdza tylko twój kod, a nie wnętrze gotowych bibliotek.',
    16: 'Po aktualizacji pośrednika mogłaby zniknąć, a z nią twój kod przestałby się kompilować. Zasada jest prosta: masz import, miej też wpis.',
    17: 'Traktuj wynik jako podpowiedź. Bibliotek używanych tylko w działaniu nie rozpozna, bo czyta klasy, a nie nazwy zapisane w tekstach.',
    18: 'Java znajduje sterownik po uruchomieniu. Ustaw mu zakres runtime. Usunięcie dałoby „No suitable driver” dopiero przy łączeniu z bazą.',
    19: 'Zobaczysz tylko gałąź, która do niej prowadzi. W src jej nazwy nie będzie, bo to nie twój kod jej używa, tylko któraś z bibliotek.',
    20: 'Potem sprawdź drzewo i testy. Zapisz w komentarzu, dlaczego ten wpis istnieje. Podmiana w ~/.m2 działałaby tylko na twoim komputerze.',
    21: 'Tę linię widać dopiero z -Dverbose. Plik pobrano poprawnie albo w ogóle nie był potrzebny: Maven świadomie wybrał inny.',
    22: 'Przy tej samej odległości decyduje kolejność. Ustal wersję jawnie, a układ wpisów przestanie mieć znaczenie. W zwykłym XML kolejność często nic nie zmienia, stąd zaskoczenie.',
    23: 'Konflikt wychodzi w budowaniu, a nie u klienta. Decyzja należy do ciebie: narzędzie pokaże obie ścieżki, a wersję wpisujesz w dependencyManagement.',
    24: 'Nowe wydanie biblioteki zmieni program bez commita. Wpisz jeden numer. Maven taki zapis rozumie, i właśnie dlatego łatwo go przeoczyć.',
    25: 'Zakres test nie przechodzi dalej. Podobnie provided. Dzięki temu ktoś, kto dodaje twoją bibliotekę, nie dostaje przy okazji JUnit i Mockito.',
    26: 'Np. biblioteka umie współpracować z Gson, ale działa i bez niego. W twoim własnym projekcie taka zależność jest dostępna normalnie.',
    27: 'Ścieżka to groupId z ukośnikami, artifactId i wersja. Dzięki temu wiele wersji leży obok siebie i żadna nie nadpisuje innej.',
    28: 'Maven dodaje biblioteki tylko przy własnych krokach. Pomaga dependency:build-classpath, które wypisze gotową listę ścieżek do wklejenia po -cp.',
    29: 'install:install-file działa tylko na jednym komputerze, więc CI go nie zobaczy. Z repozytorium plik pobiera się jak każda inna biblioteka.',
    30: 'Takich bibliotek zwykle nie widać też w paczkach. Użyj repozytorium. Ścieżka C:/libs/a.jar nic nie znaczy na serwerze z Linuksem.',
    31: 'Usuń zbędny wpis. Nowsze wersje Mavena mogą uznać to za błąd. Zwykle to ślad po łączeniu gałęzi, gdy obie dopisały tę samą bibliotekę.',
    32: 'Mają inne artifactId i pakiety, więc mogą działać obok siebie. Autorzy zmienili nazwę celowo, żeby nie trzeba było przechodzić wszędzie naraz.',
    33: 'Dla Mavena to dwie różne biblioteki. Wyklucz starą przez exclusions. Bez tego Java weźmie klasę z tego pliku, który trafi na listę wcześniej.',
    34: 'Każda klasa jest wypisana razem z plikiem, z którego ją wczytano. Wynik jest długi, więc przefiltruj go po nazwie klasy.',
    35: 'Aktualizacja to wtedy zmiana jednej linii. Trzy osobne numery prędzej czy później się rozjadą, a niezgodna para da NoSuchMethodError.',
    36: 'Zmiana pierwszej liczby zwykle oznacza niezgodność ze starym kodem. Możesz też najpierw podnieść wersję w ramach 1.x, a większy krok zaplanować.',
    37: 'Zestaw wersji testowano razem. Lepiej zmienić właściwość jackson-bom.version albo wersję Spring Boot. Twój wpis wygra, i właśnie na tym polega ryzyko.',
    38: 'Jedna biblioteka może przynieść kilkanaście innych i zmienić wersje obecnych. W pom.xml widać tylko jedną nową linię, więc łatwo tego nie zauważyć.',
    39: 'Konflikt nie zawsze daje wyjątek. Czasem zmienia się tylko wynik, dlatego są testy. Poprawiony błąd zaokrąglania to ta sama metoda i inna liczba.',
    40: 'Na zwykłym classpath jest tylko jedna wersja klasy. Ostatecznością jest zmiana nazw pakietów (relocation). Wersja pośrodku nie zadowoli żadnej ze stron.',
    41: 'Taki plik uruchomisz przez java -jar bez podawania classpath. Wtyczka umie też połączyć pliki META-INF/services, które inaczej by się nadpisały.',
    42: 'Publikuj zwykły JAR z pom.xml, a Maven użytkownika sam dobierze resztę. Wersji schowanej w środku nie da się podnieść ani wykluczyć.',
    43: 'API to tylko interfejsy. Bez implementacji komunikaty są pomijane. Program działa dalej, więc brak logów bywa zauważony dopiero przy awarii.',
    44: 'Wybór nie zależy od ciebie. Wyklucz niechcianą przez exclusions. Częsty przypadek: logback ze Springa i slf4j-simple z innej biblioteki.',
    45: 'provided oznacza: ktoś inny ją dostarczy. Tu nikt tego nie robi. Kompilacja i testy przejdą, bo tam biblioteka jest dostępna.',
    46: 'Dodaj -DincludeScope=runtime, żeby pominąć biblioteki testowe. Pliki trafią do target/dependency, chyba że podasz inny outputDirectory.',
    47: 'Opcja -o działa odwrotnie: zabrania łączenia z siecią. Bez -U Maven czeka z kolejną próbą, żeby nie pytać serwera przy każdym budowaniu.',
    48: 'Dla wtyczek Maven 3 ostrzega przed nimi. Numer podnoś świadomie. Ten sam commit zbudowany jutro może dać inny program, i nikt nie zobaczy zmiany.',
    49: 'Po każdym usunięciu uruchom testy i program. Kasując wszystko naraz, nie odróżnisz bibliotek zbędnych od tych, które potrzebne są dopiero w działaniu.',
    50: 'Np. „luka CVE, usunąć po aktualizacji high do 1.3”. Inaczej wpis zostanie na zawsze. Autora i datę zmiany i tak pokaże git blame.',
    51: 'IDE pobiera go, żeby pokazać kod i opisy. Nie jest potrzebny do działania. classifier odróżnia dodatkowe pliki o tym samym numerze wersji.',
    52: 'Bez niego nie dałoby się zbudować drzewa. Zawiera też licencję i adres projektu, dlatego skanery licencji mogą działać automatycznie.',
    53: 'Tak jest dla modułów jednego projektu. Wydziel wspólną część do trzeciego. Koło zwykle znaczy, że podział na moduły jest zły.',
    54: 'To cenna informacja: zostaje compile albo trzeba usunąć te odwołania. Tak sprawdzisz np., czy kod zależy od jednej konkretnej bazy danych.',
    55: 'Każda biblioteka ma pełne prawa twojego programu. Może czytać pliki i łączyć się z siecią. Mniej bibliotek to też mniej aktualizacji.',
    56: 'Podszywanie się pod znane nazwy to prawdziwy sposób ataku. Obcy pakiet może się kompilować i działać, a przy okazji wysyłać dane.',
    57: 'Całe poddrzewo JUnit jest więc widoczne tylko w testach. Węższy zakres pośrednika ogranicza wszystko, co on ze sobą przynosi.',
    58: 'Maven poszerza zakres, żeby niczego nie zabrakło. Twój własny wpis ma jednak pierwszeństwo, i potrafi ten zakres także zawęzić.',
    59: 'Twój bezpośredni wpis jest najbliżej i zawęża zakres. Widać to w drzewie. Testy przejdą, bo tam biblioteka jest, a program zgłosi brak klasy.',
    60: 'Dodaj, że wersję można ustalić w dependencyManagement i sprawdzić drzewem. Najnowszą wybiera Gradle, więc warto wymienić tę różnicę.',
    61: 'Typowe użycie drugiego: projekt nadrzędny z modułami i import BOM-u. Sam wpis w dependencyManagement nie da kodowi ani jednej klasy.',
    62: 'Porównanie drzewa przed i po w opisie zmiany oszczędza niespodzianek. W samym pom.xml widać jedną linię, a nowych bibliotek może być dwadzieścia.',
    63: 'Za drugim razem skorzysta z plików zapisanych w ~/.m2. Opis każdej biblioteki wskazuje następne, więc Maven idzie po nich poziom po poziomie.',
    64: 'Id serwera w settings.xml musi być takie samo jak id repozytorium. 401 znaczy „nie wiem, kim jesteś”, więc plik może istnieć i mieć dobry numer.',
    65: 'Komunikat o połączeniu to co innego niż „Could not find artifact”. Serwer w ogóle nie odpowiedział, więc zmiana wersji niczego nie naprawi.',
    66: 'Przy nowej luce od razu wiadomo, które programy jej używają. Tworzy go np. wtyczka CycloneDX. Coraz częściej proszą o niego także klienci.',
    67: 'Sama kompilacja nie wykryje niezgodnych wersji bibliotek przechodnich. Przy pięciu zmianach naraz nie wiadomo, która jest winna.',
    68: 'Dlatego oznacza się go jako provided lub optional. Dopisuje kod do klas podczas kompilacji, a potem nikt się już do niego nie odwołuje.',
    69: 'Aktualizacje niech proponuje narzędzie, np. Dependabot, i niech sprawdzą je testy. Wtedy zmiana ma swój commit i da się ją cofnąć.',
    70: 'Kod nadal się skompiluje, ale o wersji zdecyduje już ktoś inny. Program może więc zmienić działanie po usunięciu „zbędnej” linii.',
    71: 'Pojawią się wpisy „omitted for conflict” i „omitted for duplicate”. Pierwszy oznacza inną wersję, drugi tylko powtórzenie tej samej.',
    72: 'Biblioteki wtyczek nie trafiają na classpath twojego kodu. Dlatego wpisanie czegoś w plugins nie pozwoli użyć tego w klasie Javy.',
    73: 'Sprawdź dependency:tree -Dincludes z jej nazwą. Sam magazyn ~/.m2 niczego nie dołącza. Jeśli ma zniknąć, wyklucz ją przy tym, kto ją przynosi.',
    74: 'Moduły wpisują wtedy bibliotekę bez numeru. Umowa w README działa tylko, gdy wszyscy ją czytają, a settings.xml nie trafia do repozytorium.',
    75: 'Takie wyjątki łatwo zapomnieć, więc opisz powód. W gotowym programie i tak będzie jedna wersja, więc moduły muszą się z nią zgodzić.',
    76: 'Podnieś Javę albo wybierz starszą wersję biblioteki. Numer w komunikacie mówi, dla której Javy ją zbudowano: 65 to Java 21.',
    77: 'CI i koledzy dostaną oryginał. Zgłoś błąd autorom lub wydaj własną wersję pod innym numerem. Po wyczyszczeniu ~/.m2 poprawka zniknie też u ciebie.',
    78: 'Mała, skończona biblioteka też może długo nie mieć wydań, więc sprawdź zgłoszenia. Brak reakcji na zgłoszoną lukę to najgorszy znak.',
    79: 'Np. wspólne dane testowe. Tamten moduł musi utworzyć taki JAR wtyczką. Zwykły JAR klas testowych nie zawiera, więc bez tego ich nie zobaczysz.',
    80: 'Wersje SNAPSHOT i zakresy wymagają ponownego pytania serwera. Jednorazowe pobranie to nie kłopot, liczy się to, co dzieje się za każdym razem.',
    81: 'Log4j 1.x nie dostaje poprawek bezpieczeństwa. Zamiennik ma te same nazwy klas, więc stara biblioteka nie zauważy różnicy.',
    82: 'Przed wydaniem zastąp go zwykłą wersją. Enforcer ma do tego regułę. Wydany program oparty na SNAPSHOT trudno potem odtworzyć.',
    83: 'Przydatne przy pytaniu, w której bibliotece jest dana klasa. Metody jednej klasy pokaże javap -cp plik.jar pełna.Nazwa.',
    84: 'Zapytanie fc:pełna.nazwa.Klasy pokazuje pasujące biblioteki. Sam pakiet bywa mylący, bo często różni się od groupId.',
    85: 'Kolejne wydania podnoszą wersje bibliotek z poprawkami. Zestaw jest dobry w dniu wydania, a luki odkrywa się także później.',
    86: 'Druga często przychodzi przechodnio. We własnym kodzie używaj jednej. Dwie różnie zapiszą np. daty i puste pola, i trudno zgadnąć dlaczego.',
    87: 'Testy nie obejmują wszystkiego, np. konfiguracji i połączeń. Kilka minut klikania po głównych funkcjach wykryje brak klasy, której nikt nie testował.',
    88: 'Dalej w komunikacie jest jej nazwa i powód: brak pliku, sieć lub brak dostępu. Do kompilacji Maven jeszcze nie doszedł, więc kod jest poza podejrzeniem.',
    89: 'Małe zmiany łatwiej sprawdzić i cofnąć. Kto czeka na lukę, musi potem przeskoczyć kilka wersji naraz, i to w pośpiechu.',
    90: 'Do tego rzadkie system oraz import, używany tylko dla BOM-u. main i test to nazwy katalogów, dlatego łatwo je pomylić z zakresami.',
    91: 'Pośrednik potrzebuje jej tylko w działaniu, więc twój kod jej nie widzi. Jeśli chcesz jej użyć, dopisz ją sam z zakresem compile.',
    92: 'Wykluczenie dotyczy tylko zależności, przy której je wpisano. Sprawdź drzewo jeszcze raz i powtórz wpis przy każdej bibliotece, która ją przynosi.',
    93: 'Po aktualizacjach bywa zbędny albo wręcz szkodliwy. Usuń go na próbę, obejrzyj drzewo i uruchom testy, a dowiesz się w kilka minut.',
    94: 'Zwykły numer wskazuje preferowaną wersję. Dlatego Maven w ogóle może rozstrzygać konflikty. Twardy wymóg zapisuje się w nawiasach: [1.0].',
    95: 'Która jest pierwsza, zależy od kolejności plików, więc wynik bywa różny. Java nie porównuje wersji i nie ostrzega o powtórzeniu.',
    96: 'Najpierw ustal, o którą bibliotekę chodzi, a dopiero potem zmieniaj. Zmiana wersji na ślepo często tylko przenosi błąd w inne miejsce.',
    97: 'Inaczej trafi do paczki programu, choć nikt go tam nie potrzebuje. Przy okazji sprawdzisz, czy główny kod naprawdę go nie używa.',
    98: 'Kilka minut sprawdzania oszczędza późniejszego usuwania. Popularność to dobry znak, ale nie powie nic o licencji ani o tym, co przyjdzie razem.',
    99: 'Liczy się odległość w drzewie, a nie numer. Konflikt nie zatrzymuje budowania, dopóki nie dodasz reguły w enforcer.',
    100: 'Do tego regularnie sprawdzaj drzewo i aktualizacje. Maven wybiera według prostej reguły odległości i nie wie, która wersja naprawdę pasuje.',
  },
};
const D = '$';
const pom = (id, ver, deps, extra) => `<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId><artifactId>${id}</artifactId><version>${ver}</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
${extra || ''}${deps.length ? '    <dependencies>\n' + deps.map(([a, v]) => `        <dependency><groupId>shop</groupId><artifactId>${a}</artifactId><version>${v}</version></dependency>`).join('\n') + '\n    </dependencies>\n' : ''}</project>`;
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: starsza wersja wygrywa', t: 'Cztery małe biblioteki instalujemy na własnym komputerze. `high` potrzebuje `low 1.0`, a `other` potrzebuje `low 2.0`, bo używa nowej metody. Nasz program wpisuje `high` i `other`.\n\n1. **Budowanie się udaje.** Kompilator nie sprawdza gotowych klas z bibliotek.\n2. **Uruchomienie pada.** `NoSuchMethodError`: w programie jest `low 1.0`.\n3. **Drzewo wyjaśnia dlaczego.** Obie wersje są tak samo daleko, więc wygrała ta od biblioteki wpisanej wcześniej.\n4. **Zmiana kolejności wpisów „naprawia” program.** To przypadek. Następna osoba posortuje wpisy alfabetycznie i błąd wróci.\n5. **`dependencyManagement`.** Wpisujemy `low 2.0` jawnie. Kolejność przestaje mieć znaczenie.\n\nPunkt 4 jest częstą „poprawką” z internetu. Działa do pierwszego porządkowania pliku.', k: [
'=== low1/pom.xml ===', pom('low', '1.0', []),
'=== low1/src/main/java/shop/Low.java ===', 'package shop;\npublic class Low { public static String name() { return "low 1.0"; } }',
'=== low2/pom.xml ===', pom('low', '2.0', []),
'=== low2/src/main/java/shop/Low.java ===', 'package shop;\npublic class Low {\n    public static String name() { return "low 2.0"; }\n    public static String newName() { return "nowa metoda"; }\n}',
'=== high/pom.xml ===', pom('high', '1.0', [['low', '1.0']]),
'=== high/src/main/java/shop/High.java ===', 'package shop;\npublic class High { public static String text() { return "high widzi " + Low.name(); } }',
'=== other/pom.xml ===', pom('other', '1.0', [['low', '2.0']]),
'=== other/src/main/java/shop/Other.java ===', 'package shop;\npublic class Other { public static String text() { return "other: " + Low.newName(); } }',
'=== app/pom.xml ===', pom('app', '1.0', [['high', '1.0'], ['other', '1.0']]),
'=== app/src/main/java/shop/App.java ===', 'package shop;\npublic class App {\n    public static void main(String[] args) {\n        System.out.println(High.text());\n        System.out.println(Other.text());\n    }\n}',
'=== polecenia ===',
`for d in low1 low2 high other; do (cd $d && mvn -q install); done
cd app
mvn -q package dependency:copy-dependencies
java -cp "target/app-1.0.jar;target/dependency/*" shop.App       # błąd
# high widzi low 1.0
# Exception in thread "main" java.lang.NoSuchMethodError: 'java.lang.String shop.Low.newName()'
mvn dependency:tree -Dverbose
# [INFO] shop:app:jar:1.0
# [INFO] +- shop:high:jar:1.0:compile
# [INFO] |  \\- shop:low:jar:1.0:compile
# [INFO] \\- shop:other:jar:1.0:compile
# [INFO]    \\- (shop:low:jar:2.0:compile - omitted for conflict with 1.0)
sed -i 's/>high</>TMP</; s/>other</>high</; s/>TMP</>other</' pom.xml
mvn -q clean package dependency:copy-dependencies
java -cp "target/app-1.0.jar;target/dependency/*" shop.App
# high widzi low 2.0
# other: nowa metoda
sed -i 's/>high</>TMP</; s/>other</>high</; s/>TMP</>other</' pom.xml
sed -i 's|^    <dependencies>|    <dependencyManagement><dependencies><dependency><groupId>shop</groupId><artifactId>low</artifactId><version>2.0</version></dependency></dependencies></dependencyManagement>\\n    <dependencies>|' pom.xml
mvn -q clean package dependency:copy-dependencies
java -cp "target/app-1.0.jar;target/dependency/*" shop.App
# high widzi low 2.0
# other: nowa metoda`].join('\n').replace(/\\\\n/g, '\\n'),
    grafika: { plik: 'zakres-gdzie', svg: ['tabele', { title: 'Zakres i miejsca, w których biblioteka jest dostępna', alt: 'Tabela czterech zakresów. Compile jest dostępny w kodzie, w testach i przy uruchomieniu. Provided w kodzie i testach, ale nie przy uruchomieniu. Runtime w testach i przy uruchomieniu, ale nie w kodzie. Test tylko w testach.', note: 'Dobierz zakres do najwęższego miejsca, w którym biblioteka jest potrzebna.', tables: [{ name: 'Zakres (scope)', cols: ['zakres', 'kod', 'testy', 'uruchomienie', 'przykład'], rows: [['compile', 'tak', 'tak', 'tak', 'gson'], ['provided', 'tak', 'tak', 'nie', 'servlet-api'], ['runtime', 'nie', 'tak', 'tak', 'postgresql'], ['test', 'nie', 'tak', 'nie', 'junit']], cell: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,1': 'ok', '1,2': 'ok', '1,3': 'no', '2,1': 'no', '2,2': 'ok', '2,3': 'ok', '3,1': 'no', '3,2': 'ok', '3,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wersje pod kontrolą', t: 'Projekt korzysta z Jacksona i JUnit. Obie rodziny mają wiele części, więc ich wersje bierzemy z BOM-ów. Wtyczka enforcer pilnuje, żeby nikt tego nie zepsuł.\n\n1. **Dwa BOM-y.** W `dependencies` nie ma ani jednego numeru. Wszystkie części Jacksona mają tę samą wersję.\n2. **Zakresy.** JUnit jest tylko w testach. Przy `-DincludeScope=runtime` widać dokładnie to, co trafi do klienta.\n3. **Enforcer** sprawdza przy każdym budowaniu, czy każda biblioteka dostała wersję co najmniej taką, jakiej potrzebuje.\n4. **Psujemy zestaw.** Wpisujemy ręcznie starszy `jackson-core`. Budowanie zatrzymuje się, zanim ktokolwiek uruchomi program.\n\nReguła `requireUpperBoundDeps` odrzuca sytuację, w której ktoś dostał wersję niższą, niż potrzebuje. To właśnie ona kończy się potem `NoSuchMethodError`.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId>
    <artifactId>api</artifactId>
    <version>1.0</version>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>com.fasterxml.jackson</groupId><artifactId>jackson-bom</artifactId><version>2.18.3</version>
                <type>pom</type><scope>import</scope>
            </dependency>
            <dependency>
                <groupId>org.junit</groupId><artifactId>junit-bom</artifactId><version>5.12.2</version>
                <type>pom</type><scope>import</scope>
            </dependency>
        </dependencies>
    </dependencyManagement>
    <dependencies>
        <dependency><groupId>com.fasterxml.jackson.core</groupId><artifactId>jackson-databind</artifactId></dependency>
        <dependency><groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><scope>test</scope></dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-enforcer-plugin</artifactId>
                <version>3.6.1</version>
                <executions>
                    <execution>
                        <goals><goal>enforce</goal></goals>
                        <configuration><rules><requireUpperBoundDeps/></rules></configuration>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>
=== src/main/java/shop/Api.java ===
package shop;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;

public class Api {
    public static String json(String name, int price) throws Exception {
        return new ObjectMapper().writeValueAsString(new java.util.TreeMap<>(Map.of("name", name, "price", price)));
    }
}
=== src/test/java/shop/ApiTest.java ===
package shop;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class ApiTest {
    @Test void writesJson() throws Exception { assertEquals("{\"name\":\"kubek\",\"price\":20}", Api.json("kubek", 20)); }
}
=== polecenia ===
mvn package
# [INFO] Rule 0: org.apache.maven.enforcer.rules.dependency.RequireUpperBoundDeps passed
# [INFO] BUILD SUCCESS
mvn -q dependency:copy-dependencies -DincludeScope=runtime
ls target/dependency
# jackson-annotations-2.18.3.jar
# jackson-core-2.18.3.jar
# jackson-databind-2.18.3.jar
sed -i 's|^        <dependency><groupId>com.fasterxml.jackson.core|        <dependency><groupId>com.fasterxml.jackson.core</groupId><artifactId>jackson-core</artifactId><version>2.15.0</version></dependency>\n&|' pom.xml
mvn package                                 # błąd
# [INFO] BUILD FAILURE
# [ERROR] Require upper bound dependencies error for com.fasterxml.jackson.core:jackson-core:2.15.0 …` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Kompiluje się, a przy starcie `NoSuchMethodError`.** W drzewie wygrała starsza wersja. Zobacz `dependency:tree -Dverbose`.\n- **Po uporządkowaniu `pom.xml` program przestał działać.** O wersji decydowała kolejność wpisów.\n- **„package … does not exist” w kodzie, choć biblioteka jest wpisana.** Ma zakres `test` albo `runtime`.\n- **Program działa, dopóki nie usuniesz innej biblioteki.** Używasz klasy z biblioteki przechodniej. Wpisz ją u siebie.\n- **„Could not find artifact”.** Literówka w adresie, prywatne repozytorium albo brak sieci. Po poprawce dodaj `-U`.\n- **Dwa logi naraz i ostrzeżenie SLF4J.** Dwie biblioteki przyniosły dwie różne implementacje. Jedną wyklucz.\n- **U kolegi „system scope … does not exist”.** Ścieżka `systemPath` istnieje tylko u ciebie.\n- **W paczce jest JUnit.** Brakuje `<scope>test</scope>`.' },
];
