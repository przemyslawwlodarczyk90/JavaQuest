// 09/06 ResultSet: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Raport pokazuje, że uczeń zdobył 0 punktów, a on w ogóle nie pisał sprawdzianu. W bazie jest brak wartości, a program zamienił go na zero. W tej lekcji nauczysz się czytać wyniki tak, żeby nic nie zginęło i nic nie zmieniło znaczenia.\n\nPo tej lekcji będziesz umieć:\n\n- przejść po wyniku i nie zgubić pierwszego wiersza,\n- odróżnić zero od braku wartości,\n- zamienić wiersz na obiekt w jednym miejscu,\n- odczytać wynik, którego kolumn nie znasz.' },
    2: { t: '`ResultSet` to nie lista. To okienko, w którym widać jeden wiersz naraz. Metoda `next()` przesuwa je o wiersz dalej i mówi, czy tam coś jest. Metody `get…` czytają kolumny z wiersza, który właśnie widać.\n\nDzięki temu sterownik nie musi trzymać całości w pamięci. Wynik nie wie też, ile ma wierszy, dlatego nie znajdziesz w nim metody `size()`. Żyje razem z poleceniem i połączeniem, z których powstał.' },
    3: { t: 'Wyobraź sobie kartkę z listą i nakładkę z wąskim okienkiem. Na początku okienko jest nad listą i nic w nim nie widać. Przesuwasz je w dół i czytasz jeden wiersz. Gdy zjedziesz poniżej ostatniego, znowu nic nie widać i nie ma co czytać. Do góry zwykłej nakładki nie przesuniesz: na taki ruch trzeba zamówić inną.' },
    4: { t: 'Na starcie kursor stoi przed pierwszym wierszem, dlatego pierwsze `next()` jest konieczne. Ten pomysł ma zaletę: jedna pętla `while` obsługuje też pusty wynik, bo pierwsze `next()` od razu odda `false`:' },
    5: { t: 'Wiele wierszy, najwyżej jeden albo jedna liczba. Każdy ma swój zapis. Najczęstszy błąd to `if (rows.next())` przed pętlą `while (rows.next())`: warunek zjada pierwszy wiersz i nikt go nie odczyta:' },
    6: { t: 'Reszta programu nie powinna wiedzieć, że dane przyszły z bazy. Jedna metoda czyta bieżący wiersz i oddaje rekord, a kursor przesuwa tylko pętla. Gdy dojdzie kolumna, poprawiasz jedno miejsce:' },
    7: { t: 'Typ `int` nie umie być pusty, więc `getInt()` oddaje zero. Tak samo `getDouble()` i `getLong()`, a `getBoolean()` oddaje `false`. Wyjątku nie ma, więc błąd widać dopiero w raporcie. Metody oddające obiekty, np. `getString` i `getBigDecimal`, zwracają `null`:' },
    8: { t: 'Metadane mówią, jakie kolumny przyszły. Tak działają eksporty i konsole SQL. Do nagłówka bierz etykietę, bo ona zna alias z `AS`, a nazwa wskazuje kolumnę w tabeli. Typ wyniku wybierasz przy tworzeniu `Statement`:' },
    9: { t: '- Raporty i eksporty do CSV.\n- `RowMapper` w Springu dostaje właśnie `ResultSet`.\n- Zapytania z `JOIN`, w których jedno zamówienie zajmuje kilka wierszy.\n- Błąd „no data is available” w logach początkujących aplikacji.\n- Rekrutacja: „gdzie stoi kursor na początku?” i „co odda `getInt` dla NULL?”.' },
    10: { t: '- `getInt()` z pustej kolumny daje 0, a `getBoolean()` false.\n- `wasNull()` mówi o ostatnim odczycie, więc wywołaj go od razu.\n- Dwie kolumny o nazwie `id` po `JOIN`: dostaniesz pierwszą.\n- `getInt("a.id")` nie zadziała, bo w wyniku nie ma nazwy tabeli.\n- `getObject()` dla `COUNT(*)` zwraca `Long`, a nie `Integer`.\n- `SUM` z pustego zbioru to NULL, a nie 0.\n- Zamknięcie `Statement` zamyka też wynik.' },
    11: { t: 'Średnia klasy spada przez kogoś, kto nie pisał sprawdzianu. Kod wygląda poprawnie i nie rzuca wyjątku, więc błąd może żyć latami. W teście z samymi pełnymi danymi też go nie widać. Dlatego do danych testowych zawsze dołóż wiersz z pustą kolumną:' },
    12: { t: 'Weź typ, który umie być pusty, albo policz to w bazie. Funkcje `AVG`, `SUM` i `COUNT(kolumna)` same pomijają braki. Tylko `COUNT(*)` liczy wszystkie wiersze. Jeśli zostajesz przy pętli, pamiętaj o przypadku, w którym nikt nie ma punktów: dzielenie przez zero w `int` rzuci wyjątek:' },
    13: { t: 'Metody, które wystarczą na co dzień. Kolumny wskazuj nazwą: numer zmieni znaczenie, gdy ktoś dopisze coś w środku `SELECT`. Dla liczb większych niż około 2,1 miliarda weź `getLong`, bo `getInt` rzuci wyjątek. Dla pieniędzy zawsze `getBigDecimal`. Dla dat `getObject` z klasą z `java.time`, bo `getDate` oddaje stary typ i dokłada kłopoty ze strefą czasową:' },
    14: { t: '- Zwykła aplikacja: czytanie w dół, od początku do końca.\n- Kilka przejść po danych: zapisz je do listy.\n- Strony wyników: `LIMIT` w zapytaniu, a nie przewijanie.\n- Chodzenie w obie strony: głównie programy okienkowe i narzędzia.\n- Miliony wierszy: czytaj porcjami z `setFetchSize` i od razu zapisuj wynik, bez zbierania listy.\n\nPrzewijany wynik ma swoją cenę. Sterownik zwykle trzyma w pamięci wszystkie wiersze, żeby móc do nich wrócić. Przy dużej tabeli skończy się na niej pamięć.' },
    15: { t: '`ResultSet` pokazuje jeden wiersz naraz. Najpierw `next()`, potem odczyt. Dla kolumn, które mogą być puste, bierz `getObject` z klasą. Kolumnom o tej samej nazwie nadaj aliasy. Wiersze zamieniaj na obiekty, a wynik zamykaj jak najszybciej.' },
  },
  o: {
    3: { A: 'null', C: 'true, ale z pustym wierszem' },
    5: { D: 'Najmniejszy int' },
    6: { A: 'isNull("wiek")', D: 'getInt() == 0' },
    8: { D: 'Nazwą razem z nazwą tabeli' },
    26: { C: 'SQLException' },
    28: { B: 'Brak ORDER BY', C: 'Dzielenie w typie Integer', D: 'Zbyt mały setFetchSize' },
    29: { A: 'getString i substring', B: 'getLong i liczba dni', C: 'getDate i rzutowanie na LocalDate' },
    31: { C: 'Bez różnicy, numery są stałe' },
    32: { A: 'Tak, w każdej bazie', C: 'Tak, gdy kolumna ma alias' },
    33: { C: 'Użyć getInt("id", "klienci")' },
    34: { A: '1, z trzema produktami w kolumnie' },
    35: { C: 'Dodać DISTINCT do zapytania', D: 'Czytać wynik drugi raz od początku' },
    36: { A: 'Pusty tekst', C: 'Takiego zamówienia nie ma w wyniku' },
    37: { B: 'Działa, dopóki żyje połączenie', C: 'Zostaje w pamięci programu', D: 'Można dokończyć bieżący wiersz' },
    38: { B: 'Nie skompiluje się', C: 'Kursor wróci na początek', D: 'Wynik skopiuje się dwa razy' },
    39: { A: 'Zapisać wszystko na liście', C: 'Użyć wyniku przewijanego i last()', D: 'Podzielić na 5 milionów zapytań po id' },
    42: { B: 'Liczbę wszystkich wierszy', C: 'Klucz główny wiersza', D: 'Liczbę wierszy, które zostały' },
    43: { A: 'rows.getColumnCount()', B: 'rows.getFetchSize()' },
    44: { B: 'getString działa tylko z nazwą', C: 'Najpierw trzeba wywołać wasNull()', D: 'count to liczba wierszy, a nie kolumn' },
    45: { A: 'To samo, dwie nazwy', C: 'Label oddaje typ kolumny' },
    46: { A: 'Zapytanie ma LIMIT', B: 'next() pomija ostatni wiersz', D: 'Zabrakło ORDER BY' },
    47: { B: 'LIMIT', C: 'DISTINCT na tym kluczu', D: 'GROUP BY po tym kluczu' },
    48: { A: 'ORDER BY w drugim zapytaniu', C: 'Większa pojemność mapy', D: 'ConcurrentHashMap' },
    49: { A: 'rows musi być polem klasy', C: 'getString nie zwraca String', D: 'Lambda nie może czytać z bazy' },
    50: { A: 'O sortowaniu wierszy', B: 'O podaniu liczby wierszy', D: 'O aliasach kolumn' },
    51: { B: 'Taki, który odświeża się po zmianach w tabeli', C: 'Taki, który można czytać w kilku wątkach', D: 'Taki, po którym można się cofać' },
    52: { A: 'Imię zmieni się od razu', B: 'Zmieni się po next()', D: 'Dostaniesz wyjątek, brakuje UPDATE' },
    54: { A: 'absolute(500)', C: 'setMaxRows(20)', D: 'setFetchSize(20)' },
    55: { A: '3000000000', B: '0', C: '2147483647, czyli największy int' },
    57: { A: 'Dopasuje bez polskich znaków', C: 'Zwróci null', D: 'Zwróci pierwszą wartość enuma' },
    58: { A: 'Nic, zero wystarczy', B: 'Kolumnę na NOT NULL bez wartości', C: 'Typ pola na long' },
    59: { A: 'W każdej pętli, blisko zapytania', C: 'W konstruktorze połączenia', D: 'W klasie, która wyświetla dane' },
    60: { A: 'Nic, next() można wołać dowolnie', B: 'Każdy wiersz odczyta się dwa razy', C: 'SQLException przy pierwszym wierszu' },
    61: { B: 'Wziąć pierwszą', C: 'Dodać LIMIT 1', D: 'Wziąć tę z większym id' },
    62: { A: 'Osobę z pustymi polami', B: 'null bez słowa w opisie', D: 'Osobę o numerze 0' },
    63: { B: 'Wyjątek NoSuchElementException', C: 'Listę z jednym null' },
    64: { B: 'Nie zwraca pustych kolumn', C: 'Działa tylko z nazwami', D: 'Sortuje kolumny alfabetycznie' },
    65: { A: 'Zawsze najnowsze dane', B: 'Wyjątek przy next()', C: 'Zmienione wiersze znikną' },
    67: { A: 'Usunąć średnik z danych', B: 'Pominąć taki wiersz', D: 'Zamienić średnik na przecinek' },
    68: { A: 'Excel pominie taką komórkę', B: 'Przesunie kolumny w pliku', D: 'getString() odda null' },
    69: { B: 'Nic, dane z bazy są sprawdzone', C: 'Podwoić apostrofy', D: 'Wysłać go przez setString' },
    70: { A: '200 zapytań w kilku wątkach', B: 'Większa pula', C: 'setFetchSize(200)' },
    72: { B: 'Żadna, druga tylko rzutuje', C: 'Pierwsza odda null, druga zero' },
    74: { A: 'Różne wersje Javy', C: 'Różne poziomy izolacji', D: 'Różny setFetchSize' },
    76: { B: 'Nic, baza oddaje wiersze według id', C: 'SQLException przy drugim uruchomieniu', D: 'Lista może mieć mniej elementów' },
    77: { A: 'Dowolnie, next() zaczyna od nowa', B: 'Dwa: w dół i z powrotem' },
    79: { A: 'getString z Base64', B: 'getBytes i zapis do pliku', D: 'getObject z byte[].class' },
    80: { A: 'Brak DISTINCT w zapytaniu', C: 'Pętla bez next()', D: 'Zbyt mały setFetchSize' },
    81: { A: 'Braku indeksu na kluczu', C: 'Kolejki do puli', D: 'Blokady na tabeli' },
    82: { A: 'Baza zacznie używać indeksu na opisie', C: 'JDBC nie czyta długich tekstów', D: 'Wiersze przyjdą posortowane' },
    83: { A: 'Nie pomieści wartości NULL', B: 'Gubi wiersze o tych samych nazwach', C: 'Wymaga wyniku przewijanego' },
    84: { A: 'Zawsze, bo jest krótsza', B: 'Gdy kolumny mogą być puste', C: 'Gdy w wyniku są daty' },
    85: { A: 'SQLException przy zamykaniu', B: 'Połączenie nie wróci do puli', C: 'Reszta wierszy i tak się wczyta do listy' },
    86: { A: 'Połączenie z puli', B: 'Listę wszystkich wierszy', C: 'ResultSet przed pierwszym wierszem' },
    87: { B: 'Usunie z bazy wartości NULL', C: 'Zastąpi sterownik JDBC', D: 'Wczyta z góry całe tabele' },
    88: { A: 'Wpisze 0', B: 'Pominie ten wiersz', C: 'Zmieni typ pola na Integer' },
    89: { D: 'getInt(0)' },
    90: { D: 'Zmienna z pierwszym kluczem głównym' },
    93: { A: 'Jedną listą wszystkich', C: 'Wynikiem przewijanym', D: 'Milionem zapytań po id' },
    95: { A: 'Wpisać do bazy 0', C: 'Dodać WHERE cena > 0', D: 'Zamienić getInt na getDouble' },
    97: { D: 'getString() ostatniej kolumny' },
    99: { B: 'Wszędzie pokazywać zero', C: 'Po cichu pomijać takie wiersze', D: 'Zapisywać w bazie tekst „brak”' },
    100: { C: 'Odczyt, sprawdzenie, krok, zamknięcie', D: 'getInt i numery kolumn są najszybsze' },
  },
  w: {
    1: 'Widzisz jeden wiersz naraz, a next() przesuwa się do następnego. Listą staje się dopiero wtedy, gdy sam przepiszesz wiersze. Kopią tabeli też nie jest: ma tylko to, o co pytałeś.',
    2: 'Dlatego odczyt bez next() kończy się wyjątkiem. Przy pustym wyniku nie ma pierwszego wiersza, więc start na nim byłby niemożliwy.',
    3: 'To kończy pętlę while. Kolejne next() też da false. Wyjątek pojawi się dopiero, gdy po końcu spróbujesz przeczytać kolumnę.',
    4: 'Liczy się kolejność w SELECT, a nie w definicji tabeli. Numer 0, naturalny w tablicach, od razu rzuca wyjątek.',
    5: 'Typ int nie umie być pusty. To częste źródło złych średnich: brak wygląda jak prawdziwy wynik i nic nie ostrzega.',
    6: 'Wywołaj go od razu po odczycie, zanim przeczytasz inną kolumnę. Samo porównanie z zerem nie wystarczy, bo w kolumnie może stać prawdziwe zero.',
    7: 'Integer to obiekt, więc może być pusty. Podobnie działa getBigDecimal(). Rzutowanie wyniku getDouble() nic nie da, bo zero powstało już w środku.',
    8: 'Nazwa jest czytelniejsza i nie psuje się po zmianie kolejności kolumn. Zapis z tabelą, np. "a.id", w H2 kończy się błędem: wynik zna samo „id”.',
    9: 'Cofanie trzeba zamówić, tworząc Statement przewijany. Na zwykłym wyniku previous() rzuca wyjątek. Sterownik mógł już zapomnieć wcześniejsze wiersze.',
    10: 'Typ wyniku wybiera się przy tworzeniu Statement, a prepareStatement ma podobną wersję. Gotowego wyniku nie da się już przestawić.',
    11: 'Kursor stoi jeszcze przed pierwszym wierszem. Zabrakło next(). Komunikat „no data” myli, bo dane w tabeli są, tylko nikt do nich nie podszedł.',
    12: 'Warunek if zjada pierwszy wiersz, więc pętla liczy tylko dwa pozostałe. Sama pętla while wystarczy: przy pustym wyniku po prostu się nie wykona.',
    13: 'getInt() oddaje zero, a wasNull() zdradza, że wartości nie było. Sama liczba nie wystarczy, bo ser za darmo wyglądałby tak samo.',
    14: 'wasNull() mówi o ostatnim odczycie, a ostatnia była nazwa, która istnieje. Zapytaj zaraz po getInt albo użyj getObject, wtedy kolejność nie ma znaczenia.',
    15: 'getObject z klasą Integer umie oddać brak. println wypisze słowo null. Wpisanie tego do zmiennej typu int skończy się NullPointerException.',
    16: 'Pusty wynik to nie błąd. Po prostu nie ma na co wskazać. Wyjątek dałby dopiero odczyt kolumny po tym false.',
    17: 'COUNT(*) zawsze oddaje jeden wiersz, także gdy nic nie pasuje: w nim stoi zero. Dlatego next() wystarczy tu wywołać bez if.',
    18: 'SUM z niczego to NULL. getInt(1) zamieniłby to na zero, i czasem o to chodzi. Świadomie zrobisz to w bazie przez COALESCE(SUM(cena), 0).',
    19: 'W wyniku są tylko kolumny wymienione w SELECT, nawet gdy tabela ma ich więcej. Sortować można po id, ale to nie dodaje go do wyniku.',
    20: 'Przy powtórzonej nazwie dostajesz pierwszą kolumnę, bez ostrzeżenia. Po JOIN to częsty błąd: czytasz numer klienta zamiast zamówienia. Pomogą aliasy AS.',
    21: 'Tekstu „mleko” nie da się zamienić na liczbę. Tekst "12" już tak: H2 odda 12. Dlatego błąd może wyjść dopiero przy którymś wierszu.',
    22: 'COUNT(*) to w Javie Long, a rzutowanie nie zamienia jednej klasy na drugą. Weź getInt(1) albo getObject(1, Integer.class).',
    23: 'getColumnLabel() zna alias nadany w zapytaniu. getColumnName() oddałby CENA. H2 pokazuje je wielkimi literami, bo tak zapisuje nazwy bez cudzysłowu.',
    24: 'Wynik jest przewijany, a last() skacze na ostatni wiersz. Ma to cenę: sterownik zwykle musi trzymać wszystkie wiersze w pamięci.',
    25: 'Zwykły wynik idzie tylko w dół. Kilka przejść? Zapisz dane do listy. Kompilator nie pomoże, bo previous() jest w każdym ResultSet.',
    26: 'Tekst może być null, więc nie ma tu pułapki z zerem. Jest za to ryzyko NullPointerException, np. przy trim(). Napis "NULL" to coś zupełnie innego.',
    27: '„Nie wiadomo” zamienia się w „nie”. Weź getObject("zgoda", Boolean.class). Przy zgodzie na e-maile to różnica między odmową a brakiem pytania.',
    28: 'AVG w bazie pomija NULL, a pętla z getInt() nie: dolicza zero i dzieli przez więcej osób. Kolejność wierszy na średnią nie wpływa.',
    29: 'Bez java.sql.Date i bez kłopotów ze strefą czasową. Samego java.sql.Date nie da się rzutować na LocalDate: to dwie niezwiązane klasy.',
    30: 'BigDecimal zachowuje dokładnie to, co jest w bazie, i umie być null. double zapisze 0,1 tylko w przybliżeniu, a grosze dodają się w tysiącach wierszy.',
    31: 'Numer jest dobry przy jednej kolumnie, np. COUNT(*). W długim zapytaniu ktoś dopisze coś w środku i getInt(3) zacznie oddawać inną liczbę, bez błędu.',
    32: 'JDBC porównuje nazwy kolumn bez różnicy wielkości liter. Wartości w wierszach to inna sprawa: tam „Ala” i „ala” są różne.',
    33: 'Etykieta w wyniku to samo „id”, bez nazwy tabeli, więc getInt("k.id") w H2 rzuca wyjątek, a getInt("id") bierze pierwszą. Drugi odczyt da to samo.',
    34: 'Dane zamówienia powtórzą się w każdym. W Javie łączysz je po numerze. Uwaga na sumy: kwota zamówienia dodana trzy razy to częsty błąd raportów.',
    35: 'Pierwszy wiersz tworzy zamówienie, a każdy dokłada pozycję. DISTINCT nic nie da, bo wiersze różnią się produktem. Osobne zapytania to problem N+1.',
    36: 'Sprawdź to, zanim dodasz pozycję, inaczej na liście wyląduje null. Samo zamówienie w wyniku jest, i po to był LEFT JOIN: zwykły by je zgubił.',
    37: 'Dlatego dane przepisz do obiektów wewnątrz bloku try. Otwarte połączenie nie wystarczy: w naszej próbie next() po zamknięciu Statement od razu rzuciło wyjątek.',
    38: 'Oddawaj listę obiektów. Połączenie wróci wtedy do puli od razu. Jeśli metoda użyje try, wynik będzie zamknięty, a jeśli nie użyje, nikt go nie zamknie.',
    39: 'W pamięci jest wtedy tylko mała porcja. Najlepiej jednak policzyć jak najwięcej w bazie. Wynik przewijany zwykle trzyma wszystko, więc pogorszy sprawę.',
    40: 'Baza skończy po pierwszym trafieniu. Tak samo działa EXISTS. COUNT(*) musi znaleźć wszystkie pasujące, choć pytasz tylko o jeden.',
    41: 'ResultSet nie ma metody size(). Liczenie w bazie nie przewozi danych. last() działa tylko na wyniku przewijanym i po drodze zbiera wszystkie wiersze.',
    42: 'Przed pierwszym next() zwraca 0, a w H2 po ostatnim też. Liczby wszystkich wierszy nie zna, dopóki nie dojdziesz do końca.',
    43: 'Kolumny czytaj potem od 1 do tej liczby włącznie. Przy SELECT * w tekście zapytania nie ma czego liczyć, a metadane znają prawdziwy wynik.',
    44: 'Ma być od 1 do count włącznie. Numer 0 rzuci wyjątek. Sama zamiana startu na 1 to za mało: z warunkiem < zginie ostatnia kolumna.',
    45: 'Do nagłówków raportu bierz etykietę, bo widać w niej AS z zapytania. Dla kolumny bez aliasu obie metody oddadzą to samo i dlatego łatwo je pomylić.',
    46: 'Po pętli wypisz jeszcze raz sumę ostatniej grupy. Zmiana klasy już nie nadejdzie, bo nie ma następnego wiersza. Uważaj przy pustym wyniku.',
    47: 'Bez tego ta sama klasa pojawi się w raporcie kilka razy, bo jej wiersze nie leżą obok siebie. GROUP BY oddałby po jednym wierszu, bez szczegółów.',
    48: 'Zachowuje kolejność dodawania, czyli kolejność z ORDER BY. HashMap układa klucze po swojemu, a jej rozmiar tylko zmienia ten układ.',
    49: 'Funkcje ze Stream API nie deklarują tego wyjątku. Zamień go na wyjątek niesprawdzany, z oryginałem jako przyczyną. Zwykła pętla nie ma tego kłopotu.',
    50: 'Strumień sam nie wie, że trzyma połączenie z bazą. Kto go dostanie, musi użyć try, a operacja końcowa, np. toList(), niczego nie zamyka.',
    51: 'updateString i updateRow. Rzadko używane, zwykle prościej wysłać UPDATE. Zwykły wynik odrzuci taką próbę wyjątkiem. Cofanie to osobne ustawienie.',
    52: 'Zmianę zapisuje dopiero updateRow(). Do tej chwili istnieje tylko w pamięci programu. Przejście do innego wiersza bez niej porzuca zmianę.',
    53: 'TYPE_FORWARD_ONLY i CONCUR_READ_ONLY. To najtańszy wariant: sterownik nie musi pamiętać przeczytanych wierszy ani pilnować zmian.',
    54: 'Baza odda tylko jedną stronę. absolute(500) każe najpierw dostarczyć pół tysiąca wierszy, a setFetchSize zmienia tylko porcje całego wyniku.',
    55: 'int kończy się na ok. 2,1 miliarda. Użyj getLong(). H2 mówi wprost, że liczba jest poza zakresem, i to dobrze: cicha zmiana wartości byłaby gorsza.',
    56: 'H2 zaokrągla do 4, inne obcinają do 3. Weź BigDecimal i zdecyduj sam. Kod sprawdzony na H2 mógłby na produkcji gubić grosze.',
    57: 'Nazwa musi pasować co do znaku, a Ł to nie L. Zdecyduj, co z nieznanym tekstem: osobna lista błędów albo wartość NIEZNANY.',
    58: 'I czytać przez getObject. Inaczej brak zamieni się w 0. Sama zmiana typu bez zmiany odczytu nic nie da, bo getInt i tak odda zero.',
    59: 'Nowa kolumna to wtedy zmiana w jednym miejscu. Przy pętlach w pięciu metodach zwykle jedną się pominie i pole będzie tam puste.',
    60: 'Pętla przeszła na wiersz, a metoda od razu na następny. Na końcu może też pojawić się wyjątek. Przesuwa pętla, a metoda czyta tylko bieżący wiersz.',
    61: 'LIMIT 1 ukryłby zepsute dane, a ktoś zobaczyłby cudze konto. UNIQUE nie pozwoli zapisać drugiego takiego adresu, ale najpierw trzeba wyjaśnić powtórkę.',
    62: 'Kto woła metodę, od razu widzi, że wyniku może nie być. null wygląda jak zwykła osoba, dopóki ktoś nie zapyta o jej imię i nie dostanie wyjątku.',
    63: 'Pętla po pustej liście po prostu nic nie zrobi. Brak wyników to zwykła odpowiedź, a nie awaria. null zmusiłby każdego do dodatkowego if.',
    64: 'getString(3) zacznie oddawać coś innego, czasem bez żadnego błędu. Wymień kolumny i czytaj po nazwach. Do tego * wiezie też dane, których nie potrzebujesz.',
    65: 'Bazy trzymają obraz z początku zapytania. W naszej próbie na H2 cena zmieniona w trakcie dalej była stara. Świeże dane da nowy SELECT.',
    66: 'Jeden Statement trzyma jeden otwarty wynik. Użyj drugiego Statement albo najpierw przeczytaj wszystko do listy. Najlepiej często zastąpić pętlę jednym UPDATE.',
    67: 'Cudzysłów w środku podwajasz. Excel to zrozumie. Usuwanie średnika zmienia dane, a bez cudzysłowu reszta wiersza przesunie się o kolumnę.',
    68: 'Ktoś może wpisać formułę w formularzu, a uruchomi ją księgowa, która otworzy plik. Poprzedź taki tekst apostrofem. Podobnie działają +, - i @ na początku.',
    69: 'Inaczej wpisany kiedyś <script> uruchomi się u innych. To atak XSS. Parametry w SQL chronią bazę, ale zapiszą ten tekst dokładnie tak, jak przyszedł.',
    70: 'Wszystkie wiersze naraz, a drzewo składasz w pamięci. Wątki i pula tylko rozłożą te same 200 podróży. W samej bazie pomoże WITH RECURSIVE.',
    71: 'Wynik nie zna swojej długości, dopóki nie dojdziesz do końca. Listy mają size(), i stąd to przyzwyczajenie. Liczbę da COUNT(*).',
    72: 'Pierwsza oddaje domyślny typ sterownika, np. java.sql.Date. Druga zamienia wartość, a nie tylko rzutuje: zwykłe (LocalDate) dałoby ClassCastException.',
    73: 'Stary typ, zostawiony dla zgodności ze starszymi programami. Sprawdziliśmy: H2 też go oddaje. Wygodniej od razu poprosić o LocalDate.',
    74: 'Timestamp wypisuje się w strefie komputera. Dla chwil używaj TIMESTAMP WITH TIME ZONE i OffsetDateTime, wtedy przesunięcie jedzie razem z wartością.',
    75: 'CHAR dopełnia spacjami, w H2 wyszło dokładnie tak. Porównanie equals("Ala") da wtedy false. Do zwykłych tekstów używaj VARCHAR.',
    76: 'Baza nie obiecuje żadnej kolejności, także według id. Dodaj ORDER BY albo porównuj zbiory. Takie testy psują się zwykle po miesiącach, bez zmiany kodu.',
    77: 'Drugi raz to nowe zapytanie albo lista w pamięci. next() po końcu dalej mówi false i nie wraca na początek.',
    78: 'Najbardziej przenośnie: kolumny od lewej do prawej, każda jeden raz. Tak radzi dokumentacja JDBC, bo część sterowników czyta wiersz wprost z sieci.',
    79: 'getBytes() wczytałby całość do pamięci naraz, a przy kilku osobach pamięć się skończy. Strumień kopiujesz do pliku lub odpowiedzi, np. przez transferTo().',
    80: 'Lista trzyma kilka razy to samo miejsce w pamięci, więc widać tylko ostatni wiersz. Nowy obiekt twórz w każdym obrocie. Z rekordem ten błąd się nie zdarzy.',
    81: 'Baza szybko zaczęła odpowiadać, a czas zabiera przewożenie. Brak indeksu, blokada i kolejka spowolniłyby zapytanie, a nie odczyt. Pobierz tylko potrzebne kolumny i wiersze.',
    82: 'Na liście produktów opis i tak się nie pokaże, a przy 500 wierszach to 50 MB. Na stronie jednego produktu wczytasz go osobno.',
    83: 'Rekord sprawdzi nazwy i typy podczas kompilacji, a mapa odda po prostu null. Trzeba też rzutować każdą wartość i pamiętać, że COUNT to Long.',
    84: 'Do zwykłych danych aplikacji bierz rekord. Puste kolumny i daty nie są powodem do mapy: pole typu Integer lub LocalDate też umie być null.',
    85: 'Ale lepiej poprosić bazę o mniej wierszy przez LIMIT. Sterownik mógł już pobrać resztę, zanim z niej zrezygnowałeś, i ta praca poszła na marne.',
    86: 'next() wywołuje Spring. Ty tylko czytasz kolumny. Własne next() w tej metodzie zgubiłoby co drugi wiersz, tak samo jak w zwykłym JDBC.',
    87: 'Pod spodem nadal jest ResultSet, więc te same zasady o NULL i typach. SQL też nie znika: JPA pisze go za ciebie, a ty czytasz go w logu.',
    88: 'Lepiej niż ciche zero. Pole zmień na Integer. Kłopot potrafi uśpić to, że wiersze z wartością wczytują się bez zarzutu, więc test z jednym przykładem przejdzie.',
    89: 'Bez aliasu zostaje numer kolumny albo nazwa zależna od bazy. Pamiętaj, że suma pustego zbioru to NULL, więc getInt odda wtedy zero.',
    90: 'Pierwszy wiersz tylko zapamiętujesz, a porównujesz od drugiego. W SQL to samo zrobi funkcja LAG(), która dla pierwszego wiersza odda właśnie NULL.',
    91: 'Dodaj, że wolisz getObject(…, Integer.class). Dobry przykład to średnia zaniżona przez brakujące oceny. Wyjątku nie ma, i to jest najgorsze.',
    92: 'Dzięki temu jedna pętla while obsługuje też pusty wynik. Dopowiedz, że odczyt przed next() kończy się SQLException.',
    93: 'setFetchSize i przetwarzanie w pętli, a najlepiej obliczenia w bazie. W PostgreSQL porcje działają dopiero przy wyłączonym autocommit, i o to lubią dopytać.',
    94: 'Nie ma metody size(). Liczbę da COUNT(*) albo przejście do końca. Pozostałe trzy zdania to podstawa każdej pętli po wyniku.',
    95: 'getDouble() też zamieniłby brak na zero. Zero w bazie tylko utrwali kłamstwo, a warunek w WHERE ukryje produkt. Klient ma wiedzieć, że ceny nie podano.',
    96: 'Najpierw krok do wiersza, potem odczyt. Przy wielu wierszach para next i get… powtarza się w pętli, a zamknięcie zostaje na końcu, w try.',
    97: 'Jedno miejsce z next() i żaden wiersz nie zginie. Odczyt kolumny kursora nie rusza, więc bez pętli czytałbyś w kółko ten sam wiersz.',
    98: 'Brak da null, a zero 0. Drugi sposób to getInt() i od razu wasNull(). Sam getInt odda w obu wierszach zero, ile razy go nie wywołasz.',
    99: 'Kreska, „nie podano” albo pominięcie w średniej. Byle świadomie. Tekst „brak” zepsułby kolumnę z liczbami, a ciche pomijanie wierszy fałszuje raport.',
    100: 'Ten sam rytm znajdziesz w Springu i Hibernate, tylko schowany. Odczyt przed krokiem to wyjątek, a pominięte sprawdzenie braku to zero w raporcie.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: kursor krok po kroku', t: 'Trójka uczniów: Ala ma 80 punktów, Ola 0, a Olek nie pisał. Idziemy kursorem w dół i przy każdym wierszu czytamy punkty na trzy sposoby.\n\n1. **Przed pierwszym `next()`** kursor stoi nad listą, więc mówi o tym `isBeforeFirst()`.\n2. **Ala**: wszystkie trzy sposoby dają 80.\n3. **Ola i Olek**: `getInt()` w obu wypadkach daje 0. Różnicę pokazują `wasNull()` i `getObject()`.\n4. **`wasNull()` za późno.** Między odczytem punktów a pytaniem przeczytano imię. Pytanie dotyczy więc imienia, a ono nie jest puste. Odpowiedź `false` jest prawdziwa, tylko na inne pytanie.\n5. **Średnia** liczona z `getInt()` wynosi 26, a z pominięciem braków 40. Tyle samo podaje `AVG` w bazie.\n6. **Za ostatnim wierszem** `next()` mówi `false`, a odczyt kończy się wyjątkiem.', k: String.raw`import java.sql.*;

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE uczniowie (imie VARCHAR(20), punkty INT)");
    s.execute("INSERT INTO uczniowie VALUES ('Ala', 80), ('Ola', 0), ('Olek', NULL)");
    int sumaZle = 0, wierszy = 0, suma = 0, zWynikiem = 0;
    try (ResultSet r = s.executeQuery("SELECT imie, punkty FROM uczniowie ORDER BY imie")) {
        System.out.println("przed pierwszym: " + r.isBeforeFirst());
        while (r.next()) {
            int liczba = r.getInt("punkty");
            boolean brak = r.wasNull();                          // od razu
            Integer obiekt = r.getObject("punkty", Integer.class);
            String imie = r.getString("imie");
            boolean zaPozno = r.wasNull();                       // to już pytanie o imię
            System.out.println(imie + ": getInt " + liczba + ", wasNull " + brak
                    + ", getObject " + obiekt + ", wasNull za późno " + zaPozno);
            sumaZle += liczba;
            wierszy++;
            if (obiekt != null) { suma += obiekt; zWynikiem++; }
        }
        System.out.println("średnia z getInt " + sumaZle / wierszy + ", bez braków " + suma / zWynikiem);
        try {
            r.getInt("punkty");
        } catch (SQLException e) {
            System.out.println("za ostatnim: wyjątek " + e.getSQLState());
        }
    }
    try (ResultSet r = s.executeQuery("SELECT AVG(punkty) FROM uczniowie")) {
        r.next();
        System.out.println("AVG w bazie: " + r.getInt(1));
    }
}
// przed pierwszym: true
// Ala: getInt 80, wasNull false, getObject 80, wasNull za późno false
// Ola: getInt 0, wasNull false, getObject 0, wasNull za późno false
// Olek: getInt 0, wasNull true, getObject null, wasNull za późno false
// średnia z getInt 26, bez braków 40
// za ostatnim: wyjątek 02000
// AVG w bazie: 40`,
    grafika: { plik: 't-puste-pole', svg: ['tabele', { title: 'Jak każda metoda czyta pustą kolumnę', alt: 'Tabela siedmiu metod dla wartości NULL. getInt i getDouble dają zero, getBoolean daje false. getString, getBigDecimal, getObject z klasą Integer i getObject z klasą LocalDate dają null.', note: 'Metody oddające typy proste nie mają jak powiedzieć „brak”.', tables: [{ name: 'W bazie jest NULL', cols: ['metoda', 'wynik', 'widać brak'], rows: [['getInt, getLong', '0', 'tylko przez wasNull()'], ['getDouble', '0.0', 'tylko przez wasNull()'], ['getBoolean', 'false', 'tylko przez wasNull()'], ['getString', 'null', 'tak'], ['getBigDecimal', 'null', 'tak'], ['getObject(…, Integer.class)', 'null', 'tak'], ['getObject(…, LocalDate.class)', 'null', 'tak']], cell: { '0,1': 'no', '1,1': 'no', '2,1': 'no', '3,1': 'ok', '4,1': 'ok', '5,1': 'ok', '6,1': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: eksport do CSV', t: 'Program zapisuje wynik dowolnego zapytania do pliku CSV, który otworzy Excel. Nie zna kolumn z góry, więc nazwy bierze z metadanych.\n\n1. **Nagłówek** z `getColumnLabel()`. Dzięki temu alias `AS` trafia do pliku.\n2. **Znaki specjalne.** Średnik, cudzysłów i nowa linia w danych zepsułyby układ. Taki tekst otaczamy cudzysłowami, a cudzysłów w środku podwajamy.\n3. **Brak wartości** to puste pole. Zero to `0`. Nie wolno ich pomylić.\n4. **Prosto do pliku.** Wiersz jest zapisywany od razu i nie ląduje na liście. Milion wierszy zajmie tyle pamięci co jeden.\n5. **Wzory w Excelu.** Tekst zaczynający się od `=` Excel potraktuje jak wzór, a mógł go wpisać ktoś obcy. Dlatego dostaje z przodu apostrof.\n6. **Liczba wierszy** wraca do wywołującego. Porównaj ją z `COUNT(*)`, zanim wyślesz plik dalej.', k: String.raw`import java.sql.*;

static String pole(Object wartosc) {
    if (wartosc == null) return "";
    String t = wartosc.toString();
    if (wartosc instanceof String && !t.isEmpty() && "=+-@".indexOf(t.charAt(0)) >= 0) t = "'" + t;
    if (t.contains(";") || t.contains("\"") || t.contains("\n")) t = "\"" + t.replace("\"", "\"\"") + "\"";
    return t;
}

static int eksport(Connection c, String sql, Path plik) throws SQLException, IOException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql);
         BufferedWriter out = Files.newBufferedWriter(plik)) {
        ResultSetMetaData opis = r.getMetaData();
        int kolumn = opis.getColumnCount(), wierszy = 0;
        StringJoiner naglowek = new StringJoiner(";");
        for (int i = 1; i <= kolumn; i++) naglowek.add(pole(opis.getColumnLabel(i)));
        out.write(naglowek + "\n");
        while (r.next()) {
            StringJoiner wiersz = new StringJoiner(";");
            for (int i = 1; i <= kolumn; i++) wiersz.add(pole(r.getObject(i)));
            out.write(wiersz + "\n");
            wierszy++;
        }
        return wierszy;
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE uczniowie (imie VARCHAR(30), punkty INT, uwagi VARCHAR(60), urodziny DATE)");
    s.execute("""
            INSERT INTO uczniowie VALUES
                ('Ala', 80, 'miła; pomocna', '2012-05-01'),
                ('Ola', 0, 'pseudonim "Lwica"', NULL),
                ('Olek', NULL, '=1+1', '2012-11-30')""");
    Path plik = Files.createTempFile("uczniowie", ".csv");
    int ile = eksport(c, "SELECT imie, punkty AS wynik, uwagi, urodziny FROM uczniowie ORDER BY imie", plik);
    System.out.print(Files.readString(plik));
    System.out.println("wierszy: " + ile);
    Files.delete(plik);
}
// IMIE;WYNIK;UWAGI;URODZINY
// Ala;80;"miła; pomocna";2012-05-01
// Ola;0;"pseudonim ""Lwica""";
// Olek;;'=1+1;2012-11-30
// wierszy: 3` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`No data is available`.** Odczyt bez `next()` albo za ostatnim wierszem.\n- **Na liście brakuje pierwszej osoby.** `if (rows.next())` stoi przed `while (rows.next())`.\n- **`Column "x" not found`.** Kolumny nie ma w `SELECT` albo dostała alias i trzeba pytać o alias.\n- **Średnia dziwnie niska.** Braki policzono jako zera.\n- **Po `JOIN` numer klienta równa się numerowi zamówienia.** Dwie kolumny `id`. Nadaj aliasy.\n- **`ClassCastException: Long cannot be cast to Integer`.** `COUNT(*)` jest typu `Long`. Użyj `getInt` albo `getLong`.\n- **Data przesunięta o jeden dzień.** Stary typ `java.sql.Date` i strefa czasowa. Weź `LocalDate`.\n- **`Result set is of type TYPE_FORWARD_ONLY`.** Próbujesz się cofnąć w zwykłym wyniku.' },
];
