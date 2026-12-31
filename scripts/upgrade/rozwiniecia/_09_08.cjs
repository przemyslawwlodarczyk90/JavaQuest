// 09/08 SELECT z Javy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Lista zamówień otwiera się 12 sekund. Program pobiera wszystkie wiersze, wybiera w Javie dwadzieścia i dla każdego pyta bazę jeszcze raz o klienta. W tej lekcji nauczysz się pytać tak, żeby baza oddała dokładnie to, co pokażesz na ekranie.\n\nPo tej lekcji będziesz umieć:\n\n- dobrać wynik metody: `Optional`, `List` albo liczbę,\n- podzielić listę na strony, które się nie rozjeżdżają,\n- znaleźć zapytanie ukryte w pętli,\n- zabezpieczyć cudze dane warunkiem w SQL.' },
    2: { t: 'Szukasz po numerze: wynik jest albo go nie ma, więc metoda oddaje `Optional`. Prosisz o listę: wynik ma zero, jeden lub sto wierszy, więc oddajesz `List`, czasem pustą. Trzeci rodzaj pytania to jedna liczba: ile, suma, czy istnieje.\n\nKształt wyniku mówi też, jak go czytać. Dla jednego wiersza wystarczy `if (rows.next())`, dla wielu potrzebna jest pętla `while`. Sam wiersz zamienia na obiekt jedna wspólna metoda, więc oba sposoby nie mogą się rozjechać.' },
    3: { t: 'Możesz poprosić o „Lalkę”, a bibliotekarz przyniesie ją albo powie, że nie ma. Możesz poprosić o nowe kryminały z tego roku i dostać dziesięć. Nikt rozsądny nie prosi o wszystkie książki, żeby samemu przejrzeć je w domu. Nikt też nie idzie do biblioteki dziesięć razy po jednej książce z tej samej listy. A na pytanie „ile macie kryminałów?” wystarczy liczba, nie trzeba ich wynosić na ladę.' },
    4: { t: 'Baza ma indeksy i dane na miejscu. Java dostaje je dopiero po podróży. W naszej próbie na H2 wybór 500 wierszy z pół miliona trwał w bazie około 1 ms, a wczytanie całości i filtrowanie w Javie około 130 ms. A tam nie było nawet sieci:' },
    5: { t: '`Optional` przypomina, że wyniku może nie być. Kto wywołuje metodę, musi zdecydować: wartość zastępcza, wyjątek z opisem czy odpowiedź 404. `null` tej decyzji nie wymusza i wychodzi dopiero jako `NullPointerException` w innym miejscu:' },
    6: { t: 'Sortowanie musi być jednoznaczne, dlatego na końcu stoi `id`. Bez niego filmy z tego samego roku mogą zamienić się miejscami między stronami. Przy `OFFSET` baza musi też przejść przez wszystkie pominięte wiersze: u nas daleka strona trwała kilkadziesiąt razy dłużej niż pierwsza:' },
    7: { t: 'Jedno zapytanie o listę i po jednym na każdy jej element. Każde z osobna jest szybkie, więc na liście wolnych zapytań nic nie widać. Płacisz za podróże: 200 pytań po 5 ms w sieci to już sekunda. Na bazie w pamięci tego nie zmierzysz, dlatego licz zapytania, a nie czas. Najprościej włączyć log SQL i otworzyć stronę jeden raz:' },
    8: { t: 'Jedno zapytanie potrafi oddać cały pasek statystyk. `COALESCE` zamienia brak na zero, bo suma z niczego to NULL. Do pytania „czy w ogóle jest” użyj `EXISTS`: baza kończy po pierwszym trafieniu, a `COUNT(*)` szuka do końca:' },
    9: { t: '- Lista z wyszukiwarką, sortowaniem i stronami.\n- `findById` i `Page` w Spring Data.\n- Raport dla szefa: sumy po miesiącach.\n- „Podpowiedzi” pod polem wyszukiwania.\n- Rekrutacja: „co to jest N+1?” i „`OFFSET` czy kursor?”.' },
    10: { t: '- `get()` na pustym `Optional` rzuca `NoSuchElementException`.\n- Strony bez jednoznacznego `ORDER BY` powtarzają lub gubią wiersze.\n- `BETWEEN` z godzinami gubi ostatni dzień miesiąca.\n- `orElse(new …)` tworzy obiekt zawsze, także niepotrzebnie.\n- Brak filtra po właścicielu pokazuje cudze dane.\n- `NOT IN` z podzapytaniem, w którym jest NULL, nie zwraca nic.\n- `NULL` przy sortowaniu malejącym: H2 daje go na koniec, PostgreSQL na początek.' },
    11: { t: 'Trzy błędy w pięciu linijkach. Na komputerze programisty, z dziesięcioma zamówieniami, wszystko działa od ręki. Kłopot rośnie razem z tabelą i wychodzi dopiero u klienta. Do tego `get()` bez sprawdzenia: wystarczy jeden usunięty klient, żeby cała lista skończyła się wyjątkiem:' },
    12: { t: 'Osobny mały rekord na potrzeby listy. Ma tylko te pola, które zobaczy użytkownik, więc przez sieć nie jedzie nic zbędnego. Warunek właściciela stoi w SQL, a nie w Javie, dlatego cudzy wiersz w ogóle nie opuści bazy. Nazwa klienta przychodzi z `JOIN`, więc pętla niczego już nie dopytuje:' },
    13: { t: '- Szukanie po kluczu: `Optional`.\n- Lista, która może urosnąć: strona, czyli `LIMIT`.\n- Tylko „czy jest”: `boolean` z `EXISTS`.\n- Tylko liczba: `COUNT` albo `SUM` w bazie.\n- Eksport wszystkiego: czytanie po kolei, bez listy.\n\nListy nie pakuj w `Optional`. Pusta lista już mówi, że nic nie ma, a awarii nie zamieniaj na pustą listę, bo klient uwierzy, że nie ma zamówień. Rozmiar strony ogranicz w kodzie, np. do 100, bo w adresie każdy może wpisać milion.' },
    14: { t: 'Jeden wiersz to `Optional`, wiele to `List`, a pytanie „ile” albo „czy” to liczba z bazy. Filtrowanie, sortowanie i strony zostaw SQL. Nie pytaj w pętli. Do każdego zapytania o prywatne dane dodaj warunek, do kogo należą.' },
  },
  o: {
    1: { B: 'ResultSet i Statement', C: 'Wiersz z kluczem i wiersz bez klucza', D: 'Wynik do odczytu i wynik do zapisu' },
    2: { C: 'Bez next(), bo wiersz jest jeden' },
    3: { C: 'for do rows.size()' },
    4: { B: 'Wyjątek SQLException', D: 'Film z numerem 0' },
    5: { A: 'Otwiera i zamyka wynik', C: 'Sprawdza, czy zapytanie jest poprawne' },
    6: { B: 'JDBC wymaga osobnej metody', C: 'Odczyt jest wtedy szybszy' },
    8: { A: 'To samo, drugie jest nowsze', B: 'orElseGet rzuca wyjątek przy braku', D: 'orElse działa tylko dla tekstów' },
    10: { D: 'MAXROWS' },
    25: { A: 'Nigdy, Java jest szybsza', B: 'Gdy filtr dotyczy liczb', D: 'Gdy w tabeli są wartości NULL' },
    26: { A: 'Zakleszczenie', C: 'Brudny odczyt', D: 'Iloczyn kartezjański' },
    27: { B: 'Sprawdzić plan jednego zapytania', C: 'Poszukać najwolniejszego zapytania', D: 'Porównać rozmiar tabel' },
    29: { C: 'OFFSET liczony od końca', D: 'Osobna tabela na każdą stronę' },
    30: { A: 'Sortowanie', B: 'Filtrowanie', C: 'Używanie indeksu' },
    31: { A: 'LIMIT liczy od zera', B: 'OFFSET zaokrągla w dół', C: 'Brakuje DISTINCT' },
    32: { B: 'LIMIT działa tylko z kluczem', C: 'ORDER BY nie sortuje liczb', D: 'Baza sortuje tylko pierwszą stronę' },
    34: { A: 'Dodać indeks na opisie', B: 'Zwiększyć setFetchSize', D: 'Uciąć opis w Javie' },
    35: { D: 'Bieżące id + 1' },
    36: { A: 'Trudny do zgadnięcia adres', B: 'Ukryty przycisk', C: 'Szyfrowanie HTTPS' },
    37: { A: '404 szybciej się wczytuje', B: '403 wymaga wylogowania', C: '403 pozwala spróbować ponownie' },
    39: { B: 'Zadziała tak samo', C: 'Indeks trzeba odbudować co rok', D: 'Pomoże tylko przy ORDER BY' },
    40: { D: 'Pusty wynik, bez wiersza' },
    41: { A: 'Zapytanie po każdym klawiszu, ale z indeksem', B: 'Większa pula połączeń', D: 'Wczytać całą tabelę przy starcie' },
    43: { A: 'LIKE z % po obu stronach', C: 'Funkcji LOWER w WHERE', D: 'Indeksu na długim tekście' },
    44: { A: 'COUNT(*) pomija NULL', B: 'LIMIT zmienia wynik COUNT', D: 'COUNT liczy cofnięte wiersze' },
    45: { A: 'Dokładną liczbę, klient poczeka', C: 'Liczbę wierszy z bieżącej strony', D: 'Zero' },
    46: { A: 'Sprawdzić, czy strona ma 20 wierszy', B: 'Zapytać o ostatni wiersz tabeli', C: 'Porównać z MAX(id)' },
    47: { A: 'Brak indeksu', B: 'Za długą listę', D: 'Powtórki w podzapytaniu' },
    48: { A: 'LIMIT 1 po ORDER BY ocena', B: 'DISTINCT gatunek', C: 'HAVING MAX(ocena)' },
    49: { B: 'Zwiększyć limit czasu', C: 'Skompresować odpowiedź', D: 'Większy setFetchSize' },
    50: { A: 'Nic, baza ma własny limit', C: 'Przyjąć i sprawdzić po odczycie', D: 'Zamienić size na tekst' },
    51: { A: 'Błąd 500', C: 'Pierwszą stronę, bez informacji', D: 'Błąd 403' },
    52: { A: '404', B: '500', D: '400' },
    53: { A: 'get() i odpowiedź 200', B: '200 z tekstem null', C: 'Zawsze 200 i pusty obiekt' },
    54: { A: 'Tak, tak samo jak jeden wiersz', B: 'Tak, bo lista może być null', C: 'Tylko przy stronach wyników' },
    55: { B: 'Większa pula połączeń', C: 'Pobieranie w osobnym wątku', D: 'setFetchSize(1000)' },
    56: { A: 'Skrócić zapytanie o cenę', B: 'Uruchomić aplikację ponownie', C: 'Zwiększyć pamięć' },
    57: { A: 'Szybsza pętla', D: 'Większy setFetchSize' },
    58: { B: 'Dodać ORDER BY dzien', C: 'Użyć COUNT(*) zamiast SUM', D: 'Dodać do tabeli puste zamówienia' },
    59: { B: 'Dopisywać warunek w każdym zapytaniu', C: 'Sortować po dacie usunięcia', D: 'Filtrować w Javie przed wyświetleniem' },
    60: { B: 'Nic, miejsce warunku nie ma znaczenia', C: 'Pojawią się podwójne wiersze', D: 'Baza zgłosi błąd składni' },
    61: { A: 'Od większej puli', B: 'Od przepisania na JPA', C: 'Od dodania indeksu na każdej kolumnie' },
    63: { A: 'Usuwa wiersze z brakiem', B: 'Zamienia NULL na zero', D: 'Pozwala użyć indeksu' },
    65: { A: 'Pobrać wszystkich i posortować', C: 'OFFSET równy punktom gracza', D: 'LIMIT 1 po ORDER BY punkty' },
    66: { A: 'RAND() działa tylko dla liczb', B: 'Zawsze zwraca pierwszy wiersz', D: 'Wymaga osobnej transakcji' },
    67: { A: 'ORDER BY z LOWER', B: 'LIKE z % po obu stronach', C: 'Większy LIMIT' },
    69: { A: 'Tak, wszędzie zastępuje null', B: 'Tak, ale tylko w encjach', D: 'Tak, JPA sam go zapisze' },
    71: { A: 'Do listy, potem do pliku', B: 'Przez findAll() z sortowaniem', D: 'Jednym tekstem w pamięci' },
    72: { A: 'Plan tego zapytania', B: 'Poziom izolacji', D: 'Kolejność kolumn w SELECT' },
    73: { B: 'findAll(Sort.by("id"))' },
    74: { A: 'To samo, różnią się nazwą', B: 'Slice pobiera całą listę naraz', D: 'Page działa bez sortowania' },
    75: { A: 'Hasło do bazy', B: 'Numer strony i jej rozmiar', C: 'Cała poprzednia strona' },
    76: { B: 'Tak, bez klucza nikt go nie odczyta', C: 'Tak, jeśli zawiera tylko liczby', D: 'Tak, w wersji dla adresów URL' },
    77: { A: 'Z policzenia filmów na bieżącej stronie', B: 'Z pobrania całej tabeli' },
    78: { C: 'Dziesięć o najniższym id' },
    79: { B: 'Nic, jedna metoda to jedna transakcja', C: 'E-mail trzeba wysłać przed SELECT', D: 'Repozytorium nie może czytać danych' },
    80: { A: 'Czas odpowiedzi', B: 'Liczbę połączeń w puli', C: 'Nazwę tabeli w SQL' },
    81: { A: 'Nic, sortowanie działa', B: 'Test wymaga stu filmów', C: 'Brakuje commit()' },
    82: { B: 'Tyle, ile wierszy na stronie', C: 'Dowolnie wiele, byle każde było szybkie', D: 'Jedno na każdą kolumnę' },
    83: { A: 'Pierwszy, numer to tajemnica', B: 'Obojętne, stos wywołań wystarczy', D: 'Żaden, wystarczy null' },
    84: { D: 'Blokuje zapisy do commit()' },
    85: { A: 'Na bazie głównej w ciągu dnia', B: 'W przeglądarce klienta', D: 'W transakcji SERIALIZABLE' },
    86: { A: 'Nic, kopia jest zawsze równa', C: 'Komentarz zapisze się dwa razy', D: 'Kopia zablokuje bazę główną' },
    88: { A: 'Skopiować i zmienić warunek', C: 'Dodać do obu ORDER BY', D: 'Pobierać wszystko i wybierać w Javie' },
    89: { A: 'Zawsze, Java ma strumienie', C: 'Gdy brakuje indeksu w bazie' },
    91: { A: 'Nic, pusta lista to dobry wynik', B: 'Brakuje rollback()' },
    92: { A: 'Indeks o jeden za mały', C: 'Pobranie jednego wiersza ponad stronę', D: 'Numer nadany przez IDENTITY' },
    93: { A: 'Zawsze OFFSET, to standard', B: 'Kursor, bo nie wymaga sortowania' },
    94: { A: 'null, jeśli jest opisany', C: 'Optional także w polach i parametrach' },
    97: { A: '3 miliony wierszy', C: 'Wszystkie numery, reszta w pętli', D: 'Dwadzieścia stron na zapas' },
    98: { A: 'getData(int type)', B: 'select1()', D: 'findAllAndFilterLater()' },
    99: { A: 'Dobrze, wynik jest ten sam', B: 'Sortowanie w ogóle jest zbędne', D: 'W Javie nie da się sortować dat' },
    100: { C: 'Brak wyniku zgłaszaj zawsze wyjątkiem' },
  },
  w: {
    1: 'Pierwszy oddajesz jako Optional, drugi jako List. Trzeci kształt to jedna liczba, np. COUNT. Od kształtu zależy, czy czytasz przez if, czy przez while.',
    2: 'Klucz główny daje najwyżej jeden wiersz, więc pętla jest zbędna. next() i tak trzeba wywołać: kursor stoi przed wierszem, a false mówi, że filmu nie ma.',
    3: 'Dla pustego wyniku pętla nie wykona się ani razu i zostanie pusta lista. Metody size() w ResultSet nie ma, a do … while czytałoby wiersz, którego może nie być.',
    4: 'Typ sam przypomina, żeby obsłużyć brak. Film z numerem 0 wygląda jak prawdziwy i trafi na stronę. SQLException to awaria, a nie zwykły brak.',
    5: 'Nie woła next(). Dzięki temu pasuje i do if, i do while. Wynik otwiera i zamyka ten, kto wysłał zapytanie.',
    6: 'Inaczej find i list zaczną się po cichu różnić: lista pokaże nowe pole, a szczegóły nie. Szybkość jest taka sama, chodzi o jedno miejsce do zmiany.',
    7: 'To wartość zastępcza. Dla pełnego Optional orElse oddałoby jego zawartość. Wyjątek rzuca dopiero get() albo orElseThrow().',
    8: 'Ważne, gdy wartość zastępcza kosztuje, np. kolejne zapytanie. Sprawdziliśmy: przy pełnym Optional metoda w orElse i tak się wykonała, a w orElseGet nie.',
    9: 'Lepiej orElseThrow z własnym opisem, czego nie znaleziono. get() bez sprawdzenia to ta sama pułapka co null, tylko z inną nazwą wyjątku.',
    10: 'Zapis ze standardu to FETCH FIRST 10 ROWS ONLY i działa też w H2. SQL Server ma TOP, ale na początku zapytania. Bez ORDER BY dostaniesz dowolne wiersze.',
    11: 'Sortujesz od najnowszego i bierzesz jeden wiersz. LIMIT działa po sortowaniu, więc nie ma znaczenia, że „Nowy” dodano jako ostatni.',
    12: 'OFFSET 1 pomija najstarszy film, a LIMIT 1 bierze następny. Tak działa druga strona przy rozmiarze jeden. Kolejność w zapisie LIMIT i OFFSET tego nie zmienia.',
    13: 'COUNT(ocena) pomija NULL, a COUNT(*) policzyłby wszystkie cztery. Różnica tych liczb mówi, ile filmów czeka na ocenę.',
    14: 'Porównanie z NULL nigdy nie jest prawdą. Szukaj przez IS NULL. Błędu nie ma, więc łatwo uznać, że wszystkie filmy mają ocenę.',
    15: 'Dwa filmy mają ocenę 8, a NULL nie pasuje do warunku, choć nikt nie powiedział, że ocena jest niska. Sortowanie po roku daje najpierw starszy.',
    16: 'EXISTS odpowiada tylko, czy jest choć jeden pasujący wiersz. Dlatego w środku wystarczy SELECT 1: wartości i tak nikt nie czyta.',
    17: 'Żaden film nie jest starszy. COUNT i tak oddaje wiersz z zerem, więc next() da true. Z GROUP BY byłoby inaczej: pusty zbiór nie daje żadnej grupy.',
    18: 'Pusty Optional nie ma czego oddać. Użyj orElse albo orElseThrow. „Optional.empty” zobaczyłbyś, drukując sam obiekt, bez get().',
    19: 'Optional.of nie przyjmuje null. Dla kolumny, która bywa pusta, użyj ofNullable. Wiersz istnieje, więc next() było prawdą: brakuje tylko wartości.',
    20: 'DISTINCT usuwa powtórki, a warunek odrzuca film bez oceny. Bez niego NULL pojawiłby się raz, bo DISTINCT traktuje braki jako jedną wartość.',
    21: 'MIN pomija brak i oddaje najniższą istniejącą ocenę. Gdyby żaden film nie miał oceny, wyszedłby NULL, a getInt zamieniłby go na 0.',
    22: 'Dwa filmy mają ocenę 8. Remis rozstrzyga rok, więc wygrywa starszy. Bez drugiej kolumny w ORDER BY baza mogłaby oddać dowolny z nich.',
    23: 'map na pustym Optional nic nie robi, a orElse podaje tekst zastępczy. Dzięki temu toUpperCase nigdy nie dostanie null i nie trzeba pisać if.',
    24: 'Warunek pomija film numer 1, zostają trzy. Tak działa też strona „dalej od numeru 1”: indeks prowadzi prosto w to miejsce, bez liczenia pominiętych.',
    25: 'Przy trzech wierszach nikt nie zauważy, przy milionie skończy się pamięć. Dlatego test na małej tabeli niczego nie wykryje. Rodzaj warunku nie ma tu znaczenia.',
    26: 'Jedno zapytanie o listę i N kolejnych. Zastąp je przez JOIN lub IN. Każde z osobna trwa chwilę, dlatego długo nikt go nie podejrzewa.',
    27: 'Włącz log SQL i otwórz stronę raz. Setka podobnych linii mówi wszystko. Plan pojedynczego zapytania będzie wzorowy, a na liście wolnych go nie znajdziesz.',
    28: 'Baza musi znaleźć i pominąć wszystkie wcześniejsze wiersze. W naszej próbie OFFSET 400 000 trwał kilkadziesiąt razy dłużej niż pierwsza strona.',
    29: 'Każda strona jest tak samo szybka, o ile jest indeks: baza od razu skacze za ostatni pokazany wiersz. Pamiętać trzeba jego wartości, a nie numer strony.',
    30: 'Do „Pokaż więcej” i przewijania to nie przeszkadza. Nie wiesz, od jakiego wiersza zaczyna się strona 57, dopóki nie przejdziesz poprzednich.',
    31: 'Dodaj id na końcu ORDER BY, a przy zmiennych danych nie używaj OFFSET. Nowy wiersz na początku przesuwa wszystko o jeden, więc ostatni film spada na następną stronę.',
    32: 'ORDER BY rok, id daje zawsze tę samą kolejność. Dla bazy remis to remis: każde zapytanie może go rozstrzygnąć inaczej, np. po dodaniu indeksu.',
    33: 'Baza przestaje szukać po pierwszym trafieniu. U nas na pół miliona wierszy EXISTS trwał pół milisekundy, a COUNT(*) ponad 50. I tak pytasz tylko „czy”.',
    34: 'Osobny mały rekord na listę to zwykła praktyka. Ucięcie opisu w Javie nic nie da: 50 kB na wiersz już zdążyło przejechać przez sieć.',
    35: 'Numery mają dziury, więc id + 1 może nie istnieć. Warunek musi używać tych samych kolumn co ORDER BY, inaczej „następny” będzie z innego porządku.',
    36: 'Numer w adresie każdy może zmienić. Ten błąd to IDOR, bardzo częsty. HTTPS chroni drogę, a ukryty przycisk nie przeszkadza temu, kto wpisze adres ręcznie.',
    37: '„Brak dostępu” też jest informacją dla kogoś, kto zgaduje numery. Z warunkiem właściciela w SQL wychodzi to samo: nie znaleziono wiersza.',
    38: 'BETWEEN kończy się o północy 31 maja i gubi cały ostatni dzień, co sprawdziliśmy w H2. MONTH(chwila) = 5 złapie za to maj z każdego roku.',
    39: 'Funkcja zasłania kolumnę. Zapisz to jako zakres dat. W naszej próbie zakres był kilka razy szybszy, bo indeks prowadził prosto do maja.',
    40: 'Odczytaj jako BigDecimal i pokaż „brak ocen” zamiast 0. Wiersz przychodzi zawsze, tylko wartość jest pusta, a getDouble() zamieniłby ją na zero.',
    41: 'Przeglądarka czeka np. 200 ms po ostatnim klawiszu. Bez tego „wiertarka” to dziewięć zapytań, z których osiem nikogo nie interesuje.',
    42: 'Indeks jest jak słownik: trzeba znać początek słowa. Podkreślnik na początku znaczy „dowolny znak”, więc też go zasłania.',
    43: 'PostgreSQL ma tsvector, a duże serwisy Elasticsearch lub OpenSearch. LIKE z procentem na początku czyta wszystko i nie wie, że „książki” to „książka”.',
    44: 'Zwykle to nie szkodzi. Gdy szkodzi, użyj jednej transakcji REPEATABLE READ. COUNT(*) liczy wszystkie wiersze, także z pustymi kolumnami.',
    45: 'Policz najwyżej 1001 wierszy w podzapytaniu z LIMIT. Nikt nie potrzebuje wiedzieć, że wyników jest 48 213 977, a czekanie zauważy każdy.',
    46: 'Prosisz o 21, pokazujesz 20. Jeśli przyszło 21, jest co pokazać dalej. Pełna strona to za mało: lista może kończyć się dokładnie na dwudziestym wierszu.',
    47: 'Porównanie z NULL daje „nie wiadomo” dla każdego. Użyj NOT EXISTS. Sprawdziliśmy w H2: jeden NULL i wynik jest pusty, a NOT EXISTS oddał wszystkie wiersze.',
    48: 'Numerujesz osobno w każdym gatunku i bierzesz numer 1. LIMIT 1 dałby jeden film z całej tabeli, a DISTINCT same nazwy gatunków.',
    49: 'Nikt nie przeczyta 40 tysięcy pozycji. Kompresja skróci podróż, ale baza, Java i przeglądarka i tak muszą je wszystkie przerobić.',
    50: 'Np. Math.min(size, 100). Ujemne i zero też popraw: H2 na LIMIT -1 odpowiada wyjątkiem. Sprawdzanie po odczycie jest spóźnione, bo wiersze już przyjechały.',
    51: 'Wybierz jedno i trzymaj się tego w całej aplikacji. Baza sama odda zero wierszy i to nie jest błąd serwera. Ktoś mógł skasować dane, gdy klient przeglądał.',
    52: 'Pusta lista to poprawna odpowiedź. 404 pasuje do jednej, konkretnej rzeczy. Program, który dostanie 404, pomyśli, że pomylił adres.',
    53: 'W Springu: ResponseEntity.of(optional). get() dałoby wyjątek i odpowiedź 500, czyli „serwer się zepsuł”, a przecież tylko nie ma takiego filmu.',
    54: 'Optional<List> daje dwa rodzaje pustki i zbędne sprawdzanie. Metoda nigdy nie powinna oddawać null zamiast listy, więc nie ma przed czym chronić.',
    55: 'Np. Caffeine i @Cacheable. Ustal, jak stare dane są jeszcze dopuszczalne. Więcej połączeń pozwoli tylko szybciej zadawać to samo pytanie.',
    56: 'Termin ważności zostaw jako zabezpieczenie, gdy ktoś zapomni. Przy kilku kopiach aplikacji każda ma własną pamięć, więc usunięcie musi dotrzeć do wszystkich.',
    57: 'Przez sieć pojedzie kilka wierszy z sumami. Strumień równoległy przyspieszy tylko dodawanie, a czas zjada przewożenie danych.',
    58: 'GROUP BY pokazuje tylko istniejące grupy. Pomoże pętla po dniach albo tabela kalendarza. ORDER BY ustawi dni w kolejności, ale brakujących nie dopisze.',
    59: 'Zapytania aplikacji czytają widok, a tabelę tylko kosz i raporty. Warunek pisany ręcznie wystarczy raz pominąć i klient kupi wycofany produkt.',
    60: 'NULL nie spełnia warunku. Przenieś go do ON. LEFT JOIN zachował wiersz bez pary, a WHERE zaraz go wyrzuca i wychodzi zwykły JOIN.',
    61: 'Plan pokaże, czy baza czyta całą tabelę i czego jej brakuje. Indeks na każdej kolumnie spowolni zapisy, a trafić może w coś zupełnie innego.',
    62: 'Najpierw kolumna z równością, potem ta do sortowania. Sam rok to jak szukanie w książce telefonicznej po imieniu: układ po nazwiskach nie pomaga.',
    63: 'PostgreSQL przy DESC domyślnie daje je na początek, więc „najlepsze” byłyby nieocenione. H2 daje je na koniec, więc test w H2 tej pomyłki nie pokaże.',
    64: 'Następna osoba będzie trzecia. DENSE_RANK dałoby jej miejsce drugie. ROW_NUMBER rozdzieliłby remis i jedna z dwóch osób miałaby pretensje.',
    65: 'Z indeksem na punktach to szybkie zapytanie. Dodajesz jeden, bo przy zerze lepszych osób gracz jest pierwszy. Lista miliona osób nie musi nigdzie jechać.',
    66: 'Wylicz pozycję z daty albo zapisz wybór w tabeli. RAND() nadaje liczbę każdemu wierszowi przy każdym zapytaniu, więc po odświeżeniu film się zmieni.',
    67: 'Wpisany tekst upraszczasz tą samą metodą. LOWER zmieni wielkość liter, ale „ó” zostanie „ó”. Uwaga na „ł”: sam Normalizer go nie rozłoży.',
    68: 'Dla wartości, której może nie być, jest Optional.ofNullable. Wyjątek z of() bywa jednak pożądany: mówi, że brak nie miał prawa się zdarzyć.',
    69: 'W parametrach prostsze są dwie metody albo null obsłużony na wejściu. JPA pola typu Optional samo nie zapisze, a wołający musiałby wszystko opakowywać.',
    70: 'Java liczy argument, zanim wywoła metodę. orElseGet(this::wczytajDomyslny) tego uniknie. Wynik jest poprawny, więc zbędne zapytanie zobaczysz tylko w logu.',
    71: 'Pamięć zostaje stała, nawet przy dziesiątkach milionów wierszy. Pamiętaj o setFetchSize, a w PostgreSQL także o wyłączonym autocommit.',
    72: '600 × 5 ms to 3 sekundy. Klasyczne N+1. Plan takiego zapytania będzie wzorowy i nic nie wyjaśni: winna jest liczba, a nie jedno zapytanie.',
    73: 'Dostajesz Page z listą, numerem strony i liczbą wszystkich. stream() po findAll() nic nie da, bo cała lista jest już w pamięci.',
    74: 'Slice pobiera jeden wiersz więcej i wie tylko, czy jest dalej. Page wysyła dodatkowe COUNT(*), które na dużej tabeli bywa droższe od samej strony.',
    75: 'Klient ma go tylko odesłać. Sprawdź go jak każde dane z zewnątrz. Tu po odkodowaniu jest 1980:2, czyli rok i numer ostatniego filmu.',
    76: 'To tylko inny zapis. Nie wkładaj tam tajemnic i nie ufaj zawartości. Klucza nie ma żadnego, więc odczyta go pierwsza lepsza strona w internecie.',
    77: 'Zera dołoży LEFT JOIN ze słownikiem gatunków. Policzenie z bieżącej strony pokaże najwyżej 20, a nie wszystkie dramaty w bazie.',
    78: 'Często wyglądają na pierwsze dodane, aż któregoś dnia przestaną, np. po usunięciu wierszy albo zmianie planu. Kolejność obiecuje tylko ORDER BY.',
    79: 'Repozytorium tylko czyta i zapisuje. Resztę robi serwis. Serwer poczty może odpowiadać sekundę i przez cały ten czas połączenie jest zajęte.',
    80: 'Pusty przypadek to najczęstsze źródło błędów. Metoda z get() na końcu przejdzie test ze znalezionym filmem, a na stronie wysypie się od literówki w adresie.',
    81: 'Wstawiaj dane w kolejności pomieszanej. Baza w pamięci zwykle oddaje wiersze tak, jak je dodano, więc brak sortowania wygląda jak sortowanie.',
    82: 'Lista, licznik, może słownik. Liczba nie powinna rosnąć z liczbą wierszy. Dwadzieścia szybkich zapytań to też dwadzieścia podróży przez sieć.',
    83: 'W logu z nocy to różnica między minutą a godziną szukania. Stos wywołań powie, w której metodzie, ale nie o który film chodziło.',
    84: 'Czytający widzą swój obraz danych. Blokuje dopiero FOR UPDATE. Długi raport szkodzi inaczej: baza nie może w tym czasie posprzątać starych wersji wierszy.',
    85: 'Kopia bywa opóźniona o sekundy, a dla raportu to bez znaczenia. SERIALIZABLE da najwyższą zgodność, ale obciąży tę samą bazę, z której kupują klienci.',
    86: 'Odczyt zaraz po własnym zapisie kieruj do bazy głównej. Klient, który nie widzi komentarza, wyśle go drugi raz, i duplikat gotowy.',
    87: 'I pamiętaj, że suma z niczego to null. double doda grosze w przybliżeniu, a przy tysiącach wierszy różnica wyjdzie w księgowości.',
    88: 'SQL podajesz jako parametr z kodu, nigdy od użytkownika. Przy dwóch kopiach poprawka trafi zwykle tylko do jednej, a druga zacznie oddawać inne pola.',
    89: 'Np. słownik krajów wczytany raz do pamięci. Brak indeksu to powód, żeby go dodać, a nie żeby wozić całą tabelę do programu.',
    90: 'Nie zamieniaj wyjątku na pustą listę, bo awaria będzie wyglądać jak brak zamówień. Pozostałe trzy to zwykłe odpowiedzi na zwykłe pytania.',
    91: 'Klient zobaczy pusty koszyk zamiast komunikatu „spróbuj później”. W logu też nic nie będzie. Wyrzuć wyjątek dalej, z oryginałem jako przyczyną.',
    92: 'Podaj też naprawę: JOIN, IN, a w JPA fetch join. Dobrze dodać, że szuka się go licząc zapytania, bo każde z osobna jest szybkie.',
    93: 'Wspomnij o jednoznacznym sortowaniu, bo potrzebują go oba. Kursor nie skoczy do strony 57, a OFFSET zwalnia z każdą kolejną.',
    94: 'Lista zostaje listą, a pole klasy zwykłym polem. Opis w komentarzu łatwo przeoczyć, a typu kompilator przeoczyć nie pozwoli.',
    95: 'LIMIT tylko ucina. O tym, które wiersze zostaną, decyduje sortowanie. Pozostałe trzy zdania są prawdziwe i warto je mieć pod ręką.',
    96: 'Najpierw wybór, potem kolejność, na końcu ucięcie. Gdyby LIMIT działał wcześniej, sortowałbyś dwadzieścia przypadkowych wierszy zamiast najnowszych.',
    97: '21. wiersz zdradzi, czy pokazać „następna strona”. Pobranie numerów i pytanie o każdy osobno to N+1 w innym przebraniu.',
    98: 'Mówi, co i według czego, bez zaglądania do środka. Spring Data z podobnej nazwy potrafi nawet sam zbudować zapytanie.',
    99: 'LIMIT bez sortowania w bazie wybiera przypadkowe wiersze, a Java ułoży ładnie tylko te, które dostała. Najnowsze zamówienie może być na stronie dwunastej.',
    100: 'Baza jest od wybierania, a Java od decyzji, co z tym zrobić. Brak wyniku to zwykle zwykła odpowiedź: Optional albo pusta lista.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: strona, która zgubiła film', t: 'Mamy sześć filmów i strony po dwa, od najnowszych. Ktoś ogląda pierwszą stronę, a w tym czasie do bazy wchodzi nowy film.\n\n1. **Pierwsza strona**: filmy 6 i 5.\n2. **Dochodzi film 7.** Wszystkie poprzednie przesuwają się o jedno miejsce.\n3. **Druga strona przez `OFFSET 2`** pokazuje 5 i 4. Film 5 widać drugi raz. Gdyby zamiast tego jeden film usunięto, któryś by zniknął i nikt by go nie zobaczył.\n4. **Druga strona przez kursor** mówi: „dalej od filmu 5”. Nowy film niczego nie przesuwa, więc wynik to 4 i 3.\n5. **Remis w sortowaniu.** Dwa filmy mają ten sam rok. Para `(rok, id)` jest niepowtarzalna, więc żaden nie zginie na granicy stron.\n\nCena kursora: nie skoczysz od razu na stronę 57. Dlatego pasuje do list „pokaż więcej”, a `OFFSET` do małych tabel z numerami stron.', k: String.raw`import java.sql.*;

record Film(int id, int rok) { }

static List<Film> pytaj(Connection c, String sql, Object... wartosci) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < wartosci.length; i++) p.setObject(i + 1, wartosci[i]);
        List<Film> wynik = new ArrayList<>();
        try (ResultSet r = p.executeQuery()) {
            while (r.next()) wynik.add(new Film(r.getInt("id"), r.getInt("rok")));
        }
        return wynik;
    }
}

static List<Integer> numery(List<Film> filmy) { return filmy.stream().map(Film::id).toList(); }

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE filmy (id INT PRIMARY KEY, rok INT)");
    s.execute("INSERT INTO filmy VALUES (1, 2020), (2, 2021), (3, 2022), (4, 2022), (5, 2024), (6, 2025)");
    String porzadek = " ORDER BY rok DESC, id DESC LIMIT 2";

    List<Film> pierwsza = pytaj(c, "SELECT id, rok FROM filmy" + porzadek);
    System.out.println("strona 1: " + numery(pierwsza));
    s.execute("INSERT INTO filmy VALUES (7, 2026)");

    System.out.println("strona 2, OFFSET: " + numery(pytaj(c, "SELECT id, rok FROM filmy" + porzadek + " OFFSET 2")));

    Film ostatni = pierwsza.getLast();
    List<Integer> wszystkie = new ArrayList<>(numery(pierwsza));
    while (true) {
        List<Film> dalej = pytaj(c, "SELECT id, rok FROM filmy WHERE (rok, id) < (?, ?)" + porzadek, ostatni.rok(), ostatni.id());
        if (dalej.isEmpty()) break;
        System.out.println("dalej od " + ostatni.id() + ": " + numery(dalej));
        wszystkie.addAll(numery(dalej));
        ostatni = dalej.getLast();
    }
    System.out.println("kursor pokazał: " + wszystkie);
}
// strona 1: [6, 5]
// strona 2, OFFSET: [5, 4]
// dalej od 5: [4, 3]
// dalej od 3: [2, 1]
// kursor pokazał: [6, 5, 4, 3, 2, 1]`,
    grafika: { plik: 't-ile-zapytan', svg: ['tabele', { title: 'Ile zapytań kosztuje lista?', alt: 'Tabela porównuje listę 20 i 100 zamówień. Pytanie o klienta w pętli daje 21 i 101 zapytań, przy 5 milisekundach w sieci to 105 i 505 milisekund. Jedno zapytanie z JOIN to zawsze 5 milisekund. Dwa zapytania z IN to 10.', note: 'Czas liczony samymi podróżami, po 5 ms każda.', tables: [{ name: 'Lista zamówień z nazwą klienta', cols: ['sposób', '20 zamówień', '100 zamówień', 'czas dla 100'], rows: [['zapytanie w pętli', '21', '101', '505 ms'], ['lista i drugie z IN', '2', '2', '10 ms'], ['jedno z JOIN', '1', '1', '5 ms']], cell: { '0,1': 'no', '0,2': 'no', '0,3': 'no', '1,2': 'ok', '1,3': 'ok', '2,2': 'ok', '2,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: licznik zapytań', t: 'N+1 najłatwiej złapać, licząc zapytania. Program owija połączenie licznikiem i porównuje dwie wersje tej samej strony.\n\n1. **`Licznik`** przepuszcza wszystko do prawdziwego połączenia i dodaje jeden przy każdym `prepareStatement()`. To ten sam pomysł, którego używają narzędzia typu P6Spy.\n2. **Zła wersja** pyta o listę, a potem o każdego klienta. Dla czterech zamówień jest pięć zapytań.\n3. **Dobra wersja** robi `JOIN`. Jedno zapytanie, ten sam wynik.\n4. **Właściciel w warunku.** Ala prosi o zamówienie Olka i dostaje „nie ma”, a nie „nie wolno”. Dzięki temu nie dowie się nawet, że taki numer istnieje.\n5. **`Optional`** na zewnątrz. Decyzję, co zrobić z brakiem, podejmuje wywołujący.\n\nTaki licznik wstaw do testu: „strona z listą wykonuje najwyżej dwa zapytania”. Gdy ktoś wprowadzi pytanie w pętli, test to zauważy od razu.', k: String.raw`import java.lang.reflect.*;
import java.sql.*;

static final AtomicInteger ZAPYTANIA = new AtomicInteger();

static Connection licz(Connection prawdziwe) {
    return (Connection) Proxy.newProxyInstance(ClassLoader.getSystemClassLoader(), new Class<?>[]{Connection.class}, (o, metoda, arg) -> {
        if (metoda.getName().equals("prepareStatement")) ZAPYTANIA.incrementAndGet();
        try {
            return metoda.invoke(prawdziwe, arg);
        } catch (InvocationTargetException e) {
            throw e.getCause();
        }
    });
}

interface Wiersz<T> { T czytaj(ResultSet r) throws SQLException; }

static <T> List<T> pytaj(Connection c, String sql, Wiersz<T> wiersz, Object... wartosci) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < wartosci.length; i++) p.setObject(i + 1, wartosci[i]);
        List<T> wynik = new ArrayList<>();
        try (ResultSet r = p.executeQuery()) { while (r.next()) wynik.add(wiersz.czytaj(r)); }
        return wynik;
    }
}

record Zamowienie(int nr, int klientId) { }

static List<String> wPetli(Connection c) throws SQLException {
    List<String> strona = new ArrayList<>();
    for (Zamowienie z : pytaj(c, "SELECT nr, klient_id FROM zamowienia ORDER BY nr",
            r -> new Zamowienie(r.getInt("nr"), r.getInt("klient_id")))) {
        strona.add(z.nr() + " " + pytaj(c, "SELECT imie FROM klienci WHERE id = ?", r -> r.getString(1), z.klientId()).getFirst());
    }
    return strona;
}

static List<String> jednym(Connection c) throws SQLException {
    return pytaj(c, "SELECT z.nr, k.imie FROM zamowienia z JOIN klienci k ON k.id = z.klient_id ORDER BY z.nr",
            r -> r.getInt("nr") + " " + r.getString("imie"));
}

static Optional<Zamowienie> moje(Connection c, int nr, int klientId) throws SQLException {
    return pytaj(c, "SELECT nr, klient_id FROM zamowienia WHERE nr = ? AND klient_id = ?",
            r -> new Zamowienie(r.getInt("nr"), r.getInt("klient_id")), nr, klientId).stream().findFirst();
}

try (Connection c = licz(DriverManager.getConnection("jdbc:h2:mem:")); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20))");
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT)");
    s.execute("INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek')");
    s.execute("INSERT INTO zamowienia VALUES (10, 1), (11, 2), (12, 1), (13, 1)");

    List<String> a = wPetli(c);
    System.out.println("w pętli: " + ZAPYTANIA.getAndSet(0) + " zapytań, " + a);
    List<String> b = jednym(c);
    System.out.println("JOIN:    " + ZAPYTANIA.getAndSet(0) + " zapytanie, to samo: " + a.equals(b));
    System.out.println("Ala pyta o 10: " + moje(c, 10, 1).isPresent() + ", o 11: " + moje(c, 11, 1).isPresent());
}
// w pętli: 5 zapytań, [10 Ala, 11 Olek, 12 Ala, 13 Ala]
// JOIN:    1 zapytanie, to samo: true
// Ala pyta o 10: true, o 11: false` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Ten sam wiersz na dwóch stronach.** Brak jednoznacznego sortowania albo dane zmieniły się między stronami.\n- **W logu sto razy to samo zapytanie z innym numerem.** N+1.\n- **`NoSuchElementException: No value present`.** `get()` na pustym `Optional`.\n- **Daleka strona wolna, pierwsza szybka.** Duży `OFFSET`. Przejdź na kursor.\n- **`OutOfMemoryError` przy liście.** Zabrakło `LIMIT`.\n- **Suma jest `null`.** Nie było wierszy. Dodaj `COALESCE`.\n- **Po zmianie numeru w adresie widać cudze dane.** Brakuje warunku na właściciela.\n- **Awaria bazy, a klient widzi „nie masz zamówień”.** Ktoś zamienił wyjątek na pustą listę.' },
];
