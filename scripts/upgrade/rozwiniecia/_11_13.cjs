// 11/13 Wtyczki Mavena: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Maven sam nie kompiluje, nie testuje i nie pakuje. Robią to **wtyczki** (plugins). Nauczysz się je ustawiać, podpinać do właściwego kroku i wybierać. Na końcu napiszesz własną.\n\nPo tej lekcji będziesz umieć:\n\n- zmienić ustawienia wtyczki, która i tak działa,\n- podpiąć nową do właściwej fazy,\n- sprawdzić w logu, czy naprawdę się uruchomiła,\n- wybrać między zwykłym JAR-em a jednym plikiem ze wszystkim,\n- ocenić, czy wtyczka jest w ogóle potrzebna.' },
    2: { t: '- **Co robi?** To goal, np. `jar:jar`.\n- **Kiedy?** To faza, np. `package`.\n- **Jak?** To `configuration`, np. nazwa głównej klasy.\n\nKompilacja, testy i JAR mają już odpowiedzi. Wpisujesz tylko różnice. Każdy cudzy wpis w `pom.xml` przeczytasz, szukając tych trzech odpowiedzi. Jeśli przy nowej wtyczce brakuje „kiedy”, to najczęściej właśnie tam jest błąd.' },
    3: { t: 'Fazy to dni w kalendarzu budowy. Wtyczki to ekipy. Kierownik (Maven) dzwoni do ekip zapisanych na dany dzień. Jeśli nikt nie jest zapisany, dzień mija bez pracy, choć w kalendarzu nadal jest.\n\nWizytówka ekipy przypięta do tablicy to za mało. Dopóki nikt nie wpisał jej na konkretny dzień, telefon nie zadzwoni.' },
    4: { t: 'Te wtyczki działają bez żadnego wpisu w `pom.xml`. Jeśli dopiszesz jedną z nich, nie uruchomi się drugi raz: zmienisz tylko jej ustawienia:' },
    5: { t: 'Zmieniasz ustawienie wtyczki, która i tak działa. Zawsze wpisz wersję, bo inaczej wybierze ją Maven, a różne wydania Mavena wybierają różnie. Tu do manifestu trafia nazwa klasy startowej:' },
    6: { t: '`execution` mówi, w której fazie co wykonać. Bez niego dodana wtyczka nic nie zrobi. `shade` rozpakowuje wszystkie biblioteki do jednego JAR-a, więc musi działać po zwykłym pakowaniu:' },
    7: { t: 'Goal można wywołać wprost, bez fazy. To dobre do jednorazowych prac. Ponieważ wcześniejsze fazy się wtedy nie wykonują, przed `exec:java` stoi `compile`:' },
    8: { t: '`pluginManagement` ustala wersje i ustawienia, ale niczego nie uruchamia. `plugins` naprawdę dodaje wtyczkę. To ta sama para co `dependencyManagement` i `dependencies`. Przydaje się w projekcie z modułami: numer i opcje stoją raz u rodzica, a moduł dopisuje samą nazwę wtyczki. Gdy wtyczka milczy, sprawdź, czy nie została wpisana tylko w tym pierwszym miejscu.' },
    9: { t: '- `spring-boot-maven-plugin`: uruchamialny JAR i `mvn spring-boot:run`.\n- `maven-enforcer-plugin`: pilnuje wersji Javy i bibliotek.\n- `checkstyle` lub `spotless`: styl kodu na CI.\n- `jacoco`: ile kodu sprawdzają testy (lekcja 16).\n- `source` i `javadoc`: publikowanie biblioteki.\n\nSzybkie kontrole podpinaj wcześnie, a długie późno. O złym stylu lepiej wiedzieć po pięciu sekundach niż po dziesięciu minutach testów.' },
    10: { t: '- Wtyczka bez `execution` i bez domyślnej fazy: jest w `pom.xml`, a nic nie robi.\n- Literówka w `configuration`: Maven zwykle tylko ostrzeże albo ją przemilczy.\n- Brak `version`: inna wersja Mavena użyje innej wtyczki.\n- Wtyczka podpięta do `verify` nie ruszy przy `mvn package`, bo ta faza jest dalej.\n- Po `shade` mogą zniknąć pliki `META-INF/services` o tej samej nazwie. Pomaga odpowiedni transformer.\n- Wtyczka to obcy program uruchamiany na twoim komputerze. Dodawaj tylko znane.' },
    11: { t: 'Wtyczka jest, ale nikt nie powiedział, kiedy ma działać. Budowanie jest zielone, a plik wygląda dokładnie tak jak wcześniej:' },
    12: { t: 'Po dodaniu wtyczki poszukaj jej linii w logu. Nie ma jej? Nie działała. W nawiasie widzisz id wykonania, a po `@` nazwę projektu:' },
    13: { t: '- Biblioteka dla innych: zwykły `jar`.\n- Jeden plik do uruchomienia: `shade`, a w Springu jego własna wtyczka.\n- ZIP z JAR-em, ustawieniami i skryptem: `assembly`.\n- Aplikacja na Tomcata: `war`.\n\nNie wydawaj biblioteki jako jednego pliku ze wszystkim. Jej użytkownik nie zmieni wtedy wersji tego, co jest w środku, a klasy pojawią się u niego dwa razy.' },
    15: { t: '- Goal mówi co, faza mówi kiedy, `configuration` mówi jak.\n- Po każdej zmianie sprawdź w logu, czy wtyczka naprawdę zadziałała, i obejrzyj gotowy plik.\n- Wpisuj wersje, także dla wtyczek domyślnych.\n- Dodawaj wtyczkę, gdy rozwiązuje konkretny kłopot, i zapisz jaki.' },
  },
  o: {
    3: { C: 'Ile razy powtórzyć tę pracę' },
    5: { C: 'pom.xml przestanie się wczytywać i Maven poda numer linii' },
    6: { B: 'Wtyczka zadziała tylko raz, a potem zniknie' },
    7: { D: 'Zawiera wtyczki pobrane z firmowego serwera' },
    9: { A: 'Dopisać import w klasie App i skompilować ją jeszcze raz' },
    10: { A: 'Do sprawdzenia wersji Javy', C: 'Do utworzenia pliku .exe' },
    11: { B: 'Pierwszy działa w Windows, a drugi tylko w systemie Linux lub macOS' },
    13: { A: 'Jest nowszy i tworzy mniejszy plik ze źródłami' },
    14: { B: 'maven-surefire-plugin' },
    16: { B: 'Przez dependencyManagement w rodzicu' },
    20: { A: 'mvn compiler:options' },
    21: { A: 'Program .exe jest uszkodzony lub zablokowany' },
    26: { A: 'Zawsze ta z krótszą nazwą', C: 'Obie jednocześnie' },
    28: { A: 'Ustawić skip na stałe', B: 'Poprawić wszystko przed następnym wydaniem', D: 'Zmienić regułę na ostrzeżenie i zapomnieć' },
    29: { D: 'Do wysyłania gotowego JAR na serwer testowy' },
    30: { A: 'Żeby JAR był mniejszy', B: 'Żeby spełnić wymagania licencji', C: 'Żeby biblioteka wczytała się przed innymi klasami programu' },
    31: { B: 'JAR ma za dużo klas', C: 'Zniknął wpis Main-Class', D: 'Java nie czyta plików innych niż .class' },
    33: { C: 'Tylko trochę więcej miejsca w gotowym pliku JAR programu', D: 'Pamięć zajętą przez działający program' },
    34: { A: 'Zajmuje więcej miejsca na dysku', B: 'Nie da się jej usunąć z ~/.m2', C: 'Trafia do gotowego programu' },
    36: { A: 'Rozmiar gotowego JAR', B: 'Zakres jej zależności', D: 'Wersję Javy w pom.xml' },
    38: { A: 'Zmienić plik wtyczki w ~/.m2', B: 'Dopisać drugi execution', C: 'Nie da się, zawsze trzeba zmienić pom.xml i cofnąć zmianę' },
    41: { D: 'Zmienić mu nazwę z powrotem na pom.xml' },
    43: { C: 'Zawsze, gdy nie znasz gotowej', D: 'Gdy pom.xml ma ponad sto linii' },
    44: { B: 'Wypisać ERROR na ekranie i wyjść' },
    45: { C: 'Domyślną wersją Javy w całym projekcie' },
    48: { B: 'Kopiować najnowszy plik według daty zmiany' },
    50: { B: 'Tak, wtedy JAR jest mniejszy' },
    52: { A: 'Skopiować je ręcznie do src/main/java i dodać do Git' },
    53: { A: 'Z numeru używanego Mavena', C: 'Z logu ostatniego budowania' },
    54: { A: 'Obniżyć release do 8', B: 'Usunąć katalog target', C: 'Dodać tę wtyczkę do dependencies' },
    55: { B: 'Tak, inaczej target rośnie bez końca', C: 'Tak, w fazie package', D: 'Nie, bo clean wykonuje się przed każdym package' },
    57: { A: 'Usunąć te, których nikt nie zna' },
    58: { C: 'Uruchamia program z podanym w poleceniu manifestem' },
    59: { D: 'Maven sprawdzi, czy numer nie jest zajęty' },
    60: { A: 'Metoda jest przestarzała', B: 'IDE ukrywa wersję' },
    64: { A: 'Kompiluje kod, ale nie uruchamia testów i nie pakuje' },
    66: { A: 'JAR w kontenerze startuje wolniej', B: 'Warstwa nie może mieć więcej niż 100 MB', C: 'Obraz musi mieć zainstalowanego Mavena' },
    67: { B: 'CI używa innego systemu', C: 'Wtyczka nie ma wpisanej fazy' },
    68: { B: 'Do wskazania katalogu z kodem własnych wtyczek' },
    69: { A: 'Usunąć komentarze z kodu', C: 'Wyłączyć ją przez usunięcie z pom.xml' },
    70: { B: 'Tak, ale trzeba ją najpierw utworzyć w pom.xml' },
    72: { A: 'Kod spełnia wszystkie reguły' },
    73: { A: 'Podnieść w dniu wydania i obserwować', C: 'Usunąć jej configuration, żeby nic się nie kłóciło', D: 'Zostać na starej, dopóki działa' },
    76: { B: 'Zatrzymuje się z błędem i podaje obie nazwy' },
    77: { A: 'Pominięcie testów jednostkowych' },
    78: { A: 'Testom, zaraz po sprawdzeniu', B: 'Kodowi programu, przy starcie', C: 'Osobie, która pobiera plik' },
    79: { C: 'Podanie wersji przyspiesza kompilację i testy' },
    80: { A: 'Który jest krótszy', B: 'Który napisano później', D: 'Czy obu można używać na zmianę bez szkody' },
    85: { A: 'Jej kod źródłowy', C: 'Czy jest nowsza wersja', D: 'Które klasy programu zmieni przy pakowaniu' },
    89: { A: '„Jest w innym naszym projekcie i tam działa”', C: '„Ma dużo pobrań”', D: '„Może się kiedyś przydać”' },
    91: { B: 'Dłuższa nazwa execution, ale bez żadnego opisu' },
    93: { D: 'Podanie wersji wtyczki jar' },
    94: { C: 'Plik ustawień z własnego IDE' },
    95: { B: 'Zawsze shell, bo jest krótszy', C: 'Zawsze wtyczkę, bo to Maven', D: 'Oba, dla pewności' },
    98: { A: 'Nazwa, autor i liczba pobrań', B: 'Najnowsza beta, bez numeru i fazy', C: 'Wpis skopiowany z forum bez zmian' },
    100: { A: 'Im więcej wtyczek, tym lepiej sprawdzony projekt', B: 'Wtyczkę ustawia się raz i nie trzeba jej potem sprawdzać', D: 'Maven wykona każdą wtyczkę, którą znajdzie w ~/.m2' },
  },
  w: {
    1: 'Rdzeń zna tylko kolejność faz. Wtyczka uruchamia kompilator Javy. Dlatego opcje kompilacji ustawiasz właśnie przy niej, a nie w samym Mavenie.',
    2: 'Nikt nie powiedział, kiedy ma działać. Sprawdź w logu, czy jest linia „--- shade”. Błędu nie będzie, bo sam wpis jest poprawny.',
    3: 'Np. package. Część goali ma domyślną fazę, więc phase można pominąć. Informację o niej znajdziesz w opisie goala jako „Binds by default to”.',
    4: 'Np. mainClass w maven-jar-plugin. Nazwy opcji są w dokumentacji goala. O czasie wykonania decyduje faza, a o wersji osobny znacznik.',
    5: 'Nowszy Maven czasem wypisze ostrzeżenie o nieznanym parametrze. Sprawdzaj efekt, a nie tylko kolor: tu zajrzyj do manifestu w gotowym JAR.',
    6: 'Każdy Maven ma własne domyślne numery. Wpisany numer daje wszystkim to samo. Dziś budowanie się uda, a kłopot przyjdzie z aktualizacją narzędzia.',
    7: 'Moduł dodaje potem wtyczkę w plugins bez numeru i dostaje wspólne ustawienia. Wpis tylko tutaj to częsta przyczyna wtyczki, która milczy.',
    8: 'Zwykły JAR jest dobry dla biblioteki, a „gruby” do uruchamiania jednym poleceniem. Obie wtyczki często działają razem: shade przerabia wynik pierwszej.',
    9: 'Zwykły JAR nie ma bibliotek w środku. Kompilacja się udała, bo tam Maven podał classpath sam. Zakres test tylko pogorszyłby sprawę.',
    10: 'Nie kompiluje, więc wpisz mvn compile exec:java. Inaczej uruchomisz klasy z poprzedniego razu i będziesz szukać zmiany, której tam nie ma.',
    11: 'System.exit w programie uruchomionym przez exec:java kończy też Mavena. exec:exec jest bliżej prawdziwego uruchomienia, ale wymaga podania całego polecenia.',
    12: 'IDE użytkownika pokaże wtedy kod twojej biblioteki. Powstanie osobny plik app-1.0-sources.jar, a zwykły JAR się nie zmieni.',
    13: 'Goal jar odpala wcześniejsze fazy w osobnym przebiegu. Przy podpięciu do fazy to zbędne, bo te kroki właśnie się wykonały.',
    14: 'Zawartość opisujesz w osobnym pliku XML. Decydujesz tam o katalogach, nazwach i prawach plików, np. żeby skrypt dał się uruchomić w Linuksie.',
    15: 'Pliki z resources trafiają do WEB-INF/classes, więc przeglądarka ich nie dostanie. webapp to przyszły katalog główny aplikacji na serwerze.',
    16: 'Testy działają w osobnym procesie. Ustawienia Mavena nie zawsze do niego trafiają. W teście odczytasz wartość przez System.getProperty.',
    17: 'W starym projekcie najpierw napraw istniejące ostrzeżenia, inaczej nic się nie zbuduje. Bez -Xlint kompilator wypisze tylko część z nich.',
    18: 'Oba mają id default, a id musi być unikalne. Nadaj im własne nazwy. Zobaczysz je potem w logu, w nawiasie po nazwie goala.',
    19: 'Wtyczka działa także bez wpisu, więc samo usunięcie nic nie da. Faza none znaczy „nigdy”. Ten sam sposób działa dla innych domyślnych wykonań.',
    20: 'Te same dane są na stronie wtyczki, zwykle z przykładami. Bez -Ddetail zobaczysz tylko listę goali, a nie ich opcje.',
    21: 'Poprawny skrót to exec. Dla nieznanych grup podaj pełną nazwę: grupa:wtyczka:wersja:goal. Kod programu nie ma z tym nic wspólnego.',
    22: 'Wtyczkę znaleziono. Komunikat wypisuje poprawne nazwy goali. Gdyby zła była nazwa wtyczki, zobaczyłbyś „No plugin found for prefix”.',
    23: 'Tak nazywają się oficjalne wtyczki. Pozostałe zwykle mają nazwę X-maven-plugin i też działają pod skrótem X, jeśli Maven zna ich grupę.',
    24: 'Wzór maven-X-plugin jest zastrzeżony dla projektu Apache Maven. Przy swojej nazwie wywołasz goal skrótem hello, gdy dopiszesz grupę w ustawieniach.',
    25: 'Dlatego zależność i wtyczka to dwa osobne miejsca w pom.xml. Klasy z wtyczki nie użyjesz w swoim kodzie, a klient jej nie dostanie.',
    26: 'Shade musi działać po jar, bo przerabia gotowy plik. Gdy masz dwie własne wtyczki w jednej fazie, kolejność wpisów zaczyna mieć znaczenie.',
    27: 'Szybkie kontrole dawaj wcześnie, długie później. Checkstyle czyta pliki .java, więc nie musi czekać na skompilowane klasy.',
    28: 'Można też sprawdzać na początku tylko nowe i zmienione pliki. Poprawienie wszystkiego naraz daje wielką zmianę, której nikt uczciwie nie przejrzy.',
    29: 'Np. wersja Javy, brak SNAPSHOT, zgodne wersje bibliotek. Zamiast dziwnego błędu w połowie pracy masz jedno jasne zdanie na początku.',
    30: 'Shade poprawia też odwołania w twoich klasach. Uważaj na nazwy zapisane jako tekst, bo tych może nie znaleźć. Licencja nadal obowiązuje.',
    31: 'Dwie biblioteki mają plik o tej samej nazwie. Pomaga ServicesResourceTransformer, który łączy ich treść. Bez niego klasy są, ale nikt o nich nie wie.',
    32: 'Podpis dotyczył oryginalnego pliku. Po połączeniu nie może się zgadzać. W shade robi się to filtrem z exclude, a gotowy plik możesz podpisać sam.',
    33: 'Dodawaj ją, gdy rozwiązuje konkretny problem. Do gotowego programu wtyczka nie trafia, więc koszt widać dopiero przy codziennej pracy.',
    34: 'Może odczytać pliki i sekrety. Sprawdź autora i nazwę, bo zdarzają się podróbki. Strona w przeglądarce jest od twojego dysku oddzielona.',
    35: 'Pięćdziesiąt linii zadań Anta w pom.xml to znak, że potrzeba innego rozwiązania. Najpierw sprawdź, czy nie ma gotowej wtyczki.',
    36: 'Jeśli faza jest późniejsza niż wywołana, np. verify przy mvn package, też się nie wykona. Rozmiar JAR powie najwyżej, że coś jest nie tak.',
    37: 'Maven zatrzymuje się na podanej fazie, a verify jest dalej. Błędu nie będzie. Wywołaj mvn verify albo zmień fazę we wpisie.',
    38: 'Np. -Dcheckstyle.skip lub -Dexec.args. Nazwę podaje dokumentacja jako User property. Opcje bez takiej nazwy zmienisz tylko w pom.xml.',
    39: 'Wpisz ${skipTests}, a wartość domyślną daj w properties. Wtedy -D zadziała. Inaczej niż w Ancie, tu tekst z pliku jest ostateczny.',
    40: 'W projekcie z modułami poprawi też odwołania do rodzica. Wersji bibliotek nie ruszy: do tego służą inne goale tej samej wtyczki.',
    41: 'versions:revert przywraca z niego stary numer. Możesz też wyłączyć kopię opcją generateBackupPoms. Historię numerów i tak masz w Git.',
    42: 'Metoda execute wykonuje pracę, a pola z @Parameter to ustawienia. Metody main nie ma, bo uruchamia ją Maven, a nie polecenie java.',
    43: 'Dla jednego projektu wystarczy exec, antrun albo skrypt na CI. Wtyczka to osobny program z własnymi testami, wydaniami i aktualizacjami.',
    44: 'System.exit zabiłby cały proces Mavena bez czytelnego podsumowania. Sam napis niczego nie zatrzyma, a execute nie zwraca żadnej wartości.',
    45: 'Użyj tego id, żeby zmienić ustawienia tylko tego jednego wykonania. Kompilacja testów ma osobne id: default-testCompile.',
    46: 'Nazwa w ~/.m2 i tak pozostanie zgodna z artifactId i wersją. finalName zmienia tylko plik w katalogu target, co wystarcza skryptom.',
    47: 'Uważaj na skrypty z target/*.jar, bo znajdą dwa pliki. Mniejszy to oryginał bez bibliotek: uruchomiony u klienta zgłosi brak klasy.',
    48: 'Wzorzec z gwiazdką psuje się po każdym nowym pliku w target. Wybór według daty też jest loterią, bo pliki powstają w tej samej sekundzie.',
    49: 'Goal repackage dodaje biblioteki i własny program startowy. Bez tej wtyczki mvn package da zwykły JAR, a java -jar zgłosi brak klasy głównej.',
    50: 'Dla Spring Boot użyj jego wtyczki, bo zna układ i pliki tej biblioteki. Po shade giną zwykle wpisy o automatycznej konfiguracji.',
    51: 'Musi istnieć przed kompilacją. Wynik zapisuj w target/generated-sources. Dzięki temu clean usunie go razem z resztą, a do Git nie trafi.',
    52: 'Zwykle wtyczka sama zgłasza ten katalog. Gdy nie, pomaga build-helper:add-source. Ręczna kopia w src zestarzeje się przy pierwszej zmianie opisu.',
    53: 'Po zmianie sprawdź gotowy plik, a nie tylko zielony wynik. Numery wtyczek i samego Mavena nie mają ze sobą związku.',
    54: 'Stara wtyczka nie umie czytać nowych plików .class. 69 to numer Javy 25. Kod jest dobry, a obniżenie release odebrałoby ci nowe elementy języka.',
    55: 'Wpis przydaje się, gdy chcesz usuwać także inne katalogi. clean to osobny cykl, więc samo package niczego nie sprząta.',
    56: 'MAVEN_OPTS dotyczy procesu Mavena, a testy działają w osobnym. Podobnie manifest JAR: ustawień pamięci w ogóle nie zawiera.',
    57: 'Po każdej zmianie porównaj zawartość gotowego pliku. To, że nikt wtyczki nie zna, nie znaczy, że nic nie robi, np. przy wydaniu.',
    58: 'Szybki sposób na sprawdzenie Main-Class. Opcja -p wypisuje treść na ekran, więc na dysku nie zostaje żaden plik do posprzątania.',
    59: 'W kodzie: App.class.getPackage().getImplementationVersion(). Przy zgłoszeniu błędu to pierwsza informacja, o którą zapytasz klienta.',
    60: 'Obsłuż ten przypadek w kodzie, np. tekstem „wersja robocza”. IDE uruchamia klasy wprost z target/classes, z pominięciem pakowania.',
    61: 'Ustawienia ogólne obowiązują wszędzie, a szczegółowe je nadpisują. Opcje, których nie ma w execution, nadal biorą się z ogólnych.',
    62: 'Daj ją poza executions albo wywołaj mvn exec:java@start. Mylące jest to, że ta sama wtyczka z tymi samymi opcjami działa w fazie, a z terminala nie.',
    63: 'Dzięki temu jedno polecenie wybiera jeden z kilku zestawów ustawień, np. @start i @repair. Po małpie stoi id z pom.xml, a nie nazwa klasy.',
    64: 'Dobrze dodać przykład: compiler w fazie compile, surefire w fazie test. Pytający sprawdza, czy odróżniasz kolejność od samej pracy.',
    65: 'Fat JAR łatwo uruchomić, ale każda zmiana kodu daje nowy duży plik. Dodaj, że biblioteki dla innych wydaje się zawsze w tej pierwszej postaci.',
    66: 'Osobna warstwa na biblioteki i osobna na kod skraca wysyłanie. Biblioteki zmieniają się rzadko, więc serwer ma je już u siebie.',
    67: 'Własną wtyczkę trzeba opublikować w repozytorium widocznym dla CI. mvn install zapisał ją tylko u ciebie, dlatego lokalnie nic nie widać.',
    68: 'Zwykłe repositories dotyczy bibliotek. Lepiej ustawić firmowe repozytorium w settings.xml, bo wtedy każdy projekt korzysta z niego bez wpisu.',
    69: 'Na co dzień jej nie potrzebujesz. Profile poznasz w następnej lekcji. Komentarze w kodzie zostaw, bo to z nich powstaje dokumentacja.',
    70: 'Typowe użycie: start serwera przed testami integracyjnymi. Listy faz nie zmieniasz, tylko dopinasz pracę w miejscu, które już jest.',
    71: 'Pokazuje ostateczny pom.xml z wartościami odziedziczonymi i domyślnymi. Drzewo zależności dotyczy bibliotek, a o wtyczkach nic nie powie.',
    72: 'Do zatrzymania budowania służy checkstyle:check. Raport w target nikomu nie przeszkadza, więc przez rok może rosnąć i nikt go nie otworzy.',
    73: 'Mogły zmienić się nazwy opcji lub zachowanie domyślne. Stara wersja działa do dnia, w którym nie poradzi sobie z nową Javą.',
    74: 'CI ma wykryć problem. Poprawkę robisz u siebie przez apply i zapisujesz w commicie. Kod zmieniony na serwerze nie trafiłby do nikogo.',
    75: 'Classpath wtyczki jest osobny od classpath programu. Wpis w zwykłych dependencies da sterownik twojemu kodowi, ale wtyczka go nie zobaczy.',
    76: 'Zostanie tylko jedna z nich. Sprawdź drzewo zależności i wyklucz powtórkę. To zwykłe ostrzeżenie, więc w długim logu łatwo je przeoczyć.',
    77: 'Testy jednostkowe działają na target/classes, a nie na gotowym pliku. Zły Main-Class czy brak biblioteki przejdzie przez nie niezauważony.',
    78: 'Hasła nie wpisuj w pom.xml. Podpis dotyczy gotowego pliku, więc powstaje na końcu. Podpis zrobiony przez odbiorcę nic by nie potwierdzał.',
    79: 'Aktualizacja Mavena mogłaby wtedy zmienić sposób uruchamiania testów. Testy ruszą i bez numeru, dlatego brak wpisu długo nikomu nie przeszkadza.',
    80: 'Dwa sposoby pakowania z czasem dają dwa różne programy. Potem klient zgłasza błąd, którego w drugiej paczce po prostu nie ma.',
    81: 'Gdy podejrzewasz pomyłkę, uruchom mvn clean i zbuduj od nowa. Pomijanie pracy to zaleta: dzięki niemu kolejne budowania są krótsze.',
    82: 'Są goale działające bez projektu, np. help:describe lub archetype:generate. Pozostałe czytają ustawienia z pom.xml, więc bez niego nie ruszą.',
    83: 'Szablon bywa stary, więc popraw wersję Javy i JUnit. Wiele osób po prostu kopiuje mały, sprawdzony pom.xml z innego projektu.',
    84: '-e pokazuje stos wywołań, a -X także ustawienia każdej wtyczki. -q działa odwrotnie, a -o tylko odcina internet.',
    85: 'Zobaczysz, czy twoja opcja w ogóle do niej dotarła. Szukaj słów „Configuring mojo”. Jeśli opcji tam nie ma, to zwykle literówka.',
    86: 'Ogranicz filtering do plików tekstowych albo dodaj png do nonFilteredFileExtensions. Plik ma podobny rozmiar, ale przeglądarka go nie otworzy.',
    87: 'Np. default-compile i default-testCompile w compiler. Każde execution ma własne id i configuration, a wersja wtyczki jest wspólna.',
    88: 'Połącz wpisy w jeden z kilkoma execution. Ostrzeżenie łatwo zignorować, a z dwóch zestawów ustawień działa wtedy inny, niż myślisz.',
    89: 'Automatyzuj to, co naprawdę zawodzi. Wtyczka dodana na zapas kosztuje czas przy każdym budowaniu, a nikt nie pamięta, po co jest.',
    90: 'Install jest dalej, więc wszystkie wcześniejsze fazy też się wykonają. Wtyczka install tylko kopiuje gotowy plik do ~/.m2.',
    91: 'Powód jest trudniejszy do odtworzenia niż sposób działania. Opcje wyjaśni dokumentacja, a „bo klient używa Javy 17” nie wyjaśni nikt.',
    92: 'Kroki ze skutkiem na zewnątrz podpinaj do deploy albo do osobnego profilu. Inaczej ktoś uruchomi testy i przy okazji podmieni plik na serwerze.',
    93: 'Stała data plików w środku sprawia, że ten sam kod daje ten sam plik. Inni mogą wtedy sprawdzić, czy JAR naprawdę powstał z tego kodu.',
    94: 'Wszyscy i CI sprawdzają wtedy to samo. Raport powstaje za każdym razem od nowa, a samą wtyczkę Maven pobierze według numeru.',
    95: 'Krok ukryty tylko w CI trudno powtórzyć na własnym komputerze. Każda próba naprawy to wtedy osobny commit i kilka minut czekania.',
    96: 'Obok executions może stać wspólne configuration. Czytaj od zewnątrz: która wtyczka, kiedy ma działać i co ma wtedy zrobić.',
    97: 'jar tf pokaże pliki, a unzip -p manifest. validate kończy się przed pakowaniem, więc o tej wtyczce niczego się nie dowiesz.',
    98: 'Te cztery punkty wykrywają większość wpisów, które nic nie robią. Popularność wtyczki nie pomoże, jeśli nikt nie podał jej fazy.',
    99: 'Dlatego po dodaniu wtyczki szukamy jej linii w logu. pluginManagement tylko ustala ustawienia, a zwykły JAR ma wyłącznie twoje klasy.',
    100: 'To wystarczy, żeby zrozumieć każdy wpis w cudzym pom.xml. Sama obecność wtyczki w pliku albo w ~/.m2 niczego jeszcze nie uruchamia.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: wtyczka, która milczy, a potem gubi plik', t: 'Program wypisuje powitania ze wszystkich bibliotek, które znajdzie na classpath. Biblioteki `polish` i `english` mają po jednym. Chcemy jednego pliku JAR ze wszystkim.\n\n1. **Wtyczka bez `execution`.** Wpis jest, budowanie zielone, ale w logu nie ma linii `shade`. W pliku jest tylko nasza klasa.\n2. **Dodajemy `execution`.** Linia `shade` się pojawia i program działa. Wypisuje jednak jedno powitanie zamiast dwóch.\n3. **Dlaczego jedno?** Obie biblioteki mają plik `META-INF/services/greet.Greeting`. W jednym archiwum zmieścił się tylko jeden z nich. To ten sam kłopot, przez który gubi się sterownik bazy.\n4. **`ServicesResourceTransformer`** łączy treść takich plików. Teraz są oba powitania.\n\nW punkcie 2 nic nie zgłosiło błędu. Dlatego po dodaniu wtyczki sprawdzasz dwie rzeczy: log i działanie gotowego pliku.', k: String.raw`=== polish/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>greet</groupId><artifactId>polish</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
</project>
=== polish/src/main/java/greet/Greeting.java ===
package greet;
public interface Greeting { String text(); }
=== polish/src/main/java/greet/Polish.java ===
package greet;
public class Polish implements Greeting { public String text() { return "Dzien dobry"; } }
=== polish/src/main/resources/META-INF/services/greet.Greeting ===
greet.Polish
=== english/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>greet</groupId><artifactId>english</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <dependencies>
        <dependency><groupId>greet</groupId><artifactId>polish</artifactId><version>1.0</version></dependency>
    </dependencies>
</project>
=== english/src/main/java/greet/en/English.java ===
package greet.en;
public class English implements greet.Greeting { public String text() { return "Good morning"; } }
=== english/src/main/resources/META-INF/services/greet.Greeting ===
greet.en.English
=== app/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>greet</groupId><artifactId>app</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <dependencies>
        <dependency><groupId>greet</groupId><artifactId>english</artifactId><version>1.0</version></dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-shade-plugin</artifactId>
                <version>3.6.0</version>
                <!-- tu dopiszemy, kiedy ma dzialac -->
            </plugin>
        </plugins>
    </build>
</project>
=== app/src/main/java/App.java ===
import java.util.ServiceLoader;
public class App {
    public static void main(String[] args) {
        for (greet.Greeting g : ServiceLoader.load(greet.Greeting.class)) System.out.println(g.text());
    }
}
=== run1.txt ===
                <executions><execution><phase>package</phase><goals><goal>shade</goal></goals></execution></executions>
=== run2.txt ===
                <configuration><transformers>
                    <transformer implementation="org.apache.maven.plugins.shade.resource.ServicesResourceTransformer"/>
                </transformers></configuration>
=== polecenia ===
for d in polish english; do (cd $d && mvn -q install); done
cd app
mvn clean package
# [INFO] --- jar:3.5.0:jar (default-jar) @ app ---
# [INFO] BUILD SUCCESS
java -cp target/app-1.0.jar App                     # błąd
# Exception in thread "main" java.lang.NoClassDefFoundError: greet/Greeting
sed -i '/tu dopiszemy/r ../run1.txt' pom.xml
mvn clean package
# [INFO] --- shade:3.6.0:shade (default) @ app ---
# [INFO] BUILD SUCCESS
java -cp target/app-1.0.jar App
# Good morning
sed -i '/tu dopiszemy/r ../run2.txt' pom.xml
mvn -q clean package
java -cp target/app-1.0.jar App
# Good morning
# Dzien dobry`,
    grafika: { plik: 'dlaczego-milczy', svg: ['tabele', { title: 'Wtyczka nic nie robi. Dlaczego?', alt: 'Tabela pięciu powodów, dla których wtyczka nie działa: brak execution, wpis tylko w pluginManagement, zbyt późna faza, profil niewłączony i literówka w ustawieniu. Obok każdego jest to, co widać w logu, i co zrobić.', note: 'Nie ma linii z nazwą wtyczki w logu? To znaczy, że nie działała.', tables: [{ name: 'Od logu do przyczyny', cols: ['przyczyna', 'w logu', 'co zrobić'], rows: [['brak execution', 'nie ma linii', 'dodaj fazę i goal'], ['tylko pluginManagement', 'nie ma linii', 'dopisz w plugins'], ['faza verify, a robisz package', 'nie ma linii', 'mvn verify'], ['jest w profilu', 'nie ma linii', 'włącz -Pnazwa'], ['literówka w ustawieniu', 'linia jest', 'help:describe']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'no', '4,1': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: własna wtyczka', t: 'Wtyczka to zwykła klasa Javy. Nasza liczy w kodzie słowa TODO i zatrzymuje budowanie, gdy jest ich za dużo.\n\n1. **`packaging` równe `maven-plugin`.** Maven tworzy wtedy opis wtyczki, z którego potem czyta nazwy goali.\n2. **Klasa z `@Mojo`.** `name` to nazwa goala, a `defaultPhase` mówi, kiedy działa, gdy ktoś nie poda fazy.\n3. **`@Parameter`** to ustawienie. Wartość z `configuration` albo z `-Dtodo.max=…` trafia prosto do pola.\n4. **`getLog()`** pisze do logu Mavena, a `MojoFailureException` zatrzymuje budowanie z opisem.\n5. **Użycie.** Instalujemy wtyczkę u siebie i wpisujemy do projektu. Wystarczy podać goal, bo faza jest domyślna.\n\nNazwa `todo-maven-plugin` nie jest przypadkowa. Dzięki końcówce `-maven-plugin` w logu widać krótkie `todo:check`. Nazwa `maven-…-plugin` jest zarezerwowana dla twórców Mavena.\n\nZanim napiszesz własną, poszukaj gotowej. Ta ma sens, gdy regułę zna tylko twój zespół.', k: String.raw`=== plugin/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>tools</groupId>
    <artifactId>todo-maven-plugin</artifactId>
    <version>1.0</version>
    <packaging>maven-plugin</packaging>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.apache.maven</groupId><artifactId>maven-plugin-api</artifactId>
            <version>3.9.9</version><scope>provided</scope>
        </dependency>
        <dependency>
            <groupId>org.apache.maven.plugin-tools</groupId><artifactId>maven-plugin-annotations</artifactId>
            <version>3.15.1</version><scope>provided</scope>
        </dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-plugin-plugin</artifactId>
                <version>3.15.1</version>
            </plugin>
        </plugins>
    </build>
</project>
=== plugin/src/main/java/tools/TodoMojo.java ===
package tools;

import java.io.*;
import java.nio.file.*;
import java.util.stream.Stream;
import org.apache.maven.plugin.AbstractMojo;
import org.apache.maven.plugin.MojoExecutionException;
import org.apache.maven.plugin.MojoFailureException;
import org.apache.maven.plugins.annotations.*;

@Mojo(name = "check", defaultPhase = LifecyclePhase.VALIDATE)
public class TodoMojo extends AbstractMojo {
    @Parameter(defaultValue = "${D}{project.build.sourceDirectory}")
    private File sources;

    @Parameter(property = "todo.max", defaultValue = "0")
    private int max;

    @Override
    public void execute() throws MojoExecutionException, MojoFailureException {
        long count = 0;
        try (Stream<Path> files = Files.walk(sources.toPath())) {
            for (Path file : files.filter(f -> f.toString().endsWith(".java")).toList()) {
                count += Files.readString(file).lines().filter(line -> line.contains("TODO")).count();
            }
        } catch (IOException e) {
            throw new MojoExecutionException("nie mozna odczytac " + sources, e);
        }
        getLog().info("TODO: " + count + ", dozwolone: " + max);
        if (count > max) throw new MojoFailureException("Za duzo TODO: " + count);
    }
}
=== app/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId><artifactId>app</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <build>
        <plugins>
            <plugin>
                <groupId>tools</groupId>
                <artifactId>todo-maven-plugin</artifactId>
                <version>1.0</version>
                <executions><execution><goals><goal>check</goal></goals></execution></executions>
            </plugin>
        </plugins>
    </build>
</project>
=== app/src/main/java/App.java ===
public class App {
    // TODO rabat dla stalych klientow
    public static void main(String[] args) { System.out.println("sklep"); }   // TODO okno
}
=== polecenia ===
(cd plugin && mvn -q install)
cd app
mvn compile                                # błąd
# [INFO] --- todo:1.0:check (default) @ app ---
# [INFO] TODO: 2, dozwolone: 0
# [INFO] BUILD FAILURE
# [ERROR] Failed to execute goal tools:todo-maven-plugin:1.0:check (default) on project app: Za duzo TODO: 2 …
mvn compile -Dtodo.max=2
# [INFO] TODO: 2, dozwolone: 2
# [INFO] --- compiler:3.15.0:compile (default-compile) @ app ---
# [INFO] BUILD SUCCESS
mvn tools:todo-maven-plugin:1.0:check -Dtodo.max=5
# [INFO] --- todo:1.0:check (default-cli) @ app ---
# [INFO] TODO: 2, dozwolone: 5` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Wtyczka jest w `pom.xml`, a w logu jej nie ma.** Brakuje `execution` albo wpis stoi tylko w `pluginManagement`.\n- **Działa przy `verify`, a przy `package` nie.** Jest podpięta do późniejszej fazy.\n- **„no main manifest attribute”.** W `jar` lub `shade` nie podano klasy startowej.\n- **Duży JAR działa, ale czegoś w nim brakuje.** Pliki o tej samej nazwie się nadpisały. Dodaj transformer.\n- **Ustawienie nic nie zmienia.** Literówka. Sprawdź nazwę przez `help:describe`.\n- **`exec:java` uruchamia stary kod.** Przed nim nie ma `compile`.\n- **„No plugin found for prefix”.** Podano skrót wtyczki, której Maven nie zna. Wpisz pełny adres.\n- **U kolegi wtyczka zachowuje się inaczej.** Nie ma wpisanej wersji, a macie różne Maveny.' },
];
