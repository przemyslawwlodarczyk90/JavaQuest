// 12/29 Hibernate Envers: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient pyta: „Wczoraj kubek kosztował 10 zł, a dziś 30. Kto to zmienił?”. W bazie jest tylko 30. Jedna adnotacja sprawi, że aplikacja zapamięta **każdą** wcześniejszą wersję.\n\nPo tej lekcji będziesz umieć:\n\n- włączyć historię dla encji i pominąć zbędne pola,\n- odczytać stan z wybranej chwili,\n- dopisać, kto zrobił zmianę,\n- wskazać zmiany, których Envers nie zobaczy.' },
    2: { t: '**Envers** to dodatek do Hibernate. Przy każdej zmianie encji dopisuje jej kopię do **drugiej tabeli**, np. `Product_AUD`.\n\nTo nie to samo co `@Version`. Wersja to jeden licznik, a tutaj masz całą historię wartości. Licznik powie „zmieniono 7 razy”, a historia pokaże wszystkie siedem cen wraz z datami.\n\nZapis odbywa się w tej samej transakcji. Zmiana i jej ślad powstają więc razem albo wcale.' },
    3: { t: 'Pomyśl o dokumencie w chmurze z przyciskiem **„historia wersji”**. Możesz zobaczyć, jak wyglądał we wtorek, i porównać go z dzisiejszym.\n\nEnvers daje taki przycisk wierszom w bazie. Historia działa jednak tylko dla zmian zrobionych w edytorze. Gdy ktoś podmieni plik na dysku, przycisk o tym nie wie.' },
    4: { t: 'Zwykła tabela zna tylko dziś. `_AUD` zna wszystko: ma te same pola, a do tego numer rewizji i rodzaj zmiany. Zapisuje cały stan wiersza, a nie samą różnicę, dlatego szerokie encje rosną szybko:' },
    5: { t: 'Dodaj bibliotekę `hibernate-envers`, a nad encją `@Audited`. Reszta dzieje się sama. Licznik wyświetleń pomijamy, bo zmienia się ciągle i nikt nie zapyta o jego dawną wartość:' },
    6: { t: '**Rewizja** to numer jednej transakcji ze zmianami. Pytasz o listę numerów, a potem o stan przy wybranym. Numery są wspólne dla całej bazy, więc jeden produkt może mieć np. 3, 17 i 250. Pytanie o rewizję 100 zwróci stan z 17:' },
    7: { t: '- Przy **commit**, jedna na całą transakcję, nawet gdy zmienisz 5 encji.\n- Zapisuje stan **końcowy**. Zmiany po drodze w tej samej transakcji znikają.\n- Rollback? Nie ma rewizji.\n- Nic się nie zmieniło albo zmieniło się tylko pole `@NotAudited`? Też nie ma.\n\nDlatego test z `@Transactional`, który na końcu się wycofuje, nie zobaczy żadnej rewizji. Trzeba w nim zatwierdzić transakcję.' },
    8: { t: 'Domyślnie Envers zna numer i czas. Osobę dopisujesz sam, we własnej encji rewizji. W Springu weźmiesz ją z `SecurityContextHolder`. Zadania w tle nie mają zalogowanego użytkownika, więc wpisz np. „system”. Wspólne konto „admin” dla całej firmy psuje wszystko: historia nie powie wtedy, kto naprawdę zmienił dane:' },
    9: { t: 'Banki, medycyna, panele administracyjne, ceny w sklepie. Wszędzie, gdzie ktoś zapyta: **kto, kiedy i co zmienił**.\n\nSpring Data ma na to `RevisionRepository` z metodą `findRevisions(id)`. Użytkownikowi pokaż prostą listę: data, osoba, pole, było i jest. Pamiętaj o uprawnieniach, bo stare wartości to też dane.' },
    10: { t: '- `update` w HQL, czysty SQL i zmiany w psql **nie trafiają** do historii.\n- Encja z `@Audited` wskazuje encję bez niej? Aplikacja **nie wystartuje**.\n- Zmiana pozycji zamówienia nie tworzy rewizji zamówienia.\n- Dane sprzed włączenia Envers nie mają historii.\n- Tabela `_AUD` tylko rośnie. Zaplanuj, co usuwać.\n- Nowa kolumna w `Product` musi trafić też do `Product_AUD`. Inaczej zapis produktu się nie uda, a błąd cofnie całą transakcję.' },
    11: { t: 'Przy starcie dostaniesz wyjątek „An audited relation … to a not audited entity”. Envers nie zgaduje, czy historia książki jest ci potrzebna, tylko każe zdecydować:' },
    12: { t: 'Oznacz też `Book`. Albo powiedz wprost, że jego historia cię nie obchodzi. Wtedy ze starego wypożyczenia zobaczysz **dzisiejszy** tytuł. To dobry wybór dla słowników, np. krajów i walut:' },
    13: { t: '**Tak**: ceny, uprawnienia, umowy, dane medyczne.\n\n**Nie**: liczniki, sesje, logi. Każda zmiana to dodatkowe INSERT, więc zapis zwalnia, a miejsce znika.\n\nPotrzebujesz tylko „kto i kiedy ostatnio”? Wystarczą zwykłe pola `updatedAt` i `updatedBy` w samej encji. Zmiany spoza aplikacji złapie za to tylko trigger w bazie.' },
    15: { t: '- `@Audited` daje pełną historię bez pisania kodu.\n- Envers widzi tylko zmiany zrobione **przez encje**.\n- Jedna transakcja to jedna rewizja ze stanem końcowym.\n- Zapisuj, kto zrobił zmianę, a w razie potrzeby także powód.\n- Pamiętaj o `_AUD` w migracjach i przy usuwaniu danych osobowych.' },
  },
  o: {
    1: { A: 'Wykrywanie konfliktów przy zapisie', C: 'Zapis każdego odczytu encji', D: 'Kopię zapasową tabeli' },
    2: { A: 'Product_LOG', B: 'Product_HISTORY', C: 'REVINFO' },
    3: { B: 'Numerem jednej zmiany pola', C: 'Numerem wersji encji z @Version', D: 'Kopią całej tabeli' },
    4: { A: '[1]', B: '[0, 1]', D: '[1, 2, 3]' },
    8: { A: 'W Product_AUD', B: 'W REVINFO', D: 'W Product_AUD, po restarcie aplikacji' },
    9: { A: 'Nowa cena', C: 'Rewizja z ceną sprzed zmiany', D: 'Rewizja z REVTYPE = 2' },
    11: { B: 'Relacja w historii będzie null', C: 'Historia pokaże dzisiejsze dane', D: 'Druga encja też dostanie historię' },
    12: { A: 'Tytuł z dnia wypożyczenia', B: 'null', D: 'Wyjątek o braku historii' },
    13: { A: 'Gdy druga strona zmienia się codziennie', C: 'Gdy druga strona to cennik', D: 'Gdy druga strona to umowa' },
    14: { A: 'Drugą zmianę wiersza', B: 'Zmianę dwóch pól', C: 'Zmianę zrobioną w drugiej transakcji' },
    15: { B: 'Pełne dane sprzed usunięcia', C: 'Nic, historia też znika', D: 'Tylko pola, które się zmieniły' },
    16: { A: 'Produkt z ceną 10', B: 'Produkt z pustymi polami', D: 'Wyjątek: brak rewizji' },
    17: { A: 'Tak, razem z wierszem', C: 'Tak, jeśli relacja ma cascade', D: 'Zostaje tylko ostatnia wersja' },
    18: { A: 'Pole updatedBy z @Version', B: '@Audited(who = true)', C: 'Trigger na tabeli Product_AUD' },
    19: { B: 'Z EntityManager', C: 'Z encji Product', D: 'Z nazwy użytkownika bazy' },
    20: { A: 'Envers działa tylko w wątku żądania', B: 'Listener uruchamia się po commit', D: 'Zadanie nie ma transakcji' },
    21: { A: 'Zamówienie', C: 'Pozycja i zamówienie', D: 'Nikt, bo to relacja' },
    22: { A: 'Tylko pozycja', B: 'Tylko zamówienie', C: 'Nikt, dopóki zamówienie się nie zmieni' },
    23: { B: 'Envers odtworzy je z tabeli', C: 'Envers odtworzy je z logów', D: 'Pojawią się przy pierwszej zmianie' },
    24: { A: 'Dodanie i zmiana', B: 'Nic, brakuje rewizji dodania', D: 'Zmiana ze starą i nową wartością' },
    25: { A: 'Hibernate utworzy ją przy starcie', C: 'Envers utworzy ją przy pierwszej zmianie', D: 'Nie jest potrzebna, wystarczy REVINFO' },
    26: { A: 'Nic, Envers sam ją doda', B: 'Dodać @Audited nad nowym polem', C: 'Usunąć starą historię' },
    27: { B: 'Envers nie zapisuje pól wymaganych', C: 'null przyspiesza dopisywanie', D: 'Baza zabrania not null w kopiach' },
    28: { A: '1', B: '2', D: '4' },
    29: { A: '200', C: '300', D: '101' },
    30: { A: 'Dodam @Version do licznika', B: 'Włączę wysyłanie paczkami', C: 'Będę kasować historię raz w tygodniu' },
    31: { B: '144 000', C: '86 400', D: '60 000' },
    32: { A: 'Envers z @NotAudited na reszcie', B: '@Version', D: 'Trigger i tabela _AUD' },
    33: { A: 'Envers wykrywa konflikty, @Version zapisuje daty', C: 'Envers zastępuje @Version', D: 'Niczym, oba liczą zmiany' },
    34: { A: 'Tak, ma wszystkie wersje', B: 'Tak, jeśli wszystkie encje mają @Audited', C: 'Tak, razem z REVINFO' },
    35: { B: 'O tabelach łączących', C: 'O numerach rewizji w REVINFO', D: 'O kolumnie version' },
    36: { A: 'Dodam withModifiedFlag', B: 'Nic, tabela _AUD jest ukryta', D: 'Zostawię tylko ostatnią rewizję' },
    37: { A: 'Każdy, kto może zmieniać Product', C: 'Autor zmiany', D: 'Programista przy poprawianiu błędów' },
    38: { A: 'Usunąć REVINFO', B: 'Dodać indeks na REV', C: 'Zapisywać co drugą zmianę' },
    39: { B: 'getRevisions i ostatni numer', C: 'session.find z datą', D: 'getRevisionDate(1), a potem find' },
    40: { A: 'Zwróci null', B: 'Zwróci 0', D: 'Zwróci pierwszą rewizję' },
    41: { A: 'null', C: 'Wyjątek o braku rewizji', D: '[0]' },
    42: { A: 'Produkt nr 5', B: 'Tylko produkty zmienione w rewizji 5', C: 'Pięć ostatnich wersji produktu' },
    44: { A: 'Nic, find czyta z pamięci sesji', B: 'find zmieni dzisiejsze dane', D: 'find działa tylko dla ostatniej rewizji' },
    45: { A: 'REVTYPE = 1 w warunku', C: '@NotAudited na pozostałych polach', D: 'forEntitiesAtRevision' },
    46: { A: '1', B: '20', C: '0' },
    47: { B: 'Zniknie ostatnia rewizja', C: 'Nic, taka wartość już jest', D: 'Zmieni się ostatnia rewizja' },
    48: { A: 'Zmieni się wiersz w _AUD', B: 'Zmieni się aktualny produkt', D: 'Powstanie nowa rewizja' },
    49: { A: 'Zgłosi wyjątek o odłączonej encji', C: 'Doda drugi produkt', D: 'Nie zapisze rewizji' },
    50: { A: 'Ten sam', B: 'Numer ostatniej rewizji', C: 'Pierwszy wolny' },
    51: { B: 'Usunięcie (REVTYPE 2)', C: 'Nic, to nie jest DELETE', D: 'Usunięcie i zmiana' },
    52: { A: 'Zapis działa, ale bez historii', B: 'Historia powstaje jak zwykle', D: 'Zapis czeka na flush' },
    53: { A: 'Envers i większą pulę połączeń', C: 'Envers z @NotAudited na kluczu', D: 'Osobną transakcję na każdy produkt' },
    54: { A: 'Envers, bo widzi też zmiany z psql', B: 'Trigger, bo zna użytkownika aplikacji', C: 'To samo, różni je tylko składnia' },
    55: { B: 'Tak, od 1 dla każdej encji', C: 'Tak, od 1 dla każdego wiersza', D: 'Nie, to numer z klucza encji' },
    56: { A: 'null', B: 'Wyjątek o braku rewizji', D: 'Stan z rewizji 250' },
    57: { A: 'Nic, każda ma osobną historię', C: 'Ten sam REVTYPE', D: 'Klucz obcy między tabelami _AUD' },
    58: { A: 'Sprawdza reguły Bean Validation', B: 'Usuwa rewizje po terminie ważności', C: 'Zapisuje tylko zmienione pola' },
    59: { B: 'Indeks na REVTYPE', C: 'Rozmiar puli połączeń', D: 'Czy encja ma @Version' },
    60: { A: 'Administrator systemu', B: 'Audytor', D: 'Osoba odpowiedzialna za dane' },
    61: { A: 'Zapis użytkownika w rewizji', C: 'Automatyczne tworzenie _AUD', D: 'Historię bez @Audited' },
    62: { A: 'H2 nie obsługuje Envers', B: 'Brakuje flush przed pytaniem', C: 'Test nie ma zalogowanego użytkownika' },
    63: { B: 'Dodanie i usunięcie', C: 'Samo dodanie', D: 'Samo usunięcie' },
    64: { A: 'Dodanie z ceną 1 i zmiana na 2', B: 'Sama zmiana na 2', D: 'Dodanie z ceną 1' },
    65: { A: 'Tak, jeśli po każdym kroku jest flush', C: 'Tak, z withModifiedFlag', D: 'Tak, z ValidityAuditStrategy' },
    66: { A: 'withModifiedFlag', B: 'Komentarz w SQL', C: 'Drugą tabelę _AUD' },
    67: { B: 'Tak, z REVTYPE = 3', C: 'Tak, jeśli jest w transakcji', D: 'Tak, ale tylko find' },
    68: { A: 'Zawsze dziedziczy historię', B: 'Aplikacja nie wystartuje', D: 'Nie może mieć historii' },
    69: { A: 'Nic, pola dziedziczą adnotację', C: 'Powtórzyć pola w encji', D: 'Zmienić klasę bazową na encję' },
    70: { A: 'Jedno złączenie z _AUD', B: 'Dodatkowy SELECT', C: 'Dwa razy dłuższy odczyt' },
    71: { B: 'Nie, śledzi się całą encję', C: 'Tak, ale reszta trafi jako null', D: 'Tak, przez REVTYPE' },
    72: { A: 'Envers zmieni ją sam', B: 'Stare rewizje znikną', D: 'Nic, _AUD trzyma numery kolumn' },
    73: { A: 'id', C: 'REV', D: 'id i REVTYPE' },
    74: { A: 'getRevisions i find w pętli', B: 'Pobrać całość i posortować w Javie', C: 'forEntitiesAtRevision dla 10 rewizji' },
    75: { B: 'Po 32 767 transakcjach', C: 'Po 2 miliardach produktów', D: 'Nigdy, numery się powtarzają' },
    76: { A: 'Data rewizji', B: 'Numer produktu', D: 'Kolejność wierszy bez order by' },
    77: { A: 'Nie, historia ma osobną transakcję', C: 'Nie, błąd trafi tylko do logu', D: 'Tak, ale tylko przy usuwaniu' },
    78: { A: 'Logi aplikacji', B: 'Logi SQL z parametrami', C: 'Statystyki Hibernate' },
    79: { B: 'W kolumnach Product_AUD', C: 'W REVINFO', D: 'Nie ma jej, listy są pomijane' },
    80: { A: 'Kto i jaka była wersja encji', B: 'Tylko czas i REVTYPE', D: 'Treść wykonanego SQL' },
    81: { A: 'Tyle samo, wartości są zapisane', C: 'Wskaże osobę po czasie zmiany', D: 'Nic nie zapisze, bo konto się powtarza' },
    82: { A: 'Envers to nowsza nazwa', B: 'Event sourcing zapisuje tylko stan końcowy', C: 'Envers zastępuje zwykłe tabele' },
    83: { B: 'Od wszystkich encji naraz', C: 'Od encji z największym ruchem', D: 'Od słowników, bo są małe' },
    84: { A: 'Odczyt historii przed każdym zapisem', B: 'Blokada tabeli _AUD', D: 'Brak indeksu w Product' },
    85: { A: '@Version i logi aplikacji', C: 'Kopia zapasowa raz dziennie', D: 'Zawsze Envers, bo widzi wszystko' },
    86: { A: 'Tylko zmienione pola', B: 'Stara i nowa wartość każdego pola', C: 'Treść SQL i czas wykonania' },
    87: { B: '@LastModifiedBy w tabeli _AUD', C: 'Pole who w @Audited', D: 'Użytkownik bazy zapisany przez trigger' },
    88: { A: '5', B: '6', D: 'Tyle, ile było flush' },
    89: { A: 'Dobrze, będzie jedna rewizja na wszystko', C: 'Dodaj flush po update', D: 'Dodaj versioned do update' },
    90: { A: 'W porządku, historia ma być pełna', B: 'Dodaj withModifiedFlag', C: 'Przenieś @Audited do klasy bazowej' },
    91: { B: 'W porządku, Envers doda kolumnę', C: 'Oznacz stare rewizje jako nieważne', D: 'Dodaj not null w Product' },
    92: { A: 'Od sprawdzenia REVTYPE', B: 'Od dodania @Version', D: 'Od szukania rollback w logach' },
    93: { A: 'Envers zapisuje każdy commit', C: 'Ktoś odczytał produkt', D: 'Transakcja była dwa razy ponawiana' },
    94: { A: '100', B: '103', C: '30' },
    95: { B: 'Tak, przy odczycie przez find', C: 'Tak, ale tylko @NotNull', D: 'Nie, bo historia nie ma typów' },
    96: { A: 'Tabela z zawartością _AUD', B: 'Pełna kopia każdej wersji', D: 'Lista numerów rewizji' },
    97: { A: 'Historia zapisuje się bez relacji', C: 'Aplikacja nie wystartuje', D: 'Powstaje pusta tabela _AUD' },
    98: { A: 'update w HQL: nowa rewizja', B: 'rollback: pusta rewizja', C: 'relacja bez @Audited: null w historii' },
    99: { B: 'Envers widzi zmiany z psql', C: 'Historia zastępuje kopię zapasową', D: 'Envers sam wie, kto zmienił dane' },
    100: { A: 'Śledź każdą encję i każde pole, bo miejsce jest tanie', B: 'Historię trzymaj w logach, a w bazie tylko stan', D: 'Włącz Envers, gdy ktoś zapyta o stare dane' },
  },
  w: {
    1: 'Każda zmiana dopisuje wiersz, a stare wartości zostają. Konflikty wykrywa @Version, a odczytów Envers nie notuje. Kopii zapasowej też nie zastąpi.',
    2: 'Końcówkę _AUD można zmienić w ustawieniach. REVINFO to druga tabela, wspólna dla wszystkich encji: trzyma numery rewizji i ich czas.',
    3: 'Ma też datę. Wspólny numer łączy wszystko, co zmieniło się razem, np. zamówienie i stan magazynu. Zmiana trzech pól to nadal jedna rewizja.',
    4: 'Dwie transakcje ze zmianami to dwie rewizje. Dodanie też się liczy, więc pierwsza cena jest w historii. Numery zaczynają się od 1.',
    5: 'find z numerem rewizji pokazuje stan z tamtej chwili. Czyta z tabeli _AUD, więc dzisiejsza cena nie ma na niego wpływu.',
    6: 'Jedna za dodanie i jedna za całą drugą transakcję, ze stanem końcowym. flush wysyła SQL, ale nie kończy transakcji. Ceny 20 i 30 nie zostawią śladu.',
    7: 'Masowe polecenie nie przechodzi przez encje, więc Envers go nie widzi. W bazie jest 77, a historia twierdzi, że ostatnia cena to ta z rewizji 1.',
    8: 'Envers działa w aplikacji, a psql ją omija. Zmiany z zewnątrz złapie dopiero trigger w bazie. Dlatego ręczne poprawki zapisuj choć w dzienniku zespołu.',
    9: 'Historia zapisuje się w tej samej transakcji, więc cofa się razem z nią. Dzięki temu nie pokaże zmiany, której naprawdę nie było.',
    10: 'Ta zmiana nie interesuje historii, więc nowa rewizja nie powstaje. Sam licznik w tabeli Product oczywiście się zmienił. Tak ogranicza się rozmiar _AUD.',
    11: 'Envers każe zdecydować: dodać @Audited albo wpisać targetAuditMode = NOT_AUDITED. Lepszy błąd przy starcie niż dziura odkryta przy reklamacji.',
    12: 'Historia zna tylko numer książki, a dane bierze z aktualnej tabeli. To świadoma cena za prostotę. Potrzebujesz dawnego tytułu? Oznacz też Book.',
    13: 'Np. kraj albo waluta. Nie potrzebujesz ich historii. Cennik i umowa zmieniają się w ważny sposób, więc dzisiejsze dane w starym dokumencie by myliły.',
    14: 'Pozostałe wartości: 0 to dodanie, 1 to zmiana. Kolumna mówi o rodzaju, a nie o liczbie zmian. Numer kolejny znajdziesz w REV.',
    15: 'Ustaw store_data_at_delete = true, jeśli chcesz mieć tam ostatnie wartości. I bez tego są one w poprzedniej rewizji, trzeba tylko sięgnąć krok wstecz.',
    16: 'W tej chwili produktu już nie było. Rewizja 1 nadal go pokaże. null jest tu odpowiedzią, a nie błędem, więc sprawdź go przed użyciem.',
    17: 'Dlatego można go odtworzyć. Pamiętaj jednak o tym przy danych osobowych: usunięcie klienta nie usuwa jego adresów z historii.',
    18: 'Listener dostaje obiekt rewizji tuż przed zapisem i wpisuje, kto działa. Osoba jest zapisana raz na transakcję, a nie przy każdym wierszu.',
    19: 'Dla zadań w tle, gdzie nikt się nie zalogował, wpisz np. „system”. Użytkownik bazy to zwykle jedno wspólne konto aplikacji, więc nic nie powie.',
    20: 'Nowy wątek jej nie zna. Przekaż osobę do zadania wprost, razem z danymi. Envers działa w każdym wątku, brakuje mu tylko tej jednej informacji.',
    21: 'Zmienił się tylko wiersz pozycji. Raport o zamówieniu musi pytać też o pozycje. Ta sama zasada dotyczy @Version, więc łatwo ją zapamiętać.',
    22: 'Domyślnie zmiana kolekcji zapisuje też właściciela listy. Porównaj z poprzednim pytaniem: tam zmieniło się pole pozycji, a lista była ta sama.',
    23: 'Historia zaczyna się od pierwszej zmiany po włączeniu. Tabela Product trzyma tylko ostatnią wartość, więc nie ma z czego odtworzyć reszty.',
    24: 'Nie dowiesz się więc, z jakiej ceny zmieniono. Zrób przy wdrożeniu migrację, która wpisze stan początkowy do _AUD jako pierwszą rewizję.',
    25: 'Bez tabeli pierwszy zapis skończy się błędem i cofnie też zmianę produktu. Dopisz także REVINFO. Test na bazie z migracji od razu to pokaże.',
    26: 'W starych rewizjach będzie pusta, i to jest w porządku: wtedy jeszcze jej nie było. @Audited nad klasą obejmuje nowe pole samo.',
    27: 'Przepisując tabelę do migracji, nie kopiuj not null. Inaczej usunięcie produktu się nie uda, bo Envers wstawi puste pola. Klucz oczywiście pusty nie jest.',
    28: 'Produkt, wiersz rewizji i kopia w _AUD. Zmiana ceny to podobnie jeden UPDATE i dwa INSERT. Dlatego śledź tylko to, co naprawdę ważne.',
    29: '100 produktów + 100 kopii + 1 wspólna rewizja = 201. Sto osobnych transakcji dałoby 300. Większe transakcje są więc trochę tańsze.',
    30: 'Inaczej historia urośnie o ponad milion wierszy dziennie, a w każdym będzie kopia całego produktu. Paczki przyspieszą zapis, ale nie zmniejszą tabeli.',
    31: '1000 na minutę × 60 minut × 24 godziny = 1 440 000. Po miesiącu to ponad 43 miliony. Takie szybkie liczenie warto zrobić przed dodaniem @Audited.',
    32: 'W Springu wypełnią je @LastModifiedDate i @LastModifiedBy. Bez dodatkowych tabel i bez migracji _AUD. Stracisz za to poprzednie wartości.',
    33: 'Rozwiązują różne problemy, więc warto używać obu naraz: jeden pilnuje chwili zapisu, a drugi pamięta, co było wcześniej.',
    34: 'Awaria dysku zabierze i dane, i historię. Kopia zapasowa leży gdzie indziej i obejmuje całą bazę. Historia pomaga za to cofnąć jedną zmianę.',
    35: 'Stare adresy nadal tam są. Zaplanuj ich czyszczenie albo zamianę na anonimowe. REVINFO też sprawdź, jeśli zapisujesz tam login albo IP.',
    36: 'Historia pomnożyłaby wrażliwe dane w kolejnej tabeli, o której łatwo zapomnieć. Tabela nie jest ukryta: zobaczy ją każdy z dostępem do bazy.',
    37: 'Historia, którą można poprawić, niczego nie dowodzi. Odbierz prawo do UPDATE i DELETE w bazie, a czyszczenie zostaw osobnemu kontu.',
    38: 'Najpierw sprawdź, jak długo prawo każe je trzymać. Indeks przyspieszy szukanie, ale tabela będzie jeszcze większa. Co druga zmiana to historia z dziurami.',
    39: 'Istnieje też find z datą zamiast numeru. Zwykłe session.find zna tylko stan dzisiejszy. Uważaj na strefę czasową przy podawaniu daty.',
    40: 'Złap RevisionDoesNotExistException albo sprawdź datę wcześniej. Wtedy pokaż użytkownikowi prosty tekst: „historia zaczyna się 1 marca”.',
    41: 'Można więc bezpiecznie sprawdzić isEmpty(). Pusta lista znaczy też: produkt istnieje, ale nie zmieniono go od włączenia Envers.',
    42: 'To zdjęcie całej tabeli z tamtej chwili, także z produktami zmienionymi dużo wcześniej. Tylko zmienione w rewizji 5 daje forEntitiesModifiedAtRevision.',
    43: 'Miskę dodano dopiero w następnej rewizji. Zdjęcie pokazuje tylko to, co wtedy istniało, choć dziś w tabeli są dwa produkty.',
    44: 'Użyj forRevisionsOfEntity, które pobierze wszystko naraz. To znany problem N+1, tylko w tabelach historii, gdzie wierszy jest jeszcze więcej.',
    45: 'Envers doda kolumny price_MOD. Bez nich musisz porównywać sąsiednie rewizje. REVTYPE = 1 mówi tylko, że zmieniło się coś, a nie co.',
    46: 'Po jednej kolumnie prawda/fałsz na pole. Trzeba je też dopisać w migracji. Dlatego włączaj flagę dla pól, o które naprawdę ktoś pyta.',
    47: 'Historia tylko rośnie. Widać też, kto cofnął zmianę i kiedy. Usunięcie rewizji ukryłoby pomyłkę, a po to mamy historię, by ją pokazać.',
    48: 'Obiekt pochodzi z historii i sesja go nie pilnuje. Żeby przywrócić wartość, przypisz ją do aktualnej encji, wczytanej zwykłym find.',
    49: 'Pole views w starej kopii jest puste, bo nie było śledzone. Przepisz tylko to, co chcesz przywrócić, np. samą cenę.',
    50: 'Stare powiązania wskazują stary numer. Zamówienia nie odnajdą więc przywróconego produktu. Dlatego często lepsze jest miękkie usuwanie.',
    51: 'Dla bazy to zwykły UPDATE jednego pola. Szukając usunięć w raporcie, sprawdzaj więc pole deleted, a nie REVTYPE = 2.',
    52: 'Envers potrzebuje zwykłej sesji. Do importu z historią użyj Session z porcjami. W innej wersji Hibernate może być inaczej, więc sprawdź to testem.',
    53: 'Świadomie omijasz historię, więc zostaw ślad: kto, kiedy i jaki plik. Osobne transakcje byłyby najwolniejsze, bo dodają po jednej rewizji na produkt.',
    54: 'Envers łatwiej zna użytkownika aplikacji i nie wymaga pisania SQL. Wybór zależy od tego, czy ktoś zmienia dane poza aplikacją.',
    55: 'Produkt może mieć rewizje 3, 17 i 250. Liczy się kolejność, a nie brak dziur. Numery pośrednie należą do zmian w innych encjach.',
    56: 'Między 17 a 250 nic się w nim nie zmieniło, więc obowiązuje ostatni znany stan. Nie musisz znać dokładnego numeru zmiany.',
    57: 'Możesz sprawdzić, co jeszcze zmieniło się przy tej okazji. REVTYPE może być różny: jedna encja została dodana, a druga tylko zmieniona.',
    58: 'Kolumna REVEND przyspiesza pytania o stan w danej chwili, a zapis kosztuje dodatkowy UPDATE. Nazwa mówi o ważności wiersza, a nie o walidacji.',
    59: 'Klucz główny to (REV, id), więc szukanie po samym id może czytać całą tabelę. Dodaj indeks w migracji i sprawdź plan zapytania.',
    60: 'Stare wartości to też dane. Sprawdzaj uprawnienia jak przy zwykłym odczycie. Historia bywa nawet wrażliwsza, bo pokazuje też, kto co robił.',
    61: 'Trzeba dodać spring-data-envers i włączyć jego fabrykę repozytoriów. Encja nadal potrzebuje @Audited, a osobę wpisuje twój listener.',
    62: 'flush nie pomoże, bo Envers czeka na koniec transakcji. Zatwierdź ją (TestTransaction.end()) i posprzątaj po teście.',
    63: 'Z punktu widzenia reszty świata ten produkt nigdy nie istniał. Nikt nie mógł go zobaczyć ani użyć, więc historia nie ma czego opisywać.',
    64: 'Liczy się stan na koniec transakcji, a rodzaj to dodanie, bo wcześniej wiersza nie było. Cena 1 nie zostawi śladu, choć w logu SQL ją zobaczysz.',
    65: 'Envers odpowiada na pytanie „jaki był stan”, a nie „co klikano”. flush też nie utworzy rewizji. Zapisuj zdarzenia we własnej tabeli.',
    66: 'Powód podaje człowiek. Poproś o niego w formularzu i przekaż do listenera. Sama zmiana z 10 na 30 nie powie, czy to promocja, czy pomyłka.',
    67: 'Kto oglądał dane pacjenta, zapisz osobno, np. w dzienniku dostępu. Envers reaguje tylko na dodanie, zmianę i usunięcie encji.',
    68: 'Sprawdź testem, czy pola podklasy są w tabeli _AUD. Brak nie wywoła błędu, więc zauważysz go dopiero, gdy numer karty będzie potrzebny.',
    69: 'Adnotacja na podklasie nie obejmuje sama pól odziedziczonych. Sprawdź kolumny w _AUD, bo pominięte pole nie daje żadnego ostrzeżenia.',
    70: 'Tabela Product działa jak dawniej. Płacisz przy zapisie i miejscem na dysku. _AUD jest czytana tylko wtedy, gdy pytasz o historię.',
    71: 'Zamiast nad klasą, dajesz adnotację nad wybranymi polami. Pozostałe w ogóle nie trafią do _AUD. Przy szerokich encjach oszczędza to dużo miejsca.',
    72: 'Migracja musi objąć obie tabele w tym samym wdrożeniu. Inaczej pierwszy zapis produktu się nie uda. Zmiana nazwy kolumny nie kasuje starych wartości.',
    73: 'Jeden produkt ma wiele wierszy, ale w jednej rewizji tylko jeden. Samo id by się powtarzało, a samo REV też, bo transakcja zmienia wiele produktów.',
    74: 'Baza posortuje rewizje i odda tylko 10 wierszy. Pobranie całej historii do Javy będzie coraz wolniejsze, bo ta tabela nigdy nie maleje.',
    75: 'Numer dostaje każda transakcja ze zmianą, a nie każdy produkt. W dużych systemach użyj własnej rewizji z long, zanim tabela urośnie.',
    76: 'Przy wielu serwerach numery z sekwencji też mogą się lekko mijać, ale nie zależą od zegara. Data przyda się do pokazania człowiekowi.',
    77: 'To celowe: zmiana bez śladu byłaby gorsza. Dlatego dbaj o migracje tabel _AUD. Najczęstszy powód to brak nowej kolumny po wdrożeniu.',
    78: 'Logi opisują zdarzenia, znikają po czasie i nie mają pełnych danych. Envers trzyma cały wiersz, więc stan umowy odczytasz jednym zapytaniem.',
    79: 'Każda tabela z danymi ma swój odpowiednik, także ta z elementami listy. Pamiętaj o niej w migracji, bo w klasach Javy jej nie widać.',
    80: 'Login, czas i np. adres IP. Pamiętaj, że IP to też dana osobowa. Zbieraj tylko to, co naprawdę pomoże wyjaśnić sprawę.',
    81: 'Wartości i czas będą, ale na pytanie „kto” nie odpowiesz. Historia ma sens dopiero wtedy, gdy każda osoba ma własne konto.',
    82: 'Envers dopisuje historię obok zwykłych tabel i jest dużo prostszy. W event sourcing bieżący stan wylicza się ze zdarzeń, a to zmienia całą aplikację.',
    83: 'Zmierz przyrost miejsca i czas zapisu, zanim dodasz kolejne. Zacznij od danych, o które ktoś już pytał: cen, uprawnień albo umów.',
    84: 'Pomaga wysyłanie paczkami i ograniczenie liczby śledzonych encji. Envers nie czyta przy tym starej historii i nie blokuje tabeli: po prostu dopisuje.',
    85: 'Powiedz, że Envers nie widzi HQL i zmian spoza aplikacji, a trigger nie zna użytkownika aplikacji. Takie porównanie robi lepsze wrażenie niż sama nazwa.',
    86: 'Zapisuje się cały stan wiersza, a nie sama różnica. Dzięki temu odczyt jest prosty, ale szerokie encje zajmują dużo miejsca.',
    87: 'Listener czyta zalogowanego użytkownika i wpisuje go raz na transakcję. Trigger widzi tylko konto bazy, a ono jest zwykle wspólne dla całej aplikacji.',
    88: 'Pięć wierszy w tabelach _AUD, ale jeden wspólny numer. Dodaj, że flush w środku nic nie zmienia, bo liczy się koniec transakcji.',
    89: 'Zmień przez encję albo dopisz własny ślad. versioned podniesie tylko numer z @Version, a flush dotyczy encji. Historii żadne z nich nie uzupełni.',
    90: 'Każda odsłona strony kopiowałaby 40 pól. Sam licznik nie ma wartości historycznej, a przez niego trudno będzie znaleźć ważne zmiany.',
    91: 'Bez niej pierwszy zapis produktu po wdrożeniu się nie uda. Test na bazie zbudowanej z migracji złapie to wcześniej niż klient.',
    92: 'To trzy najczęstsze drogi, które omijają encje. Rollback nie pasuje, bo wtedy zmiany nie byłoby też w tabeli Product.',
    93: 'Kopia obejmuje wszystkie pola, także te bez zmian. Porównaj sąsiednie wiersze albo włącz withModifiedFlag. Samo zatwierdzenie bez zmian nie tworzy rewizji.',
    94: '100 wierszy × 3 pola. Dlatego szerokie encje rosną szybciej: przy 40 polach byłoby 4000 wartości, choć za każdym razem zmieniła się jedna.',
    95: 'Stary produkt mógł mieć cenę, której dziś byś nie przyjął. Reguły sprawdzane są przed zapisem encji, a tu tylko czytasz. Uważaj przy przywracaniu.',
    96: 'Człowiek chce zobaczyć różnicę, a nie 40 identycznych pól. Różnicę policzysz, porównując dwie sąsiednie rewizje w Javie.',
    97: 'Śledzone są tylko encje oznaczone przez @Audited. Możesz więc dodać bibliotekę wcześniej i włączać historię po jednej encji.',
    98: 'HQL i rollback nie tworzą rewizji, a relacja bez @Audited zatrzyma start aplikacji. Jedyny pewny moment powstania rewizji to udany commit.',
    99: 'Osobę musi dopisać twój RevisionListener. Zmiany z psql są niewidoczne, a historia leży w tej samej bazie, więc zginie razem z nią.',
    100: 'Gdy ktoś zapyta o stare dane, będzie już za późno, by odtworzyć przeszłość. Śledzenie wszystkiego kosztuje za to miejsce i czas przy każdym zapisie.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: kiedy przybywa rewizji?', t: 'Produkt ma cenę i licznik wyświetleń, którego nie śledzimy. Po każdym kroku wypisujemy numery rewizji.\n\n1. **Dodanie.** Rewizja 1.\n2. **Zmiana ceny na 20.** Rewizja 2.\n3. **Dwie zmiany w jednej transakcji: 25, potem 30.** Jedna rewizja, a w niej tylko 30. Wartości 25 nikt już nie zobaczy.\n4. **Zmiana licznika.** Nic nowego, bo pole ma `@NotAudited`.\n5. **Wycofana transakcja.** Nic nowego.\n6. **Masowe `update` w HQL.** W tabeli jest 99, a ostatnia rewizja nadal mówi 30. Historia i dane się rozjechały.\n7. **Usunięcie.** Jest nowa rewizja. Pytanie o stan w tej chwili daje `null`, ale stare stany nadal da się odczytać.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;
import org.hibernate.envers.AuditReader;
import org.hibernate.envers.AuditReaderFactory;
import org.hibernate.envers.Audited;
import org.hibernate.envers.NotAudited;

@Audited
@Entity
class Product {
    @Id Integer id;
    int price;
    @NotAudited int views;
    Product() { }
    Product(Integer id, int price) { this.id = id; this.price = price; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void show(SessionFactory factory, String title) {
    factory.inSession(session -> {
        AuditReader reader = AuditReaderFactory.get(session);
        List<Number> revisions = reader.getRevisions(Product.class, 1);
        Product last = reader.find(Product.class, 1, revisions.getLast()), now = session.find(Product.class, 1);
        System.out.println(title + ": rewizje " + revisions + ", ostatnia cena " + (last == null ? null : last.price) + ", w tabeli " + (now == null ? null : now.price));
    });
}

SessionFactory factory = factory(Product.class);
factory.inTransaction(session -> session.persist(new Product(1, 10)));
show(factory, "1. dodanie");
factory.inTransaction(session -> session.find(Product.class, 1).price = 20);
show(factory, "2. zmiana");
factory.inTransaction(session -> {
    Product product = session.find(Product.class, 1);
    product.price = 25;
    session.flush();
    product.price = 30;
});
show(factory, "3. dwie zmiany");
factory.inTransaction(session -> session.find(Product.class, 1).views++);
show(factory, "4. licznik");
try {
    factory.inTransaction(session -> {
        session.find(Product.class, 1).price = 77;
        throw new IllegalStateException("awaria");
    });
} catch (IllegalStateException e) {
    show(factory, "5. rollback");
}
factory.inTransaction(session -> session.createMutationQuery("update Product set price = 99").executeUpdate());
show(factory, "6. HQL");
factory.inTransaction(session -> session.remove(session.find(Product.class, 1)));
show(factory, "7. usuniecie");
factory.inSession(session -> System.out.println("   stan z rewizji 2: " + AuditReaderFactory.get(session).find(Product.class, 1, 2).price));
factory.close();
// Wynik:
// 1. dodanie: rewizje [1], ostatnia cena 10, w tabeli 10
// 2. zmiana: rewizje [1, 2], ostatnia cena 20, w tabeli 20
// 3. dwie zmiany: rewizje [1, 2, 3], ostatnia cena 30, w tabeli 30
// 4. licznik: rewizje [1, 2, 3], ostatnia cena 30, w tabeli 30
// 5. rollback: rewizje [1, 2, 3], ostatnia cena 30, w tabeli 30
// 6. HQL: rewizje [1, 2, 3], ostatnia cena 30, w tabeli 99
// 7. usuniecie: rewizje [1, 2, 3, 4], ostatnia cena null, w tabeli null
//    stan z rewizji 2: 20`,
    grafika: { plik: 'ktore-narzedzie', svg: ['tabele', { title: 'Jak zapamiętać, kto zmienił dane?', alt: 'Porównanie czterech sposobów: pola updatedAt i updatedBy, Version, Envers i trigger w bazie. Kolumny pokazują, czy znamy ostatnią osobę, wszystkie stare wartości i zmiany spoza aplikacji.', note: 'Jeśli wystarczy „kto ostatnio”, nie potrzebujesz całej historii.', tables: [{ name: 'Cztery sposoby', cols: ['sposób', 'kto ostatnio', 'stare wartości', 'zmiany z psql', 'koszt zapisu'], rows: [['updatedAt, updatedBy', 'tak', 'nie', 'nie', 'żaden'], ['@Version', 'nie', 'nie', 'nie', 'żaden'], ['Envers', 'po dopisaniu osoby', 'tak', 'nie', 'dodatkowy INSERT'], ['trigger w bazie', 'tylko konto bazy', 'tak', 'tak', 'dodatkowy INSERT']], cell: { '0,1': 'ok', '0,2': 'no', '0,3': 'no', '1,1': 'no', '1,2': 'no', '1,3': 'no', '2,1': 'ok', '2,2': 'ok', '2,3': 'no', '3,1': 'host', '3,2': 'ok', '3,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: kto zmienił cenę kubka?', t: 'Budujemy ekran „historia zmian”. Dla każdej rewizji pokazuje osobę oraz to, co było i co jest. Potem przywracamy dawną cenę.\n\n1. **Własna encja rewizji** ma pole `who`. Wypełnia je `WhoListener` tuż przed zapisem rewizji.\n2. **Aktualną osobę** trzymamy w `ScopedUser`. Poza zalogowanym użytkownikiem wpisuje „system”. W Springu byłby to `SecurityContextHolder`.\n3. **Jedno zapytanie o całą historię.** `forRevisionsOfEntity` zwraca trójki: stan, rewizja i rodzaj zmiany. Ostatni parametr `true` dołącza usunięcia.\n4. **Różnice** liczymy sami: porównujemy stan z poprzednim. Envers zapisuje całe wiersze, a nie różnice.\n5. **Przywrócenie** to zwykła zmiana encji. Powstaje **nowa** rewizja, a historia niczego nie traci.\n6. **Pytanie o próg.** `AuditEntity.property("price").gt(25)` znajduje rewizje z ceną powyżej 25.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;
import org.hibernate.envers.*;
import org.hibernate.envers.query.AuditEntity;

@Audited
@Entity
class Product {
    @Id Integer id;
    String name;
    int price;
    Product() { }
    Product(Integer id, String name, int price) { this.id = id; this.name = name; this.price = price; }
}

@Entity
@RevisionEntity(WhoListener.class)
class Revision {
    @Id @GeneratedValue @RevisionNumber int id;
    @RevisionTimestamp long changedAt;
    String who;
}

class ScopedUser {
    private static final ThreadLocal<String> CURRENT = ThreadLocal.withInitial(() -> "system");
    static String name() { return CURRENT.get(); }
    static void run(String name, Runnable work) {
        CURRENT.set(name);
        try { work.run(); } finally { CURRENT.remove(); }
    }
}

class WhoListener implements RevisionListener {
    @Override public void newRevision(Object revision) { ((Revision) revision).who = ScopedUser.name(); }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
@SuppressWarnings("unchecked")
static List<String> history(Session session, int id) {
    List<Object[]> rows = AuditReaderFactory.get(session).createQuery().forRevisionsOfEntity(Product.class, false, true)
            .add(AuditEntity.id().eq(id)).addOrder(AuditEntity.revisionNumber().asc()).getResultList();
    List<String> lines = new ArrayList<>();
    Product before = null;
    for (Object[] row : rows) {
        Product now = (Product) row[0];
        String change = switch ((RevisionType) row[2]) {
            case ADD -> "dodano: " + now.name + " " + now.price;
            case DEL -> "usunieto";
            case MOD -> (before.name.equals(now.name) ? "" : "nazwa " + before.name + " -> " + now.name + " ")
                    + (before.price == now.price ? "" : "cena " + before.price + " -> " + now.price);
        };
        lines.add(((Revision) row[1]).who + ": " + change.strip());
        before = now;
    }
    return lines;
}

SessionFactory factory = factory(Product.class, Revision.class);
factory.inTransaction(session -> session.persist(new Product(1, "kubek", 10)));
ScopedUser.run("Ala", () -> factory.inTransaction(session -> session.find(Product.class, 1).price = 30));
ScopedUser.run("Olek", () -> factory.inTransaction(session -> session.find(Product.class, 1).name = "kubek bialy"));

ScopedUser.run("Ala", () -> factory.inTransaction(session -> {                     // przywracamy cene z pierwszej rewizji
    AuditReader reader = AuditReaderFactory.get(session);
    int oldPrice = reader.find(Product.class, 1, reader.getRevisions(Product.class, 1).getFirst()).price;
    session.find(Product.class, 1).price = oldPrice;
}));
factory.inTransaction(session -> session.remove(session.find(Product.class, 1)));

factory.inSession(session -> {
    history(session, 1).forEach(System.out::println);
    System.out.println("rewizji z cena powyzej 25: " + AuditReaderFactory.get(session).createQuery()
            .forRevisionsOfEntity(Product.class, true, false).add(AuditEntity.property("price").gt(25)).getResultList().size());
});
factory.close();
// Wynik:
// system: dodano: kubek 10
// Ala: cena 10 -> 30
// Olek: nazwa kubek -> kubek bialy
// Ala: cena 30 -> 10
// system: usunieto
// rewizji z cena powyzej 25: 2` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Zmiana jest w tabeli, a nie ma jej w historii.** Zrobiło ją HQL, natywny SQL albo psql.\n- **Test nie widzi żadnej rewizji.** Transakcja testu się wycofuje. Rewizja powstaje dopiero przy `commit`.\n- **„An audited relation … to a not audited entity”.** Oznacz drugą encję albo ustaw `NOT_AUDITED`.\n- **Po dodaniu pola zapis kończy się błędem SQL.** Kolumny brakuje w tabeli `_AUD`. Dopisz ją w migracji.\n- **W kolumnie z osobą wszędzie jest „system”.** Zapis odbywa się w innym wątku niż logowanie. Przekaż tam nazwę.\n- **`reader.find` zwraca `null`.** W tej chwili wiersza jeszcze nie było albo już go usunięto.\n- **Tabela `_AUD` rośnie szybciej niż dane.** Śledzisz licznik lub datę ostatniego logowania. Dodaj `@NotAudited`.\n- **Usunięto dane klienta, a historia nadal je ma.** Tabele `_AUD` trzeba czyścić osobno.' },
];
