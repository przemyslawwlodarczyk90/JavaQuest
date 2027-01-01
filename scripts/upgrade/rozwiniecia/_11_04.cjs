// 11/04 Układ projektu w Ancie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Gdzie ma leżeć kod, gdzie testy, a gdzie gotowy program? Ant ci tego nie powie, więc zespół musi się umówić. Zobaczysz sprawdzony układ katalogów i błędy, które wychodzą dopiero u klienta: brakujący plik, stary plik i zepsuty obrazek.\n\nPo tej lekcji będziesz umieć:\n\n- oddzielić to, co piszesz, od tego, co powstaje,\n- dostarczyć zasoby do gotowego programu i je odczytać,\n- wybrać między `copy`, `sync` i `clean`,\n- sprawdzić gotowy plik tak, jak zobaczy go klient.' },
    2: { t: '- **Piszesz ty**: `src` (kod), `test` (testy), `resources` (ustawienia, szablony, obrazki), `lib` (biblioteki). Trafiają do Git.\n- **Tworzy narzędzie**: `build` (klasy) i `dist` (to, co dostaje klient). Można je w każdej chwili usunąć i nie dodaje się ich do Git.\n\nTo tylko zwyczaj, a nie wymóg Anta. W starym projekcie nazwy mogą być inne, więc zacznij od przeczytania `build.xml`. Podział na te dwa rodzaje znajdziesz jednak prawie wszędzie.\n\nJeśli nie wiesz, do której grupy należy katalog, zapytaj: czy odtworzę go jednym poleceniem? Jeśli tak, to wynik i nie ma dla niego miejsca w Git.' },
    3: { t: 'W spiżarni są składniki, na blacie robi się dania, a na ladę trafiają gotowe talerze. Blat można wytrzeć do czysta, bo składniki są gdzie indziej. Tak samo bezpiecznie usuwasz `build`.\n\nGdyby składniki leżały na blacie razem z resztkami, każde sprzątanie byłoby ryzykiem. Tak wygląda projekt, w którym klasy powstają obok kodu.' },
    4: { t: 'Klasy i zasoby spotykają się w jednym katalogu. `build/classes` jest więc dokładnym obrazem tego, co znajdzie się w pliku JAR:' },
    5: { t: '`javac` ich nie skopiuje. Potrzebny jest osobny krok, a cel `jar` musi od niego zależeć. Bez tej zależności budowanie się uda, a pliku zabraknie dopiero w działającym programie. Wzorcem `excludes` pominiesz szkice i notatki, których klient nie powinien zobaczyć:' },
    6: { t: 'Ukośnik na początku znaczy „szukaj od samej góry classpath”. Nazwy katalogu `resources` w ścieżce nie ma, bo do JAR trafia tylko jego zawartość. Sprawdź `null` i podaj kodowanie, bo inaczej polskie litery się zepsują:' },
    7: { t: 'BUILD SUCCESSFUL znaczy tylko, że żadne zadanie nie zgłosiło błędu. Nie znaczy, że w środku jest wszystko. W katalogu projektu program może korzystać z plików, których klient nie dostanie, dlatego uruchom go gdzie indziej. Te cztery polecenia zajmują pół minuty i warto je wpisać do osobnego celu:' },
    8: { t: 'Adres bazy na laptopie i na serwerze jest inny. Nie buduj osobnego programu dla każdego miejsca. Zbuduj jeden, a różnice trzymaj obok: w pliku na zewnątrz albo w zmiennych środowiskowych.\n\nZyskujesz dwie rzeczy. Do klienta trafia dokładnie ten plik, który przeszedł testy. A hasło nie leży w archiwum, które otworzy każdy program do ZIP-ów.' },
    9: { t: '- Starsze projekty z Antem: zwykle `src`, `test`, `lib`, `build`, `dist`, ale nazwy bywają różne.\n- Maven i Gradle: `src/main/java`, `src/main/resources`, `src/test/java`. Zasoby kopiują same.\n- Paczka ZIP dla klienta: program, biblioteki i instrukcja.\n- Rekrutacja: „dlaczego katalogu target nie ma w Git?”.' },
    10: { t: '- `copy` dodaje i podmienia, ale **nie usuwa** plików skasowanych w `resources`.\n- `sync` usuwa wszystko, czego nie ma w źródle. Skierowany na `build/classes` skasuje twoje klasy!\n- Wielkość liter: w JAR `Config.properties` i `config.properties` to różne pliki, także w Windows.\n- Podstawianie wersji w **obrazku** go uszkodzi.\n- Pustego katalogu Git nie zapisze.\n- Zasobu z JAR nie otworzysz przez `new File`, bo na dysku klienta takiego pliku nie ma.' },
    11: { t: 'Klasy obok kodu, testy w JAR i brak zasobów. Takiego projektu nie da się też wyczyścić jednym poleceniem, a pliki `.class` prędzej czy później trafią do Gita. Zadziała na jednym komputerze i zacznie zawodzić w dniu, w którym ktoś usunie albo przeniesie klasę:' },
    12: { t: 'Program i testy nie mieszają się, a `clean` niczego ważnego nie usunie. Testy widzą klasy programu dzięki `classpath`, ale program nie widzi testów. JAR powstaje tylko z `build/classes`:' },
    13: { t: '- Na serwerze CI i przed wydaniem wersji: zawsze.\n- Po usunięciu lub przeniesieniu plików: tak.\n- Po zmianie gałęzi w Git: warto.\n- Przy zwykłej pracy nad jedną klasą: nie trzeba.\n\nPełne budowanie kosztuje kilka minut. Wysłanie klientowi klasy, której nie ma już w kodzie, potrafi kosztować dzień szukania.' },
    14: { t: '- Oddziel to, co piszesz, od tego, co powstaje.\n- Klasy i zasoby połącz w `build/classes`, a testy trzymaj osobno.\n- Klientowi daj zawartość `dist`, a ustawienia i hasła podaj z zewnątrz.\n- Gotowy plik sprawdź poza projektem.\n\nTe nawyki przydadzą się też w Mavenie i Gradle, tylko nazwy katalogów będą inne.' },
  },
  o: {
    8: { A: 'Plik ma złe kodowanie', B: 'javac umieścił go w innym pakiecie', D: 'Brakuje importu klasy Properties' },
    9: { A: 'Testy działają wtedy szybciej', C: 'javac wymaga pustego katalogu', D: 'Żeby program widział klasy testów' },
    10: { A: 'Java nie uruchomi klas z katalogu src', B: 'javac przestanie widzieć pliki .java', C: 'Zasoby nadpiszą klasy' },
    12: { A: 'copy nadaje się tylko do tekstu', B: 'Obrazek był nowszy i został pominięty', D: 'Filtr zmienił nazwę pliku' },
    13: { A: 'Zapisać plik bez polskich liter', C: 'Dodać opcję -encoding do javac', D: 'Zmienić czcionkę konsoli' },
    14: { A: 'Dwa JAR-y z różnym kodem', B: 'if w Javie sprawdzający nazwę komputera', C: 'Podmiana pliku w JAR przed wysłaniem' },
    15: { C: 'Nowszy, bo Java porównuje daty', D: 'Oba, a wspólne klucze się połączą' },
    16: { A: 'Katalog był na innej gałęzi', B: 'Nazwa resources jest w .gitignore domyślnie', D: 'Trzeba dodać opcję --recursive' },
    17: { D: 'lib/ i resources/' },
    18: { A: 'Usunąć build z dysku', B: 'Zapisać .gitignore w katalogu build', C: 'Uruchomić ant clean i commit' },
    19: { B: 'Nie skompiluje się', C: 'Klasa trafi do pakietu domyślnego', D: 'Powstaną dwie klasy' },
    20: { A: 'W src, obok pisanego ręcznie', B: 'W resources', D: 'W lib' },
    21: { A: 'Tak, Ant sprawdza to na końcu', C: 'Tak, jeśli testy też przeszły', D: 'Nie, trzeba jeszcze raz użyć clean' },
    22: { A: 'plik ma zły format', B: 'JAR blokuje odczyt obrazków', C: 'brakuje ukośnika w ścieżce' },
    23: { B: 'Klasy, testy i raporty', C: 'Kopia katalogu src', D: 'Biblioteki pobrane przez Ivy' },
    24: { A: 'no main manifest attribute', B: 'Program ruszy, ale wolniej', D: 'UnsupportedClassVersionError' },
    25: { A: 'ZIP jest wtedy dużo mniejszy', C: 'java -jar tego wymaga', D: 'Żeby dało się podpisać paczkę' },
    26: { A: 'Żeby przyspieszyć pobieranie', B: 'Żeby zaszyfrować program', C: 'Żeby potwierdzić, kto go zbudował' },
    27: { B: 'W nowym projekcie z Mavenem', C: 'Gdy bibliotek jest ponad sto', D: 'Zawsze, bo budowanie nie zależy od sieci' },
    28: { A: 'Mniejsze pliki JAR', B: 'Szybszą kompilację', D: 'Automatyczne testy' },
    29: { A: 'Tak, Ant nie znajdzie takich katalogów', C: 'Tak, IDE takiego układu nie otworzy', D: 'Nie, Ant sam rozpozna, co w nich jest' },
    30: { A: 'Zmieniać plik ręcznie przed testami', B: 'Dopisać if w programie', C: 'Wskazać plik testowy w manifeście' },
    31: { B: 'Usunięcie samego katalogu build', C: 'Błąd, bo Ant nie wychodzi poza projekt', D: 'Nic, Ant zapyta o zgodę' },
    32: { A: 'Tyle co kompilacja', B: 'Kilka minut, bo porównuje daty', D: 'Zależy od liczby testów' },
    33: { A: 'Testy zostaną pominięte', C: 'JAR będzie miał starą nazwę', D: 'Biblioteki pobiorą się dwa razy' },
    34: { A: 'Czy pliki mają polskie nazwy', B: 'Czy cel resources jest na końcu pliku', C: 'Czy javac ich nie kompiluje' },
    35: { B: 'Ant pominie pliki z hasłami', C: 'Trafi do JAR, ale będzie zaszyfrowany', D: 'Będzie widoczny tylko dla programu' },
    36: { A: 'Porównać rozmiar JAR z poprzednim', B: 'Uruchomić JAR u siebie', D: 'Dodać duplicate="fail"' },
    37: { A: 'Żeby JAR był mniejszy', C: 'Żeby manifest się nie nadpisał', D: 'Bo zadanie jar nie wchodzi do podkatalogów' },
    38: { A: 'Drugi atrybut basedir', B: 'Drugie zadanie jar do tego samego pliku', C: 'Wpis Class-Path w manifeście' },
    39: { B: 'javac tworzy klasy w losowej kolejności', C: 'diff nie umie porównać klas', D: 'Manifest ma losowy numer' },
    40: { A: 'Kod źródłowy core', B: 'Nic, wystarczy import', D: 'Klasy i testy core' },
    41: { A: 'Program nie skompiluje się wcale', C: 'app dostanie własną kopię klas', D: 'Ant zgłosi ostrzeżenie' },
    42: { A: 'Listę wszystkich plików', B: 'Pełne ścieżki z komputera autora', C: 'Nic, nazwy zawsze wystarczą' },
    43: { B: 'W test, z danymi do testów', C: 'W build, bo tworzą tabele', D: 'W lib, obok sterownika bazy' },
    44: { A: 'W JAR, w META-INF', B: 'W resources', D: 'W build/docs' },
    45: { C: 'Błąd: nieznany znacznik', D: 'Sam znacznik @VERSION@' },
    46: { A: 'Nie, taki układ zna tylko Maven', B: 'Tak, ale trzeba dodać pom.xml', C: 'Tak, ale zasoby muszą być obok build.xml' },
    47: { B: 'Usunąć build.xml', C: 'Zmienić nazwy pakietów', D: 'Dodać wszystkie wtyczki do pom.xml' },
    48: { A: 'Skopiować pliki, a stare usunąć później', B: 'Połączyć przeniesienie z poprawkami kodu', D: 'Założyć nowe repozytorium' },
    49: { A: 'Test się nie uruchomi, ale nic więcej', C: 'Ant pominie ją przy pakowaniu', D: 'Klasa nadpisze App' },
    50: { A: 'Każdy zmienia wspólny plik u siebie', B: 'Osobna gałąź dla każdej osoby', C: 'if z nazwą użytkownika w kodzie' },
    51: { B: 'Trafią do JAR', C: 'copy je nadpisze', D: 'Nic, Ant rusza tylko swoje pliki' },
    52: { A: 'Czy ścieżka ma ukośniki /', B: 'Czy fork jest włączony', D: 'Czy plik build.xml jest w UTF-8' },
    53: { D: 'todir nadpisuje pliki, tofile nie' },
    54: { A: 'Zmienia daty plików', B: 'Zmienia kodowanie', C: 'Nie przenosi podkatalogów' },
    55: { B: 'Z zasobami, bo Ant sam ustali kolejność', C: 'Pusty', D: 'Z zasobami z poprzedniego budowania w każdym przypadku' },
    57: { A: 'Ty, wtyczką antrun', C: 'javac, razem z klasami', D: 'Wtyczka jar, prosto do archiwum' },
    59: { D: 'getResourceAsStream("/templates").list()' },
    60: { A: 'JAR po zmianie się nie uruchomi', B: 'Java pamięta stare logo', D: 'Zmiana wymaga nowego manifestu' },
    61: { A: 'Do wyboru wersji Javy', C: 'Do pobierania aktualizacji', D: 'Do porównania z classpath' },
    62: { A: 'Zna go sam jako ${git.commit}', B: 'Z nazwy katalogu projektu', C: 'Z daty ostatniej klasy' },
    63: { B: 'Utworzy pusty katalog', C: 'Skopiuje pliki z basedir', D: 'Pominie go bez słowa' },
    64: { D: 'Usunie tylko te najgłębsze' },
    66: { A: 'Tak, Java pomiesza klasy z obu', B: 'Tak, trzeba je połączyć', C: 'Nie, bo Ant czyta klasy z out' },
    67: { B: 'IDE używa innego kodowania', C: 'JAR ma za stary manifest', D: 'IDE pominęło testy' },
    68: { A: 'Java użyje obu na zmianę', B: 'Ant zmieni nazwę jednej', D: 'Program zgłosi konflikt przy starcie' },
    69: { A: 'Szybsze pakowanie', C: 'Obie kopie pod różnymi nazwami', D: 'Pominięcie drugiego pliku' },
    70: { A: 'Błędne wartości w pliku', B: 'Zbyt duży plik', C: 'Hasło w zasobach' },
    71: { B: 'Kompilatorowi, bo szybciej szuka', C: 'Klientowi, bo ma mniejszy plik', D: 'Serwerowi, bo zużywa mniej pamięci' },
    72: { A: 'W build/test', B: 'W dist/lib', D: 'W resources' },
    73: { A: 'Spring je pominie, bo czyta JAR', C: 'Zadziałają tylko, gdy w JAR ich nie ma', D: 'Spowodują błąd o powtórzonym pliku' },
    74: { A: 'Numer wersji', B: 'Szablon strony', C: 'Plik z tłumaczeniami' },
    75: { B: 'Pobrać projekt od nowa', C: 'Sprawdzić wersję Javy', D: 'Cofnąć ostatni commit' },
    76: { A: 'Katalogiem na testy', B: 'Miejscem na biblioteki', D: 'Katalogiem tymczasowym Javy' },
    77: { A: 'Do komentarza w Main', C: 'Do README w Git, ale nie do paczki', D: 'Do opisu wersji na stronie' },
    78: { A: 'build jest dla testów, dist dla programu', B: 'build jest w Git, dist nie' },
    79: { B: 'Zmienić nazwę dev na test', C: 'Usunąć numer wersji z nazwy', D: 'Umówić się, że ktoś to sprawdza' },
    80: { A: 'Nie, potrzebne jest clean', B: 'Nie, zasób wymaga javac', D: 'Tak, ale JAR zostanie ze starym plikiem' },
    81: { A: 'Klienci przy zgłaszaniu błędów', C: 'Administrator bazy danych', D: 'Tylko autor projektu' },
    82: { A: 'javac dodaje je do klas', B: 'Zadanie jar robi to domyślnie', C: 'Trafiły tam z biblioteki' },
    83: { B: 'Z IDE, bez debugowania', C: 'Z katalogu dist w projekcie', D: 'Przez cel ant run' },
    84: { A: 'Nic, tak jest najprościej', B: 'javac nie zauważy zmiany', D: 'Wersja zmieni się tylko raz' },
    85: { A: 'Bo javac czyta tylko jeden katalog', C: 'Bo wersje w obu muszą być różne', D: 'Bo runtime wczytuje się szybciej' },
    86: { A: 'Bo zawierają hasła', B: 'Bo Git nie przyjmuje plików binarnych', C: 'Bo działają tylko na jednym systemie' },
    87: { B: 'Rozmiar pliku i jego datę', C: 'Prawa do odczytu na dysku', D: 'Wersję Javy i kodowanie' },
    88: { B: 'Klasy w lib', D: 'Każdy moduł z wynikami w src' },
    89: { A: 'copy z filterset', C: 'jar z duplicate="add"', D: 'exec z failonerror' },
    90: { A: 'Brak Javy na serwerze', B: 'Brak prawa do uruchomienia', C: 'Złe kodowanie polskich liter' },
    91: { B: 'Start z domyślnymi ustawieniami testowymi', C: 'Ostrzeżenie w logu i dalsza praca', D: 'Utworzenie pustego pliku' },
    92: { A: 'Hasła, ale zapisane w Base64', B: 'Wszystko, bo repozytorium jest prywatne', D: 'Nic, taki katalog jest zbędny' },
    93: { A: 'Zbudować go jeszcze raz od zera', C: 'Porównać sumy kontrolne', D: 'Włączyć mocniejszą kompresję' },
    94: { A: 'Tak, tak jest najszybciej', B: 'Tak, bo pliki są te same', C: 'Nie, Java na to nie pozwala' },
    95: { B: 'Porównać jej rozmiar z poprzednią', C: 'Policzyć pliki w ZIP', D: 'Uruchomić jeszcze raz testy jednostkowe' },
    97: { A: 'clean wykona się tylko za pierwszym razem', C: 'Powstanie koło w zależnościach', D: 'clean usunie klasy po kompilacji' },
    98: { A: 'Są w nim źródła, testy i zasoby', B: 'Ma ten sam rozmiar co poprzednio', C: 'BUILD SUCCESSFUL i dobra nazwa' },
    100: { A: 'Trzymaj wszystko w jednym katalogu, bo łatwiej to spakować', B: 'Jeśli budowanie się udało, gotowego pliku nie trzeba sprawdzać', D: 'Katalogi build i dist trzymaj w Git, żeby dało się wrócić do wersji' },
  },
  w: {
    1: 'Plik kończący się na ~ to kopia edytora. Ant domyślnie pomija takie pliki, a także katalogi .git i .svn. Zwykle to pomaga, czasem dziwi.',
    2: 'flatten wrzuca wszystko do jednego katalogu, więc jeden plik nadpisał drugi. Bez błędu i bez ostrzeżenia. Bez flatten układ katalogów zostaje.',
    3: 'sync sprawia, że cel wygląda dokładnie jak źródło, więc usuwa Main.class. Używaj go tylko do katalogu, w którym nic innego nie powstaje.',
    4: 'copy tylko dodaje i podmienia, o usuniętych plikach nie wie. Skasuje go dopiero clean albo sync na osobnym katalogu. Do tego czasu trafia do JAR.',
    5: 'Filtr zamienia tekst między znakami @. Plik źródłowy zostaje bez zmian, więc Git nie pokaże zmiany, a następne budowanie wpisze nowy numer.',
    6: 'Pojedyncza gwiazdka nie wchodzi do podkatalogów, więc pl/b.txt został pominięty. Do nich potrzebne jest **/*.txt. Plik c.xml odpada przez końcówkę.',
    7: 'Powstaną znowu z kodu. Pozostałe piszesz ręcznie albo zbierasz latami, jak biblioteki w lib. Dlatego clean powinien ruszać tylko te dwa.',
    8: 'javac zajmuje się tylko plikami .java, a brak zasobu nie jest dla niego błędem. Zasoby wymagają zadania copy i zależności w celu jar.',
    9: 'jar pakuje cały build/classes. Testy w build/test zostają z boku, razem z potrzebą posiadania JUnit. Program testów nie powinien widzieć.',
    10: 'Osobny katalog kasuje się jednym poleceniem. Tutaj trzeba by wybierać pliki .class spośród kodu, a jeden błąd we wzorcu usuwa źródła.',
    11: 'Z katalogu w Windows może działać, z JAR już nie. Dlatego błąd widać dopiero u klienta. Pisz nazwy zasobów zawsze małymi literami.',
    12: 'Zamiana na tekst i z powrotem zmienia bajty, których nie da się odczytać jako liter. Filtruj tylko pliki tekstowe, a obrazki kopiuj osobno.',
    13: 'load(InputStream) zakłada stare kodowanie ISO-8859-1. Reader pozwala podać właściwe. -encoding dotyczy tylko kodu .java, a nie zasobów.',
    14: 'To, co przeszło testy, trafia do klienta bez zmian. Dwa różne programy to także dwa razy więcej testowania, a if z nazwą komputera łatwo zawodzi.',
    15: 'getResource bierze pierwszy znaleziony i na tym kończy. Tak można podmienić ustawienia bez zmiany JAR. Dat Java nie porównuje, liczy się tylko kolejność na liście.',
    16: 'Git śledzi pliki, a nie katalogi. Częsty zwyczaj to pusty plik .gitkeep w środku. Można też zabezpieczyć build przez mkdir.',
    17: 'Wyniki i ustawienia jednej osoby. Reszta jest wspólna: bez src, testów i build.xml nikt inny nie zbuduje projektu.',
    18: '.gitignore działa tylko na pliki, których Git jeszcze nie śledzi. Opcja --cached usuwa je z Gita, a zostawia na dysku.',
    19: 'Ant szuka build/Item.class, a plik jest w build/shop, więc zawsze myśli, że klasy brakuje. Przenieś źródło do src/shop, a kompilacja zacznie być pomijana.',
    20: 'Nikt nie poprawi go wtedy ręcznie, a clean usunie go razem z resztą wyników. Poprawka w wygenerowanym pliku zniknęłaby przy następnym budowaniu.',
    21: 'W katalogu projektu program może korzystać z plików, których klient nie dostanie. Testy też zwykle działają na klasach, a nie na gotowym JAR.',
    22: 'Użyj getResourceAsStream("/logo.png"). Plik jest w środku JAR, a katalog resources istnieje tylko w twoim projekcie i znika przy pakowaniu.',
    23: 'Program, potrzebne biblioteki, instrukcja i licencje. Klasy, testy i raporty zostają w build, bo klient nie ma z nich żadnego pożytku.',
    24: 'Zwykły JAR nie zawiera bibliotek, a manifest wskazuje katalog obok. Wysyłaj jedną paczkę ZIP z tym samym układem, który sprawdziłeś.',
    25: 'Od razu widać też wersję i można mieć dwie obok siebie. Służy do tego prefix w zipfileset. Rozmiar paczki się nie zmienia, a java -jar działa z każdego katalogu.',
    26: 'Podmianę wykryje tylko wtedy, gdy suma pochodzi z innego, zaufanego miejsca. Kto zbudował plik, potwierdza dopiero podpis.',
    27: 'Zapisz przynajmniej wersje w nazwach. Lepszą drogą jest Ivy, Maven lub Gradle: plik mówi, czego trzeba, a repozytorium nie puchnie.',
    28: 'Narzędzie i IDE też to wiedzą, więc nie trzeba wpisywać ścieżek. To zysk dla ludzi: na szybkość ani rozmiar programu układ nie wpływa.',
    29: 'Ant bierze nazwy z pliku, więc każda jest dobra. Sam nie zgadnie, że conf to ustawienia. Opisz układ w README, a następna osoba nie będzie błądzić.',
    30: 'Program czyta wtedy plik testowy, bo wygrywa pierwszy na liście. JAR zostaje bez zmian, a w kodzie nie ma śladu po testach.',
    31: '„..” to katalog wyżej, z wszystkimi sąsiednimi projektami. Ant o nic nie pyta. Sprawdź wartość przez fail albo wpisz katalog na stałe.',
    32: 'Jeśli trwa długo lub zawodzi w Windows, program albo IDE trzyma otwarty plik. Zatrzymaj swój program i spróbuj ponownie, zanim zaczniesz szukać błędu w pliku.',
    33: 'Ant nie wie, że plik .java zniknął, a jar pakuje wszystko z katalogu. Najbezpieczniej zaczynać od świeżej kopii kodu.',
    34: 'Zwykłe copy pomija niezmienione pliki. Duże dane lepiej trzymać poza programem, bo inaczej każda wersja JAR też będzie miała 2 GB.',
    35: 'JAR to ZIP, a Ant nie rozpoznaje tajnych danych. Zmień hasło, bo to już wyciekło, i trzymaj nowe poza projektem.',
    36: 'Taki krok można dodać do celu, od którego zależy wydanie. Rozmiar niewiele powie: mały plik z hasłem prawie go nie zmieni.',
    37: 'Inaczej w środku byłoby classes/shop/Main.class i Java nie znalazłaby klasy. Do JAR trafiłyby też testy z build/test.',
    38: 'Tak samo można dodać np. licencje bez kopiowania ich do build/classes. Drugie zadanie jar utworzyłoby plik od nowa, chyba że ma update="true".',
    39: 'Zawartość jest ta sama, a suma obejmuje też daty. Stałe daty w archiwum rozwiązują problem i pozwalają innym potwierdzić, skąd pochodzi plik.',
    40: 'Dlatego core buduje się pierwszy. Testy core nikogo innego nie obchodzą, a sam import nie mówi kompilatorowi, gdzie leży klasa.',
    41: 'Skompiluje się, bo Java na zwykłym classpath niczego nie broni. Umów się, które klasy są dla innych, a które tylko do użytku wewnętrznego.',
    42: 'Pięć linijek oszczędza nowej osobie godzinę szukania. Lista plików zestarzeje się po tygodniu, a podział na katalogi zostaje na lata.',
    43: 'Np. resources/db/migration. Flyway szuka ich na classpath, więc razem z programem zawsze jedzie właściwa wersja skryptów.',
    44: 'Człowiek ma ją otworzyć bez rozpakowywania programu. Do JAR wkładaj to, co czyta program, a obok kładź to, co czyta człowiek.',
    45: 'copy porównuje daty plików, a nie wartości filtrów. Dodaj overwrite="true" dla tego pliku. Reszta zasobów niech zostanie bez niego.',
    46: 'Ant przyjmie każdą ścieżkę. Taki układ ułatwi późniejsze przejście na Maven, bo plików nie trzeba będzie już przenosić.',
    47: 'Maven pozwala też podać stare katalogi, więc przenoszenie plików może poczekać. build.xml zostaw do końca, żeby móc porównać wyniki.',
    48: 'Gdy treść się nie zmienia, Git rozpozna przeniesienie. Połączone z poprawkami wygląda jak usunięcie i nowy plik, a historia się urywa.',
    49: 'Pakowane jest wszystko z build/classes. Przenieś klasę do test i sprawdź classpath kompilacji programu: JUnit nie powinno tam być.',
    50: 'Wspólny plik zmieniany przez wszystkich to ciągłe konflikty i ryzyko, że czyjeś hasło trafi do Gita. Wzór mówi, jakie wartości są potrzebne.',
    51: 'Katalog build z założenia można usunąć w każdej chwili. Dane programu trzymaj poza katalogiem projektu, w miejscu podanym w ustawieniach.',
    52: 'arg line dzieli tekst na spacjach, więc jedna ścieżka staje się dwoma argumentami. Bezpieczne są arg value, arg file i pathelement location.',
    53: 'Pomyłka tworzy plik o nazwie katalogu albo odwrotnie. Do kopiowania wielu plików przez fileset pasuje todir.',
    54: 'Budowanie nie powinno zmieniać tego, co piszesz. Drugie uruchomienie nic by już nie znalazło, a Git pokazałby usunięte pliki.',
    55: 'Ant pakuje to, co leży w katalogu w tej chwili. Czasem ratują cię resztki z wczoraj, więc błąd wychodzi dopiero po clean. Ustaw depends w celu jar.',
    56: 'JAR potrzebuje klas i zasobów, a klasy nie potrzebują JAR. Pytaj zawsze: czego ten krok używa? To właśnie wpisz w depends.',
    57: 'Trafiają do target/classes jeszcze przed kompilacją. To samo robisz w Ancie ręcznie, zadaniem copy. javac nigdy nie kopiuje zasobów.',
    58: 'Nazwy resources już nie ma, bo jej zawartość trafiła na samą górę. Bez ukośnika Java szukałaby w shop/img, czyli obok klasy.',
    59: 'Katalog w JAR to nie katalog na dysku, a gwiazdki getResource nie rozumie. Spring ma do tego PathMatchingResourcePatternResolver.',
    60: 'Plik ruszy, ale ma ten sam numer co oryginał i inną zawartość. Zmień w repozytorium i zbuduj nową wersję z nowym numerem.',
    61: 'Program może wypisać go przy starcie i na stronie „o programie”. Przy zgłoszeniu błędu od razu otworzysz właściwy kod.',
    62: 'outputproperty zapisze wynik, a echo file umieści go w build/classes. Ant sam nic nie wie o Git, więc to polecenie musi być zainstalowane.',
    63: 'erroronmissingdir="false" zmienia to na pominięcie. Używaj tylko, gdy brak jest normalny, bo zwykle oznacza literówkę w ścieżce.',
    64: 'fileset wybiera pliki, a katalogi są tylko drogą do nich. includeemptydirs="true" usuwa też puste katalogi.',
    65: 'Przydaje się, gdy IDE trzyma otwarty sam katalog. Zwykle prościej usunąć całość i utworzyć ją na nowo przez mkdir.',
    66: 'Wspólny katalog bywa gorszy: IDE i Ant nadpisują sobie klasy. Oba dopisz do .gitignore, a problemów szukaj zawsze w wyniku z Anta.',
    67: 'Sprawdź jar --list i cel resources. IDE wie, że katalog zawiera zasoby, i kopiuje je bez pytania. Ant robi tylko to, co zapisano.',
    68: 'Obie mają tę samą ścieżkę shop/Util.class, a miejsce jest jedno. Drugi moduł dostanie cudzą klasę. Każdy powinien mieć własny pakiet.',
    69: 'Domyślnie Ant dodaje oba wpisy bez błędu, a Java użyje jednego z nich. Lepiej wiedzieć od razu niż szukać, czemu plik jest „nie ten”.',
    70: 'Prosty test, a chroni przed błędem widocznym dopiero u klienta. Wartości w środku trzeba sprawdzić osobno, np. wczytując cały plik.',
    71: 'Kompilator przyjmie każdy układ, człowiek się pogubi. Dobry sprawdzian: czy nowa osoba znajdzie plik z ustawieniami bez pytania.',
    72: 'Nie trafi wtedy przypadkiem do paczki dla klienta. build/test odpada, bo clean skasowałby bibliotekę razem z klasami.',
    73: 'Reszta kluczy zostaje z JAR, więc na serwerze wpisujesz tylko różnice. Ta sama zasada: jeden JAR, a ustawienia z zewnątrz.',
    74: 'Podaj je przez zmienną środowiskową lub magazyn sekretów. Pozostałe rzeczy są takie same dla wszystkich i nikomu nie szkodzą.',
    75: 'W build zostały klasy z poprzedniej gałęzi, a daty plików potrafią zmylić Anta. Pobieranie projektu od nowa też pomoże, ale trwa dłużej.',
    76: 'Są tam też META-INF/services oraz podpisy. Biblioteki trzymane w tym katalogu nie zadziałają, bo Java tam ich nie szuka.',
    77: 'Kopiowanie wpisz do celu package, żeby nikt nie zapomniał. Klient dostaje paczkę, a nie repozytorium, więc plik w Git nie wystarczy.',
    78: 'Klient nigdy nie powinien potrzebować niczego z build. Żaden z tych katalogów nie trafia do Git, bo oba da się odtworzyć.',
    79: 'Automatyczna kontrola działa także w pośpiechu i na urlopie. Umowa między ludźmi zawodzi właśnie wtedy, gdy jest najbardziej potrzebna.',
    80: 'Kompilator nie ma tu nic do zrobienia. copy podmieni nowszy plik, a zadanie jar zauważy zmianę i spakuje archiwum ponownie.',
    81: 'Serwer wykonuje go przy każdej zmianie, a nowa osoba od niego zaczyna. Pisz go tak, żeby człowiek rozumiał: opisy celów i jasne nazwy.',
    82: 'jar pakuje wszystko, co znajdzie w basedir. Wskaż tylko build/classes. Źródła, jeśli trzeba, daj do osobnego -sources.jar.',
    83: 'Brakujące pliki wyjdą od razu, bo nie ma obok katalogu projektu. dist w projekcie to za blisko: program może sięgnąć po pliki piętro wyżej.',
    84: 'Łatwo wysłać ją przypadkiem albo wejść w konflikt z kolegą. Zapisuj wynik do build, a w src zostaw znacznik @VERSION@.',
    85: 'API serwletów jest potrzebne do kompilacji, ale na serwerze da je Tomcat. Sterownik bazy odwrotnie: kompilator go nie potrzebuje, a program tak.',
    86: 'Repozytorium trzyma źródło prawdy, a nie jego kopie. Dodaj, że każdy może je odtworzyć jednym poleceniem, więc niczego się nie traci.',
    87: 'Najszybciej: jar --list i porównanie nazw znak po znaku. Data i prawa na dysku nie mają znaczenia, bo program czyta z archiwum.',
    88: 'Wystarczy jedno delete i nie trzeba szukać resztek po całym projekcie. Łatwo też dopisać jeden katalog do .gitignore.',
    89: 'Bez tego po rozpakowaniu w Linuksie trzeba ręcznie wpisać chmod +x. Zwykły fileset nie przenosi praw do pliku.',
    90: 'Windows kończy linię dwoma znakami, a Linux jednym. Ten dodatkowy to właśnie ^M. W Ancie naprawi go zadanie fixcrlf eol="lf".',
    91: 'Ciche wartości testowe na produkcji to przepis na kłopoty: program działa, ale zapisuje zamówienia do złej bazy. Lepiej, by nie ruszył.',
    92: 'Sekrety dostarcza serwer, a w pliku może być nazwa zmiennej. Base64 to nie szyfr, a do prywatnego repozytorium zagląda wiele osób.',
    93: 'unzip -l pokazuje rozmiary. Częsty winowajca: przypadkowy plik w resources albo biblioteki wsypane do środka. Suma powie tylko, że coś się różni.',
    94: 'Test z dysku przejdzie nawet wtedy, gdy plik nie trafił do JAR. Czytaj tak samo jak program, przez getResourceAsStream.',
    95: 'Kilka sekund, a wykrywa brak bibliotek, zasobów i Main-Class. Testy jednostkowe działają na klasach, więc tych braków nie zauważą.',
    96: 'Czyszczenie na początku, testy przed pakowaniem. Dzięki temu do paczki trafia tylko świeży kod, który przeszedł testy.',
    97: 'Bezpiecznie, ale wolniej, bo tracisz pomijanie niezmienionych plików. Wygodniej mieć osobny cel release z clean, a na co dzień zwykłe compile.',
    98: 'Trzy sprawdzenia, które da się w całości zautomatyzować. Sam napis BUILD SUCCESSFUL nie mówi nic o zawartości pliku.',
    99: 'Dlatego Maven narzucił jeden układ wszystkim. Zapamiętaj też ważną różnicę: copy dokłada pliki, a sync usuwa to, czego nie ma w źródle.',
    100: 'Te trzy nawyki działają też w Mavenie i Gradle. Do starej wersji wracasz przez kod w Git, a nie przez trzymanie tam wyników.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: copy, sync i uszkodzony obrazek', t: 'Prawdziwy Ant kopiuje pliki na cztery sposoby, a program po każdym razie zagląda do katalogu. Potrzebna jest biblioteka `ant`.\n\n1. **`copy` pierwszy raz.** Są oba pliki.\n2. **Usuwamy `promocja.txt` ze źródeł i robimy `copy` znowu.** Plik dalej jest w wyniku. Klient zobaczy promocję, która się skończyła.\n3. **`sync` do osobnego katalogu.** Starego pliku już nie ma, czyli tak, jak chcemy.\n4. **`sync` do katalogu z klasami.** Zniknęła `Main.class`, bo nie ma jej w `resources`. Dlatego `sync` kieruj tylko do katalogu, do którego nie pisze nikt inny.\n5. **Podstawianie wersji.** W pliku tekstowym `@WERSJA@` zmienia się w `1.4`. Obrazek z tym samym filtrem ma inną liczbę bajtów i nie da się go otworzyć, mimo że nie było w nim żadnego `@WERSJA@`.\n\nW praktyce są dwa dobre wyjścia: `copy` po `clean` albo `sync` do `build/resources`.', k: String.raw`import org.apache.tools.ant.*;

static Path dir;

static void ant(String tasks) throws IOException {
    Files.writeString(dir.resolve("build.xml"), "<project default=\"go\"><target name=\"go\">" + tasks + "</target></project>");
    Project project = new Project();
    project.init();
    project.setBaseDir(dir.toFile());
    ProjectHelper.configureProject(project, dir.resolve("build.xml").toFile());
    project.executeTarget("go");
}
static List<String> pliki(String folder) throws IOException {
    try (Stream<Path> files = Files.list(dir.resolve(folder))) { return files.map(p -> p.getFileName().toString()).sorted().toList(); }
}
static void write(String name, byte[] data) throws IOException {
    Files.createDirectories(dir.resolve(name).getParent());
    Files.write(dir.resolve(name), data);
}

dir = Files.createTempDirectory("zasoby");
try {
    write("resources/menu.txt", "wersja @WERSJA@".getBytes(StandardCharsets.UTF_8));
    write("resources/promocja.txt", "-50%".getBytes(StandardCharsets.UTF_8));
    write("classes/Main.class", new byte[] {1, 2, 3});                       // udaje skompilowaną klasę

    String copy = "<copy todir=\"classes\"><fileset dir=\"resources\"/></copy>";
    ant(copy);
    System.out.println("copy: " + pliki("classes"));
    Files.delete(dir.resolve("resources/promocja.txt"));
    ant(copy);
    System.out.println("copy po usunięciu: " + pliki("classes"));

    write("tylko-zasoby/promocja.txt", new byte[] {1});
    ant("<sync todir=\"tylko-zasoby\"><fileset dir=\"resources\"/></sync>");
    System.out.println("sync osobno: " + pliki("tylko-zasoby"));
    ant("<sync todir=\"classes\"><fileset dir=\"resources\"/></sync>");
    System.out.println("sync do klas: " + pliki("classes"));

    byte[] obrazek = new byte[256];
    for (int i = 0; i < 256; i++) obrazek[i] = (byte) i;                     // każdy możliwy bajt
    write("resources/logo.png", obrazek);
    ant("""
        <copy todir="gotowe" encoding="UTF-8">
            <fileset dir="resources"/>
            <filterset><filter token="WERSJA" value="1.4"/></filterset>
        </copy>""");
    System.out.println("tekst: " + Files.readString(dir.resolve("gotowe/menu.txt")));
    System.out.println("obrazek taki sam: " + Arrays.equals(obrazek, Files.readAllBytes(dir.resolve("gotowe/logo.png"))));
    ant("""
        <copy todir="gotowe2" encoding="UTF-8">
            <fileset dir="resources" includes="**/*.txt"/>
            <filterset><filter token="WERSJA" value="1.4"/></filterset>
        </copy>
        <copy todir="gotowe2"><fileset dir="resources" excludes="**/*.txt"/></copy>""");
    System.out.println("osobno, tekst: " + Files.readString(dir.resolve("gotowe2/menu.txt")) + ", obrazek taki sam: " + Arrays.equals(obrazek, Files.readAllBytes(dir.resolve("gotowe2/logo.png"))));
} finally {
    try (Stream<Path> files = Files.walk(dir)) {
        for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
    }
}
// copy: [Main.class, menu.txt, promocja.txt]
// copy po usunięciu: [Main.class, menu.txt, promocja.txt]
// sync osobno: [menu.txt]
// sync do klas: [menu.txt]
// tekst: wersja 1.4
// obrazek taki sam: false
// osobno, tekst: wersja 1.4, obrazek taki sam: true`,
    grafika: { plik: 'git-czy-wynik', svg: ['tabele', { title: 'Co do Git, a co do klienta', alt: 'Tabela sześciu katalogów. Kod, testy i zasoby trafiają do Git. Katalogi build i dist można odtworzyć, więc do Git nie trafiają. Klient dostaje tylko zawartość dist, a hasła nie ma ani w Git, ani w paczce.', note: 'Da się odtworzyć jednym poleceniem? To nie ma dla niego miejsca w Git.', tables: [{ name: 'Katalog i jego miejsce', cols: ['katalog', 'do Git', 'do klienta', 'clean usuwa'], rows: [['src', 'tak', 'jako klasy', 'nie'], ['test', 'tak', 'nie', 'nie'], ['resources', 'tak', 'w JAR', 'nie'], ['build', 'nie', 'nie', 'tak'], ['dist', 'nie', 'tak', 'tak'], ['plik z hasłem', 'nie', 'nie', 'nie']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'no', '4,1': 'no', '5,1': 'no', '4,2': 'ok', '1,2': 'no', '3,2': 'no', '5,2': 'no', '3,3': 'host', '4,3': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: paczka sprawdzona oczami klienta', t: 'Budujemy projekt z kodem, testem, zasobem i szkicem, a potem sprawdzamy paczkę tak, jak zobaczy ją klient: w pustym katalogu.\n\n1. **`compile`** ma dwa osobne wyniki. Test widzi program, a program nie widzi testu.\n2. **`resources`** pomija pliki `.draft`. Szkic z notatkami nie wyjdzie poza firmę.\n3. **`dist`** zależy od testów i pakuje wyłącznie `build/classes`.\n4. **Kontrola zawartości.** W środku są klasa, ustawienia i manifest. Testu ani szkicu nie ma.\n5. **Pusty katalog.** Program działa bez reszty projektu, a polskie litery są w porządku.\n6. **Ten sam plik u innego klienta.** Obok programu leży `config.properties` z inną nazwą sklepu. Program najpierw szuka go na dysku, a dopiero potem w środku. Nie trzeba budować drugiej wersji.\n\nPunkty 4 i 5 warto zapisać jako cel `verify` i uruchamiać na serwerze przed każdym wydaniem.', k: String.raw`import java.util.jar.JarFile;
import org.apache.tools.ant.*;

static Path dir;

static void write(Path file, String text) throws IOException {
    Files.createDirectories(file.getParent());
    Files.writeString(file, text);
}
static String java(Path where, String jar) throws Exception {
    Process p = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(), "-Dstdout.encoding=UTF-8", "-jar", jar)
            .directory(where.toFile()).redirectErrorStream(true).start();
    return new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8).strip();
}

dir = Files.createTempDirectory("paczka");
try {
    write(dir.resolve("src/Main.java"), """
            import java.io.*;
            import java.nio.charset.StandardCharsets;
            import java.nio.file.*;
            import java.util.Properties;
            class Main {
                static Properties config() throws IOException {
                    Properties p = new Properties();
                    Path outside = Path.of("config.properties");
                    try (InputStream in = Files.exists(outside) ? Files.newInputStream(outside) : Main.class.getResourceAsStream("/config.properties")) {
                        if (in == null) throw new IllegalStateException("brak config.properties w programie");
                        p.load(new InputStreamReader(in, StandardCharsets.UTF_8));
                    }
                    return p;
                }
                public static void main(String[] args) throws IOException { System.out.println("Sklep: " + config().getProperty("nazwa")); }
            }""");
    write(dir.resolve("test/MainTest.java"), "class MainTest { public static void main(String[] a) throws Exception { if (Main.config().getProperty(\"nazwa\") == null) System.exit(1); } }");
    write(dir.resolve("resources/config.properties"), "nazwa=Żółty kubek");
    write(dir.resolve("resources/pomysly.draft"), "podnieść ceny po świętach");
    write(dir.resolve("build.xml"), """
            <project default="dist">
                <target name="clean"><delete dir="build"/><delete dir="dist"/></target>
                <target name="resources">
                    <mkdir dir="build/classes"/>
                    <copy todir="build/classes"><fileset dir="resources" excludes="**/*.draft"/></copy>
                </target>
                <target name="compile">
                    <mkdir dir="build/classes"/><mkdir dir="build/test"/>
                    <javac srcdir="src" destdir="build/classes" includeantruntime="false" encoding="UTF-8"/>
                    <javac srcdir="test" destdir="build/test" classpath="build/classes" includeantruntime="false" encoding="UTF-8"/>
                </target>
                <target name="test" depends="compile, resources">
                    <java classname="MainTest" classpath="build/classes;build/test" fork="true" failonerror="true"/>
                </target>
                <target name="dist" depends="clean, test">
                    <jar destfile="dist/app.jar" basedir="build/classes">
                        <manifest><attribute name="Main-Class" value="Main"/></manifest>
                    </jar>
                </target>
            </project>""");

    Project project = new Project();
    project.init();
    project.setBaseDir(dir.toFile());
    ProjectHelper.configureProject(project, dir.resolve("build.xml").toFile());
    project.executeTarget("dist");

    try (JarFile jar = new JarFile(dir.resolve("dist/app.jar").toFile())) {
        System.out.println("w środku: " + jar.stream().filter(e -> !e.isDirectory()).map(e -> e.getName()).sorted().toList());
    }
    for (String klient : List.of("klient1", "klient2")) {
        Files.createDirectories(dir.resolve(klient));
        Files.copy(dir.resolve("dist/app.jar"), dir.resolve(klient + "/app.jar"));
    }
    write(dir.resolve("klient2/config.properties"), "nazwa=Zielona łyżka");
    System.out.println("klient 1: " + java(dir.resolve("klient1"), "app.jar"));
    System.out.println("klient 2: " + java(dir.resolve("klient2"), "app.jar"));
    System.out.println("ten sam plik: " + (Files.mismatch(dir.resolve("klient1/app.jar"), dir.resolve("klient2/app.jar")) == -1));
} finally {
    try (Stream<Path> files = Files.walk(dir)) {
        for (Path p : files.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
    }
}
// w środku: [META-INF/MANIFEST.MF, Main.class, config.properties]
// klient 1: Sklep: Żółty kubek
// klient 2: Sklep: Zielona łyżka
// ten sam plik: true` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Program działa u ciebie, a u klienta nie ma ustawień.** Czytasz plik z katalogu projektu, a w JAR go brakuje.\n- **Klient widzi usunięty plik.** `copy` nie kasuje. Buduj od `clean` albo użyj `sync`.\n- **Po dodaniu `sync` zniknęły wszystkie klasy.** Celem był katalog, do którego pisze też `javac`.\n- **Logo się nie otwiera.** Podstawianie tekstu objęło obrazki. Ogranicz filtr do plików tekstowych.\n- **Zamiast „ł” jest krzak.** Plik odczytano bez podania UTF-8.\n- **W Windows działa, w Linuksie nie znajduje zasobu.** Inna wielkość liter w nazwie.\n- **Git pokazuje setki zmienionych plików `.class`.** `build` nie jest w `.gitignore`.\n- **W paczce są testy.** `basedir` wskazuje za wysoki katalog.' },
];
