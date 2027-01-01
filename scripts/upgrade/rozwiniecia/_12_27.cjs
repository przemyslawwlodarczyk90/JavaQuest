// 12/27 Dziedziczenie encji: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'W Javie `Car` i `Motorcycle` dziedziczą po `Vehicle`. Baza nie zna dziedziczenia, zna tylko tabele. Poznasz trzy sposoby, by to pogodzić, i powiesz, kiedy wybrać który.\n\nPo tej lekcji będziesz umieć:\n\n- przewidzieć, jakie tabele i jaki SQL powstaną,\n- pytać o całą rodzinę albo tylko o jeden typ,\n- uniknąć pułapki z `instanceof` i leniwą relacją,\n- odróżnić `@Inheritance` od `@MappedSuperclass` i zwykłego enuma.' },
    2: { t: 'Adnotacja `@Inheritance` mówi, **ile tabel** powstanie dla rodziny klas:\n\n- `SINGLE_TABLE`: jedna wspólna,\n- `JOINED`: część wspólna i osobno każda podklasa,\n- `TABLE_PER_CLASS`: pełna tabela dla każdej podklasy.\n\nKod w Javie wygląda przy tym tak samo. Różnią się puste kolumny, liczba złączeń i to, czego baza potrafi przypilnować.' },
    3: { t: '- **Jedna szafa** na wszystko: szybko znajdziesz, ale część półek jest pusta.\n- **Wspólna szafa i osobne szuflady**: porządek, ale po komplet idziesz w dwa miejsca.\n- **Osobna szafa dla każdego**: swoje masz od ręki, ale szukając czegoś u wszystkich, otwierasz każdą.\n\nNie ma szafy najlepszej. Liczy się to, jak często szukasz jednej rzeczy, a jak często przeglądasz wszystko.' },
    4: { t: 'Fiat ma 5 drzwi, a Ural ma wózek boczny. Zwróć uwagę, gdzie leży marka i gdzie pojawia się puste pole. Obiekty w Javie są w każdym układzie takie same:' },
    5: { t: 'To ustawienie domyślne. Zwykły SELECT bez JOIN, więc działa najszybciej. Hibernate dodaje kolumnę `DTYPE` z nazwą klasy i po niej poznaje, jaki obiekt utworzyć. Klasa główna jest abstrakcyjna, więc nikt nie zapisze przypadkiem pojazdu bez typu:' },
    6: { t: 'Zmieniasz jedno słowo. Teraz `brand` leży w `Vehicle`, a `doors` w `Car`. Łączy je ten sam numer `id`, który w `Car` jest naraz kluczem głównym i obcym. Zapis auta to dwa polecenia INSERT:' },
    7: { t: '`from Vehicle` zwraca auta **i** motocykle, każdy jako obiekt właściwej klasy. SQL zależy od strategii:\n\n1. `SINGLE_TABLE`: jeden SELECT z jednej tabeli.\n2. `JOINED`: LEFT JOIN do **każdej** podklasy.\n3. `TABLE_PER_CLASS`: UNION ALL wszystkich tabel.\n\nPytanie `from Car` jest tańsze, bo dotyczy jednego typu. Gdy potrzebujesz tylko marek, wybierz samo pole: `select v.brand from Vehicle v`.' },
    8: { t: 'Klient i faktura mają `id` i `createdAt`, ale nic więcej ich nie łączy. Użyj `@MappedSuperclass`.\n\nTo nie jest encja i nie ma tabeli. Jej pola trafiają do tabel podklas. Nie zapytasz więc o wszystkie naraz i nie wskażesz jej relacją.\n\nZwykła klasa bez adnotacji nie zadziała: jej pola zostaną **po cichu pominięte**.' },
    9: { t: '`@MappedSuperclass` zobaczysz prawie w każdym projekcie, np. jako `BaseEntity` z numerem i datami.\n\n`@Inheritance` rzadziej: rodzaje płatności, powiadomień, dokumentów. Najczęściej wystarcza `SINGLE_TABLE`. Oba sposoby można łączyć: `BaseEntity` daje numer, a `Payment` rodzinę płatności.' },
    10: { t: '- `nullable = false` w podklasie przy jednej tabeli: innych podklas **nie zapiszesz wcale**.\n- `order.vehicle instanceof Car` przy leniwej relacji daje **false**, nawet gdy to auto. Użyj `Hibernate.unproxy(...)` albo nadpisanej metody.\n- `TABLE_PER_CLASS` nie działa z `IDENTITY`: aplikacja nie wystartuje.\n- Zmiana nazwy klasy zmienia `DTYPE`. Stare wiersze przestaną się wczytywać. Ustaw `@DiscriminatorValue`.\n- Obiekt nie zmieni klasy. Status, rola i etap to pola, a nie podklasy.' },
    11: { t: 'Kolumna `doors` jest wspólna dla wszystkich wierszy. Motocykl nie ma drzwi, więc baza odrzuci jego zapis. Test samych aut tego nie wykryje:' },
    12: { t: 'Pozwól na null, ale tylko tam, gdzie wiersz nie jest autem. Druga możliwość to `JOINED`, bo tam `doors` ma własną tabelę, w której są same auta:' },
    13: { t: '- Mało różnych pól, częste pytania o wszystko: `SINGLE_TABLE`.\n- Dużo różnych, obowiązkowych pól: `JOINED`.\n- Nigdy nie pytasz o wszystkie naraz: `@MappedSuperclass`.\n- Różni się tylko nazwa typu? Wystarczy **enum**, bez dziedziczenia.\n\nStrategię można zmienić później, ale to migracja danych, a nie zmiana jednego słowa. Nowa podklasa to za to drobiazg: dodatkowe kolumny albo dodatkowa tabela i nowa klasa w kodzie.' },
    15: { t: '- Zacznij od `SINGLE_TABLE`.\n- Przejdź na `JOINED`, gdy obowiązkowych pól jest dużo.\n- Do wspólnych pól technicznych weź `@MappedSuperclass`.\n- Ustaw `@DiscriminatorValue`, zanim zapiszesz pierwsze dane.\n- Testuj zapis i odczyt każdej podklasy.' },
  },
  o: {
    1: { A: 'Hibernate domyślnie nie czyta podklas', C: 'Bez niej podklasa nie odziedziczy pól', D: 'Baza wymaga nazwy klasy głównej' },
    2: { A: '3', B: '2', C: 'Tyle, ile jest podklas' },
    5: { A: 'Trzyma datę utworzenia wiersza', C: 'Łączy wiersz z tabelą podklasy', D: 'Jest częścią klucza głównego' },
    7: { B: 'Obiekt klasy Motorcycle', C: 'Car z pustymi drzwiami', D: 'Wyjątek o złej klasie' },
    9: { A: 'Zapisze się z zerem drzwi', C: 'Zapisze się z null', D: 'Hibernate pominie tę kolumnę' },
    10: { A: '@Column(nullable = false)', B: 'Nie da się, zostaje sprawdzenie w Javie', C: 'Domyślna wartość 0 w kolumnie' },
    11: { B: 'SINGLE_TABLE', C: 'W żadnej z trzech', D: 'W każdej z trzech' },
    13: { A: 'Marka', C: 'Wartość DTYPE', D: 'Osobna tabela łącząca' },
    14: { A: 'Jednym SELECT z tabeli Vehicle', B: 'Osobnym SELECT na każdy wiersz', C: 'UNION ALL tabel podklas' },
    15: { B: 'LEFT JOIN do wszystkich podklas', C: 'Sama tabela Car', D: 'UNION ALL tabel Car i Vehicle' },
    16: { A: 'Z jednej wspólnej tabeli', B: 'LEFT JOIN tabel podklas', D: 'Osobnym zapytaniem dla każdej tabeli' },
    17: { A: 'Zadziała, numery się nie powtórzą', C: 'Auto i motocykl dostaną ten sam numer', D: 'Hibernate użyje jednej tabeli' },
    18: { A: 'JOINED', B: 'TABLE_PER_CLASS', C: 'Żadną, aplikacja nie wystartuje' },
    19: { B: 'SINGLE_TABLE', C: 'JOINED', D: 'TABLE_PER_CLASS' },
    20: { A: 'Tak, z polami wspólnymi', B: 'Tak, ale bez wierszy', D: 'Tak, jeśli ma pole @Id' },
    22: { A: 'Zapiszą się jak pozostałe', B: 'Dostaną własną tabelę', C: 'Hibernate zgłosi błąd przy starcie' },
    23: { B: 'true', C: 'Wyjątek o niewczytanej relacji', D: 'true, ale dopiero po wczytaniu' },
    24: { A: 'Zmienić strategię na JOINED', B: 'Porównać DTYPE w Javie', D: 'Sprawdzać getClass().getName()' },
    25: { A: 'Zadziała i wczyta auto', C: 'Zwróci null', D: 'Wczyta auto dopiero przy getterze' },
    26: { A: 'Hibernate zmieni w nich DTYPE', B: 'Wczytają się jako Vehicle', C: 'Zostaną pominięte w wynikach' },
    27: { B: 'Pominie ten wiersz', C: 'Utworzy ogólny Vehicle', D: 'Zwróci null na liście' },
    28: { A: 'where v = Car', B: "where v.type = 'Car'", D: 'where v instanceof Car.class' },
    29: { A: '[Ural]', C: '[Fiat, Ural]', D: 'Wyjątek: motocykl nie ma drzwi' },
    30: { A: 'SINGLE_TABLE z dwiema podklasami', B: 'JOINED z dwiema podklasami', C: '@MappedSuperclass i dwie encje' },
    31: { B: 'JOINED', C: 'TABLE_PER_CLASS', D: '@MappedSuperclass' },
    32: { A: 'SINGLE_TABLE', B: 'Jedną encję z enumem', D: 'SINGLE_TABLE z polami tekstowymi' },
    33: { A: 'Tak, tyle co pełne', C: 'Tak, dlatego JOINED jest zawsze mniejsze', D: 'Nie, ale spowalniają każdy INSERT' },
    34: { A: 'SINGLE_TABLE', B: 'JOINED', C: 'W żadnej z trzech' },
    35: { B: 'Powstanie tabela Truck', C: 'Nic, wystarczy nowy DTYPE', D: 'Zmieni się klucz główny' },
    36: { A: 'Nic, Truck ma własną tabelę', B: 'Dojdzie warunek na DTYPE', D: 'Dojdzie osobne zapytanie' },
    37: { A: 'Tak, przez rzutowanie i merge', C: 'Tak, setterem na polu DTYPE', D: 'Nie, nawet w bazie się nie da' },
    38: { A: 'Tak, bo kierownik jest pracownikiem', B: 'Tak, w JOINED', C: 'Tak, jeśli ma własne pola' },
    39: { B: 'TYPE', C: 'ENTITY_NAME', D: 'DISCRIMINATOR' },
    40: { A: 'Na każdej klasie', B: 'Na każdej podklasie', D: 'Na klasie bez własnych podklas' },
    41: { A: 'Tak, inaczej start się nie uda', C: 'Tak, ale tylko w SINGLE_TABLE', D: 'Nie może, bo jest encją' },
    42: { A: 'Zwykły indeks na dtype', B: 'Indeks unikalny na doors', C: 'Wartość 0 zamiast null' },
    43: { B: 'Car', C: 'class Vehicle', D: 'Wartość z @DiscriminatorValue' },
    44: { A: '1, resztę usunie klucz obcy', B: '3', D: '1, tylko z Car' },
    45: { A: 'Nic, klucz obcy usunie oba', C: 'Auto z pustymi drzwiami', D: 'Wiersz w Car bez marki' },
    46: { A: 'JOINED', B: 'TABLE_PER_CLASS', C: 'Każda, SQL jest ten sam' },
    47: { B: 'Wszystkie dane auta', C: 'Drzwi, id i markę', D: 'Drzwi i DTYPE' },
    48: { A: 'Nie, trzeba wybrać jedną', B: 'Tak, ale tylko z JOINED', D: 'Tak, ale @Id musi być w Payment' },
    49: { A: 'Tak, wskaże właściwą tabelę', C: 'Tak, ale tylko jako LAZY', D: 'Nie, relacja wymaga JOINED' },
    50: { A: 'Encja dziedziczy po kilku klasach', B: 'Każda podklasa ma własną tabelę', C: 'Wspólne pola są w klasie głównej' },
    51: { B: 'Hibernate utworzy mniej tabel', C: 'Kolumna DTYPE staje się zbędna', D: 'Zapytania po typie są szybsze' },
    52: { A: 'Możliwość zapisu tej klasy', B: 'Wykrywanie zmian w polach', D: 'Kolumnę DTYPE' },
    53: { A: 'Niczym, wygra pole podklasy', C: 'Powstaną dwie kolumny name', D: 'Wspólne pole będzie tylko do odczytu' },
    54: { A: 'Nic, Hibernate zamieni typy', B: 'Druga kolumna dostanie inną nazwę', C: 'Obie klasy będą miały pole String' },
    55: { B: 'Tylko ogólnych pojazdów', C: 'Tylko wierszy bez podklasy', D: 'Żadnych, potrzebna jest podklasa' },
    56: { A: 'Wyśle jedno UPDATE z JOIN', B: 'Odmówi zmiany dwóch tabel', D: 'Zmieni tylko tabelę Vehicle' },
    57: { A: 'Nie, wybór jest na stałe', C: 'Tak, wystarczy zmienić adnotację', D: 'Tak, dane przeniesie ddl-auto=update' },
    58: { A: 'Usunąć kolumnę doors', B: 'Zmienić adnotację i uruchomić aplikację', C: 'Usunąć kolumnę DTYPE' },
    59: { B: '@DiscriminatorValue', C: '@Inheritance', D: '@DiscriminatorColumn' },
    60: { A: 'Tak, będzie zawsze poprawna', B: 'Tak, w polu DTYPE', D: 'Nie, wystarczy numer id' },
    61: { A: 'Wolniejsze czytanie JSON', C: 'Pomyłka w DTYPE w bazie', D: 'Nic, Jackson sprawdza klasy' },
    62: { A: 'if z instanceof w serwisie', B: 'switch po wartości DTYPE', C: 'Osobny serwis dla każdego typu' },
    63: { B: 'Gdy podklas jest dużo', C: 'Gdy metoda zmienia pola encji', D: 'Gdy strategia to JOINED' },
    64: { A: 'Pustą listę', B: 'Błąd: Object nie jest encją', D: 'Tylko encje bez podklas' },
    65: { A: 'Strategię na TABLE_PER_CLASS', C: 'Dodam indeks na marce', D: 'Dodam join fetch podklas' },
    66: { A: 'Tak, razem z obiektem', B: 'Tak, w JOINED', C: 'Tak, jeśli wynik ma tę podklasę' },
    67: { B: 'Zła nazwa kolumny drzwi', C: 'Zły typ pola drzwi', D: 'Brak kolumny z marką' },
    68: { A: 'Konstruktora bez argumentów', B: 'Tabeli w bazie', D: '@DiscriminatorValue' },
    69: { A: 'Tak, w każdej strategii', C: 'Tak, ale tylko w JOINED', D: 'Tak, w TABLE_PER_CLASS musi' },
    70: { A: 'Da true, bo numer jest ten sam', B: 'Porówna tylko markę', C: 'Zgłosi LazyInitializationException' },
    71: { B: '14', C: '12', D: '7' },
    72: { A: '4', B: '12', D: '0' },
    73: { A: '1000 i 1000', C: '1000 i 2000', D: '3000 i 1000' },
    74: { A: 'TABLE_PER_CLASS', B: '@MappedSuperclass', C: 'Każda, wystarczy unique = true' },
    75: { B: 'Podklasy mają dużo pustych kolumn', C: 'Zapis wymaga dwóch INSERT', D: 'Nie pozwala na pola not null' },
    76: { A: 'Z klucza obcego w Vehicle', B: 'Z nazwy kolumny w wyniku', D: 'Wysyła zapytanie do każdej tabeli' },
    77: { A: 'Tak, jeśli ma @Entity', C: 'Tak, w TABLE_PER_CLASS', D: 'Nie, encja nie może mieć interfejsów' },
    78: { A: 'Tak, jest wtedy tylko do odczytu', B: 'Tak, jeśli ma @Id', C: 'Tak, od Hibernate 6' },
    79: { B: 'Potrzebna jest strategia JOINED', C: 'Klasa powinna być abstrakcyjna', D: 'Pasuje do niej @MappedSuperclass' },
    80: { A: 'Zasada jednej odpowiedzialności', B: 'DRY', D: 'Zasada odwracania zależności' },
    81: { A: 'Na każdej podklasie osobno', C: 'Na dowolnej jednej podklasie', D: 'Na klasie z @MappedSuperclass' },
    82: { A: 'Kolumny klasy Vehicle', B: 'id i DTYPE', C: 'Dowolne kolumny, resztę doczyta' },
    83: { B: 'Tylko obiekty bez podklasy', C: 'Auta i motocykle jako Vehicle', D: 'Błąd: Vehicle jest abstrakcyjna' },
    84: { A: 'Czy BaseEntity ma @Entity', B: 'Czy strategia to JOINED', D: 'Czy podklasy powtarzają to pole' },
    85: { A: 'SINGLE_TABLE, JOINED, @MappedSuperclass', C: 'PERSIST, MERGE, REMOVE', D: 'IDENTITY, SEQUENCE, TABLE' },
    86: { A: 'Pierwsza ma tabelę, druga nie ma', B: 'To samo, nazwa zależy od wersji JPA', C: 'Pierwsza daje wspólny typ do relacji, druga dzieli pola' },
    87: { B: 'Dużo złączeń przy odczycie', C: 'UNION ALL przy pytaniu o wszystko', D: 'Dwa INSERT na jeden obiekt' },
    88: { A: 'Bo DTYPE wczytuje się na końcu', B: 'Bo Hibernate tworzy obiekty klasy głównej', D: 'Bo podklasa nie ma @Entity' },
    89: { A: 'Dobrze, baza pilnuje danych', C: 'Dodaj wartość domyślną 0', D: 'Przenieś to pole do klasy głównej' },
    90: { A: 'W porządku, nazwa klasy wystarczy', B: 'Dodaj własne pole type w encji', C: 'Zmień strategię na JOINED' },
    91: { B: 'W porządku, wspólne pola są w jednym miejscu', C: 'Zmień strategię na SINGLE_TABLE', D: 'Zmień strategię na TABLE_PER_CLASS' },
    92: { A: 'Dodać @Cacheable na płatnościach', B: 'Zmienić relacje na EAGER', D: 'Przejść na TABLE_PER_CLASS' },
    93: { A: 'Utworzy obiekt klasy głównej', C: 'Pominie nowy wiersz', D: 'Wczyta go z pustymi polami' },
    94: { A: 'Osobne zapytanie dla każdej klasy', B: 'Wczytać encje i sumować w Javie', C: 'group by p.class.name' },
    95: { B: '4–5', C: 'Tyle, ile tabel zniesie baza', D: 'Zero, dziedziczenie jest zabronione' },
    96: { A: 'Nie, DTYPE nie da się indeksować', B: 'Tak, zawsze jako osobny indeks', D: 'Nie, Hibernate tworzy go sam' },
    97: { A: 'Osobna tabela na każdą markę', C: 'Klasa abstrakcyjna bez @Entity', D: 'Interfejs Vehicle z @Entity' },
    98: { A: 'SINGLE_TABLE: UNION ALL przy odczycie', B: 'JOINED: dużo pustych kolumn', C: '@MappedSuperclass: własna tabela' },
    99: { B: 'IDENTITY działa z każdą strategią', C: 'instanceof zawsze działa na relacji LAZY', D: 'JOINED to ustawienie domyślne' },
    100: { A: 'Zacznij od JOINED, bo not null działa w nim od ręki', B: 'Każdą encję wyprowadzaj ze wspólnej encji bazowej', D: 'Każdy status i rolę zapisz jako osobną podklasę' },
  },
  w: {
    1: 'Tę samą rodzinę klas można zapisać na kilka sposobów, a każdy ma inną cenę. Hibernate nie zgadnie, na czym ci zależy, choć bez adnotacji przyjmie jedną tabelę.',
    2: 'Wszystkie kolumny leżą razem, także te, które dotyczą tylko aut. Motocykl zostawia je puste. O typie wiersza mówi dodatkowa kolumna DTYPE.',
    3: 'Klasa główna też ma tabelę: trzyma część wspólną, tutaj markę. To, że jest abstrakcyjna, nic nie zmienia, bo tabela przechowuje dane, a nie obiekty.',
    4: 'Tylko klasy, z których da się utworzyć obiekt. Każda tabela ma także kolumnę brand. Gdyby Vehicle nie była abstrakcyjna, tabele byłyby trzy.',
    5: 'Bez niej Hibernate nie wiedziałby, czy wiersz to auto, czy motocykl, bo wszystkie leżą w jednej tabeli. Numer id wystarcza tylko do znalezienia wiersza.',
    6: 'Dostajesz obiekty prawdziwych klas, a nie ogólne pojazdy. Możesz więc wywołać metodę, którą każda klasa ma napisaną po swojemu. To działa w każdej strategii.',
    7: 'Hibernate szuka auta o numerze 2 (warunek DTYPE = Car) i nie znajduje. Taki wiersz istnieje, ale nie jest autem. Wyjątku nie ma, więc sprawdź null.',
    8: 'Pytasz o dowolny pojazd, a typ odczyta się z DTYPE. Obiektu samej klasy Vehicle nie da się tu utworzyć, bo jest abstrakcyjna.',
    9: 'Kolumna należy do wspólnej tabeli, a motocykl zostawia ją pustą. Hibernate nie wpisze za ciebie zera. Auta zapisują się dobrze, więc błąd łatwo przeoczyć.',
    10: 'Baza sprawdzi: albo to nie auto, albo drzwi są podane. Wartość 0 dla motocykli przeszłaby, ale udaje dane, których nie ma. Sama Java nie zatrzyma skryptu SQL.',
    11: 'Kolumna doors leży w tabeli Car, gdzie są same auta. Tak samo jest w TABLE_PER_CLASS. W jednej wspólnej tabeli ten sam zakaz objąłby też motocykle.',
    12: 'Jeden do Vehicle (marka), drugi do Car (drzwi) z tym samym numerem. Najpierw musi powstać wiersz wspólny, bo Car wskazuje na niego kluczem obcym.',
    13: 'id w tabeli Car jest jednocześnie kluczem głównym i obcym. Nie potrzeba więc dodatkowej kolumny ani tabeli łączącej. Numer nadaje tabela Vehicle.',
    14: 'Przy 10 podklasach to 10 złączeń, nawet jeśli potrzebujesz samej marki. LEFT, bo każdy wiersz pasuje tylko do jednej podklasy, a reszta zostaje pusta.',
    15: 'Drzwi są w jednej tabeli, a marka w drugiej, więc sama tabela Car nie wystarczy. I tak jest taniej niż przy całej rodzinie, bo złączenie jest jedno.',
    16: 'Baza skleja wszystkie tabele, a dopiero potem filtruje i sortuje. Im więcej podklas, tym dłuższe zapytanie. Pytanie o same auta czyta za to jedną tabelę.',
    17: 'Każda tabela liczyłaby od 1, więc auto i motocykl miałyby ten sam numer. Hibernate nie dopuszcza do tego już przy starcie. Użyj sekwencji.',
    18: 'Wystarczy, że encja dziedziczy po encji. Mimo to warto wpisać adnotację, bo czytelnik od razu wie, że wybór był świadomy.',
    19: 'Nikt nie zapyta o „wszystkich klientów i faktury razem”, więc wspólna tabela nie ma sensu. Dzielisz tylko kod, a tabele zostają osobne.',
    20: 'To sposób na wspólny kod, a nie na wspólne dane. Każda podklasa ma własne kolumny id i createdAt. Numery klienta i faktury mogą się więc powtarzać.',
    21: 'Wszystko leży w jednej tabeli, więc wystarczy jeden SELECT. Liczba typów nic nie zmienia. W JOINED też byłoby jedno zapytanie, ale ze złączeniami.',
    22: 'Po odczycie mają null, a w bazie nie ma kolumn. Brakuje @MappedSuperclass. Żadnego ostrzeżenia nie będzie, więc wykryje to dopiero test zapisu i odczytu.',
    23: 'To zastępca klasy Vehicle, bo Hibernate nie znał jeszcze typu. Wczytanie danych nie zmieni klasy zastępcy. Pomaga Hibernate.unproxy.',
    24: 'Zastępca przekazuje wywołanie prawdziwemu obiektowi, więc zadziała metoda z Car. To zwykły polimorfizm. Porównanie nazw klas da nazwę zastępcy.',
    25: 'Zastępca dziedziczy po Vehicle, a nie po Car. Kompilator tego nie wykryje, bo rzutowanie wygląda poprawnie. Najpierw Hibernate.unproxy.',
    26: 'Domyślna wartość to nazwa klasy, więc Hibernate nie zna już słowa Car. Stała @DiscriminatorValue("CAR") przed tym chroni. Inaczej potrzebny jest UPDATE.',
    27: 'Jeden taki wiersz psuje całą listę. Hibernate woli wyjątek niż po cichu zgubić dane. Przed usunięciem klasy przenieś lub usuń jej wiersze.',
    28: 'Prostsza wersja to po prostu „from Car”. type() przydaje się, gdy warunek jest częścią większego zapytania, np. auta albo motocykle z wózkiem.',
    29: 'treat pozwala użyć pola podklasy. Motocykl nie ma drzwi, więc warunek nie jest dla niego prawdziwy i odpada bez wyjątku.',
    30: 'Klasy mają sens, gdy różnią się polami lub zachowaniem. Enum można też zmienić setterem, a klasy obiektu nie. Mniej kodu i jedna prosta tabela.',
    31: 'Mało pustych kolumn, a lista to jeden prosty SELECT. JOINED dołożyłby trzy złączenia, a z @MappedSuperclass nie byłoby wspólnej listy.',
    32: 'Wspólna tabela miałaby 80 kolumn, z czego 60 pustych w każdym wierszu, i żadnej nie dałoby się oznaczyć not null. W JOINED każda umowa ma swoją tabelę.',
    33: 'Kłopotem są raczej brak not null i nieczytelna tabela. Nie wybieraj więc JOINED tylko dla oszczędności miejsca, bo dodatkowe klucze też je zajmują.',
    34: 'Nie ma jednej tabeli Payment, na którą można wskazać. Numer płatności może leżeć w jednej z kilku tabel, a klucz obcy zna tylko jedną.',
    35: 'Muszą być puste, bo auta i motocykle ich nie mają. Migracja jest prosta: ALTER TABLE ADD COLUMN. Nowa wartość DTYPE pojawi się przy pierwszym zapisie.',
    36: 'Każda nowa podklasa trochę spowalnia pytania o wszystkie pojazdy, nawet gdy ciężarówek jeszcze nie ma. Pytania o same auta się nie zmienią.',
    37: 'Obiekt Javy ma klasę na całe życie. Skoro typ się zmienia, to zwykle nie jest typem, tylko statusem. Wtedy lepszy jest enum, który zmienisz setterem.',
    38: 'Obiekt Javy nie zmieni klasy, więc przy awansie trzeba by usunąć i utworzyć osobę od nowa. Rola, stanowisko i status to dane, które się zmieniają.',
    39: 'Zmienisz ją przez @DiscriminatorColumn(name = "kind"). Domyślną nazwę warto znać, bo używasz jej w warunkach CHECK, indeksach i ręcznych raportach.',
    40: 'Strategia obowiązuje całą rodzinę, więc podajesz ją raz. Klasa główna decyduje też o kluczu, którego używają wszystkie podklasy.',
    41: 'abstract nie pozwoli przypadkiem zapisać pojazdu bez typu. Technicznie zwykła klasa też działa, a wtedy ma własną wartość w DTYPE.',
    42: 'Obejmie tylko auta, więc będzie dużo mniejszy i szybszy w utrzymaniu. Zapytanie musi mieć ten sam warunek, a „from Car” sam go dodaje.',
    43: 'type() zwraca klasę Javy, więc możesz jej użyć w porównaniu lub group by. To nie tekst z kolumny, choć w SQL Hibernate czyta właśnie DTYPE.',
    44: 'Najpierw wiersz w Car, potem w Vehicle, bo Car wskazuje na Vehicle. Odwrotną kolejność zatrzymałby klucz obcy. Hibernate pilnuje jej za ciebie.',
    45: 'Vehicle jest abstrakcyjna, więc odczyt takiego wiersza sprawi kłopot. Klucz obcy działa w drugą stronę i tego nie zatrzyma. Usuwaj przez Hibernate albo w obu tabelach.',
    46: 'Wystarczy jedna tabela i warunek na kolumnę dtype. W JOINED trzeba pamiętać o złączeniach, a w TABLE_PER_CLASS o sklejeniu wszystkich tabel.',
    47: 'Marka jest w Vehicle. Pomoże widok, który łączy obie tabele. Pomyśl o tym, gdy z bazy korzystają ludzie, którzy nie znają waszych encji.',
    48: 'Wspólne id daje jedna klasa, a rodzinę płatności druga. Pola z BaseEntity trafią raz, do tabeli Payment. Strategia nie ma tu znaczenia.',
    49: 'Nie ma tabeli, na którą mógłby wskazać klucz obcy. Hibernate nie wiedziałby, czy szukać klienta, czy faktury. Wskaż konkretną encję.',
    50: 'Paczka i półka „mają” wymiary, ale nie są tym samym rodzajem rzeczy. Pytaj: „jest czymś” czy „ma coś”? Drugie to nie powód do dziedziczenia.',
    51: 'Kompilator przypomni o nowym typie. Na tabele i SQL to nie wpływa. Z leniwymi zastępcami sprawdź to w swojej wersji Hibernate, bo zastępca to kolejna podklasa.',
    52: 'Zastępca to podklasa, a po final nie da się dziedziczyć. Zapis i odczyt działają, ale leniwa relacja do takiej klasy może wczytywać się od razu.',
    53: 'Dwa pola próbują pisać do jednej kolumny, a w obiekcie mogą mieć różne wartości. Zostaw jedno, w klasie głównej. Podklasa i tak je odziedziczy.',
    54: 'W Javie to dwa osobne pola, ale tabela jest wspólna. Nadaj im różne nazwy przez @Column(name = …). W JOINED kłopotu by nie było, bo każda ma własną tabelę.',
    55: 'Polecenie na klasie głównej obejmuje całą rodzinę. Chcesz tylko aut? Napisz update Car. Przy delete ta sama pomyłka kosztuje dużo więcej.',
    56: 'W logu zobaczysz tabelę HT_…. To więcej pracy niż przy jednej tabeli, ale obiekty nie są wczytywane do Javy, więc nadal jest szybciej niż pętla.',
    57: 'ddl-auto nie przeniesie danych, może najwyżej dodać nowe tabele. Trzeba napisać SQL. Dlatego strategię warto przemyśleć, zanim danych będzie dużo.',
    58: 'Potem to samo dla motocykli, a na końcu usunąć zbędne kolumny. Usuwanie na początku skasowałoby jedyną kopię danych. Najpierw kopiuj i policz wiersze.',
    59: 'Adnotacje JPA dotyczą bazy. JSON ma własne. Wartości mogą być takie same jak w bazie, ale lepiej ich nie wiązać, bo zmieniają się z innych powodów.',
    60: 'Zmiana nazwy klasy albo pakietu nie może psuć klientom aplikacji. Nazwa klasy zdradza też budowę programu. „CARD” zostanie takie samo po każdym porządku w kodzie.',
    61: 'Były już takie ataki na aplikacje, które wierzyły nazwie klasy z JSON. Pozwalaj tylko na zamkniętą listę typów, np. przez @JsonSubTypes.',
    62: 'Nowy typ dostaje własną metodę, a stary kod zostaje bez zmian. Przy if i switch trzeba by znaleźć i poprawić każde miejsce, a jedno zawsze umknie.',
    63: 'Encja nie powinna wiedzieć o wyglądzie strony. Gdy metoda zmienia pola encji, jest na odwrót: jej miejsce jest właśnie w klasie.',
    64: 'Zapytanie obejmuje każdą encję, bo każda klasa dziedziczy po Object. Ciekawostka, a w dużej bazie katastrofa. Hibernate wyśle osobny SELECT dla każdej encji i rodziny encji.',
    65: 'W JOINED Hibernate pominie wtedy złączenia z podklasami, a do sesji nie trafi 100 000 obiektów. Zmiana strategii to dużo pracy, a tu wystarczy inne select.',
    66: 'Obowiązują te same zasady co w zwykłej encji, więc uważaj na N+1. Dziedziczenie wpływa na kolumny podklas, a nie na sposób wczytywania relacji.',
    67: 'Auto ma drzwi, więc przejdzie, a motocykl zostanie odrzucony. Literówkę w kolumnie wykryłby już test auta. Testuj zapis i odczyt każdej podklasy.',
    68: 'W Springu encja musi leżeć w skanowanym pakiecie. Samo dziedziczenie po encji nie wystarcza: podklasa też potrzebuje @Entity.',
    69: 'Cała rodzina korzysta z jednego klucza. Dlatego find(Vehicle.class, 2) ma sens i zawsze wskazuje jeden pojazd. Dotyczy to wszystkich strategii.',
    70: 'Zastępca ma inną klasę niż wczytany obiekt, więc porównanie klas zawiedzie, zanim dojdzie do numerów. Porównuj przez Hibernate.getClass.',
    71: '2 + 3 × 4 + 1 = 15. (Tu id liczymy jako jedno z pól wspólnych). Łatwo zapomnieć o DTYPE, którego nie widać w klasach Javy.',
    72: 'Dwie obce podklasy po 4 pola: 2 × 4 = 8. Ponad połowa wiersza jest pusta. To nie kłopot z miejscem, ale znak, że warto rozważyć JOINED.',
    73: 'JOINED zapisuje każde auto w dwóch tabelach. Przy imporcie to realna różnica, choć wysyłanie paczkami ją zmniejsza. Odczyt pojedynczego auta to nadal jedno zapytanie.',
    74: 'Kolumna jest w jednej tabeli, więc wystarczy UNIQUE. Przy osobnych tabelach auto i motocykl mogłyby mieć ten sam numer, bo każda pilnuje tylko siebie.',
    75: 'Jeśli nie pytasz o całą rodzinę, prostsza jest @MappedSuperclass. Zalety, np. not null i jeden INSERT, nie wyrównują zwykle tych dwóch braków.',
    76: 'W SQL widać „case when … is not null”. Skoro i tak złącza wszystkie podklasy, to wie, która miała pasujący wiersz. Dodatkowe zapytania nie są potrzebne.',
    77: 'Interfejs nie ma pól ani klucza, więc nie ma czego zapisać. Encja może go jednak implementować, a relacja i tak musi wskazywać klasę encji.',
    78: 'Do tego encja potrzebuje konstruktora bez argumentów i zmiennych pól. Rekord świetnie nadaje się za to na wynik zapytania albo część @Embeddable.',
    79: 'Klasa, która nic nie zmienia, tylko utrudnia czytanie. Wartość enuma da się też zmienić bez tworzenia obiektu od nowa. Podklasę dodasz, gdy pojawi się różnica.',
    80: 'Jeśli podklasa psuje obietnice klasy głównej, dziedziczenie jest złym wyborem. Przykład: metoda open(), która w jednej z podklas zawsze zgłasza wyjątek.',
    81: 'Rodzina ma wspólny region w pamięci, więc decyzja dotyczy wszystkich. find(Vehicle.class, 2) musi znaleźć wpis, nie znając jeszcze podklasy.',
    82: 'Hibernate musi wiedzieć, jaki obiekt utworzyć i czym go wypełnić. Brakująca kolumna da wyjątek, nawet gdy w wyniku nie ma ani jednego motocykla.',
    83: 'To „from Vehicle”, więc każdy obiekt ma prawdziwą klasę. Abstrakcyjna klasa główna w niczym nie przeszkadza. Możesz też zrobić osobne repozytorium dla Car.',
    84: 'Pola są dziedziczone, ale ktoś musi je wypełnić. @Entity na BaseEntity zmieniłoby układ tabel, a powtarzanie pola w podklasach zepsułoby cały zamysł.',
    85: 'Dodaj po jednej wadzie każdej: null, złączenia, UNION. @MappedSuperclass nie jest strategią, bo nie tworzy rodziny encji. Wspomnij o niej osobno.',
    86: 'Przykład: BaseEntity z id oraz Payment z kartą i przelewem. Dodaj, że pierwsza nie ma tabeli, więc nie wskażesz jej relacją.',
    87: 'Dodaj, że pomaga warunek CHECK zależny od typu. Złączenia i dwa INSERT to wady JOINED, a UNION ALL należy do TABLE_PER_CLASS.',
    88: 'Rozwiązania: Hibernate.unproxy albo metoda nadpisana w podklasach. Dodaj, że wynik zapytania „from Vehicle” zwykle ma prawdziwe klasy, a kłopot dotyczy relacji LAZY.',
    89: 'Błąd wyjdzie dopiero przy pierwszym zapisie innego typu, czasem po miesiącach. Domyślne 0 ukryje brak danych, a przeniesienie pola da drzwi motocyklom.',
    90: 'To jedna linijka teraz albo migracja później. Zmiana nazwy klasy w IDE wygląda niewinnie, a stare wiersze przestają się po niej wczytywać.',
    91: 'Każdy zapis i odczyt musiałby iść przez ogromną tabelę BaseEntity. Klient i faktura nie są jedną rodziną, więc wspólna encja nic nie daje.',
    92: 'Bez pól podklas Hibernate nie musi złączać 12 tabel. Lista i tak pokazuje zwykle datę i kwotę. TABLE_PER_CLASS zamieniłaby 12 złączeń na 12 części UNION.',
    93: 'Najpierw wdroż wszędzie kod z klasą, a dopiero potem zapisuj nowe wiersze. Inaczej jeden nowy wiersz zepsuje w starej wersji całą listę.',
    94: 'W jednej tabeli to zwykłe group by po kolumnie DTYPE. Baza liczy sumy sama, a ty dostajesz tyle wierszy, ile jest rodzajów płatności.',
    95: 'Głębsze drzewa trudno czytać i trudno zmieniać. Każdy poziom to też kolejne kolumny lub złączenia. Zamiast trzeciego poziomu rozważ część @Embeddable.',
    96: 'Samo DTYPE ma mało różnych wartości, więc osobny indeks rzadko pomaga. Razem z datą zawęża wynik do małego fragmentu tabeli.',
    97: 'Relacja @OneToOne do szczegółów też jest dobrym rozwiązaniem. Rodzaj jest wtedy zwykłym polem, więc można go zmienić. Znikają też kłopoty z instanceof.',
    98: 'SINGLE_TABLE ma puste kolumny, JOINED ma złączenia, a @MappedSuperclass nie ma tabeli. Zapamiętaj po jednej cesze każdej, a resztę wyprowadzisz.',
    99: 'Domyślne jest SINGLE_TABLE, a IDENTITY nie działa z TABLE_PER_CLASS. Na leniwej relacji instanceof widzi zastępcę klasy głównej.',
    100: 'A gdy różni się tylko nazwa typu, wystarczy enum. Status i rola też są polami, bo się zmieniają, a obiekt nie może zmienić klasy.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: te same pojazdy, trzy strategie', t: 'Trzy rodziny klas różnią się tylko jednym słowem w `@Inheritance`. W każdej zapisujemy auto i motocykl, a potem pytamy o wszystkie pojazdy. Podglądamy tabele i SQL.\n\n1. **`SINGLE_TABLE`.** Jedna tabela, jeden `insert` na pojazd. Pytanie o wszystkie nie ma ani `join`, ani `union`.\n2. **`JOINED`.** Trzy tabele, dwa `insert` na pojazd. Pytanie o wszystkie robi dwa złączenia, po jednym na podklasę.\n3. **`TABLE_PER_CLASS`.** Dwie tabele, bo klasa główna jest abstrakcyjna. Pytanie o wszystkie skleja je przez `union`.\n4. **Pytanie o same auta.** W `JOINED` zostaje jedno złączenie, w pozostałych nie ma żadnego.\n\nWynik w Javie jest za każdym razem ten sam: lista obiektów dwóch klas. Koszt widać dopiero w SQL, więc zaglądaj do logu, zanim wybierzesz.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity @Inheritance(strategy = InheritanceType.SINGLE_TABLE)
abstract class SingleVehicle { @Id Integer id; String brand; }

@Entity
class SingleCar extends SingleVehicle { Integer doors; }

@Entity
class SingleMotor extends SingleVehicle { Boolean sidecar; }

@Entity @Inheritance(strategy = InheritanceType.JOINED)
abstract class JoinedVehicle { @Id Integer id; String brand; }

@Entity
class JoinedCar extends JoinedVehicle { Integer doors; }

@Entity
class JoinedMotor extends JoinedVehicle { Boolean sidecar; }

@Entity @Inheritance(strategy = InheritanceType.TABLE_PER_CLASS)
abstract class EachVehicle { @Id Integer id; String brand; }

@Entity
class EachCar extends EachVehicle { Integer doors; }

@Entity
class EachMotor extends EachVehicle { Boolean sidecar; }

static final List<String> LOG = new ArrayList<>();
static int words(String word) { return LOG.stream().mapToInt(sql -> sql.split("\\b" + word + "\\b", -1).length - 1).sum(); }

static void family(String name, Class<?> root, Class<?> car, Class<?> motor) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:" + name)
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .addAnnotatedClass(root).addAnnotatedClass(car).addAnnotatedClass(motor);
    StatementInspector inspector = sql -> { LOG.add(sql); return sql; };
    configuration.getProperties().put("hibernate.session_factory.statement_inspector", inspector);
    try (SessionFactory factory = configuration.buildSessionFactory()) {
        // tabele HT... Hibernate tworzy sam, do masowych zmian w rodzinie klas
        long tables = factory.fromSession(s -> s.createNativeQuery("select count(*) from information_schema.tables where table_schema = 'PUBLIC' and table_name not like 'HT%'", Long.class).getSingleResult());
        LOG.clear();
        factory.inTransaction(session -> {
            int id = 1;
            for (Class<?> type : List.of(car, motor)) {
                try {
                    Object vehicle = type.getDeclaredConstructor().newInstance();
                    var field = root.getDeclaredField("id");
                    field.set(vehicle, id++);
                    session.persist(vehicle);
                } catch (ReflectiveOperationException e) {
                    throw new IllegalStateException(e);
                }
            }
        });
        String line = name + ": tabel " + tables + ", insert " + words("insert");
        LOG.clear();
        List<String> types = factory.fromSession(s -> s.createSelectionQuery("from " + root.getSimpleName() + " order by id", Object.class).getResultList().stream().map(v -> v.getClass().getSimpleName()).toList());
        line += " | wszystkie: join " + words("join") + ", union " + words("union");
        LOG.clear();
        factory.inSession(s -> s.createSelectionQuery("from " + car.getSimpleName(), Object.class).getResultList());
        System.out.println(line + " | auta: join " + words("join") + ", union " + words("union"));
        System.out.println("   " + types);
    }
}

family("SINGLE_TABLE", SingleVehicle.class, SingleCar.class, SingleMotor.class);
family("JOINED", JoinedVehicle.class, JoinedCar.class, JoinedMotor.class);
family("TABLE_PER_CLASS", EachVehicle.class, EachCar.class, EachMotor.class);
// Wynik:
// SINGLE_TABLE: tabel 1, insert 2 | wszystkie: join 0, union 0 | auta: join 0, union 0
//    [SingleCar, SingleMotor]
// JOINED: tabel 3, insert 4 | wszystkie: join 2, union 0 | auta: join 1, union 0
//    [JoinedCar, JoinedMotor]
// TABLE_PER_CLASS: tabel 2, insert 2 | wszystkie: join 0, union 1 | auta: join 0, union 0
//    [EachCar, EachMotor]`,
    grafika: { plik: 'strategie-koszt', svg: ['tabele', { title: 'Ile kosztuje każda strategia?', alt: 'Porównanie trzech strategii dziedziczenia dla dwóch podklas: liczba tabel, liczba INSERT na obiekt, zapytanie o wszystkie, puste kolumny, pola obowiązkowe w bazie i działanie z IDENTITY.', note: 'Dwie podklasy. Przy dziesięciu JOINED zrobi dziesięć złączeń.', tables: [{ name: 'Rodzina: Car i Motorcycle', cols: ['pytanie', 'SINGLE_TABLE', 'JOINED', 'TABLE_PER_CLASS'], rows: [['ile tabel', '1', '3', '2'], ['INSERT na obiekt', '1', '2', '1'], ['from Vehicle', 'zwykły SELECT', '2 × LEFT JOIN', 'UNION ALL'], ['puste kolumny', 'tak', 'nie', 'nie'], ['NOT NULL w podklasie', 'tylko przez CHECK', 'tak', 'tak'], ['IDENTITY', 'działa', 'działa', 'nie działa']], cell: { '1,1': 'ok', '1,2': 'host', '1,3': 'ok', '2,1': 'ok', '2,2': 'host', '2,3': 'host', '3,1': 'host', '3,2': 'ok', '3,3': 'ok', '4,1': 'host', '4,2': 'ok', '4,3': 'ok', '5,1': 'ok', '5,2': 'ok', '5,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: płatności w sklepie', t: 'Zamówienie opłaca się kartą albo przelewem. Obie płatności są w jednej tabeli i mają wspólny rodzaj zachowania: opis oraz prowizję.\n\n1. **`BaseEntity`** daje numer każdej encji. Nie ma własnej tabeli.\n2. **Stałe nazwy typów.** W bazie jest `CARD` i `TRANSFER`, więc zmiana nazwy klasy niczego nie zepsuje.\n3. **Różnice są w metodach.** `fee()` ma inną treść w każdej podklasie. Kod, który liczy prowizję, nie musi pytać o typ.\n4. **Leniwa relacja i `instanceof`.** W polu stoi zastępca klasy `Payment`, a nie `CardPayment`. Odpowiedź brzmi `false`, choć to karta. `Hibernate.unproxy` daje prawdziwy obiekt. Nadpisana metoda działa od razu.\n5. **Raport według typu** liczy baza, a `treat` pozwala zapytać o pole tylko jednej podklasy.\n6. **Zły zapis** zatrzymuje warunek `CHECK`: karta bez numeru nie przejdzie, a przelew bez numeru karty tak.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Hibernate;
import org.hibernate.SessionFactory;
import org.hibernate.annotations.Check;
import org.hibernate.cfg.Configuration;
import org.hibernate.exception.ConstraintViolationException;

@MappedSuperclass
abstract class BaseEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
}

@Entity
@DiscriminatorColumn(name = "kind")
@Check(constraints = "kind <> 'CARD' or last_digits is not null")
abstract class Payment extends BaseEntity {
    int amount;
    abstract int fee();
    abstract String describe();
}

@Entity
@DiscriminatorValue("CARD")
class CardPayment extends Payment {
    @Column(name = "last_digits") String lastDigits;
    CardPayment() { }
    CardPayment(int amount, String lastDigits) { this.amount = amount; this.lastDigits = lastDigits; }
    int fee() { return amount / 100; }
    String describe() { return "karta *" + lastDigits; }
}

@Entity
@DiscriminatorValue("TRANSFER")
class TransferPayment extends Payment {
    String title;
    TransferPayment() { }
    TransferPayment(int amount, String title) { this.amount = amount; this.title = title; }
    int fee() { return 0; }
    String describe() { return "przelew: " + title; }
}

@Entity
@Table(name = "orders")
class Order extends BaseEntity {
    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL) Payment payment;
    Order() { }
    Order(Payment payment) { this.payment = payment; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Payment.class, CardPayment.class, TransferPayment.class, Order.class);
factory.inTransaction(session -> {
    session.persist(new Order(new CardPayment(500, "1234")));
    session.persist(new Order(new CardPayment(300, "9876")));
    session.persist(new Order(new TransferPayment(800, "faktura 7")));
});

factory.inSession(session -> {
    Payment payment = session.find(Order.class, 1).payment;
    System.out.println("instanceof: " + (payment instanceof CardPayment) + ", po unproxy: " + (Hibernate.unproxy(payment) instanceof CardPayment));
    System.out.println("metoda: " + payment.describe() + ", prowizja " + payment.fee());
});
factory.inSession(session -> {
    System.out.println("typy w bazie: " + session.createNativeQuery("select kind from Payment order by id", String.class).getResultList());
    System.out.println("prowizje razem: " + session.createSelectionQuery("from Payment", Payment.class).getResultList().stream().mapToInt(Payment::fee).sum());
    System.out.println("karty: " + session.createSelectionQuery("select sum(p.amount) from Payment p where type(p) = CardPayment", Long.class).getSingleResult());
    System.out.println("treat: " + session.createSelectionQuery("select p.amount from Payment p where treat(p as CardPayment).lastDigits = '9876'", Integer.class).getSingleResult());
});
try {
    factory.inTransaction(session -> session.persist(new CardPayment(100, null)));
} catch (ConstraintViolationException e) {
    System.out.println("karta bez numeru odrzucona");
}
factory.close();
// Wynik:
// instanceof: false, po unproxy: true
// metoda: karta *1234, prowizja 5
// typy w bazie: [CARD, CARD, TRANSFER]
// prowizje razem: 8
// karty: 800
// treat: 300
// karta bez numeru odrzucona` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Motocykla nie da się zapisać, auto tak.** W jednej tabeli jest `NOT NULL` na polu auta. Użyj `@Check` albo `JOINED`.\n- **`instanceof` daje `false` dla właściwego obiektu.** To zastępca leniwej relacji. Użyj `Hibernate.unproxy` lub metody.\n- **`ClassCastException` przy rzutowaniu.** Ta sama przyczyna.\n- **Po zmianie nazwy klasy stare wiersze się nie wczytują.** W kolumnie `DTYPE` jest dawna nazwa. Ustaw `@DiscriminatorValue`.\n- **Aplikacja nie startuje z `TABLE_PER_CLASS`.** Numery nadaje `IDENTITY`. Wybierz `SEQUENCE`.\n- **Pola z klasy bazowej nie trafiły do tabeli.** Brakuje `@MappedSuperclass`.\n- **Zapytanie o wszystkie jest wolne.** `JOINED` łączy każdą podklasę. Wybierz tylko wspólne pola.\n- **Nie da się zmienić typu obiektu.** Typ nie jest stanem. Status trzymaj w enumie.' },
];
