// 08/18 indeksy: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Na Twoim komputerze strona działa w mgnieniu oka, a po roku na produkcji ładuje się osiem sekund. Kod jest ten sam, tylko zamówień jest milion. Baza czyta je wszystkie, żeby znaleźć trzy.\n\nPo tej lekcji będziesz umieć:\n\n- zobaczyć w planie, ile wierszy baza naprawdę przegląda,\n- dobrać indeks do konkretnego zapytania,\n- ustawić kolumny indeksu w dobrej kolejności,\n- rozpoznać warunek, który wyłącza indeks, i policzyć cenę zapisu.' },
    2: { t: 'Indeks to osobny, posortowany spis wartości z kolumny. Przy każdej wartości stoi adres wiersza. Zwykle ma budowę drzewa: baza zaczyna od góry i w kilku krokach trafia we właściwe miejsce, nawet przy milionach wierszy. Bez indeksu musi sprawdzić każdy wiersz po kolei.\n\nNie jest to kopia tabeli ani część zapytania. W `SELECT` nigdzie go nie wskazujesz, baza sama decyduje, czy się opłaca. Wynik jest ten sam, zmienia się droga. Każdy zapis do tabeli musi poprawić także spis.' },
    3: { t: 'Szukasz słowa „borsuk” w książce o lesie. Bez skorowidza czytasz 400 stron. W skorowidzu otwierasz literę B i widzisz: strona 212. Ale jeśli szukasz słów kończących się na „-suk”, układ alfabetyczny nic nie da i czytasz cały spis. A gdy słowo „las” jest na każdej stronie, skorowidz też nie pomoże, bo i tak przejrzysz całą książkę.' },
    4: { t: 'Szukamy zamówień klienta 507 wśród miliona wierszy. Każdy poziom drzewa odrzuca ogromną część danych, więc wystarczą trzy lub cztery kroki. Gdy tabela urośnie dziesięć razy, dojdzie najwyżej jeden. Przeglądanie całej tabeli trwałoby wtedy dziesięć razy dłużej:' },
    5: { t: 'Najpierw plan, potem indeks i jeszcze raz plan. Szukaj dwóch rzeczy: nazwy drogi (cała tabela czy indeks) i liczby przejrzanych wierszy. Tu spada ona z 20 001 do 21. Samo `EXPLAIN` tylko przewiduje, a `EXPLAIN ANALYZE` naprawdę wykonuje zapytanie, więc przy `DELETE` usunie dane:' },
    6: { t: 'Najpierw ustaw kolumnę porównywaną przez `=`, potem tę z przedziałem lub sortowaniem. Baza trafia wtedy w jednego klienta, a jego wpisy leżą już ułożone po dacie. `UNIQUE INDEX` robi dwie rzeczy naraz: przyspiesza szukanie i nie wpuszcza powtórek, także gdy dwie osoby zapisują w tej samej chwili:' },
    7: { t: 'Indeks na parze jest ułożony jak książka telefoniczna: nazwisko, potem imię. Kowalskich znajdziesz od razu, a Jana Kowalskiego jeszcze szybciej. Wszystkich Janów szukasz jednak od pierwszej do ostatniej strony, bo są rozrzuceni po nazwiskach:' },
    8: { t: 'Klucz główny i `UNIQUE` mają indeks od razu, bo baza musi szybko sprawdzić, czy wartość już jest. Klucz obcy w PostgreSQL i Oracle go nie ma, i to najczęstszy brak w prawdziwych bazach. Zanim dodasz nowy, zobacz, co już jest i czego nikt nie używa:' },
    11: { t: 'Spis ułożono według kolumny, a nie według wyniku funkcji. Żeby użyć `LOWER(email)`, baza musiałaby przeliczyć każdy wiersz, czyli i tak przeczytać całość. Zapytanie działa i daje dobry wynik, więc nikt nie zauważy kłopotu, dopóki tabela jest mała:' },
    12: { t: 'Przelicz drugą stronę warunku, bo ona jest jedna, a wierszy jest milion. Rok zamieniasz na przedział dat, a mnożenie na dzielenie po prawej. Gdy się nie da, jak przy wielkości liter, załóż indeks na samym wyliczeniu:' },
    13: { t: '- Tak: klucze obce, kolumny z częstego `WHERE`, sortowanie list.\n- Tak: gdy zapytanie wybiera mały kawałek dużej tabeli. E-mail wskazuje jedną osobę, więc zyskuje najwięcej.\n- Nie: tabela ma kilkaset wierszy.\n- Nie: warunek pasuje do większości wierszy, np. `aktywny = TRUE`. Skakanie ze spisu do prawie każdego wiersza jest droższe niż czytanie po kolei.\n- Ostrożnie: tabela, do której ciągle coś dopisujesz, np. dziennik zdarzeń.\n- Nie „na wszelki wypadek”. Najpierw plan prawdziwego zapytania.' },
    14: { t: 'Indeks to posortowany spis: pomaga, gdy szukasz od początku wartości i trafiasz w niewiele wierszy. Zmierz zapytanie na dużych danych, obejrzyj plan, dodaj jeden indeks i porównaj liczbę przejrzanych wierszy. Jeśli nic się nie zmieniło, usuń go, bo płacisz za niego przy każdym zapisie. W warunku zostawiaj kolumnę samą po lewej stronie, w indeksie na kilku kolumnach zaczynaj od tej z równością, a przy każdym kluczu obcym sprawdź, czy indeks już jest. Wynik zapytania od indeksu nie zależy, więc możesz próbować bez obaw o dane.' },
  },
  o: {
    25: { D: 'Indeks trzeba najpierw włączyć' },
    30: { B: 'Zbyt małej puli połączeń' },
    36: { C: 'Sortowanie wyniku w pamięci' },
    38: { D: '20 dla każdej kolumny' },
    59: { C: 'W wyniku EXPLAIN' },
    61: { A: 'Czy aplikację uruchomiono ponownie' },
    85: { A: 'Gwiazdka czyta wiersze dwa razy' },
    87: { A: 'EXPLAIN z nazwą indeksu' },
    90: { B: 'Osoba, która projektuje ekrany' },
    96: { D: 'Brak widoku na zamówienia klienta' },
    97: { B: 'Zmieniam typ indeksów na HASH', C: 'Dzielę import na mniejsze pliki' },
    98: { C: 'Indeks na każdej kolumnie, pomiar' },
  },
  w: {
    1: 'Baza szuka w spisie, a potem czyta tylko wskazane wiersze. Kopią tabeli nie jest, bo ma zwykle jedną lub dwie kolumny i adresy. Usunięcie indeksu nie rusza danych.',
    2: 'Znajdujesz słowo alfabetycznie i od razu znasz stronę, zamiast czytać całość. Spis treści jest ułożony według rozdziałów, a nie słów, więc tak nie pomoże.',
    3: 'To pełne przejrzenie: tableScan w H2, Seq Scan w PostgreSQL. Wynik będzie dobry, tylko wolny, dlatego braku indeksu nie widać w testach. Baza sama go nie założy.',
    4: 'EXPLAIN pokazuje plan, a EXPLAIN ANALYZE dodatkowo wykonuje zapytanie i podaje prawdziwe liczby. Sam czas nic nie mówi, bo zależy od tego, co jest akurat w pamięci.',
    5: 'We wszystkich trzech przydaje się to, że wartości są już ułożone: szukanie, dobieranie par i kolejność. INSERT przeciwnie, zwalnia. Kolumn bez indeksu to nie dotyczy.',
    6: 'Każdy INSERT i DELETE musi poprawić także spis, a UPDATE zwykle wtedy, gdy zmienia jego kolumnę. SELECT nie zwalnia, ale przy dziesięciu indeksach zapis już wyraźnie.',
    7: 'Bez niego sprawdzenie „czy taki numer już jest?” wymagałoby czytania całej tabeli przy każdym dodaniu. Dlatego osobny indeks na id jest zbędny. To samo dotyczy kolumn UNIQUE.',
    8: 'Baza i tak znajduje miejsce na nową wartość, więc od razu widzi, że jest zajęte. Istniejących powtórek nie usunie, tylko odmówi założenia. Chroni też przy dwóch zapisach naraz.',
    9: 'Jak książka telefoniczna: nazwisko, a w obrębie nazwiska imię. Dni jednego klienta leżą obok siebie. Dwa osobne indeksy to coś innego i zwykle słabszego dla takiego pytania.',
    10: 'Indeks (klient_id, dzien) słabo pomoże w pytaniu o sam dzień, bo ten sam dzień jest przy każdym kliencie. Typ kolumny nie ma znaczenia. Przy sortowaniu kolejność też się liczy.',
    11: 'Indeks zmienia drogę do danych, a nie wynik. Dlatego można go dodać bez zmian w kodzie aplikacji. Puste adresy nie pasują, bo NULL nie równa się żadnemu tekstowi.',
    12: 'Spis bez powtórek nie może powstać z danych, które je mają, a baza nie wybierze, kogo usunąć. Najpierw znajdź je przez GROUP BY … HAVING COUNT(*) > 1. Sam indeks po danych zakładać wolno.',
    13: 'NULL nie równa się NULL, więc pustych może być wiele. Tak działa też PostgreSQL. Gdy adres ma być obowiązkowy, dodaj NOT NULL, bo UNIQUE tego nie zapewni.',
    14: 'UNIQUE na dwóch kolumnach zakazuje powtórzenia pary. Sam uczeń może się powtarzać, dlatego (1, 1) i (1, 2) weszły razem. Istnienia ucznia indeks nie sprawdza, to robi klucz obcy.',
    15: 'DROP INDEX kasuje spis, a nie dane. Baza przejrzy tabelę i znajdzie to samo, tylko wolniej. Dzięki temu zbędny indeks można usunąć bez obawy o wyniki.',
    16: 'Indeksów może być wiele, ale każdy potrzebuje własnej nazwy. Nadawaj nazwy z tabelą i kolumną, np. ix_t_b. W H2 i PostgreSQL nazwa musi być inna w całym schemacie, nie tylko w tabeli.',
    17: 'Warunek > 3 pomija trójkę, więc zostają 4 i 5. Z indeksem baza skacze od razu za numer 3 i czyta dwa wiersze. Tak samo szybko działa setna i milionowa strona.',
    18: 'Szukasz po zapisanych małych literach, więc „Ala@X.pl” pasuje jako „ala@x.pl”. Indeks na email_maly pomoże, a na email by nie pomógł. Kolumna wylicza się sama przy każdym zapisie.',
    19: 'Spis ułożono według email, a nie według LOWER(email). Pozostałe trzy zostawiają kolumnę samą, także LIKE ze znanym początkiem. Uwaga: w PostgreSQL LIKE może wymagać text_pattern_ops.',
    20: 'Spis jest alfabetyczny. „kot%” wskazuje jedno miejsce, a „%kot” żadnego, bo takie słowa zaczynają się od każdej litery. Sam LIKE nie jest winny, tylko procent na początku.',
    21: 'Kolumna stoi sama, więc baza znajdzie początek i koniec przedziału w spisie. Wersja z YEAR w BETWEEN nadal liczy funkcję dla każdego wiersza. Koniec zapisz jako „przed 1 stycznia”.',
    22: 'Najpierw trafia w klienta, a w jego wpisach w przedział dat, więc czyta tylko to, co trzeba. Pytania o sam dzień pomijają pierwszą kolumnę, a kwoty w tym spisie w ogóle nie ma.',
    23: 'Najpierw równość, potem przedział. Odwrotnie klient 7 byłby rozrzucony po wszystkich dniach i baza przejrzałaby wpisy wszystkich klientów od 1 maja. Sam dzień też zostawia tę pracę.',
    24: 'Spis po parze jest też ułożony po a, więc odpowie na te same pytania. Zostawiając oba, płacisz przy zapisie podwójnie. Wyjątek: indeks (a) z UNIQUE pilnuje danych.',
    25: 'Mała tabela mieści się w kilku blokach, a droga przez spis to dodatkowy skok. Dlatego testuj na dużych danych. Baza decyduje według prognozy kosztu, a nie według stałej granicy.',
    26: 'Skakanie ze spisu do prawie każdego wiersza kosztuje więcej niż czytanie po kolei. To rozsądna decyzja, a nie usterka. Indeks opłaca się przy kilku procentach wierszy.',
    27: 'Jedna wartość wskazuje jeden wiersz. To wysoka selektywność. Przy płci spis dzieli tabelę na dwie połowy, więc i tak trzeba przeczytać bardzo dużo.',
    28: 'Indeks częściowy trzyma tylko te wiersze, więc jest mały i tani w zapisie. Zapytanie musi mieć ten sam warunek, inaczej baza go nie użyje. H2 i MySQL nie mają takich indeksów.',
    29: 'MySQL i H2 zakładają go same i stąd przekonanie, że tak jest wszędzie. Bez niego wolne są złączenia i usuwanie rodzica. Warto mieć zapytanie, które wypisze klucze obce bez indeksu.',
    30: 'Baza musi sprawdzić, czy ktoś wskazuje na klienta, i czyta całe tabele dzieci. Sam wiersz klienta znajduje natychmiast, więc wina wydaje się dziwna. Pomoże indeks na klient_id w każdej z nich.',
    31: 'Filtr odrzucił prawie wszystko dopiero po odczytaniu. To klasyczny kandydat na indeks. „Removed” brzmi groźnie, ale danych nikt nie usunął, pominięto je tylko w wyniku.',
    32: 'Dlatego EXPLAIN ANALYZE DELETE… usunie wiersze. Otocz je transakcją i wycofaj. W zamian dostajesz prawdziwe liczby obok prognozy, a różnica między nimi często wskazuje winnego.',
    33: 'Na błędnej prognozie baza wybiera złą drogę, np. złączenie w pętli dobre dla 10 wierszy. Statystyki starzeją się po dużym imporcie. DISTINCT zmieniłby wynik, a nie prognozę.',
    34: 'Baza nie musi zaglądać do tabeli, więc czyta dużo mniej. W PostgreSQL pomaga w tym INCLUDE. Tabela, która ciągle się zmienia, częściowo psuje ten zysk, dopóki nie przejdzie VACUUM.',
    35: 'Kolumna jest tylko dołączona, spis nie jest po niej ułożony. Szukać i sortować po niej się więc nie da. Zysk jest dla zapytań typu „suma kwot klienta”, które kończą się w spisie.',
    36: 'Najpierw powstaje lista bloków, a potem każdy czytany jest raz i po kolei. Dobre, gdy pasuje sporo wierszy, ale nie większość. Indeks jest tu w użyciu, choć nazwa tego nie mówi.',
    37: 'Wpisy klienta leżą już ułożone po dacie, więc wystarczy przeczytać dziesięć z końca, bez sortowania. Indeks na samym dniu kazałby omijać zamówienia innych klientów.',
    38: 'Najmniejszy może być ostatni, więc trzeba obejrzeć całość i dopiero wtedy odciąć 20. Z indeksem wystarczy pierwszych 20 wpisów. LIMIT zmniejsza wynik, a nie zawsze pracę.',
    39: 'Spis jest ułożony, ale nie wie, który wpis jest stutysięczny, więc trzeba je odliczyć. Lepiej zapamiętać ostatni numer: WHERE nr > ? ORDER BY nr LIMIT 20.',
    40: 'H2 zamienia każdy tekst na liczbę, więc 007 też pasuje, a indeks na tekście nie skróci szukania. PostgreSQL odmówi takiego porównania. Porównuj w tym samym typie: numer = \'7\'.',
    41: 'Jeden wiersz to wpis do tabeli i do dziesięciu spisów. Dziennik czyta się rzadko, a pisze ciągle, więc rachunek wychodzi źle. Zwykle wystarczy jeden indeks, na czasie.',
    42: 'Licznik pokazuje, ile razy indeks był użyty od ostatniego zerowania. Sprawdź też kopie do odczytu i raporty raz w miesiącu. UNIQUE zostaw, bo pilnuje danych, nawet gdy nikt przez niego nie szuka.',
    43: 'Trwa dłużej, ale zapisy działają. Zwykłe CREATE INDEX zatrzyma je na cały czas budowy. Nie może stać w transakcji, więc daj mu osobną migrację.',
    44: 'Zajmuje miejsce i spowalnia zapis, a nie pomaga, bo baza go nie używa. Usuń go i załóż ponownie. Przy ponownej próbie z IF NOT EXISTS ta zepsuta nazwa udawałaby gotowy indeks.',
    45: 'Każdy węzeł ma setki gałęzi, więc drzewo jest bardzo płaskie: 300 × 300 × 300 to już 27 milionów. Dwadzieścia poziomów miałoby drzewo o dwóch gałęziach, znane z zadań w Javie.',
    46: 'Najwyżej dochodzi jeden poziom drzewa. Pełne przejrzenie zwolni dziesięciokrotnie. Dlatego brak indeksu boli dopiero po roku, gdy danych przybyło, a kodu nikt nie zmieniał.',
    47: 'Dla każdego słowa trzyma listę wierszy, w których ono występuje, jak skorowidz z wieloma stronami przy haśle. Zapis do niego jest droższy. Do liczb i dat zostaje zwykły B-tree.',
    48: 'Teksty dzielone są na trójki liter, więc środek słowa też da się znaleźć. Zwykły indeks potrzebuje początku. Przy bardzo krótkim fragmencie, np. dwóch literach, zysk znika.',
    49: 'Kolejne numery dopisują się na końcu spisu, a losowe rozrzucają się wszędzie i co chwilę potrzebny jest inny blok z dysku. UUID w wersji 7 zaczyna się od czasu, więc nowe wpisy trafiają na koniec.',
    50: 'Tabela jest tam jednocześnie spisem po kluczu głównym. Pozostałe indeksy zawierają klucz główny zamiast adresu, dlatego powinien być krótki. Długi tekst jako klucz powiększa je wszystkie.',
    51: 'Bez ORDER BY po dodaniu indeksu może się zmienić kolejność wierszy, i to wychodzi na jaw jako „błąd”. Z jednoznaczną kolejnością wynik jest zawsze ten sam, tylko szybciej.',
    52: 'Spis ułożony po kliencie nic nie wie o zamówieniach innych z tego dnia. PostgreSQL potrafi połączyć dwa indeksy. Gdzie indziej pomaga UNION dwóch prostych zapytań.',
    53: 'W H2 i PostgreSQL puste wartości też są w spisie, więc indeks może tu pomóc. Oracle w zwykłym indeksie na jednej kolumnie pomija wiersze z samym NULL. Ten sam SQL bywa tam więc wolny.',
    54: 'Chcesz wszystkiego poza jednym kawałkiem spisu, więc i tak czytasz prawie całość. != to ten sam znak w innym zapisie. Jeśli szukasz rzadkich wyjątków, pomoże indeks częściowy.',
    55: 'Spis jest posortowany: najmniejszy stoi pierwszy, a największy ostatni. Reszty nie trzeba czytać. Kolejność dodania do tabeli, tu 12 i 7, nie ma znaczenia.',
    56: 'Każda transakcja może widzieć inną liczbę wierszy, więc baza nie trzyma gotowej. Może czytać mniejszy indeks zamiast tabeli, ale nadal cały. Do przybliżenia jest pg_class.reltuples.',
    57: 'Plan może zależeć od wartości: „nowe” to 1% wierszy, a „wyslane” 99%. Sam tekst ze znakami ? więc nie wystarczy. Z nazwy metody wynikowego SQL często nie da się odgadnąć.',
    58: 'Działa tylko przy tworzeniu schematu przez Hibernate, czyli zwykle w testach. Na produkcji zapisz indeks w migracji. @Column nie ma takiego ustawienia, jest w nim tylko unique.',
    59: 'Sortuj po łącznym czasie: 5 ms wykonywane milion razy kosztuje więcej niż jedna wolna minuta. pg_indexes powie tylko, jakie indeksy są. EXPLAIN bada jedno zapytanie, które już znasz.',
    60: 'Przy stu wierszach każde zapytanie jest szybkie. Wygeneruj w testach sto tysięcy, a problem zobaczysz przed wdrożeniem. Kolejność kolumn w SELECT nie ma znaczenia.',
    61: 'Funkcja albo zamiana typu najczęściej wyłącza indeks. Potem sprawdź: czy tabela jest duża, ile wierszy pasuje i czy statystyki są świeże. Uruchamianie aplikacji nie ma na plan wpływu.',
    62: 'Bezużyteczny indeks nadal spowalnia każdy zapis i zajmuje miejsce. „Na przyszłość” zwykle oznacza na zawsze. Dodanie UNIQUE zmieniłoby regułę danych, a to zupełnie inna decyzja.',
    63: 'Zbudowanie spisu raz, z posortowanych danych, jest tańsze niż 10 mln poprawek. UNIQUE to wyjątek, bo pilnuje danych w trakcie. Przy używanej tabeli taki pomysł zatrzymałby aplikację.',
    64: 'Bez strażnika plik z powtórkami wejdzie po cichu, a po imporcie baza odmówi założenia UNIQUE. Albo wczytaj do tabeli pomocniczej, oczyść i dopiero przenieś.',
    65: 'To aktualizacja HOT: nowa wersja wiersza trafia do tego samego bloku, jeśli jest tam miejsce. Jeden zbędny indeks na często zmienianej kolumnie potrafi ją wyłączyć.',
    66: 'Zmiana wartości przenosi wpis w inne miejsce spisu, i to co minutę dla każdej osoby. Zapytaj, kto naprawdę szuka po tej kolumnie. Czasem lepiej zapisywać ją rzadziej.',
    67: 'Skrót wartości nic nie mówi o tym, co jest większe. Nie pomoże więc w <, BETWEEN ani ORDER BY. Zwykły indeks prawie zawsze wystarcza, bo dokładną wartość też znajduje szybko.',
    68: 'Pamięta tylko najmniejszą i największą datę w grupie bloków i pomija te, które nie pasują. Działa, gdy dane leżą w kolejności dat. Zamiast gigabajtów zajmuje kilobajty lub megabajty.',
    69: 'Trzy filtry to osiem zestawów. Zwykle dwa indeksy obsłużą prawie cały ruch, bo ludzie wybierają podobnie. Jeden na wszystkich kolumnach pomoże tylko wtedy, gdy podano pierwszą.',
    70: 'Brak środkowej kolumny przerywa zawężanie, bo daty są ułożone osobno w każdym stanie. Nadal czyta tylko wpisy klienta, więc zysk jest duży. Warunku nigdy nie pominie.',
    71: 'Pytanie o ósmą kolumnę nadal przegląda wszystko, a każdy zapis poprawia ogromny wpis. Lepiej dwa krótkie, dobrane do prawdziwych pytań. PostgreSQL pozwala na 32 kolumny, tylko nie warto.',
    72: 'Drzewo jest ułożone, a kierunek czytania dowolny. DESC ma sens przy mieszanych kierunkach, np. dzien DESC, nr ASC, bo wtedy od końca wychodzi zły układ drugiej kolumny.',
    73: 'Miejsce po usuniętych wpisach nie zawsze da się wykorzystać. REINDEX CONCURRENTLY w PostgreSQL buduje go od nowa bez długiej blokady. Samo upływanie czasu nic nie powiększa.',
    74: 'Kolumna klienci.id ma już indeks z klucza głównego, a klucz obcy trzeba dopisać samemu. JOIN niczego nie zakłada. Bez indeksu pytanie „zamówienia tego klienta” czyta całą tabelę.',
    75: 'Obie mogą przejść sprawdzenie, bo żadna jeszcze nie zapisała, ale tylko jeden zapis trafi do spisu. Druga dostanie błąd 23505, który zamieniasz na „adres zajęty”.',
    76: 'Dla spisu na email to dwa różne teksty, a po LOWER są takie same. Albo zapisuj zawsze małymi literami, wtedy wystarczy zwykły UNIQUE. Długość kolumny niczego tu nie zmienia.',
    77: 'Zamkniętych koszyków może być wiele, bo nie trafiają do spisu. Zwykłe UNIQUE (klient_id) pozwoliłoby na jeden koszyk w życiu, a (klient_id, aktywny) na jeden aktywny i jeden zamknięty.',
    78: 'Zwykły UNIQUE blokowałby adres na zawsze, bo usunięty wiersz nadal jest w tabeli. (email, id) nie pilnuje niczego, bo id jest zawsze inne. Do spisu trafiają tylko aktywne konta.',
    79: 'Plan oceniaj na danych podobnych rozmiarem do produkcji. Dziesięć wierszy to jeden blok, więc nie ma czego przyspieszać. Test wymagający tu indeksu sprawdzałby nieprawdziwą sytuację.',
    80: 'Pierwsze czytanie poszło z dysku, drugie z pamięci. Gotowego wyniku PostgreSQL nie zapamiętuje. Mierz kilka razy i patrz też na liczbę bloków: EXPLAIN (ANALYZE, BUFFERS).',
    81: 'Np. 50 nieprzeczytanych na milion. Wtedy lepszy jest indeks częściowy, bo trzyma tylko te 50. Dla wartości, którą ma połowa wierszy, baza i tak przeczyta całą tabelę.',
    82: 'W spisie wpisy klienta 5 leżą obok siebie, więc baza liczy grupę po grupie i nie musi sortować. Klient 5 ma zamówienia 1 i 3, a klient 8 jedno. Bez indeksu wynik byłby taki sam.',
    83: 'Indeks pomaga przy małym kawałku, a tu trzeba przeczytać większość. Lepszy jest widok zmaterializowany lub tabela dzienna. Raport może też czytać z kopii bazy, żeby nie zwalniać sklepu.',
    84: 'Zapytanie kończy się w spisie i do tabeli w ogóle nie zagląda. SELECT * zwykle to psuje, bo prosi o kolumny spoza indeksu. Nie rób jednak z indeksu kopii całej tabeli.',
    85: 'Dla każdego trafienia baza musi zajrzeć do tabeli. Wypisz tylko te kolumny, których używasz. Warunki z WHERE działają nadal, zmienia się ilość czytanych danych.',
    86: 'Do dokładnego porównania wystarczy skrót tekstu, a do słów wyszukiwanie pełnotekstowe. PostgreSQL odmówi zresztą wpisu większego niż ok. 2,7 kB, i to dopiero przy zapisie długiego opisu.',
    87: 'Pokaże plan tak, jakby indeks istniał, a zakłada go tylko na niby, w Twoim połączeniu. EXPLAIN VERBOSE dopisuje szczegóły prawdziwego planu. Prawdziwy czas i tak trzeba zmierzyć.',
    88: 'Baza może iść inną drogą i pierwszy trafi się inny wiersz. Wcześniej też był przypadkowy, tylko powtarzalny. Dodaj ORDER BY z jednoznaczną kolumną, a wynik przestanie zależeć od indeksów.',
    89: 'Po pierwszym zawężeniu resztę warunków tańsze jest sprawdzić w wierszach. Dlatego jeden indeks na dwóch kolumnach bywa lepszy niż dwa osobne. PostgreSQL czasem łączy dwa przez BitmapAnd.',
    90: 'Indeks odpowiada na konkretne pytanie, więc trzeba to pytanie znać. Zapisz w migracji, na jakie, a za rok nikt nie będzie się bał go usunąć. Hibernate nie wie, o co pytasz najczęściej.',
    91: 'Dodaj przykład z planem: 20 001 przejrzanych wierszy przed i 21 po. Wspomnij cenę, bo „przyspiesza zapytania” to tylko połowa odpowiedzi. Kopia i numer to częste nieporozumienia.',
    92: 'Wspomnij też o indeksach, których nikt nie używa, i jak je znaleźć. SELECT od nadmiaru prawie nie zwolni, a danych indeksy nie psują. Liczy się równowaga odczytu i zapisu.',
    93: 'Książka telefoniczna ułożona po nazwisku nie znajdzie wszystkich Janów. Dodaj, że czasem baza przejrzy cały spis zamiast tabeli, bo jest mniejszy. To nadal czytanie wszystkiego.',
    94: 'Przy małej tabeli albo słabym warunku nie da nic, a baza go po prostu pominie. Pozostałe trzy zdania są prawdziwe. Słowo „zawsze” w pytaniach o wydajność powinno zapalić lampkę.',
    95: 'Kolumna stoi sama, a po drugiej stronie jest gotowa wartość. W pozostałych każdy wiersz trzeba najpierw przeliczyć. Trzecie i czwarte popraw na przedział dat, np. dzien > CURRENT_DATE - 1.',
    96: 'Czas rośnie razem z liczbą wszystkich zamówień, a nie zamówień tego klienta. To typowy ślad brakującego indeksu na klient_id. Potwierdź planem, a widok niczego by tu nie zmienił.',
    97: 'Każdy wiersz importu poprawia każdy ze spisów. Sprawdź statystyki użycia, zanim cokolwiek skasujesz. Mniejsze pliki rozłożą pracę w czasie, ale jej nie zmniejszą.',
    98: 'Pierwszy pomiar mówi, czy w ogóle jest problem, a drugi, czy zniknął. Zmieniaj jedną rzecz na raz, inaczej nie wiesz, co pomogło, a co tylko spowalnia zapis.',
    99: 'Dwie równości na początku, a sortowana kolumna na końcu, więc pasujące wiersze leżą obok siebie już w dobrej kolejności. Z dniem na początku baza przejrzy wszystkich klientów.',
    100: 'Pytanie znajdziesz w logach, a cenę w czasie zapisu. Więcej nie znaczy lepiej, a baza sama indeksów nie założy. Bez zmierzonego zapytania indeks to tylko zgadywanie.',
  },
};

module.exports.nowe = [
  { po: 4, h: 'Rachunek: skąd te trzy lub cztery kroki', t: 'Drzewo nie dzieli danych na pół, tylko na setki części. Jedna strona indeksu ma zwykle 8 kB i mieści kilkaset wartości z adresami. Policzmy dla 300:\n\n1. **Jeden poziom**: 300 wierszy.\n2. **Dwa poziomy**: 300 razy 300, czyli 90 tysięcy.\n3. **Trzy poziomy**: 27 milionów.\n4. **Cztery poziomy**: ponad 8 miliardów.\n\nMilion wierszy mieści się więc w trzech poziomach, a do tego dochodzi odczyt samego wiersza z tabeli. Górne poziomy prawie zawsze leżą już w pamięci, więc z dysku czyta się zwykle jedną lub dwie strony.\n\nTeraz druga strona rachunku. Jeśli warunek pasuje do połowy miliona wierszy, indeks oznacza pół miliona skoków do tabeli w różne miejsca. Przeczytanie całej tabeli po kolei jest wtedy tańsze i baza wybierze właśnie je. To nie jest błąd bazy.' },
  { po: 8, h: 'Prześledź to sam: osiem pytań do jednego indeksu', t: 'Tabela ma 20 000 zamówień i indeks na parze (klient, dzień). Pytamy bazę o plan ośmiu warunków i odczytujemy z niego liczbę przejrzanych wierszy. Mała liczba znaczy, że indeks pomógł.\n\n1. **Sam klient**: 20 jego zamówień, a do tego jeden wiersz kontrolny.\n2. **Klient i dzień**: jeszcze mniej.\n3. **Sam dzień**: cała tabela. Brakuje pierwszej kolumny.\n4. **Wyliczenie na kolumnie**, `klient_id + 0`: cała tabela, choć wynik jest ten sam.\n5. **Klucz główny**: dwa wiersze, bo ma własny indeks.\n6. **`LIKE` z początkiem** korzysta z indeksu na kodzie, a **`LIKE` z końcówką** nie.\n\nTreść wyniku nigdy się nie zmienia. Zmienia się tylko praca. Dokładna liczba może się nieco różnić między wersjami H2, a w PostgreSQL odczytasz ją z `EXPLAIN ANALYZE`.', k: String.raw`import java.sql.*;

static String plan(Statement s, String warunek) throws SQLException {
    try (ResultSet r = s.executeQuery("EXPLAIN ANALYZE SELECT * FROM zamowienia WHERE " + warunek)) {
        r.next();
        String opis = r.getString(1);
        Matcher m = Pattern.compile("scanCount: (\\d+)").matcher(opis);
        int wiersze = m.find() ? Integer.parseInt(m.group(1)) : -1;
        return (opis.contains("tableScan") ? "cała tabela, " : "indeks, ") + wiersze;
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:indeksy"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, dzien DATE, kod VARCHAR(20))");
    s.execute("""
            INSERT INTO zamowienia
            SELECT x, MOD(x, 1000), DATEADD('DAY', MOD(x, 7919) / 22, DATE '2026-01-01'), 'K' || (x + 10000) || 'Z'
            FROM SYSTEM_RANGE(1, 20000)""");
    System.out.println("bez indeksu:    " + plan(s, "klient_id = 507"));
    s.execute("CREATE INDEX ix_klient_dzien ON zamowienia (klient_id, dzien)");
    s.execute("CREATE INDEX ix_kod ON zamowienia (kod)");
    s.execute("ANALYZE");                                         // baza liczy statystyki

    System.out.println("klient:         " + plan(s, "klient_id = 507"));
    System.out.println("klient i dzień: " + plan(s, "klient_id = 507 AND dzien >= '2026-12-01'"));
    System.out.println("sam dzień:      " + plan(s, "dzien = '2026-05-01'"));
    System.out.println("klient + 0:     " + plan(s, "klient_id + 0 = 507"));
    System.out.println("klucz główny:   " + plan(s, "nr = 507"));
    System.out.println("LIKE 'K1250%':  " + plan(s, "kod LIKE 'K1250%'"));
    System.out.println("LIKE '%07Z':    " + plan(s, "kod LIKE '%07Z'"));
}
// bez indeksu:    cała tabela, 20001
// klient:         indeks, 21
// klient i dzień: indeks, 3
// sam dzień:      cała tabela, 20001
// klient + 0:     cała tabela, 20001
// klucz główny:   indeks, 2
// LIKE 'K1250%':  indeks, 11
// LIKE '%07Z':    cała tabela, 20001`,
    grafika: { plik: 't-czy-pomoze', svg: ['tabele', { title: 'Czy indeks (klient_id, dzien) pomoże?', alt: 'Tabela sześciu warunków dla indeksu na parze klient i dzień. Pomaga przy samym kliencie, przy kliencie i dniu oraz przy sortowaniu po dniu dla jednego klienta. Nie pomaga przy samym dniu, przy wyliczeniu na kolumnie i przy warunku różne od.', note: 'Kolumna musi stać sama, a pierwsza kolumna indeksu musi być w warunku.', tables: [{ name: 'Warunek i odpowiedź', cols: ['warunek', 'pomoże', 'dlaczego'], rows: [['klient_id = 507', 'tak', 'pierwsza kolumna'], ['klient_id = 507 AND dzien >= …', 'tak', 'obie, równość pierwsza'], ['klient_id = 507 ORDER BY dzien', 'tak', 'wpisy już ułożone'], ['dzien >= …', 'nie', 'brak pierwszej kolumny'], ['klient_id + 0 = 507', 'nie', 'kolumna w wyliczeniu'], ['klient_id <> 507', 'nie', 'pasuje prawie wszystko']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'ok', '3,1': 'no', '4,1': 'no', '5,1': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: strażnik indeksów', t: 'Najczęstszy brak to klucz obcy bez indeksu, a najczęstszy nadmiar to dwa indeksy na to samo. Program znajduje jedno i drugie, zanim poczują to klienci.\n\n1. **`getImportedKeys()`** podaje klucze obce tabeli, a **`getIndexInfo()`** jej indeksy z kolejnością kolumn. To zwykłe JDBC, więc zadziała także z PostgreSQL.\n2. **Mapa kolumn.** Każdy indeks zamieniamy na listę kolumn w dobrej kolejności.\n3. **Brak**: klucz obcy, którego kolumna nie stoi na pierwszym miejscu w żadnym indeksie. Druga pozycja się nie liczy.\n4. **Nadmiar**: indeks, którego kolumny są początkiem innego. Indeks unikalny zostaje, bo pilnuje też powtórek.\n5. **H2 sam zakłada indeks na klucz obcy**, więc tu brak udajemy tabelą, w której klucz obcy dopiero planujemy. Lista `planowane` udaje PostgreSQL, który takiego indeksu nie doda.\n\nProgram podpowiada, a nie decyduje. Zanim coś usuniesz, sprawdź na produkcji, czy indeks jest używany.', k: String.raw`import java.sql.*;

static Map<String, List<String>> indeksy(Connection c, String tabela, Set<String> unikalne) throws SQLException {
    Map<String, TreeMap<Integer, String>> kolumny = new TreeMap<>();
    try (ResultSet r = c.getMetaData().getIndexInfo(null, "PUBLIC", tabela, false, true)) {
        while (r.next()) {
            String nazwa = r.getString("INDEX_NAME");
            if (nazwa == null) continue;                           // wiersz ze statystyką tabeli
            kolumny.computeIfAbsent(nazwa, n -> new TreeMap<>())
                    .put(r.getInt("ORDINAL_POSITION"), r.getString("COLUMN_NAME"));
            if (!r.getBoolean("NON_UNIQUE")) unikalne.add(nazwa);
        }
    }
    Map<String, List<String>> wynik = new TreeMap<>();
    kolumny.forEach((nazwa, k) -> wynik.put(nazwa, List.copyOf(k.values())));
    return wynik;
}

static boolean poczatek(List<String> krotszy, List<String> dluzszy) {
    return krotszy.size() < dluzszy.size() && dluzszy.subList(0, krotszy.size()).equals(krotszy);
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:straznik"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (nr INT, klient_id INT, adres_id INT, dzien DATE)");
    s.execute("CREATE UNIQUE INDEX uq_nr ON zamowienia (nr)");
    s.execute("CREATE INDEX ix_nr_dzien ON zamowienia (nr, dzien)");
    s.execute("CREATE INDEX ix_klient ON zamowienia (klient_id)");
    s.execute("CREATE INDEX ix_klient_dzien ON zamowienia (klient_id, dzien)");
    s.execute("CREATE INDEX ix_dzien_adres ON zamowienia (dzien, adres_id)");

    Set<String> unikalne = new TreeSet<>();
    Map<String, List<String>> indeksy = indeksy(c, "ZAMOWIENIA", unikalne);
    indeksy.forEach((nazwa, kolumny) -> System.out.println(nazwa + " " + kolumny));

    List<String> planowane = List.of("KLIENT_ID", "ADRES_ID");
    for (String kolumna : planowane) {
        if (indeksy.values().stream().noneMatch(k -> k.getFirst().equals(kolumna))) {
            System.out.println("BRAK: " + kolumna + " nie jest pierwsza w żadnym indeksie");
        }
    }
    indeksy.forEach((a, ka) -> indeksy.forEach((b, kb) -> {
        if (!unikalne.contains(a) && poczatek(ka, kb)) System.out.println("ZBĘDNY: " + a + ", wystarczy " + b);
    }));
}
// IX_DZIEN_ADRES [DZIEN, ADRES_ID]
// IX_KLIENT [KLIENT_ID]
// IX_KLIENT_DZIEN [KLIENT_ID, DZIEN]
// IX_NR_DZIEN [NR, DZIEN]
// UQ_NR [NR]
// BRAK: ADRES_ID nie jest pierwsza w żadnym indeksie
// ZBĘDNY: IX_KLIENT, wystarczy IX_KLIENT_DZIEN` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **W planie `Seq Scan` mimo indeksu.** Kolumna jest w funkcji, warunek pasuje do wielu wierszy albo tabela jest mała.\n- **Ta sama strona raz szybka, raz wolna.** Jeden klient ma pięć zamówień, a inny pół miliona.\n- **Usunięcie jednego klienta trwa minutę.** Baza przegląda całą tabelę zamówień, bo klucz obcy nie ma indeksu.\n- **Import zwolnił po dodaniu indeksów.** Każdy trzeba uzupełnić przy każdym wierszu. Przy dużym imporcie załóż je na końcu.\n- **`CREATE INDEX` zatrzymał zapisy.** W PostgreSQL użyj `CREATE INDEX CONCURRENTLY`.\n- **Baza źle szacuje liczbę wierszy.** Statystyki są stare. Pomoże `ANALYZE`.\n- **W testach szybko, na produkcji wolno.** Testujesz na stu wierszach.\n- **Daleka strona listy ładuje się długo.** Przy `OFFSET 100000` baza i tak przechodzi przez sto tysięcy wpisów. Zapamiętaj ostatni numer i szukaj większych od niego.' },
];
