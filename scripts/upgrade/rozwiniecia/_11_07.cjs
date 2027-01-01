// 11/07 Pakowanie w Ancie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Program działa u ciebie. Teraz trzeba go oddać komuś, kto nie ma twojego katalogu `lib`. Wybierzesz między małym JAR-em, dużym JAR-em i paczką, a po drodze poznasz błędy, które pojawiają się dopiero po spakowaniu.\n\nPo tej lekcji będziesz umieć:\n\n- zbudować JAR, który da się uruchomić u klienta,\n- wybrać sposób dostarczenia bibliotek,\n- znaleźć powtórzone pliki, cudze podpisy i zgubione usługi,\n- sprawdzić gotową paczkę przed wysłaniem.' },
    2: { t: '- **Mały JAR + lib**: twój kod osobno, biblioteki obok.\n- **Duży JAR** (fat JAR): kod i biblioteki rozpakowane do jednego pliku.\n- **WAR**: aplikacja dla serwera, np. Tomcata. Ma katalogi `WEB-INF/classes` i `WEB-INF/lib`.\n- **Własna Java w środku** (`jlink`): klient nie musi niczego instalować.\n\nKażdy z tych plików to w środku zwykły ZIP albo katalog. Można go otworzyć i obejrzeć. Nie jest to więc miejsce na hasła, a kod da się z niego w dużej części odtworzyć.' },
    3: { t: 'Mały JAR to walizka z samymi ubraniami: „ręcznik na pewno będzie w hotelu”. Duży JAR to walizka ze wszystkim. Jest cięższa, ale nie zaskoczy cię pusty hotel.\n\nMetka na walizce to manifest. Mówi, do kogo należy i którą rzecz wyjąć najpierw, czyli którą klasę uruchomić.' },
    4: { t: 'Najważniejsze pytanie: co jest na komputerze, na którym program ma działać? Drugie: jak często będziesz go zmieniać? Przy codziennych wydaniach wysyłanie w kółko tych samych bibliotek męczy sieć i ludzi:' },
    5: { t: '`Main-Class` mówi, co uruchomić, a `Class-Path`, gdzie są biblioteki. Ścieżki liczą się od miejsca, w którym leży JAR, a nie od katalogu, w którym stoisz. `Implementation-Version` odczytasz potem w programie:' },
    6: { t: 'Wszystkie biblioteki zostają rozpakowane do środka, a `restrict` pomija cudze podpisy. Podpis dotyczył starego pliku, więc w nowym tylko przeszkadza. Podaj `includes="*.jar"`, bo inaczej trafią tam też przypadkowe archiwa:' },
    7: { t: 'Trzy szybkie sprawdzenia. Zrób je na samym archiwum: po rozpakowaniu powtórzeń już nie widać, bo jeden plik nadpisuje drugi:' },
    8: { t: 'Biblioteki ogłaszają swoje klasy w plikach `META-INF/services/…`. Dwie biblioteki mogą mieć plik o **tej samej nazwie**. W osobnych JAR-ach Java przeczyta oba. W dużym JAR przeczyta tylko pierwszy i część programu po cichu zniknie.\n\nTak gubią się np. sterowniki baz: budowanie się udaje, program startuje, a przy łączeniu pojawia się „No suitable driver”. Treść takich plików trzeba połączyć. Podobnie jest z plikami ustawień, np. `log4j2.xml`.' },
    9: { t: '- Spring Boot: duży JAR, ale biblioteki leżą w nim w całości (`BOOT-INF/lib`), więc pliki się nie nadpisują.\n- Docker: biblioteki i kod w osobnych warstwach, żeby wysyłać tylko zmianę.\n- Maven: wtyczka shade robi duży JAR i umie łączyć `META-INF/services`.\n- Stare systemy: WAR wgrywany do Tomcata.' },
    10: { t: '- JAR włożony **do środka** JAR-a nie jest widoczny dla zwykłej Javy.\n- Cudze podpisy w dużym JAR dają `SecurityException: Invalid signature file digest`.\n- `update="true"` zostawia w JAR klasy, które już usunięto.\n- API serwletów w WAR gryzie się z tym z serwera. Potrzebne jest tylko do kompilacji.\n- Dwa budowania tego samego kodu dają różne pliki, bo zmieniły się daty. Pomaga `modificationtime`.\n- Pod jednym numerem wersji zawsze ma być ten sam plik. Poprawka to nowy numer.' },
    11: { t: 'Wygląda dobrze, a kończy się NoClassDefFoundError. Plik `tool.jar` jest w środku, ale Java szuka go **obok** `app.jar`, bo tak liczy ścieżki z manifestu:' },
    12: { t: 'Ten sam `Class-Path`, ale `lib` leży obok `app.jar`. Klientowi wyślij oba w jednym pliku ZIP, żeby nie skopiował samego programu. Dodaj krótką instrukcję i licencje bibliotek:' },
    13: { t: '- Małe narzędzie do pobrania: duży JAR.\n- Serwer aktualizowany codziennie: mały JAR i biblioteki osobno.\n- Program dla osoby bez Javy: `jlink` lub `jpackage`. Pamiętaj, że wtedy to ty pilnujesz poprawek Javy.\n- WAR: gdy firma ma już Tomcata.\n\nNiezależnie od wyboru buduj raz. Ten sam plik ma przejść testy, próbę i trafić na produkcję, a różnić się mają tylko ustawienia z zewnątrz.' },
    15: { t: '- Mały JAR potrzebuje `lib` obok, duży działa sam.\n- W dużym JAR pilnuj powtórzonych plików, `META-INF/services` i cudzych podpisów.\n- Do wydania buduj archiwum od zera, z numerem wersji w manifeście.\n- Każdą paczkę uruchom z dala od projektu, zanim zobaczy ją klient.' },
  },
  o: {
    7: { B: 'Kod programu i całe JAR-y bibliotek obok', C: 'JAR z kodem źródłowym i dokumentacją', D: 'JAR z własną Javą w środku' },
    9: { D: 'Od katalogu META-INF w środku JAR-a' },
    10: { A: 'Rozpakuje go sama', C: 'Użyje go, ale wolniej' },
    11: { B: 'Zły Main-Class', C: 'Podpis cudzej biblioteki', D: 'Brak modułu Javy' },
    12: { A: 'Kod interfejsu Payment', B: 'Ustawienia usługi: adres i login', D: 'Nazwy klas, które jej używają' },
    13: { A: 'Baza jest wyłączona', C: 'Sterownik nie działa poza swoim JAR-em', D: 'Class-Path wskazuje zły katalog' },
    14: { A: 'JAR uszkodził się przy pobieraniu z serwera', B: 'Klasa główna jest prywatna', C: 'Manifest nie ma wersji' },
    15: { B: 'Tak, podpis nic nie znaczy i nikt go nie sprawdza', C: 'Nie, Java na to nie pozwala', D: 'Nie, trzeba podrobić nowy' },
    16: { A: 'Szyfruje kod programu', B: 'Potwierdza, że program jest bezpieczny i bez luk', D: 'Blokuje dekompilację klas' },
    17: { A: 'W build.xml, obok signjar', C: 'W local.properties w Git', D: 'W manifeście JAR' },
    19: { B: 'Oba pliki, jeśli zna ich adres', D: 'Żadnego, bo potrzebny jest serwlet' },
    20: { B: 'Tak, po zmianie nazwy na .jar', D: 'Nie, bo WAR nie zawiera klas' },
    21: { A: 'Jest za duży', C: 'Kompilator go nie potrzebuje, więc nikt go nie użyje', D: 'Zawiera tylko dokumentację' },
    22: { A: 'javac tworzy klasy losowo', B: 'Kompresja jest losowa', C: 'Manifest zapisuje nazwę komputera' },
    23: { B: 'W obu przypadkach całość', D: 'Samą zmienioną klasę' },
    24: { A: 'Bo kod jest większy', B: 'Bo Java czyta warstwy od końca', D: 'Bo inaczej Java nie znajdzie bibliotek przy starcie programu' },
    25: { A: 'Łączy JAR-y w jeden', C: 'Pobiera brakujące moduły z sieci', D: 'Tworzy instalator programu' },
    26: { A: 'Zainstalować sterownik bazy', B: 'Dodać java.sql do Class-Path', C: 'Przebudować JAR od zera' },
    27: { B: 'Działa tylko w Linuksie', C: 'Robi duży JAR z bibliotekami', D: 'Nie dołącza Javy do programu' },
    28: { A: 'Dwa wpisy Main-Class', B: '--release 21 przy kompilacji', D: 'Dwa pliki manifestu' },
    29: { A: 'Do uruchamiania programu', C: 'Do kompilacji zamiast zwykłego JAR', D: 'Do sprawdzania podpisu' },
    30: { A: 'Gdy zmienił się tylko jeden plik', B: 'Gdy dodano nową klasę', C: 'Gdy zmienił się manifest' },
    32: { A: 'Żeby zmienić nazwę archiwum', B: 'Żeby zapisać wersję w manifeście', D: 'Żeby pominąć starsze pliki' },
    33: { A: 'Uruchomi program normalnie', C: 'Pominie ten wpis bez słowa', D: 'Uruchomi pierwszą klasę z main' },
    34: { A: 'Nazwa zaczyna się małą literą', B: 'Brak ścieżki do JAR', C: 'Kropki zamiast ukośników' },
    35: { B: 'IDE czyta wersję z build.xml', C: 'Wersja nie jest liczbą', D: 'Metoda działa tylko w testach' },
    36: { B: 'Nazw metod' },
    37: { A: 'Tak, dane są wtedy w jednym miejscu', C: 'Tak, ale po każdym zapisie trzeba nowego podpisu', D: 'Nie, bo JAR jest zaszyfrowany' },
    38: { A: 'Dowolnie wiele', B: 'Dwa: główny i zapasowy', C: 'Tyle, ile klas z main' },
    39: { B: 'Tak, bo jest skompresowany', C: 'Tak, jeśli jest podpisany', D: 'Nie, bo zawiera pliki .java' },
    40: { A: 'O zgodzie autora na każdą wersję', B: 'O udostępnieniu kodu własnego programu', D: 'O zmianie nazw jej pakietów' },
    41: { A: 'Ustawienia z obu się połączą', C: 'Java nie wystartuje', D: 'Każda biblioteka odczyta swój' },
    42: { A: 'Rozpakować go i przejrzeć katalogi', B: 'Porównać rozmiar z poprzednim', C: 'Użyć javap na każdej klasie' },
    43: { B: 'Łączy treść tych plików w jedną', C: 'Nie korzysta z tych plików', D: 'Pobiera biblioteki przy starcie' },
    45: { A: 'Żeby zmniejszyć plik', C: 'Żeby ominąć licencję', D: 'Żeby biblioteka wczytała się pierwsza' },
    46: { A: 'Zmienić nazwę na start.bash', B: 'Podpisać archiwum', C: 'Dodać fixcrlf eol="lf"' },
    47: { B: 'Linux nie otwiera plików ZIP', C: 'Jest zawsze dużo mniejszy', D: 'Java czyta go bez rozpakowania' },
    48: { A: 'Dodać app.jar do CLASSPATH', B: 'Uruchamiać przez sudo', D: 'Wpisać Class-Path w manifeście' },
    49: { A: 'Żeby Java dostała więcej pamięci', C: 'Żeby skrypt czekał na koniec programu', D: 'Żeby program działał w tle' },
    50: { A: 'Pliku mniejszego o połowę', B: 'Szybszego startu programu', C: 'Błędu w starszej Javie' },
    51: { B: 'Od skracania nazw klas', C: 'Od mocniejszej kompresji', D: 'Od podziału na dwa JAR-y' },
    52: { A: 'Klasy były podpisane', B: 'JAR stracił manifest', D: 'Klasy miały zły numer wersji' },
    53: { A: 'Że wszystkie funkcje działają', C: 'Że JAR nie ma powtórzeń', D: 'Że kod przeszedł testy' },
    54: { A: 'Nie, wystarczy data pliku', B: 'Nie, bo skrypt startowy się zepsuje', C: 'Tak, a skrypt trzeba zmieniać co wydanie' },
    55: { B: 'Program sam przejdzie na nową wersję', C: 'Nic, klasy są już w pamięci', D: 'System zablokuje kopiowanie' },
    56: { A: 'Plik jest podpisany', B: 'Brakuje praw administratora', D: 'Ant nie zakończył pakowania' },
    57: { A: 'Przed zbyt dużym plikiem', C: 'Przed brakiem Main-Class', D: 'Przed powtórzonymi plikami' },
    58: { A: 'Katalog build i testy', B: 'Kod źródłowy i build.xml', C: 'Hasła do środowiska testowego' },
    59: { B: 'Prawdziwe wartości dla wygody', C: 'Same nazwy pól, bez opisu', D: 'Kopia ustawień z produkcji bez haseł' },
    60: { A: 'Czy manifest jest poprawny', B: 'Czy cel ma opis', D: 'Czy JAR nie jest podpisany' },
    61: { A: 'Nie działa na Javie 17', C: 'Zajmuje dużo miejsca', D: 'Zawiera podpis autora' },
    62: { A: 'Żeby biblioteka szybciej się wczytała', B: 'Żeby Java sama ją pobrała', C: 'Żeby ukryć jej wewnętrzne pakiety' },
    63: { B: 'Podmienić plik 1.4.0 na serwerze', C: 'Wysłać klientom samą klasę', D: 'Zmienić nazwę pliku bez budowania' },
    64: { A: 'Drugie budowanie potrwa dłużej', B: 'Drugi JAR nie będzie miał manifestu', D: 'Nic, kod i wersja są te same' },
    65: { A: 'W katalogu dist w Git', C: 'Na laptopie autora', D: 'W katalogu lib projektu' },
    66: { A: 'Z rozmiaru JAR', B: 'Z daty klas w archiwum', C: 'Z wpisu Main-Class w manifeście' },
    67: { B: 'source="17"', C: 'fork="true"', D: 'debug="true"' },
    68: { A: 'Nic, plik .p12 jest zaszyfrowany', B: 'Usunąć klucz z następnej wersji JAR', D: 'Zmienić tylko hasło do pliku' },
    69: { A: 'Każdy etap buduje z tego samego kodu', C: 'Wszystkie etapy mają te same ustawienia', D: 'Każdy etap ma tę samą wersję Javy' },
    70: { A: 'Skopiować web.xml z Tomcata', B: 'Zapakować klasy zadaniem jar', C: 'Przenieść klasy na samą górę' },
    71: { B: 'Obie w katalogu lib Tomcata', C: 'Nowszą w Tomcacie, starszą w aplikacji', D: 'Obie w META-INF' },
    72: { A: 'Port aplikacji', B: 'Nazwa pakietu głównej klasy', D: 'Wersja aplikacji' },
    73: { A: 'Tak, wtedy klient sprawdzi program', C: 'Tak, bo klasy programu go używają', D: 'Nie, bo zabrania tego licencja' },
    74: { A: 'Ant pominie wszystkie pliki', B: 'JAR będzie bez manifestu', C: 'Biblioteki trafią w całości, bez rozpakowania' },
    75: { B: 'Atrybutem update="true"', C: 'Atrybutem duplicate="add"', D: 'Zadaniem concat na plikach JAR' },
    76: { A: 'Porównać rozmiar z poprzednim', B: 'Uruchomić testy jednostkowe na klasach', D: 'Sprawdzić, czy program startuje' },
    77: { A: 'Klasa główna nie ma metody main', C: 'JAR jest uszkodzony', D: 'Java jest za stara' },
    78: { A: 'Java odrzuci zmieniony plik', B: 'Manifest jest zaszyfrowany', C: 'Zmienią się numery klas' },
    79: { B: 'Nie wymaga Javy na serwerze', C: 'Awaria jednej aplikacji nie dotyczy innych', D: 'Każda aplikacja ma swoją wersję Javy' },
    80: { A: 'Java przestała obsługiwać WAR', B: 'JAR jest zawsze mniejszy', D: 'Tomcat nie działa w kontenerze' },
    81: { A: 'Osobna gałąź kodu dla klienta', C: 'Usunięcie pliku z gotowego JAR przed wysyłką', D: 'Osobny build.xml dla klienta' },
    82: { A: 'Klasa jest prywatna', B: 'JAR nie ma Main-Class', C: 'Nazwa klasy jest za długa' },
    83: { B: 'jar --list app.jar MANIFEST.MF', C: 'cat app.jar/META-INF/MANIFEST.MF', D: 'java -jar app.jar --manifest' },
    84: { A: 'Tak, to najnowsza wersja, więc ma wszystkie poprawki', B: 'Tak, po zmianie nazwy pliku', D: 'Nie, bo nie ma w niej manifestu' },
    85: { A: 'Oba po kolei', C: 'Zawsze ten nowszy', D: 'Żaden, zgłosi błąd' },
    86: { A: 'WAR ma w środku cały serwer aplikacji, a JAR nigdy go nie ma', B: 'JAR nie może mieć zasobów', C: 'Tylko rozszerzeniem pliku' },
    87: { B: 'Zawsze duży, bo to jeden plik i nic nie zginie', C: 'Zawsze mały, bo szybciej startuje', D: 'Bez różnicy, zawartość jest ta sama' },
    88: { A: 'Zastąpi 1.0 nową', B: 'Zgłosi konflikt wersji', D: 'Pominie 2.0, bo jest starsza' },
    89: { A: 'Java przy starcie', C: 'System przy zapisie na dysk', D: 'Przeglądarka po pobraniu' },
    90: { A: 'Skopiować ten sam katalog', B: 'Zmienić skrypt .bat na .sh', C: 'Dodać moduły Linuksa do jlink' },
    91: { B: 'Jego licencja wygasa po roku od zbudowania', C: 'Moduły tracą zgodność z JAR-em', D: 'System usuwa stare biblioteki' },
    92: { A: 'Podmienić klasy w jego JAR', B: 'Położyć nową wersję obok JAR', D: 'Dopisać nową wersję w Class-Path' },
    93: { A: 'Podpisem wszystkich bibliotek', C: 'Raportem z testów programu', D: 'Listą klas w dużym JAR' },
    94: { A: 'Czy jest dany zasób', B: 'Czy są pliki testów', C: 'Czy nazwy się powtarzają' },
    95: { B: 'W kodzie programu, po starcie', C: 'W celu clean', D: 'W instrukcji dla osoby wydającej' },
    97: { A: 'Java ma w sobie popularne biblioteki', C: 'Java zapamiętała ją z kompilacji', D: 'Ant dołączył ją do JAR' },
    98: { A: 'Rozmiar, data i nazwa pliku', B: 'Kod źródłowy, testy, raporty i dokumentacja w środku paczki', C: 'BUILD SUCCESSFUL i podpis' },
    100: { A: 'Duży JAR jest zawsze najlepszy, bo klient dostaje jeden plik', B: 'Jeśli Ant utworzył plik, paczka jest gotowa do wysłania', D: 'Wyślij cały katalog projektu, wtedy niczego nie zabraknie' },
  },
  w: {
    1: 'Zadanie jar samo dodaje META-INF/MANIFEST.MF. Dlatego są dwa twoje pliki i manifest, nawet gdy o nim nie wspomnisz w build.xml.',
    2: 'zip pakuje tylko podane pliki. Manifest dodaje dopiero jar. Poza tym oba zadania tworzą archiwum w tym samym formacie.',
    3: 'update="true" dodaje i podmienia, ale nie usuwa. Bez niego JAR powstałby od nowa, z samych istniejących plików. Do wydania go nie używaj, bo klient dostanie dawno usunięty kod.',
    4: 'Element classes umieszcza pliki w WEB-INF/classes. Tam szuka ich Tomcat. Klasa na samej górze WAR byłaby dla serwera zwykłym plikiem do pobrania.',
    5: 'Manifest ma postać „nazwa: wartość”, więc loadproperties umie go wczytać prosto z archiwum. Tak sprawdzisz w budowaniu, czy wpis naprawdę tam jest.',
    6: 'Domyślnie Ant dodałby oba wpisy bez błędu, a Java czytałaby tylko jeden. Dzięki fail dowiadujesz się od razu, a nie od klienta.',
    7: 'Do uruchomienia wystarczy Java. Rozmiar nie ma tu znaczenia, liczy się zawartość. Własną Javę dołącza dopiero jlink albo jpackage.',
    8: 'Mały JAR szuka bibliotek obok siebie. Wysyłaj go razem z lib w jednym ZIP-ie, a nikt nie skopiuje samej połowy programu.',
    9: 'Dlatego program da się uruchomić z dowolnego miejsca, jeśli lib leży obok niego. Bieżący katalog liczy się przy -cp, i stąd pomyłka.',
    10: 'Java nie zagląda do JAR-a w JAR-ze i nawet o tym nie ostrzega. Spring Boot potrafi, bo ma własny program startowy.',
    11: 'Java przeczytała tylko pierwszy plik o tej nazwie. Trzeba połączyć ich treść. Zły podpis albo Main-Class dałyby błąd, a tu jest cisza.',
    12: 'Czyta go ServiceLoader, a potem tworzy obiekty tych klas. Tak działają np. sterowniki JDBC. Kto ich używa, nie jest nigdzie zapisane.',
    13: 'Dwa sterowniki mają plik o tej samej nazwie, a odczytany zostanie jeden. Połącz ich treść. Sama klasa sterownika nadal jest w środku.',
    14: 'Podpis dotyczył innego pliku i do nowego nie pasuje. Pomiń META-INF/*.SF, *.RSA i *.DSA. Klas nie ruszaj, są w porządku.',
    15: 'Oryginał sprawdzisz przez jarsigner -verify. Potem możesz podpisać cały duży JAR własnym kluczem, bo to ty odpowiadasz za nową całość.',
    16: 'Kod nadal każdy może obejrzeć. Podpis mówi tylko, od kogo jest i że go nie zmieniono. Złośliwy program też może być podpisany.',
    17: 'Kto ma klucz i hasło, może podpisać złośliwy program twoim nazwiskiem. Plik w Git zobaczy każdy, a z historii nie da się go łatwo usunąć.',
    18: 'Tam zwykłe JAR-y leżą w całości. Serwer umie je wczytać, w przeciwieństwie do zwykłej Javy. Własne klasy leżą obok, w WEB-INF/classes.',
    19: 'Serwer nie wydaje bezpośrednio niczego z WEB-INF, nawet gdy ktoś zna adres. Dlatego trzyma się tam klasy i ustawienia.',
    20: 'Wyjątkiem jest WAR ze Spring Boot, który ma serwer i program startowy w środku. Zmiana rozszerzenia nie zmieni układu katalogów, a klasy nadal będą w WEB-INF.',
    21: 'Przydaje się tylko przy kompilacji. W Mavenie to scope provided. Dwie kopie dają dziwne błędy rzutowania klas o tej samej nazwie.',
    22: 'modificationtime wpisuje stałą datę. Wtedy inni mogą sprawdzić, czy plik powstał z tego kodu. Same klasy są takie same za każdym razem.',
    23: 'Biblioteki rzadko się zmieniają. Docker korzysta z tego przez osobne warstwy. Przy dziesięciu wydaniach dziennie różnica robi się duża.',
    24: 'Po zmianie kodu wysyłasz i budujesz tylko ostatnią, małą warstwę. Odwrotna kolejność też zadziała, ale każda zmiana kodu odnowi biblioteki.',
    25: 'Klient nie musi instalować Javy. Obraz działa jednak tylko na jednym typie systemu. Instalator z takiego obrazu robi dopiero jpackage.',
    26: 'Potrzebne moduły wypisze jdeps --print-module-deps. To część samej Javy, więc dopisanie do Class-Path nic nie da: klasy trzeba dołączyć w jlink.',
    27: 'Np. plik .msi w Windows albo .deb w Linuksie. W środku jest też Java. Klient instaluje program jak każdy inny, bez wiersza poleceń.',
    28: 'Nowsza Java weźmie klasę z versions/21, a starsza zwykłą. Samo --release 21 sprawiłoby, że Java 17 w ogóle nie ruszy.',
    29: 'Osobno, bo do działania programu źródła nie są potrzebne. Kompilator też czyta klasy ze zwykłego JAR, a nie pliki .java.',
    30: 'Stara klasa zostanie w archiwum, a kod, który jej używa, będzie u ciebie działał. Dodanie i zmiana pliku działają poprawnie.',
    31: 'Atrybut src znaczy „zajrzyj do środka”. Cały plik włoży zwykły fileset lub zipfileset z dir albo file, ale Java go tam nie zobaczy.',
    32: 'Na dysku nic się nie zmienia, tylko ścieżka w archiwum. Po rozpakowaniu pliki nie wysypią się między inne w tym samym katalogu.',
    33: 'Spacja jest wymagana przez format. Element manifest w Ancie zapisze ją poprawnie za ciebie, więc nie pisz tego pliku ręcznie.',
    34: 'Podaje się pełną nazwę klasy, a nie nazwę pliku. Java szukałaby pakietu shop.App i klasy o nazwie class. Kropki są tu właściwe.',
    35: 'IDE uruchamia klasy z katalogu, bez archiwum. Przewidź to w programie i wypisz np. „wersja nieznana”, zamiast pokazywać null.',
    36: 'Dlatego dopisz numer commita do manifestu podczas budowania. Nazwy klas, metod i zasobów są w archiwum zawsze i łatwo je odczytać.',
    37: 'Java trzyma ten plik otwarty, a następna wersja i tak go zastąpi. Dane trzymaj w osobnym katalogu, którego położenie podasz w ustawieniach.',
    38: 'Inne programy z tego samego pliku uruchomisz przez java -cp app.jar Repair. Metod main może być w środku wiele, ale tylko jedna z nich jest domyślna.',
    39: 'Nie wkładaj do niego haseł. Dekompilator odtworzy niemal cały kod. Podpis chroni przed zmianą, a nie przed czytaniem.',
    40: 'Pliki LICENSE z różnych bibliotek mają tę samą nazwę, więc zapisz je pod różnymi. Własnego kodu ta licencja nie każe ujawniać.',
    41: 'Własny plik ustawień umieść jako pierwszy, a cudze pomiń. Inaczej logi mogą zniknąć albo pójść w miejsce wybrane przez obcą bibliotekę.',
    42: 'Po rozpakowaniu powtórzeń już nie widać, bo jeden plik nadpisuje drugi. Polecenie czyta spis archiwum, gdzie są oba wpisy.',
    43: 'Leżą w BOOT-INF/lib, więc pliki o tych samych nazwach się nie nadpisują. Zwykła Java by ich nie znalazła, pomaga program startowy.',
    44: 'Potrzebuje do tego ustawienia ServicesResourceTransformer. Bez niego po cichu zgubi wpisy tak samo jak ręczne pakowanie. surefire uruchamia testy, a compiler tylko kompiluje.',
    45: 'Przydaje się głównie autorom bibliotek i wtyczek. Nazwa pakietu jest inna, więc Java widzi dwie różne klasy. Licencja nadal obowiązuje.',
    46: 'Windows nie zna prawa uruchamiania, więc trzeba je wpisać do archiwum. fixcrlf naprawia inny kłopot: końce linii i komunikat z ^M.',
    47: 'Dzięki temu skrypt startowy od razu da się uruchomić. ZIP Linux też otworzy, ale część programów gubi przy tym prawa.',
    48: 'W sh: "$(dirname "$0")/app.jar". Cudzysłowy chronią przed spacjami. CLASSPATH nie pomoże, bo przy -jar jest pomijany.',
    49: 'Ważne w Dockerze i systemd: program może się spokojnie zamknąć. Bez exec sygnał trafia do skryptu, a Java zostaje zabita po limicie czasu.',
    50: 'Zysk zwykle jest mały, bo klasy są już dobrze spakowane. Więcej daje usunięcie zbędnych bibliotek. Na szybkość działającego programu to w praktyce nie wpływa.',
    51: 'Często jest tam sterownik dla wszystkich systemów albo biblioteka, której nikt nie używa. Twój 1 MB nie ma tu żadnego znaczenia.',
    52: 'Refleksji nie widać w zwykłej analizie, bo nazwa klasy to tylko tekst. Takie klasy trzeba wpisać na listę wyjątków i uruchomić testy.',
    53: 'Wykrywa brak bibliotek, zasobów i zły Main-Class. Trwa kilka sekund. Poprawności obliczeń nie sprawdzi, od tego są testy.',
    54: 'app.jar → app-1.4.0.jar. Powrót do poprzedniej wersji to zmiana dowiązania, a skrypt startowy zostaje bez zmian.',
    55: 'Java doczytuje klasy później i trafia w plik o innej budowie. Zapisz nowy plik obok i uruchom program ponownie.',
    56: 'Zatrzymaj program. Dlatego też ant clean czasem zawodzi. Prawa administratora nic nie zmienią, dopóki ktoś plik czyta.',
    57: 'Częsta przyczyna to literówka w basedir lub includes. Domyślnie powstałby plik z samym manifestem i napis BUILD SUCCESSFUL.',
    58: 'Klient powinien umieć uruchomić program bez pytania cię o polecenie. Kod i build.xml nic mu nie dadzą, a hasła nie mogą wyjść z firmy.',
    59: 'Paczka trafia do wielu osób, więc nie może mieć żadnych sekretów. Adresy serwerów z produkcji też nie są dla wszystkich.',
    60: 'Ant porównuje daty. Plik ze starszą datą, np. skopiowany, może zostać pominięty. Pomaga ant clean, który usuwa stare archiwum.',
    61: 'Kilka takich plików i tak by się nadpisało, a ten, który wygra, nie zna reszty pakietów. Na zwykłym classpath nikt go nie czyta.',
    62: 'Bez tego Java zgaduje ją z nazwy JAR-a, a ta może się zmienić. Wtedy każdy, kto wpisał ją w module-info, musi poprawiać swój kod.',
    63: 'Pod jednym numerem zawsze ma być ten sam plik. Inaczej nikt nie wie, co ma, a zgłoszenia błędów z „1.4.0” dotyczą dwóch programów.',
    64: 'Zbuduj raz i ten sam plik przenoś dalej: test, próba, produkcja. Drugie budowanie może użyć innej Javy albo biblioteki.',
    65: 'Np. Nexus albo GitHub Releases. Git nie jest dobry do dużych plików: każda wersja zostaje w historii i spowalnia pobieranie.',
    66: 'Pokaże go javap -v. Prościej wpisać wymaganą wersję do instrukcji. Bez tego klient zobaczy UnsupportedClassVersionError.',
    67: 'Pilnuje wersji klas i tego, żeby nie użyć metod z nowszej Javy. Samo source sprawdza składnię, a listy dostępnych metod już nie.',
    68: 'Plik mógł już trafić do innych. Samo usunięcie kopii nie wystarczy, a hasło do pliku można zgadywać bez końca na własnym komputerze.',
    69: 'Różnią się tylko ustawienia podane z zewnątrz. Budowanie od nowa z tego samego kodu nie daje tej pewności, bo zmienia się otoczenie.',
    70: 'Nowsze serwery czytają adnotacje, np. @WebServlet, więc web.xml nie jest konieczny. Zadanie pyta o niego ze starego przyzwyczajenia.',
    71: 'Każda aplikacja ma własne klasy. Katalog lib Tomcata jest wspólny dla wszystkich, więc dwie wersje spotkałyby się w jednym miejscu.',
    72: 'Plik o nazwie ROOT.war działa pod samym adresem /. Zmiana nazwy pliku zmienia więc adres, i linki klientów mogą przestać działać.',
    73: 'Pakuj tylko biblioteki z listy uruchomienia, a nie z listy testów. Jeśli program bez JUnit się nie kompiluje, to znak złego importu.',
    74: 'Podaj includes="*.jar" excludes="*-sources.jar". Zadanie rozpakuje każde archiwum, które znajdzie, także przypadkowy ZIP z notatkami.',
    75: 'Cudze pliki services trzeba przy tym pominąć, inaczej nazwy się powtórzą. duplicate="add" właśnie zostawia dwa wpisy, a Java czyta jeden.',
    76: 'Zniknięcie wpisu w services nie daje błędu przy starcie, więc trzeba użyć tej funkcji. Testy na klasach korzystają z osobnych JAR-ów.',
    77: 'Dodaj atrybut albo uruchom przez java -cp app.jar shop.App. Brak metody main daje inny komunikat, z nazwą klasy.',
    78: 'Zmieniaj build.xml, wtedy każda następna wersja będzie dobra. Ręczna poprawka pomoże raz, a potem błąd wróci i nikt nie pamięta dlaczego.',
    79: 'Ceną jest zależność od wersji serwera i wspólne awarie: jedna aplikacja może zużyć pamięć wszystkich. Java też jest wspólna, więc jej zmiana dotyczy wszystkich naraz.',
    80: 'Dobrze pasuje to do kontenerów: jedna aplikacja, jeden proces. WAR nadal działa, a JAR z serwerem w środku bywa nawet większy.',
    81: 'Różne programy dla każdego klienta szybko stają się nie do utrzymania: każdą poprawkę trzeba robić i testować wiele razy.',
    82: 'Na górze JAR powinien być shop/App.class. Popraw basedir na build. Java szuka klasy według pakietu, a katalogu build w nim nie ma.',
    83: 'Opcja -p wypisuje treść na ekran i nie tworzy pliku. jar --list pokaże tylko nazwę, a dla cat archiwum jest jednym zwykłym plikiem.',
    84: 'Dodaj do celu release warunek, który odrzuci taki numer. Pod tą samą nazwą SNAPSHOT jutro może kryć się zupełnie inny program.',
    85: 'Różne programy mogą wybrać inny, więc u ciebie i u klienta wynik bywa różny. Nie dopuszczaj do powtórzeń: duplicate="fail".',
    86: 'Dodaj, że Spring Boot zwykle robi JAR z serwerem w środku. Zwykły WAR odwrotnie: własnego serwera nie ma i czeka, aż ktoś wgra go np. do Tomcata.',
    87: 'Podaj przykład: narzędzie do pobrania i serwer wdrażany codziennie. Pytający chce usłyszeć, od czego zależy wybór, a nie jedną nazwę.',
    88: 'Nazwy są różne, więc dla copy to dwa osobne pliki. Najpierw usuń dist albo użyj sync na katalogu dist/lib. Inaczej Java może wczytać starą wersję.',
    89: 'Dlatego podaj gotowe polecenie sha256sum -c w instrukcji. Java przy starcie sumy nie zna, a zepsuty plik zwykle po prostu nie ruszy.',
    90: 'JAR jest wspólny, ale sama Java jest inna dla każdego systemu. Budowanie na serwerze CI z Linuksem i Windows załatwia oba naraz.',
    91: 'Zwykłej Javy pilnuje administrator, a tej z paczki musisz pilnować ty. Poprawki bezpieczeństwa Javy wychodzą co kilka miesięcy.',
    92: 'Skanery często nie widzą bibliotek w dużym JAR, więc prowadź ich listę (SBOM). Przy java -jar wersja położona obok nie zostanie użyta.',
    93: 'Gdy ktoś ogłosi lukę, od razu wiesz, czy cię dotyczy. Bez takiej listy trzeba rozpakowywać każdy wydany program i zgadywać.',
    94: 'Lista pokazuje zawartość: zasoby, testy, powtórzenia. Działanie sprawdzą tylko testy i uruchomienie, bo spis nazw nic nie mówi o wynikach.',
    95: 'Wtedy nie da się wydać złej paczki przez nieuwagę. Instrukcję ktoś w końcu pominie, a program po starcie sprawdza za późno.',
    96: 'Każdy krok sprawdza wynik poprzedniego, a na końcu testujesz to, co dostanie klient. Po wysyłce na sprawdzanie jest już za późno.',
    97: 'Przy java -jar CLASSPATH nie działa, więc zwykle po prostu nie użyto tej funkcji. Klasy wczytują się dopiero przy pierwszym użyciu.',
    98: 'Całość da się zapisać jako jeden cel verify. Napis BUILD SUCCESSFUL i podpis nie mówią nic o tym, czy program się uruchomi.',
    99: 'Dlatego po zbudowaniu dużego JAR sprawdź najważniejsze funkcje. update zostawia stare klasy, a podpis niczego nie ukrywa.',
    100: 'Ta kolejność myślenia przyda się też przy Mavenie, Gradle i Dockerze. Wysyłanie całego projektu to ryzyko wycieku haseł i kodu.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: trzy paczki i uruchomienie z innego miejsca', t: 'Ten sam program pakujemy na trzy sposoby, kopiujemy do osobnych katalogów i uruchamiamy tam. Tak jak zrobi to klient.\n\n1. **Biblioteka w środku JAR-a.** Plik `lib/tool.jar` jest w archiwum, ale Java szuka go obok. Błąd.\n2. **Biblioteka obok.** Ten sam wpis `Class-Path`, a program działa. Działa też wtedy, gdy stoisz w innym katalogu, bo ścieżka liczy się od pliku JAR.\n3. **Duży JAR.** Jeden plik wystarcza.\n4. **Wersja z manifestu.** Program pyta o nią przez `getImplementationVersion()`. Przy zgłoszeniu usterki od razu wiesz, co ma klient.\n5. **`update="true"`.** Usuwamy ze źródeł klasę `Old`, budujemy klasy od zera i dopakowujemy do starego archiwum. Klasa `Old` nadal w nim jest. Archiwum do wydania twórz zawsze od nowa.', k: String.raw`=== tool/Tool.java ===
package tool;
public class Tool { public static String name() { return "biblioteka"; } }
=== src/shop/App.java ===
package shop;
public class App {
    public static void main(String[] args) {
        System.out.println("wersja " + App.class.getPackage().getImplementationVersion() + ", " + tool.Tool.name());
    }
}
=== src/shop/Old.java ===
package shop;
class Old { }
=== build.xml ===
<project default="all">
    <property name="version" value="1.4"/>
    <target name="classes">
        <delete dir="tmp"/><delete dir="build"/>
        <mkdir dir="tmp"/><mkdir dir="build"/><mkdir dir="lib"/>
        <javac srcdir="tool" destdir="tmp" includeantruntime="false"/>
        <jar destfile="lib/tool.jar" basedir="tmp"/>
        <javac srcdir="src" destdir="build" classpath="lib/tool.jar" includeantruntime="false"/>
    </target>
    <target name="all" depends="classes">
        <manifestclasspath property="cp" jarfile="app.jar"><classpath location="lib/tool.jar"/></manifestclasspath>
        <manifest file="manifest.txt">
            <attribute name="Main-Class" value="shop.App"/>
            <attribute name="Class-Path" value="${D}{cp}"/>
            <section name="shop/"><attribute name="Implementation-Version" value="${D}{version}"/></section>
        </manifest>
        <jar destfile="a/app.jar" manifest="manifest.txt">
            <fileset dir="build"/>
            <zipfileset dir="lib" prefix="lib"/>
        </jar>
        <jar destfile="b/app.jar" manifest="manifest.txt" basedir="build"/>
        <copy file="lib/tool.jar" todir="b/lib"/>
        <jar destfile="c/app.jar" manifest="manifest.txt">
            <fileset dir="build"/>
            <zipfileset src="lib/tool.jar" excludes="META-INF/**"/>
        </jar>
    </target>
    <target name="update" depends="classes">
        <jar destfile="b/app.jar" basedir="build" update="true"/>
    </target>
</project>
=== polecenia ===
ant
# BUILD SUCCESSFUL
java -jar a/app.jar                       # błąd
# Exception in thread "main" java.lang.NoClassDefFoundError: tool/Tool
java -jar b/app.jar
# wersja 1.4, biblioteka
java -jar c/app.jar
# wersja 1.4, biblioteka
rm src/shop/Old.java
ant update
# BUILD SUCCESSFUL
jar --list --file b/app.jar | grep class
# shop/App.class
# shop/Old.class`,
    grafika: { plik: 'ktora-paczka', svg: ['tabele', { title: 'Cztery paczki u klienta', alt: 'Tabela czterech sposobów pakowania. Mały JAR bez biblioteki i JAR z biblioteką schowaną w środku nie działają. Mały JAR z katalogiem lib obok i duży JAR działają. Obraz z jlink nie wymaga nawet zainstalowanej Javy.', note: 'Sprawdzaj w pustym katalogu. W projekcie działa prawie wszystko.', tables: [{ name: 'Co dostaje klient i czy to działa', cols: ['paczka', 'biblioteka', 'Java klienta', 'działa?'], rows: [['mały JAR', 'zapomniana', 'potrzebna', 'nie'], ['JAR w JAR-ze', 'schowana w środku', 'potrzebna', 'nie'], ['mały JAR i lib', 'obok pliku', 'potrzebna', 'tak'], ['duży JAR', 'wsypana do środka', 'potrzebna', 'tak'], ['jlink', 'wsypana', 'niepotrzebna', 'tak']], cell: { '0,3': 'no', '1,3': 'no', '2,3': 'ok', '3,3': 'ok', '4,3': 'ok', '4,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wydanie, które da się powtórzyć', t: 'Cel `release` tworzy paczkę ZIP z programem, biblioteką i instrukcją. Obok zapisuje sumę kontrolną i sam sprawdza wynik.\n\n1. **Numer wersji jest wymagany.** Bez `-Dversion=…` cel się zatrzymuje. Nie powstanie plik o nazwie z `${version}` w środku.\n2. **`duplicate="fail"`** przerywa, gdy dwa pliki mają w archiwum tę samą nazwę.\n3. **Stała data.** `modificationtime` wpisuje we wszystkie pliki ten sam czas. Dzięki temu dwa budowania dają identyczny plik i tę samą sumę.\n4. **Suma SHA-256.** Klient może sprawdzić, czy pobrał dokładnie to, co wydałeś.\n5. **`verify`** rozpakowuje ZIP w osobnym katalogu i uruchamia stamtąd program. Jeśli zapomnisz biblioteki, dowiesz się teraz, a nie od klienta.\n\nPorównaj sumę z obu budowań. Gdy usuniesz `modificationtime`, będą różne, choć kod jest ten sam.', k: String.raw`=== tool/Tool.java ===
package tool;
public class Tool { public static String name() { return "biblioteka"; } }
=== src/App.java ===
public class App {
    public static void main(String[] args) { System.out.println("Sklep dziala, " + tool.Tool.name()); }
}
=== README.txt ===
Uruchom: java -jar app.jar
=== build.xml ===
<project default="release">
    <property name="date" value="2027-01-01 12:00"/>
    <target name="check">
        <fail unless="version" message="Podaj wersje: ant -Dversion=1.4"/>
        <property name="zip" value="dist/sklep-${D}{version}.zip"/>
    </target>
    <target name="package" depends="check">
        <delete dir="build"/><delete dir="dist"/>
        <mkdir dir="build/tool"/><mkdir dir="build/app"/><mkdir dir="build/out/lib"/><mkdir dir="dist"/>
        <javac srcdir="tool" destdir="build/tool" includeantruntime="false"/>
        <jar destfile="build/out/lib/tool.jar" basedir="build/tool" modificationtime="${D}{date}"/>
        <javac srcdir="src" destdir="build/app" classpath="build/tool" includeantruntime="false"/>
        <jar destfile="build/out/app.jar" basedir="build/app" modificationtime="${D}{date}" duplicate="fail">
            <manifest>
                <attribute name="Main-Class" value="App"/>
                <attribute name="Class-Path" value="lib/tool.jar"/>
                <attribute name="Implementation-Version" value="${D}{version}"/>
            </manifest>
        </jar>
        <copy file="README.txt" todir="build/out"/>
        <zip destfile="${D}{zip}" basedir="build/out" modificationtime="${D}{date}" duplicate="fail"/>
        <checksum file="${D}{zip}" algorithm="SHA-256" fileext=".sha256"/>
    </target>
    <target name="verify" depends="package">
        <unzip src="${D}{zip}" dest="build/klient"/>
        <java jar="build/klient/app.jar" fork="true" dir="build/klient" failonerror="true"/>
    </target>
    <target name="release" depends="verify">
        <echo>Gotowe: ${D}{zip}</echo>
    </target>
</project>
=== polecenia ===
ant                                        # błąd
# BUILD FAILED
# build.xml:4: Podaj wersje: ant -Dversion=1.4
ant -Dversion=1.4
# [java] Sklep dziala, biblioteka
# [echo] Gotowe: dist/sklep-1.4.zip
# BUILD SUCCESSFUL
cp dist/sklep-1.4.zip.sha256 pierwsza.txt
sleep 2
ant -Dversion=1.4
# BUILD SUCCESSFUL
cmp dist/sklep-1.4.zip.sha256 pierwsza.txt && echo "ta sama suma"
# ta sama suma
unzip -Z1 dist/sklep-1.4.zip | sort
# README.txt
# app.jar
# lib/
# lib/tool.jar` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`NoClassDefFoundError` dopiero u klienta.** Biblioteki nie ma obok albo jest schowana w środku JAR-a.\n- **„Invalid signature file digest”.** Do dużego JAR-a trafiły cudze pliki `.SF` i `.RSA`.\n- **„No suitable driver” tylko w dużym JAR.** Zgubił się jeden z plików `META-INF/services`.\n- **Usunięta klasa wróciła.** Archiwum było dopakowane przez `update="true"`.\n- **Program działa tylko z katalogu projektu.** Czyta plik ze ścieżki względnej, a nie z `Class-Path`.\n- **Klient ma „1.4” i kolega ma „1.4”, a działają inaczej.** Pod jednym numerem wydano dwa pliki.\n- **Suma kontrolna jest za każdym razem inna.** W archiwum są daty plików. Dodaj `modificationtime`.\n- **Powstał plik `sklep-${version}.zip`.** Nikt nie podał wersji, a zabrakło `<fail unless="version">`.' },
];
