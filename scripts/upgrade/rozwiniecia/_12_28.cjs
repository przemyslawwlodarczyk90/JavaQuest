// 12/28 Bean Validation: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Ktoś zapisał klienta bez nazwiska i z wiekiem -5. Kto miał tego pilnować? Kilka adnotacji nad polami sprawi, że takie dane **nie wejdą** do bazy.\n\nPo tej lekcji będziesz umieć:\n\n- dobrać adnotację i przewidzieć, co zrobi z `null`,\n- sprawdzić dane na wejściu i oddać listę błędów,\n- wskazać drogi, które omijają adnotacje,\n- zdecydować, co sprawdza rekord, encja, serwis i baza.' },
    2: { t: '**Bean Validation** to zestaw adnotacji z regułami: `@NotBlank`, `@Size`, `@Email`.\n\n**Hibernate Validator** to biblioteka, która te reguły sprawdza. Mimo nazwy nie potrzebuje bazy ani Hibernate ORM. Sprawdzi każdy obiekt, także rekord.\n\nGdy oba są w projekcie, Hibernate ORM sam uruchamia sprawdzanie przed zapisem encji. Gdy brakuje biblioteki, adnotacje to tylko ozdoba.' },
    3: { t: 'Najpierw sprawdzają cię **przy wejściu** (formularz), a potem jeszcze raz **przy samolocie** (zapis do bazy).\n\nPierwsza kontrola daje czas na poprawkę. Druga łapie tych, którzy weszli bokiem. Kontroler mówi ci też o **wszystkich** zakazanych rzeczach naraz, a nie po jednej na każde przejście.' },
    4: { t: 'Każda łapie to, co ominęło poprzednią. Im wcześniej wyjdzie błąd, tym łatwiej powiedzieć człowiekowi, co ma poprawić:' },
    5: { t: 'Czytasz je jak zdania: nazwa niepusta, najwyżej 20 znaków. E-mail może tu pozostać pusty, bo `@Email` pomija `null`. Reguły nie zmieniają danych: nic nie przytną ani nie poprawią, tylko powiedzą, co jest źle:' },
    6: { t: 'Wyjątek zawiera **wszystkie** błędy obiektu naraz. `getPropertyPath()` mówi, które pole jest złe, a `getMessage()` dlaczego. Kolejność błędów jest dowolna, bo to `Set`. Transakcja się cofa, więc razem ze złym obiektem przepadną też dobre zapisane obok:' },
    7: { t: '- Tuż **przed INSERT i UPDATE** danej encji, a nie przy ustawianiu pola.\n- Z `IDENTITY` już w `persist`, bo INSERT idzie od razu. Z sekwencją dopiero przy `flush` lub `commit`.\n- Metoda `@PrePersist` działa **wcześniej**, więc może jeszcze uzupełnić pole.\n- Usuwanie nie sprawdza reguł.\n\nSprawdzany jest cały obiekt, a nie tylko zmienione pole. Dlatego stary wiersz, który łamie nową regułę, zablokuje nawet zmianę telefonu.' },
    8: { t: 'Gdy Hibernate tworzy tabelę, z adnotacji robi ograniczenia w bazie:\n\n- `@NotBlank` i `@NotNull`: kolumna `not null`,\n- `@Size(max = 20)`: `varchar(20)`,\n- `@Min(0)`: `check (age >= 0)`.\n\n`@Email` nie ma odpowiednika. W projekcie z Flyway tabelę tworzą migracje, więc dopisz to tam sam. Gdy zmieniasz limit, popraw oba miejsca.' },
    9: { t: 'W każdym projekcie Spring Boot. Dodajesz `spring-boot-starter-validation`, adnotacje nad polami rekordu z żądaniem i `@Valid` w kontrolerze.\n\nBez `@Valid` adnotacje w rekordzie **nic nie robią**. Listę błędów zamieniasz na odpowiedź w jednym miejscu, w klasie z `@RestControllerAdvice`.' },
    10: { t: '- `null` **przechodzi** przez `@Size`, `@Email`, `@Min` i `@Pattern`. Dodaj `@NotNull` lub `@NotBlank`.\n- `update` w HQL i czysty SQL omijają adnotacje. Zostaje tylko baza.\n- Obiekt w środku (`@Embedded`, lista) jest sprawdzany dopiero z `@Valid` nad polem.\n- `int` nigdy nie jest `null`. Brak wartości w JSON zamieni się w 0, więc użyj `Integer`.\n- Są **dwa** `ConstraintViolationException`: z `jakarta.validation` (reguła) i z `org.hibernate.exception` (baza). Pilnuj importu.' },
    11: { t: 'Klient API dostanie błąd 500 zamiast listy pól do poprawy. Do tego encja jako `@RequestBody` pozwala mu ustawić każde pole, np. rolę:' },
    12: { t: 'Spring sam odpowie kodem 400, zanim wejdzie do metody. Rekord ma tylko te pola, które klient może wysłać. Encja nadal ma swoje reguły, bo dane mogą przyjść też z importu:' },
    13: { t: '- **Rekord z żądania**: wszystko, co człowiek może poprawić.\n- **Encja**: reguły, które muszą być prawdziwe zawsze.\n- **Baza**: `not null`, `unique`, klucze obce.\n- **Serwis**: reguły z pytaniem do bazy, np. „czy starczy środków?”.\n\nUnikalność zostaw bazie. Między sprawdzeniem w Javie a zapisem ktoś może zająć ten sam login. Sprawdzenie wcześniej ma sens tylko dla ładnego komunikatu dla człowieka.' },
    15: { t: '- Reguły pisz raz, nad polami.\n- Sprawdzaj na wejściu przez `@Valid`, a encję i bazę traktuj jako kolejne bramki.\n- Pole wymagane oznacz `@NotNull` lub `@NotBlank`.\n- Pamiętaj o `@Valid` dla obiektów w środku.\n- W testach sprawdzaj granice: tuż pod, na i tuż nad.' },
  },
  o: {
    1: { A: 'Do tworzenia tabel z klas', C: 'Do sprawdzania uprawnień użytkownika', D: 'Do poprawiania złych danych' },
    2: { A: 'Tak, reguły są w tabelach', B: 'Tak, ale wystarczy H2', C: 'Tak, bo jest częścią Hibernate ORM' },
    4: { A: 'Błąd: adres jest wymagany', B: 'Wyjątek NullPointerException', D: 'Błąd: to nie jest adres' },
    5: { A: 'Zapisze się pusty tekst', C: 'Zapisze się null', D: 'Wyjątek zgłosi dopiero baza' },
    6: { A: '1, pierwszy znaleziony', B: '1, ostatni znaleziony', C: 'Tyle, ile reguł ma klasa' },
    8: { A: 'Przy każdym wywołaniu settera', B: 'Przy tworzeniu obiektu', D: 'Przy odczycie z bazy' },
    11: { B: 'Jeden jest z JPA, drugi ze Springa', C: 'Niczym, to ta sama klasa', D: 'Jeden dotyczy encji, drugi rekordów' },
    12: { A: 'Z jakarta.validation', B: 'EntityExistsException', D: 'OptimisticLockException' },
    13: { A: 'Tak, zawsze sprawdza całość', C: 'Tylko gdy address nie jest null', D: 'Nie, @Embeddable nie ma reguł' },
    14: { A: 'Działają, wystarczy sam rekord', B: 'Działa tylko @NotNull', C: 'Zadziałają dopiero przy zapisie' },
    15: { B: '404', C: '409', D: '500' },
    16: { A: 'Encja nie może mieć wielu reguł', B: 'Spring wyłącza ją w kontrolerze', D: 'Sprawdza tylko pierwsze pole' },
    17: { A: 'Rekord sprawdza tylko null', C: '@Valid wymaga ich też w encji', D: 'Bez nich nie powstanie tabela' },
    18: { A: 'Nic, działa tylko w Javie', B: 'varchar(255) i ostrzeżenie', C: 'not null' },
    19: { B: 'Tak, przy starcie aplikacji', C: 'Tak, przy pierwszym zapisie', D: 'Tak, jeśli ddl-auto=validate' },
    20: { A: 'Hibernate Validator przed INSERT', B: 'Kompilator', D: 'Nikt, zapisze się null' },
    21: { A: 'Dopiero przy commit', C: 'Przy ustawieniu pola', D: 'Przy następnym odczycie' },
    22: { A: 'Już w konstruktorze', B: 'Już w persist', C: 'Po pobraniu numeru z sekwencji' },
    23: { B: 'Nie, walidacja jest pierwsza', C: 'Tak, ale tylko z IDENTITY', D: 'Nie, dopóki nie wywołasz flush' },
    24: { A: 'Zapisze 200', B: 'Zapisze 150', D: 'Zmiana zostanie pominięta' },
    25: { A: 'Zapisze się, bo e-mail się nie zmienił', C: 'Zapisze się wiek, a e-mail będzie null', D: 'Wyjątek o wieku' },
    26: { A: 'Wyjątek walidacji', B: 'Nic, zostanie w bazie', C: 'Usunie się dopiero po poprawieniu' },
    27: { B: 'Nie, brakuje kropki', C: 'Nie, jest za krótki', D: 'Tylko z dodatkowym @NotBlank' },
    28: { A: 'Użyć dokładniejszego wzoru', B: 'Sprawdzić, czy domena istnieje', D: 'Sprawdzić, czy adres jest wolny' },
    29: { A: 'Oba przyjmą zero', C: 'Oba odrzucą zero', D: '@Min(0) odrzuci, @Positive przyjmie' },
    30: { A: 'null, więc zgłosi błąd', B: '-1, więc zadziała', C: 'Nic, Spring odrzuci takie żądanie' },
    31: { B: 'Błąd: brak wartości', C: 'Błąd: za mało', D: 'Wyjątek NullPointerException' },
    32: { A: '@NotBlank List<String>', B: '@NotEmpty List<String>', D: '@Valid List<String>' },
    33: { A: '@NotNull', C: '@NotBlank', D: '@Valid' },
    34: { A: '@NotNull na obu polach', B: '@Past i @Future', C: '@Valid na jednym z pól' },
    35: { B: 'Zadziała, nazwa jest dowolna', C: 'Aplikacja nie wystartuje', D: 'Zadziała, ale bez komunikatu' },
    36: { A: 'Sam interfejs z message', B: 'Klasa z @Component', D: 'Wpis w persistence.xml' },
    37: { A: 'false, bo to błąd', C: 'null', D: 'Wyjątek z komunikatem' },
    38: { A: 'Nic, to ustawienie domyślne', B: 'Błąd kompilacji', C: 'Zadziała tylko w encjach' },
    39: { B: 'Walidator nie może użyć bazy', C: 'Adnotacja sprawdzi tylko pierwszy login', D: 'Zadziała dopiero po commit' },
    40: { A: 'W @Min nad kwotą', B: 'W rekordzie z żądania', D: 'W @PrePersist encji' },
    41: { A: 'Nie, wystarczy raz', C: 'Tylko pola z hasłem', D: 'Tylko gdy JavaScript jest wyłączony' },
    42: { A: 'Tak, atak się nie zmieści', B: 'Tak, razem z @Pattern', C: 'Tak, jeśli jest też w encji' },
    43: { B: 'Zależą od wersji walidatora', C: 'Zależą od języka bazy', D: 'Zależą od nazwy pola' },
    44: { A: 'W komentarzu nad polem', B: '@Message("podaj nazwę")', D: '@NotBlank("podaj nazwę")' },
    45: { A: 'Nic, to standardowy tekst', C: 'Nie podaje typu pola', D: 'Zdradza budowę bazy' },
    46: { A: 'Jak pola w klasie', B: 'Alfabetycznie według pól', C: 'Od pierwszego znalezionego' },
    47: { B: 'Walidator sprawdza losowe pola', C: 'Test nie czyści bazy', D: 'Komunikaty mają różny język' },
    48: { A: 'Do łączenia błędów w jeden', B: 'Do uprawnień użytkowników', D: 'Do sprawdzania listy obiektów' },
    49: { A: 'Tak, bez grupy działa każda', C: 'Tak, ale tylko przy INSERT', D: 'Nie, zgłosi wyjątek o grupie' },
    50: { A: 'Jeden rekord z polami null', B: 'if w kontrolerze', C: 'Dwie encje do jednej tabeli' },
    51: { B: '@Valid(Create.class)', C: '@Valid i @Group(Create.class)', D: '@RequestBody(Create.class)' },
    52: { A: 'Nic, Spring sprawdza zawsze', B: '@Valid nad klasą', D: '@Transactional nad metodą' },
    53: { A: 'Tak, dane mogą się zepsuć po drodze', C: 'Tak, w każdej publicznej', D: 'Nie, wystarczy sama baza' },
    54: { A: 'Nic, tak trzeba', B: 'Błędy z żądań się pomieszają', C: 'Reguły wczytają się tylko raz' },
    55: { B: 'W encji', C: 'W kontrolerze, przez if', D: 'W obu, z tymi samymi polami' },
    56: { A: 'Zapisze się 20 znaków', B: 'Reguła sprawdzi hasło sprzed skrótu', D: 'Nic, @Size działa tylko w rekordach' },
    57: { A: 'Zawsze odsyłać ją klientowi', C: 'Zamienić ją na null przed zapisem', D: 'Dodać ją do komunikatu' },
    58: { A: '99', B: 'Te, które były przed złym', C: '100, zły z pustym polem' },
    59: { B: 'Tak, podwaja czas zapisu', C: 'Tak, wysyła dodatkowy SELECT', D: 'Nie, bo działa w bazie' },
    60: { A: 'Nic, zapytania są łączone', B: 'Jedno większe zapytanie', D: 'Wyjątek, walidator nie zna bazy' },
    61: { A: 'Nie, działa tylko z tekstem', C: 'Nie, wystarczy klucz obcy', D: 'Tak, ale wczyta cały obiekt' },
    62: { A: 'Tak, zawsze', B: 'Tak, jeśli pole ma @NotNull', C: 'Tak, jeśli relacja ma cascade' },
    63: { B: 'Regex, bo jest szybszy', C: 'Oba, dla pewności', D: 'Regex, bo sprawdza też null' },
    64: { A: '\\d{5}', B: '\\d{2}\\d{3}', D: '\\d-\\d' },
    65: { A: 'Nikogo o prawdziwym imieniu', C: 'Tylko imiona krótsze niż 3 znaki', D: 'Tylko imiona z cyfrą' },
    66: { A: '100.50', B: '0.99', C: '123456.78' },
    67: { B: '@Future', C: '@PastOrPresent', D: '@Size(min = 10)' },
    68: { A: 'Zmienił się format daty', B: 'Walidator używa zegara bazy', D: '@Future sprawdza tylko bieżący rok' },
    69: { A: 'Długości nazwy', C: 'Kształtu kodu pocztowego', D: 'Zakresu liczby' },
    70: { A: 'true', B: 'null', C: 'Ten sam obiekt' },
    71: { B: 'Poleci wyjątek walidacji', C: 'Hibernate powtórzy to samo sprawdzenie i naprawi dane', D: 'Złe pola będą null' },
    72: { A: 'getMessage()', B: 'getInvalidValue()', D: 'getRootBeanClass()' },
    73: { A: 'Pierwsza', C: 'Ostatnia', D: 'Każda z ilością 1' },
    74: { A: 'Znikną tylko ograniczenia w tabeli', B: 'Spring przestanie sprawdzać @Valid', C: 'Reguły zadziałają też dla HQL' },
    75: { B: 'Reguły sprawdzi baza', C: 'Błąd kompilacji', D: 'Encje nie dadzą się zapisać' },
    76: { A: 'Zadziałają tak samo', B: 'Spring zamieni pakiet przy starcie', D: 'Zadziałają tylko w encjach' },
    77: { A: 'Nie, rekord nie może mieć warunków', C: 'Tak, bo zbiera wszystkie błędy naraz', D: 'Nie, konstruktor działa po walidacji' },
    78: { A: 'Nic, to wygodny zapis', B: 'JSON nie obsługuje encji', C: 'Encja nie może mieć adnotacji walidacji' },
    79: { B: 'W @Email', C: 'W serwisie, przez findByEmail', D: 'Własną adnotacją @UniqueEmail' },
    80: { A: 'Adnotacja sprawdzająca login', B: '@Transactional na serwisie', D: '@Valid w kontrolerze' },
    81: { A: 'Jeden ogólny komunikat', C: 'Treść wyjątku', D: 'Sam kod 400' },
    82: { A: 'W encji', B: 'W serwisie', C: 'W każdym kontrolerze, przez try' },
    83: { B: 'Tylko adnotację w rekordzie', C: 'Tylko adnotację w encji', D: 'Tylko kolumnę w bazie' },
    84: { A: 'Od wdrożenia nowej wersji', B: 'Od not null w kolumnie', D: 'Od wyłączenia walidacji encji' },
    85: { A: 'To samo, różnią się komunikatem', C: 'Nie null; tylko listy; tylko liczby', D: 'Nie spacje; niepusty; nie null' },
    86: { A: '@Valid jest ze Springa i obsługuje grupy', B: 'To samo, @Validated jest nowsze', C: '@Validated działa tylko z encjami' },
    87: { B: 'Tylko w bazie, bo jej nie da się ominąć', C: 'Tylko w encji, bo widzi wszystkie zapisy', D: 'Tylko w przeglądarce i w bazie' },
    88: { A: 'Pierwsze opisuje kolumnę, drugie sprawdza Java', B: 'To samo, można pisać zamiennie', D: 'Pierwsze działa tylko w rekordach' },
    89: { A: 'W porządku, @Email wystarczy', C: 'Zamień @Email na @Pattern', D: 'Dodaj @Size(min = 1)' },
    90: { A: 'Czy login ma @NotBlank', B: 'Czy metoda ma @Transactional', C: 'Czy kontroler ma @Valid' },
    91: { B: 'W porządku, lista jest sprawdzana', C: 'Dodaj @NotNull nad listą', D: 'Zamień Item na encję' },
    92: { A: 'Telefon zapisał się w złej kolumnie', B: 'Formularz wysłał pusty adres', D: 'Adres ma za krótką kolumnę' },
    93: { A: 'Przerwać na pierwszym złym', C: 'Wyłączyć walidację na czas importu', D: 'Zapisać wszystkie, a złe oznaczyć w logu' },
    94: { A: 'Podkreślenia to błąd składni', B: '@Size działa do 255 znaków', C: 'Brakuje min = 1' },
    95: { B: 'Pełną aplikacją z bazą', C: 'Testem repozytorium', D: 'Zapisem encji do H2' },
    96: { A: '0, 75, 150', B: '1, 149', D: '-100, 75, 1000' },
    97: { A: 'if spowalnia Hibernate', C: 'Settera nie da się sprawdzić testem', D: 'Encja nie może zgłaszać wyjątków' },
    98: { A: '@NotNull: odrzuca same spacje', B: '@Email: wymaga podania wartości', C: 'HQL update: uruchamia walidację' },
    99: { B: '@Valid jest zbędne przy @Embedded', C: 'Walidacja w Javie zastępuje unique', D: 'Usuwanie encji sprawdza reguły' },
    100: { A: 'Sprawdzaj w przeglądarce, a serwer niech zapisuje', B: 'Sprawdzaj w encji, a kontroler zostaw bez reguł', D: 'Sprawdzaj w bazie, bo adnotacje da się ominąć' },
  },
  w: {
    1: 'Regułę piszesz raz, nad polem, zamiast powtarzać if w wielu miejscach. Dane nie są poprawiane, tylko oceniane. Uprawnieniami zajmuje się Spring Security.',
    2: 'To osobna biblioteka. Łączy je tylko nazwa zespołu. Dzięki temu te same adnotacje działają na encjach, rekordach i zwykłych klasach, także w szybkim teście.',
    3: 'Pozostałe widzą trzy znaki i uznają, że coś tam jest. Do imion, tytułów i adresów bierz więc @NotBlank. Działa tylko z tekstem.',
    4: 'Prawie każda reguła pomija null, by dało się opisać pole nieobowiązkowe: „jeśli jest, ma być adresem”. Pole wymagane potrzebuje też @NotBlank.',
    5: 'Hibernate sprawdza encję przed INSERT, więc zły wiersz nie powstanie. Baza sama przyjęłaby pusty tekst, bo dla not null to też wartość.',
    6: 'Walidator przechodzi przez wszystkie pola, a nie przerywa na pierwszym. Użytkownik poprawi wszystko za jednym razem. Baza zgłasza za to po jednym błędzie.',
    7: 'Zapis się udał, a w bazie jest null. @Email nie wymaga podania adresu, sprawdza tylko podany. Wymagane pole potrzebuje jeszcze @NotBlank.',
    8: 'Do tej chwili obiekt w Javie może mieć złe wartości. Setter niczego nie sprawdza. Dzięki temu możesz wypełniać pola po kolei, w dowolnej kolejności.',
    9: 'Masowe polecenie nie tworzy obiektów, więc nie ma czego sprawdzać. Tak samo działa czysty SQL. Baza też nic nie powie, bo @Email nie ma w niej odpowiednika.',
    10: 'Hibernate, tworząc tabelę, dopisał check (age >= 0). To wyjątek z org.hibernate.exception. W projekcie z migracjami taki warunek musisz dodać sam.',
    11: 'Zły import sprawia, że catch nic nie łapie, a kod nadal się kompiluje. Reguły zgłasza jakarta.validation, a zajęty login org.hibernate.exception.',
    12: 'Tylko baza wie, czy login już istnieje. W Springu zobaczysz DataIntegrityViolationException. Zamień ją na odpowiedź 409 i zrozumiały komunikat.',
    13: 'Bez @Valid sprawdzany jest sam obiekt, a nie jego wnętrze. To samo dotyczy list i zwykłych obiektów w rekordzie. Null w polu address i tak by przeszedł.',
    14: 'To częsty błąd: reguły są, ale nikt nie kazał ich sprawdzić. Program działa, więc wykryje to dopiero test, który wysyła złe dane i oczekuje 400.',
    15: 'To błąd danych od klienta. Spring rzuca MethodArgumentNotValidException, a metoda kontrolera w ogóle się nie uruchamia. 500 oznaczałby winę serwera.',
    16: 'Błąd wychodzi głęboko, w czasie zapisu, bez dobrej odpowiedzi. Reguły w encji są potrzebne, ale jako druga bramka, a nie jedyna.',
    17: 'Encja pilnuje reguł niezależnie od tego, kto zapisuje. Rekord chroni tylko jedno wejście: ten kontroler. Zwykle encja ma mniej reguł, same najważniejsze.',
    18: 'Baza też nie przyjmie dłuższego tekstu. Bez adnotacji byłoby varchar(255). Uwaga: działa to tylko wtedy, gdy tabelę tworzy Hibernate.',
    19: 'Hibernate z ddl-auto=validate niczego nie zmienia, tylko porównuje. Dopisz not null w migracji, inaczej skrypt SQL wstawi null bez przeszkód.',
    20: '@Column opisuje kolumnę, a nie regułę walidacji. Dostaniesz inny wyjątek i jeden błąd naraz. Dlatego do pól wymaganych dodaj też @NotNull.',
    21: 'INSERT idzie od razu, żeby dostać numer, więc sprawdzenie też. Po zmianie klucza na sekwencję ten sam błąd pojawi się później, przy commit.',
    22: 'persist tylko pobiera numer, a INSERT czeka. Obejmij try całą transakcję, bo wokół samego persist niczego nie złapiesz.',
    23: 'Dzięki temu możesz wygenerować np. slug z tytułu. Kolejność to: metoda, sprawdzenie, INSERT. Uzupełnianie w kontrolerze pominęłoby inne drogi zapisu.',
    24: 'Reguły działają też przed UPDATE, więc w bazie zostanie 30. Zmiana nie jest po cichu pomijana ani przycinana do 150: cała transakcja się cofa.',
    25: 'Hibernate sprawdza cały obiekt, a nie tylko zmienione pole. Zanim dodasz regułę, popraw stare dane. Inaczej użytkownik zobaczy błąd, którego nie zrobił.',
    26: 'Domyślnie usuwanie nie uruchamia walidacji. To rozsądne: zły wiersz właśnie chcemy skasować. Inaczej nie dałoby się go pozbyć bez poprawiania.',
    27: 'Adnotacja sprawdza ogólny kształt, a domena bez kropki jest dozwolona, np. w sieci firmowej. Czy adres istnieje, pokaże dopiero wysłany e-mail.',
    28: 'Najlepszy wzór nie odróżni literówki od prawdziwego adresu. Istniejąca domena też nie dowodzi, że skrzynka należy do tej osoby.',
    29: '„Dodatnia” znaczy większa od zera, a @Min(0) dopuszcza samo zero. Możesz też napisać @PositiveOrZero. Granicę zawsze sprawdź testem.',
    30: 'int nie może być null, więc Java wstawi 0. Reguła zobaczy zwykłą liczbę. Użyj Integer, jeśli chcesz odróżnić brak od zera.',
    31: '@Min ocenia tylko podaną liczbę. Dodaj @NotNull, jeśli wiek jest wymagany. To najczęstsza dziura w regułach, bo test zwykle podaje jakąś wartość.',
    32: 'Adnotacja przy typie elementu dotyczy elementu, a przed listą dotyczy listy. @NotBlank przed listą zgłosi wyjątek, bo nie wie, co to pusta lista.',
    33: '@NotNull przepuści pustą listę, a @NotBlank działa tylko z tekstem. @Valid zajrzy do elementów, ale pustej listy też nie odrzuci.',
    34: 'Adnotacja pola widzi tylko jedno pole. Metoda isOrdered() zwraca np. start.isBefore(end). Pamiętaj w niej o null, bo pola mogą być puste.',
    35: 'Metoda musi wyglądać jak właściwość: boolean isOrdered(). Żadnego błędu nie będzie, więc reguła, która nigdy nie działa, może tak leżeć latami.',
    36: 'Adnotacja musi też mieć message, groups i payload. Sam warunek piszesz w metodzie isValid. Hibernate sam znajdzie walidator, bez rejestrowania.',
    37: 'Tak działają wbudowane reguły. Dzięki temu łatwo je łączyć: jedna mówi „musi być”, druga „jeśli jest, to taki”. Inaczej pole nieobowiązkowe byłoby niemożliwe.',
    38: 'Domyślnie adnotacja znika, zanim program ruszy. Kod się kompiluje, a reguła milczy. Dlatego każdą własną adnotację sprawdź testem na złej wartości.',
    39: 'Możesz jej użyć dla miłego komunikatu, ale unique w bazie musi zostać. Tylko baza sprawdza i zapisuje w jednym kroku.',
    40: 'Zależy od aktualnych danych, a nie od samego formularza. Saldo może się zmienić, zanim zapiszesz wynik, więc sprawdzenie i zapis muszą być razem.',
    41: 'Walidacja w przeglądarce to wygoda, a na serwerze to ochrona. Żądanie można wysłać z curl albo innego programu, bez żadnego formularza.',
    42: 'Walidacja mówi, czy dane mają sens. Atak może mieć kilkanaście znaków, np. x\' or \'1\'=\'1. Chroni osobne podanie wartości, a nie długość.',
    43: 'Ustaw język jawnie albo podaj własny message. W testach nie porównuj domyślnych tekstów, tylko nazwę pola i typ reguły.',
    44: 'Można też wskazać klucz {customer.name} z pliku tłumaczeń. Parametr trzeba nazwać: sama wartość w nawiasie się nie skompiluje.',
    45: 'Tekst domyślny pisali programiści dla programistów. Lepiej napisać wprost: „Podaj imię i nazwisko”. Dobry komunikat mówi, co zrobić.',
    46: 'Kolejność pól w klasie nic nie znaczy. W testach posortuj błędy albo porównuj zbiory. Formularz i tak pokaże każdy błąd przy swoim polu.',
    47: 'getConstraintViolations() to Set, więc „pierwszy” jest przypadkowy. Sprawdź, czy zbiór zawiera błąd danego pola. Ponawianie testu ukryje błąd.',
    48: 'Przy tworzeniu id ma być puste, przy zmianie wymagane. Jedna klasa ma wtedy dwa zestawy reguł, a ty wybierasz, który sprawdzić.',
    49: 'Podaj grupę: validate(obiekt, Create.class). Reguły bez grupy należą do Default, więc w tym wywołaniu z kolei one zostaną pominięte.',
    50: 'Każdy ma tylko swoje pola i reguły, więc łatwiej je czytać. Przy grupach trzeba pamiętać, która działa kiedy, a pomyłka nie daje żadnego błędu.',
    51: '@Valid pochodzi ze standardu i nie przyjmuje grup. @Validated to dodatek Springa. Bez podania grupy obie działają tu tak samo.',
    52: 'Wtedy Spring sprawdzi argumenty przed wejściem do metody. Działa to przez pośrednika, więc wywołanie metody z tej samej klasy ominie sprawdzenie.',
    53: 'Za bramką możesz ufać danym. Inaczej kod tonie w powtórkach. Osobnego sprawdzenia wymagają inne wejścia: import z pliku, kolejka, zadanie nocne.',
    54: 'Przy tworzeniu biblioteka czyta ustawienia i adnotacje. Validator można bezpiecznie używać z wielu wątków, więc Spring trzyma jeden i go wstrzykuje.',
    55: 'Formularz może mieć pola, których encja nie zna, np. powtórzone hasło. Encja zachowuje tylko reguły, które są prawdziwe zawsze, bez względu na ekran.',
    56: 'Encja widzi już skrót, który ma zawsze 60 znaków. Nic go nie przytnie. Regułę dla hasła daj na formularzu, a encja ma pole na skrót.',
    57: 'Zła wartość to nadal czyjeś prawdziwe dane, np. hasło z jednym znakiem za mało. Do logu wystarczy nazwa pola i reguła.',
    58: 'Wyjątek wycofuje transakcję, także te wiersze, które były poprawne. Chcesz pominąć złe? Sprawdź je wcześniej przez Validator i zapisz tylko dobre.',
    59: 'Zwykłe reguły to kilka porównań w pamięci. Uważaj tylko na własne reguły, które pytają bazę lub inną usługę, bo wtedy sieć wraca do gry.',
    60: 'Walidator widzi po jednym obiekcie i nie wie o pozostałych. Pobierz potrzebne dane jednym zapytaniem i sprawdź w Javie. To odmiana problemu N+1.',
    61: 'Zadziała szybciej i czytelniej niż błąd z bazy. Sprawdza tylko, czy pole nie jest null. Nie zagląda do środka powiązanego obiektu.',
    62: 'Inaczej prosty zapis mógłby wczytać pół bazy. Niewczytany obiekt i tak się nie zmienił, więc nie ma nowego powodu, by go sprawdzać.',
    63: 'Czytelnik od razu widzi „co najmniej trzy”, a wzór trzeba rozszyfrować. Null pomijają obie. Użyj @Pattern dopiero wtedy, gdy liczy się kształt tekstu.',
    64: 'Dwie cyfry, kreska, trzy cyfry. Cały tekst musi pasować do wzoru, więc nie potrzeba ^ i $. Bez kreski wzór przyjąłby tylko 90001.',
    65: 'Zakres A-Z nie obejmuje polskich liter, znaków z innych języków ani spacji. Zbyt ciasna reguła obraża prawdziwych ludzi. Wystarczy @NotBlank i @Size.',
    66: 'Trzy miejsca po przecinku to za dużo. Kwota 123456.78 ma dokładnie 6 cyfr przed i 2 po, więc jeszcze się mieści. Zaokrąglenie to decyzja programu, a nie walidatora.',
    67: 'Dzisiejszą datę dopuszcza dopiero @PastOrPresent. Dla noworodka w szpitalu byłby to właściwy wybór. @Size nie działa z datami.',
    68: 'Licz datę od dziś, np. LocalDate.now().plusDays(1), albo podstaw zegar. Stała data w teście to bomba z opóźnionym zapłonem.',
    69: 'To autoryzacja. Zajmuje się nią Spring Security i serwis. Walidator widzi sam obiekt, a nie wie, kto wysłał żądanie i czyje jest zamówienie.',
    70: 'Sama metoda validate nie rzuca wyjątku o złych danych. To ty sprawdzasz isEmpty(). Nic też nie poprawia, tylko opisuje, co jest źle.',
    71: 'Automat w Hibernate i Springu rzuca wyjątek za ciebie. Tu musisz zrobić to sam. Encję zatrzyma jeszcze Hibernate, ale zwykły obiekt pójdzie dalej.',
    72: 'Dla elementu listy dostaniesz np. items[1].quantity. getMessage() mówi dlaczego, a getInvalidValue() co wpisano. Razem dają pełną odpowiedź.',
    73: 'Liczymy od zera, więc [1] to druga pozycja. Pokazując to człowiekowi, dodaj jeden, inaczej poprawi nie ten wiersz.',
    74: 'Przydatne przy imporcie starych danych. W zwykłej pracy zostaw włączone. @Valid w kontrolerze to osobny mechanizm Springa, więc nadal zadziała.',
    75: 'Samo API z adnotacjami nie zawiera kodu, który sprawdza. Dodaj spring-boot-starter-validation. Test zapisu złej encji od razu pokaże taki brak.',
    76: 'Boot 3 używa jakarta.validation. Stary pakiet to tylko nieznane adnotacje. Jeśli jest w projekcie, kod się skompiluje i nikt nie ostrzeże.',
    77: 'Za to adnotacje zbiorą wszystkie błędy naraz, a konstruktor przerwie na pierwszym. Do formularzy wygodniejsze są adnotacje, a do kwot i dat w środku konstruktor.',
    78: 'Wystarczy dopisać w JSON "role": "ADMIN". Walidacja tego nie zatrzyma, bo wartość jest poprawna. Rekord z żądaniem ma tylko dozwolone pola.',
    79: 'Walidator widzi jeden obiekt, a unikalność dotyczy wszystkich wierszy. Wcześniejsze findByEmail daje ładny komunikat, ale nie chroni przed dwoma żądaniami naraz.',
    80: 'Druga osoba dostanie błąd z bazy. Zamień go na odpowiedź 409. Transakcja nie pomoże, bo obie widzą stan sprzed cudzego zapisu.',
    81: 'Formularz podświetli właściwe pola i pokaże obok nich komunikat. Sam kod 400 mówi tylko, że coś jest źle, i zostawia użytkownika z domysłami.',
    82: 'Jedno miejsce i ten sam wygląd błędów w całym API. Do serwisu żądanie nie dotarło, a try w kontrolerze nic nie złapie, bo wyjątek leci przed metodą.',
    83: 'Inaczej jedna z bramek nadal zatrzyma 30 znaków. Najpierw poszerz kolumnę, potem wdrażaj kod. Odwrotnie użytkownik dostanie błąd z bazy.',
    84: 'Inaczej użytkownicy nie zapiszą żadnej zmiany w tych rekordach. Nie ma też sensu zaczynać od not null: baza odrzuci migrację, dopóki puste zostały.',
    85: 'Każda kolejna jest ostrzejsza. Do nazw bierz ostatnią. Dodaj, że @NotEmpty działa też z listami, a @NotBlank tylko z tekstem.',
    86: '@Valid jest ze standardu i schodzi w głąb obiektów. Dodaj, że @Validated nad klasą włącza sprawdzanie parametrów metod.',
    87: 'Każda warstwa łapie inne błędy: kształt, stałe reguły i unikalność. Sama baza da po jednym, niezrozumiałym błędzie, a encji nie widzi HQL.',
    88: 'Dodaj, że Hibernate z @NotNull też zrobi not null, gdy sam tworzy tabelę. W odwrotną stronę to nie działa: @Column niczego w Javie nie sprawdzi.',
    89: 'Sam @Email nie wymaga podania wartości. @Size też przepuści null. Zostaw @Email, bo pilnuje kształtu, a dodaj regułę, która pilnuje obecności.',
    90: 'Zajęty login zgłasza org.hibernate.exception, a nie jakarta.validation. Nazwa klasy jest ta sama, więc IDE łatwo podpowie złą. W Springu łap DataIntegrityViolationException.',
    91: 'Dopisz List<@Valid Item>, a walidator zajrzy do każdej pozycji. Teraz przejdzie zamówienie na -5 sztuk, mimo że Item ma @Positive.',
    92: 'Sprawdzany jest cały obiekt, a nie tylko zmienione pole. Popraw stare dane skryptem, a w formularzu pokaż, że adres też wymaga uzupełnienia.',
    93: 'W raporcie podaj numer wiersza, pole i powód. Człowiek poprawi wtedy tylko złe wiersze. Zapisanie wszystkich przeniosłoby kłopot do bazy.',
    94: 'Podkreślenia w liczbach są w Javie poprawne. Rozsądny limit chroni bazę i pamięć przed ogromnym tekstem. Opis produktu zmieści się w kilku tysiącach znaków.',
    95: 'Taki test trwa milisekundy, więc sprawdzisz wiele wartości. Osobno sprawdź jednym testem, że kontroler ma @Valid, bo tego sam Validator nie wykryje.',
    96: 'Błędy siedzą na granicach: >= zamiast >. Wartości ze środka i bardzo odległe przejdą test nawet przy pomylonej granicy, więc niczego nie dowodzą.',
    97: 'Adnotacje są w jednym miejscu, a do tego widać je przy polu. Setter przerwie też na pierwszym błędzie. Metody z regułami biznesowymi nadal mają sens.',
    98: '@NotNull odrzuca tylko null, @Email przepuszcza null, a HQL omija adnotacje. Bez @Valid obiekt w środku nie jest sprawdzany wcale.',
    99: 'Pole wymagane zawsze oznacz też @NotNull lub @NotBlank. Unikalności pilnuje tylko baza, a obiekt w środku wymaga @Valid.',
    100: 'I pamiętaj o null oraz o @Valid dla obiektów w środku. Każda bramka łapie coś innego, więc żadna nie zastąpi pozostałych.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: która adnotacja przepuści null?', t: 'Sprawdzamy pięć adnotacji na pięciu tekstach. Do tego nie potrzeba bazy, wystarczy `Validator`.\n\n1. **Kolumna `null`.** Zatrzymują ją tylko `@NotNull`, `@NotEmpty` i `@NotBlank`. `@Size` i `@Email` przepuszczają brak wartości.\n2. **Pusty tekst.** `@NotNull` go przepuszcza, bo to nie `null`. `@Email` też.\n3. **Same spacje.** Zatrzymuje je `@NotBlank`. `@Size(min = 2)` liczy spacje jak zwykłe znaki.\n4. **`@Email` sprawdza tylko wygląd.** Adres `a@b` przechodzi, choć pewnie nikt go nie ma. Prawdziwy test to wysłany link.\n5. **Obiekt w środku.** Bez `@Valid` zły adres przechodzi. Z `@Valid` dostajesz pełną ścieżkę: `address.city`.\n\nWniosek na co dzień: pole wymagane ma `@NotBlank`, a pole opcjonalne `@Size` lub `@Email` bez niego.', k: String.raw`import jakarta.validation.*;
import jakarta.validation.constraints.*;

class Fields {
    @NotNull String notNull;
    @NotEmpty String notEmpty;
    @NotBlank String notBlank;
    @Size(min = 2, max = 5) String size;
    @Email String email;
}

record Address(@NotBlank String city) { }

record WithoutValid(@NotNull Address address) { }

record WithValid(@NotNull @Valid Address address) { }

try (ValidatorFactory validators = Validation.buildDefaultValidatorFactory()) {
    Validator validator = validators.getValidator();
    String[] values = {null, "", "   ", "ala", "a@b"};
    System.out.println("            null   \"\"     spacje ala    a@b");
    for (String field : List.of("notNull", "notEmpty", "notBlank", "size", "email")) {
        StringBuilder line = new StringBuilder(String.format("%-12s", field));
        for (String value : values) line.append(String.format("%-7s", validator.validateValue(Fields.class, field, value).isEmpty() ? "ok" : "BLAD"));
        System.out.println(line.toString().stripTrailing());
    }
    Address empty = new Address("");
    System.out.println("bez @Valid: bledow " + validator.validate(new WithoutValid(empty)).size());
    for (var violation : validator.validate(new WithValid(empty))) System.out.println("z @Valid: " + violation.getPropertyPath());
}
// Wynik:
//             null   ""     spacje ala    a@b
// notNull     BLAD   ok     ok     ok     ok
// notEmpty    BLAD   BLAD   ok     ok     ok
// notBlank    BLAD   BLAD   BLAD   ok     ok
// size        ok     BLAD   ok     ok     ok
// email       ok     ok     BLAD   BLAD   ok
// bez @Valid: bledow 0
// z @Valid: address.city`,
    grafika: { plik: 'droga-danych', svg: ['tabele', { title: 'Która droga omija którą bramkę?', alt: 'Tabela pięciu dróg, którymi dane trafiają do bazy: formularz z Valid, import przez encje, HQL update, natywny SQL i psql. Pokazano, czy działa sprawdzenie rekordu, adnotacje encji i ograniczenia bazy. Baza działa zawsze.', note: 'Tylko prawa kolumna działa zawsze. Dlatego ważne reguły wpisz też do tabeli.', tables: [{ name: 'Pięć dróg do tej samej tabeli', cols: ['skąd przychodzą dane', '@Valid na wejściu', 'adnotacje encji', 'ograniczenia bazy'], rows: [['formularz lub REST', 'działa', 'działają', 'działają'], ['import przez persist', 'omija', 'działają', 'działają'], ['update w HQL', 'omija', 'omija', 'działają'], ['natywny SQL', 'omija', 'omija', 'działają'], ['ręcznie w psql', 'omija', 'omija', 'działają']], cell: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,1': 'host', '1,2': 'ok', '1,3': 'ok', '2,1': 'host', '2,2': 'no', '2,3': 'ok', '3,1': 'host', '3,2': 'no', '3,3': 'ok', '4,1': 'host', '4,2': 'no', '4,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zapisy na obóz', t: 'Rodzic wysyła zgłoszenie dziecka. Każda reguła jest sprawdzana tam, gdzie najłatwiej o dobry komunikat.\n\n1. **Rekord z formularza** ma wszystkie proste reguły. Metoda `errors` zamienia naruszenia na mapę „pole → powód”. `TreeMap` układa je zawsze w tej samej kolejności.\n2. **Własne komunikaty** podajemy w `message`. Bez nich biblioteka użyje języka komputera, więc testy na innym komputerze dałyby inny tekst.\n3. **Reguła dla dwóch pól naraz** to metoda `boolean` z `@AssertTrue`. Jej nazwa musi zaczynać się od `is`.\n4. **Unikalność** sprawdza baza. Jej wyjątek zamieniamy na zwykłą odpowiedź.\n5. **Import** omija formularz, ale zatrzyma go encja.\n6. **Masowe `update`** omija też encję. Zatrzyma je `CHECK`, który Hibernate utworzył z `@Min`.\n\nPodobny program w Springu ma krótszy kod, ale te same trzy bramki.', k: String.raw`import jakarta.persistence.*;
import jakarta.validation.*;
import jakarta.validation.constraints.*;
import org.hibernate.JDBCException;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

record Application(
        @NotBlank(message = "podaj imie") @Size(max = 20, message = "najwyzej 20 znakow") String name,
        @NotBlank(message = "podaj e-mail") @Email(message = "to nie jest e-mail") String email,
        @NotNull(message = "podaj wiek") @Min(value = 7, message = "od 7 lat") Integer age,
        String guardian) {
    @AssertTrue(message = "przed 16. rokiem zycia podaj opiekuna")
    boolean isGuardianGiven() {
        return age == null || age >= 16 || guardian != null && !guardian.isBlank();
    }
}

@Entity
class Camper {
    @Id @GeneratedValue Integer id;
    @NotBlank @Size(max = 20) String name;
    @NotBlank @Email @Column(unique = true) String email;
    @Min(7) int age;

    Camper() { }
    Camper(String name, String email, int age) { this.name = name; this.email = email; this.age = age; }
}

class Camp {
    private final SessionFactory factory;
    private final Validator validator;
    Camp(SessionFactory factory, Validator validator) { this.factory = factory; this.validator = validator; }

    Map<String, String> apply(Application form) {
        Map<String, String> errors = new TreeMap<>();
        for (var violation : validator.validate(form)) errors.put(violation.getPropertyPath().toString(), violation.getMessage());
        if (!errors.isEmpty()) return errors;
        try {
            factory.inTransaction(session -> session.persist(new Camper(form.name(), form.email(), form.age())));
            return Map.of();
        } catch (org.hibernate.exception.ConstraintViolationException e) {      // blad z bazy
            return Map.of("email", "ten adres jest juz zapisany");
        }
    }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Camper.class);
try (ValidatorFactory validators = Validation.buildDefaultValidatorFactory()) {
    Camp camp = new Camp(factory, validators.getValidator());
    System.out.println("zle pola:  " + camp.apply(new Application(" ", "ola", null, null)));
    System.out.println("opiekun:   " + camp.apply(new Application("Ola", "ola@x.pl", 10, "")));
    System.out.println("dobre:     " + camp.apply(new Application("Ola", "ola@x.pl", 10, "Jan")));
    System.out.println("powtorka:  " + camp.apply(new Application("Ola", "ola@x.pl", 17, null)));
}
try {
    factory.inTransaction(session -> session.persist(new Camper("", "bez-malpy", 3)));
} catch (jakarta.validation.ConstraintViolationException e) {                    // regula z encji
    System.out.println("import:    " + e.getConstraintViolations().stream().map(v -> v.getPropertyPath().toString()).sorted().toList());
}
try {
    factory.inTransaction(session -> session.createMutationQuery("update Camper set age = 3").executeUpdate());
} catch (JDBCException e) {
    System.out.println("HQL:       zatrzymala baza");
}
factory.inSession(session -> System.out.println("w bazie:   " + session.createSelectionQuery("select name || ' ' || cast(age as String) from Camper", String.class).getResultList()));
factory.close();
// Wynik:
// zle pola:  {age=podaj wiek, email=to nie jest e-mail, name=podaj imie}
// opiekun:   {guardianGiven=przed 16. rokiem zycia podaj opiekuna}
// dobre:     {}
// powtorka:  {email=ten adres jest juz zapisany}
// import:    [age, email, name]
// HQL:       zatrzymala baza
// w bazie:   [Ola 10]` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Adnotacje są, a złe dane przechodzą.** Brakuje biblioteki albo `@Valid` w kontrolerze.\n- **Puste pole przeszło przez `@Size` lub `@Email`.** `null` jest dla nich poprawny. Dodaj `@NotBlank`.\n- **Klient dostaje błąd 500 zamiast 400.** Regułę sprawdziła dopiero encja. Dodaj ją też do rekordu.\n- **`catch` nie łapie wyjątku.** Zaimportowano drugi `ConstraintViolationException`.\n- **Zły adres w środku obiektu przeszedł.** Brakuje `@Valid` nad polem.\n- **Nie da się zmienić telefonu starego klienta.** Inne jego pole łamie nową regułę. Popraw stare dane migracją.\n- **Wiek 0 zamiast błędu.** Pole jest typu `int`. Użyj `Integer` z `@NotNull`.\n- **Test sprawdza tekst komunikatu i raz przechodzi, raz nie.** Język zależy od komputera. Sprawdzaj nazwę pola.' },
];
