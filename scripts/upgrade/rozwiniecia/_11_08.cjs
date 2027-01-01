// 11/08 Zaawansowany Ant: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Projekt urósł, a `build.xml` ma 900 linii i pięć razy ten sam fragment. Nauczysz się go podzielić, pisać własne polecenia i bezpiecznie zmieniać cudzy, stary plik. Poznasz też pułapki, przez które Ant wypisuje nie to, czego się spodziewasz.\n\nPo tej lekcji będziesz umieć:\n\n- zamienić powtórzenia na `macrodef`,\n- dzielić cele między projekty przez `import`,\n- włączać kroki warunkowo,\n- wyjaśnić, dlaczego `antcall` gubi właściwości i powtarza zależności.' },
    2: { t: '- **`import`**: wspólne cele w osobnym pliku.\n- **`macrodef`**: własne polecenie z parametrami, używane wiele razy.\n- **`if` i `unless`**: krok wykonywany tylko w danej sytuacji.\n\nZasada: najpierw usuń powtórzenia, dopiero potem dziel plik. W przeciwnym razie te same pięć kopii rozłożysz po pięciu plikach i trudniej będzie je znaleźć. Dwa podobne fragmenty jeszcze nie są kłopotem. Przy trzecim warto pomyśleć o wspólnym kodzie.' },
    3: { t: '„Upiecz ciasto z … i podaj”. W miejsce kropek wpisujesz owoce. Przepis jest jeden, a ciast wiele. `macrodef` to przepis, a `@{owoc}` to puste miejsce.\n\n`antcall` to coś innego: dzwonisz do drugiej kuchni. Zrobi, o co prosisz, ale zacznie od umycia wszystkich naczyń, a jej notatki zostaną u niej.' },
    4: { t: 'Wyglądają podobnie, ale znaczą co innego. Właściwość widzi cały projekt i nie da się jej zmienić. Atrybut istnieje tylko wewnątrz `macrodef` i przy każdym użyciu ma nową wartość:' },
    5: { t: 'Możesz podmienić cel ze wspólnego pliku i nadal użyć starego. Ma przedrostek z nazwą projektu, czyli z atrybutu `name` w importowanym pliku. Dzięki temu nie ruszasz pliku, z którego korzysta dwadzieścia innych projektów:' },
    6: { t: '`default` daje wartość domyślną, a `local` sprawia, że właściwość nie „wycieka” do następnego użycia. Definicję trzymaj na górze pliku, poza celami. Wpisana w środku celu zacznie istnieć dopiero po jego wykonaniu:' },
    7: { t: '`condition` ustawia właściwość tylko wtedy, gdy warunek jest prawdziwy. Potem możesz jej użyć przy całym celu albo przy jednym zadaniu. Pamiętaj o kolejności: najpierw wykonują się cele z `depends`, a dopiero potem Ant sprawdza `if`. Dzięki temu zależność może ustawić właściwość, o którą pytasz:' },
    8: { t: '`subant` uruchamia ten sam cel w wielu katalogach. Kolejność podaj sam przez `filelist`, bo `fileset` nie zna zależności między projektami. Moduł, z którego korzystają inne, musi być zbudowany pierwszy:' },
    9: { t: '- Stare systemy: jeden `common.xml` używany przez kilkadziesiąt modułów.\n- NetBeans: `build.xml` importuje gotowy plik, a ty dopisujesz cele takie jak `-post-jar`.\n- Firmowe zadania w Javie dołączane przez `taskdef`, np. własna kontrola plików ustawień.\n- Gradle umie wczytać `build.xml` i używać jego celów. To dobry sposób na stopniowe przejście.' },
    10: { t: '- `antcall` działa jak osobne uruchomienie: ustawione tam właściwości **nie wracają**, a zależności wykonują się **jeszcze raz**.\n- `param` w `antcall` nadpisuje właściwość z pliku. Nie nadpisze tylko wartości podanej przez `-D`.\n- Właściwość wewnątrz `macrodef` bez `local` zostaje z pierwszego użycia.\n- Koło w zależnościach blokuje każdy cel, nawet niezwiązany.\n- Przy `import` wygrywa ten, kto pierwszy ustawi właściwość. Twoje ustawienia daj **przed** importem.\n- `${basedir}` w importowanym pliku to katalog głównego projektu, a nie tego pliku.' },
    11: { t: 'Właściwość ustawiona w środku znika po powrocie. Zobaczysz napis `${wersja}`, a nie błąd, więc łatwo spakować plik o takiej nazwie:' },
    12: { t: 'Cel z `depends` działa w tym samym projekcie, więc wartość zostaje. Przy okazji wykona się tylko raz, nawet gdy potrzebuje go kilka celów:' },
    13: { t: '- Ten sam fragment trzeci raz: `macrodef`.\n- Wspólne cele w kilku projektach: `import`.\n- Kolejność kroków: `depends`, a nie `antcall`.\n- Trudna logika, pętle i obliczenia: krótkie zadanie w Javie zamiast setek linii XML.\n\nStary plik porządkuj małymi krokami. Zapisz, co robi teraz, zmień jedną rzecz i porównaj zawartość gotowego JAR przed i po. Przepisanie całości w jeden weekend zwykle kończy się szukaniem kroku, o którym nikt nie pamiętał.' },
    15: { t: '- Powtórzenia zamień na `macrodef`, a wspólne cele daj do `import`.\n- Kolejność opisuj przez `depends`. `antcall` traktuj jak osobne uruchomienie Anta.\n- Własne ustawienia wpisuj przed importem, bo wygrywa pierwsze.\n- Gdy XML zaczyna przypominać program, napisz zadanie w Javie: da się je przetestować.' },
  },
  o: {
    13: { A: 'Niczym, można pisać je zamiennie w całym pliku', C: '${x} to tekst, a @{x} to liczba', D: '${x} działa w celu, a @{x} poza celami' },
    14: { A: 'Skopiować go dla nowego modułu', B: 'Użyć pięciu antcall z param dla każdego modułu', C: 'Przenieść kopie do osobnych plików' },
    15: { B: 'Zmienić clean w common.xml', C: 'Skopiować common.xml do siebie i zmienić', D: 'Dodać clean przed importem i liczyć na kolejność' },
    16: { A: 'Z nazwy katalogu tego pliku', B: 'Z nazwy pliku common.xml', D: 'Z atrybutu default projektu' },
    17: { A: 'include kopiuje plik na dysk', C: 'import nie czyta właściwości', D: 'include działa tylko wewnątrz celu' },
    18: { A: 'Zaraz po imporcie', B: 'W dowolnym miejscu', C: 'W celu init' },
    19: { C: 'W katalogu, w którym stoisz' },
    20: { A: 'Nic, nawet zależności', D: 'Cały cel, ale z ostrzeżeniem' },
    21: { A: 'Bo Ant nie zna wtedy jeszcze nazwy tego celu', C: 'Bo zależności są zawsze ważniejsze', D: 'Bo if dotyczy następnego celu' },
    22: { A: 'Zawsze, gdy liczy się kolejność', B: 'Gdy potrzebny jest wynik celu', C: 'Gdy cel ma dużo zależności, które trzeba wykonać wcześniej' },
    23: { B: 'Wywołany cel nie zobaczy podanych param', C: 'Właściwości wrócą po zakończeniu', D: 'Zależności zostaną pominięte' },
    24: { A: 'Wywołuje cel z tego samego pliku', B: 'Uruchamia Anta w tle', D: 'Dołącza cele z innych plików' },
    25: { A: 'Uruchomić subant dwa razy', C: 'Dodać includes="core, app"', D: 'Ustawić inheritAll="true" przy subant' },
    26: { A: 'Do dodawania zadań w Javie', B: 'Do zmiany rozszerzeń plików', C: 'Do wskazania celu domyślnego' },
    27: { B: 'Kopię całego projektu z innymi ustawieniami', C: 'Cel uruchamiany przed innymi', D: 'Właściwość, którą można zmieniać' },
    28: { A: 'java.lang.Runnable', B: 'org.apache.tools.ant.Project', D: 'org.apache.tools.ant.Target' },
    29: { A: 'getFile()', C: 'execute("a.txt")', D: 'addFile(...)' },
    30: { A: 'System.exit(1)', B: 'return false', C: 'log("błąd")' },
    31: { B: 'Gdy trzeba skopiować kilka plików', C: 'Gdy cel ma trzy zależności', D: 'Gdy fragment powtarza się dwa razy' },
    32: { A: 'Czy klasa ma metodę main', B: 'Czy nazwa zadania jest małymi literami', D: 'Czy taskdef stoi w pierwszej linii' },
    33: { A: 'Zajmie 20 sekund', C: 'Zakończy się po szybszym z nich', D: 'Uruchomi je w dwóch osobnych projektach' },
    34: { A: 'Nic, Ant pilnuje kolejności', B: 'Drugi krok zostanie pominięty', C: 'Ant od razu zgłosi konflikt' },
    35: { B: 'Dobry sposób na wolny lub zajęty serwer', C: 'Sprawdza, czy test jest stabilny', D: 'Zastępuje limit czasu w teście' },
    36: { A: 'Usypia Anta na stały czas', B: 'Czeka na koniec poprzedniego celu, a potem sprawdza jego wynik', D: 'Czeka na odpowiedź użytkownika' },
    37: { A: 'Przyjmie zawsze wartość domyślną', C: 'Zapyta przez e-mail osobę z commita', D: 'Pominie cały cel i pójdzie dalej, jakby ktoś odpowiedział „nie”' },
    38: { A: 'Nie dawać mu opisu', B: 'Umieścić go na końcu pliku', C: 'Napisać ostrzeżenie w komentarzu wielkimi literami nad celem' },
    39: { B: 'if="windows" bez condition', C: 'Dwa osobne pliki build.xml', D: 'Atrybut system w target' },
    40: { A: 'Nic, bo wartość to false', B: 'Ostrzeżenie i dalsza praca', D: 'Błąd składni, bo skip to nie wyrażenie' },
    41: { A: 'Ant usunął zadanie script', C: 'Java zablokowała skrypty bez podpisu', D: 'Trzeba dopisać language="js"' },
    42: { A: 'Służy do niej zadanie foreach', B: 'Trzeba użyć antcall w celu, który woła sam siebie', C: 'Robi to atrybut loop w target' },
    43: { B: 'Dołącza ustawienia z podanego pliku', C: 'Stosuje macrodef do celu', D: 'Kopiuje pliki ze zbioru' },
    44: { A: 'Od napisania go od nowa', B: 'Od podziału na kilka plików', D: 'Od usunięcia nieużywanych celów' },
    45: { A: 'Sprawdzić, czy jest BUILD SUCCESSFUL', C: 'Porównać liczbę linii w plikach', D: 'Porównać czas budowania przed i po' },
    46: { A: 'Po nazwie: old znaczy nieużywany', B: 'Po braku opisu w ant -p', C: 'Po dacie ostatniej zmiany w Git: stare cele nie są używane' },
    47: { B: 'Zaczynając od kropki, np. .init', C: 'Wielkimi literami, np. INIT', D: 'Dowolnie, wystarczy brak opisu' },
    48: { A: 'Ustawia kolejność celów', B: 'Jest wymagane, gdy cel ma depends', D: 'Wypisuje się przed startem celu' },
    49: { A: 'Ant nie umie dodawać liczb', C: 'Git nie zapisze takiego pliku', D: 'Numer wróci do zera po ant clean' },
    50: { A: 'Pozwolić na zmiany jednej osobie', B: 'Wyłączyć scalanie dla tego pliku', C: 'Posortować cele alfabetycznie' },
    51: { B: 'Ant nie umie importować z sieci', C: 'Budowanie będzie tylko trochę wolniejsze', D: 'Cele stracą swoje przedrostki' },
    52: { A: 'Od razu wszędzie, by nie było różnic', B: 'Skopiować go do każdego projektu', D: 'Zmienić go i poczekać, aż ktoś zgłosi kłopot' },
    53: { A: 'Tak, bo to ten sam plik', C: 'Tak, jeśli podano inheritAll="true"', D: 'Tylko te ustawione przez param' },
    54: { A: 'Zadaniem return', B: 'Odczytać @{wynik} po zakończeniu', C: 'Użyć local z nazwą wyniku' },
    55: { B: 'Zgłosi błąd, bo nie wolno ich łączyć', C: 'Wypisze go dosłownie', D: 'Odczyta właściwość module' },
    56: { A: 'Nie, to błąd', B: 'Tak, ale tylko raz', D: 'Tylko przez antcall' },
    57: { A: 'Żeby pominąć atrybuty', C: 'Żeby ukryć jego błędy', D: 'Żeby uruchomić go w tle' },
    58: { A: 'Zmienić nazwę atrybutu', B: 'Wypisywać je tylko przy -v', C: 'Zamienić @{…} na ${…}' },
    59: { B: 'Gwiazdki w miejscu hasła', C: 'Tylko nazwę programu', D: 'Tylko kod wyjścia' },
    60: { A: 'Dwa', B: 'Trzy', D: 'Zależy od kolejności celów' },
    61: { A: 'Raz', C: 'Trzy razy', D: 'Wcale, to zły zapis' },
    62: { A: 'Ant ma limit długości celu', B: 'Ant wczyta go dużo wolniej', C: 'Właściwości przestaną być widoczne' },
    63: { B: 'Znak @ trzeba w XML zapisać inaczej', C: 'filterset działa tylko w zadaniu move', D: 'Właściwości nie da się wstawić do filtra' },
    64: { A: 'Nic, filtr zna adresy e-mail', B: 'Ant zgłosi błąd składni', D: 'Filtr przestanie działać w całym pliku' },
    65: { A: 'Ant wypisze ostrzeżenie', C: 'Sprawdzić, czy plik jest większy', D: 'Uruchomić copy jeszcze raz' },
    66: { A: 'Zamienia XML na kod Gradle', B: 'Kopiuje gotowe pliki z Anta', C: 'Uruchamia wszystkie cele przy starcie' },
    67: { B: 'Pisanie od nowa, potem porównanie', C: 'Wszystko w jednym dużym commicie', D: 'Najpierw wydanie, potem import' },
    68: { A: 'Cel ma błąd w środku', B: 'Warunek if nie był spełniony', D: 'Cel nie ma opisu' },
    69: { A: 'Program zgłosił wyjątek w trakcie działania', C: 'Zadanie ma zły atrybut', D: 'Plik XML ma niezamknięty znacznik' },
    70: { A: 'Podnieść go do najnowszej wersji', B: 'Skopiować go do każdego modułu', C: 'Zostawić, bo to część Anta' },
    71: { B: 'W pierwszym celu, który go używa', C: 'W celu init, od którego wszystko zależy', D: 'Na samym końcu pliku' },
    72: { A: 'Zmienić if na unless', B: 'ant ci.build', D: 'Ustawić description="ci.build"' },
    73: { A: '${HOME}, bez przygotowania', C: '@{HOME} w dowolnym celu', D: '<property name="HOME"/> i ${HOME}' },
    74: { A: 'Będą niewidoczne w innych celach', B: 'Kropka w nazwie jest zakazana', C: 'Nie da się ich podać przez -D' },
    75: { B: 'Zatrzyma budowanie', C: 'Pominie resztę tego celu', D: 'Nie wypisze nic i pójdzie dalej' },
    76: { A: 'Kodu wyjścia innego niż 0', B: 'Zbyt długiego działania', D: 'Napisów na wyjściu błędów' },
    77: { A: 'Pięć poziomów antcall', C: 'Jeden cel na 500 linii', D: 'Osobny plik dla każdego celu' },
    78: { A: 'Różnic w liczbie rdzeni', B: 'Celów bez opisu i zadań bez atrybutu failonerror', C: 'Zbyt wielu zależności w depends' },
    79: { B: 'Pyta, czy dołączyć plik', C: 'Dołącza go po wszystkich celach', D: 'Tworzy pusty plik, gdy go brakuje' },
    80: { A: 'Oba po kolei', B: 'Żaden, będzie błąd', D: 'Z ostatniego importu' },
    81: { A: 'Cel wykonał się drugi raz', C: 'Cel leży w katalogu common', D: 'Uruchomił go antcall' },
    82: { A: 'tstamp na początku pliku', B: 'ant -v', C: 'ant -diagnostics' },
    83: { B: 'Dać wszystkie cele do parallel', C: 'Zwiększyć pamięć Anta', D: 'Wyłączyć testy' },
    84: { A: 'Rozesłać instrukcję zespołom', B: 'Skopiować cele do każdego projektu', D: 'Ustawić je w zmiennej ANT_OPTS' },
    85: { A: 'Wartość atrybutu', C: 'Błąd: nieznany atrybut', D: 'Pusty tekst' },
    86: { A: 'macrodef to nowsza nazwa antcall', B: 'antcall przyjmuje parametry, macrodef nie', C: 'macrodef działa szybciej, reszta jest taka sama' },
    87: { B: 'Tak, bez żadnych wyjątków', C: 'Nie, wygrywa ostatnie ustawienie', D: 'Tylko te podane w poleceniu przez -D' },
    88: { A: 'Poda katalog tego pliku', B: 'Zgłosi brak właściwości', D: 'Poda katalog, w którym stoisz' },
    90: { A: 'overwrite="true"', B: 'Zadanie touch na wyniku', C: 'fork="true" w javac' },
    91: { B: 'Plik ma 21 błędów', C: 'Zawiódł 21. cel z kolei', D: 'Program zwrócił kod 21' },
    92: { A: 'Ant używa go do łączenia celów', B: 'Trzeba go wziąć w apostrofy', D: 'Trzeba go podwoić' },
    93: { A: 'Nic, komentarze są pomijane', C: 'Komentarz skończy się wcześniej', D: 'Ant wypisze ostrzeżenie' },
    94: { A: 'Gdy tylko jedna osoba go rozumie', B: 'Gdy projekt ma dużo bibliotek z sieci', C: 'Gdy zespół zaczyna nowy projekt' },
    95: { B: 'Umieścić go wyżej w pliku', C: 'Dać go jako ostatni w depends', D: 'Wywołać go przez antcall na końcu' },
    97: { A: 'Dodać komentarz do każdej linii', C: 'Podzielić plik na mniejsze pliki', D: 'Zamienić macrodef na antcall' },
    98: { A: 'Krótkie nazwy, antcall, jeden główny cel', B: 'Brak komentarzy, mało celów, dużo macrodef', C: 'Hasła w jednym miejscu, numer wersji, data' },
    99: { D: 'import widzi tylko cele, bez właściwości' },
    100: { A: 'Im więcej antcall, tym lepiej widać kolejność kroków', B: 'Duży plik najlepiej przepisać od nowa w jeden dzień', D: 'Najlepiej, żeby każdy moduł miał własną kopię pliku' },
  },
  w: {
    1: 'Atrybut z małpą jest nowy przy każdym użyciu, więc drugie wywołanie ma własną wartość. Inaczej niż właściwość, która zostałaby z pierwszego razu.',
    2: 'Właściwość można ustawić tylko raz, więc drugie użycie widzi starą wartość. Ant o tym nie ostrzega. Pomaga <local name="p"/> przed property.',
    3: 'param zmienia wartość w osobnym uruchomieniu. Po powrocie zostaje wartość z tego pliku. Dlatego ten sam napis ${env} daje dwa różne wyniki.',
    4: 'antcall działa jak osobne uruchomienie i nie oddaje właściwości. Użyj depends. Błędu nie ma, bo nieznana właściwość to dla Anta zwykły tekst.',
    5: 'Cel start wykonał init, a każdy antcall uruchamia zależności od nowa. Razem trzy razy. Gdy init trwa minutę, płacisz za to dwie minuty więcej.',
    6: 'Przy depends każdy cel wykonuje się najwyżej raz, nawet gdy potrzebują go dwa inne. Ant układa najpierw jedną listę i usuwa z niej powtórzenia.',
    7: 'Wartość z polecenia jest najsilniejsza. Nie zmieni jej ani plik, ani param. Dzięki temu osoba uruchamiająca zawsze ma ostatnie słowo.',
    8: 'default działa tylko wtedy, gdy atrybutu nie podano. Bez default byłby błąd. Dobrze sprawdza się dla wartości, która prawie zawsze jest taka sama.',
    9: 'Brak wymaganego atrybutu zatrzymuje Anta dopiero w tym miejscu, więc „Ala” zdąży się pojawić. Brak właściwości nie byłby błędem.',
    10: 'Ant sprawdza zależności w całym pliku przed startem. Koło blokuje także cele, które z nim nie mają związku. Szukaj napisu Circular dependency.',
    11: 'if:set sprawdza, czy właściwość istnieje, a unless:set odwrotnie. Dotyczą jednego zadania, więc nie trzeba dla każdego przypadku tworzyć celu.',
    12: 'condition ustawia właściwość tylko przy prawdzie. Dzięki else miałaby wartość także przy fałszu. Pusta nie jest: ona w ogóle nie istnieje.',
    13: 'Właściwość widzi cały projekt. Atrybut istnieje tylko wewnątrz swojego macrodef. Pomylenie znaku nie daje błędu, tylko dziwny tekst w wyniku.',
    14: 'Poprawka w jednym miejscu zadziała we wszystkich modułach. antcall też przyjmie parametr, ale za każdym razem powtórzy wszystkie zależności.',
    15: 'Cel z głównego pliku wygrywa. Stary nadal jest dostępny jako common.clean. Zmiana w common.xml dotknęłaby wszystkich dwudziestu projektów.',
    16: 'Możesz go zmienić atrybutem as. Bez name w pliku przedrostka zabraknie. Nazwa pliku często jest taka sama jak projektu, i stąd pomyłka.',
    17: 'Przy include nie da się przypadkiem nadpisać cudzego celu o tej samej nazwie. import dodaje cele bez przedrostka i pozwala je podmieniać.',
    18: 'Wygrywa pierwsze ustawienie. Zadziała też -Ddir=out. Wpis po imporcie Ant pominie bez słowa, a pliki nadal będą trafiać do build.',
    19: 'Import dokleja treść do twojego pliku, więc ścieżki liczą się tak jak w nim. Katalog zaimportowanego pliku da ant.file.NAZWA i zadanie dirname.',
    20: 'depends wykonuje się wcześniej niż sprawdzenie warunku. Jeśli zależność coś kasuje, zrobi to nawet wtedy, gdy sam cel zostanie pominięty.',
    21: 'Typowy układ: cel check ustawia właściwość, a następny ma if. Gdyby Ant pytał wcześniej, odpowiedź zawsze brzmiałaby „nie istnieje”.',
    22: 'Nawet wtedy macrodef jest zwykle szybszy i czytelniejszy. Do kolejności i odczytu wyniku służy depends, bo antcall wartości nie oddaje.',
    23: 'Zobaczy to, co sam ustawia plik, podane param oraz wartości z -D. W drugą stronę nic się nie zmienia: właściwości i tak nie wracają.',
    24: 'Wygodne przy wielu modułach: jedno polecenie buduje je wszystkie. Cel z tego samego pliku wywołuje antcall, a cudze cele dołącza import.',
    25: 'fileset nie wie, który moduł potrzebuje którego. filelist zachowuje twoją kolejność. Drugie uruchomienie pomogłoby tylko przypadkiem.',
    26: 'Cel z extensionOf="nazwa" dołącza się sam, bez zmiany wspólnego pliku. To umówione miejsce, np. „tu dodaj swoje kontrole przed pakowaniem”.',
    27: 'Np. javac zawsze z UTF-8 i includeantruntime="false". Pojedynczą wartość nadal można zmienić. macrodef robi więcej: łączy kilka zadań naraz.',
    28: 'Ant woła execute(), a atrybuty przekazuje przez metody set. Dziedzicząc po Task, dostajesz też log() i dostęp do projektu.',
    29: 'Typ argumentu jest dopasowany: dla File Ant sam zrobi ścieżkę względem basedir. Metoda add służy do elementów w środku, a nie do atrybutów.',
    30: 'Ant zakończy budowanie i pokaże plik oraz linię. exit zabiłby całego Anta bez wyjaśnienia, a sam napis w logu niczego nie zatrzyma.',
    31: 'Kod w Javie da się przetestować i debugować. Do kopiowania i zależności XML jest krótszy, więc nie przepisuj wszystkiego.',
    32: 'Zadanie trzeba najpierw skompilować, a potem zarejestrować. Dlatego taskdef często stoi w celu, który zależy od kompilacji. Metoda main nie jest potrzebna.',
    33: 'Całość trwa tyle, co najdłuższy krok. Kroki nie mogą pisać do tych samych plików ani czekać na siebie. Działają nadal w jednym projekcie.',
    34: 'Równolegle uruchamiaj tylko to, co naprawdę jest niezależne. Raz wygra pierwszy krok, raz drugi, a Ant żadnego konfliktu nie zauważy.',
    35: 'Ma sens przy pobieraniu z sieci, a nie przy testach i kompilacji. Test, który przechodzi za trzecim razem, trafi potem do klienta jako losowy błąd.',
    36: 'Lepszy niż sleep: kończy się od razu, gdy serwer jest gotowy. Limit jest ważny, bo bez niego awaria serwera zatrzymałaby budowanie na zawsze.',
    37: 'Pozwól podać odpowiedź przez -D. Wtedy pytanie się nie pojawi, bo właściwość już istnieje. Człowiek na laptopie nadal zostanie zapytany.',
    38: 'Komentarza nikt nie czyta w pośpiechu, a fail zatrzyma każdego. Brak opisu tylko ukrywa cel na liście, uruchomić da się go nadal.',
    39: 'Zadanie exec ma też atrybut osfamily. Samo if="windows" nic nie da, dopóki ktoś nie ustawi takiej właściwości: Ant sam jej nie tworzy.',
    40: 'Sama nazwa sprawdza istnienie. if="${skip}" sprawdziłoby wartość. Dlatego wyłącz krok, nie podając właściwości, zamiast wpisywać false.',
    41: 'Zadanie script nadal istnieje, ale nie ma czym wykonać kodu. Można dołączyć osobny silnik albo przepisać krok na zadanie w Javie.',
    42: 'copy czy javac same przechodzą po plikach. Zadania for i foreach pochodzą z biblioteki ant-contrib, którą spotkasz w starych projektach.',
    43: 'Np. optymalizator obrazków dla każdego PNG. Dodaj failonerror="true", bo inaczej błąd przy jednym pliku przejdzie bez śladu.',
    44: 'Porównuj wynik budowania przed i po każdej zmianie. Zaczynając od usuwania lub dzielenia, łatwo zgubić krok, o którym nikt nie pamiętał.',
    45: 'Lista plików i ich treść powinny być takie same. BUILD SUCCESSFUL zobaczysz także wtedy, gdy z paczki zniknął katalog z zasobami.',
    46: 'Można go też na pewien czas zastąpić komunikatem z prośbą o kontakt. Nazwa bywa myląca: „old” często działa co noc na serwerze.',
    47: 'Ant uzna -init za opcję, więc z polecenia nie ruszy. Inne cele nadal mogą od niego zależeć. Sam brak opisu niczego nie blokuje.',
    48: 'Opisz te, które ma uruchamiać człowiek. Pomocnicze zostaw bez opisu, a lista będzie krótką instrukcją obsługi projektu.',
    49: 'Użyj numeru z serwera CI albo skrótu commita. Dwie osoby budujące równocześnie dostałyby ten sam numer dla dwóch różnych programów.',
    50: 'Np. test.xml, package.xml, deploy.xml. Zmiany rzadziej się wtedy spotykają. Sortowanie nie pomoże, gdy obie osoby ruszają ten sam cel.',
    51: 'Zapisuj konkretną wersję, np. przez moduł Git lub paczkę z numerem. Cudzy plik wykonuje się też z twoimi prawami, więc to również kwestia bezpieczeństwa.',
    52: 'Wspólny plik traktuj jak bibliotekę: ma użytkowników i numer wersji. Kto nie jest gotowy, zostaje na starej, zamiast stać z pracą.',
    53: 'Wartości można przekazać przez plik albo ustawić wcześniej w celu głównym. inheritAll działa tylko w jedną stronę: do środka.',
    54: 'Np. <property name="@{result}" value="…"/>. Tak działa outputproperty w exec. local zrobiłby odwrotnie: ukrył wartość wewnątrz.',
    55: 'Najpierw wstawiany jest atrybut, a potem szukana jest właściwość. Tak zrobisz osobne ustawienia dla każdego modułu bez dodatkowych warunków.',
    56: 'Dziel je na małe kroki, ale nie buduj wielu pięter, bo trudno to czytać. Przy błędzie Ant pokaże każde piętro osobną linią.',
    57: 'Przydaje się do ramki: zmierz czas, wykonaj kroki, posprzątaj. Osoba używająca pisze zadania wprost, bez dodatkowego znacznika wokół nich.',
    58: 'Logi czyta wiele osób i są długo przechowywane. Zmiana nazwy atrybutu nie zmienia tego, co zobaczą. Ujawnione hasło trzeba wymienić.',
    59: 'Ant nie wie, który argument jest tajny. Przekazuj hasło przez zmienną środowiskową (env) zamiast argumentu, którego widać też na liście procesów.',
    60: 'Ant układa jedną listę kroków dla celu all. Osobne „ant jar test” wykonałoby clean dwa razy i skasowało gotowy wynik pierwszego celu.',
    61: 'Każdy cel z polecenia jest osobnym przebiegiem w tym samym projekcie. Zrób cel all z depends="jar, test", a init wykona się raz.',
    62: 'Małe cele można łączyć w różnej kolejności i ponawiać osobno. Gdy zawiedzie linia 180, nie powtarzasz wszystkiego od początku.',
    63: 'Ant patrzy na datę wzoru, a nie na wartości filtra. Dodaj overwrite="true" dla plików tworzonych z wzoru.',
    64: 'Tu adres ocaleje, bo ma tylko jedną małpę, ale filtr zna wyłącznie znaki, a nie sens. Wybieraj nazwy wielkimi literami, np. @APP_PORT@.',
    65: 'filterset nie ostrzega o znacznikach, których nie zna. Bez kontroli program dostanie adres „@HOST@” i zgłosi błąd dopiero u klienta.',
    66: 'Pozwala przechodzić stopniowo, bez wielkiego dnia zmian. XML zostaje taki, jaki był, a nowe kroki możesz już pisać w Gradle.',
    67: 'Po każdym kroku porównuj gotowy JAR. Pisząc od nowa, przez długi czas nie masz nic działającego i nie wiesz, który krok zepsuł wynik.',
    68: 'ant -p pokaże cele z opisem, a ant -v -p także ich zależności. Cel z niespełnionym if istnieje: Ant pominie go bez błędu.',
    69: 'trycatch pochodzi z ant-contrib. Trzeba dołączyć bibliotekę przez taskdef. Ten sam komunikat zobaczysz przy zwykłej literówce w nazwie.',
    70: 'Biblioteka od lat nie jest rozwijana. Wiele jej funkcji ma już sam Ant, np. warunki przy pojedynczym zadaniu. Zmieniaj po jednym użyciu.',
    71: 'Zdefiniowany w celu istnieje dopiero po jego wykonaniu. Działa wtedy albo nie, zależnie od tego, od którego celu ktoś zaczął.',
    72: 'Wartość dowolna, liczy się to, że właściwość istnieje. Zapis „ant ci.build” szukałby celu o tej nazwie, a nie właściwości.',
    73: 'Przedrostek wybierasz sam. W Windows zmienne mogą mieć inne nazwy, np. USERPROFILE. Bez property environment Ant ich nie wczyta.',
    74: 'Np. ant.version i ant.file są już zajęte, a twój wpis zostałby pominięty bez ostrzeżenia. Użyj nazwy projektu: shop.version.',
    75: 'Dodaj failonerror="true". To najczęstsza przyczyna fałszywego sukcesu: w logu jest błąd, a pod nim BUILD SUCCESSFUL.',
    76: 'Np. gdy docker nie jest zainstalowany. failonerror pilnuje kodu wyjścia programu, który ruszył. To dwa różne przypadki.',
    77: 'Plik budowania czyta się częściej, niż się go pisze. Przy krótkich celach kolejność widać od razu w depends, bez skakania po plikach.',
    78: 'Wypisz używane ustawienia na początku logu (bez haseł). Porównanie dwóch logów szybko pokaże różnicę, np. inną wersję Javy.',
    79: 'Dobry sposób na własne dodatki programisty, trzymane poza Git. Bez optional każda osoba bez takiego pliku dostałaby błąd.',
    80: 'Pozostały jest dostępny z przedrostkiem. Zamiana kolejności importów po cichu zmieni więc działanie. Bezpieczniej użyć include.',
    81: 'Widać wtedy, skąd pochodzi krok, co pomaga przy szukaniu błędu. Przedrostek to nazwa projektu z importowanego pliku, a nie katalog.',
    82: 'Pokaże start, koniec i czas w milisekundach. Opcja -v wypisuje dużo szczegółów, ale czasu poszczególnych celów nie podaje.',
    83: 'Zwykle winny jest jeden krok, np. niepotrzebny clean albo pobieranie plików. Bez pomiaru łatwo przyspieszyć coś, co trwa sekundę.',
    84: 'Poprawka we wspólnym pliku dotrze do wszystkich po podniesieniu wersji. Kopie po roku różnią się od siebie i nikt nie wie dlaczego.',
    85: 'Częsta pomyłka. Atrybut czyta się przez @{dir}. Najgorzej, gdy właściwość dir istnieje: wynik wygląda sensownie, a jest zły.',
    86: 'Dodaj skutki: antcall jest wolniejszy, powtarza zależności i nie oddaje właściwości. Parametry przyjmują oba, więc to ich nie różni.',
    87: 'Pokazujesz, że znasz regułę i jej granice. Dodaj, że wygrywa pierwsze ustawienie, a wartość z -D jest silniejsza od pliku.',
    88: 'Import dokleja treść do głównego projektu, więc basedir jest jeden. Pliki leżące obok importowanego trzeba wskazywać przez ant.file.NAZWA.',
    89: 'unless znaczy „chyba że ta właściwość istnieje”. if zadziałałoby odwrotnie: dokumentacja powstawałaby tylko wtedy, gdy jest już gotowa.',
    90: 'Służą do tego zadanie uptodate i atrybut unless w celu. Nowe daty plików .java każą kompilować, nawet gdy treść jest ta sama.',
    91: 'Zacznij od tej linii. Przy macrodef Ant poda też miejsce, w którym go użyto. Druga liczba po dwukropku to kolumna.',
    92: 'Podobnie < zapisuje się jako &lt;. To zasady XML, a nie Anta. Kłopot często wychodzi przy adresach stron i poleceniach powłoki.',
    93: 'XML zabrania „--” wewnątrz komentarza. Łatwo o to przy wklejaniu poleceń, np. jar --list. Nie ruszy wtedy żaden cel.',
    94: 'Zmiana narzędzia też kosztuje i niesie ryzyko. Wiedza u jednej osoby i częste nowe biblioteki to właśnie powody, by przejść dalej.',
    95: 'exec ma resultproperty, a testy failureProperty. Na końcu użyj fail. Zwykły błąd przerywa wszystko, więc dalsze cele by nie ruszyły.',
    96: 'Twoje ustawienia muszą wyprzedzić te ze wspólnego pliku. macrodef stoi przed celami, bo musi istnieć, zanim ktoś go użyje.',
    97: 'Dwa podobne fragmenty nie są jeszcze problemem. Wspólny kod wydzielaj przy trzecim. Podział na pliki tylko rozrzuci tę samą zagadkę.',
    98: 'Sprawdzaj ją przy każdej większej zmianie pliku. failonerror jest tu najważniejszy, bo bez niego zepsuty krok wygląda jak udany.',
    99: 'Silniejsza jest tylko wartość podana w poleceniu przez -D. Osobny projekt uruchamia antcall, a nie macrodef, i dlatego gubi właściwości.',
    100: 'Te same pomysły wrócą w Mavenie (plik nadrzędny) i w Gradle (wtyczki). Kopie w każdym module szybko zaczynają się różnić.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: antcall, depends i makro bez local', t: 'Jeden plik i cztery krótkie cele. Każdy pokazuje pułapkę, która w dużym projekcie kosztuje godziny.\n\n1. **`przez-antcall`.** Cel `wersja` ustawia właściwość, ale po powrocie jej nie ma. W wyniku zostaje goły tekst. Cel `start` wykonał się przy tym dwa razy: raz dla nas i raz w środku `antcall`.\n2. **`przez-depends`.** Ta sama robota przez `depends`. Wartość jest, a `start` wykonał się raz.\n3. **Makro bez `local`.** Przy drugim użyciu właściwość `cel` ma nadal wartość z pierwszego. Oba moduły trafiłyby do jednego katalogu.\n4. **Makro z `local`.** Każde użycie ma własną wartość.\n\nAtrybut `@{name}` jest za każdym razem dobry. Myli się tylko właściwość `${cel}`, bo ustawia się ją raz na cały projekt.', k: String.raw`=== build.xml ===
<project>
    <target name="start"><echo>start</echo></target>
    <target name="wersja" depends="start">
        <property name="wersja" value="1.4"/>
    </target>
    <target name="przez-antcall" depends="start">
        <antcall target="wersja"/>
        <echo>wersja: ${D}{wersja}</echo>
    </target>
    <target name="przez-depends" depends="start, wersja">
        <echo>wersja: ${D}{wersja}</echo>
    </target>

    <macrodef name="zle">
        <attribute name="name"/>
        <sequential>
            <property name="cel" value="build/@{name}"/>
            <echo>@{name} do ${D}{cel}</echo>
        </sequential>
    </macrodef>
    <macrodef name="dobrze">
        <attribute name="name"/>
        <sequential>
            <local name="out"/>
            <property name="out" value="build/@{name}"/>
            <echo>@{name} do ${D}{out}</echo>
        </sequential>
    </macrodef>
    <target name="makra">
        <zle name="core"/>
        <zle name="app"/>
        <dobrze name="core"/>
        <dobrze name="app"/>
    </target>
</project>
=== polecenia ===
ant przez-antcall
# [echo] start
# [echo] start
# [echo] wersja: ${D}{wersja}
ant przez-depends
# [echo] start
# [echo] wersja: 1.4
ant makra
# [echo] core do build/core
# [echo] app do build/core
# [echo] core do build/core
# [echo] app do build/app`,
    grafika: { plik: 'antcall-depends', svg: ['tabele', { title: 'depends, antcall i macrodef', alt: 'Porównanie trzech sposobów ponownego użycia kroków. Depends działa w tym samym projekcie, wykonuje krok raz i zachowuje właściwości. Antcall działa jak osobne uruchomienie, powtarza zależności i gubi właściwości. Macrodef można użyć wiele razy z różnymi parametrami.', note: 'Kolejność: depends. Powtarzanie z parametrami: macrodef. Antcall zostaw na wyjątki.', tables: [{ name: 'Trzy sposoby użycia tego samego kroku', cols: ['pytanie', 'depends', 'antcall', 'macrodef'], rows: [['ile razy się wykona', 'raz', 'za każdym razem', 'za każdym razem'], ['powtarza zależności', 'nie', 'tak', 'nie ma ich'], ['właściwości wracają', 'tak', 'nie', 'tak'], ['ma parametry', 'nie', 'tak, param', 'tak, attribute']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '0,2': 'host', '1,2': 'no', '2,2': 'no', '3,2': 'ok', '0,3': 'ok', '1,3': 'ok', '2,3': 'ok', '3,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: dwa moduły i własne zadanie', t: 'Projekt ma moduły `core` i `app`, wspólny plik z celami oraz własne zadanie napisane w Javie. Główny plik dzięki temu ma kilkanaście linii.\n\n1. **Ustawienia przed importem.** `out` ustawiamy, zanim wczyta się `common.xml`. Wygrywa nasza wartość, a nie domyślna.\n2. **`module`** to makro: kompiluje jeden katalog. `app` dostaje `core` na classpath.\n3. **Nadpisany `clean`.** Nasz cel najpierw woła `common.clean`, a potem usuwa jeszcze raport.\n4. **Własne zadanie `checkconfig`.** Zwykła klasa Javy, która dziedziczy po `Task`. Ant wywołuje `setFile`, bo w XML jest atrybut `file`, a potem `execute`. Kompilujemy ją tu w tym samym budowaniu. Na to zadanie `includeantruntime` musi mieć wartość `true`, bo używa klas Anta.\n5. **Błąd w ustawieniach** zatrzymuje budowanie z jasnym opisem i numerem linii w `build.xml`.\n\nW samym XML taka kontrola miałaby kilkanaście linii i nikt by jej nie przetestował. Klasę w Javie sprawdzisz zwykłym testem.', k: String.raw`=== core/Price.java ===
public class Price { public static int vat(int net) { return net * 23 / 100; } }
=== app/Main.java ===
public class Main { public static void main(String[] a) { System.out.println("VAT od 200: " + Price.vat(200)); } }
=== config.properties ===
shop.name=Kubki
shop.port=8080
=== tasks/CheckConfig.java ===
import java.io.*;
import java.util.*;
import org.apache.tools.ant.*;

public class CheckConfig extends Task {
    private File file;
    private String required;

    public void setFile(File file) { this.file = file; }                 // atrybut file="…"
    public void setRequired(String required) { this.required = required; }

    @Override
    public void execute() {
        Properties config = new Properties();
        try (Reader in = new FileReader(file)) {
            config.load(in);
        } catch (IOException e) {
            throw new BuildException("nie mozna odczytac " + file, e, getLocation());
        }
        for (String name : required.split(",")) {
            if (config.getProperty(name.trim(), "").isBlank()) throw new BuildException("brak ustawienia " + name.trim(), getLocation());
        }
        log("ustawienia w porzadku: " + config.size());
    }
}
=== common.xml ===
<project name="common">
    <property name="out" value="build"/>
    <target name="clean"><delete dir="${D}{out}"/></target>
    <macrodef name="module">
        <attribute name="name"/>
        <attribute name="cp" default=""/>
        <sequential>
            <mkdir dir="${D}{out}/@{name}"/>
            <javac srcdir="@{name}" destdir="${D}{out}/@{name}" classpath="@{cp}" includeantruntime="false"/>
        </sequential>
    </macrodef>
</project>
=== build.xml ===
<project default="start">
    <property name="out" value="wynik"/>
    <import file="common.xml"/>

    <target name="clean" depends="common.clean"><delete file="raport.txt"/></target>
    <target name="check">
        <mkdir dir="${D}{out}/tasks"/>
        <javac srcdir="tasks" destdir="${D}{out}/tasks" includeantruntime="true"/>
        <taskdef name="checkconfig" classname="CheckConfig" classpath="${D}{out}/tasks"/>
        <checkconfig file="config.properties" required="shop.name, shop.port"/>
    </target>
    <target name="start" depends="check">
        <module name="core"/>
        <module name="app" cp="${D}{out}/core"/>
        <java classname="Main" classpath="${D}{out}/core;${D}{out}/app" fork="true" failonerror="true"/>
    </target>
</project>
=== polecenia ===
ant
# [checkconfig] ustawienia w porzadku: 2
# [java] VAT od 200: 46
# BUILD SUCCESSFUL
ls wynik
# app
# core
# tasks
sed -i 's/shop.port=8080/shop.port=/' config.properties
ant                                       # błąd
# BUILD FAILED
ant clean
# BUILD SUCCESSFUL
ls wynik                                  # błąd` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W wyniku widać `${wersja}` zamiast numeru.** Właściwość ustawiono w `antcall`, który jej nie oddaje.\n- **Ten sam krok wykonuje się trzy razy.** Każde `antcall` zaczyna zależności od nowa.\n- **Wszystkie moduły trafiają do jednego katalogu.** W `macrodef` brakuje `local`.\n- **Moje ustawienie nie działa po dodaniu `import`.** Wspólny plik ustawił je wcześniej. Przenieś swoje nad `import`.\n- **„Problem: failed to create task or type module”.** Makro jest zdefiniowane w celu, który się jeszcze nie wykonał.\n- **Nadpisany cel robi tylko moją część.** Zabrakło `depends="common.clean"`.\n- **`taskdef class … cannot be found`.** Na `classpath` nie ma skompilowanego zadania.\n- **Po zmianie wspólnego pliku psuje się inny projekt.** Nikt nie sprawdził, kto jeszcze go używa.' },
];
