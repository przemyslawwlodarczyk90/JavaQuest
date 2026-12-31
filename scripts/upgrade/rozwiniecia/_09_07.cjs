// 09/07 INSERT i nadane numery: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient dwa razy kliknął „Zamawiam” i dostał dwie paczki. Program zrobił dokładnie to, co mu kazano: dwa razy dodał wiersz. W tej lekcji nauczysz się dodawać dane tak, żeby numer się zgadzał, a powtórka nie szkodziła.\n\nPo tej lekcji będziesz umieć:\n\n- odczytać numer nadany przez bazę,\n- zapisać zamówienie z pozycjami w całości albo wcale,\n- obsłużyć zajęty e-mail bez wyścigu,\n- rozpoznać powtórzone żądanie.' },
    2: { t: '`INSERT` wysyłasz przez `executeUpdate()`. Oddaje ono liczbę dodanych wierszy, a nie numer. Numer nowego wiersza zwykle nadaje baza, dzięki kolumnie `GENERATED … AS IDENTITY`. Żeby go poznać, poproś o klucze: `RETURN_GENERATED_KEYS`, a potem `getGeneratedKeys()`.\n\nKlucze przychodzą jako `ResultSet`, więc obowiązuje znana zasada: najpierw `next()`, potem odczyt. Gdy `next()` odda `false`, baza żadnego numeru nie zwróciła i lepiej od razu rzucić czytelny wyjątek.' },
    3: { t: 'W urzędzie maszyna wydaje numerki. Nikt nie dostanie takiego samego, nawet gdy dwie osoby wcisną przycisk naraz. Ktoś weźmie numerek i wyjdzie, więc w kolejce będzie dziura. To nic złego: numerek ma być niepowtarzalny, a nie kolejny. Maszyna nie czeka, aż załatwisz sprawę, i dzięki temu nikt nie stoi przed nią w kolejce.' },
    4: { t: 'Numer zamówienia jest potrzebny, żeby zapisać pozycje. Dlatego kolejność jest stała: najpierw wiersz główny, potem odczyt numeru, na końcu wiersze, które na niego wskazują. Odwrotnie się nie da, bo klucz obcy odrzuci pozycję bez zamówienia. Wszystkie polecenia idą jednym połączeniem, inaczej nie byłyby w jednej transakcji:' },
    5: { t: 'Wymieniaj kolumny po nazwie. Pominięte dostaną wartość domyślną. Możesz też wskazać kolumnę z numerem: `prepareStatement(sql, new String[]{"nr"})`. To pewniejszy zapis, bo część sterowników oddaje przy okazji inne kolumny:' },
    6: { t: 'Nie sprawdzaj wcześniej, czy e-mail jest wolny. Spróbuj dodać i obsłuż odmowę bazy. Kod 23505 oznacza powtórzoną wartość. Inne błędy wyrzuć dalej, bo awaria bazy to nie „zajęty e-mail”. Gdy tabela ma kilka warunków `UNIQUE`, rozróżnisz je po nazwie w komunikacie:' },
    7: { t: 'Między sprawdzeniem a dodaniem ktoś inny może zdążyć. W naszej próbie na H2 dwa wątki sprawdziły naraz, oba zobaczyły „wolny” i powstały dwa wiersze. Z `UNIQUE` drugi zapis dostaje błąd, a gdy pierwsza transakcja jeszcze trwa, czeka na jej koniec:' },
    8: { t: 'Przeglądarka wysyła z zamówieniem niepowtarzalny klucz, ten sam przy każdym ponowieniu. Powtórka trafia na `UNIQUE`. Samo wyszarzenie przycisku nie wystarczy, bo żądanie potrafi powtórzyć też sieć. Klucz powstaje raz, przy otwarciu formularza. Gdyby powstawał przy każdym kliknięciu, dwa kliknięcia dałyby dwa różne klucze i dwie paczki:' },
    9: { t: '- Rejestracja, zamówienie, komentarz, wpis w dzienniku.\n- Import pliku od dostawcy z kilkoma złymi liniami.\n- `@GeneratedValue` w JPA: Hibernate robi pod spodem to samo.\n- Pytanie szefa: „czemu brakuje zamówienia numer 1042?”.\n- Rekrutacja: „jak odczytać id po `INSERT`?” i „jak zapobiec duplikatom?”.' },
    10: { t: '- `SELECT MAX(nr)` po dodaniu może oddać numer kogoś innego.\n- Bez `RETURN_GENERATED_KEYS` lista kluczy jest pusta.\n- Nieudany `INSERT` i `rollback()` też zużywają numer.\n- `NULL` wpisany wprost wygrywa z wartością domyślną.\n- `INSERT` bez listy kolumn psuje się po dodaniu nowej kolumny.\n- Warunek `CHECK (a > 0)` przepuszcza `NULL`, więc dodaj też `NOT NULL`.\n- Numer przyjęty z przeniesionych danych zderzy się z licznikiem, jeśli go nie przestawisz.' },
    11: { t: 'Przy jednej osobie działa. Przy dwóch pozycje trafiają do cudzego zamówienia. Test na jednym komputerze tego nie wykryje, a sklep zauważy dopiero pierwszą pomyloną paczkę:' },
    12: { t: 'Sterownik oddaje numer dokładnie tego wiersza, który dodało Twoje polecenie. Wspólna transakcja sprawia, że zapisze się całość albo nic. Bez niej błąd przy drugiej pozycji zostawiłby połowę zamówienia. Numer zużyty przez cofniętą próbę przepadnie i to jest w porządku:' },
    13: { t: '- Jeden wiersz: zwykły `INSERT` i odczyt klucza.\n- Kilka powiązanych tabel: jedna transakcja.\n- Kopia lub migawka danych z innej tabeli: `INSERT … SELECT`.\n- Tysiące wierszy: paczki (`addBatch`).\n- Numer potrzebny, zanim wyślesz dane: UUID nadany w Javie.\n- Numery bez dziur, np. faktury: licznik w tabeli, zmieniany w tej samej transakcji.\n\nDla dużych tabel wybierz od razu `BIGINT` i `getLong(1)`. Zakres `INT` kończy się na około 2,1 miliarda, a zużywają go też dziury po nieudanych zapisach.' },
    14: { t: 'Numer wiersza nadaje baza, a Ty odbierasz go przez `getGeneratedKeys()`. Numery nie muszą być kolejne. O niepowtarzalność dba `UNIQUE`, a nie wcześniejsze sprawdzanie. Powiązane wiersze dodawaj w jednej transakcji, a powtórkę rozpoznawaj po kluczu żądania.' },
  },
  o: {
    1: { A: 'Nadany numer wiersza' },
    2: { A: 'INT PRIMARY KEY', B: 'INT UNIQUE NOT NULL' },
    3: { B: 'ResultSet.CONCUR_UPDATABLE', C: 'connection.setAutoCommit(false)' },
    5: { B: 'Nie, gdy dodano jeden wiersz', C: 'Tylko przy wielu wierszach' },
    6: { B: 'Do sprawdzenia, czy INSERT się udał', C: 'Do zamknięcia transakcji', D: 'Do policzenia wszystkich wierszy' },
    9: { A: 'executeUpdate("nr")', B: 'getGeneratedKeys("nr")', C: 'setObject(1, "nr")' },
    10: { B: 'Dowolna, w jednej transakcji nie ma znaczenia' },
    26: { A: 'Ktoś skasował wiersz z dziennika', B: 'Dwa zamówienia dostały jeden numer', C: 'Baza zgubiła zatwierdzone dane' },
    27: { C: 'IDENTITY z NO CACHE' },
    28: { B: 'SELECT ostatniego zamówienia przed INSERT', C: 'Dłuższy limit czasu żądania' },
    29: { C: '409 i prośbę o kontakt' },
    30: { A: 'Nic, jeśli oba są na jednym połączeniu', C: 'SELECT zablokuje całą tabelę' },
    32: { A: '„E-mail jest zajęty”', B: '„Baza nie działa”' },
    33: { A: 'Wyjątek straci numer wiersza', C: 'Transakcja zatwierdzi się sama', D: 'SQLException pojawia się tylko przy UNIQUE' },
    34: { A: 'Po samym kodzie SQLState', C: 'Nie da się, trzeba zapytać o oba', D: 'Zawsze zawodzi pierwszy z tabeli' },
    35: { A: 'Nic, błąd cofa wszystko' },
    36: { A: 'Żeby nie robić JOIN', B: 'Bo klucz obcy tego wymaga', D: 'Żeby szybciej liczyć sumę' },
    37: { A: 'W przeglądarce, tam jest koszyk', B: 'W ukrytym polu formularza', C: 'W żądaniu, po sprawdzeniu typu' },
    38: { B: 'Gdy tabela jest bardzo duża', C: 'Gdy ludzie dyktują numer przez telefon', D: 'Gdy numery mają być kolejne' },
    39: { B: 'Powtarza się przy dużym ruchu', C: 'Wymaga sekwencji w bazie' },
    40: { B: 'Adres przestanie działać po usunięciu', C: 'Numer zdradza hasło klienta', D: 'Numery skończą się po 9999' },
    41: { A: 'Po zmianie nazwy tabeli', B: 'Po dodaniu indeksu' },
    42: { B: 'Z przeglądarki klienta', C: 'Z nagłówka żądania', D: 'Z zegara każdego serwera osobno' },
    43: { A: 'Przerwać i nic nie mówić', D: 'Wstawić NULL w złe pola' },
    44: { B: 'commit() po błędzie', C: 'Dłuższy limit czasu' },
    45: { A: 'Wyższy poziom izolacji', C: 'Jedna wielka transakcja', D: 'Większa pula połączeń' },
    46: { B: 'INSERT z IDENTITY', C: 'INSERT w osobnej transakcji', D: 'INSERT po wcześniejszym SELECT' },
    47: { A: 'Usuwa stary wiersz i dodaje nowy', C: 'Zmienia e-mail na inny' },
    49: { A: 'Tyle samo, indeksy służą do odczytu', B: 'Tyle samo, indeksy powstają w nocy', C: 'Mniej, bo indeks przyspiesza' },
    50: { A: 'W każdym SELECT przez COALESCE', C: 'W każdym INSERT z osobna' },
    51: { A: 'Zapisać, bo JSON był poprawny', B: 'Zapisać i sprawdzić przy logowaniu', D: 'Odrzucić tylko nieznane role' },
    52: { A: 'Bo rekord nie może mieć pola null', C: 'Żeby JPA rozpoznało encję', D: 'Bo numer musi być polem prywatnym' },
    53: { A: 'Już przy new', C: 'Dopiero po commit()', D: 'Przy pierwszym SELECT z tabeli' },
    54: { A: 'Bo JDBC nie zna paczek dla INSERT', B: 'Bo paczki wymagają autocommit' },
    55: { A: 'Pięćdziesiąt wierszy w jednym INSERT', B: 'Numery bez dziur' },
    56: { C: 'Dodaj dwa i połącz je w nocy' },
    57: { A: 'Sam tag', C: 'Sam artykuł' },
    58: { A: 'Porównywać je w przeglądarce', C: 'Dodać drugi UNIQUE na tej kolumnie', D: 'Zmienić typ kolumny na CHAR' },
    59: { A: 'Hasło, tabela jest chroniona', B: 'Skrót MD5 bez soli' },
    60: { A: 'Rozmiar puli', B: 'Czy numer jest kolejny', D: 'Czy INSERT miał listę kolumn' },
    61: { A: 'Nic, commit() zawsze się uda', B: 'Transakcja zatwierdzi się za wcześnie', C: 'Klient dostanie dwa zamówienia' },
    62: { A: 'W osobnej transakcji po zmianie', B: 'Przed zmianą, z własnym commit()', C: 'Tylko w pliku logu' },
    63: { A: 'SELECT COUNT(*) tuż przed INSERT', B: 'Sprawdzenie w przeglądarce', D: 'UNIQUE na nazwie kursu' },
    64: { B: 'Zakłada indeks na sztukach', C: 'Zaokrągla wynik do zera', D: 'Rzuca wyjątek, gdy brakuje towaru' },
    65: { A: 'Nie, dane są już sprawdzone', B: 'Nie, CHECK tylko spowalnia', C: 'Tylko gdy nie ma testów' },
    66: { A: 'Dwa pozostałe są w innych tabelach', C: 'executeUpdate() łączy błędy w jeden', D: 'Pozostałe wyjdą po commit()' },
    67: { A: 'Nigdy, zawsze jest 1 lub wyjątek', D: 'Przy wyłączonym autocommit' },
    69: { A: '65 tysięcy', C: 'Miliard', D: 'Bez ograniczeń, typ sam urośnie' },
    70: { A: 'Nic, Java zamieni typ', B: 'Odczyt odda pierwsze cyfry' },
    71: { A: 'Wyłączyć IDENTITY na zawsze', C: 'Usunąć najstarsze wiersze', D: 'Wywołać COMMIT dwa razy' },
    72: { D: 'Zapisać nową cenę w zamówieniach' },
    73: { A: 'Test nie wywołał next()', B: 'H2 nie pozwala na dwa uruchomienia', D: 'INSERT wymaga innej kolejności kolumn' },
    74: { B: 'IDENTITY zaczyna od zera', C: 'getInt nie odczyta numeru', D: 'Numer pojawia się dopiero po commit()' },
    75: { B: '200 i liczbę dodanych wierszy', C: '204 bez treści', D: '302 i stronę główną' },
    76: { A: '500 Internal Server Error', B: '200 z pustą treścią', C: '404 Not Found' },
    78: { A: 'Analiza tekstu SQL', C: 'Długie nazwy kolumn', D: 'Tworzenie obiektów w Javie' },
    79: { C: 'Dodaje wiersz i czeka na commit' },
    80: { A: 'Pusty tekst, bo tak przyszło', B: 'Tekst „brak”', D: 'Zero, żeby pole nie było puste' },
    81: { B: 'Jedna, drugi NULL to powtórka', C: 'Żadna, UNIQUE wyklucza NULL', D: 'Dowolnie wiele, ale tylko w SQL Server' },
    82: { A: 'Warunkiem NOT NULL w klientach', B: 'Osobną transakcją', D: 'Kopią klienta w Javie' },
    83: { A: 'Liczby kolumn', C: 'Wyjątku przy powtórce', D: 'Informacji o autocommit' },
    84: { A: 'Brak indeksu na kolumnie', B: 'Zbyt mały setFetchSize', C: 'Brak RETURN_GENERATED_KEYS' },
    85: { A: 'Dodaje, bo nie widzi pierwszej', D: 'Cofa pierwszą transakcję' },
    86: { A: '10 000 wątków z pulą', D: 'Jeden Statement ze sklejonym tekstem na wiersz' },
    87: { A: 'Baza, przy typie VARCHAR', B: 'Sterownik, przy setString' },
    88: { A: 'Licznik zostanie, dane znikną', B: 'Oba zapiszą się do pliku', C: 'Licznik przejdzie do następnej bazy' },
    91: { A: 'Dodawanie, które zawsze się udaje', B: 'Dodawanie w jednej transakcji', D: 'Dodawanie bez podawania numeru' },
    94: { A: 'Nic, licznik rośnie o jeden', B: 'Brakuje RETURN_GENERATED_KEYS w pozycji', C: 'Numer powinien być tekstem' },
    95: { A: 'Odrzucić każdy komentarz ze znakiem <', C: 'Podwoić apostrofy', D: 'Zapisać już zamieniony na encje' },
    96: { B: 'Dla szybszego sprawdzania', D: 'Żeby dało się je wyłączyć na chwilę' },
    97: { B: 'Kluczem obcym w pozycjach', D: 'NOT NULL na numerze zamówienia' },
    98: { A: 'Zawsze w jednej transakcji', C: 'W sklepie o małym ruchu', D: 'Gdy kolumna ma UNIQUE' },
    99: { C: 'Zapis wszystkiego, potem usuwanie złych' },
    100: { A: 'Numer weź z MAX(nr) zaraz po dodaniu', D: 'Każdy wiersz zatwierdzaj osobno' },
  },
  w: {
    1: 'To liczba dodanych wierszy, a nie nadany numer. Przy pierwszym wierszu obie wynoszą 1 i pomyłka się chowa. O numer prosi się osobno, przez getGeneratedKeys().',
    2: 'To zapis ze standardu SQL. MySQL ma AUTO_INCREMENT, a stary PostgreSQL SERIAL. Samo PRIMARY KEY tylko pilnuje powtórek: numer musiałbyś podać sam.',
    3: 'Bez tego sterownik zwykle oddaje pustą listę kluczy, bez błędu. Flaga idzie do prepareStatement, a przy zwykłym Statement do executeUpdate.',
    4: 'Zwraca ResultSet, bo wierszy mogło być kilka. executeUpdate() i getUpdateCount() oddają liczbę dodanych, która przy pierwszym wierszu przypadkiem równa się numerowi.',
    5: 'Kursor stoi przed pierwszym kluczem, także gdy jest tylko jeden. false znaczy, że kluczy nie ma. Bez sprawdzenia dostaniesz niejasny wyjątek dopiero przy getInt.',
    6: 'Np. pozycje zamówienia wskazują numer zamówienia. O tym, że INSERT się udał, wiesz już z liczby 1 albo z braku wyjątku.',
    7: 'Licznik idzie tylko do przodu. Dzięki temu stary numer nigdy nie wskaże nowej rzeczy, np. link do usuniętego zamówienia nie otworzy cudzego.',
    8: 'Dlatego sprawdzaj next(). Tu i tak znasz numer, bo sam go nadałeś. W H2 tabela bez klucza nie oddała nic, a z kluczem głównym oddała podaną wartość.',
    9: 'Pewniejsze w PostgreSQL, który inaczej oddaje wszystkie kolumny wiersza. H2 dorzuca z kolei kolumny z wartością domyślną. Wtedy getInt(1) mógłby trafić w inną kolumnę.',
    10: 'Każdy następny potrzebuje numeru poprzedniego. Całość w jednej transakcji. Sama transakcja kolejności nie zwalnia: klucz obcy zwykle sprawdza się od razu przy INSERT.',
    11: 'Pierwszy wiersz dostał 1, a drugi 2. Numery nadaje baza, po jednym na wiersz. Drukowany jest tylko numer Olka, bo o to pyta if.',
    12: 'Zabrakło RETURN_GENERATED_KEYS, więc lista kluczy jest pusta. Wiersz został dodany i ma numer, tylko sterownik o niego nie zapytał.',
    13: 'Pominięta kolumna dostaje wartość z DEFAULT. Błąd byłby wtedy, gdyby kolumna miała NOT NULL i żadnej wartości domyślnej.',
    14: 'NULL podany wprost to też wartość, więc DEFAULT nie działa. Pomoże NOT NULL w tabeli. Tak psuje się zapis z setNull albo z pustego pola formularza.',
    15: 'GENERATED ALWAYS nie przyjmuje własnych numerów. Pozwala na to BY DEFAULT. Ta surowość chroni: ręcznie wpisany numer zderzyłby się kiedyś z licznikiem.',
    16: 'UNIQUE pilnuje, by e-mail się nie powtórzył. Kod to 23505. Zastąpienie starego wiersza wymaga osobnego polecenia, np. MERGE, a samo z siebie się nie zdarza.',
    17: 'Nieudany INSERT też zużył numer: Olek dostał 3, a dwójka przepadła. Dziury w numeracji są normalne, bo licznika nikt nie cofa.',
    18: 'INSERT … SELECT dodaje tyle wierszy, ile zwróci zapytanie. VALUES nie jest potrzebne, bo wartości daje SELECT. Dane nie przechodzą przez Javę.',
    19: 'Taki e-mail już jest, więc SELECT nie dał wiersza i nic nie dodano. Błędu też nie ma. Przy dwóch osobach naraz i tak potrzebny jest UNIQUE.',
    20: 'Bez listy kolumn trzeba podać wartości dla wszystkich. Pisz INSERT INTO konta (id, email). Z listą samego id brakujące pole byłoby puste.',
    21: 'Klucz obcy wymaga istniejącego konta. H2 podaje tu kod 23506. PostgreSQL ma na to 23503, więc w kodzie sprawdzaj raczej początek 23.',
    22: 'rollback() cofnął trzeci wiersz, a dwa wcześniejsze były już zapisane. Gdyby kolumna miała IDENTITY, numer też by przepadł.',
    23: 'Każdy dodany wiersz ma własny klucz, więc czytasz je w pętli. Samo if odczytałoby tylko pierwszy. executeUpdate() oddało tu 3.',
    24: 'Kolumna ma VARCHAR(9), a imię 10 liter. Sprawdź długość wcześniej i powiedz o limicie. Ucinanie po cichu byłoby gorsze, bo zgubiłoby dane.',
    25: 'getGeneratedKeys() dotyczy tylko Twojego polecenia. MAX działa w każdym teście z jedną osobą i dlatego ten błąd wychodzi dopiero przy ruchu.',
    26: 'IDENTITY obiecuje różne numery, a nie kolejne. Zatwierdzonego wiersza baza nie gubi. Licznik nie wraca, żeby inni nie musieli czekać na koniec transakcji.',
    27: 'rollback() cofa też licznik. Ceną jest kolejka przy wystawianiu: następny czeka, aż poprzedni skończy. NO CACHE zmniejsza dziury, ale cofniętej transakcji nie uratuje.',
    28: 'Wyszarzenie pomaga ludziom, ale nie chroni przed ponowieniem przez sieć. SELECT przed zapisem przegra wyścig, gdy oba żądania przyjdą naraz.',
    29: 'Z punktu widzenia klienta wszystko się udało, i to tylko raz. Błąd skłoniłby go do trzeciej próby, a przecież zamówienie już jest.',
    30: 'Sprawdzenie może zostać dla wygody, ale pilnować musi UNIQUE. W naszej próbie dwa wątki tak właśnie dodały ten sam adres dwa razy.',
    31: 'Rodzina 23 to złamane zasady tabeli, a 23505 dotyczy UNIQUE i klucza głównego. 22001 to za długi tekst, 42S02 brak tabeli, a 08001 brak połączenia.',
    32: 'Kolumna NOT NULL nie dostała wartości. W komunikacie wyjątku jest jej nazwa, więc możesz wskazać pole. Zajęty e-mail to 23505.',
    33: 'Sprawdź kod 23505, a resztę wyrzuć dalej. Inaczej klient przez godzinę wymyśla nowe adresy, a nikt nie wie, że padła baza.',
    34: 'Dlatego nadawaj nazwy: CONSTRAINT konta_email_uq UNIQUE (email). Kod 23505 jest dla obu ten sam. H2 wypisuje nazwę wielkimi literami i z dopiskiem, więc szukaj fragmentu.',
    35: 'Połowa danych jest gorsza niż ich brak, bo wygląda poprawnie. Błąd cofa tylko swoje polecenie, a wcześniejsze zdążyły się już same zatwierdzić.',
    36: 'To migawka z chwili zakupu. Tak samo robi się z adresem dostawy. Bez niej zmiana cennika zmieniłaby kwoty na starych zamówieniach.',
    37: 'Dane z przeglądarki można podmienić i kupić rower za złotówkę. Poprawny typ nic nie znaczy: 1.00 to też liczba. Klient wysyła tylko numer produktu i ilość.',
    38: 'Budujesz całe powiązane drzewo w pamięci i zapisujesz je naraz. Do dyktowania 36 znaków się nie nadaje, a kolejności nie obiecuje.',
    39: 'UUID w wersji 7 rośnie z czasem i to łagodzi. Losowy trafia za każdym razem w inne miejsce indeksu. Powtórka jest za to praktycznie niemożliwa.',
    40: 'I tak sprawdzaj uprawnienia. UUID tylko utrudnia zgadywanie. Dwa zamówienia złożone w odstępie tygodnia zdradzą też konkurencji, ile sprzedajesz.',
    41: 'Lista kolumn chroni też przed zamianą miejsc. Baza dopasowuje wartości po kolei, więc po dodaniu kolumny liczba przestaje się zgadzać.',
    42: 'Jeden zegar dla wszystkich. Zegary serwerów potrafią różnić się o sekundy, a wtedy kolejność zdarzeń się miesza. Aplikacja z Clock wygrywa za to w testach.',
    43: '„Wszystko albo nic” lub „dobre wchodzą”. Najgorsze jest milczenie: dostawca myśli, że poszło 1000 wierszy, a w sklepie brakuje trzech produktów.',
    44: 'Cofasz się do punktu, a dobra część transakcji zostaje. commit() po błędzie w PostgreSQL kończy się cofnięciem całości. H2 pozwala iść dalej, więc test tego nie pokaże.',
    45: 'Po awarii ruszasz od ostatniej zapisanej porcji. Postęp zapisz w tej samej transakcji co dane, inaczej jedna porcja mogłaby wejść dwa razy.',
    46: 'Wynik jest ten sam, ile razy go nie uruchomisz. INSERT z IDENTITY doda za każdym razem nowy wiersz z nowym numerem, więc duplikatu baza nie zauważy.',
    47: 'executeUpdate() zwróci wtedy 0, więc wiesz, że nic nie dodano. Stary wiersz zostaje bez zmian. Do poprawienia go służy DO UPDATE.',
    48: 'Numer istniejącego wiersza odczytaj osobnym SELECT. Klucze dotyczą wierszy dodanych, a tu nie dodano żadnego. Bez sprawdzenia next() dostałbyś wyjątek.',
    49: 'Dlatego nie dodawaj indeksów na zapas. Dziewięć zapisów zamiast jednego i to od razu, w tej samej transakcji. Indeks przyspiesza szukanie, a nie dopisywanie.',
    50: 'Jedno źródło prawdy, więc nie ma dwóch różnych „domyślnych”. Przy ustalaniu w każdym INSERT z osobna ktoś w końcu wpisze „active” zamiast „aktywne”.',
    51: 'Rolę nadaje serwer. Osobny typ NewAccount bez tego pola rozwiązuje sprawę: nieznane pole nie ma dokąd trafić. „admin” to znana rola, więc sama lista ról nie pomoże.',
    52: 'Nie trzeba udawać numeru zerem ani nullem. Metoda, która chce Order, nie przyjmie niezapisanego zamówienia, a pilnuje tego kompilator.',
    53: 'Hibernate czyta go tak jak Ty, przez wygenerowane klucze. Na commit() czekać nie musi. Skutek uboczny: persist() wysyła INSERT od razu.',
    54: 'Z sekwencją pobiera numery blokami i paczki działają. Przy IDENTITY numer powstaje dopiero w trakcie INSERT, więc nie ma jak wysłać kilku naraz i czekać.',
    55: 'Aplikacja rozdaje numery z bloku sama. Nieużyte przepadają i to jest w porządku. Dziur będzie więc nawet więcej, za to podróży do bazy 50 razy mniej.',
    56: 'Przegrana osoba dostaje numer tego samego tagu. Bez UNIQUE powstałyby dwa tagi „java” i artykuły rozdzieliłyby się między nie.',
    57: 'Para pilnuje, by to samo powiązanie nie powstało dwa razy. Sam tag jako klucz pozwoliłby użyć go tylko w jednym artykule.',
    58: 'Jedna metoda normalize() użyta w obu miejscach. W bazie można dodać UNIQUE na LOWER(email). Zwykły UNIQUE nie pomoże, bo dla niego to dwa różne teksty.',
    59: 'Skrótu nie da się odwrócić, nawet gdy baza wycieknie. MD5 jest zbyt szybki: karta graficzna sprawdza miliardy prób na sekundę, a bez soli te same hasła wyglądają tak samo.',
    60: 'Kopia do odczytu dostaje zmiany chwilę później. Brak commit() widać podobnie: zapis widzi tylko połączenie, które go zrobiło.',
    61: 'Wysyłaj po zatwierdzeniu, najlepiej z tabeli wiadomości do wysłania. commit() też może się nie udać, np. gdy zerwie się sieć, a wysłanego e-maila nie cofniesz.',
    62: 'Albo są oba wiersze, albo żaden. Dziennik nie kłamie wtedy nawet po awarii. Osobna transakcja mogłaby nie zdążyć się zapisać.',
    63: 'Np. SELECT … FOR UPDATE na wierszu kursu, potem liczenie i INSERT. Samo COUNT(*) da obu osobom tę samą odpowiedź „jedno wolne”.',
    64: 'Zero zmienionych wierszy znaczy „nie ma tyle”. Cofnij zamówienie. Wyjątku nie będzie, więc bez sprawdzenia liczby sprzedasz coś, czego nie masz.',
    65: 'Java daje ładny komunikat, a baza pewność. Zapomniany skrypt albo ręczna poprawka w konsoli ominą kod, ale nie ominą CHECK.',
    66: 'Dlatego sprawdź wszystko w Javie i zbierz listę. Inaczej klient poprawia pole, wysyła, dostaje drugi błąd, i tak trzy razy.',
    67: 'Zwykły INSERT VALUES albo doda wiersz, albo rzuci wyjątek. Powtórzony klucz to właśnie wyjątek, a nie zero. Zero daje też ON CONFLICT DO NOTHING.',
    68: 'Dane w ogóle nie opuszczają bazy, więc odpada podróż w obie strony. Nawet w H2 bez sieci 20 000 wierszy skopiowało się w 49 ms, a pętla z Javy trwała 180 ms.',
    69: 'Dziury też zużywają zakres. Dla dużych tabel wybierz BIGINT i long w Javie. Po dojściu do końca następny INSERT po prostu się nie uda.',
    70: 'Czytaj getLong(). Zwykle wychodzi to dopiero po latach, gdy nikt już nie pamięta tego kodu. Numerów od początku baza rozdawać nie zacznie.',
    71: 'RESTART WITH. Inaczej pierwszy nowy INSERT trafi na zajęty numer: w naszej próbie skończyło się to kodem 23505. Licznik nie wie o numerach wpisanych ręcznie.',
    72: 'Dalej wiesz, ile kosztował produkt w dniu zakupu. Zmiana w miejscu zaciera ślad i nie da się wyjaśnić klientowi, skąd wzięła się kwota.',
    73: 'Cofaj transakcję po teście albo zaczynaj od świeżej bazy. Pierwsze uruchomienie było zielone, bo tabela była pusta, a teraz UNIQUE robi swoje.',
    74: 'Porównuj dane wiersza, a numer bierz z odpowiedzi. Wystarczy inny test uruchomiony wcześniej albo cofnięta transakcja i numer będzie wyższy.',
    75: 'Nagłówek Location: /zamowienia/57. Numer masz z getGeneratedKeys(). Bez niego klient musiałby szukać własnego zamówienia na liście.',
    76: 'To nie awaria serwera, tylko konflikt z istniejącymi danymi. Przy 500 programista szukałby błędu u siebie, a klient próbowałby jeszcze raz.',
    77: 'Powiązane zapisy rób na jednym połączeniu. Transakcja należy do rozmowy z bazą, a nie do programu ani do chwili wysłania.',
    78: 'Baza musi mieć pewność, że dane przetrwają brak prądu, i czeka na dysk. Jedna transakcja na porcję, np. 1000 wierszy, potrafi przyspieszyć wielokrotnie.',
    79: 'Uruchom przez executeQuery(), bo przychodzą wiersze. Sterownik używa tego też dla kluczy. Możesz poprosić o numer i datę naraz, bez drugiego zapytania.',
    80: 'Jeden sposób zapisu braku. Przy UNIQUE dwa puste teksty by się zderzyły, a sprawdziliśmy w H2, że dwa NULL przechodzą. „brak” wyglądałoby jak numer telefonu.',
    81: 'NULL nie jest równy innemu NULL, więc to nie powtórka. SQL Server jest wyjątkiem i dopuszcza jeden. Jeśli telefon jest wymagany, dodaj NOT NULL.',
    82: 'Baza odmówi usunięcia, dopóki coś na klienta wskazuje. NOT NULL mówi tylko o wypełnionym polu. Często lepiej oznaczyć klienta jako nieaktywnego.',
    83: 'Oddaj numer albo cały zapisany obiekt. Bez tego wołający zapyta o MAX(nr) i wróci cały błąd z tej lekcji. Powtórkę zgłosi wyjątek, także przy void.',
    84: 'Ktoś trzyma otwartą transakcję, np. z tym samym kluczem UNIQUE. INSERT czeka, bo nie wie, czy tamten wiersz zostanie. Brak indeksu spowalnia szukanie, a nie dodawanie.',
    85: 'Commit pierwszej da jej 23505, a rollback pozwoli dodać. Sprawdziliśmy w H2: druga czekała pół sekundy, dokładnie tyle, ile trwała pierwsza.',
    86: 'Mniej podróży i mniej zapisów na dysk. Tysiące wątków utknęłyby w kolejce do puli, a zatwierdzanie po wierszu czeka na dysk 10 000 razy.',
    87: 'strip() w jednym miejscu, najlepiej w konstruktorze typu z danymi. Baza i sterownik przekazują tekst dokładnie taki, jaki dostały, razem ze spacjami.',
    88: 'Dlatego testy na świeżej bazie widzą zawsze te same numery. Licznik jest częścią bazy. Przy wspólnej bazie dla kilku testów już tak nie będzie.',
    89: 'Dodaj, czemu MAX jest groźny przy wielu osobach naraz. Plus za sprawdzenie next() i za zapis z nazwą kolumny, który jest pewniejszy.',
    90: 'Sprawdzenie w kodzie poprawia wygodę, ale nie wygra z wyścigiem. Nocne sprzątanie nie wie, który z dwóch wierszy jest właściwy.',
    91: 'Klucz żądania, MERGE albo ON CONFLICT. Transakcja sama tego nie da: dwie poprawne transakcje dodadzą dwa wiersze. Powtórki zdarzają się po każdej zerwanej odpowiedzi.',
    92: 'Licznik działa poza transakcją, żeby nikt na nikogo nie czekał. W naszej próbie po rollback() następny wiersz dostał o jeden dalszy numer.',
    93: 'Zatwierdzenie jest jedno i na końcu, więc błąd przy pozycji cofnie całość. Pozycje przed zamówieniem odrzuciłby klucz obcy, bo nie ma jeszcze na co wskazać.',
    94: 'Numer nadaje baza. Zgadywanie działa do pierwszej dziury albo drugiej osoby. Potem pozycja trafi do cudzego zamówienia i nikt nie dostanie błędu.',
    95: 'W bazie trzymaj to, co wpisano. Encje HTML dodaj na stronie. Zamienione przy zapisie pokazałyby się jako śmieci w e-mailu, w CSV i w aplikacji.',
    96: 'Automatyczna nazwa CONSTRAINT_5A nic nie mówi i bywa inna w każdej bazie. Z własną program pokaże właściwy komunikat, a migracja znajdzie, co usunąć.',
    97: 'Zwykły CHECK widzi tylko jeden wiersz, więc tego nie sprawdzi. Klucz obcy pilnuje odwrotnej strony: pozycja nie powstanie bez zamówienia.',
    98: 'W zwykłej pracy dwie osoby dostałyby ten sam numer, bo żadna nie widzi niezatwierdzonego wiersza drugiej. UNIQUE zamieni to tylko w błąd dla jednej z nich.',
    99: 'Raport mówi, ile dodano, ile odrzucono i dlaczego. Sprawdzenie przed zapisem pozwala pokazać wszystkie złe linie naraz, a nie po jednej.',
    100: 'Te trzy rzeczy wystarczą, żeby dwie osoby naraz nie zepsuły danych. Wcześniejsze sprawdzanie i MAX(nr) mają tę samą wadę: chwilę, w której wchodzi ktoś inny.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: skąd dziura w numerach', t: 'Dodajemy zamówienia z dwóch połączeń, raz coś cofamy, raz łamiemy regułę. Po drodze czytamy numery na dwa sposoby.\n\n1. **Ala dostaje numer 1**, odczytany z własnego polecenia.\n2. **Olek dodaje swoje** z drugiego połączenia i dostaje 2.\n3. **`MAX(nr)` pytane przez Alę** mówi 2. To numer Olka. Klucz z `getGeneratedKeys()` nadal mówi 1.\n4. **Cofnięta transakcja** zużyła numer 3.\n5. **Złamana reguła** zużyła numer 4: licznik ruszył, zanim baza sprawdziła wartość.\n6. **Następne zamówienie** ma numer 5. Dziury po 3 i 4 zostają na zawsze i to jest w porządku.\n\nJeśli przepisy wymagają numerów bez dziur, jak przy fakturach, nie używaj do tego kolumny `IDENTITY`. Zrób osobny licznik w tabeli i zmieniaj go w tej samej transakcji.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:numery";

static int dodaj(Connection c, String klient) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("INSERT INTO zamowienia (klient) VALUES (?)",
            Statement.RETURN_GENERATED_KEYS)) {
        p.setString(1, klient);
        p.executeUpdate();
        try (ResultSet klucze = p.getGeneratedKeys()) {
            if (!klucze.next()) throw new SQLException("baza nie oddała numeru");
            return klucze.getInt(1);
        }
    }
}

static int max(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT MAX(nr) FROM zamowienia")) {
        r.next();
        return r.getInt(1);
    }
}

try (Connection ala = DriverManager.getConnection(ADRES); Connection olek = DriverManager.getConnection(ADRES)) {
    try (Statement s = ala.createStatement()) {
        s.execute("CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(10) NOT NULL)");
    }
    int alicji = dodaj(ala, "Ala");
    int olka = dodaj(olek, "Olek");
    System.out.println("Ala: " + alicji + ", Olek: " + olka + ", MAX pytane przez Alę: " + max(ala));

    olek.setAutoCommit(false);
    System.out.println("cofnięte: " + dodaj(olek, "Olek"));
    olek.rollback();
    olek.setAutoCommit(true);
    try {
        dodaj(olek, null);
    } catch (SQLException e) {
        System.out.println("złamana reguła: " + e.getSQLState());
    }
    System.out.println("następne: " + dodaj(ala, "Ala"));
}
// Ala: 1, Olek: 2, MAX pytane przez Alę: 2
// cofnięte: 3
// złamana reguła: 23502
// następne: 5`,
    grafika: { plik: 't-skad-numer', svg: ['tabele', { title: 'Skąd wziąć numer?', alt: 'Tabela czterech sposobów. MAX po dodaniu może oddać cudzy numer. getGeneratedKeys oddaje własny. UUID z Javy znasz przed zapisem. Licznik w tabeli daje numery bez dziur, ale ustawia zapisujących w kolejce.', note: 'Dziury w numerach są normalne. Cudzy numer to błąd.', tables: [{ name: 'Cztery sposoby', cols: ['sposób', 'dwie osoby naraz', 'dziury', 'kiedy'], rows: [['SELECT MAX(nr)', 'cudzy numer', 'tak', 'nigdy'], ['getGeneratedKeys()', 'dobrze', 'tak', 'prawie zawsze'], ['UUID z Javy', 'dobrze', 'nie dotyczy', 'numer potrzebny wcześniej'], ['licznik w tabeli', 'czekają na siebie', 'nie', 'faktury']], cell: { '0,1': 'no', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '0,3': 'no', '1,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: jedna paczka mimo trzech kliknięć', t: 'Łączymy całą lekcję: numer od bazy, pozycje w jednej transakcji i ochrona przed powtórką. Trzy identyczne żądania przychodzą naraz.\n\n1. **Klucz żądania** powstał raz, przy otwarciu formularza. Wszystkie trzy kliknięcia niosą ten sam.\n2. **Pierwsza transakcja** zapisuje zamówienie i pozycje. Dwie pozostałe czekają na jej koniec, bo baza jeszcze nie wie, czy klucz zostanie.\n3. **Po zatwierdzeniu** dostają kod 23505. Dla nas to dobra wiadomość: „już zrobione”. Cofamy i odczytujemy numer.\n4. **Każda osoba widzi ten sam numer.** Nikt nie dostał błędu, choć wysłano trzy żądania.\n5. **Zła pozycja** w drugim zamówieniu cofa wszystko. Nie zostaje nagłówek bez towaru.\n6. **Nazwa reguły** odróżnia powtórkę od innych zdublowanych wartości.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:paczka;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=20000";

record Pozycja(String produkt, int sztuk) { }

static int wstaw(Connection c, String sql, Object... wartosci) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
        for (int i = 0; i < wartosci.length; i++) p.setObject(i + 1, wartosci[i]);
        p.executeUpdate();
        try (ResultSet klucze = p.getGeneratedKeys()) { return klucze.next() ? klucze.getInt(1) : 0; }
    }
}

static int znajdz(Connection c, UUID klucz) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("SELECT nr FROM zamowienia WHERE klucz = ?")) {
        p.setObject(1, klucz);
        try (ResultSet r = p.executeQuery()) {
            if (!r.next()) throw new SQLException("klucz zajęty, a zamówienia nie ma");
            return r.getInt(1);
        }
    }
}

static int zamow(UUID klucz, String klient, List<Pozycja> pozycje) throws SQLException {
    try (Connection c = DriverManager.getConnection(ADRES)) {
        c.setAutoCommit(false);
        try {
            int nr = wstaw(c, "INSERT INTO zamowienia (klient, klucz) VALUES (?, ?)", klient, klucz);
            for (Pozycja p : pozycje) wstaw(c, "INSERT INTO pozycje VALUES (?, ?, ?)", nr, p.produkt(), p.sztuk());
            c.commit();
            return nr;
        } catch (SQLException e) {
            c.rollback();
            boolean powtorka = "23505".equals(e.getSQLState())
                    && e.getMessage().toUpperCase(Locale.ROOT).contains("UQ_KLUCZ");
            if (powtorka) return znajdz(c, klucz);            // to samo zamówienie, ten sam numer
            throw e;
        }
    }
}

static int policz(Connection c, String tabela) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM " + tabela)) {
        r.next();
        return r.getInt(1);
    }
}

try (Connection c = DriverManager.getConnection(ADRES); Statement s = c.createStatement()) {
    s.execute("""
            CREATE TABLE zamowienia (nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, klient VARCHAR(20) NOT NULL,
                                     klucz UUID NOT NULL, CONSTRAINT uq_klucz UNIQUE (klucz))""");
    s.execute("CREATE TABLE pozycje (nr INT REFERENCES zamowienia (nr), produkt VARCHAR(20), sztuk INT CHECK (sztuk > 0))");

    UUID klucz = UUID.randomUUID();
    List<Pozycja> koszyk = List.of(new Pozycja("rower", 1), new Pozycja("dzwonek", 2));
    Set<Integer> numery = new TreeSet<>();
    try (ExecutorService pula = Executors.newFixedThreadPool(3)) {
        Callable<Integer> klikniecie = () -> zamow(klucz, "Ala", koszyk);
        for (Future<Integer> f : pula.invokeAll(Collections.nCopies(3, klikniecie))) numery.add(f.get());
    }
    System.out.println("różne numery po trzech kliknięciach: " + numery.size());
    System.out.println("zamówienia " + policz(c, "zamowienia") + ", pozycje " + policz(c, "pozycje"));

    try {
        zamow(UUID.randomUUID(), "Olek", List.of(new Pozycja("lampka", 1), new Pozycja("pompka", -1)));
    } catch (SQLException e) {
        System.out.println("zła pozycja: " + e.getSQLState());
    }
    System.out.println("zamówienia " + policz(c, "zamowienia") + ", pozycje " + policz(c, "pozycje"));
}
// różne numery po trzech kliknięciach: 1
// zamówienia 1, pozycje 2
// zła pozycja: 23513
// zamówienia 1, pozycje 2` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Pozycje trafiają do cudzego zamówienia.** Numer pochodzi z `MAX`.\n- **`Column count does not match`.** `INSERT` bez listy kolumn po zmianie tabeli.\n- **`getGeneratedKeys()` jest puste.** Zabrakło `RETURN_GENERATED_KEYS`.\n- **`getInt(1)` oddaje dziwną liczbę.** PostgreSQL zwraca wszystkie kolumny wiersza. Poproś o konkretną: `new String[]{"nr"}`.\n- **23505 na kluczu głównym zaraz po przenosinach.** Licznik został na 1. Przestaw go na `MAX + 1`.\n- **Data utworzenia jest pusta mimo `DEFAULT`.** Program wpisuje `NULL` wprost.\n- **Zamówienie bez pozycji.** Nie było wspólnej transakcji.\n- **Dwie paczki.** Brakuje klucza żądania albo powstaje on przy każdym kliknięciu.' },
];
