// 13/03 Lombok, podstawy: pogłębienie po etapie J1 (teoria, wyjaśnienia, wiarygodne błędne opcje)
module.exports = {
  teoria: {
    1: { t: 'Klasa z pięcioma polami potrzebuje pięciu getterów, pięciu setterów, `equals`, `hashCode` i `toString`. To ponad 60 linijek, które nic nie mówią o twoim programie, a łatwo się w nich pomylić. **Lombok** dopisze je za ciebie.\n\nPo tej lekcji będziesz umieć:\n\n- włączyć Lomboka tak, żeby działał także w nowych wersjach Javy,\n- dobrać adnotację do klasy, zamiast wszędzie wstawiać `@Data`,\n- przewidzieć trzy typowe kłopoty: dziedziczenie, `HashSet` i dane tajne w logach.' },
    2: { t: 'To biblioteka, która **dopisuje metody podczas kompilacji**. Ty dajesz adnotację, a do pliku `.class` trafia gotowa metoda.\n\nTechnicznie Lombok jest **procesorem adnotacji**: kompilator uruchamia go, zanim utworzy klasy. Zwykły procesor może tylko dodać nowe pliki. Lombok sięga głębiej i zmienia drzewo kodu, które kompilator trzyma w pamięci. Dlatego bywa wrażliwy na nowe wydania Javy.\n\nDwa wnioski:\n\n- twój plik `.java` zostaje krótki, nic się w nim nie zmienia,\n- w działającym programie Lomboka już nie ma. Nie używa refleksji i niczego nie spowalnia.' },
    3: { t: 'Zamiast tysiąc razy pisać swój adres, przybijasz **pieczątkę**. Tekst jest zawsze ten sam i nikt nie robi w nim literówek.\n\nPieczątka ma też drugą stronę: odbija **wszystko**, co na niej jest. Jeśli jest tam numer telefonu, trafi na każdą kopertę. Tak samo `@Data` wypisze w `toString` każde pole, także hasło, jeśli mu tego nie zabronisz.' },
    5: { t: 'Nad klasą adnotacja działa na **wszystkie** zwykłe pola, a nad polem na **jedno**. Można je łączyć: klasa ustala zasadę, a pole wyjątek. Pole `final` nie dostanie settera, a pola statyczne są pomijane.\n\nJeśli napiszesz metodę o tej nazwie sam, Lombok jej nie ruszy. Dzięki temu dodasz sprawdzanie w jednym setterze, a resztę zostawisz jemu:' },
    6: { t: 'Domyślnie `toString` wypisuje **wszystko**, także hasło. A `toString` trafia do logów częściej, niż się wydaje: wystarczy `log.info("zapisano {}", user)`. Ukryj takie pole.\n\nW klasie z wieloma tajnymi danymi bezpieczniej odwrócić zasadę: `@ToString(onlyExplicitlyIncluded = true)` i `@ToString.Include` przy polach, które wolno pokazać. Wtedy nowe pole nie wycieknie przez zapomnienie:' },
    7: { t: '1. Dodaj zależność z zakresem `provided`, bo działający program jej nie potrzebuje.\n2. Dopisz Lombok do `annotationProcessorPaths` w `maven-compiler-plugin`. Od **Javy 23** kompilator nie uruchamia już procesorów tylko dlatego, że znalazł je na classpath. To zmiana dla bezpieczeństwa: biblioteka nie powinna po cichu wpływać na kompilację.\n3. W IntelliJ włącz **annotation processing**. IDE kompiluje według własnych ustawień.\n\nWidzisz „cannot find symbol: getName()”, choć adnotacja jest? Procesor się nie uruchomił. W Maven zwykle brakuje kroku 2, a gdy Maven działa, a IDE nie: kroku 3.' },
    8: { t: 'Lombok porównuje tylko pola **tej** klasy. Pola z klasy nadrzędnej pomija i wypisuje ostrzeżenie. Nie może zgadnąć, czego chcesz: czasem pominięcie jest słuszne, a czasem sprawia, że dwie różne osoby są „równe”.\n\n- `callSuper = true`: najpierw porównaj część z klasy nadrzędnej przez jej `equals`.\n- `callSuper = false`: pomijam ją celowo, a ostrzeżenie znika.\n\nPierwsza opcja działa tylko wtedy, gdy klasa nadrzędna ma **własne** `equals`. Inaczej wywołasz wersję z `Object`, która porównuje, czy to ten sam obiekt, i nic już nie będzie równe.' },
    9: { t: '`@Data` to skrót pięciu adnotacji: `@Getter`, `@Setter`, `@ToString`, `@EqualsAndHashCode` i `@RequiredArgsConstructor`. Ostatnia daje konstruktor dla pól wymaganych, czyli `final` bez wartości oraz oznaczonych `@NonNull`.\n\nPasuje do prostych, zmiennych danych: formularza, ustawień, obiektu do przesłania. Wygoda kończy się tam, gdzie choć jedna z pięciu części szkodzi:' },
    10: { t: '- **Dziedziczenie.** Dwie różne osoby są „równe”, bo `@Data` pominęło pole z klasy nadrzędnej.\n- **`HashSet` i klucze map.** Zbiór układa obiekty według `hashCode`. Po zmianie pola kod jest inny, więc zbiór szuka w złym miejscu i obiektu już **nie znajdzie**, choć nadal go trzyma.\n- **Encje Hibernate.** `toString` i `equals` ruszają leniwe listy: dodatkowe zapytania albo `LazyInitializationException`. Daj tam same gettery.\n- **Obiekty, które wskazują na siebie.** `toString` jednego woła drugi i z powrotem, aż do `StackOverflowError`.\n- **Nazwa `isOpen`.** Pole `boolean isOpen` ma getter `isOpen()`, ale setter `setOpen()`. Nazwij pole po prostu `open`.' },
    11: { t: 'Ola z IT i Jan z IT to według tego kodu ta sama osoba, bo porównywany jest tylko dział. `HashSet` zatrzyma jedną z nich, a drugą zgubi. Kod się skompiluje, zostanie tylko ostrzeżenie, które łatwo przeoczyć:' },
    12: { t: 'Teraz porównanie zaczyna od `Person`, a dopiero potem sprawdza dział. Warunek: `Person` też ma własne `equals`, tutaj z `@Data`. `toString` dostaje `callSuper` osobno, bo to niezależna adnotacja:' },
    13: { t: '- Dane, które się **nie zmieniają**: zwykły `record`. Jest w samej Javie, ma konstruktor, `equals`, `hashCode` i `toString`. Odczyt to `name()`, a nie `getName()`.\n- Dane, które się **zmieniają**: `@Data` albo osobno `@Getter` i `@Setter`.\n- **Encja**: `@Getter`, a settery tylko tam, gdzie trzeba. Rekord nie może być encją, bo Hibernate musi umieć utworzyć pusty obiekt i go wypełnić.\n- Klasa z **regułami**, np. zamówienie: `@Getter` i metody w rodzaju `pay()`. Publiczny `setStatus` pozwoliłby ominąć sprawdzanie.\n\nRekord nie może dziedziczyć po klasie. Lombok może, ale wtedy pamiętaj o `callSuper`.' },
    14: { t: '- `@Getter`, `@Setter`: nad klasą lub polem.\n- `@Setter(AccessLevel.PRIVATE)`: setter tylko dla tej klasy.\n- `@Getter(AccessLevel.NONE)`: bez gettera dla tego pola.\n- `@ToString.Exclude`, `@EqualsAndHashCode.Exclude`: pomiń pole.\n- `@ToString(onlyExplicitlyIncluded = true)`: pokaż tylko pola z `@ToString.Include`.\n- `@EqualsAndHashCode(callSuper = true)`: licz też klasę nadrzędną.\n- `@Data`: gettery, settery, `toString`, `equals`, `hashCode` i konstruktor pól wymaganych.\n- `lombok.config`: ustawienia dla całego katalogu, np. zakaz `@Data`.\n- **delombok**: zamienia adnotacje na zwykły kod, gdy chcesz go zobaczyć albo zrezygnować z Lomboka.' },
    15: { t: '- Lombok dopisuje metody przy kompilacji, a działający program go nie potrzebuje.\n- Od Javy 23 procesor adnotacji trzeba włączyć wprost.\n- `@Data` to pięć decyzji naraz. Sprawdź, czy każda pasuje do twojej klasy.\n- Uważaj na dziedziczenie, zmienne obiekty w `HashSet` i tajne pola w `toString`.\n- Do danych niezmiennych użyj rekordu.' },
  },
  o: {
    1: { A: 'Przy starcie programu', C: 'Przy pierwszym wywołaniu', D: 'Przy zapisie pliku w edytorze' },
    2: { A: 'Getter i setter każdego pola', B: 'Konstruktor ze wszystkimi polami' },
    3: { C: 'Tak, ale prywatny', D: 'Tak, ale rzuci wyjątek' },
    12: { A: 'Dodać @Setter do Worker', B: 'Usunąć pole z działem' },
    15: { B: 'Dodać go po raz drugi', C: 'Zmienić pole przez setter Lomboka', D: 'Zwiększyć rozmiar zbioru' },
    16: { A: 'Literówkę w nazwie pakietu', B: 'Za starą wersję Mavena' },
    17: { A: 'Wersję zależności w pom.xml', C: 'Zakres biblioteki', D: 'Kodowanie pliku' },
    20: { A: '@Setter(false)', B: '@Setter(private = true)', D: '@Setter(access = "private")' },
    21: { A: 'Nic, lista jest chroniona', C: 'Tylko dodać elementy na końcu', D: 'Podmienić ją na inną listę' },
    25: { A: 'Encja nie będzie miała klucza', C: 'Hibernate pominie taką klasę', D: 'Lombok usunie adnotacje JPA' },
    27: { B: 'Wypisze null w miejscu powtórki', C: 'Wypisze każdy obiekt raz' },
    30: { A: 'Wypisuje też pola statyczne', B: 'Wypisuje pola alfabetycznie', C: 'Pomija pola, które mają wartość null' },
    31: { B: 'Tak, dopisuje w nim metody', C: 'Tak, po każdym zapisie', D: 'Tak, ale tylko w katalogu target' },
    32: { A: 'Nie da się, kod jest ukryty', B: 'W pliku pom.xml', D: 'W komentarzach dodanych do klasy' },
    33: { A: 'Usunięcie samych adnotacji', C: 'Zmiana zakresu na test', D: 'Nowsza wersja Javy' },
    34: { C: 'Wszystkie adnotacje użyte w tej klasie' },
    38: { A: 'Doda drugi, obok twojego', B: 'Zastąpi twój swoim' },
    39: { B: 'Zadziała, pole będzie puste', C: 'Lombok usunie final', D: 'Lombok doda pusty konstruktor' },
    42: { A: 'Settery spowalniają program', B: 'Zwiększają rozmiar obiektu' },
    43: { D: 'order.update()' },
    44: { A: 'Zignorować, to tylko uwaga', B: 'Usunąć dziedziczenie' },
    45: { A: 'Nie, porównuje adresy', C: 'Tylko listy niezmienne', D: 'Tylko liczbę elementów' },
    46: { A: 'Porównuje adresy tablic', B: 'Porównuje same długości' },
    47: { B: 'Tak, każdy getter musi mieć test', C: 'Tak, bo Lombok może się pomylić', D: 'Tak, ale tylko dla typu String' },
    48: { A: 'Usunięcie testów tej klasy', B: 'Testy wszystkich getterów' },
    49: { A: 'Podaje wersję Lomboka', C: 'Zastępuje wpis w pom.xml', D: 'Zawiera listę klas do kompilacji' },
    50: { A: 'Tej metody naprawdę nie ma', B: 'Dopisz ją ręcznie', C: 'Metoda pojawi się dopiero po wdrożeniu' },
    51: { B: 'Nowa Java zabrania setterów', C: 'Lombok działa tylko w wersjach LTS', D: 'Zmienił się pakiet adnotacji' },
    52: { A: 'Program działa szybciej', B: 'Obiekty zajmują mniej pamięci', D: 'Klasy same stają się bezpieczne dla wątków' },
    53: { A: 'Nigdy, to czysty zysk', C: 'Gdy pole jest typu int', D: 'Gdy klasa ma jedno pole' },
    54: { A: 'Tak, gettery są synchronizowane', B: 'Tak, od Javy 21', C: 'Tak, o ile nie ma w niej setterów' },
    55: { B: 'Tak, zaraz przy starcie', C: 'Tak, przy pierwszym getterze', D: 'Tak, przy toString' },
    56: { A: 'Zniknie przy kompilacji', B: 'Tylko do pola', D: 'Do osobnego pliku tekstowego obok klasy' },
    57: { A: 'Usunąć wszystkie konstruktory', C: 'Oznaczyć pola jako public', D: 'Dodać @Getter i @Setter' },
    58: { A: 'Usunąć @Data z klasy', B: 'Ustawić hasło na null' },
    59: { B: 'Pole znika z klasy', C: 'Pole nie trafi do toString', D: 'Pole nie dostanie gettera' },
    60: { A: 'Tak, przy zmiennych polach', B: 'Tak, przy typach prostych' },
    61: { A: 'Nie, kompilator to odrzuci', C: 'Tylko nad enumem bez pól', D: 'Tak, i dostanie też settery' },
    62: { A: 'Usuwa pole z klasy', B: 'Pomija pole w toString', C: 'Przelicza wartość przy każdym odczycie' },
    63: { B: 'Duży, bo chroni to pole', C: 'Jest wtedy obowiązkowy', D: 'Zmieni pole na prywatne' },
    64: { A: 'Lombok jest wyłączony', B: 'Pole nie ma settera', D: 'Getter działa tylko wewnątrz tej klasy' },
    65: { A: 'Tak, od Javy 16', C: 'Tak, w module java.compiler', D: 'Tylko razem ze Spring Boot' },
    66: { A: 'O niczym, działają osobno', B: 'Można użyć tylko jednego', C: 'O wpisaniu obu z zakresem runtime' },
    70: { B: 'Klasa z hasłem i tokenem' },
    71: { B: 'Tak, da jej konstruktor', C: 'Tak, dla przyspieszenia', D: 'Tak, ale bez @ToString' },
    72: { A: 'Niczym, działa tak samo', B: 'Daje metodę prywatną', D: 'Działa tylko na polach oznaczonych final' },
    75: { C: 'Tylko gdy pole jest final', D: 'Tylko dla typu String' },
    76: { A: 'Działają dalej', B: 'Zwrócą null', D: 'Lombok zostawi obie metody na wszelki wypadek' },
    77: { A: 'To samo pole „name”', C: 'Oba pola naraz', D: 'Pole „name” z wartością null' },
    78: { C: 'jakarta.annotation.Getter' },
    79: { B: 'Wymaga płatnej licencji', C: 'Nie działa z Mavenem', D: 'Spowalnia działający program' },
    80: { A: 'Nie, potrzebna jest wtyczka', B: 'Tak, ale tylko settery', D: 'Tak, ale znikają po każdej kompilacji' },
    81: { A: 'Czytać jego pól' },
    85: { A: 'Przez refleksję po starcie', C: 'Podmienia klasy w pliku JAR', D: 'Jako agent maszyny wirtualnej' },
    86: { A: 'Praktycznie ich nie ma', B: 'Spowalnia działający program' },
    87: { B: 'Zawsze Lombok, ma więcej funkcji', C: 'Zawsze rekord, także dla encji', D: 'To dwie nazwy tego samego' },
    88: { A: 'Encja nie może mieć setterów', B: 'Hibernate zgłosi błąd startu' },
    89: { A: 'W porządku, to zwykłe dane', C: 'Dodaj @Setter do numeru', D: 'Zmień typ numeru na long' },
    90: { A: 'Dodać jeszcze @Builder', B: 'Usunąć je i pisać ręcznie', C: 'Przenieść je na każde pole osobno' },
    91: { B: 'W porządku, to tylko ostrzeżenie', C: 'Wyłącz ostrzeżenia kompilatora', D: 'Dodaj @Data także do interfejsu' },
    92: { A: 'Czy zbiór się przepełnił', B: 'Czy działa odśmiecanie pamięci', D: 'Czy ktoś nie posortował elementów zbioru' },
    93: { A: 'Za mało pamięci dla programu', C: 'Zbyt wiele pól w klasie', D: 'Pole z wartością null' },
    96: { A: 'Zmienię wersję Lomboka', B: 'Uruchomię program ponownie', D: 'Przeniosę plik do katalogu z zasobami' },
    97: { D: 'Settery powstaną, ale rzucą wyjątek' },
    100: { A: 'Dawaj @Data do każdej klasy', B: 'Lombok sam dobierze metody' },
  },
  w: {
    1: 'Lombok jest procesorem adnotacji, więc pracuje wewnątrz kompilatora. Plik .class ma już zwykłe metody, dlatego działający program nie potrzebuje Lomboka i nic nie traci na szybkości. W edytorze widać je dzięki osobnej wtyczce.',
    2: 'Adnotacja nad klasą obejmuje wszystkie zwykłe pola i tworzy tylko metody do odczytu. Pola statyczne pomija, bo należą do klasy, a nie do obiektu. Settery wymagają osobnego @Setter, a konstruktor jeszcze innej adnotacji.',
    3: 'Pole final dostaje wartość raz, w konstruktorze, więc metoda, która miałaby je zmienić, nie skompilowałaby się. Lombok po cichu ją pomija. Dzięki temu final nad polem to najprostszy sposób na „bez settera”.',
    4: 'Konstruktor z @Data przyjmuje tylko pola wymagane, tu id. Reszta ma wartości domyślne: null dla obiektu, 0 dla liczby. Lombok używa nawiasów okrągłych, a zapis z kwadratowymi Product[id=1] należy do rekordów.',
    5: '@Data to gettery, settery, toString, equals z hashCode i konstruktor pól wymaganych. Budowanie krok po kroku daje osobna adnotacja @Builder. Uwaga na łączenie: @Builder obok @Data odbiera pusty konstruktor i psuje np. Jacksona.',
    6: 'To dwa różne obiekty, ale equals z @Data porównuje wartości pól, a nie adresy. Bez niego działałaby wersja z klasy Object i wynikiem byłoby false. Tak samo liczony jest hashCode, więc HashSet zatrzyma jeden z nich.',
    7: 'To zwyczaj JavaBeans: metoda dla prostego boolean zaczyna się od is, bo wtedy warunek czyta się jak zdanie: if (lamp.isOn()). Dla pozostałych typów, także dla Boolean z wielkiej litery, jest get.',
    8: 'Boolean to obiekt, który może być null, więc obejmuje go zwykła zasada z get. Ta jedna litera różnicy zmienia nazwę metody i psuje wywołania, dlatego przy zmianie typu pola sprawdź, kto z niego korzysta.',
    9: '@ToString.Exclude usuwa pole razem z nazwą, więc w logu nie widać nawet, że istnieje. Wartość w obiekcie zostaje bez zmian, a getter nadal ją zwróci: adnotacja chroni logi, a nie samo pole.',
    10: 'Wystarczy log.info("zapisano {}", user) albo wyjątek z obiektem w treści i hasło leży w pliku, który czyta wiele osób i systemów. Kopii logów nie da się potem łatwo wyczyścić. Hasło i tak trzymaj tylko jako skrót.',
    11: 'Porównany został tylko dział, bo pola z klasy nadrzędnej Lombok domyślnie pomija. Kompilator ostrzega, ale kod działa. Skutek bywa bolesny: HashSet z pracownikami jednego działu zatrzyma tylko pierwszego.',
    12: 'Wtedy equals najpierw pyta klasę Person, czy imiona są równe, a potem sprawdza dział. Person musi mieć własne equals, np. z @Data. Zmiana kolejności w konstruktorze ani setter nie wpływają na porównywanie.',
    13: 'super.equals trafi do klasy Object, która sprawdza, czy to dokładnie ten sam obiekt. Dwa osobne obiekty z identycznymi danymi będą więc różne. Najpierw daj equals klasie nadrzędnej, a dopiero potem włącz callSuper.',
    14: 'HashSet wybrał miejsce na podstawie dawnego hashCode. Po zmianie nazwy kod jest inny, więc zbiór szuka gdzie indziej. Obiekt nadal tam jest: size() da 1, a pętla go pokaże, ale contains i remove go nie znajdą.',
    15: 'Jeśli hashCode zależy od stałego numeru, zmiana nazwy go nie rusza. Służy do tego onlyExplicitlyIncluded = true i @EqualsAndHashCode.Include przy numerze. Setter z Lomboka działa jak każdy inny i niczego tu nie naprawi.',
    16: 'Od JDK 23 kompilator nie uruchamia procesorów znalezionych tylko na classpath. Lombok jest więc w projekcie, ale nic nie dopisuje. Dodaj go do annotationProcessorPaths w maven-compiler-plugin. Import działa, bo sama adnotacja istnieje.',
    17: 'Skoro Maven kompiluje, to pom.xml jest dobry. IDE ma własny kompilator i ustawienia: potrzebuje wtyczki, żeby widzieć metody, i włączonego przetwarzania adnotacji, żeby je tworzyć. Potem odśwież projekt Maven.',
    18: 'Potrzebuje go tylko kompilator, a gotowe klasy już go nie wołają. provided daje dokładnie to: jest przy kompilacji i w testach, a nie trafia do programu. Zakres test nie wystarczy, bo adnotacje są w zwykłym kodzie.',
    19: 'Lombok sprawdza, czy metoda o tej nazwie już istnieje, i wtedy ją pomija. Możesz więc napisać setPrice z kontrolą ujemnej ceny, a resztę zostawić jemu. Uwaga: patrzy na nazwę, a nie na typy argumentów.',
    20: 'AccessLevel ustala widoczność metody: PUBLIC, PROTECTED, PACKAGE, PRIVATE. Jest też NONE, czyli „nie twórz wcale”, przydatne, gdy adnotacja stoi nad klasą, a jedno pole ma być wyjątkiem.',
    21: 'Getter oddaje tę samą listę, a nie kopię, więc order.getItems().clear() opróżni zamówienie z pominięciem twoich reguł. Napisz getter ręcznie i zwróć List.copyOf(items). Podmienić samego pola wywołujący nie może.',
    22: 'Rekord daje konstruktor, metody do odczytu, equals, hashCode i toString bez żadnej biblioteki, a pól nie da się podmienić. @Data dodałoby settery, czyli dokładnie to, czego przy stałych danych nie chcesz.',
    23: 'Pola rekordu są final i dostają wartość tylko w konstruktorze. Żeby coś zmienić, tworzysz nowy rekord. Pozostałe trzy rzeczy rekord ma od razu, dlatego dla niezmiennych danych Lombok jest zbędny.',
    24: 'Rekord nazywa metodę dokładnie tak jak pole, bez get. Przy zamianie klasy z @Getter na rekord trzeba więc poprawić wywołania. Nowsze biblioteki, np. Jackson, znają oba sposoby, ale starsze szukają tylko get.',
    25: 'Leniwa lista czeka z zapytaniem, aż ktoś jej dotknie, a toString i equals dotykają wszystkich pól. Wypisanie encji do logu uruchamia więc zapytania. Gdy sesja jest już zamknięta, dostajesz LazyInitializationException.',
    26: 'Bierzesz tylko to, co bezpieczne: odczyt i kilka świadomie wybranych zmian. equals napisz sam, np. po kluczu, z uwagą na null przed zapisem. @ToString z relacjami uruchomiłby dodatkowe zapytania do bazy.',
    27: 'toString z A wypisuje B, a toString z B wypisuje A i tak bez końca, aż skończy się stos. Java nie wykrywa takiej pętli sama. Daj @ToString.Exclude po jednej stronie, a przy @Data także @EqualsAndHashCode.Exclude.',
    28: 'Opis dotyczy konkretnego obiektu, a pole statyczne jest wspólne dla całej klasy, więc powtarzałoby się w każdym wierszu logu. Lombok pomija takie pola także w getterach nad klasą, equals i konstruktorach.',
    29: 'transient znaczy „nie należy do trwałego stanu obiektu”, więc Lombok nie bierze takich pól do equals i hashCode. Zostaje samo x, a ono jest równe. W toString pole transient jednak się pojawi.',
    30: 'Odwraca zasadę: zamiast „wszystko oprócz” masz „nic oprócz”. Gdy ktoś za pół roku doda pole z numerem PESEL, nie trafi ono do logów, dopóki nie oznaczy go @ToString.Include. Zapomnienie staje się bezpieczne.',
    31: 'Lombok zmienia tylko drzewo kodu w pamięci kompilatora, a wynik trafia do pliku .class. W repozytorium zostaje krótka klasa. Pełny kod na dysku tworzy dopiero osobne narzędzie, delombok.',
    32: 'IntelliJ ma polecenie Delombok, które pokazuje pełną klasę, a narzędzie z wiersza poleceń robi to dla całego projektu. Możesz też obejrzeć listę metod przez javap -p Product. To dobry sposób na pierwsze poznanie @Data.',
    33: 'delombok zapisuje klasy z metodami wpisanymi wprost, więc reszta programu nie zauważy różnicy. Po usunięciu samych adnotacji zabrakłoby setek metod. Proste, niezmienne klasy warto przy okazji zamienić na rekordy.',
    34: 'Te adnotacje mają zasięg SOURCE: kompilator je odczytuje i nie zapisuje w pliku .class. Refleksja ogląda gotową klasę, więc ich nie zobaczy, ale zobaczy dopisane metody, np. przez getMethods().',
    35: 'Statyczne pole jest pomijane, więc z czterech zostają trzy. Jeśli chcesz getter także dla niego, postaw adnotację bezpośrednio nad tym polem, a powstanie metoda statyczna.',
    36: 'Pola final nie da się zmienić, więc nie dostaje settera: 5 − 2 = 3. Getterów będzie za to pięć, bo odczyt jest zawsze możliwy. Po liczbie setterów łatwo sprawdzić, ile rzeczy w obiekcie może się zmienić.',
    37: '@Data dodaje konstruktor pól wymaganych: final bez wartości początkowej oraz @NonNull. Tutaj są dwa pola final. Konstruktor ze wszystkimi pięcioma dałoby dopiero @AllArgsConstructor.',
    38: 'Lombok uznaje, że skoro napisałeś konstruktor, to wiesz, jak tworzyć obiekt. Dotyczy to też adnotacji: dodanie @NoArgsConstructor do @Data odbiera konstruktor pól wymaganych. Jeśli chcesz oba, dopisz @RequiredArgsConstructor.',
    39: 'Konstruktor wymaga argumentu, a framework próbuje wywołać pusty i go nie znajduje. Samo @NoArgsConstructor nie skompiluje się przy polu final bez wartości. Usuń final albo naucz framework używać konstruktora z argumentami.',
    40: 'Jackson domyślnie szuka publicznych metod get i z ich nazw tworzy pola JSON. Bez nich zgłosi, że nie ma czego zapisać. W drugą stronę, z JSON na obiekt, potrzebuje setterów albo konstruktora.',
    41: 'Lombok widzi, że nazwa już zaczyna się od is, i nie powtarza przedrostka. Setter nazwie jednak setOpen, a w JSON pole będzie się nazywać open. Ta niezgodność myli, więc nazwij pole od razu open.',
    42: 'Setter to publiczne zaproszenie do zmiany z każdego miejsca, bez kontroli. Gdy zamówienie ma błędny stan, musisz przejrzeć wszystkie wywołania. Jedna metoda pay() sprawdza warunki i jest jedynym miejscem do szukania błędu.',
    43: 'Nazwa mówi, co się dzieje w firmie, a nie które pole się zmienia. W cancel() zmieścisz też sprawdzenie, czy zamówienie nie zostało już wysłane. setStatus("X") pozwoli wpisać cokolwiek, także z literówką.',
    44: 'Kompilator pyta, czy pominięcie pól z klasy nadrzędnej jest celowe. callSuper = true je uwzględnia, a false potwierdza pominięcie i ucisza ostrzeżenie. Wyłączenie wszystkich ostrzeżeń ukryłoby także te o prawdziwych błędach.',
    45: 'Lombok woła equals listy, a ta porównuje elementy po kolei. Liczy się więc też kolejność: [1, 2] i [2, 1] są różne. Elementy muszą mieć własne equals, inaczej porównane zostaną ich adresy.',
    46: 'Tablica nie ma własnego equals, więc Lombok używa Arrays.equals, a dla zagnieżdżonych deepEquals. Tu ma przewagę nad rekordem, który porównuje tablice po adresie i wymaga ręcznej poprawki.',
    47: 'Taki test sprawdza Lomboka, a nie twój program, a Lombok ma własne testy. Czas lepiej poświęcić metodom z regułami. Gettery i tak zostaną wywołane przy okazji testowania prawdziwych zachowań.',
    48: 'Lombok oznacza wtedy swoje metody adnotacją @lombok.Generated, a JaCoCo takie pomija. Raport pokazuje pokrycie kodu, który napisał człowiek. Sztuczne testy getterów poprawiłyby liczbę, a nie jakość.',
    49: 'Plik w katalogu głównym działa na wszystkie klasy poniżej. Możesz np. wpisać lombok.data.flagUsage = error, żeby zakazać @Data, albo ustawić domyślne zachowanie callSuper. Zasady zespołu pilnuje wtedy kompilator, a nie pamięć.',
    50: 'Metoda powstaje dopiero przy kompilacji, więc zwykły edytor jej nie widzi w pliku. Wtyczka uczy IDE, co dopisze Lombok. To stały koszt tej biblioteki: potrzebuje jej każda osoba w zespole.',
    51: 'Lombok zmienia wewnętrzne struktury javac, a te nie są oficjalnym API i mogą się zmienić w każdym wydaniu. Sprawdź listę zmian Lomboka i podnieś go razem z Javą. Dotyczy to także wydań LTS.',
    52: 'Dodajesz pole i ono od razu liczy się w equals, hashCode i toString. W kodzie pisanym ręcznie łatwo o tym zapomnieć, a kompilator nie ostrzeże. Szybkość i pamięć są takie same, bo powstają zwykłe metody.',
    53: 'Automat nie wie, że nowe pole to token albo numer karty, i dopisze je do toString. Podobnie nowe pole z licznikiem nagle zmieni wynik equals. W klasach z wrażliwymi danymi używaj onlyExplicitlyIncluded.',
    54: 'Powstają zwykłe metody bez blokad, więc przy zmiennych polach drugi wątek może zobaczyć starą wartość. Brak setterów też nie wystarcza, jeśli pola nie są final albo getter oddaje zmienną listę.',
    55: 'Adnotacje zniknęły przy kompilacji, a w klasie zostały zwykłe metody, które Lomboka nie wołają. Dlatego wystarcza zakres provided. Możesz to sprawdzić: uruchom program bez Lomboka na classpath.',
    56: 'Lombok przenosi opis pola do wygenerowanej metody, więc dokumentacja i podpowiedzi w IDE go pokażą. Opisy osobne dla gettera i settera można rozdzielić w komentarzu nagłówkami GETTER i SETTER.',
    57: 'Każda metoda jest obietnicą, którą trudno potem wycofać. Często wystarcza @Getter, a settery tylko zachęcają do zmian z każdego miejsca. Dołożyć adnotację jest łatwo, a usunąć używany setter trudno.',
    58: 'Adnotacja nad polem poprawia jedną część, a reszta metod z @Data zostaje. Ustawienie hasła na null zniszczyłoby dane, a pisanie wszystkiego ręcznie odbiera sens Lomboka. Rozważ też wykluczenie z equals.',
    59: 'Pole nie wpływa już na equals ani hashCode, ale zostaje w klasie, ma getter i widać je w toString. Pasuje do czasu utworzenia lub licznika odsłon: dwa produkty nie są różne tylko dlatego, że jeden częściej oglądano.',
    60: 'Obie metody powstają z tej samej listy pól, więc równe obiekty zawsze mają ten sam kod. Dlatego jest jedna adnotacja na obie. Przy pisaniu ręcznym łatwo dodać pole tylko do jednej z nich i zepsuć działanie HashMap.',
    61: 'Enum może mieć pola, np. Status z polską nazwą label, i wtedy getter jest przydatny. Settery nad enumem Lombok odrzuca, i dobrze: stała jest jedna dla całego programu, więc zmiana dotknęłaby wszystkich.',
    62: 'Obliczenie rusza przy pierwszym wywołaniu gettera, a wynik zostaje zapamiętany, także przy wielu wątkach. Dobre dla kosztownych wartości, które nie zawsze są potrzebne. Pole musi być private final i mieć przypisane wyrażenie.',
    63: 'Każdy może czytać i zmieniać pole z pominięciem metody, więc getter niczego nie chroni. Lombok nie zmienia widoczności pola. Najpierw ustaw private, a potem zdecyduj, które pola pokazać.',
    64: 'Java rozróżnia wielkość liter. Lombok tworzy nazwę z get i pola z wielką pierwszą literą: name daje getName. Gdyby Lombok był wyłączony, nie działałoby też poprawne getName().',
    65: 'To niezależny projekt otwarty, dlatego trzeba go dodać i włączyć jako procesor. W samej Javie część jego zadań przejęły rekordy (od Javy 16), i stąd czasem pomyłka. Spring Boot tylko podaje jego wersję.',
    66: 'Oba są procesorami adnotacji. MapStruct musi zobaczyć gettery, które dopiero dopisuje Lombok, a dodatek lombok-mapstruct-binding pilnuje kolejności. Bez niego MapStruct zgłosi, że nie zna pól, choć widzisz je w klasie.',
    67: 'Każde pole potrzebuje dwóch metod, więc 10 × 8 × 2 = 160. Wynik 80 pomija settery. Do tego dochodzi po trzy metody na klasę: equals, hashCode i toString. Taka liczba tłumaczy popularność Lomboka.',
    68: 'Domyślnie do toString idą pola, a getTotal() liczy wartość bez pola. @ToString.Include nad metodą dołączy ją do wyniku. Zastanów się tylko, czy obliczenie nie jest kosztowne, bo ruszy przy każdym logowaniu.',
    69: 'Jeśli getter istnieje, także napisany ręcznie, Lombok go zawoła. Dzięki temu widać wartość taką, jaką dostają inni. Kłopot jest wtedy, gdy getter coś wczytuje lub liczy. doNotUseGetters = true każe czytać pole.',
    70: 'Formularz to same dane, które naprawdę się zmieniają, bez relacji, dziedziczenia i tajemnic, więc żadna z pięciu części @Data nie szkodzi. W encji problemem są leniwe pola, a w klasie z hasłem toString.',
    71: '@Data pracuje na polach obiektu, a tu nikt nie tworzy obiektów. Dla klas z samymi metodami statycznymi jest @UtilityClass, które dodaje prywatny konstruktor. Możesz też po prostu napisać go sam, to jedna linia.',
    72: 'Zasięg jest inny, a powstająca metoda taka sama. Połączenie obu daje zasadę z wyjątkiem: @Getter nad klasą i @Getter(AccessLevel.NONE) nad polem, którego nie chcesz pokazywać.',
    73: 'Po kompilacji getName() jest zwykłą metodą publiczną klasy nadrzędnej, więc dziedziczy się jak każda inna. callSuper dotyczy tylko equals, hashCode i toString, a nie getterów, i stąd bierze się pomyłka.',
    74: 'Lombok bierze do konstruktora pola wymagane, więc trzeba nazwę oznaczyć jako taką: final, jeśli się nie zmienia, @NonNull, jeśli ma nie być pusta. @AllArgsConstructor bierze po prostu wszystkie. Więcej w następnej lekcji.',
    75: 'Wartość początkową wykonuje każdy zwykły konstruktor, więc cena wyniesie 5. Wyjątkiem jest @Builder, który ją pomija i daje 0, chyba że dodasz @Builder.Default. Ta różnica to częsta niespodzianka.',
    76: 'Nazwa metody powstaje z nazwy pola, więc po zmianie istnieje tylko getTitle(). Kompilator wskaże wszystkie miejsca do poprawy. Zmiana nazwy przez IDE z wtyczką Lombok poprawi wywołania sama.',
    77: 'Jackson bierze nazwę z gettera, więc zamiast name pojawi się title. Kompilator tego nie wykryje, a klient przestanie widzieć pole. Ustal nazwę wprost przez @JsonProperty("name") i dodaj test zapisu do JSON.',
    78: 'Pakiet nazywa się po prostu lombok, bez org ani com, co jest wyjątkiem od zwyczaju. Współrzędne w pom.xml to org.projectlombok:lombok, stąd łatwo o pomyłkę w imporcie.',
    79: 'Nowa osoba nie widzi metod w pliku, a każda aktualizacja Javy czeka na Lomboka. Zespoły, które to przeszkadza, wybierają rekordy i kod generowany przez IDE. To kompromis, a nie błąd: wiele firm używa Lomboka od lat.',
    80: 'Polecenie Generate wpisuje metody do pliku, więc każdy je widzi i nie trzeba biblioteki. Ceną jest pielęgnacja: po dodaniu pola trzeba pamiętać o uzupełnieniu equals i toString, a kompilator o tym nie przypomni.',
    81: 'Mapa odłożyła wpis według dawnego hashCode, więc po zmianie pola get zwróci null, choć wpis istnieje i zajmuje pamięć. Kluczem powinno być coś niezmiennego: String, liczba albo rekord z niezmiennymi polami.',
    82: 'equals z Lomboka najpierw sprawdza typ, a dopiero potem pola. Osoba i produkt o tej samej nazwie nie są tym samym, więc to rozsądne zachowanie. Jednakowy toString nie ma wpływu na porównywanie.',
    83: 'Umowa brzmi: równe obiekty muszą mieć ten sam hashCode. Odwrotnie być nie musi: dwa różne obiekty mogą przypadkiem mieć ten sam kod. Lombok jej dotrzymuje, bo liczy obie metody z tych samych pól.',
    84: 'Lombok zakłada, że pole może być puste, i w toString wypisze słowo null. equals i hashCode też sobie z tym radzą. Wyjątek zobaczysz dopiero, gdy sam wywołasz metodę na wyniku, np. getItems().size().',
    85: 'Dopowiedz dwie rzeczy: działający program Lomboka nie potrzebuje, a od JDK 23 procesor trzeba włączyć wprost. Można też wspomnieć, że Lombok zmienia drzewo kompilatora, a zwykłe procesory tylko dodają pliki.',
    86: 'Do każdej wady podaj krótki przykład: setStatus z pominięciem reguł, dwie osoby równe przez pominięte imię, leniwa lista w toString, hasło w logu. Szybkość wadą nie jest, bo powstają zwykłe metody.',
    87: 'Uzasadnij wybór rodzajem danych, a nie przyzwyczajeniem. Rekord jest w Javie i nie ma setterów. Nie może jednak dziedziczyć po klasie ani być encją, i tam zostaje zwykła klasa, z Lombokiem lub bez.',
    88: 'Klucz zmienia się przy zapisie z null na liczbę, więc zmienia się hashCode i encja ginie w HashSet. Do tego toString i equals dotykają leniwych relacji. Hibernate wystartuje bez skargi, a problemy wyjdą w działaniu.',
    89: 'toString z @Data wypisze pełny numer, a logi czyta wiele osób. Zasady ochrony kart (PCI DSS) zabraniają trzymania go otwartym tekstem. Wyklucz pole albo pokazuj tylko 4 ostatnie cyfry.',
    90: 'Te pięć adnotacji to dokładnie skład @Data, więc jedna czyta się lepiej. Zanim zamienisz, zapytaj, czy settery są potrzebne. Jeśli nie, lepszy będzie rekord albo @Value z następnej lekcji.',
    91: 'Ostrzeżenie mówi o realnym ryzyku: dwa różne obiekty mogą wyjść równe. Autor powinien podjąć decyzję i ją zapisać: true, gdy pola z góry mają znaczenie, false, gdy pominięcie jest celowe.',
    92: 'Obiekt najpewniej nadal jest w zbiorze, bo size() się nie zmieniło, tylko zbiór szuka go według nowego kodu w innym miejscu. Zbiór sam się powiększa i nie gubi elementów, a odśmiecanie nie rusza obiektów, które ktoś trzyma.',
    93: 'W śladzie stosu powtarzają się na zmianę dwa toString, np. Order i Customer. Każdy wypisuje drugiego. Więcej pamięci na stos tylko opóźni błąd. Wyklucz jedną stronę przez @ToString.Exclude.',
    94: '@Override jest w java.lang i nic nie dopisuje: prosi kompilator o sprawdzenie, czy metoda naprawdę nadpisuje inną. Pozostałe trzy tworzą metody i wymagają biblioteki Lombok.',
    95: 'Dziesięć metod dostępu po trzy linie to 30, z odstępami około 40, a equals, hashCode i toString dokładają kolejne kilkadziesiąt. Zysk to nie tylko pisanie: tyle samo mniej trzeba potem czytać i poprawiać.',
    96: 'Metody powstają przy kompilacji, a budowanie przyrostowe pomija klasy, których kod się nie zmienił. Zmiana samego lombok.config może więc nie zadziałać. mvn clean compile utworzy wszystkie klasy od nowa.',
    97: 'Setter powstaje tylko dla pól, które można zmienić, a tu nie ma żadnego. Błędu nie będzie, ale adnotacja myli czytającego, więc ją usuń. Taka klasa to dobry kandydat na rekord.',
    98: '@Data łączy pięć adnotacji. Pozostałe pary są pomieszane: @Getter daje metody do odczytu, @ToString opis obiektu, a @EqualsAndHashCode porównywanie. Konstruktory mają osobne adnotacje.',
    99: 'Lombok kończy pracę razem z kompilacją, a jego adnotacje nie trafiają do klas. Pliku .java nie zmienia. O tajnych polach i klasie nadrzędnej nic nie wie, więc Exclude i callSuper musisz dodać sam.',
    100: 'Każda adnotacja to metoda, z której ktoś skorzysta, i skutek, za który odpowiadasz. Zacznij od @Getter i dokładaj resztę, gdy jest potrzebna. A jeśli dane się nie zmieniają, weź rekord i obejdź się bez biblioteki.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć niespodzianek z Lombokiem', t: 'Każda z tych klas się kompiluje. Dopiero uruchomienie pokazuje, co Lombok naprawdę dopisał.\n\n1. **Dziedziczenie bez `callSuper`.** Ola i Jan z IT są „równi”, więc zbiór trzyma jedną osobę. Z `callSuper = true` są dwie.\n2. **Zmiana obiektu w `HashSet`.** Po zmianie nazwy `contains` mówi „nie ma”, choć zbiór nadal ma jeden element.\n3. **Hasło w `toString`.** Zwykłe `@Data` je wypisuje. Z `@ToString.Exclude` nie.\n4. **Pole `isOpen`.** Getter to `isOpen`, a setter `setOpen`. Biblioteki JSON zobaczą więc pole `open`.\n5. **Dwa obiekty wskazują na siebie.** `toString` kręci się w kółko, aż skończy się stos.\n\nPunkt 4 sprawdzamy refleksją, czyli pytamy klasę o listę jej metod. Tak samo podejrzysz każdą inną klasę z Lombokiem.', k: String.raw`import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Data
class Person { private String name; }

@Data
class Worker extends Person { private String department; }

@Data
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
class GoodWorker extends Person { private String department; }

@Data
class Account {
    private String login;
    private String password;
}

@Data
class SafeAccount {
    private String login;
    @ToString.Exclude private String password;
}

@Getter
@Setter
class Door { private boolean isOpen; }

@Data
class Node { private Node other; }

static <T extends Person> T named(T person, String name) { person.setName(name); return person; }

Worker ola = named(new Worker(), "Ola"), jan = named(new Worker(), "Jan");
ola.setDepartment("IT");
jan.setDepartment("IT");
GoodWorker goodOla = named(new GoodWorker(), "Ola"), goodJan = named(new GoodWorker(), "Jan");
goodOla.setDepartment("IT");
goodJan.setDepartment("IT");
System.out.println("1. bez callSuper: " + new HashSet<>(List.of(ola, jan)).size() + ", z callSuper: " + new HashSet<>(List.of(goodOla, goodJan)).size());

Person person = named(new Person(), "Ewa");
Set<Person> people = new HashSet<>(List.of(person));
person.setName("Ewelina");
System.out.println("2. contains: " + people.contains(person) + ", size: " + people.size());

Account account = new Account();
account.setLogin("ola");
account.setPassword("kot123");
SafeAccount safe = new SafeAccount();
safe.setLogin("ola");
safe.setPassword("kot123");
System.out.println("3. " + account + " / " + safe);

System.out.println("4. " + Arrays.stream(Door.class.getDeclaredMethods()).map(method -> method.getName()).sorted().toList());

Node first = new Node(), second = new Node();
first.setOther(second);
second.setOther(first);
try {
    first.toString();
} catch (StackOverflowError e) {
    System.out.println("5. StackOverflowError");
}
// Wynik:
// 1. bez callSuper: 1, z callSuper: 2
// 2. contains: false, size: 1
// 3. Account(login=ola, password=kot123) / SafeAccount(login=ola)
// 4. [isOpen, setOpen]
// 5. StackOverflowError`,
    grafika: { plik: 'co-do-klasy', svg: ['tabele', { title: 'Co dać do której klasy?', alt: 'Tabela pięciu rodzajów klas i zalecanych narzędzi: dane niezmienne dostają rekord, formularz Data, klasa z regułami Getter i własne metody, encja Getter, a klasa dziedzicząca Data z callSuper.', note: 'Zacznij od rekordu. Lombok przydaje się tam, gdzie rekord nie pasuje.', tables: [{ name: 'Wybór dla pięciu klas', cols: ['klasa', 'wybór', 'dlaczego'], rows: [['dane się nie zmieniają', 'record', 'jest w samej Javie'], ['formularz, ustawienia', '@Data', 'zmienne, bez reguł'], ['zamówienie z regułami', '@Getter + metody', 'bez publicznych setterów'], ['encja Hibernate', '@Getter', 'equals i toString ruszą relacje'], ['klasa, która dziedziczy', '@Data + callSuper', 'inaczej gubi pola wyżej']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '4,1': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zamówienie, którego nie da się zepsuć', t: 'Trzy klasy i trzy różne wybory. `OrderForm` to dane z formularza, `Item` to niezmienna pozycja, a `Order` ma reguły.\n\n1. **`@Data` dla formularza.** Wszystko można zmieniać i nic złego z tego nie wyniknie.\n2. **Rekord dla pozycji.** Lombok niepotrzebny.\n3. **`@Getter` dla zamówienia.** Nie ma `setStatus`, więc jedyną drogą do „opłacone” jest `pay()`.\n4. **`@RequiredArgsConstructor`** robi konstruktor z polami `final`. `@NonNull` dopisuje sprawdzenie i podaje w wyjątku nazwę pola.\n5. **Własny getter listy.** Lombok zobaczy, że `getItems` już jest, i go nie ruszy. Nasza wersja oddaje kopię, więc nikt nie dopisze pozycji z boku.\n6. **Własny setter z kontrolą.** `setDiscount` pilnuje zakresu.\n\nLombok oszczędza tu kilkanaście linii, ale reguły nadal piszesz sam.', k: String.raw`import lombok.Data;
import lombok.Getter;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.ToString;

@Data
class OrderForm {
    private String customer;
    private List<Item> items = new ArrayList<>();
}

record Item(String name, int price) { }

enum Status { NEW, PAID }

@Getter
@ToString
@RequiredArgsConstructor
class Order {
    private final int id;
    @NonNull private final String customer;
    private final List<Item> items = new ArrayList<>();
    private Status status = Status.NEW;
    private int discount;

    List<Item> getItems() { return List.copyOf(items); }         // Lombok zostawi te metode w spokoju

    void add(Item item) {
        if (status == Status.PAID) throw new IllegalStateException("zamowienie jest juz oplacone");
        items.add(item);
    }
    void setDiscount(int percent) {
        if (percent < 0 || percent > 50) throw new IllegalArgumentException("rabat od 0 do 50, a nie " + percent);
        discount = percent;
    }
    int total() { return items.stream().mapToInt(Item::price).sum() * (100 - discount) / 100; }
    void pay() {
        if (items.isEmpty()) throw new IllegalStateException("puste zamowienie");
        status = Status.PAID;
    }
}

static void attempt(String title, Runnable work) {
    try {
        work.run();
        System.out.println(title + ": ok");
    } catch (RuntimeException e) {
        System.out.println(title + ": " + e.getClass().getSimpleName() + " - " + e.getMessage());
    }
}

OrderForm form = new OrderForm();
form.setCustomer("Ala");
form.getItems().add(new Item("kubek", 20));
form.getItems().add(new Item("talerz", 30));

Order order = new Order(1, form.getCustomer());
form.getItems().forEach(order::add);
order.setDiscount(10);
System.out.println(order);
System.out.println("razem: " + order.total());

attempt("rabat 90", () -> order.setDiscount(90));
attempt("dopisanie z boku", () -> order.getItems().add(new Item("gratis", 0)));
attempt("zaplata", order::pay);
attempt("pozycja po zaplacie", () -> order.add(new Item("lyzka", 5)));
attempt("brak klienta", () -> new Order(2, new OrderForm().getCustomer()));
System.out.println("status: " + order.getStatus() + ", pozycji: " + order.getItems().size());
// Wynik:
// Order(id=1, customer=Ala, items=[Item[name=kubek, price=20], Item[name=talerz, price=30]], status=NEW, discount=10)
// razem: 45
// rabat 90: IllegalArgumentException - rabat od 0 do 50, a nie 90
// dopisanie z boku: UnsupportedOperationException - null
// zaplata: ok
// pozycja po zaplacie: IllegalStateException - zamowienie jest juz oplacone
// brak klienta: NullPointerException - customer is marked non-null but is null
// status: PAID, pozycji: 2` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„cannot find symbol: getName()”.** Procesor się nie uruchomił. Dodaj `annotationProcessorPaths`.\n- **Maven buduje, a IntelliJ podkreśla na czerwono.** Włącz annotation processing w ustawieniach.\n- **Po zmianie wersji Javy Lombok przestał działać.** Jest za stary. Podnieś jego wersję.\n- **Obiekt jest w zbiorze, a `contains` mówi, że nie.** Ktoś zmienił pole po dodaniu.\n- **Dwie różne osoby są równe.** Brakuje `callSuper = true`.\n- **Hasło w logu.** Dodaj `@ToString.Exclude`.\n- **`LazyInitializationException` przy zwykłym logowaniu encji.** `toString` z `@Data` rusza leniwą listę.\n- **W JSON jest `open` zamiast `isOpen`.** Nazwa pola zaczyna się od `is`. Zmień ją.' },
];
