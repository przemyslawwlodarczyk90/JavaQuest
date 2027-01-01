// 12/26 Blokowanie pesymistyczne: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Tysiąc osób klika „kup” na to samo miejsce w kinie. Z `@Version` prawie wszyscy dostaliby konflikt i próbowali od nowa. Tutaj ustawisz ich **w kolejce**.\n\nPo tej lekcji będziesz umieć:\n\n- zablokować wiersz i powiedzieć, kto wtedy czeka,\n- wybrać między czekaniem, `nowait` i `skip locked`,\n- uniknąć zakleszczenia przy kilku wierszach,\n- ocenić, czy blokada jest w ogóle potrzebna.' },
    2: { t: 'Prosisz bazę: **zablokuj ten wiersz, bo zaraz go zmienię**. Kto też chce go zmienić, czeka, aż zakończysz transakcję.\n\nZwykłe czytanie nadal działa. Czekają tylko ci, którzy chcą zmieniać lub blokować.\n\nBlokowanie optymistyczne wykrywa konflikt na końcu. Pesymistyczne nie dopuszcza do niego od początku. Płacisz za to czekaniem.' },
    3: { t: 'Bierzesz klucz, wchodzisz, a reszta stoi w kolejce. Oddajesz klucz i wchodzi następna osoba.\n\nJeśli zaśniesz w środku, **wszyscy stoją**. Dlatego transakcja z blokadą musi być krótka.\n\nA teraz dwie przymierzalnie: ty masz klucz do pierwszej i czekasz na drugą, ktoś inny odwrotnie. Nikt nie ustąpi. To zakleszczenie, do którego wrócimy.' },
    4: { t: 'Druga transakcja czeka w swoim `find`, a potem dostaje **świeże** dane. Nie ma więc konfliktu, który trzeba wykrywać i powtarzać:' },
    5: { t: 'Trzeci argument `find` dopisuje do SELECT słowa `for update`. Blokada znika przy commit lub rollback i nie da się jej oddać wcześniej. Dlatego blokuj tuż przed zmianą, a nie na początku długiej metody:' },
    6: { t: 'Wartość 0 znaczy: jeśli zajęte, zgłoś błąd od razu. W PostgreSQL Hibernate dopisze `nowait`. Użytkownik szybko dostaje odpowiedź „spróbuj za chwilę”, a wątek i połączenie nie stoją bezczynnie:' },
    7: { t: '- Zwykły `find` lub SELECT: **nie czeka**, widzi ostatnie zatwierdzone dane.\n- `find` z `PESSIMISTIC_WRITE`: czeka.\n- Zwykły UPDATE lub DELETE tego wiersza: czeka.\n- Praca na **innym** wierszu: nie czeka.\n\nTrzeci punkt działa w obie strony: każdy UPDATE sam blokuje zmieniany wiersz do końca transakcji. Kolejki i zakleszczenia zdarzają się więc także w programach, w których nikt nie napisał `LockModeType`.' },
    8: { t: 'W Hibernate 6.6 podpowiedź `lock.timeout` działa różnie:\n\n- PostgreSQL: `0` to `nowait`, `-2` to `skip locked`. Inna liczba, np. 300, jest **po cichu pomijana**.\n- H2: pomijana jest każda wartość. Baza sama zgłasza błąd po 2 sekundach.\n\nW PostgreSQL prawdziwy limit ustawisz przez `set local lock_timeout = \'300ms\'`. Domyślnie czeka bez końca. Zachowanie blokad sprawdzaj więc na tej samej bazie co w produkcji.' },
    9: { t: 'Ostatnie bilety, konta z dużym ruchem, kolejne numery faktur, kolejka zadań w tabeli.\n\nW Spring Data dopisujesz nad metodą repozytorium `@Lock(LockModeType.PESSIMISTIC_WRITE)`. Metoda serwisu, która jej używa, musi mieć `@Transactional`. Transakcja ma objąć trzy kroki: odczyt z blokadą, decyzję i zapis.' },
    10: { t: '- Obiekt był już w sesji? `find` z blokadą zablokuje wiersz, ale odda **stary** obiekt. Użyj `refresh` z blokadą.\n- Warunek sprawdzony przed blokadą może być nieaktualny. Sprawdź go **po** jej zdobyciu.\n- Blokada w czasie wołania zewnętrznej usługi zatrzymuje wszystkich.\n- Dwa wiersze w różnej kolejności to **zakleszczenie**.\n- Blokada istniejących wierszy nie zabrania dodać nowego. Zablokuj wspólny wiersz, np. salę.' },
    11: { t: 'Ola robi przelew 1 → 2, a Jan w tej samej chwili 2 → 1. Każde ma jeden wiersz i czeka na drugi. Baza przerywa jedną z transakcji. „Najpierw nadawca” wygląda na stałą zasadę, ale nadawca jest za każdym razem inny:' },
    12: { t: 'Oba przelewy zaczynają od konta 1. Drugi po prostu poczeka. Dopiero po zdobyciu obu blokad ustal, które konto jest nadawcą. Przy zapytaniu o wiele wierszy tę samą rolę gra `order by id`:' },
    13: { t: 'Chcesz **zmienić** wiersz: `PESSIMISTIC_WRITE`. To zwykle właściwy wybór.\n\nChcesz tylko, by nikt go nie zmienił, gdy czytasz: `PESSIMISTIC_READ`. W PostgreSQL kilka osób może mieć taką blokadę naraz (`for share`). H2 nie zna różnicy i robi zwykłe `for update`.\n\nCzasem nie trzeba żadnej: jedno `update … where taken = false` sprawdza i zmienia naraz. Wynik 0 znaczy, że ktoś był szybszy.' },
    15: { t: '- Zablokuj, sprawdź, zmień, zatwierdź i zrób to szybko.\n- Zwykły odczyt nie czeka, a każda zmiana tak.\n- Kilka wierszy blokuj zawsze w tej samej kolejności.\n- Ustaw limit czekania i pokaż jasny komunikat.\n- Przy rzadkich konfliktach zostań przy `@Version`.' },
  },
  o: {
    1: { A: 'Wykrywa konflikt przy zapisie', C: 'Zabrania innym czytać tabelę', D: 'Powtarza zapis po konflikcie' },
    2: { A: 'Do końca metody find', B: 'Do pierwszego flush', C: 'Do zmiany obiektu w Javie' },
    3: { B: 'with version', C: 'lock table', D: 'for read only' },
    5: { A: 'Nadpiszesz go od razu', C: 'UPDATE pominie ten wiersz', D: 'Dostaniesz konflikt wersji' },
    7: { B: 'Blokada do zamknięcia sesji', C: 'Zwykły odczyt bez blokady', D: 'Blokada do końca metody' },
    9: { A: 'Wywołać find z blokadą dwa razy', C: 'Zwiększyć limit czekania', D: 'Użyć PESSIMISTIC_READ' },
    10: { A: 'Czekaj bez limitu', B: 'Czekaj najwyżej sekundę', C: 'Pomiń zablokowane wiersze' },
    13: { A: 'Do salda konta', C: 'Do raportu sprzedaży', D: 'Do przelewu między kontami' },
    14: { A: 'Będzie czekał na każdy wiersz', B: 'Nie da się go użyć z sumą', C: 'Zakleszczy się z inną sprzedażą' },
    15: { B: 'Błąd po 300 ms', C: 'Błąd od razu', D: 'Wyjątek o złej wartości' },
    16: { A: '2 sekundy', B: '30 sekund', D: 'Nie czeka, zgłasza błąd od razu' },
    17: { A: 'Tak, limit ustawia Hibernate', C: 'Tak, bo test był na wątkach', D: 'Nie, tam błąd będzie od razu' },
    18: { A: 'Blokada trzymana zbyt długo', B: 'Wiele osób czeka na jeden wiersz', C: 'Dwie zmiany z tą samą wersją' },
    19: { B: 'Zwalnia obie blokady i czeka', C: 'Przerywa obie transakcje', D: 'Czeka, aż ktoś ją uruchomi ponownie' },
    20: { A: 'Dłużej czekać na blokadę', B: 'Użyć PESSIMISTIC_READ', D: 'Zawsze blokować najpierw nadawcę' },
    21: { A: 'Zakleszczenie', C: 'Oba dostaną wyjątek', D: 'Oba wykonają się jednocześnie' },
    22: { A: 'distinct', B: 'setMaxResults(10)', C: 'Nie da się, baza wybiera sama' },
    23: { B: 'Blokada wygaśnie w trakcie', C: 'Inni zobaczą niezatwierdzoną kwotę', D: 'Płatność zostanie cofnięta' },
    24: { A: 'Nic, czekający nie zajmują puli', B: 'Pula sama urośnie do 50', D: 'Baza przerwie 40 z nich' },
    25: { A: 'Tak, dane będą bezpieczne', C: 'Tak, z PESSIMISTIC_READ', D: 'Tak, z limitem 10 minut' },
    26: { A: 'Transakcja otwarta 10 minut', B: 'Blokada z limitem 10 minut', C: '@Version i powtórki przez 10 minut' },
    27: { B: '20', C: '2', D: '0, wszyscy będą czekać' },
    28: { A: 'Nic, blokada jest przed zapisem', B: 'Brakuje flush przed lock', D: 'lock działa tylko na nowych obiektach' },
    29: { A: 'Niczym, to ta sama blokada', C: 'Blokuje też zwykły SELECT', D: 'Pozwala innym zmieniać wiersz' },
    30: { A: 'Zgubiona zmiana', B: 'Obie zapiszą się po kolei', C: 'Konflikt wersji' },
    31: { B: 'for share', C: 'Zwykły SELECT', D: 'Wyjątek o nieznanym trybie' },
    32: { A: 'Nie, sala jest zajęta', B: 'Nie, INSERT też poczeka', D: 'Tak, ale dopiero po commit' },
    33: { A: 'Wszystkie rezerwacje sali', C: 'Ostatnią rezerwację', D: 'Nic, count wystarczy' },
    34: { A: 'Gdy zmieniasz dwa konta naraz', B: 'Gdy trzeba zapytać inną usługę', C: 'Gdy encja ma @Version' },
    35: { B: 'Miejsce zostało zajęte przez nas', C: 'Wiersz jest zablokowany', D: 'Zapytanie miało błąd składni' },
    36: { A: 'Nie, każdy serwer ma własne', B: 'Tylko z pamięcią rozproszoną', D: 'Tak, jeśli mają wspólną sesję' },
    37: { A: 'Wiersz zostanie zablokowany na stałe', C: 'Zmiany zostaną zatwierdzone', D: 'Blokadę przejmie drugi serwer' },
    38: { A: '@Version', B: '@Modifying', C: '@Transactional(timeout = 5)' },
    39: { B: 'Blokada potrwa do końca metody', C: 'Blokada zostanie do zamknięcia sesji', D: 'Spring sam doda transakcję do serwisu' },
    40: { A: 'Dopisać for update w HQL', B: 'Nie da się, tylko przez find', D: 'Wywołać lock() na całej liście' },
    41: { A: 'Wszystkie policzone wiersze', C: 'Cała tabela', D: 'Pierwszy wiersz' },
    42: { A: 'Tylko z tabeli głównej', B: 'Tylko z dołączonej tabeli', C: 'Wszystkie wiersze obu tabel' },
    43: { B: 'Nic, blokada jest po odczycie', C: 'Poprawność wyniku', D: 'Tylko pierwsze wykonanie' },
    44: { A: 'PESSIMISTIC_WRITE', B: 'PESSIMISTIC_READ', D: 'Blokady całej tabeli' },
    45: { A: '@Version z powtórkami', C: 'Sprawdzenie w Javie przed zapisem', D: 'PESSIMISTIC_READ' },
    46: { A: 'Nie, Hibernate zgłosi wyjątek', B: 'Nie, blokada wyłącza wersję', C: 'Tak, ale wersja nie rośnie' },
    47: { B: 'Dostaniesz stary obiekt', C: 'Obiekt sam się odświeży', D: 'Druga transakcja się cofnie' },
    48: { A: 'Zwiększa wersję bez blokady', B: 'Blokuje wiersz i zeruje wersję', D: 'Wymusza blokadę zajętego wiersza' },
    49: { A: 'Dwie transakcje dostaną ten sam numer', C: 'Sekwencja blokuje tabelę', D: 'Sekwencja nie zna kolejności' },
    50: { A: 'Dwa zapytania więcej w całym dniu', B: 'Numery mogą się powtórzyć', C: 'Po rollback zostają dziury' },
    51: { B: 'Dokończyć w tej samej transakcji', C: 'Zwolnić blokadę i zapisać resztę', D: 'Zwiększyć limit czekania' },
    52: { A: 'Nic, baza sama je rozwiązuje', B: 'Wydłużę limit czekania', D: 'Zamienię blokady na PESSIMISTIC_READ' },
    53: { A: 'Nie, UPDATE nie blokuje', C: 'Nie, bez blokad jest konflikt wersji', D: 'Tak, ale tylko przy odczycie' },
    54: { A: 'Wysyła mniej poleceń UPDATE', B: 'Blokuje wiersze przed flush', C: 'Wysyła UPDATE w osobnych transakcjach' },
    55: { B: 'Thread.sleep(100) w obu', C: 'synchronized na metodzie', D: 'Większa liczba wątków' },
    56: { A: 'Nic, taki test jest poprawny', B: 'Drugi wątek używa tej samej sesji', D: '@Transactional wyłącza blokady' },
    57: { A: 'Treść wyjątku z bazy', C: '„Błąd serwera, kod 500”', D: 'Informację, że zapis się udał' },
    58: { A: 'W tej samej transakcji', B: 'W tej samej sesji, po clear()', C: 'Od razu, bez przerwy i bez limitu' },
    59: { B: 'Kurs przestanie się zmieniać', C: 'Zwykłe odczyty EUR się zatrzymają', D: 'for update nie działa na słownikach' },
    60: { A: 'Nic, to różne tabele', B: 'Dodacie @Version do obu', D: 'Zwiększycie limit czekania' },
    61: { A: 'Tak, bo zaczyna się od odczytu', C: 'Tak, blokada będzie lżejsza', D: 'Nie, Hibernate pominie wtedy commit' },
    62: { A: 'Uruchomić je o różnych godzinach', B: 'Użyć synchronized w zadaniu', C: 'Sprawdzić w Javie, kto był pierwszy' },
    63: { B: 'Przepadnie, bo było pobrane', C: 'Zostanie zablokowane do restartu bazy', D: 'Wykona się dwa razy od razu' },
    64: { A: 'Tak, inaczej ktoś weźmie to zadanie', B: 'Tak, ale z nowait', D: 'Tak, z PESSIMISTIC_READ' },
    65: { A: 'Zakłada, że zapis się nie uda', C: 'Działa wolniej od optymistycznego', D: 'Pokazuje dane ze starej wersji' },
    66: { A: 'PESSIMISTIC_WRITE', B: 'PESSIMISTIC_READ', C: 'Blokada całej tabeli' },
    67: { B: 'Około 10', C: 'Około 1000', D: 'Tyle, ile jest wątków' },
    68: { A: 'Dodać wątki', B: 'Zwiększyć pulę połączeń', D: 'Wydłużyć limit czekania' },
    69: { A: 'Żeby suma liczyła się szybciej', C: 'Żeby uniknąć blokad w ogóle', D: 'Żeby licznik nie przekroczył zakresu' },
    70: { A: 'W statystykach Hibernate', B: 'W planie zapytania z EXPLAIN', C: 'W kolumnie version' },
    71: { B: 'Czy procesor nie jest za wolny', C: 'Czy brakuje indeksu', D: 'Czy śmieciarka nie działa za często' },
    72: { A: 'Nic, konsola zatwierdza od razu', B: 'Baza cofnie zmianę po minucie', D: 'Nikt nie może czytać tej tabeli' },
    73: { A: 'Blokuje wiersz i odświeża pola', C: 'Blokuje obiekt w Javie dla wątków', D: 'Zwiększa wersję obiektu' },
    74: { A: 'Zginie jedna ze zmian', B: 'Panel zapisze zmianę przed kasą', C: 'Kasa dostanie konflikt wersji' },
    75: { B: 'Nie czeka, usuwa od razu', C: 'Bo najpierw czyta cały wiersz', D: 'Bo sprawdza klucze obce' },
    76: { A: 'Tak, opisuje je standard SQL', B: 'Tak, Hibernate je ujednolica', D: 'Tak, jeśli poziom izolacji jest ten sam' },
    77: { A: 'Tak, przez klucz obcy', C: 'Tak, jeśli jest cascade', D: 'Tylko te wczytane do sesji' },
    78: { A: 'Baza zatrzyma jego zmianę', B: 'Hibernate założy blokadę za niego', C: 'Dostanie konflikt wersji' },
    79: { B: 'find z blokadą w pętli', C: 'Zapytanie z setLockMode i pętla', D: 'Blokada tabeli na czas pętli' },
    80: { A: 'Istniejące rezerwacje pokoju', B: 'Wiersz klienta', D: 'Nową rezerwację zaraz po dodaniu' },
    81: { A: 'Tak, wszyscy zdążą', C: 'Tak, jeśli wynosi 60 s', D: 'Nie, bo zwiększa liczbę zakleszczeń' },
    82: { A: 'Bez limitu', B: '10 minut', C: 'Tyle, ile trwa sesja HTTP' },
    83: { B: 'Dostanie wiersz, to ten sam wątek', C: 'Przejmie blokadę zewnętrznej', D: 'Zatwierdzi najpierw zewnętrzną' },
    84: { A: 'Obie transakcje mają jedną sesję', B: 'Wykrywa tylko pary różnych tabel', D: 'Wykrywa tylko zapytania SELECT' },
    85: { A: 'Czyta wiersze i od razu je zmienia', C: 'Czyta wiersze i zabrania je czytać', D: 'Czyta wiersze i podnosi ich wersję' },
    86: { A: 'Dłuższy limit czekania', B: 'Wyższy poziom izolacji', C: 'Blokada całej tabeli przy każdym zapisie' },
    87: { B: 'FOR UPDATE NOWAIT', C: 'SELECT bez blokady i UPDATE', D: 'LOCK TABLE' },
    88: { A: 'Może zgubić zmianę', B: 'Wymaga kolumny z wersją', D: 'Działa tylko na jednym serwerze' },
    89: { A: 'Dobrze, dane będą aktualne', C: 'Zmień na PESSIMISTIC_READ', D: 'Dodaj nowait' },
    90: { A: 'W porządku, kolejność jest stała', B: 'Zamień na kolejność to, from', C: 'Wystarczy zablokować nadawcę' },
    91: { B: 'W porządku, rollback cofnie list', C: 'Wyślij go przed blokadą', D: 'Dodaj limit czasu 60 s' },
    92: { A: 'Od zwiększenia puli połączeń', B: 'Od indeksu na kolumnie version', D: 'Od wydłużenia limitu czekania' },
    93: { A: '100 ms', C: 'Około 0,4 s', D: 'Około 40 s' },
    94: { A: 'Mniej kolumn w UPDATE', B: 'Krótszy tekst zapytania', C: 'Rekord zamiast encji' },
    95: { B: 'Nie, blokada gwarantuje stary stan', C: 'Nie, wystarczy sprawdzić przed nią', D: 'Tylko przy PESSIMISTIC_READ' },
    96: { A: 'Baza zatrzymuje także zwykłe odczyty', B: 'Konflikty przestają się zdarzać', D: 'Hibernate sam powtarza transakcje' },
    97: { A: 'Przy każdym odczycie encji', C: 'Po jednej na każdą transakcję', D: 'Po jednej na każdą encję' },
    98: { A: 'zwykły SELECT: czeka na blokadę', B: 'nowait: czeka 2 sekundy', C: 'skip locked: zgłasza wyjątek' },
    99: { B: 'Blokada działa też bez transakcji', C: 'Blokada wiersza zamyka całą tabelę', D: 'lock.timeout działa wszędzie tak samo' },
    100: { A: 'Sprawdź, zablokuj, zmień i poczekaj na klienta', B: 'Blokuj na zapas, a konfliktów nie będzie', D: 'Zastąp @Version blokadami we wszystkich encjach' },
  },
  w: {
    1: 'Pierwsza transakcja bierze wiersz, a pozostałe ustawiają się w kolejce. Konflikt w ogóle nie powstaje, więc nie trzeba go wykrywać. Czytać nadal może każdy.',
    2: 'Nie zwolnisz jej wcześniej, więc transakcja ma być krótka. flush tylko wysyła SQL, a koniec metody find niczego nie zatwierdza. Liczy się koniec transakcji.',
    3: 'W PostgreSQL Hibernate 6 napisze for no key update, a działa to podobnie. Zobaczysz to w logu SQL. To najprostszy sposób, by sprawdzić, czy blokada działa.',
    4: 'Zwykły odczyt nie czeka i widzi ostatnią zatwierdzoną kwotę. Blokada nie zatrzymuje więc całej aplikacji, tylko tych, którzy chcą zmieniać ten sam wiersz.',
    5: 'Każda zmiana wymaga wiersza na wyłączność, nawet bez LockModeType. Dlatego jedna metoda z blokadą chroni także przed kodem, który o niej nie wie.',
    6: 'Blokada dotyczy jednego wiersza, a nie całej tabeli. Tysiąc osób może więc pracować na tysiącu kont. Kolejka powstaje tylko tam, gdzie wiersz jest wspólny.',
    7: 'Blokada trwa do końca transakcji, więc bez niej nie ma sensu. Hibernate mówi o tym wprost, zamiast udawać, że wiersz jest chroniony. Użyj inTransaction.',
    8: 'Wiersz jest zablokowany, ale find oddaje obiekt z pamięci sesji. Decyzja na podstawie tej kwoty byłaby błędna mimo blokady. Potrzebny jest refresh z blokadą.',
    9: 'Zasada: najpierw blokada, potem czytanie i decyzja. Drugie find z blokadą odda ten sam obiekt z pamięci, a limit czekania nie ma tu znaczenia.',
    10: 'Użytkownik szybko dostaje odpowiedź „spróbuj później”, a wątek nie stoi bezczynnie. Pomijanie zajętych wierszy to inna opcja: skip locked.',
    11: 'Baza nie czeka ani chwili i zgłasza, że wiersz jest zajęty. Bez nowait to samo zapytanie stałoby w kolejce, aż pierwsza transakcja się skończy.',
    12: 'Zablokowane wiersze są po prostu pomijane, bez błędu i bez czekania. Wynik jest więc celowo niepełny. Do pracy, w której liczy się każdy wiersz, to zły wybór.',
    13: 'Każdy pracownik bierze inne zadanie i nikt na nikogo nie czeka. Saldo i przelew wymagają konkretnego wiersza, więc pominięcie go byłoby błędem.',
    14: 'Suma wyjdzie za mała i nic cię nie ostrzeże. Raport ma liczyć wszystko. Zwykły odczyt i tak nie czeka na blokady, więc raport nie potrzebuje żadnej sztuczki.',
    15: 'Hibernate 6.6 dla PostgreSQL rozumie tylko 0 (nowait) i -2 (skip locked). Resztę ustaw przez lock_timeout w bazie. Bez tego zapytanie czeka bez końca.',
    16: 'Dlatego na produkcji ustaw lock_timeout, choćby na kilka sekund. 2 sekundy to zachowanie H2, więc test na H2 daje złudne poczucie bezpieczeństwa.',
    17: 'Limit 2 sekund ustawiła baza H2, a nie Hibernate. Zachowanie blokad testuj na tej samej bazie co w produkcji, np. przez Testcontainers.',
    18: 'Każda trzyma wiersz potrzebny drugiej, więc żadna nie skończy. Zwykła kolejka to co innego: tam pierwsza kiedyś zwolni wiersz i reszta ruszy.',
    19: 'Przerwana dostaje wyjątek i rollback, a druga idzie dalej. Można ją powtórzyć. Dane są spójne, bo cofa się całość, a nie jeden krok.',
    20: 'Np. od mniejszego numeru. „Najpierw nadawca” to właśnie dwie różne kolejności, bo nadawca za każdym razem jest inny. Dłuższe czekanie niczego nie rozplącze.',
    21: 'Oba zaczynają od konta 1, więc tylko jeden wejdzie dalej. Drugi nie trzyma jeszcze żadnego wiersza, więc nikogo nie blokuje. Kierunek przelewu nie ma znaczenia.',
    22: 'Dwa zapytania bez order by mogą blokować wiersze w różnej kolejności i się zakleszczyć. To samo dotyczy pętli z find: posortuj numery przed pętlą.',
    23: 'Blokada nie wygaśnie sama, więc każda następna osoba czeka coraz dłużej. Zawołaj usługę przed blokadą albo po niej, a w bazie zapisz tylko wynik.',
    24: 'Jeden oblegany wiersz może w ten sposób zatrzymać całą aplikację, także strony bez żadnych blokad. Większa pula przesunie granicę. Lepiej krócej czekać.',
    25: 'Blokada żyje w transakcji, a transakcja nie może czekać na człowieka. Ktoś zamknie kartę i wiersz zostanie zajęty. Wersja sprawdzi konflikt dopiero przy zapisie.',
    26: 'Rezerwacja to zwykłe dane, a blokada chroni tylko chwilę ich zapisu. Gdy czas minie, miejsce jest wolne samo z siebie, bo warunek porównuje datę.',
    27: 'Druga osoba po czekaniu zobaczy już zajęte miejsce i odpadnie na sprawdzeniu. Ważne, by sprawdzać po zdobyciu blokady. Sprawdzenie wcześniej wpuściłoby kilka osób.',
    28: 'Kolejność ma być odwrotna: blokada, świeży odczyt, sprawdzenie. Między if a lock ktoś mógł zająć miejsce, a obiekt w sesji nadal pokazuje „wolne”.',
    29: 'To for share: razem czytają, ale nikt nie zmienia. Zwykły SELECT nie czeka przy żadnej z tych blokad. Przydaje się rzadko, zwykle potrzebujesz WRITE.',
    30: 'Każda czeka, aż druga odda swoją blokadę, a żadna jej nie odda. Planujesz zmianę? Od razu weź WRITE, wtedy druga poczeka już na początku.',
    31: 'Dlatego na H2 nie sprawdzisz, że kilka osób czyta naraz. Test współdzielonej blokady uruchom na PostgreSQL. Wyjątku nie będzie, więc łatwo tę różnicę przeoczyć.',
    32: 'Nie da się zablokować wiersza, którego jeszcze nie ma. INSERT nie dotyka istniejących rezerwacji, więc nie czeka. Zablokuj wspólny wiersz sali.',
    33: 'Wszyscy ustawiają się w kolejce do jednej sali i liczą po kolei. Blokada rezerwacji nie zatrzyma dodania nowej, a sam count nie zatrzyma nikogo.',
    34: 'Np. update Seat set takenBy = :p where id = 1 and takenBy is null. Baza sprawdza i zmienia w jednym kroku, więc nikt nie wejdzie pomiędzy.',
    35: 'Liczba zmienionych wierszy mówi, czy warunek był spełniony. To nie błąd, więc wyjątku nie będzie. Musisz sam sprawdzić wynik i powiedzieć klientowi, że się spóźnił.',
    36: 'synchronized działa tylko w jednym programie, a wiersz w bazie jest wspólny. Dlatego blokady w bazie nadają się też do zadań uruchamianych na kilku serwerach.',
    37: 'Transakcja bez połączenia nie może się zatwierdzić, więc jej zmiany znikną. Przy zerwanej sieci może to chwilę potrwać, więc przydają się limity czasu.',
    38: 'Metoda musi działać w transakcji, zwykle otwartej w serwisie. Limit czasu transakcji sam niczego nie blokuje, a @Version to metoda optymistyczna.',
    39: 'Transakcja musi objąć odczyt, decyzję i zapis. Gdy kończy się razem z metodą repozytorium, blokada znika, zanim serwis cokolwiek zrobi.',
    40: 'Hibernate dopisze for update na końcu SELECT. Dodaj order by, by kolejność blokowania była stała. Wpisanie for update w tekst HQL skończy się błędem składni.',
    41: 'Sprawdziliśmy to w logu SQL. Wynik count to liczba, a nie wiersz do zablokowania. Chcesz pilnować limitu? Zablokuj wspólny wiersz i dopiero wtedy licz.',
    42: 'Blokuj jak najmniej: im więcej wierszy, tym więcej czekania. Niepasujące wiersze zostają wolne. Jeśli wystarczy jeden wiersz główny, zablokuj go osobno, bez złączenia.',
    43: 'Wolne zapytanie to dłuższa transakcja. W MySQL zablokuje też wiersze, które tylko przejrzało. Wynik będzie poprawny, więc kłopot widać dopiero pod ruchem.',
    44: 'Nie ma sensu, by wszyscy czekali z powodu czegoś tak rzadkiego. Raz na tydzień ktoś powtórzy zapis. Koszt to jedna kolumna zamiast kolejki.',
    45: 'Przy @Version prawie każda próba kończy się konfliktem i marnuje pracę. Warunkowe UPDATE jest tu najszybsze: jedno polecenie, a wynik 0 znaczy „za późno”.',
    46: 'Blokada chroni gorący moment, a wersja zmiany z formularzy, gdy między odczytem a zapisem nie ma transakcji. Numer rośnie przy tym tak jak zawsze.',
    47: 'Warunek na wersję wykrywa starość. Bez @Version dostałbyś stary obiekt bez ostrzeżenia. To dobry powód, by mieć wersję nawet tam, gdzie używasz blokad.',
    48: 'Przydaje się, gdy zmieniasz pozycje, a chcesz ostrzec czytających zamówienie. Zwykła blokada znika bez śladu, a nowy numer zostaje i ujawni konflikt później.',
    49: 'Sekwencja nie cofa się razem z transakcją, więc zostaje dziura. Za to nigdy się nie powtarza i jest szybka. Wiersz z licznikiem cofa się razem z transakcją.',
    50: 'Każdy czeka na licznik aż do cudzego commit. Blokuj go na samym końcu transakcji, by kolejka szła szybciej. Gdy dziury są dozwolone, wybierz sekwencję.',
    51: 'Transakcja została wycofana, więc nie ma czego dokańczać. Zacznij od nowa, z limitem prób. Limit czekania nic tu nie zmieni, bo to nie był zwykły zator.',
    52: 'Log bazy pokaże oba zapytania. To najlepszy trop. Baza rozplątała sytuację, ale czyjaś praca przepadła, więc powtórka jest potrzebna. Potem popraw kolejność.',
    53: 'Dwie transakcje zmieniające te same wiersze w innej kolejności wystarczą. Blokada z UPDATE też trwa do końca transakcji. Pomaga ta sama zasada: stała kolejność.',
    54: 'Stała kolejność zmian to mniej wzajemnego czekania. Liczba poleceń i transakcja się nie zmieniają. Dodatkowo podobne UPDATE stoją obok siebie, więc paczki są większe.',
    55: 'Bariera przepuści wątki dopiero wtedy, gdy oba do niej dojdą. sleep działa „zwykle”, więc test czasem padnie bez powodu. synchronized w ogóle usunie współbieżność.',
    56: 'Zatwierdź dane przed uruchomieniem wątków i posprzątaj po teście. Drugi wątek ma własną transakcję i widzi tylko to, co zatwierdzone, a test na końcu robi rollback.',
    57: 'Komunikat ma powiedzieć, co się dzieje i co można zrobić. Kod 500 sugeruje awarię, a wszystko działa jak trzeba: ktoś był po prostu pierwszy.',
    58: 'PostgreSQL po błędzie odrzuca dalsze polecenia w tej samej transakcji. clear() tego nie naprawi. Bez przerwy trafisz zapewne na ten sam zajęty wiersz.',
    59: 'Dwa zupełnie różne zakupy czekają na siebie bez powodu. Nie blokuj wspólnych słowników. Wystarczy je odczytać, bo zwykły odczyt nikogo nie zatrzymuje.',
    60: 'Kolejność obowiązuje też między różnymi tabelami. Zapiszcie ją w jednym miejscu, np. zamówienie przed magazynem. Dłuższe czekanie nie rozwiąże zakleszczenia.',
    61: 'Blokujesz po to, by coś zmienić, więc użyj zwykłej transakcji. H2 może na to pozwolić, więc błąd wyjdzie dopiero na produkcyjnej bazie.',
    62: 'Tak działa m.in. biblioteka ShedLock: wygrywa ten, kto zdobył wiersz. synchronized działa w jednym programie, a serwery są trzy. Różne godziny dadzą trzy wykonania.',
    63: 'To zaleta kolejki w tabeli: status zmienia się dopiero przy commit. Uwaga: jeśli zadanie zdążyło np. wysłać e-mail, wyśle go drugi raz.',
    64: 'Długa transakcja szkodzi bazie, np. PostgreSQL nie może sprzątać starych wersji wierszy. Zapisany czas pozwoli innym przejąć zadanie, gdy pracownik padnie.',
    65: 'Dlatego zabezpiecza się z góry, zanim zacznie czytać. Nie znaczy to, że jest gorsze: przy obleganym wierszu kolejka bywa szybsza niż ciągłe powtórki.',
    66: 'Nikt nie czeka, a powtórka zdarza się od święta. Przy częstych konfliktach byłoby odwrotnie: powtórki zjadłyby cały zysk i wygrałaby kolejka.',
    67: '1000 ms / 10 ms = 100, bo na jednym wierszu transakcje idą po kolei. Więcej wątków tu nie pomoże, tylko wydłuży kolejkę.',
    68: 'Przy 2 ms zmieści się około 500 na sekundę. Podział wiersza daje kilka kolejek obok siebie. Wątki i pula tylko wpuszczą więcej osób do tej samej kolejki.',
    69: 'Wynik to suma 10 wierszy, a każdy z nich ma własną kolejkę. Odczyt jest przez to trochę droższy. Opłaca się, gdy zmian jest bardzo dużo.',
    70: 'Pokażą czekające zapytanie i proces, który trzyma blokadę. EXPLAIN opisuje plan jednego zapytania, a nie to, kto na kogo czeka. Zapisz ten sposób na czas awarii.',
    71: 'Czekanie nie zużywa procesora. Ktoś mógł zostawić otwartą transakcję. Brak indeksu albo zajęta śmieciarka wyglądają odwrotnie: procesor pracuje na pełnych obrotach.',
    72: 'Zmiana czeka na commit, a wiersz jest zajęty. Czytać można dalej. Pomaga idle_in_transaction_session_timeout w PostgreSQL, który kończy takie zapomniane transakcje.',
    73: 'Nazwa nic nie mówi o starych danych, więc łatwo się pomylić. Świeże pola daje refresh z trybem blokady. Dopiero po nim sprawdzaj warunki.',
    74: 'UPDATE z panelu stanie w kolejce, a potem nie trafi w swoją wersję. Oba sposoby dobrze ze sobą działają: kasa ma pierwszeństwo, a nic nie ginie po cichu.',
    75: 'Reguła dotyczy UPDATE, DELETE i SELECT … FOR UPDATE. Gdyby DELETE nie czekał, pierwsza transakcja zmieniałaby wiersz, którego już nie ma.',
    76: 'Hibernate ujednolica zapis w Javie, ale nie zachowanie bazy. SQLite pozwala np. tylko jednemu na raz pisać do całej bazy. Testuj na tej, której używasz.',
    77: 'Wystarczy umowa: kto zmienia pozycje, najpierw blokuje zamówienie. Jeden wiersz pilnuje wtedy całej grupy. Kaskada dotyczy zapisu i usuwania, a nie blokad.',
    78: 'Baza nie zna waszej umowy, więc nic go nie zatrzyma. Zamknij zmianę pozycji w jednej metodzie serwisu, by nikt nie poszedł bokiem.',
    79: 'Porcje skracają czas, w którym inni czekają, bo każdy UPDATE blokuje zmienione wiersze do commit. Pętla z find wydłużyłaby to z sekund do minut.',
    80: 'Nowej rezerwacji nie da się zablokować, zanim powstanie, a pokój już istnieje. PostgreSQL ma też EXCLUDE, które zabroni nakładania się terminów.',
    81: 'Klient i tak zamknie stronę, a czekający zajmują połączenia. Skróć transakcję. Limit jest potrzebny jako bezpiecznik, a nie jako rozwiązanie.',
    82: 'Po tym czasie lepszy jest jasny komunikat niż kręcące się kółko. Nocne zadanie może czekać dłużej, bo nikt nie patrzy na ekran.',
    83: 'To osobna transakcja z osobnym połączeniem, a zewnętrzna nie skończy się przed nią. Ten sam wątek nic tu nie zmienia, bo blokada należy do transakcji.',
    84: 'Baza widzi tylko jedną czekającą, a druga wygląda na bezczynną. Nie ma więc dwóch, które czekają na siebie. Ratuje lock_timeout albo rezygnacja z REQUIRES_NEW.',
    85: 'Dodaj, że zwykłe odczyty nadal działają, a czekają tylko zmiany i inne blokady. Samo polecenie niczego nie zmienia, więc potem potrzebny jest UPDATE.',
    86: 'Dodaj powtórkę, bo zupełnie wykluczyć go trudno. Limit czekania skraca kłopot, ale mu nie zapobiega. Podaj przykład dwóch przelewów w przeciwne strony.',
    87: 'Pracownicy biorą różne wiersze, a awaria oddaje zadanie do kolejki. Sam SELECT bez blokady wyda to samo zadanie kilku osobom, a nowait będzie ciągle zgłaszał błędy.',
    88: 'Za brak konfliktów płacisz kolejką, więc transakcje muszą być krótkie. Wspomnij też o zajętych połączeniach. Zmian ta metoda nie gubi i działa na wielu serwerach.',
    89: 'Blokuj tylko wtedy, gdy zaraz coś zmienisz. Zwykły odczyt i tak pokazuje ostatnie zatwierdzone dane. READ także zatrzymałby zmiany, choć nikt nic nie zapisuje.',
    90: 'Kolejność zależy od kierunku, więc wcale nie jest stała. Blokuj od mniejszego numeru, a dopiero potem ustal, które konto jest które.',
    91: 'Wolny serwer poczty zatrzymałby kolejkę, a rollback nie cofnie wysłanego listu. Wysłany przed blokadą też byłby zły, bo zakup może się jeszcze nie udać.',
    92: 'Czas czekania to długość kolejki razy czas jednej transakcji. Większa pula wpuści więcej czekających, a dłuższy limit każe im stać jeszcze dłużej.',
    93: '40 × 100 ms = 4000 ms. Skrócenie transakcji do 10 ms da 0,4 s, choć kolejka jest ta sama. Dlatego liczy się każda milisekunda pod blokadą.',
    94: 'Sieć to milisekundy lub sekundy, reszta to ułamki. Zmierz czas od zdobycia blokady do commit i zobacz, co zajmuje najwięcej. Zwykle to nie SQL.',
    95: 'Zablokowane miejsce może być już zajęte przez osobę, na którą czekałeś. Blokada gwarantuje tylko, że od tej chwili nic się nie zmieni.',
    96: 'W PostgreSQL trzeba wtedy obsłużyć powtórki, bo Hibernate ich nie zrobi. Kolejki nie ma, ale przy obleganym wierszu dużo transakcji pójdzie na marne.',
    97: 'Reszta wystarczy z @Version albo pojedynczym UPDATE. Zacznij od wierszy, o które ktoś się bije: ostatnie miejsce, licznik, stan magazynu.',
    98: 'Zwykły SELECT nie czeka, nowait zgłasza błąd, a skip locked pomija wiersz. Tylko koniec transakcji, commit albo rollback, oddaje blokadę.',
    99: 'Dlatego zakleszczenia zdarzają się też bez LockModeType. Pozostałe zdania są fałszywe: potrzebna jest transakcja, zajęty jest wiersz, a limit zależy od bazy.',
    100: 'A gdy blokujesz kilka wierszy, rób to zawsze w tej samej kolejności. Sprawdzenie jest po blokadzie, a na człowieka transakcja nigdy nie czeka.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: kto czeka, a kto nie?', t: 'Wątek A blokuje konto 1 i zmienia je ze 100 na 150, ale jeszcze nie zatwierdza. Wtedy wchodzi wątek B i próbuje kilku rzeczy.\n\n1. **Zwykły odczyt konta 1.** Nie czeka. Widzi 100, czyli ostatnie zatwierdzone dane.\n2. **Blokada konta 2.** Nie czeka, bo to inny wiersz.\n3. **Blokada konta 1.** Tutaj B staje w kolejce.\n4. **A zatwierdza.** Dopiero teraz B rusza dalej. Dlatego „A oddaje” jest na liście przed „B ma blokadę”.\n5. **Stary obiekt.** B czytał konto wcześniej, więc `find` z blokadą oddaje obiekt z pamięci sesji, nadal ze 100. Gdyby B dodał teraz 50, wpłata A by zniknęła.\n6. **`refresh` z blokadą.** Wczytuje 150. Od tej chwili można bezpiecznie liczyć.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Account {
    @Id Integer id;
    int money;
    Account() { }
    Account(Integer id, int money) { this.id = id; this.money = money; }
}

static final List<String> LOG = Collections.synchronizedList(new ArrayList<>());
static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Account.class);
factory.inTransaction(session -> {
    session.persist(new Account(1, 100));
    session.persist(new Account(2, 100));
});

CountDownLatch locked = new CountDownLatch(1), waiting = new CountDownLatch(1);
Thread a = Thread.ofPlatform().start(() -> factory.inTransaction(session -> {
    session.find(Account.class, 1, LockModeType.PESSIMISTIC_WRITE).money = 150;
    session.flush();
    LOG.add("A: zablokowal konto 1");
    locked.countDown();
    try {
        waiting.await();
        Thread.sleep(300);                                      // B stoi teraz w kolejce
    } catch (InterruptedException e) {
        throw new IllegalStateException(e);
    }
    LOG.add("A: oddaje blokade");
}));

locked.await();
Thread b = Thread.ofPlatform().start(() -> factory.inTransaction(session -> {
    LOG.add("B: zwykly odczyt " + session.find(Account.class, 1).money);
    session.find(Account.class, 2, LockModeType.PESSIMISTIC_WRITE);
    LOG.add("B: zablokowal konto 2");
    waiting.countDown();
    Account account = session.find(Account.class, 1, LockModeType.PESSIMISTIC_WRITE);       // czeka
    LOG.add("B: ma blokade konta 1, obiekt pokazuje " + account.money);
    session.refresh(account, LockModeType.PESSIMISTIC_WRITE);
    LOG.add("B: po refresh " + account.money);
}));
a.join();
b.join();
LOG.forEach(System.out::println);
factory.close();
// Wynik:
// A: zablokowal konto 1
// B: zwykly odczyt 100
// B: zablokowal konto 2
// A: oddaje blokade
// B: ma blokade konta 1, obiekt pokazuje 100
// B: po refresh 150`,
    grafika: { plik: 'optymistycznie-czy', svg: ['tabele', { title: 'Wersja, blokada czy jedno polecenie?', alt: 'Porównanie trzech sposobów ochrony wiersza: Version, PESSIMISTIC_WRITE i jedno polecenie update z warunkiem. Porównano czekanie, powtarzanie, regułę w Javie, ruch i przykład.', note: 'Zacznij od prawej strony: czy wystarczy jedno polecenie?', tables: [{ name: 'Trzy sposoby na ten sam kłopot', cols: ['pytanie', '@Version', 'PESSIMISTIC_WRITE', 'jedno update'], rows: [['czy ktoś czeka?', 'nie', 'tak', 'bardzo krótko'], ['czy trzeba powtarzać?', 'tak', 'nie', 'nie'], ['reguły w Javie', 'tak', 'tak', 'tylko warunek w SQL'], ['duży tłok', 'dużo konfliktów', 'kolejka', 'dobrze'], ['człowiek przy formularzu', 'dobrze', 'nigdy', 'nie dotyczy']], cell: { '0,1': 'ok', '0,2': 'host', '0,3': 'ok', '1,1': 'host', '1,2': 'ok', '1,3': 'ok', '2,1': 'ok', '2,2': 'ok', '2,3': 'host', '3,1': 'no', '3,2': 'ok', '3,3': 'ok', '4,1': 'ok', '4,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: kino i przelewy', t: 'Dwudziestu chętnych kupuje bilety na seans z pięcioma miejscami. Potem dwa wątki robią przelewy w przeciwne strony. Wszystko dzieje się naraz, a wynik musi być zawsze taki sam.\n\n1. **Blokujemy seans, a nie miejsce.** Nowych biletów jeszcze nie ma, więc nie ma czego blokować. Seans jest wspólnym wierszem, przy którym wszyscy stają w kolejce.\n2. **Liczymy po zdobyciu blokady.** Policzone wcześniej mogłoby być nieaktualne.\n3. **Brak miejsc** to zwykła odpowiedź `false`, a nie wyjątek.\n4. **Przelewy** biorą konta zawsze od mniejszego numeru. Dwieście przelewów w obie strony kończy się bez zakleszczenia.\n5. **Suma na kontach** się nie zmienia. To najprostszy test, czy niczego nie zgubiono.\n\nSpróbuj usunąć `LockModeType.PESSIMISTIC_WRITE` z `buy`. Sprzedanych biletów zwykle będzie więcej niż pięć.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Show {
    @Id Integer id;
    int seats;
    Show() { }
    Show(Integer id, int seats) { this.id = id; this.seats = seats; }
}

@Entity
class Ticket {
    @Id @GeneratedValue Integer id;
    String buyer;
    @ManyToOne(fetch = FetchType.LAZY) Show show;
    Ticket() { }
    Ticket(String buyer, Show show) { this.buyer = buyer; this.show = show; }
}

@Entity
class Account {
    @Id Integer id;
    int money;
    Account() { }
    Account(Integer id, int money) { this.id = id; this.money = money; }
}

class Cinema {
    private final SessionFactory factory;
    Cinema(SessionFactory factory) { this.factory = factory; }

    boolean buy(int showId, String buyer) {
        return factory.fromTransaction(session -> {
            Show show = session.find(Show.class, showId, LockModeType.PESSIMISTIC_WRITE);   // kolejka
            long sold = session.createSelectionQuery("select count(t) from Ticket t where t.show = :show", Long.class)
                    .setParameter("show", show).getSingleResult();
            if (sold >= show.seats) return false;
            session.persist(new Ticket(buyer, show));
            return true;
        });
    }

    void transfer(int fromId, int toId, int amount) {
        factory.inTransaction(session -> {
            Account first = session.find(Account.class, Math.min(fromId, toId), LockModeType.PESSIMISTIC_WRITE);
            Account second = session.find(Account.class, Math.max(fromId, toId), LockModeType.PESSIMISTIC_WRITE);
            Account from = first.id == fromId ? first : second, to = from == first ? second : first;
            from.money -= amount;
            to.money += amount;
        });
    }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static <T> List<T> together(List<Callable<T>> jobs) throws Exception {
    try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
        List<T> results = new ArrayList<>();
        for (Future<T> job : pool.invokeAll(jobs)) results.add(job.get());                  // get pokaze blad watku
        return results;
    }
}

SessionFactory factory = factory(Show.class, Ticket.class, Account.class);
factory.inTransaction(session -> {
    session.persist(new Show(1, 5));
    session.persist(new Account(1, 1000));
    session.persist(new Account(2, 1000));
});
Cinema cinema = new Cinema(factory);

List<Callable<Boolean>> buyers = new ArrayList<>();
for (int i = 1; i <= 20; i++) {
    String name = "osoba" + i;
    buyers.add(() -> cinema.buy(1, name));
}
List<Boolean> answers = together(buyers);
System.out.println("kupione: " + Collections.frequency(answers, true) + ", odmowy: " + Collections.frequency(answers, false));
System.out.println("biletow w bazie: " + factory.fromSession(s -> s.createSelectionQuery("select count(*) from Ticket", Long.class).getSingleResult()));

List<Callable<Void>> transfers = new ArrayList<>();
for (int i = 0; i < 200; i++) {
    boolean there = i % 2 == 0;
    transfers.add(() -> { cinema.transfer(there ? 1 : 2, there ? 2 : 1, there ? 3 : 1); return null; });
}
together(transfers);
factory.inSession(session -> System.out.println("konta: " + session.find(Account.class, 1).money + " i " + session.find(Account.class, 2).money));
factory.close();
// Wynik:
// kupione: 5, odmowy: 15
// biletow w bazie: 5
// konta: 800 i 1200` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Program stoi i nic nie zgłasza.** Czeka na blokadę. PostgreSQL domyślnie czeka bez końca. Ustaw `lock_timeout`.\n- **`Deadlock detected`.** Wiersze blokowane w różnej kolejności. Bierz je od mniejszego numeru.\n- **Wpłata zniknęła mimo blokady.** Obiekt był już w sesji i pokazał stare dane. Użyj `refresh` z blokadą.\n- **Sprzedano więcej biletów niż miejsc.** Policzono je przed zdobyciem blokady albo zablokowano bilet zamiast seansu.\n- **Limit 300 ms nie działa.** Ta baza go pomija. Sprawdź na tej samej co produkcja.\n- **`TransactionRequiredException` przy `find` z blokadą.** Brakuje transakcji.\n- **Cała aplikacja zwolniła.** Blokada trwa, gdy program czeka na inną usługę. Wyjmij to z transakcji.\n- **Test działa, a dwa wątki nie.** Test był jednowątkowy. Blokady sprawdzaj na dwóch połączeniach.' },
];
