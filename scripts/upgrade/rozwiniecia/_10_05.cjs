// 10/05 CRUD w DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Prawie każdy program dodaje, czyta, zmienia i usuwa. Tych czterech czynności potrzebuje też Twoje DAO. W tej lekcji ustalisz, co każda z nich ma oddawać i co zrobić, gdy wiersza nie ma.\n\nPo tej lekcji będziesz umieć:\n\n- dobrać wynik do każdej metody,\n- rozpoznać zmianę, która niczego nie zmieniła,\n- policzyć wiersze bez pobierania tabeli,\n- ochronić dane, gdy dwie osoby zmieniają je naraz.' },
    2: { t: 'CRUD to skrót od **C**reate, **R**ead, **U**pdate, **D**elete:\n\n- C: dodaj, czyli `INSERT`,\n- R: czytaj, czyli `SELECT`,\n- U: zmień, czyli `UPDATE`,\n- D: usuń, czyli `DELETE`.\n\nDo tego dochodzą dwie wygodne metody: `existsById` (czy jest?) i `count` (ile ich jest?).\n\nTo zestaw do wyboru, a nie obowiązek. Tabela przelewów nie powinna mieć `update`, a słownik krajów `delete`. Metoda, której nie ma, nikogo nie skusi do pomyłki.' },
    3: { t: 'Dopisujesz osobę, szukasz numeru, poprawiasz numer, wykreślasz osobę. Możesz też rzucić okiem, czy ktoś jest na liście, albo policzyć wpisy.\n\nGdy chcesz wykreślić kogoś, kogo w książce nie ma, nic się nie dzieje. Ale dobrze wiedzieć, że go nie było. Tak samo DAO powinno powiedzieć „zmieniłem jeden wiersz” albo „nie było czego zmieniać”.' },
    4: { t: 'Najważniejsza jest ostatnia kolumna. Brak wiersza to przy odczycie pusty `Optional` lub pusta lista, a przy zmianie i usuwaniu `false`. Wyjątek zostaje dla awarii i złamanych reguł bazy, np. powtórzonego adresu albo klienta, który ma jeszcze zamówienia:' },
    5: { t: '`executeUpdate()` oddaje liczbę zmienionych wierszy. Dla nieznanego numeru jest to 0, bez żadnego wyjątku. Szukasz po kluczu głównym, więc możliwe są tylko dwa wyniki: 0 albo 1. Zamień je na odpowiedź. Gdy warunek dotyczy innej kolumny niż klucz, liczba może być większa i wtedy lepiej oddać ją całą:' },
    6: { t: 'Baza liczy u siebie i odsyła jedną liczbę, więc obiekty nie jadą przez sieć. `count` przyda się też do stronicowania: 25 wierszy po 10 na stronę to 3 strony. Po kluczu głównym pasuje najwyżej jeden wiersz, więc `COUNT` jest tu tak samo szybki jak `LIMIT 1`:' },
    7: { t: 'Prześledź jednego użytkownika od dodania do usunięcia:\n\n1. `insert` oddaje numer.\n2. `findById` pokazuje zapisane wartości.\n3. `update` oddaje `true`, a ponowny odczyt nowe dane.\n4. `deleteById` oddaje `true`.\n5. Drugie `deleteById` oddaje `false`, a `findById` pusty `Optional`.\n\nTen sam ciąg jest dobrym pierwszym testem DAO.' },
    8: { t: 'Anna i Olek otwierają ten sam formularz. Olek zapisuje ostatni i niechcący cofa zmianę Anny, choć żadne z nich nie zobaczyło błędu.\n\nPomaga kolumna `wersja`: `UPDATE … SET wersja = wersja + 1 WHERE id = ? AND wersja = ?`. Drugi zapis zmieni 0 wierszy, więc program poprosi o odświeżenie. Nazywa się to blokadą optymistyczną, bo nikt na nikogo nie czeka. Przy krótkiej walce o jeden wiersz, np. ostatnie miejsce w kinie, lepsza bywa prawdziwa blokada: `SELECT … FOR UPDATE`.' },
    9: { t: '- `JpaRepository`: `save`, `findById`, `findAll`, `deleteById`, `existsById`, `count` masz od razu.\n- Adresy REST: `POST`, `GET`, `PUT`, `DELETE`.\n- „Miękkie” usuwanie: kolumna `usuniety` zamiast `DELETE`.\n- Historia zmian: kto, co i kiedy, zapisane w tej samej transakcji co zmiana.\n- Kilka zmian naraz, np. klient i jego adresy: jedna transakcja prowadzona przez usługę.' },
    10: { t: '- `findAll().size()`: pobierasz wszystko, żeby poznać jedną liczbę.\n- `UPDATE` albo `DELETE` bez `WHERE`: zmieniasz całą tabelę.\n- Zignorowany wynik `update`: użytkownik myśli, że zapisał.\n- `existsById`, a potem `update`: w międzyczasie ktoś mógł usunąć wiersz.\n- `update` wszystkich pól, gdy zmieniło się jedno: cofasz cudze zmiany.\n- Miękkie usuwanie i zapytanie bez `NOT usuniety`: skasowane osoby wracają na listę.' },
    11: { t: 'Milion wierszy dla jednej liczby i zmiana bez odpowiedzi. Oba błędy są niewidoczne w teście na dwudziestu wierszach z istniejącym numerem, a na produkcji dają wolną stronę i zgłoszenia „nie zapisało się”:' },
    12: { t: 'Jedna liczba z bazy i jasna odpowiedź. Nie trzeba wcześniej pytać `existsById`: wynik samej zmiany jest dokładniejszy i oszczędza jedno zapytanie:' },
    13: { t: '- Potrzebujesz danych: `findById`, bez wcześniejszego `existsById`.\n- Tylko „czy jest?”: `existsById`.\n- Tylko „ile?”: `count`.\n- Zmieniasz jedno pole: osobna metoda, np. `updatePhone`.\n- Dane trzeba umieć przywrócić: oznaczaj jako usunięte.\n- Kilka osób zmienia to samo: kolumna `wersja`.' },
    14: { t: 'CRUD to dodaj, czytaj, zmień, usuń. Dodawanie oddaje numer, odczyt `Optional` albo listę, a zmiana i usuwanie mówią, czy wiersz istniał. Do liczenia służy `COUNT`, a nie lista. Zawsze sprawdź, ile wierszy naprawdę się zmieniło: zero to pytanie do użytkownika, a więcej niż spodziewałeś się to powód do `rollback()`.' },
  },
  o: {
    2: { C: '3' },
    5: { D: '3' },
    6: { D: 'Anna straci swój adres, a Olek go dostanie' },
    8: { B: '5' },
    16: { B: 'void sprawia, że UPDATE nie zostanie zatwierdzony' },
    17: { C: 'findById() dla kolejnych numerów, aż odda pusty Optional' },
    18: { C: 'Dodać między nimi commit()' },
    19: { A: 'UPDATE z tymi samymi wartościami zawsze oddaje 0', B: 'existsById zablokowało wiersz do końca transakcji', D: 'existsById czytało z pamięci programu' },
    21: { A: 'Zapisuje numer wersji programu, który zmienił wiersz' },
    22: { B: '„Nie znaleziono takiego użytkownika”', D: '„Zapisano”, bo UPDATE nie rzucił wyjątku' },
    24: { A: 'Dostanie z powrotem stare konto z danymi' },
    25: { A: 'Pustą listę we wszystkich miejscach', D: 'Usunięte osoby znów będą mogły się logować wszędzie' },
    26: { C: 'Skasować klienta razem ze wszystkimi zamówieniami' },
    27: { A: 'Wystarczy zawołać rollback() na tym samym połączeniu', D: 'Baza sama przywróci wiersze po restarcie' },
    28: { B: 'Bez WHERE, a potem poprawić zbędne zmiany', C: 'Z włączonym autocommit, żeby zmiany nie przepadły' },
    29: { A: 'Bo metoda DAO nie może mieć typu void', D: 'Żeby sprawdzić, czy INSERT nie zmienił innych wierszy' },
    30: { C: 'Żeby numer nadawała zawsze usługa' },
    31: { D: 'Przeglądarka zawsze pyta dwa razy przed GET' },
    32: { B: '409, bo wiersz jest w konflikcie', C: '201, bo prośba została przyjęta' },
    33: { A: 'Uruchomić ją od największego numeru', D: 'Zamienić deleteById na existsById i deleteById' },
    34: { D: 'Pobrać najpierw wszystkie numery z tabeli' },
    35: { D: 'Żadne, status zmienia się tylko przez insert' },
    36: { A: 'Dwoma UPDATE, po jednym na każdy status', B: 'Kolumną status z ograniczeniem UNIQUE' },
    37: { C: 'W logu aplikacji, na poziomie DEBUG', D: 'W kolumnie z ceną, po przecinku' },
    38: { C: 'Osoba, która dodała wiersz', D: 'Ostatni wiersz w tabeli użytkowników' },
    39: { D: 'Dodać ORDER BY, żeby liczenie szło szybciej' },
    42: { B: 'Przyda się na produkcji do szybkiego sprzątania', D: 'Powinna być metodą default w CrudDao' },
    43: { A: 'insert, bo przelewy dodaje tylko bank', B: 'findById, bo dane są poufne' },
    44: { B: 'Że metoda skończyła się w mniej niż sekundę', C: 'Że numer jest większy od zera' },
    45: { A: 'Że tabela ma nadal klucz główny', C: 'Że update nie zostawił otwartej transakcji innej osoby', D: 'Że osoba 1 dostała nowy numer' },
    46: { B: 'Baza zaokrągli 130 do setek', D: 'UPDATE oddałby wtedy 0 zmienionych wierszy' },
    47: { B: 'Baza pominie 7 i nada następny numer bez uwag', D: 'Licznik przeskoczy na 8' },
    48: { B: 'Tabela jest uszkodzona i wymaga naprawy', C: 'Ktoś usunął je bez uprawnień' },
    50: { D: 'Oznaczyć ją jako UNIQUE' },
    51: { B: 'Żadnej, powtórzenie zawsze daje wyjątek', D: 'Wszystkie, bo baza pomija powtórki' },
    52: { B: 'Wyłączeniem przycisku po kliknięciu', C: 'Usuwaniem co noc podobnych zamówień' },
    53: { A: 'Zmieni się osoba z mniejszym numerem', C: 'Baza zgłosi błąd, bo warunek nie jest jednoznaczny' },
    54: { C: 'Drugi UPDATE z odwrotnymi wartościami', D: 'Nic, bo 2 znaczy, że zapis powtórzono dla pewności' },
    56: { B: 'JDBC oddaje przy DELETE tylko 0 albo 1', C: 'Kaskada wykona się dopiero po commit()' },
    57: { C: 'Dowolna, klucz obcy sprawdza się przy odczycie' },
    58: { C: 'Bo lista nie zachowuje kolejności z bazy', D: 'Bo findAll zawsze blokuje całą tabelę' },
    59: { A: 'Zamykania połączenia po każdej metodzie', D: 'Zamiany wiersza na obiekt' },
    60: { C: 'Zacząć numerowanie od 1000' },
    61: { A: 'Nie da się, trzeba zawsze czyścić pole', C: 'Zapisywać w bazie słowo „null”', D: 'Odrzucać każdy formularz bez imienia' },
    62: { C: 'NULL, imie' },
    63: { A: 'Od zwiększenia limitu połączeń w puli', D: 'Od zmiany SELECT na SELECT *' },
    64: { A: 'DELETE, a potem INSERT bez transakcji', B: 'Zwykły INSERT, bo UNIQUE usunie stary wiersz' },
    66: { C: 'Dłuższa sesja, żeby zdążyły się porozumieć', D: 'Dwie kopie wiersza, po jednej na osobę' },
    67: { D: 'Przy raporcie, który czyta całą tabelę' },
    68: { B: 'Bo COUNT nie wymaga uprawnień do tabeli', C: 'Bo * nie używa klucza głównego' },
    69: { A: 'Osobna metoda na każdą kombinację warunków' },
    70: { B: 'Sprawdzenie, że klasa implementuje interfejs', D: 'Wywołanie deleteAll na bazie testowej' },
    71: { A: 'Zmienna staje się null' },
    72: { B: 'Wziąć imię z wyniku executeUpdate()', C: 'Zapytać o wiersz po commit()' },
    73: { C: 'Pozostałe wiersze dostaną nowe numery', D: 'Baza usunie najwyżej milion i zakończy bez błędu' },
    74: { B: 'Usuwa wiersze i samą tabelę razem z kolumnami', C: 'Działa jak DELETE, tylko wymaga WHERE' },
    75: { D: 'Sterownik JDBC, gdy executeUpdate() odda 0' },
    76: { B: 'Przypisać pole: u.email = nowy' },
    77: { C: 'Użytkownik, w ukrytym polu formularza', D: 'Metoda findById, gdy zobaczy pusty status' },
    78: { D: 'Baza odmówi, gdy tabela ma więcej niż jedną kolumnę' },
    79: { A: 'Wstawia pusty tekst albo zero' },
    81: { D: 'Pobierać kolumny po jednej, w osobnych zapytaniach' },
    82: { D: 'W metodzie deleteById, zaraz po DELETE' },
    84: { B: 'Oddam Optional.empty()', C: 'Policzę te pola drugi raz w Javie' },
    85: { C: 'Tak, bo bez wpisu nie powstanie odpowiedź 404', D: 'Nie, bo DAO nie wie, że wiersza nie ma' },
    86: { C: 'Pierwszy wiersz w tabeli', D: 'Osoby z pustym adresem' },
    87: { D: 'Trzymać wartości w 12 polach DAO' },
    88: { A: 'Nikt, klucz obcy sam przeliczy sumę', B: 'Osobne zadanie w nocy, zawsze' },
    89: { C: 'FOR UPDATE', D: 'SET usuniety = FALSE' },
    91: { A: 'Ten, który tylko czyta pustą listę kategorii', B: 'Ten, który uruchamia się najdłużej', D: 'Ten, który porównuje rekordy z różnych tabel' },
    93: { C: 'Usunąć produkty i dodać je z nową ceną', D: 'Dodać 10% przy każdym odczycie w mapRow' },
    95: { D: 'Żadnego, bo sterownik rzuci wyjątek' },
    96: { C: 'Osoba oznaczona jako usunięta miękko' },
    97: { A: 'Numer w adresie spowalnia zapytanie', C: 'Numer zmienia się po każdym UPDATE', D: 'Adres strony nie może kończyć się liczbą' },
    99: { B: 'CRUD działa tylko z repozytorium Springa' },
  },
  w: {
    1: 'Litery pochodzą od Create, Read, Update, Delete, więc U to zmiana wiersza, który już istnieje. Unikalności pilnuje ograniczenie UNIQUE, a cofaniem zajmuje się rollback. To osobne tematy, choć zaczynają się na tę samą literę.',
    2: 'WHERE id = 9 nie pasuje do żadnego wiersza, więc UPDATE zmienił zero i to właśnie oddał. Dla bazy to poprawny wynik, a nie błąd. Bez sprawdzenia liczby użytkownik zobaczy „zapisano”, choć nic się nie stało.',
    3: 'Brakuje WHERE, więc polecenie dotyczy całej tabeli i wszyscy nazywają się teraz Test. Baza niczego nie podejrzewa. Liczba większa niż spodziewana to sygnał, żeby zrobić rollback(), o ile autocommit był wyłączony.',
    4: 'Usunęły się numery 1 i 3, a 99 nie istniał, więc wynik jest mniejszy niż długość listy. Brakujące numery nie przerywają polecenia. Gdy ma zniknąć dokładnie tyle, ile podałeś, porównaj wynik z rozmiarem listy.',
    5: 'H2 liczy wiersze pasujące do WHERE, a nie te, w których wartość naprawdę się zmieniła. Dlatego wychodzi 1. Część baz, np. MySQL, może tu podać 0, zależnie od ustawień sterownika, więc 0 nie zawsze znaczy „brak wiersza”.',
    6: 'Adres a@x.pl ma już Anna, a kolumna jest UNIQUE. Ograniczenie działa przy każdym zapisie, nie tylko przy INSERT. Dlatego update w DAO też musi zamieniać kod 23505 na „adres zajęty”.',
    7: 'Pierwszy DELETE usunął wiersz, a drugi nie miał czego, więc second wynosi 0, a 0 == 1 to false. Baza nie zgłosiła błędu. Wynik boolean pozwala odróżnić „usunąłem” od „już nie było”.',
    8: 'Licznik idzie tylko do przodu i nie sprawdza, które numery są wolne. Po trzech kotach następny dostaje 4. To zaleta: stary link do numeru 3 nie pokaże nagle kogoś innego.',
    9: 'COUNT(*) liczy wiersze, a ich brak to po prostu 0. MAX nie ma z czego wybrać, więc oddaje NULL. Przy odczycie getInt zamieniłby go na 0 i pusta tabela wyglądałaby jak taka z zerem w środku.',
    10: 'COUNT(cena) liczy tylko wiersze, w których cena jest podana, więc talerz odpada. COUNT(*) policzyłoby trzy. Różnica bywa przydatna, ale pomyłka po cichu zaniża liczbę produktów w raporcie.',
    11: 'Pierwszy zapis podniósł wersję do 1. Drugi szukał wiersza z wersją 0, którego już nie ma, więc zmienił zero i nie nadpisał cudzej zmiany. Oba polecenia są identyczne, a mimo to dają różny wynik.',
    12: 'UPDATE oznaczył jeden wiersz, a warunek NOT usuniety go pomija, więc zostają dwa. Samo COUNT(*) bez warunku nadal dałoby 3, bo wiersz leży w tabeli. Można go przywrócić zmianą jednej kolumny.',
    13: 'Klucz obcy nie pozwala, by zamówienie wskazywało na klienta, którego nie ma. H2 zgłasza kod 23503. Zamówienie zniknęłoby razem z klientem dopiero wtedy, gdyby klucz miał ON DELETE CASCADE.',
    14: 'Autocommit był wyłączony, więc DELETE czekał na decyzję, a rollback() go cofnął. Wiersz wrócił i COUNT daje 3. Przy włączonym autocommit kasowanie zatwierdziłoby się od razu i nie byłoby czego cofać.',
    15: 'Dzielenie liczb całkowitych obcina resztę, więc 25 / 10 dałoby 2 i pięć ostatnich wierszy by zniknęło. Dodanie size - 1 podnosi wynik tylko przy niepełnej stronie: 34 / 10 to 3, a dla 20 wierszy 29 / 10 to 2.',
    16: 'UPDATE dla nieznanego numeru kończy się spokojnie z wynikiem 0, a void ten wynik wyrzuca. Użytkownik widzi „zapisano”. Oddaj boolean albo rzuć wyjątek, bo cisza to częsty powód zgłoszeń „nie zapisało się”.',
    17: 'COUNT(*) liczy w bazie i przesyła jedną liczbę. Lista przywozi wszystkie dane tylko po to, by je policzyć. Największy numer myli, bo po usuwaniu i cofniętych zapisach zostają dziury.',
    18: 'findById odpowiada na oba pytania naraz: pusty Optional znaczy „nie ma”. Dwa zapytania kosztują podwójnie, a w przerwie między nimi ktoś może usunąć wiersz i drugie i tak zwróci pusty wynik.',
    19: 'existsById opisuje chwilę, która już minęła, i niczego nie blokuje. Liczy się wynik samej zmiany, bo powstaje w tym samym momencie. Sprawdzanie go jest dokładniejsze i oszczędza jedno zapytanie.',
    20: 'Formularz trzyma wartości z chwili otwarcia, a zapis wszystkich pól wpisuje je z powrotem. Adres poprawiony w tym czasie przez kogoś innego wróci do starego. Pomaga metoda updatePhone() albo kolumna wersja.',
    21: 'Zapis podaje wersję, którą widział, a WHERE pasuje tylko, gdy nikt jej nie podniósł. Nazywa się to blokadą optymistyczną: nikt nie czeka, a spóźniony zapis dostaje 0 wierszy. Kto trzyma otwarty formularz, niczego nie blokuje.',
    22: 'Użytkownik musi zobaczyć cudzą zmianę i sam zdecydować, co dalej. Cichy zapis bez wersji skasowałby ją, a po to przecież była ta kolumna. „Nie znaleziono” też kłamie, bo wiersz jest, tylko nowszy.',
    23: 'Wiersz zostaje w tabeli, więc przywrócisz go zmianą jednej kolumny. Tabela od tego nie maleje, a dane osoby nadal w niej są, dlatego przy prawnym obowiązku usunięcia miękkie kasowanie nie wystarczy.',
    24: 'UNIQUE patrzy na wszystkie wiersze i nie wie, co znaczy kolumna usuniety. Wyjścia są trzy: przywrócić stare konto, zmienić ukryty adres albo dać UNIQUE tylko dla aktywnych, np. w PostgreSQL przez indeks z WHERE.',
    25: 'Dziewięć zapytań ukryje usuniętych, a dziesiąte ich pokaże i nikt nie dostanie błędu. Trzymaj warunek we wspólnej stałej SELECT albo w widoku aktywni_uzytkownicy, żeby nie trzeba było o nim pamiętać.',
    26: 'Imię i adres zastąp np. „konto usunięte”, a zamówienia zostaną dla księgowości. Samo usuniety = TRUE nie usuwa danych, tylko je ukrywa. Szczegóły zależą od przepisów, więc zapytaj też prawnika.',
    27: 'Autocommit zatwierdził kasowanie od razu, więc rollback() nie ma już czego cofnąć. Zostaje kopia zapasowa, a z nią utrata zmian od jej zrobienia. Ręczne zmiany zaczynaj od BEGIN i przed COMMIT sprawdź liczbę wierszy.',
    28: 'SELECT z tym samym warunkiem pokaże, kogo dotkniesz, zanim cokolwiek zmienisz. W transakcji porównasz potem liczbę zmienionych wierszy i dopiero zatwierdzisz. Przy włączonym autocommit nie ma już drogi powrotu.',
    29: 'Numer nadaje baza w chwili zapisu, więc program inaczej go nie pozna. Przyda się do zapisu pozycji zamówienia i do odpowiedzi dla użytkownika. Kompilator na void pozwala, ale ta informacja wtedy przepada.',
    30: 'Obiekt z numerem trafi do UPDATE, a ten zmieni zero wierszy, jeśli wiersz usunięto. save skończy się wtedy ciszą. Rzuć wyjątek albo oddaj wynik. Dwie osobne metody, insert i update, bywają jaśniejsze.',
    31: 'GET ma tylko czytać, dlatego roboty wyszukiwarek i podglądy linków wchodzą na takie adresy bez pytania. Każde wejście skasuje wiersz. Do usuwania służy DELETE albo POST, i to po sprawdzeniu uprawnień.',
    32: 'Stan po obu prośbach jest ten sam: numeru 5 nie ma. 404 mówi „nie znalazłem”, a 204 „jest tak, jak chciałeś”. Oba spotyka się w praktyce, więc ustalcie jedną odpowiedź. 500 oznaczałoby awarię, której nie było.',
    33: 'Każde wywołanie to osobna podróż do bazy, więc 5000 numerów to 5000 podróży. Jedno polecenie z listą załatwia je razem. Przy bardzo długich listach dziel numery na porcje, bo bazy mają limit parametrów.',
    34: 'Pusta lista znaczy „nic nie usuwaj”, więc zapytanie jest zbędne. IN () w wielu bazach to błąd składni, choć H2 je przyjmuje i oddaje 0. Najgorzej, gdy kod przy pustej liście pominie WHERE: skasuje wszystko.',
    35: 'Nazwa mówi, co się dzieje, a zapytanie nie rusza pozostałych pól, więc nie cofnie cudzych zmian. Łatwiej też dopisać regułę, np. tylko z „nowe” na „wysłane”. update(order) ukrywa, co naprawdę się zmieniło.',
    36: 'Warunek na obecny status i zmiana dzieją się w jednym poleceniu, więc nikt nie wejdzie pomiędzy. Zero zmienionych wierszy powie, że stan był inny. Regułę, co po czym wolno, trzymaj w usłudze.',
    37: 'Wspólna transakcja daje dwa wyniki: istnieje i zmiana, i wpis, albo nie ma niczego. Przy osobnej wpis zostanie, nawet gdy zmiana się cofnie, i historia opowie o czymś, czego nie było.',
    38: 'Konto bazy jest zwykle jedno dla całego programu, więc nic nie mówi o człowieku. Zalogowaną osobę zna Controller i podaje ją usłudze, a ta przekazuje ją do zapisu. Autor zmiany to nie ten, kto dodał wiersz.',
    39: 'Baza musi przejść po bardzo wielu wpisach, a użytkownik i tak widzi „około”. PostgreSQL trzyma przybliżenie w statystykach tabeli. Osobny wątek przeniesie czekanie w tło, ale nie zmniejszy pracy bazy.',
    40: 'EXISTS kończy na pierwszym trafieniu, a COUNT policzy cały milion, żeby odpowiedzieć „tak”. MAX też szuka więcej, niż trzeba. Pytaj dokładnie o to, co chcesz wiedzieć: czy jest choć jedno.',
    41: 'Klucz główny ma indeks i pasuje do najwyżej jednego wiersza, więc baza od razu trafia na niego albo na nic. Różnica pojawia się dopiero przy kolumnach z wieloma trafieniami. Wybierz zapis, który czytasz łatwiej.',
    42: 'Metoda, która istnieje, prędzej czy później zostanie zawołana, np. przez pomyłkę w podpowiedzi edytora. Czego nie ma w DAO, tego nikt nie uruchomi na produkcji. W testach sprzątanie trzymaj obok testów.',
    43: 'Pomyłkę naprawia nowy przelew zwrotny, a stary zostaje jako ślad. Gdyby dało się go zmienić, nikt nie ufałby saldu. Insert i odczyt są za to potrzebne każdego dnia. CRUD to zestaw do wyboru.',
    44: 'Zamienione kolumny dają obiekt, który nie jest null i ma poprawny numer, więc słabsze sprawdzenia przejdą. Porównaj cały rekord i użyj w każdym polu innej wartości, wtedy zobaczysz każdą zamianę.',
    45: 'Gdy zapomnisz WHERE, UPDATE zmieni wszystkich, a test z jedną osobą w tabeli nadal przejdzie. Druga osoba to najtańszy sposób na wykrycie tego błędu. To samo dotyczy testu usuwania.',
    46: 'Program zapisuje gotowe 130, policzone ze starej wartości 100. Jeśli ktoś w międzyczasie zmienił saldo na 50, jego zmiana zniknie. saldo = saldo + 30 liczy baza na aktualnej wartości, więc nic nie ginie.',
    47: 'GENERATED ALWAYS znaczy, że numer nadaje tylko baza, więc H2 odrzuca polecenie. GENERATED BY DEFAULT pozwala podać własny, ale licznik o nim nie wie i przy następnym zapisie może wejść na zajęty numer: 23505.',
    48: 'Cofnięty zapis zużywa numer, a usunięty wiersz zostawia lukę. Numer ma być różny, a nie kolejny, i nic się od tego nie psuje. Numery faktur bez dziur wymagają osobnego licznika w tej samej transakcji.',
    49: 'Pętla po wynikach nie wykona się ani razu, więc metoda oddaje listę bez elementów. Wywołujący nie potrzebuje żadnego if. Optional pasuje do jednego obiektu, a null zmusiłby każdego do sprawdzania.',
    50: 'UPDATE zmienia tylko wymienione kolumny, więc pominięta zostaje taka, jak była. Kusi wpisanie jej ze starą wartością z obiektu, ale jedna pomyłka skasuje datę. Do ostatniej zmiany dodaj osobną kolumnę, np. zmieniono.',
    51: 'Drugie usunięcie i drugie wpisanie tej samej wartości dają ten sam stan. Powtórzony insert może dodać drugi wiersz. Uwaga: saldo = saldo + 30 to też UPDATE, ale powtórki nie znosi, bo doda dwa razy.',
    52: 'Klient nadaje prośbie numer i wysyła go także przy ponowieniu. Drugi INSERT dostanie 23505, a program odda wynik pierwszego. Wyłączony przycisk pomaga, ale nie zatrzyma powtórki wysłanej przez sieć.',
    53: 'WHERE dotyczy wszystkich pasujących wierszy, a baza nie zakłada, że miałeś na myśli jeden. Zmieniaj po kluczu głównym, bo on pasuje najwyżej do jednego. Jeśli adres ma być różny, dodaj UNIQUE.',
    54: 'Dwa wiersze zamiast jednego znaczą, że warunek jest szerszy, niż sądzisz, więc zmieniłeś także cudze dane. Dopóki nie ma commit(), da się to cofnąć. Sprawdzenie liczby wierszy to tani bezpiecznik.',
    55: 'Kaskada usuwa wiersze, które wskazują na skasowanego klienta, bez pytania i bez osobnej informacji. Dla pozycji zamówienia to wygodne, dla faktur groźne. Zastanów się, zanim ją dodasz.',
    56: 'Wynik dotyczy tabeli wymienionej w poleceniu. W naszej próbie H2 oddało 1, choć zniknęło też pięć zamówień; PostgreSQL liczy tak samo. Jeśli chcesz pokazać, ile usuniesz, policz zamówienia przed kasowaniem.',
    57: 'Dopóki dziecko wskazuje na rodzica, klucz obcy nie pozwoli go usunąć. Jedna transakcja sprawi, że po błędzie wrócą wszystkie. Przy dodawaniu jest odwrotnie: najpierw rodzic, bo dzieci potrzebują jego numeru.',
    58: 'Na dwudziestu wierszach w teście wszystko działa od razu. Po roku strona pobiera sto tysięcy, żeby pokazać dwadzieścia. Dodaj findPage(strona, rozmiar) z LIMIT i stałym sortowaniem.',
    59: 'Gotowa metoda usuwa wiersz o podanym numerze i nie wie, kto o to prosi. Zapytanie, połączenie i mapowanie załatwia biblioteka. Uprawnienia sprawdza usługa, zanim zawoła repozytorium.',
    60: 'Zapytanie z właścicielem nie znajdzie cudzego wiersza, więc obce zamówienie zachowa się jak nieistniejące. Ukrywanie numeru albo zmiana metody HTTP niczego nie broni: prośbę można wysłać bez strony.',
    61: '„Nie podano” znaczy zostaw starą wartość, a „wyczyść” znaczy usuń. Jedno null nie rozróżni obu. Przy zmianie częściowej (PATCH) ustaw tylko podane pola. COALESCE(?, imie) zostawi starą wartość dla null.',
    62: 'COALESCE oddaje pierwszą wartość, która nie jest NULL. Pierwsza była NULL, więc wziął obecne imię i wpisał je z powrotem. Tak działa „nie podano, zostaw”. Minus: tym zapisem nie wyczyścisz pola.',
    63: 'Zero zmienionych wierszy, brak commit albo stara wartość z cache: to trzy najczęstsze powody i każdy sprawdzisz w kilka minut. Zacznij od liczby wierszy, bo program często ją zna, tylko nikomu nie mówi.',
    64: 'Jedno polecenie doda wiersz albo zmieni istniejący, więc nie trzeba wcześniej pytać, czy już jest. Zwykły INSERT rzuci 23505 przy drugim zapisie. Składnia zależy od bazy: ON CONFLICT ma PostgreSQL.',
    65: 'Pokazujesz, że wiesz o cichym zerze: UPDATE dla nieznanego numeru nie rzuca wyjątku. Dopowiedz, że usługa zamienia false na „nie znaleziono”, a Controller na 404. ResultSet z UPDATE w ogóle nie przychodzi.',
    66: 'Drugi zapis trafi na nieaktualną wersję, zmieni zero wierszy i druga osoba dostanie komunikat zamiast cicho skasować cudzą pracę. W Hibernate służy do tego adnotacja @Version i działa tak samo.',
    67: 'Przy walce o ostatnie miejsce w kinie wersja dawałaby głównie odmowy i ponowienia, a krótka blokada ustawia chętnych w kolejce. Przy formularzu otwartym przez godzinę wszyscy czekaliby na jedną osobę.',
    68: 'Pytasz tylko „czy jest”, więc treść wiersza jedzie na darmo, szczególnie gdy są w nim duże teksty. SELECT * też użyje klucza głównego i odpowie dobrze, tylko przywiezie więcej, niż potrzebujesz.',
    69: 'Filtr ma pola opcjonalne, a DAO składa warunki tylko z podanych. Jedna metoda zastępuje dziesiątki kombinacji. Tekst SQL w parametrze grozi wstrzyknięciem. Wartości nadal idą przez znaki zapytania.',
    70: 'Taki ciąg sprawdzi w kilku liniach wszystkie zapytania i mapper, a każdy krok potwierdza odczyt. Implementację interfejsu sprawdza już kompilator, a szybkość na milionie wierszy to temat na później.',
    71: 'Obiekt w pamięci to kopia zrobiona przy odczycie i nie jest połączony z wierszem. Możesz czytać jego pola, np. do komunikatu „usunięto”, ale zapis przez update zmieni 0 wierszy. Aktualny stan zna tylko baza.',
    72: 'Po DELETE nie ma już czego czytać, a executeUpdate() oddaje samą liczbę. Wspólna transakcja pilnuje, że pokażesz dokładnie to, co usunąłeś. PostgreSQL potrafi też DELETE … RETURNING imie, czyli jednym poleceniem.',
    73: 'Baza pamięta wszystkie zmiany na wypadek cofnięcia, więc transakcja trwa długo, blokuje wiersze i powiększa dziennik. Kasuj porcjami, np. po 10 tysięcy, z commitem po każdej. Całą tabelę szybciej czyści TRUNCATE.',
    74: 'TRUNCATE nie wybiera wierszy, dlatego jest szybkie. W PostgreSQL cofniesz je w transakcji, a w Oracle i MySQL nie. W naszej próbie na H2 po rollback() tabela też została pusta. Sama tabela i kolumny zostają.',
    75: 'DAO mówi „zmieniłem zero”, usługa uznaje to za brak użytkownika, a Controller zna HTTP i wybiera 404. Baza i sterownik kodów HTTP nie znają. Każda warstwa dokłada swoją część, jak w lekcji o warstwach.',
    76: 'Pola rekordu są final, więc zmiana to nowy obiekt z jedną inną wartością. Wygodna jest metoda withEmail(nowy) w rekordzie. Stary obiekt zostaje bez zmian, dzięki czemu łatwo porównać „przed” i „po”.',
    77: 'Dwa źródła tej samej reguły kiedyś się rozjadą: usługa wpisze „nowe”, a baza „utworzone”. Wybierz jedno. Pole z formularza odpada, bo użytkownik może wysłać dowolną wartość, także „opłacone”.',
    78: 'Bez ORDER BY baza oddaje wiersze tak, jak jej wygodnie. PostgreSQL po zmianie wiersza często pokazuje go w innym miejscu, więc lista „skacze” po każdym zapisie. Dodaj ORDER BY id.',
    79: 'Pominięta kolumna dostaje wartość z DEFAULT, a bez niej NULL. Wyjątek poleci tylko przy NOT NULL bez wartości domyślnej. Uwaga: gdy podasz NULL wprost, zapisze się NULL, a nie wartość domyślna.',
    80: 'INSERT wymienił kolumnę status i podał NULL, więc baza wzięła dokładnie to. DEFAULT działa tylko, gdy kolumny nie wymienisz. Typowy skutek: program zawsze podaje wszystkie pola i wartość domyślna nigdy nie zadziała.',
    81: 'Lista z trzema kolumnami przywozi mniej danych i nie kusi, by używać pustych pól. Pełny obiekt zostaw dla findById. Podział tabeli dla jednego ekranu to za duża zmiana, a kolumny po jednej to wiele podróży.',
    82: 'true mówi, że konto naprawdę zniknęło, a commit, że nic tego nie cofnie. Wiadomości nie da się cofnąć, więc wysłana wcześniej mogłaby trafić do osoby, której konto nadal istnieje.',
    83: 'Numer pasuje do najwyżej jednego wiersza, a Optional mówi wprost, że może go nie być. count to liczba, insert powinien oddać numer, a deleteById informację, czy było co usuwać.',
    84: 'Obiekt w Javie nie zna wartości ustawionych w bazie, np. daty zmiany albo wersji. Liczenie ich drugi raz da inną datę. Ponowny odczyt pokaże prawdę, a w PostgreSQL wystarczy UPDATE … RETURNING.',
    85: 'Stary link w wyszukiwarce albo literówka w adresie to codzienność, a nie awaria. Gdy każda daje ERROR, prawdziwy błąd zginie w tłumie. Nagły wzrost liczby 404 pokażą statystyki.',
    86: 'Osoba zapisuje formularz bez zmiany adresu, a sprawdzenie znajduje ten adres u niej samej i mówi „zajęty”. Dodaj do zapytania AND id <> ?. Ostatnie słowo i tak ma UNIQUE, który własnego wiersza nie liczy.',
    87: 'Dwanaście wartości obok siebie łatwo zamienić miejscami, a dla dwóch String kompilator tego nie zauważy. Rekord nazywa każdą, a nowe pole nie zmieni podpisu metody. Object[] odbiera nawet sprawdzanie typów.',
    88: 'Dodanie pozycji i zmiana sumy muszą się udać razem, inaczej klient zapłaci złą kwotę. Klucz obcy pilnuje powiązań, a nie rachunków. Możesz też nie trzymać sumy, tylko liczyć ją przez SUM przy odczycie.',
    89: 'Ukryty wiersz przestaje pasować do warunku, więc UPDATE zmienia 0, a usługa odpowie „nie znaleziono”. Zachowuje się tak, jakby go nie było. SET usuniety = FALSE niechcący przywróciłoby konto.',
    90: 'Baza pilnuje powtórek właśnie przez indeks, więc UNIQUE od razu przyspiesza szukanie po adresie. Drugi, ręczny indeks na tej kolumnie tylko spowolni zapis. Indeks na id nie pomoże, bo pytasz o inną kolumnę.',
    91: 'Zostały wiersze z poprzedniego testu, więc count() odda 2 albo więcej. Wynik zależy wtedy od kolejności testów i raz przechodzi, raz nie. Pomaga nowa baza lub rollback po każdym teście.',
    92: 'Brak wiersza i zmieniona wersja to zwykłe odpowiedzi: baza działa i wie, co mówi. Przy zerwanym połączeniu nikt nie zna odpowiedzi, więc false kłamałoby, że „nie było wiersza”.',
    93: 'Baza liczy nowe ceny z aktualnych wartości w jednym poleceniu, więc nie ma luki, w której ktoś zmieni cenę. Sprawdź zaokrąglenie: 19.99 zł po podwyżce to w kolumnie DECIMAL(10,2) 21.99, a nie 21.989.',
    94: 'Wiersz to sama para numerów: student jest zapisany na kurs albo nie jest. Zmiana kursu to usunięcie jednego zapisu i dodanie drugiego, najlepiej w jednej transakcji. Trzeciego numeru tu nie ma.',
    95: 'Porównanie z NULL nigdy nie daje prawdy, nawet dla wiersza z pustą wartością, więc WHERE nie pasuje do niczego. Wyjątku też nie ma. Tu to szczęście, ale wynik 0 i tak powinien zwrócić Twoją uwagę.',
    96: 'Oba INSERT należą do jednej sprawy, więc transakcja cofa pierwszy, gdy drugi zawiedzie. Osoba bez ustawień sprawi kłopot przy pierwszym logowaniu, a ponowna rejestracja skończy się „adres zajęty”.',
    97: 'Kto widzi dokument 58, od razu spróbuje 57 i 59. Do linku wygeneruj losowy klucz, np. UUID, którego nie da się odgadnąć. Uprawnienia i tak sprawdź na serwerze, bo link można komuś przesłać.',
    98: 'Tanie sprawdzenie formatu nie zajmuje bazy, a liczba wierszy istnieje dopiero po UPDATE. Zatwierdzasz na końcu, gdy wszystko się zgadza. Commit przed sprawdzeniem odbiera możliwość cofnięcia.',
    99: 'Historii nie zmieniasz, słownika nie kasujesz, a do dziennika tylko dopisujesz. Read to także pojedynczy wiersz, a sam skrót jest starszy niż Spring i opisuje czynności na danych, nie bibliotekę.',
    100: 'To dwie informacje, bez których wywołujący nie wie, co się stało. Brak wiersza jest zwykłym wynikiem, a nie wyjątkiem. Do tego COUNT do liczenia i wersja, gdy kilka osób zmienia to samo.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: dwie osoby i jeden formularz', t: 'Anna i Olek otwierają kartę tego samego klienta. Anna poprawia telefon, a Olek miasto. Każde zapisuje cały formularz.\n\n1. **Zwykły `UPDATE` wszystkich pól.** Oba zapisy mówią „zmieniono 1 wiersz”. Olek miał jednak na ekranie stary telefon i właśnie go przywrócił. Zmiana Anny zniknęła po cichu.\n2. **Osobne metody na osobne pola.** `updatePhone` i `updateCity` nie wchodzą sobie w drogę. Obie zmiany zostają.\n3. **Kolumna `wersja`.** Zapis Olka ma warunek `wersja = 1`, a po zapisie Anny jest już 2. Wynik to zero wierszy i metoda oddaje `false`. Olek dostaje świeże dane i próbuje jeszcze raz.\n\nDwa pierwsze sposoby różnią się tylko nazwami kolumn w jednym zdaniu SQL. Trzeci działa nawet wtedy, gdy obie osoby zmieniają to samo pole.', k: String.raw`import java.sql.*;

record Client(int id, String phone, String city, int version) { }

static int run(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p.executeUpdate();
    }
}

static Client read(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT * FROM klienci WHERE id = 1")) {
        r.next();
        return new Client(r.getInt("id"), r.getString("telefon"), r.getString("miasto"), r.getInt("wersja"));
    }
}

static void odNowa(Connection c) throws SQLException {
    run(c, "UPDATE klienci SET telefon = '111', miasto = 'Łódź', wersja = 1 WHERE id = 1");
}

static boolean updateAll(Connection c, Client x) throws SQLException {
    return run(c, "UPDATE klienci SET telefon = ?, miasto = ? WHERE id = ?", x.phone(), x.city(), x.id()) == 1;
}

static boolean updateVersioned(Connection c, Client x) throws SQLException {
    return run(c, "UPDATE klienci SET telefon = ?, miasto = ?, wersja = wersja + 1 WHERE id = ? AND wersja = ?",
            x.phone(), x.city(), x.id(), x.version()) == 1;
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:formularz")) {
    run(c, "CREATE TABLE klienci (id INT PRIMARY KEY, telefon VARCHAR(20), miasto VARCHAR(20), wersja INT)");
    run(c, "INSERT INTO klienci VALUES (1, '', '', 0)");

    odNowa(c);
    Client anna = read(c), olek = read(c);                   // oboje widzą to samo
    boolean a = updateAll(c, new Client(1, "999", anna.city(), anna.version()));
    boolean o = updateAll(c, new Client(1, olek.phone(), "Kraków", olek.version()));
    System.out.println("całe formularze: " + a + ", " + o + " -> " + read(c));

    odNowa(c);
    run(c, "UPDATE klienci SET telefon = ? WHERE id = ?", "999", 1);
    run(c, "UPDATE klienci SET miasto = ? WHERE id = ?", "Kraków", 1);
    System.out.println("osobne pola: " + read(c));

    odNowa(c);
    anna = read(c);
    olek = read(c);
    a = updateVersioned(c, new Client(1, "999", anna.city(), anna.version()));
    o = updateVersioned(c, new Client(1, olek.phone(), "Kraków", olek.version()));
    System.out.println("z wersją: " + a + ", " + o);
    Client fresh = read(c);                                  // Olek odświeża i próbuje ponownie
    o = updateVersioned(c, new Client(1, fresh.phone(), "Kraków", fresh.version()));
    System.out.println("po odświeżeniu: " + o + " -> " + read(c));
}
// całe formularze: true, true -> Client[id=1, phone=111, city=Kraków, version=1]
// osobne pola: Client[id=1, phone=999, city=Kraków, version=1]
// z wersją: true, false
// po odświeżeniu: true -> Client[id=1, phone=999, city=Kraków, version=3]`,
    grafika: { plik: 'nikt-nie-zgubil', svg: ['tabele', { title: 'Kto zgubił nowy telefon', alt: 'Porównanie trzech sposobów zapisu. Przy zapisie całego formularza telefon Anny wraca do starej wartości. Przy osobnych polach obie zmiany zostają. Z kolumną wersja drugi zapis jest odrzucony, a po odświeżeniu obie zmiany zostają.', note: 'Na początku telefon 111 i miasto Łódź. Anna wpisuje 999, a Olek Kraków.', tables: [{ name: 'Stan po dwóch zapisach', cols: ['sposób', 'zapis Olka', 'telefon', 'miasto'], rows: [['cały formularz', 'true', '111, zgubiony', 'Kraków'], ['osobne pola', 'true', '999', 'Kraków'], ['wersja, pierwsza próba', 'false', '999', 'Łódź'], ['wersja, po odświeżeniu', 'true', '999', 'Kraków']], cell: { '0,2': 'no', '1,2': 'ok', '1,3': 'ok', '2,1': 'host', '3,2': 'ok', '3,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: kompletne DAO kontaktów', t: 'Wszystkie metody w jednej klasie. Na dole przechodzimy przez całe życie jednego kontaktu.\n\n1. **Jedna metoda `run`** dla `INSERT`, `UPDATE` i `DELETE` oraz jedna `number` do liczenia.\n2. **Interfejs `Crud<T>`** opisuje wspólny zestaw. Nowa tabela to nowa klasa z tymi samymi nazwami metod.\n3. **Usuwanie jest miękkie.** Wiersz zostaje z datą usunięcia. Każdy odczyt ma warunek `usuniety IS NULL`. Trzymamy go w jednej stałej, żeby nikt o nim nie zapomniał.\n4. **`restore`** przywraca kontakt. Przy zwykłym `DELETE` nie byłoby czego przywracać.\n5. **Drugie usunięcie** tego samego numeru oddaje `false`, tak jak usunięcie numeru, którego nigdy nie było.\n\nZwróć uwagę na `count()`: kontakt usunięty miękko nie jest liczony, choć w tabeli nadal leży.', k: String.raw`import java.sql.*;

record Contact(int id, String name, String phone) { }

interface Crud<T> {
    T insert(T item);
    Optional<T> findById(int id);
    List<T> findAll();
    boolean update(T item);
    boolean deleteById(int id);
    boolean existsById(int id);
    long count();
}

static class ContactDao implements Crud<Contact> {
    private static final String ACTIVE = " FROM kontakty WHERE usuniety IS NULL";
    private final Connection c;
    ContactDao(Connection c) { this.c = c; }

    interface Work<T> { T run(PreparedStatement p) throws SQLException; }
    private <T> T with(String sql, Work<T> work, Object... values) {
        try (PreparedStatement p = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
            return work.run(p);
        } catch (SQLException e) {
            throw new IllegalStateException("Nie udało się: " + sql, e);
        }
    }
    private int run(String sql, Object... values) { return with(sql, p -> p.executeUpdate(), values); }
    private long number(String sql, Object... values) {
        return with(sql, p -> { try (ResultSet r = p.executeQuery()) { r.next(); return r.getLong(1); } }, values);
    }
    private List<Contact> query(String sql, Object... values) {
        return with(sql, p -> {
            try (ResultSet r = p.executeQuery()) {
                List<Contact> result = new ArrayList<>();
                while (r.next()) result.add(new Contact(r.getInt("id"), r.getString("imie"), r.getString("telefon")));
                return result;
            }
        }, values);
    }

    public Contact insert(Contact x) {
        return with("INSERT INTO kontakty (imie, telefon) VALUES (?, ?)", p -> {
            p.executeUpdate();
            try (ResultSet k = p.getGeneratedKeys()) { k.next(); return new Contact(k.getInt("id"), x.name(), x.phone()); }
        }, x.name(), x.phone());
    }
    public Optional<Contact> findById(int id) { return query("SELECT *" + ACTIVE + " AND id = ?", id).stream().findFirst(); }
    public List<Contact> findAll() { return query("SELECT *" + ACTIVE + " ORDER BY id"); }
    public boolean update(Contact x) {
        return run("UPDATE kontakty SET imie = ?, telefon = ? WHERE id = ? AND usuniety IS NULL", x.name(), x.phone(), x.id()) == 1;
    }
    public boolean deleteById(int id) {
        return run("UPDATE kontakty SET usuniety = CURRENT_TIMESTAMP WHERE id = ? AND usuniety IS NULL", id) == 1;
    }
    public boolean existsById(int id) { return number("SELECT COUNT(*)" + ACTIVE + " AND id = ?", id) > 0; }
    public long count() { return number("SELECT COUNT(*)" + ACTIVE); }
    boolean restore(int id) { return run("UPDATE kontakty SET usuniety = NULL WHERE id = ? AND usuniety IS NOT NULL", id) == 1; }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:kontakty")) {
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE kontakty (id INT AUTO_INCREMENT PRIMARY KEY, imie VARCHAR(50) NOT NULL, telefon VARCHAR(20), usuniety TIMESTAMP)");
    }
    ContactDao dao = new ContactDao(c);
    Contact anna = dao.insert(new Contact(0, "Anna", "111"));
    dao.insert(new Contact(0, "Olek", null));
    System.out.println(dao.findAll());

    System.out.println("zmiana: " + dao.update(new Contact(anna.id(), "Anna", "999")) + " " + dao.findById(anna.id()));
    System.out.println("zmiana nr 50: " + dao.update(new Contact(50, "Nikt", null)));
    System.out.println("usunięcie: " + dao.deleteById(anna.id()) + ", drugi raz: " + dao.deleteById(anna.id()));
    System.out.println("jest: " + dao.existsById(anna.id()) + ", razem: " + dao.count() + ", " + dao.findById(anna.id()));
    System.out.println("przywrócenie: " + dao.restore(anna.id()) + ", razem: " + dao.count());
}
// [Contact[id=1, name=Anna, phone=111], Contact[id=2, name=Olek, phone=null]]
// zmiana: true Optional[Contact[id=1, name=Anna, phone=999]]
// zmiana nr 50: false
// usunięcie: true, drugi raz: false
// jest: false, razem: 1, Optional.empty
// przywrócenie: true, razem: 2` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **„Zapisano”, a dane są stare.** Nikt nie sprawdził wyniku `update`. Było zero wierszy.\n- **Zmiany innej osoby znikają.** `UPDATE` wszystkich pól bez kolumny `wersja`.\n- **Wszyscy klienci mają to samo miasto.** `UPDATE` bez `WHERE`.\n- **Licznik na stronie ładuje się długo.** `findAll().size()` zamiast `count()`.\n- **Usunięte osoby wracają na listę.** Miękkie usuwanie, a w jednym z zapytań brakuje warunku.\n- **Nie da się założyć konta na adres usuniętej osoby.** Miękko usunięty wiersz nadal zajmuje miejsce w `UNIQUE`.\n- **Usunięcie klienta kończy się wyjątkiem.** Ma jeszcze zamówienia, a pilnuje ich klucz obcy.' },
];
