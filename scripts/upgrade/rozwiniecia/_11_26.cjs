// 11/26 Ant, Maven, Gradle: porównanie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Znasz już Ant, Maven i Gradle osobno. Teraz zbudujesz **ten sam program** każdym z nich i zobaczysz, co naprawdę je różni. Na końcu będziesz umieć wybrać narzędzie i uzasadnić wybór w pracy.\n\nPo tej lekcji będziesz umieć:\n\n- rozpoznać narzędzie po plikach w projekcie,\n- znaleźć odpowiednik polecenia lub zakresu w drugim narzędziu,\n- przewidzieć, gdzie Maven i Gradle dadzą **różny** wynik,\n- powiedzieć „zostajemy” albo „zmieniamy” i podać powód.' },
    2: { t: '- **Ant**: piszesz krok po kroku, co zrobić. Nic nie dzieje się samo, więc kompilację, kopiowanie zasobów i pakowanie opisujesz osobno.\n- **Maven**: opisujesz, co to za projekt. Kroki i ich kolejność są już ustalone.\n- **Gradle**: opisujesz projekt jak w Mavenie, a własne kroki dopisujesz jako kod.\n\nPierwszy sposób nazywa się **imperatywny**, czyli „zrób to, potem to”. Drugi to sposób **deklaratywny**: „tak ma wyglądać wynik”. Gradle łączy oba.' },
    3: { t: 'Ant to gotowanie od zera: sam decydujesz o każdym kroku. Maven to stałe menu: szybko i zawsze podobnie. Gradle to menu, w którym możesz zmienić składniki. Im więcej zmian, tym trudniej innym zgadnąć, co jest na talerzu.\n\nKażdy z tych obiadów może być dobry. Pytanie brzmi, kto będzie gotował i ile ma czasu.' },
    5: { t: 'Trzy nazwy na kawałek pracy. W Mavenie faza uruchamia też **wszystkie wcześniejsze**, bo lista faz jest stała. W Ant i Gradle działa tylko to, co ktoś zapisał jako zależność:' },
    6: { t: 'Ściąga na pierwszy dzień w nowym projekcie. Uważaj na podobne opcje o innym znaczeniu: `-P` w Mavenie włącza profil, a w Gradle ustawia właściwość:' },
    7: { t: '1. Projekt już istnieje? **Zostań** przy jego narzędziu.\n2. Aplikacja na Androida? Gradle.\n3. Zespół dobrze zna jedno z narzędzi? Wybierz to znane.\n4. Zwykły serwis bez własnych kroków? Maven lub Gradle, oba są dobre.\n5. Wiele modułów i długie budowanie? Sprawdź Gradle na próbie.\n6. Zapisz powód wyboru.\n\nKolejność nie jest przypadkowa. Wiedza zespołu stoi przed szybkością, bo skrypty budowania ktoś będzie poprawiał przez wiele lat.' },
    8: { t: 'Gdy dwie biblioteki chcą różnych wersji trzeciej, Maven bierze tę **najbliżej projektu** w drzewie, a Gradle **najnowszą**. Ten sam zestaw zależności może więc dać inny program.\n\nPrzykład: projekt wpisuje `slf4j-api` 1.7.36, a Logback potrzebuje 2.0.17. Maven zostawi 1.7.36, bo jest wpisana wprost. Gradle weźmie 2.0.17.\n\nDruga taka różnica to testy. Maven szuka klas o nazwach typu `PriceTest`, a Gradle adnotacji `@Test` w każdej klasie. Klasa `PriceCheck` uruchomi się więc tylko w Gradle.' },
    9: { t: '- Serwisy w bankach i urzędach: często Maven.\n- Android i duże projekty z wieloma modułami: Gradle.\n- Systemy sprzed 2010 roku: nadal bywa Ant.\n- Spring Boot: Maven albo Gradle, zależnie od zespołu.\n- W jednej firmie często są wszystkie trzy. Stary system działa dalej, a nowe serwisy powstają już w innym narzędziu.' },
    10: { t: '- Zmiana narzędzia „bo nowsze” kosztuje tygodnie i nie rozwiązuje żadnego problemu.\n- `gradle jar` **nie uruchamia testów**, a `mvn package` tak.\n- `-P` w Mavenie włącza profil, a w Gradle ustawia właściwość.\n- Dwa narzędzia w jednym projekcie szybko zaczynają się różnić.\n- Ant nie ma wrappera, więc każdy może mieć inną jego wersję.\n- Maven zapisuje wynik w `target`, a Gradle w `build`. Stare skrypty wdrożenia szukają pliku nie tam, gdzie trzeba.' },
    11: { t: 'Nikt nie zapisał, co ma się poprawić, więc nikt nie powie, czy się udało. Zespół uczy się nowego zapisu, CI trzeba przerobić, a budowanie trwa tyle samo:' },
    12: { t: 'Tu wiadomo, jaki jest problem i ile kosztuje. Najpierw sprawdź, czy tego samego nie da się naprawić w obecnym narzędziu:' },
    13: { t: '**Zostań**, gdy budowanie działa, a zespół je rozumie. **Zmień**, gdy masz zmierzony problem, którego obecne narzędzie nie rozwiąże, na przykład nikt nie umie już utrzymać skryptów Ant.\n\nDo kosztu zmiany policz:\n\n- naukę całego zespołu,\n- CI, Dockerfile i skrypty wdrożenia,\n- dokumentację,\n- czas, w którym działają obie wersje.' },
    14: { t: '- Każde z tych narzędzi zbuduje dobry program.\n- Maven i Gradle mają wspólne repozytoria, zapis `grupa:nazwa:wersja` i układ katalogów, więc drugiego uczysz się szybciej.\n- Uważaj na różnice: wybór wersji, wykrywanie testów, katalog z wynikiem.\n- Najlepsze jest zwykle to, które zespół zna i które ma jasny powód.' },
  },
  o: {
    1: { A: 'ant -f pom.xml', D: 'mvn pom.xml' },
    2: { A: 'Ant z dodatkiem Ivy', B: 'Maven z zapisem Kotlin', C: 'Gradle z zapisem Groovy' },
    3: { D: 'settings.xml' },
    4: { A: 'Ścieżka jest zapisana w settings.xml', B: 'Podaje ją plugin w każdym poleceniu', D: 'Maven szuka plików .java w całym projekcie' },
    7: { C: 'Pierwszą wpisaną w pliku', D: 'Najbliższą projektowi' },
    8: { D: 'Żadną, zgłosi konflikt i się zatrzyma' },
    9: { A: 'Kolejność tasków', C: 'Numer wersji projektu', D: 'Położenie katalogu z JAR' },
    11: { B: 'IntelliJ i plik pom.xml', C: 'Katalog ~/.m2 od kolegi', D: 'Sam plik z wrapperem, bez Javy' },
    12: { D: 'W Maven podaje port, a w Gradle projekt' },
    13: { A: 'mvn test PriceTest', D: 'mvn verify -Dit=PriceTest' },
    14: { B: 'dist', C: 'build/classes' },
    15: { B: 'Gradle utworzy target dla zgodności', C: 'Znajdzie stary plik z Git', D: 'Gradle zapisze JAR w obu miejscach' },
    16: { A: 'Ant nie działa z nową Javą' },
    17: { A: 'Przepisuję na Gradle przy okazji zmiany', C: 'Dodaję obok drugi plik build', D: 'Przestaję go budować na CI' },
    18: { B: 'Ant, bo nie ma narzuconych zasad', C: 'Oba, a wybór zostawić na później' },
    20: { A: 'Zapis Kotlin zamiast Groovy', B: 'Liczbę linii w plikach build', D: 'Import wszystkich plików pom.xml' },
    21: { D: 'Tak, ale bez testów' },
    22: { C: 'Tak, katalog ~/.m2 jest build cache' },
    23: { B: 'Pomija kompilację testów', C: 'Nie potrzebuje do pracy Javy', D: 'Pobiera gotowe klasy z Maven Central' },
    24: { A: 'W pom.xml, w sekcji properties', D: 'W MANIFEST.MF' },
    25: { A: 'Brak stałego katalogu na kod', C: 'Brak wersji bibliotek pośrednich', D: 'Konieczność używania demona' },
    26: { A: 'Krótszy zapis zależności', B: 'Szybsze budowanie wielu modułów', C: 'Łatwe dopisywanie własnych kroków' },
    27: { B: 'Tak, krótszy plik buduje się szybciej', D: 'Tak, bo mniej linii to mniej błędów' },
    28: { A: 'Wyniki z bloga o innym projekcie', B: 'Porównanie długości plików build' },
    29: { A: 'Tak, Gradle uruchamia testy szybciej', C: 'Tak, demon przyspiesza testy', D: 'Nie, testy będą wolniejsze' },
    30: { A: 'Żadne, IDE wybierze właściwy', B: 'Oba narzędzia zapiszą wynik w target', C: 'Gradle przestanie działać' },
    31: { B: 'Nie, formaty JAR są różne', C: 'Tylko gdy program ma też pom.xml' },
    32: { B: 'Gradle', D: 'Maven i Gradle' },
    33: { C: 'build/libs', D: 'W projekcie, w .gradle' },
    34: { A: 'Dodać --stacktrace do ant', B: 'Dodać log4j do lib', C: 'Zbudować program jeszcze raz po ant clean' },
    35: { B: 'Ant pakuje tylko pliki .class i .xml', C: 'Maven tworzy ten plik sam', D: 'Plik ma złe kodowanie' },
    36: { A: 'Tak, brakuje pliku ant.jar', B: 'Nie, clean jest tylko w Ivy', D: 'Nie, trzeba dopisać -f build.xml' },
    37: { A: 'Konfiguracja', C: 'Plugin', D: 'Katalog wersji' },
    38: { A: 'Nie, kompiluje tylko testy', C: 'Tylko gdy nie ma katalogu target' },
    39: { B: 'dependencyInsight', C: 'api', D: 'pluginManagement' },
    40: { A: 'project(":nazwa") w dependencies', B: 'plugins { } w głównym pliku', D: 'includeBuild w każdym module' },
    43: { B: 'settings.gradle.kts', C: 'libs.versions.toml', D: 'gradle.properties w katalogu domowym' },
    44: { A: 'Maven sam, w fazie validate', B: 'dependency:tree przy każdym budowaniu', D: 'Repozytorium przy pobieraniu' },
    45: { A: 'implementation("grupa.nazwa.wersja")', C: 'Zapisać go w pliku pom.xml obok build.gradle.kts' },
    46: { A: 'Pomija testy niezmienionych modułów', B: 'Ma demona włączonego domyślnie', C: 'Buduje moduły równolegle bez opcji' },
    47: { B: 'Każdy projekt ma te same fazy', C: 'Nie potrzebuje wrappera', D: 'Nie pobiera bibliotek' },
    48: { A: 'To prawda, tak podaje dokumentacja', B: 'To nieprawda, Maven jest zawsze szybszy', D: 'Bez demona różnicy i tak nie będzie' },
    49: { A: 'Listy wszystkich pluginów', C: 'Różnic między Maven i Gradle', D: 'Zawartości katalogu ~/.m2' },
    50: { A: 'Do budowania bez Javy', B: 'Do przyspieszenia targetów Ant', C: 'Do zamiany build.xml na build.gradle.kts' },
    51: { B: 'Komentarze też są liczone', C: 'XML zawsze ma mniej linii', D: 'Krótszy plik zawsze buduje się wolniej' },
    52: { A: 'Zostawić, plik build może być długi', B: 'Podzielić na kilka plików settings', D: 'Przenieść do gradle.properties' },
    53: { C: 'Task fats not found', D: 'Could not resolve fats' },
    54: { A: 'Ant nie ma pluginu do żadnego IDE', B: 'IDE nie czyta plików XML', C: 'build.xml działa tylko w terminalu' },
    55: { B: 'Porównać rozmiar obu plików', C: 'Sprawdzić, czy oba się uruchamiają', D: 'Porównać czas budowania' },
    56: { A: 'Tak, kod musi być inny', B: 'Tak, jeden plik jest uszkodzony', D: 'Nie, suma zależy od nazwy pliku' },
    57: { A: 'Żadnego, wystarczy IDE', C: 'Wszystkie trzy równie dobrze', D: 'Tylko to najnowsze' },
    58: { C: 'Obojętne, oba są takie same' },
    59: { B: 'Opisujesz kolejne kroki', C: 'Piszesz konfigurację w XML', D: 'Podajesz typy wszystkich zmiennych' },
    60: { A: 'Opisujesz sam wynik', B: 'Używasz gotowych zasad', D: 'Uruchamiasz kroki równolegle' },
    61: { A: 'Działa z Javą i bez niej', C: 'Czyta pom.xml, gdy brakuje build.gradle.kts', D: 'Kompiluje Javę i Kotlin naraz' },
    62: { A: 'Czy Gradle obsługuje Spring', B: 'Czy pliki będą krótsze', C: 'Którą wersję Kotlina wybrali' },
    64: { D: 'mvn deploy' },
    65: { A: 'Wersję wrappera', C: 'Kolejność zależności w pliku', D: 'Nazwę klasy testów' },
    66: { B: 'Szuka klas o nazwach *Test i *Tests' },
    67: { B: 'Gradle uruchamia każdy test dwa razy', D: 'Gradle liczy też klasy pomocnicze' },
    68: { B: 'Wyłączają demona', D: 'Pomijają kompilację' },
    70: { A: 'Bo wrapper jej wtedy nie pobierze z sieci', B: 'Bo Java wymaga jej w manifeście', C: 'Bo IDE zawsze używa najnowszej' },
    71: { B: 'Z pliku pom.xml, automatycznie', C: 'Przez <classpath>', D: 'Przez <javac>, gdy brakuje klasy' },
    72: { D: 'W projekcie z setką zależności' },
    73: { A: 'Osoba, która zna nowe narzędzie', C: 'Administrator CI', D: 'Kierownik, bez próby' },
    74: { A: 'Zapis zależności', B: 'Numer wersji projektu', C: 'Nazwy klas testów' },
    75: { B: 'Tak, bootJar jest tylko w Gradle', C: 'Nie, trzeba użyć Mavena', D: 'Tak, od wersji 3' },
    76: { D: 'Ivy' },
    77: { A: 'Nie, potrzebny jest clean', C: 'Tylko gdy włączono build cache', D: 'Nie, Gradle sprawdza same daty' },
    78: { A: 'Zawsze kompiluje wszystko', B: 'Czyta listę zmian z Git' },
    79: { B: 'Zapis w XML', D: 'Demon włączony domyślnie' },
    80: { A: 'Dodaję Gradle obok, w osobnym pliku', B: 'Najpierw zgłaszam zmianę na Gradle', D: 'Poprawiam klasę w JAR u siebie' },
    81: { A: 'Które ma najwięcej pluginów?', C: 'Które ma krótszy zapis?', D: 'Które jest najnowsze?' },
    82: { A: 'Zmienić, każda minuta się liczy', B: 'Zmienić tylko u chętnych osób', C: 'Utrzymywać obie wersje' },
    83: { B: 'Nic, dopóki działa', C: 'Przepisać wszystko w jeden weekend', D: 'Dopisywać nowe targety obok starych' },
    85: { A: 'Biblioteki 1.7.36 nie znaleziono', D: 'Wersję obniżono do 1.7.36' },
    86: { A: 'Dodać exclusion bez wersji', B: 'Zmienić kolejność faz', C: 'Wpisać ją w settings.xml' },
    87: { B: 'Zacząć od pisania własnych pluginów', C: 'Uczyć się trzech narzędzi naraz', D: 'Używać tylko przycisku w IDE' },
    88: { A: 'Zawsze Maven, Gradle go przeczyta', B: 'Obie, dla pewności', D: 'Tę krótszą' },
    89: { A: 'Oba biorą najwyższą wersję', C: 'Maven: najwyższa, Gradle: najbliższa', D: 'Oba zatrzymują budowanie' },
    90: { A: 'Gdy jest nowsze narzędzie', B: 'Gdy projekt ma wiele modułów', C: 'Gdy obecne ma ponad pięć lat' },
    91: { B: 'decyzja → próba → problem → pomiar', D: 'próba → decyzja → pomiar po wdrożeniu' },
    92: { A: 'Żadne, IDE używa tego samego JUnit', B: 'Testy trafią do JAR', D: 'Ant nie skompiluje klas testów' },
    93: { A: 'Bo Gradle wymaga zainstalowanego Mavena', C: 'Bo wrapper używa obu', D: 'Bo CI uruchamia oba' },
    94: { A: 'Tak, wrapper może być jeden', B: 'Tak, oba zapiszą wynik w tym samym miejscu', C: 'Nie, ale trzeba je uruchamiać po kolei' },
    95: { B: 'Zmiana na Gradle', C: 'clean przed każdym budowaniem', D: 'Połączenie modułów w jeden' },
    96: { A: 'Projekt Maven ma własne repozytorium', B: 'Projekt Gradle korzysta z Ant', D: 'Projekt publikuje się w Maven Central' },
    97: { A: 'Nie, tylko z Maven i Gradle', C: 'Nie, Ant nie uruchomi testów', D: 'Tak, ale bez bibliotek' },
    98: { A: 'wiek narzędzia i długość plików', B: 'opinie z sieci i liczba gwiazdek', C: 'sam czas pierwszego budowania' },
    100: { A: 'Wybierz to z najkrótszym zapisem', B: 'Narzędzie nie wpływa na pracę zespołu', D: 'Nowe projekty zawsze zaczynaj w nowym narzędziu' },
  },
  w: {
    1: 'pom.xml należy do Mavena. Jeśli nie ma wrappera, użyj zainstalowanego mvn. Samo rozszerzenie .xml nic nie mówi, bo Ant też używa XML, ale jego plik nazywa się build.xml.',
    2: 'Końcówka .kts oznacza Kotlin. Bez niej to zapis Groovy: build.gradle. Oba robią to samo, różni się tylko język. Przykłady z sieci trzeba więc brać z właściwej zakładki.',
    3: 'W Ant sam piszesz kompilację, kopiowanie i pakowanie. pom.xml opisuje projekt, a kroki zna Maven. settings.xml przechowuje ustawienia użytkownika, np. adresy i loginy, a nie kroki.',
    4: 'Gradle ma tę samą umowę. Dzięki niej w obcym projekcie od razu wiesz, gdzie jest kod. Inne miejsce też można podać, ale wtedy każda nowa osoba musi się tego dowiedzieć.',
    5: 'W Mavenie faza test jest przed package, więc nie da się jej ominąć przypadkiem. W Gradle testy dodaje check albo build. Kto po Mavenie używa gradle jar, może wydać program bez testów.',
    6: 'Oba tworzą JAR, uruchamiają testy i dodatkowe kontrole. gradle jar pominie testy. publish i install wysyłają lub kopiują wynik dalej, a do samego sprawdzenia projektu nie są potrzebne.',
    7: 'Maven wybiera tę, która jest najbliżej projektu w drzewie, nawet gdy jest starsza. Kolejność wpisów liczy się tylko w Mavenie i to dopiero wtedy, gdy obie są równie daleko.',
    8: 'Program może potem paść z NoSuchMethodError, bo Logback używa metod z nowszej wersji. Błędu przy budowaniu nie będzie. Podnieś wersję wpisaną wprost. Gradle wybrałby 2.0.17 sam.',
    9: 'Oba narzędzia inaczej rozwiązują konflikty. Porównaj listy z dependency:tree i dependencies. Kod kompiluje się tak samo, więc różnicę zobaczysz dopiero w działaniu. Zrób to przed pierwszym wdrożeniem.',
    10: 'Dla Ant trzeba zainstalować właściwą wersję albo użyć obrazu Dockera. W Maven i Gradle numer leży w projekcie, więc każdy buduje tym samym. Dlatego w projektach Ant README musi podawać wersję.',
    11: 'mvnw i gradlew same pobiorą właściwą wersję. Java jest jednak konieczna, bo oba narzędzia są w niej napisane. Katalogu ~/.m2 nie trzeba kopiować: biblioteki pobiorą się przy pierwszym budowaniu.',
    12: 'Kopiowanie poleceń między narzędziami bywa zdradliwe. gradle -Pfast nie włączy żadnego profilu i nie zgłosi błędu, tylko zapisze właściwość, której nikt nie czyta. Sprawdź znaczenie opcji.',
    13: '--tests to opcja Gradle. W Mavenie jedną metodę wybierzesz przez -Dtest=PriceTest#total. Samo mvn test PriceTest da błąd, bo Maven uzna nazwę klasy za fazę.',
    14: 'Katalog target należy do Mavena. W Ant wybierasz nazwę samodzielnie, dlatego często spotkasz dist. W build/classes są skompilowane klasy, a gotowy plik dopiero w build/libs.',
    15: 'Przy zmianie narzędzia trzeba poprawić też CI, Dockerfile i skrypty wdrożenia. Gorzej, gdy target został na dysku po dawnym budowaniu: skrypt znajdzie wtedy stary plik i go wdroży.',
    16: 'Nadal powstają jego nowe wersje i działa z nową Javą. Rzadko jednak wybiera się go do nowych projektów. Katalogi możesz nazwać dowolnie, a biblioteki trzeba dostarczyć samemu lub przez Ivy.',
    17: 'Zmiana byłaby kosztem i ryzykiem bez wyraźnego zysku. Dobry opis budowania wystarczy, by ktoś poradził sobie raz w roku. Do rozmowy wróć, gdy zmiany staną się częste.',
    18: 'Znajomość narzędzia w zespole jest jego dużą zaletą. Pierwszy błąd w budowaniu ktoś rozwiąże w minuty, a nie w godziny. Zwykły serwis nie potrzebuje niczego, czego Maven nie umie.',
    19: 'Oficjalny plugin Androida jest właśnie dla Gradle, a Android Studio używa go domyślnie. Tu nie ma więc wyboru do rozważania. W zwykłych serwisach Javy oba główne narzędzia są równie dobre.',
    20: 'Zrób próbę na swoim projekcie i zmierz. Cudze wyniki mogą się u ciebie nie powtórzyć. Zysk zależy od tego, ile modułów da się budować niezależnie i jak często zmienia się wspólny kod.',
    21: 'Np. mvn -T 1C verify oznacza jeden wątek na rdzeń. Zanim zmienisz narzędzie, użyj możliwości obecnego. Moduły zależne i tak czekają na siebie, tak samo jak w Gradle.',
    22: 'To maven-build-cache-extension. W Gradle cache jest wbudowany, choć też trzeba go włączyć. Katalog ~/.m2 to co innego: trzyma pobrane biblioteki, a nie wyniki kompilacji i testów.',
    23: 'Podobny program dla Mavena to mvnd. Zwykły Maven uruchamia Javę od nowa przy każdym poleceniu. Demon skraca sam start, a nie kompilację, więc przy długim budowaniu daje niewiele.',
    24: 'W Mavenie trzeba plugin lub antrun. Jeśli takich kroków jest dużo, Gradle wygrywa. Przy jednym prostym kroku różnica jest mała i nie uzasadnia zmiany narzędzia.',
    25: 'Trzymaj własną logikę w buildSrc, a pliki modułów krótkie. Układ katalogów i wersje bibliotek działają jak w Mavenie. Różnice powstają przez kod, który ktoś dopisał w pliku build.',
    26: 'Nowa osoba wie, gdzie jest kod i co zrobi mvn verify. Ceną jest mniejsza swoboda: własny krok wymaga pluginu. Krótszy zapis i szybkość przy wielu modułach to raczej zalety Gradle.',
    27: 'Liczą się czas budowania, utrzymanie i wiedza zespołu. Zależność dodajesz raz na kilka tygodni, często przez IDE. Długość zapisu nie wpływa na szybkość ani na liczbę błędów w programie.',
    28: 'Dodaj koszt: naukę, CI, dokumentację i czas dwóch równoległych wersji. Wyniki z bloga dotyczą innego projektu. Dopiero dwie liczby, zysk i koszt, pozwalają podjąć decyzję.',
    29: 'Gradle pominie testy niezmienionych modułów, ale wolny test nadal będzie wolny. Najpierw znajdź najwolniejsze klasy. Demon przyspiesza start Gradle, a testy i tak działają w osobnym procesie.',
    30: 'Dwa pliki to dwa źródła prawdy. Zostaw jeden, a drugi trzymaj tylko na czas zmiany. IDE zapyta, którego użyć, i różne osoby mogą odpowiedzieć inaczej. Wtedy każda buduje trochę inny program.',
    31: 'Biblioteka trafia do repozytorium, a Gradle ją pobiera jak każdą inną. JAR i POM wyglądają tak samo, niezależnie od narzędzia. Użytkownik biblioteki zwykle nawet nie wie, czym ją zbudowano.',
    32: 'Ustawienia Gradle są w ~/.gradle/gradle.properties. Hasło do Nexusa trzeba podać osobno. To częsty kłopot po zmianie narzędzia: w Mavenie działa, a Gradle dostaje 401.',
    33: 'Maven używa ~/.m2. Ta sama biblioteka może więc być na dysku dwa razy. Gradle zajrzy do ~/.m2 dopiero po wpisaniu mavenLocal(). W .gradle w projekcie są tylko dane robocze.',
    34: 'Ant domyślnie nie zapisuje numerów linii. Maven i Gradle robią to same. Bez nich wyjątek mówi tylko, w której metodzie był błąd. Ponowne budowanie bez tego wpisu da ten sam wynik.',
    35: 'Maven i Gradle kopiują src/main/resources bez pytania. W Ant dodajesz <copy> albo drugi <fileset> w <jar>. Program się skompiluje, a pliku zabraknie dopiero przy uruchomieniu.',
    36: 'W Ant istnieją tylko te targety, które są w build.xml. Nazwa clean to zwyczaj, a nie zasada, więc autor mógł użyć innej. Listę pokaże ant -p, o ile targety mają opis.',
    37: 'Gradle układa kolejność z zależności między taskami, a nie ze stałej listy faz. Dlatego gradle jar nie musi przechodzić przez testy. Konfiguracja w Gradle to lista bibliotek lub etap wczytywania pliku.',
    38: 'Maven zawsze przechodzi przez wszystkie fazy aż do podanej. Kompilacja testów potrzebuje klas programu, więc compile stoi przed test-compile. Samych testów to polecenie nie uruchomi.',
    39: 'BOM z Mavena możesz użyć wprost: platform("…"). constraints ustala wersję, ale biblioteki nie dodaje, dokładnie jak dependencyManagement. pluginManagement dotyczy pluginów, a nie bibliotek programu.',
    40: 'Moduł w Gradle jest nazywany podprojektem. project(":nazwa") w dependencies to co innego: mówi, że jeden moduł korzysta z drugiego. Bez include Gradle w ogóle nie wie, że moduł istnieje.',
    41: 'Biblioteka jest przy kompilacji, a podczas działania dostarcza ją np. serwer. runtimeOnly działa odwrotnie. Przy WAR jest też providedCompile, który pilnuje, by nie trafiła do pliku.',
    42: 'Typowy przykład to sterownik PostgreSQL. Kod używa tylko java.sql, więc przy kompilacji sterownik nie jest potrzebny. Dzięki temu nikt przypadkiem nie użyje jego klas wprost.',
    43: 'Gradle nie dziedziczy ustawień z pliku nadrzędnego. Wspólne rzeczy daje convention plugin. Katalog wersji zastąpi tylko część: numery bibliotek, ale nie ustawienia kompilatora i testów.',
    44: 'W Gradle podobnie działa failOnVersionConflict(). Domyślnie oba narzędzia po cichu wybierają jedną wersję. dependency:tree pokaże wynik, ale niczego nie zatrzyma, więc ktoś musi go przeczytać.',
    45: 'Trzy części są takie same: groupId, artifactId i version, rozdzielone dwukropkami. Zakres też przełóż: test to testImplementation, a provided to compileOnly. Strona Maven Central podaje gotowy wpis dla obu.',
    46: 'Wszyscy znają fazy, a log wygląda podobnie w każdym projekcie. Pomijanie niezmienionej pracy i demon to zalety Gradle. Moduły Maven buduje równolegle dopiero po dodaniu -T.',
    47: 'Potrzebne są cache między zadaniami i dobrze opisane wejścia. Na maszynie, która zawsze zaczyna od pustego dysku, bez wspólnego cache zysku nie zobaczysz. Stałe fazy to zaleta Mavena.',
    48: 'Różnica zależy od modułów, testów i cache. Przy małym projekcie bywa niezauważalna. Liczby z reklam pochodzą zwykle z ponownego budowania dużego projektu, w którym prawie nic się nie zmieniło.',
    49: 'README powinno je podawać. Resztę poznasz przy pierwszych zmianach. Gdy projekt się buduje i uruchamia, możesz sprawdzać swoje pomysły. Bez tego każda próba kończy się pytaniem do kolegi.',
    50: 'Targety Ant stają się taskami Gradle, które można po kolei zastępować. Po każdym kroku program nadal się buduje. Samego zapisu Gradle nie zamienia: nową wersję piszesz ty, tylko bez pośpiechu.',
    51: 'Jedna linia sprytnego kodu może być trudniejsza niż dziesięć prostych. Zapytaj raczej, ile czasu nowa osoba potrzebuje, by bezpiecznie coś zmienić. Na szybkość budowania długość pliku nie wpływa.',
    52: 'Kod budowania też wymaga porządku. Plik projektu powinien się dać przeczytać w minutę. gradle.properties przyjmuje tylko proste wartości, a w buildSrc do tego kodu możesz napisać testy.',
    53: 'Maven przynajmniej ostrzega o nieznanym profilu, choć też buduje dalej. W skrypcie warto samemu sprawdzić wymagane wartości. Taka literówka na CI potrafi wydać program ze złymi ustawieniami.',
    54: 'W Ant ścieżki i biblioteki są ukryte w krokach. Trzeba je ustawić w IDE ręcznie. pom.xml i Gradle podają wprost, gdzie jest kod i jakie są zależności, więc IDE tylko to odczytuje.',
    55: 'Rozmiar pliku nie wystarczy. Najważniejsze są klasy, zasoby i biblioteki. Samo uruchomienie też nie: brak pliku lub inną wersję zobaczysz czasem dopiero po tygodniu, w rzadko używanym miejscu.',
    56: 'Porównuj zawartość. Różnica w klasach może wynikać z innych opcji javac. Suma liczona jest z całego pliku, więc wystarczy inna data w środku. Nazwa pliku na nią nie wpływa.',
    57: 'Pojęcia są wspólne: zależności, testy, repozytorium, wersja. Drugiego narzędzia uczysz się więc dużo szybciej. Samo IDE nie wystarczy, bo na CI nie ma przycisków, są tylko polecenia.',
    58: 'Podaj po jednym przykładzie dla każdego. To pokazuje doświadczenie. Np. serwis w zespole znającym Mavena oraz projekt z wieloma modułami i własnymi krokami. Oba nie są takie same: inaczej wybierają wersje.',
    59: 'W pom.xml piszesz „to jest JAR z tymi bibliotekami”, a nie „uruchom javac”. Zapis w XML o tym nie decyduje: build.xml też jest w XML, a opisuje kroki. Podobnie działa SQL: mówisz co, a nie jak.',
    60: 'Tak działa Ant i kod w doLast w Gradle. Zaletą jest pełna kontrola, a wadą to, że każdy drobiazg trzeba opisać. Zapomnianego kroku narzędzie nie dopowie.',
    61: 'Plugin java daje zasady jak w Mavenie, a task z doLast swobodę jak w Ant. pom.xml Gradle sam nie czyta: do przejścia z Mavena służy gradle init, które tworzy nowe pliki.',
    62: 'Drugie narzędzie to podwójne szablony, pluginy i wiedza. Czasem warto, ale trzeba to policzyć. Spring działa z oboma, więc to nie jest przeszkoda. Przeszkodą bywa jedna osoba, która zna nowe narzędzie.',
    63: 'Same kompilacje nie uruchomią testów, a clean tylko usuwa pliki. Najlepiej, gdy to samo polecenie działa na CI. Wtedy zielony wynik u ciebie dużo mówi o tym, co będzie tam.',
    64: 'install kopiuje do ~/.m2, co na CI zwykle nie jest potrzebne. verify robi wszystkie kontrole i na tym kończy. deploy wysłałoby plik do repozytorium, więc nie nadaje się do zwykłej kontroli zmian.',
    65: 'Oba uruchamiają testy w osobnym procesie, ale z innymi ustawieniami. Maven może mieć argLine w surefire. Przepisz te wartości do tasks.test: maxHeapSize, jvmArgs i systemProperty.',
    66: 'Klasa PriceCheck z @Test zadziała w Gradle, a w Mavenie zostanie pominięta. Maven o tym nie ostrzeże. Dlatego po zmianie narzędzia porównaj liczbę testów, a nie tylko kolor wyniku.',
    67: 'Porównaj listy testów z obu raportów XML. Być może właśnie znalazły się dawno pominięte testy. Jeśli któryś teraz pada, to nie wina Gradle: nikt go od dawna nie uruchamiał.',
    68: 'Potrzebne biblioteki i pluginy muszą być już pobrane. Testy i kompilacja działają normalnie. Przed wyjazdem zbuduj projekt raz z siecią, bo Maven pobiera część pluginów dopiero przy użyciu.',
    69: 'Nazwy są podobne i łatwo je zamienić. W projektach Spring Boot oba mają własny plugin Springa. Ivy pobiera biblioteki dla Ant, a Surefire uruchamia testy w Mavenie, więc plików nie łączą.',
    70: 'Wrapper zapisuje ją w repozytorium. Zmiana wersji jest wtedy zwykłym commitem. Bez tego u jednej osoby budowanie działa, a u drugiej kończy się dziwnym błędem, bo ma inne narzędzie.',
    71: 'Zadanie get pobierze jeden plik, ale bez jego zależności. Ivy pobierze całe drzewo. <classpath> tylko wskazuje pliki, które już leżą na dysku, i niczego nie pobiera.',
    72: 'Jeśli działa i nikt go nie rozwija, zmiana nic nie da. Przy wielu zależnościach Ant wymaga dużo ręcznej pracy, a oficjalny plugin Androida działa tylko w Gradle.',
    73: 'To zespół będzie z nim pracować. Zapiszcie decyzję i jej powody. Gdy decyduje jedna osoba, a potem odejdzie, zostaje narzędzie, którego nikt nie rozumie. Za rok notatka oszczędzi tę samą dyskusję.',
    74: 'Wszystkie zawierają stare ścieżki i polecenia. Wyszukaj w projekcie target/ i mvn. O zależnościach każdy pamięta, bo bez nich nic się nie skompiluje. Skrypt wdrożenia zawiedzie dopiero przy wydaniu.',
    75: 'Strona start.spring.io daje oba do wyboru. W Mavenie to samo co bootJar robi cel repackage. Dokumentacja pokazuje przykłady dla obu, więc wybór zależy od zespołu.',
    76: 'Np. checkstyle:check w fazie verify. W Gradle podłącza się task przez dependsOn. Wrapper i Ivy to dodatki: jeden pobiera właściwą wersję narzędzia, drugi biblioteki dla Ant.',
    77: 'Gradle porównuje sumy plików i ustawienia. Problem jest tylko wtedy, gdy task ukrywa jakieś wejście. clean dla pewności kasuje zysk, a build cache nie ma tu znaczenia: wynik leży już w build.',
    78: 'Zmiana klasy, od której zależą inne, może zostać przeoczona. Wtedy pomaga czyste budowanie. Gradle śledzi zależności między klasami, więc sam skompiluje także te, których dotyczy zmiana.',
    79: 'Dzięki temu nauka drugiego narzędzia jest dużo krótsza. Fazy ma tylko Maven, a demona domyślnie tylko Gradle. Biblioteki wydane jednym narzędziem działają w drugim bez zmian.',
    80: 'Szanuj zasady cudzego projektu. Zmiana narzędzia w Pull Request z poprawką zostanie odrzucona. Dzięki wrapperowi nie musisz niczego instalować: wystarczy ./mvnw verify.',
    81: 'Skrypty budowania żyją tak długo jak program. Liczba pluginów i długość zapisu są widoczne od razu, ale koszt utrzymania zobaczysz dopiero, gdy autor odejdzie z zespołu.',
    82: 'Policz: ile razy dziennie budujecie i ile dni zajmie zmiana. Dwie minuty przy dziesięciu budowaniach to 20 minut dziennie. Zmiana to tygodnie pracy, nauka i ryzyko. Dwie wersje naraz kosztują najwięcej.',
    83: 'To dobry powód zmiany: prawdziwy koszt utrzymania. Spis targetów pokaże, co naprawdę jest używane. Następna lekcja pokaże, jak to zrobić po kawałku, bez zatrzymywania pracy zespołu.',
    84: 'W Ant jest to klasa rozszerzająca Task. W Mavenie klasa z @Mojo, a w Gradle implements Plugin<Project>. Gradle przyjmie też mały plugin w buildSrc, bez publikowania.',
    85: 'Maven w dependency:tree -Dverbose pokaże „omitted for conflict”. Strzałka to nie błąd, tylko informacja o wyborze. W programie jest jedna wersja, ta po prawej stronie.',
    86: 'W Gradle służy do tego constraints lub platform. Wpis ustala wersję, ale sam biblioteki nie dodaje. Samo exclusion usunęłoby ją i program mógłby paść. settings.xml nie przyjmuje zależności.',
    87: 'Wiedząc, co robią javac i jar, łatwiej zrozumieć każde narzędzie. Trzy naraz mieszają się w głowie, bo mają podobne słowa o innym znaczeniu. Własne pluginy przydają się dopiero dużo później.',
    88: 'Wklejenie XML do build.gradle.kts da błąd składni. Sprawdź też, czy przykład Gradle jest w Groovy, czy w Kotlinie. Obie zakładki opisują to samo, więc niczego nie tracisz.',
    89: 'Dodaj, jak sprawdzić wynik: dependency:tree i dependencyInsight. Dobrze brzmi też przykład skutku: po zmianie narzędzia program dostaje inną wersję i pada w działaniu, choć kod jest ten sam.',
    90: 'Pokaż, że umiesz policzyć koszt, a nie tylko znasz nowości. Wiek narzędzia nic nie mówi: ważne, czy ktoś je utrzymuje i czy zespół radzi sobie ze zmianami.',
    91: 'Często wystarcza trzeci krok i zmiana nie jest potrzebna. Bez pomiaru na początku nie wiadomo potem, czy jest lepiej. Decyzja podjęta najpierw sprawia, że szuka się już tylko argumentów za nią.',
    92: 'Dodaj target test i niech jar ma go w depends. Wtedy bez zielonych testów nie powstanie plik. IDE uruchamia testy tylko wtedy, gdy ktoś o tym pamięta, a przed wydaniem zwykle brakuje czasu.',
    93: 'Przyda się przy zgłaszaniu błędów i czytaniu cudzego kodu. Połowa odpowiedzi w sieci dotyczy drugiego narzędzia. Kto zna odpowiedniki, przełoży je w minutę, zamiast szukać dalej.',
    94: 'Błędem jest dopiero ten sam moduł opisany dwa razy. Każdy wrapper dotyczy swojego katalogu i swojego narzędzia. CI uruchamia wtedy dwa osobne zadania, najlepiej tylko dla zmienionego projektu.',
    95: 'Zajmuje to godziny, a nie tygodnie. clean robi odwrotnie, bo usuwa gotowe wyniki. Jeden wielki moduł też szkodzi: nie da się go budować równolegle. Każdą zmianę zmierz osobno.',
    96: 'Zależności są zapisane w tym pliku, więc łatwiej je potem przenieść. Ivy używa tych samych repozytoriów co Maven, a zapis org, name i rev odpowiada grupie, nazwie i wersji.',
    97: 'Zmienia za to wygodę i czas pracy zespołu. Kompiluje zawsze ten sam javac. Ant też uruchomi testy i użyje bibliotek, tylko trzeba mu to dokładnie opisać.',
    98: 'Każdemu punktowi daj wagę ważną dla waszego zespołu. Czas pierwszego budowania zależy głównie od pobierania bibliotek, więc mierz też drugie. Opinie z sieci nie znają waszego projektu.',
    99: 'Testy uruchomi dopiero gradle test, check lub build. Najnowszą wersję wybiera Gradle, a Maven najbliższą. Target clean trzeba w Ant napisać, a w katalogu target zapisuje Maven.',
    100: 'Dobry wybór da się uzasadnić jednym zdaniem i liczbą. Długość zapisu i data wydania narzędzia nie mówią, czy zespół poradzi sobie z nim za rok. A to właśnie on będzie poprawiał błędy.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: ten sam kod, inny wynik testów', t: 'Jeden katalog, ten sam kod i dwa opisy budowania. W metodzie `gross` jest usterka, a test ją wykrywa. Klasa testu nazywa się `PriceCheck`.\n\n1. **`mvn package`.** Zielono. Maven szuka testów po nazwie klasy, a `PriceCheck` nie pasuje do żadnego wzorca. Linii „Tests run” nie ma wcale.\n2. **`gradle build`.** Czerwono. Gradle zagląda do klas i szuka `@Test`, więc test się uruchamia.\n3. **`gradle jar`.** Zielono. Ten task nie potrzebuje testów. W Mavenie odpowiednik, czyli `package`, by je uruchomił.\n4. **Zmiana nazwy na `PriceTest`.** Teraz oba narzędzia mówią to samo.\n\nKto przechodzi z Gradle na Mavena, może w ten sposób stracić część testów i tego nie zauważyć. Zawsze porównaj ich **liczbę**.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId><artifactId>app</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>5.12.2</version><scope>test</scope>
        </dependency>
    </dependencies>
</project>
=== settings.gradle.kts ===
rootProject.name = "app"
=== build.gradle.kts ===
plugins { java }
repositories { mavenCentral() }
dependencies {
    testImplementation("org.junit.jupiter:junit-jupiter:5.12.2")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}
tasks.test { useJUnitPlatform() }
=== src/main/java/Price.java ===
public class Price { public static int gross(int net) { return net + net * 20 / 100; } }
=== src/test/java/PriceCheck.java ===
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
class PriceCheck { @Test void addsTax() { assertEquals(123, Price.gross(100)); } }
=== polecenia ===
mvn package
# [INFO] BUILD SUCCESS
gradle build                                  # błąd
# PriceCheck > addsTax() FAILED
# BUILD FAILED …
gradle -q jar
ls build/libs
# app.jar
sed 's/PriceCheck/PriceTest/' src/test/java/PriceCheck.java > src/test/java/PriceTest.java && rm src/test/java/PriceCheck.java
mvn package                                   # błąd
# [ERROR]   PriceTest.addsTax:3 expected: <123> but was: <120>
# [INFO] BUILD FAILURE
sed -i 's/20 \/ 100/23 \/ 100/' src/main/java/Price.java
mvn package
# [INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
# [INFO] BUILD SUCCESS
gradle build
# BUILD SUCCESSFUL …`,
    grafika: { plik: 'gdzie-sie-roznia', svg: ['tabele', { title: 'Gdzie Maven i Gradle dają różny wynik?', alt: 'Tabela pięciu różnic między Mavenem i Gradle: wybór wersji przy konflikcie, szukanie testów, pakowanie bez testów, katalog z wynikiem i znaczenie opcji P.', note: 'Te pięć wierszy sprawdź, zanim powiesz „zbudowałem to samo”.', tables: [{ name: 'Ta sama praca, inne zasady', cols: ['sprawa', 'Maven', 'Gradle'], rows: [['konflikt wersji', 'najbliższa w drzewie', 'najnowsza'], ['które klasy testuje', 'po nazwie, *Test', 'po @Test'], ['sam JAR', 'mvn package, z testami', 'gradle jar, bez testów'], ['katalog z wynikiem', 'target', 'build'], ['opcja -Px', 'włącza profil x', 'ustawia właściwość x']], cell: { '0,1': 'host', '0,2': 'net', '1,1': 'host', '1,2': 'net', '2,1': 'host', '2,2': 'net', '3,1': 'host', '3,2': 'net', '4,1': 'host', '4,2': 'net' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wyrównaj wersje w dwóch narzędziach', t: 'Projekt wpisuje starą bibliotekę `slf4j-api` 1.7.36 i nowy Logback, który potrzebuje 2.x. Program wypisuje jedną linię logu.\n\n1. **Maven** zostawia 1.7.36, bo jest wpisana wprost w projekcie. Program działa, ale **logu nie ma**. Stara wersja nie umie znaleźć nowego Logbacka.\n2. **Gradle** z tymi samymi wpisami bierze 2.0.17. Log jest.\n3. **Nie ma tu błędu narzędzia.** Oba zrobiły to, co mają w zasadach. Błędny jest nasz wpis.\n4. **Naprawa.** Wpisujemy w Mavenie 2.0.17. Wynik jest taki sam w obu.\n5. **Dowód.** Porównujemy listy bibliotek poleceniem `diff`. Gdy nic nie wypisze, listy są równe.\n\nPunkt 5 zrób przy każdej zmianie narzędzia. Różnica w jednej bibliotece potrafi wyjść dopiero po tygodniu działania.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>shop</groupId><artifactId>app</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <dependencies>
        <dependency><groupId>org.slf4j</groupId><artifactId>slf4j-api</artifactId><version>1.7.36</version></dependency>
        <dependency><groupId>ch.qos.logback</groupId><artifactId>logback-classic</artifactId><version>1.5.18</version></dependency>
    </dependencies>
</project>
=== settings.gradle.kts ===
rootProject.name = "app"
=== build.gradle.kts ===
plugins { application }
repositories { mavenCentral() }
dependencies {
    implementation("org.slf4j:slf4j-api:1.7.36")
    implementation("ch.qos.logback:logback-classic:1.5.18")
}
application { mainClass = "App" }
=== src/main/resources/logback.xml ===
<configuration>
    <appender name="OUT" class="ch.qos.logback.core.ConsoleAppender"><encoder><pattern>%level %msg%n</pattern></encoder></appender>
    <root level="INFO"><appender-ref ref="OUT"/></root>
</configuration>
=== src/main/java/App.java ===
import org.slf4j.LoggerFactory;
public class App {
    public static void main(String[] args) {
        LoggerFactory.getLogger(App.class).info("zamowienie przyjete");
        System.out.println("koniec");
    }
}
=== polecenia ===
mvn -q package dependency:copy-dependencies
java -cp "target/app-1.0.jar;target/dependency/*" App 2> bledy.txt
# koniec
head -1 bledy.txt
# SLF4J: Failed to load class "org.slf4j.impl.StaticLoggerBinder".
gradle -q installDist
java -cp "build/install/app/lib/*" App
# INFO zamowienie przyjete
# koniec
ls target/dependency > maven.txt; ls build/install/app/lib | grep -v '^app' > gradle.txt
diff maven.txt gradle.txt                              # błąd
# < slf4j-api-1.7.36.jar
# > slf4j-api-2.0.17.jar
sed -i 's/1.7.36/2.0.17/' pom.xml
mvn -q clean package dependency:copy-dependencies
ls target/dependency > maven.txt
diff maven.txt gradle.txt && echo "te same biblioteki"
# te same biblioteki
java -cp "target/app-1.0.jar;target/dependency/*" App
# INFO zamowienie przyjete
# koniec` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **W Gradle test pada, a w Mavenie go nie ma.** Nazwa klasy nie pasuje do wzorca surefire.\n- **JAR powstał mimo zepsutych testów.** Użyto `gradle jar` albo `assemble` zamiast `build`.\n- **Ten sam zestaw bibliotek, a zachowanie inne.** Konflikt wersji rozwiązano inaczej. Porównaj listy plików.\n- **Skrypt wdrożenia nie znajduje pliku.** Szuka w `target`, a wynik jest w `build/libs`.\n- **`-Pprod` w Gradle nic nie zmienia.** To tylko właściwość. Nic jej nie czyta.\n- **Biblioteka jest w jednym narzędziu, a w drugim nie.** W projekcie są dwa opisy i ktoś zmienił tylko jeden.\n- **Po zmianie narzędzia budowanie trwa tyle samo.** Czas zajmują testy, a nie narzędzie.\n- **U kolegi Ant zachowuje się inaczej.** Nie ma wrappera, więc każdy ma inną wersję.' },
];
