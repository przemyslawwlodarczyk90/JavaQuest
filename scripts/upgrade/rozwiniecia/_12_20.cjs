// 12/20 Criteria API: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Wyszukiwarka aut ma pola: marka, cena od, cena do, miasto. Użytkownik wypełni **dowolne** z nich. To 16 kombinacji. Nie napiszesz 16 zapytań, więc zbudujesz jedno z klocków.\n\nPo tej lekcji będziesz umieć:\n\n- zbudować zapytanie z obiektów Javy,\n- dodać tylko te filtry, które ktoś wypełnił,\n- uniknąć zgubionego warunku i zgubionych wierszy,\n- zdecydować, kiedy zostać przy HQL.' },
    2: { t: 'Zapytanie budowane z **obiektów Javy** zamiast z tekstu. SQL na końcu jest taki sam jak z HQL, więc takie same są też szybkość i pułapki.\n\nZysk: warunki dodajesz zwykłym `if`, a wartości same trafiają do parametrów. Koszt: więcej kodu, który trudniej się czyta.' },
    3: { t: 'HQL to pizza z menu: jedna nazwa i gotowe.\n\nCriteria to **pizza własna**. Zaczynasz od ciasta i dokładasz składniki, które ktoś zaznaczył. Nie zaznaczył nic? Dostanie samo ciasto, czyli wszystkie wiersze.\n\nKartka z zamówieniem jest jedna. Jeśli przy każdym składniku bierzesz nową, kucharz zobaczy tylko ostatni. Tak działa `where` wywołane kilka razy.' },
    4: { t: '- `CriteriaBuilder`: fabryka warunków, funkcji i sortowania.\n- `CriteriaQuery<Car>`: całe zapytanie. W nawiasie jest typ wyniku.\n- `Root<Car> car`: to samo co `from Car car`.\n- `car.get("price")`: to samo co `car.price`.\n- `Predicate`: jeden warunek. Importuj go z `jakarta.persistence.criteria`, bo Java ma też inną klasę o tej nazwie.' },
    5: { t: 'Trzy linie przygotowań i warunek. Do bazy pójdzie dopiero wywołanie `getResultList()`. Wcześniej tylko układasz klocki.\n\nPrzeczytaj to po kolei jak zdanie: „pytam o auta, z klasy `Car`, gdzie marka to Fiat”. W HQL byłaby to jedna linia: `from Car car where car.brand = :brand`:' },
    6: { t: 'Zbierz warunki do listy i wywołaj `where` **raz**, na końcu. Puste pole tekstowe z formularza to zwykle `""`, a nie `null`, więc w prawdziwym kodzie sprawdzaj też `isBlank()`:' },
    7: { t: '1. `builder` i `query` to puste zapytanie.\n2. `from` mówi, o jaką encję pytasz.\n3. Każdy wypełniony filtr dodaje jeden warunek.\n4. `where` łączy je przez **AND**.\n5. `createQuery(query)` zamienia całość na SQL. Wartości idą jako parametry `?`.\n\nDzięki parametrom wpisany tekst nie stanie się kodem. Nie dotyczy to nazw pól: tę do sortowania sprawdź na liście dozwolonych.' },
    8: { t: '`car.get("prise")` to tekst, więc błąd zobaczysz dopiero po uruchomieniu.\n\nNarzędzie `hibernate-jpamodelgen` tworzy przy kompilacji klasę `Car_`. Piszesz wtedy `car.get(Car_.price)` i literówkę pokaże kompilator. Sprawdzi też typ, więc nie porównasz ceny z tekstem.' },
    9: { t: 'Wyszukiwarki w sklepach, panele administratora, eksport z wybranymi filtrami.\n\nW Spring Data to samo robi `Specification`: jeden filtr to jedna mała metoda, a filtry łączysz przez `and`.\n\nStrona wyników potrzebuje też licznika. Zbuduj go z **tych samych** filtrów albo użyj `getResultCount()`. Inaczej lista pokaże 12 aut, a licznik 40.' },
    10: { t: '- Drugie wywołanie `where` **zastępuje** pierwsze. Pierwszy filtr znika bez błędu.\n- Brak filtrów to **wszystkie** wiersze. Dodaj limit.\n- `builder.or()` bez warunków to **zero** wierszy.\n- `car.get("dealer").get("city")` tworzy zwykłe złączenie, więc gubi auta bez salonu. Użyj `join("dealer", JoinType.LEFT)`.\n- `builder.equal(pole, null)` nic nie znajdzie. Użyj `isNull`.\n- `CriteriaDelete` z pustym formularzem usunie **całą** tabelę.' },
    11: { t: 'Wygląda rozsądnie, ale gdy ktoś poda markę **i** cenę, zadziała tylko cena. Wyjątku nie ma, a test z jednym filtrem przejdzie.\n\nKlient wybrał Fiata do 15 tysięcy, a widzi też inne marki. W logu SQL zobaczysz wtedy tylko jeden warunek zamiast dwóch:' },
    12: { t: 'Jedna metoda, jedna lista, jedno `where`. Tę samą metodę wywołasz dla listy i dla licznika. W teście podaj dwa filtry naraz, z których każdy odrzuca inne auto:' },
    13: { t: 'Zapytanie jest zawsze takie samo: **HQL**. Krócej i czytelniej.\n\nWarunki zależą od tego, co wybierze użytkownik: **Criteria**. Dwa filtry opcjonalne to jeszcze nie powód, pięć już tak: to 32 kombinacje.\n\nMożesz też łączyć oba podejścia. Raporty i stałe listy pisz w HQL, a Criteria zostaw tylko dla wyszukiwarki. Szybkość nie jest argumentem, bo SQL wychodzi taki sam.' },
    15: { t: '- Criteria to zapytanie z klocków, a SQL jest taki sam jak z HQL.\n- Zbieraj warunki na liście i użyj `where` jeden raz.\n- Pusta lista filtrów zwraca wszystko, więc dodaj limit.\n- Kropka przez relację gubi wiersze, lewe złączenie je zostawia.\n- Po dodaniu filtra zajrzyj do logu SQL.' },
  },
  o: {
    1: { A: 'Osobny język zapytań do bazy', C: 'Sposób na zapytania bez bazy', D: 'Generator klas z tabel' },
    2: { A: 'Gdy zapytanie jest zawsze takie samo', B: 'Gdy szukasz po numerze', C: 'Gdy HQL jest za wolny' },
    3: { B: 'Wysyła gotowe zapytanie do bazy', C: 'Przechowuje wyniki zapytania', D: 'Opisuje tabelę, o którą pytasz' },
    4: { A: 'Pierwszym wierszem wyniku', B: 'Obiektem Car wczytanym z bazy', D: 'Klasą, po której dziedziczy Car' },
    8: { A: 'where w każdym if', B: 'Osobne zapytanie dla każdego filtra', D: 'Tekst z doklejanymi AND' },
    12: { A: 'SQL wykona się szybciej', B: 'Zapytanie nie potrzebuje Root', D: 'Hibernate sprawdzi pola przy starcie' },
    13: { A: 'Piszesz ją ręcznie obok encji', C: 'Hibernate tworzy ją przy starcie', D: 'Powstaje z tabel w bazie' },
    18: { A: 'Jedno, Hibernate połączy je sam', B: 'Wyjątek o powtórzonej nazwie', C: 'Jedno, drugie zastąpi pierwsze' },
    19: { B: 'Nie, wartości trafiają do tekstu SQL', C: 'Tylko dla liczb i dat', D: 'Tylko z metamodelem Car_' },
    20: { A: 'car.get(sort), Hibernate sprawdzi pole', B: 'Podam nazwę przez builder.parameter', D: 'Usunę z nazwy spacje i średniki' },
    21: { A: 'Liczbę wierszy na stronie', C: 'Liczbę stron wyników', D: 'Liczbę warunków w where' },
    22: { A: 'Zadziała, warunek nie zna zapytania', B: 'Zostanie po cichu pominięty', C: 'Hibernate zmieni w nim Root' },
    23: { B: 'where przyjmuje tylko wynik metody', C: 'Filtry są wtedy liczone w Javie', D: 'Zapytanie wykona się raz dla obu' },
    24: { A: 'Encje Car z dwoma polami', B: 'Tablice Object[]', D: 'Mapę: marka na liczbę' },
    25: { A: 'Dwa razy equal w jednym where', C: 'and(equal Audi, equal Skoda)', D: 'like z tekstem "Audi|Skoda"' },
    26: { A: 'Wszystkie, warunek jest pomijany', B: 'Wyjątek o pustej liście', C: 'Tylko auta bez marki' },
    27: { B: 'Zawsze pokazać wszystkie auta', C: 'Zawsze pokazać pustą listę', D: 'Zostawić to Hibernate' },
    28: { A: 'Marki z procentem w nazwie', B: 'Nic, bo % jest usuwany', D: 'Wyjątek o złym wzorcu' },
    29: { A: 'equal na builder.lower(pole)', C: 'like z dwoma znakami %', D: 'in z obiema wersjami tekstu' },
    30: { A: 'Zwróci pierwszą encję', B: 'Zwróci pary encji', C: 'Złączy tabele po kluczu obcym' },
    31: { B: 'Lewe złączenie po kluczu', C: 'Pusty wynik', D: 'Wyjątek o braku warunku' },
    32: { A: 'Niczym, to dwie nazwy złączenia', B: 'fetch zawsze jest lewym złączeniem', D: 'fetch wysyła osobne zapytanie' },
    33: { A: 'Limit obejmie tylko listę', C: 'fetch wyłączy sortowanie', D: 'Criteria tego nie pozwoli' },
    34: { A: 'Zero, bo brak warunku', B: 'Żadnego, poleci wyjątek', C: 'Te, które są w sesji' },
    35: { B: 'Nic, brak warunku to zero wierszy', C: 'Wyjątek o pustym where', D: 'Usunięcie aut z sesji' },
    36: { A: 'Tak, bo zna klasę encji', B: 'Tak, ale dopiero po commit', D: 'Tak, jeśli są w tej samej transakcji' },
    37: { A: 'Tak, bo nie ma tekstu do analizy', C: 'Tak, bo wysyła mniej kolumn', D: 'Nie, wysyła dodatkowe zapytanie' },
    38: { A: 'Nie obsługuje relacji', B: 'Zostanie usunięta z JPA', C: 'Nie potrafi liczyć sum' },
    39: { B: 'Tak, każdy filtr wymaga Criteria', C: 'Nie, wystarczy filtr w Javie', D: 'Tak, HQL nie zna filtrów' },
    41: { A: 'Opisem tabeli dla Flyway', C: 'Adnotacją nad metodą repozytorium', D: 'Gotowym zapytaniem z limitem' },
    42: { A: 'Dwa zapytania i część wspólną w Javie', B: 'Zapytanie z warunkiem „lub”', C: 'Tylko drugi warunek, jak przy where' },
    43: { B: 'Bazami z własnym językiem', C: 'Nowszymi częściami JPA', D: 'Dodatkami do Criteria w Hibernate' },
    44: { A: 'Sprawdza kolumnę w bazie', B: 'Czyta adnotację @Column', D: 'Odczytuje typ pola z klasy Car' },
    45: { A: 'Przy kompilacji', C: 'Nigdy, wynik będzie pusty', D: 'Dopiero przy commit' },
    46: { A: 'Od 11 do 19', B: 'Od 10 do 19', C: 'Od 11 do 20' },
    47: { B: 'between(price, min, null)', C: 'gt(price, min)', D: 'between(price, min, 0)' },
    48: { A: 'Pokazać pustą listę bez słowa', B: 'Zwrócić błąd 500', D: 'Pominąć oba filtry' },
    49: { A: 'Oba, w kolejności wywołania', C: 'Tylko pierwsze', D: 'Żadne, poleci wyjątek' },
    50: { A: 'Baza sortuje tylko z kluczem', B: 'Limit wymaga klucza w select', C: 'Sortowanie działa wtedy szybciej' },
    51: { B: 'builder.createQuery(Typ.class)', C: 'car.join(Typ.class)', D: 'builder.exists(Typ.class)' },
    52: { A: 'join i warunku isNull na aucie', B: 'builder.count równe zero w where', D: 'not(in(podzapytanie))' },
    53: { A: 'Zwróci dowolną cenę z grupy', C: 'Zwróci najniższą cenę', D: 'Doda price do grupowania' },
    54: { A: 'Zadziała, wynik będzie posortowany', B: 'Sortowanie zostanie pominięte', C: 'Hibernate dopisze pole do wyniku' },
    55: { B: 'Budowa obiektów Predicate', C: 'Brak metamodelu', D: 'Za dużo parametrów w jednym SQL' },
    56: { A: 'Nie, to dwa osobne światy', B: 'Tak, przez drugie createQuery', D: 'Tak, przez toString() warunku' },
    57: { A: 'Nie da się, wartość musi być stała', C: 'Tekst ":max" w metodzie get()', D: 'builder.literal(":max")' },
    58: { A: 'Że nie ma wyjątku', B: 'Czas odpowiedzi', C: 'Tylko wszystkie filtry naraz' },
    59: { B: 'Test działa w jednej sesji', C: 'Brakuje commit przed zapytaniem', D: 'Hibernate zapamiętał wynik' },
    60: { A: 'Czy pole ma indeks', B: 'Czy sesja jest otwarta', D: 'Czy encja ma metamodel' },
    61: { A: 'Zostanie pominięty, jak null', C: 'Znajdzie auta bez marki', D: 'Zgłosi wyjątek o pustym tekście' },
    62: { A: 'Trafi, bo nie jest Fiatem', B: 'Wyjątek o pustej wartości', C: 'Trafi, ale na koniec listy' },
    63: { B: 'Tak, zapytanie będzie gotowe na filtr', C: 'Tak, wewnętrzne, bo jest szybsze', D: 'Nie, bo join wczyta salony' },
    64: { A: 'Sesja trzyma dwie kopie auta', B: 'or wykonuje dwa zapytania', D: 'Relacja jest zapisana dwa razy' },
    65: { A: 'Auta, które mają oba', C: 'Auta, które mają jedno z nich', D: 'Wyjątek o sprzecznym warunku' },
    66: { A: 'JSON zapisze zmiany w bazie', B: 'Encje znikną z sesji', C: 'Licznik wyników będzie zły' },
    67: { B: 'Bez limitu sortowanie nie działa', C: 'JPA wymaga limitu przy where', D: 'Limit włącza indeks' },
    68: { A: 'Zwracam tyle, ile prosi', B: 'Pobieram wszystko, pokazuję 100', D: 'Wyłączam wtedy stronicowanie' },
    69: { A: 'Na każdej kombinacji filtrów', C: 'Jeden na wszystkich kolumnach', D: 'Żadne, limit wystarczy' },
    70: { A: 'like z dwoma % i indeks', B: 'like na builder.lower(opis)', C: 'Filtrowanie opisów w Javie' },
    71: { B: 'Tworzy zarządzaną encję', C: 'Wywołuje konstruktor encji Car', D: 'Tworzy podzapytanie z rekordem' },
    72: { A: 'Brakuje where', B: 'Brakuje multiselect', D: 'Pól String nie wolno wybierać' },
    73: { A: 'To ta sama klasa w dwóch pakietach', C: 'Pierwszy jest starszą wersją drugiego', D: 'Pierwszy działa tylko na liczbach' },
    74: { A: 'java.util.function', B: 'Dowolną, obie mają metodę and', C: 'org.hibernate.mapping' },
    75: { B: 'Nowsza, krótsza wersja Criteria', C: 'Metoda Spring Data', D: 'Skrót do builder.createQuery' },
    76: { A: 'Zamienić ją na jedno długie HQL', B: 'Zamienić ją na natywny SQL', D: 'Podzielić ją na dwie metody po 100 linii' },
    77: { A: 'query.toString()', C: 'builder.getSql()', D: 'query.getRestriction()' },
    78: { A: 'Dwa wywołania where', B: 'or(reszta, a, b)', C: 'or(and(reszta, a), b)' },
    79: { D: 'a i b lub c' },
    80: { A: 'Tak, dzięki obiektom', B: 'Tak, jeśli działa baza', D: 'Tak, ale tylko warunki' },
    81: { A: 'Zmieni się razem z polem', C: 'Przestanie się kompilować', D: 'Zadziała, liczy się kolumna' },
    82: { A: 'Od Criteria, bo to Java', B: 'Od natywnego SQL', C: 'Od Specification' },
    83: { B: 'Listę wyników', C: 'Tekst SQL', D: 'Kopię obiektu CriteriaQuery' },
    84: { A: 'Tak, jest niezmienny', B: 'Tak, jak SessionFactory', D: 'Tak, jeśli filtry są te same' },
    85: { A: 'Zawsze, bo chroni przed atakami', C: 'Gdy HQL jest za wolny', D: 'Przy złączeniach' },
    86: { A: 'Nie przyjmuje parametrów', B: 'Nie obsługuje relacji', C: 'Wysyła dwa razy więcej zapytań' },
    87: { B: 'Schemat tabel w bazie', C: 'Zbiór obiektów w sesji', D: 'Ustawienia mapowania w XML' },
    88: { A: 'Osobna metoda findBy na kombinację', B: 'findAll() i filtry w strumieniu', D: 'Jedno HQL z ośmioma „is null or”' },
    89: { A: 'W porządku, warunki się sumują', C: 'Trzeba dodać else', D: 'Brakuje distinct' },
    90: { A: 'W porządku, Hibernate sprawdzi pole', B: 'Trzeba użyć builder.lower', C: 'Trzeba dodać desc' },
    91: { B: 'Lista ma limit, a licznik nie', C: 'Licznik liczy obiekty w sesji', D: 'Sortowanie usuwa część aut' },
    92: { A: 'Tylko auta bez promocji', B: 'Błąd w formularzu', D: 'Pustą listę wyników' },
    93: { A: '1', C: 'Po jednym na każdy filtr', D: '3' },
    94: { A: 'W SQL: price / 100 <= :max', B: 'W getterze encji', C: 'W Javie, po pobraniu wyników' },
    95: { B: 'Wywołuje metodę Javy dla wiersza', C: 'Tworzy funkcję w bazie', D: 'Sprawdza format daty w Javie' },
    96: { A: 'Obiekt CriteriaQuery', B: 'Gotowy tekst SQL', D: 'Numery znalezionych aut' },
    97: { A: 'Każdy filtr sprawdzony osobno', C: 'Pusta lista filtrów', D: 'Dwa takie same filtry' },
    98: { C: 'equal(pole, null): znajdzie braki' },
    100: { A: 'Każde zapytanie pisz w Criteria', B: 'Criteria przyspiesza wyszukiwanie', D: 'Wywołuj where przy każdym filtrze' },
  },
  w: {
    1: 'Zamiast tekstu składasz obiekty, a Hibernate tworzy z nich SQL. Nie jest to osobny język: te same klasy, pola i relacje opisuje też HQL. Baza nie widzi różnicy.',
    2: 'Każdy wypełniony filtr dodaje jeden klocek, więc nie sklejasz tekstu. Dla stałego zapytania to tylko więcej pisania. SQL jest taki sam, więc wolnego HQL nie przyspieszysz.',
    3: 'To fabryka klocków: equal, lt, and, count, asc… Sam niczego nie wysyła. O jaką encję pytasz, mówi Root, a zapytanie uruchamia dopiero getResultList().',
    4: 'Przez car.get("price") wskazujesz pole, tak jak car.price w HQL. Nie jest to żaden konkretny samochód, tylko opis, więc niczego z niego nie odczytasz.',
    5: 'Dwa Fiaty. Hibernate wysłał where brand = ?, a słowo „Fiat” poszło osobno jako parametr. Skoda odpada przez markę, a nie przez brak ceny.',
    6: 'Drugie where zastąpiło pierwsze. Zostały oba Fiaty i Audi, bo Skoda nie ma ceny. Wyjątku ani ostrzeżenia nie ma, dlatego to najgroźniejsza pułapka lekcji.',
    7: 'Warunki podane razem łączy AND, więc zostało tylko Audi. Porównaj z poprzednim pytaniem: te same dwa warunki, a wynik inny. Liczy się jedno wywołanie where.',
    8: 'Lista nie gubi żadnego warunku, a drugie where skasowałoby pierwsze. Sklejanie tekstu znów otwiera drogę do ataku i literówek. Pusta lista też zadziała poprawnie.',
    9: 'Brak warunków to brak ograniczeń, więc przychodzi cała tabela. Na liście aut to rozsądne, ale przy milionie wierszy zabraknie pamięci. Dodaj setMaxResults.',
    10: '„Którykolwiek z zera warunków” nigdy nie jest prawdą. Hibernate wysyła 1<>1. Puste and() działa odwrotnie i przepuszcza wszystko, dlatego łatwo się tu pomylić.',
    11: 'Hibernate zna pola encji i zgłasza błąd już w get(), zanim powstanie SQL. Kompilator nic nie zauważy, bo "prise" to dla niego zwykły tekst. Pomaga metamodel.',
    12: 'Car_.price to pole w klasie, a nie tekst. Zmianę nazwy obsłuży też IDE. Samo zapytanie się nie zmieni: SQL i jego szybkość są identyczne.',
    13: 'Po dodaniu pola do encji powstanie na nowo przy następnym budowaniu. Nie poprawiaj jej ręcznie, bo zmiany znikną. Źródłem są klasy encji, a nie tabele.',
    14: 'Powstaje price = null, a to nigdy nie jest prawdą, nawet dla Skody. Criteria nie zamieni tego za ciebie na is null. Pusty wynik wygląda jak brak danych.',
    15: 'Skoda nie ma ceny. Hibernate wysłał price is null. Gdy użytkownik może wybrać „bez ceny”, potrzebujesz osobnej gałęzi z isNull, a nie equal z pustą wartością.',
    16: 'get("dealer").get("city") dodało zwykły JOIN, który usunął auta bez salonu. Fiat za 10 spełniał warunek ceny, ale baza już go nie widziała. Zostały dwa z Krakowa.',
    17: 'Auto bez salonu zostało i spełniło warunek ceny. Lewe złączenie daje mu puste miasto, które po prostu nie równa się Kraków. Zapamiętaj ten wzór dla opcjonalnych relacji.',
    18: 'Każde wywołanie join tworzy nowe złączenie, więc przy listach mnożą się wiersze. Zapamiętaj join w zmiennej i użyj go ponownie. get("dealer") Hibernate połączy sam.',
    19: 'W logu zobaczysz ?. Tekst użytkownika nie staje się więc kodem. Nie wstawiaj jednak nazw pól prosto od niego, bo nazwa nie jest wartością i parametrem być nie może.',
    20: 'Bez tego można sortować np. po haśle i zgadywać jego kolejność. Hibernate sprawdzi tylko, czy pole istnieje, a nie czy wolno je pokazać. Tę decyzję podejmujesz ty.',
    21: 'Nie musisz budować drugiego zapytania z tymi samymi filtrami, więc lista i licznik się nie rozjadą. Liczbę stron policzysz sam: wynik podzielony przez rozmiar, w górę.',
    22: 'Warunek wskazuje na konkretne „from”, a drugie zapytanie ma swoje. Zbuduj warunki jeszcze raz dla nowego Root, np. wspólną metodą, która dostaje go w parametrze.',
    23: 'Lista i liczba wyników nigdy się wtedy nie rozjadą, bo nowy filtr dopiszesz w jednym miejscu. To nadal dwa zapytania. Metodę łatwo też sprawdzić osobnym testem.',
    24: 'Kolumny muszą pasować typami i kolejnością do pól rekordu: String i Long, bo count zwraca Long. Tablice dostałbyś, gdyby typem zapytania było Object[].',
    25: 'Dwa equal w jednym where znaczyłoby: jest Audi i jednocześnie Skoda, czyli nic. Metoda in jest krótsza niż or z dwoma warunkami i przyjmuje też listę z formularza.',
    26: 'Żadna marka nie należy do pustej listy. Hibernate nie pominie takiego warunku sam. Jeśli pusta lista ma znaczyć „bez filtra”, nie dodawaj tego warunku.',
    27: 'Obie odpowiedzi bywają poprawne, a kod nie zgadnie zamiaru użytkownika. Zapisz decyzję w teście, żeby za rok nikt jej przypadkiem nie zmienił.',
    28: 'To znak specjalny wzorca, który pasuje do dowolnego tekstu. Parametr przed tym nie chroni. Podaj trzeci argument: znak ucieczki, i oznacz nim % w tekście użytkownika.',
    29: 'Obie strony muszą być zamienione tak samo, a like pozwala szukać fragmentu. Samo equal na lower znajdzie tylko całą nazwę. HibernateCriteriaBuilder ma też ilike.',
    30: 'Przy jednym from select można pominąć, bo wiadomo, co zwrócić. Przy dwóch Hibernate nie zgaduje i zgłasza błąd. Dopisz select i warunek, który łączy obie encje.',
    31: '1000 aut i 100 salonów to 100 000 wierszy. Hibernate nie domyśli się klucza obcego, bo to ty układasz zapytanie. Zwykle zamiast drugiego from potrzebny jest join.',
    32: 'Tak samo jak join fetch w HQL. Zwykły join służy tylko do warunków i kolumn, a relacja nadal jest leniwa. Rodzaj złączenia, lewe czy zwykłe, wybierasz w obu osobno.',
    33: 'Criteria daje ten sam SQL co HQL, więc ma też te same pułapki. W logu pojawi się ostrzeżenie HHH90003004. Do stron z listami używaj paczek.',
    34: 'Tak samo jak update w SQL, bez ostrzeżenia. Sesja nie ma tu nic do rzeczy, bo polecenie idzie prosto do bazy. Sprawdzaj wynik executeUpdate() przed commit.',
    35: 'Brak filtrów znaczy „wszystko”, co przy liście jest wygodne, a przy usuwaniu tragiczne. Przed usuwaniem wymagaj co najmniej jednego filtra i sprawdź liczbę wierszy.',
    36: 'Wywołaj clear() i wczytaj dane ponownie. Stary obiekt mógłby przy następnym zapisie cofnąć zmianę. Wspólna transakcja nic nie zmienia, bo sesja nie śledzi takich poleceń.',
    37: 'O czasie decyduje zapytanie, indeksy i liczba wierszy. Złożenie klocków w Javie trwa ułamek milisekundy. Wolną wyszukiwarkę naprawiaj więc przez EXPLAIN.',
    38: 'Czytelność też się liczy, bo kod czyta się częściej, niż pisze. Criteria umie sumy i relacje, tylko dłużej się ją czyta. Stałe zapytania pisz w HQL.',
    39: 'Dwa filtry to cztery kombinacje, więc prosty kod nadal wystarczy. Granica jest umowna. Przy pięciu filtrach kombinacji jest już 32 i Criteria się opłaca.',
    40: 'Każdy filtr jest albo go nie ma: 2 · 2 · 2 · 2 · 2. Częsta pomyłka to 25, czyli 5 razy 5. Szósty filtr znów podwoiłby liczbę, stąd potrzeba klocków.',
    41: 'Repozytorium musi rozszerzać JpaSpecificationExecutor. W środku dostajesz te same Root i CriteriaBuilder, więc wiedza z tej lekcji przyda się wprost.',
    42: 'Małe filtry łatwo nazwać i przetestować osobno. W odróżnieniu od dwóch where żaden nie zniknie, bo and tworzy nowy, wspólny warunek. Do bazy idzie jedno polecenie.',
    43: 'Często czytelniejsze niż Criteria, ale to dodatkowa zależność i kolejny krok budowania. Querydsl opiera się na encjach, a jOOQ na tabelach, więc wybór zależy od projektu.',
    44: 'get("price") mógłby zwrócić cokolwiek, więc kompilator przyjmuje typ, którego oczekuje metoda gt. Dopiero car.get(Car_.price) daje prawdziwe sprawdzenie typu.',
    45: 'equal przyjmuje dowolny obiekt, więc kompilator milczy. Hibernate zgłosi, że tekst nie pasuje do liczby. Dobrze, że nie zwróci po prostu pustej listy.',
    46: 'Obie granice się liczą, tak samo jak przy between w SQL. Gdy górna ma nie wchodzić, użyj ge i lt. Przy datach z godziną to bezpieczniejszy wybór.',
    47: 'between z null nie zwróci niczego, a gt zgubiłoby auta dokładnie za podaną cenę. Każda granica to osobny filtr: ge dla „od” i le dla „do”.',
    48: 'Pusta lista bez wyjaśnienia wygląda jak brak towaru, a pominięte filtry pokazują nie to, o co ktoś prosił. Błąd 500 sugeruje awarię. Komunikat pozwala poprawić zakres.',
    49: 'Jak przy where: nowe zastępuje stare, bez ostrzeżenia. Podaj wszystkie w jednym wywołaniu, np. orderBy(asc(cena), asc(id)). Kolejność argumentów to ich ważność.',
    50: 'Bez tego auta o tej samej cenie mogą przeskakiwać między stronami, a niektórych nikt nie zobaczy. Baza sama tego nie wymaga, więc błąd wychodzi dopiero u użytkownika.',
    51: 'Podzapytanie ma własny Root, select i where, jak osobne małe zapytanie. Musi powstać z głównego query, żeby móc odwołać się do jego wiersza.',
    52: 'Tak samo jak w HQL jest odporne na null, w odróżnieniu od not in. Zwykły join usunąłby właśnie te salony, których szukasz, a count nie może stać w where.',
    53: 'price nie jest ani w group by, ani w funkcji agregującej, a marka ma wiele cen. Napisz builder.min(cena) albo dodaj price do grupy. Criteria nie sprawdza tego wcześniej.',
    54: 'Po usunięciu powtórek nie wiadomo, której ceny użyć do sortowania. Dodaj to pole do wyniku albo zamień distinct na exists, wtedy powtórki w ogóle nie powstaną.',
    55: 'To zwykłe N+1, tylko zapisane klockami. Jedno zapytanie z in albo złączeniem rozwiąże sprawę. Budowa obiektów w Javie jest przy tym prawie darmowa.',
    56: 'To dodatek Hibernate, a nie część standardu JPA. Przydaje się, gdy masz długie, gotowe HQL i jeden zmienny filtr. Wynik toString() nie jest zapytaniem.',
    57: 'Zwykle wystarczy podać wartość wprost, bo i tak trafi do SQL jako ?. Nazwany parametr ma sens, gdy ta sama wartość występuje w kilku miejscach zapytania.',
    58: 'Zgubiony filtr nie rzuca wyjątku, widać go tylko w wynikach. Przy samym komplecie filtrów błąd jednego może się ukryć. Osobne przypadki od razu wskażą winnego.',
    59: 'Wszystkie wiersze i tak pasują, więc test nie widzi różnicy. Dodaj też wiersze, które mają zostać odrzucone. Dobry test musi umieć nie przejść.',
    60: 'To najczęstsza przyczyna. Druga: filtr był null, więc if go pominął. Indeks ani metamodel nie wpływają na treść zapytania, zmieniają tylko szybkość i wygodę.',
    61: 'Dla Javy "" to nie null, więc if przepuści filtr, a takiej marki nie ma. Użytkownik niczego nie wpisał, a dostał pustą listę. Sprawdzaj isBlank(), a nie tylko null.',
    62: 'Powstaje brand <> ?, a null nie spełnia takiego warunku. Po ludzku „nie Fiat” brzmi inaczej, stąd zaskoczenie. Dodaj or z isNull, jeśli takie auta mają być widoczne.',
    63: 'Zwykły join bez warunku i tak usuwa auta bez salonu, więc lista skraca się bez powodu. Twórz złączenie wewnątrz if tego filtra. Baza też będzie miała mniej pracy.',
    64: 'Auto z X i Y ma dwa pasujące wiersze. Dla encji Hibernate 6 usuwa powtórki sam, ale w select bez encji potrzebne jest distinct. Najczyściej: exists.',
    65: 'Jeden wiersz wyposażenia nie ma dwóch nazw, więc warunek nigdy nie jest prawdziwy. Wyjątku nie będzie. Potrzebne są dwa exists, po jednym na każdą rzecz.',
    66: 'Każde auto dociągnie swój salon osobno, gdy biblioteka JSON odczyta gettery. Wybieraj dane od razu do rekordu. Przy okazji nie pokażesz pól, których nikt nie powinien widzieć.',
    67: 'Np. „cena powyżej 0”. Sam filtr nie mówi nic o liczbie wyników. Ustaw też największy dozwolony rozmiar strony, bo użytkownik może poprosić o dowolny.',
    68: 'Math.min(size, 100) chroni pamięć serwera. Obcięcie w przeglądarce jest za późno, bo dane już zostały wczytane i przesłane. Limit ustala serwer, a nie klient.',
    69: 'Każdy indeks spowalnia zapis, więc zmierz, czego ludzie naprawdę szukają. Jeden wspólny pomaga głównie wtedy, gdy podano jego pierwszą kolumnę. Limit nie skróci szukania.',
    70: 'PostgreSQL ma je wbudowane, a duże sklepy używają osobnych wyszukiwarek. Zwykły indeks nie pomoże, gdy początek tekstu jest nieznany, więc like przegląda wszystko.',
    71: 'Odpowiednik „select new BrandRow(…)” w HQL. Rekord nie jest pilnowany przez sesję i ma tylko wybrane kolumny. Ich typy i kolejność muszą pasować do konstruktora.',
    72: 'Marka to tekst, więc zacznij od builder.createQuery(String.class). Typ w nawiasie zawsze mówi, co jest w jednym wierszu wyniku. multiselect służy do kilku kolumn.',
    73: 'Sprawdź import. Nazwy są takie same, a pakiety różne. Jeden zamienia się w fragment where, drugi to funkcja zwracająca true lub false, używana w strumieniach.',
    74: 'Zły import da niezrozumiały błąd kompilacji przy where. Komunikat mówi o niepasujących typach, a nazwa wygląda dobrze. Wtedy od razu zajrzyj na górę pliku.',
    75: 'Trzeba je przepisać na CriteriaBuilder albo HQL, więc to ważny punkt przy przejściu na nową wersję. Stare poradniki nadal je pokazują, dlatego sprawdzaj datę artykułu.',
    76: 'Nazwa metody, np. cheaperThan(15), tłumaczy warunek, a każdą da się sprawdzić testem. Podział na połowy niczego nie wyjaśnia. W Springu to naturalne miejsce na Specification.',
    77: 'Po dodaniu nowego filtra zawsze zajrzyj do logu: zobaczysz brakujący warunek albo zbędne złączenie. toString() obiektu zapytania SQL nie pokaże, bo SQL powstaje później.',
    78: 'Klocki można zagnieżdżać, tak jak nawiasy. Gdyby or objęło wszystko, wystarczyłby jeden spełniony warunek i filtry przestałyby zawężać. Drugie where skasowałoby pierwsze.',
    79: 'Argumenty where łączy AND, a or działa jak nawias. Dzięki temu nie musisz pamiętać, co ma pierwszeństwo. W tekście SQL o ten nawias trzeba zadbać samemu.',
    80: 'Kompilator pilnuje tylko typów w Javie. Reszta, np. brak pola w group by, wychodzi w testach. Dlatego każde zapytanie uruchom choć raz na prawdziwej bazie.',
    81: 'Z Car_.price kod przestałby się kompilować, a to lepsza wiadomość, bo przychodzi od razu. Nazwa kolumny nic tu nie zmienia: get() szuka pola w klasie.',
    82: 'Criteria łatwiej zrozumieć, gdy znasz odpowiednik w HQL. To samo dotyczy Specification, które na niej się opiera. HQL jest też krótsze, więc szybciej widać efekt.',
    83: 'Dopiero getResultList() wysyła SQL i pobiera wiersze z bazy. Wcześniej możesz jeszcze ustawić limit i pominięcie. Tak samo działa to przy HQL.',
    84: 'To zmienny obiekt: jeden wątek mógłby podmienić where drugiego. Budowa jest tania w porównaniu z zapytaniem do bazy. Współdzielić można SessionFactory.',
    85: 'Dodaj, że stałe zapytania piszesz w HQL, bo są czytelniejsze. Przed atakami HQL z parametrami chroni tak samo, a SQL jest identyczny, więc szybkość to nie argument.',
    86: 'Drugą wadę usuwa metamodel, bo nazwy sprawdza wtedy kompilator. Pierwszą łagodzą małe metody. Dodaj pułapkę z drugim where, to pokaże praktykę.',
    87: 'Powstaje przy kompilacji i daje bezpieczne nazwy oraz typy. Nie pomyl go ze schematem bazy: opisuje klasy Javy. Bez niego literówkę zobaczysz dopiero po uruchomieniu.',
    88: 'Wspomnij o dozwolonych polach sortowania i indeksach. Osiem filtrów to 256 kombinacji, więc metody findBy odpadają, a jedno HQL z „is null or” utrudnia bazie wybór indeksu.',
    89: 'Poproś o listę Predicate i o test z dwoma filtrami naraz. Test z jednym przechodzi, więc autor mógł nie zauważyć. Klient zobaczy auta innej marki, niż wybrał.',
    90: 'Użytkownik mógłby podać dowolne pole encji, także poufne, i z kolejności odgadnąć jego wartości. Hibernate odrzuci tylko pola, które nie istnieją.',
    91: 'Limit wyjaśnia różnicę tylko wtedy, gdy strona jest pełna, a następna istnieje. Tu któryś filtr jest w jednym zapytaniu, a w drugim nie. Buduj oba tą samą metodą.',
    92: 'Odznaczone pole to najczęściej „nieważne”, a nie „nie”. Dosłowny warunek promo = false ukryłby najlepsze oferty. Ustal to z zespołem i zapisz w teście.',
    93: 'Jedno po wiersze strony i jedno po liczbę wszystkich wyników. Filtry to tylko warunki w obu. Jeśli wyniki mają leniwe relacje, zapytań może być znacznie więcej.',
    94: 'Warunek price <= ? może wtedy użyć indeksu, a price / 100 <= ? już nie, bo baza musi liczyć każdy wiersz. Zamiana jednej liczby w Javie nic nie kosztuje.',
    95: 'Zapytanie zależy wtedy od konkretnej bazy: date_trunc jest w PostgreSQL, a gdzie indziej może nazywać się inaczej. Hibernate nie sprawdzi tej nazwy za ciebie.',
    96: 'Zapytanie zbudujesz z nich na nowo, także po zmianie encji. Gotowy SQL by się zestarzał, a lista numerów nie pokazałaby nowych aut. Wartości łatwo też wyświetlić.',
    97: 'Gdy jeden przepadnie, w wyniku pojawi się dodatkowe auto. Filtry sprawdzane pojedynczo działają nawet w kodzie z błędem, bo where jest wtedy wywołane tylko raz.',
    98: 'Pozostałe trzy zdania są odwrotnością prawdy: or() daje zero, drugie where zastępuje, a equal z null nic nie znajduje. Dlatego przy pustych filtrach używaj and.',
    99: 'To najważniejsza pułapka tej lekcji, bo nie ma przy niej wyjątku. Pusta lista filtrów zwraca wszystko, a nazwę w get("…") sprawdza dopiero działający program.',
    100: 'A gdy zapytanie jest stałe, zostań przy HQL. Criteria nie przyspiesza bazy, pomaga tylko bezpiecznie składać warunki. where przy każdym filtrze gubi poprzednie.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pusty formularz i zgubione auta', t: 'W bazie są cztery auta. Jedno nie ma salonu. Sprawdzamy, co robią klocki ustawione źle i dobrze.\n\n1. **`where` dwa razy.** Podano markę i cenę, a wynik zawiera też inną markę. Drugie `where` zastąpiło pierwsze.\n2. **Jedno `where` z listą.** Działają oba warunki.\n3. **Pusta lista warunków.** Wracają wszystkie auta. Dla wyszukiwarki to dobrze, byle z limitem.\n4. **`or()` bez warunków.** Nie wraca nic. Puste „lub” jest zawsze fałszywe, a puste „i” zawsze prawdziwe.\n5. **Sortowanie po mieście przez `get("dealer").get("city")`.** Auto bez salonu znika.\n6. **To samo przez `LEFT`.** Są wszystkie.\n7. **Ten sam SQL.** HQL i Criteria dają identyczny tekst polecenia. Dlatego szybkość nie jest powodem wyboru.', k: String.raw`import jakarta.persistence.*;
import jakarta.persistence.criteria.*;
import jakarta.persistence.criteria.Predicate;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Dealer {
    @Id Integer id;
    String city;
    Dealer() { }
    Dealer(Integer id, String city) { this.id = id; this.city = city; }
}

@Entity
class Car {
    @Id Integer id;
    String brand;
    Integer price;
    @ManyToOne(fetch = FetchType.LAZY) Dealer dealer;

    Car() { }
    Car(Integer id, String brand, Integer price, Dealer dealer) { this.id = id; this.brand = brand; this.price = price; this.dealer = dealer; }
}

interface Recipe { void build(CriteriaBuilder builder, CriteriaQuery<Car> query, Root<Car> car); }

static String lastSql;
static SessionFactory factory() {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .addAnnotatedClass(Dealer.class).addAnnotatedClass(Car.class);
    StatementInspector inspector = sql -> lastSql = sql;
    configuration.getProperties().put("hibernate.session_factory.statement_inspector", inspector);
    return configuration.buildSessionFactory();
}
static void show(SessionFactory factory, String title, Recipe recipe) {
    factory.inSession(session -> {
        CriteriaBuilder builder = session.getCriteriaBuilder();
        CriteriaQuery<Car> query = builder.createQuery(Car.class);
        Root<Car> car = query.from(Car.class);
        recipe.build(builder, query, car);
        System.out.println(title + ": " + session.createQuery(query).getResultList().stream().map(c -> c.brand + " " + c.price).toList());
    });
}

SessionFactory factory = factory();
factory.inTransaction(session -> {
    Dealer opole = new Dealer(1, "Opole"), gdynia = new Dealer(2, "Gdynia");
    session.persist(opole);
    session.persist(gdynia);
    session.persist(new Car(1, "Fiat", 10, opole));
    session.persist(new Car(2, "Fiat", 30, gdynia));
    session.persist(new Car(3, "Opel", 12, opole));
    session.persist(new Car(4, "Opel", 40, null));
});

show(factory, "1. dwa razy where", (b, q, car) -> {
    q.where(b.equal(car.get("brand"), "Fiat"));
    q.where(b.le(car.get("price"), 15));
    q.orderBy(b.asc(car.get("id")));
});
show(factory, "2. jedno where", (b, q, car) -> {
    List<Predicate> filters = new ArrayList<>();
    filters.add(b.equal(car.get("brand"), "Fiat"));
    filters.add(b.le(car.get("price"), 15));
    q.where(filters.toArray(Predicate[]::new));
});
show(factory, "3. bez filtrow", (b, q, car) -> q.where(new Predicate[0]).orderBy(b.asc(car.get("id"))));
show(factory, "4. puste or", (b, q, car) -> q.where(b.or()));
show(factory, "5. kropka", (b, q, car) -> q.orderBy(b.asc(car.get("dealer").get("city")), b.asc(car.get("id"))));
show(factory, "6. LEFT", (b, q, car) -> q.orderBy(b.asc(car.join("dealer", JoinType.LEFT).get("city")), b.asc(car.get("id"))));

show(factory, "7. Criteria", (b, q, car) -> q.where(b.equal(car.get("brand"), "Opel")).orderBy(b.asc(car.get("id"))));
String fromCriteria = lastSql;
factory.inSession(session -> session.createSelectionQuery("from Car c where c.brand = :brand order by c.id", Car.class).setParameter("brand", "Opel").getResultList());
System.out.println("   ten sam SQL co z HQL: " + fromCriteria.equals(lastSql));
factory.close();
// Wynik:
// 1. dwa razy where: [Fiat 10, Opel 12]
// 2. jedno where: [Fiat 10]
// 3. bez filtrow: [Fiat 10, Fiat 30, Opel 12, Opel 40]
// 4. puste or: []
// 5. kropka: [Fiat 30, Fiat 10, Opel 12]
// 6. LEFT: [Opel 40, Fiat 30, Fiat 10, Opel 12]
// 7. Criteria: [Opel 12, Opel 40]
//    ten sam SQL co z HQL: true`,
    grafika: { plik: 'hql-criteria', svg: ['tabele', { title: 'To samo w HQL i w klockach', alt: 'Tabela sześciu fragmentów zapytania zapisanych w HQL i w Criteria API: źródło, równość, nie więcej niż, zawieranie tekstu, lewe złączenie i sortowanie.', note: 'Czytaj od lewej: każdy kawałek tekstu ma swój klocek.', tables: [{ name: 'Słowniczek', cols: ['HQL', 'Criteria'], rows: [['from Car car', 'query.from(Car.class)'], ['car.brand = :brand', 'builder.equal(car.get("brand"), brand)'], ['car.price <= :max', 'builder.le(car.get("price"), max)'], ["car.name like '%a%'", 'builder.like(car.get("name"), "%a%")'], ['left join car.dealer d', 'car.join("dealer", JoinType.LEFT)'], ['order by car.price desc', 'builder.desc(car.get("price"))']], cell: { '4,1': 'net', '1,1': 'ok', '2,1': 'ok', '3,1': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wyszukiwarka aut', t: 'Formularz ma markę, cenę od–do i miasto. Lista wyników i licznik muszą mówić to samo, więc budujemy je z **jednej** metody.\n\n1. **Filtr to rekord.** Puste pola są `null` albo mają same spacje. Oba przypadki znaczą „nie filtruj”.\n2. **`conditions`** zwraca tablicę warunków. Miasto sięga przez relację. Gdy ktoś je wybrał, auta bez salonu i tak nie pasują, więc zwykłe złączenie jest tu dobre.\n3. **Złączenie tylko wtedy, gdy jest potrzebne.** Bez miasta zapytanie nie dotyka tabeli salonów.\n4. **Licznik** ma własne `Root`, ale te same warunki. Warunków z pierwszego zapytania nie wolno przenieść do drugiego, bo należą do innego `Root`.\n5. **Sortowanie z listy dozwolonych.** Nieznana nazwa daje sortowanie domyślne.\n6. **Na końcu `id` i limit**, jak przy każdej stronie wyników.\n\nSprawdź przynajmniej trzy rzeczy: brak filtrów, każdy filtr osobno i dwa naraz.', k: String.raw`import jakarta.persistence.*;
import jakarta.persistence.criteria.*;
import jakarta.persistence.criteria.Predicate;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Dealer {
    @Id Integer id;
    String city;
    Dealer() { }
    Dealer(Integer id, String city) { this.id = id; this.city = city; }
}

@Entity
class Car {
    @Id Integer id;
    String brand;
    Integer price;
    @ManyToOne(fetch = FetchType.LAZY) Dealer dealer;

    Car() { }
    Car(Integer id, String brand, Integer price, Dealer dealer) { this.id = id; this.brand = brand; this.price = price; this.dealer = dealer; }
}

record CarFilter(String brand, Integer min, Integer max, String city) { }

class CarSearch {
    private static final Set<String> SORTABLE = Set.of("price", "brand");
    private final SessionFactory factory;
    CarSearch(SessionFactory factory) { this.factory = factory; }

    private static boolean filled(String text) { return text != null && !text.isBlank(); }

    private Predicate[] conditions(CriteriaBuilder builder, Root<Car> car, CarFilter filter) {
        List<Predicate> list = new ArrayList<>();
        if (filled(filter.brand())) list.add(builder.equal(builder.lower(car.get("brand")), filter.brand().strip().toLowerCase()));
        if (filter.min() != null) list.add(builder.ge(car.get("price"), filter.min()));
        if (filter.max() != null) list.add(builder.le(car.get("price"), filter.max()));
        if (filled(filter.city())) list.add(builder.equal(car.join("dealer").get("city"), filter.city().strip()));
        return list.toArray(Predicate[]::new);
    }

    List<String> page(CarFilter filter, String sort, int number, int size) {
        return factory.fromSession(session -> {
            CriteriaBuilder builder = session.getCriteriaBuilder();
            CriteriaQuery<Car> query = builder.createQuery(Car.class);
            Root<Car> car = query.from(Car.class);
            query.where(conditions(builder, car, filter));
            query.orderBy(builder.asc(car.get(SORTABLE.contains(sort) ? sort : "price")), builder.asc(car.get("id")));
            return session.createQuery(query).setFirstResult((number - 1) * size).setMaxResults(size)
                    .getResultList().stream().map(c -> c.brand + " " + c.price).toList();
        });
    }

    long count(CarFilter filter) {
        return factory.fromSession(session -> {
            CriteriaBuilder builder = session.getCriteriaBuilder();
            CriteriaQuery<Long> query = builder.createQuery(Long.class);
            Root<Car> car = query.from(Car.class);              // nowe Root, te same warunki
            query.select(builder.count(car)).where(conditions(builder, car, filter));
            return session.createQuery(query).getSingleResult();
        });
    }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void show(CarSearch search, String title, CarFilter filter, String sort) {
    System.out.println(title + ": " + search.page(filter, sort, 1, 3) + " z " + search.count(filter));
}

SessionFactory factory = factory(Dealer.class, Car.class);
factory.inTransaction(session -> {
    Dealer opole = new Dealer(1, "Opole"), gdynia = new Dealer(2, "Gdynia");
    session.persist(opole);
    session.persist(gdynia);
    session.persist(new Car(1, "Fiat", 10, opole));
    session.persist(new Car(2, "Fiat", 30, gdynia));
    session.persist(new Car(3, "Opel", 12, opole));
    session.persist(new Car(4, "Opel", 40, null));
});
CarSearch search = new CarSearch(factory);

show(search, "bez filtrow", new CarFilter(null, null, null, null), "price");
show(search, "puste pola", new CarFilter("", null, null, "  "), "price");
show(search, "marka", new CarFilter(" fiat ", null, null, null), "price");
show(search, "marka i cena", new CarFilter("Fiat", null, 15, null), "price");
show(search, "miasto i cena", new CarFilter(null, 11, 50, "Opole"), "price");
show(search, "zle sortowanie", new CarFilter("Opel", null, null, null), "password");
System.out.println("strona 2: " + search.page(new CarFilter(null, null, null, null), "price", 2, 3));
factory.close();
// Wynik:
// bez filtrow: [Fiat 10, Opel 12, Fiat 30] z 4
// puste pola: [Fiat 10, Opel 12, Fiat 30] z 4
// marka: [Fiat 10, Fiat 30] z 2
// marka i cena: [Fiat 10] z 1
// miasto i cena: [Opel 12] z 1
// zle sortowanie: [Opel 12, Opel 40] z 2
// strona 2: [Opel 40]` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Działa tylko ostatni filtr.** `where` wywołano kilka razy. Zbierz warunki na liście.\n- **`Predicate` się nie kompiluje.** Zaimportowano `java.util.function.Predicate`.\n- **„Could not resolve attribute”.** Literówka w `get("…")` albo nazwa kolumny zamiast pola.\n- **Lista pokazuje 12 wyników, a licznik 40.** Licznik zbudowano bez tych samych filtrów.\n- **Błąd o nieznanym `Root` w liczniku.** Użyto warunków z innego zapytania. Zbuduj je od nowa.\n- **Auta bez salonu zniknęły po dodaniu sortowania.** Kropka przez relację. Użyj `JoinType.LEFT`.\n- **Wyszukiwarka nic nie znajduje przy pustym polu.** Formularz wysłał `""`, a kod sprawdza tylko `null`.\n- **Pusty formularz wczytał całą tabelę.** Brakuje `setMaxResults`.' },
];
