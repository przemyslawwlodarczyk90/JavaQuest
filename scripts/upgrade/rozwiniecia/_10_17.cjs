// 10/17 Transakcje w warstwie usług: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Złożenie zamówienia to kilka zapisów. Mają się udać wszystkie albo żaden. Pilnuje tego usługa: ona zaczyna transakcję, podaje DAO wspólne połączenie i kończy przez `commit` albo `rollback`.\n\nPo tej lekcji będziesz umieć:\n\n- postawić granice transakcji we właściwym miejscu,\n- napisać raz `inTransaction` i używać go wszędzie,\n- przewidzieć, kiedy złapany wyjątek zatwierdzi połowę pracy,\n- ochronić dane przed zmianami dwóch osób naraz.' },
    2: { t: 'Transakcja zaczyna się przed pierwszym zapisem i kończy po ostatnim. Tylko usługa wie, które zapisy należą do jednego zadania.\n\nDAO nie robi `commit`. Gdyby zrobiło, zatwierdziłoby połowę cudzej pracy, a późniejszy `rollback` cofnąłby już tylko resztę.\n\nTransakcja należy do połączenia, a nie do metody ani wątku. Dlatego wszystkie DAO muszą dostać to samo `Connection`.' },
    3: { t: 'Umowę o starym mieszkaniu kończysz dopiero wtedy, gdy nowe jest pewne. Gdy coś się nie uda, zostajesz tam, gdzie byłeś. Najgorsze jest „pomiędzy”: stare oddane, a nowego nie ma. Transakcja nie pozwala na „pomiędzy”.\n\nDobry sprawdzian: wyobraź sobie brak prądu po każdej linii metody. Czy dane w bazie nadal mają sens?' },
    4: { t: 'Zamówienie na 99 sztuk, a w magazynie jest 10. Bez transakcji zostaje zamówienie, którego nikt nie wyśle. Z transakcją znika także zapis, który wcześniej się udał:' },
    5: { t: 'Napisz to raz i używaj wszędzie. Kolejność jest ważna: najpierw `commit` lub `rollback`, a dopiero potem oddanie połączenia. `throw e` też jest konieczne, bo bez niego wołający uzna, że wszystko się udało. Wynik wychodzi dopiero po `commit`, więc oddany numer zamówienia na pewno istnieje w bazie:' },
    6: { t: 'Każde DAO dostaje to samo `connection` i nie zamyka go. Zwróć uwagę na `if`: `UPDATE`, który zmienił 0 wierszy, nie rzuca wyjątku, więc usługa musi zrobić to sama. Zamówienie, pozycja i stan towaru zatwierdzą się razem albo wcale:' },
    7: { t: '`inTransaction` rozpoznaje porażkę po wyjątku. Jeśli złapiesz go w środku i nic nie zrobisz, nastąpi `commit`. Zwykłe `return` też jest dla niej udanym końcem, nawet gdy oddajesz `false`. Zasada jest prosta: w środku transakcji wyjątku albo nie łap, albo rzuć go dalej. Jedyny wyjątek od niej to cofnięcie do savepointu, gdy krok nie jest konieczny:' },
    8: { t: 'Transakcja nie ustawia ludzi w kolejce. Gdy odczytasz stan, policzysz w Javie i zapiszesz, możesz skasować czyjąś zmianę.\n\nTrzy sposoby: policz w samym `UPDATE`, sprawdź numer wersji albo zablokuj wiersz przez `SELECT … FOR UPDATE`.\n\nDwa równoczesne `UPDATE` tego samego wiersza baza sama ustawi po kolei: drugi czeka, aż pierwszy zakończy transakcję. Dlatego gorące wiersze, np. stan popularnego towaru, zmieniaj na końcu.' },
    9: { t: '- Spring: `@Transactional` nad publiczną metodą usługi robi to, co `inTransaction`.\n- Hibernate: jedna sesja na transakcję.\n- Bazy: kod `40001` prosi o powtórzenie całej transakcji.\n- Duże importy: jedna transakcja jest szybsza niż tysiąc małych, bo zapis na dysk potwierdza się raz.\n- Rekrutacja: „gdzie umieścisz granicę transakcji i dlaczego?”.' },
    10: { t: '- Jedno DAO bierze własne połączenie: jego zapis nie zostanie cofnięty.\n- Złapany i pominięty wyjątek: połowa pracy zatwierdzona.\n- E-mail lub płatność w środku: `rollback` ich nie cofnie.\n- Długa transakcja: trzyma połączenie i blokady.\n- Powtórzenie samego `commit` zamiast całej pracy.\n- `CREATE TABLE` w środku: w H2, MySQL i Oracle zatwierdza to, co było wcześniej.\n- Spring domyślnie nie cofa po wyjątku sprawdzanym, np. `IOException`.' },
    11: { t: 'Metoda oddaje „false”, a zamówienie zostaje w bazie. Klient widzi odmowę, a magazyn pakuje paczkę. Kod wygląda na staranny, bo przecież obsługuje wyjątek. Tak samo działa `if (brak) return false;` po zapisie: zwykłe wyjście z lambdy to dla transakcji sukces:' },
    12: { t: 'Najpierw rollback, a dopiero potem odpowiedź dla klienta. Wyjątek przechodzi przez `inTransaction` i dopiero za nią zamienia się w zwykły wynik. Własny typ `OutOfStockException` pozwala odróżnić odmowę od awarii bazy, której tu nie łapiemy:' },
    13: { t: '- Kroki, które razem mają sens: jedna transakcja.\n- Sto niezależnych zamówień z pliku: osobna transakcja dla każdego albo porcje.\n- Dziennik prób, który ma zostać: osobna transakcja na drugim połączeniu.\n- Kod `40001` lub zakleszczenie: powtórz całość, najwyżej kilka razy, z losową przerwą.\n- Brak towaru, powtórzony e-mail: nie powtarzaj, powiedz klientowi.\n- E-mail i płatność: po zatwierdzeniu.' },
    14: { t: 'Granice transakcji wyznacza usługa. Wszystkie DAO dostają to samo połączenie, a wyjątek oznacza `rollback`. Zawsze sprawdzaj, ile wierszy zmieniono, bo baza nie uzna zera za błąd. Transakcja ma być krótka i bez obcych serwerów w środku.' },
  },
  o: {
    14: { A: 'Żeby baza szybciej wykonywała commit', C: 'Żeby nie trzeba było obsługiwać wyjątków' },
    17: { C: 'Wycofa e-mail, jeśli klient go nie otworzył', D: 'Nie zadziała, bo transakcja już się skończyła' },
    18: { C: 'Tylko serwer płatności' },
    19: { D: 'Nic, bo baza sama powtarza transakcje' },
    21: { D: 'Ze zbyt małej puli połączeń' },
    22: { C: 'Wydłużyć limit czekania na blokadę' },
    23: { D: 'synchronized na metodzie zapisu' },
    24: { D: 'Zawsze, bo blokady nic nie kosztują' },
    25: { C: 'Metoda wykona się jeszcze raz', D: 'Spring zamieni go na SQLException i cofnie' },
    27: { C: 'Własna transakcja, niezależna od pozostałych', D: 'Błąd kompilacji' },
    28: { D: 'Tyle, ile metod DAO zostanie wywołanych' },
    30: { C: 'Pula oddała połączenie innej metodzie' },
    32: { B: 'Usunąć wszystkie wiersze i wczytać od nowa', D: 'Wykonać rollback poprzedniego uruchomienia' },
    33: { D: 'Zapisały się tylko pierwsze polecenia' },
    34: { C: 'Zmiana hasła i odczyt listy produktów' },
    35: { B: 'Otworzyć plik w osobnym wątku transakcji', D: 'Wczytywać po jednym wierszu między zapisami' },
    38: { B: 'Bo setAutoCommit(true) usuwa savepointy', C: 'Bo rollback po commit rzuca zawsze wyjątek' },
    39: { C: 'Żaden, wystarczy oddać false', D: 'Oba osobno, w dwóch wątkach' },
    40: { D: 'inTransaction wykona commit po rollback' },
    41: { C: 'Po ostatnim zapisie, tuż przed commit', D: 'W środku, bo inaczej stan się zmieni' },
    43: { C: 'Jest wołane tylko z klasy z @Service', D: 'Samo bierze połączenie z puli' },
    45: { A: 'Bo wymaga osobnego połączenia', C: 'Bo rollback usunie wtedy całą bazę', D: 'Bo nowa tabela jest widoczna dopiero po restarcie' },
    46: { A: 'Hasło wygasło w trakcie pracy', B: 'Baza zatwierdziła transakcję przed czasem' },
    47: { B: 'setAutoCommit(true) po błędzie', C: 'Powtórzenie tego samego INSERT', D: 'Dłuższy limit czasu transakcji' },
    48: { D: 'Na kontrolerze, bo tam zaczyna się prośba' },
    53: { C: 'Policzyć raport najpierw, trzymając blokadę towaru', D: 'Zrobić savepoint przed każdym wierszem raportu' },
    54: { B: 'Zmierzyć czas metody', C: 'Zobaczyć, czy w logu nie ma błędów' },
    55: { B: 'Połączenie odda dane z poprzedniego testu', D: 'Baza wykona wtedy ukryty rollback' },
    56: { A: 'Złej składni SQL', B: 'Braku towaru na stanie', D: 'Błędów w metodach prywatnych' },
    57: { C: 'Żeby baza zatwierdziła ją, gdy czas minie', D: 'Żeby inni mogli odczytać niezatwierdzone dane' },
    59: { C: 'Jedno połączenie JDBC do obu baz' },
    60: { B: 'Powtarza krok bez końca', D: 'Wykonuje rollback na wszystkich systemach' },
    62: { B: 'Wczytać zamówienie dwa razy przed zmianą', C: 'Wyłączyć przycisk po pierwszym kliknięciu' },
    63: { B: 'Baza usuwa puste zamówienia nocą', C: 'Sterownik rezerwuje numery dla każdej tabeli', D: 'DAO pomija numery zajęte przez klientów' },
    64: { B: 'Wykona się dopiero po commit', D: 'Zostanie cofnięty razem z transakcją' },
    66: { A: 'commit można wołać tylko raz na połączenie', C: 'commit zwolni za mało blokad' },
    67: { D: 'Liczbę zmienionych wierszy' },
    69: { A: 'Jedno, bo transakcja jest wspólna', D: 'Zero, bo nowa transakcja czeka na starą' },
    70: { C: 'Pozycje bez zamówienia' },
    72: { B: 'Lambda wykonała się dwa razy naraz', D: 'inTransaction kopiuje listę przed każdą próbą' },
    73: { C: 'Raz, natychmiast i bez przerwy', D: 'Wcale, 40001 to błąd składni' },
    74: { A: 'Na brak możliwości zapisu z kilku połączeń', B: 'Na wyłączenie indeksów' },
    75: { C: 'Sprawdzić, które metody nie oddają wyniku', D: 'Szukać metod z więcej niż jednym SELECT' },
    76: { B: 'Tak, osobna na INSERT i osobna na odczyt numeru' },
    77: { D: 'Z autocommit, bo blokady zwalniają się po każdym wierszu' },
    79: { D: 'Punkty przez REQUIRED w tej samej transakcji' },
    80: { A: 'Pełne dane klienta', B: 'Adres bazy razem z hasłem', D: 'Sam tekst „błąd zapisu”' },
    81: { A: 'rollback nie działa dla INSERT', C: 'Kontroler wykonał drugą transakcję', D: 'commit wykonuje się dopiero po odpowiedzi' },
    82: { B: 'synchronized nie działa z lambdą', C: 'Blokada znika po pierwszym zapytaniu' },
    84: { A: 'Zatwierdza zapisy bez czekania na dysk', B: 'Blokuje odczytane wiersze przed innymi' },
    85: { C: 'Druga dostanie wyjątek o zajętym polu', D: 'Druga sama otworzy nowe połączenie' },
    86: { A: 'Zamiana lambdy na zwykłą metodę', B: 'Mniej kolumn w SELECT', C: 'Zamiana List na Set' },
    87: { B: 'Zbyt długiej lambdy', C: 'Braku komentarzy w SQL', D: 'Zbyt dużej liczby DAO' },
    88: { B: 'Druga dołącza do pierwszej jak w Springu' },
    89: { C: 'Zewnętrzna przejmie zmianę wewnętrznej', D: 'Baza cofnie obie po wykryciu koła' },
    90: { A: 'commit się cofnął', B: 'SELECT wykonał się przed commit', C: 'Zamówienie jest jeszcze zablokowane' },
    91: { C: 'Uznać, że się udało, bo nie było wyjątku', D: 'Powtórzyć w pętli z tą samą wersją' },
    92: { A: 'Bo klasa Exception nie może mieć opisu', D: 'Bo JDBC łapie tylko RuntimeException' },
    93: { A: 'Tak, i trzeba uruchomić bazę ponownie', C: 'Tak, bo po nim nie działa rollback', D: 'Nie, bo inTransaction pomija wyjątki' },
    94: { A: 'Czy połączenie wróciło już do puli', B: 'Czy wysłano e-mail do klienta' },
    95: { C: 'Pobranie się cofnie, bo wpłata się nie udała', D: 'Powstanie nowe konto z tą kwotą' },
    96: { A: 'rollback po ponownym uruchomieniu programu', D: 'Nikt, bo klient zamówi jeszcze raz' },
    97: { C: 'Izolacja decyduje, czy rollback cofa INSERT', D: 'Izolacja dotyczy tylko połączeń z jednej puli' },
    98: { A: 'Obejmuje całą sesję użytkownika' },
    99: { C: 'Reguły, zapisy, początek, commit', D: 'Początek, zapisy, wiadomości, commit' },
  },
  w: {
    1: 'Commit w DAO zatwierdziłby połowę zamówienia, zanim inne DAO skończą. Baza też nie zgadnie, gdzie kończy się zadanie, bo widzi tylko kolejne polecenia. Kontroler zajmuje się prośbą, a nie zapisami.',
    2: 'Oba były w jednej transakcji, więc oba zniknęły. rollback cofa wszystko od ostatniego commit, a nie tylko ostatnie polecenie. Pojedynczy krok cofniesz dopiero przez savepoint.',
    3: 'Zapis zatwierdził się od razu, więc nie było czego cofać. H2 pomija taki rollback po cichu, a PostgreSQL zgłosi wyjątek. To groźny błąd, bo metoda wygląda na transakcyjną.',
    4: 'Zmiana autocommit w trakcie transakcji zatwierdza ją, tak mówi dokumentacja JDBC. Rollback przychodzi już za późno. Najpierw commit lub rollback, dopiero potem przywróć ustawienie.',
    5: 'Pierwszy zapis się udał i commit go zatwierdził. Transakcja nie wie o pominiętym wyjątku, bo cofa dopiero Twój kod. PostgreSQL po błędzie i tak odmówi dalszej pracy i cofnie całość.',
    6: 'Olek liczył od 100, które odczytał przed zmianą Anny, i nadpisał jej wynik. 30 zł zniknęło bez żadnego błędu. To zgubiona zmiana (lost update), a sama transakcja przed nią nie chroni.',
    7: 'saldo = saldo - 20 liczy od wartości w chwili zapisu, a nie od tej sprzed chwili: 100 − 30 − 20 = 50. Zmiana Anny zostaje. Dlatego liczenie najlepiej zostawić bazie.',
    8: 'Pierwszy zmienił wersję na 2, więc drugi szukał wersji 1 i nic nie znalazł. Zero oznacza konflikt: ktoś zapisał wcześniej. Bez sprawdzenia wyniku zmiana drugiej osoby przepadnie po cichu.',
    9: 'rollback(savepoint) cofa tylko to, co było po nim, czyli wiersz 2. Transakcja trwa dalej, a commit zatwierdza pierwszy. Zwykły rollback() bez parametru cofnąłby oba.',
    10: 'Osobne połączenie to osobna transakcja, tu z autocommit, więc wpis zapisał się od razu. Rollback na main go nie dotyczy. Dla dziennika prób o to chodzi, a dla pozycji zamówienia to błąd.',
    11: 'Licznik numerów nie cofa się razem z transakcją, więc 1 przepadło, a następne dostało 2. Dziury w numerach są normalne, więc nie używaj ich jako numerów faktur.',
    12: 'Własne zmiany widać od razu, także przed zatwierdzeniem, bo to ta sama transakcja. Inni zobaczą je dopiero po commit. Test na tym samym połączeniu może więc nie zauważyć braku commit.',
    13: 'Usługa cofa tylko swoje połączenie, a tamten zapis zatwierdził się sam, na innym. Sprawdziliśmy to na H2: po rollback został. O tym błędzie jest cała następna lekcja.',
    14: 'Trudny kod jest napisany i sprawdzony raz. Reszta podaje tylko, co ma się wykonać. Przy dwudziestu kopiach w jednej zabraknie kiedyś rollback albo throw, a wyjdzie to dopiero przy awarii.',
    15: 'false to dla niej zwykły wynik, a brak wyjątku znaczy sukces, więc nastąpi commit. Klient dostanie odmowę, a zamówienie zostanie. Rzuć własny wyjątek, np. OutOfStockException, i złap go na zewnątrz.',
    16: 'Wtedy baza jest czysta, a odpowiedź zgodna z prawdą. Złapany w lambdzie nie dotrze do inTransaction i nastąpi commit. Złapany w DAO zamieni się w false, które łatwo pominąć.',
    17: 'Rollback działa tylko w bazie, a poczta nie wie o transakcji. Klient ma potwierdzenie zamówienia, którego nie ma. Skutki na zewnątrz rób po commit albo zapisz jako zadanie do wysłania.',
    18: 'Transakcja trzyma przez 5 sekund połączenie i zablokowane wiersze, choć nic nie robi w bazie. Zapisz stan „czeka na płatność”, zatwierdź i dopiero wołaj obcy serwer.',
    19: 'Baza cofnęła transakcję, więc jej odczyty są nieważne, a dane mogły się zmienić. Powtórzenie samego UPDATE zapisałoby stary wynik. Ustal limit prób i losową przerwę.',
    20: 'Ta sama prośba da ten sam wynik, bo e-mail nadal jest zajęty, a towaru nadal nie ma. Powiedz klientowi, co poprawić. Zakleszczenie i 40001 to pech w czasie, więc druga próba ma sens.',
    21: 'Pierwszy zablokował konto A i czeka na B, drugi odwrotnie, więc żaden nie ruszy. Baza wykrywa koło i cofa jedną z transakcji. Ta druga może wtedy dokończyć.',
    22: 'Gdy wszyscy idą tą samą drogą, koło nie powstanie: drugi czeka już na pierwszym koncie. Dłuższy limit tylko wydłuża czekanie. Obsługę 40001 i tak zostaw, bo są też inne powody.',
    23: 'Przy zapisie porównujesz wersję z tą sprzed edycji i od razu wiesz, że ktoś był szybszy. Otwarta transakcja trzymałaby połączenie i blokadę, a ktoś może pójść na obiad.',
    24: 'Blokada ustawia chętnych w kolejce, więc nikt nie traci pracy. Przy częstych konfliktach wersja powodowałaby wiele powtórek. Przy długiej edycji jest odwrotnie: blokada zatrzymałaby wszystkich.',
    25: 'Domyślnie cofają RuntimeException i Error, a wyjątek sprawdzany Spring traktuje jak przewidziany wynik. Dodaj rollbackFor = Exception.class albo użyj wyjątku niesprawdzanego.',
    26: 'Adnotację obsługuje obiekt stojący przed usługą, a this. go omija, więc nikt nie zaczyna transakcji. Nie ma też żadnego ostrzeżenia. Oznacz metodę zewnętrzną albo wydziel klasę.',
    27: 'Pośrednik przechwytuje wywołania z zewnątrz, a prywatnej metody nikt z zewnątrz nie zawoła. Program się skompiluje i ruszy, tylko bez transakcji. Umieść adnotację na publicznej metodzie usługi.',
    28: 'Domyślne REQUIRED dołącza do istniejącej transakcji, a nową zaczyna tylko wtedy, gdy żadnej nie ma. Skutek: błąd w B cofnie też zapisy A. Osobną daje REQUIRES_NEW.',
    29: 'Tworzy osobną transakcję na drugim połączeniu, więc zatwierdza się niezależnie od głównej. Pamiętaj o wielkości puli, bo pierwsze połączenie w tym czasie czeka.',
    30: 'B rzuciła wyjątek i Spring zapamiętał, że wspólna transakcja ma zostać cofnięta. Złapanie nie usuwa oznaczenia, więc commit na końcu się nie udaje. Jeśli B ma być niezależna, daj jej osobną transakcję.',
    31: 'Jedna transakcja znaczy „wszystko albo nic”, więc 9999 dobrych zamówień też zniknie. Niezależne zamówienia zatwierdzaj osobno lub w porcjach, a błędne odkładaj na listę do poprawy.',
    32: 'Zatwierdzone porcje zostały, więc start od początku doda je drugi raz. Zapisuj postęp w tej samej transakcji co porcję albo używaj klucza, który odrzuci powtórki.',
    33: 'Baza mogła zatwierdzić, a zginęła tylko odpowiedź. Powtórka na ślepo da dwa zamówienia, a brak powtórki może zgubić jedyne. Klucz prośby z UNIQUE pozwala bezpiecznie spróbować jeszcze raz.',
    34: 'Pieniądze nie mogą zniknąć po drodze, więc oba zapisy mają sens tylko razem. Pozostałe pary są od siebie niezależne lub wychodzą poza bazę, a e-maila rollback nie cofnie.',
    35: 'Czytanie z dysku nie potrzebuje bazy, a w transakcji trzyma połączenie i blokady. Wczytaj i sprawdź dane wcześniej. W transakcji zostaw tylko to, co dotyczy bazy.',
    36: 'Lista i suma pod nią będą się zgadzać, bo oba zapytania widzą ten sam moment. Na READ COMMITTED ktoś mógłby dopisać wiersz pomiędzy. Szybkości samo to nie zmienia.',
    37: 'Każde zapytanie widzi stan ze swojego początku, a nie z początku transakcji. To domyślny poziom w PostgreSQL. SELECT nie blokuje zapisów innych, więc nie licz na stały wynik.',
    38: 'Tak mówi dokumentacja JDBC: zmiana ustawienia w trakcie transakcji ją zatwierdza. W finally jest już po commit albo rollback, więc tam przełączenie jest bezpieczne.',
    39: 'Drugi zwykle mówi tylko „połączenie zamknięte”, a prawdziwa przyczyna jest w pierwszym. addSuppressed zachowa oba w jednym śladzie. Rzucony sam z catch zasłoniłby ten ważniejszy.',
    40: 'Wyjątek zniknął w catch, więc metoda kończy się zwyczajnie. Klient zobaczy „dziękujemy za zakup”, a zamówienia nie ma. Dane są poprawne, ale odpowiedź kłamie.',
    41: 'To zwykłe porównanie liczby, a w środku trzymałoby połączenie bez potrzeby. Zła prośba nie zajmie wtedy miejsca w puli. Do bazy idą tylko sprawdzenia, które jej potrzebują.',
    42: 'Wcześniejsze sprawdzenie służy tylko do szybkiej, miłej odpowiedzi. Zwykły SELECT niczego nie rezerwuje, więc ktoś może kupić ostatnią sztukę chwilę później. Rozstrzyga dopiero UPDATE … WHERE sztuk >= ?.',
    43: 'Kto otworzył i zaczął, ten kończy i zamyka. Parametr Connection mówi to wprost. DAO, które zamknie cudze połączenie, sprawi, że następny krok dostanie wyjątek.',
    44: 'commit zatwierdza wszystko od początku transakcji, także zapisy innych DAO. Późniejszy rollback cofnie już tylko to, co było po nim. W naszej próbie pierwszy wiersz został.',
    45: 'H2 i Oracle też zatwierdzają przy takich poleceniach: w naszej próbie wiersz sprzed CREATE TABLE przetrwał rollback. PostgreSQL potrafi je cofnąć. Zmiany tabel rób osobno, w migracjach.',
    46: 'PostgreSQL po błędzie odrzuca kolejne polecenia w tej transakcji, żeby nie budować na zepsutym stanie. Szukaj pierwszego błędu w logu, a nie tego, bo ten jest tylko skutkiem.',
    47: 'Bez savepointu PostgreSQL odrzuci każde następne polecenie z kodem 25P02. Po rollback do savepoint transakcja znów działa. Prostsze bywa INSERT … ON CONFLICT DO NOTHING.',
    48: 'Tam widać całe zadanie, więc granica obejmuje wszystkie kroki. Dodaj: krótko, bez wywołań sieciowych w środku, z uwagą na wyjątki sprawdzane i wywołanie przez this.',
    49: 'Oba odczyty widzą zatwierdzoną wartość 100, a zapisy są po kolei, więc drugi wygrywa. Potrzebny jest UPDATE liczący w bazie, wersja, blokada albo wyższa izolacja z powtórką.',
    50: 'Jedno polecenie bez odczytu w Javie, a baza ustawi równoczesne zmiany po kolei. Wersja i powtórki też zadziałają, ale przy popularnej stronie konfliktów byłoby mnóstwo.',
    51: 'Pierwsza trzyma blokadę wiersza do końca transakcji. W naszej próbie druga czekała ok. 400 ms, aż do commit. Długa transakcja zatrzymuje więc innych, a po limicie druga dostaje wyjątek.',
    52: 'Baza musi móc cofnąć zmianę, więc nikt inny nie może ruszyć wiersza wcześniej. Koniec samego UPDATE nic nie zwalnia. Dlatego gorące wiersze, np. stan popularnego towaru, zmieniaj na końcu.',
    53: 'Błąd raportu cofnąłby zakup, a towar byłby dłużej zablokowany. Raport nie jest częścią zakupu i można go policzyć ponownie. Jedna transakcja jest dobra tylko dla kroków, które mają sens razem.',
    54: 'Awaria na końcu sprawdza najwięcej: wszystkie wcześniejsze zapisy muszą zniknąć. Stan czytaj osobnym połączeniem, żeby widzieć tylko zatwierdzone dane. Samo słowo rollback w kodzie nic nie dowodzi.',
    55: 'Własne zmiany widać przed zatwierdzeniem, więc usługa mogła zapomnieć o commit, a test i tak przejdzie. Na serwerze zamówienie zniknie. Czytaj wynik nowym połączeniem.',
    56: 'Do commit nigdy nie dochodzi, więc nie zadziałają ograniczenia sprawdzane na końcu transakcji ani zdarzenia po commit. Składnia SQL wyjdzie normalnie. Dodaj choć jeden test z prawdziwym commit.',
    57: 'Po limicie transakcja jest cofana, a blokady znikają, więc inni mogą pracować. W Springu @Transactional(timeout = 5), w bazie np. lock_timeout i statement_timeout.',
    58: 'Dysk nie bierze udziału w transakcji, więc rollback nie wie o pliku. Zapisz go najpierw pod nazwą tymczasową, a po commit zmień nazwę. Osierocone pliki usuwaj okresowo.',
    59: 'To wzorzec outbox: zadanie zapisuje się w jednej transakcji z danymi, więc nie zginie. Między dwoma commit może paść program i dane się rozjadą. Rollback po commit nic już nie cofnie.',
    60: 'Zatwierdzonych zmian nie da się cofnąć przez rollback, więc naprawia się je nową operacją, np. zwrotem pieniędzy. Te kroki też mogą zawieść, więc muszą dać się powtórzyć.',
    61: 'Pozycje wskazują na zamówienie, więc baza nie pozwoli zostawić ich bez niego (23503). Usuwaj najpierw dzieci. W transakcji taki błąd cofnie też wcześniejsze kroki, i dobrze.',
    62: 'UPDATE … WHERE id = ? AND status = \'NOWE\' uda się tylko raz: w naszej próbie dał 1, a potem 0. Wyłączony przycisk nie wystarczy, bo prośba może przyjść dwa razy z sieci.',
    63: 'Licznik nie czeka na inne transakcje i nie cofa się z nimi, więc jest szybki. Brakujący numer nie znaczy, że ktoś coś usunął. Faktury bez dziur wymagają osobnego licznika w tabeli.',
    64: 'W Springu połączenie jest przypięte do wątku, więc nowy wątek dostaje inne i zatwierdza sam. Rollback go nie obejmie. Dzielenie jednego połączenia między wątki też jest złym pomysłem.',
    65: 'Drugi wątek ma inne połączenie, a przed commit dane widzi tylko pierwsza transakcja. Czasem zdąży, czasem nie, więc błąd jest losowy. Uruchom pracę po commit, np. przez @TransactionalEventListener.',
    66: 'Po commit zaczyna się nowa transakcja, więc nieudany ostatni krok nie cofnie poprzednich. Zysk to milisekundy, a skutkiem jest połowa zadania w bazie. Commit dawaj po wszystkich krokach.',
    67: 'Wynik wychodzi dopiero po commit, więc numer zamówienia, który dostałeś, naprawdę istnieje. Jeśli commit zawiedzie, zobaczysz wyjątek. Połączenie jest już wtedy zamknięte.',
    68: 'Leniwy strumień czyta z bazy dopiero przy użyciu, a inTransaction zdążyła oddać połączenie. W naszej próbie był to błąd 90007. Zbierz wyniki do listy, zanim lambda się skończy.',
    69: 'Zewnętrzna transakcja czeka z otwartym połączeniem, a wewnętrzna bierze drugie. Przy 10 prośbach naraz każda trzyma jedno i czeka na następne, więc mogą wszystkie utknąć.',
    70: 'return to zwykły koniec, więc nastąpi commit i zamówienie bez towaru zostaje. Cofnięcie wywołuje tylko wyjątek. Sprawdź przed zapisem albo rzuć własny wyjątek.',
    71: 'Wiersz popularnego towaru jest wtedy zablokowany najkrócej, bo zaraz potem jest commit. Ceną jest później wykryty brak sztuk i cofnięcie zamówienia. Przy rzadkim towarze lepiej sprawdzić stan wcześniej.',
    72: 'Lista żyje w pamięci programu, a rollback zna tylko bazę, więc pierwszy wpis został. Zmienne ustawiaj w środku od nowa przy każdej próbie albo dopiero po sukcesie.',
    73: 'Losowa przerwa sprawia, że dwie transakcje nie zderzą się znowu w tej samej chwili. Limit chroni przed kręceniem się w kółko, gdy baza jest przeciążona. Po ostatniej próbie oddaj błąd.',
    74: 'Baza pozwala działać równolegle, ale gdy wynik nie pasuje do żadnej kolejności, przerywa jedną transakcję. To najmocniejsza ochrona, ale program musi umieć powtarzać każdą operację.',
    75: 'Dwa zapisy bez wspólnej transakcji to miejsce, w którym awaria zostawi połowę pracy. W testach dodaj błąd między krokami i sprawdź, co zostało. Same odczyty nie są tu groźne.',
    76: 'Autocommit robi z niego małą transakcję: wiersz albo jest cały, albo go nie ma. Zmieni się to, gdy dodasz drugi krok, więc wtedy od razu pomyśl o inTransaction.',
    77: 'Każdy commit czeka na dysk. W naszej próbie 3000 wierszy w pliku H2 zajęło 450 ms z autocommit i 27 ms w jednej transakcji. Dodaj też wsadowe wykonywanie (addBatch).',
    78: 'Error omija catch, ale try z zasobem i tak oddaje połączenie, a Hikari cofa to, co niezatwierdzone. Przy zwykłym połączeniu wynik zależy od sterownika. Pewniej dopisać Error do catch.',
    79: 'Zakup jest ważniejszy, więc błąd punktów nie może go cofnąć. Zadanie dodania punktów powtórzysz później. Zapytaj sklep, które kroki są konieczne: to decyzja biznesowa, a nie techniczna.',
    80: 'Po nich poznasz, która operacja się zderza i jak często. Rosnąca liczba powtórek pokaże gorące miejsce, zanim klienci zaczną narzekać. Haseł i danych klientów w logu nie zapisuj.',
    81: 'commit już był, więc zamówienie istnieje, a wyjątek z późniejszego kroku wygląda jak porażka całości. Klient zamówi drugi raz. Błędy po commit obsłuż osobno.',
    82: 'Blokada żyje w pamięci jednej kopii, a druga ma własną, więc obie sprzedadzą ostatnią sztukę. Wspólnym miejscem dla wszystkich jest baza, więc tam sprawdzaj warunek.',
    83: 'Nie ma zmian, więc wynik jest ten sam. Otwarta transakcja, nawet z samym SELECT, przeszkadza PostgreSQL w sprzątaniu starych wersji wierszy i trzyma połączenie.',
    84: 'PostgreSQL odrzuci wtedy zapis, a Hibernate nie szuka zmian, więc pracuje szybciej. W innych bazach bywa to tylko wskazówką. Pewną ochronę daje konto bez prawa zapisu.',
    85: 'Usługa jest jedna, więc pole też, a druga prośba nadpisze połączenie pierwszej. commit jednej zatwierdzi pół pracy drugiej. Połączenie ma żyć jako zmienna lokalna lub parametr lambdy.',
    86: 'Zapytania trwają milisekundy, a obcy serwer sekundy, i to on decyduje o długości blokad. Drobne poprawki w kodzie Javy to mikrosekundy. Najpierw usuń największe czekanie.',
    87: 'Zapytania są takie same, więc te 8 s to czekanie na kogoś. Sprawdź, co działo się obok w tych rzadkich chwilach. Średnia to ukryje, dlatego patrz na najwolniejsze przypadki.',
    88: 'Każda bierze własne połączenie z puli, więc wewnętrzna zatwierdzi się, nawet gdy zewnętrzna się cofnie. Dołączanie potrafi Spring, a nasza prosta metoda nie. Podawaj połączenie dalej.',
    89: 'Baza widzi tylko, że druga czeka na blokadę, a nie wie, że pierwsza czeka w Javie, więc nie wykryje koła. W naszej próbie uratował dopiero limit czasu (HYT00).',
    90: 'Zmiana trafia do kopii chwilę później, a commit dotyczy bazy głównej. Zamówienie istnieje, tylko pytasz w złym miejscu. Oddaj dane, które masz w pamięci, albo czytaj z bazy głównej.',
    91: 'Zero znaczy, że ktoś zapisał wcześniej, a Twoja wersja jest stara. Zapis bez warunku skasowałby pracę tej osoby, a powtórka z tą samą wersją zawsze da zero.',
    92: 'Wyjątek sprawdzany trzeba by dopisać do każdej metody po drodze, a lambdy często go nie przyjmą. Do tego Spring domyślnie cofa transakcję właśnie po takich wyjątkach jak ten.',
    93: 'Wyjątek jest tu sygnałem „cofnij”, a powód może być zupełnie zwyczajny. Odmowę złap na zewnątrz i oddaj jako wynik. Awarię, np. zerwane połączenie, zapisz w logu.',
    94: 'UPDATE, który zmienił 0 wierszy, nie rzuca wyjątku, więc bez sprawdzenia zatwierdzisz niepełną pracę. E-mail i oddanie połączenia są dopiero po commit.',
    95: 'Zero wierszy to dla bazy poprawny wynik, więc nie ma błędu ani cofnięcia. W naszej próbie po takim „przelewie” zniknęło 30 zł. Usługa musi sprawdzić liczbę i rzucić wyjątek.',
    96: 'Stan pośredni został już zatwierdzony, więc rollback go nie dotyczy, a dla bazy to zwykły wiersz. Jeśli praca nie mieści się w jednej transakcji, potrzebuje stanów i sprzątania.',
    97: 'Baza ukrywa więcej cudzych zmian, więc częściej musi kazać czekać albo przerwać transakcję. Zostaw domyślną i podnoś ją tylko tam, gdzie masz konkretny powód.',
    98: 'Wyobraź sobie wyłączenie prądu po każdej linii. Jeśli w którymś miejscu zostaje np. zamówienie bez pozycji, granica jest za wąska. Zbyt szeroka z kolei blokuje innych.',
    99: 'Przed transakcją to, co tanie i nie zmienia danych. Po niej to, czego nie da się cofnąć. W środku zostają same zapisy, więc transakcja trwa milisekundy.',
    100: 'Do tego krótko i ze sprawdzeniem liczby zmienionych wierszy. Commit w każdym DAO zostawia połowę pracy, a długa transakcja blokuje innych. E-maili i płatności rollback nie cofnie nigdy.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jedno nieudane zamówienie, pięć sposobów', t: 'Klient chce 99 sztuk, a w magazynie jest 10. Zamówienie zapisujemy jako pierwsze, a brak towaru wychodzi dopiero w drugim kroku. Zobacz, co zostaje w bazie.\n\n1. **Bez transakcji.** Zapis zamówienia zatwierdził się sam, zanim sprawdziliśmy towar. Zostaje zamówienie, którego nikt nie wyśle.\n2. **Transakcja i wyjątek.** `rollback` cofa wszystko, a wołający dostaje wyjątek.\n3. **Wyjątek złapany w środku.** Transakcja nie wie o kłopocie, więc robi `commit`. Skutek jest taki sam jak bez niej.\n4. **Dziennik w tej samej transakcji.** Wpis „próba nieudana” znika razem z zamówieniem. Po tygodniu nikt nie wie, że ktoś próbował kupić.\n5. **Dziennik osobno.** Zapisuje go druga transakcja na drugim połączeniu, już po cofnięciu pierwszej. Zamówienia nie ma, a ślad został.\n\nW punktach 1 i 3 stan bazy jest identyczny. Samo słowo „transakcja” w kodzie jeszcze niczego nie gwarantuje.', k: String.raw`import java.sql.*;

static final String URL = "jdbc:h2:mem:granice;DB_CLOSE_DELAY=-1";

static class OutOfStockException extends RuntimeException {
    OutOfStockException() { super("za mało sztuk"); }
}
interface Work<T> { T run(Connection c) throws SQLException; }

static <T> T inTransaction(Work<T> work) throws SQLException {
    try (Connection c = DriverManager.getConnection(URL)) {
        c.setAutoCommit(false);
        try {
            T result = work.run(c);
            c.commit();
            return result;
        } catch (SQLException | RuntimeException e) {
            c.rollback();
            throw e;
        }
    }
}
static int run(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p.executeUpdate();
    }
}
static int count(Connection c, String table) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM " + table)) { r.next(); return r.getInt(1); }
}

static boolean zamow(Connection c, int ile) throws SQLException {
    run(c, "INSERT INTO zamowienia (ile) VALUES (?)", ile);
    if (run(c, "UPDATE towary SET sztuk = sztuk - ? WHERE sztuk >= ?", ile, ile) == 0) throw new OutOfStockException();
    return true;
}

interface Sposob { boolean place(int ile) throws SQLException; }

static void proba(String nazwa, Sposob sposob) throws SQLException {
    String wynik;
    try {
        wynik = "wynik " + sposob.place(99);
    } catch (OutOfStockException e) {
        wynik = "wyjątek";
    }
    try (Connection c = DriverManager.getConnection(URL)) {
        System.out.println(nazwa + ": " + wynik + ", zamówienia " + count(c, "zamowienia") + ", dziennik " + count(c, "dziennik"));
        run(c, "DELETE FROM zamowienia");
        run(c, "DELETE FROM dziennik");
    }
}

try (Connection c = DriverManager.getConnection(URL)) {
    run(c, "CREATE TABLE towary (sztuk INT)");
    run(c, "CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, ile INT)");
    run(c, "CREATE TABLE dziennik (opis VARCHAR(60))");
    run(c, "INSERT INTO towary VALUES (10)");
}
proba("1. bez transakcji", ile -> {
    try (Connection c = DriverManager.getConnection(URL)) { return zamow(c, ile); }
});
proba("2. transakcja", ile -> inTransaction(c -> zamow(c, ile)));
proba("3. złapany w środku", ile -> inTransaction(c -> {
    try { return zamow(c, ile); } catch (OutOfStockException e) { return false; }
}));
proba("4. dziennik w środku", ile -> inTransaction(c -> {
    run(c, "INSERT INTO dziennik VALUES ('próba: ' || ?)", ile);
    return zamow(c, ile);
}));
proba("5. dziennik osobno", ile -> {
    try {
        return inTransaction(c -> zamow(c, ile));
    } catch (OutOfStockException e) {
        inTransaction(c -> run(c, "INSERT INTO dziennik VALUES ('próba: ' || ?)", ile));   // druga transakcja
        return false;
    }
});
// 1. bez transakcji: wyjątek, zamówienia 1, dziennik 0
// 2. transakcja: wyjątek, zamówienia 0, dziennik 0
// 3. złapany w środku: wynik false, zamówienia 1, dziennik 0
// 4. dziennik w środku: wyjątek, zamówienia 0, dziennik 0
// 5. dziennik osobno: wynik false, zamówienia 0, dziennik 1`,
    grafika: { plik: 'w-srodku-czy-po', svg: ['tabele', { title: 'W transakcji, przed nią czy po niej', alt: 'Tabela pięciu kroków zamówienia. Sprawdzenie formularza jest przed transakcją. Zapis zamówienia, pozycji i zmiana stanu są w środku. Dziennik nieudanych prób ma osobną transakcję. E-mail jest po zatwierdzeniu.', note: 'W środku tylko zapisy do tej samej bazy, które muszą udać się razem.', tables: [{ name: 'Kroki zamówienia', cols: ['krok', 'gdzie', 'dlaczego'], rows: [['sprawdzenie formularza', 'przed', 'nie potrzebuje bazy'], ['zamówienie i pozycje', 'w środku', 'razem albo wcale'], ['zmiana stanu', 'w środku, na końcu', 'krótka blokada wiersza'], ['dziennik nieudanych prób', 'osobna transakcja', 'ma przetrwać rollback'], ['e-mail', 'po commit', 'nie da się cofnąć']], cell: { '0,1': 'net', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '4,1': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zamów, anuluj, zmień cenę', t: 'Trzy operacje sklepu, każda w swojej transakcji. DAO dostają połączenie w parametrze i nigdy nie wołają `commit`.\n\n1. **`OrderDao.insert` oddaje numer.** Baza nadaje go sama, a my odczytujemy go przez `getGeneratedKeys()`. Następne kroki używają go w tej samej transakcji.\n2. **Anulowanie też jest transakcją.** Zmienia status i oddaje towar. Warunek `status = \'NOWE\'` pilnuje, żeby drugie kliknięcie nie oddało towaru jeszcze raz.\n3. **Zmiana ceny z numerem wersji.** Ktoś inny zmienił towar między naszym odczytem a zapisem. `UPDATE` z warunkiem na wersję zmienia 0 wierszy, więc zgłaszamy konflikt.\n4. **Powtórka.** Konflikt jest chwilowy, dlatego powtarzamy całą pracę od odczytu. Przerwa rośnie i jest trochę losowa, żeby dwie osoby nie zderzały się w kółko.\n\nBraku towaru nie powtarzamy. Za chwilę towaru nadal nie będzie, a klient tylko dłużej poczeka.', k: String.raw`import java.sql.*;

static final String URL = "jdbc:h2:mem:sklep17;DB_CLOSE_DELAY=-1";

static class OutOfStockException extends RuntimeException { }
static class ConflictException extends RuntimeException { }
interface Work<T> { T run(Connection c) throws SQLException; }

static <T> T inTransaction(Work<T> work) throws SQLException {
    try (Connection c = DriverManager.getConnection(URL)) {
        c.setAutoCommit(false);
        try {
            T result = work.run(c);
            c.commit();
            return result;
        } catch (SQLException | RuntimeException e) {
            c.rollback();
            throw e;
        }
    }
}
static <T> T withRetry(int attempts, Work<T> work) throws SQLException {
    for (int n = 1; ; n++) {
        try {
            return inTransaction(work);                       // za każdym razem nowa transakcja
        } catch (ConflictException e) {
            System.out.println("  próba " + n + ": konflikt");
            if (n == attempts) throw e;
            LockSupport.parkNanos((20L * n + ThreadLocalRandom.current().nextInt(20)) * 1_000_000);
        }
    }
}

static int run(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p.executeUpdate();
    }
}

record Product(int price, int stock, int version) { }

static class ProductDao {
    Product get(Connection c, int id) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT cena, sztuk, wersja FROM towary WHERE id = ?")) {
            p.setInt(1, id);
            try (ResultSet r = p.executeQuery()) { r.next(); return new Product(r.getInt(1), r.getInt(2), r.getInt(3)); }
        }
    }
    boolean take(Connection c, int id, int quantity) throws SQLException {
        return run(c, "UPDATE towary SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?", quantity, id, quantity) == 1;
    }
    void giveBack(Connection c, int id, int quantity) throws SQLException {
        run(c, "UPDATE towary SET sztuk = sztuk + ? WHERE id = ?", quantity, id);
    }
    boolean setPrice(Connection c, int id, int price, int version) throws SQLException {
        return run(c, "UPDATE towary SET cena = ?, wersja = wersja + 1 WHERE id = ? AND wersja = ?", price, id, version) == 1;
    }
}

static class OrderDao {
    int insert(Connection c, int productId, int quantity) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("INSERT INTO zamowienia (towar, ile) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
            p.setInt(1, productId);
            p.setInt(2, quantity);
            p.executeUpdate();
            try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); return keys.getInt(1); }
        }
    }
    boolean cancel(Connection c, int id) throws SQLException {
        return run(c, "UPDATE zamowienia SET status = 'ANULOWANE' WHERE id = ? AND status = 'NOWE'", id) == 1;
    }
    int quantity(Connection c, int id) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT ile FROM zamowienia WHERE id = ?")) {
            p.setInt(1, id);
            try (ResultSet r = p.executeQuery()) { r.next(); return r.getInt(1); }
        }
    }
}

record ShopService(ProductDao products, OrderDao orders) {
    int place(int productId, int quantity) throws SQLException {
        return inTransaction(c -> {
            int id = orders.insert(c, productId, quantity);
            if (!products.take(c, productId, quantity)) throw new OutOfStockException();
            return id;
        });
    }
    boolean cancel(int orderId, int productId) throws SQLException {
        return inTransaction(c -> {
            if (!orders.cancel(c, orderId)) return false;     // nic nie zmieniono, więc commit nie szkodzi
            products.giveBack(c, productId, orders.quantity(c, orderId));
            return true;
        });
    }
    void raisePrice(int productId, int amount, Runnable meanwhile) throws SQLException {
        withRetry(3, c -> {
            Product p = products.get(c, productId);
            meanwhile.run();                                  // tu wchodzi ktoś inny
            if (!products.setPrice(c, productId, p.price() + amount, p.version())) throw new ConflictException();
            return null;
        });
    }
}

static Product stan(ProductDao dao) throws SQLException { return inTransaction(c -> dao.get(c, 1)); }

inTransaction(c -> run(c, "CREATE TABLE towary (id INT PRIMARY KEY, cena INT, sztuk INT, wersja INT)"));
inTransaction(c -> run(c, "CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, towar INT, ile INT, status VARCHAR(10) DEFAULT 'NOWE')"));
inTransaction(c -> run(c, "INSERT INTO towary VALUES (1, 20, 10, 0)"));
ProductDao products = new ProductDao();
ShopService shop = new ShopService(products, new OrderDao());

int id = shop.place(1, 3);
System.out.println("zamówienie " + id + ", stan " + stan(products).stock());
try {
    shop.place(1, 99);
} catch (OutOfStockException e) {
    System.out.println("99 sztuk: odmowa, stan " + stan(products).stock());
}
System.out.println("anulowanie: " + shop.cancel(id, 1) + ", stan " + stan(products).stock());
System.out.println("drugie kliknięcie: " + shop.cancel(id, 1) + ", stan " + stan(products).stock());

AtomicBoolean raz = new AtomicBoolean(true);
shop.raisePrice(1, 5, () -> {
    if (!raz.getAndSet(false)) return;
    try {
        inTransaction(c -> products.setPrice(c, 1, 30, 0));   // inna osoba: z 20 na 30
    } catch (SQLException e) { throw new IllegalStateException(e); }
});
System.out.println("cena po obu zmianach: " + stan(products).price());
// zamówienie 1, stan 7
// 99 sztuk: odmowa, stan 7
// anulowanie: true, stan 10
// drugie kliknięcie: false, stan 10
//   próba 1: konflikt
// cena po obu zmianach: 35` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Klient widzi odmowę, a zamówienie jest w bazie.** Wyjątek złapano w środku transakcji albo zwrócono `false` po zapisie.\n- **`rollback` cofa tylko część zmian.** Jedno DAO wzięło własne połączenie albo samo zrobiło `commit`.\n- **W dzienniku nie ma nieudanych prób.** Wpis był w tej samej transakcji i zniknął razem z nią.\n- **Towar wraca do magazynu dwa razy.** Anulowanie nie sprawdza starego statusu w `UPDATE`.\n- **Zmiana jednej osoby znika bez błędu.** Odczyt, liczenie w Javie i zapis bez wersji lub blokady.\n- **Powtórka nic nie daje.** Powtarzasz sam zapis, a potrzebny jest nowy odczyt.\n- **Inni klienci czekają na ten sam towar.** Transakcja trwa długo, np. wysyła e-mail w środku.\n- **Po `CREATE TABLE` nie działa `rollback`.** H2 zatwierdziła wszystko, co było wcześniej.' },
];
