// 11/16 Maven: testy i pokrycie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Testy masz, ale czy na pewno się uruchamiają? I czego jeszcze nie sprawdzają? Zielony napis BUILD SUCCESS nie odpowiada na żadne z tych pytań.\n\nPo tej lekcji będziesz umieć:\n\n- uruchomić jedną klasę, jedną metodę albo grupę testów,\n- oddzielić szybkie testy od wolnych, które potrzebują bazy lub serwera,\n- zmierzyć **pokrycie**, czyli to, które linie kodu testy w ogóle wykonały,\n- poznać test, który niczego nie sprawdza, choć jest zielony.' },
    2: { t: '- **Test jednostkowy** sprawdza mały kawałek kodu, bez bazy i sieci. Uruchamia go **surefire** w `mvn test`.\n- **Test integracyjny** sprawdza kilka części razem, np. program z bazą. Uruchamia go **failsafe** w `mvn verify`, po zbudowaniu paczki.\n\nWtyczki poznają testy **po nazwie klasy**. Surefire bierze `*Test`, `Test*`, `*Tests` i `*TestCase`, a failsafe `*IT`, `IT*` i `*ITCase`. Sama adnotacja `@Test` w klasie o innej nazwie nie wystarczy.\n\nSurefire działa od razu. Failsafe trzeba dodać do `pom.xml` razem z goalami `integration-test` i `verify`.' },
    3: { t: 'Najpierw sprawdzasz części: hamulec, dzwonek, łańcuch. To szybkie, więc robisz to często. Potem jedziesz gotowym rowerem przez kilka ulic. Trwa to dłużej, ale dopiero wtedy wiadomo, czy części pasują do siebie.\n\nPokrycie to lista części, których w ogóle dotknąłeś. Dotknięty hamulec nie musi jednak działać: trzeba jeszcze sprawdzić, czy rower się zatrzymał.' },
    6: { t: 'Wolny test oznacz etykietą `@Tag`. Potem włączaj lub pomijaj całą grupę. Etykieta działa też na pojedynczej metodzie, a wzorzec nazwy tylko na całej klasie. Można je łączyć: `-Dgroups="fast & !db"` znaczy „szybkie, ale bez bazy”:' },
    7: { t: '1. `prepare-agent` przed testami przygotowuje **agenta**, czyli dodatek do Javy, który notuje wykonany kod. Robi to przez właściwość `argLine`, którą surefire dodaje do polecenia `java`.\n2. Testy działają normalnie, a notatki trafiają do `target/jacoco.exec`.\n3. `report` zamienia je na stronę `target/site/jacoco/index.html` oraz pliki XML i CSV.\n4. `check` zatrzymuje budowanie, gdy pokrycie jest za małe.\n\nZielona linia była wykonana, czerwona nie, żółta tylko częściowo, np. `if` sprawdzony tylko dla jednego przypadku. Dlatego obok linii (LINE) liczy się też **gałęzie** (BRANCH), czyli drogi przez kod.' },
    8: { t: 'Test integracyjny często potrzebuje serwera lub bazy. Gdyby błąd od razu przerwał budowanie, serwer zostałby włączony i zajmował port.\n\nDlatego praca jest podzielona na fazy:\n\n1. `pre-integration-test`: włącz serwer.\n2. `integration-test`: uruchom testy i tylko zapisz wynik.\n3. `post-integration-test`: wyłącz serwer.\n4. `verify`: przeczytaj wynik i zgłoś błąd.\n\n**Bez goala `verify` budowanie będzie zielone mimo błędu.**' },
    9: { t: '- CI uruchamia `mvn verify`, czyli oba rodzaje testów.\n- Firmy ustawiają próg, np. „nowy kod: 80% linii”. Pilnuje go `jacoco:check` albo SonarQube.\n- SonarQube czyta plik `jacoco.xml` i pokazuje pokrycie przy każdej zmianie.\n- Wolne testy działają w nocy, a szybkie po każdym commicie.\n- Raporty testów CI zapisuje jako pliki do pobrania, także po błędzie.' },
    10: { t: '- Klasa `PriceCheck` z `@Test`: Maven jej nie uruchomi, bo nazwa nie pasuje. IDE ją uruchomi, więc łatwo tego nie zauważyć.\n- Brak `prepare-agent`: raport **nie powstanie**, a w logu będzie „missing execution data file”.\n- Własne `<argLine>` w surefire usuwa agenta JaCoCo. Wpisz `@{argLine}` na początku.\n- `<parallel>` w surefire **nie działa** z JUnit 5. Równoległość włącza się w samym JUnit.\n- `testFailureIgnore=true` w `pom.xml`: testy padają, a budowanie jest zielone.\n- Raport JaCoCo w fazie `test` nie obejmuje testów `*IT`, bo te działają później.' },
    11: { t: 'Pokrycie 100%, a test przejdzie nawet z błędnym rabatem. Wywołuje metodę dla każdego przypadku, więc wszystkie linie są zielone, ale nigdzie nie porównuje wyniku:' },
    12: { t: 'Każdy test sprawdza jeden przypadek i podaje oczekiwaną wartość. Zmień w kodzie rabat na zły i uruchom testy: teraz jeden z nich padnie, a jego nazwa powie, co się zepsuło:' },
    13: { t: '- Same szybkie testy: wystarczy surefire.\n- Test potrzebuje bazy, serwera lub gotowej paczki: nazwij go `*IT` i dodaj failsafe.\n- Test jest wolny, ale nie potrzebuje paczki: wystarczy etykieta `@Tag("slow")`.\n\nNie przenoś do failsafe wszystkiego, co trwa dłużej niż chwilę. Test, który da się napisać bez bazy, będzie szybszy i dokładniej wskaże błąd.' },
    15: { t: '- Szybkie testy uruchamiaj ciągle, integracyjne przez `mvn verify`.\n- W logu czytaj liczbę `Tests run`, a nie tylko kolor.\n- Pokrycie pokazuje, czego testy **nie dotknęły**. Nie mówi, czy są dobre.\n- O jakości testu przekonasz się, gdy celowo zepsujesz kod.' },
  },
  o: {
    1: { A: 'Jednostkowy ma tylko jedną asercję i jedną metodę', C: 'Integracyjny sprawdza wyłącznie wygląd strony', D: 'Jednostkowy działa tylko w IDE' },
    7: { B: 'Żeby powtórzyć test, który padł', D: 'Bo wynik zna dopiero serwer CI' },
    8: { D: 'Drugie pomija też raport i pakowanie' },
    14: { A: 'Kod w tej linii jest przestarzały', C: 'Test tej linii był za wolny' },
    17: { C: 'Klasa jest prawie nieużywana' },
    19: { D: '100%, ale tylko dla ostrzeżeń' },
    22: { A: 'Zbyt wiele asercji w teście', C: 'Za krótki limit czasu w pom.xml' },
    30: { A: 'Asercję, że cena nie jest ujemna' },
    31: { B: 'Zmniejszyć liczbę asercji', D: 'Zastąpić go progiem pokrycia' },
    34: { B: 'Klasa ma etykietę @Tag', C: 'Trzeba najpierw uruchomić mvn install' },
    37: { C: 'Zmienić je na @Tag("disabled")', D: 'Przenieść je do klas *IT' },
    41: { D: 'Obok klasy testu, w src/test/java' },
    42: { C: 'Uruchamiać ten test jako ostatni' },
    43: { D: 'Maven zmieni kolejność i ostrzeże' },
    49: { A: 'Uruchomić CI jeszcze pięć razy', D: 'Podnieść wersję surefire' },
    50: { A: 'Tyle, ile trwa budowanie na CI', B: 'Co najmniej minutę, żeby były dokładne', C: 'Bez znaczenia, bo i tak działają w tle' },
    51: { B: 'Pominąć testy z największą liczbą asercji', C: 'Porównać raporty pokrycia' },
    53: { D: 'Wszystkie wyniki wzięto z pamięci podręcznej' },
    55: { B: 'Zmieniać stałą w kodzie przed wysłaniem', C: 'Wpisać oba i próbować po kolei', D: 'W pliku ~/.m2/settings.xml' },
    57: { C: 'Gdy test ma działać szybciej' },
    64: { D: 'Dobrze, ale liczmy tylko linie, bez gałęzi' },
    65: { D: 'Policzyć testy przypadające na klasę' },
    67: { C: 'W procesie kompilatora' },
    70: { A: 'Nigdy, najpierw naprawa', C: 'Tylko gdy błąd dotyczy bazy' },
    71: { B: 'test1', C: 'testDiscountMethod', D: 'shouldWork' },
    74: { B: 'Napisać pętlę z jedną asercją na końcu', C: 'Użyć @RepeatedTest(5)' },
    78: { A: 'Testy app nie mają asercji', C: 'Core ma zakres test w app' },
    81: { C: 'Wysłać go do repozytorium jako commit', D: 'Usunąć, bo jest niepełny' },
    82: { A: 'Uruchamiać je w stałej kolejności', B: 'Dodać do tabeli klucz główny', C: 'Połączyć je w jeden długi test' },
    85: { A: 'Maven użył starej wersji Javy' },
    87: { B: 'W settings.xml każdej osoby', D: 'W argLine wtyczki surefire' },
    89: { C: 'Failsafe uruchamia testy, które padły w surefire' },
    91: { D: 'Dodam Thread.sleep przed asercją' },
    92: { B: 'Zwiększyć pamięć przez MAVEN_OPTS' },
    94: { C: 'Pokrycie jest źle policzone' },
    95: { D: 'Ręczne, przed każdym wydaniem' },
  },
  w: {
    1: 'Metoda licząca rabat to test jednostkowy. Zapis zamówienia do prawdziwej bazy to integracyjny. Drugi jest wolniejszy, ale wykrywa inne błędy, np. złą nazwę kolumny. Liczba asercji nie ma tu znaczenia.',
    2: 'Surefire jest domyślnie podpięty do fazy test, więc działa bez wpisu w pom.xml. Failsafe trzeba dodać samemu i działa dopiero po zbudowaniu paczki. Kompilator tylko przygotowuje klasy testów.',
    3: 'Surefire szuka domyślnie *Test, Test*, *Tests i *TestCase. Zmień nazwę na PriceTest. IDE uruchomi oba, więc łatwo tego nie zauważyć. W JUnit 5 metoda nie musi być public, to zasada z JUnit 4.',
    4: 'Znak # oddziela klasę od metody. Zapis z kropką wygląda jak kod w Javie, ale Maven uzna go za nazwę fazy i zgłosi błąd. Pełne budowanie i tak uruchom przed wysłaniem zmian, bo poprawka mogła zepsuć coś innego.',
    5: 'Testy *IT działają w fazie integration-test, czyli po package. verify jest jeszcze dalej i sprawdza ich wynik. mvn package zatrzyma się tuż przed nimi, dlatego łatwo uznać, że wszystko sprawdzono.',
    6: 'Goal integration-test tylko zapisuje wynik do pliku. Dopiero goal verify go czyta i zatrzymuje budowanie. Oba trzeba wpisać w executions. To groźna pomyłka, bo w logu widać błąd, a na końcu i tak jest BUILD SUCCESS.',
    7: 'Sprzątanie działa w fazie post-integration-test. Przerwanie wcześniej zostawiłoby włączony serwer i zajęty port, więc następne budowanie też by padło. Błąd nie ginie: czeka zapisany w pliku na goal verify.',
    8: 'Z -DskipTests testy są kompilowane, tylko nie działają, więc nadal dowiesz się, że zmiana w kodzie do nich nie pasuje. Dlatego to łagodniejsza z dwóch opcji. Paczka powstaje w obu przypadkach.',
    9: 'JaCoCo notuje, przez które linie przeszedł program podczas testów. Wykonana linia to jeszcze nie sprawdzona linia: test bez asercji też podnosi pokrycie. Błędów i szybkości ten pomiar nie pokazuje.',
    10: 'Ustawia właściwość argLine, dzięki której testy startują z agentem. Agent notuje wykonany kod. Musi to zrobić przed testami, bo do działającej już Javy surefire go nie doda. Stronę tworzy report, a progu pilnuje check.',
    11: 'Bez agenta nikt nie zapisał pliku jacoco.exec, więc nie ma z czego zrobić raportu: „missing execution data file”. Testy działają normalnie, a budowanie jest zielone, dlatego brak raportu łatwo przegapić.',
    12: 'jacoco.exec to surowe dane, a nie strona: przeglądarka ich nie pokaże. Obok index.html są też pliki XML i CSV dla innych narzędzi. Cały katalog target znika po mvn clean, więc raport nie trafia do Git.',
    13: 'JaCoCo też używa argLine, a wpis w pom.xml go zastąpił. Napisz <argLine>@{argLine} -Xmx512m</argLine>. Znak @ każe odczytać wartość dopiero przed testami, gdy prepare-agent już ją ustawił. Zwykłe ${argLine} jest na to za wczesne.',
    14: 'Warunek miał np. zawsze wartość true, więc druga droga nigdy nie została wykonana. Dopisz test dla drugiego przypadku. Linia niewykonana wcale byłaby czerwona. Kliknij ją w raporcie, a zobaczysz, ilu gałęzi brakuje.',
    15: 'Linia jest jedna i została wykonana. Warunek ma jednak dwie drogi, a test przeszedł jedną: 1 z 2 to 50%. Cena 20 mogłaby dać zły wynik i nikt by tego nie zauważył. Dlatego warto patrzeć na gałęzie.',
    16: 'Pokrycie nie widzi, czy test porównał wynik. Nie pokaże też brakującej funkcji, bo jej w kodzie nie ma. Program może więc mieć błędy przy 100%. Ta liczba mówi tylko, że każda linia choć raz zadziałała.',
    17: 'Niskie pokrycie mówi więcej niż wysokie: tu na pewno czegoś nie sprawdzono. Nie znaczy to, że kod jest zły, tylko że nikt tego nie wie. Zacznij od takich ważnych miejsc, bo błąd w płatnościach kosztuje najwięcej.',
    18: 'check porównuje wynik z progiem i zgłasza „Rule violated”. Sam raport niczego nie zatrzyma, a ręczne sprawdzanie szybko się nudzi. Regułę można ustawić dla całego projektu, pakietu albo pojedynczej klasy.',
    19: 'Próg pilnuje wtedy, żeby nie było gorzej. Zbyt wysoki od razu zatrzyma każde budowanie i zachęci do pisania pustych testów. Dobrze działa też próg tylko dla nowego kodu, bo starego nie trzeba naprawiać naraz.',
    20: '@Disabled wyłącza test całkiem, a komentarza Maven nie czyta. Etykieta pozwala zdecydować przy każdym uruchomieniu: na laptopie bez wolnych, na CI wszystko. Zakres runtime dotyczy bibliotek, a nie testów.',
    21: '-Dgroups=slow robi odwrotnie: uruchamia tylko wolne. -Dtest wybiera po nazwie klasy i nie zna etykiet. Zapamiętaj angielskie „exclude”, czyli wyklucz. Tę samą opcję możesz na stałe wpisać w pom.xml.',
    22: 'Dwa testy zmieniają to samo w tej samej chwili. Każdy test powinien mieć własne dane i własny katalog tymczasowy. Po kolei błędu nie widać, bo jeden zdąży skończyć, zanim zacznie drugi.',
    23: 'Ta opcja jest dla JUnit 4 i TestNG. Dla JUnit 5 nie ma skutku, więc testy działają, tylko nie szybciej. Włącz junit.jupiter.execution.parallel.enabled, a potem ustaw jeszcze tryb concurrent.',
    24: 'Zwykłe przyczyny to czas, kolejność, sieć i wspólne dane. Taki test uczy zespół ignorować czerwony wynik, a wtedy prawdziwy błąd też zostanie zignorowany. Słowo „flaky” znaczy po polsku mniej więcej „niestabilny”.',
    25: 'Surefire powtarza tylko testy, które padły, i wystarczy mu jeden dobry wynik. Powtórka daje czas na naprawę, ale ukrywa problem. Zapisuj testy z listy Flakes i szukaj przyczyny.',
    26: 'Plik txt jest wygodny dla człowieka, a XML dla CI. Jest tam cały ślad wyjątku, który log skraca. Testy *IT mają osobny katalog failsafe-reports. Oba znikają po mvn clean, więc zajrzyj do nich wcześniej.',
    27: 'String.format używa języka komputera, a po polsku ułamek ma przecinek. Podaj język w kodzie, np. Locale.ROOT. Odtworzysz to u siebie przez argLine z -Duser.language=en i -Duser.region=US, bez czekania na CI.',
    28: 'Test zależy od dnia, w którym go uruchamiasz, więc przejdzie tylko raz. Przekaż do kodu zegar (Clock) i w teście ustaw stały. Podobne kłopoty dają północ, koniec miesiąca i zmiana czasu.',
    29: 'Zmienia np. >= na > i uruchamia testy. Jeśli żaden nie padnie, tej granicy nikt nie sprawdza. PIT ocenia więc same testy, a JaCoCo mówi tylko, co wykonały. Twojego kodu źródłowego nie zmienia, pracuje na klasach w pamięci.',
    30: 'Zmiana na > daje inny wynik tylko dla 200. Dla 1000 oba warunki są prawdziwe, więc test nie zauważy różnicy. Testy na samej granicy łapią właśnie takie pomyłki, a te zdarzają się w kodzie bardzo często.',
    31: 'Każda zmiana kodu wymaga nowego uruchomienia testów, więc koszt rośnie szybko. Ustaw targetClasses na pakiet z ważnymi regułami. Próg pokrycia go nie zastąpi, bo nie wie, czy testy cokolwiek porównują.',
    32: 'Domyślne wzorce to IT*, *IT i *ITCase. Słowo Integration w nazwie nic dla wtyczki nie znaczy, więc klasę po cichu pominie. Pozostałe nazwy trzeba by dodać ręcznie w includes.',
    33: 'Failsafe ma własną opcję it.test. Polecenie z -Dtest uruchomi klasę przez surefire, bez serwera i gotowej paczki, więc zwykle padnie na połączeniu. Testy jednostkowe też się przy tym uruchomią, bo faza test jest wcześniej.',
    34: 'Maven szuka klasy w każdym module po kolei i zatrzymuje się w pierwszym, który jej nie ma. Dodaj -Dsurefire.failIfNoSpecifiedTests=false albo wskaż moduł przez -pl. Etykieta nie wpływa na szukanie po nazwie.',
    35: 'Dzięki temu widzisz wszystkie błędy naraz, zamiast poprawiać je po jednym. Dopiero na końcu budowanie jest czerwone. Na pierwszym błędzie zatrzymasz się przez surefire.skipAfterFailureCount=1.',
    36: 'Budowanie jest zielone mimo błędów, więc CI przepuści zepsuty kod dalej. Jeden zły test lepiej oznaczyć @Disabled z powodem, a resztę nadal pilnować. Liczba błędów jest w logu, ale przy zielonym wyniku nikt jej nie czyta.',
    37: 'Wyłączony test niczego nie chroni. Bez powodu nikt nie wie, kiedy go włączyć, więc zostaje na zawsze. Napisz np. @Disabled("czeka na zadanie 412"). Jeśli funkcji już nie ma, usuń test: Git go pamięta.',
    38: 'Przy Failure porównaj oczekiwaną i otrzymaną wartość: kod zadziałał, ale źle policzył. Przy Error zacznij od śladu wyjątku, bo test nie doszedł do końca, np. przez NullPointerException. Oba zatrzymują budowanie.',
    39: 'Kod z src/main jej nie widzi, więc nikt przypadkiem nie użyje klas JUnit w programie. Nie dostaną jej też ci, którzy korzystają z twojej biblioteki. Pobieranie i szybkość testów są w każdym zakresie takie same.',
    40: 'Ten katalog nie jest pakowany do JAR, dlatego testy i ich dane nie trafią do klienta. Klasy programu są osobno, w target/classes. Raporty leżą w surefire-reports, a biblioteki zostają w ~/.m2.',
    41: 'Test odczyta go z classpath, na każdym komputerze tak samo. Z target zniknąłby po mvn clean. W src/main/resources trafiłby do gotowego programu. Plików spoza .java w src/test/java Maven domyślnie nie kopiuje.',
    42: 'JUnit tworzy pusty katalog dla testu i usuwa go po nim. Testy nie wchodzą sobie wtedy w drogę, także równolegle, a w projekcie nie zostają śmieci. Inna nazwa pliku tylko odłoży kłopot do następnego testu.',
    43: 'Każdy test sam przygotowuje swoje dane, np. w @BeforeEach. Wtedy kolejność nie ma znaczenia. JUnit ma swoją domyślną kolejność, ale nie obiecuje, że jest nią kolejność w pliku. Kłopot zobaczysz też przy pracy równoległej.',
    44: 'Wzorzec dotyczy ścieżki klasy, np. **/generated/**. Za wygenerowany kod odpowiada narzędzie, które go tworzy, więc testy do niego niewiele dają. Nie wykluczaj tak zwykłego kodu tylko po to, by poprawić wynik.',
    45: 'Zwykle robi się osobny moduł zależny od pozostałych, a raport powstaje w nim na końcu. Pokaże też kod core wykonany przez testy z app. check tylko pilnuje progu, a surefire-reports to wyniki testów, bez pokrycia.',
    46: 'Testy *IT działają później, w fazie integration-test, więc raport nie może ich znać. Przesuń go do fazy verify, a zobaczysz oba rodzaje razem. Failsafe też musi działać z agentem, czyli nie zastępować argLine.',
    47: 'Strona HTML jest dla ludzi, a XML dla narzędzi. jacoco.exec to surowe dane bez nazw linii. Raport musi powstać przed uruchomieniem analizy, inaczej SonarQube pokaże 0%, choć testy działały.',
    48: 'Na verify podpięte są zwykle także próg pokrycia i kontrola stylu. mvn test kończy się przed zbudowaniem paczki, więc nie zauważy, że jej brakuje pliku. Do klientów nic nie wysyła: do publikacji służy deploy.',
    49: 'Raport mówi, co padło, a różnice podpowiadają dlaczego. Zapisuj raporty na CI jako pliki do pobrania, także po błędzie. Bez nich zostaje zgadywanie. Kolejne uruchomienia dadzą co najwyżej zielony wynik bez wyjaśnienia.',
    50: 'Jeśli trwają kilka minut, ludzie zaczynają je omijać i błędy wychodzą później, gdy trudniej je znaleźć. Wolne oznacz etykietą i uruchamiaj na CI. Długi czas nie czyni testu dokładniejszym.',
    51: 'W pliku XML każdy test ma atrybut time. Zwykle kilka testów zajmuje większość czasu, często przez Thread.sleep albo start serwera. Asercje są prawie darmowe, więc ich liczba niczego nie wyjaśni.',
    52: 'Np. biblioteka Awaitility sprawdza co chwilę i kończy od razu, gdy wynik jest gotowy. Jest szybciej i pewniej. Stała przerwa jest zawsze zła: na szybkim komputerze za długa, a na obciążonym CI za krótka.',
    53: 'Możliwe przyczyny: zła nazwa klasy, zły katalog, filtr etykiet albo brak silnika JUnit. Zielony wynik nic tu nie znaczy, bo nie było czemu paść. Dlatego po dodaniu testu sprawdź, czy liczba Tests run wzrosła.',
    54: 'Ten silnik uruchamia stare testy w nowym JUnit, więc oba rodzaje działają w jednym budowaniu. Potraktuj go jako pomoc na czas przepisywania. Failsafe nic tu nie zmieni, bo korzysta z tych samych silników.',
    55: 'Test odczyta wartość przez System.getProperty albo System.getenv. Dodaj też rozsądną wartość domyślną, żeby działał u nowej osoby. Zmienianie stałej w kodzie kiedyś trafi do Git razem z cudzym adresem.',
    56: 'Test padnie, gdy tamten serwer ma przerwę, choć twój kod jest dobry. Może też zrobić prawdziwą płatność. W teście jednostkowym podstaw własną prostą wersję usługi, a połączenie sprawdzaj osobno, na środowisku testowym.',
    57: 'Testcontainers uruchamia prawdziwą bazę w kontenerze, więc potrzebuje Dockera. Jest wolniej, ale SQL działa tak jak na produkcji. H2 nie zna wielu funkcji PostgreSQL, np. części operacji na jsonb.',
    58: 'Każdy proces ma własną pamięć i pola static, więc testy mniej sobie przeszkadzają niż w wątkach. Płacisz za to pamięcią komputera i czasem startu. Wspólna baza lub port nadal mogą być kłopotem. 1C oznacza jeden proces na rdzeń.',
    59: 'Maven sam kompiluje zmienione pliki, a raporty są nadpisywane, nie sumowane. clean przydaje się po usunięciu lub zmianie nazw klas, bo stare pliki .class mogą zostać. Kodu źródłowego nie rusza, kasuje tylko target.',
    60: 'Stara klasa w target/test-classes potrafi się dalej uruchamiać i mylić wyniki: poprawiasz test, a log pokazuje stary błąd. target nie trafia do Git, więc u innych i na CI tego kłopotu nie będzie.',
    61: 'Wzorzec to **/*SlowTest.java. Gdy potem podasz -Dtest=ReportSlowTest, klasa i tak się uruchomi, bo opcja z terminala zastępuje filtry. excludes w JaCoCo dotyczy pomiaru pokrycia, a nie wyboru testów.',
    62: 'Etykietę można dać pojedynczej metodzie. Wzorzec nazwy działa na całą klasę, więc musiałbyś ją podzielić. Etykiety da się też łączyć, np. slow i db. Nazwa ma za to jedną zaletę: widać ją od razu na liście plików.',
    63: 'JUnit 5 rozumie proste wyrażenia: & to „i”, | to „lub”, ! to „nie”. Tu muszą być spełnione oba warunki, a !db nie jest. Cudzysłów jest potrzebny, bo & ma w terminalu własne znaczenie.',
    64: 'Ostatnie procenty to często gettery i rzadkie wyjątki. Ten czas daje więcej przy testach płatności i uprawnień. Poza tym 100% nie oznacza braku błędów, bo pokrycie nie sprawdza, czy test porównuje wynik.',
    65: 'Test bez asercji nie zauważy żadnej zmiany w kodzie, więc PIT pokaże dużo SURVIVED. Wyższy próg tylko pogorszy sprawę. W przeglądzie kodu pytaj: co musiałoby się zepsuć, żeby ten test padł?',
    66: 'Numer 69 to Java 25. Stara wersja narzędzia nie zna nowego formatu klas, więc ich nie zmierzy. Java 25 działa od JaCoCo 0.8.14. Podobnie bywa z innymi narzędziami, które czytają pliki .class, np. z PIT.',
    67: 'Dlatego MAVEN_OPTS nie zmienia pamięci testów: ustawia tylko proces Mavena. Do testów służy argLine. Osobny proces ma też zaletę: System.exit albo brak pamięci w teście nie zabije samego Mavena.',
    68: 'Proces z testami nagle się skończył, zanim zdążył oddać wyniki. Szukaj plików *.dumpstream w target/surefire-reports. Zła asercja dałaby zwykłe Failure, a brak testów zwykłe „No tests to run”.',
    69: 'Tekst trafi do plików *-output.txt w raportach. Log pokaże wtedy sam wynik, a szczegóły masz pod ręką. Samo logowanie zostaw w programie, bo przyda się na produkcji. -X doda jeszcze więcej linii, od samego Mavena.',
    70: 'Test najpierw nie przechodzi, a po naprawie przechodzi. Masz dowód, że naprawiono właściwą rzecz, i błąd nie wróci po cichu. Test napisany po naprawie bywa od początku zielony, więc nie wiesz, czy łapie ten błąd.',
    71: 'Po samej nazwie w czerwonym logu wiadomo, co przestało działać: rabat dla VIP. Nazwa testDiscountMethod mówi tylko, którą metodę wywołano, a shouldWork nie mówi nic. Możesz też dodać opis przez @DisplayName.',
    72: 'Sprawdź, dlaczego ludzie omijają testy. Zwykle są za wolne albo niestabilne, i to trzeba naprawić. Maven na to pozwala i nie ostrzega, a do ~/.m2 trafia niesprawdzony JAR, z którego korzystają inne projekty.',
    73: 'assertThrows sprawdza rodzaj wyjątku i go zwraca, więc możesz porównać także treść. Ręczne try z catch łatwo napisać źle: gdy wyjątku nie ma, taki test przejdzie bez słowa, o ile nie dodasz fail().',
    74: 'Każdy wiersz danych to osobny wynik w raporcie, więc widać, która cena nie działa. W pętli pierwszy błąd zatrzyma resztę. @RepeatedTest powtarza test z tymi samymi danymi. Potrzebny jest moduł junit-jupiter-params.',
    75: 'Maven zatrzymał się w fazie test, a package jest po niej. Uważaj: w target może leżeć stary JAR z poprzedniego budowania i łatwo wziąć go za nowy. Sprawdź datę pliku albo buduj z clean.',
    76: 'mvn test kończy się przed fazą integration-test. To wygodne: szybkie testy masz pod ręką. Maven nie wspomni jednak, że *IT istnieją, więc przed wysłaniem zmian użyj mvn verify.',
    77: 'Na CI często działa kilka budowań naraz, a na laptopie 8080 zajmuje uruchomiony program. Port 0 oznacza „wybierz dowolny wolny”. Prawdziwy numer odczytaj potem z serwera i przekaż do testu.',
    78: 'JaCoCo w module core widzi tylko to, co działo się podczas testów core. Użyj report-aggregate. Zastanów się też, czy core nie powinien mieć własnych testów: dziś jego błąd zobaczysz dopiero w innym module.',
    79: 'BRANCH liczy drogi przy każdym if, ?: i switch. LINE uzna linię za wykonaną po jednej drodze, więc brakującego przypadku nie zauważy. Różnica jest największa w kodzie z warunkami zapisanymi w jednej linii.',
    80: 'Test zapisu produktu i tak użyje getterów. Własne testy daj miejscom, w których kod podejmuje decyzje. Getter z obliczeniem w środku to już co innego: tam może być błąd, więc warto go sprawdzić.',
    81: 'Bez if: always() kolejny krok po błędzie zostanie pominięty, a wtedy raport jest najbardziej potrzebny. Sam log bywa skrócony. Artefakt możesz pobrać ze strony uruchomienia i obejrzeć u siebie. Do Git wyników się nie dodaje.',
    82: 'Czyszczenie przed testem jest pewniejsze niż po nim, bo przerwany test mógł nie posprzątać. Stała kolejność ukryje kłopot do czasu, gdy ktoś uruchomi jeden test osobno. Długi test trudniej potem naprawić.',
    83: 'JUnit 5 jest obsługiwany od surefire 2.22. Starsza wersja nie zna jego testów, więc pokaże zero i zielony wynik. Wpisuj wersję wtyczki w pom.xml, zamiast liczyć na domyślną, bo ta zależy od wersji Mavena.',
    84: 'Każda zmiana zostawia projekt trochę lepszym, a nikt nie musi pisać tysiąca testów naraz. Stary kod poprawia się wtedy, gdy ktoś i tak go rusza. Taką regułę daje np. SonarQube.',
    85: 'Zepsuj kod celowo i uruchom test. Jeśli nadal jest zielony, test niczego nie pilnuje. Pokrycie tego nie pokaże, bo linia i tak została wykonana. Częsta przyczyna to brak asercji albo sprawdzenie tylko „nie jest null”.',
    86: 'Pierwsza jest wartość oczekiwana. Po odwróceniu log napisze „expected: <80> but was: <90>”, choć było odwrotnie, i zaczniesz szukać błędu w złym miejscu. Sam wynik testu się nie zmieni, bo porównanie działa w obie strony.',
    87: 'Moduły wezmą ją stamtąd same, bo surefire działa w każdym. Wspólne ustawienia, np. argLine i excludes, też mogą tam być. settings.xml jest tylko na jednym komputerze, a dependencies dotyczy bibliotek, nie wtyczek.',
    88: 'Wszystkie pominięto, np. przez @Disabled albo brak wymaganego środowiska. Zero błędów wynika z tego, że nic nie działało. Skipped też trzeba czytać, zwłaszcza na CI, gdzie często brakuje Dockera lub zmiennej.',
    89: 'Dodaj powód: failsafe działa na gotowej paczce i pozwala posprzątać przed ogłoszeniem wyniku. Obie wtyczki uruchamiają testy tak samo i są wydawane razem, różnią się fazą, wzorcem nazw i chwilą zgłoszenia błędu.',
    90: 'Podaj przykład testu bez asercji: pokrycie 100%, a błąd przejdzie. Możesz też wspomnieć o testach mutacyjnych. Dobra odpowiedź mówi również, do czego pokrycie się nadaje: pokazuje miejsca, których nikt nie sprawdził.',
    91: 'Odłożony test musi mieć właściciela i termin, inaczej zostanie tam na zawsze. Powtarzanie do skutku i dłuższe czekanie tylko chowają przyczynę. Czasem to błąd w programie, a nie w teście, np. wyścig wątków.',
    92: 'Często każda klasa uruchamia wszystko od nowa. Jeden wspólny start z czyszczeniem danych daje duży zysk. Zmiana nazw przeniesie testy do mvn test, ale ich nie przyspieszy. MAVEN_OPTS dotyczy Mavena, a nie testów.',
    93: 'To samo polecenie uruchamia CI, więc wynik rzadko zaskakuje. package kończy przed testami integracyjnymi, a z -DskipTests nie sprawdza nic. deploy publikuje paczkę dla innych, więc zostaw go serwerowi CI.',
    94: 'Testy sprawdzają tylko to, o czym ktoś pomyślał. Dopisz test, który pokazuje ten błąd, a potem popraw kod. Zestaw testów rośnie właśnie w ten sposób, a ten sam błąd już nie wróci niezauważony.',
    95: 'Są tanie i dokładnie wskazują miejsce błędu. Testów całego systemu wystarczy mniej, za to dla najważniejszych dróg: są wolne i częściej padają bez powodu. Taki układ nazywa się piramidą testów.',
    96: 'Szybkie testy są pierwsze, więc prosty błąd widać od razu i paczka nawet nie powstaje. Testy *IT sprawdzają gotową paczkę, dlatego muszą być po package. Na końcu goal verify ogłasza ich wynik.',
    97: 'Np. mvn verify -Pcoverage na CI, a na laptopie zwykłe mvn test. Zadziała też -Djacoco.skip=true. Ręczne usuwanie wtyczki w końcu ktoś wyśle do Git i pokrycie zniknie wszystkim.',
    98: 'Te trzy rzeczy wykrywają testy, które tylko wyglądają na uruchomione. Zła nazwa pomija klasę, brak goala verify ukrywa błąd, a Tests run pokazuje prawdę. Wysoki próg i powtórki potrafią kłopot tylko zasłonić.',
    99: 'Goal integration-test tylko zapisuje wynik do pliku. Czyta go dopiero verify. JaCoCo asercji nie widzi, mvn test kończy się przed *IT, a kompilację testów pomija -Dmaven.test.skip=true, nie -DskipTests.',
    100: 'Pierwsze pokaże Tests run, drugie test zepsuty celowo albo PIT. Zielony wynik i wysokie pokrycie są pomocne, ale oba da się osiągnąć testami, które niczego nie porównują.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: test nie przechodzi, a budowanie jest zielone', t: 'Mamy jeden dobry test jednostkowy i jeden test integracyjny, który celowo nie przechodzi. Patrzymy, kiedy Maven to zauważy.\n\n1. **`mvn test`.** Uruchamia się tylko `PriceTest`. Nazwa `ShopIT` nie należy do surefire.\n2. **`mvn verify` bez failsafe.** Nadal jeden test. Nikt nie powiedział, kto ma uruchamiać klasy `*IT`.\n3. **Failsafe z samym goalem `integration-test`.** Test się uruchomił i nie przeszedł, a na końcu jest BUILD SUCCESS. Wynik zapisano w pliku, ale nikt go nie przeczytał.\n4. **Dodajemy goal `verify`.** Dopiero teraz budowanie się zatrzymuje.\n5. **Wybór jednego testu.** `-Dit.test=ShopIT` działa dla failsafe, a `-Dtest=…` dla surefire.\n\nPunkt 3 zdarza się w prawdziwych projektach miesiącami. Po skonfigurowaniu testów zawsze raz celowo zepsuj jeden z nich.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>tests</groupId><artifactId>app</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>5.12.2</version><scope>test</scope>
        </dependency>
    </dependencies>
    <build>
        <plugins>
        </plugins>
    </build>
</project>
=== failsafe.txt ===
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-failsafe-plugin</artifactId>
                <version>3.5.4</version>
                <executions><execution><goals>
                    <goal>integration-test</goal>
                </goals></execution></executions>
            </plugin>
=== src/main/java/Price.java ===
public class Price { public static int gross(int net) { return net + net * 23 / 100; } }
=== src/test/java/PriceTest.java ===
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
class PriceTest { @Test void addsTax() { assertEquals(123, Price.gross(100)); } }
=== src/test/java/ShopIT.java ===
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
class ShopIT { @Test void twoCups() { assertEquals(50, Price.gross(40)); } }
=== polecenia ===
mvn test
# [INFO] Running PriceTest
# [INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
# [INFO] BUILD SUCCESS
mvn verify
# [INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
# [INFO] BUILD SUCCESS
sed -i '/<plugins>/r failsafe.txt' pom.xml
mvn verify
# [INFO] Running ShopIT
# [ERROR]   ShopIT.twoCups:3 expected: <50> but was: <49>
# [INFO] BUILD SUCCESS
sed -i 's|<goal>integration-test</goal>|<goal>integration-test</goal><goal>verify</goal>|' pom.xml
mvn verify                                   # błąd
# [ERROR]   ShopIT.twoCups:3 expected: <50> but was: <49>
# [INFO] BUILD FAILURE
sed -i 's/assertEquals(50/assertEquals(49/' src/test/java/ShopIT.java
mvn verify -Dit.test=ShopIT
# [INFO] Running ShopIT
# [INFO] BUILD SUCCESS`,
    grafika: { plik: 'kto-uruchomi', svg: ['tabele', { title: 'Kto uruchomi ten test?', alt: 'Tabela pięciu nazw klas testowych. PriceTest i TestPrice uruchamia surefire w mvn test. ShopIT uruchamia failsafe w mvn verify. PriceCheck i PriceTestHelper nie uruchamia żadna wtyczka, choć mają adnotację Test.', note: 'IDE uruchomi każdą z tych klas. Maven patrzy najpierw na nazwę.', tables: [{ name: 'Każda klasa ma metodę z @Test', cols: ['nazwa klasy', 'wtyczka', 'mvn test', 'mvn verify'], rows: [['PriceTest', 'surefire', 'tak', 'tak'], ['TestPrice', 'surefire', 'tak', 'tak'], ['ShopIT', 'failsafe', 'nie', 'tak'], ['PriceCheck', 'żadna', 'nie', 'nie'], ['PriceTestHelper', 'żadna', 'nie', 'nie']], cell: { '0,2': 'ok', '0,3': 'ok', '1,2': 'ok', '1,3': 'ok', '2,2': 'host', '2,3': 'ok', '3,2': 'no', '3,3': 'no', '4,2': 'no', '4,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: pokrycie, które coś znaczy', t: 'Metoda `discount` daje rabat stałemu klientowi i przy dużym zamówieniu. JaCoCo mierzy, a `check` pilnuje progu 80% gałęzi.\n\n1. **Jeden test.** Sprawdza tylko stałego klienta. Linie i gałęzie drugiego rabatu są czerwone, więc `check` zatrzymuje budowanie.\n2. **Test bez asercji.** Dopisujemy wywołania, ale nie sprawdzamy wyniku. Pokrycie rośnie do pełnego i budowanie jest zielone.\n3. **Psujemy kod.** Rabat za duże zamówienie staje się dopłatą. Testy nadal przechodzą, a próg jest spełniony. Liczba 100% nic nie dała.\n4. **Prawdziwe testy.** Każdy przypadek ma oczekiwaną wartość. Usterka wychodzi od razu, z nazwą testu.\n5. **Naprawa** i znów zielono, tym razem słusznie.\n\nPlik `jacoco.csv` czyta się łatwo: `BRANCH_MISSED` i `BRANCH_COVERED` to gałęzie pominięte i przejrzane. Próg ustaw niewiele poniżej obecnego wyniku i podnoś go powoli.', k: String.raw`=== pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>tests</groupId><artifactId>cover</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>5.12.2</version><scope>test</scope>
        </dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.jacoco</groupId>
                <artifactId>jacoco-maven-plugin</artifactId>
                <version>0.8.14</version>
                <executions>
                    <execution><id>agent</id><goals><goal>prepare-agent</goal></goals></execution>
                    <execution><id>report</id><phase>test</phase><goals><goal>report</goal></goals></execution>
                    <execution>
                        <id>check</id>
                        <goals><goal>check</goal></goals>
                        <configuration>
                            <rules><rule><limits><limit>
                                <counter>BRANCH</counter><value>COVEREDRATIO</value><minimum>0.80</minimum>
                            </limit></limits></rule></rules>
                        </configuration>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>
=== src/main/java/Price.java ===
public class Price {
    public static int discount(int price, boolean vip) {
        if (vip) return price - price / 10;
        if (price >= 200) return price - price / 10;
        return price;
    }
}
=== src/test/java/PriceTest.java ===
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class PriceTest {
    @Test void vip() { assertEquals(90, Price.discount(100, true)); }
    // dalsze testy
}
=== puste.txt ===
    @Test void runsEverything() { Price.discount(200, false); Price.discount(100, false); }
=== dobre.txt ===
    @Test void bigOrder() { assertEquals(180, Price.discount(200, false)); }
    @Test void smallOrder() { assertEquals(199, Price.discount(199, false)); }
=== polecenia ===
mvn verify                                          # błąd
# [WARNING] Rule violated for bundle cover: branches covered ratio is 0.25, but expected minimum is 0.80
# [INFO] BUILD FAILURE
cut -d, -f3,6,7 target/site/jacoco/jacoco.csv
# CLASS,BRANCH_MISSED,BRANCH_COVERED
# Price,3,1
sed -i '/dalsze testy/r puste.txt' src/test/java/PriceTest.java
mvn clean verify
# [INFO] All coverage checks have been met.
# [INFO] BUILD SUCCESS
sed -i 's/200) return price - /200) return price + /' src/main/java/Price.java
mvn clean verify
# [INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
# [INFO] BUILD SUCCESS
sed -i '/dalsze testy/r dobre.txt' src/test/java/PriceTest.java
mvn clean verify                                    # błąd
# [ERROR]   PriceTest.bigOrder:7 expected: <180> but was: <220>
# [INFO] BUILD FAILURE
sed -i 's/200) return price + /200) return price - /; ' src/main/java/Price.java
mvn clean verify
# [INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
# [INFO] BUILD SUCCESS` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W IDE test działa, a w Mavenie go nie ma.** Nazwa klasy nie pasuje do wzorca wtyczki.\n- **`ShopIT` nie uruchamia się przy `mvn test`.** Tak ma być. Użyj `mvn verify` z failsafe.\n- **W logu są błędy testów `*IT`, a na końcu BUILD SUCCESS.** Brakuje goala `verify`.\n- **„missing execution data file”.** Zabrakło `prepare-agent` albo własne `argLine` usunęło agenta.\n- **Pokrycie testów integracyjnych wynosi zero.** Raport powstał w fazie `test`, zanim się uruchomiły.\n- **Pokrycie 100%, a klient zgłasza błąd.** Testy wywołują kod, ale nie sprawdzają wyniku.\n- **„No tests matching pattern … were executed”.** Literówka w `-Dtest`.\n- **Test przechodzi sam, a razem z innymi nie.** Testy dzielą stan i zależą od kolejności.' },
];
