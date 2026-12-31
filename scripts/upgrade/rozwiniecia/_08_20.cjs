// 08/20 poziomy izolacji: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Raport liczy sumę zamówień, a w tej samej chwili ktoś dodaje nowe. Czy raport je zobaczy? A co, gdy dwie osoby naraz kupują ostatni bilet? Odpowiedź zależy od poziomu izolacji i od tego, jak piszesz `UPDATE`.\n\nPo tej lekcji będziesz umieć:\n\n- przewidzieć, co zobaczy drugi odczyt na danym poziomie,\n- odróżnić brudny odczyt, zmienioną wartość i fantom,\n- sprzedać ostatni bilet dokładnie jednej osobie,\n- odtworzyć taki wyścig na dwóch połączeniach i sprawdzić poprawkę.' },
    2: { t: 'Poziom izolacji to ustawienie transakcji. Mówi, które zmiany innych osób mogą pojawić się w Twoich odczytach, zanim skończysz. Własne zmiany widzisz zawsze, na każdym poziomie. Wyższy poziom daje mniej niespodzianek. W zamian częściej usłyszysz od bazy: „był konflikt, spróbuj jeszcze raz”. Dlatego większość aplikacji zostaje przy domyślnym, a mocniejszego używa tam, gdzie naprawdę coś grozi.' },
    3: { t: 'Liczysz ludzi na placu. Możesz patrzeć przez kamerę: za każdym spojrzeniem widać aktualny tłum, więc dwa liczenia dadzą różne wyniki. Możesz też zrobić zdjęcie i liczyć na nim: wynik zawsze ten sam, choć ludzie dawno się rozeszli. `READ COMMITTED` to kamera, a `REPEATABLE READ` to zdjęcie. Zdjęcie robi się przy pierwszym spojrzeniu, a nie wtedy, gdy wyjmujesz aparat.' },
    4: { t: 'Standard SQL opisuje poziomy przez to, na co pozwalają. Każdy następny usuwa jedną niespodziankę. To jednak tylko minimum: PostgreSQL nigdy nie pokazuje brudnych danych, a na `REPEATABLE READ` nie ma w nim także fantomów:' },
    5: { t: 'Zrób to przed pierwszym zapytaniem transakcji, bo później baza odmówi albo zmiana nie zadziała. Ustawienie zostaje na połączeniu. Jeśli sam je zmieniasz, przywróć poprzednie w `finally`, bo za chwilę z puli weźmie je ktoś inny:' },
    6: { t: 'Ten sam raport w jednej transakcji, a między zapytaniami ktoś zatwierdza zmianę. Na niższym poziomie suma dotyczy sześciu zamówień, a licznik już siedmiu. Każda liczba z osobna jest prawdziwa, tylko pochodzą z różnych chwil:' },
    7: { t: 'Każda z nich polega na czym innym. Brudny odczyt pokazuje coś, co może zostać cofnięte. Przy zmienionej wartości ten sam wiersz ma nagle inną treść. Fantom to nowy wiersz, który zaczął pasować do warunku. Czwarty kłopot dotyczy zapisu i nie ma go w tabeli standardu: to zgubiona aktualizacja, gdy druga osoba nadpisuje wynik pierwszej:' },
    8: { t: 'Ta sama nazwa poziomu może znaczyć coś trochę innego. Najgroźniejsza różnica jest między PostgreSQL i MySQL: pierwszy przerwie konflikt błędem, a drugi po cichu zostawi ostatni zapis. Kod, który liczy na błąd, po zmianie bazy zacznie gubić dane:' },
    11: { t: 'Między odczytem i zapisem ktoś inny zdążył kupić. Oba programy zobaczyły jedno wolne miejsce, oba odjęły jeden i oba wydały bilet. Transakcja tego nie naprawi, bo oba odczyty były poprawne i zatwierdzone. Błąd leży w przerwie między sprawdzeniem a zmianą:' },
    12: { t: 'Wystarczy jeden sposób, dobrany do sytuacji. Pierwszy skleja sprawdzenie i zmianę w jedno polecenie. Drugi każe innym poczekać, zanim w ogóle przeczytają wartość do zmiany. Trzeci nikogo nie zatrzymuje, tylko wykrywa konflikt przy zapisie. W pierwszym i trzecim musisz sprawdzić, ile wierszy się zmieniło:' },
    13: { t: '- Licznik, stan, saldo: warunek w `UPDATE`.\n- Decyzja wymaga kilku odczytów, a chętnych jest wielu: `FOR UPDATE`.\n- Człowiek edytuje formularz: numer wersji, bo blokady nie trzyma się przez 20 minut.\n- Raport z kilku zapytań: `REPEATABLE READ`.\n- Reguła obejmuje wiele wierszy, np. „ktoś musi zostać na dyżurze”: `SERIALIZABLE` w PostgreSQL i ponawianie.\n- Niepowtarzalna wartość, np. login: `UNIQUE`, bo wiersza, którego jeszcze nie ma, nie da się zablokować.' },
    14: { t: 'Na `READ COMMITTED` każde zapytanie widzi najnowsze zatwierdzone dane, a na `REPEATABLE READ` cała transakcja widzi jedną chwilę. Sam poziom rzadko wystarcza przy zapisie: dodaj warunek, blokadę albo wersję. Kod, który może trafić na konflikt, musi umieć zacząć od nowa, od pierwszego odczytu. A gdy podejrzewasz wyścig, najpierw odtwórz go na dwóch połączeniach, krok po kroku. Dopiero wtedy wiesz, że poprawka naprawdę działa.' },
  },
  o: {
    32: { B: 'Po trzeciej próbie znika blokada' },
    41: { B: 'Daty nie można użyć w WHERE' },
    48: { C: 'Zapis tylko w jednej z transakcji' },
    54: { D: 'Będzie czekać do końca LOCK_TIMEOUT' },
    59: { C: 'Osobne połączenie dla każdego kupującego' },
    60: { C: 'Usunie ją pula połączeń' },
    62: { D: 'ORDER BY RANDOM() LIMIT 1' },
    82: { B: 'Dodaję indeks na blokowanej kolumnie' },
    85: { C: 'MAX pomija niezapisane w indeksie' },
    95: { C: 'Brak indeksu na dacie' },
    96: { D: 'Zwroty zapisane jako nowa sprzedaż' },
    99: { D: 'Od dodania drugiego SELECT po zapisie' },
    100: { B: 'Transakcja zawsze wystarcza do ochrony zapisu' },
  },
  w: {
    1: 'Dotyczy zmian innych transakcji. Własne widzisz na każdym poziomie. Dostępu do tabel pilnują uprawnienia, a liczbę połączeń ogranicza konfiguracja serwera.',
    2: 'MySQL jest wyjątkiem: tam domyślnie działa REPEATABLE READ. Ten sam kod może więc zachować się inaczej po zmianie bazy, choć nikt nie ruszał ustawień.',
    3: 'Jeśli tamta osoba zrobi ROLLBACK, użyjesz danych, których nigdy nie było, np. wyślesz towar za niezaksięgowaną wpłatę. Nazwa nie ma nic wspólnego z pustymi polami.',
    4: 'Między odczytami ktoś zmienił wiersz i zatwierdził. Obie wartości były prawdziwe, każda w swojej chwili. Chroni przed tym REPEATABLE READ. Przy fantomie zmienia się liczba wierszy, a nie treść.',
    5: 'Zmienia się zbiór wierszy pasujących do warunku, a nie wartość jednego z nich. Tak samo liczy się wiersz, który zniknął. Licznik i lista w raporcie mogą się przez to różnić.',
    6: 'Pozwala nawet na brudny odczyt. PostgreSQL traktuje go tak jak READ COMMITTED, więc tam brudnych danych nie zobaczysz nigdy. Nie przyspieszy aplikacji na tyle, by było warto.',
    7: 'Wynik ma być taki, jakby transakcje szły jedna po drugiej. Ceną są częstsze przerwania, które trzeba ponawiać. REPEATABLE READ brzmi mocno, ale część konfliktów przepuszcza.',
    8: 'Podajesz stałą z klasy Connection, np. TRANSACTION_REPEATABLE_READ. Ustawiasz to na połączeniu, a nie na poleceniu, więc dotyczy całej transakcji.',
    9: 'TRANSACTION_NONE znaczy, że sterownik w ogóle nie obsługuje transakcji, a TRANSACTION_MAX nie istnieje. Stałe mają wartości 1, 2, 4 i 8, a 8 to SERIALIZABLE.',
    10: 'Od tego pochodzi nazwa: odczyt da się powtórzyć z tym samym wynikiem. Indeks nie ma tu znaczenia. Oracle tego poziomu nie ma, a tę samą ochronę daje tam SERIALIZABLE.',
    11: 'Na READ COMMITTED każde zapytanie widzi najnowsze zatwierdzone dane, a B już zatwierdził. Transakcja A nadal trwa, a mimo to ta sama kolumna pokazuje dwie różne liczby.',
    12: 'Pierwszy odczyt zrobił „zdjęcie”. Zmiany B zobaczysz dopiero w następnej transakcji. W bazie jest już 70, więc na podstawie takiego odczytu nie wolno zapisywać gotowej liczby.',
    13: 'Zwykły odczyt bierze ostatnią zatwierdzoną wersję i nie czeka na piszącego. To zasługa kilku wersji wiersza. 70 zobaczy dopiero po COMMIT w B.',
    14: 'To brudny odczyt. Po ROLLBACK w B wartość 70 nigdy nie istniała, a A mogła już na niej coś policzyć. W PostgreSQL na tym samym ustawieniu wyszłoby 100.',
    15: 'Pojawił się fantom: nowy wiersz między dwoma odczytami jednej transakcji. Istniejące konta się nie zmieniły, a licznik i tak jest inny.',
    16: 'Standard pozwala tu na fantomy, ale te bazy czytają całą transakcję z jednego „zdjęcia”. Nowe konto zobaczysz po jej zakończeniu. Dlatego teoria z tabelki i praktyka się różnią.',
    17: 'B nadpisał wypłatę A. Powinno zostać 70, a zgubiło się 10. Żadnego błędu nie było, bo oba zapisy są poprawne. Winna jest liczba policzona ze starego odczytu.',
    18: 'Wiersz zmienił się po „zdjęciu” B. Baza przerywa, zamiast zgubić wypłatę. Ponów transakcję od odczytu, a B zobaczy już 90. MySQL na tym poziomie zapisałby 80.',
    19: 'saldo - 20 liczy się od najnowszej wartości 90, więc nic nie ginie. Gdyby A jeszcze nie zatwierdziła, B by poczekał. Do Javy żadna liczba nawet nie trafiła.',
    20: 'FOR UPDATE blokuje zmianę wiersza do końca transakcji A. Zera wierszy tu nie będzie, bo wiersz pasuje, jest tylko zajęty. Po COMMIT w A zmiana B przejdzie.',
    21: 'Zwykły SELECT nie czeka na blokadę wiersza. Dopiero SELECT … FOR UPDATE by czekał. Blokada chroni więc przed zmianą, a nie przed podejrzeniem, i odczytana liczba może się zestarzeć.',
    22: 'SKIP LOCKED pomija zajęte wiersze, więc pracownicy się nie blokują. Bez tego dopisku B stałby w kolejce do jedynki, choć zadania 2 i 3 są wolne.',
    23: 'Każde widzi dwie osoby i uznaje, że może zejść. Zmieniają różne wiersze, więc konfliktu nie widać. To write skew. Pomaga blokada obu wierszy albo SERIALIZABLE w PostgreSQL.',
    24: 'B zmienił zero wierszy, bo wersja to już 2. Aplikacja powinna to zauważyć i powiedzieć osobie B. Bez sprawdzenia wyniku tekst B przepadłby po cichu.',
    25: 'Drugi UPDATE nie pasuje do warunku i zmienia zero wierszy. Po tym poznasz brak miejsc. Dodaj też CHECK (wolne >= 0), który złapie kod bez warunku.',
    26: 'A nic wcześniej nie czytała, więc widzi już zmianę B. Zdjęcie powstaje przy pierwszym zapytaniu, a nie na początku transakcji. Samo BEGIN niczego nie zamraża.',
    27: 'PostgreSQL odmówi zmiany po pierwszym zapytaniu, a w innych bazach skutek bywa różny. Najprościej ustawić poziom zaraz po pobraniu połączenia albo w @Transactional.',
    28: 'Ten kod zacznie dostawać błędy 40001, na które nikt go nie przygotował. Dobre pule przywracają ustawienie, ale przy własnym kodzie zrób to w finally.',
    29: 'Wszystkie trzy zobaczą tę samą chwilę. Na READ COMMITTED każde zapytanie robi własne zdjęcie, więc suma i lista mogą się rozjechać. ORDER BY zmienia tylko kolejność.',
    30: 'Dlatego sumę i liczbę warto policzyć w jednym zapytaniu: oba wyniki pochodzą wtedy z tej samej chwili. Nawet minuta trwania tego nie zmienia, zdjęcie jest z początku.',
    31: 'Odczytane dane są nieaktualne, więc decyzję trzeba podjąć od nowa. Powtórzony sam UPDATE użyłby starej liczby. To normalna sytuacja na wyższym poziomie, a nie awaria.',
    32: 'Kilka prób z krótką, losową przerwą, a potem uczciwy komunikat. Bez przerwy te same transakcje zderzą się znowu. Pętla bez końca zajęłaby też połączenie z puli.',
    33: 'Każda transakcja musiałaby umieć się powtórzyć, nawet ta, której nic nie grozi. To dodatkowy kod i czas. Lepiej włączyć go w tych kilku miejscach, gdzie reguła obejmuje wiele wierszy.',
    34: 'Transakcje działają równolegle, a przy groźnym układzie jedna dostaje 40001. Nikt nie stoi w kolejce, jak sugeruje nazwa. Czasem przerwie też transakcję, której nic nie groziło.',
    35: 'Czytający dostaje starszą wersję i nie przeszkadza piszącemu. UPDATE nie nadpisuje więc od razu, tylko dokłada nową. Stąd „zdjęcie” na REPEATABLE READ prawie nic nie kosztuje.',
    36: 'Długa transakcja wstrzymuje sprzątanie, bo może jeszcze potrzebować starych wersji. Tabela puchnie wtedy, choć wierszy nie przybywa. Zwykle robi to autovacuum w tle.',
    37: 'SELECT … FOR UPDATE. Dobre, gdy chętnych na ten sam wiersz jest wielu, bo kolejka jest tańsza niż ciągłe powtórki. „Pesymista” zakłada, że konflikt się zdarzy.',
    38: 'Zwykle przez numer wersji. Dobre, gdy konflikty są rzadkie, bo nikt na nikogo nie czeka. Mimo nazwy żadnej blokady w trakcie edycji nie ma.',
    39: 'Nikt nie powinien czekać na wiersz, bo ktoś poszedł po kawę. Transakcja otwarta przez 20 minut zajęłaby też połączenie. Wersja sprawdza konflikt dopiero przy zapisie.',
    40: 'Wersja musi pochodzić z chwili, gdy człowiek zobaczył dane. Odczyt przy zapisie dałby zawsze najnowszą i konfliktu nie byłoby widać. Zmienna statyczna jest wspólna dla wszystkich osób.',
    41: 'Licznik zmienia się zawsze o jeden, niezależnie od zegarów. Data ma skończoną dokładność, a serwery różne godziny. Numer sam niczego nie blokuje, tylko pozwala porównać.',
    42: 'Dostaniesz OptimisticLockException. Pokaż wtedy: „ktoś zmienił te dane”. Hibernate zwiększa numer przy każdej zmianie, a zero zmienionych wierszy uznaje za konflikt.',
    43: 'Metoda musi działać w transakcji, bo blokada żyje tylko do jej końca. Bez niej dostaniesz wyjątek albo ochronę na ułamek sekundy. @Version to drugi, optymistyczny sposób.',
    44: 'synchronized działa w jednym procesie Javy, a sklep ma zwykle kilka. W testach z jedną kopią wszystko gra. Reguły pilnuj tam, gdzie jest jedno źródło prawdy, czyli w bazie.',
    45: 'Każda trzyma to, czego potrzebuje druga. Baza wykrywa pętlę i przerywa jedną z nich, a druga kończy pracę. Wolne zapytanie skończy się samo, zakleszczenie nie.',
    46: 'Przy przelewach w obie strony nadawca bywa raz pierwszym, raz drugim kontem, więc „najpierw nadawca” nie daje stałej kolejności. Mniejszy numer jest zawsze ten sam dla obu.',
    47: 'Pojedynczy przypadek wystarczy ponowić. Częste wymagają zmiany kolejności. Baza zrobiła to, co mogła najlepszego: poświęciła jedną, by reszta ruszyła.',
    48: 'Blokady powstają wiersz po wierszu, więc obie dojdą do wierszy zajętych przez drugą. Zablokuj najpierw SELECT … ORDER BY id FOR UPDATE. Kolejność będzie wtedy wspólna.',
    49: 'W zakleszczeniu ktoś musi zostać przerwany, w zwykłej kolejce nie: pierwszy zatwierdzi i następny rusza. Dlatego pierwsze naprawiasz w kodzie, a drugie skracając transakcję.',
    50: 'Lepiej po 2 sekundach powiedzieć „spróbuj ponownie”, niż wisieć minutę. Cudzej blokady to nie zdejmuje, rezygnuje tylko czekający. W PostgreSQL domyślnie czeka się bez końca.',
    51: 'Nie da się zablokować wiersza, którego nie ma, a na REPEATABLE READ cudzego nowego wiersza też nie widać. Klucz działa zawsze, bo sprawdza przy zapisie. Złap błąd i napisz „login zajęty”.',
    52: 'Baza sama odrzuci nachodzący przedział, nawet przy dwóch zapisach naraz. W innych bazach zablokuj wiersz pokoju i dopiero wtedy sprawdź terminy. Podwójne sprawdzenie tylko zmniejsza szansę błędu.',
    53: 'Nie ma jednego wiersza z licznikiem, więc nie ma na czym postawić warunku. Zablokuj wspólny wiersz, np. osoby, żeby jej kliknięcia szły po kolei. Potem policz i zapisz.',
    54: 'Ta sama nazwa poziomu, inne zachowanie niż w PostgreSQL. Zdjęcie dotyczy tam odczytów, a UPDATE pracuje na najnowszej wersji. Zabezpiecz sam zapis, a nie licz na poziom.',
    55: 'PostgreSQL przerywał konflikt, a MySQL zapisuje ostatnią liczbę. Warunek w UPDATE, wersja i FOR UPDATE działają tak samo w obu bazach, więc od razu pisz jednym z nich.',
    56: 'Zwykły test robi kroki po kolei i nigdy nie trafi w groźną przerwę. Dwa połączenia i ręczny przeplot dają powtarzalny wynik, bez liczenia na szczęście. Tak działają przykłady z tej lekcji.',
    57: 'Powtarzaj rundy, startuj wątki razem i sprawdzaj regułę, np. sumę. Zielony wynik mówi tylko, że tym razem nikt się nie zderzył. Czerwony za to dowodzi błędu.',
    58: 'Np. saldo + wypłaty = 100 albo bilety <= miejsca. Kolejność wątków jest za każdym razem inna, więc nie ma czego porównywać. Dobra reguła nie zależy od tego, kto był pierwszy.',
    59: 'Transakcja trwa milisekundy, a rezerwacja jest zwykłą daną, która wygasa. Blokada na 10 minut zajęłaby połączenie na każdego płacącego i zniknęłaby po awarii aplikacji.',
    60: 'Warunek do_kiedy <= teraz pozwala przejąć miejsce bez sprzątania. Bazie nic nie trzeba cofać, bo rezerwacja była zatwierdzona. Dlatego termin zapisuj zawsze razem z osobą.',
    61: 'Uda się tylko jednej, a pozostałe dostaną błąd klucza i zrezygnują. synchronized działa w obrębie jednej kopii. Gotowe narzędzie do tego to ShedLock.',
    62: 'Każdy bierze inny wolny wiersz i nikt nie stoi w kolejce. Bez blokady dwie osoby wezmą to samo. Losowanie tylko zmniejsza szansę powtórki, a przy końcu kolejki prawie jej nie zmienia.',
    63: 'Zerwane połączenie to ROLLBACK, więc wiersz znów jest wolny. Nic nie trzeba sprzątać. Zadanie mogło jednak już coś zrobić na zewnątrz, więc powtórka musi być bezpieczna.',
    64: 'Długa transakcja szkodzi całej bazie: zajmuje połączenie i wstrzymuje sprzątanie. Po terminie zadanie może przejąć ktoś inny. Przy długiej pracy termin trzeba co jakiś czas przesuwać.',
    65: 'Każda osobno jest poprawna, a razem łamią regułę, np. pusty dyżur. Zgubiona aktualizacja dotyczy jednego wiersza, a tu są różne, więc baza na REPEATABLE READ nie widzi konfliktu.',
    66: 'Druga osoba poczeka i policzy dyżurnych jeszcze raz, po zmianie. Na READ COMMITTED zobaczy już jedną osobę i nie zejdzie. Dwa odczyty bez blokady nadal zostawiają przerwę.',
    67: 'Blokuje tylko to, co znalazł. Gdy przybywanie też szkodzi, blokuj wspólny wiersz-rodzic, np. dzień dyżuru. Wtedy i dodający, i schodzący stają w tej samej kolejce.',
    68: 'Przydatne, gdy tylko pilnujesz, by rodzic nie zniknął, np. klient podczas dodawania zamówienia. Kilka osób może trzymać ją naraz. FOR UPDATE wpuszcza tylko jedną.',
    69: 'Czekają tylko ci, którzy chcą zmienić wiersz albo też go zablokować. Strona sklepu działa więc normalnie w trakcie zakupu. Pokazana liczba wolnych miejsc może być już nieaktualna.',
    70: 'Zablokuje całą tabelę wiersz po wierszu i zatrzyma wszystkie zmiany. Podawaj dokładny warunek, najlepiej klucz główny. LIMIT też pomoże, ale wybierze przypadkowe wiersze.',
    71: 'InnoDB blokuje to, co przejrzy, a nie tylko to, co pasuje. Bez indeksu przegląda całą tabelę. Objaw: ktoś czeka na wiersz, którego nikt nie zmienia.',
    72: 'Blokada ma trwać milisekundy, a nie tyle, ile odpowiedź z internetu. Po odpowiedzi zablokuj, sprawdź, czy dane nadal pasują, i zapisz. Dłuższy czas czekania tylko wydłuży kolejkę.',
    73: '„Zdjęcie” nie obejmuje cudzych zmian, ale własne są zawsze widoczne. Inaczej nie dałoby się policzyć niczego na dopiero co dodanych wierszach. COMMIT jest potrzebny dopiero innym.',
    74: 'Odczyt nie blokuje zapisu, więc sklep działa. Przez godzinę zbierają się jednak stare wersje wierszy. Taki raport lepiej uruchomić na kopii do odczytu.',
    75: 'Ktoś zapisuje profil, a po odświeżeniu widzi stary i zapisuje drugi raz. Odczyt tuż po zapisie kieruj do głównej bazy. Dane są bezpieczne, tylko jeszcze nie dotarły.',
    76: 'Po usunięciu dalsze wiersze przesuwają się na wcześniejsze strony, a Ty idziesz już do następnej. Przy dodawaniu będą powtórki. Pomaga WHERE id > ostatnie albo jedna transakcja ze zdjęciem.',
    77: 'Wszystkie tabele pochodzą wtedy z jednej chwili i zamówienie nie wskaże klienta, którego nie ma w pliku. Tak działa pg_dump. Nocą też ktoś coś zapisuje, choćby zadania okresowe.',
    78: 'Transakcja już trwa, a poziomu w środku nie da się zmienić. Ostrzeżenia zwykle nie ma, więc łatwo uwierzyć, że działa. Poziom ustaw tam, gdzie transakcja się zaczyna.',
    79: 'Każda próba potrzebuje nowej transakcji, a wewnątrz metody trwa wciąż ta przerwana. Pomaga @Retryable na metodzie wywoływanej z innej klasy. Repozytorium zna tylko jeden krok.',
    80: 'Skończy się dopiero przy COMMIT, ROLLBACK albo zerwaniu połączenia. Dlatego ustawia się limity po stronie bazy i puli. Koniec UPDATE niczego nie zwalnia.',
    81: 'Zobaczysz numer sesji, jej zapytanie i od kiedy trwa transakcja. Szukaj tej, która sama na nikogo nie czeka, bo ona zaczyna kolejkę. EXPLAIN mówi o planie, a nie o blokadach.',
    82: 'Służy do tego pg_terminate_backend(pid). Zostanie cofnięta tylko ta transakcja, a reszta ruszy. Potem szukasz miejsca w kodzie bez COMMIT. Większa pula dołożyłaby jedynie czekających.',
    83: 'Zbieraj w pamięci i zapisuj co kilka sekund albo rozbij licznik na kilka wierszy i sumuj przy odczycie. Szybszy serwer niewiele pomoże, bo wiersz i tak zmienia jedna osoba naraz.',
    84: 'ROLLBACK cofnie też licznik, więc numer się nie zmarnuje. Ceną jest kolejka przy wystawianiu faktur. IDENTITY robi dziury, a MAX + 1 potrafi dać dwóm osobom to samo.',
    85: 'Obie widzą to samo maksimum, bo żadna jeszcze nie zapisała. UNIQUE zatrzyma drugą błędem i to dobre zabezpieczenie. Po usunięciu ostatniej faktury numer wróciłby też drugi raz.',
    86: 'Konflikt wykrywany jest tylko na tym samym wierszu, a tu każda transakcja zmienia inny. SERIALIZABLE śledzi także to, co przeczytano. Krótki czas zmniejsza ryzyko, ale go nie usuwa.',
    87: 'Za drugim razem zmienia zero wierszy, więc nie wyślesz drugiego e-maila. Warunek na poprzedni stan pilnuje też kolejności: anulowanego zamówienia nie da się już opłacić.',
    88: 'Każda wpłata to nowy INSERT, a dwa INSERT sobie nie przeszkadzają. Odczyt salda jest za to droższy, bo trzeba sumować. Pilnowanie salda przy wypłacie nadal wymaga blokady.',
    89: 'Stała kolejność blokad nie pozwala na zakleszczenie: obie transakcje zaczną od tego samego konta. Saldo się zmienia, a nadawca i odbiorca zamieniają się rolami.',
    90: 'Dodaj, co każdy dopuszcza i jaki jest domyślny w Twojej bazie. Pesymistyczny i optymistyczny to sposoby blokowania, a nie poziomy. Przykład z kamerą i zdjęciem dobrze się opowiada.',
    91: 'Pierwszy zmienia COUNT(*), drugi saldo konkretnego konta. Podaj oba na jednym przykładzie: ktoś dodał konto i ktoś zmienił kwotę. Fantomem jest też wiersz, który zniknął.',
    92: 'Wspomnij, że blokada w Javie nie działa przy dwóch kopiach aplikacji. SELECT i if zostawiają przerwę, w którą ktoś się wciśnie. Dodaj CHECK jako drugie zabezpieczenie.',
    93: 'Przy tłoku na jednym wierszu tę samą pracę trzeba by powtarzać wiele razy. Im jest droższa, tym bardziej opłaca się kolejka. „Zawsze” w takiej odpowiedzi zwykle obniża ocenę.',
    94: 'READ COMMITTED pozwala nadpisać cudzy wynik gotową liczbą, i to bez błędu. Pozostałe zdania są prawdziwe. Zapis zabezpieczasz warunkiem, blokadą albo wersją.',
    95: 'Między sumą a listą ktoś dodał zamówienie. Zły typ kwoty dawałby różnicę zawsze, a nie czasem. Jedna transakcja REPEATABLE READ albo jedno zapytanie rozwiąże sprawę.',
    96: 'Trzy osoby zobaczyły wolne miejsce, zanim ktoś inny zapisał swoje. Dodaj warunek do UPDATE, a do tego CHECK (wolne >= 0) jako ostatnią linię obrony.',
    97: 'Druga osoba dostanie informację i odświeżone dane, zamiast skasować pracę pierwszej. Częstszy zapis tylko szybciej nadpisze cudze zmiany. Dobrze jest pokazać, które pola się różnią.',
    98: 'Odczyt sprzed blokady może być już nieaktualny, a na nim oparłbyś decyzję. Dlatego blokada jest pierwsza, a COMMIT, który ją zwalnia, ostatni. W środku nie czekaj na inne serwery.',
    99: 'Gdy umiesz go pokazać w teście, wiesz też, czy poprawka działa. Bez tego zmieniasz kod na ślepo, a wyścig tylko pojawia się rzadziej. Najwyższy poziom wszędzie da nowe błędy.',
    100: 'Warunek w UPDATE, blokada albo wersja, a do tego gotowość do powtórki. Sama transakcja nie wystarcza, bo dwie poprawne potrafią razem sprzedać jeden bilet dwa razy.',
  },
};

module.exports.nowe = [
  { po: 7, h: 'Skąd baza bierze stare dane', t: 'Na `REPEATABLE READ` widzisz stan sprzed chwili, choć ktoś już zapisał nowy. Gdzie leży ten stary?\n\nPostgreSQL i H2 nie nadpisują wiersza od razu. Zapisują jego nową wersję, a starą zostawiają, dopóki ktoś może jej potrzebować. Każda wersja ma znaczek, która transakcja ją utworzyła. Zapytanie wybiera najnowszą wersję, którą wolno mu zobaczyć:\n\n1. na `READ COMMITTED` granicą jest początek bieżącego zapytania,\n2. na `REPEATABLE READ` granicą jest początek pierwszego zapytania w transakcji.\n\nNazywa się to MVCC, czyli wiele wersji naraz. Największy zysk: kto czyta, nie czeka na tego, kto pisze, i odwrotnie. Raport może liczyć się godzinę, a sklep dalej sprzedaje.\n\nJest też koszt. Transakcja otwarta przez cały dzień każe bazie trzymać wszystkie wersje z tego dnia. Tabela puchnie, choć wierszy nie przybywa. Dlatego nawet sam odczyt trzeba kiedyś zakończyć.' },
  { po: 8, h: 'Prześledź to sam: ten sam raport na dwóch poziomach', t: 'Połączenie A liczy raport, a B między dwoma pytaniami A zmienia dane i zatwierdza. Powtarzamy to na obu poziomach.\n\n1. **`READ COMMITTED`**: drugi odczyt kwoty jest inny. Pojawia się też nowy wiersz, czyli fantom.\n2. **`REPEATABLE READ`**: oba odczyty takie same. A widzi jedną chwilę.\n3. **Po `COMMIT`** nowa transakcja A widzi już wszystko.\n4. **Zapis na starym zdjęciu.** A próbuje zmienić wiersz, który B zmienił w międzyczasie. Na `REPEATABLE READ` baza odmawia kodem 40001. Lepsza odmowa niż ciche nadpisanie.\n\nPolecenia idą z jednego wątku, raz przez A, raz przez B. Taki test daje za każdym razem ten sam wynik i nie potrzebuje żadnego czekania. Tak samo odtwórz wyścig ze swojej aplikacji.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:poziomy;DB_CLOSE_DELAY=-1";

static String raport(Connection c) throws SQLException {
    try (Statement s = c.createStatement();
         ResultSet r = s.executeQuery("SELECT SUM(kwota), COUNT(*) FROM zamowienia")) {
        r.next();
        return "suma " + r.getInt(1) + ", wierszy " + r.getInt(2);
    }
}

static String zmien(Connection c, String sql) {
    try (Statement s = c.createStatement()) {
        return "wiersze: " + s.executeUpdate(sql);
    } catch (SQLException e) {
        return "odmowa " + e.getSQLState();
    }
}

try (Connection a = DriverManager.getConnection(ADRES); Connection b = DriverManager.getConnection(ADRES)) {
    zmien(b, "CREATE TABLE zamowienia (nr INT PRIMARY KEY, kwota INT)");
    for (var poziom : List.of(Connection.TRANSACTION_READ_COMMITTED, Connection.TRANSACTION_REPEATABLE_READ)) {
        zmien(b, "DELETE FROM zamowienia");
        zmien(b, "INSERT INTO zamowienia VALUES (1, 100), (2, 200)");
        a.setTransactionIsolation(poziom);
        a.setAutoCommit(false);
        System.out.println(poziom == Connection.TRANSACTION_READ_COMMITTED ? "READ COMMITTED" : "REPEATABLE READ");
        System.out.println("  A, pierwszy raz: " + raport(a));
        zmien(b, "UPDATE zamowienia SET kwota = 150 WHERE nr = 1");
        zmien(b, "INSERT INTO zamowienia VALUES (3, 50)");
        System.out.println("  A, drugi raz:    " + raport(a));
        System.out.println("  A zmienia nr 1:  " + zmien(a, "UPDATE zamowienia SET kwota = kwota + 1 WHERE nr = 1"));
        a.rollback();
        System.out.println("  A, od nowa:      " + raport(a));
        a.rollback();
        a.setAutoCommit(true);
    }
}
// READ COMMITTED
//   A, pierwszy raz: suma 300, wierszy 2
//   A, drugi raz:    suma 400, wierszy 3
//   A zmienia nr 1:  wiersze: 1
//   A, od nowa:      suma 400, wierszy 3
// REPEATABLE READ
//   A, pierwszy raz: suma 300, wierszy 2
//   A, drugi raz:    suma 300, wierszy 2
//   A zmienia nr 1:  odmowa 40001
//   A, od nowa:      suma 400, wierszy 3`,
    grafika: { plik: 't-bilet', svg: ['tabele', { title: 'Jeden bilet, dwie osoby', alt: 'Tabela czterech chwil. Ala i Olek czytają, że jest jeden wolny bilet. Oba programy odejmują jeden w Javie. Ala zapisuje zero i dostaje bilet. Olek też zapisuje zero i też dostaje bilet. Sprzedano dwa bilety na jedno miejsce.', note: 'Liczba w bazie wygląda poprawnie: zero. Tym trudniej zauważyć błąd.', tables: [{ name: 'Odczytaj, policz w Javie, zapisz', cols: ['chwila', 'Ala', 'Olek', 'wolne w bazie'], rows: [['1', 'czyta: 1', 'czyta: 1', '1'], ['2', 'liczy: 1 - 1 = 0', 'liczy: 1 - 1 = 0', '1'], ['3', 'zapisuje 0, ma bilet', '-', '0'], ['4', '-', 'zapisuje 0, ma bilet', '0']], cell: { '2,1': 'ok', '3,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: dwadzieścia osób, pięć biletów', t: 'Dwadzieścia osób kupuje jednocześnie, a biletów jest pięć. Sprawdzamy trzy sposoby z tej lekcji. Każdy ma dać dokładnie pięć sprzedanych.\n\n1. **Warunek w `UPDATE`** jest najkrótszy. Baza sama ustawia chętnych w kolejce, a zero zmienionych wierszy znaczy „nie ma już biletów”.\n2. **`FOR UPDATE`** przydaje się, gdy między odczytem a zapisem musisz coś jeszcze sprawdzić w Javie. Inni czekają, aż skończysz.\n3. **Numer wersji** nie każe czekać nikomu. Kto był wolniejszy, zmienił zero wierszy, czyta jeszcze raz i próbuje ponownie. Przy dużym tłoku prób jest dużo, więc ten sposób lepiej pasuje do formularzy niż do biletów.\n4. **Każda próba** to nowa transakcja, od pierwszego odczytu. Powtarzanie samego zapisu ze starą wersją nigdy by się nie udało.\n5. **Kontrola na końcu**: liczba biletów w tabeli, a nie tylko to, co twierdzi program.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:bilety;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=20000";

interface Sposob { boolean kup(Connection c) throws SQLException; }

static int zmien(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement()) { return s.executeUpdate(sql); }
}

static int[] stan(Connection c, String koniec) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT wolne, wersja FROM koncert" + koniec)) {
        r.next();
        return new int[]{r.getInt(1), r.getInt(2)};
    }
}

static boolean warunek(Connection c) throws SQLException {
    return zmien(c, "UPDATE koncert SET wolne = wolne - 1 WHERE wolne > 0") == 1;
}

static boolean blokada(Connection c) throws SQLException {
    int wolne = stan(c, " FOR UPDATE")[0];                     // inni czekają tutaj
    if (wolne == 0) return false;
    zmien(c, "UPDATE koncert SET wolne = " + (wolne - 1));
    return true;
}

static boolean wersja(Connection c) throws SQLException {
    while (true) {
        int[] s = stan(c, "");
        if (s[0] == 0) return false;
        if (zmien(c, "UPDATE koncert SET wolne = " + (s[0] - 1) + ", wersja = wersja + 1 WHERE wersja = " + s[1]) == 1) {
            return true;
        }
        c.rollback();                                         // ktoś był szybszy: czytamy od nowa
    }
}

static long sprzedaj(Sposob sposob) throws Exception {
    Callable<Boolean> klient = () -> {
        try (Connection c = DriverManager.getConnection(ADRES)) {
            c.setAutoCommit(false);
            boolean udane = sposob.kup(c);
            if (udane) zmien(c, "INSERT INTO bilety VALUES (1)");
            c.commit();
            return udane;
        }
    };
    long ile = 0;
    try (ExecutorService pula = Executors.newFixedThreadPool(20)) {
        for (Future<Boolean> f : pula.invokeAll(Collections.nCopies(20, klient))) if (f.get()) ile++;
    }
    return ile;
}

try (Connection c = DriverManager.getConnection(ADRES)) {
    zmien(c, "CREATE TABLE koncert (id INT PRIMARY KEY, wolne INT, wersja INT)");
    zmien(c, "CREATE TABLE bilety (koncert INT)");
    zmien(c, "INSERT INTO koncert VALUES (1, 5, 1)");
    Map<String, Sposob> sposoby = new LinkedHashMap<>();
    sposoby.put("warunek w UPDATE", w -> warunek(w));
    sposoby.put("FOR UPDATE", w -> blokada(w));
    sposoby.put("numer wersji", w -> wersja(w));
    for (var s : sposoby.entrySet()) {
        zmien(c, "UPDATE koncert SET wolne = 5");
        zmien(c, "DELETE FROM bilety");
        long udane = sprzedaj(s.getValue());
        try (Statement st = c.createStatement(); ResultSet r = st.executeQuery("SELECT COUNT(*) FROM bilety")) {
            r.next();
            System.out.println(s.getKey() + ": udane " + udane + ", bilety " + r.getInt(1) + ", wolne " + stan(c, "")[0]);
        }
    }
}
// warunek w UPDATE: udane 5, bilety 5, wolne 0
// FOR UPDATE: udane 5, bilety 5, wolne 0
// numer wersji: udane 5, bilety 5, wolne 0` },
  { po: 9, h: 'Trudniejszy przypadek: dwoje lekarzy schodzi z dyżuru', t: 'Reguła szpitala: na dyżurze musi zostać przynajmniej jeden lekarz. Są dwie osoby i obie klikają „kończę” w tej samej chwili.\n\nKażda transakcja sprawdza: „jest nas dwoje, mogę zejść” i zmienia **swój** wiersz. Nikt nikogo nie nadpisuje, więc nie ma konfliktu na jednym wierszu. Warunek w `UPDATE` ani numer wersji nic tu nie zauważą. Po obu `COMMIT` na dyżurze nie ma nikogo. Taki błąd nazywa się przekrzywionym zapisem (po angielsku write skew).\n\nSą dwa lekarstwa:\n\n1. **PostgreSQL i `SERIALIZABLE`**: baza zauważy zależność i jedną z transakcji przerwie kodem 40001. Trzeba ją powtórzyć.\n2. **Wspólny wiersz do blokowania.** Obie osoby muszą najpierw zablokować ten sam wiersz, np. dyżur. Druga poczeka, policzy jeszcze raz i zobaczy, że jest sama. Działa w każdej bazie.\n\nW kodzie druga osoba ma krótki limit czekania. Dzięki temu wszystko dzieje się w jednym wątku i zawsze tak samo.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:dyzur;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=200";

static int liczba(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
        r.next();
        return r.getInt(1);
    }
}

static int naDyzurze(Connection c) throws SQLException {
    return liczba(c, "SELECT COUNT(*) FROM lekarze WHERE dyzur");
}

static void zejdz(Connection c, String kto) throws SQLException {
    try (Statement s = c.createStatement()) {
        s.executeUpdate("UPDATE lekarze SET dyzur = FALSE WHERE imie = '" + kto + "'");
    }
}

try (Connection ala = DriverManager.getConnection(ADRES); Connection olek = DriverManager.getConnection(ADRES);
     Statement s = ala.createStatement()) {
    s.execute("CREATE TABLE lekarze (imie VARCHAR(20) PRIMARY KEY, dyzur BOOLEAN)");
    s.execute("INSERT INTO lekarze VALUES ('Ala', TRUE), ('Olek', TRUE)");
    s.execute("CREATE TABLE dyzury (id INT PRIMARY KEY)");
    s.execute("INSERT INTO dyzury VALUES (1)");
    ala.setAutoCommit(false);
    olek.setAutoCommit(false);

    boolean alaMoze = naDyzurze(ala) > 1, olekMoze = naDyzurze(olek) > 1;     // oboje widzą dwoje
    if (alaMoze) zejdz(ala, "Ala");
    if (olekMoze) zejdz(olek, "Olek");
    ala.commit();
    olek.commit();
    System.out.println("bez blokady zostało: " + naDyzurze(ala));

    s.executeUpdate("UPDATE lekarze SET dyzur = TRUE");
    ala.commit();
    String blokada = "SELECT id FROM dyzury WHERE id = 1 FOR UPDATE";
    liczba(ala, blokada);
    if (naDyzurze(ala) > 1) zejdz(ala, "Ala");
    try {
        liczba(olek, blokada);
    } catch (SQLException e) {
        System.out.println("Olek czeka na Alę, limit: " + e.getSQLState());
        olek.rollback();
    }
    ala.commit();
    liczba(olek, blokada);                                                    // teraz wolne
    System.out.println("Olek widzi na dyżurze: " + naDyzurze(olek) + ", schodzi: " + (naDyzurze(olek) > 1));
    olek.commit();
    System.out.println("z blokadą zostało: " + naDyzurze(ala));
}
// bez blokady zostało: 0
// Olek czeka na Alę, limit: HYT00
// Olek widzi na dyżurze: 1, schodzi: false
// z blokadą zostało: 1` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **40001, `could not serialize access`.** Konflikt na wyższym poziomie. Powtórz całą transakcję.\n- **40P01, `deadlock detected`.** Dwie transakcje blokują wiersze w odwrotnej kolejności. Ustal jedną, np. rosnąco po numerze.\n- **Sprzedano więcej biletów, niż było.** Liczenie w Javie między odczytem a zapisem.\n- **Zmiana kolegi zniknęła po moim „Zapisz”.** Zabrakło numeru wersji.\n- **`OptimisticLockException`.** Wersja zadziałała. Pokaż człowiekowi obie treści, zamiast nadpisywać.\n- **Zapytanie wisi, choć jest proste.** Czeka na blokadę. Sprawdź `pg_stat_activity`.\n- **`Lock wait timeout exceeded`.** Ktoś trzyma blokadę za długo, często w zapomnianym oknie konsoli bez `COMMIT`.\n- **Suma nie pasuje do listy pod spodem.** Dwa zapytania z dwóch różnych chwil.\n- **W testach dobrze, na produkcji czasem źle.** Test ma jedno połączenie.\n- **Kilka kopii aplikacji robi to samo zadanie.** Bierz zadania przez `FOR UPDATE SKIP LOCKED`.' },
];
