// 11/25 Gradle: usterki i szybkość: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Budowanie nie działa albo trwa za długo. W obu przypadkach zgadywanie kosztuje najwięcej czasu. Nauczysz się czytać błędy Gradle, mierzyć, co zajmuje czas, i włączać przyspieszenia, które są bezpieczne.\n\nPo tej lekcji będziesz umieć:\n\n- znaleźć w długim logu jedno ważne zdanie,\n- wyjaśnić, po co Gradle zostaje w pamięci,\n- wskazać task, który zjada najwięcej czasu,\n- dobrać środek do problemu, zaczynając od najłagodniejszego.' },
    2: { t: 'Demon to proces Gradle, który po budowaniu **zostaje w pamięci**. Następne polecenie nie musi od nowa uruchamiać Javy i wczytywać klas. Java zdążyła też przyspieszyć najczęściej używany kod.\n\nJeden demon obsługuje wiele projektów, jeśli pasują do niego wersja Gradle, Java i ustawienia pamięci. Gdy coś się nie zgadza, Gradle uruchamia **drugiego**. Dlatego po zmianie Javy nie musisz niczego zatrzymywać: stary demon po prostu nie zostanie użyty. Bez pracy kończy się sam po 3 godzinach.' },
    3: { t: 'Pierwsza pizza czeka, aż piec się nagrzeje. Kolejne wchodzą od razu. Demon to taki rozgrzany piec. Jeśli pieczesz raz w tygodniu, nie ma po co trzymać go włączonego.\n\nTak jest na CI: maszyna często powstaje dla jednego zadania i zaraz znika, więc piec nie zdąży się przydać.' },
    5: { t: '`--stop` pomaga, gdy demon trzyma plik lub zajmuje dużo pamięci. Kończy wszystkie demony tej samej wersji Gradle, także te zajęte innym budowaniem, więc najpierw zajrzyj do `--status`:' },
    6: { t: 'Wpisz je do `gradle.properties` w projekcie, po jednym, i za każdym razem sprawdź czas. Plik jest w Git, więc przyspieszenie dostaje cały zespół:' },
    7: { t: '1. Uruchom drugi raz bez zmian. Prawie wszystko powinno mieć `UP-TO-DATE`.\n2. Zmierz `gradle help`. To czas samego przygotowania, bez pracy.\n3. Uruchom `gradle build --profile` i otwórz raport.\n4. Znajdź **najdłuższy** task.\n5. Przez `--info` sprawdź, czemu działał.\n6. Popraw jedną rzecz i zmierz ponownie.\n\nKrok 1 i 2 oddzielają dwa różne problemy: taski, które działają niepotrzebnie, i pliki build, które za długo się wczytują.' },
    8: { t: 'To dwa przeciwne narzędzia. `--offline` nie łączy się z siecią i używa tylko pobranych plików. `--refresh-dependencies` pyta serwer o wszystko od nowa. Używaj go po zmianie wersji roboczej, a **nie na stałe**, bo spowalnia każde budowanie.\n\nGdy podejrzewasz uszkodzone pliki, idź od najłagodniejszego środka:\n\n1. `--refresh-dependencies`,\n2. `gradle --stop`,\n3. dopiero na końcu usunięcie `~/.gradle/caches`. Wszystko pobierze się wtedy od nowa.' },
    9: { t: '- CI trwa 15 minut i nikt nie wie dlaczego.\n- Po aktualizacji Gradle pojawiają się ostrzeżenia „Deprecated”.\n- U ciebie działa, a u kolegi nie, bo ma inną Javę. Pomaga wpis `toolchain`, który ustala jej wersję w projekcie.\n- Zespół używa wspólnego build cache, by nie kompilować dwa razy tego samego.' },
    10: { t: '- Różne `org.gradle.jvmargs` w projektach dają **osobnego demona** dla każdego z nich.\n- Praca wpisana wprost w pliku build albo w `tasks.create` wykonuje się przy każdym poleceniu, nawet `gradle help`. W `tasks.register` czeka, aż Gradle zacznie przygotowywać ten task.\n- Godzina w pliku wynikowym sprawia, że task nigdy nie jest `UP-TO-DATE`.\n- `clean` przed każdym budowaniem kasuje cały zysk.\n- `org.gradle.jvmargs` nie daje pamięci testom. One mają własny proces i `maxHeapSize`.' },
    11: { t: 'Ten kod stoi obok `doLast`, więc należy do konfiguracji. Czeka 3 sekundy, gdy tylko Gradle przygotowuje task, np. przy `gradle tasks` albo gdy zależy od niego inny task. Sam raport nikomu nie jest wtedy potrzebny:' },
    12: { t: 'Teraz czekasz tylko wtedy, gdy naprawdę uruchamiasz `report`. Konfiguracja jedynie zapisuje, co trzeba będzie zrobić:' },
    13: { t: '- Błąd bez jasnej przyczyny: `--stacktrace` i ostatnie `Caused by`.\n- Task działa, choć nie powinien: `--info`.\n- Wszystko trwa długo: `--profile`.\n- Dokładne porównanie dwóch budowań: `--scan`. Raport trafia na serwer Gradle, więc w firmie **zapytaj o zgodę**.\n- Zła wersja biblioteki: `dependencyInsight`.\n\nNie zaczynaj od `--debug`. Tysiące linii ukryją to, czego szukasz.' },
    15: { t: '- Najpierw przeczytaj „What went wrong”, potem szukaj głębiej.\n- Najpierw zmierz, potem przyspieszaj.\n- Zmieniaj jedną rzecz naraz, bo tylko wtedy wiesz, co pomogło.\n- Kasowanie plików to ostatni krok. Objaw znika, a przyczyna zwykle zostaje.' },
  },
  o: {
    1: { D: 'Pierwszą linię z numerem wersji' },
    2: { A: 'Dodać plugin z takim taskiem', B: 'Uruchomić z --refresh-dependencies', C: 'Dodać --rerun' },
    3: { C: 'Czy testy używają Gson', D: 'Czy działa demon' },
    4: { A: 'W pliku App.java', B: 'W brakującej bibliotece' },
    5: { A: 'Programem, który pilnuje portów', D: 'Zadaniem, które Gradle uruchamia co godzinę' },
    6: { B: 'Tak, chyba że projekty mają te same biblioteki' },
    7: { B: 'Stary dalej buduje na Javie 17', C: 'Gradle zgłosi błąd i trzeba użyć --stop', D: 'Demon sam przełączy się na nową Javę' },
    8: { A: 'Usunę ~/.gradle/caches', B: 'Zwiększę -Xmx w każdym projekcie', D: 'Dodam do każdego polecenia clean' },
    9: { D: 'Po wylogowaniu użytkownika' },
    10: { B: 'Tak, inaczej nie zadziała cache', C: 'Nie, Gradle zabrania go na CI' },
    11: { B: 'Zużycie pamięci przez program', C: 'Błędy kompilacji', D: 'Pokrycie testami' },
    12: { A: 'Demon ma za dużo pamięci', B: 'Testy są wolne', D: 'Kompilacja nie jest przyrostowa' },
    13: { D: 'Tylko przy pierwszym uruchomieniu' },
    15: { B: 'Zbyt małej pamięci demona', C: 'Bibliotek w wersji SNAPSHOT', D: 'Modułów bez testów' },
    16: { D: 'Task zostanie pominięty' },
    17: { A: 'Task pominięto przez onlyIf' },
    19: { B: 'Pobrane biblioteki', C: 'Skompilowane klasy' },
    20: { A: 'Dodać outputs do taska', B: 'Wyłączyć build cache' },
    22: { A: 'Moduły mają różne wersje bibliotek', B: 'Demon ma za mało procesów' },
    23: { B: 'Dodać mustRunAfter i zostawić ścieżkę', C: 'Wyłączyć parallel', D: 'Uruchomić z --continue' },
    24: { B: 'Task uruchomił sam siebie drugi raz' },
    25: { A: 'Przy każdym budowaniu na CI', C: 'Gdy budowanie jest wolne', D: 'Gdy test nie przeszedł' },
    26: { A: 'Zdjęcie ekranu z końcem logu', B: 'Sam numer linii z błędem', C: 'Pełny log z --debug' },
    28: { A: 'Dobrze, biblioteki są zawsze najnowsze', B: 'Trzeba dodać też --offline' },
    29: { A: 'Wynik jest pewniejszy, a czas ten sam', C: 'Biblioteki pobierają się od nowa', D: 'Demon kończy pracę po każdym budowaniu' },
    30: { A: 'Za mało pamięci dla Gradle', B: 'Stara wersja wrappera', C: 'Brak wpisu parallel' },
    31: { C: 'org.gradle.workers.max', D: 'forkEvery' },
    32: { A: 'Demon czekał ponad 3 godziny', B: 'Wrapper ma złą sumę kontrolną', D: 'Ktoś wywołał System.exit w teście' },
    33: { A: 'JAR jest podpisany', C: 'clean usuwa tylko pliki .class', D: 'Brakuje taska jar' },
    34: { A: 'Serwer z bibliotekami nie odpowiada', C: 'Lockfile jest nieaktualny' },
    35: { C: 'settings.gradle.kts', D: 'gradle-wrapper.properties' },
    36: { B: 'Nikt, cache wypełnia się sam' },
    37: { A: 'Laptopy mają różną liczbę rdzeni', C: 'Laptopy mają różne nazwy użytkownika Git', D: 'Demony mają różny czas działania' },
    38: { A: 'Szuka luk w bibliotekach' },
    39: { C: 'Czas pobierania bibliotek', D: 'Czas konfiguracji' },
    40: { A: 'Brakowało clean między nimi', B: 'Trzeba było włączyć je w innej kolejności' },
    41: { C: 'Jeden pomiar po clean' },
    42: { C: 'Nie, dotyczy tylko projektów w Groovy' },
    43: { B: 'Zmienić wrapper i wyłączyć ostrzeżenia', C: 'Skasować ~/.gradle i zbudować', D: 'Podnieść razem z Javą i pluginami w jednym kroku' },
    44: { B: 'Zmienić version w build.gradle.kts' },
    45: { A: 'Usuwam wpis distributionSha256Sum', C: 'Wpisuję sumę pobranego pliku', D: 'Uruchamiam z --offline' },
    46: { A: 'Wersje JUnit w obu miejscach', B: 'Ustawienia formatowania kodu', C: 'Zawartość pliku .gitignore' },
    47: { B: 'Biblioteka jest za stara', C: 'Projekt ma zły wpis release', D: 'Plik .class jest uszkodzony' },
    49: { A: 'gradle build --parallel', C: 'gradle build --continue', D: 'gradle build --offline' },
    50: { A: 'Wznawia budowanie od błędu' },
    52: { A: 'Wersję Git', B: 'Liczbę gałęzi', D: 'Czy CI ma zainstalowane IDE' },
    53: { A: 'Nic, Gradle pobierze go tylko raz', C: 'Plik nie będzie dostępny w doLast', D: 'Demon zapamięta stary plik' },
    54: { A: 'Usunę katalog build', B: 'Dodam mergeServiceFiles w tasks.jar', C: 'Ustawię INCLUDE bez sprawdzania' },
    56: { A: 'Dodać --continue', B: 'Uruchamiać z --offline' },
    59: { B: 'Wyłącza cache na stałe', C: 'Pokazuje tylko błędy kompilacji', D: 'Zatrzymuje wszystkie demony' },
    60: { A: 'Znikną pliki z katalogu build', B: 'Znikną hasła z gradle.properties', D: 'Trzeba od nowa dodać wrapper' },
    61: { D: 'Ostrzeżenie o konflikcie' },
    62: { A: 'Wpis release', B: 'Klasa testowa w tym samym pakiecie', C: 'Włączony build cache' },
    63: { D: 'Nie, dopóki core ma ten sam numer' },
    64: { A: 'Tylko po zmianie Gradle', B: 'Raz, przy zakładaniu projektu' },
    65: { A: 'Dodać -x test także na CI', C: 'Ustawić ignoreFailures', D: 'Usunąć testy integracyjne' },
    67: { B: 'Biblioteki nie ma w repozytorium', C: 'Hasło jest błędne', D: 'Konflikt wersji' },
    69: { A: 'Suma kontrolna JAR się nie zgadza' },
    70: { A: 'Kolejność tasków w logu', B: 'Liczbę rdzeni', C: 'Nazwy katalogów z projektem' },
    71: { B: 'Bez nich task nie znajdzie się na liście', C: 'Bez nich dependsOn nie działa', D: 'Bez nich nie działa doLast' },
    72: { A: 'clean', B: 'Krótki println w doLast' },
    73: { A: 'Żaden, cache sprawdza datę', C: 'Cache trzyma wyniki tylko jeden dzień', D: 'Test trzeba przenieść do innego modułu' },
    74: { A: 'Tyle, ile ma komputer', B: 'Zawsze 512 MB' },
    75: { D: 'Każdy proces dostanie po 1 GB' },
    76: { B: 'Pierwszy dotyczy testów, drugi kompilacji' },
    77: { A: 'Więcej tasków z UP-TO-DATE w logu', C: 'Krótszy plik build', D: 'Wyższe zużycie procesora' },
    78: { A: 'Wygasła pamięć podręczna pluginów', B: 'Zmieniła się wersja Gradle' },
    79: { B: 'buildSrc nie korzysta z demona', C: 'buildSrc pobiera biblioteki za każdym razem', D: 'buildSrc wyłącza parallel' },
    80: { A: 'Dodaję ponawianie na CI', B: 'Wyłączam cache na stałe' },
    82: { A: 'Usuwam katalog .gradle', B: 'Uruchamiam z --offline', C: 'Cofam git pull' },
    83: { C: 'gradle build --scan na ostatnim', D: 'git blame na App.java' },
    84: { A: 'gradle buildEnvironment', B: 'Raport z --profile' },
    85: { A: 'gradle clean build na tym laptopie', C: 'gradle build --rerun-tasks', D: 'Kopia katalogu projektu na drugi laptop' },
    86: { B: 'Samo polecenie, które pomogło' },
    87: { B: 'Tak, jeśli CI ma ponawianie', C: 'Tak, przy pracy lokalnej zawsze', D: 'Tak, bo błędy wykryją testy' },
    88: { A: 'Od razu włączam wszystkie przyspieszenia', B: 'Pomijam testy przez -x test' },
    91: { B: 'cache → demon → czytam', C: 'kilka poprawek naraz → próba', D: 'próba → próba → czytam' },
    92: { A: 'Gradle nie zapisuje wtedy cache' },
    93: { A: 'Uruchamiać przez sudo', C: 'Zmienić końce linii w pliku', D: 'Ustawić JAVA_HOME' },
    94: { C: 'Brak prawa uruchamiania pliku' },
    95: { B: 'Wpisuję --warning-mode none', C: 'Usuwam plugin z projektu', D: 'Cofam wersję Gradle na stałe' },
    96: { A: 'Czy demon ma dobrą Javę', B: 'Czy włączono parallel', D: 'Czy testy mają asercje' },
    97: { A: 'Pełna lista tasków', C: 'Lista bibliotek z wersjami', D: 'Hasło do repozytorium firmy' },
    98: { A: 'więcej pamięci, więcej procesów, więcej rdzeni', B: '--debug, --scan i --rerun-tasks' },
    100: { A: 'Gdy coś nie działa, zacznij od clean', B: 'Włącz wszystkie przyspieszenia od razu' },
  },
  w: {
    1: 'Jest tam nazwa taska i powód. Potem spójrz wyżej, na komunikat samego narzędzia, np. javac. Ostatnia linia mówi tylko, ile trwało budowanie, a „Try” podaje ogólne rady, zawsze podobne.',
    2: 'Gradle podaje też podobne nazwy. Pełna lista jest w gradle tasks --all. Nic nie zostało uruchomione, bo Gradle najpierw szuka wszystkich tasków z polecenia, więc niczego nie trzeba sprzątać.',
    3: 'Pod spodem są adresy, pod którymi Gradle szukał. Otwórz jeden w przeglądarce. Jeśli wersja istnieje, brakuje repozytorium. Czyszczenie i demon nie mają tu znaczenia, bo pliku nigdy nie pobrano.',
    4: 'Skrypt Kotlin jest kompilowany, więc literówka daje błąd z numerem linii. Kod Java nie był jeszcze ruszany. Komunikat zawiera pełną nazwę pliku, więc zacznij od niej, a nie od App.java.',
    5: 'Ma już wczytane klasy i rozgrzaną Javę, więc drugie budowanie rusza szybciej. Nazwa pochodzi z systemów Unix, gdzie tak nazywa się programy działające w tle. Bibliotek nie przechowuje: są na dysku.',
    6: 'Muszą się zgadzać wersja Gradle, Java i org.gradle.jvmargs. Inaczej powstanie drugi. Drugi demon pojawi się też, gdy pierwszy jest akurat zajęty innym budowaniem. Wspólne biblioteki nie mają znaczenia.',
    7: 'Gradle porównuje Javę i nie użyje złego demona. Stary skończy się sam po czasie. W starych poradnikach przeczytasz, że trzeba użyć --stop: dziś przydaje się to tylko, by odzyskać pamięć.',
    8: 'Wiele demonów powstaje zwykle przez różne wersje Gradle i różne ustawienia pamięci. Po ujednoliceniu jeden obsłuży kilka projektów. ~/.gradle/caches to pliki na dysku i pamięci RAM nie zajmują.',
    9: 'To wartość domyślna. Zmienisz ją przez org.gradle.daemon.idletimeout. Gdy brakuje pamięci w systemie, Gradle może skończyć bezczynne demony wcześniej, więc rzadko trzeba to robić ręcznie.',
    10: 'Jeśli jedno zadanie uruchamia Gradle kilka razy, demon jednak pomaga. Nie trzeba go wyłączać na siłę: bez niego i tak zwykle powstaje osobny proces. Cache działa niezależnie od demona.',
    11: 'Raport HTML jest w build/reports/profile. Zacznij od najdłuższego taska. Osobno widać czas konfiguracji. Raport zostaje na dysku, więc możesz go użyć bez pytania o zgodę, inaczej niż --scan.',
    12: 'help prawie nic nie robi, więc cały czas to wczytywanie plików build. Szukaj pobierania, czytania plików i poleceń poza doLast. Kompilacja i testy w ogóle się tu nie uruchamiają.',
    13: 'Blok konfiguruje task, a Gradle robi to, gdy układa plan. Praca należy do doLast. Dlatego napis pojawi się na początku, przed wynikami innych tasków, a nie w chwili działania tego jednego.',
    14: 'W dużym projekcie to setki tasków, których Gradle nie musi przygotowywać. create robi to od razu, przy każdym poleceniu. Efekt samego taska jest ten sam, różni się tylko czas przygotowania.',
    15: 'Uruchom z --info i przeczytaj, dlaczego każdy z nich działał. Zwykle winny jest jeden: zmienia plik, z którego korzystają następne. Więcej pamięci nie pomoże, bo praca jest po prostu zbędna.',
    16: 'Zmieniony plik jest nowym wejściem dla następnych tasków, więc rusza cały łańcuch. Wpisuj stałe wartości, np. wersję i commit. Błędu nie zobaczysz, tylko budowanie, które nigdy nie jest szybkie.',
    17: 'Wejścia były identyczne. Działa nawet po clean i na innym komputerze ze wspólnym cache. Pobranie biblioteki z sieci nie ma osobnego napisu, a task pominięty przez onlyIf ma SKIPPED.',
    18: 'Oba znaczą, że praca nie była potrzebna. Pierwszy jest szybszy, bo niczego nie kopiuje. Drugi zobaczysz np. po clean albo po powrocie na gałąź, którą już kiedyś budowano.',
    19: 'Przy następnym razie Gradle pomija czytanie skryptów. Wyniki tasków trzyma build cache, a biblioteki leżą w ~/.gradle/caches. To trzy różne rzeczy, choć wszystkie nazywa się pamięcią podręczną.',
    20: 'Zapisz ją w zmiennej w czasie konfiguracji, a w doLast użyj zmiennej. Zapisany plan nie zawiera obiektu project, więc w czasie pracy nie ma o co pytać. Raport wskaże plik i linię.',
    21: 'Łańcuch modułów i tak musi iść po kolei. Warto wtedy rozdzielić zależności. Zysk ogranicza też liczba rdzeni: na dwóch nie zadziała naraz osiem modułów.',
    22: 'Dotąd ratowała je przypadkowa kolejność. Podaj wejście przez wynik drugiego taska. Błąd był w projekcie od dawna, a parallel tylko go pokazał. Wyłączenie ukryje problem do następnej zmiany.',
    23: 'Gradle pozna wtedy kolejność i pliki. Sama ścieżka nic mu nie mówi. mustRunAfter ucisza komunikat, ale nie uruchomi make, więc możesz dostać stary plik albo żadnego.',
    24: 'Gradle rysuje cały krąg. Usuń zależność, która nie jest naprawdę potrzebna. Jeśli potrzebne są obie, wydziel wspólną część do trzeciego taska. Błąd pojawia się, zanim cokolwiek się wykona.',
    25: 'Szukaj ostatniego Caused by. Tam jest zwykle pierwotna przyczyna. Przy zwykłym błędzie kompilacji lub teście niczego nie doda, bo wszystko jest już w komunikacie albo w raporcie.',
    26: 'Wklej tekst, bo można go wyszukać. Usuń z niego hasła i prywatne adresy. Lista rzeczy już sprawdzonych oszczędza czas obu stronom. W pełnym logu z --debug kolega najpierw musiałby szukać.',
    27: 'Zadziała, jeśli biblioteki były już pobrane. Bez tej opcji Gradle może próbować sprawdzić wersje robocze i czekać na sieć. Przed wyjazdem zbuduj projekt raz z Internetem, razem z testami.',
    28: 'To narzędzie na jeden raz, np. po nowej wersji roboczej. Gradle pyta wtedy serwer o każdą bibliotekę. Wersji w projekcie nie podnosi, więc niczego „najnowszego” w zamian nie dostajesz.',
    29: 'clean przydaje się wyjątkowo. Jeśli bez niego coś nie działa, taski mają źle opisane wejścia lub wyniki. Pobrane biblioteki zostają, bo leżą poza katalogiem build, więc tracisz tylko własną pracę.',
    30: 'Gradle nie wie wtedy, że coś się zmieniło, i zostawia stary wynik. Znajdź ten task, zamiast zawsze kasować wyniki. Podpowiedź: to zwykle własny task, bo gotowe typy znają swoje wejścia.',
    31: 'Jeśli błąd zgłosiły testy, właściwe jest maxHeapSize. Sprawdź, który proces padł. Po zmianie jvmargs powstanie nowy demon z nową pamięcią, więc niczego nie trzeba restartować.',
    32: 'Zmniejsz -Xmx lub liczbę procesów albo daj maszynie więcej pamięci. System nie pyta Javy o zgodę, więc w logu nie ma OutOfMemoryError. Zajrzyj też do pliku hs_err_pid, jeśli powstał.',
    33: 'Zamknij swój program. Gdy to nie pomoże, użyj gradle --stop. Windows nie pozwala usunąć otwartego pliku, a Linux pozwala. Dlatego ten sam projekt na CI nigdy nie miał tego kłopotu.',
    34: 'Komunikat podaje numer procesu. Poczekaj na niego albo zakończ to budowanie. Często to IDE odświeża projekt w tle. Nie usuwaj plików blokady ręcznie, gdy tamten proces nadal pracuje.',
    35: 'Plik jest w Git, więc działa u wszystkich. Haseł tam nie wpisuj. Ustawienie w ~/.gradle dotyczy tylko jednego komputera, ale ma pierwszeństwo przed projektem, co czasem tłumaczy różnice.',
    36: 'Wyniki z CI powstają w znanym środowisku. Laptopy je tylko odczytują. Zły wynik z jednego laptopa trafiłby do wszystkich, a przyczyny szukano by w kodzie, bo nikt nie podejrzewa cache.',
    37: 'C:/Users/Ania i C:/Users/Jan to różne wejścia. Ustaw porównywanie ścieżek względnych. Liczba rdzeni i nazwa w Git nie są wejściami. Różnicę między budowaniami pokaże --scan.',
    38: 'Raport zawiera nazwy, ścieżki i część ustawień. W firmie najpierw zapytaj o zgodę. Luk w bibliotekach nie szuka, mimo podobnej nazwy: od tego są OWASP Dependency-Check i Trivy.',
    39: 'Dwukrotnie szybsza kompilacja nic tu nie zmieni. Zacznij od największej części. Nawet gdyby pozostałe dwie minuty zniknęły, zostanie osiem. Skrócenie testów o połowę daje cztery minuty zysku.',
    40: 'Jedna zmiana, jeden pomiar. Wtedy od razu znasz winnego. Teraz trzeba wyłączać je po kolei i sprawdzać od nowa, więc „oszczędność” czasu znika. Kolejność włączania zwykle nie ma znaczenia.',
    41: 'Pierwszy pomiar odrzuć, bo demon się rozgrzewa. Do poważnych porównań jest gradle-profiler. Pojedynczy wynik zależy też od tego, co akurat robi komputer, np. od antywirusa.',
    42: 'Szczegóły pokaże --warning-mode all. Winny bywa plugin, wtedy go zaktualizuj. Budowanie dziś działa normalnie, ale po zmianie głównej wersji Gradle te same miejsca zgłoszą już błąd.',
    43: 'Podnieś też pluginy. Zrób to na osobnej gałęzi i uruchom pełne budowanie. Ostrzeżenia to gotowa lista rzeczy, które się zepsują. Gdy ją wyłączysz, dowiesz się o nich dopiero z błędów.',
    44: 'Zmieni się gradle-wrapper.properties. Dodaj go do commita, a cały zespół dostanie nową wersję. Gradle z systemu nie ma znaczenia, gdy używasz gradlew. version w pliku build to numer twojego programu.',
    45: 'Pobrany plik różni się od oczekiwanego. To może być zła suma, uszkodzenie albo podmiana. Wpisanie sumy pobranego pliku sprawi, że kontrola przejdzie, ale niczego już nie sprawdzi.',
    46: 'W IDE jest to ustawienie Gradle JVM. W terminalu sprawdź gradlew --version. Kod i biblioteki są te same, bo oba miejsca czytają ten sam plik build, więc różnica musi leżeć w otoczeniu.',
    47: 'Podnieś Gradle albo uruchom go starszą Javą. Do kompilacji i tak możesz użyć toolchain. Liczba 69 to numer formatu klas Javy 25. Plik nie jest uszkodzony, tylko zbyt nowy dla tego Gradle.',
    48: 'Bez niego zgłosi, że nie znalazł pasującej instalacji. Javy już zainstalowane znajduje sam: listę pokaże gradle javaToolchains. Starszych wersji nie usuwa, mogą leżeć obok siebie.',
    49: 'Zbuduje się moduł web i tylko to, czego on potrzebuje. --continue i --parallel nadal budują wszystkie dwadzieścia. Przed wysłaniem zmian uruchom jednak całość, bo web mógł zepsuć sąsiada.',
    50: 'Jednym uruchomieniem poznasz więcej problemów. Wynik nadal będzie nieudany. Taski, które potrzebują tego nieudanego, zostaną pominięte. Wznawiać nie trzeba: gotowe i tak będą UP-TO-DATE.',
    51: 'W GitHub Actions robi to setup-gradle. Biblioteki w Git powiększyłyby repozytorium na zawsze, bo historia pamięta każdą wersję. --refresh-dependencies zrobi odwrotnie: zapyta serwer o wszystko.',
    52: 'Często maszyna ma 2 rdzenie i za każdym razem zaczyna od pustego katalogu. Laptop ma gotowe wyniki i rozgrzanego demona. Porównuj więc podobne warunki: na laptopie po clean i bez cache.',
    53: 'Przenieś pobieranie do taska i podaj plik wynikowy w outputs. Teraz konfiguracja powtarza je nawet przy gradle tasks. Po przeniesieniu Gradle pobierze plik raz i zobaczysz UP-TO-DATE.',
    54: 'Dwa pliki chcą tej samej nazwy. Najpierw ustal, który jest właściwy. INCLUDE bez sprawdzania włoży oba, a program przeczyta jeden z nich. Usunięcie build nic nie da, bo oba powstaną znowu.',
    55: 'W programie działa inna wersja biblioteki niż przy kompilacji. Polecenie pokaże, kto ją wybrał. clean i --stop nie zmienią wyboru wersji, więc błąd wróci w tym samym miejscu.',
    56: 'Np. timeout = Duration.ofMinutes(5). Dodatkowo ustaw limit całego zadania CI. Bez limitu zawieszone budowanie blokuje maszynę na godziny. --continue nie pomoże, bo nie było błędu, tylko czekanie.',
    57: 'Dobre do sprawdzenia podejrzeń, a nie na co dzień. Dla jednego taska wystarczy --rerun. Jeśli wynik jest inny niż zwykle, któryś task ma źle opisane wejścia. Katalogu build ta opcja nie usuwa.',
    58: 'Wypisze taski po kolei jako SKIPPED i niczego nie wykona. Dobre przed poleceniem, które coś wysyła. --debug pokaże dużo, ale już w trakcie prawdziwej pracy, więc jest za późno.',
    59: 'Zacznij od --info. W logu --debug mogą się też znaleźć dane, których nie warto wysyłać, np. adresy i ustawienia. Kodu ani cache ta opcja nie zmienia, tylko dużo więcej wypisuje.',
    60: 'Dlatego robi się to na końcu. Najpierw zatrzymaj demony, bo mogą trzymać te pliki. gradle.properties leży obok, w ~/.gradle, więc usuwaj tylko caches, a nie cały katalog.',
    61: 'Demon z -Xmx1g nie nadaje się do projektu z -Xmx2g, bo pamięci Javy nie da się zmienić po starcie. Przy tych samych wartościach wystarczy jeden. To nie błąd, tylko zajęta pamięć.',
    62: 'Powód poda --info. Lombok i MapStruct obsługują kompilację przyrostową. Procesor, który tego nie deklaruje, mógłby potrzebować wszystkich klas, więc Gradle dla pewności kompiluje cały moduł.',
    63: 'Gradle porównuje to, co widać na zewnątrz. Dlatego implementation bywa szybsze niż api: mniej rzeczy przechodzi dalej. Testy web i tak się uruchomią, bo zachowanie core się zmieniło.',
    64: 'Kilka sekund co tydzień przez rok daje minuty. Małe zmiany łatwiej cofnąć. Gdy zajrzysz dopiero po roku, winnych będzie kilkunastu i trudno ustalić, który commit dodał najwięcej.',
    65: 'Szybka odpowiedź przy pracy i pełna kontrola przed połączeniem zmian. Pomijanie testów także na CI oznacza, że błąd znajdzie klient. ignoreFailures daje zielony wynik, który nic nie znaczy.',
    66: 'To sekcja Where. Zacznij właśnie od tego miejsca. Jeśli linia wygląda dobrze, sprawdź też poprzednią: brak nawiasu lub cudzysłowu kompilator często zgłasza dopiero w następnej.',
    67: 'Sprawdź adres, proxy i VPN. Dopiero potem szukaj błędu w projekcie. Serwer w ogóle nie odpowiedział, więc nie wiadomo, czy biblioteka tam jest. Brak pliku dałby 404, a złe hasło 401.',
    68: 'Np. systemProp.https.proxyHost=proxy.example.com. To ustawienie komputera, a nie projektu. W pliku build zepsułoby budowanie wszystkim poza firmą, a hasło trafiłoby do Git.',
    69: 'W firmie zwykle trzeba dodać jej certyfikat do Javy. Nie wyłączaj sprawdzania certyfikatów, bo wtedy każdy mógłby podać się za serwer. W przeglądarce działa, bo ona ma osobną listę.',
    70: 'Wynik powinien zależeć tylko od Git. Każda różnica poza nim jest podejrzana. Plik w ~/.gradle ma pierwszeństwo przed projektem, a nikt oprócz właściciela go nie widzi.',
    71: 'Potrzebne są wejścia i wyniki. Dopiero wtedy możliwe są UP-TO-DATE i cache. Bez outputs Gradle nie wie, co sprawdzić, więc na wszelki wypadek uruchamia task za każdym razem.',
    72: 'Przy bardzo krótkiej pracy samo sprawdzanie cache może trwać dłużej, bo trzeba policzyć skróty plików i skopiować wynik. Dlatego np. Copy domyślnie z cache nie korzysta.',
    73: 'Popraw test, by dostawał zegar. Albo podaj datę jako wejście. Gradle porównuje tylko to, co mu podano, a kod się nie zmienił, więc oddał wczorajszy wynik i miał do tego prawo.',
    74: 'Pamiętaj, że testy i kompilacja mogą mieć osobne procesy, każdy z własną pamięcią. Gdy Gradle dostanie całą, zabraknie dla nich i system zacznie zabijać procesy. Domyślnie ma 512 MB.',
    75: '8 razy 2 GB to 16 GB. Zmniejsz maxParallelForks. Gradle tego nie policzy i nie ostrzeże, bo każdy proces osobno mieści się w limicie. Do tego dochodzi pamięć samego Gradle i IDE.',
    76: 'Domyślny limit to liczba rdzeni. Na słabszym CI warto go zmniejszyć. Limit obejmuje wszystko naraz: moduły, procesy testów i inne prace, więc samo parallel nie przekroczy tej liczby.',
    77: 'Zapisz oba czasy w Pull Request razem ze sposobem pomiaru. Więcej UP-TO-DATE to dobry znak, ale nie dowód: pominięte taski mogły trwać ułamek sekundy, a najdłuższy nadal działa.',
    78: 'Przywróć go albo opublikuj jako osobny plugin. Gradle zna pluginy z buildSrc bez numeru wersji, więc po usunięciu katalogu id prowadzi donikąd. Czyszczenie pamięci podręcznej nic nie zmieni.',
    79: 'Dlatego nie trzymaj tam często zmienianych danych, np. numeru wersji. Kod z buildSrc widzi każdy moduł, więc po zmianie Gradle musi na nowo ułożyć plan całego projektu.',
    80: 'Szukaj różnic w kolejności tasków. Często brakuje zapisanej zależności i raz plik już jest, a raz jeszcze nie. Ponawianie na CI ukryje problem, dopóki nie zacznie padać co drugie budowanie.',
    81: 'Gradle działa dobrze, tylko test wykrył problem. Czytaj raport, a nie ustawienia. Komunikat podaje adres raportu, a w nim są nazwa testu, wartości i to, co test wypisał.',
    82: 'Może trzeba innej Javy lub zmiennej. git log dla build.gradle.kts szybko to pokaże. Cofnięcie zmian usunie objaw, ale jutro pobierzesz je znowu, a przyczyna będzie nadal nieznana.',
    83: 'Git sam połowi listę commitów. Dla 100 zmian wystarczy około 7 prób. Poleceniem może być samo ./gradlew build: jego kod wyjścia mówi, czy commit jest dobry, czy zły.',
    84: 'Zanim usuniesz obejście, poznaj powód. Potem sprawdź, czy nadal jest potrzebne. Mogło dotyczyć biblioteki, której już nie ma. Dlatego przy własnych obejściach zawsze pisz, po co są.',
    85: 'Szybko wyjdzie brakujący plik lub zmienna. CI robi to samo przy każdej zmianie. clean ani --rerun-tasks tego nie wykryją, bo plik, którego nie ma w Git, nadal leży na tym laptopie.',
    86: 'Najlepiej w opisie commita. Następna osoba znajdzie to przez wyszukiwanie komunikatu. Samo polecenie bez objawu ktoś kiedyś użyje w złej sytuacji, bo nie wie, co miało naprawić.',
    87: 'Błędny wynik kosztuje więcej niż minuta czekania. Przyspieszaj tak, by wynik był taki sam. Gdy zespół przestaje ufać budowaniu, wszyscy wracają do clean i cały zysk znika.',
    88: 'Podaj przykład: profil, UP-TO-DATE, cache, równoległość, wolne testy. Powiedz, że bez pomiaru nie wiadomo, co przyspieszać. Pominięcie testów skraca czas, ale usuwa powód, dla którego budujesz.',
    89: 'Pierwszy pomija pracę tasków, a drugi czytanie skryptów. Można używać obu. Dobre dopowiedzenie: build cache da się dzielić między komputerami, a zapisany plan służy tylko na jednym.',
    90: 'Wspomnij, że Gradle sam dobiera demona do Javy i ustawień pamięci. Możesz dodać, że bez pracy kończy się po 3 godzinach. Programu na produkcji nie uruchamia i serwer go nie potrzebuje.',
    91: 'Samo powtarzanie nic nie daje, chyba że zawiodła sieć. Kilka poprawek naraz może pomóc, ale nie wiesz, która zadziałała, i zostawisz w projekcie zbędne zmiany.',
    92: 'Dodaj go raz przez gradle wrapper i zapisz pliki w Git. Od tej pory nowa osoba nie musi instalować Gradle, a CI buduje tą samą wersją co ty. Cache i biblioteki działają bez niego.',
    93: 'Plik dodano w Windows bez prawa uruchamiania. Ta komenda zapisze je w Git, więc zadziała u wszystkich i na CI. sudo nie pomoże: bez tego prawa nawet administrator pliku nie uruchomi.',
    94: 'Dodaj do .gitattributes wpis: gradlew text eol=lf. ^M to dodatkowy znak na końcu linii: Linux szuka programu „sh” z tym znakiem w nazwie. Brak prawa uruchamiania dałby „Permission denied”.',
    95: '--warning-mode all wskaże plugin lub linię skryptu. Swojego kodu nie musisz zmieniać. Gdy nowszej wersji nie ma, zgłoś to autorowi i poszukaj zastępcy, zanim przejdziesz na nowe Gradle.',
    96: 'W build/libs mogły zostać pliki z poprzednich wersji. Porównaj datę i nazwę. Skrypt mógł też skopiować plik sprzed budowania. Pomaga wpisanie numeru wersji do logu przy starcie.',
    97: 'Np. Java 25 oraz ./gradlew build. Resztę powinien załatwić projekt. Lista tasków i bibliotek szybko się zestarzeje, a Gradle pokaże aktualną. Hasła nie mogą być w Git.',
    98: 'Po tych czterech krokach zwykle wiadomo, gdzie ucieka czas. Większa maszyna pomoże tylko, gdy brakuje rdzeni lub pamięci, a zbędna praca będzie na niej nadal zbędna.',
    99: 'Warunkiem są te same ustawienia: wersja Gradle, Java i pamięć. Po zmianie Javy powstaje nowy demon, --refresh-dependencies spowalnia, a clean potrzebny jest tylko wyjątkowo.',
    100: 'Tak samo rozwiązuje się problemy w kodzie, bazie i sieci. clean na początku usuwa ślady, które mogły wskazać przyczynę, a kilka zmian naraz nie mówi, która pomogła.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: kto wypisuje tekst przy gradle help?', t: 'Plik build jest programem i ma dwie pory działania: **przygotowanie** i **wykonanie**. Każdy `println` mówi, kiedy się uruchomił.\n\n1. **`gradle help`.** Nie prosimy o żaden nasz task, a i tak widać A i B. Linia A stoi wprost w pliku, a B w `tasks.create`, które działa od razu.\n2. **C nie widać.** `tasks.register` czeka, aż ktoś poprosi o ten task.\n3. **`gradle late`.** Najpierw A, B i C, bo trwa przygotowanie. Dopiero potem D z `doLast`.\n4. **`gradle late -m`.** To tylko plan. Widać A, B i C, ale D już nie.\n\nGdyby w miejscu A było czytanie z sieci, każde polecenie trwałoby dłużej, nawet wypisanie pomocy. Z tego bierze się większość wolnych projektów: praca stoi nie w tej porze.', k: String.raw`=== settings.gradle.kts ===
rootProject.name = "app"
=== build.gradle.kts ===
println("A: wprost w pliku")

tasks.create("early") {
    println("B: w tasks.create")
}
tasks.register("late") {
    println("C: w tasks.register")
    doLast { println("D: w doLast") }
}
=== polecenia ===
gradle help
# A: wprost w pliku
# B: w tasks.create
# > Task :help
gradle late
# A: wprost w pliku
# B: w tasks.create
# C: w tasks.register
# > Task :late
# D: w doLast
gradle late -m
# C: w tasks.register
# :late SKIPPED`,
    grafika: { plik: 'kiedy-dziala', svg: ['tabele', { title: 'Kiedy działa kod z pliku build?', alt: 'Tabela czterech miejsc w pliku build i trzech poleceń. Kod wprost w pliku i w tasks create działa przy każdym poleceniu. Kod w tasks register działa, gdy poproszono o task, także w trybie planu. Kod w doLast działa tylko przy prawdziwym wykonaniu.', note: 'Długa praca ma jedno dobre miejsce: doLast albo klasa taska.', tables: [{ name: 'Miejsce kodu i polecenie', cols: ['gdzie', 'gradle help', 'gradle late -m', 'gradle late'], rows: [['wprost w pliku', 'działa', 'działa', 'działa'], ['tasks.create', 'działa', 'działa', 'działa'], ['tasks.register', 'nie', 'działa', 'działa'], ['doLast', 'nie', 'nie', 'działa']], cell: { '0,1': 'no', '1,1': 'no', '0,2': 'no', '1,2': 'no', '2,2': 'host', '2,1': 'ok', '3,1': 'ok', '3,2': 'ok', '3,3': 'ok', '2,3': 'host', '0,3': 'host', '1,3': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: naprawiamy wolny projekt', t: 'Task `raport` liczy długo, a wynik zwykle jest taki sam. Zmieniamy po jednej rzeczy.\n\n1. **Godzina w wyniku.** Jest podana jako wejście, więc przy każdym uruchomieniu jest inna. Task działa zawsze.\n2. **`--info` mówi dlaczego.** Szukaj zdania z „has changed”. Podaje nazwę wejścia: `czas`.\n3. **Usuwamy godzinę.** Drugi raz jest `UP-TO-DATE`.\n4. **`clean` psuje zysk.** Kasuje wynik i task liczy od nowa.\n5. **Pamięć podręczna.** `cacheIf` pozwala zapisać wynik. Teraz nawet po `clean` task dostaje `FROM-CACHE`, czyli gotowy plik. Na serwerze CI taka pamięć może być wspólna dla zespołu.\n6. **Zmiana danych** i znów prawdziwa praca. Pamięć nie oddaje starych wyników, bo kluczem jest treść wejść.\n\nDlatego wejścia muszą być podane wszystkie. Gdy jakiegoś zabraknie, dostaniesz stary wynik mimo zmiany.', k: String.raw`=== settings.gradle.kts ===
rootProject.name = "app"
buildCache { local { directory = file("pamiec") } }
=== gradle.properties ===
org.gradle.caching=true
=== dane.txt ===
20
30
=== build.gradle.kts ===
plugins { base }

tasks.register("raport") {
    val input = file("dane.txt")
    val output = layout.buildDirectory.file("raport.txt").get().asFile
    inputs.file(input)
    inputs.property("czas", System.nanoTime())
    outputs.file(output)
    // tu dopiszemy cacheIf
    doLast {
        Thread.sleep(1000)                                   // udaje dlugie liczenie
        output.writeText("suma " + input.readLines().sumOf { it.toInt() })
        println("policzono")
    }
}
=== polecenia ===
gradle raport
# policzono
gradle raport --info | grep -E 'has changed|policzono'
# Value of input property 'czas' has changed for task ':raport'
# policzono
sed -i '/czas/d' build.gradle.kts
gradle -q raport
# policzono
gradle raport
# > Task :raport UP-TO-DATE
gradle clean raport
# > Task :raport
# policzono
sed -i 's|// tu dopiszemy cacheIf|outputs.cacheIf { true }|' build.gradle.kts
gradle -q clean raport
# policzono
gradle clean raport
# > Task :raport FROM-CACHE
cat build/raport.txt; echo
# suma 50
echo 40 >> dane.txt
gradle -q clean raport && cat build/raport.txt; echo
# policzono
# suma 90` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Nawet `gradle help` trwa długo.** Praca stoi w czasie przygotowania. Przenieś ją do `doLast`.\n- **Task nigdy nie jest `UP-TO-DATE`.** Na wejściu jest godzina, losowa liczba albo brakuje wyniku. Zobacz `--info`.\n- **Zmieniłem plik, a wynik jest stary.** Ten plik nie jest podany jako wejście taska.\n- **„Unsupported class file major version”.** Gradle jest starszy niż twoja Java. Podnieś wrapper.\n- **`OutOfMemoryError` w testach mimo `-Xmx` w `gradle.properties`.** Testy mają własny proces. Ustaw `maxHeapSize`.\n- **Plik w `build` jest zajęty i nie da się go usunąć.** Trzyma go demon albo uruchomiony program. Spróbuj `gradle --stop`.\n- **Szybko u ciebie, wolno na CI.** Tam nie ma demona ani zapisanych bibliotek. Zachowuj pamięć między zadaniami.\n- **Nowa wersja SNAPSHOT się nie pobiera.** Minęło mniej niż 24 godziny. Użyj `--refresh-dependencies`.' },
];
