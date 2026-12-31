// 08/16 podzapytania: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: '„Pokaż produkty droższe od średniej”. Ale ile wynosi średnia? Trzeba ją najpierw policzyć. Podzapytanie robi oba kroki naraz i zawsze bierze świeże dane.\n\nPo tej lekcji będziesz umieć:\n\n- użyć podzapytania jako jednej liczby, jako listy i jako tabeli,\n- znaleźć to, czego brakuje, np. klientów bez zamówień,\n- ominąć pułapkę `NOT IN` z pustą wartością,\n- podzielić długie zapytanie na nazwane kroki.' },
    2: { t: 'Podzapytanie to `SELECT` w nawiasach, umieszczony w innym poleceniu. Pytaj, co zwraca. Jedną wartość wolno porównać znakiem `=` lub `>`. Listę sprawdzasz przez `IN`. Całą tabelę stawiasz w `FROM`. Większość błędów bierze się z pomylenia tych trzech.\n\nTo nie to samo co `JOIN`. Złączenie skleja wiersze dwóch tabel w jeden szerszy wiersz. Podzapytanie jest osobnym krokiem: odpowiada na pytanie pomocnicze, a wynik główny nadal ma tyle wierszy, ile miała tabela z zewnątrz, lub mniej.' },
    3: { t: 'Trener mówi: „do drużyny wchodzą osoby wyższe od średniej”. Najpierw mierzysz wszystkich i liczysz średnią, potem porównujesz każdego. Jedno pytanie pomocnicze wystarcza na całą grupę. Ale „wyższe od średniej swojej klasy” wymaga dopytania osobno dla każdej klasy. Pierwszy przypadek to zwykłe podzapytanie, drugi to skorelowane, czyli zależne od wiersza, który właśnie sprawdzasz.' },
    4: { t: 'Szukamy produktów droższych od średniej ceny. Środek daje jedną liczbę, 45, i dopiero z nią porównywany jest każdy wiersz. Gdy jutro ktoś doda drogi produkt, średnia zmieni się sama, bo nikt nie wpisał jej na stałe:' },
    5: { t: 'W `WHERE` są trzy sposoby użycia. Porównanie potrzebuje dokładnie jednej wartości. `IN` przyjmuje listę dowolnej długości. `EXISTS` nie patrzy na wartości, pyta tylko, czy środek znalazł choć jeden wiersz, więc może przestać szukać po pierwszym trafieniu. `NOT EXISTS` odwraca pytanie i znajduje to, czego brakuje:' },
    6: { t: 'W `FROM` wynik działa jak tabela. Dzięki temu policzysz coś z już policzonych grup: najpierw zamówienia na klienta, potem średnią z tych liczb. Klienci bez zamówień do tej średniej nie wejdą, bo nie ma ich w tabeli zamówień. Jeśli mają się liczyć jako zero, zacznij środek od klientów i użyj `LEFT JOIN`.\n\nW `SELECT` podzapytanie dopisuje jedną wartość do wiersza:' },
    7: { t: 'Sprawdź, czy środek używa kolumny z zewnątrz. Jeśli nie, uruchomisz go osobno, a baza policzy go raz. Jeśli tak, wynik zależy od wiersza i logicznie liczy się od nowa dla każdego. Baza często sama przerabia to na złączenie, ale bez indeksu na kolumnie łączącej potrafi to trwać bardzo długo:' },
    8: { t: 'Zagnieżdżone nawiasy czyta się od środka, więc trzeci poziom trudno już zrozumieć. `WITH` pozwala zapisać kroki po kolei i nadać im nazwy. Każdy następny może korzystać z poprzednich, a sprawdzasz je pojedynczo. Kroki znikają razem z końcem zapytania.\n\nOdmiana `WITH RECURSIVE` dokłada wiersze, dopóki coś znajduje. Tak przejdziesz drzewo kategorii o nieznanej liczbie poziomów. Tu zwykły przykład, klienci kupujący więcej niż przeciętnie:' },
    9: { t: '- Produkty tańsze niż rok temu.\n- Klienci, którzy przestali kupować.\n- Brakujące numery faktur i dni bez wpisu: lista wszystkich dni i `NOT EXISTS` w sprzedaży.\n- Liczba komentarzy obok każdego artykułu.\n- Kontrola danych: czy kwota zapisana w zamówieniu zgadza się z sumą jego pozycji.' },
    11: { t: 'Oba zapytania działają bez błędu i oba kłamią. W pierwszym na liście jest `NULL`. Baza pyta „czy 2 jest różne od każdej wartości?”, a przy pustej odpowiada „nie wiadomo”, więc nie przepuszcza nikogo. W drugim autor pomylił nazwę kolumny, a baza znalazła taką samą na zewnątrz:' },
    12: { t: '`NOT EXISTS` szuka pasujących wierszy, a puste numery po prostu do nikogo nie pasują. `NOT IN` też da się uratować, dopisując w środku `WHERE klient_id IS NOT NULL`, ale łatwo o tym zapomnieć. Krótka nazwa przed kolumną zamienia cichą pomyłkę w błąd:' },
    13: { t: '- Potrzebujesz kolumn z obu tabel: `JOIN`.\n- Pytasz „czy jest?” albo „czy brakuje?”: `EXISTS`, `NOT EXISTS`.\n- Porównujesz z jedną liczbą: podzapytanie z `AVG`, `MAX`, `COUNT`.\n- Liczysz coś z wyniku liczenia: podzapytanie w `FROM` lub `WITH`.\n- Porównujesz wiersz z jego grupą: funkcja okna, np. `AVG(cena) OVER (PARTITION BY dzial)`.\n- Nie masz pewności, co jest szybsze: porównaj plany przez `EXPLAIN`, bo różne zapisy często wykonują się tak samo.' },
    14: { t: 'Czytaj od środka i pytaj, co wraca: wartość, lista czy tabela. Potem sprawdź dwa złe dni: co się stanie, gdy środek nie zwróci nic albo zwróci `NULL`. `SUM` i `AVG` bez wierszy dają `NULL`, a `COUNT` daje 0. Do pytań o istnienie używaj `EXISTS`, długie zapytania dziel przez `WITH`, a kolumny zawsze podpisuj nazwą tabeli.' },
  },
  o: {
    4: { D: 'Zapamiętuje wynik do następnego zapytania' },
    27: { A: 'Tabela przekroczyła limit wierszy' },
    38: { B: 'Od zwiększenia puli połączeń' },
    39: { C: 'Tylko po zamianie COUNT na SUM' },
    58: { D: 'Sprawdzanie daty ostatniego uruchomienia' },
    60: { C: 'Zmienić kolejność kroków' },
  },
  w: {
    1: 'Np. cena > (SELECT AVG(cena) FROM produkty). Oba kroki wykonuje baza w jednym poleceniu. Drugie zapytanie z Javy da podobny wynik, ale kosztuje osobną podróż przez sieć.',
    2: 'W SELECT dopisuje wartość, w FROM udaje tabelę, w WHERE filtruje. Może stać też w HAVING, UPDATE, DELETE i INSERT. Miejsce decyduje, ile wierszy i kolumn wolno mu zwrócić.',
    3: 'Nieważne, co stoi po SELECT w środku ani ile wierszy wróci. Dlatego często pisze się tam 1. Wiersz z samymi pustymi polami też się liczy, bo nadal jest wierszem.',
    4: 'Skoro jeden wiersz wystarcza, dalszych nie trzeba szukać. Dobre bazy często tak samo wykonają IN. Większą różnicę robi indeks na kolumnie łączącej, bo bez niego i tak czyta się tabelę.',
    5: 'Np. klienci bez żadnego zamówienia. Wystarczy jeden wiersz w środku i klient odpada. Niczego nie usuwa z bazy, tylko decyduje, kto trafi do wyniku.',
    6: 'Np. FROM (SELECT …) t. MySQL i starszy PostgreSQL bez nazwy zgłoszą błąd. H2 i PostgreSQL 16 wybaczą. Nazwa przydaje się też do wskazania kolumn, np. t.ile.',
    7: 'Np. średnia liczba zamówień: najpierw COUNT na klienta, potem AVG z tych liczb. AVG(COUNT(*)) wprost jest zabronione, bo grupowanie robi się raz na jeden SELECT.',
    8: 'Kolumna w wierszu mieści jedną wartość. Brak wiersza daje NULL. Dwa wiersze to błąd, często dopiero na prawdziwych danych, gdy trafi się klient z dwoma zamówieniami.',
    9: 'Nie da się go uruchomić samego, bo brakuje mu wartości z zewnątrz, np. x.dzial. Logicznie liczy się od nowa dla każdego wiersza. Zagnieżdżenie samo w sobie tego nie oznacza.',
    10: 'Średniej z niczego nie ma, a COUNT zwróciłby 0. Zamiana NULL na 0 udawałaby fatalną ocenę, więc lepszy jest opis „brak ocen”. W Javie sprawdź wtedy wasNull().',
    11: '(30 + 80 + 45 + 25) / 4 = 45. Szal kosztuje dokładnie tyle, a warunek to „więcej niż”, więc odpada. Przy >= byłby na liście. Kapcie i beret są tańsze.',
    12: 'Średnia butów to 55, a dodatków 35. Kalosze za 80 i szal za 45 przebijają swoje działy. Szal odpadał przy średniej całego sklepu, a tu wchodzi, bo porównuje się ze swoimi.',
    13: 'Dwa zamówienia Ali nie powielają jej w wyniku, bo EXISTS pyta tylko „czy jest?”. JOIN pokazałby ją dwa razy. Olek nie ma żadnego i odpada.',
    14: 'Na liście jest NULL. „2 różne od NULL” to „nie wiadomo”, więc żaden wiersz nie przejdzie, także Olek i Ewa. Błędu nie ma, jest pusty raport, w który łatwo uwierzyć.',
    15: 'Dla Olka i Ewy środek nie znajduje żadnego wiersza, więc oboje zostają. Zamówienie z pustym numerem nie pasuje do nikogo i nie przeszkadza. Dlatego to bezpieczniejszy wybór niż NOT IN.',
    16: 'Podzapytanie liczy się osobno dla każdego klienta, a wiersza z zewnątrz nigdy nie usuwa. COUNT z niczego to 0, więc Olek zostaje z zerem. Zwykły JOIN by go zgubił.',
    17: 'SUM bez wierszy to NULL, inaczej niż COUNT. Zero da COALESCE wokół podzapytania. Olek nie znika z listy, bo podzapytanie w SELECT tylko dopisuje kolumnę.',
    18: 'W butach są ceny 30 i 80, a baza nie zgadnie, z którą porównać. Użyj IN albo jednej wartości, np. MAX(cena). Tę samą tabelę wolno czytać na obu poziomach.',
    19: 'Pusty środek to NULL, a porównanie z NULL nigdy nie jest prawdą. Literówka w nazwie działu wygląda więc jak „brak drogich produktów”. Uruchom sam środek, a zobaczysz, że nic nie zwraca.',
    20: 'Dodatki kosztują 45 i 25. Trzeba przebić obie ceny, czyli najwyższą. Szal ma dokładnie 45, więc nie jest droższy sam od siebie. Kapcie za 30 przebijają tylko beret.',
    21: 'Wystarczy przebić najtańszy dodatek za 25. Kapcie za 30 już go przebijają. Beret kosztuje dokładnie 25, więc odpada. ANY to porównanie z najmniejszą, a ALL z największą.',
    22: 'Porównuje się para (dział, cena), więc cena z butów nie trafi do dodatków. Samo cena IN (…) mogłoby złapać produkt, który przypadkiem kosztuje tyle, ile najtańszy w innym dziale.',
    23: 'W środku nie ma takiej kolumny, więc baza bierze dzial z produktów i każdy produkt pasuje sam do siebie. Tak działa zasięg nazw, to nie usterka. Pisz m.dzial, a dostaniesz błąd.',
    24: 'Ala ma 2, Ewa 1, więc (2 + 1) / 2 = 1,5. Olka nie ma w zamówieniach, dlatego nie wchodzi do średniej. Z nim, jako zerem, wyszłoby 1.',
    25: 'Pierwszy krok daje sumy 80 i 20, a drugi zostawia te powyżej 50. Imion nie ma, bo nikt nie dołączył tabeli klientów. WHERE działa tu na policzonej sumie, bo to już zwykła kolumna.',
    26: 'IN pyta, czy wartość jest gdzieś na liście. Znak = działa przypadkiem, dopóki jest tam jeden numer, a potem zgłasza błąd. LIKE porównuje tekst z jednym wzorem.',
    27: 'Np. pojawił się drugi klient o tym samym nazwisku. Zapytanie od początku miało błąd, tylko dane go nie ujawniały. Szukaj po kluczu lub użyj IN.',
    28: 'LIMIT 1 bez kolejności wybierze przypadkowy wiersz i ukryje problem. Błąd mówi coś ważnego: założenie „jest tylko jeden” okazało się fałszywe. Z ORDER BY i jasnym powodem jest w porządku.',
    29: 'Od razu zobaczysz, czy wraca wartość, lista, NULL czy nic. W skorelowanym wpisz przykładową wartość zamiast kolumny z zewnątrz. DISTINCT tylko schowa objawy.',
    30: 'Zamiast czytać od najgłębszego nawiasu, idziesz krok po kroku. Krok istnieje tylko w tym jednym zapytaniu i nikt inny go nie zobaczy. Szybsze od nawiasów zwykle nie jest.',
    31: 'Widok zapisujesz przez CREATE VIEW i korzystają z niego wszyscy. Jeśli ten sam krok powtarza się w wielu zapytaniach, zrób widok. Jeśli jest jednorazowy, WITH nie zaśmieca bazy.',
    32: 'Krok użyty raz baza potrafi wpleść w całość, a użyty dwa razy zwykle zapamiętuje. Wymusisz wybór przez MATERIALIZED lub NOT MATERIALIZED. Zapamiętany wynik nie ma jednak indeksów.',
    33: 'Zapytanie dokłada wiersze, dopóki następny krok coś zwraca, np. poziom < 10. Bez tego przy pętli w danych nie skończy się nigdy. Tabela wystarczy jedna.',
    34: 'Pierwsza część daje początek, druga dokłada następne wiersze na podstawie poprzednich. Tak przejdziesz kategorie o dowolnej głębokości. W PostgreSQL kolejne dni łatwiej zrobi generate_series.',
    35: 'EXISTS odpowiada tylko „tak” lub „nie” i kolumn ze środka nie pokaże. JOIN skleja oba wiersze w jeden szerszy. Pamiętaj wtedy, że klient powtórzy się przy każdym zamówieniu.',
    36: 'DISTINCT to naprawi, ale baza najpierw zrobi niepotrzebne powtórki, a potem je usunie. EXISTS od razu mówi, o co pytasz. Klient z jednym zamówieniem w obu wersjach zostaje.',
    37: 'Tabela przeczyta się raz zamiast cztery razy dla każdego wiersza. W grupie policzysz naraz COUNT, SUM, MIN i MAX. Cztery zapytania z Javy dołożą jeszcze podróże przez sieć.',
    38: 'Bez niego każdy wiersz z zewnątrz może oznaczać czytanie całej tabeli, czyli 100 000 razy. Z indeksem to krótki odczyt. Większa pula wpuści tylko więcej wolnych zapytań naraz.',
    39: 'Z indeksem to 20 krótkich odczytów. Grupowanie wszystkich zamówień byłoby cięższe, choć strona pokazuje tylko 20 osób. „Skorelowane jest zawsze wolne” to zbyt prosta zasada.',
    40: 'Funkcja okna dopisuje średnią do każdego wiersza w jednym przejściu, a wierszy nie skleja. Pozostałe sposoby sięgają do tabeli drugi raz. Filtr dodajesz krok wyżej.',
    41: 'WHERE wybiera wiersze, z których okno dopiero ma liczyć, więc wyniku jeszcze nie ma. Policz okno w podzapytaniu lub WITH, a filtruj na zewnątrz. HAVING też jest przed oknami.',
    42: 'Np. klucz główny nigdy nie jest pusty, więc „nie wiadomo” się nie zdarzy. Długość listy nie ma znaczenia. W pozostałych przypadkach wybierz NOT EXISTS, bo kolumna może kiedyś stracić NOT NULL.',
    43: 'Do „tak” wystarczy jedno trafienie, a pusta wartość niczego nie psuje. Kłopot jest dopiero z „nie ma na liście”, bo tam trzeba mieć pewność co do każdej pozycji.',
    44: 'm.dzial musi istnieć w promocjach, więc literówka od razu kończy się błędem. Samo dzial baza znajdzie też na zewnątrz i przyjmie bez słowa. Wielkość liter niczego tu nie zmienia.',
    45: 'id weźmie się z tabeli a, więc każdy wiersz pasuje sam do siebie. Wystarczy, że b nie jest pusta. Zanim usuniesz, uruchom SELECT COUNT(*) z tym samym warunkiem i pisz b.id.',
    46: 'Podzapytanie bez wiersza daje NULL, a UPDATE obejmuje wszystkie produkty. Dodaj WHERE EXISTS z tym samym warunkiem, a produkt spoza cennika zachowa starą cenę.',
    47: 'Dlatego „podnieś o 10% tańsze od średniej” używa jednej, stałej średniej. Gdyby widziało zmiany, średnia rosłaby w trakcie, a wynik zależałby od kolejności wierszy.',
    48: 'MySQL nie chce czytać tabeli, którą właśnie zmienia. Dodatkowy poziom zmusza bazę do zapisania listy na boku i dopiero potem usuwa. PostgreSQL i H2 nie mają tego ograniczenia.',
    49: 'Jedno polecenie pracuje na jednym stanie bazy. Między dwoma zapytaniami ktoś może dodać produkt i średnia się zmieni. Dochodzi do tego jedna podróż przez sieć mniej.',
    50: 'Baza patrzy tylko, czy wiersz istnieje, i kolumn w ogóle nie czyta. Liczba 1 mówi to jasno czytającemu. To kwestia zwyczaju, a nie szybkości.',
    51: 'Wiersz z zerem to nadal wiersz, a EXISTS nie zagląda do wartości. Warunek byłby więc prawdziwy dla każdego klienta. W EXISTS nie używaj COUNT, wystarczy SELECT 1.',
    52: 'Do odpowiedzi „czy jest?” nie trzeba liczyć wszystkich wierszy, wystarczy pierwszy. Przy milionie zamówień to różnica między ułamkiem milisekundy a sekundami. Wynik czytasz przez getBoolean.',
    53: 'Pierwszy zapis patrzy na jeden zakup, a pytanie dotyczy całej historii. Zakup butów zawsze jest „różny od dodatków”, więc drugi warunek nic nie odrzuca. NOT EXISTS sprawdza wszystkie.',
    54: 'Dwa NOT EXISTS, jeden w drugim: „nie ma kursu, dla którego nie ma zaliczenia”. Prościej porównać COUNT(DISTINCT kurs) z liczbą kursów obowiązkowych. „Wszystkie” w SQL to zwykle „nie ma wyjątku”.',
    55: 'Jeden nachodzący pobyt wystarczy, by pokój odpadł. Wolny dzień przed początkiem nic nie mówi o dalszych. Pobyty nachodzą, gdy każdy zaczyna się przed końcem drugiego.',
    56: 'Jedno przejście po posortowanych numerach daje od razu przedziały: od nr + 1 do następny − 1. Porównanie każdej z każdą to bilion par. COUNT powie najwyżej, ile brakuje.',
    57: 'Brakującego dnia nie ma w danych, więc żaden filtr go nie pokaże. Potrzebny jest kalendarz lub generate_series, a potem NOT EXISTS albo LEFT JOIN do sprzedaży.',
    58: 'Warunek pomija skopiowane, a klucz łapie dwa równoległe uruchomienia, które sprawdziły w tej samej chwili. Samo jedno z nich nie wystarczy. Data ostatniego razu zawiedzie po przerwanym zadaniu.',
    59: 'Liczba nie jest regułą. Jeśli sam po tygodniu nie powiesz, co zwraca środkowy nawias, nie powie tego nikt. Zamień je na kroki WITH i każdy sprawdź osobno.',
    60: 'Zatrzymujesz się na wybranym kroku i oglądasz jego dane. Wynik końcowy mówi tylko, że gdzieś jest źle. Kolejności zwykle nie zmienisz, bo krok widzi tylko poprzednie.',
    61: 'nativeQuery = true pozwala napisać zwykły SQL danej bazy. Hibernate 6 zna już podzapytania w FROM w HQL. Pętla zapytań albo pobranie całej tabeli przeniesie pracę do pamięci aplikacji.',
    62: 'Wystarczy mu wiedzieć, że wiersz jest. Lepsze niż findByEmail(…).isPresent(), gdy nie potrzebujesz całego obiektu, bo ten wczytuje wszystkie kolumny. O istnienie kolumny nie pyta.',
    63: 'Liczysz od lewej i od góry, bez względu na nawiasy. Po dopisaniu warunku w środku wszystkie dalsze numery się przesuwają. Pomogą nazwane parametry, np. :kwota w Springu.',
    64: 'Tysiące numerów wędrowałyby tam i z powrotem, a w międzyczasie lista mogłaby się zmienić. Lista z Javy ma sens, gdy numery przyszły od użytkownika. Sklejanie tekstu grozi wstrzyknięciem SQL.',
    65: 'W środku ma sens razem z LIMIT, np. „pięć najnowszych”. Baza może wynik środka dowolnie przetasować. To, że na małej tabeli kolejność się zgadza, jest przypadkiem.',
    66: 'Najpierw wybierasz pięć najnowszych, a dopiero potem układasz je do pokazania. ASC LIMIT 5 da pięć najstarszych, czyli zupełnie inne zamówienia. Jeden SELECT ma jedno ORDER BY.',
    67: 'MAX zwraca jedną datę, ale pasuje do niej tyle wierszy, ile było zamówień tego dnia. Pewniejsze: ROW_NUMBER z kolejnością dzien DESC, nr DESC. Pomaga też dokładna godzina, lecz nie do końca.',
    68: 'Brakuje połączenia y.klient_id = x.klient_id w środku, więc maksimum jest jedno dla wszystkich. Kto kupił wczoraj, a nie dziś, znika z listy. Błędu nie ma, bo zapytanie jest poprawne.',
    69: 'Gdy nie ma wiersza, środek nie ma czego zamienić, a NULL powstaje dopiero na zewnątrz. Wyjątek to agregaty, np. SUM, bo zawsze dają wiersz. Wersja „wokół” działa w obu przypadkach.',
    70: '„Droższe od wszystkich z pustej listy” nie ma kontrprzykładu, więc jest prawdą. Z MAX wyszłoby odwrotnie: NULL i nic w wyniku. Te dwa zapisy różnią się właśnie dla pustej listy.',
    71: '„Równe którejkolwiek” to po prostu „jest na liście”. A <> ALL to NOT IN, z tą samą pułapką NULL. ANY przydaje się przy innych znakach, np. > ANY.',
    72: 'Nawet 30 różni się od 80, a jedna różnica wystarcza. „Inna niż wszystkie” to <> ALL. Brzmi podobnie po polsku i dlatego ten filtr często niczego nie filtruje.',
    73: 'connection.createArrayOf("int", ids). Jeden znak ? wystarczy na listę dowolnej długości, więc tekst zapytania się nie zmienia. Przy IN trzeba dopisywać tyle znaków ?, ile jest wartości.',
    74: 'LAG podaje poprzednią cenę obok obecnej, a filtr okna musi stać krok wyżej. MIN pokazałby najniższą w historii, a nie poprzednią. Potrzebna jest kolejność według daty.',
    75: 'Podzapytanie liczy prawdziwą wartość dla każdego artykułu i porównuje ją z zapisaną. Takie zapytanie warto uruchamiać co noc. Każda liczba zapisana w dwóch miejscach kiedyś się rozjedzie.',
    76: 'Każda grupa ma co najmniej jedno id, więc na liście nie będzie NULL. Zostaje najstarszy wpis każdego adresu, a reszta znika. Potem dodaj UNIQUE, żeby powtórki nie wróciły.',
    77: 'Po lewej jest średnia grupy, a po prawej jedna liczba dla całości. Do porównania całych grup służy HAVING, a nie WHERE. Pojedynczych produktów tu nie zobaczysz.',
    78: 'loops to liczba powtórzeń kroku, a czas obok dotyczy jednego. Pomnóż oba. Dobry kandydat na JOIN ze zgrupowanymi danymi albo na indeks.',
    79: 'Zapisujesz, co chcesz dostać, a nie jak to zrobić. IN i EXISTS często mają identyczny plan. Mierz, zanim przepiszesz, bo „optymalizacja” bywa tylko inną pisownią.',
    80: 'AVG zwróciło NULL, a COALESCE zamieniło je na zero. Użytkownik widzi najgorszy wynik zamiast „brak ocen”. Domyślne 0 ma sens przy sumie i liczniku, a nie przy średniej.',
    81: 'WITH działa tylko w jednym poleceniu, więc krok liczyłby się pięć razy. Tabela tymczasowa trwa do końca sesji i można jej dodać indeks. Uważaj na pulę połączeń, bo sesja bywa wspólna.',
    82: 'Potem dołączasz zakupy tylko do nich, zamiast do wszystkich. Mniej wierszy na początku to mniej pracy w każdym następnym kroku. LIMIT musi stać w środku, zanim klienci się powielą.',
    83: 'Po złączeniu jeden wiersz to zakup, a nie klient, i LIMIT liczy zakupy. Klient z pięcioma zająłby całą listę. Ogranicz klientów w podzapytaniu, a potem dołączaj.',
    84: 'Gdy ktoś zamieni NOT EXISTS na NOT IN, test od razu to wykryje, bo wynik będzie pusty. Pozostałe dane przejdą w obu wersjach i niczego nie sprawdzą.',
    85: 'EXISTS pyta raz, a JOIN pokazuje każdą parę. Dane są te same, zmieniło się znaczenie wiersza. Zostaw EXISTS, jeśli kolumn z drugiej tabeli i tak nie pokazujesz.',
    86: 'Najszybszy sposób na skopiowanie wierszy, bo dane nie wychodzą z bazy. Wierszy może być dowolnie dużo i z innej tabeli. Podaj listę kolumn, żeby zmiana tabeli nie pomieszała danych.',
    87: 'WHERE cena < (SELECT MAX(cena) …) odrzuca najwyższą, a zewnętrzny MAX bierze najwyższą z reszty. Przy jednej różnej cenie wynik to NULL. Powtórki pierwszej ceny nie przeszkadzają.',
    88: 'Działa dla dowolnego miejsca i nie gubi remisów. LIMIT 3 pokaże trzy pierwsze wiersze, a nie trzecią pensję. Numerowanie policz w podzapytaniu, a filtr postaw na zewnątrz.',
    89: 'CHECK widzi tylko swój wiersz, bo inna tabela mogłaby się zmienić już po sprawdzeniu. Taką regułę sprawdza transakcja z blokadą albo wyzwalacz. Klucz obcy to jedyny wyjątek w tym stylu.',
    90: 'Dla każdego wiersza z zewnątrz szuka się w środku, więc liczby się mnożą. Indeks działa jak mapa zamiast listy: wewnętrzna pętla zmienia się w jedno szybkie sprawdzenie.',
    91: 'Dodaj przykład: produkty droższe od średniej swojego działu. Wspomnij, że samego środka nie da się uruchomić i że pomaga indeks. „Zawsze wolne” to częsta, ale błędna odpowiedź.',
    92: 'Różnica w wyniku jest ważniejsza od różnicy w szybkości. Opowiedz o pustym klient_id, który daje pusty raport. Potem dodaj, że plan warto sprawdzić przez EXPLAIN.',
    93: 'Zapytaj, co z remisem na pierwszym miejscu, zanim zaczniesz pisać. LIMIT 2 pokaże dwa wiersze, być może z tą samą pensją. To pytanie sprawdza, czy myślisz o wyjątkach.',
    94: 'EXISTS mówi tylko „tak” lub „nie”. Kolumny da JOIN. Pozostałe zdania są prawdziwe, a pusty środek po znaku > daje NULL, więc żaden wiersz nie przechodzi.',
    95: 'Agregat bez GROUP BY to zawsze dokładnie jeden wiersz, nawet dla pustej tabeli, wtedy z NULL. DISTINCT usuwa powtórki, ale różne ceny zostawia. Dlatego MAX jest bezpieczny po znaku =.',
    96: 'Policz SELECT COUNT(*) FROM zamowienia WHERE klient_id IS NULL. Wystarczy jeden taki wiersz, by raport opustoszał. Zamień NOT IN na NOT EXISTS, a klienci się pokażą.',
    97: 'Produkty bez wpisu w cenniku dostały NULL, bo podzapytanie nic nie znalazło. NOT NULL na cenie zatrzymałoby całe polecenie i nic by nie zginęło. Najpierw policz, ile wierszy ma parę.',
    98: 'Błąd w środku łatwiej zobaczyć, zanim przykryje go reszta. Najpierw sprawdzasz, czy wraca wartość, czy lista, a potem co się stanie, gdy nie wróci nic.',
    99: 'Jedno zapytanie i 20 krótkich odczytów z indeksu. Pętla z Javy to 20 podróży przez sieć, a pobranie wszystkich komentarzy rośnie razem z popularnością strony.',
    100: 'Wartość, lista, tabela, NULL albo nic: od tego zależy, co wolno z tym zrobić. Żaden zapis nie jest z zasady lepszy, a NOT IN i NOT EXISTS różnią się właśnie przy pustych danych.',
  },
};

module.exports.nowe = [
  { po: 5, h: 'Skąd bierze się pusty wynik NOT IN', t: 'To najczęstsza pułapka tej lekcji, więc rozpiszmy ją do końca. Klient ma numer 2, a lista z podzapytania to 1, 3 i `NULL`.\n\n`2 NOT IN (1, 3, NULL)` to skrót. Baza rozwija go w trzy porównania połączone słowem `AND`:\n\n1. `2 <> 1`: tak.\n2. `2 <> 3`: tak.\n3. `2 <> NULL`: nie wiadomo, bo nie znamy trzeciej wartości.\n4. Tak i tak i nie wiadomo daje „nie wiadomo”. Mogłoby się przecież okazać, że tą nieznaną wartością jest właśnie 2.\n5. `WHERE` przepuszcza tylko „tak”, więc klient odpada. I tak samo każdy inny.\n\nZwykłe `IN` nie ma tego kłopotu. Tam porównania łączy `OR` i jedno trafienie wystarcza. Dlatego błąd pojawia się dopiero po dopisaniu `NOT`, a zapytanie bez niego działało poprawnie przez cały rok.' },
  { po: 8, h: 'Prześledź to sam: co wraca ze środka', t: 'Sześć podzapytań na tych samych danych. Przy każdym najpierw powiedz, co zwraca środek: wartość, listę czy nic.\n\n1. **Jedna wartość**: średnia 45. Porównanie działa.\n2. **Dwa wiersze przy znaku `=`**: błąd. H2 podaje kod 90053, a PostgreSQL 21000. Dopóki w dziale był jeden produkt, to samo zapytanie działało.\n3. **Zero wierszy**: środek daje `NULL`, porównanie „nie wiadomo”, wynik jest pusty. Bez żadnego błędu.\n4. **`NOT IN` z pustą wartością**: znowu nic.\n5. **`NOT EXISTS`**: poprawnie znajduje Olka.\n6. **Podzapytanie w `SELECT`**: przy każdym kliencie jedna liczba, także zero. `COUNT` nigdy nie daje `NULL`.\n\nPunkt drugi jest zdradliwy, bo psuje się od danych, a nie od zmiany kodu. Jeśli chcesz jednej wartości, zagwarantuj ją: `MAX`, `MIN` albo szukanie po kluczu głównym.', k: String.raw`import java.sql.*;

static String pytaj(Statement s, String sql) {
    List<String> wynik = new ArrayList<>();
    try (ResultSet r = s.executeQuery(sql)) {
        while (r.next()) {
            String wiersz = r.getString(1);
            if (r.getMetaData().getColumnCount() > 1) wiersz += " " + r.getString(2);
            wynik.add(wiersz);
        }
        return wynik.toString();
    } catch (SQLException e) {
        return "błąd " + e.getSQLState();
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:srodek"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE produkty (nazwa VARCHAR(20), dzial VARCHAR(20), cena INT)");
    s.execute("INSERT INTO produkty VALUES ('czapka', 'zima', 25), ('szal', 'zima', 40), ('trapery', 'buty', 70)");
    s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20))");
    s.execute("INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa')");
    s.execute("CREATE TABLE zamowienia (klient_id INT, kwota INT)");
    s.execute("INSERT INTO zamowienia VALUES (1, 50), (1, 20), (3, 30), (NULL, 70)");

    System.out.println("1. " + pytaj(s, "SELECT nazwa FROM produkty WHERE cena > (SELECT AVG(cena) FROM produkty)"));
    System.out.println("2. " + pytaj(s, "SELECT nazwa FROM produkty WHERE cena = (SELECT cena FROM produkty WHERE dzial = 'zima')"));
    System.out.println("3. " + pytaj(s, "SELECT nazwa FROM produkty WHERE cena > (SELECT cena FROM produkty WHERE dzial = 'lato')"));
    System.out.println("4. " + pytaj(s, "SELECT imie FROM klienci WHERE id NOT IN (SELECT klient_id FROM zamowienia)"));
    System.out.println("5. " + pytaj(s, """
            SELECT k.imie FROM klienci k
            WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.klient_id = k.id)"""));
    System.out.println("6. " + pytaj(s, """
            SELECT k.imie, (SELECT COUNT(*) FROM zamowienia z WHERE z.klient_id = k.id) AS ile
            FROM klienci k ORDER BY k.imie"""));
}
// 1. [trapery]
// 2. błąd 90053
// 3. []
// 4. []
// 5. [Olek]
// 6. [Ala 2, Ewa 1, Olek 0]`,
    grafika: { plik: 't-ile-wierszy', svg: ['tabele', { title: 'Ile wierszy oddał środek?', alt: 'Tabela czterech sposobów użycia podzapytania. Porównanie znakiem większości z zerem wierszy daje pusty wynik, z jednym działa, z wieloma zgłasza błąd. IN działa zawsze. EXISTS daje nie albo tak. FROM przyjmuje dowolną liczbę.', note: 'Sprawdź każde podzapytanie dla zera, jednego i wielu wierszy.', tables: [{ name: 'Zachowanie zapytania', cols: ['użycie', '0 wierszy', '1 wiersz', 'wiele wierszy'], rows: [['cena > (…)', 'nic nie pasuje', 'działa', 'błąd'], ['dzial IN (…)', 'nic nie pasuje', 'działa', 'działa'], ['EXISTS (…)', 'nie', 'tak', 'tak'], ['FROM (…) t', 'pusty wynik', 'działa', 'działa']], cell: { '0,1': 'host', '0,2': 'ok', '0,3': 'no', '1,1': 'host', '1,2': 'ok', '1,3': 'ok', '2,1': 'ok', '2,2': 'ok', '2,3': 'ok', '3,1': 'host', '3,2': 'ok', '3,3': 'ok' } }] }] } },
  { po: 8, h: 'Praktyka: WITH RECURSIVE i drzewo kategorii', t: 'Sklep ma kategorie w kategoriach: buty, w nich zimowe, a w nich śniegowce. Każda pamięta tylko swojego rodzica. Pytanie brzmi: „pokaż wszystko pod butami”, a liczby poziomów nie znasz.\n\nZapytanie składa się z dwóch części połączonych przez `UNION ALL`:\n\n1. **Start**: jeden wiersz, buty, poziom 0.\n2. **Krok**: znajdź dzieci tego, co dołożono przed chwilą.\n3. Krok powtarza się, dopóki coś znajduje. Gdy nie ma już dzieci, koniec.\n\nPole `droga` skleja nazwy po drodze. Przydaje się do wyświetlenia ścieżki na górze strony i do ustawienia dzieci zaraz pod rodzicem.\n\nUważaj na pętlę w danych: jeśli A jest rodzicem B, a B rodzicem A, krok zawsze coś znajdzie. Dodaj granicę poziomu, tak jak tutaj `poziom < 10`.', k: String.raw`import java.sql.*;

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:drzewo"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE kategorie (id INT PRIMARY KEY, rodzic INT, nazwa VARCHAR(20))");
    s.execute("""
            INSERT INTO kategorie VALUES (1, NULL, 'buty'), (2, 1, 'zimowe'), (3, 1, 'letnie'),
                                         (4, 2, 'śniegowce'), (5, NULL, 'czapki')""");
    try (ResultSet r = s.executeQuery("""
            WITH RECURSIVE pod (id, nazwa, poziom, droga) AS (
                SELECT id, nazwa, 0, CAST(nazwa AS VARCHAR(200)) FROM kategorie WHERE id = 1
                UNION ALL
                SELECT k.id, k.nazwa, p.poziom + 1, p.droga || ' > ' || k.nazwa
                FROM kategorie k JOIN pod p ON k.rodzic = p.id
                WHERE p.poziom < 10
            )
            SELECT poziom, droga FROM pod ORDER BY droga""")) {
        while (r.next()) System.out.println("  ".repeat(r.getInt("poziom")) + r.getString("droga"));
    }
}
// buty
//   buty > letnie
//   buty > zimowe
//     buty > zimowe > śniegowce` },
  { po: 9, h: 'Mały program od początku do końca: kontrola danych przed raportem', t: 'Zanim wyślesz raport prezesowi, sprawdź dane. Ten program zadaje bazie pięć pytań kontrolnych, każde z podzapytaniem. Pusta lista znaczy „w porządku”.\n\n1. **Kwota zamówienia a suma pozycji.** Podzapytanie liczy sumę dla konkretnego zamówienia. `COALESCE` pilnuje, żeby zamówienie bez pozycji też wyszło na jaw, zamiast zniknąć przez `NULL`.\n2. **Zamówienie bez klienta**: `NOT EXISTS`. Łapie zarówno pusty numer, jak i numer, którego nie ma.\n3. **Brakujące numery faktur.** Lista wszystkich numerów powstaje z `SYSTEM_RANGE`, a w PostgreSQL z `generate_series`. Szukamy tych, których nie ma w tabeli.\n4. **Produkty droższe od średniej swojego działu.** Podzapytanie jest skorelowane, bo średnia zależy od działu.\n5. **Klienci powyżej średniej klientów.** Tu są dwa kroki przez `WITH`.\n\nPytania są w mapie z nazwami. Szóste dopiszesz jedną linijką, a całość możesz uruchamiać co noc.', k: String.raw`import java.sql.*;

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:kontrola"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20))");
    s.execute("INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa')");
    s.execute("CREATE TABLE produkty (nazwa VARCHAR(20), dzial VARCHAR(20), cena INT)");
    s.execute("INSERT INTO produkty VALUES ('czapka', 'zima', 20), ('szal', 'zima', 60), ('klapki', 'lato', 30)");
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, kwota INT)");
    s.execute("INSERT INTO zamowienia VALUES (1, 1, 80), (2, 2, 30), (4, 9, 60), (5, 3, 20)");
    s.execute("CREATE TABLE pozycje (nr INT, produkt VARCHAR(20), cena INT)");
    s.execute("""
            INSERT INTO pozycje VALUES (1, 'czapka', 20), (1, 'szal', 60), (2, 'klapki', 25), (4, 'szal', 60)""");

    Map<String, String> pytania = new LinkedHashMap<>();
    pytania.put("kwota inna niż suma pozycji", """
            SELECT z.nr FROM zamowienia z
            WHERE z.kwota <> COALESCE((SELECT SUM(p.cena) FROM pozycje p WHERE p.nr = z.nr), 0) ORDER BY z.nr""");
    pytania.put("zamówienie bez klienta", """
            SELECT z.nr FROM zamowienia z
            WHERE NOT EXISTS (SELECT 1 FROM klienci k WHERE k.id = z.klient_id)""");
    pytania.put("brakujący numer", """
            SELECT n.x FROM SYSTEM_RANGE(1, (SELECT MAX(nr) FROM zamowienia)) n
            WHERE NOT EXISTS (SELECT 1 FROM zamowienia z WHERE z.nr = n.x)""");
    pytania.put("droższe od średniej działu", """
            SELECT p.nazwa FROM produkty p
            WHERE p.cena > (SELECT AVG(d.cena) FROM produkty d WHERE d.dzial = p.dzial)""");
    pytania.put("klient powyżej średniej", """
            WITH sumy AS (SELECT klient_id, SUM(kwota) AS razem FROM zamowienia GROUP BY klient_id)
            SELECT k.imie FROM sumy JOIN klienci k ON k.id = sumy.klient_id
            WHERE sumy.razem > (SELECT AVG(razem) FROM sumy)""");

    for (var p : pytania.entrySet()) {
        List<String> wynik = new ArrayList<>();
        try (ResultSet r = s.executeQuery(p.getValue())) {
            while (r.next()) wynik.add(r.getString(1));
        }
        System.out.println(p.getKey() + ": " + wynik);
    }
}
// kwota inna niż suma pozycji: [2, 5]
// zamówienie bez klienta: [4]
// brakujący numer: [3]
// droższe od średniej działu: [szal]
// klient powyżej średniej: [Ala]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **`Scalar subquery contains more than one row`** (PostgreSQL: `more than one row returned by a subquery`). Przy `=` środek oddał kilka wierszy. Użyj `IN` albo `MAX`.\n- **Pusty wynik po dodaniu `NOT`.** Na liście jest `NULL`. Zamień na `NOT EXISTS`.\n- **Pusty wynik przy `>`.** Środek nie znalazł niczego i oddał `NULL`.\n- **`IN` przepuszcza wszystkich.** Kolumna w środku pochodzi z zewnątrz. Dopisz nazwę tabeli.\n- **`subquery in FROM must have an alias`.** Starszy PostgreSQL wymaga nazwy po nawiasie.\n- **`Subquery has too many columns`.** W `IN` środek oddaje dwie kolumny zamiast jednej.\n- **Po `UPDATE` kolumna jest pusta.** Nie dla każdego wiersza znalazła się para. Dodaj `WHERE EXISTS`.\n- **Zapytanie z listą liczb trwa minuty.** Podzapytanie skorelowane bez indeksu. Policz grupy raz w `WITH` i dołącz.\n- **Zapytanie rekurencyjne nigdy się nie kończy.** W danych jest pętla.' },
];
