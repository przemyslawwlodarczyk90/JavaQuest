// 09/01 Wprowadzenie do JDBC: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Znasz już SQL i Javę, ale to dwa osobne światy. Aplikacja z listą zakupów trzyma dane w obiektach i gubi je po zamknięciu. Baza dane pamięta, ale nie zna przycisków ani reguł. W tej lekcji połączysz jedno z drugim i napiszesz pierwszy program, który zapisuje i czyta dane z bazy.\n\nPo tej lekcji będziesz umieć:\n\n- powiedzieć, co robi JDBC, a co sterownik,\n- otworzyć połączenie, wysłać SQL i przejść po wierszach,\n- wybrać między `executeQuery` a `executeUpdate`,\n- zamknąć wszystko, także gdy po drodze poleci wyjątek.' },
    2: { t: 'JDBC to część Javy: zestaw interfejsów z pakietu `java.sql`. Mówią, jak się połączyć, wysłać SQL i odebrać wynik. Dzięki nim ten sam kod Javy może rozmawiać z H2, PostgreSQL i MySQL. Szczegóły konkretnej bazy zna **sterownik**, czyli dołączona biblioteka.\n\nInterfejs mówi tylko, jakie metody istnieją. Działający kod jest w sterowniku. Gdy wołasz `connection.createStatement()` na H2, pracuje klasa z biblioteki H2, choć w twoim pliku nie ma o niej słowa.' },
    3: { t: 'Każde gniazdko w domu ma ten sam kształt, więc lampa nie pyta, skąd płynie prąd. JDBC jest takim gniazdkiem dla baz. Gdy jedziesz za granicę, nie wymieniasz lampy, tylko dokładasz przejściówkę. Tą przejściówką jest sterownik.\n\nPorównanie ma granicę: samo zapytanie SQL też bywa inne w każdej bazie, a tego przejściówka nie poprawi.' },
    4: { t: 'Twój kod zna tylko interfejsy. Resztę robi sterownik: zamienia wywołania na wiadomości, które rozumie dana baza, a odpowiedź z powrotem na liczby i teksty Javy:' },
    5: { t: 'Baza H2 działa w pamięci programu, więc nic nie trzeba instalować. Najpierw tworzymy tabelę, potem dodajemy dwa wiersze, a na końcu je czytamy. `next()` przechodzi do kolejnego wiersza i mówi, czy taki istnieje, dlatego stoi w warunku pętli:' },
    6: { t: 'Interfejsy są w Javie, a sterownik dodajesz jako zależność. Bez niego program się skompiluje, ale przy łączeniu zobaczysz `No suitable driver found`. Ten sam komunikat daje literówka na początku adresu. `getMetaData()` powie, z jaką bazą naprawdę rozmawiasz:' },
    7: { t: 'Każdy powstaje z poprzedniego i każdy trzeba zamknąć. Zamknięcie połączenia zamyka też to, co z niego powstało. Dlatego wyniku nie da się czytać, gdy połączenia już nie ma. Jeden `Statement` ma naraz jeden otwarty wynik, a nowe zapytanie zamyka poprzedni:' },
    8: { t: 'Prawie każda metoda JDBC może rzucić `SQLException`. Kompilator tego pilnuje: trzeba go złapać albo dopisać `throws`. Zapisz kod błędu, a człowiekowi pokaż prosty komunikat. Pod spodem masz trzy adresy H2. Różnią się tym, kto widzi dane i jak długo żyją. Kody warto znać z widzenia: 23505 to powtórzony klucz, a 42S02 w H2 to nieznana tabela:' },
    9: { t: '- Pod Spring Data, Hibernate i jOOQ zawsze pracuje JDBC.\n- Komunikaty błędów tych bibliotek prowadzą do `SQLException`.\n- Małe narzędzia: import pliku, raport, poprawka danych.\n- Testy, które muszą zajrzeć prosto do tabeli.\n- Rekrutacja: „co to jest JDBC?”, „czym różni się `executeQuery` od `executeUpdate`?”, „po co try-with-resources?”.' },
    10: { t: '- Niezamknięte połączenie zajmuje miejsce w bazie. Po pewnym czasie nikt nowy nie wejdzie.\n- `ResultSet` stoi na początku przed pierwszym wierszem. Bez `next()` będzie błąd.\n- Kolumny liczy się od 1, a nie od 0.\n- Baza `jdbc:h2:mem:` znika razem z połączeniem.\n- Literówka w nazwie bazy H2 nie daje błędu, tylko nową, pustą bazę.\n- `getInt()` zamienia puste pole na 0.\n- Literówki w SQL nie wykryje kompilator, bo dla niego to zwykły tekst.\n- Tekstu od użytkownika nie wklejaj do SQL. Użyj `PreparedStatement`.' },
    11: { t: 'Gdy zapytanie rzuci wyjątek, trzy ostatnie linie się nie wykonają. Program działa dalej, tylko z każdym takim błędem ubywa jedno wolne połączenie. Awaria przyjdzie dopiero po godzinach i w zupełnie innym miejscu:' },
    12: { t: 'Wszystko z nawiasu zostanie zamknięte, także po wyjątku i po `return`. Kolejność jest odwrotna niż przy otwieraniu: najpierw wynik, potem polecenie, na końcu połączenie. Wyjątek leci dalej, bo `try` tylko sprząta:' },
    13: { t: '- Czyste JDBC: nauka, małe narzędzie, pełna kontrola nad SQL.\n- `JdbcClient` ze Springa: Twój SQL, mniej powtarzanego kodu.\n- Hibernate: wiele encji, zapisywanie obiektów i ich powiązań.\n- W dużej aplikacji często żyją obok siebie.\n\nWarto znać dół tej wieży. Gdy strona działa wolno, w logu zobaczysz SQL, a nie nazwę metody z Hibernate.' },
    14: { t: 'Praca z JDBC to zawsze te same kroki: połącz się, wyślij SQL, przejdź po wierszach, zamknij. `executeQuery` służy do czytania, a `executeUpdate` do zmian. Pilnuj `next()`, zamykania i kodów błędów. Pusty wynik i zero zmienionych wierszy to nie wyjątek, więc sprawdzaj je sam. W kolejnych lekcjach zajrzysz do każdego z tych obiektów osobno.' },
  },
  o: {
    1: { A: 'Rodzajem bazy danych', C: 'Językiem zapytań podobnym do SQL', D: 'Biblioteką firmy Oracle do rysowania tabel i relacji' },
    2: { B: 'java.db' },
    3: { C: 'Plikiem z adresem i hasłem' },
    4: { A: 'Sprawdza SQL przy kompilacji', C: 'Przechowuje wyniki między uruchomieniami' },
    7: { B: 'executeSelect()', C: 'commit()' },
    8: { C: 'Opisem kolumn tabeli' },
    10: { A: 'Baza szybciej się zamyka' },
    14: { A: 'Wypisze 3', B: 'Zwróci pusty wynik' },
    17: { B: 'Tylko gdy zapytanie wykonuje się raz' },
    18: { A: 'Zwraca następną kolumnę', C: 'Zwraca true, gdy wiersz ma dane' },
    19: { A: 'Żeby następne zapytanie działało szybciej', C: 'Żeby zmiany zatwierdziły się na końcu' },
    20: { B: 'JDBC 4.3' },
    21: { A: 'Niczym, to dwie nazwy jednej metody', C: 'execute() nie zgłasza SQLException' },
    22: { C: 'Drugie dostanie błąd zajętej bazy' },
    23: { A: 'IOException', B: 'DatabaseException', D: 'IllegalStateException' },
    26: { A: 'Ustawić zmienną na null', B: 'Nic, zamknie je następne getConnection()', C: 'Wywołać commit()' },
    40: { A: 'Klasy H2 są prywatne', C: 'Kompilator dopisuje import sam' },
    41: { C: 'Przy pierwszym SELECT' },
    42: { A: 'Potrzebny tylko w testach', B: 'Potrzebny tylko przy kompilacji', C: 'Pobierany z sieci przy każdym starcie' },
    43: { A: 'Hasło do bazy o nazwie sklep' },
    45: { B: 'Do sklepu z wieloma serwerami', C: 'Do kopii zapasowych', D: 'Do danych, które mają przetrwać restart' },
    46: { B: 'JDBC ma inne metody dla każdej bazy', C: 'PostgreSQL nie przyjmuje PreparedStatement', D: 'Sterownik PostgreSQL zmienia wielkość liter w danych' },
    47: { A: 'Wersję sterownika', C: 'Rozmiar puli', D: 'Kolejność kolumn w SELECT' },
    48: { C: 'Metoda, która rzuciła wyjątek' },
    49: { B: 'Połączenie zostanie otwarte na zawsze', C: 'Wyjątek trafi do następnej metody', D: 'Zmiana zostanie wykonana drugi raz' },
    50: { A: 'Treść SQL, żeby mógł ją zgłosić', B: 'Kod SQLState i nazwę tabeli', C: 'Cały stos wyjątku' },
    51: { B: 'W stałej w klasie z połączeniem', C: 'W pliku ustawień w repozytorium', D: 'W adresie bazy, zapisanym w kodzie' },
    52: { A: 'Nic, tak działa każda aplikacja', B: 'Baza zatwierdzi zmiany dwa razy', D: 'Każde kliknięcie zobaczy inną bazę' },
    54: { C: 'Kopię danych z chwili zapytania' },
    56: { B: 'Wywołać rows.size()' },
    57: { A: 'Tak, tak jak lista', B: 'Tak, ale dopiero po next()', C: 'Tak, zwraca liczbę kolumn' },
    58: { A: 'Pętla z sortowaniem', B: 'Drugi ResultSet' },
    59: { A: 'Zbyt mało indeksów', B: 'Wyciek połączeń', D: 'Zablokowane wszystkie wiersze klientów' },
    60: { A: 'Osobny język HQL w bazie', B: 'Własny protokół każdej biblioteki', C: 'REST' },
    61: { B: 'Zawsze, gdy aplikacja ma bazę', C: 'Gdy jest wiele powiązanych encji', D: 'Gdy nikt w zespole nie zna SQL' },
    62: { A: 'Własną bazę w pamięci', C: 'Zapytania tworzone z nazw metod' },
    63: { A: 'Gwiazdka nie działa z getString(nazwa)', C: 'Zwraca wiersze w innej kolejności' },
    65: { C: 'Tylko przy polskich literach' },
    66: { A: 'Przy zamknięciu połączenia' },
    67: { A: 'double', B: 'float z zaokrągleniem' },
    68: { B: 'setString(1, "1 maja 2000")', C: 'Trzema liczbami w trzech kolumnach' },
    69: { A: 'Tekst zostanie ucięty', C: 'Zapytanie wykona się dwa razy' },
    72: { A: 'Zostanie otwarty na zawsze', B: 'Kompilator zgłosi błąd' },
    73: { B: 'Tak, jeśli wątki tylko czytają', C: 'Tak, po wyłączeniu autocommit' },
    74: { B: 'Ustalić kolejność testów', C: 'Uruchamiać je osobno' },
    75: { A: 'Nazwę tabeli z błędem', B: 'Stan połączenia: otwarte czy zamknięte' },
    76: { A: 'Zawiera tylko nazwę klasy', B: 'Znika po zamknięciu połączenia', D: 'Jest pusta przy błędach składni' },
    77: { A: 'Literówka w SELECT', B: 'Brak sterownika', D: 'Zbyt duża tabela w bazie' },
    78: { A: 'Złe hasło' },
    79: { A: 'Hasło, żeby sprawdzić, czy jest dobre', B: 'Samą treść komunikatu' },
    81: { B: 'W klasie obsługującej ekran', C: 'W klasie Item obok pól' },
    82: { A: 'Pusty ResultSet', C: 'Pierwszy zakup z tabeli' },
    83: { C: 'Tak, gdy obie dodają DB_CLOSE_DELAY=-1' },
    84: { A: 'Przy dodaniu zależności H2', C: 'Raz, przy pierwszym uruchomieniu' },
    85: { A: 'Działa, drugie CREATE TABLE jest pomijane' },
    86: { A: 'connection.isClosed()', C: 'connection.getAutoCommit()', D: 'connection != null' },
    88: { B: 'Trzeba najpierw wywołać next()', C: 'Wynik jest już zamknięty', D: 'println wymaga nazwy kolumny' },
    89: { A: 'Każda klasa z zapytaniem', B: 'Sterownik', C: 'Klasa Item' },
    90: { B: 'Wynik zapytania z nazwami kolumn', C: 'Sterownik konkretnej bazy', D: 'Plik z danymi wczytywany przy starcie' },
    91: { A: 'Baza danych wbudowana w Javę', B: 'Biblioteka zamieniająca obiekty na tabele', C: 'Język zapytań zastępujący SQL' },
    92: { B: 'Niczym, wybór to kwestia stylu', C: 'Pierwsze działa bez połączenia' },
    93: { C: 'Bo cofa zmiany po wyjątku' },
    95: { A: 'Za dużą tabelę', C: 'Brak indeksu' },
    96: { A: 'Dobrze, będzie mniej kodu', B: 'Zwróć też Statement', D: 'Ustaw je lepiej jako pole static dla wszystkich' },
    98: { C: 'Od zwiększenia limitu czasu' },
    99: { B: 'Program na serwerze bazy', C: 'Część JDK, wspólna dla wszystkich baz' },
    100: { A: 'Połącz się raz i trzymaj połączenie w polu static', B: 'JDBC zastępuje SQL metodami Javy', C: 'Sterownik dba o zamykanie, więc pilnuj tylko SQL' },
  },
  w: {
    1: 'Interfejsy opisują, co można zrobić, a robi to sterownik danej bazy. Dlatego ten sam kod działa z różnymi bazami. Językiem zapytań nadal jest SQL: JDBC tylko go przenosi.',
    2: 'To część Javy, więc nic nie trzeba dodawać. Obok jest javax.sql, a w nim DataSource. Klasy z com.h2database istnieją w sterowniku, ale kod nie powinien ich znać.',
    3: 'Z niego tworzysz polecenia i przez niego sterujesz transakcją. Danych w nim nie ma: po każdy wiersz trzeba wysłać zapytanie. To żywy kanał, więc trzeba go zamknąć.',
    4: 'Każda baza ma własny sposób przesyłania poleceń, więc każda ma swój sterownik: osobny dla H2, PostgreSQL i MySQL. SQL przekazuje taki, jaki dostał, i go nie poprawia.',
    5: 'execute() zwraca true tylko wtedy, gdy wynikiem są wiersze. CREATE TABLE ich nie daje, a false nie oznacza błędu. Nieudane polecenie rzuciłoby wyjątek.',
    6: 'executeUpdate() zwraca liczbę zmienionych wierszy. Tańsze niż 10 są mleko za 4 i chleb za 6, a ser za 12 już nie pasuje.',
    7: 'Zwraca ResultSet, czyli wiersze do przejścia w pętli. executeUpdate() z SELECT kończy się wyjątkiem, bo ma oddać liczbę zmian, a tu ich nie ma.',
    8: 'Zwykle nie jest listą w pamięci. To wskaźnik na bieżący wiersz, a następne mogą dochodzić z bazy porcjami. Dlatego potrzebuje otwartego połączenia.',
    9: 'Kursor stoi przed pierwszym wierszem, więc nie ma jeszcze czego czytać. Najpierw trzeba wywołać next(). Null znaczyłby co innego: wiersz jest, a pole jest puste.',
    10: 'Bez tego baza w pamięci znika razem z ostatnim połączeniem, więc następne zobaczy pustkę. Liczba -1 znaczy „nigdy nie zamykaj”. Na dysk nic nie trafia.',
    11: 'DESC układa od największej, więc ser za 12 jest pierwszy, a if (rows.next()) przechodzi na ten wiersz. Reszty nikt nie czyta, bo nie ma pętli.',
    12: 'Pętla przechodzi po trzech wierszach i dodaje 4 + 6 + 12. Liczba 3 to liczba wierszy, a nie suma. Prościej byłoby poprosić bazę o SUM(cena).',
    13: 'SQL jest dla Javy zwykłym tekstem, więc literówkę wykryje dopiero baza. Kod 42S02 w H2 znaczy „nie ma tabeli”. Pusty wynik dostałbyś tylko z tabeli, która istnieje.',
    14: 'Baza czyta polecenie według ściśle określonych reguł i niczego nie zgaduje. Kompilator nie sprawdza treści SQL. Dlatego zapytania uruchamia się w testach.',
    15: 'Każdy obiekt powstaje z poprzedniego: Connection, Statement, ResultSet. Polecenia nie da się utworzyć bez połączenia, a po zamknięciu nie ma już czego czytać.',
    16: 'Najpierw cena > 0 pasuje do trzech, potem cena > 5 do dwóch. Jeden Statement może wykonać wiele poleceń po kolei. Poprzedni ResultSet zostaje wtedy zamknięty.',
    17: 'Wartość leci osobno, w miejsce znaku zapytania. Nie zepsuje SQL i nie doda własnych poleceń. Dotyczy to tak samo SELECT, INSERT, UPDATE i DELETE.',
    18: 'Dlatego stoi w warunku while. Po ostatnim wierszu zwraca false i pętla się kończy. O pustych polach nic nie mówi: wiersz z samymi NULL też daje true.',
    19: 'Zamknięcie na końcu metody nie wykona się, gdy wcześniej poleci wyjątek. Sam wyjątek leci dalej: try tylko sprząta. Transakcji też nie zatwierdza.',
    20: 'getMetaData() opowiada o bazie i sterowniku, więc nazwa zależy od adresu połączenia. Przydaje się w logu przy starcie aplikacji: od razu widać, że to nie ta baza.',
    21: 'Do zmian wygodniejsze jest executeUpdate(). execute() przydaje się, gdy nie znasz rodzaju polecenia, np. w programie, który wykonuje SQL z pliku. Oba zgłaszają SQLException.',
    22: 'Nazwa wskazuje wspólną bazę wewnątrz jednego programu. Bez nazwy, jdbc:h2:mem:, każde połączenie ma własną. To częsta przyczyna „znikających” tabel w testach.',
    23: 'To wyjątek sprawdzany, więc trzeba go obsłużyć lub dopisać throws. Ma getSQLState() z kodem błędu, a getMessage() z opisem dla człowieka.',
    24: 'Przegląda znane sterowniki i pyta, który rozumie dany adres. W aplikacjach z serwerem częściej używa się DataSource z pulą połączeń.',
    25: 'Metody JDBC są te same, zmienia się adres i sterownik. SQL może wymagać poprawek, bo bazy różnią się funkcjami i typami, a JDBC tekstu nie tłumaczy.',
    26: 'Serwer bazy przyjmuje ograniczoną liczbę połączeń. Zapomniane blokują miejsce innym. Ustawienie null usuwa tylko twoją zmienną, a serwer nadal czeka na polecenia.',
    27: 'Kursor zaczyna przed pierwszym wierszem. Pierwsze next() staje na mleku, drugie na chlebie. Pętla nie jest potrzebna: to zwykła metoda.',
    28: 'Numer oznacza miejsce w SELECT, licząc od 1, a nie miejsce w tabeli. W zapytaniu cena stoi pierwsza, choć w tabeli jest trzecia.',
    29: 'Kolumny w JDBC numeruje się od 1, inaczej niż tablice w Javie. H2 odpowiada: nieprawidłowa wartość „0” parametru columnIndex. Bezpieczniej podać nazwę.',
    30: 'SUM w pustym zbiorze to NULL, a getInt() zamienia go na 0, bo int nie zna null. Prawdę powie wasNull(). Tu zero pasuje, ale przy cenie znaczyłoby „za darmo”.',
    31: 'Zapytanie się udało, tylko nie znalazło wierszy, więc już pierwsze next() mówi „nie ma”. Pusty wynik to nie wyjątek. Błąd dałaby literówka w nazwie.',
    32: 'Żaden wiersz nie pasował, więc nic nie usunięto. Baza nie uważa tego za błąd, dlatego sprawdzaj wynik: zero często znaczy, że ktoś pomylił nazwę.',
    33: 'Blok try zamknął połączenie przy wyjściu, a copy to ta sama rzecz pod drugą nazwą. Sam obiekt istnieje dalej, więc można go zapytać, ale do bazy już nie sięgnie.',
    34: 'Po close() obiekt istnieje, ale nie rozmawia już z bazą. Błąd zgłosi już createStatement(). Połączenie nie otwiera się samo, trzeba wziąć nowe.',
    35: 'Jeden INSERT może dodać kilka wierszy, po przecinku. executeUpdate() zwraca ich liczbę, a nie liczbę poleceń. To też szybsze niż trzy osobne wysyłki.',
    36: 'Kod 23505 to powtórzona wartość klucza. Baza odrzuca cały wiersz, a dane zostają bez zmian. INSERT nigdy nie zastępuje: do tego jest UPDATE.',
    37: 'getString() dla pustego pola zwraca null, a Java dokleja go jako słowo null. Błąd byłby dopiero przy wywołaniu na nim metody, np. length().',
    38: 'Wynik ma tylko kolumnę nazwa. Tabela ma też cenę, ale zapytanie jej nie pobrało, a ResultSet zna tylko SELECT. Dopisz cenę do listy kolumn.',
    39: 'Alias z AS staje się nazwą kolumny w wyniku, a 4 + 6 + 12 daje 22. Czytelniej niż getInt(1). Bez aliasu nazwa zależałaby od bazy.',
    40: 'Dzięki temu wymiana bazy nie rusza kodu. Sterownik wystarczy mieć w czasie działania. Klasy org.h2 są publiczne, więc import by zadziałał, tylko przywiązałby cię do H2.',
    41: 'Kompilator widzi same interfejsy, a te są w Javie. „No suitable driver found” pojawia się przy getConnection. Sprawdź zależność i początek adresu: literówka daje ten sam komunikat.',
    42: 'Chroni też przed przypadkowym użyciem klas konkretnej bazy w kodzie: taki import się nie skompiluje. Do testów służy osobny zakres, test.',
    43: 'Po początku jdbc:h2: DriverManager poznaje, którego sterownika użyć, a resztę czyta już sam sterownik. Plik miałby ścieżkę, np. ./dane/sklep.',
    44: 'Bez mem baza trafia do pliku. DB_CLOSE_DELAY=-1 przedłuża życie tylko do końca programu. Słowo mem przed ścieżką nadal znaczy pamięć: sprawdziliśmy, folder nie powstał.',
    45: 'Startuje w ułamku sekundy i niczego nie instalujesz. Pamięci nie widzi jednak drugi serwer, a restart ją czyści. Testy ważnej aplikacji puszczaj na tej samej bazie co na produkcji.',
    46: 'JDBC przenosi SQL bez zmian, więc funkcja znana tylko w H2 zatrzyma się na PostgreSQL. Pomaga Testcontainers: prawdziwy PostgreSQL uruchamiany na czas testu.',
    47: 'Literówka w nazwie tworzy w H2 nową, pustą bazę bez żadnego błędu przy łączeniu. Wypisz getMetaData().getURL(). Zły sterownik albo kolumna dałyby wyjątek, a nie pustą listę.',
    48: 'Tam wiadomo, co człowiek próbował zrobić: zapisać, czy tylko obejrzeć. Metoda z SQL zna jedynie tabelę. Technikalia zapisz w logu.',
    49: 'Program działa dalej, jakby zapis się udał, a klient widzi „zapisano”. Wyjątek kończy się w tym bloku i nikt wyżej go nie zobaczy. Zaloguj błąd albo rzuć go dalej.',
    50: 'Treść SQL i nazwy tabel pomagają atakującym, a klientowi nic nie mówią. Podaj numer zgłoszenia: po nim znajdziesz w logu resztę.',
    51: 'Kod trafia do repozytorium, a hasło zostaje w jego historii na zawsze, nawet po usunięciu linii. Zmienną ustawia się na serwerze, więc każde środowisko ma swoje.',
    52: 'Przy każdym otwarciu serwer sprawdza hasło i przygotowuje miejsce, a trwa to często dłużej niż samo zapytanie. Pula trzyma kilka gotowych połączeń i wypożycza je na chwilę.',
    53: 'ResultSet potrzebuje otwartego połączenia, a gotowa lista już nie. Zamknięcie zaraz po executeQuery() da wyjątek przy pierwszym next(). Trzymanie do końca programu blokuje miejsce innym.',
    54: 'Wynik zamyka się razem z połączeniem, a wiersze nie zostały nigdzie przepisane. Zwracaj listę obiektów, a nie otwarty wynik.',
    55: 'Nowe zapytanie zamyka poprzedni wynik, więc zewnętrzna pętla nagle się urwie z wyjątkiem. W pętli w pętli użyj dwóch poleceń albo JOIN.',
    56: 'Baza prześle jedną liczbę zamiast całej tabeli. Największe id też myli: po usunięciu wierszy zostają dziury. ResultSet nie ma metody size().',
    57: 'Zwykły wynik jest czytany w przód, a liczba wierszy może być jeszcze nieznana, bo baza wciąż ich szuka. Policz w pętli albo zapytaj o COUNT(*).',
    58: 'Niech baza liczy to, co umie policzyć. Java dostaje gotowy wynik zamiast 500 wierszy. 500 osobnych zapytań byłoby najgorsze: tyle samo razy trzeba czekać na odpowiedź.',
    59: 'Nazywa się to N+1. Każda podróż to np. 1 ms samej sieci, więc razem cała sekunda. Zwykle wystarczy jedno zapytanie z JOIN. Połączenie jest tu jedno, więc nic nie wycieka.',
    60: 'Biblioteki układają SQL za ciebie, ale wysyłają go przez Connection i czytają ResultSet. Dlatego w ich błędach na dole stoi SQLException z kodem bazy.',
    61: 'Zero dodatkowych bibliotek i pełna kontrola, ale więcej pisania: każdy wiersz zamieniasz na obiekt sam. Przy wielu powiązanych encjach zwykle wygodniejszy jest Hibernate.',
    62: 'Sam zamyka zasoby i zamienia SQLException na czytelniejsze wyjątki. SQL nadal piszesz ty. Zapytania z nazw metod to Spring Data, a nie JdbcClient.',
    63: 'Dodana kolumna ze zdjęciem poleci odtąd do każdej listy, a getInt(2) może trafić w co innego. Wymień kolumny. Od razu widać, z czego korzysta program.',
    64: 'Po dopisaniu kolumny na początku SELECT numer 2 oznaczałby co innego, i to często bez błędu. Nazwa działa w każdej bazie. Numer przydaje się, gdy kolumna nie ma aliasu.',
    65: 'getString("NAZWA") i getString("nazwa") znajdą tę samą kolumnę, sprawdziliśmy to też na „NaZwA”. Gdy dwie kolumny mają tę samą nazwę, dostaniesz pierwszą, więc nadaj aliasy.',
    66: 'To autocommit: każde polecenie jest osobną transakcją i nie da się go już cofnąć. Gdy kilka zmian ma iść razem, wyłącz go i użyj transakcji.',
    67: 'double nie zapisze dokładnie 19,99 i po wielu dodawaniach zgubi grosze. W bazie DECIMAL, a w JDBC setBigDecimal i getBigDecimal. Tekst źle by się sumował i sortował.',
    68: 'Nowe sterowniki rozumieją java.time bez zamiany na java.sql.Date. Data jako tekst zależy od zapisu: 03/04 to w jednym kraju marzec, a w innym kwiecień.',
    69: 'To SQL Injection. Wystarczy apostrof, żeby tekst się zamknął, a reszta stała się poleceniem. Parametr w PreparedStatement zamyka tę drogę.',
    70: 'Dla Javy napis z SQL niczym się nie różni od listy zakupów. Dlatego zapytania sprawdza się testem, który naprawdę łączy się z bazą. Niektóre edytory podkreślą literówkę, ale to nie kompilator.',
    71: 'Odwrotnie niż otwieranie: wynik, polecenie, połączenie. Gdyby połączenie zamknęło się pierwsze, reszta nie miałaby już przez co rozmawiać z bazą.',
    72: 'Zamykanie Statement zamyka jego wynik, sprawdziliśmy to na H2. Jawne zamknięcie jest jednak czytelniejsze i zwalnia pamięć wcześniej, gdy polecenie jeszcze pracuje.',
    73: 'Transakcja należy do połączenia, więc commit jednego wątku zatwierdziłby pół pracy drugiego. Dotyczy to także czytania. Od rozdzielania jest pula.',
    74: 'Np. świeża baza w pamięci albo ROLLBACK po teście. Ustalona kolejność tylko ukrywa kłopot: wróci, gdy ktoś doda nowy test albo uruchomi jeden z nich osobno.',
    75: 'Np. 23505 to powtórka klucza, a 42S02 w H2 brak tabeli. Kod jest pewniejszy niż treść komunikatu, a większość pochodzi ze standardu, więc pasuje do wielu baz.',
    76: 'H2 na polskim komputerze mówi po polsku, a na serwerze po angielsku. Kod zostaje ten sam. Warunek contains("nie istnieje") zadziała więc tylko na twoim laptopie.',
    77: 'Na tym etapie żaden SQL jeszcze nie poleciał, więc zapytanie nie może być winne. Brak sterownika dałby błąd od razu. Ustaw limit czasu łączenia.',
    78: 'Komputer odpowiedział, ale nikt nie otworzył tego portu. Sprawdź, czy serwer działa, i port, zwykle 5432. Złe hasło daje inny błąd, bo wtedy baza już rozmawia.',
    79: 'Bez haseł i danych osobowych, ale z numerem zamówienia lub żądania. Sama treść komunikatu nie powie, w której metodzie to się stało. Dołącz cały wyjątek.',
    80: 'Reszta programu pracuje na zwykłych obiektach i nie zna bazy, a połączenie można od razu zamknąć. ResultSet kazałby trzymać je otwarte, aż ktoś skończy czytać.',
    81: 'Zmiana tabeli dotknie wtedy jednego miejsca. Klasa Item ma tylko opisywać zakup, a ekran tylko pokazywać. Ten układ nazywa się DAO i ma w kursie osobny rozdział.',
    82: 'Wywołujący od razu widzi, że wyniku może nie być, i musi to obsłużyć. Zakup z id 0 wyglądałby jak prawdziwy i ktoś by go wyświetlił.',
    83: 'Baza w pamięci żyje wewnątrz jednego procesu Javy, a drugi proces nie ma do niej dostępu, choćby nazwa była ta sama. Do wspólnych danych potrzebny jest serwer bazy.',
    84: 'Każdy start zaczyna od pustej pamięci, więc CREATE TABLE zawsze się udaje. W prawdziwej aplikacji baza zostaje, a tabele tworzy Flyway lub Liquibase.',
    85: 'Plik przetrwał, więc tabela już tam jest i baza zgłasza 42S01. Na próbę pomaga IF NOT EXISTS, a na stałe migracje. Danych polecenie nie rusza.',
    86: 'Liczba to limit czekania w sekundach, a sterownik naprawdę pyta serwer. isClosed() mówi tylko, czy sam je zamknąłeś, więc po awarii sieci nadal odda false.',
    87: 'Pierwsze next() od razu oddało false, czyli żaden wiersz nie pasował. Każdy z pozostałych problemów dałby wyjątek. Sprawdź warunek WHERE i to, czy to ta baza.',
    88: 'W H2 zobaczysz coś w rodzaju „rs6: … columns: 1 rows: 3”, a nie dane. Wiersze trzeba przejść samemu i z każdego wziąć kolumny.',
    89: 'Zmiana serwera to wtedy jedna linia w konfiguracji, a hasło nie krąży po klasach. Reszta prosi o gotowe połączenie i nie wie, skąd się wzięło.',
    90: 'Zastępuje DriverManager w aplikacjach serwerowych. close() na takim połączeniu zwykle oddaje je do puli zamiast zamykać. Spring Boot tworzy ją z ustawień.',
    91: 'Dodaj cztery kroki: połączenie, polecenie, wynik, zamknięcie. Zamiana obiektów na tabele to ORM, np. Hibernate, który stoi piętro wyżej i sam używa JDBC.',
    92: 'SELECT i zmiany danych, czyli INSERT, UPDATE, DELETE. Pomyłka nie przejdzie po cichu: H2 rzuca wyjątek w obie strony. Dodaj, że zero zmienionych wierszy to nie błąd.',
    93: 'Wspomnij o wycieku połączeń: aplikacja działa, a po godzinie staje. Wyjątku samo try nie łapie, do tego trzeba catch. Zmian też nie cofa, o to dba rollback.',
    94: 'Pusty wynik jest zwykłą odpowiedzią: next() zwraca false. Wyjątek dostaniesz dopiero, gdy mimo to zawołasz getString(). Pozostałe zdania są prawdziwe.',
    95: 'Gdyby tabela była za duża albo brakło indeksu, byłoby wolno, ale bez tego komunikatu. Godzina to czas, po którym skończyły się miejsca. Szukaj getConnection() poza blokiem try ( … ).',
    96: 'Kto otwiera, ten zamyka. Na zewnątrz oddaj gotowe dane. Połączenie w polu static jest jeszcze gorsze: wszyscy klienci mieszaliby swoje transakcje.',
    97: 'Każdy krok potrzebuje obiektu z poprzedniego: połączenie tworzy polecenie, polecenie wynik, a z wyniku czytasz dopiero po next().',
    98: 'Od razu wiesz, czy winny jest SQL, czy kod Javy. Wklej dokładnie ten tekst, który wysyła program, z tymi samymi wartościami. Sprawdź też, czy konsola łączy się z tą samą bazą.',
    99: 'Dodajesz ją do projektu, a kod nadal używa java.sql. Działa w twoim programie, a nie na serwerze. W JDK są tylko interfejsy, bez kodu dla żadnej bazy.',
    100: 'Te same kroki wykonuje za ciebie każda większa biblioteka. Zamykania sterownik nie dopilnuje, a jedno połączenie w polu static popsuje się przy dwóch klientach naraz.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: co odpowiada każdy krok', t: 'Wykonujemy pięć małych kroków i przy każdym wypisujemy, co oddała baza. Jeden krok jest celowo zły.\n\n1. **`INSERT`** dwóch wierszy oddaje liczbę 2, a nie same wiersze.\n2. **`UPDATE` nieistniejącego produktu** oddaje 0. To nie wyjątek. Gdybyś nie sprawdził liczby, program powiedziałby „zmieniono” i skłamał.\n3. **Odczyt bez `next()`**: wyjątek, bo kursor stoi przed pierwszym wierszem. Kod `02000` znaczy „nie ma tu danych”.\n4. **Pusty wynik**: `next()` od razu mówi `false`. Też bez wyjątku.\n5. **Po bloku `try`** wynik jest zamknięty, choć nikt nie napisał `rows.close()`. Zamknęło go zamknięcie polecenia.\n\nZapamiętaj różnicę: wyjątek znaczy „nie dało się wykonać”. Zero i pusty wynik znaczą „wykonałem, tylko nic tam nie było”.', k: String.raw`import java.sql.*;

try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:")) {
    ResultSet zapamietany;
    try (Statement statement = connection.createStatement()) {
        statement.execute("CREATE TABLE zakupy (nazwa VARCHAR(20), cena INT)");
        System.out.println("INSERT: " + statement.executeUpdate("INSERT INTO zakupy VALUES ('mleko', 4), ('chleb', 6)"));
        System.out.println("UPDATE bez trafienia: "
                + statement.executeUpdate("UPDATE zakupy SET cena = 5 WHERE nazwa = 'masło'"));

        zapamietany = statement.executeQuery("SELECT nazwa FROM zakupy ORDER BY nazwa");
        try {
            zapamietany.getString("nazwa");
        } catch (SQLException e) {
            System.out.println("bez next(): " + e.getSQLState());
        }
        System.out.println("po next(): " + zapamietany.next() + ", " + zapamietany.getString("nazwa"));

        try (Statement drugi = connection.createStatement();
             ResultSet pusty = drugi.executeQuery("SELECT nazwa FROM zakupy WHERE cena > 100")) {
            System.out.println("pusty wynik, next(): " + pusty.next());
        }
    }
    System.out.println("po bloku try zamknięty: " + zapamietany.isClosed());
}
// INSERT: 2
// UPDATE bez trafienia: 0
// bez next(): 02000
// po next(): true, chleb
// pusty wynik, next(): false
// po bloku try zamknięty: true`,
    grafika: { plik: 't-co-wraca', svg: ['tabele', { title: 'Wyjątek czy zwykła odpowiedź?', alt: 'Tabela sześciu sytuacji. Zero zmienionych wierszy i pusty wynik to zwykłe odpowiedzi. Literówka w SQL, powtórzony klucz, brak wywołania next i zerwane połączenie to wyjątki.', note: 'Zwykłe odpowiedzi sprawdzasz sam, bo nikt Cię o nich nie ostrzeże.', tables: [{ name: 'Co się stało i co zobaczysz', cols: ['sytuacja', 'odpowiedź', 'rodzaj'], rows: [['UPDATE nie trafił w żaden wiersz', '0', 'zwykła'], ['SELECT niczego nie znalazł', 'next() daje false', 'zwykła'], ['literówka w nazwie tabeli', 'SQLException', 'wyjątek'], ['powtórzony klucz', 'SQLException', 'wyjątek'], ['odczyt przed next()', 'SQLException', 'wyjątek'], ['zerwane połączenie', 'SQLException', 'wyjątek']], cell: { '0,2': 'host', '1,2': 'host', '2,2': 'no', '3,2': 'no', '4,2': 'no', '5,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: domowy budżet', t: 'Cały program z JDBC, który możesz uruchomić i rozbudować. Zapisuje wydatki do pliku na dysku, kończy pracę, a potem uruchamia się drugi raz i pokazuje podsumowanie.\n\n1. **Adres** wskazuje plik, więc dane przeżyją zamknięcie. W prawdziwym programie folder będzie stały.\n2. **`CREATE TABLE IF NOT EXISTS`** pozwala uruchamiać program wiele razy.\n3. **`dodaj()`** używa `PreparedStatement`. Dzięki temu „obiad \'U Zosi\'” nie psuje zapytania.\n4. **`podsumowanie()`** pyta bazę o gotowe sumy. Java tylko je wypisuje.\n5. **Każda metoda dostaje połączenie z zewnątrz** i go nie zamyka. Zamyka je ten, kto otworzył, czyli `uruchom()`.\n6. **Drugie uruchomienie** nic nie dodaje, a i tak widzi dane z pierwszego.', k: String.raw`import java.sql.*;

record Wydatek(String kategoria, String opis, BigDecimal kwota) { }

static void dodaj(Connection connection, Wydatek w) throws SQLException {
    try (PreparedStatement statement = connection.prepareStatement(
            "INSERT INTO wydatki (kategoria, opis, kwota) VALUES (?, ?, ?)")) {
        statement.setString(1, w.kategoria());
        statement.setString(2, w.opis());
        statement.setBigDecimal(3, w.kwota());
        statement.executeUpdate();
    }
}

static void podsumowanie(Connection connection) throws SQLException {
    try (Statement statement = connection.createStatement();
         ResultSet rows = statement.executeQuery("""
                 SELECT kategoria, COUNT(*) AS ile, SUM(kwota) AS razem
                 FROM wydatki GROUP BY kategoria ORDER BY razem DESC""")) {
        while (rows.next()) {
            System.out.println("  " + rows.getString("kategoria") + ": " + rows.getBigDecimal("razem")
                    + " zł, wpisów " + rows.getInt("ile"));
        }
    }
}

static void uruchom(String adres, List<Wydatek> nowe) {
    try (Connection connection = DriverManager.getConnection(adres)) {
        try (Statement statement = connection.createStatement()) {
            statement.execute("""
                    CREATE TABLE IF NOT EXISTS wydatki (
                        id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                        kategoria VARCHAR(20) NOT NULL, opis VARCHAR(100), kwota DECIMAL(10, 2) NOT NULL)""");
        }
        for (Wydatek w : nowe) dodaj(connection, w);
        podsumowanie(connection);
    } catch (SQLException e) {
        System.out.println("Nie udało się. Kod dla programisty: " + e.getSQLState());
    }
}

String adres = "jdbc:h2:file:" + Files.createTempDirectory("budzet").resolve("dom").toAbsolutePath();
System.out.println("pierwsze uruchomienie");
uruchom(adres, List.of(
        new Wydatek("jedzenie", "zakupy", new BigDecimal("84.30")),
        new Wydatek("jedzenie", "obiad 'U Zosi'", new BigDecimal("35.70")),
        new Wydatek("dom", "żarówki", new BigDecimal("19.99"))));
System.out.println("drugie uruchomienie");
uruchom(adres, List.of());
System.out.println("zły adres");
uruchom("jdbc:h2o:dom", List.of());
// pierwsze uruchomienie
//   jedzenie: 120.00 zł, wpisów 2
//   dom: 19.99 zł, wpisów 1
// drugie uruchomienie
//   jedzenie: 120.00 zł, wpisów 2
//   dom: 19.99 zł, wpisów 1
// zły adres
// Nie udało się. Kod dla programisty: 08001` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **`No suitable driver found`.** Nie ma biblioteki albo adres zaczyna się z literówką.\n- **`No data is available`.** Zabrakło `next()`.\n- **Na liście brakuje pierwszego wiersza.** `next()` zawołano dwa razy, np. w `if` i w `while`.\n- **`The object is already closed`.** Czytasz wynik po bloku `try`.\n- **`Column "0" not found` albo `Invalid value "0" for parameter "columnIndex"`.** Kolumny liczą się od 1.\n- **`Table not found` przy drugim połączeniu.** Baza `jdbc:h2:mem:` bez nazwy jest prywatna dla jednego połączenia.\n- **Program działa, a danych nie ma.** Sprawdź, czy łączysz się z tą bazą, o której myślisz.' },
];
