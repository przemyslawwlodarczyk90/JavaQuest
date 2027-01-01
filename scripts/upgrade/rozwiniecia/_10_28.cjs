// 10/28 Przegląd zasad JDBC i DAO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'To przegląd całego rozdziału. Dostaniesz krótką listę zasad i zepsute kawałki kodu do naprawy, takie jak na rozmowie o pracę lub przy sprawdzaniu cudzego kodu. Na końcu złożysz całe zamówienie: od prośby klienta do bazy.\n\nPo tej lekcji będziesz umieć:\n\n- znaleźć w obcej klasie usterki, które naprawdę psują program,\n- ułożyć je od najgroźniejszej,\n- napisać uwagę, z której autor od razu wie, co zrobić,\n- powiedzieć, kiedy zasadę wolno złamać.' },
    2: { t: 'Łatwiej zapamiętać cztery pytania niż dwanaście punktów. Czy klient może zmienić SQL? Czy wszystko się zamknie, także po błędzie? Czy zmiany udadzą się razem albo wcale? Czy ktoś zauważy, że coś poszło źle?' },
    3: { t: 'Umiesz się pakować, a mimo to raz zapomnisz ładowarki. Lista nie uczy, tylko pilnuje rzeczy, o których łatwo zapomnieć w pośpiechu. Dlatego piloci czytają swoją przed każdym startem, nawet po dwudziestu latach.' },
    4: { t: 'Większość usterek ma widoczny ślad: plus obok apostrofu, `close()` w ostatniej linii, pusty `catch`, `SELECT` tuż przed `UPDATE`. Tych śladów szukaj najpierw, a dopiero potem czytaj całość:', k: '' },
    5: { t: 'Parametry, kolumna z listy, limit, zamykanie i lista zamiast `null`. Nazwa kolumny pochodzi z enuma, więc klient nie ma na nią wpływu. `Math.min` pilnuje, żeby nikt nie poprosił o milion wierszy:' },
    6: { t: 'Warunek jest w `UPDATE`, więc dwie osoby nie kupią ostatniej sztuki: druga poczeka na pierwszą, sprawdzi warunek na nowym stanie i zmieni 0 wierszy. Wyjątek cofa całość, więc nie powstanie zamówienie bez towaru:' },
    7: { t: '1. Podaj miejsce i przykład, który psuje program: „dla nazwiska O\'Neill będzie błąd”.\n2. Powiedz, co się stanie, a nie „to jest źle”.\n3. Zaproponuj poprawkę.\n4. Oddziel usterki od gustu: nazwa zmiennej może poczekać, brak transakcji nie.\n\nPisz o kodzie, a nie o autorze. „To zapytanie zgłosi błąd” łatwiej przyjąć niż „źle to zrobiłeś”.' },
    8: { t: '- Jeden `INSERT` nie potrzebuje własnej transakcji, bo sam nią jest.\n- `SELECT *` w konsoli jest w porządku, w programie raczej nie.\n- Mały program bez wielu klientów nie potrzebuje puli.\n- `SELECT` bez `LIMIT` dla 16 województw nikomu nie zaszkodzi.\n\nUmiej powiedzieć, dlaczego robisz wyjątek. Zapisz to w komentarzu, bo następna osoba uzna go za pomyłkę.' },
    10: { t: '- Poprawianie wszystkiego naraz bez testów. Najpierw test, który pokazuje obecne działanie.\n- Naprawa widocznego błędu i pozostawienie wyścigu obok.\n- Dodanie `@Transactional` i wysyłanie e-maila w środku transakcji.\n- Większa pula zamiast szukania wycieku. Sklep stanie trochę później, ale stanie.\n- Zamiana wyjątku na `null`, „żeby nie wyskakiwał”.\n- Zmiana `Statement` na `PreparedStatement`, ale z nadal sklejanym tekstem. Sama nazwa klasy nie chroni.' },
    11: { t: 'Spróbuj je znaleźć, zanim zajrzysz niżej. Podpowiedź: hasło, apostrof, zamykanie, dwie osoby naraz i cisza po błędzie:' },
    12: { t: 'Znikło hasło, sklejanie, wyciek, wyścig i pusty `catch`. Jedno polecenie zastąpiło dwa, więc transakcja nie jest już potrzebna. Metoda mówi też, czy zakup się udał:' },
    13: { t: '1. **Sklejany SQL** z danymi klienta: dziś.\n2. **Wycieki i brak transakcji** przy pieniądzach: w tym tygodniu.\n3. **Pusty `catch`**: przy okazji, zacznij od zapisania błędu.\n4. **Układ klas i nazwy**: wtedy, gdy i tak zmieniasz dany plik.\n\nKolejność wynika z ceny pomyłki: wyciek danych dotyczy wszystkich klientów, a brzydka nazwa tylko zespołu.' },
    14: { t: 'Wartości przez `?`, nazwy z listy, wszystko w `try`, kilka zmian w jednej transakcji, a reguły pilnowane także przez bazę. SQL trzymaj w DAO i testuj go na prawdziwej bazie. Resztę robią za ciebie Spring i Hibernate, ale teraz wiesz, co robią i czego za ciebie nie zrobią.' },
  },
  o: {
    15: { C: 'Mail trzeba najpierw zamienić na małe litery', D: 'Statement nie obsługuje znaku @' },
    16: { D: 'Metoda zwracająca List zamiast Set' },
    17: { C: 'Sterownik cofnie transakcję i zamknie je' },
    18: { C: 'Dopiero po restarcie bazy' },
    19: { B: 'maximumPoolSize = 1000' },
    21: { D: 'Trzeba sprawdzić stan drugi raz po UPDATE' },
    23: { C: 'Żeby program nie musiał obsługiwać błędu' },
    24: { A: 'Połączenie zostanie otwarte', B: 'Baza cofnie wszystkie poprzednie zmiany', D: 'Wyjątek trafi do metody wyżej' },
    25: { C: 'Słowa throws w metodzie', D: 'Zapisania do logu w tym samym miejscu' },
    26: { C: 'Dodać sprawdzenie null w każdym wywołaniu' },
    28: { B: 'Zaszyfrować plik w następnym commicie' },
    29: { C: 'Bo pula wymaga zwykłego konta', D: 'Bo administrator omija transakcje' },
    30: { A: 'Kontroler nie może mieć połączenia z puli', C: 'Zapytanie wykona się poza bazą' },
    31: { C: 'W sterowniku JDBC' },
    33: { A: 'Program się nie uruchomi', C: 'Transakcja obejmie całą klasę', D: 'Zawsze powstanie nowa transakcja' },
    34: { B: 'Powtórzy metodę raz', C: 'Cofnie tylko ostatnie polecenie' },
    35: { D: 'Wysyłać z osobnego wątku w środku transakcji' },
    36: { D: 'Baza sama zatwierdzi po sekundzie' },
    37: { C: 'Transakcja SERIALIZABLE bez numeru', D: 'Krótszy limit czasu' },
    41: { A: 'Zawsze, bo baza zmieni godzinę', C: 'Tylko przy sortowaniu', D: 'Gdy kolumna nie ma indeksu' },
    43: { C: 'Powinien sprawdzać też tekst SQL', D: 'Trzeba dodać atrapę Connection' },
    44: { B: 'Zapisać ją w opisie projektu', D: 'Zmienić pierwszą migrację' },
    46: { B: 'Od dopisania testów', C: 'Od pytania o wersję Javy' },
    47: { B: '„Tak się nie robi, popraw to”', C: '„Zobacz lekcję 5”' },
    48: { B: 'Tak, jeśli testy też są zielone' },
    49: { C: 'Dodać @Transactional do każdej metody', D: 'Zamienić ją na Spring Data' },
    50: { A: 'Bo Git nie pokaże obu zmian', B: 'Bo porządki wymagają migracji', C: 'Bo testy sprawdzą tylko jedną z nich' },
    51: { D: 'Otwiera transakcję dla każdej metody' },
    58: { B: 'Za mało, potrzeba jednego na klienta', C: 'Bez znaczenia, nieużywane nic nie kosztują' },
    60: { D: 'JDBC zamieni true na tekst' },
    61: { C: 'Usługa zmieni przez niego wiersze' },
    63: { B: 'Wyścig dwóch klientów', C: 'Wstrzyknięcie SQL', D: 'Brak transakcji' },
    64: { A: '200 z pustą treścią', B: '500, bo to błąd programu', D: '401, żeby klient zalogował się ponownie' },
    65: { C: 'Cena powinna przyjść jako tekst', D: 'Brakuje sprawdzenia, czy cena jest dodatnia' },
    66: { B: 'Baza odmówi podwyżki przez klucz obcy', C: 'Zamówienie straci towar' },
    67: { C: 'Ustawić numer klienta na 0', D: 'Usunąć zamówienia bez pytania' },
    68: { A: 'Nigdy, bo usuwa tylko puste wiersze', D: 'Gdy klucz obcy ma indeks' },
    69: { A: 'Wstawianie rodzica', C: 'Sprawdzanie klucza przy wstawianiu dziecka', D: 'Odczyt rodzica po numerze' },
    70: { A: 'Dodaj adres, łatwiej będzie szukać' },
    71: { B: 'Czy id jest typu Long', C: 'Czy UPDATE jest pierwszy', D: 'Czy metoda zwraca void' },
    72: { D: 'Czas wykonania' },
    73: { A: 'Nazwy, komentarze i wcięcia', C: 'Indeksy na każdej kolumnie', D: 'Obiekt filtra i sortowania' },
    74: { A: 'Racja, lista ogranicza wartości', B: 'Racja, jeśli strona sprawdza je w JavaScripcie', C: 'Trzeba dodać apostrofy wokół wartości' },
    76: { D: 'Nie, bo Statement jest szybszy' },
    78: { B: 'Refleksja nie działa z rekordami', C: 'Trzeba dodać drugi typ, dla klucza' },
    79: { C: 'Nigdy, bo Spring tworzy proxy tylko dla klas' },
    80: { A: 'Żeby SELECT nie brał połączenia', B: 'Żeby inni nie mogli zapisywać', D: 'Żeby pominąć commit' },
    81: { C: 'Jedno zapytanie użyło indeksu, a drugie nie', D: 'Brakuje DISTINCT' },
    82: { B: 'O wyłączeniu autocommit w bazie', C: 'O blokowaniu tabel ręcznie' },
    83: { B: 'Czy LIKE rozróżnia wielkość liter', C: 'Czy kolumna ma UNIQUE', D: 'Czy tekst ma więcej niż trzy litery' },
    84: { A: 'DATE działa tylko w MySQL', B: 'Trzeba dodać ORDER BY', D: 'Parametr powinien być tekstem' },
    85: { A: 'Napisać, o ile procent jest szybciej', C: 'Pokazać, że plan używa indeksu', D: 'Podać czas z laptopa' },
    86: { B: 'Nowy indeks na małej tabeli' },
    87: { B: 'Brakuje nowej kolumny', C: 'Hasło wygasło', D: 'Transakcje się zakleszczają' },
    88: { A: '„Szukaj słowa SELECT w całym projekcie”', B: '„Zapytaj autora klasy”' },
    89: { A: 'Zatwierdzić, jeśli testy są zielone', C: 'Sprawdzić pliki po kolei alfabetycznie', D: 'Uruchomić tylko skaner kodu' },
    91: { D: 'Odczytywać kilku tabel' },
    92: { A: 'Bo Exception nie ma kodu', B: 'Bo SQLException po nim nie dziedziczy', D: 'Bo kompilator tego zabrania' },
    94: { C: 'Brak indeksu → utracone zmiany' },
    95: { D: 'Osobna transakcja na każde konto' },
    96: { A: 'Gdy kod nie trafia na produkcję od razu', B: 'Gdy metoda ma mniej niż pięć linii', D: 'Gdy zbliża się termin' },
    97: { A: 'Pokrycie kodu co najmniej 100%', C: 'Liczbę metod w DAO', D: 'Wcięcia i długość linii' },
    98: { A: 'Do niczego, framework go zastępuje', B: 'Tylko do egzaminu' },
  },
  w: {
    1: 'Apostrof w wartości zamknął tekst, a reszta stała się kodem: nazwa = \'x\' OR \'1\'=\'1\'. Drugi warunek jest zawsze prawdą, więc pasują wszystkie trzy wiersze.',
    2: 'Parametr idzie do bazy obok zapytania, więc apostrof jest zwykłym znakiem. Baza szuka towaru o dokładnie takiej dziwnej nazwie i go nie ma. Wyjątku też nie będzie.',
    3: 'Żaden wiersz nie pasuje, a to dla bazy poprawna odpowiedź. Program musi sam sprawdzić liczbę zmienionych wierszy, bo inaczej klient zobaczy „zapisano”.',
    4: 'double trzyma ułamki dwójkowe i nie zapisze dokładnie 0,1, tak jak dziesiętnie nie zapiszesz 1/3. Do pieniędzy służy BigDecimal i kolumna DECIMAL.',
    5: 'Konto 2 miałoby -30, więc CHECK odrzucił drugą zmianę, a rollback cofnął też pierwszą. Bez transakcji konto 1 miałoby 150 z niczego.',
    6: 'Zamykanie idzie od końca: najpierw to, co otwarto później. Dlatego zapytanie zamknie się przed połączeniem, z którego korzysta. Tak samo dzieje się po wyjątku.',
    7: 'Warunek sztuk > 0 jest w tym samym poleceniu co zmiana, więc nikt nie wciśnie się pomiędzy. Lampa ma 0, więc nic nie pasuje i stan nie spadnie do -1.',
    8: 'map nie wykona się dla pustego Optional, więc nie ma NullPointerException, a orElse da wartość zastępczą. Samo get() rzuciłoby tu wyjątek.',
    9: 'getInt oddał 0, ale wasNull mówi, że w bazie był NULL. Bez tego biurko byłoby za darmo. Prościej: getObject(1, Integer.class) i sprawdzenie null.',
    10: 'valueOf nie zna takiej nazwy i rzuca IllegalArgumentException, zanim powstanie zapytanie. Do SQL nigdy nie trafia tekst klienta. Klientowi oddaj 400 z listą dozwolonych nazw.',
    11: 'PRIMARY KEY pilnuje powtórek także wtedy, gdy program się pomyli. INSERT nigdy nie zastępuje wiersza: do tego trzeba wprost użyć MERGE albo ON CONFLICT.',
    12: 'Bez wierszy nie ma czego dodać, więc SUM daje NULL, a nie zero. Wiersz wyniku mimo to jest. Użyj COALESCE(SUM(sztuk), 0). Samo COUNT oddałoby 0.',
    13: 'Domyślnie każde polecenie jest osobną transakcją i zatwierdza się od razu. Przy kilku zmianach trzeba to wyłączyć i na końcu przywrócić, bo połączenie wraca do puli.',
    14: 'Zamknięte połączenie nie otworzy się samo. Nie przechowuj go w polu klasy, bo ktoś je zamknie albo użyje w tym samym czasie. Weź je z puli na czas jednej metody.',
    15: 'Podaj też przykład: adres z apostrofem od razu psuje zapytanie. To przekonuje szybciej niż słowo „atak”. Podział linii i nazwa zmiennej niczego nie chronią.',
    16: 'Zagraża danym wszystkich klientów i każdy może z niej skorzystać już dziś, bez logowania. Pozostałe punkty utrudniają czytanie, ale nikomu nie szkodzą.',
    17: 'Wyjątek od razu opuszcza metodę, więc ostatnia linia się nie wykona. Pula uważa połączenie za wypożyczone i nie odda go innym. try-with-resources zamyka zawsze.',
    18: '10 wycieków · 100 próśb = 1000. Potem każda prośba czeka na połączenie i kończy się limitem czasu. Na laptopie tylu próśb nie ma, dlatego wszystko „działa”.',
    19: 'Wypisze ślad miejsca, które trzyma połączenie dłużej niż podany czas. Większa pula tylko odsunie awarię: przy 1000 połączeń zamiast po 1000 próśb stanie po 100 000.',
    20: 'Jedno polecenie wykona się w całości albo wcale, nawet dla tysiąca wierszy. Dwa zapisy obok siebie to przy autocommit dwie osobne transakcje, choćby stały w sąsiednich liniach.',
    21: 'Obie odczytają „1”, obie przejdą przez if i obie odejmą. Test z jedną osobą tego nie pokaże. Przenieś warunek do UPDATE i sprawdź liczbę zmienionych wierszy.',
    22: 'Dwie transakcje mogą odczytać tę samą liczbę, zanim któraś ją zmieni, bo zwykły SELECT niczego nie blokuje. Krótszy czas tylko zmniejsza szansę na wpadkę.',
    23: 'Obie zapytają „czy jest?”, obie usłyszą „nie” i obie zapiszą. Sprawdzenie w programie daje miły komunikat, a baza daje pewność. Obsłuż też kod 23505.',
    24: 'Klient zobaczy „zapisano”, a w bazie nic nie będzie. Wyjątek kończy się w tym pustym bloku i wyżej już nie idzie. Rzuć własny z opisem i przyczyną.',
    25: 'Bez przyczyny znika kod SQLState i miejsce błędu, a w logu zostaje samo „błąd”. Napisz new DataException("zapis zamówienia 17", e).',
    26: 'Pętla po pustej liście po prostu nic nie zrobi, a po null przerwie program. Sprawdzenie w każdym wywołaniu ktoś kiedyś pominie. Brak wyników to nie błąd, więc wyjątek też nie pasuje.',
    27: 'Brak raz jest błędem (strona towaru), a raz zwykłą odpowiedzią (czy nazwa jest wolna). DAO nie wie, które to. Obiekt z numerem 0 udaje prawdziwy i trafi dalej.',
    28: 'Historia Gita nadal je zawiera, a kopie mają wszyscy, którzy pobrali kod. .gitignore działa tylko dla nowych plików. Liczy się nowe hasło w bazie, podane z zewnątrz.',
    29: 'Program potrzebuje zwykle SELECT, INSERT, UPDATE i DELETE na swoich tabelach. Wtedy nawet udany atak nie usunie bazy ani nie założy nowych kont.',
    30: 'Zmiana kolumny wymaga wtedy szukania po całym programie, a test SQL potrzebuje całego serwera HTTP. Baza działa tak samo, kłopot mają tylko ludzie.',
    31: 'DAO zna jedno zapytanie. Zamówienie to kilka DAO naraz, więc tylko usługa wie, co ma się udać razem. Kontroler zajmuje się prośbą i odpowiedzią.',
    32: 'Transakcja należy do jednego połączenia, więc commit na jednym nic nie mówi drugiemu. Przekaż to samo połączenie albo użyj @Transactional, które przypina je do wątku.',
    33: 'Spring otwiera transakcję w obiekcie stojącym przed twoją klasą, a prywatnej metody nikt przez niego nie zawoła. Tak samo przy wołaniu metody z tej samej klasy przez this. Błędu nie ma.',
    34: 'Cofa tylko przy RuntimeException i Error. Uznaje, że wyjątek sprawdzany to przewidziana odpowiedź. Użyj rollbackFor, jeśli chcesz inaczej, bo zostanie pół zamówienia.',
    35: 'Listu nie da się cofnąć. Wysłany na początku obieca zamówienie, którego może nie być. Tabela z zadaniami (outbox) nie zgubi listu nawet po awarii tuż po commit.',
    36: 'Przy puli 10 wystarczy dziesięciu płacących, żeby cały sklep czekał. Zapisz „czeka na płatność”, zakończ transakcję, zapłać, zapisz wynik.',
    37: 'Druga prośba z tym samym numerem odbije się od UNIQUE i dostanie wynik pierwszej. Przycisk pomaga, ale prośbę może też powtórzyć telefon lub sieć.',
    38: 'Testy mają trzy wiersze. Produkcja za rok będzie miała milion, a każdy z nich stanie się obiektem w pamięci. Baza żadnego limitu sama nie doda.',
    39: 'Ktoś doda kolumnę z hasłem albo zdjęciem i od tej chwili każda lista ją przesyła. Wymień kolumny. Od razu widać też, czego kod potrzebuje.',
    40: 'Jako tekst „100 zł” jest mniejsze niż „20 zł”, bo 1 jest przed 2. Typ kolumny to też ochrona: baza odrzuci „dwadzieścia”. Walutę trzymaj w osobnej kolumnie.',
    41: '10:00 w Warszawie i w Londynie to różne chwile, a zapis wygląda tak samo. Jesienią 2:30 jest nawet dwa razy. Chwilę zapisuj jako Instant i TIMESTAMP WITH TIME ZONE.',
    42: 'Wiersz musi spełnić oba warunki. Gdy Java pozwala na więcej niż baza, klient dostanie błąd 500 zamiast zrozumiałego zdania. Przy zmianie reguły popraw oba miejsca.',
    43: 'Literówka w nazwie kolumny przejdzie taki test bez śladu, bo atrapa zapytania nie rozumie. Więcej atrap niczego nie zmieni. Baza w pamięci albo w kontenerze sprawdzi SQL naprawdę.',
    44: 'Inaczej nowa baza testowa nie będzie miała tej zmiany i program zadziała tylko na produkcji. Pierwszej, wykonanej migracji nie wolno zmieniać, bo Flyway zatrzyma start.',
    45: 'Zaproponuj JOIN albo WHERE id IN (…). Podaj liczbę: 200 · 2 ms = 400 ms samej sieci. Połączenie jest tu jedno i wraca do puli, więc to nie wyciek.',
    46: 'Mów na głos, co psuje program i dla jakich danych. O wyglądzie wspomnij na końcu. Rozmówca chce zobaczyć, czy odróżniasz usterkę groźną od brzydkiej.',
    47: 'Miejsce, przykład i poprawka. Autor od razu wie, co zrobić, i może sam sprawdzić, że masz rację. „Ja bym to napisał inaczej” to gust, a nie usterka.',
    48: 'Narzędzie zdejmuje z ciebie nudną część: sklejanie SQL i niezamknięte zasoby. Nie wie jednak, jaki ma być rabat. Myślenie o dwóch klientach naraz zostaje.',
    49: 'Bez nich nie zauważysz, że poprawka zmieniła coś jeszcze. Zapisz nawet dziwne zachowania, bo ktoś może na nich polegać. Przepisanie od zera zwykle gubi właśnie te szczegóły.',
    50: 'Pilna rzecz nie powinna czekać na dyskusję o nazwach. Gdy porządki coś zepsują, cofniesz je razem z ochroną. Pięć linii ktoś przeczyta uważnie, tysiąca już nie.',
    51: 'Sklejony tekst nadal jest groźny. Parametry podajesz przez .param(…). SQL piszesz sam, a transakcje włącza osobno @Transactional.',
    52: 'PostgreSQL i H2 mają różne szczegóły, a kod usługi zostaje ten sam. UNIQUE nadal jest potrzebne, bo bez niego nie byłoby czego tłumaczyć. Zapisu Spring sam nie powtórzy.',
    53: 'Zamianę wierszy, proste INSERT i zamykanie robi sam. Nie wie jednak, że za chwilę poprosisz o pozycje każdego zamówienia. Trzeba znać SQL, żeby zauważyć to w logu.',
    54: 'Spring dostaje gotowy napis i nie wie, która część przyszła od klienta. Użyj :x i @Param. Dotyczy to też JPQL. @Transactional nie ma z tym nic wspólnego.',
    55: 'Po 5 s nikt nie czeka na odpowiedź, a połączenie jest zajęte jeszcze przez 25 s. Klient w tym czasie kliknie ponownie i zajmie następne. Limity mają maleć w stronę bazy.',
    56: 'Zależą od tego, kto trafił na kogo, więc za chwilę może się udać. Powtórz całą transakcję od początku, kilka razy, z małą przerwą. Pozostałe błędy wrócą zawsze takie same.',
    57: 'Commit doszedł, a potwierdzenie zginęło po drodze i program widzi tylko błąd. Drugie zamówienie byłoby prawdziwe. Dlatego potrzebny jest numer prośby z UNIQUE.',
    58: 'Baza i tak liczy naraz tyle, ile ma rdzeni i dysków. Reszta tylko się przepycha, a każde połączenie zajmuje jeszcze pamięć. Dziesięć połączeń po 5 ms obsłuży 2000 zapytań na sekundę.',
    59: '3 · 40 = 120, a baza przyjmie 100. Pule nic o sobie nie wiedzą. Licz wszystkie kopie razem, z zapasem na wdrożenie, gdy działa stara i nowa wersja, i na administratora.',
    60: 'Trzeba otworzyć metodę, żeby się dowiedzieć, a przy dwóch takich parametrach łatwo je zamienić. Dwie metody o jasnych nazwach albo enum: find(id, INCLUDE_DELETED).',
    61: 'ResultSet żyje tylko tak długo, jak jego połączenie. Zamkniesz je w DAO, a usługa dostanie wyjątek. Zamień wiersze na zwykłe obiekty w DAO i zamknij wszystko na miejscu.',
    62: 'Transakcja należy do połączenia, a tu jest jedno dla wszystkich. Commit jednego klienta zatwierdzi pół pracy drugiego, a rollback cofnie cudzą. Pula daje każdemu własne.',
    63: 'Dodaj AND klient_id = ? i sprawdź liczbę usuniętych wierszy. Parametr jest tu poprawny, więc to nie wstrzyknięcie. To jedna z najczęstszych dziur w sklepach (IDOR).',
    64: '403 mówi: „jest, ale nie twoje”, więc po numerach da się sprawdzić, ile masz zamówień. 401 znaczy „nie wiem, kim jesteś”. Wybierz jedną zasadę dla całego API.',
    65: 'Prośbę da się zmienić w przeglądarce, więc laptop za 1 zł też przejdzie, bo cena jest dodatnia. Od klienta bierz tylko numer towaru i liczbę sztuk.',
    66: 'Suma liczy się wtedy z dzisiejszej ceny, więc faktura sprzed roku pokaże inną kwotę. Zapisz cenę z chwili zakupu w pozycji zamówienia. To nie jest zbędne powtórzenie.',
    67: 'Zostałyby zamówienia bez właściciela. Zdecyduj świadomie: odmowa, usunięcie z dziećmi albo oznaczenie jako nieaktywny. Numer 0 też odrzuci klucz obcy, bo takiego klienta nie ma.',
    68: 'Dobre dla części całości, np. pozycji zamówienia. Złe dla dokumentów, które prawo każe trzymać latami. Liczba zmienionych wierszy pokaże „1”, więc nikt niczego nie zauważy.',
    69: 'Przy usuwaniu baza musi sprawdzić, czy są dzieci, więc czyta całą ich tabelę. PostgreSQL nie tworzy tego indeksu sam. Dodaj go w migracji. Rodzic ma indeks na kluczu głównym.',
    70: 'Logi mają wiele kopii i wielu czytelników, a PESEL-u nie da się zmienić jak hasła. Po numerze klienta znajdziesz resztę w bazie, jeśli masz do niej prawo.',
    71: 'Zero wierszy znaczy, że ktoś usunął rekord w międzyczasie albo zmienił jego wersję. Bez sprawdzenia metoda powie „zapisano”, a danych nie będzie nigdzie.',
    72: 'Metoda może zwrócić „ok”, a niczego nie zapisać, bo zabrakło commit. Odczytaj stan osobnym zapytaniem. Dodaj też drugi test: przy braku towaru nic się nie zmienia.',
    73: 'To kosztuje minuty teraz, a dni po wycieku danych. Nazwy i filtry da się poprawić za tydzień bez szkody, a zgubionych pieniędzy i wykradzionych adresów już nie.',
    74: 'Serwer nie wie, czy ktoś naprawdę użył listy, ani czy JavaScript w ogóle się wykonał. Dodane apostrofy atakujący po prostu zamknie własnym. Parametr załatwia sprawę.',
    75: 'To „second-order injection”: atak zapisany wczoraj działa dziś. Parametr przy zapisie zachował tekst z apostrofem dokładnie tak, jak wpisał go klient, i dobrze.',
    76: 'Zasada chroni przed danymi klienta w SQL, a tu ich nie ma. Jeden styl ma jednak zaletę: gdy ktoś za miesiąc doda warunek, parametr będzie pod ręką.',
    77: 'Pięć pól to już 32 kombinacje, a każda metoda powtarza ten sam SELECT. Metoda przyjmująca SQL przeniosłaby zapytania z DAO do całego programu.',
    78: 'Każdy wyjątek od reguły będzie potem walką z własnym narzędziem: inna nazwa kolumny, NULL, złączenie. Trzy zwykłe klasy przeczyta każdy, a gotowe biblioteki ktoś już sprawdził.',
    79: 'Spring utworzy proxy także dla zwykłej klasy, więc sam go nie wymaga. Dodaj interfejs, gdy jest powód, np. wersja w pamięci dla testów usługi.',
    80: 'PostgreSQL odrzuci w niej INSERT, a Hibernate nie szuka zmian w obiektach. Może też kierować ruch na kopię bazy. Innym klientom zapisywać nie przeszkadza.',
    81: 'Przy READ COMMITTED każde zapytanie widzi dane z chwili swojego startu. Jedno zapytanie albo transakcja REPEATABLE READ pokażą ten sam moment. Indeks nie zmienia wyniku.',
    82: 'Najmocniejsza ochrona, ale część transakcji będzie odrzucana, bo baza nie umie ich ułożyć po kolei. Bez powtórki klient zobaczy błąd, choć nic złego nie zrobił.',
    83: 'Parametr chroni przed wstrzyknięciem, ale sam % wpisany przez klienta znajdzie wszystko. Do tego limit wyników i najmniejsza długość tekstu, bo zwykły indeks tu nie pomoże.',
    84: 'Indeks trzyma pełny czas, a nie wynik funkcji. utworzono >= ? AND utworzono < ? daje ten sam wynik i z niego korzysta. Druga możliwość to indeks na wyrażeniu.',
    85: 'Dołącz też test, że wynik się nie zmienił. Sam procent nikomu nie pozwoli tego sprawdzić, a na laptopie ze stu wierszami każde zapytanie jest szybkie.',
    86: 'Podczas wdrożenia stara wersja jeszcze działa i pyta o tę kolumnę. Najpierw kod przestaje jej używać, a dopiero w następnym wdrożeniu kolumna znika. Danych nie przywróci cofnięcie kodu.',
    87: 'Kod prowadzi prosto do ograniczenia UNIQUE. Sprawdź jego nazwę w komunikacie. Brak kolumny to 42703, a zakleszczenie 40P01, więc po samym numerze wiesz, gdzie nie szukać.',
    88: 'Jedno miejsce na zapytania i jedno na zmiany tabel. Szukanie słowa SELECT znajdzie też testy i komentarze, a autor klasy kiedyś zmieni pracę.',
    89: 'Uwaga szybko spada, więc zacznij od miejsc, w których pomyłka kosztuje najwięcej. Zielone testy sprawdzają tylko to, o czym pomyślał autor.',
    90: 'Narzędzia zmieniają zapis, a nie potrzebę: przelew to zawsze dwie zmiany, które mają udać się razem. Zamykanie, mapowanie i pulę framework weźmie na siebie.',
    91: 'Obcy system może odpowiadać minutę, a połączenie nic wtedy nie robi. Przygotuj dane wcześniej, a wynik wysyłaj później. Zapytania i odczyt to właśnie jego praca.',
    92: 'Łap SQLException. Reszta niech dojdzie wyżej, bo to błąd w kodzie, a nie awaria. Inaczej ktoś będzie godzinami sprawdzał bazę, która działa dobrze.',
    93: 'W polu i w parametrze dodaje tylko zamieszania, bo samo Optional też może być null. Nie da się go też serializować. Opisz, że wartość może być null, a Optional oddaj z metody.',
    94: 'Objaw pojawia się długo po przyczynie i zwykle w zupełnie innej metodzie: tej, która akurat poprosiła o połączenie. Brak LIMIT grozi pamięci, a brak indeksu szybkości.',
    95: 'Gdy oba przelewy zaczynają od konta A, drugi poczeka na pierwszy i nie będzie koła. Dłuższy limit nic nie da, bo czekają na siebie nawzajem. Dodaj powtórkę po kodzie 40P01.',
    96: 'Np. SELECT bez LIMIT dla listy 16 województw. Bez komentarza następna osoba uzna to za pomyłkę albo, gorzej, skopiuje do tabeli z milionem wierszy.',
    97: 'Maszyna nie zmęczy się i nie zapomni. Ludziom zostają pytania, na które ona nie odpowie: czy reguła jest dobra i co zrobią dwie osoby naraz.',
    98: 'Pod spodem są te same połączenia, parametry i transakcje. Gdy strona zwolni, w logu zobaczysz SQL, a nie metodę repozytorium. Kto zna JDBC, wie, co czyta.',
    99: 'Mała, przewidywalna i łatwa do sprawdzenia w teście. Rabaty i e-maile należą do usługi, a HTML do widoku. Statyczne połączenie zmiesza transakcje klientów.',
    100: 'Reszta rozdziału to szczegóły tych czterech myśli. Framework skraca zapis, ale nie zdecyduje, które zmiany mają udać się razem, a mała firma traci pieniądze tak samo jak duża.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: ta sama metoda przed i po naprawie', t: 'Zła metoda `buy` z tej lekcji nie wygląda groźnie, a ręczny test „kup kubek” przechodzi. Poddamy obie wersje czterem próbom.\n\n1. **Apostrof w nazwie.** „Kawa O\'Neill” psuje sklejone zapytanie. Zła metoda połyka błąd, a stan się nie zmienia. Nikt się o tym nie dowie.\n2. **Ostatnia sztuka, dwie osoby.** Obie odczytały „jest 1” i obie odjęły. Stan wynosi −1. Jedno `UPDATE` z warunkiem wpuszcza tylko jedną.\n3. **Otwarte połączenia.** Po pięciu zakupach zła wersja zostawia pięć połączeń. Po kilkuset sklep stanie.\n4. **Podrzucony tekst.** Klient wpisuje nazwę, która zmienia warunek na zawsze prawdziwy. Jeden zakup zabiera sztukę z każdego towaru.\n\nDobra wersja jest przy tym krótsza. Bezpieczny kod rzadko jest dłuższy, tylko trzeba wiedzieć, jak wygląda.', k: String.raw`import java.sql.*;

static final String URL = "jdbc:h2:mem:przeglad;DB_CLOSE_DELAY=-1";
static Runnable pomiedzy = () -> { };                       // tu wchodzi druga osoba
static final List<Connection> porzucone = new ArrayList<>();

static void zle(String name) {
    try {
        Connection c = DriverManager.getConnection(URL);
        porzucone.add(c);                                    // zapamiętane tylko po to, żeby je policzyć
        ResultSet r = c.createStatement().executeQuery("SELECT sztuk FROM towary WHERE nazwa = '" + name + "'");
        r.next();
        int sztuk = r.getInt(1);
        pomiedzy.run();
        if (sztuk > 0) c.createStatement().executeUpdate("UPDATE towary SET sztuk = sztuk - 1 WHERE nazwa = '" + name + "'");
    } catch (Exception e) { }
}
static boolean dobrze(String name) {
    try (Connection c = DriverManager.getConnection(URL);
         PreparedStatement p = c.prepareStatement("UPDATE towary SET sztuk = sztuk - 1 WHERE nazwa = ? AND sztuk > 0")) {
        p.setString(1, name);
        return p.executeUpdate() == 1;
    } catch (SQLException e) {
        throw new IllegalStateException("zakup", e);
    }
}

static String stan() throws SQLException {
    try (Connection c = DriverManager.getConnection(URL); Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT sztuk FROM towary ORDER BY id")) {
        List<Integer> all = new ArrayList<>();
        while (r.next()) all.add(r.getInt(1));
        return all.toString();
    }
}
static void od_nowa() throws SQLException {
    try (Connection c = DriverManager.getConnection(URL); Statement s = c.createStatement()) {
        s.execute("DROP TABLE IF EXISTS towary");
        s.execute("CREATE TABLE towary (id INT, nazwa VARCHAR(30), sztuk INT)");
        s.execute("INSERT INTO towary VALUES (1, 'kubek', 1), (2, 'Kawa O''Neill', 5), (3, 'koc', 5)");
    }
}
static void dwieOsoby(Runnable zakup) throws Exception {
    try (ExecutorService threads = Executors.newFixedThreadPool(2)) {
        for (Future<?> f : List.of(threads.submit(zakup), threads.submit(zakup))) f.get();
    }
}

od_nowa();
System.out.println("na początku: " + stan());
zle("Kawa O'Neill");
System.out.println("apostrof, źle: " + stan());
System.out.println("apostrof, dobrze: " + dobrze("Kawa O'Neill") + " " + stan());

od_nowa();
CyclicBarrier razem = new CyclicBarrier(2);
pomiedzy = () -> { try { razem.await(); } catch (Exception e) { throw new IllegalStateException(e); } };
dwieOsoby(() -> zle("kubek"));
System.out.println("dwie osoby, źle: " + stan());
pomiedzy = () -> { };
od_nowa();
AtomicInteger udane = new AtomicInteger();
dwieOsoby(() -> { if (dobrze("kubek")) udane.incrementAndGet(); });
System.out.println("dwie osoby, dobrze: " + stan() + ", udane " + udane);

porzucone.clear();
for (int i = 0; i < 5; i++) zle("koc");
int otwarte = 0;
for (Connection c : porzucone) if (!c.isClosed()) otwarte++;
System.out.println("po pięciu zakupach, źle: otwarte " + otwarte);

od_nowa();
zle("x' OR '1'='1");
System.out.println("podrzucony tekst, źle: " + stan());
od_nowa();
System.out.println("podrzucony tekst, dobrze: " + dobrze("x' OR '1'='1") + " " + stan());
for (Connection c : porzucone) c.close();
// na początku: [1, 5, 5]
// apostrof, źle: [1, 5, 5]
// apostrof, dobrze: true [1, 4, 5]
// dwie osoby, źle: [-1, 5, 5]
// dwie osoby, dobrze: [0, 5, 5], udane 1
// po pięciu zakupach, źle: otwarte 5
// podrzucony tekst, źle: [0, 4, 4]
// podrzucony tekst, dobrze: false [1, 5, 5]`,
    grafika: { plik: 'kolejnosc-napraw', svg: ['tabele', { title: 'Co naprawić najpierw', alt: 'Tabela pięciu usterek od najgroźniejszej. Sklejany SQL naraża dane wszystkich klientów i trzeba go naprawić dziś. Wyciek połączeń i brak transakcji w tym tygodniu. Pusty catch przy okazji. Nazwy i układ wtedy, gdy plik i tak jest zmieniany.', note: 'O kolejności decyduje cena pomyłki, a nie to, co razi w oczy.', tables: [{ name: 'Usterka, skutek i termin', cols: ['usterka', 'kogo dotyczy', 'kiedy'], rows: [['sklejany SQL', 'wszystkich klientów', 'dziś'], ['brak transakcji', 'zamówień i pieniędzy', 'w tym tygodniu'], ['wyciek połączeń', 'całego sklepu', 'w tym tygodniu'], ['pusty catch', 'szukających usterki', 'przy okazji'], ['nazwy i układ', 'zespołu', 'przy zmianie pliku']], cell: { '0,2': 'no', '1,2': 'host', '2,2': 'host', '3,2': 'net', '4,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: cały rozdział w jednym pliku', t: 'Zamówienie od prośby klienta do bazy. Każda warstwa ma kilka linii, a w komentarzach są numery zasad.\n\n1. **Wartości przez `?`.**\n2. **Nazwa kolumny z enuma.**\n3. **Limit listy.**\n4. **`try` zamyka wszystko.**\n5. **Jedna pula na program.**\n6. **Pusta lista zamiast `null`.**\n7. **Kilka zapisów w jednej transakcji.**\n8. **Warunek w samym `UPDATE`.**\n9. **Ograniczenia także w bazie.**\n10. **Wyjątek z przyczyną.**\n11. **Odmowa to wynik, a awaria to wyjątek.**\n12. **Wynik zmiany jest sprawdzany.**\n\nPrzejdź kod i odszukaj numery. Potem spójrz na wyniki: nieudane zamówienie nie zostawiło śladu, a druga linia listy pokazuje, że limit działa.\n\nSpring zastąpi tu sporo linii: `inTransaction` zmieni się w `@Transactional`, a `query` w `JdbcClient`. Zasady zostaną te same.', k: String.raw`import java.sql.*;
import javax.sql.DataSource;
import com.zaxxer.hikari.*;

static class DataException extends RuntimeException { DataException(String m, Throwable c) { super(m, c); } }
static class OutOfStock extends RuntimeException { }

enum SortKey {                                               // 2. kolumna z kodu, nie od klienta
    NAZWA("nazwa"), CENA("cena");
    final String column;
    SortKey(String column) { this.column = column; }
}
record Product(int id, String name, BigDecimal price, int stock) { }
sealed interface Result permits Placed, Refused { }          // 11. odmowa to zwykły wynik
record Placed(int orderId, BigDecimal total) implements Result { }
record Refused(String reason) implements Result { }

interface Work<T> { T run(Connection c) throws SQLException; }

record Db(DataSource source) {
    <T> T inTransaction(String what, Work<T> work) {         // 7. razem albo wcale
        try (Connection c = source.getConnection()) {        // 4. zamknie się zawsze
            c.setAutoCommit(false);
            try {
                T result = work.run(c);
                c.commit();
                return result;
            } catch (SQLException | RuntimeException e) {
                c.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DataException(what, e);                // 10. przyczyna zostaje
        }
    }
}

static class ProductDao {
    List<Product> list(Connection c, BigDecimal max, SortKey sort, int limit) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT id, nazwa, cena, sztuk FROM towary WHERE cena <= ? ORDER BY " + sort.column + ", id LIMIT ?")) {
            p.setBigDecimal(1, max);                         // 1. wartość osobno
            p.setInt(2, Math.clamp(limit, 1, 100));          // 3. rozsądny limit
            try (ResultSet r = p.executeQuery()) {
                List<Product> all = new ArrayList<>();       // 6. pusta lista, nigdy null
                while (r.next()) all.add(map(r));
                return all;
            }
        }
    }
    Optional<Product> find(Connection c, int id) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("SELECT id, nazwa, cena, sztuk FROM towary WHERE id = ?")) {
            p.setInt(1, id);
            try (ResultSet r = p.executeQuery()) { return r.next() ? Optional.of(map(r)) : Optional.empty(); }
        }
    }
    boolean take(Connection c, int id, int count) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("UPDATE towary SET sztuk = sztuk - ? WHERE id = ? AND sztuk >= ?")) {   // 8.
            p.setInt(1, count);
            p.setInt(2, id);
            p.setInt(3, count);
            return p.executeUpdate() == 1;                   // 12. zero wierszy to też odpowiedź
        }
    }
    private static Product map(ResultSet r) throws SQLException {
        return new Product(r.getInt("id"), r.getString("nazwa"), r.getBigDecimal("cena"), r.getInt("sztuk"));
    }
}

static class OrderDao {
    int insert(Connection c, int productId, int count, BigDecimal total) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("INSERT INTO zamowienia (towar, sztuk, kwota) VALUES (?, ?, ?)", Statement.RETURN_GENERATED_KEYS)) {
            p.setInt(1, productId);
            p.setInt(2, count);
            p.setBigDecimal(3, total);
            p.executeUpdate();
            try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); return keys.getInt(1); }
        }
    }
}

record Shop(Db db, ProductDao products, OrderDao orders) {
    Result buy(int productId, int count) {
        if (count < 1 || count > 20) return new Refused("od 1 do 20 sztuk");
        try {
            return db.inTransaction("zakup", c -> {
                Optional<Product> product = products.find(c, productId);
                if (product.isEmpty()) return new Refused("nie ma takiego towaru");
                BigDecimal total = product.get().price().multiply(BigDecimal.valueOf(count));
                int id = orders.insert(c, productId, count, total);
                if (!products.take(c, productId, count)) throw new OutOfStock();      // cofnie zamówienie
                return new Placed(id, total);
            });
        } catch (OutOfStock e) {
            return new Refused("za mało sztuk");
        }
    }
    List<String> offer(String max, SortKey sort, int limit) {
        return db.inTransaction("oferta", c -> products.list(c, new BigDecimal(max), sort, limit)).stream().map(p -> p.name() + " " + p.stock()).toList();
    }
}

HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:final;DB_CLOSE_DELAY=-1");
config.setMaximumPoolSize(4);
try (HikariDataSource pool = new HikariDataSource(config)) {                           // 5. jedna pula
    Db db = new Db(pool);
    db.inTransaction("tabele", c -> {
        try (Statement s = c.createStatement()) {
            s.execute("CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(30) NOT NULL UNIQUE, cena DECIMAL(10, 2) NOT NULL, sztuk INT NOT NULL CHECK (sztuk >= 0))");   // 9.
            s.execute("CREATE TABLE zamowienia (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, towar INT NOT NULL REFERENCES towary(id), sztuk INT NOT NULL, kwota DECIMAL(10, 2) NOT NULL)");
            s.execute("INSERT INTO towary VALUES (1, 'kubek', 19.90, 10), (2, 'Kawa O''Neill', 45.00, 2), (3, 'lampa', 120.00, 4)");
            return null;
        }
    });
    Shop shop = new Shop(db, new ProductDao(), new OrderDao());
    System.out.println("oferta: " + shop.offer("100", SortKey.NAZWA, 50));
    System.out.println("limit 1: " + shop.offer("100", SortKey.CENA, 1));
    System.out.println(shop.buy(1, 3));
    System.out.println(shop.buy(2, 5));
    System.out.println(shop.buy(99, 1));
    System.out.println(shop.buy(1, 0));
    int ile = db.inTransaction("liczenie", c -> {
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM zamowienia")) { r.next(); return r.getInt(1); }
    });
    System.out.println("zamówień " + ile + ", oferta: " + shop.offer("100", SortKey.NAZWA, 50) + ", zajęte połączenia " + pool.getHikariPoolMXBean().getActiveConnections());
}
// oferta: [Kawa O'Neill 2, kubek 10]
// limit 1: [kubek 10]
// Placed[orderId=1, total=59.70]
// Refused[reason=za mało sztuk]
// Refused[reason=nie ma takiego towaru]
// Refused[reason=od 1 do 20 sztuk]
// zamówień 1, oferta: [Kawa O'Neill 2, kubek 7], zajęte połączenia 0` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Błąd tylko przy niektórych nazwiskach.** Apostrof w sklejonym SQL. To także droga do włamania.\n- **Sklep staje po kilku godzinach, a restart pomaga.** Wyciek połączeń.\n- **Ujemny stan magazynu.** Odczyt i zapis osobno, bez warunku w `UPDATE`.\n- **Zamówienie bez pozycji.** Kilka zapisów bez transakcji.\n- **Przycisk nic nie robi, a w logu pusto.** Pusty `catch`.\n- **Lista ładuje się coraz dłużej z każdym miesiącem.** Brak `LIMIT` albo zapytanie w pętli.\n- **Po naprawie jednej usterki pojawiły się dwie nowe.** Zabrakło testu, który pokazuje, jak kod działał wcześniej.\n- **Uwagi do kodu kończą się kłótnią.** Dotyczą gustu albo osoby. Podaj przykład, który psuje program.' },
];
