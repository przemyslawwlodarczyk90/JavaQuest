// 11/05 Classpath w Ancie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Classpath to lista miejsc, w których Java szuka klas. W Ancie układasz ją sam, osobno dla kompilacji i osobno dla uruchomienia. Większość „dziwnych” błędów w starych projektach to po prostu źle ułożona lista.\n\nPo tej lekcji będziesz umieć:\n\n- zbudować listę raz i używać jej w wielu zadaniach,\n- rozpoznać po nazwie błędu, czy brakuje klasy, czy jest w złej wersji,\n- sprawdzić, z którego pliku pochodzi klasa,\n- bezpiecznie podmienić bibliotekę.' },
    2: { t: '- `<path id="libs">`: lista z nazwą, do użycia w wielu miejscach.\n- `<fileset dir="lib" includes="*.jar"/>`: wszystkie JAR-y z katalogu.\n- `<pathelement location="build"/>`: jeden katalog lub jeden JAR.\n\nListę wskazujesz przez `classpathref="libs"` albo `<path refid="libs"/>`. Dzięki temu nową bibliotekę dopisujesz w jednym miejscu, a nie w pięciu zadaniach. Listy trzymaj na górze pliku, poza celami: wtedy widać je wszędzie.' },
    3: { t: 'Szukasz mleka i idziesz do sklepów po kolei. Bierzesz **pierwsze**, które znajdziesz, nawet jeśli w następnym jest świeższe. Java robi to samo: używa pierwszej klasy o danej nazwie i dalej nie szuka.\n\nGdy sklepu nie ma na liście, nie dostaniesz nic, choćby stał za rogiem. Tak samo Java nie zajrzy do katalogu `lib`, jeśli jej o nim nie powiesz.' },
    4: { t: 'Nazwa błędu mówi, gdzie szukać. Brak symbolu to sprawa kompilatora. Brak klasy w działaniu to druga lista. Brak metody oznacza, że klasa jest, ale nie ta, z którą kompilowano:' },
    5: { t: 'Kolejne listy budujesz z poprzednich. Do kompilacji trafia tylko to, czego używa kod. Do uruchomienia dochodzą twoje klasy i rzeczy potrzebne dopiero w działaniu, np. sterownik bazy:' },
    6: { t: '`java` nie wie, czego użył `javac`. Podaj listę w obu zadaniach. `fork="true"` uruchamia program w osobnej Javie, bez klas samego Anta, więc warunki są podobne do tych u klienta:' },
    7: { t: 'Wypisz ją i zapytaj, skąd pochodzi klasa. To szybsze niż zgadywanie i pokazuje od razu dwie częste pomyłki: brakujący katalog i starą wersję, która stoi wcześniej:' },
    8: { t: 'Jeśli w `lib` leżą `tool-1.0.jar` i `tool-2.0.jar`, wygrywa ta, która jest wcześniej. `fileset` nie obiecuje kolejności, więc na laptopie i na serwerze może być inaczej. Java nie ostrzeże o powtórce.\n\nRozwiązanie: tylko jedna wersja. Ustawianie kolejności ukrywa kłopot do następnej zmiany. Trzymaj też numer w nazwie pliku, bo przy samym `tool.jar` nikt nie zauważy podmiany.' },
    9: { t: '- Kod nie kompiluje się po `git pull`: ktoś dodał bibliotekę i nie wysłał JAR-a, albo ukrył go wpis `*.jar` w `.gitignore`.\n- Sterownik bazy działa u ciebie, a na serwerze go brak.\n- Biblioteka A potrzebuje biblioteki B, o której nikt nie wiedział.\n- Maven i Gradle robią to samo, tylko listę układają za ciebie.' },
    10: { t: '- Literówka w `pathelement location` **nie daje błędu**. Brakujące miejsce jest po cichu pomijane.\n- Sam katalog `lib` na liście nie wystarczy. Katalog oznacza pliki `.class`, a JAR-y trzeba wskazać.\n- Po podmianie JAR-a `javac` nie skompiluje twoich klas ponownie, bo ich źródła się nie zmieniły.\n- Nawet zmiana wyniku metody z `int` na `long` wymaga nowej kompilacji.\n- „Could not initialize class” to też NoClassDefFoundError, ale JAR jest na miejscu. Zawiódł kod w `static`.' },
    11: { t: 'Skompiluje się, a potem zgłosi NoClassDefFoundError. Kompilator widział bibliotekę, ale nie włożył jej do twoich klas, zapisał tylko nazwę. Druga linia zna wyłącznie katalog `build`:' },
    12: { t: '`dependset` usuwa klasy starsze niż biblioteki, więc `javac` zbuduje je od nowa. Niezgodność wyjdzie wtedy jako zwykły błąd kompilacji, z numerem linii, a nie jako awaria u klienta:' },
    13: { t: '- Po każdej zmianie w `lib`: zbuduj od zera i uruchom testy. Kompilator sprawdzi nazwy i typy, a testy to, czy metoda nadal robi to samo.\n- Gdy biblioteka przychodzi z serwera, np. API serwletów z Tomcata: nie wkładaj jej drugi raz.\n- Przed wydaniem: uruchom gotową paczkę w pustym katalogu.\n- Gdy bibliotek jest kilkanaście: użyj Ivy, Mavena lub Gradle.' },
    14: { t: '- Nazwij listy przez `path id` i używaj ich w `javac` oraz `java`.\n- Trzymaj jedną wersję każdej biblioteki, z numerem w nazwie.\n- Po podmianie JAR-a buduj od zera.\n- Przy błędzie najpierw przeczytaj jego nazwę, a potem wypisz classpath i sprawdź, skąd jest klasa.' },
  },
  o: {
    7: { D: 'Dodaje biblioteki do gotowego JAR' },
    9: { C: 'Dodać fork="true" w zadaniu java', D: 'Usunąć katalog build' },
    10: { C: 'Metoda jest prywatna' },
    11: { C: 'Z większego pliku' },
    12: { A: 'Serwer ma za mało pamięci', B: 'Linux nie czyta dwóch JAR-ów naraz', D: 'Serwer pobrał nowszą wersję z sieci' },
    13: { A: 'Atrybutu srcdir', C: 'Pliku App.java', D: 'Pełnej nazwy z końcówką .class' },
    14: { A: 'Tylko do kompilacji', B: 'Do niczego, bo JDK ma go w sobie', C: 'Do kompilacji i uruchomienia' },
    16: { A: 'JAR jest uszkodzony', B: 'Ant nie widzi zmian w lib', D: 'Trzeba najpierw zmienić build.xml' },
    18: { C: 'Nic, bo A zawiera w sobie B' },
    20: { A: 'Czy klasa ma import', B: 'Czy Driver jest publiczny', D: 'Czy javac zgłosił ostrzeżenie' },
    21: { D: 'W wersji Javy' },
    22: { A: 'JAR musi leżeć w build', B: 'Katalogi trzeba rozdzielić przecinkiem', C: 'JAR-y podaje się opcją -jar' },
    24: { A: 'location działa tylko dla katalogów', B: 'path sprawdza, czy plik istnieje' },
    25: { A: 'Żeby kompilować szybciej', C: 'Żeby wyłączyć ostrzeżenia kompilatora', D: 'Żeby Ant użył innego JDK' },
    26: { A: 'Zadaniem available', B: 'Poleceniem ant -p', C: 'Zadaniem dependset' },
    27: { B: 'getClass().getPackageName()', C: 'getClass().getFields()', D: 'System.getProperty("java.home")' },
    29: { A: 'Kompilacja potrwa dłużej', C: 'Testy przestaną widzieć JUnit', D: 'Ant zgłosi powtórzoną bibliotekę' },
    30: { A: 'Tylko JUnit', B: 'Klasy testów i JUnit', C: 'Klasy programu i katalog src' },
    31: { B: 'Do WEB-INF/lib', C: 'Na wszystkie listy i do paczki', D: 'Do lib/runtime' },
    33: { A: 'Java wymaga numeru', C: 'fileset ustawia wtedy dobrą kolejność', D: 'Java wybierze wtedy nowszą' },
    34: { A: 'Git zmienił pliki class', B: 'Masz inną wersję Anta', C: 'Twój build jest za stary i wystarczy jeszcze raz ant compile' },
    35: { B: 'Porównać rozmiary plików', C: 'Porównać daty plików', D: 'Porównać nazwy plików JAR' },
    37: { A: 'Kompilator', C: 'Ant przy pakowaniu', D: 'Testy uruchamiane z Anta' },
    42: { A: 'Bo javac nie zagląda do bibliotek', B: 'Bo sprawdza tylko klasy publiczne', C: 'Bo pomija metody bez parametrów' },
    43: { D: 'Program zawsze zgłosi błąd przy starcie' },
    44: { A: 'Ukrywanie jej komunikatów w logu', B: 'Kompresja plików JAR', D: 'Usuwanie nieużywanych klas' },
    45: { C: 'W manifeście programu', D: 'W dependset' },
    46: { A: 'Gdy jest tylko jeden JAR', B: 'Gdy JAR-y są w podkatalogach', C: 'Nigdy, fileset układa je dobrze' },
    47: { B: 'jdeps nie znalazł klas do sprawdzenia', C: 'Nie ma powtórzonych klas', D: 'Brakuje bibliotek, ale tylko pośrednich' },
    49: { A: 'W osobnej Javie', C: 'W Javie wskazanej w PATH', D: 'W osobnym wątku systemu' },
    50: { A: 'Zmienna JAVA_HOME', B: 'Krótsze nazwy klas', C: 'fork="false"' },
    52: { A: 'Tak, wygrywa kolejność alfabetyczna', B: 'Tak, najpierw muszą być największe', D: 'Nie, bo Java sortuje je sama' },
    54: { A: 'Klasa ma dwa konstruktory', B: 'Klasa zmieniła wersję w czasie działania', C: 'Klasa jest abstrakcyjna' },
    55: { C: 'ClassNotFoundException', D: 'IllegalAccessError' },
    56: { A: 'Brakuje praw do pliku JAR', B: 'Klasa zmieniła pakiet', D: 'Metoda ma inny typ wyniku' },
    57: { A: 'Klasa abstrakcyjna ma konstruktor', C: 'Zapomniano słowa abstract', D: 'Klasa dziedziczy po dwóch klasach' },
    59: { B: 'Naprawia uszkodzone JAR-y', C: 'Pobiera brakujące wersje', D: 'Usuwa powtórzone klasy' },
    60: { B: 'W całym projekcie' },
    61: { C: 'Nie, Git nie zapisuje plików binarnych', D: 'Tak, aktualizacje robią się same' },
    62: { A: 'Z pierwszej strony w wyszukiwarce', B: 'Z paczki innego programu', C: 'Od kolegi, przez komunikator' },
    63: { B: 'Z ostrzeżeń kompilatora', C: 'Z manifestu biblioteki', D: 'Z raportu testów' },
    64: { A: 'Zostawić, nieużywany plik nie szkodzi', B: 'Zmienić jej nazwę na old', D: 'Przenieść ją na koniec listy' },
    65: { A: 'Zmienić kod klasy Tool', C: 'Przebudować swój projekt od zera', D: 'Dopisać wersję 2.0 na końcu listy' },
    66: { A: 'Wersje pluginów IDE', B: 'Liczbę plików java', C: 'Kodowanie źródeł' },
    67: { B: 'java -version', C: 'javac -verbose', D: 'jar --list' },
    68: { A: 'W nazwie każdego zadania', B: 'W komentarzu w kodzie Javy', D: 'W manifeście programu' },
    70: { C: 'Kod źródłowy core' },
    71: { B: 'Jest wolniejszy od classpath', C: 'Wymaga praw administratora', D: 'Działa tylko z Mavenem' },
    72: { A: 'Java nigdy jej nie czyta', B: 'Zastępuje listę podaną przez -cp', D: 'Działa tylko przy kompilacji' },
    73: { A: 'Niczym, to nowsza nazwa', C: 'Classpath działa tylko w testach', D: 'Module path nie przyjmuje JAR-ów' },
    74: { A: 'Trzeba podać każdą bibliotekę', B: 'Trzeba skopiować katalog lib', C: 'Trzeba rozpakować JAR przed startem' },
    75: { B: 'Dołącza B do środka A', C: 'Pobiera wszystkie biblioteki tego autora', D: 'Zgaduje na podstawie importów w kodzie' },
    76: { A: 'Test sprawdzał inną metodę', B: 'Produkcja ma nowszą Javę', D: 'Test działał bez fork' },
    77: { D: 'Programista, wysyłając brakujący plik' },
    78: { A: 'srcdir="src" w kompilacji testów', B: 'fork="true"', C: 'Katalog src do classpath testów' },
    79: { B: 'Base jest prywatna', C: 'Base ma błąd składni', D: 'Base jest w innym pakiecie' },
    80: { A: 'Biblioteki testowe', B: 'Największa biblioteka', D: 'Katalog src' },
    81: { A: 'javac usunie z niego pliki', C: 'Klasy skompilują się dwa razy', D: 'Ant zgłosi powtórzone miejsce' },
    83: { C: 'Java wczyta klasę bez pakietu' },
    84: { A: 'Wszystkie przy starcie', B: 'Przy imporcie w kodzie', D: 'Po otwarciu pliku JAR' },
    85: { A: 'Zbudować program od zera', C: 'Sprawdzić, czy się kompiluje', D: 'Zmienić kolejność JAR-ów' },
    86: { A: 'Pierwszy dotyczy JAR-ów, drugi katalogów', B: 'Pierwszy to błąd kompilacji, drugi działania', C: 'Niczym, to synonimy' },
    87: { B: 'Zbyt duży plik JAR', C: 'JAR bez manifestu', D: 'JAR z bibliotekami w środku' },
    88: { A: 'Pełna lista w każdym zadaniu', B: 'Pełne ścieżki z dysku', D: 'Zmienna CLASSPATH' },
    89: { A: 'Nigdy nie zadziała', C: 'Lista powstanie dwa razy' , D: 'Zadziała zawsze, listy są wspólne' },
    90: { A: 'Nie, lista powstaje przy czytaniu pliku', B: 'Nie, fileset widzi tylko pliki z Git', C: 'Tak, bo Ant co chwilę odświeża listy' },
    91: { B: 'Datę pobrania', C: 'Rozmiar pliku', D: 'Nic, nazwa wystarczy' },
    92: { A: 'Umówić się na wspólne wersje', B: 'Kopiować katalog lib raz w tygodniu', D: 'Usunąć numery z nazw plików' },
    93: { A: 'System operacyjny klienta', C: 'Czy kod się kompiluje od zera', D: 'Kolejność bibliotek w build.xml' },
    94: { A: 'Linux nie zna gwiazdki', B: 'Brakuje kropki na liście', C: 'Gwiazdka nie obejmuje JAR-ów' },
    95: { B: 'Program działa dwa razy', C: 'Ant dopisuje brakujące JAR-y', D: 'Java pokazuje wtedy pełny classpath' },
    96: { A: 'Dodać brakujący import', B: 'Dodać try i catch', D: 'Sprawdzić, czy JAR jest na liście' },
    97: { A: 'Żeby budować szybciej', C: 'Bo Ant nie nadpisuje plików JAR', D: 'Żeby pobrać najnowsze biblioteki' },
    98: { A: 'Nowa nazwa pliku i commit', B: 'Kompilacja bez błędów', C: 'Zmiana kolejności i ponowny start' },
    100: { A: 'Classpath wystarczy ustawić raz, w zmiennej środowiskowej', B: 'Zostaw stare wersje w lib, bo któraś zawsze zadziała', D: 'Jeśli kod się kompiluje, classpath na pewno jest dobry' },
  },
  w: {
    1: 'Wzorzec *.jar przepuszcza tylko JAR-y, a flattenmapper zostawia same nazwy plików. Bez wzorca na listę trafiłby także opis.txt.',
    2: 'pathelement zachowuje twoją kolejność i nic nie sortuje. Dlatego wiadomo, która klasa wygra. Przy fileset takiej pewności nie ma.',
    3: 'Pojedyncza gwiazdka nie wchodzi do podkatalogu db. Trzeba by napisać **/*.jar. Ant nie ostrzega o pominiętym pliku, więc brak wyjdzie później.',
    4: 'Brakujące miejsce na classpath nie jest błędem. Kłopot zobaczysz dopiero przy pierwszej brakującej klasie, daleko od literówki, która go wywołała.',
    5: 'Ant usuwa powtórzone miejsca. Nie wykryje jednak tej samej klasy w dwóch różnych plikach, bo do środka JAR-ów nie zagląda.',
    6: 'excludes działa po includes i usuwa źródła, bo programowi nie są potrzebne. Są tam pliki .java dla IDE, a nie klasy do uruchomienia.',
    7: 'Potem wystarczy classpathref="libs" w dowolnym zadaniu. Lista niczego nie kopiuje ani nie pobiera: to rola copy oraz Ivy lub Mavena.',
    8: 'javac widział Tool, więc kod jest dobry. java dostaje osobną listę i tam zabrakło biblioteki. Zły import zatrzymałby już kompilację.',
    9: 'To błąd kompilacji, więc liczy się tylko to, co widzi javac. Może też brakować importu. Ustawienia zadania java nie mają tu znaczenia.',
    10: 'Literówkę złapałby kompilator, a brak klasy ma inną nazwę błędu. Program działa z inną wersją niż ta, z którą był kompilowany.',
    11: 'Java kończy szukanie po pierwszym trafieniu. Numeru wersji ani daty nie sprawdza. Drugi plik jest dla niej niewidoczny, i to bez ostrzeżenia.',
    12: 'Kolejność plików z fileset zależy od systemu. Usuń starą wersję, zamiast ustawiać kolejność, bo ten sam kłopot wróci przy następnej zmianie.',
    13: 'Twoje własne klasy też trzeba wskazać. Same biblioteki nie wystarczą. Dopisz <pathelement location="build"/> do listy uruchomienia.',
    14: 'Kod zna interfejsy z JDK, więc kompilator sterownika nie szuka. Odnajduje się on dopiero przy łączeniu z bazą i wtedy musi być na liście.',
    15: 'W pliku class zapisano „count zwraca int”. Bez kompilacji dostaniesz NoSuchMethodError, choć w kodzie nic nie wygląda źle.',
    16: 'Pliki .java się nie zmieniły, więc według dat nie ma nic do roboty. Pomoże clean albo dependset z katalogiem lib.',
    17: 'Gdy JAR jest nowszy, znikają stare klasy, a javac tworzy je od nowa. To mniejsze sprzątanie niż clean, bo rusza tylko nieaktualne pliki.',
    18: 'Ant nie wie, czego potrzebuje A, a zwykły JAR nie ma w sobie innych bibliotek. Maven i Gradle czytają to z opisu biblioteki.',
    19: 'Kompilator musi zobaczyć klasę nadrzędną, żeby znać metody. Wtedy pisze „cannot access”. Do środka metod z A nie zagląda, bo są już gotowe.',
    20: 'Nazwa jest zwykłym tekstem, więc kompilator jej nie sprawdza i import nic nie zmieni. Częsta pomyłka to brak pakietu albo stara nazwa klasy.',
    21: 'Klasa jest, ale jej start się nie udał. Wyżej w logu będzie ExceptionInInitializerError z prawdziwą przyczyną, np. brakiem pliku ustawień.',
    22: 'JAR trzeba podać z nazwy albo napisać lib/*. Gwiazdka obejmuje tylko JAR-y, a sam katalog tylko klasy. To dwa różne zapisy.',
    23: 'W Linuksie i macOS jest dwukropek, bo w Windows należy on do nazwy dysku. W Ancie możesz pisać oba, a on zamieni je na właściwy.',
    24: 'W path rozdzielasz miejsca dwukropkiem lub średnikiem. Do jednego pliku wybierz location. Istnienia pliku nie sprawdza żaden z nich.',
    25: 'Inaczej kod może się skompilować u ciebie, a u klienta zabraknie bibliotek Anta. Ant ostrzega, gdy tego atrybutu nie ma.',
    26: 'Zapisuje pełny adres klasy do właściwości. Gdy jej nie ma, właściwość zostaje nieustawiona. available powie tylko „jest” albo „nie ma”.',
    27: 'Dla klas z samej Javy getCodeSource zwraca null. Pomaga też java -verbose:class, gdy nie możesz zmienić kodu programu.',
    28: 'Zamienia listę na tekst w podanej postaci. Długi classpath łatwiej tak przeczytać. Miejsca, które nie istnieją, też mogą być na wydruku.',
    29: 'Wystarczy, że IDE podpowie zły import. Klient dostanie wtedy program, który bez JUnit nie wystartuje. Trzymaj go tylko na liście testów.',
    30: 'Test uruchamia program, a ten potrzebuje swoich bibliotek. JUnit też jest wśród nich. Kod źródłowy nic tu nie daje, bo Java czyta klasy.',
    31: 'Serwer ma własną wersję. Druga w aplikacji prowadzi do konfliktów klas, np. „nie można rzutować” na klasę o tej samej nazwie.',
    32: 'Typowy przykład to sterownik bazy. W Gradle nazywa się to runtimeOnly. provided działa odwrotnie: jest przy kompilacji, a potem daje ją serwer.',
    33: 'Przy tool.jar nikt nie wie, co leży w środku. Wtedy pozostaje manifest. Java numeru nie czyta, więc kolejności to nie zmieni.',
    34: 'Sprawdź git status u kolegi oraz .gitignore. Wpis *.jar mógł ukryć bibliotekę, a wtedy Git nawet o niej nie wspomni.',
    35: 'Połącz listy, posortuj i wypisz powtórzenia, np. przez sort | uniq -d. Nazwa pliku nie wystarczy, bo klasa może siedzieć w większym JAR-ze.',
    36: 'Klient nie ma build.xml. Uruchamia java -jar, a Java czyta manifest. Dlatego obie listy muszą się zgadzać i obie trzeba sprawdzić.',
    37: 'U ciebie wszystko działa z lib, także testy. Dlatego paczkę uruchamia się w pustym katalogu, zanim trafi do kogoś innego.',
    38: 'Obie listy zostają połączone. Czytelniej zapisać je w jednym elemencie classpath, bo wtedy od razu widać kolejność.',
    39: 'Literówka w nazwie listy jest błędem i zatrzymuje budowanie. Literówka w location już nie. Dlatego z tych dwóch groźniejsza jest druga.',
    40: 'Ostatnia liczba zwykle oznacza same poprawki, a pierwsza duże zmiany. To umowa, a nie gwarancja, więc testy i tak uruchom.',
    41: 'clean ujawnia błędy kompilacji, a testy zmiany w działaniu. Bez clean stare klasy ukryją niezgodność aż do uruchomienia u klienta.',
    42: 'Kompilator sprawdza nazwy i typy. Zmianę wyniku, np. inne zaokrąglenie, złapie dopiero test. Dlatego sama kompilacja to za mało.',
    43: 'Java nie rozróżnia, kto prosi o klasę. Zwykle wybiera się nowszą wersję i sprawdza testami. Czasem trzeba podnieść też A.',
    44: 'Dzięki innej nazwie pakietu dwie wersje mogą działać obok siebie. To ostateczność: plik rośnie, a poprawek bezpieczeństwa trzeba pilnować samemu.',
    45: 'To wygoda, ale i ryzyko: przypadkowy plik też wejdzie na listę. Pamiętaj, że gotowa paczka i manifest to osobne sprawy.',
    46: 'Zwykle to znak, że gdzieś są duplikaty. Najpierw spróbuj je usunąć. Podkatalogi obsłuży zwykły wzorzec **/*.jar.',
    47: 'jdeps nie zobaczy jednak nazw podanych tekstem w Class.forName. Powtórzonych klas też nie szuka, więc to tylko jedno z kilku sprawdzeń.',
    48: 'Taka nazwa to zwykły tekst, a jdeps czyta powiązania zapisane w klasach. Dlatego sterowniki trzeba sprawdzać, uruchamiając program.',
    49: 'Program i Ant dzielą wtedy pamięć i ustawienia, a System.exit może zakończyć oba. fork="true" daje czyste środowisko.',
    50: 'Java 9+ czyta opcje z pliku, więc polecenie zostaje krótkie. Można też użyć lib/*, które Java sama rozwinie już po starcie.',
    51: 'Spacja wymaga cudzysłowów, a w nich ukośnik wsteczny ma specjalne znaczenie. Zwykły / działa też w Windows, więc jest najprostszy.',
    52: 'Wyjątek to pliki o tych samych nazwach, np. log4j2.xml lub config.properties. Dla nich nadal wygrywa pierwsze miejsce na liście.',
    53: 'Dlatego pliki biblioteki powinny leżeć w jej pakiecie. Java o powtórce nie powie, a jedna z bibliotek dostanie cudze ustawienia. Wszystkie zwróci getResources.',
    54: 'Dla Javy klasa to nazwa i ten, kto ją wczytał. Typowe na serwerach, gdy ten sam JAR jest w aplikacji i w katalogu serwera.',
    55: 'Starsza Java nie czyta nowszych plików class. Podnieś Javę albo weź inną wersję biblioteki. Klasa jest na miejscu, więc nie szukaj braków.',
    56: 'Kompilator by to zatrzymał, więc to kolejny znak, że kompilowano z inną wersją niż ta, która działa. Zmiana typu wyniku dałaby NoSuchMethodError.',
    57: 'Interfejs dostał nową metodę, a implementacja z drugiego JAR-a jej nie ma. Podnieś obie biblioteki do pasujących do siebie wersji.',
    58: 'Wszystkie należą do IncompatibleClassChangeError. javac ich nie zobaczy, bo pojawiają się po podmianie. Sprawdź wersje i zbuduj od zera.',
    59: 'Nowa osoba widzi „brakuje klasy X, sprawdź lib”, a nie długi ślad błędu. Cel niczego nie naprawia, tylko oszczędza czas na szukanie.',
    60: 'Twoich bibliotek tam nie ma, więc wynik będzie mylący: Ant powie „brak”, choć plik leży w lib. Podaj classpathref.',
    61: 'Cena to duże repozytorium i ręczne aktualizacje, także tych z lukami. Dlatego powstały menedżery bibliotek, które w Git trzymają tylko numery.',
    62: 'JAR to program i ma twoje uprawnienia. Obcy plik może zrobić wszystko to, co ty. Suma wykryje też zwykłe uszkodzenie przy pobieraniu.',
    63: 'Ma też zadanie dla Anta. Uruchamiaj go regularnie, bo luki odkrywa się po czasie: biblioteka bez zmian może jutro trafić na listę.',
    64: 'Mniej plików to mniej luk i konfliktów. Sprawdź też, czy nie jest ładowana po nazwie, bo tego kompilator nie zauważy.',
    65: 'Stara wersja jest wcześniej na liście, więc dopisanie nowej na końcu nic nie da. Mogła przyjść z serwera albo z większego JAR-a.',
    66: 'IDE ma własną konfigurację i samo dodaje to, co znajdzie w projekcie. Wypisz classpath przez pathconvert i porównaj linia po linii.',
    67: 'Wynik jest długi, więc przefiltruj go po nazwie klasy. Zobaczysz pełną ścieżkę pliku, a to od razu zdradza starą wersję.',
    68: 'location="lib/tool-${tool.version}.jar" weźmie numer stamtąd. Zmiana to jedna linia, dobrze widoczna w historii Git.',
    69: 'Nieznana właściwość zostaje zwykłym tekstem. Takiego pliku nie ma, a Ant po cichu go pominie. Sprawdź wartość wcześniej przez fail unless.',
    70: 'Inaczej program zgłosi brak klas przy pierwszym użyciu core. Najwygodniej wczytać listę z core przez refid, zamiast przepisywać ją ręcznie.',
    71: 'Katalog lib/ext zniknął w Javie 9. Używaj zwykłego classpath. W starym projekcie taki zapis to częsty powód awarii po zmianie Javy.',
    72: 'Program działa tylko na jednym komputerze i nikt nie wie dlaczego. Podawaj -cp jawnie: wtedy zmienna jest pomijana.',
    73: 'Przy modułach brak zależności wychodzi już przy starcie, a nie po tygodniu. JAR-y działają na obu listach. Większość projektów używa classpath.',
    74: 'Biblioteki leżą w BOOT-INF/lib, a specjalny program startowy je odnajduje. Zwykła Java nie umie czytać JAR-a w środku JAR-a.',
    75: 'To zależności przechodnie: opis A mówi, że potrzebne jest B w danej wersji. W zwykłym Ancie szukasz ich sam, błąd po błędzie.',
    76: 'Porównaj listy test.path i run.path. Pomaga też uruchomienie gotowej paczki, bo test korzysta z listy z build.xml, a nie z tej u klienta.',
    77: 'Poprawka w budowaniu działa dla wszystkich i na zawsze. Ręczna zniknie przy następnej wersji, a nikt nie będzie pamiętał, co dodano.',
    78: 'Test jest osobną kompilacją, więc program jest dla niego zwykłą biblioteką. Katalog src nie pomoże: potrzebne są gotowe klasy.',
    79: 'Twój kod nie wspomina o Base, ale używana klasa po niej dziedziczy. Znajdź, z której biblioteki pochodzi, i dodaj ją do listy kompilacji.',
    80: 'Twoje pliki, np. log4j2.xml, wygrywają wtedy z plikami z bibliotek. Rozmiar nie ma znaczenia, a src w ogóle nie powinien tu być.',
    81: 'Potrzebne są klasy z build. Czasem src działa, bo leżą tam zasoby, i to ukrywa brak kopiowania. U klienta katalogu src już nie będzie.',
    82: 'Wskazujesz katalog, od którego zaczynają się pakiety. Resztę Java dolicza z nazwy klasy: shop.Tool to shop/Tool.class.',
    83: 'Szuka build/shop/shop/Tool.class. Sama nazwa Tool też zawiedzie, bo klasa ma w środku zapisany pakiet. Popraw listę, a nie nazwę.',
    84: 'Import niczego nie wczytuje. Dlatego brak biblioteki może wyjść dopiero po tygodniu, w rzadko używanej funkcji, np. w raporcie rocznym.',
    85: 'Test sprawdza działanie, a jdeps połączenia między klasami. Kompilacja nie wystarczy, bo korzysta z innej listy niż gotowy program.',
    86: 'Pierwszy to wyjątek, który musisz obsłużyć. Drugi to Error zgłaszany przez samą Javę. Dodaj przykłady: Class.forName i usunięty JAR.',
    87: 'Podaj przykład: dwie wersje jednej biblioteki i NoSuchMethodError. Potem lekarstwo: jedna wersja i narzędzie, które pilnuje listy.',
    88: 'Zmieniasz jedno miejsce, a javac, testy i java korzystają z tej samej listy. Kopie w wielu zadaniach prędzej czy później się rozjadą.',
    89: 'Lista powstaje dopiero, gdy Ant wykona ten cel. Najprościej trzymać listy na górze pliku, poza celami, i nie myśleć o kolejności.',
    90: 'Zawartość jest odczytywana przy pierwszym użyciu i może zostać zapamiętana. Gdy ktoś użył listy przed pobraniem JAR-a, zostanie stara.',
    91: 'Inaczej za rok nikt nie odważy się jej zaktualizować. Bez opisu zmiany nie wiadomo, czy nowa wersja zawiera już tę poprawkę.',
    92: 'To robi Ivy (ivy.xml), Maven (pom.xml) i Gradle. Umowa ustna działa do pierwszego urlopu, a numer w Git widzi każdy, także serwer CI.',
    93: 'jar --list, katalog lib oraz dokładne polecenie java klienta. Kod jest dobry, skoro u ciebie działa, więc różnica leży w dostawie.',
    94: 'Java dostała kilka osobnych argumentów i drugi JAR uznała za nazwę klasy. Pisz "lib/*" w cudzysłowach, a gwiazdka trafi do Javy.',
    95: 'Środowisko przypomina wtedy to u klienta. Bez fork klasa mogłaby się znaleźć tylko dlatego, że Ant sam z niej korzysta.',
    96: 'whichresource lub getCodeSource wskaże plik. Potem clean i jedna wersja biblioteki. Import i try niczego nie zmienią, bo klasa przecież jest.',
    97: 'Wtedy na classpath jest dokładnie to, co wynika z repozytorium. Trwa to dłużej, ale tu ważniejsza jest pewność niż szybkość.',
    98: 'Kilka minut, a chroni przed większością błędów z tej lekcji. Sama udana kompilacja nie powie, czy klient dostanie właściwy plik.',
    99: 'Właśnie dlatego kompilacja może się udać, a uruchomienie nie. Brakujące miejsce Ant pomija po cichu, a Java bierze pierwszą klasę, nie najnowszą.',
    100: 'Te same zasady działają w Mavenie i Gradle, gdzie listę układa narzędzie. Błędy mają te same nazwy, więc ta wiedza zostaje z tobą.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: ten sam program, cztery listy', t: 'Program używa biblioteki `Tool` w wersji 2.0. Kompilujemy go raz, a potem uruchamiamy z różnymi listami. Listę podajesz z polecenia przez `-Dcp=…`. Załóż pliki w pustym katalogu i wpisuj polecenia po kolei. Pod każdym są najważniejsze linie wyniku.\n\n1. **Dobra wersja.** Program działa, a `where` mówi, z którego pliku pochodzi klasa.\n2. **Stara wersja.** Klasa `Tool` jest, ale metody `hello` w niej nie ma: `NoSuchMethodError`. Ta nazwa zawsze znaczy „inna wersja niż przy kompilacji”.\n3. **Obie wersje, stara pierwsza.** Ten sam błąd, choć dobra wersja też jest na liście. Java nie szuka dalej.\n4. **Literówka w nazwie pliku.** Ant nie ostrzega o brakującym miejscu. Dostajesz `NoClassDefFoundError`, jakby biblioteki nigdy nie było.\n\nW punktach 2 i 3 nie pomoże dopisanie nowej biblioteki na końcu listy. Trzeba usunąć starą.', k: String.raw`=== tool/v1/Tool.java ===
package tool;
public class Tool {
    public static String version() { return "1.0"; }
}
=== tool/v2/Tool.java ===
package tool;
public class Tool {
    public static String version() { return "2.0"; }
    public static String hello() { return "Dzien dobry"; }
}
=== src/Main.java ===
public class Main {
    public static void main(String[] args) {
        System.out.println(tool.Tool.hello() + ", Tool " + tool.Tool.version());
    }
}
=== build.xml ===
<project default="start">
    <target name="build">
        <mkdir dir="tmp/v1"/><mkdir dir="tmp/v2"/><mkdir dir="classes"/>
        <javac srcdir="tool/v1" destdir="tmp/v1" includeantruntime="false"/>
        <javac srcdir="tool/v2" destdir="tmp/v2" includeantruntime="false"/>
        <jar destfile="lib/tool-1.0.jar" basedir="tmp/v1"/>
        <jar destfile="lib/tool-2.0.jar" basedir="tmp/v2"/>
        <javac srcdir="src" destdir="classes" classpath="lib/tool-2.0.jar" includeantruntime="false"/>
    </target>
    <target name="start">
        <whichresource class="tool.Tool" property="where" classpath="${D}{cp}"/>
        <echo>Tool pochodzi z: ${D}{where}</echo>
        <java classname="Main" classpath="classes;${D}{cp}" fork="true" failonerror="true"/>
    </target>
</project>
=== polecenia ===
ant build
# BUILD SUCCESSFUL
ant "-Dcp=lib/tool-2.0.jar"
# [echo] Tool pochodzi z: …
# [java] Dzien dobry, Tool 2.0
# BUILD SUCCESSFUL
ant "-Dcp=lib/tool-1.0.jar"                       # błąd
# [java] Exception in thread "main" java.lang.NoSuchMethodError: 'java.lang.String tool.Tool.hello()'
# BUILD FAILED
ant "-Dcp=lib/tool-1.0.jar;lib/tool-2.0.jar"      # błąd
# [java] Exception in thread "main" java.lang.NoSuchMethodError: 'java.lang.String tool.Tool.hello()'
# BUILD FAILED
ant "-Dcp=lib/tol-2.0.jar"                        # błąd
# [echo] Tool pochodzi z: ${D}{where}
# [java] Exception in thread "main" java.lang.NoClassDefFoundError: tool/Tool
# BUILD FAILED`,
    grafika: { plik: 'lista-a-wynik', svg: ['tabele', { title: 'Lista na classpath i wynik', alt: 'Tabela pięciu list dla programu skompilowanego z Tool 2.0. Sama wersja 2.0 działa. Sama 1.0 oraz 1.0 przed 2.0 dają NoSuchMethodError. Wersja 2.0 przed 1.0 działa przypadkiem. Brak pliku daje NoClassDefFoundError.', note: 'Liczy się pierwszy plik z daną klasą. Reszty Java nie czyta.', tables: [{ name: 'Program skompilowany z Tool 2.0', cols: ['na liście', 'wczytana klasa', 'wynik'], rows: [['2.0', '2.0', 'działa'], ['1.0', '1.0', 'NoSuchMethodError'], ['1.0, 2.0', '1.0', 'NoSuchMethodError'], ['2.0, 1.0', '2.0', 'działa przypadkiem'], ['literówka w nazwie', 'żadna', 'NoClassDefFoundError']], cell: { '0,2': 'ok', '1,2': 'no', '2,2': 'no', '3,2': 'host', '4,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: podmiana biblioteki bez niespodzianek', t: 'Biblioteka zmienia wynik metody z `int` na `long`. W kodzie programu nie trzeba poprawiać niczego, a mimo to stara klasa przestaje działać. Zobacz, jak temu zapobiec.\n\n1. **Trzy listy.** `compile.path` do kompilacji, `run.path` do uruchomienia. Sterownik z `lib/runtime` jest potrzebny dopiero w działaniu.\n2. **`show`** wypisuje listę, po jednym wpisie w wierszu. Zacznij od niego każde szukanie błędu.\n3. **Podmieniamy bibliotekę.** Cel `lib` buduje nową wersję pod tą samą nazwą pliku. Dwie sekundy przerwy są po to, żeby daty plików się różniły.\n4. **Zwykła kompilacja nic nie robi.** Źródła `Main` się nie zmieniły, więc `javac` go pomija. W klasie nadal jest zapisane „metoda oddaje int”. Program pada.\n5. **`dependset`** widzi, że biblioteka jest nowsza niż klasy, i je usuwa. `javac` buduje je od nowa i wszystko działa.\n\nTen sam błąd zdarza się na serwerze, gdy ktoś podmieni jeden plik w `lib` bez budowania programu.', k: String.raw`=== tool/Tool.java ===
package tool;
public class Tool {
    public static int price() { return 20; }
}
=== driver/Driver.java ===
package driver;
public class Driver { public String toString() { return "sterownik gotowy"; } }
=== src/Main.java ===
public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println("cena " + tool.Tool.price());
        System.out.println(Class.forName("driver.Driver").getDeclaredConstructor().newInstance());
    }
}
=== build.xml ===
<project default="start">
    <path id="compile.path">
        <fileset dir="lib/compile" includes="*.jar"/>
    </path>
    <path id="run.path">
        <pathelement location="classes"/>
        <path refid="compile.path"/>
        <fileset dir="lib/runtime" includes="*.jar"/>
    </path>

    <target name="lib">
        <delete dir="tmp"/>
        <mkdir dir="tmp/tool"/><mkdir dir="tmp/driver"/>
        <javac srcdir="tool" destdir="tmp/tool" includeantruntime="false"/>
        <javac srcdir="driver" destdir="tmp/driver" includeantruntime="false"/>
        <jar destfile="lib/compile/tool.jar" basedir="tmp/tool"/>
        <jar destfile="lib/runtime/driver.jar" basedir="tmp/driver"/>
    </target>
    <target name="show">
        <pathconvert property="text" refid="run.path" pathsep="${D}{line.separator}">
            <map from="${D}{basedir}" to="."/>
        </pathconvert>
        <echo>${D}{text}</echo>
    </target>
    <target name="compile">
        <mkdir dir="classes"/>
        <javac srcdir="src" destdir="classes" classpathref="compile.path" includeantruntime="false"/>
    </target>
    <target name="fresh">
        <dependset>
            <srcfileset dir="lib/compile" includes="*.jar"/>
            <targetfileset dir="classes" includes="**/*.class"/>
        </dependset>
    </target>
    <target name="start" depends="compile">
        <java classname="Main" classpathref="run.path" fork="true" failonerror="true"/>
    </target>
</project>
=== polecenia ===
ant lib start
# [java] cena 20
# [java] sterownik gotowy
# BUILD SUCCESSFUL
sleep 2
sed -i 's/int price/long price/' tool/Tool.java
ant lib
# BUILD SUCCESSFUL
ant start                                  # błąd
# [java] Exception in thread "main" java.lang.NoSuchMethodError: 'int tool.Tool.price()'
# BUILD FAILED
ant fresh start
# [javac] Compiling 1 source file to classes
# [java] cena 20
# BUILD SUCCESSFUL` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **„package tool does not exist” przy kompilacji.** Biblioteki nie ma na liście w `<javac>`.\n- **Kompiluje się, a przy starcie `NoClassDefFoundError`.** Brakuje jej na liście w `<java>`.\n- **`NoSuchMethodError`.** Klasa jest, ale w innej wersji. Sprawdź `whichresource`.\n- **U ciebie działa, na serwerze nie.** W `lib` są dwie wersje, a kolejność plików jest inna.\n- **Dopisałem nowszą bibliotekę, a błąd został.** Stara stoi wcześniej. Usuń ją.\n- **Po podmianie JAR-a program pada, choć kod się nie zmienił.** Klasy nie zostały zbudowane od nowa.\n- **`Tool pochodzi z: ${where}`.** Klasy nie ma na żadnym miejscu listy albo w ścieżce jest literówka.\n- **Działa w Ancie, a u klienta nie.** Uruchamiasz bez `fork`, więc program widzi klasy Anta.' },
];
