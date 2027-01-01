// 11/14 Moduły i profile w Mavenie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Projekt urósł. Jest sklep, panel administratora i wspólny kod. Jeden `pom.xml` już nie wystarcza, a pięć osobnych szybko się rozjeżdża. Poznasz **moduły**, czyli kilka części budowanych jednym poleceniem, i **profile**, czyli ustawienia włączane na życzenie.\n\nPo tej lekcji będziesz umieć:\n\n- przenieść wspólne wersje do jednego miejsca,\n- zbudować tylko tę część projektu, nad którą pracujesz,\n- znaleźć, skąd moduł wziął dane ustawienie,\n- powiedzieć, dlaczego jeden JAR ma trafić na wszystkie środowiska.' },
    2: { t: '- **Rodzic** (`parent`): wspólne ustawienia. Moduł je dziedziczy.\n- **Lista modułów** (`modules`): co budować razem.\n- **Profil**: zestaw zmian włączany przez `-P`.\n\nRodzic ma `<packaging>pom</packaging>`, bo sam nie tworzy pliku JAR. Rodzic i lista modułów to dwie osobne sprawy, choć zwykle stoją w jednym pliku. Projekt może mieć rodzica z internetu, np. ze Spring Boot, i wcale nie być na jego liście.' },
    3: { t: 'Regulamin firmy obowiązuje każdy dział: godziny pracy, wzór pism. Dział dopisuje tylko to, co jest u niego inne. Zmiana w regulaminie działa od razu wszędzie.\n\nW regulaminie jest też cennik zakupów: „jeśli kupujesz krzesło, to ten model”. Nikt przez to krzesła jeszcze nie kupił. Tak działa `dependencyManagement`: ustala wersję, ale niczego nie dodaje.' },
    4: { t: 'Maven sam ustala kolejność na podstawie zależności, a nie listy `modules`. W logu zobaczysz ją pod napisem „Reactor Build Order”:' },
    5: { t: 'Wspólne wersje i lista modułów są w głównym `pom.xml`. Wpis dla `core` ma numer `${project.version}`, więc po zmianie wersji projektu wszystko nadal do siebie pasuje:' },
    6: { t: 'Moduł jest krótki. Grupę, wersję i ustawienia Javy bierze od rodzica. Własny musi być `artifactId`, bo to jego nazwa. Bibliotekę wpisuje bez numeru, bo ten ustalił już rodzic:' },
    7: { t: 'Nie musisz zawsze budować wszystkiego. Dwie opcje łatwo pomylić: `-am` idzie w dół, do tego, czego moduł potrzebuje, a `-amd` w górę, do tych, którzy z niego korzystają:' },
    8: { t: 'Profil dodaje lub zmienia ustawienia, gdy go włączysz: `mvn package -Pprod`. Może się też włączyć sam: na danym systemie, w danej Javie albo gdy istnieje zmienna. Używaj go do **sposobu budowania**. Adresy i hasła środowisk trzymaj poza JAR.\n\nLiterówka w nazwie profilu nie zatrzyma Mavena 3. Zobaczysz tylko ostrzeżenie, a budowanie pójdzie bez profilu. Dlatego przy wydaniu sprawdź listę przez `mvn help:active-profiles`.' },
    9: { t: '- Prawie każdy większy projekt w firmie ma moduły.\n- Spring Boot: `spring-boot-starter-parent` to właśnie rodzic. Dzięki niemu wiele bibliotek wpisujesz bez numeru.\n- Profil `release`: podpisy, źródła i dokumentacja tylko przy wydaniu.\n- CI buduje tylko zmienione moduły dzięki `-pl … -amd`.' },
    10: { t: '- `mvn package` w samym module `app`: Maven nie zna `core` i szuka go w `~/.m2`. Uruchamiaj z katalogu głównego z `-pl app -am`.\n- `activeByDefault` **wyłącza się**, gdy włączy się inny profil z tego samego pliku.\n- Koło między modułami zatrzymuje budowanie.\n- Moduł na dysku, ale nie na liście `modules`: nikt go nie buduje.\n- Bibliotekę wpisaną w zwykłych `dependencies` rodzica dostają wszystkie moduły, także te, które jej nie chcą.\n- `${project.basedir}` w rodzicu wskazuje w module na katalog tego modułu.' },
    11: { t: 'Testujesz jeden plik, a wdrażasz inny. Drugie budowanie mogło wziąć inną wersję biblioteki albo inny kod, a adres bazy jest zaszyty w środku:' },
    12: { t: 'Ten sam sprawdzony plik trafia wszędzie. Różnią się tylko wartości podane przy starcie, więc zmiana adresu nie wymaga nowego budowania:' },
    13: { t: '- Dwa programy używają tego samego kodu: tak.\n- Część ma być biblioteką dla innych: tak.\n- Chcesz pilnować, by jedna część nie używała drugiej: tak.\n- Mały program jednej osoby: wystarczą pakiety.\n\nDziel według tego, co zmienia się razem. Jeśli nowe pole w zamówieniu wymaga poprawek w pięciu modułach, granice są w złych miejscach. Osobne repozytoria zostaw dla części, które mają inne zespoły i własne tempo wydań.' },
    15: { t: '- Wspólne wersje i ustawienia trzymaj w rodzicu, a kod w modułach.\n- Budowanie uruchamiaj z katalogu głównego, a zakres wybieraj przez `-pl`.\n- Profil zmienia sposób budowania, nie środowisko programu.\n- Gdy nie wiesz, skąd jest wartość, zapytaj `help:effective-pom`.' },
  },
  o: {
    6: { A: 'Uruchom tylko moduł app', C: 'Buduj na wielu wątkach' },
    8: { D: 'mvn package -pl :nazwa' },
    12: { A: 'W modules rodzica, obok nazwy' },
    18: { A: 'Do trzymania haseł produkcyjnych', B: 'Do podziału kodu na części', C: 'Do wyboru bazy danych w działającym programie' },
    22: { B: 'Włączy profil o najbardziej podobnej nazwie i ostrzeże' },
    25: { A: 'Uruchomić mvn -v w tym module', D: 'Przeczytać target/classes' },
    26: { A: 'Tylko jeden moduł naraz', B: 'Jeden wątek na moduł', C: 'Maksymalnie jeden błąd' },
    29: { A: 'Nie ma w nim żadnych testów', C: 'Nikt go nie używa w app', D: 'Ma inną wersję niż rodzic' },
    31: { B: 'Maven ma limit klas w module', C: 'Klasy zaczną się powtarzać w gotowym JAR', D: 'Taki moduł nie może mieć rodzica' },
    32: { A: 'Po jednym na pakiet', B: 'Co najmniej trzy: web, service, core', D: 'Tyle, ile osób w zespole' },
    33: { A: 'Tylko testy integracyjne', C: 'Kompilator, zawsze z ostrzeżeniem' },
    39: { C: 'Zmienić nazwę profilu na mniej czytelną', D: 'Włączać ten profil tylko na CI' },
    47: { C: 'Tak, ale tylko przy pierwszym budowaniu' },
    49: { A: 'Pominąć testy we wszystkich modułach', D: 'Budować z -N, bo to szybsze' },
    59: { B: 'Moduły mają różną liczbę klas i testów', C: 'Jeden moduł nie ma zależności', D: 'Moduły budują się po kolei' },
    65: { A: 'Żeby każdy moduł dostał wszystkie biblioteki', C: 'Żeby moduły budowały się równolegle', D: 'Żeby moduły nie mogły zmienić wersji' },
    66: { A: 'Biblioteką do kodu reaktywnego', C: 'Pamięcią podręczną w ~/.m2' },
    68: { A: 'Wartość musi być samą liczbą' },
    70: { A: 'Podpisany JAR nie przejdzie testów', B: 'Dokumentacja trafi do środka JAR', C: 'Profil da się włączyć tylko raz' },
    71: { B: 'To dobry podział dla wielu klientów', D: 'Brakuje im wspólnego activeByDefault' },
    76: { A: 'Wyłączyć testy w połowie modułów', B: 'Dodać -T 1C i nic nie mierzyć', D: 'Połączyć wszystko w jeden moduł' },
    80: { A: 'Profilu dla nowych osób', B: 'Drugiego rodzica w module app', D: 'Pliku mvnw w każdym module' },
    82: { A: 'Podnieść wersję rodzica', B: 'Usunąć jego pliki z ~/.m2', C: 'Uruchomić mvn clean w katalogu głównym' },
    83: { B: 'W sekcji parent tego modułu', C: 'W dependencies modułu app', D: 'W wersji podanej w rodzicu' },
    86: { A: 'Żadną, trzeba ją wpisać', C: '1.0-SNAPSHOT z numerem modułu' },
    88: { A: 'Gdy projekt ma ponad dwa moduły', B: 'Gdy moduły mają różne pakiety', D: 'Gdy chcesz szybciej kompilować projekt' },
    89: { A: 'Maven nie umie budować kół, ale Gradle tak', C: 'Koło spowalnia kompilację obu części', D: 'Java nie pozwala na import w obie strony' },
    92: { A: 'Obniżyć release w rodzicu dla wszystkich', B: 'Dodać profil włączany w Javie 17', D: 'Nie da się w jednym projekcie' },
    93: { A: 'Tylko to, czy app się kompiluje', C: 'Czy zmienił się pakiet klasy', D: 'Czy core nadal jest pierwszy na liście modules' },
    97: { C: 'Rodzic wszystkich modułów', D: 'Moduł z listą wtyczek' },
    98: { A: 'Profil na każde środowisko, numer w każdym module', B: 'Osobny rodzic i osobne repozytorium na moduł', C: 'mvn install przed każdym testem, wszystko z -N' },
    100: { D: 'Im więcej modułów, tym łatwiej utrzymać projekt' },
  },
  w: {
    1: 'Każdy moduł ma swój pom.xml i JAR, a wspólne ustawienia są w jednym miejscu. Na szybkość gotowego programu podział nie wpływa.',
    2: 'Sam nie tworzy kodu, tylko opisuje moduły i wspólne ustawienia. Jeśli zostawisz domyślne jar, Maven odmówi pracy z listą modules.',
    3: 'Maven układa moduły według zależności. Lista decyduje tylko tam, gdzie jest to obojętne. Nie musisz więc przestawiać wpisów po każdej zmianie.',
    4: 'Bierze je od rodzica. artifactId musi mieć własne, bo to jego nazwa. Bez sekcji parent moduł nie wiedziałby, od kogo dziedziczy.',
    5: 'Szuka core w ~/.m2, a tam go nie ma. Buduj z katalogu głównego: -pl app -am. mvn install też pomoże, ale potem łatwo trafić na starą wersję.',
    6: 'Skrót od „also make”. W przeciwną stronę działa -amd. Bez -am Maven zbudowałby samo app i szukał reszty w ~/.m2.',
    7: '-amd dodaje wszystkie moduły, które z niego korzystają. Samo -pl core sprawdzi tylko testy core, a kłopot zwykle wychodzi dopiero u sąsiadów.',
    8: 'Maven sam podpowiada to polecenie na końcu logu z błędem. Jeśli poprawka dotyczyła wcześniejszego modułu, zacznij od niego, a nie od miejsca awarii.',
    9: 'Szukaj błędu w module z napisem FAILURE. SKIPPED jest tylko skutkiem i nic nie mówi o jakości tego modułu: Maven do niego nie doszedł.',
    10: 'Wynik i tak będzie czerwony, ale zobaczysz więcej błędów naraz. Na CI oszczędza to kolejnych uruchomień po każdej pojedynczej poprawce.',
    11: 'Wydziel wspólną część do trzeciego modułu albo połącz oba w jeden. Bez tego nie wiadomo, który zbudować najpierw, bo każdy potrzebuje drugiego.',
    12: 'Moduł wpisuje potem Gson bez numeru. Aktualizacja to jedna linia. settings.xml odpada, bo jest tylko na twoim komputerze.',
    13: 'Dobre dla JUnit, złe dla biblioteki potrzebnej tylko jednemu modułowi. Żeby moduły mogły wybierać, użyj dependencyManagement.',
    14: 'Moduł musi ją dodać w plugins. Wersję i ustawienia dostanie od rodzica. Ostrzeżenia nie będzie, więc sprawdź, czy w logu jest jej linia.',
    15: 'Domyślnie to ../pom.xml. Pusty element oznacza: szukaj w repozytorium. Tak robi się przy rodzicu z internetu, np. ze Spring Boot.',
    16: 'Często zmieniono numer w rodzicu, a w module został stary. Do kompilacji Maven jeszcze nie doszedł, więc wersja Javy nie gra tu roli.',
    17: 'Wtyczka poprawi rodzica i wszystkie odwołania do niego. Ręcznie łatwo pominąć jeden plik, a wtedy budowanie zatrzyma się na nieznanym rodzicu.',
    18: 'Ustawienia środowiska podawaj przy starcie programu, a nie w JAR. Profil działa podczas budowania, więc gotowy program o nim nie wie.',
    19: 'Buduj raz, a adresy i hasła podawaj z zewnątrz. Drugi JAR wygląda tak samo, ale mógł powstać z inną biblioteką albo innym ustawieniem.',
    20: 'Włączenie innego profilu z tego samego pom.xml wyłącza domyślne. Lepiej wpisz wartość w zwykłych properties, wtedy działa zawsze.',
    21: 'To skutek zasady activeByDefault. Lokalnie zmiennej CI nie ma, więc działało. W logu nie zobaczysz błędu, tylko brak oczekiwanych wartości.',
    22: 'Łatwo przegapić to w logu. Sprawdź help:active-profiles. Przy wydaniu możesz trafić na niepodpisany plik, choć wszystko było zielone.',
    23: 'W bashu ujmij to w apostrofy, bo wykrzyknik ma tam własne znaczenie. Zadziała też minus: -P-dev. Wpisu w pom.xml nie trzeba ruszać.',
    24: 'Podaje też, skąd profil pochodzi: z pom.xml czy settings.xml. To pierwsze polecenie, gdy budowanie działa inaczej na dwóch komputerach.',
    25: 'Przy każdej wartości zobaczysz plik i linię, z której pochodzi. Zwykle to rodzic albo rodzic rodzica, o którym nikt już nie pamięta.',
    26: 'Równolegle ruszą tylko moduły, które od siebie nie zależą. Zapis -T 4 oznacza po prostu cztery wątki, bez względu na liczbę rdzeni.',
    27: 'Dwa moduły używają tego naraz. Daj im osobne porty i katalogi tymczasowe. Wyłączenie -T tylko ukryje kłopot, który wróci na innym serwerze.',
    28: 'Każdy moduł czeka na poprzedni. Pomaga szersze, a nie głębsze drzewo. Wątki przyspieszają tylko to, co można robić w tym samym czasie.',
    29: 'Maven nie szuka modułów na dysku. Buduje tylko te z listy. Kod w takim katalogu po cichu przestaje pasować do reszty projektu.',
    30: 'Poprawka jest wtedy w jednym miejscu i ma jeden zestaw testów. Przy dwóch kopiach po roku klient dostaje różne ceny w dwóch programach.',
    31: 'Podziel go według tematów, np. common-money i common-web. Dziś poprawka w obsłudze dat każe budować i testować cały projekt.',
    32: 'Podział możesz zrobić później, gdy pojawi się powód. Zacznij od pakietów: przeniesienie gotowego pakietu do modułu to niewielka praca.',
    33: 'App zależy już od core. Moduły pilnują kierunku, czego same pakiety nie robią: tam import w złą stronę skompiluje się bez słowa.',
    34: 'Zwykle oba są w jednym pliku, ale można je rozdzielić. Rodzic bywa wtedy osobną paczką w repozytorium, wspólną dla wielu projektów.',
    35: 'Rodzic może być tylko jeden, a BOM-ów możesz dołączyć kilka. BOM daje same wersje bibliotek, bez ustawień wtyczek i właściwości.',
    36: 'Własny wpis z numerem w dependencyManagement jest silniejszy od obu. Kolejność BOM-ów ma więc znaczenie, choć wygląda na przypadkową.',
    37: 'Bliższy wpis jest ważniejszy. Takie wyjątki łatwo przeoczyć, więc ich unikaj. Przy aktualizacji zmienisz rodzica i zdziwisz się, że nic się nie stało.',
    38: 'Najsilniejsze jest -D, potem moduł, a na końcu rodzic. Dzięki temu wartość można zmienić na próbę bez ruszania plików.',
    39: 'pom.xml jest w Git i trafia też do repozytorium z biblioteką. Wyłączony profil nadal można przeczytać, więc hasło uznaj za ujawnione.',
    40: 'Nie polegaj na nim w projekcie, bo inni go nie mają. Dobre użycie: adres firmowego repozytorium albo własne skróty.',
    41: 'Projekt powinien się budować po git clone. W settings.xml zostają dane osobiste: hasła, proxy i adresy ważne tylko dla jednej osoby.',
    42: 'Używaj oszczędnie: wynik budowania nie powinien zależeć od systemu. Inna nazwa polecenia to wyjątek, bo gotowy plik zostaje ten sam.',
    43: 'Po zmianie wersji projektu nie trzeba poprawiać każdego modułu. Bez tego wpisu moduły też działają, ale każdy musi podać numer sam.',
    44: 'Kod nie użyje wtedy przypadkiem szczegółów z impl. Przy uruchomieniu impl jest jednak na classpath, więc program ma z czego skorzystać.',
    45: 'Alternatywa to osobny moduł, np. test-support. Klasy testowe nie trafiają do zwykłego JAR, dlatego sama zależność od core nie wystarczy.',
    46: 'Do sprawdzenia wystarczy mvn verify, bo moduły widzą się w jednym budowaniu. Nadpisany core z cudzej gałęzi daje błędy, których nie ma w kodzie.',
    47: 'install jest potrzebny, gdy moduł ma użyć osobno uruchamiany projekt. W jednym budowaniu Maven sam podaje moduły sobie nawzajem.',
    48: 'Przy takich zależnościach używaj co najmniej package lub verify. W fazie compile są już klasy, ale spakowanego pliku testowego jeszcze nie ma.',
    49: 'Na głównej gałęzi nadal warto budować całość. Pominięcie testów skraca czas, ale wtedy CI przestaje pilnować, czy coś się nie zepsuło.',
    50: 'Po zmianie głównego pom.xml buduj cały projekt. Rodzic nie ma kodu, ale ustala wersje bibliotek, wtyczek i samej Javy.',
    51: 'Przydatne np. do zainstalowania samego rodzica. Skrót pochodzi od „non-recursive”, czyli bez schodzenia do modułów z listy.',
    52: 'Rodzic może mieć jednak własnego rodzica, więc powstaje łańcuch. Zestaw wersji z innego źródła dołączysz jako BOM, a tych może być kilka.',
    53: 'Zmieniaj go ostrożnie i wydawaj z numerem, bo dotyczy wszystkich. Wspólny kod to osobna biblioteka, a hasła nie należą do żadnego pom.xml.',
    54: 'Dzięki temu aktualizacja jest świadoma i widać ją w Git. Usunięcie ~/.m2 pobierze jeszcze raz dokładnie tę samą, starą wersję.',
    55: 'To dobre miejsce, żeby znaleźć najwolniejszy moduł. Przy błędzie zobaczysz tam SUCCESS, FAILURE i SKIPPED dla kolejnych części.',
    56: 'Dla Mavena core to zwykła zależność. Użyj shade, katalogu lib albo wtyczki Spring Boot. W IDE działa, bo ono dodaje klasy modułów samo.',
    57: 'JAR core przerobiony na uruchamialny przestałby działać jako biblioteka: jego klasy leżałyby w innym miejscu, niż szuka ich kompilator.',
    58: 'Otwieraj w IDE główny pom.xml, a nie pojedynczy moduł. Otwarte osobno app bierze core z ~/.m2, czyli z ostatniego mvn install.',
    59: 'Rzeczy, które zmieniają się razem, powinny być razem. Różna wielkość modułów jest normalna i sama o niczym nie świadczy.',
    60: 'Nowe pole w zamówieniu zmienia wtedy jeden moduł zamiast trzech. Podział na warstwy możesz zachować wewnątrz modułu, w pakietach.',
    61: 'Dlatego JUnit często wpisuje się raz, w dependencies rodzica. Do użytkowników biblioteki zakres test nie przechodzi, więc im to nie przeszkadza.',
    62: 'Jeśli większość jej nie chce, przenieś ją w rodzicu do pluginManagement. Usunięcie z ~/.m2 nic nie da, bo Maven pobierze ją ponownie.',
    63: 'Stąd błędy typu „nie znaleziono rules.xml”. Katalog główny daje ${maven.multiModuleProjectDirectory}. Wartość liczy się w module, a nie tam, gdzie ją wpisano.',
    64: 'W wielu firmach reguły są osobną małą biblioteką, dodaną do zależności wtyczki. Kopie w modułach po kilku miesiącach różnią się od siebie.',
    65: 'Dodaj różnicę: zwykłe dependencies rodzica dostają wszyscy. Moduł nadal może wpisać własny numer, więc to ustalenie, a nie blokada.',
    66: 'W logu zobaczysz „Reactor Build Order” i „Reactor Summary”. Zbiera moduły, sprawdza, kto od kogo zależy, i pilnuje, żeby nie było koła.',
    67: 'Osobne numery mają sens, gdy moduły wydajesz niezależnie. Zwykle to wtedy osobne projekty. Wspólny numer mówi od razu, które JAR-y do siebie pasują.',
    68: 'Inaczej w opublikowanym pom.xml zostanie napis ${revision}, którego nikt nie rozwiąże. Lokalnie tego nie widać, bo tam wartość jest znana.',
    69: 'Moduł szuka wtedy starego rodzica i budowanie pada. versions:set poprawia oba miejsca naraz. Katalogi i pakiety mogą zostać bez zmian.',
    70: 'Dodatkowo klucz do podpisu powinien być tylko tam, gdzie powstaje wydanie. Przy zwykłej pracy liczy się szybka odpowiedź: działa czy nie.',
    71: 'Każda kombinacja to osobny, zwykle nieprzetestowany JAR. Różnice między klientami podawaj w ustawieniach, czytanych przy starcie programu.',
    72: 'Użytkownicy biblioteki mogą dostać inne drzewo, niż się spodziewasz. Profilu włączonego u ciebie oni nie widzą i nie wiedzą, że istnieje.',
    73: 'Reguła domyślności działa w obrębie jednego pliku, więc wynik bywa zaskakujący. Moduł z włączonym własnym profilem nie wyłącza tego z rodzica.',
    74: 'Wzorzec bez ukośnika na początku obejmuje katalogi target we wszystkich modułach. Zapis /target/ dotyczyłby tylko katalogu głównego.',
    75: 'pom.xml modułu odwołuje się do rodzica, więc bez niego biblioteki nie da się użyć. Odbiorca zobaczy „Non-resolvable parent POM”.',
    76: 'Zwykle dwa lub trzy moduły zajmują większość czasu. Dopiero gdy je znasz, wiadomo, czy pomoże -T, podział testów, czy coś zupełnie innego.',
    77: 'Zmieniona metoda może nie pasować do kodu w app. Uruchom z -amd. Testy modułu sprawdzają tylko to, co widać z jego środka.',
    78: 'Wspólną paczkę trzeba zrobić osobno, np. modułem dist z assembly. Każdy moduł jest pełnym projektem, więc ma własne wyniki i raporty.',
    79: 'Zależy od pozostałych, więc buduje się na końcu. Własnego kodu zwykle nie ma: zbiera gotowe pliki, ustawienia i skrypty.',
    80: 'Podaj tam gotowe polecenie, np. ./mvnw verify. Błąd „nie znaleziono core” nic nie mówi komuś, kto widzi projekt pierwszy raz.',
    81: 'Kolejność ustalił Maven na podstawie zależności. Po numerze widać, ile jeszcze zostało, i w którym module zaczął się dany fragment logu.',
    82: 'Zostawiony wpis w modules da błąd „Child module … does not exist”. Zależność w innym module zadziała, dopóki stara wersja leży w ~/.m2.',
    83: 'Wpisuje się nazwę katalogu, a nie artifactId. Kłopot bywa też z wielkością liter: na Windows ścieżka działa, a na Linuksie już nie.',
    84: 'W -pl możesz podać ścieżkę katalogu albo :artifactId. Różne nazwy działają, ale każdy będzie zgadywał, której użyć w poleceniu.',
    85: 'Dwukropek oznacza artifactId. Zadziała też ścieżka modules/core. Samo core nie pasuje do niczego: nie jest ani ścieżką, ani nazwą modułu.',
    86: 'Dziedziczą ją, jeśli nie wpiszą własnej. Przed wydaniem wystarczy więc usunąć SNAPSHOT w jednym miejscu i w odwołaniach do rodzica.',
    87: 'Bez numeru Maven zgłosi: version is missing. Numer wpisany w module też zadziała, ale następny moduł weźmie już pewnie inny.',
    88: 'Zmiana dotycząca obu części wymaga wtedy dwóch wydań, więc nie dziel zbyt wcześnie. Sama liczba modułów nie jest jeszcze powodem.',
    89: 'Wspólny interfejs lub trzeci moduł zwykle rozcina koło. W samej Javie dwie klasy mogą importować się nawzajem, dlatego kłopot widać dopiero teraz.',
    90: 'Tylko taki moduł widzi wszystkie potrzebne części. Core jest na dole drzewa, więc nie może używać klas z modułów, które od niego zależą.',
    91: 'Nadaj modułom różne pakiety, np. shop.core i shop.app. Każdy moduł osobno kompiluje się dobrze, więc błąd wychodzi dopiero w całym programie.',
    92: 'Moduły, od których on zależy, też muszą działać w Javie 17. Inaczej klient zobaczy UnsupportedClassVersionError z cudzej części.',
    93: 'Klasa mogła używać biblioteki wpisanej tylko w app. Mogła też wołać inne klasy z app, a wtedy powstanie koło i Maven się zatrzyma.',
    94: 'Po każdym module uruchom testy, bo jego wersja mogła się zmienić. W gotowym programie i tak działa tylko jedna, więc różnice były złudzeniem.',
    95: 'Buduje tylko to, co potrzebne, i zawsze ze świeżym core. Wejście do app przez -f oderwałoby je od reszty i sięgnęło do ~/.m2.',
    96: 'Im bliżej konkretnego uruchomienia, tym ważniejsze. Podobnie jest w Ancie, gdzie wartość z polecenia też wygrywa z tą z pliku.',
    97: 'Inne projekty dostają przez niego pasujące do siebie wersje. Rodzic narzuciłby im wszystko, a BOM tylko podpowiada numery.',
    98: 'Te trzy zasady usuwają większość kłopotów. Profil na środowisko i ciągłe install to właśnie dwa najczęstsze źródła różnych wyników.',
    99: 'Moduł widzi tylko to, co wpisał w dependencies. O kolejności decydują zależności, a rodzic zwykle nie ma ani jednej klasy.',
    100: 'Ustawienia środowiska podaje się przy starcie programu. Wchodzenie do katalogów modułów odrywa je od świeżych wersji sąsiadów.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: skąd moduł bierze drugi moduł?', t: 'Projekt ma moduły `app` i `core`. `app` używa klasy z `core`. Na liście celowo wpisaliśmy `app` jako pierwszy.\n\n1. **Budowanie z głównego katalogu.** Maven i tak zaczyna od `core`, bo `app` go potrzebuje. Kolejność wpisów nie ma znaczenia.\n2. **Budowanie z katalogu `app`.** Błąd. Maven widzi tylko ten jeden moduł i szuka `core` w `~/.m2`, a tam go nie ma.\n3. **`-pl app -am`** z głównego katalogu. Buduje `app` i to, czego on potrzebuje.\n4. **`mvn install`, a potem zmiana w `core`.** Teraz budowanie z katalogu `app` się udaje, ale używa **starej** kopii `core` z `~/.m2`. Program wypisuje 20 zamiast 30.\n\nPunkt 4 jest gorszy niż błąd, bo nic nie ostrzega. Dlatego buduj z głównego katalogu i nie używaj `install` jako lekarstwa.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>mods</groupId><artifactId>shop</artifactId><version>1.0</version>
    <packaging>pom</packaging>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <modules>
        <module>app</module>
        <module>core</module>
    </modules>
</project>
=== core/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <parent><groupId>mods</groupId><artifactId>shop</artifactId><version>1.0</version></parent>
    <artifactId>core</artifactId>
</project>
=== core/src/main/java/core/Price.java ===
package core;
public class Price { public static int cup() { return 20; } }
=== app/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <parent><groupId>mods</groupId><artifactId>shop</artifactId><version>1.0</version></parent>
    <artifactId>app</artifactId>
    <dependencies>
        <dependency><groupId>mods</groupId><artifactId>core</artifactId><version>${D}{project.version}</version></dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin><groupId>org.codehaus.mojo</groupId><artifactId>exec-maven-plugin</artifactId><version>3.5.0</version></plugin>
        </plugins>
    </build>
</project>
=== app/src/main/java/app/App.java ===
package app;
public class App { public static void main(String[] args) { System.out.println("kubek: " + core.Price.cup()); } }
=== polecenia ===
mvn package
# [INFO] Reactor Build Order:
# [INFO] shop …
# [INFO] core …
# [INFO] app …
# [INFO] BUILD SUCCESS
(cd app && mvn package)                       # błąd
# [INFO] BUILD FAILURE
mvn -q package -pl app -am
mvn -q install
(cd app && mvn -q compile exec:java -Dexec.mainClass=app.App)
# kubek: 20
sed -i 's/return 20/return 30/' core/src/main/java/core/Price.java
(cd app && mvn -q compile exec:java -Dexec.mainClass=app.App)
# kubek: 20
mvn -q package
java -cp "core/target/core-1.0.jar;app/target/app-1.0.jar" app.App
# kubek: 30`,
    grafika: { plik: 'jaki-zakres', svg: ['tabele', { title: 'Co zbuduje polecenie?', alt: 'Projekt z modułami core, app i admin, w którym app i admin używają core. Tabela pięciu poleceń pokazuje, które moduły zostaną zbudowane. Samo mvn package buduje wszystkie trzy. Opcja pl app am buduje core i app. Opcja pl core amd buduje wszystkie trzy. Opcja pl app buduje tylko app. Opcja rf app pomija core.', note: '-am idzie do tego, czego potrzebuję. -amd idzie do tych, którzy potrzebują mnie.', tables: [{ name: 'app i admin używają core', cols: ['polecenie', 'core', 'app', 'admin'], rows: [['mvn package', 'tak', 'tak', 'tak'], ['-pl app', 'nie', 'tak', 'nie'], ['-pl app -am', 'tak', 'tak', 'nie'], ['-pl core -amd', 'tak', 'tak', 'tak'], ['-rf :app', 'nie', 'tak', 'tak']], cell: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,1': 'no', '1,2': 'ok', '1,3': 'no', '2,1': 'ok', '2,2': 'ok', '2,3': 'no', '3,1': 'ok', '3,2': 'ok', '3,3': 'ok', '4,1': 'no', '4,2': 'ok', '4,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: profil do wydania i jeden JAR', t: 'Jeden moduł, dwa profile i program, który adres bazy dostaje przy starcie.\n\n1. **Profil `dev`** jest włączony domyślnie i ustawia `mode` na „robocza”.\n2. **Profil `release`** dokłada JAR ze źródłami. Na co dzień nie jest potrzebny, więc nie spowalnia pracy.\n3. **Włączenie `release` wyłącza `dev`.** `activeByDefault` działa tylko wtedy, gdy nie włączono niczego innego. Wartość `mode` znika i w pliku zostaje goły tekst `${mode}`. Naprawia to zwykła wartość w `properties`.\n4. **Literówka.** `-Prelaese` nie zatrzymuje Mavena. Na końcu logu jest ostrzeżenie, a źródeł nie ma.\n5. **Jeden JAR.** Ten sam plik uruchamiamy z dwoma adresami. Nic nie budujemy drugi raz.\n6. **Brak adresu** to od razu czytelny błąd, a nie połączenie z przypadkową bazą.\n\nProfil odpowiada na pytanie „co zbudować”. Zmienna środowiskowa odpowiada na pytanie „z czym uruchomić”.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>mods</groupId><artifactId>api</artifactId><version>1.0</version>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    <build>
        <resources>
            <resource><directory>src/main/resources</directory><filtering>true</filtering></resource>
        </resources>
    </build>
    <profiles>
        <profile>
            <id>dev</id>
            <activation><activeByDefault>true</activeByDefault></activation>
            <properties><mode>robocza</mode></properties>
        </profile>
        <profile>
            <id>release</id>
            <build>
                <plugins>
                    <plugin>
                        <groupId>org.apache.maven.plugins</groupId>
                        <artifactId>maven-source-plugin</artifactId>
                        <version>3.3.1</version>
                        <executions><execution><goals><goal>jar-no-fork</goal></goals></execution></executions>
                    </plugin>
                </plugins>
            </build>
        </profile>
    </profiles>
</project>
=== src/main/resources/app.properties ===
mode=${D}{mode}
=== src/main/java/Api.java ===
import java.util.Properties;

public class Api {
    public static void main(String[] args) throws Exception {
        Properties app = new Properties();
        try (var in = Api.class.getResourceAsStream("/app.properties")) { app.load(in); }
        String db = System.getenv("SHOP_DB");
        if (db == null) throw new IllegalStateException("Ustaw zmienna SHOP_DB");
        System.out.println("wersja " + app.getProperty("mode") + ", baza " + db);
    }
}
=== polecenia ===
mvn -q package
SHOP_DB=test-db java -cp target/api-1.0.jar Api
# wersja robocza, baza test-db
mvn -q clean verify -Prelease
ls target | grep jar
# api-1.0-sources.jar
# api-1.0.jar
SHOP_DB=test-db java -cp target/api-1.0.jar Api
# wersja ${D}{mode}, baza test-db
sed -i 's|^    <properties>|    <properties>\n        <mode>wydanie</mode>|' pom.xml
mvn clean verify -Prelaese
# [INFO] BUILD SUCCESS
# [WARNING] The requested profile "relaese" could not be activated because it does not exist.
ls target | grep jar
# api-1.0.jar
mvn -q clean verify -Prelease
SHOP_DB=test-db java -cp target/api-1.0.jar Api
# wersja wydanie, baza test-db
SHOP_DB=prod-db java -cp target/api-1.0.jar Api
# wersja wydanie, baza prod-db
java -cp target/api-1.0.jar Api                     # błąd
# Exception in thread "main" java.lang.IllegalStateException: Ustaw zmienna SHOP_DB` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„Could not find artifact …:core”.** Budujesz sam moduł. Przejdź do głównego katalogu i dodaj `-pl app -am`.\n- **Zmiana w `core` nie działa w `app`.** Używana jest stara kopia z `~/.m2`.\n- **Modułu nie ma w logu.** Brakuje go na liście `modules`.\n- **„The projects in the reactor contain a cyclic reference”.** Dwa moduły potrzebują siebie nawzajem. Wydziel wspólną część do trzeciego.\n- **Ustawienie znikło po włączeniu profilu.** Było w profilu z `activeByDefault`.\n- **Profil nic nie zmienia.** Literówka w nazwie. Przeczytaj ostrzeżenie na końcu logu.\n- **„Non-resolvable parent POM”.** Zła wersja rodzica albo złe `relativePath`.\n- **Na produkcji jest adres bazy testowej.** Adres został zaszyty w JAR przez profil.' },
];
