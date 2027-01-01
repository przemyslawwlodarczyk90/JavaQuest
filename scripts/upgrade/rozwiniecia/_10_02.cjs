// 10/02 Architektura warstwowa: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Masz już DAO, czyli jedno miejsce na SQL. Zostają dwa pytania: gdzie trzymać zasady i kto rozmawia z użytkownikiem? Ta lekcja układa program w trzy warstwy.\n\nPo tej lekcji będziesz umieć:\n\n- wskazać warstwę dla każdego kawałka kodu,\n- zamienić wyjątek na odpowiedź zrozumiałą dla użytkownika,\n- dodać nowe wejście do programu bez kopiowania zasad,\n- ocenić, kiedy trzy warstwy to za dużo.' },
    2: { t: '- **Controller**: o co prosi użytkownik i co mu odpowiedzieć?\n- **Service**: czy wolno i w jakiej kolejności?\n- **DAO**: jak to zapisać i odczytać?\n\nPod DAO jest jeszcze JDBC i sama baza. Każda warstwa zna tylko tę pod sobą. DAO nie wie, że istnieje Service, a Service nie wie, czy pyta go strona, czy plik.\n\nWarstwa to rola klasy, a nie osobny program. Zwykle wszystkie trzy działają razem w jednej aplikacji.' },
    3: { t: 'Kelner przyjmuje zamówienie i podaje danie. Kucharz decyduje, z czego i jak je zrobić. Magazynier przynosi składniki. Gość nie wchodzi do magazynu, a magazynier nie rozmawia z gośćmi. Gdy zabraknie jajek, kucharz mówi to kelnerowi, a kelner przekazuje to gościowi uprzejmie.\n\nMożna zmienić dostawcę i układ półek, a kelner niczego nie zauważy. Można też otworzyć okienko z daniami na wynos: to nowy kelner, ale ta sama kuchnia.' },
    4: { t: 'Prośba idzie w dół, a odpowiedź wraca do góry. Wracają zwykłe wartości albo wyjątek, więc niższa warstwa nie musi znać tej, która ją zawołała:' },
    5: { t: 'DAO zapisze nawet pusty adres, jeśli ktoś o to poprosi, a tabela na to pozwala. To celowe: ono nie ocenia sensu danych, więc ocenić je trzeba wcześniej, w Service:' },
    6: { t: 'Service rzuca wyjątek z powodem. Controller zamienia go na odpowiedź. `TakenException` jest tu podklasą `RuleException`, dlatego jej `catch` stoi wyżej. Obie klasy dostają swoją zależność w konstruktorze:' },
    7: { t: 'Droga jednej rejestracji:\n\n1. Controller czyta adres i imię, po czym woła `register`.\n2. Service sprawdza format. Zły adres kończy sprawę bez pytania bazy.\n3. Service pyta DAO, czy adres jest wolny, i zleca zapis.\n4. DAO oddaje numer albo wyjątek, nie mówiąc, co to znaczy dla firmy.\n5. Controller wybiera kod i treść odpowiedzi.\n\nTa sama metoda, cztery różne zakończenia:' },
    8: { t: 'Im wyżej, tym mniej techniki: `SQLException` → `TakenException` → „ten adres jest zajęty”. DAO zamienia błąd bazy na wyjątek programu, Service dokłada własne wyjątki o złamanych zasadach, a Controller tłumaczy jedne i drugie.\n\nZamiast wyjątku Service może oddać wynik, np. rekord z powodem odmowy. Pasuje to do sytuacji zwykłych i oczekiwanych, takich jak zajęty adres.\n\nSam podział prawie nic nie kosztuje w czasie działania. Wywołanie metody trwa nanosekundy, a pytanie do bazy przez sieć często około milisekundy. Kosztem jest więcej plików.' },
    9: { t: '- Spring: `@RestController`, `@Service`, `@Repository`.\n- `@Transactional` stawia się zwykle na metodzie Service.\n- Ta sama usługa obsługuje stronę, aplikację w telefonie i import z pliku.\n- Jedna usługa korzysta z kilku DAO, np. klientów i zamówień, i pilnuje ich kolejności.\n- Zmiana JDBC na Hibernate dotyka tylko DAO, jeśli jego metody zostają takie same.\n- Pakiety: według warstw albo według tematów, np. `konta`, `zamowienia`.' },
    10: { t: '- Controller woła DAO i omija zasady: puste imię trafia do bazy.\n- Service oddaje kod `409`: import z pliku nie wie, co to znaczy.\n- Zasada tylko w przeglądarce: ktoś wyśle prośbę bez niej.\n- Treść `SQLException` pokazana użytkownikowi zdradza nazwy tabel.\n- `commit()` w DAO: przelew zdejmie pieniądze i ich nie doda.\n- Wyjątek bez żadnego `catch` u góry: użytkownik dostaje surowy błąd zamiast wyjaśnienia.' },
    11: { t: 'Import z pliku nie przejdzie przez ten `if`, a użytkownik zobaczy kod bazy. Zajęty adres dostanie tu odpowiedź 500, czyli „awaria serwera”, choć wystarczyło podać inny adres:' },
    12: { t: 'Zasady ma Service, a Controller tylko tłumaczy. Każdy rodzaj kłopotu ma swoją gałąź, a prawdziwa przyczyna awarii trafia do logu, nie na ekran:' },
    13: { t: '- Aplikacja z zasadami i zapisem albo z kilkoma wejściami: trzy warstwy.\n- Mały skrypt: jedna metoda, ewentualnie z DAO.\n- Prosty odczyt bez zasad: Controller może czasem wołać DAO, jeśli zespół tak ustali.\n- Nie dodawaj czwartej i piątej warstwy „na zapas”.\n\nGdy masz wątpliwość, zapytaj: czy to samo przydałoby się przy imporcie z pliku? Jeśli tak, miejsce jest w Service.' },
    14: { t: 'Controller tłumaczy, Service decyduje, DAO zapisuje. Zależności idą tylko w dół. Zasady i transakcje mieszkają w Service, więc działają tak samo dla strony, telefonu i importu. Zasady sprawdzisz w teście bez bazy, a zapytania w osobnym teście DAO. Użytkownik widzi zrozumiały powód, a szczegóły awarii trafiają do logu.' },
  },
  o: {
    1: { D: 'Sterownik JDBC, zanim wyśle INSERT' },
    2: { D: 'Service, bo to ono odmówiło rejestracji' },
    4: { C: 'Metodę Controllera, udając przeglądarkę', D: 'Zwykły INSERT we własnej klasie importu' },
    6: { D: 'Nic, bo warunki się wykluczają' },
    7: { A: '0', C: '1' },
    8: { D: '3' },
    17: { D: 'Przeglądarka skróci imię przed wysłaniem' },
    18: { B: 'Przetłumaczyć nazwę tabeli na język użytkownika' },
    20: { A: 'Na klasie rekordu z danymi klienta', C: 'Na polu z adresem połączenia', D: 'Na metodzie Controllera' },
    22: { B: 'Z treści komunikatu, szukając w niej słowa „zajęty”', C: 'Z kodu SQLState w wyjątku bazy' },
    25: { B: 'Service, bo pamięta wszystkie konta', D: 'Baza, która rzuca wyjątek przy pustym wyniku' },
    26: { C: 'Bo DAO może działać tylko jako ostatnie', D: 'Bo protokół HTTP wymaga takiej kolejności' },
    28: { A: 'Pierwszy trzeba deklarować w throws, drugiego nie', D: 'Pierwszy rzuca Controller, a drugi Service' },
    29: { D: 'Kilka milisekund, bo Java ładuje klasę przy każdym wywołaniu' },
    30: { C: 'Osobne połączenie z bazą dla każdej warstwy' },
    31: { C: 'Nie, bo zasady i tak sprawdza baza' },
    32: { D: 'Nie, bo Controller musi mieć najpierw transakcję' },
    33: { A: 'Przenieść połowę metod do DAO, żeby było po równo', D: 'Nic, usługa w programie ma być jedna' },
    34: { D: 'Zapisać dane klienta w każdym zamówieniu' },
    36: { D: 'Nic, zasady sprawdza się tylko ręcznie' },
    37: { D: 'Czy hasła są zapisane jako skrót' },
    40: { A: 'Controller, bo to on czyta tekst z formularza', C: 'DAO, tuż przed INSERT', D: 'Nikt, bo LocalDate nie przyjmie takiej daty' },
    41: { A: '„Zapytanie powinno być stałą na górze klasy”', B: '„Usługa powinna używać Statement”', D: '„Dodaj tu jeszcze commit()”' },
    42: { D: 'Zamienić na CHECK z liczbą 18' },
    43: { B: 'Z Controllera, przed wywołaniem usługi', C: 'Z wyzwalacza w bazie, przy INSERT' },
    44: { C: '400, bo adres jest pewnie błędny', D: '500 i skasować zapisane konto' },
    45: { A: 'Osobny pakiet dla każdej tabeli i każdego widoku', B: 'Jeden pakiet na cały program', D: 'Osobny pakiet dla każdego wyjątku' },
    46: { B: 'Oznaczyć DAO jako final', C: 'Napisać o tym w komentarzu nad klasą DAO', D: 'Przenieść DAO do pakietu Controllera' },
    48: { C: 'Drugą bazę z danymi dla telefonów', D: 'Drugie DAO z krótszymi zapytaniami' },
    49: { B: 'Prośby będą się ustawiać w kolejce', D: 'Nic, zapis do int jest bezpieczny' },
    50: { D: 'Tak, jak nazywa się tabela: ordersService2()' },
    52: { C: 'Jaki typ ma wynik metody', D: 'Którą metodę usługi zawołał' },
    55: { A: 'Usunąć catch i zostawić obsługę serwerowi' },
    56: { C: 'Wyjątki SQLException, bo dziedziczą po RuntimeException' , D: 'Tylko błędy kompilacji' },
    57: { A: 'Tylko napis „błąd”, żeby nie zaśmiecać', D: 'Nic, bo użytkownik zna już kod 500' },
    58: { B: 'Metody deleteAdmin(), która sama odmówi', D: 'Zapytania SQL w postaci napisu' },
    60: { D: 'Nie, trzeba jeszcze wyłączyć go w JavaScripcie' },
    61: { D: 'DAO, które rzuci wyjątek przy cudzym numerze' },
    63: { A: 'Żeby Controller nie musiał mieć metod publicznych' },
    64: { D: 'Nigdzie, przy autoCommit baza obejmuje całą metodę' },
    65: { A: 'Płatność wykona się dwa razy przy commit', B: 'Baza sama skróci czas czekania do sekundy' },
    66: { C: 'Pięć, bo kasowanie danych jest niebezpieczne', D: 'Dwie: Controller i Service' },
    67: { C: 'Wynik zostanie pobrany z bazy dwa razy' },
    68: { A: 'Pokazać klientowi średnią z obu kwot', D: 'Zaokrąglić obie kwoty do pełnych złotych' },
    69: { A: 'Wołać je z 500 osobnych wątków jednocześnie', D: 'Dodać do usługi transakcję i zostawić pętlę' },
    70: { B: 'Formularz ma dużo pól i tak już zostanie', D: 'Brakuje w nim adnotacji Springa' },
    72: { C: 'Zapisywać go tylko w DAO i nie rzucać dalej', D: 'Nic, powtórki ułatwiają szukanie' },
    74: { C: 'Uruchamiać import na koncie kierownika' },
    75: { A: 'Podział na klasy przyspiesza zapytania' },
    76: { D: 'Controller, przy każdej prośbie od nowa' },
    77: { A: 'Użycie transakcji w tej metodzie', B: 'Zwrócenie wyniku do Controllera', D: 'Wołanie dwóch metod DAO po kolei' },
    78: { D: '204, bo zamówienia zostały usunięte' },
    79: { C: 'Na stronie, w trzech kolejnych prośbach' },
    80: { C: 'Wszystkie, które mają pole kwota' },
    81: { B: '„Dopisz to samo także w Controllerze”' },
    84: { A: 'Controller bez pól i bez konstruktora', D: 'Taki, który od razu woła DAO' },
    85: { B: 'Z ostatniego wiersza w tabeli użytkowników', D: 'Z nazwy użytkownika bazy danych' },
    87: { C: '409, bo stan danych się zmienił' },
    88: { A: 'Hasło do bazy, które jest w każdym SQLException' },
    90: { C: 'Zmienić nazwę klasy na Service i dodać adnotację' },
    91: { B: 'Zamienić wszystkie na String' },
    93: { A: 'Dwa razy: przy sprawdzeniu i przy zapisie', B: 'Raz, przy sprawdzeniu adresu', D: 'Raz, przy INSERT' },
    96: { D: 'Nie, ale każda musi mieć własną bazę' },
    97: { A: 'Połączenie można zwrócić tylko raz' },
    99: { C: 'Gdy dane trafiają do dwóch tabel' },
  },
  w: {
    1: 'Granica wieku to decyzja firmy, więc ma działać tak samo dla strony, telefonu i importu. Wszystkie te wejścia przechodzą przez Service. Kusi Controller, bo pierwszy widzi datę, ale wtedy import z pliku zasadę ominie.',
    2: 'Kody HTTP mają sens tylko tam, gdzie ktoś rozmawia przez HTTP. Import z pliku korzysta z tej samej usługi i nie wie, czym jest 409. Service podaje więc powód, a każde wejście pokazuje go po swojemu.',
    3: 'Controller ma pole typu Service, a Service pole typu DAO, nigdy odwrotnie. Gdyby DAO znało Service, nie dałoby się użyć go osobno ani przetestować bez reszty, a zmiana na górze psułaby kod na dole.',
    4: 'Metoda usługi sprawdza zasady przed każdym zapisem, więc obejmą one także 300 osób z pliku. Wywołanie DAO wprost zadziała szybciej do napisania, ale do bazy trafią adresy, których strona by nie przyjęła.',
    5: 'Java sprawdza catch od góry i wybiera pierwszy pasujący. Obiekt to Taken, więc trafia w catch (Taken e). Gdyby Rule stało wyżej, kompilator odrzuciłby kod: „exception Taken has already been caught”.',
    6: 'Taken jest podklasą Rule, więc e instanceof Rule daje true i kod dostaje 400. Gałąź else if już się nie wykona. Tu, inaczej niż przy catch, kompilator nie ostrzega. Najpierw sprawdzaj szczegół, potem ogół.',
    7: 'Napis „zly” nie ma znaku @, więc warunek jest fałszywy i INSERT nie rusza. W tabeli zostają dwa wiersze. Właśnie tak ma działać usługa: zła prośba kończy się, zanim cokolwiek dotrze do bazy.',
    8: 'executeUpdate() oddaje liczbę dodanych wierszy, czyli 1. Dla DAO „zly” to zwykły tekst, a tabela nie ma warunku na adres. Żaden błąd się nie pojawi, dlatego omijanie usługi tak łatwo psuje dane.',
    9: 'Bez transakcji każdy UPDATE zatwierdza się sam. Pierwszy zdjął 70 zł, a drugi zmienił zero wierszy, bo konta 9 nie ma, i nie zgłosił błędu. Pieniądze zniknęły. Dlatego Service sprawdza wynik i obejmuje oba kroki transakcją.',
    10: 'Drugi UPDATE zmienił zero wierszy, więc added nie jest równe 1 i działa rollback(). Cofa on także pierwszy zapis, bo autoCommit był wyłączony. Bez sprawdzenia liczby wierszy program zatwierdziłby połowę przelewu.',
    11: 'Brak wiersza nie jest dla bazy błędem: DELETE po prostu oddaje 0. Dlatego nie poleci wyjątek, a warunek wybierze 404. DAO podaje liczbę, a jej znaczenie dla użytkownika ustala dopiero kod wyżej.',
    12: 'Kod 23505 oznacza powtórzoną wartość w kolumnie UNIQUE, czyli zajęty adres, a to konflikt: 409. Ta gałąź jest potrzebna nawet po sprawdzeniu exists(), bo ktoś mógł zająć adres chwilę później.',
    13: 'Kod błędu jest inny niż 23505, więc wychodzi 500. H2 oddaje tu 42S02, czyli brak tabeli. Użytkownik niczego nie poprawi w formularzu, dlatego żadne 4xx nie pasuje, a szczegóły mają trafić do logu.',
    14: 'Drugi argument konstruktora to przyczyna i oddaje ją getCause(). Dzięki temu log pokaże i „adres zajęty”, i prawdziwy błąd bazy. Gdy przekażesz sam komunikat, getCause() odda null i ślad się urwie.',
    15: 'Oba warunki to osobne if, więc na listę trafiają dwa błędy, a String.join łączy je przecinkiem. Gdyby metoda kończyła się na pierwszym, użytkownik poprawiłby adres i dopiero wtedy dowiedział się o imieniu.',
    16: 'Litera C oznacza Controller, S usługę, a D DAO. Adres „zly” nie ma @, więc valid jest fałszywe i D się nie dopisuje. Prośba zatrzymała się w usłudze, a baza nawet się o niej nie dowiedziała.',
    17: 'Prośbę HTTP można wysłać innym programem, np. curl, i wtedy skrypt strony w ogóle nie działa. Sprawdzenie w przeglądarce to wygoda, bo szybko podpowiada. Zasada, na której polegasz, musi działać na serwerze.',
    18: 'Zwykłej osobie taki napis nic nie mówi, a włamywaczowi podaje nazwę tabeli i kolumny. Usunięcie UNIQUE uciszyłoby komunikat, ale pozwoliłoby na dwa konta z jednym adresem. Zmień więc treść, a nie zabezpieczenie.',
    19: 'Tylko usługa wie, że zdjęcie i dodanie pieniędzy to jedna sprawa. DAO widzi pojedynczy UPDATE i gdyby samo robiło commit(), błąd w drugim kroku zostawiłby połowę przelewu. Baza też nie zgadnie, co ma być razem.',
    20: 'Metoda usługi to jedna cała operacja, np. złożenie zamówienia, więc jej granice pasują do granic transakcji. Na metodzie Controllera też by zadziałało, ale transakcja objęłaby wtedy zbędne kroki, np. budowanie odpowiedzi.',
    21: 'Obiekt HttpServletRequest istnieje tylko przy prośbie z sieci. Import z pliku i test musiałyby go udawać, żeby przekazać dwa napisy. Podaj email i imię jako zwykłe wartości, a czytanie żądania zostaw Controllerowi.',
    22: 'Klasa wyjątku jest stałą częścią umowy, a jej nazwy pilnuje kompilator. Szukanie słowa w komunikacie działa tylko do pierwszej poprawki tekstu: ktoś zmieni jedno słowo i odpowiedź 409 zamieni się w 500.',
    23: 'Kody 4xx mówią „popraw prośbę”, a 5xx „kłopot jest po naszej stronie”. Brak pola naprawi tylko nadawca. Odpowiedź 500 zachęcałaby go do wysłania tego samego jeszcze raz, a administratora do szukania awarii.',
    24: 'Dane użytkownika są w porządku, więc 400 kazałoby mu poprawiać dobry formularz. Pusta lista byłaby jeszcze gorsza: pomyślałby, że zamówienia zniknęły. Kod 503 mówi wprost, że usługa jest chwilowo niedostępna.',
    25: 'Zapytanie nie znalazło wiersza, więc pierwsze wie o tym DAO i oddaje pusty Optional. Service uznaje to za kłopot, a Controller odpowiada 404. Sama baza nie rzuca przy tym wyjątku: SELECT bez wyników to poprawny wynik.',
    26: 'Sprawdzenie napisu trwa ułamek mikrosekundy, a pytanie do bazy to podróż przez sieć i zajęte połączenie. Gdy tanie warunki stoją pierwsze, błędny formularz odpada od razu. Przy zalewie złych próśb baza tego nie poczuje.',
    27: 'Między sprawdzeniem a zapisem inna osoba dodała ten sam adres. Dla użytkownika to zwykłe „adres zajęty”, więc 409. Kusi 500, bo przyszedł wyjątek z bazy. DAO powinno zamienić go na TakenException, a resztę zrobi Controller.',
    28: 'RuleException oznacza, że program działa, ale odmówił. DataException oznacza, że coś się zepsuło. Stąd różne kody (4xx i 5xx) i różny poziom w logu. Zwykły „adres zajęty” nie powinien w nocy budzić administratora.',
    29: 'To zwykłe wywołanie metody, a klasa ładuje się raz, a nie za każdym razem. Zapytanie przez sieć trwa często około milisekundy, czyli tysiące razy dłużej. Oszczędności szukaj w zapytaniach, a nie w usuwaniu warstw.',
    30: 'Trzeba nazwać więcej klas i otworzyć więcej plików, żeby prześledzić jedną prośbę. Szybkość i transakcje na tym nie cierpią. W małym skrypcie to się nie opłaca, w programie rozwijanym latami zwraca się szybko.',
    31: 'Jedna metoda, która tylko przekazuje wywołanie, jest normalna: trzyma wspólne wejście i miejsce na przyszłą zasadę. Gdy cała klasa tak wygląda, płacisz za warstwę, która nic nie robi, więc możesz jej nie tworzyć.',
    32: 'Kompilator na to pozwala, więc to sprawa umowy w zespole. Przy samym odczycie bez zasad nie ma czego ominąć. Przy zapisach ta droga jest zła, bo pomija sprawdzenia. Ważne, by wszyscy trzymali się tego samego.',
    33: 'Zmiana płatności nie powinna dotykać rejestracji, a w jednej wielkiej klasie dotyka. Podział według tematów daje mniejsze klasy i prostsze testy. Przenoszenie zasad do DAO tylko dla równowagi popsułoby podział na warstwy.',
    34: 'Usługa może korzystać z kilku DAO i pilnować ich kolejności. Gdy przy kliencie obowiązują zasady, np. blokada konta, lepiej wołać CustomerService. Skopiowane zapytanie trzeba by poprawiać w dwóch miejscach.',
    35: 'Żadnej z dwóch klas nie utworzysz jako pierwszej, bo każda potrzebuje w konstruktorze drugiej. Spring zgłosi wtedy błąd przy starcie. Wydziel wspólną część do trzeciej klasy, z której obie skorzystają.',
    36: 'Mapa zachowuje się jak mała baza: zapisuje, oddaje i nie wymaga uruchamiania niczego. Zasady sprawdzisz w milisekundy. Kopia produkcji jest wolna i zawiera prawdziwe dane ludzi. Zapytania sprawdza osobny test DAO.',
    37: 'Controller tłumaczy wynik na odpowiedź, więc test pyta właśnie o to: jaki kod i jaka treść dla danego wyjątku. Rabat należy do testu usługi, a zapytanie do testu DAO. Każda warstwa ma własne pytania.',
    38: 'Osobny rekord odpowiedzi ma tylko pola, które chcesz pokazać, więc skrót nie wycieknie nawet przez pomyłkę. Skrót to nie hasło, ale włamywacz może go odgadywać u siebie bez limitu prób. Nie ma powodu go wysyłać.',
    39: 'Sposób zapisu daty zależy od wejścia: formularz da „27.12.2026”, a telefon może wysłać „2026-12-27”. Controller zna swój format i zamienia go na LocalDate. Usługa dostaje zawsze ten sam typ i nie czyta tekstów.',
    40: 'Tekst był poprawną datą, więc Controller zamienił go bez błędu. LocalDate też przyjmie rok 2099. To, że nikt nie urodził się w przyszłości, jest zasadą, więc sprawdza ją Service. Format i sens to dwa różne pytania.',
    41: 'SQL w usłudze oznacza, że każdy test zasad potrzebuje bazy, a zmiana kolumny dotyka klasy z zasadami. Dobra uwaga w recenzji mówi, co przenieść i jaki będzie zysk, a nie tylko, że coś jest „brzydkie”.',
    42: 'Za rok granica zmieni się na 16 lat i nikt nie będzie jej szukał obok INSERT. Zostawienie „dodatkowego” sprawdzenia oznacza dwa miejsca do poprawy. CHECK z wiekiem też nie pomoże, bo wiek zmienia się każdego dnia.',
    43: 'Wysłanego maila nie cofnie rollback(). Gdy wyślesz go przed zatwierdzeniem, a zapis się nie uda, ktoś dostanie powitanie do konta, którego nie ma. Dlatego najpierw commit, potem wiadomość.',
    44: 'Konto istnieje, więc prośba się udała, a mail to krok dodatkowy. Po odpowiedzi 500 użytkownik spróbuje jeszcze raz i zobaczy „adres zajęty”. Zapisz, że mail czeka, i niech osobne zadanie ponawia wysyłkę.',
    45: 'Przy pakietach według tematów zmiana w koncie dotyka jednego katalogu, a nie trzech. Warstwy nadal istnieją, tylko wewnątrz tematu: konta mają swój Controller, Service i DAO. Oba układy są poprawne.',
    46: 'ArchUnit to biblioteka do testów, która czyta skompilowane klasy i sprawdza, kto kogo używa. Zły import przerywa budowanie od razu. Komentarz i umowa w pliku działają tylko, dopóki ktoś o nich pamięta.',
    47: 'Service i Controller widzą tylko metody DAO, więc nie wiedzą, jaka baza jest na dole. Zmienia się SQL właściwy dla H2 i adres połączenia. Testy DAO uruchom na nowej bazie, bo bazy różnią się typami i składnią.',
    48: 'Zasady i zapytania są gotowe, potrzebny jest tylko kod, który czyta prośby z telefonu i odpowiada w jego formacie. Druga usługa z kopią zasad po miesiącu działałaby inaczej. To dobry sprawdzian podziału na warstwy.',
    49: 'Usługa jest zwykle jedna dla wszystkich, a prośby obsługują różne wątki. Jan ustawi pole na 1, Ewa zaraz potem na 2, a metoda Jana odczyta 2. Dane jednej prośby podawaj jako parametry metody, nigdy w polu.',
    50: 'cancelOrder() może w środku zrobić trzy zapisy i zwrot pieniędzy, a nazwa dalej mówi o celu. Nazwa z SQL albo HTTP zdradza szczegół innej warstwy i zacznie kłamać, gdy zmieni się sposób zapisu lub wejście.',
    51: 'Wyłączony przycisk pomaga, ale telefon lub sieć też potrafią powtórzyć prośbę. Każdy zakup dostaje więc numer nadany po stronie klienta, a UNIQUE na tej kolumnie zatrzyma drugi zapis. Licznik w polu Controllera pomiesza użytkowników.',
    52: '„Zły adres” i „adres zajęty” dają to samo false, więc Controller nie wybierze między 400 a 409 i pokaże ogólne „nie udało się”. Powód niesie wyjątek o jasnej nazwie albo typ wyniku, np. rekord z komunikatem.',
    53: 'Typ sealed ma zamkniętą listę podtypów, więc kompilator wie, czy switch obejmuje wszystkie. Po dodaniu Blocked zgłosi: „the switch expression does not cover all possible input values”. Gałąź default ukryłaby ten brak.',
    54: 'Wyjątek jest krótszy w użyciu i w Springu łatwo zamienić go na kod w jednym miejscu. Result widać w podpisie metody i trudniej o nim zapomnieć. Najgorsza jest mieszanka: część metod rzuca, a część oddaje wynik.',
    55: 'W Springu to klasa z @RestControllerAdvice, która łapie wyjątki ze wszystkich kontrolerów. Nowy wyjątek dopisujesz raz. Przy dwudziestu kopiach jedna w końcu zostanie pominięta i ten sam błąd da różne odpowiedzi.',
    56: 'RuntimeException obejmuje też NullPointerException, czyli błąd w Twoim kodzie. Użytkownik będzie poprawiał dobry formularz, a w logu nic nie zostanie. Łap konkretne wyjątki. SQLException nie jest RuntimeException, więc tu nie wpadnie.',
    57: 'Wyjątek z przyczyną mówi, co się stało, a numer prośby łączy wpis ze zgłoszeniem. Pokaż ten numer także użytkownikowi, wtedy znajdziesz właściwy wpis w minutę. Hasła nigdy nie zapisuj, bo log czyta wiele osób.',
    58: 'countAdmins() to pytanie o dane, a „nie usuwaj ostatniego” to decyzja, więc należy do usługi. Uwaga: dwie osoby mogą naraz zobaczyć liczbę 2 i usunąć po jednym. Sprawdzenie i usunięcie wymagają transakcji z blokadą.',
    59: 'Gdy zasady stoją pierwsze, błędna prośba niczego nie zostawia w bazie. Przy odwrotnej kolejności puste zamówienie już jest zapisane i trzeba je cofać. Transakcja to drugie zabezpieczenie, a nie zamiennik kolejności.',
    60: 'Prośbę o usunięcie można wysłać bez przycisku, wystarczy znać jej adres. HTTPS szyfruje drogę, ale nie sprawdza uprawnień. Ukrycie przycisku to wygoda, a prawdziwy warunek musi stać na serwerze, przed usunięciem.',
    61: 'Service zna zalogowaną osobę z parametru i właściciela zamówienia z DAO, więc może je porównać. Numery idą po kolei, dlatego łatwo zgadnąć cudzy. Możesz też od razu szukać WHERE nr = ? AND klient = ?.',
    62: 'Żeby zrozumieć taką zasadę, trzeba czytać dwa pliki naraz, a zmiana w jednym po cichu psuje drugi. Pozostałe układy są zwyczajne: mała usługa, krótki Controller i kilka zapytań w DAO to nic złego.',
    63: 'To wspólne miejsce na decyzje: strona, telefon i import wołają tę samą metodę. Dodaj przykład, np. rejestrację ze strony i z pliku. Nie mów o szybkości, bo Service zapytań nie przyspiesza.',
    64: 'Usługa widzi wszystkie kroki operacji, więc wie, co ma się udać razem. Przy autoCommit baza zatwierdza każde polecenie osobno, a nie całą metodę. Dopowiedz: transakcja ma być krótka, bez maili i czekania na cudze serwery.',
    65: 'Zmienione wiersze są zablokowane do końca transakcji, więc inni czekają albo dostają błąd przekroczonego czasu. Połączenie też jest zajęte. Zapisz stan „czeka na płatność”, zatwierdź, zapytaj system, a wynik zapisz w drugiej transakcji.',
    66: 'Warstwy pomagają tam, gdzie są zasady i kilka wejść, a tu nie ma ani jednego, ani drugiego. Ważność danych nie zależy od liczby klas. Zadbaj raczej o kopię zapasową i transakcję wokół trzech poleceń.',
    67: 'ResultSet działa tylko, dopóki otwarte są polecenie i połączenie, a DAO zwykle już je zamknęło. Do tego strona zaczyna znać nazwy kolumn. Przez warstwy przekazuj zwykłe obiekty, listy i Optional.',
    68: 'Różnice biorą się zwykle z innego miejsca zaokrąglania: raz przy każdej pozycji, raz przy sumie. Wspólna, mała klasa bez bazy daje jeden wynik, a jeden test obejmuje oba miejsca. Trzecia kopia tylko powiększy bałagan.',
    69: 'Pętla to 500 podróży do bazy, a jedno zapytanie z listą numerów to jedna. Transakcja ani wątki tego nie zmienią, a wątki zajmą jeszcze wiele połączeń naraz. DAO ma dostarczać dane tak, jak potrzebuje ich usługa.',
    70: 'Dobry Controller robi trzy rzeczy: czyta prośbę, woła usługę i odpowiada, więc wystarczy mu kilka linii. Osiemdziesiąt linii to zwykle warunki i obliczenia, których import z pliku nie użyje. Przenieś je do usługi.',
    71: 'Program zadziałał prawidłowo, tylko odmówił. Poziom ERROR zostaw na sprawy, które ktoś musi naprawić. Gdy pojawia się co minutę z powodu zwykłych pomyłek użytkowników, nikt nie zauważy prawdziwej awarii.',
    72: 'Każda warstwa zapisała błąd i rzuciła go dalej, więc jedna awaria wygląda jak trzy. Złap i zapisz albo podaj dalej z przyczyną, nigdy oba naraz. Zapis tylko w DAO bez rzucenia ukryłby błąd przed resztą programu.',
    73: 'Usługa zna zasadę przechowywania haseł, a DAO dostaje gotowy skrót jak zwykły tekst. Gdyby skrót liczyła sama przeglądarka, stałby się hasłem: kto wykradnie go z bazy, wyśle go wprost i się zaloguje.',
    74: 'Metoda usługi dostaje parametr mówiący, kto działa, więc import podaje konto „system” z własnymi prawami. W historii zmian widać wtedy, że to import. Konto kierownika zafałszowałoby historię, a ominięcie usługi pominęłoby zasady.',
    75: 'Czas zabierało uruchomienie bazy i tabel, a nie sama zasada. Usługa z atrapą sprawdza się w pamięci. Test nadal sprawdza to samo, ale nie obejmuje SQL, więc kilka testów z prawdziwą bazą jest wciąż potrzebnych.',
    76: 'Jedno miejsce tworzy DAO, podaje je usłudze, a usługę kontrolerowi. Dzięki temu widać całą budowę programu, a w teście podasz atrapę. W Springu robi to kontener. Gdy klasa sama robi new, nie da się niczego podmienić.',
    77: 'Wywołanie new w środku przypina usługę do jednej klasy, więc test zawsze sięgnie do prawdziwej bazy. Transakcje i kolejność wywołań działają bez zmian. Przyjmij DAO w konstruktorze, a usługa nie musi wiedzieć, jak powstało.',
    78: 'Klient istnieje, pytanie było poprawne, a odpowiedź brzmi „zero zamówień”. Kod 404 kazałby stronie pokazać błąd. Zostaw go na sytuację, gdy nie ma samego klienta albo konkretnego zamówienia o podanym numerze.',
    79: 'closeAccount(id) woła trzy DAO w jednej transakcji, więc gdy trzeci krok zawiedzie, cofną się wszystkie. Trzy osobne prośby ze strony mogą się urwać w połowie, np. po zamknięciu karty, i zostawić dane bez właściciela.',
    80: 'Zasada mieszka w jednym miejscu, więc zmienia się jeden warunek i test, który go pilnuje. Gdy trzeba szukać po całym projekcie, zasada jest rozsypana i łatwo pominąć jedno miejsce, a wtedy strona i faktura pokażą różne kwoty.',
    81: 'Samo posiadanie danych nie oznacza, że tu się o nich decyduje. Ale if w DAO bywa potrzebny, np. „czy jest wiersz”. Chodzi o to, czego dotyczy pytanie: budowy tabeli czy zasad firmy.',
    82: 'Usługa odpowiada zrozumiałym „za mało środków”, a CHECK zatrzyma zapis, który ją ominął: ręczną poprawkę albo dwie prośby naraz. H2 zgłosi wtedy kod 23513. To dwa zabezpieczenia o różnych zadaniach, a nie powtórka.',
    83: 'SUM w zapytaniu liczy baza i przez sieć wraca jedna liczba zamiast miliona wierszy. Nie łamie to podziału: DAO tylko dostarcza sumę, a usługa decyduje, co z niej wynika, np. czy należy się rabat.',
    84: 'Cały ciężar niosą usługi, więc nowe wejście pisze się w kilka minut, a testów Controllera wystarczy kilka. „Cienki” nie znaczy, że omija usługę: wołanie DAO wprost pominęłoby zasady.',
    85: 'Controller zna zalogowaną osobę i podaje ją jako parametr. Usługa zapisuje cenę i wpis w dzienniku w jednej transakcji. Użytkownik bazy jest zwykle jeden dla całego programu, więc jego nazwa nic by nie powiedziała.',
    86: 'Kod 201 (Created) znaczy „utworzono nowy zasób”. Kod 200 też się zdarza i nie jest błędem, ale mówi tylko „udało się”. 302 to przekierowanie, a 404 i 500 oznaczają kłopot, którego tu nie było.',
    87: 'Kod 204 (No Content) mówi: udało się i nie mam nic do odesłania. Kusi 404, bo wiersza już nie ma, ale przecież właśnie o to chodziło. 404 zachowaj dla numeru, którego nie było przed prośbą.',
    88: 'Controller musi importować java.sql i znać kody błędów, choć bazy ma nie widzieć. Zmiana JDBC na inne rozwiązanie dotknie wtedy wszystkich warstw. Zamień wyjątek w DAO na własny, niesprawdzany, i zachowaj przyczynę.',
    89: 'Gdy transfer() sam robi commit(), pay() nie cofnie już przelewu po błędzie w dalszym kroku. Granicę wyznacza metoda zewnętrzna. W Springu transfer() domyślnie dołącza do transakcji, którą zaczęło pay().',
    90: 'Najpierw wyjmujesz SQL do DAO, potem zasady do usługi. Po każdym kroku program działa i można to sprawdzić. Pisanie od nowa oznacza długi czas bez działającej wersji i gubienie starych, zapomnianych warunków.',
    91: 'W wywołaniu register("Anna", "Nowak", …) łatwo zamienić dwa napisy miejscami i kompilator tego nie zauważy. Rekord nazywa każdą wartość, a dopisanie pola nie zmienia podpisu metody. Same String tylko powiększą ryzyko.',
    92: 'Rachunek, np. rabatu, to też praca usługi i nie musi dotykać bazy. Gdy rośnie, osobna klasa jest najłatwiejsza do sprawdzenia: liczby na wejściu, liczby na wyjściu, bez żadnej atrapy.',
    93: 'Warunek na @ stoi przed pierwszym wywołaniem DAO, a wyjątek od razu kończy metodę. Nie wykona się więc ani pytanie o zajęty adres, ani INSERT. Dlatego opłaca się ustawiać tanie sprawdzenia na początku.',
    94: 'Kody HTTP należą do Controllera, a kolumny do DAO. Gdy pojawią się w usłudze, zmiana strony albo tabeli dotknie klasy z zasadami. Warunki, kilka DAO i wyjątki to za to jej codzienna praca.',
    95: 'Warunek w usłudze działa tylko przy nowych zapisach, a stare wiersze leżą bez zmian. Znajdź je zapytaniem i popraw albo zapytaj klientów. Dopiero po porządkach dodasz CHECK, bo wcześniej baza odrzuciłaby taką zmianę tabeli.',
    96: 'Podział w kodzie i podział na serwery to różne decyzje. Trzy klasy w jednym programie to już trzy warstwy, a rozmawiają zwykłym wywołaniem metody. Osobne serwery dokładają sieć i jej awarie, więc zacznij od kodu.',
    97: 'Kto dostanie Connection, może wykonać dowolny SQL i pominąć wszystkie sprawdzenia. Może też zamknąć połączenie albo zrobić commit() w połowie cudzej pracy. Na zewnątrz wystawiaj czynności, a nie narzędzia.',
    98: 'register mówi językiem firmy, przyjmuje zwykłe wartości i oddaje numer. ResultSet i SELECT to sprawa DAO, a toHtml widoku. Po samym podpisie widać, że tej metody użyje strona, telefon i import.',
    99: 'Dziesięć klas dla trzech zapytań trudniej zrozumieć niż jedną. Podział opłaca się dopiero przy zasadach, kilku wejściach albo większym zespole. Dodaj go, gdy pojawi się powód, bo z małego programu łatwo go wydzielić.',
    100: 'Każda prośba o zapis przechodzi przez Service, a zależności idą tylko w dół. Liczba warstw sama nie daje jakości, kody HTTP zna Controller, a kolumny DAO. Transakcją rządzi Service, bo widzi całą operację.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jeden błąd w trzech językach', t: 'Ten sam kłopot nazywa się inaczej na każdym piętrze. Program wypisuje, co widzi każda warstwa.\n\n1. **Zajęty adres.** Baza mówi kodem 23505. DAO zamienia go na `TakenException`. Controller odpowiada `409` i zwykłym zdaniem.\n2. **Brak tabeli.** To awaria, a nie wina użytkownika. DAO nie zna tego kodu, więc rzuca ogólne `DataException`. Controller odpowiada `500`, a pełna przyczyna idzie do logu.\n3. **Zły adres.** Service zatrzymuje go sam. DAO niczego się nie dowiaduje, więc w wyniku nie ma linii „baza”.\n\nZwróć uwagę na `cause`. Każdy nowy wyjątek niesie w środku poprzedni. Użytkownik go nie widzi, ale w logu zostaje cała droga aż do kodu bazy.', k: String.raw`import java.sql.*;

static class RuleException extends RuntimeException { RuleException(String m, Throwable c) { super(m, c); } }
static class TakenException extends RuleException { TakenException(Throwable c) { super("adres zajęty", c); } }
static class DataException extends RuntimeException { DataException(String m, Throwable c) { super(m, c); } }

record UserDao(Connection connection) {
    void insert(String email) {
        try (PreparedStatement p = connection.prepareStatement("INSERT INTO uzytkownicy VALUES (?)")) {
            p.setString(1, email);
            p.executeUpdate();
        } catch (SQLException e) {
            System.out.println("  baza: " + e.getSQLState());
            if ("23505".equals(e.getSQLState())) throw new TakenException(e);
            throw new DataException("zapis użytkownika", e);
        }
    }
}

record UserService(UserDao users) {
    void register(String email) {
        if (!email.contains("@")) throw new RuleException("zły adres", null);
        users.insert(email);
    }
}

record UserController(UserService service) {
    String post(String email) {
        try {
            service.register(email);
            return "201 konto założone";
        } catch (TakenException e) {
            return "409 " + e.getMessage();
        } catch (RuleException e) {
            return "400 " + e.getMessage();
        } catch (DataException e) {
            System.out.println("  log: " + e.getMessage() + " <- " + e.getCause().getClass().getSimpleName());
            return "500 spróbuj później";
        }
    }
}

static void prosba(UserController controller, String email) {
    System.out.println("prośba: " + email);
    System.out.println("  odpowiedź: " + controller.post(email));
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:jezyki"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE uzytkownicy (email VARCHAR(50) UNIQUE)");
    UserController controller = new UserController(new UserService(new UserDao(c)));
    prosba(controller, "anna@x.pl");
    prosba(controller, "anna@x.pl");
    prosba(controller, "bez-malpy");
    s.execute("DROP TABLE uzytkownicy");
    s.execute("CREATE TABLE inna (id INT)");
    prosba(controller, "olek@x.pl");
}
// prośba: anna@x.pl
//   odpowiedź: 201 konto założone
// prośba: anna@x.pl
//   baza: 23505
//   odpowiedź: 409 adres zajęty
// prośba: bez-malpy
//   odpowiedź: 400 zły adres
// prośba: olek@x.pl
//   baza: 42S02
//   log: zapis użytkownika <- JdbcSQLSyntaxErrorException
//   odpowiedź: 500 spróbuj później`,
    grafika: { plik: 'ktora-warstwa', svg: ['tabele', { title: 'Która warstwa?', alt: 'Tabela ośmiu kawałków kodu. Odczyt formularza i kod odpowiedzi należą do Controllera. Limit, kolejność kroków i transakcja do Service. Zapytanie, mapowanie wiersza i kod błędu bazy do DAO.', note: 'Przydałoby się też przy imporcie z pliku? To Service.', tables: [{ name: 'Kawałek kodu i jego piętro', cols: ['kawałek kodu', 'warstwa'], rows: [['odczyt pól formularza', 'Controller'], ['kod 409 i treść odpowiedzi', 'Controller'], ['najwyżej 5 zamówień dziennie', 'Service'], ['najpierw zapas, potem zamówienie', 'Service'], ['commit() i rollback()', 'Service'], ['SELECT i INSERT', 'DAO'], ['wiersz zamieniony na obiekt', 'DAO'], ['kod 23505 na TakenException', 'DAO']], cell: { '0,1': 'net', '1,1': 'net', '2,1': 'ok', '3,1': 'ok', '4,1': 'ok', '5,1': 'host', '6,1': 'host', '7,1': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: sklep z dwoma wejściami', t: 'Zamówienie dotyka dwóch tabel: zapasu i zamówień. Składa je strona oraz plik z hurtowni.\n\n1. **Dwa DAO** znają po jednej tabeli i nic nie wiedzą o sobie.\n2. **`OrderService`** pilnuje kolejności i transakcji. Najpierw zdejmuje towar, potem zapisuje zamówienie. Gdy drugi krok się nie uda, pierwszy też znika.\n3. **Oczekiwana odmowa to wynik, a nie wyjątek.** Brak towaru zdarza się codziennie, więc metoda oddaje rekord `Result` z powodem. Awaria nadal leci jako wyjątek.\n4. **Strona i plik** dostają ten sam `Result` i każde mówi po swojemu: strona kodem, plik raportem.\n5. **Warunek `sztuk >= ?` jest w `UPDATE`.** DAO nie decyduje, co to znaczy. Oddaje tylko `true` albo `false`, a Service nazywa to brakiem towaru.\n\nOstatnia linia sprawdza, czy zapas i zamówienia nadal do siebie pasują.', k: String.raw`import java.sql.*;

static class DataException extends RuntimeException { DataException(Throwable c) { super("awaria bazy", c); } }

record StockDao(Connection c) {
    boolean take(String product, int quantity) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("UPDATE zapas SET sztuk = sztuk - ? WHERE produkt = ? AND sztuk >= ?")) {
            p.setInt(1, quantity);
            p.setString(2, product);
            p.setInt(3, quantity);
            return p.executeUpdate() == 1;
        }
    }
}

record OrderDao(Connection c) {
    int insert(String product, int quantity) throws SQLException {
        String sql = "INSERT INTO zamowienia (produkt, sztuk) VALUES (?, ?)";
        try (PreparedStatement p = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            p.setString(1, product);
            p.setInt(2, quantity);
            p.executeUpdate();
            try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); return keys.getInt(1); }
        }
    }
}

record Result(int orderId, String refusal) {
    static Result ok(int id) { return new Result(id, null); }
    static Result no(String why) { return new Result(0, why); }
    boolean isOk() { return refusal == null; }
}

record OrderService(Connection c, StockDao stock, OrderDao orders) {
    Result order(String product, int quantity) {
        if (product.isBlank()) return Result.no("podaj produkt");
        if (quantity < 1) return Result.no("zła ilość");
        try {
            c.setAutoCommit(false);
            try {
                if (!stock.take(product, quantity)) {
                    c.rollback();
                    return Result.no("brak towaru");
                }
                int id = orders.insert(product, quantity);
                c.commit();
                return Result.ok(id);
            } catch (SQLException | RuntimeException e) {
                c.rollback();
                throw e;
            } finally {
                c.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new DataException(e);
        }
    }
}

record WebController(OrderService service) {
    String post(String product, String quantity) {
        try {
            Result r = service.order(product, Integer.parseInt(quantity));
            return r.isOk() ? "201 zamówienie " + r.orderId() : "422 " + r.refusal();
        } catch (NumberFormatException e) {
            return "400 ilość nie jest liczbą";              // to sprawa formularza
        } catch (DataException e) {
            return "500 spróbuj później";
        }
    }
}

record FileImport(OrderService service) {
    String run(List<String> lines) {
        int done = 0;
        List<String> refused = new ArrayList<>();
        for (int i = 0; i < lines.size(); i++) {
            String[] parts = lines.get(i).split(";");
            Result r = service.order(parts[0], Integer.parseInt(parts[1]));
            if (r.isOk()) done++; else refused.add("linia " + (i + 1) + ": " + r.refusal());
        }
        return "przyjęte " + done + ", odrzucone " + refused;
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:sklep"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zapas (produkt VARCHAR(20) PRIMARY KEY, sztuk INT)");
    s.execute("CREATE TABLE zamowienia (id INT AUTO_INCREMENT PRIMARY KEY, produkt VARCHAR(20), sztuk INT CHECK (sztuk <= 50))");
    s.execute("INSERT INTO zapas VALUES ('kubek', 10), ('talerz', 100)");
    OrderService service = new OrderService(c, new StockDao(c), new OrderDao(c));
    WebController web = new WebController(service);

    System.out.println(web.post("kubek", "3"));
    System.out.println(web.post("kubek", "dwa"));
    System.out.println(web.post("kubek", "8"));
    System.out.println(web.post("talerz", "60"));            // zapas wystarczy, ale zapis się nie uda
    System.out.println(new FileImport(service).run(List.of("talerz;5", "kubek;0", "lampa;1", "kubek;7")));

    try (ResultSet r = s.executeQuery("SELECT (SELECT SUM(sztuk) FROM zapas), (SELECT SUM(sztuk) FROM zamowienia)")) {
        r.next();
        System.out.println("zapas " + r.getInt(1) + " + zamówione " + r.getInt(2) + " = " + (r.getInt(1) + r.getInt(2)));
    }
}
// 201 zamówienie 1
// 400 ilość nie jest liczbą
// 422 brak towaru
// 500 spróbuj później
// przyjęte 2, odrzucone [linia 2: zła ilość, linia 3: brak towaru]
// zapas 95 + zamówione 15 = 110` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Import przyjmuje dane, które strona odrzuca.** Zasada jest w Controllerze, a powinna być w Service.\n- **Użytkownik widzi nazwy tabel.** Treść `SQLException` trafiła do odpowiedzi.\n- **Zajęty adres daje 500.** DAO nie rozpoznaje kodu 23505 albo Controller nie ma na to osobnej gałęzi.\n- **Zawsze wychodzi 400, nigdy 409.** Controller łapie tylko `RuleException`, a `TakenException` po niej dziedziczy, więc wpada do tej samej gałęzi. Dodaj dla niej osobny `catch` i postaw go wyżej.\n- **W logu jest „awaria” bez powodu.** Nowy wyjątek nie dostał przyczyny.\n- **Towar zniknął, a zamówienia nie ma.** Dwa DAO zapisały osobno, bo Service nie objął ich transakcją.\n- **Zmiana bazy wymaga poprawek w Controllerze.** Jakaś warstwa przepuszcza klasy z `java.sql`.' },
];
