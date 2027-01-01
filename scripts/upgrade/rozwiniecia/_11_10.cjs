// 11/10 Szukanie usterek w Ancie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Budowanie nie działa. Zamiast zmieniać coś na ślepo, przeczytaj komunikat i zawęź miejsce. W tej lekcji naprawisz 30 zepsutych projektów. Te same kroki zadziałają później w Mavenie i Gradle.\n\nPo tej lekcji będziesz umieć:\n\n- odczytać z komunikatu plik, linię i powód,\n- wybrać poziom szczegółów logu,\n- znaleźć usterkę, o której Ant milczy,\n- wyjaśnić, dlaczego działa u ciebie, a na serwerze nie,\n- zabezpieczyć projekt, żeby ten sam błąd nie wrócił.' },
    2: { t: '- **Błąd z komunikatem**: Ant podaje plik i linię. To najłatwiejszy przypadek.\n- **Cisza**: cel się pominął albo właściwość ma literówkę. Jest `BUILD SUCCESSFUL`, ale brakuje wyniku.\n- **„U mnie działa”**: kod jest ten sam, różni się komputer.\n\nZacznij od ustalenia, który to rodzaj. Przy błędzie czytasz komunikat. Przy ciszy potrzebujesz `ant -v`. Przy trzecim porównujesz dwa komputery, a do `build.xml` zaglądasz na końcu.' },
    3: { t: 'Lekarz najpierw pyta, co boli, potem bada, a na końcu przepisuje lek. Tutaj też: najpierw komunikat, potem dokładniejszy log, a na końcu jedna zmiana. Pięć zmian naraz to pięć leków: nie wiesz, który pomógł.\n\nI jeszcze jedno: objaw bywa daleko od przyczyny. Boli noga, a winny jest kręgosłup. `javac` zgłasza brak katalogu `${src.dir}`, a winna jest właściwość, której nikt nie ustawił.' },
    4: { t: 'Zawsze ta sama droga: powtórz błąd, przeczytaj pierwszy komunikat, zawęź miejsce, zmień jedną rzecz i sprawdź tym samym poleceniem:' },
    5: { t: 'Wypisz wartości tuż przed zepsutym miejscem. Nawiasy pokażą zbędną spację. Zapis `${out}` w wyniku znaczy, że takiej właściwości nie ma. Ant nie uważa tego za błąd, więc zawiedzie dopiero następne zadanie:' },
    6: { t: 'Zacznij od zwykłego logu. `-v` wystarcza prawie zawsze: powie, dlaczego coś pominięto i która wartość wygrała. `-d` zostaw na koniec, bo wśród setek linii trudniej coś znaleźć:' },
    7: { t: 'Plik i linia, potem powód. Przy literówce Ant sam podpowiada, co sprawdzić. Czytaj cały początek, bo przy `import` błąd może być w innym pliku niż `build.xml`:' },
    8: { t: 'Nie uruchamia żadnego celu. Pokazuje wersję Anta i Javy, biblioteki i dostępne zadania. Porównaj raport z dwóch komputerów, gdy u jednej osoby działa, a u drugiej nie. Częsta różnica to `JAVA_HOME` wskazujące inną Javę niż polecenie `java`. Przed wysłaniem sprawdź, czy nie ma w nim prywatnych danych.' },
    9: { t: '- Przejmujesz stary projekt: `ant -p` i `ant -v` pokażą, co się dzieje.\n- Serwer CI świeci na czerwono, a u ciebie jest zielono. Zbuduj ze świeżej kopii: szybko wyjdą pliki spoza Git.\n- Paczka powstała, ale brakuje w niej klas.\n- Budowanie z minuty zrobiło się dziesięciominutowe. Najpierw zmierz, potem przyspieszaj.' },
    10: { t: '- Literówka we właściwości nie jest błędem. Ant utworzy nawet katalog o nazwie `${out}`.\n- Literówka w `if` po cichu pomija cel.\n- `java` i `exec` bez `failonerror="true"` ukrywają błąd programu.\n- Zły `depends` psuje cały plik, także cele, których nie uruchamiasz.\n- Zbiór plików, do którego nic nie pasuje, to dla Anta poprawny wynik.\n- Stare klasy w `build` ukrywają brak źródeł. Dlatego po dziwnym błędzie, a także przed wydaniem, buduj od zera.' },
    11: { t: 'Program się nie uruchomił, a budowanie jest zielone. Serwer CI patrzy tylko na kod wyjścia, więc pójdzie dalej, czasem prosto do wdrożenia:' },
    12: { t: 'Zatrzymaj budowanie i sprawdź potrzebne wartości na początku. Dobry komunikat mówi, czego brakuje i jak to naprawić. Potem raz celowo wywołaj błąd, żeby upewnić się, że kontrola działa:' },
    13: { t: '- Nie znam projektu: `ant -p`.\n- Nie wiem, dlaczego coś pominięto: `ant -v`.\n- Inny wynik na innym komputerze: `ant -diagnostics`.\n- Chcę zobaczyć wszystkie zepsute cele naraz: `ant -k a b c`.\n- Coś trwa za długo: `ProfileLogger`.\n- Wczoraj działało, dziś nie: `git bisect`. A gdy w Git nic się nie zmieniło, szukaj poza nim: wersji, serwerów i certyfikatów.' },
    15: { t: '- Czytaj pierwszy błąd, bo następne często są jego skutkiem.\n- Zawężaj miejsce i zmieniaj jedną rzecz naraz.\n- Najgroźniejsza jest cisza, więc dodaj `fail` i `failonerror`.\n- Po naprawie zostaw kontrolę i krótki opis: objaw, przyczyna, rozwiązanie.' },
  },
  o: {},
  w: {
    1: 'Ant nie zgłasza nieznanej właściwości, tylko zostawia jej zapis. Ten sam tekst trafiłby do nazwy katalogu. Dolar i klamry w wyniku to zawsze znak literówki lub złej kolejności.',
    2: 'Właściwość ustawia się raz, a drugi zapis jest pomijany. Powie o tym dopiero ant -v: „Override ignored”. To odwrotnie niż przy zmiennej w Javie.',
    3: 'Właściwości redy nie ma, więc cel check jest pomijany bez błędu. Cel start działa dalej. Kontrola, która miała chronić, po cichu przestała istnieć.',
    4: 'Literówka w depends dotyczy celu, którego nie uruchamiasz bezpośrednio, ale Ant sprawdza zależności przed startem. Dlatego nie zobaczysz nawet „a”.',
    5: 'Pierwszy cel kończy się błędem, więc start się nie wykona. Reszta celów też nie. Napis „stop” pojawi się już w samym opisie błędu.',
    6: 'Jeden brakujący nawias lub import potrafi wywołać wszystkie następne. Popraw go i skompiluj ponownie. Często z czterdziestu błędów zostaje jeden albo żaden.',
    7: 'Tu to literówka. Przy zadaniach z dodatkowych bibliotek taki sam komunikat oznacza brak ich pliku JAR, np. przy ivy:resolve. Liczba 7 to linia, a nie kod wyjścia.',
    8: 'Nazwa zadania jest dobra, zła jest nazwa atrybutu. Dokumentacja zadania zawiera ich pełną listę. Nowszą wersję podejrzewaj dopiero wtedy, gdy atrybut naprawdę tam jest.',
    9: 'Lista pokazuje cele z opisami. Dodaj -v, żeby zobaczyć też te bez opisu. To szybsze niż czytanie pliku, zwłaszcza gdy cele pochodzą z kilku importów.',
    10: 'Dopisek „used from” wskazuje miejsce w pliku. Bez niego sprawdzasz własne polecenie. Terminal jest tu w porządku, bo cel jar został znaleziony.',
    11: 'Usuń zbędne depends. Zwykle paczka potrzebuje kompilacji, a nie odwrotnie. Dopóki koło istnieje, nie ruszy żaden cel, który przez nie przechodzi. Importy w Javie nie mają z tym związku.',
    12: 'Linia mówi, gdzie czytnik się pogubił. Brakujące zamknięcie bywa dużo wyżej, bo aż do tego miejsca wszystko wyglądało na zwykłe zagnieżdżenie.',
    13: 'Sama wersja to ant -version. Podobne skróty łatwo pomylić. Z -v zobaczysz kolejność celów, pominięte pliki i właściwości, których nie dało się nadpisać.',
    14: 'Zacznij od -v. Log z -d bywa tak długi, że sam utrudnia szukanie. Może też zawierać wartości właściwości, więc uważaj przy hasłach. Mniej tekstu daje -q.',
    15: 'Przydatne w skryptach. Do szukania przyczyny lepiej wrócić do zwykłego logu, bo -q ukrywa nazwy celów i nie wiadomo, gdzie praca stanęła.',
    16: 'Ant porównuje daty plików. Komunikat widać dopiero z -v. Gdy mimo to działa stary kod, sprawdź, czy patrzysz na ten sam katalog, do którego kompilujesz.',
    17: 'Bez tego Ant tylko wypisuje „Java Result: 1” i idzie dalej. Serwer CI uzna to za sukces. Zawsze dopisuj ten atrybut, gdy dodajesz java lub exec.',
    18: 'To dwie najczęstsze przyczyny. Sprawdź w build, czy plik .class naprawdę tam jest. Do metody main Java jeszcze nie doszła, bo nie znalazła klasy.',
    19: 'Nie wykonuje żadnego celu. Podaje wersje, biblioteki i dostępne zadania. Przydaje się, gdy ten sam plik zachowuje się inaczej na dwóch komputerach.',
    20: 'Raport zawiera nazwę użytkownika w ścieżkach i ustawienia proxy. Wklej tylko potrzebny fragment. Wpis na forum trudno potem usunąć ze wszystkich kopii.',
    21: 'Na końcu i tak będzie BUILD FAILED. Zobaczysz jednak kilka problemów naraz, zamiast naprawiać jeden i dopiero wtedy odkrywać następny.',
    22: '-k pomija tylko to, co zależy od zepsutego celu. Niezależne cele działają dalej. Spakowanie połowy klas dałoby plik, który wygląda dobrze, a nie działa.',
    23: 'Opcja -l kieruje cały log do pliku. Uwaga: -f wskazuje plik budowania, więc Ant próbowałby wczytać log.txt jako XML. Na ekranie nic wtedy nie zobaczysz.',
    24: 'Ustaw loglevel="verbose", a na ekranie nadal będzie krótko. Dzięki temu masz szczegóły jednego podejrzanego kroku, a nie całego budowania.',
    25: 'Spacja na końcu wiersza w pliku properties wchodzi do wartości, a gołym okiem jej nie widać. Zapis [build ] od razu ją zdradza, a [] pokazuje pustą wartość.',
    26: 'Properties usuwa spacje z początku wartości, a z końca nie. Edytor może czyścić je przy zapisie. Powstaną dwa katalogi, które na liście wyglądają tak samo.',
    27: 'Wygrywa pierwszy: -D, plik properties lub import. ant -v pokaże „Override ignored”. Szukaj więc wyżej w pliku i w tym, co jest importowane.',
    28: 'Potem sprawdź pliki, których nie ma w Git, i wielkość liter w nazwach. Commit jest ten sam, więc różnica musi leżeć w otoczeniu, a nie w kodzie.',
    29: 'Windows uznaje obie nazwy za tę samą. Popraw nazwę przez git mv, bo zwykłej zmiany samej wielkości liter Git na Windows może nie zauważyć.',
    30: 'git status --ignored pokaże pliki spoza repozytorium, np. bibliotekę w lib. Mógł je ukryć wpis w .gitignore. Świeża kopia jest tym, co widzi serwer.',
    31: 'Podaj kodowanie wprost, a wynik nie będzie zależał od komputera. Usuwanie polskich znaków z tekstów tylko ukryje to ustawienie do następnego razu.',
    32: 'Ustaw release na wersję Javy klienta albo poproś o aktualizację. Nowsza Java uruchamia starsze klasy, ale nie odwrotnie. Wersja Anta nie ma tu znaczenia.',
    33: 'Z -noinput pytanie od razu kończy się błędem. Hasło podaj przez sekret CI. Dłuższy limit nic nie da, bo na serwerze nikt nie siedzi przy klawiaturze.',
    34: 'ProfileLogger podaje czas każdego zadania. Bez pomiaru łatwo przyspieszyć nie to, co trzeba. Często winny jest jeden krok, np. pobieranie albo zbędny clean.',
    35: 'Ant szuka App.class w destdir. Gdy zawsze jest pusty albo pliki trafiają gdzie indziej, wszystko wygląda na nowe. Sprawdź też, czy klasa leży w katalogu swojego pakietu.',
    36: 'Zwykle została klasa usunięta ze źródeł. Dlatego CI buduje zawsze od zera. Sam clean jest w porządku: on tylko pokazał kłopot, który już był.',
    37: 'Ścieżka w JAR liczy się od basedir i musi odpowiadać pakietowi klasy. Zmiana Main-Class nie pomoże, bo klasa ma w środku zapisaną swoją nazwę.',
    38: 'Zero plików to dla Anta poprawny wynik. Dodaj kontrolę z resourcecount. Sprawdź dir i to, czy wzorzec ma **/ dla podkatalogów.',
    39: 'Dla jednego pliku jest błąd, a dla fileset cisza. Stąd wiele pomyłek. Gdy brak pliku ma być dozwolony, dopisz failonerror="false" i powód.',
    40: 'Przy zadaniach takich jak delete bywa to uzasadnione. Zapisz wtedy powód w komentarzu. Tu zielony kolor znaczy już tylko tyle, że skrypt dobiegł do końca.',
    41: 'Napisz ant test && deploy.sh. Drugi krok ruszy wtedy tylko po sukcesie. Średnik uruchamia po kolei, ale na wynik pierwszego polecenia nie patrzy.',
    42: 'ant | tee log.txt może ten kod zgubić, bo liczy się ostatni program. W bashu pomaga set -o pipefail. Napisy na ekranie są dla ludzi.',
    43: 'Cztery zmiany mogą być zbędne lub szkodliwe. Cofnij je i sprawdzaj po jednej. Inaczej zostaną w projekcie na lata, bo nikt nie odważy się ich ruszyć.',
    44: 'Bisect dzieli commity na pół, więc wystarczy około sześciu prób. Możesz też podać polecenie, które samo sprawdzi każdy krok, np. git bisect run ant test.',
    45: 'Ruchoma wersja biblioteki, aktualizacja Javy lub wygasły certyfikat zmieniają się bez commita. Porównaj log z ostatniego udanego budowania z dzisiejszym.',
    46: 'Najczęściej winne są czas, kolejność lub wspólny plik. Taki test może wskazywać prawdziwy błąd. Powtarzanie do skutku uczy zespół ignorować czerwony kolor.',
    47: 'Potem możesz przenieść go do małego pliku próbnego i usuwać linie, aż zostanie sama przyczyna. Każda próba trwa wtedy sekundę, a nie dziesięć minut.',
    48: 'Dodaj też, czego się spodziewasz. Często już przy opisywaniu znajdziesz przyczynę. Ostatnia linia logu to zwykle tylko BUILD FAILED, więc nic nie wyjaśnia.',
    49: 'Lepiej dowiedzieć się o braku hasła po sekundzie niż po 20 minutach. README pomaga człowiekowi, ale nie zatrzyma serwera, który go nie czyta.',
    50: 'Mówi, czego brakuje i jak to naprawić. Nie wypisuj w nim samych haseł. Kod z odesłaniem do dokumentacji zmusza każdego do dodatkowego szukania.',
    51: 'Hasło już wyciekło, więc trzeba je wymienić. Samo usunięcie logu nie wystarczy, bo ktoś mógł go pobrać. Prefix wybierze tylko potrzebne wartości.',
    52: 'CI ukrywa znane sekrety, ale nie zawsze, np. gdy są zakodowane lub podzielone. Szczegółowy log uruchom raczej u siebie, z hasłem testowym.',
    53: 'Przejdź do katalogu projektu albo użyj ant -f ścieżka. ant -s szuka pliku w katalogach wyżej. Zły znacznik dałby inny komunikat, z numerem linii.',
    54: 'Po zmianie PATH otwórz nowe okno terminala, bo stare pamięta poprzednią wartość. Do build.xml komputer jeszcze nie doszedł: nie znalazł samego programu.',
    55: 'Potrzebne jest JDK. Sprawdź, na co wskazuje JAVA_HOME. Sama Java wystarczy, by uruchomić Anta, i dlatego błąd pojawia się dopiero przy kompilacji.',
    56: 'Ant najpierw patrzy na JAVA_HOME, a terminal na PATH. Ustaw je zgodnie. Użytą wersję pokaże ant -diagnostics albo echo ${java.version}.',
    57: 'Wynik z terminala jest bliższy temu, co zrobi CI. To on powinien działać. Porównaj classpath z IDE z tym z build.xml, a brakująca biblioteka się znajdzie.',
    58: 'Napisz dwa elementy arg value. arg line dzieli tekst po spacjach, ale psuje ścieżki ze spacją. Program szuka opcji o nazwie „--port 8080” i jej nie zna.',
    59: 'exec szuka pliku wykonywalnego. Na Windows wywołaj cmd z argumentami /c i npm. Terminal sam dopisuje końcówkę .cmd, a Java tego nie robi.',
    60: 'Domyślnie zły kod wyjścia tylko pojawia się w logu jako „Result: 1”. Atrybut output zapisze tekst programu, ale na wynik budowania nie wpłynie.',
    61: 'Po przekroczeniu czasu Ant zatrzyma program i zgłosi błąd. Sam timeout nie wystarczy: bez failonerror budowanie poszłoby dalej, jakby wszystko się udało.',
    62: 'Bez fork kompilator działa w procesie Anta, więc liczy się wtedy ANT_OPTS, np. -Xmx1g. Częsta pomyłka to zmienianie jednego, gdy działa drugie.',
    63: 'Zatrzymaj program. Na Linuksie usunięcie by się udało, więc CI tego nie pokaże. Często winna jest aplikacja uruchomiona wcześniej z IDE.',
    64: 'Biblioteki Anta nie trafią wtedy przypadkiem na classpath twojego kodu. Bez tego kod może się kompilować tylko dzięki nim, a u klienta zawieść.',
    65: 'Usuwaj je stopniowo, a potem pilnuj, żeby nie dochodziły nowe. Ostrzeżenie o przestarzałej metodzie zauważysz tylko w krótkim logu.',
    66: 'Kompilacja testów i ich uruchomienie mają osobne classpath. Sprawdź oba. O wynikach testów nie ma jeszcze mowy, bo klasy testów w ogóle nie powstały.',
    67: 'Biblioteka była przy kompilacji, a zabrakło jej później. Gdy w środku jest mały JAR, sprawdź też, czy obok niego leży katalog lib.',
    68: 'Cel z taskdef musi zależeć od kompilacji, a classpath wskazywać gotowe klasy. Po clean błąd pojawi się na pewno, a wcześniej mogły go ukryć stare pliki.',
    69: 'Ant wypisuje obie lokalizacje: miejsce wywołania i linię w makrze. Jeśli inne wywołania działają, zacznij od atrybutów, a jeśli żadne, od makra.',
    70: 'Np. common.xml:12. Czytaj cały początek komunikatu, a nie tylko numer. Linia 12 w twoim build.xml wygląda dobrze, bo to nie o nią chodzi.',
    71: 'Nic nie rozpakowuje, tylko wypisuje listę. Dodaj grep App. Zwróć uwagę na pełną ścieżkę: build/App.class zamiast App.class to też błąd.',
    72: 'Kontrola działa także wtedy, gdy ciebie już nie będzie w projekcie. Ostrzeżenia w logu nikt nie zauważy, a pamięć zawodzi po miesiącu.',
    73: 'Kontrola, która nigdy nie zgłosiła błędu, może mieć literówkę w warunku. Sprawny projekt przejdzie zarówno z dobrą, jak i z zepsutą kontrolą.',
    74: 'Zobacz, które nazwy celów wypisał Ant, i sprawdź default oraz warunki if i unless. Samo „ant” bez nazwy uruchamia cel domyślny, a może nim być np. help.',
    75: 'Ant wypisuje nazwę celu zawsze, a zadania milczą, gdy plik jest aktualny. Z -v zobaczysz potwierdzenie. Przy braku celu byłby zwykły błąd.',
    76: 'Daj je na najmniejszy możliwy fragment i dopisz krótki powód. Adnotacja na całej klasie ukryje też ostrzeżenia, które pojawią się za rok.',
    77: 'Poprawka, której nie rozumiesz, może tylko ukryć objaw. Przy force często chodzi o nadpisanie pliku lub wersji, a to potrafi zepsuć coś innego.',
    78: 'Każde zadanie ma tam tabelę atrybutów i przykłady dla aktualnej wersji. Jest też kopia w katalogu manual w pełnej paczce Anta, dostępna bez sieci.',
    79: 'Nie ma zadania, które by zawiodło, bo Ant nie zdążył niczego uruchomić. Numer linii pojawia się wtedy, gdy zawodzi konkretny element w pliku.',
    80: 'Jedno czyści katalog, a drugie właśnie w nim kompiluje. Na CI użyj osobnych katalogów. Ant nie zakłada żadnej blokady i nie wie o drugim uruchomieniu.',
    81: 'Zapisz log z nieudanej próby. Bez niego trudno znaleźć przyczynę. Zielony wynik mówi tylko, że tym razem układ zdarzeń był szczęśliwy.',
    82: 'Najpierw powtórz błąd, potem zmień i powtórz dokładnie te same kroki. Jeśli błędu nie umiesz wywołać, brak objawu po zmianie niczego nie dowodzi.',
    83: 'Zdarza się na serwerach CI. Szukaj w logu „No space left on device”. Objaw bywa mylący, np. ucięty plik JAR albo pusty raport z testów.',
    84: 'Zwykle winne jest arg line. Użyj arg value albo arg file. Program dostał „D:/PRACA” i „NAD/app” jako dwa osobne argumenty. Zwykły ukośnik działa też w Windows.',
    85: 'To linia z ant -v. Pomaga, gdy cel nieoczekiwanie wykonuje się za wcześnie. Czytasz ją od lewej: najpierw zależności, a na końcu to, o co prosisz.',
    86: 'Świeży klon szybko ujawnia pliki spoza Git i zależność od starych klas. Pytający sprawdza, czy masz metodę, a nie czy zgadniesz przyczynę.',
    87: 'Wyszukiwarka też pomaga, ale znalezione rozwiązanie trzeba zrozumieć i sprawdzić. Podaj prawdziwy przykład: objaw, zawężanie i to, co się okazało.',
    88: 'Następna osoba znajdzie to po treści komunikatu. Dobre miejsce to opis commita. Wklej dosłowny tekst błędu, bo właśnie jego ktoś będzie szukał.',
    89: 'Mały cel można uruchomić osobno i szybko powtarzać podczas naprawy. Od razu widać też, w którym kroku praca stanęła, bez liczenia komunikatów.',
    90: 'Nikt nie szuka usterki, bo nic jej nie sygnalizuje. Zobaczy ją dopiero klient. Pozostałe trzy zatrzymują pracę, więc naprawisz je w kilka minut.',
    91: 'Krótka próba, np. app.jar --version, wykryje brak klas i zły manifest. Data pliku mówi tylko, że coś powstało, a nie, co jest w środku.',
    92: 'Zmiana w build zniknie przy następnym budowaniu. Poszukaj wzoru lub programu, który tworzy ten plik, i tam popraw. Potem zbuduj od zera.',
    93: 'Zobaczysz pominięte pliki, nadpisane wartości i kolejność celów. To zwykle wystarcza, by znaleźć ciche pominięcie. Aktualizacje tylko dodadzą nowych niewiadomych.',
    94: 'Ant ma ponad 20 lat i miliony użyć. Zrób mały przykład, zanim zgłosisz błąd. Najczęściej już przy jego pisaniu pomyłka sama wychodzi.',
    95: 'Uruchomisz go przez ant -f test.xml. Jeśli tam działa, przyczyna jest w otoczeniu. Taki plik łatwo też wysłać komuś, kto nie zna projektu.',
    96: 'Najpierw trzeba umieć wywołać błąd, bo inaczej nie sprawdzisz poprawki. Zmiana na początku to zgadywanie, które czasem tylko przesuwa objaw.',
    97: 'Zwykły log pozostaje krótki, a szczegóły są dostępne przez -v. Długi log pełen starych napisów utrudni szukanie następnej usterki.',
    98: 'Opcje mają inne nazwy, np. mvn -X zamiast ant -d, ale sposób myślenia jest ten sam. Znaczniki target i echoproperties istnieją tylko w Ancie.',
    99: 'Pusty fileset, pominięty cel i brak failonerror dają zielony wynik mimo problemu. Przy nieznanej właściwości Ant milczy, a zły depends psuje cały plik.',
    100: 'Ten sposób działa niezależnie od narzędzia i języka. Pełny log pomaga dopiero wtedy, gdy wiesz, czego w nim szukasz, a pisanie od nowa gubi stare poprawki.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: trzy ciche usterki w jednym pliku', t: 'Ten projekt ma trzy usterki. Polecenie `ant` kończy się słowami BUILD SUCCESSFUL, a paczka jest pusta. Szukamy ich po kolei.\n\n1. **Patrzymy na dysk, a nie na napis.** `ls` pokazuje katalog o nazwie `${out}`. Ktoś napisał `${out}`, a właściwość nazywa się `out.dir`.\n2. **`ant -v`.** Mówi wprost, że właściwości nie ustawiono, i podaje jej nazwę. Zwykły log o tym milczy.\n3. **Pominięty cel.** W `if` jest literówka: `relase`. Przy `-v` widać, że cel pominięto i z jakiego powodu.\n4. **Pusty zbiór plików.** Wzorzec `*.clas` do niczego nie pasuje, więc do archiwum nic nie trafia. Dla Anta to poprawny wynik.\n5. **Naprawa.** Poprawiamy po jednej rzeczy i za każdym razem uruchamiamy to samo polecenie.\n\nŻadna z nich nie jest dla Anta błędem. Dlatego po budowaniu zawsze sprawdź wynik, np. przez `jar --list`.', k: String.raw`=== src/App.java ===
public class App { public static void main(String[] args) { System.out.println("dziala"); } }
=== build.xml ===
<project default="all">
    <property name="out.dir" value="build"/>
    <target name="compile">
        <mkdir dir="${D}{out}"/>
        <javac srcdir="src" destdir="${D}{out}" includeantruntime="false"/>
    </target>
    <target name="jar" depends="compile">
        <jar destfile="app.jar" basedir="${D}{out}" includes="**/*.clas"/>
    </target>
    <target name="sign" if="relase"><echo>podpisuje</echo></target>
    <target name="all" depends="jar, sign"/>
</project>
=== polecenia ===
ant -Drelease=yes
# [jar] Building MANIFEST-only jar: app.jar
# BUILD SUCCESSFUL
ls
# ${D}{out}
# app.jar
# build.xml
# src
ant -v -Drelease=yes | grep -E 'has not been set|Skipped'
# Property "out" has not been set
# Skipped because property 'relase' not set.
jar --list --file app.jar
# META-INF/
# META-INF/MANIFEST.MF
sed -i 's/${D}{out}/${D}{out.dir}/g; s/relase/release/; s/\.clas"/.class"/' build.xml
rm -r '${D}{out}' app.jar
ant -Drelease=yes
# [echo] podpisuje
# BUILD SUCCESSFUL
jar --list --file app.jar
# META-INF/
# META-INF/MANIFEST.MF
# App.class`,
    grafika: { plik: 'gdzie-szukac', svg: ['tabele', { title: 'Od objawu do pierwszego polecenia', alt: 'Tabela sześciu objawów i poleceń. Przy komunikacie z numerem linii czytasz pierwszy błąd. Gdy cel się nie wykonał, używasz ant -v. Gdy paczka jest pusta, jar --list. Gdy wartość jest dziwna, echo w nawiasach. Gdy na innym komputerze jest inaczej, ant -diagnostics. Gdy wczoraj działało, git bisect.', note: 'Jedno polecenie, jedna zmiana i jeszcze raz to samo polecenie.', tables: [{ name: 'Co uruchomić najpierw', cols: ['objaw', 'polecenie', 'czego szukać'], rows: [['błąd z numerem linii', 'ant', 'pierwszy komunikat'], ['cel się nie wykonał', 'ant -v', 'Skipped because'], ['pusta paczka', 'jar --list', 'brak .class'], ['dziwna wartość', '<echo>[${x}]</echo>', 'spacja albo ${x}'], ['u kolegi inaczej', 'ant -diagnostics', 'wersja Javy'], ['wczoraj działało', 'git bisect', 'pierwszy zły commit']], cell: { '0,1': 'net', '1,1': 'net', '2,1': 'net', '3,1': 'net', '4,1': 'net', '5,1': 'net' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: budowanie, które samo mówi, czego brakuje', t: 'Ten sam projekt, ale zabezpieczony. Każda cicha usterka z poprzedniego przykładu kończyłaby się tu jasnym komunikatem.\n\n1. **`check` na początku.** Sprawdza wersję Javy, zmienną `SHOP_DB` i katalog `src`. Zatrzymuje się, zanim cokolwiek powstanie.\n2. **Opis błędu mówi, co zrobić.** „Ustaw zmienną SHOP_DB” jest lepsze niż wyjątek sterownika po dwóch minutach.\n3. **`verify` na końcu.** Liczy klasy w gotowym archiwum. Pusty JAR to teraz błąd.\n4. **Uruchomienie z `failonerror`.** Kod wyjścia programu decyduje o wyniku.\n5. **`record`** zapisuje szczegółowy log do pliku, a na ekranie zostaje krótki. Serwer CI może dołączyć ten plik do wyniku.\n6. **`ant -k`.** Nie kończy na pierwszym błędnym celu. Widzisz wszystkie zepsute naraz.\n\nKontrolę dodaje się po każdej usterce, która kogoś zaskoczyła. Po roku plik sam uczy nowe osoby, czego potrzebuje projekt.', k: String.raw`=== src/App.java ===
public class App { public static void main(String[] args) { System.out.println("baza: " + System.getenv("SHOP_DB")); } }
=== build.xml ===
<project default="all">
    <property environment="env"/>
    <property name="out" value="build"/>

    <target name="check">
        <fail message="Potrzebna Java 21 lub nowsza, a jest ${D}{java.specification.version}">
            <condition><not><javaversion atleast="21"/></not></condition>
        </fail>
        <fail unless="env.SHOP_DB" message="Ustaw zmienna SHOP_DB, np. export SHOP_DB=jdbc:h2:mem:sklep"/>
        <available file="src" type="dir" property="src.ok"/>
        <fail unless="src.ok" message="Nie ma katalogu src. Uruchom ant w katalogu projektu"/>
    </target>
    <target name="jar" depends="check">
        <record name="build.log" action="start" loglevel="verbose" append="false"/>
        <delete dir="${D}{out}"/><mkdir dir="${D}{out}"/>
        <javac srcdir="src" destdir="${D}{out}" includeantruntime="false"/>
        <jar destfile="app.jar" basedir="${D}{out}"/>
        <record name="build.log" action="stop"/>
    </target>
    <target name="verify" depends="jar">
        <resourcecount property="classes"><zipfileset src="app.jar" includes="**/*.class"/></resourcecount>
        <fail message="app.jar jest pusty">
            <condition><equals arg1="${D}{classes}" arg2="0"/></condition>
        </fail>
        <echo>klas w app.jar: ${D}{classes}</echo>
        <java classname="App" classpath="app.jar" fork="true" failonerror="true"/>
    </target>
    <target name="all" depends="verify"/>

    <target name="a"><fail message="usterka A"/></target>
    <target name="b"><echo>B dziala</echo></target>
    <target name="c"><fail message="usterka C"/></target>
</project>
=== polecenia ===
ant                                          # błąd
# BUILD FAILED
# build.xml:9: Ustaw zmienna SHOP_DB, np. export SHOP_DB=jdbc:h2:mem:sklep
export SHOP_DB=jdbc:h2:mem:sklep
ant
# [echo] klas w app.jar: 1
# [java] baza: jdbc:h2:mem:sklep
# BUILD SUCCESSFUL
grep -c . build.log > /dev/null && echo "log zapisany"
# log zapisany
ant -k a b c                                 # błąd
# [echo] B dziala
# BUILD FAILED
mv src kod
ant                                          # błąd
# BUILD FAILED
# build.xml:11: Nie ma katalogu src. Uruchom ant w katalogu projektu` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **BUILD SUCCESSFUL, a pliku nie ma.** Cel został pominięty albo powstał w katalogu o nazwie `${…}`.\n- **Cel nie chce się wykonać.** Literówka w `if`. Zobacz `ant -v` i słowo `Skipped`.\n- **„srcdir … does not exist”.** Uruchamiasz z innego katalogu albo właściwość ma spację na końcu.\n- **Poprawka nic nie zmienia.** Poprawiasz inny plik niż ten, który jest czytany. Sprawdź pierwszą linię `Buildfile:`.\n- **Nie działa żaden cel.** W jednym z nich `depends` wskazuje nazwę, której nie ma.\n- **U ciebie dobrze, na serwerze źle.** Brakuje pliku spoza Git albo zmiennej środowiskowej.\n- **„Unsupported class file major version”.** Ant działa na innej Javie niż polecenie `java`. Sprawdź `JAVA_HOME`.\n- **Budowanie czeka w nieskończoność na serwerze.** Zadanie prosi o wpisanie czegoś. Dodaj `-noinput`.' },
];
