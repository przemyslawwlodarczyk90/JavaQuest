// 10/13 Zmienne środowiskowe: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Plik z ustawieniami jest wygodny, ale gdzie wpisać hasło na serwerze? Często podaje je system, w zmiennych środowiskowych. Nauczysz się je czytać, sprawdzać i ustawiać.\n\nPo tej lekcji będziesz umieć:\n\n- odróżnić `System.getenv` od `System.getProperty`,\n- zdecydować, kiedy wartość domyślna pomaga, a kiedy szkodzi,\n- ustawić zmienną w terminalu, Dockerze i Spring Boot,\n- wyjaśnić, przed czym zmienne chronią, a przed czym nie.' },
    2: { t: 'To para nazwa i tekst, którą system daje programowi przy starcie, np. `DB_URL` albo `PATH`. Program czyta ją przez `System.getenv("DB_URL")`.\n\nWartość nie leży w kodzie ani w repozytorium. Każdy serwer ma własną, a program jest wszędzie ten sam. To właśnie pozwala sprawdzić jeden plik jar na teście i ten sam uruchomić na produkcji.' },
    3: { t: 'Pracownik dostaje rano kopertę z dzisiejszymi danymi. Ma ją przez całą zmianę. Gdy ktoś zmieni dane w biurze, w jego kopercie nic się nie zmieni. Nową dostanie dopiero jutro. Program też dostaje zmienne raz, przy starcie.\n\nGdy pracownik wyśle pomocnika, daje mu kopię swojej koperty. Tak samo program przekazuje zmienne programom, które sam uruchamia, razem z hasłami, jeśli ich nie usunie.' },
    4: { t: 'Nazwy są podobne, a źródła zupełnie inne. `getenv` czyta to, co podał system, a `getProperty` właściwości samej Javy, np. z parametru `-D`. Wartość ustawiona w jednym miejscu nie pojawi się w drugim. Obie metody przy braku oddają `null`:' },
    5: { t: 'Zmienną ustaw przed startem, w tym samym oknie terminala. Słowo `export` jest potrzebne, bo bez niego wartość zna tylko sama powłoka. Tekst ze znakiem `$` weź w pojedynczy cudzysłów, inaczej powłoka zamieni go na swoją zmienną. Pamiętaj, że samo polecenie zostaje w historii terminala, więc prawdziwego hasła tak nie wpisuj:' },
    6: { t: 'Dobra dla ustawień, bez których program działa rozsądnie. Obie linie wyglądają tak samo, ale skutek pomyłki jest inny: zła liczba wierszy to drobiazg, a znane wszystkim hasło to otwarte drzwi:' },
    7: { t: 'Zapytaj: co się stanie, jeśli ktoś zapomni o tej zmiennej? Jeśli nic groźnego, daj wartość domyślną. Jeśli program połączy się z inną bazą albo osłabi ochronę, zatrzymaj start. Brak nazwy środowiska traktuj jak produkcję, a nie jak komputer programisty, bo pomyłka ma dawać za ostre zasady, a nigdy za luźne:' },
    8: {
      t: 'Zmienne dostaje program i wszystkie programy, które on uruchomi. Nie zobaczy ich inne, wcześniej otwarte okno terminala. Na serwerze przeczyta je też to samo konto i administrator.\n\n`System.getenv()` bez nazwy oddaje mapę tylko do odczytu. Z wnętrza programu nie da się jej zmienić. Nie wypisuj jej całej, bo są w niej hasła. Pokaż tylko wybrane nazwy:',
      k: 'Map<String, String> env = System.getenv();\nenv.keySet().stream()\n    .filter(key -> key.equals("OS") || key.equals("APP_ENV"))   // tylko wybrane nazwy, bez sekretów\n    .sorted()\n    .forEach(key -> System.out.println(key + " = " + env.get(key)));',
    },
    9: { t: '- Docker: `docker run -e DB_URL=…` albo `environment:` w Compose.\n- Serwer Linux: plik `EnvironmentFile` usługi systemd, z prawami 600.\n- GitHub Actions: sekrety podane do kroku jako zmienne.\n- Spring Boot: `SPRING_DATASOURCE_URL` ustawia `spring.datasource.url`.\n- Obraz `postgres`: `POSTGRES_PASSWORD_FILE` wskazuje plik z hasłem zamiast samego hasła.' },
    10: { t: '- Domyślne hasło w kodzie: na serwerze nikt nie zauważy, że zmiennej brakuje.\n- Zmienna pusta to nie brak: `getOrDefault` odda pusty tekst.\n- Zmiana w panelu systemu nie dociera do działającego IDE ani programu.\n- Bez `export` w Linuksie program zmiennej nie zobaczy.\n- Wielkość liter: w Linuksie `db_url` i `DB_URL` to dwie zmienne, a w Windows jedna.\n- Wszystkie wartości to teksty. `"8080"` trzeba zamienić na liczbę.\n- Sekret z pliku ma na końcu Enter, więc hasło jest o jeden znak za długie.\n- `if (getenv("PROD") != null)`: wpis `PROD=false` też włączy produkcję.' },
    11: { t: 'Literówka w nazwie na serwerze i program działa na pustej bazie w pamięci. Nie ma wyjątku ani wpisu w logu, a sklep przyjmuje zamówienia, których za chwilę nie będzie:' },
    12: { t: 'Metoda dostaje mapę, więc w teście podasz własną. Sprawdza i brak, i pusty tekst, a w opisie błędu podaje samą nazwę. `strip()` usuwa Enter, który przyszedł z pliku. Sprawdź tak wszystkie zmienne naraz, jeszcze przed połączeniem z bazą:' },
    13: { t: '- Ustawienie z rozsądną wartością: `getOrDefault`.\n- Adres bazy, hasło, klucz: `require` i zatrzymanie startu.\n- Dużo ustawień bez sekretów: plik, a zmienne tylko dla różnic.\n- Kilka środowisk: jedna zmienna `APP_ENV` z listą nazw, a nie trzy z `true` i `false`.\n- Duża firma i wiele sekretów: magazyn sekretów, np. Vault.' },
    14: { t: 'Zmienne środowiskowe podaje system, zanim program ruszy. Czytaj je raz, na starcie, w jednym miejscu, i sprawdzaj. Brak czegoś ważnego ma zatrzymać program, a nie zostać po cichu zastąpiony. Zmienna chroni przed hasłem w repozytorium, ale nie jest zaszyfrowana, więc nadal pilnuj logów i raportów.' },
  },
  o: {
    1: { D: 'Zmienna w Javie bez podanego typu' },
    16: { B: 'Java w Linuksie czyta tylko parametry -D', C: 'Nazwa musi być zapisana małymi literami', D: 'Zmienną widać dopiero po ponownym zalogowaniu' },
    17: { B: 'Tak, jeśli to ten sam użytkownik', D: 'Nie, bo export działa na jedno polecenie' },
    18: { D: 'Tylko gdy hasło podano przez -D' },
    20: { B: 'Program zatrzyma się i poda powód w logu', C: 'Sterownik PostgreSQL odrzuci adres H2', D: 'Zamówienia trafią do obu baz' },
    21: { A: 'Wszystkie zmienne systemu, żeby łatwiej porównać', B: 'Hasło, które udało się odczytać', D: 'Tylko kod błędu bazy' },
    22: { A: 'Ustawić ją na stałe na każdym komputerze', C: 'Zmieniać zmienne w systemie przed testem i po nim', D: 'Wpisać do testu adres produkcji' },
    23: { A: 'getenv działa tylko w metodzie main', B: 'Usługa nie może czytać liczb', C: 'Każde wywołanie uruchamia nowy program' },
    24: { B: 'docker run obraz -e DB_URL=…', C: 'docker build -e DB_URL=…', D: 'docker start -e DB_URL=… kontener' },
    25: { A: 'ENV działa tylko podczas budowania', B: 'Zmienna będzie pusta po starcie', D: 'ENV nie przyjmuje małych liter' },
    26: { C: 'Docker szyfruje nim zmienne kontenera', D: 'Zastępuje sekcję image w pliku yml' },
    27: { B: 'IDE pokazuje tylko zmienne z PATH', C: 'Wartości trzeba wziąć w cudzysłów' },
    28: { D: 'Nie, wystarczy zmienić mu nazwę na env.txt' },
    29: { A: 'spring_datasource', B: 'DATASOURCE_URL', D: 'SPRING-DATASOURCE-URL' },
    30: { C: 'Kropka kończy wartość zmiennej', D: 'Windows przyjmuje tylko wielkie litery' },
    31: { A: 'W pliku manifestu jar', B: 'W poleceniu ExecStart, jako -D' },
    32: { C: 'cron czyści zmienne zaraz po starcie programu', D: 'cron działa zawsze jako root' },
    33: { B: 'W pliku .env w repozytorium', D: 'W zmiennej wypisanej w pierwszym kroku' },
    34: { C: 'Nikt, bo system trzyma je zaszyfrowane', D: 'Każdy zalogowany na serwerze' },
    35: { A: '-D, bo znika po starcie Javy', B: '-D, bo zna je tylko Java', C: 'Obie jednakowo, bo to ten sam mechanizm' },
    36: { B: 'Zostawić, bo raport widzi tylko zespół', C: 'Zakodować raport w Base64', D: 'Usunąć tylko PATH, bo jest długie' },
    37: { A: 'Nic, mapa wypisuje same nazwy', B: 'Program zwolni przy każdym starcie', D: 'Zmienne trzeba ustawić od nowa' },
    38: { A: 'Bo system zapisuje liczby szesnastkowo', C: 'Bo getenv oddaje Object', D: 'Bo liczba zmienia się w trakcie pracy' },
    39: { A: 'Wartości domyślnej w nazwie', B: 'Przedrostka JAVA_', C: 'Cudzysłowu wokół liczby' },
    40: { B: 'getenv oddaje listę, gdy są przecinki', C: 'Ustawić tę samą nazwę trzy razy', D: 'Nie da się, potrzebna jest baza' },
    41: { B: 'PROD, ale bez sprawdzania haseł', D: 'To, które było użyte ostatnio' },
    42: { C: 'Sekrety w pliku, bo łatwiej je zmienić', D: 'Wszystko w pliku, a sekrety w Base64' },
    43: { A: 'Domyślna, plik, zmienna: wygrywa domyślna', B: 'Wygrywa ta, którą wczytano jako pierwszą w kodzie' },
    44: { B: 'Zbudować nowy jar', C: 'Zmienić hasło także w kodzie fabryki', D: 'Nic, połączenia odświeżą się same' },
    45: { B: 'Baza rozłączy wszystkie kopie', D: 'Nic, bo hasło sprawdza się raz na zawsze' },
    46: { C: 'System.getenv("JAVA_VERSION")', D: 'DriverManager.getProperty("version")' },
    47: { B: 'JAVA_HOME działa tylko w Linuksie', C: 'JAVA_HOME musi wskazywać na plik java.exe' },
    48: { B: 'Ma inną strefę czasową', C: 'Jej baza ma inne dane', D: 'Importy są w innej kolejności' },
    49: { B: 'Nie opisywać, bo nazwy mówią same za siebie', D: 'Wysłać własny plik .env na czacie' },
    50: { A: 'Szybszy odczyt niż z pliku', C: 'Szyfrowanie wartości przez system', D: 'Możliwość zmiany ustawień bez restartu' },
    51: { A: 'Nie działają w kontenerach', B: 'Mogą mieć najwyżej 32 znaki', C: 'Trzeba je ustawiać przed każdym zapytaniem' },
    52: { B: 'Plik czyta się szybciej niż zmienną', C: 'Baza sama otwiera ten plik', D: 'Hasło w pliku nie musi być chronione' },
    53: { A: 'Z szyfrowania pliku', B: 'Z kropki w nazwie pliku', D: 'Ze znaku # na początku' },
    54: { A: 'Hasło zostanie ucięte na znaku $', C: 'Nic, $ działa tylko w powłoce', D: 'Compose doda cudzysłów do hasła' },
    55: { B: 'Kot$', C: 'Kot1234' },
    56: { B: 'Nigdzie, zniknie po zamknięciu okna', C: 'W pliku /etc/environment', D: 'W logu programu Java' },
    57: { A: 'Tak, szyfruje ją system', B: 'Tak, od chwili zamknięcia terminala', D: 'Tak, gdy ustawi ją administrator' },
    58: { C: 'Tak, bo klucz zna tylko klaster', D: 'Nie, bo Secret przyjmuje tylko liczby' },
    59: { A: 'Każde DAO, tuż przed połączeniem', B: 'Mapper wierszy' },
    60: { C: 'Połączenie zmienia zmienne środowiskowe', D: 'Sterownik czyta zmienne tylko raz' },
    61: { A: 'Zmienić nazwę na mniej znaną', B: 'Ukryć błędy przez CSS', D: 'Wypisać ostrzeżenie i pracować dalej' },
    62: { A: 'Porównywać nazwy bez wielkości liter', C: 'Skrócić nazwę do URL', D: 'Skopiować linię zamiast ją przepisywać' },
    63: { B: 'Tylko klasa z main dostanie wartości', C: 'Druga klasa dostanie pustą mapę' },
    64: { B: 'Nie da się, zmienne są wspólne dla serwera', C: 'Zmieniać ją przed każdym zapytaniem', D: 'Wpisać oba adresy po przecinku' },
    65: { B: 'Każda klasa ma własny zestaw', D: 'Baza ma zbyt wiele tabel' },
    66: { A: 'Tak, program nie ruszy z nieznaną zmienną', D: 'Tak, bo nadpisze wartość domyślną' },
    67: { A: 'Pominąć test, gdy zmiennej nie ma', B: 'Uruchamiać testy tylko u siebie', C: 'Wpisać do testu hasło z serwera produkcyjnego' },
    68: { B: './mvnw PORT=9090 spring-boot:run', C: 'export PORT=9090 w osobnym oknie', D: './mvnw spring-boot:run --env PORT' },
    69: { B: 'Do wylogowania z systemu', D: 'Tylko dla następnego polecenia' },
    70: { C: 'setx wymaga podania typu wartości', D: 'echo nie umie wypisać adresu' },
    71: { B: 'export NAME=(Kubki i miski)', C: 'export "NAME=Kubki" i miski' },
    72: { C: 'Pusty tekst', D: 'Kubki z ukośnikiem na końcu' },
    73: { A: 'docker logs app', B: 'docker exec app env', D: 'docker inspect app' },
    74: { C: 'Tak, jeśli obraz jest ten sam' },
    75: { A: 'PostgreSQL czyta zmienne raz na dobę', B: 'Nazwa zmiennej musi mieć małe litery', C: 'Hasło jest za krótkie i zostało odrzucone' },
    77: { B: 'Tak, bo strip() usuwa tylko znaki specjalne', D: 'Nie, bo strip() zmienia wielkość liter' },
    78: { A: 'Nie da się, program nie zna przykładu', C: 'Sprawdzić, czy ma więcej niż 3 znaki', D: 'Wypisać je w logu i poprosić o ocenę' },
    79: { B: 'getenv odda Boolean.FALSE', C: 'Zmienna zostanie pominięta' },
    80: { B: 'Każda potrzebuje własnego pliku .env', C: 'Linux nie przyjmuje nazw z IS_', D: 'Wartości true i false są zajęte przez Javę' },
    81: { A: 'Na liczbę znaków w nazwie', B: 'Na polskie litery w wartości', D: 'Na kolejność zmiennych w mapie' },
    82: { D: 'Najpierw usunąć stare zmienne, potem oba naraz' },
    83: { A: 'O zmianie nazw zmiennych na nowe', B: 'O usunięciu nowych tabel', C: 'O zbudowaniu nowego pliku jar' },
    84: { C: 'Java 21 usunęła metodę getenv', D: 'Map.of samo zamienia teksty na liczby' },
    86: { A: 'Wartość powinna być liczbą, a nie true', C: 'Brak wartości domyślnej true', D: 'Żaden, sprzątanie przy starcie jest wygodne' },
    87: { A: 'Też, Java ujednolica nazwy', B: 'Tak, ale odda wartość małymi literami', C: 'Zgłosi IllegalArgumentException' },
    88: { C: 'Obie są tak samo dobre', D: 'Żadna, nazwa nie może mieć podkreślenia' },
    89: { A: 'Nie, kompilator tego zabrania', B: 'Tak, i to najlepsze miejsce, bo działa najwcześniej', D: 'Tak, ale wartość będzie zawsze null' },
    90: { C: 'Wspólną transakcję obu programów', D: 'Nic, Python nie czyta zmiennych systemu' },
    91: { A: 'Hasło, którego nie trzeba zmieniać', B: 'Brak potrzeby praw w bazie', C: 'Możliwość wpisania tokenu do kodu' },
    92: { B: 'Sprawdza to Java przy starcie', C: 'Administrator pamięta, co ustawił', D: 'Pilnuje tego baza przy logowaniu' },
    93: { B: 'Zakodować go w Base64 i zostawić', D: 'Wkleić go do kodu jako tekst' },
    94: { C: 'Jedna milisekunda', D: 'Godzina, żeby raporty zdążyły' },
    95: { A: 'W historii poleceń na serwerze', B: 'W pliku .env kolegi', C: 'W wyniku polecenia env' },
    96: { B: 'Tak, getenv zamienia ten tekst na null', C: 'Tak, ale tylko w Linuksie' },
    97: { A: 'Wyłącznie system operacyjny', B: 'Autor kodu, przez wartości domyślne', D: 'Baza, która odrzuci złe połączenie' },
    98: { A: 'Usuniesz log i uznasz sprawę za zamkniętą', C: 'Zmienisz nazwę zmiennej', D: 'Sprawdzisz, czy ktoś już użył hasła' },
    99: { B: 'getenv w każdej klasie, tuż przed użyciem' },
  },
  w: {
    1: 'Ustawia się ją poza kodem, więc na każdym serwerze może być inna. Program dostaje ją razem z uruchomieniem i czyta przez System.getenv. Pole static żyje w środku programu i trzeba je wpisać w kodzie.',
    2: 'getenv dla braku oddaje null, bez wyjątku i bez ostrzeżenia. Wyjątek zobaczysz dopiero przy użyciu tej wartości, czasem daleko stąd. Dlatego sprawdzaj ją zaraz po odczycie.',
    3: 'length() wywołano na null, więc program staje. Opis błędu nie powie, której zmiennej zabrakło. Sprawdź brak od razu po odczycie i rzuć własny wyjątek z jej nazwą.',
    4: 'getOrDefault patrzy tylko na to, czy klucz istnieje, a pusty tekst uznaje za poprawną wartość. Taki wpis zostaje często po skopiowaniu wzoru. Sprawdzaj isBlank(), gdy puste ma znaczyć „brak”.',
    5: 'Mapa z getenv() jest tylko do odczytu, a Java nie ma metody setenv. Zmienne ustala ten, kto uruchamia program. W testach podawaj własną mapę zamiast próbować zmieniać systemową.',
    6: 'setProperty i getenv to dwa różne zbiory: właściwości Javy i zmienne systemu. Ustawiona wartość jest w System.getProperty. Podobne nazwy metod mylą, więc patrz, skąd wartość miała przyjść.',
    7: 'parseInt nie pomija spacji, a tu jedna stoi po 8080. Na ekranie jej nie widać. Użyj strip(), a wyjątek zamień na opis z nazwą zmiennej, bo sam NumberFormatException jej nie poda.',
    8: 'Zmienna to tekst, więc + dokleja znak zamiast dodać. Kompilator nie ostrzega, bo tekst i liczba to poprawne sklejanie. Najpierw zamień ją na liczbę, najlepiej raz, przy odczycie.',
    9: 'Zwykła mapa i Linux rozróżniają wielkość liter. Na Windowsie System.getenv("path") działa, choć zmienna nazywa się inaczej, więc u Ciebie wszystko gra, a błąd wyjdzie dopiero na serwerze.',
    10: 'Limit 2 dzieli tylko w pierwszym miejscu, a reszta zostaje cała. Bez niego powstałyby trzy kawałki i adres straciłby „=MySQL”. Program połączyłby się wtedy z innymi ustawieniami.',
    11: 'equals rozróżnia wielkość liter, więc „True” to nie „true” i funkcja po cichu zostaje wyłączona. Użyj equalsIgnoreCase, a nieznane wartości odrzucaj, żeby „tak” nie znaczyło „nie”.',
    12: 'Znak nowej linii też się liczy: 8 znaków hasła i Enter. Baza porównuje całość, więc odrzuci logowanie, choć hasło na ekranie wygląda dobrze. Przy sekrecie z pliku użyj strip().',
    13: 'valueOf wymaga dokładnej nazwy, także wielkości liter, i dla innej rzuca „No enum constant”. To dobrze: program staje, zamiast pracować ze złymi ustawieniami. Dopisz do błędu listę poprawnych nazw.',
    14: 'System kopiuje zmienne do programu przy starcie i później o nich zapomina. Zmiana w systemie nie dociera do działającego programu. Trzeba go uruchomić ponownie.',
    15: 'Program startowany z IDE dziedziczy zmienne po IDE, a ono ma zestaw z chwili swojego uruchomienia. Czasem trzeba zamknąć także okno, z którego IDE startuje. Zmienną możesz też wpisać w konfiguracji uruchamiania.',
    16: 'Bez export zmienną zna tylko sama powłoka i nie przekazuje jej dalej. W naszej próbie Java zobaczyła null. Można też wpisać wszystko razem: DB_URL=… java -jar app.jar.',
    17: 'Zmienne przechodzą z rodzica na dziecko, a drugie okno nie jest dzieckiem pierwszego. Żeby działały wszędzie, wpisz je do pliku startowego powłoki albo do ustawień usługi.',
    18: 'Uruchamiany program dostaje kopię wszystkiego, co ma rodzic, bez względu na język. Przed startem usuń sekrety z ProcessBuilder.environment(). W naszej próbie po usunięciu dziecko widziało już null.',
    19: 'Domyślne hasło ukryje brak ustawienia, a zna je każdy, kto widzi kod. Pozostałe trzy w najgorszym razie dadzą inny wygląd lub mniej wpisów w logu. Dla sekretu brak ma zatrzymać start.',
    20: 'getOrDefault nie odróżnia literówki od celowego braku, więc bierze bazę w pamięci. Nikt nie zobaczy błędu, dopóki nie zniknie praca z całego dnia. Dlatego brak adresu ma zatrzymać start.',
    21: 'Osoba wdrażająca od razu wie, co dopisać. Wartości innych zmiennych nie pomogą, a wyciekną do logu. Dobrze jest też podać przykład poprawnej wartości, jeśli nie jest sekretem.',
    22: 'Na starcie podasz System.getenv(), a w teście Map.of("DB_URL", …), więc kod jest ten sam. Zmiana zmiennych systemu wpływa na inne testy i nie zadziała na cudzym komputerze.',
    23: 'Czytający konstruktor nie dowie się, że klasa czegoś potrzebuje, a test nie ma jak podać innej wartości. Odczytaj raz na starcie, a usłudze podaj gotową, sprawdzoną liczbę.',
    24: 'Opcje stoją przed nazwą obrazu, a wszystko po niej trafia do programu jako argumenty. docker start uruchamia stary kontener z jego dawnymi zmiennymi, więc nowej nie przyjmie.',
    25: 'Wartość staje się częścią obrazu i pokażą ją od razu docker inspect i docker history. Późniejsze nadpisanie jej nie usuwa. Sekrety podawaj dopiero przy uruchomieniu.',
    26: 'Compose podstawia te wartości, gdy czyta plik yml. Same wpisy w .env nie trafiają automatycznie do kontenera. Potrzebne jest environment: albo env_file:. Plik jest zwykłym tekstem, bez szyfrowania.',
    27: 'Plik .env to zwyczaj narzędzi takich jak Compose, a nie część Javy ani systemu. Ustaw zmienne w konfiguracji uruchamiania IDE albo użyj biblioteki do .env.',
    28: 'Kropka w nazwie tylko ukrywa plik na liście, a prywatne repozytorium też ma wielu czytelników i kopie. Wzór .env.example z samymi nazwami wystarczy, by nowa osoba wiedziała, co ustawić.',
    29: 'Kropki zamieniasz na podkreślenia i piszesz wielkimi literami, a Spring sam dopasuje nazwę. Kodu nie trzeba zmieniać. Samo DATASOURCE_URL to dla niego inne, nieznane ustawienie.',
    30: 'W bash export db.url=… kończy się błędem, bo kropka nie pasuje do nazwy. Dla Javy byłaby to zwykła nazwa. Wielkie litery i podkreślenia to zwyczaj, który działa wszędzie.',
    31: 'Usługa nie czyta .bashrc, bo nikt się nie loguje. Hasło w ExecStart byłoby widać na liście procesów. Plik powinien mieć prawa 600 i należeć do administratora lub konta usługi.',
    32: 'Zadanie nie przechodzi przez Twoje logowanie, więc nie zna zmiennych z plików powłoki. Często brakuje też katalogów w PATH. Podaj zmienne wprost w skrypcie, który uruchamia cron.',
    33: 'W pliku pisze się env: DB_PASSWORD: ${{ secrets.DB_PASSWORD }}, więc wartości nie ma w kodzie. GitHub zasłania ją też w logach. Plik workflow widzi każdy, kto widzi repozytorium.',
    34: 'Leżą w /proc/<numer>/environ jako zwykły tekst, a prawa do pliku ma tylko właściciel procesu i root. Dlatego każdy program powinien mieć własne konto, a nie wspólne.',
    35: 'Polecenie ps pokazuje całą komendę zwykle każdemu użytkownikowi serwera, razem z -Ddb.password. Zmienną zobaczy tylko to samo konto i administrator. Żaden z tych sposobów nie szyfruje.',
    36: 'Raporty trafiają do zewnętrznych narzędzi i na e-maile, więc widzi je dużo więcej osób niż zespół. To częsta droga wycieku. Lepiej wysyłać listę dozwolonych nazw niż wszystko poza kilkoma.',
    37: 'Mapa wypisuje nazwy razem z wartościami, więc sekrety są w logu i jego kopiach. Usuń linię, wyczyść log i zmień hasła, jeśli widział go ktoś jeszcze.',
    38: 'Wpisuje ją człowiek i nikt po drodze nie sprawdza, czy to liczba. Może tam być „dużo”, spacja albo -5. Sprawdź i format, i zakres, a w błędzie podaj nazwę zmiennej.',
    39: '30 sekund, minut czy milisekund? Osoba na serwerze nie widzi kodu, więc zgaduje. Nazwij ją CACHE_TIME_SECONDS albo przyjmuj zapisy 30s i 5m.',
    40: 'Zmienna ma jeden tekst, więc rozdzielasz go sam. Pamiętaj o strip() przy każdym elemencie i o pustej wartości, z której split zrobi jeden pusty adres. Powtórzona nazwa zostawia tylko ostatnią wartość.',
    41: 'Gdy domyślne jest DEV, zapomniana zmienna wyłączy na produkcji zabezpieczenia i pokaże klientom pełne błędy. Pomyłka powinna dawać za ostre zasady albo brak startu, nigdy za luźne.',
    42: 'Plik ma historię, opisy i przechodzi przegląd zespołu. Zmienne zostają dla sekretów i różnic między serwerami. Trzydzieści zmiennych na każdym serwerze to trzydzieści okazji do pomyłki.',
    43: 'Im bliżej uruchomienia podana wartość, tym ważniejsza, bo to najświeższa decyzja. Plik nadpisuje domyślną, zmienna plik, a parametr wszystko. Dzięki temu na próbę zmienisz jedną rzecz bez ruszania reszty.',
    44: 'Działający program ma stare hasło w pamięci. Otwarte połączenia zwykle pracują dalej, więc kłopot wyjdzie dopiero przy nowych. Kodu i pliku jar zmieniać nie trzeba, i o to chodzi.',
    45: 'Kopie startują jedna po drugiej, więc przez kilka minut używane są oba hasła. Gdy działa tylko jedno, część kopii się nie połączy. Dlatego na ten czas przydają się dwa konta bazy.',
    46: 'To wbudowana właściwość Javy, a nie zmienna systemu. Tak samo user.dir i os.name. getenv oddałoby null, chyba że ktoś sam ustawił zmienną o takiej nazwie.',
    47: 'JAVA_HOME czytają np. Maven i Gradle, więc Maven może używać innej Javy niż terminal. Dla polecenia java liczy się kolejność katalogów w PATH. Sprawdź to przez where java albo which java.',
    48: 'Kod ten sam, a zachowanie inne, więc różni się otoczenie. getenv oddało null, a ten wybuchł przy pierwszym użyciu. Zamiast null daj jasny opis i listę zmiennych w README.',
    49: 'Wzór leży w repozytorium, więc zmienia się razem z kodem. Dodaj, które zmienne są wymagane. Taki plik łatwo też porównać w teście ze zbiorem nazw, które czyta program.',
    50: 'To jedna z zasad dwunastu czynników (12-factor app). Na produkcję trafia dokładnie to, co sprawdzono. Warto znać też wady: brak typów, brak historii i konieczność restartu po zmianie.',
    51: 'Wszystko jest tekstem, a system nie zapisuje, kto wpisał nową wartość. Dlatego sprawdzaj je na starcie, a sposób ustawiania trzymaj w skryptach wdrożenia, które mają historię.',
    52: 'Zmienne trafiają do raportów i do programów uruchamianych dalej, a plik z ograniczonymi prawami nie. Tak działają sekrety Dockera i Kubernetes. Obraz postgres rozumie np. POSTGRES_PASSWORD_FILE.',
    53: 'echo dopisuje nową linię i zapisuje 9 znaków zamiast 8. Edytory też często dodają ją same. Użyj strip() w programie albo printf przy zapisie pliku.',
    54: 'Compose szuka po $ nazwy zmiennej i wstawia jej wartość, zwykle pustą, więc hasło traci kawałek. W pliku yml pisze się $$. Najlepiej trzymać tam tylko odwołanie do zmiennej.',
    55: 'W podwójnym cudzysłowie $1 to pierwszy argument powłoki, zwykle pusty, więc z „$1234” zostaje „234”. Sprawdziliśmy to w bash. Użyj pojedynczych: \'Kot$1234\'.',
    56: 'Powłoka zapisuje każde polecenie w pliku historii, razem z hasłem, a ten plik zostaje po wylogowaniu. Lepiej wczytać je z chronionego pliku albo przez read -s, które nie pokazuje wpisywanych znaków.',
    57: 'System przechowuje ją tak, jak została wpisana, a nazwa niczego nie zmienia. Zmienna chroni przed trafieniem do repozytorium, a nie przed kimś, kto przejął serwer.',
    58: 'Base64 to inny zapis tych samych danych i nie ma żadnego klucza. Plik Secret z wartością też nie powinien trafić do Gita. Dostęp ograniczają dopiero uprawnienia w klastrze.',
    59: 'Wyszukanie „getenv” w projekcie powinno dać jeden plik. Dzięki temu znasz pełną listę ustawień, a reszta klas dostaje gotowe wartości i daje się przetestować bez zmian w systemie.',
    60: '„Ustaw zmienną DB_USER” mówi więcej niż błąd logowania od sterownika, z którego trzeba dopiero zgadnąć przyczynę. Program nie traci też czasu na próbę, która nie może się udać.',
    61: 'Pełne błędy zdradzają tabele i ścieżki, a sama inna nazwa niczego nie broni. Niebezpieczne połączenie ustawień powinno zatrzymać program, bo ostrzeżenie w logu łatwo przeoczyć.',
    62: 'Literówkę w nazwie pola złapie kompilator, a w tekście nikt: druga nazwa po prostu odda null. Jeden odczyt to też jedno miejsce na sprawdzenie wartości.',
    63: 'Zmienne należą do całego procesu, więc podział na klasy nie ma znaczenia. Właśnie dlatego wystarczy odczytać je raz. Różny zestaw mogą mieć dopiero dwa osobno uruchomione programy.',
    64: 'Każdy proces ma własny zestaw, choć działają obok siebie. W praktyce robią to osobne usługi systemd lub kontenery. Zmiana jednego nie dotyka drugiego.',
    65: 'Zostaw to, co naprawdę różni się między serwerami, a resztę zapisz jako stałe lub w pliku z wartościami domyślnymi. Każda zmienna to okazja do pomyłki na każdym serwerze.',
    66: 'Java nie wie, których zmiennych używasz, więc nic nie zgłosi. Za rok ktoś będzie jednak szukał, do czego to służy. Sprzątaj razem z kodem, a stare hasło usuń także w bazie.',
    67: 'Test nie powinien zależeć od komputera, na którym działa. Pominięcie go sprawi, że na serwerze nikt tego kodu nie sprawdzi. Podaj Map.of(…) i test będzie wszędzie taki sam.',
    68: 'Zapis NAZWA=wartość przed poleceniem dotyczy tylko tego jednego uruchomienia, a w powłoce nic nie zostaje. Nazwa po poleceniu byłaby już argumentem Mavena.',
    69: '$env: zmienia zestaw tej jednej powłoki, a on znika razem z nią. Dla stałego ustawienia użyj panelu systemu albo setx i otwórz nowe okno. Do prób zmiana na chwilę jest wygodniejsza.',
    70: 'Bieżące okno ma swoją kopię z chwili otwarcia, a setx zapisuje wartość w ustawieniach systemu. Otwórz nowe okno terminala. Tak samo uruchom ponownie IDE.',
    71: 'Powłoka dzieli polecenie na spacjach, więc bez cudzysłowu do zmiennej trafi samo „Kubki”. Cudzysłów tylko łączy słowa i sam do wartości nie wchodzi.',
    72: 'docker run bierze linię z tego pliku dosłownie, a Compose usuwa cudzysłowy. Ta sama linia daje więc dwie różne wartości. Sprawdź ją na starcie i w takich plikach nie używaj cudzysłowów.',
    73: 'cut zostawia tylko część przed znakiem =, czyli nazwy. Sam env oraz docker inspect wypisałyby też wartości, a one zostają w historii terminala i na zrzutach ekranu.',
    74: 'restart uruchamia ten sam kontener, a jego zmienne ustalono przy tworzeniu. up -d zauważy różnicę i utworzy go od nowa. Wolumenu nie ruszaj, są w nim dane.',
    75: 'Obraz ustawia hasło tylko przy tworzeniu pustej bazy, a potem trzyma je sama baza. Dla istniejących danych użyj ALTER ROLE … PASSWORD. Nie kasuj wolumenu, żeby zmienić hasło.',
    76: 'Do sprawdzenia, czy zmienna doszła, to wystarczy. Każdy fragment ułatwia zgadywanie, nawet długość albo ostatnia litera. Hasło zapisane od tyłu odczyta każdy.',
    77: 'strip() usuwa tylko białe znaki z brzegów, zwykle Enter z pliku. Hasło, które naprawdę kończy się spacją, przestałoby jednak pasować. Ustal regułę i opisz ją, zamiast zmieniać po cichu.',
    78: 'Ludzie kopiują .env.example i zapominają zmienić hasło, a tekst z przykładu zna każdy. Program zna go też, więc może odmówić startu. Długość nic tu nie powie: change-me ma 9 znaków.',
    79: 'Sprawdzono tylko istnienie, a nie wartość, więc nawet „false” i pusty tekst włączą produkcję. Lepsza jest jedna zmienna APP_ENV z listą nazw i sprawdzeniem.',
    80: 'Trzy przełączniki dają osiem kombinacji, a sens mają trzy. Co zrobi program, gdy IS_PROD i IS_TEST są naraz? Jedna APP_ENV=prod nie dopuszcza sprzecznych stanów.',
    81: 'Średnik albo apostrof w wartości może stać się częścią polecenia. Dane z ustawień też traktuj jak dane: parametry ? w SQL, a w ProcessBuilder osobne argumenty.',
    82: 'Stara wersja zignoruje dodatkową zmienną, a nowa bez niej nie ruszy, więc ta kolejność nigdy nie zatrzymuje pracy. Stare zmienne usuń dopiero, gdy nie planujesz już powrotu.',
    83: 'Poprzednia wersja może potrzebować ustawienia, które ktoś już usunął, i wtedy powrót się nie uda. Dlatego nie usuwa się ich w tym samym wdrożeniu, w którym przestają być potrzebne.',
    84: 'Prawdziwe zmienne są inne na każdym komputerze, więc wynik zadania też byłby inny. Tak samo piszemy prawdziwe testy. System.getenv() też oddaje Map<String, String>, więc kod się nie zmienia.',
    85: 'Zapomniany poziom logowania nikomu nie szkodzi, najwyżej w logu będzie mniej lub więcej wpisów. Pozostałe decydują o pieniądzach i danych, więc ich brak musi zatrzymać program.',
    86: 'Zmienna zostaje ustawiona na stałe, więc każdy restart, także po awarii, znów kasuje dane. Takie prace uruchamia się osobno i świadomie, a nie przez zapomniane ustawienie.',
    87: 'Windows nie rozróżnia wielkości liter w nazwach zmiennych, a Linux tak, więc na serwerze dostaniesz null. Trzymaj się dokładnie jednej pisowni, najlepiej wielkich liter.',
    88: 'Nazwa mówi, czyj to adres, i nie zderzy się z inną: URL mógłby ustawić dowolny program. Wspólny początek ułatwia też wypisanie ustawień jednego programu.',
    89: 'Wyjątek w polu static psuje ładowanie całej klasy i zobaczysz ExceptionInInitializerError, a przyczyna będzie głęboko. Odczyt w main daje jasny opis i łatwiejsze testy.',
    90: 'Zmienne podaje system, więc każdy język czyta je tak samo. Wspólny plik wymagałby jednego formatu i jednej ścieżki. Zmiana adresu w jednym miejscu dotyczy wtedy obu programów.',
    91: 'Najlepszy sekret to taki, którego nie trzeba przechowywać. Token sam traci ważność, zwykle po krótkim czasie, więc skradziony szybko przestaje działać. Prawa w bazie nadal trzeba ustawić.',
    92: 'Skrypt za każdym razem robi to samo i ma historię zmian. Ręczne ustawianie na każdym serwerze kończy się różnicami, których nikt nie widzi, dopóki jeden serwer nie zacznie działać inaczej.',
    93: 'Systemy mają limity długości, a taki tekst trudno poprawić bez błędu w cudzysłowach. Plik da się otworzyć, sprawdzić i porównać. Zmienna mówi wtedy tylko, gdzie go szukać.',
    94: 'Zwykłe zapytanie kończy się dużo szybciej, więc kilka sekund wystarczy, a przy awarii program szybko to zauważy. Domyślne „bez końca” zawiesi go przy pierwszym kłopocie z siecią.',
    95: 'Rekord jest zawsze zgodny z kodem, bo to on wczytuje wartości. Polecenie env pokaże wszystkie zmienne systemu, ale nie powie, których używa program. To zysk z odczytu w jednym miejscu.',
    96: 'To zwykły tekst z czterema literami, więc nie jest ani null, ani pusty, i isBlank() też go nie zauważy. Zdarza się, gdy skrypt wdrożenia nie znajdzie wartości. Możesz odrzucać i ten tekst.',
    97: 'Program nie zgadnie właściwego adresu, ale może nie ruszyć z oczywiście złym. Człowiek zna środowisko, a kod reguły. Baza odrzuci tylko błędny login, a nie pomyłkę w adresie.',
    98: 'Usunięcie logu nie cofa tego, co ktoś już przeczytał, a sprawdzanie zajmuje czas, w którym hasło działa. Potem znajdź i popraw linię, która go wypisała.',
    99: 'Braki widać naraz i zanim program cokolwiek zmieni w bazie. Reszta klas dostaje gotowy obiekt z typami. getOrDefault dla wszystkiego ukryłby dokładnie te błędy, które trzeba zobaczyć.',
    100: 'Jeden program działa wszędzie, a pomyłka wychodzi na starcie, nie u klienta. Zmienne chronią przed hasłem w repozytorium, ale niczego nie szyfrują, więc nadal trzeba uważać na logi i raporty.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co widzi uruchomiony program', t: 'Ten program uruchamia drugi program i daje mu własne zmienne. Dzięki temu w jednym miejscu widać obie strony: tego, kto ustawia, i tego, kto czyta.\n\n1. **Dziecko dostaje kopię.** `SKLEP_URL` ustawiliśmy tylko dla niego, więc widzi je tylko ono. U rodzica nadal jest `null`.\n2. **`getProperty` to inne źródło.** Parametr `-Dtryb=test` trafia do właściwości Javy, a nie do zmiennych.\n3. **Pusta zmienna to nie brak.** `getOrDefault` oddaje pusty tekst, bo klucz jest na mapie. Dopiero `isBlank()` zauważa kłopot.\n4. **`PROD=false` włącza produkcję.** Warunek `!= null` sprawdza tylko to, czy zmienna istnieje, a nie jej treść.\n5. **Mapy nie zmienisz.** `put` na wyniku `getenv()` rzuca wyjątek.\n\nRodzic może zmienić zmienne dziecka, ale tylko przed startem. Później nikt już nie ma na nie wpływu.', k: String.raw`String dziecko = """
        import java.util.*;
        public class Dziecko {
            public static void main(String[] args) {
                Map<String, String> env = System.getenv();
                System.out.println("  SKLEP_URL: getenv " + env.get("SKLEP_URL") + ", getProperty " + System.getProperty("SKLEP_URL"));
                System.out.println("  tryb: getenv " + env.get("tryb") + ", getProperty " + System.getProperty("tryb"));
                System.out.println("  puste haslo: [" + env.getOrDefault("SKLEP_HASLO", "domyslne") + "], isBlank " + env.get("SKLEP_HASLO").isBlank());
                System.out.println("  PROD=" + env.get("PROD") + ", warunek != null: " + (env.get("PROD") != null) + ", porownanie: " + "true".equals(env.get("PROD")));
            }
        }
        """;
Path katalog = Files.createTempDirectory("zmienne");
Path plik = katalog.resolve("Dziecko.java");
try {
    Files.writeString(plik, dziecko);
    String java = Path.of(System.getProperty("java.home"), "bin", "java").toString();
    ProcessBuilder start = new ProcessBuilder(java, "-Dtryb=test", plik.toString());
    start.environment().put("SKLEP_URL", "jdbc:h2:mem:sklep");
    start.environment().put("SKLEP_HASLO", "");
    start.environment().put("PROD", "false");
    Process proces = start.redirectErrorStream(true).start();
    System.out.print("dziecko:\n" + new String(proces.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r", ""));
    proces.waitFor();
} finally {
    Files.deleteIfExists(plik);
    Files.delete(katalog);
}
System.out.println("rodzic: SKLEP_URL = " + System.getenv("SKLEP_URL"));
try {
    System.getenv().put("SKLEP_URL", "x");
} catch (UnsupportedOperationException e) {
    System.out.println("zmiana mapy: UnsupportedOperationException");
}
// dziecko:
//   SKLEP_URL: getenv jdbc:h2:mem:sklep, getProperty null
//   tryb: getenv null, getProperty test
//   puste haslo: [], isBlank true
//   PROD=false, warunek != null: true, porownanie: false
// rodzic: SKLEP_URL = null
// zmiana mapy: UnsupportedOperationException`,
    grafika: { plik: 'co-gdy-brak', svg: ['tabele', { title: 'Co zrobić, gdy zmiennej brakuje', alt: 'Tabela sześciu zmiennych. Rozmiar strony i poziom logu mogą mieć wartość domyślną. Klucz do wysyłki SMS może tylko wyłączyć tę funkcję. Adres bazy, hasło i nazwa środowiska mają zatrzymać start albo wybrać ostrzejsze zasady.', note: 'Zapytaj: co się stanie, jeśli ktoś o niej zapomni?', tables: [{ name: 'Zmienna i reakcja na brak', cols: ['zmienna', 'gdy brak', 'dlaczego'], rows: [['PAGE_SIZE', 'domyślnie 20', 'nic się nie stanie'], ['LOG_LEVEL', 'domyślnie INFO', 'nic się nie stanie'], ['SMS_KEY', 'wyłącz SMS-y', 'reszta działa bez nich'], ['APP_ENV', 'jak produkcja', 'ostrzejsze zasady'], ['DB_URL', 'zatrzymaj start', 'dane trafią w złe miejsce'], ['DB_PASSWORD', 'zatrzymaj start', 'domyślne zna każdy']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'net', '3,1': 'host', '4,1': 'no', '5,1': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: start serwera', t: 'Cały start w jednej klasie `Startup`. Dostaje mapę, więc sprawdzimy go na kilku różnych serwerach bez ustawiania czegokolwiek w systemie.\n\n1. **Wymagane zmienne** są sprawdzane razem. Opis błędu podaje same nazwy, nigdy wartości.\n2. **Hasło z pliku.** Gdy jest `DB_PASSWORD_FILE`, czytamy plik i usuwamy Enter z końca. Tak działają sekrety w Dockerze.\n3. **Środowisko z listy.** Nieznana nazwa zatrzymuje start. Brak nazwy znaczy produkcję.\n4. **Tryb ograniczony.** Bez klucza do SMS-ów sklep działa, tylko ich nie wysyła. Informacja trafia do logu.\n5. **Włączanie po trochu.** `NEW_CART_PERCENT=25` pokazuje nowy koszyk co czwartej osobie. O wyborze decyduje numer klienta, więc ta sama osoba zawsze widzi to samo.\n\nWpis z logu startu mówi, z czym program ruszył. Hasła w nim nie ma.', k: String.raw`enum AppEnv { DEV, TEST, PROD }

record Startup(AppEnv env, String dbUrl, String dbPassword, boolean sms, int newCartPercent) {
    static Startup from(Map<String, String> env) {
        List<String> missing = new ArrayList<>();
        String url = env.getOrDefault("DB_URL", "").strip();
        if (url.isEmpty()) missing.add("DB_URL");
        String password = secret(env, "DB_PASSWORD");
        if (password.isEmpty()) missing.add("DB_PASSWORD lub DB_PASSWORD_FILE");
        if (!missing.isEmpty()) throw new IllegalStateException("Ustaw: " + String.join(", ", missing));

        return new Startup(environment(env.get("APP_ENV")), url, password,
                !env.getOrDefault("SMS_KEY", "").isBlank(), percent(env.getOrDefault("NEW_CART_PERCENT", "0")));
    }

    private static String secret(Map<String, String> env, String name) {
        String file = env.get(name + "_FILE");
        if (file == null) return env.getOrDefault(name, "").strip();
        try {
            return Files.readString(Path.of(file)).strip();                // bez Entera z końca pliku
        } catch (IOException e) {
            throw new IllegalStateException("Nie można odczytać pliku z " + name + "_FILE", e);
        }
    }

    private static AppEnv environment(String name) {
        if (name == null || name.isBlank()) return AppEnv.PROD;            // ostrzejsze zasady
        try {
            return AppEnv.valueOf(name.strip().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("APP_ENV: nie znam " + name + ", wybierz z " + Arrays.toString(AppEnv.values()));
        }
    }

    private static int percent(String text) {
        try {
            int n = Integer.parseInt(text.strip());
            if (n >= 0 && n <= 100) return n;
        } catch (NumberFormatException e) { /* ten sam opis co niżej */ }
        throw new IllegalStateException("NEW_CART_PERCENT: liczba od 0 do 100, a jest " + text);
    }

    boolean newCartFor(int clientId) { return Math.floorMod(clientId, 100) < newCartPercent; }

    @Override public String toString() {
        return env + ", baza " + dbUrl + ", SMS-y " + (sms ? "włączone" : "wyłączone: brak SMS_KEY") + ", nowy koszyk " + newCartPercent + "%";
    }
}

static void uruchom(String nazwa, Map<String, String> env) {
    try {
        System.out.println(nazwa + ": " + Startup.from(env));
    } catch (IllegalStateException e) {
        System.out.println(nazwa + ": STOP. " + e.getMessage());
    }
}

Path sekret = Files.createTempFile("haslo", ".txt");
try {
    Files.writeString(sekret, "Kot-1234\n");
    String url = "jdbc:postgresql://baza/sklep";
    uruchom("pusty serwer", Map.of());
    uruchom("literówka", Map.of("DB_URL", url, "DB_PASSWORD", "x", "APP_ENV", "prdo"));
    uruchom("zły procent", Map.of("DB_URL", url, "DB_PASSWORD", "x", "NEW_CART_PERCENT", "ćwierć"));
    uruchom("bez SMS", Map.of("DB_URL", url, "DB_PASSWORD_FILE", sekret.toString()));

    Startup s = Startup.from(Map.of("DB_URL", url, "DB_PASSWORD_FILE", sekret.toString(), "NEW_CART_PERCENT", "25"));
    System.out.println("długość hasła z pliku: " + s.dbPassword().length());
    System.out.println("nowy koszyk: klient 7 " + s.newCartFor(7) + ", klient 80 " + s.newCartFor(80)
            + ", z tysiąca " + IntStream.range(0, 1000).filter(s::newCartFor).count());
} finally {
    Files.delete(sekret);
}
// pusty serwer: STOP. Ustaw: DB_URL, DB_PASSWORD lub DB_PASSWORD_FILE
// literówka: STOP. APP_ENV: nie znam prdo, wybierz z [DEV, TEST, PROD]
// zły procent: STOP. NEW_CART_PERCENT: liczba od 0 do 100, a jest ćwierć
// bez SMS: PROD, baza jdbc:postgresql://baza/sklep, SMS-y wyłączone: brak SMS_KEY, nowy koszyk 0%
// długość hasła z pliku: 8
// nowy koszyk: klient 7 true, klient 80 false, z tysiąca 250` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **`getenv` daje `null`, choć zmienna jest ustawiona.** Program lub IDE ruszyły wcześniej. Uruchom je ponownie.\n- **W Linuksie `echo` pokazuje wartość, a Java nie.** Zabrakło `export`.\n- **Hasło z pliku nie działa, a wpisane ręcznie tak.** Na końcu pliku jest Enter.\n- **Hasło ze znakiem `$` jest krótsze.** Powłoka podstawiła swoją zmienną. Użyj pojedynczego cudzysłowu.\n- **Dane znikają po restarcie serwera.** Adres bazy ma wartość domyślną w pamięci, a na serwerze jest literówka w nazwie.\n- **`PROD=false` włącza produkcję.** Warunek sprawdza tylko, czy zmienna istnieje.\n- **Na Windows działa, w Linuksie nie.** Inna wielkość liter w nazwie.\n- **Hasło jest w raporcie z awarii.** Wypisano całą mapę `getenv()`.' },
];
