// 12/09 Typy osadzalne: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient ma ulicę, miasto i kod pocztowy. W Javie wygodnie trzymać je razem, w klasie `Address`. Czy to oznacza nową tabelę? Nie. Adres może być **częścią** tabeli klienta.\n\nPo tej lekcji będziesz umieć:\n\n- zamknąć kilka kolumn w jednym rekordzie,\n- użyć tego samego typu dwa razy w jednej encji,\n- przewidzieć, co wróci z bazy, gdy pola są puste,\n- zdecydować, czy coś jest częścią, czy osobną encją.' },
    2: { t: 'To klasa albo rekord, który jest **częścią** encji:\n\n- nie ma własnej tabeli,\n- nie ma własnego numeru `@Id`,\n- jego pola stają się kolumnami tabeli encji,\n- znika razem z encją.\n\nPrzy zapisie Hibernate rozkłada adres na kolumny i wysyła **jeden** `INSERT`. Przy odczycie składa go z powrotem z tego samego wiersza. Nie trzeba do tego `JOIN` ani osobnego zapytania.' },
    3: { t: 'Dwie osoby o imieniu Ala to **dwie różne osoby**. Mają różne numery, więc człowiek jest encją.\n\nDwie kartki z tekstem „Długa 1, Kraków” to **ten sam adres**. Liczy się tylko treść, więc adres jest wartością. Fachowo mówi się na to **value object**, czyli obiekt wartości.\n\nStąd prosty test: czy zapytasz „który to?”, czy „jaki to?”. Pierwsze pytanie wskazuje encję, drugie wartość.' },
    4: { t: 'W Javie są dwie klasy, a w bazie jedna tabela. Kolumny adresu stoją obok imienia, jakby pola były wpisane wprost do encji:' },
    5: { t: 'Rekord pasuje idealnie: ma gotowe `equals`, a jego pól nie da się zmienić. Wystarczy `@Embeddable`; `@Embedded` nad polem jest wtedy opcjonalne.\n\nW starszych projektach zobaczysz zwykłą klasę. Musi ona mieć konstruktor bez parametrów oraz `equals` i `hashCode` napisane na **wszystkich** polach. Bez nich dwa takie same adresy będą dla Javy różne:' },
    6: { t: 'Rekordu nie zmieniasz w środku. Wstawiasz nowy adres w całości, a Hibernate sam wyśle `UPDATE`. Porównuje przy tym treść, więc wstawienie takiego samego adresu niczego nie wyśle:' },
    7: { t: 'Tabela ma tylko kolumny, więc nie umie zapisać różnicy między „brak adresu” a „adres z pustymi polami”.\n\n- `address = null` zapisuje `NULL` we wszystkich kolumnach adresu.\n- Gdy wszystkie są `NULL`, przy odczycie dostaniesz **`null`**, a nie pusty adres.\n- Gdy choć jedna ma wartość, adres powstanie, a reszta pól będzie `null`.\n\nDlatego przed `customer.address.city()` sprawdź, czy adres istnieje.' },
    8: { t: 'Dwa pola typu `Address` chcą mieć kolumnę `street`. Hibernate zgłosi `MappingException` ze słowami „is duplicated”. Nadaj drugiemu adresowi własne nazwy. `name` to nazwa pola w Javie, a `@Column` podaje nową nazwę w bazie:' },
    9: { t: 'Najczęściej jako adres, kwotę z walutą, zakres dat, współrzędne i dane kontaktowe. Tego samego typu możesz użyć w wielu encjach, np. w kliencie, dostawcy i magazynie.\n\nDuża zaleta: reguły są w jednym miejscu. `Money.add` może pilnować, by nikt nie dodał złotych do euro. Taką metodę sprawdzisz szybkim testem bez bazy.\n\nTyp osadzalny świetnie nadaje się też na **kopię z danego dnia**: zamówienie pamięta adres i cenę z chwili zakupu, nawet gdy klient się przeprowadzi.' },
    10: { t: '- `BigDecimal` w rekordzie: zapisane `10.5` wraca jako `10.50`, a `equals` uważa je za **różne**. Ustal liczbę miejsc w konstruktorze.\n- Pole `int`, a w bazie `NULL` obok innej wypełnionej kolumny: wyjątek przy odczycie. Użyj `Integer`.\n- Sprawdzanie danych w konstruktorze rekordu działa też przy **odczycie**. Stare, złe dane przerwą wczytywanie.\n- Nowe pole w `Address` to nowa kolumna w **każdej** tabeli, która go używa.' },
    11: { t: 'Klasa z polami, które da się zmienić, pozwala na taką niespodziankę. Obie encje trzymają ten sam obiekt, więc Hibernate zapisze zmianę u obu:' },
    12: { t: 'Tu nie da się zmienić cudzego adresu, bo `ala.address` dostaje nowy obiekt. Wspólny rekord jest bezpieczny, skoro nikt nie może go zmienić.\n\nGdy musisz zostać przy zwykłej klasie, wstawiaj **kopię** adresu zamiast tego samego obiektu i nie dodawaj setterów, których nikt nie potrzebuje:' },
    13: { t: '- Nikt nie szuka tego osobno i znika z właścicielem: `@Embeddable`.\n- Ma własny numer albo wskazuje na to wielu właścicieli: osobna `@Entity`.\n- Lista prostych wartości, np. przystanki wycieczki: `@ElementCollection`, czyli druga tabela bez własnej encji.\n\nUwaga na ostatnie: usunięcie jednego elementu z listy może wysłać `DELETE` wszystkich wierszy i dodać resztę od nowa. Duże listy rób jako encje.\n\nZmiana zdania później kosztuje: z typu osadzalnego na encję trzeba przenieść dane w migracji. W drugą stronę, czyli zebranie istniejących kolumn w `@Embeddable`, bazy w ogóle nie rusza.' },
    14: { t: '- Pola, które zawsze chodzą razem, zamknij w rekordzie z `@Embeddable`.\n- Tabela zostaje ta sama, a kod jest czytelniejszy.\n- Encję poznajesz po numerze, a wartość po treści.\n- Dwa takie same typy w encji: `@AttributeOverride`.\n- Same puste kolumny wracają jako `null`.' },
  },
  o: {
    1: { A: 'Osobną encję z własną tabelą', C: 'Klucz obcy do tabeli address', D: 'Klasę pomocniczą, której się nie zapisuje' },
    2: { A: 'Dwie, bo są dwie klasy', C: 'Jedna, ale adres trafi do jednej kolumny' },
    3: { C: 'Własnych metod', D: 'Konstruktora z parametrami' },
    5: { A: 'Bo nie wymaga żadnej adnotacji', C: 'Bo sam tworzy osobną tabelę', D: 'Bo pozwala zmieniać pola bez setterów' },
    6: { A: 'Nie może, musi być klasa', B: 'Od 4', C: 'Od 5.0' },
    7: { B: 'Tworzy klucz obcy do adresu', C: 'Wyłącza zapis tego pola', D: 'Włącza leniwe wczytywanie' },
    8: { A: 'Hibernate sam uzna ją za osadzalną', D: 'Adres zapisze się jako tekst z toString' },
    12: { D: 'Oba pola będą zawsze takie same' },
    13: { A: '@Id nad jednym z adresów', C: '@Transient nad drugim adresem', D: '@Embedded nad oboma polami' },
    14: { B: 'Nazwą encji z adresem', C: 'Nową nazwą kolumny' },
    16: { B: 'Tak, gdy klient ma dwa adresy', D: 'Nie, Hibernate wyśle osobny SELECT' },
    18: { C: 'session.merge(address)' },
    24: { D: 'Zwiększyć precision kolumny w bazie' },
    25: { A: 'Bo baza wymaga dwóch kolumn', C: 'Bo zapytania będą szybsze', D: 'Bo BigDecimal nie da się zapisać samodzielnie' },
    26: { B: 'Zwrócić pierwszą kwotę bez zmian', C: 'Zwrócić null' },
    27: { B: 'Nic, zmienia kwotę w środku', C: 'Ten sam obiekt po zmianie', D: 'Samą liczbę bez waluty' },
    28: { A: 'Tylko wtedy, gdy sam piszesz new', B: 'Przy tworzeniu tabeli', D: 'Przy każdym odczycie pola city()' },
    31: { C: 'Kolumnę z imieniem i nazwiskiem' },
    32: { A: 'Osobną encję Location', B: 'Jedną kolumnę tekstową', D: 'Dwie encje połączone kluczem' },
    33: { C: 'Zostaje z pustym kluczem obcym' },
    34: { A: 'Tak, wystarczy rekord z datą', C: 'Tak, Hibernate doda kolumny w miarę potrzeb' },
    35: { B: 'Zapisuje je w jednej kolumnie', C: 'Dodaje po kolumnie na każdy adres', D: 'Zmienia Address w encję' },
    37: { A: 'Użyć StatelessSession do usuwania', C: 'Wywołać flush po usunięciu', D: 'Dodać @Embedded nad listą' },
    38: { A: 'Nic, tak działa każda kolekcja', B: 'Zmienię List na zwykłą tablicę' },
    39: { B: 'Tak, jednym zapytaniem z JOIN', C: 'Tak, bo nie jest encją', D: 'Nie, trzeba ją wczytać osobnym HQL' },
    40: { D: 'Hibernate otworzy sesję i policzy' },
    41: { A: 'Nie, dozwolony jest jeden poziom', C: 'Tak, ale powstanie druga tabela', D: 'Tylko gdy oba są rekordami' },
    42: { C: 'Trzy: w rekordzie i w obu encjach' },
    43: { B: 'Nic, rekord nie ma tabeli', C: 'Zmienia się tylko tabela address' },
    44: { A: 'Rekord nie może być null', B: 'Brakuje @AttributeOverride', D: 'Hibernate zapisuje pusty tekst zamiast NULL' },
    45: { A: 'W kontrolerze, który pyta', C: 'W repozytorium klientów', D: 'W każdej encji z adresem' },
    46: { C: 'Tylko te bez parametrów' },
    47: { B: 'Hibernate dopasuje kolumny po kolejności', C: 'Pola zostaną puste', D: 'Adres będzie zawsze null' },
    48: { A: 'Rekord nie ma żadnego konstruktora', B: 'To tylko zwyczaj z JavaBeans', D: 'Rekordów Hibernate nie odczytuje, tylko zapisuje' },
    49: { A: 'Zapisze się w osobnej tabeli', C: 'Zapisze się, ale nie wczyta' },
    50: { B: 'Dodam nowe kolumny i zostawię stare', C: 'Użyję @Transient i zwykłego SQL' },
    51: { C: 'W każdym zapytaniu HQL', D: 'Nie da się, potrzebne są dwa rekordy' },
    52: { A: 'Osobne indeksy dla każdego adresu', B: 'Kolumny z nazwą encji na początku', D: 'Osobną tabelę dla każdego typu osadzalnego' },
    53: { A: 'order by city', C: 'order by Address.city', D: 'join c.address a order by a.city' },
    55: { D: 'Object[].class' },
    56: { A: 'Tak, jak każdy wynik zapytania', B: 'Tak, ale tylko w transakcji', D: 'Tak, jeśli jest rekordem' },
    57: { C: 'Tak, ale relacja będzie tylko do odczytu', D: 'Tylko gdy ma własny @Id' },
    58: { B: 'Bez różnicy, baza i tak czyta wiersz', C: 'JSON, bo zajmuje jedną kolumnę' },
    59: { B: '@AttributeOverride na city', C: '@ElementCollection z miastami', D: '@Id na kolumnie city' },
    60: { B: 'W @Embedded nad polem', D: 'W rekordzie, przez @Column(index = true)' },
    61: { A: 'Nic, Hibernate przeniesie je przy starcie', C: 'Zmienić nazwy istniejących kolumn', D: 'Dodać @Id do tabeli klienta' },
    62: { A: 'Adres ma więcej niż trzy pola', B: 'Zapytania o miasto są częste', C: 'Rekord ma dodatkowe metody' },
    63: { D: 'Osobną encję wspólną z klientem' },
    64: { A: 'Bo cena nie jest encją', B: 'Bo klucz obcy zajmuje więcej miejsca', D: 'Bo produktu z zamówienia nie da się wczytać' },
    65: { A: 'Te, które mają ten sam typ', C: 'Wszystkie poza numerem', D: 'Te, które są rzadko używane' },
    66: { B: 'Tak, dodaje kolumnę z nazwą typu', C: 'Tak, każdy typ dostaje własny klucz' },
    67: { B: 'Zapisać i odczytać w tej samej sesji', C: 'Sprawdzić samo equals rekordu', D: 'Sprawdzić, czy zapis nie rzucił wyjątku' },
    68: { A: 'Strefę czasową bazy', B: 'Kolejność kolumn w tabeli', D: 'Brak equals w rekordzie Money' },
    69: { A: 'Lista trafi po przecinku do jednej kolumny', C: 'Pole zostanie pominięte bez błędu', D: 'Każdy tekst dostanie własną kolumnę' },
    70: { A: 'O osobnym @Id dla każdego', B: 'O zamianie dat na tekst', C: 'O połączeniu ich w jedną listę' },
    71: { B: 'Hibernate zamieni ją na SQL', C: 'Baza wywoła ją przy zapisie', D: 'Dla wielu wierszy będzie szybsza niż SQL' },
    72: { A: 'Nie, kluczem może być tylko tekst', B: 'Tak, nawet bez equals i hashCode', D: 'Tak, ale dopiero po zapisaniu w bazie' },
    73: { A: 'Niczym, to dwie nazwy tego samego', C: 'Pierwszy ma tabelę, drugi nie', D: 'Drugi działa tylko z rekordami' },
    74: { A: 'Nie, klucz musi być jedną liczbą', B: 'Nie, to dodatek do relacji', C: 'Tak, zapisuje klucz w drugiej tabeli' },
    75: { B: 'Nie, @Embeddable blokuje zamianę na JSON', C: 'Tak, i trzeba dodać mu @Id', D: 'Nie, rekordu nie da się odczytać z JSON' },
    76: { B: 'Długa 1, Kraków', D: 'Address(Długa 1, Kraków)' },
    77: { A: 'Tabela zamieni wartości kolumn', C: 'Zapytania po c.address.city', D: 'Nic, kompilator wykryje zamianę' },
    78: { A: 'Sprawdzać w equals, które pole jest które', B: 'Dodać komentarz nad rekordem', C: 'Ustawić pola w kolejności alfabetycznej' },
    79: { B: 'Tak, puste kolumny znikają', C: 'Tak, do jednej na typ', D: 'Tak, ale tylko przy rekordzie' },
    80: { A: 'Czy dodać @AttributeOverride', B: 'Czy zmienić rekordy na klasy', D: 'Czy włączyć component-path' },
    86: { B: 'Tak, zapisze się bez właściciela', C: 'Tak, jeśli klient jest już zapisany' },
    87: { B: 'Encja jest zmienna, a wartość ma tabelę', C: 'Encja jest klasą, a wartość tekstem', D: 'Niczym, to nazwy z różnych bibliotek' },
    88: { A: 'Do nadpisania gettera w encji', B: 'Do usunięcia zbędnych kolumn', D: 'Do zmiany typu osadzalnego w osobną encję' },
    89: { A: 'Zawsze @OneToOne, bo adres to osobna klasa', C: 'Zawsze @Embeddable, bo jest szybsze', D: 'Żadne, adres to jedna kolumna tekstowa' },
    90: { A: 'Nie działa z tekstem', B: 'Wymaga własnego @Id w elemencie', C: 'Nie usuwa elementów razem z encją' },
    91: { D: 'data rejestracji' },
    92: { A: 'Dobrze, bo nowe pola nie wymagają migracji', B: 'Mapy nie wolno używać w encji', D: 'Dobrze, mapa też sprawdzi typy pól' },
    93: { A: 'Nie, potrzebny jest setter', C: 'Tak, ale tylko przy zapisie', D: 'Tylko gdy Address jest rekordem' },
    94: { A: 'Zmiana nazw kolumn na angielskie', B: 'Przeniesienie adresów do osobnej tabeli', C: 'Usunięcie starych kolumn po godzinach pracy' },
    95: { B: 'Czy w tabeli powtarza się miasto', C: 'Czy migracja uruchomiła się dwa razy', D: 'Czy dwie encje używają typu Address' },
    96: { A: 'where c.city = :city', B: 'where Address.city = :city', D: 'join Address a on a.city = :city' },
    97: { A: 'Tak, powstanie nowa kolumna', C: 'Tak, gdy metoda zwraca tekst', D: 'Tylko gdy nazwa zaczyna się od get' },
    98: { A: 'duży, by zmieścić wszystkie dane encji', B: 'zmienny, z setterem dla każdego pola', C: 'wspólny dla całej firmy, z polami na każdą okazję' },
    100: { A: 'Każda klasa w Javie powinna mieć tabelę', B: 'Każde pole powinno mieć osobny typ', D: 'Typy osadzalne przyspieszają bazę, bo dzielą tabelę' },
  },
  w: {
    1: 'Pola adresu staną się kolumnami tabeli tej encji, w której go użyjesz. Osobna klasa w Javie nie oznacza osobnej tabeli: tę tworzy dopiero @Entity. Bez encji taki adres nigdzie się nie zapisze.',
    2: 'Tabela customer dostanie dodatkowe kolumny street i city, a tabeli address nie będzie. Klucz obcy też nie jest potrzebny, bo dane leżą w tym samym wierszu. Dwie klasy to podział tylko w Javie.',
    3: 'Nie potrzebuje numeru, bo nigdy nie istnieje bez swojej encji i odczytujesz go zawsze przez nią. Metody i konstruktor może mieć normalnie, a nawet warto trzymać w nim reguły.',
    4: 'Hibernate odczytał wiersz klienta i złożył adres z kolumn street i city. Tabela address nie istnieje i nie jest potrzebna. Metoda city() to zwykły odczyt składnika rekordu.',
    5: 'Wartość poznaje się po treści, a rekord właśnie tak porównuje: dwa adresy z tą samą treścią są od razu równe. Niezmienność chroni przed zmianą cudzego adresu. Tabeli rekord sam nie tworzy.',
    6: 'Od tej wersji Hibernate umie utworzyć obiekt przez konstruktor ze wszystkimi wartościami. Wcześniej potrzebował pustego konstruktora, dlatego w starszych projektach zobaczysz zwykłe klasy.',
    7: 'Gdy klasa ma już @Embeddable, adnotacja nad polem jest opcjonalna, ale od razu tłumaczy, że to część tabeli. Klucza obcego nie tworzy: to robią relacje, np. @ManyToOne.',
    8: 'Hibernate nie wie, jak zapisać ten typ w kolumnie, i mówi o tym od razu, zamiast po cichu pominąć pole. Najczęściej brakuje samego @Embeddable. toString nigdy nie jest używany do zapisu.',
    9: 'Przy zapisie wszystkie kolumny adresu dostały NULL, więc przy odczycie Hibernate nie ma z czego zbudować adresu i oddaje null. Zapis się udaje, bo kolumny pozwalają na brak wartości.',
    10: 'W tabeli zostają same NULL, tak jak przy braku adresu, i nikt już nie odróżni tych dwóch sytuacji. Hibernate wybiera null. Obiekt w pamięci przed zapisem był więc inny niż po odczycie.',
    11: 'address jest null, więc nie ma na czym wywołać city(). To najczęstsza pomyłka z typami osadzalnymi, bo pusty adres wydaje się obiektem. Sprawdź go wcześniej albo zwróć Optional.',
    12: 'Oba adresy chcą kolumn street i city, a tabela może mieć tylko jedną o danej nazwie. Hibernate wykrywa to przy starcie, zanim cokolwiek zapisze. To dobrze: ciche nadpisanie byłoby gorsze.',
    13: 'Dla każdego pola drugiego adresu podajesz nową kolumnę, np. work_city. Samo @Embedded nie zmienia nazw, a @Transient usunąłby adres z zapisu. Pierwszy adres może zostać przy nazwach domyślnych.',
    14: 'name wskazuje, które pole nadpisujesz, więc to nazwa z Javy. Nową nazwę kolumny podajesz w drugiej części: @Column(name = "work_city"). Pomylenie tych dwóch miejsc to częsty błąd.',
    15: 'Kraków mają Ala i Ela, więc wynik to 2. Do pola adresu dochodzisz kropką, tak jak w Javie. Złączenie tabel nie jest potrzebne, bo miasto leży w wierszu klienta.',
    16: 'Kropka w HQL wygląda jak przejście do innej tabeli, ale tu jest tylko zapisem drogi do kolumny. To jedna z zalet typu osadzalnego. Przy osobnej encji Address Hibernate dodałby JOIN.',
    17: 'Hibernate zamienia to na porównanie każdej kolumny adresu: ulicy i miasta. Pasuje tylko Olek. Uważaj na pola null w takim parametrze: w SQL zwykłe porównanie z NULL nigdy nie jest prawdą.',
    18: 'Pola rekordu są niezmienne i nie ma on setterów, więc pierwsze dwa zapisy się nie skompilują. merge działa tylko na encjach. Hibernate zauważy nową wartość w polu i wyśle UPDATE.',
    19: 'Hibernate porównuje wartości pól, a nie to, czy obiekt jest nowy. Adres ma tę samą treść, więc nie ma czego zmieniać. Dzięki temu możesz spokojnie wstawiać rekordy z formularza.',
    20: 'Hibernate zagląda do środka typu osadzalnego i porównuje jego kolumny ze stanem z odczytu, więc wykrywa także taką zmianę. Działa to dla zwykłych klas, ale ułatwia też pomyłki ze wspólnym obiektem.',
    21: 'Oba namioty wskazują na jeden zmienny obiekt, więc zmiana dotyczy obu i obie trafią do bazy. Żaden wyjątek nie ostrzega. Rekord by na to nie pozwolił, bo nie da się zmienić jego pola.',
    22: 'Klasa bez equals porównuje, czy to ten sam obiekt, a tu są dwa. Rekord porównuje treść. W zwykłej klasie osadzalnej napisz equals i hashCode na wszystkich polach.',
    23: 'Kolumna ma dwa miejsca po przecinku, więc z bazy wraca 10.50, a BigDecimal.equals porównuje też liczbę miejsc. Kwota jest ta sama, a wynik false. compareTo uznałoby je za równe.',
    24: 'Każdy obiekt ma wtedy tę samą liczbę miejsc, także ten nowy, jeszcze niezapisany. double gubi dokładność groszy, a == porównuje obiekty. Najlepiej zrobić to w konstruktorze rekordu.',
    25: 'Gdy waluta leży osobno, łatwo o niej zapomnieć i dodać dwie różne. Wspólny typ zmusza do podania obu i daje miejsce na metodę add, która to sprawdzi. Szybkość się nie zmienia.',
    26: 'Przeliczenie wymaga kursu, a tego Money nie zna. Dodanie samych liczb dałoby wiarygodny, ale zły wynik, a null tylko przesunie kłopot. Głośny błąd od razu wskaże miejsce pomyłki.',
    27: 'Stara kwota zostaje bez zmian, więc nikt inny, kto ją trzyma, się nie zdziwi. Uwaga na częsty błąd: samo price.add(x) nic nie da, trzeba przypisać wynik.',
    28: 'Hibernate też tworzy rekord przez konstruktor, gdy odczytuje wiersz. Stare błędne dane przerwą więc wczytywanie, czasem całej listy. Najpierw popraw dane w bazie, a potem dodaj sprawdzanie.',
    29: 'Miasto jest wypełnione, więc Hibernate próbuje zbudować obiekt, a int nie może być puste. Zera nie wstawi, bo byłoby zmyśloną daną. Użyj Integer albo NOT NULL w bazie.',
    30: 'Wszystkie kolumny są NULL, więc obiekt w ogóle nie powstaje i nie ma problemu z int. Wyjątek pojawia się dopiero, gdy choć jedna z pozostałych kolumn ma wartość. Dlatego błąd bywa losowy.',
    31: 'Autor ma własny numer i istnieje niezależnie od jednej książki. Osadzony w książce powtarzałby się w wielu wierszach, a zmiana jego opisu wymagałaby poprawienia wszystkich.',
    32: 'To dwie liczby, które bez siebie nie mają sensu, a nikt nie szuka „współrzędnych numer 5”. Osobna encja dołożyłaby tabelę i JOIN bez korzyści. Tekst utrudniłby liczenie odległości.',
    33: 'Adres to tylko kolumny w wierszu klienta, więc jeden DELETE usuwa wszystko. Nie trzeba kaskady ani drugiego polecenia. Jeśli adres ma przetrwać klienta, powinien być osobną encją.',
    34: 'Liczba adresów się zmienia, a liczba kolumn w tabeli nie. Dwadzieścia zestawów kolumn i tak nie wystarczy na dwudziesty pierwszy. Najlepsza będzie encja z adresem, datami i kluczem klienta.',
    35: 'Lista nie zmieści się w kolumnach wiersza, więc trafia do drugiej tabeli. Jej wiersze wskazują na właściciela, ale nie mają własnego numeru. Encja z Address przez to nie powstaje.',
    36: 'Dwa SELECT, jeden DELETE wszystkich przystanków i dwa INSERT pozostałych. Zwykła lista nie ma klucza wiersza, więc Hibernate nie wie, który usunąć. Przy 10 000 elementów to już tysiące poleceń.',
    37: 'Wtedy wiersz ma klucz i można zmienić tylko jego. @OrderColumn zapisuje pozycję na liście, a encja ma własny numer. Usunięcie z początku długiej listy nadal przesuwa jednak pozycje.',
    38: 'Każdy element zyska numer, więc zmiana jednego nie ruszy reszty, a listę da się czytać stronami. @ElementCollection pasuje do krótkich list, które rzadko się zmieniają.',
    39: 'Kolekcje domyślnie czekają, aż ich użyjesz, bo leżą w drugiej tabeli i kosztują osobne zapytanie. Po zamknięciu sesji zobaczysz więc LazyInitializationException. Pojedynczy adres wczytuje się od razu.',
    40: 'Sesja się skończyła, zanim ktoś zapytał o przystanki, więc lista nie ma danych i nie ma skąd ich wziąć. Zero byłoby kłamstwem. Odczytaj listę w sesji albo pobierz ją przez join fetch.',
    41: 'W HQL piszesz wtedy c.contact.address.city, a kolumny nadal leżą w jednej tabeli. Dwa poziomy zwykle wystarczą. Głębsze zagnieżdżenie trudniej czytać i nadpisywać nazwy kolumn.',
    42: 'Każda tabela ma własne kolumny, ale kod Javy jest wspólny. Poprawka reguły w Address działa od razu wszędzie. To główna korzyść w porównaniu z przepisywaniem pól do każdej encji.',
    43: 'Rekord jest jeden, ale jego kolumny są w pięciu tabelach. Przygotuj migrację dla każdej z nich. Wygoda wspólnego typu ma tę cenę: mała zmiana w Javie jest większą zmianą w bazie.',
    44: 'Brak adresu to NULL w każdej jego kolumnie, a reguła NOT NULL dotyczy kolumny, nie adresu. Jeśli adres jest opcjonalny, sprawdzaj miasto w konstruktorze rekordu zamiast w kolumnie.',
    45: 'Adres zna potrzebne dane, a skorzystają z tej metody wszystkie encje, które go mają. W kontrolerze reguła szybko powstałaby w kilku kopiach. Łatwo ją też sprawdzić testem bez bazy.',
    46: 'W rekordzie kolumnami stają się składniki z nagłówka: street i city. Metody takie jak isInPoland() są tylko zachowaniem i wolno je swobodnie dodawać. Wynik metody policzysz zawsze z pól.',
    47: 'Hibernate najpierw tworzy pusty obiekt, a potem ustawia pola, więc potrzebuje konstruktora bez parametrów. Zapis mógł działać, bo obiekt tworzyłeś sam. Dodaj taki konstruktor albo użyj rekordu.',
    48: 'Zwykły obiekt powstaje pusty i dopiero potem dostaje wartości pól. Pól rekordu nie da się ustawić później, więc Hibernate podaje mu wszystko od razu. Konstruktor może być package-private.',
    49: '@Transient oznacza: to pole nie należy do bazy. Kolumny nie powstaną, a po odczycie pole będzie null. Przydaje się dla wartości liczonych w Javie, np. odległości od sklepu.',
    50: 'Kod zostaje po angielsku, a mapowanie pasuje do istniejącej tabeli. Zmiana bazy mogłaby zepsuć inne programy, które z niej korzystają. Do tego właśnie służy @Column: oddziela obie nazwy.',
    51: 'Zmiana w Address dotyczyłaby obu tabel, a tu każda ma inne nazwy. @AttributeOverride działa tylko w tej encji, w której go zapisano. Drugi identyczny rekord to niepotrzebna kopia.',
    52: 'Nazwa pola, np. home, trafia na początek kolumny, więc dwa adresy nie mają konfliktu. W gotowym projekcie zmieniłoby to jednak nazwy wielu kolumn, a dane zostałyby w starych.',
    53: 'Zapisujesz drogę do pola, tak jak w warunku where: od klienta przez adres do miasta. Samo city nie wystarczy, bo klient takiego pola nie ma. JOIN jest zbędny.',
    54: 'Ulice alfabetycznie: Długa, Krótka, Nowa. Malejąco pierwsza jest Nowa 3, czyli Ela. Sortować można po każdej kolumnie adresu, bo dla bazy to zwykłe kolumny.',
    55: 'Hibernate złoży z kolumn gotowe rekordy, więc wynik ma typ List<Address>. Customer.class nie pasuje do tego, co wybiera select. Object[] zobaczysz, gdy wybierzesz kilka osobnych wartości.',
    56: 'Address nie ma numeru, więc sesja nie wiedziałaby, który wiersz poprawić. Taki wynik to tylko dane do czytania. Zmieniasz adres przez encję, do której należy.',
    57: 'Klucz obcy trafia do tabeli encji, tak samo jak zwykłe kolumny adresu. To rzadsze, ale dozwolone, np. adres z odwołaniem do kraju. Zacznij od prostych pól, bo relacje komplikują zapytania.',
    58: 'Zwykła kolumna ma prosty indeks, typ i warunki. W JSON też da się szukać, ale zapis zależy od bazy i trudniej pilnować poprawności. JSON pasuje do danych o zmiennym kształcie.',
    59: 'Kolumna z typu osadzalnego to zwykła kolumna, więc indeks działa tak samo jak na każdej innej. Sama nazwa ani adnotacja mapowania niczego nie przyspieszą. Potwierdź zysk przez EXPLAIN.',
    60: 'Indeks należy do tabeli, a typ osadzalny własnej tabeli nie ma. Każda encja z Address decyduje więc sama. W projekcie produkcyjnym i tak dodasz go w migracji.',
    61: 'Potrzebna jest migracja: nowa tabela, kopia danych, klucz obcy, a na końcu usunięcie starych kolumn. Hibernate zmieni najwyżej kształt tabel, danych nie przeniesie. Zrób to w kilku krokach.',
    62: 'Na przykład siedziba firmy, do której należy stu pracowników: jedna poprawka zamiast stu. Liczba pól, metody ani częste szukanie nie wymagają encji. Decyduje własne życie danych.',
    63: 'Klient może się przeprowadzić, a stare zamówienie ma zostać bez zmian, bo paczka pojechała pod dawny adres. Klucz obcy pokazałby dzisiejszy. Tu powtórzenie danych jest zamierzone.',
    64: 'Suma dawnego zamówienia nie może się zmieniać razem z cennikiem, bo klient zapłacił konkretną kwotę. Odwołanie do produktu też zostaw, przyda się do nazwy i zdjęcia.',
    65: 'Ulica, miasto i kod to dobry zestaw: podajesz je razem i razem zmieniasz. Wspólny typ String nic nie mówi o znaczeniu. Jeśli trudno znaleźć nazwę dla grupy, to zły podział.',
    66: 'Hibernate widzi te same kolumny, tylko w Javie są inaczej ułożone. To bezpieczne porządki w kodzie. Sprawdź je trybem validate, który porówna mapowanie z tabelą.',
    67: 'Ta sama sesja oddałaby obiekt z pamięci, bez sprawdzenia kolumn, więc test przeszedłby nawet przy złym mapowaniu. Dopiero odczyt w nowej pokazuje, co naprawdę jest w bazie.',
    68: 'Dane zapisane jako 10.5 wracają jako 10.50, a equals uważa je za różne. Kwoty z dwoma miejscami przechodzą, stąd „czasem”. Ustal skalę w Money albo porównuj przez compareTo.',
    69: 'Kolumna przechowuje jedną wartość, a lista ma ich dowolnie wiele. Hibernate 6 może użyć typu tablicowego, jeśli baza go zna. Wolisz osobną tabelę? Użyj @ElementCollection i wybierz to świadomie.',
    70: 'Sytuacja jest taka sama jak przy dwóch adresach: oba okresy chcą kolumn start i end. Nadpisz nazwy drugiego przez @AttributeOverride, np. stay_start i stay_end.',
    71: 'Okres zna obie daty, więc reguła jest w jednym miejscu, a test nie potrzebuje bazy. Hibernate nie umie jednak zamienić metody na SQL. Dla wielu wierszy napisz warunek w zapytaniu.',
    72: 'Mapa szuka przez hashCode i equals, więc bez nich nie znajdzie takiego samego adresu. Zmienna klasa jako klucz jest ryzykowna: po zmianie pola mapa jej nie odnajdzie. Zapis w bazie nie ma znaczenia.',
    73: 'Klient „ma” adres, a nie „jest” adresem. Pola wspólne dla wielu encji, jak data utworzenia, często daje się przez dziedziczenie. Żadne z nich nie ma własnej tabeli.',
    74: 'Klucz z dwóch pól zapisuje się w rekordzie z @Embeddable, a w encji oznacza @EmbeddedId. Kolumny nadal są w tej samej tabeli. Potrzebne jest poprawne equals, a rekord już je ma.',
    75: 'Technicznie to zwykły rekord, więc zadziała. Kłopot przychodzi później: zmiana kolumny zmieniłaby też odpowiedź dla klientów API. Gdy tabela i API zaczną się różnić, rozdziel je.',
    76: 'Rekord ma gotowe toString z nazwą typu i składnikami. Zapis Address@1a2b dałaby zwykła klasa bez własnego toString. Uważaj, by nie wypisywać tak danych prywatnych do logu.',
    77: 'Oba pola to tekst, więc kompilator nie zauważy zamiany i ulica trafi do miasta. Odczyt z bazy jest bezpieczny, bo Hibernate korzysta z nazw. Ryzykowne są twoje własne wywołania new.',
    78: 'Gdy ulica i miasto mają różne typy, zamiana się nie skompiluje. Fabryka z jasną nazwą też pomaga. Przy dwóch polach zwykle wystarczy uwaga i test, przy ośmiu pomocny jest budowniczy.',
    79: 'Tabela wygląda tak samo, jakby pola były w encji: ma tyle samo kolumn i zajmuje tyle samo miejsca. Zysk jest w czytelności i wspólnych regułach. Baza tej zmiany nie zauważy.',
    80: 'Szeroki wiersz wczytuje się cały przy każdym find, nawet gdy potrzebujesz tylko nazwy. Typy osadzalne porządkują kod, ale nie odchudzą tabeli. Może część danych żyje własnym życiem?',
    81: 'Warunek jest prawdziwy, gdy wszystkie kolumny adresu mają NULL, a tak jest tylko u Olka. Hibernate sam rozpisuje to na street is null and city is null. Pojedynczą kolumnę sprawdzisz przez c.address.city.',
    82: 'Rekordu nie zmieniono, tylko podstawiono nowy: pole encji można przestawić, a pól rekordu nie. Dirty checking zobaczył inną wartość i commit wysłał UPDATE. Ulicę przepisano ze starego adresu.',
    83: 'Kolumna ma dwa miejsca po przecinku, więc baza oddaje 12.50. Wartość jest ta sama, zmienił się zapis. Na ekranie to nie przeszkadza, ale equals i wypisany tekst będą inne niż przed zapisem.',
    84: 'Przystanki leżą w drugiej tabeli, ale w Javie to zwykła lista. Sesja jest jeszcze otwarta, więc przy size() Hibernate je doczyta. Po jej zamknięciu ten sam kod rzuciłby wyjątek.',
    85: 'Zapytanie from potrzebuje encji, bo tylko ona ma tabelę. Pytasz więc właściciela: select c.address from Customer c. Hibernate zgłosi błąd już przy tworzeniu zapytania.',
    86: 'Hibernate zgłosi, że nie zna takiej encji, bo sam adres nie ma ani tabeli, ani numeru. Ustaw go w kliencie i zapisz klienta. Jeśli chcesz zapisywać adresy osobno, zrób z nich encję.',
    87: 'Podaj przykład: dwie Ale to dwie osoby, ale dwa razy „Długa 1” to ten sam adres. Dodaj, że wartość najlepiej zrobić niezmienną i że w bazie jest częścią wiersza encji.',
    88: 'Najczęstszy przypadek to dwa adresy w jednej encji, drugi to stara tabela z innymi nazwami. Dodaj, że nadpisuje się pole typu, a nie kolumnę, i że działa to tylko w tej jednej encji.',
    89: 'Jedna tabela mniej, bez JOIN i bez osobnego zapisu. „Własne życie” to np. adres wspólny dla wielu osób albo szukany niezależnie. O wyborze decyduje znaczenie danych, a nie sama szybkość.',
    90: 'Elementy nie mają własnego numeru, więc trudno zmienić tylko jeden i Hibernate zapisuje kolekcję od nowa. Usuwanie razem z encją akurat działa samo. Przy dużych listach zaproponuj encję.',
    91: 'Typ powinien zbierać dane na jeden temat, a Contact mówi, jak się z kimś skontaktować. Pozostałe opisują historię lub tożsamość klienta. Obok adresu e-mail pasuje jeszcze telefon.',
    92: 'Pomyłka „citi” zamiast „city” da null dopiero w działającym programie. Rekord ma nazwane pola i typy, więc błąd zobaczysz przy kompilacji, a IDE samo podpowie nazwy.',
    93: 'Miejsce @Id mówi Hibernate, którędy ma sięgać do danych. Adnotacja nad polem oznacza czytanie i ustawianie pól bezpośrednio, więc settery są zbędne. Dzięki temu nie musisz otwierać encji na zmiany.',
    94: 'Baza się nie zmienia, więc można to zrobić małym krokiem i łatwo wycofać. Pozostałe zmiany ruszają dane i wymagają migracji. Po zmianie uruchom program z trybem validate.',
    95: 'Dwa takie same typy chcą tych samych kolumn. Może też być tak, że pole city jest jednocześnie w encji i w adresie. Komunikat dotyczy mapowania, a nie danych, więc tabeli nie sprawdzaj.',
    96: 'Droga prowadzi od encji przez pole address do city. Address nie jest encją, więc nie można go dołączyć ani pytać o niego wprost. Klient nie ma też własnego pola city.',
    97: 'Do tabeli trafiają pola, a nie zachowania. Uważaj tylko, gdy adnotacje są nad getterami: wtedy metoda get… wygląda jak kolumna. W rekordzie liczą się wyłącznie składniki z nagłówka.',
    98: 'Taki łatwo użyć w wielu encjach i sprawdzić w teście bez bazy. Typ z polami na każdą okazję ma mnóstwo pustych kolumn w każdej tabeli, a settery przywracają kłopot ze wspólnym obiektem.',
    99: 'W tabeli zostają same NULL, więc kod czytający adres powinien być gotowy na null. Pozostałe zdania są fałszywe: tabeli nie ma, rekord jest dozwolony, a zwykła lista bywa przepisywana w całości.',
    100: 'Tabela zostaje jedna i tak samo szybka, a w kodzie pojawia się nazwa i miejsce na reguły. Nie rób osobnego typu z każdego pola: zysk jest dopiero tam, gdzie dane naprawdę chodzą razem.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co wraca z bazy i kiedy jest UPDATE', t: 'Klient ma adres z dwóch kolumn. Zapisujemy trzech klientów i sprawdzamy, co z nich wróci. Potem liczymy polecenia `UPDATE`.\n\n1. **Pełny adres** wraca w całości. Rekord po odczycie jest równy temu sprzed zapisu, choć to inny obiekt.\n2. **Adres z samymi pustymi polami** wraca jako `null`. W tabeli są tylko dwie puste kolumny, więc nie da się odróżnić go od braku adresu.\n3. **Adres z jednym polem** wraca, a brakująca ulica jest `null`.\n4. **Wstawiamy taki sam adres.** Zero `UPDATE`. Hibernate porównuje treść.\n5. **Wstawiamy inny.** Jeden `UPDATE`, który dotyczy wiersza klienta. Osobnej tabeli z adresami nie ma.\n\nGdyby `Address` był zwykłą klasą bez `equals`, porównanie w punkcie 1 dałoby `false`.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Embeddable
record Address(String street, String city) { }

@Entity
class Customer {
    @Id Integer id;
    String name;
    Address address;

    Customer() { }
    Customer(Integer id, String name, Address address) { this.id = id; this.name = name; this.address = address; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Customer.class);
Address krakow = new Address("Dluga 1", "Krakow");
factory.inTransaction(session -> {
    session.persist(new Customer(1, "Ala", krakow));
    session.persist(new Customer(2, "Olek", new Address(null, null)));
    session.persist(new Customer(3, "Ewa", new Address(null, "Gdynia")));
});

factory.inSession(session -> {
    Address loaded = session.find(Customer.class, 1).address;
    System.out.println("1. rowny: " + loaded.equals(krakow) + ", ten sam obiekt: " + (loaded == krakow));
    System.out.println("2. " + session.find(Customer.class, 2).address);
    System.out.println("3. " + session.find(Customer.class, 3).address);
});

factory.inTransaction(session -> session.find(Customer.class, 1).address = new Address("Dluga 1", "Krakow"));
System.out.println("4. po takim samym: " + factory.getStatistics().getEntityUpdateCount());
factory.inTransaction(session -> session.find(Customer.class, 1).address = new Address("Nowa 5", "Krakow"));
System.out.println("5. po innym: " + factory.getStatistics().getEntityUpdateCount());

factory.inSession(session -> System.out.println("tabele: " + session.createNativeQuery("select table_name from information_schema.tables where table_schema = 'PUBLIC'", String.class).getResultList()));
factory.close();
// Wynik:
// 1. rowny: true, ten sam obiekt: false
// 2. null
// 3. Address[street=null, city=Gdynia]
// 4. po takim samym: 0
// 5. po innym: 1
// tabele: [CUSTOMER]`,
    grafika: { plik: 'co-wraca', svg: ['tabele', { title: 'Zapisany adres i adres po odczycie', alt: 'Tabela czterech przypadków zapisu adresu. Pełny adres wraca pełny. Adres null wraca jako null. Adres z samymi pustymi polami też wraca jako null. Adres z jednym polem wraca z jednym polem.', note: 'Baza widzi tylko kolumny. Dwa środkowe wiersze są dla niej takie same.', tables: [{ name: 'Ta sama encja przed zapisem i po odczycie', cols: ['w Javie przed zapisem', 'street', 'city', 'po odczycie'], rows: [['Address(Dluga 1, Krakow)', 'Dluga 1', 'Krakow', 'taki sam'], ['null', 'NULL', 'NULL', 'null'], ['Address(null, null)', 'NULL', 'NULL', 'null, a nie pusty'], ['Address(null, Gdynia)', 'NULL', 'Gdynia', 'taki sam']], cell: { '0,3': 'ok', '1,3': 'ok', '2,3': 'no', '3,3': 'ok', '1,1': 'net', '1,2': 'net', '2,1': 'net', '2,2': 'net' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zamówienie, które pamięta cenę i adres', t: 'Zamówienie przechowuje kwotę i adres z dnia zakupu. Oba są typami osadzalnymi z własnymi regułami.\n\n1. **`Money` pilnuje siebie.** Konstruktor ustala dwa miejsca po przecinku, więc `10.5` i `10.50` są równe także po odczycie z bazy. Walutę podaje się zawsze.\n2. **`plus` odmawia dodania euro do złotych.** Reguła jest w jednym miejscu i działa w całym programie.\n3. **Dwa razy ten sam typ.** Zamówienie ma kwotę towaru i kwotę dostawy. Druga dostaje własne nazwy kolumn przez `@AttributeOverride`.\n4. **Kopia adresu.** Ala się przeprowadza. Jej adres się zmienia, a adres w starym zamówieniu nie. Rekordu nie da się zmienić w środku, więc wspólny obiekt jest bezpieczny.\n5. **Szukanie i suma** po polach w środku: `o.price.amount`.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Embeddable
record Address(String street, String city) { }

@Embeddable
record Money(BigDecimal amount, String currency) {
    Money {
        if (amount != null) amount = amount.setScale(2, RoundingMode.HALF_UP);
    }
    static Money pln(String amount) { return new Money(new BigDecimal(amount), "PLN"); }
    Money plus(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("rozne waluty: " + currency + " i " + other.currency);
        return new Money(amount.add(other.amount), currency);
    }
}

@Entity
class Customer {
    @Id Integer id;
    Address address;

    Customer() { }
    Customer(Integer id, Address address) { this.id = id; this.address = address; }
}

@Entity
@Table(name = "orders")
class Order {
    @Id Integer id;
    Money price;
    @AttributeOverride(name = "amount", column = @Column(name = "delivery_amount"))
    @AttributeOverride(name = "currency", column = @Column(name = "delivery_currency"))
    Money delivery;
    Address address;

    Order() { }
    Order(Integer id, Money price, Money delivery, Customer customer) {
        this.id = id; this.price = price; this.delivery = delivery; this.address = customer.address;
    }
    Money total() { return price.plus(delivery); }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Customer.class, Order.class);
factory.inTransaction(session -> {
    Customer ala = new Customer(1, new Address("Dluga 1", "Krakow"));
    session.persist(ala);
    session.persist(new Order(10, Money.pln("10.5"), Money.pln("9"), ala));
});
factory.inTransaction(session -> session.find(Customer.class, 1).address = new Address("Morska 7", "Gdynia"));

factory.inSession(session -> {
    Order order = session.find(Order.class, 10);
    System.out.println("klient: " + session.find(Customer.class, 1).address.city() + ", zamowienie: " + order.address.city());
    System.out.println("cena rowna: " + order.price.equals(Money.pln("10.50")));
    System.out.println("razem: " + order.total());
    try {
        order.price.plus(new Money(new BigDecimal("3"), "EUR"));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
    System.out.println("sprzedaz: " + session.createSelectionQuery("select sum(o.price.amount) from Order o where o.address.city = 'Krakow'", BigDecimal.class).getSingleResult());
});
factory.close();
// Wynik:
// klient: Gdynia, zamowienie: Krakow
// cena rowna: true
// razem: Money[amount=19.50, currency=PLN]
// rozne waluty: PLN i EUR
// sprzedaz: 10.50` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **„Column … is duplicated in mapping”.** Dwa pola tego samego typu. Dodaj `@AttributeOverride`.\n- **`NullPointerException` przy `customer.address.city()`.** Wszystkie kolumny były puste, więc adres to `null`.\n- **Dwa takie same adresy nie są równe.** Zwykła klasa bez `equals`. Zamień ją na rekord.\n- **Zmienił się adres u dwóch klientów.** Mają wspólny obiekt, który da się zmienić.\n- **Kwota 10.5 nie równa się 10.50.** `BigDecimal` porównuje też liczbę miejsc. Ustal ją w konstruktorze.\n- **Wyjątek przy samym odczycie starego wiersza.** Konstruktor rekordu sprawdza dane, a stare dane są złe.\n- **Po dodaniu pola do `Address` psuje się inna encja.** Jej tabela też potrzebuje nowej kolumny.\n- **Zmiana jednego elementu listy wysyła dziesiątki poleceń.** To `@ElementCollection`. Duże listy rób jako encje.' },
];
