// 10/01 Wprowadzenie do DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Umiesz już rozmawiać z bazą. Teraz pytanie, gdzie ten kod ma mieszkać. Gdy SQL siedzi w każdej klasie, zmiana jednej kolumny oznacza szukanie po całym programie. W tej lekcji zbierzesz go w jednym miejscu.\n\nPo tej lekcji będziesz umieć:\n\n- oddzielić zapytania od zasad programu,\n- zaprojektować metody, które da się zrozumieć bez zaglądania do środka,\n- przetestować zasadę bez uruchamiania bazy,\n- wskazać, kto obsługuje błąd i kto zatwierdza transakcję.' },
    2: { t: 'DAO (Data Access Object) to klasa, która jako jedyna rozmawia z tabelą. Reszta programu woła jej metody: `findById(7)`, `insert(email, imie)`.\n\n- DAO wie, jak zapisać i odczytać: zna SQL, `PreparedStatement` i `ResultSet`.\n- Nie wie, czy wolno i dlaczego. O tym decyduje kod, który ją woła.\n\nTo wzorzec, czyli sprawdzony sposób układania kodu, a nie część Javy. Wystarczy zwykła klasa, żadna biblioteka nie jest potrzebna.' },
    3: { t: 'Magazynier wie, na której półce leżą kubki. Przynosi je i odkłada. Sprzedawca decyduje, komu sprzedać i z jakim rabatem. Sprzedawca nie biega między półkami, a magazynier nie ustala cen.\n\nDAO to magazynier. Możesz przestawić wszystkie półki i sprzedawca niczego nie zauważy. Możesz też zmienić rabaty, a magazynier dalej pracuje tak samo.' },
    4: { t: 'Te same zadania podzielone na dwie klasy. Gdy nie wiesz, gdzie coś wpisać, zapytaj: czy zmieni się to razem z tabelą, czy razem z decyzją firmy? DAO odpowiada na pytanie „jak to zapisać”, a kod zasad na pytanie „czy i dlaczego”:' },
    5: { t: 'Metody nazywają się tak, żeby czytać je bez zaglądania do środka. Każda sama zamyka polecenie i wynik przez `try` z nawiasem, ale połączenia nie rusza, bo dostała je z zewnątrz:' },
    6: { t: 'Ten kod czyta się jak instrukcję dla człowieka. Nie ma w nim ani jednego słowa SQL. Oddaje napis, zamiast go wypisywać, więc strona i import z pliku mogą go użyć po swojemu:' },
    7: { t: 'Najtańsze sprawdzenie idzie pierwsze, a baza na końcu. Zły adres nie zajmie wtedy połączenia. \n\n1. Rejestracja sprawdza zapis adresu, jeszcze bez bazy.\n2. Pyta DAO, czy adres jest zajęty. DAO nie wie, po co to pytanie.\n3. Woła `insert`. DAO zapisuje wiersz i oddaje numer.\n4. O treści komunikatu decyduje znów rejestracja.\n\nKrok trzeci może się nie udać, bo ktoś inny mógł zająć adres chwilę wcześniej:' },
    8: { t: 'DAO nie wypisuje komunikatów i nie połyka wyjątków. Oddaje błąd wyżej, najlepiej z jasną nazwą, np. `EmailTakenException`. Dopiero wyżej wiadomo, czy pokazać go przy polu formularza, czy wpisać do raportu z importu.\n\n- Zamieniaj tylko te kody, które rozumiesz, np. 23505, czyli powtórzoną wartość.\n- Przyczynę dołącz jako drugi argument wyjątku.\n- Jedna metoda może wykonać dwa zapytania, jeśli razem robią jedną rzecz: zapis i odczyt numeru.' },
    9: { t: '- Ta sama klasa służy stronie, importowi z pliku i nocnemu zadaniu.\n- Dwa DAO pracują razem: `AuthorDao` oddaje numer autora, a `BookDao` zapisuje go przy książce. Każde zna tylko swoją tabelę.\n- Spring: klasy z `@Repository`.\n- Spring Data: piszesz sam interfejs, resztę tworzy biblioteka.\n- Testy: prawdziwe DAO zastępuje prosta wersja na mapie.' },
    10: { t: '- Metoda DAO oddaje `ResultSet`: wycieka baza, a zasoby zostają otwarte.\n- `catch` w DAO, który oddaje pustą listę: awaria wygląda jak brak danych.\n- Rabat policzony w SQL i drugi raz w Javie: po zmianie zasad liczby się rozjadą.\n- „Sprawdź, potem zapisz” bez `UNIQUE`: dwa konta na jeden adres.\n- `commit()` w środku DAO: nie połączysz dwóch zapisów w jedną całość.\n- Mała metoda DAO wołana w pętli: 300 zamówień to 300 zapytań.' },
    11: { t: 'Żeby sprawdzić, czy „@” działa, potrzebujesz bazy. Do tego zapytania i komunikaty są sklejone, więc import z pliku nie użyje tej metody, tylko skopiuje jej kawałki. Polecenia nie są też zamykane. Jedna metoda ma tu cztery powody do zmiany: zasady, tabelę, treść komunikatów i sposób ich pokazania:' },
    12: { t: 'Każda ma jeden powód do zmiany. `Registration` dostaje DAO w konstruktorze, a nie tworzy go samodzielnie. Dzięki temu test może podać wersję, która trzyma adresy w zbiorze, i sprawdzić zasady bez bazy:' },
    13: { t: '- Program z zasadami i bazą: osobne DAO, nawet gdy jest mały. Zysk widać przy pierwszym warunku, który chcesz przetestować.\n- Skrypt na raz, trzy zapytania: wystarczy jedna metoda.\n- Jedno DAO na jedno pojęcie, a nie na cały program.\n- Raport z pięciu tabel: osobna klasa do raportów.\n- Spring Data już robi to samo: nie dokładaj klasy, która tylko przekazuje wywołania.' },
    14: { t: '- DAO zna SQL, reszta zna metody.\n- Oddaje obiekty, listy, liczby albo `Optional`, nigdy `ResultSet`.\n- Zasady, komunikaty i `commit()` zostają na zewnątrz.\n- Unikalności pilnuje baza, bo samo sprawdzenie przed zapisem można wyprzedzić.' },
  },
  o: {
    1: { A: 'Za decyzję, czy klient dostanie rabat', C: 'Za sprawdzenie, czy formularz jest poprawny', D: 'Za tworzenie tabel przy każdym starcie programu' },
    3: { C: 'Żadnej, metoda existsByEmail sama znajdzie kolumnę', D: 'Tyle, ile klas woła existsByEmail' },
    16: { A: 'Tylko dwóch napisów i porównania wyniku', B: 'Uruchomionej strony z formularzem', D: 'Atrapy klasy String' },
    17: { A: 'existsByEmail nie widzi wierszy dodanych przez inne klasy', C: 'exists sprawdza tylko pierwszy wiersz', D: 'insert wykonał się dwa razy w jednej metodzie' },
    18: { A: 'Bez niego UNIQUE nie działa', B: 'Żeby baza szybciej wykonała INSERT', C: 'Dzięki niemu nie trzeba obsługiwać kodu 23505' },
    19: { B: 'Nic, sprawdzenie w Javie zawsze wystarcza', C: 'Coraz więcej wyjątków z kodem 23505', D: 'Puste adresy w części wierszy' },
    20: { A: 'DAO, bo jako pierwsze poznaje wynik zapytania', B: 'Baza, w treści błędu', D: 'Klasa User, w metodzie toString' },
    21: { A: 'Wypisanie tekstu zamyka ResultSet', C: 'Zapytanie wykona się drugi raz', D: 'Transakcja zostanie zatwierdzona' },
    22: { A: 'get(String s)', B: 'findUser(String s)', C: 'selectFromUsers(String s)' },
    23: { B: 'find szuka w bazie, a get bierze obiekt tylko z pamięci', C: 'find oddaje listę, a get zawsze jeden napis', D: 'find blokuje wiersz, a get nie' },
    24: { A: 'Usunięty wiersz w postaci otwartego ResultSet', B: 'Napis „OK” albo „nie OK”', D: 'Nic, przy braku wiersza i tak będzie wyjątek' },
    25: { A: 'Nic, cały SQL jest w jednym miejscu', C: 'Zmienić metody na static', D: 'Zrobić 120 klas, po jednej na metodę' },
    26: { A: 'Tak, bo każda tabela musi mieć własne DAO', B: 'Tak, bo inaczej nie da się użyć JOIN', C: 'Nie, bo DAO może znać tylko jedną tabelę' },
    27: { B: 'Do DAO tabeli, która ma najwięcej wierszy', C: 'Po kawałku do każdego z pięciu', D: 'Do klasy strony, która go pokazuje' },
    28: { A: 'Zapytania są szybsze, bo połączenie pamięta tabele', B: 'DAO może samo je zamknąć', D: 'Nie trzeba już używać PreparedStatement' },
    29: { A: 'Każda metoda DAO na końcu', C: 'Metoda, która zapisała ostatni wiersz', D: 'Konstruktor DAO' },
    30: { A: 'Nic, połączenie samo się powieli', B: 'Każdy zobaczy tylko własne wiersze', C: 'Baza odrzuci drugie zapytanie z błędem hasła' },
    31: { B: 'Wyjątek zgubi swój komunikat', C: 'Transakcja sama się zatwierdzi', D: 'Nie da się go złapać poza DAO' },
    32: { A: 'Nazwy klasy DataException', B: 'Miejsca, w którym rzucono nowy wyjątek', D: 'Komunikatu „Błąd zapisu”' },
    33: { A: 'Nie, jedna metoda to jedno zapytanie', C: 'Tak, ale tylko gdy oba są typu SELECT', D: 'Tak, ale każde musi mieć osobne połączenie' },
    34: { A: 'Baza sama przeliczy stare raporty według nowego progu', B: 'Kompilator wskaże różnicę', C: 'Raport zgłosi błąd SQL' },
    35: { B: 'Tak, dlatego WHERE trzeba zamienić na filter() w Javie', C: 'Tak, poza warunkiem na klucz główny', D: 'Nie, w SQL można trzymać dowolne zasady firmy' },
    36: { A: 'Zwiększyć pamięć programu, żeby lista się zmieściła', B: 'Użyć parallelStream() do filtrowania', D: 'Posortować listę przed filtrowaniem' },
    37: { A: 'Kopią bazy produkcyjnej', C: 'Atrapą, która udaje Connection i ResultSet', D: 'Drugim DAO z tym samym SQL' },
    38: { A: 'Czy zasada o znaku @ działa', B: 'Czy komunikat dla zajętego adresu jest poprawny', C: 'Czy rejestracja wywołała zapis' },
    39: { B: 'Bez bazy, z udawanym ResultSet i gotowymi wierszami', C: 'Taki, który porównuje tekst zapytania ze wzorem', D: 'Żaden, SQL sprawdza kompilator' },
    40: { A: 'Tylko tabela w bazie', B: 'Komunikaty i sposób ich pokazania', D: 'Nic, import potrzebuje własnego DAO' },
    41: { A: 'Tak, zawsze z interfejsem i atrapą', C: 'Tak, bo bez DAO nie da się użyć paczki', D: 'Nie, bo DAO służy tylko do odczytu' },
    42: { A: 'Powinna oddawać ResultSet', B: 'Nie da się jej wywołać dwa razy na jednym połączeniu', C: 'Działa tylko z SELECT' },
    43: { B: 'Zostawić, baza i tak odda wiersze bardzo szybko', C: 'Oddawać tablicę zamiast listy', D: 'Zamienić wynik na Optional' },
    44: { A: 'Nie, bo status to zwykła kolumna', B: 'Tak, i dlatego kolumny status nie powinno być w tabeli', D: 'Nie, wartości początkowe zawsze ustala DAO' },
    45: { A: 'Tylko w bazie, bo Java nie zna strefy czasowej serwera', C: 'Tylko w Javie, bo DEFAULT działa raz na tabelę', D: 'W obu naraz, wtedy wygra wartość z bazy' },
    46: { A: 'Samo hasło, bo DAO nie zna zasad bezpieczeństwa', B: 'Hasło zapisane w Base64', C: 'Skrót, który DAO policzy samo w SQL' },
    47: { B: 'Zapytanie z trzema znakami ? się nie wykona', C: 'Kompilator nie przyjmie trzech takich samych typów', D: 'Puste napisy zmienią się w NULL' },
    48: { A: 'Tak, bo z żądania najłatwiej odczytać parametry', B: 'Tak, ale tylko do odczytu', D: 'Nie, bo klasy HTTP nie działają z transakcją' },
    49: { A: 'Nic, nazwa parametru wszystko wyjaśnia', C: 'Zamienić boolean na int', D: 'Dodać drugi parametr z opisem' },
    50: { A: 'Skopiować zapytanie i zmienić ORDER BY', B: 'Pobierać bez kolejności, baza sama sortuje po dacie', C: 'Przyjmować ORDER BY jako tekst od klienta' },
    51: { B: 'Baza zapisze null przy następnym zapisie obiektu', C: 'Połączenie zostanie otwarte', D: 'Kompilator nie pozwoli użyć wyniku' },
    52: { A: 'Tak, to najpełniejsza informacja', B: 'Tak, bo pusta lista może oznaczać błąd', D: 'Nie, bo Optional nie przyjmuje list' },
    53: { A: 'W zasadach rejestracji, bo zależą od rodzaju bazy', C: 'Tylko w pliku ustawień, SQL jest wszędzie taki sam', D: 'W klasach, które wołają DAO' },
    54: { A: 'Trzeba go przepisać, bo API nie zwraca wierszy tabeli', B: 'Trzeba dodać do niego klienta HTTP', C: 'Zostaje, razem z dotychczasowym SQL w DAO' },
    55: { B: 'findById zadziała tylko raz na jednym połączeniu', C: 'Wyniki przyjdą w złej kolejności', D: 'Nic, małe metody są po to, żeby wołać je w pętli' },
    56: { A: 'Gdy tabela ma klucz główny i kilka indeksów', B: 'Gdy te same dane czyta wiele osób', D: 'Gdy metoda oddaje Optional' },
    57: { A: 'count(), bo oddaje więcej informacji', C: 'Obojętnie przy każdej wielkości tabeli', D: 'findAll().isEmpty(), bo działa w pamięci' },
    58: { A: 'Tak, warunek trzeba przenieść do Javy i sprawdzić wcześniej', B: 'Tak, bo UPDATE nie może mieć warunku na zmienianej kolumnie', C: 'Nie, bo każda zasada może być w SQL' },
    59: { B: 'UPDATE … WHERE id = ?', C: 'DELETE i INSERT w jednej transakcji', D: 'SELECT tuż przed zapisem, a potem zwykły UPDATE' },
    60: { A: 'Uruchamiać go tylko przed wydaniem', B: 'Zostawić jeden test, a resztę zasad sprawdzać ręcznie', D: 'Trzymać w bazie testowej mniej wierszy' },
    61: { A: 'Ten, kto wywołał metodę DAO', C: 'Połączenie, gdy ktoś zawoła commit()', D: 'Nikt, zrobi to od razu garbage collector' },
    62: { A: 'Dane zapiszą się szybciej', B: 'Transakcja zawsze się zatwierdzi', C: 'Nic, sterownik otworzy je ponownie' },
    63: { B: 'Błąd kompilacji, gdy tabela nie istnieje', C: 'Zapytanie zawsze wykona się bez indeksu', D: 'Nic, PreparedStatement zabezpiecza cały tekst' },
    64: { A: 'Tworzy brakujące tabele na podstawie pól tej klasy', B: 'Pisze za Ciebie zapytania', D: 'Otwiera transakcję dla każdej metody' },
    65: { A: 'Baza, na podstawie nazwy tabeli', C: 'Kompilator Javy', D: 'Ty, w pliku obok interfejsu' },
    66: { A: 'Bo JDBC wymaga osobnej klasy', B: 'Żeby każda tabela miała swoją klasę', C: 'Żeby baza działała szybciej, bo DAO pamięta wyniki' },
    67: { B: 'Nic, sprawdzenie przed zapisem wystarczy', C: 'exists zablokuje tabelę do końca programu', D: 'INSERT nadpisze stary wiersz' },
    68: { A: 'Zapisać w logu i oddać pustą listę', B: 'Wypisać na ekran i oddać null', D: 'Zamienić go na EmailTakenException' },
    69: { A: 'DAO samo odmawia zapisu i wysyła mail do administratora', C: 'Rejestracja pisze własny SELECT', D: 'Baza, bo zasady dostępu są w tabeli' },
    70: { A: 'Dobrze jest, użytkownik jest z bazy', B: 'W tabeli, jako kolumna is_adult', C: 'W klasie strony, przy formularzu' },
    71: { B: 'Czy INSERT używa PreparedStatement', C: 'Czy klasa ma jeden konstruktor', D: 'Czy metoda oddaje int zamiast long' },
    72: { A: 'Nie potrzebujesz UNIQUE w tabeli', B: 'Istniejący wiersz zostanie zaktualizowany', D: 'Wyjątek 23505 pojawi się wcześniej' },
    73: { A: 'Zablokowane tabele i podwójne wiersze', C: 'Powtórzone klucze i brak indeksów', D: 'Brak PreparedStatement i błędy kompilacji' },
    74: { A: 'Pole static nie może przechowywać połączenia', B: 'Każdy obiekt DAO dostanie własną kopię', C: 'Połączenie zamknie się po każdej metodzie' },
    75: { B: 'Nie, DAO wymaga SQL', C: 'Tak, ale tylko dla plików XML', D: 'Nie, bo plik nie ma transakcji' },
    76: { A: 'Metoda użyła PreparedStatement', B: 'UPDATE nie zgłosił wyjątku, bo brakuje UNIQUE', D: 'Metoda oddała boolean zamiast napisu' },
    77: { A: 'Liczbę da się przekazać szybciej niż obiekt', C: 'DAO nie da się przekazać do metody', D: 'Zasada sama pobierze wtedy aktualne dane' },
    78: { A: '„Źle, popraw”', B: '„SQL jest nieczytelny”', C: '„Dodaj komentarz, że to tymczasowe”' },
    79: { B: 'Od przepisania wszystkich 40 klas naraz', C: 'Od przeniesienia całego SQL do jednej klasy AppDao', D: 'Od zmiany bazy danych' },
    80: { A: 'Ma metodę z dwoma zapytaniami', B: 'Używa PreparedStatement', D: 'Rzuca własny wyjątek' },
    81: { A: 'Sprawdza format adresu', C: 'Dostaje DAO w konstruktorze', D: 'Woła metodę existsByEmail' },
    82: { A: 'Dłuższą kolumną w bazie', B: 'Komentarzem przy metodzie', C: 'Zamianą na małe litery przed zapisem' },
    83: { B: 'Oznaczyć zmienną z listą jako final', C: 'Trzymać jedną wspólną listę w polu', D: 'Oddawać ResultSet zamiast listy' },
    84: { A: 'Zapytanie powinno mieć LIMIT 1', B: 'Brakuje indeksu na kolumnie id', D: 'ResultSet nie został zamknięty' },
    85: { A: 'Bo baza sama sprawdzi wcześniejsze warunki', C: 'Bo po zapytaniu nie da się już użyć if', D: 'Bo wymaga tego UNIQUE' },
    86: { A: 'Zostawić, strona i tak go nie pokaże', B: 'Oznaczyć pole w encji jako private', C: 'Zamienić skrót na null w tabeli' },
    87: { B: 'Żeby test był krótszy', C: 'Żeby sprawdzić, czy działa UNIQUE', D: 'Żeby zmierzyć szybkość zapytań' },
    88: { A: 'Procedura nie działa w transakcji Javy', B: 'DAO nie może wołać procedur', D: 'Procedury zawsze są wolniejsze od Javy' },
    89: { A: 'MAX nie działa na kluczu głównym', C: 'MAX pokaże numer sprzed zapisu', D: 'Nic, w transakcji zawsze dostaniesz swój numer' },
    90: { A: 'Każda klasa ma mniej niż 100 linii', B: 'Każda tabela ma własne DAO', C: 'W projekcie jest pakiet o nazwie dao' },
    91: { B: 'Nigdy, log musi mieć własne połączenie', C: 'Gdy log ma zostać także po rollback()', D: 'Zawsze, także dla prób nieudanych' },
    92: { A: 'Tak, taki program się nie skompiluje', B: 'Tak, w każdym projekcie i zawsze', D: 'Nie, kontroler może wtedy też pisać SQL' },
    93: { A: 'Jedno: sam zapis', C: 'Trzy: format, sprawdzenie i zapis', D: 'Dwa, ale tylko gdy brakuje UNIQUE' },
    94: { A: 'Dodać indeks na imieniu', B: 'Wywołać register() w tysiącu wątków', C: 'Usunąć UNIQUE i nie sprawdzać' },
    95: { B: 'Tak, wtedy zapytanie jest krótsze', C: 'Tak, JDBC zamienia pusty Optional na NULL', D: 'Nie, bo Optional nie może trzymać napisu' },
    96: { A: 'Gdy DAO ma tylko dwie metody', B: 'Gdy zapytania są krótkie', D: 'Gdy program używa jednej tabeli' },
    97: { A: 'Na każdej stronie osobno', C: 'Tylko w metodzie delete()', D: 'Nigdzie, baza sama ukryje takie wiersze' },
    98: { A: 'String registerAndSendMail(Form form)', B: 'boolean isAllowed(int age)', C: 'ResultSet selectUsers()' },
    99: { B: 'DAO, bo zapisało wiersz', C: 'Sterownik JDBC', D: 'Klucz główny' },
    100: { A: 'SQL najlepiej pisać tam, gdzie jest potrzebny', B: 'DAO decyduje, czy operacja jest dozwolona', D: 'existsByEmail wystarczy, by adresy się nie powtarzały' },
  },
  w: {
    1: 'Reszta programu woła metody i nie widzi zapytań. Zasady trzyma kod, który z DAO korzysta. Rabat i poprawność formularza zmieniają się z powodu decyzji firmy, a nie zmiany tabeli.',
    2: 'To zasada firmy. Gdy granica się zmieni, nikt nie powinien ruszać kodu z SQL. Pozostałe trzy fragmenty dotyczą tabeli: zapytanie, zamiana wiersza na obiekt i odczyt numeru.',
    3: 'Nazwy kolumn występują tylko tam. Metoda existsByEmail zostaje bez zmian, więc klasy, które ją wołają, niczego nie zauważą. Gdy SQL jest rozsiany, jedno pominięte miejsce da błąd dopiero po uruchomieniu.',
    4: 'Znalazł się wiersz, więc next() oddaje true. Samego adresu nie trzeba nawet czytać. Jedynka z SELECT 1 to tylko wartość w wierszu, a metoda wypisuje wynik next(), nie tę liczbę.',
    5: 'Baza porównuje dokładnie: „A@X.PL” to inny napis. Ustal jeden zapis, np. małe litery, przed szukaniem i przed zapisem. Inaczej ta sama osoba założy dwa konta, a UNIQUE tego nie zatrzyma.',
    6: 'UNIQUE nie przyjmie drugiego takiego adresu. INSERT nigdy nie nadpisuje istniejącego wiersza. DAO powinno zamienić ten kod na wyjątek z jasną nazwą, np. EmailTakenException.',
    7: 'Nie ma numeru 9, więc zmieniło się zero wierszy. Dla bazy to nie jest błąd, dlatego wyjątku nie ma. boolean mówi o tym wywołującemu, a on zdecyduje, co pokazać.',
    8: 'Tabela ma literówkę, ale catch oddał pustą listę. Awaria wygląda jak brak użytkowników. Program działa dalej na złych danych, a w logu nie ma śladu. Oddaj wyjątek wyżej.',
    9: 'Brak wiersza to zwykła odpowiedź. Optional przypomina wywołującemu, że musi coś z tym zrobić. next() oddało false, więc getString nie zostało nawet wywołane i nie było czego zepsuć.',
    10: 'COALESCE zamienia brak sumy na zero. Bez niego SUM z pustej tabeli oddałby NULL. getInt pokazałby wtedy też 0, ale getBigDecimal oddałby null i program padłby dopiero przy liczeniu.',
    11: 'Pierwszy UPDATE wziął ostatnią sztukę. Drugi nie znalazł wiersza ze sztuk > 0, więc nikt nie sprzeda kubka, którego nie ma. Sprawdzenie i zmiana to jeden krok, nikt się między nie nie wciśnie.',
    12: 'Oba zapisy były w jednej transakcji i rollback() cofnął oba. Gdyby DAO samo robiło commit(), pierwszy by został. Dzięki setAutoCommit(false) to wywołujący decyduje o całości.',
    13: 'commit() po pierwszym zapisie zamknął mu drogę powrotną. rollback() cofa tylko to, co zrobiono od ostatniego commit(). Dlatego DAO nie powinno samo zatwierdzać: zostaje połowa operacji.',
    14: 'Zamknięcie polecenia zamyka jego wyniki. DAO powinno oddać listę albo obiekt, a nie ResultSet. Bez zamykania też jest źle: zasoby bazy zostają wtedy zajęte i po czasie ich brakuje.',
    15: 'Pierwszy warunek kończy sprawdzanie, zanim ktokolwiek zapyta bazę. Adres pasuje też do drugiego warunku, ale else if już go nie sprawdza. Najtańsze sprawdzenie stawiaj na początku.',
    16: 'Metody nie da się wywołać bez połączenia, nawet gdy pytasz tylko o długość imienia. Osobna metoda z zasadą przyjmuje zwykły tekst. Test trwa wtedy milisekundę.',
    17: 'Między pytaniem a zapisem jest luka. W chwili pytania odpowiedź była prawdziwa, a chwilę później już nie. Zamyka ją dopiero UNIQUE, bo baza sprawdza i zapisuje w jednym kroku.',
    18: 'To wygoda, a nie ochrona. Kod 23505 trzeba obsłużyć tak czy inaczej, bo ktoś może zająć adres tuż po sprawdzeniu. UNIQUE działa samo, bez żadnej pomocy z Javy.',
    19: 'Podwójne kliknięcie albo dwa serwery w tej samej chwili i gotowe. Kod 23505 się nie pojawi, bo bez UNIQUE baza nie ma czego pilnować. Późniejsze sprzątanie duplikatów jest żmudne.',
    20: 'Import z pliku zapisze to do raportu, a strona pokaże przy polu. DAO nie wie, kto pyta, więc oddaje tylko fakt: jest albo nie ma. Treść błędu z bazy nie nadaje się dla klienta.',
    21: 'Tekst trafia na konsolę serwera, której użytkownik nie widzi, a test nie ma czego porównać. Zwróć wartość albo rzuć wyjątek. Do śledzenia służy logger. Samej bazie wypisywanie nie szkodzi.',
    22: 'Wiadomo, co wraca i po czym szukasz, bez otwierania klasy. Parametr s w pozostałych może być imieniem, adresem albo numerem. Nazwa selectFromUsers zdradza SQL, a nie cel.',
    23: 'To zwyczaj, a nie reguła Javy. Ważne, żeby w całym projekcie był ten sam. Obie metody pytają bazę tak samo. Różnią się tylko tym, co robią, gdy wiersza nie ma.',
    24: 'Zero mówi: tego numeru nie było. DELETE bez trafienia nie rzuca wyjątku, więc bez tej liczby nikt się nie dowie. Wywołujący zdecyduje, czy to kłopot.',
    25: 'Zmiana zamówień nie powinna dotykać pliku z użytkownikami. Przy jednej klasie cały zespół poprawia ten sam plik i ciągle trafia na konflikty. Podział na pojedyncze metody idzie za daleko.',
    26: 'Pozycja nie żyje bez zamówienia. Myśl o pojęciach, nie o tabelach. Gdy OrderDao zapisuje jedno i drugie, nikt nie zapomni o pozycjach, a całość łatwo objąć transakcją.',
    27: 'Raporty zmieniają się z innych powodów niż zapis zamówień. Wrzucony do UserDao zmusiłby tę klasę do znajomości pięciu tabel. Osobna klasa może też łatwo czytać z kopii bazy.',
    28: 'Zamówienie i magazyn zmieniają się razem albo wcale. Transakcja należy do połączenia, więc na dwóch osobnych by się nie dało. DAO go nie zamyka, bo nie jest jego właścicielem.',
    29: 'Tylko on wie, że do kompletu brakuje jeszcze zapisu w magazynie. Metoda DAO zna jeden krok i zatwierdziłaby połowę. Gdy coś padnie, ten sam kod woła rollback().',
    30: 'commit() jednej osoby zatwierdzi niedokończoną pracę drugiej. W prawdziwym programie DAO dostaje DataSource i bierze połączenie na czas operacji. To późniejsza lekcja.',
    31: 'Strona nie powinna wiedzieć, że dane są w bazie SQL. Zamień go w DAO na własny wyjątek i zachowaj przyczynę. Po zmianie sposobu przechowywania danych poprawisz wtedy tylko DAO.',
    32: 'Zostaje własny komunikat i miejsce w kodzie, ale nie wiadomo, co odpowiedziała baza. Dodaj e jako drugi argument. Szukanie awarii trwa wtedy minutę zamiast godziny.',
    33: 'Np. zapis zamówienia i jego pozycji. Obie części niech będą w tej samej transakcji, a więc na tym samym połączeniu. Liczy się jedno zadanie metody, a nie liczba zapytań.',
    34: 'Policz raz i zapisz wynik w kolumnie. Raport tylko go zsumuje. Kompilator nie zagląda do tekstu SQL, więc różnicy nie zauważy. Znajdzie ją księgowość, gdy sumy się nie zgodzą.',
    35: 'Baza filtruje milion wierszy szybciej i po sieci jedzie tylko wynik. Kłopotem jest zasada firmy ukryta w zapytaniu, np. próg rabatu, bo nikt nie będzie jej tam szukał.',
    36: 'Po sieci jedzie wtedy tylko to, co potrzebne. Indeks na mieście jeszcze pomoże. Większa pamięć i wątki przyspieszą tylko wyrzucanie danych, których w ogóle nie trzeba było pobierać.',
    37: 'Test sprawdza zasady, więc wystarczy, że „baza” pamięta, co jej dano. Udawanie Connection i ResultSet wymaga dużo kodu i psuje się przy każdej zmianie zapytania.',
    38: 'Zbiór przyjmie każdy adres, a literówka w nazwie kolumny w ogóle go nie dotyczy. Dlatego DAO ma własny, mały test z prawdziwą bazą. Oba rodzaje testów się uzupełniają.',
    39: 'Udawany ResultSet nie zauważy literówki w nazwie kolumny. Porównanie tekstu zapytania też nie powie, czy działa. Dla Javy SQL to zwykły napis, więc sprawdzi go tylko baza.',
    40: 'Strona pokazuje błąd przy polu, a import wpisuje go do raportu. Środek jest ten sam. Dlatego register() oddaje wynik, a nie wypisuje go, i nie wie, kto ją wywołał.',
    41: 'Podział opłaca się tam, gdzie kod będzie żył i się zmieniał. Skrypt wyrzucisz po użyciu. Gdy zaczniesz uruchamiać go co tydzień, wróć do pytania o osobną klasę.',
    42: 'Metody mają nazywać potrzeby programu, a nie przepuszczać dowolne zapytania. Taka klasa istnieje tylko z nazwy: po zmianie kolumny znów szukasz SQL w całym programie.',
    43: 'Lista pięciu milionów obiektów zajmie całą pamięć. Taką metodę lepiej w ogóle usunąć, bo na małych danych testowych działa świetnie i ktoś na pewno jej użyje.',
    44: 'Inaczej import starych, wysłanych zamówień zapisze je jako nowe. DAO ma zapisać to, co dostało. O tym, od jakiego stanu zaczyna zamówienie, decyduje firma.',
    45: 'W Javie łatwiej ją podmienić w teście. W bazie obejmie też ręczne wpisy. Mieszanie obu daje kłopot: zegary dwóch serwerów mogą się różnić i kolejność zdarzeń będzie dziwna.',
    46: 'DAO zapisuje, co dostanie. Dlatego nazwij parametr passwordHash, żeby nikt się nie pomylił. Base64 to nie ochrona, każdy go odwróci. Skrót liczony w SQL wysłałby hasło do bazy, a stamtąd do jej logów.',
    47: 'Kompilator widzi trzy napisy i każdą kolejność uzna za dobrą. Przekaż jeden obiekt, np. insert(newUser). Pola mają wtedy nazwy, a zmianę w jego składzie kompilator wskaże wszędzie.',
    48: 'DAO dostaje zwykłe wartości. Skąd przyszły, to nie jego sprawa. Nocne zadanie i test nie mają żadnego żądania HTTP, więc musiałyby je udawać tylko po to, by coś zapisać.',
    49: 'Przy wywołaniu find(true) nikt nie zgadnie, co znaczy true, bo nazwy parametru tam nie widać. Dwie metody same się opisują. Zapytanie w środku mogą mieć wspólne.',
    50: 'Część SELECT zostaje jedna, więc nową kolumnę dodasz raz. Bez ORDER BY kolejność jest przypadkowa. Tekst sortowania od klienta to droga do SQL Injection.',
    51: 'Optional dla jednego obiektu, pusta lista dla wielu. Z nazwy metody nie widać, że może wrócić null. Błąd pojawi się później, przy użyciu, często w zupełnie innej klasie.',
    52: 'Dwa sposoby na „nic” zmuszają do dwóch sprawdzeń i nikt nie wie, czym się różnią. Pętla po pustej liście po prostu się nie wykona. Błąd zgłoś wyjątkiem, a nie pustym wynikiem.',
    53: 'Np. MERGE i FINAL TABLE mają tam inne odpowiedniki, więc sam plik ustawień nie wystarczy. Reszta programu woła metody i nie wie, jaka to baza. Testy DAO uruchom na nowej.',
    54: 'Woła findById() i nie wie, co jest w środku. SQL w DAO zastąpi zapytanie do API. Pamiętaj tylko o nowych błędach, np. braku sieci lub zbyt wolnej odpowiedzi.',
    55: 'Dodaj metodę findByIds(lista). Każde zapytanie to osobna podróż do bazy, nawet gdy samo trwa chwilę. Wygodne małe metody łatwo prowadzą do tego problemu, znanego jako N+1.',
    56: 'Drugi serwer albo ręczny UPDATE i pokazujesz stare dane. Dodawaj go świadomie, z czasem ważności. Częsty odczyt tych samych danych to akurat dobry powód, by go mieć.',
    57: 'Przy milionie pasujących wierszy różnica jest duża: count musi policzyć wszystkie. Przy pytaniu po kluczu żadna, bo pasuje najwyżej jeden. findAll przeniósłby cały milion do programu.',
    58: 'Ochrona przed wyścigiem jest ważniejsza niż czysty podział. Warunek sprawdzony wcześniej w Javie może być już nieaktualny. Decyzję „brak towaru” podejmie wywołujący po wyniku false.',
    59: 'Drugi zapis trafi na inną wersję i zmieni 0 wierszy. DAO odda false, a program poprosi o odświeżenie. W tym samym UPDATE trzeba też zwiększyć wersję, inaczej nic się nie wykryje.',
    60: 'Kilka testów z bazą zostaje dla DAO. Zasady sprawdzisz setkami przypadków w sekundę. Wolnych testów nikt nie uruchamia na co dzień, więc błąd wychodzi późno.',
    61: 'Kto otworzył, ten zamyka. try-with-resources zrobi to także po wyjątku. Wywołujący nie wie nawet, że jakieś polecenie istniało. Połączenia z zewnątrz DAO nie zamyka.',
    62: 'Połączenie zamyka jego właściciel. Reszta operacji mogła go jeszcze potrzebować. Zamkniętego nie da się otworzyć ponownie, trzeba wziąć nowe, a z nim zacząć nową transakcję.',
    63: 'Nazwy tabel i kolumn mają pochodzić z kodu albo ze stałej listy. PreparedStatement chroni tylko wartości wstawiane przez ?. Tekst doklejony do zapytania jest zwykłą częścią SQL.',
    64: 'Dostaniesz np. DuplicateKeyException zamiast kodu 23505. Zasady nie muszą wtedy znać kodów konkretnej bazy. Transakcje włącza inna adnotacja, @Transactional, a zapytania nadal piszesz.',
    65: 'findBy i nazwa pola wystarczą, by ułożyć zapytanie. Literówka w nazwie wyjdzie przy starcie programu. Znajomość SQL przyda się, gdy zapytanie będzie wolne.',
    66: 'Dodaj przykład: zmiana kolumny dotyka jednej klasy. DAO samo niczego nie przyspiesza ani nie zapamiętuje. Podział „klasa na tabelę” to częsty układ, ale nie cel.',
    67: 'Powiedz też, co robisz z kodem 23505: zamieniam go na „adres zajęty”. exists tylko czyta i niczego nie blokuje, więc dwie osoby mogą dostać odpowiedź „wolny”.',
    68: 'Zamieniaj tylko te kody, które rozumiesz. Reszta niech dotrze do logu cała. Pusta lista lub null udają zwykły wynik, a EmailTakenException przy braku sieci wprowadzi w błąd.',
    69: 'invitations.existsByEmail(email) to pytanie o dane. „Nie wpuszczam” to decyzja. Dzięki temu administrator może dodać konto bez zaproszenia tym samym DAO.',
    70: 'Nie dotyka bazy, więc nie ma powodu, żeby mieszkała obok SQL. Kolumna z wiekiem starzałaby się sama: ktoś ma urodziny, a wartość w tabeli zostaje. Lepiej liczyć z daty urodzenia.',
    71: 'Numer i tak masz z getGeneratedKeys(). Pełny odczyt rób, gdy naprawdę jest potrzebny, np. gdy baza sama ustawia datę. PreparedStatement przyspiesza zapis, a nie spowalnia.',
    72: 'W PostgreSQL: INSERT … ON CONFLICT DO NOTHING. Wynik 0 znaczy, że adres już był. UNIQUE nadal jest potrzebne, bo to po nim baza poznaje konflikt. Stary wiersz zostaje bez zmian.',
    73: 'Weź jedno połączenie na całą operację i podaj je wszystkim. Gdy czwarta metoda padnie, trzy pierwsze zapisy już zostały. Do tego przy dużym ruchu szybciej kończą się wolne połączenia.',
    74: 'rollback() jednej osoby cofnie zapis drugiej. static znaczy: jedno na cały program, a nie jedno na obiekt. Po zerwaniu nikt go nie otworzy na nowo i program trzeba uruchomić ponownie.',
    75: 'Wywołujący prosi o ustawienie i nie wie, skąd się wzięło. Skrót mówi o dostępie do danych, a nie o SQL. Plik można kiedyś zamienić na tabelę bez zmian w reszcie programu.',
    76: 'Oddawaj boolean i reaguj na false. UPDATE bez trafienia kończy się bez błędu, więc program napisał „zapisano”. Cisza to najgorszy rodzaj błędu, bo o kłopocie mówi dopiero klient.',
    77: 'Najpierw zbierz dane, potem zdecyduj. Decyzja staje się zwykłym rachunkiem. Zasada, która sama pyta DAO, w każdym teście potrzebuje zastępczej wersji i dłuższego przygotowania.',
    78: 'Powiedz, dokąd i po co. Autor od razu wie, co zrobić, i widzi korzyść. Sama ocena nic nie wyjaśnia, a komentarz „tymczasowe” zostaje w kodzie na lata.',
    79: 'Małe kroki da się sprawdzić i cofnąć. Po każdym program działa. Jedna wielka klasa AppDao tylko przeniesie bałagan, a przepisanie wszystkiego naraz trudno przetestować.',
    80: 'Każde takie słowo to zasada albo inne zadanie. Przenieś je wyżej. Dwa zapytania w metodzie i własny wyjątek są w porządku, jeśli nadal chodzi tylko o dane.',
    81: 'Importy szybko zdradzają pomieszanie. Można to nawet sprawdzać testem. Wołanie existsByEmail to właściwa droga: zasady znają metodę, ale nie wiedzą, że za nią stoi SQL.',
    82: 'Kompilator nie przepuści literówki, a CHECK obroni przed ręcznym wpisem. Zamiana na małe litery nic nie da, bo „wyslaneee” nadal nie istnieje. Komentarza nikt nie musi czytać.',
    83: 'Bez wspólnego pola nikt nikomu nie przeszkodzi. List.copyOf() dodatkowo zablokuje zmiany. final chroni tylko zmienną: listy nie podmienisz na inną, ale nadal da się ją posortować.',
    84: 'Posprzątaj duplikaty i dodaj ograniczenie. LIMIT 1 tylko ukryje kłopot, a użytkownik raz zobaczy jedno konto, a raz drugie. Metoda „po adresie” zakłada, że adres jest jeden.',
    85: 'Zły formularz nie zajmie wtedy połączenia. Dwa pierwsze warunki to porównanie tekstu w pamięci, a trzeci to podróż przez sieć. Wynik jest ten sam, zmienia się koszt.',
    86: 'Czego nie pobierzesz, tego nie wypuścisz przez pomyłkę. Pole private nie wystarczy: biblioteka do JSON i logger często czytają cały obiekt. Zmiana skrótu na null zablokuje logowanie.',
    87: 'SUM oddaje NULL, a nie zero, a findById nic nie znajduje. Pierwszego dnia działania programu to normalny stan. Szybkość mierz odwrotnie, na dużej tabeli.',
    88: 'Umówcie się, gdzie są zasady. Inaczej zmiana w jednym miejscu nie wystarczy i wynik zależy od drogi zapisu. Samo wołanie procedury z DAO jest zwykłe i działa w tej samej transakcji.',
    89: 'Dostaniesz cudzy numer i dopiszesz pozycje do nie swojego zamówienia. Zwykła transakcja przed tym nie chroni, jeśli druga osoba zdążyła zatwierdzić. getGeneratedKeys() mówi o Twoim zapisie.',
    90: 'Zajrzyj do historii zmian. Powinny iść osobno. Pakiet dao i krótkie klasy łatwo zrobić dla porządku, a SQL i tak może siedzieć w zasadach. Liczy się to, co zmienia się razem.',
    91: 'Po rollback() zniknie też wpis i to jest wtedy zaleta: nie ma śladu po zamówieniu, którego nie ma. Nieudane próby loguj osobno, bo cofnięcie zabrałoby je razem z resztą.',
    92: 'Kłopot zaczyna się, gdy pojawi się pierwsza zasada i trafi do kontrolera. Kompilator na to pozwala, więc zdecydować musi zespół. SQL i tak zostaje w DAO.',
    93: 'SELECT i INSERT. Sprawdzenie znaku @ odbywa się w Javie i nie jest zapytaniem. Wersja, która od razu zapisuje i łapie 23505, poradzi sobie jednym. UNIQUE liczby zapytań nie zmienia.',
    94: 'DAO może mieć osobną metodę dla dużych ilości. Zasady formatu nadal sprawdzasz wcześniej. Tysiąc wątków zajmie tysiąc połączeń i zatka bazę, a bez UNIQUE zostaną duplikaty.',
    95: 'findAll() i findByCity(miasto) czytają się lepiej niż find(Optional.empty()). JDBC nie zna Optional i nie zamieni go samo na NULL. Przy wielu filtrach zrób jeden obiekt z polami.',
    96: 'Np. własne DAO, które tylko woła Spring Data, nic nie wnosi. Klasa z SQL wnosi dużo, nawet gdy ma dwie krótkie metody, bo tylko w niej widać nazwy kolumn.',
    97: 'Jedno zapomniane zapytanie pokaże usunięte konto. Pomoże też widok w bazie. Dla bazy taki wiersz jest zwyczajny: nie wie, że pole usuniete coś znaczy.',
    98: 'Pyta o dane i oddaje obiekt albo jego brak. Nic nie decyduje i niczego nie wypisuje. ResultSet wypuszczałby bazę na zewnątrz, a wysyłka maila to już inne zadanie.',
    99: 'DAO zapisuje to, co dostanie, więc winy szukaj wyżej. CHECK w bazie złapie najprostsze przypadki, np. puste imię. Klucz główny pilnuje tylko numeru.',
    100: 'I jeszcze: commit należy do tego, kto zna całą operację. existsByEmail pomaga pokazać miły komunikat, ale przed dwoma zapisami w tej samej chwili nie obroni.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: dwa sposoby na zgubiony błąd', t: 'DAO jest małą klasą, a potrafi oszukać cały program. Zobacz dwa takie przypadki.\n\n1. **Połknięty wyjątek.** Ktoś zmienił nazwę tabeli. Pierwsze DAO łapie błąd i oddaje `false`, więc program słyszy „adres wolny”. To nieprawda: nikt nie wie, czy jest wolny. Drugie DAO puszcza wyjątek i od razu widać awarię.\n2. **Dwie osoby naraz.** Obie pytają o ten sam adres, zanim którakolwiek zapisze. Obie słyszą „wolny”. Bez `UNIQUE` powstają dwa konta.\n3. **To samo z `UNIQUE`.** Sprawdzenie znowu niczego nie wykrywa, ale drugi zapis odrzuca baza. DAO rozpoznaje kod 23505 i mówi to słowami programu: `EmailTakenException`.\n\nSprawdzenie przed zapisem zostaw, bo daje ładny komunikat w zwykłym przypadku. Pewność daje jednak dopiero reguła w tabeli.', k: String.raw`import java.sql.*;

static class EmailTakenException extends RuntimeException {
    EmailTakenException(String email, Throwable cause) { super("adres zajęty: " + email, cause); }
}

static boolean istnieje(Connection c, String tabela, String email) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("SELECT 1 FROM " + tabela + " WHERE email = ?")) {
        p.setString(1, email);
        try (ResultSet r = p.executeQuery()) { return r.next(); }
    }
}

static boolean istniejeCicho(Connection c, String tabela, String email) {
    try {
        return istnieje(c, tabela, email);
    } catch (SQLException e) {
        return false;                                        // awaria udaje odpowiedź
    }
}

static void dodaj(Connection c, String tabela, String email) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("INSERT INTO " + tabela + " VALUES (?)")) {
        p.setString(1, email);
        p.executeUpdate();
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) throw new EmailTakenException(email, e);
        throw e;                                             // innych nie udajemy, że rozumiemy
    }
}

static void dwieOsoby(Connection c, String tabela) throws SQLException {
    boolean annaWidzi = istnieje(c, tabela, "a@x.pl");
    boolean olekWidzi = istnieje(c, tabela, "a@x.pl");       // Anna jeszcze nie zapisała
    if (!annaWidzi) dodaj(c, tabela, "a@x.pl");
    try {
        if (!olekWidzi) dodaj(c, tabela, "a@x.pl");
        System.out.println(tabela + ": dwa konta na jeden adres");
    } catch (EmailTakenException e) {
        System.out.println(tabela + ": " + e.getMessage());
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:bledy"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE luzne (email VARCHAR(50))");
    s.execute("CREATE TABLE pilnowane (email VARCHAR(50) UNIQUE)");

    System.out.println("cicho: zajęty = " + istniejeCicho(c, "uzytkownicy", "a@x.pl"));
    try {
        istnieje(c, "uzytkownicy", "a@x.pl");
    } catch (SQLException e) {
        System.out.println("głośno: błąd " + e.getSQLState());        // nie ma takiej tabeli
    }
    dwieOsoby(c, "luzne");
    dwieOsoby(c, "pilnowane");
}
// cicho: zajęty = false
// głośno: błąd 42S02
// luzne: dwa konta na jeden adres
// pilnowane: adres zajęty: a@x.pl`,
    grafika: { plik: 'gdzie-wpisac', svg: ['tabele', { title: 'Gdzie wpisać ten kod', alt: 'Tabela siedmiu zadań. Zapytanie, zamiana wiersza na obiekt i rozpoznanie kodu błędu bazy należą do DAO. Sprawdzenie formatu, limit, commit i treść komunikatu zostają poza DAO.', note: 'Zmienia się razem z tabelą? DAO. Zmienia się razem z decyzją firmy? Kod zasad.', tables: [{ name: 'Zadanie i jego miejsce', cols: ['zadanie', 'miejsce', 'dlaczego'], rows: [['SELECT … WHERE email = ?', 'DAO', 'zna tabelę'], ['wiersz na obiekt User', 'DAO', 'zna kolumny'], ['kod 23505 na wyjątek programu', 'DAO', 'zna bazę'], ['czy adres ma znak @', 'zasady', 'baza niepotrzebna'], ['najwyżej 3 konta na osobę', 'zasady', 'decyzja firmy'], ['commit()', 'nad DAO', 'łączy kilka zapisów'], ['„ten adres jest zajęty”', 'nad DAO', 'zależy od ekranu']], cell: { '0,1': 'net', '1,1': 'net', '2,1': 'net', '3,1': 'host', '4,1': 'host', '5,1': 'host', '6,1': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: jedno DAO, dwa wejścia i test', t: 'Ta sama rejestracja obsługuje formularz i import z pliku. Na końcu sprawdzamy zasady bez żadnej bazy.\n\n1. **`UserDao`** ma trzy metody. Tylko ta klasa zna tabelę `uzytkownicy`. `insert` robi dwie rzeczy, zapis i odczyt numeru, ale razem są jedną operacją.\n2. **`Registration`** ma zasady i ani jednego słowa SQL. Oddaje napis, niczego nie wypisuje.\n3. **Formularz i import** wołają tę samą metodę. Nowa zasada zadziała od razu w obu miejscach.\n4. **Test bez bazy.** `FakeUserDao` trzyma adresy w zbiorze. Zamiast połączenia dostaje `null`, bo nigdy go nie użyje. Dodatkowo liczy pytania, więc widać, że zły adres nie dotarł do DAO.\n\nDziedziczenie po prawdziwym DAO to rozwiązanie na początek. W lekcji o interfejsie zrobisz to czyściej.', k: String.raw`import java.sql.*;

record User(int id, String email, String name) { }

static class UserDao {
    private final Connection connection;
    UserDao(Connection connection) { this.connection = connection; }

    boolean existsByEmail(String email) throws SQLException {
        try (PreparedStatement p = connection.prepareStatement("SELECT 1 FROM uzytkownicy WHERE email = ?")) {
            p.setString(1, email);
            try (ResultSet row = p.executeQuery()) { return row.next(); }
        }
    }

    int insert(String email, String name) throws SQLException {
        String sql = "INSERT INTO uzytkownicy (email, imie) VALUES (?, ?)";
        try (PreparedStatement p = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            p.setString(1, email);
            p.setString(2, name);
            p.executeUpdate();
            try (ResultSet keys = p.getGeneratedKeys()) {
                keys.next();
                return keys.getInt(1);
            }
        }
    }

    Optional<User> findById(int id) throws SQLException {
        try (PreparedStatement p = connection.prepareStatement("SELECT id, email, imie FROM uzytkownicy WHERE id = ?")) {
            p.setInt(1, id);
            try (ResultSet row = p.executeQuery()) {
                if (!row.next()) return Optional.empty();
                return Optional.of(new User(row.getInt("id"), row.getString("email"), row.getString("imie")));
            }
        }
    }
}

static class Registration {
    private final UserDao users;
    Registration(UserDao users) { this.users = users; }

    String register(String email, String name) throws SQLException {
        if (!email.contains("@")) return "zły adres";
        if (users.existsByEmail(email)) return "adres zajęty";
        return "konto nr " + users.insert(email, name);
    }
}

static class FakeUserDao extends UserDao {
    final Set<String> emails = new HashSet<>();
    int questions = 0;
    FakeUserDao() { super(null); }                           // połączenie niepotrzebne
    @Override boolean existsByEmail(String email) { questions++; return emails.contains(email); }
    @Override int insert(String email, String name) { emails.add(email); return emails.size(); }
}

static void check(String what, boolean ok) { System.out.println((ok ? "OK   " : "BŁĄD ") + what); }

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:dao")) {
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE uzytkownicy (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(50) UNIQUE, imie VARCHAR(50))");
    }
    UserDao users = new UserDao(c);
    Registration registration = new Registration(users);

    System.out.println("formularz: " + registration.register("anna@x.pl", "Anna"));
    for (String line : List.of("olek@x.pl;Olek", "zly-adres;Ewa", "anna@x.pl;Anna")) {
        String[] parts = line.split(";");
        System.out.println("import " + parts[0] + ": " + registration.register(parts[0], parts[1]));
    }
    System.out.println(users.findById(2) + ", nr 9: " + users.findById(9));
}

FakeUserDao fake = new FakeUserDao();
Registration tested = new Registration(fake);
check("zły adres odrzucony", tested.register("abc", "X").equals("zły adres"));
check("zły adres nie pyta DAO", fake.questions == 0);
check("nowy adres przyjęty", tested.register("a@x.pl", "X").equals("konto nr 1"));
check("powtórka odrzucona", tested.register("a@x.pl", "X").equals("adres zajęty"));
// formularz: konto nr 1
// import olek@x.pl: konto nr 2
// import zly-adres: zły adres
// import anna@x.pl: adres zajęty
// Optional[User[id=2, email=olek@x.pl, name=Olek]], nr 9: Optional.empty
// OK   zły adres odrzucony
// OK   zły adres nie pyta DAO
// OK   nowy adres przyjęty
// OK   powtórka odrzucona` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Lista jest pusta, a w tabeli są dane.** DAO połknęło wyjątek i oddało pustą listę.\n- **Dwa konta na jeden adres.** Jest sprawdzenie w Javie, a brakuje `UNIQUE` w tabeli.\n- **Zmiana nazwy kolumny psuje pięć klas.** SQL jest poza DAO.\n- **Test zasady wymaga bazy.** Klasa z zasadami sama tworzy DAO albo połączenie.\n- **Nie da się cofnąć dwóch zapisów razem.** DAO samo woła `commit()`.\n- **Import wypisuje komunikaty dla strony.** Treść dla człowieka siedzi w DAO.\n- **Po kilku godzinach brakuje połączeń.** Metoda oddała `ResultSet` na zewnątrz i nikt go nie zamknął.' },
];
