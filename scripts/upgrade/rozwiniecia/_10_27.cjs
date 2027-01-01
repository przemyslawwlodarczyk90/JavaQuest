// 10/27 Logowanie SQL: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient pisze: „strona ładuje się wolno”. Bez zapisu nie wiesz, które zapytanie trwało, ile ich było ani na co czekały. Nauczysz się zapisywać SQL w jednym miejscu, czytać te zapisy i nie wynosić w nich danych klientów.\n\nPo tej lekcji będziesz umieć:\n\n- zmierzyć zapytanie razem z odczytem wierszy,\n- rozpoznać w logu N+1 i czekanie na blokadę,\n- wybrać, co zapisywać na laptopie, a co na produkcji,\n- zacząć szukanie przyczyny od pomiaru, a nie od zgadywania.' },
    2: { t: '- **Tekst SQL** ze znakami `?`.\n- **Czas** w milisekundach.\n- **Liczba wierszy**: oddanych albo zmienionych.\n- **Błąd**, jeśli był, z kodem.\n- **Numer prośby**, żeby połączyć wpisy z jednym kliknięciem.\n\nWartości parametrów, na przykład nazwisk, domyślnie nie zapisuj.\n\nKażde pole odpowiada na inne pytanie. Czas mówi, że jest wolno, a liczba wierszy często mówi, dlaczego: 400 000 wierszy dla strony z 20 pozycjami to brak `LIMIT`.' },
    3: { t: 'Zakupy wyszły za drogo. Suma nic nie wyjaśnia, a paragon pokazuje: jeden drogi ser czy sto tanich gum? Z bazą jest tak samo: czasem winne jest jedno wolne zapytanie, a czasem tysiąc szybkich. Lekarstwo też jest inne: raz indeks, a raz jedno zapytanie zamiast stu.' },
    4: { t: 'Każde zapytanie jest szybkie, a strona trwa ponad pół sekundy. Ten sam tekst SQL powtarza się wiele razy i zmienia się tylko wartość. To znak N+1:' },
    5: { t: 'Zegar ścienny może się cofnąć, gdy komputer go poprawi. Do odstępów służy `nanoTime`. Start ma być przed zapytaniem, a koniec po ostatnim wierszu. Błąd też zapisujemy z czasem i rzucamy dalej, bo log tylko obserwuje:' },
    6: { t: 'Wszystkie metody DAO wołają `change` i `select`. Nikt nie zapomni o logu, a każdy wpis ma te same pola. Same metody mówią też, czy to odczyt, czy zmiana. Zgadywanie po słowie `SELECT` zawiedzie przy `WITH …`:' },
    7: { t: 'W prawdziwym projekcie zwykle wystarczą ustawienia. Zapis wartości włączaj tylko u siebie, na zmyślonych danych. Próg w PostgreSQL działa dla wszystkich programów, także dla raportów i ludzi z konsoli:' },
    8: { t: 'Wolne zapytanie nie zawsze jest źle napisane. Zmiana jednego wiersza po kluczu trwała w naszej próbie 0,5 ms, a gdy inna transakcja trzymała ten wiersz, 703 ms. SQL był ten sam, więc indeks nic by nie dał:', k: '' },
    10: { t: '- Pomiar samego `executeQuery`, bez odczytu wierszy i bez czekania na połączenie.\n- Średnia ukrywa wolne przypadki. Patrz na p95 i p99.\n- Hasła, e-maile i PESEL w logu. Wystarczy wypisać obiekt `PreparedStatement`, bo wiele sterowników pokazuje w nim wartości.\n- Znak nowej linii od klienta tworzy fałszywy wpis.\n- Zapis każdego zapytania na produkcji potrafi zapełnić dysk.\n- `EXPLAIN ANALYZE` przed `DELETE` naprawdę usuwa wiersze.\n- `spring.jpa.show-sql=true` omija logger i pisze prosto na konsolę.' },
    11: { t: 'Baza może oddawać wiersze porcjami, a wtedy większość czasu jest w pętli. W naszej próbie `executeQuery` trwało 0,2 ms, a całość z 400 000 wierszy około 100 ms. Taki log pokazałby zapytanie jako natychmiastowe:' },
    12: { t: 'Czas liczony do ostatniego wiersza, a w logu tylko liczby i tekst SQL. Gdy trzeba wiedzieć, czyja to prośba, dopisz wewnętrzny numer, a nie nazwisko:' },
    13: { t: '- Laptop: wszystkie zapytania, czasem z wartościami.\n- Testy: licznik zapytań i test, że lista nie robi ich sto.\n- Produkcja: tylko wolne i błędne oraz liczniki.\n- Szukanie usterki: poziom DEBUG na 10 minut, dla jednej klasy.\n- Sumy z całego tygodnia: `pg_stat_statements`, a nie pliki logów.\n- Zapytanie, które wisi teraz: `pg_stat_activity`, bo wpis w logu powstaje dopiero po zakończeniu.' },
    14: { t: 'Loguj w jednym miejscu: SQL, czas, wiersze, błąd i numer prośby. Danych klientów nie zapisuj. Licz powtórzenia i sumę czasu, bo tysiąc szybkich zapytań bywa gorszy niż jedno wolne. Po każdej poprawce zmierz to samo jeszcze raz.' },
  },
  o: {
    13: { A: 'Bo logger w DAO spowalnia połączenie' },
    16: { D: 'Skracasz limit czasu zapytania' },
    18: { B: 'Zapytanie nie zostało przygotowane', C: 'Sterownik odczytuje wszystkie wiersze' },
    19: { C: 'W liczbie kolumn w SELECT', D: 'W poziomie logowania' },
    21: { A: 'Po liczbie wierszy', C: 'Po nazwie użytkownika', D: 'Po najdłuższym pojedynczym czasie' },
    24: { D: 'Żadne, Hibernate wymaga p6spy' },
    25: { A: 'Włączyć show-sql', D: 'Włączyć format_sql' },
    26: { A: 'Czytają log bazy danych i dopasowują go do prośby', B: 'Zmieniają tekst zapytań', C: 'Wymagają adnotacji w każdej metodzie' },
    27: { B: 'Log powinien być przed wykonaniem', C: 'Zero trafi do statystyk czasu' },
    30: { A: 'Zapisać numer w polu statycznym' },
    32: { A: 'Zapis przez println', B: 'Zapis logów do tej samej bazy' },
    33: { A: 'Tabela nie przyjmie tekstu SQL, bo zawiera on apostrofy i nawiasy', C: 'Logi będą bez godziny', D: 'Rollback nie działa na tabelach logów' },
    35: { C: 'Skraca czas planowania', D: 'Zapisuje wartości parametrów' },
    36: { D: 'ANALYZE tylko odświeża statystyki tabeli' },
    37: { A: 'Baza mierzy czas procesora, a nie zegarowy', D: 'Program liczy też czas logowania klienta' },
    38: { A: 'Kod błędu', B: 'Numer prośby', C: 'Tekst SQL' },
    39: { B: 'Produkcja ma nowszą wersję Javy, a ta wolniej łączy się z bazą', D: 'Laptop pomija ograniczenia UNIQUE' },
    40: { A: 'Zbyt małą pulę połączeń', B: 'Zmianę poziomu logowania', D: 'Czekanie na blokadę' },
    43: { B: 'Pokazać SQL ze znakami zapytania, bo bez wartości jest już bezpieczny', C: 'Pokazać tylko SQLState', D: 'Pokazać tylko nazwę tabeli' },
    45: { A: 'Zapytanie nie używa parametrów', C: 'Jego numer nie jest w indeksie', D: 'Ma otwartych kilka kart przeglądarki' },
    46: { C: 'Raport zbuduje się dopiero po włączeniu' },
    47: { B: 'Nawiasy maskują dane osobowe', C: 'SQL wykona się dopiero po zapisie' },
    49: { C: 'Każdy, kto ma dostęp do kodu', D: 'Tylko administrator bazy' },
    50: { A: 'Tak, jeśli nikt jeszcze nie czytał tego logu na serwerze' },
    51: { D: 'Tylko pierwszy i ostatni wiersz' },
    52: { B: 'Pojedynczego śladu prośby', D: 'Ostatniego wpisu ERROR' },
    53: { A: 'Bo etykieta przyjmuje tylko cyfry', C: 'Bo SQL w metryce wykona się ponownie', D: 'Bo metryka nie zna czasu' },
    54: { A: 'Listę indeksów użytych w zapytaniach', B: 'Sumę czasu z całego tygodnia', C: 'Tylko prośby zakończone błędem' },
    55: { C: 'Zapytanie pominie próg czasu', D: 'Komentarz chroni przed wstrzyknięciem' },
    56: { A: 'Komentarz blokuje parametry ?', B: 'Baza pominie indeks', D: 'Numer trafi do wyniku zapytania' },
    57: { A: 'Błąd w SQL, naprawiany przy drugim razie', C: 'Czekanie na blokadę poprzedniej wersji', D: 'Brak LIMIT w zapytaniu' },
    58: { A: 'Drugie zwraca mniej wierszy', B: 'Drugie korzysta z wyniku zapisanego w logu', C: 'Baza dodała brakujący indeks' },
    59: { B: 'Raz, jeśli różnica przekracza 10%', D: 'Wystarczy, że plan pokazuje indeks' },
    60: { B: 'Dokładam pamięć podręczną przed najwolniejszą metodą' },
    61: { A: 'Wolny COMMIT', C: 'Za mało połączeń w puli', D: 'Brak indeksu' },
    62: { A: 'Baza czeka na miejsce na dysku', B: 'Zapytanie wciąż się liczy', C: 'Połączenie jest wolne i czeka w puli na następną prośbę' },
    64: { A: 'W pg_stat_statements', B: 'W logu wolnych zapytań', D: 'W wyniku EXPLAIN' },
    65: { C: 'Tylko słowo „timeout”', D: 'Pełne wartości parametrów' },
    66: { A: 'Bo błędy SQL zapisuje tylko baza', B: 'Bo wpis zdradzi adres', C: 'Bo baza nie zgłasza takich błędów' },
    68: { A: 'Usuwać je po kolei i patrzeć na błędy', B: 'Wybrać te bez indeksu', D: 'Wybrać te najwolniejsze' },
    70: { A: 'Zatrzyma wszystkie zapisy', B: 'Wyłączy próg wolnych zapytań' },
    71: { B: 'Poziomu WARN', C: 'Nazwiska klienta', D: 'Pełnego śladu stosu' },
    72: { A: 'Pomiar czasu zapytania', B: 'Tworzenie indeksów na datach', D: 'Zatwierdzanie transakcji' },
    73: { A: 'Zapis zawsze w tle' },
    74: { B: 'Podzielić wpis na 5000 linii', C: 'Zapisać same wartości bez SQL' },
    75: { C: 'Wgrać osobną wersję z println', D: 'Skopiować bazę na laptop' },
    76: { B: 'Test czyta plik logu z produkcji', D: 'Log zastępuje ten test' },
    77: { C: 'Zwrócić null i zapisać błąd', D: 'Zmienić sterownik bazy' },
    78: { A: 'Czy baza ma indeksy', B: 'Czy zegar jest w UTC', C: 'Czy log ma poziom DEBUG' },
    79: { B: 'Baza wykona zapytanie dwa razy', C: 'Numery prośby będą takie same', D: 'Średni czas będzie zawyżony' },
    80: { A: 'Plik przejdzie do nowego kontenera', B: 'Docker dopisze go do obrazu', D: 'Plik zostanie w wolumenie bazy' },
    81: { A: 'Wysyłać go do większej liczby osób', C: 'Wyłączyć monitoring', D: 'Zmienić ERROR na WARN' },
    82: { B: 'Zawsze 10 s, żeby alarm nie przeszkadzał', C: 'Tyle, ile wynosi średnia z bazy' },
    83: { B: 'Długość tekstu SELECT', C: 'Liczbę wpisów DEBUG', D: 'Czas zapytań do innych tabel' },
    85: { A: 'Dane klientów, których dotyczy', C: 'Pełną treść cofniętych wierszy', D: 'Nic, rollback jest normalny' },
    86: { A: 'Niższego progu czasu', B: 'Restartu programu', C: 'pg_stat_statements' },
    87: { B: 'Rozmiar puli', C: 'Średni czas jednego zapytania', D: 'Liczba tabel w bazie' },
    88: { A: 'Bo tekst błędu jest tajny', B: 'Bo SQLState podaje numer wiersza', D: 'Bo tekstu nie da się zapisać w JSON' },
    89: { A: 'Na produkcji, gdy próg to 200 ms', C: 'Na kopii produkcji', D: 'W każdym środowisku z hasłem' },
    90: { A: 'Przeczytać cały kod po kolei', C: 'Przejrzeć pg_stat_statements z tygodnia' },
    91: { B: 'Pamięć podręczna Hibernate', C: 'Sterownik, który powtarza zapytania', D: 'Nikt, to błąd zegara' },
    92: { A: 'Transakcje czekają na commit', B: 'Połączenia są właśnie zamykane' },
    93: { A: 'Próba wstrzyknięcia SQL', C: 'N+1 na liście towarów', D: 'Rozgrzewanie pamięci bazy' },
    94: { A: 'Bo bez odczytania tej liczby DELETE nie zostanie zatwierdzony', B: 'Bo sterownik wymaga odczytu liczby', C: 'Bo liczba przyspiesza następne usuwanie' },
    95: { B: 'Audyt jest krótszy i kasuje się go co tydzień', C: 'Audyt zapisuje tylko błędy' },
    97: { A: 'Ogromny zysk, dziesięć razy szybciej', C: 'Strata, bo wynik jest zbyt rzadki do pomiaru', D: 'Nie da się ocenić bez p95' },
    98: { A: 'Dane klienta, wartości i czas', C: 'Wpis w każdej metodzie, ręcznie' },
    99: { B: 'Wyłączyć logowanie tego zapytania', C: 'Podnieść próg, żeby alarm milczał', D: 'Dodać jeszcze trzy indeksy na zapas' },
  },
  w: {
    1: 'Żaden wiersz nie pasował, więc nic się nie zmieniło. Zero to nie błąd dla bazy, ale cenna wskazówka: ktoś zmieniał nieistniejący towar. Bez liczby wierszy w logu nikt by tego nie zauważył.',
    2: 'Zapytanie zaczyna się od WITH, choć tylko czyta. To samo dzieje się z komentarzem na początku albo małymi literami. Lepiej, żeby metody select i change same mówiły, czym są.',
    3: 'Dzielenie całkowite ucina ułamek, więc 0,9 staje się zerem. Przy szybkich zapytaniach zapisuj mikrosekundy, bo suma samych zer nic nie powie.',
    4: '1000 · 2 = 2000 ms, a to więcej niż 900. Lista „najwolniejszych” pokazałaby tylko to drugie. Dlatego sortuj zapytania po łącznym czasie.',
    5: '(990 + 1010) / 100 = 20. Średnia wygląda dobrze, a ktoś czekał ponad sekundę: jeden duży wynik rozmył się na sto. Dlatego patrzy się na p99.',
    6: 'H2 wypisuje „SELECT … {1: \'tajne\'}”, a sterownik PostgreSQL wstawia wartość wprost do tekstu. Jedno log.debug(statement) może więc wynieść dane klienta. Zapisuj tekst SQL ze znakami zapytania.',
    7: 'Druga linia udaje prawdziwy wpis i ktoś zacznie szukać awarii płatności. Zamień \\n i \\r oraz inne znaki sterujące, zanim cokolwiek zapiszesz. JSON robi to za ciebie.',
    8: 'Jedno o listę i trzy o pozycje: N + 1. Przy stu zamówieniach będzie ich 101, a na laptopie z trzema nikt tego nie zauważy.',
    9: 'Wzór bierze pierwszy znak w grupę $1, a resztę do @ zamienia na gwiazdki. Zostaje pierwsza litera i domena. To pomaga szukać, a nie zdradza całego adresu.',
    10: '42S22 to nieznana kolumna, a 42S02 nieznana tabela. PostgreSQL ma tu inne kody: 42703 i 42P01. Kod łatwo policzyć i wyszukać, a tekst komunikatu zmienia się z językiem.',
    11: 'Zapytania z 3 i z 57 wartościami dostają ten sam wzór, więc w statystyce są jednym wierszem. Bez tego jedno miejsce w kodzie wyglądałoby jak kilkadziesiąt różnych zapytań.',
    12: 'Lambda wykona się tylko wtedy, gdy wpis ma być zapisany, więc licznik nie drgnął. Sklejanie tekstu przed wywołaniem działoby się zawsze, także po to, by go wyrzucić.',
    13: 'Jedna wspólna metoda daje te same pola wszędzie. Łatwo je potem filtrować i liczyć. Przy trzydziestu metodach ręczny wpis zawsze którąś ominie, zwykle właśnie tę wolną.',
    14: 'Po synchronizacji zegara czas mógłby wyjść ujemny albo o sekundę za długi. nanoTime tylko rośnie, ale nie mówi, która jest godzina, więc nadaje się wyłącznie do odstępów.',
    15: 'Logi trafiają do wielu narzędzi i kopii, a czyta je więcej osób niż bazę. Dane osobowe w nich też podlegają RODO. Hasło zaszyfrowane w bazie w parametrze bywa jeszcze jawne.',
    16: '200 · 3 = 600 ms z 900. Każde jest szybkie, kosztuje ich liczba i podróże przez sieć. To N+1. Indeks skróci 3 ms do 2, a dwieście podróży zostanie.',
    17: 'Zmienia się tylko wartość parametru, np. numer zamówienia. Grupuj wpisy po tekście i numerze prośby: ta sama linia 100 razy od razu rzuca się w oczy.',
    18: 'Klucz główny zawsze ma indeks. Sprawdź pg_stat_activity: wait_event_type = Lock. U nas ta sama zmiana trwała 0,5 ms, a za cudzą blokadą 703 ms. Winna jest ta druga, długa transakcja.',
    19: 'Baza swoje zrobiła w 2 ms, więc czas mija poza nią. Mierz osobno pobranie połączenia. HikariCP podaje liczbę oczekujących wątków. Indeks skróciłby najwyżej te 2 ms.',
    20: 'Przy odczycie porcjami większość pracy dzieje się w next(). U nas executeQuery trwało 0,2 ms, a całość około 100 ms. Błędy składni i czas wysłania akurat widać.',
    21: 'Pokazuje, na co baza naprawdę traci czas: liczbę wywołań razy średnią. Najdłuższe pojedyncze zapytanie mogło być jednym nocnym raportem. Potem spójrz na mean_exec_time i calls.',
    22: 'To granica, pod którą mieści się 95 na 100 zapytań. Pozostałe 5% trwało dłużej, i to o nich piszą klienci. Najdłuższe to p100, czyli max.',
    23: 'Razem to 5 sekund, a żadne z osobna nie przekracza progu. Dlatego obok progu licz zapytania w prośbie i ich łączny czas. Czekanie na blokadę próg złapie, bo wlicza się do czasu.',
    24: 'show-sql pisze prosto na konsolę: bez czasu, poziomu i numeru prośby, i nie da się go wyłączyć dla jednej klasy. Oba naraz pokażą każde zapytanie dwa razy.',
    25: 'Tak jest od Hibernate 6, wcześniej logger nazywał się inaczej. show-sql i format_sql pokażą tylko tekst ze znakami zapytania. Na produkcji zostaw to wyłączone, bo zapisze dane klientów.',
    26: 'Kod programu się nie zmienia, bo dostaje obiekt o tym samym interfejsie. To ten sam wzorzec co własne opakowanie połączenia. Widać więc też zapytania z Hibernate.',
    27: 'Zero oznacza „nie zmieniono żadnego wiersza”, a prawda brzmi „nie wiadomo, bo się nie udało”. Zapisz i rzuć dalej. Log to obserwator, nie decyduje o wyniku.',
    28: 'Cztery wpisy wyglądają jak cztery awarie, a alarm liczy je osobno. Warstwa niżej dodaje opis i przyczynę do wyjątku. Numer prośby pozwoli znaleźć szczegóły SQL.',
    29: 'Wpisy wielu klientów mieszają się ze sobą, bo program obsługuje ich naraz. Podaj ten numer też na stronie błędu: klient go przeczyta, a ty znajdziesz całą historię.',
    30: 'MDC to mapa przypięta do wątku, a wątek z puli żyje dalej. Bez sprzątania następne wpisy dostaną cudzy numer. Do nowych wątków trzeba go też przekazać.',
    31: '5000 · 300 B = 1,5 MB/s, a razy 86 400 s to około 130 GB. Tydzień to prawie terabajt. Zapisuj wolne, błędne i małą próbkę.',
    32: 'Wątek klienta zostawia wpis w kolejce i idzie dalej, a na dysk pisze ktoś inny. Ustal, co się dzieje przy pełnej kolejce: zwykle lepiej zgubić DEBUG niż zatrzymać sklep.',
    33: 'Właśnie podczas awarii bazy logi są najbardziej potrzebne. Do tego wpis w tej samej transakcji zniknie przy rollback, czyli dokładnie wtedy, gdy coś poszło źle.',
    34: 'log_statement=all zapisze wszystko, też z danymi, a log_connections tylko logowania. Zacznij od progu. Zapytanie za progiem trafia do logu z czasem.',
    35: 'Plan z chwili zdarzenia bywa inny niż ten, który zobaczysz rano, bo zmieniły się dane i statystyki. Sam niczego nie poprawia: indeks nadal dodajesz ty.',
    36: 'Bez wykonania nie zna prawdziwych czasów. W naszej próbie EXPLAIN ANALYZE usunął 10 wierszy, a samo EXPLAIN żadnego. Dla zmian danych użyj transakcji i ROLLBACK.',
    37: 'Baza liczy tylko swoją pracę, a program całą drogę tam i z powrotem. Zmniejsz liczbę wierszy, kolumn i podróży. Indeks tu nie pomoże, bo te 2 ms i tak są małe.',
    38: 'Sam czas nie powie dlaczego. Liczba 400 000 przy stronie z 20 pozycjami mówi od razu: brakuje LIMIT albo filtr jest w Javie. Tekst SQL tego nie zdradzi, bo nie zna rozmiaru tabeli.',
    39: 'Sto wierszy baza przeczyta w całości szybciej, niż zajrzy do indeksu, więc jego braku nie widać. Porównuj plany na danych podobnego rozmiaru.',
    40: 'Czas rośnie razem z danymi, a przy indeksie prawie by nie drgnął. Blokady i pula dają skoki, a nie równą linię. Sprawdź plan, a także sprzątanie starych wierszy.',
    41: 'Zgodność godziny to najlepszy trop. Nowe zapytanie albo nowa liczba powtórzeń zwykle od razu się wyróżnia. Czasem najszybciej wrócić do starej wersji i szukać spokojnie.',
    42: 'Czas w teście bywa przypadkowy, a liczba zapytań jest zawsze taka sama. Wystarczy, że ktoś doda na liście nazwę klienta, i test od razu zrobi się czerwony.',
    43: 'Tekst zapytania zdradza budowę bazy i pomaga atakującemu, nawet bez wartości. Po numerze znajdziesz szczegóły sam, a klient ma co podać w zgłoszeniu.',
    44: 'Znak zapytania stoi właśnie tam, gdzie był numer albo nazwisko. Dopisz bezpieczny identyfikator, np. numer wewnętrzny. Czas, kolumny i liczba wierszy są we wpisie.',
    45: 'Dla niego to samo zapytanie czyta 50 000 wierszy, a dla innych pięć. Sprawdź plan z jego numerem. Nierówne dane potrafią też sprawić, że baza wybierze zły plan dla wszystkich.',
    46: 'Java najpierw oblicza argumenty, a dopiero potem woła metodę, która sprawdzi poziom. Użyj log.atDebug().log(() -> …) albo sprawdź isDebugEnabled().',
    47: 'Metoda dostaje wzór i wartości osobno i składa je dopiero po sprawdzeniu poziomu. Do tego wzór jest stały, więc łatwo grupować wpisy. Danych nawiasy nie chronią.',
    48: 'Pytanie „ms > 200 i rows > 1000” jest wtedy proste, a ze zdań trzeba by wyciągać liczby wzorcem. JSON jest dłuższy. Lokalnie wygodniejszy jest tekst, na serwerze JSON.',
    49: 'Nawet bez nazwisk logi mówią dużo o systemie: adresy, tabele, godziny. Ustal też, po ilu dniach je usuwać. Sam administrator nie wystarczy, bo błędy naprawiają programiści.',
    50: 'Log mógł już trafić do kopii i innych narzędzi, a poziom DEBUG niczego nie zmienia. Nie da się sprawdzić, kto go czytał. Uznaj hasło za ujawnione.',
    51: 'Czas jednego wiersza i tak byłby zmyślony, bo wysłano je razem. Tysiąc wpisów zasłoniłoby resztę logu, a zapisywanie ich mogłoby trwać dłużej niż sama paczka.',
    52: 'Metryki są małe i szybkie, a alarm potrzebuje liczby na minutę, nie tekstu. Log służy potem do znalezienia przyczyny. Ostatni wpis ERROR nie mówi, czy było ich 1, czy 1000.',
    53: 'Zapytania z listą IN i różną liczbą znaków to setki różnych tekstów, a każdy dostaje własny wykres. Użyj krótkiej nazwy, np. „orders.findPage”.',
    54: 'Widać przerwy między zapytaniami, sto małych kresek N+1 i wołania innych systemów. Suma z tygodnia to zadanie statystyk bazy, a indeksy pokaże dopiero plan.',
    55: 'Bez niego widzisz SQL, ale nie wiesz, która z 200 metod go wysłała. Tekst musi być stały i z kodu, a nie od klienta. Hibernate ma do tego ustawienie use_sql_comments.',
    56: 'Dla bazy inny tekst to inne zapytanie, więc układa plan od nowa, a sterownik nie użyje gotowego. Do takiego celu lepszy jest application_name albo ślad.',
    57: 'Następne zapytania mają to już gotowe. Rozgrzej program, zanim skierujesz do niego klientów, i nie oceniaj po jednym pomiarze. SQL sam się nie naprawia.',
    58: 'Pamięć jest dużo szybsza niż dysk. W EXPLAIN (ANALYZE, BUFFERS) zobaczysz „read” za pierwszym i „hit” za drugim razem. Indeksu baza sama nie doda.',
    59: 'Pojedynczy wynik zależy od pamięci podręcznej i ruchu na serwerze: drugi pomiar bywa szybszy bez żadnej zmiany. Indeks w planie też nie dowodzi, że jest szybciej.',
    60: 'Najpierw pomiar, potem jedna zmiana, potem pomiar jeszcze raz. Bez tego dodasz indeks tam, gdzie program czeka na inny system. Większa pula zwykle tylko przeniesie kolejkę do bazy.',
    61: 'Prawie 8 sekund mija poza bazą. Przez ten czas trzyma połączenie i blokady, więc inni czekają. Wynieś wołanie poza transakcję: najpierw zapytaj, potem krótko zapisz.',
    62: 'Trzyma blokady i przeszkadza w sprzątaniu starych wersji wierszy, więc tabele rosną. Ustaw idle_in_transaction_session_timeout i znajdź brakujący commit. Wolne połączenie ma stan samo „idle”.',
    63: 'Przed wykonaniem znasz tylko tekst. Bardzo długie, wiszące zapytanie zobaczysz za to w pg_stat_activity, bo wpis po wykonaniu jeszcze nie powstał.',
    64: 'Wpis w programie, próg w bazie i statystyki powstają po zakończeniu. Tylko ten widok pokazuje, co trwa teraz i na co czeka. Dlatego ustaw też limit czasu zapytania.',
    65: '57014 to przerwane zapytanie, tak w PostgreSQL, jak i w H2. Kod pozwala policzyć takie przypadki. Samo „timeout” nie powie, czy zabrakło połączenia, czy zapytanie było wolne.',
    66: 'Klient ma zobaczyć „ten adres już jest” i tyle, a w logu wystarczy INFO. Zbyt wiele fałszywych alarmów sprawia, że nikt nie patrzy na prawdziwe.',
    67: 'ERROR znaczy: ktoś powinien to sprawdzić, najlepiej teraz. Złe hasło, pusta lista i 10 ms ponad próg to zwykły dzień. Bez bazy nie działa cały sklep.',
    68: 'Statystyki widzą wszystkie programy, nie tylko twój. Sprawdź, kiedy je ostatnio zerowano. Uważaj na raporty roczne: wykonują się raz w roku.',
    69: 'Częsty przypadek: każda warstwa sama pobiera zalogowanego klienta. Nawet z indeksem to pięć podróży po tę samą odpowiedź. Pięć wątków zajęłoby pięć połączeń.',
    70: 'Pełny dysk potrafi zatrzymać bazę, a „na chwilę” łatwo zapomnieć. Do tego w logu znajdą się nazwiska i adresy. Użyj progu czasu lub próbkowania.',
    71: 'Wpis ma pozwolić zacząć szukać bez pytania kogokolwiek. Teraz wiadomo tylko, że coś było wolne. Ślad stosu nie powie, ile to trwało, a nazwiska być nie powinno.',
    72: 'Wpis z bazy z 10:03 dotyczy prośby z 10:00 i nikt ich nie połączy. Włącz synchronizację zegarów i zapisuj czas w UTC. Sam pomiar jest bezpieczny, bo nanoTime zegara nie używa.',
    73: 'println zawsze pisze wszystko i nie wiadomo skąd. Zapis w tle to osobne ustawienie. Maskowanie danych też trzeba dopisać samemu.',
    74: 'Początek, długość i skrót (hash) wystarczą, by rozpoznać zapytanie. Sama liczba 5000 jest zresztą najważniejszą wskazówką. Całego wpisu nie usuwaj, bo właśnie to zapytanie bywa wolne.',
    75: 'Spring Boot Actuator ma do tego /actuator/loggers. Zabezpiecz ten adres. Zmiana znika po restarcie, a TRACE dla wszystkiego zapełni dysk i zapisze dane klientów.',
    76: 'Licznik zapytań w teście, wpisy na serwerze: jeden mechanizm, dwa zastosowania. Log pokaże N+1 dopiero, gdy klient już czeka, a test zatrzyma je przed wdrożeniem.',
    77: 'Refleksja opakowuje wyjątek, a że interfejs go nie zapowiada, wywołujący zobaczy nawet UndeclaredThrowableException. Stary kod czeka na SQLException z kodem. getCause() oddaje oryginał.',
    78: 'Częste przyczyny: start po zapytaniu albo dzielenie całkowite, które z 0,9 ms robi 0. Strefa zegara nie wpływa na odstęp, a brak indeksów czas by wydłużył.',
    79: 'Trzeba zaglądać na oba serwery i ręcznie układać wpisy po godzinie. Zbieraj logi w jednym miejscu, np. Loki lub Elasticsearch, i filtruj po numerze prośby.',
    80: 'Pliki zapisane w kontenerze należą do niego i giną, gdy powstaje nowy, czyli zwykle zaraz po awarii. W kontenerach pisze się na standardowe wyjście, a platforma zbiera wpisy.',
    81: 'Alarm bez działania uczy ignorowania wszystkich alarmów. Więcej odbiorców to tylko więcej osób, które go pominą. Każdy powinien mieć odpowiedź na pytanie „co mam teraz zrobić?”.',
    82: 'Strona ma 500 ms, więc zapytanie na 200 ms to już dużo. Dla nocnych raportów ustaw inny próg. Przy 1 ms log zapełni się zwykłymi zapytaniami.',
    83: 'Każdy indeks trzeba aktualizować przy zapisie, więc zysk na odczycie ma swoją cenę. Gdy tabela przyjmuje głównie nowe wiersze, może się nie opłacić.',
    84: 'Klient zobaczy teraz cudze zamówienia, i to błyskawicznie. Log mierzy czas, a nie sens odpowiedzi. Po każdej optymalizacji uruchom testy wyniku.',
    85: 'Nagły wzrost liczby rollbacków to często pierwszy znak awarii. Powód mówi, czy to pomyłka klienta, zakleszczenie, czy limit czasu. Treść wierszy to dane osobowe, więc ich nie zapisuj.',
    86: 'Podaj te same wartości. Uważaj na różnicę między typami, np. tekst a liczba. Potem usuwaj warunki po jednym, aż zobaczysz, który odrzuca właściwe wiersze.',
    87: 'Rośnie po cichu z każdą nową informacją na stronie. Średni czas jednego zapytania może wtedy nawet spadać, bo dochodzą same krótkie, a strona jest coraz wolniejsza.',
    88: 'Ten sam błąd to „nie znaleziono kolumny” albo „column not found”, a kod się nie zmienia. Zapisz oba: kod do liczenia, tekst dla człowieka.',
    89: 'Zmyślony Jan Testowy nikomu nie zaszkodzi, a wartości bardzo pomagają szukać. Kopia produkcji na laptopie to nadal dane prawdziwych ludzi. Próg czasu ich nie chroni.',
    90: 'W minutę widać tabele, kolejność i liczbę zapytań tej jednej strony. Statystyki bazy mieszają wszystkie strony i klientów, a czytanie całego kodu zajmie dni.',
    91: 'Log programu zna tylko własne zapytania, a baza wszystkie. Nadaj każdemu programowi własne konto i application_name, a pytanie „kto to?” zniknie.',
    92: 'Ktoś trzyma połączenia za długo. Najpierw skróć transakcje i zapytania. Większa pula często tylko przenosi kłopot do bazy, gdzie czekają już zapytania, a nie wątki.',
    93: 'Robi to pula albo kontrola zdrowia programu. Odfiltruj je, żeby nie zasłaniały reszty. Sterowniki JDBC 4 mają do tego isValid(), więc własne zapytanie testowe bywa zbędne.',
    94: 'Im szybciej to zauważysz, tym łatwiej wrócić do kopii. Jeszcze lepiej sprawdzić liczbę przed commit: gdy jest inna niż oczekiwana, zrób rollback.',
    95: 'Audyt zapisuj w tej samej transakcji co zmianę: albo są oba, albo żadne. Log może pominąć część wpisów i po miesiącu zniknąć, a pytanie „kto zmienił cenę?” pada po roku.',
    96: 'Statystyki pokazują całość, a ślad jeden przypadek. Średnia nic nie mówi o jednej prośbie, a println nie policzy tygodnia. Danych klientów i haseł nie ma być nigdzie.',
    97: '36 ms na godzinę, czyli niecała sekunda na dobę. Ta sama praca przy zapytaniu wołanym 1000 razy na minutę dałaby 36 sekund w każdej minucie.',
    98: 'Sześć punktów, które wystarczą do większości śledztw. Wartości i dane klienta kuszą, bo ułatwiają szukanie, ale zostają w kopiach na lata. Ręczne wpisy zawsze coś pominą.',
    99: 'Bez pomiaru nie wiesz, czy pomogła zmiana, czy mniejszy ruch. Zapisany wynik przyda się, gdy za miesiąc znowu zwolni. Podniesiony próg tylko schowa kłopot.',
    100: 'A potem licz: powtórzenia, sumę czasu i p95. Średnia ukrywa właśnie te przypadki, o których piszą klienci, a włączenie logu po awarii nie pokaże, co było przed nią.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jedno kliknięcie, sześć wpisów', t: 'Strona pokazuje pięć zamówień z nazwami klientów. Zapisujemy każde zapytanie, a potem czytamy log jak detektyw.\n\n1. **Pierwsza wersja.** Jedno zapytanie o zamówienia i po jednym o każdego klienta. W logu sześć wpisów.\n2. **Grupowanie po tekście.** Ponieważ w tekście są znaki `?`, pięć zapytań wygląda tak samo. Liczba 5 przy jednym tekście to znak N+1.\n3. **Druga wersja.** Jedno złączenie i jeden wpis. Lista jest identyczna.\n4. **Ten sam `UPDATE` dwa razy.** Raz idzie od razu, a raz czeka, bo inna transakcja trzyma ten wiersz. Tekst SQL i liczba wierszy są takie same, różni się tylko czas. Indeks tu nie pomoże.\n\nW teście zostaw samą liczbę zapytań. Jeśli ktoś za pół roku przywróci pętlę, test od razu pokaże 6 zamiast 1.', k: String.raw`import java.sql.*;

record Entry(String sql, long ms, int rows) { }

static class Sql {
    final List<Entry> log = new ArrayList<>();
    private final Connection c;
    Sql(Connection c) { this.c = c; }

    List<List<Object>> select(String sql, Object... values) throws SQLException {
        long start = System.nanoTime();
        try (PreparedStatement p = prepare(sql, values); ResultSet r = p.executeQuery()) {
            List<List<Object>> rows = new ArrayList<>();
            while (r.next()) {
                List<Object> row = new ArrayList<>();
                for (int i = 1; i <= r.getMetaData().getColumnCount(); i++) row.add(r.getObject(i));
                rows.add(row);
            }
            log.add(new Entry(sql, ms(start), rows.size()));          // po ostatnim wierszu
            return rows;
        }
    }
    int change(String sql, Object... values) throws SQLException {
        long start = System.nanoTime();
        try (PreparedStatement p = prepare(sql, values)) {
            int rows = p.executeUpdate();
            log.add(new Entry(sql, ms(start), rows));
            return rows;
        }
    }
    private PreparedStatement prepare(String sql, Object... values) throws SQLException {
        PreparedStatement p = c.prepareStatement(sql);
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p;
    }
    private static long ms(long start) { return (System.nanoTime() - start) / 1_000_000; }
    Map<String, Long> repeated() {
        return log.stream().collect(Collectors.groupingBy(Entry::sql, LinkedHashMap::new, Collectors.counting()));
    }
}

String url = "jdbc:h2:mem:log27;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=5000";
try (Connection c = DriverManager.getConnection(url); Connection inna = DriverManager.getConnection(url)) {
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20))");
        s.execute("CREATE TABLE zamowienia (id INT PRIMARY KEY, klient INT)");
        s.execute("INSERT INTO klienci SELECT X, 'klient' || X FROM SYSTEM_RANGE(1, 5)");
        s.execute("INSERT INTO zamowienia SELECT X, X FROM SYSTEM_RANGE(1, 5)");
    }
    Sql petla = new Sql(c);
    List<String> a = new ArrayList<>();
    for (List<Object> z : petla.select("SELECT id, klient FROM zamowienia ORDER BY id"))
        a.add(z.get(0) + " " + petla.select("SELECT imie FROM klienci WHERE id = ?", z.get(1)).getFirst().getFirst());
    System.out.println("wpisów: " + petla.log.size());
    petla.repeated().forEach((sql, ile) -> System.out.println("  " + ile + " x " + sql));

    Sql razem = new Sql(c);
    List<String> b = new ArrayList<>();
    for (List<Object> w : razem.select("SELECT z.id, k.imie FROM zamowienia z JOIN klienci k ON k.id = z.klient ORDER BY z.id"))
        b.add(w.get(0) + " " + w.get(1));
    System.out.println("złączenie, wpisów: " + razem.log.size() + ", ta sama lista: " + a.equals(b));

    Sql zmiana = new Sql(c);
    zmiana.change("UPDATE klienci SET imie = ? WHERE id = ?", "Ola", 1);
    inna.setAutoCommit(false);
    try (Statement s = inna.createStatement()) { s.executeUpdate("UPDATE klienci SET imie = 'Jan' WHERE id = 1"); }   // trzyma wiersz
    Thread oddaje = Thread.ofVirtual().start(() -> {
        try { Thread.sleep(300); inna.commit(); } catch (Exception e) { throw new IllegalStateException(e); }
    });
    zmiana.change("UPDATE klienci SET imie = ? WHERE id = ?", "Ola", 1);
    oddaje.join();
    Entry szybki = zmiana.log.get(0), wolny = zmiana.log.get(1);
    System.out.println("ten sam SQL: " + szybki.sql().equals(wolny.sql()) + ", wierszy " + szybki.rows() + " i " + wolny.rows());
    System.out.println("drugi trwał ponad 200 ms: " + (wolny.ms() > 200) + ", pierwszy: " + (szybki.ms() > 200));
}
// wpisów: 6
//   1 x SELECT id, klient FROM zamowienia ORDER BY id
//   5 x SELECT imie FROM klienci WHERE id = ?
// złączenie, wpisów: 1, ta sama lista: true
// ten sam SQL: true, wierszy 1 i 1
// drugi trwał ponad 200 ms: true, pierwszy: false`,
    grafika: { plik: 'co-mowi-wpis', svg: ['tabele', { title: 'Co mówi wpis w logu', alt: 'Tabela pięciu wzorów w logu. Ten sam tekst sto razy to N+1. Mało wierszy i długi czas to brak indeksu albo blokada. Setki tysięcy wierszy to brak LIMIT. Kod HYT00 to blokada. Zmiana zera wierszy to warunek, który do niczego nie pasował.', note: 'Najpierw odczytaj wzór, dopiero potem poprawiaj.', tables: [{ name: 'Wzór, przyczyna i następny krok', cols: ['co widać', 'co to znaczy', 'co zrobić'], rows: [['ten sam SQL 100 razy', 'N+1', 'złączenie'], ['5 wierszy, 900 ms', 'brak indeksu, blokada', 'EXPLAIN'], ['400 000 wierszy', 'brak LIMIT', 'strony'], ['błąd HYT00', 'czekanie na wiersz', 'krótsza transakcja'], ['UPDATE, 0 wierszy', 'warunek nie pasuje', 'sprawdź wynik']], cell: { '0,1': 'no', '1,1': 'host', '2,1': 'no', '3,1': 'host', '4,1': 'net', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok', '4,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: log, który można pokazać każdemu', t: 'Jedna klasa zapisuje wszystkie zapytania. Ma próg wolnych zapytań, numer prośby i nie zdradza danych klientów.\n\n1. **Numer prośby.** `ScopedValue` byłby nowszy, a tu wystarcza `ThreadLocal`. W prawdziwym projekcie robi to MDC z biblioteki SLF4J.\n2. **Poziomy.** Zwykłe zapytanie to `DEBUG`, wolne `WARN`, a błąd `ERROR` z kodem. Na produkcji zostawiasz dwa ostatnie.\n3. **Wartości zamienione na typy.** Zamiast nazwiska jest `String(8)`. Długość często wystarcza, żeby znaleźć usterkę.\n4. **Nowa linia od klienta.** Ktoś podał numer prośby z Enterem i udawanym wpisem. Zamieniamy znaki sterujące na `_`, więc fałszywa linia nie powstanie.\n5. **Średnia i p95.** Z dwudziestu czasów dziewiętnaście to 10 ms, a jeden 2000 ms. Średnia 109 ms nie opisuje nikogo. Mediana 10 i najgorszy przypadek mówią prawdę. Przy tej liczbie p95 wynosi jeszcze 10, więc patrz też na p99 lub maksimum.\n\nCzasów w milisekundach program nie wypisuje, bo na każdym komputerze są inne.', k: String.raw`import java.sql.*;

static class SqlLog {
    private static final ThreadLocal<String> REQUEST = ThreadLocal.withInitial(() -> "-");
    final List<String> lines = new ArrayList<>();
    private final long slowMs;
    SqlLog(long slowMs) { this.slowMs = slowMs; }

    interface Work<T> { T run() throws SQLException; }

    <T> T logged(String sql, Object[] values, ToIntFunction<T> rows, Work<T> work) throws SQLException {
        long start = System.nanoTime();
        try {
            T result = work.run();
            long ms = (System.nanoTime() - start) / 1_000_000;
            write(ms >= slowMs ? "WARN wolne" : "DEBUG", sql, values, "wierszy " + rows.applyAsInt(result));
            return result;
        } catch (SQLException e) {
            write("ERROR", sql, values, "kod " + e.getSQLState());
            throw e;                                         // log tylko obserwuje
        }
    }
    private void write(String level, String sql, Object[] values, String rest) {
        List<String> types = Arrays.stream(values).map(SqlLog::hide).toList();
        lines.add(level + " [" + REQUEST.get() + "] " + sql + " " + types + " " + rest);
    }
    private static String hide(Object v) {
        return v == null ? "null" : v.getClass().getSimpleName() + (v instanceof String s ? "(" + s.length() + ")" : "");
    }
    void request(String id, Work<?> work) {
        REQUEST.set(id.replaceAll("\\p{Cntrl}", "_"));       // Enter nie utworzy nowego wpisu
        try {
            work.run();
        } catch (SQLException e) {
            // odpowiedź dla klienta układa warstwa wyżej
        } finally {
            REQUEST.remove();                                // wątek wraca do puli bez cudzego numeru
        }
    }
}

record Db(Connection c, SqlLog log) {
    int change(String sql, Object... values) throws SQLException {
        return log.logged(sql, values, n -> n, () -> {
            try (PreparedStatement p = prepare(sql, values)) { return p.executeUpdate(); }
        });
    }
    List<Object> select(String sql, Object... values) throws SQLException {
        return log.logged(sql, values, List::size, () -> {
            try (PreparedStatement p = prepare(sql, values); ResultSet r = p.executeQuery()) {
                List<Object> all = new ArrayList<>();
                while (r.next()) all.add(r.getObject(1));
                return all;
            }
        });
    }
    private PreparedStatement prepare(String sql, Object... values) throws SQLException {
        PreparedStatement p = c.prepareStatement(sql);
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p;
    }
}

static long percentyl(List<Long> times, double part) {
    List<Long> sorted = times.stream().sorted().toList();
    return sorted.get((int) Math.ceil(part * sorted.size()) - 1);
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:dziennik")) {
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, nazwisko VARCHAR(20))");
        s.execute("CREATE ALIAS czekaj FOR 'java.lang.Thread.sleep(long)'");              // udaje wolne zapytanie
    }
    SqlLog log = new SqlLog(100);
    Db db = new Db(c, log);
    log.request("a1", () -> db.change("INSERT INTO klienci VALUES (?, ?)", 1, "Kowalska"));
    log.request("a2", () -> db.select("SELECT nazwisko FROM klienci WHERE id = ?", 1));
    log.request("a3", () -> { db.change("CALL czekaj(?)", 150L); return null; });
    log.request("a4", () -> db.change("INSERT INTO klienci VALUES (?, ?)", 1, "Nowak"));
    log.request("a5\nERROR baza skasowana", () -> db.select("SELECT id FROM klienci"));
    log.lines.forEach(System.out::println);
    System.out.println("nazwisko w logu: " + log.lines.stream().anyMatch(l -> l.contains("Kowalska")) + ", linii " + String.join("\n", log.lines).lines().count());

    List<Long> czasy = new ArrayList<>(Collections.nCopies(19, 10L));
    czasy.add(2000L);
    System.out.println("średnia " + (long) czasy.stream().mapToLong(Long::longValue).average().orElse(0)
            + ", mediana " + percentyl(czasy, 0.5) + ", p95 " + percentyl(czasy, 0.95) + ", p99 " + percentyl(czasy, 0.99));
}
// DEBUG [a1] INSERT INTO klienci VALUES (?, ?) [Integer, String(8)] wierszy 1
// DEBUG [a2] SELECT nazwisko FROM klienci WHERE id = ? [Integer] wierszy 1
// WARN wolne [a3] CALL czekaj(?) [Long] wierszy 0
// ERROR [a4] INSERT INTO klienci VALUES (?, ?) [Integer, String(5)] kod 23505
// DEBUG [a5_ERROR baza skasowana] SELECT id FROM klienci [] wierszy 1
// nazwisko w logu: false, linii 5
// średnia 109, mediana 10, p95 10, p99 2000` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Log mówi 2 ms, a strona czeka sekundę.** Mierzysz samo `executeQuery`, bez odczytu wierszy albo bez czekania na połączenie.\n- **Ten sam tekst sto razy przy jednym numerze prośby.** N+1.\n- **Zapytanie raz trwa 1 ms, a raz 700.** Czeka na blokadę. Sprawdź, kto trzyma wiersz.\n- **Po południu wolno, a zapytań tyle samo.** Zmienił się plan albo tabela urosła. Porównaj `EXPLAIN`.\n- **Średnia jest dobra, a klienci narzekają.** Patrz na p99 i maksimum.\n- **W logu jest wpis, którego nikt nie napisał.** Ktoś przysłał tekst z Enterem.\n- **Dwie różne prośby mają ten sam numer.** Wątek wrócił do puli bez `remove()`.\n- **Dysk serwera jest pełny.** Zapis każdego zapytania został włączony po szukaniu usterki.' },
];
