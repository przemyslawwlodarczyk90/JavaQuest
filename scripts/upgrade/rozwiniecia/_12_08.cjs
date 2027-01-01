// 12/08 Transakcje: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Przelew to dwie zmiany: odjąć jednej osobie i dodać drugiej. Co, jeśli program padnie dokładnie pomiędzy? Transakcja sprawia, że zapiszą się **obie zmiany albo żadna**.\n\nPo tej lekcji będziesz umieć:\n\n- wskazać, gdzie transakcja ma się zacząć i skończyć,\n- obsłużyć błąd tak, by nikt nie pomyślał, że zapis się udał,\n- powiedzieć, co widzą w tym czasie inni użytkownicy,\n- pogodzić bazę z e-mailem i cudzym serwerem.' },
    2: { t: 'Transakcja to grupa zmian traktowana jak jedna:\n\n- `commit`: zapisz wszystko na stałe,\n- `rollback`: cofnij wszystko.\n\nW jednej transakcji mogą być zmiany w wielu tabelach. Nie obejmuje ona jednak świata poza bazą: wysłanego e-maila nie cofnie.\n\nJej cechy opisuje skrót **ACID**: atomowość (wszystko albo nic), spójność (reguły tabel są zachowane), izolacja (inni nie widzą połowy pracy) i trwałość (po `commit` dane przetrwają awarię).' },
    3: { t: 'Wkładasz do koszyka chleb, mleko i ser. Dopóki nie zapłacisz, możesz odstawić wszystko i wyjść z niczym.\n\n- Zapłata to `commit`. Dzieje się raz i nie da się jej cofnąć, można tylko zrobić zwrot.\n- Odstawienie całego koszyka to `rollback`.\n- Inni klienci nie widzą twoich zakupów, dopóki nie zapłacisz.' },
    4: { t: 'Trzecie jest zdradliwe, bo nikt nie zdecydował, co ma się stać. Wynik zależy wtedy od puli połączeń: jedna zmianę zatwierdzi, a inna cofnie:' },
    5: { t: '`inTransaction` samo wykona `commit`, a gdy z bloku wyleci wyjątek, `rollback`. Saldo sprawdzasz **przed** zmianą i na świeżo odczytanych danych, a nie na liczbie z formularza:' },
    6: { t: 'Tak wygląda ten sam program bez pomocniczej metody. Spotkasz go w starszym kodzie. `isActive()` chroni przed drugim wyjątkiem, który zasłoniłby pierwszy:' },
    7: { t: 'Metoda, która wykonuje **całe zadanie** użytkownika, np. „przelej” albo „złóż zamówienie”.\n\nMetody pomocnicze dostają gotową sesję i same nic nie zatwierdzają. Wywołanie `factory.inTransaction` w środku innego tworzy **drugą, niezależną** transakcję: jej zmiany zostaną, nawet gdy pierwsza się cofnie.\n\nDwa niezależne zadania, np. rejestracja i raport, to dwie transakcje. Błąd jednego nie powinien kasować drugiego.' },
    8: { t: 'Domyślnie (`READ COMMITTED`) inni widzą tylko zatwierdzone zmiany.\n\n- Dwa odczyty w jednej transakcji mogą się jednak różnić, bo ktoś mógł coś zatwierdzić pomiędzy nimi.\n- `REPEATABLE READ` daje przez całą transakcję ten sam obraz danych.\n- Gdy dwie osoby zmieniają ten sam wiersz, druga **czeka** na pierwszą.\n- Gdy dwie transakcje czekają na siebie nawzajem, jest **zakleszczenie**. Baza przerywa jedną z nich, a ty powtarzasz całe zadanie.\n\nSama transakcja nie chroni przed nadpisaniem cudzej zmiany. Do tego służy blokada, `@Version` albo `UPDATE` z warunkiem.' },
    9: { t: 'W Springu piszesz `@Transactional` nad metodą. Domyślnie cofa ona zmiany po `RuntimeException`, ale po zwykłym `Exception` robi **commit**. Zmienia to `rollbackFor = Exception.class`.\n\nAdnotacja działa tylko przy wywołaniu z zewnątrz obiektu. Metoda wołająca inną metodę tej samej klasy omija pośrednika Springa i transakcji nie będzie.' },
    10: { t: '- Wywołanie sklepu z płatnościami **w środku** transakcji: blokady i połączenie czekają razem z tobą. Najpierw zapisz, potem dzwoń.\n- E-mail przed `commit`: może opisywać zamówienie, którego nie będzie.\n- Obiekty w pamięci po `rollback` **nadal mają zmienione pola**. Odczytaj je od nowa.\n- `return false` po zmianie pola: bez wyjątku nastąpi `commit`.\n- Jedna transakcja na cały dzień pracy: długie blokady i dużo pamięci.' },
    11: { t: 'Po błędzie bazy Hibernate może tylko cofnąć całość. Tu nikt się o tym nie dowie, bo wyjątek został połknięty, a metoda skończyła się normalnie:' },
    12: { t: 'Wtedy wiadomo, że cofnięto wszystko, i można powiedzieć to użytkownikowi. Dobra wiadomość mówi też, co stało się z jego danymi:' },
    13: { t: '- Zapis, zmiana, usunięcie: **zawsze**. Bez niej `persist` może nic nie zapisać i nie zgłosić błędu.\n- Kilka odczytów, które mają do siebie pasować, np. raport: tak.\n- Jeden odczyt: zadziała bez niej, ale w Springu i tak zwykle dodaje się `readOnly = true`.\n\nFormularz edytowany 15 minut to **dwie** krótkie transakcje: odczyt i zapis. Nie trzymaj jednej przez cały czas.' },
    15: { t: '- Jedno zadanie użytkownika to jedna krótka transakcja.\n- Wyjątki łap na zewnątrz i nie ukrywaj ich.\n- Po `rollback` zacznij od nowej sesji i świeżych danych.\n- E-maile i cudze serwery zostaw na czas po `commit`.\n- Zawsze przetestuj wariant z błędem w połowie.' },
  },
  o: {
    4: { D: 'Nic, program kończy się wyjątkiem' },
    7: { C: 'W metodzie @PrePersist', D: 'W konstruktorze encji' },
    9: { A: 'Niech wywoła factory.inTransaction', C: 'Niech sama zrobi commit na końcu', D: 'Niech otworzy sesję i ją zwróci' },
    10: { A: 'Encja Order w konstruktorze', C: 'Kontroler, przed odczytem żądania' },
    12: { D: 'Zacznie się nowa transakcja' },
    14: { A: 'Bo rollback jest wolny', B: 'Bo bez tego nie zadziała close', C: 'Bo isActive sam cofa zmiany' },
    17: { A: 'Tych samych obiektów i tej samej sesji', C: 'Tej samej sesji po clear', D: 'Drugiego commit na tej samej transakcji' },
    18: { A: 'Zmienią się oba portfele', B: 'Zwróci 0 zmienionych wierszy', C: 'Zmiana poczeka na najbliższą transakcję' },
    20: { D: 'Tak, bo flush zatwierdza zmiany na dysku' },
    21: { C: 'Nikt nie czyta, dopóki trwa zapis' },
    23: { B: 'Odczyt danych z pamięci sesji', C: 'Odczyt bez transakcji', D: 'Odczyt wiersza po jego usunięciu' },
    24: { A: 'Baza odświeża dane co kilka sekund', B: 'Sesja pomyliła dwa obiekty', D: 'Pierwsze zapytanie nie było zatwierdzone' },
    26: { C: 'Jedna transakcja READ COMMITTED' },
    27: { B: 'Nie pozwala zapisywać danych', C: 'Wyłącza indeksy w tabelach', D: 'Hibernate obsługuje tylko dwa poziomy' },
    28: { B: 'Od razu zgłosi wyjątek', D: 'Zmieni wiersz, a baza połączy obie wersje' },
    30: { A: 'Transakcja bez commit', B: 'Brak wolnych połączeń w puli', C: 'Wiersz zablokowany przez jedną długą transakcję' },
    31: { B: 'Dodać flush po każdym portfelu', C: 'Blokować najpierw portfel z większym saldem', D: 'Użyć osobnej sesji dla każdego portfela' },
    32: { A: 'Zwiększyć limit czasu bazy', B: 'Wywołać commit jeszcze raz', D: 'Dokończyć brakującą część w tej samej sesji' },
    33: { A: 'Nic, baza i tak czeka', C: 'Serwer płatności zobaczy niezatwierdzone dane', D: 'Hibernate po chwili sam zrobi commit' },
    34: { C: 'Po flush, przed commit' },
    35: { B: 'Wysłać e-mail tuż przed commit', C: 'Wysłać go w @PrePersist', D: 'Powtórzyć całą transakcję po restarcie' },
    36: { A: 'Tabela nie ma klucza głównego', B: 'Wiadomość zapisują dwie transakcje', D: 'Baza po awarii odtwarza każdy zatwierdzony wiersz podwójnie' },
    38: { B: 'W dwóch wątkach naraz', C: 'Bez różnicy, transakcja pilnuje też plików' },
    39: { B: 'Rollback zatwierdzonej transakcji', C: 'Powtórzenie nieudanej transakcji', D: 'Commit po usunięciu błędu' },
    40: { A: 'Do przyspieszania wielu SELECT', B: 'Do zapisu historii zmian tabel', D: 'Do blokowania kilku tabel naraz' },
    41: { C: 'Zostawi transakcję otwartą', D: 'Powtórzy metodę' },
    42: { A: 'B musi zwracać wynik', B: 'B powinna być prywatna', C: 'Spring pozwala na jedną taką metodę w klasie' },
    43: { B: 'Odczyt widzi cudze niezatwierdzone zmiany', C: 'Zmiana pola kończy się wyjątkiem', D: 'Metoda działa bez połączenia z bazą' },
    44: { D: 'Po jednej na każde zapytanie' },
    45: { A: 'Zawsze, gdy metoda zapisuje', D: 'Gdy metoda ma działać szybciej' },
    46: { A: 'Zostanie, bo był zapisany wcześniej', B: 'Zostanie, jeśli wykonano flush', C: 'Zapisze się przy następnym commit' },
    47: { B: 'Każdy zapis otwiera nową fabrykę', C: 'Hibernate odczytuje opis tabel po commit', D: 'Baza blokuje tabelę po każdym commit' },
    48: { A: 'Osobna transakcja na każdy wiersz', B: 'Jedna na cały import', D: 'Bez transakcji, z samym flush' },
    49: { A: 'Tuż przed commit', D: 'Przy budowie fabryki' },
    50: { A: 'Aby baza szybciej wykonała SELECT', B: 'Aby powtórzyć ją automatycznie', C: 'Aby commit wykonał się po 5 sekundach' },
    52: { A: 'Bo HQL działa bez blokad', B: 'Bo Hibernate sam ponawia', D: 'Bo takie polecenie blokuje całą tabelę' },
    53: { A: 'Nic złego, transakcje ich pilnują', D: 'Saldo wyniesie -60' },
    54: { A: 'NOT NULL na kolumnie balance', B: 'UNIQUE (id, balance)', C: 'DEFAULT 0' },
    55: { B: 'Automatyczny zapis zmian', C: 'Aktualność danych', D: 'Autoryzacja użytkownika' },
    56: { A: 'Wiersza nie da się już zmienić', B: 'Transakcja nie ma limitu czasu', D: 'Dane zostają w pamięci sesji' },
    58: { C: 'Oba, jeśli używały tej samej sesji' },
    60: { D: 'Powstaje na zewnątrz, a obsługuje go encja' },
    66: { A: 'Aby rollback się wykonał', B: 'Aby sesja się zamknęła', C: 'Aby transakcja ruszyła jeszcze raz' },
    67: { D: 'Wyjątek zostanie połknięty' },
    68: { A: 'Tak, wtedy nikt nie zmieni danych', B: 'Tak, ale tylko do odczytu', D: 'Nie, wystarczy jedna transakcja przy odczycie' },
    69: { D: 'Dwa: do odczytu i zapisu' },
    70: { A: 'Nic, pula poda kolejne', B: 'Transakcje połączą się w jedną', C: 'Baza cofnie wszystkie zewnętrzne transakcje' },
    71: { B: 'Dłuższa transakcja', C: 'Wyłączenie przycisku na stronie', D: 'Sprawdzenie salda dwa razy' },
    72: { A: 'Sprawdzić, że w kodzie jest rollback', D: 'Sprawdzić pola obiektów po wyjątku' },
    73: { C: 'Błąd w zapytaniu SELECT', D: 'NullPointerException w serwisie' },
    74: { A: 'Zwiększyć pulę połączeń', B: 'Dodać brakujący klucz główny', C: 'Oznaczyć encje jako Serializable' },
    75: { B: 'Nie, wyjątek cofa transakcję', C: 'Tak, ale bez pozycji', D: 'Zależy od rodzaju wyjątku' },
    76: { A: 'Transakcja nigdy się nie cofnie', B: 'Exception nie obejmuje błędów Hibernate', D: 'Metoda nie zamknie sesji' },
    79: { B: 'Dodać flush przed return false', C: 'Zamienić fromTransaction na inTransaction', D: 'Odczytać portfel drugi raz' },
    80: { A: 'Kopia zapasowa tabeli', B: 'Ostatni udany commit', D: 'Zapis stanu obiektów w sesji' },
    81: { D: 'Nie, bo Hibernate zna tylko jedną bazę' },
    82: { A: 'Nic, liczy się wynik', B: 'Raport powinien być encją', C: 'Metoda nie zwraca numeru transakcji' },
    83: { B: 'Zapis wpisu „przelew wykonany”', D: 'Wywołanie flush' },
    84: { A: 'Formularz przysyła tylko tekst', B: 'Hibernate nie przyjmie takiej liczby', D: 'Saldo z formularza jest zaokrąglone' },
    85: { A: 'Czy statystyki nie są zepsute', C: 'Czy encje mają @Version', D: 'Czy pula ma 5000 połączeń' },
    86: { B: 'Nic, zmiany czekają na decyzję', C: 'rollback, a wyjątek zostanie połknięty' },
    87: { B: 'Niczym, commit to nowsza nazwa', D: 'flush działa w sesji, commit w fabryce' },
    88: { A: 'AUTO, COMMIT, MANUAL', B: 'REQUIRED, REQUIRES_NEW, SUPPORTS', D: 'OPTIMISTIC, PESSIMISTIC_READ, PESSIMISTIC_WRITE i NONE' },
    89: { A: 'Wyślę go zaraz po persist', C: 'Wyślę go po flush', D: 'Wyślę go w osobnym wątku' },
    90: { C: 'begin, zmiany, close, commit' },
    91: { D: 'Zatrzyma się na błędnym, a reszta zostanie' },
    92: { A: 'Wyższy poziom izolacji', B: 'Drugi indeks na liczniku', D: 'Większa pula połączeń' },
    93: { C: 'Tak, do końca transakcji czytającego', D: 'Tylko gdy wiersz jest duży' },
    94: { A: 'Dodatkowy flush w środku', B: 'Osobne zapytanie dla każdego wiersza', C: 'Odczyt całej tabeli na początku' },
    95: { B: 'Rollback cofa wszystkie polecenia', C: 'Zmiany czekają na flush', D: 'Hibernate zgłosi błąd przy starcie' },
    96: { A: 'Jedna, bo to jedna metoda', B: 'Żadna, wystarczy flush', D: 'Jedna, z dwoma commit' },
    97: { A: 'Trzy wątki nie zdążyły ruszyć', C: 'Baza cofnęła trzy transakcje i to zgłosiła', D: 'Saldo odczytano przed końcem testu' },
    98: { A: '„Operacja zakończona”', C: '„Wystąpił nieznany błąd, spróbuj później”' },
    100: { A: 'Im dłuższa transakcja, tym bezpieczniej', B: 'Transakcja jest potrzebna tylko przy pieniądzach', D: 'Każde polecenie SQL ma własną transakcję' },
  },
  w: {
    1: 'Dzięki temu nie ma przelewu, w którym pieniądze tylko zniknęły. Transakcja nie zapobiega błędom, tylko sprząta po nich. Inni nadal mogą używać bazy, a szybkość zapisu to osobna sprawa.',
    2: 'Dopiero commit sprawia, że zmiany przetrwają i zobaczą je inni. flush wysyła polecenia, więc wygląda podobnie, ale do commit można je jeszcze cofnąć. begin tylko otwiera transakcję.',
    3: 'Cofane jest wszystko od begin, a nie samo ostatnie polecenie. Zmiany z wcześniejszych, już zatwierdzonych transakcji zostają. Do cofnięcia tylko części pracy służy savepoint, rzadko używany.',
    4: 'Wyjątek wyleciał z bloku, więc inTransaction zrobiło rollback i saldo wróciło do 100. Potem przekazało go dalej, a program złapał go na zewnątrz i działa. To wzorcowa obsługa błędu.',
    5: 'Wyjątek złapano w środku, więc inTransaction o niczym nie wie i robi commit. To zwykły wyjątek z kodu, a nie błąd bazy, dlatego zapis się udaje. Zastanów się zawsze, czy pominięcie było świadome.',
    6: 'Po błędzie bazy transakcja nadaje się tylko do cofnięcia, więc zmiana salda też przepadła. Metoda zakończyła się jednak bez wyjątku i nikt się o tym nie dowiedział. Porównaj to z pytaniem o drobny wyjątek.',
    7: 'Na zewnątrz wiadomo już, że całość została cofnięta, i można pokazać komunikat. W środku złapany błąd niczego nie ratuje, bo transakcja i tak przepadła. Tylko ukryłbyś porażkę.',
    8: 'Wewnętrzne inTransaction to osobna sesja i osobny commit, który wykonał się przed awarią. Cofnęła się tylko zewnętrzna, więc Ala ma 100, a Olek 0. Przekaż sesję do metody zamiast otwierać nową.',
    9: 'Wtedy jej zmiany zatwierdzą się lub cofną razem z resztą, a parametr od razu mówi, że potrzebna jest trwająca praca. Własny commit utrwaliłby połowę zadania. W Springu to samo daje wspólna transakcja.',
    10: 'Zamówienie, pozycje i stan magazynu muszą się zapisać razem, a tylko ta metoda zna całe zadanie. Encja nie wie nic o sesji, a kontroler trzymałby transakcję przez całą obsługę żądania.',
    11: 'commit kończy transakcję, więc potem isActive() zwraca false. Tak samo byłoby po rollback. Dlatego w catch warto zapytać, zanim cofniesz, a kolejna praca wymaga nowego begin.',
    12: 'Transakcja kończy się raz, a drugi commit nie ma już czego zatwierdzić. Wyjątek jest lepszy niż cisza, bo zdradza błąd w podziale pracy. Kolejne zmiany wymagają nowego begin.',
    13: 'Zatwierdzonych zmian rollback nie cofnie, więc Hibernate odmawia zamiast udawać. Trzeba wykonać nową, odwrotną zmianę, np. przelew zwrotny. Tak samo działa zwrot w sklepie po zapłaceniu.',
    14: 'Wyjątek mógł przyjść w trakcie commit albo po nim, gdy transakcji już nie ma. rollback zgłosiłby wtedy drugi wyjątek i zasłonił pierwszy, czyli ten, który mówi o przyczynie.',
    15: 'Transakcję oznaczono do cofnięcia, więc commit wykonał rollback i nic nie zgłosił. Saldo w bazie zostaje 100. Taki commit wygląda jak udany, więc użytkownikowi trzeba osobno powiedzieć o cofnięciu.',
    16: 'rollback cofa wiersze w bazie, a nie pola obiektów w pamięci, więc pole ma nadal 0. Gdybyś pokazał je na ekranie, użytkownik zobaczyłby nieprawdę. Odczytaj obiekt od nowa w nowej sesji.',
    17: 'Stare obiekty mają zmiany, których w bazie nie ma, a nowe mogą mieć już nadany numer. Samo clear nie naprawi obiektów, które trzymasz w zmiennych. Powtórz całe zadanie od odczytu.',
    18: 'Polecenie HQL wymaga trwającej transakcji i Hibernate mówi o tym od razu. Zmiana pola obiektu bez transakcji przeszłaby w ciszy, więc tu masz szczęście. Zamień inSession na inTransaction.',
    19: 'Bez transakcji nikt nie wysłał zmiany i nikt o tym nie ostrzegł. Druga sesja czyta z bazy 100. Zasada: inSession do czytania, inTransaction do zmian.',
    20: 'Prosta pula Hibernate z H2 zmianę zatwierdza, a HikariCP ją cofa. Program, który „działał” na laptopie, zgubi więc dane na serwerze. Zawsze decyduj sam: commit albo rollback.',
    21: 'To domyślny poziom w PostgreSQL, H2, Oracle i SQL Server. Czytać możesz cały czas, także w trakcie cudzego zapisu. Tych samych wyników przy dwóch odczytach jednak nie obiecuje.',
    22: 'flush wysłał zmianę, ale nie zatwierdził, więc druga sesja widzi ostatni zatwierdzony stan. Nie musi też czekać: baza trzyma dla czytających starszą wersję wiersza. Czekałby dopiero drugi zapis.',
    23: 'Zmiana może zostać cofnięta, a ty podejmiesz decyzję na podstawie danych, których nigdy nie było. READ COMMITTED na to nie pozwala. Stare dane w pamięci sesji to inny problem: kiedyś były prawdziwe.',
    24: 'READ COMMITTED pozwala, by każde zapytanie widziało najnowszy zatwierdzony stan. Pomiędzy nimi ktoś zdążył zmienić saldo. Stały obraz danych przez całą transakcję daje REPEATABLE READ.',
    25: 'Drugie find bierze obiekt z pamięci sesji, więc nie widzi cudzej zmiany, choć w bazie jest już 0. To cecha sesji, a nie poziomu izolacji. Zapytanie SQL o samo saldo pokazałoby 0.',
    26: 'Wszystkie zapytania zobaczą ten sam moment w historii danych. Sama wspólna transakcja w READ COMMITTED nie wystarczy, bo każde zapytanie patrzy na nowo. Suma i lista mogłyby się nie zgadzać.',
    27: 'Baza przerywa transakcje, które mogłyby na siebie wpłynąć, więc program musi umieć je ponowić. Przy dużym ruchu powtórek jest wiele. Użyj go tam, gdzie naprawdę trzeba, a nie wszędzie na zapas.',
    28: 'Wiersz jest zablokowany do commit lub rollback, więc druga czeka, a potem zmienia już nową wersję. Wyjątek pojawi się dopiero po limicie czasu. Dlatego transakcje mają być krótkie.',
    29: 'Druga nie może się doczekać, bo pierwsza stoi w tym samym wątku i ruszy dopiero po niej. Po limicie czasu H2 przerywa czekanie. Taki kod to zablokowanie samego siebie, częste przy zagnieżdżonych transakcjach.',
    30: 'Każda trzyma to, czego chce druga, więc samo czekanie nic nie da. Baza przerywa jedną z nich, aby druga mogła dokończyć. Długa transakcja to zwykłe czekanie, które kiedyś się skończy.',
    31: 'Na przykład najpierw mniejszy numer portfela. Wtedy przelew z 1 do 2 i z 2 do 1 zaczynają od tego samego wiersza, więc drugi po prostu czeka. Saldo jako porządek zawodzi, bo się zmienia.',
    32: 'Zmiany cofnięto, więc nic nie wykona się podwójnie, a za drugim razem konkurenta zwykle już nie ma. Zacznij od nowej sesji i odczytu. Ogranicz liczbę prób i rób między nimi krótką przerwę.',
    33: 'Przy większym ruchu zabraknie połączeń, a inni będą czekać na te same wiersze. Nawet wolny cudzy serwer zatrzyma więc całą twoją aplikację. Rozdziel zapis i rozmowę z innym serwerem.',
    34: 'Wcześniej zamówienie może jeszcze zostać cofnięte, a commit potrafi się nie udać nawet po udanym flush. Listu nie da się odwołać. Po commit wiadomość opisuje już fakt.',
    35: 'Wiadomość i zamówienie zapiszą się razem albo wcale, a osobne zadanie wyśle ją później, także po awarii. Ten wzorzec nazywa się outbox. Wysyłka przed commit tylko zamienia jeden błąd na drugi.',
    36: 'Po restarcie zadanie widzi wiadomość bez oznaczenia, więc wysyła ją ponownie. Nie da się tego całkiem uniknąć, bo poczta i baza to dwa światy. Odbiorca powinien rozpoznać powtórkę po numerze wiadomości.',
    37: 'Transakcja zna tylko polecenia wysłane do bazy, a pliki, e-maile i inne serwery są poza nią. INSERT, UPDATE i DELETE cofnie bez problemu. Po plikach musi posprzątać twój program.',
    38: 'W razie awarii zostanie niepotrzebny plik, który łatwo posprzątać. Odwrotnie masz wiersz bez zdjęcia i użytkownik widzi pusty obrazek. Zasada: najpierw to, co po awarii nikomu nie przeszkadza.',
    39: 'Zatwierdzonej transakcji nie da się cofnąć, więc wykonujesz nową, odwrotną. Przykład: zwolnienie rezerwacji po odrzuconej płatności. W historii zostają obie, co ułatwia wyjaśnienie sprawy.',
    40: 'Każdy krok zatwierdza się osobno i ma swój krok cofający. Używa się jej między kilkoma systemami, których jedna transakcja nie obejmie. Cena: przez chwilę widać stan pośredni, np. rezerwację bez płatności.',
    41: 'Domyślnie Spring cofa tylko po RuntimeException i Error, więc połowa zmian zostanie zapisana. Zaskakuje to prawie każdego. Zmienisz to przez rollbackFor = Exception.class.',
    42: 'Spring wkłada przed obiekt pośrednika i to on zaczyna transakcję. Wywołanie wewnątrz klasy idzie wprost, z pominięciem pośrednika. Umieść adnotację na A albo wydziel klasę dla B.',
    43: 'Hibernate pomija porównywanie obiektów, więc odczyt jest też trochę lżejszy. Zmiana pola nie zgłosi błędu, po prostu przepadnie. Nazwa mówi też czytelnikowi, czego się spodziewać.',
    44: 'Repozytoria dołączają do trwającej transakcji, bo domyślny sposób to REQUIRED: „użyj obecnej, a jak nie ma, zacznij nową”. Dzięki temu błąd w drugim cofa też pracę pierwszego.',
    45: 'Przykład to dziennik nieudanych prób, który ma przetrwać rollback. Pamiętaj, że potrzebuje drugiego połączenia, gdy pierwsze czeka. Używane wszędzie rozbiłoby zadanie na niezależne kawałki.',
    46: 'Transakcja nie rozróżnia ważnych i pomocniczych wpisów, więc cofa wszystko, także po flush. Aby wpis został, zapisz go w osobnej transakcji po rollback. Plik z logiem też nie zniknie.',
    47: 'Baza potwierdza commit dopiero, gdy dziennik jest na dysku, a to trwa. Tysiąc commitów to tysiąc takich oczekiwań. Jedna duża transakcja też ma wadę: dłużej trzyma blokady i cofa się w całości.',
    48: 'Po awarii powtarzasz jedną paczkę, a blokady trwają krótko. Milion transakcji to milion oczekiwań na dysk, a jedna może się cofnąć po godzinie pracy. Zapamiętuj, które paczki są już gotowe.',
    49: 'Limit zaczyna obowiązywać od startu transakcji, więc późniejsze ustawienie nic już nie zmieni w tej trwającej. Dlatego najpierw getTransaction(), potem setTimeout i dopiero begin.',
    50: 'Lepiej przerwać jedno zadanie, niż zatrzymać całą aplikację, która czeka na jego blokady. Przerwana transakcja się cofa, a nie zatwierdza. Zapytania nie staną się od tego szybsze, za to problem będzie widać.',
    51: 'Warunek balance >= 500 nie pasuje, więc żaden wiersz się nie zmienia i saldo zostaje 100. Wyjątku nie ma: wynik 0 oznacza odmowę wypłaty i to ty musisz go sprawdzić.',
    52: 'Między sprawdzeniem a zmianą nikt się nie wciśnie, bo baza blokuje ten wiersz na czas polecenia. Druga osoba poczeka, a potem warunek zostanie sprawdzony na nowym saldzie. Reszta tabeli jest wolna.',
    53: 'Każda policzyła 100 - 80 = 20, a drugi zapis nadpisał pierwszy, więc bank stracił 80. READ COMMITTED tego nie wykryje. Pomoże blokada, @Version albo UPDATE z warunkiem.',
    54: 'Reguła w bazie zadziała także wtedy, gdy saldo zmieni inny program albo ktoś ręcznie. NOT NULL i UNIQUE nie ograniczają wartości, a DEFAULT działa tylko przy dodawaniu. Błąd cofnie całą transakcję.',
    55: 'Atomowość znaczy, że grupy zmian nie da się podzielić: wszystko albo nic. Pozostałe litery to spójność, izolacja i trwałość. Na rozmowie dodaj przykład przelewu, bo sama nazwa nikogo nie przekona.',
    56: 'Baza zapisuje dziennik na dysk, zanim potwierdzi commit, więc po awarii odtworzy zmiany. Nie znaczy to, że wiersza nie można później zmienić. Przed utratą dysku chroni dopiero kopia zapasowa.',
    57: 'Jeśli błąd wystąpi przy tysięcznym wierszu, wcześniejsze też się cofną. Tak działa autocommit w JDBC. Problem zaczyna się przy dwóch poleceniach, bo każde jest wtedy osobną transakcją.',
    58: 'Zakończona transakcja jest zamkniętą sprawą, nawet w tej samej sesji. rollback sięga najdalej do ostatniego begin. Pierwszy przelew odwrócisz tylko nowym, w drugą stronę.',
    59: 'Awaria pomiędzy nimi zabierze pieniądze Ali i nie da ich Olkowi, bo pierwsza zmiana jest już utrwalona. Sprawdzenie salda i wyjątek w środku są w porządku, bo jeszcze nic nie zatwierdzono.',
    60: 'Wylatując z transakcji, powoduje rollback, a na zewnątrz zamienisz go na komunikat. Złapany w środku pozwoliłby zatwierdzić niepełną pracę. Encja może go rzucić, ale nie wie, co pokazać użytkownikowi.',
    61: 'W jednej sesji mogą być dwie transakcje po kolei, każda z własnym zakończeniem. Pierwszą zatwierdzono, drugą cofnięto, więc zostaje portfel Ali. Naraz mogłaby trwać tylko jedna.',
    62: 'Wpis i portfel były w jednej transakcji, więc błąd portfela cofnął też wpis, choć sam był poprawny. To zaleta, gdy mają sens tylko razem. Wpis, który ma zostać, zapisz osobno.',
    63: 'Obie wypłaty są jedna po drugiej: druga transakcja odczytała już zatwierdzone 80 i zostawiła 60. Kłopot byłby dopiero wtedy, gdyby obie odczytały 100 w tej samej chwili.',
    64: 'fromTransaction oddaje wartość zwróconą z bloku, już po commit, więc 70 jest też w bazie. Zwracaj liczby i rekordy zamiast encji, bo po wyjściu nikt ich nie śledzi.',
    65: 'Reguła nazw: in… nic nie zwraca, from… oddaje to, co zwróci twój kod. Oba same zatwierdzają albo cofają transakcję. Tak samo różnią się inSession i fromSession.',
    66: 'Bez tego użytkownik zobaczy „przelew wykonany”, choć wszystko cofnięto. rollback i zamknięcie sesji już się wykonały, więc throw niczego w bazie nie zmienia. Przekazuje tylko prawdę dalej.',
    67: 'try z zasobem zamyka sesję, ale o losie transakcji decyduje wtedy pula, a każda robi to inaczej. Wyjątek poleci dalej. Użyj inTransaction albo dopisz rollback, żeby decyzja była twoja.',
    68: 'Kwadrans blokad i zajętego połączenia zatrzymałby innych, a ktoś może po prostu wyjść na obiad. Odczytaj, zakończ, a przy zapisie zacznij nową. Cudzą zmianę w międzyczasie wykryje @Version.',
    69: 'Jedno, od pierwszego użycia do commit, bo baza wiąże transakcję z połączeniem. Dlatego długie transakcje potrafią wyczerpać całą pulę, choć prawie nic nie robią.',
    70: 'Każda trzyma jedno połączenie i chce drugie, a wolnych już nie ma, więc nikt nie skończy. Przy jednym użytkowniku wszystko działa. Pomaga większa pula albo zapis po zakończeniu pierwszej transakcji.',
    71: 'Drugi zapis tego samego żądania zostanie odrzucony, nawet gdy trafi na inny serwer. Wyłączony przycisk nie pomoże przy ponowieniu przez sieć. Dłuższa transakcja nie wie, że to powtórka.',
    72: 'Sam wyjątek nie dowodzi, że zmiany nie zostały w bazie, a pola obiektów po rollback mają nowe wartości i mylą. Tylko odczyt w nowej sesji pokazuje prawdziwy stan.',
    73: 'Bez commit część zmian może nigdy nie zostać wysłana, więc naruszenie UNIQUE nie wyjdzie. Test jest zielony, a produkcja zgłasza błąd. Wywołaj w teście flush albo sprawdź zapis w osobnej transakcji.',
    74: 'Baza wykryła konflikt na wysokim poziomie izolacji i cofnęła jedną ze stron. To zwykła sytuacja, a nie awaria. Słowo serialize nie ma tu nic wspólnego z interfejsem Serializable w Javie.',
    75: 'commit już się wykonał i żaden późniejszy wyjątek go nie cofnie. Nie pokazuj więc użytkownikowi, że zamówienie przepadło, bo złoży je drugi raz. Wyjątek zapisz w logu, a e-mail wyślij później.',
    76: 'Odmowę i awarię trzeba obsłużyć inaczej: jedną pokazać, drugą zapisać w logu i zgłosić. false zlewa je w jedno, a ślad wyjątku ginie. Łap tylko te wyjątki, które umiesz obsłużyć.',
    77: 'Odmowa to wtedy normalny wynik pytania, a nie awaria. Uważaj: zwykłe return nie cofa zmian. Sprawdź warunek przed zmianą danych, bo inaczej połowa pracy zostanie zatwierdzona.',
    78: 'Metoda najpierw zmieniła saldo, a potem tylko zwróciła false. Dla fromTransaction to zwykły wynik, więc bez wyjątku nastąpił commit. false mówi coś wywołującemu, a nie bazie.',
    79: 'Gdy warunek stoi przed zmianą, return false niczego nie psuje. Można też rzucić wyjątek, wtedy transakcja się cofnie. flush pogorszyłby sprawę: wysłałby złe saldo jeszcze wcześniej.',
    80: 'Cofa część pracy bez przerywania całości, np. jeden nieudany wiersz importu. W Hibernate rzadko potrzebny, dostępny przez JDBC. Uważaj: pamięć sesji o takim cofnięciu nic nie wie.',
    81: 'Transakcja należy do jednego połączenia, a to prowadzi do jednej bazy. Zwykle wybiera się sagę lub outbox. Transakcje rozproszone istnieją, ale są trudne, powolne i nie każda baza je lubi.',
    82: 'Czytelnik nie spodziewa się zapisu, więc zawoła ją dwa razy albo z ekranu podglądu. Oddziel odczyt od zmiany, a metodę zmieniającą nazwij czasownikiem, np. closeMonth.',
    83: 'Saldo pokazane na ekranie minutę temu mogło się zmienić, więc decyzję podejmuj na świeżych danych. Zapis i flush przed sprawdzeniem to praca na wyrost. commit zawsze jest na końcu.',
    84: 'Żądanie da się wysłać z dowolną liczbą, a poza tym saldo sprzed minuty jest już historią. Z formularza bierz kwotę i odbiorcę, a saldo czytaj z bazy. Tak samo traktuj cenę produktu.',
    85: 'Dwie piąte cofnięć to za dużo na przypadek. Najczęściej są to odmowy, konflikty albo błąd w programie, a każde z nich leczy się inaczej. Zacznij od pogrupowania wyjątków w logu.',
    86: 'Dodaj, że dla wyjątków sprawdzanych domyślnie jest commit, bo to ulubione pytanie dodatkowe. Wspomnij też, że wyjątek złapany w środku metody nie dotrze do Springa.',
    87: 'Po samym flush nadal można zrobić rollback, a inni zmian nie widzą. commit sam wykonuje najpierw flush. Oba wywołujesz przy jednej sesji, fabryka nie ma tu nic do rzeczy.',
    88: 'Im wyższy poziom, tym mniej niespodzianek w danych i tym więcej konfliktów. Pozostałe zestawy to tryby flush, sposoby łączenia transakcji w Springu i rodzaje blokad. Dodaj, że domyślny jest zwykle drugi.',
    89: 'Po commit wiadomo, że dane są zapisane, a outbox chroni także przed zgubieniem wiadomości po awarii. Osobny wątek niczego nie gwarantuje: może wystartować, zanim transakcja się skończy.',
    90: 'Zamkniętej sesji nie da się już zatwierdzić, a zmiany po commit trafiłyby poza transakcję. inTransaction pilnuje tej kolejności za ciebie. Przy błędzie miejsce commit zajmuje rollback.',
    91: 'Jedna transakcja to jedno „wszystko albo nic”, więc praca nad 499 dobrymi przepada. Jeśli zamówienia są niezależne, daj każdemu osobną transakcję i zapisz, które się nie udało.',
    92: 'Każda wizyta zmienia ten sam wiersz, więc wszyscy stoją w kolejce, choćby transakcje były bardzo krótkie. Osobne wiersze ich nie blokują. Wynik policzysz sumą, np. co minutę.',
    93: 'Baza przechowuje starszą wersję wiersza dla czytających, więc nikt na nikogo nie czeka. Blokuje dopiero SELECT … FOR UPDATE. Dzięki temu raport nie zatrzymuje sprzedaży.',
    94: 'Obliczenia, które nie potrzebują bazy, wykonaj wcześniej, a blokady potrwają krócej. Pętla zapytań i odczyt całej tabeli tylko ją wydłużą. Po commit przenieś też wysyłkę i zapis plików.',
    95: 'Autocommit robi z każdego polecenia osobną transakcję, więc błąd w połowie zadania zostawi połowę zmian. rollback nie ma już czego cofnąć. Wygodne przy jednym zapytaniu, groźne przy przelewie.',
    96: 'Błąd raportu nie powinien kasować rejestracji, a długi raport trzymałby jej blokady. O granicy decyduje sens zadania, a nie metoda. Najlepiej rozdziel też samą metodę.',
    97: 'Trzy zmiany policzono na starym saldzie i nadpisały inne. Gdyby baza cofnęła transakcje, zobaczyłbyś wyjątki. Brakuje blokady albo @Version, bo READ COMMITTED sama tego nie rozwiąże.',
    98: 'Mówi, co się stało z pieniędzmi, a o to użytkownik pyta najpierw. „Nieznany błąd” zostawia go w niepewności, więc zapłaci drugi raz. Szczegóły techniczne zapisz w logu.',
    99: 'rollback zna tylko wiersze w bazie, więc pola w Javie zostają zmienione. Pozostałe trzy przekonania prowadzą do zgubionych danych: e-mail już poszedł, zagnieżdżona transakcja jest osobna, a po błędzie zostaje cofnięcie.',
    100: 'Zapisz wszystko albo nic, a na resztę świata poczekaj do commit. Zbyt długa transakcja blokuje innych, a osobna dla każdego polecenia nie chroni całości. Miarą jest zadanie, a nie liczba poleceń.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pięć zakończeń tej samej zmiany', t: 'Ala ma 100 zł. W każdym kroku próbujemy odjąć 30 i patrzymy, co naprawdę zostało w bazie. Za każdym razem czytamy saldo w nowej sesji.\n\n1. **Blok kończy się normalnie.** Jest `commit`, w bazie 70.\n2. **Wyjątek po zmianie.** Jest `rollback`. W bazie nadal 70, ale obiekt w pamięci ma 40. Takiego obiektu nie używaj dalej.\n3. **`return` po zmianie.** Kod miał zrezygnować, ale wyszedł bez wyjątku, więc jest `commit`. W bazie 40, choć nikt tego nie chciał.\n4. **`markRollbackOnly`.** Wychodzimy bez wyjątku, a zmiana i tak jest cofnięta. Tak poprawia się punkt 3.\n5. **Połknięty wyjątek bazy.** Nikt nie zgłosił błędu, a zmiana salda przepadła razem z nieudanym zapisem.\n\nPunkty 3 i 5 są najgroźniejsze, bo program działa dalej i niczego nie mówi.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.HibernateException;
import org.hibernate.cfg.Configuration;

@Entity
class Wallet {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    @Column(unique = true) String owner;
    int balance;

    Wallet() { }
    Wallet(String owner, int balance) { this.owner = owner; this.balance = balance; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static int inDatabase(SessionFactory factory) {                 // zawsze nowa sesja
    return factory.fromSession(session -> session.find(Wallet.class, 1).balance);
}

SessionFactory factory = factory(Wallet.class);
factory.inTransaction(session -> session.persist(new Wallet("Ala", 100)));

factory.inTransaction(session -> session.find(Wallet.class, 1).balance -= 30);
System.out.println("1. normalnie: " + inDatabase(factory));

Wallet[] memory = new Wallet[1];
try {
    factory.inTransaction(session -> {
        memory[0] = session.find(Wallet.class, 1);
        memory[0].balance -= 30;
        throw new IllegalStateException("awaria");
    });
} catch (IllegalStateException e) {
    System.out.println("2. wyjatek: " + inDatabase(factory) + ", w pamieci " + memory[0].balance);
}

factory.inTransaction(session -> {
    Wallet ala = session.find(Wallet.class, 1);
    ala.balance -= 30;
    if (ala.balance < 50) return;                               // "rezygnuje"
});
System.out.println("3. return: " + inDatabase(factory));

factory.inTransaction(session -> {
    Wallet ala = session.find(Wallet.class, 1);
    ala.balance -= 30;
    if (ala.balance < 50) session.getTransaction().markRollbackOnly();
});
System.out.println("4. markRollbackOnly: " + inDatabase(factory));

factory.inTransaction(session -> {
    session.find(Wallet.class, 1).balance = 0;
    try {
        session.persist(new Wallet("Ala", 5));                  // Ala juz jest
    } catch (HibernateException e) {
        System.out.println("5. polkniety: " + e.getClass().getSimpleName());
    }
});
System.out.println("   saldo: " + inDatabase(factory));
factory.close();
// Wynik:
// 1. normalnie: 70
// 2. wyjatek: 70, w pamieci 40
// 3. return: 40
// 4. markRollbackOnly: 40
// 5. polkniety: ConstraintViolationException
//    saldo: 40`,
    grafika: { plik: 'piec-zakonczen', svg: ['tabele', { title: 'Jak skończył się blok i co zostało w bazie?', alt: 'Tabela pięciu zakończeń transakcji. Normalne wyjście i return zapisują zmianę. Wyjątek i markRollbackOnly ją cofają. Połknięty wyjątek bazy cofa zmianę, ale program o tym nie wie.', note: 'Bez wyjątku zawsze jest próba commit, nawet gdy miałeś zrezygnować.', tables: [{ name: 'Zmiana salda w jednej transakcji', cols: ['koniec bloku', 'w bazie', 'czy program wie?'], rows: [['normalnie', 'zapisane', 'tak'], ['wyjątek wylatuje', 'cofnięte', 'tak'], ['return po zmianie', 'zapisane', 'nie, myśli inaczej'], ['markRollbackOnly', 'cofnięte', 'tak'], ['połknięty błąd bazy', 'cofnięte', 'nie']], cell: { '0,1': 'ok', '1,1': 'host', '2,1': 'ok', '3,1': 'host', '4,1': 'host', '0,2': 'ok', '1,2': 'ok', '2,2': 'no', '3,2': 'ok', '4,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: przelewy z historią i e-mailem', t: 'Klasa `Bank` ma jedną metodę dla użytkownika: `transfer`. Każda próba zostawia ślad w historii, także nieudana, a e-mail wychodzi tylko po prawdziwym zapisie.\n\n1. **Jedna transakcja na zadanie.** Sprawdzenie, dwie zmiany sald i wpis do historii są razem.\n2. **Stała kolejność.** Portfele czytamy od mniejszego numeru. Dwa przelewy w przeciwne strony nie zablokują się wtedy nawzajem.\n3. **Blokada wierszy.** `PESSIMISTIC_WRITE` sprawia, że nikt nie zmieni salda między sprawdzeniem a odjęciem.\n4. **E-mail po zapisie.** `registerSynchronization` uruchamia kod po zakończeniu transakcji i mówi, jak się skończyła.\n5. **Nieudana próba.** Transakcja się cofa, razem z wpisem do historii. Dlatego informację o odmowie zapisujemy w **nowej**, osobnej transakcji, już w bloku `catch`.\n\nNa końcu suma pieniędzy jest taka jak na początku. Taki test warto mieć w każdym programie, który coś przenosi.', k: String.raw`import jakarta.persistence.*;
import jakarta.transaction.Status;
import jakarta.transaction.Synchronization;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Wallet {
    @Id Integer id;
    String owner;
    int balance;

    Wallet() { }
    Wallet(Integer id, String owner, int balance) { this.id = id; this.owner = owner; this.balance = balance; }
}

@Entity
class History {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    String text;

    History() { }
    History(String text) { this.text = text; }
}

class Bank {
    private final SessionFactory factory;
    final List<String> emails = new ArrayList<>();

    Bank(SessionFactory factory) { this.factory = factory; }

    void transfer(int from, int to, int amount) {
        try {
            factory.inTransaction(session -> {
                sendAfterCommit(session, "Przelano " + amount + " zl");
                move(session, from, to, amount);
                session.persist(new History(from + " -> " + to + ": " + amount));
            });
        } catch (IllegalArgumentException e) {
            factory.inTransaction(session -> session.persist(new History("odmowa: " + e.getMessage())));
            throw e;
        }
    }

    private void move(Session session, int from, int to, int amount) {   // nie otwiera wlasnej transakcji
        for (int id : new TreeSet<>(List.of(from, to))) session.find(Wallet.class, id, LockModeType.PESSIMISTIC_WRITE);
        Wallet source = session.find(Wallet.class, from), target = session.find(Wallet.class, to);
        target.balance += amount;
        source.balance -= amount;
        if (source.balance < 0) throw new IllegalArgumentException(source.owner + " ma za malo");
    }

    private void sendAfterCommit(Session session, String text) {
        session.getTransaction().registerSynchronization(new Synchronization() {
            @Override public void beforeCompletion() { }
            @Override public void afterCompletion(int status) { if (status == Status.STATUS_COMMITTED) emails.add(text); }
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

SessionFactory factory = factory(Wallet.class, History.class);
factory.inTransaction(session -> {
    session.persist(new Wallet(1, "Ala", 100));
    session.persist(new Wallet(2, "Olek", 20));
});

Bank bank = new Bank(factory);
bank.transfer(1, 2, 30);
try {
    bank.transfer(2, 1, 500);
} catch (IllegalArgumentException e) {
    System.out.println("odmowa: " + e.getMessage());
}

factory.inSession(session -> {
    for (Wallet w : session.createSelectionQuery("from Wallet order by id", Wallet.class).getResultList()) System.out.println(w.owner + " " + w.balance);
    for (History h : session.createSelectionQuery("from History order by id", History.class).getResultList()) System.out.println("historia: " + h.text);
    System.out.println("suma: " + session.createSelectionQuery("select sum(balance) from Wallet", Long.class).getSingleResult());
});
System.out.println("e-maile: " + bank.emails);
factory.close();
// Wynik:
// odmowa: Olek ma za malo
// Ala 70
// Olek 50
// historia: 1 -> 2: 30
// historia: odmowa: Olek ma za malo
// suma: 120
// e-maile: [Przelano 30 zl]` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Brak wyjątku, a w bazie nic nowego.** Zapis był poza transakcją albo ktoś połknął błąd w środku.\n- **Zmiana została, choć metoda zrezygnowała.** Był `return` zamiast wyjątku.\n- **`TransactionRequiredException`.** Wywołano `flush` albo `UPDATE` bez otwartej transakcji.\n- **Klient dostał e-mail o zamówieniu, którego nie ma.** Wysłano go przed `commit`.\n- **Saldo na ekranie jest inne niż w bazie.** Po `rollback` używasz starego obiektu z pamięci.\n- **`Deadlock detected`.** Dwie transakcje biorą te same wiersze w różnej kolejności.\n- **W Springu mimo wyjątku jest zapis.** To był `Exception`, a nie `RuntimeException`. Dodaj `rollbackFor`.\n- **Program stoi i nikt nie może nic zapisać.** Ktoś w środku transakcji czeka na cudzy serwer.' },
];
