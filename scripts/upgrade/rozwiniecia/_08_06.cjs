// 08/06 ograniczenia: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Aplikacja sprawdza wiek, ale ktoś poprawił dane ręcznie i w tabeli jest klient, który ma -3 lata. Reguła zapisana w bazie zatrzymałaby także tę zmianę. Poznasz sześć takich reguł, dowiesz się, jak je nazywać i jak pokazać użytkownikowi ludzki komunikat.\n\nPo tej lekcji będziesz umieć:\n\n- dobrać regułę do każdej kolumny,\n- ochronić dane, gdy dwie osoby klikają naraz,\n- wybrać, co się dzieje przy usuwaniu,\n- dodać regułę do tabeli, w której są już dane.' },
    2: { t: 'Ograniczenie (po angielsku constraint) to warunek, który każdy wiersz musi spełnić. Baza sprawdza go przy każdym `INSERT` i `UPDATE`, nieważne, kto pisze: Twój program, drugi program czy człowiek. Zły wiersz odrzuca z błędem, a stare dane zostają bez zmian.\n\nBaza nie poprawia danych za Ciebie. Jeśli jedno polecenie dodaje sto wierszy i jeden jest zły, nie wejdzie żaden.' },
    3: { t: 'Plakat „wstęp z biletem” to walidacja w formularzu: pomaga uczciwym. Bramka sprawdza bilet każdego, także kogoś, kto przyszedł bocznym wejściem. Plakat i tak warto powiesić, bo nikt nie lubi dowiadywać się dopiero przy bramce. Formularz i baza robią więc dwie różne rzeczy, a nie to samo dwa razy.' },
    4: { t: 'Każda odpowiada na inne pytanie: czy musi być, czy może się powtórzyć, czy ma sens, czy wskazany wiersz istnieje, co wpisać na start. `PRIMARY KEY` łączy dwie pierwsze odpowiedzi w jedną regułę:' },
    5: { t: 'Reguły z własną nazwą łatwiej rozpoznać w komunikacie błędu. Zwróć uwagę na `ck_rezerwacje_czas`: porównuje dwie kolumny tego samego wiersza. `UNIQUE` na trzech kolumnach pilnuje całej trójki, więc ten sam stolik o innej godzinie jest dozwolony:' },
    6: { t: 'Nazwa reguły mówi, co napisać użytkownikowi. Kod błędu zaczynający się od 23 znaczy „złamana reguła”, a każdy inny błąd puszczamy dalej, bo to może być awaria. Resztę szczegółów zostaw w logach:' },
    7: { t: 'Przejdź po kolumnach i pytaj po kolei. Czy może być pusta? Czy może się powtórzyć? Jaki zakres ma sens? Na co wskazuje? Jaka jest wartość na start? Dla większości kolumn dwie odpowiedzi wystarczą:' },
    8: { t: 'Usuwasz klienta, a on ma zamówienia. Domyślnie baza odmówi i często to najlepsza odpowiedź: zmusza do decyzji.\n\n- `ON DELETE CASCADE` usunie też wiersze zależne. Dobre dla części całości, np. pozycji koszyka.\n- `ON DELETE SET NULL` zostawi je bez wskazania, więc kolumna musi przyjmować puste wartości. Dobre dla rzeczy, które mają sens same, np. recenzji po usunięciu autora.' },
    11: { t: 'Między pytaniem a zapisem mija chwila i ktoś może wejść pierwszy. Przy jednym użytkowniku nigdy tego nie zobaczysz. Przy tysiącu zdarzy się raz na jakiś czas, w środku dnia, i nie da się tego łatwo powtórzyć w teście:' },
    12: { t: 'Zapisuj od razu i obsłuż odmowę. Baza przyjmuje zapisy po kolei, więc drugi login zawsze zostanie odrzucony. Sprawdzaj dokładny kod: gdybyś złapał każdy błąd, awaria bazy też powiedziałaby „login zajęty”:' },
  },
  o: {
    5: { B: 'Kolejności wierszy', C: 'Praw do tabeli' },
    26: { D: 'Żeby reguła nie trafiła do logów' },
    27: { B: 'Tak, gdy formularz używa HTTPS' },
    33: { B: 'Szukanie po nazwisku przestanie działać' },
    39: { D: 'Przetłumaczę komunikaty całej bazy' },
    41: { B: 'Jakie ma hasło', C: 'Gdzie mieszka' },
    46: { D: 'Wszystko w jednym kroku, w nocy' },
    47: { D: 'Usunąć na chwilę klucz główny' },
    50: { B: 'Tyle, co odczyt pliku z dysku' },
    51: { D: 'Dodają jeszcze jeden indeks' },
    56: { A: 'Adres strony dla tabeli', C: 'Szybszy zapis tekstu' },
    60: { D: 'Najpierw SELECT, a potem UPDATE po id' },
    65: { C: 'e-mail należy do prawdziwej osoby' },
    69: { D: 'INSERT … ORDER BY id' },
    73: { C: 'CHECK ze znakiem @' },
    77: { D: 'Skopiuję całą tabelę klientów raz na zawsze' },
    81: { B: 'Do robienia kopii zapasowej', C: 'Do szyfrowania haseł' },
    85: { D: 'INSERT, a po nim SELECT' },
    87: { D: 'W opisie zadania' },
    88: { D: 'Usunięcie po zgodzie administratora' },
    97: { D: 'Brakującego indeksu na kliencie' },
    98: { A: 'Reguła, kod, a na końcu dane' },
  },
  w: {
    1: 'Klucz ma wskazać dokładnie jeden wiersz, więc nie może być pusty ani powtórzony. UNIQUE pilnuje tylko powtórek i przepuszcza brak. DEFAULT niczego nie odrzuca, a CHECK nie widzi innych wierszy.',
    2: 'W PostgreSQL i H2 nawet wiele razy, bo dwa braki nie są sobie równe. Login wymagany i niepowtarzalny potrzebuje więc obu reguł: NOT NULL i UNIQUE. SQL Server przyjmie tylko jeden NULL.',
    3: 'Działa przy INSERT i przy UPDATE. Niczego sam nie poprawia, tylko odmawia, a stare dane zostają. Pusta cena przejdzie, bo dla NULL odpowiedź brzmi „nie wiadomo”.',
    4: 'NULL wpisany wprost to też podana wartość, więc DEFAULT się nie wtrąca. Nie działa też jako ratunek dla złych danych. Dlatego zwykle łączy się go z NOT NULL.',
    5: 'Nie zapiszesz zamówienia klienta numer 99, jeśli takiego klienta nie ma. Pilnuje też z drugiej strony: nie usuniesz klienta, na którego ktoś wskazuje. Praw do tabeli pilnuje GRANT.',
    6: 'Baza usuwa zależne wiersze bez pytania i bez ostrzeżenia, a w odpowiedzi podaje tylko liczbę klientów. NULL wpisałoby SET NULL. Ostrożnie z danymi, które trzeba przechowywać.',
    7: 'Zadanie wciąż trzeba zrobić, tylko pole opiekuna jest puste. Zera baza nie wpisze, bo to też numer. Zadania bez opiekuna znajdziesz przez IS NULL i przydzielisz komuś innemu.',
    8: 'Baza chce tam wpisać NULL, a NOT NULL tego zabrania. Reguły sobie przeczą i usuwanie skończy się błędem 23502. H2 pozwala utworzyć taką tabelę, więc kłopot wyjdzie dopiero później.',
    9: 'Polecenie działa w całości albo wcale, więc nie zostanie pół wiersza. W Javie dostaniesz SQLException z kodem zaczynającym się od 23. Ostrzeżenia, które można pominąć, nikt by nie czytał.',
    10: 'Klucz główny jest jeden i nigdy nie jest pusty, a UNIQUE możesz dać na e-mail i na login. Oba tworzą indeks, więc szybkość jest podobna. Oba działają na liczbach, tekstach i datach.',
    11: 'Jedno polecenie to wszystko albo nic. 9 łamie regułę, więc cofają się też 5 i 4, choć były dobre. Gdyby to były trzy osobne INSERT-y, zostałyby dwa wiersze.',
    12: 'Powtórzyła się cała para: uczeń i sprawdzian. INSERT nigdy nie podmienia starego wiersza ani nie pomija po cichu. Poprawę oceny zapisz przez UPDATE.',
    13: 'Powtarzają się pojedyncze wartości, ale żadna para: (Ala, 1), (Ala, 2), (Olek, 1). UNIQUE na dwóch kolumnach patrzy na nie razem. Dwie osobne reguły odrzuciłyby drugi wiersz.',
    14: 'CHECK może porównać dwie kolumny tego samego wiersza, a 10 maja nie jest przed 1 maja. Baza nie zgaduje, że daty zamieniono miejscami. Jednodniowy urlop wymagałby znaku <=.',
    15: 'Wartość liczy baza: najpierw 5 × 3 = 15, a po zmianie sztuk 5 × 4 = 20. Nikt nie musi pamiętać o jej poprawieniu. Dlatego suma nie rozjedzie się z danymi.',
    16: 'Kolumny stan nie podano, więc baza wpisała wartość domyślną. Gdyby w INSERT było (1, NULL), wyszłoby NULL. DEFAULT działa także przy ręcznym dodawaniu, bez pomocy aplikacji.',
    17: 'CASCADE usuwa także wiersze zależne, więc oba zadania zniknęły z projektem. Błąd byłby przy kluczu bez dopisku. Zanim użyjesz CASCADE, zapytaj, czy zadanie bez projektu ma sens.',
    18: 'Zadanie zostało, ale nie wskazuje już żadnego projektu. Wynik to jeden wiersz z pustą wartością, a nie pusta tabela. Informacja, z jakiego projektu było, przepadła.',
    19: 'Domyślna odmowa jest bezpieczna: nic się nie zmienia, ani projekt, ani zadanie. Najpierw zdecyduj, co z zadaniami: przenieść, usunąć czy zostawić bez projektu.',
    20: '„Ala” i „ala” to dla bazy dwa teksty, więc UNIQUE nie widzi powtórki. Ludzie jednak uznają to za ten sam login. Dodaj CHECK (login = LOWER(login)) i zamieniaj na małe litery w Javie.',
    21: 'Reguła musi być prawdą od pierwszej chwili, więc baza sprawdza też stare wiersze. Niczego nie poprawi ani nie usunie za Ciebie. Najpierw znajdź złe: WHERE NOT (cena > 0).',
    22: '5 - 7 = -2, a to łamie regułę, więc zostaje 5 sztuk. CHECK chroni także przy UPDATE, nawet gdy dwie osoby kupują naraz. Złap kod 23513 i pokaż „za mało sztuk”.',
    23: 'GENERATED ALWAYS znaczy: wartość zawsze liczy baza. Baza woli błąd niż ciche zignorowanie Twojej liczby. Podaj tylko cenę i sztuki, z listą kolumn w INSERT.',
    24: 'CHECK z IN dopuszcza tylko podane słowa, z dokładną wielkością liter, więc „Nowy” też by odpadło. Baza nie dobierze najbliższej wartości. To dobry strażnik przed literówkami w stanie.',
    25: 'Reguła zniknęła, więc 17 przeszło. DROP CONSTRAINT nie rusza danych, tylko przestaje pilnować. Ponowne założenie reguły już się nie uda, dopóki w tabeli jest 17.',
    26: 'Bezimienna dostaje coś w rodzaju CONSTRAINT_4, inne na każdej bazie, więc skrypt do jej usunięcia zadziała tylko u Ciebie. Na szybkość nazwa nie wpływa.',
    27: 'Import, skrypt, drugi program, ręczna poprawka: baza widzi je wszystkie, a formularz żadnego. HTTPS szyfruje drogę, ale nie sprawdza treści. Koszt jednego porównania jest pomijalny.',
    28: 'Formularz pomaga człowiekowi, baza chroni dane. Bez formularza ktoś wypełni dziesięć pól, wyśle i dopiero wtedy usłyszy „nie”. Komunikat bazy trzeba do tego przetłumaczyć na ludzki.',
    29: 'Obie mogły zobaczyć „wolny”, bo żadna jeszcze nie zapisała. Baza przyjmuje zapisy po kolei, więc drugi dostanie błąd 23505. Sprawdzenie w przeglądarce to tylko szybka podpowiedź.',
    30: 'CHECK widzi jeden wiersz, ten właśnie zapisywany. Pozostałe trzy warunki da się sprawdzić, patrząc tylko na niego. Do zliczania potrzebny jest inny układ albo kod w transakcji.',
    31: 'Trzy numery i zakaz powtórek dają najwyżej trzy wiersze na produkt. Sprytny układ zamienia zliczanie w dwie proste reguły. COUNT w CHECK jest niedozwolony, bo to pytanie o całą tabelę.',
    32: 'Wiersz był dobry w chwili zapisu, a jutro termin minie. Zmiana opisu starego zadania nagle się nie uda. „Dziś” sprawdzaj w Javie, a w bazie zostaw reguły, które nie zależą od dnia.',
    33: 'Imię i nazwisko nie są niepowtarzalne, a ludzi o tym samym jest w Polsce mnóstwo. E-mail albo numer klienta już są. UNIQUE stawiaj tam, gdzie powtórka naprawdę byłaby błędem.',
    34: 'Stary wiersz nadal trzyma adres, choć na liście go nie widać. Pomoże indeks częściowy: unikalny tylko dla nieusuniętych. W PostgreSQL: UNIQUE INDEX … WHERE usunieto IS NULL.',
    35: 'Pozycja bez koszyka nie ma sensu, jest jego częścią. Odmowa kazałaby najpierw ręcznie czyścić pozycje. SET NULL zostawiłby sieroty, których nikt nigdy nie zobaczy.',
    36: 'Faktury trzeba przechowywać przez lata, a CASCADE skasowałoby je w sekundę. Klient ma prawo do usunięcia danych, więc zacierasz imię i adres, a wiersz z numerem zostaje.',
    37: 'Zadanie wciąż trzeba zrobić, tylko brakuje mu opiekuna. CASCADE usunęłoby pracę razem z człowiekiem. Odmowa też bywa dobra, jeśli chcesz najpierw rozdać zadania.',
    38: 'Klient miał zamówienia, zamówienia pozycje, a pozycje zwroty: każdy poziom kasuje następny. Baza podała tylko „usunięto 1”. Przed DELETE policz SELECT-em, co pójdzie razem z wierszem.',
    39: 'Klient nie wie, co to constraint, a nazwy tabel to wskazówka dla włamywacza. Zostaw je w logach. Reguła zadziałała dobrze i jest potrzebna, więc jej nie usuwaj.',
    40: 'Kod mówi tylko „złamany CHECK”, a nazwa mówi który. Bez własnych nazw dostaniesz CONSTRAINT_4. W PostgreSQL nazwę da się też pobrać z PSQLException, bez szukania w tekście.',
    41: 'Wystarczy wpisywać cudze adresy i patrzeć na odpowiedź. W serwisie randkowym albo medycznym to już dużo. Takie serwisy piszą „wysłaliśmy wiadomość”, a szczegóły są w e-mailu.',
    42: 'Spring tłumaczy kody różnych baz na wspólne wyjątki, więc kod działa i na H2, i na PostgreSQL. Dla powtórki jest dokładniejszy DuplicateKeyException. Oba łapiesz w usłudze, a nie w kontrolerze.',
    43: 'Adnotacja sama niczego w tabeli nie zmienia, to tylko wskazówka przy tworzeniu schematu. Jeśli tabelę tworzy Flyway, NOT NULL musi być w skrypcie. Inaczej masz regułę tylko w kodzie.',
    44: 'Adnotacja działa w Twoim programie, a INSERT z DBeaver przez niego nie przechodzi. Spacje i pustkę w formularzu wykryje bez kłopotu. Regułę dla wszystkich daje dopiero baza.',
    45: 'Sprawdzenie milionów starych wierszy trwa, a w tym czasie nikt nie zapisze. NOT VALID odkłada je na później. Potem uruchamiasz VALIDATE CONSTRAINT, które nie zatrzymuje zapisu.',
    46: 'Gdyby reguła była pierwsza, stara wersja programu zaczęłaby dostawać błędy przy zapisie. Gdyby pierwsze było czyszczenie, kod dalej by brudził. Kolejność: przestań psuć, posprzątaj, zabroń.',
    47: 'Pierwszy nie ma jeszcze na kogo wskazać, więc zaczyna pusty i dostaje numer na końcu. Kolumna musi pozwalać na NULL. PostgreSQL umie też odłożyć sprawdzenie do COMMIT: DEFERRABLE INITIALLY DEFERRED.',
    48: 'Po pierwszym UPDATE oba zdjęcia mają pozycję 2 i reguła protestuje, choć za chwilę byłoby dobrze. Pomaga pozycja tymczasowa, np. -1, albo reguła odkładana do COMMIT.',
    49: 'Baza musi szybko sprawdzić powtórkę, więc zakłada indeks, a SELECT korzysta z niego przy okazji. Drugi, ręcznie dodany na tym samym jest zbędny i tylko spowalnia zapis.',
    50: 'To jedno porównanie w pamięci na wierszu, który i tak jest zapisywany. Klucz obcy i UNIQUE muszą zajrzeć do indeksu, więc kosztują więcej, ale też niewiele. Odczytu to nie dotyczy.',
    51: 'Każdy wiersz osobno sprawdza indeksy, a założenie reguły na końcu robi to raz, dla wszystkich. Przy okazji wykryje błędy. Rób tak tylko wtedy, gdy nikt inny w tym czasie nie pisze.',
    52: 'Skrypt przechodzi bez błędu, a zły wiersz i tak wejdzie, więc myślisz, że jesteś chroniony. CHECK działa od wersji 8.0.16. Zawsze przetestuj regułę złym wierszem.',
    53: 'Domyślnie są zapisane w schemacie, ale nikt ich nie sprawdza, dla zgodności ze starymi programami. Ustawienie trzeba włączyć przy każdym połączeniu, a nie raz na zawsze.',
    54: 'Dopiero odrzucony zapis to dowód. Reguła mogła trafić na inną kolumnę albo mieć > zamiast >=. Brak błędów może też znaczyć, że nikt jeszcze nie wpisał złej wartości.',
    55: 'Brak wskazanego wiersza: H2 daje 23506, a PostgreSQL 23503, więc kod z jednym numerem działa tylko w testach. Testcontainers uruchomi w teście prawdziwą bazę. Reguła i test są dobre.',
    56: 'Definiujesz raz, np. typ email ze sprawdzeniem znaku @, i używasz go w trzech tabelach. Zmiana reguły to jedno miejsce zamiast trzech takich samych CHECK.',
    57: 'Zbyt ostre wyrażenie odrzuci prawdziwe adresy, np. z plusem. Żadne nie powie też, czy skrzynka istnieje. Pewność daje dopiero kliknięty link w wiadomości.',
    58: 'CHECK widzi tylko nowy wiersz, a trigger dostaje oba. Przykład: cena nie może spaść o więcej niż połowę. Triggery działają w ukryciu, więc trudniej znaleźć przyczynę problemu. Używaj rzadko.',
    59: 'Obie strony muszą być naraz prawdą albo naraz fałszem: wysłane i jest paczka, niewysłane i jej nie ma. Samo NOT NULL zablokowałoby nowe zamówienia, które paczki jeszcze nie mają.',
    60: 'Baza sprawdza stan i zmienia go w jednym kroku, więc nikt się nie wciśnie. Zero zmienionych wierszy znaczy: ktoś był szybszy albo stan się nie zgadza. CHECK starej wartości nie zna.',
    61: 'CHECK odrzuca tylko pewne „nie”, a NULL > 0 to „nie wiadomo”, więc by go wpuścił. DEFAULT 0 dopiero złamałby regułę. Para NOT NULL i CHECK to najczęstszy dobry zestaw.',
    62: 'Zmiana CHECK to migracja i wdrożenie, co miesiąc od nowa. W tabeli ustawień wystarczy zmienić jedną liczbę. Baza niech pilnuje tego, co stałe: rabat od 0 do 100.',
    63: 'Bez blokady dwie prośby naraz zobaczą po 4 i zrobi się 6. SELECT … FOR UPDATE na kliencie ustawia je w kolejce. CHECK nie policzy innych wierszy, a UNIQUE zna tylko „jeden albo wiele”.',
    64: 'To spis wszystkich reguł z nazwą tabeli i rodzajem, który baza prowadzi sama. Numer 4 nie oznacza czwartej kolumny. A potem nadaj regule nazwę, by następnym razem nie szukać.',
    65: 'To prawda zawsze i dla każdego programu: nie da się mieć minus dwóch par butów. Hasła i tak nie ma w bazie, jest tylko skrót. Promocja zmieni się za tydzień, więc jej miejsce jest w kodzie.',
    66: 'Klucz obcy mówi właśnie, że dane testowe są niepełne: zamówienie bez klienta. Pomocnicza metoda dodająca klienta rozwiązuje kłopot. Bez kluczy test sprawdzałby sytuację, która nie istnieje.',
    67: 'Dwie pierwsze cyfry to grupa: 23 złamana reguła, 08 połączenie, 42 składnia i nazwy. Reszta mówi dokładniej, np. 23505 to powtórka. W Javie odczytasz to przez getSQLState().',
    68: 'PostgreSQL oznacza całą transakcję jako zepsutą i odpowiada: current transaction is aborted. H2 pozwala działać dalej, więc test tego nie pokaże. Pomaga też SAVEPOINT przed ryzykownym poleceniem.',
    69: 'Zwraca 0 zmienionych wierszy, więc wiesz, czy coś doszło, i transakcja nie jest zepsuta. DO UPDATE pozwala od razu poprawić istniejący. Bloku catch w zwykłym SQL nie ma.',
    70: 'Reguła często pokazuje prawdziwy błąd w programie, np. ujemną cenę po rabacie. Usunięcie jej sprawi, że złe dane wejdą po cichu. Dopiero gdy sama reguła jest za ostra, zmień ją.',
    71: 'Numer 1 jest w każdej klasie, ale w jednej klasie tylko raz, więc pilnujesz pary. UNIQUE (klasa_id) pozwoliłoby na jednego ucznia w klasie. PRIMARY KEY (numer) na jeden numer w całej szkole.',
    72: 'Reguła jest ta sama, bo para to para. Indeks (a, b) pomaga, gdy szukasz po a albo po obu, jak książka telefoniczna ułożona według nazwisk. Szukając tylko po b, przydałaby się odwrotna.',
    73: 'Baza musi wiedzieć, na który jeden wiersz wskazujesz, a dopiero UNIQUE to obiecuje. Zmiana e-maila będzie kłopotem, bo zmienia się klucz we wszystkich tabelach. Lepiej wskazywać id.',
    74: 'Zmieniasz numer klienta z 1 na 5, a baza poprawia go w zamówieniach. Przy sztucznym id prawie nigdy nie jest potrzebne, bo id się nie zmienia. Z ON DELETE nie ma to nic wspólnego.',
    75: 'Klucz obcy musi mieć na co wskazać już w chwili tworzenia. Przy usuwaniu odwrotnie. Zamknięte koło rozwiążesz przez ALTER TABLE: najpierw obie tabele, potem drugi klucz.',
    76: 'SELECT ich nie sprawdza, więc kosztują tylko zapis i to niewiele. Limitu pięciu nie ma. Liczy się, czy każda opisuje coś, co jest prawdą zawsze, a nie chwilową modę.',
    77: 'Bazy nie pilnują się nawzajem, bo żadna nie widzi wierszy drugiej. Musisz założyć, że klient może zniknąć, i wiedzieć, co wtedy pokazać. To jeden z kosztów mikroserwisów.',
    78: 'Pomyłki siedzą na granicy, np. przy > zamiast >=, i 30 lat ich nie wykryje. NULL sprawdzi, czy pamiętano o NOT NULL. Danych klientów do testów nie bierz.',
    79: 'Znak > nie obejmuje samej granicy, więc 18 odpada, a 19 przechodzi. Poprawnie: >= 18. Test z wartością graniczną pokazałby to od razu, a test z 25 latami nigdy.',
    80: 'Wynik zależałby od wierszy, które mogą się zmienić bez ruszania tego, więc reguła przestałaby być prawdą. Do innej tabeli służy klucz obcy, trigger albo kod w transakcji.',
    81: 'UNIQUE porównuje tylko równość, a 10–12 i 11–13 nie są równe, choć się nakładają. EXCLUDE sprawdza przedziały. To jedyna reguła, która naprawdę ochroni kalendarz przed dwiema osobami naraz.',
    82: 'Indeks obejmuje tylko aktywne, więc zakończonych może być dowolnie wiele. Zwykłe UNIQUE zabroniłoby też drugiego zakończonego. CHECK nie zna innych projektów tej osoby.',
    83: 'Dwie kolumny mówią o tym samym, a ktoś zmieni jedną i zapomni o drugiej. Zapisz tylko datę, bo pusta znaczy „nieopłacone”, albo powiąż obie kolumny w CHECK.',
    84: 'Metoda zamienia każdy kłopot w jedną odpowiedź, więc przy zerwanym połączeniu klient będzie zmieniał login bez końca. Sprawdzaj kod 23505, a resztę rzuć dalej, żeby trafiła do logów.',
    85: 'Jedno polecenie, jedna decyzja bazy i nie ma chwili, w której ktoś się wciśnie. SELECT wcześniej może tylko dać szybszą podpowiedź w formularzu. Drugi wątek niczego nie rozstrzyga.',
    86: 'Reguła nie wykryje, że zapisujesz poprawną, ale nie tę cenę, ani że mail nie wyszedł. Test sprawdza działanie, baza dane. Jedno nie zastępuje drugiego, tak jak plakat i bramka.',
    87: 'Każda baza, także testowa i u kolegi, dostanie dokładnie to samo i w tej samej kolejności. Reguła dodana ręcznie w DBeaver istnieje tylko na jednym komputerze.',
    88: 'Domyślne NO ACTION działa prawie tak samo, tylko w PostgreSQL można jego sprawdzenie odłożyć do końca transakcji. RESTRICT wpisany wprost pokazuje, że odmowa to świadoma decyzja.',
    89: 'Komunikat mówi, co się stało i co zrobić dalej, a człowiek może to zrobić sam. Liczbę produktów weźmiesz z COUNT. Kod 23503 zostaw w logach, bo klientowi nic nie mówi.',
    90: 'Sposób dodawania nie ma znaczenia, liczy się każdy zapisywany wiersz. Jeden zły cofnie cały milion. Najpierw sprawdź dane SELECT-em z odwróconym warunkiem i wynik powinien być pusty.',
    91: 'Dodaj przykład dwóch równoczesnych rejestracji: Java w obu widzi „wolny”, a baza jedną odrzuca. Java daje szybki, ludzki komunikat. Potrzebne są więc obie, każda z innego powodu.',
    92: 'Przykłady: pozycje koszyka mogą zniknąć razem z koszykiem, faktury nie. Wspomnij o SET NULL dla recenzji bez autora. Powiedz też, że domyślnie baza odmawia.',
    93: 'Dopóki powtórki są, baza odmówi. Znajdziesz je przez GROUP BY … HAVING COUNT(*) > 1. Zanim usuniesz drugie konto, przepnij jego zamówienia na pierwsze, inaczej klient straci historię.',
    94: 'CHECK widzi tylko zapisywany wiersz, dlatego nie policzy pozostałych ani nie znajdzie powtórki. Pozostałe trzy zdania są prawdziwe: DEFAULT podpowiada wartość, ale niczego nie broni.',
    95: 'Dobry typ, zakaz braku i zakaz bzdur. DECIMAL(10,2) bez dopisków przyjmie -5 i pustkę, a DOUBLE zgubi grosze. Produkt za darmo jest dozwolony? Wtedy >= 0.',
    96: 'Kod pewnie sprawdza adres przed zapisem, ale przy dwóch kliknięciach naraz to za mało. Sprawdź też różnice w wielkości liter i spacje, bo wtedy UNIQUE istnieje, a teksty są różne.',
    97: 'Tylko ta reguła usuwa wiersze z innej tabeli bez osobnego polecenia. Zmień ją na odmowę, a dane odzyskaj z kopii. Potem przejrzyj pozostałe klucze, bo zwykle nie jest to jedyne miejsce.',
    98: 'Gdyby kod dalej psuł dane, poprawiałoby się je w kółko, a reguła założona za wcześnie i tak nie przejdzie. To ta sama zasada co przy cieknącym kranie: najpierw zakręć, potem wycieraj.',
    99: 'Mówi, co to za rodzaj (uq), jaka tabela i jaka kolumna, więc z logu od razu wiadomo, co się stało. CONSTRAINT_4 nadała baza i na innym serwerze będzie to inny numer.',
    100: 'Program się zmienia, dochodzą kolejne, a dane i ich reguły zostają na lata. Koszt przy zapisie jest mały. CASCADE stosuj tylko tam, gdzie część nie ma sensu bez całości.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: osiem zapisów, jedna bramka', t: 'Tabela ma pięć reguł. Próbujemy ją zepsuć na różne sposoby i patrzymy, co odpowie.\n\n1. **Poprawny wiersz** wchodzi, a stan ustawia się sam dzięki `DEFAULT`.\n2. **Każda złamana reguła ma swój kod.** Po nim, a nie po tekście, program rozpozna przyczynę.\n3. **Wiek `NULL`** przechodzi przez `CHECK`. Odpowiedź „nie wiadomo” nie jest odpowiedzią „nie”. Jeśli wiek ma być wymagany, dopisz `NOT NULL`.\n4. **Trzy wiersze naraz, jeden zły.** Nie wchodzi żaden. Na końcu w tabeli są tylko dwa: pierwszy i ten bez wieku.\n5. **Usunięcie miasta**, na które ktoś wskazuje, baza też zatrzymuje. Klucz obcy działa w obie strony.', k: String.raw`import java.sql.*;

static String sprobuj(Statement s, String sql) {
    try {
        return "wiersze: " + s.executeUpdate(sql);
    } catch (SQLException e) {
        return "odmowa " + e.getSQLState();
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:reguly"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE miasta (id INT PRIMARY KEY)");
    s.execute("INSERT INTO miasta VALUES (1)");
    s.execute("""
            CREATE TABLE klienci (
                email  VARCHAR(50) NOT NULL,
                wiek   INT,
                miasto INT REFERENCES miasta (id),
                stan   VARCHAR(10) DEFAULT 'nowy' NOT NULL,
                CONSTRAINT uq_klienci_email UNIQUE (email),
                CONSTRAINT ck_klienci_wiek  CHECK (wiek >= 18))""");
    String poczatek = "INSERT INTO klienci (email, wiek, miasto) VALUES ";
    System.out.println("poprawny:      " + sprobuj(s, poczatek + "('ala@x.pl', 30, 1)"));
    System.out.println("bez e-maila:   " + sprobuj(s, poczatek + "(NULL, 30, 1)"));
    System.out.println("ten sam:       " + sprobuj(s, poczatek + "('ala@x.pl', 40, 1)"));
    System.out.println("wiek -3:       " + sprobuj(s, poczatek + "('b@x.pl', -3, 1)"));
    System.out.println("wiek nieznany: " + sprobuj(s, poczatek + "('c@x.pl', NULL, 1)"));
    System.out.println("miasto 99:     " + sprobuj(s, poczatek + "('d@x.pl', 30, 99)"));
    System.out.println("trzy, 1 zły:   " + sprobuj(s, poczatek + "('e@x.pl', 20, 1), ('f@x.pl', 5, 1), ('g@x.pl', 20, 1)"));
    System.out.println("usuń miasto:   " + sprobuj(s, "DELETE FROM miasta WHERE id = 1"));
    try (ResultSet r = s.executeQuery("SELECT email, stan FROM klienci ORDER BY email")) {
        while (r.next()) System.out.println("w tabeli: " + r.getString(1) + ", " + r.getString(2));
    }
}
// poprawny:      wiersze: 1
// bez e-maila:   odmowa 23502
// ten sam:       odmowa 23505
// wiek -3:       odmowa 23513
// wiek nieznany: wiersze: 1
// miasto 99:     odmowa 23506
// trzy, 1 zły:   odmowa 23513
// usuń miasto:   odmowa 23503
// w tabeli: ala@x.pl, nowy
// w tabeli: c@x.pl, nowy`,
    grafika: { plik: 't-usuwanie', svg: ['tabele', { title: 'Co po usunięciu klienta', alt: 'Tabela trzech ustawień klucza obcego. Domyślnie baza odmawia usunięcia klienta z zamówieniami. CASCADE usuwa klienta i jego wiersze zależne. SET NULL usuwa klienta, a zależne wiersze zostawia bez wskazania.', note: 'Domyślna odmowa zmusza do decyzji i często jest najlepsza.', tables: [{ name: 'DELETE FROM klienci WHERE id = 1', cols: ['ustawienie', 'klient', 'zależne wiersze', 'dobre dla'], rows: [['domyślne', 'zostaje, błąd', 'zostają', 'zamówienia, faktury'], ['CASCADE', 'znika', 'znikają', 'pozycje koszyka'], ['SET NULL', 'znika', 'zostają bez numeru', 'recenzje']], cell: { '0,1': 'ok', '0,2': 'ok', '1,1': 'no', '1,2': 'no', '2,1': 'no', '2,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: dziesięciu chętnych na jeden login', t: 'Dziesięć osób w tej samej chwili zakłada konto „ala”. Robimy to dwa razy: raz ze sprawdzeniem w Javie, raz z regułą w bazie.\n\n1. **Bramka** wypuszcza wszystkich równocześnie. W złej wersji czekają na siebie po sprawdzeniu, czyli w najgorszym możliwym momencie.\n2. **Zła wersja**: każdy pyta „czy login jest wolny?” i każdy słyszy „tak”. Powstaje dziesięć kont.\n3. **Dobra wersja** nie pyta, tylko zapisuje. Baza wpuszcza jednego, a dziewięciu odmawia kodem 23505.\n4. **Każdy ma własne połączenie**, tak jak w prawdziwej aplikacji.\n5. **Inny błąd** leci dalej. Awaria bazy nie może wyglądać jak zajęty login.\n\nTen sam wzór stosujesz do numerów faktur, zapisów na kurs i kodów rabatowych.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:konta;DB_CLOSE_DELAY=-1";
static final CyclicBarrier BRAMKA = new CyclicBarrier(10);

static void wstaw(Connection c, String tabela, String login) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("INSERT INTO " + tabela + " VALUES (?)")) {
        p.setString(1, login);
        p.executeUpdate();
    }
}

static int ile(Connection c, String tabela, String login) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("SELECT COUNT(*) FROM " + tabela + " WHERE login = ?")) {
        p.setString(1, login);
        try (ResultSet r = p.executeQuery()) {
            r.next();
            return r.getInt(1);
        }
    }
}

static boolean najpierwSprawdz(String login) throws Exception {
    try (Connection c = DriverManager.getConnection(ADRES)) {
        boolean wolny = ile(c, "bez_reguly", login) == 0;
        BRAMKA.await(20, TimeUnit.SECONDS);                 // wszyscy już sprawdzili
        if (wolny) wstaw(c, "bez_reguly", login);
        return wolny;
    }
}

static boolean odRazuZapisz(String login) throws Exception {
    try (Connection c = DriverManager.getConnection(ADRES)) {
        BRAMKA.await(20, TimeUnit.SECONDS);
        wstaw(c, "z_regula", login);
        return true;
    } catch (SQLException e) {
        if ("23505".equals(e.getSQLState())) return false;  // ktoś był szybszy
        throw e;
    }
}

static long udane(Callable<Boolean> proba) throws Exception {
    try (ExecutorService pula = Executors.newFixedThreadPool(10)) {
        long razem = 0;
        for (Future<Boolean> f : pula.invokeAll(Collections.nCopies(10, proba))) if (f.get()) razem++;
        return razem;
    }
}

try (Connection c = DriverManager.getConnection(ADRES); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE bez_reguly (login VARCHAR(20))");
    s.execute("CREATE TABLE z_regula (login VARCHAR(20), CONSTRAINT uq_login UNIQUE (login))");
    System.out.println("sprawdź i zapisz: udało się " + udane(() -> najpierwSprawdz("ala"))
            + ", w tabeli " + ile(c, "bez_reguly", "ala"));
    System.out.println("reguła w bazie:   udało się " + udane(() -> odRazuZapisz("ala"))
            + ", w tabeli " + ile(c, "z_regula", "ala"));
}
// sprawdź i zapisz: udało się 10, w tabeli 10
// reguła w bazie:   udało się 1, w tabeli 1` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **23505.** Wartość już jest. Przy imporcie szukaj dwóch takich samych wierszy w samym pliku.\n- **23502.** Brakuje wymaganej wartości. Często to pole formularza o innej nazwie.\n- **23503 lub 23506.** Wskazany wiersz nie istnieje albo zapisujesz w złej kolejności: najpierw klient, potem zamówienie.\n- **23513.** Wartość poza zakresem.\n- **Migracja dodająca regułę nie przechodzi.** Stare dane już ją łamią. Najpierw znajdź je przez `SELECT`.\n- **Dwa takie same konta mimo sprawdzenia w kodzie.** Zabrakło `UNIQUE`.\n- **Usunięto klienta i zniknęły faktury.** Gdzieś jest `CASCADE`.\n- **Nie wiadomo, którą regułę złamano.** Nie ma własnej nazwy.' },
];
