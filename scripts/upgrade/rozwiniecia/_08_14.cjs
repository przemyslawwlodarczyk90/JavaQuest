// 08/14 złączenia: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Zamówienie pamięta tylko numer klienta: 1. Na fakturze ma być „Ala”, a imię leży w innej tabeli. Trzeba je połączyć.\n\nPo tej lekcji będziesz umieć:\n\n- złączyć dwie i więcej tabel w pary wierszy,\n- zachować na liście tych, którzy nie mają pary,\n- wybrać miejsce warunku: `ON` czy `WHERE`,\n- zauważyć, że wynik nagle urósł, i powiedzieć dlaczego.' },
    2: { t: '`JOIN` zestawia wiersze dwóch tabel, a warunek po `ON` mówi, które do siebie pasują. Zwykle porównuje klucz obcy z kluczem głównym. Każda pasująca para daje jeden wiersz wyniku. Jeśli Ala ma dwa zamówienia, powstaną dwie pary i jej imię pojawi się dwa razy. To nie błąd: wiersz wyniku opisuje teraz parę, a nie klienta.' },
    3: { t: 'Masz listę gości i listę prezentów z numerem gościa. `JOIN`: kto co przyniósł. `LEFT JOIN`: wszyscy goście, a przy tych bez prezentu puste miejsce. Bez warunku każdy prezent zapisano by każdemu gościowi. Gość z dwoma prezentami zajmie dwie linie i gdy policzysz linie, wyjdzie za dużo gości.' },
    4: { t: 'Olek nie ma zamówień, a zamówienie 13 nie ma klienta. Rodzaje złączeń różnią się tylko tym, co zrobią z tą dwójką. Pary Ali i Ewy wyglądają w każdym tak samo:' },
    5: { t: '`JOIN` i `INNER JOIN` to to samo. Krótkie nazwy `k` i `z` mówią, skąd jest kolumna, a przy dwóch kolumnach `id` są konieczne. Przy czterech tabelach potrzebujesz trzech złączeń, każdego z własnym warunkiem. Czytaj je po kolei, jak drogę od zamówienia do nazwy produktu:' },
    6: { t: 'Klient bez zamówień zostaje, a kolumny zamówienia mają `NULL`. Na tym opiera się drugie zapytanie: puste `z.nr` po złączeniu znaczy „nie było pary”. Sprawdzaj zawsze klucz główny, bo zwykła kolumna może być pusta z innego powodu:' },
    7: { t: 'Przy `LEFT JOIN` miejsce warunku zmienia wynik. `ON` decyduje, co dołączyć, i nie usuwa nikogo z lewej tabeli. `WHERE` działa później, na gotowych wierszach. Klient bez zamówień ma tam pustą kwotę, więc każdy zwykły warunek na zamówieniu go wyrzuci:' },
    8: { t: 'Tabelę można złączyć z nią samą, wystarczą dwie krótkie nazwy. `CROSS JOIN` łączy każdy wiersz z każdym i nie ma warunku. `FULL JOIN` nie działa w H2 ani MySQL, więc składasz go z dwóch części: wszyscy klienci, a potem zamówienia, które nie znalazły klienta:' },
    11: { t: 'Pierwszy fragment zwraca za dużo, bo zabrakło warunku. Przy trzech klientach wygląda to jak drobiazg, przy tysiącach wynik ma miliony wierszy. Drugi pyta bazę za często: raz o listę i jeszcze raz przy każdym zamówieniu:' },
    12: { t: 'Warunek zawsze zapisuj po `ON`, a wynik odczytaj raz. Jest tu `LEFT JOIN`, bo zamówienie ma zostać na liście także wtedy, gdy klient usunął konto. Puste imię zamieniasz wtedy na zrozumiały napis:' },
    15: { t: 'Zacznij od tabeli, której wiersze muszą zostać. Dołączaj kolejne, zawsze z warunkiem po `ON`, i po każdej sprawdź liczbę wierszy. Urosła? Do jednego wiersza pasuje kilka. Zmalała? Ktoś nie ma pary. Te dwa pytania wyjaśniają prawie każdy dziwny wynik. Warunek na dołączonej tabeli przy `LEFT JOIN` trzymaj w `ON`.' },
  },
  o: {
    29: { B: 'Kolejność klientów na liście' },
    32: { A: 'Baza pominęła wiersze bez indeksu' },
    41: { B: 'Złączenie po skrócie hasła' },
    44: { A: 'Restart bazy', C: 'Dodanie kolumn do wyniku' },
    45: { D: 'Baza porówna tylko pierwszy znak' },
    63: { D: 'Tyle, ile jest kluczy głównych' },
    75: { D: 'Z sesji zalogowanego pracownika' },
    76: { C: 'Tak, gdy klient ma kilka zamówień' },
    82: { A: 'Z wierszy zapisanych w pamięci bazy' },
    85: { A: 'Zostawić dla pewności' },
    89: { A: 'Zbyt mała pula połączeń', D: 'Brak ORDER BY i LIMIT' },
    96: { C: 'Złego typu kolumny z imieniem' },
  },
  w: {
    1: 'Klient bez zamówień i zamówienie bez klienta odpadają, i to bez ostrzeżenia. JOIN i INNER JOIN to dokładnie to samo. Wszystkie wiersze z lewej zachowuje dopiero LEFT JOIN.',
    2: 'Lewa to ta po FROM. Gdy brakuje pary, kolumny z prawej mają NULL. Zostają więc i wiersze z parą, i bez niej, a przy kilku parach lewy wiersz się powtarza.',
    3: 'Jest odbiciem LEFT JOIN: zostaje wszystko z tabeli dopisanej po JOIN. Większość osób zamienia tabele miejscami i pisze LEFT JOIN, bo łatwiej czytać od tej najważniejszej.',
    4: 'Pary łączy, a wiersze bez pary z obu stron uzupełnia pustymi polami. Przydaje się do porównania dwóch zbiorów, np. spisu z systemem. Każdy z każdym to CROSS JOIN.',
    5: 'Zapytanie skończy się błędem składni, więc w testach na H2 potrzebny jest zamiennik. MySQL też go nie ma. PostgreSQL, Oracle i SQL Server mają. USING ani transakcja tu nie pomogą.',
    6: 'Pierwsza część daje wszystko z lewej, a druga dokłada wiersze z prawej, które nie mają pary. Zwykły JOIN gubi samotnych z obu stron, a CROSS JOIN tworzy pary, których nie ma.',
    7: 'Para Ala–10 jest i w LEFT, i w RIGHT, więc UNION ALL pokazałby ją dwa razy. Uwaga: UNION usunie też prawdziwe powtórki. Bezpieczniej: UNION ALL i w drugiej części tylko wiersze bez pary.',
    8: 'Nie ma warunku ON, więc nikt nie sprawdza, czy wiersze pasują. Przydaje się np. do wszystkich par rozmiar i kolor. Przypadkowy, z zapomnianego warunku, potrafi zatrzymać bazę.',
    9: 'Każdy z trzech rozmiarów spotyka się z każdym z czterech kolorów: 3 × 4. Liczby się mnożą, a nie dodają. Dlatego 1000 klientów i 1000 zamówień to już milion wierszy.',
    10: 'Np. pracownik i jego szef są w jednej tabeli. Potrzebne są dwie krótkie nazwy, żeby odróżnić obie role. Baza traktuje je jak dwie osobne tabele o tych samych danych.',
    11: 'Ala ma dwa zamówienia, więc dwie pary. Olek nie ma żadnego, a zamówienie 13 ma pusty numer klienta, więc oboje odpadają. Zwykły JOIN nie zostawia po nich śladu.',
    12: 'Olek zostaje mimo braku zamówień, a numer jest pusty. Ala nadal ma dwa wiersze, bo LEFT nie ogranicza liczby par. Zamówienie 13 stoi po prawej, więc odpada.',
    13: 'Pusty numer zamówienia po LEFT JOIN znaczy: nie było pary. Ala i Ewa mają wypełnione numery, więc WHERE je usuwa. To jeden z dwóch dobrych sposobów na „kto nie ma”, obok NOT EXISTS.',
    14: 'ON decyduje tylko, co dołączyć, więc wszyscy klienci zostają. Zamówienie Ewy za 20 nie spełnia warunku, dlatego ma ona puste pole, choć coś kupiła. Ala dostaje jedno, za 50.',
    15: 'WHERE działa po złączeniu, na gotowych wierszach. Pusta kwota Olka nie spełnia >= 40, więc Olek znika, a Ewa odpada z kwotą 20. LEFT JOIN zmienił się tu w zwykły JOIN.',
    16: 'Przecinek bez WHERE to CROSS JOIN: 3 klientów razy 4 zamówienia. Ala dostaje też cudze zamówienia. Baza nie ostrzega, bo takie zapytanie jest poprawne.',
    17: 'Każdy wiersz łączy pracownika z osobą, której id ma w szef_id. Ola ma tam pustkę, a zwykły JOIN gubi wiersze bez pary. Z LEFT JOIN zobaczysz też „Ola NULL”.',
    18: 'Jan i Iga mają tego samego szefa, Olę. Warunek a.id < b.id usuwa pary z samym sobą i powtórki w odwrotnej kolejności. Puste szef_id Oli nie pasuje do niczego.',
    19: 'Pasuje tylko A. NULL nie równa się niczemu, nawet drugiemu NULL, bo nie wiadomo, czy to ten sam kod. Gdy puste mają się spotkać, użyj IS NOT DISTINCT FROM.',
    20: 'Każde zamówienie łączy się z każdym adresem: 2 × 3. Baza nie widzi między nimi związku, bo oba łączą się tylko z klientem. Sumy z takiego wyniku będą zawyżone.',
    21: 'Klient ma swoje id, a zamówienie swoje, i to różne liczby. Baza nie zgaduje, nawet gdy obie wartości byłyby równe. Napisz k.id albo z.id i zawsze dopisuj skrót.',
    22: 'Go przeszło przez LEFT JOIN z pustym numerem studenta, ale następny JOIN nie znalazł mu pary i je wyrzucił. Gdy raz zaczniesz od LEFT, następne tabele za nią też dołączaj przez LEFT.',
    23: 'Zamówienia są z prawej, więc zostają wszystkie, także 13 bez klienta. Olek jest teraz po stronie, która może odpaść, i znika. To samo da zamowienia z LEFT JOIN klienci k.',
    24: 'W ON może stać też przedział. 30 kwietnia mieści się tylko w pierwszym: jest przed 1 maja. Koniec zapisany „bez tego dnia” sprawia, że każda data trafia dokładnie w jedną cenę.',
    25: 'EXISTS nie powiela Ali, choć ma dwa zamówienia, bo pyta tylko „czy jest choć jedno?”. JOIN pokazałby ją dwa razy. Olek nie ma żadnego, więc odpada.',
    26: 'Zaczynasz od tabeli, której wiersze muszą zostać. Zwykły JOIN zgubi tych bez zamówień. Do liczenia weź COUNT(z.nr), bo COUNT(*) pokaże im 1 zamiast 0.',
    27: 'Zwykle porównuje klucz obcy z kluczem głównym, np. z.klient_id = k.id. Kolumny wybiera SELECT, a kolejność ORDER BY. W ON może stać kilka warunków połączonych przez AND.',
    28: 'Zostają tylko pary, więc nie ma znaczenia, kiedy odpadną pozostałe, a baza i tak wybiera kolejność sama. Różnica pojawia się przy LEFT JOIN. Dla czytelności: łączenie w ON, filtr w WHERE.',
    29: 'Mają pustą datę, a NULL nie spełnia warunku. Lista wygląda dobrze, tylko jest krótsza, więc łatwo to przeoczyć. Przenieś warunek do ON, wtedy zostaną z pustym zamówieniem.',
    30: 'Szuka wierszy bez pary, czyli tego, co zwykły JOIN by zgubił. Pozostałe usuwają puste zamówienia, także <>, bo „nie wiadomo” nie przechodzi. LEFT staje się wtedy zbędny.',
    31: 'Jeden klient i trzy zamówienia to trzy wiersze. Dla listy pozycji to dobrze, dla sumy zamówień źle. LEFT i zwykły JOIN powielają tak samo, więc zmiana rodzaju tu nie pomoże.',
    32: 'Zwykły JOIN je odrzuca bez żadnego ostrzeżenia. Jeśli mają zostać, użyj LEFT JOIN. Danych w tabelach nikt nie usunął, a brak indeksu zmienia czas, a nie wynik.',
    33: 'Klient_id wskazuje klucz główny, a ten się nie powtarza, więc zamówienie dostaje najwyżej jeden wiersz. W drugą stronę, od klienta do zamówień, powielenie jest normalne.',
    34: 'Może chodziło o EXISTS albo brakuje części warunku ON. Lista po DISTINCT wygląda dobrze, ale SUM w tym samym zapytaniu nadal liczy powielone wiersze. Znajdź więc, które złączenie mnoży.',
    35: 'Pasują wiersze zgodne tylko w połowie klucza, np. uczeń nr 1 z każdej klasy. Składnia jest poprawna, więc błędu nie będzie. Dopisz drugą kolumnę przez AND.',
    36: '100 zamówień to 101 zapytań, a każde musi przejść przez sieć. Na pięciu testowych nikt tego nie zauważy. Jeden JOIN albo jedno zapytanie z IN załatwia sprawę.',
    37: 'Jedno zapytanie pobiera oba obiekty. EAGER często tylko ukrywa dodatkowe zapytania i pobiera dane także tam, gdzie nikt ich nie chce. Sprawdź w logu SQL, ile zapytań naprawdę wyszło.',
    38: '10 zamówień i 5 adresów to 50 wierszy na klienta, a Hibernate musi je z powrotem rozplątać. Przy dwóch listach typu List dostaniesz MultipleBagFetchException. Pobierz je osobnymi zapytaniami.',
    39: 'LIMIT dotyczyłby wierszy, a nie zamówień, więc Hibernate woli wziąć wszystko i ostrzec w logu. Przy dużej tabeli kończy się pamięć. Najpierw pobierz stronę id, potem dane.',
    40: 'Baza szuka zamówień po numerze klienta, a bez indeksu czyta je wszystkie. Klucz główny ma indeks od razu. Klucz obcy w PostgreSQL i Oracle już nie, więc dodaj go sam.',
    41: 'Czyta obie tabele raz, więc świetnie działa przy dużych i warunku ze znakiem =. Przedziału tak nie sprawdzi. „Hash” to tu tablica jak w HashMap, a nie szyfrowanie.',
    42: 'Działa jak pętla w pętli. Świetny dla kilku wierszy i indeksu, a dla dużych tabel bez indeksu bardzo wolny. Gdy widzisz go w planie przy milionach wierszy, szukaj braku indeksu.',
    43: 'Potrzebuje do tego świeżych statystyk, czyli wiedzy, ile wierszy ma każda tabela. Ustawianie „od najmniejszej” to rada sprzed lat. Przy LEFT JOIN kolejność ma znaczenie dla wyniku.',
    44: 'Baza wybiera sposób łączenia na podstawie prognozy, a dla jednego wiersza bierze pętlę, która przy 500 000 trwa wieki. ANALYZE liczy statystyki od nowa. Zmiana zapisu JOIN nic nie da.',
    45: 'Baza musi przerobić każdą wartość, a w indeksie leżą oryginalne. Wystarczy jeden tekst „brak” i zapytanie się wywróci. Klucz obcy powinien mieć ten sam typ co główny.',
    46: 'Łączy po wszystkich wspólnych nazwach. Wystarczy dodać „utworzono” do obu tabel i pary znikną, bez błędu i bez zmiany zapytania. Warunek po ON nie ma tej wady.',
    47: 'To skrót od ON a.klient_id = b.klient_id, a w wyniku ta kolumna jest tylko raz. Działa, gdy nazwy są takie same. Przy id i klient_id potrzebujesz zwykłego ON.',
    48: 'Przy sześciu warunkach w WHERE nie widać, że brakuje tego łączącego, a baza policzy wtedy każdy z każdym. Szybkość jest ta sama. Nie zapisze też LEFT JOIN w standardowy sposób.',
    49: 'Pytasz „czy jest?”, więc nikt się nie powtórzy, a baza skończy na pierwszym trafieniu. JOIN pokaże klienta tyle razy, ile ma takich zamówień. IS NULL szuka odwrotnie: tych bez.',
    50: 'Nie ma pary, więc zwykły JOIN odrzuca wiersz i obrót na liście się nie zgadza. Użyj LEFT JOIN i pokaż „konto usunięte”. Napis NULL też by się nie pojawił, bo nie ma całego wiersza.',
    51: 'Każdy poziom to osobne dołączenie z inną krótką nazwą: p, s, ss. Użyj LEFT JOIN, bo prezes nie ma szefa. Przy nieznanej liczbie poziomów przydaje się WITH RECURSIVE.',
    52: 'Zapytanie samo dołącza następny poziom, aż zabraknie dzieci. Dziesięć JOIN urwie się na jedenastym poziomie. DISTINCT usuwa powtórki, ale nie schodzi głębiej.',
    53: 'Jan prowadzi do Oli, Ola do Jana i tak w kółko, bo baza zawsze znajdzie następnego. Dodaj limit poziomu albo zapamiętuj ścieżkę. PostgreSQL 14+ ma na to CYCLE.',
    54: 'Potrzebujesz każdej pary, także tej, której nikt jeszcze nie wziął. Potem LEFT JOIN dyżurów pokaże, co jest nieobsadzone. Zaczynając od dyżurów, pustych zmian byś nie zobaczył.',
    55: 'Każdy mieszka w tym samym mieście co on sam, więc bez warunku byłaby para Ala–Ala. Z a.id <> b.id każda para byłaby dwa razy: Ala–Ewa i Ewa–Ala. Numer nie mówi nic o wieku.',
    56: 'Jedna strona to kalosze, druga to pozostałe produkty tego samego zamówienia. Dopisz warunek, by produkt nie łączył się sam z sobą, i policz powtórzenia. Tak powstaje „inni kupili też”.',
    57: 'ROW_NUMBER daje jedynkę najnowszemu, a warunek w ON zostawia także klientów bez zamówień. LIMIT 1 obciąłby cały wynik. W PostgreSQL może to być też LEFT JOIN LATERAL … LIMIT 1.',
    58: 'Zwykłe podzapytanie w FROM nie widzi sąsiadów. Z LATERAL liczy się osobno dla każdego klienta, np. „trzy ostatnie zamówienia”. SQL Server ma do tego APPLY.',
    59: 'Oba przypadki dają tę samą pustkę. Do sprawdzania pary używaj klucza głównego: k.id IS NULL, bo on w prawdziwym wierszu nigdy nie jest pusty.',
    60: 'Bez pary znaczy: produkt doszedł albo zniknął. IS DISTINCT FROM wychwyci oba przypadki razem ze zmianą ceny, także gdy jedna strona jest pusta. Zgodnych par nie trzeba oglądać.',
    61: '„Ala@x.pl” i „ala@x.pl ” to dla bazy różne teksty, więc nie ma ani jednej pary. Oczyść oba adresy tak samo, np. LOWER(TRIM(…)). Indeks i kolejność tabel nie zmieniają wyniku.',
    62: 'Jan Kowalski dostanie zamówienia innego Jana Kowalskiego, a to już wyciek danych. Łącz po numerze lub innym pewnym kluczu. Teksty łączyć można, tylko trzeba wiedzieć, co znaczą.',
    63: 'Każda dołączana tabela potrzebuje swojego, a pierwsza stoi po FROM. Brak jednego mnoży wiersze. Przy kluczu z dwóch kolumn warunków będzie więcej, stąd „co najmniej”.',
    64: 'Często kilka zostało po starych kolumnach. Resztę buduj po jednej i patrz na liczbę wierszy. DISTINCT ukryje błąd, a 12 zapytań w pętli zamieni jeden kłopot w drugi.',
    65: 'Czytelnik nie wie, czy zamówienie bez klienta jest możliwe, czy to przyzwyczajenie. Baza nie może też dowolnie zmieniać kolejności. Użyj JOIN, gdy para jest pewna, np. klucz obcy z NOT NULL.',
    66: 'JOIN z produktami da nazwę, ale cenę trzeba zapisać w chwili zakupu. Inaczej po podwyżce stara faktura pokaże kwotę, której klient nie zapłacił. Te dwie ceny to dwa różne fakty.',
    67: 'Sterownik szuka po nazwie i kończy na pierwszej, więc wstawisz id klienta tam, gdzie miało być id zamówienia. Błędu nie ma. Nadaj nazwy: k.id AS klient_id, z.id AS zamowienie_id.',
    68: 'getInt zwróciłby 0 i powstałoby zamówienie numer 0. Użyj getObject("nr", Integer.class) i sprawdź null. Klient ma wtedy dostać pustą listę, a nie zniknąć.',
    69: 'computeIfAbsent tworzy klienta raz, a potem dopisujesz zamówienia do jego listy. LinkedHashMap zachowa kolejność z bazy. Ostatni wiersz miałby tylko jedno zamówienie.',
    70: 'Do klienta pasuje wtedy najwyżej jeden wiersz z każdej strony, więc nic się nie pomnoży. Dwa JOIN dają iloczyn. SUM(DISTINCT) zgubi równe kwoty, a dzielenie zawiedzie przy zerze.',
    71: 'Numer jest niepowtarzalny, a kwota nie: dwa zamówienia po 100 zł policzą się raz. DISTINCT z SUM działa, tylko odpowiada na inne pytanie. Zwiń tabele przed złączeniem.',
    72: 'Podzapytanie wybiera numery klientów, a DELETE dotyczy jednej tabeli, więc zadziała wszędzie. PostgreSQL ma USING, a MySQL DELETE z JOIN. Najpierw sprawdź to samo przez SELECT.',
    73: 'SELECT niczego nie zmieni, a pokaże, co się stanie. Jeśli jakiś wiersz występuje dwa razy, nowa wartość będzie przypadkowa, bo pasują do niego dwie. Popraw wtedy warunek w ON.',
    74: 'Jeden serwer nie widzi tabel drugiego, więc zwykły JOIN odpada. Pobierz mniejszą część, zbierz id i dopytaj drugą bazę. PostgreSQL ma też foreign tables, ale bywają wolne.',
    75: 'Zbierasz id z listy, pytasz raz o wszystkich i łączysz przez mapę. Pytanie o każdego klienta osobno to znowu N+1, tylko przez sieć. Zapisana kopia imienia jest szybsza, ale może być stara.',
    76: 'Klucz obcy pilnuje, że wskazany klient jest, a NOT NULL, że numer jest wpisany. Zwykły JOIN jest wtedy bezpieczny i jasny. Brak indeksu wpływa tylko na czas.',
    77: 'Klucz obcy pilnuje danych przy zapisie, a JOIN tylko porównuje kolumny przy odczycie. Złączyć można po dowolnych, nawet po dacie. Bez klucza trafisz jednak na wiersze bez pary.',
    78: 'Stawek dla jednego kraju jest w historii kilka i bez daty dostaniesz wszystkie, więc faktura się powieli. Równość dat trafi tylko w dzień zmiany. Przedział wskazuje dokładnie jedną.',
    79: 'Oba przedziały zawierają ten dzień, więc obie ceny pasują i zamówienie się powtarza. JOIN nie wybiera „nowszego”. Zapisuj koniec jako dzień „bez niego” i pilnuj granic.',
    80: 'Chcesz usunąć klientów z innych krajów, a usuwa tylko WHERE. W ON zostaliby na liście, tylko bez zamówień. Zasada: warunek na lewej tabeli do WHERE, na prawej do ON.',
    81: 'ON nigdy nie usuwa wierszy z lewej tabeli. Warunek o kraju jest dla niego fałszem, więc żadne zamówienie nie pasuje, a klient zostaje pusty. Wygląda, jakby nic nie kupił, choć kupował.',
    82: 'LEFT JOIN gwarantuje co najmniej jeden wiersz na klienta, a nie dokładnie jeden. Klienci bez zamówień dodają tylko po jednym. Policz COUNT(DISTINCT k.id), a zobaczysz 200.',
    83: 'Cztery przypadki pokazują zgubione i powielone wiersze. Klient z jednym zamówieniem przejdzie w każdej, nawet błędnej wersji. Tysiąca losowych nie sprawdzisz w głowie.',
    84: 'Poprawkę robisz raz, a wszyscy łączą po tym samym. Zwykły widok niczego nie przyspiesza ani nie zapisuje danych drugi raz, bo to tylko zapamiętane zapytanie. Oszczędza powtarzania i pomyłek.',
    85: 'Klucz obcy już pilnuje, że wiersz istnieje, więc złączenie nic nie wnosi. Mniej pracy dla bazy i mniej czytania dla ludzi. Upewnij się tylko, że nie bierzesz z tej tabeli żadnej kolumny.',
    86: 'Stawiasz ją po FROM, a pozostałe tylko dopisują do niej kolumny lub NULL. Wybór wynika z pytania: „lista klientów” zaczyna się od klientów. Liczba kolumn i indeks nie grają roli.',
    87: 'Razem 3 ms zamiast 3 s, więc wygrywa pomiar, a nie zasada. „Jedno zapytanie” dotyczy pętli, w której liczba rośnie z danymi. Kilka małych, stałych zapytań jest w porządku.',
    88: 'JOIN robi wiersz z każdej pary, a klient ma ich tyle, ile zamówień. IN sprawdza obecność na liście, więc zachowuje się jak EXISTS. Klucz główny chroni tabelę, a nie wynik złączenia.',
    89: 'Dziesięć tysięcy razy za dużo to mnożenie: 4000 wierszy razy 10 000 z drugiej tabeli. Sprawdź, czy każda jest połączona i to po właściwej kolumnie. LIMIT tylko by to ukrył.',
    90: 'Kolumna równa się sama sobie zawsze, gdy nie jest pusta, więc warunek przepuszcza wszystko. Składnia jest poprawna i nikt nie ostrzeże. Po każdym złączeniu policz wiersze.',
    91: 'Dodaj przykład: klient bez zamówień jest w LEFT, a w INNER go nie ma. Wspomnij, że w LEFT jego kolumny zamówienia są puste. O szybkości decydują indeksy i liczba wierszy.',
    92: 'Pokaż na warunku z kwotą, jak znika klient bez zamówień: w ON zostaje z pustym polem, w WHERE odpada. To ulubione pytanie, bo od razu widać, kto rozumie kolejność.',
    93: 'Oba zapisy są dobre, a w większości baz równie szybkie. Wspomnij, czemu NOT IN jest ryzykowne przy pustych numerach. Zwykły JOIN odpada, bo takich klientów gubi na wejściu.',
    94: 'NULL = NULL daje „nie wiadomo”, więc pary nie ma. Pozostałe trzy zdania są prawdziwe. Dlatego puste klucze trzeba sprawdzać osobno albo użyć IS NOT DISTINCT FROM.',
    95: 'Zamówienia stoją z lewej, więc zostają wszystkie, a klient dopisuje się, jeśli jest. Zaczynając od klientów, zgubisz zamówienia bez klienta. CROSS JOIN pokaże każde przy każdym.',
    96: 'Nowi jeszcze nic nie kupili, więc nie mają pary i zwykły JOIN ich gubi. Po pierwszym zakupie nagle się pojawiają. Zamień na LEFT JOIN i pokaż im zero zamówień.',
    97: 'To N+1: jedno zapytanie o listę i 50 o klientów. Większa pula ani wątki nie zmniejszą ich liczby, tylko mocniej obciążą bazę. Po poprawce w logu powinno być jedno.',
    98: 'Błąd widać od razu przy złączeniu, które go wprowadziło, bo liczba wierszy skacze. Gdy napiszesz wszystko naraz, masz pięciu podejrzanych. DISTINCT na końcu tylko zatrze ślady.',
    99: 'Najpierw wszystkie pary, potem odejmujesz istniejące. Rozmiary i kolory nie mają wspólnej kolumny, więc zwykłe złączenie nie ma po czym ich dobrać. Zostaje lista braków do zamówienia.',
    100: 'Te dwa nawyki łapią zarówno zgubione, jak i powielone dane. LEFT JOIN nie jest lepszy, tylko odpowiada na inne pytanie. A złączenia w pętli to przepis na N+1.',
  },
};

module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: licz wiersze po każdym złączeniu', t: 'Mamy trzech klientów i cztery zamówienia. Ala ma dwa, Ewa jedno, Olek żadnego, a zamówienie 13 nie ma klienta. Zanim spojrzysz na wynik, spróbuj przewidzieć liczbę wierszy.\n\n1. **`JOIN`**: dwie pary Ali i jedna Ewy. Olek i zamówienie 13 odpadają.\n2. **`LEFT JOIN` od klientów**: te same trzy pary i Olek z pustym miejscem. Cztery.\n3. **`LEFT JOIN` od zamówień**: trzy pary i zamówienie 13. Też cztery, ale kto inny ma puste miejsce.\n4. **`CROSS JOIN`**: 3 razy 4, czyli 12.\n5. **Warunek w `ON`**: zostają wszyscy klienci, tylko dołączonych zamówień jest mniej.\n6. **Ten sam warunek w `WHERE`**: Olek i Ewa znikają. `LEFT` przestał cokolwiek znaczyć.\n\nTakie liczenie to najszybszy sposób na znalezienie błędu w długim zapytaniu.', k: String.raw`import java.sql.*;

static void pokaz(Statement s, String nazwa, String zlaczenie) throws SQLException {
    List<String> wiersze = new ArrayList<>();
    try (ResultSet r = s.executeQuery("SELECT k.imie, z.nr FROM " + zlaczenie + " ORDER BY k.imie, z.nr")) {
        while (r.next()) wiersze.add(r.getString("imie") + " " + r.getString("nr"));
    }
    System.out.println(nazwa + ", " + wiersze.size() + ": " + (wiersze.size() > 5 ? "każdy z każdym" : wiersze));
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:zlaczenia"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20))");
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, kwota INT)");
    s.execute("INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa')");
    s.execute("INSERT INTO zamowienia VALUES (10, 1, 50), (11, 1, 20), (12, 3, 30), (13, NULL, 70)");

    pokaz(s, "JOIN", "klienci k JOIN zamowienia z ON z.klient_id = k.id");
    pokaz(s, "LEFT od klientów", "klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id");
    pokaz(s, "LEFT od zamówień", "zamowienia z LEFT JOIN klienci k ON z.klient_id = k.id");
    pokaz(s, "CROSS JOIN", "klienci k CROSS JOIN zamowienia z");
    pokaz(s, "warunek w ON", "klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id AND z.kwota >= 40");
    pokaz(s, "warunek w WHERE", "klienci k LEFT JOIN zamowienia z ON z.klient_id = k.id WHERE z.kwota >= 40");
}
// JOIN, 3: [Ala 10, Ala 11, Ewa 12]
// LEFT od klientów, 4: [Ala 10, Ala 11, Ewa 12, Olek null]
// LEFT od zamówień, 4: [null 13, Ala 10, Ala 11, Ewa 12]
// CROSS JOIN, 12: każdy z każdym
// warunek w ON, 3: [Ala 10, Ewa null, Olek null]
// warunek w WHERE, 1: [Ala 10]`,
    grafika: { plik: 't-podwojona-suma', svg: ['tabele', { title: 'Skąd podwojona suma', alt: 'Ala ma dwa zamówienia, 50 i 20, oraz dwa adresy. Po złączeniu obu tabel powstają cztery wiersze: zamówienie 10 z adresem domowym i służbowym oraz zamówienie 11 z oboma adresami. Suma kwot wynosi 140 zamiast 70.', note: 'Każde zamówienie policzono tyle razy, ile Ala ma adresów.', tables: [{ name: 'Ala: zamówienia i adresy w jednym zapytaniu', cols: ['zamówienie', 'kwota', 'adres'], rows: [['10', '50', 'dom'], ['10', '50 (drugi raz)', 'praca'], ['11', '20', 'dom'], ['11', '20 (drugi raz)', 'praca'], ['SUM', '140 zamiast 70', '-']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'ok', '3,1': 'no', '4,1': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: raport o klientach', t: 'Kierownik chce listę wszystkich klientów: ile wydali i ile mają adresów. Pierwsza wersja zawyża sumę. Druga jest poprawna.\n\n1. **Zła wersja** dołącza dwie tabele „wiele” naraz. Dwa zamówienia i dwa adresy Ali dają cztery wiersze, więc suma się podwaja. Ewa ma jeden adres i jej wynik jest dobry. Dlatego błąd łatwo przeoczyć.\n2. **`DISTINCT` w sumie nie pomoże.** Dwa różne zamówienia po 50 zł policzyłby jako jedno.\n3. **Dobra wersja** najpierw liczy każdą tabelę osobno, do jednego wiersza na klienta. Dopiero potem łączy. Wtedy nie ma co się powielać.\n4. **`LEFT JOIN`** zostawia Olka, a `COALESCE` zamienia jego brak w zero.\n5. **Kontrola**: suma z raportu ma być równa sumie z samej tabeli zamówień.', k: String.raw`import java.sql.*;

static int pokaz(Statement s, String sql) throws SQLException {
    int razem = 0;
    try (ResultSet r = s.executeQuery(sql)) {
        while (r.next()) {
            System.out.println("  " + r.getString("imie") + ": " + r.getInt("wydane") + " zł, adresy: " + r.getInt("adresy"));
            razem += r.getInt("wydane");
        }
    }
    return razem;
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:raport"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (id INT PRIMARY KEY, imie VARCHAR(20))");
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, klient_id INT, kwota INT)");
    s.execute("CREATE TABLE adresy (klient_id INT, nazwa VARCHAR(20))");
    s.execute("INSERT INTO klienci VALUES (1, 'Ala'), (2, 'Olek'), (3, 'Ewa')");
    s.execute("INSERT INTO zamowienia VALUES (10, 1, 50), (11, 1, 20), (12, 3, 30)");
    s.execute("INSERT INTO adresy VALUES (1, 'dom'), (1, 'praca'), (3, 'dom')");

    System.out.println("zła wersja:");
    int zla = pokaz(s, """
            SELECT k.imie, SUM(z.kwota) AS wydane, COUNT(a.nazwa) AS adresy
            FROM klienci k
            LEFT JOIN zamowienia z ON z.klient_id = k.id
            LEFT JOIN adresy a     ON a.klient_id = k.id
            GROUP BY k.id, k.imie ORDER BY k.imie""");

    System.out.println("dobra wersja:");
    int dobra = pokaz(s, """
            SELECT k.imie, COALESCE(z.suma, 0) AS wydane, COALESCE(a.ile, 0) AS adresy
            FROM klienci k
            LEFT JOIN (SELECT klient_id, SUM(kwota) AS suma FROM zamowienia GROUP BY klient_id) z ON z.klient_id = k.id
            LEFT JOIN (SELECT klient_id, COUNT(*) AS ile FROM adresy GROUP BY klient_id) a        ON a.klient_id = k.id
            ORDER BY k.imie""");
    try (ResultSet r = s.executeQuery("SELECT SUM(kwota) FROM zamowienia")) {
        r.next();
        System.out.println("zła " + zla + ", dobra " + dobra + ", w tabeli " + r.getInt(1));
    }
}
// zła wersja:
//   Ala: 140 zł, adresy: 4
//   Ewa: 30 zł, adresy: 1
//   Olek: 0 zł, adresy: 0
// dobra wersja:
//   Ala: 70 zł, adresy: 2
//   Ewa: 30 zł, adresy: 1
//   Olek: 0 zł, adresy: 0
// zła 170, dobra 100, w tabeli 100` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Wynik ma miliony wierszy.** Brakuje warunku złączenia albo porównujesz kolumnę z nią samą.\n- **Suma jest dwa razy za duża.** Dołączono drugą tabelę „wiele”. Najpierw policz, potem łącz.\n- **Na liście brakuje klientów bez zakupów.** Zwykły `JOIN` albo warunek w `WHERE`.\n- **`COUNT(*)` pokazuje 1 przy kliencie bez zamówień.** Liczy pusty wiersz. Użyj `COUNT(z.nr)`.\n- **`Column "ID" is ambiguous`.** Dwie tabele mają `id`. Dopisz krótką nazwę tabeli.\n- **Przy właściwym kliencie jest cudze zamówienie.** Warunek łączy `z.id = k.id`, a powinien `z.klient_id = k.id`.\n- **Strona robi sto zapytań.** Złączenie zastąpiono pętlą w Javie.' },
];
