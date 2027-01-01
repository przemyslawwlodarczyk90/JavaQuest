// 10/16 Warstwa Service: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Masz DAO dla klientów, towarów i zamówień. Kto pilnuje, żeby złożenie zamówienia sprawdziło klienta, zabrało towar i zapisało pozycje we właściwej kolejności? Robi to usługa, czyli warstwa Service.\n\nPo tej lekcji będziesz umieć:\n\n- rozdzielić reguły, SQL i rozmowę z użytkownikiem,\n- ułożyć kroki zadania w dobrej kolejności,\n- zabrać towar tak, żeby dwie osoby nie kupiły ostatniej sztuki,\n- oddać wynik, który obsłuży strona, aplikacja i test.' },
    2: { t: 'Usługa to klasa, która wykonuje całe zadanie użytkownika: „złóż zamówienie”, „anuluj”, „przelej”. Zna reguły sklepu i kolejność kroków.\n\nNie pisze SQL, bo to praca DAO. Nie wypisuje komunikatów na ekran, bo to praca części, która rozmawia z użytkownikiem.\n\nDroga prośby wygląda tak: kontroler → usługa → DAO → baza. Każda warstwa woła tylko tę niżej, więc DAO nigdy nie woła usługi ani innego DAO.' },
    3: { t: 'Kierownik wie, co i w jakiej kolejności ma powstać. Sam nie sieka i nie zmywa, tylko prosi właściwe osoby. Gdy zabraknie składnika, decyduje, co dalej. Kucharze to DAO, a kierownik to usługa.\n\nKelner to kontroler: przyjmuje zamówienie i zanosi odpowiedź, ale o przepisach nie decyduje.' },
    4: { t: 'Każda warstwa ma jedno zadanie. Gdy nie wiesz, gdzie coś wpisać, zapytaj, kto kazałby to zmienić: sklep (usługa), administrator bazy (DAO) czy projektant strony (kontroler):' },
    5: { t: 'Od najtańszych sprawdzeń do zapisu. Zła ilość odpada bez jednego zapytania, a do pierwszej zmiany w bazie dochodzą tylko prośby, które mają szansę się udać. Każda odmowa ma własny powód, bo samo `false` nic nie powie klientowi:' },
    6: { t: 'Zapis ma warunek w sobie, bo stan mógł się zmienić od chwili sprawdzenia. Cena pochodzi z bazy, a nie z prośby klienta, i zostaje w pozycji, bo jutro towar może kosztować inaczej. Zero zmienionych wierszy to odmowa, a nie błąd bazy, więc trzeba to sprawdzić:' },
    7: { t: 'Samo sprawdzenie `if (stock >= quantity)` nie wystarczy, gdy kupują dwie osoby. W próbie z 10 wątkami i 5 sztukami `if` w Javie sprzedał 10 i zostawił stan -5, a warunek w `UPDATE` sprzedał dokładnie 5. `CHECK (sztuk >= 0)` w tabeli to dodatkowe zabezpieczenie:' },
    8: { t: 'Usługa oddaje wynik, a nie tekst na ekranie. Ten sam kod obsłuży stronę WWW, aplikację w telefonie i test.\n\nOdmowę, której się spodziewasz („za mało sztuk”), oddaj jako wynik. Awarię, np. brak bazy, zostaw wyjątkowi. Przy `sealed interface` kompilator sprawdzi, czy obsłużono każdy wynik.\n\nKroki zamówienia muszą się udać razem. Na razie każdy zapis zatwierdza się osobno, więc błąd w połowie zostawi zamówienie bez pozycji. O transakcji w usłudze jest następna lekcja.' },
    9: { t: '- Spring: klasa z `@Service`, wołana przez `@RestController`.\n- Typowe nazwy: `OrderService`, `PaymentService`.\n- Zadania nocne i kolejki wołają tę samą usługę co strona.\n- Testy reguł bez bazy, z podstawionymi DAO.\n- Wymienne reguły, np. sposób liczenia rabatu, podane w konstruktorze.' },
    10: { t: '- Reguły w kontrolerze: aplikacja mobilna ich nie sprawdzi.\n- SQL w usłudze albo reguły sklepu w DAO.\n- Usługa, która tylko woła jedną metodę DAO. Sama nic nie wnosi.\n- Jedna klasa `ShopService` na 3000 linii.\n- Dane klienta w polu usługi: jeden obiekt obsługuje wszystkich naraz.\n- Cena z prośby klienta zamiast z bazy.\n- E-mail wysłany, zanim zapis się udał.\n- `catch (Exception e) { return false; }`: awaria bazy wygląda jak zwykła odmowa.\n- `LocalDate.now()` w środku: reguły nie da się sprawdzić dla innego dnia.' },
    11: { t: 'Reguły schowane w DAO trudno znaleźć i sprawdzić. Ktoś, kto woła `insert`, nie spodziewa się, że zmieni też magazyn, i zabierze towar drugi raz. Komunikat wypisany w DAO nie dotrze do klienta strony:' },
    12: { t: 'Każde DAO zajmuje się swoją tabelą, a kolejność widać w jednym miejscu. Zależności są w konstruktorze, więc w teście podasz inne, a czytelnik od razu widzi, czego usługa potrzebuje. DAO dostają gotowe połączenie, bo wtedy wszystkie kroki można później objąć jedną transakcją:' },
    13: { t: '- Reguła o jednym obiekcie, np. „ilość większa od zera”: konstruktor klasy.\n- Kilka kroków lub kilka tabel: usługa.\n- Zwykły odczyt listy bez reguł: kontroler może zapytać DAO, jeśli zespół tak ustali.\n- Raport z wielu tabel: jedno zapytanie w osobnym DAO.\n- Reguła o danych, która ma obowiązywać zawsze: dodatkowo ograniczenie w bazie.' },
    14: { t: 'Usługa wykonuje całe zadanie: sprawdza reguły, woła DAO we właściwej kolejności i oddaje wynik. SQL zostaje w DAO, a ekran w kontrolerze. To, czego nie da się cofnąć, np. e-mail lub płatność, zostaw na sam koniec.' },
  },
  o: {
    1: { B: 'Za układ strony i treść komunikatów' },
    13: { A: 'DAO nie może mieć w polu innego obiektu' },
    14: { C: 'Wypisywać przez System.err, bo to nie błąd', D: 'Zapisać komunikat w polu usługi' },
    15: { A: 'Zawsze null, bo wołający i tak musi sprawdzić', D: 'Zapis z ujemnym stanem i wyjaśnienie później' },
    18: { C: 'Zapisać średnią z ceny klienta i ceny z bazy' },
    19: { A: 'Żeby zapytanie nie musiało czytać tabeli zamówień', D: 'Żeby klient mógł ją później poprawić' },
    20: { C: 'Uruchamiać test tylko w dniu promocji' },
    21: { B: 'Dwa potwierdzenia', C: 'E-mail poczeka w bazie na commit' },
    23: { B: 'Nie, bo usługa nie może tylko czytać' },
    24: { C: 'Od podziału na pliki po 100 linii' },
    26: { C: 'Program zacznie wołać metody w dwóch wątkach', D: 'Baza zablokuje obie usługi' },
    27: { A: 'W przeglądarce, ukrywając przycisk', B: 'W adresie strony, używając długich numerów', D: 'W DAO, które oddaje wszystkie zamówienia' },
    29: { B: 'Z ostatnio zalogowanej osoby w tabeli', C: 'Z adresu IP klienta' },
    30: { B: 'Podać null zamiast każdego DAO', D: 'Uruchomić test na kopii bazy produkcyjnej', C: 'Oznaczyć usługę jako static' },
    34: { D: 'W nazwie kolumny, np. saldo_dodatnie' },
    35: { A: 'Ten sam obiekt z hasłem ustawionym na pusty tekst w bazie' },
    37: { C: 'DAO, z pominięciem reguł, bo to zadanie wewnętrzne' },
    38: { B: 'Java pozwala tylko na siedem', C: 'Każdy parametr otworzy nowe połączenie', D: 'JDBC odrzuci tyle liczb naraz' },
    40: { D: 'Wysłać trzeci później bez zapisywania tego' },
    41: { A: 'Ujemny stan towaru' },
    42: { B: 'Sprawdzenie w Javie, czy minęła sekunda', C: 'Thread.sleep na początku metody', D: 'Usuwanie duplikatów raz w miesiącu' },
    44: { A: 'Wynik nie może być null' },
    46: { B: 'Nic, bo false i tak znaczy porażkę', C: 'Tylko błędy składni SQL', D: 'Wyłącznie brak pamięci' },
    48: { C: 'Zamienia klasę na osobny proces na serwerze' },
    49: { A: 'Nic, każda prośba dostaje własną usługę' },
    51: { B: 'Gdy metoda jest oznaczona @Transactional', D: 'Gdy odmowa dotyczy pieniędzy' },
    52: { D: 'Wszystkie zapisane zamówienia' },
    54: { B: 'Żeby baza szybciej znalazła wiersz po id', C: 'Bo UPDATE wymaga dwóch warunków' },
    57: { A: 'Druga firma zobaczy niezatwierdzone dane', C: 'JDBC zabrania łączyć się z siecią w transakcji' },
    59: { D: 'W kontrolerze, po każdej metodzie DAO' },
    61: { A: 'Sprawdzić samą treść odmowy', B: 'Zmierzyć czas metody', C: 'Sprawdzić, że nie było wyjątku' },
    62: { D: 'Tylko 1000000' },
    63: { A: 'Numeru klienta', D: 'Strefy czasowej z przeglądarki' },
    64: { A: 'Tak, Spring inaczej nie utworzy obiektu', D: 'Nie, bo usługa nie może mieć interfejsu' },
    65: { B: 'Oznaczyć metodę usługi jako final', C: 'Oddać listę jako var' },
    68: { D: 'Przenieść połowę metody do DAO' },
    69: { A: 'Zapisać się jako opłacone, a płatność ponowić nocą', C: 'Zostać usunięte, żeby klient spróbował jeszcze raz' },
    70: { D: 'O krótszy limit czasu' },
    71: { B: 'Każdy parametr metody publicznej', D: 'Każdy wiersz, który usługa zapisuje' },
    72: { A: 'Że jest dobrze podzielona', C: 'Że DAO są za małe' },
    73: { A: 'Każde wywołanie usługi otwiera nową sesję HTTP', B: 'Usługa może mieć tylko jedną metodę publiczną', C: 'Metody wykonają się w losowej kolejności' },
    74: { B: 'Żeby prośba szybciej szła przez sieć', C: 'Żeby kontroler nie musiał czytać prośby' },
    75: { A: 'Tak, bo jest w nim zalogowana osoba', B: 'Tak, ale tylko do odczytu nagłówków', D: 'Nie, bo ta klasa działa tylko w DAO' },
    76: { A: 'W przeglądarce, przy przycisku „usuń”', C: 'W DAO klientów, w metodzie delete', D: 'W bazie, przez ON DELETE CASCADE' },
    78: { D: 'Nie, pięć tabel trzeba najpierw połączyć w jedną' },
    79: { D: 'Pole isAdmin zapisane w każdej usłudze' },
    80: { A: 'Obsługę wyjątków', C: 'Zakończenie transakcji', D: 'Użycie usługi w teście z atrapą' },
    81: { A: '-1 nie zmieści się w kolumnie id', B: 'Metoda oddająca int nie może oznaczać odmowy', C: 'Numer powinien być tekstem' },
    82: { C: 'Dodać do niej pole HttpServletRequest', D: 'Usunąć konstruktor' },
    85: { B: 'Do logów z zeszłego miesiąca', C: 'Do nazw tabel w bazie' },
    86: { D: 'Przenieść liczenie do DAO' },
    89: { B: 'Kontrolerowi, bo zna kody bazy', C: 'Testerowi strony' },
    90: { C: 'Pokaż formularz i sprawdź, czy pola są pełne', D: 'Tylko przelew, bo zwrot to pieniądze' },
    91: { B: 'Cały dzień pracy sklepu' },
    92: { A: 'Każdy dostanie własną kopię połączenia', C: 'Sterownik otworzy po jednym na klienta' },
    93: { B: 'Bo DAO nie może mieć w polu DataSource', C: 'Żeby każde DAO mogło je zamknąć' },
    95: { B: 'Odebrać administratorowi dostęp do logów' },
    97: { C: 'Nie, bo test nie może wołać usługi' },
  },
  w: {
    1: 'SQL należy do DAO, a rozmowa z użytkownikiem do kontrolera. Usługa łączy jedno z drugim: wie, co sprawdzić, w jakiej kolejności zapisać i kiedy odmówić. Dlatego to w niej szukasz reguł sklepu.',
    2: 'Warunek sztuk >= 7 nie pasuje do wiersza z 5 sztukami, więc nic się nie zmieni i nie ma błędu. Usługa rozpozna odmowę po zerze. Kto nie sprawdzi tej liczby, potwierdzi zamówienie bez towaru.',
    3: 'Oba sprawdzenia widziały 1 sztukę, zanim ktokolwiek zapisał, więc oba UPDATE się wykonały. Warunek musi być w samym UPDATE, a CHECK (sztuk >= 0) dodatkowo ochroni tabelę.',
    4: 'Bez transakcji każdy zapis zatwierdza się od razu, więc zamówienie zostaje, choć klient dostał odmowę. Sprawdzaj i zabieraj towar przed zapisem zamówienia albo cofnij całość przez rollback.',
    5: 'quantity < 20 wyklucza samą dwudziestkę, a sklep chciał ją przyjąć. Powinno być <= 20. Granice to najczęstsze miejsce pomyłek, więc testuj 19, 20 i 21.',
    6: 'Dzielenie całkowite 9990 / 100 daje 99, a nie 99,9, więc rabat zaokrąglono w dół i zostaje 900. Sposób zaokrąglania ustal ze sklepem, bo przy tysiącach zamówień grosze się zbierają.',
    7: 'get() na pustym Optional rzuca wyjątek „No value present”, bo nie ma czego oddać. Użyj isEmpty() z jasną odmową albo orElseThrow z własnym opisem. null z Optional nie wyjdzie nigdy.',
    8: 'switch wybiera gałąź według typu obiektu, a tu jest Rejected, więc wypisze powód. Gdy interfejs jest sealed, default nie jest potrzebny, a kompilator pilnuje wszystkich przypadków.',
    9: 'Zamówienie 10 należy do klienta 1, więc dla 2 warunek nie pasuje i nic się nie zmienia. Właściciel w WHERE chroni przed cudzą zmianą. Zero wierszy traktuj jak „nie ma takiego zamówienia”.',
    10: 'UNIQUE zatrzymał drugi zapis, a 23505 znaczy „taka wartość już jest”. Usługa może wtedy oddać już istniejące zamówienie. 23503 to klucz obcy, a 42000 błąd składni.',
    11: 'rollback cofnął także udany pierwszy zapis, bo oba były w jednej transakcji. Bez niej zostałoby zamówienie bez pozycji. Dlatego kroki jednego zadania powinny być razem.',
    12: 'Telefon woła serwer inną drogą i nie przechodzi przez kontroler strony. Skopiowana reguła rozjedzie się przy pierwszej zmianie. Trzymaj ją w usłudze, której używają wszystkie wejścia.',
    13: 'Kto woła insert(), nie spodziewa się zmiany magazynu, więc może zabrać towar drugi raz. Kolejność kroków powinna być widoczna w usłudze. DAO współpracują, ale to usługa je łączy.',
    14: 'Ten sam wynik strona zamieni na HTML, API na JSON, a test po prostu porówna. Tekst wypisany na konsolę serwera nie dotrze do klienta w ogóle, a jego treść trudno sprawdzić.',
    15: 'Klient może to zrobić zwykłym formularzem, więc nie ma w tym nic wyjątkowego. Własny wyjątek też bywa w porządku. Ważne, żeby kod wołający umiał odróżnić odmowę od awarii bazy.',
    16: 'Zła ilość odpada wtedy bez jednej podróży do bazy, a zapis dostaje tylko prośby z szansą na sukces. Zapis na początku trzeba by cofać. Wynik sprawdzeń bywa ten sam, ale koszt już nie.',
    17: 'Między sprawdzeniem a zapisem ktoś inny mógł dodać ten sam adres i w naszej próbie INSERT dał 23505. Potrzebne jest UNIQUE i obsługa tego błędu. Wcześniejsze sprawdzenie daje tylko ładniejszy komunikat.',
    18: 'Klient może wysłać dowolną liczbę, także 1 grosz, omijając stronę. Cena jest daną sklepu, a nie prośby. Możesz ją tylko porównać i uprzedzić, że cena się zmieniła.',
    19: 'To historia: ile klient naprawdę zapłacił. Gdyby liczyć z tabeli towarów, podwyżka zmieniłaby stare faktury i raporty. Baza umie połączyć tabele, ale pokaże wtedy cenę dzisiejszą.',
    20: 'W teście użyjesz Clock.fixed z dowolnym dniem, a na serwerze zwykłego zegara. Reguła zostaje bez zmian. Bez tego test przejdzie dziś, a w innym miesiącu nagle nie.',
    21: 'Wysyłki nie da się cofnąć, bo poczta nie należy do transakcji. Klient czeka na paczkę, której nikt nie przygotuje. Rób ją po commit albo przez tabelę wiadomości do wysłania (outbox).',
    22: 'Zamówienie jest już zapisane, więc to prawda. Gdy zgłosisz porażkę, klient zamówi drugi raz i zapłaci podwójnie. E-mail wyślij ponownie później, a wyjątek zapisz w logu.',
    23: 'Jedni wolą zawsze iść przez usługę, żeby mieć jedno miejsce na przyszłe reguły. Inni pozwalają na prosty odczyt z DAO i mniej kodu. Ważne, żeby w projekcie robić to jednakowo.',
    24: 'Dziel według powodu zmian: zwroty zmienia kto inny niż płatności. Każda część potrzebuje wtedy tylko kilku DAO. Podział co 100 linii rozrywa jedno zadanie na kawałki.',
    25: 'Nazwa mówi językiem sklepu, a nie bazy, więc zrozumie ją także ktoś spoza zespołu. insertIntoOrders opisuje jeden krok i pasuje najwyżej do DAO, a doProcess nie mówi nic.',
    26: 'Żeby utworzyć A, trzeba mieć B, i odwrotnie, a Spring odmówi startu. Trudno też śledzić, kto kogo woła. Wydziel wspólną część do trzeciej klasy albo połącz obie, jeśli robią jedno.',
    27: 'Ukryty przycisk niczego nie chroni: numer w adresie można zmienić ręcznie. Długi numer tylko utrudnia zgadywanie. Sprawdzenie musi być na serwerze i znać zalogowaną osobę.',
    28: '„To nie Twoje” zdradza, że takie zamówienie istnieje, i pozwala zliczyć zamówienia sklepu. W HTTP zwykle oddaje się 404. W logu możesz zapisać, co się naprawdę stało.',
    29: 'Sesję lub token wystawił serwer, więc klient ich nie podmieni. Pole z treści prośby każdy może zmienić na cudzy numer, a jeden adres IP dzielą często wszyscy w firmie.',
    30: 'Usługa woła te same metody, a dane leżą w mapie, więc test trwa milisekundy. null rzuciłby wyjątek przy pierwszym użyciu. DAO musi mieć interfejs. SQL sprawdzisz osobnym testem DAO.',
    31: 'new w środku wpisuje jedną klasę na stałe i test nie ma jak podać innej. Podaj DAO w konstruktorze. Widać wtedy też od razu, czego usługa potrzebuje.',
    32: 'Atrapa przyjmie wszystko, więc zły SQL przejdzie, a test będzie zielony. Lepiej sprawdzić skutek: zamówienie istnieje, a stan się zmniejszył. Taki test przetrwa też zmianę kodu w środku.',
    33: 'Dotyczy jednego obiektu i nie potrzebuje bazy, więc konstruktor nie pozwoli w ogóle utworzyć złej pozycji. Pozostałe wymagają zapytań o inne dane, a to praca usługi.',
    34: 'Usługa daje jasny komunikat, a CHECK chroni przed błędem w innym miejscu programu i przed skryptem. Sama przeglądarka nie wystarczy, bo prośbę można wysłać bez niej.',
    35: 'Wybierasz pola, które wychodzą na zewnątrz, więc nowa kolumna nie wycieknie sama do odpowiedzi. Cały wiersz albo mapa działają odwrotnie: wszystko wychodzi, dopóki ktoś nie zauważy.',
    36: 'Połączenie musiałoby zostać otwarte, dopóki kontroler nie skończy, więc łatwo o wyciek albo zamknięty wynik. Oddaj listę obiektów. Szczegóły bazy kończą się w DAO.',
    37: 'Dzięki temu reguły i dziennik działają tak samo, a towar wraca na stan. Bezpośredni DELETE pominąłby to wszystko. Wołanie własnej strony przez HTTP to zbędna droga naokoło.',
    38: 'place(7, 12) i place(12, 7) są dla kompilatora równie dobre, a zamówienie trafi do innego klienta. Użyj rekordu PlaceOrder(userId, productId, quantity) albo osobnych typów dla numerów.',
    39: 'Każde find() to osobna podróż do bazy, więc 30 pozycji to 30 zapytań. Przy 2 ms w sieci to już 60 ms czekania. Pobierz wszystkie towary jednym zapytaniem z IN.',
    40: 'Kroki muszą się udać razem, więc zabrane sztuki wracają na stan. Bez cofnięcia towar zniknąłby z oferty, choć nikt go nie kupił. Częściową wysyłkę można dodać, ale jako świadomą regułę sklepu.',
    41: 'Pierwszy trzyma wiersz 1 i czeka na 2, drugi odwrotnie. W naszej próbie baza przerwała jedną transakcję błędem 40001. Bierz towary zawsze w tej samej kolejności, np. po numerze.',
    42: 'Druga prośba ma ten sam klucz, więc baza ją odrzuci, nawet gdy obie przyjdą w tej samej chwili. Wyłączony przycisk pomaga, ale nie wystarczy: sieć też potrafi wysłać prośbę ponownie.',
    43: 'false nie powie klientowi, czy zabrakło towaru, czy konto jest zablokowane. Użyj np. sealed interface z Placed i Rejected(reason) albo enum z powodami. Liczby 1–4 trzeba by odgadywać.',
    44: 'Lista możliwych wyników jest zamknięta, więc kompilator wie, czego brakuje: „does not cover all possible input values”. Gdy dodasz nowy wynik, sam wskaże miejsca do poprawy.',
    45: 'Kontroler nie powinien znać kodu 23505, a „e-mail zajęty” już tak. Treść SQL dla klienta to też wskazówka dla atakującego. Oryginał zachowaj jako przyczynę, żeby był w logu.',
    46: 'Klient usłyszy „za mało sztuk”, gdy naprawdę padła baza, a w logu nie będzie śladu. Łap to, co umiesz obsłużyć, np. zajęty e-mail. Resztę przepuść wyżej.',
    47: 'Dobry przykład: „składanie zamówienia” to usługa, „wstaw wiersz do orders” to DAO. Oba mogą być klasą lub interfejsem i oba istnieją bez Springa.',
    48: 'Spring tworzy jeden obiekt i podaje go tam, gdzie jest w konstruktorze. Transakcję dodaje dopiero @Transactional. Samo @Service działa jak @Component z czytelniejszą nazwą.',
    49: 'Jeden obiekt usługi obsługuje wszystkie prośby naraz, więc druga osoba nadpisze pole w połowie pracy pierwszej. Na Twoim komputerze tego nie zobaczysz. Dane prośby trzymaj w parametrach i zmiennych metody.',
    50: 'Nie zmienia się po utworzeniu i samo nie trzyma danych klienta. Pozostałe mieszają różne prośby: ktoś zobaczy cudzy koszyk. final chroni samo pole, więc DAO też musi być bez stanu.',
    51: 'Zadanie nocne albo kolejka nie mają kodów HTTP, a używają tej samej usługi. Usługa mówi „za mało sztuk”, a kontroler zamienia to na 409. Dzięki temu zmiana API nie rusza reguł.',
    52: 'Jeśli liczba 150 jest w pięciu plikach, prędzej czy później któryś zostanie stary, a klient zobaczy dwa różne progi. Stare zamówienia mają zapisany swój koszt, więc się nie zmienią.',
    53: 'Literówka w tekście nie da błędu kompilacji, a w enum już tak. Metoda canBecome trzyma w jednym miejscu, które przejścia są dozwolone. Liczba 2 jest jeszcze mniej czytelna niż tekst.',
    54: 'Sprawdzenie i zmiana są jednym krokiem, więc nikt nie wciśnie się pomiędzy. Zero wierszy oznacza, że ktoś był pierwszy, np. klient anulował. Do znalezienia wiersza wystarczyłoby samo id.',
    55: '0,1 + 0,2 w double to 0,30000000000000004, bo te ułamki nie mają dokładnego zapisu dwójkowego. Różnice się zbierają, a zaokrąglenie na ekranie tylko je ukrywa. float jest jeszcze mniej dokładny.',
    56: '100 × 0,9 − 10 = 80, a (100 − 10) × 0,9 = 81. Mnożenie i odejmowanie nie są przemienne. Kolejność ustala sklep, a test jej pilnuje, bo z kodu trudno zgadnąć, co było zamiarem.',
    57: 'Gdy tamten serwer odpowiada 20 s, przez 20 s trzymasz połączenie i zablokowane wiersze. Do tego wywołania nie cofnie rollback. Zapisz zamówienie i zadanie „powiadom magazyn”, a wysyłkę zrób osobno.',
    58: 'Albo jest i zamówienie, i wiadomość, albo nie ma nic, bo oba zapisy są w jednej transakcji. Osobne zadanie wysyła potem. Wiadomość może wyjść dwa razy, więc odbiorca musi to znieść.',
    59: 'Usługa wie, które kroki należą do siebie, a pojedyncze DAO nie. Osobna transakcja w każdym DAO zostawi połowę zamówienia. To temat następnej lekcji.',
    60: 'Optional dobrze opisuje wynik, bo przypomina o braku. W parametrach zmusza każdego wołającego do opakowywania, a i tak ktoś może podać null. Dwie metody mówią wprost, co się dzieje.',
    61: 'Test ma sprawdzać skutek w danych, a nie tylko treść odmowy: usługa mogła odmówić już po zapisie. Policz też sztuki na stanie, bo i one mogły się zmienić.',
    62: 'Pomyłki siedzą na granicach: < zamiast <=. 0 i 21 mają zostać odrzucone, a 1 i 20 przyjęte. Wartości ze środka sprawdzają prawie to samo, więc jedna wystarczy.',
    63: 'Wiek zależy od dnia, w którym pytasz. Bez niego metoda sama weźmie now() i nie sprawdzisz dnia 18. urodzin, czyli dokładnie tej granicy, na której łatwo się pomylić.',
    64: 'Drugi plik do każdej klasy to koszt przy każdej zmianie metody. Spring i transakcje działają też na zwykłej klasie. Powodem może być druga implementacja, atrapa w testach lub granica między modułami.',
    65: 'Dopisanie elementu da wtedy UnsupportedOperationException, zamiast po cichu zmienić listę usługi. To ważne, gdy trzyma ją w pamięci na później. final na metodzie nie chroni zawartości.',
    66: 'Warunek w WHERE bywa potrzebny, ale decyzję, jaki limit obowiązuje, podejmuje usługa i podaje go jako parametr. Zapytania, zamiana wiersza i Optional to zwykła praca DAO.',
    67: 'Sprawdzenie w Javie nie ochroni przed drugą osobą, więc warunek musi być w bazie. DAO mówi tylko „udało się” lub „nie”, a usługa decyduje, co powiedzieć klientowi.',
    68: 'Główna metoda ma się czytać jak lista kroków zadania, a szczegóły chowają się pod nazwami. Usunięcie pustych linii skróci plik, ale nie ułatwi czytania. DAO nie powinno przejąć reguł.',
    69: 'Jasny stan pośredni pozwala wrócić do zadania po awarii i pokazać klientowi prawdę. Zapis „opłacone” na zapas wyśle towar bez pieniędzy, a czekanie bez końca zajmie wątki.',
    70: 'Brak odpowiedzi nie oznacza braku płatności: pierwsza próba mogła się udać, a zginęła tylko odpowiedź. Ten sam klucz pozwala drugiej stronie rozpoznać powtórkę. Krótszy limit tylko zwiększy liczbę takich sytuacji.',
    71: 'Zależności podajesz w konstruktorze raz, a dane zadania w parametrach przy każdym wywołaniu. To rozróżnienie chroni też przed mieszaniem próśb: numer klienta nie trafia wtedy do pola.',
    72: 'Każda zależność to zwykle osobny powód zmian. Konstruktor pokazuje to wprost i jest to dobry sygnał do podziału. Pola static tylko ukryłyby kłopot i utrudniły testy.',
    73: 'Drugi kontroler może pominąć trzecie wywołanie, a błąd po drugim zostawi połowę zamówienia. Transakcji też nie ma kto objąć. Jedno zadanie użytkownika to jedna metoda usługi.',
    74: 'Kontroler przepisuje dane z prośby, a usługa nie wie, że istnieje HTTP. Test tworzy zwykły rekord w jednej linii. Sprawdzenie danych nadal jest potrzebne, tylko robi je usługa.',
    75: 'Inaczej test musi udawać całą prośbę HTTP, a zadanie nocne nie ma jej skąd wziąć. Kontroler wyjmuje zalogowaną osobę i podaje ją jako parametr. Granica zostaje w jednym miejscu.',
    76: 'To reguła sklepu i prawa, więc należy do usługi, a baza tylko pilnuje spójności. ON DELETE CASCADE skasowałoby historię sprzedaży. Częste rozwiązanie: konto nieaktywne i usunięte dane osobowe.',
    77: 'rollback cofa wszystko, co zrobiono na tym połączeniu, także INSERT do dziennika; po próbie było w nim 0 wierszy. Wpis o nieudanej próbie zrób po rollback, w osobnej transakcji.',
    78: 'Baza łączy i sumuje szybciej, a przez sieć idzie jeden wynik zamiast pięciu tabel. DAO nie musi odpowiadać dokładnie jednej tabeli. Reguły sklepu, np. co liczymy jako sprzedaż, uzgodnij z usługą.',
    79: 'Gdy zwroty dostanie też kierownik, zmienisz jedną metodę zamiast dziesięciu, a żadnej nie przeoczysz. Nazwa mówi też, po co jest sprawdzenie. W samej przeglądarce ochrony nie ma.',
    80: 'Oddaj to, co powstało, np. numer i sumę. Inaczej kontroler musi pytać o „ostatnie zamówienie”, a między czasie mogło powstać inne. void pasuje do zadań, po których nie ma czego pokazać.',
    81: 'Liczba -1 wygląda jak każdy inny numer i kompilator nie przypomni o sprawdzeniu. Klient zobaczy „Zamówienie nr -1”. Typ wyniku powinien wymuszać obsługę odmowy.',
    82: 'Konstruktor z zależnościami Spring wypełni sam, a reguły nie wiedzą, kto je woła. Jeśli trzeba zmieniać więcej, to znaczy, że do usługi przeciekła konsola albo sposób tworzenia obiektów.',
    83: 'Obie policzyły, zanim druga zapisała, i w naszej próbie powstało 6. Warunkowy UPDATE nie pomoże na COUNT. Zablokuj wiersz klienta przez SELECT … FOR UPDATE albo trzymaj licznik.',
    84: 'To, co musi być prawdą zawsze (unikalność, stan ≥ 0), dodaj też w bazie. Rabat zmienia się co miesiąc, a każda zmiana ograniczenia to migracja. Pieniądze są raczej powodem, by bazę dołożyć.',
    85: 'Jedna metoda czyta się jak lista kroków: reguły, towar, zamówienie, pozycje. To jedna z głównych korzyści tej warstwy. Z samych DAO kolejności nie da się odtworzyć.',
    86: 'Transakcja trzyma połączenie i blokady przez cały czas liczenia, a inni czekają. Uważaj tylko, czy dane do liczenia nie zdążą się zmienić; w razie potrzeby sprawdź to warunkiem w UPDATE.',
    87: 'Zadaj pytanie: czy klient może to spowodować zwykłym formularzem? Jeśli tak, potrzebny jest opisany wynik. Jeśli wartość podał nasz własny kod, wyjątek szybko pokaże błąd.',
    88: 'Mała klasa bez bazy jest też najłatwiejsza do testowania. Skopiowana metoda po pierwszej zmianie da dwie różne ceny dostawy. Wspólną część podasz obu usługom w konstruktorze.',
    89: 'Na zewnątrz oddaj „e-mail jest już zajęty”, bo z tym klient może coś zrobić. Kod zapisz w logu razem z przyczyną. Kontroler też nie powinien znać kodów bazy.',
    90: 'Cały ciąg kroków to jedna metoda i jedna transakcja, żeby nie dodać sztuk bez zwrotu pieniędzy. Sam przelew wyślij po zatwierdzeniu, bo rollback go nie cofnie.',
    91: 'Pomaga pytanie: jak nazwie to klient sklepu? „Złóż zamówienie”, „anuluj”, „zmień adres”. Pojedynczy SELECT to metoda DAO, a liczba linii nic nie mówi o sensownej granicy.',
    92: 'commit jednego klienta zatwierdzi pół zamówienia drugiego. Zerwane połączenie zatrzyma też cały sklep. Usługa powinna mieć DataSource lub DAO, które biorą połączenie na czas zadania.',
    93: 'Transakcja należy do połączenia, więc usługa może później objąć nią wszystkie kroki. Gdyby każde DAO brało własne, zapisy byłyby osobne. Połączenie zamyka ten, kto je otworzył, a nie DAO.',
    94: 'Reguły „najwyżej 20 sztuk” nie obchodzi, jaka jest baza. Zmieni się sterownik, adres i część SQL. Jeśli trzeba zmieniać usługi, to znaczy, że przeciekł do nich SQL lub kody błędów bazy.',
    95: 'Usługa pilnuje tylko tych, którzy przez nią przechodzą, a skrypt ją omija. CHECK, UNIQUE i klucz obcy działają dla każdego. Prośba o ostrożność nie wystarczy przy pierwszej literówce.',
    96: 'Tanie sprawdzenie odsiewa złe prośby bez obciążania bazy. Porównanie liczby trwa ułamek mikrosekundy, a zapytanie zwykle milisekundę lub więcej. Przy ataku ta różnica chroni serwer.',
    97: 'Kod tylko dla testów na produkcji to zbędne ryzyko: ktoś go kiedyś zawoła. Testuj zwykłe metody i ich skutki. Jeśli czegoś nie da się sprawdzić, zwykle brakuje zależności w konstruktorze.',
    98: 'Usługa mówi „powiadom”, a nie wie, czy to SMS, czy e-mail. W teście podasz atrapę, która zapisuje wiadomości na liście. Nowy kanał to nowa klasa, a place() zostaje bez zmian.',
    99: 'To, czego nie da się cofnąć, zostaje na sam koniec. Przed commit wszystko odwróci rollback. E-mail wysłany wcześniej potwierdziłby zamówienie, które może nie powstać.',
    100: 'Dzięki temu regułę zmieniasz w jednym miejscu, a testujesz ją bez strony i często bez bazy. Reguły w przeglądarce każdy ominie, a kontroler wołający DAO po kolei gubi całość zadania.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: te same kroki w złej kolejności', t: 'Trzy usługi składają to samo zamówienie. Wszystkie wołają te same DAO. Różni je tylko kolejność i źródło ceny.\n\n1. **Najpierw towar, potem klient.** Klient nr 9 nie istnieje, ale kubki już zeszły ze stanu. Metoda oddała odmowę, a magazyn się nie zgadza.\n2. **E-mail przed zapisem.** Towaru jest za mało i zamówienia nie będzie. Klient dostał jednak wiadomość „dziękujemy za zakup”.\n3. **Cena z prośby.** Strona przysyła cenę, a ktoś zmienił ją w przeglądarce na 1 zł. Usługa zapisała, co dostała.\n4. **Dobra kolejność.** Sprawdzenia bez zmian, potem warunkowy zapis, na końcu to, czego nie da się cofnąć. Cena pochodzi z bazy.\n\nPierwszy błąd naprawi też transakcja z następnej lekcji. Drugiego nie naprawi nic, bo wysłanego e-maila nie da się cofnąć.', k: String.raw`import java.sql.*;

static final List<String> POCZTA = new ArrayList<>();

static int run(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        return p.executeUpdate();
    }
}
static int number(Connection c, String sql, Object... values) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < values.length; i++) p.setObject(i + 1, values[i]);
        try (ResultSet r = p.executeQuery()) { r.next(); return r.getInt(1); }
    }
}
static boolean klient(Connection c, int id) throws SQLException { return number(c, "SELECT COUNT(*) FROM klienci WHERE id = ?", id) == 1; }
static boolean zabierz(Connection c, int ile) throws SQLException { return run(c, "UPDATE towary SET sztuk = sztuk - ? WHERE sztuk >= ?", ile, ile) == 1; }
static void zapisz(Connection c, int klient, int kwota) throws SQLException { run(c, "INSERT INTO zamowienia VALUES (?, ?)", klient, kwota); }

static String towarPierwszy(Connection c, int klient, int ile, int cena) throws SQLException {
    if (!zabierz(c, ile)) return "za mało sztuk";
    if (!klient(c, klient)) return "nieznany klient";        // za późno
    zapisz(c, klient, ile * cena);
    return "przyjęte";
}
static String emailPierwszy(Connection c, int klient, int ile, int cena) throws SQLException {
    if (!klient(c, klient)) return "nieznany klient";
    POCZTA.add("dziękujemy za zakup");                       // za wcześnie
    if (!zabierz(c, ile)) return "za mało sztuk";
    zapisz(c, klient, ile * cena);
    return "przyjęte";
}
static String dobrze(Connection c, int klient, int ile, int cenaZProsby) throws SQLException {
    if (ile < 1) return "zła ilość";
    if (!klient(c, klient)) return "nieznany klient";
    int cena = number(c, "SELECT cena FROM towary");         // ceny z prośby nie używamy
    if (!zabierz(c, ile)) return "za mało sztuk";
    zapisz(c, klient, ile * cena);
    POCZTA.add("dziękujemy za zakup");
    return "przyjęte";
}

interface Usluga { String place(Connection c, int klient, int ile, int cena) throws SQLException; }

static void proba(Connection c, String nazwa, Usluga u, int klient, int ile, int cena) throws SQLException {
    run(c, "UPDATE towary SET sztuk = 5");
    run(c, "DELETE FROM zamowienia");
    POCZTA.clear();
    String wynik = u.place(c, klient, ile, cena);
    System.out.println(nazwa + ": " + wynik + ", sztuk " + number(c, "SELECT sztuk FROM towary")
            + ", suma " + number(c, "SELECT COALESCE(SUM(kwota), 0) FROM zamowienia") + ", e-maile " + POCZTA.size());
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:kolejnosc")) {
    run(c, "CREATE TABLE klienci (id INT PRIMARY KEY)");
    run(c, "CREATE TABLE towary (nazwa VARCHAR(20), cena INT, sztuk INT)");
    run(c, "CREATE TABLE zamowienia (klient INT, kwota INT)");
    run(c, "INSERT INTO klienci VALUES (1)");
    run(c, "INSERT INTO towary VALUES ('kubek', 20, 5)");
    proba(c, "nieznany klient, towar pierwszy", (x, k, i, p) -> towarPierwszy(x, k, i, p), 9, 2, 20);
    proba(c, "nieznany klient, dobrze", (x, k, i, p) -> dobrze(x, k, i, p), 9, 2, 20);
    proba(c, "za dużo, e-mail pierwszy", (x, k, i, p) -> emailPierwszy(x, k, i, p), 1, 8, 20);
    proba(c, "za dużo, dobrze", (x, k, i, p) -> dobrze(x, k, i, p), 1, 8, 20);
    proba(c, "cena 1 z prośby, przyjęta", (x, k, i, p) -> towarPierwszy(x, k, i, p), 1, 2, 1);
    proba(c, "cena 1 z prośby, dobrze", (x, k, i, p) -> dobrze(x, k, i, p), 1, 2, 1);
}
// nieznany klient, towar pierwszy: nieznany klient, sztuk 3, suma 0, e-maile 0
// nieznany klient, dobrze: nieznany klient, sztuk 5, suma 0, e-maile 0
// za dużo, e-mail pierwszy: za mało sztuk, sztuk 5, suma 0, e-maile 1
// za dużo, dobrze: za mało sztuk, sztuk 5, suma 0, e-maile 0
// cena 1 z prośby, przyjęta: przyjęte, sztuk 3, suma 2, e-maile 0
// cena 1 z prośby, dobrze: przyjęte, sztuk 3, suma 40, e-maile 1`,
    grafika: { plik: 'kolejnosc', svg: ['tabele', { title: 'Kolejność kroków w usłudze', alt: 'Tabela sześciu kroków zamówienia. Najpierw sprawdzenie ilości bez bazy, potem klienta i towaru przez odczyt. Następnie warunkowe zabranie towaru i zapis zamówienia. E-mail jest ostatni, bo nie da się go cofnąć.', note: 'Od tanich i bezpiecznych do tego, czego nie da się cofnąć.', tables: [{ name: 'Złożenie zamówienia', cols: ['krok', 'co robi', 'da się cofnąć?'], rows: [['1. ilość od 1 do 20', 'samo sprawdzenie', 'nie ma czego'], ['2. czy jest klient', 'odczyt', 'nie ma czego'], ['3. cena i towar z bazy', 'odczyt', 'nie ma czego'], ['4. zabranie towaru', 'zapis z warunkiem', 'tak, rollback'], ['5. zamówienie i pozycja', 'zapis', 'tak, rollback'], ['6. e-mail', 'na zewnątrz', 'nie']], cell: { '0,1': 'ok', '1,1': 'net', '2,1': 'net', '3,1': 'host', '4,1': 'host', '5,1': 'no', '5,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: usługa zamówień', t: 'Usługa dostaje w konstruktorze wszystko, czego potrzebuje: DAO, sposób liczenia rabatu, powiadomienia i zegar. W programie podajemy proste wersje w pamięci, więc widać same reguły.\n\n1. **Rabat jest wymienny.** `Discount` to funkcja: z kwoty robi kwotę. Zimowa promocja to nowa funkcja, a usługa zostaje bez zmian. Ten pomysł nazywa się Strategy.\n2. **Zegar z zewnątrz.** Reguła „w niedzielę nie przyjmujemy” da się sprawdzić w każdy dzień tygodnia.\n3. **Usługa woła inną usługę.** `Notifications` wysyła wiadomość dopiero po zapisie.\n4. **Każda próba trafia do historii**, także odmowa. Po tygodniu wiadomo, czemu zamówienie się nie udało.\n5. **`sealed interface Result`.** Kontroler i program konsolowy obsługują oba wyniki. Gdy dojdzie trzeci, `switch` bez niego się nie skompiluje.\n\nKontroler nie zna reguł, a usługa nie zna kodów HTTP.', k: String.raw`record Product(int id, String name, int price) { }
sealed interface Result permits Placed, Rejected { }
record Placed(int orderId, int total) implements Result { }
record Rejected(String reason) implements Result { }

interface ProductDao { Optional<Product> find(int id); boolean take(int id, int quantity); }
interface OrderDao { int insert(int userId, int productId, int quantity, int total); }
interface Discount { int apply(int total); }
interface Notifications { void placed(int userId, int orderId); }

static class MemoryProducts implements ProductDao {
    final Map<Integer, Product> rows = new HashMap<>();
    final Map<Integer, Integer> stock = new HashMap<>();
    void add(Product p, int quantity) { rows.put(p.id(), p); stock.put(p.id(), quantity); }
    public Optional<Product> find(int id) { return Optional.ofNullable(rows.get(id)); }
    public boolean take(int id, int quantity) {
        if (stock.get(id) < quantity) return false;
        stock.merge(id, -quantity, Integer::sum);
        return true;
    }
}

static class OrderService {
    private final ProductDao products;
    private final OrderDao orders;
    private final Discount discount;
    private final Notifications notifications;
    private final Clock clock;
    final List<String> history = new ArrayList<>();

    OrderService(ProductDao products, OrderDao orders, Discount discount, Notifications notifications, Clock clock) {
        this.products = products;
        this.orders = orders;
        this.discount = discount;
        this.notifications = notifications;
        this.clock = clock;
    }

    Result place(int userId, int productId, int quantity) {
        Result result = decide(userId, productId, quantity);
        history.add(switch (result) {
            case Placed p -> "klient " + userId + ": zamówienie " + p.orderId();
            case Rejected r -> "klient " + userId + ": odmowa, " + r.reason();
        });
        return result;
    }

    private Result decide(int userId, int productId, int quantity) {
        if (LocalDate.now(clock).getDayOfWeek() == DayOfWeek.SUNDAY) return new Rejected("w niedzielę nieczynne");
        if (quantity < 1 || quantity > 20) return new Rejected("ilość od 1 do 20");
        Optional<Product> product = products.find(productId);
        if (product.isEmpty()) return new Rejected("nieznany towar");
        if (!products.take(productId, quantity)) return new Rejected("za mało sztuk");
        int total = discount.apply(product.get().price() * quantity);
        int orderId = orders.insert(userId, productId, quantity, total);
        notifications.placed(userId, orderId);               // dopiero po zapisie
        return new Placed(orderId, total);
    }
}

static String www(Result result) {
    return switch (result) {
        case Placed p -> "201 {\"id\": " + p.orderId() + ", \"total\": " + p.total() + "}";
        case Rejected r -> "422 {\"reason\": \"" + r.reason() + "\"}";
    };
}
static String konsola(Result result) {
    return switch (result) {
        case Placed p -> "Gotowe, do zapłaty " + p.total() + " zł";
        case Rejected r -> "Nie udało się: " + r.reason();
    };
}
static Clock dzien(String data) { return Clock.fixed(Instant.parse(data + "T10:00:00Z"), ZoneOffset.UTC); }

MemoryProducts products = new MemoryProducts();
products.add(new Product(1, "kubek", 20), 10);
List<String> orders = new ArrayList<>(), sms = new ArrayList<>();
OrderDao orderDao = (u, p, q, total) -> { orders.add(q + " x " + p + " za " + total); return orders.size(); };
Notifications notifications = (u, id) -> sms.add("do " + u + " o zamówieniu " + id);
Discount brak = total -> total, zimowy = total -> total >= 100 ? total * 9 / 10 : total;

OrderService zwykly = new OrderService(products, orderDao, brak, notifications, dzien("2027-01-04"));       // poniedziałek
System.out.println(www(zwykly.place(7, 1, 2)));
System.out.println(www(zwykly.place(7, 1, 50)));
System.out.println(konsola(zwykly.place(8, 1, 9)));
System.out.println(zwykly.history);

OrderService promocja = new OrderService(products, orderDao, zimowy, notifications, dzien("2027-01-04"));
System.out.println(konsola(promocja.place(7, 1, 6)));
OrderService niedziela = new OrderService(products, orderDao, brak, notifications, dzien("2027-01-03"));
System.out.println(konsola(niedziela.place(7, 1, 1)));
System.out.println("zamówienia " + orders + ", wiadomości " + sms.size() + ", zostało " + products.stock.get(1));
// 201 {"id": 1, "total": 40}
// 422 {"reason": "ilość od 1 do 20"}
// Nie udało się: za mało sztuk
// [klient 7: zamówienie 1, klient 7: odmowa, ilość od 1 do 20, klient 8: odmowa, za mało sztuk]
// Gotowe, do zapłaty 108 zł
// Nie udało się: w niedzielę nieczynne
// zamówienia [2 x 1 za 40, 6 x 1 za 108], wiadomości 2, zostało 2` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Stan magazynu spada mimo odmowy.** Towar jest zabierany przed sprawdzeniem klienta.\n- **Klient dostał podziękowanie za zamówienie, którego nie ma.** E-mail wysłany przed zapisem.\n- **W bazie są zamówienia za 1 zł.** Cena pochodzi z prośby, a nie z bazy.\n- **Aplikacja w telefonie pozwala na więcej niż strona.** Reguła jest w kontrolerze strony.\n- **Ostatnią sztukę kupiły dwie osoby.** `if` w Javie zamiast warunku w `UPDATE`.\n- **Awaria bazy pokazuje się jako „za mało sztuk”.** `catch (Exception e)` oddaje odmowę.\n- **Test przechodzi tylko w dni robocze.** Usługa sama czyta bieżącą datę. Podaj jej `Clock`.\n- **Dane jednego klienta widać u innego.** Usługa trzyma je w polu, a jest jedna dla wszystkich.' },
];
