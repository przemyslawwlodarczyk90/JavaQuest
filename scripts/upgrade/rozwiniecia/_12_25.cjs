// 12/25 Blokowanie optymistyczne: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Na koncie jest 100 zł. Dwie osoby naraz wpłacają po 50 zł, a na koncie jest **150**, nie 200. Jedna wpłata zniknęła bez błędu. Jedno pole w encji temu zapobiega.\n\nPo tej lekcji będziesz umieć:\n\n- wyjaśnić, jak ginie zmiana i czemu nie widać tego w logu,\n- dodać `@Version` i przewidzieć jego numer,\n- obsłużyć konflikt: ponowić albo zapytać człowieka,\n- wskazać zmiany, których wersja nie zauważy.' },
    2: { t: 'Każdy wiersz ma **numer wersji**. Przy zapisie Hibernate sprawdza, czy numer jest taki sam jak przy odczycie.\n\nInny? Ktoś cię wyprzedził i dostajesz wyjątek. Nikt na nikogo nie czeka, a żadna zmiana nie ginie po cichu.\n\nNazwa bierze się z założenia, że konflikt raczej się nie zdarzy. Sama transakcja tu nie wystarczy: przy zwykłym poziomie izolacji dwie transakcje mogą odczytać tę samą kwotę i obie ją nadpisać.' },
    3: { t: 'Bierzesz do domu kopię listy zakupów z napisem **wersja 3**. Dopisujesz mleko i oddajesz.\n\nJeśli na lodówce nadal wisi wersja 3, twoja kartka ją zastąpi. Jeśli wisi już **wersja 4**, musisz zacząć od nowej, bo skasujesz czyjeś dopiski.\n\nListy nikt nie zamykał w szufladzie, gdy była u ciebie. Sprawdzenie trwa tylko chwilę, przy oddawaniu.' },
    4: { t: 'Obie osoby przeczytały wersję 0. Pierwsza zapisała i podniosła numer do 1. Druga szuka wersji 0, której już nie ma:' },
    5: { t: 'Hibernate sam zaczyna od 0 i sam zwiększa numer. Ty go tylko czytasz, więc wystarczy getter bez settera. Do istniejącej tabeli dodaj kolumnę migracją i wpisz 0 w stare wiersze:' },
    6: { t: 'Druga transakcja wyprzedza pierwszą, więc pierwsza dostaje wyjątek. Zagnieżdżenie ustala kolejność, dlatego taki przykład nadaje się też na test. Na wątkach wynik zależałby od przypadku:' },
    7: { t: '1. Odczyt: kwota 100, wersja 0.\n2. Zapis: `update Account set money=?, version=1 where id=1 and version=0`.\n3. Baza zmieniła 1 wiersz? Sukces.\n4. Zmieniła **0 wierszy**? Wersja jest już inna. Hibernate zgłasza `OptimisticLockException` i transakcja się cofa.\n\nSprawdzenie i zapis to jedno polecenie, więc nikt nie wciśnie się pomiędzy. Robi to baza, dlatego ochrona działa też przy kilku serwerach. Usuwanie ma taki sam warunek.' },
    8: { t: '- Program sam liczy (np. dopłata): **powtórz** całą operację na świeżych danych.\n- Człowiek coś wpisał: **pokaż** mu nową wersję i zapytaj, co dalej. Nie nadpisuj po cichu.\n\nPowtarzasz całość, a nie sam zapis. Nowe dane mogą zmienić decyzję: ostatni bilet mógł już zniknąć. Konflikt to nie usterka, tylko normalna sytuacja przy wielu użytkownikach.' },
    9: { t: 'Panele, w których dwie osoby edytują to samo, koszyki, rezerwacje, konta.\n\nSpring zgłasza ten sam konflikt jako `ObjectOptimisticLockingFailureException`. W REST odpowiada się zwykle kodem **409 Conflict**.\n\nFormularz musi odesłać numer wersji, który dostał. Bez niego serwer nie wie, na jakich danych pracował użytkownik.' },
    10: { t: '- Masowe `update` w HQL **nie zmienia** wersji. Napisz `update versioned`.\n- Zmiana dziecka (pozycji zamówienia) nie zmienia wersji rodzica.\n- `account.version = zFormularza` na wczytanej encji jest **ignorowane**. Porównaj numery sam.\n- Wyjątek pojawia się przy `flush` lub `commit`, więc `try` musi obejmować **całą** transakcję.\n- Inny program, który zmienia tabelę bez podnoszenia wersji, omija całą ochronę.' },
    11: { t: 'Zapis następuje dopiero przy commit, czyli **za** tym `try`. Zmiana pola to tylko zmiana obiektu w Javie, więc niczego tu nie złapiesz:' },
    12: { t: 'Każda próba ma nową sesję, więc czyta świeże dane. Liczba prób jest ograniczona. Starej sesji po wyjątku nie używaj, bo jej stan jest niepewny. E-maile wysyłaj dopiero po udanym zapisie, inaczej pójdą kilka razy:' },
    13: { t: 'Konflikty są **rzadkie** albo między odczytem a zapisem myśli człowiek: blokowanie optymistyczne.\n\nWszyscy biją się o ten sam wiersz: blokada pesymistyczna z następnej lekcji albo jedno polecenie `update … set money = money + 50`. Baza czyta i zmienia wtedy w jednym kroku, więc nie ma czego zgubić.' },
    15: { t: '- Bez `@Version` zmiana może zginąć bez wyjątku.\n- Dodaj ją do każdej encji, którą może zmienić więcej niż jedna osoba.\n- Po konflikcie ponów całość w nowej transakcji albo zapytaj człowieka.\n- Wersja pilnuje jednego wiersza, a nie całego zamówienia.\n- Sprawdź ją testem, który porównuje końcową kwotę.' },
  },
  o: {
    1: { A: 'Przed odczytem niezatwierdzonych danych', C: 'Przed dwoma takimi samymi INSERT', D: 'Przed długim czekaniem na wiersz' },
    2: { A: 'Tak, aż do commit', B: 'Tak, ale tylko dla zapisu', C: 'Tak, na czas samego SELECT' },
    5: { A: 'Ty, przed każdym zapisem', C: 'Trigger w bazie', D: 'Baza przy każdym odczycie' },
    6: { A: 'where id = ?', B: 'where version = ?', C: 'where id = ? for update' },
    10: { A: 'Przy find', B: 'Przy zmianie pola', C: 'Gdy druga osoba otworzy formularz' },
    11: { B: 'Wyjątek zgłasza dopiero następna sesja', C: 'To wyjątek, którego nie da się złapać', D: 'Dla pola int nie ma konfliktu' },
    12: { A: 'Pominąć konto', B: 'Wpisać nową wersję i zapisać', D: 'Zapytać klienta, którą kwotę wybiera' },
    13: { A: 'Wczytać dane od nowa, bez jego tekstu', C: 'Zapisać jego tekst jako nowszy', D: 'Powtórzyć zapis do skutku' },
    14: { A: 'Baza odrzuci drugi zapis w tej minucie', B: 'Sesja sama zapisze starą wartość', C: 'Wersja wzrośnie o dwa' },
    15: { B: 'Hibernate pozwala tylko na trzy', C: 'Każda próba podnosi numer wersji', D: 'Każda próba zajmuje nowe połączenie na stałe' },
    16: { A: 'Żeby baza zdążyła podnieść wersję', B: 'Żeby zwolnić blokadę wiersza', D: 'Żeby sesja zdążyła się odświeżyć' },
    18: { A: 'Wpisać ją do wczytanej encji', B: 'Sprawdzić, czy jest większa od zera', C: 'Zapisać dane i porównać po zapisie' },
    19: { B: 'W polu statycznym klasy', C: 'W otwartej sesji Hibernate', D: 'Nigdzie, serwer ją pamięta' },
    21: { A: 'Usunie się, bo DELETE nie sprawdza wersji', C: 'Nic, usuwanie zostanie pominięte', D: 'Usunie się, a zmiana wróci później' },
    22: { A: 'Wiersz wróci ze zmianą', B: 'Powstanie nowy wiersz z innym id', C: 'Zmiana zostanie pominięta' },
    23: { B: 'Rośnie o 1', C: 'Zeruje się', D: 'Rośnie, ale dopiero po commit' },
    24: { A: '@Version w każdej pozycji', B: 'mappedBy z cascade ALL', D: 'LockModeType.OPTIMISTIC na pozycji' },
    25: { A: 'Blokuje wiersz do commit', C: 'Zwiększa numer wersji', D: 'Zawsze czyta dane z bazy' },
    26: { A: 'Usunę @Version z artykułu', B: 'Zmienię typ wersji na long', C: 'Ponowię zapis artykułu do skutku' },
    27: { B: 'Tekst', C: 'Data bez godziny', D: 'Data z godziną' },
    28: { A: 'Osobną tabelę z historią', B: 'Dodatkowy SELECT przy zapisie', D: 'Blokadę wiersza do commit' },
    29: { A: 'Błędny wynik licznika', C: 'Zakleszczenia w bazie', D: 'Przekroczenie zakresu wersji' },
    30: { A: 'Hibernate ponawia je po konflikcie', B: 'Zwiększa też numer wersji', C: 'Blokuje całą tabelę' },
    31: { B: 'Gdy kwota ma grosze', C: 'Gdy encja ma @Version', D: 'Gdy zmienia wiele wierszy' },
    32: { A: 'DataIntegrityViolationException', B: 'StaleObjectStateException', D: 'CannotAcquireLockException' },
    33: { A: '400', C: '404', D: '500' },
    34: { A: 'Każda próba musi mieć tę samą sesję', B: 'Powtórka wymaga wyłączenia @Version', C: 'Liczba prób musi być równa wersji' },
    35: { B: 'Nic, rollback cofnie też e-mail', C: 'E-mail nie zostanie wysłany', D: 'E-mail podniesie wersję konta' },
    36: { A: 'Zapisze ją jako nowy wiersz', B: 'Nadpisze wiersz bez sprawdzania', D: 'Wpisze 0 i zapisze' },
    37: { A: 'O dodaniu indeksu na version', C: 'O unikalności tej kolumny', D: 'O triggerze, który zwiększa numer' },
    38: { A: 'Tak, bo warunek sprawdza baza', B: 'Tak, ale tylko w PostgreSQL', C: 'Tak, jeśli zatwierdzi zmiany pierwsza' },
    39: { B: 'Tak, drugi dostanie konflikt', C: 'Tak, jeśli zapisują się jednocześnie', D: 'Tak, ale dopiero przy commit' },
    40: { A: 'Nie, baza wykryje nadpisanie', B: 'Nie, drugi odczyt poczeka', D: 'Nie, dopóki obie używają transakcji' },
    41: { A: 'Połączy obie zmiany', C: 'Zapisze obie, bo pola są różne', D: 'Zostawi zmianę pierwszej bez wyjątku' },
    42: { A: 'Wszystkie kolumny encji', B: 'Numer wersji i zmienione pola', C: 'Datę ostatniej zmiany wiersza' },
    43: { B: 'Tak, bo nie wymaga kolumny', C: 'Tak, jeśli użyjesz merge', D: 'Tak, jeśli formularz odsyła wszystkie pola' },
    44: { A: 'Tak, zawsze', B: 'Tak, brakuje transakcji', D: 'Tak, brakuje synchronized' },
    45: { A: 'Wersja działa, więc wszystko dobrze', C: 'Kolumna version nie ma indeksu', D: 'Wersja ma za mały typ' },
    46: { A: 'Zapisze oba bez błędu', B: 'Połączy je w jedno', C: 'Odrzuci oba' },
    47: { B: 'Dodać więcej wątków', C: 'Powtarzać go aż przejdzie', D: 'Dodać dłuższe przerwy między wątkami' },
    48: { A: 'Że @Version działa', B: 'Że obie zmiany są zapisane', D: 'Że nie było konfliktu' },
    49: { A: 'Tak, dla formularzy', C: 'Tak, wymaga go Hibernate', D: 'Tak, żeby merge zadziałał' },
    50: { A: 'Nie, zdradza liczbę zmian', B: 'Nie, wystarczy id', C: 'Tak, ale tylko administrator' },
    51: { B: '@Id', C: 'pamięć drugiego poziomu', D: 'blokadę pesymistyczną' },
    52: { A: 'Tak, przy każdym commit', B: 'Tak, przy pierwszym w sesji', D: 'Tak, jeśli obiekt jest pilnowany' },
    53: { A: 'Bez zmian', C: 'Rośnie o liczbę elementów', D: 'Rośnie tylko wersja elementu' },
    54: { A: 'Zapisze pozostałe zmiany', B: 'Poczeka na drugą transakcję', C: 'Powtórzy się sama' },
    55: { B: '99', C: '100', D: '1' },
    56: { A: 'Wysyłają mniej kolumn', B: 'Dostają pierwszeństwo w bazie', D: 'Nie używają numeru wersji' },
    57: { A: 'Nie, wersja nie jest zapamiętywana', C: 'Tak, ale tylko z READ_ONLY', D: 'Nie, pamięć zawsze ma nowe dane' },
    58: { A: 'Nic, numer zacznie od zera', B: 'Wolniejszy UPDATE', C: 'Kolumna zmieni się na long' },
    59: { B: 'Tak, po jednym na kolumnę', C: 'Tak, liczbę i datę', D: 'Tak, jeśli mają różne typy' },
    60: { A: 'Nie, numer byłby wspólny dla encji', B: 'Nie, Hibernate pominie to pole', D: 'Tak, ale tylko dla jednej podklasy' },
    61: { A: 'Obie dostaną bilet', C: 'Druga poczeka na wycofanie pierwszej', D: 'Żadna nie dostanie biletu' },
    62: { A: 'Nic, wystarczy nowa wersja', B: 'Czy klient jest zalogowany', C: 'Czy poprzednia transakcja się cofnęła' },
    63: { B: 'Gdy zapisuje jeden serwer', C: 'Gdy encja nie ma relacji', D: 'Gdy zmiany są rzadkie, np. saldo' },
    64: { A: 'Nie, każdy serwer ma swój numer', B: 'Tylko z pamięcią rozproszoną', D: 'Tak, jeśli zegary są zgodne' },
    65: { A: 'Blokuje wszystkie odczyty z bazy', C: 'Nie działa z transakcjami', D: 'Działa tylko dla metod static' },
    66: { A: 'Naruszenie klucza obcego', B: 'Zakleszczenie', C: 'Zerwane połączenie' },
    67: { B: 'Czy tabela ma indeks', C: 'Czy pula połączeń jest pełna', D: 'Czy encja ma equals' },
    68: { A: 'Tak, dochodzi drugie zapytanie', B: 'Tak, blokuje wiersze', D: 'Tak, zapisuje nowy numer' },
    69: { A: 'Zapisze się 49 pozostałych', C: 'Hibernate ponowi jeden UPDATE', D: 'Konflikt trafi tylko do logu' },
    70: { A: 'Import poczeka na edytora', B: 'Oba opisy zostaną połączone', C: 'Import nigdy się nie uda' },
    71: { B: 'Jest ignorowana', C: 'Jest sprawdzana, ale nie rośnie', D: 'Zeruje się' },
    72: { A: 'Od razu przy zmianie pola', B: 'Przy find', D: 'Dopiero po zamknięciu sesji' },
    73: { A: 'Nic, numer jest ten sam', C: 'Klient dostanie zawsze 0', D: 'Klient dostanie numer o 1 za duży' },
    74: { A: 'Tak, wersja jest wspólna', B: 'Tak, z jednym @Transactional', C: 'Tak, jeśli obie encje mają wersję' },
    75: { B: '1', C: '2', D: 'Po jednym na zmienione pole' },
    76: { A: '0', B: 'Jeden UPDATE wersji', D: 'Jeden SELECT na każde pole' },
    77: { A: 'Zostaje zmienione', C: 'Zostaje zablokowane do restartu', D: 'Dostaje numer wersji drugiego' },
    78: { A: 'Zmiana statusu zamówienia', B: 'Usunięcie zamówienia', C: 'Jednoczesna zmiana adresu i statusu' },
    79: { B: 'Tak, drugi zapis da konflikt', C: 'Tak, jeśli oba wiersze mają wersję', D: 'Tak, bo oba są w jednej tabeli' },
    80: { A: 'Bezpieczne ponowienie', B: 'Połączenie obu zmian', D: 'Drugi konflikt' },
    81: { A: 'Tak, będzie wiedział, co zgłosić', C: 'Nie, pokaż: „Błąd serwera 500”', D: 'Nie, pokaż, że zapis się udał' },
    82: { A: 'Konto bankowe', B: 'Zamówienie', C: 'Produkt edytowany przez dwie osoby' },
    83: { B: 'Nie, potrzebne jest @Version', C: 'Tylko blokadą select for update', D: 'Tak, po kodzie błędu z bazy' },
    84: { A: 'Nie, wersja robi swoje', B: 'Tak, dane są na pewno zepsute', D: 'Nie, konflikt nic nie kosztuje' },
    85: { A: 'Blokuje wiersz przy odczycie', C: 'Ustawia transakcje w kolejce', D: 'Trzyma kopię wiersza w bazie' },
    86: { A: 'Wycofana transakcja', B: 'Wiersz usunięty przez inną osobę', C: 'Odczyt niezatwierdzonych danych' },
    87: { B: 'Powtarzam flush w tej samej sesji', C: 'Ustawiam nową wersję i zapisuję', D: 'Zapisuję wyjątek w logu i kończę' },
    88: { A: 'Optymistyczne, gdy wszyscy zmieniają jeden wiersz', B: 'Zawsze oba naraz', D: 'Pesymistyczne przy długich formularzach' },
    89: { A: 'Dobrze, tak działa kontrola wersji', C: 'Dodaj flush zaraz po tym', D: 'Zmień typ wersji na Long' },
    90: { A: 'W porządku, kiedyś się uda', B: 'Przenieś pętlę do środka transakcji', C: 'Usuń łapanie wyjątku' },
    91: { B: 'W porządku, jest w transakcji', C: 'Wywołaj flush po zmianie', D: 'Dodaj synchronized do metody' },
    92: { A: 'Rollback jego transakcji', B: 'Stary wpis w przeglądarce', D: 'Brak indeksu na adresie' },
    93: { A: 'Klient, którego dotyczył wiersz', C: 'Administrator przy każdym konflikcie', D: 'Nikt, konflikt można pominąć' },
    94: { A: '1', B: '5', C: '7' },
    95: { B: 'Tak, wersja jest inna', C: 'Tak, przy flush', D: 'Tak, jeśli obiekt jest pilnowany' },
    96: { A: 'Nie, wersja wymaga wszystkich kolumn', B: 'Tak, ale wersja nie jest sprawdzana', D: 'Tak, ale wersja nie rośnie' },
    97: { A: 'Zapis zawsze się udaje', C: 'Odczyt jest szybszy', D: 'Baza sama naprawia konflikty' },
    98: { A: 'masowe update w HQL: zwiększa wersję', B: 'zmiana pozycji: zwiększa wersję zamówienia', C: 'odczyt encji: zwiększa wersję' },
    99: { B: '@Version blokuje odczyt innym', C: 'Hibernate sam ponawia zapis', D: 'Wersję ustawia się w setterze' },
    100: { A: 'Dodaj @Version, a po konflikcie zapisz jeszcze raz', B: 'Dodaj @Version, a transakcje przestaną być potrzebne', D: 'Dodaj @Version, a nikt inny nie odczyta wiersza' },
  },
  w: {
    1: 'Druga osoba dostanie wyjątek zamiast skasować zmianę pierwszej. Dwóch takich samych INSERT nie wykryje, bo tam nie ma jeszcze wiersza z numerem.',
    2: 'Dlatego nikt na nikogo nie czeka, nawet gdy formularz jest otwarty godzinę. Ceną jest to, że o konflikcie dowiesz się dopiero na końcu pracy.',
    3: 'Obie czytały 100 i obie zapisały 150. Jedna wpłata zniknęła bez błędu, bo UPDATE wpisuje gotową kwotę, a nie „dodaj 50”. Transakcja tego nie wykryła.',
    4: 'UPDATE szukał wersji 0, a w bazie była już 1, więc zmienił 0 wierszy. W bazie zostaje 150 po pierwszej wpłacie, a drugą trzeba powtórzyć.',
    5: 'Nie dodawaj settera do tego pola, wystarczy getter. Numer rośnie przy UPDATE, a nie przy odczycie. Trigger dołożony obok tylko zepsułby liczenie.',
    6: 'Zero zmienionych wierszy oznacza, że wersja się nie zgadza. Sprawdzenie i zapis to jedno polecenie, więc nikt nie zdąży wejść pomiędzy.',
    7: 'Nowy wiersz ma 0, a pierwsza zmiana podnosi numer do 1. Numer mówi więc, ile razy zmieniono wiersz przez encję, a nie ile osób go czytało.',
    8: 'Hibernate nie widzi różnicy, więc nie wysyła UPDATE. Liczy się wartość pola, a nie samo przypisanie. Dzięki temu puste „Zapisz” nie robi innym konfliktu.',
    9: 'Zwykłe update nie rusza wersji. Inni nie zauważą tej zmiany i mogą ją nadpisać. Napisz update versioned Account…, a Hibernate dopisze zwiększenie numeru.',
    10: 'Wtedy dopiero idzie UPDATE z warunkiem na wersję. Zmiana pola dotyczy tylko obiektu w Javie. flush może też nastąpić wcześniej, np. przed zapytaniem.',
    11: 'Gdy commit zgłasza wyjątek, blok try dawno się skończył. Obejmij nim całą transakcję, czyli wywołanie inTransaction. W Springu łap go poza metodą z @Transactional.',
    12: 'Obliczenie da się powtórzyć bez udziału człowieka. Ważne, by od nowa wczytać kwotę: odsetki liczone od starej byłyby błędne. Wpisanie wersji na siłę zgubi zmianę.',
    13: 'Tylko człowiek wie, jak połączyć dwa teksty. Powtarzanie do skutku to to samo, co nadpisanie cudzej zmiany, a utrata 10 minut pracy zniechęci każdego.',
    14: 'Dokumentacja Hibernate każe ją porzucić. W pamięci nadal są stare obiekty ze starym numerem. Zacznij nową transakcję z nową sesją i świeżym odczytem.',
    15: 'Po kilku próbach zgłoś błąd albo zmień sposób zapisu. Bez granicy wątek i połączenie są zajęte bez końca. Zwykle wystarczają 3 próby.',
    16: 'Bez niej wszyscy ponawiają w tej samej chwili. Wiersz nie jest tu zablokowany, więc nie ma na co czekać: chodzi tylko o rozsunięcie prób w czasie.',
    17: 'Hibernate używa numeru, który sam odczytał, a twoje przypisanie ignoruje. Wpłata przepadła. To groźna pomyłka, bo kod wygląda, jakby pilnował wersji.',
    18: 'Inne numery oznaczają odpowiedź 409 i prośbę o odświeżenie. Wpisanie numeru do wczytanej encji nic nie da. Druga dobra droga to merge odłączonego obiektu.',
    19: 'Między żądaniami nie ma otwartej sesji, więc serwer nie pamięta, na jakich danych pracował użytkownik. Numer musi zrobić drogę w obie strony.',
    20: 'merge porównuje wersję odłączonego obiektu z tą w bazie. To bezpieczna droga. Gdyby encja nie miała @Version, kwota 0 zostałaby zapisana po cichu.',
    21: 'Może ta zmiana była powodem, by go nie usuwać. DELETE ma ten sam warunek co UPDATE, więc przy innym numerze usunie 0 wierszy i dostaniesz konflikt.',
    22: 'UPDATE objął 0 wierszy, więc Hibernate zgłasza konflikt. Nie rozróżnia, czy wiersz zmieniono, czy usunięto. Ponowna próba powinna obsłużyć jego brak.',
    23: 'Zmienił się wiersz pozycji, a nie zamówienia. Dwie osoby mogą więc naraz zmienić dwie pozycje i żadna nie dostanie konfliktu.',
    24: 'Każda zmiana pozycji podnosi wtedy wersję zamówienia, więc dwie zmiany naraz się zderzą. Wersje w samych pozycjach nie pomogą, bo to różne wiersze.',
    25: 'Przydatne, gdy na podstawie jednego wiersza zmieniasz inny. Bez tego nikt nie sprawdzi wiersza, który tylko czytasz. Wersji ten tryb nie zwiększa.',
    26: '@OptimisticLock(excluded = true) sprawia, że to pole nie zmienia wersji. Usunięcie @Version odebrałoby ochronę całemu artykułowi. Osobna tabela jest czystsza.',
    27: 'Dwa zapisy w tej samej chwili miałyby ten sam czas i konflikt by umknął. Liczba zawsze rośnie. Nie zależy też od zegarów na różnych serwerach.',
    28: 'Prawie nic. Dlatego warto dodać go do większości edytowanych encji. Nie ma dodatkowych zapytań ani blokad: numer jedzie w tym samym UPDATE.',
    29: 'Wynik będzie dobry, ale powolny, bo w każdej turze wygrywa jeden wątek, a reszta zaczyna od nowa. Lepsze jest jedno polecenie update.',
    30: 'Drugie polecenie czeka chwilę na pierwsze i widzi już nową kwotę. Nie ma przerwy, w której kwota leży w Javie. Zwykłe update nie rusza jednak wersji.',
    31: 'Wtedy potrzebny jest odczyt, namysł i zapis, a więc wersja. Gdy regułę da się zapisać w where, np. quantity > 0, wystarczy jedno polecenie.',
    32: 'Spring zamienia wyjątek JPA na własny. StaleObjectStateException to nazwa z Hibernate, którą zobaczysz niżej, jako przyczynę. W Springu łap ten ze Springa.',
    33: '409 Conflict mówi: dane się zmieniły, wczytaj je i spróbuj ponownie. 500 oznaczałby awarię serwera, a tu wszystko zadziałało tak, jak powinno.',
    34: 'Powtarzanie ma być na zewnątrz transakcji, a nie w środku. Inaczej druga próba użyje sesji ze starymi danymi. Sprawdź to testem, bo o kolejności decyduje konfiguracja.',
    35: 'Rollback cofa bazę, ale nie wysłaną wiadomość. Wyślij ją dopiero po udanym commit, bo wtedy operacja już się nie powtórzy.',
    36: 'Numer bez wersji wygląda podejrzanie: obiekt nie mógł pochodzić z bazy. Zwykle oznacza to formularz, który nie odesłał wersji. Tak jest przy id nadawanym przez bazę.',
    37: 'Puste wersje w starych wierszach sprawią kłopot przy pierwszej zmianie. Ustaw kolumnę jako not null z wartością 0. Indeks na niej jest niepotrzebny.',
    38: 'Umowa musi obowiązywać wszystkich, którzy piszą do tabeli. Baza sprawdza tylko warunek z twojego UPDATE. Skrypt powinien mieć set version = version + 1.',
    39: 'Wersja pilnuje wiersza, który już istnieje, a tu powstają dwa nowe. Jedyną pewną ochroną jest ograniczenie UNIQUE. Wcześniejsze sprawdzenie w Javie nie wystarczy.',
    40: 'READ COMMITTED chroni przed czytaniem niezatwierdzonych danych, a nie przed nadpisaniem. Obie transakcje czytają poprawną kwotę, a druga wpisuje wynik liczony ze starej.',
    41: 'Wersja dotyczy całego wiersza, więc nie wie, które pola zmieniono. Możesz sam porównać pola i połączyć zmiany, jeśli do siebie pasują.',
    42: 'Różne pola nie powodują konfliktu, a kolumna wersji nie jest potrzebna. Działa jednak tylko dla obiektów w tej samej sesji, bo stamtąd bierze stare wartości.',
    43: 'Między żądaniami sesja znika, a z nią kopia starych pól. Nie ma więc czego wstawić do warunku. Do formularzy użyj @Version i odsyłaj numer.',
    44: 'Błędem jest dopiero brak obsługi. Obsłuż go w kodzie, a nie w zgłoszeniach od klientów. Konflikt dowodzi, że ochrona zadziałała i nic nie zginęło.',
    45: 'Dane są bezpieczne, ale prawie co drugi zapis idzie na marne. Podziel dane, użyj jednego polecenia albo blokady pesymistycznej.',
    46: 'Oba mogły odczytać ten sam numer, więc drugie trafi w stary. Przy tworzeniu nowych wierszy to nie pomoże. Tam potrzebny jest unikalny klucz żądania.',
    47: 'Kolejność jest wtedy zawsze ta sama: druga transakcja zawsze zdąży zapisać przed pierwszą. Dłuższe przerwy między wątkami tylko zmniejszają losowość.',
    48: 'Zgubiona zmiana wygląda jak sukces. Sprawdź końcową kwotę: po dwóch wpłatach po 50 do konta ze 100 ma być 200. Dopiero to odróżnia dobry kod od złego.',
    49: 'Setter kusi, by wpisać tam wersję z formularza, a to nie działa na wczytanej encji. Hibernate może ustawić pole bezpośrednio, bez settera.',
    50: 'Może to być pole w JSON albo nagłówek ETag. Bez numeru serwer nie odróżni świeżych danych od starych, więc ostatni zapis zawsze wygra.',
    51: 'Klient mówi: zapisz tylko wtedy, gdy zasób nadal ma tę wersję. Gdy się zmienił, serwer odpowiada kodem 412. Nikt nikogo nie blokuje.',
    52: 'Rośnie dopiero przy zmianie albo na wyraźne żądanie, przez OPTIMISTIC_FORCE_INCREMENT. Gdyby rosła przy odczycie, każdy czytający psułby pracę edytującym.',
    53: 'Taka kolekcja należy do encji, więc jej zmiana to zmiana właściciela. Inaczej jest z listą mappedBy: tam zmienia się wiersz dziecka, a właściciel zostaje.',
    54: 'Inne zmiany z tej transakcji też przepadają. Dlatego powtarzasz całość. Hibernate sam niczego nie ponawia, bo nie zna twoich reguł.',
    55: 'Wszystko albo nic. 99 poprawnych zmian też się cofa. Mniejsze transakcje to mniej pracy do powtórzenia, jeśli wiersze nie muszą zmieniać się razem.',
    56: 'Liczy się czas od odczytu do zapisu. Nie wołaj w środku zewnętrznych usług: dwie sekundy czekania to dwie sekundy, w których ktoś może zmienić wiersz.',
    57: 'Stary obiekt z pamięci ma starą wersję, więc UPDATE się nie uda. Zapis jest więc bezpieczny. Samo wyświetlanie nadal może pokazać starą wartość.',
    58: 'short kończy się na 32 767. Wybierz int albo long, bo różnica w miejscu jest niewielka. Kolumna sama nie zmieni typu, to wymaga migracji.',
    59: 'Hibernate potrzebuje jednego numeru na wiersz. Znacznik czasu zmiany zrób przez @UpdateTimestamp. Przyda się do wyświetlania, a nie do wykrywania konfliktów.',
    60: 'Każda tabela dostaje własną kolumnę version, więc numery się nie mieszają. Nikt nie zapomni o ochronie nowej encji. Dzienniki zdarzeń mogą z niej zrezygnować.',
    61: 'Obie widziały jedno miejsce, ale tylko pierwszy UPDATE pasuje do wersji. Druga próba zobaczy zero wolnych miejsc i powie o tym klientowi.',
    62: 'Świeże dane mogą zmienić decyzję. Dlatego powtarzasz całą operację, a nie sam zapis. Ponowienie samego zapisu sprzedałoby bilet, którego nie ma.',
    63: 'Np. ostatnia otwarta zakładka użytkownika. To ma być świadoma decyzja, a nie skutek braku @Version. Rzadkość zmian nic nie znaczy, gdy chodzi o saldo.',
    64: 'Wszystkie serwery wysyłają UPDATE do tej samej bazy, a warunek sprawdza ona. synchronized w Javie działałoby tylko w jednym programie. Zegary nie mają znaczenia.',
    65: 'Drugi serwer, skrypt lub administrator jej nie zobaczy. Do tego zamek bywa zwalniany przed commit, więc nawet w jednym programie ochrona może zawieść.',
    66: 'Komunikat podaje encję i numer wiersza. „Updated or deleted”, bo z zera zmienionych wierszy nie da się odczytać, co się stało. Połączenie z bazą działa.',
    67: 'Częsta przyczyna to zapis obiektu z numerem, którego nie ma w bazie. Hibernate szuka takiego wiersza, nie znajduje go i zgłasza to samo, co przy konflikcie.',
    68: 'Porównanie numerów dzieje się dopiero przy zapisie, w tym samym poleceniu. Odczyt nie blokuje wiersza i nie zmienia numeru, więc czytających może być dowolnie wielu.',
    69: 'Hibernate sprawdza liczbę zmienionych wierszy także w paczce. 49 pozostałych też się cofnie, więc przy dużych importach rozważ mniejsze transakcje.',
    70: 'Warunek: import też musi zwiększać wersję. Edytor zobaczy konflikt przy zapisie i zdecyduje, który opis zostawić. Nikt na nikogo nie czeka.',
    71: 'Wersja nie zależy od pamięci sesji, bo jest w obiekcie i w warunku UPDATE. Tracisz tylko automatyczne wykrywanie zmian, więc update wywołujesz sam.',
    72: 'Przed flush obiekt ma jeszcze stary numer, choć pole jest już zmienione. Pamiętaj o tym, gdy odsyłasz wersję klientowi.',
    73: 'Po commit w bazie będzie już o jeden więcej. Użytkownik zapisze drugi raz i dostanie konflikt sam ze sobą. Wywołaj flush przed zbudowaniem odpowiedzi.',
    74: 'Każda baza zatwierdza osobno, więc jedna może zapisać, a druga nie. @Transactional też obejmuje jedną. Tu potrzebne są inne wzorce, np. saga.',
    75: 'Warunek i nowy numer są w tym samym UPDATE. Osobny SELECT sprawdzający numer byłby nawet gorszy: między nim a zapisem ktoś mógłby się wcisnąć.',
    76: 'Obiekt nie jest zmieniany, więc nie ma UPDATE, w którym dałoby się ukryć warunek. Wersję trzeba sprawdzić osobno. Numer przy tym nie rośnie.',
    77: 'Oba konta są w jednej transakcji, więc cofa się całość. Pieniądze nie znikną w połowie drogi. Potem powtarzasz cały przelew na nowych danych.',
    78: 'Każda pozycja to osobny wiersz ze swoją wersją. Razem mogą przekroczyć limit wartości zamówienia i nikt tego nie zauważy. Adres i status są w jednym wierszu.',
    79: 'Każda zmienia swój wiersz, więc oba numery się zgadzają, a dyżur zostaje pusty. Podnieś wersję wspólnego dyżuru przez FORCE_INCREMENT.',
    80: 'refresh bierze nowy numer, więc zapis przejdzie, ale cudza zmiana zniknie. To obejście mechanizmu, a nie obsługa konfliktu. Najpierw pokaż różnice.',
    81: 'Dobry komunikat mówi, co się stało i co teraz zrobić. Nazwa wyjątku nic użytkownikowi nie powie, a udawany sukces jest najgorszy: praca przepadnie bez śladu.',
    82: 'Dziennik tylko rośnie, nikt nie zmienia starych wpisów. Bez zmian nie ma konfliktów. Pozostałe trzy edytuje więcej niż jedna osoba.',
    83: 'update … where id = ? and version = ? i executeUpdate() == 0. Dokładnie to robi za ciebie Hibernate. Baza nie zgłasza błędu: zero zmienionych wierszy jest poprawne.',
    84: 'Każdy konflikt to praca wykonana i wyrzucona. Mierz ich liczbę i sprawdź, który wiersz jest oblegany. Dane są bezpieczne, więc klienci nic nie widzą, poza wolniejszą stroną.',
    85: 'Dodaj, że przy 0 zmienionych wierszach leci wyjątek i że nikt nie czeka. Blokada wiersza przy odczycie to druga metoda, pesymistyczna.',
    86: 'Podaj przykład dwóch wpłat na to samo konto: 100 + 50 + 50 daje 150. Dodaj, że READ COMMITTED przed tym nie chroni i że nie ma żadnego wyjątku.',
    87: 'Zależy od tego, czy decyzję podjął program, czy człowiek. Powiedz też o nowej transakcji i limicie prób. Zapis w logu bez ponowienia to zgubiona praca.',
    88: 'Blokada na czas myślenia człowieka zatrzymałaby pozostałych, więc do formularzy pasuje wersja. Pesymistyczna ma sens przy krótkich operacjach na obleganym wierszu.',
    89: 'Kod wygląda bezpiecznie, a nie chroni przed niczym. Napisz if na dwóch numerach i zgłoś konflikt. Dodaj test: stara wersja z formularza musi dać błąd.',
    90: 'Przy obleganym wierszu pętla może obciążyć bazę bez końca. Każda próba musi też mieć nową transakcję, więc pętla nie może być w jej środku.',
    91: 'Obie przeczytają 10 i obie zapiszą 9. Transakcja i flush tego nie wykryją. Dodaj wersję albo jedno polecenie update z warunkiem quantity > 0.',
    92: 'Ktoś zapisał cały formularz ze starym adresem. Sprawdź, czy encja ma @Version i czy formularz odsyła jej numer. Rollback cofnąłby zmianę od razu, a nie później.',
    93: 'Pojedynczy konflikt to codzienność. Alarm ustaw dopiero wtedy, gdy powtórki nie pomagają. Pominięcie go bez śladu oznaczałoby niewykonaną pracę.',
    94: '7 - 5 = 2, bo każda zmiana podnosi numer o jeden. Jeśli masz historię zmian, możesz pokazać użytkownikowi, co się zmieniło. Sam numer tego nie powie.',
    95: 'Bez UPDATE nie ma warunku, który mógłby się nie zgodzić. Zwykle o to chodzi, bo czytanie nikomu nie szkodzi. Chcesz sprawdzenia? Użyj LockModeType.OPTIMISTIC.',
    96: 'Zmieni się tylko lista kolumn w set, a numer nadal rośnie. Dwie zmiany różnych pól też się więc zderzą. To połączenie jest zupełnie poprawne.',
    97: 'Dlatego nie blokuje niczego z góry, a sprawdza na końcu. Pesymistyczne zakłada odwrotnie i każe innym czekać. Wybór zależy od tego, jak częste są konflikty.',
    98: 'Dla HQL potrzebne jest update versioned, a dla pozycji FORCE_INCREMENT. Sam odczyt nigdy nie zmienia numeru. Te trzy pomyłki zostawiają dziury w ochronie.',
    99: 'Dlatego ten błąd tak trudno znaleźć: w logu nic nie ma, a klient mówi tylko, że „coś się cofnęło”. Ponowienie i komunikat musisz napisać sam.',
    100: 'Powtarzaj zawsze całą operację w nowej transakcji. Sam ponowny zapis to nadpisanie cudzej zmiany, a transakcje są nadal potrzebne, by cofnąć całość.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: dwie wpłaty po 50 zł', t: 'Na koncie jest 100 zł. Pierwsza transakcja odczytuje konto, potem druga wpłaca 50 i kończy, a na końcu pierwsza wpłaca swoje 50. Powinno być 200.\n\n1. **Bez `@Version`.** Jest 150. Jedna wpłata zniknęła i nikt się nie dowiedział.\n2. **Z `@Version`.** Pierwsza transakcja dostaje wyjątek. Na koncie jest 150, ale **wiemy**, że trzeba powtórzyć. Po ponowieniu jest 200.\n3. **Druga transakcja użyła zwykłego HQL.** Wersja się nie zmieniła, więc ochrona nie zadziałała. Znów 150.\n4. **`update versioned`.** Wersja wzrosła i konflikt został wykryty.\n5. **Obie wpłaty jednym poleceniem `money = money + 50`.** Jest 200 bez żadnego konfliktu. Baza czyta i zapisuje w jednym kroku.\n\nZagnieżdżenie ustala kolejność, dlatego wynik jest zawsze taki sam.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class PlainAccount {
    @Id Integer id;
    int money;
}

@Entity
class Account {
    @Id Integer id;
    int money;
    @Version int version;
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void reset(SessionFactory factory) {
    factory.inTransaction(session -> {
        session.createMutationQuery("delete from PlainAccount").executeUpdate();
        session.createMutationQuery("delete from Account").executeUpdate();
        PlainAccount plain = new PlainAccount();
        plain.id = 1; plain.money = 100;
        Account account = new Account();
        account.id = 1; account.money = 100;
        session.persist(plain);
        session.persist(account);
    });
}
static void show(SessionFactory factory, String title, Class<?> entity) {
    System.out.println(title + ": " + factory.fromSession(session -> session.createSelectionQuery("select money from " + entity.getSimpleName(), Integer.class).getSingleResult()));
}
static void overtaken(SessionFactory factory, String title, java.util.function.Consumer<Session> faster) {
    reset(factory);
    try {
        factory.inTransaction(session -> {
            Account account = session.find(Account.class, 1);
            factory.inTransaction(faster);
            account.money += 50;
        });
        show(factory, title + " bez konfliktu", Account.class);
    } catch (OptimisticLockException e) {
        show(factory, title + " konflikt wykryty", Account.class);
    }
}

SessionFactory factory = factory(PlainAccount.class, Account.class);
reset(factory);
factory.inTransaction(session -> {
    PlainAccount account = session.find(PlainAccount.class, 1);
    factory.inTransaction(other -> other.find(PlainAccount.class, 1).money += 50);
    account.money += 50;
});
show(factory, "1. bez wersji", PlainAccount.class);

overtaken(factory, "2. z wersja,", other -> other.find(Account.class, 1).money += 50);
factory.inTransaction(session -> session.find(Account.class, 1).money += 50);
show(factory, "   po ponowieniu", Account.class);

overtaken(factory, "3. HQL,", other -> other.createMutationQuery("update Account set money = money + 50").executeUpdate());
overtaken(factory, "4. HQL versioned,", other -> other.createMutationQuery("update versioned Account set money = money + 50").executeUpdate());

reset(factory);
for (int i = 0; i < 2; i++) factory.inTransaction(session -> session.createMutationQuery("update versioned Account set money = money + 50").executeUpdate());
show(factory, "5. jedno polecenie", Account.class);
factory.close();
// Wynik:
// 1. bez wersji: 150
// 2. z wersja, konflikt wykryty: 150
//    po ponowieniu: 200
// 3. HQL, bez konfliktu: 150
// 4. HQL versioned, konflikt wykryty: 150
// 5. jedno polecenie: 200`,
    grafika: { plik: 'co-wersja-widzi', svg: ['tabele', { title: 'Którą zmianę zauważy @Version?', alt: 'Tabela sześciu rodzajów zmian. Wersja rośnie przy zmianie pola encji, przy usunięciu konflikt też jest wykrywany, rośnie przy update versioned. Nie rośnie przy zwykłym HQL, przy zmianie z psql ani przy zmianie pozycji zamówienia.', note: 'Wersja chroni tylko wtedy, gdy podnosi ją każdy, kto zmienia wiersz.', tables: [{ name: 'Ktoś zmienił dane między twoim odczytem a zapisem', cols: ['jak zmienił', 'wersja rośnie?', 'dostaniesz wyjątek?'], rows: [['zmiana pola encji', 'tak', 'tak'], ['remove(encja)', 'wiersza nie ma', 'tak'], ['update versioned w HQL', 'tak', 'tak'], ['zwykłe update w HQL', 'nie', 'nie, zmiana zginie'], ['update w psql', 'nie', 'nie, zmiana zginie'], ['zmiana pozycji zamówienia', 'nie w zamówieniu', 'nie']], cell: { '0,1': 'ok', '0,2': 'ok', '1,2': 'ok', '2,1': 'ok', '2,2': 'ok', '3,1': 'no', '3,2': 'no', '4,1': 'no', '4,2': 'no', '5,1': 'host', '5,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: formularz i automat', t: 'To samo konto zmieniają ludzie przez formularz i automat, który księguje wpłaty. Każdy potrzebuje innej reakcji na konflikt.\n\n1. **Formularz dostaje numer wersji** razem z danymi i go odsyła.\n2. **Serwer porównuje numery sam.** Przypisanie wersji do wczytanej encji nic nie daje, bo Hibernate je pomija.\n3. **Konflikt u człowieka.** Zwracamy aktualne dane i niczego nie zapisujemy. Człowiek decyduje.\n4. **Automat powtarza całą operację**, za każdym razem w nowej transakcji i na świeżych danych. Liczba prób ma limit.\n5. **Próba na wątkach.** Osiem wątków robi po 5 wpłat. Konfliktów jest dużo, ale suma się zgadza. Bez wersji część wpłat by zniknęła.\n\nMała losowa przerwa przed kolejną próbą rozdziela wątki. Bez niej zderzałyby się znowu w tej samej chwili.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Account {
    @Id Integer id;
    String owner;
    int money;
    @Version private int version;

    Account() { }
    Account(Integer id, String owner, int money) { this.id = id; this.owner = owner; this.money = money; }
    int version() { return version; }
}

record AccountForm(Integer id, String owner, int version) { }

record Answer(int status, AccountForm current) { }

class Accounts {
    private final SessionFactory factory;
    Accounts(SessionFactory factory) { this.factory = factory; }

    private static AccountForm form(Account account) { return new AccountForm(account.id, account.owner, account.version()); }

    AccountForm open(int id) { return factory.fromSession(session -> form(session.find(Account.class, id))); }

    Answer save(AccountForm form) {
        try {
            return factory.fromTransaction(session -> {
                Account account = session.find(Account.class, form.id());
                if (account.version() != form.version()) return new Answer(409, form(account));
                account.owner = form.owner();
                session.flush();                                // tu tez moze wyjsc konflikt
                return new Answer(200, form(account));
            });
        } catch (OptimisticLockException e) {
            return new Answer(409, open(form.id()));
        }
    }

    void deposit(int id, int amount) {
        for (int attempt = 1; ; attempt++) {
            try {
                factory.inTransaction(session -> session.find(Account.class, id).money += amount);
                return;
            } catch (OptimisticLockException e) {
                if (attempt == 200) throw e;
                java.util.concurrent.locks.LockSupport.parkNanos(ThreadLocalRandom.current().nextLong(1_000_000, 5_000_000));
            }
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

SessionFactory factory = factory(Account.class);
factory.inTransaction(session -> session.persist(new Account(1, "Ala", 0)));
Accounts accounts = new Accounts(factory);

AccountForm ola = accounts.open(1), jan = accounts.open(1);     // oboje maja wersje 0
System.out.println("Ola: " + accounts.save(new AccountForm(ola.id(), "Alicja", ola.version())));
Answer late = accounts.save(new AccountForm(jan.id(), "Ala K.", jan.version()));
System.out.println("Jan: " + late);
System.out.println("Jan drugi raz: " + accounts.save(new AccountForm(1, "Alicja K.", late.current().version())).status());

try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
    List<Future<?>> jobs = new ArrayList<>();
    for (int i = 0; i < 8; i++) jobs.add(pool.submit(() -> { for (int j = 0; j < 5; j++) accounts.deposit(1, 10); }));
    for (Future<?> job : jobs) job.get();                       // pokaze wyjatek z watku
}
factory.inSession(session -> {
    Account account = session.find(Account.class, 1);
    System.out.println("wplaty 40 x 10: " + account.money + ", wersja " + account.version() + ", wlasciciel " + account.owner);
});
factory.close();
// Wynik:
// Ola: Answer[status=200, current=AccountForm[id=1, owner=Alicja, version=1]]
// Jan: Answer[status=409, current=AccountForm[id=1, owner=Alicja, version=1]]
// Jan drugi raz: 200
// wplaty 40 x 10: 400, wersja 42, wlasciciel Alicja K.` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Zmiana znika bez błędu.** Encja nie ma `@Version` albo ktoś zmienił wiersz zwykłym HQL.\n- **`catch` nigdy się nie wykonuje.** Jest w środku transakcji. Wyjątek wychodzi dopiero przy `commit`.\n- **Ponowienie zawsze się nie udaje.** Używasz tej samej sesji i starych danych. Otwórz nową.\n- **Zapis z formularza nigdy nie zgłasza konfliktu.** Formularz nie odsyła wersji albo nikt jej nie porównuje.\n- **Stare wiersze zgłaszają błąd po dodaniu wersji.** Kolumna ma `NULL`. Wpisz 0 w migracji.\n- **Klient dostał trzy e-maile.** Wysyłka jest w środku powtarzanej operacji.\n- **Dwie osoby zmieniły różne pozycje i suma jest zła.** Wersja pozycji nie chroni zamówienia. Użyj `OPTIMISTIC_FORCE_INCREMENT`.\n- **Konflikt jest przy co drugiej próbie.** Zbyt wielu chętnych na jeden wiersz. Przejdź na jedno `update` albo blokadę.' },
];
