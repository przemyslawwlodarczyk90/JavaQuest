// 11/01 Po co narzędzia budowania: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Program z trzech plików zbudujesz dwoma poleceniami. Prawdziwy sklep ma setki klas, dziesiątki bibliotek i testy, a budowanie musi wyjść tak samo na każdym komputerze.\n\nPo tej lekcji będziesz umieć:\n\n- wymienić kroki od kodu do gotowego programu,\n- zbudować mały program ręcznie i wskazać, co może pójść źle,\n- rozpoznać ciche błędy: starą klasę i starą stałą,\n- powiedzieć, co robią za ciebie Ant, Maven i Gradle.' },
    2: { t: '**Build** (budowanie) to droga od kodu `.java` do gotowego programu, zwykle pliku JAR.\n\n**Narzędzie budowania** czyta plik z opisem projektu i wykonuje kroki za ciebie: pobiera biblioteki, kompiluje, testuje i pakuje. Gdy jeden krok się nie uda, zatrzymuje resztę.\n\nNie zastępuje kompilatora. Pod spodem nadal działa `javac`, tylko nie musisz sam pamiętać jego opcji.' },
    3: { t: 'Babcia piecze „na oko” i zawsze wychodzi. Tobie nie wyjdzie, bo nikt nie zapisał, ile dała mąki. Narzędzie budowania to zapisany przepis: te same składniki, te same wersje i ta sama kolejność w każdej kuchni.\n\nPrzy jednym cieście pamięć wystarczy. Przy menu na 50 dań i kilku kucharzach bez przepisu każdy talerz będzie inny.' },
    4: { t: 'Każde narzędzie przechodzi przez podobne kroki. Kolejność ma sens: testy potrzebują skompilowanych klas i zasobów, a pakować warto tylko to, co przeszło testy:' },
    5: { t: 'Tyle trzeba wpisać dla małego programu bez bibliotek. Kompilator zajmuje się tylko plikami `.java`, więc ustawienia kopiujesz osobno. Zapomnisz o tym, a błąd zobaczysz dopiero po uruchomieniu. Pamiętaj też, że `-C classes .` pakuje wszystko, co leży w katalogu:' },
    6: { t: 'Gdy podasz wszystkie pliki naraz, `javac` sam sobie poradzi, bo czyta je razem. Kłopot jest wtedy, gdy kompilujesz je osobno. Klasa, z której korzystasz, musi już istnieć:' },
    7: { t: 'Błąd kompilacji widać od razu. Groźniejsze jest to, czego nie widać: program się uruchamia, ale część klas pochodzi z wczoraj. Zmieniona stała nadal ma starą wartość, a usunięta klasa wciąż działa, bo jej plik `.class` został na dysku:' },
    8: { t: 'Każdy krok z osobna jest łatwy. Trudno jest zrobić wszystkie, dobrze, dwadzieścia razy dziennie i na pięciu komputerach.\n\nSkrypt `.sh` rozwiązuje część kłopotu, ale:\n\n- nie pobierze bibliotek, których potrzebują twoje biblioteki,\n- nie wybierze jednej wersji, gdy dwie się gryzą,\n- nie pominie niezmienionych kroków,\n- nie zadziała tak samo w Windows i w Linuksie.' },
    9: { t: '- **Maven**: plik `pom.xml`, stały układ katalogów. Bardzo częsty w firmach i w Springu.\n- **Gradle**: plik `build.gradle` lub `build.gradle.kts`. Częsty, a na Androidzie podstawowy.\n- **Ant**: plik `build.xml`, starsze systemy.\n- Serwer CI, np. GitHub Actions, woła te same polecenia co ty.\n- Rekrutacja: „co się dzieje po `mvn package`?”.' },
    10: { t: '- „Działa w IDE” to za mało. Budowanie ma działać też z terminala.\n- Biblioteka dodana ręcznie w ustawieniach IDE nie trafi do kolegi ani na serwer.\n- Stare pliki w katalogu wynikowym ukrywają usunięte klasy. Gdy wynik dziwi, wyczyść go.\n- Różne wersje JDK w zespole dają różne wyniki. Zapisz wersję w pliku budowania.\n- Hasło wpisane w pliku budowania zostaje w historii Gita na zawsze.' },
    11: { t: 'Która wersja biblioteki? Co, gdy test się nie uda? Nikt nie wie. Każdy pamięta te polecenia trochę inaczej, więc „u mnie działa” nic nie znaczy:' },
    12: { t: 'Plik projektu i narzędzie są w Git. Każdy wpisuje to samo, także serwer. `mvnw` i `gradlew` to małe skrypty, które same pobiorą właściwą wersję narzędzia. Na komputerze wystarczy JDK:' },
    13: { t: '- Jeden plik do nauki: wystarczy `java Main.java`.\n- Pierwsza biblioteka albo pierwszy test: Maven lub Gradle.\n- Praca w zespole: zawsze.\n- Nowy projekt Spring: wygeneruj go na start.spring.io, a plik budowania dostaniesz gotowy.\n\nZacznij pierwszego dnia. Zajmie to minutę, a później trzeba by przenosić pliki i zgadywać wersje bibliotek.' },
    14: { t: '- Budowanie to biblioteki, kompilacja, zasoby, testy i pakowanie.\n- Ręcznie łatwo o cichy błąd: starą klasę, inną wersję biblioteki, pominięty test.\n- Narzędzie robi te kroki zawsze tak samo, z pliku, który leży obok kodu.\n- O tym, czy projekt działa, decyduje terminal i serwer CI, a nie IDE.\n\nW następnej lekcji zajrzysz pod spód: `javac`, `java`, `jar` i classpath.' },
  },
  o: {
    7: { C: 'Main ma w sobie skopiowany kod Price' },
    12: { B: 'Większej, bo ma więcej metod', },
    13: { C: 'Zostało jeszcze jedno zadanie', D: 'Pojawiło się jedno ostrzeżenie' },
    17: { D: 'settings.xml' },
    21: { D: 'Automatyczne pobranie Javy 17' },
    24: { A: 'Każde budowanie dodaje nowe klasy', B: 'Numer wersji rośnie przy każdym budowaniu', D: 'Najpierw pakowanie, potem kompilacja' },
    25: { A: 'Bo daty nie ma w systemie Linux', C: 'Bo suma liczy się szybciej niż odczyt daty' },
    28: { B: 'Maven dodaje zestaw standardowych bibliotek' },
    29: { C: 'Bo zawiera hasła zespołu', D: 'Bo Maven usuwa go po każdym budowaniu' },
    33: { A: 'Osobny JAR dla każdego środowiska', C: 'Zmieniać adres w kodzie przed wdrożeniem', D: 'Trzymać oba hasła w kodzie i wybierać' },
    35: { B: 'Czy serwer CI ma dość pamięci', C: 'Czy testy są w dobrej kolejności', D: 'Czy nie skończył się czas budowania' },
    36: { D: 'mvn package bez clean' },
    37: { A: 'Drugie nigdy nie kompiluje', C: 'Narzędzie zapamiętało wynik testów', D: 'Drugie działa bez wtyczek' },
    38: { A: 'javac kompiluje za każdym razem cały projekt', B: 'javac czeka na zwolnienie dysku', C: 'Każde polecenie pobiera biblioteki' },
    39: { B: 'Przeszukuje cały katalog projektu', D: 'Czyta ustawienia edytora' },
    41: { A: 'Bo testy w JAR uruchomią się same', C: 'Bo JAR może mieć tylko jeden katalog klas', D: 'Bo manifest nie pozwala na klasy testów' },
    43: { C: 'Od najdłuższego', D: 'Od błędu w klasie Main' },
    47: { C: 'sbt', D: 'Bazel' },
    49: { D: 'sbt' },
    50: { A: 'Nie, wystarczy Ant', C: 'Tak, bo Spring wymaga obu' },
    51: { B: 'Przenosisz je do komentarza', C: 'Przenosisz je do osobnego pliku w tym samym repozytorium' },
    52: { A: 'Budowanie trzeba uruchamiać jako administrator', B: 'Wtyczki z Maven Central są zawsze sprawdzone', D: 'Każda wtyczka trafia do gotowego JAR' },
    53: { C: 'Bo narzędzie pobiera wtedy mniej plików', D: 'Bo Maven zgłosi błąd bez numeru' },
    54: { A: 'Nie, narzędzia działają tylko online', B: 'Tak, ale bez testów', C: 'Tak, jeśli projekt nie ma wtyczek' },
    55: { B: 'GitHub Releases', C: 'start.spring.io' },
    56: { A: 'IDE, bo sprawdza kod na bieżąco', B: 'Żadnemu, trzeba usunąć target', D: 'IDE, jeśli błędów jest dużo' },
    57: { A: 'Tak, bo program działa', C: 'Tak, jeśli błąd dotyczy tylko testów', D: 'Nie, trzeba jeszcze przebudować w IDE' },
    58: { A: 'Skopiować z innego starego projektu', B: 'Napisać od zera z pamięci', C: 'Wygenerować z ustawień IDE' },
    59: { D: 'Kod, testy i katalog ~/.m2' },
    60: { B: 'Tylko osoba od wdrożeń', D: 'Tylko serwer CI' },
    61: { A: 'Listę wszystkich bibliotek z wersjami', C: 'Kolejne polecenia javac i jar', D: 'Kopię najważniejszych części pom.xml' },
    62: { A: 'Liczbę klas w projekcie', B: 'Czy da się wyłączyć testy', C: 'Szybkość internetu' },
    63: { B: 'Dobrze, testy można puścić przed wydaniem', C: 'Dobrze, kompilator znajdzie te same błędy', D: 'Budowanie bez testów nie utworzy JAR' },
    65: { C: 'Każda klasa musi być w nim wpisana', D: 'Jest napisany w Javie' },
    66: { A: 'Bo IDE nie kompiluje Javy', B: 'Bo Maven kompiluje szybciej', C: 'Bo IDE nie zna bibliotek' },
    67: { B: 'Musi, inaczej nie da się połączyć gałęzi', C: 'Musi, bo README trafia do JAR', D: 'Nie, CI nigdy nie widzi takich plików' },
    68: { A: 'Plik pośredni usuwany po budowaniu', B: 'Stary, nieużywany kod', D: 'Biblioteka, której potrzebuje projekt' },
    69: { A: 'Bo java -jar go sprawdza', C: 'Bo bez numeru nie da się go podpisać', D: 'Bo classpath wybiera po nim nowszy' },
    70: { A: 'Zbudować ponownie, będzie świeższy', B: 'Bez różnicy, kod jest ten sam', C: 'Zbudować na serwerze, bo ma właściwy system' },
    71: { B: 'Pakiet musi być skompilowany wcześniej', C: 'Podkatalog musi mieć własne -d', D: 'javac nie zna gwiazdki' },
    73: { A: 'W ścieżce jest polska nazwa', C: 'Projekt nie ma pliku settings.xml', D: 'Narzędzie zainstalowano na innym dysku' },
    74: { A: 'Język systemu na polski', B: 'Czcionkę konsoli', C: 'Nową wersję wrappera' },
    75: { B: 'Tylko przed wydaniem wersji', C: 'Po każdej zapisanej zmianie pliku', D: 'Nigdy, od tego jest serwer CI' },
    76: { A: 'Każdy poprawia je u siebie po cichu', B: 'Czeka do końca sprintu', D: 'Wyłącza test, który nie przechodzi' },
    77: { A: 'Przy pobieraniu biblioteki', C: 'Przy starcie programu, zanim ruszy main', D: 'Nigdy, Java użyje wersji 1' },
    78: { A: 'Zawsze zgłasza błąd', B: 'Dodaje obie do classpath', C: 'Wybiera zawsze starszą' },
    79: { B: 'Oznacza, że nie było testów', C: 'Oznacza zero ostrzeżeń', D: 'Zatrzymuje kolejne kroki' },
    80: { A: 'Pakowanie do JAR', B: 'Podpisanie pliku JAR', D: 'Tworzenie dokumentacji' },
    82: { A: 'Żeby ustalić, która ma metodę main', B: 'Żeby ustalić kolejność w pliku JAR', C: 'Żeby usunąć nieużywane klasy' },
    85: { A: 'W nazwie pliku JAR', C: 'W README projektu', D: 'W ustawieniach IDE jednej osoby' },
    86: { A: 'Przeczytać ją dwa razy', B: 'Wykonać ją u siebie jeszcze raz', C: 'Poprosić autora o potwierdzenie' },
    87: { B: 'Sprawdzam, czy program się uruchamia', C: 'Używam go, jeśli rozmiar się zgadza', D: 'Używam go tylko na komputerze testowym' },
    88: { D: 'Polecenia powłoki zapisane w XML' },
    89: { A: 'Tylko pakowanie gotowych klas', C: 'Kompilacja i pakowanie, bez testów', D: 'Wyczyszczenie target i pakowanie' },
    90: { A: 'Zbyt starą wersję narzędzia', B: 'Za małą liczbę testów', C: 'Brak polecenia clean' },
    91: { B: 'Pominięcie testów, które już przeszły', C: 'Mniejszy plik JAR', D: 'Automatyczną zmianę wersji' },
    92: { A: 'Zawsze, będzie lepiej dopasowane', B: 'Gdy projekt ma ponad 10 klas', D: 'Gdy Maven ma za dużo faz' },
    93: { C: 'Zero, jeśli wcześniej zrobiło ją IDE' },
    95: { C: 'jar', D: 'git clone' },
    96: { A: 'Pomijanie testów przed wydaniem', B: 'Ręczne kopiowanie plików na serwer', D: 'Osobna osoba od budowania' },
    97: { D: 'Kompilacja usunie wyniki testów' },
    98: { A: 'Kompilacja, uruchomienie, wdrożenie', B: 'Kompilacja i pakowanie', C: 'Testy, kompilacja, pakowanie' },
    99: { B: 'Mają własny kompilator, szybszy od javac', C: 'Wymagają stałego połączenia z internetem', D: 'Działają tylko wtedy, gdy projekt ma testy' },
  },
  w: {
    1: 'Obejmuje biblioteki, kompilację, testy i pakowanie. Sama kompilacja to tylko jeden z kroków, dlatego „u mnie się kompiluje” nie znaczy jeszcze „jest gotowe”.',
    2: 'Pliki podane razem javac czyta wszystkie, zanim sprawdzi nazwy. Kolejność ma znaczenie dopiero przy osobnych poleceniach, bo wtedy szuka gotowych plików .class.',
    3: 'Kompilator nie wie, co to jest Price, i nie zapisze Main.class. Dodaj plik do polecenia albo podaj -sourcepath src, wtedy javac sam znajdzie źródło.',
    4: 'Bez niej pliki .class lądują obok kodu i łatwo wrzucić je do Gita. Osobny katalog można też bezpiecznie usunąć w całości przed następnym budowaniem.',
    5: 'Main.class zapamiętał metodę razem z typem wyniku, a takiej już nie ma. W kodzie long pomieściłby int, ale tu nikt ponownie nie czytał kodu Main.',
    6: 'Kompilator wkopiował liczbę do Main.class. To najgorszy rodzaj błędu: wszystko „działa”, a wynik jest stary. Pomaga kompilacja wszystkich klas od nowa.',
    7: 'Kompilator nie sprząta po usuniętych plikach. Po czystym budowaniu pojawi się błąd, i taki sam zobaczy kolega po git clone, bo jego katalog jest pusty.',
    8: 'Budowanie od zera nie skorzysta z resztek. Kosztuje czas, więc nie jest potrzebne za każdym razem. Bibliotek nie rusza, bo leżą poza projektem.',
    9: 'Kompilator zajmuje się tylko plikami .java. Maven i Gradle kopiują src/main/resources same. Ręcznie łatwo o tym zapomnieć, a błąd wyjdzie dopiero przy starcie.',
    10: 'Import jest dobry, ale kompilator nie ma skąd wziąć klasy. Pusty katalog nic nie da: potrzebny jest JAR z klasami, podany po -cp.',
    11: 'Classpath podaje się osobno dla javac i dla java. Biblioteki nie są wkopiowane do twoich klas. Literówkę w nazwie wykryłby już kompilator.',
    12: 'Zwykły classpath nie zna wersji i nie ostrzega o powtórce. Zamiana kolejności może więc zmienić działanie programu. Narzędzie pilnuje, by każda biblioteka była raz.',
    13: 'Zero oznacza sukces, a każda inna liczba błąd. Łatwo to pomylić, bo w wielu językach 1 znaczy „prawda”. Na tym opierają się też serwery CI.',
    14: 'Skrypt sh domyślnie idzie dalej po błędzie. Pomoże set -e na początku. Maven i Gradle przerywają same, więc zepsuty program nie zostanie spakowany.',
    15: 'Java skompiluje plik w pamięci. Przy pierwszej bibliotece lub teście przejdź na Maven albo Gradle, bo tego jednym krótkim poleceniem już wygodnie nie zrobisz.',
    16: 'Ustawienia IDE są tylko na jego komputerze. Biblioteka musi być w pliku budowania. IDE czyta ją stamtąd, a nie odwrotnie, więc tam ją dopisuj.',
    17: 'build.xml należy do Anta, a build.gradle do Gradle. Po nazwie pliku od razu poznasz narzędzie. settings.xml też jest z Mavena, ale to ustawienia komputera.',
    18: 'Końcówka .kts oznacza zapis w języku Kotlin. gradlew sam pobierze właściwą wersję Gradle, więc nie musisz go wcześniej instalować.',
    19: 'To wrapper: mały skrypt z zapisanym numerem wersji. Nowa osoba potrzebuje tylko JDK, a serwer CI użyje dokładnie tego samego narzędzia co ty.',
    20: 'Sam mvnw działa na Javie, więc jakaś musi już być na komputerze. Dlatego w README zapisz potrzebną wersję JDK obok polecenia do budowania.',
    21: 'Użycie list.getFirst(), dodanego w Javie 21, da błąd kompilacji, a nie awarię u klienta. Gotowy program ruszy też na nowszych Javach.',
    22: 'Numer 65 to Java 21, a 69 to Java 25. Zaktualizuj Javę na serwerze albo zbuduj z niższym --release. Sam plik JAR jest w porządku.',
    23: 'Odejmij 44: 61 − 44 = 17. Tak samo 65 to Java 21. Dzięki temu z komunikatu o błędzie od razu odczytasz, jakiej Javy brakuje.',
    24: 'Gradle porównuje wejścia i wyjścia każdego zadania. Skoro nic się nie zmieniło, wynik też byłby taki sam, więc drugie budowanie trwa chwilę.',
    25: 'Data zmienia się na przykład przy przełączaniu gałęzi w Git, choć treść jest ta sama. Suma zależy od treści, więc nie da się tak oszukać.',
    26: 'Zaczyna się od części, która nikogo nie potrzebuje. Dalej idzie sklep, na końcu strona. Narzędzie wylicza tę kolejność samo z zapisanych zależności.',
    27: 'Nie ma od czego zacząć, bo każda część czeka na drugą. Wydziel wspólną część, od której zależą obie, a sama nie potrzebuje żadnej z nich.',
    28: 'To zależności przechodnie: biblioteki twoich bibliotek. Ręczne szukanie ich wszystkich, w pasujących wersjach, bywa pracą na cały dzień.',
    29: 'Trzymaj w repozytorium przepis i składniki, a nie gotowe ciasto. Wpisz katalog do .gitignore. Git przyjąłby te pliki, ale historia szybko by spuchła.',
    30: 'Wpis w pliku budowania mówi dokładnie: skąd, co i w której wersji. Usunięty JAR i tak zostaje w historii, więc pobieranie projektu trwa coraz dłużej.',
    31: 'JAR to ZIP i pamięta daty plików. Treść klas jest ta sama, ale suma obejmuje wszystko. Stała data (np. jar --date) pomaga uzyskać identyczny wynik.',
    32: 'Każdy może zbudować program sam i porównać sumę. To utrudnia podmianę pliku na serwerze. Na szybkość ani rozmiar nie ma to wpływu.',
    33: 'Na serwer trafia dokładnie to, co przeszło testy. Ustawienia daj przez zmienne środowiskowe. Hasła w kodzie zobaczy każdy, kto ma dostęp do repozytorium.',
    34: 'Zaczyna od czystego komputera, więc szybko wykrywa „u mnie działa”. Miejscem na gotowe pliki jest osobna usługa: repozytorium artefaktów.',
    35: 'git status pokaże plik, którego nie dodano. Potem zbuduj od zera u siebie. Brak pamięci albo czasu dałby inny komunikat niż błąd kompilacji.',
    36: 'Świeża kopia nie ma starych klas ani ustawień IDE, czyli zaczyna tak jak serwer. Budowanie bez clean mogłoby skorzystać z wczorajszych plików.',
    37: 'Maven trzyma je w ~/.m2/repository, a Gradle w ~/.gradle/caches. Ten katalog jest wspólny dla wszystkich projektów, więc następny też ruszy szybciej.',
    38: 'Start Javy bywa dłuższy niż kompilacja jednej małej klasy, a tu płacisz za niego pięć razy. Gradle trzyma w tle proces, który pamięta wczytane klasy.',
    39: 'To „konwencja zamiast konfiguracji”. Nowa osoba od razu odnajdzie się w projekcie. Inny układ da się ustawić, ale rzadko warto.',
    40: 'Są oddzielone od programu, więc nie trafią do gotowego JAR. Zasoby potrzebne testom leżą obok, w src/test/resources. Katalog target to już wynik.',
    41: 'Klient nie potrzebuje JUnit. Mniej bibliotek to też mniej dziur bezpieczeństwa. Java nie zabrania takich klas, więc pilnuje tego dopiero narzędzie.',
    42: 'Skrypt wykona te same polecenia, ale wersje i konflikty zostają na twojej głowie. Dla programu bez bibliotek taki skrypt bywa wystarczający.',
    43: 'Jeden brakujący import potrafi wywołać resztę. Popraw pierwszy i zbuduj ponownie. Często z czterdziestu błędów zostają dwa albo żaden.',
    44: 'Dodaj --main-class przy tworzeniu JAR. W Mavenie i Gradle ustawia się to w pliku projektu. Sama nazwa klasy Main nic Javie nie mówi.',
    45: 'To zwykły ZIP. Zajrzyj poleceniem jar --list --file app.jar. Javy tam nie ma, dlatego klient musi ją mieć u siebie.',
    46: 'U ciebie były na classpath, a u klienta ich nie ma. Spring Boot buduje JAR razem z bibliotekami. Bez tego musisz je dostarczyć osobno.',
    47: 'Ant powstał w 2000 roku, a Gradle jest młodszy niż ten system. Plik build.xml opisuje w nim każdy krok, więc zacznij od przeczytania go.',
    48: 'Daje to swobodę, ale każdy projekt wygląda inaczej i trzeba go czytać od nowa. Oba używają XML i oba tworzą JAR, więc nie w tym różnica.',
    49: 'Google przygotowuje wtyczkę do Gradle, a Android Studio z niej korzysta. Maven jest za to częstszy w aplikacjach serwerowych w firmach.',
    50: 'Pojęcia są wspólne: zależności, zakresy, testy, pakowanie. Różni się zapis. Znając jedno, w drugim odnajdziesz się w dzień lub dwa.',
    51: 'Hasło zostaje w historii Gita, więc samo usunięcie linii nic nie da. Miejsce na dane dostępowe to settings.xml na komputerze lub sekrety CI.',
    52: 'Działa z twoimi prawami, więc widzi też twoje pliki. Używaj znanych wtyczek ze stałą wersją. Dotyczy to też cudzych projektów, które budujesz.',
    53: 'Zmianę wersji zrobisz wtedy świadomie i przetestujesz. Przy „najnowszej” budowanie może się zepsuć w nocy, choć nikt nie ruszył kodu.',
    54: 'Maven ma opcję -o, a Gradle --offline. Potrzebne są też pobrane wtyczki, bo to z nich składa się budowanie. Dlatego zbuduj raz przed podróżą.',
    55: 'Firmy często stawiają własny serwer pośredni, np. Nexus lub Artifactory. Pamięta on pobrane pliki, więc awaria internetu nie zatrzyma pracy.',
    56: 'W IntelliJ użyj „Reload All Maven Projects”. O gotowości decyduje budowanie z terminala, bo tak samo zbuduje projekt serwer.',
    57: 'IDE może mieć własne ustawienia albo pominąć testy. Najpierw napraw budowanie. Inaczej zepsujesz pracę każdemu, kto pobierze twoją zmianę.',
    58: 'Dostajesz pasujące do siebie wersje i wrapper. Plik ze starego projektu przyniesie stare wersje i wtyczki, których nikt już nie pamięta.',
    59: 'Z tego zestawu każdy odtworzy resztę. Katalogi target i build powstają same, a biblioteki narzędzie pobierze na podstawie zapisanych wersji.',
    60: 'Dobry sprawdzian: nowa osoba buduje projekt pierwszego dnia bez pytania o pomoc. Gdy umie to tylko jedna, jej urlop zatrzyma wydanie.',
    61: 'Reszta jest w pliku budowania. Kopia w README po miesiącu będzie nieaktualna, a czytelnik nie wie, której wersji wierzyć.',
    62: 'Najczęściej są to testy, ale bez pomiaru przyspieszysz nie to, co trzeba. Gradle ma opcję --profile, a w Mavenie czas kroków widać w logu.',
    63: 'Kompilator sprawdza zapis, a nie to, czy cena jest dobrze policzona. Lepiej uruchamiać testy równolegle albo wydzielić wolne do osobnego kroku.',
    64: 'Dlatego w IDE coś działa, a w terminalu nie. Można ustawić IDE tak, by oddawało budowanie Mavenowi lub Gradle, i wtedy różnica znika.',
    65: 'W Mavenie piszesz „używam JUnit 5”, a pobieranie i classpath to już sprawa narzędzia. Ant jest odwrotny: tam opisujesz każdy krok po kolei.',
    66: 'Dodaj też biblioteki z zależnościami i zatrzymanie po nieudanym teście. IDE umie skompilować projekt, ale na serwerze nikt go nie otworzy.',
    67: 'Większość serwerów pozwala ustawić, które ścieżki uruchamiają budowanie. Uważaj: zbyt szerokie wyjątki mogą pominąć zmianę, która jednak coś psuje.',
    68: 'Ma nazwę i wersję, np. sklep-1.4.0.jar. Można go wysłać do repozytorium artefaktów. Tam twój artefakt staje się dla innych zwykłą zależnością.',
    69: 'Przy zgłoszeniu błędu od razu sprawdzisz właściwy kod. Sama Java nie patrzy na nazwę pliku: numer jest dla ludzi i dla narzędzi.',
    70: 'Drugie budowanie może użyć innej Javy lub wersji biblioteki, mimo tego samego kodu. Wdrażaj dokładnie ten plik, który sprawdzono.',
    71: 'Pasuje tylko do plików w tym jednym katalogu. Trzeba by dopisać każdy podkatalog osobno. Narzędzia same przechodzą całe drzewo katalogów.',
    72: 'Windows używa średnika, bo dwukropek jest już w C:\\. To częsty powód, dla którego skrypt kolegi nie działa. Maven i Gradle robią to same.',
    73: 'U innych tego katalogu nie ma. Używaj ścieżek liczonych od katalogu projektu. Taki błąd od razu wykrywa serwer CI, bo buduje w innym miejscu.',
    74: 'Od Javy 18 javac domyślnie używa UTF-8, ale starsze wersje brały kodowanie z systemu. Zapisz je w pliku budowania, a wynik będzie wszędzie ten sam.',
    75: 'W trakcie pisania wystarczy jeden test. Resztę sprawdzi jeszcze CI, ale na jego odpowiedź czekasz dłużej niż na własny komputer.',
    76: 'Dopóki jest zepsute, nikt nie wie, czy jego własna zmiana jest dobra. Cofnięcie trwa minutę, a poprawkę można potem przygotować spokojnie.',
    77: 'Java szuka metody dopiero wtedy, gdy ma ją wykonać. NoSuchMethodError wyskoczy w trakcie pracy programu, często u klienta. Pomagają kompilacja i testy.',
    78: 'Maven bierze najbliższą w drzewie, a Gradle najwyższą. Nie zawsze jest to wersja, która pasuje obu, więc później nauczysz się to sprawdzać.',
    79: 'System.exit(0) lub zwykły koniec main dają zero. Nieobsłużony wyjątek daje 1 i krok robi się czerwony. Ostrzeżenia nie zmieniają kodu wyjścia.',
    80: 'Trwa sekundy i wyłapuje literówki. Najwolniejsze kroki zostaw na koniec. Bez kompilacji testy i tak nie miałyby czego uruchomić.',
    81: 'Po takim budowaniu wszystkie klasy pasują do obecnego kodu. Usunięcie jednego pliku nie wystarczy, bo druga klasa mogła zapamiętać jego starą wersję.',
    82: 'Przykład ze stałą VAT: zmienił się tylko Tax, a przestarzały był Main. Narzędzie, które patrzy na same zmienione pliki, przeoczyłoby to.',
    83: 'Na początku zajmuje to minutę. Później trzeba przenosić pliki i szukać wersji bibliotek. Już dwie osoby mogą mieć dwa różne „u mnie działa”.',
    84: 'W zespole znającym Maven Gradle musi dać wyraźny zysk, aby opłaciła się zmiana. Wygląd strony niczego nie zbuduje, a znajomość narzędzia oszczędza dni pracy.',
    85: 'Wtedy pomyłkę wykryje kompilator u każdego i na serwerze. README i ustawienia jednej osoby niczego nie pilnują, bo nikt ich nie sprawdza.',
    86: 'U ciebie brakujący krok mógł być zrobiony dawno temu, więc go nie zauważysz. Kontener z samym JDK nadaje się do tego świetnie.',
    87: 'Plik mógł się uszkodzić lub ktoś go podmienił, a podmieniony też się uruchomi. Pobierz ponownie z oficjalnej strony i porównaj jeszcze raz.',
    88: 'Pierwszy opis to Ant, drugi Gradle. W Mavenie nie piszesz kroków: podajesz nazwę, wersję i biblioteki, a resztę robią gotowe fazy.',
    89: 'Fazy idą po kolei: compile, test, package. Błąd w teście nie dopuści do pakowania. Starego katalogu target ta faza nie czyści, robi to clean.',
    90: 'Ponowne kliknięcie „uruchom” tylko ukrywa kłopot. Szukaj dzisiejszej daty, prawdziwej strony w internecie albo danych zostawionych przez inny test.',
    91: 'Klucz pamięci zwykle zależy od pliku budowania. Po zmianie wersji pobierze brakujące. Testy i kompilacja wykonują się nadal normalnie.',
    92: 'Zadanie 30 pokazuje, że początek jest prosty. Zależności, wtyczki i błędy na trzech systemach to lata pracy, które ktoś już wykonał.',
    93: 'Kroki tworzą graf, a każdy węzeł wykonuje się jeden raz. Pakowanie potrzebuje testów, testy kompilacji, a ona drugi raz nie jest już potrzebna.',
    94: 'Za stara Java to UnsupportedClassVersionError, literówka to cannot find symbol, a does not exist to brak biblioteki. Nazwa błędu prowadzi do przyczyny.',
    95: 'Kompilacja się udała, a klasy brakuje dopiero w trakcie działania. Błąd z javac wyglądałby inaczej: „package … does not exist”.',
    96: 'Automat nie zapomina kroku i nie idzie na urlop. To samo polecenie u ciebie i na serwerze oznacza też, że błąd łatwo powtórzyć na laptopie.',
    97: 'Testy uruchomią poprzednie klasy i powiedzą „wszystko dobrze”. Potem spakujesz nowy, niesprawdzony kod. Zielony wynik będzie więc kłamstwem.',
    98: 'Bez bibliotek nie ma kompilacji, bez zasobów testy mogą nie ruszyć. Wdrożenie bywa osobnym krokiem po udanym budowaniu.',
    99: 'Dlatego znajomość javac i classpath pomaga zrozumieć ich komunikaty. Internet potrzebny jest tylko do pobrania bibliotek. To temat następnej lekcji.',
    100: 'Przepis leży w Git obok kodu i zmienia się razem z nim. IDE jednej osoby nie jest przepisem, a czekanie do stu klas tylko podnosi koszt.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: ręczne budowanie i trzy ciche błędy', t: 'Program tworzy w katalogu tymczasowym mały projekt i buduje go prawdziwym kompilatorem. Uruchamiaj go na JDK, bo sam JRE nie ma kompilatora.\n\n1. **Wszystko razem.** Kod 0 znaczy sukces. Program pisze VAT 23.\n2. **Zmieniamy VAT na 8 i kompilujemy tylko `Price`.** Kompilator nie zgłasza nic, a program dalej pisze 23. Stała `static final` została przepisana do `Main.class` przy pierwszej kompilacji.\n3. **Kompilujemy oba pliki.** Dopiero teraz jest 8.\n4. **Usuwamy `Old.java`.** Budowanie nadal się udaje, bo na dysku leży stary `Old.class`. U ciebie działa.\n5. **Czysty katalog**, czyli to, co zobaczy kolega albo serwer. Ten sam kod nie daje się zbudować.\n6. **Plik z ustawieniami.** Kompilator go nie skopiował, więc program go nie widzi.\n\nTylko punkt 5 kończy się błędem kompilacji. Pozostałe wyglądają na sukces, i to jest właśnie powód, dla którego powstały narzędzia budowania.', k: String.raw`import javax.tools.*;

static Path dir;

static void write(String name, String text) throws IOException {
    Path file = dir.resolve(name);
    Files.createDirectories(file.getParent());
    Files.writeString(file, text);
}
static int javac(String... files) {
    List<String> args = new ArrayList<>(List.of("-d", dir.resolve("classes").toString(), "-cp", dir.resolve("classes").toString()));
    for (String f : files) args.add(dir.resolve(f).toString());
    OutputStream quiet = OutputStream.nullOutputStream();
    return ToolProvider.getSystemJavaCompiler().run(null, quiet, quiet, args.toArray(String[]::new));      // 0 = sukces
}
static String java() throws Exception {
    Process p = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(), "-cp", dir.resolve("classes").toString(), "Main")
            .redirectErrorStream(true).start();
    return new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8).lines().findFirst().orElse("");
}
static void delete(Path start) throws IOException {
    if (!Files.exists(start)) return;
    try (Stream<Path> files = Files.walk(start)) {
        for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
    }
}

dir = Files.createTempDirectory("budowanie");
try {
    Files.createDirectories(dir.resolve("classes"));
    write("src/Price.java", "class Price { static final int VAT = 23; }");
    write("src/Old.java", "class Old { static String text() { return \"stara klasa\"; } }");
    write("src/Main.java", """
            class Main {
                public static void main(String[] args) {
                    System.out.println("VAT " + Price.VAT + ", " + Old.text() + ", ustawienia: " + (Main.class.getResource("/config.properties") != null));
                }
            }""");
    write("src/config.properties", "sklep=kubki");

    System.out.println("1. wszystko razem: kod " + javac("src/Price.java", "src/Old.java", "src/Main.java") + ", " + java());

    write("src/Price.java", "class Price { static final int VAT = 8; }");
    System.out.println("2. tylko Price: kod " + javac("src/Price.java") + ", " + java());
    System.out.println("3. Price i Main: kod " + javac("src/Price.java", "src/Main.java") + ", " + java());

    Files.delete(dir.resolve("src/Old.java"));
    System.out.println("4. bez Old.java: kod " + javac("src/Price.java", "src/Main.java") + ", " + java());

    delete(dir.resolve("classes"));
    Files.createDirectories(dir.resolve("classes"));
    System.out.println("5. to samo od zera: kod " + javac("src/Price.java", "src/Main.java"));

    write("src/Old.java", "class Old { static String text() { return \"jest\"; } }");
    javac("src/Price.java", "src/Old.java", "src/Main.java");
    Files.copy(dir.resolve("src/config.properties"), dir.resolve("classes/config.properties"));
    System.out.println("6. z kopią ustawień: " + java());
} finally {
    delete(dir);
}
// 1. wszystko razem: kod 0, VAT 23, stara klasa, ustawienia: false
// 2. tylko Price: kod 0, VAT 23, stara klasa, ustawienia: false
// 3. Price i Main: kod 0, VAT 8, stara klasa, ustawienia: false
// 4. bez Old.java: kod 0, VAT 8, stara klasa, ustawienia: false
// 5. to samo od zera: kod 1
// 6. z kopią ustawień: VAT 8, jest, ustawienia: true`,
    grafika: { plik: 'co-pominac', svg: ['tabele', { title: 'Które kroki trzeba powtórzyć', alt: 'Tabela czterech sytuacji i czterech kroków budowania. Bez zmian nie powtarza się nic. Po zmianie ustawień powtarzają się zasoby, testy i pakowanie. Po zmianie kodu kompilacja, testy i pakowanie. Gdy test się nie uda, pakowanie się nie zaczyna.', note: 'Narzędzie powtarza tylko to, czego dotyczy zmiana, i zatrzymuje się na błędzie.', tables: [{ name: 'Zmiana i kroki', cols: ['co się zmieniło', 'kompilacja', 'zasoby', 'testy', 'jar'], rows: [['nic', 'pomija', 'pomija', 'pomija', 'pomija'], ['ustawienia', 'pomija', 'robi', 'robi', 'robi'], ['kod', 'robi', 'pomija', 'robi', 'robi'], ['kod z usterką', 'robi', 'pomija', 'błąd', 'nie zaczyna']], cell: { '1,2': 'ok', '1,3': 'ok', '1,4': 'ok', '2,1': 'ok', '2,3': 'ok', '2,4': 'ok', '3,1': 'ok', '3,3': 'no', '3,4': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: własne narzędzie budowania', t: 'W stu liniach zbudujesz to, co w Mavenie i Gradle jest najważniejsze: kroki, zależności, pomijanie i zatrzymanie na błędzie.\n\n1. **`Step`** ma nazwę, listę wcześniejszych kroków, pliki wejściowe i pracę do wykonania.\n2. **Prosisz o `jar`**, a narzędzie samo dochodzi, co musi być wcześniej.\n3. **Odcisk plików.** Z ich treści liczymy skrót. Jeśli jest taki jak poprzednio i żaden wcześniejszy krok nic nie zrobił, krok można pominąć.\n4. **Zmiana ustawień** uruchamia zasoby, testy i pakowanie. Kompilacji nie.\n5. **Usterka w kodzie.** Kompilacja się udaje, ale test kończy się kodem 1. Pakowanie się nie zaczyna, więc zepsuty program nie powstanie.\n\nGradle działa bardzo podobnie i pisze przy pominiętych krokach `UP-TO-DATE`. Maven ma kolejność kroków ustaloną z góry.', k: String.raw`import java.util.spi.ToolProvider;
import java.security.MessageDigest;

interface Work { boolean run() throws Exception; }
record Step(String name, List<String> needs, List<String> inputs, Work work) { }

static Path dir;

static class Build {
    private final Map<String, Step> steps = new LinkedHashMap<>();
    private final Map<String, String> prints = new HashMap<>();        // odciski z poprzedniego razu
    private Map<String, Boolean> changed;                             // kto coś zrobił w tym przebiegu
    private List<String> log;

    void add(Step step) { steps.put(step.name(), step); }

    String run(String name) throws Exception {
        changed = new HashMap<>();
        log = new ArrayList<>();
        boolean ok = execute(steps.get(name));
        return String.join(", ", log) + (ok ? " -> SUKCES" : " -> STOP");
    }
    private boolean execute(Step step) throws Exception {
        if (changed.containsKey(step.name())) return true;            // ten krok już był
        boolean before = false;
        for (String need : step.needs()) {
            if (!execute(steps.get(need))) return false;
            before |= changed.get(need);
        }
        String print = fingerprint(step.inputs());
        if (!before && print.equals(prints.get(step.name()))) {
            log.add(step.name() + " pominięte");
            changed.put(step.name(), false);
            return true;
        }
        if (!step.work().run()) {
            prints.remove(step.name());
            log.add(step.name() + " BŁĄD");
            return false;
        }
        prints.put(step.name(), print);
        log.add(step.name());
        changed.put(step.name(), true);
        return true;
    }
    private static String fingerprint(List<String> files) throws Exception {
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        for (String f : files) sha.update(Files.readAllBytes(dir.resolve(f)));
        return HexFormat.of().formatHex(sha.digest());
    }
}

static String at(String name) { return dir.resolve(name).toString(); }
static boolean tool(String name, String... args) {
    PrintStream quiet = new PrintStream(OutputStream.nullOutputStream());
    return ToolProvider.findFirst(name).orElseThrow().run(quiet, quiet, args) == 0;
}
static boolean java(String... args) throws Exception {
    List<String> command = new ArrayList<>(List.of(Path.of(System.getProperty("java.home"), "bin", "java").toString()));
    command.addAll(List.of(args));
    return new ProcessBuilder(command).redirectOutput(ProcessBuilder.Redirect.DISCARD).redirectError(ProcessBuilder.Redirect.DISCARD).start().waitFor() == 0;
}

dir = Files.createTempDirectory("narzedzie");
try {
    Files.writeString(dir.resolve("Price.java"), "class Price { static int sum(int a, int b) { return a + b; } }");
    Files.writeString(dir.resolve("Tests.java"), "class Tests { public static void main(String[] a) { if (Price.sum(2, 3) != 5) System.exit(1); } }");
    Files.writeString(dir.resolve("config.properties"), "sklep=kubki");

    Build build = new Build();
    build.add(new Step("kompilacja", List.of(), List.of("Price.java", "Tests.java"), () -> tool("javac", "-d", at("classes"), at("Price.java"), at("Tests.java"))));
    build.add(new Step("zasoby", List.of("kompilacja"), List.of("config.properties"), () -> {
        Files.copy(dir.resolve("config.properties"), dir.resolve("classes/config.properties"), StandardCopyOption.REPLACE_EXISTING);
        return true;
    }));
    build.add(new Step("testy", List.of("kompilacja", "zasoby"), List.of(), () -> java("-cp", at("classes"), "Tests")));
    build.add(new Step("jar", List.of("testy"), List.of(), () -> tool("jar", "--create", "--file", at("app.jar"), "-C", at("classes"), ".")));

    System.out.println("pierwszy raz: " + build.run("jar"));
    System.out.println("bez zmian: " + build.run("jar"));
    Files.writeString(dir.resolve("config.properties"), "sklep=lampy");
    System.out.println("inne ustawienia: " + build.run("jar"));
    Files.writeString(dir.resolve("Price.java"), "class Price { static int sum(int a, int b) { return a - b; } }");
    System.out.println("usterka: " + build.run("jar"));
} finally {
    try (Stream<Path> files = Files.walk(dir)) {
        for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
    }
}
// pierwszy raz: kompilacja, zasoby, testy, jar -> SUKCES
// bez zmian: kompilacja pominięte, zasoby pominięte, testy pominięte, jar pominięte -> SUKCES
// inne ustawienia: kompilacja pominięte, zasoby, testy, jar -> SUKCES
// usterka: kompilacja, zasoby, testy BŁĄD -> STOP` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Zmieniłem stałą, a program pokazuje starą.** Klasy, które jej używają, nie zostały skompilowane od nowa.\n- **U mnie się buduje, u kolegi nie.** Na twoim dysku leży stary `.class` albo biblioteka dodana tylko w IDE.\n- **„cannot find symbol” przy klasie, która istnieje.** Kompilujesz pliki osobno, w złej kolejności.\n- **Program działa w IDE, a z JAR nie znajduje pliku.** Zasób nie został skopiowany.\n- **Klient dostał program, który nie przechodzi testów.** Wynik testów nikogo nie zatrzymał.\n- **Na serwerze błąd „class file version”.** Zbudowano nowszym JDK niż to, które uruchamia program.\n- **Dwa razy to samo polecenie i dwa różne wyniki.** W katalogu wynikowym są resztki. Zacznij od `clean`.' },
];
