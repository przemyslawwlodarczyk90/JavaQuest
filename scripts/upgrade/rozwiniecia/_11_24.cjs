// 11/24 Publikowanie bibliotek z Gradle: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Masz bibliotekę, z której chcą korzystać inne projekty. Nauczysz się wysyłać ją z Gradle do **repozytorium**, z opisem, kodem źródłowym i podpisem. Pobierze ją potem Gradle, Maven i każde podobne narzędzie.\n\nPo tej lekcji będziesz umieć:\n\n- ustawić, **co** wysyłasz i **dokąd**,\n- podać hasło tak, by nie trafiło do Git,\n- sprawdzić bibliotekę na swoim komputerze przed wydaniem,\n- odróżnić wersję roboczą od wydania.' },
    2: { t: 'Nazwa mówi o **formacie** repozytorium, a nie o programie Maven. Nie musisz mieć Mavena. Biblioteka trafia do repozytorium jako JAR i plik `.pom` z listą zależności. Gradle dodaje jeszcze plik `.module` z dokładniejszym opisem dla innych projektów Gradle.\n\nUstawienia mają dwie części:\n\n- `publications`: **co** wysłać,\n- `repositories`: **dokąd** wysłać.\n\nDla każdej pary powstaje osobny task.' },
    3: { t: 'JAR to zawartość paczki. POM to etykieta: kto wysłał, co jest w środku i co trzeba dokupić. Bez dobrej etykiety odbiorca dostanie paczkę, ale nie uruchomi jej zawartości.\n\nFormat etykiety jest wspólny dla wszystkich firm kurierskich. Dlatego paczkę nadaną przez Gradle odbierze także Maven.' },
    5: { t: 'Najważniejsza linia to `from(components["java"])`. Bierze JAR i listę zależności z `dependencies`. Bez niej wyślesz sam opis, bez pliku JAR, a Gradle nie zgłosi błędu:' },
    6: { t: 'Gradle sam szuka danych `firmaUsername` i `firmaPassword`, bo repozytorium nazywa się `firma`. W pliku build nie ma więc żadnego hasła, a każdy używa własnego:' },
    7: { t: '1. `gradle publishToMavenLocal` zapisuje bibliotekę w `~/.m2/repository`.\n2. W projekcie testowym dodaj `mavenLocal()` i sprawdź, czy działa.\n3. Obejrzyj plik POM.\n4. `gradle publish` wysyła do **wszystkich** ustawionych repozytoriów.\n5. Usuń `mavenLocal()` z projektu testowego, by nie używać przypadkiem starego pliku.\n\nPróba w osobnym projekcie znajdzie błąd, którego nie pokażą testy w module: brakującą zależność w POM.' },
    8: { t: 'Wersja z końcówką `-SNAPSHOT` jest robocza. Gradle przy wysyłaniu dodaje do nazwy pliku **datę i numer**, więc każda kolejna wersja zostaje w repozytorium. Pobierający sprawdza nowości raz na **24 godziny**. Wcześniej wymusi to `--refresh-dependencies`.\n\nWydanie, np. `1.0`, działa odwrotnie: raz pobrane nie jest już sprawdzane. Dlatego podmiana wydanego pliku nie dotrze do wszystkich i dwie osoby będą miały różny kod pod tym samym numerem.' },
    9: { t: '- Firmowy Nexus albo Artifactory z osobnym adresem dla wersji roboczych.\n- GitHub Packages, z hasłem z sekretów CI.\n- Maven Central: wymaga opisu, źródeł, dokumentacji i podpisu GPG. Wydania nie da się stamtąd usunąć.\n- Własny plugin Gradle publikuje się tak samo.\n- BOM z listą zgodnych wersji dla całej firmy.' },
    10: { t: '- `gradle publish` **nie uruchamia testów**.\n- Wydanej wersji nie da się poprawić. Wydaj następny numer.\n- Zależność z `implementation` ma w POM zakres `runtime`. Jeśli jej typy są w publicznych metodach, użyj `api`.\n- Hasło wpisane w `build.gradle.kts` zostanie w Git na zawsze.\n- Bez `version` biblioteka trafi do repozytorium jako `unspecified`.\n- Warunek wybierający adres musi stać **pod** linią z `version`, bo plik czytany jest od góry.' },
    11: { t: 'Hasło widzi każdy z dostępem do Git, a wersję trzeba pamiętać i zmieniać ręcznie. Prędzej czy później ktoś wyda bibliotekę z końcówką `-SNAPSHOT` i użytkownicy dostaną coś, co jutro może się zmienić:' },
    12: { t: 'CI podaje numer z tagu Git: `gradle publish -Pver=1.2.0`. Bez niego powstaje wersja robocza, więc przypadkowe uruchomienie na laptopie nie udaje wydania. Testy są podłączone do wysyłania:' },
    13: { t: '- **Zawsze**: JAR i poprawny POM.\n- **Prawie zawsze**: źródła, `withSourcesJar()`. W IDE widać wtedy prawdziwy kod.\n- **Biblioteka publiczna**: także `withJavadocJar()` i podpis.\n- **Program do uruchomienia**: zwykle nie publikuj go jako biblioteki. Wydaj archiwum albo obraz Dockera.\n\nJeśli moduł jest potrzebny tylko w tym samym repozytorium Git, nie publikuj go wcale. Wystarczy `project(":core")`.' },
    15: { t: '- `publications` mówi, co wysłać, a `repositories` dokąd.\n- Zanim wyślesz: testy, właściwy numer, sprawdzony POM.\n- Hasła trzymaj poza projektem.\n- Wydanej wersji nigdy nie zmieniaj, tylko wydaj następną.' },
  },
  o: {
    1: { A: 'Tak, bo wywołuje mvn deploy' },
    3: { D: 'assemble' },
    4: { A: 'Wysyła do Maven Central, jeśli nie podano adresu', D: 'Uruchamia testy i wysyła przy sukcesie' },
    7: { B: 'W gradle.properties w projekcie', C: 'Przez opcję -D w poleceniu', D: 'W libs.versions.toml' },
    8: { B: 'Dodać plik do .gitignore', D: 'Zrobić git revert obu commitów' },
    9: { A: 'Uprawnienia do grupy', C: 'Numer wersji', D: 'Adres serwera' },
    10: { C: 'Taka wersja już istnieje' },
    11: { B: 'Brakuje podpisu GPG', C: 'Hasło straciło ważność', D: 'POM nie ma opisu' },
    12: { D: 'Proszę o użycie --refresh-dependencies' },
    14: { B: 'publishToMavenLocal u siebie' },
    15: { B: 'SNAPSHOT nie ma pliku POM', D: 'SNAPSHOT działa tylko lokalnie' },
    19: { B: 'Bez nich Maven nie pobierze JAR', C: 'Kompilator używa ich do podpowiedzi', D: 'Dzięki nim Gradle zna zależności' },
    20: { D: 'Pliku maven-metadata.xml' },
    21: { C: 'Tak, przez opis w POM', D: 'Tak, przez podpis GPG' },
    22: { B: 'Wystarczy zmienić hasło' },
    23: { B: 'Szyfruje JAR przed pobraniem', C: 'Chroni kod przed odczytaniem', D: 'Zastępuje login do repozytorium' },
    24: { B: 'Zapisać go w obrazie Dockera', D: 'Wpisać go w ~/.gradle na laptopie' },
    25: { D: 'Dodać -x test do polecenia' },
    27: { B: 'withXml działa tylko dla SNAPSHOT', C: 'POM powstaje przed withXml', D: 'Projekt nie ma mavenLocal()' },
    28: { A: 'Biblioteka lib z repozytorium firma', B: 'Własny task z buildSrc' },
    30: { C: 'gradle publish --dry' },
    31: { B: 'Zmienić port na 443', C: 'Przenieść adres do settings', D: 'Podać hasło w adresie' },
    32: { B: 'Do gradle.properties', D: 'Do bloku publishing w jednym module' },
    33: { A: 'Tak, inaczej POM będzie pusty' },
    34: { A: 'Zależność core ma zakres runtime', C: 'Brakuje pliku .module' },
    35: { B: 'Łączy wszystkie moduły w jeden JAR', C: 'Podpisuje wszystkie moduły', D: 'Opisuje licencje bibliotek' },
    36: { B: 'maven-publish bez publikacji' },
    37: { A: 'Gradle wybrał wyższą wersję', C: 'Pamięć podręczna Gradle wygasła', D: 'Plik .module jest uszkodzony' },
    38: { A: 'Wymaga zainstalowanego Mavena', B: 'Wyłącza inne repozytoria', C: 'Wysyła tam każdą publikację' },
    39: { B: 'archivesName', D: 'group' },
    40: { D: 'Z nazwy repozytorium' },
    41: { A: 'Serwer nie rozpoznał numeru', C: 'Brakuje pliku .module' },
    42: { C: '1.4.2-SNAPSHOT' },
    43: { D: '1.4.3' },
    44: { A: 'Z daty i godziny budowania', B: 'Z pliku README', D: 'Z numeru uruchomienia CI' },
    45: { A: 'Wersję wrappera', C: 'Wersję biblioteki' },
    46: { A: 'Z komunikatu kompilatora', B: 'Z nazwy pliku JAR', C: 'Z pliku MANIFEST.MF' },
    48: { A: 'Dodać from(components["application"])', B: 'Publikować też skrypty startowe', D: 'Zmienić wszystkie zależności na api' },
    49: { A: 'Dodać dependsOn(tasks.check)', C: 'Zmienić nazwę repozytorium', D: 'Używać tylko publish -m' },
    50: { A: 'Tylko numer i datę', C: 'Listę wszystkich commitów' },
    51: { B: 'Zmienia numer publikowanej biblioteki', C: 'Usuwa wersje, żeby użytkownik wybrał sam', D: 'Tworzy BOM ze wszystkich modułów' },
    53: { A: 'Nie jest, jeśli testy przeszły', C: 'Gradle odmówi publikacji', D: 'POM będzie miał inne zależności' },
    54: { A: 'Żaden, manifest nie wpływa na plik', B: 'Publikacja nie przejdzie podpisu', C: 'Numer wersji zmieni się sam' },
    55: { B: 'java-library i Shadow', C: 'Tylko buildSrc z numerem wersji' },
    56: { D: 'from(components["java"])' },
    57: { A: 'Z hasła do konta programisty', D: 'Nie trzeba, zapis jest publiczny' },
    58: { A: 'Gradle nie umie wysłać obu w jedno miejsce', B: 'Wydania wymagają innego formatu POM' },
    60: { A: 'Nic, Gradle najpierw szuka wersji' },
    63: { B: 'Dodać -x javadoc na stałe', C: 'Usunąć withSourcesJar()', D: 'Podnieść wersję Gradle' },
    64: { A: 'Pliku .module', B: 'Podpisu GPG', D: 'Klasy z metodą main' },
    65: { A: 'Złe hasło do serwera', C: 'Wersja już istnieje', D: 'Brakuje podpisu' },
    66: { A: 'Gradle, przez org.gradle.jvmargs', C: 'Plugin signing' },
    67: { B: 'Drugie poczeka i dopisze swoje pliki', C: 'Nic, treść jest taka sama' },
    68: { A: 'Żaden, Gradle dokończy przy następnym', B: 'Trzy moduły zostaną same usunięte', D: 'Podpisy trzech modułów są nieważne' },
    69: { A: 'Pliku LICENSE', C: 'Numeru wersji', D: 'Katalogu META-INF' },
    70: { A: 'Nie jest, POM to tylko opis', B: 'Zabrania używania na serwerach', C: 'Wymaga opłaty za każdą kopię' },
    71: { B: 'Porówna numer wersji', C: 'Porówna datę pliku', D: 'Sprawdzi rozmiar w POM' },
    72: { A: 'Zależności biblioteki', B: 'Sumy kontrolne plików', D: 'Wymaganą wersję Javy' },
    74: { C: 'settings.gradle.kts' },
    75: { D: 'Osoby z kontem Sonatype' },
    76: { A: 'Brakuje group i version', B: 'Zła wersja Javy', D: 'Moduł nie ma żadnej klasy' },
    78: { A: 'Zostawić, działa w każdym Gradle', C: 'Zmienić tylko nazwę tasku' },
    79: { B: 'Uruchomić publish z --offline', C: 'Dodać -x przy nazwie repozytorium' },
    80: { A: 'Gradle zamieni go na 1.0' },
    82: { A: 'Uruchomić testy nowej wersji', B: 'Porównać oba pliki POM', C: 'Sprawdzić gradle dependencies' },
    83: { B: 'Test jednostkowy w tym samym module', C: 'Obejrzenie listy plików na serwerze', D: 'gradle publish -m' },
    84: { A: 'Czy plik .module ma dobry format', B: 'Czy na serwerze jest Gradle', D: 'Czy Maven ma plugin maven-publish' },
    85: { A: 'Usunąć plugin maven-publish', C: 'Dodać login do repozytorium', D: 'Ustawić group i version' },
    86: { A: 'Żeby Gradle mógł podpisywać pliki', B: 'Żeby mieć kopię na wypadek utraty', C: 'Żeby serwer zaszyfrował JAR' },
    87: { B: 'Datę pliku JAR na serwerze', C: 'Najnowszy commit w main', D: 'Numer z pliku .module' },
    89: { A: 'Kopia wydania zapisana lokalnie', C: 'Wydanie bez podpisu', D: 'Wydanie do testów wydajności' },
    90: { A: 'Z laptopa, po uruchomieniu testów', C: 'Najpierw publikacja, potem tag i testy' },
    91: { C: 'numer i tag → publikacja → testy' },
    92: { A: 'logback-classic w api', D: 'slf4j-simple w implementation' },
    93: { A: 'Nie, adres bez hasła jest bezpieczny', D: 'Nie, POM widzi tylko Gradle' },
    95: { B: 'Kopiowanie JAR do libs', C: 'SNAPSHOT wysyłany po każdej zmianie', D: 'Zakres wersji 1.+' },
    97: { A: 'Czy hasło jest poprawne', C: 'Czy POM ma opis', D: 'Czy repozytorium ma dwa adresy' },
    98: { A: 'numer, publikacja, testy po wydaniu', B: 'podpis, a resztę sprawdzi serwer', C: 'numer z końcówką SNAPSHOT i hasło w pliku build' },
    100: { A: 'Błędne wydanie można szybko podmienić', B: 'POM sprawdza się dopiero po wydaniu', D: 'Najważniejszy jest podpis, reszta to dodatek' },
  },
  w: {
    1: 'Gradle sam tworzy POM i wysyła pliki, więc żadnego polecenia mvn nie wywołuje. Maven może je potem pobrać, bo format repozytorium jest wspólny. Nazwa pluginu opisuje właśnie ten format.',
    2: 'Pusta publikacja to sam opis, a Gradle nie uznaje tego za błąd. Ta linia dodaje JAR i listę zależności. Użytkownik zobaczy problem dopiero przy pobieraniu, dlatego wydanie sprawdzaj w osobnym projekcie.',
    3: 'Zapisze ją w ~/.m2/repository. W drugim projekcie dodaj na chwilę mavenLocal(). publish wysłałoby plik na serwer, a jar tworzy go tylko w build/libs, bez POM z listą zależności.',
    4: 'Do ~/.m2 kopiuje osobny task publishToMavenLocal. Gdy masz ustawione dwa serwery, publish wyśle na oba. Bez żadnego adresu nie wyśle nic. Maven Central nie jest domyślnym celem.',
    5: 'Potrzebuje tylko JAR i POM, a testy nie są ich częścią. W Mavenie jest inaczej: deploy przechodzi przez fazę test. Kto przyszedł z Mavena, łatwo wyda więc bibliotekę z czerwonymi testami.',
    6: 'Nazwa repozytorium jest początkiem nazwy właściwości. Dzięki temu dwa serwery mogą mieć różne hasła. Przy literówce w nazwie Gradle zgłosi brak danych, zanim cokolwiek wyśle.',
    7: 'CI bierze ją z sekretów. Zmienna z tym początkiem staje się właściwością Gradle, więc plik build jest taki sam jak lokalnie. Opcja w poleceniu bywa widoczna w logu, a plik w projekcie trafia do Git.',
    8: 'Stary commit nadal je zawiera, a ktoś mógł już pobrać repozytorium. Hasło trzeba uznać za ujawnione. .gitignore i git revert nie zmieniają historii, więc niczego tu nie naprawią.',
    9: '401 oznacza: serwer nie wie, kim jesteś. Sprawdź też, czy właściwości mają dobre nazwy, np. firmaPassword. Brak uprawnień dałby 403, zły adres 404, a powtórzony numer wersji zwykle 400.',
    10: 'Poproś o uprawnienia do tego repozytorium lub grupy. Zmiana hasła nic nie da, bo serwer już cię rozpoznał. Często programista może tylko pobierać, a wydaje CI, i tak właśnie ma być.',
    11: 'Wydaj 1.0.1. Inaczej dwie osoby miałyby różny kod pod tym samym numerem. Gradle i Maven raz pobranego wydania nie sprawdzają drugi raz, więc podmiana i tak by do nich nie dotarła.',
    12: 'Projekty mogły już pobrać 2.0 i nie sprawdzą jej ponownie, więc podmiana nie pomoże. Ciche usunięcie zatrzyma cudze budowania bez wyjaśnienia. Opis zmian powie, kogo dotyczy błąd.',
    13: 'Np. price-1.0-20260102.101500-1.jar. Plik maven-metadata.xml mówi, który jest najnowszy. W projekcie nadal piszesz 1.0-SNAPSHOT, a Gradle sam znajdzie właściwy plik.',
    14: 'Gradle domyślnie pyta o nowy SNAPSHOT raz na 24 godziny. clean usuwa tylko katalog build, a pobrane biblioteki leżą w ~/.gradle. Opcja każe zapytać serwer od razu, bez kasowania czegokolwiek.',
    15: 'Pod tym samym numerem pojawi się inny kod i nie odtworzysz dawnej wersji programu. Przed wydaniem sprawdź listę zależności. Gradle sam tego nie zablokuje, więc dodaj kontrolę na CI.',
    16: 'W POM Gson dostanie zakres runtime, więc kompilator użytkownika nie zobaczy klasy JsonObject. Użyj api, gdy typ widać na zewnątrz. U ciebie wszystko działa, dlatego błąd wychodzi dopiero u innych.',
    17: 'Użytkownik biblioteki widzi ją przy kompilacji. implementation daje runtime, czyli „potrzebna dopiero podczas działania”. Dlatego api używaj oszczędnie: każda taka zależność staje się częścią umowy z użytkownikiem.',
    18: 'Użytkownik biblioteki nie uruchamia twoich testów, więc JUnit tylko by mu przeszkadzał. Tak samo pominięte jest compileOnly. Gdy ktoś go potrzebuje, musi dodać tę bibliotekę sam.',
    19: 'Wystarczy withSourcesJar(). Przy szukaniu błędu to duża pomoc: bez źródeł IDE pokaże kod odtworzony z .class, bez komentarzy i z gorszymi nazwami. Do działania biblioteki nie są potrzebne.',
    20: 'Do tego POM musi mieć opis, licencję, autora i adres kodu. Central jest publiczny, więc chroni w ten sposób użytkowników. W firmie zasady ustala administrator i zwykle są łagodniejsze.',
    21: 'Dzięki temu nikt nie wyda biblioteki pod cudzą nazwą. Z kontem GitHub użyjesz io.github.nazwa. Podpis GPG mówi, kto podpisał plik, ale nie dowodzi, że domena należy do tej osoby.',
    22: 'Stało się to w połowie 2025 roku. Gradle nie ma do tego wbudowanego taska, więc używa się dodatkowego pluginu. Przy starych poradnikach sprawdzaj datę: adresy i kroki wydawania się zmieniły.',
    23: 'Plik .asc leży obok JAR. Klucz publiczny musi być dostępny dla innych. Podpis niczego nie ukrywa: każdy nadal może otworzyć JAR i przeczytać klasy. Loginu do repozytorium też nie zastępuje.',
    24: 'Klucz istnieje tylko w pamięci i znika po zadaniu. Lokalnie wygodniej jest użyć useGpgCmd(). Klucz w Git lub w obrazie Dockera wycieknie, a wtedy ktoś inny może podpisywać pliki twoim nazwiskiem.',
    25: 'Klucz do wydań powinien mieć jak najmniej osób. Programista chce zwykle tylko zbudować i sprawdzić lokalnie. Wspólny klucz oznaczałby, że po odejściu jednej osoby trzeba go wymienić wszędzie.',
    26: 'Zawiera np. wymaganą wersję Javy i różne odmiany biblioteki. Maven go pomija i czyta POM. Nie myl go z module-info.java: tamten opisuje moduł Javy, a ten leży tylko w repozytorium.',
    27: 'Zmieniaj zależności w dependencies, a nie w gotowym XML. Wtedy oba pliki będą zgodne. withXml dotyczy samego POM, więc Maven zobaczy jedno, a Gradle drugie. Taki błąd bardzo trudno znaleźć.',
    28: 'Dla każdej pary powstaje osobny task. Możesz uruchomić tylko jeden. Słowo „To” pokazuje kierunek: to wysyłanie, a nie pobieranie. Nazwy pochodzą z publications i repositories.',
    29: 'Plik będzie w build/publications/lib/pom-default.xml. Sprawdź numery, zakresy i czy nie ma tam firmowych adresów. gradle dependencies pokaże drzewo projektu, ale nie to, co zobaczy użytkownik.',
    30: 'Zobaczysz listę tasków, ale nic się nie zbuduje. Pełną próbę zrób przez publishToMavenLocal. Opcja --offline nie jest próbą: Gradle zacząłby pracę i zgłosił błąd przy wysyłaniu.',
    31: 'Hasło i pliki szłyby otwartym tekstem i ktoś po drodze mógłby je odczytać. isAllowInsecureProtocol zostaw do prób na localhost. Sama zmiana portu nie włącza szyfrowania.',
    32: 'Moduły włączą go jedną linią. Nazwę publikacji i adres zmienisz w jednym miejscu. gradle.properties przechowa sam adres, ale nie blok ustawień, a wpis w jednym module nie działa w pozostałych.',
    33: 'Każdy opublikowany moduł trzeba potem utrzymywać i numerować. Jeśli jednak publikowany moduł zależy od core, core też musi być w repozytorium, bo użytkownik będzie go potrzebował.',
    34: 'POM modułu api odsyła do core. Uruchom publish dla całego projektu. U ciebie działa, bo Gradle bierze core prosto z katalogu obok. Dlatego próbuj zawsze w osobnym projekcie.',
    35: 'Użytkownik podaje jedną wersję BOM, a resztę wpisuje bez numerów. Dzięki temu nie połączy api 2.0 z core 1.8. Kodu w nim nie ma, to sam plik z listą.',
    36: 'Wersje wpisujesz w constraints, a publikujesz components["javaPlatform"]. java-library nie pasuje, bo tworzy JAR z klasami. Sam maven-publish tylko wysyła to, co przygotuje inny plugin.',
    37: 'Gradle bierze bibliotekę z pierwszego repozytorium, które ją ma, a tam został plik po dawnej próbie. mavenLocal() dodawaj tylko na czas prób i najlepiej na końcu listy.',
    38: 'Budowanie powinno zależeć tylko od Git i wspólnych repozytoriów. Z tym wpisem u ciebie działa, a na CI brakuje pliku albo jest inny. Sam Maven nie jest potrzebny: to tylko katalog na dysku.',
    39: 'Domyślnie używana jest nazwa projektu z settings.gradle.kts. archivesName zmienia tylko nazwę pliku w build/libs, a group to pierwsza część adresu. Po wydaniu nazwy już nie zmieniaj, bo użytkownicy jej szukają.',
    40: 'Bez group wyjdzie nazwa projektu nadrzędnego albo projektu. Lepiej ustawić ją jawnie. Pakiet w kodzie może być inny, choć dobrze, gdy są podobne: łatwiej wtedy znaleźć bibliotekę po nazwie klasy.',
    41: 'Gradle używa tego słowa, gdy projekt nie ma numeru, i wysyła bibliotekę bez ostrzeżenia. Dodaj version i usuń błędny wpis z repozytorium. Można też dopisać warunek, który zatrzyma takie wydanie.',
    42: 'Pierwsza liczba ostrzega: trzeba zmienić swój kod. 1.4.3 obiecywałoby samą poprawkę, więc ktoś podniósłby numer bez sprawdzania i jego program przestałby się kompilować.',
    43: 'Środkowa liczba oznacza nowe możliwości bez psucia starych. 1.4.3 byłoby dla samej poprawki błędu. Po zwiększeniu środkowej liczby ostatnia wraca do zera.',
    44: 'Łatwo wtedy znaleźć dokładny kod danej wersji. Data i numer uruchomienia CI rosną same, ale nie mówią, czy zmiana jest zgodna ze starą. Przekaż go np. przez -Pver.',
    45: 'Zbudowano ją dla Javy 25, bo tyle znaczy 69. Ustal najstarszą wersję, którą chcesz obsługiwać. Możesz nadal używać nowego JDK: release każe mu tworzyć klasy dla starszej Javy.',
    46: 'Dzięki temu błąd jest jasny jeszcze przed uruchomieniem programu. Maven tej informacji nie widzi, więc tam ten sam problem wyjdzie później, jako „class file has wrong version”.',
    47: 'Publikuj zwykły JAR. O pobranie zależności zadba POM. Klasy ukryte w dużym pliku są dla Gradle niewidoczne, więc w programie użytkownika mogą się znaleźć w dwóch różnych wersjach.',
    48: 'Użytkownik biblioteki nie potrzebuje zależności samego programu, np. obsługi terminala. Dwa moduły, core i app, rozwiązują to na stałe. Publikujesz wtedy tylko core.',
    49: 'Programista może czytać. Wydanie ma jedną, zapisaną drogę. Dobre zwyczaje i -m pomagają, ale ktoś kiedyś się pomyli, a brak uprawnień zatrzyma taki błąd zawsze.',
    50: 'Użytkownik zdecyduje, czy może bezpiecznie podnieść numer. Lista commitów opisuje twoją pracę, a nie skutki dla niego. Najważniejsze są zmiany, przez które jego kod przestanie działać.',
    51: 'Przydaje się przy BOM i zakresach. Użytkownik dostaje te same numery, które sprawdziły testy. Bez tego w POM może być niższy numer, o który prosiłeś, a nie ten, który Gradle naprawdę wybrał.',
    52: 'Gradle zapisuje platform(…) jako import w dependencyManagement, więc numer jest, tylko w innym miejscu. Bez BOM taki POM byłby zły i Maven zgłosi brak wersji. Najnowszej sam nie wybierze.',
    53: 'Gradle 9 domyślnie tworzy powtarzalne archiwa. W starszych trzeba to włączyć. Gdy wynik jest stały, każdy może zbudować kod z tagu i porównać sumę z plikiem w repozytorium.',
    54: 'Lepiej wpisz numer wersji i commit. Są stałe dla danego kodu. Zmienny plik psuje też pomijanie: każdy task, który korzysta z tego JAR, zobaczy zmianę i uruchomi się od nowa.',
    55: 'Powstaje też mały plik POM, dzięki któremu działa zapis id("…") version "…". Kopie buildSrc szybko się rozjadą. Publiczny portal nie jest potrzebny: wystarczy firmowe repozytorium.',
    56: 'Pluginy mają osobną listę repozytoriów w settings.gradle.kts. Adres w zwykłym repositories dotyczy tylko bibliotek, więc wygląda, że wszystko ustawiono. Ten błąd zdarza się przy pierwszym firmowym pluginie.',
    57: 'Token działa tylko w czasie zadania i znika po nim, więc nawet po wycieku jest mało przydatny. Prawo zapisu trzeba włączyć w permissions. Bez niego serwer odpowie 403.',
    58: 'Stare wersje robocze serwer może też usuwać automatycznie, a wydania muszą zostać na zawsze. Format plików jest ten sam. Program na produkcję może wtedy korzystać tylko z adresu wydań.',
    59: 'W Mavenie są do tego dwie sekcje. W Gradle to zwykły if. Bez warunku wersja robocza trafi do repozytorium wydań, a serwer zwykle ją odrzuci. Pamiętaj, by version stało wyżej w pliku.',
    60: 'Skrypt czytany jest od góry. Wersja jeszcze nie istnieje, więc trafi do wydań. Błędu nie ma, bo zamiast numeru Gradle zwraca słowo unspecified, a ono nie kończy się na -SNAPSHOT.',
    61: 'Podaj task, a nie ścieżkę. Gradle sam zbuduje plik przed wysłaniem. Przy samej ścieżce wysłałby stary plik albo zgłosił, że go nie ma. dependencies opisuje to, czego biblioteka potrzebuje, a nie jej dodatki.',
    62: 'Główny JAR go nie ma. Tak samo działa javadoc. Dzięki klasyfikatorowi kilka plików ma ten sam adres i numer, a IDE wie, gdzie szukać źródeł. Wersją jest tu 1.0.',
    63: 'Zwykle to @param z nazwą, której nie ma, albo niezamknięty znacznik HTML. Komunikat podaje plik i linię. Pominięcie taska sprawi, że Maven Central odrzuci wydanie, bo wymaga dokumentacji.',
    64: 'Podaj linię do dependencies i kilka linii kodu. Podpis i .module są ważne dla narzędzi, ale nie powiedzą człowiekowi, od której klasy zacząć. Przykład warto też mieć jako test.',
    65: 'Porównaj adres z tym na stronie Nexusa. Często brakuje /repository/nazwa. Złe hasło dałoby 401, a istniejąca wersja zwykle 400. Numer błędu od razu zawęża poszukiwania.',
    66: 'Najpierw sprawdź, czemu JAR jest taki duży. Może zawiera biblioteki. Zwykła biblioteka ma od kilkudziesięciu kilobajtów do kilku megabajtów, więc limit rzadko przeszkadza bez powodu.',
    67: 'Wydanie powinno iść jednym zadaniem, uruchomionym z tagu. Nawet ten sam kod może dać pliki z innych budowań, więc suma nie będzie pasować do JAR. Na CI pomoże też blokada równoległych uruchomień.',
    68: 'Nexus i Central mają staging: pliki widać dopiero po zatwierdzeniu całości. Bez niego ktoś pobierze api 2.0, a core 2.0 jeszcze nie ma. Ponowne wysłanie trzech gotowych serwer może odrzucić.',
    69: 'Każdy może rozpakować JAR. Zajrzyj do niego przez jar tf przed pierwszym wydaniem. Takie pliki trafiają tam zwykle z src/main/resources. Po publicznym wydaniu usunąć ich już się nie da.',
    70: 'Przed użyciem sprawdź zasady w firmie. Dlatego licencja w POM jest tak przydatna: narzędzia odczytają ją automatycznie. GPL nie zabrania pracy na serwerze ani nie wymaga opłat, ale każe udostępnić kod przy rozdawaniu programu.',
    71: 'Suma wykrywa zmianę, a podpis mówi dodatkowo, kto wydał plik. Rozmiar i data mogą się zgadzać mimo innej treści. Gradle zrobi to sam, gdy projekt ma verification-metadata.xml.',
    72: 'Z niego narzędzie wie, która wersja jest najnowsza. Dla SNAPSHOT podaje też datę ostatniego pliku. Zależności są w POM, a sumy w osobnych plikach obok JAR.',
    73: 'Hasło nie jest potrzebne, bo nic nie wychodzi z komputera. To dobra próba przed wydaniem. Gdy signing jest wymagany, potrzebny będzie jednak klucz, dlatego lokalnie zwykle wyłącza się ten wymóg.',
    74: 'Ten plik jest poza projektem, więc nie trafi do Git. Działa dla wszystkich projektów na tym komputerze. Plik o tej samej nazwie w projekcie jest wspólny dla zespołu i właśnie dlatego się nie nadaje.',
    75: 'I nie da się jej usunąć. Nie wysyłaj tam kodu firmy bez zgody. Konto jest potrzebne tylko do wydawania, pobieranie działa bez logowania. Do kodu wewnętrznego służy firmowy Nexus.',
    76: 'Ten składnik tworzy dopiero plugin. Dla BOM jest javaPlatform. Sam maven-publish umie wysyłać, ale nie wie, co jest w projekcie. Brak klas nie dałby błędu, tylko pusty JAR.',
    77: 'Gradle zna wejścia tasków, więc stary plik nie zostanie użyty przypadkiem. Ważniejsze, by wydanie robiło CI z czystej kopii tagu. clean usuwa tylko katalog build, a repozytorium zostaje.',
    78: 'Tamten plugin usunięto w Gradle 7. Przenieś adres i opis POM do bloku publishing. Sama zmiana nazwy tasku nie wystarczy, bo inaczej opisuje się tam wszystko. Potem porównaj stary i nowy POM.',
    79: 'publishAllPublicationsToFirmaRepository wysyła wszystkie publikacje w jedno miejsce. Usuwanie wpisu na chwilę łatwo trafi do commita. Nazwy tasków zobaczysz przez gradle tasks --group publishing.',
    80: 'Podaj konkretny numer. Użytkownik i tak może go podnieść. Zakres sprawi, że jego program zmieni się po cudzym wydaniu, a winnej biblioteki będzie szukał długo, bo sam niczego nie zmieniał.',
    81: 'Ostrzeżenie daje użytkownikom czas. Napisz też, czego użyć zamiast niej. Usunięcie w małej poprawce zepsuje programy osób, które podniosły tylko ostatnią liczbę i niczego się nie spodziewały.',
    82: 'Porównują publiczne metody dwóch wersji i wskazują usunięte. Twoje testy tego nie wykryją: zmieniłeś je razem z kodem, więc są zielone. Narzędzie można podłączyć do check.',
    83: 'Wykryje brak zależności w POM, czego testy w module nie zauważą, bo widzą wszystkie biblioteki projektu. Wystarczy jedna klasa, która wywołuje główną metodę. Najlepiej, gdy robi to CI.',
    84: 'Format jest wspólny, więc przyczyną jest zwykle adres, nazwa lub hasło. Pliku .module Maven nie czyta. Otwórz adres z komunikatu w przeglądarce: od razu zobaczysz, czy plik tam jest.',
    85: 'Plugin signing nie wie, czym podpisać. Lokalnie zwykle podpis nie jest potrzebny. Login do repozytorium to inna sprawa: pozwala wysłać plik, ale go nie podpisuje.',
    86: 'Klucza prywatnego nie wysyłasz nikomu. Kto go ma, może podpisywać pliki w twoim imieniu. Publiczny służy tylko do sprawdzania, więc może go mieć każdy. Kopię prywatnego trzymaj w bezpiecznym miejscu.',
    87: 'Tag twórz przed wydaniem i nie przesuwaj go później. Data pliku mówi, kiedy go zbudowano, ale nie z czego. Najnowszy commit zawiera już zmiany, których w 1.3.0 nie ma.',
    88: 'Dodaj, że pierwszego używa się do prób. Drugi korzysta z listy repositories i potrzebuje haseł. Maven nie jest potrzebny do żadnego: pierwszy tylko zapisuje w tym samym katalogu co on.',
    89: 'Wydanie jest stałe. SNAPSHOT dostaje datę przy każdym wysłaniu, a narzędzia co jakiś czas pytają o nowszy. Dodaj, że program na produkcję nie powinien od niego zależeć.',
    90: 'Wspomnij też o opisie zmian i próbie w osobnym projekcie. Laptop może mieć niezapisane zmiany lub inną Javę, więc nikt nie odtworzy takiego wydania. Testy po publikacji są już za późno.',
    91: 'Po publikacji nie ma już powrotu, więc testy muszą być wcześniej. Próba pobrania na końcu potwierdza, że użytkownik dostanie całość. Gdy coś nie działa, wydajesz następny numer.',
    92: 'Program końcowy sam wybiera, czym zapisuje logi. Gdyby biblioteka przyniosła Logback, a program miał Log4j, byłyby dwa systemy i ostrzeżenia. slf4j-api to tylko wspólne metody, bez zapisu.',
    93: 'Zdradza budowę waszej sieci, a u użytkownika powoduje błędy, bo tego serwera nie widzi. Obejrzyj POM przed pierwszym wydaniem na zewnątrz. Czyta go każdy, nie tylko Gradle.',
    94: 'Publikowanie dodaje pracy: numery, zgodność i opis zmian. W jednym repozytorium poprawiasz oba miejsca w tym samym commicie, a błąd zobaczysz od razu. Wydawaj, gdy pojawi się drugi odbiorca.',
    95: 'Gradle podstawi kod biblioteki zamiast pliku z repozytorium i zbuduje go po każdej zmianie. Numeru nie trzeba zmieniać. Przed commitem usuń ten wpis, bo inni nie mają tego katalogu.',
    96: 'Dzięki temu dalsza praca nie udaje wydanej wersji. Gdy numer zostanie 1.2.0, ktoś zbuduje plik z nowym kodem i starą nazwą. Przy numerze z tagu Git ten krok robi za ciebie ustawienie domyślne.',
    97: 'Uruchom publish z --info. Częsty winny to data wpisywana do plików: przy każdym budowaniu jest inna, więc wszystko rusza od nowa. Złe hasło dałoby błąd, a nie długie budowanie.',
    98: 'Zapisz ją jako taski, żeby nie zależała od pamięci. Serwer sprawdzi podpis i komplet plików, ale nie to, czy kod działa. Tego, co już wydano, nie poprawisz, więc kontrola musi być przed wysłaniem.',
    99: 'Gradle ma wbudowaną obsługę wersji roboczych, tak jak Maven. Testy trzeba podłączyć samemu, wydania się nie podmienia, a maven-publish używa tylko formatu Mavena.',
    100: 'Testy, właściwy numer i dobry POM oszczędzą kłopotów wszystkim użytkownikom. Podpis mówi, kto wydał plik, ale nie czy działa. Błąd naprawisz tylko nowym numerem, a stary zostanie w sieci.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: trzy paczki z wadą', t: 'Biblioteka `report` zwraca w publicznej metodzie typ z Gsona. Publikujemy ją do katalogu na dysku i za każdym razem oglądamy wynik.\n\n1. **Bez `from(components["java"])`.** Budowanie zielone, a w repozytorium jest sam plik POM. Nie ma czego pobrać.\n2. **Bez `version`.** Katalog nazywa się `unspecified`.\n3. **Gson w `implementation`.** W POM ma zakres `runtime`. Projekt, który woła naszą metodę, się nie skompiluje: nie widzi typu `JsonObject`.\n4. **Gson w `api`.** Zakres to `compile` i ten sam projekt działa.\n\nTestami w samej bibliotece żadnej z tych wad nie znajdziesz, bo ona ma Gsona u siebie. Widzi je dopiero osobny projekt. Dlatego przed wydaniem zawsze uruchamiaj małego „klienta”.', k: String.raw`=== lib/settings.gradle.kts ===
rootProject.name = "report"
=== lib/build.gradle.kts ===
plugins {
    ${'`'}java-library${'`'}
    ${'`'}maven-publish${'`'}
}
group = "demo"
repositories { mavenCentral() }
dependencies { implementation("com.google.code.gson:gson:2.11.0") }
publishing {
    publications { create<MavenPublication>("lib") { /* co */ } }
    repositories { maven { name = "dysk"; url = uri("../repo") } }
}
=== lib/src/main/java/report/Report.java ===
package report;
import com.google.gson.JsonObject;
public class Report {
    public static JsonObject day(int sum) { JsonObject json = new JsonObject(); json.addProperty("sum", sum); return json; }
}
=== klient/settings.gradle.kts ===
rootProject.name = "klient"
=== klient/build.gradle.kts ===
plugins { application }
repositories { maven { url = uri("../repo") }; mavenCentral() }
dependencies { implementation("demo:report:" + providers.gradleProperty("ver").get()) }
application { mainClass = "Client" }
=== klient/src/main/java/Client.java ===
public class Client { public static void main(String[] args) { System.out.println(report.Report.day(50)); } }
=== polecenia ===
gradle -q -p lib publish
ls repo/demo/report/unspecified | grep -v -E 'md5|sha'
# report-unspecified.pom
sed -i 's|/\* co \*/|from(components["java"])|; s|^group = "demo"|&\nversion = "1.0"|' lib/build.gradle.kts
gradle -q -p lib publish
ls repo/demo/report/1.0 | grep -v -E 'md5|sha'
# report-1.0.jar
# report-1.0.module
# report-1.0.pom
grep scope repo/demo/report/1.0/report-1.0.pom
# <scope>runtime</scope>
gradle -q -p klient run -Pver=1.0                  # błąd
sed -i 's|implementation("com|api("com|; s|"1.0"|"1.1"|' lib/build.gradle.kts
gradle -q -p lib publish
grep scope repo/demo/report/1.1/report-1.1.pom
# <scope>compile</scope>
gradle -q -p klient run -Pver=1.1
# {"sum":50}`,
    grafika: { plik: 'zakres-w-pom', svg: ['tabele', { title: 'Co z zależności trafi do klienta?', alt: 'Tabela pięciu konfiguracji Gradle. api ma w POM zakres compile, klient może używać typów. implementation ma zakres runtime, klient ich nie widzi przy kompilacji. runtimeOnly też ma runtime. compileOnly i testImplementation nie trafiają do POM wcale.', note: 'Typ jest w publicznej metodzie? Użyj api. W innych przypadkach implementation.', tables: [{ name: 'Zależność w bibliotece', cols: ['w Gradle', 'w POM', 'klient kompiluje', 'klient uruchamia'], rows: [['api', 'compile', 'widzi', 'ma'], ['implementation', 'runtime', 'nie widzi', 'ma'], ['runtimeOnly', 'runtime', 'nie widzi', 'ma'], ['compileOnly', 'nie ma wpisu', 'nie widzi', 'nie ma'], ['testImplementation', 'nie ma wpisu', 'nie widzi', 'nie ma']], cell: { '0,2': 'ok', '0,3': 'ok', '1,2': 'host', '1,3': 'ok', '2,2': 'host', '2,3': 'ok', '3,2': 'no', '3,3': 'no', '4,2': 'no', '4,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wydanie z kontrolą', t: 'Biblioteka `money` z testem, źródłami i trzema zabezpieczeniami. Wersję podaje ten, kto wydaje.\n\n1. **Domyślnie SNAPSHOT.** Bez `-Pver` powstaje wersja robocza i idzie do osobnego katalogu.\n2. **Testy przed wysłaniem.** `publish` sam ich nie uruchamia, więc podłączamy `check`.\n3. **Nie nadpisuj wydania.** Przed wysłaniem sprawdzamy, czy taki numer już jest. Firmowy serwer zwykle też odmówi, ale ten komunikat jest czytelniejszy.\n4. **Źródła.** `withSourcesJar()` dodaje plik, dzięki któremu IDE pokaże prawdziwy kod.\n5. **Usterka.** Zepsuty kod nie trafia do repozytorium, nawet z nowym numerem.\n\nWarunek w `isSnapshot` stoi pod linią z `version`. Wyżej widziałby jeszcze wartość `unspecified`.', k: String.raw`=== settings.gradle.kts ===
rootProject.name = "money"
=== build.gradle.kts ===
plugins {
    ${'`'}java-library${'`'}
    ${'`'}maven-publish${'`'}
}

group = "demo"
version = providers.gradleProperty("ver").getOrElse("1.1.0-SNAPSHOT")
val isSnapshot = version.toString().endsWith("-SNAPSHOT")
val target = file(if (isSnapshot) "repo/snapshots" else "repo/releases")

repositories { mavenCentral() }
dependencies {
    testImplementation("org.junit.jupiter:junit-jupiter:5.12.2")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}
java { withSourcesJar() }
tasks.test { useJUnitPlatform() }

publishing {
    publications {
        create<MavenPublication>("lib") {
            from(components["java"])
            pom { name = "Money"; description = "Kwoty w groszach" }
        }
    }
    repositories { maven { name = "firma"; url = uri(target) } }
}

val checkVersion = tasks.register("checkVersion") {
    val folder = target.resolve("demo/money/$version")
    val release = !isSnapshot
    doLast { if (release && folder.exists()) throw GradleException("Wersja ${'$'}{folder.name} juz wydana") }
}
tasks.withType<PublishToMavenRepository>().configureEach { dependsOn(tasks.check, checkVersion) }
=== src/main/java/money/Money.java ===
package money;
public class Money { public static String show(int grosze) { return grosze / 100 + "," + "%02d".formatted(grosze % 100) + " zl"; } }
=== src/test/java/money/MoneyTest.java ===
package money;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
class MoneyTest { @Test void keepsZero() { assertEquals("19,05 zl", Money.show(1905)); } }
=== polecenia ===
gradle -q publish
ls repo
# snapshots
gradle publish -Pver=1.0.0
# > Task :test UP-TO-DATE
# > Task :publishLibPublicationToFirmaRepository
# BUILD SUCCESSFUL …
ls repo/releases/demo/money/1.0.0 | grep 'jar$'
# money-1.0.0-sources.jar
# money-1.0.0.jar
gradle publish -Pver=1.0.0                         # błąd
# > Wersja 1.0.0 juz wydana
# BUILD FAILED …
sed -i 's/%02d/%d/' src/main/java/money/Money.java
gradle publish -Pver=1.0.1                         # błąd
# MoneyTest > keepsZero() FAILED
# BUILD FAILED …
ls repo/releases/demo/money | grep '^1'
# 1.0.0` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W repozytorium jest tylko plik `.pom`.** Brakuje `from(components["java"])`.\n- **Katalog nazywa się `unspecified`.** Nie ustawiono `version`.\n- **Klient nie kompiluje się: „class file for … not found”.** Typ z publicznej metody jest w `implementation`. Zmień na `api`.\n- **401 przy wysyłaniu.** Nazwa repozytorium nie pasuje do nazw właściwości z hasłem.\n- **„Cannot publish … no repository”.** Uruchamiasz `publish`, a blok `repositories` jest poza `publishing`.\n- **Wydano bibliotekę z błędem, choć jest na niego test.** `publish` nie uruchamia testów. Podłącz `check`.\n- **Projekt działa tylko u ciebie.** Bierze bibliotekę z `mavenLocal()`.\n- **Poprawka nie dociera do kolegi.** Wydano ją pod starym numerem. Podnieś wersję.' },
];
