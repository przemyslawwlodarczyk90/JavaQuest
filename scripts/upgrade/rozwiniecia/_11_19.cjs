// 11/19 Podstawy Gradle: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Gradle robi to samo co Maven: pobiera biblioteki, kompiluje, testuje i tworzy JAR. Różni się sposobem opisu i tym, że **pomija pracę, której nie trzeba powtarzać**. Ant dawał pełną swobodę, Maven gotowe zwyczaje, a Gradle łączy jedno z drugim.\n\nPo tej lekcji będziesz umieć:\n\n- zbudować pierwszy projekt i uruchomić program,\n- dodać bibliotekę we właściwym miejscu,\n- przeczytać wynik: co ruszyło, a co pominięto,\n- wejść do cudzego projektu bez instalowania Gradle.' },
    2: { t: 'To narzędzie do budowania projektów. Cztery pojęcia wystarczą na początek:\n\n- **task**: jedna praca, np. `compileJava` albo `test`,\n- **plugin**: zestaw tasków i ustawień, np. `java`,\n- **build.gradle.kts**: opis projektu, odpowiednik `pom.xml`,\n- **wrapper**: skrypt `gradlew`, który pobiera właściwą wersję Gradle.\n\nOpis projektu to nie XML, tylko **program**. Możesz w nim użyć zmiennej, warunku lub pętli. To wygodne, ale łatwo przesadzić, więc trzymaj go krótko.' },
    3: { t: 'Zamawiasz zupę. Kucharz wie, że najpierw trzeba pokroić warzywa. Jeśli są już pokrojone, nie kroi ich drugi raz. Tak samo Gradle: sam ustala kolejność tasków i pomija gotowe.\n\nSkąd wie, że są gotowe? Zapamiętuje, z czego powstał wynik. Gdy pliki wejściowe i wynik się nie zmieniły, przy nazwie taska zobaczysz `UP-TO-DATE`.' },
    5: { t: 'Wystarczą dwa pliki i klasa w `src/main/java`. Plik `settings` nazywa projekt i wymienia moduły, a `build` mówi, jak budować. Nazwę klasy głównej podaj razem z pakietem:' },
    6: { t: 'Słowo przed biblioteką mówi, **gdzie** będzie widoczna. To odpowiednik zakresu w Mavenie: `compileOnly` przypomina `provided`, a `runtimeOnly` to `runtime`. Repozytorium musisz podać sam, bo Gradle nie zna Maven Central bez wpisu:' },
    7: { t: 'Sam Gradle nie umie kompilować Javy. Taski dodają pluginy:\n\n1. `java`: `compileJava`, `test`, `jar`, `build`.\n2. `application`: to samo oraz `run` i `installDist`.\n3. `java-library`: dodaje słowo `api` dla bibliotek.\n4. `war`: tworzy plik WAR.\n\nTe pluginy są częścią Gradle, więc nie mają numeru wersji. Inne, np. Spring Boot, Gradle pobiera z Plugin Portal i tam numer jest potrzebny. Listę tasków zobaczysz przez `gradle tasks`.' },
    8: { t: 'Plik `build.gradle.kts` jest w języku Kotlin, a `build.gradle` w Groovy. Robią to samo, inny jest zapis: `implementation("…")` lub `implementation \'…\'`. W nowych projektach domyślny jest Kotlin. Edytor lepiej w nim podpowiada, bo zna typy.\n\nPrzy kopiowaniu z internetu sprawdź, w którym języku jest przykład. Zapis z apostrofami w pliku `.kts` da błąd.\n\nKatalogi są takie jak w Mavenie, tylko wyniki trafiają do `build/` zamiast `target/`. Tego katalogu nie dodawaj do Git.' },
    9: { t: '- Aplikacje na Androida budują się przez Gradle.\n- Wiele projektów Spring Boot i samo Spring Boot używa Gradle.\n- W cudzym projekcie zacznij od `./gradlew build`. Nie musisz nic instalować poza Javą.\n- Na CI uruchamia się ten sam wrapper.\n- Duże projekty wybierają Gradle, bo po małej zmianie buduje tylko to, czego ona dotyczy.' },
    10: { t: '- Brak `repositories`: Gradle **nie szuka** sam w Maven Central.\n- Brak `useJUnitPlatform()`: testy JUnit 5 się nie uruchomią.\n- `*.jar` w `.gitignore` ukrywa też `gradle-wrapper.jar`. Dodaj wyjątek.\n- `UP-TO-DATE` przy teście oznacza: nic się nie zmieniło, więc test **nie działał ponownie**.\n- Zwykły JAR nie zawiera bibliotek.\n- Kod w złym katalogu: zobaczysz `NO-SOURCE` i zielony wynik, ale JAR będzie pusty.\n- Gdy dwie biblioteki chcą różnych wersji trzeciej, Gradle bierze **najwyższą**, a Maven najbliższą.' },
    11: { t: 'Polecenie `gradle` uruchamia to, co ktoś kiedyś zainstalował. Ten sam kod u jednej osoby się buduje, a u drugiej nie, choć w projekcie nie ma błędu:' },
    12: { t: 'Jedna osoba tworzy wrapper, a wszyscy go używają. Numer wersji jest w pliku `gradle-wrapper.properties`, więc zmiana wersji to zwykły commit, który widzi cały zespół:' },
    13: { t: 'Gradle pasuje do Androida, dużych projektów z wieloma modułami i nietypowych kroków budowania. Maven jest prostszy do czytania, bo każdy `pom.xml` wygląda podobnie.\n\nW istniejącym projekcie zostań przy tym, co już jest. Zmiana narzędzia kosztuje czas i naukę, więc potrzebny jest konkretny powód, np. budowanie trwające pół godziny.' },
    15: { t: '- Gradle uruchamia taski w dobrej kolejności i pomija te, które są aktualne.\n- Pluginy dają taski, a `repositories` mówi, skąd brać biblioteki.\n- Domyślnie wybieraj `implementation`, a testom dawaj `testImplementation`.\n- Wrapper pilnuje wersji Gradle, ale nie wersji Javy.' },
  },
  o: {
    1: { D: 'gradle init, żeby przygotować projekt' },
    3: { D: 'Bierze kolejność z settings.gradle.kts' },
    8: { D: '~/.gradle/caches/' },
    16: { A: 'Nowszej wersji Javy', B: 'Wpisu w settings.gradle.kts' },
    18: { B: 'src/test/resources' },
    19: { B: 'Nie ma zainstalowanego Gradle', C: 'Java jest za stara dla wrappera', D: 'Wrapper trzeba najpierw skompilować' },
    20: { A: 'Uruchomić gradlew.bat' },
    24: { A: 'build/libs/test-report.html', B: 'src/test/reports', D: '~/.gradle/reports/index.html' },
    27: { C: 'gradle jar' },
    30: { A: 'Drugi raz Gradle nie czyta build.gradle.kts', B: 'Biblioteki są już w pliku JAR', C: 'Drugi raz działa bez sprawdzania zmienionych plików' },
    31: { D: 'gradle --no-daemon' },
    32: { B: 'Usuwa pamięć podręczną ~/.gradle' },
    33: { A: 'clean usuwa też wrapper' },
    37: { C: 'Bibliotekę dodaną wprost w pliku', D: 'Bibliotekę, której nie pobrano' },
    41: { A: 'Klas w payments/src/main/java', D: 'Pliku gradlew w payments' },
    45: { A: 'sourceSets.main = 21', D: 'Zmienić JAVA_HOME przed każdym budowaniem' },
    46: { A: 'Kompilację tylko nowych klas', B: 'Niższą wersję samego Gradle' },
    53: { A: 'java działa tylko z najnowszą wersją', C: 'Spring Boot nie jest pluginem Gradle', D: 'Wersję java podaje się w settings' },
    54: { A: 'Z katalogu buildSrc', C: 'Z repositories w build.gradle.kts' },
    61: { A: 'Przy każdym budowaniu na CI', D: 'Żeby zobaczyć listę tasków' },
    63: { B: 'Najwyższa wersja we wszystkich repozytoriach', C: 'Plugin, który dodał bibliotekę', D: 'Serwer, który odpowie najszybciej' },
    64: { A: 'Wyłącza pamięć podręczną Gradle', B: 'Nadpisuje pliki w ~/.m2' },
    68: { D: 'W gradle.properties projektu' },
    69: { A: 'Nie, Gradle odmówi pracy' },
    70: { A: 'Nie sprawdza konfliktów wersji', B: 'Buduje bez pobierania bibliotek' },
    72: { A: 'Tak, bo zawsze będzie szybciej', B: 'Tak, bo Maven nie jest już rozwijany', D: 'Tak, wystarczy zmienić nazwę pliku' },
    75: { B: 'Akceptuję, bo testy przeszły', C: 'Usuwam go, Gradle utworzy nowy', D: 'Dodaję go do .gitignore' },
    81: { A: 'Nic, dopóki budowanie jest zielone', C: 'Usunąć wrapper i użyć gradle' },
    83: { B: 'Od numeru w options.release', C: 'Od pierwszej zainstalowanej', D: 'Od wersji w pliku .java-version' },
    86: { A: 'jar jest taskiem starszym niż test', B: 'jar uruchamia testy, ale ich nie pokazuje' },
    89: { A: 'Gradle ma własne repozytorium bibliotek', C: 'Gradle nie używa Maven Central', D: 'Maven nie obsługuje wielu modułów' },
    90: { A: 'Żeby budować bez Javy', B: 'Żeby spakować program z bibliotekami', C: 'Żeby przyspieszyć kompilację' },
    93: { A: 'core nie musi mieć zależności', C: 'Moduły dostaną osobne wersje Gradle' },
    94: { A: 'Zawartość katalogu build', B: 'Wersję IDE', C: 'Kolejność tasków w wyniku na obu komputerach' },
    95: { B: 'W settings.gradle.kts, w include', C: 'W gradle.properties', D: 'W gradle-wrapper.properties' },
    97: { C: 'gradlew.bat', D: 'gradle/libs.versions.toml' },
    98: { B: 'JAR w Git, testy uruchomione w IDE' },
    100: { A: 'Gradle to Maven z innym zapisem ustawień', B: 'Przed każdym budowaniem uruchom clean' },
  },
  w: {
    1: 'Wrapper sam pobierze właściwą wersję Gradle. Na komputerze potrzebujesz tylko Javy. Osobno zainstalowany, najnowszy Gradle może nie pasować do projektu, a mvn szukałby pliku pom.xml.',
    2: 'compileJava, test i jar to taski. Mogą zależeć od siebie, a Gradle ustala kolejność. W Mavenie najbliższy odpowiednik to goal wtyczki. Moduł to coś większego: ma własny zestaw tasków.',
    3: 'jar potrzebuje klas, więc zależy od kompilacji. Gradle układa z tego kolejność. Kolejność wpisów w plikach nie ma znaczenia, dlatego nie musisz pamiętać poleceń do uruchomienia po kolei.',
    4: 'Task compileJava dodaje dopiero plugin java. Bez pluginów Gradle nie zna Javy i samego katalogu src/main/java też nie zauważy. Wystarczy wpis java w bloku plugins.',
    5: 'Gradle porównał pliki źródłowe i wynik z poprzednim razem. Są takie same, więc nie ma po co pracować. Napis brzmi jak prośba o aktualizację, ale to dobra wiadomość: oszczędzono czas.',
    6: 'Task test jest UP-TO-DATE, bo ani kod, ani testy się nie zmieniły. Aby uruchomić go mimo to, napisz gradle test --rerun. Warto o tym pamiętać, gdy test zależy od czegoś z zewnątrz, np. bazy lub daty.',
    7: 'Maven zna Maven Central od razu. W Gradle trzeba to napisać. Numer wersji ani plugin nic tu nie zmienią, bo Gradle nie wie nawet, na jakim serwerze szukać. Komunikat mówi to wprost.',
    8: 'Gotowy JAR jest w build/libs, a klasy w build/classes. Nazwa target pochodzi z Mavena. Katalogu build nie dodajemy do Git, bo każdy utworzy go sobie jednym poleceniem. W ~/.gradle/caches są pobrane biblioteki.',
    9: 'rootProject.name i include są w settings. build.gradle.kts opisuje jeden moduł, więc każdy moduł ma własny. gradle.properties trzyma ustawienia, np. pamięć dla Gradle.',
    10: 'Możliwości są te same. W nowych projektach częściej zobaczysz Kotlin, bo edytor lepiej w nim podpowiada. Końcówka kts to skrót od „Kotlin script”. Przykłady z internetu trzeba czasem przepisać na drugi zapis.',
    11: 'Kotlin wymaga nawiasów i cudzysłowów. Zapis z apostrofami jest z Groovy, a z ostrymi nawiasami przypomina XML Mavena. Wewnątrz są trzy części: grupa, nazwa i wersja, rozdzielone dwukropkami.',
    12: 'Kod zna tylko java.sql. Sterownik jest potrzebny dopiero po uruchomieniu. compileOnly zrobiłoby dokładnie odwrotnie: kompilacja by przeszła, a program nie połączyłby się z bazą.',
    13: 'Program działa, ale niepotrzebnie rośnie. Zwykły kod mógłby też przypadkiem użyć klas z testów. Testy nadal ruszą, bo widzą wszystko z implementation, więc pomyłki łatwo nie zauważyć.',
    14: 'compileOnly nie trafia do uruchomienia. Używa się go, gdy klasy dostarczy ktoś inny, np. serwer. To odpowiednik provided w Mavenie. Gradle niczego nie pobiera w trakcie działania programu.',
    15: 'Użyj api, gdy typ z biblioteki jest w publicznej metodzie, bo użytkownik modułu też musi go znać. W innych przypadkach lepsze jest implementation: zmiana biblioteki nie każe wtedy kompilować sąsiadów.',
    16: 'Plugin java nie zna słowa api. Dodaje je java-library, który zawiera też wszystko z java. Podział ma sens: program na końcu łańcucha nie ma komu przekazywać bibliotek, a biblioteka ma.',
    17: 'Wersja jest w gradle-wrapper.properties. Dzięki temu CI i nowe osoby budują tak samo, a zmiana wersji jest zwykłym commitem. Java nadal jest potrzebna, bo sam wrapper też jest w niej napisany.',
    18: 'build powstaje od nowa przy każdym budowaniu, więc w Git tylko by przeszkadzał. Pomiń też katalog .gradle. Za to gradle/wrapper musi być w Git, choć zawiera plik JAR.',
    19: 'Reguła *.jar objęła też wrapper, więc autor go ma, a w Git go nie ma. Dodaj wyjątek !gradle/wrapper/gradle-wrapper.jar i wyślij plik. Instalowanie Gradle tylko ominie kłopot na jednym komputerze.',
    20: 'W Windows łatwo zgubić prawo do uruchamiania, bo ten system go nie używa. Polecenie zapisze je w Git, więc wystarczy raz. Na szybko zadziała też sh ./gradlew, ale wtedy każdy musi o tym pamiętać.',
    21: 'Szukaj linii distributionUrl. Zmień ją przez ./gradlew wrapper --gradle-version. Wersja w build.gradle.kts dotyczy twojego projektu albo pluginów, a nie samego Gradle.',
    22: 'Bez tego Gradle szuka testów starszego JUnit 4. Nowe wersje Gradle zgłaszają wtedy błąd, a starsze pokazywały zielony wynik bez testów. Dlatego po dodaniu pierwszego testu sprawdź raport.',
    23: 'Od Gradle 9 trzeba go dodać samemu, wcześniej Gradle dokładał swój. Wersję ustali biblioteka junit-jupiter. Zakres testRuntimeOnly wystarczy, bo launcher uruchamia testy, a twój kod go nie używa.',
    24: 'Otwórz plik w przeglądarce. Pokaże nazwy testów, czasy i pełny błąd. Terminal skraca opis, dlatego po czerwonym wyniku zacznij od raportu. Pliki XML dla CI są w build/test-results.',
    25: '-x pomija wskazany task, a wszystko inne działa. Przydaje się na chwilę, ale nie na CI, bo wtedy nikt nie pilnuje, czy kod działa. Odpowiednik w Mavenie to -DskipTests.',
    26: 'Bibliotek w nim nie ma, więc java -jar zgłosi brak klasy, jeśli program ich używa. Dostaniesz je z installDist albo osobnego pluginu tworzącego duży JAR. Testy i kod źródłowy też tam nie trafiają.',
    27: 'Plugin application tworzy katalogi bin i lib w build/install. Uruchomisz je bez Gradle, wystarczy Java. gradle jar da tylko twoje klasy. Gotowe archiwum do wysłania zrobi distZip.',
    28: 'run jest taskiem pluginu application. mainClass wskazuje, od czego zacząć, i musi zawierać pakiet, np. shop.App. Sam plugin java wystarczy dla biblioteki, bo jej się nie uruchamia.',
    29: 'Samo mleko Gradle potraktuje jak nazwę taska i zgłosi błąd. --args oddziela argumenty programu od poleceń dla Gradle. Cały tekst w cudzysłowie zostanie podzielony po spacjach.',
    30: 'Ten proces to demon. Nie trzeba za każdym razem uruchamiać Javy od nowa. Dochodzi do tego pomijanie gotowych tasków, ale nawet task, który naprawdę działa, ruszy dzięki demonowi szybciej.',
    31: 'Demony zakończą się też same po kilku godzinach bez pracy. --stop przydaje się, gdy brakuje pamięci albo coś trzyma plik. --no-daemon dotyczy tylko nowego uruchomienia i nie zatrzyma tych, które już działają.',
    32: 'Potem wszystko trzeba zbudować od nowa. W Gradle rzadko jest to potrzebne, bo sam wykrywa zmiany. Biblioteki w ~/.gradle zostają, więc nie trzeba ich pobierać drugi raz.',
    33: 'Bez clean Gradle wykona tylko taski, których dotyczy zmiana. Nawyk pochodzi z innych narzędzi, gdzie stare pliki potrafią zostać. Tutaj usunięta klasa zniknie z wyniku także bez clean.',
    34: 'Gradle bierze najwyższą wersję. Maven wybrałby najbliższą w drzewie. Zwykle to bezpieczniejsze, bo nowsza biblioteka ma stare metody, ale nie zawsze: po dużej zmianie wersji uruchom testy.',
    35: 'Strzałka pokazuje zmianę wersji. Po prawej jest ta, która trafi do programu. To nie błąd, tylko informacja o rozstrzygniętym konflikcie. W programie jest zawsze jedna wersja, nigdy obie.',
    36: 'Bez --configuration dostaniesz kilkanaście list, bo każda konfiguracja ma swoją. runtimeClasspath to wszystko, co jest potrzebne do działania. Lista do kompilacji nazywa się compileClasspath.',
    37: 'Gradle nie powtarza tych samych gałęzi, żeby drzewo było krótsze. Objaśnienie jest pod drzewem. Poszukaj pierwszego wystąpienia tej biblioteki, tam zobaczysz jej zależności.',
    38: 'Gradle ma własny magazyn. Z ~/.m2 czyta tylko po dodaniu mavenLocal(). Dlatego przy obu narzędziach na jednym komputerze ta sama biblioteka zajmuje miejsce dwa razy. Usunięcie build jej nie skasuje.',
    39: 'Dwukropki tworzą ścieżkę: projekt główny, moduł, task. Samo gradle test uruchomi testy wszystkich modułów. Sama nazwa core zostałaby uznana za task, którego nie ma.',
    40: 'include w settings dodaje moduł do projektu. project(...) łączy dwa moduły. Gradle będzie wiedzieć, że core trzeba zbudować wcześniej. Przy pliku JAR podanym wprost ta wiedza by zginęła.',
    41: 'Sam katalog to za mało. Moduły są wypisane w settings.gradle.kts. Dzięki temu Gradle nie bierze przypadkowych katalogów za moduły. Kod w środku może być pusty, a moduł i tak się pojawi na liście.',
    42: 'Często podpowie podobne nazwy. Pełną listę da gradle tasks --all. Gradle nie zgaduje, bo pomyłka mogłaby uruchomić coś innego, niż chcesz, np. publikację. Skróty typu cJ to co innego: muszą pasować dokładnie.',
    43: 'Można skracać nazwy do pierwszych liter, jeśli pasuje tylko jeden task. W skryptach pisz pełne nazwy, bo nowy plugin może dodać drugi pasujący task i skrót przestanie działać.',
    44: 'Tam jest przyczyna. Sekcja Try zawiera zawsze te same ogólne rady. Wyżej, przy nazwie taska z napisem FAILED, znajdziesz szczegóły, np. błędy kompilatora z numerem linii.',
    45: 'Kompilator sprawdzi też, czy nie używasz metod nowszych niż Java 21. Samo targetCompatibility tego nie robi: klasa by powstała, a błąd wyszedłby dopiero u użytkownika. Nie musisz mieć zainstalowanej Javy 21.',
    46: 'Gradle szuka takiej Javy na komputerze i używa jej do kompilacji, testów i uruchamiania. Automatyczne pobieranie wymaga dodatkowego pluginu. Wersji samego Gradle ani składni twojego kodu to nie zmienia.',
    47: '69 to Java 25. Potrzebujesz nowszego Gradle, zmień wersję w wrapperze. Błąd pojawia się, zanim Gradle zajrzy do kodu, bo już plik build.gradle.kts zamienia on na klasy i musi je odczytać.',
    48: 'Mimo to dodaj ten plik. Nazwa JAR nie będzie wtedy zależeć od katalogu. Bez niego Gradle szuka go też w katalogach wyżej. Gdy znajdzie tam cudzy, zatrzyma się: twój projekt nie jest na jego liście.',
    49: 'Domyślnie nazwa pochodzi od katalogu. U kolegi, który sklonował projekt inaczej, byłaby inna, a wtedy skrypty wdrożenia nie znajdą pliku. group trafia do opisu publikowanej biblioteki, nie do nazwy pliku.',
    50: 'Bez tego ustawienia plik nazywa się po prostu app.jar. Wersja w nazwie pomaga poznać, co leży na serwerze. Nie myl jej z wersją Gradle, która jest w plikach wrappera.',
    51: 'W IntelliJ kliknij ikonę odświeżenia. W terminalu Gradle odczyta zmianę sam, dlatego tam budowanie działa, choć IDE podkreśla import na czerwono. Kodu nie trzeba zmieniać.',
    52: 'Dostajesz od razu compileJava, test i jar, a do tego run i installDist. Osobny wpis java nie szkodzi, jest po prostu zbędny. Tak samo java-library i war zawierają już plugin java.',
    53: 'Wbudowane pluginy mają wersję samego Gradle. Pozostałe są pobierane, więc trzeba powiedzieć, które wydanie. Dlatego zmiana wersji Gradle zmienia też działanie pluginu java, a Spring Boot zostaje bez zmian.',
    54: 'Repozytoria pluginów ustawia się osobno, w pluginManagement w settings. Wpis repositories w build.gradle.kts dotyczy bibliotek twojego kodu. W firmie zwykle trzeba ustawić oba miejsca.',
    55: 'Plik to program, który Gradle wykonuje, by poznać projekt. Pracę umieszczaj w taskach, w bloku doLast. Kopiowanie plików wpisane luzem działałoby nawet przy gradle tasks i spowalniało każde polecenie.',
    56: 'build = assemble + check. Pierwszy tworzy pliki, drugi uruchamia testy i kontrole. Gdy chcesz tylko wiedzieć, czy kod jest dobry, check wystarczy. Pluginy jakości kodu podpinają się właśnie do niego.',
    57: 'Plik trafia do build/resources/main, a potem do JAR. compileJava zajmuje się tylko plikami .java. Dlatego w programie czytaj go z classpath, a nie ze ścieżki src/main/resources, której w JAR nie ma.',
    58: 'Zwykle dodasz --configuration runtimeClasspath, by zobaczyć jedną listę. gradle projects pokazuje moduły, a gradle tasks prace do uruchomienia. Skąd wzięła się jedna biblioteka, powie dependencyInsight.',
    59: 'Możesz też podać metodę albo gwiazdkę: --tests "*Price*". Opcja -x działa odwrotnie, bo pomija task. Gdy żaden test nie pasuje do nazwy, Gradle zgłosi błąd, więc literówki nie przeoczysz.',
    60: 'Gradle czeka i obserwuje pliki. Zakończysz go skrótem Ctrl+C lub Ctrl+D. Dobre podczas pisania kodu: zapisujesz plik i od razu widzisz wynik. Uruchamia tylko to, czego dotyczy zmiana.',
    61: 'Zobaczysz np. „Input property … file App.java has changed”. To najszybszy sposób, by zrozumieć, czemu coś nie jest UP-TO-DATE. Na co dzień dodaje za dużo tekstu. Jeszcze więcej pokaże --debug.',
    62: 'Gradle użyje tego, co ma w ~/.gradle. Brakująca biblioteka da błąd. --refresh-dependencies robi odwrotnie: każe sprawdzić serwer jeszcze raz, a --scan wysyła raport do internetu.',
    63: 'Gradle pyta po kolei i bierze z pierwszego, które ją ma. Dlatego na początek daj to, z którego bierzesz najwięcej. Firmowe nazwy warto przypisać do jednego repozytorium przez filtry content.',
    64: 'U ciebie działa, na CI nie. Gradle znajdzie tam nawet starą, własną próbę i użyje jej zamiast oficjalnej wersji. Używaj go tylko do krótkich prób i dopisuj na końcu listy.',
    65: 'Gradle bierze najnowszą pasującą. Ten sam kod może nagle przestać się budować, choć nikt go nie ruszał. Stały numer zmieniasz świadomie, a w Git widać kiedy. Jeśli musisz użyć zakresu, włącz blokadę wersji.',
    66: 'Przeniesie podstawowe ustawienia i biblioteki, a pom.xml zostawi. Własne wtyczki trzeba przenieść ręcznie. Potraktuj wynik jako początek i porównaj JAR z obu narzędzi, zanim usuniesz stary plik.',
    67: 'Np. org.gradle.jvmargs=-Xmx2g. Haseł tam nie wpisuj, bo plik jest w Git. Moduły są w settings.gradle.kts. Możesz też trzymać tam własne wartości i odczytać je w build.gradle.kts.',
    68: 'Plik w katalogu domowym nie trafia do projektu ani do Git. Ma taką samą nazwę jak plik w projekcie, więc uważaj, który edytujesz. Na CI podaj hasło zmienną ORG_GRADLE_PROJECT_nazwa.',
    69: 'Zdarza się to przy przechodzeniu z jednego na drugie. Na stałe szybko pojawią się różnice, bo ktoś doda bibliotekę tylko w jednym miejscu. Gradle nie czyta pom.xml, a Maven nie czyta plików Gradle.',
    70: 'Po zmianie jednego modułu pozostałe zostają pominięte. Dochodzi do tego pamięć podręczna, która potrafi wziąć wynik z innej gałęzi lub z CI. W małym projekcie różnicy prawie nie zauważysz.',
    71: 'Można pisać dowolny kod, więc łatwo przesadzić. Trzymaj build.gradle.kts krótki, a powtarzające się fragmenty przenieś do własnego pluginu. W Mavenie nowa osoba od razu wie, gdzie czego szukać.',
    72: 'Zmiana kosztuje czas i naukę. Dobry powód to np. bardzo długie budowanie albo kroki, których nie da się wygodnie opisać w pom.xml. Maven nadal jest rozwijany i powszechnie używany.',
    73: 'Pierwsze uruchomienie pobiera Gradle, więc potrzebny jest też internet. Potem wersja leży w ~/.gradle/wrapper i sieć nie jest już do tego konieczna. Osobna instalacja Gradle nie jest potrzebna.',
    74: 'Wrapper policzy sumę pobranego pliku i przerwie pracę, gdy jest inna. To ważne, bo Gradle uruchamia się z twoimi prawami i ma dostęp do haseł na CI. Szybkości ani liczby wersji to nie zmienia.',
    75: 'Akcja gradle/actions/wrapper-validation porówna go z oficjalnymi wydaniami. Zmiany w pliku JAR nie widać w przeglądzie kodu, a zielone testy nic nie mówią: podmieniony wrapper może działać poprawnie i robić coś jeszcze.',
    76: 'Podaj pełną nazwę z pakietem: shop.App. Kompilacja przejdzie, bo mainClass to dla Gradle zwykły tekst. Błąd zgłasza dopiero Java przy starcie. Tak samo skończy się literówka albo zła wielkość liter.',
    77: 'Plugin java szuka w src/main/java. NO-SOURCE znaczy: nie ma nic do zrobienia. Budowanie będzie zielone, dlatego łatwo to przeoczyć. Przenieś kod albo wskaż inny katalog w sourceSets.',
    78: 'Brak kodu nie jest dla Gradle błędem. Zdradza go napis NO-SOURCE przy compileJava. Zawartość sprawdzisz przez jar tf. Brakująca biblioteka dałaby błąd kompilacji, a nie pusty plik.',
    79: 'Odwrotnie już nie: zapis bez nawiasów i z apostrofami nie działa w Kotlinie. Dlatego zapis z nawiasami i cudzysłowami jest bezpieczniejszy: zadziała w obu plikach i ułatwi późniejszą zmianę.',
    80: 'compile i testCompile zniknęły w Gradle 7. Sprawdzaj, dla jakiej wersji jest poradnik. testCompile zamień na testImplementation, a runtime na runtimeOnly. Ustawienie wtyczki w starym poradniku też mogło się zmienić.',
    81: 'Budowanie jeszcze działa. Zobaczysz, które miejsce trzeba zmienić przed aktualizacją. Często winny jest stary plugin, wtedy wystarczy jego nowsza wersja. Odkładanie sprawi, że przy Gradle 10 wszystko stanie naraz.',
    82: 'Launcher JVM i Daemon JVM pokazują używaną Javę. Pisz przez ./gradlew, bo samo gradle pokaże wersję zainstalowaną w systemie, a nie tę z projektu. To odpowiednik mvn -v.',
    83: 'Gradle uruchamia się na wskazanej Javie, a gdy zmiennej nie ma, bierze java z PATH. Kod można kompilować inną przez toolchain. options.release mówi tylko, dla jakiej wersji mają powstać klasy.',
    84: 'Im więcej up-to-date po małej zmianie, tym lepiej działa pomijanie pracy. Jeśli bez żadnej zmiany coś ciągle się wykonuje, uruchom z --info i sprawdź dlaczego. Napis nie mówi o błędach: te widać jako FAILED.',
    85: 'Plik źródłowy jest inny, więc kompilacja rusza. Gdy klasy wyjdą takie same, jar jest UP-TO-DATE. Gradle patrzy na treść wyniku, a nie na daty. Nowa linia z komentarzem może jednak zmienić klasę, bo są w niej numery linii.',
    86: 'Do samego pliku JAR testy nie są konieczne. Przed wysłaniem zmian uruchamiaj build. W Mavenie jest inaczej: tam package leży w kolejce za testami, więc JAR powstaje zawsze po nich.',
    87: 'Traktuj to jako wyjście awaryjne. Gradle nie zna wersji ani zależności takiego pliku, więc konfliktu nie wykryje. Lepiej wgrać go do firmowego repozytorium. include służy do dodawania modułów.',
    88: 'Wersje leżą obok siebie w ~/.gradle/wrapper/dists. Dlatego aktualizacja w jednym projekcie nie zepsuje drugiego. Każda wersja ma też własnego demona, więc przy wielu projektach naraz rośnie zużycie pamięci.',
    89: 'Dodaj też wadę: większa swoboda utrudnia czytanie cudzych projektów. Oba korzystają z Maven Central i obsługują moduły. Dobrze brzmi przykład: po zmianie jednego pliku Gradle pomija gotowe taski.',
    90: 'Możesz dopowiedzieć, które cztery pliki trafiają do Git i że wystarczy Java. Wrapper dotyczy samego Gradle. Program z bibliotekami przygotowuje installDist, a to zupełnie inna sprawa.',
    91: 'Mniej api oznacza mniej kompilowania po zmianach i mniej przypadkowych powiązań. Podaj przykład: metoda zwraca JsonObject z Gson, więc użytkownik modułu też musi znać Gson. Wtedy api jest uzasadnione.',
    92: 'W gradle/wrapper są gradle-wrapper.jar i gradle-wrapper.properties. Dwa skrypty są dla Linuksa i Windows, więc trzymaj oba, nawet gdy używasz jednego systemu. settings i build opisują projekt, a nie wrapper.',
    93: 'Granica modułów pilnuje też, kto może używać czyich klas. W drugą stronę zysk jest mniejszy: zmiana w core zwykle każe sprawdzić app. Dlatego do core dawaj kod, który zmienia się rzadziej.',
    94: 'Wrapper ustala tylko wersję Gradle. Javę ustalisz przez toolchain. Katalogu build nie ma sensu porównywać, bo to wynik, a nie przyczyna. Potem sprawdź zmienne środowiskowe i system.',
    95: 'Każdy moduł ma swój plik i może mieć inne pluginy, np. app ma application, a core java-library. Gdy wiele modułów potrzebuje tego samego, zrób własny plugin w buildSrc, zamiast kopiować wpisy.',
    96: 'Możesz też zacząć od gradle init, które przygotuje te pliki. Wrapper dodaj przed pierwszym wysłaniem, żeby inni od razu mieli tę samą wersję. Katalog build nie trafia do Git wcale.',
    97: 'Najpierw musi wiedzieć, jakie są moduły. Potem czyta ich pliki build, a dopiero na końcu uruchamia taski. Dlatego w settings ustawia się też repozytoria pluginów: są potrzebne, zanim ruszy plik build.',
    98: 'Najpewniej sklonuj projekt do nowego katalogu i tam uruchom budowanie. Wykryje to brak gradle-wrapper.jar i pliki, które masz tylko u siebie. Uruchomienie testów w IDE tego nie sprawdzi.',
    99: 'Repozytorium trzeba podać, a gotowe taski są pomijane. Plik kts jest w Kotlinie. Wybór najwyższej wersji to ważna różnica wobec Mavena: ten sam zestaw bibliotek może dać w obu narzędziach inny program.',
    100: 'Do cudzego projektu wystarczy Java i ./gradlew build. Gdy coś cię zdziwi, zadaj dwa pytania: który plugin dał ten task i czemu ruszył albo został pominięty. Na oba odpowie wynik z --info.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co Gradle pomija i dlaczego', t: 'Mały projekt i kilka razy to samo polecenie `gradle jar`. Patrz na słowa obok nazw tasków.\n\n1. **Pierwszy raz.** Obie prace się wykonują, obok nazw nie ma nic.\n2. **Drugi raz, bez zmian.** `UP-TO-DATE`. Gradle porównał pliki wejściowe i wynik, i nie znalazł różnic.\n3. **Zmiana komentarza.** `compileJava` działa, bo plik źródłowy jest inny. Skompilowana klasa wyszła jednak **taka sama**, więc `jar` jest pominięty. Gradle patrzy na treść, a nie na datę.\n4. **Zmiana kodu.** Teraz działają oba taski.\n5. **Usunięty wynik.** Kasujemy sam JAR. Kompilacja jest pominięta, a pakowanie nie.\n6. **Literówka w katalogu.** Kod w `src/java` nie jest widziany. Budowanie się udaje, a w JAR-ze nie ma klasy. Tu Gradle nie pomoże, trzeba zajrzeć do środka.', k: String.raw`=== settings.gradle.kts ===
rootProject.name = "app"
=== build.gradle.kts ===
plugins { java }
=== src/main/java/App.java ===
public class App { public static void main(String[] args) { System.out.println("kubek 20"); } }
=== polecenia ===
gradle jar
# > Task :compileJava
# > Task :jar
# BUILD SUCCESSFUL …
gradle jar
# > Task :compileJava UP-TO-DATE
# > Task :jar UP-TO-DATE
echo '// komentarz na koncu' >> src/main/java/App.java
gradle jar
# > Task :compileJava
# > Task :jar UP-TO-DATE
sed -i 's/kubek 20/kubek 30/' src/main/java/App.java
gradle jar
# > Task :compileJava
# > Task :jar
rm build/libs/app.jar
gradle jar
# > Task :compileJava UP-TO-DATE
# > Task :jar
mkdir src/java && mv src/main/java/App.java src/java/ && rm -r src/main
gradle clean jar
# BUILD SUCCESSFUL …
jar --list --file build/libs/app.jar
# META-INF/
# META-INF/MANIFEST.MF`,
    grafika: { plik: 'slowo-obok', svg: ['tabele', { title: 'Co znaczy słowo obok nazwy taska?', alt: 'Tabela pięciu oznaczeń. Brak słowa oznacza, że task się wykonał. UP-TO-DATE, że nic się nie zmieniło. FROM-CACHE, że wynik wzięto z pamięci podręcznej. NO-SOURCE, że nie było plików wejściowych. SKIPPED, że task wyłączono.', note: 'NO-SOURCE przy compileJava prawie zawsze znaczy zły katalog.', tables: [{ name: 'Oznaczenia w logu', cols: ['w logu', 'znaczenie', 'czy to dobrze?'], rows: [['(nic)', 'task się wykonał', 'tak'], ['UP-TO-DATE', 'nic się nie zmieniło', 'tak, oszczędność'], ['FROM-CACHE', 'wynik z pamięci', 'tak, oszczędność'], ['NO-SOURCE', 'brak plików', 'sprawdź katalog'], ['SKIPPED', 'task wyłączony', 'sprawdź dlaczego']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'no', '4,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: aplikacja z biblioteką i testem', t: 'Kompletny projekt. Możesz go skopiować jako początek własnego.\n\n1. **`application`** daje taski `run` i `installDist`. Zawiera w sobie plugin `java`.\n2. **`options.release`** ustala wersję Javy, dla której powstaje program. Kod działa wtedy także na starszej niż twoja.\n3. **Gson w `implementation`**, JUnit w `testImplementation`. Biblioteka testowa nie trafi do gotowego programu.\n4. **`gradle run --args`** podaje argumenty programowi.\n5. **`gradle build`** uruchamia też test. Gdy kod jest zepsuty, budowanie się zatrzymuje. `gradle jar` testów nie uruchamia.\n6. **`installDist`** tworzy katalog z programem, bibliotekami i skryptem startowym. Taki katalog możesz skopiować na inny komputer z Javą.\n\nPorównaj to z `pom.xml` z lekcji o Mavenie. Informacje są te same, tylko zapis krótszy.', k: String.raw`=== settings.gradle.kts ===
rootProject.name = "cart"
=== build.gradle.kts ===
plugins {
    application
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("com.google.code.gson:gson:2.11.0")
    testImplementation("org.junit.jupiter:junit-jupiter:5.12.2")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<JavaCompile> {
    options.release = 21
    options.encoding = "UTF-8"
}

application {
    mainClass = "shop.Cart"
}

tasks.test {
    useJUnitPlatform()
}
=== src/main/java/shop/Cart.java ===
package shop;

import com.google.gson.Gson;
import java.util.*;

public class Cart {
    record Line(String name, int price) { }

    public static int sum(List<Line> lines) { return lines.stream().mapToInt(Line::price).sum(); }

    public static void main(String[] args) {
        List<Line> lines = new ArrayList<>();
        for (String arg : args) lines.add(new Line(arg.split("=")[0], Integer.parseInt(arg.split("=")[1])));
        System.out.println(new Gson().toJson(lines) + " razem " + sum(lines));
    }
}
=== src/test/java/shop/CartTest.java ===
package shop;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CartTest {
    @Test void sumsPrices() { assertEquals(50, Cart.sum(List.of(new Cart.Line("kubek", 20), new Cart.Line("talerz", 30)))); }
}
=== polecenia ===
gradle -q run --args="kubek=20 talerz=30"
# [{"name":"kubek","price":20},{"name":"talerz","price":30}] razem 50
gradle build
# > Task :test
# BUILD SUCCESSFUL …
sed -i 's/mapToInt(Line::price).sum()/mapToInt(Line::price).max().orElse(0)/' src/main/java/shop/Cart.java
gradle build                                      # błąd
# CartTest > sumsPrices() FAILED
# BUILD FAILED …
gradle -q jar
sed -i 's/max().orElse(0)/sum()/' src/main/java/shop/Cart.java
gradle -q build installDist
ls build/install/cart/lib
# cart.jar
# error_prone_annotations-2.27.0.jar
# gson-2.11.0.jar
bash build/install/cart/bin/cart kubek=20
# [{"name":"kubek","price":20}] razem 20` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„no repositories are defined”.** Brakuje `repositories { mavenCentral() }`.\n- **Budowanie zielone, a JAR pusty.** Kod leży poza `src/main/java`. W logu jest `NO-SOURCE`.\n- **Testy się nie uruchamiają albo brakuje im silnika.** Sprawdź `useJUnitPlatform()` i `junit-platform-launcher`.\n- **Test nie ruszył, choć go uruchamiasz.** Jest `UP-TO-DATE`. Nic się nie zmieniło. Ponów przez `--rerun`.\n- **„Unresolved reference” albo dziwny błąd składni.** Przykład w Groovym wklejono do pliku `.kts`.\n- **`java -jar` nie widzi biblioteki.** Zwykły JAR jej nie zawiera. Użyj `installDist`.\n- **„Could not find or load main class”.** W `mainClass` brakuje pakietu.\n- **U kolegi budowanie nie działa, choć kod jest ten sam.** Używa polecenia `gradle` zamiast `./gradlew`.' },
];
