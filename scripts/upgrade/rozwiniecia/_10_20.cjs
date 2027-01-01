// 10/20 Obsługa błędów przez warstwy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Błąd rodzi się w bazie, a kończy na ekranie klienta. Po drodze trzeba go przetłumaczyć. Klient ma wiedzieć, co zrobić. Programista ma znaleźć przyczynę. Nikt obcy nie ma zobaczyć tekstu zapytania.\n\nPo tej lekcji będziesz umieć:\n\n- odróżnić odmowę od awarii,\n- zamienić `SQLException` na własny wyjątek bez utraty przyczyny,\n- zdecydować, gdzie wyjątek łapać, a gdzie przepuścić,\n- ułożyć odpowiedź dla klienta i wpis w logu.' },
    2: { t: '- **Odmowa:** „taki e-mail już istnieje”, „nie ma takiego towaru”. Program działa dobrze, a klient może coś poprawić.\n- **Awaria:** baza nie odpowiada, w zapytaniu jest literówka. Klient nic na to nie poradzi.\n\n`SQLException` wrzuca oba rodzaje do jednego worka. Dlatego DAO zamienia go na własne wyjątki.\n\nJest też drugi powód: to wyjątek sprawdzany. Bez tłumaczenia usługa i kontroler muszą pisać `throws SQLException`, choć o JDBC nie powinny nic wiedzieć.' },
    3: { t: '„Zupy już nie ma” to odmowa: wybierasz coś innego. „W kuchni jest pożar” to awaria. Kelner w obu przypadkach mówi spokojnie i krótko. Szczegóły o rurze gazowej przekazuje strażakom, a nie gościom.\n\nGdyby kelner przy pożarze powiedział „nie ma zupy”, nikt nie wezwałby straży. Tak działa kod, który awarię zamienia na pusty wynik.' },
    4: { t: 'Każda warstwa mówi swoim językiem: baza kodem, DAO własnym wyjątkiem, usługa regułą sklepu, a kontroler statusem HTTP. `SQLException` nie wychodzi poza DAO. Odmowa i awaria idą tą samą drogą, ale kończą się inaczej: pierwsza kodem 4xx, druga kodem 5xx i alarmem:' },
    5: { t: 'Patrz na `SQLState`, a nie na tekst. Pierwsze dwa znaki to klasa błędu: 23 złamane ograniczenie, 42 błąd w zapytaniu, 08 połączenie. Kod bywa pusty, stąd `Objects.toString`. Oryginał zawsze podaj jako przyczynę, bo z niego odczytasz później kod i pełny opis. Nieznany kod traktuj jak awarię: lepszy zbędny alarm niż klient, który czyta nieprawdę:' },
    6: { t: 'Usługa sama zgłasza odmowy, a awarie przepuszcza. Łapie tylko wtedy, gdy umie coś z tym zrobić. Wyjątek w drodze do góry cofa transakcję, więc połknięcie go po drodze zatwierdziłoby połowę pracy. Odmowa nie dziedziczy po wyjątku awarii: to dwie osobne rodziny, więc jeden `catch` nie pomyli ich ze sobą:' },
    7: { t: 'W Springu wystarczy jedna klasa dla wszystkich kontrolerów. Znane odmowy pokazują własny opis, bo sami go napisaliśmy. Nieznany wyjątek daje ogólne zdanie i numer, a szczegóły trafiają do logu. Spring wybiera metodę z najbliższym typem, więc `Exception` łapie tylko to, czego nie obsłużono dokładniej:' },
    8: { t: 'Jeden błąd, dwa opisy. Łączy je numer. Klient czyta, co może zrobić dalej, a programista widzi czynność, przyczynę i ślad wywołań. Haseł i danych osobowych nie ma w żadnym z nich. Numer losuj, zamiast liczyć po kolei: kolejne liczby zdradzają obcym, ile masz awarii:' },
    9: { t: '- Spring tłumaczy kody sam: `DuplicateKeyException`, `DataIntegrityViolationException`.\n- `ProblemDetail` to standardowy JSON błędu (RFC 9457).\n- Sentry i podobne narzędzia grupują błędy po typie i miejscu.\n- Alarmy ustawia się na kody 5xx, a nie na 4xx.\n- Rekrutacja: „gdzie łapiesz wyjątki i dlaczego tam?”.' },
    10: { t: '- `catch (Exception e) { }`: błąd znika, a program udaje, że się udało.\n- Nowy wyjątek bez przyczyny: w logu nie ma prawdziwego powodu.\n- Log w każdej warstwie: jeden błąd wygląda jak pięć.\n- `e.getMessage()` w odpowiedzi: zdradza tabele i dane.\n- `null` zamiast błędu: awaria pojawi się dalej jako `NullPointerException`.\n- Kod 200 z napisem „błąd”: inne programy uznają to za sukces.\n- Test tylko na H2: przy braku serwera daje ona `90067`, a PostgreSQL kod z klasy 08.' },
    11: { t: 'Baza nie działa, a klient czyta, że nie ma konta. Zakłada więc drugie. Monitoring milczy, bo z zewnątrz wszystko wygląda na zwykłe „nie znaleziono”. Ślad z `printStackTrace` ląduje na konsoli, której na serwerze nikt nie czyta:' },
    12: { t: 'Pusty wynik i awaria wyglądają inaczej. `Optional.empty()` znaczy tylko jedno: zapytanie się udało, ale takiego wiersza nie ma. Dopiero usługa ocenia, czy brak jest problemem:' },
    13: { t: 'Łap, gdy umiesz zrobić jedną z tych rzeczy:\n\n- przetłumaczyć na język swojej warstwy (DAO),\n- powtórzyć próbę (chwilowa awaria),\n- podać coś w zamian, np. dane z pamięci,\n- odpowiedzieć klientowi (sam brzeg programu).\n\nW innym przypadku nie łap. Brzegiem jest nie tylko kontroler, ale też zadanie nocne, odbiorca kolejki i `main`: tam wyjątek nie ma już dokąd lecieć.' },
    14: { t: 'DAO zamienia kod bazy na własny wyjątek z przyczyną. Usługa zgłasza odmowy. Jedno miejsce na brzegu odpowiada klientowi i zapisuje log. Klient dostaje proste zdanie, a programista pełny opis. Każda warstwa robi jedną rzecz, więc nic się nie powtarza i nic nie ginie.' },
  },
  o: {
    14: { B: 'W bazie, za pomocą wyzwalacza' },
    15: { C: 'Po klasie wyjątku w Javie, bo jest jedna na kod', D: 'Po metodzie DAO, która go rzuciła' },
    17: { D: '504, bo klient czekał za długo na formularz' },
    19: { B: 'Żeby klient mógł sam sprawdzić przyczynę', C: 'Żeby baza mogła powtórzyć zapytanie', D: 'Żeby przeglądarka nie wysłała prośby drugi raz' },
    20: { A: 'Wyjątek straci po drodze swój typ', B: 'Transakcja zostanie cofnięta trzy razy', D: 'Klient dostanie trzy odpowiedzi' },
    21: { C: 'Bo zapis do logu zmienia typ wyjątku', D: 'Bo rzucony wyjątek kasuje wpis' },
    22: { A: 'Kompilator usunie cały blok try', B: 'Wyjątek poleci wyżej bez opisu', C: 'finally się wtedy nie wykona' },
    23: { D: 'Gdy DAO nie podało przyczyny' },
    24: { A: 'Bo tylko taki cofa transakcję w JDBC', B: 'Bo tylko taki może mieć przyczynę', D: 'Bo sprawdzanego nie da się złapać w kontrolerze' },
    25: { A: 'Że kontroler sam zarządza transakcją', C: 'Że DAO tłumaczy wyjątki poprawnie', D: 'Że brakuje sterownika JDBC' },
    26: { A: 'Rzuca go kontroler przy złym formularzu', B: 'To wyjątek z HashMap przy powtórzonym kluczu', C: 'Powstaje przy dwóch beanach o tej samej nazwie' },
    27: { B: 'SQLException z kodem 23505', C: 'EntityNotFoundException', D: 'OptimisticLockException' },
    28: { A: 'Baza sprawdza UNIQUE dopiero po minucie', D: 'Wyjątek poczekał na zamknięcie połączenia' },
    29: { A: 'Do sprawdzania danych przed wejściem do kontrolera', D: 'Do zapisywania każdej prośby w logu' },
    30: { A: 'Wyjątek rzucany przez kontroler', B: 'Wpis z błędem w logu serwera' },
    34: { B: 'Po czasie, jaki zajął INSERT', C: 'Po kodzie SQLState, bo jest inny dla każdej kolumny' },
    36: { A: 'Bo baza zablokuje całą tabelę', B: 'Bo drugi INSERT zawsze da błąd 08', D: 'Bo nowe połączenie nie widzi tabeli' },
    37: { A: 'Wyłącza bazę po pierwszym błędzie', C: 'Powtarza każdą prośbę aż do skutku' },
    38: { B: 'Tak, ale dopiero po trzecim razie', C: 'Nie, bo bezpiecznik liczy tylko udane próby' },
    39: { C: 'Pokazać pusty ranking i nic nie zapisywać', D: 'Wyłączyć zakupy do czasu naprawy' },
    40: { D: 'Nie, bo płatność trzeba powtarzać bez końca' },
    43: { D: 'WARN i e-mail do zespołu', C: 'ERROR, ale bez stosu' },
    44: { A: 'Nazwy tabeli w tekście', B: 'Numeru linii', D: 'Drugiego log.error z klasą wyjątku' },
    45: { A: 'Bo log zapisuje adresy bez znaku @', C: 'Bo adres zmienia typ wyjątku', D: 'Bo przez adres wpis będzie za długi' },
    46: { A: 'Usługa dostanie pusty Optional', B: 'Klient dostanie od razu 503' },
    51: { B: 'Zawołać Thread.sleep jeszcze raz', C: 'Zakończyć program przez System.exit' },
    52: { D: 'Ile poleceń czeka na następną porcję' },
    54: { B: 'Pełna lista klientów', C: 'Drugi wyjątek o tej samej treści' },
    56: { A: 'Zawsze jedna, bo catch przyjmuje jeden typ', B: 'Zawsze osobna dla każdego DAO', D: 'Żadna, wystarczy Exception z opisem' },
    59: { B: 'Nic, bo zapytanie się nie wykonało', D: 'Login i hasło programu do bazy' },
    60: { A: 'Bo klient i tak nie rozróżni tych zdań', B: 'Bo hasło sprawdza się przed adresem', D: 'Bo status 401 pozwala na jeden komunikat' },
    61: { A: 'Zatrzyma cały program', D: 'W wątku, który zawołał submit, od razu' },
    62: { A: 'Pierwszy klient rano', B: 'Kontroler, który uruchomił program', C: 'Baza danych' },
    64: { B: 'Wyższy poziom logu', D: 'Drugi catch w tym samym miejscu' },
    65: { A: 'Bo throws nie działa z klasą Exception', C: 'Bo metoda nie cofnie wtedy transakcji', D: 'Bo throws Exception łapie też wyjątki wołającego' },
    67: { C: 'Porównywać teksty błędów zamiast kodów' },
    73: { A: '„Błąd bazy danych”' },
    75: { B: 'Bo 403 wolno wysłać tylko administratorowi', C: 'Bo 404 nie zapisuje się w logu' },
    80: { A: 'Metoda DAO', D: 'Baza danych' },
    81: { A: 'Usuwać z kolejki każdą wiadomość przed przetworzeniem', C: 'Przetwarzać ją w kilku wątkach naraz', D: 'Zwiększyć limit prób' },
    82: { A: 'O zapisaniu starych danych do bazy', B: 'O zmianie kodu odpowiedzi na 404', C: 'O zwiększeniu limitu czasu' },
    83: { B: 'Bo Spring nie obsługuje 500 bez testu', C: 'Bo 500 cofa transakcję w teście', D: 'Żeby sprawdzić, czy baza zgłasza błędy' },
    84: { B: 'Zamienić RuntimeException na Exception', D: 'Dodać drugi assertThrows' },
    85: { A: 'Transakcję w bazie', C: 'Kod HTTP 409', D: 'Możliwość podania przyczyny' },
    87: { D: 'Nie, bo powtarzać może tylko baza' },
    88: { A: 'Powtórz próbę jak najszybciej', B: 'Każdy błąd kończy program', D: 'Odpowiadaj 500, zanim zapytasz bazę' },
    89: { A: 'Bo opis wyjątku nie trafia do logu', C: 'Bo pole nie jest widoczne w śladzie i jest tajne', D: 'Bo Spring wymaga pola w każdym wyjątku' },
    90: { B: 'Usunąć obsługę błędów w kontrolerze' },
    91: { C: 'Zawsze 409, bo wiersz jest w konflikcie', D: 'Zawsze pusty Optional' },
    92: { A: 'Nigdy, bo puli nie obchodzi brak bazy', B: 'Tak, od razu i bez żadnej próby' },
    93: { C: 'Tylko nieznany kod', D: 'Nazwy wszystkich tabel' },
    94: { A: 'Tak, wczytane obiekty staną się puste', B: 'Tak, bo cofnie też poprzednią transakcję', C: 'Tak, zablokuje przeczytane wiersze' },
    96: { A: 'Zacząć pętlę od nowa', B: 'Owinąć całą pętlę jednym catch' },
    97: { A: 'Bo wyjątku nie da się złapać poza pętlą', C: 'Bo kompilator usuwa pętle bez warunku', D: 'Bo po wyjątku transakcja jest zatwierdzana' },
  },
  w: {
    1: '23505 to naruszenie UNIQUE lub klucza głównego. Ten sam kod daje PostgreSQL, więc tłumaczenie zadziała w obu bazach. 42S02 oznaczałoby brak tabeli.',
    2: 'Konstruktor z samym tekstem nie wie nic o poprzednim wyjątku, więc przyczyna przepadła. W logu zobaczysz „raport” i nic o braku tabeli. Zawsze podawaj e jako drugi argument.',
    3: 'getCause() oddaje oryginalny wyjątek, a getMessage() jego opis. „raport” jest opisem tego zewnętrznego. W logu przyczyna pojawi się po słowach „Caused by”.',
    4: 'return w finally wyrzuca lecący wyjątek, więc wołający dostaje „dobrze”, choć praca się nie udała. Program się kompiluje. W finally tylko sprzątaj, nic nie zwracaj.',
    5: 'Tabeli nie było, a program powiedział, że nie ma konta. Pusty Optional znaczy „zapytanie się udało, wiersza brak”, a to nieprawda. Awarię przepuść jako wyjątek.',
    6: 'SELECT bez wierszy to poprawny wynik, więc next() oddaje false i nie ma wyjątku. Usługa decyduje, czy brak jest problemem: raz to 404, a raz zwykła pusta lista.',
    7: 'Działa pierwszy pasujący blok i tylko on. IllegalArgumentException to też RuntimeException, ale szczegółowy typ stoi wyżej. W odwrotnej kolejności kod by się nie skompilował.',
    8: 'Główny jest błąd z pracy, bo to on jest przyczyną. Błąd zamykania zostaje dołączony i widać go w getSuppressed(). Zwykłe finally z close() zasłoniłoby ten pierwszy.',
    9: 'substring(0, 2) bierze dwa pierwsze znaki, czyli klasę błędu. 23 oznacza złamane ograniczenie, 08 kłopot z połączeniem, a 42 błąd w zapytaniu. Klasa wystarcza do większości decyzji.',
    10: 'Kodu nie podano, więc getSQLState() oddaje null, a isEmpty() na null rzuca wyjątek. Błąd w obsłudze błędu zasłoni prawdziwy. Pisz "23505".equals(state), a nie state.equals("23505").',
    11: 'Pętla najpierw próbuje, a potem sprawdza, czy to chwilowa awaria. 23505 to odmowa, więc kończy się po jednej próbie. Druga dałaby dokładnie to samo.',
    12: 'catch zrobił rollback i rzucił wyjątek dalej, więc wiersza nie ma, a wołający wie o porażce. Bez throw e baza byłaby czysta, ale usługa uznałaby, że zapis się udał.',
    13: 'Program działa poprawnie, a klient może wpisać inny adres. Przy pozostałych klient nic nie poradzi, a zespół musi coś naprawić. To pytanie rozstrzyga prawie każdy przypadek.',
    14: 'Reszta programu nie musi wtedy importować java.sql ani pisać throws SQLException. Kontroler poznałby kody bazy, a tłumaczenie w każdej warstwie gubi po drodze sens i przyczynę.',
    15: 'Tekst zależy od języka i wersji bazy: H2 potrafi odpowiadać po polsku. Klasa wyjątku bywa ta sama dla wielu błędów. Kod jest krótki i opisany w dokumentacji.',
    16: 'Prośba jest poprawna, ale kłóci się z tym, co już jest w bazie. Część zespołów wybiera 422 albo 400; ważne, żeby zawsze tak samo. 503 mówiłby „spróbuj później”, a to nic nie da.',
    17: '503 mówi: spróbuj później, to nie wina prośby. Możesz dodać nagłówek Retry-After. 404 okłamałby klienta, że danych nie ma, a 400 kazałby mu szukać błędu u siebie.',
    18: 'Klient nie poprawi zapytania, a tabele, linie i ślad wywołań pomagają atakującemu. Numer pozwoli znaleźć pełny wpis w logu, gdy klient zgłosi kłopot.',
    19: 'Ten sam numer jest w odpowiedzi i w logu, więc jedno wyszukiwanie prowadzi do przyczyny. Bez niego szukasz po godzinie wśród tysięcy wpisów. Klient sam nic z nim nie zrobi.',
    20: 'Trzy wpisy z trzema śladami sugerują trzy różne kłopoty, a alarm liczy potrójnie. Loguj raz: tam, gdzie wyjątek się kończy. Typ i transakcja na tym nie cierpią.',
    21: 'Każda warstwa, która robi oba, dokłada kolejny taki sam wpis. Wyjątkiem jest granica systemu, np. gdy wyjątek zamieniasz na odpowiedź HTTP: tam wyjątek się kończy, więc logujesz.',
    22: 'Klient widzi „zapisano”, a danych nie ma i nikt nie wie dlaczego. Wyjątek nie leci dalej, więc transakcja może się zatwierdzić. Jeśli naprawdę można go pominąć, napisz w środku, dlaczego.',
    23: 'Inaczej niech leci: po drodze cofnie transakcję, a brzeg odpowie klientowi. catch bez pomysłu, co dalej, zwykle tylko gubi informację albo opakowuje ją bez potrzeby.',
    24: 'Wyjątek sprawdzany trzeba dopisać w każdej metodzie po drodze, a lambdy często go nie przyjmą. Do tego Spring domyślnie cofa transakcję po niesprawdzanym. Przyczynę mogą mieć oba rodzaje.',
    25: 'Kontroler wie, że pod spodem jest JDBC, więc zmiana bazy lub biblioteki dotknie także jego. Zwykle zaczyna się od jednego DAO, które ma throws SQLException zamiast tłumaczenia.',
    26: 'Należy do rodziny DataAccessException, więc nie musisz sprawdzać kodu 23505. Spring ma tabelę kodów dla popularnych baz i robi to, co nasza metoda translate.',
    27: 'DuplicateKeyException jest jego podtypem, więc łapanie ogólniejszego obejmie oba. Który z nich dostaniesz, zależy od tego, czy zapisuje JdbcTemplate, czy Hibernate.',
    28: 'Hibernate odkłada zapisy, a baza sprawdza UNIQUE dopiero, gdy INSERT do niej dotrze. try wokół save() go nie złapie. Użyj saveAndFlush albo łap poza transakcją.',
    29: 'Metody z @ExceptionHandler zamieniają typ wyjątku na odpowiedź, jednakowo w całym programie. Bez tego każdy kontroler miałby własne catch, a odpowiedzi szybko by się rozjechały.',
    30: 'Ma pola type, title, status, detail, a możesz dodać własne, np. code albo errorId. Dzięki wspólnemu kształtowi program klienta ma jeden kod do czytania błędów.',
    31: 'Porównywanie zdań psuje się przy każdej poprawce i tłumaczeniu. Kod HTTP nie wystarczy, bo 409 może znaczyć zajęty e-mail albo zajęty login. Tekst zostaje dla człowieka.',
    32: 'Klient poprawi wszystko za jednym razem, zamiast wysyłać formularz trzy razy. Nazwy pól pozwalają pokazać opis obok właściwego miejsca. 500 oznaczałoby awarię, a tu serwer działa.',
    33: 'Sprawdzenie daje miłą odpowiedź, a ograniczenie w bazie daje pewność. Dwie prośby w tej samej chwili obie zobaczą „wolny”. Bez obsługi 23505 druga dostanie 500 zamiast „zajęty”.',
    34: 'Kod 23505 jest taki sam dla obu. Nazwij ograniczenia sam: uq_email, uq_login. W H2 nazwa jest w tekście błędu, a w PostgreSQL odczytasz ją z PSQLException.',
    35: 'Te same złe dane znów zostaną odrzucone, więc powtórka tylko traci czas. Zakleszczenie, zerwane połączenie i czekanie na blokadę to pech w czasie, więc druga próba może się udać.',
    36: 'Baza mogła zapisać wiersz, a zginęła tylko odpowiedź, więc druga próba doda go jeszcze raz. Użyj klucza prośby z UNIQUE. Wtedy powtórka nie doda duplikatu.',
    37: 'Klient nie czeka 30 s na coś, co i tak nie działa, a chora usługa ma czas wstać. Po przerwie puszcza jedną próbę i gdy się uda, wraca do normalnej pracy.',
    38: 'Baza odpowiedziała, i to poprawnie: ten e-mail już jest. Inaczej kilku klientów z zajętym adresem wyłączy rejestrację dla wszystkich. Bezpiecznik ma liczyć awarie, a nie odmowy.',
    39: 'Ranking to dodatek, więc nie powinien psuć zakupów. Ostrzeżenie w logu przypomni o naprawie. Bez niego nikt nie zauważy, że rankingu nie ma od miesiąca.',
    40: 'Zamiennik jest dobry tylko dla dodatków. Sklep, który pominie nieudaną płatność, wyśle towar za darmo. Która część jest konieczna, mówi biznes, a nie programista.',
    41: 'Kody 4xx i 5xx są po to, by nie trzeba było czytać treści. Pośrednicy, wykresy i biblioteki patrzą tylko na status, więc awaria z kodem 200 jest dla nich niewidoczna.',
    42: 'Alarm ustaw na 5xx, bo to twój problem. Liczba 4xx mówi raczej o klientach i formularzach, choć nagły skok też warto sprawdzić. Baza kodów HTTP nie zna.',
    43: 'To codzienność, np. stary link w wyszukiwarce. ERROR zostaw dla spraw, którymi ktoś musi się zająć. Gdy każde 404 krzyczy, prawdziwa awaria ginie w tłumie.',
    44: 'Pisz log.error("opis", e). Wtedy zobaczysz ślad wywołań i wszystkie przyczyny. Sam getMessage() daje jedno zdanie, a przy NullPointerException w starszej Javie nawet null.',
    45: 'Log widzi wiele osób, leży długo i trafia do kopii zapasowych. Gdy klient poprosi o usunięcie danych, trudno go wyczyścić. Zapisuj numer klienta albo ukryj część adresu.',
    46: 'W logu zobaczysz skutek, a nie powód, i to w zupełnie innej klasie. Kompilator nie wymaga sprawdzenia null. Rzuć wyjątek od razu, z oryginałem jako przyczyną.',
    47: 'Jedno znaczenie na jeden wynik. Gdy pusty Optional oznacza też awarię, wołający nie ma jak ich odróżnić i pokaże „nie znaleziono” przy zepsutej bazie.',
    48: 'Kompilator dopilnuje obsłużenia każdego przypadku, a wyjątek niesprawdzany łatwo przeoczyć. Pamiętaj jednak, że zwrócony wynik nie cofnie transakcji. Awarie zostaw wyjątkom.',
    49: 'Podaj przykłady: tłumaczenie w DAO, powtórka, jedna obsługa w @RestControllerAdvice. try w każdej metodzie zaciemnia kod i zwykle kończy się połkniętym błędem.',
    50: 'Po OutOfMemoryError program nie powinien udawać, że pracuje dalej. Łap konkretny typ. Throwable ma sens w wąskich miejscach, np. przy rollback z ponownym rzuceniem.',
    51: 'Złapanie wyjątku kasuje znacznik przerwania: w naszej próbie bez interrupt() zostało false. Prośba o zakończenie wątku ginie i program długo się zamyka. Przywróć znacznik.',
    52: 'W tablicy jest liczba wierszy albo -3 dla nieudanego polecenia. H2 poszło dalej i oddało [1, -3, 1], a PostgreSQL przerywa całą porcję. Sprawdź to u siebie.',
    53: 'SQLException ma dodatkową listę następnych wyjątków, osobną od getCause(). Przy porcjach często dopiero tam jest prawdziwy powód, np. 23505 z nazwą ograniczenia.',
    54: 'Opis mówi, co robiliśmy, a przyczyna, czemu się nie udało. Potrzebne są oba. Bez niej wiadomo tylko, że klient 7 się nie zapisał, a nie że złamano ograniczenie.',
    55: 'To wyjątek, od którego się zaczęło, a wyższe tylko go opakowały. Pierwsza linia mówi zwykle ogólnie „nie udało się”. Potem szukaj pierwszej linii z twojego pakietu.',
    56: 'Klasa jest potrzebna, gdy ktoś napisze dla niej osobny catch. Cztery albo pięć zwykle wystarczy: brak, konflikt, złe dane, awaria. Resztę różnic opisze pole code.',
    57: 'Ta sama usługa może być wołana z konsoli albo z kolejki, a tam nie ma kodu 404. Rzuć NotFoundException, a na HTTP zamień go w kontrolerze lub w @RestControllerAdvice.',
    58: 'Nieznany opis może zawierać tajne dane: fragment SQL, adres serwera, e-mail. Skoro nie wiesz, co to, nie pokazuj. Szczegóły tylko do logu, pod tym samym numerem.',
    59: 'Pokazujesz mu, że jego znaki trafiły do zapytania i jak ono jest zbudowane. Wykonać się nie musiało. Użyj PreparedStatement i ogólnych komunikatów, bo samo ukrycie błędu dziury nie usuwa.',
    60: 'Atakujący sprawdza listę adresów i zostawia te z kontem. Napisz „zły e-mail lub hasło”. Dokładny powód zostaw w logu, bez hasła. Podobnie przy przypominaniu hasła.',
    61: 'executor chowa wyjątek w Future: w naszej próbie program milczał aż do get(). Jeśli nikt go nie woła, błąd ginie. Złap go i zaloguj w samym zadaniu.',
    62: 'Nikt nie czeka na odpowiedź, więc nikt nie zauważy porażki. Tu brzegiem programu jest samo zadanie, więc obsługa błędów, log i alarm muszą być w nim.',
    63: 'Dobre wiersze wchodzą, a zły ma opis, więc ktoś go poprawi. Na końcu pokaż raport: ile się udało i które wiersze poprawić. Zera zamiast złych wartości zepsują dane po cichu.',
    64: 'Liczba na wykresie pokaże początek problemu i jego skalę, a log powie, na czym polega. Pięć tysięcy takich samych wpisów na minutę nikt nie przeczyta, a dysk się zapełni.',
    65: 'Musi złapać wszystko albo sam dopisać throws Exception, i tak aż do main. Podaj konkretny typ albo użyj własnego wyjątku niesprawdzanego. Zwracanie wyniku i transakcja nie mają z tym związku.',
    66: 'getErrorCode zależy od producenta: ten sam brak tabeli w H2 to 42102, a gdzie indziej inna liczba. W MySQL bywa jednak potrzebny do dokładnego rozróżnienia.',
    67: 'Dokładne kody różnią się między bazami, więc test na innej sprawdza nie to, co trzeba. Pomaga Testcontainers. Można też patrzeć na klasę 23, wspólną dla obu.',
    68: 'Brak tabeli to awaria, np. niewykonana migracja, a 404 uspokoi klienta i zespół. Alarm się nie włączy. NotFoundException zostaw dla brakującego wiersza.',
    69: 'PostgreSQL po błędzie odrzuca wszystko aż do rollback, więc następny komunikat myli. Najpierw rollback. Alternatywą jest savepoint przed ryzykownym krokiem. H2 pozwala iść dalej.',
    70: 'Wewnętrzna metoda oznaczyła wspólną transakcję do cofnięcia, a złapanie wyjątku tego nie usuwa. Na końcu Spring odmawia commit. Łap poza transakcją.',
    71: 'Przeglądarka i kontroler dają szybką odpowiedź, usługa zna reguły, a baza zatrzyma także skrypty i zadania w tle, które omijają kontroler. Reguły nie muszą się powtarzać co do słowa.',
    72: 'Logger doda czas, wątek i poziom, a wpis trafi tam, gdzie zespół go szuka. printStackTrace pisze na wyjście błędów, które na serwerze często nikt nie zbiera.',
    73: 'Podaj czynność i numery. To często wystarcza do znalezienia przypadku i powtórzenia go u siebie. „Błąd bazy danych” wiemy i bez tego, bo widać typ wyjątku.',
    74: 'Pokazuj tylko teksty z własnych odmów, np. „nie ma klienta 7”. Opis z SQLException napisała baza dla programisty, a w nim są tabele i dane. Obcych nie przepuszczaj.',
    75: '403 mówi „jest, ale nie twoje”, więc można zliczyć zamówienia sklepu. Zapytanie z WHERE id = ? AND klient = ? daje to samo dla braku i cudzego wiersza.',
    76: 'Zapytanie, na którego wynik nikt nie czeka, tylko zajmuje połączenie i wątek. Przy tłoku takie porzucone prace zatrzymają cały serwer. Brak limitu jest jeszcze gorszy.',
    77: 'Jeden blok zamiast dwóch kopii. Typów z jednej linii dziedziczenia kompilator nie przyjmie: „cannot be related by subclassing”, bo ogólniejszy i tak obejmuje drugi.',
    78: 'SQLException to też Exception, więc pierwszy blok zabrałby wszystko, a drugi nigdy by nie ruszył. javac zgłasza błąd, a nie ostrzeżenie. Szczegółowe typy dawaj wyżej.',
    79: 'Bloki catch należą do ciała try, a nie do siebie nawzajem. W naszej próbie wyjątek z catch poleciał wyżej, choć niżej był pasujący blok. finally i tak się wykonało.',
    80: 'Tam wyjątek nie ma już dokąd lecieć, więc trzeba go zapisać i odpowiedzieć. DAO jest na drugim końcu: tam błąd się zaczyna. Zapomniany brzeg to błąd bez śladu.',
    81: 'To dead letter queue. Zła wiadomość nie blokuje wtedy dobrych, a człowiek może ją obejrzeć. Usuwanie przed przetworzeniem gubiłoby wszystkie wiadomości przy każdej awarii.',
    82: 'Nadaje się do listy towarów, ale nie do salda konta. Bez zaznaczenia klient podejmie decyzję na podstawie wczorajszej ceny. Awarię i tak zapisz w logu, bo zamiennik ją ukrywa.',
    83: 'Podstaw usługę, która rzuca wyjątek z „tajnym” tekstem, i szukaj go w odpowiedzi. Tej ścieżki nikt nie ogląda na co dzień, a to ona zdradza najwięcej.',
    84: 'NullPointerException też jest RuntimeException, więc test chwali błąd programisty. Oczekuj np. ConflictException i sprawdź jego code. Exception byłby jeszcze szerszy.',
    85: 'Przy zepsutej bazie klienci zobaczą „e-mail zajęty”, a alarm się nie włączy. Tłumacz tylko znane kody, a resztę oddaj jako awarię. Przyczynę można podać w obu przypadkach.',
    86: 'Prośba była poprawna, tylko praca trwała za długo. Jedna powtórka może pomóc, ale gdy to się powtarza, popraw zapytanie albo indeks. H2 daje przy limicie ten sam kod 57014.',
    87: '3 × 3 × 3 = 27, bo każda warstwa powtarza całą pracę niższej. Wybierz jedno miejsce. Przy awarii nadmiar prób dobija chorą bazę, zamiast dać jej odetchnąć.',
    88: 'Np. brak hasła do bazy zgłoś przy starcie, a nie przy pierwszym kliencie. Im dalej od przyczyny, tym trudniej ją znaleźć. Zwykła odmowa programu nie kończy.',
    89: 'Przyda się w logach strukturalnych i w odpowiedzi JSON. Wycinanie liczby z tekstu zepsuje się przy pierwszej poprawce zdania. Opis zostaje dla człowieka.',
    90: 'Klasa powinna odpowiadać na pytanie „co mam zrobić?”, a nie „w którym pliku?”. Cztery reakcje to cztery grupy. Dokładny powód zapisz w polu code i w opisie.',
    91: 'DELETE powtórzony przez sieć może po cichu dać 204, bo cel został osiągnięty. Gdy klient klika nieistniejący wiersz, 404 bywa lepsze. Awarią to nie jest w żadnym przypadku.',
    92: 'W kontenerach baza może wstać później, stąd próby. Potem lepiej się zatrzymać i zgłosić powód, bo program bez bazy odrzuci każdego klienta. Od razu bez próby jest zbyt nerwowo.',
    93: 'To trzy różne wyniki: odmowa, chwilowa awaria i awaria nieznana. Nieznany kod jest ważny: ma dać awarię, a nie przypadkową odmowę. Dodaj też brak kodu, czyli null.',
    94: 'Transakcja po prostu się kończy i połączenie wraca do puli. rollback cofa tylko zapisy tej jednej transakcji, a obiektów w Javie nie rusza. Blokad po odczycie też nie zostawia.',
    95: 'Mówi, co się stało i co można zrobić dalej, bez słów z bazy. „Nieprawidłowe dane” są prawdziwe, ale klient nie wie, które pole zmienić. Tekst z ERROR zdradza nazwę ograniczenia.',
    96: 'Tu jedna próba to jeden brzeg, więc catch stoi w środku pętli. Na końcu oddaj listę nieudanych. Jeden catch wokół całości zatrzymałby 60 pozostałych klientów.',
    97: 'W naszej próbie 200 tysięcy wyjątków zajęło ok. 250 ms, a tyle samo Optional ok. 4 ms. Ważniejsze jest czytanie: catch sugeruje kłopot, a tu nic się nie stało.',
    98: 'Trzy krótkie punkty, a oszczędzają długiego szukania. throws Exception i return null przerzucają zgadywanie na wołającego, a return w finally gubi wyjątek całkiem.',
    99: 'Każda warstwa robi jedną rzecz, więc nic się nie powtarza i nic nie ginie. Nowy wyjątek bez przyczyny albo null w środku drogi urywa ślad, którego potem brakuje w logu.',
    100: 'Reszta wynika z tego: tłumaczenie w DAO i jedna obsługa na brzegu. Dokładny opis z bazy pomaga atakującemu, a null zamiast wyjątku tylko przenosi kłopot dalej.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: od kodu bazy do kodu HTTP', t: 'Wywołamy prawdziwe błędy w bazie i przetłumaczymy każdy z nich. Dwa ostatnie przygotujemy ręcznie, bo trudno je wywołać na zawołanie.\n\n1. **23505.** Ten e-mail już jest. Klient może podać inny, więc to odmowa: 409.\n2. **23513 i 23506.** Baza odrzuciła dane: złamany warunek albo nieistniejące miasto. Też odmowa, 422. PostgreSQL ma tu inne numery, 23514 i 23503, ale ta sama klasa 23 wystarcza.\n3. **42S02.** W zapytaniu jest zła nazwa tabeli. To nasza pomyłka, a nie klienta: 500.\n4. **08001.** Brak połączenia. Za chwilę może się udać: 503.\n5. **Pusty kod.** Niektóre sterowniki go nie podają. Nieznane traktujemy jak awarię.\n\nOstatnie linie pokazują dwie ważne rzeczy. Po przetłumaczeniu metoda nie ma już `throws SQLException`, a mimo to pierwotny kod nadal da się odczytać z przyczyny.', k: String.raw`import java.sql.*;

static abstract class BusinessException extends RuntimeException {             // odmowa
    BusinessException(String message, Throwable cause) { super(message, cause); }
}
static class ConflictException extends BusinessException { ConflictException(String m, Throwable c) { super(m, c); } }
static class InvalidException extends BusinessException { InvalidException(String m, Throwable c) { super(m, c); } }
static class DataException extends RuntimeException {                           // awaria
    DataException(String message, Throwable cause) { super(message, cause); }
}
static class UnavailableException extends DataException { UnavailableException(Throwable c) { super("baza nie odpowiada", c); } }

static RuntimeException translate(SQLException e) {
    String state = Objects.toString(e.getSQLState(), "");
    if (state.equals("23505")) return new ConflictException("Taka wartość już istnieje", e);
    if (state.startsWith("23")) return new InvalidException("Baza odrzuciła dane", e);
    if (state.startsWith("08")) return new UnavailableException(e);
    return new DataException("błąd bazy", e);
}
static int http(RuntimeException e) {
    return switch (e) {
        case ConflictException c -> 409;
        case BusinessException b -> 422;
        case UnavailableException u -> 503;
        default -> 500;
    };
}

interface Zapis { void run() throws SQLException; }

static void pokaz(String nazwa, Zapis zapis) {
    try {
        zapis.run();
    } catch (SQLException e) {
        RuntimeException t = translate(e);
        System.out.printf("%-14s %-6s %-21s %d %s%n", nazwa, e.getSQLState(), t.getClass().getSimpleName(), http(t), t instanceof BusinessException ? "odmowa" : "awaria");
    }
}

static class ClientDao {
    private final Connection c;
    ClientDao(Connection c) { this.c = c; }
    public void rename(int id, String email) {                                 // bez throws SQLException
        try (PreparedStatement p = c.prepareStatement("UPDATE klienci SET email = ? WHERE id = ?")) {
            p.setString(1, email);
            p.setInt(2, id);
            p.executeUpdate();
        } catch (SQLException e) {
            throw translate(e);
        }
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:kody"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE miasta (id INT PRIMARY KEY)");
    s.execute("INSERT INTO miasta VALUES (1)");
    s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(40) UNIQUE, wiek INT CHECK (wiek >= 18), miasto INT REFERENCES miasta(id))");
    s.execute("INSERT INTO klienci VALUES (1, 'ola@x.pl', 30, 1), (2, 'jan@x.pl', 40, 1)");

    pokaz("ten sam e-mail", () -> s.execute("INSERT INTO klienci VALUES (3, 'ola@x.pl', 30, 1)"));
    pokaz("wiek 12", () -> s.execute("INSERT INTO klienci VALUES (3, 'x@x.pl', 12, 1)"));
    pokaz("miasto 99", () -> s.execute("INSERT INTO klienci VALUES (3, 'x@x.pl', 30, 99)"));
    pokaz("literówka", () -> s.execute("SELECT * FROM kliencii"));
    pokaz("brak serwera", () -> { throw new SQLException("odmowa połączenia", "08001"); });
    pokaz("bez kodu", () -> { throw new SQLException("coś poszło źle"); });

    try {
        new ClientDao(c).rename(2, "ola@x.pl");
    } catch (ConflictException e) {
        System.out.println("z DAO: " + e.getMessage() + ", kod w przyczynie " + ((SQLException) e.getCause()).getSQLState());
    }
    System.out.println("wyjątki sprawdzane metody rename: " + ClientDao.class.getMethod("rename", int.class, String.class).getExceptionTypes().length);
}
// ten sam e-mail 23505  ConflictException     409 odmowa
// wiek 12        23513  InvalidException      422 odmowa
// miasto 99      23506  InvalidException      422 odmowa
// literówka      42S02  DataException         500 awaria
// brak serwera   08001  UnavailableException  503 awaria
// bez kodu       null   DataException         500 awaria
// z DAO: Taka wartość już istnieje, kod w przyczynie 23505
// wyjątki sprawdzane metody rename: 0`,
    grafika: { plik: 'kto-lapie', svg: ['tabele', { title: 'Odmowa czy awaria', alt: 'Tabela pięciu błędów. Zajęty e-mail, złe dane i brak klienta to odmowy z kodami 409, 422 i 404, których nie powtarzamy i nie zgłaszamy alarmem. Brak połączenia to awaria 503, którą warto powtórzyć. Literówka w SQL to awaria 500 z alarmem, a powtórka nic nie da.', note: 'Powtarzaj tylko to, co samo może minąć.', tables: [{ name: 'Co zrobić z błędem', cols: ['błąd', 'HTTP', 'powtórzyć?', 'alarm?'], rows: [['zajęty e-mail', '409', 'nie', 'nie'], ['dane złamały warunek', '422', 'nie', 'nie'], ['nie ma klienta', '404', 'nie', 'nie'], ['brak połączenia', '503', 'tak, kilka razy', 'tak'], ['literówka w SQL', '500', 'nie', 'tak']], cell: { '0,1': 'host', '1,1': 'host', '2,1': 'host', '3,1': 'no', '4,1': 'no', '3,2': 'ok', '3,3': 'no', '4,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: błąd od bazy do klienta', t: 'Cała droga w jednym pliku: DAO, usługa i jedno miejsce na brzegu, które układa odpowiedź i log.\n\n1. **Kilka błędów w formularzu naraz.** `InvalidException` niesie listę. Klient poprawia wszystko za jednym podejściem.\n2. **Brak klienta.** DAO oddaje pusty `Optional`, a dopiero usługa mówi, że to problem.\n3. **Chwilowa awaria.** `retry` powtarza tylko `UnavailableException`. Dwie próby się nie udały, trzecia tak, a klient nic nie zauważył.\n4. **Odmowy nie powtarzamy.** Licznik pokazuje jedną próbę. Za drugim razem klienta też by nie było.\n5. **Nieznany błąd.** Klient dostaje numer, a log ten sam numer oraz prawdziwy powód. W odpowiedzi nie ma nazwy tabeli.\n6. **Log milczy przy odmowach.** Zawiera tylko to, co ktoś musi naprawić.\n\nDAO nie zna kodów HTTP, a brzeg nie zna kodów SQL. Każdą z tych części można zmienić osobno.', k: String.raw`import java.sql.*;

static abstract class BusinessException extends RuntimeException { BusinessException(String m) { super(m); } }
static class NotFoundException extends BusinessException { NotFoundException(String m) { super(m); } }
static class InvalidException extends BusinessException {
    final List<String> problems;
    InvalidException(List<String> problems) { super(String.join("; ", problems)); this.problems = problems; }
}
static class DataException extends RuntimeException { DataException(String m, Throwable c) { super(m, c); } }
static class UnavailableException extends DataException { UnavailableException(Throwable c) { super("baza nie odpowiada", c); } }

record Client(int id, String email) { }
record Response(int status, String body) { }

static class ClientDao {
    private final Connection c;
    int calls, failNext;
    String table = "klienci";
    ClientDao(Connection c) { this.c = c; }

    Optional<Client> find(int id) {
        calls++;
        try {
            if (failNext-- > 0) throw new SQLException("odmowa połączenia", "08001");   // udajemy awarię
            try (PreparedStatement p = c.prepareStatement("SELECT email FROM " + table + " WHERE id = ?")) {
                p.setInt(1, id);
                try (ResultSet r = p.executeQuery()) {
                    return r.next() ? Optional.of(new Client(id, r.getString(1))) : Optional.empty();
                }
            }
        } catch (SQLException e) {
            if (Objects.toString(e.getSQLState(), "").startsWith("08")) throw new UnavailableException(e);
            throw new DataException("odczyt klienta " + id, e);
        }
    }
}

static <T> T retry(int attempts, Supplier<T> work) {
    for (int n = 1; ; n++) {
        try {
            return work.get();
        } catch (UnavailableException e) {                   // tylko to, co może minąć
            if (n == attempts) throw e;
            LockSupport.parkNanos(5_000_000L * n);
        }
    }
}

record ClientService(ClientDao dao) {
    Client find(int id) {
        return retry(3, () -> dao.find(id)).orElseThrow(() -> new NotFoundException("klient " + id + " nie istnieje"));
    }
    void check(String email, int age) {
        List<String> problems = new ArrayList<>();
        if (!email.contains("@")) problems.add("e-mail bez znaku @");
        if (age < 18) problems.add("wiek poniżej 18");
        if (!problems.isEmpty()) throw new InvalidException(problems);
    }
}

static class Edge {                                          // jedno miejsce na odpowiedzi
    final List<String> log = new ArrayList<>();
    Response handle(Supplier<String> action) {
        try {
            return new Response(200, action.get());
        } catch (NotFoundException e) {
            return new Response(404, e.getMessage());
        } catch (InvalidException e) {
            return new Response(422, e.problems.toString());
        } catch (UnavailableException e) {
            log.add("503 " + e.getMessage());
            return new Response(503, "Spróbuj za chwilę");
        } catch (RuntimeException e) {
            String id = UUID.randomUUID().toString();
            log.add(id + " " + e.getMessage() + ", przyczyna: " + ((SQLException) e.getCause()).getSQLState());
            return new Response(500, "Podaj nam numer " + id);
        }
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:brzeg"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(40))");
    s.execute("INSERT INTO klienci VALUES (1, 'ola@x.pl')");
    ClientDao dao = new ClientDao(c);
    ClientService service = new ClientService(dao);
    Edge edge = new Edge();

    System.out.println(edge.handle(() -> { service.check("ola", 12); return "ok"; }));
    System.out.println(edge.handle(() -> service.find(7).email()) + ", prób " + dao.calls);
    dao.calls = 0;
    dao.failNext = 2;
    System.out.println(edge.handle(() -> service.find(1).email()) + ", prób " + dao.calls);
    dao.failNext = 99;
    System.out.println(edge.handle(() -> service.find(1).email()));
    dao.failNext = 0;
    dao.table = "kliencii";                                  // literówka programisty
    Response r = edge.handle(() -> service.find(1).email());
    String id = r.body().substring(r.body().lastIndexOf(' ') + 1);
    System.out.println(r.status() + " " + r.body().replace(id, "[numer]") + ", nazwa tabeli w odpowiedzi: " + r.body().contains("kliencii"));
    edge.log.forEach(line -> System.out.println("log: " + line.replace(id, "[numer]")));
}
// Response[status=422, body=[e-mail bez znaku @, wiek poniżej 18]]
// Response[status=404, body=klient 7 nie istnieje], prób 1
// Response[status=200, body=ola@x.pl], prób 3
// Response[status=503, body=Spróbuj za chwilę]
// 500 Podaj nam numer [numer], nazwa tabeli w odpowiedzi: false
// log: 503 baza nie odpowiada
// log: [numer] odczyt klienta 1, przyczyna: 42S02` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Baza leży, a klienci czytają „nie ma takiego konta”.** DAO łapie `SQLException` i oddaje pusty wynik.\n- **W logu jest „błąd bazy” i nic więcej.** Nowy wyjątek powstał bez przyczyny.\n- **Jeden błąd zajmuje w logu pięć miejsc.** Każda warstwa loguje i rzuca dalej. Loguj tylko na brzegu.\n- **Klient widzi nazwę tabeli.** `e.getMessage()` trafia prosto do odpowiedzi.\n- **Zajęty e-mail kończy się kodem 500.** Nikt nie przetłumaczył kodu 23505.\n- **Telefon dzwoni w nocy, bo ktoś wpisał zły numer.** Alarm jest ustawiony też na 4xx.\n- **Odmowa przychodzi po kilku sekundach.** `retry` powtarza także błędy, które same nie miną.\n- **Na H2 działa, na PostgreSQL nie.** Porównujesz pełne kody 23513 i 23506. Sprawdzaj klasę 23.' },
];
