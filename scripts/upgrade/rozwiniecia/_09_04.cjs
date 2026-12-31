// 09/04 Statement: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Program napisał „zmieniono cenę”, a cena jest stara. Polecenie poszło do bazy, żadnego błędu nie było, tylko nikt nie sprawdził, ile wierszy zmieniło. W tej lekcji poznasz `Statement`: trzy sposoby wysyłania SQL i to, co z każdego wraca.\n\nPo tej lekcji będziesz umieć:\n\n- dobrać metodę do polecenia,\n- odczytać z wyniku, czy coś naprawdę się zmieniło,\n- ograniczyć czas i wielkość zapytania,\n- rozpoznać kod, przez który ktoś przejmie bazę.' },
    2: { t: 'Połączenie to rozmowa, a `Statement` to jej uczestnik, który mówi do bazy. Dostaje gotowy tekst SQL, wysyła go i odbiera odpowiedź. Odpowiedzią są wiersze albo liczba zmienionych wierszy.\n\nTen sam obiekt może wysłać wiele poleceń, jedno po drugim. Nie ma w nim miejsc na dane: baza widzi jeden tekst i nie wie, która część pochodzi z programu, a która od człowieka.' },
    3: { t: 'Piszesz całe zamówienie na kartce i podajesz do kuchni. Kuchnia czyta słowo w słowo to, co widzi. Gdy ktoś dopisze coś na Twojej kartce, też to przygotuje. Dlatego na kartce ma być tylko to, co napisał Twój program, a dane od ludzi podaje się osobno.\n\nKuchnia nie zapyta, czy na pewno. Kartka „wyrzuć wszystko” zostanie wykonana tak samo sumiennie jak zamówienie na zupę.' },
    4: { t: 'Wybierasz metodę według tego, czego się spodziewasz. Pomyłka kończy się wyjątkiem: `executeQuery` nie przyjmie `UPDATE`, a `executeUpdate` nie przyjmie `SELECT`. Metoda `execute` przyjmie wszystko, ale o wynik trzeba potem dopytać:' },
    5: { t: 'Zero zmienionych wierszy to nie błąd dla bazy, ale często błąd dla Ciebie. Druga kontrola też się przydaje: zbyt duża liczba zdradza zły warunek `WHERE`. Sprawdzaj przed `commit()`, bo wtedy zmianę można jeszcze cofnąć:' },
    6: { t: 'Zwykły `Statement` pasuje do stałych zapytań. Dłuższe zapisuj w bloku tekstowym: czyta się jak SQL, a przy łączeniu linii nie zgubisz spacji. Kolumnom policzonym daj nazwę przez `AS`, żeby odczytać je po nazwie:' },
    7: { t: 'Nowe polecenie na tym samym obiekcie zamyka poprzedni wynik, nawet gdy jest to `UPDATE`. Najczęściej widać to w pętli: czytasz wiersze i w środku wysyłasz coś tym samym `Statement`. Do pracy w środku weź drugi obiekt. Często pętla w ogóle jest zbędna: jedno polecenie `UPDATE` z warunkiem zrobi to samo prosto w bazie:' },
    8: { t: 'Trzy ustawienia chronią aplikację przed zapytaniem, które trwa wieczność albo zwraca miliony wierszy. Domyślnie nie ma żadnego limitu. Po przerwaniu połączenie zwykle działa dalej, ale w PostgreSQL otwartą transakcję trzeba najpierw cofnąć:' },
    9: { t: '- Skrypty tworzące tabele i narzędzia do migracji, np. Flyway.\n- Raporty o stałej treści.\n- Konsola SQL w IntelliJ albo DBeaver: wpisujesz cokolwiek, więc działa tam `execute`.\n- Stare programy, które sklejają zapytania. Tam szukaj błędów bezpieczeństwa.\n- Rekrutacja: „czym różnią się trzy metody?” i „czemu nie sklejać SQL?”.' },
    10: { t: '- Sklejanie SQL z danymi od ludzi otwiera bazę dla włamywacza.\n- Nazwisko O\'Neil psuje sklejone zapytanie nawet bez złych zamiarów.\n- `UPDATE` bez `WHERE` zmieni wszystko i zwróci liczbę wszystkich wierszy.\n- Brak spacji na końcu sklejanej linii: `FROM ksiazkiWHERE`.\n- `false` z `execute()` znaczy „nie ma wierszy”, a nie „nie udało się”.\n- Dwa polecenia w jednym tekście: H2 wykona oba, ale odda liczbę tylko z pierwszego.\n- W H2 `setQueryTimeout` działa na całe połączenie, a nie na jeden `Statement`.' },
    11: { t: 'Tekst z formularza staje się częścią polecenia. Apostrof zamyka napis, `OR 1=1` jest zawsze prawdą, a `--` zamienia resztę w komentarz. Atakujący nie potrzebuje hasła, wystarczy mu pole tekstowe:' },
    12: { t: 'Polecenie i dane jadą osobno, więc dane nigdy nie staną się poleceniem. Ten sam złośliwy tekst jest teraz tylko dziwnym tytułem, którego nikt nie ma, więc usunie się zero wierszy:' },
    13: { t: 'Metody i to, co oddają. Limit czasu podajesz w sekundach, a zero oznacza brak limitu. Po `execute()` jedno zapytanie o `getUpdateCount()` wystarczy: -1 znaczy, że przyszły wiersze. Numer nadany przez bazę dostaniesz tylko wtedy, gdy poprosisz o niego przy wysyłaniu:' },
    14: { t: '- `Statement`: stały tekst, tworzenie tabel, narzędzia dla administratora.\n- `PreparedStatement`: zawsze, gdy w zapytaniu jest jakaś wartość.\n- To samo zapytanie wiele razy: też `PreparedStatement`, bo baza nie musi za każdym razem analizować tekstu od nowa.\n- Masz wątpliwość? Wybierz `PreparedStatement`.\n\nWartość z własnej tabeli też podawaj przez parametr. Mógł ją wpisać użytkownik.' },
    15: { t: '`Statement` wysyła gotowy tekst SQL. `executeQuery` oddaje wiersze, `executeUpdate` ich liczbę, a `execute` mówi, co przyszło. Zawsze sprawdzaj liczbę zmienionych wierszy. Jeden `Statement` trzyma jeden otwarty wynik. Dane od ludzi nigdy nie trafiają do sklejanego tekstu.' },
  },
  o: {
    1: { A: 'new Statement(connection)', B: 'DriverManager.getStatement()', D: 'dataSource.createStatement()' },
    2: { B: 'executeLargeUpdate' },
    5: { B: 'null' },
    7: { A: 'Baza odrzuci każde zapytanie', B: 'Wynik przyjdzie bez nazw kolumn', C: 'Polecenie wykona się dwa razy' },
    8: { A: 'setMaxRows()', B: 'Wyłączenie autocommit', C: 'execute() zamiast executeQuery()' },
    27: { A: 'Polecenie się nie udało', B: 'Zmieniono zero wierszy', C: 'Trzeba wywołać commit()' },
    28: { A: 'Nic, 5000 to numer wiersza', C: 'Wysłać jeszcze raz z tym samym WHERE', D: 'Zatwierdzić i poprawić resztę ręcznie' },
    29: { A: 'Przy logowaniu', C: 'Przy wyszukiwarce, jeśli usuniesz apostrofy' },
    33: { B: 'connection.commit()', C: 'rows.close() w tym samym wątku', D: 'Wysłać drugie zapytanie tym samym Statement' },
    34: { A: 'Niczym, to ten sam mechanizm', B: 'LIMIT działa tylko z ORDER BY', C: 'setMaxRows rzuca wyjątek po stu wierszach' },
    36: { D: 'Osobnego Statement na każdą porcję' },
    37: { D: 'Tylko execute, bo nie ma liczby wierszy' },
    40: { A: 'Baza sama dopisze je z powrotem', B: 'Działa tylko dla SELECT', C: 'Zwalnia każde zapytanie' },
    41: { D: 'Osobne połączenie na każdy numer' },
    43: { A: 'Nikt, trzeba to zrobić ręcznie', B: 'Garbage collector', C: 'Baza po minucie bezczynności' },
    44: { A: 'Nic, to lekkie obiekty', B: 'Zapytania połączą się w paczkę' },
    46: { A: 'Gdy tekst SQL jest bardzo długi', B: 'Gdy kolumna ma typ BIGINT' },
    47: { A: 'split(";") i pętli', B: 'executeQuery z całym plikiem', C: 'Stu wywołań w metodzie main' },
    48: { A: 'split zostawia średniki na końcu', C: 'Usuwa podziały wierszy', D: 'Polecenia wykonają się od końca' },
    49: { B: 'Baza wykona tylko ostatnie' },
    50: { A: 'Szybciej łączy się z bazą', B: 'Zapytania trafiają do pamięci podręcznej', D: 'Zastępuje parametry w zapytaniach' },
    51: { A: 'Większa pula', C: 'setFetchSize(500)', D: 'Uruchomić pętlę w kilku wątkach' },
    55: { B: 'Sprawdza tylko składnię', C: 'Dodaje brakujące indeksy', D: 'Zapisuje zapytanie w logu bazy' },
    56: { A: 'Rozmiar puli', C: 'Limit czasu zapytania', D: 'Czy tabela ma klucz główny' },
    57: { A: 'Zgłosi błąd składni', B: 'Usunie pierwszy wiersz', C: 'Nic, bo brakuje warunku' },
    58: { B: 'Od razu na produkcji, z commit()', C: 'Z LIMIT 1 i bez WHERE', D: 'Przy włączonym autocommit' },
    59: { B: 'Zatwierdza transakcję po wyniku', C: 'Zamyka wynik po ostatnim next()' },
    61: { D: 'Zabronić średników i słowa UPDATE' },
    62: { A: 'Nigdy, tylko czyta', B: 'Tylko przy wyłączonym autocommit', C: 'Tak, gdy brakuje WHERE' },
    63: { B: 'Pełny adres JDBC z hasłem', C: 'Tylko „błąd bazy”', D: 'Zapytanie z danymi wszystkich klientów' },
    64: { B: 'Dziesięć zmiennych z +', C: 'Jedna linia na 400 znaków', D: 'Dziesięć osobnych wywołań execute' },
    65: { B: 'Tylko przy SELECT', C: 'Tylko w transakcji' },
    66: { B: 'Tak, bo int bywa ujemny', C: 'Nie, i zawsze jest szybsze od parametru' },
    68: { A: 'Dodać commit() po każdym wierszu', B: 'Zmienić na executeQuery', C: 'Nic, błąd i tak będzie wyjątkiem' },
    69: { A: '„Konto usunięto”', B: '„Błąd bazy danych”', D: 'Nic, spróbować usunąć jeszcze raz' },
    71: { A: 'Otwarto za dużo wyników', C: 'Zbyt wiele wierszy w INSERT', D: 'Za mało pamięci w programie' },
    72: { D: 'rows.getInt(0)' },
    73: { A: 'Żeby baza użyła indeksu', B: 'Tak wymaga executeQuery()', C: 'Żeby pominąć powtórzone wiersze' },
    74: { A: 'Bo * nie działa w JDBC', B: 'Bo * pomija kolumny z NULL', C: 'Bo * sortuje kolumny po nazwie' },
    75: { A: 'Wstawić znak ? i setString', B: 'Wkleić, plik jest zaufany', D: 'Zamienić nazwę na wielkie litery' },
    76: { D: '`moja tabela`' },
    77: { D: 'Cudzysłów obejmuje daty' },
    78: { A: 'Pamięć podręczna', C: 'Atak SQL Injection', D: 'Powtarzanie po błędzie sieci' },
    79: { B: 'Literówkę w nazwie tabeli', C: 'Zły typ zmiennej', D: 'Niezamknięty blok try' },
    80: { A: 'Wkleić wartości po usunięciu apostrofów', D: 'Pobrać wszystko i filtrować w Javie' },
    81: { A: 'Zwiększyć limit czasu', C: 'Zmienić sterownik', D: 'Użyć execute() zamiast executeQuery()' },
    83: { C: 'DELETE z WHERE 1=1', D: 'DROP TABLE i nic więcej' },
    84: { A: 'Bo sam dobiera metodę do polecenia', C: 'Bo może zmieniać tabele', D: 'Bo wyniki odświeżają się na bieżąco' },
    86: { B: 'Więcej wątków', C: 'setMaxRows(0)', D: 'Ponawianie po każdym błędzie' },
    87: { B: 'Tak, limit zawsze oznacza chwilową awarię', C: 'Tak, bez limitu prób', D: 'Tak, na drugim połączeniu równocześnie' },
    88: { B: 'Login z formularza, jeśli jest krótki' },
    91: { A: 'Sprawdzić, że nie było wyjątku', B: 'Sprawdzić, że execute() dało true', D: 'Policzyć wiersze tylko przed usunięciem' },
    92: { B: 'To trzy nazwy tego samego', C: 'Odczyt, zapis, transakcja', D: 'Jeden wiersz, wiele wierszy, cała tabela' },
    93: { A: 'Statement, bo jest szybszy', B: 'Bez różnicy, jeśli zamykasz oba', D: 'PreparedStatement tylko przy logowaniu' },
    95: { A: 'Dobrze, bez apostrofu nie ma ataku', B: 'Zamień apostrof na cudzysłów', D: 'Usuń jeszcze średniki i będzie dobrze' },
    96: { B: 'DROP TABLE na początku', C: 'Wyłączenie autocommit', D: 'Łapanie i pomijanie wszystkich wyjątków' },
    97: { A: 'Baza zgubiła polecenie', B: 'Zapytanie trafiło do kolejki puli', C: 'Sterownik oddał stary wynik' },
    98: { D: 'UPDATE, sprawdzenie liczby, rollback, commit' },
    99: { A: 'Powtórzyć dla pewności', C: 'Wywołać getResultSet()', D: 'Zamknąć połączenie zaraz po poleceniu' },
    100: { D: 'Brak wyjątku oznacza, że dane się zmieniły' },
  },
  w: {
    1: 'Statement należy do konkretnego połączenia i razem z nim się kończy. To interfejs, więc new nie zadziała. DataSource daje tylko połączenia, a dopiero one polecenia.',
    2: 'Zwraca ResultSet, po którym idziesz przez next(). executeUpdate odrzuci SELECT wyjątkiem, bo umie oddać tylko liczbę zmienionych wierszy.',
    3: 'Zero znaczy, że warunek WHERE nie trafił w żaden wiersz. Samych wierszy nie zobaczysz: po nie potrzebny jest osobny SELECT. true lub false zwraca execute().',
    4: 'true znaczy „jest wynik z wierszami”. Odbierzesz go przez getResultSet(). Liczba wierszy w tabeli nie ma znaczenia: pusty wynik też daje true.',
    5: 'false mówi tylko, że nie ma wierszy do czytania. Nieudane polecenie rzuciłoby wyjątek. Liczbę wstawionych poda getUpdateCount().',
    6: 'Statement dostaje gotowy tekst i nie wie, co w nim jest danymi. Znak zapytania w takim tekście skończy się błędem, bo nie ma jak go wypełnić.',
    7: 'To SQL Injection. Wpisany tekst staje się częścią zapytania, więc może zmienić warunek albo dodać nowe polecenie. Baza nie odróżni go od tego, co napisał programista.',
    8: 'Dane jadą osobno, więc baza nigdy nie potraktuje ich jak polecenia. setMaxRows ograniczy najwyżej liczbę wykradzionych wierszy, a execute() wykona wszystko.',
    9: 'Jeden Statement trzyma jeden otwarty wynik. Do dwóch weź dwa obiekty. Błąd zobaczysz dopiero przy następnym A.next(), czyli w innym miejscu niż przyczyna.',
    10: '-1 znaczy „tu nie ma liczby zmian, bo są wiersze”. Zero mówiłoby co innego: polecenie zmieniające poszło, ale nic nie trafiło. Wierszy z SELECT ta metoda nie liczy.',
    11: 'Warunek pasuje do książek za 30 i 45. Liczą się trafione wiersze, a nie cała tabela. Wesele za 20 zostało bez zmian, więc nie dodaje się do wyniku.',
    12: 'Dla bazy to poprawne polecenie, które nic nie zmieniło. Wyjątku nie będzie, więc sprawdź tę liczbę w kodzie. -1 pojawia się tylko w getUpdateCount().',
    13: 'INSERT nie daje wierszy, a SELECT tak, nawet gdy wynik jest pusty. true mówi o rodzaju odpowiedzi, a nie o tym, czy coś znaleziono.',
    14: 'Drugi SELECT zamknął pierwszy wynik, a zmienna a nadal na niego wskazuje. Potrzebne są dwa obiekty Statement. Zapytania na jednym nie przeplatają się.',
    15: 'setMaxRows(1) odcina resztę po cichu, bez błędu. Dlatego przy raporcie jest groźne: wynik wygląda na pełny, a brakuje dwóch książek.',
    16: 'executeQuery() jest dla poleceń, które zwracają wiersze. Dla UPDATE weź executeUpdate(). H2 odmówił przed wykonaniem i ceny zostały, ale nie licz na to w każdej bazie.',
    17: 'Utworzenie tabeli nie zmienia żadnych wierszy, więc jest zero. Tak samo DROP TABLE. Tu zero nie oznacza kłopotu: niepowodzenie byłoby wyjątkiem.',
    18: 'Apostrof w nazwisku zakończył tekst za wcześnie, a z reszty baza nie umie złożyć polecenia. PreparedStatement nie ma tego kłopotu. Ręcznie trzeba by apostrof podwoić.',
    19: 'Pierwszy apostrof kończy tytuł, warunek 1=1 jest zawsze prawdziwy, a -- ukrywa resztę razem z ostatnim apostrofem. Składnia się zgadza, więc zniknęły wszystkie wiersze.',
    20: 'Nie ma książki o takim dziwnym tytule. Wpisany tekst pozostał tylko tekstem, razem z apostrofem i myślnikami. To ten sam atak co przed chwilą, a tabela jest cała.',
    21: 'Brakuje spacji, więc baza widzi tabelę „ksiazkiWHERE” i nie rozumie reszty. Wypisz gotowy tekst albo użyj bloku tekstowego. Kompilator nic nie powie, bo dla niego to zwykły napis.',
    22: 'UPDATE na tym samym Statement też zamyka czytany wynik, choć sam wierszy nie zwraca. W pętli po wyniku zmieniaj dane drugim obiektem.',
    23: 'Każdy Statement ma własny wynik, więc 1 + 2 to 3. Połączenie jest wspólne i to nie przeszkadza. Kłopot byłby przy jednym Statement.',
    24: 'Dwa wiersze trafiły do nowej tabeli prosto w bazie, bez podróży do Javy. Liczba mówi, ile wstawiono: Solaris za 45 nie spełnił warunku.',
    25: 'Numer nadała baza, a getGeneratedKeys() go oddaje. Bez flagi RETURN_GENERATED_KEYS wynik byłby w H2 pusty. Nie pytaj o MAX(nr): ktoś mógł dodać wiersz tuż po tobie.',
    26: 'Dodaje apostrofy wokół i podwaja ten w środku. Przydaje się przy tworzeniu skryptów SQL. W zwykłym zapytaniu nadal lepszy jest parametr.',
    27: 'Błąd zawsze przychodzi jako wyjątek, a nie jako false. Po false zapytaj getUpdateCount(), ile wierszy się zmieniło. Może to być także dużo.',
    28: 'Dlatego przy ważnych zmianach porównuj liczbę przed commit(). Przy włączonym autocommit byłoby już za późno i zostałaby kopia zapasowa.',
    29: 'Np. tworzenie tabel albo raport o niezmiennej treści. Logowanie i wyszukiwarka biorą tekst od człowieka, a zalogowana osoba też może mieć złe zamiary.',
    30: 'executeQuery() nigdy nie zwraca null, więc sprawdzasz tylko next(). Wyjątek pojawiłby się dopiero wtedy, gdybyś czytał kolumnę bez udanego next().',
    31: 'Dostaniesz SQLTimeoutException, a połączenie zwykle działa dalej. W naszej próbie limit jednej sekundy przerwał zapytanie po 1001 ms. Liczbę wierszy ogranicza setMaxRows.',
    32: 'Zero oznacza brak limitu, więc złe zapytanie może trwać godzinami. Limit czekania na połączenie z puli to coś innego: kończy się, zanim zapytanie ruszy.',
    33: 'Wątek z zapytaniem jest zajęty czekaniem, więc sam tego nie zrobi. Przerwane zapytanie kończy się u niego wyjątkiem, a samo połączenie w H2 dalej działa.',
    34: 'Z LIMIT może skończyć szybciej, np. przeczytać tylko początek indeksu. setMaxRows to bezpiecznik po stronie programu: nadmiar po prostu przepada, bez wyjątku.',
    35: 'Wszystkie wiersze i tak dostaniesz, ale nie wszystkie naraz w pamięci. Za mała liczba oznacza za to więcej podróży do serwera. Wynik obcina setMaxRows.',
    36: 'Pobieranie porcjami działa tam tylko wewnątrz transakcji, bo to ona utrzymuje otwarte miejsce w wyniku. Przy autocommit sterownik po cichu bierze całość.',
    37: 'executeQuery() rzuci wyjątek, bo nie przyjdą żadne wiersze. executeUpdate zwróci 0, a execute false, i obie odpowiedzi znaczą, że się udało.',
    38: 'Znak zapytania zastępuje tylko wartości, nie nazwy. Lista dopuszcza wyłącznie to, co sam wpisałeś. Atak bez spacji też istnieje, np. z komentarzem /**/.',
    39: 'Baza widzi stały napis, taki sam dla każdego wiersza, więc nie ma według czego układać. Część baz zgłosi błąd: H2 odmówił, bo spodziewał się numeru kolumny.',
    40: 'W WHERE id = 5 OR 1=1 nie ma żadnego apostrofu, a warunek pasuje do wszystkich. Do tego O\'Neil zostanie w bazie jako ONeil.',
    41: 'Baza może raz przygotować plan i używać go dla kolejnych numerów. Przy sklejaniu dostaje milion różnych tekstów i każdy musi przeczytać od nowa.',
    42: 'Kończysz jeden wynik i wysyłasz następne polecenie, dowolnego rodzaju. Naraz otwarty może być tylko jeden wynik, i stąd bierze się wrażenie, że obiekt jest jednorazowy.',
    43: 'Przy puli close() tylko oddaje połączenie, więc nie buduj na tym programu i używaj try dla każdego obiektu. Garbage collector mógłby przyjść dopiero po godzinach.',
    44: 'Każdy trzyma coś także po stronie serwera, np. w Oracle otwarty kursor, a tych jest limit. Utwórz jeden przed pętlą albo zamykaj przez try.',
    45: 'JDBC mówi o wierszach pasujących do WHERE. Sam serwer MySQL liczy tylko zmienione, a sterownik to wyrównuje. W H2 drugi taki sam UPDATE znów oddał pełną liczbę.',
    46: 'Zwraca long. Zwykłe int kończy się na 2 147 483 647, więc większa liczba by się w nim nie zmieściła. Długość tekstu i typ kolumny nie mają znaczenia.',
    47: 'Zna średniki w tekstach, pamięta, co już wykonano, i zatrzyma się na błędzie. Własna pętla nie wie, od którego polecenia zacząć po awarii.',
    48: 'INSERT … VALUES (\'mleko; chleb\') zostałby rozcięty na pół i obie połowy dałyby błąd. Podobnie w ciele procedury, gdzie średników jest wiele.',
    49: 'H2 wykonał oba, ale oddał liczbę tylko z pierwszego. Gdy drugie miało błąd, przy autocommit zmiana z pierwszego została. Wysyłaj po jednym, w transakcji.',
    50: 'Nie zastępuje to parametrów. Atak może zmienić też jedno zapytanie, np. przez OR 1=1. H2 takiej blokady nie ma: dopisany DROP TABLE wykonał się w naszej próbie.',
    51: 'To problem N+1: 501 podróży do bazy zamiast jednej. Kilka wątków tylko przeniesie tłok na pulę, a setFetchSize zmienia porcje jednego wyniku, nie liczbę zapytań.',
    52: 'Baza policzy to na miejscu, bez wożenia danych. Pętla byłaby wolniejsza i mogłaby nadpisać cenę, którą ktoś w tym czasie zmienił.',
    53: 'Płacisz za jedną podróż. Nawet w H2 bez sieci 5000 osobnych INSERT trwało 248 ms, a jeden wspólny 20 ms. Jeszcze wygodniejszy bywa zapis paczkami.',
    54: 'Cały tekst musi zmieścić się w pamięci programu i bazy, a błąd w jednym wierszu cofa wszystko. Dziel na porcje, np. po 1000, albo użyj wczytywania z pliku.',
    55: 'Zobaczysz, czy baza użyje indeksu, czy przeczyta całą tabelę. Sam EXPLAIN zapytania nie uruchamia, ale EXPLAIN ANALYZE już tak, także DELETE.',
    56: 'Przy wyłączonym autocommit zmiany czekają na zatwierdzenie i widzi je tylko twoje połączenie. Drugi podejrzany to inny adres, np. baza testowa.',
    57: 'Baza nie zapyta i nie zgłosi błędu, bo WHERE jest nieobowiązkowe. Transakcja i sprawdzenie liczby dają szansę na cofnięcie.',
    58: 'Zobaczysz dokładnie te wiersze, które się zmienią, i ich liczbę. Potem ma się ona zgodzić z wynikiem UPDATE. Przy włączonym autocommit nie byłoby już odwrotu.',
    59: 'Pomaga, gdy metoda oddaje sam wynik, a polecenia nikt już nie ma w ręku. Rzadko potrzebne. Zwykle prostszy jest blok try. Połączenie zostaje otwarte.',
    60: 'Od wewnątrz na zewnątrz, czyli odwrotnie niż przy otwieraniu: wynik zależy od polecenia, a polecenie od połączenia. try zrobi to za Ciebie.',
    61: 'Tekst da się oszukać na wiele sposobów: komentarzem na początku, WITH albo funkcją, która zapisuje. Uprawnień w bazie nie, bo pilnuje ich ona sama.',
    62: 'Także SELECT … FOR UPDATE zakłada blokady, a nextval przesuwa licznik. Dlatego „tylko SELECT” w kodzie to za mało i liczą się uprawnienia.',
    63: 'Kod powie, co się stało, a treść gdzie. Log czyta wiele osób i trafia do kopii, więc hasło i dane klientów byłyby w nim wyciekiem.',
    64: 'Czyta się jak SQL i nie zgubisz spacji przy łączeniu, bo każdy koniec linii ją zastępuje. Zapytanie można też wkleić prosto do konsoli bazy.',
    65: 'Oracle zgłosi błąd, a H2 przyjmie. Średnik rozdziela polecenia w konsoli i skryptach, a przez JDBC wysyłasz jedno, więc nie ma czego rozdzielać.',
    66: 'W int nie zmieści się SQL. Ktoś może jednak kiedyś zmienić typ na String i nikt nie zauważy. Do tego każdy numer to dla bazy nowy tekst.',
    67: 'Zmiany budowy bazy nie są liczone w wierszach, nawet gdy razem z tabelą zniknął milion. Pozostałe polecenia oddają liczbę trafionych lub wstawionych wierszy.',
    68: 'Kto woła metodę, powinien wiedzieć, czy coś się zmieniło. Wyjątek nie pomoże, bo zero trafień to dla bazy poprawny wynik.',
    69: 'Zero wierszy znaczy, że nie było czego usunąć. W API to zwykle odpowiedź 404. Druga próba da to samo, a „usunięto” byłoby nieprawdą.',
    70: 'Druga czeka na pierwszą, sprawdza warunek ponownie i już w niego nie trafia. Liczba wierszy mówi, kto wygrał, bez osobnego SELECT przed zmianą.',
    71: 'Połączenie otwórz raz, przed pętlą, i używaj go w każdym obrocie. Liczba zapytań na jednym połączeniu nie ma takiego limitu.',
    72: 'Potem rows.getInt("ile"). Można też czytać po numerze, od jedynki: getInt(1). Bez aliasu nazwa zależy od bazy: H2 zna "COUNT(*)", a "COUNT" już nie.',
    73: 'Test raz przejdzie, a raz nie, choć kod jest ten sam. Kolejność wstawiania to złudzenie: wystarczy nowy indeks albo inna wersja bazy, żeby ją zmienić.',
    74: 'Czytający od razu widzi, czego używasz, a baza może wziąć dane z samego indeksu. Przy * ktoś doda kolumnę z obrazem i lista nagle zwolni.',
    75: 'Nazwa nie jest wartością, więc parametr tu nie działa. Lista chroni przed złą tabelą, a enquoteIdentifier przed znakami specjalnymi. Plik też ktoś może podmienić.',
    76: 'Cudzysłów obejmuje nazwy, a apostrof teksty. Drugi argument true każe dodać go zawsze. Sposób zapisu może zależeć od bazy: MySQL używa odwróconych apostrofów.',
    77: 'WHERE miasto = "Opole" szuka kolumny o nazwie Opole, więc dostaniesz błąd o nieznanej kolumnie, a nie o cudzysłowie. Daty też piszesz w apostrofach.',
    78: 'Policz zapytania na żądanie. Zwykle wystarczy jedno albo dwa. Pojedyncze zapytanie trwa chwilę, więc na liście powolnych go nie znajdziesz, a razem to sekundy.',
    79: 'Oba giną na granicy dwóch napisów, a kompilator widzi poprawny tekst. Literówkę w nazwie baza pokaże w komunikacie. Przy błędzie składni najpierw wypisz gotowy tekst.',
    80: 'Tekst zależy od tego, które pola są wypełnione, ale nigdy od ich treści. Osobne zapytania rosną zbyt szybko: przy pięciu polach byłoby ich 32.',
    81: 'Zwykle brakuje spacji, apostrofu albo wartość jest pusta. Wklej ten tekst do konsoli, a zobaczysz ten sam błąd. Zmiana metody niczego w tekście nie poprawi.',
    82: 'Nic nie wstawiono i to jest poprawny wynik. Wyjątku nie będzie, więc jeśli spodziewasz się wierszy, sprawdź liczbę sam. -1 oznaczałoby wynik z wierszami.',
    83: 'Zwalnia całe miejsce naraz, zamiast usuwać wiersz po wierszu. W H2 rollback już go nie cofnął, w PostgreSQL można. Nie uruchamia zwykłych wyzwalaczy dla wierszy.',
    84: 'Baza musi go za każdym razem zrozumieć od nowa. Daje to swobodę w narzędziach i konsoli, ale też otwiera drogę obcym fragmentom.',
    85: 'Każdy tekst jest dla niej nowy, choć różni się tylko numerem. Jeden tekst z parametrem analizuje zwykle raz albo kilka razy, zależnie od bazy.',
    86: 'Limit od razu uwalnia stronę, a osobna pula nie pozwoli raportowi zająć jej drugi raz. Potem popraw samo zapytanie, np. dodaj indeks. setMaxRows(0) znaczy „bez limitu”.',
    87: 'Ponawianie dołoży pracy przeciążonej bazie, a to samo zapytanie znów nie zdąży. Najpierw plan i indeks. Ponawia się raczej zakleszczenia i krótkie przerwy w sieci.',
    88: 'Wszystko, co przychodzi z zewnątrz, podawaj przez parametry. Krótki login nic nie daje: \' OR 1=1 -- to kilkanaście znaków. Nagłówek i nazwę pliku też ustala klient.',
    89: 'Złośliwy tekst zapisany wczoraj zadziała dziś. To atak drugiego stopnia. Baza sprawdza przy zapisie typ i długość, a nie zamiary.',
    90: 'isValid() ma Connection, a nie Statement. Zwykle nie musisz o to pytać: blok try sam wyznacza, dokąd obiekt żyje. Użycie zamkniętego da wyjątek.',
    91: 'Liczba mówi, ile usunięto, a COUNT(*), czy reszta została. Brak wyjątku to za mało: metoda, która nic nie usuwa, też go nie rzuci.',
    92: 'Dodaj, że execute() zwraca true, gdy są wiersze, a nie gdy się udało. Rozmówca chętnie dopyta też, co znaczy zero z executeUpdate().',
    93: 'Bezpieczeństwo, brak kłopotów z apostrofami i ponowne użycie planu. Zasada dotyczy każdej wartości, nie tylko logowania. Statement zostaje dla stałych poleceń.',
    94: 'Dostaniesz 0. To, czy to błąd, decyduje Twój program. Pozostałe zdania są prawdziwe, a z ostatniego wynika, że w pętli po wyniku potrzebny jest drugi obiekt.',
    95: 'Własne czyszczenie zawsze coś pominie i psuje prawdziwe dane. Przy polach z liczbą apostrof w ogóle nie jest potrzebny do ataku.',
    96: 'Takie polecenia dają ten sam stan, ile razy ich nie wyślesz. DROP TABLE też „działa”, ale zabiera dane. Pomijanie wyjątków ukryje prawdziwe błędy.',
    97: 'Drugi podejrzany to brak commit() przy wyłączonym autocommit. Baza niczego nie gubi po cichu: albo wykona polecenie i odda liczbę, albo zgłosi błąd.',
    98: 'Dopóki nie ma commit(), możesz się wycofać. SELECT pokazuje, ile wierszy ma się zmienić, a liczba z UPDATE to potwierdza. Po zatwierdzeniu sprawdzanie jest spóźnione.',
    99: 'Jeden warunek if wyłapuje literówki, brak wiersza i zapomniany WHERE. Powtórzenie bywa groźne: cena obniżona dwa razy to już inna cena.',
    100: 'Te trzy nawyki usuwają większość kłopotów ze zwykłym SQL w Javie. Brak wyjątku mówi tylko, że polecenie było poprawne, a nie że w coś trafiło.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: trzy metody i jeden wspólny wynik', t: 'Wysyłamy te same rodzaje poleceń różnymi metodami i zapisujemy odpowiedzi.\n\n1. **`execute` z `CREATE`** oddaje `false`. To nie porażka, tylko „nie mam wierszy”.\n2. **`execute` z `SELECT`** oddaje `true`, a wiersze odbierasz osobno.\n3. **Zła metoda** to wyjątek: `executeQuery` z `UPDATE` i `executeUpdate` z `SELECT`.\n4. **Drugie zapytanie na tym samym obiekcie** zamyka pierwszy wynik. Odczyt z niego kończy się wyjątkiem.\n5. **Dwa osobne obiekty** nie przeszkadzają sobie.\n\nPunkt czwarty w prawdziwym kodzie wygląda tak: pętla po klientach, a w środku metoda, która dostała ten sam `Statement`. Pierwszy klient przechodzi, drugi już nie.', k: String.raw`import java.sql.*;

interface Proba { Object zrob() throws SQLException; }

static void pokaz(String nazwa, Proba proba) {
    try {
        System.out.println(nazwa + ": " + proba.zrob());
    } catch (SQLException e) {
        System.out.println(nazwa + ": wyjątek");
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement();
     Statement drugi = c.createStatement()) {
    pokaz("execute CREATE", () -> s.execute("CREATE TABLE ksiazki (tytul VARCHAR(20), cena INT)"));
    pokaz("executeUpdate INSERT", () -> s.executeUpdate("INSERT INTO ksiazki VALUES ('Lalka', 40), ('Potop', 60)"));
    pokaz("execute SELECT", () -> s.execute("SELECT * FROM ksiazki"));
    pokaz("licznik po SELECT", () -> s.getUpdateCount());
    pokaz("executeQuery UPDATE", () -> s.executeQuery("UPDATE ksiazki SET cena = 1"));
    pokaz("executeUpdate SELECT", () -> s.executeUpdate("SELECT * FROM ksiazki"));

    ResultSet pierwszy = s.executeQuery("SELECT tytul FROM ksiazki ORDER BY tytul");
    pierwszy.next();
    drugi.executeUpdate("UPDATE ksiazki SET cena = cena + 1");
    pokaz("po drugim Statement", () -> pierwszy.getString(1));
    s.executeUpdate("UPDATE ksiazki SET cena = cena + 1");
    pokaz("po tym samym Statement", () -> pierwszy.getString(1));
}
// execute CREATE: false
// executeUpdate INSERT: 2
// execute SELECT: true
// licznik po SELECT: -1
// executeQuery UPDATE: wyjątek
// executeUpdate SELECT: wyjątek
// po drugim Statement: Lalka
// po tym samym Statement: wyjątek`,
    grafika: { plik: 't-ktora-metoda', svg: ['tabele', { title: 'Polecenie i metoda', alt: 'Tabela czterech rodzajów poleceń i trzech metod. SELECT pasuje do executeQuery i execute, a executeUpdate rzuca wyjątek. INSERT, UPDATE i DELETE pasują do executeUpdate i execute. CREATE i DROP dają zero z executeUpdate i false z execute.', note: 'execute przyjmie wszystko, ale o wynik trzeba dopytać.', tables: [{ name: 'Co odda metoda', cols: ['polecenie', 'executeQuery', 'executeUpdate', 'execute'], rows: [['SELECT', 'wiersze', 'wyjątek', 'true'], ['INSERT, UPDATE, DELETE', 'wyjątek', 'liczba wierszy', 'false'], ['CREATE, DROP', 'wyjątek', '0', 'false'], ['nie wiesz, co przyjdzie', 'może rzucić', 'może rzucić', 'true albo false']], cell: { '0,1': 'ok', '0,2': 'no', '0,3': 'host', '1,1': 'no', '1,2': 'ok', '1,3': 'host', '2,1': 'no', '2,2': 'ok', '2,3': 'ok', '3,1': 'no', '3,2': 'no', '3,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: własna konsola SQL', t: 'Tak w środku wygląda okno zapytań w DBeaverze. Dostaje dowolny tekst i nie wie z góry, co przyjdzie. To jedno z niewielu miejsc, w których `Statement` z tekstem od człowieka jest w porządku: człowiek i tak ma pełny dostęp do tej bazy.\n\n1. **`execute()`** przyjmuje każde polecenie i mówi, czy są wiersze.\n2. **Nagłówki** bierzemy z metadanych. Konsola nie zna tabel.\n3. **Najwyżej dwa wiersze** na ekran. Pobieramy trzy, żeby wiedzieć, czy jest coś dalej.\n4. **Błąd** nie kończy programu. Pokazujemy kod i czekamy na następne polecenie.\n5. **`NULL`** drukujemy wyraźnie. Pusty tekst wygląda inaczej niż brak.\n6. **Tylko do odczytu.** Przed `UPDATE` i `DELETE` bez `WHERE` konsola ostrzega. To proste sprawdzenie tekstu, które pomaga na pomyłki, a nie na włamywaczy.', k: String.raw`import java.sql.*;

static void wykonaj(Statement s, String sql) {
    System.out.println("> " + sql);
    if (sql.matches("(?is)\\s*(update|delete)\\b.*") && !sql.matches("(?is).*\\bwhere\\b.*")) {
        System.out.println("  zatrzymane: brak WHERE");
        return;
    }
    try {
        s.setMaxRows(3);
        if (!s.execute(sql)) {
            System.out.println("  zmienione wiersze: " + s.getUpdateCount());
            return;
        }
        try (ResultSet r = s.getResultSet()) {
            ResultSetMetaData opis = r.getMetaData();
            StringJoiner naglowek = new StringJoiner(" | ", "  ", "");
            for (int i = 1; i <= opis.getColumnCount(); i++) naglowek.add(opis.getColumnLabel(i));
            System.out.println(naglowek);
            for (int nr = 1; r.next(); nr++) {
                if (nr == 3) { System.out.println("  … jest więcej"); break; }
                StringJoiner wiersz = new StringJoiner(" | ", "  ", "");
                for (int i = 1; i <= opis.getColumnCount(); i++) {
                    String wartosc = r.getString(i);
                    wiersz.add(wartosc == null ? "<NULL>" : wartosc);
                }
                System.out.println(wiersz);
            }
        }
    } catch (SQLException e) {
        System.out.println("  błąd " + e.getSQLState());
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    for (String sql : List.of(
            "CREATE TABLE ksiazki (tytul VARCHAR(20), cena INT)",
            "INSERT INTO ksiazki VALUES ('Lalka', 40), ('Potop', NULL), ('Quo vadis', 50)",
            "SELECT tytul, cena AS zl FROM ksiazki ORDER BY tytul",
            "SELECT tytul FROM ksiazkii",
            "DELETE FROM ksiazki",
            "DELETE FROM ksiazki WHERE cena > 45",
            "SELECT COUNT(*) AS zostalo FROM ksiazki")) wykonaj(s, sql);
}
// > CREATE TABLE ksiazki (tytul VARCHAR(20), cena INT)
//   zmienione wiersze: 0
// > INSERT INTO ksiazki VALUES ('Lalka', 40), ('Potop', NULL), ('Quo vadis', 50)
//   zmienione wiersze: 3
// > SELECT tytul, cena AS zl FROM ksiazki ORDER BY tytul
//   TYTUL | ZL
//   Lalka | 40
//   Potop | <NULL>
//   … jest więcej
// > SELECT tytul FROM ksiazkii
//   błąd 42S02
// > DELETE FROM ksiazki
//   zatrzymane: brak WHERE
// > DELETE FROM ksiazki WHERE cena > 45
//   zmienione wiersze: 1
// > SELECT COUNT(*) AS zostalo FROM ksiazki
//   ZOSTALO
//   2` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`Method is only allowed for a query. Use execute or executeUpdate`.** `executeQuery` dostało `UPDATE` albo `CREATE`.\n- **`The object is already closed` w drugim obrocie pętli.** W środku użyto tego samego `Statement`.\n- **Błąd składni zaraz przy nazwie tabeli.** Skleiły się dwie linie bez spacji. Wypisz gotowy SQL i przeczytaj go.\n- **Błąd tylko dla niektórych nazwisk.** Apostrof w danych. Przejdź na `PreparedStatement`.\n- **Raport ma dokładnie 1000 wierszy.** Zadziałało `setMaxRows`, a to nie daje żadnego ostrzeżenia.\n- **Brakuje pamięci przy dużym `SELECT` w PostgreSQL.** `setFetchSize` działa dopiero po wyłączeniu autocommitu.\n- **Numer z `getGeneratedKeys()` nie przychodzi.** Nie poproszono o niego przy wysyłaniu.' },
];
