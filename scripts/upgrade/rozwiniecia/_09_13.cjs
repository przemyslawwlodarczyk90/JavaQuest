// 09/13 wyjątki w JDBC: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient zakłada konto, a e-mail jest już zajęty. Baza rzuca `SQLException`. Możesz pokazać „Błąd serwera” albo „Ten e-mail ma już konto”. Ta lekcja uczy, jak rozpoznać, co się stało, i co z tym zrobić.\n\nPo tej lekcji będziesz umieć:\n\n- odczytać z wyjątku kod i przyczynę,\n- odróżnić błąd użytkownika od awarii,\n- zamienić błąd bazy na własny wyjątek bez gubienia śladu,\n- powiedzieć, który błąd warto powtórzyć, a który nie.' },
    2: { t: 'Jeden typ wyjątku oznacza bardzo różne kłopoty: brak sieci, literówkę w SQL, zajętą wartość, przegrany wyścig. Dlatego zaglądasz do środka:\n\n- `getMessage()`: opis dla człowieka, do logu.\n- `getSQLState()`: pięć znaków ze standardu, np. `23505`. Po tym rozpoznajesz błąd w kodzie.\n- `getErrorCode()`: własny numer danej bazy. PostgreSQL podaje tu zawsze 0.\n- `getCause()`: co było powodem, np. zerwana sieć.\n\nTo wyjątek sprawdzany (checked): kompilator wymaga `catch` albo `throws`, dlatego `throws SQLException` stoi przy tylu metodach JDBC.' },
    3: { t: 'Na desce świeci się kontrolka i to jest `SQLException`: coś jest nie tak. Mechanik podłącza komputer i czyta kod usterki, a to jest `getSQLState()`. Od kodu zależy, czy dolać paliwa, czy wezwać lawetę. Zaklejenie kontrolki taśmą, czyli pusty `catch`, niczego nie naprawia.' },
    4: { t: 'Te grupy spotkasz najczęściej. Zapamiętaj pytanie „kto ma coś zrobić?”: przy `22` i `23` użytkownik, przy `40` program ma spróbować jeszcze raz, przy `42` programista, a przy `08` dyżurny:' },
    5: { t: 'Zajęty e-mail i pusty e-mail to ta sama grupa `23`, ale inny komunikat dla klienta. Porównuj więc cały kod, a nie sam początek:' },
    6: { t: 'Warstwa bazy zamienia kod na wyjątek, który rozumie reszta programu. Kod `23505` dotyczy każdej kolumny bez powtórek, także klucza głównego. Gdy tabela ma ich kilka, nazwij reguły w `CREATE TABLE` i sprawdź, która zawiodła.\n\nOpłaca się mała rodzina wyjątków: ogólny `DataAccessException`, a po nim dziedziczy `DuplicateEmailException`. Formularz rejestracji łapie ten dokładny, a reszta programu jednym `catch` obsługuje wszystkie kłopoty z bazą:' },
    7: { t: 'Każda warstwa robi swoje, a szczegóły bazy nie wychodzą na zewnątrz. Błąd zapisuje w logu tylko ten, kto kończy jego obsługę, dlatego jedna awaria to jeden wpis:' },
    8: { t: 'H2 i MySQL rzucają podklasy, np. `SQLIntegrityConstraintViolationException`. PostgreSQL tego nie robi: tam zawsze jest `PSQLException`. Dlatego pewniejszy jest kod.\n\nGdy pada `executeBatch()`, dostajesz `BatchUpdateException`. `getUpdateCounts()` mówi, co przeszło, a `getNextException()` prowadzi do właściwego błędu. W naszej próbie w H2 paczka z dwoma złymi wierszami dała wynik `-3, -3, 1`, a łańcuch kolejno 23505 i 23513. Bez przejścia po łańcuchu zobaczysz tylko pierwszy powód.\n\nNie myl tego z `getCause()`. Przyczyna mówi, dlaczego powstał ten błąd, a następny wyjątek to osobny błąd obok, np. drugi zły wiersz.' },
    9: { t: '- Rejestracja, zamówienia, każdy formularz.\n- Spring sam zamienia kody na `DuplicateKeyException` i inne.\n- Ponawianie po zakleszczeniu dwóch transakcji.\n- Alarmy: `08…` budzi dyżurnego, `23…` nie.\n- Rekrutacja: „jak rozpoznasz naruszenie `UNIQUE`?”.' },
    10: { t: '- Tekst z `getMessage()` zmienia się z wersją i językiem bazy.\n- Całe `23` to nie tylko duplikat: także pusta wartość i zły klucz obcy.\n- `getSQLState()` może być `null`, więc pisz `"23505".equals(kod)`.\n- Pusty `catch` ukrywa awarię.\n- Komunikat bazy pokazany klientowi zdradza nazwy tabel i dane. H2 przy powtórzonym numerze wypisał nam cały cudzy wiersz, razem z adresem.\n- Baza zgłasza tylko pierwszą złamaną regułę, nawet gdy złe są trzy pola.' },
    11: { t: 'Działa do pierwszej zmiany wersji bazy. Do tego przepada przyczyna, a za długi albo pusty e-mail też zostanie nazwany zajętym, bo w komunikacie jest nazwa kolumny:' },
    12: { t: 'Znany kod dostaje własny wyjątek, reszta leci dalej w całości. Drugi argument `e` zachowuje kod bazy i miejsce błędu, a w logu pojawi się po słowach „Caused by”:' },
    13: { t: 'Kody dla H2 i PostgreSQL. Różnice są zaznaczone, dlatego obsługę błędów testuj na takiej bazie, jakiej używasz na serwerze. MySQL dla całej grupy podaje często samo `23000`, a duplikat poznasz tam po `getErrorCode()` równym 1062:' },
    14: { t: '- Zła wartość od użytkownika: własny wyjątek i jasne zdanie.\n- Przegrany wyścig: `rollback()` i cała transakcja od nowa, kilka razy, z krótką losową przerwą.\n- Zły SQL: niech poleci. To błąd programu, nie użytkownika.\n- Zerwane połączenie przy zapisie: nie wiadomo, czy się udał. Sprawdź, zanim powtórzysz.\n- Nie wiesz, co to: opakuj z przyczyną i puść dalej.' },
    15: { t: 'Błąd rozpoznawaj po `getSQLState()`, a nie po tekście. Znany kod zamień na własny wyjątek i podaj oryginał jako przyczynę. Ponawiaj tylko przegrane wyścigi. Klientowi pokaż zwykłe zdanie, a szczegóły zostaw w logu.' },
  },
  o: {
    1: { D: 'Po getErrorCode() równym zero' },
    2: { C: 'Do porównywania różnych baz' },
    3: { B: 'Numer wersji bazy danych' },
    21: { A: 'startsWith nie działa na kodach z bazy' },
    22: { A: 'Słowa throws przy metodzie', B: 'Wywołania rollback()', C: 'Drugiego bloku catch dla Exception' },
    24: { D: 'Nic, baza powtórzy sama' },
    25: { A: 'Żeby baza zdążyła odświeżyć indeksy', C: 'Żeby pula otworzyła nowe połączenie', D: 'Żeby numery wierszy się nie powtórzyły' },
    26: { C: 'Tyle razy, ile jest połączeń w puli' },
    27: { B: 'Cofnięcie pierwszego zapisu', C: 'Zakleszczenie z samym sobą' },
    28: { D: 'Skończył się limit czasu' },
    29: { C: 'Zwiększyć limit czasu', D: 'Wywołać commit() i iść dalej' },
    31: { B: 'Jest za krótki, żeby coś z niego zrozumieć', C: 'Zawsze jest po angielsku', D: 'Jego odczyt kończy transakcję' },
    32: { B: 'Pustą stronę z kodem 200' },
    33: { A: 'Program się zatrzyma', C: 'Kompilator wypisze ostrzeżenie', D: 'Baza powtórzy polecenie, gdy znów wstanie' },
    34: { A: 'Wyjątek zmieni typ', C: 'log.error zamyka połączenie' },
    37: { A: 'Trzeba go sprawdzać przez instanceof', D: 'Leci tylko przy kompilacji' },
    38: { A: 'Bo jego obsługa jest wolna', B: 'Bo wymaga otwartego połączenia', C: 'Bo metody z logiką nie mogą rzucać wyjątków' },
    40: { A: 'Pomija go i zwraca null', B: 'Zapisuje w logu i kończy metodę' },
    41: { C: 'Oba oznaczają brak miejsca na dysku' },
    42: { C: 'Usunąć najpierw jego zamówienia, bez pytania' },
    43: { C: 'Tylko zbyt długi tekst', D: 'Tylko brak wartości' },
    46: { A: 'Pozwala założyć dwa konta', B: 'Zdradza hasło tego konta', C: 'Zatwierdza transakcję' },
    47: { D: 'Wyjątek przy starcie' },
    48: { D: 'PostgreSQL ma na to kod 23000' },
    49: { C: 'Gdy sqlState jest równy null', D: 'Tylko w testach jednostkowych' },
    50: { C: 'Trzeba dodać drugi klucz do tabeli' },
    51: { D: 'Zabrakło praw do tabeli' },
    52: { A: 'Od restartu bazy', B: 'Od loginu i hasła', D: 'Od zwiększenia puli' },
    53: { D: 'Baza ma za dużo połączeń z puli' },
    55: { C: 'Skończyła się pula połączeń', D: 'Sieć jest zbyt wolna' },
    56: { D: 'Złe kodowanie znaków na stronie' },
    58: { B: 'W getMessage() pierwszego wyjątku', C: 'W następnej paczce' },
    59: { B: 'Niczym, to dwie nazwy jednej metody' },
    60: { A: 'Auto-commit i brak catch', D: 'Tysiąc osobnych poleceń' },
    61: { D: 'Pusty catch wokół całej pętli' },
    63: { C: 'Dane już zapisano', D: 'Połączenie trzeba zamknąć na stałe' },
    64: { A: 'Ten z rollback(), bo jest nowszy', D: 'Nowy wyjątek bez przyczyny' },
    65: { A: 'Gdy metoda jest prywatna', C: 'Gdy metoda zwraca boolean', D: 'Nigdy, to zawsze czytelne' },
    67: { C: 'Pula, przy oddawaniu połączenia', D: 'Sterownik, przez SQLWarning' },
    68: { B: 'Exception nie ma metody getCause()', D: 'Exception wymaga bloku finally' },
    69: { A: 'Uruchomić test tysiąc razy', C: 'Wyłączyć serwer w czasie testu', D: 'Ustawić w H2 bardzo krótki limit' },
    70: { B: 'Tak, jeśli sprawdzisz każdy kod', C: 'Nie, trzeba testować na serwerze' },
    71: { B: 'Na polskie znaki', C: 'Na długość wpisu', D: 'Na kolejność parametrów' },
    72: { A: 'Adres i hasło do bazy', B: 'Cały wynik zapytania', D: 'Wersję sterownika' },
    73: { A: 'Wyłączyć alarmy o bazie', C: 'Usunąć UNIQUE z tabeli', D: 'Wysyłać alarmy raz na dobę' },
    74: { C: 'Wyjątek z grupy 01, łapany w catch' },
    75: { C: 'Będzie czekać bez końca', D: 'Zamknie oba połączenia' },
    76: { A: 'Spring wykonuje tylko pierwszy obrót pętli', B: 'Przerwa między próbami jest za krótka', D: 'Wyjątek nie ma już kodu' },
    77: { C: 'Zostaną do następnej transakcji', D: 'Zależy od poziomu izolacji' },
    78: { A: 'Nic, wyjątek zachowuje całość', B: 'toString() zwraca null' },
    79: { B: 'Bez pól wyjątek się nie skompiluje', C: 'Sterownik wpisuje tam wartość', D: 'Żeby wyjątek był szybszy' },
    80: { D: 'Jeden na każdą metodę repozytorium' },
    81: { A: 'Tak, baza sprawdza to samo drugi raz', D: 'Nie, w Javie nie sprawdzisz długości tekstu' },
    82: { A: 'Pozostałe wartości są poprawne', B: 'Sterownik ukrywa resztę', C: 'Resztę podaje getUpdateCounts()' },
    83: { B: 'W kontrolerze, przed odpowiedzią', C: 'W metodzie main' },
    84: { A: 'Sterownik, przed wysłaniem', D: 'Kontroler, po błędzie 22001' },
    88: { A: 'Poleci, ale wiersz się zapisze', D: 'Trafi do SQLWarning' },
    89: { A: 'Nic, zostawić pusty', C: 'Uśpić jeszcze raz', D: 'Od razu ponowić zapis' },
    91: { C: 'Po wyniku 0 z executeUpdate()', D: 'Po pustym ResultSet' },
    92: { A: 'Checked, bo kompilator przypomni o obsłudze', B: 'Bez różnicy, rollback działa tak samo', D: 'Error, bo to awaria' },
    93: { C: 'Nie skompiluje się', D: 'Złapie wszystkie błędy z grupy 23' },
    94: { A: 'Kod jest liczbą', B: 'Kod ma na końcu spację', C: 'state bywa pusty' },
    97: { D: 'Łapać samo Exception' },
    98: { B: 'Baza, we własnym dzienniku', C: 'Nikt, wystarczy kod HTTP' },
    99: { B: 'Pusty catch, żeby program się nie zatrzymał', C: 'Zwrot null przy każdym błędzie bazy', D: 'Ponawianie wszystkiego, aż się uda' },
    100: { D: 'Błąd zawsze najlepiej powtórzyć' },
  },
  w: {
    1: 'Kod pochodzi ze standardu i nie zależy od języka komunikatu. Sam typ SQLException mówi tylko, że coś poszło nie tak, a słowo „email” jest też w błędzie o pustym polu.',
    2: 'Tekst zmienia się z wersją i językiem bazy, więc nie opieraj na nim decyzji. Klientowi zdradziłby nazwy tabel, a czasem i dane.',
    3: 'Trzy dalsze znaki doprecyzowują powód. Po grupie często już wiadomo, co robić: 22 i 23 to dane, 40 wyścig, 42 zły SQL, 08 połączenie.',
    4: 'E-mail a@x.pl już jest, a kolumna ma UNIQUE. 23502 to brak wartości, a 42S02 brak tabeli. Ten sam kod dostałbyś za powtórzony numer 1.',
    5: 'E-mail jest wymagany (NOT NULL), a go nie podano. Grupa jest ta sama co przy duplikacie, powód inny, więc i zdanie dla klienta musi być inne.',
    6: 'Wiek 12 nie spełnia CHECK (wiek >= 18). PostgreSQL ma na to 23514, dlatego kody sprawdzaj na swojej bazie. Adres jest wolny i krótki, więc nie o niego chodzi.',
    7: 'Adres ma 16 znaków i nie mieści się w VARCHAR(10). To grupa 22, czyli zła wartość, a nie 23, czyli złamana reguła. Baza niczego nie ucina po cichu.',
    8: 'Jest literówka w nazwie tabeli. Brak kolumny ma 42S22. W PostgreSQL to 42P01 i 42703. Cała grupa 42 to błąd w programie, użytkownik nic tu nie poprawi.',
    9: 'Dzielenie przez zero to zła wartość, więc grupa 22. W Javie byłby ArithmeticException, ale tu liczy baza. Pomaga NULLIF(dzielnik, 0).',
    10: 'Ten catch łapie tylko błędy grupy 42, a resztę rzuca dalej. Duplikat dotrze więc do wywołującego. Tak wygląda uczciwe „nie znam, nie ruszam”.',
    11: 'Kod trzeba podać w konstruktorze jako drugi argument. Brakuje go czasem też w wyjątkach sterowników i pul, więc porównuj "23505".equals(kod), a nie odwrotnie.',
    12: 'Literał stoi po lewej, więc nic nie wybucha. e.getSQLState().equals("23505") rzuciłoby NullPointerException i zakryło prawdziwy błąd.',
    13: 'Przyczyna podana w konstruktorze zostaje w wyjątku. Bez drugiego argumentu getCause() dałoby null i program nie wypisałby nic.',
    14: 'setNextException dokleja następny błąd na końcu łańcucha. Pętla idzie, aż dostanie null, i samego null już nie wypisuje.',
    15: 'Auto-commit zatwierdził pierwszy INSERT, zanim drugi się nie udał. Do cofnięcia obu trzeba transakcji. Pusty catch dodatkowo ukrył, że trzeciego klienta brakuje.',
    16: 'rollback() cofnął też pierwszy, udany INSERT. Został tylko wiersz sprzed transakcji, więc import można spokojnie powtórzyć w całości.',
    17: 'EXECUTE_FAILED to -3. H2 próbuje też następnych wierszy, a PostgreSQL przerywa na pierwszym złym. Wynik paczki zależy więc od bazy.',
    18: 'H2 rzuca podklasę ze standardu JDBC. Sterownik PostgreSQL rzuca zwykłe PSQLException i byłoby false. Dlatego decyzję opieraj na kodzie.',
    19: 'Brak pasujących wierszy to nie błąd, więc catch nawet nie ruszy. executeUpdate() oddaje 0 i musisz sprawdzić to sam.',
    20: 'DriverManager nie znalazł nikogo, kto zna taki adres, więc sieci nawet nie próbował. Kod to 08001, ten sam co przy wyłączonym serwerze, dlatego przeczytaj też tekst.',
    21: 'W grupie 23 jest też brak wartości, CHECK i klucz obcy. Do duplikatu porównuj cały kod 23505. Klient z pustym polem przeczytałby „masz już konto”.',
    22: 'W logu zostanie „Błąd bazy” bez kodu i bez miejsca. Oryginał podawaj zawsze: throw new RuntimeException("Błąd bazy", e).',
    23: 'Po chwili rywal skończy i transakcja przejdzie. Pozostałe skończą się tak samo za każdym razem, bo dane i tabele się nie zmieniły.',
    24: 'Dane odczytane na początku mogły się zmienić. Powtórka samego końca liczyłaby na starych wartościach, a po przerwaniu wcześniejsze kroki i tak są cofnięte.',
    25: 'Dwie transakcje, które się zakleszczyły, po równej przerwie ruszyłyby razem. Losowość je rozdziela. Zwykle wystarczy kilkadziesiąt milisekund, rosnących z każdą próbą.',
    26: 'Ponawianie bez końca przy awarii dobija bazę i trzyma użytkownika. Trzy próby zwykle wystarczą, a ostatni błąd musi polecieć dalej, a nie zniknąć.',
    27: 'Odpowiedź mogła zginąć już po zapisie. Pomaga własny numer operacji z UNIQUE: powtórka dostanie wtedy 23505 i wiesz, że pierwsza próba przeszła.',
    28: 'PostgreSQL po błędzie odrzuca wszystko do końca transakcji. H2 i MySQL pozwalają iść dalej, więc test na H2 tego nie pokaże. Szukaj w logu pierwszego błędu.',
    29: 'rollback(savepoint) cofa tylko nieudany krok i naprawia transakcję. Samo złapanie wyjątku w Javie nie wystarczy, bo baza o tym nie wie.',
    30: 'Serwer działa dobrze, a dane kłócą się z istniejącymi. 500 oznaczałoby awarię i budziło dyżurnego, a 404 mówiłoby, że czegoś brakuje.',
    31: 'Komunikat o duplikacie potrafi zawierać cudzy adres: H2 wypisał nam cały istniejący wiersz. Dla atakującego to darmowa mapa bazy.',
    32: 'Po numerze znajdziesz w logu całość, a klient ma co podać pomocy technicznej. Ślad wyjątku i SQL mówią za dużo o programie, a pusta strona nic.',
    33: 'Klient zobaczy „Zapisano”, a danych nie ma. To jeden z najdroższych błędów, bo nikt o nim nie wie, dopóki ktoś nie zapyta o zamówienie.',
    34: 'Trudno policzyć, ile było awarii, bo pięć warstw daje pięć wpisów. Albo zapisz w logu, albo rzuć dalej. Loguje ten, kto kończy obsługę.',
    35: 'Trafia na standardowe wyjście błędów, bez poziomu i numeru żądania. Użyj loggera i podaj mu wyjątek jako ostatni argument. Przyczyny akurat pokazuje.',
    36: 'Podaj cały wyjątek: log.error("Nie zapisano", e). Sam tekst nie powie, z którego miejsca przyszedł błąd ani że na dole była zerwana sieć.',
    37: 'Kompilator tego pilnuje. Dlatego często zamienia się go na własny RuntimeException w warstwie danych, żeby throws nie ciągnęło się przez cały program.',
    38: '„Zajęty e-mail” ma sens w sklepie, „23505” nie. Zmiana bazy dotknie wtedy jednej warstwy, a test logiki nie potrzebuje bazy.',
    39: 'Większość metod po drodze i tak nic z nim nie zrobi, więc throws byłoby szumem. Łapie go ten, kto umie odpowiedzieć. Spring domyślnie cofa też tylko takie.',
    40: 'Zajęty e-mail to DuplicateKeyException niezależnie od bazy. Robi więc to samo, co ćwiczysz w tej lekcji. Ponawiania sam nie włącza.',
    41: 'Pierwszy to przegrany wyścig, drugi zakleszczenie. Baza wybrała Twoją transakcję do przerwania. SQL jest poprawny, zabrakło tylko szczęścia.',
    42: 'Reguła chroni zamówienia przed zostaniem bez właściciela. Zamiast usuwać, możesz oznaczyć klienta jako nieaktywnego. Powtarzanie da ten sam wynik.',
    43: 'H2 rozdziela je na 23506 i 23503. W PostgreSQL rozpoznawaj po nazwie reguły albo po tym, co właśnie robisz: dodajesz czy usuwasz.',
    44: 'CONSTRAINT uq_email UNIQUE (email) da Ci stałą nazwę: w H2 widać ją w komunikacie jako UQ_EMAIL. PostgreSQL oddaje ją osobno przez getConstraint().',
    45: 'Dwie osoby mogą zobaczyć „wolny” w tej samej chwili. Pewność daje dopiero UNIQUE i jego błąd. SELECT przydaje się tylko do szybkiej podpowiedzi w formularzu.',
    46: 'W wrażliwych serwisach piszesz „Wysłaliśmy wiadomość”, a szczegóły idą na podany adres. W zwykłym sklepie wygoda często wygrywa.',
    47: 'Bloki są sprawdzane z góry na dół, a pierwszy łapie wszystko, bo druga klasa po nim dziedziczy. Podklasy zawsze pisz wcześniej.',
    48: 'Kod 23505 jest za to w obu. Testy na H2 nie zastąpią testów na tej bazie, na której działasz. UNIQUE działa w PostgreSQL normalnie, inny jest tylko typ wyjątku.',
    49: 'W Oracle i MySQL numer bywa dokładniejszy, np. 1062 to duplikat w MySQL. Po zmianie bazy ten kod trzeba przepisać, a w PostgreSQL zawsze jest tam 0.',
    50: '23000 to cała grupa bez szczegółów, więc patrzysz na numer 1062. Jedna klasa z tłumaczeniem upraszcza sprawę: zmiana bazy to zmiana jednego pliku.',
    51: 'To awaria, a nie błąd klienta. Pokaż „spróbuj za chwilę” i powiadom dyżurnego. Złe hasło ma osobną grupę 28, a brak praw i literówki są w 42.',
    52: 'Java nie znalazła biblioteki pasującej do początku adresu jdbc:…. Do samej bazy w ogóle nie dotarła, więc login i restart nic tu nie zmienią.',
    53: 'Baza nie działa albo podałeś zły port. W kontenerze localhost to sam kontener, a nie Twój komputer. Przy złym haśle serwer by odpowiedział.',
    54: 'Grupa 28 to nieudane logowanie. Serwer odpowiedział, więc adres i port są dobre. H2 w naszej próbie dał 28000, PostgreSQL przy złym haśle daje 28P01.',
    55: 'Program pyta o kolumnę, której jeszcze nie ma. Złe dane dałyby grupę 22 albo 23, a kłopoty z siecią 08.',
    56: 'Apostrof zamknął tekst w SQL, a reszta nazwiska stała się poleceniem. To dziura SQL Injection: użyj PreparedStatement i znaku zapytania.',
    57: 'Wartość -3 (EXECUTE_FAILED) oznacza nieudane. Tablica może być krótsza niż paczka, gdy sterownik przerwał. Numer pozycji mówi, który wiersz poprawić.',
    58: 'Zwykły wydruk śladu pokazuje przyczyny (getCause), a nie zawsze następne błędy. Wypisz je w pętli. Kolejna paczka nic już o tej nie wie.',
    59: 'Zerwana sieć jest przyczyną. Drugi zły wiersz w paczce jest kolejnym błędem obok. Pierwszą metodę ma każdy wyjątek w Javie, drugą tylko SQLException.',
    60: 'Bez transakcji nie wiadomo, które wiersze zostały, bo to zależy od bazy. Po cofnięciu poprawiasz plik i wgrywasz całość.',
    61: 'Jest wolniej, ale znasz numer i powód każdej porażki. Można też najpierw spróbować paczką, a zejść do wierszy po błędzie. Pusty catch zgubiłby numery.',
    62: 'Lepszy błąd po 5 sekundach niż zajęte połączenie na godzinę. Potem poszukaj powodu: indeks albo blokada. Częściowego wyniku nie dostaniesz.',
    63: 'Transient znaczy przejściowy. Sterownik PostgreSQL tych klas nie używa, więc i tak sprawdzaj kod. Duplikat w H2 jest z tej drugiej grupy: powtórka nic nie da.',
    64: 'Pierwszy mówi, od czego się zaczęło. Drugi to zwykle skutek zerwanego połączenia, więc sam wskazałby złe miejsce. try-with-resources robi tak samo.',
    65: 'Wywołujący pomyli awarię bazy z brakiem klienta i np. zaproponuje założenie konta. Awaria ma lecieć jako wyjątek, a false znaczyć jedno.',
    66: 'next() oddaje false. Zwróć Optional.empty() albo rzuć własny wyjątek „nie ma takiego klienta”. 42S02 znaczyłoby, że nie ma całej tabeli.',
    67: 'Zero wierszy to dla bazy poprawny wynik. W programie często znaczy, że ktoś usunął albo zmienił ten wiersz, zanim zdążyłeś zapisać.',
    68: 'NullPointerException udawałby wtedy awarię bazy i nikt nie szukałby go w kodzie. Łap tak wąsko, jak umiesz coś zrobić.',
    69: 'Konstruktor przyjmuje kod. Tłumaczenie i ponawianie sprawdzisz w ułamku sekundy i zawsze z tym samym wynikiem, bez liczenia na szczęście.',
    70: 'Musisz wiedzieć, że baza naprawdę odda ten kod: CHECK ma inny w H2 i w PostgreSQL. Pomaga Testcontainers, czyli prawdziwa baza w teście.',
    71: 'Log czyta więcej osób niż bazę i leży dłużej, często bez szyfrowania. Zapisuj numer klienta, a nie jego PESEL.',
    72: '„Nie zapisano zamówienia 1204” skraca szukanie. Samo „Błąd bazy” niczego nie zawęża, a haseł i całych wyników w logu być nie może.',
    73: 'Przy takim szumie prawdziwa awaria zginie. Grupy 22 i 23 zapisuj spokojnie, alarmuj przy 08. Usunięcie UNIQUE usunęłoby alarm razem z ochroną danych.',
    74: 'Polecenie się udało, ale baza ma uwagę, np. o uciętej wartości. Nic nie leci do catch. Bez wywołania getWarnings() nikt jej nie zobaczy.',
    75: 'Ofiara dostaje błąd z grupy 40 i może spróbować ponownie, a druga kończy normalnie. Pomaga też stała kolejność zmieniania wierszy.',
    76: 'Ponawiaj na zewnątrz, żeby każda próba dostała nową transakcję. W środku każdy obrót pisze do tej, którą baza już skreśliła.',
    77: 'Domyślnie cofa RuntimeException i Error. Dla sprawdzanych trzeba rollbackFor. To kolejny powód, by własne wyjątki były RuntimeException.',
    78: 'Potem nikt nie odczyta już getSQLState() ani miejsca błędu. Podaj e, a nie jego opis. Kompilator nie zaprotestuje, bo oba zapisy są poprawne.',
    79: 'Formularz podświetli właściwe pole. Dane w polach są pewniejsze niż wycinanie ich z komunikatu, który ktoś kiedyś przeredaguje.',
    80: 'Jeśli dwa wyjątki obsługujesz tak samo, wystarczy jeden. Ogólny DataAccessException łapie resztę. Pięćdziesiąt klas nikt nie obsłuży osobno.',
    81: 'Do tabeli piszą też skrypty i inne programy. Reguła w bazie działa dla wszystkich, a kontrola w Javie pozwala pokazać kilka błędów naraz.',
    82: 'Sprawdź wszystkie pola w Javie, wtedy pokażesz komplet naraz. Błąd bazy zostaw jako ostatnią zaporę, bo klient poprawiałby formularz trzy razy.',
    83: 'Tylko tam wiadomo, co się robiło i na jakiej tabeli. Dalej wędruje już zrozumiały wyjątek, a kontroler zamienia go na kod HTTP.',
    84: 'Klient od razu widzi licznik znaków. 22001 zostaje na wypadek, gdy ktoś ominie formularz. Limit w obu miejscach musi być ten sam.',
    85: 'PostgreSQL da 22003, H2 przy zapisie dał nam 22004. Od tej chwili padnie każdy zapis. Zmień kolumnę na BIGINT, zanim do tego dojdzie.',
    86: 'Baza mogła zapisać, a zginęła tylko odpowiedź. Zapytaj o swój numer operacji, zanim powtórzysz. Zgadywanie w obie strony kosztuje: brak albo podwójny zapis.',
    87: 'Drugi zapis z tym samym numerem dostanie 23505. Wtedy wiesz, że pierwsza próba przeszła, i oddajesz jej wynik zamiast pobierać pieniądze drugi raz.',
    88: 'Wygodne przy imporcie. Sprawdzaj wynik, bo pominięty wiersz nie zostawia innego śladu. DO UPDATE zmieniłoby istniejący wiersz.',
    89: 'Thread.currentThread().interrupt() przekaże prośbę o zakończenie wyżej. Pusty catch ją gubi i program nie daje się zamknąć.',
    90: '3 × 3 × 3, bo każda warstwa powtarza całą serię tej pod spodem. Przy awarii takie mnożenie dobija bazę, więc ponawiaj tylko w jednym miejscu.',
    91: 'Dodaj, że w MySQL jest 23000 i numer 1062. To pokazuje, że widziałeś więcej niż jedną bazę. Komunikat zależy od wersji i języka.',
    92: 'Tak wybrał Spring. Uczciwie dodaj minus: kompilator nie przypomni o obsłudze, więc potrzebne jest jedno miejsce, które łapie resztę.',
    93: 'PostgreSQL podaje tylko tekstowy SQLState. W H2 obie wartości wyglądają podobnie i łatwo je pomylić, a test na H2 błędu nie zauważy.',
    94: 'Tekst ze sterownika to inny obiekt niż literał, choć czasem przypadkiem ten sam. Użyj "23505".equals(state), które działa też dla null.',
    95: 'Mówi, co poprawić. Dwa środkowe są dla programisty, a ostatnie nic nie wyjaśnia i klient będzie próbował jeszcze raz z tym samym wiekiem.',
    96: 'Pusta lista wygląda jak prawdziwa odpowiedź. Przy awarii powiedz wprost, że danych nie da się pobrać. Strona z błędem byłaby tu uczciwsza.',
    97: 'Np. CHECK to 23513 w H2 i 23514 w PostgreSQL. Popraw jedno miejsce z tłumaczeniem kodów. Test zrobił swoje: pokazał różnicę przed wdrożeniem.',
    98: 'Zwykle jedno miejsce na granicy programu. Dzięki temu jeden błąd to jeden wpis, z całym śladem i numerem sprawy dla klienta.',
    99: 'Niczego nie ukrywa i niczego nie udaje. Wywołujący wie, co się stało, a log ma komplet. null i pusty catch tylko przesuwają kłopot dalej.',
    100: 'Grupy 22 i 23 powiedz klientowi, 40 powtórz, 42 napraw w kodzie, a przy 08 zawołaj pomoc. Powtórzony duplikat zawsze da ten sam błąd.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: osiem błędów i ich kody', t: 'Jedna tabela, osiem sposobów, żeby coś poszło źle. Program wypisuje kod i mówi, kto ma działać.\n\n1. **Grupa 23** pojawia się cztery razy, za każdym razem z innym zakończeniem. Dlatego porównuj cały kod.\n2. **Za długi tekst** to 22001. Użytkownik może to poprawić.\n3. **Literówka w tabeli i zepsuty SQL** należą do grupy 42. Użytkownik nic tu nie zrobi, to błąd programisty.\n4. **Zły adres** to 08001.\n5. **Komunikat bazy** przy powtórzonym kluczu pokazujemy celowo. Zobacz, ile zdradza: nazwę reguły i wartość z cudzego wiersza. Dlatego idzie tylko do logu.\n\nPrzepisz sobie funkcję `kto()`. Ta jedna decyzja, kto ma zareagować, wystarcza do większości obsługi błędów w aplikacji.', k: String.raw`import java.sql.*;

static String kto(String kod) {
    if (kod == null) return "nie wiadomo: zapisz w logu";
    return switch (kod.substring(0, 2)) {
        case "22", "23" -> "użytkownik poprawia dane";
        case "40" -> "program próbuje jeszcze raz";
        case "42" -> "programista poprawia kod";
        case "08" -> "dyżurny sprawdza serwer";
        default -> "nie wiadomo: zapisz w logu";
    };
}

Map<String, String> proby = new LinkedHashMap<>();
proby.put("zajęty e-mail", "INSERT INTO klienci VALUES (2, 'ala@x.pl', 30, NULL)");
proby.put("pusty e-mail", "INSERT INTO klienci VALUES (3, NULL, 30, NULL)");
proby.put("wiek 5", "INSERT INTO klienci VALUES (4, 'b@x.pl', 5, NULL)");
proby.put("miasto 99", "INSERT INTO klienci VALUES (5, 'c@x.pl', 30, 99)");
proby.put("za długi e-mail", "INSERT INTO klienci VALUES (6, 'bardzodlugiadres@x.pl', 30, NULL)");
proby.put("literówka w tabeli", "SELECT * FROM klieci");
proby.put("zepsuty SQL", "SELEC * FROM klienci");

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE miasta (id INT PRIMARY KEY)");
    s.execute("""
            CREATE TABLE klienci (id INT PRIMARY KEY, email VARCHAR(12) NOT NULL, wiek INT CHECK (wiek >= 18),
                                  miasto INT REFERENCES miasta (id), CONSTRAINT uq_email UNIQUE (email))""");
    s.execute("INSERT INTO klienci VALUES (1, 'ala@x.pl', 30, NULL)");
    for (var p : proby.entrySet()) {
        try {
            s.execute(p.getValue());
        } catch (SQLException e) {
            System.out.println(p.getKey() + ": " + e.getSQLState() + ", " + kto(e.getSQLState()));
            if (p.getKey().equals("zajęty e-mail")) {
                String tekst = e.getMessage().toLowerCase(Locale.ROOT);
                System.out.println("  komunikat zdradza regułę: " + tekst.contains("uq_email")
                        + ", cudzy adres: " + tekst.contains("ala@x.pl"));
            }
        }
    }
}
try {
    DriverManager.getConnection("jdbc:nieznana:baza");
} catch (SQLException e) {
    System.out.println("zły adres: " + e.getSQLState() + ", " + kto(e.getSQLState()));
}
// zajęty e-mail: 23505, użytkownik poprawia dane
//   komunikat zdradza regułę: true, cudzy adres: true
// pusty e-mail: 23502, użytkownik poprawia dane
// wiek 5: 23513, użytkownik poprawia dane
// miasto 99: 23506, użytkownik poprawia dane
// za długi e-mail: 22001, użytkownik poprawia dane
// literówka w tabeli: 42S02, programista poprawia kod
// zepsuty SQL: 42001, programista poprawia kod
// zły adres: 08001, dyżurny sprawdza serwer`,
    grafika: { plik: 't-ponowic', svg: ['tabele', { title: 'Czy próbować jeszcze raz?', alt: 'Tabela pięciu błędów. Przegrany wyścig 40001 warto ponowić całą transakcją. Zajętej wartości 23505 i złego SQL z grupy 42 nie ma sensu ponawiać. Zerwane połączenie przed zapisem można ponowić, a w trakcie zatwierdzania najpierw trzeba sprawdzić, czy zapis wszedł.', note: 'Ponawiaj tylko to, co za chwilę może się udać bez zmiany danych.', tables: [{ name: 'Błąd i decyzja', cols: ['błąd', 'ponowić?', 'dlaczego'], rows: [['40001, wyścig', 'tak, całość od nowa', 'za chwilę będzie wolne'], ['23505, zajęte', 'nie', 'wynik będzie ten sam'], ['42S02, zły SQL', 'nie', 'kod się sam nie poprawi'], ['08001, brak połączenia', 'tak, z przerwą', 'serwer może wrócić'], ['zerwane przy commit()', 'najpierw sprawdź', 'zapis mógł się udać']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'no', '3,1': 'ok', '4,1': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: rejestracja odporna na błędy', t: 'Trzy warstwy: baza, usługa i odpowiedź dla człowieka. Każda robi swoje, a szczegóły SQL nie wychodzą na zewnątrz.\n\n1. **Rodzina wyjątków.** `BladBazy` jest ogólny, a `ZajetyEmail` dokładniejszy. Są niesprawdzane, więc nie zaśmiecają sygnatur metod.\n2. **Warstwa bazy** zamienia kod na wyjątek i zawsze podaje oryginał jako przyczynę.\n3. **Ponawianie** dotyczy tylko kodu 40001. Limit prób jest mały, a przerwa rośnie. W prawdziwym programie dodaj do niej losową część, żeby dwie strony nie wracały w tej samej chwili.\n4. **Odpowiedź**: znany błąd dostaje jasne zdanie, nieznany krótki numer. Klient podaje numer, a Ty znajdujesz wpis w logu.\n5. **Jeden wpis w logu** powstaje na samej górze, z całym łańcuchem przyczyn.\n\nPrzegrany wyścig udajemy, bo prawdziwego nie da się wywołać na zawołanie. Prawdziwe są kody 23505 i 42S02.', k: String.raw`import java.sql.*;

static class BladBazy extends RuntimeException {
    BladBazy(String opis, SQLException powod) { super(opis, powod); }
}

static class ZajetyEmail extends BladBazy {
    ZajetyEmail(String email, SQLException powod) { super("Ten e-mail ma już konto: " + email, powod); }
}

interface Zapis { void zrob() throws SQLException; }

static int zPonawianiem(Zapis zapis) throws SQLException {
    for (int proba = 1; ; proba++) {
        try {
            zapis.zrob();
            return proba;
        } catch (SQLException e) {
            if (!"40001".equals(e.getSQLState()) || proba == 3) throw e;
            LockSupport.parkNanos(proba * 10_000_000L);              // 10 ms, potem 20 ms
        }
    }
}

static int dodaj(Connection c, String tabela, String email, int udawaneWyscigi) {
    AtomicInteger zostalo = new AtomicInteger(udawaneWyscigi);
    try {
        return zPonawianiem(() -> {
            if (zostalo.getAndDecrement() > 0) throw new SQLException("udawany wyścig", "40001");
            try (PreparedStatement p = c.prepareStatement("INSERT INTO " + tabela + " VALUES (?)")) {
                p.setString(1, email);
                p.executeUpdate();
            }
        });
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) throw new ZajetyEmail(email, e);
        throw new BladBazy("Nie udało się dodać klienta", e);
    }
}

static final AtomicInteger NUMER = new AtomicInteger(100);

static void odpowiedz(Supplier<Integer> praca) {
    try {
        System.out.println("201 Konto gotowe, prób: " + praca.get());
    } catch (ZajetyEmail e) {
        System.out.println("409 " + e.getMessage());                 // zwykła sytuacja, bez alarmu
    } catch (BladBazy e) {
        int numer = NUMER.incrementAndGet();
        System.out.println("500 Coś się zepsuło. Numer zgłoszenia: " + numer);
        System.out.println("  log " + numer + ": " + e.getMessage() + " <- " + ((SQLException) e.getCause()).getSQLState());
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (email VARCHAR(30) PRIMARY KEY)");
    odpowiedz(() -> dodaj(c, "klienci", "ala@x.pl", 0));
    odpowiedz(() -> dodaj(c, "klienci", "ala@x.pl", 0));
    odpowiedz(() -> dodaj(c, "klienci", "olek@x.pl", 2));
    odpowiedz(() -> dodaj(c, "klienci", "ewa@x.pl", 9));
    odpowiedz(() -> dodaj(c, "kliencii", "jan@x.pl", 0));
}
// 201 Konto gotowe, prób: 1
// 409 Ten e-mail ma już konto: ala@x.pl
// 201 Konto gotowe, prób: 3
// 500 Coś się zepsuło. Numer zgłoszenia: 101
//   log 101: Nie udało się dodać klienta <- 40001
// 500 Coś się zepsuło. Numer zgłoszenia: 102
//   log 102: Nie udało się dodać klienta <- 42S02` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **W logu tylko „Błąd zapisu”.** Nowy wyjątek nie dostał przyczyny.\n- **Jedna awaria, pięć takich samych wpisów.** Każda warstwa loguje i rzuca dalej.\n- **„E-mail zajęty”, choć był pusty.** Sprawdzono całą grupę 23 zamiast 23505.\n- **`NullPointerException` w bloku `catch`.** `getSQLState()` było `null`.\n- **Działa na H2, nie działa na PostgreSQL.** Inny kod dla `CHECK` (23513 i 23514) albo klucza obcego.\n- **Program ponawia bez końca.** Brak limitu albo ponawianie błędu, który sam nie minie.\n- **Klient przesyła zrzut ekranu z nazwą tabeli.** Komunikat bazy trafił na stronę.\n- **Import padł, a powód jest ogólny.** Przejdź po `getNextException()`.' },
];
