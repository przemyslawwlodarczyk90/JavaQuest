// 11/03 Ant podstawy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Ant to najstarsze z trzech narzędzi. Nowych projektów raczej się w nim nie zaczyna, ale w firmach nadal działają systemy z plikiem `build.xml`. Nauczysz się go czytać, uruchamiać i bezpiecznie zmieniać.\n\nPo tej lekcji będziesz umieć:\n\n- znaleźć w obcym pliku cele i ich zależności,\n- przewidzieć, co i w jakiej kolejności się wykona,\n- zatrzymać budowanie po nieudanym teście,\n- ominąć pułapki właściwości i warunków.' },
    2: { t: '- **Projekt** (`project`): cały plik `build.xml`.\n- **Cel** (`target`): nazwany krok, na przykład `compile`.\n- **Zadanie** (`task`): jedna czynność w celu, na przykład `javac` albo `copy`.\n\nAnt nie zna żadnego układu katalogów. Robi dokładnie to, co napiszesz. Mówi się, że jest **imperatywny**: opisujesz kolejne czynności, a nie sam wynik. Daje to pełną swobodę, ale każdy projekt trzeba poznać osobno.\n\nW Mavenie jest odwrotnie: podajesz nazwę i biblioteki, a kroki są gotowe.' },
    3: { t: 'Na kartce masz: „goście — najpierw obiad i sprzątanie”, „obiad — najpierw zakupy”. Mówisz tylko „goście”, a reszta wynika z kartki. W Ancie takim „najpierw” jest `depends`.\n\nKolejność notatek na kartce nic nie znaczy. Liczy się tylko to, co przed czym musi być zrobione.' },
    4: { t: 'Ant sam dokłada wcześniejsze. Każdy z nich wykona się w tym przebiegu raz, nawet gdy potrzebują go dwa inne cele:' },
    5: { t: 'Zapisz plik w głównym katalogu projektu i wpisz `ant`. Atrybut `default` mówi, co zrobić bez podania celu. `includeantruntime="false"` pilnuje, by klasy samego Anta nie trafiły na classpath programu:' },
    6: { t: 'Najpierw zapytaj plik, co potrafi. Nie uruchamiaj na ślepo celów takich jak `deploy`, dopóki ich nie przeczytasz. Słowo bez myślnika to zawsze nazwa celu. Kilka celów wykona się po kolei, a błąd w pierwszym zatrzyma następne:' },
    7: { t: 'Typowy zestaw celów w starym projekcie. `javac` w Ancie porównuje **daty** plików i kompiluje tylko nowsze. O usuniętych klasach i zmienionych stałych nie wie, dlatego istnieje cel `clean`. Manifest z `Main-Class` jest po to, by gotowy plik ruszył przez `java -jar`:' },
    8: { t: 'To nie jest zmienna z Javy. Pierwsza wartość wygrywa, a następne są pomijane bez błędu. Dzięki temu `-Dversion=1.4` z polecenia ma pierwszeństwo, a wartości domyślne wpisuje się **po** wczytaniu pliku z ustawieniami:' },
    9: { t: '- Stare systemy w bankach, urzędach i fabrykach.\n- Skrypty wdrożeniowe: kopiowanie, pakowanie, podmiana tekstów.\n- Maven potrafi wywołać Anta przez `maven-antrun-plugin`, a Gradle umie wczytać `build.xml`.\n- W ogłoszeniach: „utrzymanie i rozwój istniejącego systemu”.\n\nBiblioteki leżą tam zwykle w katalogu `lib`, bo Ant sam ich nie pobiera. Zanim cokolwiek zmienisz, sprawdź, kto woła dany cel: inny cel, skrypt czy serwer CI.' },
    10: { t: '- `if="debug"` sprawdza, czy właściwość **istnieje**. Przy `-Ddebug=false` cel też się wykona. Pisz `if="${debug}"`.\n- `<java>` bez `failonerror="true"` nie zatrzyma budowania po błędzie testów.\n- Nieznana właściwość nie daje błędu. Zostaje tekst `${nazwa}`, a czasem katalog o takiej nazwie.\n- `ant a b`: wspólny wcześniejszy krok wykona się **dwa razy**, bo to dwa przebiegi.\n- Cel pominięty przez `if` i tak uruchomi swoje `depends`.\n- `<delete dir="${out}"/>` ze złą wartością skasuje nie to, co trzeba. Najpierw sprawdź ją przez `fail`.' },
    11: { t: 'Program testów kończy się kodem 1, a Ant i tak pisze BUILD SUCCESSFUL. W logu zostaje tylko mała linia „Java Result: 1”, której nikt nie czyta. Zepsuty program zostanie potem spakowany i wysłany jak każdy inny:' },
    12: { t: 'Jeden atrybut decyduje, czy zepsuty program trafi do klienta. Drugi krok to `depends="test"` przy celu `jar`. Dzięki niemu nikt nie musi pamiętać o testach:' },
    13: { t: '- Istniejący projekt z `build.xml`: tak, poznaj go i poprawiaj małymi krokami.\n- Nowy projekt: Maven lub Gradle.\n- Kilka plików do skopiowania: wystarczy skrypt.\n\nPrzed zmianą starego pliku zapisz wynik budowania, żeby mieć z czym porównać. Działającego systemu nie przepisuj tylko dlatego, że narzędzie jest stare.' },
    14: { t: '- `<echo>`: napis.\n- `<mkdir>`, `<copy>`, `<move>`, `<delete>`: pliki i katalogi.\n- `<javac>`, `<java>`, `<jar>`: Java.\n- `<property>`, `<available>`, `<condition>`: wartości i warunki.\n- `<fail>`: przerwij z komunikatem.\n- `<fileset>`: wybór plików, np. `**/*.java` we wszystkich podkatalogach.\n- `<exec>`: program spoza Javy, np. `git`. Też potrzebuje `failonerror="true"`.' },
    15: { t: '- Ant wykonuje cele z `build.xml`, a `depends` ustala, co ma być wcześniej.\n- Właściwość ustawia się raz, pierwsza wartość wygrywa.\n- Pilnuj `failonerror`, `includeantruntime="false"` i warunku `if="${…}"`.\n- Po usunięciu klasy lub zmianie stałej buduj od `clean`.\n- W nieznanym projekcie zacznij od `ant -p`.' },
  },
  o: {
    13: { A: 'Plikiem wynikowym budowania', C: 'Pojedynczą czynnością, np. copy', D: 'Katalogiem na klasy' },
    14: { A: 'Od samego ant, żeby zobaczyć wynik', B: 'Od przepisania na Gradle', C: 'Od ant clean' },
    15: { D: 'BUILD FAILED, ale dopiero po celu jar' },
    16: { A: 'Żeby Ant nie uruchamiał programu po kompilacji', B: 'Żeby wyłączyć ostrzeżenia kompilatora', D: 'Żeby kompilować inną wersją Javy' },
    18: { B: 'Zostanie w build, ale nie trafi do JAR', C: 'Ant zgłosi brak kodu źródłowego' },
    20: { B: 'Pliki .java dokładnie dwa katalogi niżej', D: 'Pliki .java i wszystkie inne w katalogu' },
    21: { D: 'Ant porówna treść i nadpisze różne' },
    24: { A: 'Kod Java ma błąd składni', B: 'Cel o tej nazwie nie istnieje', D: 'Zadanie zabroniono uruchamiać' },
    26: { A: 'location wczytuje wartość z pliku', B: 'value można zmienić, a location nie' },
    27: { D: 'Obojętnie, plik zawsze wygrywa' },
    29: { A: 'Zapisać je w Base64', C: 'Przenieść je do właściwości na końcu pliku', D: 'Usunąć je w następnym commicie' },
    30: { A: 'Bo fail cofnie wysłane pliki', B: 'Bo fail powtórzy wysyłanie po błędzie', C: 'Bo bez fail deploy nie ma dostępu do serwera' },
    31: { C: 'Każdy cel trzeba wywołać osobno', D: 'Kroki mają stałą, wbudowaną kolejność' },
    32: { D: 'W katalogu src' },
    33: { C: 'Przez <copy> z adresem strony', D: 'Przez atrybut classpath w javac' },
    34: { A: 'Wskazuje katalog z biblioteką Anta', B: 'Ustawia katalog na wyniki' },
    35: { B: 'antcall do obu', C: 'depends między nimi', D: 'Osobny build.xml' },
    36: { D: 'clean potraktuje compile jako swój argument' },
    37: { A: 'Bo depends przyjmuje tylko cele z zadaniami', C: 'Bo clean wykona się po kompilacji', D: 'Bo Ant zgłosi koło w zależnościach' },
    40: { A: '0', B: '-1, ale tylko w Windows', D: 'Liczba nieudanych celów' },
    41: { A: 'cp potrzebuje pełnej ścieżki', C: 'Oba polecenia ruszą naraz', D: 'ant nie zdąży zapisać pliku' },
    42: { A: 'Żeby wypisać listę plików', B: 'Żeby dołączyć biblioteki', C: 'Żeby podpisać plik JAR' },
    43: { B: 'Program i Ant działają na zmianę', C: 'Testy ruszają równolegle', D: 'Błąd programu zawsze zatrzyma Anta' },
    44: { A: 'BUILD FAILED z ładnym komunikatem', B: 'Zawsze udanego budowania', D: 'Automatycznego włączenia fork' },
    45: { A: 'Żeby skorzystać z nowości Javy 25', C: 'Żeby Ant pobrał Javę 21', D: 'Żeby zmienić Javę, na której działa Ant' },
    47: { D: 'Tylko w celach, które od niego zależą' },
    48: { A: 'antcall pomija zależności celu', B: 'depends można użyć tylko raz w pliku', D: 'depends uruchamia osobną Javę' },
    49: { A: 'Przepisać całość na Gradle w weekend', C: 'Usunąć cele bez opisu', D: 'Dopisywać nowe cele, starych nie czytać' },
    50: { A: 'Nie ma atrybutu depends', B: 'Jest na końcu pliku', C: 'Nie ma opisu w ant -p' },
    51: { B: 'Tak, wystarczy ustawienie IDE', C: 'Tak, jeśli IDE tworzy JAR', D: 'Nie, bo IDE czyta z niego listę klas' },
    52: { A: 'Dodać import w kodzie', B: 'Skopiować ją do katalogu src', D: 'Dopisać ją w atrybucie depends' },
    53: { A: 'Nic, tak pisze się ścieżki w Windows', C: 'Dwukropek zakończy wartość', D: 'Ant potraktuje ścieżkę jako nazwę celu' },
    54: { A: 'Nie, trzeba pisać \\', C: 'Tylko w location' },
    56: { D: 'Tak, ale trzeba dodać puste echo' },
    57: { C: 'Nie pojawi się w logu', D: 'Wykona się przed każdym celem' },
    59: { B: 'Default nie może mieć zależności', C: 'Deploy wykona się wtedy dwa razy', D: 'Serwer CI nie znajdzie innych celów' },
    60: { A: 'spawn="true"', B: 'fork="true"', D: 'os="Linux"' },
    61: { A: 'Wpisać go ręcznie w build.xml', C: 'Użyć ${git.commit}, Ant ją zna', D: 'Dodać katalog .git do JAR' },
    62: { B: 'Ant pominie to zadanie', C: 'Tekst urwie się przed znakiem' },
    64: { A: 'Plik build.xml w bieżącym katalogu', B: 'Polecenie z JDK', D: 'Skrypt antw z projektu' },
    65: { A: 'Nic, build.xml działa tak samo w każdej', C: 'Wpisać wersję w atrybucie name', D: 'Dodać do projektu skrypt gradlew' },
    66: { A: 'Tylko cel i jego zależności', B: 'Od początku do tego celu', C: 'Raz na każdy wykonany cel' },
    67: { B: 'Ant: gotowe fazy; Maven: piszesz kroki', C: 'Ant: tylko kompiluje; Maven: także testuje', D: 'Ant: pliki XML; Maven: pliki Groovy' },
    69: { A: 'Zmienić mu nazwę na czytelną', C: 'Usunąć i zobaczyć, kto się zgłosi', D: 'Zostawić, skoro działa' },
    70: { A: 'Pełne ścieżki z jednego komputera', B: 'Zmienna PATH z katalogiem projektu', C: 'Kopia pliku w każdym katalogu' },
    71: { D: 'Gdy skip.tests ma wartość false' },
    74: { A: 'Pominie go zawsze', B: 'Poprawi datę pliku', C: 'Przerwie budowanie' },
    75: { B: 'ant jar bez czyszczenia', C: 'ant compile, bo testy trwają długo', D: 'ant -v i zapis logu' },
    76: { A: 'jar nie kompresuje plików', B: 'zip nie przyjmie plików .class', D: 'zip układa pliki bez katalogów' },
    77: { A: 'Bo najpierw go czyści', C: 'Bo tworzy drugi z numerem', D: 'Bo ma domyślnie failonerror="false"' },
    78: { A: 'Sam utworzy katalog', B: 'Zapisze klasy obok kodu', C: 'Pominie kompilację' },
    79: { B: 'ant -p i czytania opisów', C: 'ant -q', D: 'ant -version' },
    80: { A: 'javac czyta je zbyt wolno', B: 'Ant czyta je w losowej kolejności' },
    81: { A: 'Uruchomić go nocą, gdy nie ma ruchu', C: 'Usunąć z niego depends', D: 'Uruchomić z opcją -v' },
    83: { B: 'Żeby zatrzymać budowanie', C: 'Żeby napis trafił do pliku', D: 'Żeby budowanie skończyło się kodem 1' },
    84: { A: 'Tak, zadaniem foreach', B: 'Tak, atrybutem repeat', D: 'Tak, w macrodef z count' },
    85: { A: 'Napisać o tym na czacie zespołu', C: 'Usunąć cel, który jej wymaga', D: 'Dodać wartość w swoim local.properties' },
    86: { A: 'Testy uruchomią się przy starcie', B: 'jar zgłosi powtórzone klasy', C: 'Program nie znajdzie klasy Main' },
    87: { B: 'Plik build.xml', C: 'Katalog z testami', D: 'Plik local.properties.example' },
    88: { A: 'Z listy ant -p', B: 'Z komunikatów kompilatora', D: 'Z historii Git' },
    89: { D: 'exit' },
    90: { A: 'Skopiować je do obu plików', B: 'Połączyć oba projekty w jeden', C: 'Wywołać je przez exec' },
    91: { B: 'Tak, klasy będą uszkodzone', C: 'Tak, trzeba zmienić wersję Javy', D: 'Nie, i nie da się go usunąć' },
    92: { A: 'Czy CI ma tę samą nazwę katalogu', B: 'Czy cel ma opis', D: 'Czy plik build.xml ma dobrą datę' },
    93: { C: 'atrybut depends="Ala"', D: '<jvmarg value="Ala"/> w środku' },
    95: { C: 'Tak, build.xml działa jako pom.xml', D: 'Nie, Maven nie zna zadań' },
    97: { A: 'Datę i rozmiar pliku', C: 'Sumy kontrolne obu JAR', D: 'Log budowania' },
    98: { A: 'Pełne ścieżki, hasła, brak opisów', B: 'Jeden cel robiący wszystko', C: 'Default ustawiony na deploy' },
    99: { B: 'Sam znajduje i pobiera biblioteki', D: 'Sam wykrywa usunięte klasy' },
    100: { A: 'Ant sam zatrzymuje się po nieudanych testach, więc wystarczy je dodać', B: 'Właściwości działają jak zmienne Javy i można je zmieniać w celach', D: 'Stary projekt z Antem najlepiej od razu przepisać na nowsze narzędzie' },
  },
  w: {
    1: 'depends mówi, co ma się wykonać wcześniej. Kolejność celów w pliku nie ma znaczenia, więc compile może stać niżej, a i tak ruszy pierwszy.',
    2: 'Właściwość ustawia się raz. Drugie ustawienie jest pomijane i nie ma błędu. W Javie wygrałaby ostatnia wartość, dlatego tak łatwo się pomylić.',
    3: 'Ant zostawia tekst bez zmian i nie ostrzega. Po takiej pomyłce mkdir potrafi utworzyć katalog o nazwie ${otu}, a klasy lądują właśnie tam.',
    4: 'if="debug" pyta tylko, czy właściwość istnieje, a false to też jakaś wartość. Wartość sprawdza zapis if="${debug}".',
    5: 'W jednym przebiegu wspólny cel wykona się raz. Przy „ant a b” byłyby to dwa przebiegi i init wykonałby się dwa razy.',
    6: 'Wartość z polecenia jest ustawiona przed wczytaniem pliku, więc wygrywa z tą zapisaną w środku. Tak podaje się wersję z serwera CI.',
    7: 'fail przerywa budowanie w tym miejscu. Wcześniejsze czynności już się wykonały i nikt ich nie cofa, więc sprawdzaj warunki na początku celu.',
    8: 'available nie ustawi właściwości, gdy pliku nie ma. Cel z if zostaje więc pominięty, a działa ten z unless. Tak wygląda if–else w Ancie.',
    9: 'env ma wartość test, więc porównanie z prod jest fałszywe i bierze się else. Bez else właściwość host nie powstałaby wcale.',
    10: 'Ant wykrywa „Circular dependency”, zanim cokolwiek uruchomi. Nie ma od czego zacząć: a czeka na b, a b na a. Rozdziel wspólną część.',
    11: 'Zadania poza celami wykonują się przy każdym uruchomieniu, zanim ruszy pierwszy cel. Nie wpisuj tam nic, co zmienia pliki, bo ruszy nawet przy clean.',
    12: 'Ant idzie od lewej: najpierw b, potem a, a na końcu sam cel c. Kolejność w pliku ani alfabet nie mają tu żadnego znaczenia.',
    13: 'Wołasz go po nazwie: ant compile. W środku są zadania, np. javac. To zadanie jest pojedynczą czynnością, a cel grupuje ich kilka.',
    14: 'Nie uruchamiaj na ślepo celów takich jak deploy lub clean-all. Nawet samo „ant” wykona cel domyślny, a nie wiesz jeszcze, co on robi.',
    15: 'Ant tylko wypisze „Java Result: 1” i pójdzie dalej. Zepsuty program zostanie spakowany. Dodaj failonerror="true".',
    16: 'Bez tego Ant też ostrzega. Kod mógłby przypadkiem użyć klas, których u klienta nie ma, a u ciebie wszystko by się kompilowało.',
    17: 'Zadanie javac w Ancie porównuje daty plików .java i .class. Sam kompilator tego nie robi: wywołany ręcznie skompilowałby wszystko.',
    18: 'Ant nie wie, że plik był usunięty, bo patrzy tylko na istniejące pliki .java. Stara klasa trafi nawet do JAR. Potrzebny jest cel clean.',
    19: 'Liczba jest wkopiowana do Main.class, a Ant skompiluje tylko zmieniony plik. Tu bezpieczne jest „ant clean compile”.',
    20: 'Jedna gwiazdka to dowolna nazwa, a dwie to dowolna liczba katalogów, także zero. Dlatego wzorzec obejmuje też pliki na samej górze.',
    21: 'Domyślnie kopiuje tylko nowsze źródła, bo patrzy na daty, a nie na treść. Wymusza to overwrite="true". Przyda się po podmianie ustawień.',
    22: 'Słowo bez opcji Ant potraktuje jako nazwę celu, a nie pliku. Opcja -D ustawia właściwość, a -p tylko wypisuje listę celów.',
    23: 'Brakuje e na końcu. Polecenie ant -p pokaże dostępne nazwy razem z opisami. Ant nie podpowiada podobnych nazw, więc trzeba sprawdzić samemu.',
    24: 'Literówka albo brak biblioteki z dodatkowym zadaniem. Znane zadanie, np. scp, też może potrzebować JAR-a. Błąd w kodzie Java zgłosiłby kompilator.',
    25: 'Potrzebne jest JDK, bo samo środowisko uruchomieniowe nie ma javac. Sprawdź też, którą Javę widzi Ant: ant -diagnostics.',
    26: 'Pełna ścieżka działa też wtedy, gdy plik jest wołany z innego katalogu. value zostawia tekst bez zmian, więc pasuje do numerów i nazw.',
    27: 'Pierwsze ustawienie wygrywa, więc plik musi być wczytany wcześniej. Wartość domyślna zadziała tylko wtedy, gdy plik jej nie podał.',
    28: 'Wygodne dla opcjonalnych ustawień. Gdy plik jest konieczny, sprawdź go przez available i fail, bo inaczej w celach zostaną teksty ${…}.',
    29: 'Historia Git nadal zna stare hasło, więc samo usunięcie nie wystarczy. Do odczytu ze środowiska służy <property environment="env"/>.',
    30: 'Lepszy jasny komunikat na początku niż katalog „${version}” na serwerze. fail niczego nie cofa, dlatego musi stać przed wysyłaniem.',
    31: 'Maven wie, jak zbudować JAR, wystarczy mu nazwa projektu. Antowi trzeba napisać każdy krok. Kolejność i tak wylicza sam, z depends.',
    32: 'src to tylko zwyczaj, a src/main/java to układ Mavena. Brak stałego układu oznacza, że każdy projekt trzeba poznać osobno.',
    33: 'W starych projektach JAR-y często leżą w katalogu lib i nikt nie pamięta ich wersji. Ivy poznasz w lekcji 9.',
    34: 'Bez niego jest to katalog z plikiem build.xml. Dzięki temu ścieżki nie zależą od miejsca, w którym wpisano polecenie.',
    35: 'Makro z atrybutem działa jak metoda z parametrem: treść piszesz raz, a nazwę podajesz przy użyciu. antcall też by zadziałał, ale powtarza zależności.',
    36: 'Każdy cel z listy to osobny przebieg razem ze swoimi zależnościami. Cele idą po kolei, nigdy równocześnie, a błąd w pierwszym zatrzyma drugi.',
    37: 'Na serwerze CI budowanie od zera jest dobre. Na laptopie traci się pomijanie niezmienionych plików, a przy dużym projekcie to minuty za każdym razem.',
    38: 'Zła wartość z zewnątrz, np. katalog domowy, skasuje zupełnie co innego. Pozostałe linie najwyżej zostawią zbędny plik albo dziwny napis.',
    39: 'Tryb -v pokaże pominięte pliki i powód. Tryb -q pokazuje mniej niż zwykle, a -p w ogóle nie buduje, tylko wypisuje cele.',
    40: 'Dzięki temu serwer CI rozpozna porażkę. Uważaj na skrypty, które ten kod gubią, bo wykonują po Ancie jeszcze jedno polecenie.',
    41: 'Średnik uruchamia drugie polecenie zawsze. Napisz „ant jar && cp …” albo set -e na początku. Wtedy błąd zatrzyma kopiowanie.',
    42: 'Atrybut Main-Class. Bez niego java -jar zgłosi „no main manifest attribute”. Bibliotek manifest nie dołącza, może tylko wskazać ich miejsce.',
    43: 'System.exit w programie nie zaszkodzi wtedy Antowi, a pamięć ustawisz osobno. O zatrzymaniu po błędzie nadal decyduje failonerror.',
    44: 'Ant pilnował tego starym mechanizmem, którego w nowych wersjach Javy już nie ma. Ustaw fork, a program skończy tylko własną Javę.',
    45: 'Pilnuje wersji klas i dostępnych metod. Bez niego serwer zgłosi UnsupportedClassVersionError. Sam Ant nadal działa na twojej Javie 25.',
    46: 'Oryginał zostaje bez zmian, więc następne budowanie znów ma co podmienić. Nie używaj filtrów przy obrazkach, bo mogą je uszkodzić.',
    47: 'Kolejność celów wpływa więc na wartości: kto ustawi pierwszy, ten wygrywa. Wartość lokalną, widoczną tylko w jednym celu, daje zadanie local.',
    48: 'Właściwości ustawione w środku antcall nie wrócą do reszty pliku. Zwykle wystarczy depends, a przy powtórkach z parametrem macrodef.',
    49: 'Po każdej zmianie porównaj zawartość JAR z poprzednią. Małe kroki łatwo cofnąć, a przy wielkim przepisaniu nie wiadomo, co zepsuło wynik.',
    50: 'Sprawdź depends, antcall, skrypty i zadania CI. Brak opisu nic nie mówi, w starych plikach to norma. Potem usuń cel w osobnym commicie.',
    51: 'Liczy się sposób budowania wersji dla klienta. IDE ma własne ustawienia i nie wykona dodatkowych kroków, np. wpisania numeru wersji.',
    52: 'Import w kodzie mówi, czego używasz, ale nie gdzie to leży. Przy kilku JAR-ach wygodniejszy jest element path. To temat lekcji 5.',
    53: 'W pliku .properties pisz C:/build/out albo podwójne ukośniki. Tekst \\b czy \\o straci ukośnik i powstanie dziwna nazwa katalogu.',
    54: 'Ant zamienia też : i ; w classpath. Dlatego jeden plik działa w obu systemach. To jedna z przewag nad zwykłym skryptem powłoki.',
    55: 'Zależność sprawia, że nikt nie musi pamiętać o testach. Bez niej „ant jar” działa szybko i cicho, a błąd znajdzie dopiero klient.',
    56: 'Np. all depends="jar, docs". Jedna nazwa zamiast dwóch. Ant wykona zależności, a sam pusty cel po prostu nic do nich nie doda.',
    57: 'Ant uzna myślnik za opcję. To zwyczaj dla celów pomocniczych, które same nie mają sensu. W depends działają zupełnie normalnie.',
    58: 'Brak default nie jest błędem, więc zobaczysz BUILD SUCCESSFUL, choć nic nie zbudowano. Dodaj default, np. jar.',
    59: 'Osoba bez wiedzy o projekcie wpisze samo „ant”, żeby się rozejrzeć. Domyślny cel powinien być nieszkodliwy, np. compile albo jar.',
    60: 'Domyślnie exec też pozwala iść dalej po kodzie innym niż zero, tak samo jak java. spawn zostawia program w tle i w ogóle nie czeka na wynik.',
    61: 'exec z outputproperty zapisze wynik „git rev-parse” do właściwości. Dzięki temu z JAR od klienta odczytasz, z jakiego kodu powstał.',
    62: 'Pisz &lt;, a zamiast & pisz &amp;. To zasady XML, nie Anta. Przez taki znak nie ruszy żaden cel, nawet zupełnie niezwiązany.',
    63: 'Zapis // lub # Ant potraktuje jak zwykły tekst w XML. W środku komentarza nie może być dwóch myślników obok siebie.',
    64: 'Musi być w PATH. Plik build.xml to tylko dane, które ten program czyta. IntelliJ IDEA potrafi też uruchomić cele własnym Antem.',
    65: 'Pomoże antversion z fail albo obraz Dockera do budowania. Ant nie ma wrappera jak Gradle, więc sam nie pobierze właściwej wersji.',
    66: 'Dlatego błąd XML na końcu pliku zepsuje też cel z początku. Zadania poza celami także wykonają się zawsze, bez względu na wybór celu.',
    67: 'Dodaj, że Maven sam pobiera biblioteki, a Ant potrzebuje do tego Ivy. Oba czytają pliki XML, więc nie w zapisie leży różnica.',
    68: 'Przeniesienie kosztuje i niesie ryzyko. Zrób je, gdy da zysk. Spring, Android i Maven Central mają gotowe wsparcie dla nowszych narzędzi.',
    69: 'Atrybut description pojawi się na liście ant -p. Usunięcie „na próbę” bywa kosztowne: cel mógł służyć raz w roku, przy zamknięciu ksiąg.',
    70: '„ant -f sklep/build.xml” zadziała wtedy z każdego miejsca. Pełna ścieżka z twojego dysku nie zadziała u nikogo innego.',
    71: 'ant -Dskip.tests=1 go pominie. Uwaga: skip.tests=false też go pominie, bo unless pyta, czy właściwość istnieje, a nie jaką ma wartość.',
    72: 'Najpierw wykonują się zależności, a dopiero potem Ant sprawdza warunek. Dzięki temu zależność może ustawić właściwość, od której zależy cel.',
    73: 'Porównuje daty plików z datą archiwum. Jeśli pakuje zawsze, coś zmienia pliki w build, np. kopiowanie z overwrite="true".',
    74: 'Źródło wciąż wydaje się nowsze niż klasa. Ant wypisze o tym ostrzeżenie. Pomaga poprawienie zegara i daty pliku.',
    75: 'Pod warunkiem, że jar zależy od testów. Budowanie od zera wykryje resztki po usuniętych klasach, a serwer ma na to czas.',
    76: 'JAR też jest archiwum ZIP, ale z META-INF/MANIFEST.MF. Oba kompresują i oba zachowują katalogi. Dla Javy ważny jest właśnie manifest.',
    77: 'Można go bezpiecznie powtarzać przy każdym budowaniu. Zawartości nie rusza, więc stare klasy zostają. Tworzy też brakujące katalogi po drodze.',
    78: 'Dlatego zwykle jest cel init lub mkdir na początku compile. Sam javac w konsoli utworzyłby katalog, a zadanie Anta sprawdza go wcześniej.',
    79: 'Szczegółowy log mówi też o pominiętych próbach: „Override ignored for property”. To pokaże, że wartość ustawiono już wcześniej, gdzie indziej.',
    80: 'Wersję czasem podaje manifest, a czasem suma SHA-1 wpisana w wyszukiwarce Maven Central. Bez numeru nie sprawdzisz listy znanych dziur.',
    81: 'Najpierw przeczytaj, czy adres na pewno da się zmienić z zewnątrz. Jeśli plik ustawia go z -D, twoja wartość wygra, bo jest pierwsza.',
    82: 'Nazwy rozdziela przecinek i wykonają się od lewej. Dwa atrybuty o tej samej nazwie to błąd XML, a słowo and trafiłoby do nazwy celu.',
    83: 'Zwykłe echo i tak ma ten poziom. Napis z level="info" zniknie w trybie -q. Poziom to tylko widoczność: budowania zatrzymać nie może.',
    84: 'Pomaga zestaw ant-contrib albo macrodef. Gdy potrzebujesz logiki, to sygnał, by pomyśleć o Gradle, gdzie pętle są normalną częścią języka.',
    85: 'Projekt powinien sam tłumaczyć, czego potrzebuje. Wiadomość na czacie zginie, a twój local.properties nie trafia do Gita.',
    86: 'Kompiluj je do osobnego katalogu, np. build/test. Samo się nic nie uruchomi, ale JAR urośnie, a klient dostanie kod, którego nie potrzebuje.',
    87: 'Wyniki da się odtworzyć, a local.properties ma ustawienia jednej osoby, czasem z hasłem. Wzór z końcówką .example powinien być w Git.',
    88: 'Wzór zawiera nazwy i bezpieczne przykłady, bez haseł. Nowa osoba kopiuje plik, zmienia nazwę i wpisuje własne wartości.',
    89: 'Z atrybutami if i unless staje się warunkiem. Dodaj message z podpowiedzią, co zrobić. Zadań stop i exit w Ancie nie ma.',
    90: 'Cel o tej samej nazwie w głównym pliku zastąpi ten z importu, więc projekt może zmienić jeden krok. Kopie po roku zaczną się różnić.',
    91: 'Jedna poprawka usuwa ostrzeżenie i przypadkowe zależności od klas Anta. Same klasy programu są w porządku, wersja Javy też.',
    92: 'Częsty winowajca: wpis *.jar w .gitignore. U ciebie pliki leżą na dysku, więc nic nie widać. Pokaże to świeży git clone.',
    93: 'Każdy arg to jeden element args. jvmarg to co innego: opcja dla Javy, np. -Xmx. Spacje w value nie dzielą tekstu na dwa argumenty.',
    94: 'project to cały plik, target to krok, a task to czynność. Gdy pomylisz cel z zadaniem, trudno czytać komunikaty: mówią o nich osobno.',
    95: 'Przydaje się przy stopniowym przenoszeniu starego projektu: nietypowy krok zostaje w Ancie, a resztę robi już Maven.',
    96: 'Pod warunkiem, że test ma failonerror. Bez tego łańcuch wygląda dobrze, a i tak spakuje zepsuty kod. Potrzebne są obie rzeczy.',
    97: 'Rozpakuj oba i użyj diff -r. Same sumy JAR różnią się przez daty zapisane w środku, nawet gdy klasy są identyczne.',
    98: 'Pięć rzeczy, które oszczędzą nerwów następnej osobie. Dzięki opisom plik sam się tłumaczy, a wartości domyślne pozwalają zacząć od razu.',
    99: 'Taka swoboda jest zaletą i wadą: każdy projekt wygląda inaczej. Bibliotek, układu katalogów i starych klas musisz pilnować sam.',
    100: 'Z tą wiedzą odnajdziesz się w większości starych plików build.xml. Przepisanie na nowsze narzędzie to osobna decyzja, a nie pierwszy krok.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co naprawdę wykona Ant', t: 'Ant można uruchomić z programu w Javie. Robią tak inne narzędzia, a nam pozwala to zebrać wyniki w jednym miejscu. Potrzebna jest biblioteka `ant`. Każdy cel wypisuje swoją nazwę przez `<echo>`.\n\n1. **Jeden cel.** Prosimy o `goscie`. Zakupy są potrzebne dwa razy, a wykonują się raz.\n2. **Dwa cele w jednym poleceniu.** To dwa przebiegi, więc zakupy są dwa razy.\n3. **Właściwość z zewnątrz.** `-Dwersja=9` wygrywa z wartością w pliku. Druga `<property>` o tej samej nazwie też nic nie zmienia.\n4. **`if="debug"`.** Przy `debug=false` cel i tak się wykonuje, bo właściwość istnieje.\n5. **`if="${debug}"`** patrzy na wartość i cel pomija.\n6. **Nieznana właściwość.** Zostaje goły tekst `${katalog}`. Wyobraź go sobie w `<delete>`.\n\nW pracy najczęściej zobaczysz punkty 3 i 4: „zmieniłem w pliku, a nie działa” oraz „wyłączyłem, a i tak się robi”.', k: String.raw`import org.apache.tools.ant.*;

static class Echo implements BuildListener {                 // zbiera tylko napisy z <echo>
    final List<String> lines = new ArrayList<>();
    public void messageLogged(BuildEvent e) { if (e.getTask() != null && "echo".equals(e.getTask().getTaskName()) && e.getPriority() <= Project.MSG_WARN) lines.add(e.getMessage()); }
    public void buildStarted(BuildEvent e) { }
    public void buildFinished(BuildEvent e) { }
    public void targetStarted(BuildEvent e) { }
    public void targetFinished(BuildEvent e) { }
    public void taskStarted(BuildEvent e) { }
    public void taskFinished(BuildEvent e) { }
}

static List<String> ant(Path file, Map<String, String> properties, String... targets) {
    Project project = new Project();
    Echo echo = new Echo();
    project.addBuildListener(echo);
    project.init();
    properties.forEach(project::setUserProperty);            // to samo co -Dnazwa=wartość
    ProjectHelper.configureProject(project, file.toFile());
    project.executeTargets(new Vector<>(List.of(targets)));
    return echo.lines;
}

Path plik = Files.createTempFile("build", ".xml");
try {
    Files.writeString(plik, """
            <project default="goscie">
                <property name="wersja" value="1"/>
                <property name="wersja" value="2"/>

                <target name="zakupy"><echo>zakupy</echo></target>
                <target name="obiad" depends="zakupy"><echo>obiad</echo></target>
                <target name="sprzatanie" depends="zakupy"><echo>sprzatanie</echo></target>
                <target name="goscie" depends="obiad, sprzatanie"><echo>goscie</echo></target>

                <target name="wersja"><echo>${'$'}{wersja}</echo></target>
                <target name="zle" if="debug"><echo>szczegoly</echo></target>
                <target name="dobrze" if="${'$'}{debug}"><echo>szczegoly</echo></target>
                <target name="nieznana"><echo>usuwam ${'$'}{katalog}/stare</echo></target>
            </project>""");
    System.out.println("ant goscie: " + ant(plik, Map.of(), "goscie"));
    System.out.println("ant obiad sprzatanie: " + ant(plik, Map.of(), "obiad", "sprzatanie"));
    System.out.println("ant wersja: " + ant(plik, Map.of(), "wersja"));
    System.out.println("ant -Dwersja=9 wersja: " + ant(plik, Map.of("wersja", "9"), "wersja"));
    System.out.println("-Ddebug=false, if=debug: " + ant(plik, Map.of("debug", "false"), "zle"));
    System.out.println("-Ddebug=false, if=wartość: " + ant(plik, Map.of("debug", "false"), "dobrze"));
    System.out.println("-Ddebug=true, if=wartość: " + ant(plik, Map.of("debug", "true"), "dobrze"));
    System.out.println("nieznana: " + ant(plik, Map.of(), "nieznana"));
} finally {
    Files.delete(plik);
}
// ant goscie: [zakupy, obiad, sprzatanie, goscie]
// ant obiad sprzatanie: [zakupy, obiad, zakupy, sprzatanie]
// ant wersja: [1]
// ant -Dwersja=9 wersja: [9]
// -Ddebug=false, if=debug: [szczegoly]
// -Ddebug=false, if=wartość: []
// -Ddebug=true, if=wartość: [szczegoly]
// nieznana: [usuwam ${'$'}{katalog}/stare]`,
    grafika: { plik: 'warunek-if', svg: ['tabele', { title: 'Kiedy cel się wykona', alt: 'Tabela trzech zapisów warunku i czterech wartości właściwości debug. Zapis if równe debug wykonuje cel zawsze, gdy właściwość istnieje, nawet dla false. Zapis z dolarem i klamrami wykonuje cel tylko dla true. Zapis unless działa odwrotnie do pierwszego.', note: 'if="debug" pyta „czy istnieje?”, a if="${debug}" pyta „czy to prawda?”.', tables: [{ name: 'Właściwość debug i warunek celu', cols: ['polecenie', 'if="debug"', 'if="${debug}"', 'unless="debug"'], rows: [['ant', 'pomija', 'pomija', 'wykona'], ['ant -Ddebug=true', 'wykona', 'wykona', 'pomija'], ['ant -Ddebug=false', 'wykona!', 'pomija', 'pomija!']], cell: { '0,1': 'net', '0,2': 'net', '0,3': 'ok', '1,1': 'ok', '1,2': 'ok', '1,3': 'net', '2,1': 'no', '2,2': 'net', '2,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: cały build.xml', t: 'Oto pełny plik dla małego programu. Program w Javie tworzy projekt, uruchamia Anta i sprawdza wynik. Sam `build.xml` możesz skopiować do swojego katalogu i wpisać `ant`.\n\n1. **Nazwy na górze.** Katalogi są w dwóch właściwościach. Zmiana jednej linii zmienia cały plik.\n2. **Strażnik przed `clean`.** `<fail>` z `unless` pilnuje, żeby nie usuwać niczego przy pustej nazwie.\n3. **Łańcuch** `jar` → `test` → `compile`. Nikt nie musi pamiętać o testach.\n4. **Pierwsze uruchomienie** się udaje i powstaje działający plik.\n5. **Usterka w kodzie.** Test kończy się kodem 1, `failonerror` zatrzymuje budowanie, a pliku JAR nie ma.\n6. **Ten sam plik bez `failonerror`.** Ant zgłasza sukces i pakuje zepsuty program. Wynik 2 − 3 trafiłby do klienta.\n\nPorównaj dwa ostatnie wyniki. Różnią się jednym atrybutem.', k: String.raw`import org.apache.tools.ant.*;

static Path dir;

static String ant(String... targets) {
    Project project = new Project();
    project.init();
    project.setBaseDir(dir.toFile());
    ProjectHelper.configureProject(project, dir.resolve("build.xml").toFile());
    try {
        project.executeTargets(new Vector<>(List.of(targets)));
        return "BUILD SUCCESSFUL";
    } catch (BuildException e) {
        return "BUILD FAILED";
    }
}
static void write(String name, String text) throws IOException {
    Files.createDirectories(dir.resolve(name).getParent());
    Files.writeString(dir.resolve(name), text);
}
static String program() throws Exception {
    if (!Files.exists(dir.resolve("dist/app.jar"))) return "brak pliku JAR";
    Process p = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(), "-jar", dir.resolve("dist/app.jar").toString()).redirectErrorStream(true).start();
    return new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8).strip();
}

String buildXml = """
        <project name="kalkulator" default="jar">
            <property name="out"  value="build"/>
            <property name="dist" value="dist"/>

            <target name="clean" description="Usuwa wyniki">
                <fail unless="out" message="brak nazwy katalogu"/>
                <delete dir="${'$'}{out}"/>
                <delete dir="${'$'}{dist}"/>
            </target>
            <target name="compile" description="Kompiluje program i testy">
                <mkdir dir="${'$'}{out}"/>
                <javac srcdir="src" destdir="${'$'}{out}" includeantruntime="false" encoding="UTF-8"/>
            </target>
            <target name="test" depends="compile" description="Uruchamia testy">
                <java classname="Tests" classpath="${'$'}{out}" fork="true" failonerror="true"/>
            </target>
            <target name="jar" depends="test" description="Pakuje program">
                <mkdir dir="${'$'}{dist}"/>
                <jar destfile="${'$'}{dist}/app.jar" basedir="${'$'}{out}" excludes="Tests.class">
                    <manifest><attribute name="Main-Class" value="Main"/></manifest>
                </jar>
            </target>
        </project>""";

dir = Files.createTempDirectory("ant");
try {
    write("build.xml", buildXml);
    write("src/Main.java", "class Main { static int sum(int a, int b) { return a + b; } public static void main(String[] x) { System.out.println(\"2 i 3 daje \" + sum(2, 3)); } }");
    write("src/Tests.java", "class Tests { public static void main(String[] x) { if (Main.sum(2, 3) != 5) System.exit(1); } }");
    System.out.println("dobry kod: " + ant("clean", "jar") + ", " + program());

    write("src/Main.java", Files.readString(dir.resolve("src/Main.java")).replace("a + b", "a - b"));
    System.out.println("usterka: " + ant("clean", "jar") + ", " + program());

    write("build.xml", buildXml.replace(" failonerror=\"true\"", ""));
    System.out.println("usterka bez failonerror: " + ant("clean", "jar") + ", " + program());
} finally {
    try (Stream<Path> files = Files.walk(dir)) {
        for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
    }
}
// dobry kod: BUILD SUCCESSFUL, 2 i 3 daje 5
// usterka: BUILD FAILED, brak pliku JAR
// usterka bez failonerror: BUILD SUCCESSFUL, 2 i 3 daje -1` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **BUILD SUCCESSFUL, a program jest zepsuty.** `<java>` lub `<exec>` nie ma `failonerror="true"`.\n- **Zmiana właściwości w pliku nic nie daje.** Wartość ustawiono wcześniej: w pliku ustawień albo przez `-D`.\n- **Na dysku jest katalog o nazwie `${out}`.** Właściwości nie ma albo w nazwie jest literówka.\n- **Wyłączony cel i tak działa.** Warunek `if="debug"` sprawdza tylko istnienie.\n- **Usunięta klasa nadal działa.** `javac` w Ancie porównuje daty i nie usuwa starych plików. Zacznij od `clean`.\n- **„Target … does not exist”.** Literówka w nazwie celu. Sprawdź `ant -p`.\n- **Program działa z Antem, a sam nie.** Używa klas Anta. Dodaj `includeantruntime="false"`.\n- **Polskie litery są zepsute po kompilacji.** Brakuje `encoding="UTF-8"` w `<javac>`.' },
];
