// 11/11 Podstawy Mavena: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'W Ancie opisywałeś każdy krok. Maven zna je z góry: jeśli kod leży we właściwym katalogu, wystarczy krótki plik `pom.xml` i polecenie `mvn package`. To najczęściej używane narzędzie do budowania w świecie Javy.\n\nPo tej lekcji będziesz umieć:\n\n- ułożyć pliki tak, żeby Maven je znalazł,\n- napisać krótki `pom.xml` z wersją Javy i kodowaniem,\n- wybrać właściwą fazę i powiedzieć, co się przed nią wykona,\n- rozpoznać zielony wynik, za którym nic nie stoi.' },
    2: { t: 'Maven zakłada stały układ katalogów i stałą kolejność kroków. W `pom.xml` wpisujesz tylko:\n\n- **kim jest projekt**: `groupId`, `artifactId`, `version`,\n- **czego potrzebuje**: biblioteki i wersja Javy,\n- **co jest inne niż zwykle**.\n\nTe trzy pierwsze dane razem to adres projektu, w skrócie GAV. Skąd Maven zna resztę? Każdy `pom.xml` dziedziczy ustawienia po ukrytym rodzicu, który nazywa się Super POM. Możesz go zobaczyć poleceniem `mvn help:effective-pom`.' },
    3: { t: 'Naciskasz piętro „package”, a winda jedzie przez wszystkie niższe: `compile`, `test`, `package`. Nie da się pominąć piętra przez pomyłkę. Jeśli na którymś coś pęknie, winda staje.\n\nAnt to raczej schody, które budujesz sam. Masz pełną swobodę, ale każdy nowy człowiek musi najpierw poznać twój budynek.' },
    4: { t: 'Podajesz jedną fazę, a Maven wykonuje też wszystkie wcześniejsze. `clean` jest osobno, w innym cyklu, więc samo `package` niczego nie usuwa:' },
    5: { t: 'Każdy projekt Maven wygląda tak samo. Katalog `target` powstaje sam i nie trafia do Git. Pliki inne niż `.java` kładź w `resources`: z katalogu `java` Maven ich nie skopiuje:' },
    6: { t: 'Zawsze podaj wersję Javy i kodowanie. Bez tego Maven kompiluje jak dla Javy 8, nawet gdy na komputerze masz nowszą. Wpis `release` pilnuje też, żebyś nie użył metod, których w tej wersji jeszcze nie było:' },
    7: { t: 'Te pięć wystarczy na większość dni. Do samego JAR-a wystarczy `package`. `install` przydaje się dopiero wtedy, gdy z twojej biblioteki korzysta drugi projekt na tym samym komputerze:' },
    8: { t: '**Faza** to piętro, np. `test`. **Goal** to praca wykonywana przez wtyczkę, np. `surefire:test`. W logu widać oba:\n\n`--- surefire:3.5.4:test (default-test) @ app ---`\n\nCzytaj to tak: wtyczka surefire w wersji 3.5.4 uruchamia testy w projekcie app. Sam goal (`mvn compiler:compile`) wykona tylko tę jedną pracę, bez wcześniejszych pięter, więc np. nie skopiuje zasobów.' },
    9: { t: '- Większość projektów Java, w tym wiele ze Spring Boot, a także ten kurs.\n- Plik `mvnw` w repozytorium: Maven Wrapper pobiera właściwą wersję Mavena, więc nie trzeba go instalować.\n- Serwery CI: zwykle jedno polecenie, `./mvnw verify`.\n- IDE: otwierasz `pom.xml` i projekt sam się ustawia.' },
    10: { t: '- Kod poza `src/main/java`: budowanie się uda, ale JAR będzie pusty.\n- Klasa testowa `PriceCheck`: Maven jej nie uruchomi. Nazwa musi kończyć się na `Test`, `Tests` lub `TestCase` albo zaczynać od `Test`.\n- Brak `maven.compiler.release`: nieznane `var` i rekordy.\n- Zmieniono bibliotekę, ale bez `mvn install` drugi projekt widzi starą.\n- Zwykły JAR nie zawiera bibliotek ani nazwy klasy startowej. `java -jar` wymaga dodatkowej konfiguracji.\n- `mvn -v` to wersja, a nie dokładniejszy log. Ten włącza `-X`.' },
    11: { t: 'Maven nie znalazł kodu i uznał, że nie ma nic do zrobienia. Zwróć uwagę na dwie linie nad napisem BUILD SUCCESS, bo tylko one zdradzają kłopot:' },
    12: { t: 'Przenieś plik. W `pom.xml` nic nie trzeba dopisywać. Można wprawdzie wskazać inny katalog przez `sourceDirectory`, ale wtedy każda nowa osoba zacznie od szukania kodu:' },
    13: { t: '- Nowy projekt Java: tak, Maven lub Gradle.\n- Zespół, w którym ludzie się zmieniają: każdy zna ten układ.\n- Stary projekt z Antem, który działa: przejście zaplanuj osobno.\n- Bardzo nietypowe kroki budowania: rozważ Gradle.\n\nNa początek nie dodawaj wtyczek na zapas. Krótki `pom.xml` to zaleta, a każda wtyczka to kolejna rzecz do aktualizacji.' },
    15: { t: '- Trzymaj się układu katalogów, a nie musisz go opisywać.\n- Podaj wersję Javy i kodowanie w każdym `pom.xml`.\n- Jedna faza uruchamia wszystkie wcześniejsze, więc `mvn package` zawiera testy.\n- Gdy wynik jest zielony, ale czegoś brakuje, sprawdź katalog, nazwę pliku i liczbę testów.' },
  },
  o: {
    15: { B: 'Dodaje Mavena do zmiennej PATH' },
    23: { D: 'W pierwszej zależności projektu' },
    34: { A: 'Pomija testy' },
    41: { C: 'Zawsze 1, także przy ostrzeżeniach', D: 'Równy liczbie nieudanych testów' },
    46: { B: 'Osoba, która wydaje wersję', C: 'IDE, po każdym zapisaniu pliku' },
    48: { D: 'Obrazki trafią do JAR dwa razy' },
    49: { D: 'Odczyt nazwy JAR z ~/.m2' },
    50: { A: 'Kto ma nowszy system', B: 'Kto użył IDE, a kto terminala', C: 'Kto pierwszy pobrał projekt na swój komputer' },
    63: { D: 'Znikną wyniki z katalogu target' },
    64: { B: 'Uruchomić mvn clean' },
    65: { A: 'Może nie mieć kodowania UTF-8', C: 'Maven odrzuci cudzy groupId', D: 'Cudze wersje bibliotek trafią do innych projektów' },
    67: { B: 'Sam src nie zawiera testów' },
    70: { C: '1.5.0' },
    73: { C: 'Pomija testy oznaczone jako wolne', D: 'Buduje bez pamięci podręcznej' },
    76: { A: 'Tego z IDE, bo powstał szybciej', B: 'Większego, bo ma biblioteki' },
    85: { C: 'To kopia zapasowa z ~/.m2', D: 'Przyniosła go zależność' },
    88: { A: 'Czy repozytorium ma nowe commity', B: 'Czy katalog target istnieje' },
    89: { C: 'Uruchomić mvn clean package w IDE', D: 'Porównać listę plików na GitHubie' },
    91: { C: 'Raporty z testów', D: 'Własne settings.xml' },
    92: { D: 'Wtyczki bez wersji nie działają na CI' },
    94: { A: 'Dużo, bo bez tego nie da się budować projektów', B: 'Dużo, bo każdą trzeba wpisać w poleceniu', C: 'Wcale, IDE wybiera fazę za ciebie' },
    95: { B: 'Numer musi zawierać SNAPSHOT', C: 'Maven trzyma tylko jedną wersję w ~/.m2' },
  },
  w: {
    1: 'Opisujesz projekt i wyjątki od reguły. Kompilacja, testy i JAR są już ustalone. Każdy krok w pliku XML zapisuje się w Ancie, a nie tutaj.',
    2: 'To umowa wspólna dla wszystkich projektów. Można ją zmienić, ale rzadko warto. Samego src Maven nie przeszukuje, więc plik w src/App.java zostanie pominięty.',
    3: 'Maven przechodzi przez wszystkie wcześniejsze fazy. Zepsuty test zatrzyma go przed utworzeniem JAR. Nie musisz więc pamiętać o osobnym poleceniu.',
    4: 'W logu będzie „No sources to compile” i ostrzeżenie o pustym JAR. Łatwo to przeoczyć, bo ostatnia linia jest zielona. Brak kodu nie jest dla Mavena błędem.',
    5: 'Domyślnie liczą się nazwy Test*, *Test, *Tests i *TestCase. IDE uruchomi ją mimo to, bo patrzy na adnotację, więc różnica bywa myląca.',
    6: 'Wersja zainstalowana i wersja kompilacji to dwie różne rzeczy. Dopisz maven.compiler.release. Komunikat powie, że rekordy nie są obsługiwane dla podanej wersji.',
    7: 'W skrócie GAV. Trzy części działają jak kraj, miasto i ulica w adresie. Sama nazwa JAR nie wystarczy, bo dwie firmy mogą mieć bibliotekę utils.',
    8: 'Nazwa to artifactId i version. Inną ustawia finalName. Grupy w nazwie pliku nie ma, i dlatego dwa JAR-y z różnych firm mogą nazywać się tak samo.',
    9: 'Powstaje na nowo przy budowaniu, więc wpisz go do .gitignore. To odpowiednik katalogów build i dist z Anta: klasy, raporty i gotowy JAR.',
    10: 'Pracę w niej wykonują goale wtyczek, np. compiler:compile w fazie compile. Sama faza jest tylko miejscem w kolejce, do którego coś się podpina.',
    11: 'Dalej są jej wersja i goal. Po @ jest nazwa projektu. Przy wielu modułach właśnie ten koniec linii powie, w którym z nich coś się nie udało.',
    12: 'Goal robi tylko swoją pracę. Zasoby kopiuje inna wtyczka, uruchamiana w fazie process-resources. Klasy powstaną, więc brak wyjdzie dopiero w działaniu.',
    13: 'Pliki inne niż .java leżące w src/main/java Maven pomija bez ostrzeżenia. Do katalogu target nie kładź niczego ręcznie, bo zniknie po clean.',
    14: 'Ustaw mainClass we wtyczce maven-jar-plugin albo uruchom java -cp app-1.0.jar App. Klasy są w środku, brakuje tylko jednego wpisu w manifeście.',
    15: 'Do samego zbudowania JAR wystarczy package. install przydaje się przy kilku osobnych projektach. Nazwa myli: w systemie nic się nie instaluje.',
    16: 'deploy publikuje bibliotekę, np. w Nexusie. To nie jest wdrożenie aplikacji na serwer, choć po polsku i po angielsku słowo brzmi tak samo.',
    17: 'Użyj mvn install albo połącz oba projekty jako moduły jednego. package zapisuje plik tylko w target, a tam drugi projekt nie zagląda.',
    18: 'Jej zawartość może się zmieniać z dnia na dzień pod tą samą nazwą. Do klienta wysyłaj numer bez SNAPSHOT, bo inaczej nikt nie wie, co dostał.',
    19: 'Cały zespół i CI używają tej samej wersji, bez instalowania. Zamiast mvn piszesz ./mvnw. Javę musisz mieć już na komputerze.',
    20: 'Są małe i mówią, której wersji użyć. Sam Maven pobiera się dopiero przy pierwszym użyciu. ~/.m2 to magazyn na twoim komputerze, więc zostaje u ciebie.',
    21: 'Komunikat wypisuje dalej wszystkie poprawne nazwy faz. O brakującej wtyczce Maven pisałby inaczej: „No plugin found for prefix”.',
    22: 'Można też wskazać go przez mvn -f ścieżka. Maven patrzy tylko na bieżący katalog i nie szuka pliku wyżej ani w podkatalogach.',
    23: 'Zwykle to niezamknięty lub źle nazwany znacznik. Numer mówi, gdzie czytnik się zgubił, a pomyłka bywa kilka linii wcześniej.',
    24: 'Tu jest zbędne „r” na końcu. Jeśli nazwa jest dobra, sprawdź dostęp do repozytorium. Wersja Javy nie ma wpływu na to, czy plik istnieje.',
    25: 'Gdy kod testów się nie kompiluje, pomoże tylko drugie. Najlepiej jednak naprawić testy, bo pominięte dziś psują się dalej po cichu.',
    26: 'Pomijaj testy najwyżej świadomie, w pojedynczym poleceniu. Wpis w pliku działa u wszystkich, także na CI, a wynik jest cały czas zielony.',
    27: 'Na co dzień zwykle wystarczy mvn package. CI buduje od zera, bo zaczyna ze świeżą kopią. Bibliotek w ~/.m2 clean nie rusza.',
    28: 'Clean należy do osobnego cyklu, więc samo package go nie uruchamia. Maven wykonuje polecenia od lewej: najpierw sprząta, potem buduje z testami.',
    29: 'Bez tego polskie litery mogą wyglądać inaczej zależnie od komputera. To samo ustawienie obejmuje kod i kopiowane zasoby.',
    30: 'Pełny log włącza -X, a szczegóły błędu -e. To łatwa pomyłka po lekcjach o Ancie, gdzie -v znaczyło „pokaż więcej”.',
    31: 'Zmień JAVA_HOME i otwórz nowe okno terminala. Polecenie java bierze się z PATH, a to osobne ustawienie. Oba powinny wskazywać tę samą Javę.',
    32: 'Kompilator z JDK 17 nie umie kompilować dla 25. Sprawdź mvn -v. W drugą stronę działa: JDK 25 skompiluje kod dla Javy 17.',
    33: 'To wtyczki i biblioteki. Kolejne projekty użyją tych samych plików. Dlatego pierwsze uruchomienie na nowym komputerze trwa znacznie dłużej.',
    34: 'Działa tylko wtedy, gdy wszystko jest już w ~/.m2. Przydaje się w podróży albo gdy firmowy serwer z bibliotekami akurat nie odpowiada.',
    35: 'Każdy pom.xml ma ukrytego rodzica (Super POM). Całość pokaże mvn help:effective-pom. Twój krótki plik nadpisuje tylko to, co chcesz zmienić.',
    36: 'Technicznie działa sourceDirectory, ale standardowy układ każdy już zna. Zaoszczędzone dwa katalogi kosztują potem pytania każdej nowej osoby.',
    37: 'Maven pobierze ją sam razem z tym, czego ona potrzebuje. Plik JAR wrzucony do lib zostanie zignorowany, nawet jeśli leży tuż obok pom.xml.',
    38: 'Trafi także do bibliotek programu, np. do paczki WAR. Dopisz <scope>test</scope>. Testy działają w obu przypadkach, więc nikt nie zauważy różnicy.',
    39: 'Dlatego przy uruchomieniu bywa NoClassDefFoundError. JAR ze wszystkim tworzy wtyczka, np. shade. Przy zwykłym JAR biblioteki trzeba podać na classpath.',
    40: 'Używa się tego w projekcie nadrzędnym, który tylko łączy moduły albo trzyma wspólne wersje. Kodu w src taki projekt nie skompiluje.',
    41: 'Dzięki temu CI i zapis mvn package && deploy zatrzymają się w porę. Dokładna liczba nie ma znaczenia, liczy się, że nie jest to zero.',
    42: 'Jest tam plik tekstowy i XML dla każdej klasy testów. Znajdziesz w nim oczekiwaną wartość, wynik i linię. Ekran pokazuje tylko skrót.',
    43: 'Jedną metodę wskażesz przez -Dtest=PriceTest#countsTotal. Samo „mvn PriceTest” Maven uzna za nazwę fazy i zgłosi, że takiej nie zna.',
    44: 'Grupa zwykle oznacza firmę lub zespół, np. pl.sklep. Niepowtarzalna musi być cała trójka, a nie każda część osobno.',
    45: 'Maven Central sprawdza, czy domena lub konto naprawdę należą do ciebie. Dzięki temu nikt nie wyda biblioteki pod cudzą nazwą.',
    46: 'Ręczna zmiana zniknie przy następnym budowaniu. Nie zobaczy jej też nikt inny, bo target nie trafia do Git. Popraw plik w src.',
    47: 'Bez niego Maven kopiuje pliki dosłownie. Włącza się go w sekcji build/resources, najlepiej tylko dla pliku, który naprawdę tego potrzebuje.',
    48: 'Maven traktuje je wtedy jak tekst i zmienia bajty. Włącz filtering tylko dla wybranych plików. Uszkodzony obrazek w JAR istnieje, ale się nie otwiera.',
    49: 'grep znajdzie też wersje bibliotek i wtyczek. Dodaj -q, żeby dostać samą wartość. Działa to nawet wtedy, gdy numer pochodzi z projektu nadrzędnego.',
    50: 'Wrapper wyrównuje wersję Mavena, a mvn -v pokazuje Javę. W ~/.m2 jednej osoby może też leżeć własna wersja biblioteki z mvn install.',
    51: 'Ten sam pakiet daje dostęp do elementów pakietowych, a testy nie trafiają do JAR. Katalogi są dwa, ale dla Javy pakiet jest wspólny.',
    52: 'Biblioteki z zakresem test są widoczne tylko w src/test/java. Dlatego zobaczysz „package org.junit… does not exist”, choć JUnit jest w pom.xml.',
    53: 'Kompilator pogodzi się z tym, ale IDE i ludzie nie. Przenieś plik do shop/order. Skompilowana klasa i tak trafi do katalogu zgodnego z pakietem.',
    54: 'W Mavenie 3 zawsze wpisujesz 4.0.0. Liczba jest myląca, bo przypomina numer Mavena. Nie zmieniaj jej przy aktualizacji narzędzia ani projektu.',
    55: 'Pełne mvn verify uruchom przed wysłaniem zmian. Czekanie na CI przy każdej poprawce wydłuża pracę, a clean install za każdym razem robi wszystko od nowa.',
    56: 'Wiele wtyczek podpina sprawdzanie jakości właśnie do verify. package kończy się wcześniej, więc te kontrole by się nie wykonały, a wynik byłby zielony.',
    57: 'IDE czyta pom.xml tylko co jakiś czas. Wynik mvn jest tym, co zobaczy CI. Po dodaniu biblioteki szukaj przycisku odświeżania projektu Maven.',
    58: 'Maven podaje biblioteki tylko swoim krokom. Przy java -cp musisz dodać je sam. Listę ścieżek wypisze mvn dependency:build-classpath.',
    59: 'Kilka części robi się jako moduły, każda z własnym pom.xml. Klas z metodą main może być wiele, ale projekt i jego JAR są nadal jedne.',
    60: 'Kompilator sprawdzi też, czy nie używasz metod dodanych po Javie 17. Nie trzeba instalować drugiego JDK tylko po to, żeby zbudować starszą wersję.',
    61: 'Program skompiluje się, a u klienta będzie NoSuchMethodError. Używaj release: pilnuje składni, wersji klas i listy dostępnych metod naraz.',
    62: 'Każda podana faza uruchamia swój łańcuch od początku. Wystarczy mvn package. Kilka nazw ma sens tylko dla osobnych cykli, np. clean package.',
    63: 'Znikną też własne biblioteki z mvn install, więc trzeba je zbudować jeszcze raz. Kod i pom.xml leżą w projektach, więc nic im się nie stanie.',
    64: 'Maven zapamiętuje nieudane próby i przez jakiś czas nie pyta ponownie. -U każe sprawdzić jeszcze raz. clean czyści tylko target, a kłopot jest w ~/.m2.',
    65: 'Budowanie obcego projektu to uruchamianie obcego kodu. Ma on takie same prawa jak ty, więc może czytać pliki, także klucze i hasła.',
    66: 'Plik leży w ~/.m2, więc nie trafia do Git. Na CI użyj sekretów. W pom.xml podajesz tylko identyfikator serwera, po którym Maven dobierze hasło.',
    67: 'pom.xml jest częścią projektu, tak jak kod. Z importów można zgadywać nazwy bibliotek, ale nie ich wersje ani wersję Javy.',
    68: 'To co innego niż „No sources to compile”, które oznacza brak kodu. Tu klasy z poprzedniego budowania leżą w target i trafią do JAR.',
    69: 'finalName dotyczy tylko katalogu target. Gdyby zmieniał też nazwę w magazynie, inne projekty nie znalazłyby biblioteki po jej adresie.',
    70: 'Wydanej wersji nie podmieniaj, bo inni mają już jej kopię. Ostatnia liczba oznacza poprawki, środkowa nowe funkcje, a pierwsza duże zmiany.',
    71: 'Zielony wynik nie znaczy więc, że cokolwiek sprawdzono. Zwracaj uwagę na linię „Tests run” i jej liczby, a nie tylko na ostatni napis.',
    72: 'Zostaną błędy. Na CI częściej używa się -B i --no-transfer-progress, bo przy awarii pełniejszy log się przydaje. -X działa odwrotnie.',
    73: 'To tryb wsadowy. Budowanie nie zatrzyma się na pytaniu, na które na serwerze nikt nie odpowie. Na szybkość kompilacji nie wpływa.',
    74: 'Dwa opisy szybko się rozjadą: inne wersje bibliotek dadzą inny program. Zwykle to ślad niedokończonego przejścia, więc zapytaj, zanim coś usuniesz.',
    75: 'Na końcu jest streszczenie i ogólne porady. Przyczyna jest zwykle wyżej. Kolejne linie [ERROR] często są tylko skutkiem tej pierwszej.',
    76: 'Każdy może go odtworzyć tym samym poleceniem, także CI. IDE ma własne ustawienia, a tych nie widać ani w pom.xml, ani w Git.',
    77: 'Krótki pom.xml to zaleta. Każda wtyczka to kolejna rzecz do aktualizacji. Kompilacja, testy i JAR działają bez żadnego wpisu.',
    78: 'mvn exec:java uruchomi klasę z właściwym classpath, gdy skonfigurujesz wtyczkę. W Spring Boot podobnie działa mvn spring-boot:run.',
    79: 'Validate tylko sprawdza, czy opis projektu jest poprawny. Pozostałe trzy zapisują klasy, raporty lub JAR, więc muszą mieć gdzie je położyć.',
    80: 'Zatrzymaj program uruchomiony z JAR albo zamknij podgląd pliku. Na Linuksie usunięcie by się udało, więc CI takiego kłopotu nie pokaże.',
    81: 'Możesz dodać: fazy są po kolei, a pracę wykonują wtyczki. Do ~/.m2 JAR trafia dopiero po install, a programu nikt nie uruchamia.',
    82: 'Przykład: w fazie test działa goal surefire:test. Jedna faza może mieć kilka goali, a niektóre fazy domyślnie nie mają żadnego.',
    83: 'Tylko target odtworzy się z reszty. Testy to też kod, który ktoś napisał, więc po usunięciu przepada tak samo jak program.',
    84: 'Zwykle wystarczy samo package. clean usuwa wątpliwości, że został stary plik. Ręczna zmiana w JAR zniknie przy następnym budowaniu.',
    85: 'Skrypt z target/*.jar może wtedy wziąć zły plik. Pomaga clean lub finalName. Samo package niczego nie usuwa, tylko dokłada nowy JAR obok.',
    86: 'Do tego od razu dopisz wersję Javy i kodowanie. Nazwa, autor i licencja przydają się dopiero wtedy, gdy publikujesz bibliotekę dla innych.',
    87: 'Wtyczki tylko podpinają się pod istniejące fazy. Kolejność wpisów w pliku mało więc znaczy: test i tak wykona się przed package.',
    88: 'Nowa Java często wymaga nowszych wersji wtyczek i bibliotek. Kod się nie zmienił, więc szukaj w tym, co jest dookoła niego.',
    89: 'Wykryjesz pliki, których zapomniano dodać do Git. W twoim katalogu one leżą, więc tam budowanie zawsze się uda, i niczego się nie dowiesz.',
    90: '~/.m2 to magazyn. Na classpath trafia tylko to, co wpisano, wraz z zależnościami. Dzięki temu wynik nie zależy od tego, co budowałeś wcześniej.',
    91: 'IDE pokaże wtedy opisy i kod biblioteki. Robią to wtyczki source i javadoc. Własne settings.xml może zawierać hasła, więc nigdy go nie dołączaj.',
    92: 'Dzięki temu aktualizacja Mavena nie zmieni po cichu sposobu budowania. Bez wpisu Maven ruszy, ale weźmie wersję, którą sam uważa za domyślną.',
    93: 'Dla biblioteki spoza publicznych repozytoriów użyj repozytorium firmowego. Najpierw wpisz te same wersje, a aktualizacje zostaw na później.',
    94: 'Resztę znajdziesz w dokumentacji, gdy będziesz podpinać wtyczkę. Pełna lista ma ponad 20 faz, ale większość służy właśnie wtyczkom.',
    95: 'Zainstaluj nową wersję i podnieś numer także w projekcie, który z niej korzysta. W ~/.m2 obie wersje mogą leżeć obok siebie.',
    96: 'Najpierw kod, potem sprawdzenie, a dopiero sprawdzony kod trafia do paczki. install jest po package, bo musi mieć co skopiować.',
    97: 'Każda biblioteka ma swój plik .pom z listą tego, czego potrzebuje. Ty wpisujesz tylko te, których używasz wprost. Resztę pokaże mvn dependency:tree.',
    98: 'Cztery drobiazgi, które oszczędzą później sporo szukania. Wtyczki i profile dodasz, gdy będą potrzebne, a hasła nigdy nie trafiają do pom.xml.',
    99: 'Sprawdzaj zawartość JAR i liczbę wykonanych testów. Do ~/.m2 zapisuje dopiero install, a wersję kompilacji ustala pom.xml, a nie JAVA_HOME.',
    100: 'Umowa zastępuje instrukcję, więc pom.xml pozostaje krótki. Kroki po kolei zapisywało się w Ancie, a deploy służy do publikowania.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: BUILD SUCCESS, a czegoś brakuje', t: 'Mały projekt z trzema pomyłkami początkujących. Maven przy żadnej nie zgłasza błędu. Zmieniamy po jednej rzeczy i patrzymy, co jest w pliku JAR.\n\n1. **Kod w katalogu `src`.** Maven szuka go w `src/main/java`, więc nie znajduje nic. JAR jest pusty.\n2. **Przenosimy kod, ale ustawienia zostają obok klas.** Klasa już jest, a pliku `config.properties` brakuje. Z katalogu `java` Maven bierze tylko pliki `.java`.\n3. **Ustawienia w `src/main/resources`.** W środku jest wszystko.\n4. **Test o nazwie `PriceCheck`.** Nie zgadza się z umową o nazwach, więc nikt go nie uruchamia, choć powinien nie przejść.\n5. **`PriceTest`.** Ten sam kod pod dobrą nazwą zatrzymuje budowanie.\n\nPo nowym projekcie zawsze zrób dwie rzeczy: `jar --list` i spojrzenie na liczbę testów.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId>
    <artifactId>app</artifactId>
    <version>1.0</version>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>5.12.2</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
=== src/Price.java ===
public class Price { public static int gross(int net) { return net + net * 20 / 100; } }
=== src/config.properties ===
name=Kubki
=== polecenia ===
mvn package
# [INFO] No sources to compile
# [WARNING] JAR will be empty - no content was marked for inclusion!
# [INFO] BUILD SUCCESS
mkdir -p src/main/java && mv src/Price.java src/config.properties src/main/java/
mvn clean package
# [INFO] BUILD SUCCESS
jar --list --file target/app-1.0.jar | grep -E 'Price|config'
# Price.class
mkdir -p src/main/resources && mv src/main/java/config.properties src/main/resources/
mvn clean package
# [INFO] BUILD SUCCESS
jar --list --file target/app-1.0.jar | grep -E 'Price|config' | sort
# Price.class
# config.properties
mkdir -p src/test/java && printf 'import org.junit.jupiter.api.*;\nclass PriceCheck { @Test void tax() { Assertions.assertEquals(123, Price.gross(100)); } }\n' > src/test/java/PriceCheck.java
mvn clean package
# [INFO] BUILD SUCCESS
sed 's/PriceCheck/PriceTest/' src/test/java/PriceCheck.java > src/test/java/PriceTest.java && rm src/test/java/PriceCheck.java
mvn clean package                                   # błąd
# [ERROR]   PriceTest.tax:2 expected: <123> but was: <120>
# [INFO] BUILD FAILURE`,
    grafika: { plik: 'co-robi-faza', svg: ['tabele', { title: 'Co robi każda faza', alt: 'Tabela pięciu faz. Compile kompiluje program. Test kompiluje i uruchamia testy. Package robi JAR w target. Verify sprawdza gotową paczkę. Install kopiuje ją do lokalnego repozytorium. Każda faza wykonuje też wszystkie poprzednie.', note: 'Każdy wiersz zawiera w sobie wszystkie wiersze powyżej.', tables: [{ name: 'Polecenie i skutek', cols: ['polecenie', 'nowa praca', 'co powstaje'], rows: [['mvn compile', 'kompilacja, zasoby', 'target/classes'], ['mvn test', 'testy', 'raporty w target'], ['mvn package', 'pakowanie', 'target/app-1.0.jar'], ['mvn verify', 'testy całej paczki', 'dodatkowe raporty'], ['mvn install', 'kopia dla innych', 'plik w ~/.m2']], cell: { '0,2': 'net', '1,2': 'net', '2,2': 'ok', '3,2': 'ok', '4,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: projekt, który da się uruchomić', t: 'Kompletny projekt: kod, zasób, test i plik JAR z nazwą klasy startowej. Możesz go skopiować jako początek własnego.\n\n1. **Wersje na górze.** Java, kodowanie i JUnit są w `properties`. Zmieniasz je w jednym miejscu.\n2. **`maven-jar-plugin`** wpisuje `Main-Class` do manifestu. Bez tego `java -jar` nie wie, co uruchomić. Bibliotek nadal nie dodaje, ale ten program ich nie ma.\n3. **Filtrowanie zasobów.** `${project.version}` w pliku zmienia się w numer z `pom.xml`. Program wie, którą jest wersją, i nikt nie wpisuje jej w dwóch miejscach.\n4. **`mvn -q package`.** Cisza oznacza sukces.\n5. **Usterka w kodzie.** `mvn package` zatrzymuje się na testach. Z `clean` starego JAR-a już nie ma, więc nikt nie wyśle go przez pomyłkę.\n6. **`-DskipTests`** omija testy i zepsuty program powstaje. Dlatego na serwerze tej opcji nie używaj.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId>
    <artifactId>cart</artifactId>
    <version>1.4.0</version>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <junit.version>5.12.2</junit.version>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>${D}{junit.version}</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
    <build>
        <resources>
            <resource>
                <directory>src/main/resources</directory>
                <filtering>true</filtering>
            </resource>
        </resources>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-jar-plugin</artifactId>
                <version>3.5.0</version>
                <configuration>
                    <archive><manifest><mainClass>shop.Cart</mainClass></manifest></archive>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
=== src/main/resources/app.properties ===
version=${D}{project.version}
=== src/main/java/shop/Cart.java ===
package shop;

import java.io.InputStream;
import java.util.*;

public class Cart {
    public static int sum(List<Integer> prices) {
        int sum = 0;
        for (int price : prices) sum += price;
        return sum;
    }
    public static void main(String[] args) throws Exception {
        Properties app = new Properties();
        try (InputStream in = Cart.class.getResourceAsStream("/app.properties")) { app.load(in); }
        System.out.println("Koszyk " + app.getProperty("version") + ", suma " + sum(List.of(20, 30)));
    }
}
=== src/test/java/shop/CartTest.java ===
package shop;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CartTest {
    @Test void sumsPrices() { assertEquals(50, Cart.sum(List.of(20, 30))); }
    @Test void emptyCartCostsNothing() { assertEquals(0, Cart.sum(List.of())); }
}
=== polecenia ===
mvn -q package
java -jar target/cart-1.4.0.jar
# Koszyk 1.4.0, suma 50
sed -i 's/sum += price/sum -= price/' src/main/java/shop/Cart.java
mvn clean package                                 # błąd
# [ERROR]   CartTest.sumsPrices:8 expected: <50> but was: <-50>
# [INFO] BUILD FAILURE
ls target/cart-1.4.0.jar                          # błąd
mvn -q clean package -DskipTests
java -jar target/cart-1.4.0.jar
# Koszyk 1.4.0, suma -50` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„JAR will be empty”.** Kod nie leży w `src/main/java`.\n- **Klasy są, a pliku z ustawieniami nie.** Jest w `src/main/java` zamiast w `src/main/resources`.\n- **„No tests to run”, choć test jest.** Zła nazwa klasy albo katalog inny niż `src/test/java`.\n- **„no main manifest attribute”.** Zwykły JAR nie ma `Main-Class`. Ustaw go we wtyczce jar.\n- **„release version 25 not supported”.** Maven działa na starszej Javie. Sprawdź `mvn -v`, a nie `java -version`.\n- **Drugi projekt widzi starą wersję biblioteki.** Po zmianie zabrakło `mvn install`.\n- **Usunięta klasa nadal jest w JAR.** Buduj przez `mvn clean package`.\n- **„there is no POM in this directory”.** Jesteś w złym katalogu.' },
];
