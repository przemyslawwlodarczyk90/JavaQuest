// 09/16 paczki (batch) w JDBC: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Masz plik z 50 000 produktów. Wysyłane po jednym trafiają do bazy przez kilka minut. Wysłane paczkami trafią tam w kilka sekund. W tej lekcji nauczysz się pakować polecenia i radzić sobie z wierszem, który jest zły.\n\nPo tej lekcji będziesz umieć:\n\n- policzyć, ile czasu zabiera samo czekanie,\n- napisać import porcjami i nie zgubić ostatniej,\n- znaleźć zły wiersz bez utraty dobrych,\n- wznowić przerwany import od właściwego miejsca.' },
    2: { t: 'Baza dodaje wiersz bardzo szybko. Wolna jest droga: Java wysyła polecenie, czeka na odpowiedź i dopiero wysyła następne. Przy 1 ms drogi 50 000 wierszy to 50 sekund samego czekania. Paczka, czyli `batch`, wysyła wiele poleceń naraz i czeka rzadko.\n\nDrugi koszt to zatwierdzanie. Przy włączonym auto-commit każdy wiersz może osobno czekać na zapis na dysk. Dlatego paczka i transakcja idą w parze: pierwsza oszczędza podróże, druga zatwierdzenia.' },
    3: { t: 'Mieszkasz na czwartym piętrze i masz 20 słoików w samochodzie. Możesz wejść 20 razy z jednym słoikiem albo raz z pełną skrzynką. Słoiki są te same, tylko schodów mniej. Skrzynki z 500 słoikami już nie uniesiesz, dlatego dzielisz na porcje. Schody to sieć, a skrzynka to paczka. Im dalej do bazy, tym więcej zyskujesz.' },
    4: { t: 'Przykład dla sieci, w której droga tam i z powrotem trwa 1 ms. Baza w obu przypadkach dodaje tyle samo wierszy, znika tylko czekanie na odpowiedź po każdym z nich:' },
    5: { t: '`addBatch()` tylko odkłada wartości. Do bazy jadą przy `executeBatch()`, które oddaje tablicę: ile wierszy zmieniło każde polecenie, w kolejności dodania. Potem paczka jest pusta i można zbierać następną. Gdy się rozmyślisz przed wysłaniem, odłożone wiersze wyrzuci `clearBatch()`:' },
    6: { t: 'Wysyłaj co 1000, a po pętli resztę. O tej reszcie najłatwiej zapomnieć, bo przy okrągłej liczbie wierszy wszystko działa. Każda porcja ma własny `commit()`, więc błąd w piątej nie cofa czterech poprzednich, a w pamięci leży najwyżej 1000 wierszy:' },
    7: { t: 'Dobry import odkłada złe wiersze na bok i pamięta, gdzie skończył. Wiersz sprawdzony już w Javie, np. pod kątem długości i ceny, nie zepsuje całej porcji w bazie:' },
    8: { t: '`executeBatch()` rzuca `BatchUpdateException`. `getUpdateCounts()` pokazuje, co się udało. Co się stało z resztą, zależy od bazy: H2 próbuje dalej, PostgreSQL przerywa. W naszej próbie w H2 trzy wiersze o numerach 1, 1 i 2 dały wynik `1, -3, 1`.\n\nDlatego zawsze używaj transakcji i `rollback()`, a wynik będzie wszędzie taki sam. Potem możesz wysłać tę porcję po jednym wierszu i znaleźć winnego. Po błędzie paczka jest już pusta, więc trzymaj wiersze porcji w liście.' },
    9: { t: '- Import cennika, wyciągu z banku, listy uczniów.\n- Nocne przeliczanie i archiwizacja.\n- Spring: `jdbcTemplate.batchUpdate(…)`.\n- Hibernate: ustawienie `hibernate.jdbc.batch_size`.\n- Zamówienie z wieloma pozycjami: nagłówek, a potem paczka pozycji.\n- Naprawdę duże pliki: `COPY` w PostgreSQL.' },
    10: { t: '- Milion `addBatch()` przed jednym `executeBatch()`: brakuje pamięci.\n- Zapomniana ostatnia porcja: ginie końcówka pliku.\n- Włączony auto-commit: każdy wiersz zatwierdzany osobno.\n- `prepareStatement` w środku pętli: paczka zawsze ma jeden wiersz.\n- Wartość z poprzedniego wiersza zostaje, gdy zapomnisz `setNull`. Olek dostanie wtedy telefon Anny.\n- Dwa importy zmieniają te same wiersze w innej kolejności: grozi zakleszczenie.' },
    11: { t: 'Cały plik leży w pamięci, a błąd na końcu kasuje godzinę pracy. Do tego `prepareStatement` w pętli sprawia, że każda „paczka” ma jeden wiersz, więc podróży jest tyle samo co bez paczek:' },
    12: { t: 'Numer ostatniego wiersza zapisuje się w tej samej transakcji co porcja. Po awarii albo są oba, albo żadne. Gdyby postęp szedł osobno, przerwa między zapisami oznaczałaby zgubioną albo podwojoną porcję:' },
    13: { t: 'Metody i liczby, które możesz zobaczyć. Dwa ostatnie wiersze to ustawienia w adresie bazy, które łączą wiele `INSERT` w jedno polecenie:' },
    14: { t: '- Kilka wierszy: zwykłe `executeUpdate()`.\n- Setki i więcej: paczki po 500–1000.\n- Zmiana wielu wierszy tą samą regułą: jeden `UPDATE … WHERE`, bez pętli.\n- Miliony z pliku: `COPY` albo tabela pośrednia.\n- Złe wiersze możliwe: porcje i lista odrzuconych.\n- Połowa danych gorsza niż żadne, np. lista przelewów: jedna transakcja na całość.\n\nZysk mierz na bazie za siecią. H2 działa w tym samym programie, więc pokaże niewielki.' },
    15: { t: 'Paczka oszczędza podróże do bazy. Przygotuj polecenie raz, odkładaj przez `addBatch()` i wysyłaj co około 1000 wierszy w transakcji. Pamiętaj o ostatniej niepełnej porcji. Zapisuj postęp razem z danymi, a złe wiersze odkładaj z numerem i powodem. Na końcu porównaj liczbę wczytanych i odrzuconych z liczbą wierszy w pliku.' },
  },
  o: {
    20: { A: 'Baza przyjmuje najwyżej tysiąc poleceń naraz' },
    21: { D: 'Równo 10, bo tyle ma pula połączeń' },
    31: { D: 'Osobny wątek dla każdego wiersza' },
    32: { A: 'Włączyć auto-commit na czas COPY', B: 'Usunąć na stałe wszystkie reguły z właściwej tabeli' },
    33: { B: 'Trzyma kopię zapasową głównej tabeli' },
    40: { A: 'Zbyt długa transakcja', C: 'Brak metody equals() w encji' },
    41: { C: 'O większej puli połączeń' },
    47: { D: 'Jednym, po wyłączeniu kluczy obcych' },
    54: { A: 'Dodanie indeksów przed wczytaniem', B: 'Zatwierdzanie po każdym wierszu' },
    57: { C: 'Plik z samymi poprawnymi cenami' },
    61: { C: 'Włączenie auto-commit' },
    64: { A: '500 osobnych transakcji', C: 'TRUNCATE na całej tabeli' },
    67: { C: 'Wydłużyć limit czasu w przeglądarce' },
    72: { A: 'Rozmiar puli połączeń', B: 'Liczbę znaków ? w zapytaniu', C: 'Kodowanie pliku z danymi' },
    82: { A: 'Żeby pula nie zamknęła połączenia' },
    86: { D: 'Pomnożyć liczbę wierszy przez 1 ms' },
    92: { C: 'Pełny ślad każdego wyjątku' },
    99: { A: 'Tylko numer ostatniego wiersza', D: 'Tylko rozmiar pliku z danymi' },
  },
  w: {
    1: 'Podróży do bazy jest mniej, więc mniej czekasz. Samo dodanie wiersza i sprawdzenie reguł trwa tyle samo, bo baza robi tę samą pracę. Dlatego największy zysk widać, gdy baza stoi daleko.',
    2: 'Wartości czekają w pamięci programu i pojadą do bazy dopiero przy executeBatch(). Bez niego w tabeli nic się nie pojawi i nie będzie też żadnego wyjątku, więc łatwo to przeoczyć.',
    3: 'Kolejność jest taka jak przy addBatch(), więc wiesz, które polecenie co zmieniło. Wynik 0 przy UPDATE znaczy, że takiego wiersza nie było. Sumę musisz policzyć sam.',
    4: 'Nikt nie zawołał executeBatch(). Trzy wiersze zostały tylko odłożone i przepadły razem z zamkniętym poleceniem. Program skończył się bez wyjątku, więc błąd widać dopiero w tabeli.',
    5: 'Każde addBatch() odłożyło osobny komplet wartości, a executeBatch() wysłało wszystkie naraz. W tabeli są więc trzy wiersze. Jedna wysyłka nie znaczy jednego wiersza.',
    6: 'Porcje po 2 wysłały się przy i = 2 oraz i = 4. Piąty wiersz czekał na szósty i nikt go nie wysłał. Po pętli brakuje jeszcze jednego executeBatch() dla reszty.',
    7: 'executeBatch() opróżnia paczkę po wysłaniu. Drugie wywołanie nie ma już czego wysłać i oddaje pustą tablicę, a nie błąd. Dzięki temu porcje się nie powtarzają.',
    8: 'clearBatch() wyrzucił odłożone wiersze bez wysyłania, więc tablica wyników jest pusta. Przydaje się, gdy w trakcie zbierania porcji okaże się, że dane są złe.',
    9: 'Konta 9 nie ma, więc drugie polecenie zmieniło 0 wierszy. Dla bazy to poprawny wynik, a nie wyjątek. Przejrzyj tablicę sam, inaczej brakujące konto zostanie niezauważone.',
    10: 'Parametr zostaje po addBatch(), więc drugie odłożyło ten sam numer 7. Klucz główny nie przyjmie go dwa razy. W H2 wyjątek z paczki ma kod pierwszego błędu, czyli 23505.',
    11: 'H2 próbuje wszystkich i odrzuca tylko powtórkę, więc zostają 1 i 2. PostgreSQL przerwałby na błędzie. Żeby wynik nie zależał od bazy, używaj transakcji i rollback().',
    12: 'Wyjątek poleciał przed commit(), a rollback() cofnął całą porcję, także udane wiersze 1 i 2. Taki sam wynik dostaniesz w każdej bazie, i dlatego paczki trzyma się w transakcji.',
    13: 'EXECUTE_FAILED ma wartość -3 i oznacza polecenie, które się nie udało. Wartość -2 znaczy „udało się, ale nie wiem, ile wierszy”. Porównuj ze stałymi ze Statement, a nie z liczbami.',
    14: 'Parametr zostaje po addBatch(). Pominięte setString(2, …) dało więc Olkowi telefon Anny i nikt nie zgłosił błędu. Pustą wartość też trzeba ustawić, przez setString(2, null) albo setNull().',
    15: 'Pierwsze polecenie dodało dwa wiersze, drugie usunęło jeden, a tablica ma po jednej liczbie na polecenie. Zwykły Statement może mieć w paczce różne polecenia, byle bez cudzych wartości w tekście.',
    16: 'Paczka jest dla poleceń, które zmieniają dane, a wynikiem jest tablica liczb, nie wiersze. Do wielu odczytów użyj jednego zapytania z IN albo JOIN, ono też oszczędza podróże.',
    17: 'Pętla skacze co 2: od 0 do 2 i od 2 do 3. Math.min pilnuje końca listy, bez niego ostatnia porcja sięgałaby poza zakres i poleciałby wyjątek. Ostatnia porcja bywa więc krótsza.',
    18: 'addBatch() odkłada komplet wartości, a tu żadnej nie ustawiono. Sterownik nie wstawi null za Ciebie, tylko zgłosi brak parametru. Gdy chcesz pustą wartość, powiedz to wprost przez setNull().',
    19: 'W środku pętli każde polecenie jest nowe i ma w paczce tylko jeden wiersz, więc zysk znika. Do tego zostają setki niezamkniętych poleceń. Przygotuj raz, a w pętli zmieniaj same parametry.',
    20: 'addBatch() niczego nie wysyła, więc milion kompletów wartości leży w Javie aż do końca. Porcja po 500–1000 daje prawie cały zysk, a większe porcje pomagają już niewiele.',
    21: 'Najlepsza wartość zależy od sieci i wielkości wiersza, więc zmierz ją u siebie. Skok między 1 a 100 jest największy, potem coraz mniejszy. Cały plik naraz zająłby za dużo pamięci.',
    22: 'Zależnie od bazy każdy wiersz może być zatwierdzany osobno i czekać na dysk. Błąd w środku zostawi wtedy część porcji w tabeli. Wyłącz auto-commit i wołaj commit() po porcji.',
    23: 'Wolna droga po jednym wierszu dotyczy tylko tej porcji. 999 dobrych wierszy zostaje, a zły trafia na listę do poprawy. Powtarzanie bez zmian zawsze skończy się tym samym błędem.',
    24: 'W PostgreSQL błąd psuje transakcję i dalsze polecenia są odrzucane. W H2 i MySQL (domyślnie) reszta może się wykonać. Nie opieraj programu na tej różnicy, tylko na rollback().',
    25: 'Po starcie program czyta ten numer i pomija to, co już jest w bazie. Postęp i dane muszą być w jednej transakcji, inaczej mogą się rozjechać o porcję. Godzina z logu nie wskaże wiersza.',
    26: 'Awaria między nimi zostawi dane bez informacji o postępie, więc po starcie ta sama porcja pojedzie jeszcze raz. Jedna transakcja na oba zapisy usuwa ten problem.',
    27: 'Reguła jest ta sama dla wszystkich, więc baza zrobi to jednym poleceniem i bez wysyłania danych do Javy. Paczka jest potrzebna wtedy, gdy każdy wiersz dostaje inną wartość.',
    28: 'Istniejące wiersze się zmienią, a nowe dodadzą. H2 ma do tego MERGE, PostgreSQL ON CONFLICT. Import można wtedy bezpiecznie powtórzyć. Sam wyjątek 23505 zatrzymałby go na pierwszym znanym produkcie.',
    29: 'Baza dostaje jedno polecenie z wieloma grupami VALUES zamiast setek osobnych. Często daje to kilkukrotne przyspieszenie. Wyniki mogą wtedy wynosić -2, czyli „udało się, liczby brak”.',
    30: 'Sterownik wie, że polecenie się udało, ale nie zna liczby. Zwykłe sumowanie tablicy da wtedy bzdurę, bo doda minus dwójki. Do liczenia użyj własnego licznika albo zapytania.',
    31: 'COPY czyta cały strumień danych jednym poleceniem i pomija większość pracy przy pojedynczych INSERT. Z Javy uruchamia go CopyManager ze sterownika PostgreSQL. Zwykłe paczki też zadziałają, tylko wolniej.',
    32: 'Kolumny tekstowe bez reguł przyjmą wszystko, więc COPY się uda. Potem jednym zapytaniem znajdziesz złe wiersze, a dobre przeniesiesz. Reguły we właściwej tabeli zostają i dalej jej pilnują.',
    33: 'Klienci widzą do końca stare dane, a Ty spokojnie szukasz błędów zapytaniami. Podmiana to dwa krótkie polecenia w jednej transakcji. Kopia zapasowa służy do czegoś innego.',
    34: 'Metoda oddaje listę wszystkich wierszy, więc cały plik musi się zmieścić w pamięci. Files.lines() czyta po kawałku. Zamknij go w try, bo do końca trzyma otwarty plik.',
    35: 'addBatch() tylko odkłada wartości i niczego nie porównuje. Mapa w Javie pozwala wybrać, który wiersz wygrywa, zanim cokolwiek wyślesz. Sam błąd z bazy cofnąłby całą porcję.',
    36: 'W H2 trzy polecenia dały nam numery 1, 2 i 3, w kolejności dodania. Tablica z executeBatch() to liczby zmienionych wierszy, nie klucze. MAX(id) pomyli się, gdy ktoś dodaje równocześnie.',
    37: 'Pozycja musi wskazać istniejące zamówienie, inaczej klucz obcy ją odrzuci. Najpierw więc paczka nagłówków i odczyt ich numerów, potem paczka pozycji. Dwie wysyłki zastępują dziesiątki podróży.',
    38: 'H2 działa w tym samym programie, więc podróży prawie nie ma i nie ma czego oszczędzać. Na serwerze każda trwa około milisekundy albo dłużej. Mierz więc na bazie za siecią.',
    39: 'executeBatch() nie oddaje wierszy, a SELECT w paczce kończy się wyjątkiem. Jedno zapytanie po całą listę zastąpi tysiąc podróży. To ten sam zysk, tylko innym sposobem.',
    40: 'Hibernate musi znać numer zaraz po dodaniu, a przy IDENTITY nadaje go dopiero baza, więc INSERT idzie po jednym. Z sekwencją numery są pobrane wcześniej i paczki działają.',
    41: 'Sesja pamięta każdy zapisany obiekt i przy każdym zapisie sprawdza je wszystkie, więc import zwalnia z każdą chwilą. Po porcji wyślij zmiany przez flush() i opróżnij sesję przez clear().',
    42: 'Podajesz listę, rozmiar porcji i sposób ustawiania parametrów, a o ostatniej porcji pamięta Spring. query() służy do odczytu, a adnotacji @Batch w Springu nie ma.',
    43: 'Bez transakcji każda wysłana porcja działa na własną rękę, więc awaria w trzeciej zostawi dwie pierwsze. Dodaj @Transactional, jeśli lista ma się zapisać w całości albo wcale.',
    44: 'Zaletą jest „wszystko albo nic”, ceną długie blokady i praca od zera po błędzie w ostatnim wierszu. Tabela pośrednia i krótka podmiana na końcu dają jedno i drugie.',
    45: 'Np. lista przelewów z jednego dokumentu: część wypłat zrobiona, a część nie, to kłopot dla ludzi. Cennik zwykle może wejść porcjami. Decyduje znaczenie danych, a nie liczba wierszy.',
    46: '„Odrzucono 12” nikomu nie pomoże, bo nie wiadomo których. Z numerem, treścią i powodem ktoś poprawi plik w kilka minut i wczyta tylko brakujące wiersze.',
    47: 'Jedna wielka transakcja długo trzyma blokady i rozdyma dziennik bazy. Porcja po kilka tysięcy z własnym commit() przeszkadza mniej, a po przerwaniu zaczynasz tam, gdzie skończyłeś.',
    48: 'Zero znaczy, że nic już nie pasuje do warunku. Tabela wcale nie musi być pusta, bo nowsze wpisy mają zostać. Dodaj limit obrotów, jeśli ktoś ciągle dopisuje pasujące wiersze.',
    49: 'Przygotowane polecenie ma już swój SQL i zmieniają się tylko parametry, więc wołasz addBatch() bez argumentu. Metoda z tekstem jest widoczna, bo klasa dziedziczy ją po Statement. H2 odpowiada błędem 90130.',
    50: 'Cudza nazwa trafia do treści polecenia, więc apostrof ją zepsuje, a atakujący dopisze swoje. Do wartości służy PreparedStatement z ?. Paczki zwykłego Statement zostaw na stałe napisy z kodu.',
    51: 'Możesz więc najpierw dodać wiersz, a potem go zmienić w tej samej paczce. Wyniki są w tej samej kolejności, dlatego po numerze w tablicy trafisz do właściwego wiersza pliku.',
    52: 'Między setString() jednego wątku a jego addBatch() wejdzie drugi i podmieni wartości. Powstanie wiersz z nazwą jednego produktu i ceną innego. Każdy wątek powinien mieć własne połączenie i polecenie.',
    53: 'Cztery połączenia to cztery transakcje, więc nie da się cofnąć całości jednym rollback(). Każda część potrzebuje własnego numeru ostatniego wiersza i własnej listy odrzuconych.',
    54: 'Każdy indeks trzeba poprawiać przy każdym dodanym wierszu. Zbudowanie go raz, na końcu, jest tańsze. Rób tak tylko z tabelą, z której nikt jeszcze nie korzysta.',
    55: 'Przecinek w liczbie zrozumie człowiek, ale nie SQL. Błąd wykryty w Javie dotyczy jednego wiersza i trafia na listę odrzuconych. Wykryty dopiero w bazie cofnie całą porcję.',
    56: 'Dla i = 0 warunek 0 % 1000 == 0 jest prawdziwy, więc pierwszy wiersz jedzie sam. Danych to nie psuje, ale plan się przesuwa. Prościej liczyć osobno, ile wierszy jest odłożonych.',
    57: 'Błędy siedzą na granicach. Zapomniana ostatnia porcja wychodzi właśnie przy „plus jeden”, a pusty plik sprawdza, czy program nie wysyła niczego. Duży plik trwa długo i może niczego nie pokazać.',
    58: 'Bez nich wejdą pozycje bez zamówień i nikt tego nie zauważy. Zwykle wystarczy dobra kolejność tabel i tabela pośrednia. Jeśli już wyłączasz, sprawdź na końcu, czy wszystko do siebie pasuje.',
    59: 'Każdy commit() to osobna podróż i czekanie na trwały zapis na dysk, a tego właśnie chciałeś uniknąć. Zatwierdzaj po porcji: ryzykujesz wtedy tylko tyle, ile w niej jest.',
    60: 'Każdy commit() od razu pokazuje swoją porcję, więc przez chwilę cennik jest pół nowy, pół stary. Jeśli to przeszkadza, wczytaj do tabeli pośredniej i podmień wszystko jedną transakcją.',
    61: 'Limit czasu przerwie czekanie, a mniejsza porcja szybciej się kończy i łatwiej ją powtórzyć. Często winna jest blokada innej transakcji. Większa paczka tylko wydłużyłaby czekanie.',
    62: 'Dane są poprawne, zabrakło tylko szczęścia, a porcja jest małą transakcją, więc powtórka jest tania. Po wykonaniu paczka jest pusta, dlatego dodaj jej wiersze ponownie z listy.',
    63: 'W H2 drugie wywołanie oddało nam pustą tablicę, czyli nie wysłało nic. Inny sterownik może się zachować inaczej. Trzymaj porcję w liście i po błędzie zbuduj ją od nowa.',
    64: 'Jedno polecenie, jedna podróż i jeden wynik z liczbą usuniętych. TRUNCATE skasowałoby wszystko, a nie te 500. Bardzo długie listy podziel albo wstaw do tabeli tymczasowej.',
    65: 'PostgreSQL przyjmuje do 65535 parametrów w jednym poleceniu. Przy 20 kolumnach to 65535 / 20, czyli 3276 wierszy. Z większą liczbą kolumn limit przyjdzie jeszcze szybciej.',
    66: 'Każdy wpis to formatowanie tekstu i zapis do pliku, a ważne błędy giną w tłumie. Loguj co porcję: numer, liczbę wierszy i czas. Szczegóły zostaw dla odrzuconych.',
    67: 'Połączenie z przeglądarką może się zerwać po minucie, a wtedy nie wiadomo, czy import trwa. Przyjmij plik, odpowiedz od razu i licz w tle. Postęp i tak masz w tabeli importy.',
    68: 'Druga osoba dostanie 23505 na samym początku, zanim cokolwiek wczyta. addBatch() nie porównuje wierszy z cudzym importem. Skrót SHA-256 wykryje też plik o zmienionej nazwie.',
    69: '10 000 × 2 ms = 20 000 ms, czyli 20 sekund, i to bez pracy samej bazy. Paczki po 1000 zmniejszą to do 10 × 2 ms, czyli 20 ms. Pomyłka o zero bierze się z zamiany ms na sekundy.',
    70: 'Cztery pełne porcje to 4000 wierszy, a piąta ma pozostałe 300. O tej piątej najłatwiej zapomnieć, bo warunek w pętli już się dla niej nie spełni. Stąd executeBatch() po pętli.',
    71: 'Dla 4300 i 1000: 5299 / 1000 = 5. Dzielenie liczb całkowitych obcina w dół, więc samo n / s dałoby 4 i zgubiło resztę. Przy równych 4000 wzór nadal daje 4.',
    72: 'Bez indeksu baza przegląda całą, coraz większą tabelę przy każdym wierszu, więc każdy import jest wolniejszy od poprzedniego. Pula i kodowanie nie zależą od tego, ile danych już leży w tabeli.',
    73: 'Drugie uruchomienie daje ten sam stan co pierwsze, więc po awarii możesz po prostu spróbować znowu. Pomaga MERGE i zapisany postęp. Zwykły INSERT podwoiłby dane albo rzucił 23505.',
    74: 'MERGE w tej postaci dodaje i zmienia to, co jest w pliku, a o reszcie nic nie wie. Wycofane produkty oznacz osobno, np. te, których nie było w ostatnim imporcie.',
    75: 'Import zadziała poprawnie, tylko dane są złe, więc żaden wyjątek nie poleci. Prosty próg, np. połowa zwykłej liczby, ratuje przed katastrofą. Porównaj liczby przed podmianą, nie po niej.',
    76: 'Słowa „cena” nie zamienisz na liczbę, więc nagłówek trafiłby do odrzuconych. Jest jednak cenny: gdy dostawca zamieni kolumny, zauważysz to, zanim cena trafi do kodu produktu.',
    77: 'Plik był w UTF-8, a przeczytano go jako inne kodowanie, więc jedna litera zamieniła się w dwa znaki. Podaj je jawnie w Files.lines(plik, charset). Baza dostała już zepsuty tekst.',
    78: 'split nie wie nic o cudzysłowach, więc „M8” stanie się osobną kolumną, a cena przeskoczy o jedną dalej. CSV pozwala na średniki w środku. Użyj gotowej biblioteki, np. Apache Commons CSV.',
    79: 'Wysłanie i zatwierdzenie to dwie różne rzeczy. Bez commit() cały import zniknie po zamknięciu połączenia, przynajmniej w większości baz. W trakcie program widzi wiersze, więc łatwo dać się zmylić.',
    80: 'int kończy się na 2 147 483 647, więc większa liczba się w nim nie zmieści. Metoda oddaje long[], a dla jednego polecenia jest executeLargeUpdate(). Spotkasz to rzadko, ale warto znać.',
    81: 'Lista 250 rekordów to trzy żądania: 100, 100 i 50. Ta sama metoda dzieląca listę przyda się i tu, razem z pułapką ostatniej porcji. Podobnie trzeba obsłużyć częściowe błędy.',
    82: 'Bez niej 999 wierszy mogłoby czekać do rana na tysięczny. Duży ruch obsługuje pierwsza zasada, mały druga. Przy wyłączaniu programu wyślij też resztę, która jeszcze czeka.',
    83: 'Baza nigdy ich nie widziała, więc nie ma czego odtworzyć. Dlatego postęp zapisuj dopiero razem z danymi. Plik albo kolejka powinny dać się odczytać jeszcze raz od zapisanego miejsca.',
    84: 'Pierwszy proces trzyma konto 1 i czeka na 2, drugi odwrotnie. Posortuj wiersze po numerze przed dodaniem do paczki. Wtedy jeden proces po prostu poczeka, aż drugi skończy.',
    85: 'Warunek WHERE wersja = ? nie pasował do żadnego wiersza. Zero nie jest błędem dla bazy, więc paczka idzie dalej. Musisz sam zdecydować: pominąć, odczytać ponownie czy cofnąć całość.',
    86: 'Liczy się sieć, indeksy i wielkość tabeli, a tego nie widać w rozmiarze pliku. Próbka na laptopie z H2 też powie mało. Zmierz np. 10 000 wierszy na podobnym serwerze i pomnóż.',
    87: 'Wspomnij o złych wierszach, ostatniej porcji i wznawianiu. To odróżnia kogoś, kto naprawdę robił importy. Jeden sklejony napis to SQL Injection i przekroczone limity bazy.',
    88: 'Reguły tabeli są sprawdzane tak samo, a dane trafiają na dysk. Podaj liczby: 10 000 wierszy i 2 ms drogi to 20 sekund czekania, a w paczkach po 1000 tylko 20 ms.',
    89: 'Obcięcie bez śladu psuje dane tak, że nikt tego nie zauważy. Skasowanie całości karze 9999 dobrych wierszy za jeden zły. Długość sprawdź w Javie, zanim wiersz trafi do paczki.',
    90: '20 podróży po 1 ms to 20 ms, czego nikt nie poczuje. Paczka ma sens, gdy wierszy są setki albo operacja jest częsta. Prostszy kod to też mniej miejsc na zapomnianą porcję.',
    91: 'Parametry zostają do zmiany albo do clearParameters(), po którym H2 zgłosi brak wartości. Czasem to wygodne, np. ten sam numer zamówienia przy wszystkich pozycjach. Gorzej, gdy to przypadek.',
    92: 'Suma wczytanych i odrzuconych musi dać liczbę wierszy w pliku. To najprostsza kontrola, że nic nie zginęło. Pełne ślady wyjątków zostaw w logu, tu wystarczy krótki powód.',
    93: '940 + 40 = 980, więc 20 wierszy zniknęło bez śladu. Podejrzana jest ostatnia porcja albo puste linie pominięte bez wpisu. Bez tej kontroli nikt by o nich nie wiedział.',
    94: 'Dostaniesz 25P02 przy każdym następnym poleceniu, a prawdziwy powód jest w pierwszym błędzie. Cofnij porcję albo wróć do punktu zapisu. H2 pozwala iść dalej, więc test na nim tego nie pokaże.',
    95: 'Nagłówek w jednej porcji, a pozycje w drugiej to po awarii pół zamówienia. Dziel na granicy zamówień, nawet jeśli porcja wyjdzie raz na 980, a raz na 1020 wierszy.',
    96: 'Wystarczy wiersz w tabeli importy z UNIQUE: kto go doda, ten pracuje, a reszta dostanie 23505. Gotowe rozwiązanie dla Springa to ShedLock. Różne godziny zawiodą, gdy jeden import się przeciągnie.',
    97: 'close() działa też po wyjątku, a wtedy nie chcesz zapisać reszty. Samo zamknięcie nie powinno zmieniać danych. Dlatego ostatnie executeBatch() piszesz jawnie, zaraz po pętli.',
    98: 'Pierwszy ma paczki po jednym wierszu, drugi trzyma cały plik w pamięci. W ostatnim nic się nie zapisze, bo commit() nie wysyła odłożonej paczki i niczego nie zgłasza.',
    99: 'Suma kwot z pliku i z tabeli musi być równa. Sama liczba wierszy nie wykryje przesuniętych kolumn ani cen razy sto. To, że program się skończył, mówi tylko o braku wyjątku.',
    100: 'Gdy reguła jest jedna dla wszystkich wierszy, wystarczy jeden UPDATE bez paczki. Większa porcja szybko przestaje pomagać, a transakcja jest potrzebna i tak, bo bez niej błąd zostawi część danych.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: co leży w skrzynce', t: 'Paczka jest niewidoczna, więc łatwo się pomylić, co w niej zostało. Ten program po każdym kroku pokazuje stan. Kolumna `kod` nie pozwala na powtórki.\n\n1. **`commit()` nie wysyła paczki.** Dwa wiersze są odłożone, zatwierdzamy i w tabeli nadal jest zero. Żadnego błędu nie ma.\n2. **`clearBatch()`** wyrzuca odłożone. Następne `executeBatch()` oddaje pustą tablicę.\n3. **`executeBatch()`** wysyła trzy wiersze i opróżnia skrzynkę. Drugie wywołanie nie ma już czego wysłać.\n4. **Numery nadane przez bazę** też da się odebrać. Poproś o nie przy `prepareStatement`, a `getGeneratedKeys()` odda jeden wiersz na każdy dodany produkt.\n5. **Zły wiersz w środku.** Drugi z trzech powtarza kod. H2 dodała pierwszy i trzeci, a `-3` stoi tam, gdzie był błąd. Dopiero `rollback()` wraca do trzech produktów.\n\nPozycja w tablicy to kolejność `addBatch()`. Dzięki temu z `-3` odczytasz, który wiersz pliku był zły. PostgreSQL po błędzie nie próbuje reszty, więc jego tablica nie wskaże wszystkich złych wierszy.', k: String.raw`import java.sql.*;

static void odloz(PreparedStatement p, String kod, int cena) throws SQLException {
    p.setString(1, kod);
    p.setInt(2, cena);
    p.addBatch();
}

static int ile(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM produkty")) {
        r.next();
        return r.getInt(1);
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:skrzynka")) {
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE produkty (id INT AUTO_INCREMENT PRIMARY KEY, kod VARCHAR(10) UNIQUE, cena INT)");
    }
    c.setAutoCommit(false);
    String sql = "INSERT INTO produkty (kod, cena) VALUES (?, ?)";
    try (PreparedStatement p = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
        odloz(p, "A1", 10);
        odloz(p, "A2", 20);
        c.commit();
        System.out.println("po samym commit: " + ile(c));

        p.clearBatch();
        System.out.println("po clearBatch: " + Arrays.toString(p.executeBatch()));

        odloz(p, "A1", 10);
        odloz(p, "A2", 20);
        odloz(p, "A3", 30);
        System.out.println("wysłane: " + Arrays.toString(p.executeBatch()));
        List<Integer> numery = new ArrayList<>();
        try (ResultSet klucze = p.getGeneratedKeys()) {
            while (klucze.next()) numery.add(klucze.getInt(1));
        }
        System.out.println("numery z bazy: " + numery);
        System.out.println("drugi raz: " + Arrays.toString(p.executeBatch()));
        c.commit();

        odloz(p, "B1", 40);
        odloz(p, "A1", 50);                                  // taki kod już jest
        odloz(p, "B2", 60);
        try {
            p.executeBatch();
        } catch (BatchUpdateException e) {
            System.out.println("błąd: " + Arrays.toString(e.getUpdateCounts()) + ", w tabeli " + ile(c));
            c.rollback();
        }
        System.out.println("po rollback: " + ile(c));
    }
}
// po samym commit: 0
// po clearBatch: []
// wysłane: [1, 1, 1]
// numery z bazy: [1, 2, 3]
// drugi raz: []
// błąd: [1, -3, 1], w tabeli 5
// po rollback: 3`,
    grafika: { plik: 'skrzynka', svg: ['tabele', { title: 'Co jest w skrzynce, a co w bazie', alt: 'Tabela pięciu kroków. Po addBatch i commit skrzynka ma dwa wiersze, a baza zero. clearBatch opróżnia skrzynkę bez wysyłania. executeBatch przenosi trzy wiersze do bazy, a rollback cofa to, czego nie zatwierdzono.', note: 'Do bazy wysyła tylko executeBatch(). commit() zatwierdza to, co już dojechało.', tables: [{ name: 'Krok po kroku', cols: ['krok', 'w skrzynce', 'w bazie'], rows: [['2 × addBatch()', '2', '0'], ['commit()', '2', '0'], ['clearBatch()', '0', '0'], ['3 × addBatch()', '3', '0'], ['executeBatch()', '0', '3, niezatwierdzone'], ['commit()', '0', '3 na stałe']], cell: { '0,1': 'net', '1,1': 'no', '1,2': 'no', '3,1': 'net', '4,2': 'net', '5,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: import, który przeżył awarię', t: 'Plik ma 2503 wiersze. Trzy są złe: cena „abc”, cena ujemna i powtórzony kod. W trzeciej porcji udajemy brak prądu, a potem uruchamiamy import jeszcze raz.\n\n1. **Porcja to 500 wierszy pliku.** Numer wiersza rośnie także wtedy, gdy wiersz jest zły. Inaczej wznowienie trafiłoby w złe miejsce.\n2. **Kontrola w Javie** odrzuca dwa pierwsze błędy, zanim cokolwiek pojedzie do bazy.\n3. **Powtórzony kod** widzi tylko baza. Porcja się cofa i idzie drugi raz, po jednym wierszu. `Savepoint` to zakładka w transakcji: po błędzie wracamy do niej, a nie na początek. PostgreSQL bez niej odrzuciłby wszystkie dalsze polecenia.\n4. **Produkty, odrzucone i postęp** mają wspólny `commit()`. Awaria w trzeciej porcji zostawia więc dokładnie 1000 wierszy i postęp 1000.\n5. **Rachunek na końcu**: wczytane plus odrzucone równa się liczbie wierszy w pliku.\n\nOstatnia porcja ma tylko trzy wiersze. Pętla bierze „do 500”, więc niepełna porcja nie potrzebuje osobnego kodu po pętli.', k: String.raw`import java.sql.*;

record Wiersz(int nr, String kod, int cena) { }

static Wiersz czytaj(int nr, String linia) {
    String[] pola = linia.split(";");
    int cena = Integer.parseInt(pola[1]);                    // "abc" rzuci NumberFormatException
    if (cena <= 0) throw new IllegalArgumentException("cena " + cena);
    return new Wiersz(nr, pola[0], cena);
}

static void dodaj(Connection c, List<Wiersz> porcja, Map<Integer, String> zle) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("INSERT INTO produkty VALUES (?, ?)")) {
        try {
            for (Wiersz w : porcja) {
                p.setString(1, w.kod());
                p.setInt(2, w.cena());
                p.addBatch();
            }
            p.executeBatch();
        } catch (BatchUpdateException e) {
            c.rollback();
            for (Wiersz w : porcja) {                        // drugi raz, po jednym
                Savepoint zakladka = c.setSavepoint();
                try {
                    p.setString(1, w.kod());
                    p.setInt(2, w.cena());
                    p.executeUpdate();
                    c.releaseSavepoint(zakladka);
                } catch (SQLException jeden) {
                    c.rollback(zakladka);
                    zle.put(w.nr(), "powtórzony kod " + w.kod());
                }
            }
        }
    }
}

static void zapisz(Connection c, String sql, Object... wartosci) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < wartosci.length; i++) p.setObject(i + 1, wartosci[i]);
        p.executeUpdate();
    }
}

static int liczba(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
        r.next();
        return r.getInt(1);
    }
}

static void importuj(Connection c, Path plik, int awariaWPorcji) throws Exception {
    c.setAutoCommit(false);
    int nr = liczba(c, "SELECT wiersz FROM postep");
    System.out.println("start po wierszu " + nr);
    try (BufferedReader czytnik = Files.newBufferedReader(plik)) {
        for (int i = 0; i < nr; i++) czytnik.readLine();     // to już jest w bazie
        for (int numerPorcji = 1; ; numerPorcji++) {
            List<Wiersz> porcja = new ArrayList<>();
            Map<Integer, String> zle = new TreeMap<>();
            String linia;
            int przeczytane = 0;
            while (przeczytane < 500 && (linia = czytnik.readLine()) != null) {
                przeczytane++;
                nr++;
                try {
                    porcja.add(czytaj(nr, linia));
                } catch (IllegalArgumentException e) {       // obejmuje też NumberFormatException
                    zle.put(nr, e.getMessage());
                }
            }
            if (przeczytane == 0) return;
            dodaj(c, porcja, zle);
            for (var z : zle.entrySet()) zapisz(c, "INSERT INTO odrzucone VALUES (?, ?)", z.getKey(), z.getValue());
            zapisz(c, "UPDATE postep SET wiersz = ?", nr);
            if (numerPorcji == awariaWPorcji) throw new IllegalStateException("brak prądu");
            c.commit();                                      // dane, odrzucone i postęp razem
        }
    } catch (Exception e) {
        c.rollback();
        throw e;
    }
}

Path plik = Files.createTempFile("cennik", ".csv");
try (Connection c = DriverManager.getConnection("jdbc:h2:mem:import")) {
    List<String> linie = new ArrayList<>();
    for (int i = 1; i <= 2503; i++) linie.add("K" + i + ";" + (i % 50 + 1));
    linie.set(699, "K700;abc");
    linie.set(1499, "K1500;-5");
    linie.set(2199, "K10;99");
    Files.write(plik, linie);
    try (Statement s = c.createStatement()) {
        s.execute("CREATE TABLE produkty (kod VARCHAR(10) PRIMARY KEY, cena INT)");
        s.execute("CREATE TABLE odrzucone (wiersz INT PRIMARY KEY, powod VARCHAR(100))");
        s.execute("CREATE TABLE postep (wiersz INT)");
        s.execute("INSERT INTO postep VALUES (0)");
    }
    try {
        importuj(c, plik, 3);
    } catch (IllegalStateException e) {
        System.out.println(e.getMessage() + ", w bazie: " + liczba(c, "SELECT COUNT(*) FROM produkty")
                + " + " + liczba(c, "SELECT COUNT(*) FROM odrzucone"));
    }
    importuj(c, plik, 0);                                    // 0: bez awarii
    int dobre = liczba(c, "SELECT COUNT(*) FROM produkty"), zle = liczba(c, "SELECT COUNT(*) FROM odrzucone");
    System.out.println(dobre + " + " + zle + " = " + (dobre + zle) + ", w pliku " + linie.size());
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT * FROM odrzucone ORDER BY wiersz")) {
        while (r.next()) System.out.println("wiersz " + r.getInt(1) + ": " + r.getString(2));
    }
} finally {
    Files.delete(plik);
}
// start po wierszu 0
// brak prądu, w bazie: 999 + 1
// start po wierszu 1000
// 2500 + 3 = 2503, w pliku 2503
// wiersz 700: For input string: "abc"
// wiersz 1500: cena -5
// wiersz 2200: powtórzony kod K10` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Brakuje końcówki pliku.** Ostatnia niepełna porcja nie została wysłana.\n- **Tabela pusta, błędu brak.** Było `addBatch()` i `commit()`, a zabrakło `executeBatch()`.\n- **Paczki nie przyspieszają.** `prepareStatement` jest w pętli, auto-commit jest włączony albo baza stoi na tym samym komputerze.\n- **`OutOfMemoryError` przy dużym pliku.** Jedna paczka na całość albo `readAllLines()`.\n- **Po wznowieniu są powtórki albo luki.** Postęp zapisano osobno, a nie w tym samym `commit()`.\n- **W PostgreSQL po jednym błędzie pada każde następne polecenie.** Transakcja czeka na `rollback()` albo na powrót do zakładki.\n- **Jeden klient ma telefon innego.** Przy pustym polu zabrakło `setNull` i została poprzednia wartość.' },
];
