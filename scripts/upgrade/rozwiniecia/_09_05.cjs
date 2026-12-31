// 09/05 PreparedStatement: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klientka Anna O\'Connor nie może założyć konta. Każda próba kończy się błędem, choć formularz jest w porządku. Winny jest apostrof w sklejanym zapytaniu. `PreparedStatement` usuwa ten kłopot, a przy okazji zamyka drogę włamywaczom i przyspiesza powtarzane zapytania.\n\nPo tej lekcji będziesz umieć:\n\n- podać do zapytania liczbę, datę i brak wartości,\n- zbudować wyszukiwarkę z opcjonalnymi polami,\n- przekazać listę do `IN`,\n- wskazać miejsca, w których znak `?` nie zadziała.' },
    2: { t: 'Najpierw wysyłasz szkielet zapytania ze znakami `?`. Baza rozumie go i zapamiętuje. Potem podajesz same wartości: `setInt(1, 7)`, `setString(2, "Ala")`. Pierwszy znak zapytania ma numer 1.\n\nKażdy znak musi dostać wartość, inaczej wykonanie skończy się wyjątkiem. Raz ustawione wartości zostają, więc ten sam obiekt możesz wykonać wiele razy i zmieniać tylko to, co się różni.' },
    3: { t: 'Druk ma gotową treść i puste pola. Cokolwiek wpiszesz w pole „nazwisko”, urząd potraktuje jako nazwisko, nawet jeśli napiszesz tam „skreśl punkt 5”. Treści druku nie da się zmienić od środka. Drugi raz bierzesz ten sam druk i wpisujesz inne dane.\n\nMa to też granicę: w pole „nazwisko” nie wpiszesz, do którego urzędu idzie druk. Tak samo znak `?` nie wybierze tabeli.' },
    4: { t: 'Baza najpierw ustala, co ma zrobić, a dopiero potem poznaje wartości. Nikt tu nie szuka podejrzanych słów i niczego nie wycina. Ochrona bierze się z kolejności: gdy przychodzi wartość, treść polecenia jest już zamknięta:' },
    5: { t: 'Pola formularza bywają puste. Dokładaj warunki i wartości razem, w tym samym `if`. Dzięki temu liczba znaków zapytania zawsze zgadza się z liczbą wartości. W tekst SQL trafiają tylko stałe kawałki z kodu:' },
    6: { t: 'Nowe typy z `java.time` podajesz wprost, bez przeliczania. Gdy wartość może być pusta, użyj `setObject` z podanym typem. Lista wymaga tylu znaków zapytania, ile ma elementów, a pustą obsłuż wcześniej, bez pytania bazy:' },
    7: { t: 'Przygotowanie robisz raz, a potem tylko podmieniasz dane. W naszej próbie na H2 20 000 odczytów z parametrem trwało około 40 ms, a sklejanych około 150 ms. Zysk widać przy powtórkach, a nie przy jednym zapytaniu:' },
    8: { t: 'Znak zapytania zastępuje wartość, a nie kawałek polecenia. Nazwa tabeli, nazwa kolumny i słowo `DESC` to polecenie, więc baza musi je znać od razu. Osobna pułapka to `null`: porównanie `= ?` z brakiem wartości nigdy nie jest prawdą:' },
    9: { t: '- Każde logowanie, wyszukiwarka i formularz.\n- Hibernate, Spring Data i MyBatis: pod spodem wysyłają właśnie takie zapytania.\n- Log aplikacji, w którym widać `where id=?` bez wartości.\n- Przegląd kodu: sklejony SQL z danymi to pierwsza rzecz do poprawy.\n- Rekrutacja: „czym różni się od `Statement`?” i „jak zrobić `IN` z listą?”.' },
    10: { t: '- Numeracja od 1. `setInt(0, …)` to wyjątek.\n- Zamiana dwóch parametrów tego samego typu nie daje błędu, tylko zły wynik.\n- Wartości zostają po wykonaniu. Pominięty `set…` użyje starej.\n- `executeQuery(sql)` z tekstem na `PreparedStatement` rzuca wyjątek.\n- Pusta lista w `IN ()` to błąd składni w wielu bazach. H2 ją przyjmie, więc test tego nie pokaże.\n- Sklejony tekst w `prepareStatement` jest tak samo groźny jak w `Statement`.' },
    11: { t: 'Oba są liczbami, więc baza nie zaprotestuje. Jeśli konto nr 500 istnieje, cudze saldo właśnie spadło do 7, a w logu nie ma śladu błędu. Test z różnymi liczbami w obu polach wykryłby to od razu:' },
    12: { t: 'Ustawiaj wartości w tej samej kolejności, w jakiej stoją w zapytaniu, i sprawdź wynik. `index++` oszczędza przenumerowania, gdy ktoś dopisze pole w środku. Najpewniejsze są nazwy zamiast numerów, a te dodaje np. Spring:' },
    13: { t: 'Najczęstsze metody i odpowiadające im typy. Metoda `set…` ma pasować do typu kolumny: H2 zamieni tekst "7" na liczbę, a PostgreSQL odmówi. Kwoty podawaj przez `setBigDecimal`, bo `double` gubi grosze. Numer nadany przez bazę dostaniesz, gdy przy przygotowaniu dodasz `Statement.RETURN_GENERATED_KEYS`:' },
    14: { t: '- Jest jakakolwiek wartość: `PreparedStatement`.\n- Zmienia się liczba warunków: tekst składasz ze stałych kawałków, a wartości i tak idą przez `?`.\n- Zmienia się nazwa kolumny lub tabeli: wybór z listy w kodzie.\n- Dużo takich zapytań: weź JdbcClient ze Springa, jOOQ albo JPA.\n\nObiekt żyje tak długo jak połączenie. W polu klasy trzymaj więc sam tekst SQL, a `PreparedStatement` twórz w metodzie, w bloku `try`. O ponowne użycie planu zadba sterownik albo pula.' },
    15: { t: '`PreparedStatement` rozdziela polecenie od danych. Dane nie mogą zmienić polecenia, apostrof przestaje być kłopotem, a powtarzane zapytanie działa szybciej. Pamiętaj o numeracji od 1, o `setObject` dla wartości, które mogą być puste, i o tym, że nazwy tabel i kolumn wybierasz z listy.' },
  },
  o: {
    1: { C: 'statement.prepare(sql)' },
    3: { B: '1 dla liczb, 0 dla tekstów', C: 'Taki, jaki nadasz w SQL' },
    4: { A: 'Szyfruje dane przed wysłaniem', B: 'Usuwa z danych apostrofy', C: 'Odrzuca słowa takie jak DROP' },
    8: { A: 'setType(numer, typ)', B: 'setString(numer, typ)', C: 'setInt(numer, typ)' },
    9: { B: 'setDate(1, new Date(0))' },
    27: { C: 'Po pętli, z gotowymi wartościami' },
    28: { A: 'ORDER BY ? i setString' },
    29: { A: 'LIKE "%?%"', C: 'LIKE %?% bez apostrofów' },
    30: { A: 'Zgłosi błąd składni', B: 'Nic nie znajdzie', C: 'Znajdzie tylko teksty z „50%”' },
    31: { C: 'Wysłać IN (?) z pustym tekstem' },
    32: { A: 'Sklejenie numerów w tekście', C: 'Sto tysięcy osobnych zapytań' },
    33: { A: 'setFloat', D: 'setString z przecinkiem' },
    34: { C: 'setString(1, "" + status.ordinal())' },
    35: { A: 'Tak, zawsze dwa razy', B: 'Tak, bo wynik trafia do pamięci', C: 'Tak, bo pomija sprawdzanie typów' },
    36: { A: 'Błąd, brakuje parametru', B: 'Zapytanie, które nie zostało wysłane', C: 'Ślad po ataku' },
    37: { A: 'Tak, prepareStatement go oczyści', C: 'Tak, jeśli jest w nim choć jeden ?', D: 'Tak, jeśli dane są z listy rozwijanej' },
    38: { B: 'Od końca do początku', C: 'Według typów: najpierw liczby' },
    39: { A: 'Własną pulę połączeń', B: 'Szybsze plany zapytań', C: 'Pisanie zapytań bez SQL' },
    40: { B: 'Ustawić raz, reszta się skopiuje', C: 'Nie da się, trzeba dwóch zapytań' },
    41: { A: 'Daty', B: 'Liczby w LIMIT', D: 'Brakującej wartości NULL' },
    42: { A: 'Nie, LIMIT musi być stały', B: 'Tylko w MySQL' },
    43: { A: 'Osobna metoda dla każdej kombinacji', B: 'Sklejanie wartości po trim()', C: 'Pobranie tabeli i filtrowanie w Javie' },
    44: { A: 'Zwraca wiersze podwójnie', C: 'Otwiera drogę do ataku', D: 'Działa tylko dla tekstów' },
    46: { B: 'Baza, po odczytaniu wyniku', C: 'Zamyka się po pierwszym wykonaniu', D: 'clearParameters()' },
    47: { A: 'Tak, baza ustawi je w kolejce', B: 'Tak, jeśli jest w polu static', C: 'Tak, gdy autocommit jest włączony' },
    48: { A: 'Nic, typy zamienią się same', B: 'Numer powinien być 0', C: 'Brakuje apostrofów wokół ?' },
    49: { B: 'statement.getUpdateCount()', C: 'statement.getFetchSize()', D: 'Policzyć przecinki w tekście SQL' },
    50: { B: 'Wielkość puli', C: 'Poziom izolacji', D: 'Czy kolumna ma indeks' },
    51: { A: 'Spacje znikną przy setString', C: 'SQLException, zła wartość' },
    52: { A: 'Zapytanie z hasłem włącznie', B: 'Tylko liczbę zapytań' },
    53: { A: 'Bo log obcina długie linie', B: 'Bo wartości nie da się odczytać', C: 'Bo spowalnia to bazę dwa razy' },
    54: { A: 'setBytes', B: 'setString z Base64' },
    55: { A: 'Odrzuca je jako powtórzone', B: 'Zawsze analizuje od nowa', D: 'Oddaje zapamiętany wynik bez czytania tabeli' },
    56: { A: 'Żaden, każdy tekst jest krótki', C: 'Zabraknie wolnych połączeń', D: 'Indeksy trzeba zbudować od nowa' },
    57: { A: 'Dłuższy limit czasu', B: 'Indeks na kolumnie id', C: 'setFetchSize równy długości listy' },
    58: { A: 'Przy pierwszym prepareStatement', B: 'Nigdy, robi to tylko sterownik', D: 'Dopiero po commit()' },
    59: { A: 'Tak, wartości idą zaszyfrowane', B: 'Tak, bo jadą osobno' },
    60: { A: 'W bazie, zgłosi błąd', B: 'W setInt, przyjmie zero', C: 'Przy odczycie wyniku' },
    61: { B: 'Tak, baza odrzuci liczby ujemne', C: 'Tak, jeśli podasz Types.INTEGER' },
    62: { A: 'Prosto z żądania, bo to nie wartości', C: 'Przez parametr ? w SET', D: 'Z getMetaData(), każda kolumna jest dobra' },
    63: { A: 'Dziesięć tekstów', B: 'Gotowy SQL z wartościami' },
    64: { A: 'Kompilator', C: 'Baza, bo zna typy', D: 'getParameterMetaData()' },
    67: { A: 'Liczbę wierszy', B: 'ResultSet', C: 'false' },
    68: { A: 'SELECT MAX(id) po zapisie', B: 'Dodatkowy znak ? na numer' },
    69: { A: 'Tylko Statement, Prepared wymaga ?', B: 'Tylko execute() bez obiektu', C: 'Tylko Prepared, Statement jest wycofany' },
    70: { A: 'Bezpieczny, bo to prepareStatement', B: 'Bezpieczny, bo są apostrofy' },
    72: { A: 'TIMESTAMP z czasem serwera' },
    73: { B: 'Instant nie ma roku ani godziny', C: 'Bo wymaga setTimestamp i strefy bazy', D: 'Bo żadna baza nie zna strefy UTC' },
    74: { A: 'Tak, w każdej bazie', B: 'Tak, jeśli użyjesz setString', C: 'Tak, ale tylko w H2' },
    75: { A: '1, bo plan jest gotowy', C: '0, dopóki nie ma commit()' },
    76: { A: 'PostgreSQL ma błąd', B: 'Usunąć ten test' },
    77: { B: 'Brak tabeli', C: 'Zły typ parametru', D: 'Powtórzony klucz główny' },
    78: { A: 'Brak wiersza', C: 'Za długi tekst', D: 'Nieustawiony parametr' },
    80: { A: 'Pole musi być typu Statement', B: 'Nie skompiluje się', D: 'Traci plan po każdym commit()' },
    81: { B: 'Connection' },
    83: { D: 'Ustawić pusty tekst' },
    84: { A: 'Jeden nawias z zapytaniem i wynikiem', B: 'Bez try, zamknie je połączenie', D: 'Najpierw try z wynikiem, w nim set…' },
    85: { B: 'Ustala liczbę parametrów', C: 'Określa, po ilu użyciach powstaje plan', D: 'Ogranicza liczbę wierszy wyniku' },
    86: { A: 'Dobrze, bez DROP nic nie zginie', C: 'Sprawdzaj jeszcze wielkość liter' },
    88: { A: 'Krótsze nazwy kolumn', C: 'Ustawianie wszystkich przez setObject', D: 'clearParameters() przed każdym set…' },
    89: { B: 'Nie, sklejają SQL z wartościami', C: 'Tylko przy zapisie' },
    90: { B: 'Statement nie zwraca wierszy', C: 'Prepared nie wymaga zamykania' },
    91: { A: 'Tak, niezależnie od tekstu', B: 'Nie, trzeba jeszcze usuwać apostrofy' },
    92: { A: 'Jeden ? i tekst z przecinkami', C: 'Jeden ? i setObject z listą' },
    95: { A: 'Zapisze brak wartości', B: 'Rzuci wyjątek, to słowo zastrzeżone', C: 'Zapisze pusty tekst' },
    96: { A: 'SQLException za każdym razem', B: 'Nic, puste miejsce jest pomijane' },
    99: { A: 'Od najdłuższych', B: 'Od zmiany Statement na PreparedStatement w deklaracjach', C: 'Od raportów o stałej treści' },
    100: { B: 'Zawsze usuwaj apostrofy', C: 'Każde zapytanie buduj od nowa' },
  },
  w: {
    1: 'Tekst SQL podajesz od razu, przy tworzeniu. Potem dokładasz same wartości. To interfejs, więc new nie zadziała, a DriverManager daje tylko połączenia.',
    2: 'Nazwy z dwukropkiem, np. :id, dodają dopiero biblioteki, takie jak Spring. $1 to zapis samego PostgreSQL: sterownik zamienia na niego znaki zapytania.',
    3: 'JDBC liczy od 1, także kolumny wyniku. To inaczej niż w tablicach i stąd bierze się setInt(0, …), które od razu rzuca wyjątek.',
    4: 'Gdy przychodzi wartość, treść polecenia jest już ustalona. Niczego się nie szyfruje ani nie wycina: DROP TABLE w polu tekstowym zapisze się jako zwykły napis.',
    5: 'Nikt nie ma takiego imienia, więc wynik będzie pusty. Apostrofy są tu częścią szukanego tekstu. Przy sklejaniu ten sam napis zwróciłby wszystkich.',
    6: 'Dziś prościej: setObject(1, localDate). Obsługują to nowe sterowniki. Uważaj na import: java.util.Date to inna klasa i nie ma metody valueOf.',
    7: 'Ostatnia odpowiedź zgubiłaby godzinę. Nowszy sposób to setObject(1, dateTime), bez zamiany. Timestamp zostaje w starszym kodzie.',
    8: 'Przydaje się, gdy wartość może być null, a baza chce znać typ. Sam null go nie zdradza. Metody setString i setInt mają typ w nazwie, więc drugiego nie przyjmą.',
    9: 'Działa też setObject(1, null), choć część baz chce poznać typ. Tekst "null" to zwykły napis, a pominięty parametr skończy się wyjątkiem.',
    10: 'Dzięki temu zapomniany set… skończy się wyjątkiem, a nie starymi danymi. Sam obiekt i przygotowane zapytanie zostają, więc można dalej z nich korzystać.',
    11: 'Pod pierwszy znak zapytania trafiła dwójka, więc baza szuka id = 2. Jedynka w setInt to numer miejsca, a nie szukana wartość.',
    12: 'Numeracja zaczyna się od 1, więc numeru 0 nie ma. Wyjątek pada od razu przy setInt, zanim cokolwiek trafi do bazy. Tak samo skończy się numer za duży.',
    13: 'Każdy znak zapytania musi dostać wartość przed wykonaniem. Baza nie zgaduje zera ani NULL, bo wynik byłby zły po cichu.',
    14: 'W apostrofach ? jest zwykłym znakiem, więc zapytanie nie ma żadnego miejsca na wartość, a ty ustawiasz pierwsze. Znak zapytania zawsze stoi bez apostrofów.',
    15: 'Porównanie z NULL nigdy nie jest prawdą, także przez parametr. Potrzebne jest IS NULL. Błędu nie ma, więc łatwo uwierzyć, że Ewy nie ma w tabeli.',
    16: 'setInt przyjmuje int, a Java nie zrobi liczby z null. Do bazy nic nie dotarło. Użyj setObject z podanym typem albo setNull.',
    17: 'Wartości zostają po wykonaniu, więc drugi raz poszło to samo pytanie. Zmienna i nie trafia do parametru: brakuje setInt(1, i + 1) w pętli.',
    18: 'PreparedStatement ma już swój tekst. Wywołuj executeQuery() z pustym nawiasem. Metoda z tekstem jest widoczna, bo klasa dziedziczy ją po Statement.',
    19: 'Procenty dokleja Java, a w SQL stoi sam znak ?. Małe „l” mają Ala i Olek. W parametrze procent zachowuje swoje znaczenie dla LIKE.',
    20: 'Jeden znak zapytania to jedna wartość. Tekstu "1,2" nie da się zamienić na liczbę. Przecinek w środku nie robi z niego listy, i dokładnie na tym polega ochrona.',
    21: 'Tyle znaków zapytania, ile elementów na liście. Wstawiasz je do IN (…), a same numery ustawiasz osobno. Tekst nie zawiera danych, więc jest bezpieczny.',
    22: 'Bez nazwy tabeli baza nie zrozumie polecenia, bo nie wie, jakie są kolumny. Znak ? zastępuje tylko wartości. Do setString program nawet nie dojdzie.',
    23: 'Szukano osoby numer 40, a takiej nie ma. Baza nie wie, że to pomyłka. Gdyby osoba 40 istniała, dostałaby wiek 1, a wynik 1 wyglądałby na sukces.',
    24: 'Apostrof przechodzi bez zmian, bo nie jest częścią polecenia. Podwajanie potrzebne jest tylko w tekście SQL. Zrobione ręcznie przy parametrze zapisałoby dwa.',
    25: 'H2 zaokrągla po cichu. Zaokrąglaj sam, przed zapisem, wtedy znasz regułę. Błąd pojawia się dopiero przy za dużej części całkowitej.',
    26: 'Nowe sterowniki znają LocalDate w obie strony. Data nie ma w sobie formatu: 01.05.2026 to już sprawa wyświetlania, np. DateTimeFormatter.',
    27: 'W pętli zmieniasz tylko wartości, więc baza analizuje tekst jeden raz. Tworzenie w każdym obrocie zadziała, ale zgubi cały zysk.',
    28: 'Nazwa kolumny to część polecenia, a nie wartość. ORDER BY ? w najlepszym razie nie posortuje, a w H2 zgłosi błąd. Lista w kodzie jest krótka i pewna.',
    29: 'Znak zapytania musi stać sam, bez apostrofów. W środku napisu jest zwykłym znakiem. Procenty należą do wartości, więc dokleja je Java.',
    30: 'Procent znaczy „dowolny ciąg”. Poprzedź go wybranym znakiem i dodaj ESCAPE, np. LIKE ? ESCAPE \'!\' z wartością %50!%%. Parametr chroni przed atakiem, ale nie przed tym.',
    31: 'IN () to w wielu bazach błąd składni, a wynik i tak znasz z góry. H2 to przyjmie i odda zero wierszy, więc test może niczego nie pokazać. IN (0) zadziała tylko, dopóki nie ma numeru 0.',
    32: 'Bazy mają limit parametrów, np. PostgreSQL 65 535. Tabela tymczasowa pozwala złączyć się przez JOIN. Sto tysięcy zapytań to tyle samo podróży.',
    33: 'Double nie zapisze dokładnie 0,1, więc grosze zaczną się rozjeżdżać. BigDecimal twórz z tekstu, np. new BigDecimal("19.99"), a nie z double.',
    34: 'ordinal() zmieni znaczenie, gdy ktoś dopisze nową wartość w środku. setObject z enumem w H2 rzuca wyjątek: sterownik nie wie, jak go zapisać.',
    35: 'Używasz go i tak, bo chodzi o bezpieczeństwo i poprawność. Przy 20 000 powtórek w naszej próbie na H2 był kilka razy szybszy od sklejania.',
    36: 'Wartości włącza osobne ustawienie. Uważaj na dane osobowe w logach. Zapytanie poszło normalnie, a znak zapytania to tylko jego szkielet.',
    37: 'prepareStatement("… WHERE id = " + id) jest tak samo groźne jak Statement. Jeden znak ? chroni tylko swoją wartość, a doklejony fragment obok już nie.',
    38: 'Dopisanie warunku w środku nie wymaga wtedy przenumerowania wszystkiego. Liczy się kolejność znaków w tekście, a typ nie ma znaczenia.',
    39: 'Nie pomylisz kolejności, a jedną wartość możesz użyć kilka razy. SQL nadal piszesz sam, a pod spodem i tak idzie PreparedStatement ze znakami zapytania.',
    40: 'Każdy znak zapytania to osobne miejsce z własnym numerem. Baza nie wie, że miało być to samo. Przy jednym setInt drugi zostanie pusty i dostaniesz wyjątek.',
    41: 'To część polecenia. Wybierz w Javie jedną z dwóch stałych. H2 na ORDER BY id ? odpowiada błędem składni. Data, liczba i NULL to wartości.',
    42: 'To zwykłe liczby, więc użyj setInt. Ogranicz je w Javie, by nikt nie poprosił o milion wierszy. PostgreSQL nie przyjmie tu tekstu.',
    43: 'Kolejność wartości zawsze zgadza się wtedy z kolejnością znaków zapytania. Osobne metody rosną za szybko: pięć pól to już 32 kombinacje.',
    44: 'Jeden plan musi pasować do dwóch różnych pytań, więc baza często czyta całą tabelę. Wygodne przy małych tabelach. Przy dużych lepiej dokładać warunki w Javie.',
    45: 'Ten zapis traktuje dwa braki jako równe. W MySQL służy do tego <=>. Zwykłe = ? z null nie znajdzie nikogo, a <> ? też pominie puste.',
    46: 'Niezamknięte zapytania zajmują pamięć po stronie serwera. Po wykonaniu obiekt celowo zostaje otwarty, żeby dało się go użyć jeszcze raz.',
    47: 'Wątek A ustawi parametr, a wykona go wątek B. Klient zobaczy wtedy cudze dane, bez żadnego wyjątku. Każdy wątek bierze własne połączenie i własne zapytanie.',
    48: 'Użyj setInt. H2 zamieni tekst po cichu, co sprawdziliśmy, więc test przejdzie, a produkcja nie. Apostrofy przy ? zrobiłyby z niego zwykły znak.',
    49: 'Przydatne w pomocniczych metodach, które ustawiają listę wartości. Liczy sterownik, więc pominie znaki zapytania w apostrofach. Ręczne liczenie by się na nich pomyliło.',
    50: 'Wypisz numer i wartość każdego parametru. Często winna jest spacja, wielka litera albo null. Brak indeksu spowalnia, ale wierszy nie ukryje.',
    51: 'Parametr niczego nie poprawia: przekazuje dokładnie to, co dostał. Użyj strip() przed zapisem i szukaniem. Wynik będzie pusty, bez błędu.',
    52: 'Pola takie jak hasło, token i PESEL zastąp gwiazdkami. Bez wartości trudno odtworzyć błąd, a bez czasu znaleźć wolne zapytanie.',
    53: 'Lepiej: zapytanie i osobno lista wartości. Taki „gotowy” tekst jest zwykłym sklejaniem, tylko zrobionym w logu, więc groźny fragment odzyskuje w nim moc.',
    54: 'Sterownik czyta ze strumienia po kawałku, o ile to obsługuje. Tablica bajtów musi w całości zmieścić się w pamięci, a Base64 jest jeszcze o jedną trzecią większe.',
    55: 'Tekst musi być ten sam, a tak jest właśnie dzięki znakom zapytania. Zapamiętany jest sposób pracy, a nie wynik: wiersze są zawsze aktualne.',
    56: 'Ze znakiem ? byłby to jeden tekst i jeden plan. Śmieci wypychają z pamięci plany naprawdę potrzebne, więc wolniej działają też inne zapytania.',
    57: 'Tekst jest wtedy zawsze ten sam, bo cała lista to jedna wartość. Działa np. w PostgreSQL i H2. Przy znakach zapytania lista z 3 i z 4 numerami to dwa teksty.',
    58: 'Decyduje ustawienie prepareThreshold, domyślnie 5. Musi to być ten sam obiekt albo pamięć zapytań sterownika. Pula sama tego nie zmienia.',
    59: 'Włącz TLS do bazy, np. sslmode=verify-full. Osobno znaczy tylko tyle, że wartość nie jest częścią polecenia. W sieci bez szyfrowania widać ją jak na dłoni.',
    60: 'Użytkownik dostanie jasny komunikat, a nie błąd serwera. setInt nie przyjmie tekstu, więc i tak musisz go wcześniej zamienić przez Integer.parseInt.',
    61: 'PreparedStatement pilnuje tylko, żeby dane zostały danymi. -5 to poprawna liczba. Sprawdzenie w Javie daje dobry komunikat, a CHECK działa także dla innych programów.',
    62: 'Inaczej ktoś zmieni kolumnę rola albo saldo. Nazwa sprawdzona w metadanych istnieje, ale to nie znaczy, że wolno ją zmieniać. Parametr ? nazw nie obsługuje.',
    63: 'Kompilator dopilnuje typów, a kolejność parametrów jest w jednym miejscu. Dziesięć tekstów łatwo zamienić miejscami i nikt nie ostrzeże.',
    64: 'W teście nie używaj tej samej liczby dla obu pól, bo pomyłka się schowa. Kompilator i baza widzą dwie poprawne liczby. Dobra nazwa zmiennej też pomaga.',
    65: 'Liczba wartości przestaje się zgadzać z liczbą kolumn i baza odmawia. Wymieniaj kolumny: INSERT INTO t (a, b, c). Wtedy nowa kolumna nie przeszkadza.',
    66: 'Zwykle nie ma to sensu, bo tabelę tworzysz raz. Tabele tworzą narzędzia do migracji. Nazwy i typy kolumn to polecenie, więc parametr ich nie zastąpi.',
    67: 'Tak samo jak w zwykłym Statement. Wynik odbierzesz przez getResultSet(). Wiersze wprost oddaje executeQuery(), a liczbę zmian executeUpdate().',
    68: 'MAX(id) może oddać numer kogoś innego, kto zapisał w tej samej chwili. Potem czytasz getGeneratedKeys(). Flagę trzeba podać przy przygotowaniu, nie przy wykonaniu.',
    69: 'Wielu programistów i tak zawsze wybiera PreparedStatement, żeby się nie zastanawiać. Bez znaku ? działa on normalnie, po prostu nie ma czego ustawiać.',
    70: 'Nazwa klasy nie wystarcza. Liczy się znak zapytania zamiast sklejania. Apostrofy wokół wartości atakujący zamknie własnym, a krótki tekst też wystarczy.',
    71: 'Dla pustej kolumny dostaniesz null, bez dodatkowego sprawdzania. Metody getLocalDate nie ma, choć brzmi naturalnie. Cięcie tekstu zależy od zapisu daty w danej bazie.',
    72: 'W Javie podaj OffsetDateTime. Sam TIMESTAMP nie wie, jaka to strefa: „10:00” w Warszawie i w Tokio to dwie różne chwile, a zapis jest ten sam.',
    73: 'Zamień na OffsetDateTime w UTC: instant.atOffset(ZoneOffset.UTC). H2 przyjmie Instant, co sprawdziliśmy, a PostgreSQL nie. Znów test w H2 niczego nie pokaże.',
    74: 'Ustal regułę: puste pola formularza zamieniaj na null, zanim je zapiszesz. Inaczej część wierszy ma "", część NULL, a IS NULL znajdzie tylko drugie.',
    75: 'Każde wykonanie to podróż do bazy. Kilka naraz wyśle dopiero addBatch(). Raz robi się samo przygotowanie, i stąd bierze się odpowiedź 1.',
    76: 'Testcontainers uruchomi prawdziwego PostgreSQL w Dockerze na czas testu. H2 jest pobłażliwe: zamienia tekst na liczbę i przyjmuje IN (). PostgreSQL ma prawo być surowszy.',
    77: 'Sprawdź długość wcześniej i powiedz użytkownikowi, ile znaków wolno. Zły typ daje 22018, brak tabeli 42S02 w H2, a powtórzony klucz 23505.',
    78: 'Np. setString(1, "abc") dla kolumny INT. Błąd pojawia się przy wykonaniu, a nie przy setString. Za długi tekst to 22001.',
    79: 'Indeks działa jak książka telefoniczna: musisz znać początek. Czasem trzeba go do LIKE przygotować. UPPER wymaga osobnego indeksu na tym wyrażeniu.',
    80: 'Połączenie wraca do puli, a zapytanie razem z nim się kończy. Do tego serwis obsługuje wiele wątków naraz i wartości by się mieszały. Kompilator nie ostrzeże.',
    81: 'private static final String FIND = "SELECT … WHERE id = ?". Tekst się nie zmienia i nie trzyma zasobów, więc może go czytać każdy wątek.',
    82: 'Oba na tym samym połączeniu, a commit() dopiero po drugim. Przy dwóch połączeniach byłyby dwie transakcje i mogłoby zostać zamówienie bez pozycji.',
    83: 'NULL zapisałby brak, a "DEFAULT" zwykły napis. Sprawdziliśmy w H2: tylko wiersz z pominiętą kolumną dostał wartość domyślną.',
    84: 'Wartości trzeba ustawić między przygotowaniem a wykonaniem, a w nawiasie try nie ma na to miejsca. Dlatego są dwa bloki, jeden w drugim.',
    85: 'PreparedStatement rozszerza Statement, więc ma wszystkie jego limity. Wierszy dostaniesz tyle samo, tylko w porcjach. Wynik obcina setMaxRows.',
    86: 'Lista zakazanych słów zawsze jest dziurawa i blokuje uczciwe teksty, np. „drop” w opisie herbaty. Atak OR 1=1 nie zawiera żadnego z tych słów.',
    87: 'Potem setArray(1, array) i WHERE id = ANY(?). Cała lista jest jednym parametrem, więc tekst zapytania się nie zmienia. setInt z tym samym numerem nadpisuje wartość.',
    88: 'Np. JdbcClient, jOOQ albo repozytorium JPA. Przy numerach siódemka i ósemka wyglądają tak samo, a :miasto i :ulica już nie. setObject zabrałby jeszcze kontrolę typów.',
    89: 'Ale sklejony JPQL też jest groźny. Tam również używaj :parametrów. Pomaga włączenie logu SQL: zobaczysz te same znaki zapytania co w tej lekcji.',
    90: 'Powiedz też, gdzie znak ? nie działa: nazwy tabel i kolumn. Odczyt i zapis robią oba, i oba trzeba zamykać. Dopytają pewnie o IN z listą.',
    91: 'Dodaj przykład z ORDER BY i listą dozwolonych kolumn. Ochronę daje znak zapytania, a nie nazwa klasy. Usuwanie apostrofów przy parametrach tylko psuje dane.',
    92: 'Wspomnij o pustej liście i o limicie liczby parametrów. Jeden znak zapytania to jedna wartość, więc tekst "1,2,3" nie stanie się listą.',
    93: 'Dlatego w pętli ustawiaj wszystkie parametry, także puste. Numeracja idzie od 1, znak ? zastępuje tylko wartości, a tekst w nawiasie da wyjątek.',
    94: 'format() to też sklejanie, tylko ładniej zapisane. trim() obcina spacje na brzegach, a apostrof w środku zostaje i atak działa dalej.',
    95: 'Przy sklejaniu bez apostrofów wyszedłby brak wartości. Takie błędy naprawdę się zdarzały. Prawdziwy brak zapisuje setNull albo setObject z null.',
    96: 'Dodaj else z setNull albo wołaj setObject zawsze. Wyjątek zobaczysz najwyżej w pierwszym obrocie. Potem wiersze wyglądają na poprawne, tylko miasto jest cudze.',
    97: 'Bez procentu LIKE szuka imienia równego A. Przy = procent jest zwykłym znakiem, więc trzeba by nazywać się „A%”. W apostrofach ? przestaje być parametrem.',
    98: 'W pętli powtarzasz tylko dwa środkowe kroki. Wartości nie ma gdzie ustawić, dopóki nie ma szkieletu, a po wykonaniu jest już za późno.',
    99: 'Logowanie, wyszukiwarki, adresy URL. Pomoże skaner, np. SonarQube lub SpotBugs z FindSecBugs. Sama zmiana nazwy klasy nic nie da, jeśli tekst dalej jest sklejany.',
    100: 'Z tej jednej zasady biorą się i bezpieczeństwo, i wygoda, i szybkość. Usuwanie apostrofów psuje nazwiska, a znak ? nie zastąpi nazwy tabeli ani kolumny.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: jeden szkielet, sześć wartości', t: 'Mamy trzy klientki i jedno przygotowane zapytanie. Podstawiamy różne wartości, także dziwne, i patrzymy na wynik.\n\n1. **Apostrof** w nazwisku O\'Connor jest zwykłym znakiem. Wynik: jest.\n2. **Tekst włamywacza** to tylko nazwisko, którego nikt nie ma. Wynik: pusto, tabela cała.\n3. **`null` przy znaku `=`** nie znajduje Ewy, choć w bazie ma ona pusty telefon. Potrzebne jest `IS NULL` albo `IS NOT DISTINCT FROM ?`.\n4. **Wartość z poprzedniego razu zostaje.** Druga próba ustawia tylko miasto, a imię bierze stare. Żadnego błędu.\n5. **Po `clearParameters()`** ten sam brak kończy się wyjątkiem. To lepsze niż cichy zły wynik.\n6. **Gwiazdka włamywacza w `LIKE`**: samo `%` pasuje do wszystkiego. Parametr chroni budowę zapytania, ale nie wie, że `%` ma w `LIKE` specjalne znaczenie.', k: String.raw`import java.sql.*;

static List<String> imiona(PreparedStatement p) throws SQLException {
    List<String> wynik = new ArrayList<>();
    try (ResultSet r = p.executeQuery()) {
        while (r.next()) wynik.add(r.getString(1));
    }
    return wynik;
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (imie VARCHAR(20), nazwisko VARCHAR(20), miasto VARCHAR(20), telefon VARCHAR(12))");
    s.execute("""
            INSERT INTO klienci VALUES ('Anna', 'O''Connor', 'Radom', '600'), ('Ola', 'Lis', 'Radom', '601'),
                                       ('Ewa', 'Lis', 'Kielce', NULL)""");
    try (PreparedStatement p = c.prepareStatement("SELECT imie FROM klienci WHERE nazwisko = ?")) {
        for (String nazwisko : List.of("O'Connor", "x' OR '1'='1")) {
            p.setString(1, nazwisko);
            System.out.println(nazwisko + ": " + imiona(p));
        }
    }
    for (String warunek : List.of("telefon = ?", "telefon IS NOT DISTINCT FROM ?")) {
        try (PreparedStatement p = c.prepareStatement("SELECT imie FROM klienci WHERE " + warunek)) {
            p.setString(1, null);
            System.out.println(warunek + " z null: " + imiona(p));
        }
    }
    try (PreparedStatement p = c.prepareStatement("SELECT imie FROM klienci WHERE nazwisko = ? AND miasto = ?")) {
        p.setString(1, "Lis");
        p.setString(2, "Radom");
        System.out.println("Lis z Radomia: " + imiona(p));
        p.setString(2, "Kielce");                                   // nazwisko zostało stare
        System.out.println("tylko nowe miasto: " + imiona(p));
        p.clearParameters();
        p.setString(2, "Kielce");
        try {
            imiona(p);
        } catch (SQLException e) {
            System.out.println("po clearParameters: " + e.getSQLState());
        }
    }
    for (String wzor : List.of("?", "? ESCAPE '!'")) {
        try (PreparedStatement p = c.prepareStatement("SELECT imie FROM klienci WHERE nazwisko LIKE " + wzor)) {
            p.setString(1, wzor.equals("?") ? "%" : "!%");          // !% to zwykły procent
            System.out.println("LIKE " + wzor + ", wpisano %: " + imiona(p));
        }
    }
}
// O'Connor: [Anna]
// x' OR '1'='1: []
// telefon = ? z null: []
// telefon IS NOT DISTINCT FROM ? z null: [Ewa]
// Lis z Radomia: [Ola]
// tylko nowe miasto: [Ewa]
// po clearParameters: 90012
// LIKE ?, wpisano %: [Anna, Ola, Ewa]
// LIKE ? ESCAPE '!', wpisano %: []`,
    grafika: { plik: 't-gdzie-pytajnik', svg: ['tabele', { title: 'Co wolno zastąpić znakiem ?', alt: 'Tabela sześciu miejsc w zapytaniu. Znak zapytania działa dla wartości w WHERE, w INSERT i dla liczby w LIMIT. Nie działa dla nazwy tabeli, nazwy kolumny w ORDER BY i dla całej listy w IN.', note: 'Znak ? to jedna wartość, nigdy kawałek polecenia.', tables: [{ name: 'Miejsce w zapytaniu', cols: ['miejsce', 'działa', 'co zamiast'], rows: [['WHERE cena < ?', 'tak', '-'], ['VALUES (?, ?)', 'tak', '-'], ['LIMIT ?', 'tak', '-'], ['FROM ?', 'nie', 'nazwa z listy w kodzie'], ['ORDER BY ?', 'nie', 'nazwa z listy w kodzie'], ['IN (?) dla listy', 'nie', 'tyle ?, ile elementów']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'no', '4,1': 'no', '5,1': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wyszukiwarka ofert', t: 'Wszystko z tej lekcji w jednym programie: filtry, które bywają puste, lista miast, wzorzec w tytule, sortowanie z listy i jeden wspólny sposób ustawiania wartości.\n\n1. **Rekord `Filtr`** opisuje formularz. `null` znaczy „nie filtruj”.\n2. **`dodaj()`** dokłada warunek razem z jego wartościami. Nie da się zrobić jednego bez drugiego.\n3. **Lista miast** dostaje tyle znaków `?`, ile ma elementów. Pusta lista znaczy tu „żadne miasto nie pasuje”, więc nie pytamy bazy wcale.\n4. **Tekst w `LIKE`** ma zabezpieczone znaki `%` i `_`. Ktoś, kto szuka „100%”, znajdzie właśnie to.\n5. **Sortowanie**: użytkownik wybiera klucz, a tekst SQL pochodzi z naszej mapy.\n6. **Wypisujemy gotowy SQL**, żebyś widział, że nie ma w nim ani jednej wartości.', k: String.raw`import java.sql.*;

record Filtr(String tekst, List<String> miasta, Integer cenaMax, String sort) { }

class Zapytanie {
    private final List<String> warunki = new ArrayList<>();
    private final List<Object> wartosci = new ArrayList<>();

    void dodaj(String warunek, Object... nowe) {
        warunki.add(warunek);
        wartosci.addAll(Arrays.asList(nowe));
    }

    List<String> wykonaj(Connection c, String poczatek, String koniec) throws SQLException {
        String sql = poczatek + (warunki.isEmpty() ? "" : " WHERE " + String.join(" AND ", warunki)) + koniec;
        System.out.println(sql.substring(sql.indexOf("oferty")));
        try (PreparedStatement p = c.prepareStatement(sql)) {
            for (int i = 0; i < wartosci.size(); i++) p.setObject(i + 1, wartosci.get(i));
            List<String> wynik = new ArrayList<>();
            try (ResultSet r = p.executeQuery()) {
                while (r.next()) wynik.add(r.getString("tytul"));
            }
            return wynik;
        }
    }
}

static final Map<String, String> SORT = Map.of("cena", "cena, id", "nowe", "id DESC");

static List<String> szukaj(Connection c, Filtr f) throws SQLException {
    String porzadek = SORT.get(f.sort());
    if (porzadek == null) throw new IllegalArgumentException("nieznane sortowanie");
    if (f.miasta() != null && f.miasta().isEmpty()) return List.of();
    Zapytanie z = new Zapytanie();
    if (f.tekst() != null) {
        String bezpieczny = f.tekst().replace("!", "!!").replace("%", "!%").replace("_", "!_");
        z.dodaj("LOWER(tytul) LIKE ? ESCAPE '!'", "%" + bezpieczny.toLowerCase(Locale.ROOT) + "%");
    }
    if (f.miasta() != null) {
        z.dodaj("miasto IN (" + String.join(", ", Collections.nCopies(f.miasta().size(), "?")) + ")", f.miasta().toArray());
    }
    if (f.cenaMax() != null) z.dodaj("cena <= ?", f.cenaMax());
    return z.wykonaj(c, "SELECT tytul FROM oferty", " ORDER BY " + porzadek);
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE oferty (id INT PRIMARY KEY, tytul VARCHAR(40), miasto VARCHAR(20), cena INT)");
    s.execute("""
            INSERT INTO oferty VALUES (1, 'Rower miejski', 'Radom', 500), (2, 'Rower górski', 'Kielce', 900),
                                      (3, 'Kurtka 100% wełny', 'Radom', 200), (4, 'Lampa', 'Lublin', 60)""");
    for (Filtr f : List.of(new Filtr(null, null, null, "nowe"),
            new Filtr("rower", List.of("Radom", "Kielce"), 700, "cena"),
            new Filtr("100%", null, null, "cena"),
            new Filtr(null, List.of(), null, "cena"),
            new Filtr(null, null, null, "cena; DROP TABLE oferty"))) {
        try {
            System.out.println("  " + szukaj(c, f));
        } catch (IllegalArgumentException e) {
            System.out.println("  odmowa: " + e.getMessage());
        }
    }
}
// oferty ORDER BY id DESC
//   [Lampa, Kurtka 100% wełny, Rower górski, Rower miejski]
// oferty WHERE LOWER(tytul) LIKE ? ESCAPE '!' AND miasto IN (?, ?) AND cena <= ? ORDER BY cena, id
//   [Rower miejski]
// oferty WHERE LOWER(tytul) LIKE ? ESCAPE '!' ORDER BY cena, id
//   [Kurtka 100% wełny]
//   []
//   odmowa: nieznane sortowanie` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`Parameter "#2" is not set`.** Jest więcej znaków `?` niż wywołań `set…`.\n- **`The column index is out of range` albo `Invalid value for parameter "parameterIndex"`.** Numer za duży, zero albo `?` stoi w apostrofach.\n- **`operator does not exist: integer = character varying`.** W PostgreSQL liczbę podano przez `setString`.\n- **Pusty wynik mimo pasujących danych.** Wartość to `null` albo ma spację na końcu.\n- **Złe osoby na liście w drugim obrocie pętli.** Została wartość z poprzedniego.\n- **`NullPointerException` przy `setInt`.** Pusty `Integer`. Użyj `setObject`.\n- **Lista `IN` z tysiącami numerów pada.** Baza ma limit parametrów. Podziel na części albo użyj tablicy.' },
];
