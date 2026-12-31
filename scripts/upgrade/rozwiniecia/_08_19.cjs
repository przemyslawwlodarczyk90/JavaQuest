// 08/19 transakcje: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Przelew to dwa polecenia: odejmij Ali, dodaj Olkowi. Co się stanie, gdy między nimi zgaśnie prąd? Ala ma mniej, Olek nic nie dostał, a pieniądze zniknęły. Transakcja skleja takie polecenia w całość: albo wykonają się wszystkie, albo żadne.\n\nPo tej lekcji będziesz umieć:\n\n- objąć kilka zmian jedną transakcją w JDBC i w Springu,\n- cofnąć całość albo tylko jej końcówkę,\n- wyjaśnić cztery litery skrótu ACID na przykładzie,\n- wskazać, czego nie wolno robić w środku transakcji.' },
    2: { t: 'Transakcja to grupa zmian z jednym wspólnym końcem: `COMMIT` zapisuje, `ROLLBACK` cofa. Baza obiecuje przy tym cztery rzeczy, w skrócie ACID:\n\n- **A**, niepodzielność: wszystko albo nic.\n- **C**, spójność: reguły tabel nie zostaną złamane.\n- **I**, izolacja: inni nie widzą niedokończonej pracy.\n- **D**, trwałość: po `COMMIT` zmiany przetrwają awarię.\n\nIzolacja dotyczy innych połączeń. Ty sam widzisz własne zmiany od razu, jeszcze przed zatwierdzeniem.' },
    3: { t: 'Wkładasz do koszyka chleb, mleko i ser. Dopóki nie zapłacisz, możesz wszystko odłożyć i nic się nie stało. Po zapłaceniu zakupy są Twoje. Kasa nie sprzeda Ci „pół koszyka”, bo karta odmówiła w połowie. Płatność to `COMMIT`, a odłożenie koszyka to `ROLLBACK`. Po zapłaceniu nie da się już „odłożyć na półkę”. Można tylko zrobić zwrot, czyli nową operację w drugą stronę.' },
    4: { t: 'Ala robi przelew, a Olek w tym czasie patrzy na jej konto z innego komputera. Do chwili `COMMIT` widzi stare saldo, a potem od razu nowe. Stanu pośredniego, w którym pieniądze zniknęły z jednego konta, a na drugie nie doszły, nie zobaczy nigdy:' },
    5: { t: 'Połączenie JDBC zatwierdza domyślnie każde polecenie osobno, więc trzeba to wyłączyć. Zwróć uwagę na trzy miejsca. Po każdym `UPDATE` sprawdzasz liczbę zmienionych wierszy, bo przelew na nieistniejące konto nie jest dla bazy błędem. `catch` łapie także wyjątki Javy. A `finally` oddaje połączenie w zwykłym stanie, żeby następny użytkownik się nie zdziwił:' },
    6: { t: '`SAVEPOINT` pozwala cofnąć tylko końcówkę, a resztę zatwierdzić. Przydaje się, gdy jeden z kroków jest dodatkiem i może się nie udać. Powrót do punktu nie kończy transakcji, nadal potrzebny jest `COMMIT` lub `ROLLBACK`:' },
    7: { t: 'Transakcja kończy się tylko na jeden z tych sposobów. Zerwane połączenie to też koniec: serwer zauważa, że nikt już nie odpowie, i cofa niedokończoną pracę. Przy zatwierdzeniu opis zmian trafia najpierw do dziennika na dysku, dlatego po awarii prądu baza umie je odtworzyć:' },
    8: { t: 'Milion wierszy w jednej transakcji długo trzyma blokady, a błąd na końcu cofa wszystko. Milion osobnych zatwierdzeń jest z kolei bardzo wolny, bo każde czeka na dysk. Rozwiązaniem są partie po kilka tysięcy. Postęp zapisuj w tej samej transakcji co dane, wtedy nigdy się nie rozjadą:' },
    10: { t: '- Domyślnie każde polecenie jest osobną transakcją.\n- `UPDATE`, który zmienił zero wierszy, nie jest błędem. Sprawdzaj wynik.\n- `rollback` rób po każdym wyjątku, nie tylko `SQLException`.\n- Nie wysyłaj e-maila przed `COMMIT`.\n- Nie czekaj na inny serwer w środku transakcji, bo zablokowane wiersze czekają razem z Tobą.\n- Wpis o nieudanej próbie zapisz w osobnej transakcji. W tej samej zniknie razem z resztą.\n- W PostgreSQL po błędzie reszta poleceń też odpada, aż do cofnięcia.\n- Spring domyślnie nie cofa po wyjątkach sprawdzanych, np. `IOException`.' },
    11: { t: 'Pierwsze polecenie zapisało się na stałe, zanim drugie zawiodło. Winny nie jest nawet SQL, tylko zwykłe `parseInt` pomiędzy. W testach z poprawnymi danymi wszystko działa, a pieniądze znikają dopiero u klienta, który wpisał spację:' },
    12: { t: 'Napisz `COMMIT` i `ROLLBACK` raz, a w środku podawaj samą pracę. Nikt wtedy nie zapomni o cofnięciu w dwunastej metodzie. W Springu robi to adnotacja, ale działa tylko przy wywołaniu z innej klasy, bo pilnuje jej obiekt pośredni:' },
    13: { t: '- Jedno polecenie: wystarczy tryb domyślny. Samo w sobie jest niepodzielne, nawet gdy zmienia tysiąc wierszy.\n- Dwie zmiany, które muszą iść razem: transakcja.\n- Odczyt, sprawdzenie i zapis: transakcja i warunek w `UPDATE` albo blokada.\n- Tysiąc niezależnych klientów: transakcja na każdego, żeby jeden błąd nie cofnął reszty.\n- Długie liczenie i wysyłanie: poza transakcją.' },
  },
  o: {
    30: { C: 'Czekają na następne połączenie' },
    52: { C: 'Wyjątek poleci przy COMMIT' },
    58: { A: 'Zużywa procesor serwera' },
    78: { A: 'Bo wcześniej baza jest zajęta', B: 'Bo commit zwraca liczbę wierszy' },
    89: { B: 'Maleć przy każdym ROLLBACK' },
    91: { A: 'Cztery poziomy izolacji' },
    96: { B: 'Zbyt małego dziennika WAL', C: 'Braku COMMIT po SELECT' },
    100: { C: 'Transakcja zastępuje CHECK i UNIQUE' },
  },
  w: {
    1: 'Przelew to dwa UPDATE. Transakcja nie pozwoli, by został zapisany tylko jeden. Kopii danych nie tworzy, a zwykły SELECT działa i bez niej, choć baza też otwiera dla niego własną.',
    2: 'Od słowa „atomicity”. Błąd w połowie cofa też to, co już się udało, więc nie ma stanu „trochę zrobione”. W przelewie: albo oba konta zmienione, albo żadne.',
    3: 'CHECK, klucze i UNIQUE obowiązują po każdej transakcji. Reguł, których nie zapisano, baza nie zna. Że suma na kontach ma się zgadzać, musisz więc dopilnować swoim kodem.',
    4: 'Olek nie zobaczy salda Ali w połowie przelewu. Jak mocno transakcje są oddzielone, ustala poziom izolacji. Pełne oddzielenie kosztuje, dlatego zwykle dostajesz słabsze.',
    5: 'Baza przed potwierdzeniem zapisuje zmiany w dzienniku na dysku, więc po awarii umie je odtworzyć. Dostępność brzmi podobnie, ale to coś innego: czy serwer w ogóle odpowiada.',
    6: 'Od tej chwili zmiany czekają na Twoje commit() albo rollback(). Same się nie zapiszą, więc zapomniane commit() oznacza „znikające” dane. Połączenie działa dalej jak zwykle.',
    7: 'Od tej chwili rollback() już ich nie cofnie, a blokady wierszy znikają i czekający ruszają dalej. Połączenie pozostaje otwarte. Następne polecenie zacznie nową transakcję.',
    8: 'Dane wracają do stanu z ostatniego zatwierdzenia. Cofa wszystkie polecenia, a nie ostatnie, i dlatego ratuje przelew. Tego, co już zatwierdzono, nie rusza.',
    9: 'Np. nieudany prezent cofasz, a zamówienie zostaje. Niczego nie zapisuje na stałe, to tylko zakładka w środku transakcji. Na końcu nadal potrzebny jest COMMIT.',
    10: 'Zamówienie, pozycje i magazyn zapisują się wtedy razem jednym COMMIT. Po to transakcje istnieją. Granicą jest baza: dwóch osobnych serwerów zwykła transakcja nie obejmie.',
    11: 'ROLLBACK cofnął zmianę, więc saldo wróciło do 100. Wynik 70 był widoczny tylko w środku transakcji. Dla innych połączeń ta zmiana nigdy nie istniała.',
    12: 'COMMIT zakończył transakcję. Późniejszy ROLLBACK nie ma już czego cofać i nawet nie zgłosi błędu. Pomyłkę naprawia dopiero nowa zmiana w drugą stronę.',
    13: 'Własne zmiany widzisz od razu, bez COMMIT. Inne połączenie zobaczy 100 aż do zatwierdzenia. Stąd zagadka „u mnie w konsoli jest, a w aplikacji nie ma”.',
    14: 'Cofnięto tylko zmiany po punkcie powrotu, czyli wyzerowanie drugiego konta. Odjęcie 30 było przed punktem, więc zostało, a COMMIT zapisał je na stałe.',
    15: 'CHECK odrzucił drugi UPDATE. Pierwszy nadal czeka: trzeba zrobić ROLLBACK, inaczej Olek dostanie prezent. Odrzucone polecenie nie cofa samo poprzednich w H2.',
    16: 'Drugi UPDATE zmienił zero wierszy, a to nie jest błąd, więc COMMIT zapisał samo odjęcie i 30 zł przepadło. Sprawdzaj wynik executeUpdate() i cofaj, gdy nie jest równy 1.',
    17: 'DELETE też można cofnąć, dopóki nie było COMMIT. Wróciły oba wiersze, bo tyle ich było. W trybie domyślnym to samo polecenie skasowałoby dane na stałe.',
    18: 'Powrót do punktu a kasuje wszystko po nim, razem z punktem b. Jedynka powstała przed nim, więc zostaje. Punkty działają jak zakładki ułożone jedna za drugą.',
    19: 'Baza zna tylko punkty ustawione w tej transakcji. Tu istnieje tylko a, a do niego można wracać nawet kilka razy. Po COMMIT znikają wszystkie.',
    20: 'UPDATE zatwierdził się sam, więc ROLLBACK nie ma czego cofać. Tak wygląda typowa pomyłka w konsoli: „zaraz to cofnę”. Najpierw BEGIN, potem zmiana.',
    21: 'Pierwszy zabrał 3 z 5. Drugi UPDATE nie pasuje, bo zostały 2 sztuki. Zmienia zero wierszy i po tym poznajesz brak towaru, bez osobnego sprawdzania.',
    22: 'Dlatego przelew z dwóch poleceń bez ustawień jest niebezpieczny. Tryb domyślny jest wygodny dla pojedynczych zmian. Spring wyłącza go sam, gdy metoda ma @Transactional.',
    23: 'Serwer zauważa zerwane połączenie i wycofuje niedokończoną transakcję. Dokończyć jej nie może, bo nie wie, co miało być dalej. Przy zerwanej sieci może to potrwać, a blokady czekają.',
    24: 'COMMIT czeka, aż opis zmian trafi do dziennika na dysku. Same tabele mogły jeszcze nie być zapisane, ale z dziennika da się je dokończyć. To litera D w ACID.',
    25: 'Zamówienie bez pozycji nie ma sensu, więc oba wpisy muszą dzielić los. E-maila baza nie umie cofnąć, więc transakcja go nie obejmie. Raporty niczego nie zmieniają.',
    26: 'Pojedyncze polecenie też jest niepodzielne, nawet bez BEGIN. Nie musisz szukać, na którym wierszu się zatrzymało. Popraw dane i uruchom je jeszcze raz w całości.',
    27: 'Wyjątek z Javy, np. NumberFormatException, też przerywa pracę w połowie. Kto łapie tylko SQLException, zostawi pierwszą zmianę w powietrzu. Po commit() cofać nie ma czego.',
    28: 'Kolejny użytkownik myślałby, że zapisał dane, a one czekałyby na commit(). Dobra pula przywraca ustawienia sama, ale własny kod nie powinien na tym polegać. finally działa też po wyjątku.',
    29: 'Tak mówi dokumentacja JDBC, a wielu się tego nie spodziewa. W finally bez wcześniejszego rollback() zapisałaby się połowa przelewu. Po błędzie najpierw rollback(), dopiero potem zmiana trybu.',
    30: 'H2 i PostgreSQL cofną, Oracle może zatwierdzić. JDBC zostawia to sterownikowi, więc ten sam kod zachowa się różnie. Zawsze kończ jawnie przez commit() albo rollback().',
    31: 'W PostgreSQL CREATE jest zwykłą częścią transakcji i da się go cofnąć. W MySQL i Oracle migracja, która padnie w połowie, zostawia bazę w stanie pośrednim. Rób tam małe kroki.',
    32: '„current transaction is aborted”. Baza nie chce budować dalej na nieudanym kroku. Pomaga ROLLBACK albo wcześniejszy SAVEPOINT. H2 i MySQL pozwalają kontynuować i stąd zaskoczenie.',
    33: 'Serwer odpowie słowem ROLLBACK. Łatwo to przeoczyć, gdy wyjątek został połknięty: kod myśli, że zapisał, a w bazie nic nie ma. Dlatego nie chowaj wyjątków w środku transakcji.',
    34: 'Po ROLLBACK zakupu nie ma, a wysłanej wiadomości nie cofniesz. „Tuż przed COMMIT” to ta sama pułapka, bo zatwierdzenie też może się nie udać. Spring ma na to @TransactionalEventListener.',
    35: 'Osobny proces czyta tabelę i wysyła. To wzorzec outbox: albo jest zamówienie i wiadomość do wysłania, albo nie ma żadnego z nich. W najgorszym razie list pójdzie dwa razy.',
    36: 'Serwer odpowiada 30 sekund, a inni klienci stoją w kolejce do tego samego wiersza. Do tego zajęte jest połączenie z puli. Zapytaj przed transakcją albo po niej.',
    37: 'Wiersz jest zablokowany, bo nie wiadomo jeszcze, czy zmiana Ali zostanie. Po przekroczeniu czasu baza może zgłosić błąd. Olek zapisuje dopiero na wartości po Ali, więc nic nie ginie.',
    38: 'To zgubiona aktualizacja: każda liczyła od 100, a druga nadpisała wynik pierwszej. Baza błędu nie widzi. Pomaga saldo = saldo - 20, blokada albo numer wersji.',
    39: 'Baza czyta i zmienia wiersz jednym ruchem, pod blokadą. Druga wypłata poczeka i odejmie od nowej wartości. Osobny SELECT zostawia chwilę, w której ktoś może się wcisnąć.',
    40: 'Inni czekają ze zmianą, więc odczytane saldo pozostanie aktualne do Twojego COMMIT. Samego wiersza nie zmienia. Zwykły SELECT innych osób nadal działa bez czekania.',
    41: 'Transakcja kończy się razem z poleceniem, a blokada żyje tylko do jej końca. Kod wygląda bezpiecznie, a nie chroni. Najpierw wyłącz autocommit albo dodaj @Transactional.',
    42: 'To zakleszczenie: każdy trzyma to, na co czeka drugi. Bez przerwania staliby tak zawsze. Ponów przerwaną transakcję, a konta blokuj w tej samej kolejności, np. od mniejszego numeru.',
    43: 'Tamte są chwilowe, za moment droga będzie wolna. Reszta za drugim razem da ten sam wynik, więc ponawianie tylko opóźni komunikat. Odróżnisz je po SQLState, np. 40P01.',
    44: 'Odczytaj wszystko od nowa i dopiero wtedy licz. Stare saldo z pamięci mogło się w tym czasie zmienić. Ostatnie polecenie wykonane samotnie dałoby pół przelewu.',
    45: 'Partie po kilka tysięcy ułatwiają też wznowienie. Długa transakcja w PostgreSQL nie pozwala dodatkowo sprzątać starych wersji wierszy. Indeksy zostają na swoim miejscu.',
    46: 'Każde zatwierdzenie czeka na zapis dziennika na dysk, a milion czekań po ułamku milisekundy to długie minuty. Dane są bezpieczne, tylko powoli. Zatwierdzaj co kilka tysięcy.',
    47: 'Postęp zapisany osobno mógłby nie zgadzać się z danymi: numer jest, a wierszy brak, albo odwrotnie. We wspólnej transakcji oba wchodzą lub znikają razem.',
    48: 'Dwie poprawne transakcje i tak pobrałyby pieniądze dwa razy, bo dla bazy to dwa różne zlecenia. Klucz powstaje raz, przy otwarciu formularza. Drugi zapis odrzuci UNIQUE.',
    49: 'Spring owija metodę obiektem pośrednim, który pisze ten kod za Ciebie. Po RuntimeException zamiast COMMIT zrobi ROLLBACK. SAVEPOINT pojawia się dopiero przy propagation = NESTED.',
    50: 'Domyślnie cofa tylko po RuntimeException i Error, a IOException jest wyjątkiem sprawdzanym. Połowa pracy zostanie więc zapisana. Ustaw rollbackFor = Exception.class.',
    51: 'Wywołanie przez this idzie prosto do obiektu, a transakcję otwiera ten, który stoi przed nim. Błędu nie ma. Przenieś metodę do innej klasy albo oznacz tę wywoływaną z zewnątrz.',
    52: 'Dla Springa metoda skończyła się dobrze, więc połowa pracy zostanie zapisana. Rzuć wyjątek dalej. Log mówi wtedy „błąd”, a baza pokazuje częściowo wykonaną operację.',
    53: 'Np. zapis nieudanej próby przetrwa cofnięcie głównej pracy. Potrzebuje drugiego połączenia, więc przy małej puli wiele takich metod naraz może się wzajemnie zablokować.',
    54: 'Hibernate nie porównuje wtedy obiektów, a baza może odrzucić przypadkowy zapis. Tabel nie blokuje. To dobre ustawienie dla całej klasy, a zapisom dajesz osobną adnotację.',
    55: 'Serwis wie, że „złóż zamówienie” to kilka zapisów. Repozytorium zna tylko jeden z nich i zatwierdziłoby go za wcześnie. W kontrolerze transakcja objęłaby też budowanie odpowiedzi.',
    56: 'Zapisz „oczekuje”, poproś o płatność, zapisz wynik. Po błędzie zrób zwrot. ROLLBACK w Twojej bazie nie odda pieniędzy na karcie, bo tamten system o nim nie wie.',
    57: 'Np. zwrot pieniędzy, gdy magazyn odmówił. Oba zdarzenia zostają w historii, inaczej niż po ROLLBACK. Każdy krok musi mieć więc przemyślany krok odwrotny.',
    58: 'Ktoś zaczął i nie skończył, a baza musi zakładać, że jeszcze wróci. Ustaw idle_in_transaction_session_timeout. Częsta przyczyna to wywołanie innego serwera w środku metody.',
    59: 'Bez BEGIN zmiana jest od razu na stałe. „UPDATE 58214” zamiast 1 to znak na ROLLBACK. Najpierw możesz też uruchomić SELECT z tym samym warunkiem i obejrzeć wiersz.',
    60: 'Kolejne żądania zajmują połączenia, aż pula się wyczerpie i staje cała aplikacja. Baza sama nie zatwierdzi, bo nie zna Twojego zamiaru. Zakończ transakcję, zanim wstaniesz.',
    61: 'Licznik działa poza transakcją, by inni nie musieli czekać na jej koniec. Dziura nie oznacza więc skasowanego wiersza. Do numerów faktur użyj osobnej tabeli z blokadą.',
    62: 'Np. suma i lista w raporcie: między dwoma odczytami ktoś mógł coś dodać. Potrzebny jest też odpowiedni poziom izolacji. Dla jednego SELECT nie musisz nic robić.',
    63: 'Dwie transakcje naraz nie widzą swoich nowych wierszy i obie uznają login za wolny. UNIQUE zatrzyma drugą przy zapisie. Sprawdzenie w Javie zostaw dla ładnego komunikatu.',
    64: 'Druga osoba zobaczy zero zmienionych wierszy i dostanie „brak miejsc”. Sprawdzenie i zmiana są jednym ruchem. Przy osobnym SELECT obie zobaczą „1 wolne” i obie zarezerwują.',
    65: 'UPDATE … WHERE id = ? AND wersja = 3. Zero wierszy: ktoś był szybszy, odśwież dane i spróbuj ponownie. Hibernate robi to sam i zgłasza OptimisticLockException.',
    66: 'Blokady nie trzyma się przez czas, w którym człowiek myśli, bo mógł pójść na obiad. Wersja nie blokuje nikogo, tylko wykrywa konflikt. Przy ciągłych konfliktach lepsza jest krótka blokada.',
    67: 'Dopisanie na koniec pliku jest szybkie, a właściwe tabele baza zapisze później. Z tego samego dziennika korzystają kopie bazy i odtwarzanie do wybranej minuty. Haseł w nim nie szukaj.',
    68: 'Baza odpowiada „zapisane”, zanim dziennik trafi na dysk. Dla licznika odsłon może być w porządku, dla przelewów nie. Dane się nie psują, brakuje tylko ostatnich transakcji.',
    69: 'Dopiero wtedy wcześniejsze kroki mają co cofać. Test z błędem w pierwszym kroku nie wykryje braku transakcji. Sam wyjątek też niczego nie dowodzi, liczy się stan bazy.',
    70: 'Testy nie przeszkadzają sobie wtedy nawzajem. Ale nie sprawdzisz tak kodu działającego po COMMIT ani błędów wykrywanych dopiero przy zatwierdzeniu. Na to zrób test bez tej adnotacji.',
    71: 'Batch to sposób wysyłania, żeby zaoszczędzić podróży przez sieć. O wspólnym losie decyduje transakcja. Bez niej po błędzie może zostać 40 wierszy ze stu i nie wiadomo które.',
    72: 'UPDATE się skończył, ale zmianę nadal można cofnąć, więc wiersz pozostaje zajęty. Dlatego zmiany gorących wierszy rób pod koniec krótkiej transakcji. ResultSet nie ma tu nic do rzeczy.',
    73: 'Baza trzyma kilka wersji wiersza, więc czytający i piszący sobie nie przeszkadzają. Czekają tylko dwaj piszący. Niezatwierdzonej wersji PostgreSQL nie pokaże nikomu innemu.',
    74: 'Między nimi zawsze jest chwila na awarię, a zatwierdzonego nic już nie cofnie. Zapisz do jednej bazy, a drugą powiadom przez outbox. Druga dogoni pierwszą po kilku sekundach.',
    75: 'Drugie BEGIN w PostgreSQL da tylko ostrzeżenie, a w MySQL zatwierdzi pierwszą transakcję. SAVEPOINT daje to, o co zwykle chodzi: możliwość cofnięcia samej wewnętrznej części.',
    76: 'Zmiany nadal czekają na COMMIT. Przy tysiącach punktów oszczędza to pamięć. Nazwa brzmi jak zatwierdzenie i stąd pomyłka, a to tylko wyrzucenie zakładki.',
    77: 'Historia pokaże błąd i korektę. Tak działa księgowość. Po COMMIT nie ma już ROLLBACK, a punkty powrotu zniknęły. Usunięcie wpisu zataiłoby, że coś poszło źle.',
    78: 'Połączenie może paść w ostatniej chwili, a część reguł sprawdza się dopiero wtedy. Komunikat wyświetlony wcześniej bywa więc nieprawdą. Klient zamknie stronę i nie dowie się o błędzie.',
    79: 'Odpowiedź mogła zginąć po zapisie albo prośba przed nim. Obie sytuacje wyglądają tak samo. Unikalny klucz żądania pozwala bezpiecznie powtórzyć: jeśli już jest, zapis się udał.',
    80: 'Pozwala np. zapisać dwa wiersze, które wskazują na siebie. W środku reguła może być chwilowo złamana, na końcu już nie. PostgreSQL to ma, H2 i MySQL nie.',
    81: 'Dane przygotuj wcześniej, wejdź, zapisz, wyjdź. Każda dodatkowa sekunda to blokady i zajęte połączenie. Człowieka nigdy nie wpuszczaj do środka: formularz otwiera się i zapisuje osobno.',
    82: 'Blokady trwają krótko, a wiadomość dotyczy tego, co na pewno zapisano. W pozostałych układach albo inni czekają na wysyłkę, albo klient dostaje list o czymś, co cofnięto.',
    83: 'Przy READ COMMITTED każde polecenie widzi najnowsze zatwierdzone dane, a odczyt nie blokuje. Dodaj FOR UPDATE albo warunek w UPDATE. A w ACID mówi tylko „wszystko albo nic”.',
    84: 'Każdy z 99 ma własny, zakończony COMMIT. Dobre, gdy klienci są od siebie niezależni. Potrzebujesz tylko listy nieudanych, żeby do nich wrócić.',
    85: 'Granicę transakcji wyznacza reguła firmy, a nie wygoda pętli. Osobne transakcje zostawiłyby po błędzie część ludzi ze starą pensją. SAVEPOINT cofa część, a tu ma zniknąć całość.',
    86: 'Wystarczy 10 klientów naraz, by strona „stanęła”, choć baza się nudzi. Większa pula tylko przesunie granicę. Wyjmij czekanie na serwer poza transakcję.',
    87: 'Kilka procesów może brać zadania z jednej tabeli i nie wchodzić sobie w drogę. Bez tego wszystkie czekałyby na ten sam pierwszy wiersz. Do sald się nie nadaje, bo pominie konta.',
    88: 'Możesz od razu powiedzieć: „ktoś właśnie edytuje to zamówienie”. Blokadę nadal zakłada, gdy wiersz jest wolny. Zajęte pomija po cichu dopiero SKIP LOCKED.',
    89: 'Przelew tylko przenosi pieniądze. To dobry test transakcji: puść wiele przelewów naraz i porównaj sumę. Różnica znaczy, że gdzieś zapisała się tylko połowa.',
    90: 'Log nie cofa się razem z bazą. Metoda dopisała wiersz, a chwilę później inny krok zawiódł i wszystko cofnięto. Pisz „zapisane” po COMMIT, a w środku „zapisuję”.',
    91: 'Dodaj przykład przelewu do każdej litery, bo samo rozwinięcie skrótu niewiele pokazuje. Poziomy izolacji to szczegół litery I. Wspomnij, że spójność zależy też od Twoich reguł.',
    92: 'Po powrocie do punktu nadal trzeba zakończyć transakcję, a wcześniejsze zmiany żyją. Po COMMIT nie działa żaden z nich. Dobry przykład: zamówienie zostaje, a prezent nie.',
    93: 'Podobnie, gdy wyjątek zostanie połknięty albo obiekt nie jest zarządzany przez Springa. Wytłumacz przez obiekt pośredni: transakcję otwiera on, więc trzeba przez niego przejść.',
    94: 'Dwa kliknięcia to dwie poprawne transakcje, obie w całości wykonane. Potrzebny jest unikalny klucz. Pozostałe zdania są prawdziwe.',
    95: 'Szukaj wyjątku między tymi zapisami i włączonego autocommit. Jeśli płatność jest w innym systemie, wspólnej transakcji nie będzie. Potrzebujesz wtedy stanu „oczekuje” i ponowienia.',
    96: 'Procesor śpi, bo wszyscy stoją w kolejce do jednego wiersza. W PostgreSQL pokaże to pg_stat_activity i funkcja pg_blocking_pids. Znajdź pierwszego w kolejce, a nie ostatniego.',
    97: 'To znak konfliktu, a nie zepsutego kodu. Ogranicz liczbę prób i dodaj krótką losową przerwę, żeby dwie strony nie zderzyły się znowu. Ostatnie polecenie bez reszty nie ma sensu.',
    98: 'Po każdym wyjątku ROLLBACK, a powiadomienie dopiero na końcu. Sprawdzenie liczby wierszy łapie konto, którego nie ma. COMMIT w środku rozbiłby przelew na dwie części.',
    99: 'Następny kod na tym samym połączeniu może je zatwierdzić razem ze swoimi. Taki błąd pojawia się daleko od miejsca, w którym powstał. rollback() w catch zamyka sprawę od razu.',
    100: 'Do tego sprawdzaj liczbę wierszy i cofaj po każdym wyjątku. Długa transakcja zatrzymuje innych. Reguł z CHECK i UNIQUE nie zastąpi, bo to one mówią bazie, co jest błędem.',
  },
};

module.exports.nowe = [
  { po: 5, h: 'Dlaczego COMMIT przetrwa awarię', t: 'Zapis całej tabeli na dysk trwałby długo, a prąd może zgasnąć w połowie. Bazy rozwiązują to dziennikiem.\n\n1. Zmieniasz saldo. Baza poprawia wiersz w pamięci i dopisuje do dziennika krótką notatkę: „konto 1 z 100 na 70”.\n2. Robisz `COMMIT`. Baza czeka, aż notatki naprawdę trafią na dysk, i dopiero wtedy odpowiada „gotowe”.\n3. Pliki z tabelami uzupełnia później, bez pośpiechu.\n4. Gaśnie prąd. Po starcie baza czyta dziennik: zatwierdzone zmiany powtarza, a niezatwierdzone pomija.\n\nWidać stąd dwie rzeczy. Po odpowiedzi „gotowe” zmiana jest bezpieczna, nawet jeśli tabela na dysku jest jeszcze stara. I każdy `COMMIT` kosztuje jedno czekanie na dysk. Dlatego tysiąc wierszy w jednej transakcji wchodzi o wiele szybciej niż tysiąc wierszy zatwierdzanych pojedynczo.\n\nPozostaje jeden trudny przypadek: sieć zrywa się dokładnie w czasie `COMMIT`. Program nie wie, czy zmiana weszła. Nie powtarzaj w ciemno, tylko sprawdź po numerze operacji.' },
  { po: 8, h: 'Prześledź to sam: dwa połączenia patrzą na jedno konto', t: 'Połączenie A robi przelew, B tylko patrzy. Po każdym kroku pytamy oba o saldo Ali.\n\n1. **Po odjęciu 30 zł** A widzi 70, a B nadal 100. Izolacja działa.\n2. **Po `ROLLBACK`** oba widzą 100. Nie było żadnego „odwrotnego przelewu”, po prostu nic się nie stało.\n3. **Drugie podejście i `COMMIT`**: teraz także B widzi 70.\n4. **Przelew na konto 99.** Pierwsze polecenie zmieniło jeden wiersz, drugie zero. Baza nie widzi w tym błędu. Widzi go dopiero Twój warunek, który cofa całość.\n5. **Zerwane połączenie.** A odejmuje pieniądze i znika bez `COMMIT`. Baza cofa niedokończoną pracę sama.\n\nOstatni punkt sprawdzamy na H2, które przy zamknięciu cofa zmiany. Nie wszystkie sterowniki robią tak samo: Oracle przy zwykłym `close()` zatwierdza. Kończ więc transakcję zawsze sam.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:przelew;DB_CLOSE_DELAY=-1";

static int saldo(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT saldo FROM konta WHERE id = 1")) {
        r.next();
        return r.getInt(1);
    }
}

static int zmien(Connection c, int id, int ile) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("UPDATE konta SET saldo = saldo + ? WHERE id = ?")) {
        p.setInt(1, ile);
        p.setInt(2, id);
        return p.executeUpdate();
    }
}

try (Connection a = DriverManager.getConnection(ADRES); Connection b = DriverManager.getConnection(ADRES);
     Statement s = a.createStatement()) {
    s.execute("CREATE TABLE konta (id INT PRIMARY KEY, saldo INT CHECK (saldo >= 0))");
    s.execute("INSERT INTO konta VALUES (1, 100), (2, 0)");
    a.setAutoCommit(false);

    zmien(a, 1, -30);
    System.out.println("w trakcie:    A " + saldo(a) + ", B " + saldo(b));
    a.rollback();
    System.out.println("po ROLLBACK:  A " + saldo(a) + ", B " + saldo(b));

    zmien(a, 1, -30);
    zmien(a, 2, 30);
    a.commit();
    System.out.println("po COMMIT:    A " + saldo(a) + ", B " + saldo(b));

    int zabrane = zmien(a, 1, -30), oddane = zmien(a, 99, 30);
    System.out.println("na konto 99:  zabrane wiersze " + zabrane + ", oddane wiersze " + oddane);
    if (zabrane != 1 || oddane != 1) a.rollback();
    System.out.println("po cofnięciu: B " + saldo(b));

    zmien(a, 1, -30);
    a.close();                                              // bez COMMIT
    System.out.println("po zerwaniu:  B " + saldo(b));
}
// w trakcie:    A 70, B 100
// po ROLLBACK:  A 100, B 100
// po COMMIT:    A 70, B 70
// na konto 99:  zabrane wiersze 1, oddane wiersze 0
// po cofnięciu: B 70
// po zerwaniu:  B 70`,
    grafika: { plik: 't-acid', svg: ['tabele', { title: 'Cztery obietnice na jednym przelewie', alt: 'Tabela czterech liter ACID. Niepodzielność: bez niej Ala traci 30 złotych, a Olek nic nie dostaje. Spójność: bez niej saldo spada poniżej zera. Izolacja: bez niej ktoś widzi pieniądze, których chwilowo nie ma. Trwałość: bez niej zatwierdzony przelew znika po awarii.', note: 'Baza pilnuje reguł, które jej zapiszesz. Resztę sprawdzasz sam.', tables: [{ name: 'Przelew 30 zł od Ali do Olka', cols: ['obietnica', 'co by się stało bez niej', 'co ją daje'], rows: [['A: wszystko albo nic', 'Ala traci, Olek nie dostaje', 'ROLLBACK'], ['C: reguły zachowane', 'saldo spada poniżej zera', 'CHECK, klucze'], ['I: inni nie widzą połowy', 'raport bez 30 zł', 'wersje i blokady'], ['D: przetrwa awarię', 'potwierdzony przelew znika', 'dziennik na dysku']], cell: { '0,2': 'ok', '1,2': 'net', '2,2': 'vio', '3,2': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: zamówienie z prezentem', t: 'Składamy zamówienie z kilku kroków. Dwa są obowiązkowe, jeden to dodatek, a na końcu trzeba wysłać e-mail. Każdy z nich ma inne prawo do porażki.\n\n1. **`wTransakcji`** pisze `COMMIT` i `ROLLBACK` jeden raz. Reszta kodu o nich nie myśli.\n2. **Towar** jest obowiązkowy. Warunek `ile > 0` w `UPDATE` pilnuje magazynu, a zero zmienionych wierszy przerywa całość.\n3. **Prezent** to dodatek. Gdy się skończył, wracamy do `SAVEPOINT`, a zamówienie żyje dalej.\n4. **E-mail** nie wychodzi z transakcji. Zapisujemy tylko prośbę o wysłanie, w tej samej transakcji co zamówienie. Dzięki temu nigdy nie wyślesz wiadomości o zamówieniu, którego nie ma, ani nie zapomnisz o wysłaniu.\n5. **Wysyłka** to osobny krok po zatwierdzeniu. Gdy serwer pocztowy nie działa, wpisy czekają.\n6. **Trzecie zamówienie** nie ma towaru. Nie zostaje po nim nic, nawet prośba o e-mail.\n\nPunkt czwarty nosi nazwę skrzynki nadawczej (po angielsku outbox) i spotkasz go w dużych systemach.', k: String.raw`import java.sql.*;

interface Praca { void wykonaj(Connection c) throws SQLException; }

static boolean wTransakcji(Connection c, Praca praca) throws SQLException {
    c.setAutoCommit(false);
    try {
        praca.wykonaj(c);
        c.commit();
        return true;
    } catch (IllegalStateException e) {                       // nasza odmowa
        c.rollback();
        System.out.println("  cofnięte: " + e.getMessage());
        return false;
    } catch (SQLException | RuntimeException e) {             // awaria: cofnij i zgłoś dalej
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(true);
    }
}

static int zmien(Connection c, String sql, Object... wartosci) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < wartosci.length; i++) p.setObject(i + 1, wartosci[i]);
        return p.executeUpdate();
    }
}

static void wez(Connection c, String produkt) throws SQLException {
    if (zmien(c, "UPDATE magazyn SET ile = ile - 1 WHERE produkt = ? AND ile > 0", produkt) != 1) {
        throw new IllegalStateException("brak: " + produkt);
    }
}

static void zamow(Connection c, int nr, String klient) throws SQLException {
    zmien(c, "INSERT INTO zamowienia VALUES (?, ?)", nr, klient);
    wez(c, "kalosze");
    Savepoint przedPrezentem = c.setSavepoint();
    try {
        wez(c, "prezent");
    } catch (IllegalStateException e) {
        c.rollback(przedPrezentem);                           // tylko dodatek
        System.out.println("  bez prezentu");
    }
    zmien(c, "INSERT INTO do_wyslania VALUES (?, ?)", nr, klient);
}

static List<String> lista(Connection c, String sql) throws SQLException {
    List<String> wynik = new ArrayList<>();
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
        while (r.next()) wynik.add(r.getString(1));
    }
    return wynik;
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:sklep"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE magazyn (produkt VARCHAR(20) PRIMARY KEY, ile INT)");
    s.execute("INSERT INTO magazyn VALUES ('kalosze', 2), ('prezent', 1)");
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient VARCHAR(20))");
    s.execute("CREATE TABLE do_wyslania (nr INT PRIMARY KEY, klient VARCHAR(20))");

    int nr = 1;
    for (String klient : List.of("Ala", "Olek", "Ewa")) {
        int numer = nr++;
        System.out.println(klient + ":");
        System.out.println("  " + (wTransakcji(c, db -> zamow(db, numer, klient)) ? "przyjęte" : "odrzucone"));
    }
    System.out.println("zamówienia: " + lista(c, "SELECT klient FROM zamowienia ORDER BY nr"));
    System.out.println("magazyn:    " + lista(c, "SELECT produkt || ' ' || ile FROM magazyn ORDER BY produkt"));
    for (String klient : lista(c, "SELECT klient FROM do_wyslania ORDER BY nr")) {
        System.out.println("e-mail do: " + klient);           // dopiero teraz, po COMMIT
        zmien(c, "DELETE FROM do_wyslania WHERE klient = ?", klient);
    }
}
// Ala:
//   przyjęte
// Olek:
//   bez prezentu
//   przyjęte
// Ewa:
//   cofnięte: brak: kalosze
//   odrzucone
// zamówienia: [Ala, Olek]
// magazyn:    [kalosze 0, prezent 0]
// e-mail do: Ala
// e-mail do: Olek` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Połowa zmian została w bazie.** Autocommit był włączony albo polecenia szły przez dwa różne połączenia.\n- **Zmiany widać w programie, a nie widać w DBeaverze.** Zabrakło `COMMIT`.\n- **`current transaction is aborted, commands ignored`.** W PostgreSQL wcześniejsze polecenie zawiodło, a ktoś połknął wyjątek. Szukaj pierwszego błędu, a nie ostatniego.\n- **`@Transactional` nic nie robi.** Metodę wywołano z tej samej klasy albo jest prywatna.\n- **Spring zapisał mimo wyjątku.** To wyjątek sprawdzany. Dodaj `rollbackFor`.\n- **`UnexpectedRollbackException`.** Metoda w środku oznaczyła transakcję do cofnięcia, a zewnętrzna złapała wyjątek i chciała zatwierdzić.\n- **Aplikacja stoi, a baza się nudzi.** Transakcja czeka na obcy serwer i trzyma blokady.\n- **Klient dostał e-mail o zamówieniu, którego nie ma.** Wysłano go przed `COMMIT`.\n- **Pula połączeń się skończyła.** Połączenie nie wraca, bo ktoś nie zamknął go po błędzie. Użyj `try` z zasobami.' },
];
