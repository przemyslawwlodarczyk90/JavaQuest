// 08/05 NULL: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient nie podał wieku. Ile ma lat? Nie zero i nie „pusty tekst”. Po prostu nie wiemy. SQL ma na to osobny znak: `NULL`. Jest pożyteczny, ale liczy i porównuje się go inaczej niż wszystko inne.\n\nPo tej lekcji będziesz umieć:\n\n- znaleźć i zastąpić brakujące wartości,\n- przewidzieć, które wiersze zgubi `WHERE`,\n- odczytać pustą liczbę w Javie bez udawanego zera,\n- zdecydować, kiedy dać `NOT NULL`.' },
    2: { t: '`NULL` to brak wartości. Nie jest zerem, spacją ani pustym tekstem. Może oznaczać „nie podano”, „jeszcze nie” albo „nie dotyczy”. Baza nie wie, które z nich masz na myśli, więc ustal to w zespole.\n\nBrak zaraża obliczenia: 5 plus „nie wiadomo ile” to dalej „nie wiadomo ile”. Dlatego jedna pusta komórka potrafi wyczyścić cały wynik działania.' },
    3: { t: 'Masz dwie zaklejone koperty z liczbami. Czy w obu jest ta sama liczba? Nie powiesz „tak” ani „nie”, tylko „nie wiem”. Dokładnie tak SQL odpowiada na `NULL = NULL`. A pytanie „czy koperta jest zamknięta?” ma prostą odpowiedź: to `IS NULL`.' },
    4: { t: '`WHERE` przepuszcza tylko wiersze z odpowiedzią „tak”. „Nie” i „nie wiadomo” odpadają tak samo, i to bez żadnego ostrzeżenia. Dlatego pytanie o rabat 10 i pytanie o rabat inny niż 10 nie dają razem całej tabeli:' },
    5: { t: 'Do pustych wartości służą osobne słowa. `IS NULL` pyta o brak, `COALESCE` go zastępuje, a `NULLIF` działa odwrotnie: zamienia wybraną wartość w brak. To ostatnie przydaje się przed dzieleniem, bo dzielenie przez zero to błąd całego zapytania:' },
    6: { t: 'Typ `int` nie potrafi być pusty, więc `getInt()` zwraca wtedy 0. Skutek bywa poważny: program sprawdza, czy ktoś ma 18 lat, i odmawia osobie, która wieku po prostu nie podała. Czytaj więc do `Integer` i sam zdecyduj, co zrobić z brakiem:' },
    7: { t: 'To samo `NULL` w różnych miejscach zachowuje się inaczej. `WHERE` je odrzuca, `AVG` pomija, a `GROUP BY` zbiera w jedną wspólną grupę. Reguła `CHECK` zatrzymuje tylko odpowiedź „nie”, więc brak przepuszcza:' },
    11: { t: 'Każdy z tych zapisów działa, ale kłamie. Nie ma błędu, więc nikt niczego nie szuka. Zwykle zaczyna się od pytania z biura: „czemu w raporcie brakuje dwunastu klientów?”:' },
    12: { t: 'Mówisz wprost, co robić, gdy wartości nie ma. `NOT EXISTS` pyta tylko, czy istnieje pasujący wiersz, więc puste numery mu nie przeszkadzają. W Javie decyzja „nie podano” jest widoczna w kodzie:' },
    14: { t: '`NULL` to „nie wiadomo”. Szukaj go przez `IS NULL`, zastępuj przez `COALESCE`. Przy zaprzeczeniach (`<>`, `NOT IN`) zawsze sprawdź, co się dzieje z pustymi. W Javie czytaj przez `getObject()`. Tam, gdzie wartość musi być, dodaj `NOT NULL`. Do danych testowych zawsze włóż jeden wiersz z brakami.' },
  },
  o: {
    1: { D: 'Wiersz oznaczony do usunięcia' },
    8: { B: 'Pusty wyjątek', C: 'Tablica z samym zerem' },
    35: { D: 'Za mało wierszy w tabeli' },
    47: { C: 'Baza nie potrafi sortować zer', D: 'Zera nie wolno wpisać do kolumny INT' },
    48: { D: 'Tak, bo baza pamięta powód' },
    49: { C: 'Dział ma drugiego kierownika', D: 'Nazwa działu jest za długa' },
    51: { D: 'Przypisze zamówienie do pierwszego klienta' },
    65: { D: 'Osoby z rabatem 0' },
    67: { C: 'Gdy lista jest posortowana', D: 'Gdy podzapytanie zwraca najwyżej 10 wierszy' },
    69: { D: 'Wiersza z długim tekstem' },
    74: { A: 'Baza nie przyjmuje takiego tekstu', C: 'Zły indeks na nazwisku' },
    75: { D: 'Kolumny mają źle dobrane typy' },
    78: { D: 'Osoby dodane dzisiaj' },
    81: { A: 'Z pustego pliku CSS', D: 'Z imienia zapisanego w złym kodowaniu' },
    84: { D: 'Listę z jednym zamówieniem równym null' },
    96: { B: 'Czy mają długie nazwiska', C: 'Czy tabela ma klucz główny', D: 'Czy raport ma ORDER BY' },
    97: { A: 'Strefę czasową serwera', D: 'Indeks na kolumnie z wiekiem' },
    99: { A: 'Dobrze, wtedy nie będzie błędów', D: 'Nie wolno, SQL wymaga pustych pól' },
  },
  w: {
    1: 'Zero i pusty tekst to konkretne odpowiedzi: „nie ma dzieci”, „nic nie wpisano”. NULL mówi, że odpowiedzi nie ma. Pomyśl o ankiecie: wpisane 0 i puste pole znaczą co innego.',
    2: 'IS NULL pyta wprost: „czy tu jest pusto?”, i zawsze dostaje „tak” albo „nie”. Znak = z NULL nigdy nie odpowie „tak”, więc pierwsza wersja nie znajdzie nikogo. Błędu też nie zgłosi.',
    3: 'Pytasz, czy wartość jest równa czemuś nieznanemu, a na to nie ma odpowiedzi. WHERE przepuszcza tylko „tak”, więc wynik jest pusty, także dla pustych wierszy. To nie jest błąd składni i dlatego trudno go zauważyć.',
    4: 'Baza sprawdza to przy INSERT i UPDATE, dla każdego programu. Niczego nie wstawia sama, od tego jest DEFAULT. Pusty tekst nadal przejdzie, bo jest wartością, więc czasem trzeba jeszcze CHECK.',
    5: 'Typ int w Javie nie potrafi być pusty, więc sterownik musi oddać jakąś liczbę i oddaje 0. Dlatego noworodek i brak wieku wyglądają tak samo. Wyjątku nie ma, więc błąd widać dopiero na ekranie.',
    6: 'Sterownik pamięta, czy ostatnio czytana kolumna była pusta. Pytaj od razu, bo odczyt następnej kolumny zmieni odpowiedź. Porównanie int z null w ogóle się nie skompiluje.',
    7: 'Integer to obiekt, więc może być null, a drugi argument mówi, na co zamienić wartość. Dostaniesz liczbę albo null, bez udawanego zera. Metody getInt z wartością domyślną w JDBC nie ma.',
    8: 'Optional.ofNullable(…) zmusza do odpowiedzi: co, gdy brak? Wartość -1 działa, dopóki ktoś jej nie doda do sumy, a komentarza nikt nie musi czytać.',
    9: 'Od ceny odejmujesz „nie wiadomo ile”, więc wynik też jest nieznany. Klient zobaczy produkt bez ceny. Napisz COALESCE(rabat, 0), wtedy brak rabatu znaczy zero.',
    10: 'Gwiazdka liczy wiersze bez zaglądania do środka, a COUNT(telefon) tylko te z wypełnionym telefonem. Różnica obu liczb to liczba osób bez telefonu. Tak najszybciej sprawdzisz, ile danych brakuje.',
    11: 'Ala ma dokładnie 10, więc odpada. Dla Olka odpowiedź brzmi „nie wiadomo”, a WHERE chce „tak”, więc on też znika. Jeśli ma być na liście, dopisz OR rabat IS NULL.',
    12: 'Są trzy wiersze, ale tylko dwa rabaty: 10 i 20. Pusty rabat Olka liczy jedynie gwiazdka. Odpowiedź 3 3 byłaby dobra, gdyby Olek miał rabat 0.',
    13: 'AVG liczy (10 + 20) / 2, bo pomija brak i dzieli przez liczbę znanych wartości. Gdyby brak był zerem, wyszłoby 30 / 3 = 10. Zdecyduj, które z tych pytań naprawdę zadajesz.',
    14: 'To najczęstsza pomyłka z NULL. Znak = daje „nie wiadomo” dla każdego wiersza, także dla Olka, więc nikt nie przechodzi. Poprawnie: rabat IS NULL.',
    15: 'COALESCE bierze pierwszą niepustą wartość: dla Ali i Ewy to rabat, a dla Olka dopiero 0. Dane w tabeli się nie zmieniają. Wiersz nie znika, bo nie ma tu WHERE.',
    16: 'Na liście jest 1 i NULL. Olek ma numer 2: na pewno nie 1, ale czy nie jest tym nieznanym? Nie wiadomo, więc odpada, tak samo jak Ewa. Jeden pusty wiersz czyści cały wynik.',
    17: 'NOT EXISTS pyta tylko, czy jest pasujący wiersz. Pusty klient_id do nikogo nie pasuje, więc nie przeszkadza. Olek i Ewa nie mają zamówień i oboje są w wyniku.',
    18: 'Nie ma zamówień klienta 99, więc nie ma czego dodawać i SUM mówi „nie wiadomo”. COUNT policzył wiersze i wyszło uczciwe zero. Użyj COALESCE(SUM(…), 0), żeby raport nie był pusty.',
    19: 'Dwie nieznane wartości mogą być równe albo nie, jak liczby w dwóch zamkniętych kopertach. Przyzwyczajenie z Javy podpowiada true, bo tam null == null. Do porównania z brakiem jest IS NULL.',
    20: 'Jedno „tak” wystarcza przy OR, więc druga strona nie ma znaczenia, nawet nieznana. FALSE OR NULL dałoby już NULL. Brak nie zawsze więc psuje wynik.',
    21: 'Jedno „nie” wystarcza przy AND, cokolwiek kryje się po drugiej stronie. Za to TRUE AND NULL daje NULL, bo wszystko zależy od nieznanej części.',
    22: 'Liczba plus „nie wiadomo ile” to dalej „nie wiadomo ile”. Baza nie udaje, że brak to zero. Ta sama zasada dotyczy odejmowania, mnożenia i łączenia tekstów przez ||.',
    23: 'W pierwszym dzieleniu sztuk to 5, więc 400 / 5 = 80. W drugim 5 - 5 = 0 i NULLIF zmienił zero w NULL, więc zamiast błędu dzielenia jest brak wyniku. Jeden zły wiersz nie zatrzyma raportu.',
    24: 'DEFAULT działa, gdy kolumny w ogóle nie podasz, jak w pierwszym wierszu. NULL wpisany wprost jest Twoją decyzją i baza ją szanuje. Żeby tego zabronić, dodaj NOT NULL.',
    25: 'Dwa NULL-e nie są sobie równe, więc UNIQUE nie widzi powtórki. SQL Server przyjąłby tylko jeden. Jeśli e-mail jest wymagany, dopisz NOT NULL, bo sam UNIQUE tego nie dopilnuje.',
    26: 'CHECK odrzuca tylko „nie”, a dla NULL odpowiedź to „nie wiadomo”, więc wiersz wszedł. To odwrotnie niż w WHERE, który przepuszcza tylko „tak”. Wymagany wiek potrzebuje też NOT NULL.',
    27: 'Pominięta kolumna bez DEFAULT dostaje NULL, a tego NOT NULL nie przepuści. Baza nie zgaduje imienia. Błąd ma kod 23502 i podaje nazwę kolumny, więc łatwo go wyjaśnić.',
    28: 'Pusty tekst to wartość o długości 0, tak jak pusta kartka to jednak kartka. Wyjątkiem jest Oracle, który zamienia go w NULL. Dlatego formularz z pustym polem lepiej samemu zamienić na NULL.',
    29: 'Znak || z NULL daje NULL, więc brak drugiego imienia kasuje całe nazwisko. CONCAT i CONCAT_WS pomijają puste części. Java zachowałaby się inaczej i wpisała słowo „null”.',
    30: 'GROUP BY zbiera wszystkie puste razem, więc są grupa „buty” i grupa pustych. To wyjątek od zasady, że NULL nie równa się NULL. W raporcie nazwij ją przez COALESCE, np. „bez kategorii”.',
    31: 'IS DISTINCT FROM czyta się „jest inny niż” i traktuje NULL jak zwykłą, inną wartość. Olek zostaje, w przeciwieństwie do rabat <> 10. Zawsze odpowiada „tak” albo „nie”.',
    32: 'Najpierw 10 i 20, a pusty rabat Olka na końcu, bo tak każe NULLS LAST. Bez tego H2 da go na początek, a PostgreSQL na koniec. Dopisek sprawia, że wynik jest wszędzie taki sam.',
    33: 'PostgreSQL traktuje NULL jak największą wartość, a DESC zaczyna od największych. Zadania bez terminu zasłonią więc te pilne. Dopisz NULLS LAST.',
    34: 'IS NULL znajdzie tylko jeden z nich, a raport „bez telefonu” pokaże ułamek prawdy. Przy zapisie zamień wszystkie na NULL, a stare wiersze popraw jednym UPDATE. Miejsce na dysku nie ma tu znaczenia.',
    35: 'AVG pomija NULL, ale zero już liczy jak prawdziwy wiek i ciągnie średnią w dół. Sprawdź, ile wierszy ma wiek 0. Zły JOIN mógłby powtórzyć osoby, ale nie odmłodziłby ich tak bardzo.',
    36: 'Sztuczna data zepsuje raport o kończących się umowach i średnią długość. NULL nie weźmie w nich udziału. Pamiętaj o warunku: koniec IS NULL OR koniec > CURRENT_DATE.',
    37: 'Tu NULL ma jasne znaczenie: jeszcze nie opłacono. Data złożenia albo dzisiejsza udawałaby płatność, której nie było. Pytanie „kto nie zapłacił?” to po prostu oplacono IS NULL.',
    38: 'Nowy produkt naprawdę ma zero sztuk, więc nie ma tu nic nieznanego. DEFAULT 0 zwalnia z podawania wartości, a NOT NULL pilnuje, żeby odejmowanie zawsze dało liczbę.',
    39: 'Java próbuje rozpakować pusty obiekt do zwykłej liczby i nie ma czego wyjąć. Kod się kompiluje, więc błąd wychodzi dopiero w działaniu. Baza nie ma z tym nic wspólnego.',
    40: 'Oba zapisy mówią sterownikowi: tu nic nie ma. Zero byłoby prawdziwym wiekiem, a tekst "NULL" to cztery litery. setInt(2, null) się nie skompiluje, bo int nie może być pusty.',
    41: 'Hibernate nie ma jak wpisać null do int i woli przerwać, niż udawać zero. Pole, które może być puste, musi być typu Integer. Błąd pojawi się dopiero przy pierwszym pustym wierszu.',
    42: 'Powstaje porównanie z NULL, a ono nigdy nie jest „tak”, nawet dla osób bez miasta. Znak zapytania niczego tu nie zmienia. Dla braku potrzebne jest osobne IS NULL.',
    43: 'Gdy filtr jest pusty, pierwsza część to „tak” i przechodzą wszyscy. Gdy podano miasto, decyduje druga. PostgreSQL może poprosić o CAST, bo sam ? nie mówi, jaki ma typ.',
    44: 'Przy pustym filtrze warunek zmienia się w miasto = miasto. Dla osób bez miasta to NULL = NULL, czyli „nie wiadomo”, więc znikają. Sprytny skrót gubi dane, a zapis z OR nie.',
    45: 'Stare wiersze łamałyby regułę od pierwszej chwili, a baza nie zgaduje wartości. Najpierw znajdź puste, zdecyduj, co w nie wpisać, i dopiero załóż regułę.',
    46: 'Stare wiersze muszą od razu mieć jakąś wartość, bo inaczej nowa kolumna łamałaby własną regułę. Możesz też dodać ją bez NOT NULL, uzupełnić dane i założyć regułę na końcu.',
    47: 'Temperatura 0 stopni i brak pomiaru to dwie różne wiadomości, a po wpisaniu zera nikt ich już nie rozdzieli. Do tego zero wejdzie do średniej i ją obniży.',
    48: 'NULL jest jeden i nie mówi, dlaczego wartości brakuje. Kolumna powod_braku rozdzieli te przypadki. Jeśli nikt nigdy o to nie zapyta, sam NULL wystarczy, więc najpierw sprawdź potrzebę.',
    49: 'LEFT JOIN wstawia NULL we wszystkie kolumny, gdy nie ma pary, ale nazwa mogła też być pusta w samej tabeli. Sprawdzaj d.id IS NULL. Klucz główny nigdy nie jest pusty, więc nie zmyli.',
    50: 'Ich d.miasto to NULL, więc warunek nie jest „tak” i WHERE je usuwa. LEFT JOIN zachowuje się wtedy jak zwykły JOIN. Przenieś warunek do ON, a osoby zostaną.',
    51: 'Brak numeru nie wskazuje złego klienta, więc klucz obcy nie ma czego sprawdzać. Zera by nie przyjął, bo to też numer. Jeśli zamówienie zawsze ma klienta, dodaj NOT NULL.',
    52: 'Klucz ma wskazać dokładnie jeden wiersz, a „nie wiadomo który” nikogo nie wskazuje. PRIMARY KEY to NOT NULL i UNIQUE w jednym. Dlatego nie musisz tego dopisywać.',
    53: 'Funkcje zbiorcze pomijają NULL i patrzą na to, co znane. Dopiero gdy nie ma żadnej wartości, dają NULL. Pamiętaj, że „najpóźniejszy ze znanych” to nie to samo co „ostatni”.',
    54: 'NULL razy sztuki daje NULL, a SUM takie wyniki pomija. Suma wygląda dobrze, ale jest za mała i cicho gubi pozycję. Policz obok, ile wierszy ma pustą cenę.',
    55: 'Pierwsze liczy wszystkie wiersze, drugie tylko te z oceną, więc różnica to braki. Obok średniej warto pokazać „z ilu ocen”. COUNT(NULL) zawsze da 0 i niczego nie powie.',
    56: 'COUNT(wyrażenie) liczy niepuste wyniki, a tu nie ma żadnego, choćby tabela miała milion wierszy. COUNT(1) policzyłby wszystkie, bo jedynka nigdy nie jest pusta.',
    57: 'NULL > 0 to „nie wiadomo”, a nie „tak”, więc działa ELSE. Osoba z nieznanym rabatem wygląda jak osoba bez rabatu. Dopisz WHEN rabat IS NULL na początku, jeśli to ważne.',
    58: 'Brak ELSE znaczy tyle co ELSE NULL. W raporcie pojawią się puste pola i nikt nie wie skąd. Dlatego warto pisać ELSE, choćby z napisem „inne”.',
    59: 'Sprawdza od lewej i zatrzymuje się na pierwszej wypełnionej. Kolejność ustala, co jest ważniejsze: e-mail pojawi się tylko bez telefonu. Wszystkie wartości powinny mieć zgodny typ.',
    60: 'Pusty tekst nie jest NULL, więc COALESCE uznaje go za dobrą odpowiedź. Pomoże COALESCE(NULLIF(telefon, \'\'), email): najpierw pusty tekst zamienia się w brak.',
    61: 'NULLIF zamienia zero w NULL, a dzielenie przez NULL daje NULL zamiast błędu. COALESCE działa odwrotnie i zmieniłby brak właśnie w zero. Na ekranie pokaż wtedy „brak danych”.',
    62: 'JSON ma własne słowo null, bez cudzysłowu. "NULL" w cudzysłowie to zwykły tekst, a undefined istnieje tylko w JavaScript. Jackson może też pominąć pole, więc ustal jedną wersję z frontendem.',
    63: 'Pole zostało wysłane i ma pustą wartość, więc to polecenie. Brak pola znaczy „nie ruszaj”. Zwykły rekord Javy nie odróżni tych dwóch, bo w obu przypadkach dostanie null.',
    64: 'Null oznacza tu „bez zmian”, więc COALESCE zawsze wróci do starego numeru. Nowy numer zapiszesz bez kłopotu. Do usuwania potrzebne jest osobne polecenie albo osobna flaga.',
    65: 'Wygląda, jakby obejmowało wszystkich, a dla NULL oba warunki to „nie wiadomo” i OR niczego nie ratuje. Rabat 5 mieści się w drugiej części, zero też. Dopisz OR rabat IS NULL.',
    66: 'Trzecia grupa to wiersze z NULL: nie pasują i nie „nie pasują”. Pobierz ją osobno przez IS NULL. Suma wszystkich trzech musi dać COUNT(*), i to dobry sprawdzian raportu.',
    67: 'Kłopot robi pusta wartość na liście, a NOT NULL jej nie wpuszcza. Długość listy i jej kolejność nie mają znaczenia. NOT EXISTS działa dobrze w obu przypadkach, więc używaj go domyślnie.',
    68: 'IN to seria pytań połączonych przez OR, a pierwsze trafienie jest pewne, więc NULL nie przeszkadza. Dla wartości 7 odpowiedź byłaby już „nie wiadomo”. Kłopot robi dopiero NOT IN.',
    69: 'W testach każde zamówienie miało klienta, a na produkcji jedno nie ma i cały wynik jest pusty. Rozmiar tabeli i indeks zmieniłyby czas, a nie odpowiedź. Dodawaj do danych testowych wiersz „z brakami”.',
    70: 'Powtórki znikają i zostaje Radom, a puste nie są liczone, bo COUNT(kolumna) je pomija. Samo SELECT DISTINCT pokazałoby jednak dwa wiersze. Ta różnica zaskakuje w raportach.',
    71: 'Zostają Radom i jeden pusty wiersz, bo DISTINCT traktuje braki jak takie same. COUNT(DISTINCT miasto) dałby 1. Jeśli pustego nie chcesz, dodaj WHERE miasto IS NOT NULL.',
    72: 'Pary (7, NULL) i (7, NULL) nie są dla UNIQUE równe, bo koniec jest nieznany. Pomoże częściowy indeks: UNIQUE (osoba_id) WHERE koniec IS NULL. Wtedy każda osoba ma najwyżej jedną otwartą umowę.',
    73: 'Plik z eksportu nie ma znaku na „brak”, więc każdy program radzi sobie po swojemu. Przy powrotnym imporcie „NULL” bywa wczytane jako zwykły tekst. Sprawdź to na jednym wierszu, zanim wczytasz tysiąc.',
    74: 'Takie osoby naprawdę istnieją, a baza bez kłopotu zapisze cztery litery. Ktoś w kodzie zamienia brak na słowo "null" i potem ich nie rozróżnia. Tekst i brak to różne rzeczy.',
    75: 'NULL jest ustawieniem domyślnym, więc zwykle znaczy, że nikt się nie zastanowił. Każde zapytanie musi się wtedy bronić przed brakiem w każdej kolumnie. Zacznij od pytania, bez czego wiersz nie ma sensu.',
    76: 'Łatwiej później pozwolić na brak, niż posprzątać tysiące pustych wierszy. Zdjęcie reguły to jedno polecenie. Wartość -1 tylko ukryje brak i trafi kiedyś do sumy.',
    77: 'Zgoda na newsletter: tak, nie, nie zapytano. Czasem tego chcesz, a czasem to przeoczenie. W Javie taki stan przeniesie tylko Boolean, bo boolean zamieni brak w false.',
    78: 'Dla nich „aktywny = FALSE” to „nie wiadomo”, więc nie ma ich ani tu, ani na liście aktywnych. Albo NOT NULL DEFAULT TRUE, albo dopisany warunek na NULL.',
    79: 'H2 uznaje, że bez jednej wartości nie zna największej, a PostgreSQL ją pomija. To samo zapytanie, dwa wyniki i żadnego błędu. Sprawdzaj na tej bazie, której używasz.',
    80: 'Zwykły indeks trzymałby też miliony pustych wpisów, których nikt nie szuka. Częściowy jest mały i obejmuje tylko to, czego potrzebujesz. Pustych wierszy nie musisz w tym celu usuwać.',
    81: 'Java zamienia null na słowo „null” przy łączeniu tekstów, bez ostrzeżenia. SQL przy || dałby cały wynik NULL. Przygotuj powitanie dla osób bez imienia, np. samo „Witaj!”.',
    82: 'Na początku wiersza jest mapa bitów: 1 bit mówi, czy kolumna ma wartość. Miejsce nie jest więc powodem, żeby wpisywać zera. Zero w kolumnie INT zajęłoby 4 bajty.',
    83: 'sum += value rozpakowuje pusty obiekt i kończy się wyjątkiem, a złapanie go urwie liczenie w połowie. Najprościej policzyć w bazie: COALESCE(SUM(x), 0). Wtedy do Javy przyjdzie jedna liczba.',
    84: 'Pętla po pustej liście po prostu się nie wykona. Null trzeba by sprawdzać wszędzie, a ktoś zapomni. Brak zamówień to normalna sytuacja, więc wyjątek też nie pasuje.',
    85: 'EXISTS kończy pracę na pierwszym znalezionym wierszu, więc jest szybkie. MAX jest puste dopiero wtedy, gdy puste są wszystkie wiersze. SUM(x) = NULL to znów porównanie, które nigdy nie jest „tak”.',
    86: 'BETWEEN to dwa porównania: x >= 1 AND x <= 10, a każde z NULL nic nie wie. W WHERE taki wiersz zniknie. NOT BETWEEN też go nie złapie, co często zaskakuje.',
    87: 'Procent znaczy „dowolny tekst, także pusty”, ale NULL nie jest tekstem. LIKE \'%\' zachowuje się więc jak IS NOT NULL. Pamiętaj o tym przy wyszukiwarce z pustym polem.',
    88: 'Albo znamy telefon, albo wiemy, czemu go nie ma. Zapis: (telefon IS NULL) <> (powod_braku IS NULL). Działa dobrze, bo IS NULL zawsze daje „tak” lub „nie”, więc CHECK nie dostanie „nie wiadomo”.',
    89: 'Każda liczba weszłaby do średniej: 0 i -1 by ją obniżyły, a 3 udawałoby prawdziwą opinię. NULL funkcja AVG pominie. Obok pokaż, ile osób oceniło.',
    90: 'Jedna opinia na pięć gwiazdek i sto takich opinii to nie to samo. COUNT(ocena) mówi, ile ta średnia jest warta. Dodanie zer za brak opinii dałoby po prostu nieprawdę.',
    91: 'Dodaj przykład: pusty tekst znaczy „zapytano i nic nie wpisano”, a NULL „nie wiadomo”. Wspomnij o Oracle, gdzie pusty tekst staje się NULL. To dobry powód, by trzymać się jednego zapisu.',
    92: 'x NOT IN (1, NULL) to x <> 1 AND x <> NULL, a druga część nigdy nie jest „tak”. Żaden wiersz nie przejdzie i nie będzie błędu. Pokaż od razu poprawkę: NOT EXISTS.',
    93: 'getInt() zwróci 0 bez ostrzeżenia, a Integer.parseInt(null) rzuci wyjątek. Pusty catch ukryje kłopot. Powiedz też o wasNull(), bo spotkasz je w starszym kodzie.',
    94: 'Porównanie dwóch braków daje „nie wiadomo”, dlatego istnieje osobne IS NULL. Pozostałe trzy zdania są prawdziwe. Pamiętaj, że GROUP BY i DISTINCT traktują braki jak równe.',
    95: 'COALESCE zamienia brak na 0 i jedno porównanie łapie oba przypadki. rabat = 0 zgubi puste, a rabat IS NULL zgubi zera. Zapis rabat IS NULL OR rabat = 0 łatwiej użyje indeksu.',
    96: 'Warunek typu miasto <> \'Radom\' po cichu gubi osoby bez miasta. Policz osobno WHERE miasto IS NULL. Jeśli wyjdzie 12, zagadka rozwiązana. Kolejność i klucze nie zmieniają liczby wierszy.',
    97: 'W bazie jest NULL, a zero powstaje po drodze, bo int nie umie być pusty. Zajrzyj do tabeli, zanim zaczniesz poprawiać dane. Dotyczy to nowych, bo pewnie formularz przestał pytać o wiek.',
    98: 'Bez imienia nie ma do kogo pisać, a bez telefonu da się żyć. Wymuszony telefon skończy się numerami 000000000, a „brak” to tekst, którego IS NULL nie znajdzie.',
    99: 'Bez NULL pojawią się -1, „brak” i 1900-01-01, czyli te same braki, tylko udające dane. Lepsza zasada: NOT NULL domyślnie, a wyjątki z powodem. Data płatności przed płatnością musi być pusta.',
    100: 'Przy każdym <> i NOT IN pomyśl o wierszach z brakami, bo to one znikają po cichu. Zero to wartość, a NULL jej brak. Znak równości nigdy nie znajdzie pustych.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: trzy osoby i osiem pytań', t: 'Ala ma rabat 10, Ewa 0, a Olek nie ma wpisanego żadnego. Pytamy o nich na osiem sposobów.\n\n1. **`= 10` i `<> 10`** razem powinny dać wszystkich. Dają dwie osoby. Olek odpadł w obu pytaniach, bo odpowiedź brzmiała „nie wiadomo”.\n2. **`= NULL`** nie znajduje nikogo. **`IS NULL`** znajduje Olka.\n3. **`IS DISTINCT FROM 10`** traktuje brak jak zwykłą inną wartość, więc Olek wraca.\n4. **`COUNT(*)`** liczy wiersze, a **`COUNT(rabat)`** tylko wpisane wartości.\n5. **`AVG`** dzieli przez dwa, a nie przez trzy. Gdy brak ma znaczyć zero, napisz to wprost przez `COALESCE`.\n6. **`NOT IN` z pustą wartością** wyrzuca wszystkich.\n\nZasada: przy każdym zaprzeczeniu zapytaj, co stanie się z Olkiem.', k: String.raw`import java.sql.*;

static List<String> pytaj(Statement s, String sql) throws SQLException {
    List<String> wynik = new ArrayList<>();
    try (ResultSet r = s.executeQuery(sql)) {
        while (r.next()) wynik.add(r.getString(1));
    }
    return wynik;
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:braki"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE osoby (imie VARCHAR(20), rabat INT)");
    s.execute("INSERT INTO osoby VALUES ('Ala', 10), ('Ewa', 0), ('Olek', NULL)");
    for (String warunek : List.of("rabat = 10", "rabat <> 10", "rabat = NULL", "rabat IS NULL",
            "rabat IS DISTINCT FROM 10", "rabat NOT IN (5, NULL)")) {
        System.out.println(warunek + ": " + pytaj(s, "SELECT imie FROM osoby WHERE " + warunek + " ORDER BY imie"));
    }
    System.out.println("COUNT(*) i COUNT(rabat): " + pytaj(s, "SELECT COUNT(*) || ' i ' || COUNT(rabat) FROM osoby"));
    System.out.println("średnia równa 5: " + pytaj(s, "SELECT AVG(rabat) = 5 FROM osoby"));
}
// rabat = 10: [Ala]
// rabat <> 10: [Ewa]
// rabat = NULL: []
// rabat IS NULL: [Olek]
// rabat IS DISTINCT FROM 10: [Ewa, Olek]
// rabat NOT IN (5, NULL): []
// COUNT(*) i COUNT(rabat): [3 i 2]
// średnia równa 5: [TRUE]`,
    grafika: { plik: 't-trzy-osoby', svg: ['tabele', { title: 'Odpowiedzi dla trzech osób', alt: 'Tabela pięciu warunków dla Ali z rabatem 10, Ewy z rabatem 0 i Olka bez rabatu. Przy równe 10 i różne od 10 odpowiedź dla Olka brzmi nie wiadomo. IS NULL i IS DISTINCT FROM dają dla niego tak.', note: 'WHERE przepuszcza tylko „tak”.', tables: [{ name: 'Warunek na rabacie', cols: ['warunek', 'Ala: 10', 'Ewa: 0', 'Olek: NULL'], rows: [['= 10', 'tak', 'nie', 'nie wiadomo'], ['<> 10', 'nie', 'tak', 'nie wiadomo'], ['= NULL', 'nie wiadomo', 'nie wiadomo', 'nie wiadomo'], ['IS NULL', 'nie', 'nie', 'tak'], ['IS DISTINCT FROM 10', 'nie', 'tak', 'tak']], cell: { '0,1': 'ok', '0,3': 'host', '1,2': 'ok', '1,3': 'host', '2,1': 'host', '2,2': 'host', '2,3': 'host', '3,3': 'ok', '4,2': 'ok', '4,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: wiek, którego nikt nie podał', t: 'Program sprawdza, komu wolno kupić bilet na film od 18 lat. Mamy trzy przypadki: dorosły, dziecko i osoba, która wieku nie wpisała.\n\n1. **Zła wersja** czyta `getInt()`. Olek dostaje odmowę, bo program myśli, że ma 0 lat. Nikt tego nie zgłosi, dopóki Olek nie napisze skargi.\n2. **Dobra wersja** czyta `Integer` i ma trzy odpowiedzi, a nie dwie.\n3. **`Decyzja`** jest osobną metodą, więc wszystkie przypadki widać obok siebie.\n4. **Średni wiek** liczy baza i pomija braki. Obok pokazujemy, ilu osób dotyczy. Średnia bez tej informacji potrafi wprowadzić w błąd.\n5. **Zapis braku.** `setObject(…, null)` wpisuje `NULL`, a nie zero.', k: String.raw`import java.sql.*;

static String decyzja(Integer wiek) {
    if (wiek == null) return "zapytaj o wiek";
    return wiek >= 18 ? "bilet" : "odmowa";
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:kino"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE widzowie (imie VARCHAR(20) NOT NULL, wiek INT)");
    Map<String, Integer> dane = new TreeMap<>();
    dane.put("Ala", 30);
    dane.put("Ewa", 12);
    dane.put("Olek", null);
    try (PreparedStatement p = c.prepareStatement("INSERT INTO widzowie VALUES (?, ?)")) {
        for (var w : dane.entrySet()) {
            p.setString(1, w.getKey());
            p.setObject(2, w.getValue());
            p.executeUpdate();
        }
    }
    try (ResultSet r = s.executeQuery("SELECT imie, wiek FROM widzowie ORDER BY imie")) {
        while (r.next()) {
            String zle = decyzja(r.getInt("wiek"));                       // brak zmienia się w 0
            String dobrze = decyzja(r.getObject("wiek", Integer.class));  // brak zostaje brakiem
            System.out.println(r.getString("imie") + ": getInt " + zle + ", getObject " + dobrze);
        }
    }
    try (ResultSet r = s.executeQuery("SELECT AVG(wiek) AS sr, COUNT(wiek) AS ile, COUNT(*) AS razem FROM widzowie")) {
        r.next();
        System.out.println("średni wiek " + Math.round(r.getDouble("sr")) + ", podało "
                + r.getInt("ile") + " z " + r.getInt("razem"));
    }
    try (ResultSet r = s.executeQuery("SELECT SUM(wiek) FROM widzowie WHERE imie = 'nikt'")) {
        r.next();
        System.out.println("suma z niczego: " + r.getObject(1));
    }
}
// Ala: getInt bilet, getObject bilet
// Ewa: getInt odmowa, getObject odmowa
// Olek: getInt odmowa, getObject zapytaj o wiek
// średni wiek 21, podało 2 z 3
// suma z niczego: null` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Dwa raporty, które powinny się uzupełniać, nie dają całości.** Wiersze z `NULL` odpadły w obu.\n- **`NOT IN` zwraca pustą listę.** W liście jest pusta wartość.\n- **Wiek 0, cena 0, stan 0.** Odczyt przez `getInt()`.\n- **`NullPointerException` w zwykłym `int x = …`.** Pusty `Integer` trafił do `int`.\n- **Imię i nazwisko całe puste.** Połączono teksty przez `||`, a jednej części brakuje.\n- **Suma jest `NULL` zamiast 0.** Nie było żadnych wierszy. Dodaj `COALESCE`.\n- **`null value in column … violates not-null constraint`.** Nie podano wymaganej wartości albo wpisano `NULL` mimo `DEFAULT`.' },
];
