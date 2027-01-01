// 10/19 Unit of Work: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Unit of Work to „jednostka pracy”: wszystko, co ma się udać razem. Zbudujesz klasę, która pilnuje transakcji za ciebie. Potem dodasz jej pamięć o zmienionych obiektach. Tak działa Hibernate.\n\nPo tej lekcji będziesz umieć:\n\n- napisać raz `execute` z `commit` i `rollback`,\n- wyjaśnić, czym `flush` różni się od `commit`,\n- przewidzieć, kiedy zmiana pola w Javie trafi do bazy,\n- odróżnić skutki, które `rollback` cofnie, od tych, których nie cofnie.' },
    2: { t: '1. **Prostsze:** klasa, która otwiera transakcję, wykonuje twój kod i kończy przez `commit` albo `rollback`.\n2. **Pełny wzorzec:** pamięta też, które obiekty wczytano, zmieniono, dodano i usunięto. Na końcu sama wysyła potrzebne polecenia SQL.\n\nW projektach z JDBC spotkasz pierwsze, w Hibernate drugie. Żadne nie jest nowym mechanizmem bazy: pod spodem działa ta sama transakcja na jednym połączeniu.' },
    3: { t: 'Nie biegniesz do sklepu po każdą rzecz osobno. Dopisujesz na kartkę, coś skreślasz, coś poprawiasz. Do sklepu idziesz raz, z gotową listą. Unit of Work prowadzi taką listę zmian dla bazy.\n\nRzecz dopisana i od razu skreślona nie kosztuje nic. Tak samo obiekt dodany i usunięty przed zapisem w ogóle nie trafi do bazy.' },
    4: { t: 'Usługa mówi, co zrobić. Reszta jest w jednej klasie, więc limit czasu, log albo pomiar dodasz w jednym miejscu dla całego projektu. DAO nadal dostaje gotowe połączenie i nie woła `commit`:' },
    5: { t: 'Typ `T` to wynik pracy: numer, lista, rekord. Lambda może rzucić `SQLException`, czego zwykłe `Function` nie pozwala. Zaleta lambdy: nikt nie zapomni zakończyć transakcji, bo nie ma czego zapomnieć:' },
    6: { t: 'Wyjątek z regułą, np. „za mało sztuk”, przechodzi bez opakowania. Usługa może go złapać po nazwie. Opakowany jest tylko `SQLException`, razem z przyczyną. Błąd samego `rollback` dołączamy do pierwszego, żeby go nie zasłonił:' },
    7: { t: 'Pełny Unit of Work zapamiętuje wygląd obiektu po wczytaniu. Na końcu porównuje i wysyła tylko różnice (dirty checking). Pamięta też sam obiekt pod jego numerem, więc drugie `find` oddaje to samo miejsce w pamięci (identity map):' },
    8: { t: 'Wysłanie listy zmian nazywa się `flush`. To jeszcze nie `commit`: po `flush` nadal możesz wszystko cofnąć, a inni klienci nic nie widzą. Kolejność też ma znaczenie, bo klucz obcy wymaga rodzica przed dzieckiem, a przy usuwaniu odwrotnie. Trzy zmiany jednego obiektu dadzą jeden `UPDATE`, a cofnięta zmiana żadnego:' },
    9: { t: '- Spring: `TransactionTemplate.execute(…)` to pierwsze znaczenie, gotowe.\n- Hibernate: `EntityManager` to drugie. Zmieniasz pole, a `UPDATE` pojawia się sam, bez `save`.\n- Spring: `@TransactionalEventListener` uruchamia skutki po zatwierdzeniu.\n- .NET: `DbContext` i `SaveChanges()`.\n- Rekrutacja: „co to jest dirty checking?”.' },
    10: { t: '- E-mail w lambdzie: nie cofnie się i pójdzie drugi raz przy powtórce.\n- Dwa `execute` po kolei to dwie transakcje.\n- `execute` w środku `execute` bierze drugie połączenie.\n- Opakowanie każdego wyjątku w `RuntimeException`: usługa nie odróżni odmowy od awarii.\n- `rollback` nie cofa pól w obiektach Javy. Wyrzuć je i wczytaj od nowa.\n- Oddanie `ResultSet` z lambdy: połączenie jest już zamknięte.\n- Jedna sesja na cały program: rośnie i miesza klientów.' },
    11: { t: 'Zapis się nie uda, a klient już ma potwierdzenie. Przy powtórce po konflikcie dostanie nawet dwa. To samo dotyczy zmiennych spoza lambdy: licznik zwiększony w środku nie wróci do starej wartości:' },
    12: { t: 'Najprościej za wywołaniem. Gdy skutków jest wiele, zbieraj je w środku i uruchom po zatwierdzeniu. Lista w pamięci zginie jednak razem z programem, więc ważne wiadomości zapisz jako zadania w tej samej transakcji:' },
    13: { t: 'Nazwy z tej lekcji. Pierwsze trzy wystarczą w małym projekcie z JDBC, a pozostałe pochodzą z pełnego wzorca. `flush` i `commit` to dwa osobne kroki, choć Hibernate łączy je przy końcu transakcji:' },
    14: { t: '- Dwie operacje z transakcją lub więcej: wydziel klasę z `execute`.\n- Projekt ze Springiem: użyj `@Transactional` lub `TransactionTemplate`, nie pisz własnej.\n- Wiele powiązanych obiektów do zmiany: Hibernate zamiast własnego śledzenia.\n- Zmiana tysięcy wierszy: jeden `UPDATE`, bez wczytywania obiektów.\n- Raport: zwykły SQL i małe rekordy, bez śledzenia.' },
    15: { t: 'Unit of Work zbiera zmiany, które mają sens razem, i zatwierdza je raz. Prosta wersja pilnuje transakcji. Pełna pamięta obiekty i sama układa `INSERT`, `UPDATE` i `DELETE`. Obie obejmują tylko bazę: e-maile i zmienne w Javie zostają poza nimi.' },
  },
  o: {
    13: { C: 'Wszystko, co program zrobił na jednym połączeniu', D: 'Jedna klasa DAO razem z jej tabelą' },
    14: { A: 'Blokadę każdego wczytanego wiersza', B: 'Automatyczne tworzenie tabel przy starcie' },
    15: { B: 'Tabela z numerami wszystkich encji w bazie', D: 'Zapis powiązań między tabelami' },
    16: { A: 'Sprawdzanie, czy ktoś inny zmienił wiersz', B: 'Szukanie błędnych danych przed zapisem' },
    17: { D: 'flush zapisuje na dysk, a commit do pamięci bazy' },
    18: { C: 'Zmiana trafi do bazy przy następnym odczycie' },
    19: { B: 'Gdy pole zmieniono dwa razy', C: 'Gdy zapomniano wywołać save', D: 'Gdy pole ma typ String' },
    20: { A: 'Hibernate pozwala wczytać najwyżej tysiąc', D: 'Każda encja zajmie osobne połączenie' },
    21: { A: 'Bo sesja zamyka się po każdym SELECT', C: 'Bo baza nie pozwala na długie sesje', D: 'Bo wtedy flush działa tylko raz' },
    24: { A: 'Bo klasa nie może mieć dwóch metod o tej samej nazwie', D: 'Bo void nie działa w interfejsie funkcyjnym' },
    26: { A: 'Pewność, że był rollback', B: 'Połączenie z bazą', C: 'Numer nieudanej transakcji' },
    27: { C: 'Program wykona rollback dwa razy', D: 'Usługa dostanie null zamiast wyjątku' },
    28: { D: 'Nic, i ponowić całą transakcję' },
    29: { D: 'Wyśle się przy następnym rollback' },
    30: { B: '@Async na metodzie usługi' },
    31: { B: 'DataSource.getConnection()', C: 'JdbcTemplate.query(…)', D: '@Transactional(readOnly = true)' },
    32: { A: 'Gdy metoda oddaje wynik', B: 'Gdy metoda tylko czyta dane', D: 'Gdy metoda jest publiczna' },
    34: { A: 'Commit zewnętrznej, rollback albo powtórka', B: 'Czekać, przerwać albo pominąć', C: 'Otworzyć nową, zamknąć starą albo nic nie robić' },
    35: { B: 'Pomija polecenia, które mogłyby się nie udać', C: 'Wysyła tylko ostatnie polecenie z transakcji', D: 'Zamienia INSERT na UPDATE, gdy to możliwe' },
    36: { A: 'Gdy zmieniasz jeden obiekt trzy razy', B: 'Gdy obiekt dodasz i od razu usuniesz', D: 'Gdy cofniesz zmianę przed flush' },
    37: { D: 'Zawołać commit na tej samej sesji' },
    39: { C: 'Dodać @Version do encji', D: 'Zamienić DELETE na UPDATE z NULL' },
    40: { A: 'Zostanie zapisana do bazy', D: 'Zostaje do końca programu' },
    41: { D: 'Nie, bo identity map przechowuje tylko zmienione obiekty' },
    43: { B: 'Porówna czas odczytu z czasem zapisu', D: 'Wczyta wiersz drugi raz przed UPDATE' },
    44: { A: 'Bo rekord nie może mieć numeru wiersza', B: 'Bo rekordu nie da się wczytać przez JDBC', D: 'Bo rekord porównuje się przez ==' },
    45: { D: 'Gdy operacja ma więcej niż dwa zapisy' },
    46: { A: 'Klasa, która przechowuje otwarte połączenie', B: 'Wzorzec, w którym każda tabela ma własne DAO', C: 'Transakcja obejmująca kilka baz naraz' },
    47: { B: 'JpaRepository', C: 'HikariDataSource', D: 'JdbcTemplate' },
    48: { A: 'Repozytorium zatwierdza, a Unit of Work szuka', B: 'To dwie nazwy jednej klasy' },
    49: { C: 'Kompilator go wyzeruje przed drugą próbą' },
    52: { A: 'Z przekroczenia czasu zapytania', B: 'Z braku indeksu na kluczu obcym', D: 'Z dwóch sesji zmieniających ten sam wiersz' },
    53: { A: 'Bo encji nie da się zamienić na JSON', C: 'Bo encja zawsze ma w środku hasło', D: 'Bo DTO baza zapisuje szybciej' },
    54: { A: 'Bo rollback zamyka połączenie, a commit nie', B: 'Bo SELECT bez rollback zostawia blokadę na zawsze' },
    56: { D: 'Tylko liczbę wierszy w tabeli' },
    58: { C: 'Nie sprawdzi niczego, bo execute nic nie robi' },
    60: { A: 'Bo addBatch przyjmuje najwyżej tysiąc wierszy', B: 'Bo duża transakcja zatwierdza się w częściach', D: 'Bo rollback działa tylko dla małych porcji' },
    61: { C: 'Gdy obiekt wczytano dwa razy', D: 'Gdy cena wróci do poprzedniej' },
    62: { B: 'Zmiana zniknie po wyświetleniu strony', C: 'Hibernate zgłosi wyjątek o braku save' },
    63: { B: 'Encje są od razu odłączone', C: 'Zapytania czytają niezatwierdzone dane', D: 'Identity map przestaje działać' },
    65: { A: 'Żeby baza zapisała je w dobrej kolejności', D: 'Żeby pominąć obiekty bez zmian' },
    67: { B: 'Zawsze trzeba go ustawić ręcznie przed zapisem', C: 'Pojawia się dopiero po ponownym wczytaniu', D: 'Zostaje null aż do commit' },
    69: { C: 'Tyle, ile usług woła kontroler', D: 'Tyle, ile obiektów zmieniono' },
    70: { A: 'Encje są odłączone przed wyświetleniem', B: 'Każde zapytanie wykonuje się dwa razy', C: 'Transakcja zatwierdza się dopiero u klienta' },
    72: { D: 'Sprawdzić, że wyjątek dotarł do testu' },
    73: { A: 'Zostawić, bo działają', D: 'Wołać je z wnętrza execute' },
    74: { A: 'Dodać osobną metodę dla każdego zestawu', C: 'Skopiować klasę dla każdej usługi' },
    75: { C: 'Przenieść wszystkie zapisy do jednego DAO' },
    76: { B: 'Że trzeba dopisać throws SQLException', D: 'Że Work nie jest interfejsem funkcyjnym' },
    78: { C: 'setAutoCommit(true) i kolejny zapis' },
    82: { A: 'Po każdej zmianie pola', B: 'Po każdym wywołaniu find', C: 'Gdy zmienionych obiektów jest więcej niż pięć' },
    86: { A: 'Bo połączenia nie da się trzymać w polu', B: 'Bo lambda działa szybciej niż metoda', C: 'Bo end nie mogłoby zwrócić wyniku' },
    87: { D: 'Dependency injection' },
    90: { A: 'Pula zamknie takie połączenie', B: 'Zmiana zadziała dopiero w następnej transakcji', C: 'Zmiana dotyczy wszystkich połączeń puli' },
    91: { C: 'Sesja ze śledzeniem wszystkich obiektów', D: 'Osobne połączenie w każdym DAO' },
    92: { D: 'Gdy obiekt edytuje kilka metod usługi' },
    95: { D: 'Czekanie dalej, bo praca już się zaczęła' },
    96: { A: 'Bo commit z dwóch klas zatwierdza podwójnie', B: 'Bo sterownik pozwala na commit tylko jednej klasie', D: 'Bo wtedy rollback nie jest potrzebny' },
    98: { A: 'Zbyt dużo commit w logu', B: 'Wyjątek o braku połączeń zaraz po starcie', C: 'Ten sam SELECT wysyłany wiele razy' },
  },
  w: {
    1: 'Najpierw rusza lambda i dopisuje „zapis”, a commit jest dopiero po jej udanym końcu. Dlatego w środku lambdy nic nie jest jeszcze zatwierdzone. rollback pojawiłby się tylko po wyjątku.',
    2: 'Wyjątek omija linię z commit i trafia do catch, gdzie dopisuje się rollback. Potem leci dalej do wołającego, który wypisuje log. Bez throw e wołający uznałby, że wszystko się udało.',
    3: 'Każde wywołanie to osobna jednostka z własnym commit, więc awaria drugiej nie cofnie pierwszej. Wspólną dostaniesz, gdy oba kroki będą w jednej lambdzie.',
    4: 'Kompilator ustala T osobno dla każdego wywołania: raz Integer, raz String. Dzięki temu jedna metoda execute wystarcza dla wszystkich prac i nie trzeba nic rzutować.',
    5: 'Towar 1 wczytano raz, a drugi raz wzięto z mapy. Towar 2 wymagał osobnego zapytania, razem 2. Tak działa identity map: ten sam numer to ten sam obiekt i jedno zapytanie.',
    6: 'Cena wróciła do początkowej, więc nie ma różnicy i nie ma czego wysyłać. Liczy się stan na końcu, a nie liczba zmian po drodze. Tak pracuje dirty checking.',
    7: 'Zmieniła się tylko tablica w Javie, a SELECT pyta bazę, która nic o tym nie wie. Dopiero UPDATE ją wyśle. Hibernate robi to za ciebie, ale też dopiero przy flush.',
    8: 'rollback cofa bazę do 20, ale nie dotyka zmiennych w Javie, więc obiekt nadal ma 99. Taki obiekt trzeba wyrzucić i wczytać od nowa, bo następny zapis wysłałby złą cenę.',
    9: 'Dodanie Runnable do listy niczego jeszcze nie uruchamia, tylko zapamiętuje pracę. Robi to dopiero pętla na końcu, już po commit. Po rollback listę wystarczy wyrzucić.',
    10: 'Po opakowaniu to już RuntimeException, a IllegalStateException siedzi w przyczynie, więc pierwszy catch nie pasuje. Zwykła odmowa wygląda jak awaria. Wyjątków z regułami lepiej nie opakowywać.',
    11: 'rollback(before) cofnął tylko to, co było po savepoincie. Pierwszy zapis należy do reszty jednostki pracy i został zatwierdzony. Tak robi się kroki, które mogą się nie udać, np. gratis.',
    12: 'Zwykły klucz obcy sprawdza się od razu, a towaru 7 jeszcze nie ma, więc baza odmawia. Kolejności sama nie zmieni. Dlatego Unit of Work układa polecenia: najpierw rodzice.',
    13: 'Np. zamówienie, jego pozycje i stan magazynu. Granicę wyznacza sens zadania, a nie liczba poleceń, tabel czy połączeń. Jedno polecenie też może być całą jednostką.',
    14: 'Dzięki niej sam ustala, jakie INSERT, UPDATE i DELETE wysłać, i łączy kilka zmian w jedną. Transakcja pod spodem jest ta sama. Wierszy nie blokuje, dopóki nie wyśle zmian.',
    15: 'W jednej sesji ten sam wiersz to zawsze ten sam obiekt, więc nie powstaną dwie sprzeczne wersje. Zmiana w jednym miejscu kodu jest widoczna w drugim. To mapa w pamięci, a nie tabela.',
    16: 'Różnica oznacza UPDATE, a bez różnicy nic nie zostanie wysłane. „Brudny” znaczy tu tylko „zmieniony”. Czy ktoś inny zmienił wiersz, sprawdza osobny mechanizm: numer wersji.',
    17: 'Po flush nadal możesz zrobić rollback, a inni nie widzą jeszcze zmian. commit jest ostateczny. W Hibernate commit sam wykonuje flush, dlatego łatwo pomylić te dwa kroki.',
    18: 'Encja jest zarządzana, więc dirty checking znajdzie różnicę przy końcu transakcji. save nie jest tu potrzebne. To częste zaskoczenie, gdy zmieniasz pole „tylko do wyświetlenia”.',
    19: 'Odłączonego obiektu nikt już nie śledzi, więc nie ma kto porównać. Trzeba go wczytać w nowej transakcji i zmienić albo użyć merge. Brak save przy zarządzanej encji niczego nie zmienia.',
    20: 'Sesja trzyma obiekt i jego kopię do porównania, a przy flush sprawdza wszystkie. Pracuj porcjami: flush i clear co kilkaset sztuk. Dla prostych zmian użyj jednego UPDATE.',
    21: 'Obiekty nigdy z niej nie znikają, a zapamiętane wartości się starzeją, bo sesja nie pyta bazy ponownie. Ma żyć tyle, co jedna prośba lub transakcja. Nie jest też przeznaczona dla wielu wątków.',
    22: 'Nie ma w niej stanu, który się zmienia, a każde wywołanie ma własne zmienne lokalne. Pole Connection zepsułoby to od razu: dwa wątki trafiłyby do jednej transakcji.',
    23: 'Metoda apply nie ma throws, więc lambda z SQLException się nie skompiluje. Z Function każda musiałaby mieć własny try i catch, a wtedy łatwo połknąć błąd i zatwierdzić połowę pracy.',
    24: 'Dla lambdy x -> foo(x) pasują oba interfejsy i javac zgłasza „reference to execute is ambiguous”. Java pozwala na dwie metody o tej samej nazwie, ale nie zawsze umie wybrać. Osobna nazwa to rozwiązuje.',
    25: 'Wyjątek omija catch i leci dalej, a połączenie zamyka się z otwartą transakcją. H2 cofnęło wtedy zapis, ale Oracle potrafi zatwierdzić. Cofaj po każdym wyjątku, najprościej przez catch (Throwable).',
    26: 'Usługa nie napisze catch (OutOfStockException e), bo dostaje zawsze ten sam typ. Musiałaby zaglądać do getCause(). Przepuszczaj własne wyjątki bez zmian, a opakowuj tylko SQLException.',
    27: 'Zostaje sam tekst, a kod SQLState i ślad wywołań przepadły, więc nie wiadomo, co zawiodło. Zawsze podawaj wyjątek jako drugi argument: new DataException("…", e).',
    28: 'Zamówienie jest zatwierdzone, więc to prawda. Komunikat o błędzie skłoniłby do drugiego zakupu i drugiej płatności. Wiadomość wyślij ponownie, a commit i tak już się nie cofnie.',
    29: 'Lista zniknęła razem z pamięcią programu, a baza nic o e-mailu nie wie. Ważne wiadomości zapisuj w tabeli zadań w tej samej transakcji. To wzorzec outbox.',
    30: 'Domyślnie uruchamia się w fazie AFTER_COMMIT, więc po rollback w ogóle nie ruszy. @Async przenosi pracę do innego wątku, ale nie czeka na zatwierdzenie.',
    31: 'Podajesz pracę jako lambdę, a Spring otwiera transakcję i kończy ją za ciebie. Przydaje się, gdy ma objąć tylko część metody. Samo getConnection() żadnej transakcji nie zaczyna.',
    32: 'Granica jest widoczna w kodzie, a nie na całej metodzie, więc wolna praca nie trzyma połączenia. Nie ma też kłopotu z wywołaniem przez this, które omija adnotację.',
    33: 'Klasa zawsze otwiera nowe połączenie, więc wewnętrzna praca zatwierdzi się osobno. W naszej próbie po cofnięciu zewnętrznej jej wiersz został. Przekaż connection dalej albo zgłaszaj błąd.',
    34: 'Każda z nich jest jawna i da się ją opisać. Najgorsza jest czwarta, cicha: druga transakcja, o której nikt nie wie. Spring domyślnie wybiera pierwszą, czyli dołączenie.',
    35: 'Czeka do końca, więc widzi tylko ostateczny stan obiektu. Obiekt dodany i od razu usunięty w ogóle nie trafi do bazy. Ręczne DAO wysłałoby trzy UPDATE, każdy z podróżą przez sieć.',
    36: 'Każdy towar trzeba wczytać, a potem wysłać dla niego osobny UPDATE: razem dwa tysiące kroków. Jedno polecenie UPDATE towary SET cena = … załatwi to od razu, bez wczytywania.',
    37: 'Sesja nie wie o poleceniu, które ją ominęło, i dalej oddaje zapamiętane obiekty. Gorzej: może nimi nadpisać nowe ceny. W Spring Data służy do tego clearAutomatically = true.',
    38: 'Dziecko wskazuje na rodzica, więc rodzic musi już być przy INSERT i jeszcze być przy DELETE. Inaczej baza odrzuci polecenie, choć na końcu wszystko by się zgadzało.',
    39: 'Hibernate ma własną kolejność: INSERT, UPDATE, a DELETE na końcu, bez względu na kod. Nowa wartość trafia więc na starą i UNIQUE odmawia. flush wymusza wysłanie DELETE wcześniej.',
    40: 'Sesja żyje tyle co transakcja, więc następna prośba zaczyna z czystą mapą i świeżymi danymi. Dzięki temu nikt nie zobaczy cudzych obiektów, a pamięć się nie zapełnia.',
    41: 'Wspólny cache wymaga zasad odświeżania, bo żyje długo i widzą go wszyscy. Mapa sesji znika po transakcji i nie ma tego kłopotu. Trzyma też obiekty, których nikt nie zmienił.',
    42: 'Sesja znalazła obiekt w swojej mapie i nie pytała bazy ponownie. Konflikt wyjdzie dopiero przy zapisie, jeśli jest numer wersji. Hibernate ma do odświeżania refresh().',
    43: 'Warunek WHERE wersja = ? nie pasuje, gdy ktoś zapisał wcześniej, więc 0 znaczy konflikt. W Hibernate wystarczy pole z @Version, a kłopot zgłasza OptimisticLockException. Sama baza nie zaprotestuje.',
    44: 'Zmiana oznacza nowy obiekt, a sesja śledzi stary i nic nie zauważy. Do prostych DAO i DTO rekordy są świetne, a encje Hibernate to zwykłe klasy z polami, które da się zmienić.',
    45: 'Gotowe rozwiązanie obsługuje zagnieżdżenia, limity czasu i zdarzenia po commit, a zna je każdy w zespole. Własne trzeba testować i tłumaczyć. Bez Springa mała klasa z execute ma sens.',
    46: 'Mówisz, po co jest, a nie z czego się składa. Dodaj przykład: EntityManager w Hibernate, z identity map i dirty checking. Klasa DAO na tabelę to zupełnie inny wzorzec.',
    47: 'Pamięta encje, wykrywa zmiany i wysyła je przy flush. JpaRepository tylko korzysta z niego, a JdbcTemplate wysyła SQL od razu i żadnych obiektów nie śledzi.',
    48: 'Repozytorium nie wie, czy to już koniec pracy, więc nie woła commit. Kilka repozytoriów pracuje w jednej jednostce i zatwierdzają się razem. Unit of Work służy właśnie do zapisu.',
    49: 'Transakcja nie obejmuje zmiennych Javy, więc rollback licznika nie ruszy: w naszej próbie wyszło 2. Niech lambda oddaje wynik zamiast zmieniać coś obok siebie.',
    50: 'Wtedy rollback cofa wszystkie jej skutki i druga próba zaczyna od zera. E-mail poszedłby dwa razy, a lista miałaby podwójne wpisy. Zapamiętane połączenie byłoby już zamknięte.',
    51: 'ResultSet czyta z bazy dopiero przy next(), a połączenie zamyka się zaraz po commit. Kompilator nic nie powie. Zamień wiersze na listę obiektów w środku lambdy.',
    52: 'Powiązanie było odłożone na później, a później nie ma już sesji, która mogłaby zapytać bazę. Pobierz potrzebne dane w transakcji, np. przez JOIN FETCH albo zapytanie wprost do DTO.',
    53: 'Odczyt pola przy tworzeniu JSON może wysłać kolejne zapytania, a zmiana pola zapisać się w bazie. DTO to zwykłe, skończone dane. Widać też od razu, co wychodzi na zewnątrz.',
    54: 'Odczyt nie ma czego zatwierdzać, więc rollback nic nie traci, a pomyłkowy UPDATE zniknie. Dodatkowo ustaw setReadOnly(true). PostgreSQL odrzuci wtedy zapis od razu.',
    55: 'H2 przepuści zapis, a PostgreSQL odrzuci, więc wszystko zależy od bazy. Dokumentacja JDBC mówi o wskazówce dla sterownika. Mocniejsza ochrona to osobne konto tylko z prawem SELECT.',
    56: 'Nazwa, np. „złożenie zamówienia”, mówi więcej niż sam numer transakcji, a czas pokaże te, które trzymają blokady. Haseł i zawartości tabel w logu nie zapisuj.',
    57: 'Z DataSource ktoś w końcu otworzy połączenie sam i ominie transakcję, tak jak w poprzedniej lekcji. Im mniej sposobów na zrobienie tego samego, tym mniej pomyłek.',
    58: 'Atrapa uruchamia lambdę i podaje cokolwiek zamiast połączenia, więc reguły naprawdę się wykonają. SQL i rollback istnieją tylko w bazie. Dołóż kilka testów z prawdziwą.',
    59: 'Jedno execute to jedna transakcja, więc zły wiersz cofa wszystkie. Możesz potem powtórzyć porcję po jednym wierszu, żeby znaleźć winny, a dobre zapisać.',
    60: 'Zysk z większej porcji szybko maleje, a koszt awarii rośnie. Zwykle dobrze sprawdza się od kilkuset do kilku tysięcy wierszy. Zmierz na swoich danych, bo zależy to od szerokości wiersza i sieci.',
    61: 'Oba teksty będą równe, choć nowe pole się różni, więc UPDATE nie pójdzie i nikt się nie dowie. Hibernate porównuje wszystkie kolumny z opisu encji, więc tego kłopotu nie ma.',
    62: 'Śledzenie nie zna twoich zamiarów: widzi inną wartość pola i wysyła UPDATE. Klient nazwie się nagle „ANNA K.” we wszystkich raportach. Zmieniaj kopię albo DTO.',
    63: 'Hibernate nie porównuje obiektów na końcu, więc jest mniej pracy przy dużych odczytach. Chroni też przed przypadkowym UPDATE. Encje nadal są w sesji i identity map działa.',
    64: 'Tekst polecenia jest zawsze taki sam, więc baza i sterownik mogą go użyć ponownie. Która kolumna się zmieniła, Hibernate wie. Adnotacja @DynamicUpdate ogranicza je do zmienionych.',
    65: 'Polecenia idą w jednej paczce, więc jest mniej podróży przez sieć. Transakcja zostaje jedna, a wierszy tyle samo. W Hibernate włącza to hibernate.jdbc.batch_size.',
    66: 'Numer nadaje baza dopiero przy INSERT, a obiekt w sesji musi mieć go od razu. Użyj SEQUENCE z allocationSize: numery są znane wcześniej, więc INSERT mogą iść razem.',
    67: 'Dzięki temu dzieci mogą dostać numer rodzica w kolejnych poleceniach tej samej transakcji. Pod spodem działa getGeneratedKeys albo sekwencja. Po rollback numer w obiekcie zostaje, choć wiersza nie ma.',
    68: 'Lista zmian w pamięci to tylko plan. Awaria w połowie flush bez transakcji zostawiłaby połowę zmian w bazie. Dlatego Hibernate wymaga transakcji do zapisu.',
    69: 'Prośba to zwykle jedno zadanie, więc jedna transakcja, a dziennik prób czasem osobna. Jeśli potrzebujesz pięciu, sprawdź, co się stanie po awarii między nimi.',
    70: 'Strona może wtedy dociągać dane, ale każde sięgnięcie w widoku to nowe zapytanie, którego nikt nie planował. Wielu wyłącza to przez spring.jpa.open-in-view=false i pobiera dane w usłudze.',
    71: 'Może tak ma być, np. przy imporcie niezależnych wierszy. Jeśli zmiany mają sens tylko razem, pętla powinna być w środku lambdy. Do tego 500 commit trwa dużo dłużej niż jeden.',
    72: 'Nowe połączenie widzi tylko zatwierdzone dane, więc zero wierszy dowodzi rollbacku. Sam wyjątek w teście nic nie mówi o bazie. Policz też po awarii w każdym kolejnym kroku.',
    73: 'Dwa sposoby w jednym projekcie to okazja do pomyłki przy każdej zmianie. Wołanie starych metod z wnętrza execute byłoby najgorsze: ich commit zatwierdziłby połowę twojej pracy.',
    74: 'Większość wywołań poda wtedy tylko pracę, a wyjątki nazwą to, co zmieniają. Spring robi tak w TransactionDefinition. Osobna metoda na każdy zestaw szybko się mnoży.',
    75: 'Granica transakcji i lista kroków powinny mieścić się na ekranie, bo wtedy widać e-mail wciśnięty w środek. Osobne execute rozbiłyby jedną operację na 80 transakcji.',
    76: 'Work<T> ma oddać wynik, a blok w klamrach bez return nic nie oddaje, więc lambda nie pasuje do interfejsu. Dodaj return albo użyj wersji bez wyniku, tu run(…).',
    77: 'Lambda może oddać null, bo T to typ obiektowy. Dopiero rozpakowanie do int woła intValue() na null i rzuca wyjątek. Dla „może nie być” oddawaj Optional.',
    78: 'Po commit nie rób w tym bloku nic, co może rzucić wyjątek. Trafiłby do catch, a wołający pomyślałby, że praca się nie udała, choć dane są zapisane.',
    79: 'rollback nic już nie cofnie, a klient dostanie błąd mimo udanego zakupu i spróbuje drugi raz. Uruchamiaj je poza tym blokiem i obsłuż ich błędy osobno.',
    80: 'Transakcja należy do jednego połączenia, a ono prowadzi do jednej bazy. Dla dwóch użyj outbox albo kroków odwrotnych. XA istnieje, ale jest rzadko wybierane, bo jest wolne i kłopotliwe.',
    81: 'commit w JDBC zatwierdza tylko to, co wysłano, a obiekt czekał na liście w pamięci. We własnej sesji flush musi być przed commit. Hibernate robi to sam, stąd złudzenie.',
    82: 'Dzięki temu zapytanie widzi twoje niewysłane zmiany. Zwykłe find po numerze bierze obiekt z mapy, więc go nie wymaga. Nie dotyczy to też zwykłego JDBC obok.',
    83: 'Hibernate musiał wysłać zmianę, żeby wyszukiwanie ją uwzględniło. To normalne. Dziwne byłoby wyszukiwanie, które nie widzi twojej zmiany. Zmiana nadal nie jest zatwierdzona.',
    84: 'Tak wygląda encja po powrocie z usługi: ma numer, więc wiersz istnieje, ale sesja już się skończyła. Zmiany w niej nie zapiszą się same. Nowy obiekt nie ma jeszcze numeru.',
    85: 'merge kopiuje wszystkie pola, także te, których formularz nie miał albo które ktoś dopisał ręcznie. Wczytaj encję i zmień tylko dozwolone pola. Dodaj wersję, by wykryć konflikt.',
    86: 'Przy begin i end wystarczy jeden return albo wyjątek w środku, żeby pominąć zakończenie. Lambda oddaje sterowanie klasie, a ta kończy zawsze. To samo daje try z zasobem.',
    87: 'Stałe kroki są dookoła, a zmienna część w środku. Podobnie działa synchronized albo szablony w Springu: JdbcTemplate i TransactionTemplate.',
    88: 'Dopiero wtedy rollback się wykonał, a nowa transakcja widzi zatwierdzony stan. W tej samej lambdzie widać własne, jeszcze niecofnięte zmiany. Czynność po commit w ogóle nie ruszy.',
    89: 'Brak towaru to codzienność i nikt nie musi wstawać w nocy. Alarm przy każdej odmowie szybko nauczy zespół ignorować alarmy. rollback nie rozróżnia tych przypadków, a typ wyjątku tak.',
    90: 'Następny użytkownik dostałby połączenie z cudzym ustawieniem. HikariCP przywraca izolację, autocommit i readOnly, bo widzi wywołania metod. Poleceń SET w SQL już nie.',
    91: 'Około piętnastu linii załatwia commit, rollback i zamykanie w całym projekcie. Śledzenie obiektów dodawaj dopiero wtedy, gdy naprawdę go potrzebujesz, a zwykle wygodniej wziąć Hibernate.',
    92: 'UPDATE … SET cena = ? jest krótsze, czytelne i nie wymaga odczytu. Śledzenie zarabia na siebie, gdy nie wiadomo z góry, co się zmieni, i gdy obiektów jest wiele, a powiązań dużo.',
    93: 'Sesja z lekcji zna tylko to, co jej zgłosisz, a zwykła lista to nie jej sprawa. W Hibernate dla kolekcji dzieci służy do tego orphanRemoval = true.',
    94: 'Unit of Work sam doda je do listy zmian, w dobrej kolejności: rodzic, potem dzieci. Z kaskadą REMOVE uważaj, bo kasuje cały łańcuch, czasem także to, co wspólne.',
    95: 'Lepiej szybko odmówić niż trzymać blokady i połączenie, gdy inni czekają. Zatwierdzenie tego, co zdążyło, zostawiłoby połowę operacji, czyli dokładnie to, przed czym chroni transakcja.',
    96: 'Limit czasu, log i czynności po commit dodasz raz. Gdy commit jest w trzydziestu metodach, trzydzieści razy można o czymś zapomnieć. Testów rollback i tak potrzebujesz.',
    97: 'flush wysyła dane do bazy, ale bez commit nikt inny ich nie zobaczy, a rollback je cofnął. Dopiero READ UNCOMMITTED w niektórych bazach pozwala podejrzeć takie zmiany.',
    98: 'Sesja zbiera obiekty i nie pyta o nie ponownie, stąd oba objawy naraz. Skróć ją do jednej transakcji, a w długich zadaniach czyść co porcję.',
    99: 'Do odczytu wielu danych nie potrzebujesz śledzenia, bo nic się nie zmieni. Przy edycji oszczędza ono ręcznej pracy. Tysiące encji w raporcie to pamięć i czas bez zysku.',
    100: 'Prosta wersja to jedna metoda execute, którą napiszesz sam. Pełna śledzi też obiekty, jak w Hibernate. E-maili nie cofnie żadna, bo nie należą do bazy.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: mała sesja, która pamięta obiekty', t: 'Budujemy maleńką wersję tego, co robi Hibernate. Sesja wypisuje każde polecenie SQL, więc widać, kiedy naprawdę rozmawia z bazą.\n\n1. **Pierwsze `find(1)`** wysyła `SELECT`. Sesja zapamiętuje obiekt oraz kopię jego pól.\n2. **Drugie `find(1)`** nie wysyła nic. Dostajesz ten sam obiekt.\n3. **Zmiany pól** to zwykła Java. Cena idzie na 25, potem na 27, a baza milczy.\n4. **Lampa** dostaje nową cenę i zaraz starą. Przy porównaniu nic się nie różni.\n5. **Koc** dodajemy, a **krzesło** dodajemy i od razu usuwamy.\n6. **`flush`** wysyła tylko dwa polecenia: jeden `UPDATE` z ostatnią ceną i jeden `INSERT`.\n7. **`rollback`** cofa bazę, ale nie Javę. W bazie jest 20, a w obiekcie nadal 27. Takiej sesji nie wolno dalej używać.\n\nW Hibernate nie ma wywołania `save` przy zmianie ceny. Teraz wiesz, skąd bierze się ten `UPDATE`.', k: String.raw`import java.sql.*;

static class Product {
    final int id;
    String name;
    int price;
    Product(int id, String name, int price) { this.id = id; this.name = name; this.price = price; }
    List<Object> fields() { return List.of(name, price); }
}

static class Session {
    private final Connection c;
    private final Map<Integer, Product> known = new LinkedHashMap<>();       // identity map
    private final Map<Integer, List<Object>> copies = new HashMap<>();       // pola po wczytaniu
    private final Map<Integer, Product> added = new LinkedHashMap<>();
    private final Map<Integer, Product> removed = new LinkedHashMap<>();
    Session(Connection c) { this.c = c; }

    Product find(int id) throws SQLException {
        if (known.containsKey(id)) return known.get(id);
        System.out.println("  SELECT " + id);
        try (PreparedStatement p = c.prepareStatement("SELECT nazwa, cena FROM towary WHERE id = ?")) {
            p.setInt(1, id);
            try (ResultSet r = p.executeQuery()) {
                if (!r.next()) return null;
                Product product = new Product(id, r.getString(1), r.getInt(2));
                known.put(id, product);
                copies.put(id, product.fields());
                return product;
            }
        }
    }
    void add(Product p) { added.put(p.id, p); }
    void remove(Product p) { if (added.remove(p.id) == null) removed.put(p.id, p); }

    void flush() throws SQLException {
        for (Product p : added.values()) {
            run("INSERT INTO towary VALUES (?, ?, ?)", p.id, p.name, p.price);
            known.put(p.id, p);
            copies.put(p.id, p.fields());
        }
        for (Product p : known.values()) {
            if (removed.containsKey(p.id) || p.fields().equals(copies.get(p.id))) continue;   // bez zmian
            run("UPDATE towary SET nazwa = ?, cena = ? WHERE id = ?", p.name, p.price, p.id);
            copies.put(p.id, p.fields());
        }
        for (Product p : removed.values()) {
            run("DELETE FROM towary WHERE id = ?", p.id);
            known.remove(p.id);
        }
        added.clear();
        removed.clear();
    }
    private void run(String sql, Object... values) throws SQLException {
        System.out.println("  " + sql.substring(0, 6) + " " + Arrays.toString(values));
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            p.executeUpdate();
        }
    }
}

static String baza(String url) throws SQLException {
    try (Connection c = DriverManager.getConnection(url); Statement s = c.createStatement();
         ResultSet r = s.executeQuery("SELECT nazwa || ' ' || cena FROM towary ORDER BY id")) {
        List<String> rows = new ArrayList<>();
        while (r.next()) rows.add(r.getString(1));
        return rows.toString();
    }
}

String url = "jdbc:h2:mem:sesja;DB_CLOSE_DELAY=-1";
try (Connection c = DriverManager.getConnection(url); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT)");
    s.execute("INSERT INTO towary VALUES (1, 'kubek', 20), (2, 'lampa', 90)");
}
for (boolean zatwierdz : new boolean[] {false, true}) {
    try (Connection c = DriverManager.getConnection(url)) {
        c.setAutoCommit(false);
        Session session = new Session(c);
        Product mug = session.find(1);
        System.out.println("ten sam obiekt: " + (mug == session.find(1)));
        mug.price = 25;
        mug.price = 27;
        Product lamp = session.find(2);
        lamp.price = 95;
        lamp.price = 90;
        session.add(new Product(3, "koc", 60));
        Product chair = new Product(4, "krzesło", 150);
        session.add(chair);
        session.remove(chair);
        System.out.println("flush:");
        session.flush();
        System.out.println("inni widzą: " + baza(url));
        if (zatwierdz) c.commit(); else c.rollback();
        System.out.println((zatwierdz ? "commit" : "rollback") + ": w bazie " + baza(url) + ", w Javie " + mug.price);
    }
}
//   SELECT 1
// ten sam obiekt: true
//   SELECT 2
// flush:
//   INSERT [3, koc, 60]
//   UPDATE [kubek, 27, 1]
// inni widzą: [kubek 20, lampa 90]
// rollback: w bazie [kubek 20, lampa 90], w Javie 27
//   SELECT 1
// ten sam obiekt: true
//   SELECT 2
// flush:
//   INSERT [3, koc, 60]
//   UPDATE [kubek, 27, 1]
// inni widzą: [kubek 20, lampa 90]
// commit: w bazie [kubek 27, lampa 90, koc 60], w Javie 27`,
    grafika: { plik: 'co-cofnie', svg: ['tabele', { title: 'Co cofnie rollback', alt: 'Tabela sześciu skutków w jednostce pracy. Rollback cofa nowy wiersz i zmieniony wiersz. Nie cofa numeru z licznika bazy, pola obiektu w Javie, zmiennej spoza lambdy ani wysłanego e-maila.', note: 'Rollback zna tylko wiersze w bazie. O resztę musisz zadbać sam.', tables: [{ name: 'Skutek w środku execute', cols: ['skutek', 'po rollback', 'co zrobić'], rows: [['nowy wiersz', 'znika', 'nic'], ['zmieniony wiersz', 'stara wartość', 'nic'], ['numer z licznika bazy', 'przepada, jest dziura', 'nie licz na ciągłość'], ['pole obiektu w Javie', 'zostaje nowe', 'wczytaj od nowa'], ['licznik spoza lambdy', 'zostaje zwiększony', 'licz po commit'], ['e-mail', 'już wysłany', 'wyślij po commit']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'host', '3,1': 'no', '4,1': 'no', '5,1': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: gotowa klasa UnitOfWork', t: 'Klasa, którą można wziąć do małego projektu z JDBC. Praca dostaje obiekt `Tx`: połączenie i listę rzeczy do zrobienia po zatwierdzeniu.\n\n1. **Reguła sklepu przechodzi bez opakowania.** Usługa łapie `OutOfStockException` po nazwie. Błąd bazy jest opakowany, a pierwotny kod zostaje w przyczynie.\n2. **`afterCommit`.** E-mail czeka na liście. Po wycofaniu lista przepada i nikt nic nie dostaje.\n3. **`executeWithRetry`.** Pierwsza próba kończy się konfliktem, druga się udaje. Wiadomość wychodzi raz. Licznik spoza lambdy pokazuje 2, bo `rollback` o nim nie wie.\n4. **`execute` w `execute`.** Wewnętrzna praca ma drugie połączenie i nie widzi zapisu z zewnętrznej.\n5. **Wiele wątków.** Osiem wątków po 25 dopisań daje równo 200. Każde wywołanie ma własne połączenie, więc jedna klasa obsługuje wszystkich.\n\nW projekcie ze Springiem to samo daje `TransactionTemplate`. Zasady z punktów 2–4 obowiązują tam tak samo.', k: String.raw`import java.sql.*;

static class DataException extends RuntimeException {
    DataException(SQLException cause) { super("błąd bazy", cause); }
}
static class OutOfStockException extends RuntimeException { }
static class ConflictException extends RuntimeException { }

record Tx(Connection connection, List<Runnable> actions) {
    void afterCommit(Runnable action) { actions.add(action); }
    int run(String sql, Object... values) throws SQLException {
        try (PreparedStatement p = connection.prepareStatement(sql)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            return p.executeUpdate();
        }
    }
    int number(String sql) throws SQLException {
        try (Statement s = connection.createStatement(); ResultSet r = s.executeQuery(sql)) { r.next(); return r.getInt(1); }
    }
}
interface Work<T> { T run(Tx tx) throws SQLException; }

static class UnitOfWork {
    private final String url;
    UnitOfWork(String url) { this.url = url; }

    <T> T execute(Work<T> work) {
        List<Runnable> actions = new ArrayList<>();
        T result;
        try (Connection c = DriverManager.getConnection(url)) {
            c.setAutoCommit(false);
            try {
                result = work.run(new Tx(c, actions));
                c.commit();
            } catch (Throwable error) {
                try { c.rollback(); } catch (SQLException e) { error.addSuppressed(e); }
                throw error;
            }
        } catch (SQLException e) {
            throw new DataException(e);
        }
        actions.forEach(Runnable::run);                      // dopiero teraz, po oddaniu połączenia
        return result;
    }

    <T> T executeWithRetry(int attempts, Work<T> work) {
        for (int n = 1; ; n++) {
            try {
                return execute(work);
            } catch (ConflictException e) {
                if (n == attempts) throw e;
                LockSupport.parkNanos(10_000_000L * n);
            }
        }
    }
}

UnitOfWork unit = new UnitOfWork("jdbc:h2:mem:jednostka;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=10000");
unit.execute(tx -> tx.run("CREATE TABLE zamowienia (id INT PRIMARY KEY)"));
unit.execute(tx -> tx.run("CREATE TABLE licznik (ile INT)"));
unit.execute(tx -> tx.run("INSERT INTO licznik VALUES (0)"));
List<String> poczta = new ArrayList<>();

try {
    unit.execute(tx -> {
        tx.run("INSERT INTO zamowienia VALUES (1)");
        tx.afterCommit(() -> poczta.add("zamówienie 1"));
        throw new OutOfStockException();
    });
} catch (OutOfStockException e) {
    System.out.println("reguła: " + e.getClass().getSimpleName() + ", zamówień " + unit.execute(tx -> tx.number("SELECT COUNT(*) FROM zamowienia")) + ", poczta " + poczta);
}

unit.execute(tx -> tx.run("INSERT INTO zamowienia VALUES (2)"));
try {
    unit.execute(tx -> tx.run("INSERT INTO zamowienia VALUES (2)"));
} catch (DataException e) {
    System.out.println("baza: " + e.getMessage() + ", kod w przyczynie " + ((SQLException) e.getCause()).getSQLState());
}

AtomicInteger proby = new AtomicInteger();
int id = unit.executeWithRetry(3, tx -> {
    int n = proby.incrementAndGet();
    tx.run("INSERT INTO zamowienia VALUES (3)");
    tx.afterCommit(() -> poczta.add("zamówienie 3"));
    if (n == 1) throw new ConflictException();
    return 3;
});
System.out.println("powtórka: numer " + id + ", licznik prób " + proby + ", poczta " + poczta);

String widok = unit.execute(tx -> {
    tx.run("INSERT INTO zamowienia VALUES (4)");
    int wewnatrz = unit.execute(inner -> inner.number("SELECT COUNT(*) FROM zamowienia"));
    return "zewnętrzna widzi " + tx.number("SELECT COUNT(*) FROM zamowienia") + ", wewnętrzna " + wewnatrz;
});
System.out.println("execute w execute: " + widok);

try (ExecutorService threads = Executors.newFixedThreadPool(8)) {
    for (int i = 0; i < 200; i++) threads.submit(() -> unit.execute(tx -> tx.run("UPDATE licznik SET ile = ile + 1")));
}
System.out.println("200 wywołań z 8 wątków: " + unit.execute(tx -> tx.number("SELECT ile FROM licznik")));
// reguła: OutOfStockException, zamówień 0, poczta []
// baza: błąd bazy, kod w przyczynie 23505
// powtórka: numer 3, licznik prób 2, poczta [zamówienie 3]
// execute w execute: zewnętrzna widzi 3, wewnętrzna 2
// 200 wywołań z 8 wątków: 200` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Klient dostał dwa takie same e-maile.** Wysyłka jest w lambdzie, a praca została powtórzona.\n- **W bazie jest stara cena, a na ekranie nowa.** Po `rollback` dalej używasz tych samych obiektów.\n- **Wewnętrzna praca nie widzi zapisu z zewnętrznej.** `execute` w środku `execute` ma drugie połączenie. Przekaż `Tx`.\n- **Usługa łapie `RuntimeException` i zgaduje.** Klasa opakowuje też reguły sklepu. Opakuj tylko `SQLException`.\n- **W logu jest błąd `rollback`, a prawdziwej przyczyny brak.** Dodaj go przez `addSuppressed`.\n- **Hibernate wysyła `UPDATE`, którego nikt nie pisał.** Ktoś zmienił pole wczytanego obiektu.\n- **Zmiana pola nie trafia do bazy.** Obiekt pochodzi z innej, zamkniętej już sesji.\n- **Import zwalnia z każdym tysiącem wierszy.** Sesja pamięta i porównuje wszystkie obiekty. Czyść ją co porcję.' },
];
