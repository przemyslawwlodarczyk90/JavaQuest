// 09/20 mapper: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Masz wiersz z bazy, obiekt z zasadami, żądanie i odpowiedź. Między nimi trzeba ciągle przepisywać pola. W tej lekcji zbierzesz to przepisywanie w jednej klasie i sprawdzisz testem, że nic po drodze nie ginie.\n\nPo tej lekcji będziesz umieć:\n\n- napisać cztery zamiany dla jednego pojęcia,\n- zapisać pustą liczbę bez wyjątku,\n- wykryć testem zgubione i zamienione pola,\n- powiedzieć, czego mapper robić nie powinien.' },
    2: { t: 'Mapper to klasa, która zamienia jeden kształt danych na drugi. Nic nie liczy i o niczym nie decyduje. Ma zwykle cztery metody:\n\n- wiersz z bazy na obiekt,\n- obiekt na parametry SQL,\n- żądanie na obiekt,\n- obiekt na odpowiedź.\n\nPierwsze dwie znają bazę, dwie ostatnie świat zewnętrzny. Dzięki temu zmiana kolumny albo pola w API kończy się w jednej klasie, a reszta programu jej nie zauważa.' },
    3: { t: 'Jedziesz za granicę i masz przejściówki do gniazdek. Laptop się nie zmienia, gniazdko też nie. Zmienia się tylko mały element pomiędzy. Trzymasz je wszystkie w jednej szufladzie, więc gdy kraj zmieni gniazdka, wiesz, gdzie szukać. Mapper to taka szuflada. Przejściówka nie decyduje, czy laptop ma działać, i mapper też o niczym nie decyduje.' },
    4: { t: 'Każda strzałka to jedna krótka metoda. Obiekt z zasadami stoi w środku i nie zna żadnego z sąsiadów: ani tabeli, ani kształtu odpowiedzi:' },
    5: { t: 'Trzymaj SQL obok metody, która wypełnia jego znaki zapytania. Wtedy widać, czy kolejność się zgadza. Baza nie pomoże: gdy zamienisz dwa napisy, zapisze je bez słowa.\n\n`fromRow()` czyta po nazwach i nie woła `next()`, więc pasuje i do jednego wiersza, i do listy:' },
    6: { t: 'Żądanie nie ma numeru ani kosztu, a odpowiedź nie pokazuje kosztu. Umowne 0 znaczy „jeszcze bez numeru”, nada go baza. Skrót hasła też powstaje wcześniej, w usłudze, a mapper dostaje go gotowego. Te dwie metody dostają i oddają zwykłe obiekty, więc sprawdzisz je testem bez bazy:' },
    7: { t: 'Jedno dodanie produktu używa wszystkich czterech metod. Przy zmianie produktu droga zaczyna się od odczytu starego wiersza, bo klient nie zna kosztu i sam go nie odeśle. Po zapisie warto odczytać wiersz jeszcze raz, bo numer i datę utworzenia uzupełniła baza, a obiekt sprzed zapisu ich nie zna:' },
    8: { t: 'Zapisz obiekt, odczytaj go i porównaj. Jeśli zgubisz pole w jednej z metod, test to pokaże. Każdemu polu daj inną wartość, bo zamienione miejscami dwie jedynki wyglądają tak samo. Dodaj też wiersz z pustymi wartościami.\n\nTen test ma jedną lukę: gdy zapis i odczyt pomylą się tak samo, błędy się zniosą. Dlatego raz sprawdź samą tabelę zwykłym `SELECT nazwa`. Kwoty porównuj przez `compareTo()`, bo 19.9 wróci z bazy jako 19.90.' },
    9: { t: '- `RowMapper` w Springu: droga z bazy.\n- MapStruct: sam pisze kod zamian przy kompilacji.\n- Jackson: zamienia obiekty na JSON i z powrotem.\n- Hibernate: zamienia encje na wiersze według adnotacji.\n- Repozytorium z następnego rozdziału: wykonuje zapytania, a mapper składa z nich obiekty.' },
    10: { t: '- `bind` użyty z innym SQL niż ten, dla którego powstał.\n- Nowe pole dopisane w `fromRow`, a zapomniane w `bind`.\n- Mapper, który pyta bazę: przy liście robi się N+1.\n- Rabaty i warunki w mapperze: zasady szukaj w obiekcie.\n- `setInt` dla liczby, która może być pusta: wyjątek zamiast NULL.\n- Zmiana produktu przez nowy obiekt z `null`: pola, których klient nie widział, znikną z bazy.' },
    11: { t: 'Kolumna `cena` zmienia nazwę i jedno z tych miejsc zostaje stare. Nazwa kolumny to dla Javy zwykły napis, więc kompilator nie ostrzeże. Trzecia metoda czyta po numerach w innej kolejności i nikt już nie wie, czy to celowo:' },
    12: { t: 'Zapytania się różnią, a zamiana wiersza jest jedna. Nowa kolumna to jedna poprawka w `fromRow()` i nie ma czego zapomnieć. Takie samo miejsce dostaje komunikat o zepsutym wierszu: łapiesz błąd raz i dopisujesz numer. Warunek jest taki, że każde zapytanie oddaje te same kolumny:' },
    13: { t: 'Wspólny interfejs przydaje się dopiero, gdy ktoś go używa dla wielu typów. Poniżej są też cztery sposoby zapisania pustej wartości, z których jeden kończy się wyjątkiem:' },
    14: { t: '- Zapis, odczyt i API: osobna klasa mappera.\n- Sam raport: jedna lambda z wiersza prosto na odpowiedź.\n- Odpowiedź z trzema polami: metoda `from()` w rekordzie wystarczy.\n- Kilkadziesiąt dużych klas: MapStruct.\n- Lista i szczegóły: dwie metody o jasnych nazwach zamiast jednej z parametrem `true`.\n- Mapper chce pytać bazę: pobierz dane wcześniej i podaj mu gotowe.' },
    15: { t: 'Mapper przepisuje dane między kształtami i nic więcej. Trzymaj cztery zamiany w jednym miejscu, a SQL obok kolejności parametrów. Test „zapisz, odczytaj, porównaj” z różnymi wartościami wykryje większość pomyłek. Przy każdym nowym polu zapytaj trzy razy: czy ma być w bazie, w żądaniu i w odpowiedzi.' },
  },
  o: {
    19: { A: 'W klasie Product, przy definicji pól' },
    23: { D: 'Nie, bo rabat może liczyć tylko baza' },
    32: { B: 'Wkleić numer prosto do tekstu SQL', C: 'Ustawić numer jako pierwszy, przed bind()' },
    39: { D: 'Przy pierwszym zapisie do bazy' },
    43: { D: 'Rekord ProductResponse' },
    48: { B: 'Przy otwieraniu połączenia' },
    57: { B: 'Problem N+1 zapytań' },
    62: { D: 'Żądanie HTTP na połączenie z bazą' },
    63: { C: 'Potrzebuje wspólnej klasy bazowej' },
    66: { A: 'Tak, bo jako pierwsze widzi hasło' },
    67: { D: 'Nikt, baza sama odrzuci każdy minus' },
    73: { D: 'Zmienić nazwę i zaraz wdrożyć program' },
    78: { A: 'Zła cena zamieni się w null' },
    79: { C: 'Konwerter rzuca wyjątki, mapper nigdy' },
    83: { A: 'Czy piąta kolumna ma UNIQUE', C: 'Czy pula ma pięć połączeń' },
    91: { A: 'Czy pula ma wolne połączenia', C: 'Czy odpowiedź nie ma za dużo pól', D: 'Czy metody mappera są statyczne' },
    94: { A: 'Zamienić byte[] na tekst Base64' },
    97: { B: 'Czy nazwa jest taka sama jak w bazie', C: 'Czy zmieści się w jednej linii kodu' },
  },
  w: {
    1: 'Wiersz na obiekt, obiekt na odpowiedź i nic więcej. Decyzja o rabacie należy do obiektu z zasadami, a połączenie i transakcja do klas, które wykonują zapytania.',
    2: 'Dostaje bieżący wiersz i oddaje obiekt. bind() idzie w przeciwną stronę, a dwie pozostałe metody w ogóle nie znają bazy: rozmawiają ze światem zewnętrznym.',
    3: 'Po niej wystarczy executeUpdate(). Musi znać kolejność znaków zapytania, dlatego mieszka obok swojego SQL. Sama niczego nie wysyła ani nie zatwierdza.',
    4: 'SQL ma najpierw nazwisko, a kod wstawił najpierw imię. Oba są napisami, więc baza nie protestuje i dane zapisują się zamienione. Wykryje to test z różnymi wartościami.',
    5: 'setString(1, null) zapisuje NULL i nie potrzeba osobnego setNull(). Pusty tekst to co innego: znaczy „opis jest, ale nic w nim nie ma”. Oracle tych dwóch rzeczy akurat nie rozróżnia.',
    6: 'setInt() chce zwykłego int, a null nie da się w niego zamienić. Wyjątek leci w Javie, zanim cokolwiek pojedzie do bazy. Użyj setObject(1, sztuk, Types.INTEGER).',
    7: 'setObject z typem przyjmie null i zapisze NULL, a getObject oddaje go bez zamiany na zero. Obie metody muszą grać razem: samo getInt() przy odczycie zepsułoby efekt.',
    8: 'bind() zapomniał o nowym polu, a drugi znak zapytania został pusty. Baza nie zgaduje, że miało być NULL. To dobrze: błąd wychodzi przy pierwszym zapisie, a nie po miesiącu.',
    9: 'Kolumna ma dwa miejsca po przecinku, więc oddaje 19.90. Wartość jest ta sama, ale equals() z 19.9 powie, że to co innego. W teście porównuj przez compareTo() == 0.',
    10: 'Druga liczba mówi, ile cyfr jest po przecinku, więc z 1990 powstaje 19.90 razem z końcowym zerem. Zamiana jest dokładna, w przeciwieństwie do dzielenia double przez 100.',
    11: 'Przecinek przesuwa się o dwa miejsca w prawo i zostaje 1990 groszy. longValueExact() rzuci wyjątek, gdyby zostały części grosza, więc niczego nie zgubisz po cichu.',
    12: '19.999 zł to 1999,9 grosza, a long nie ma miejsca na ułamek. Końcówka „Exact” woli przerwać, niż po cichu go obciąć. Najpierw zdecyduj o zaokrągleniu przez setScale().',
    13: 'Zapis i odczyt pomyliły się tak samo, więc błędy się znoszą i test tam i z powrotem przechodzi. W tabeli dane są mimo to zamienione. Raz sprawdź samą tabelę zwykłym SELECT.',
    14: 'Oba pola mają wartość 1, więc zamiany nie widać i test przechodzi mimo błędu. Dla Box(1, 2) dostałbyś false. W teście daj każdemu polu inną wartość.',
    15: 'ordinal() liczy od zera, więc druga stała ma numer 1. Po dopisaniu stałej w środku numer się przesunie i stare wiersze zmienią znaczenie. Dlatego zapisuj name().',
    16: 'valueOf() wymaga dokładnej nazwy, także wielkości liter, i nie zwraca null dla nieznanej. Mapper powinien dołożyć do błędu numer wiersza, bo sam wyjątek go nie zna.',
    17: 'Pusty strumień daje pustą listę, a lambda nie wykona się ani razu. Nie potrzeba osobnego if dla braku produktów. toList() nigdy nie oddaje null.',
    18: 'null znaczy „bez zmian”, więc zostaje stara cena 20. Integer pozwala odróżnić brak od zera. Przy zwykłym int brak wyglądałby jak 0 i produkt byłby za darmo.',
    19: 'Dopisujesz kolumnę i od razu widzisz obie rzeczy do poprawy. Kolejność ? wynika z SQL, więc rozdzielenie ich to proszenie się o pomyłkę. Produkt i kontroler o SQL nie powinny nic wiedzieć.',
    20: 'W odpowiedzi może go celowo nie być, ale to też decyzja. Konstruktor rekordu przypomni o dwóch miejscach, które tworzą Product. O bind() i toResponse() kompilator nie wspomni.',
    21: 'Jeśli SQL też nie ma tej kolumny, błędu nie będzie, bo wszystko jest poprawne. Dane giną przy każdym zapisie. Wykryje to test „zapisz i odczytaj”, ręczne klikanie zwykle nie.',
    22: 'To ukryte N+1: jedno wywołanie zamiany wygląda niewinnie, a w środku siedzi zapytanie. Dane pobierz wcześniej, np. mapę kategorii, i podaj mapperowi gotowe.',
    23: 'Inaczej cena na liście i w koszyku policzy się w dwóch miejscach i kiedyś wyjdą różne wyniki. Zasadę w obiekcie sprawdzisz testem. Baza też nie jest jedynym miejscem na rabat.',
    24: 'Znaczenie zostaje to samo, zmienia się postać: 19,90 zł i 1990 groszy to ta sama cena. Obniżenie jej byłoby już decyzją, a tę podejmuje obiekt z zasadami.',
    25: 'Kursor prowadzi ten, kto zadał pytanie: if dla jednego wiersza, while dla listy. next() w środku zjadałoby co drugi wiersz, i to bez żadnego wyjątku.',
    26: 'Nazwa kolumny to napis, więc kompilator jej nie sprawdza, a baza starej nazwy nie przekieruje. Zapomniana metoda bywa rzadko używana i błąd znajdzie klient. Jedna metoda to jedno miejsce.',
    27: 'Raport nic nie zmienia, więc nie ma tu zasad do pilnowania ani czego zapisywać. Pełne obiekty byłyby tylko dodatkową pracą. ResultSet nie przeżyje jednak zamknięcia połączenia.',
    28: 'Trzy pola do przepisania nie potrzebują osobnego pliku. Gdy dochodzi baza, żądania i kilka odpowiedzi, osobna klasa zbiera to w całość. JDBC niczego tu nie narzuca.',
    29: 'Zmiana strony wymagałaby wtedy zmiany produktu, a przy drugim API doszłaby kolejna metoda. Lepiej, gdy odpowiedź zna produkt, a nie odwrotnie. Java obu zapisów nie zabrania.',
    30: 'MAX + 1 pomyli się przy dwóch osobach naraz, a numer nadaje baza. Osobny NewProduct jest najczystszy, bo w ogóle nie ma pola id. Zero jest najprostsze, tylko trzeba pamiętać, co znaczy.',
    31: 'Obiekt sprzed zapisu nie zna wartości domyślnych, które wpisała baza. RETURNING * w PostgreSQL oddaje je bez drugiego zapytania. Zegar przeglądarki może chodzić źle.',
    32: 'Działa, dopóki początek ma tę samą kolejność, a WHERE stoi na końcu. Numer ustawiony jako pierwszy zostałby nadpisany przez nazwę. Trzymaj oba SQL obok siebie.',
    33: 'Klient nie przysłał kosztu, bo go nie widzi. Gdyby mapper wstawił null, zwykła zmiana nazwy skasowałaby koszt w bazie. Przepisz go ze starego obiektu.',
    34: 'UPDATE zapisuje to, co dostał, a null to dla niego zwykła wartość „pusto”. Najpierw odczytaj stary wiersz i nałóż zmiany. Albo zmieniaj w SQL tylko te dwie kolumny.',
    35: 'Każde pole przejdzie obie drogi, więc zgubione od razu widać. Kompilacja nie sprawdzi nazw kolumn ani kolejności. Dołóż jedno sprawdzenie samej tabeli, by złapać błędy, które się znoszą.',
    36: 'Różne pokażą zamienione kolumny, a puste fałszywe zera. Same zera ukryją oba błędy. Losowe wartości potrafią raz przejść, a raz nie, i trudno wtedy powtórzyć błąd.',
    37: 'Dostają zwykłe obiekty i oddają zwykłe obiekty, więc takie testy trwają milisekundy. bind() i fromRow() potrzebują prawdziwego sterownika, bo to z nim się dogadują.',
    38: 'Po to jest warstwa pośrednia: w środku long, a odpowiedź dalej ma price: 19.90. Klient nie zauważy zmiany. Poprawiasz same zamiany i test, który ich pilnuje.',
    39: 'MapStruct pisze kod przy kompilacji, więc od razu widzi pole bez pary. Ustaw unmappedTargetPolicy = ERROR. Bez tego dostaniesz tylko ostrzeżenie, które łatwo przeoczyć wśród innych.',
    40: 'Kompilator nic nie powie, bo nazw szuka dopiero działający program. Pole po prostu będzie null. Może też skopiować pole, którego nie chcesz pokazać, tylko dlatego, że nazwy się zgadzają.',
    41: 'Przy kilku klasach ręczny kod to kilkanaście linii i brakujący argument konstruktora od razu widać. Biblioteka zaczyna się opłacać przy dziesiątkach dużych klas.',
    42: 'Metody „nie obsługuję” to znak, że interfejs jest za szeroki. Rób małe: RowMapper osobno, Binder osobno. Raport weźmie wtedy tylko to, czego potrzebuje.',
    43: 'Tam ResultSet jest jeszcze otwarty i tam znane są kolumny. Dalej idą już gotowe obiekty. Kontroler ani Product nie powinny nawet importować java.sql.',
    44: 'Zmiana bazy albo zapytania nie dotknie kodu obsługującego HTTP. ResultSet zmuszałby kontroler do pilnowania połączenia. Koszt zakupu zostaje ukryty, bo w odpowiedzi go nie ma.',
    45: 'bind() jeszcze niczego nie wysłał, więc błędu bazy tam nie zobaczysz. Klasa wykonująca zapis wie też, co się działo, i zamieni kod na zrozumiały wyjątek.',
    46: 'Sterownik zna klasy java.time i sam dobierze zapis. Napis zależałby od formatu i łatwo zamienić dzień z miesiącem: 03.04 to kwiecień albo marzec, zależnie od kraju.',
    47: 'Dwa zapytania na całą stronę wystarczą: produkty i ich tagi. Mapper tylko składa. Gdyby pytał sam dla każdego wiersza, przy stu produktach byłoby sto jeden zapytań.',
    48: 'SELECT * dalej działa, tylko oddaje mniej kolumn, więc błąd zgłosi dopiero getString("opis"). Pusta tabela go ukryje. Test z jednym wierszem złapie to przed wdrożeniem.',
    49: 'getBigDecimal("cena") szuka kolumny w wyniku, a nie w tabeli. Zamiana i lista kolumn muszą do siebie pasować. Dla krótkiej listy zrób osobny rekord i osobną zamianę.',
    50: 'Dopisujesz kolumnę raz i ma ją każde zapytanie. To bezpieczne sklejanie, bo napis pochodzi z kodu, a nie od klienta. Szybkości to nie zmienia.',
    51: 'Na napisach nie policzysz sumy ani nie posortujesz cen, bo „100” stanie przed „20”. Liczbę trzymaj jak najdłużej. Ktoś w innym kraju zobaczy też inny zapis waluty.',
    52: 'Ktoś inny zobaczy „Poland”, a kod „PL” jest ten sam dla wszystkich. W bazie trzymaj to, co się nie zmienia. Tłumaczenie to sprawa wyglądu, a nie produktu.',
    53: 'Reszta programu widzi czysty boolean i nie musi wiedzieć o dziwactwie starej tabeli. Pamiętaj o obu kierunkach: sam odczyt zostawiłby zapis, którego stary system nie zrozumie.',
    54: '"T".equals(x) po cichu zrobi z niego false i nikt nie dowie się, że dane są zepsute. Zgadywanie w drugą stronę jest tak samo złe. Numer wiersza pozwoli szybko go poprawić.',
    55: 'Tę samą metodę użyjesz dla klienta i dla dostawcy, zmieniając przedrostek kolumn. Główna zamiana zostaje krótka. Jedna kolumna z tekstem zabrałaby możliwość szukania po mieście.',
    56: 'Jedna pomyłka w numerach i dwa pola zamienią się miejscami. Dopisuj na końcu albo użyj licznika int i = 1; setString(i++, …). Spring ma też nazwane parametry.',
    57: 'Wartość trafia do miejsca po nazwie, więc kolejność przestaje mieć znaczenie. Zwykły JDBC zna tylko numery. Nazw kolumn w SQL nadal nikt nie sprawdzi przed uruchomieniem.',
    58: 'IDE nie zmieni napisu :price w SQL, gdy przemianujesz pole. Kompilator też milczy, bo to zwykły tekst. Test zapisu wykryje to od razu.',
    59: 'find(id).map(Mapper::toResponse) nie zawoła jej dla braku produktu, a kontroler odda 404. Odpowiedź z samymi zerami udawałaby prawdziwy produkt za darmo.',
    60: 'Przepisanie kilku pól w pamięci trwa ułamki mikrosekundy. Prawdziwe pytanie brzmi: po co klientowi sto tysięcy naraz. Zrób strony, a oszczędzisz też bazę i sieć.',
    61: 'Odpadają fromRow() i bind(), bo robi to Hibernate. Granica z klientem zostaje: nie zgadnie on, że koszt jest tajny, a rolę ustala serwer.',
    62: 'To jeszcze jeden mapper, na samym brzegu programu. Dopasowuje pola rekordu do kluczy JSON, dlatego kształt rekordów od razu widać w odpowiedzi. Bazy nie dotyka.',
    63: 'Prosta zamiana nie potrzebuje niczego poza danymi. Pięć zależności to pięć powodów do zmian i trudny test. Wynieś pytania do usługi, a mapperowi podaj gotowe wartości.',
    64: 'Dostają dane i oddają dane, więc nie ma czego pamiętać. Gdy zamiana potrzebuje np. adresu serwera zdjęć, zrób obiekt z polem. Pamięci to w praktyce nie zmienia.',
    65: 'Na teście i na produkcji adres jest inny, więc nie może być wpisany w kod. W bazie trzymaj samą nazwę pliku: przeprowadzka na inny serwer nie ruszy wtedy ani jednego wiersza.',
    66: 'Haszowanie jest celowo wolne i ma ustawienia, więc test zamiany trwałby i zależał od nich. Skrót musi powstać, tylko nie tutaj. Zamiana powinna zostać prosta i szybka.',
    67: 'Pierwsze daje ładny komunikat przy polu, drugie jest ostatnią zaporą. Zamiana -5 na 5 byłaby zgadywaniem. Baza odrzuci minus tylko wtedy, gdy ktoś napisał CHECK.',
    68: 'Tabela i klasa nie muszą mieć tylu samo elementów, od tego jest zamiana. Upewnij się, że podział da się odtworzyć. „Anna Maria Nowak” trudno podzielić na pewno.',
    69: 'Test tam i z powrotem od razu to pokaże, a wtedy decydujesz: zmienić kolumnę czy pogodzić się ze stratą. Podobnie nanosekundy bywają ucinane do mikrosekund.',
    70: 'PostgreSQL trzyma mikrosekundy, a Java na wielu systemach ma dokładniejszy zegar. Końcówka znika i equals() daje false. W teście użyj truncatedTo(ChronoUnit.MICROS).',
    71: 'Czytaj przez getObject(…, Integer.class). Zero udawałoby prawdziwą wartość i zaniżało średnie, a umowne -1 ktoś kiedyś doda do sumy. null mówi wprost, że danych nie ma.',
    72: 'Stary mapper jej nie zna, nie pyta o nią i nic mu nie przeszkadza. Usunięcie albo zmiana nazwy zatrzyma stary program, zanim wejdzie nowy. Usuwaj dopiero, gdy nikt już nie czyta.',
    73: 'Przez chwilę działają obie wersje programu i każda musi znaleźć swoją kolumnę. Potem skopiuj dane, przełącz odczyt, a starą usuń na końcu. Mapper zmieniasz w kilku małych krokach.',
    74: 'Nazwa mówi, co dostaniesz, a boolean w wywołaniu toResponse(p, true) nic nie mówi. Jedna metoda z pustymi polami zostawia też pytanie, czy opisu nie ma, czy tylko go pominięto.',
    75: 'Mapper daje dwa kształty i nie wie, kto pyta. O prawach decyduje ten, kto zna zalogowaną osobę. W przeglądarce jest już za późno, bo koszt zdążył do niej dojechać.',
    76: 'Kusi, bo to jedna linijka. Kompilator nie sprawdzi w niej niczego, a zmiana nazwy pola po cichu da null. Polskie znaki i długie napisy przejdą bez kłopotu.',
    77: 'Wczytanie wysłanego zamówienia nie może wysłać maila po raz drugi ani zmienić daty. restore() tylko ustawia pola. Mapper nadal jest potrzebny, bo to on ją woła.',
    78: 'Wyjątek z konstruktora przerywa pętlę i klient nie zobaczy żadnego produktu. Popraw dane w bazie i dodaj CHECK. Do tego czasu komunikat z numerem wiersza bardzo pomaga.',
    79: 'Mapper często używa małych konwerterów, np. dla groszy albo „T/N”. Taki konwerter przetestujesz osobno i użyjesz w kilku mapperach. Wyjątek może polecieć z obu.',
    80: 'Zmiana produktu nie powinna powodować konfliktu z kimś, kto poprawia klienta. Plik na 5000 linii trudno też czytać. Osobna klasa na każdą metodę to druga przesada.',
    81: 'Mapper nie wie, czy wysyłasz pojedynczo, czy paczką, tylko ustawia wartości. Dlatego ta sama metoda pasuje do obu. Nowe prepareStatement() w pętli zniszczyłoby paczkę.',
    82: 'Parametry zostają do następnej zmiany, więc drugi produkt dostanie cudzy koszt. Nie będzie żadnego błędu. Ustawiaj każdy, także pusty: setBigDecimal(3, null) zapisze NULL.',
    83: 'Zwykle dopisano kolumnę w SQL, a zapomniano o metodzie. Numer w komunikacie mówi, który znak został pusty. Trzymanie SQL i bind() obok siebie utrudnia taką pomyłkę.',
    84: 'Sterownik zna liczbę znaków po przygotowaniu polecenia, więc od razu wie, że piątego nie ma. Dobrze, że mówi o tym głośno: cichy błąd zapisałby niepełny produkt.',
    85: 'Reguła ma jedno miejsce i łatwo ją sprawdzić dla dowolnej daty. LocalDate.now() w mapperze zepsułoby test po miesiącu. Zegar klienta może chodzić źle.',
    86: 'Klient dostanie wtedy 400 z nazwą pola, a nie 500 z NullPointerException. trim() rzuci dokładnie ten sam wyjątek. Pusty catch ukryłby brak nazwy i zapisał dziwny produkt.',
    87: 'Dodaj uczciwie, że w małym programie wystarczy metoda from() w rekordzie. Ani JDBC, ani Java go nie wymagają. To podział pracy, który opłaca się wraz ze wzrostem projektu.',
    88: 'MapStruct generuje zwykły kod przy kompilacji, bez refleksji, więc działa szybko i da się go przeczytać. Ręczny kod nie jest błędem. Decyduje liczba klas i to, ile pól się powtarza.',
    89: 'Klasa od bazy z mapperem to jedyne miejsce, które zna tabelę. Zmiana nazwy to wtedy jeden plik do przejrzenia. W innych klasach używasz już product.price().',
    90: 'Tam jest linijka, która wpisuje name do displayName. Jedno znane miejsce skraca poszukiwania do minuty. Bez mappera trzeba by przejrzeć wszystkie kontrolery.',
    91: 'catch, który oddaje pustą listę, zamienia błąd w „nie ma produktów”, a to dwie różne wiadomości. Wyjątek ma iść wyżej, wtedy w logu widać np. brak kolumny.',
    92: 'Dlatego przy zmianie danych zaczynasz od wiersza z bazy, a nie od tego, co odesłał klient. Odwracalna jest tylko zamiana, która niczego nie pomija, np. zapis i odczyt.',
    93: 'Nie trzeba if (product != null), bo dla pustego Optional metoda w ogóle się nie wykona. Kontroler dostaje Optional i oddaje 200 albo 404. Do bazy nic przy tym nie wraca.',
    94: 'Krótka zamiana potrzebuje też krótkiego SELECT. Samo pominięcie w odpowiedzi nie oszczędzi pracy bazie ani pamięci programu. Base64 powiększyłby dane jeszcze o jedną trzecią.',
    95: 'Szukanie, eksport i mail też dostaną wielkie litery, a po zapisie zmiany trafią nawet do bazy. Oryginału nie da się potem odtworzyć. Wygląd zostaw na sam koniec drogi.',
    96: 'Każda linijka to jedno pole i widać na pierwszy rzut oka, czego brakuje. Gdy pojawia się if z zasadą firmy, przenieś go do obiektu, gdzie ktoś go będzie szukał i testował.',
    97: 'To trzy osobne odpowiedzi: koszt ma być w bazie, ale nie w żądaniu ani odpowiedzi dla klienta. Domyślne „wszędzie” to prosta droga do wycieku. Nazwy mogą się różnić, od tego jest zamiana.',
    98: 'Zapytanie, fromRow(), zasady, toResponse(). Zapis idzie w drugą stronę: żądanie, obiekt, bind() i baza. Obiekt z zasadami zawsze stoi w środku.',
    99: 'Np. MERGE zamienisz na ON CONFLICT, a kody błędów sprawdzisz od nowa. Reszta programu nie wie, że cokolwiek się stało. Samo JDBC zapytań nie tłumaczy.',
    100: 'A w teście różne wartości w każdym polu i jeden wiersz z pustymi. Rabaty zostaw obiektowi, zapytania klasie od bazy, a czytanie kolumn jednej metodzie.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: którą pomyłkę złapie test', t: 'Test „zapisz, odczytaj, porównaj” jest bardzo dobry, ale nie idealny. Sprawdźmy cztery mappery. Trzy z nich są zepsute.\n\n1. **Dobry.** To, co wraca, jest równe temu, co zapisano.\n2. **Zamienione napisy w zapisie.** Nazwa trafia do kolumny `kolor`. Baza nie protestuje, bo to i to jest napisem. Test widzi różnicę.\n3. **Zapomniane pole w odczycie.** Kolor wraca jako `null`. Test też to widzi.\n4. **Zamiana w zapisie i taka sama w odczycie.** Błędy się znoszą i test jest zielony. Dopiero zwykłe `SELECT nazwa` pokazuje w tabeli „czerwony”.\n\nOstatnia próba używa jeszcze raz zepsutego mappera z punktu 2, ale nazwa i kolor mają tę samą wartość. Test przechodzi, choć kod jest zły. Dlatego w danych testowych każde pole ma inną wartość.', k: String.raw`import java.sql.*;

record Product(String name, String color) { }
interface Bind { void set(PreparedStatement p, Product x) throws SQLException; }
interface Read { Product get(ResultSet r) throws SQLException; }

static void sprawdz(String nazwa, Product wzor, Bind zapis, Read odczyt) throws SQLException {
    try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
        s.execute("CREATE TABLE produkty (nazwa VARCHAR(20), kolor VARCHAR(20))");
        try (PreparedStatement p = c.prepareStatement("INSERT INTO produkty (nazwa, kolor) VALUES (?, ?)")) {
            zapis.set(p, wzor);
            p.executeUpdate();
        }
        boolean tamIZPowrotem, tabela;
        try (ResultSet r = s.executeQuery("SELECT nazwa, kolor FROM produkty")) {
            r.next();
            tamIZPowrotem = wzor.equals(odczyt.get(r));
            tabela = wzor.name().equals(r.getString("nazwa"));
        }
        System.out.println(nazwa + ": test " + (tamIZPowrotem ? "zielony" : "czerwony") + ", nazwa w tabeli " + (tabela ? "dobra" : "zła"));
    }
}

Bind dobryZapis = (p, x) -> { p.setString(1, x.name()); p.setString(2, x.color()); };
Bind zamieniony = (p, x) -> { p.setString(1, x.color()); p.setString(2, x.name()); };
Read dobryOdczyt = r -> new Product(r.getString("nazwa"), r.getString("kolor"));
Read bezKoloru = r -> new Product(r.getString("nazwa"), null);
Read tezZamieniony = r -> new Product(r.getString("kolor"), r.getString("nazwa"));

Product kubek = new Product("kubek", "czerwony");
sprawdz("dobry", kubek, dobryZapis, dobryOdczyt);
sprawdz("zamiana w zapisie", kubek, zamieniony, dobryOdczyt);
sprawdz("zgubiony kolor", kubek, dobryZapis, bezKoloru);
sprawdz("zamiana w obu", kubek, zamieniony, tezZamieniony);
sprawdz("zamiana, te same wartości", new Product("x", "x"), zamieniony, dobryOdczyt);
// dobry: test zielony, nazwa w tabeli dobra
// zamiana w zapisie: test czerwony, nazwa w tabeli zła
// zgubiony kolor: test czerwony, nazwa w tabeli dobra
// zamiana w obu: test zielony, nazwa w tabeli zła
// zamiana, te same wartości: test zielony, nazwa w tabeli dobra`,
    grafika: { plik: 'nowe-pole', svg: ['tabele', { title: 'Nowe pole: gdzie ma się pojawić', alt: 'Tabela czterech pól produktu. Nazwa i cena są wszędzie. Koszt jest w bazie i w obiekcie, ale nie w żądaniu ani w odpowiedzi. Numer nadaje baza, więc nie ma go w żądaniu.', note: 'Przy każdym nowym polu przejdź przez wszystkie kolumny tej tabeli.', tables: [{ name: 'Pole produktu a cztery zamiany', cols: ['pole', 'fromRow', 'bind', 'fromRequest', 'toResponse'], rows: [['numer', 'tak', 'nie, nada baza', 'nie', 'tak'], ['nazwa', 'tak', 'tak', 'tak', 'tak'], ['cena', 'tak', 'tak', 'tak', 'tak'], ['koszt', 'tak', 'tak', 'nie', 'nie, tajny']], cell: { '0,2': 'no', '0,3': 'no', '3,3': 'no', '3,4': 'no', '1,1': 'ok', '1,2': 'ok', '1,3': 'ok', '1,4': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: produkt w cztery strony', t: 'Pełna droga: żądanie, zapis, odczyt, odpowiedź, zmiana ceny i raport.\n\n1. **Interfejs `EntityMapper`** opisuje cztery zamiany. Ma trzy typy: obiekt, żądanie i odpowiedź. Warto go mieć, gdy takich klas jest kilka. Przy jednej wystarczą zwykłe metody.\n2. **Zapis i od razu odczyt.** Numer nadała baza, więc obiekt sprzed zapisu ma zero. Odpowiedź budujemy z tego odczytanego.\n3. **Zmiana ceny** zaczyna się od starego wiersza. Koszt zostaje, choć klient nigdy go nie widział. Gdyby zbudować produkt tylko z żądania, koszt zamieniłby się w `NULL`.\n4. **Pusty koszt** zapisuje się bez wyjątku, bo `setBigDecimal` przyjmuje `null`.\n5. **Raport** omija obiekt. Jedna lambda robi z wiersza gotową linijkę. Do samego czytania to rozsądny skrót: nie ma tu żadnych zasad do pilnowania.\n\n`ProductService` przyjmuje żądania i oddaje odpowiedzi. Kto go używa, nie zobaczy ani `Product`, ani niczego z `java.sql` poza wyjątkiem. W następnym rozdziale zapytania przejdą do osobnej klasy, czyli repozytorium.', k: String.raw`import java.sql.*;

record Product(long id, String name, BigDecimal price, BigDecimal cost) { }
record CreateProductRequest(String name, BigDecimal price) { }
record ProductResponse(long id, String name, BigDecimal price) { }

interface EntityMapper<E, C, R> {
    E fromRow(ResultSet row) throws SQLException;
    void bind(PreparedStatement statement, E item) throws SQLException;
    E fromRequest(C request);
    R toResponse(E item);
}

static class ProductMapper implements EntityMapper<Product, CreateProductRequest, ProductResponse> {
    static final String INSERT = "INSERT INTO produkty (nazwa, cena, koszt) VALUES (?, ?, ?)";
    static final String UPDATE = "UPDATE produkty SET nazwa = ?, cena = ?, koszt = ? WHERE id = ?";

    public Product fromRow(ResultSet row) throws SQLException {
        return new Product(row.getLong("id"), row.getString("nazwa"), row.getBigDecimal("cena"), row.getBigDecimal("koszt"));
    }
    public void bind(PreparedStatement statement, Product item) throws SQLException {
        statement.setString(1, item.name());
        statement.setBigDecimal(2, item.price());
        statement.setBigDecimal(3, item.cost());             // null zapisze się jako NULL
    }
    public Product fromRequest(CreateProductRequest request) {
        return new Product(0, request.name().strip(), request.price(), null);
    }
    public ProductResponse toResponse(Product item) {
        return new ProductResponse(item.id(), item.name(), item.price());
    }
}

static class ProductService {
    private final Connection c;
    private final ProductMapper mapper = new ProductMapper();
    ProductService(Connection c) { this.c = c; }

    private Product find(long id) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT id, nazwa, cena, koszt FROM produkty WHERE id = ?")) {
            p.setLong(1, id);
            try (ResultSet row = p.executeQuery()) {
                if (!row.next()) throw new NoSuchElementException("Nie ma produktu " + id);
                return mapper.fromRow(row);
            }
        }
    }

    ProductResponse create(CreateProductRequest request) throws SQLException {
        try (PreparedStatement p = c.prepareStatement(ProductMapper.INSERT, Statement.RETURN_GENERATED_KEYS)) {
            mapper.bind(p, mapper.fromRequest(request));
            p.executeUpdate();
            try (ResultSet klucz = p.getGeneratedKeys()) {
                klucz.next();
                return mapper.toResponse(find(klucz.getLong(1)));
            }
        }
    }

    ProductResponse changePrice(long id, BigDecimal price) throws SQLException {
        Product old = find(id);
        Product changed = new Product(old.id(), old.name(), price, old.cost());    // koszt zostaje
        try (PreparedStatement p = c.prepareStatement(ProductMapper.UPDATE)) {
            mapper.bind(p, changed);
            p.setLong(4, id);
            p.executeUpdate();
        }
        return mapper.toResponse(find(id));
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:cztery"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE produkty (id BIGINT AUTO_INCREMENT PRIMARY KEY, nazwa VARCHAR(50) NOT NULL, "
            + "cena DECIMAL(10, 2) NOT NULL, koszt DECIMAL(10, 2))");
    ProductService service = new ProductService(c);
    System.out.println(service.create(new CreateProductRequest(" kubek ", new BigDecimal("19.9"))));
    System.out.println(service.create(new CreateProductRequest("lampa", new BigDecimal("250"))));
    s.executeUpdate("UPDATE produkty SET koszt = 8 WHERE id = 1");       // wpisała księgowość
    System.out.println(service.changePrice(1, new BigDecimal("25")));

    try (ResultSet row = s.executeQuery("SELECT nazwa, cena - koszt AS zysk FROM produkty ORDER BY id")) {
        while (row.next()) {
            BigDecimal zysk = row.getBigDecimal("zysk");
            System.out.println("raport: " + row.getString("nazwa") + ", zysk " + (zysk == null ? "nieznany" : zysk));
        }
    }
    try {
        service.changePrice(99, BigDecimal.ONE);
    } catch (NoSuchElementException e) {
        System.out.println(e.getMessage());
    }
}
// ProductResponse[id=1, name=kubek, price=19.90]
// ProductResponse[id=2, name=lampa, price=250.00]
// ProductResponse[id=1, name=kubek, price=25.00]
// raport: kubek, zysk 17.00
// raport: lampa, zysk nieznany
// Nie ma produktu 99` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Nazwa i kolor są zamienione w tabeli.** Kolejność w `bind` nie zgadza się z SQL. Baza przyjęła, bo oba pola to napisy.\n- **Nowe pole zawsze jest puste.** Dopisane w jednej z metod, zapomniane w drugiej.\n- **`NullPointerException` przy zapisie.** `setInt` dostał `Integer` równy `null`.\n- **Po zmianie ceny zniknął koszt.** Obiekt zbudowano z samego żądania, bez starego wiersza.\n- **Odpowiedź po zapisie ma numer 0.** Zwrócono obiekt sprzed zapisu, a nie odczytany.\n- **Test nie zgadza się na 19.9 i 19.90.** `equals()` w `BigDecimal` porównuje też liczbę miejsc. Użyj `compareTo()`.\n- **Lista ładuje się coraz dłużej.** Mapper sam pyta bazę o dodatkowe dane dla każdego wiersza.\n- **Kolumna ma nową nazwę i działa tylko część ekranów.** Zamiana wiersza jest skopiowana w kilku miejscach.' },
];
