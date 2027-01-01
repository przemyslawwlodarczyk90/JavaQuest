// 11/02 javac, java, jar i classpath: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Maven i Gradle robią dużo, ale pod spodem używają tego samego, co ty możesz wpisać ręcznie: kompilatora, uruchamiania i pakowania. Gdy znasz te polecenia, komunikaty narzędzi przestają być zagadką.\n\nPo tej lekcji będziesz umieć:\n\n- skompilować, spakować i uruchomić program z biblioteką,\n- zajrzeć do środka pliku JAR i klasy,\n- odróżnić `ClassNotFoundException` od `NoClassDefFoundError`,\n- wyjaśnić, czemu `java -jar` pomija `-cp`.' },
    2: { t: '- `javac` zamienia `.java` na `.class`, czyli na **bajtkod**: instrukcje dla maszyny Javy, takie same w każdym systemie.\n- `java` uruchamia klasę z metodą `main`.\n- `jar` pakuje klasy i zasoby do jednego pliku.\n- **Classpath** to lista miejsc, w których szuka się klas: katalogi i pliki JAR. Wpisy rozdziela `;` w Windows, a `:` w Linuksie i macOS.\n\nJava przegląda listę od początku i bierze **pierwszą** znalezioną klasę. O drugiej, starszej wersji tej samej biblioteki nie ostrzeże.' },
    3: { t: 'W pudełku są pionki, karty i instrukcja. JAR to pudełko: klasy, obrazki i kartka `MANIFEST.MF`. Na kartce stoi, od czego zacząć: `Main-Class`. Bez tego wpisu `java -jar` nie wie, którą klasę uruchomić.\n\nPudełko nie jest zamknięte na klucz. JAR to zwykły ZIP, więc każdy może zajrzeć do środka. Dlatego nie wkładaj tam haseł.' },
    4: { t: 'Katalogi w środku muszą zgadzać się z pakietem. Klasa `shop.Main` leży w `shop/Main.class`, a na classpath podajesz katalog **nad** `shop`:' },
    5: { t: 'Biblioteka jest potrzebna dwa razy, przy kompilacji i przy uruchomieniu. Kompilator nie wkłada jej do twoich klas, zapisuje tylko nazwę. Cudzysłów jest po to, by powłoka sama nie zamieniła gwiazdki na listę plików:' },
    6: { t: 'Gdy coś dziwi, sprawdź, co naprawdę jest w pliku. Zgadywanie zajmuje godziny, a te polecenia sekundy. Pierwsze pokaże brakujący zasób, a trzecie dwie wersje tej samej biblioteki:' },
    7: { t: 'Zwykły JAR ma tylko twoje klasy. Biblioteki trzeba dołożyć: położyć obok, wsypać ich klasy do jednego dużego pliku (fat jar) albo włożyć całe pliki JAR do środka, jak robi to Spring Boot.\n\nPrzy wsypywaniu uważaj na pliki o tej samej nazwie, np. w `META-INF/services`. Jeden nadpisze drugi i sterownik bazy przestanie działać:' },
    8: { t: '- `--release 21`: klasy i metody tylko z Javy 21. Lepsze niż samo `-target`, bo pilnuje też nowszych metod.\n- `-Xlint:all -Werror`: pokaż ostrzeżenia i nie przepuszczaj ich.\n- `-parameters`: zapisz nazwy parametrów. Korzysta z nich Spring.\n- `-Dnazwa=wartość`: ustawienie dla programu. Podaj je **przed** nazwą klasy lub `-jar`. To, co stoi po nazwie, trafia do `args`.' },
    9: { t: '- Obraz Dockera zwykle kończy się na `java -jar app.jar`.\n- Błąd w logu serwera: `NoClassDefFoundError`.\n- Szukanie dwóch wersji tej samej biblioteki.\n- Tomcat i plik WAR: klasy w `WEB-INF/classes`, biblioteki w `WEB-INF/lib`.\n- Rekrutacja: „czym różni się ClassNotFoundException od NoClassDefFoundError?”.' },
    10: { t: '- `ClassNotFoundException`: ktoś prosił o klasę po nazwie w tekście, np. `Class.forName`.\n- `NoClassDefFoundError`: klasa była przy kompilacji, a teraz jej nie ma. Pojawia się też, gdy wcześniej zawiódł jej blok `static`; wtedy szukaj **pierwszego** błędu w logu.\n- Klasy wczytują się przy pierwszym użyciu. Brak biblioteki może więc wyjść dopiero po godzinie działania.\n- Przy `java -jar` opcja `-cp` jest **ignorowana**.\n- Zasobu z JAR nie otworzysz przez `new File`. Użyj `getResourceAsStream`.\n- Windows zwykle nie odróżnia wielkości liter w nazwach plików, a Linux i JAR tak.' },
    11: { t: 'Wygląda rozsądnie, a biblioteki i tak nie widać. Java nie ostrzega, że pominęła `-cp`, więc łatwo szukać błędu w złym miejscu:' },
    12: { t: 'Wszystko na classpath i nazwa klasy, albo wpis w manifeście. Ścieżki z `Class-Path` liczą się od miejsca, w którym leży `app.jar`, więc katalog `lib` przenoś razem z nim:' },
    13: { t: '- `java Plik.java`: szybka próba bez projektu.\n- `java -jar`: serwer i Docker.\n- `jar --list`, `javap`, `-verbose:class`: szukanie usterek.\n- `javac` i `jar --create` ręcznie: głównie do nauki. W projekcie robi to Maven lub Gradle.\n\nGotowy JAR sprawdź w pustym katalogu albo w kontenerze. Nie pomogą mu wtedy przypadkowe pliki z twojego projektu.' },
    14: { t: '- `javac -d` tworzy klasy w katalogach pakietów.\n- `java -cp` szuka ich na classpath, od pierwszego wpisu.\n- `jar` pakuje, a `java -jar` czyta wszystko z manifestu i pomija `-cp`.\n- Przy błędach pytaj: jaka klasa, z którego pliku i czy to kompilacja, czy uruchomienie.' },
  },
  o: {
    3: { D: 'Pakiet w kodzie na classes.shop' },
    4: { B: 'Nazwy klas do uruchomienia', D: 'Adresy repozytoriów z bibliotekami' },
    7: { B: 'Zaszyfrowany zapis skompilowanych klas', C: 'Program wykonywalny danego systemu', D: 'Zestaw plików .java z poleceniem startu' },
    8: { B: 'NullPointerException' },
    9: { C: 'NoSuchMethodError', D: 'Zmienna będzie miała wartość null' },
    11: { D: 'Dodaje JAR-y także z podkatalogów' },
    12: { A: 'Bo ukośnik rozdziela wpisy classpath', B: 'Bo Java wymaga cudzysłowu', D: 'Bo bez niego lib będzie szukane w katalogu domowym' },
    13: { A: 'Ukośnik na lewy, bez innych zmian', C: 'Dwukropek na przecinek', D: 'Nic, Java rozpozna oba zapisy' },
    16: { A: 'JAR zamienia nazwy na małe litery', B: 'JAR nie przyjmuje obrazków', D: 'Program nie ma praw do katalogu' },
    17: { C: 'Pierwszy działa tylko w JAR' },
    18: { A: 'Twoje klasy i kod źródłowy bibliotek', B: 'Twoje klasy i cała Java', C: 'Twoje klasy i lista adresów bibliotek' },
    19: { B: 'Sterownik nie działa poza własnym plikiem JAR', C: 'Manifest ma dwa wpisy Main-Class', D: 'Sterownik trafił na koniec classpath' },
    20: { A: 'Wsypuje ich klasy do swoich', B: 'Pobiera je przy pierwszym starcie', D: 'Kładzie je w katalogu lib obok JAR' },
    21: { A: 'Z polecenia javap -p', C: 'Z manifestu programu', D: 'Z daty pliku JAR' },
    22: { A: 'Czy klasa ma metodę main', B: 'Czy -Xmx jest dość duże', C: 'Czy JAR jest podpisany' },
    24: { A: 'Ukrywa ostrzeżenia', B: 'Pokazuje więcej ostrzeżeń', D: 'Zapisuje ostrzeżenia do pliku' },
    25: { A: 'Danych o liniach (-g)', C: 'Słowa final przy parametrze', D: 'Wpisu w manifeście' },
    26: { A: 'Klasa pochodzi z biblioteki', B: 'Brakuje pliku .java obok JAR', C: 'Wyjątek powstał w innym wątku' },
    27: { B: 'Tak, opcja -O usuwa zbędny kod', C: 'Tak, dlatego kompilacja trwa długo', D: 'Nie, przyspiesza dopiero jar' },
    28: { A: 'W nazwie klasy jest polska litera', B: 'Konsola nie umie pokazać znaku', D: 'Java nie zna polskich liter' },
    29: { A: 'W opcji -encoding', C: 'W wersji --release', D: 'W manifeście JAR' },
    30: { A: 'jar zgłosi błąd i nie utworzy pliku', B: 'Wpis trafi do Class-Path', C: 'Java uruchomi pierwszą klasę z JAR' },
    31: { B: 'Katalogu, z którego wpisano polecenie', C: 'Katalogu z kodem źródłowym', D: 'Miejsca instalacji Javy' },
    34: { A: 'JDK jest dla programistów, ale ma te same narzędzia', B: 'JRE ma nowsze klasy', C: 'JDK nie uruchamia gotowych programów' },
    35: { B: 'Brakuje zmiennej CLASSPATH', C: 'Projekt nie ma pliku pom.xml', D: 'Java jest w wersji 32-bitowej' },
    36: { A: 'Maven ma własną Javę w środku', B: 'java -version pokazuje wersję z --release', D: 'Maven zawsze bierze najnowszą z dysku' },
    38: { A: 'Kompiluje szybciej', B: 'Tworzy mniejsze klasy', C: 'Działa też bez JDK' },
    39: { B: 'Pobiera brakujące biblioteki', C: 'Usuwa nieużywane klasy', D: 'Wypisuje zawartość JAR' },
    40: { A: 'Lista wszystkich klas z JAR', B: 'Nazwy i wersje bibliotek z pom.xml', D: 'Ustawienia pamięci dla Javy' },
    41: { A: 'Z System.getProperty("java.version")', C: 'Z numeru wersji klasy', D: 'Z java -version' },
    42: { A: 'Ta sama klasa', B: 'Błąd już przy wczytaniu drugiej', C: 'Ta sama, jeśli bajtkod jest identyczny' },
    43: { B: 'Sto razy', C: 'Dwa: przy kompilacji i przy starcie', D: 'Raz na każdą metodę' },
    44: { A: 'Zaraz po starcie, razem z resztą', B: 'Przy pierwszym imporcie w kodzie', D: 'Przed klasą Main' },
    45: { A: 'Eksport działa w osobnym procesie', C: 'Start zapisuje taki błąd tylko jako ostrzeżenie', D: 'Biblioteka została usunięta po starcie' },
    46: { A: 'Skompiluje do Main.class', B: 'Skompiluje do Start.class', C: 'Tylko ostrzeże' },
    47: { B: 'Jeden', C: 'Tyle, ile klas publicznych', D: 'Cztery, z plikiem spisu' },
    48: { A: 'To poprzednia wersja Shop', B: 'To kopia po nieudanej kompilacji', D: 'Z pierwszej metody w Shop' },
    49: { A: 'Serwer wymaga też pliku Main.java', C: 'Klasa działa tylko tam, gdzie ją skompilowano', D: 'Serwer uruchamia tylko pliki JAR' },
    50: { A: 'Program sam przejdzie na nową wersję', B: 'Nic, JAR jest cały w pamięci', C: 'Program zakończy się od razu z kodem 1' },
    51: { C: 'W manifeście JAR' },
    52: { A: 'CLASSPATH', B: 'JAVA_HOME', D: 'JAVA_ARGS' },
    53: { A: 'Java czyta ją tylko przy kompilacji', C: 'Spowalnia start każdego programu', D: 'Dodaje się do każdego -cp i tworzy powtórki' },
    54: { A: 'W katalogu domowym', B: 'W katalogu instalacji Javy', C: 'Nigdzie, zgłosi błąd' },
    55: { B: 'Uruchomi Main normalnie', C: 'Uruchomi klasę z a.jar', D: 'Znajdzie Main, ale nie bibliotekę' },
    56: { A: 'Nie, to instrukcje procesora', B: 'Tylko z plikiem sources.jar', D: 'Tak, razem z komentarzami' },
    57: { A: 'Nazwy klas', C: 'Nazwy metod', D: 'Nazwy pakietów' },
    58: { A: 'Dla starszych wersji Javy', B: 'Kompilator potrzebuje go do importów', C: 'Zastępuje zwykły JAR przy uruchamianiu' },
    59: { B: 'Pliki .class z tej biblioteki', C: 'Plik MANIFEST.MF', D: 'META-INF/services' },
    60: { A: 'Trzyma kilka programów naraz', B: 'Trzyma kilka wersji programu do cofania', D: 'Wybiera klasę zależnie od systemu' },
    61: { A: 'Sprawdzić wersję Javy', C: 'Dodać plik do -cp przy java -jar', D: 'Przebudować projekt w IDE' },
    62: { A: 'Brak uprawnień do pliku', B: 'Zły ukośnik na początku', C: 'Linux nie czyta zasobów z JAR' },
    63: { B: 'Szablony stron', C: 'Pliki z tłumaczeniami', D: 'Klasy bibliotek' },
    64: { A: 'Pierwszą alfabetycznie', B: 'Wszystkie po kolei', D: 'Zgłosi błąd o kilku metodach main' },
    65: { A: 'Zgadł po nazwie zmiennej', C: 'Kompiluje zawsze cały katalog', D: 'Znalazł ją w manifeście' },
    66: { A: 'Czy ma tę samą wersję IDE', B: 'Czy metoda jest statyczna', C: 'Czy zrobił import klasy' },
    67: { B: 'Wkładasz ją do WAR i do katalogu Tomcata', C: 'Dajesz ją tylko do WAR', D: 'Kopiujesz jej kod do siebie' },
    68: { A: 'Tylko przy kompilacji', B: 'Wcale, java.sql ma już sterowniki', D: 'Przy kompilacji i uruchomieniu' },
    69: { A: 'Przy kompilacji i uruchamianiu programu', C: 'Nigdzie, jest częścią Javy', D: 'Tylko w gotowym JAR' },
    70: { A: 'Samo JUnit', B: 'Samo klasy programu'.replace('Samo','Same'), C: 'Katalog z kodem .java' },
    71: { B: 'Plik jest oznaczony jako tylko do odczytu przez jar', C: 'Podpis chroni go przed usunięciem', D: 'IDE dodało go do classpath' },
    72: { A: 'Biblioteki użyte w JAR', B: 'Procesy całego systemu z ich pamięcią', D: 'Zainstalowane wersje Javy' },
    73: { A: 'Limit pamięci', C: 'Połączenie z bazą', D: 'Treść metody main' },
    74: { A: 'Krótsza nazwa katalogu wynikowego', B: 'Osobne javac dla każdego pliku', C: 'Opcja --release' },
    76: { A: 'Działa, Java pominie classes', B: 'Działa po dodaniu -cp do -jar', D: 'Trzeba podać classes.shop.Main i zadziała' },
    77: { A: 'Rozpakowuje JAR na dysk i uruchamia', C: 'Kompiluje klasy z JAR i woła main', D: 'Uruchamia pierwszą klasę z listy' },
    78: { A: 'Kodem dla konkretnego procesora', B: 'Skompresowanym kodem źródłowym', C: 'Zapisem w systemie dwójkowym' },
    80: { A: 'Kod przestanie działać po kompilacji', B: 'Metoda jest za wolna', D: 'Brakuje opisu metody' },
    81: { A: 'Dopisują kod w plikach .java', C: 'Działają dopiero przy starcie programu', D: 'Zastępują javac własnym kompilatorem' },
    82: { A: 'Nie, kompilacja tylko czyta pliki', B: 'Nie, kod działa dopiero po uruchomieniu', C: 'Tylko z opcją -Xlint' },
    83: { B: 'Pobiera brakujące moduły', C: 'Przyspiesza działanie klas', D: 'Zastępuje plik JAR' },
    84: { A: 'Dodało ją IDE', B: 'Kompilator wkopiował ją do Main', D: 'Sterownik bazy ją zawiera' },
    85: { A: 'Zmieniono nazwę na java.bind', C: 'Trzeba dodać opcję --release', D: 'Pakiet działa tylko z module path' },
    86: { A: 'Tak, i wybierze nowszy', B: 'Tak, i nie wystartuje', C: 'Nie, wybierze nowszy po cichu' },
    87: { B: 'Poleceniem jps', C: 'Po nazwie pliku JAR', D: 'Poleceniem java -version' },
    88: { A: 'Wczytywanie klas przy starcie', B: 'Uruchamianie testów', D: 'Odczyt manifestu' },
    89: { A: 'Java uruchomi najnowszy plik', C: 'Uruchomią się oba', D: 'Java zgłosi konflikt wersji' },
    91: { B: 'Porównać rozmiar z wczorajszym', C: 'Uruchomić go w katalogu projektu', D: 'Zbudować go drugi raz i porównać' },
    92: { A: 'Zatrzyma start', B: 'Wypisze ostrzeżenie i zapyta', D: 'Poszuka go w całym katalogu' },
    93: { A: 'Biblioteki, bo twoje klasy ich potrzebują', C: 'Kolejność nie ma znaczenia', D: 'Biblioteki, bo mają manifest' },
    94: { A: 'Kod do kompilacji ma błąd', B: 'Brakuje zmiennej CLASSPATH', C: 'Program uruchomiono przez -jar' },
    95: { B: 'Ostatnią linię śladu', C: 'Wersję Javy z nagłówka', D: 'Nazwę wątku i czas' },
    96: { A: 'Dodać import w klasie', B: 'Napisać własną klasę LoggerFactory', D: 'Wyczyścić katalog target i zbudować' },
    97: { A: 'Bo Maven nie zna bibliotek przy uruchomieniu', C: 'Bo Maven nie tworzy plików JAR', D: 'Bo ręcznie buduje się szybciej' },
    99: { B: 'Zapisuje się w każdym pliku .class', C: 'Java sama dopisuje brakujące JAR-y', D: 'Kolejność wpisów nie ma znaczenia' },
    100: { A: 'Plik JAR zawiera wszystko, więc classpath nie jest już potrzebny', B: 'Większość błędów braku klasy usunie czyste budowanie', D: 'Te polecenia zna Maven, więc wystarczy znać Mavena' },
  },
  w: {
    1: 'Litera c pochodzi od „compiler”. Polecenie java uruchamia gotową klasę, jar pakuje, a javap tylko pokazuje budowę klasy.',
    2: 'Na classpath podajesz katalog, od którego zaczynają się pakiety. Nazwa klasy zawiera pakiet, bez ścieżki i bez końcówki .class.',
    3: 'Java znalazła plik, ale w środku jest pełna nazwa z pakietem i się nie zgadza. Klasa zawsze pamięta swój pakiet, więc nie da się go pominąć.',
    4: 'Kolejność ma znaczenie: Java bierze pierwszą znalezioną klasę. Pliki .java jej nie interesują, a adresy w sieci zna dopiero Maven albo Gradle.',
    5: 'Przy -jar liczy się tylko plik JAR i wpis Class-Path w jego manifeście. Java nie ostrzega o pominięciu, a błąd wychodzi przy użyciu biblioteki.',
    6: 'Podajesz klasę samodzielnie, więc wpis w manifeście nie jest potrzebny. Na stałe dodaj --main-class przy tworzeniu JAR.',
    7: 'Otworzy go nawet program do ZIP-ów. Dlatego hasło w JAR nie jest ukryte. Bajtkod w środku działa w każdym systemie, w którym jest Java.',
    8: 'Nazwa jest zwykłym tekstem, więc kompilator nie mógł jej sprawdzić. Java prosi o klasę dopiero w czasie działania i odpowiada tym wyjątkiem.',
    9: 'Klasa była przy kompilacji, a teraz jej nie ma. W śladzie jako przyczyna widać też ClassNotFoundException i stąd biorą się pomyłki.',
    10: 'Pierwsza próba dała ExceptionInInitializerError z prawdziwym powodem. Następne mówią już tylko, że klasa jest zepsuta. Przewiń log do góry.',
    11: 'Dla luźnych klas podaj sam katalog, bez gwiazdki. Podkatalogi też są pomijane, więc każdy trzeba wpisać osobno, np. "lib/*:lib/db/*".',
    12: 'Wtedy drugi JAR zostałby potraktowany jako nazwa klasy do uruchomienia. W cudzysłowie gwiazdka dociera do Javy, a ona już wie, co z nią zrobić.',
    13: 'W Windows dwukropek należy do nazwy dysku, np. C:. Zwykły ukośnik w ścieżce Java przyjmie. W kodzie użyj File.pathSeparator.',
    14: 'Wszystko po nazwie klasy trafia do args, także tekst zaczynający się od -D. Program ruszy bez błędu, tylko z domyślnym ustawieniem.',
    15: 'Nazwa pliku i opcje Javy nie wchodzą do args. To inaczej niż w wielu językach skryptowych, gdzie pierwszy element to nazwa programu.',
    16: 'Obrazek jest wtedy fragmentem archiwum. Użyj Main.class.getResourceAsStream("/logo.png"). Działa i w IDE, i w JAR.',
    17: 'Dla klasy shop.Main drugi zapis znajdzie shop/config.txt. ClassLoader.getResource zawsze szuka od początku i nie chce ukośnika.',
    18: 'Jeden plik wystarczy do uruchomienia, byle na komputerze była Java. Cena: większy rozmiar i możliwe konflikty plików o tej samej nazwie.',
    19: 'Kilka bibliotek ma plik o tej samej nazwie, a w nim listę swoich klas. Trzeba je połączyć; w Maven Shade robi to ServicesResourceTransformer.',
    20: 'Zwykła Java nie czyta JAR w JAR, więc Boot dodaje własny program ładujący. Dzięki temu pliki bibliotek się nie mieszają i nic się nie nadpisuje.',
    21: 'Wypisuje każdą klasę i jej źródło. W kodzie: getProtectionDomain().getCodeSource(). To najszybszy sposób na znalezienie dwóch wersji biblioteki.',
    22: 'Pierwsza znaleziona wygrywa, a stara może nie mieć tej metody. Kompilator widział nową, więc błąd pojawia się dopiero w działaniu.',
    23: 'Opcja -p pokazuje też metody prywatne, a -c instrukcje w środku. Pełny kod odtworzy dekompilator w IDE. javac działa w drugą stronę.',
    24: 'Pokazywanie ostrzeżeń włącza -Xlint, a -Werror robi z nich błąd. Dobre w nowym projekcie. W starym najpierw popraw istniejące ostrzeżenia.',
    25: 'Domyślnie kompilator nie zapisuje nazw parametrów. Spring korzysta z nich przy @PathVariable i @RequestParam. Wtyczki Spring Boot ustawiają tę opcję same.',
    26: 'Tak działa -g:none. Domyślnie javac zapisuje numery linii. Plik .java nie jest do tego potrzebny, bo numery siedzą w samej klasie.',
    27: 'JVM obserwuje program i najczęściej używane metody zamienia na kod procesora. javac tłumaczy prawie dosłownie i liczy z góry tylko stałe.',
    28: 'Najlepiej zapisz plik jako UTF-8. Opcja -encoding pomaga, gdy nie możesz go zmienić. Konsola nie ma z tym nic wspólnego: to błąd czytania kodu.',
    29: 'Kodowanie źródła i konsoli to dwie osobne sprawy. Kod przeczytano dobrze, bo błędu nie było. Sprawdź -Dstdout.encoding=UTF-8 i ustawienie konsoli.',
    30: 'Format manifestu wymaga końca linii, a jar nie ostrzega o jego braku. Zobaczysz potem „no main manifest attribute”. Bezpieczniej użyć --main-class.',
    31: 'Dlatego przenosząc app.jar, przenieś też katalog lib. Nie liczy się, z jakiego miejsca wpisano polecenie, więc taki zestaw ruszy zewsząd.',
    32: 'Klasy programu są w WEB-INF/classes. Uruchamia go serwer, np. Tomcat, i to on buduje z tych katalogów classpath aplikacji.',
    33: 'Wygodne do prób. Od Javy 22 znajdzie też inne pliki, z których Main korzysta. Na dysku nie zostaje żaden plik .class.',
    34: 'Do uruchomienia wystarczy środowisko uruchomieniowe, do budowania potrzeba JDK. Dlatego obraz Dockera z gotowym programem może być mniejszy.',
    35: 'Uruchamianie działa, a kompilatora brakuje. Zainstaluj JDK i ustaw PATH na jego katalog bin. Po zmianie otwórz konsolę na nowo.',
    36: 'To dwa osobne ustawienia, które mogą wskazywać różne instalacje. Sprawdź ./mvnw -version: pokaże używaną Javę i jej katalog.',
    37: 'Nowsza Java uruchamia starsze klasy. W drugą stronę będzie UnsupportedClassVersionError. Wybieraj więc wersję najstarszego serwera.',
    38: 'Z samym -target kod z List.getFirst() skompiluje się i padnie dopiero na Javie 17. --release sprawdza to od razu, na liście metod z tamtej wersji.',
    39: 'Lista modułów przyda się jlink, aby zbudować małą Javę do kontenera. Zawartość archiwum pokazuje jar --list, a nie jdeps.',
    40: 'Można tam zapisać też Implementation-Version i odczytać ją w programie. Pamięci ani listy klas tam nie ma: opcje takie jak -Xmx podajesz przy starcie.',
    41: 'Wywołaj getPackage().getImplementationVersion(). Przy uruchomieniu z IDE bywa null, bo nie ma JAR. java.version to wersja Javy, a nie programu.',
    42: 'Dla Javy klasa to nazwa razem z tym, kto ją wczytał. Stąd dziwny błąd „Config cannot be cast to Config” na serwerach aplikacji.',
    43: 'Potem Java korzysta z tego, co ma w pamięci. Blok static też wykona się tylko raz, przy pierwszym użyciu, a nie przy każdym new.',
    44: 'Java wczytuje klasę przy pierwszym użyciu, a sam import niczego nie uruchamia. Dlatego brak biblioteki może wyjść dopiero po godzinie działania.',
    45: 'Przy starcie nikt nie potrzebował klas od PDF, więc nikt nie zauważył braku. Po zbudowaniu JAR sprawdź także rzadziej używane funkcje.',
    46: 'Dzięki tej zasadzie kompilator i ludzie wiedzą, gdzie szukać klasy. Klasa bez słowa public może mieć inną nazwę niż plik.',
    47: 'Każda klasa dostaje swój plik, publiczna czy nie. Zagnieżdżone mają w nazwie znak dolara, np. Shop$Item.class.',
    48: 'Taka klasa nie ma nazwy, więc dostaje numer. Musi trafić do JAR razem z resztą. Bez niej program zgłosi NoClassDefFoundError: Shop$1.',
    49: 'Main prawie zawsze korzysta z czegoś jeszcze. JAR trzyma całość razem i ma jedną wersję, więc nie pomieszasz nowych plików ze starymi.',
    50: 'Java doczytuje klasy później i szuka ich w pliku, który ma już inną budowę. Zatrzymaj program, podmień plik i uruchom ponownie.',
    51: 'Po nazwie pliku byłby zwykłym argumentem programu i nikt by nie zauważył. W kontenerze wygodne jest też -XX:MaxRAMPercentage.',
    52: 'Java sama ją czyta i wypisuje „Picked up JAVA_TOOL_OPTIONS”. JAVA_HOME wskazuje tylko katalog Javy, a CLASSPATH listę klas.',
    53: 'Podawaj -cp osobno w każdym poleceniu: wtedy zmienna jest pomijana. Program, który działa tylko dzięki niej, padnie na każdym innym komputerze.',
    54: 'Dlatego „java Main” działa w katalogu z klasą. Gdy podasz -cp, bieżący katalog przestaje być na liście, chyba że dopiszesz kropkę.',
    55: 'Podanie -cp zastępuje domyślny bieżący katalog, a nie dodaje do niego. Dopisz kropkę: -cp .:lib/a.jar (w Windows średnik).',
    56: 'Bajtkod zachowuje nazwy i budowę klasy. Dlatego w kodzie nie trzyma się haseł ani tajnych kluczy. Komentarzy nie ma już skąd odzyskać.',
    57: 'Nazwy klas, pakietów i metod muszą zostać, bo inne klasy ich szukają. Komentarz jest tylko dla ludzi, więc kompilator go pomija.',
    58: 'Do działania programu nie jest potrzebny, bo zawiera pliki .java, a nie klasy. Kompilator korzysta ze zwykłego JAR.',
    59: 'Podpis dotyczył dawnego pliku i do nowego już nie pasuje. Klasy muszą zostać. Wtyczki do fat jar mają na to osobne ustawienie wykluczeń.',
    60: 'Nowsze klasy leżą w META-INF/versions/21, a starsza Java ich nie zauważa. Używają go głównie biblioteki, które wspierają wiele wersji.',
    61: 'Często winna jest wielkość liter: w JAR „Messages” i „messages” to różne nazwy. Dopisanie -cp nie pomoże, bo przy -jar jest pomijane.',
    62: 'Windows zwykle nie odróżnia wielkości liter w plikach, a Linux i JAR odróżniają. Ukośnik na początku jest dobry, skoro w Windows działa.',
    63: 'Ten sam JAR trafia wtedy na każdy serwer, a sekrety nie leżą w archiwum, które każdy umie otworzyć. Szablony i tłumaczenia są wszędzie te same.',
    64: 'Wiele metod main w jednym programie to nic złego. Inną klasę uruchomisz przez java -cp app.jar shop.Import.',
    65: 'Szuka na -sourcepath, a bez tej opcji także na classpath. Kompiluje tylko to, co jest potrzebne, więc niepowiązane pliki pominie.',
    66: 'Bez importu brakowałoby klasy, a nie metody. javap -cp lib/price.jar Price pokaże, jakie metody naprawdę są w jego pliku.',
    67: 'W Mavenie to zakres provided, w Gradle compileOnly. Dwie kopie na serwerze dałyby konflikt klas wczytanych z dwóch miejsc.',
    68: 'W Mavenie: zakres runtime. Dzięki temu nikt przypadkiem nie użyje klas sterownika w kodzie. java.sql to same interfejsy, bez obsługi konkretnej bazy.',
    69: 'Dlatego testy mają osobny katalog i osobną listę bibliotek. Klient nie uruchamia testów, więc JUnit nie powinien do niego trafić.',
    70: 'Test woła klasy programu, więc kompilator musi je widzieć. Bez JUnit nie zrozumie za to adnotacji @Test. Potrzebne jest jedno i drugie.',
    71: 'Znajdź proces poleceniem jps i zatrzymaj swój program. Dlatego czasem nie udaje się też clean. Linux pozwala taki plik usunąć.',
    72: 'Należy do JDK, tak samo jak javac. Numer przyda się, by zatrzymać właściwy program albo podejrzeć jego wątki poleceniem jstack.',
    73: 'Javie nie udało się nawet znaleźć klasy, więc kod programu jeszcze nie ruszył. Połączenie z bazą ani treść main nie mogły mieć znaczenia.',
    74: 'W pliku wpisujesz ścieżki, po jednej w linii. Narzędzia budowania robią podobnie. Osobne polecenia też by zadziałały, ale każde uruchamia Javę od nowa.',
    75: 'Kropka na końcu znaczy „wszystko z tego katalogu”, a -C wchodzi do niego przed pakowaniem. Opcja --extract działa odwrotnie, czyli rozpakowuje.',
    76: 'Pakiety muszą zaczynać się na samej górze archiwum. Zmiana nazwy na classes.shop.Main nie pomoże, bo klasa ma w środku zapisane shop.Main.',
    77: 'Możesz dodać: classpath to ten JAR i jego Class-Path, a -cp jest pomijane. Nic nie jest rozpakowywane na dysk, klasy czyta się wprost z archiwum.',
    78: 'Dlatego JAR zbudowany w Windows działa w Linuksie. Na kod konkretnego procesora zamienia go dopiero JVM, w czasie działania programu.',
    79: 'Bajtkod jest wspólny, więc szukaj w tym, co zależy od systemu. Ścieżki, wielkość liter i wersja Javy zdarzają się naprawdę często.',
    80: 'Na razie wszystko działa. „[removal]” jest pilniejsze: metoda ma zniknąć w przyszłej wersji. Następcę zwykle podaje dokumentacja metody.',
    81: 'Pliki .java zostają bez zmian. Od Javy 23 javac nie uruchamia procesorów domyślnie, jeśli są tylko na classpath. Trzeba je wskazać, np. -processorpath.',
    82: 'Procesor adnotacji to zwykły program z twoimi prawami. Dlatego nie buduj nieznanych projektów na komputerze z ważnymi danymi.',
    83: 'Brak wychodzi od razu, a nie po godzinie. Moduł ukrywa też pakiety, których nie wystawiono. Wiele aplikacji nadal używa zwykłego classpath.',
    84: 'Pakiet java.sql jest w JDK, jak java.util. Sterownik konkretnej bazy już nie, ten trzeba dołożyć jako osobną bibliotekę.',
    85: 'Zniknął w Javie 11. Dziś używa się jakarta.xml.bind z osobnej biblioteki. Aktualizując Javę, sprawdź listę usuniętych pakietów.',
    86: 'Klasy, których brakuje w pierwszym, weźmie z drugiego. Taka mieszanka daje najdziwniejsze błędy. Java nie czyta numeru z nazwy pliku.',
    87: 'W Linuksie: for f in lib/*.jar; do jar --list --file "$f" | grep Tool && echo "$f"; done. W IDE wystarczy wyszukać klasę.',
    88: 'Każda drobna zmiana to znów 200 MB do przesłania. Rozdziel biblioteki i klasy na osobne warstwy. Spring Boot to potrafi.',
    89: 'Skrypt trzyma się dokładnej nazwy. Wypisz wersję programu przy starcie, a od razu to zauważysz. Pomaga też stała nazwa pliku na serwerze.',
    90: 'Do tego java uruchamia, a javap pokazuje budowę klasy. jps wypisuje działające programy, a jdeps mówi, z czego korzystają klasy.',
    91: 'W pustym miejscu nie pomogą mu przypadkowe klasy i pliki z projektu. Rozmiar niczego nie dowodzi, a w katalogu projektu brak łatwo przeoczyć.',
    92: 'Błąd pojawi się dopiero przy użyciu brakującej klasy. Dlatego po zmianie manifestu uruchom program i przejdź przez jego główne funkcje.',
    93: 'Pozwala to celowo podmienić np. plik ustawień z biblioteki. Zależności między klasami nie narzucają kolejności, bo Java szuka ich na całej liście.',
    94: 'Małe obrazy uruchomieniowe go nie mają. To zaleta: mniej narzędzi dla włamywacza. Błąd w kompilowanym kodzie dałby komunikat, a nie null.',
    95: 'Nazwa z ukośnikami, np. org/slf4j/Logger, wskazuje brakującą bibliotekę. Końcowe linie śladu to zwykle tylko start programu.',
    96: 'Może mieć zły zakres albo została wykluczona. Pokaże to mvn dependency:tree. Import nic nie zmieni, bo kod już się skompilował.',
    97: 'Na serwerze często nie ma Mavena, jest tylko java i app.jar. Kto zna classpath, ten z jednej linii logu wie, czego brakuje.',
    98: 'Kompilacja, pakowanie, uruchomienie. Testy wykonaj przed pakowaniem, żeby zepsuty kod nie trafił do gotowego pliku.',
    99: 'Stąd zakresy w Mavenie: coś bywa potrzebne tylko w jednym z tych momentów. Klasa pamięta jedynie nazwy innych klas, a nie ich miejsce.',
    100: 'Jaka klasa, z którego pliku i czy przy kompilacji, czy przy uruchomieniu. Z odpowiedzi od razu wynika, którą listę bibliotek poprawić.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: osiem uruchomień tego samego programu', t: 'Mamy klasę `shop.Main` i bibliotekę `Tool` w dwóch wersjach. Kod się nie zmienia. Zmienia się tylko polecenie.\n\n1. **Wersja 1 przed 2.** Java bierze pierwszą znalezioną klasę.\n2. **Kolejność odwrotna.** Ten sam program używa wersji 2. Ostrzeżenia nie ma w żadnym przypadku.\n3. **Bez biblioteki.** `Main` był kompilowany z klasą `Tool`, a teraz jej brakuje: `NoClassDefFoundError`.\n4. **Klasa po nazwie.** O tę samą klasę prosi tekst w `Class.forName`. Brak to teraz `ClassNotFoundException`.\n5. **`-cp` razem z `-jar`.** Biblioteka jest podana, a Java jej nie widzi.\n6. **`Class-Path` w manifeście.** Działa, bo `java -jar` czyta tylko manifest.\n7. **`-D` przed nazwą klasy** ustawia właściwość.\n8. **`-D` po nazwie klasy** staje się zwykłym argumentem programu. Właściwości nie ma.\n\nPrzy każdym błędzie zacznij od pytania: co dokładnie jest na classpath i w jakiej kolejności?', k: String.raw`import java.util.spi.ToolProvider;

static Path dir;

static String at(String name) { return dir.resolve(name).toString(); }
static void write(String name, String text) throws IOException {
    Files.createDirectories(dir.resolve(name).getParent());
    Files.writeString(dir.resolve(name), text);
}
static void tool(String name, String... args) {
    if (ToolProvider.findFirst(name).orElseThrow().run(System.out, System.err, args) != 0) throw new IllegalStateException(name);
}
static String cp(String... entries) { return Arrays.stream(entries).map(e -> at(e)).collect(Collectors.joining(File.pathSeparator)); }

static void java(String opis, String... args) throws Exception {
    List<String> command = new ArrayList<>(List.of(Path.of(System.getProperty("java.home"), "bin", "java").toString()));
    command.addAll(List.of(args));
    Process p = new ProcessBuilder(command).redirectErrorStream(true).start();
    String first = new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8).lines().findFirst().orElse("");
    Matcher m = Pattern.compile("(NoClassDefFoundError|ClassNotFoundException)").matcher(first);
    System.out.println(opis + ": " + (m.find() ? m.group() : first));
}

dir = Files.createTempDirectory("classpath");
try {
    for (String v : List.of("1", "2")) {
        write("lib" + v + "/Tool.java", "package tool; public class Tool { public static String version() { return \"" + v + "\"; } }");
        tool("javac", "-d", at("out" + v), at("lib" + v + "/Tool.java"));
        tool("jar", "--create", "--file", at("tool-" + v + ".jar"), "-C", at("out" + v), ".");
    }
    write("src/shop/Main.java", """
            package shop;
            public class Main {
                public static void main(String[] args) throws Exception {
                    if (args.length > 0 && args[0].equals("nazwa")) Class.forName("tool.Tool");
                    else System.out.println("Tool " + tool.Tool.version() + ", kolor " + System.getProperty("kolor") + ", argumentow " + args.length);
                }
            }""");
    tool("javac", "-cp", at("tool-1.jar"), "-d", at("classes"), at("src/shop/Main.java"));
    tool("jar", "--create", "--file", at("app.jar"), "--main-class", "shop.Main", "-C", at("classes"), ".");
    write("manifest/m.txt", "Main-Class: shop.Main\nClass-Path: tool-1.jar\n");
    tool("jar", "--create", "--file", at("app-cp.jar"), "--manifest", at("manifest/m.txt"), "-C", at("classes"), ".");

    java("1. wersja 1 pierwsza", "-cp", cp("classes", "tool-1.jar", "tool-2.jar"), "shop.Main");
    java("2. wersja 2 pierwsza", "-cp", cp("classes", "tool-2.jar", "tool-1.jar"), "shop.Main");
    java("3. bez biblioteki", "-cp", cp("classes"), "shop.Main");
    java("4. klasa po nazwie", "-cp", cp("classes"), "shop.Main", "nazwa");
    java("5. -cp i -jar", "-cp", cp("tool-1.jar"), "-jar", at("app.jar"));
    java("6. Class-Path w manifeście", "-jar", at("app-cp.jar"));
    java("7. -D przed klasą", "-Dkolor=zielony", "-cp", cp("classes", "tool-1.jar"), "shop.Main");
    java("8. -D po klasie", "-cp", cp("classes", "tool-1.jar"), "shop.Main", "-Dkolor=zielony");
} finally {
    try (Stream<Path> files = Files.walk(dir)) {
        for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
    }
}
// 1. wersja 1 pierwsza: Tool 1, kolor null, argumentow 0
// 2. wersja 2 pierwsza: Tool 2, kolor null, argumentow 0
// 3. bez biblioteki: NoClassDefFoundError
// 4. klasa po nazwie: ClassNotFoundException
// 5. -cp i -jar: NoClassDefFoundError
// 6. Class-Path w manifeście: Tool 1, kolor null, argumentow 0
// 7. -D przed klasą: Tool 1, kolor zielony, argumentow 0
// 8. -D po klasie: Tool 1, kolor null, argumentow 1`,
    grafika: { plik: 'gdzie-szuka', svg: ['tabele', { title: 'Gdzie Java szuka klas', alt: 'Tabela pięciu poleceń. Przy java -cp liczy się lista z polecenia i trzeba podać nazwę klasy. Przy java -jar liczy się tylko plik i wpis Class-Path w manifeście, a podane -cp jest pomijane. Przy java z plikiem źródłowym klasa jest kompilowana w pamięci.', note: 'java -jar czyta manifest i niczego więcej nie słucha.', tables: [{ name: 'Polecenie i classpath', cols: ['polecenie', 'skąd klasy', 'skąd main'], rows: [['java -cp A;B shop.Main', 'A, potem B', 'z polecenia'], ['java -jar app.jar', 'app.jar i Class-Path', 'z manifestu'], ['java -cp B -jar app.jar', 'B jest pomijane', 'z manifestu'], ['java shop.Main', 'bieżący katalog', 'z polecenia'], ['java Main.java', 'kompilacja w pamięci', 'pierwsza klasa']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '3,1': 'host', '4,1': 'net' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: jeden duży JAR i zgubiona usługa', t: 'Sklep ma dwie wtyczki płatności, każdą w osobnym pliku JAR. Pakujemy wszystko do jednego pliku. Robimy to najpierw naiwnie, a potem poprawnie.\n\n1. **Dwa pliki o tej samej nazwie.** Każda wtyczka ma `META-INF/services/shop.Payment` z nazwą swojej klasy. Tak działa `ServiceLoader`, a tak samo zgłaszają się sterowniki baz.\n2. **`duplicates`** wypisuje nazwy, które powtarzają się między plikami. Uruchom coś takiego zawsze, zanim połączysz biblioteki.\n3. **Naiwne łączenie** zostawia pierwszy plik usługi, a drugi pomija. Klasy obu wtyczek są w środku, ale program widzi tylko kartę.\n4. **Łączenie usług.** Treści plików z `META-INF/services` sklejamy. Program widzi obie wtyczki.\n5. **Manifest** piszemy sami. Manifesty bibliotek są tu niepotrzebne.\n\nW Mavenie robi to `ServicesResourceTransformer` we wtyczce Shade, a w Gradle `mergeServiceFiles()`. Spring Boot unika problemu, bo wkłada całe pliki JAR bez rozpakowywania.', k: String.raw`import java.util.jar.*;
import java.util.spi.ToolProvider;

static Path dir;

static String at(String name) { return dir.resolve(name).toString(); }
static void write(String name, String text) throws IOException {
    Files.createDirectories(dir.resolve(name).getParent());
    Files.writeString(dir.resolve(name), text);
}
static void tool(String name, String... args) {
    if (ToolProvider.findFirst(name).orElseThrow().run(System.out, System.err, args) != 0) throw new IllegalStateException(name);
}

static Map<String, List<byte[]>> read(List<Path> jars) throws IOException {             // nazwa -> treści z kolejnych plików
    Map<String, List<byte[]>> all = new TreeMap<>();
    for (Path jar : jars) {
        try (JarFile file = new JarFile(jar.toFile())) {
            for (JarEntry e : Collections.list(file.entries())) {
                if (e.isDirectory() || e.getName().equals("META-INF/MANIFEST.MF")) continue;
                try (InputStream in = file.getInputStream(e)) { all.computeIfAbsent(e.getName(), n -> new ArrayList<>()).add(in.readAllBytes()); }
            }
        }
    }
    return all;
}
static void fatJar(Path target, String mainClass, List<Path> jars, boolean mergeServices) throws IOException {
    Manifest manifest = new Manifest();
    manifest.getMainAttributes().put(Attributes.Name.MANIFEST_VERSION, "1.0");
    manifest.getMainAttributes().put(Attributes.Name.MAIN_CLASS, mainClass);
    try (JarOutputStream out = new JarOutputStream(Files.newOutputStream(target), manifest)) {
        for (var entry : read(jars).entrySet()) {
            out.putNextEntry(new JarEntry(entry.getKey()));
            if (mergeServices && entry.getKey().startsWith("META-INF/services/")) {
                for (byte[] part : entry.getValue()) { out.write(part); out.write('\n'); }
            } else {
                out.write(entry.getValue().getFirst());                                 // pierwszy wygrywa, reszta przepada
            }
            out.closeEntry();
        }
    }
}
static String java(Path jar) throws Exception {
    Process p = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(), "-jar", jar.toString()).redirectErrorStream(true).start();
    return new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8).strip();
}

dir = Files.createTempDirectory("fatjar");
try {
    write("src/shop/Payment.java", "package shop; public interface Payment { String name(); }");
    write("src/shop/Main.java", """
            package shop;
            import java.util.*;
            public class Main {
                public static void main(String[] args) {
                    List<String> names = new ArrayList<>();
                    for (Payment p : ServiceLoader.load(Payment.class)) names.add(p.name());
                    Collections.sort(names);
                    System.out.println("platnosci " + names);
                }
            }""");
    tool("javac", "-d", at("app"), at("src/shop/Payment.java"), at("src/shop/Main.java"));
    tool("jar", "--create", "--file", at("app.jar"), "-C", at("app"), ".");
    for (String name : List.of("Card", "Blik")) {
        write("src/" + name + ".java", "package pay; public class " + name + " implements shop.Payment { public String name() { return \"" + name + "\"; } }");
        tool("javac", "-cp", at("app"), "-d", at(name), at("src/" + name + ".java"));
        write(name + "/META-INF/services/shop.Payment", "pay." + name);
        tool("jar", "--create", "--file", at(name + ".jar"), "-C", at(name), ".");
    }
    List<Path> jars = List.of(dir.resolve("app.jar"), dir.resolve("Card.jar"), dir.resolve("Blik.jar"));

    List<String> duplicates = read(jars).entrySet().stream().filter(e -> e.getValue().size() > 1).map(Map.Entry::getKey).toList();
    System.out.println("powtórzone nazwy: " + duplicates);
    for (boolean merge : new boolean[] {false, true}) {
        Path fat = dir.resolve("fat-" + merge + ".jar");
        fatJar(fat, "shop.Main", jars, merge);
        try (JarFile file = new JarFile(fat.toFile())) {
            long classes = file.stream().filter(e -> e.getName().endsWith(".class")).count();
            System.out.println((merge ? "z łączeniem usług" : "naiwnie") + ": klas " + classes + ", " + java(fat));
        }
    }
} finally {
    try (Stream<Path> files = Files.walk(dir)) {
        for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
    }
}
// powtórzone nazwy: [META-INF/services/shop.Payment]
// naiwnie: klas 4, platnosci [Card]
// z łączeniem usług: klas 4, platnosci [Blik, Card]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **`NoClassDefFoundError` po wgraniu na serwer.** Biblioteka była przy kompilacji, a nie ma jej obok programu.\n- **`NoSuchMethodError`.** Klasa jest, ale w starszej wersji. Sprawdź `-verbose:class`, z którego pliku pochodzi.\n- **„no main manifest attribute”.** W manifeście brakuje `Main-Class`.\n- **„Could not find or load main class shop.Main”.** Na classpath podano katalog `shop` zamiast katalogu nad nim.\n- **„No suitable driver” tylko w dużym JAR.** Pliki z `META-INF/services` nadpisały się nawzajem.\n- **Ustawienie z `-D` nie działa.** Stoi po nazwie klasy albo po `-jar app.jar`.\n- **Polecenie z `:` działa w Linuksie, a w Windows nie.** Tam wpisy rozdziela `;`.\n- **`Class-Path` z manifestu jest pomijany.** Plik manifestu nie kończy się pustą linią.' },
];
