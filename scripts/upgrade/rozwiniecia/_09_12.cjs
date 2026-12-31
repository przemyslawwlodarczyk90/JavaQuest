// 09/12 try-with-resources w JDBC: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Serwis działa cały dzień, a wieczorem staje. W logu: „brak wolnych połączeń”. Winna jest jedna metoda, która po błędzie nie oddaje połączenia. W tej lekcji nauczysz się tak pisać kod, żeby połączenie wracało zawsze, także po wyjątku.\n\nPo tej lekcji będziesz umieć:\n\n- zamknąć połączenie, polecenie i wiersze bez jednej linii `finally`,\n- powiedzieć, co dzieje się po wyjątku i w jakiej kolejności,\n- oddać z metody dane zamiast zamkniętego `ResultSet`,\n- znaleźć miejsce, z którego uciekają połączenia.' },
    2: { t: '- `Connection`: połączenie z bazą, najcenniejsze, jest ich mało.\n- `PreparedStatement`: przygotowane polecenie.\n- `ResultSet`: wiersze, po których chodzisz.\n\nKażde z nich trzyma coś po stronie bazy, a tego Java sama nie posprząta: odśmiecanie pamięci rusza, gdy brakuje pamięci, a nie połączeń. Wszystkie trzy są `AutoCloseable`, więc wpisujesz je w nawias po `try`, a Java zamknie je sama. Nazywa się to `try-with-resources`. Zmienne z nawiasu istnieją tylko w tym bloku, więc nie użyjesz zamkniętego połączenia przez pomyłkę.' },
    3: { t: 'Najpierw zakładasz skarpety, potem buty. Zdejmujesz odwrotnie, bo buty są na wierzchu. Tak samo Java: otwiera połączenie, polecenie i wiersze, a zamyka wiersze, polecenie i połączenie. Wiersze żyją dzięki poleceniu, a polecenie dzięki połączeniu. Robi to także wtedy, gdy w środku coś pójdzie nie tak.' },
    4: { t: 'Błąd w środku nie przeskakuje zamykania. Najpierw zamknięcie, potem `catch`, a na końcu `finally`. Gdy przy zamykaniu poleci drugi wyjątek, Java dołączy go do pierwszego i znajdziesz go w `getSuppressed()`:' },
    5: { t: 'Parametr trzeba ustawić przed `executeQuery()`, dlatego są dwa bloki. W nawiasie mogą stać tylko zasoby, a `setInt()` nim nie jest. Gdy zapytanie nie ma parametrów, wystarczy jeden blok z trzema zasobami oddzielonymi średnikiem:' },
    6: { t: 'Ta metoda otwiera, zatwierdza, cofa i zamyka. Reszta programu podaje tylko, co zrobić. Wewnętrzny `try` jest potrzebny, bo w `catch` zewnętrznego połączenie byłoby już zamknięte i `rollback()` rzuciłby kolejny wyjątek. Kto używa takiej metody, nie może zapomnieć o zamknięciu, bo nigdy nie dostaje takiego zadania. Z lambdy zwracaj dane, a nie wiersze:' },
    7: { t: 'Serwis zwykle nie otwiera nowych połączeń, tylko pożycza je z puli. `close()` oddaje pożyczone. Kto go nie wywoła, zabiera je na zawsze. W naszej próbie pula miała dwa połączenia: po dwóch błędach bez `close()` trzecia osoba dostała „Connection is not available”. Ten sam kod z `try` powtórzony 20 razy nie zajął ani jednego. HikariCP pomoże znaleźć winnego: `leakDetectionThreshold` wypisze, gdzie pożyczono połączenie trzymane zbyt długo:' },
    8: { t: 'Każda klasa z `AutoCloseable` może stać w nawiasie po `try`, obok połączenia. `close()` nie musi niczego zamykać: może wypisać czas, zwolnić blokadę albo oddać rzecz do puli. Oto pomiar czasu:' },
    9: { t: '- Każda metoda z JDBC w serwisie.\n- Pule połączeń, np. HikariCP: `close()` znaczy „oddaj”.\n- Pliki, gniazda sieciowe, własne blokady.\n- Spring `JdbcTemplate`: otwiera i zamyka za Ciebie.\n- Rekrutacja: „co robi try-with-resources?” i „pula się skończyła, co sprawdzasz?”.' },
    10: { t: '- Metoda zwraca `ResultSet`: wywołujący dostaje już zamknięty.\n- `prepareStatement()` w pętli bez zamykania: tysiące otwartych poleceń.\n- Drugie zapytanie na tym samym `Statement` zamyka poprzedni `ResultSet`.\n- `close()` nie zatwierdza. Bez `commit()` zmiany mogą przepaść.\n- Metoda, która trzyma połączenie, woła drugą, a ta bierze następne. Przy pełnej puli obie czekają.\n- Puste `catch` przy zamykaniu ukrywa prawdziwy kłopot.' },
    11: { t: 'Gdy zapytanie się nie uda, do `close()` nikt nie dojdzie. Zwykłe testy tego nie pokażą, bo w nich zapytanie się udaje. Przeniesienie trzech `close()` do `finally` też nie wystarczy: gdy pierwsze rzuci wyjątek, dwa następne się nie wykonają:' },
    12: { t: 'Krócej i bez drogi, na której połączenie zostaje otwarte. Każdy zasób jest zamykany osobno, więc kłopot z jednym nie zostawia pozostałych:' },
    13: { t: '- Kto otworzył, ten zamyka.\n- Metoda dostała `Connection` jako parametr: nie zamyka go, zamyka tylko swoje polecenia i wiersze.\n- Metoda sama wzięła połączenie z puli: `try (…)` i oddaje.\n- Pole w klasie z połączeniem: prawie zawsze zły pomysł. Trzymaj w nim `DataSource`.\n\nPołączenie bierz tuż przed zapytaniem i oddaj zaraz po nim. Długie liczenie i rozmowy z innymi serwisami zostaw na zewnątrz bloku.' },
    14: { t: 'Połączenie, polecenie i wiersze wpisuj w nawias po `try`. Java zamknie je od końca, także po wyjątku. Z metody oddawaj listę albo obiekt, nie `ResultSet`. Transakcję zatwierdzaj jawnie, bo zamknięcie tego nie robi. W teście sprawdź też drogę z błędem: ustaw pulę o rozmiarze 1 i zobacz, czy połączenie wróciło.' },
  },
  o: {
    1: { A: 'ResultSet, String i List', C: 'Tylko Connection, bo reszta zniknie z pamięci', D: 'DriverManager, Driver i ResultSet' },
    2: { C: 'Od najmniej używanego' },
    3: { D: 'Gdy ruszy odśmiecanie pamięci' },
    21: { D: 'Czeka na skończenie innych zapytań' },
    22: { B: 'Baza sama odda je innym po sekundzie' },
    23: { B: 'Baza zapomina hasło po kilku godzinach', C: 'Zbyt wiele indeksów na jednej tabeli', D: 'Sterownik jest w złej wersji' },
    24: { D: 'Nie, winna jest zawsze baza' },
    25: { A: 'Pula nie może mieć więcej niż 10', C: 'Większa pula wymaga restartu bazy', D: 'Większa pula skraca limit czekania' },
    26: { B: 'Zawsze przepadną, bo close() cofa', C: 'Zostaną zapisane po minucie' },
    27: { D: 'W finally, po każdym commit()' },
    30: { A: 'Statement', B: 'Connection', C: 'Iterator po ResultSet' },
    31: { B: 'To się nie skompiluje', C: 'Wynik będzie pusty', D: 'Parametry trafią do złego polecenia' },
    33: { A: 'Bo JDBC pozwala na dwa zasoby naraz', D: 'Bo zapytanie wykona się wtedy raz, a nie dwa' },
    34: { A: 'Tak, wymaga tego opis JDBC', B: 'Nie, połączenia nie trzeba zamykać', C: 'Tak, bo pula zamyka je co obrót' },
    35: { B: 'Mieć metodę open()', C: 'Dziedziczyć po Connection', D: 'Mieć pusty konstruktor' },
    36: { D: 'AutoCloseable jest tylko dla baz' },
    37: { A: 'Żeby close() wykonało się wcześniej', C: 'Bo inaczej się nie skompiluje', D: 'Żeby wyjątek z close() trafił do Suppressed' },
    38: { B: 'Zmienna jest polem static', C: 'Zmienna ma typ Connection' },
    40: { D: 'close() nie wykona się wcale' },
    41: { C: 'Java wybierała ten wcześniejszy', D: 'Ten z close() ginął bez śladu' },
    42: { B: 'W logu bazy' },
    44: { D: 'Tylko przy małej puli' },
    45: { A: 'Pole zajmuje za dużo pamięci', C: 'Pole musi być static', D: 'Pula nie przyjmie go z powrotem' },
    46: { C: 'Adres, login i hasło' },
    47: { C: 'Nic, pula rozpozna ten sam wątek', D: 'Zmiany A i B trafią do jednej transakcji' },
    48: { D: 'Na początku każdego żądania' },
    49: { A: 'Obcy serwis zobaczy dane z bazy', C: 'Wyjątek z sieci nie zamknie połączenia', D: 'Zapytanie wykona się ponownie' },
    50: { A: 'Pisze SQL na podstawie nazwy metody', C: 'Zawsze otwiera transakcję' },
    52: { A: 'Jeden', D: 'Tyle, ile jest typów w JDBC' },
    53: { C: 'Nie wolno go postawić' },
    56: { D: 'Sposobem na transakcję bez commit()' },
    57: { D: 'Nowe połączenie z puli' },
    58: { A: 'Nikt, Stream zamyka się sam', B: 'Odśmiecanie pamięci' },
    60: { A: 'Lista, bo ResultSet trzeba zamknąć', B: 'Lista, bo jest szybsza', D: 'Osobne połączenie na każdy wiersz' },
    61: { D: 'Znikną wiersze już przeczytane' },
    63: { B: 'Zostawia, następna osoba to dostanie' },
    65: { A: 'Lock wymaga połączenia z bazą', C: 'Lock musi być static', D: 'Lock ma metodę close(), ale prywatną' },
    67: { D: 'W catch, po błędzie' },
    68: { A: 'Zła strona kodowa', B: 'Baza nie oddała jeszcze wierszy' },
    69: { A: 'Uruchomić ją w osobnym wątku', C: 'Sprawdzić, czy rzuca SQLException', D: 'Uruchomić ją raz bez błędu' },
    70: { A: 'Wolne zapytania', B: 'Literówki w SQL', C: 'Brak indeksów' },
    71: { C: 'Przyjmij najwyżej 30 000 połączeń', D: 'Odbierz połączenie po 30 s' },
    72: { D: 'Nie, pula sama to zauważy' },
    74: { A: 'Nie wolno, zamknie się dwa razy', C: 'Tylko gdy ma ponad 1000 wierszy' },
    75: { C: 'Zamyka połączenie po commit()', D: 'Czeka, aż polecenie się skończy' },
    76: { B: 'Tylko połączenia', D: 'Nie, Error kończy program od razu' },
    77: { D: 'Poczeka, aż program wróci' },
    78: { B: 'Zamkną się po wyjściu z programu', C: 'Kompilator tego zabroni' },
    81: { C: 'Zamknie je GC przed wyjątkiem', D: 'Nie zdąży się otworzyć' },
    82: { A: 'Nic, drugie close() naprawia pierwsze', C: 'Kompilator tego zabroni' },
    83: { B: 'Żeby close() dało się wywołać z zewnątrz', C: 'Żeby GC działał szybciej', D: 'Bo wymaga jej AutoCloseable' },
    85: { C: 'Wywołać close() na końcu metody', D: 'Zapisać je w polu klasy' },
    86: { A: 'Obiektów String', B: 'Wątków w Javie', C: 'Parametrów w zapytaniu' },
    87: { C: 'Osobno dla każdego wiersza', D: 'Raz, i trzymać w polu klasy' },
    91: { B: 'Wersję przeglądarki u klientów', C: 'Rozmiar plików z logami serwera', D: 'Czy każda tabela ma klucz' },
    92: { A: 'Sesja się wylogowała', D: 'Zapytanie nadal się wykonuje' },
    93: { A: 'Kompilator ich nie przyjmie', C: 'Wyjątek nie pokaże wtedy linii' },
    95: { C: 'Po każdej transakcji' },
    96: { A: 'DataSource nie jest AutoCloseable', B: 'Zabraknie catch', D: 'Nic, dzięki temu pula się zamknie' },
    97: { A: 'Połączenie z puli jest za stare', C: 'Brakuje commit() przed odczytem', D: 'Pula ma za mały rozmiar' },
    99: { B: 'Literówkę w nazwie kolumny', C: 'Brak średnika w nawiasie try', D: 'Złą nazwę tabeli' },
    100: { A: 'GC zamknie, co trzeba' },
  },
  w: {
    1: 'Każda trzyma coś po stronie bazy: połączenie, przygotowane polecenie albo otwarte wiersze. Wszystkie są AutoCloseable. Zwykłe obiekty, jak lista, sprzątnie GC.',
    2: 'Ostatni otwarty korzysta z wcześniejszych, więc musi zniknąć pierwszy. Jak buty przed skarpetami: wiersze, polecenie, połączenie.',
    3: 'W catch tego samego try połączenie jest już zamknięte. Dlatego rollback() wymaga osobnego, wewnętrznego try, w którym ono jeszcze żyje.',
    4: 'Najpierw treść bloku, potem zamykanie od ostatniego zasobu. W kolejności a, b zamknąłby je ktoś, kto pisze to ręcznie i myśli tylko o deklaracji.',
    5: 'Wyjątek przerywa blok, Java zamyka zasób i dopiero potem przechodzi do catch. Przy zwykłym finally byłoby odwrotnie, stąd częsta pomyłka.',
    6: 'Praca się udała, więc jedynym wyjątkiem jest ten z close() i to on trafia do catch. Udany blok nie znaczy więc, że wszystko się udało, np. przy zapisie pliku.',
    7: 'Główny jest wyjątek z pracy, bo to on jest przyczyną. Ten z close() jest dołączony i widać go w getSuppressed(), dlatego licznik pokazuje 1.',
    8: 'Blok się skończył, więc polecenie jest zamknięte, choć zmienna na zewnątrz nadal na nie wskazuje. O isClosed() wolno pytać także po zamknięciu.',
    9: 'Zamknięcie polecenia zamyka też jego ResultSet. Wiersze nie są kopią danych, tylko oknem na nie. Z metody zwracaj listę.',
    10: 'Jedno Statement trzyma jeden otwarty wynik. Drugie zapytanie zamknęło pierwszy, więc potrzebne są dwa polecenia. Zmienna first dalej istnieje, ale nic nie odda.',
    11: 'Dla zasobu równego null Java pomija close(). To zaplanowane zachowanie, nie szczęśliwy traf. NullPointerException poleciałby dopiero przy użyciu zmiennej.',
    12: 'Ręczne close() niczego nie odwołuje: na końcu bloku Java zamknie zasób jeszcze raz. Dlatego close() ma być bezpieczne przy powtórzeniu.',
    13: 'Drugi zasób nie powstał, więc nie ma czego zamykać. Pierwszy był już otwarty i Java go zamknęła. Słowo „praca” się nie pojawia, bo blok nie ruszył.',
    14: 'Wartość z return jest już policzona, ale metoda oddaje ją dopiero po zamknięciu zasobu. Dlatego zwrócony ResultSet jest u wywołującego już zamknięty.',
    15: 'Każdy obrót pętli to osobny blok, więc zasób jest otwierany i zamykany dwa razy. W obu obrotach nazwa jest ta sama: „a”, a nie numer i.',
    16: 'Zamknięcie polecenia nie rusza połączenia, możesz na nim przygotować następne. W drugą stronę tak: po zamknięciu połączenia jego poleceń już nie użyjesz.',
    17: 'Drugie close() jest dozwolone i nic nie robi. Tego wymaga opis JDBC. Dzięki temu ręczne zamknięcie w środku try niczego nie psuje.',
    18: 'Wyjątek z zamykania b dostaje w dodatku ten z zamykania a, bo b zamyka się pierwsze. Żaden nie ginie, a zasób a został zamknięty mimo kłopotu z b.',
    19: 'Najpierw zamknięcie zasobu, potem catch, a finally na samym końcu. W finally nie licz więc na otwarte połączenie.',
    20: 'Zamkniętego polecenia nie da się użyć drugi raz ani otworzyć ponownie. Przygotuj nowe albo trzymaj otwarte przez całą pętlę.',
    21: 'Dostajesz obiekt, który tylko udaje zwykłe połączenie. Następna osoba użyje tego samego prawdziwego połączenia, więc nie traci czasu na logowanie do bazy.',
    22: 'Połączenia są zajęte, choć nikt z nich nie korzysta. Po limicie czekania leci „Connection is not available”. Pula nie rośnie ponad swój rozmiar.',
    23: 'Restart otwiera pulę od nowa, więc problem wraca po podobnym czasie. Szukaj getConnection() poza try-with-resources. Zły sterownik albo hasło dałyby błąd od razu.',
    24: 'Winny pożyczył wcześniej i nie oddał. Wyjątek pokazuje tylko, kto przyszedł na końcu. Pomoże leakDetectionThreshold w HikariCP: wypisze miejsce pożyczenia.',
    25: 'Najpierw znajdź wyciek. Zbyt duża pula dodatkowo obciąża bazę i zwalnia wszystkich. Dziesięć połączeń więcej to tylko dziesięć błędów później.',
    26: 'H2 i PostgreSQL cofną, Oracle zatwierdzi. Pula HikariCP przy oddaniu cofa: sprawdziliśmy, wstawiony wiersz zniknął. Ten sam kod robi więc różne rzeczy.',
    27: 'W catch zewnętrznego try połączenie jest już zamknięte, a zmienna nawet niewidoczna. W H2 taki rollback() dał „The object is already closed”.',
    28: 'Żyje tylko w bloku try. Jeśli potrzebujesz jej później, zadeklaruj ją wcześniej i wpisz w nawias samą nazwę. Pamiętaj, że w catch będzie już zamknięta.',
    29: 'Wywołujący może mieć w toku transakcję i wywołać jeszcze trzy inne metody. Zamknij tylko swoje polecenia i wiersze.',
    30: 'Wiersze żyją tylko, dopóki połączenie jest otwarte. Listę można spokojnie podać dalej. Iterator po ResultSet miałby ten sam kłopot co sam ResultSet.',
    31: 'Kod działa, dlatego nikt tego nie zauważa. Zamknięcie samych wierszy zostawia otwarte polecenie. W prawdziwym programie rozpisz to na dwa zasoby w try.',
    32: 'W Oracle dostaniesz „maximum open cursors exceeded”. Przygotuj polecenie raz przed pętlą i zmieniaj tylko parametry: będzie i bezpieczniej, i szybciej.',
    33: 'W nawiasie try są tylko deklaracje zasobów. setInt() musi się zmieścić między poleceniem a executeQuery(). Bez parametrów wystarczy jeden blok.',
    34: 'HikariCP zamyka polecenia przy oddaniu i w naszej próbie tak było. Do tego czasu i tak trzymają pamięć, a inna pula może tego nie robić, więc zamykaj od razu.',
    35: 'Wymagana jest tylko metoda close(). Dlatego działają tam pliki, gniazda i Twoje własne klasy, także rekordy.',
    36: 'Closeable jest dla wejścia i wyjścia, a jego drugie close() musi być bez skutku. AutoCloseable jest ogólniejsze, a Closeable po nim dziedziczy, więc też działa w try.',
    37: 'Implementując metodę, możesz obiecać mniej wyjątków niż interfejs. Wtedy try nie wymaga catch. Z „throws Exception” też by się skompilowało, tylko męczyło innych.',
    38: 'Musi być final albo tak używana. Inaczej nie byłoby wiadomo, który obiekt zamknąć: ten z początku czy ten podstawiony później.',
    39: 'Połączenie zostanie wtedy otwarte: w naszej próbie drugie close() w ogóle się nie wykonało. try-with-resources zamyka każdy zasób niezależnie od pozostałych.',
    40: 'Pusty catch ukrywa zerwane połączenia. Przy try-with-resources taki wyjątek jest dołączony do głównego i nie trzeba go nawet pisać.',
    41: 'Wyjątek rzucony w finally zastępuje poprzedni. W logu widać było „nie da się zamknąć”, a nie zły SQL, więc szukano błędu nie tam, gdzie był.',
    42: 'printStackTrace() wypisuje wyjątki dołączone z wcięciem. „Caused by” to co innego: przyczyna głównego. Suppressed pojawia się przed nią.',
    43: 'Zły SQL opakowany w Twój wyjątek to Caused by. Błąd zamykania po nim to Suppressed. Naprawiaj to pierwsze: drugie często jest tylko skutkiem.',
    44: 'GC rusza, gdy brakuje pamięci, a nie połączeń. Pula skończy się dużo wcześniej, bo jeden zapomniany obiekt waży niewiele, a zajmuje całe połączenie.',
    45: 'commit() jednej osoby zatwierdzi połowę pracy drugiej. Trzymaj w polu DataSource i pożyczaj połączenie w metodzie. W teście z jedną osobą tego nie widać.',
    46: 'To źródło połączeń, bezpieczne dla wielu wątków. Każda metoda bierze z niego własne na krótko. Polecenie i wiersze są związane z jednym połączeniem.',
    47: 'Pula opustoszała, a nikt nie odda, bo czeka. Przekaż połączenie parametrem albo użyj transakcji Springa. Przy puli 1 zobaczysz to już w teście.',
    48: 'Im krócej je trzymasz, tym więcej osób obsłuży ta sama pula. Liczenie, sprawdzanie formularza i sieć zostaw na zewnątrz.',
    49: 'Przy 10 połączeniach wystarczy 10 takich żądań i serwis stoi. Zadzwoń przed pobraniem połączenia albo po jego oddaniu. Sam wyjątek z sieci połączenia nie zgubi.',
    50: 'Podajesz SQL, parametry i przepis na jeden wiersz. Zapomnieć o close() po prostu nie ma jak. Transakcję włącza dopiero @Transactional.',
    51: 'Jego zmiany nie cofną się razem z resztą. Użyj JdbcTemplate albo DataSourceUtils.getConnection(), które zajrzą, czy transakcja już trwa.',
    52: 'Oddzielasz je średnikami, a zamykane są od ostatniego. Gdy robi się ich więcej niż trzy lub cztery, podziel kod na metody.',
    53: 'Oba zapisy są poprawne. Zwykle się go pomija. Między zasobami średnik jest już obowiązkowy, przecinek nie przejdzie.',
    54: 'Zamykane są tylko zasoby, które udało się otworzyć. Treść bloku w ogóle nie ruszy, a wyjątek trafi od razu do catch albo do wywołującego.',
    55: 'Zasób otwarty wcześniej w tym samym nawiasie jest już chroniony. Ręczny kod często o tym zapomina, bo zakłada, że przygotowanie zawsze się uda.',
    56: 'Kto jej używa, nie może zapomnieć o zamknięciu, bo nigdy nie dostaje takiego zadania. Tak samo działa TransactionTemplate w Springu.',
    57: 'Lambda zwróciła obiekt, ale metoda po niej wszystko zamknęła. Z lambdy zwracaj dane, a nie zasoby. To ten sam błąd co oddany ResultSet.',
    58: 'Operacja końcowa, np. toList(), nie zamyka strumienia. Zamyka go dopiero close(), a ono uruchamia onClose(). Metoda nie może tego zrobić, bo oddałaby zamknięty.',
    59: 'Pod spodem jest otwarty ResultSet. Bez try połączenie zostanie zajęte, a poza transakcją dane przestaną płynąć. Zwykły List nie ma tego kłopotu.',
    60: 'Lista zajęłaby całą pamięć. Podaj metodzie, co ma zrobić z wierszem, a otwieranie i zamykanie zostaw jej. Ustaw też fetchSize, bo sterownik sam może pobrać wszystko.',
    61: 'Mówi o tym „holdability”. W naszej próbie w H2 czytanie szło dalej, ale to nie reguła. Bezpieczniej skończyć czytanie albo pisać na osobnym połączeniu.',
    62: 'Tak każe opis JDBC, a H2 to potwierdził: wiersz został. Dlatego przy sprzątaniu najpierw rollback(), a dopiero potem przywracanie ustawienia.',
    63: 'Cofa też niezatwierdzone zmiany. Prosta, własna pula tego nie zrobi, jeśli o tym nie pomyślisz, i następna osoba będzie pisać bez zatwierdzania.',
    64: 'Pula zna tylko ustawienia JDBC, a nie własne SET. Użyj SET LOCAL, które kończy się razem z transakcją. Inaczej ktoś zobaczy tabele z cudzego schematu.',
    65: 'Nie ma metody close(), a nawias wymaga dokładnie jej. Zostaje lock() i unlock() w finally albo mała własna klasa z close().',
    66: 'Nowych nie przyjmuje, a rozpoczęte i czekające kończy: w naszej próbie wykonały się wszystkie trzy. Zadanie bez końca zatrzyma tu program.',
    67: 'Dopiero close() dopisuje resztę danych z bufora. Po wyjątku zostaje tylko plik .tmp, który łatwo skasować, a nikt nie weźmie połowy raportu za całość.',
    68: 'Bufor zapisuje się, gdy się zapełni, przy flush() albo przy close(). W naszej próbie plik miał 0 bajtów, a po close() 3. try-with-resources załatwia sprawę.',
    69: 'W HikariCP pokaże to getActiveConnections(). Prosty sposób: pula o rozmiarze 1 i dwa wywołania z rzędu. Wyjątek w obu przypadkach wygląda tak samo.',
    70: 'Drugie pobranie od razu zawiśnie, a po limicie rzuci wyjątek. Na serwerze z pulą 10 wyszłoby to dopiero pod obciążeniem.',
    71: 'W logu zobaczysz stos wywołań z chwili pobrania. Połączenia nie odbierze, to tylko ostrzeżenie. Długi raport też je wywoła, choć nic nie cieknie.',
    72: 'Dla puli jest dalej pożyczone, dopóki nie wróci. Po oddaniu pula sprawdzi je i otworzy nowe. Bez close() zerwane połączenie blokuje miejsce na zawsze.',
    73: 'Zerwany kabel nie zmienia tej odpowiedzi. Prawdziwe sprawdzenie robi isValid(2), które pyta bazę i czeka najwyżej 2 sekundy.',
    74: 'Polecenie zamknie swoje wiersze. Zasób w nawiasie przydaje się, gdy to samo polecenie wykonujesz wiele razy i chcesz zwolnić każdy wynik od razu.',
    75: 'Przydatne rzadko, np. gdy oddajesz komuś same wiersze: wtedy zamknięcie ich zamyka też polecenie. Zwykle prościej wpisać oba w try.',
    76: 'Zamykanie działa dla każdego Throwable, nie tylko dla Exception. Nie zadziała dopiero przy wyłączeniu procesu, np. kill -9.',
    77: 'Blokady zostają do chwili wykrycia zerwania. Przy zaniku sieci może to potrwać, stąd limity po stronie bazy. Bez commit() nic nie ma prawa się zapisać.',
    78: 'Każda droga wyjścia z bloku zamyka zasoby: koniec, return, break, continue i wyjątek. Ręczne close() na końcu metody return by ominął.',
    79: 'exit() nie wychodzi z bloku, tylko zatrzymuje całą JVM. finally też się nie wykona. Baza cofnie wtedy niezatwierdzoną transakcję po zerwaniu połączenia.',
    80: 'Java zamyka tylko to, co stoi w nawiasie. Wstaw osobny try do środka pętli. Słowo try przed pętlą chroni wyłącznie swoje zasoby.',
    81: 'Obiekt nie powstał, więc nie ma na czym wywołać close(). Konstruktor musi posprzątać po sobie w catch. Prościej: podaj mu już otwarte połączenie.',
    82: 'Umów się, kto jest właścicielem. Jeden otwiera i zamyka, reszta dostaje połączenie tylko do użycia. Samo drugie close() jest nieszkodliwe, szkodzi pierwsze, za wczesne.',
    83: 'Bez niej własna pula dodałaby to samo połączenie dwa razy i dwie osoby dostałyby je naraz. AutoCloseable tylko to zaleca, kompilator nie sprawdzi.',
    84: 'Ich polecenia pomieszają się w jednej transakcji. HikariCP drugie close() pomija: po obu wolne było dalej jedno połączenie. To powód, by brać gotową pulę.',
    85: 'Narzędzie widzi drogę, na której nikt nie zamyka, zwykle tę z wyjątkiem. close() na końcu metody jej nie usunie. Podobnie ostrzegają SonarQube i Error Prone.',
    86: 'Pula ma zwykle kilkanaście połączeń na cały serwer, a PostgreSQL domyślnie przyjmuje ich sto. Obiektów w pamięci mogą być miliony.',
    87: 'Podczas liczenia połączenie by się nudziło, a inni by na nie czekali. Jeśli dane mogły się zmienić, sprawdź wersję przy zapisie.',
    88: 'Zwykły try potrzebuje catch albo finally. Ten z zasobem nie, bo sam ma co robić na końcu. Metoda musi za to mieć throws SQLException.',
    89: 'Zamykanie załatwia nawias try, więc catch nie jest do niego potrzebny. Złap wyjątek tam, gdzie możesz odpowiedzieć użytkownikowi. null ukryłby awarię.',
    90: 'Dodaj, że wyjątek z close() trafia do getSuppressed(), a zasób musi być AutoCloseable. Samych wyjątków nie łapie: bez catch lecą dalej.',
    91: 'Potem dopiero rozmiar puli. Pomagają: wykrywanie wycieków i lista otwartych sesji w bazie, np. pg_stat_activity w PostgreSQL.',
    92: 'Trzyma blokady i przeszkadza w sprzątaniu tabel. Szukaj ścieżki bez commit(), rollback() i close(). Zapytanie w toku miałoby stan active.',
    93: 'connection, statement i rows czyta się bez zastanawiania. Kod czytasz częściej, niż piszesz. Kompilatorowi i szybkości programu nazwy są obojętne.',
    94: 'W nowszej Javie możesz nazwać ją _ i ostrzeżenie zniknie: try (var _ = Timer.start("raport")). Bez niej czas po cichu przestanie się wypisywać.',
    95: 'Zamknięcie puli zamyka prawdziwe połączenia. Spring robi to sam przy zatrzymaniu aplikacji. Zamykana co zapytanie nie miałaby czego przechowywać.',
    96: 'Pula ma sens, gdy jest jedna na cały program. Otwieranie dziesięciu połączeń dla jednego zapytania trwa dłużej niż ono, a baza szybko wyczerpie swój limit.',
    97: 'Wcześniej działało przez przypadek, bo nikt nie zamykał. Przepisz dane do listy wewnątrz bloku. To nie nowy błąd, tylko stary wreszcie widać.',
    98: 'Wszystko, co otworzyła, zamyka sama, a na zewnątrz wychodzą tylko dane. Połączenie z parametru należy do kogoś, kto jeszcze go używa.',
    99: 'Zwykły test przechodzi, bo błąd nie wystąpił. Dopisz przypadek z błędem i sprawdź, czy pula jest znów pełna. Literówki wychodzą przy pierwszym uruchomieniu.',
    100: 'Nawias po try pilnuje tego za Ciebie na każdej drodze wyjścia z metody. GC nie widzi braku połączeń, a close() niczego nie zatwierdza.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: kto zamyka się pierwszy', t: 'Zamiast prawdziwych zasobów używamy trzech „gadających”. Każdy mówi, kiedy się otwiera i zamyka. Uruchamiamy blok trzy razy.\n\n1. **Bez błędu**: otwieranie od lewej, zamykanie od prawej.\n2. **Błąd w środku**: najpierw zamykają się wszystkie trzy, dopiero potem odzywa się `catch`. Dlatego w `catch` połączenie jest już zamknięte i `rollback()` tam nie zadziała.\n3. **Błąd przy otwieraniu trzeciego**: zamykają się tylko dwa pierwsze. Trzeciego nie było, więc nie ma czego zamykać. Kod w środku w ogóle nie rusza.\n4. **Błąd w środku i przy zamykaniu**: do `catch` trafia ten pierwszy. Drugi jest dołączony i czeka w `getSuppressed()`. Dzięki temu prawdziwa przyczyna nie ginie.\n\nW starym kodzie z `finally` punkt czwarty działał odwrotnie: błąd z zamykania zakrywał ten ważny.', k: String.raw`class Gadajacy implements AutoCloseable {
    static final List<String> KROKI = new ArrayList<>();
    private final String nazwa;
    private final boolean psujeZamkniecie;

    Gadajacy(String nazwa, String psuj) {
        if (psuj.equals("otwarcie " + nazwa)) throw new IllegalStateException("nie otwarto: " + nazwa);
        this.nazwa = nazwa;
        this.psujeZamkniecie = psuj.contains("zamknięcie " + nazwa);
        KROKI.add("+" + nazwa);
    }

    @Override public void close() {
        KROKI.add("-" + nazwa);
        if (psujeZamkniecie) throw new IllegalStateException("nie zamknięto: " + nazwa);
    }
}

for (String psuj : List.of("nic", "środek", "otwarcie wiersze", "środek i zamknięcie polecenie")) {
    Gadajacy.KROKI.clear();
    try (Gadajacy polaczenie = new Gadajacy("połączenie", psuj);
         Gadajacy polecenie = new Gadajacy("polecenie", psuj);
         Gadajacy wiersze = new Gadajacy("wiersze", psuj)) {
        Gadajacy.KROKI.add("praca");
        if (psuj.startsWith("środek")) throw new IllegalArgumentException("zły wiersz");
    } catch (RuntimeException e) {
        Gadajacy.KROKI.add("catch: " + e.getMessage());
        for (Throwable dolaczony : e.getSuppressed()) Gadajacy.KROKI.add("dołączony: " + dolaczony.getMessage());
    } finally {
        Gadajacy.KROKI.add("finally");
    }
    System.out.println(psuj + "\n  " + String.join(", ", Gadajacy.KROKI));
}
// nic
//   +połączenie, +polecenie, +wiersze, praca, -wiersze, -polecenie, -połączenie, finally
// środek
//   +połączenie, +polecenie, +wiersze, praca, -wiersze, -polecenie, -połączenie, catch: zły wiersz, finally
// otwarcie wiersze
//   +połączenie, +polecenie, -polecenie, -połączenie, catch: nie otwarto: wiersze, finally
// środek i zamknięcie polecenie
//   +połączenie, +polecenie, +wiersze, praca, -wiersze, -polecenie, -połączenie, catch: zły wiersz, dołączony: nie zamknięto: polecenie, finally`,
    grafika: { plik: 't-kto-zamyka', svg: ['tabele', { title: 'Kto otworzył, ten zamyka', alt: 'Tabela czterech sytuacji. Metoda wzięła połączenie z puli, więc je zamyka. Dostała połączenie w parametrze, więc zostawia. Sama zrobiła polecenie, więc je zamyka. Oddaje strumień na zewnątrz, więc zamyka ten, kto go dostał.', note: 'Jedno pytanie wystarczy: kto wywołał getConnection()?', tables: [{ name: 'Co zrobić z zasobem', cols: ['sytuacja', 'zasób', 'kto zamyka'], rows: [['getConnection() w tej metodzie', 'połączenie', 'ta metoda'], ['Connection w parametrze', 'połączenie', 'ten, kto podał'], ['prepareStatement() w tej metodzie', 'polecenie', 'ta metoda'], ['połączenie w polu klasy', 'połączenie', 'nikt nie wie: trzymaj DataSource']], cell: { '0,2': 'ok', '1,2': 'net', '2,2': 'ok', '3,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: polowanie na wyciek', t: 'Prawdziwa pula HikariCP o rozmiarze 1. To najlepszy rozmiar do testów: pierwszy wyciek widać od razu, a nie po godzinie.\n\n1. **Zła metoda** zamyka wszystko na końcu. Udane zapytanie niczego nie zdradza.\n2. **Pierwszy błąd w SQL** i połączenie zostaje zajęte. Następna osoba czeka i dostaje odmowę, choć pyta o coś zupełnie poprawnego. Dlatego winnego szuka się w innym miejscu, niż widać błąd.\n3. **Licznik puli** mówi wprost: jedno zajęte, choć nikt nie pracuje.\n4. **Dobra metoda** przeżywa dwadzieścia błędów z rzędu.\n5. **Transakcja bez `commit()`.** Hikari przy oddaniu cofa zmiany, więc wiersza nie ma. Zamknięcie to nie zatwierdzenie.\n\nMetodę `sprawdzCzyOddaje()` możesz przenieść do własnych testów. Przyjmuje dowolny kawałek kodu i sprawdza, czy po nim pula jest wolna.', k: String.raw`import java.sql.*;
import com.zaxxer.hikari.*;

interface Praca { void zrob() throws Exception; }

static HikariDataSource pula() {
    HikariConfig u = new HikariConfig();
    u.setJdbcUrl("jdbc:h2:mem:wyciek;DB_CLOSE_DELAY=-1");
    u.setMaximumPoolSize(1);
    u.setConnectionTimeout(300);                       // w testach krótko
    return new HikariDataSource(u);
}

static int zle(HikariDataSource pula, String sql) throws SQLException {
    Connection c = pula.getConnection();
    Statement s = c.createStatement();
    ResultSet r = s.executeQuery(sql);                 // wyjątek: reszta pominięta
    r.next();
    int wynik = r.getInt(1);
    r.close();
    s.close();
    c.close();
    return wynik;
}

static int dobrze(HikariDataSource pula, String sql) throws SQLException {
    try (Connection c = pula.getConnection(); Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
        r.next();
        return r.getInt(1);
    }
}

static String sprawdzCzyOddaje(HikariDataSource pula, Praca praca) {
    try {
        praca.zrob();
    } catch (Exception e) { /* w tym teście interesuje nas tylko pula */ }
    return pula.getHikariPoolMXBean().getActiveConnections() == 0 ? "oddaje" : "WYCIEK";
}

String dobrySql = "SELECT 7", zlySql = "SELECT brak FROM niczego";
try (HikariDataSource pula = pula()) {
    System.out.println("zła metoda, dobry SQL:  " + sprawdzCzyOddaje(pula, () -> zle(pula, dobrySql)));
    System.out.println("zła metoda, zły SQL:    " + sprawdzCzyOddaje(pula, () -> zle(pula, zlySql)));
    try {
        dobrze(pula, dobrySql);
    } catch (SQLTransientConnectionException e) {
        System.out.println("następna, niewinna osoba: brak wolnych połączeń");
    }
}
try (HikariDataSource pula = pula()) {
    Set<String> wyniki = new TreeSet<>();
    for (int i = 0; i < 20; i++) wyniki.add(sprawdzCzyOddaje(pula, () -> dobrze(pula, zlySql)));
    System.out.println("dobra metoda, 20 błędów: " + wyniki + ", potem wynik " + dobrze(pula, dobrySql));

    try (Connection c = pula.getConnection(); Statement s = c.createStatement()) {
        s.execute("CREATE TABLE konta (id INT)");
        c.setAutoCommit(false);
        s.executeUpdate("INSERT INTO konta VALUES (1)");
    }                                                  // bez commit()
    System.out.println("wiersze bez commit(): " + dobrze(pula, "SELECT COUNT(*) FROM konta"));
}
// zła metoda, dobry SQL:  oddaje
// zła metoda, zły SQL:    WYCIEK
// następna, niewinna osoba: brak wolnych połączeń
// dobra metoda, 20 błędów: [oddaje], potem wynik 7
// wiersze bez commit(): 0` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Po kilku godzinach „brak wolnych połączeń”.** Wyciek na drodze z błędem. Włącz `leakDetectionThreshold`.\n- **Restart pomaga na jeden dzień.** Ten sam wyciek.\n- **`The object is already closed` poza metodą.** Oddano `ResultSet` zamiast listy.\n- **`rollback()` w `catch` rzuca wyjątek.** Połączenie zamknięto wcześniej. Potrzebny jest drugi, wewnętrzny `try`.\n- **`maximum open cursors exceeded` w Oracle.** `prepareStatement()` w pętli bez zamykania.\n- **Zapis zniknął bez błędu.** Autocommit wyłączony, a `commit()` zapomniany.\n- **Aplikacja staje przy większym ruchu, choć nic nie wycieka.** Jedna metoda trzyma połączenie i prosi o drugie.' },
];
