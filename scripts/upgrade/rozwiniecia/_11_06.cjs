// 11/06 Testy w Ancie: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Testy pomagają tylko wtedy, gdy ktoś je uruchamia. Dodasz je do budowania tak, żeby program z błędem w ogóle nie został spakowany. Zobaczysz też trzy sytuacje, w których Ant ogłasza sukces, choć testy nic nie sprawdziły.\n\nPo tej lekcji będziesz umieć:\n\n- uruchomić testy JUnit 5 z Anta,\n- zatrzymać budowanie po błędzie i mimo to dostać raport,\n- znaleźć w raporcie przyczynę,\n- rozpoznać fałszywy sukces.' },
    2: { t: '- Osobny katalog `test` i osobne klasy w `build/test`. Dzięki temu testy nie trafią do JAR klienta.\n- Jeden plik `junit-platform-console-standalone` z Maven Central, zapisany jako `lib/junit.jar`. Zawiera cały JUnit 5.\n- Zadanie `junitlauncher`, dostępne od Anta 1.10.3. Starsze zadanie `junit` obsługuje tylko JUnit 3 i 4.\n\nTesty kompilujesz osobnym `javac`. Na jego classpath są klasy programu i JUnit. Program o JUnit nie wie i tak ma zostać.' },
    3: { t: 'W fabryce taśma staje, gdy kontroler znajdzie wadę. Ale jeśli kontroler nie przyszedł do pracy, taśma jedzie dalej i nikt nie widzi różnicy. Dlatego sprawdzaj nie tylko, czy testy przeszły, ale też **ile** ich było.\n\nNagły spadek z 340 testów do 12 to alarm, nawet gdy wszystkie są zielone.' },
    4: { t: 'Wystarczy, że `jar` zależy od `test`. Nikt nie musi wtedy pamiętać o testach, bo nie da się spakować programu z ich pominięciem przez nieuwagę:' },
    5: { t: 'Zwróć uwagę na `haltOnFailure`. Bez niego Ant wypisze błędy i pójdzie dalej. Wzorzec `**/*Test.class` wybiera klasy po nazwie, więc zespół musi trzymać się jednej końcówki:' },
    6: { t: '`haltOnFailure` kończy budowanie od razu. Jeśli chcesz jeszcze zrobić raport, zapamiętaj wynik i przerwij na końcu. Sama właściwość to tylko notatka: bez `fail` budowanie się uda mimo błędów:' },
    7: { t: '1. W podsumowaniu znajdź klasę, w której `Failures` jest większe od 0.\n2. Otwórz `build/reports/TEST-NazwaKlasy.txt`.\n3. Przeczytaj `expected: <61> but was: <60>`: pierwsza liczba to twoje oczekiwanie, druga to wynik programu.\n4. Uruchom tylko ten test i popraw kod albo błędne oczekiwanie.\n\nNie uruchamiaj budowania w kółko z nadzieją, że przejdzie. Test, który raz działa, a raz nie, ma przyczynę: czas, kolejność albo sieć.' },
    8: { t: '`<fork/>` w `testclasses` uruchamia testy w nowym procesie. Możesz podać im pamięć i ustawienia, np. `<sysproperty key="env" value="test"/>`. Bez niego testy działają w tej samej Javie co Ant i widzą jego biblioteki.\n\nStart nowej Javy trwa chwilę, ale warunki są bliższe tym u klienta.' },
    9: { t: '- Serwer CI blokuje połączenie gałęzi, gdy testy nie przejdą. Patrzy na kod wyjścia, a nie na napisy.\n- Szybkie testy przy każdej zmianie, wolne w nocy.\n- W starych projektach: JUnit 3 (`extends TestCase`) i JUnit 4 (`org.junit.Test`).\n- Maven i Gradle robią to samo poleceniem `mvn test` lub `gradle test`.' },
    10: { t: '- Klasa nazywa się `PriceTests`, a wzorzec to `*Test.class`: **zero testów i BUILD SUCCESSFUL**.\n- Kod wywołuje `System.exit(0)`: testy znikają w połowie, a budowanie wygląda na udane. Nawet z `fork`!\n- Zapomniane `@Test`: metoda nigdy się nie uruchomi.\n- `-DskipTests=false` przy `unless="skipTests"` i tak pominie testy, bo liczy się samo istnienie właściwości.\n- Zwykłe `assert` w Javie jest wyłączone, dopóki nie dodasz `-ea`.\n- W starych projektach zadanie `junit` bez biblioteki `ant-junit4` nie widzi `@Test`.' },
    11: { t: 'Testy nie przechodzą, ale JAR i tak powstaje. W logu widać `Failures: 1`, a pod spodem BUILD SUCCESSFUL. Serwer CI też uzna to za sukces, bo Ant kończy się kodem 0:' },
    12: { t: 'Najpierw sprawdź, czy jest co uruchomić. Raz celowo zepsuj test i zobacz, czy budowanie naprawdę stanie. Zabezpieczenie, którego nikt nie wypróbował, to tylko nadzieja:' },
    13: { t: '- Na CI i przed wydaniem: zawsze.\n- Na laptopie możesz uruchomić jeden test albo tylko szybkie.\n- Pomijanie wszystkich testów (`-DskipTests=true`) zostaw na wyjątki i zabroń go przy wydaniu, np. przez `<fail if="skipTests"/>` w celu `release`.\n\nTesty, których nikt nigdzie nie uruchamia, psują się po cichu. Wolne też muszą mieć swoją porę, choćby w nocy.' },
    15: { t: '- `jar` zależy od `test`, a błąd zatrzymuje budowanie.\n- Raport rób przed `fail`, bo jest potrzebny właśnie wtedy, gdy coś nie działa.\n- Pilnuj liczby testów: zero testów też daje sukces.\n- Przyczynę błędu czytaj w raporcie, a nie zgaduj z podsumowania.' },
  },
  o: {
    7: { B: 'Żeby testy trafiły do JAR', C: 'Żeby testy sprawdziły gotowy plik JAR', D: 'Żeby kompilacja ruszyła dwa razy' },
    8: { A: 'Ant kończy z błędem', B: 'Ant pominie tylko cel jar', D: 'Ant powtórzy test' },
    9: { A: 'Testy były bardzo szybkie', C: 'Raport trafił tylko do pliku', D: 'JUnit nie wypisuje udanych testów' },
    10: { A: 'Zgłosi błąd testu', B: 'Uruchomi resztę testów w nowej Javie', C: 'Oznaczy testy jako pominięte' },
    11: { B: 'Zmienić exit(0) na exit(1)', C: 'Dodać element fork', D: 'Otoczyć wywołanie exit przez try' },
    12: { A: 'Numer linii', D: 'Najmniejszy dozwolony wynik' },
    13: { A: 'Słowa public', C: 'Konstruktora bez argumentów', D: 'Wpisu we wzorcu klas' },
    14: { A: 'Test działa bez zmian', B: 'Test zostanie pominięty z ostrzeżeniem', C: 'JUnit 5 sam zamieni adnotację' },
    15: { B: 'Przepisać wszystkie testy naraz, w jednym commicie', C: 'Zmienić same importy w plikach', D: 'Nie da się, trzeba wybrać jedną wersję' },
    16: { B: 'test', D: 'junit5' },
    17: { A: 'Bo javac przyjmuje tylko jeden katalog z kodem naraz', C: 'Bo testy wymagają innej Javy', D: 'Bo klasy testów nadpisałyby program' },
    18: { B: 'Sterownik bazy' },
    19: { B: 'Testy na kilku rdzeniach', C: 'Osobną Javę dla każdej metody testu', D: 'Ochronę przed skutkami System.exit' },
    20: { A: 'W adnotacji nad testem', B: 'W manifeście programu', D: 'W zadaniu javac kompilującym testy' },
    21: { A: 'Za mało pamięci', C: 'Powtórzone nazwy metod', D: 'Zbyt krótki limit czasu' },
    22: { B: 'Żadnego, metody są statyczne' },
    23: { D: 'Raz przed pierwszym testem' },
    24: { A: 'Zmienić strefę czasową testu', B: 'Dodać @Disabled na styczeń', D: 'Sprawdzać tylko rok' },
    25: { A: 'Żeby test dostał więcej czasu', C: 'Żeby uruchomił się na końcu', D: 'Żeby jego błąd nie zatrzymał budowania' },
    26: { A: 'Oznaczyć je @Disabled', B: 'Przenieść je do src', C: 'Zmniejszyć w nich liczbę asercji' },
    27: { B: 'Zostawić, nie przeszkadza', C: 'Zamienić na assumeTrue(false)', D: 'Przenieść na koniec klasy' },
    28: { A: 'assert porównuje referencje', B: 'assert działa tylko w testach', D: 'Brakuje importu z JUnit' },
    29: { A: 'W podsumowaniu na ekranie', C: 'W pliku build.xml', D: 'W katalogu build/test' },
    30: { A: 'Dla osoby czytającej raport w edytorze', B: 'Dla kompilatora', C: 'Dla Anta, by powtórzył złe testy' },
    32: { A: 'Ant sam przerwie na końcu celu', B: 'Raport będzie pusty', D: 'Testy uruchomią się dwa razy' },
    33: { A: 'Szuka słowa FAILED w logu', C: 'Czyta katalog build/reports', D: 'Sprawdza, czy powstał JAR' },
    34: { A: 'Powtarzać go, aż przejdzie', B: 'Usunąć z niego asercje', C: 'Oznaczyć go @Tag("slow")' },
    35: { B: 'Dłuższym sleep, z dużym zapasem czasu', C: 'Pętlą bez limitu', D: 'Dwoma krótszymi sleep' },
    36: { A: 'Żeby go przyspieszyć', B: 'Żeby poczekał na serwer', D: 'Żeby zmierzyć czas do raportu' },
    37: { A: 'try z pustym catch', C: 'assertNull na wyniku', D: '@Test(expected = …) z JUnit 5' },
    38: { A: 'Nie skompiluje się', B: 'JUnit go pominie', C: 'Zostanie oznaczony jako Aborted' },
    39: { B: 'Tak, skoro przechodzi, to działa', C: 'Tak, jeśli daje pokrycie', D: 'Nie, dobry test musi czasem zawieść' },
    40: { A: 'Poprawić kod, a test dopisać później', B: 'Podnieść numer wersji', D: 'Zmienić istniejący test, żeby przechodził' },
    42: { A: 'Trzeba użyć assertSame', C: 'Argumenty są w złej kolejności' },
    43: { B: 'Uruchamiać go rzadziej', C: 'Podać własny adres e-mail', D: 'Oznaczyć go @Tag("mail")' },
    44: { A: 'Jest zawsze krótszy', B: 'Nie ma asercji', D: 'Sprawdza kilka metod jednej klasy' },
    45: { A: 'Integracyjne, bo sprawdzają więcej', C: 'Zawsze równocześnie', D: 'Bez znaczenia, wynik jest ten sam' },
    46: { B: '0' , C: '4, z nagłówkiem' },
    47: { B: 'Tak, inaczej te testy znikną', C: 'Tak, wzorcem **/*$*.class', D: 'Nie, bo @Nested nie zawiera testów' },
    48: { A: 'CSV trzeba wczytać przez JUnit', B: 'Plik powinien leżeć w src', D: 'Ukośniki muszą być odwrotne' },
    49: { A: '@AfterAll z System.exit', C: 'Katalogu build/test', D: '@Disabled' },
    50: { A: 'Brak błędów w programie', B: 'Że każda gałąź if jest sprawdzona', C: 'Że asercje są dobre' },
    51: { D: 'Klasy testów mają 100%' },
    52: { A: 'Skasować najdłuższe testy, a zostawić tylko te szybkie', B: 'Uruchamiać je raz w miesiącu', D: 'Dać Antowi więcej pamięci' },
    53: { A: 'Równoległość wyłącza asercje', C: 'JUnit miesza wyniki w raporcie', D: 'Brakuje im limitu czasu' },
    54: { A: 'Port 8081', B: 'Port 80', C: 'Port podany w README' },
    56: { D: 'Nie, bo -D działa tylko z if' },
    57: { A: 'Napisać o tym w README', C: 'Ukryć cel test przed myślnikiem', D: 'Dodać unless="skipTests" do release' },
    58: { A: 'Klas programu', B: 'Zadania junitlauncher', C: 'Adnotacji @Test' },
    59: { B: 'Zamiennikiem zadania junitlauncher', C: 'Wtyczką do IDE', D: 'Biblioteką do raportów HTML' },
    62: { A: '@Order działa tylko w JUnit 4', B: 'Oba testy będą wolniejsze', C: 'Raport połączy je w jeden' },
    63: { C: 'Uruchomi test trzy razy', D: 'Zamieni błędy na ostrzeżenia' },
    64: { A: 'Wszystkie testy przeszły', B: 'Wzorzec nie znalazł klas', D: 'Testy przerwał System.exit' },
    65: { A: 'Nic, wszystkie są zielone', C: 'Sprawdzam, czy budowanie przyspieszyło', D: 'Uruchamiam CI jeszcze raz' },
    66: { A: 'Nie, spowalniają budowanie', B: 'Tylko testy integracyjne', C: 'Dopiero po wydaniu wersji' },
    67: { B: 'Tak, wszystkie', C: 'Tak, ale tylko HTML', D: 'Tak, ale tylko z błędami' },
    68: { A: 'Liczbę testów w klasie', B: 'Kolejność metod w pliku', D: 'Nazwę gałęzi' },
    69: { A: 'Test powinien przyjąć obie postacie liczby', C: 'Zmienić język serwera', D: 'Porównywać bez przecinka' },
    70: { A: 'Dobry pomysł, testy są prostsze', B: 'Dobry, jeśli ma słowo test w nazwie', C: 'Wystarczy komentarz z ostrzeżeniem' },
    71: { B: 'Także pola i metody private', C: 'Tylko klasy publiczne', D: 'Tylko klasy z adnotacją @Test' },
    72: { A: 'Tak, po zmianie jej na public albo na static', B: 'Tak, refleksją', D: 'Nie, bo kompilator ją sprawdza' },
    73: { A: 'BUILD FAILED', C: 'BUILD SUCCESSFUL bez żadnego śladu', D: 'Ant powtórzy uruchomienie' },
    74: { A: 'Bo JUnit nie obsługuje HTTP', B: 'Bo odpowiedzi API nie da się porównać', C: 'Bo Ant blokuje sieć w testach' },
    75: { B: 'Wykryje więcej błędów niż inne', C: 'Zastąpi testy jednostkowe', D: 'Zadziała tylko w jednym systemie' },
    76: { A: 'Kod, test, wdrożenie', B: 'Plan, kod, test', D: 'Test, test integracyjny, kod' },
    77: { A: 'W atrybucie destfile', C: 'W elemencie classpath', D: 'W listener legacy-plain' },
    78: { A: 'Usunąć plik programu z classpath', B: 'Przywracać plik po każdym teście', C: 'Uruchamiać testy z fork' },
    79: { B: 'Test znalazł błąd', C: 'Test przekroczył @Timeout', D: 'Test ma @Disabled' },
    80: { A: 'assertTrue, bo daje pewniejszy wynik', B: 'Oba dają to samo', D: 'assertTrue, ale z opisem błędu' },
    81: { A: 'Sprawdzać całą klasę', C: 'Sprawdzać jedną linię kodu', D: 'Mieć dokładnie jedną asercję i nic więcej' },
    82: { A: 'println spowalnia testy', B: 'JUnit ukrywa napisy', C: 'Napisy nie trafią do raportu' },
    83: { B: 'Ant zgłosi brak pliku .java', C: 'JUnit pominie tę klasę', D: 'Nic, javac usunie klasę' },
    84: { A: 'Tak, zawsze', B: 'Nie, CI samo rozpozna taki plik', D: 'Tak, bo README trafia do JAR' },
    85: { A: 'Tylko po, bo kod się zmienia', C: 'Tylko przed, potem już nie warto', D: 'Raz dziennie, w nocy' },
    86: { A: 'Mock jest szybszą bazą danych', B: 'Mock działa tylko z JUnit 4', C: 'Mock to kopia prawdziwego obiektu' },
    87: { B: 'Budowanie jest zielone przy każdej zmianie w kodzie', C: 'Raport HTML się tworzy', D: 'Budowanie trwa dłużej niż bez testów' },
    88: { A: 'Błąd: nieznany znacznik', B: 'Uruchomią się wszystkie', D: 'Uruchomią się testy bez znacznika' },
    89: { A: 'Nazwę testu do raportu', C: 'Oczekiwany typ', D: 'Dopuszczalną różnicę' },
    91: { D: 'try z fail() w catch' },
    92: { A: 'Atrybutu fork', B: 'Biblioteki ant-junit', D: 'Końcówki Test w nazwie' },
    93: { A: 'Żeby zwiększyć pokrycie', C: 'Żeby przerwać zbyt długie testy', D: 'Żeby wymusić test do każdej klasy' },
    94: { A: 'Błąd kompilacji testów', B: 'Zmiana trafi do gotowego JAR', C: 'JUnit przerwie resztę testów' },
    97: { A: 'Uzna test za udany', C: 'Uruchomi resztę testów w nowej Javie', D: 'Oznaczy testy jako pominięte' },
    98: { A: 'Długi log i brak ostrzeżeń', B: 'Pokrycie 100% i brak pominięć', C: 'Krótki czas i zielony kolor' },
    99: { B: 'Zły test zawsze zatrzymuje Anta', D: '@Disabled zatrzymuje budowanie' },
    100: { A: 'Testy wystarczy uruchomić przed wydaniem programu', B: 'Jeśli budowanie jest zielone, liczba testów nie ma znaczenia', D: 'Testy spakuj razem z programem, żeby klient mógł je uruchomić' },
  },
  w: {
    1: 'depends uruchamia najpierw to, od czego cel zależy. Testy zawsze są więc przed pakowaniem, nawet gdy ktoś wpisze samo „ant jar”.',
    2: 'Pasuje tylko PriceTest.class. Klasa wewnętrzna, PriceTests i TestData mają inne zakończenia. PriceTests to prawdziwy kłopot: jej testy przepadną po cichu.',
    3: 'unless blokuje cel, gdy właściwość istnieje. JAR powstaje wtedy bez sprawdzenia, a w logu nie ma o tym ani słowa.',
    4: 'Zwykłe unless pyta, czy właściwość istnieje, a nie jaką ma wartość. Testy zostały więc pominięte! Pomaga zapis unless="${skipTests}".',
    5: 'failureProperty ustawia właściwość, raport się robi, a fail kończy budowanie przed jar. Dzięki temu masz i raport, i zatrzymanie.',
    6: 'Taki warunek chroni przed budowaniem bez żadnego testu. Sam junitlauncher nie zgłosiłby kłopotu: skoro nic nie uruchomił, nic nie zawiodło.',
    7: 'Bez tej zależności ktoś zbuduje i wyśle JAR, zapominając o testach. Same testy działają na klasach i do gotowego pliku nie trafiają.',
    8: 'W podsumowaniu będzie Failures: 1, ale na końcu BUILD SUCCESSFUL. Dobrze wygląda tylko dla kogoś, kto czyta ostatnią linię.',
    9: 'Np. klasa PriceTests i wzorzec *Test.class. Dodaj kontrolę, że plików jest więcej niż zero. Udane testy też zostawiają ślad w podsumowaniu.',
    10: 'Kod 0 oznacza „wszystko dobrze”, choć reszta testów się nie uruchomiła. Osobna Java chroni Anta przed zamknięciem, ale nie przed pomyłką.',
    11: 'exit kończy Javę natychmiast, więc catch nic nie da. exit(1) zatrzyma budowanie, ale reszta testów i tak się nie wykona.',
    12: 'assertEquals(oczekiwane, prawdziwe). Zamiana kolejności daje mylący komunikat: szukasz wtedy błędu w kodzie, który działa dobrze.',
    13: 'JUnit 5 nie wymaga public. Bez @Test metoda jest zwykłym kodem i nikt jej nie woła. Raport pokaże po prostu jeden test mniej.',
    14: 'To adnotacja z JUnit 4. W JUnit 5 jest org.junit.jupiter.api.Test. Łatwo o pomyłkę, bo IDE podpowiada obie pod tą samą nazwą.',
    15: 'Vintage uruchamia stare testy obok nowych. Potrzebna jest też biblioteka junit 4. Sama zmiana importów nie wystarczy, bo zmieniły się też asercje.',
    16: 'Zadanie junit zna tylko wersje 3 i 4. Można też uruchomić ConsoleLauncher przez zadanie java, ale wtedy pamiętaj o failonerror, bo bez niego błędy nikogo nie zatrzymają.',
    17: 'Program nie widzi wtedy JUnit, więc nie zacznie go przypadkiem używać. Osobny katalog sprawia też, że jar pakuje tylko klasy programu.',
    18: 'Pozostałe są potrzebne w obu miejscach: test uruchamia program, a ten nadal chce swoich zasobów i sterownika bazy.',
    19: 'Program nie widzi bibliotek Anta. Start nowej Javy trwa jednak chwilę. Przed exit(0) to nie chroni: zakończy nową Javę z kodem sukcesu.',
    20: 'Bez fork testy używają pamięci samego Anta, więc nie ma jej jak zmienić z pliku. Element javac dotyczy kompilacji, a nie uruchomienia.',
    21: 'Pierwszy zostawia dane drugiemu. Każdy test powinien zaczynać od czystego stanu. Sprawdź to, uruchamiając testy w odwrotnej kolejności.',
    22: 'Domyślnie nowy dla każdej metody. Dlatego zwykłe pola są bezpieczne, a static nie. Pole zmienione w jednym teście w drugim jest znów świeże, jak po uruchomieniu od nowa.',
    23: 'Raz na klasę działa @BeforeAll i w zwykłej klasie musi być static. Do przygotowania świeżych danych właściwe jest @BeforeEach.',
    24: 'Clock.fixed sprawia, że „dziś” zawsze jest takie samo. Program powinien dostać zegar z zewnątrz, wtedy sprawdzisz też koniec miesiąca.',
    25: 'excludeTags="slow" przyspiesza codzienną pracę, a CI uruchamia wszystko. Sam znacznik niczego nie zmienia, dopóki ktoś go nie użyje.',
    26: 'Test, którego nikt nie uruchamia, psuje się po cichu. @Disabled ukryłby go wszędzie, także na serwerze, a to już nie jest pomijanie na laptopie.',
    27: 'Daje fałszywe poczucie, że coś jest sprawdzane. Zawsze wpisuj powód i numer zadania. Stary test w razie potrzeby wróci z historii Git.',
    28: 'Włącza je opcja -ea. Asercje z JUnit działają zawsze, bo to zwykłe metody. Dlatego w testach używaj assertEquals, a nie assert.',
    29: 'Ekran pokazuje samą liczbę błędów. Raport zapisze listener legacy-plain: znajdziesz w nim oczekiwaną wartość, wynik i linię w teście.',
    30: 'Jenkins i podobne narzędzia umieją go wczytać i pokazać historię testów. Człowiekowi wygodniej czyta się legacy-plain albo stronę HTML.',
    31: 'Budowanie kończy się przed raportem, czyli wtedy, gdy jest najbardziej potrzebny. Użyj failureProperty, a fail daj na końcu.',
    32: 'Właściwość jest tylko notatką. Ktoś musi na nią zareagować. To groźny błąd, bo raport pokaże problem, a serwer i tak będzie zielony.',
    33: '0 znaczy sukces, inna liczba błąd. Dlatego haltOnFailure lub fail są konieczne. Napisów w logu zwykle nikt automatycznie nie czyta.',
    34: 'Gdy ludzie przyzwyczają się do losowych błędów, przeoczą prawdziwy. Taki test często pokazuje też prawdziwy kłopot z wątkami w programie.',
    35: 'Np. CountDownLatch.await z limitem. Test jest wtedy szybszy i pewniejszy: rusza zaraz po zdarzeniu, a na wolnym serwerze poczeka dłużej.',
    36: 'Bez limitu jeden zawieszony test blokuje serwer CI na godziny. Limit daj z zapasem, bo serwer bywa wolniejszy niż twój laptop.',
    37: 'Pusty catch przepuści też sytuację, w której wyjątku nie było. assertThrows zwraca wyjątek, więc sprawdzisz jeszcze jego komunikat.',
    38: 'Wykryje tylko wyjątek. Dodaj sprawdzenie wyniku. Takie testy podnoszą pokrycie i liczbę testów, a prawie niczego nie pilnują.',
    39: 'Zmień na chwilę kod i sprawdź, czy test to zauważy. Jeśli nadal jest zielony, sprawdza coś innego, niż myślisz, albo nic.',
    40: 'Test najpierw nie przechodzi, a po poprawce tak. Błąd już nie wróci niezauważony. Pisząc test później, nie masz dowodu, że go wykrywa.',
    41: 'Pomyłki > zamiast >= siedzą na granicy. 9 ma nie dać rabatu, a 10 już tak. Wartości daleko od granicy przejdą przy obu zapisach.',
    42: 'Suma to 0.30000000000000004. Podaj dopuszczalną różnicę jako trzeci argument, a do pieniędzy użyj BigDecimal.',
    43: 'Lista zapisanych wiadomości wystarczy, żeby sprawdzić treść i liczbę. Test działa wtedy bez sieci i nie zaśmieca nikomu skrzynki.',
    44: 'Jest wolniejszy, więc zwykle ma osobny cel i nazwę, np. *IT. Liczba metod nie ma znaczenia: ważne, że w grę wchodzi coś spoza Javy.',
    45: 'Nie ma sensu czekać na bazę, gdy zawodzi zwykłe mnożenie. Prosty test wskaże też od razu metodę, a integracyjny tylko cały obszar.',
    46: 'Każdy wiersz jest osobnym testem, więc widać, które dane zawiodły. Przy pętli w jednym teście pierwszy błąd ukryłby pozostałe.',
    47: 'JUnit sam znajduje klasy wewnętrzne oznaczone @Nested. Dodanie ich do wzorca mogłoby tylko uruchomić te same testy drugi raz.',
    48: 'Trzymaj dane w test-resources i czytaj z classpath. Wtedy plik jedzie razem z projektem i działa także na serwerze CI z Linuksem.',
    49: 'JUnit tworzy pusty katalog i usuwa go po teście. Każdy test dostaje własny, więc nie przeszkadzają sobie nawet uruchomione równolegle.',
    50: 'Test bez asercji też daje pokrycie. Patrz na nie jak na mapę miejsc bez testów, a nie jak na ocenę jakości.',
    51: 'Od razu wiadomo, gdzie dopisać testy. Średnia niewiele mówi, bo podnoszą ją dziesiątki prostych getterów, w których nie ma co zepsuć.',
    52: 'Raport XML podaje czas każdego testu. Często kilka testów zabiera większość czasu, np. przez sleep albo start serwera w każdej klasie.',
    53: 'Każdy test powinien mieć własne dane, a port niech wybierze system. Uruchamiane po kolei nie wchodziły sobie w drogę, więc nikt nie widział błędu.',
    54: 'Po starcie odczytaj, jaki port dostałeś. Nie będzie konfliktu z inną aplikacją ani z drugim budowaniem na tym samym serwerze.',
    55: 'Przydaje się przy szukaniu błędu. Nazwy możesz podać przez -D. Samo „ant PriceTest.ok” szukałoby celu o takiej nazwie.',
    56: 'Nie podawaj jej wcale albo napisz unless="${skipTests}". To podstępne, bo polecenie wygląda, jakby właśnie włączało testy.',
    57: 'Prosta kontrola działa nawet wtedy, gdy wszyscy się spieszą. unless w celu release zadziałałoby odwrotnie: po cichu pominęłoby całe wydanie.',
    58: 'Dodaj lib/junit.jar do test.path i podaj classpathref. Komunikat „package … does not exist” zawsze mówi o bibliotece, a nie o adnotacji.',
    59: 'Wygodny w Ancie, bo zamiast kilku bibliotek pobierasz jedną. Można go też uruchomić samodzielnie z konsoli, zupełnie bez Anta.',
    60: 'Możesz tam wpisać zwykłe zdanie po polsku. @Tag służy do wybierania testów, a @Order do kolejności, więc nazwy w raporcie nie zmienią.',
    61: 'Od razu wiadomo, jaka zasada przestała działać. Dobra nazwa oszczędza otwierania kodu testu, gdy w raporcie jest pięć błędów.',
    62: 'Jeden błąd pociąga kolejne i trudno znaleźć ten pierwszy. Niech każdy test sam przygotuje dane, np. w metodzie z @BeforeEach.',
    63: 'Zwykłe asercje kończą test na pierwszej złej. Dzięki assertAll nie poprawiasz błędów po jednym, z budowaniem po każdej poprawce.',
    64: 'Klasy znaleziono, ale wszystkie testy były wyłączone. Pominięte testy nie dają pewności. Sprawdź @Disabled i warunki uruchomienia.',
    65: 'Mógł się zmienić wzorzec albo katalog. Warto pilnować minimalnej liczby w CI. Zielony kolor mówi tylko, że z tych 12 żaden nie zawiódł.',
    66: 'Zmiana i jej test w jednym commicie ułatwiają ocenę i cofanie. Test pokazuje też osobie czytającej, co właściwie miało się zmienić.',
    67: 'CI przechowuje je przy każdym budowaniu osobno. W Git tworzyłyby zmianę przy każdym uruchomieniu i ciągłe konflikty między ludźmi.',
    68: 'Częste są też wielkość liter w nazwach plików i kolejność z HashMap. Wypisz te trzy ustawienia na początku testów, a różnicę zobaczysz od razu.',
    69: 'Domyślny język zależy od komputera. Jawne ustawienie działa wszędzie. Test wykrył tu prawdziwy błąd: klient zobaczyłby inny zapis ceny.',
    70: 'Ktoś może ją wywołać na prawdziwych danych. Komentarz ani nazwa nikogo nie zatrzymają. Czyszczenie danych należy do katalogu test.',
    71: 'Nie musisz niczego upubliczniać dla testu. private nadal jest niedostępne. Klient z innego pakietu widzi tylko to, co publiczne.',
    72: 'Jeśli bardzo tego potrzeba, może to znak, że zasługuje na osobną klasę. Test przez refleksję psuje się przy każdej zmianie nazwy.',
    73: 'Ant pokaże „Java Result: 1” i pójdzie dalej. Każde uruchomienie programu z testami musi mieć failonerror="true".',
    74: 'Uruchom mały serwer w teście albo podstaw własną odpowiedź. Sprawdzisz wtedy też to, czego prawdziwe API na życzenie nie zrobi: błąd i opóźnienie.',
    75: 'Sprawdzaj to, co ważne dla użytkownika, a nie każdy szczegół. Test, który psuje się bez powodu, ludzie zaczną poprawiać bez czytania.',
    76: 'Mówi się: czerwony, zielony, porządki. Zły test na początku dowodzi, że naprawdę coś sprawdza, a porządki robisz pod jego ochroną.',
    77: 'Utwórz go wcześniej przez mkdir, najlepiej w celu compile. Listener mówi, w jakiej postaci raport powstaje, a nie gdzie.',
    78: 'Na liście najpierw build/test, potem build/classes. Java bierze pierwszy znaleziony plik, więc ustawień programu nikt nie rusza.',
    79: 'Np. assumeTrue(baza dostępna). To nie błąd, ale też nie sprawdzenie. Gdy taka liczba rośnie, sprawdź, czego brakuje na serwerze.',
    80: 'assertTrue zgłosiłoby błąd w Windows, choć program jest dobry. Jest też gotowa adnotacja @EnabledOnOs.',
    81: 'Po błędzie od razu wiadomo, która zasada przestała działać. Asercji może być kilka, jeśli razem opisują tę jedną zasadę.',
    82: 'Zamień napis na asercję, a komputer sprawdzi za ciebie. Na serwerze nikt nie patrzy na ekran, więc taki test zawsze jest „zielony”.',
    83: 'Wzorzec znajduje pliki class, a kod źródłowy go nie obchodzi. Potem ktoś szuka w projekcie testu, którego nie ma. Pomaga ant clean.',
    84: 'Uważaj na zbyt szerokie wyjątki. Lepiej uruchomić za dużo niż za mało: pominięty test kosztuje więcej niż kilka minut serwera.',
    85: 'Dwie dobre zmiany razem mogą się gryźć, więc sprawdź także wynik połączenia. Test tylko po połączeniu psuje wspólną gałąź wszystkim.',
    86: 'Dodaj, że zbyt wiele mocków sprawia, że test sprawdza tylko siebie. Mock nie jest kopią: robi wyłącznie to, co mu każesz.',
    87: 'Raz celowo zepsuj test i zobacz, czy CI zaprotestuje. Zielony kolor i raport mogą być też przy zerowej liczbie testów.',
    88: 'Kolejny fałszywy sukces. Bezpieczniej wykluczać „slow”, niż wymagać „fast”: test bez znacznika wtedy się uruchomi, a nie zniknie.',
    89: 'Np. „rabat od 10 sztuk”. W JUnit 5 opis jest ostatni, a w JUnit 4 był pierwszy. Dopuszczalną różnicę podaje się jako liczbę.',
    90: 'Podobnie @BeforeClass zmieniło się w @BeforeAll, a @Ignore w @Disabled. Nowe nazwy mówią wprost: przed każdym albo przed wszystkimi.',
    91: 'Jest dokładniejszy: sprawdza jedno wywołanie, a nie całą metodę. W starym zapisie wyjątek z przygotowania danych też dawał zielony wynik.',
    92: 'Bez niej Ant rozumie tylko styl JUnit 3 i zgłasza „No tests found”. Sam JUnit 4 na classpath nie wystarczy, brakuje łącznika.',
    93: 'Chroni przed zmianą wzorca, znacznika lub katalogu. Ustaw ją trochę poniżej obecnej liczby, by usunięcie jednego testu nie przeszkadzało.',
    94: 'Właściwości są wspólne dla całej Javy, w której działają testy. Przywróć je w @AfterEach, bo ta metoda ruszy także po nieudanym teście.',
    95: 'Testy też trzeba utrzymywać. Pisz je tam, gdzie może się coś zepsuć: na granicach, w obliczeniach i w miejscu dawnych błędów.',
    96: 'Najpierw upewnij się, że jest co uruchomić, a błąd zgłoś po raporcie. fail przed raportem odebrałby ci opis przyczyny.',
    97: 'Kod różny od zera jest widoczny. Najgorszy jest exit(0), bo wygląda jak sukces. W obu przypadkach reszty testów nikt nie uruchomi.',
    98: 'Cztery rzeczy, które ustawiasz raz na cały projekt. Pokrycie i krótki czas są miłe, ale nie zatrzymają zepsutego programu.',
    99: 'Dlatego patrz na liczbę testów, a nie tylko na kolor. Zły test zatrzyma Anta dopiero po dodaniu haltOnFailure lub fail.',
    100: 'Te same zasady obowiązują w Mavenie, Gradle i w CI. Zmieniają się tylko nazwy ustawień, a fałszywy sukces wygląda wszędzie tak samo.',
  },
};
const D = '$';
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: trzy razy BUILD SUCCESSFUL mimo usterki', t: 'Metoda `gross` źle liczy cenę z podatkiem. Test to wykrywa, ale tylko wtedy, gdy ktoś go naprawdę uruchomi i posłucha wyniku. Do `lib/junit.jar` zapisz plik `junit-platform-console-standalone`.\n\n1. **Nazwa nie pasuje do wzorca.** Klasa nazywa się `PriceTests`, a wzorzec to `*Test.class`. Nie znaleziono ani jednego testu i budowanie się udało.\n2. **Zmieniamy nazwę na `PriceTest`.** Teraz test się uruchamia i nie przechodzi. Widać `Failures: 1`, a pod spodem i tak BUILD SUCCESSFUL.\n3. **`-Dhalt=true`** włącza `haltOnFailure`. Dopiero teraz budowanie się zatrzymuje.\n4. **Poprawiamy kod** i dostajemy prawdziwy sukces.\n\nSłowa BUILD SUCCESSFUL znaczą tylko, że żadne zadanie nie przerwało pracy. O tym, czy testy coś sprawdziły, mówi dopiero ich liczba.', k: String.raw`=== src/Price.java ===
public class Price {
    public static int gross(int net) { return net + net * 20 / 100; }      // ma być 23
}
=== test/PriceTests.java ===
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class PriceTests {
    @Test
    void addsTax() { assertEquals(123, Price.gross(100)); }
}
=== build.xml ===
<project default="test">
    <property name="halt" value="false"/>
    <path id="test.path">
        <pathelement location="build/classes"/>
        <pathelement location="build/test"/>
        <pathelement location="lib/junit.jar"/>
    </path>
    <target name="compile">
        <delete dir="build"/>
        <mkdir dir="build/classes"/><mkdir dir="build/test"/>
        <javac srcdir="src" destdir="build/classes" includeantruntime="false" encoding="UTF-8"/>
        <javac srcdir="test" destdir="build/test" classpathref="test.path" includeantruntime="false"/>
    </target>
    <target name="test" depends="compile">
        <junitlauncher haltOnFailure="${D}{halt}" printSummary="true">
            <classpath refid="test.path"/>
            <testclasses outputdir="build">
                <fileset dir="build/test" includes="**/*Test.class"/>
            </testclasses>
        </junitlauncher>
    </target>
</project>
=== polecenia ===
ant
# BUILD SUCCESSFUL
mv test/PriceTests.java test/PriceTest.java
sed -i 's/class PriceTests/class PriceTest/' test/PriceTest.java
ant
# [junitlauncher] Tests run: 1, Failures: 1, …
# BUILD SUCCESSFUL
ant -Dhalt=true                          # błąd
# [junitlauncher] Tests run: 1, Failures: 1, …
# BUILD FAILED
sed -i 's/20 \/ 100/23 \/ 100/' src/Price.java
ant -Dhalt=true
# [junitlauncher] Tests run: 1, Failures: 0, …
# BUILD SUCCESSFUL`,
    grafika: { plik: 'falszywy-sukces', svg: ['tabele', { title: 'Kiedy BUILD SUCCESSFUL kłamie', alt: 'Tabela pięciu sytuacji. Gdy wzorzec nie pasuje, testów jest zero i budowanie się udaje. Bez haltOnFailure test nie przechodzi, a budowanie się udaje. Przy System.exit testy znikają w połowie. Z haltOnFailure błąd zatrzymuje budowanie. Gdy testy przechodzą, sukces jest prawdziwy.', note: 'Patrz na liczbę testów, a nie tylko na ostatnią linię.', tables: [{ name: 'Testy i wynik budowania', cols: ['sytuacja', 'testów', 'Ant pisze', 'prawda'], rows: [['nazwa nie pasuje', '0', 'SUCCESSFUL', 'nic nie sprawdzono'], ['błąd bez haltOnFailure', '1', 'SUCCESSFUL', 'jest usterka'], ['kod woła System.exit(0)', 'część', 'SUCCESSFUL', 'nie wiadomo'], ['błąd z haltOnFailure', '1', 'FAILED', 'jest usterka'], ['wszystko dobrze', '1', 'SUCCESSFUL', 'działa']], cell: { '0,2': 'no', '1,2': 'no', '2,2': 'no', '3,2': 'ok', '4,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: testy, raport i dopiero potem JAR', t: 'Pełny plik z kolejnością, która dobrze działa na serwerze: testy, raport, błąd, pakowanie.\n\n1. **Strażnik liczby testów.** `<fail>` z `resourcecount` zatrzymuje budowanie, gdy nie ma czego uruchomić.\n2. **`failureProperty`** zapamiętuje porażkę, ale pozwala iść dalej.\n3. **Dwa raporty.** `legacy-plain` do czytania i `legacy-xml`, z którego powstaje strona HTML.\n4. **`<fail if="tests.failed">`** stoi po raporcie. Raport jest potrzebny właśnie wtedy, gdy coś nie działa.\n5. **`jar` zależy od `test`.** Po porażce pliku nie ma, więc nikt go nie wyśle.\n6. **Jeden szybki sprawdzian.** Testy z etykietą `slow` pomijasz przez `-Dskip=slow`. Na serwerze uruchamiaj wszystkie.\n\nPo nieudanym teście otwórz `build/reports/TEST-CartTest.txt`. Linia `expected: <5> but was: <6>` mówi, czego oczekiwano i co wyszło.', k: String.raw`=== src/Cart.java ===
public class Cart {
    public static int sum(int a, int b) { return a * b; }                  // usterka
}
=== test/CartTest.java ===
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CartTest {
    @Test
    void sumsTwoPrices() { assertEquals(5, Cart.sum(2, 3)); }

    @Test
    @Tag("slow")
    void sumsManyPrices() { assertEquals(4, Cart.sum(2, 2)); }
}
=== build.xml ===
<project default="jar">
    <property name="skip" value="nothing"/>
    <path id="test.path">
        <pathelement location="build/classes"/>
        <pathelement location="build/test"/>
        <pathelement location="lib/junit.jar"/>
    </path>
    <target name="compile">
        <delete dir="build"/><delete dir="dist"/>
        <mkdir dir="build/classes"/><mkdir dir="build/test"/><mkdir dir="build/reports"/>
        <javac srcdir="src" destdir="build/classes" includeantruntime="false"/>
        <javac srcdir="test" destdir="build/test" classpathref="test.path" includeantruntime="false"/>
    </target>
    <target name="test" depends="compile">
        <fail message="Nie znaleziono testow">
            <condition>
                <resourcecount when="equal" count="0">
                    <fileset dir="build/test" includes="**/*Test.class"/>
                </resourcecount>
            </condition>
        </fail>
        <junitlauncher failureProperty="tests.failed" printSummary="true" excludeTags="${D}{skip}">
            <classpath refid="test.path"/>
            <testclasses outputdir="build/reports">
                <fileset dir="build/test" includes="**/*Test.class"/>
                <listener type="legacy-plain" resultFile="TEST-CartTest.txt"/>
                <listener type="legacy-xml" resultFile="TEST-CartTest.xml"/>
            </testclasses>
        </junitlauncher>
        <junitreport todir="build/reports">
            <fileset dir="build/reports" includes="TEST-*.xml"/>
            <report format="noframes" todir="build/html"/>
        </junitreport>
        <fail if="tests.failed" message="Testy nie przeszly. Zobacz build/html"/>
    </target>
    <target name="jar" depends="test">
        <jar destfile="dist/cart.jar" basedir="build/classes"/>
        <echo>Gotowe: dist/cart.jar</echo>
    </target>
</project>
=== polecenia ===
ant                                          # błąd
# [junitlauncher] Tests run: 2, Failures: 1, …
# BUILD FAILED
grep -o 'expected: <5> but was: <6>' build/reports/TEST-CartTest.txt | head -1
# expected: <5> but was: <6>
ls build/html
# junit-noframes.html
ls dist/cart.jar                             # błąd
sed -i 's/a \* b/a + b/' src/Cart.java
ant
# [echo] Gotowe: dist/cart.jar
# BUILD SUCCESSFUL
grep -o 'tests="[0-9]*"' build/reports/TEST-CartTest.xml
# tests="2"
ant -Dskip=slow
# BUILD SUCCESSFUL
grep -o 'tests="[0-9]*"' build/reports/TEST-CartTest.xml
# tests="1"` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Dopisałem test, a liczba się nie zmieniła.** Nazwa klasy nie pasuje do wzorca albo brakuje `@Test`.\n- **W logu jest `Failures: 1`, a JAR powstał.** Brakuje `haltOnFailure` albo `<fail if="…">`.\n- **Testy kończą się w połowie, bez błędu.** Kod woła `System.exit`.\n- **„Problem: failed to create task junitlauncher”.** Ant jest starszy niż 1.10.3 albo brakuje jego biblioteki.\n- **„package org.junit.jupiter.api does not exist”.** Brakuje `lib/junit.jar` na liście przy kompilacji testów.\n- **Nie ma raportu z nieudanych testów.** `haltOnFailure` przerwał pracę przed `junitreport`.\n- **`-DskipTests=false` też pomija testy.** `unless` sprawdza samo istnienie właściwości.\n- **Test przechodzi z Anta, a z IDE nie.** Inny katalog roboczy albo inna wersja biblioteki na liście.' },
];
