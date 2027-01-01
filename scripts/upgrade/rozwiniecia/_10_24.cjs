// 10/24 Filtry z opcjonalnych pól: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Formularz wyszukiwania ma status, daty, kwoty i klienta. Człowiek wypełnia dwa pola z sześciu. Zbudujesz zapytanie, które ma tylko potrzebne warunki, i poznasz pułapki dat, list, znaku `%` oraz `NULL`.\n\nPo tej lekcji będziesz umieć:\n\n- składać `WHERE` z kawałków bez wklejania wartości,\n- odróżnić „nie wybrano” od „szukaj pustego”,\n- zapisać zakres dat, który nie gubi ostatniego dnia,\n- wskazać warunek, który nigdy nie może być opcjonalny.' },
    2: { t: 'Sześć pól, z których każde może być puste, daje 64 kombinacje. Nikt nie napisze 64 zapytań. Program składa `WHERE` z gotowych kawałków, takich jak `status = ?`.\n\nTekst kawałków jest zawsze z twojego kodu. Wartości klienta idą osobno, przez `?`. Zmienia się więc tylko to, czy dany kawałek w ogóle się pojawi.\n\nW poprzedniej lekcji od klienta zależała nazwa kolumny, dlatego potrzebna była lista. Tu nazwy kolumn są stałe.' },
    3: { t: 'Na bloczku kelner zapisuje tylko to, o co prosisz: „bez cebuli”, „duża”. Puste pola nic nie znaczą. Nikt nie przynosi pizzy „z niczym”, bo pole sosu zostało puste. Brak filtra to „wszystko jedno”, a nie „szukaj pustego”.' },
    4: { t: 'Dodawaj zawsze jedno i drugie naraz. Kolejność sama się wtedy zgadza. Zamiana dwóch kwot miejscami nie zgłosi błędu, bo obie są liczbami, tylko lista będzie pusta:' },
    5: { t: 'Zbiera kawałki i wartości. Gdy nie ma żadnego, nie pisze słowa `WHERE`. Starszy sposób to `WHERE 1 = 1` na początku i dopisywanie `AND …`. Działa tak samo, tylko w zapytaniu zostaje zbędny warunek:' },
    6: { t: 'Ten sam obiekt służy do listy i do liczenia, więc oba zapytania zawsze się zgadzają. Twórz nowy dla każdej prośby. Wspólny w polu usługi zmieszałby filtry różnych klientów:' },
    7: { t: 'Dla trzech statusów potrzebne są trzy znaki zapytania. Pustą listę rozstrzygnij sam, zanim powstanie SQL: `IN ()` to w PostgreSQL błąd składni, a w H2 pusty wynik:' },
    8: { t: 'Zapytanie działa, ale wynik jest zły. Baza nie zgłosi żadnego z tych błędów, więc sprawdź je testem:', k: '' },
    9: { t: '- Filtry w sklepie i w panelu: `?status=NOWE&od=2026-01-01`.\n- Spring Data: `Specification` oraz `Example`.\n- Hibernate: Criteria API; Querydsl i jOOQ: warunki jako obiekty w Javie.\n- MyBatis: znaczniki `<if>` i `<where>`.\n- Raporty z zakresem dat i kwot.\n- Rekrutacja: „jak zbudujesz wyszukiwarkę z opcjonalnymi polami?”.' },
    10: { t: '- `OR` bez nawiasów: `a AND b OR c` znaczy `(a AND b) OR c`.\n- Warunek „tylko moje zamówienia” dodany jako opcjonalny. Gdy przyjdzie `null`, klient zobaczy cudze.\n- `UPDATE` i `DELETE` z opcjonalnym `WHERE`: bez filtrów zmienią całą tabelę.\n- `JOIN` dodany dla filtra powiela wiersze. Użyj `EXISTS`.\n- Nieznany parametr w adresie, np. `?statsu=NOWE`, pominięty po cichu.\n- Funkcja na kolumnie, np. `CAST(czas AS DATE) = ?`: zwykły indeks nie pomoże.\n- Enum przez `setObject`: H2 odmawia. Podaj `status.name()`.' },
    11: { t: 'Warunek jest opcjonalny, więc ktoś skleił także wartość. Nawet warunek na klienta tu nie pomoże, bo `OR` na końcu przepuszcza wszystko:' },
    12: { t: 'Warunek obowiązkowy nie przechodzi przez sprawdzenie „czy null”. Gdy brakuje numeru klienta, metoda ma się zatrzymać, a nie poszerzyć wynik:' },
    13: { t: '- Jeden lub dwa warianty: osobne, zwykłe zapytania.\n- Kilka opcjonalnych pól: mała klasa `Where`.\n- Dziesiątki filtrów i złączeń: jOOQ, Querydsl lub `Specification`.\n- Szukanie po słowach w opisach: wyszukiwanie pełnotekstowe, a nie `LIKE`.\n- Sztuczka `(? IS NULL OR status = ?)`: krótka, ale baza może wtedy pominąć indeks. Na H2 z 300 000 wierszy trwała 62 ms, a zwykłe `status = ?` 0,4 ms.' },
    14: { t: 'Dodawaj kawałek SQL i wartość zawsze razem. Brak filtra to nie pusta wartość. Uważaj na koniec dnia, znak `%`, `NULL` i nawiasy przy `OR`. Warunek bezpieczeństwa nigdy nie jest opcjonalny. Listę i licznik buduj z tego samego `WHERE`.' },
  },
  o: {
    12: { A: 'Drugi filtr zostanie pominięty' },
    15: { D: 'Wymusza użycie indeksu na kluczu głównym' },
    37: { D: 'Policzyć wszystkie wiersze w tabeli' },
    39: { D: 'Zgłoś brak wymaganego pola' },
    43: { B: 'Zamienić = na LIKE bez znaku %', D: 'Dodać indeks na nazwie' },
    45: { A: 'Większą pulę połączeń', C: 'Sortowanie po trafności', D: 'Szukanie wyłącznie po numerze' },
    46: { C: 'Zapisywać każdą literę w tabeli' },
    49: { C: 'Zapisywać to samo na poziomie DEBUG', D: 'Wyłączyć logowanie zapytań w całym programie' },
    52: { D: 'Baza sama dobierze strefę do kolumny' },
    56: { B: 'Zbyt długi tekst zapytania' },
    59: { D: 'Błąd 500, bo zakres jest niemożliwy' },
    60: { B: 'Nigdzie, baza zaokrągli', D: 'W bazie, rzutując grosze na tekst' },
    63: { D: 'Sprawdzenie zapytania przed uruchomieniem bazy' },
    66: { A: 'Zostawić, null i tak pominie filtr' },
    74: { A: 'Numer twojej sesji', B: 'Zapytanie SQL z wartościami' },
    75: { B: 'Zamienić na numer strony' },
    76: { D: 'Baza sama utnie go do długości kolumny' },
    77: { D: 'Tylko znak procentu' },
    82: { B: 'Żeby sterownik powtórzył zapytanie', C: 'Żeby baza wybrała szybszy plan' },
    83: { D: 'Liczyć wiersze po pobraniu strony' },
    84: { B: 'Zapisać go tylko w kodzie, bo klient i tak zapyta' },
    85: { D: 'Bo zawiera strefę czasową' },
    86: { C: 'Gdy filtrujesz po dacie i statusie' },
    88: { A: 'Bo brakuje w nim sortowania' },
    94: { A: 'Czy zapytanie ma LIMIT', B: 'Czy użyto StringBuilder', C: 'Czy wszystkie kolumny mają indeks' },
    95: { D: 'Osobny adres na każdą kombinację' },
    96: { B: 'GET z listą w nagłówku Cookie' },
    97: { C: 'Klasę Where, bo ma o jedno pole mniej', D: 'Wiersze, które ten filtr odrzucał' },
    98: { A: 'Większa strona, więcej indeksów i DISTINCT' },
  },
  w: {
    1: 'AND wymaga obu warunków naraz. Opłacone są 2 i 3, ale tylko trzecie kosztuje co najmniej 200. Gdyby stało tu OR, wynik byłby [2, 3].',
    2: 'AND wiąże mocniej: (kwota >= 100 AND klient = Ala) OR (status = NOWE AND klient = Ala). Zamówienie 1 za 50 weszło drugą drogą, choć kwota miała być od 100. Nawias wokół OR mówi, co z czym łączyć.',
    3: 'Porównanie z NULL nie daje prawdy, tylko „nie wiadomo”, więc zamówienie 4 bez klienta wypadło. Kto chce je zobaczyć, musi dopisać OR klient IS NULL.',
    4: 'Ten zapis traktuje NULL jak zwykłą, inną wartość, więc 4 zostaje. Zwykłe <> by je pominęło. Znają go PostgreSQL i H2, a MySQL ma do tego osobny operator <=>.',
    5: 'Bez kawałków nie wolno pisać WHERE, bo zapytanie miałoby błąd składni. join pustej listy daje pusty tekst, więc samo słowo zostałoby na końcu. Stąd warunek isEmpty().',
    6: 'nCopies tworzy listę trzech znaków, a join wstawia przecinki tylko między nie. Ręczna pętla łatwo zostawia przecinek na końcu, a wtedy IN (?, ?, ?, ) nie przejdzie.',
    7: 'Wzór to %%%, więc pasuje każdy klient poza NULL. Parametr chroni przed wstrzyknięciem, ale % ma znaczenie w samym LIKE. Trzeba go poprzedzić znakiem ucieczki i dodać ESCAPE.',
    8: 'Pusty tekst to nie null, więc warunek trafił do zapytania i program szuka statusu równego "". Formularze wysyłają puste pola właśnie tak. Zamień je wcześniej na brak filtra.',
    9: 'Sama data oznacza północ. Wejście 31 stycznia o 15:30 jest późniejsze, więc wypadło i zostało tylko to z 30 stycznia. Użyj: czas < 1 lutego.',
    10: 'NOT IN rozwija się do klient <> Ala AND klient <> NULL, a ta druga część nigdy nie jest prawdą. Wynik jest więc zawsze pusty. Usuń NULL z listy albo użyj NOT EXISTS.',
    11: 'Zamówienie 1 ma dwie pasujące pozycje, a JOIN tworzy wiersz dla każdej, więc pojawia się dwa razy. EXISTS oddałby je raz, bo pyta tylko, czy pozycja istnieje.',
    12: 'Każdy znak zapytania musi dostać wartość, inaczej sterownik nic nie wyśle. H2 zgłasza kod 90012. To jeszcze dobry przypadek: gdy pomylisz kolejność, błędu nie będzie.',
    13: 'Szukanie pustych wartości to osobna prośba i potrzebuje osobnego pola, np. „bez klienta”. Gdy null znaczy raz jedno, a raz drugie, któraś z tych rzeczy przestanie działać.',
    14: 'Najczęstszy błąd to dodany warunek i zapomniana wartość albo odwrotna kolejność. Gdy oba idą w jednym wywołaniu, nie da się zrobić tylko połowy.',
    15: 'Wygodne i nieszkodliwe: baza je usuwa przy planowaniu, więc niczego nie przyspiesza ani nie chroni. String.join daje to samo bez sztuczki.',
    16: 'IN () jest błędem składni w PostgreSQL, a H2 odda pusty wynik. W formularzu puste pola zwykle znaczą „wszystkie”, ale w kodzie lista po wcześniejszym zapytaniu oznacza „nic”.',
    17: 'Warunek zniknął, a reszta zapytania jest poprawna, więc nikt nie zobaczy błędu. Warunek bezpieczeństwa musi być obowiązkowy. Brak wartości ma przerwać działanie.',
    18: 'Pusta lista kawałków to pusty WHERE, a DELETE bez WHERE czyści tabelę: w naszej próbie zniknęły wszystkie 4 wiersze. Wymagaj co najmniej jednego warunku i najpierw pokaż liczbę wierszy.',
    19: 'Przedział bez prawego końca łapie każdy ułamek sekundy ostatniego dnia i korzysta z indeksu. BETWEEN kończy się o północy, a 23:59 gubi ostatnią minutę. TO_CHAR weźmie też inne lata.',
    20: 'Indeks trzyma czas, a szukasz wyniku funkcji. U nas funkcja trwała 18 ms, a zakres 0,7 ms. Napisz czas >= ? AND czas < ? albo zrób indeks na wyrażeniu.',
    21: 'Zwykły indeks jest ułożony od pierwszej litery, jak słownik, a tu początek jest nieznany. U nas 16 ms zamiast 0,2 ms. W PostgreSQL pomoże pg_trgm albo wyszukiwanie pełnotekstowe.',
    22: 'Początek jest znany, więc baza wchodzi w odpowiednie miejsce słownika. W PostgreSQL przy zwykłym collation potrzebny jest indeks z text_pattern_ops.',
    23: 'Jeden plan musi pasować do obu przypadków, także do „wszystkie wiersze”. U nas 62 ms zamiast 0,4 ms. Dla małej tabeli to nieważne, a tekst SQL jest za to stały.',
    24: 'Przy ? IS NULL baza nie widzi, z czym porównujesz parametr, więc nie zna typu. CAST mówi to wprost. H2 takiego błędu nie zgłasza, więc wyjdzie dopiero na PostgreSQL.',
    25: 'Każdy jest albo go nie ma, a wybory są niezależne: 2 · 2 · 2 · 2 · 2 = 32. Każde nowe pole podwaja tę liczbę, dlatego osobne metody szybko przestają wystarczać.',
    26: 'Na małych danych prosty filtr w Javie jest wzorcem poprawnej odpowiedzi. Brak filtrów i wszystkie naraz to tylko 2 z 32 przypadków, a błędy siedzą w mieszankach.',
    27: 'Wartości 300 i 100 trafiły na odwrót, więc warunek to kwota >= 300 AND kwota <= 100. Oba parametry są liczbami i baza niczego nie zauważy. Trzymaj parę w jednym miejscu.',
    28: 'Po cichu pominięty filtr oddaje za dużo danych, a klient myśli, że są przefiltrowane. Zgadywanie kiedyś się pomyli. Spring domyślnie pomija nieznane parametry, więc sprawdź je sam.',
    29: 'Zbędne złączenie kosztuje i może powielić wiersze: jedno zamówienie, trzy pozycje, trzy wiersze. Zwykły JOIN zgubi też zamówienia bez pozycji, choć nikt o to nie prosił.',
    30: 'Baza najpierw mnoży wiersze, a potem szuka powtórek. SUM policzy kwotę kilka razy, bo działa przed DISTINCT. EXISTS pyta „czy jest choć jedna pozycja” i powtórek nie tworzy.',
    31: 'Repozytorium dziedziczy po JpaSpecificationExecutor, a kawałki łączysz przez and i or. To odpowiednik naszej klasy Where, tylko warunki są obiektami, a nie tekstem.',
    32: 'Przykład to obiekt z jedną wartością w polu, więc nie ma gdzie zapisać „od” i „do”. Pola z null pomija sam, a wielkość liter da się wyłączyć. Dla zakresów weź Specification.',
    33: 'Taka metoda wymaga też wszystkich wartości, a filtry miały być opcjonalne. Dla każdej kombinacji powstałaby następna. Nazwa przestaje się mieścić w linii i nikt jej nie czyta.',
    34: 'Załatwia dokładnie ten kłopot, który u nas rozwiązuje String.join. Wartości nadal podawaj jako #{x}. Zapis ${x} wkleja tekst i otwiera drogę do ataku.',
    35: 'Liczba parametrów mieści się w dwóch bajtach protokołu, stąd 65 535. Import tysiąca wierszy po 70 kolumn już ją przekroczy. Przy długich listach użyj = ANY(?) z tablicą.',
    36: 'Dla bazy IN (?, ?) i IN (?, ?, ?) to różne zapytania, więc każde układa od nowa. Jeden parametr tablicowy albo dopełnianie listy do 4, 8, 16… ogranicza liczbę wersji.',
    37: 'Dwie ręczne kopie warunku rozjadą się przy pierwszej zmianie i klient zobaczy „57”, a na liście 40 pozycji. Liczenie bieżącej strony da najwyżej jej rozmiar.',
    38: 'Klient, który wpisze „od 0”, dostanie to samo co bez filtra, a przy „do 0” zobaczy wszystko. Użyj Integer i sprawdzaj null. Prosty int nie odróżni „nie podano” od zera.',
    39: 'Puste pole wyboru znaczy „nie zawężaj”, a nie „odwrotnie”. Gdy trzeba też „tylko nieopłacone”, daj trzy możliwości: tak, nie, wszystko jedno.',
    40: 'Trzy stany: true, false i brak filtra. Małe boolean ma tylko dwa, więc brak pola w prośbie zamieni się po cichu w false i zawęzi listę.',
    41: 'Dodaj: warunki obowiązkowe, puste pola, koniec dnia, liczenie i indeksy. Osobna metoda na kombinację odpada już przy pięciu polach, a wczytanie tabeli przy większych danych.',
    42: 'Np. lista 16 województw, która i tak leży w pamięci. Dla dużych tabel przesyłasz tysiące niepotrzebnych wierszy, a strony po filtrowaniu mają po kilka pozycji.',
    43: 'Zwykłe porównanie rozróżnia wielkość liter. ILIKE jest w PostgreSQL i nie zna go każda baza. Do LOWER(nazwa) przyda się indeks na tym wyrażeniu, bo zwykły nie zadziała.',
    44: 'LOWER nie usuwa polskich znaków. Można też trzymać osobną, uproszczoną kolumnę. W Javie sam Normalizer zmieni „żółty” w „zołty”: ł nie rozkłada się na literę i znak.',
    45: 'Jedna litera pasuje prawie do wszystkiego, więc baza pracuje dużo, a klient i tak nie przeczyta wyniku. Często wymaga się trzech znaków, a listę ucina po 20.',
    46: 'Przeglądarka czeka np. 300 ms (debounce) i anuluje poprzednią prośbę. Słowo „kubek” to wtedy jedno zapytanie zamiast pięciu. Większa pula tylko pozwoli mocniej obciążyć bazę.',
    47: 'AND wiąże mocniej niż OR, więc wychodzi a OR (b AND klient_id = ?). U nas w ten sposób pokazało się cudze zamówienie 2. Każdy kawałek z OR zamykaj w nawiasie.',
    48: 'Kto pisze OR, ten zna zamiar, a wołający widzi tylko nazwę filtra. Możesz też pozwolić klasie Where dodawać nawias do każdego kawałka: zbędny niczego nie zepsuje.',
    49: 'Logi trafiają do wielu miejsc i długo tam leżą, a na serwerach testowych DEBUG bywa włączony. Nazwy filtrów i liczba wyników wystarczą, żeby zrozumieć kłopot.',
    50: 'Adres zapisują przeglądarka, serwer, pośrednicy i statystyki, i to mimo HTTPS po obu końcach. Takie wyszukiwanie wyślij w treści żądania POST.',
    51: 'Konkretne daty po tygodniu pokazywałyby stary okres, a nazwa mówiłaby co innego. Zapisane zapytanie SQL to z kolei ryzyko: ktoś mógłby je podmienić.',
    52: 'W Warszawie latem północ to 22:00 UTC poprzedniego dnia. Zamówienie złożone o 00:30 trafiłoby do wczoraj. Policz początek i koniec dnia w strefie klienta.',
    53: 'Najpierw równość na pierwszej kolumnie, potem zakres na drugiej: wiersze NOWE leżą obok siebie, ułożone po dniu. Sama data jest rozrzucona po wszystkich statusach.',
    54: 'Każdy indeks spowalnia zapis i zajmuje miejsce. Zajrzyj do logów, czego ludzie naprawdę szukają. Często wystarczy jeden dobry warunek, a resztę baza sprawdzi po drodze.',
    55: 'Skakanie po prawie wszystkich wierszach przez indeks kosztuje więcej niż czytanie po kolei. Dla rzadkiego statusu ten sam indeks się przyda. Pomaga indeks częściowy.',
    56: 'W PostgreSQL po kilku użyciach może powstać plan ogólny, dobry dla jednych wartości, a zły dla innych. Porównaj plany dla rzadkiej i częstej.',
    57: 'Baza sama wybiera, od czego zacząć, na podstawie statystyk. Wynik AND nie zależy od kolejności. Ważne są indeksy i świeże statystyki, a nie kolejność zapisania.',
    58: 'Oddasz wtedy 400 z oczekiwaną postacią daty. Uwaga: wzór dd.MM.yyyy po cichu zamienia ją na 28 lutego. Użyj dd.MM.uuuu i ResolverStyle.STRICT, bo dopiero to daje wyjątek.',
    59: 'Pusta lista sugeruje, że nie ma takich zamówień. Zamiana miejscami zwykle zgadnie, ale bez informacji klient nie wie, co ogląda. To pomyłka klienta, więc 400, a nie 500.',
    60: 'Pomnóż 49,99 przez 100 raz, na wartości, i podaj 4999. Mnożenie kolumny blokuje indeks. Licz przez BigDecimal, bo double da 4998.999…, a po ucięciu 4998.',
    61: 'Indeks trzyma kwota, a nie kwota * 100, i baza nie rozwiązuje za ciebie równań. U nas 27 ms zamiast 0,05 ms. Rób rachunki na wartości, a kolumnę zostaw samą.',
    62: 'Pełni rolę 1 = 1, ale nie trafia do SQL. Dzięki temu pętla po filtrach nie musi pytać, czy to pierwszy warunek. Bez żadnego filtra zapytanie po prostu nie ma WHERE.',
    63: 'Nie da się zgubić spacji ani AND, a wartości same idą jako parametry. Z klasami metamodelu literówki w nazwach pól wykryje kompilator. SQL i indeksy zostają te same.',
    64: 'Spring niczego nie usuwa: baza dostaje całe zapytanie. Osiem warunków z OR utrudnia użycie indeksów, więc czyta całą tabelę. Przy tysiącu wierszy nikt tego nie zauważy.',
    65: 'Usługa w Springu jest jedna dla wszystkich, więc dwie prośby dopisują do tej samej listy. Klient zobaczy wynik cudzych filtrów. Twórz nowy obiekt jako zmienną lokalną.',
    66: 'Przy wywołaniu z sześcioma null łatwo pomylić miejsca, a kompilator nie zauważy zamiany dwóch dat. Rekord ma nazwy i może sprawdzić zakresy.',
    67: 'Każde miejsce, które używa filtra, może założyć, że zakres ma sens. Pusta lista znaczy wtedy naprawdę „nic nie ma”. Parametry w SQL są nadal potrzebne.',
    68: 'Sterownik nie wie, czy to dzień, czy chwila. U nas Date z godziną 15:30 nie znalazł wiersza z tego samego dnia. Używaj java.time: LocalDate dla dnia, LocalDateTime dla chwili.',
    69: 'H2 odrzuca sam enum kodem 22018, a inne sterowniki też nie wiedzą, co z nim zrobić. Numer z ordinal zmieni znaczenie, gdy ktoś doda nową wartość w środku.',
    70: 'Zasada jest ta sama co dla kolumn: nazwy z kodu, wartości przez ?. Klient, który poda ścieżkę, mógłby zajrzeć do pól, których nie pokazujesz. Do szukania przyda się indeks GIN.',
    71: 'Sterownik liczy znaki zapytania, zanim baza zobaczy tekst, więc brakuje mu wartości. Napisz ?? albo użyj funkcji jsonb_exists.',
    72: 'Gdy wybrany jest status NOWE, pozostałe liczniki pokazywałyby zero i nikt by nie wiedział, że warto kliknąć. Inne filtry, np. data, muszą zostać, bo opisują to, co klient ogląda.',
    73: 'Nowy wynik może mieć jedną stronę, a piąta byłaby pusta i wyglądała jak brak wyników. To samo dotyczy zmiany sortowania i rozmiaru strony.',
    74: 'Wtedy kolega zobaczy tę samą listę, a nie pustą wyszukiwarkę. Numeru sesji nigdy nie wysyłaj, bo to klucz do konta. Uprawnienia sprawdza serwer, więc zobaczy tylko swoje.',
    75: 'Inaczej „NOWE ” i „NOWE” to dwa wpisy z tym samym wynikiem. W kluczu musi też być klient, jeśli wyniki są prywatne, bo inaczej pokażesz cudze dane.',
    76: 'Nikt nie szuka towaru dwoma milionami znaków, a baza porównywałaby je z każdym wierszem. Ogranicz długość pól wyszukiwania, np. do 100 znaków, i odpowiedz 400.',
    77: 'W LIKE procent to dowolny tekst, a podkreślenie to jeden dowolny znak, więc oba trzeba poprzedzić. Znak ucieczki też, bo sam nabrał znaczenia. Apostrofem zajmuje się parametr.',
    78: '„%” zmieniłoby się w „!%”, a potem w „!!%”, czyli wykrzyknik i znowu dowolny tekst. W dobrej kolejności „100%_ok!” daje „100!%!_ok!!”.',
    79: 'Klient nie zmienia polecenia, lecz wzór, więc niczego nie usunie. Wzór %a%b%c%d% potrafi jednak zająć procesor, bo baza próbuje wielu dopasowań w każdym wierszu.',
    80: 'Czyta się go jak zdanie: „istnieje zaległa płatność”. Dodaje się jak każdy inny warunek i nie powiela wierszy, nawet gdy zaległości jest pięć.',
    81: 'Każdy wiersz jest porównywany też z NULL, a to nigdy nie jest prawdą. Jeden zapis bez klienta psuje cały wynik i nie daje błędu. Użyj NOT EXISTS.',
    82: 'setQueryTimeout albo statement_timeout przerwie zapytanie, a klient dostanie prośbę o zawężenie filtrów. Bez tego kilka takich próśb zabierze całą pulę.',
    83: 'Jedno źródło warunku i nie ma czego zapomnieć. Komentarz nikogo nie zatrzyma, a objaw jest cichy: licznik pokazuje więcej, niż jest na liście.',
    84: 'Inaczej ktoś uzna, że starszych zamówień nie ma, i zgłosi zgubione dane. To samo dotyczy eksportu: brak informacji o 30 dniach to błędny raport.',
    85: '03/04/2026 to 3 kwietnia albo 4 marca, zależnie od kraju, i żadna strona nie zauważy pomyłki. ISO zaczyna od roku, więc sortuje się też dobrze jako tekst.',
    86: 'To drugi system i kopia danych, którą trzeba odświeżać i pilnować. Do dat, statusów i kluczy zwykła baza jest lepsza. Najpierw sprawdź możliwości PostgreSQL.',
    87: 'tsvector to tekst rozłożony na słowa, a tsquery to zapytanie. Do kolumny tsvector tworzy się indeks GIN. Polska odmiana wymaga dodatkowego słownika.',
    88: 'Gdyby ktoś usunął warunek, wynik byłby taki sam. Dodaj wiersze, które filtr ma odrzucić. Dobry test sprawdza też to, czego nie ma w wyniku.',
    89: 'Pomyłka > zamiast >= wyjdzie tylko dokładnie na granicy: 100 ma wejść, a 99 nie. Kwota 5000 przejdzie w obu wersjach, więc niczego nie wykryje.',
    90: 'BETWEEN to kwota >= 100 AND kwota <= 300. Dlatego jest niewygodny dla dat z godziną: prawy koniec oznacza północ i ostatni dzień ginie.',
    91: 'To kwota >= 300 AND kwota <= 100, a takiej liczby nie ma. Błędu też nie będzie. PostgreSQL ma BETWEEN SYMMETRIC, ale lepiej sprawdzić zakres wcześniej.',
    92: 'Zapomniany w jednym miejscu pokaże usunięte dane. Jako filtr klienta dałoby się go wyłączyć z adresu. Może pomóc widok z tym warunkiem albo @SQLRestriction w Hibernate.',
    93: '(id = ? OR nazwa LIKE ?), z nawiasem. Numer porównany jako liczba skorzysta z klucza głównego. Porównanie przez LIKE znalazłoby też 1234 i 9123.',
    94: 'Narzędzie nie wie, skąd są kawałki, a ty możesz to prześledzić. Niech metoda and przyjmuje tylko stałe. Error Prone ma do tego adnotację @CompileTimeConstant.',
    95: 'Każdy operator zamieniasz na znany kawałek SQL, a pola bierzesz z listy. Istnieją gotowe standardy, np. RSQL i OData. Zacznij od prostych filtrów, bo zwykle wystarczą.',
    96: 'Długie adresy bywają odrzucane, często już od ok. 8 KB, a 500 numerów to kilka KB. Ceną jest to, że nie da się wysłać linku. Dla prostych filtrów GET jest lepszy.',
    97: 'Zbędny indeks spowalnia każdy zapis i zajmuje miejsce. Sprawdź jednak użycie w pg_stat_user_indexes, bo mógł z niego korzystać raport. Dane w kolumnie zostają.',
    98: 'Każdy punkt to błąd, który nie zgłasza wyjątku, więc sam się nie ujawni. Klient zobaczy po prostu za mało albo za dużo wierszy. Dlatego każdy zasługuje na test.',
    99: 'Przy NULL oba dadzą „nie wiadomo”, więc wiersz i tak wypadnie. Pozostałe pary się różnią: > od >= na granicy, IN od BETWEEN dla 3 i ułamków, a nawias zmienia kolejność działań.',
    100: 'Reszta to pilnowanie szczegółów: dat, NULL, % i nawiasów. Krótka wartość też może zawierać apostrof i OR, więc długość niczego nie zabezpiecza.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: działa, ale wynik jest zły', t: 'Pięć filtrów, każdy w dwóch wersjach. Żadna nie zgłasza błędu. Różnica jest dopiero w numerach zamówień.\n\n1. **Koniec dnia.** `BETWEEN` z datą 31 stycznia kończy się o północy, na początku tego dnia. Zamówienie z godziny 15:00 wypada. Dobrze: `>= 1 stycznia` i `< 1 lutego`.\n2. **Znak `%`.** Klient szuka „50%”. W `LIKE` procent znaczy „cokolwiek”, więc trafia też „500 zł”. Trzeba go oznaczyć znakiem ucieczki.\n3. **Różne od.** `status <> \'NOWE\'` pomija wiersze bez statusu, bo porównanie z `NULL` nie daje prawdy. `IS DISTINCT FROM` traktuje brak jak zwykłą wartość.\n4. **`OR` bez nawiasów.** Klient 1 zobaczył cudze zamówienie. `AND` łączy mocniej, więc drugi warunek działa sam.\n5. **Pusta lista.** Klient odznaczył wszystkie statusy. Program pominął warunek i pokazał wszystko.\n\nNapisz dla tych miejsc testy z takimi właśnie danymi: ostatnia godzina dnia, procent w nazwie, pusty status, cudze zamówienie.', k: String.raw`import java.sql.*;

static List<Integer> ids(Connection c, String where, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("SELECT id FROM zamowienia WHERE " + where + " ORDER BY id")) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        try (ResultSet r = p.executeQuery()) {
            List<Integer> all = new ArrayList<>();
            while (r.next()) all.add(r.getInt(1));
            return all;
        }
    }
}
static String literally(String text) {                       // procent i podkreślnik jako zwykłe znaki
    return text.replace("!", "!!").replace("%", "!%").replace("_", "!_");
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:filtry"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (id INT PRIMARY KEY, klient INT, status VARCHAR(10), czas TIMESTAMP, opis VARCHAR(30))");
    s.execute("""
            INSERT INTO zamowienia VALUES
                (1, 1, 'NOWE',    '2027-01-05 09:00:00', 'rabat 50%'),
                (2, 1, 'WYSLANE', '2027-01-31 15:00:00', 'bon 500 zł'),
                (3, 2, 'WYSLANE', '2027-02-01 00:00:00', 'kubek'),
                (4, 1, NULL,      '2027-01-10 12:00:00', 'lampa')""");

    LocalDate od = LocalDate.of(2027, 1, 1), doDnia = LocalDate.of(2027, 1, 31);
    System.out.println("styczeń, BETWEEN: " + ids(c, "czas BETWEEN ? AND ?", od, doDnia));
    System.out.println("styczeń, przed 1 lutego: " + ids(c, "czas >= ? AND czas < ?", od, doDnia.plusDays(1)));

    String szukane = "50%";
    System.out.println("50%, zwykłe LIKE: " + ids(c, "opis LIKE ?", "%" + szukane + "%"));
    System.out.println("50%, z ucieczką: " + ids(c, "opis LIKE ? ESCAPE '!'", "%" + literally(szukane) + "%"));

    System.out.println("nie NOWE, <>: " + ids(c, "status <> ?", "NOWE"));
    System.out.println("nie NOWE, IS DISTINCT FROM: " + ids(c, "status IS DISTINCT FROM ?", "NOWE"));

    System.out.println("klient 1, OR bez nawiasów: " + ids(c, "klient = ? AND status = ? OR status = ?", 1, "NOWE", "WYSLANE"));
    System.out.println("klient 1, z nawiasami: " + ids(c, "klient = ? AND (status = ? OR status = ?)", 1, "NOWE", "WYSLANE"));

    List<String> zaznaczone = List.of();
    System.out.println("nic nie zaznaczono, warunek pominięty: " + ids(c, "1 = 1"));
    System.out.println("nic nie zaznaczono, dobrze: " + ids(c, zaznaczone.isEmpty() ? "1 = 0" : "status IN (?)"));
}
// styczeń, BETWEEN: [1, 4]
// styczeń, przed 1 lutego: [1, 2, 4]
// 50%, zwykłe LIKE: [1, 2]
// 50%, z ucieczką: [1]
// nie NOWE, <>: [2, 3]
// nie NOWE, IS DISTINCT FROM: [2, 3, 4]
// klient 1, OR bez nawiasów: [1, 2, 3]
// klient 1, z nawiasami: [1, 2]
// nic nie zaznaczono, warunek pominięty: [1, 2, 3, 4]
// nic nie zaznaczono, dobrze: []`,
    grafika: { plik: 'pole-na-sql', svg: ['tabele', { title: 'Z pola formularza na kawałek SQL', alt: 'Tabela sześciu pól formularza. Puste pole nie daje żadnego warunku. Status, kwota i data dają warunek z jednym znakiem zapytania. Data końcowa jest zwiększana o jeden dzień. Pusta lista daje warunek zawsze fałszywy, a klient jest wymagany zawsze.', note: 'W kawałku stoi tylko twój tekst. Wartość klienta jest osobno.', tables: [{ name: 'Filtr zamówień', cols: ['pole', 'kawałek SQL', 'wartość'], rows: [['status: nie wybrano', 'brak', 'brak'], ['status: NOWE', 'status = ?', 'NOWE'], ['do: 31 stycznia', 'czas < ?', '1 lutego'], ['opis: 50%', 'opis LIKE ? ESCAPE', '%50!%%'], ['lista statusów pusta', '1 = 0', 'brak'], ['klient: zalogowany', 'klient = ?', 'zawsze wymagany']], cell: { '0,1': 'net', '1,1': 'ok', '2,1': 'ok', '3,1': 'ok', '4,1': 'host', '5,1': 'no', '5,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wyszukiwarka zamówień', t: 'Klasa `Where` urosła o trzy metody i wystarcza na cały formularz. Program wypisuje zbudowany warunek, więc zobaczysz, co naprawdę idzie do bazy.\n\n1. **`must` dla warunku bezpieczeństwa.** Brak numeru klienta zatrzymuje metodę. `and` przy `null` po prostu nic nie dodaje.\n2. **`in` dla listy.** `null` znaczy „nie filtruj”, a pusta lista „nic nie pasuje”. To dwie różne prośby.\n3. **Towar przez `EXISTS`.** Zamówienie 1 ma dwa kubki w dwóch pozycjach. Złączenie pokazałoby je dwa razy.\n4. **Różne typy.** `setObject` przyjmuje tekst, liczbę, `BigDecimal` i datę. Typ wyliczeniowy zamieniamy na tekst przez `name()`.\n5. **Lista i licznik** powstają z tego samego `Where`. Licznik mówi 3, choć strona pokazuje 2.\n6. **Usuwanie.** `delete` bez żadnego filtra odmawia. Jedno puste pole mogłoby inaczej skasować całą tabelę.', k: String.raw`import java.sql.*;

enum Status { NOWE, WYSLANE, ANULOWANE }

static class Where {
    private final List<String> parts = new ArrayList<>();
    private final List<Object> values = new ArrayList<>();

    Where must(String sql, Object value) {
        parts.add(sql);
        values.add(Objects.requireNonNull(value, "brak wymaganej wartości: " + sql));
        return this;
    }
    Where and(String sql, Object value) {
        return value == null ? this : must(sql, value);
    }
    Where in(String column, List<Status> chosen) {
        if (chosen == null) return this;                     // nie filtruj
        if (chosen.isEmpty()) { parts.add("1 = 0"); return this; }      // nic nie pasuje
        parts.add(column + " IN (" + String.join(", ", Collections.nCopies(chosen.size(), "?")) + ")");
        chosen.forEach(s -> values.add(s.name()));
        return this;
    }
    boolean isEmpty() { return parts.isEmpty(); }
    String sql() { return parts.isEmpty() ? "" : " WHERE " + String.join(" AND ", parts); }
    List<Object> values() { return values; }
}

record Filter(List<Status> statuses, BigDecimal min, LocalDate from, LocalDate to, String product) {
    static final Filter EMPTY = new Filter(null, null, null, null, null);
}

record OrderDao(Connection c) {
    private static Where where(Integer clientId, Filter f) {
        return new Where()
                .must("klient = ?", clientId)
                .in("status", f.statuses())
                .and("kwota >= ?", f.min())
                .and("czas >= ?", f.from())
                .and("czas < ?", f.to() == null ? null : f.to().plusDays(1))
                .and("EXISTS (SELECT 1 FROM pozycje p WHERE p.zamowienie = zamowienia.id AND p.towar = ?)", f.product());
    }
    void search(String name, Integer clientId, Filter f, int limit) throws SQLException {
        Where w = where(clientId, f);
        List<Object> all = new ArrayList<>(w.values());
        all.add(limit);
        List<Integer> ids = numbers("SELECT id FROM zamowienia" + w.sql() + " ORDER BY id LIMIT ?", all);
        int total = numbers("SELECT COUNT(*) FROM zamowienia" + w.sql(), w.values()).getFirst();
        System.out.println(name + ": " + ids + " z " + total + w.sql().replace("SELECT 1 FROM pozycje p WHERE p.zamowienie = zamowienia.id AND p.towar = ?", "…"));
    }
    int delete(Where w) throws SQLException {
        if (w.isEmpty()) throw new IllegalArgumentException("usuwanie bez filtra");
        try (PreparedStatement p = prepare("DELETE FROM zamowienia" + w.sql(), w.values())) { return p.executeUpdate(); }
    }
    private PreparedStatement prepare(String sql, List<Object> values) throws SQLException {
        PreparedStatement p = c.prepareStatement(sql);
        for (int i = 0; i < values.size(); i++) p.setObject(i + 1, values.get(i));
        return p;
    }
    private List<Integer> numbers(String sql, List<Object> values) throws SQLException {
        try (PreparedStatement p = prepare(sql, values); ResultSet r = p.executeQuery()) {
            List<Integer> all = new ArrayList<>();
            while (r.next()) all.add(r.getInt(1));
            return all;
        }
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:szukaj"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (id INT PRIMARY KEY, klient INT, status VARCHAR(10), kwota DECIMAL(10, 2), czas TIMESTAMP)");
    s.execute("CREATE TABLE pozycje (zamowienie INT, towar VARCHAR(20))");
    s.execute("""
            INSERT INTO zamowienia VALUES
                (1, 7, 'NOWE',      40.00, '2027-01-05 09:00:00'),
                (2, 7, 'WYSLANE',  250.00, '2027-01-31 15:00:00'),
                (3, 7, 'ANULOWANE', 90.00, '2027-02-03 10:00:00'),
                (4, 8, 'NOWE',     999.00, '2027-01-06 11:00:00')""");
    s.execute("INSERT INTO pozycje VALUES (1, 'kubek'), (1, 'kubek'), (2, 'lampa'), (4, 'kubek')");
    OrderDao dao = new OrderDao(c);

    dao.search("bez filtrów", 7, Filter.EMPTY, 2);
    dao.search("styczeń od 100 zł", 7, new Filter(null, new BigDecimal("100"), LocalDate.of(2027, 1, 1), LocalDate.of(2027, 1, 31), null), 10);
    dao.search("dwa statusy", 7, new Filter(List.of(Status.NOWE, Status.WYSLANE), null, null, null, null), 10);
    dao.search("zero statusów", 7, new Filter(List.of(), null, null, null, null), 10);
    dao.search("z kubkiem", 7, new Filter(null, null, null, null, "kubek"), 10);
    try {
        dao.search("bez klienta", null, Filter.EMPTY, 10);
    } catch (NullPointerException e) {
        System.out.println(e.getMessage());
    }
    try {
        dao.delete(new Where().and("status = ?", null));
    } catch (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
    System.out.println("usunięte anulowane: " + dao.delete(new Where().in("status", List.of(Status.ANULOWANE))));
}
// bez filtrów: [1, 2] z 3 WHERE klient = ?
// styczeń od 100 zł: [2] z 1 WHERE klient = ? AND kwota >= ? AND czas >= ? AND czas < ?
// dwa statusy: [1, 2] z 2 WHERE klient = ? AND status IN (?, ?)
// zero statusów: [] z 0 WHERE klient = ? AND 1 = 0
// z kubkiem: [1] z 1 WHERE klient = ? AND EXISTS (…)
// brak wymaganej wartości: klient = ?
// usuwanie bez filtra
// usunięte anulowane: 1` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Brakuje zamówień z ostatniego dnia.** Zakres kończy się o północy. Użyj `<` z następnym dniem.\n- **Szukanie „50%” pokazuje pół sklepu.** Procent działa jak „cokolwiek”.\n- **Klient widzi cudze zamówienia.** `OR` bez nawiasów albo warunek na klienta jest opcjonalny.\n- **Licznik mówi 40, a na liście są 23.** Lista i `COUNT` mają osobne warunki.\n- **Zamówienie powtarza się na liście.** Złączenie z pozycjami. Zamień je na `EXISTS`.\n- **Lista jest zawsze pusta po wypełnieniu kwot.** „Od” i „do” są zamienione miejscami.\n- **Filtr nie działa i nikt nie wie czemu.** W adresie jest literówka, a program pomija nieznane pola.\n- **Jeden klient dostaje filtry drugiego.** `Where` leży w polu usługi, a nie w metodzie.' },
];
