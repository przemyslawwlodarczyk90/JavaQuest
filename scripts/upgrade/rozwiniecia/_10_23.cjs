// 10/23 Sortowanie wybierane przez klienta: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient klika nagłówek tabeli i chce listę po cenie. Program musi zmienić `ORDER BY`, a nazwy kolumny nie da się podać przez `?`. Nauczysz się zrobić to bezpiecznie i tak, żeby lista nie skakała.\n\nPo tej lekcji będziesz umieć:\n\n- wyjaśnić, czemu `ORDER BY ?` nie sortuje po kolumnie,\n- zbudować listę dozwolonych kolumn w enumie,\n- pokazać, co można ukraść samą kolejnością wierszy,\n- zadbać o remisy, wartości `NULL` i polskie litery.' },
    2: { t: 'Znak `?` zastępuje wartość, na przykład liczbę lub tekst. Nazwa kolumny i słowo `DESC` to części samego polecenia. Baza musi je znać, zanim ułoży plan.\n\nGdy podasz tekst `cena` jako parametr, baza widzi stały napis, taki sam dla każdego wiersza. Jedne bazy nic wtedy nie posortują, inne odmówią: H2 zgłasza błąd `22018`.\n\nTrzeba więc wstawić nazwę do tekstu SQL. Wolno wstawić tylko taki tekst, który sam napisałeś w kodzie. To samo dotyczy nazwy tabeli.' },
    3: { t: 'Pasażer nie wpisuje dowolnego polecenia dla silnika. Naciska jeden z guzików, a winda wie, co który znaczy. Guzika do kotłowni po prostu nie ma. Lista dozwolonych kolumn to taki panel.\n\nSpisywanie zakazanych pięter byłoby gorsze: przy każdej przebudowie ktoś zapomniałby dopisać nowe.' },
    4: { t: 'Tekst klienta służy tylko do wyboru. Nigdy nie trafia do zapytania. Nieznany tekst zatrzymuje się przed bazą, więc nie ma znaczenia, co w nim było:' },
    5: { t: 'Nazwa dla klienta i kolumna w bazie to dwie różne rzeczy. Gdy kolumna zmieni nazwę, poprawisz jeden tekst, a klienci API niczego nie zauważą. Nowa kolumna w tabeli nie trafi na listę sama, ktoś musi ją świadomie dopisać:' },
    6: { t: 'Kierunek to `boolean`. Nie ma czego sprawdzać, bo są tylko dwie możliwości, a oba słowa stoją w kodzie. `DESC` dotyczy tylko kolumny, przy której stoi:' },
    7: { t: 'Dopisz `id` na końcu. Bez niego remisy zmieniają kolejność, a przy stronach towar wychodzi dwa razy albo wcale. Wartości, czyli cena i rozmiar strony, idą nadal przez `?`:' },
    8: { t: 'Nawet bez pokazania kolumny jej kolejność mówi coś o danych. Prawo do sortowania powinno być takie samo jak prawo do oglądania: jeśli klient nie widzi marży, nie może też po niej układać listy:' },
    9: { t: '- REST: `?sort=-cena,nazwa` albo `?sort=cena,desc`.\n- Spring Data: `Sort.by("cena").descending()`. Nazwy z adresu i tak sprawdź sam.\n- jOOQ i Querydsl: kolumny są polami w Javie, więc literówki łapie kompilator.\n- Panele i raporty: ten sam kłopot mają nazwy tabel i kolumn do grupowania.\n- Rekrutacja: „jak zabezpieczysz ORDER BY z parametru?”.' },
    10: { t: '- `ORDER BY ?`: baza sortuje po stałym tekście, czyli wcale, albo zgłasza błąd.\n- Zakazywanie słów `DROP` i `;`: zawsze da się je obejść.\n- Zamiana złej kolumny na domyślną po cichu: klient myśli, że lista jest po cenie.\n- `NULL`: PostgreSQL daje je na końcu przy `ASC`, a na początku przy `DESC`. H2 odwrotnie, więc test na H2 tego nie pokaże.\n- Liczby zapisane jako tekst: `10` jest przed `9`.\n- `Map.of(…).get(null)` rzuca `NullPointerException`: brak parametru obsłuż osobno.' },
    11: { t: 'Atakujący nie musi niczego usuwać. Wystarczy, że zadaje pytania i patrzy na kolejność. W naszej próbie ośmioznakowe hasło udało się odczytać po 140 takich pytaniach:' },
    12: { t: 'Nieznana nazwa kończy się odpowiedzią 400 i listą możliwości. Skleić tekst wolno, bo wszystkie jego kawałki pochodzą z enuma, a więc z twojego kodu:' },
    13: { t: '- Jedna stała kolejność: wpisz ją w SQL.\n- Dwie lub trzy możliwości: `switch` z gotowymi fragmentami.\n- Tabela z klikanymi nagłówkami: enum.\n- Dwadzieścia wierszy już w pamięci: sortuj w Javie albo w przeglądarce.\n- Duża tabela: sortuj w bazie i przygotuj indeks dla najczęstszych kolumn. Na 300 000 wierszy w H2 pierwsza strona trwała 66 ms bez indeksu i 0,1 ms z nim.' },
    14: { t: 'Nazwy kolumny nie podasz przez `?`. Klient wybiera z listy, a do SQL trafia tekst z twojego kodu. Na końcu zawsze dodaj `id` i nie pozwalaj sortować po ukrytych danych. Parametr jest dla wartości, a lista dla nazw i słów kluczowych.' },
  },
  o: {
    13: { A: 'Bo parametry działają tylko z liczbami', D: 'Bo parametr działa tylko w INSERT' },
    14: { A: 'Usunąć z tekstu spacje i średniki', C: 'Skrócić tekst klienta do 20 znaków' },
    15: { C: 'Lista działa tylko dla wielkich liter', D: 'Baza sama usuwa zakazane słowa' },
    16: { A: 'Zmienić układ kolumn w tabeli', B: 'Nic, bo SELECT tylko czyta', D: 'Zablokować tabelę do końca dnia' },
    17: { D: 'Pokazać też tę kolumnę w odpowiedzi' },
    18: { B: 'Domyślne, z ostrzeżeniem w logu serwera', C: 'Pusty wynik bez wyjaśnienia' },
    19: { D: 'Użyć kolejności z poprzedniej prośby' },
    20: { B: 'Set nie przyjmuje nazw z kropką, np. k.nazwa', D: 'Set trzeba sprawdzać w dwóch wątkach' },
    21: { D: 'Nazwę parametru sort' },
    22: { A: 'Żeby LIMIT działał poprawnie', B: 'Żeby baza użyła klucza obcego', C: 'Żeby id było widoczne w wyniku' },
    23: { D: 'Między ocenami, jako zero' },
    24: { A: 'ORDER BY ocena DESC, zawsze', B: 'WHERE ocena IS NOT NULL', D: 'ORDER BY COALESCE(ocena)' },
    25: { C: 'Brakuje drugiej kolumny w ORDER BY', D: 'Kolumna jest typu CHAR, a nie VARCHAR' },
    26: { A: 'Bo ma więcej znaków', C: 'Bo cyfry w tekście są pomijane' },
    27: { B: 'Nie, można nim usunąć tabelę', D: 'Tak, bo Sort działa w pamięci Javy' },
    28: { A: 'Że sortowanie nie ma stałej kolejności', B: 'Że metoda zniknie w następnej wersji' },
    29: { A: 'Zostawić, 500 to dobra odpowiedź', C: 'Złapać i pokazać tekst wyjątku', D: 'Posortować po id bez słowa' },
    30: { C: 'Nie, bo nazwy kolumn nie mogą być w cudzysłowie' },
    31: { B: 'Zwiększyć limit czasu zapytania', C: 'Usunąć LIMIT', D: 'Dodać indeks na id' },
    32: { B: 'Nie, bo tabela może mieć jeden indeks', D: 'Tak, i po jednym dla każdego kierunku' },
    34: { B: 'Baza zgłosi błąd', C: 'Baza założy brakujący indeks' },
    35: { C: 'W przeglądarce klienta', D: 'W Javie, a w SQL sam LIMIT' },
    36: { B: 'W usłudze, żeby odciążyć przeglądarkę', D: 'W bazie, bo tylko ona zna polskie litery' },
    37: { C: 'Przejść na ostatnią', D: 'Zostać na 7 i dodać do niej stronę 1' },
    38: { A: 'Użyć go, bo id się nie zmieniło', B: 'Porównać nazwę z zapisaną ceną', C: 'Pominąć warunek WHERE, zostawić LIMIT' },
    40: { B: 'Bo indeks obejmuje najwyżej trzy kolumny', D: 'Żeby adres mieścił się w logu' },
    41: { C: 'Numer kolumny w tabeli kategorii', D: 'Alias podany przez klienta' },
    42: { A: 'Nie da się, sortować można tylko po kolumnie', B: 'Klient przysyła wzór w parametrze' },
    43: { C: 'Cena nie ma indeksu', D: 'DISTINCT wymaga LIMIT' },
    44: { D: 'Nigdzie, UNION sam sortuje wynik' },
    45: { C: 'Tak, o ile podzapytanie ma alias', D: 'Nie, baza zgłosi błąd składni' },
    46: { A: 'PreparedStatement z ORDER BY ?', B: 'Usunę z tekstu apostrofy i średniki' },
    47: { B: 'Nie, innych opcji nie da się wysłać', C: 'Nie, wystarczy HTTPS', D: 'Tak, ale tylko dla niezalogowanych' },
    48: { A: 'Tak, trzeba oddać pustą odpowiedź', B: 'Tak, bo to nazwy tabel', D: 'Nie, bo kod 400 nie ma treści' },
    49: { A: 'Wpis nie zostanie zapisany', C: 'Baza wykona drugi wiersz jako SQL', D: 'Nic, logger zawsze usuwa nowe linie' },
    50: { B: 'Nie działa razem z WHERE', C: 'Zwraca czasem mniej wierszy, niż podano w LIMIT' },
    51: { B: 'Braku tabeli', D: 'Literówki w ORDER BY' },
    52: { A: 'Bo indeks nie powstanie', B: 'Bo LIMIT zwróci mniej wierszy', D: 'Bo baza odrzuci takie dane' },
    53: { A: 'Monitoring po wdrożeniu', D: 'Test samego enuma bez bazy' },
    54: { A: 'Nie trzeba już listy dozwolonych', C: 'Baza sama dobiera wtedy indeksy' },
    55: { B: 'dir.replace(";", "") i dopisać do SQL', C: 'dir.trim().toUpperCase() i dopisać', D: 'dir.substring(0, 4) i dopisać' },
    56: { B: 'Nie, bo wzór przepuści średnik', D: 'Tak, jeśli ograniczyć też długość' },
    57: { A: 'Zapytanie zwróci tylko klucze', C: 'Nazwy przyjdą bez typów, więc nie da się sortować' },
    58: { B: 'Najpierw id, potem znacznik reklamy', C: 'Wybór klienta, a reklama tylko w Javie' },
    59: { B: 'Baza wybierze ten z mniejszym id', C: 'Zapytanie zgłosi błąd', D: 'Baza weźmie kolejność z indeksu na nazwie' },
    60: { A: 'Nikt, dane są te same', B: 'Tylko klienci, którzy podają sort', D: 'Tylko testy jednostkowe' },
    61: { A: 'Plik nie może zawierać kropek w nazwach', C: 'Wczytanie pliku trwa dłużej niż sortowanie', D: 'Enum nie przeczyta polskich znaków' },
    62: { A: 'Metoda DAO nie powinna być publiczna', B: 'Kontroler nie może rzucać wyjątków', C: 'String nie przyjmie wartości null' },
    63: { C: 'Pomija powtórzone kolumny', D: 'Dodaje spację przed DESC' },
    64: { A: 'Posortuje po kluczu głównym' },
    65: { A: 'Tylko numer strony', C: 'Tylko sortowanie', D: 'Czas prośby' },
    66: { C: 'Nie, drugie zgłosi błąd' },
    67: { C: 'Nazwy kolumn', D: 'Wartości null' },
    68: { A: 'Liczyć w Javie przy każdej prośbie', B: 'Dodać LIMIT do podzapytania', D: 'Sortować po liczbie z losowej próbki' },
    69: { C: 'Trzeba ją dodać do ceny', D: 'Zostaje pierwsza, a cenę sortuje przeglądarka' },
    70: { A: 'Usunąć starą od razu', B: 'Zostawić obie bez opisu', C: 'Sortować po obu naraz' },
    71: { D: '.ignoreCase()' },
    72: { B: 'W przeglądarce, razem z nagłówkami', D: 'W pliku application.properties' },
    73: { C: 'Każdy jako inną kolumnę', D: 'Przepuścić do SQL, baza i tak nie rozróżnia' },
    74: { A: 'Bo tureckie bazy nie znają ORDER BY', B: 'Bo zamieni nazwę na małe litery', C: 'Bo usunie z nazwy kropkę między tabelą a kolumną' },
    75: { B: 'Gotowy fragment ORDER BY', C: 'Całe zapytanie', D: 'Numer kolumny w SELECT' },
    76: { A: 'Baza zapisała wynik w pamięci podręcznej', B: 'Indeks nie mieści się na dysku', D: 'Tabela jest podzielona na partycje' },
    77: { D: 'Nie, czyta tylko 20 z każdego bloku' },
    78: { A: 'false, potem true, potem NULL', B: 'true, potem false, potem NULL', C: 'Kolejność dodania wierszy' },
    79: { C: 'Kod 404 dla nieznanej wartości', D: 'Stałą kolejność remisów' },
    80: { A: 'Administrator potrzebuje innej składni SQL', B: 'Bo enum mieści tylko kilka wartości', D: 'Bo lista klienta nie działa z LIMIT' },
    81: { C: 'Druga poczeka, aż pierwsza się skończy', D: 'Spring utworzy osobną usługę dla każdej' },
    82: { A: 'Tak, bo DROP się nie uda', C: 'Nie, bo ORDER BY omija uprawnienia' },
    83: { C: 'Nie, narzędzia nie rozumieją SQL', D: 'Tak, trzeba przejść na ORDER BY ?' },
    84: { A: 'Usunę emoji i wielkie litery z nazw', B: 'Posortuję po długości nazwy', D: 'Zamienię kolumnę na typ TEXT' },
    85: { A: 'Baza przestanie przyjmować zapisy', D: 'Teksty zapisane wcześniej stracą polskie litery' },
    86: { A: '1, dla domyślnej kolumny' },
    87: { D: 'Nazwa pola, które trzeba poprawić' },
    90: { A: 'Dodać WHERE cena IS NOT NULL', B: 'Zmienić pustą cenę na zero' },
    91: { C: 'Tylko po kluczu głównym', D: 'Tylko w podzapytaniu' },
    92: { A: 'Nie jest potrzebna, GraphQL nie zna SQL', B: 'Wystarczy limit głębokości zapytania' },
    93: { A: 'Wartość w WHERE', C: 'Wartość w INSERT' },
    94: { A: 'Wczytywanie fragmentów SQL z tabeli', B: 'Trzy kopie całego DAO', C: 'Regex na nazwę kolumny' },
    95: { C: 'Liczbę wierszy w bazie', D: 'Nazwę kolumny z bazy' },
    96: { A: 'Pokazywać tylko towary z oceną 5', B: 'Dodać id na końcu sortowania', D: 'Sortować po dacie ostatniej oceny' },
    98: { A: 'Czy zapytanie ma LIMIT', B: 'Czy użyto StringBuilder', C: 'Czy kolumna ma indeks' },
  },
  w: {
    1: 'Towary 1 i 4 kosztują 20, więc cena ich nie rozdzieli. O kolejności decyduje dopisane id, a ono rośnie, stąd 1 przed 4. Bez niego poprawny byłby też wynik z 4 na początku.',
    2: 'DESC dotyczy tylko kolumny, przy której stoi. Cena idzie w dół: 400, 90, 20, 20, ale id jest nadal rosnąco, więc 1 jest przed 4. Aby odwrócić oba, napisz DESC dwa razy.',
    3: 'Ten sam tekst dla każdego wiersza niczego nie porządkuje, więc decyduje dopiero id. Tak działa nazwa kolumny podana jako parametr. W apostrofach stoi napis, a nie nazwa.',
    4: 'Map.get oddaje null dla nieznanej nazwy, a warunek zamienia to na odmowę. Bez sprawdzenia do SQL trafiłoby słowo „null”. Uwaga: Map.of(…).get(null) samo rzuca NullPointerException.',
    5: 'Teksty porównuje się znak po znaku: „1” jest przed „2”, a „10” przed „100”, bo jest krótsze. Zamiana na int dopiero po odczycie już nic nie zmieni. Liczby trzymaj w kolumnie liczbowej.',
    6: 'Najwyższa ocena jest pierwsza, a wiersz bez oceny na końcu, niezależnie od kierunku. Bez NULLS LAST PostgreSQL dałby pustą ocenę na początek listy „najlepszych”.',
    7: 'Kierunek jako boolean daje tylko dwa możliwe teksty i oba są napisane w kodzie. Klient nie ma jak dopisać niczego od siebie. Spacja przed DESC jest częścią napisu.',
    8: 'Minus oznacza malejąco, więc startsWith daje true, a substring(1) odcina znak. Gdyby został, nazwy „-cena” nie byłoby na liście i dobra prośba skończyłaby się odmową.',
    9: 'CASE zamienia status na liczbę: PILNE to 1, NOWE to 2, reszta 3. Zwykłe sortowanie po statusie dałoby kolejność alfabetyczną: GOTOWE, NOWE, PILNE, czyli odwrotną do potrzeb.',
    10: 'Wielkie litery mają mniejsze kody niż małe, a ż jest daleko za z. sort(null) porównuje właśnie kody. Dla ludzi użyj reguł języka (Collator w Javie lub collation w bazie).',
    11: '2 oznacza drugą kolumnę z SELECT, czyli cenę, a 1 to id. Zmiana kolejności kolumn po cichu zmieni sortowanie i nikt nie dostanie błędu, więc lepiej pisać nazwę.',
    12: 'Najpierw litera: oba „a” przed „b”. Przy tej samej literze liczba, więc a1 przed a3. thenComparing działa tylko przy remisie, dokładnie jak druga kolumna w ORDER BY.',
    13: 'Baza dostaje ten sam tekst dla każdego wiersza, więc nie ma czego układać. Część baz od razu zgłosi błąd: H2 odpowiada 22018. Plan zapytania powstaje, zanim poznamy wartości.',
    14: 'Do zapytania trafia wtedy tekst programisty, a nie klienta. Atak da się zapisać bez spacji i średników, a w apostrofach nazwa stanie się zwykłym napisem i niczego nie posortuje.',
    15: 'CASE z podzapytaniem nie zawiera DROP ani średnika, a czyta cudze dane. Dozwolonych kolumn jest kilka, a zakazanych tekstów nieskończenie wiele. Dlatego wypisuje się dozwolone.',
    16: 'Warunek w CASE zmienia kolejność, a ta odpowiada „tak” lub „nie”. W naszej próbie osiem znaków hasła udało się odgadnąć po 140 pytaniach. Same uprawnienia do odczytu nie wystarczą.',
    17: 'Mając własne konto na liście, można porównywać swój skrót z cudzym i zgadywać kolejne znaki. Wartości nie widać, ale miejsce na liście ją zdradza. Malejąco zdradza tyle samo.',
    18: 'Ciche zastąpienie ukrywa literówkę: klient sądzi, że lista jest po cenie, i wybiera zły towar. Ostrzeżenie w logu serwera zobaczy programista, a nie on. Lista nazw od razu podpowiada.',
    19: 'Brak to nie błąd, tylko „wszystko mi jedno”. Bez ORDER BY kolejność mogłaby się jednak zmieniać między stronami. Domyślną opisz w dokumentacji, bo klienci zaczną na niej polegać.',
    20: 'Nazwa w API może zostać, gdy kolumna w bazie się zmieni. Metoda, która przyjmuje enum, nie dostanie dowolnego tekstu. Set też jest bezpieczny, ale trzyma tylko jedną z tych nazw.',
    21: 'Po to rozdziela się nazwy publiczne i nazwy kolumn. Gdyby klient wysyłał nazwę kolumny, każda zmiana w tabeli psułaby jego program.',
    22: 'Bez tego przy stronach towar może pojawić się dwa razy albo zniknąć, bo remis baza rozstrzyga za każdym razem od nowa. id nie musi być na liście SELECT.',
    23: 'PostgreSQL traktuje NULL jak największą wartość, więc przy DESC wychodzi pierwsza. H2 i MySQL robią odwrotnie. Dopisz NULLS LAST, wtedy wynik nie zależy od bazy.',
    24: 'Wyrażenie ocena IS NULL daje 0 lub 1, więc puste trafią na koniec, a reszta ułoży się po ocenie. Działa też w H2 i PostgreSQL. WHERE usunęłoby te wiersze z listy.',
    25: 'Ł ma kod większy niż Z, a po polsku powinno być po L. Dane są w porządku, tylko porównanie nie zna języka. Ustaw polskie collation dla kolumny albo w zapytaniu.',
    26: 'To porównanie tekstów: o wyniku decyduje pierwszy różny znak, a nie wartość liczby. Numer trzymaj w osobnej kolumnie albo użyj sortowania naturalnego, np. collation ICU z opcją numeric.',
    27: 'Nieznane pole da wyjątek, więc wstrzyknąć się nie da. Ale ukryte, np. passwordHash, jest prawdziwym polem encji, więc zadziała i zdradzi dane. Przepuść nazwę przez własną listę.',
    28: 'Spring pozwala tu na funkcje i wyrażenia, więc niczego nie sprawdza i mówi o tym wprost. Używaj tylko ze stałym tekstem z kodu, nigdy z parametrem klienta.',
    29: 'PropertyReferenceException to wina prośby, a nie serwera, więc 500 zbudzi kogoś bez powodu. Tekst wyjątku zdradza nazwy klas. Najlepiej w ogóle nie dopuścić obcej nazwy do Sort.',
    30: 'Trzeba by podwajać cudzysłowy, a i tak klient mógłby wybrać ukrytą kolumnę. Lista jest prostsza i załatwia oba kłopoty. Same cudzysłowy w nazwach są poprawnym SQL.',
    31: 'Z indeksem baza bierze pierwsze wiersze z gotowej kolejności i kończy. Na H2 z 300 000 wierszy było to 0,1 ms zamiast 66 ms. Dłuższy limit czasu tylko pozwoli klientom czekać.',
    32: 'Każdy INSERT i UPDATE musi poprawić wszystkie indeksy. Sprawdź w logach, po czym ludzie naprawdę sortują. Rzadkie kolumny można usunąć z listy albo sortować bez indeksu po filtrze.',
    33: 'Odwrócone są obie kolumny, więc wystarczy iść wstecz. Kłopot jest dopiero przy mieszanych kierunkach, np. cena DESC, id ASC: tam w PostgreSQL warto mieć indeks z tym samym zapisem.',
    34: 'Indeks przechowuje inną wartość niż ta, po której sortujesz. U nas zwykłe n trwało 0,1 ms, a LOWER(n) 71 ms. PostgreSQL pozwala na indeks z wyrażeniem, w H2 pomaga kolumna wyliczana.',
    35: 'Java musiałaby najpierw pobrać wszystkie wiersze przez sieć. Sam LIMIT w SQL bez sortowania dałby 20 przypadkowych, a układanie ich w Javie nic by już nie zmieniło.',
    36: 'Kolejna prośba do serwera tylko opóźni odpowiedź. Gdy masz tylko jedną stronę z wielu, tak nie rób: posortujesz sam fragment. Do polskich liter użyj localeCompare.',
    37: 'Strona 7 nowej kolejności to zupełnie inne towary, środek listy bez początku. Klient, który wybrał „najtańsze”, chce zobaczyć najtańsze. Tak samo postąp po zmianie filtra.',
    38: 'Kursor trzyma cenę ostatniego towaru, a teraz potrzebna jest nazwa. Porównanie da bzdurę albo błąd typu. Zapisz sortowanie w kursorze i sprawdzaj, czy pasuje.',
    39: 'Krótki i czytelny: kolejność na liście to ważność kolumn, a minus to kierunek. Numery kolumn zmieniają znaczenie po zmianie SELECT. Nigdy nie przyjmuj w adresie kawałka SQL.',
    40: 'SQL przyjmie ich dużo więcej, ale żaden indeks takiej mieszanki nie obsłuży i baza ułoży całość sama. Każde wejście od klienta powinno mieć górną granicę.',
    41: 'Gdy obie tabele mają kolumnę nazwa, samo słowo da błąd „ambiguous”, w H2 kod 90059. Alias tabeli jest częścią twojego zapytania, więc klient nie powinien go znać.',
    42: 'Lista może wskazywać dowolny fragment SQL, o ile sam go napisałeś. Wzór od klienta to wstrzyknięcie w czystej postaci. Częsty wzór można też zapisać jako kolumnę wyliczaną.',
    43: 'Dwa kubki po 10 i 50 zł to po DISTINCT jeden wiersz, więc nie ma jednej ceny. H2 też odmawia. Dodaj cenę do SELECT albo użyj GROUP BY nazwa i MIN(cena).',
    44: 'Dotyczy wtedy połączonego wyniku. ORDER BY w pierwszym zapytaniu to w H2 błąd składni. UNION czasem oddaje wiersze w kolejności, bo usuwa powtórki, ale nikt tego nie obiecuje.',
    45: 'Często wygląda dobrze, aż baza zmieni plan, np. dołączy drugą tabelę inną metodą. ORDER BY musi być na zewnątrz. W środku ma sens tylko razem z LIMIT.',
    46: 'Dodaj, że ? działa tylko dla wartości i że kolejność może zdradzać dane. Dobre dopowiedzenie: nazwa w API i nazwa kolumny to dwie rzeczy, a na końcu zawsze stoi id.',
    47: 'Każdy parametr z adresu da się zmienić ręcznie, a curl nie zna listy rozwijanej. HTTPS szyfruje drogę, ale nie sprawdza treści. Zalogowany klient też może próbować.',
    48: 'Pokazuj nazwy dla klienta, a nie nazwy kolumn ani tekst wyjątku z bazy. Kto zna API, i tak je zna, a literówkę poprawi się od razu. Pusta odpowiedź niczego nie chroni.',
    49: 'To log injection: po znaku nowej linii może stać fałszywe „zalogowano administratora”. Zamień znaki sterujące i skróć tekst. Nie każdy logger robi to sam.',
    50: 'Na 300 000 wierszy zajęło nam to 57 ms, przy każdym wejściu na stronę. Żaden indeks nie pomoże. Wylosuj wcześniej zestaw i zapisz go na jakiś czas albo użyj TABLESAMPLE.',
    51: 'Pierwszy wiersz może się zgadzać nawet przy brakującym id. Porównuj całą listę i dodaj do danych remisy oraz NULL. Literówka albo brak tabeli i tak skończy się wyjątkiem.',
    52: 'Mała tabela oddaje zwykle wiersze w kolejności dodania, więc test przejdzie bez żadnego sortowania. Wymieszaj je, a wtedy zapomniane ORDER BY od razu wyjdzie na jaw.',
    53: 'Kompilator nie zna tabel, a dla niego to zwykły napis. Krótka pętla po values() uruchamia każde sortowanie na prawdziwej bazie i sama obejmie następne pozycje.',
    54: 'Klasy powstają z prawdziwych tabel, więc po zmianie nazwy kolumny kod przestaje się kompilować. Wybór klienta i tak trzeba przełożyć przez listę, bo przychodzi jako tekst.',
    55: 'Tekst klienta służy tylko do porównania i nigdzie dalej nie idzie. Każde „oczyść i dopisz” zostawia furtkę albo psuje składnię. Nieznaną wartość najlepiej odrzucić.',
    56: 'skrot_hasla pasuje do wzoru, a nie powinno dać się po nim sortować. Regex mówi, jak wygląda nazwa, a nie, czy wolno jej użyć. Potrzebna jest lista konkretnych nazw.',
    57: 'Dodasz do tabeli marżę albo skrót hasła i od tej chwili każdy może po nich sortować. Zgoda powinna być świadoma: ktoś dopisuje pozycję w kodzie, a ktoś inny to czyta.',
    58: 'Pierwsza kolumna decyduje, więc reklamy będą na górze, a w każdej grupie zadziała wybór klienta. Oznacz reklamę na ekranie, żeby lista po cenie nie wyglądała na zepsutą.',
    59: 'Import potrafi dodać tysiące wierszy w jednej chwili, a baza przy remisie nic nie obiecuje. Błędu nie będzie, tylko wiersze zaczną skakać między stronami. Dopisz id.',
    60: 'Ktoś mógł brać pierwszy wiersz jako najstarszy. Domyślna kolejność jest częścią umowy, nawet jeśli jej nie opisano. Kto podaje sort, zmiany nie odczuje. Opisz ją albo dodaj nową wersję.',
    61: 'Ktoś zmieni plik na serwerze i nikt tego nie sprawdzi, a literówka wyjdzie u klienta. Kod przechodzi przez przegląd i testy. Taki plik to też nowe miejsce na wstrzyknięcie.',
    62: 'Sprawdzenie w innym miejscu działa, dopóki wszyscy o nim pamiętają. Niech metoda przyjmuje enum: wtedy nie da się podać niczego złego, bo taki kod się nie skompiluje.',
    63: 'Zbierz fragmenty na liście i połącz je na końcu przez String.join(", ", lista). Przed wstrzyknięciem nie chroni, bo skleja wszystko, co dostanie. O to dba lista dozwolonych.',
    64: 'Po ORDER BY musi coś stać, więc H2 odpowiada 42001. Stałe id na końcu rozwiązuje też ten kłopot: lista fragmentów nigdy nie jest pusta.',
    65: 'Inaczej ktoś dostanie listę po nazwie, choć prosił o cenę. Zapisuj w kluczu ujednolicone wartości, żeby „Cena” i „cena” nie tworzyły dwóch wpisów. Czas prośby zepsułby cały cache.',
    66: 'Pierwsza układa całą listę, a druga tylko wiersze z równą pierwszą. Przy różnych cenach nazwa w ogóle nie zadziała. Dlatego przechowuj kolumny na liście, a nie w zbiorze bez kolejności.',
    67: 'HashSet nie pamięta kolejności dodania, więc raz ważniejsza będzie cena, a raz nazwa. Kierunek jest w środku obiektu Order i nie zginie. Użyj List.',
    68: 'Zliczanie milionów wierszy przy każdej prośbie zawsze będzie wolne. Kilkuminutowe opóźnienie zwykle nikomu nie przeszkadza, a gotową kolumnę można zaindeksować.',
    69: 'Klient chce naprawdę listy po cenie, a gdy trafność zostanie pierwsza, jego wybór prawie nic nie zmieni. Zadbaj tylko o sensowny próg, żeby na górę nie weszły tanie, ale obce towary.',
    70: 'Dwie nazwy w enumie mogą wskazywać tę samą kolumnę, więc to nic nie kosztuje. W logu policz, kto jeszcze używa starej. Nagłe usunięcie zepsuje cudze programy.',
    71: 'Spring nie dopisze rozstrzygnięcia remisów za ciebie, a przy stronach będzie potrzebne. reverse() odwróci tylko kierunek ceny, a druga cena niczego nie rozstrzygnie.',
    72: 'Zmiana SQL i listy jest wtedy w jednym pliku, więc trudniej o rozjazd. Dwie listy prędzej czy później będą się różnić. Kontroler zamienia tekst na enum i na tym kończy.',
    73: 'equalsIgnoreCase nie osłabia ochrony, bo do SQL i tak idzie tekst z kodu. Kłopotem jest dopiero brak opisu: raz działa, raz nie. Zasadę wpisz do dokumentacji.',
    74: 'W tureckim i i I to dwie różne litery, każda ma swoją parę, z kropką lub bez. Program działa u ciebie, a pada na innym serwerze. Użyj equalsIgnoreCase albo toUpperCase(Locale.ROOT).',
    75: 'Dane z własnej bazy też mogą być stare albo podrobione, więc sprawdzaj je tak samo. Zapisany fragment SQL to wstrzyknięcie odłożone na później: przeszłoby bokiem obok listy.',
    76: 'Baza układała kawałki na dysku i je łączyła, a to dużo wolniejsze od pamięci. Pomoże indeks, LIMIT albo mniej kolumn. Dopiero potem myśl o work_mem.',
    77: 'W PostgreSQL to „top-N heapsort”: nowy wiersz wypycha najgorszego z dwudziestki. Pamięci potrzeba mało, ale nadal trzeba przeczytać całą tabelę, bo najtańszy może być ostatni.',
    78: 'false < true, a NULL liczy się w PostgreSQL jak największy, więc przy DESC wychodzi pierwszy. H2 da go na końcu, więc test tego nie pokaże. Dodaj NOT NULL albo NULLS LAST.',
    79: 'Zły tekst daje MethodArgumentTypeMismatchException, czyli 400, zanim ruszy twoja metoda. Domyślnie liczy się wielkość liter. Kolumny w bazie i remisy to nadal twoja praca.',
    80: 'Prawo do sortowania powinno być takie samo jak prawo do oglądania. Jedna wspólna lista zmusza do wyboru: albo administrator nie ma marży, albo klient może ją odgadnąć z kolejności.',
    81: 'Usługa w Springu jest jedna dla wszystkich, więc druga prośba nadpisze pole, zanim pierwsza go użyje. W teście z jednym klientem tego nie widać. Trzymaj parametry w zmiennych lokalnych.',
    82: 'DROP się nie uda, ale pytania przez kolejność wierszy to zwykły odczyt. Małe uprawnienia to dodatkowa warstwa, a nie zamiennik listy. Warto mieć obie.',
    83: 'Narzędzie widzi sklejanie, a nie wie, że wartości jest tylko kilka i wszystkie są w kodzie. ORDER BY ? nic tu nie da. Sprawdź jednak, skąd naprawdę pochodzi tekst, zanim wyciszysz.',
    84: 'Kolejność według kodów znaków jest dla człowieka dziwna, a reguły języka robią to, czego się spodziewa. Zmiana collation wymaga przebudowy indeksu na tej kolumnie.',
    85: 'Indeks jest ułożony po staremu, a baza szuka według nowych reguł, więc może nie znaleźć istniejącego wiersza. Przebuduj indeksy tekstowe (REINDEX) i odśwież wersję. Same dane są całe.',
    86: '6 kolumn × 2 kierunki = 12. Pętla po enumie i dwóch kierunkach zajmuje kilka linii i sama obejmie nowe pozycje. 36 byłoby potrzebne przy parach kolumn.',
    87: 'Zapytanie pokazuje tabele i kolumny, czyli mapę dla atakującego. Trzymaj je w logu. Nazwa parametru i lista możliwości pomagają klientowi, a niczego tajnego nie mówią.',
    88: 'Liczy się wartość, a nie zapis: w kolumnie DECIMAL(9,2) obie i tak są zapisane jako 20.00. To co innego niż equals w BigDecimal. Kolejny powód, by dodać id.',
    89: 'Tekst porównuje się od lewej, a tam stoi dzień: 01.02.2026 wyjdzie przed 31.12.2025. Użyj typu DATE. Zapis 2026-12-31 sortuje się dobrze nawet jako tekst.',
    90: 'To jedna zmiana w enumie, a towary zostają na liście, tylko na końcu. Cena zero byłaby kłamstwem i stanęłaby na górze przy sortowaniu rosnącym. Zastanów się też nad NOT NULL.',
    91: 'Baza najpierw układa wiersze, a potem oddaje wybrane kolumny. Dlatego kolejność potrafi zdradzić coś, czego odpowiedź nie zawiera. Przy DISTINCT kolumna musi być na liście.',
    92: 'Schemat odrzuci nieznane pole, zanim ruszy twój kod. Nie generuj go jednak automatycznie ze wszystkich kolumn, bo znajdą się w nim także ukryte. Pod spodem nadal powstaje SQL.',
    93: 'Baza musi znać tabelę, żeby ułożyć plan, więc FROM ? to błąd składni. Podobnie ASC/DESC, nazwy schematów i słowa kluczowe. LIMIT zwykle przyjmuje parametr.',
    94: 'Trzy linie, wszystko widać i nie ma czego wstrzyknąć. Nie buduj ogólnego rozwiązania, jeśli są tylko trzy możliwości. Enum przyda się, gdy dojdą kolumny i kierunki.',
    95: 'Klient musi wiedzieć, po czym i w którą stronę jest lista. Osoba z czytnikiem ekranu strzałki nie zobaczy, dlatego jest aria-sort. Nazwa kolumny z bazy nic jej nie powie.',
    96: 'Jedna ocena mówi mało, a 900 bardzo dużo. Średnia ważona ściąga towary z małą liczbą ocen w stronę średniej sklepu. Wzór zapisz w kodzie pod jedną pozycją listy.',
    97: 'Równość idzie pierwsza, a potem kolumny sortowania, więc wiersze jednej kategorii leżą już ułożone i baza czyta tylko potrzebne. Przy (cena, kategoria) przeglądałaby też obce.',
    98: 'Prześledź wartość do źródła. Bezpieczna jest tylko stała z kodu: enum, switch albo mapa. Zmienna o nazwie safeColumn niczego nie dowodzi, bo ktoś mógł pominąć sprawdzenie.',
    99: 'Parametr dla danych, lista dla nazw i słów kluczowych. Lista dozwolonych cen nie ma sensu, bo cen jest nieskończenie wiele, a nazwy kolumny przez ? baza nie przyjmie jako nazwy.',
    100: 'Lista chroni przed atakiem i wyciekiem, a id przed skakaniem wierszy. Samo SELECT też potrafi zaszkodzić, bo kolejność zdradza ukryte wartości, a PreparedStatement tu nie wystarczy.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć niespodzianek sortowania', t: 'Tabela ma cztery towary. Każde zapytanie wygląda rozsądnie, a wynik zaskakuje.\n\n1. **`ORDER BY ?`.** Podajemy tekst `cena`. H2 próbuje zrobić z niego numer kolumny i zgłasza błąd 22018. Inne bazy potrafią w tym miejscu po cichu nie posortować nic.\n2. **Liczby zapisane jako tekst.** Teksty porównuje się znak po znaku, więc `10` jest przed `9`. Pomaga `CAST` albo właściwy typ kolumny.\n3. **Polskie litery.** Zwykłe porównanie patrzy na numery znaków, a `Ł` ma większy numer niż `Z`. `Collator` w Javie zna polski alfabet. W bazie ustawia to `COLLATE`.\n4. **Puste ceny.** H2 daje `NULL` na początku, a PostgreSQL na końcu. Napisz `NULLS LAST`, a wynik będzie wszędzie taki sam.\n5. **`DESC` działa na jedną kolumnę.** W `kategoria, cena DESC` kategorie nadal idą rosnąco.\n\nŻadna z tych rzeczy poza pierwszą nie jest błędem bazy. Nikt nie dostanie wyjątku, tylko dziwną listę.', k: String.raw`import java.sql.*;
import java.text.Collator;

static List<String> lista(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
        List<String> all = new ArrayList<>();
        while (r.next()) all.add(r.getString(1));
        return all;
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:sort"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20), kategoria VARCHAR(10), cena INT, rozmiar VARCHAR(5))");
    s.execute("""
            INSERT INTO towary VALUES
                (1, 'zegar', 'dom', 80, '9'),
                (2, 'łyżka', 'kuchnia', 5, '10'),
                (3, 'lampa', 'dom', NULL, '100'),
                (4, 'miska', 'kuchnia', 30, '20')""");

    try (PreparedStatement p = c.prepareStatement("SELECT nazwa FROM towary ORDER BY ?")) {
        p.setString(1, "cena");
        p.executeQuery();
    } catch (SQLException e) {
        System.out.println("ORDER BY ?: kod " + e.getSQLState());
    }
    System.out.println("rozmiar jako tekst: " + lista(c, "SELECT rozmiar FROM towary ORDER BY rozmiar"));
    System.out.println("rozmiar jako liczba: " + lista(c, "SELECT rozmiar FROM towary ORDER BY CAST(rozmiar AS INT)"));

    List<String> nazwy = new ArrayList<>(lista(c, "SELECT nazwa FROM towary ORDER BY nazwa"));
    System.out.println("nazwy z bazy: " + nazwy);
    nazwy.sort(Collator.getInstance(Locale.of("pl", "PL")));
    System.out.println("po polsku: " + nazwy);

    System.out.println("cena rosnąco: " + lista(c, "SELECT nazwa FROM towary ORDER BY cena, id"));
    System.out.println("NULLS LAST: " + lista(c, "SELECT nazwa FROM towary ORDER BY cena NULLS LAST, id"));
    System.out.println("kategoria, cena DESC: " + lista(c, "SELECT kategoria || ' ' || COALESCE(cena, 0) FROM towary ORDER BY kategoria, cena DESC NULLS LAST, id"));
}
// ORDER BY ?: kod 22018
// rozmiar jako tekst: [10, 100, 20, 9]
// rozmiar jako liczba: [9, 10, 20, 100]
// nazwy z bazy: [lampa, miska, zegar, łyżka]
// po polsku: [lampa, łyżka, miska, zegar]
// cena rosnąco: [lampa, łyżka, miska, zegar]
// NULLS LAST: [łyżka, miska, zegar, lampa]
// kategoria, cena DESC: [dom 80, dom 0, kuchnia 30, kuchnia 5]`,
    grafika: { plik: 'dziwna-kolejnosc', svg: ['tabele', { title: 'Skąd ta dziwna kolejność', alt: 'Tabela pięciu niespodzianek sortowania. Liczby jako tekst ustawiają 10 przed 9, litera ł trafia za z, puste wartości raz są na początku, raz na końcu, remisy zmieniają kolejność, a DESC dotyczy tylko jednej kolumny. Przy każdej podana jest naprawa.', note: 'Baza nie zgłosi żadnej z tych rzeczy jako błędu.', tables: [{ name: 'Objaw i naprawa', cols: ['co widzisz', 'przyczyna', 'naprawa'], rows: [['10 przed 9', 'liczba jako tekst', 'typ INT albo CAST'], ['łyżka po zegarze', 'numery znaków', 'COLLATE, Collator'], ['puste na początku', 'zwyczaj bazy', 'NULLS LAST'], ['lista skacze', 'remisy', 'id na końcu'], ['malejąca tylko cena', 'DESC przy jednej', 'DESC przy każdej']], cell: { '0,0': 'no', '1,0': 'no', '2,0': 'no', '3,0': 'no', '4,0': 'no', '0,2': 'ok', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok', '4,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: sortowanie z adresu', t: 'Adres ma `?sort=-cena,nazwa`. Minus znaczy „malejąco”. Program zamienia ten tekst na bezpieczny kawałek SQL, a na końcu sprawdzamy, co by się stało bez listy.\n\n1. **Porządki przed sprawdzeniem.** `strip()` i porównanie bez wielkości liter. Dzięki temu ` -Cena ` działa.\n2. **Enum jest listą.** `MARZA` istnieje, ale tylko dla pracownika. Klient dostaje taką samą odmowę jak przy nieznanej nazwie.\n3. **Kilka kolumn.** Ta sama kolumna podana dwa razy to pomyłka, więc ją zgłaszamy. Liczbę kolumn też ograniczamy.\n4. **`id` dopisujemy zawsze.** Kubek i talerz kosztują tyle samo, a kolejność jest stała.\n5. **Klik w nagłówek.** Pierwszy sortuje rosnąco, drugi malejąco. `next` liczy, co wpisać w link.\n6. **Atak na złą wersję.** Program zgaduje kod rabatowy po jednej literze. Nie widzi go ani razu, patrzy tylko, czy lista się odwróciła. Dobra wersja odrzuca ten sam tekst przed bazą.', k: String.raw`import java.sql.*;

enum SortKey {
    NAZWA("nazwa", false), CENA("cena", false), MARZA("marza", true);
    final String column;
    final boolean staffOnly;
    SortKey(String column, boolean staffOnly) { this.column = column; this.staffOnly = staffOnly; }
}

record Order(SortKey key, boolean descending) {
    String sql() { return key.column + (descending ? " DESC" : " ASC") + " NULLS LAST"; }

    static List<Order> parse(String text, boolean staff) {
        if (text == null || text.isBlank()) return List.of();                 // brak parametru: samo id
        List<Order> orders = new ArrayList<>();
        for (String part : text.split(",")) {
            String name = part.strip();
            boolean descending = name.startsWith("-");
            if (descending) name = name.substring(1);
            orders.add(new Order(find(name, staff), descending));
        }
        if (orders.size() > 3) throw new IllegalArgumentException("najwyżej 3 kolumny");
        if (orders.stream().map(Order::key).distinct().count() < orders.size()) throw new IllegalArgumentException("kolumna podana dwa razy");
        return orders;
    }
    private static SortKey find(String name, boolean staff) {
        List<SortKey> allowed = Arrays.stream(SortKey.values()).filter(k -> staff || !k.staffOnly).toList();
        return allowed.stream().filter(k -> k.name().equalsIgnoreCase(name)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("sortuj po: " + allowed));
    }
    static String orderBy(List<Order> orders) {
        return " ORDER BY " + orders.stream().map(o -> o.sql() + ", ").collect(Collectors.joining()) + "id";
    }
    static String next(SortKey clicked, List<Order> now) {                    // co wpisać w link nagłówka
        boolean ascendingNow = now.size() == 1 && now.getFirst().equals(new Order(clicked, false));
        return (ascendingNow ? "-" : "") + clicked.name().toLowerCase(Locale.ROOT);
    }
}

static List<String> names(Connection c, String orderBy) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT nazwa FROM towary" + orderBy)) {
        List<String> all = new ArrayList<>();
        while (r.next()) all.add(r.getString(1));
        return all;
    }
}
static void pokaz(Connection c, String sort, boolean staff) throws SQLException {
    try {
        System.out.println("[" + sort + "] " + names(c, Order.orderBy(Order.parse(sort, staff))));
    } catch (IllegalArgumentException e) {
        System.out.println("[" + sort + "] 400 " + e.getMessage());
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:adres"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE towary (id INT PRIMARY KEY, nazwa VARCHAR(20), cena INT, marza INT)");
    s.execute("INSERT INTO towary VALUES (1, 'talerz', 20, 3), (2, 'kubek', 20, 9), (3, 'lampa', 90, 5)");
    s.execute("CREATE TABLE rabaty (kod VARCHAR(10))");
    s.execute("INSERT INTO rabaty VALUES ('kot')");

    pokaz(c, null, false);
    pokaz(c, " -Cena ", false);
    pokaz(c, "-cena,nazwa", false);
    pokaz(c, "marza", false);
    pokaz(c, "-marza", true);
    pokaz(c, "cena,-cena", false);

    List<Order> teraz = Order.parse("cena", false);
    System.out.println("link przy cenie: " + Order.next(SortKey.CENA, teraz) + ", przy nazwie: " + Order.next(SortKey.NAZWA, teraz));

    String znane = "";
    int pytania = 0;
    boolean trafione = true;
    String atak = "";
    while (trafione) {                                                         // zła wersja: tekst klienta w SQL
        trafione = false;
        for (char z = 'a'; z <= 'z' && !trafione; z++) {
            atak = "CASE WHEN (SELECT kod FROM rabaty) LIKE '" + znane + z + "%' THEN id ELSE -id END";
            pytania++;
            if (names(c, " ORDER BY " + atak).getFirst().equals("talerz")) { znane += z; trafione = true; }
        }
    }
    System.out.println("odgadnięty kod: " + znane + ", pytań " + pytania);
    try {
        Order.parse(atak, false);
    } catch (IllegalArgumentException e) {
        System.out.println("dobra wersja: 400 " + e.getMessage());
    }
}
// [null] [talerz, kubek, lampa]
// [ -Cena ] [lampa, talerz, kubek]
// [-cena,nazwa] [lampa, kubek, talerz]
// [marza] 400 sortuj po: [NAZWA, CENA]
// [-marza] [kubek, lampa, talerz]
// [cena,-cena] 400 kolumna podana dwa razy
// link przy cenie: -cena, przy nazwie: nazwa
// odgadnięty kod: kot, pytań 72
// dobra wersja: 400 sortuj po: [NAZWA, CENA]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Lista nie reaguje na kliknięcie.** `ORDER BY ?` sortuje po stałym napisie.\n- **Ta sama strona za każdym razem wygląda inaczej.** Są remisy, a na końcu brakuje `id`.\n- **`10` stoi przed `9`.** Kolumna jest tekstem, a nie liczbą.\n- **„Łódź” jest po „Zamościu”.** Baza porównuje numery znaków, a nie polski alfabet.\n- **Na H2 puste są na górze, na serwerze na dole.** Każda baza ma inny zwyczaj. Dopisz `NULLS LAST`.\n- **Błąd 500 przy `?sort=`.** Pusty tekst trafił do szukania w enumie.\n- **Błąd „ambiguous column”.** Po złączeniu dwie tabele mają `nazwa`. W enumie wpisz `t.nazwa`.\n- **Ktoś zna marżę, choć jej nie pokazujesz.** Wolno mu po niej sortować.' },
];
