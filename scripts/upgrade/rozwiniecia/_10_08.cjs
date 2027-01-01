// 10/08 Jeden do wielu w DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Jedno zamówienie ma kilka pozycji. W bazie to dwie tabele, a w Javie jeden obiekt z listą w środku. Nauczysz się składać taki obiekt i nie zadawać przy tym bazie setek pytań.\n\nPo tej lekcji będziesz umieć:\n\n- złożyć wiersze z `JOIN` w obiekty z listami,\n- pobrać pozycje wielu zamówień jednym zapytaniem,\n- rozpoznać i naprawić problem N+1,\n- zapisać i usunąć całość bez zostawiania połowy danych.' },
    2: { t: 'Zamówienie to rodzic, a pozycje to dzieci. Numer rodzica stoi w tabeli dzieci: `pozycje.nr` wskazuje na `zamowienia.nr`. To klucz obcy.\n\nW Javie jest odwrotnie: rodzic trzyma listę dzieci, `record Order(int number, String customer, List<Item> items)`.\n\nDAO tłumaczy jeden układ na drugi. Rodzic i dziecko mogą też być w tej samej tabeli: kategoria z kolumną `rodzic` wskazuje na inną kategorię i powstaje drzewo.' },
    3: { t: 'Paragon ma jeden nagłówek i wiele linii. Gdyby każda linia była na osobnej kartce, musiałaby mieć zapisany numer paragonu. Inaczej nikt by nie wiedział, do czego należy.\n\nNagłówek nie musi znać swoich linii. Żeby je znaleźć, przeglądasz kartki i wybierasz te z właściwym numerem. Dokładnie to robi baza, gdy szuka pozycji po kluczu obcym, a indeks na tym kluczu działa jak ułożenie kartek według numeru.' },
    4: { t: 'Baza oddaje płaskie wiersze. Rodzic pojawia się tyle razy, ile ma dzieci, a program składa z tego obiekty. Powtórzone są też wszystkie jego kolumny, więc długi opis zamówienia pojedzie przez sieć przy każdej pozycji:' },
    5: { t: 'Mapa pamięta, które zamówienie już powstało. Nowy obiekt tworzysz tylko przy pierwszym wierszu, a przy następnych dokładasz pozycję do istniejącego. `LinkedHashMap` zachowuje kolejność z bazy, a warunek na końcu pomija puste miejsce po `LEFT JOIN`. Bez tego warunku Ewa dostałaby pozycję bez nazwy i z ilością 0:' },
    6: { t: 'Dla jednego zamówienia to często najprostszy kod. Najpierw rodzic, potem jego dzieci. Brak zamówienia daje pusty `Optional`, a zamówienie bez pozycji obiekt z pustą listą. To dwie różne odpowiedzi i nie wolno ich mylić, bo na stronie znaczą „nie ma takiego zamówienia” i „zamówienie jest puste”:' },
    7: { t: 'Jedno zapytanie o listę i jeszcze po jednym na każdy element. Liczba pytań rośnie razem z danymi, choć kod się nie zmienia.\n\nNaprawa ma trzy kroki: zbierz numery rodziców, pobierz wszystkie dzieci przez `WHERE nr IN (…)`, rozdziel je mapą numer → lista. Zapytania są wtedy zawsze dwa. Przy trzech wierszach nikt tego nie zauważy:' },
    8: { t: 'Baza nie przyjmie pozycji do zamówienia, którego nie ma. Nie usunie też zamówienia, które ma pozycje, chyba że ustawisz kaskadę.\n\nZapis idzie więc od rodzica do dzieci, a usuwanie od dzieci do rodzica. Oba kroki w jednej transakcji. Pusty klucz obcy przechodzi jednak bez sprzeciwu, dlatego dla pozycji dodaj `NOT NULL`.' },
    9: { t: '- Zamówienie i pozycje, klient i adresy, wpis i komentarze.\n- Strona z listą: zamówienia i liczba pozycji, bez samych pozycji.\n- Dwie metody zamiast jednej: `findSummaries()` bez dzieci i `findWithItems()` z dziećmi. Wywołujący sam wybiera, ile pracy zrobi baza.\n- Hibernate: `@OneToMany` i najczęstszy kłopot z wydajnością, czyli N+1.\n- Rozmowa o pracę: „co to jest N+1?”.' },
    10: { t: '- Zapytanie w pętli po rodzicach.\n- Zwykły `JOIN` gubi rodziców bez dzieci. Użyj `LEFT JOIN`.\n- Warunek na dziecko w `WHERE` psuje `LEFT JOIN`. Daj go do `ON`.\n- `LIMIT 20` przy `JOIN` liczy wiersze, a nie zamówienia.\n- Dwie listy dzieci w jednym `JOIN`: 3 pozycje i 2 wpłaty dają 6 wierszy.\n- `SUM` kwoty rodzica po `JOIN`: ta sama kwota liczy się kilka razy.' },
    11: { t: '100 zamówień to 101 zapytań. Przy 5 ms na podróż to już pół sekundy, a każde z tych zapytań z osobna jest szybkie, więc w statystykach bazy nic nie wygląda źle. Dopiero log SQL pokaże to samo zdanie powtórzone sto razy:' },
    12: { t: 'Pozycje wszystkich zamówień naraz, a potem rozdzielenie w pamięci. O tym, co pokazać i w jakiej kolejności, decyduje lista zamówień. Mapa służy tylko do szukania dzieci. Gdy lista zamówień jest pusta, drugie zapytanie pomiń, bo `IN ()` to w wielu bazach błąd:' },
    13: { t: '- Jedno zamówienie ze szczegółami: dwa zapytania albo `JOIN`.\n- Strona z 20 zamówieniami i pozycjami: lista z `LIMIT` i jedno `IN`.\n- Tylko liczba lub suma: `GROUP BY`, bez pobierania dzieci.\n- Dwie różne listy dzieci: osobne zapytanie dla każdej.\n- Długa lista dzieci, np. zamówienia klienta: osobna metoda ze stronami, a nie pole w obiekcie.\n- Dzieci nie są potrzebne: nie pobieraj ich.' },
    14: { t: 'Klucz obcy stoi przy dziecku, a lista w obiekcie rodzica. `JOIN` powtarza rodzica, więc składaj wiersze mapą. Nie pytaj bazy w pętli: wystarczą jedno lub dwa zapytania. Rodzic bez dzieci ma pustą listę. Rodzica i dzieci zapisuj w jednej transakcji.' },
  },
  o: {
    1: { D: 'W osobnej tabeli z parami numerów' },
    3: { D: '[Anna, Olek, Ewa, null]' },
    6: { D: '[1, 1, 2]' },
    7: { C: '3' },
    16: { A: 'JOIN oddaje o jedną kolumnę za dużo', B: 'Pętla wychodzi o jeden element poza listę' },
    17: { D: 'Około 10 ms, bo baza pamięta wynik' },
    18: { B: 'Policzyć metody w klasie DAO', D: 'Zmierzyć czas na bazie testowej z trzema wierszami' },
    20: { C: 'Największy numer pozycji każdego zamówienia' },
    21: { D: 'Zamówienie i commit, a potem pozycje osobno' },
    22: { B: 'Kaskady na kluczu obcym', D: 'Trzech osobnych połączeń' },
    23: { D: 'Najpierw wyłączyć klucz obcy, a potem usunąć zamówienie' },
    24: { A: 'Zawsze, gdy tabela ma klucz obcy' },
    25: { A: 'Dodawanie nowych pozycji do zamówień' },
    26: { D: 'Po dacie zamówienia' },
    27: { D: 'Sama sortuje klucze rosnąco' },
    28: { B: 'Dokładnie tylu pozycji w każdym zamówieniu' },
    29: { D: 'Optional.empty()' },
    30: { B: 'Pusta lista zatrzyma pętlę na stronie', D: 'Nie da się już odczytać pozycji tego zamówienia' },
    31: { D: 'Pozycje zostaną, ale stracą numery' },
    33: { C: 'Po LEFT JOIN zero znaczy „brak rodzica”' },
    34: { D: 'Klucz obcy rodzica' },
    35: { B: 'Wysyła opis tylko w pierwszym wierszu', D: 'Odmawia wykonania, bo wynik jest za duży' },
    37: { A: 'Odczytać pozycje dwa razy i wziąć dłuższą listę', D: 'Czytać pozycje przed zamówieniem' },
    38: { D: 'Wziąć pierwsze 1000 numerów, a resztę pominąć' },
    39: { A: 'Wysłać IN () i obsłużyć wyjątek', D: 'Wysłać IN (NULL)' },
    40: { A: 'Jedno zapytanie z JOIN o wszystkie pozycje', B: 'Tylko zapytanie o zamówienia', C: 'Po dwa zapytania na każdą pozycję' },
    41: { D: 'Pozycja wskazuje na usunięte zamówienie' },
    42: { B: 'Indeks na kluczu obcym, wtedy pętla wystarczy', D: 'Zapamiętać wyniki pierwszego obrotu pętli' },
    43: { A: 'Liczba zapytań spadnie do dwóch', D: 'Transakcja obejmie wszystkie wątki naraz' },
    44: { C: 'Komentarz z numerem poziomu, bez powiązania' },
    45: { A: 'Sposób na jedno zapytanie o całe drzewo', D: 'Kaskada klucza obcego' },
    46: { D: 'Nic, klucz obcy nie pozwoli zapisać pętli' },
    47: { A: 'Ukryję pozycje w HTML, żeby ich nie było widać', B: 'Dodam indeks na nazwie towaru', D: 'Skrócę listę przez subList w Javie' },
    48: { A: 'Trzy parametry typu int zamiast boolean', B: 'Jeden napis z opcjami po przecinku' },
    49: { A: 'Controller, bo wie, co pokaże strona', D: 'Klasa Item, w metodzie statycznej' },
    50: { B: 'Pozycje przyjdą w jednej paczce z zamówieniem', C: 'Wynik głównego zapytania zostanie zapamiętany', D: 'Pozycje pojawią się na liście dwa razy' },
    51: { D: 'W tabeli klientów, razem z rabatem' },
    52: { B: 'GROUP BY przestanie działać dla tej tabeli', C: 'Klucz obcy nie pozwoli jej zmieniać' },
    53: { A: 'Klucz obcy zabrania dodawania po usunięciu', D: 'Zamówienie dostanie nowy numer' },
    54: { B: 'Czy 77 jest większe niż liczba pozycji', C: 'Czy pozycja ma niepustą nazwę', D: 'Nic, bo numer przyszedł z naszego własnego formularza' },
    55: { D: '204, bo nie ma treści' },
    56: { C: 'Brakującej kolumny w SELECT' },
    57: { A: 'Mierzyć czas: ma być krótszy niż sekunda', D: 'Sprawdzić, czy w kodzie nie ma słowa for' },
    59: { B: 'MAX(data) bez grupowania' },
    60: { A: 'Lista pozycji zmieni kolejność na alfabetyczną', B: 'Pozycje stracą numery', C: 'JSON nie obsługuje list w obiektach' },
    61: { A: 'Rekord nie może mieć pola typu List' , D: 'Rekordy z dwóch plików nie widzą się nawzajem' },
    62: { B: 'Wypisze się null w miejscu powiązania', D: 'Wypisze się tylko rodzic, bez dzieci' },
    63: { B: 'Tak, ale w kolejności od najnowszych', D: 'Tak, ale z Optional zamiast pustej listy' },
    64: { B: 'Zawsze dwa: domowy i firmowy, więc dwa pola', C: 'Jeden, a poprzednie w kolumnie z historią' },
    65: { A: 'Trzy kolumny zajmują trzy razy więcej miejsca niż trzy wiersze', C: 'Nazwa kolumny nie może kończyć się cyfrą', D: 'Pustych kolumn nie da się odczytać' },
    66: { C: 'Zbiór HashSet zamiast listy w Javie', D: 'ORDER BY po nazwie towaru' },
    67: { B: 'JOIN działa tylko dla dwóch tabel, a LEFT JOIN dla wielu' },
    69: { A: 'Podzielić obie sumy przez liczbę wierszy', D: 'Dodać LIMIT 1 do wpłat' },
    71: { A: '500 wątków, po jednym na pozycję', B: 'commit po każdej pozycji, żeby baza nie czekała', D: 'Jedno INSERT ze wszystkimi wartościami wklejonymi w tekst' },
    72: { C: 'Z numeru ostatniej pozycji' },
    73: { A: 'OrderDao, po ostatniej pozycji', C: 'Sterownik, gdy zamknie się PreparedStatement', D: 'Osobne DAO do transakcji' },
    74: { C: 'Klucz obcy sprawdzi się dopiero na końcu', D: 'Po błędzie baza sama cofnie zamówienie' },
    75: { D: 'Żeby lista przyjmowała null' },
    76: { A: 'Pozycja zapisze się przy commit()', B: 'Zapisze się przy zamknięciu połączenia', C: 'Zapisze się, ale bez numeru zamówienia' },
    77: { D: 'SELECT * FROM pozycje LIMIT 80000000' },
    78: { B: 'Pozycje bez warunku i filtr po dacie w Javie', D: 'IN z datami zamiast numerów' },
    79: { B: 'Samo JOIN, bo skleja teksty z wielu wierszy', D: 'COUNT(DISTINCT towar)' },
    80: { A: 'Bo pozycje mogą się powtarzać', B: 'Bo Item jest rekordem' },
    81: { A: 'ORDER BY przeniósł je na koniec', C: 'Brak indeksu na numerze zamówienia', D: 'Zły typ kolumny z ceną' },
    82: { B: 'Zamówienie zapisano trzy razy w transakcji', C: 'ORDER BY ma trzy kolumny' },
    83: { B: 'Tyle zamówień, ile numerów, każde z pustą listą' },
    84: { C: 'Zapytać o nie jeszcze raz, osobno' },
    85: { C: 'Mapa zajmuje w pamięci więcej niż lista', D: 'Klucze mapy mogą się powtarzać' },
    86: { D: 'Java dodaje także wiersze pominięte przez WHERE' },
    87: { D: 'Że żaden wiersz się nie powtórzy' },
    88: { C: 'Autor i jego wpisy na blogu', B: 'Wpis na blogu i komentarze' },
    89: { D: 'RIGHT JOIN i DISTINCT po pracowniku' },
    90: { D: 'JOIN, a pracowników bez działu dodać w Javie' },
    91: { B: 'Pozycja z zerem, czyli z numerem domyślnym', D: 'Nic, klucz obcy zabrania NULL' },
    92: { C: 'Dwa zapytania z IN na 10 000 numerów' },
    93: { C: 'Bufor pliku zawsze gubi ostatnią linię', D: 'ORDER BY przeniósł je na początek pliku' },
    94: { B: 'Żeby pozycja dostała numer z sekwencji', C: 'Bo klucz obcy sprawdza wersję rodzica' },
    95: { D: 'Druga prośba poczeka, bo COUNT blokuje wiersze' },
    96: { A: 'numer', B: 'id2', C: 'pozycja_nr' },
    97: { A: 'Zamówienia bez klientów', C: 'Powtórzone numery zamówień', D: 'Pozycje podwojone po każdym JOIN' },
    98: { D: 'Zawsze pusty wynik, bo klucz obcy nie bywa pusty' },
    99: { A: 'LIMIT na zamówieniach i pytanie o pozycje w pętli' },
  },
  w: {
    1: 'Każda pozycja należy do jednego zamówienia, więc wystarczy jej jedna kolumna z numerem. Lista numerów w zamówieniu wymagałaby zmiany rodzica przy każdej pozycji. Osobna tabela z parami przyda się dopiero przy „wiele do wielu”.',
    2: 'Zwykły JOIN daje wiersz na każdą parę zamówienie i pozycja. Anna ma dwie pary, więc jest dwa razy, a Ewa bez pary znika. To dwa kłopoty naraz: powtórki i zgubione zamówienia.',
    3: 'LEFT JOIN zachowuje każdy wiersz z lewej tabeli, nawet bez pary, więc Ewa zostaje, a jej kolumny pozycji mają NULL. Powtórzenia Anny nadal są, bo LEFT JOIN niczego nie składa.',
    4: 'Ewa nie ma pozycji, więc baza wstawiła NULL w kolumnie towar, a Java wypisała null. To nie jest pozycja o nazwie null. Składając obiekty, sprawdź klucz dziecka i pomiń taki wiersz.',
    5: 'Dla Ewy ile to NULL, a NULL >= 2 nie jest prawdą, więc WHERE ją wyrzuciło. Talerz Anny odpadł, bo ma 1 sztukę. Warunek na prawą tabelę w WHERE zamienia LEFT JOIN w zwykły JOIN.',
    6: 'ON decyduje tylko o tym, które pozycje dołączyć, a zamówienia zostają wszystkie. Anna ma jedną pasującą pozycję, kubek, więc pojawia się raz. Ewa zostaje z pustymi kolumnami.',
    7: 'LEFT JOIN zostawił dla Ewy jeden wiersz z pustymi kolumnami, a COUNT(*) liczy wiersze, więc wychodzi 1. Raport pokaże wtedy pozycję, której nie ma. Użyj COUNT(p.nr), bo pomija NULL.',
    8: 'COUNT(kolumna) liczy tylko niepuste wartości, a w wierszu Ewy p.nr jest NULL, więc wynik to 0. Wybieraj kolumnę dziecka, która nigdy nie bywa pusta, najlepiej jego klucz.',
    9: 'Wiersz zamówienia powtórzył się dla każdej z dwóch pozycji, więc dostawa 10 policzyła się dwa razy. Przy jednej pozycji wynik byłby dobry, dlatego błąd łatwo przeoczyć. Sumuj ją z samej tabeli zamówień.',
    10: 'LIMIT policzył wiersze po połączeniu, a dwa pierwsze należą do Anny. Strona pokaże więc jedno zamówienie zamiast dwóch. Najpierw ogranicz zamówienia w podzapytaniu, a potem dołącz pozycje.',
    11: 'Każda pozycja łączy się z każdą wpłatą: 2 razy 3 daje 6 wierszy. Kwoty i ilości powtarzają się, więc sumy wyjdą za duże. Dwie różne listy dzieci pobieraj osobnymi zapytaniami.',
    12: 'computeIfAbsent tworzy listę tylko za pierwszym razem, a potem oddaje tę samą, więc obie pozycje trafiły do jednej. LinkedHashMap zachowała kolejność z ORDER BY. Klucz 1 jest w mapie raz.',
    13: 'put zastępuje poprzednią wartość, więc drugi wiersz Anny nadpisał listę z kubkiem. Wyjątku nie ma, bo mapa na to pozwala. Taki błąd widać dopiero przy rodzicu z dwojgiem dzieci, więc miej go w teście.',
    14: 'Mapa powstała tylko z istniejących pozycji, więc numeru 3 w niej nie ma i get oddaje null, a size() na null rzuca wyjątek. Napisz getOrDefault(3, List.of()), wtedy Ewa dostanie pustą listę.',
    15: 'Klasa 23 to złamana reguła danych. H2 oznacza brak rodzica kodem 23506, a usuwanie rodzica z dziećmi kodem 23503. PostgreSQL ma na oba przypadki 23503. Kod 23505 to powtórzona wartość.',
    16: 'Jedno zapytanie po listę i N następnych, po jednym na element. Nazwa opisuje liczbę podróży do bazy. Rośnie ona razem z danymi, więc na trzech wierszach testowych wszystko wygląda szybko.',
    17: 'Jedno zapytanie o listę i 200 o pozycje to 201 podróży po 5 ms, czyli 1005 ms. Lecą jedno po drugim, a otwarte połączenie nie skraca drogi. Dwa zapytania zajęłyby około 10 ms.',
    18: 'W logu widać to samo zdanie z coraz innym numerem, jedno pod drugim. Czas na trzech wierszach nic nie zdradzi, bo różnica to kilka milisekund. Licznik zapytań można dodać też do testu.',
    19: 'Pierwsze zapytanie wybiera 20 zamówień, drugie ich pozycje, więc strona jest pełna i zapytania są zawsze dwa. LIMIT po JOIN liczyłby wiersze z pozycjami, więc zamówień wyszłoby mniej.',
    20: 'Baza policzy pozycje w jednym przejściu i odeśle po jednej liczbie na zamówienie. Pobranie wszystkich dla size() przywozi dane, których nie pokażesz, a COUNT w pętli to znów N+1.',
    21: 'Pozycja potrzebuje numeru rodzica, a ten powstaje dopiero przy zapisie zamówienia. Klucz obcy odrzuci numer, którego jeszcze nie ma. commit() jest na końcu, po wszystkich pozycjach.',
    22: 'Każdy INSERT zatwierdził się osobno, więc klient ma niepełne zamówienie. W jednej transakcji rollback() cofnie rodzica i dzieci razem. Kaskada działa przy usuwaniu, a nie po błędzie zapisu.',
    23: 'Dopóki pozycje wskazują na zamówienie, baza odmawia jego usunięcia, w H2 kodem 23503. Wyłączenie klucza zostawiłoby pozycje bez właściciela. Transakcja pilnuje, żeby po błędzie wróciło wszystko.',
    24: 'Pozycja istnieje tylko jako część zamówienia, więc może zniknąć razem z nim. Faktury trzeba przechowywać, więc tam kaskada byłaby groźna: jedno usunięcie klienta skasowałoby dokumenty bez pytania.',
    25: 'PostgreSQL nie zakłada indeksu na kluczu obcym, więc szukając pozycji, czyta całą tabelę. Przy usuwaniu zamówienia też musi sprawdzić, czy ktoś na nie wskazuje. MySQL (InnoDB) zakłada taki indeks sam.',
    26: 'Klucz główny jest jednoznaczny, więc mapa numer → zamówienie zawsze trafi we właściwy obiekt. Dwóch klientów może mieć to samo imię, a jeden klient dwa zamówienia tego samego dnia.',
    27: 'Zwykła HashMap ustawia klucze po swojemu, więc ORDER BY z zapytania by przepadło. LinkedHashMap pamięta kolejność dodania, czyli tę z bazy. Klucze same z siebie sortuje dopiero TreeMap.',
    28: 'Bez sortowania wiersze jednego zamówienia mogą być rozrzucone i przy każdym powrocie numeru powstanie nowy obiekt. Mapa nie ma tego kłopotu, za to trzyma wszystkie zamówienia w pamięci.',
    29: 'Pętla i suma działają wtedy bez dodatkowych sprawdzeń: zero obrotów, razem 0. null psułby każde użycie, a lista z pustą pozycją pokazałaby na paragonie linię bez towaru.',
    30: 'Odbiorca zobaczy „brak pozycji”, choć nikt ich nie pobierał. Lepszy osobny typ, np. OrderSummary bez pola items. Wtedy kompilator nie pozwoli pomylić „nie pobrano” z „nie ma”.',
    31: 'DAO kasuje stare pozycje i zapisuje te z obiektu, czyli żadnych. To prawdziwy sposób na utratę danych, i to bez żadnego błędu. Do zapisu używaj tylko pełnych obiektów albo osobnych metod na pozycje.',
    32: 'Przy dwóch kolumnach o tej samej nazwie getInt("id") bierze pierwszą z wyniku i nie ostrzega. Napisz z.id AS order_id, p.id AS item_id. Pomyłka tutaj daje pozycje z cudzymi numerami.',
    33: 'getInt nie umie oddać null, więc brak dziecka i prawdziwe zero wyglądają tak samo. Sprawdź klucz główny dziecka: jest NULL tylko wtedy, gdy dziecka nie ma. Pomaga wasNull() albo getObject().',
    34: 'Klucz główny nigdy nie jest pusty w prawdziwym wierszu, więc NULL znaczy dokładnie „nie znaleziono pary”. Opis może być pusty z innego powodu i zgubiłbyś wtedy prawdziwą pozycję.',
    35: 'Wiersz wyniku ma wszystkie wybrane kolumny, więc opis jedzie przy każdej pozycji: około 200 MB zamiast 1 MB. Dwa zapytania wyślą go raz. Tak samo działa każda szeroka kolumna rodzica.',
    36: 'Jedno zapytanie widzi jeden stan bazy i wymaga jednej podróży, a przy kilku dzieciach powtórki są tanie. Przy szerokich rodzicach, kilku listach albo stronicowaniu wybierz osobne zapytania.',
    37: 'Jedno zapytanie czyta dane z jednej chwili. W REPEATABLE READ oba zapytania widzą ten sam stan. Zmiana kolejności odczytów tylko przesunie kłopot. Dla zwykłej strony różnica nie szkodzi, dla faktury ma znaczenie.',
    38: 'Porcje po 500 to 10 zapytań, nadal nie 5000. Bazy i sterowniki mają granice liczby parametrów, a jeden parametr z tekstem to dla bazy jedna wartość. Wyniki z porcji połącz w jednej mapie.',
    39: 'Nie ma zamówień, więc nie ma o co pytać. IN () to w wielu bazach błąd składni, a pobranie wszystkich pozycji przywiozłoby całą tabelę. Jeden if na początku metody załatwia sprawę.',
    40: 'Getter leniwej listy wysyła zapytanie przy pierwszym użyciu, więc pętla robi N+1, choć w kodzie nie widać SQL. Pomaga JOIN FETCH, @EntityGraph albo pobieranie porcjami.',
    41: 'Leniwa lista potrzebuje jeszcze jednego zapytania, a zamknięta sesja nie ma połączenia. Zwykle dzieje się to na stronie albo przy zamianie na JSON. Pobierz ją wcześniej, tam gdzie działa transakcja.',
    42: 'Oba sposoby sprowadzają pracę do jednego lub dwóch zapytań. Indeks przyspieszy każde z nich, ale podróży nadal będzie sto. Dodaj, że najpierw potwierdzasz kłopot w logu SQL, a potem liczysz zapytania w teście.',
    43: 'Praca bazy się nie zmniejszy, a 200 wątków poprosi o połączenia naraz. Pula ma ich zwykle kilkanaście, więc inni użytkownicy będą czekać. Każdy wątek ma też własną transakcję i może widzieć inny stan.',
    44: 'Każdy komentarz ma najwyżej jednego rodzica w tej samej tabeli, a pierwszy poziom ma rodzic = NULL. Głębokość jest wtedy dowolna. Drzewo złożysz z jednego zapytania mapą rodzic → dzieci.',
    45: 'Każdy węzeł to osobna podróż, więc tysiąc kategorii da tysiąc zapytań. Małe drzewo pobierz całe naraz i złóż mapą, a część dużego przez WITH RECURSIVE.',
    46: 'Program schodzi do dzieci bez końca, aż skończy się miejsce na stosie. Klucz obcy tego nie zabroni, bo oba wiersze istnieją: w naszej próbie H2 przyjęło taką pętlę. Sprawdzaj to przy zmianie rodzica.',
    47: 'Baza i sieć przestają pracować dla danych, których nikt nie zobaczy. Ukrycie w HTML nie zmniejsza ani zapytania, ani przesyłu. Nazwy findSummaries() i findWithItems() mówią, ile pracy zrobi baza.',
    48: 'Nikt nie zgadnie, co znaczy drugie false, a kompilator nie zauważy zamiany miejsc. Nazwa metody tłumaczy się sama. Gdy kombinacji jest dużo, zrób obiekt z nazwanymi polami.',
    49: 'Zamówienie i jego pozycje to jedna całość, razem zapisywana i usuwana, więc jedno DAO pilnuje kolejności. Osobne ItemDao ma sens, gdy pozycje żyją własnym życiem, np. w raportach magazynu.',
    50: 'Mapper działa raz na wiersz, więc wysyła zapytanie dla każdego zamówienia, a w kodzie DAO widać tylko jedno. Do tego polecenie użyte drugi raz zamyka swój poprzedni wynik i pętla może się przerwać.',
    51: 'Cena w produkcie mówi, ile kosztuje dziś, a w pozycji, ile klient zapłacił. To dwie różne informacje, a nie powtórka. Gdy produkt podrożeje, stare zamówienie nie może zmienić sumy.',
    52: 'Ta sama informacja jest w dwóch miejscach, więc wystarczy jeden zapis z pominięciem drugiego. Jeśli trzymasz sumę dla szybkości, zmieniaj ją w tej samej transakcji co pozycje i co jakiś czas porównuj.',
    53: 'Nowe wiersze dostaną nowe numery, a np. reklamacja wskazuje na stary. Klucz obcy zatrzyma wtedy usunięcie albo zostanie bez pary. Dla prostych list ten sposób działa i jest krótki. W innym razie porównaj listy.',
    54: 'Numer w formularzu można podmienić i zmienić cudzą pozycję. Dopisz w UPDATE warunek AND nr = ? i sprawdź właściciela zamówienia. Zero zmienionych wierszy powie, że pozycja jest skądinąd.',
    55: 'Adres wskazuje na rzecz, której nie ma, więc 404. Zamówienie bez pozycji to co innego: 200 i []. Samo zapytanie o pozycje da w obu przypadkach pustą listę, więc osobno sprawdź, czy rodzic jest.',
    56: 'Przy jednym dziecku nic się nie powtarza i nic nie ginie, więc nawet błędne składanie da dobry wynik. Dobry zestaw: rodzic z dwojgiem dzieci, z jednym i bez dzieci. Błąd w nazwie kolumny wyjdzie zawsze.',
    57: 'Przy N+1 dla 10 zamówień będzie 11 zapytań, a dla 2 tylko 3, więc różnica od razu to zdradzi. Liczba nie zależy od szybkości komputera, dlatego taki test nie jest kapryśny, inaczej niż pomiar czasu.',
    58: 'EXISTS tylko wybiera zamówienia, a osobne dołączenie przynosi wszystkie ich pozycje. Warunek na dołączonej tabeli zostawiłby w zamówieniu same kubki, więc suma byłaby za mała.',
    59: 'PARTITION BY numeruje zamówienia każdego klienta osobno, od najnowszego, a Ty bierzesz wiersze z numerem 1. Drugi warunek, nr, rozstrzyga remis. LIMIT 1 dałby jedno zamówienie dla całej tabeli.',
    60: 'Zapis zamówienia zapisuje pozycje, każda pozycja zapisuje swoje zamówienie i tak bez końca, aż do StackOverflowError. Oddawaj osobny obiekt DTO, w którym pozycja nie ma pola z zamówieniem.',
    61: 'Rekord dostaje wszystkie pola w konstruktorze i nie da się ich potem uzupełnić, więc nie wiadomo, od czego zacząć. Zwykle wystarczy jeden kierunek: od rodzica do dzieci.',
    62: 'Zamówienie wypisuje pozycje, a każda z nich znów zamówienie, aż skończy się stos. Kompilator tego nie widzi. Pomiń powiązanie w toString() po jednej stronie. Tak samo uważaj na equals i hashCode.',
    63: 'Każdy odczyt klienta ciągnąłby 40 000 wierszy albo listę udającą pustą. Lista w obiekcie pasuje do małych, zamkniętych zbiorów, jak pozycje. Długie pobieraj stronami, osobną metodą.',
    64: 'Klient może mieć dom, biuro i adres rodziców, więc liczba adresów nie jest stała. Tabela adresów z kluczem obcym przyjmie każdą. Kolumny adres1, adres2, adres3 to znak, że brakuje tabeli dzieci.',
    65: 'Czwarty numer wymaga nowej kolumny, a szukanie sprawdzania trzech naraz. Tabela telefonów z kluczem obcym przyjmie dowolną liczbę i ma jedną kolumnę do szukania, na którą można założyć indeks.',
    66: 'Tabela nie pamięta kolejności dodania, więc jeśli ma ona znaczenie, musi być zapisana w danych. ORDER BY po nazwie da stałą, ale inną kolejność. HashSet kolejności nie trzyma wcale.',
    67: 'JOIN zostawia tylko pary, więc rodzic bez dzieci znika. LEFT JOIN go zachowuje i wpisuje NULL w kolumny dziecka. Zgubione zamówienia to częsty błąd raportów: suma się zgadza, a ich liczba nie.',
    68: 'Bez warunku każde ze 100 zamówień połączy się z każdą z 300 pozycji: 100 razy 300. Zapytanie jest poprawne, więc baza nie protestuje. Pisz JOIN … ON, wtedy trudniej zapomnieć o warunku.',
    69: 'Każdą tabelę zgrupuj w osobnym podzapytaniu, wtedy na zamówienie przypada jeden wiersz i nie ma czego mnożyć. DISTINCT zgubiłby dwie prawdziwe wpłaty po 50.',
    70: 'DISTINCT wziął jedno 50 i 20, razem 70, a klient zapłacił 120. Usuwa równe wartości, a nie powtórzone wiersze. Nie naprawiaj nim sum po JOIN, bo błąd tylko zmieni kierunek.',
    71: 'Wiersze jadą paczkami i zatwierdzają się raz, więc ubywa podróży i commitów. To ten sam pomysł co naprawa N+1, tylko przy zapisie. Wartości wklejone w tekst grożą SQL Injection.',
    72: 'Baza oddaje numer nadany przez ten konkretny INSERT, więc zawsze jest Twój. Przy MAX(nr) + 1 dwie osoby naraz odczytałyby to samo i jedna dostałaby błąd powtórzonego klucza.',
    73: 'DAO zna tylko zamówienie, a usługa całą operację, więc do tej samej transakcji może dołączyć np. zmianę stanu magazynu. commit() w DAO zatwierdziłby zamówienie, zanim wiadomo, czy magazyn się zgadza.',
    74: 'Każde polecenie to wtedy osobna transakcja, więc błąd przy drugiej pozycji zostawi w bazie połowę zamówienia. Baza sama nic nie cofnie, bo nie wie, że te zapisy są jedną sprawą.',
    75: 'Lista z zewnątrz mogłaby się zmienić już po sprawdzeniu zamówienia, a kopia jest osobna i niezmienna. Uwaga przy składaniu z JOIN: dodawaj do zwykłej ArrayList, a kopię rób na końcu.',
    76: 'W czystym JDBC obiekt nie jest połączony z tabelą, więc zmienia się tylko pamięć. commit() zatwierdza polecenia SQL, a żadnego nie wysłano. Hibernate śledzi zmiany, ale tylko w otwartej sesji.',
    77: 'Czytasz tylko dzieci tych rodziców, których pokazujesz, czyli kilkadziesiąt wierszy z 80 milionów. Potrzebny jest indeks na nr, inaczej baza i tak przejrzy całość. ORDER BY bez LIMIT posortuje wszystko.',
    78: 'SELECT p.* FROM pozycje p JOIN zamowienia z … WHERE z.data >= ? powtarza warunek zamiast listy numerów, więc nie trzeba ich przesyłać. Zadbaj, by oba zapytania miały dokładnie tę samą datę graniczną.',
    79: 'Funkcja skleja wartości z całej grupy w jeden tekst, a zamówienie zostaje jednym wierszem. W MySQL to GROUP_CONCAT. Dobre do pokazania, ale nie rozdzielaj potem tego tekstu na obiekty: przecinek może być w nazwie.',
    80: 'groupingBy potrzebuje czegoś, po czym rozdzieli wiersze, a numeru zamówienia w nich nie ma. W zbiorczym zapytaniu dodaj do SELECT klucz obcy, choć w obiekcie Item go nie ma.',
    81: 'Zwykły JOIN zostawia tylko zamówienia z parą, więc puste znikają bez błędu. Sprawdź też warunek na pozycje w WHERE, bo działa tak samo. Kolejność i indeksy nie usuwają wierszy z wyniku.',
    82: 'Trzy pozycje to trzy wiersze z tym samym nagłówkiem, a program pokazał je wprost. Trzy zapisy dałyby trzy różne numery, więc najpierw porównaj numery na ekranie.',
    83: 'Każdy wiersz tworzy nowy obiekt, a lista w Javie przyjmie powtórki bez słowa. Sprawdzaj najpierw mapę: jeśli numer już jest, dołóż pozycję do istniejącego zamówienia.',
    84: 'Brak pozycji to też odpowiedź, więc drugie pytanie nic nowego nie powie. Zacznij od listy zamówień i dla każdego weź getOrDefault(numer, List.of()). Wtedy numer 3 zostanie na swoim miejscu.',
    85: 'Mapa powstała z pozycji, więc zamówienia bez nich w ogóle w niej nie ma. Służy tylko do szukania dzieci. O tym, co pokazać i w jakiej kolejności, decyduje lista rodziców.',
    86: 'Zamówienie z trzema pozycjami ma trzy wiersze i trzy razy tę samą kwotę. LEFT JOIN niczego nie podwaja sam z siebie, liczy się liczba dzieci. Sumuj po złożonych obiektach, bo tam zamówienie jest raz.',
    87: 'ORDER BY z.nr ustawia zamówienia, a wiersze o tym samym numerze zostawia w dowolnej kolejności. Paragon może więc wyglądać za każdym razem inaczej. Dopisz p.id albo numer pozycji.',
    88: 'Student chodzi na wiele kursów, a kurs ma wielu studentów, więc żadna strona nie jest jedynym rodzicem. To „wiele do wielu”, temat następnej lekcji. W pozostałych dziecko ma dokładnie jednego rodzica.',
    89: 'Każdy pracownik ma jeden dział, więc para jest jedna i JOIN niczego nie mnoży. Składanie mapą nie jest potrzebne. Powtarza się tylko nazwa działu, a to krótki tekst.',
    90: 'Pracownik bez działu nie ma pary, więc JOIN by go pominął. Kolumna klucza obcego może być NULL, jeśli na to pozwolisz. Dla pozycji zamówienia dodaj NOT NULL, wtedy oba złączenia dadzą to samo.',
    91: 'Klucz obcy sprawdza tylko niepuste wartości, więc NULL przechodzi: nasza próba w H2 to potwierdziła. Taka pozycja nie trafi do żadnego zamówienia i nikt jej nie zobaczy. NOT NULL zamyka tę furtkę.',
    92: 'Dzięki sortowaniu pozycje jednego zamówienia są obok siebie, więc w pamięci trzymasz tylko jedno. Gdy numer się zmieni, zapisujesz poprzednie. Nie zapomnij zapisać ostatniego po pętli.',
    93: 'Zmianę numeru widać dopiero w następnym wierszu, a po ostatnim już go nie ma. Po pętli zapisz więc to, co zostało w ręku. Test z jednym zamówieniem od razu to wykryje.',
    94: 'Zamówienie z pozycjami to jedna całość, więc jedna wersja pilnuje wszystkiego. Kto otworzył je wcześniej, dostanie przy zapisie 0 wierszy i komunikat, zamiast nadpisać cudzą pozycję.',
    95: 'Obie prośby policzyły 9, obie uznały, że jest miejsce, i obie dodały. Zwykły SELECT niczego nie blokuje. Zablokuj wiersz zamówienia (SELECT … FOR UPDATE) albo użyj wersji.',
    96: 'Nazwa mówi, na co wskazuje kolumna, więc warunek p.nr_zamowienia = z.nr czyta się bez zaglądania do schematu. Samo „nr” w tabeli pozycji łatwo pomylić z numerem pozycji.',
    97: 'Bez klucza baza pozwoli usunąć zamówienie i zostawić jego pozycje, a sumy w raportach przestaną się zgadzać. Klucz przeszkadzał, bo kolejność usuwania była zła. Popraw kod albo dodaj kaskadę.',
    98: 'LEFT JOIN wpisuje NULL po prawej stronie tylko wtedy, gdy nie znalazł pary, więc warunek zostawia dokładnie takie zamówienia. To samo zrobi NOT EXISTS, a zapis bywa czytelniejszy.',
    99: 'Zapytań jest zawsze dwa, bez względu na rozmiar strony, a zamówień dokładnie tyle, ile prosiłeś. Pętla to N+1, LIMIT na wierszach gubi zamówienia, a subList wymaga pobrania całej tabeli.',
    100: 'Jedno zapytanie o wszystkie dzieci i mapa w pamięci: tyle wystarczy, by uniknąć N+1. Baza oddaje płaskie wiersze, a obiekty składasz sam. I pamiętaj o rodzicu bez dzieci: ma być na liście, z pustą listą pozycji.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: cztery pułapki jednego JOIN', t: 'Trzy zamówienia. Anna ma trzy pozycje i dwie wpłaty, Olek jedną pozycję, a Ewa nic.\n\n1. **Zwykły `JOIN`** gubi Ewę. Nie ma pozycji, więc nie ma z czym jej połączyć.\n2. **Warunek w `WHERE`** psuje `LEFT JOIN`. Dla Ewy i Olka towar jest pusty albo inny, więc warunek ich wyrzuca. Ten sam warunek w `ON` zostawia wszystkich.\n3. **`LIMIT 2`** liczy wiersze, a nie zamówienia. Oba wiersze należą do Anny, więc na „stronie z dwoma zamówieniami” jest jedno i to niepełne.\n4. **Dwie listy naraz.** Trzy pozycje i dwie wpłaty dają u Anny sześć wierszy. Suma wpłat wychodzi 300 zamiast 100.\n\nW czwartym przypadku nie pomaga `DISTINCT`, bo dwie wpłaty po 50 zł zlałyby się w jedną. Pomaga osobne zapytanie dla każdej listy.', k: String.raw`import java.sql.*;

static String wynik(Statement s, String sql) throws SQLException {
    try (ResultSet r = s.executeQuery(sql)) {
        List<String> wiersze = new ArrayList<>();
        int kolumn = r.getMetaData().getColumnCount();
        while (r.next()) wiersze.add(r.getString(1) + (kolumn > 1 ? "/" + r.getString(2) : ""));
        return wiersze.toString();
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:pulapki"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient VARCHAR(20))");
    s.execute("CREATE TABLE pozycje (id INT AUTO_INCREMENT PRIMARY KEY, nr INT NOT NULL REFERENCES zamowienia, towar VARCHAR(20))");
    s.execute("CREATE TABLE wplaty (id INT AUTO_INCREMENT PRIMARY KEY, nr INT NOT NULL REFERENCES zamowienia, kwota INT)");
    s.execute("INSERT INTO zamowienia VALUES (1, 'Anna'), (2, 'Olek'), (3, 'Ewa')");
    s.execute("INSERT INTO pozycje (nr, towar) VALUES (1, 'kubek'), (1, 'talerz'), (1, 'lampa'), (2, 'talerz')");
    s.execute("INSERT INTO wplaty (nr, kwota) VALUES (1, 50), (1, 50)");

    String kto = "SELECT DISTINCT z.nr, z.klient FROM zamowienia z ";
    System.out.println("JOIN:      " + wynik(s, kto + "JOIN pozycje p ON p.nr = z.nr ORDER BY z.nr"));
    System.out.println("LEFT JOIN: " + wynik(s, kto + "LEFT JOIN pozycje p ON p.nr = z.nr ORDER BY z.nr"));

    String co = "SELECT z.klient, p.towar FROM zamowienia z LEFT JOIN pozycje p ON p.nr = z.nr ";
    System.out.println("WHERE: " + wynik(s, co + "WHERE p.towar = 'kubek' ORDER BY z.nr"));
    System.out.println("ON:    " + wynik(s, co + "AND p.towar = 'kubek' ORDER BY z.nr"));

    System.out.println("LIMIT 2: " + wynik(s, co + "ORDER BY z.nr, p.id LIMIT 2"));

    String obie = "FROM zamowienia z JOIN pozycje p ON p.nr = z.nr JOIN wplaty w ON w.nr = z.nr WHERE z.nr = 1";
    System.out.println("dwie listy: wierszy " + wynik(s, "SELECT COUNT(*) " + obie) + ", suma wpłat " + wynik(s, "SELECT SUM(w.kwota) " + obie));
    System.out.println("osobno: suma wpłat " + wynik(s, "SELECT SUM(kwota) FROM wplaty WHERE nr = 1"));
}
// JOIN:      [1/Anna, 2/Olek]
// LEFT JOIN: [1/Anna, 2/Olek, 3/Ewa]
// WHERE: [Anna/kubek]
// ON:    [Anna/kubek, Olek/null, Ewa/null]
// LIMIT 2: [Anna/kubek, Anna/talerz]
// dwie listy: wierszy [6], suma wpłat [300]
// osobno: suma wpłat [100]`,
    grafika: { plik: 'ile-zapytan', svg: ['tabele', { title: 'Ile zapytań i ile wierszy', alt: 'Porównanie trzech sposobów dla 20 zamówień po 5 pozycji. Pytanie w pętli to 21 zapytań i 120 wierszy. JOIN to jedno zapytanie i 100 szerszych wierszy z powtórzonym zamówieniem. Dwa zapytania z IN oddają 120 wierszy bez powtórzeń.', note: 'Przykład: 20 zamówień, każde ma 5 pozycji.', tables: [{ name: 'Trzy sposoby na rodziców z dziećmi', cols: ['sposób', 'zapytań', 'wierszy', 'powtórzenia'], rows: [['pytanie w pętli', '21', '20 + 100', 'nie'], ['JOIN i mapa', '1', '100', 'nagłówek po 5 razy'], ['lista i jedno IN', '2', '20 + 100', 'nie']], cell: { '0,1': 'no', '1,1': 'ok', '1,3': 'host', '2,1': 'ok', '2,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zamówienia z pozycjami', t: 'DAO zapisuje całość, czyta ją na dwa sposoby i usuwa. Licznik pokazuje liczbę zapytań.\n\n1. **Zapis w transakcji.** Najpierw rodzic, bo daje numer. Potem dzieci jedną paczką. Pozycja z ilością 0 łamie regułę tabeli, więc znika też jej zamówienie.\n2. **`findSummaries`** nie pobiera dzieci. Liczy je baza. To wystarcza dla listy na stronie.\n3. **`findWithItems`** pobiera rodziców i wszystkie ich dzieci przez jedno `IN`. Są dwa zapytania, niezależnie od liczby zamówień.\n4. **Dwie metody zamiast jednej** to wybór dla wywołującego. Pobieranie dzieci od razu nazywa się po angielsku *eager*, a dopiero na żądanie *lazy*.\n5. **Usuwanie od dzieci.** Próba usunięcia samego rodzica kończy się kodem 23503, czyli „ktoś na mnie wskazuje”.\n\nZamówienie bez pozycji dostaje pustą listę. `getOrDefault` dba o to w jednym miejscu.', k: String.raw`import java.sql.*;

record Item(String product, int quantity) { }
record Order(int number, String customer, List<Item> items) { }
record Summary(int number, String customer, int items) { }

static class OrderDao {
    private final Connection c;
    int questions = 0;
    OrderDao(Connection c) { this.c = c; }

    private PreparedStatement prepare(String sql, Object... values) throws SQLException {
        questions++;
        PreparedStatement p = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p;
    }

    int insert(String customer, List<Item> items) throws SQLException {
        c.setAutoCommit(false);
        try {
            int number;
            try (PreparedStatement p = prepare("INSERT INTO zamowienia (klient) VALUES (?)", customer)) {
                p.executeUpdate();
                try (ResultSet k = p.getGeneratedKeys()) { k.next(); number = k.getInt(1); }
            }
            if (!items.isEmpty()) {
                try (PreparedStatement p = prepare("INSERT INTO pozycje (nr, towar, ile) VALUES (?, ?, ?)")) {
                    for (Item item : items) {
                        p.setInt(1, number);
                        p.setString(2, item.product());
                        p.setInt(3, item.quantity());
                        p.addBatch();
                    }
                    p.executeBatch();
                }
            }
            c.commit();
            return number;
        } catch (SQLException | RuntimeException e) {
            c.rollback();
            throw e;
        } finally {
            c.setAutoCommit(true);
        }
    }

    List<Summary> findSummaries() throws SQLException {
        String sql = "SELECT z.nr, z.klient, COUNT(p.id) AS ile FROM zamowienia z LEFT JOIN pozycje p ON p.nr = z.nr GROUP BY z.nr, z.klient ORDER BY z.nr";
        try (PreparedStatement p = prepare(sql); ResultSet r = p.executeQuery()) {
            List<Summary> result = new ArrayList<>();
            while (r.next()) result.add(new Summary(r.getInt("nr"), r.getString("klient"), r.getInt("ile")));
            return result;
        }
    }

    List<Order> findWithItems(int limit) throws SQLException {
        Map<Integer, String> heads = new LinkedHashMap<>();
        try (PreparedStatement p = prepare("SELECT nr, klient FROM zamowienia ORDER BY nr LIMIT ?", limit); ResultSet r = p.executeQuery()) {
            while (r.next()) heads.put(r.getInt("nr"), r.getString("klient"));
        }
        if (heads.isEmpty()) return List.of();
        Map<Integer, List<Item>> items = new HashMap<>();
        String marks = String.join(", ", Collections.nCopies(heads.size(), "?"));
        try (PreparedStatement p = prepare("SELECT nr, towar, ile FROM pozycje WHERE nr IN (" + marks + ") ORDER BY id", heads.keySet().toArray());
             ResultSet r = p.executeQuery()) {
            while (r.next()) {
                items.computeIfAbsent(r.getInt("nr"), x -> new ArrayList<>()).add(new Item(r.getString("towar"), r.getInt("ile")));
            }
        }
        return heads.entrySet().stream()
                .map(h -> new Order(h.getKey(), h.getValue(), items.getOrDefault(h.getKey(), List.of()))).toList();
    }

    boolean delete(int number) throws SQLException {
        c.setAutoCommit(false);
        try (PreparedStatement children = prepare("DELETE FROM pozycje WHERE nr = ?", number);
             PreparedStatement parent = prepare("DELETE FROM zamowienia WHERE nr = ?", number)) {
            children.executeUpdate();
            boolean existed = parent.executeUpdate() == 1;
            c.commit();
            return existed;
        } catch (SQLException e) {
            c.rollback();
            throw e;
        } finally {
            c.setAutoCommit(true);
        }
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:rodzice"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (nr INT AUTO_INCREMENT PRIMARY KEY, klient VARCHAR(20))");
    s.execute("CREATE TABLE pozycje (id INT AUTO_INCREMENT PRIMARY KEY, nr INT NOT NULL REFERENCES zamowienia, towar VARCHAR(20), ile INT CHECK (ile > 0))");
    OrderDao dao = new OrderDao(c);
    dao.insert("Anna", List.of(new Item("kubek", 2), new Item("talerz", 1)));
    dao.insert("Ewa", List.of());
    try {
        dao.insert("Olek", List.of(new Item("lampa", 1), new Item("kubek", 0)));
    } catch (SQLException e) {
        System.out.println("Olek odrzucony w całości");
    }
    dao.questions = 0;
    System.out.println(dao.findSummaries() + " zapytań " + dao.questions);
    dao.questions = 0;
    for (Order o : dao.findWithItems(20)) System.out.println(o);
    System.out.println("zapytań " + dao.questions);

    try {
        s.executeUpdate("DELETE FROM zamowienia WHERE nr = 1");
    } catch (SQLException e) {
        System.out.println("sam rodzic: błąd " + e.getSQLState());
    }
    System.out.println("całość: " + dao.delete(1) + ", drugi raz: " + dao.delete(1) + ", zostało " + dao.findSummaries().size());
}
// Olek odrzucony w całości
// [Summary[number=1, customer=Anna, items=2], Summary[number=2, customer=Ewa, items=0]] zapytań 1
// Order[number=1, customer=Anna, items=[Item[product=kubek, quantity=2], Item[product=talerz, quantity=1]]]
// Order[number=2, customer=Ewa, items=[]]
// zapytań 2
// sam rodzic: błąd 23503
// całość: true, drugi raz: false, zostało 1` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Na liście brakuje zamówień bez pozycji.** `JOIN` zamiast `LEFT JOIN` albo warunek na pozycję w `WHERE`.\n- **Zamówienie bez pozycji ma jedną pustą.** Po `LEFT JOIN` nie sprawdzono, czy pozycja istnieje.\n- **Ostatnie zamówienie na stronie jest niepełne.** `LIMIT` policzył wiersze z `JOIN`.\n- **Suma jest dwa albo trzy razy za duża.** Rodzic powtórzył się po złączeniu z dziećmi.\n- **W logu SQL to samo zdanie powtarza się sto razy.** N+1.\n- **Błąd 23503 przy usuwaniu.** Najpierw usuń pozycje, potem zamówienie.\n- **Są zamówienia bez żadnej pozycji, których nikt tak nie złożył.** Zapis rodzica i dzieci nie był w jednej transakcji.' },
];
