// 11/27 Zmiana narzędzia budowania: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Czasem trzeba zmienić narzędzie budowania w działającym projekcie. Nauczysz się robić to **małymi krokami**: spisać, co robi stare, przenieść po kolei, porównać wyniki i mieć drogę powrotu.\n\nPo tej lekcji będziesz umieć:\n\n- ustalić, co stare budowanie naprawdę robi,\n- skierować Mavena lub Gradle na stary układ katalogów,\n- porównać dwa pliki JAR i znaleźć różnicę,\n- rozpoznać, kiedy zmiana się nie opłaca.' },
    2: { t: 'Zanim napiszesz nowy plik, odpowiedz na pytania:\n\n- Które targety lub taski ktoś naprawdę uruchamia?\n- Gdzie leży kod i zasoby?\n- Jakie dokładnie **wersje** mają pliki w `lib/`?\n- Które kroki są własne, na przykład tworzenie raportu?\n- Kto korzysta z wyniku: CI, Dockerfile, serwer?\n\nNajwięcej czasu zajmują zwykle dwa punkty: ustalenie wersji bibliotek i własne kroki. `clean`, `compile` i `jar` mają gotowe odpowiedniki w każdym narzędziu.' },
    3: { t: 'Najpierw spisujesz rzeczy, potem przewozisz je pokój po pokoju. Klucze do starego mieszkania oddajesz dopiero wtedy, gdy w nowym działa woda i prąd. Przy okazji nie kupujesz nowych mebli, bo nie wiadomo, co się zgubiło.\n\nNowe meble to w tym porównaniu nowe wersje bibliotek i nowa Java. Też się przydadzą, ale po przeprowadzce.' },
    5: { t: 'Na początku nie przenoś plików. Wskaż Mavenowi stare katalogi. Dzięki temu pierwszy commit tylko dodaje `pom.xml`, a stare budowanie nadal działa obok:' },
    6: { t: 'Gradle potrafi wczytać `build.xml`. Stare targety działają wtedy obok nowych tasków, z innym początkiem nazwy. Bez tej zmiany nazw `clean` i `jar` pogryzłyby się z taskami pluginu `java`:' },
    7: { t: '1. Uruchom `gradle init` w katalogu z `pom.xml`. Powstanie szkic.\n2. Sprawdź szkic: zakresy (`provided` to `compileOnly`, `runtime` to `runtimeOnly`), wersję Javy i `useJUnitPlatform()`.\n3. Porównaj **wersje bibliotek**. Konflikty są rozwiązywane inaczej.\n4. Porównaj liczbę testów.\n5. Przenieś pluginy i profile, jeden po drugim.\n6. Popraw CI, Dockerfile i README.\n\nPluginów nie da się skopiować, bo oba narzędzia mają własne. Dla każdego zapytaj „co on daje?” i znajdź sposób na ten sam efekt.' },
    8: { t: 'Własny krok z Ant możesz na razie uruchamiać z Mavena przez `maven-antrun-plugin`. Reszta projektu korzysta już z Mavena, a trudny krok czeka na swoją kolej.\n\nTo rozwiązanie **przejściowe**. Zapisz zadanie, by potem zastąpić je zwykłym pluginem. W Gradle własny kod łatwiej przenieść od razu, do `doLast`.' },
    9: { t: '- Kilkunastoletni system w Ant, którego skryptów nikt już nie rozumie.\n- Firma ujednolica narzędzia we wszystkich zespołach. Wtedy zdarza się też droga z Gradle na Mavena.\n- Duży projekt w Mavenie próbuje skrócić budowanie.\n- Przejęty projekt ma w `lib/` 60 plików JAR bez numerów wersji.' },
    10: { t: '- Zmiana narzędzia i wersji bibliotek **naraz**. Gdy coś padnie, nie wiadomo dlaczego.\n- Zasoby, które Ant kopiował osobnym krokiem, znikają z JAR.\n- Maven pomija klasy testów o nietypowych nazwach.\n- Stare pliki w kodowaniu innym niż UTF-8 psują polskie znaki.\n- `gradle init` nie przenosi filtrowania zasobów, profili ani ustawień testów. Pomija też `maven.compiler.release` i wpisuje Javę 8, a do repozytoriów dodaje `mavenLocal()`.\n- Dwa budowania utrzymywane bez daty końca zaczynają dawać różne wyniki.' },
    11: { t: 'Ten commit zmienia narzędzie, układ katalogów, 12 bibliotek i Javę. Gdy program padnie, podejrzanych jest za dużo, a cofnąć można tylko wszystko naraz:' },
    12: { t: 'Każdy commit da się sprawdzić i cofnąć osobno. Przez jakiś czas działają oba budowania, a CI porównuje ich wyniki. Stare znika dopiero na końcu:' },
    13: { t: '**Ma sens**, gdy obecne budowanie często się psuje, blokuje aktualizację Javy albo zna je jedna osoba.\n\n**Nie ma sensu**, gdy projekt wkrótce zniknie lub zmienia się raz w roku. Wtedy wystarczy opisać, jak go zbudować.\n\nUważaj też na projekty z dużą liczbą własnych kroków: pętlami, warunkami, tworzeniem plików. Przepisanie ich może kosztować więcej, niż da nowe narzędzie. Policz je przed decyzją.' },
    14: { t: '- Zacznij od spisu, a nie od nowego pliku.\n- Zmieniaj jedną rzecz naraz: narzędzie, potem układ katalogów, potem biblioteki.\n- Porównuj listę plików, wersje bibliotek, testy i manifest.\n- Zmiana jest udana, gdy użytkownicy programu niczego nie zauważą.' },
  },
  o: {
    1: { D: 'Od przeniesienia kodu do src/main/java' },
    2: { A: 'Wziąć wersję, której używa podobny projekt w firmie', B: 'Wziąć najnowszą z Maven Central', C: 'Po dacie pliku na dysku' },
    3: { B: 'Dobrze, i tak wszystko testujemy', C: 'Dobrze, ale w tym samym commicie co pom.xml', D: 'Nie, starych wersji nie wolno zmieniać' },
    4: { A: 'Od razu przenieść pliki przez git mv', B: 'Zmienić pakiet na main.java.shop' },
    5: { C: 'Bo Maven nie widzi niezapisanych plików', D: 'Bo inaczej Git zgubi treść wszystkich przeniesionych plików' },
    6: { A: 'Porównam sumy SHA obu plików', B: 'Uruchomię oba i porównam wynik', C: 'Porównam pom.xml z build.xml' },
    7: { B: 'Maven łączy testy z jednej klasy', C: 'IDE liczy też klasy pomocnicze', D: '15 testów przekroczyło limit czasu' },
    8: { A: 'Gradle zawsze pobiera najnowszą z sieci', B: 'Maven nie czytał zależności pośrednich', D: 'Gradle pomija zakres compile' },
    9: { A: 'Usuwa z projektu pliki Ant', C: 'Zamienia build.xml na pom.xml', D: 'Porównuje pliki JAR zbudowane przez Ant i Maven' },
    10: { A: 'Tworzy build.gradle.kts z build.xml', B: 'Kopiuje zależności z Ivy', C: 'Uruchamia program ant z systemu' },
    11: { B: 'Zmienić kolejność wpisów w plugins', D: 'Ustawić overwrite = true w pluginie java' },
    12: { A: 'Zaraz po dodaniu nowego pliku', B: 'Nigdy, zostaje jako kopia zapasowa', D: 'Gdy nowe budowanie skompiluje kod' },
    13: { A: 'By CI wiedziało, którego narzędzia użyć', C: 'By zablokować zmiany w build.xml', D: 'By Maven odczytał z niego wersję' },
    14: { B: 'Kod się nie skompiluje', C: 'Biblioteki zabraknie na serwerze i program nie wystartuje' },
    15: { B: 'Nic, oba zakresy działają tak samo', C: 'Biblioteka trafi do JAR dwa razy i wydłuży start programu', D: 'Kompilator jej nie zobaczy' },
    16: { A: 'Tak, wynik jest taki sam jak z Mavena', B: 'Tak, jeśli gradle build jest zielone', D: 'Nie, trzeba jeszcze usunąć zależności' },
    17: { A: 'Dodaję go w bloku plugins z tym samym id i numerem wersji', C: 'Uruchamiam go przez ant.importBuild', D: 'Pomijam go i nic nie zapisuję' },
    18: { A: 'Plik settings.gradle.kts', B: 'Osobny moduł', C: 'Katalog wersji' },
    19: { B: 'Zapis ${…} jest dozwolony tylko w Kotlinie', C: 'Gradle podmienia tylko pliki .xml', D: 'Brakuje pluginu application' },
    20: { A: 'settings.gradle.kts z include', B: 'gradle.properties w katalogu domowym', D: 'Blok repositories' },
    21: { C: 'Katalog ~/.m2 każdego programisty', D: 'Maven Central' },
    22: { A: 'CI pobiera tylko wersje SNAPSHOT', B: 'CI używa innego pom.xml', C: 'CI nie czyta zakresu compile' },
    23: { B: 'Biblioteka zawsze trafia też do testów', C: 'Wymaga podania sumy SHA', D: 'Maven pobiera ją od nowa z repozytorium przy każdym budowaniu projektu' },
    24: { A: 'Wersję biblioteki do logów', B: 'Ustawienia czcionki w terminalu', D: 'Wersję surefire' },
    25: { A: 'Razem z nowym pom.xml, żeby było krócej', C: 'Bez commita, Git tego nie widzi', D: 'Razem z przeniesieniem plików' },
    26: { A: '5, żeby nic się nie zmieniło', B: 'Najnowszy, jaki zna JDK', C: 'Taki, jaki ma laptop programisty' },
    27: { B: 'Kopiowanie bibliotek do JAR', C: 'Opcję debug w javac', D: 'Filtrowanie zasobów' },
    28: { A: 'Nic, manifest powstanie sam', B: 'Gson jest spakowany w środku JAR, w katalogu lib', D: 'Maven sam doda ten wpis' },
    29: { A: 'Które budowanie jest szybsze', C: 'Czy oba kończą się na zielono', D: 'Czy oba mają tę samą nazwę JAR' },
    30: { A: 'Co najmniej rok, dla pewności', B: 'Dopóki istnieje projekt', C: 'Do pierwszego błędu w nowym' },
    31: { B: 'Tak, kod musiał się zmienić', C: 'Tak, trzeba wrócić do starego', D: 'Nie, suma zależy tylko od nazwy' },
    32: { A: 'Kroki z <script>', B: 'Własne <macrodef>', D: 'Pętle z ant-contrib' },
    33: { A: 'Przepisać go do pom.xml bez zmian, razem z adresem serwera', C: 'Usunąć, bo wdrożenie to nie budowanie', D: 'Zostawić na stałe w antrun' },
    34: { A: 'Przenoszę do properties w pom.xml', B: 'Zostawiam, plik i tak zniknie', C: 'Usuwam linię w nowym commicie' },
    35: { B: 'Wszystkie 40, żeby niczego nie zgubić', C: 'Tylko clean i jar', D: 'Te 6, a resztę usuwam bez pytania' },
    36: { A: 'Uruchomić ant -p na CI', B: 'Sprawdzić default w build.xml', D: 'Usunąć je i czekać na zgłoszenia' },
    37: { A: 'Od razu całość na głównej gałęzi, bez wcześniejszej próby', C: 'Po jednym module na kwartał', D: 'Każdy zespół kiedy chce' },
    38: { A: 'Kończę, bo próba jest już zrobiona', B: 'Wdrażam tylko w kilku modułach', C: 'Szukam innego powodu zmiany' },
    39: { B: '2.2, bo tak nazywa się plik', C: 'Najnowszej 2.x' },
    40: { A: 'Zawsze ta z wyższym numerem', B: 'Obie, Java łączy ich klasy', D: 'Ta, którą dodano później' },
    41: { A: 'Ant bierze zawsze najnowszą', C: 'fileset pomija powtórzone klasy', D: 'Ant czyta kolejność bibliotek z manifestu programu' },
    42: { A: 'JAR zbudowano przed testami', B: 'Zależności testowe mają zakres compile', C: 'Brakuje wpisu testSourceDirectory' },
    43: { B: 'Dodać je do excludes w javac', C: 'Przenieść je do nowego pakietu test i otworzyć metody przez public', D: 'Przenieść je do src/test/resources' },
    44: { A: 'Zależność ma zły zakres', B: 'Trzeba dodać src/test/java do sourceDirectory', D: 'Test trzeba oznaczyć @Disabled' },
    45: { A: 'Opisem commita', C: 'Po pierwszych pytaniach', D: 'Linkiem do dokumentacji Mavena' },
    46: { A: 'Instalacja nowszego IDE', B: 'Przywrócenie build.xml obok nowego pliku budowania', C: 'Uruchomienie ant clean' },
    47: { B: 'Dodać target do .dockerignore', C: 'Kopiować plik przez docker cp', D: 'Dodać COPY . . w całym projekcie' },
    48: { A: 'Tylko autor build.xml', B: 'Nikt, nazwa i miejsce JAR to wewnętrzna sprawa zespołu', D: 'Tylko użytkownicy Mavena' },
    49: { A: 'Z gradle init --type pom', C: 'Z gradle dependencies', D: 'Z pliku .module' },
    50: { A: 'Wkleić kod Kotlin do pom.xml, w nowym znaczniku task w sekcji build', B: 'Zapisać go w properties', C: 'Dodać go jako profil' },
    51: { B: 'Nic, Maven czyta katalog lib', C: 'Maven pobiera wszystko od nowa, więc Internet jest potrzebny przy każdym budowaniu', D: 'Internet jest potrzebny programowi do działania' },
    52: { A: 'Katalog lib z samymi bibliotekami programu', B: 'Kopię strony Maven Central', D: 'Nowszą wersję Javy' },
    53: { A: 'Nowy plik jest krótszy od build.xml', C: 'CI jest zielone', D: 'Minął miesiąc i nikt w zespole nie zadał żadnego pytania' },
    54: { A: 'Przy pierwszym wydaniu', B: 'Po usunięciu build.xml', C: 'Gdy odbiorca zapyta o raport' },
    55: { B: 'ant -p i lista targetów', C: 'Porównanie build.xml z pom.xml', D: 'git log dla build.xml' },
    56: { A: 'Tak, i tak zmieniamy wiele plików', B: 'Tak, w tym samym commicie co pom.xml', D: 'Nie, bo formatowanie zmieni JAR' },
    57: { A: 'Wstrzymać prace do końca zmiany', C: 'Jedna długa gałąź, łączona na końcu', D: 'Kopia projektu w nowym repozytorium' },
    58: { A: 'Git psuje pliki binarne', B: 'Maven nie pozwala na katalog lib', C: 'JAR w Git nie trafiają na CI' },
    59: { B: 'Maven kopiuje biblioteki do .git', C: 'Trzeba usunąć też ~/.m2', D: 'Plik .gitignore jest niepełny' },
    60: { A: 'Nazwa katalogu z wynikiem', B: 'Wersja narzędzia', D: 'Nazwy tasków' },
    61: { A: 'Nikogo, Gson nadal będzie pobierany', C: 'Tylko projekty w Gradle, bo Maven nie czyta zakresów z POM', D: 'Tylko testy biblioteki' },
    62: { A: 'Autor zmiany, resztę ma opis', B: 'Nikt, wystarczy zielone CI', C: 'Osoba od CI' },
    63: { B: 'Poprawiam pom.xml i od razu wdrażam na serwer kolejny nowy JAR', C: 'Przywracam build.xml i usuwam pom.xml', D: 'Zwiększam pamięć serwera' },
    64: { A: 'porównaniem rozmiaru ze starym', B: 'na jednym z serwerów produkcji', D: 'testami jednostkowymi' },
    65: { A: 'resources z excludes', C: 'properties w settings.xml', D: 'maven-jar-plugin' },
    66: { A: 'Plik miał złe kodowanie UTF-8', B: 'Maven zmniejsza obrazy w JAR', C: 'JAR nie obsługuje plików PNG' },
    67: { B: 'delete po zbudowaniu JAR', C: 'includes z *.bak', D: 'Wpis w .gitignore' },
    68: { A: 'Zachować to przez testFailureIgnore ustawione w pom.xml', B: 'Uruchamiać testy tylko lokalnie', D: 'Dodać -DskipTests na CI' },
    69: { A: 'Nigdy, to niezależne sprawy', C: 'Zawsze, nowe narzędzie wymaga nowej Javy', D: 'Gdy kod używa starej składni' },
    70: { A: 'Obie naraz, bo jest jedno testowanie', B: 'Kolejność i odstęp nie mają znaczenia', C: 'Obie w osobnych commitach, jedno wdrożenie' },
    71: { B: 'Przejść na Mavena, bo to standard', C: 'Zrobić próbę w Gradle', D: 'Przestać go budować na CI' },
    72: { A: 'Komentarz w build.xml', B: 'Osoba, która zna projekt', D: 'Ostatni log z CI' },
    73: { A: 'Gradle zgłosi błąd przy budowaniu', C: 'Porównam oba pliki build linia po linii w edytorze tekstu', D: 'Porównam rozmiar JAR' },
    74: { A: 'Nic, Gradle też zapisuje do ~/.m2', B: 'Dodać pom.xml obok build.gradle.kts', C: 'Zmienić na gradle build' },
    75: { B: 'Mały projekt nie potrzebuje porównań', C: 'Duży projekt przejdzie potem automatycznie', D: 'Małe projekty budują się najwolniej' },
    76: { A: 'Kopiując JAR do katalogu lib', B: 'Nie mogą, dopóki B nie przejdzie', D: 'Przez katalog target na wspólnym dysku' },
    77: { A: 'Porównanie rozmiaru obu WAR', C: 'Uruchomienie obu i porównanie logów', D: 'gradle dependencies na starym projekcie' },
    78: { A: 'To zależności testowe', B: 'To biblioteki samego Mavena', C: 'Każda biblioteka jest w dwóch wersjach' },
    79: { B: 'Nowszej grupy, bo jest aktualna', C: 'Obu grup, dla pewności', D: 'Zostawiam JAR w lib' },
    80: { A: 'Nic, jakarta to nowa nazwa tych samych klas', B: 'Serwer dodał drugą wersję', D: 'Gradle zawsze dodaje oba pakiety' },
    81: { A: 'Nie, nie znają formatu Ant', C: 'Tak, jeśli nowy plik się kompiluje i testy są zielone', D: 'Tak, ale tylko na Gradle' },
    82: { A: 'Licencja nowego narzędzia', B: 'Pisanie nowego pliku budowania', C: 'Pobieranie bibliotek' },
    83: { B: 'Jeden, w którym jest nowy build, układ katalogów i nowe wersje bibliotek', C: 'Po jednym na każdą bibliotekę', D: 'Kod osobno, a cała reszta razem' },
    84: { A: 'Czy pom.xml nie jest za długi', B: 'Czy sprawdzono je dopiero po clean', D: 'Czy finalName w nowym pliku jest dokładnie taki sam jak nazwa JAR z Ant' },
    85: { A: 'gradle/wrapper/', C: 'gradlew i gradlew.bat', D: 'settings.gradle.kts' },
    86: { A: 'Zostawić, przydadzą się do powrotu', B: 'Dodać je do .gitignore', C: 'Skierować mvnw na Gradle' },
    87: { B: 'nowe obok → usunięcie → porównanie', C: 'spis → usunięcie starego → nowe → wdrożenie → porównanie', D: 'nowe → wdrożenie → spis → porównanie' },
    88: { A: 'gradle init, a potem usunięcie build.xml', B: 'Nowy pom.xml i sprawdzenie, czy się kompiluje' },
    89: { A: 'Nauka zapisu Kotlin', C: 'Instalacja Gradle na CI', D: 'Przeniesienie kodu Javy do zupełnie innego układu katalogów' },
    90: { A: 'Gdy obecne narzędzie jest stare', B: 'Gdy projekt ma dużo testów', C: 'Gdy ktoś w zespole woli obecne' },
    91: { B: 'Kolejność plików w JAR', C: 'Wersję wrappera', D: 'Liczbę testów' },
    92: { A: 'W pom.xml, w sekcji modules', B: 'W manifeście JAR', D: 'W ustawieniach surefire' },
    93: { A: 'Nie da się, trzeba wybrać jedną', C: 'Budować oba na Javie 8', D: 'Uruchomić Ant na Javie 25 z source="8"' },
    94: { A: 'Dłuższego opisu tasków w komentarzach build.gradle.kts', B: 'Nagrania ze spotkania', C: 'Tagu w Git' },
    95: { B: 'git log -1', C: 'git tag --list', D: 'git status' },
    96: { A: 'Tak, jeśli są zielone w obu narzędziach', B: 'Tak, jeśli pokrycie nie spadło', D: 'Nie, bo Maven uruchamia je inaczej niż Ant' },
    97: { A: 'Poprawiam różnice i zostawiam oba', C: 'Usuwam stare bez porównania', D: 'Wyłączam zadanie, które porównuje' },
    98: { A: 'nowe budowanie jest zielone i szybsze', B: 'minął tydzień bez zgłoszeń, a nowe budowanie na CI jest cały czas zielone', C: 'nowy plik przejrzały dwie osoby' },
    100: { A: 'Jeden duży krok kończy sprawę szybciej niż kilka małych', B: 'Gdy nowy plik działa, stary można usunąć', D: 'Przy okazji warto odświeżyć biblioteki' },
  },
  w: {
    1: 'Bez spisu łatwo zgubić mały krok, np. kopiowanie pliku z ustawieniami. Taki brak nie zatrzyma budowania, tylko program na serwerze. Przenoszenie kodu i nowe wersje zostaw na później.',
    2: 'Gdy tam nic nie ma, porównaj sumę SHA-1 z Maven Central. Data pliku mówi tylko, kiedy ktoś go skopiował. Zła wersja zwykle się skompiluje, a padnie dopiero w działaniu.',
    3: 'Gdy program padnie, musisz wiedzieć, czy winne jest narzędzie, czy biblioteka. Testy pokażą, że coś jest źle, ale nie co. Po zmianie narzędzia te 12 numerów podniesiesz łatwiej, każdy osobno.',
    4: 'Pliki przeniesiesz później, w osobnym commicie, gdy nowe budowanie już działa. Od razu przeniesione zepsułyby stary build.xml, a on jest potrzebny do porównań. Pakiet zależy od katalogu shop, więc się nie zmienia.',
    5: 'Git rozpoznaje przeniesienie, gdy treść się nie zmieniła. Historię pokaże git log --follow. Gdy razem z przeniesieniem zmienisz kod, Git może uznać plik za nowy i autorzy linii znikną z widoku.',
    6: 'Najczęściej brakuje zasobu, który Ant kopiował osobnym krokiem. Listy wystarczy posortować i porównać. Suma SHA powie tylko, że pliki się różnią, a uruchomienie nie trafi na każde brakujące miejsce.',
    7: 'Domyślnie szuka m.in. *Test i *Tests. Zmień nazwy albo dodaj includes. Maven nie ostrzega o pominiętych klasach, więc porównanie liczby testów to jedyny sposób, by to zauważyć.',
    8: 'Maven bierze najbliższą, Gradle najnowszą. Porównaj pełne listy, zanim wydasz program. Oba czytają te same wpisy, a wynik jest inny. Starszą wersję możesz na razie utrzymać przez strictly.',
    9: 'To most. Zapisz zadanie, by go później usunąć. Niczego nie przepisuje: uruchamia fragment Ant w wybranej fazie. Dzięki temu jeden trudny krok nie zatrzymuje całej zmiany.',
    10: 'Możesz przenosić po jednym kroku, a reszta nadal działa. Ant nie musi być zainstalowany, bo Gradle ma go w sobie. Pliku build.xml nie zamienia: nowe taski piszesz samodzielnie.',
    11: 'importBuild przyjmuje funkcję, która zmienia nazwy. Plugin java tworzy clean i jar, a dwa taski nie mogą nazywać się tak samo. Przy okazji nazwa old-jar od razu mówi, które budowanie uruchamiasz.',
    12: 'Zostaje w historii Git, więc zawsze można go odzyskać. Sama kompilacja nie wystarczy, bo nie pokazuje braków w JAR. Zbyt długo też nie warto: ktoś doda bibliotekę tylko w jednym miejscu.',
    13: 'git diff tag..HEAD pokaże też wszystko, co zmieniono po drodze. Tag to nazwa jednego commita, łatwiejsza do zapamiętania niż jego numer. Niczego nie blokuje i na budowanie nie wpływa.',
    14: 'Właściwy jest compileOnly, a w pluginie war providedCompile. Kod się skompiluje i WAR powstanie, więc błąd wyjdzie dopiero na serwerze. Zobaczysz go wcześniej, gdy porównasz WEB-INF/lib.',
    15: 'To dokładnie odwrotny zakres: compileOnly jest przy kompilacji, a nie w działaniu. Użyj runtimeOnly. Budowanie będzie zielone, a brak sterownika zobaczysz przy pierwszym połączeniu z bazą.',
    16: 'Przenosi podstawowe zależności. Pluginy, profile i filtrowanie trzeba dopisać, a wersję Javy i wybór JUnit 5 sprawdzić. Zielone budowanie nie powie o wszystkim, dlatego porównuj JAR i listę testów.',
    17: 'Pluginów nie da się używać zamiennie. Liczy się efekt, a nie nazwa. Czasem okaże się, że nikt go już nie potrzebuje. Wtedy to zapisz, żeby za pół roku nikt nie szukał zgubionego kroku.',
    18: 'Np. providers.gradleProperty("prod").isPresent. Często lepiej przenieść takie ustawienia poza JAR. Uwaga na polecenia: gradle -Pprod nie włączy profilu, tylko ustawi właściwość o tej nazwie.',
    19: 'W Mavenie robiło to filtering. W Gradle użyj expand lub filter w processResources. Budowanie kończy się sukcesem, a w pliku zostaje sam zapis ${project.version}, więc zajrzyj do gotowego JAR.',
    20: 'Wspólne ustawienia pluginów przenieś do własnego pluginu w buildSrc. settings.gradle.kts odpowiada sekcji modules, a nie wersjom. BOM z Mavena możesz użyć bez zmian przez platform.',
    21: 'Na próbę wystarczy install:install-file, ale działa ono tylko na jednym komputerze. Maven Central jest publiczny, więc kodu firmy tam nie wysyłaj. W repozytorium widać wersję i kto ją wydał.',
    22: 'Wyślij ją do firmowego repozytorium przez deploy:deploy-file. U ciebie wszystko działa, bo Maven najpierw zagląda do ~/.m2. CI ma własny, pusty katalog i nie wie o twoim pliku.',
    23: 'Biblioteka nie trafi też sama do gotowego pakietu, więc program padnie po wdrożeniu. Ten zakres zakłada, że plik już jest na komputerze. Lepiej wysłać go raz do firmowego repozytorium.',
    24: 'Stary build mógł mieć encoding="ISO-8859-2". Zamień pliki na UTF-8 przed zmianą narzędzia. Kompilator czyta te same bajty według innej tabeli znaków, więc zamiast „ż” wychodzi coś obcego.',
    25: 'Taki commit zmienia dużo linii, ale nie zmienia działania. Łatwo go sprawdzić osobno. Połączony z przeniesieniem plików utrudni Git rozpoznanie, że to nadal te same pliki.',
    26: 'Nowe JDK nie obsługują już tak starych wersji. Sprawdź, na czym program naprawdę działa: java -version na serwerze. Zbyt wysoki numer da tam UnsupportedClassVersionError.',
    27: 'W Mavenie ustawia to maven-jar-plugin, w Gradle tasks.jar { manifest { … } }. Dane z sekcji manifest w Ant nie przenoszą się same. Rozpakuj oba JAR i porównaj pliki MANIFEST.MF.',
    28: 'Nowe budowanie musi dać taki sam układ plików albo jeden duży JAR. Maven i Gradle nie dodają tego wpisu bez polecenia. Bez niego java -jar nie znajdzie Gson, nawet gdy plik leży obok.',
    29: 'Porównuj listę plików w JAR, wersje bibliotek i liczbę testów. Dwa zielone wyniki mówią tylko, że oba się skończyły, a nie że zrobiły to samo. Czas porównasz osobno, na końcu.',
    30: 'Inaczej ktoś doda bibliotekę tylko w jednym miejscu i wyniki się rozjadą. Zwykle wystarczą dwa, trzy tygodnie i co najmniej jedno wdrożenie. Datę wpisz do zadania, żeby ktoś jej pilnował.',
    31: 'Możesz porównać osobno pliki .class. Muszą powstać z tymi samymi opcjami javac. Suma liczona jest z całego archiwum, więc zmieni ją nawet data w środku. Ważna jest zawartość.',
    32: 'Maven i Gradle mają je gotowe, więc często nie trzeba nic pisać. Najwięcej czasu zajmą własne kroki. Policz je na początku, bo to one decydują, ile naprawdę potrwa zmiana.',
    33: 'Budowanie i wdrożenie to osobne sprawy. Zmiana jest okazją, by je rozdzielić. Nie usuwaj go bez pytania: ktoś może uruchamiać go ręcznie raz na kwartał i nikt o tym nie pamięta.',
    34: 'Stare hasło zostało w historii Git, więc trzeba je unieważnić. Usunięcie linii ani całego pliku tego nie zmieni. Nowe podawaj przez zmienną na CI, wtedy nie trafi do żadnego pliku.',
    35: 'Zapytaj zespół i sprawdź CI oraz skrypty, zanim uznasz target za zbędny. Przeniesienie wszystkich 40 to tygodnie pracy nad czymś, czego nikt nie używa. Usunięcie bez pytania bywa równie kosztowne.',
    36: 'Zajrzyj też do crona na serwerze i do dokumentacji. ant -p pokaże wszystkie targety z opisem, ale nie powie, kto ich używa. default to tylko ten, który rusza bez podania nazwy.',
    37: 'Mieszany układ modułów w dwóch narzędziach jest uciążliwy, więc skróć ten okres do minimum. Próba na kopii pokaże wszystkie problemy, zanim dotkną zespołu. Główna gałąź cały czas działa.',
    38: 'Próba, która kończy się decyzją „nie”, też jest udana. Oszczędziła trzy tygodnie. Zapis przyda się za rok, gdy ktoś zaproponuje to samo: wystarczy sprawdzić, czy liczby się zmieniły.',
    39: 'Nazwę pliku ktoś mógł zmienić. Wierz zawartości i sumie kontrolnej. Wpisanie 2.2 cofnęłoby bibliotekę o kilka lat i program mógłby nie znaleźć metod, których dziś używa.',
    40: 'Uruchom program z -verbose:class i zobacz, skąd ładowane są klasy. Java bierze pierwszą znalezioną i dalej nie szuka. W nowym budowaniu wpisz właśnie tę wersję, a nie wyższą z nazwy.',
    41: 'Na innym systemie kolejność może być inna, więc ten sam projekt działa różnie na laptopie i na serwerze. Maven i Gradle wybierają jedną wersję i wypisują ją w drzewie zależności.',
    42: 'W płaskim src testy mogły leżeć razem z kodem. Rozdziel je na dwa katalogi. Przez taki błąd program potrzebuje też JUnit, bo klasy testów go używają, i niepotrzebnie rośnie.',
    43: 'Ten sam pakiet zachowa dostęp do metod bez słowa public. Zmiana pakietu wymagałaby otwierania metod dla wszystkich. src/test/resources jest na pliki z danymi: klas z tego katalogu nikt nie skompiluje.',
    44: 'Ant tego nie wykrywał, bo wszystko kompilował razem. Zwykle to klasa pomocnicza, którą trzeba przenieść do src/main. Dodanie testów do kodu programu ukryłoby problem i powiększyło JAR.',
    45: 'Wystarczy tabela „dawniej, teraz” i osoba, którą można zapytać. Bez tego każdy odkrywa nowe polecenia sam i dziesięć osób traci po godzinie. Opisu commita większość nie przeczyta.',
    46: 'Stare pliki IDE wskazują dawne katalogi i biblioteki z lib. Po imporcie IDE czyta wszystko z pom.xml lub pliku Gradle. Jeśli to nie pomoże, usuń .idea i otwórz projekt od nowa.',
    47: 'finalName pozwala na początek zachować starą nazwę pliku. Katalog i tak będzie inny, więc linię COPY trzeba poprawić. COPY . . włożyłoby do obrazu cały projekt, razem z historią Git.',
    48: 'Zapytaj, zanim zmienisz nazwę lub miejsce pliku. Skrypt wdrożenia może szukać app.jar w katalogu out od dziesięciu lat. O takich miejscach zespół często dowiaduje się dopiero z awarii.',
    49: 'Taki POM jest dla użytkowników biblioteki, więc implementation ma w nim zakres runtime. Trzeba go poprawić. gradle init działa tylko w drugą stronę: z pom.xml robi pliki Gradle.',
    50: 'To najdroższa część tej drogi. Policz takie taski przed decyzją. W pom.xml nie ma miejsca na dowolny kod, więc 80 linii zamienia się w osobny projekt, który trzeba utrzymywać.',
    51: 'W sieci bez dostępu na zewnątrz przygotuj firmowe repozytorium. Po pierwszym budowaniu Maven bierze pliki z ~/.m2 i może działać z opcją -o. Sam program Internetu do działania nie potrzebuje.',
    52: 'Pluginy też są pobierane. Łatwo o tym zapomnieć, bo w katalogu lib nigdy ich nie było. Próbę zrób na maszynie z pustym ~/.m2, inaczej brak czegoś zauważysz dopiero na miejscu.',
    53: 'Wróć do liczby zapisanej na początku i porównaj. Zielone CI i krótszy plik to miłe dodatki, ale nie po to robiono zmianę. Brak pytań może też znaczyć, że nikt jeszcze niczego nie zauważył.',
    54: 'Uruchom stare budowanie w pustym katalogu i zapisz listę wszystkich nowych plików. Raport będzie na niej, nawet gdy nikt o nim nie wspomniał. Po usunięciu build.xml odtworzenie zajmie dużo więcej.',
    55: 'Nowe, nieznane Git pliki to właśnie wyniki. Uwaga na wpisy w .gitignore: dodaj --ignored. Lista targetów mówi, co można uruchomić, a nie co naprawdę powstaje na dysku.',
    56: 'Im mniejsza zmiana, tym łatwiej znaleźć przyczynę błędu. Poprawki stylu zmienią setki plików i ukryją te kilka ważnych linii. Zrób je potem, w osobnym commicie tylko z formatowaniem.',
    57: 'Przeniesienie plików ustal na spokojny dzień i zrób szybko. Długa gałąź po miesiącu zderzy się z każdą zmianą innych osób. Pierwsze kroki tylko dodają pliki, więc nikomu nie przeszkadzają.',
    58: 'Repozytorium też rośnie z każdą podmianą. Po zmianie opis w pliku wystarczy. Git przechowa JAR poprawnie, ale nie powie, skąd jest i czego potrzebuje, a przy luce nikt nie sprawdzi wersji.',
    59: 'Czyszczenie historii to osobna, ryzykowna operacja: zmienia numery wszystkich commitów i każdy musi pobrać projekt od nowa. Zwykle nie jest potrzebne. Nowe pliki JAR już nie dochodzą.',
    60: 'Inaczej użytkownikom przestanie się kompilować program, choć kod się nie zmienił. Porównaj stary i nowy POM, zanim cokolwiek wyślesz. Nazwy tasków i katalogów widzi tylko twój zespół.',
    61: 'Jeśli Gson jest częścią publicznych metod, użyj api. Porównuj POM przed wydaniem i po zmianie. Biblioteka nadal się pobierze, ale kompilator użytkownika już jej nie zobaczy.',
    62: 'Inaczej wrócisz do sytuacji, z której chcieliście wyjść. Dobrze działa zasada: każdy krok robi inna osoba, a autor tylko pomaga. Opis jest potrzebny, ale nie zastąpi doświadczenia.',
    63: 'Dlatego na początku trzymaj gotowe oba wyniki. Użytkownicy odzyskują działający program w minutę, a ty szukasz błędu bez pośpiechu. pom.xml może zostać: wraca tylko plik na serwerze.',
    64: 'Część różnic, np. brak zasobu, wychodzi dopiero po uruchomieniu. Testy jednostkowe działają na osobnych klasach, a nie na gotowym pliku, więc złego manifestu nie zauważą.',
    65: 'Domyślnie działa zapis ${…}. Dla @…@ ustaw delimiters albo zmień pliki. Bez włączonego filtering Maven kopiuje zasoby bez zmian i w programie zostanie sam napis @VERSION@.',
    66: 'Filtruj tylko wybrane pliki tekstowe. Obrazy trzymaj w osobnym wpisie resource. Przy podmianie plik jest czytany jako tekst i zapisywany od nowa, więc zmieniają się bajty, które tekstem nie są.',
    67: 'Najlepiej też usunąć pliki .bak z projektu, bo historię trzyma Git. Samo .gitignore nie pomoże: narzędzie budowania na nie nie patrzy i skopiuje wszystko, co leży na dysku.',
    68: 'Maven zatrzyma się na błędach i dobrze. Ustal listę znanych problemów. testFailureIgnore zachowałby stary stan: czerwone testy i zielony wynik, któremu nikt nie może ufać.',
    69: 'Najpierw zmień narzędzie na obecnej Javie, a potem podnieś Javę. Stara składnia w kodzie zwykle nadal się kompiluje. Problemem bywają zadania i pluginy, które zaglądają do środka Javy.',
    70: 'Między nimi zobaczysz, czy pierwsza jest stabilna. Osobne commity z jednym wdrożeniem nie wystarczą: gdy serwer zgłosi błąd, nadal nie wiadomo, która zmiana go wywołała.',
    71: 'Koszt nie zdąży się zwrócić. Opis i działający obraz Dockera wystarczą na ten czas. CI zostaw włączone, bo przez pół roku może jeszcze być potrzebna pilna poprawka.',
    72: 'Obraz Dockera z właściwą Javą i Ant zachowa także środowisko. Polecenie z README uruchom na czystym komputerze, bo dopiero wtedy wiesz, że opis jest pełny. Osoba może zmienić pracę.',
    73: 'Sprawdź argLine, includes, właściwości i pamięć testów. Gradle nie zgłosi braku, bo nie wie, że coś było. Porównanie plików build też myli: te same rzeczy nazywają się w nich inaczej.',
    74: 'Lepiej, by projekty pobierały gotową wersję z repozytorium, niż budowały ją same. Gradle domyślnie nie zapisuje do ~/.m2, więc te pięć projektów po cichu użyłoby starego pliku.',
    75: 'Z małego projektu powstanie szablon: CI, wspólny plugin i instrukcja. Następne pójdą szybciej, ale nie same: każdy ma własne kroki. Porównania rób zawsze, także przy najmniejszym.',
    76: 'Format repozytorium jest wspólny, więc narzędzie drugiego zespołu nie ma znaczenia. Każdy może przejść w swoim tempie. Kopiowanie JAR do lib cofnęłoby was do kłopotów z czasów Ant.',
    77: 'Szukaj trzech rodzajów różnic: brak, nadmiar i inna wersja. Każda ma inną przyczynę: zły zakres, zależności pośrednie albo konflikt. Rozmiar pliku powie tylko, że coś się zmieniło.',
    78: 'Ktoś dawniej skopiował tylko część. Sprawdź je i wyklucz zbędne. Program działał, bo nie używał tamtych klas. Nadmiar zwykle nie szkodzi, ale może przynieść np. drugi system logów.',
    79: 'Zmianę grupy i wersji zrób później, bo może oznaczać inne pakiety. Teraz celem jest dokładnie ten sam program. Zgodność potwierdzisz sumą SHA-1 pliku z lib i pliku z repozytorium.',
    80: 'To różne pakiety, choć klasy nazywają się tak samo. Wróć do starej wersji i zaplanuj przejście na Jakarta osobno. Serwer obsłuży tylko jeden z nich, więc część programu przestanie odpowiadać.',
    81: 'Nie wklejaj haseł ani adresów wewnętrznych. O zgodności decyduje porównanie JAR, a nie wygląd pliku. Szkic może wyglądać dobrze i pominąć jeden zasób albo wpis w manifeście.',
    82: 'Sam plik budowania powstaje szybko. Reszta zajmuje więcej. Dlatego w planie wypisz każde miejsce, w którym pada stare polecenie: CI, Dockerfile, README, skrypty i instrukcję dla nowych osób.',
    83: 'Każdy z nich działa i można go cofnąć. Kto sprawdza zmianę, czyta kilkadziesiąt linii, a nie kilka tysięcy. Jeden duży Pull Request zwykle zostaje zatwierdzony bez czytania.',
    84: 'Porównuj tę samą pracę. Dodatkowe kontrole to często zysk, a nie strata. Zmierz też drugie uruchomienie, bo pierwsze pobiera biblioteki. Dopiero potem szukaj, co przyspieszyć.',
    85: 'Pliki wrappera mają zostać w Git, bo dzięki nim każdy buduje tą samą wersją. Wpis target/ możesz usunąć na końcu, gdy nikt już nie wraca do starych gałęzi.',
    86: 'Nieużywany plik wygląda na używany: ktoś uruchomi ./mvnw i dostanie dziwny błąd. Historia Git i tak go pamięta, więc do powrotu nie jest potrzebny w bieżącej wersji.',
    87: 'W każdej chwili przed ostatnim krokiem możesz wrócić. Usunięcie przed porównaniem zabiera wzór, z którym można sprawdzić nowy wynik. Dlatego stoi zawsze na końcu.',
    88: 'Podaj przykład różnicy, którą wykryje porównanie, np. brak pliku z ustawieniami. Sama kompilacja nowego pom.xml niczego nie dowodzi. Dodaj, że biblioteki i Javę podnosisz dopiero potem.',
    89: 'Zapis poznasz w kilka dni. Ciche różnice w działaniu są groźniejsze, bo budowanie jest zielone, a program zachowuje się inaczej. Układ katalogów jest taki sam, więc kodu nie trzeba przenosić.',
    90: 'Dobrze też powiedzieć, co zrobisz zamiast tego: opis, równoległe testy, cache. Wiek narzędzia nie jest argumentem. Takie zdanie pokazuje, że umiesz odmówić z podaniem powodu.',
    91: 'Stary skrypt mógł ustawiać -Xmx lub inne opcje, których nowy nie ma. JAR jest ten sam, więc różnica musi być poza nim. Porównaj też wersję Javy, której używa każdy ze skryptów.',
    92: 'Spis obejmuje nie tylko budowanie, ale też uruchamianie i wdrażanie. Opcji -D nie ma w JAR, więc porównanie plików jej nie pokaże. Bez niej program ruszy z ustawieniami domyślnymi.',
    93: 'Ustaw release tak, by oba wyniki działały na tej samej Javie serwera. Setup-java na CI przyjmie dwie różne wersje. Stare zadania Ant na nowej Javie często się nie uruchomią.',
    94: 'Wystarczy pół strony w repozytorium: problem, możliwości, wybór, skutki. Taki zapis nazywa się ADR. Tag mówi, kiedy zmieniono, a plik build jak, ale żaden nie powie dlaczego.',
    95: 'Jeśli na liście jest dużo plików .java, zmiana objęła za dużo. git status pokaże tylko to, czego jeszcze nie zapisano, a git log -1 jeden ostatni commit.',
    96: 'Uruchom też gotowy JAR poza projektem. Wyjdą braki w manifeście i zasobach. Testy korzystają z katalogu z klasami i osobnych bibliotek, więc są zielone nawet przy źle zbudowanym pliku.',
    97: 'Najdroższy jest stan pomiędzy. Trzeba go zakończyć w jedną lub drugą stronę. Wycofanie się to nie porażka. Wyłączenie porównań tylko ukryje, że zespół wydaje dwa różne programy.',
    98: 'Zapisz ją w zadaniu i odhaczaj na podstawie poleceń. „Nikt nie zgłosił” to brak wiadomości, a nie dowód. Raport tworzony raz w miesiącu może po prostu jeszcze nie był potrzebny.',
    99: 'Służy do tego sourceDirectory. Pliki przeniesiesz później. gradle init daje tylko szkic, biblioteki podnosi się osobno, a build.xml znika jako ostatni, bo jest wzorem do porównań.',
    100: 'Te same zasady działają przy zmianie bazy danych, frameworka czy wersji Javy. Duży krok wygląda na szybszy, dopóki wszystko działa. Przy pierwszym błędzie nie wiadomo, od czego zacząć.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: nowy JAR działa prawie tak samo', t: 'Stary projekt w Ant ma kod i plik `config.properties` w jednym katalogu `src`. Dodajemy `pom.xml` obok i porównujemy wyniki.\n\n1. **Oba budowania są zielone.** Oba tworzą plik JAR.\n2. **Nowy program pada.** Nie ma w nim `config.properties`. Maven z katalogu kodu bierze tylko pliki `.java`.\n3. **`diff` na listach plików** pokazuje brak od razu, bez uruchamiania.\n4. **Dopisujemy `resources`** ze starym katalogiem i wykluczamy pliki `.java`. Gdyby tego zabrakło, kod źródłowy trafiłby do JAR-a.\n5. **Ostatnia różnica** to klasa startowa. `java -jar` działa ze starym plikiem, a z nowym nie. Lista plików tego nie pokaże, bo różni się treść manifestu.\n\nPorównuj więc trzy rzeczy: listę plików, manifest i działanie.', k: String.raw`=== src/shop/App.java ===
package shop;
import java.util.Properties;
public class App {
    public static void main(String[] args) throws Exception {
        Properties config = new Properties();
        config.load(App.class.getResourceAsStream("/config.properties"));
        System.out.println("Sklep " + config.getProperty("name"));
    }
}
=== src/config.properties ===
name=Kubki
=== build.xml ===
<project default="jar">
    <target name="jar">
        <mkdir dir="out/classes"/>
        <javac srcdir="src" destdir="out/classes" includeantruntime="false"/>
        <copy todir="out/classes"><fileset dir="src" excludes="**/*.java"/></copy>
        <jar destfile="out/app.jar" basedir="out/classes">
            <manifest><attribute name="Main-Class" value="shop.App"/></manifest>
        </jar>
    </target>
</project>
=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId><artifactId>app</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <build>
        <sourceDirectory>src</sourceDirectory>
        <finalName>app</finalName>
        <!-- zasoby -->
        <!-- manifest -->
    </build>
</project>
=== zasoby.txt ===
        <resources><resource><directory>src</directory><excludes><exclude>**/*.java</exclude></excludes></resource></resources>
=== manifest.txt ===
        <plugins><plugin>
            <groupId>org.apache.maven.plugins</groupId><artifactId>maven-jar-plugin</artifactId><version>3.5.0</version>
            <configuration><archive><manifest><mainClass>shop.App</mainClass></manifest></archive></configuration>
        </plugin></plugins>
=== lista.sh ===
jar --list --file $1 | grep -v -E '/$|^META-INF' | sort
=== polecenia ===
ant -q
mvn -q package
java -cp out/app.jar shop.App
# Sklep Kubki
java -cp target/app.jar shop.App                            # błąd
# Exception in thread "main" java.lang.NullPointerException: inStream parameter is null
bash lista.sh out/app.jar > stary.txt; bash lista.sh target/app.jar > nowy.txt
diff stary.txt nowy.txt                                     # błąd
# < config.properties
sed -i '/<!-- zasoby/r zasoby.txt' pom.xml
mvn -q clean package
bash lista.sh target/app.jar > nowy.txt
diff stary.txt nowy.txt && echo "te same pliki"
# te same pliki
java -jar out/app.jar
# Sklep Kubki
java -jar target/app.jar                                    # błąd
# no main manifest attribute, in …
sed -i '/<!-- manifest/r manifest.txt' pom.xml
mvn -q clean package
java -jar target/app.jar
# Sklep Kubki`,
    grafika: { plik: 'co-porownac', svg: ['tabele', { title: 'Co porównać przed wyłączeniem starego budowania?', alt: 'Tabela pięciu rzeczy do porównania po zmianie narzędzia: lista plików, biblioteki, manifest, liczba testów i działanie programu. Obok są polecenia i typowe przyczyny różnic.', note: 'Dopiero pięć zgodnych wierszy pozwala usunąć stary plik.', tables: [{ name: 'Stary JAR i nowy JAR', cols: ['co', 'jak sprawdzić', 'skąd różnica'], rows: [['lista plików', 'jar --list i diff', 'zasoby obok kodu'], ['biblioteki', 'ls lib i diff', 'inny wybór wersji'], ['manifest', 'unzip -p … MANIFEST.MF', 'brak Main-Class'], ['liczba testów', 'Tests run w logu', 'nazwy klas testowych'], ['działanie', 'uruchom w pustym katalogu', 'wszystko powyżej']], cell: { '0,1': 'net', '1,1': 'net', '2,1': 'net', '3,1': 'net', '4,1': 'net' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: z Ant na Gradle, krok po kroku', t: 'Projekt w Ant ma plik JAR bez numeru wersji w `lib` i własny krok: raport z liczbą klas. Przechodzimy tak, by na każdym etapie dało się budować.\n\n1. **Wczytujemy `build.xml` do Gradle.** Stare cele dostają początek `old-`. Zespół może już używać jednego polecenia, a nic się jeszcze nie zmieniło.\n2. **Nowy `jar` obok starego.** Katalog kodu zostaje na miejscu, więc oba budowania czytają te same pliki.\n3. **Biblioteka z `lib`** na razie przez `files(…)`. Jej numer ustalimy osobno, np. przez sumę kontrolną w Maven Central.\n4. **Własny krok** przepisujemy jako task. Ma wejście i wynik, więc drugi raz się nie wykona.\n5. **`compareJars`** porównuje listy klas i zatrzymuje budowanie, gdy są różne. Ten task działa na CI, dopóki żyją oba budowania.\n6. **Koniec.** Usuwamy `importBuild`, `build.xml` i porównanie. Nowy JAR zostaje.\n\nKażdy punkt to osobny commit. Gdy coś pójdzie źle, cofasz jeden krok, a nie całą zmianę.', k: String.raw`=== firma/Money.java ===
package firma;
public class Money { public static String show(int zl) { return zl + " zl"; } }
=== src/shop/App.java ===
package shop;
public class App { public static void main(String[] args) { System.out.println("Razem " + firma.Money.show(50)); } }
=== build.xml ===
<project default="jar">
    <target name="jar">
        <mkdir dir="out/classes"/>
        <javac srcdir="src" destdir="out/classes" classpath="lib/firma.jar" includeantruntime="false"/>
        <jar destfile="out/app.jar" basedir="out/classes"/>
    </target>
    <target name="report" depends="jar">
        <resourcecount property="count"><fileset dir="out/classes" includes="**/*.class"/></resourcecount>
        <echo file="out/report.txt">klas: ${D}{count}</echo>
    </target>
</project>
=== settings.gradle.kts ===
rootProject.name = "app"
=== build.gradle.kts ===
import java.util.zip.ZipFile

plugins { java }

ant.importBuild("build.xml") { name -> "old-" + name }                // 1. stare cele

sourceSets { main { java.setSrcDirs(listOf("src")) } }                // 2. stary uklad katalogow
dependencies { implementation(files("lib/firma.jar")) }               // 3. biblioteka na razie z lib

val report = tasks.register("report") {                               // 4. wlasny krok
    val classes = sourceSets.main.get().output.classesDirs
    val result = layout.buildDirectory.file("report.txt").get().asFile
    inputs.files(classes)
    outputs.file(result)
    doLast { result.writeText("klas: " + classes.asFileTree.matching { include("**/*.class") }.files.size) }
}

tasks.register("compareJars") {                                       // 5. kontrola na czas zmiany
    dependsOn("old-jar", tasks.jar)
    val old = file("out/app.jar")
    val new = tasks.jar.get().archiveFile.get().asFile
    doLast {
        fun names(jar: File) = ZipFile(jar).use { zip -> zip.entries().asSequence().map { it.name }.filter { it.endsWith(".class") }.toSortedSet() }
        if (names(old) != names(new)) throw GradleException("Rozne klasy: " + names(old) + " i " + names(new))
        println("oba JAR-y maja te same klasy: " + names(new).size)
    }
}
=== polecenia ===
mkdir -p tmp lib && javac -d tmp firma/Money.java && jar --create --file lib/firma.jar -C tmp .
gradle -q old-report && cat out/report.txt; echo
# klas: 1
gradle -q compareJars
# oba JAR-y maja te same klasy: 1
gradle -q report && cat build/report.txt; echo
# klas: 1
gradle report
# > Task :report UP-TO-DATE
echo 'package shop; class Extra { }' > src/shop/Extra.java
echo 'tasks.jar { exclude("**/Extra*") }' >> build.gradle.kts        # pomylka w nowym opisie
gradle -q compareJars                                         # błąd
# > Rozne klasy: [shop/App.class, shop/Extra.class] i [shop/App.class]
sed -i '/Extra/d' build.gradle.kts
gradle -q compareJars
# oba JAR-y maja te same klasy: 2
sed -i '/importBuild/d; /^tasks.register("compareJars")/,$d' build.gradle.kts && rm build.xml && rm -r out
gradle -q clean jar
java -cp "build/libs/app.jar;lib/firma.jar" shop.App
# Razem 50 zl` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Nowy program nie znajduje pliku z ustawieniami.** Zasób leżał obok kodu, a Maven go nie skopiował.\n- **„no main manifest attribute”.** Stary skrypt wpisywał `Main-Class`, a nowy nie.\n- **Testów jest mniej niż przedtem.** Część klas ma nazwy, których Maven nie szuka.\n- **Krzaki zamiast polskich liter.** Stare pliki mają inne kodowanie. Ustaw je w nowym opisie takie samo.\n- **Program pada po tygodniu z `NoSuchMethodError`.** Nowe narzędzie wybrało inną wersję biblioteki.\n- **Nie wiadomo, co zepsuło program.** Razem z narzędziem zmieniono biblioteki i Javę.\n- **Poprawka jest w jednym JAR-ze, a w drugim nie.** Dwa budowania żyją zbyt długo bez porównania.\n- **Jednego kroku nikt nie umie odtworzyć.** Zabrakło spisu na początku.' },
];
