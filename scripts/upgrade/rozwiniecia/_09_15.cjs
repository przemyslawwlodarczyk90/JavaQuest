// 09/15 transakcje w JDBC: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Przelew to dwa polecenia: odejmij u Anny, dodaj u Olka. Jeśli program padnie pomiędzy nimi, pieniądze znikną. Transakcja sprawia, że zapisze się wszystko albo nic. Tu zobaczysz, jak pisać ją w Javie, żeby żaden wyjątek jej nie popsuł.\n\nPo tej lekcji będziesz umieć:\n\n- napisać szkielet z `commit()`, `rollback()` i przywróceniem połączenia,\n- objąć jedną transakcją kilka metod,\n- ochronić saldo, gdy zmieniają je dwie osoby naraz,\n- powiedzieć, czego baza nie cofnie, np. wysłanego maila.' },
    2: { t: '- `setAutoCommit(false)`: od teraz zmiany czekają.\n- `commit()`: zapisz wszystko na stałe.\n- `rollback()`: cofnij wszystko od ostatniego `commit()`.\n\nBez pierwszego każde polecenie zapisuje się od razu osobno. Ten tryb nazywa się `auto-commit` i jest domyślny.\n\nSwoje niezatwierdzone zmiany widzisz od razu, bo czytasz tym samym połączeniem. Inni zobaczą je dopiero po `commit()`. Dlatego program potrafi wypisać dobre saldo, a w bazie po chwili nic nie zostaje: zabrakło zatwierdzenia.' },
    3: { t: 'Wkładasz do koszyka chleb, mleko i ser. Dopóki nie zapłacisz, możesz wszystko odłożyć i nic się nie stało. Płacenie to `commit()`, a odłożenie koszyka to `rollback()`. Nikt nie kasuje połowy zakupów, gdy zabraknie Ci pieniędzy. Po zapłaceniu nie da się już odłożyć towaru na półkę, można go tylko zwrócić, a to jest osobna operacja.' },
    4: { t: 'Ten sam błąd po pierwszym kroku, dwa różne skutki. Z auto-commit odjęcie jest już zapisane, więc 30 zł znika. W transakcji odjęcie tylko czekało i `rollback()` je cofa:' },
    5: { t: 'Warunek na saldo jest w samym `UPDATE`. Zero zmienionych wierszy to też powód, żeby cofnąć.\n\nKażda część ma swoje zadanie: `try` robi kroki i zatwierdza na końcu, `catch` cofa i rzuca wyjątek dalej, a `finally` oddaje połączenie w takim stanie, w jakim było. Bez `finally` następna osoba dostanie z własnej puli połączenie, które nic samo nie zapisuje:' },
    6: { t: 'Resztę kodu interesuje tylko, co zrobić, a nie jak cofać. Szkielet sam bierze i oddaje połączenie, a kroki dostają je jako parametr.\n\nSam `rollback()` też może rzucić wyjątek, np. gdy padła sieć. Zakryłby wtedy pierwszy, ważniejszy błąd. Dokładniejsza wersja otacza go własnym `try` i dołącza drugi wyjątek przez `e.addSuppressed(…)`:' },
    7: { t: 'Transakcja nie chroni przed takim błędem, gdy saldo liczysz w Javie. Obie osoby czytają 100, każda liczy po swojemu, a druga zapisuje wynik na wierzchu pierwszego. Nie ma wyjątku ani wpisu w logu. To jest utracona zmiana (`lost update`):' },
    8: { t: '- Licz w bazie: `SET saldo = saldo - 30`. Drugi `UPDATE` poczeka i policzy od nowej wartości.\n- Zablokuj wiersz przy czytaniu: `SELECT … FOR UPDATE`. Inni czekają do Twojego `commit()`.\n- Dodaj kolumnę `wersja` i zapisuj z warunkiem `WHERE wersja = ?`. Zero wierszy znaczy, że ktoś był szybszy.\n\nPierwszy sposób jest najprostszy. Drugi pasuje, gdy między odczytem a zapisem trzeba coś policzyć. Trzeci wybierz, gdy człowiek długo patrzy na formularz.' },
    9: { t: '- Zamówienie: nagłówek, pozycje i stan magazynu razem.\n- Import pliku: cały albo wcale.\n- Spring: `@Transactional` robi ten sam szkielet za Ciebie.\n- Testy: każdy kończy się `rollback()`, więc baza zostaje czysta.\n- Dziennik nieudanych operacji: wpis idzie w osobnej transakcji, bo inaczej zniknąłby razem z nią.' },
    10: { t: '- `catch (SQLException e)` nie cofnie po Twoim `IllegalStateException`.\n- Każda metoda bierze własne połączenie: to są osobne transakcje.\n- Mail wysłany w środku nie cofnie się razem z bazą.\n- `setAutoCommit(true)` w trakcie transakcji ją zatwierdza. `CREATE TABLE` w H2 i MySQL robi to samo.\n- `close()` bez `commit()`: H2 zmiany cofa, Oracle zatwierdza. Zakończ transakcję sam.\n- Długa transakcja trzyma blokady i zatrzymuje innych.' },
    11: { t: 'Wygląda jak transakcja, ale `take` pracuje na innym połączeniu i zapisuje od razu. Gdy płatność się nie uda, cofnie się tylko zamówienie. Towaru w magazynie ubędzie, choć nikt go nie kupił:' },
    12: { t: 'Baza w jednej krótkiej transakcji, a płatność po niej. Oba kroki dostają to samo połączenie. Status „czeka” mówi, że zamówienie jest zapisane, ale jeszcze nieopłacone, więc po awarii wiadomo, co sprawdzić:' },
    13: { t: '- Kilka zapisów, które mają sens tylko razem: tak.\n- Jeden `UPDATE`: wystarczy auto-commit.\n- Kilka odczytów do jednego raportu: tak, żeby liczby do siebie pasowały. W PostgreSQL ustaw do tego `REPEATABLE READ`.\n- Czekanie na człowieka albo sieć: nigdy w środku.\n\nTo, co da się sprawdzić bez bazy, np. czy kwota jest dodatnia, sprawdź przed rozpoczęciem transakcji.' },
    14: { t: 'Wyłącz auto-commit, zrób wszystkie kroki na jednym połączeniu i zawołaj `commit()`. Po każdym wyjątku wołaj `rollback()` i rzuć go dalej. Szkielet napisz raz. Saldo i stan magazynu zmieniaj jednym poleceniem z warunkiem i sprawdzaj liczbę zmienionych wierszy. Mail i płatność zostaw na zewnątrz.' },
  },
  o: {
    37: { D: 'Nie, kończy ją odczyt ostatniego wiersza' },
    38: { B: 'Auto-commit łączy się od nowa z bazą' },
    39: { C: 'Tak, jeśli serwer ma dużo pamięci' },
    40: { A: 'Blokuje tabele używane w metodzie', B: 'Zatwierdza każde polecenie osobno' },
    43: { D: 'Poczekają na następną metodę' },
    44: { D: 'Nie, bo Java utrzyma tylko jedno połączenie' },
    53: { C: 'Połączenie otworzy drugą transakcję obok' },
    54: { A: 'Niewidoczny dla innych aż do końca', B: 'Zgodny ze wszystkimi regułami tabeli', C: 'Zapisany trwale na dysku' },
    56: { A: 'Tego, kto może się zalogować do bazy', D: 'Tego, czy dane przetrwają awarię' },
    67: { C: 'Pula otwiera coraz więcej połączeń' },
    68: { B: 'Mail wyśle serwer bazy po starcie' },
    74: { B: 'Czy kolumna saldo ma indeks', C: 'Czy oba konta mają tę samą wersję' },
    78: { A: 'Sprawdzić, czy metoda się kompiluje' },
    80: { D: 'Wyłącza transakcję dla zapytań SELECT' },
    83: { D: 'Kilka minut, żeby zdążyć ze wszystkim' },
    85: { C: 'Z bardzo krótkich zapytań SELECT', D: 'Z braku klucza głównego w tabeli' },
    91: { D: 'Prośbę o poprawienie danych' },
  },
  w: {
    1: 'Awaria między krokami nie zostawi połowy przelewu, bo oba czekają na jedno zatwierdzenie. Transakcja nie wie jednak, ile wolno wydać. Środki musisz sprawdzić sam, np. warunkiem w UPDATE.',
    2: 'Nowe połączenie ma auto-commit włączony, więc każde polecenie zapisuje się samo. Po wyłączeniu decydujesz Ty. Samo to ustawienie niczego nie blokuje ani nie zatwierdza.',
    3: 'Udane polecenia z tej transakcji też znikają, i o to chodzi: przelew cofa się w całości. Tego, co zatwierdził wcześniejszy commit(), nie da się już tak cofnąć, nawet jeśli było sekundę temu.',
    4: 'Świeże połączenie zatwierdza każde polecenie od razu. Tak mówi standard JDBC, więc jest to samo w H2, PostgreSQL i MySQL. Transakcję z kilku kroków musisz włączyć sam przez setAutoCommit(false).',
    5: 'Odjęcie 30 czekało na zatwierdzenie, a rollback() je wyrzucił. Suma wróciła do 150. Wynik 120 zobaczyłbyś, gdyby auto-commit był włączony albo gdyby wcześniej padło commit().',
    6: 'Własne zmiany widzisz od razu, jeszcze przed commit(), bo czytasz tym samym połączeniem: 70 + 50 = 120. Inne połączenia zobaczą w tej chwili nadal 150. Łatwo przez to przeoczyć brak zatwierdzenia.',
    7: 'commit() zapisał pierwsze odjęcie na stałe i zaczęła się nowa transakcja. rollback() cofnął tylko to, co było po nim, czyli drugie odjęcie. Zostaje 150 - 30 = 120.',
    8: 'Włączenie auto-commit w trakcie transakcji ją zatwierdza, a mało kto się tego spodziewa. Późniejszy rollback() nie ma już czego cofać. Dlatego najpierw zakończ transakcję, a potem zmieniaj tryb.',
    9: 'Punkt zapisu stoi po odjęciu 10, więc powrót do niego cofa tylko odjęcie 30. Transakcja dalej trwa i do trwałego zapisu potrzebuje commit(). Zwykły rollback() cofnąłby oba kroki.',
    10: 'Reguła CHECK nie dopuszcza ujemnego salda, więc 100 - 200 się nie uda. Wyjątek odrzucił tylko to jedno polecenie. Sam wywołaj rollback(), inaczej wcześniejsze zmiany dalej czekają.',
    11: 'Warunek saldo >= 500 nie jest spełniony, więc baza nie zmieniła żadnego wiersza i oddała 0. Dla niej to poprawny wynik, a nie wyjątek. Bez sprawdzenia liczby przelew poszedłby dalej bez pokrycia.',
    12: 'catch łapie tylko SQLException, a poleciał IllegalStateException, więc rollback() się nie wykonał. Zmiana dalej czeka, a następne commit() na tym połączeniu ją zapisze. Łap też RuntimeException.',
    13: 'Najpierw widać stan domyślny, potem wyłączony, a na końcu przywrócony z zapamiętanej zmiennej. Zapamiętanie jest lepsze niż wpisane na sztywno true, bo ktoś mógł podać połączenie z trwającą transakcją.',
    14: 'commit() kończy transakcję razem z jej punktami zapisu, więc nazwa „a” niczego już nie wskazuje. Zatwierdzonych zmian i tak nie dałoby się cofnąć. Punkt działa tylko w środku swojej transakcji.',
    15: 'TRANSACTION_READ_COMMITTED ma wartość 2 i jest domyślny w H2, PostgreSQL i Oracle. MySQL zaczyna od REPEATABLE READ, czyli 4. W kodzie porównuj ze stałą, a nie z samą liczbą.',
    16: 'Obie zmiany są w jednej transakcji: Anna 100 - 100, Olek 50 - 50. Razem zostało 0 i tak to widzisz przed zatwierdzeniem. Kto inny zobaczy w tej chwili nadal 150.',
    17: 'INSERT dodał jeden wiersz i w transakcji był on widoczny, a po rollback() zniknął. Gdyby numer nadawała baza, sam numer by przepadł: licznik nie cofa się razem z danymi.',
    18: 'Zatwierdzasz dopiero wtedy, gdy wszystko się udało. W finally zapisałaby się też nieudana połowa, bo ten blok wykonuje się zawsze. Po każdym UPDATE transakcja nie miałaby żadnego sensu.',
    19: 'Brak środków to zwykle Twój własny wyjątek, a nie błąd bazy. Po nim pierwszy UPDATE też musi zniknąć. Baza sama tego nie zrobi, bo nic nie wie o wyjątku w Javie.',
    20: 'Następna osoba myśli, że zapisuje od razu, a jej zmiany czekają i przepadają. HikariCP przywraca to ustawienie sam, własna pula niekoniecznie. Błąd wychodzi daleko od winnego kodu.',
    21: 'Transakcja należy do połączenia, a nie do klasy czy wątku. Metoda, która bierze własne z puli, działa osobno i zapisuje od razu. Dlatego połączenie podaje się jako parametr.',
    22: 'Cofanie działa tylko w bazie, a mail jest już na cudzym serwerze. Klient dostanie potwierdzenie zamówienia, którego nie ma. Zapisz wiadomość w tabeli i wyślij ją dopiero po commit().',
    23: 'Zamówienie i wiadomość zapisują się razem albo wcale, bo to jedna baza i jedna transakcja. Osobny proces wysyła potem tylko to, co zatwierdzone. Dzięki temu nie ma maili o nieistniejących zamówieniach.',
    24: 'Inni czekają na te same wiersze, a połączenie z puli stoi bezczynnie. Przy kilkunastu płatnościach naraz stanie cały sklep. Zapisz stan „czeka”, zadzwoń poza transakcją, a wynik zapisz w drugiej.',
    25: 'Ktoś w tym czasie zapisał 80, a Ty nadpisujesz to wynikiem liczonym od starej wartości. SET saldo = saldo + 50 liczy od aktualnej. Baza nie zaprotestuje, bo oba zapisy są poprawne.',
    26: 'READ COMMITTED pozwala na to bez żadnego błędu, bo zwykły odczyt nie blokuje wiersza. Krótsza transakcja tylko zmniejsza szansę. Pomaga jeden UPDATE, FOR UPDATE albo kolumna z wersją.',
    27: 'Kto inny chce zmienić ten wiersz, czeka na Twój commit() albo rollback(). Przy włączonym auto-commit transakcja kończy się od razu, więc blokada znika i nic nie daje.',
    28: 'Ty odczytałeś wersję 5, a w bazie jest już 6, więc warunek nie pasuje. Pokaż aktualne dane i poproś o ponowną decyzję. Powtórka z tą samą wersją zawsze da 0.',
    29: 'Blokada na czas kawy użytkownika zatrzymałaby innych i zajęła połączenie. Wersja nic nie trzyma i sprawdza dopiero przy zapisie. Ceną jest komunikat „ktoś zmienił dane, odśwież”.',
    30: 'Pierwsza trzyma konto A i chce B, druga trzyma B i chce A. Żadna sama nie ruszy, więc baza przerywa jedną z nich. Ofiara dostaje kod z grupy 40 i może spróbować od nowa.',
    31: 'Wtedy oba przelewy zaczynają od tego samego konta i drugi po prostu poczeka. Blokowanie zawsze nadawcy nie pomaga, bo w B→A nadawcą jest właśnie to drugie konto. Stąd wzięło się zakleszczenie.',
    32: 'Wcześniejsze kroki są już nieważne, a odczytane dane mogły się zmienić, więc trzeba je pobrać ponownie. Klient nie zrobił nic złego i nie musi o tym wiedzieć. Ogranicz tylko liczbę prób.',
    33: 'H2 w naszej próbie zmiany cofnęło, a Oracle przy zwykłym zamknięciu zatwierdza. Standard JDBC tego nie ustala. Jawne commit() albo rollback() usuwa wątpliwość i przetrwa zmianę bazy.',
    34: 'Wszystko, co zapisane przed cofnięciem, zniknie razem z zamówieniem, także sam wpis o błędzie. Po rollback() zaczynasz nową transakcję. Drugie, osobne połączenie też zadziała.',
    35: 'Nieudany kupon nie psuje wtedy całego zamówienia: wracasz do punktu i idziesz dalej. To nie jest częściowe zatwierdzenie. Na dysk trafi dopiero to, co zatwierdzi commit().',
    36: 'Na READ COMMITTED każde zapytanie widzi świeży stan, więc suma i lista mogą pochodzić z różnych chwil. REPEATABLE READ w PostgreSQL daje jeden obraz danych dla całego raportu.',
    37: 'Przy wyłączonym auto-commit także SELECT zaczyna transakcję. Zostawiona otwarta („idle in transaction”) przeszkadza PostgreSQL w sprzątaniu starych wierszy. rollback() też jest tu w porządku.',
    38: 'Baza odpowiada dopiero wtedy, gdy dane są bezpieczne na dysku. 2000 takich czekań zamieniasz w jedno. Przy milionach wierszy dziel na porcje, np. po kilka tysięcy, żeby błąd nie cofał wszystkiego.',
    39: 'Błąd w ostatnim kroku kasuje godzinę pracy, a inni przez ten czas czekają na zablokowane wiersze. Łącz tylko to, co naprawdę musi być razem. Resztę dziel na mniejsze części.',
    40: 'To ten sam szkielet, który piszesz tu ręcznie: setAutoCommit(false), a potem commit() albo rollback(). Połączenie jest pamiętane dla bieżącego wątku, więc repozytoria same trafiają na to samo.',
    41: 'Spring owija obiekt z zewnątrz, a this.metoda() tej osłonki nie widzi. Nie ma wyjątku ani ostrzeżenia, po prostu brakuje transakcji. Przenieś metodę do innej klasy.',
    42: 'Domyślnie cofają tylko RuntimeException i Error. Przy IOException zapisze się więc połowa pracy, choć metoda zakończyła się błędem. Dodaj rollbackFor = Exception.class, jeśli ma być inaczej.',
    43: 'Spring widzi tylko to, co z metody wyleci. Wyjątek złapany w środku wygląda dla niego jak sukces, więc zatwierdza niepełne dane. Rzuć go dalej albo świadomie zdecyduj o commit().',
    44: 'Druga baza może paść już po zatwierdzeniu pierwszej, a tego nie da się cofnąć. Transakcja rozproszona (XA) istnieje, ale jest ciężka. Zwykle wystarcza skrzynka nadawcza i powtarzanie.',
    45: 'Drugi zapis tego samego numeru da 23505 i cały drugi przelew się cofnie. Dwie transakcje bez numeru pobrałyby pieniądze dwa razy. Wyszarzenie przycisku pomaga, ale sieć i tak może powtórzyć żądanie.',
    46: 'Sprawdzenie i zmiana są jednym krokiem. Drugi UPDATE poczeka na pierwszy, zobaczy zero i nic nie zmieni. Przy osobnym SELECT obie osoby zobaczyłyby jeden wolny bilet i obie by go kupiły.',
    47: 'Sprawdzenie w Javie może się zestarzeć, zanim zapiszesz, więc służy tylko do ładnego komunikatu. UPDATE sprawdza w chwili zmiany. CHECK chroni przed każdym innym programem i skryptem.',
    48: 'Niezatwierdzone zmiany nie przeżyją utraty połączenia, więc przelew nie zostanie w połowie. Zachowaj pierwszy wyjątek, bo mówi o przyczynie, a ten z rollback() dołącz do niego przez addSuppressed().',
    49: 'Baza mogła wszystko zapisać, a zginęła tylko odpowiedź. Powtórka na ślepo może zrobić drugi przelew, a brak powtórki może zgubić pierwszy. Własny numer operacji pozwala to sprawdzić bez zgadywania.',
    50: 'Nie trzeba sprzątać i kolejność testów nie ma znaczenia. Baza jest nadal potrzebna. Uważaj: błędy wychodzące dopiero przy commit(), np. odroczone klucze obce, w takim teście się nie pokażą.',
    51: 'W H2 sprawdziliśmy: po CREATE TABLE i rollback() wcześniejszy UPDATE został w bazie. Takie polecenie zatwierdza więc wszystko, co było przed nim. Nie mieszaj budowania tabel ze zmianą danych.',
    52: 'Gdyby licznik się cofał, każda transakcja musiałaby czekać na koniec poprzedniej. Dziura w numerach nie oznacza więc zgubionego zamówienia. Faktury bez dziur wymagają osobnego rozwiązania.',
    53: 'Połączenie ma jedną transakcję naraz i nie wie, który wątek ją zaczął. Pierwszy zatwierdzi niedokończoną pracę drugiego, a rollback() skasuje cudzą. Każdy wątek powinien wziąć własne z puli.',
    54: 'Pozostałe odpowiedzi opisują inne litery: niewidoczność to izolacja, zgodność z regułami to spójność, a trwały zapis to trwałość. Atomowość daje para commit() i rollback().',
    55: 'D pochodzi od Durability. Baza czeka, aż zapis trafi na dysk, zanim potwierdzi. Dlatego commit() bywa najwolniejszym krokiem, a wiele małych zatwierdzeń spowalnia import.',
    56: 'Na domyślnym poziomie nie widać cudzych niezatwierdzonych zmian. Wyższe poziomy obiecują więcej, ale częściej każą powtarzać transakcję. Przetrwanie awarii to inna litera ACID, czyli trwałość.',
    57: 'Baza zachowuje się tak, jakby transakcje szły po kolei. Gdy wykryje, że się nie da, przerywa jedną z nich. Bez ponawiania w Javie klienci zobaczą losowe błędy przy większym ruchu.',
    58: 'Poziom mówi, co widzą zapytania, więc musi być znany od początku. W trakcie część baz rzuci błąd, a inne zignorują zmianę. Przed oddaniem połączenia do puli przywróć poprzednią wartość.',
    59: 'To pytanie do biznesu, a nie do bazy: czy 99 wypłat ma czekać na jedną błędną? Wypłaty zwykle idą osobno, a import cennika w całości. Zapisz tę decyzję w kodzie lub teście.',
    60: 'Po commit() wewnętrznej metody te zmiany są już trwałe i zewnętrzny rollback() ich nie ruszy. Zatwierdza tylko ten, kto zaczął transakcję. Metody pomocnicze nie wołają commit() na cudzym połączeniu.',
    61: 'Cofasz do punktu, a zewnętrzna transakcja trwa dalej. Drugi setAutoCommit(false) nic nie zmienia, bo tryb jest już wyłączony. Spring nazywa takie zachowanie NESTED.',
    62: 'Druga transakcja zatwierdza się sama, nawet gdy pierwsza potem się cofnie, co przydaje się do dziennika błędów. Bierze jednak drugie połączenie, więc przy małej puli może ją wyczerpać.',
    63: 'Repozytorium zna tylko swoją tabelę i nie wie, że zamówienie i magazyn należą do siebie. Serwis to wie. Transakcja otwarta już w kontrolerze trwałaby za to niepotrzebnie długo.',
    64: 'Transakcja trwa wtedy tylko tyle, ile trzy zapisy, i krócej trzyma wiersze. Rozdzielenie zapisów zepsułoby „wszystko albo nic”. Jeśli liczysz z danych w bazie, sprawdź przy zapisie ich wersję.',
    65: 'Dane płyną dopiero przy czytaniu, a wtedy metoda już się skończyła. Zamknięta zbyt wcześnie transakcja da błąd, a niezamknięta zajmie połączenie. Bezpieczniej oddać gotową listę.',
    66: 'PostgreSQL rzuca „Cannot commit when autoCommit is enabled”. H2 przepuściło nam to bez słowa, więc test na nim błędu nie pokaże. Wyjdzie dopiero na serwerze.',
    67: 'Ich zmiany czekały na commit(), którego nikt nie wywołał, i przepadły. Programy działają bez wyjątków, więc szuka się tego długo. Winny kod jest zupełnie gdzie indziej niż objaw.',
    68: 'Zamówienie jest już trwałe, a wysyłka była tylko w pamięci programu. Skrzynka nadawcza to rozwiązuje: wpis o mailu leży w bazie, więc po starcie proces go znajdzie i wyśle.',
    69: 'Po starcie wpis nadal wygląda na niewysłany, więc mail pójdzie jeszcze raz. To dostarczenie „co najmniej raz”. Odbiorca powinien rozpoznać powtórkę po numerze wiadomości.',
    70: 'Dwóch zapisów naraz do jednego wiersza baza nie dopuści. Gdy pierwsza zatwierdzi, warunek WHERE jest sprawdzany na nowych danych. Po zbyt długim czekaniu H2 zgłosił nam błąd HYT00.',
    71: 'PostgreSQL, Oracle i H2 trzymają kilka wersji wiersza (MVCC), więc czytający nie zatrzymują piszących. W naszej próbie drugie połączenie widziało stare 100. Niezatwierdzonej wartości nie pokazano.',
    72: 'Blokada trwa od UPDATE do commit(). Im później ją weźmiesz, tym krócej inni czekają. Osobny wątek miałby osobne połączenie, więc licznik nie cofnąłby się razem z resztą.',
    73: 'false nie odróżnia braku środków od zerwanej sieci, a łatwo je też zignorować. Rzuć wyjątek dalej, żeby można było pokazać powód klientowi i zapisać szczegóły w logu.',
    74: 'Przy liczeniu w Javie drugi zapis nadpisze pierwszy i konto zyska 50 zł z niczego. Transakcja wykona to bez protestu. Taki przypadek sprawdź na początku metody i dopisz do testów.',
    75: 'saldo - (-50) to dodawanie, a warunek saldo >= -50 jest zawsze spełniony. Atakujący ściągnąłby więc środki z cudzego konta. Wymagaj kwoty większej od zera, zanim zaczniesz transakcję.',
    76: 'DOUBLE i FLOAT nie zapiszą dokładnie 0,10, więc po wielu przelewach pojawią się grosze znikąd. Na VARCHAR nie policzysz sumy. Transakcja nie pomoże, gdy same liczby są niedokładne.',
    77: 'Pierwszy UPDATE zapisał się sam, bo działał auto-commit, a drugi nie zdążył. Z wyłączonym auto-commit odjęcie zniknęłoby razem z transakcją. Drugie połączenie tylko pogorszyłoby sprawę.',
    78: 'Pierwszy UPDATE się uda, drugi zmieni 0 wierszy i rzuci wyjątek, czyli masz awarię w samym środku. Potem suma sald musi być taka sama jak na początku. Udany przelew tego nie sprawdza.',
    79: 'Przelewy tylko przesuwają pieniądze, więc suma nie może się zmienić. Taki niezmiennik łapie błędy, których nie widać przy jednym wątku. Nie musisz przy tym znać wyniku każdego przelewu.',
    80: 'PostgreSQL odrzuci zapis, a H2 w naszej próbie go wykonało. To więc wskazówka, a nie zabezpieczenie. Niektóre sterowniki kierują takie zapytania na kopię bazy do odczytu.',
    81: 'Gdyby krok wziął własne połączenie z puli, wyszedłby poza transakcję i zapisał się od razu. Zamykanie i zatwierdzanie zostaje w szkielecie, dlatego lambda nie może o nich zapomnieć.',
    82: 'Po takim zatwierdzeniu wyjątek w dalszym kroku cofnie tylko to, co było później. Zniknęło „wszystko albo nic”. Szkielet mógłby podawać połączenie, które na commit() odpowiada wyjątkiem.',
    83: 'Dopóki trwa, trzyma wiersze i połączenie, na które czekają inni. Dane od użytkownika zbierz wcześniej. Otwórz transakcję dopiero wtedy, gdy masz wszystko gotowe do zapisu.',
    84: 'DELETE i INSERT razem działają jak podmiana, bo inni nie widzą niezatwierdzonych zmian. Bez transakcji klienci trafiliby na pusty cennik. TRUNCATE zachowuje się inaczej i potrafi zablokować czytających.',
    85: 'Zwykle winna jest droga z wyjątkiem, na której nikt nie zawołał rollback(). Taka sesja trzyma blokady, choć nic nie robi. Bezpiecznikiem jest idle_in_transaction_session_timeout.',
    86: 'Dodaj przykład przelewu i wymień ACID. Potem powiedz, gdzie w Javie stoi commit() i rollback(). Zapytanie zmieniające dane to jeszcze nie to samo, bo transakcja może mieć ich wiele.',
    87: 'Optymistyczna zakłada, że konflikt jest rzadki, i niczego nie blokuje. Pesymistyczna każe innym czekać. Przy ostatnich biletach wybierz blokadę albo jeden UPDATE z warunkiem.',
    88: 'Zapis ze starą wersją kończy się OptimisticLockException, a pole zwiększa się samo. To samo piszesz tu ręcznie w WHERE wersja = ?. FOR UPDATE to w JPA osobna, pesymistyczna blokada.',
    89: 'Zamówienie, pozycje i magazyn zapiszą się razem. Ważne jest połączenie, a nie liczba tabel ani klucze między nimi. Dopiero druga baza wymaga drugiego połączenia i osobnego zatwierdzenia.',
    90: 'Zbędny plik nikomu nie szkodzi i można go usunąć w nocy. Wiersz bez pliku to błąd widoczny dla klienta. Dysk nie zna rollback(), więc sam musisz wybrać bezpieczniejszą kolejność.',
    91: 'Metoda skończyła się normalnie, więc wywołujący myśli, że się udało. Dane są cofnięte poprawnie, ale nikt o tym nie wie. Po rollback() zawsze rzuć wyjątek dalej.',
    92: 'Najpierw sprawdź wszystkie warunki, a zatwierdź na samym końcu. Po commit() możesz już tylko wykonać operację odwrotną, a w międzyczasie ktoś zobaczy błędny stan.',
    93: 'rollback() działa tylko do chwili zatwierdzenia. Przelew zwrotny zostawia w historii oba zdarzenia i widać, co się stało. Kopia bazy skasowałaby też wszystkie cudze operacje. Tak samo działa korekta faktury.',
    94: 'Pula pilnuje, żeby cudze zmiany nie trafiły do następnej osoby, więc cofa je i włącza z powrotem auto-commit. To dobry bezpiecznik, ale Twoje dane przepadają. Brak commit() pozostaje błędem.',
    95: 'Każde z 29 zamówień miało własny commit(), więc zostaje na stałe. Zapamiętuj, co już zrobiono, żeby po poprawce zacząć od trzydziestego, a nie wysłać pierwszych dwudziestu dziewięciu drugi raz.',
    96: 'NullPointerException i IllegalStateException to RuntimeException, więc są objęte. Error dziedziczy po innej klasie i przeleci obok rollback(). Przy nim też warto cofnąć i rzucić dalej.',
    97: 'Tak działa każdy formularz w internecie: otwierasz go, myślisz i zapisujesz. W tym czasie ktoś mógł zmienić dane, a krótka transakcja tego nie wykryje. Zrobi to dopiero warunek przy zapisie.',
    98: 'W dwudziestej kopii ktoś w końcu zapomni o rollback() albo o rzuceniu wyjątku. Jeden szkielet poprawiasz i testujesz w jednym miejscu. Szybkość jest taka sama, bo polecenia są te same.',
    99: 'Dwa połączenia to dwie transakcje, liczenie w Javie gubi zmiany, a commit() w finally zapisuje też nieudaną połowę. Ponawianie z auto-commit odejmie pieniądze kilka razy.',
    100: 'Do tego dochodzi warunek w UPDATE, gdy kilka osób zmienia to samo. Transakcja nie naprawi złej logiki, a zbyt częste commit() rozbija ją na kawałki. Przydaje się w każdym sklepie, nie tylko w banku.',
  },
};

module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jeden błąd, cztery zakończenia', t: 'Przelew ma trzy kroki: odejmij, sprawdź dane, dodaj. W środku zawsze leci wyjątek. Zmieniamy tylko sposób obsługi i patrzymy na sumę pieniędzy. Na początku jest 100 zł.\n\n1. **Autocommit**: odjęcie zapisało się od razu. W bazie jest 70 zł, a 30 zniknęło.\n2. **`catch (SQLException e)`**: wyjątek był zwykły, z Javy. Nikt go tu nie złapał, więc nie było `rollback()`. Zmiana wisi, a ustawienie `setAutoCommit(true)` w `finally` ją **zatwierdza**. Znowu 70.\n3. **`catch (SQLException | RuntimeException e)`**: cofnięte, jest 100.\n4. **Dwa połączenia**: drugi krok poszedł innym i zapisał się sam. Po `rollback()` pierwszego jest 130. Pieniądze powstały z niczego.\n\nPunkt drugi jest najbardziej podstępny. Kod wygląda jak z podręcznika, a psuje go jedno słowo w `catch`.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:cztery;DB_CLOSE_DELAY=-1";

static void zmien(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement()) { s.executeUpdate(sql); }
}

static final String ODEJMIJ = "UPDATE konta SET saldo = saldo - 30 WHERE id = 1";
static final String DODAJ = "UPDATE konta SET saldo = saldo + 30 WHERE id = 2";

static void sprawdzDane() { Integer.parseInt("30 zł"); }          // NumberFormatException

static void autocommit(Connection c) throws SQLException {
    zmien(c, ODEJMIJ);
    sprawdzDane();
    zmien(c, DODAJ);
}

static void waskiCatch(Connection c) throws SQLException {
    c.setAutoCommit(false);
    try {
        zmien(c, ODEJMIJ);
        sprawdzDane();
        zmien(c, DODAJ);
        c.commit();
    } catch (SQLException e) {
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(true);                                     // zatwierdza to, co wisi
    }
}

static void szerokiCatch(Connection c) throws SQLException {
    c.setAutoCommit(false);
    try {
        zmien(c, ODEJMIJ);
        sprawdzDane();
        zmien(c, DODAJ);
        c.commit();
    } catch (SQLException | RuntimeException e) {
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(true);
    }
}

static void dwaPolaczenia(Connection c) throws SQLException {
    c.setAutoCommit(false);
    try (Connection drugie = DriverManager.getConnection(ADRES)) {
        zmien(c, ODEJMIJ);
        zmien(drugie, DODAJ);                                      // zapisane od razu
        sprawdzDane();
        c.commit();
    } catch (SQLException | RuntimeException e) {
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(true);
    }
}

interface Przelew { void zrob(Connection c) throws SQLException; }

try (Connection c = DriverManager.getConnection(ADRES)) {
    zmien(c, "CREATE TABLE konta (id INT PRIMARY KEY, saldo INT)");
    zmien(c, "INSERT INTO konta VALUES (1, 100), (2, 0)");
    Map<String, Przelew> wersje = new LinkedHashMap<>();
    wersje.put("autocommit", x -> autocommit(x));
    wersje.put("catch tylko SQLException", x -> waskiCatch(x));
    wersje.put("catch także RuntimeException", x -> szerokiCatch(x));
    wersje.put("dwa połączenia", x -> dwaPolaczenia(x));
    for (var w : wersje.entrySet()) {
        zmien(c, "UPDATE konta SET saldo = CASE id WHEN 1 THEN 100 ELSE 0 END");
        try {
            w.getValue().zrob(c);
        } catch (NumberFormatException e) { /* tak miało być */ }
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT SUM(saldo) FROM konta")) {
            r.next();
            System.out.println(w.getKey() + ": razem " + r.getInt(1) + " zł");
        }
    }
}
// autocommit: razem 70 zł
// catch tylko SQLException: razem 70 zł
// catch także RuntimeException: razem 100 zł
// dwa połączenia: razem 130 zł`,
    grafika: { plik: 't-w-srodku', svg: ['tabele', { title: 'Co wolno robić w środku transakcji', alt: 'Tabela sześciu czynności. Zapisy, które mają sens tylko razem, i odczyt z blokadą należą do środka. Sprawdzenie formularza zrób przed. E-mail, płatność i czekanie na człowieka zostaw na zewnątrz.', note: 'Transakcja ma być krótka. rollback() cofa tylko bazę.', tables: [{ name: 'Przed, w środku czy po?', cols: ['czynność', 'gdzie', 'dlaczego'], rows: [['sprawdzenie formularza', 'przed', 'nie wymaga bazy'], ['powiązane zapisy', 'w środku', 'wszystko albo nic'], ['odczyt salda FOR UPDATE', 'w środku', 'blokada trwa do commit()'], ['e-mail', 'po', 'nie da się go cofnąć'], ['płatność w obcym serwisie', 'po', 'trwa długo, nie cofnie się'], ['czekanie na człowieka', 'nigdy', 'blokady zatrzymają innych']], cell: { '0,1': 'net', '1,1': 'ok', '2,1': 'ok', '3,1': 'host', '4,1': 'host', '5,1': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: sto przelewów naraz', t: 'Cztery konta po 1000 zł, sto przelewów i osiem wątków. Na koniec suma musi wynosić dokładnie 4000 zł, a żadne konto nie może zejść poniżej zera.\n\n1. **Szkielet `wTransakcji`** ma `commit()`, `rollback()` i dołączanie drugiego wyjątku. Napisany raz.\n2. **Warunek w `UPDATE`** pilnuje salda. Zero wierszy znaczy „brak środków” i cofa całość.\n3. **Stała kolejność kont.** Zawsze najpierw ruszamy konto o mniejszym numerze. Gdyby jeden wątek szedł 1→2, a drugi 2→1, każdy czekałby na drugiego.\n4. **Ponawianie po 40001** zostaje jako ubezpieczenie. Powtarzamy całość, nie ostatni krok.\n5. **Odmowy są normalne.** Przelewy są duże, więc czasem brakuje pieniędzy. Liczba udanych może się różnić między uruchomieniami, dlatego wypisujemy tylko to, co musi być zawsze prawdą.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:bank;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=20000";

interface Praca { void zrob(Connection c) throws SQLException; }
static class BrakSrodkow extends RuntimeException { }

static void wTransakcji(Praca praca) throws SQLException {
    for (int proba = 1; ; proba++) {
        try (Connection c = DriverManager.getConnection(ADRES)) {
            c.setAutoCommit(false);
            try {
                praca.zrob(c);
                c.commit();
                return;
            } catch (SQLException | RuntimeException e) {
                try {
                    c.rollback();
                } catch (SQLException drugi) {
                    e.addSuppressed(drugi);                      // pierwszy błąd jest ważniejszy
                }
                boolean wyscig = e instanceof SQLException s && "40001".equals(s.getSQLState());
                if (!wyscig || proba == 5) throw e;
            }
        }
    }
}

static int zmien(Connection c, int id, int ile) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("UPDATE konta SET saldo = saldo + ? WHERE id = ? AND saldo + ? >= 0")) {
        p.setInt(1, ile);
        p.setInt(2, id);
        p.setInt(3, ile);
        return p.executeUpdate();
    }
}

static boolean przelej(int z, int na, int kwota) throws SQLException {
    try {
        wTransakcji(c -> {
            int pierwsze = Math.min(z, na), drugie = Math.max(z, na);     // zawsze ta sama kolejność
            for (int id : new int[]{pierwsze, drugie}) {
                if (zmien(c, id, id == z ? -kwota : kwota) != 1) throw new BrakSrodkow();
            }
        });
        return true;
    } catch (BrakSrodkow e) {
        return false;
    }
}

try (Connection c = DriverManager.getConnection(ADRES); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE konta (id INT PRIMARY KEY, saldo INT)");
    s.execute("INSERT INTO konta VALUES (1, 1000), (2, 1000), (3, 1000), (4, 1000)");
    Random los = new Random(7);
    List<Callable<Boolean>> zadania = new ArrayList<>();
    for (int i = 0; i < 100; i++) {
        int z = los.nextInt(4) + 1, na = z % 4 + 1, kwota = 100 + los.nextInt(500);
        zadania.add(() -> przelej(z, na, kwota));
    }
    int udane = 0, odmowy = 0;
    try (ExecutorService pula = Executors.newFixedThreadPool(8)) {
        for (Future<Boolean> f : pula.invokeAll(zadania)) { if (f.get()) udane++; else odmowy++; }
    }
    try (ResultSet r = s.executeQuery("SELECT SUM(saldo), MIN(saldo) FROM konta")) {
        r.next();
        System.out.println("suma: " + r.getInt(1) + ", nikt poniżej zera: " + (r.getInt(2) >= 0));
        System.out.println("udane i odmowy razem: " + (udane + odmowy) + ", były udane: " + (udane > 0));
    }
}
// suma: 4000, nikt poniżej zera: true
// udane i odmowy razem: 100, były udane: true` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Suma pieniędzy się nie zgadza.** Autocommit, wąski `catch` albo dwa połączenia.\n- **Program widzi zmianę, a po restarcie jej nie ma.** Zabrakło `commit()`.\n- **Zmiany zapisują się mimo wyjątku.** `setAutoCommit(true)` w `finally` zatwierdziło to, co wisiało.\n- **`Deadlock detected`.** Konta zmieniane w różnej kolejności.\n- **Wpis o nieudanej próbie zniknął.** Był w tej samej transakcji, która się cofnęła.\n- **Klient dostał dwa e-maile.** Wysłanie jest w środku, a transakcję ponowiono.\n- **Zapytania innych osób czekają.** Ktoś trzyma otwartą transakcję, np. podczas rozmowy z serwisem płatności.' },
];
