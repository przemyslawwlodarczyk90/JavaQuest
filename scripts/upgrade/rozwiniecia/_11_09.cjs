// 11/09 Apache Ivy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Chcesz jednej biblioteki, a ona potrzebuje pięciu innych. Ręczne pobieranie kończy się zgadywaniem. Apache Ivy to dodatek do Anta, który zrobi to za ciebie. Pojęcia z tej lekcji (wersja, konflikt, konfiguracja) wrócą w Mavenie i Gradle.\n\nPo tej lekcji będziesz umieć:\n\n- opisać biblioteki w `ivy.xml` i pobrać je razem z zależnościami,\n- oddzielić biblioteki programu od testowych,\n- sprawdzić, kto przyniósł daną bibliotekę,\n- rozwiązać konflikt wersji i zbudować to samo za rok.' },
    2: { t: '- **`ivy.xml`**: czego potrzebujesz. Trafia do Git.\n- **`ivysettings.xml`**: skąd to pobrać i gdzie trzymać.\n- **`build.xml`**: kiedy pobrać. Służą do tego zadania `ivy:resolve` i `ivy:retrieve`.\n\nSam Ivy to jeden plik `ivy.jar`, podawany przez `ant -lib ivy.jar`. Ivy nie zastępuje Anta: kompilacja, testy i pakowanie zostają takie jak dotąd. Bez własnego `ivysettings.xml` biblioteki przychodzą z Maven Central.' },
    3: { t: 'Mówisz: „chcę zrobić tort”. Pomocnik sam wie, że potrzebna jest masa, a do masy masło. Dostajesz wszystko, a masło tylko raz, nawet jeśli potrzebują go dwa przepisy.\n\nZakupy trafiają najpierw do wspólnej spiżarni, czyli pamięci podręcznej. Następnym razem pomocnik nie musi iść do sklepu.' },
    4: { t: 'Pobieranie i kopiowanie do projektu to dwa osobne kroki. Pierwszy ustala wersje i zapisuje pliki w `~/.ivy2/cache`. Drugi kopiuje je do `lib` pod nazwami, które wybierzesz:' },
    5: { t: '`org` to autor, `name` to biblioteka, a `rev` to wersja. W Mavenie te same trzy dane nazywają się groupId, artifactId i version. `conf` mówi, do czego biblioteka jest potrzebna: po lewej stronie strzałki jest twoja nazwa, po prawej nazwa z opisu biblioteki:' },
    6: { t: '`sync="true"` usuwa z `lib` stare wersje. Każda konfiguracja dostaje własny katalog, więc JUnit nie pomiesza się z bibliotekami programu. Gdy dwa pliki mają tę samą nazwę, np. zwykły JAR i JAR ze źródłami, dodaj do wzorca `[classifier]`:' },
    7: { t: '`ivy:dependencytree` pokazuje, skąd wzięła się biblioteka. Słowo **evicted** w logu znaczy „ta wersja przegrała z inną”. To informacja, a nie błąd, ale właśnie tu zaczyna się szukanie przyczyny, gdy program nie znajduje metody:' },
    8: { t: '`high` chce `low 1.0`, a `other` chce `low 2.0`. Na classpath zmieści się jedna. Ivy domyślnie bierze **nowszą**. Uwaga: nowsza wersja może nie mieć metody, której używa `high`, i wtedy zobaczysz znany już `NoSuchMethodError`.\n\nCo zrobić? Sprawdź drzewo, wybierz wersję zgodną z obiema stronami, wpisz ją jawnie do `ivy.xml` i uruchom testy. Dopisz komentarz z powodem, bo za rok nikt nie będzie go pamiętał.' },
    9: { t: '- Stare projekty z Antem, które wyrosły z katalogu `lib` w Git.\n- Firmowe repozytoria Nexus i Artifactory: Ivy umie z nich czytać.\n- Dawne projekty Scala: narzędzie sbt długo używało Ivy.\n- Nowe projekty wybierają Maven lub Gradle.' },
    10: { t: '- `rev="1.+"` lub `latest.integration`: ty masz zapamiętaną wersję 1.1, a serwer CI pobierze już 1.2.\n- Bez `sync` w `lib` zostają stare wersje i masz dwie naraz.\n- Bez `conf` z Maven Central przyjdą też źródła, dokumentacja i zbędne dodatki.\n- Serwer CI ma pustą pamięć podręczną: tam wychodzą biblioteki, które „u mnie są”.\n- Pobieranie idzie przez sieć. Bez limitu czasu zawieszone połączenie zatrzyma całe budowanie.\n- Biblioteka o nazwie waszej prywatnej może pojawić się w publicznym repozytorium. Własne `org` przypisz tylko do firmowego źródła.' },
    11: { t: 'Budowanie zależy od dnia, w którym je uruchomisz. Ten sam commit może dać dwa różne programy, a z nazwy pliku w `lib` nie poznasz, który masz:' },
    12: { t: 'Wersja jest wpisana, widoczna w nazwie pliku, a stare pliki znikają. Aktualizacja to teraz zwykła zmiana jednej linii, którą widać w historii i da się cofnąć:' },
    13: { t: '- Działający projekt z Antem i coraz większy bałagan w `lib`: tak.\n- Nowy projekt: wybierz Maven albo Gradle.\n- Plan przejścia na Maven: Ivy to dobry pierwszy krok. `ivy:makepom` utworzy z `ivy.xml` plik `pom.xml`.\n\nPrzechodząc z ręcznego `lib`, najpierw spisz obecne nazwy i wersje i wpisz dokładnie te same. Potem porównaj pliki w gotowej paczce. Aktualizacje zostaw na później, po jednej.' },
    15: { t: '- Opisz biblioteki w `ivy.xml` ze stałymi wersjami i `conf` przy każdym wpisie.\n- Pobierz przez `resolve`, skopiuj przez `retrieve` z `sync`.\n- Gdy coś nie pasuje, zacznij od drzewa zależności i słowa „evicted”.\n- Katalog `lib` nie trafia do Git, bo powstaje z `ivy.xml`.' },
  },
  o: {
    1: { A: 'Została po poprzednim projekcie', C: 'Ivy dodaje ją do każdego projektu', D: 'Low jest częścią samego Ivy' },
    2: { A: 'Wersje bibliotek, ich konfiguracje i wyjątki', B: 'Biblioteki potrzebne do testów', C: 'Cele, które uruchamiają pobieranie' },
    3: { C: 'Sprawdza, czy ivy.xml ma poprawny zapis', D: 'Usuwa z lib stare wersje bibliotek' },
    4: { A: 'Pobiera wszystko od nowa', B: 'Kopiuje biblioteki kilkoma wątkami naraz, więc działa szybciej', D: 'Wysyła zmiany z lib do repozytorium' },
    6: { A: 'Biblioteka ma znaną lukę', B: 'Pobieranie się nie udało', C: 'Wersję wycofano z repozytorium' },
    7: { B: 'Nowsza wersja zawsze wymaga nowszej Javy', C: 'Ivy nie pobierze jej zależności', D: 'Java wczyta najpierw starszą wersję' },
    8: { A: 'Zostają obie wersje biblioteki', B: 'Wygrywa zawsze starsza wersja', D: 'Ivy przestaje pobierać zależności przechodnie' },
    9: { A: 'Plus w wersji psuje plik XML', C: 'Ivy pobierze najstarszą pasującą wersję', D: 'Ivy pobierze wszystkie wersje od 1.0' },
    10: { A: 'Wersję z ostatniego wydania programu', B: 'Najnowszą stabilną', C: 'Wersję oznaczoną do testów integracyjnych' },
    11: { B: 'Wskazują adresy repozytoriów', C: 'Ustawiają wersje dla wielu modułów', D: 'Wybierają wersję Javy' },
    12: { A: 'Testy są domyślnie wyłączone', B: 'Ich konfiguracja default zależy od mojej konfiguracji test', D: 'Najpierw pobierz test, a potem default' },
    13: { A: 'Run dostaje biblioteki testowe', C: 'Biblioteki z run zostają zastąpione', D: 'Obie grupy trafią do jednego katalogu' },
    14: { A: 'Atrybutu sync', B: 'Tokenu [classifier] we wzorcu', C: 'Własnego ivysettings.xml' },
    15: { B: 'W katalogu lib projektu', C: 'W katalogu build', D: 'W ~/.m2/repository' },
    16: { A: 'Serwer ma inną wersję Anta', B: 'Serwer nie czyta pliku ivy.xml', D: 'Serwer pominął cel resolve' },
    17: { A: 'Od wyczyszczenia katalogu build', C: 'Od ustawienia transitive="false"', D: 'Od dopisania refresh="true" i ponownej próby pobrania' },
    18: { A: 'Niczym, oba znaczą złą wersję', B: 'Biblioteka istnieje, ale twoje konto nie ma do niej żadnych praw', C: 'Suma kontrolna się nie zgadza' },
    19: { B: 'artifactId, groupId, version', C: 'groupId, scope, version', D: 'groupId, artifactId, classifier' },
    20: { A: 'Usuwać plik z lib po budowaniu', B: 'Ustawić sync="false"', D: 'Wpisać ją z pustą wersją' },
    21: { A: 'Tylko mniejszej liczby konfliktów', C: 'Pobrania samych bibliotek przechodnich', D: 'Ostrzeżenia, ale działającego programu' },
    22: { A: 'Czekać na nową wersję high', B: 'Podmienić plik low w pamięci podręcznej na każdym komputerze', C: 'Dodać exclude dla low' },
    23: { B: 'Zależności między celami Anta', C: 'Pliki w katalogu lib', D: 'Które klasy są używane' },
    24: { A: 'Do wysłania programu klientowi', B: 'Do wdrożenia na serwer', D: 'Do zapisania ivy.xml w Git' },
    25: { A: 'Wszyscy dostaną poprawkę przy następnym budowaniu', C: 'Ivy odrzuci oba pliki', D: 'Repozytorium samo nada numer 1.1' },
    26: { A: 'Numer wersji', B: 'Nazwa pliku', C: 'Data w pamięci podręcznej' },
    27: { B: 'Czyści pamięć podręczną', C: 'Wypisuje jej położenie', D: 'Kopiuje pliki do lib' },
    28: { A: 'Tak, bo inaczej CI go nie znajdzie', B: 'Tak, żeby zapisać wersje', D: 'Nie, bo Git odrzuca pliki binarne' },
    29: { A: 'Ivy nadpisze ivy.xml', C: 'Java nie wczyta plików bez numeru', D: 'sync przestanie usuwać stare pliki' },
    30: { A: 'Usunąć jeden plik ręcznie', B: 'Ustawić sync="false"', C: 'Zmienić conf na default przy obu bibliotekach' },
    31: { B: 'Pobiera z obu i wybiera nowszą', C: 'Pyta oba naraz, wygrywa szybszy', D: 'Zawsze używa ostatniego' },
    32: { A: 'Nic, prywatne nazwy są zastrzeżone', B: 'Nic, numer wersji musi się zgadzać', D: 'Wasz projekt stanie się publiczny' },
    33: { A: 'Atrybutem conf w ivy.xml', C: 'Kolejnością wpisów w ivy.xml', D: 'Nie da się, chain zawsze pyta oba' },
    34: { A: 'Żeby nie pisać ivy.xml', B: 'Żeby Ivy zawsze wybierał najnowsze wersje', C: 'Żeby biblioteki nie miały zależności przechodnich i konfliktów' },
    35: { B: 'W ivy.xml', C: 'W ivysettings.xml zapisanym w Git', D: 'W adresie repozytorium, przed nazwą serwera' },
    36: { A: 'Przy pierwszym budowaniu', B: 'Na serwerze CI z pustą pamięcią', D: 'Gdy chcesz najnowsze wersje bibliotek' },
    37: { A: 'ivy:retrieve z sync="true"', C: 'conflict manager="strict"', D: 'refresh="true" w dniu wydania' },
    38: { A: 'Porównać plik ivy.xml przed i po', B: 'Porównać rozmiar gotowej paczki', C: 'Przeczytać opis zmian tej biblioteki' },
    39: { B: 'Alfabetycznie, przez fileset', C: 'ivy:dependencytree w każdym module', D: 'Od największego do najmniejszego' },
    40: { A: 'Zbudować oba dwa razy', B: 'Dodać force="true" w obu', D: 'Usunąć jeden wpis z ivy.xml' },
    41: { A: 'Usunąć lib i dopisywać brakujące', C: 'Podnieść wszystko do najnowszych', D: 'Wpisać latest.release przy każdej' },
    42: { A: 'Przyjąć, że to najnowsza wersja, i sprawdzić to testami', B: 'Odczytać ją z daty pliku', C: 'Policzyć klasy w środku' },
    43: { B: 'Sprawdzić, czy jest BUILD SUCCESSFUL', C: 'Porównać liczbę wpisów w ivy.xml i plików w lib', D: 'Uruchomić program i kliknąć menu' },
    44: { A: 'Do uruchamiania Mavena z Anta', B: 'Do pobierania z Maven Central', D: 'Do utworzenia ivy.xml z pom.xml' },
    45: { A: 'Ant z Ivy, bo daje więcej kontroli', C: 'Bez różnicy, pobierają z tego samego miejsca', D: 'Ant bez Ivy i lib w Git' },
    46: { A: 'Dostępu do sieci', B: 'Pliku ivy.xml', C: 'Celu resolve w build.xml' },
    47: { B: 'Z nazwy pliku ivy.jar', C: 'Z ivysettings.xml', D: 'Z organisation w ivy.xml' },
    48: { A: 'Pominie zapamiętany wynik', B: 'Pominie sumę kontrolną', D: 'Zatrzyma budowanie przy każdym konflikcie' },
    49: { A: 'Tak, porówna nazwy klas', C: 'Tak, bo name jest takie samo', D: 'Tak, jeśli wersje są różne' },
    50: { A: 'Nigdy, skoro działa', B: 'Zaraz po wydaniu, bez czekania', C: 'Raz na kilka lat, wszystkie naraz' },
    51: { B: 'Dodać exclude dla nowych', C: 'Dodać force do każdej', D: 'Poprawiać kod, aż testy przejdą' },
    52: { A: 'Ivy ostrzeże przy pobieraniu', B: 'Z tego, że wyszła nowsza wersja', D: 'Z błędu sumy kontrolnej' },
    53: { A: 'Czy ma najnowszy numer wersji i dobrą stronę', C: 'Czy jej autor używa Ivy, Mavena czy Gradle', D: 'Czy zmieści się w katalogu lib' },
    54: { A: 'Na wysoki numer wersji', B: 'Na mały rozmiar pliku JAR', C: 'Tylko na liczbę pobrań i gwiazdek w ostatnim miesiącu' },
    55: { B: 'Nie, liczą się tylko twoje wpisy', C: 'Nie, odpowiada za to autor biblioteki high', D: 'Tylko wtedy, gdy zmieniasz jej kod' },
    56: { A: 'Wyniki testów', B: 'Biblioteki z nowszymi wersjami do pobrania', D: 'Listę klas używanych w kodzie' },
    57: { A: 'Z ivysettings.xml w repozytorium', C: 'Z numeru wersji programu', D: 'Z najnowszego wydania biblioteki' },
    58: { A: 'Zakres 1.+ oznacza 1.0 i 1.1', B: 'retrieve działa bez sync', C: 'Wersję 1.2 trzeba najpierw wpisać w ivysettings.xml' },
    59: { B: 'Biblioteką potrzebną tylko do testów', C: 'Biblioteką, którą da się pominąć', D: 'Starszą wersją tej samej biblioteki' },
    60: { A: 'Nie, kompilator tego zabroni', B: 'Tak, dzięki temu wpisów w ivy.xml jest mniej', D: 'Tylko po dodaniu transitive="true"' },
    61: { A: 'Dwa razy, każdy projekt osobno', C: 'Przy każdym resolve', D: 'Raz dziennie' },
    62: { A: 'Usunąć katalog lib i build', B: 'Uruchomić retrieve z sync="true" i zbudować od zera', C: 'Zmienić numer wersji w ivy.xml' },
    63: { B: 'Szybciej, bo jest mniej plików', C: 'Zawsze najnowsze wersje bibliotek', D: 'Bez zmian, bo są w lib' },
    64: { A: 'Zawsze, na wszelki wypadek', B: 'Gdy biblioteka jest tylko do testów', D: 'Gdy biblioteki brakuje w repozytorium' },
    65: { A: 'Jeden wspólny w katalogu głównym', C: 'Tylko w module, który tworzy gotową paczkę', D: 'W katalogu ~/.ivy2' },
    66: { A: 'Wersja pobrana z laptopa kolegi', B: 'Wersja z niezapisanymi zmianami w Git', C: 'Błąd: nie znaleziono repozytorium' },
    67: { B: 'Żeby Java znała wersję biblioteki', C: 'Żeby odbiorca mógł ją skompilować', D: 'Bo repozytorium odrzuci sam JAR' },
    68: { A: 'Dodać exclude dla JUnit', B: 'Usunąć JUnit z ivy.xml', D: 'Ustawić sync="true"' },
    69: { A: 'Ivy usunął low z pamięci podręcznej', C: 'high nie działa bez other', D: 'sync skasował obie wersje' },
    70: { A: 'build.xml i katalog lib', B: 'ivy.xml i ~/.ivy2/cache', C: 'ivy.jar i ivysettings.xml, resztę pobierze Ivy' },
    71: { B: 'Pobraniem biblioteki o podobnej nazwie', C: 'Ostrzeżeniem i pominięciem', D: 'Błędem dopiero przy kompilacji' },
    72: { A: 'Repozytorium może jej jeszcze nie mieć', B: 'Ivy uzna ją za konflikt z 1.x', D: 'Pamięć podręczna zostanie wyczyszczona' },
    73: { A: 'Pobrano dwie wersje biblioteki', C: 'Dwa pliki miały tę samą nazwę', D: 'Brakuje dwóch bibliotek' },
    74: { A: 'sync="false"', B: 'conf="quiet"', C: 'useCacheOnly="true"' },
    75: { B: 'Przejrzeć ivy:report', C: 'Uruchomić ivy:dependencytree', D: 'Porównać listy klas w X i Y' },
    76: { A: 'Ivy pobierze nowszą wersję', B: 'Budowanie zawiedzie od razu u wszystkich', D: 'Programy u klientów przestaną działać' },
    77: { A: 'Tylko 1.0 i 2.0', C: 'Od 1.0 do 2.0 włącznie', D: 'Tylko 1.0, bez poprawek' },
    78: { A: 'Tak, zaraz po resolve', B: 'Tak, jeśli podasz conf="compile"', C: 'Tak, ale tylko biblioteki' },
    79: { B: 'Zostawić, każdy moduł ma własny lib', C: 'Dać obie do paczki', D: 'Wpisać w obu latest.release' },
    80: { A: 'Ivy czyta wersje z historii Git', B: 'Żeby uniknąć konfliktów wersji', D: 'Żeby pamięć podręczna się odświeżyła' },
    81: { A: 'Osoba, która jej potrzebuje, sama', C: 'Wyłącznie skaner luk na serwerze', D: 'Klient, który dostaje program' },
    82: { A: 'Nie, Ivy zgłosi błąd', B: 'Nie, wystarczy wtedy ivysettings.xml', C: 'Tylko w module z samymi testami' },
    83: { B: 'Z nazwy pakietu w import', C: 'Z nazwy pliku JAR', D: 'Z manifestu dowolnej starszej wersji biblioteki' },
    84: { A: 'Nic, to ta sama biblioteka', B: 'evicted commons-lang3', D: 'NoSuchMethodError' },
    85: { A: 'Bo zmienił się właściciel projektu', C: 'Bo Maven Central nie przyjmuje wersji 3', D: 'Żeby Ivy uznał je za konflikt' },
    86: { A: 'Dodaję obie wersje do classpath, a Java wybierze', B: 'Zawsze biorę nowszą, bo zawiera wszystkie poprawki', C: 'Wyłączam zależności przechodnie w obu bibliotekach' },
    87: { B: 'latest zawsze oznacza wersję roboczą', C: 'latest pomija zależności przechodnie', D: 'latest nie korzysta z pamięci podręcznej' },
    88: { A: 'Usuwają nieużywane biblioteki', B: 'Od razu podmieniają wersje na produkcji', D: 'Blokują biblioteki ze złą licencją' },
    89: { A: 'Ivy pobierze shop z Maven Central', C: 'Ivy użyje najbliższej wersji z sieci', D: 'Ivy pominie bibliotekę i ostrzeże' },
    90: { A: 'Adres serwera, hasło, limit czasu', B: 'resolve, retrieve, report', C: 'Wzorzec nazw, katalog lib, sync' },
    91: { B: 'Nikt, Ivy wyśle ją innym', C: 'Tylko ty, po zmianie wersji', D: 'Tylko klient' },
    92: { A: 'Ivy nie sprawdzi zależności', B: 'Ivy pobierze starszą wersję', D: 'Pliki nie trafią do pamięci podręcznej' },
    93: { A: 'Ta sama wersja Ivy i Anta', C: 'Katalog lib z tamtego laptopa', D: 'Nic więcej, wystarczy commit z ivy.xml' },
    94: { A: 'log="quiet" w resolve', B: 'transitive="false" przy bibliotekach', C: 'refresh="true", żeby ominąć zapamiętany wynik' },
    95: { B: 'Tak, od razu po commicie', C: 'Tak, po git pull u każdego', D: 'Nie, bo .gitignore działa od nowych plików' },
    97: { A: 'Tak, za każdym razem pobiera wszystko', C: 'Tak, bo zmienia wersje bibliotek', D: 'Nie, bo Ant pomija go według dat' },
    98: { A: 'Adresy repozytoriów, hasła i limity czasu', B: 'Najnowsze wersje i brak konfiguracji', C: 'Wszystkie biblioteki przechodnie wpisane ręcznie' },
    99: { C: 'evicted oznacza błąd pobierania', D: 'Stała wersja oznacza brak luk' },
    100: { A: 'Ustaw Ivy tak, żeby zawsze pobierał najnowsze wersje bibliotek', B: 'Biblioteki przechodnie można pominąć, bo nikt ich nie wpisał', D: 'Katalog lib w Git jest wygodniejszy, bo nie wymaga internetu' },
  },
  w: {
    1: 'To zależność przechodnia. Jej nazwę Ivy odczytał z opisu biblioteki high. W zwykłym Ancie dowiedziałbyś się o niej dopiero z NoClassDefFoundError.',
    2: 'Listę bibliotek ma ivy.xml. Bez własnych ustawień Ivy użyje Maven Central. Zapamiętaj: ivy.xml mówi „co”, a ivysettings.xml „skąd”.',
    3: 'Do projektu kopiuje dopiero ivy:retrieve. Można też użyć plików wprost przez cachepath. Sam resolve nie zmienia niczego w katalogu lib.',
    4: 'Bez sync po zmianie wersji w lib zostają dwa pliki: stary i nowy. Nie wkładaj tam niczego ręcznie, bo sync usunie także twój plik.',
    5: 'Na classpath ma sens tylko jedna. W logu zobaczysz: evicted low;1.0 by low;2.0. Kolejność wpisów w ivy.xml nie ma tu znaczenia.',
    6: 'To informacja, a nie błąd. Warto jednak sprawdzić, czy nowsza wersja pasuje: budowanie się uda, a kłopot wyjdzie dopiero w działaniu.',
    7: 'Zobaczysz wtedy NoSuchMethodError dopiero w działającym programie. Ivy porównuje tylko numery i nie wie, czego biblioteka naprawdę używa.',
    8: 'Musisz wtedy sam zdecydować o wersji. Żaden konflikt nie przejdzie niezauważony. Ceną jest więcej ręcznej pracy przy każdej aktualizacji.',
    9: 'Ten sam commit może dać dwa różne programy. Wpisz dokładny numer. Plus znaczy „najnowsza z tych, które zaczynają się od 1.”.',
    10: 'Nadaje się najwyżej do prób. latest.release omija wersje robocze, ale też się zmienia. Słowo „integration” nie ma nic wspólnego z testami.',
    11: 'Np. run i test. Dzięki temu JUnit nie trafi do paczki dla klienta. W Mavenie podobną rolę ma scope, a w Gradle implementation i testImplementation.',
    12: 'Po lewej jest twoja nazwa, po prawej nazwa z opisu biblioteki. Czytaj strzałkę jako „u mnie w test potrzebuję ich default”.',
    13: 'Testy uruchamiają program, więc potrzebują także jego bibliotek. W drugą stronę to nie działa: run nadal nie widzi JUnit.',
    14: 'Bez conf Ivy bierze wszystkie konfiguracje biblioteki, także dodatki. [classifier] tylko rozdzieli nazwy, a niepotrzebne pliki i tak przyjdą.',
    15: 'Kolejne projekty korzystają z tych samych plików, więc nie pobierają ich ponownie. ~/.m2 należy do Mavena, a lib to dopiero kopia.',
    16: 'Raz na jakiś czas sprawdź budowanie z pustą pamięcią podręczną. Inaczej brak odkryje nowa osoba w zespole pierwszego dnia pracy.',
    17: 'Lista „tried” pokazuje dokładne adresy, pod którymi Ivy szukał. Otwórz jeden z nich w przeglądarce, a literówka zwykle od razu rzuci się w oczy.',
    18: 'Sprawdź adres, sieć i proxy. Zmienianie numerów wersji nic nie da. „Not found” odwrotnie: serwer odpowiedział, że takiego pliku nie ma.',
    19: 'Te same trzy dane działają we wszystkich trzech narzędziach. Dlatego wpis skopiowany dla Mavena łatwo przepisać na Ivy i na odwrót.',
    20: 'Potem uruchom testy. Może się okazać, że jednak była potrzebna. Ręczne usuwanie z lib nie pomoże, bo następne retrieve ją przywróci.',
    21: 'Wyłącza wszystkie biblioteki przechodnie. Lepiej pomijać pojedyncze przez exclude. Kompilacja często się uda, a program zawiedzie dopiero w użyciu.',
    22: 'Nowsza wersja wygra konflikt. Dodaj komentarz, dlaczego ten wpis istnieje. exclude usunąłby low całkiem, a high przestałoby działać.',
    23: 'Pierwsze narzędzie przy pytaniu „skąd to się tu wzięło?”. W lib leżą same pliki, a z ich nazw nie dowiesz się, kto ich potrzebował.',
    24: 'Inne projekty dopiszą ją potem do swojego ivy.xml. Razem z plikiem trafia tam opis, więc jej zależności pobiorą się same.',
    25: 'Raz wydany numer nigdy się nie zmienia. Poprawka to 1.0.1. Ivy ma już 1.0 u siebie, więc nie sprawdza, czy na serwerze leży coś innego.',
    26: 'Ivy porównuje ją przy pobieraniu. Kto zmieni oba pliki na serwerze, i tak cię oszuka, więc ważne jest też zaufane źródło.',
    27: 'Do kompilacji nie potrzebujesz wtedy katalogu lib. Wynik to zwykła lista z nazwą, którą podajesz w classpathref. Do paczki nadal użyj retrieve.',
    28: 'W Git trzymaj ivy.xml, a lib dopisz do .gitignore. Każdy, także CI, odtworzy katalog jednym poleceniem, a zmiana wersji to jedna linia.',
    29: 'Zaletą są stałe nazwy w manifeście. Wersję zapisz wtedy w osobnym raporcie, bo przy błędzie u klienta będzie to pierwsze pytanie.',
    30: 'Np. zwykły JAR i JAR ze źródłami różnią się tylko klasyfikatorem. Bez niego oba nazywałyby się tak samo, a jeden nadpisałby drugi.',
    31: 'Biblioteki firmowe znajdzie w pierwszym, resztę w drugim. Kolejność ma więc znaczenie także dla bezpieczeństwa: firmowe daj na początku.',
    32: 'To atak „dependency confusion”. Przypisz własne org tylko do firmowego źródła. Wystarczy, że obcy pakiet ma wyższy numer wersji.',
    33: 'Np. <module organisation="shop" resolver="company"/>. Innych źródeł Ivy wtedy nie zapyta, nawet gdy firmowe chwilowo nie odpowiada.',
    34: 'Wszystkie projekty pobierają przez jedno miejsce. Łatwiej wtedy zablokować wersję z luką albo sprawdzić, kto jeszcze jej używa.',
    35: 'ivysettings.xml może czytać właściwości, więc w pliku zostaje tylko nazwa. Hasło wpisane raz do Git zostaje w historii i trzeba je zmienić.',
    36: 'Na komputerze z pustą pamięcią podręczną zakończy się błędem. Przydaje się w pociągu i tam, gdzie serwer budujący nie ma wyjścia do sieci.',
    37: 'Plik z zamrożonymi wersjami zapisz w Git razem z wydaniem. refresh robi odwrotnie: szuka czegoś nowszego tuż przed wysyłką.',
    38: 'Jedna zmiana potrafi przynieść kilka nowych bibliotek przechodnich. W ivy.xml zobaczysz tylko jedną linię różnicy, a w drzewie wszystkie.',
    39: 'Potem subant z buildpathref buduje je we właściwej kolejności. Kolejność alfabetyczna działa tylko do dnia, w którym app zacznie używać core.',
    40: 'Koło oznacza, że podział jest zły. Podobnie zgłosi to Maven. Usunięcie wpisu tylko ukryje kłopot, bo kod nadal potrzebuje obu stron.',
    41: 'Najpierw te same wersje co dotąd, a aktualizacje dopiero później. Dwie zmiany naraz sprawią, że nie poznasz przyczyny błędu.',
    42: 'Wyszukiwarka Maven Central znajduje bibliotekę po sumie pliku. Data nic nie mówi, bo zmienia się przy kopiowaniu.',
    43: 'Te same pliki na classpath to to samo działanie. Sam udany build tego nie dowodzi: jedna biblioteka mogła dostać inną wersję.',
    44: 'Ułatwia przejście na Maven i publikowanie biblioteki dla jego użytkowników. Wynik przejrzyj, bo nie każda konfiguracja ma tam odpowiednik.',
    45: 'Ivy wybiera się głównie po to, by uporządkować istniejący projekt. Maven i Gradle dają też gotowy układ katalogów, testy i pakowanie.',
    46: 'Uruchom ant -lib ivy.jar albo skopiuj plik do ~/.ant/lib. Do sieci Ivy jeszcze nie doszedł, bo Ant nie zna samego zadania.',
    47: 'Deklaracja wskazuje bibliotekę zadań: antlib:org.apache.ivy.ant. Możesz wybrać inny przedrostek, byle ten sam w całym pliku.',
    48: 'Zapisz obok powód i datę, a po aktualizacji sprawdź, czy wpis jest jeszcze potrzebny. Zatrzymywanie przy konflikcie daje strict, a nie force.',
    49: 'Zdarza się po zmianie nazwy grupy. Na classpath masz wtedy powtórzone klasy. Ivy patrzy na org i name razem, a do środka plików nie zagląda.',
    50: 'Małe kroki łatwiej sprawdzić i cofnąć niż skok o trzy główne wersje. Działająca biblioteka też się starzeje, bo odkrywane są w niej luki.',
    51: 'Przy jednej zmianie od razu wiadomo, która jest winna. Przy dziesięciu poprawiasz kod na ślepo i możesz naprawiać nie to, co trzeba.',
    52: 'Ivy tylko pobiera. Skaner porównuje wersje z bazą znanych luk. Suma kontrolna też nic nie powie: plik z luką jest nienaruszony.',
    53: 'Każda biblioteka to aktualizacje, licencja i możliwe luki. Szyfrowania czy obsługi dat nie pisz jednak sam: tam gotowe rozwiązanie wygrywa.',
    54: 'Porzucona biblioteka nie dostanie poprawki, gdy znajdzie się w niej luka. Duża liczba pobrań bywa pamiątką po dawnej popularności.',
    55: 'Dlatego sprawdza się całe drzewo, a nie samą listę z ivy.xml. Klient dostaje plik, więc nie ma znaczenia, kto o niego poprosił.',
    56: 'Strona HTML przydaje się do przeglądu i do dokumentacji wydania. O nowszych wersjach nie powie: opisuje to, co wybrano teraz.',
    57: 'Np. z libs.properties. Jedna wersja może wtedy służyć kilku modułom, a aktualizacja to zmiana w jednym miejscu, a nie w piętnastu.',
    58: 'Nową wersję weźmie po refresh="true" albo na komputerze z pustą pamięcią, np. na CI. Stały numer usuwa tę różnicę.',
    59: 'W typowym projekcie jest ich kilka razy więcej niż wpisanych przez ciebie. Też trafiają do klienta, więc też wymagają uwagi.',
    60: 'Gdy high przestanie jej używać, twój kod nagle się nie skompiluje. Zasada: czego używasz w import, to wpisz w ivy.xml.',
    61: 'Pamięć podręczna jest wspólna dla wszystkich projektów użytkownika. Do katalogów lib trafiają potem zwykłe kopie, już bez sieci.',
    62: 'Jest też ivy:cleancache. Czyści wszystko, więc kolejne budowanie potrwa dłużej. Samo retrieve skopiuje jeszcze raz ten sam zły plik.',
    63: 'Częsty kompromis: pamięć zostaje na co dzień, a w nocy buduje się od zera. Wtedy zniknięcie biblioteki wychodzi po dniu, a nie po roku.',
    64: 'Te biblioteki autor oznaczył jako niekonieczne. Zwykle wystarczy samo default. Dopisane na zapas powiększą paczkę i liczbę możliwych luk.',
    65: 'Każdy moduł mówi, czego sam potrzebuje. Wspólne wersje daj do pliku properties. Jeden wielki plik dałby każdemu modułowi wszystko.',
    66: 'Numer nadajesz przy publikowaniu, atrybutem pubrevision. Na własnym komputerze to normalne, ale na serwerze taka nazwa nie powinna się znaleźć.',
    67: 'Bez opisu Ivy pobierze tylko sam JAR. Odbiorca zobaczy potem NoClassDefFoundError i będzie zgadywał, czego brakuje.',
    68: 'retrieve ma atrybut conf. Do paczki użyj conf="run". Usunięcie JUnit z ivy.xml zepsułoby testy, a sync pilnuje tylko starych plików.',
    69: 'Teraz high przynosi swoje 1.0. Potrzebną wersję wpisz jawnie. To dobry przykład, dlaczego usunięcie biblioteki też wymaga testów.',
    70: 'Reszta pobierze się sama, jeśli wersje są dostępne w repozytorium. Na komputerze musi być jeszcze Java, Ant i ivy.jar.',
    71: 'Gorzej, gdy ktoś celowo opublikuje pakiet o nazwie z literówką. Kopiuj dane ze strony biblioteki, zamiast pisać z pamięci.',
    72: 'Przeczytaj opis zmian i zaplanuj czas na testy. Zmiana pierwszej liczby to umowny znak: autor uprzedza, że coś przestanie pasować.',
    73: 'Przy następnym uruchomieniu bez zmian będzie odwrotnie: nic do kopiowania. To nie mówi, czy pliki pobrano z sieci, czy już były.',
    74: 'Przy szukaniu błędu wróć do pełnego logu, bo tam jest lista „tried”. Ustawienie zmienia tylko napisy, a nie sposób pobierania.',
    75: 'Kompilator wskaże każde miejsce. Nazwy w plikach ustawień trzeba przeszukać osobno, bo dla kompilatora to zwykły tekst.',
    76: 'Maven Central zasadniczo nie usuwa wydań. Własne repozytorium z kopiami daje większy spokój. Gotowe programy mają swoje pliki, więc działają.',
    77: 'Nawias okrągły wyklucza granicę, a kwadratowy ją obejmuje. To nadal wersja ruchoma, więc do wydania wpisz dokładny numer.',
    78: 'Kompiluje Ant. Maven i Gradle łączą obie role, i dlatego wydają się prostsze. Ivy możesz dodać bez zmiany reszty build.xml.',
    79: 'W działającym programie i tak będzie jedna, więc testuj z tą samą. Inaczej moduł z zielonymi testami zawiedzie dopiero po złożeniu całości.',
    80: 'Przy szukaniu błędu git log na ivy.xml od razu pokazuje aktualizacje. Połączona z dużą zmianą kodu nie dałaby się cofnąć osobno.',
    81: 'Część zasad da się sprawdzać automatycznie, np. listę dozwolonych licencji. Skaner nie oceni jednak, czy biblioteka jest w ogóle potrzebna.',
    82: 'Moduł na dole drzewa też potrzebuje nazwy i konfiguracji. Bez nich inne moduły nie miałyby się do czego odwołać w swoich wpisach.',
    83: 'Pakiet w kodzie często różni się od groupId, więc nie zgaduj. Strona podaje gotowy zapis dla Ivy, Mavena i Gradle, z numerem wersji.',
    84: 'To dwie osobne biblioteki o podobnych nazwach. Potrzebne jest commons-lang3. Błąd zgłasza już kompilator, więc do uruchomienia nie dojdzie.',
    85: 'Różne nazwy klas nie wchodzą w konflikt, choć wersje są niezgodne. Dzięki temu nie trzeba przechodzić na nową wszędzie jednego dnia.',
    86: 'Dodaj, że Ivy domyślnie bierze nowszą, a Maven tę bliżej w drzewie. Pokazujesz wtedy, że znasz przyczynę, a nie jedną sztuczkę.',
    87: 'Aktualizacje rób świadomie, np. automatycznym pull requestem z testami. Z latest wersja zmienia się sama, bez śladu w historii.',
    88: 'Obsługa Ivy jest słaba, a Mavena i Gradle dobra. To kolejny argument za zmianą narzędzia. Decyzję o połączeniu zmiany nadal podejmuje człowiek.',
    89: 'Lepszy jasny błąd niż obcy kod pod znaną nazwą. Gdyby Ivy szukał dalej, napastnik mógłby po prostu poczekać na awarię.',
    90: 'Adresy należą do ivysettings.xml, a cele do build.xml. Gdy nie wiesz, gdzie coś wpisać, zapytaj: czy to „co”, „skąd” czy „kiedy”.',
    91: 'Opublikuj ją w repozytorium dostępnym dla wszystkich. Pamięć podręczna to kopia robocza: nikt jej nie widzi i w każdej chwili może zniknąć.',
    92: 'Używaj https. Suma pobrana z tego samego miejsca przez http też może być podmieniona, więc sama kontrola sumy nie wystarczy.',
    93: 'Dlatego firmy trzymają kopie użytych bibliotek przez cały czas wsparcia. Commit mówi, które wersje były użyte, ale samych plików nie ma.',
    94: 'Służy do tego timeout-constraint. Lepszy szybki błąd niż godzina czekania, zwłaszcza na serwerze CI, gdzie nikt nie patrzy na ekran.',
    95: 'Historię można oczyścić, ale zmienia to wszystkie commity. Uzgodnij to z zespołem. Zysk od razu jest inny: repozytorium przestaje rosnąć.',
    96: 'Najpierw trzeba wiedzieć, które wersje są potrzebne. Potem pliki muszą znaleźć się na classpath, a dopiero wtedy kompilator może ich użyć.',
    97: 'Gdy trwa długo, sprawdź, czy nie ma refresh="true" i ilu źródeł pyta Ivy. Przy stałych wersjach i pełnej pamięci sieć nie jest potrzebna.',
    98: 'Trzy proste zasady chronią przed większością niespodzianek. Adresy i hasła mają inne miejsce, a przechodnie Ivy znajdzie sam.',
    99: 'Maven używa innej zasady, o czym będzie w następnych lekcjach. Kompiluje nadal Ant, a stała wersja może mieć lukę odkrytą po latach.',
    100: 'Te same trzy nawyki stosuje się w Mavenie i Gradle. Biblioteki przechodnie to większość kodu w paczce, więc pomijanie ich to złudzenie.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: konflikt wersji i ruchomy numer', t: 'Nie potrzebujesz internetu: cel `repo` tworzy małe repozytorium na dysku. `high` potrzebuje `low 1.0`, a `other` potrzebuje `low 2.0`. Plik `ivy.jar` podaj przez `ant -lib ivy.jar` albo połóż w katalogu `lib` Anta.\n\n1. **`libs` pobiera wszystko.** Wpisaliśmy dwie biblioteki, a w katalogu są trzy. `low` przyszło samo.\n2. **Konflikt.** Wygrała wersja 2.0, czyli nowsza. Drzewo pokazuje, kto ją przyniósł.\n3. **Ktoś wydał `low 2.1`.** Nasz wpis się nie zmienił, więc wynik też nie.\n4. **Ruchomy numer.** Dopisujemy `low` z wersją `2.+`. Ten sam projekt dostaje nagle 2.1, bo taka jest dziś najnowsza.\n5. **`sync="true"`** usunął przy tym z `lib` plik 2.0. Bez niego byłyby obie wersje naraz.\n\nJutro ktoś wyda 2.2 i budowanie tego samego kodu da inny program. Dlatego numery wpisuj dokładnie.', k: String.raw`=== ivysettings.xml ===
<ivysettings>
    <settings defaultResolver="dysk"/>
    <caches defaultCacheDir="${D}{ivy.settings.dir}/cache"/>
    <resolvers>
        <filesystem name="dysk" checkmodified="true">
            <ivy pattern="${D}{ivy.settings.dir}/repo/[module]-[revision].xml"/>
            <artifact pattern="${D}{ivy.settings.dir}/repo/[artifact]-[revision].[ext]"/>
        </filesystem>
    </resolvers>
</ivysettings>
=== repo/low-1.0.xml ===
<ivy-module version="2.0"><info organisation="shop" module="low" revision="1.0"/></ivy-module>
=== repo/low-2.0.xml ===
<ivy-module version="2.0"><info organisation="shop" module="low" revision="2.0"/></ivy-module>
=== repo/high-1.0.xml ===
<ivy-module version="2.0"><info organisation="shop" module="high" revision="1.0"/>
    <dependencies><dependency org="shop" name="low" rev="1.0"/></dependencies></ivy-module>
=== repo/other-1.0.xml ===
<ivy-module version="2.0"><info organisation="shop" module="other" revision="1.0"/>
    <dependencies><dependency org="shop" name="low" rev="2.0"/></dependencies></ivy-module>
=== ivy.xml ===
<ivy-module version="2.0">
    <info organisation="shop" module="app"/>
    <dependencies>
        <dependency org="shop" name="high" rev="1.0"/>
        <dependency org="shop" name="other" rev="1.0"/>
    </dependencies>
</ivy-module>
=== build.xml ===
<project xmlns:ivy="antlib:org.apache.ivy.ant" default="libs">
    <macrodef name="wydaj">
        <attribute name="file"/>
        <sequential><jar destfile="repo/@{file}.jar" basedir="." includes="ivy.xml"/></sequential>
    </macrodef>
    <target name="repo">
        <wydaj file="low-1.0"/><wydaj file="low-2.0"/><wydaj file="high-1.0"/><wydaj file="other-1.0"/>
    </target>
    <target name="libs">
        <ivy:resolve file="ivy.xml"/>
        <ivy:retrieve pattern="lib/[artifact]-[revision].[ext]" sync="true"/>
    </target>
    <target name="tree" depends="libs"><ivy:dependencytree/></target>
</project>
=== polecenia ===
ant repo
# BUILD SUCCESSFUL
ant tree
# [ivy:resolve] shop#low;1.0 by [shop#low;2.0] in [default]
# [ivy:dependencytree] +- shop#high;1.0
# [ivy:dependencytree]    \- shop#low;2.0
# [ivy:dependencytree] \- shop#other;1.0
# [ivy:dependencytree]    \- shop#low;2.0
# BUILD SUCCESSFUL
ls lib
# high-1.0.jar
# low-2.0.jar
# other-1.0.jar
sed 's/2.0"\/>/2.1"\/>/; s/revision="2.0"/revision="2.1"/' repo/low-2.0.xml > repo/low-2.1.xml
cp repo/low-2.0.jar repo/low-2.1.jar
ant libs
# BUILD SUCCESSFUL
ls lib
# high-1.0.jar
# low-2.0.jar
# other-1.0.jar
sed -i 's|</dependencies>|<dependency org="shop" name="low" rev="2.+"/></dependencies>|' ivy.xml
ant libs
# BUILD SUCCESSFUL
ls lib
# high-1.0.jar
# low-2.1.jar
# other-1.0.jar`,
    grafika: { plik: 'kto-wygrywa', svg: ['tabele', { title: 'Która wersja wygrywa', alt: 'Porównanie trzech narzędzi dla tego samego konfliktu, w którym high chce low 1.0, a other chce low 2.0. Ivy i Gradle biorą nowszą wersję 2.0. Maven bierze najbliższą, a przy tej samej odległości pierwszą z listy, czyli 1.0.', note: 'Nie zgaduj. Wpisz wersję sam i sprawdź drzewo.', tables: [{ name: 'high chce low 1.0, other chce low 2.0', cols: ['narzędzie', 'zasada', 'wynik', 'podgląd'], rows: [['Ivy', 'nowsza', 'low 2.0', 'ivy:dependencytree'], ['Gradle', 'nowsza', 'low 2.0', 'gradle dependencies'], ['Maven', 'najbliższa, pierwsza', 'low 1.0', 'mvn dependency:tree'], ['ręczny lib', 'kolejność plików', 'przypadek', 'brak']], cell: { '0,2': 'ok', '1,2': 'ok', '2,2': 'host', '3,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: program, testy i osobne biblioteki', t: 'Projekt używa biblioteki `money` w programie, a `check` tylko w testach. Obie są w repozytorium na dysku. Układ jest taki jak w prawdziwym projekcie.\n\n1. **Dwie konfiguracje.** `test` dziedziczy po `run`, więc testy widzą wszystko, a program tylko swoje.\n2. **Osobne katalogi.** `lib/run` trafi do klienta. `check` leży tylko w `lib/test`.\n3. **`compile`** używa `lib/run`. Gdyby ktoś użył `check` w kodzie programu, kompilacja by się nie udała. To dobrze, bo u klienta tej biblioteki nie będzie.\n4. **Repozytorium ustawione jawnie.** `ivy:settings` wskazuje plik, więc nikt nie pobierze biblioteki z przypadkowego miejsca.\n5. **Próba na czysto.** Usuwamy `lib`, `cache` i `build`, czyli robimy to, co ma serwer CI. Wszystko wraca samo.\n\nDo Git trafiają `ivy.xml`, `ivysettings.xml` i `build.xml`. Katalogi `lib` i `cache` nie.', k: String.raw`=== libs/money/Money.java ===
public class Money { public static String show(int grosze) { return grosze / 100 + "," + grosze % 100 + " zl"; } }
=== libs/check/Check.java ===
public class Check {
    public static void same(Object expected, Object actual) {
        if (!expected.equals(actual)) throw new AssertionError("mialo byc " + expected + ", jest " + actual);
    }
}
=== src/App.java ===
public class App { public static void main(String[] args) { System.out.println("Razem: " + Money.show(1999)); } }
=== test/AppTest.java ===
public class AppTest { public static void main(String[] args) { Check.same("19,99 zl", Money.show(1999)); System.out.println("test przeszedl"); } }
=== ivysettings.xml ===
<ivysettings>
    <settings defaultResolver="dysk"/>
    <caches defaultCacheDir="${D}{ivy.settings.dir}/cache"/>
    <resolvers>
        <filesystem name="dysk">
            <ivy pattern="${D}{ivy.settings.dir}/repo/[module]-[revision].xml"/>
            <artifact pattern="${D}{ivy.settings.dir}/repo/[artifact]-[revision].[ext]"/>
        </filesystem>
    </resolvers>
</ivysettings>
=== repo/money-1.2.xml ===
<ivy-module version="2.0"><info organisation="shop" module="money" revision="1.2"/></ivy-module>
=== repo/check-3.0.xml ===
<ivy-module version="2.0"><info organisation="shop" module="check" revision="3.0"/></ivy-module>
=== ivy.xml ===
<ivy-module version="2.0">
    <info organisation="shop" module="app"/>
    <configurations>
        <conf name="run"/>
        <conf name="test" extends="run"/>
    </configurations>
    <dependencies>
        <dependency org="shop" name="money" rev="1.2" conf="run->default"/>
        <dependency org="shop" name="check" rev="3.0" conf="test->default"/>
    </dependencies>
</ivy-module>
=== build.xml ===
<project xmlns:ivy="antlib:org.apache.ivy.ant" default="start">
    <target name="repo">
        <mkdir dir="tmp/money"/><mkdir dir="tmp/check"/>
        <javac srcdir="libs/money" destdir="tmp/money" includeantruntime="false"/>
        <javac srcdir="libs/check" destdir="tmp/check" includeantruntime="false"/>
        <jar destfile="repo/money-1.2.jar" basedir="tmp/money"/>
        <jar destfile="repo/check-3.0.jar" basedir="tmp/check"/>
    </target>
    <target name="libs">
        <ivy:settings file="ivysettings.xml"/>
        <ivy:resolve file="ivy.xml"/>
        <ivy:retrieve pattern="lib/[conf]/[artifact]-[revision].[ext]" sync="true"/>
    </target>
    <target name="compile" depends="libs">
        <path id="run"><fileset dir="lib/run" includes="*.jar"/><pathelement location="build/app"/></path>
        <path id="test"><path refid="run"/><fileset dir="lib/test" includes="*.jar"/><pathelement location="build/test"/></path>
        <mkdir dir="build/app"/><mkdir dir="build/test"/>
        <javac srcdir="src" destdir="build/app" classpathref="run" includeantruntime="false"/>
        <javac srcdir="test" destdir="build/test" classpathref="test" includeantruntime="false"/>
    </target>
    <target name="start" depends="compile">
        <java classname="AppTest" classpathref="test" fork="true" failonerror="true"/>
        <java classname="App" classpathref="run" fork="true" failonerror="true"/>
    </target>
</project>
=== polecenia ===
ant repo
# BUILD SUCCESSFUL
ant
# [java] test przeszedl
# [java] Razem: 19,99 zl
# BUILD SUCCESSFUL
ls lib/run lib/test
# lib/run:
# money-1.2.jar
# lib/test:
# check-3.0.jar
# money-1.2.jar
rm -r lib cache build
ant
# [java] Razem: 19,99 zl
# BUILD SUCCESSFUL` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Wczoraj działało, dziś nie, a w Git nic nowego.** W `ivy.xml` jest ruchomy numer: `1.+` albo `latest.integration`.\n- **W `lib` są dwie wersje tej samej biblioteki.** `retrieve` nie ma `sync="true"`.\n- **`NoSuchMethodError` po dodaniu biblioteki.** Poszukaj w logu słowa `evicted`. Wygrała inna wersja.\n- **„unresolved dependency”.** Literówka w `org`, `name` lub `rev` albo złe repozytorium.\n- **U ciebie się pobiera, na serwerze nie.** U ciebie biblioteka leży w pamięci podręcznej. Usuń ją na próbę.\n- **W paczce dla klienta jest JUnit.** Wszystkie biblioteki trafiają do jednego katalogu. Użyj `[conf]`.\n- **Ivy pobiera też źródła i dokumentację.** Przy wpisie brakuje `conf="run->default"`.\n- **„failed to create task ivy:resolve”.** Ant nie widzi `ivy.jar`.' },
];
