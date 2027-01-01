// 11/30 Projekt końcowy: ten sam sklep w Ant, Mavenie i Gradle, pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'To projekt końcowy rozdziału. Zbudujesz mały sklep **trzy razy**: w Ant, w Mavenie i w Gradle. Kod programu się nie zmieni. Na końcu porównasz trzy gotowe pliki JAR.\n\nPo tej lekcji będziesz umieć:\n\n- przełożyć krok budowania z jednego narzędzia na drugie,\n- zrobić JAR, który działa poza katalogiem projektu,\n- sprawdzić, że test naprawdę zatrzymuje budowanie,\n- porównać wyniki trzech narzędzi poleceniem, a nie na oko.' },
    2: { t: '- `Product`: numer, nazwa, cena.\n- `ProductRepository`: przechowuje produkty.\n- `ProductService`: znajduje najdroższy.\n- `App`: czyta `config.properties` i wypisuje wynik jako JSON.\n- `ProductServiceTest`: sprawdza, czy wybór jest dobry.\n\nDo JSON użyjesz biblioteki **Gson**, a do testu **JUnit**. Projekt jest mały, ale ma wszystko, co sprawia kłopot w dużych: zasób, bibliotekę, test i klasę startową.' },
    3: { t: 'Składniki są te same: kod, plik z ustawieniami, biblioteka. Piekarniki mają inne pokrętła. Po upieczeniu próbujesz każdego ciasta i sprawdzasz, czy smakuje **tak samo**.\n\nJeśli jedno smakuje inaczej, nie zmieniasz przepisu. Szukasz różnicy w ustawieniach piekarnika.' },
    4: { t: 'Gdy znasz jedną kolumnę, łatwo odczytasz pozostałe. W Ant nazwy wymyślasz samodzielnie, w Mavenie to fazy, a w Gradle taski z pluginu:' },
    5: { t: 'Piszesz każdy krok i kolejność. Test stoi przed pakowaniem, bo `jar` od niego zależy. `zipfileset` wkłada do środka zawartość biblioteki, a nie sam plik JAR. Dwa warunki: zasoby kopiujesz własnym `copy`, a `Main-Class` podajesz z pakietem:' },
    6: { t: 'Podajesz zależności i plugin. Kolejność kroków jest gotowa. Duży JAR tworzy `maven-shade-plugin`, a zwykły zostaje obok jako `original-app-1.0.jar`. Profil `prod` zmienia tylko wartość wpisywaną do `config.properties`:' },
    7: { t: '1. W `settings.gradle.kts` podaj nazwę projektu.\n2. Dodaj pluginy `application` i `com.gradleup.shadow`.\n3. Wpisz `mavenCentral()` i zależności.\n4. Ustaw `mainClass` i `useJUnitPlatform()`.\n5. Uruchom `gradle build`, a potem JAR z końcówką `-all`.\n\nZwykły `app-1.0.jar` z tego samego katalogu zgłosi „no main manifest attribute”. Klasę główną wpisuje do manifestu dopiero Shadow.' },
    8: { t: 'Test, który tylko coś wypisuje, niczego nie pilnuje. W każdej wersji **zepsuj go celowo** i sprawdź, że plik JAR nie powstał. W Ant odpowiada za to `failonerror="true"`.\n\nMaven i Gradle zatrzymują się same, ale tylko wtedy, gdy test w ogóle znajdą. Klasę `ProductChecks` Gradle uruchomi, a Maven pominie bez ostrzeżenia, bo nazwa nie pasuje do wzorca.' },
    9: { t: '- Taki mały projekt możesz pokazać na rozmowie o pracę.\n- W nowym zespole szybko przetłumaczysz znane kroki na inne narzędzie. W jednej firmie bywa stary system w Ant, usługi w Mavenie i aplikacja na Androida w Gradle.\n- Przy zmianie narzędzia tak samo porównasz stary i nowy JAR.' },
    10: { t: '- Trzy narzędzia w jednym katalogu służą **tylko do nauki**. W pracy wybierz jedno.\n- Gson w `build.xml`, `pom.xml` i `build.gradle.kts` musi mieć tę samą wersję.\n- Program działa w projekcie, bo widzi jego pliki. Sprawdź JAR w pustym katalogu.\n- Po zmianie `app.env` Ant może zostawić starą wartość, bo `copy` patrzy na daty plików, a nie na ustawienia.\n- `out`, `target`, `build` i `lib` nie trafiają do Git.' },
    11: { t: 'Liczba linii nie mówi, czy wynik jest dobry. Ant potrzebuje ich więcej, bo zapisujesz w nim to, co Maven i Gradle mają ustalone z góry. Dłuższy zapis nie znaczy, że narzędzie czegoś nie potrafi:' },
    12: { t: 'Uruchom każdy JAR i porównaj wyniki. `cmp` nic nie wypisuje, gdy pliki są takie same, i kończy się kodem 0. Dzięki temu to samo sprawdzenie może robić CI:' },
    13: { t: 'Gdy trafisz do projektu z narzędziem, które znasz słabiej. Znajdź swój krok w tabeli i sprawdź odpowiednik.\n\nMożesz też dodać do sklepu własną funkcję i zbudować ją od nowa trzy razy. Tym samym sposobem poznasz każde następne narzędzie: jeden znany projekt i nowy opis budowania.' },
    14: { t: 'Umiesz już zbudować, przetestować i spakować program na trzy sposoby. Narzędzie się zmienia, a droga od kodu do JAR jest ta sama.\n\n- **Ant**: sam opisujesz każdy krok.\n- **Maven**: podajesz dane, a kolejność jest stała.\n- **Gradle**: ma gotowy układ i pozwala dopisać własny kod.' },
  },
  o: {
    1: { A: 'Kolejność wpisów w pliku budowania', C: 'Nazwa i miejsce pliku JAR', D: 'Czas budowania i suma SHA' },
    2: { A: 'src/main/java/shop', B: 'src/resources', C: 'W głównym katalogu projektu, obok pom.xml' },
    3: { B: 'Wpisu Main-Class w manifeście', C: 'Atrybutu classpath w javac', D: 'Biblioteki, która czyta .properties' },
    4: { A: 'Gson był niedostępny już przy kompilacji', B: 'Klasa App jest dla nowszej Javy', D: 'Plik config.properties ma złe klucze' },
    5: { A: 'Uruchomić gradle run', C: 'Sprawdzić sumę SHA-256', D: 'Uruchomić go w katalogu projektu po clean' },
    6: { A: 'Test przenieść za jar', B: 'Dodać haltonerror do javac', C: 'Zmienić nazwę targetu jar na package' },
    7: { B: 'mvn compile', C: 'mvn test', D: 'mvn validate' },
    8: { A: 'gradle jar', B: 'gradle test', D: 'gradle assemble z pluginem application' },
    9: { A: 'target we wszystkich trzech', C: 'out (Ant), build (Maven), target/libs (Gradle)', D: 'Tam, skąd uruchomiono polecenie' },
    10: { A: 'Ant, przez stałe fazy', B: 'Kolejność alfabetyczna nazw', C: 'Kolejność wynika z położenia targetów w pliku' },
    11: { B: 'provided', C: 'runtime', D: 'compile' },
    12: { A: 'testCompileOnly', B: 'testRuntimeOnly', D: 'implementation z useJUnitPlatform()' },
    13: { A: 'app-1.0.jar, bo jest mniejszy', C: 'Oba, bo działają tylko razem', D: 'Dowolny, różnią się tylko nazwą' },
    14: { A: 'Kopią z poprzedniego budowania', B: 'Plikiem z kodem źródłowym', C: 'Dużym JAR sprzed testów' },
    15: { B: 'By zbudować program dla innej Javy', C: 'By przełączać ustawienia przy starcie JAR', D: 'By pominąć testy' },
    16: { A: '-Pprod, działa tak samo', B: '--profile prod', D: 'Osobny plik build.gradle.kts dla środowiska' },
    17: { A: 'Pluginu shade', C: 'Wpisu app.env w manifeście', D: 'Odczytu System.getenv w klasie App' },
    18: { A: 'Jedno, w pom.xml', B: 'Dwa, bo Ant bierze zawsze najnowszą', C: 'Każdy plik Java, który importuje klasę Gson' },
    19: { B: 'Pobiera zawsze najnowsze wersje', C: 'Szuka brakujących klas przy starcie', D: 'Ma te biblioteki w sobie' },
    20: { A: 'Kod i gotowy JAR', B: 'Kod, lib i out', D: 'Wszystko, co jest w katalogu, razem z .gradle' },
    21: { A: 'Od wyrównania wersji Gson', C: 'Od zmiany domyślnej wartości w klasie App', D: 'Od porównania rozmiaru plików' },
    22: { A: 'Tak, w jednym brakuje biblioteki', B: 'Tak, kod skompilowano inaczej', C: 'Tak, ten sam kod musi dać ten sam rozmiar' },
    23: { B: 'Dopisać ją do includes w javac', C: 'Dodać ją do modules w pom.xml', D: 'Dodać ją do sourceSets w Gradle' },
    24: { A: 'Gradle', B: 'Gradle i Maven', D: 'Wszystkie trzy, bo nazwa musi zawierać Test' },
    25: { A: 'Skompiluje wszystko od nowa', C: 'Pominie kompilację, ale powtórzy testy', D: 'Usunie JAR i utworzy go jeszcze raz' },
    26: { A: 'Pomija kompilację i testy', B: 'Kompiluje i testuje od zera', C: 'Kończy się od razu, bo JAR jest aktualny' },
    27: { B: 'compileTestJava', C: 'test', D: 'Żaden, zmiana w src uruchamia wszystko' },
    28: { A: 'run używa starszych klas z cache', B: 'JAR powstał bez zasobów', D: 'Zwykły JAR zbudowano dla innej wersji Javy' },
    29: { A: 'Wybiera klasę do kompilacji', C: 'Podaje nazwę gotowego JAR', D: 'Wskazuje klasę z testami' },
    30: { A: 'Bo Ant nie umie go spakować', B: 'Bo zawiera testy biblioteki', C: 'Bo Java czyta tylko pierwszy katalog w JAR' },
    31: { B: 'exclude("META-INF/services/**")', C: 'archiveClassifier.set("all")', D: 'Zmienię zakres biblioteki na compileOnly' },
    32: { A: 'Szybsze szukanie w kolekcji', B: 'Wyjątek zamiast pustego wyniku', D: 'Pewność, że produkt o tym numerze istnieje' },
    33: { A: 'Bo App nie może mieć metod', C: 'Bo Gson zapisuje tylko klasy Service', D: 'Bo kompilator tego wymaga' },
    34: { A: 'Zwróci null', B: 'Zwróci pusty Optional', C: 'Zwróci produkt z ceną 0 i pustą nazwą' },
    35: { B: 'Nic, max zgłosi wtedy wyjątek', C: 'Nic, max zwróci oba produkty', D: 'Zmieni typ ceny na double' },
    36: { A: 'Bo klasy nie da się zapisać do JSON', B: 'Bo rekord można potem zmieniać', D: 'Bo tylko rekord można zapisać w kolekcji Map' },
    37: { A: 'Jako double: 4.5', C: 'Zaokrąglić do 5', D: 'Jako float: 4.50f' },
    38: { A: 'Java sama znajdzie pakiet shop', B: 'no main manifest attribute', C: 'NoClassDefFoundError: com/google/gson/Gson' },
    39: { B: 'build.gradle.kts, pole group', C: 'gradle.properties', D: 'gradle/libs.versions.toml' },
    40: { A: 'Gradle 9 go wymaga', B: 'Aktualizuje wersje sam', D: 'Zastępuje blok repositories i plik ustawień' },
    41: { A: 'implementation \'g:a:1\'', C: 'implementation: "g:a:1"', D: 'implementation = "g:a:1"' },
    42: { A: 'Plik lib/gson.jar', B: 'Opcję --offline', C: 'Zależność w bloku plugins' },
    43: { B: 'maven-surefire-plugin', C: 'Tylko zależność junit-jupiter', D: 'Blok junit { } w settings.gradle.kts' },
    44: { A: 'useJUnitPlatform()', B: 'Zależność junit:junit:4.13', D: 'Main-Class wskazująca klasę testu' },
    45: { A: 'Bo jedno zadanie nie może użyć dwóch poleceń', C: 'Bo Gradle usuwa katalog target', D: 'Bo każde wymaga innej wersji Javy' },
    46: { A: 'Zbuduje dwa pliki JAR', B: 'Zgłosi błąd o dwóch plikach', C: 'Weźmie zależności z build.gradle.kts' },
    47: { B: 'Wszystkie, na wypadek awarii jednej', C: 'Tę z najkrótszym plikiem', D: 'Zawsze Gradle, bo jest najnowszy' },
    48: { A: 'Duży JAR z Gson w środku', B: 'Wpis Main-Class', D: 'Uruchamianie przez java -jar w pustym katalogu' },
    49: { A: 'api', C: 'testImplementation', D: 'compileOnly' },
    50: { A: 'Nic, implementation wystarczy', B: 'Użyć runtimeOnly', C: 'Dołączyć klasy Gson do JAR biblioteki' },
    51: { B: 'Uruchomi pierwszy target w pliku', C: 'Uruchomi wszystkie targety po kolei', D: 'Wypisze listę targetów' },
    52: { A: 'Uruchomi package', B: 'Uruchomi verify', D: 'Wypisze listę faz i zakończy się sukcesem' },
    53: { A: 'Pobiera tylko nowszą wersję', C: 'Sprawdza sumę kontrolną pliku', D: 'Pomija błąd, gdy pliku nie ma na serwerze' },
    54: { A: 'Ant pobiera wersję z pom.xml', B: 'Trzeba zmienić też import w kodzie', C: 'Nowa wersja została pobrana do katalogu ~/.m2' },
    55: { B: 'filterset działa tylko raz', C: 'Program czyta wartość z manifestu', D: 'Właściwość -D jest słabsza niż ta z build.xml' },
    56: { A: 'By przekazać wartość do programu przy starcie', B: 'By ustawić zmienną środowiskową', D: 'By wartość pojawiła się w nazwie pliku JAR' },
    57: { A: 'mvn package -Pprod -o', C: 'mvn package -Pdev,prod', D: 'mvn install, a potem kopia z ~/.m2' },
    58: { A: 'Zmienia wersję w pom.xml', B: 'Blokuje dalsze zmiany w kodzie', C: 'Zapisuje gotowy JAR w repozytorium' },
    59: { B: 'By potwierdzić, kto go zbudował', C: 'By zaszyfrować plik na czas wysyłania', D: 'By Java sprawdziła ją przy starcie' },
    60: { A: 'JAR → publikacja → testy → tag', B: 'tag → publikacja → testy → próba', D: 'publikacja → próba → testy → poprawianie tagu' },
    61: { A: 'Wersję Gson na zgodną z Javą 21', C: 'Main-Class', D: 'Zakres JUnit' },
    62: { A: 'Metod dodanych w Javie 25', B: 'Składni nowszej niż Java 21', C: 'Literówek w nazwach klas i zmiennych' },
    63: { B: 'gradle build w terminalu IDE', C: 'java -jar gradle.jar build', D: 'Musi najpierw zainstalować tę samą wersję' },
    64: { A: 'settings.xml', B: 'Katalog ~/.m2', D: 'Plik maven.jar położony w katalogu lib' },
    65: { A: 'Tak, polecenie antw', C: 'Tak, przez Ivy', D: 'Tak, Ant jest częścią JDK' },
    66: { A: 'Kolejność importów', B: 'Nazwy katalogów z wynikami', C: 'Liczbę asercji w każdej metodzie testu' },
    67: { B: 'gradle dependencies --configuration compileOnly', C: 'gradle projects', D: 'gradle properties' },
    68: { A: 'Dodał ją plugin Shadow', B: 'Jest zależnością JUnit', D: 'Dodał ją plugin application, by uruchomić App' },
    69: { A: 'Nie, będzie NoClassDefFoundError', C: 'Tak, bo Ant pobiera ją sam', D: 'Tak, bo jest częścią JDK' },
    70: { A: 'Drugi pom.xml w src/web', B: 'Drugi blok application', C: 'Skopiować projekt i połączyć oba pliki JAR' },
    71: { B: 'build.gradle.kts', C: 'ProductServiceTest.java', D: 'Log z ostatniego uruchomienia CI' },
    72: { A: '„Ekspert Ant, Maven i Gradle”', B: '„Znam pom.xml i build.xml”', D: '„Mam doświadczenie w dużych systemach rozproszonych”' },
    73: { A: 'Sprawdzę, czy ostatni wynik jest zielony', C: 'Usunę test i zobaczę, czy budowanie przejdzie', D: 'Uruchomię CI dwa razy' },
    74: { A: 'Tak, różnica jest prawie trzykrotna', B: 'Nie, Maven wygra przy czystym budowaniu', C: 'Tak, a wynik nie zależy od rodzaju projektu' },
    75: { B: 'Ten sam rozmiar plików JAR', C: 'Trzy zielone budowania', D: 'Ta sama liczba zależności w plikach' },
    76: { A: 'Pliki mają różną długość', B: 'Oba programy zakończyły się błędem', D: 'Porównano tylko daty plików' },
    77: { A: 'By wypisać każde polecenie', C: 'By zgłosić nieznaną zmienną', D: 'By uruchomić polecenia równolegle' },
    78: { A: 'mvn test ProductServiceTest', B: 'mvn verify -DskipTests=ProductServiceTest', C: 'mvn test --tests ProductServiceTest' },
    79: { B: 'Testy uruchomią się dwa razy', C: 'Kompilacja zgłosi błąd', D: 'Żaden, jar pomija klasy z końcówką Test' },
    80: { A: 'Plugin shade działa w złej fazie', B: 'Testy leżą w src/test/java', D: 'JUnit ma zakres provided' },
    81: { A: 'Klasa ma dwa konstruktory', C: 'Dwie klasy mają podobne nazwy', D: 'Zależność ma zły zakres' },
    82: { A: 'Pliku budowania', B: 'Katalogu z wynikiem', C: 'Polecenia, które uruchamia testy' },
    83: { B: 'Maven', C: 'Gradle', D: 'Maven, gdy jest profil' },
    84: { A: 'Ant', B: 'Gradle', D: 'Ant, gdy użyto depends' },
    85: { A: 'W pom.xml, w sekcji properties', C: 'W profilu Mavena', D: 'W pliku settings.xml' },
    86: { A: 'shop/App', B: 'App.class', C: 'src/main/java/shop/App.java' },
    87: { B: 'Plik ma końcówkę .properties', C: 'Properties czyta tylko pliki z dysku', D: 'Plik ma złe klucze' },
    88: { A: 'Różnice między Groovy i Kotlin', B: 'Listę pluginów, których używasz', D: 'Nazwy plików konfiguracyjnych i ich długość' },
    89: { A: 'Bo daje mniejsze pliki JAR', C: 'Bo Maven i Gradle go w środku wymagają', D: 'Bo nowe projekty zaczyna się od Ant' },
    90: { A: 'Sprawdzę, czy testy są zielone', B: 'Porównam jego rozmiar z poprzednim', C: 'Uruchomię program w IDE, bo to ten sam kod' },
    91: { B: 'Pełne CI i trzy środowiska', C: 'Katalog wersji i własny plugin', D: 'Podział na moduły' },
    92: { A: 'Uruchomię target o nazwie deploy', B: 'Od razu przepiszę go na Mavena', D: 'Przeczytam po kolei wszystkie klasy Java' },
    93: { A: 'mvn deploy', C: 'mvn install -DskipTests', D: 'mvn versions:use-latest-versions' },
    94: { A: './gradlew projects', B: './gradlew dependencies', C: 'Przez otwarcie katalogu .gradle w edytorze' },
    95: { B: 'Uruchamiać testów', C: 'Budować w czystej kopii', D: 'Czytać pliku CI' },
    96: { A: 'Drugą bibliotekę do JSON', B: 'Więcej profili w pom.xml', D: 'Czwarte narzędzie budowania' },
    97: { A: 'Gdy działa w IDE autora', C: 'Gdy trwa krócej niż minutę', D: 'Gdy w pliku nie ma już ostrzeżeń' },
    98: { A: 'zielone IDE, README, publikacja', B: 'duży JAR w Git, tag, publikacja', C: 'najnowsze wersje wszystkiego i ręczne wydanie' },
    99: { B: 'Każde narzędzie wymaga innego układu pakietów', C: 'Plugin application wpisuje Main-Class do zwykłego JAR', D: 'Zwykły JAR zawiera wszystkie biblioteki' },
    100: { A: 'Najkrótszy plik budowania jest najlepszy', B: 'Zielone IDE wystarczy, by wydać program', D: 'Im więcej narzędzi w projekcie, tym bezpieczniejszy program' },
  },
  w: {
    1: 'Narzędzie jest drogą, a nie celem. Porównuj to, co robi JAR. Katalog, czas i suma SHA mogą być inne, bo każde narzędzie wpisuje własny manifest i daty plików.',
    2: 'Zawartość tego katalogu trafia na początek JAR, więc program czyta ją jako /config.properties. W Ant dodajesz własne copy. Plik obok pom.xml działałby tylko z katalogu projektu.',
    3: '<javac> tworzy tylko klasy. Innych plików nie kopiuje. Kompilator nie wie, że program chce coś czytać, bo nazwa pliku jest zwykłym tekstem. Brak wychodzi dopiero po starcie.',
    4: 'Dołącz bibliotekę do dużego JAR albo wpisz ją w manifeście. Kompilacja się udała, więc wtedy Gson był dostępny. Opcja -cp nie pomoże, bo przy -jar Java ją pomija.',
    5: 'W projekcie program może przypadkiem znaleźć lib albo plik z ustawieniami. Pusty katalog jest podobny do serwera. clean tego nie zmieni: kod, zasoby i lib nadal leżą obok.',
    6: 'Potrzebne są oba: właściwa kolejność i zatrzymanie po błędzie. Bez depends Ant może pominąć test, a bez failonerror zapisze błąd w logu i spokojnie spakuje zepsuty program.',
    7: 'package wykonuje wszystkie wcześniejsze fazy, także test. mvn test zatrzyma się krok wcześniej i JAR nie powstanie. Gdy test zawiedzie, Maven do pakowania w ogóle nie dojdzie.',
    8: 'jar i assemble nie uruchamiają testów. build to assemble oraz check. To częsta pułapka po przejściu z Mavena, w którym pakowanie zawsze poprzedzają testy.',
    9: 'W Ant miejsce wybierasz sam. W pozostałych są domyślne katalogi. Pamiętaj o tym w Dockerfile i skryptach: po zmianie narzędzia najczęściej psuje się właśnie ścieżka do JAR.',
    10: 'Położenie targetu w pliku nie ma znaczenia. Ant czyta depends i najpierw wykonuje to, co tam wpisano. Gdy zapomnisz wpisu, target zadziała na starych plikach albo padnie.',
    11: 'Dzięki temu nie trafi do gotowego programu. Z zakresem compile shade włożyłby JUnit do dużego JAR. provided znaczy coś innego: bibliotekę da serwer.',
    12: 'Biblioteka jest widoczna tylko dla kodu z src/test. testRuntimeOnly nie wystarczy, bo kompilator musi znać adnotację @Test. Tak dodaje się za to launcher.',
    13: 'Plik -all ma w środku Gson. Zwykły JAR zawiera tylko twoje klasy i nie ma Main-Class, więc java -jar od razu zgłosi „no main manifest attribute”.',
    14: 'Plugin shade zastępuje główny plik, a oryginał zachowuje. Nie wdrażaj go: nie ma w nim Gson. Dlatego w Dockerfile zapis target/*.jar jest ryzykowny, bo pasuje do obu.',
    15: 'W projekcie zmienia app.env. Działa podczas budowania, więc dla prod powstaje osobny plik. W dużych programach lepiej podać takie ustawienia przy starcie i mieć jeden JAR.',
    16: 'Skrypt sam decyduje, co z tą wartością zrobi. Samo -Pprod też jest poprawne, ale tylko tworzy właściwość o nazwie prod. Jeśli skrypt jej nie czyta, nic się nie zmieni i nie będzie ostrzeżenia.',
    17: 'Ant używa @…@ domyślnie w filterset. W Mavenie trzeba włączyć filtering i ustawić delimiter, bo domyślnie szuka ${…}. Bez tego plik jest kopiowany bez zmian i program wypisze @app.env@.',
    18: 'To jeden z powodów, by w prawdziwym projekcie mieć jedno narzędzie. Gdy zapomnisz o jednym miejscu, dwa programy zachowają się inaczej, choć kod jest ten sam. Import wersji nie zawiera.',
    19: 'Ant pobiera tylko podany plik. Maven zagląda do POM biblioteki i pobiera też to, czego ona potrzebuje. Gson działa sam, ale większe biblioteki często potrzebują wielu innych.',
    20: 'Wyniki da się odtworzyć jednym poleceniem, a w Git tylko zajmują miejsce. Dodaj też wrapper: jest mały i dzięki niemu każdy buduje tą samą wersją narzędzia.',
    21: 'unzip -p app.jar config.properties pokaże wartość wpisaną podczas budowania. Kod jest wspólny, więc nie on jest winny. Często ktoś zbudował jeden plik z -Pprod albo Ant zostawił starą wartość.',
    22: 'Ważniejsze są klasy, zasoby i wynik działania. Maven dopisuje do META-INF własny pom.xml, Ant informację o sobie, a pliki mogą być też inaczej spakowane. Porównaj listy przez jar tf.',
    23: 'Wszystkie trzy narzędzia biorą cały katalog z kodem. modules i include dotyczą osobnych projektów, a nie klas. Plik budowania zmieniasz dopiero przy nowej bibliotece.',
    24: 'Surefire szuka nazw *Test, Test*, *Tests i *TestCase. Gradle zagląda do klas i szuka adnotacji @Test. Maven nic nie wypisze, a budowanie będzie zielone, więc porównuj liczbę testów.',
    25: 'Wejścia i wyniki są takie same, więc nie ma czego robić. Dotyczy to także testów. Gdy chcesz je powtórzyć mimo braku zmian, użyj --rerun-tasks albo gradle test --rerun.',
    26: 'Maven nie zapamiętuje wyniku testów między uruchomieniami. Kompilator porównał pliki i napisał „Nothing to compile”. Gradle w tej samej sytuacji pominie również testy.',
    27: 'Kod programu się nie zmienił, więc jego klasy są aktualne. Test trzeba skompilować i uruchomić od nowa. Gradle patrzy na wejścia każdego kroku osobno, a nie na cały katalog src.',
    28: 'Zwykły JAR nie ma Gson ani Main-Class. Użyj Shadow albo installDist. Dlatego udane run nie dowodzi, że gotowy plik zadziała u kogoś innego. Zawsze uruchom też sam JAR.',
    29: 'Używa jej run, a plugin Shadow wpisuje ją do manifestu. Podaj pełną nazwę: shop.App. Kompilacja obejmuje wszystkie klasy, więc zła nazwa wyjdzie dopiero przy uruchomieniu.',
    30: 'Podpis biblioteki nie pasuje do nowego pliku i Java mogłaby odmówić uruchomienia. Uwaga: innym bibliotekom META-INF/services jest potrzebne, więc nie wyłączaj wszystkiego bez sprawdzenia.',
    31: 'Pliki o tej samej nazwie zostaną połączone, a nie nadpisane. Wyłączenie services usunęłoby listę klas, przez którą Java znajduje np. sterownik bazy. Program ruszy, ale go nie znajdzie.',
    32: 'Musi zdecydować, co zrobić przy braku. To lepsze niż niespodziewane null, które daje błąd w zupełnie innym miejscu. Optional niczego nie przyspiesza i sam nie rzuca wyjątku.',
    33: 'Test tworzy magazyn, dwa produkty i sprawdza jedną metodę. Gdyby logika była w App, test musiałby uruchomić program i czytać tekst z ekranu. Kompilator przyjąłby obie wersje.',
    34: 'Pusty Optional zwraca samo max, a orElseThrow zamienia go na wyjątek. Dopisz test takiego przypadku i zdecyduj, czy to właściwe zachowanie. Czasem lepiej zwrócić Optional.',
    35: 'max zwraca wtedy jeden z nich, bez żadnego ostrzeżenia. Klient powinien wiedzieć który, np. o niższym numerze. Zasadę dopiszesz do porównania przez thenComparing.',
    36: 'Rekord ma też gotowy konstruktor, metody odczytu i toString. Jego pól nie da się zmienić po utworzeniu. Zwykła klasa też by działała, tylko wymagałaby więcej pisania.',
    37: 'double daje błędy zaokrągleń: 0,1 + 0,2 to w nim 0,30000000000000004. Grosze są liczbą całkowitą, więc dodają się dokładnie. Dobry jest też BigDecimal, np. przy podatkach.',
    38: 'Potrzebna jest pełna nazwa z pakietem. Java szuka pliku App.class na początku JAR, a on leży w shop. „no main manifest attribute” pojawia się, gdy tego wpisu nie ma wcale.',
    39: 'Bez rootProject.name użyta będzie nazwa katalogu, a na CI może być inna. Zmieni się wtedy także nazwa JAR. group w build.gradle.kts to nazwa firmy lub działu, a nie projektu.',
    40: 'W jednym małym projekcie zapis wprost też jest dobry. Katalog sam nic nie aktualizuje: zbiera numery w jednym pliku. Przy dziesięciu modułach zmieniasz dzięki temu jedną linię.',
    41: 'Pierwszy zapis działa w Groovy, czyli w pliku build.gradle. Kotlin wymaga nawiasów, bo to zwykłe wywołanie funkcji, a tekst zapisuje w cudzysłowie. Przykłady z sieci często mieszają oba.',
    42: 'Maven ma Maven Central domyślnie, a Gradle nie. Wpis zależności mówi, czego szukać, a repositories, gdzie. Tryb --offline nic nie da, bo nie ma jeszcze czego wziąć z dysku.',
    43: 'Gradle 9 wymaga, by launcher był podany jawnie. Bez useJUnitPlatform() Gradle szuka testów JUnit 4 i zgłasza, że nic nie znalazł. Surefire należy do Mavena.',
    44: 'Obecne wersje Mavena mają domyślnie właściwy plugin. Bardzo stary Surefire pominąłby testy JUnit 5 bez błędu. useJUnitPlatform() to ustawienie Gradle i w pom.xml nie istnieje.',
    45: 'Każde dostaje własną, czystą maszynę, więc nie pomogą mu pliki po drugim. W jednym zadaniu błąd Mavena zatrzymałby całość i o Gradle niczego byś się nie dowiedział.',
    46: 'Narzędzia nie widzą się nawzajem. Dlatego łatwo zmienić tylko jeden plik i nie dostać żadnego ostrzeżenia. Obie wersje będą zielone, a programy użyją innych bibliotek.',
    47: 'Trzy opisy tego samego budowania to trzy miejsca do pomyłki. Drugie narzędzie nie jest zapasem na wypadek awarii, bo nikt go na co dzień nie sprawdza. Historia zostaje w Git.',
    48: 'Użytkownik biblioteki sam pobierze Gson, bo przeczyta o nim w POM. Duży JAR mógłby się gryźć z jego wersją. Main-Class jest potrzebne programowi, a nie bibliotece.',
    49: 'Użytkownicy nie zobaczą Gson podczas kompilacji, więc możesz go później zmienić. Przy uruchomieniu i tak będzie. Z compileOnly by go zabrakło i program zgłosiłby NoClassDefFoundError.',
    50: 'Kompilator użytkownika musi znać JsonObject, inaczej zgłosi „cannot access JsonObject”. Możesz też zwracać własny typ i ukryć Gson. Wtedy wystarczy implementation.',
    51: 'W projekcie to jar, a przez depends także wcześniejsze kroki. Kolejność w pliku nie gra roli. Listę targetów wypisze dopiero ant -p. Bez default Ant nie wiedziałby, od czego zacząć.',
    52: 'Komunikat brzmi „No goals have been specified for this build”. Możesz ustawić <defaultGoal>, ale czytelniej podać fazę. Ant i Gradle bez nazwy coś robią, więc łatwo o pomyłkę.',
    53: 'Budowanie jest szybsze i działa bez Internetu, gdy plik już jest. Ant sprawdza tylko, czy plik istnieje, a nie czy jest cały lub aktualny. Do sum kontrolnych służy <checksum>.',
    54: 'Dodaj numer do nazwy pliku. Wtedy nowa wersja to nowy plik. Import w kodzie jest taki sam dla obu wersji, więc nic nie zdradzi pomyłki. Pamiętaj też o usunięciu starego JAR.',
    55: 'Dodaj overwrite="true" albo uruchom clean. copy porównuje daty: plik w out powstał później niż źródło, więc jest „aktualny”. Zmiany samej właściwości nie widzi. -D jest silniejsze niż build.xml.',
    56: 'Bez tego Gradle mógłby uznać stary plik za aktualny, bo sam config.properties się nie zmienił. Wpis mówi: ta wartość też jest wejściem. Ant takiej możliwości nie ma, stąd overwrite.',
    57: 'Zaczynasz wtedy od pustego katalogu, bez resztek po dev. Maven zwykle zauważa zmianę zasobów, ale plik usunięty ze źródeł może zostać w target. Przed wydaniem pewność jest ważniejsza niż czas.',
    58: 'Do błędu w wersji 2.0 zawsze znajdziesz właściwy kod. Tag to nazwa commita: nie zmienia pom.xml i nie przechowuje JAR. Dlatego osobno sprawdź, czy numer w projekcie jest taki sam.',
    59: 'Wystarczy sha256sum -c. Zgodność nie mówi jednak, kto plik utworzył, bo podmieniony plik może mieć obok nową sumę. Autora potwierdza podpis. Java przy starcie sumy nie sprawdza.',
    60: 'Publikacja jest ostatnia, bo opublikowanej wersji zwykle nie można podmienić. Tag przed JAR pozwala wpisać numer z Git do pliku. Próba dotyczy dokładnie tego pliku, który wyślesz.',
    61: 'Ant: release w javac, Maven: maven.compiler.release, Gradle: options.release. Pomiń jedno miejsce, a tylko ten JAR zgłosi na serwerze UnsupportedClassVersionError.',
    62: 'release pilnuje twojego kodu, a biblioteka jest już skompilowana. javac zwykle ostrzega lub zgłasza błąd dopiero wtedy, gdy klasa jest potrzebna. Uruchom testy na Javie 21.',
    63: 'Wrapper pobierze właściwą wersję. Potrzebna jest tylko Java. Własna instalacja miałaby inny numer i mogłaby dać inny wynik. W Windows w cmd wpisz gradlew build.',
    64: 'Utworzy go polecenie mvn wrapper:wrapper. Oba elementy dodaj do Git. settings.xml trzyma ustawienia użytkownika, a ~/.m2 pobrane pliki, więc wersji Mavena nie pilnują.',
    65: 'Dobrym zastępstwem jest obraz Dockera albo instrukcja w README. Ant nie jest częścią JDK, a Ivy tylko pobiera biblioteki. To jedna z rzeczy, które trudno odtworzyć po latach.',
    66: 'Ten sam kod w innym otoczeniu to różnica w otoczeniu. Zacznij od wersji bibliotek, bo oba narzędzia inaczej rozstrzygają konflikty. Potem porównaj pamięć, strefę i kolejność testów.',
    67: 'Odpowiednik w Mavenie to mvn dependency:tree. runtimeClasspath to dokładnie to, co widzi działający program. compileOnly pokazałoby biblioteki, których przy starcie właśnie nie ma.',
    68: 'To zależność przechodnia. Nie wpisywałeś jej, a jest potrzebna według opisu Gson. W wyniku stoi wcięta pod gson i po tym poznasz, kto ją przyniósł.',
    69: 'Java pomija nieobecne adnotacje. Przy zwykłej bibliotece byłby NoClassDefFoundError, i to dopiero przy użyciu danej klasy. Dlatego ręczne pobieranie jest ryzykowne.',
    70: 'W Ant trzeba samemu opisać kolejność i ścieżki, np. przez subant. Maven i Gradle same ustalą, że core buduje się przed web. Kopia projektu to dwa miejsca do każdej poprawki.',
    71: 'Podaj w nim też wersję Javy i sposób uruchomienia. Jedno polecenie wystarczy, by sprawdzić, czy wszystko działa. Do pliku budowania i testów nowa osoba zajrzy potem.',
    72: 'Dodaj link do repozytorium i bądź gotowy pokazać zepsuty test. Konkret da się sprawdzić w pięć minut. „Ekspert” zachęca do trudnych pytań, a po małym projekcie nim nie jesteś.',
    73: 'CI powinno być czerwone. Potem cofnij zmianę. Zielony wynik niczego nie dowodzi, bo testy mogły się w ogóle nie uruchomić. Usunięcie testu też da zielony kolor.',
    74: 'Gradle pominął gotowe kroki, a jego demon już działał. To dwa różne pomiary. Porównuj to samo: oba od zera i oba po małej zmianie, każdy po kilka razy.',
    75: 'Porównaj też listę klas, zasoby i wersję Gson. Trzy zielone budowania mówią tylko, że nic nie padło. Rozmiary będą trochę inne nawet wtedy, gdy wszystko jest w porządku.',
    76: 'Kod wyjścia to 0. Przy różnicy cmp podaje jej miejsce i zwraca 1. Sprawdź jednak, czy pliki nie są puste: dwa programy, które nic nie wypisały, też są „identyczne”.',
    77: 'Inaczej skrypt porównałby stare wyniki po nieudanym budowaniu i napisał, że wszystko się zgadza. Wypisywanie poleceń włącza -x, a kontrolę zmiennych -u.',
    78: 'W Gradle: gradle test --tests ProductServiceTest. Łatwo pomylić oba zapisy. W Mavenie słowo bez -D to nazwa fazy, więc „mvn test ProductServiceTest” zgłosi nieznaną fazę.',
    79: 'Trzymaj je osobno: out/classes i out/test. jar pakuje cały katalog i nie wie, co jest testem. Program urośnie, a klasy testów będą szukać JUnit, którego w nim nie ma.',
    80: 'Sprawdź pom.xml lub zapis implementation zamiast testImplementation. Bez podanego zakresu Maven przyjmuje compile, a shade pakuje wszystko z tego zakresu. provided by nie trafiło.',
    81: 'Znajdź, skąd pochodzą obie, i usuń jedną przez exclusions. W dużym JAR zostanie tylko jedna kopia i nie zawsze ta właściwa. Klasy o podobnych nazwach nikomu nie przeszkadzają.',
    82: 'Inaczej nie wiadomo, skąd wzięła się różnica. Plik budowania, polecenie i katalog z wynikiem muszą być inne, bo to właśnie porównujesz. Reszta zostaje taka sama.',
    83: 'Nie zna typowego układu projektu, więc podajesz każdy katalog i krok. W zamian możesz ułożyć je dowolnie. Dłuższy plik to cena tej swobody, a nie brak możliwości.',
    84: 'Fazy są takie same w każdym projekcie, więc łatwo się odnaleźć. W Ant kolejność układa autor, a w Gradle wynika z zależności między taskami, które można zmienić.',
    85: 'W Mavenie potrzebny byłby plugin, bo pom.xml przyjmuje dane, a nie kod. Większą logikę i tak trzymaj w osobnej klasie, np. w buildSrc, żeby dało się ją przetestować.',
    86: 'Pełna nazwa z pakietem: kropki zamiast ukośników, bez .class i bez .java. Ukośniki widać w liście plików z jar tf, stąd częsta pomyłka przy kopiowaniu.',
    87: 'Bez „/” Java szuka obok klasy, czyli w pakiecie shop. Zacznij od jar tf, bo pokaże, czy plik w ogóle jest. Złe klucze dałyby null dopiero przy odczycie wartości.',
    88: 'Dodaj, co zatrzymuje proces po błędzie. Taka odpowiedź pasuje do każdego narzędzia i pokazuje, że wiesz po co jest każdy krok. Nazwy pluginów można sprawdzić w dokumentacji.',
    89: 'Dodaj, kiedy warto taki projekt przenieść, a kiedy nie. Maven i Gradle nie potrzebują Ant do pracy. Nowego projektu dziś się od niego nie zaczyna, bo biblioteki trzeba pobierać ręcznie.',
    90: 'To samo może zrobić CI przy każdym wydaniu. IDE samo dodaje biblioteki i zasoby, więc nie zauważy, że w JAR ich brakuje. Zielone testy też nie sprawdzają gotowego pliku.',
    91: 'Potem dodawaj po jednej rzeczy i za każdym razem buduj. Gdy coś padnie, winna jest ostatnia zmiana. Moduły i własne pluginy mają sens dopiero, gdy pojawi się powód.',
    92: 'Potem uruchom go w czystej kopii i zobacz, jakie pliki powstają. Uważaj na targety, które coś wysyłają. Klasy Javy nie powiedzą, jak są budowane, to opisuje tylko build.xml.',
    93: 'Sprawdzi wszystko i niczego nie wyśle. deploy mógłby opublikować wersję w firmowym repozytorium. install z pominięciem testów nie powie, czy projekt jest w dobrym stanie.',
    94: 'Budowanie razem z testami to ./gradlew build. tasks pokazuje kroki z opisem, a z --all także resztę. projects wypisze moduły, a dependencies biblioteki.',
    95: 'Te polecenia mogą wysłać coś na serwer, a opublikowanej wersji często nie da się cofnąć. Budowanie i testy zmieniają tylko pliki na twoim dysku, więc są bezpieczne.',
    96: 'Budowanie już masz. Teraz rozwijaj program. Baza doda sterownik, test z prawdziwą usługą i ustawienia z zewnątrz, czyli wszystko, z czym spotkasz się w pracy.',
    97: 'Jedno polecenie, bez instrukcji „najpierw skopiuj plik od Ani”. Sprawdzisz to przez git clone do nowego katalogu. IDE autora ma ustawienia, których nie ma nikt inny.',
    98: 'Każdy z tych punktów sprawdzisz jednym poleceniem. Kolejność też jest ważna: tag dostaje kod, który już przeszedł test i próbę. JAR w Git jest zbędny, bo da się go odtworzyć.',
    99: 'Zmieniają się tylko opis budowania i katalog z wynikiem. Main-Class trafia do pliku -all dzięki Shadow, a zwykły JAR ma same twoje klasy i zasoby.',
    100: 'Tak pracuje się w każdym zespole, niezależnie od wybranego narzędzia. „Sprawdzonego” znaczy: z testem, który potrafi zatrzymać budowanie, i z próbą poza katalogiem projektu.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: działa tylko w katalogu projektu', t: 'Program czyta nazwę sklepu z `config.properties`. Uruchamiamy gotowy JAR w dwóch miejscach. To próba, której nie wolno pominąć w żadnym z trzech narzędzi.\n\n1. **W katalogu projektu działa.** Program otwiera plik z katalogu `src`, bo akurat tam jest.\n2. **W pustym katalogu pada.** Klient nie ma twojego `src`. Plik jest wprawdzie w JAR-ze, ale `FileReader` tam nie zagląda.\n3. **`getResourceAsStream` bez ukośnika.** Szuka obok klasy, czyli w pakiecie `shop`. Pliku tam nie ma, więc wynik to `null`.\n4. **Z ukośnikiem na początku.** Szuka od góry classpath. Działa wszędzie, także w pustym katalogu.\n\nTa usterka nie zależy od narzędzia. Dlatego najpierw doprowadź do porządku program, a dopiero potem porównuj trzy budowania.', k: String.raw`=== src/main/java/shop/App.java ===
package shop;
import java.io.*;
import java.util.Properties;
public class App {
    public static void main(String[] args) throws Exception {
        Properties config = new Properties();
        config.load(new FileReader("src/main/resources/config.properties"));
        System.out.println("Sklep " + config.getProperty("name"));
    }
}
=== src/main/resources/config.properties ===
name=Kubki
=== zbuduj.sh ===
rm -rf out && mkdir out && cp src/main/resources/* out/
javac -d out src/main/java/shop/App.java && jar --create --file app.jar --main-class shop.App -C out .
mkdir -p klient && cp app.jar klient/
=== polecenia ===
bash zbuduj.sh
java -jar app.jar
# Sklep Kubki
(cd klient && java -jar app.jar)                      # błąd
# Exception in thread "main" java.io.FileNotFoundException: …
jar --list --file app.jar | grep config
# config.properties
sed -i 's|new FileReader("src/main/resources/config.properties")|App.class.getResourceAsStream("config.properties")|' src/main/java/shop/App.java
bash zbuduj.sh
java -jar app.jar                                     # błąd
# Exception in thread "main" java.lang.NullPointerException: inStream parameter is null
sed -i 's|Stream("config|Stream("/config|' src/main/java/shop/App.java
bash zbuduj.sh
(cd klient && java -jar app.jar)
# Sklep Kubki`,
    grafika: { plik: 'lista-odbioru', svg: ['tabele', { title: 'Lista odbioru dla trzech budowań', alt: 'Tabela pięciu sprawdzeń dla Ant, Mavena i Gradle: plik wynikowy, kto dokłada bibliotekę, kto wpisuje klasę startową, kto kopiuje zasoby i co zatrzymuje budowanie po błędzie testu.', note: 'Ten sam program w pustym katalogu ma dać trzy razy ten sam wynik.', tables: [{ name: 'Co sprawdzić w każdym narzędziu', cols: ['sprawa', 'Ant', 'Maven', 'Gradle'], rows: [['gotowy plik', 'out/app.jar', 'target/app-1.0.jar', 'app-1.0-all.jar'], ['biblioteka w środku', 'zipfileset', 'shade', 'shadowJar'], ['klasa startowa', 'manifest', 'transformer', 'application'], ['zasoby', 'własny copy', 'same', 'same'], ['zły test zatrzymuje', 'haltOnFailure', 'sam', 'sam']], cell: { '3,1': 'host', '4,1': 'host', '3,2': 'ok', '3,3': 'ok', '4,2': 'ok', '4,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: jeden sklep, trzy budowania, jeden wynik', t: 'Całe zadanie końcowe w jednym miejscu. Kod jest wspólny, a opisy budowania są trzy.\n\n1. **Ant** pobiera Gsona przez `get`, kompiluje, kopiuje zasoby, testuje i pakuje. Wszystko napisane wprost. JUnit leży w `lib/junit.jar`.\n2. **Maven** ma zależności i wtyczkę `shade`. Kolejność zna sam.\n3. **Gradle** ma plugin Shadow i te same wersje bibliotek.\n4. **`odbior.sh`** buduje każdą wersję, uruchamia JAR w pustym katalogu i porównuje wyniki przez `cmp`.\n5. **Próba usterki.** Zamieniamy `max` na `min` w kodzie. Każde narzędzie musi zatrzymać się na teście. Sprawdzamy to, bo zielony wynik bez takiej próby niczego nie dowodzi.\n\nWersję Gsona masz w trzech plikach. Gdy ją podniesiesz, zmień wszystkie i uruchom `odbior.sh` jeszcze raz. W prawdziwym projekcie zostaw jedno narzędzie.', k: String.raw`=== src/main/java/shop/Product.java ===
package shop;
public record Product(int id, String name, int price) { }
=== src/main/java/shop/ProductRepository.java ===
package shop;
import java.util.List;
public class ProductRepository {
    public List<Product> findAll() { return List.of(new Product(1, "kubek", 20), new Product(2, "dzbanek", 60), new Product(3, "talerz", 30)); }
}
=== src/main/java/shop/ProductService.java ===
package shop;
import java.util.Comparator;
public class ProductService {
    private final ProductRepository repository;
    public ProductService(ProductRepository repository) { this.repository = repository; }
    public Product mostExpensive() { return repository.findAll().stream().max(Comparator.comparingInt(Product::price)).orElseThrow(); }
}
=== src/main/java/shop/App.java ===
package shop;
import com.google.gson.Gson;
import java.util.Properties;
public class App {
    public static void main(String[] args) throws Exception {
        Properties config = new Properties();
        config.load(App.class.getResourceAsStream("/config.properties"));
        System.out.println(config.getProperty("name") + " " + new Gson().toJson(new ProductService(new ProductRepository()).mostExpensive()));
    }
}
=== src/main/resources/config.properties ===
name=Kubki
=== src/test/java/shop/ProductServiceTest.java ===
package shop;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
class ProductServiceTest {
    @Test void findsMostExpensive() { assertEquals("dzbanek", new ProductService(new ProductRepository()).mostExpensive().name()); }
}
=== build.xml ===
<project default="jar">
    <path id="test.path">
        <pathelement location="out/classes"/><pathelement location="out/test"/>
        <pathelement location="lib/gson.jar"/><pathelement location="lib/junit.jar"/>
    </path>
    <target name="libs">
        <mkdir dir="lib"/>
        <get src="https://repo.maven.apache.org/maven2/com/google/code/gson/gson/2.11.0/gson-2.11.0.jar" dest="lib/gson.jar" skipexisting="true"/>
    </target>
    <target name="compile" depends="libs">
        <delete dir="out"/><mkdir dir="out/classes"/><mkdir dir="out/test"/>
        <javac srcdir="src/main/java" destdir="out/classes" classpath="lib/gson.jar" release="21" includeantruntime="false"/>
        <copy todir="out/classes"><fileset dir="src/main/resources"/></copy>
        <javac srcdir="src/test/java" destdir="out/test" classpathref="test.path" release="21" includeantruntime="false"/>
    </target>
    <target name="test" depends="compile">
        <junitlauncher haltOnFailure="true" printSummary="true">
            <classpath refid="test.path"/>
            <testclasses outputdir="out"><fileset dir="out/test" includes="**/*Test.class"/></testclasses>
        </junitlauncher>
    </target>
    <target name="jar" depends="test">
        <jar destfile="out/app.jar" basedir="out/classes">
            <zipfileset src="lib/gson.jar" excludes="META-INF/**"/>
            <manifest><attribute name="Main-Class" value="shop.App"/></manifest>
        </jar>
    </target>
</project>
=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId><artifactId>app</artifactId><version>1.0</version>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    <dependencies>
        <dependency><groupId>com.google.code.gson</groupId><artifactId>gson</artifactId><version>2.11.0</version></dependency>
        <dependency><groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>5.12.2</version><scope>test</scope></dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId><artifactId>maven-shade-plugin</artifactId><version>3.6.0</version>
                <executions><execution>
                    <phase>package</phase>
                    <goals><goal>shade</goal></goals>
                    <configuration><transformers>
                        <transformer implementation="org.apache.maven.plugins.shade.resource.ManifestResourceTransformer"><mainClass>shop.App</mainClass></transformer>
                    </transformers></configuration>
                </execution></executions>
            </plugin>
        </plugins>
    </build>
</project>
=== settings.gradle.kts ===
rootProject.name = "app"
=== build.gradle.kts ===
plugins {
    application
    id("com.gradleup.shadow") version "9.2.2"
}
version = "1.0"
repositories { mavenCentral() }
dependencies {
    implementation("com.google.code.gson:gson:2.11.0")
    testImplementation("org.junit.jupiter:junit-jupiter:5.12.2")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}
application { mainClass = "shop.App" }
tasks.withType<JavaCompile> { options.release = 21 }
tasks.test { useJUnitPlatform() }
=== odbior.sh ===
set -e
ant -q > ant.log
mvn -q clean package
gradle -q clean build
rm -rf klient && mkdir klient
cp out/app.jar klient/ant.jar
cp target/app-1.0.jar klient/maven.jar
cp build/libs/app-1.0-all.jar klient/gradle.jar
cd klient
for tool in ant maven gradle; do java -jar $tool.jar > $tool.txt; done
cmp ant.txt maven.txt && cmp maven.txt gradle.txt
echo "trzy JAR-y, jeden wynik: $(cat ant.txt)"
=== polecenia ===
bash odbior.sh
# trzy JAR-y, jeden wynik: Kubki {"id":2,"name":"dzbanek","price":60}
sed -i 's/\.max(/.min(/' src/main/java/shop/ProductService.java
ant                                                   # błąd
# BUILD FAILED
mvn clean package                                     # błąd
# [ERROR]   ProductServiceTest.findsMostExpensive:5 expected: <dzbanek> but was: <kubek>
# [INFO] BUILD FAILURE
gradle clean build                                    # błąd
# ProductServiceTest > findsMostExpensive() FAILED
# BUILD FAILED …` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **JAR działa tylko w katalogu projektu.** Program czyta plik z dysku, a nie z classpath.\n- **`NullPointerException` przy wczytywaniu ustawień.** Brakuje ukośnika w nazwie albo w Ant zabrakło `copy`.\n- **Jeden z trzech plików mówi „no main manifest attribute”.** Wzięto `original-app-1.0.jar` albo zwykły JAR z Gradle.\n- **Trzy wyniki są różne.** Porównaj wersję Gsona w trzech opisach.\n- **Ant tworzy JAR mimo zepsutego testu.** Brakuje `haltOnFailure` albo `jar` nie zależy od `test`.\n- **Maven nie uruchomił testu.** Klasa nie kończy się na `Test`.\n- **`cmp` widzi różnicę, a wyniki wyglądają tak samo.** Inne znaki końca linii albo spacja na końcu.\n- **W repozytorium jest katalog `target` lub `out`.** Dopisz je do `.gitignore`.' },
];
