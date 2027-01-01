// 11/17 Maven: publikowanie bibliotek: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Masz bibliotekę, której potrzebują inni. Wysyłanie pliku JAR mailem szybko kończy się bałaganem: nikt nie wie, kto ma którą wersję. Nauczysz się publikować ją w **repozytorium**, czyli magazynie bibliotek, z którego Maven sam pobierze właściwą wersję.\n\nPo tej lekcji będziesz umieć:\n\n- wysłać bibliotekę do firmowego repozytorium,\n- wybrać między SNAPSHOT a wydaniem,\n- podać hasło tak, by nie trafiło do Git,\n- powiedzieć, czego wymaga Maven Central.' },
    2: { t: '- `mvn install` kopiuje bibliotekę do `~/.m2` **na twoim komputerze**.\n- `mvn deploy` robi to samo, a potem **wysyła ją do wspólnego repozytorium**.\n\nAdres wpisujesz w `pom.xml`, w sekcji `distributionManagement`. W firmie repozytorium to zwykle program Nexus albo Artifactory.\n\n`deploy` to ostatnia faza, więc po drodze działają testy i pakowanie. Nazwa myli: Maven nie uruchamia tu programu na serwerze, tylko publikuje plik. Razem z JAR wysyła `pom.xml`, bo z niego inni poznają zależności biblioteki.' },
    3: { t: 'Wersja robocza to rękopis: możesz ją zmieniać codziennie. Wydanie to książka w księgarni. Błędu nie poprawisz w sprzedanych egzemplarzach, więc drukujesz **drugie wydanie** z nowym numerem.\n\nPodpis GPG jest jak podpis autora na okładce: treści nie ukrywa, ale pozwala sprawdzić, od kogo pochodzi.' },
    5: { t: 'Maven sam wybiera adres. Wersja z końcówką `-SNAPSHOT` idzie do `snapshotRepository`, każda inna do `repository`. W projekcie z modułami wpisz to raz, w rodzicu. Nie myl tej sekcji z `repositories`: tamta mówi, skąd **pobierać**:' },
    6: { t: 'Hasło wpisujesz w `~/.m2/settings.xml` albo podajesz przez zmienną. Maven łączy je z adresem po **takim samym `id`**. Plik ze zmiennymi może leżeć nawet w Git, bo samego hasła w nim nie ma. Do CI najlepiej utwórz osobny token, który może tylko publikować:' },
    7: { t: '1. Załóż konto na **central.sonatype.com** i potwierdź, że nazwa z `groupId` jest twoja, np. przez wpis w domenie.\n2. Uzupełnij `pom.xml`: nazwa, opis, adres, licencja, autorzy, repozytorium kodu.\n3. Dołącz JAR ze źródłami (`maven-source-plugin`) i JAR z dokumentacją (`maven-javadoc-plugin`).\n4. Podpisz pliki kluczem **GPG** i udostępnij klucz publiczny. Robi to `maven-gpg-plugin` w fazie `verify`, gdy pliki są już gotowe.\n5. Uruchom `mvn deploy`. Portal sprawdzi całość.\n\nBrak jednego elementu wystarczy, by portal odrzucił paczkę.' },
    8: { t: 'W wielu poradnikach zobaczysz adres `oss.sonatype.org` i wtyczkę `nexus-staging`. Ta droga (OSSRH) została wyłączona w połowie 2025 roku. Dziś używa się `central-publishing-maven-plugin`.\n\nZ `autoPublish=true` publikuje od razu, a bez tego czeka na kliknięcie w portalu. Przy pierwszym wydaniu wybierz tę drugą drogę: obejrzysz paczkę, zanim zostanie w Central na stałe.' },
    9: { t: '- Firmowa biblioteka, np. logowanie dla 20 programów, trafia do Nexusa.\n- Po scaleniu zmian CI publikuje wersję SNAPSHOT.\n- Wydanie robi CI po dodaniu tagu w Git, np. `v1.4.0`.\n- Biblioteki, których używasz na co dzień, są w Maven Central.\n- Nexus bywa też pośrednikiem: trzyma kopie z Central, więc budowanie jest szybsze i działa, gdy Central ma przerwę.' },
    10: { t: '- Inne `id` w `pom.xml`, a inne w `settings.xml`: serwer odpowie **401**.\n- Drugi raz ta sama wersja wydania: firmowe repozytorium zwykle odpowie **400** lub **409**.\n- Wydanie zależy od wersji SNAPSHOT: jutro może działać inaczej.\n- Wersja z Maven Central **nie zniknie**. Błąd naprawia tylko nowy numer.\n- Świeży SNAPSHOT kolegi nie przychodzi: Maven sprawdza go raz dziennie. Pomaga `-U`.\n- Zależność z zakresem `test` lub `provided` nie przejdzie do użytkownika biblioteki.' },
    11: { t: 'Hasło zostaje w historii Git, a dwie osoby mają różne pliki o tym samym numerze. Kto pobrał pierwszą wersję, poprawki nie dostanie, bo Maven nie pobiera wydania drugi raz:' },
    12: { t: 'Każda wydana zmiana ma własny numer, a hasło zna tylko serwer CI. Tag w Git wskazuje dokładnie ten kod, z którego powstał plik:' },
    13: { t: '- **SNAPSHOT**: praca w toku, zespół chce ją wypróbować.\n- **Wydanie**: sprawdzone, ktoś będzie na nim polegał.\n- Z biblioteki korzysta tylko jeden projekt: może wystarczy moduł zamiast publikowania.\n\nNumer wydania też coś mówi. W `1.4.2` ostatnia liczba rośnie po poprawce, środkowa po nowej funkcji, a pierwsza, gdy użytkownik musi zmienić swój kod.' },
    15: { t: '- `install` jest dla ciebie, `deploy` dla innych.\n- SNAPSHOT może się zmieniać, wydanie nigdy.\n- Hasła trzymaj poza projektem, a `id` w obu plikach takie samo.\n- Błąd naprawiaj nowym numerem, a przed wydaniem wypróbuj bibliotekę w osobnym projekcie.' },
  },
  o: {
    1: { D: 'install wysyła tylko pom.xml' },
    3: { B: 'Wersję z kompletem źródeł', D: 'Kopię zapasową wydania' },
    6: { C: 'Dograć poprawkę jako osobny plik 1.0-fix' },
    7: { D: 'W pliku README prywatnego repozytorium' },
    9: { D: 'Serwer przyjmuje tylko wersje SNAPSHOT' },
    16: { D: 'Nie, bo sha1 obejmuje tylko pom.xml' },
    18: { A: 'Podpisać wydania drugi raz tym samym kluczem' },
    19: { D: 'Zgody właściciela repozytorium Git' },
    20: { D: 'Tak, ale tylko wersje bez pobrań' },
    21: { A: 'Że projekt jest w publicznym repozytorium', C: 'Że masz klucz GPG tej firmy', D: 'Że nikt nie używa takiej nazwy pakietu' },
    22: { B: 'Zrobić to samo, ale na starszym Mavenie', C: 'Zmienić w poradniku tylko adres na https' },
    25: { D: 'Repozytorium udostępnia pliki po dobie' },
    32: { B: 'Przy każdej nowej funkcji', D: 'Gdy zmienia się wersja Javy na CI' },
    40: { D: 'Podpis nie będzie pasował' },
    42: { C: 'Podpisywać na laptopie i wgrywać na CI' },
    43: { D: 'Nie, trzeba usunąć całe repozytorium' },
    44: { A: 'Hasła administratora Nexusa', B: 'Konta wspólnego dla zespołu' },
    45: { C: 'Hasło jest zaszyfrowane przez serwer' },
    48: { D: 'Nie, wystarczy mvn install u ciebie' },
    49: { D: 'Osobne repozytorium Git na bibliotekę' },
    54: { A: 'Wydanie, którego wysyłka się nie udała' },
    56: { D: 'Nic, liczy się tylko licencja projektu' },
    58: { C: 'Dać Logbackowi zakres system' },
    61: { D: 'Sprawdzić, czy testy nadal przechodzą' },
    63: { D: 'Wymaga go Maven Central' },
    64: { B: 'Tak, Maven sam wybierze inny serwer' },
    65: { A: 'Central nie przyjmuje dużych firm', D: 'Sprawdza, czy biblioteka się kompiluje' },
    68: { D: 'Usunąć JAR i wysłać same podpisy' },
    70: { A: 'Mają inny system operacyjny' },
    71: { B: 'Uruchomić jeszcze raz jej testy', C: 'Zmienić numer na 99 i wydać' },
    73: { C: 'Trzeba ją dodać ręcznie w portalu' },
    74: { C: 'Podpis dla każdej zależności' },
    79: { C: 'Umówić się na różne godziny', D: 'Dopisywać swoje imię do numeru' },
    84: { B: 'Zmienić SNAPSHOT-y na wydania', D: 'Wyczyścić ~/.m2 na komputerach' },
    88: { D: 'Klucz publiczny wygasł' },
    89: { D: 'SNAPSHOT nie trafia do repozytorium' },
    90: { A: 'Każdy wydaje ze swojego laptopa', C: 'Raz na rok, wszystkie zmiany naraz' },
    91: { C: 'Czekamy na zgłoszenia od użytkowników', D: 'Usuwamy wszystkie wydania' },
    92: { A: 'Czy wersja ma końcówkę SNAPSHOT', B: 'Czy testy działają równolegle', D: 'Czy settings.xml ma dobry adres' },
    94: { C: 'Maven weźmie hasło z ~/.netrc' },
    98: { C: 'Wysłanie z laptopa i testy zaraz po nim' },
    100: { D: 'Publikować warto dopiero w dużej firmie' },
  },
  w: {
    1: 'install kończy się w katalogu ~/.m2 na twoim komputerze, więc inni nic nie dostaną. Nazwa myli: deploy nie wdraża programu, tylko publikuje plik. Testy działają w obu przypadkach, bo faza test jest wcześniej.',
    2: 'repositories mówi, skąd pobierać, a distributionManagement, dokąd wysyłać. To dwie różne sekcje, choć adres bywa podobny. Firmy często pobierają z jednego zbiorczego adresu, a wysyłają na dwa inne.',
    3: 'Dziś i jutro pod tym samym numerem może być inny kod. Słowo „snapshot” znaczy tu migawkę z trwającej pracy. Dlatego nie używaj jej na produkcji: program zmieniłby się bez żadnego commita.',
    4: 'Maven patrzy tylko na końcówkę numeru, a nie na kolejność wpisów. Gdy snapshotRepository brakuje, użyje repository. Serwer z samymi wydaniami taki plik zwykle odrzuci.',
    5: 'Blokuje to repozytorium, a nie Maven, który spokojnie wyśle plik drugi raz. W zwykłym katalogu na dysku zostałby nadpisany. Blokada chroni tych, którzy już pobrali 1.0. Wydaj 1.0.1.',
    6: 'Wiele osób ma już 1.0 w ~/.m2 i Maven nie pobierze jej drugi raz. Podmiana albo usunięcie i ponowna wysyłka dałyby dwa różne programy o jednym numerze. Nowy numer każdy zauważy i świadomie wybierze.',
    7: 'pom.xml jest w Git, a do tego trafia razem z biblioteką do repozytorium. Hasło zobaczyłby każdy, kto ją pobierze. Adres z hasłem bywa też wypisywany w logach. settings.xml leży poza projektem.',
    8: 'Maven szuka danych logowania po id, a nie po adresie. Gdy się różnią, wysyła żądanie bez hasła i nie ostrzega, więc podejrzewasz złe hasło. Poprawny settings.xml leży w ~/.m2, a inny podasz przez -s.',
    9: '401 oznacza „nie wiem, kim jesteś”, a 403 „wiem, ale nie wolno”. Zmiana hasła nic tu nie da. Poproś o uprawnienie do tego repozytorium. Gdyby serwera nie było, dostałbyś błąd połączenia, bez kodu.',
    10: 'Maven zbudował projekt, ale nie wie, dokąd go wysłać. Błąd przychodzi dopiero na końcu, po testach. Na próbę wystarczy -DaltDeploymentRepository, a na stałe wpisz sekcję w pom.xml rodzica.',
    11: 'To dobry sposób na próbę generalną. Zobaczysz dokładnie te pliki, które trafiłyby na serwer: JAR, pom.xml i sumy. Przed podwójnym dwukropkiem stoi id, a po nim adres. pom.xml zostaje bez zmian.',
    12: 'Programista może wejść do metody i zobaczyć oryginalny kod z komentarzami, a nie wynik dekompilacji. Do kompilacji ani działania ten plik nie jest potrzebny. Maven pobiera go tylko wtedy, gdy ktoś poprosi, np. IDE.',
    13: 'To dokumentacja klas i metod, które widzą użytkownicy. Powstaje z komentarzy zaczynających się od /**. Kod źródłowy jest w osobnym pliku sources, a listę zmian trzeba pisać samemu, np. w CHANGELOG.',
    14: 'Zwykle ktoś zmienił nazwę parametru, a opis został. Kod kompiluje się bez problemu, bo dla kompilatora to tylko komentarz. Błąd pomaga utrzymać dokumentację w zgodzie z kodem, więc popraw opis, zamiast wyłączać kontrolę.',
    15: 'Podpis zrobi tylko posiadacz klucza prywatnego. Po zmianie choćby jednego bajtu przestaje pasować. Treści nie ukrywa: JAR nadal każdy otworzy. Podpis mówi „to wydał właściciel klucza”, a nie „ten kod jest bezpieczny”.',
    16: 'Suma wykrywa uszkodzenie przy pobieraniu. Kto podmieni JAR, policzy też nową sumę, bo nie potrzebuje do tego żadnego sekretu. Podpisu nie podrobi, bo nie ma klucza prywatnego. Sumy dostaje każdy plik, nie tylko pom.',
    17: 'Publiczny służy do sprawdzania podpisu, więc im więcej osób go ma, tym lepiej. Prywatny służy do podpisywania i nigdy nie opuszcza twojego komputera lub sejfu CI. Kto go zdobędzie, podpisze cokolwiek jako ty.',
    18: 'Unieważnienie mówi wszystkim, by nie ufali nowym podpisom tym kluczem. Certyfikat powstaje razem z kluczem, więc przechowaj go bezpiecznie. Potem utwórz nowy klucz i powiadom użytkowników. Nowe hasło nie pomoże na skopiowany klucz.',
    19: 'Opis to m.in. licencja, autorzy i adres kodu. Jeśli czegoś brakuje, portal odrzuci całą paczkę. Jakości kodu i testów nikt tam nie ocenia, więc obecność w Central nie jest znakiem jakości.',
    20: 'Inne projekty zależą od tego pliku i bez niego przestałyby się budować. Dlatego sprawdź wszystko przed publikacją, a błąd napraw nowym numerem. Uważaj zwłaszcza na hasła w środku: ich też nie cofniesz.',
    21: 'Zwykle dodajesz podany wpis TXT w domenie, bo może to zrobić tylko jej właściciel. Dzięki temu nikt nie wyda biblioteki pod cudzą nazwą. Bez domeny możesz użyć nazwy io.github.twojlogin.',
    22: 'Od połowy 2025 roku używa się portalu central.sonatype.com i wtyczki central-publishing-maven-plugin. Sama zmiana adresu nie wystarczy, bo wysyłanie działa inaczej. Przy poradnikach o publikowaniu zawsze sprawdź datę.',
    23: 'Moduł nadal się buduje i testuje, tylko nie jest wysyłany. skipTests pominęłoby testy, a plik i tak by poszedł. provided dotyczy zależności, a nie samego modułu. Ustawienie wpisz w properties tego modułu.',
    24: 'Wysyłka czeka na koniec budowania, a ono się nie udało. Bez tego ustawienia każdy moduł idzie na serwer zaraz po zbudowaniu i zostaje pół wydania, którego numeru nie da się użyć drugi raz.',
    25: 'Użyj mvn -U, a Maven sprawdzi teraz. Rzadkie sprawdzanie oszczędza czas, bo inaczej pytałby serwer przy każdym budowaniu. Przy wydaniach ta opcja zwykle jest zbędna, bo one się nie zmieniają.',
    26: 'SNAPSHOT się zmieni albo zniknie, a wtedy ten sam kod 2.0 da inny program. Teraz wszystko działa, dlatego łatwo to przeoczyć. Najpierw wydaj price 1.1. Pilnuje tego reguła requireReleaseDeps we wtyczce enforcer.',
    27: 'W firmach wszystkie pobrania idą zwykle przez Nexusa. Jest szybciej, działa bez Central i można coś zablokować. Mirror dotyczy tylko pobierania: publikowanie nadal ustala distributionManagement.',
    28: 'Każde pobranie pójdzie na jeden adres. Jeśli firmowy serwer nie zna jakiegoś repozytorium z pom.xml, pobieranie padnie. Wyjątek zapiszesz jako *,!nazwa. Samo Maven Central to wartość central.',
    29: 'Zespół dodaje potem zwykłą zależność, także na CI. Zakres system wymaga ścieżki do pliku i psuje pakowanie, a z target plik zniknie po clean. Sprawdź najpierw, czy licencja na to pozwala.',
    30: 'Dzięki niej narzędzia wiedzą, jakie wersje istnieją, bez przeglądania katalogów. Przy SNAPSHOT jest tam też numer ostatniego wysłanego pliku. Tworzy go Maven, nie zmieniaj go ręcznie.',
    31: 'Maven zamienia SNAPSHOT na datę i numer, a pobiera ostatni. W twoim projekcie wygląda to jak jeden plik, stąd pomyłka. Stare pliki repozytorium usuwa według własnych ustawień, a bez nich zajmują coraz więcej miejsca.',
    32: 'To wersjonowanie semantyczne: pierwsza liczba to zmiany niezgodne, druga nowe funkcje, trzecia poprawki. Dzięki temu użytkownik po samym numerze wie, czy aktualizacja będzie wymagała pracy. Wielkość zmiany się nie liczy.',
    33: 'Nowa funkcja zwiększa środkową liczbę i zeruje ostatnią. Sama poprawka błędu dałaby 1.4.3. Pierwszej liczby nie ruszasz, bo stary kod użytkownika działa bez zmian.',
    34: 'Nie wiesz, kto jej używa. Ostrzeżenie daje czas na zmianę, a duży numer mówi, że coś zniknęło. Metoda zwracająca null jest gorsza od usuniętej: kod się skompiluje, a błąd wyjdzie dopiero podczas pracy.',
    35: 'Na laptopie mogą być niezapisane zmiany albo inna wersja Javy. CI buduje dokładnie to, co jest w Git, i zostawia log. Technicznie deploy z laptopa zadziała, i właśnie dlatego trzeba się umówić, że tego nie robimy.',
    36: 'Gdy klient zgłosi błąd w 1.1, wracasz dokładnie do tego kodu. Sam tag niczego nie wysyła i nie blokuje, to tylko nazwa commita. Często jednak CI jest ustawione tak, by po nowym tagu uruchomić publikację.',
    37: 'Numer musi być w kodzie, zanim powstanie tag, inaczej tag v1.1 wskaże kod z napisem SNAPSHOT. mvn deploy sam uruchamia testy przed wysłaniem. Na końcu ustaw następny SNAPSHOT, by nikt nie pracował pod wydanym numerem.',
    38: 'release:prepare zmienia numery i tworzy tag, a release:perform publikuje kod z tagu. Robi więc sam to, co w ręcznym wydaniu łatwo pominąć. Wiele zespołów woli dziś prosty plik CI, bo lepiej widać w nim kolejne kroki.',
    39: 'Kod jest ten sam, ale daty w środku inne, więc suma pliku też. Ustaw project.build.outputTimestamp, a wynik będzie identyczny, o ile użyjesz tej samej Javy i wtyczek. Każdy może wtedy sprawdzić, czy JAR powstał z tego kodu.',
    40: 'Zmienna jest znana tylko w twoim budowaniu, więc u ciebie wszystko działa. Wtyczka flatten wpisuje prawdziwy numer przed wysłaniem. Sprawdź pom.xml w repozytorium próbnym, zanim wydasz naprawdę.',
    41: 'Zwykłe mvn verify działa wtedy bez klucza, więc nowa osoba zbuduje projekt od razu. Przy wydaniu dodajesz -Prelease. Usuwanie wtyczki z pom.xml prędzej czy później trafi przypadkiem do Git.',
    42: 'Wtyczka gpg czyta m.in. zmienną MAVEN_GPG_PASSPHRASE. Sekrety CI są ukrywane w logu i nie ma ich w kodzie. Klucz w Git byłby dostępny dla każdego, kto ma repozytorium, także ze starych kopii.',
    43: 'Stary commit nadal je zawiera, a kopie mają inni. Najpierw zmień hasło, potem ewentualnie czyść historię. Kolejność jest ważna: czyszczenie trwa, a stare hasło cały czas działa. Prywatne repozytorium też ma wielu czytelników.',
    44: 'Token można odebrać bez zmiany twojego hasła, a po wycieku szkody są mniejsze: ktoś coś opublikuje, ale nie zaloguje się na twoje konto. Przy wspólnym koncie nie wiadomo, kto co zrobił.',
    45: 'Dzięki temu możesz wkleić wynik do zgłoszenia. Trzy gwiazdki nie mówią nic o długości ani poprawności hasła. Zawsze jednak przejrzyj tekst przed wysłaniem, bo adresy i nazwy użytkowników zostają widoczne.',
    46: 'Fazy idą po kolei: test, package, verify, install, deploy. Uruchamiasz ostatnią, a Maven robi resztę. Osobne install przed deploy tylko dwa razy zbuduje to samo i dwa razy uruchomi testy.',
    47: 'Faza test jest dużo wcześniej niż deploy, a błąd zatrzymuje Mavena. To dobra ochrona, więc nie wydawaj z -DskipTests: wtedy zepsuta biblioteka pójdzie do wszystkich pod numerem, którego nie zmienisz.',
    48: 'Wydanie zostaje na zawsze, a tu chodzi o jedną próbę. Do prób służą wersje robocze. mvn install u ciebie nie pomoże koledze, bo plik trafi tylko do twojego ~/.m2, ale sam może zbudować twoją gałąź.',
    49: 'Zmiana w obu częściach to wtedy jeden commit, bez wydawania biblioteki. Osobne repozytorium wymagałoby wydania po każdej poprawce. Publikuj dopiero wtedy, gdy pojawi się drugi projekt, który potrzebuje tego kodu.',
    50: 'Do pobierania też trzeba się zalogować. id repozytorium i serwera musi być takie samo, tak jak przy publikowaniu. Klucz GPG służy tylko do podpisów, a sama nazwa biblioteki nie mówi, gdzie jej szukać.',
    51: 'Komunikat mówi, gdzie Maven szukał: tylko w central. Dodaj repositories w pom.xml albo mirror w settings.xml. Uwaga: distributionManagement tu nie pomoże, bo dotyczy wysyłania, a nie pobierania.',
    52: 'Maven zapamiętał, że wcześniej jej nie było, i nie pyta drugi raz od razu. Opcja -U każe sprawdzić jeszcze raz. Samo ponowne package da ten sam błąd. Słowo „cached” w komunikacie jest tu główną wskazówką.',
    53: 'Ktoś w sieci mógłby podmienić bibliotekę, a jej kod uruchomisz u siebie. Od Mavena 3.8.1 trzeba używać https. Obejście blokady przywraca to ryzyko, więc poproś administratora o https na serwerze.',
    54: 'Maven dopisuje datę, godzinę i numer. W pom.xml nadal wpisujesz 1.1-SNAPSHOT, a Maven sam wybierze najnowszy plik. Pełną nazwę też można podać: wtedy zawsze dostaniesz tę jedną, konkretną wysyłkę.',
    55: 'Kod bez licencji jest formalnie zastrzeżony, więc firmy go nie użyją, nawet gdy jest publiczny. Popularne to MIT i Apache-2.0. Technicznie JAR działa bez tego wpisu, ale Maven Central go wymaga.',
    56: 'GPL stawia warunki także programom, które używają takiego kodu, więc wybór licencji nie zależy tylko od ciebie. Dotyczy to też zależności przechodnich. W razie wątpliwości zapytaj prawnika.',
    57: 'Oba pliki mają tę samą nazwę na classpath, a Java weźmie pierwszy, który znajdzie. Program może więc połączyć się z cudzą bazą testową. Biblioteka powinna dostawać ustawienia z zewnątrz, np. przez konstruktor.',
    58: 'Wybór loggera należy do programu. Biblioteka narzucająca swój powoduje ostrzeżenia i konflikty, gdy program ma inny. slf4j-api to same interfejsy, więc pasuje do każdego. System.out nie da się wyłączyć ani skierować do pliku.',
    59: 'Maven nie widzi, co jest w środku, więc nie ujednolici wersji. Program dostanie np. dwie kopie Gson i użyje przypadkowej. Biblioteki publikuj jako zwykły JAR z zależnościami w pom.xml, a fat JAR zostaw programom.',
    60: 'Nowsza Java czyta starsze klasy, ale nie odwrotnie. Biblioteki kompiluj dla najstarszej wspieranej wersji przez maven.compiler.release. Swój program możesz budować na nowszej, bo sam wybierasz, gdzie działa.',
    61: 'Narzędzie wypisze usunięte i zmienione metody. Jeśli jakieś są, potrzebny jest nowy pierwszy numer. Własne testy tego nie pokażą: zmieniono je razem z kodem, więc przechodzą, a kod użytkownika nie.',
    62: 'Kod użytkownika może się nawet skompilować, bo Java sama zamieni int na long. Stary, już skompilowany JAR zgłosi jednak NoSuchMethodError, bo szuka metody z int. Nowa klasa nikomu nie przeszkadza.',
    63: 'Pisz dla użytkownika: co nowego, co naprawiono, co trzeba zmienić. Lista commitów rzadko to wyjaśnia, bo powstaje dla autorów. Maven tego pliku nie czyta i nikt go nie wymaga, robisz go dla ludzi.',
    64: 'Pobrane wydania Maven bierze z dysku. Dodaj -o, żeby nie czekał na serwer. Na świeżym komputerze i na czystym CI budowanie się nie uda, bo tam niczego jeszcze nie ma. Tak samo będzie z nową zależnością.',
    65: 'Jest szybciej, a budowanie działa nawet bez Central. Można też zablokować wersje z dziurami, bo wszystko przechodzi przez jedno miejsce. Samych bibliotek Nexus nie zmienia ani nie poprawia.',
    66: 'To dependency confusion: narzędzie widzi dwa źródła i wybiera wyższy numer. Obcy kod uruchomi się u ciebie i na CI. Zarezerwuj swój groupId w Central i ustal w Nexusie, skąd biorą się firmowe nazwy.',
    67: 'settings.xml odczyta je przez ${env.NAZWA}. Sam plik może być w Git, bo hasła w nim nie ma. Workflow też leży w Git, więc hasło wpisane tam jawnie jest widoczne dla każdego, kto czyta kod.',
    68: 'Dosyłanie plików do istniejącego wydania zwykle jest zablokowane, a podpis z innego pliku nie będzie pasował. Nowy numer jest prosty i pewny. Połowę wydania oznacz jako złą, żeby nikt jej nie użył.',
    69: 'Ważne, by numer rósł i nigdy nie oznaczał dwóch różnych plików. Maven nie sprawdza, czy numery są kolejne. Luka jest dużo lepsza niż ponowne użycie numeru, który ktoś mógł już pobrać.',
    70: 'Takie zależności nie przechodzą dalej, a u ciebie są na classpath podczas testów. Zmień zakres na compile. Sprawdź bibliotekę w małym, osobnym projekcie przed wydaniem, bo jej własne testy tego nie wykryją.',
    71: 'Zobaczysz to samo, co użytkownik: brakujące zależności, zły pom.xml albo stare klasy. Testy biblioteki działają w jej własnym projekcie, gdzie wszystko jest pod ręką. Wydanie próbne z numerem 99 zostałoby na zawsze.',
    72: 'Możesz obejrzeć paczkę i ją odrzucić. Pliki już są w portalu i przeszły kontrolę, ale nikt poza tobą ich nie widzi. Przy pierwszym wydaniu to najbezpieczniejsze ustawienie, bo z Central niczego nie cofniesz.',
    73: 'Pliki i wyszukiwarka to dwa osobne systemy. Samą bibliotekę można zwykle pobrać wcześniej. Sprawdź adres na repo1.maven.org. Nie wydawaj drugi raz tylko dlatego, że jej nie widać.',
    74: 'Gdy ogłoszą dziurę w bibliotece, od razu wiadomo, które wydania ją zawierają. Lista obejmuje też zależności przechodnie, których nie ma w pom.xml. W Mavenie zrobi go cyclonedx-maven-plugin.',
    75: 'Użytkownik widzi jeden numer i wie, że części pasują do siebie. Kosztem są wydania modułów bez zmian, ale to nikomu nie szkodzi. Osobne numery warto mieć, gdy moduły naprawdę żyją oddzielnie.',
    76: 'pom.xml jest konieczny, bo z niego Maven innego projektu pozna zależności, a sumy pozwalają wykryć uszkodzone pobranie. Źródła i dokumentację trzeba dodać osobnymi wtyczkami, same się nie pojawią.',
    77: 'Bez niego użytkownik musiałby ręcznie szukać każdej brakującej klasy. JAR sam się otworzy i nawet skompiluje, ale podczas pracy zabraknie np. Gson. Dlatego deploy zawsze wysyła oba pliki.',
    78: 'install:install-file działa tylko na jednym komputerze. Projekt u innych i na CI się nie zbuduje, choć u ciebie wszystko będzie zielone. deploy:deploy-file wysyła plik raz, a potem każdy pobiera go jak zwykłą bibliotekę.',
    79: 'Tag v1.4 w Git może powstać tylko raz. To prosta blokada, gdy wydanie uruchamia się od tagu. Umawianie się na godziny działa do pierwszej pilnej poprawki, a CI pilnuje kolejki samo.',
    80: 'Uruchom je w katalogu głównym, wtedy poprawi rodzica i odwołania do niego w modułach. Samo -Dversion nie zmieni wpisu w pom.xml, tylko ustawi właściwość, której Maven do numeru projektu nie użyje.',
    81: 'Pozwalają cofnąć zmianę przez versions:revert. Gdy numer jest dobry, versions:commit je usunie. Nazwa myli: to polecenie nie robi commita w Git. Możesz ich nie tworzyć: -DgenerateBackupPoms=false.',
    82: 'Później nikt nie odtworzy tego kodu, bo istniał tylko na twoim dysku. Maven o Git nic nie wie, więc sam nie ostrzeże. Sprawdź git status albo wydawaj z CI, które zawsze pobiera czysty kod.',
    83: 'Reguła requireReleaseDeps zatrzyma budowanie, zanim cokolwiek trafi do repozytorium. enforcer tylko sprawdza warunki i niczego nie tworzy. Podpisem zajmuje się wtyczka gpg, a wysłaniem deploy.',
    84: 'Wydań nie usuwaj, bo stare programy ich potrzebują. Z roboczych wystarczy kilka ostatnich: każda wysyłka dodaje nowy plik z datą, a prawie nikt nie wraca do starych. Nexus i Artifactory mają do tego gotowe reguły.',
    85: 'Moduły je dziedziczą, więc adres jest w jednym miejscu. Wpis w jednym zwykłym module nie działa dla pozostałych. settings.xml trzyma hasła, a nie adres publikacji: ten powinien być taki sam u każdego.',
    86: 'Repozytorium bibliotek jest dla kodu używanego przez inny kod. Program możesz tam trzymać, ale serwer zwykle potrzebuje obrazu lub paczki. Nazwa deploy kusi, by nią wdrażać, a ona tylko kopiuje plik.',
    87: 'Podpis nie pasuje do zmienionego pliku, a nowego nikt bez twojego klucza nie zrobi. Klucz publiczny klient powinien poznać z innego źródła niż sam plik. Inaczej włamywacz podmieni oba. To, że program działa, niczego nie dowodzi.',
    88: 'Każdy może utworzyć klucz z dowolnym nazwiskiem, więc poprawny podpis nie mówi jeszcze, czyj on jest. Porównaj odcisk klucza z podanym na stronie projektu. Zmieniony plik dałby napis „BAD signature”.',
    89: 'Dodaj skutek: Maven co jakiś czas sprawdza nowy SNAPSHOT, a wydanie pobiera raz. Oba trafiają do repozytorium, zwykle do dwóch osobnych. Dlatego produkcja powinna używać tylko wydań.',
    90: 'Widać, co wydano, kiedy i z jakiego kodu. Nikt nie potrzebuje hasła na laptopie. Rzadkie, wielkie wydania są trudniejsze: po awarii nie wiadomo, która z setek zmian zawiniła.',
    91: 'Podaj, których wersji dotyczy problem i na którą przejść. W firmie zablokuj starą w Nexusie. Cicha podmiana zostawi dziurę u tych, którzy już pobrali plik, a w Maven Central w ogóle się nie uda.',
    92: 'Pomiń moduły testowe przez maven.deploy.skip, a duże paczki publikuj inną drogą. Zmierz też, ile trwa samo wysyłanie, a ile testy: log pokazuje czas każdego modułu. Zły adres dałby błąd, a nie powolną pracę.',
    93: 'Działa jak prawdziwe repozytorium, ale bez logowania i bez ochrony przed nadpisaniem. Możesz obejrzeć pliki w zwykłym katalogu. Koledzy go nie zobaczą, bo ścieżka wskazuje na twój dysk.',
    94: 'Maven wyśle dosłowny tekst zamiast hasła i nie ostrzeże o pustej zmiennej. Sprawdź jej nazwę i to, czy CI przekazuje ją do tego kroku. O hasło nigdy nie zapyta, bo ma działać także bez człowieka.',
    95: 'Każdy plik wydania dostaje własny podpis, np. price-1.0.jar.asc i price-1.0.pom.asc. Sumy .sha1 dodaje Maven przy wysyłaniu. Samego JAR podpisywanie nie zmienia, bo podpis leży obok.',
    96: 'Pliki JAR powstają w package, więc wcześniej nie ma czego podpisać. verify jest tuż przed install i deploy, dlatego podpisy zdążą trafić do obu miejsc. Podpis zrobiony później nie zostałby wysłany.',
    97: 'Stały numer oznacza stały kod, więc jutro program zbuduje się tak samo. LATEST i SNAPSHOT mogą go zmienić bez żadnego commita. Bez numeru Maven zgłosi błąd, chyba że wersję ustala rodzic.',
    98: 'Najpierw pewność, że kod działa i nie zależy od wersji roboczych, potem numer i tag. Resztę, czyli podpis i wysłanie, zrobi CI. Testy uruchomione po wysłaniu niczego już nie zatrzymają.',
    99: 'Podpis nie ukrywa treści, a jedynie potwierdza autora. install zostaje na twoim komputerze. SNAPSHOT na produkcji oznacza, że po ponownym budowaniu program może działać inaczej, choć kodu nikt nie ruszał.',
    100: 'Na tej zasadzie działa zaufanie do bibliotek: 1.0 znaczy to samo u każdego i zawsze. Publikowanie przydaje się już przy dwóch projektach ze wspólnym kodem, a pośpiech tylko zwiększa liczbę złych numerów.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: od biblioteki do cudzego projektu', t: 'Serwer nie jest potrzebny. Repozytorium może być zwykłym katalogiem, a zasady są te same.\n\n1. **`mvn deploy`.** W katalogu `repo/releases` pojawia się JAR, `pom` i sumy kontrolne. Obok leży `maven-metadata.xml` z listą wersji.\n2. **Wersja SNAPSHOT** trafia do osobnego katalogu. W nazwie pliku zamiast słowa SNAPSHOT jest data. Każde wysłanie dokłada nowy plik, a nazwy są różne.\n3. **Drugi projekt** wpisuje adres repozytorium i bibliotekę. Maven ją pobiera.\n4. **Poprawka pod starym numerem.** Publikujemy znów 1.0. Katalog na to pozwala, a prawdziwy serwer zwykle odmówi. Drugi projekt nadal widzi **starą** wersję, bo ma ją w `~/.m2` i nie pyta drugi raz.\n5. **Nowy numer.** 1.0.1 dociera od razu.\n\nW punkcie 4 dwie osoby mają „tę samą” wersję 1.0 i inne wyniki. Dlatego wydania się nie zmienia.', k: String.raw`=== lib/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>demo.price</groupId><artifactId>price</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <distributionManagement>
        <repository><id>firma</id><url>${D}{project.baseUri}../repo/releases</url></repository>
        <snapshotRepository><id>firma</id><url>${D}{project.baseUri}../repo/snapshots</url></snapshotRepository>
    </distributionManagement>
</project>
=== lib/src/main/java/price/Price.java ===
package price;
public class Price { public static int cup() { return 20; } }
=== app/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>demo.app</groupId><artifactId>app</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release></properties>
    <repositories>
        <repository><id>firma</id><url>${D}{project.baseUri}../repo/releases</url></repository>
    </repositories>
    <dependencies>
        <dependency><groupId>demo.price</groupId><artifactId>price</artifactId><version>1.0</version></dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin><groupId>org.codehaus.mojo</groupId><artifactId>exec-maven-plugin</artifactId><version>3.5.0</version></plugin>
        </plugins>
    </build>
</project>
=== app/src/main/java/App.java ===
public class App { public static void main(String[] args) { System.out.println("kubek: " + price.Price.cup()); } }
=== polecenia ===
(cd lib && mvn -q deploy)
ls repo/releases/demo/price/price/1.0 | grep -v -E 'md5|sha1'
# price-1.0.jar
# price-1.0.pom
sed -i 's|<version>1.0</version>|<version>1.1-SNAPSHOT</version>|' lib/pom.xml
(cd lib && mvn -q deploy && mvn -q deploy)
ls repo/snapshots/demo/price/price/1.1-SNAPSHOT | grep -c 'jar$'
# 2
rm -r ~/.m2/repository/demo/price
cd app
mvn -q compile exec:java -Dexec.mainClass=App
# kubek: 20
cp -r ~/.m2/repository/demo/price ../kopia-aplikacji
sed -i 's|1.1-SNAPSHOT|1.0|' ../lib/pom.xml && sed -i 's/return 20/return 30/' ../lib/src/main/java/price/Price.java
(cd ../lib && mvn -q deploy)
rm -r ~/.m2/repository/demo/price && cp -r ../kopia-aplikacji ~/.m2/repository/demo/price
mvn -q compile exec:java -Dexec.mainClass=App
# kubek: 20
sed -i 's|<version>1.0</version>|<version>1.0.1</version>|' ../lib/pom.xml
(cd ../lib && mvn -q deploy)
sed -i 's|<artifactId>price</artifactId><version>1.0<|<artifactId>price</artifactId><version>1.0.1<|' pom.xml
mvn -q compile exec:java -Dexec.mainClass=App
# kubek: 30`,
    grafika: { plik: 'snapshot-wydanie', svg: ['tabele', { title: 'SNAPSHOT i wydanie', alt: 'Porównanie wersji roboczej i wydania w pięciu punktach. SNAPSHOT można wysłać wiele razy, Maven sprawdza go raz dziennie, można go usunąć i nie nadaje się na produkcję. Wydanie wysyła się raz, Maven pobiera je raz, zostaje na zawsze i nadaje się na produkcję.', note: 'Numer wydania ma znaczyć zawsze dokładnie ten sam plik.', tables: [{ name: 'Porównanie', cols: ['pytanie', '1.1-SNAPSHOT', '1.0'], rows: [['ile razy wysłać', 'ile chcesz', 'raz'], ['gdy jest nowszy plik', 'sprawdza raz dziennie', 'nie sprawdza'], ['nazwa pliku', 'z datą i numerem', 'zawsze ta sama'], ['po roku', 'może już nie być', 'jest'], ['na produkcję', 'nie', 'tak']], cell: { '0,1': 'host', '0,2': 'ok', '4,1': 'no', '4,2': 'ok', '3,1': 'no', '3,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wydanie, które sprawdza klient', t: 'Skrypt `wydaj.sh` robi wydanie od zmiany numeru do próby w osobnym projekcie. Takie same kroki wykonuje serwer CI.\n\n1. **Dwie kontrole na początku.** Numer jest wymagany, a tag o tej nazwie nie może istnieć. Drugi raz tego samego numeru nie wydasz.\n2. **`versions:set`** zmienia numer w `pom.xml`. `generateBackupPoms=false` nie zostawia kopii pliku.\n3. **`mvn clean deploy`.** Testy, JAR, źródła i dopiero potem wysłanie. Gdy test nie przejdzie, nic nie zostanie opublikowane.\n4. **Commit i tag po udanym wysłaniu.** Tag `v1.1.0` wskazuje kod, z którego powstał plik.\n5. **Próba klienta.** Osobny projekt z pustą pamięcią podręczną pobiera bibliotekę z repozytorium. Tu wychodzą zapomniane zależności i zły zakres.\n6. **Nieudane wydanie 1.2.0.** Test nie przeszedł, więc w repozytorium nadal jest tylko 1.1.0. Numer w `pom.xml` już się zmienił. Przed kolejną próbą cofnij go przez `git checkout pom.xml`.\n\nW prawdziwym projekcie hasło podaje CI przez zmienną, a `settings.xml` zawiera tylko jej nazwę.', k: String.raw`=== lib/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>demo.money</groupId><artifactId>money</artifactId><version>1.0.0</version>
    <name>Money</name>
    <description>Kwoty w groszach</description>
    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>
    <distributionManagement>
        <repository><id>firma</id><url>${D}{project.baseUri}../repo</url></repository>
    </distributionManagement>
    <dependencies>
        <dependency>
            <groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>5.12.2</version><scope>test</scope>
        </dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId><artifactId>maven-source-plugin</artifactId><version>3.3.1</version>
                <executions><execution><goals><goal>jar-no-fork</goal></goals></execution></executions>
            </plugin>
        </plugins>
    </build>
</project>
=== lib/src/main/java/money/Money.java ===
package money;
public class Money { public static String show(int grosze) { return grosze / 100 + "," + "%02d".formatted(grosze % 100) + " zl"; } }
=== lib/src/test/java/money/MoneyTest.java ===
package money;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
class MoneyTest { @Test void keepsZero() { assertEquals("19,05 zl", Money.show(1905)); } }
=== lib/.gitignore ===
target/
=== klient/pom.xml ===
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <groupId>demo.client</groupId><artifactId>client</artifactId><version>1.0</version>
    <properties><maven.compiler.release>21</maven.compiler.release><money>1.0.0</money></properties>
    <repositories><repository><id>firma</id><url>${D}{project.baseUri}../repo</url></repository></repositories>
    <dependencies>
        <dependency><groupId>demo.money</groupId><artifactId>money</artifactId><version>${D}{money}</version></dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin><groupId>org.codehaus.mojo</groupId><artifactId>exec-maven-plugin</artifactId><version>3.5.0</version></plugin>
        </plugins>
    </build>
</project>
=== klient/src/main/java/Client.java ===
public class Client { public static void main(String[] args) { System.out.println("klient widzi " + money.Money.show(1905)); } }
=== wydaj.sh ===
set -e                                     # pierwszy blad konczy skrypt
version=${D}{1:?podaj numer, np. 1.1.0}
cd lib
if git rev-parse -q --verify "refs/tags/v$version" > /dev/null; then echo "v$version juz wydano"; exit 1; fi
mvn -q versions:set -DnewVersion=$version -DgenerateBackupPoms=false
mvn -q clean deploy
git commit -qam "Wersja $version"
git tag v$version
cd ../klient
rm -rf ~/.m2/repository/demo/money         # klient nie ma jeszcze biblioteki
mvn -q compile exec:java -Dexec.mainClass=Client -Dmoney=$version
echo "wydano $version"
=== polecenia ===
(cd lib && git init -q && git config user.name Ania && git config user.email ania@example.com && git add . && git commit -qm "Start")
bash wydaj.sh 1.1.0
# klient widzi 19,05 zl
# wydano 1.1.0
ls repo/demo/money/money/1.1.0 | grep 'jar$'
# money-1.1.0-sources.jar
# money-1.1.0.jar
git -C lib tag
# v1.1.0
bash wydaj.sh 1.1.0                                  # błąd
# v1.1.0 juz wydano
sed -i 's/%02d/%d/' lib/src/main/java/money/Money.java
bash wydaj.sh 1.2.0                                  # błąd
# …
ls repo/demo/money/money | grep '^1'
# 1.1.0` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **401 Unauthorized.** Inne `id` w `pom.xml` i w `settings.xml`, pusta zmienna albo nieważny token.\n- **403 Forbidden.** Hasło jest dobre, ale konto nie ma prawa publikować.\n- **400 lub 409 przy wydaniu.** Ten numer już istnieje. Podnieś wersję.\n- **„repository element was not specified in the POM”.** Brakuje `distributionManagement`.\n- **Klient ma 1.0 bez poprawki.** Poprawkę wydano pod starym numerem, a on pobrał plik wcześniej.\n- **Nie widać świeżego SNAPSHOT-a.** Uruchom Mavena z `-U`.\n- **U klienta brakuje klasy z cudzej biblioteki.** Zależność ma u ciebie zakres `provided` albo `test`.\n- **Maven Central odrzuca paczkę.** Brakuje źródeł, dokumentacji, podpisu albo opisu w `pom.xml`.' },
];
