// 11/29 Rozwiązywanie problemów z budowaniem i classpath: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Program się skompilował, a po starcie pada z długim, obcym błędem. Nauczysz się rozpoznawać kilka najczęstszych komunikatów i od razu wiedzieć, **gdzie szukać przyczyny**.\n\nPo tej lekcji będziesz umieć:\n\n- odróżnić cztery błędy z klasami,\n- sprawdzić, z którego JAR Java wzięła klasę,\n- odczytać z numeru, dla jakiej Javy ją zbudowano,\n- szukać przyczyny po kolei, a nie na chybił trafił.' },
    2: { t: '- **ClassNotFoundException**: kod szukał klasy po nazwie, np. przez `Class.forName`, i jej nie znalazł.\n- **NoClassDefFoundError**: klasa była przy kompilacji, a przy uruchomieniu jej nie ma.\n- **NoSuchMethodError**: klasa jest, ale w innej wersji, bez tej metody.\n- **UnsupportedClassVersionError**: klasę zbudowano dla nowszej Javy niż ta, która ją uruchamia.\n\nTylko pierwszy jest zwykłym wyjątkiem (`Exception`) i kompilator każe go obsłużyć. Pozostałe to `Error`: `catch (Exception e)` ich nie złapie.' },
    4: { t: 'Najpierw nazwa błędu, potem pytanie, które warto sobie zadać. Prawie zawsze da się na nie odpowiedzieć jednym poleceniem:' },
    5: { t: 'Najłatwiej zapamiętać błąd, który się samemu zrobiło. Usuń jedną klasę po kompilacji. Zwróć uwagę na dwie nazwy: JVM zgłasza `NoClassDefFoundError`, a jako przyczynę podaje `ClassNotFoundException`:' },
    6: { t: 'Przy dwóch wersjach tej samej biblioteki wygrywa **pierwsza na classpath**. Java nie zna numerów wersji i nie ostrzega, że druga istnieje. Pokaże za to, z którego pliku wzięła klasę:' },
    7: { t: '1. Kiedy pada: przy kompilacji, w testach czy po starcie?\n2. Przeczytaj nazwę błędu i **całą** pierwszą linię.\n3. Zjedź do ostatniego `Caused by`.\n4. Sprawdź jedną rzecz: classpath, wersję biblioteki lub wersję Javy.\n5. Zmień jedną rzecz naraz i uruchom ponownie.\n\nGdy błąd zniknie, wróć na chwilę do starego stanu. Jeśli wtedy znów się pojawi, masz dowód, że to była ta przyczyna.' },
    8: { t: '- `Could not find artifact` lub `Could not find`: zła nazwa, zła wersja albo brak repozytorium.\n- `package … does not exist`: brakuje zależności lub ma zły zakres.\n- `release version 25 not supported`: narzędzie działa na starszej Javie.\n- `Unsupported class file major version 69`: ta wersja Gradle lub pluginu nie zna jeszcze Javy 25.\n- `./gradlew: Permission denied`: skrypt nie ma prawa uruchamiania w Linuksie.\n- `There are test failures`: budowanie jest dobre, a zawiódł test.' },
    9: { t: '- Po aktualizacji jednej biblioteki pada zupełnie inna, bo obie używały trzeciej, wspólnej.\n- U ciebie działa, a na serwerze jest starsza Java.\n- Program działa w IDE, a `java -jar` nie widzi bibliotek.\n- Na rozmowie o pracę: „czym różni się ClassNotFoundException od NoClassDefFoundError?”' },
    10: { t: '- Ant nie zgłasza literówki w `${nazwa}`. Zostawia ten tekst bez zmian.\n- `java -cp lib/* -jar app.jar`: opcja `-cp` jest wtedy **pomijana**.\n- W pliku JAR wielkość liter w nazwach ma znaczenie także w Windows.\n- Stary plik `.class` po usuniętej klasie ukrywa błąd do pierwszego `clean`.\n- Błąd w kodzie `static` widać dobrze tylko za pierwszym razem. Potem jest już samo `Could not initialize class`.' },
    11: { t: 'Komunikat wskazuje katalog, a winna jest nazwa właściwości. Znak rozpoznawczy to `${…}` w treści błędu. Taki tekst zostaje tylko wtedy, gdy Ant nie znalazł wartości:' },
    12: { t: 'Target `check` zatrzyma budowanie z jasnym opisem, gdy brakuje ustawienia. Bez niego błąd pojawiłby się kilka kroków dalej, w miejscu, które nie jest winne. Gdy tylko szukasz przyczyny, wystarczy `<echo>` z nazwą i wartością:' },
    13: { t: '- **Jaka Java?** `java -version`, `mvn -v`, `gradle -v`.\n- **Dla jakiej Javy jest klasa?** `javap -v`, wiersz `major version`.\n- **Skąd wersja biblioteki?** `mvn dependency:tree` lub `gradle dependencyInsight`.\n- **Z którego pliku jest klasa?** `java -verbose:class`.\n- **Co jest w JAR?** `jar tf app.jar`.\n- **Czego brakuje w JAR?** `jdeps -v app.jar` i słowa `not found`.' },
    14: { t: 'Komunikat o wersji klasy podaje liczbę. Od niej odejmij **44**, a dostaniesz wersję Javy: 61 to Java 17, 65 to Java 21, 69 to Java 25.\n\nLiczba jest zapisana na początku każdego pliku `.class`, zaraz po znaku `CAFEBABE`. JVM czyta ją przed resztą, dlatego odmawia od razu, zanim wykona choć jedną linię. Nowsza Java uruchomi starsze klasy, ale nie odwrotnie.' },
    15: { t: '- Te błędy mają wspólne źródło: przy uruchomieniu jest **co innego** niż przy kompilacji.\n- Nazwa błędu mówi, czego szukać: brakującej klasy, innej wersji albo innej Javy.\n- Czytaj pierwszą linię i ostatnie `Caused by`.\n- Szukaj różnicy, a nie błędu w swoim kodzie.' },
  },
  q: {
    55: 'Gradle: „Unresolved reference \'implementaton\'”. Co poprawisz?',
    61: 'Kompilator zgłasza błąd „unmappable character (0xBF) for encoding UTF-8”. Co zrobić?',
  },
  o: {
    1: { A: 'Czy klasa Price ma błąd składni', C: 'Czy klasa Price ma metodę main', D: 'Czy Maven jest w najnowszej wersji' },
    2: { A: 'kompilator nie znalazł importu', B: 'klasa jest, ale nie ma szukanej metody', C: 'klasę zbudowano dla nowszej wersji Javy' },
    3: { B: 'Metoda jest prywatna w nowej wersji Javy', C: 'Brakuje całej biblioteki na classpath', D: 'Program zbudowano dla nowszej wersji Javy' },
    4: { A: 'Plik klasy jest uszkodzony', B: 'Brakuje 4 klas z biblioteki', D: 'Klasę zbudowano dla Javy 21, a działa Java 25' },
    5: { A: 'Uruchomić program z --release 21', C: 'Zbudować go na JDK 25 z opcją -source 21 w manifeście', D: 'Zmienić liczbę w pliku .class' },
    6: { A: 'java -version App', B: 'jar tf app.jar', C: 'javac -version App.java i pierwszy wiersz wyniku' },
    7: { B: 'Gson wymaga opcji -verbose:class', C: '-cp przyjmuje tylko katalogi', D: 'Opcja -cp musi stać po -jar' },
    8: { A: 'W pierwszej linii', B: 'W pierwszym „Caused by”', D: 'W ostatniej linii zaczynającej się od słowa „at”' },
    9: { A: 'Utworzę katalog o tej nazwie', C: 'Ukośniki w ścieżce Windows', D: 'Atrybut destdir' },
    10: { A: 'Kończy budowanie błędem', B: 'Wstawia pusty tekst', C: 'Wstawia pusty tekst i wypisuje ostrzeżenie w logu' },
    11: { B: '<echo message="${db.url}"/>', C: '<property name="db.url"/>', D: '<available property="db.url"/>' },
    12: { A: 'Biblioteki nie ma przy uruchomieniu', B: 'Biblioteka jest w dwóch wersjach', D: 'Katalog z kodem powinien mieć nazwę com.google.gson' },
    13: { A: 'Biblioteka testowa nie jest pobierana', C: 'Najpierw trzeba uruchomić mvn test', D: 'Zakres test wymaga wpisu w modułach' },
    14: { A: 'Biblioteka ma zakres test', B: 'JDK jest starsze niż biblioteka', C: 'Kod programu nie używa żadnej klasy z Gson' },
    15: { B: 'mvn clean', C: 'mvn -o', D: 'mvn -X' },
    16: { A: 'W kodzie użyto starej składni', B: 'Biblioteka wymaga Javy 25', D: 'Na serwerze, gdzie działa program, jest starsza Java' },
    17: { A: 'Maven zawsze pokazuje wersję z pom.xml', C: 'Maven ma w sobie własne JDK', D: 'java pokazuje wersję kompilatora' },
    18: { A: 'Wersję Git i nazwę gałęzi', B: 'Liczbę testów', C: 'Kodowanie i układ plików w edytorze' },
    19: { B: 'Program działa, pakiet się nie liczy', C: 'ClassCastException', D: 'Java sama szuka klasy w katalogu wyżej' },
    20: { A: 'Czy metoda main jest publiczna', B: 'Czy klasa ma konstruktor', D: 'Czy klasa nie jest zbudowana dla nowszej Javy' },
    21: { A: 'Klasy nie ma w manifeście', C: 'Klasa jest w złym pakiecie', D: 'Klasa jest w dwóch plikach JAR' },
    22: { A: 'Za drugim razem brakuje już pliku klasy', B: 'Drugi błąd zgłasza kompilator', C: 'JVM próbuje jeszcze raz i trafia na inną linię' },
    23: { B: 'Działa i z katalogu, i z JAR', C: 'Nie działa ani z katalogu, ani z JAR', D: 'Z JAR działa, a z katalogu nie' },
    24: { A: 'Plik istnieje, ale jest pusty', B: 'Plik ma złe kodowanie', D: 'Plik jest otwarty w innym programie' },
    25: { A: 'java -version', C: 'jar tf', D: 'javap -v' },
    26: { A: 'Tę z wyższą wersją', B: 'Żadną, zgłosi błąd', C: 'Tę, która była ostatnio zmieniana' },
    27: { B: 'CI używa surowszego kompilatora', C: 'Klasa jest nadal w Git', D: 'IDE dopisało import' },
    28: { A: 'Metodę, której nikt nie używa', B: 'Klasę z nowszej wersji Javy', D: 'Klasę, do której nie ma kodu źródłowego' },
    29: { A: 'Hasła do bazy', C: 'Tabeli shop', D: 'Uruchomionego serwera bazy' },
    30: { A: 'Maven ukrywa ostrzeżenia o zakresie runtime', B: 'Sterownik jest częścią JDK', C: 'Sterowniki są kompilowane dopiero przy starcie programu' },
    31: { B: 'Wpisu Main-Class w manifeście', C: 'Zależności o zakresie test', D: 'Konstruktora z parametrem' },
    32: { A: 'Sterownik miał zakres runtime', B: 'JAR ma wpis Class-Path', D: 'Sterowników JDBC nie wolno pakować do dużego JAR' },
    33: { A: 'Wpis Main-Class', C: 'Wersję Javy na serwerze', D: 'Kolejność na classpath' },
    34: { A: 'Usunąć całe ~/.m2', B: 'Uruchomić mvn clean', C: 'Zmienić wersję biblioteki na inną i tak zostawić' },
    35: { B: 'gradle dependencies --write-locks', C: 'gradle tasks --all', D: 'gradle build --scan' },
    36: { A: 'Pobrano 2.0.17 zamiast uszkodzonej 1.7.36', B: 'Na classpath będą obie wersje', D: 'Dozwolone są wersje od 1.7.36 do 2.0.17' },
    37: { A: 'Obie wersje trafią na classpath', C: 'Budowanie się nie uda, bo wersje się gryzą', D: 'Tej wersji nie ma w repozytorium' },
    38: { A: 'Dodać <optional>true</optional>', B: 'Uruchomić mvn -U', C: 'Usunąć z ~/.m2 wszystkie pozostałe wersje' },
    39: { B: 'Kompilator sprawdza metody menu później', C: 'Biblioteka wczytuje się dopiero po minucie', D: 'JVM ukrywa błędy do pierwszego kliknięcia' },
    40: { A: 'Nic, int zawsze pasuje do long', B: 'ClassCastException przy wywołaniu', D: 'Program zadziała, ale wynik może mieć ucięte bity' },
    41: { A: 'Wszystkie zgłasza kompilator', C: 'Oznaczają brak całej klasy', D: 'Dotyczą tylko klas abstrakcyjnych' },
    42: { A: 'Tak, bo Exception łapie wszystko', B: 'Tak, jeśli try jest w metodzie main', C: 'Tak, bo jego przyczyną jest ClassNotFoundException' },
    43: { B: 'Kod się nie skompiluje', C: 'Java i tak zakończy program', D: 'Wyjątek zostanie rzucony drugi raz' },
    44: { A: 'log.error(e.getMessage())', B: 'e.toString()', D: 'log.error("Bardzo poważny błąd: " + e.getMessage())' },
    45: { A: 'Bo nie da się tego zapisać w jednym commicie', C: 'Bo błąd zawsze wróci', D: 'To dobry sposób, jeśli testy są zielone' },
    46: { A: 'Tak, jeśli błąd był w teście', B: 'Tak, ale tylko na CI', C: 'Tak, jeśli budowanie jest potem zielone' },
    47: { B: 'Cały log razem ze ścieżkami', C: 'Nazwę swojej klasy i numer linii', D: 'Ostatnią linię BUILD FAILURE' },
    48: { A: 'Samą nazwę błędu', B: 'Zdjęcie ostatnich linii', D: 'Cały katalog projektu razem z target i ~/.m2' },
    49: { A: 'git stash', C: 'git blame na pom.xml', D: 'git tag' },
    50: { A: 'Nic, więc to błąd sprzętu', B: 'Kolejność plików w Git', C: 'Pliki .class w repozytorium same się zestarzały' },
    51: { B: 'Lista jest pusta', C: 'Metoda działa tylko w ArrayList', D: 'Brakuje importu' },
    52: { A: 'JDK 25 nie umie budować dla Javy 17', B: 'Brakuje opcji -parameters', D: 'Klasa ma numer wersji 69 zamiast 61' },
    53: { A: 'W target/classes', C: 'W ~/.m2/repository', D: 'W pliku pom.xml' },
    54: { A: 'Lista tasków', B: 'Pełny stacktrace', C: 'Historia ostatnich budowań' },
    55: { B: 'Wersję biblioteki', C: 'Brak repozytorium', D: 'Import w klasie Javy' },
    56: { A: 'Uruchomić --refresh-dependencies', B: 'Zaktualizować wrapper', D: 'Dodać plugin java jeszcze raz' },
    57: { A: 'Skopiuję task do głównego projektu', C: 'Dodam opcję --stacktrace', D: 'Usunę settings.gradle.kts' },
    58: { A: 'Biblioteka wymaga nowszej Javy', B: 'Kod skompilowano z release 17', C: 'Projekt ma 69 niezgodnych plików klas' },
    59: { B: 'Tak, bo Gradle kompiluje w swoim procesie', C: 'Tak, chyba że użyto Kotlin DSL', D: 'Nie, bo Gradle nie potrzebuje Javy' },
    60: { A: 'W systemie brakuje czcionki', B: 'Klasę zbudowano dla starszej Javy', D: 'Program działa z inną strefą i językiem' },
    61: { A: 'Dodać opcję -Xlint:none', C: 'Zamienić polskie litery w nazwach klas', D: 'Zwiększyć release' },
    62: { A: 'Atrybutu default w project', B: 'Pliku MANIFEST.MF', C: 'Katalogu out zapisanego w Git' },
    63: { B: 'ant -v', C: 'ant pack -quiet', D: 'ant -version' },
    64: { A: 'JAR nie ma Main-Class', B: 'Java jest za stara', D: 'Użytkownik nie ma prawa do pliku JAR' },
    65: { A: 'Kod wymaga nowszej Javy', C: 'javac działa tylko w katalogu projektu', D: 'Kompilator trzeba pobrać z Maven Central' },
    66: { A: 'Dodaję pamięć', B: 'Zmieniam adres bazy', C: 'Uruchamiam program jeszcze raz i czekam' },
    67: { B: 'Złe hasło', C: 'Brak sterownika', D: 'Baza nie ma tabeli' },
    68: { A: 'Loginu do repozytorium', B: 'Wersji Mavena', D: 'Zbyt długiej ścieżki do projektu' },
    69: { A: 'Wersję biblioteki', C: 'Certyfikat serwera', D: 'Zakres zależności' },
    70: { A: 'Serwer nie działa', B: 'Hasło jest błędne', C: 'Biblioteki nie ma w tym repozytorium' },
    71: { B: 'Od razu podwoić -Xmx', C: 'Uruchomić testy bez raportów', D: 'Zmniejszyć liczbę klas' },
    72: { A: 'Za duża lista w pamięci', B: 'Brak biblioteki', D: 'Zbyt wiele wątków działających jednocześnie' },
    73: { A: 'jdeps', C: 'javap', D: 'java -verbose:class' },
    74: { A: 'Tak, brak testów to brak błędów', B: 'Tak, testy były w cache', C: 'Tak, bo wszystkie testy wykonano poprzednim razem' },
    75: { B: 'Czy klasa testu ma metodę main', C: 'Czy metody testów zwracają boolean', D: 'Czy zależność ma zakres compile' },
    76: { A: 'Filter usunięto z Javy 17', B: 'Brakuje serwera Tomcat', D: 'Filter trzeba teraz pisać samodzielnie' },
    77: { A: 'Tak, brakowało tylko pliku', C: 'Tak, jeśli ma zakres provided', D: 'Nie, stary JAR trzeba jeszcze dopisać do manifestu' },
    78: { A: 'Klasa nie ma metody equals', B: 'Obiekt jest pusty', C: 'Klasa jest w dwóch pakietach o różnych nazwach' },
    79: { B: 'Kod był błędny, ale Maven go poprawił', C: 'Zależność miała zły zakres', D: 'Maven zawsze wymaga clean' },
    80: { A: 'mvn dependency:tree', B: 'mvn validate', D: 'mvn help:describe -Dplugin=compiler' },
    81: { A: 'Przy każdym budowaniu na CI', C: 'By pominąć pobieranie bibliotek', D: 'By pokazać tylko błędy' },
    82: { A: 'Poprawiam od końca listy', B: 'Uruchamiam clean', C: 'Poprawiam wszystkie, a potem kompiluję' },
    83: { B: 'clean → aktualizacja bibliotek → restart', C: 'wersja Javy → pamięć → składnia klasy', D: 'przepisanie klasy → testy → wdrożenie → sprawdzenie' },
    84: { A: 'Czy WAR ma Main-Class', B: 'Czy port jest wolny', D: 'Czy WAR zawiera wszystkie biblioteki serwera' },
    85: { A: 'Wersja Javy w obrazie', C: 'Main-Class w manifeście', D: 'Zakresy zależności' },
    86: { A: 'Na dysku brakuje miejsca', B: 'Plik logu ma złą końcówkę', C: 'Program zbudowano jako inny użytkownik' },
    87: { B: 'Zapisać numer linii w komentarzu', C: 'Złapać ten błąd w main', D: 'Zostawić -X włączone na stałe' },
    88: { A: 'To samo, tylko w innej wersji Javy', B: 'Pierwszy: inna wersja klasy. Drugi: brak metody', D: 'Pierwszy zgłasza kompilator, a drugi JVM po starcie' },
    89: { A: 'Dopisuję tę metodę do swojej klasy', C: 'Buduję ten sam kod jeszcze raz', D: 'Łapię błąd i zwracam wartość domyślną' },
    90: { A: 'Od wdrożenia jeszcze raz tego samego', B: 'Od zwiększenia pamięci', C: 'Od przeniesienia na serwer całego katalogu projektu' },
    91: { B: '17', C: '25', D: '11' },
    92: { A: 'Uruchomić z --release 17', B: 'Ustawić release 17 w swoim projekcie', D: 'Zmienić zakres biblioteki na provided' },
    93: { A: 'Plik musi leżeć w META-INF', C: 'Ma błędną nazwę pakietu', D: 'Narzędzie nie zna słowa module w kodzie Javy' },
    94: { A: 'Że zawiódł test', B: 'Że kod się nie kompiluje', C: 'Że brakuje biblioteki w repozytorium' },
    95: { B: 'Brak biblioteki na classpath', C: 'Klasa dla nowszej Javy', D: 'Zła nazwa pakietu' },
    96: { A: 'Uruchamia task bez cache', B: 'Zapisuje raport z testów', D: 'Pokazuje drzewo wszystkich zależności' },
    97: { A: 'Tak, bo cache często się psuje', C: 'Tak, bo pliki i tak są w projekcie', D: 'Nie, bo zniknie wtedy kod projektu' },
    98: { A: 'clean, restart, ponowna instalacja', B: 'pominięcie testów, wdrożenie, obserwacja', C: 'kilka zmian naraz, budowanie, następne zmiany' },
    99: { B: 'Java 17 uruchomi klasy z --release 25', C: 'Opcja -cp działa razem z -jar', D: 'Ant zgłasza błąd przy nieznanej właściwości' },
    100: { A: 'Każdy taki błąd to pomyłka w kodzie', B: 'Po restarcie większość błędów znika', D: 'Im więcej zmian naraz, tym szybciej znajdziesz powód' },
  },
  w: {
    1: 'Kompilator widział klasę, więc kod jest dobry. Brakuje jej dopiero przy uruchomieniu. Porównaj zawartość JAR (jar tf) z classpath w poleceniu. Przy błędzie składni klasa w ogóle by nie powstała.',
    2: 'Nazwa jest zwykłym tekstem, więc kompilator nie sprawdzi, czy taka klasa istnieje. Dlatego często wychodzi to przy pluginach i sterownikach, których nazwę wpisano w pliku ustawień.',
    3: 'Klasa istnieje, ale bez tej metody. Gdyby brakowało całej biblioteki, dostałbyś NoClassDefFoundError. Sprawdź dependency:tree lub dependencyInsight: zwykle inna zależność przyniosła własną wersję.',
    4: '69 − 44 = 25, a 65 − 44 = 21. Pierwsza liczba dotyczy klasy, druga uruchomionej Javy. Nowsza Java uruchomi stare klasy, ale nie odwrotnie, bo stara nie zna nowego formatu.',
    5: 'Możesz nadal budować na JDK 25. Liczy się ustawienie release: wpisuje do klas numer 65 i pilnuje, by nie użyć metod nowszych niż Java 21. Opcja przy uruchamianiu już nic nie zmieni.',
    6: 'Od tej liczby odejmij 44, a dostaniesz wersję Javy. jar tf pokaże tylko nazwy plików. Sprawdź też klasę z biblioteki, bo to często ona, a nie twój kod, jest zbyt nowa.',
    7: 'Wpisz Class-Path do manifestu, zbuduj duży JAR albo uruchom przez -cp z nazwą klasy. Java nie ostrzega, że pominęła opcję, i to najbardziej myli. Kolejność opcji nie ma tu znaczenia.',
    8: 'Każda warstwa programu opakowuje błąd we własny. Ostatni jest tym pierwotnym. Pierwsza linia mówi zwykle tylko, co się nie udało, np. „nie wystartowano aplikacji”, a powód jest na dole.',
    9: 'Tekst ${…} w komunikacie znaczy, że taka właściwość nie istnieje. Tu jest scr zamiast src. Utworzenie katalogu o tej nazwie uciszyłoby błąd, a Ant nie skompilowałby żadnej klasy.',
    10: 'Dlatego błąd pojawia się dopiero później, w innym miejscu. Czasem nie ma go wcale: powstaje katalog o nazwie ${out.dir}. Maven i Gradle w większości takich miejsc zatrzymają się wcześniej.',
    11: 'Umieść to w targecie, od którego zależą pozostałe. echo tylko wypisze ${db.url} i budowanie pójdzie dalej. unless znaczy „zakończ błędem, chyba że ta właściwość jest ustawiona”.',
    12: 'Brakuje zależności lub ma zły zakres, np. test albo runtime. To błąd kompilatora, więc program jeszcze nie działał. Nazwy katalogów w twoim projekcie nie mają z tym związku.',
    13: 'Usuń zakres, jeśli potrzebuje jej sam program. Biblioteka jest pobrana na dysk, ale Maven nie podaje jej przy kompilacji src/main. Dzięki temu do programu nie trafi np. JUnit.',
    14: 'Sprawdź numer w Maven Central. Drugi powód to brak firmowego repozytorium. Maven szuka artefaktu, zanim zacznie kompilować, więc sam kod nie ma tu żadnego znaczenia.',
    15: 'Maven zapamiętał, że pliku nie było, i nie pyta ponownie przez pewien czas. -U każe sprawdzić jeszcze raz. clean usuwa tylko target, a -o w ogóle zabrania pytać serwer.',
    16: 'Sprawdź mvn -v. Terminal, IDE i CI mogą używać różnych JDK. Kompilator zna tylko swoją i starsze wersje. Serwer nie ma tu nic do rzeczy, bo błąd jest już przy kompilacji.',
    17: 'java bierze się z PATH, a Maven najpierw patrzy na JAVA_HOME. Ustaw oba na to samo JDK i otwórz nowy terminal. Maven nie ma własnej Javy, zawsze używa tej z komputera.',
    18: 'IDE ma własne JDK i samo dodaje biblioteki do classpath. W terminalu musisz to zrobić samodzielnie. Pełne polecenie, którego użyło IDE, zobaczysz w pierwszej linii okna Run.',
    19: 'Wejdź katalog wyżej i podaj pełną nazwę: java -cp out shop.App. Nazwa klasy zawiera pakiet, a katalogi muszą mu odpowiadać. Java znalazła plik, ale w środku jest inna nazwa.',
    20: 'Tu brakuje jednej litery. Java nie sprawdza nazwy podczas pakowania, więc błąd widać dopiero przy starcie. Gdy klasa jest, a zawodzi main, komunikat mówi o metodzie main.',
    21: 'Szukaj wyżej w logu ExceptionInInitializerError. Tam jest właściwy powód, np. brak pliku lub zły format liczby. Sama nazwa NoClassDefFoundError myli, bo klasa jest na miejscu.',
    22: 'Pierwszy to ExceptionInInitializerError, następne to NoClassDefFoundError. Kod static działa tylko raz. Po nieudanej próbie klasa jest oznaczona jako zepsuta do końca pracy programu.',
    23: 'System plików Windows zwykle nie rozróżnia wielkości liter, ale wpisy w JAR już tak. Dlatego w IDE obrazek widać, a w gotowym programie jest null. Popraw nazwę w kodzie lub pliku.',
    24: 'Sprawdź jar tf i ukośnik na początku ścieżki. Dopiero użycie null da NullPointerException, często w zupełnie innej linii. Dla pustego pliku dostałbyś normalny strumień bez danych.',
    25: 'Wypisuje dużo linii, więc filtruj je po nazwie klasy. Przy każdej jest source, czyli plik JAR lub katalog. jar tf powie, że klasa jest w danym pliku, ale nie, że to jego użyto.',
    26: 'Java nie zna wersji bibliotek. Liczy się kolejność. Nie ma też ostrzeżenia, dlatego druga wersja może leżeć tam latami. Maven i Gradle pilnują, by została jedna.',
    27: 'Kompilator znalazł stary plik w target i uznał, że klasa istnieje. CI zaczyna od pustego katalogu. clean usuwa wynik poprzedniego budowania i pokazuje prawdziwy stan.',
    28: 'Dodaj -cp z bibliotekami, by nie zgłaszał ich jako brak. Nie wykryje klas szukanych po nazwie tekstowej, np. przez Class.forName. Kodu źródłowego jdeps nie potrzebuje, czyta pliki .class.',
    29: 'Dodaj sterownik jako runtime lub runtimeOnly. Sprawdź też literówki w adresie, bo sterownik poznaje po nim, czy to jego baza. Przy złym haśle byłby już komunikat od samej bazy.',
    30: 'Sterownik jest wyszukiwany dopiero po uruchomieniu programu. Kompilatorowi wystarcza interfejs Connection, który jest w JDK. Dlatego zielone budowanie nie dowodzi, że połączenie zadziała.',
    31: 'Plik ma nazwę interfejsu, a w środku pełną nazwę klasy, która go realizuje. Bez niego lista jest po prostu pusta, bez żadnego błędu. Klasa potrzebuje konstruktora bez parametrów.',
    32: 'Dwie biblioteki miały plik o tej samej nazwie. Połącz je: ServicesResourceTransformer lub mergeServiceFiles(). Klasy sterownika są w JAR, ale nikt nie wie, że trzeba ich szukać.',
    33: 'Porównaj rozmiar i sumę SHA. Czasem pod nazwą .jar zapisano stronę HTML z błędem. Brak Main-Class daje inny komunikat: „no main manifest attribute”, bo wtedy plik da się otworzyć.',
    34: 'Usunięcie wszystkiego zadziała, ale pobieranie potrwa dużo dłużej, a biblioteki wgrane ręcznie znikną. clean nie rusza ~/.m2. Zmiana wersji tylko ominie zepsuty plik.',
    35: 'Dodaj --configuration runtimeClasspath, by zobaczyć to, co widzi działający program. Wynik pokazuje, kto prosił o każdą wersję i dlaczego wygrała ta jedna. tasks wypisze tylko nazwy tasków.',
    36: 'Gradle wybrał wyższą, bo prosiła o nią inna biblioteka. Na classpath będzie tylko jedna. Przy zmianie pierwszej liczby, jak tu z 1 na 2, sprawdź, czy stara biblioteka na niej działa.',
    37: 'Zobaczysz to z opcją -Dverbose. Wygrała wersja położona bliżej twojego projektu, nawet jeśli jest starsza. Budowanie się uda, a kłopot może wyjść dopiero w działaniu.',
    38: 'Potem sprawdź drzewo i uruchom testy. Wpis w twoim pom.xml jest najbliżej, więc wygrywa z każdym innym. -U sprawdza tylko nowe pliki na serwerze i nie zmienia wyboru wersji.',
    39: 'Dlatego po zmianie bibliotek testuj też rzadziej używane funkcje. Klasa jest już wczytana, ale nikt nie sprawdza wszystkich jej metod na zapas. Program może tak działać tygodniami.',
    40: 'W pliku .class zapisane są dokładne typy. Kompilator dopasowałby int do long, ale JVM tego nie robi: szuka suma(int), a jest tylko suma(long). Wystarczy skompilować program ponownie.',
    41: 'Pierwszy dotyczy pola, drugi metody, której brakuje w klasie realizującej interfejs. Kompilator by to zauważył, gdyby budował wszystko razem. Lekarstwo jest to samo: wyrównać wersje.',
    42: 'Exception i Error to dwie osobne gałęzie Throwable. Przyczyna w środku nie zmienia typu całości. Nie łap go, by ukryć problem. Napraw classpath.',
    43: 'Zapisz cały błąd do logu, razem z przyczyną: log.error("opis", e). Program pójdzie dalej w złym stanie i padnie gdzie indziej, a wtedy szukasz już nie tam, gdzie trzeba.',
    44: 'Drugi argument zapisze typ błędu i wszystkie „Caused by”. Samo getMessage() bywa puste, bo nie każdy wyjątek ma opis. Wtedy z logu nie wiadomo nawet, co to był za błąd.',
    45: 'Zmieniaj jedną rzecz naraz. Niepotrzebne zmiany cofnij. Zielone testy mówią, że teraz działa, ale nie dlaczego. Za miesiąc ktoś usunie „zbędną” linię i błąd wróci.',
    46: 'Program dalej ma błąd, tylko nikt go nie widzi. Testy tylko go pokazały. Jeśli błąd jest w samym teście, popraw ten jeden test, zamiast wyłączać wszystkie pozostałe.',
    47: 'Dodaj nazwę i wersję biblioteki. Usuń dane firmy. Ze ścieżką z twojego dysku nie znajdziesz nic, bo nikt inny jej nie ma. BUILD FAILURE pasuje do tysięcy różnych problemów.',
    48: 'Często samo zebranie tych informacji pokazuje rozwiązanie. Ostatnia zmiana jest najważniejsza, bo zwykle to ona coś zepsuła. Tekst jest lepszy niż zdjęcie, bo da się go wyszukać.',
    49: 'Git połowi historię. Dla 100 commitów wystarczy około 7 prób. Przy każdej mówisz tylko, czy działa. git blame pokaże autorów linii, ale nie wskaże, która z nich psuje program.',
    50: 'Stałe wersje usuwają większość takich niespodzianek. SNAPSHOT i latest to nazwy, pod którymi codziennie może kryć się inny plik. Porównaj log z ostatniego udanego budowania.',
    51: 'List.getLast() jest od Javy 21. Podnieś release albo użyj get(size() - 1). To kompilator chroni cię przed błędem na serwerze. Pusta lista dałaby wyjątek dopiero po uruchomieniu.',
    52: 'Używaj --release. Sprawdza też klasy i metody z biblioteki Javy. Klasa ma dobry numer, więc Java 17 ją wczyta i padnie dopiero przy wywołaniu. javac ostrzega o tym jedną linią.',
    53: 'To nie jest problem z Mavenem. Przeczytaj nazwę testu, oczekiwany i otrzymany wynik. Pliki .txt mają krótki opis, a .xml czyta CI. Powtórz sam ten test przez -Dtest=NazwaKlasy.',
    54: 'Zacznij od niego. Gdy to za mało, dodaj --stacktrace. Tuż nad nim jest „Where” z plikiem i linią, jeśli błąd dotyczy skryptu. Podpowiedzi „Try” niżej są ogólne.',
    55: 'Komunikat podaje numer linii w pliku budowania. Skrypt to zwykły kod Kotlin, więc literówka zatrzymuje go, zanim ruszy jakikolwiek task. Do bibliotek Gradle jeszcze nie doszedł.',
    56: 'Gradle często sam podpowiada podobne nazwy, tu: Some candidates are: build. Jeśli nazwa jest dobra, brakuje pluginu, który ten task dodaje, albo stoisz w złym module.',
    57: 'Dwukropek na początku oznacza główny projekt. Dzięki temu polecenie działa z każdego katalogu. Usunięcie settings.gradle.kts rozbiłoby cały projekt na niepowiązane części.',
    58: 'Zaktualizuj wrapper albo uruchom Gradle na starszym JDK. Gradle czyta skompilowany skrypt i nie rozumie formatu nowszego, niż istniał w dniu jego wydania. Twój kod jeszcze nie ruszył.',
    59: 'Gradle może działać na jednym JDK, a kompilować innym. Kompilator i testy ruszają wtedy w osobnych procesach. To pomaga, gdy nowe Gradle nie obsługuje już starej Javy projektu.',
    60: 'Sprawdź kodowanie pliku, opcję encoding i terminal. W UTF-8 „ż” to dwa bajty, a stare kodowanie Windows robi z nich dwa znaki. Brak czcionki wyglądałby inaczej: puste prostokąty.',
    61: 'Plik zapisano w starym kodowaniu, np. windows-1250, i ten bajt nie jest poprawnym UTF-8. Kompilacja się zatrzyma i klasa nie powstanie. Edytor zamieni plik przez „Zapisz w kodowaniu”.',
    62: 'U autora działa, bo katalog został po wcześniejszej kompilacji. Zależność sprawi, że Ant najpierw zrobi klasy. Zapisanie out w Git ukryłoby problem i wprowadziło stare klasy.',
    63: '-p wypisze targety. Bez opisów dodaj -v lub zajrzyj do build.xml. Target mógł też leżeć w importowanym pliku. Samo -v bez -p po prostu uruchomi domyślny target.',
    64: 'Kod wyjścia to wtedy 127. Zainstaluj Javę albo dodaj jej katalog bin do PATH. Komunikat pochodzi od powłoki, a nie od Javy, więc do pliku JAR nikt jeszcze nie zajrzał.',
    65: 'Potrzebne jest JDK, a nie samo JRE. JRE tylko uruchamia programy, a javac jest wyłącznie w JDK. Jeśli JDK już masz, sprawdź przez where java, który katalog jest pierwszy w PATH.',
    66: 'Często to poprzednie uruchomienie tej samej aplikacji. W Windows pomoże netstat -ano, w Linuksie ss -ltnp. Port należy do jednego programu, więc druga próba da ten sam błąd.',
    67: 'Sprawdź, czy baza działa, oraz adres i port. Złe hasło daje inny komunikat, bo wtedy ktoś już odpowiedział. W kontenerze localhost to on sam, a nie komputer z bazą.',
    68: 'W firmie często trzeba dodać firmowy certyfikat do JDK. Nie wyłączaj sprawdzania, bo wtedy ktoś po drodze mógłby podmienić bibliotekę. „Path” to łańcuch certyfikatów, a nie ścieżka na dysku.',
    69: 'id w <server> musi być takie samo jak id repozytorium. Inaczej Maven nie wyśle loginu i dostaniesz ten sam błąd mimo dobrego hasła. Kłopot z certyfikatem to PKIX, a nie 401.',
    70: 'Poproś o dostęp administratora repozytorium. 401 mówi „nie wiem, kim jesteś”, a 403 „wiem, ale nie wolno”. Ponowne wpisywanie hasła nic więc nie da. Brak pliku to zwykle 404.',
    71: 'Zwiększenie -Xmx pomaga, gdy potrzeba jest prawdziwa, a nie gdy pamięć ucieka. Wtedy tylko odsuwa błąd w czasie. Zrzut z -XX:+HeapDumpOnOutOfMemoryError pokaże, które obiekty rosną.',
    72: 'W błędzie zobaczysz powtarzające się te same linie. Każde wywołanie zajmuje kawałek stosu, a bez warunku końca stos się kończy. Za duża lista daje inny błąd: OutOfMemoryError.',
    73: 'Numer procesu poda jps. Zrób dwa zrzuty w odstępie kilku sekund. Jeśli wątek stoi w obu w tej samej linii, to ona blokuje. javap i jdeps czytają pliki, a nie działający program.',
    74: 'Sprawdź nazwy klas, zależność JUnit i wersję Surefire. Zielony kolor znaczy tylko „nic nie zawiodło”, a tu nic nie sprawdzono. Dobre CI pilnuje, by liczba testów nagle nie spadła.',
    75: 'Import org.junit.Test to JUnit 4, a org.junit.jupiter.api.Test to JUnit 5. Oba się kompilują, jeśli obie biblioteki są w projekcie, ale silnik JUnit 5 pominie stare testy.',
    76: 'Stara biblioteka używa jeszcze javax. Potrzebna jest jej nowsza wersja. Dla Javy to zupełnie inna klasa, choć nazywa się tak samo i ma te same metody. Pakiet jest częścią nazwy.',
    77: 'Dla Javy to dwa różne typy. Program przestanie padać, ale filtr z javax nigdy nie zostanie wywołany. To gorsze niż błąd, bo może chodzić np. o sprawdzanie logowania.',
    78: 'Zdarza się w serwerach i pluginach. Klasa powinna być w jednym miejscu. Dla JVM typ to nazwa razem z ładowaczem, więc dwie kopie z różnych plików są sobie obce.',
    79: 'Jeśli zdarza się to często, szukaj pluginu, który nie wykrywa zmian. clean za każdym razem działa, ale wydłuża pracę. Normalnie Maven sam powinien zauważyć zmieniony plik.',
    80: 'Przydaje się, gdy nie wiesz, skąd bierze się wersja lub plugin. Zobaczysz jeden plik, w którym połączono twój POM, rodzica i ustawienia domyślne. dependency:tree pokaże tylko biblioteki.',
    81: 'Log jest ogromny. Zapisz go do pliku i szukaj w nim konkretnego słowa. Najpierw spróbuj -e, które dodaje tylko pełny błąd. Uważaj przy wysyłaniu: w środku bywają adresy firmy.',
    82: 'Wiele kolejnych błędów to skutki pierwszego. Jeden brakujący import wywołuje osobny błąd w każdej linii, która używa tej klasy. Po jego dodaniu z 40 zostaje często zero.',
    83: 'Nazwa z komunikatu ma ukośniki: shop/Price to shop.Price. Każdy krok zawęża pytanie i da się go sprawdzić jednym poleceniem. Składnia klasy jest dobra, bo inaczej by nie powstała.',
    84: 'Serwer ma własną wersję. Druga w WEB-INF/lib może przeszkadzać. Lokalnie tego nie widać, gdy uruchamiasz program inaczej niż na serwerze. Listę plików pokaże jar tf app.war.',
    85: 'Po zmianie wersji zmieniła się też nazwa pliku w target. Zajrzyj do obrazu poleceniem ls. Java jeszcze nie otworzyła JAR, więc manifest i zależności nie mogą być przyczyną.',
    86: 'Nadaj prawo do tego katalogu. Nie uruchamiaj programu jako root, bo wtedy błąd w programie daje dostęp do całego serwera. Pełny dysk ma inny komunikat: „No space left on device”.',
    87: 'Np. enforcer dependencyConvergence zatrzyma budowanie przy niezgodnych wersjach. Test wykryje powrót błędu w minutę, a opis oszczędzi komuś tego samego śledztwa. Łapanie błędu w main go ukryje.',
    88: 'Dodaj, że pierwszy to Exception, a drugi Error, i że drugi często ma pierwszy jako przyczynę. Oba zgłasza działający program, a nie kompilator. Podaj po jednym przykładzie.',
    89: '-verbose:class lub lista plików w JAR, potem drzewo zależności i wyrównanie wersji. Ponowne zbudowanie tego samego kodu da ten sam zestaw bibliotek, więc błąd zostanie.',
    90: 'Szukasz różnicy, więc zbierz te same informacje z obu miejsc. Zacznij od java -version i sumy SHA pliku, bo to trwa minutę. Ponowne wdrożenie tego samego niczego nie wyjaśni.',
    91: '65 − 44 = 21. Tak samo 61 to Java 17, a 69 to Java 25. Każde wydanie zwiększa liczbę o jeden, więc działa to też dla wersji pomiędzy: 66 to Java 22.',
    92: 'Twój release nie zmienia klas, które są już w bibliotece. Dotyczy tylko kodu, który sam kompilujesz. Starsze wersje bibliotek zwykle nadal działają na Javie 17. Sprawdź to w ich opisie.',
    93: 'Zaktualizuj narzędzie, np. plugin skanujący klasy. Twój program może przy tym działać na starej Javie: module-info bywa dołączony tylko dla nowszych wersji i zwykle nikt go nie czyta.',
    94: 'Powód jest wyżej, w pierwszej linii ERROR z treścią. Ten sam napis kończy budowanie po złym teście, literówce i braku sieci. Dlatego nie szukaj po nim rozwiązań w Internecie.',
    95: 'Uruchamiaj w pętli i zapisuj wyniki. Brakujący JAR dawałby błąd za każdym razem. Podejrzane są wspólne pola static, Thread.sleep w testach i dane zostawione przez inny test.',
    96: 'Przydaje się przy błędach pluginów, bo pokazuje, w której klasie coś padło. Przy błędzie kompilacji zwykle nie wnosi nic. Raport z testów powstaje i bez tej opcji.',
    97: 'Zacznij od --refresh-dependencies albo usunięcia jednej uszkodzonej biblioteki. W ~/.gradle są pobrane pliki i cache, a nie kod projektu. Po usunięciu wszystko pobiera się od nowa.',
    98: 'Na końcu dodaj zabezpieczenie, by problem nie wrócił. Sprawdzenie przed zmianą jest ważne: inaczej naprawiasz coś, co było dobre. Kilka zmian naraz ukryje, która pomogła.',
    99: 'Zgodność działa tylko w jedną stronę: nowsza Java czyta starsze klasy. -cp jest przy -jar pomijane, a Ant nieznaną właściwość zostawia jako zwykły tekst.',
    100: 'Inna klasa, inna wersja albo inna Java. Nazwa błędu mówi, która z tych trzech. Kod jest zwykle dobry, bo przeszedł kompilację. Restart niczego nie zmienia, pliki są te same.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: wszystkie cztery błędy na jednym programie', t: 'Program ma dwie klasy. Nie zmieniamy w nim ani linii. Zmieniamy tylko to, co leży obok, i za każdym razem dostajemy inny błąd.\n\n1. **Wszystko dobrze.** Punkt odniesienia.\n2. **Usuwamy `Price.class`.** `NoClassDefFoundError`. Kompilator ją widział, a teraz jej nie ma.\n3. **`Price` w innej wersji.** Kompilujemy samą klasę `Price` ze zmienionym typem wyniku. `NoSuchMethodError` podaje metodę, której szuka `App`: z `int`.\n4. **Nowsza Java.** `javap` pokazuje numer wersji, np. 69 dla Javy 25. Zmieniamy jego dwa bajty na 99. Java odmawia, zanim wykona choć linię tej klasy. Normalnie taki plik powstaje na nowszym JDK.\n5. **Literówka w nazwie podanej jako tekst.** `ClassNotFoundException`, zwykły wyjątek. Kompilator nie sprawdza napisów.\n\nW punktach 2–4 kod `App` jest dobry. Szukanie błędu w nim byłoby stratą czasu.', k: String.raw`=== App.java ===
public class App {
    public static void main(String[] args) throws Exception {
        if (args.length > 0) Class.forName(args[0]);
        System.out.println("cena " + Price.cup());
    }
}
=== Price.java ===
public class Price { public static int cup() { return 30; } }
=== polecenia ===
javac App.java Price.java
java App
# cena 30
mv Price.class Price.kopia
java App                                           # błąd
# Exception in thread "main" java.lang.NoClassDefFoundError: Price
# Caused by: java.lang.ClassNotFoundException: Price
sed 's/int cup/long cup/' Price.java > Nowa.java && mkdir nowa && mv Nowa.java nowa/Price.java
javac -d . nowa/Price.java
java App                                           # błąd
# Exception in thread "main" java.lang.NoSuchMethodError: 'int Price.cup()'
mv Price.kopia Price.class
javap -v Price.class | grep major
# major version: …
printf '\x00\x63' | dd of=Price.class bs=1 seek=6 conv=notrunc status=none
java App 2>&1 | grep -o 'java.lang.Unsupported.*version 99.0)'
# java.lang.UnsupportedClassVersionError: Price has been compiled by a more recent version of the Java Runtime (class file version 99.0)
javac -d . Price.java
java App shop.Prize                                # błąd
# Exception in thread "main" java.lang.ClassNotFoundException: shop.Prize
java App Price
# cena 30`,
    grafika: { plik: 'blad-a-pytanie', svg: ['tabele', { title: 'Nazwa błędu i pierwsze pytanie', alt: 'Tabela czterech błędów z klasami. ClassNotFoundException to zła nazwa w tekście albo brak pliku. NoClassDefFoundError to brak klasy przy uruchomieniu. NoSuchMethodError to inna wersja biblioteki. UnsupportedClassVersionError to zbyt stara Java. Obok są polecenia sprawdzające.', note: 'Każde pytanie ma odpowiedź w jednym poleceniu.', tables: [{ name: 'Od błędu do polecenia', cols: ['błąd', 'co się stało', 'sprawdź'], rows: [['ClassNotFoundException', 'nie ma klasy o tej nazwie', 'jar --list'], ['NoClassDefFoundError', 'była przy kompilacji', 'classpath'], ['NoSuchMethodError', 'inna wersja klasy', 'java -verbose:class'], ['UnsupportedClassVersion…', 'za stara Java', 'java -version']], cell: { '0,0': 'host', '1,0': 'no', '2,0': 'no', '3,0': 'no', '0,2': 'net', '1,2': 'net', '2,2': 'net', '3,2': 'net' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: lekarz classpath', t: 'Piszemy narzędzie, które czyta listę plików JAR i znajduje trzy kłopoty, zanim zrobi to klient. Możesz używać go w prawdziwym projekcie.\n\n1. **Brakujący plik.** Java pomija nieistniejące miejsca bez słowa. Lekarz je wypisuje.\n2. **Ta sama klasa w dwóch plikach.** Zapamiętujemy, w którym pliku była pierwszy raz. Druga kopia to ostrzeżenie, a wygrywa pierwsza.\n3. **Zbyt nowa klasa.** Z początku pliku `.class` czytamy osiem bajtów. Cztery to znak `CAFEBABE`, a dwa ostatnie to wersja. Odejmujemy 44 i porównujemy z Javą, na której działamy.\n4. **Kod wyjścia.** Gdy są kłopoty, program kończy się kodem 1. Serwer CI może dzięki temu zatrzymać wdrożenie.\n\n`META-INF/versions` pomijamy. Leżą tam kopie klas dla nowszych wersji Javy i nie są pomyłką. Programu z jednego pliku nie trzeba kompilować: wystarczy `java Doctor.java`.', k: String.raw`=== Doctor.java ===
import java.io.*;
import java.util.*;
import java.util.zip.*;

public class Doctor {
    public static void main(String[] args) throws IOException {
        Map<String, String> owner = new HashMap<>();                 // klasa -> pierwszy plik
        int problems = 0;
        for (String path : args) {
            File file = new File(path);
            if (!file.exists()) { System.out.println("BRAK PLIKU " + path); problems++; continue; }
            try (ZipFile zip = new ZipFile(file)) {
                for (ZipEntry entry : Collections.list(zip.entries())) {
                    String name = entry.getName();
                    if (!name.endsWith(".class") || name.startsWith("META-INF/")) continue;
                    String first = owner.putIfAbsent(name, file.getName());
                    if (first != null) { System.out.println("DWA RAZY " + name + ": wygrywa " + first + ", pominiety " + file.getName()); problems++; }
                    try (DataInputStream in = new DataInputStream(zip.getInputStream(entry))) {
                        in.readInt();                                // CAFEBABE
                        in.readUnsignedShort();                      // numer poprawki
                        int java = in.readUnsignedShort() - 44;
                        if (java > Runtime.version().feature()) { System.out.println("ZA NOWA " + name + ": potrzebna Java " + java); problems++; }
                    }
                }
            }
        }
        System.out.println("klas " + owner.size() + ", klopotow " + problems);
        if (problems > 0) System.exit(1);
    }
}
=== v1/shop/Price.java ===
package shop;
public class Price { public static int cup() { return 20; } }
=== v2/shop/Price.java ===
package shop;
public class Price { public static int cup() { return 30; } public static int mug() { return 40; } }
=== app/shop/App.java ===
package shop;
public class App { public static void main(String[] args) { System.out.println(Price.cup() + Price.mug()); } }
=== polecenia ===
for d in v1 v2; do javac -d out/$d $d/shop/Price.java && jar --create --file price-$d.jar -C out/$d .; done
javac -cp price-v2.jar -d out/app app/shop/App.java && jar --create --file app.jar -C out/app .
java -cp "app.jar;price-v1.jar;price-v2.jar" shop.App                # błąd
# Exception in thread "main" java.lang.NoSuchMethodError: 'int shop.Price.mug()'
java Doctor.java app.jar price-v1.jar price-v2.jar                   # błąd
# DWA RAZY shop/Price.class: wygrywa price-v1.jar, pominiety price-v2.jar
# klas 2, klopotow 1
java Doctor.java app.jar price-v3.jar                                # błąd
# BRAK PLIKU price-v3.jar
# klas 1, klopotow 1
java Doctor.java app.jar price-v2.jar
# klas 2, klopotow 0
java -cp "app.jar;price-v2.jar" shop.App
# 70` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Działa w IDE, a `java -jar` pada.** IDE dokłada biblioteki, a JAR ich nie ma.\n- **Dodałem `-cp`, a błąd ten sam.** Przy `-jar` opcja `-cp` jest pomijana.\n- **Błąd znika po `clean`.** W katalogu leżały stare klasy.\n- **„Could not initialize class”.** Prawdziwy błąd był wcześniej, przy pierwszym użyciu. Przewiń log do góry.\n- **Działa w Windows, a w Linuksie nie ma klasy lub pliku.** Inna wielkość liter w nazwie albo średnik zamiast dwukropka w `-cp`.\n- **`catch (Exception e)` niczego nie złapał.** To był `Error`.\n- **Java jest nowa, a i tak „more recent version”.** Program uruchamia inna Java, np. z `JAVA_HOME` serwera.\n- **Podniosłem jedną bibliotekę, a pada druga.** Obie używają trzeciej, w innych wersjach.' },
];
