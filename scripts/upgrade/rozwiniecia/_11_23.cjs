// 11/23 Pluginy Gradle: Shadow, Spring Boot, Checkstyle, własny: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Plugin dodaje do projektu taski i ustawienia. Poznasz te, które spotkasz w pracy: Shadow, Spring Boot, Checkstyle i Spotless. Zobaczysz też, skąd się biorą, i napiszesz **własny**.\n\nPo tej lekcji będziesz umieć:\n\n- zbudować jeden plik, który uruchomi się bez dodatkowych bibliotek,\n- wybrać właściwy JAR z projektu Spring Boot,\n- włączyć kontrolę stylu także w starym projekcie,\n- ocenić, czy obcemu pluginowi można zaufać.' },
    2: { t: 'Zwykły JAR ma tylko twoje klasy. Po `java -jar` Java nie znajdzie w nim bibliotek i zgłosi `NoClassDefFoundError`.\n\nPlugin Shadow dodaje task `shadowJar`, który wkłada do jednego pliku także biblioteki. Powstaje `app-all.jar`, gotowy do uruchomienia. Zwykły JAR nadal jest obok i zwykle jest wiele razy mniejszy.\n\nW Mavenie to samo robi `maven-shade-plugin`.' },
    3: { t: 'Latarkę możesz kupić samą albo z bateriami. Sama jest lżejsza, ale bez baterii nie zaświeci. Zwykły JAR to latarka, a `app-all.jar` to zestaw z bateriami.\n\nKto ma w domu własne baterie, woli samą latarkę. Tak samo jest z biblioteką dla innych: ich projekt ma już swoje wersje i nie chce twoich w środku.' },
    5: { t: 'Z pluginem `application` klasa główna trafia do JAR sama. Bez niego trzeba ją wpisać w `manifest`, bo inaczej Java nie wie, od czego zacząć:' },
    6: { t: 'Pliki usług o tej samej nazwie trzeba połączyć, bo inaczej zostanie tylko jeden i np. zniknie sterownik bazy. Pakiet, który się gryzie z inną wersją tej samej biblioteki, można przenieść pod nową nazwę:' },
    7: { t: 'Plugin `org.springframework.boot` daje między innymi:\n\n1. `bootRun`: uruchamia aplikację.\n2. `bootJar`: tworzy `app.jar` z bibliotekami w `BOOT-INF/lib`.\n3. `bootBuildImage`: tworzy obraz Dockera bez pliku Dockerfile.\n\nBiblioteki leżą w środku jako **osobne pliki JAR**, a czyta je mały program startowy Springa. Shadow robi inaczej: rozpakowuje wszystko do jednego stosu.\n\nTask `jar` też działa i tworzy `app-plain.jar`. To **zwykły** plik bez bibliotek, więc nie uruchamiaj go na serwerze.' },
    8: { t: '- Biblioteki programu: `repositories { }` w projekcie.\n- Pluginy: `pluginManagement { repositories { } }` w `settings.gradle.kts`. Bez wpisu Gradle szuka w **Gradle Plugin Portal**.\n\nTo dwie osobne listy, dlatego biblioteki mogą się pobierać, a pluginy nie. W firmie oba adresy zwykle prowadzą do jednego Nexusa i trzeba je wpisać w **obu** miejscach.' },
    9: { t: '- Mikrousługi Spring Boot: `bootJar` i obraz Dockera.\n- Program do terminala: Shadow albo `installDist`.\n- Spory o spacje w Pull Request kończy Spotless.\n- Checkstyle razem z testami i progiem pokrycia działa w jednym poleceniu: `gradle check`.\n- Firma ma własny plugin z ustawieniami dla wszystkich projektów.\n- CycloneDX tworzy listę składników programu, czyli SBOM.' },
    10: { t: '- Na serwer trafił `app-plain.jar`: „no main manifest attribute”.\n- Shadow w projekcie Spring Boot: niepotrzebny i łatwo psuje pliki z ustawieniami Springa.\n- Plugin spoza Gradle potrzebuje `version`. Wbudowany, np. `java`, jej nie ma.\n- Checkstyle sam dołącza do `check`. Nie dopisuj tego drugi raz.\n- Checkstyle jest wbudowany, ale samo narzędzie pobiera z `repositories`. Bez tej sekcji zgłosi błąd.\n- Plugin Spring Boot nie ustala wersji bibliotek. Potrzebny jest jeszcze BOM.' },
    11: { t: 'Po budowaniu w `build/libs` leżą trzy pliki i nie wiadomo, który jest właściwy. Wersja z Shadow łączy pliki ustawień Springa o tych samych nazwach, więc może się nie uruchomić:' },
    12: { t: 'Zostaje tylko `app.jar`. Skrypt, który kopiuje `build/libs/*.jar`, nie ma już czego pomylić:' },
    13: { t: '- Aplikacja Spring Boot: `bootJar`.\n- Zwykły program w jednym pliku: `shadowJar`.\n- Program z osobnymi bibliotekami i skryptem: `installDist`.\n- **Biblioteka dla innych**: zwykły `jar`. Duży JAR ukryłby cudze klasy i powodował konflikty.\n\nZanim dodasz plugin, zapytaj, czy nie wystarczy krótki task. Własny plugin pisz dopiero wtedy, gdy ten sam kod potrzebny jest w kilku miejscach.' },
    15: { t: '- Do uruchomienia bierz plik z bibliotekami: `app-all.jar` z Shadow albo `app.jar` ze Spring Boot.\n- Pluginy i biblioteki mają osobne listy repozytoriów.\n- Plugin to obcy kod z twoimi uprawnieniami, więc wybieraj znane i ustalaj wersję.\n- Powtarzane ustawienia przenieś do własnego pluginu.' },
  },
  o: {
    1: { A: 'Gson działa tylko w testach', D: 'Klasa App nie ma pakietu' },
    3: { C: 'Oba, najpierw app-plain.jar', D: 'Żaden, potrzebny jest shadowJar' },
    4: { A: 'Dodać plugin Shadow', B: 'tasks.bootJar { enabled = false }', D: 'Zmienić rootProject.name' },
    5: { C: 'Tak, bo bootJar nie dodaje bibliotek', D: 'Nie, Shadow działa tylko w Mavenie' },
    6: { B: 'W ~/.gradle na serwerze', C: 'W katalogu lib obok pliku JAR' },
    7: { C: 'minimize()' },
    8: { A: 'Zmienia katalog, w którym powstaje JAR', B: 'Przenosi klasę główną do manifestu', D: 'Usuwa z JAR nieużywane pakiety' },
    9: { D: 'Oba pliki pod tą samą nazwą' },
    11: { B: 'Uruchomić gradle z --refresh-dependencies', D: 'Usunąć blok pluginManagement' },
    12: { A: 'Gradle zawsze bierze ich najnowszą wersję', B: 'Ich wersja jest w katalogu wersji', D: 'Pobierają się z Maven Central bez numeru' },
    16: { A: 'Poprawiam wszystko w jednym commicie', D: 'Wyłączam Checkstyle w check' },
    17: { A: 'Pierwszy działa na .class, drugi na .java', D: 'Drugi sprawdza tylko testy' },
    18: { A: 'Usunąć spotlessCheck z check', C: 'gradle clean spotlessCheck' },
    19: { B: 'Razem z nową funkcją, w jednym Pull Request', C: 'Formatować tylko na CI', D: 'Formatować w czasie konfliktu Git' },
    20: { A: 'Raportem z pokrycia testami', B: 'Plikiem z wersjami pluginów', D: 'Podpisem gotowego pliku JAR' },
    21: { A: 'Powiększa gotowy JAR', C: 'Zmienia wersję Gradle bez pytania', D: 'Nie działa z --offline' },
    22: { A: 'latest.release', C: 'Bez numeru, Gradle wybierze sam' },
    23: { B: 'Kopiować plik build po każdej zmianie', C: 'Dodać buildSrc w jednym z nich', D: 'Użyć allprojects w jednym z nich' },
    24: { D: 'Nazwę zakończoną słowem Plugin' },
    25: { A: 'Żeby plugin działał z cache', C: 'Żeby plugin miał numer wersji', D: 'Żeby plugin mógł włączyć inny' },
    26: { A: 'Property czyta tylko gradle.properties', B: 'Blok ustawień stoi za wysoko w pliku' },
    27: { B: 'gradle check w pustym katalogu', C: 'Publikacja i próba w innym projekcie', D: 'assertThrows na metodzie apply' },
    30: { A: 'Czyszczę ~/.gradle/caches', B: 'Dodaję brakującą metodę w buildSrc', C: 'Uruchamiam z --rerun-tasks' },
    32: { A: 'Czy plik zawiera kod testów', B: 'Czy użyto mergeServiceFiles', D: 'Czy działa relocate' },
    33: { A: 'Klasa jest w innym module', C: 'Klasa była prywatna', D: 'minimize zmienia nazwy klas' },
    34: { A: 'Katalog META-INF/services', B: 'Pliki module-info.class' },
    35: { B: 'Nie rozpakowuje bibliotek', C: 'Sam usuwa nieużywane klasy', D: 'Działa bez klasy głównej' },
    36: { A: 'Gdy chcesz mieć tylko jeden plik', B: 'Gdy publikujesz bibliotekę dla innych' },
    37: { A: 'gradle bootJar --run', C: 'gradle jar', D: 'gradle bootBuildImage' },
    38: { A: 'Uruchamia aplikację w kontenerze', B: 'Tworzy plik Dockerfile', C: 'Wysyła app.jar na serwer' },
    39: { B: 'Pluginu application', C: 'Wpisu pluginManagement', D: 'Tasku bootRun' },
    40: { A: 'JAR ma zbyt wiele bibliotek', B: 'Brakuje pluginu application', D: 'Klasa główna leży w pakiecie' },
    43: { D: 'Dodać apply false' },
    44: { A: 'Zapis dla pluginów z buildSrc', B: 'Blok z zależnościami testów' },
    45: { C: 'distributionUrl we wrapperze', D: 'dependencyResolutionManagement w settings' },
    46: { A: 'Pluginy nie działają przez Nexusa', B: 'Brakuje version przy bibliotekach', C: 'Pluginy trzeba pobrać ręcznie' },
    47: { B: 'Usunąć regułę dla całego projektu', C: 'Podnieść maxWarnings', D: 'Zmienić dobry kod na gorszy' },
    48: { A: 'Usunąć najwolniejszą kontrolę', B: 'Zwiększyć maxWarnings' },
    50: { A: 'Oba czytają tylko pliki .java', B: 'SpotBugs poprawia kod sam' },
    51: { B: 'Dodać plugin przez buildSrc', C: 'Pominąć numer wersji pluginu', D: 'Uruchomić z --offline' },
    52: { A: 'Plugin pobiera się za każdym razem', B: 'Plugin wyłącza demona' },
    53: { A: 'Usunę katalog .gradle', C: 'Wyłączę też build cache', D: 'Dodam plugin z apply false' },
    55: { B: 'Brakuje pliku checkstyle.xml', C: 'Plugin nie ma wpisu version', D: 'Brakuje pluginManagement' },
    56: { A: 'Dodać exclude w bloku war' },
    57: { A: 'Obraz Dockera i skrypt', C: 'bootRun i bootJar', D: 'Duży JAR z bibliotekami' },
    59: { B: 'Kod używa składni nowszej niż 21', C: 'Wrapper ma złą wersję', D: 'Brakuje wpisu release = 21' },
    61: { C: 'W wyniku gradle tasks', D: 'W pliku verification-metadata.xml' },
    62: { A: 'Gradle 9 ma Shadow w środku', B: 'Zastąpił go bootJar', C: 'Przeszedł do Maven Central bez zmiany id' },
    63: { B: 'finalizedBy(tasks.shadowJar)', C: 'Test JUnit z @Tag("jar")', D: 'gradle run' },
    64: { B: 'Zgłosi błąd kompilacji', D: 'Zapisze oba pod innymi nazwami' },
    65: { A: 'Bo działa bez pluginu java', C: 'Bo ma dostęp do kodu programu', D: 'Bo zmiana w nim niczego nie przelicza' },
    67: { B: 'Wklejam, bo Gradle sprawdzi podpis', C: 'Wklejam, ale tylko na CI', D: 'Dodaję allowInsecureProtocol' },
    68: { A: 'gradle projects', B: 'gradle buildEnvironment', D: 'gradle dependencies' },
    69: { A: 'Usunąć wspólny plugin ze wszystkich modułów', C: 'Wyłączyć zbędne taski przez enabled = false', D: 'Nic, zbędne narzędzia nie kosztują' },
    70: { A: 'Nie, jeden moduł ma jeden język', B: 'Tak, ale Java nie widzi klas Kotlina' },
    71: { B: 'Poprawi kod i zbuduje dalej', C: 'Pominie plik z błędem', D: 'Wypisze ostrzeżenie i skończy na zielono' },
    72: { D: 'build/reports/tests' },
    73: { A: 'Zawsze, reguły są wspólne', C: 'Gdy leży w src/main/java', D: 'Gdy ma własne testy' },
    74: { C: 'Każdy moduł pobrałby plugin osobno' },
    75: { C: 'Dodać apply false w module', D: 'Uruchomić z --refresh-dependencies' },
    76: { B: 'Tak, ale tylko wbudowany', D: 'Tylko plugin z buildSrc' },
    77: { A: 'Listę modułów projektu', C: 'Ostatnie wyniki kontroli', D: 'Czas każdej kontroli' },
    78: { A: 'Zmiana numeru i od razu wydanie', B: 'Zmiana numeru w jednym module na próbę' },
    79: { B: 'W libs.versions.toml', C: 'W settings.gradle.kts', D: 'W pliku gradle.properties' },
    81: { A: 'Reguła w Checkstyle z severity=info', C: 'Wspólny edytor dla wszystkich', D: 'Uwagi w przeglądzie kodu' },
    82: { A: 'maxWarnings = 0', B: 'spotlessApply na CI', C: 'severity = warning' },
    83: { B: 'Na nazwę klasy głównej', C: 'Na wersję Shadow', D: 'Na wersję wrappera' },
    84: { D: 'Nie, wystarczy dodać mergeServiceFiles' },
    85: { A: 'Bo bez nich task się nie uruchomi', C: 'Bo decydują o kolejności tasków', D: 'Bo są wejściem do cache' },
    86: { A: 'Gdy projekt ma wiele modułów', B: 'Gdy plugin nie ma jeszcze testów' },
    88: { D: 'tasks.jar { enabled = false }' },
    89: { A: 'JAR z kodem testów; nie na produkcję', C: 'JAR z zasobami; nie w Dockerze', D: 'JAR z kodem źródłowym; nie dla klientów' },
    90: { A: 'Najnowszy, bo ma najmniej błędów', B: 'Ten z największą liczbą funkcji', C: 'Po liczbie gwiazdek na GitHubie' },
    91: { B: 'Opis reguł w dokumentacji zespołu', C: 'Plik kopiowany do każdego projektu', D: 'buildSrc w największym projekcie' },
    92: { A: 'najnowsza wersja → wydanie → dokumentacja', B: 'kilka pluginów naraz → próba → commit', D: 'próba na CI → commit → stała wersja' },
    93: { A: 'Podnieść wersję pluginu', D: 'Dodać katalog do classpath testów' },
    95: { B: 'Tak, bez niego IDE nie widzi modułów', C: 'Tak, ale tylko w IntelliJ', D: 'Nie, robi to plugin application' },
    96: { A: 'Plugin wbudowany w Gradle', B: 'Plugin sprawdzający nazwy klas', D: 'Plugin włączany przez apply false' },
    97: { A: 'Czy CI ma tę samą wersję pluginu', C: 'Czy CI używa wrappera', D: 'Czy CI ma pluginManagement' },
    98: { A: 'zielone testy, więc plik jest dobry', B: 'zbudowany plik i końcówka plain' },
    100: { B: 'Plugin z portalu jest zawsze sprawdzony' },
  },
  w: {
    1: 'Podczas kompilacji Gradle podał Gson osobno, dlatego błędu nie było. Po java -jar nikt go nie podaje. Zbuduj JAR przez shadowJar albo użyj installDist, który kładzie biblioteki obok.',
    2: 'Zwykły app.jar może powstać obok i jest dużo mniejszy. Do uruchomienia bierz ten z końcówką all. Końcówkę zmienisz przez archiveClassifier. Obraz Dockera i WAR tworzą inne pluginy.',
    3: 'app-plain.jar ma tylko twoje klasy. Po java -jar zgłosi „no main manifest attribute”. Nazwa myli, bo „plain” brzmi jak wersja podstawowa. app.jar ma biblioteki w środku i sam się uruchomi.',
    4: 'Zostanie tylko app.jar, więc nie ma czego pomylić. Wyłączenie bootJar zostawiłoby dokładnie ten zły plik. Uwaga: w module, który jest biblioteką dla innych, zwykły jar musi zostać włączony.',
    5: 'Połączenie bibliotek w jeden stos psuje pliki ustawień Springa o tych samych nazwach: zostaje jeden i część automatycznych ustawień znika. bootJar trzyma biblioteki osobno, więc nic się nie nadpisuje.',
    6: 'Specjalny program startowy umie je stamtąd czytać, bo zwykła Java nie zagląda do JAR w JAR. Shadow rozpakowuje wszystko razem. Dzięki osobnym plikom łatwo sprawdzić przez jar tf, jakie wersje są w środku.',
    7: 'Oba JAR mają plik META-INF/services o tej samej nazwie. Trzeba połączyć ich treść, a nie wybrać jeden. Java czyta z niego listę sterowników, więc drugi istnieje w pliku, ale nikt o nim nie wie.',
    8: 'Przydaje się, gdy twój plik trafi do programu, który ma inną wersję tej samej biblioteki. Po zmianie np. na shop.libs.gson to dwie różne klasy i nie ma konfliktu. Shadow poprawia też miejsca użycia.',
    9: 'Duży JAR ukryłby cudze klasy. Użytkownik nie mógłby ustalić ich wersji ani podnieść tej z luką. Przy zwykłym JAR jego Gradle sam pobierze zależności z listy i rozwiąże konflikty.',
    10: 'Miejsce zmienisz w pluginManagement w settings.gradle.kts. Sekcja repositories w projekcie dotyczy tylko bibliotek. Sama nazwa id wystarczy, bo portal wie, który plik się pod nią kryje.',
    11: 'Bez numeru Gradle szuka tylko wśród wbudowanych i tych już znanych projektowi. mavenCentral() w projekcie nie pomoże, bo dotyczy bibliotek. Ten sam komunikat pojawia się przy literówce w id.',
    12: 'Ich wersja to wersja Gradle. Przychodzą razem z nim, więc niczego nie trzeba szukać. Samego Checkstyle dotyczy osobne toolVersion, bo to oddzielny program, który plugin tylko uruchamia.',
    13: 'Wszystkie moduły używają wtedy tej samej wersji, a główny projekt nie dostaje zbędnych tasków. Moduł włącza plugin samym id, bez numeru. To nie wyłącznik: bez tego wpisu numer trzeba by powtarzać.',
    14: 'Sprawdzisz to przez gradle check -m: na liście będzie checkstyleMain. Inaczej jest z progiem JaCoCo, który trzeba podłączyć. Zbędny wpis nie szkodzi, ale myli osobę, która go czyta.',
    15: 'Plik jest w Git, więc wszyscy mają te same reguły. Katalog build znika po clean, a katalog domowy jest inny u każdego. Położenie możesz zmienić przez configFile, ale lepiej trzymać się zwyczaju.',
    16: 'severity=warning i maxWarnings pilnują, by nie było gorzej. Potem dodawaj reguły po kolei. Jeden wielki commit trudno sprawdzić i zderzy się ze zmianami innych osób.',
    17: 'Formatowanie zostaw Spotless, bo spacji nikt nie powinien poprawiać ręcznie. Checkstyle przydaje się do reguł, których nie da się naprawić automatem, np. zakazu System.out. Dobrze działają razem.',
    18: 'spotlessCheck tylko porównuje, a spotlessApply zapisuje poprawki. Uruchamiaj to przed wysłaniem. Możesz też dodać je do Git jako hook. Samo clean nie zmieni kodu, więc wynik będzie ten sam.',
    19: 'Przegląd zmian będzie czytelny, bo nikt nie szuka nowej funkcji wśród spacji. Numer commita wpisz do .git-blame-ignore-revs, żeby git blame nadal pokazywał prawdziwych autorów linii.',
    20: 'Gdy pojawi się luka, od razu sprawdzisz, które programy zawierają podatną bibliotekę. Lista powstaje podczas budowania i obejmuje też zależności pośrednie. Coraz częściej wymagają jej klienci i przepisy.',
    21: 'Na CI ma dostęp także do haseł wydawania. Sprawdź autora, datę wydania i popularność. Gotowego programu plugin zwykle nie powiększa, dlatego łatwo zapomnieć, że w ogóle uruchamiasz obcy kod.',
    22: 'Inaczej budowanie zmieni się bez zmiany w Git i trudno będzie znaleźć przyczynę. Aktualizuj świadomie, przez Pull Request. Bez numeru Gradle nie wybierze wersji sam, tylko zgłosi błąd.',
    23: 'buildSrc i allprojects działają tylko w jednym projekcie. Opublikowany plugin ma wersję i każdy projekt podniesie ją sam, gdy będzie gotowy. Kopie po kilku miesiącach zaczynają się różnić.',
    24: 'W apply rejestrujesz taski i ustawienia. Id łączysz z klasą w bloku gradlePlugin. Nazwa klasy może być dowolna, a main nie jest potrzebne, bo metodę apply wywołuje sam Gradle.',
    25: 'Np. versionFile { owner = "Ania" }. Wartość domyślną ustawia convention, więc użytkownik wpisuje tylko to, co chce zmienić. Numer wersji podaje się przy publikacji, a nie w ustawieniach.',
    26: 'Blok plugins działa na samym początku, a ustawienia stoją niżej. Przekaż do taska samo Property lub map(...). Wartość zostanie odczytana później, dopiero gdy task ruszy.',
    27: 'To zwykły test JUnit i trwa krótko, bo nie uruchamia budowania. Pełne budowanie testuje się przez GradleRunner z TestKit: tworzysz mały projekt i sprawdzasz wynik. Ręczną próbę trudno powtórzyć po każdej zmianie.',
    28: 'Plugin ma sens, gdy ten sam kod potrzebny jest w kilku miejscach. Wcześniej to dodatkowe pliki i kolejna rzecz do zrozumienia. Skrypt powłoki nie zadziała tak samo w Windows i Linuksie.',
    29: 'Komunikat brzmi „Cannot add task … as a task with that name already exists”. Gradle nie zgaduje, którą wersję wolisz. Zwykle jeden plugin jest zbędny, bo oba służą do tego samego.',
    30: 'Plugin używał czegoś, co usunięto w nowym Gradle. Czyszczenie pobierze ten sam plik. Przed aktualizacją Gradle podnieś pluginy, a ostrzeżenia „deprecated” w starszej wersji powiedzą, które padną.',
    31: 'dependencies pokazuje biblioteki programu. Pluginy mają osobną listę, bo do programu nie trafiają. Zajrzyj tu, gdy plugin zgłasza dziwny błąd: dwa pluginy mogą chcieć innej wersji tej samej biblioteki.',
    32: 'Obejrzyj drzewo zależności. Często jedna mała potrzeba przynosi kilkadziesiąt bibliotek. Opcja minimize() usuwa nieużywane klasy, ale może usunąć za dużo. Testów Shadow domyślnie nie pakuje.',
    33: 'Refleksja to użycie klasy po nazwie zapisanej jako tekst, np. Class.forName. W kodzie nie widać wtedy związku. Wyłącz tę bibliotekę z minimize przez exclude(dependency(…)) i uruchom program.',
    34: 'Podpis dotyczył starego pliku. Po połączeniu już się nie zgadza, więc Java odmawia uruchomienia. MANIFEST.MF zostaw, bo jest w nim klasa główna. Shadow usuwa te podpisy sam.',
    35: 'Własny zapis wystarczy w prostym programie. Problemy zaczynają się przy plikach o tych samych nazwach: trzeba je połączyć, a nie wybrać jeden. Biblioteki rozpakowują oba sposoby.',
    36: 'W Dockerze osobne biblioteki dają mniejsze aktualizacje, bo ich warstwa się nie zmienia. Skrypt ustawia listę bibliotek za ciebie. Java nadal musi być zainstalowana: dołączają ją jlink i jpackage.',
    37: 'Argumenty podasz przez --args="--server.port=9000". Gradle sam skompiluje kod i poda biblioteki. bootJar tylko tworzy plik, a potem trzeba go jeszcze uruchomić przez java -jar.',
    38: 'Potrzebuje działającego Dockera. Bibliotekom i twoim klasom daje osobne warstwy, więc po małej zmianie wysyłasz tylko klasy. Kontenera nie uruchamia: to osobny krok, np. docker run.',
    39: 'Sam plugin nie ustala wersji bibliotek, więc Gradle zgłosi „Could not find” z pustym numerem. Użyj platform z SpringBootPlugin.BOM_COORDINATES albo pluginu io.spring.dependency-management.',
    40: 'Zdarza się w module, który jest tylko biblioteką. Wyłącz tam bootJar i zostaw jar. W aplikacji sprawdź, czy metoda main jest public static i czy plik leży w src/main/java.',
    41: 'JAR z bootJar trzyma klasy w BOOT-INF, więc inne moduły ich nie zobaczą. Najprościej nie włączać tam pluginu Spring Boot, a użyć samego java-library. Wersje Springa da wtedy platform.',
    42: 'Dobry plugin czeka na drugi, np. przez withPlugin, i dopiero wtedy dodaje swoje ustawienia. Są wyjątki, zwłaszcza w starszych pluginach. Opisuje je dokumentacja, a kolejność alfabetyczna to tylko zwyczaj.',
    43: 'Gradle czyta ten blok przed resztą pliku, więc zmiennych jeszcze nie ma. Dzięki temu IDE zna wszystkie ustawienia. Gdy potrzebujesz warunku, użyj apply false i włącz plugin niżej w pliku.',
    44: 'Nadal działa. Przy okazji porządków zamień go na blok plugins: jest krótszy, a IDE lepiej podpowiada. Uważaj na id, bo w starym zapisie podaje się nazwę biblioteki, a w nowym id pluginu.',
    45: 'Ten blok musi być na samym początku pliku settings, bo pluginy są potrzebne przed resztą. repositories i dependencyResolutionManagement dotyczą bibliotek. Wrapper ma jeszcze trzeci, osobny adres.',
    46: 'To dwie osobne listy adresów. Drugą łatwo przeoczyć, bo w domu działa bez niej: Gradle sam zna Plugin Portal. W firmie ten adres jest zablokowany, więc trzeba wskazać Nexusa.',
    47: 'Użyj @SuppressWarnings lub pliku suppressions. Wyjątek bez powodu szybko się rozmnoży, a z powodem można go kiedyś usunąć. Usunięcie całej reguły straci ochronę we wszystkich innych miejscach.',
    48: 'Ustaw enabled zależnie od zmiennej CI albo zrób osobny task. Programista dostaje wynik w sekundy, a nic nie umyka, bo CI sprawdza wszystko. Kontrolę, która ciągle przeszkadza, ludzie zaczną omijać.',
    49: 'Sprawdza wygląd kodu, a nie wynik. Do logiki potrzebne są testy. Import, długość linii i nazwę klasy widać w samym tekście, a o tym, że rabat ma wynosić 10%, narzędzie nie wie.',
    50: 'SpotBugs czyta pliki .class i wskaże np. możliwy null albo niezamknięty plik. Checkstyle czyta tekst kodu. Oba tylko zgłaszają, niczego nie poprawiają. Testów nie zastępuje żadne z nich.',
    51: 'Strona pluginu podaje minimalną wersję Gradle. Podniesienie wrappera zwykle jest lepsze, ale zrób je w osobnym commicie. Inny sposób dodania pluginu nic nie da, bo jego kod jest ten sam.',
    52: 'Konfiguracja działa przy każdym poleceniu, nawet gradle tasks. Sprawdź przez --profile. Zgłoś problem autorowi lub włącz configuration cache. Sam plik pluginu pobiera się tylko raz.',
    53: 'Raport configuration cache wskaże winny plugin. Do czasu poprawki nie włączaj tej opcji na stałe, a pozostałe przyspieszenia zostaw. Build cache działa niezależnie i nie ma z tym problemem nic wspólnego.',
    54: 'Plugin i program to dwie rzeczy. Tak samo jest w pluginie jacoco. version w plugins dotyczy samego pluginu, a wbudowany go nie przyjmuje. Nową wersję narzędzia sprawdź, bo reguły czasem się zmieniają.',
    55: 'Plugin jest wbudowany, ale samo narzędzie trzeba pobrać jak zwykłą bibliotekę. Dodaj mavenCentral(). pluginManagement nie pomoże, bo to lista miejsc dla pluginów, a tu brakuje programu Checkstyle.',
    56: 'Serwer ma własną wersję, a dwie naraz powodują trudne błędy. providedCompile daje klasy tylko do kompilacji i nie wkłada ich do WAR. runtimeOnly zrobiłoby odwrotnie: spakowało i ukryło przed kompilatorem.',
    57: 'Dużego JAR nie tworzy, ale podpowiada Shadow, która klasa jest główna. installDist kładzie biblioteki w lib, a skrypty w bin, osobno dla Windows i Linuksa. bootRun należy do Spring Boot.',
    58: 'Użytkownik może to zmienić zmienną JAVA_OPTS bez budowania. org.gradle.jvmargs dotyczy samego Gradle, a maxHeapSize testów. To trzy różne procesy Javy i każdy ma osobne ustawienie pamięci.',
    59: 'Zainstaluj tę Javę albo dodaj plugin foojay-resolver, który ją pobierze. Innej wersji Gradle nie użyje, bo wtedy wynik zależałby od komputera. release = 21 to co innego: pozwala kompilować nowszą Javą.',
    60: 'To plugin dla całego projektu, a nie dla modułu, bo Java musi być znana przed budowaniem. Dotyczy to wszystkich pluginów ustawień. W dependencies trafiłby do programu, gdzie jest niepotrzebny.',
    61: 'Patrz na datę ostatniego wydania, otwarte zgłoszenia i zgodność z twoim Gradle. Brak wydań od kilku lat to ostrzeżenie: po aktualizacji Gradle nikt go nie poprawi. Lista tasków tego nie powie.',
    62: 'Przy starym id zmień nazwę i wersję. Stare wydania nadal da się pobrać, dlatego projekt działa i nikt nie zauważa problemu aż do aktualizacji Gradle. Takie przenosiny sprawdzaj w README projektu.',
    63: 'Taki krótki test wykryje brak klasy, zanim plik trafi na serwer. gradle run uruchamia klasy z osobnymi bibliotekami, a nie gotowy JAR, więc tego błędu nie pokaże. Dodaj też dependsOn w check.',
    64: 'Która treść zostanie, zależy od kolejności, więc jedna biblioteka traci ustawienia. Dla niektórych formatów są gotowe łączenia. Sprawdź wynik przez jar tf i uruchomienie programu.',
    65: 'build.gradle.kts zostaje krótki i mówi, co jest w projekcie. Ceną jest to, że zmiana w buildSrc zwykle każe przeliczyć więcej tasków. Dla kilku linii w jednym module zwykły task jest lepszy.',
    66: 'implementationClass mówi, którą klasę uruchomić dla tego id. Dzięki temu możesz zmienić nazwę klasy, a projekty nadal działają. W id używa się małych liter i kropek, zwykle z nazwą firmy na początku.',
    67: 'Obcy plugin uruchomi u ciebie dowolny kod, a na CI jeszcze zobaczy hasła. Połączenie http pozwala dodatkowo podmienić plik po drodze. Podpisu Gradle sam nie sprawdza, dopóki tego nie ustawisz.',
    68: 'Porównaj obie listy, np. przez diff. Taski bez grupy zobaczysz dopiero z --all. buildEnvironment pokaże biblioteki pluginu, a nie jego taski. Dokładniejszy opis jest w dokumentacji.',
    69: 'Np. shop.java, shop.spring i shop.publish. Moduł bierze to, czego potrzebuje. Każde zbędne narzędzie wydłuża konfigurację i może zgłosić błąd w module, którego w ogóle nie dotyczy.',
    70: 'Kod Java leży w src/main/java, a Kotlin w src/main/kotlin. Klasy z jednego języka widać w drugim. Dzięki temu stary projekt można przepisywać po jednym pliku, a nie cały naraz.',
    71: 'Dzieje się tak przy severity=error, czyli domyślnie. Ostrzeżenia zatrzymają dopiero po przekroczeniu maxWarnings. Kodu Checkstyle nie poprawia nigdy: pokaże plik, linię i nazwę reguły.',
    72: 'W terminalu też jest lista plików i linii. Raport przydaje się przy dużej liczbie błędów. W config/checkstyle są reguły, a nie wyniki: reguły trafiają do Git, a raport nie.',
    73: 'Nikt go nie poprawia ręcznie, a po następnym budowaniu powstanie od nowa taki sam. Reguły stosuj do własnego kodu. Jeśli trafia do src/main/java, przenieś go do build, wtedy łatwiej go wykluczyć.',
    74: 'Użyj pluginManagement, katalogu wersji albo buildSrc. Gradle na powtórzenia pozwala, dopóki numery są takie same. Przy różnych zgłosi konflikt albo moduły będą budowane w różny sposób.',
    75: 'Zwykle plugin jest w buildSrc lub w głównym projekcie. Moduł włącza go wtedy bez numeru. Gradle nie umie porównać wersji, więc woli przerwać. Drugi numer niczego by nie dał: plugin już działa.',
    76: 'Własny zrobi to przez getPluginManager().apply("java"). Dzięki temu użytkownik wpisuje jedną linię zamiast pięciu. Podwójne włączenie nie szkodzi: Gradle zastosuje plugin tylko raz.',
    77: 'Szybko sprawdzisz, czy nowa kontrola jest naprawdę podłączona. Nic się nie uruchamia, przy każdym tasku stoi SKIPPED. Wyników ani czasów tu nie ma: od tego są raporty i --profile.',
    78: 'Pierwsza liczba wersji się zmieniła, więc spodziewaj się różnic. Zmieniaj jedną rzecz naraz: gdy razem podniesiesz Javę i Gradle, nie dojdziesz, co zepsuło budowanie.',
    79: 'Pluginy potrafią dodawać własne biblioteki. Drzewo pokazuje stan rzeczywisty, a pliki tylko to, co ktoś wpisał. dependencies dotyczy programu, a buildEnvironment samych pluginów.',
    80: 'Dlatego ważni są znani autorzy, stałe wersje i kod w Git. Gradle nie zamyka pluginu w żadnej klatce: może czytać katalog domowy i łączyć się z siecią. Kopii zapasowej też nie robi.',
    81: 'Narzędzie formatuje tak samo u wszystkich, więc temat znika z przeglądów kodu. .editorconfig podpowiada edytorom to samo ustawienie. Edytor każdy może wybrać sam, liczy się wynik.',
    82: 'Sprawdza tylko pliki zmienione względem gałęzi main. Stary kod poprawia się więc stopniowo, przy okazji innych prac. maxWarnings i severity to ustawienia Checkstyle, a nie Spotless.',
    83: 'Jedna biblioteka skompilowana dla Javy 25 wystarczy, by program nie ruszył: UnsupportedClassVersionError. Sam wpis release pilnuje tylko twojego kodu. Uruchom gotowy plik na Javie 21.',
    84: 'compileOnly oznacza: dostarczy ją kto inny, np. serwer. Shadow bierze listę runtimeClasspath, a tam jej nie ma. Zmień na implementation, jeśli nikt jej nie da i program jej naprawdę używa.',
    85: 'Nowa osoba w zespole od razu zobaczy, co plugin potrafi. Bez grupy task działa normalnie, ale jest ukryty i pokaże go dopiero --all. Na kolejność ani na cache te pola nie wpływają.',
    86: 'Opublikowany ma numer wersji. Projekt podnosi ją, kiedy jest gotowy. Dla wielu modułów w jednym repozytorium wystarczy buildSrc: poprawka działa od razu i niczego nie trzeba publikować.',
    87: 'Jest wbudowany i zapisuje plik razem z listą zależności. To temat następnej lekcji. application uruchamia program, a war pakuje aplikację dla serwera: żaden niczego nie wysyła.',
    88: 'Biblioteki zmieniają się rzadko, więc ich warstwa zostaje i Docker jej nie wysyła. Spring Boot umie rozdzielić JAR na warstwy. Jeden duży plik po zmianie jednej klasy trzeba wysłać cały.',
    89: 'Dodaj, że Spring Boot robi to inaczej: trzyma biblioteki jako osobne pliki w środku. Powiedz też dlaczego: użytkownik biblioteki nie mógłby zmienić wersji ukrytych klas i miałby je podwójnie.',
    90: 'Możesz dodać, że czasem wystarczy krótki własny task. Gwiazdki mówią o dawnej popularności, a nie o tym, czy ktoś dziś naprawia błędy. Dobrze brzmi też zdanie o hasłach na CI.',
    91: 'Wspomnij o wersjonowaniu i o Renovate, które podnosi plugin w projektach. Dzięki numerom nowa, ostrzejsza reguła nie zatrzyma wszystkich naraz. Opis w dokumentacji działa tylko, gdy ktoś go czyta.',
    92: 'Dodawaj po jednym. Gdy coś przestanie działać, od razu znasz przyczynę. Dokumentacja na początku oszczędza czas: podaje wymaganą wersję Gradle i znane konflikty z innymi pluginami.',
    93: 'Dobre pluginy biorą pliki z sourceSets, a nie ze stałej ścieżki. Po dopisaniu katalogu zobaczą go też kompilator i IDE. Kopia kodu to dwa miejsca do poprawiania i podwójne klasy.',
    94: 'Reguły mają wtedy numer wersji tak jak zwykła biblioteka, więc projekty podnoszą je świadomie. Najwygodniej ukryć ten wpis w firmowym pluginie, żeby nikt nie musiał go powtarzać.',
    95: 'W IntelliJ wystarczy otworzyć katalog z settings.gradle.kts. Plugin tworzył dawniej pliki projektu dla IDE. Dziś przydaje się rzadko, np. by zaznaczyć katalog z wygenerowanym kodem.',
    96: 'Np. shop.java włącza Javę, wersję, testy i styl w jednym wpisie. Nazwa pochodzi od słowa „konwencja”, czyli umowa w zespole. Plik takiego pluginu wygląda prawie jak zwykły build.gradle.kts.',
    97: 'Lokalnie hasło jest w ~/.gradle/gradle.properties, którego CI nie ma. Najwygodniej podać je jako ORG_GRADLE_PROJECT_nazwa. Gdyby chodziło o adres pluginów, błąd mówiłby o braku pluginu.',
    98: 'Uruchom go w pustym katalogu, poza projektem. Wtedy nic nie pomoże mu przypadkiem. Zielone testy tego nie zastąpią, bo działają na osobnych klasach i bibliotekach, a nie na gotowym pliku.',
    99: 'Pluginy mają własną listę repozytoriów, a kod poprawia Spotless. Shadow w Spring Boot jest zbędny, bo app.jar ma już biblioteki. app-plain.jar to zwykły plik i na serwer nie trafia.',
    100: 'Mało dobrze dobranych pluginów łatwo zrozumieć i aktualizować. Każdy kolejny wydłuża budowanie i jest obcym kodem z twoimi uprawnieniami, także ten z oficjalnego portalu.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jeden program, trzy paczki', t: 'Program używa biblioteki Gson. Budujemy go na trzy sposoby i każdą paczkę uruchamiamy w osobnym katalogu, jak u klienta.\n\n1. **`app.jar`** ma tylko naszą klasę. Startuje i zaraz pada, bo nie ma Gsona.\n2. **`app-all.jar`** z pluginu Shadow ma wszystko w jednym pliku.\n3. **`installDist`** daje katalog: nasz JAR, biblioteki osobno i skrypt. Łatwo podmienić jedną bibliotekę i widać, co jest w środku.\n4. **`relocate`** zmienia nazwę pakietu w dużym pliku. Klasy Gsona leżą teraz w `shop/libs/gson`. Nie pogryzą się z inną wersją u tego, kto dołączy nasz plik.\n\nW dużym pliku jest prawie dwieście cudzych klas i jedna nasza. Dlatego biblioteki nie publikuje się w tej postaci.', k: String.raw`=== settings.gradle.kts ===
rootProject.name = "app"
=== build.gradle.kts ===
plugins {
    application
    id("com.gradleup.shadow") version "9.2.2"
}
repositories { mavenCentral() }
dependencies { implementation("com.google.code.gson:gson:2.11.0") }
application { mainClass = "shop.App" }
tasks.withType<JavaCompile> { options.release = 21 }
// tu dopiszemy relocate
=== src/main/java/shop/App.java ===
package shop;
import com.google.gson.Gson;
import java.util.Map;
public class App { public static void main(String[] args) { System.out.println(new Gson().toJson(Map.of("kubek", 20))); } }
=== polecenia ===
gradle -q jar shadowJar installDist
mkdir klient && cp build/libs/*.jar klient/ && cp -r build/install/app klient/katalog
ls klient
# app-all.jar
# app.jar
# katalog
java -cp klient/app.jar shop.App                   # błąd
# Exception in thread "main" java.lang.NoClassDefFoundError: com/google/gson/Gson
java -jar klient/app-all.jar
# {"kubek":20}
bash klient/katalog/bin/app
# {"kubek":20}
echo 'tasks.shadowJar { relocate("com.google.gson", "shop.libs.gson") }' >> build.gradle.kts
gradle -q shadowJar
jar --list --file build/libs/app-all.jar | grep '/Gson.class'
# shop/libs/gson/Gson.class
java -jar build/libs/app-all.jar
# {"kubek":20}`,
    grafika: { plik: 'ktory-plik', svg: ['tabele', { title: 'Który plik z build/libs wziąć?', alt: 'Tabela pięciu plików i katalogów. app.jar z pluginu java nie ma bibliotek. app-all.jar z Shadow ma je rozpakowane. app.jar ze Spring Boot ma je jako osobne pliki w środku. app-plain.jar ze Spring Boot nie ma bibliotek. Katalog z installDist ma je obok.', note: 'Ta sama nazwa app.jar znaczy co innego w zwykłym projekcie i w Spring Boot.', tables: [{ name: 'Co uruchomi się samo?', cols: ['plik', 'skąd', 'biblioteki', 'java -jar'], rows: [['app.jar', 'plugin java', 'brak', 'nie'], ['app-all.jar', 'Shadow', 'rozpakowane', 'tak'], ['app.jar', 'Spring Boot', 'pliki JAR w środku', 'tak'], ['app-plain.jar', 'Spring Boot', 'brak', 'nie'], ['install/app', 'installDist', 'obok, w lib', 'skrypt w bin']], cell: { '0,3': 'no', '1,3': 'ok', '2,3': 'ok', '3,3': 'no', '4,3': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: własny plugin dla dwóch modułów', t: 'Moduły `core` i `app` mają te same zasady: wersja Javy, kodowanie i limit słów TODO. Zamiast kopiować ustawienia, piszemy plugin w zwykłej Javie.\n\n1. **Katalog `buildSrc`.** Gradle buduje go sam, przed resztą projektu. Wszystko, co w nim jest, widzą pliki build modułów.\n2. **`gradlePlugin`** nadaje klasie nazwę `shop.rules`. Moduł wpisuje ją w `plugins` bez numeru wersji, bo plugin jest w tym samym projekcie.\n3. **`RulesPlugin`** dodaje plugin `java`, ustawienia i task `checkTodo`. Podłącza go do `check`, więc działa w każdym `gradle build`.\n4. **`RulesExtension`** to blok `rules { }`. Każdy moduł może podać własny limit, a domyślny to 0.\n5. **`@InputFiles` i `@OutputFile`.** Dzięki nim drugi raz jest `UP-TO-DATE`. Bez wyniku na dysku task działałby zawsze.\n6. **`app` ma dwa TODO.** Budowanie się zatrzymuje. Podnosimy limit tylko w tym module.\n\nGdy pluginu potrzebuje też inny projekt, przenieś go do osobnego repozytorium i opublikuj.', k: String.raw`=== settings.gradle.kts ===
rootProject.name = "shop"
include("core", "app")
=== buildSrc/build.gradle.kts ===
plugins { ${'`'}java-gradle-plugin${'`'} }
gradlePlugin {
    plugins.create("rules") {
        id = "shop.rules"
        implementationClass = "rules.RulesPlugin"
    }
}
=== buildSrc/src/main/java/rules/RulesExtension.java ===
package rules;
import org.gradle.api.provider.Property;
public interface RulesExtension { Property<Integer> getMax(); }
=== buildSrc/src/main/java/rules/CheckTodo.java ===
package rules;

import java.io.*;
import java.nio.file.*;
import org.gradle.api.*;
import org.gradle.api.file.*;
import org.gradle.api.provider.Property;
import org.gradle.api.tasks.*;

public abstract class CheckTodo extends DefaultTask {
    @InputFiles public abstract ConfigurableFileCollection getSources();
    @Input public abstract Property<Integer> getMax();
    @OutputFile public abstract RegularFileProperty getReport();

    @TaskAction
    public void check() throws IOException {
        long count = 0;
        for (File file : getSources()) {
            count += Files.readString(file.toPath()).lines().filter(line -> line.contains("TODO")).count();
        }
        if (count > getMax().get()) throw new GradleException("Za duzo TODO: " + count + ", dozwolone: " + getMax().get());
        Files.writeString(getReport().get().getAsFile().toPath(), "TODO: " + count);
    }
}
=== buildSrc/src/main/java/rules/RulesPlugin.java ===
package rules;

import org.gradle.api.*;
import org.gradle.api.plugins.JavaPluginExtension;
import org.gradle.api.tasks.compile.JavaCompile;

public class RulesPlugin implements Plugin<Project> {
    @Override
    public void apply(Project project) {
        project.getPlugins().apply("java");
        project.getTasks().withType(JavaCompile.class).configureEach(task -> {
            task.getOptions().getRelease().set(21);
            task.getOptions().setEncoding("UTF-8");
        });
        RulesExtension rules = project.getExtensions().create("rules", RulesExtension.class);
        rules.getMax().convention(0);
        var sources = project.getExtensions().getByType(JavaPluginExtension.class).getSourceSets().getByName("main").getAllJava();
        var checkTodo = project.getTasks().register("checkTodo", CheckTodo.class, task -> {
            task.getSources().from(sources);
            task.getMax().set(rules.getMax());
            task.getReport().set(project.getLayout().getBuildDirectory().file("todo.txt"));
        });
        project.getTasks().named("check").configure(task -> task.dependsOn(checkTodo));
    }
}
=== core/build.gradle.kts ===
plugins { id("shop.rules") }
=== core/src/main/java/Price.java ===
public class Price { public static int cup() { return 20; } }
=== app/build.gradle.kts ===
plugins { id("shop.rules") }
dependencies { implementation(project(":core")) }
=== app/src/main/java/App.java ===
public class App {
    // TODO rabat
    // TODO okno
    public static void main(String[] args) { System.out.println(Price.cup()); }
}
=== polecenia ===
gradle build --continue                          # błąd
# > Task :app:checkTodo FAILED
# > Za duzo TODO: 2, dozwolone: 0
# BUILD FAILED …
echo 'rules { max = 2 }' >> app/build.gradle.kts
gradle build
# > Task :app:checkTodo
# BUILD SUCCESSFUL …
cat app/build/todo.txt; echo
# TODO: 2
gradle :app:checkTodo
# > Task :app:checkTodo UP-TO-DATE` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„no main manifest attribute” na serwerze.** Wysłano `app-plain.jar` albo zwykły `jar`.\n- **`NoClassDefFoundError` po `java -jar`.** W pliku nie ma bibliotek. Weź `app-all.jar`.\n- **„Plugin … was not found”.** Brakuje `version`, jest literówka albo `pluginManagement` nie zna repozytorium.\n- **Biblioteki się pobierają, a plugin nie.** To dwie osobne listy adresów.\n- **Duży JAR nie znajduje sterownika bazy.** Zabrakło `mergeServiceFiles()`.\n- **Checkstyle nie przechodzi w starym projekcie na setkach plików.** Zacznij od progu albo tylko od nowych plików.\n- **Task z własnego pluginu działa za każdym razem.** Nie ma podanych wejść i wyniku.\n- **Po podniesieniu Gradle plugin przestał działać.** Jest za stary. Sprawdź jego zgodność i podnieś wersję.' },
];
