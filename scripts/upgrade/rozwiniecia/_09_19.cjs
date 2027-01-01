// 09/19 DTO: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Klient prosi o swój profil, a dostaje w odpowiedzi także skrót hasła. Tak kończy się wysyłanie obiektu z bazy prosto w świat. W tej lekcji zrobisz osobne, małe obiekty na to, co przychodzi, i na to, co wychodzi.\n\nPo tej lekcji będziesz umieć:\n\n- zdecydować, które pole trafia do żądania, a które do odpowiedzi,\n- oddać wszystkie błędy formularza naraz,\n- obsłużyć zmianę tylko jednego pola,\n- zmieniać program w środku bez psucia cudzych aplikacji.' },
    2: { t: 'DTO to prosty obiekt do przewiezienia danych. Ma pola i nic nie decyduje. Skrót pochodzi od Data Transfer Object.\n\n- Żądanie: to, co przysłał klient, np. `CreateUserRequest`.\n- Odpowiedź: to, co wolno mu zobaczyć, np. `UserResponse`.\n\nW Javie najlepiej zapisać je jako `record`. Po utworzeniu nikt ich nie zmieni, a pola widać w jednej linijce. Jeden obiekt z bazy może mieć kilka odpowiedzi: krótką na listę, pełną na stronę szczegółów i osobną dla administratora.' },
    3: { t: 'Lekarz ma w szafie pełną kartotekę pacjenta. Na drzwiach wisi tylko kartka: „10:30, pokój 4”. Nikt nie wynosi na korytarz całej kartoteki z zaklejonymi fragmentami, bo zaklejka może odpaść. Pisze się nową, krótką kartkę. Kartka to DTO, a kartoteka to obiekt z bazy. Inna kartka idzie do apteki, a jeszcze inna do księgowości: jedna kartoteka, kilka kartek.' },
    4: { t: 'Porównaj, które pole gdzie występuje. Hasło jest tylko na wejściu, jego skrót tylko w środku, a w odpowiedzi nie ma żadnego z nich:' },
    5: { t: 'Każdy krok zamienia jeden obiekt w następny. Jawne hasło żyje krótko: przychodzi w żądaniu, zamienia się w skrót i dalej już nie idzie. Baza nadaje numer dopiero przy zapisie, dlatego odpowiedź powstaje na samym końcu. Nazwy pól nie muszą być takie same, tu `name` staje się `displayName`:' },
    6: { t: 'Człowiek chce poprawić formularz za jednym razem. Wyjątek przy pierwszym błędzie kazałby mu wysyłać go pięć razy. Zbierz błędy do mapy pole → komunikat, wtedy strona pokaże każdy przy właściwym polu. Cena jest typu `Integer`, bo tylko wtedy widać różnicę między brakiem a zerem:' },
    7: { t: 'Na brzegach są DTO, a w środku obiekty z zasadami. Kształt danych sprawdzasz na wejściu, a zasady firmy dopiero w środku, bo potrzebują np. stanu konta. Ta sama usługa może wtedy obsłużyć stronę, aplikację w telefonie i import z pliku:' },
    8: { t: 'Klient przysyła samą nową cenę. Umowa: `null` znaczy „nie ruszaj”. Kłopot zaczyna się, gdy ktoś chce opis skasować. Wtedy potrzebujesz trzech stanów: brak pola, pole z `null` i pole z wartością.\n\nNajprostsze wyjście to osobne pole, np. `clearDescription`. Można też sprawdzić, czy klucz w ogóle był w JSON. Zapisz tę umowę w opisie API, bo z samej klasy jej nie widać.' },
    9: { t: '- Kontrolery Spring: `@RequestBody` i to, co zwraca metoda.\n- Klient cudzego API: ich JSON w Twoim małym rekordzie.\n- Wiadomości w kolejce.\n- Lista na stronie złożona z kilku tabel.\n- Wysłanie wielu wpisów naraz: odpowiedź podaje, co się udało, a przy złych numer i powód.' },
    10: { t: '- Nowe pole w obiekcie z bazy samo pojawi się w API.\n- Pole `role` w żądaniu: ktoś wpisze sobie `ADMIN`.\n- Hasło w `toString()` rekordu trafia do logów.\n- Zmiana nazwy pola w odpowiedzi psuje czyjąś aplikację.\n- Kopiowanie wszystkich pól „automatem” kopiuje też tajne.\n- Suma albo numer klienta wzięte z żądania: każdy wpisze tam, co chce.' },
    11: { t: 'Dziś działa, a jutro ktoś doda pole i ono też wyjdzie. Druga metoda jest jeszcze groźniejsza: klient sam wybiera, które pola ustawić. Usuwanie pól po fakcie też zawodzi, bo trzeba o nim pamiętać w każdej metodzie. Ten atak nazywa się mass assignment:' },
    12: { t: 'Klient wysyła i widzi tylko to, co jest w tych dwóch rekordach. Niczego nie trzeba pamiętać ani czyścić, bo tajnego pola po prostu nie ma. Dodanie go do odpowiedzi wymaga świadomej decyzji. Gdy zmieni się tabela, poprawiasz jedną zamianę, a klient niczego nie zauważy:' },
    13: { t: '- Dane przychodzą lub wychodzą na zewnątrz: osobne DTO.\n- Lista i szczegóły: dwie odpowiedzi, krótka i pełna.\n- Klient i administrator: dwie odpowiedzi.\n- Tworzenie i zmiana: zwykle dwa żądania, bo przy zmianie pola bywają opcjonalne.\n- Mały program bez API: DTO może być zbędne.\n- Te same pola w trzech miejscach „na wszelki wypadek”: przesada.' },
    14: { t: 'DTO przewozi dane i niczego nie decyduje. Żądanie ma tylko to, co klient może ustawić, a odpowiedź tylko to, co może zobaczyć. Błędy formularza zbieraj wszystkie naraz. Nie wypuszczaj na zewnątrz obiektu z bazy. Odpowiedź to umowa z cudzym programem: pola dodawaj śmiało, a usuwaj i zmieniaj ostrożnie.' },
  },
  o: {
    13: { C: 'true opis' },
    24: { A: 'Czy log zapisuje się także w bazie', C: 'Czy poziom INFO jest włączony' },
    27: { C: 'Wysyłać całość, ale dwa razy szybciej', D: 'Skrócić nazwy pól w JSON' },
    32: { B: 'Przy każdym wdrożeniu programu' },
    38: { D: 'Sam kod 400 bez treści' },
    45: { D: 'Zwiększyć pulę do 200 połączeń' },
    49: { C: 'Mar 1, 2026 2:30 PM' },
    54: { B: '10, z zapasem na przyszłość' },
    59: { C: 'Połączyć je wspólną klasą bazową' },
    61: { C: 'Baza zablokowała tabelę' },
    63: { A: 'Przejrzeć kod raz na wydanie', D: 'Sprawdzić, że rekord się kompiluje' },
    66: { B: 'Podwójne sprawdzanie każdej pozycji' },
    69: { D: 'Zdjęcie straci jakość' },
    71: { D: 'Nie, ale rozmiar nie ma znaczenia' },
    75: { D: 'Nie, wysłać gotowe zapytanie SQL' },
    76: { A: 'Dwa razy większy ruch', B: 'Zmianę hasła do bazy', C: 'Zerwanie sieci w połowie' },
    79: { D: 'Z nazw testów' },
    84: { B: 'Dopisać do pól parametr boolean' },
    85: { D: 'Jego cały wiersz z bazy, bez zmian' },
    94: { A: 'Przeglądarka nie sprawdza pustych pól', D: 'Wynik sprawdzenia gubi się w sieci' },
    97: { D: 'Ostatni sprawdzony' },
    98: { D: 'Adres e-mail i nowe hasło' },
  },
  w: {
    1: 'To prosty zestaw pól skrojony pod jedno zadanie, np. pod jeden ekran. Zasady płatności siedzą w obiekcie z dziedziny, a SQL w klasie od bazy. DTO tylko jedzie między nimi.',
    2: 'Każde pole żądania może wypełnić klient, także programem zamiast formularza. Rolę ustala serwer, więc nie ma dla niej miejsca. Hasło przy rejestracji jest potrzebne, tylko nie wolno go zapisać wprost.',
    3: 'Nowa metoda, nowy programista i ktoś zapomni o jednej linijce. Czego nie ma w klasie, tego nie wyślesz nawet przez pomyłkę. Java i JSON obsługują null bez problemu, tylko to nie pomaga.',
    4: 'Rekord wypisuje wszystkie pola, także skrót hasła. Nie wie, które są tajne. Tak samo zrobi automat do JSON, dlatego taki obiekt nie powinien wychodzić na zewnątrz ani do logów.',
    5: 'Odpowiedź ma jedno pole, więc skrót nie ma jak się w niej znaleźć. Przepisałeś tylko numer. Nowe pole w User niczego tu nie zmieni, dopóki sam go nie dodasz.',
    6: 'null w żądaniu znaczy „nie zmieniaj”, więc zostaje stara cena 20. Typ Integer jest tu konieczny: przy int brak ceny wyglądałby jak zero i produkt stałby się darmowy.',
    7: 'Java próbuje zamienić Integer na int, a dla null nie ma żadnej liczby. Kod się kompiluje, więc błąd wychodzi dopiero w działaniu. Pole, którego może nie być, czytaj po sprawdzeniu.',
    8: 'Rekord trzyma tę samą listę, a nie jej kopię, więc zmiana z zewnątrz jest w nim widoczna. Pole jest final, ale zawartość listy już nie. Dodaj List.copyOf() w konstruktorze.',
    9: 'Skrócony konstruktor podmienił listę na kopię, zanim trafiła do pola. Późniejsze dodanie „b” zmienia tylko oryginał. Kopii nikt już nie zmieni, także przez order.items().',
    10: 'List.copyOf() nie przyjmuje pustych elementów, choć ArrayList je przyjmuje. Klient może przysłać [null], więc sprawdź to wcześniej i oddaj zrozumiały błąd 400 zamiast 500.',
    11: 'Oba warunki sprawdzamy niezależnie, bez else i bez return po pierwszym. Widać więc dwa błędy naraz i użytkownik poprawi wszystko za jednym razem.',
    12: 'charAt(0) daje pierwszą literę, a substring od znaku @ całą domenę. Właściciel rozpozna swój adres, a obcy go nie pozna. Przy jednoliterowym adresie takie ukrycie nic jednak nie da.',
    13: 'Klucz jest, tylko jego wartość to null, a println wypisuje null jako tekst. Tak odróżnisz „skasuj opis” od „opisu nie przysłano”. Samo get() w obu przypadkach odda null.',
    14: '2 × 20 + 1 × 25 = 65. Wynik 50 wyszedłby po pominięciu ilości w drugiej pozycji. Suma w odpowiedzi jest gotowa, więc klient nie musi jej liczyć ani zgadywać zaokrągleń.',
    15: 'Własne toString() zastępuje to, które rekord dostaje sam, i chroni logi. Bez niego hasło trafiłoby do pliku, który czyta wiele osób. JSON tej metody nie używa, więc to osobna sprawa.',
    16: 'Rekordu się nie zmienia. withPrice() oddało nowy z ceną 15, a stary został z ceną 20. Dzięki temu możesz porównać stan przed zmianą i po niej.',
    17: 'Zapytanie i odpowiedź proszą tylko o nazwę, więc koszt nie opuszcza bazy. To lepsze niż pobranie wszystkiego i pominięcie pola: mniej danych jedzie i nie ma czego zgubić.',
    18: 'Pierwszy zapis się uda, a drugi zderza się z UNIQUE i dostaje kod 23505. Klient powinien zobaczyć 409 z jasnym zdaniem. 500 mówiłoby, że zepsuł się serwer.',
    19: 'Automat do JSON bierze wszystkie pola, a nowego nikt nie oznaczył jako tajne. Dane wyszły, choć nikt nie podjął decyzji. Z UserResponse trzeba by je dopisać świadomie.',
    20: 'To atak zwany mass assignment: automat wpisuje do obiektu wszystko, co przyszło w JSON. Baza widzi poprawną wartość i ją przyjmie. Osobne żądanie bez pola role zamyka tę drogę.',
    21: 'save() z istniejącym id bywa zmianą starego wiersza, więc „tworzenie” mogłoby nadpisać cudze konto. Numer nadaje serwer. Przy zmianie bierz go z adresu URL i sprawdź prawa.',
    22: 'Złodziej zgaduje hasła u siebie, liczy skróty i porównuje, bez żadnego limitu prób. Słabe hasło znajdzie się szybko. Skrót nie ma więc po co opuszczać serwera, nawet dla zalogowanych.',
    23: 'Dla jednego logowania 100 ms nie przeszkadza, a złodziejowi miliard prób zajmie lata. SHA-256 i MD5 są szybkie, więc pomagają właśnie jemu. Base64 to tylko zapis, każdy go odwróci.',
    24: 'Rekord domyślnie wypisze wszystkie pola, więc hasło trafi do logu otwartym tekstem. Logi czyta wiele osób i systemów, a leżą miesiącami. Nadpisz toString() albo loguj sam e-mail.',
    25: 'Dane po przyjęciu nie powinny się zmieniać, a rekord tego pilnuje. Sprawdzanie musisz dopisać sam albo adnotacjami. Zwykłe klasy też zamienisz na JSON, tylko jest więcej pisania.',
    26: 'Zamiana z innego obiektu albo ukrycie hasła to nadal przewożenie danych. Nie dawaj mu decyzji, np. czy należy się rabat, ani SQL. To zadania obiektu z dziedziny i klasy od bazy.',
    27: 'Lista pokazuje nazwę i cenę, więc reszta jedzie na próżno. Opis i zdjęcie dociągniesz po kliknięciu. Krótsze nazwy pól oszczędzą kilka bajtów, a zdjęcia to megabajty.',
    28: 'Przy jednym łatwo zapomnieć o wyzerowaniu kosztu i klient zobaczy marżę. Ukrywanie w przeglądarce niczego nie ukrywa. Dwa rekordy sprawdza kompilator: czego nie ma w typie, tego nie wyślesz.',
    29: 'Cokolwiek wysłałeś, klient ma: wystarczy otworzyć kartę „Sieć” w narzędziach przeglądarki. HTTPS chroni przed podsłuchem po drodze, a nie przed odbiorcą. Decyzja zapada na serwerze.',
    30: 'Odpowiedź to umowa, a cudzy kod szuka pola po nazwie i dostanie pustkę. Dodaj nowe pole, zostaw stare na jakiś czas i zapowiedz zmianę. Baza niczego nie odczuje.',
    31: 'Porządny klient pomija pola, których nie zna. Usunięcie, zmiana nazwy i zmiana typu psują jego kod, bo szuka czegoś, czego już nie ma albo co wygląda inaczej.',
    32: 'Dwie wersje trzeba utrzymywać i poprawiać równolegle, więc nie twórz ich bez powodu. Nowe, opcjonalne pole nikomu nie szkodzi. Oba kształty zrób z tego samego obiektu w środku.',
    33: 'Zmienisz nazwę w środku i poprawisz jedną linijkę, a klient niczego nie zauważy. Gdyby zamiana była w każdym kontrolerze, któryś by został ze starą nazwą.',
    34: 'PATCH zmienia tylko to, co przysłano, więc brak nazwy znaczy „nie ruszaj”. PUT zastępuje całość i tam pominięte pole mogłoby zniknąć. Stąd bierze się większość pomyłek.',
    35: 'null jest już zajęty przez „nie zmieniaj”, więc nie może jednocześnie znaczyć „skasuj”. Rozwiązania: osobne pole clearDescription, pusty napis albo sprawdzanie, czy klucz był w JSON.',
    36: 'int nie może być pusty, więc typowy automat wpisze 0. Nie odróżnisz wtedy braku od ceny zero. Użyj Integer i sprawdź null, a klient dostanie „podaj cenę”.',
    37: 'Pięć błędów pokazanych po kolei to pięć wysłań i zniechęcony klient. Serwer nie przyspieszy, wręcz sprawdzi trochę więcej. Wyjątki są w porządku, tylko niosą zwykle jeden błąd.',
    38: 'Strona znajdzie pole po nazwie i pokaże komunikat tuż obok. Z jednego napisu musiałaby zgadywać, czego dotyczy. Sam kod mówi tylko, że coś jest nie tak.',
    39: '400 mówi: popraw żądanie. 500 znaczy „nasza wina” i budzi dyżurnego. 200 oszukałoby programy, które patrzą na kod, a nie na treść. Wybierz 400 albo 422 i trzymaj się jednego.',
    40: 'Dane mają dobry kształt, ale kłócą się ze stanem serwera. To właśnie Conflict. 404 znaczyłoby, że czegoś nie znaleziono, a tu przeciwnie: znaleziono o jeden adres za dużo.',
    41: 'Wystarczy wpisywać cudze adresy i czytać odpowiedzi. W sklepie to zwykle akceptowane. W serwisie medycznym samo posiadanie konta coś mówi, więc lepiej w obu przypadkach napisać „sprawdź pocztę”.',
    42: 'Przy błędzie klient dostaje 400, a metoda się nie wykona, więc w środku masz już poprawny kształt. Bez @Valid adnotacje na polach są zwykle tylko ozdobą i nikt ich nie sprawdza.',
    43: 'Kształt danych sprawdzasz na wejściu, bo widać go w samym żądaniu. Zasady firmy potrzebują stanu konta, więc siedzą w środku. Przeglądarka nie jest zaporą, da się ją ominąć.',
    44: 'Jedno zapytanie z JOIN i jeden płaski rekord, a klient nie musi pytać drugi raz. Tabele mówią, jak dane są zapisane, a odpowiedź, jak mają być pokazane.',
    45: 'To znowu N+1: jedno pytanie o zamówienia i dwieście o klientów. Mapa numer → nazwa z jednego zapytania wystarczy na całą listę. Więcej połączeń tylko mocniej obciąży bazę.',
    46: 'Klient poprawi jeden wpis zamiast wysyłać pięćdziesiąt. Przemilczenie błędu jest najgorsze, bo nikt nie wie, że kogoś brakuje. Można też umówić się na „wszystko albo nic”.',
    47: '„Zły adres” na liście pięciuset osób nic nie mówi, a „pozycja 37: zły adres” już tak. Adres bywa pusty albo powtórzony, więc sam nie wystarczy do odnalezienia wpisu.',
    48: 'Pytanie było poprawne, tylko wynik jest pusty. Strona przejdzie pętlą i nic nie pokaże. null zepsułby pętlę, a 404 sugerowałoby zły adres.',
    49: 'ISO 8601 rozumie każdy język programowania, a litera Z mówi, że to czas UTC. 01/03 to w USA trzeci stycznia. Ładny zapis dla człowieka zrobi dopiero strona.',
    50: 'JavaScript liczy na double, tak jak Java. Sam JSON zapisze kropkę bez problemu. Licz na serwerze i wysyłaj gotowe sumy, grosze jako liczbę całkowitą albo kwotę jako tekst.',
    51: 'JavaScript trzyma zwykłe liczby jako double i powyżej 2^53 nie rozróżnia sąsiednich. Numer zmieni się w cudzy, bez żadnego błędu. Bardzo duże numery wysyłaj jako tekst.',
    52: 'Numery przesuną się po dopisaniu nowej stałej w środku, a nazwy zostaną. Kto czyta odpowiedź, od razu wie, o co chodzi. Bezpieczniejsza liczba nie jest, bo znaczenie i tak zna każdy klient.',
    53: 'Jego switch albo enum zna tylko stare wartości. Zapowiedz zmianę, bo dla innych to nie jest zwykłe dodanie pola. A jako klient zawsze miej gałąź „nieznany status”.',
    54: 'Mniej pól to mniej rzeczy, które mogą się zepsuć, gdy tamci coś zmienią. Pola na zapas nikt nie sprawdza. W Jacksonie włącz pomijanie nieznanych, żeby nadmiar nie rzucał wyjątku.',
    55: 'Reszta programu zna tylko Twój własny obiekt, a obcy kształt zostaje na granicy. Bez tego ich nazwa pola byłaby w dziesiątkach klas. Baza w ogóle nie bierze w tym udziału.',
    56: 'Nikt nie napisał „skopiuj skrót hasła”, a on i tak trafi do odpowiedzi. Cicha zgodność nazw potrafi też zgubić pole po zmianie. MapStruct przynajmniej ostrzega przy kompilacji.',
    57: 'Powstaje zwykła klasa Javy, którą można przeczytać, i działa szybko. Brakujące pola zgłasza kompilator. Dla kilku klas wystarczy metoda napisana ręcznie.',
    58: 'Dziś są takie same, a po dodaniu pola się rozejdą, i wtedy osobna klasa ochroni klienta. Java tego nie wymaga. W małym programie bez API możesz jej nie robić.',
    59: 'Każde pole dopisujesz wtedy pięć razy, a przy piątym ktoś się pomyli. Zwykle wystarczą: żądanie, obiekt i odpowiedź. Klasa bazowa tylko zwiąże ze sobą rzeczy, które miały być osobno.',
    60: 'Przy tworzeniu nazwa jest wymagana, a przy zmianie może jej nie być. Wspólna klasa musiałaby pozwolić na brak zawsze i zasady się rozmyją. Dwa krótkie rekordy mówią to wprost.',
    61: 'Encja ma listę, którą Hibernate chciał dociągnąć dopiero przy użyciu, a sesja już się skończyła. DTO składasz, póki ona działa, więc potem nic nie trzeba dociągać.',
    62: 'Autor wypisuje książki, książka autora i tak bez końca, aż skończy się stos. DTO z samym tytułem i nazwiskiem przerywa koło. Klucz obcy w bazie nie ma tu nic do rzeczy.',
    63: 'Test z listą pól padnie, gdy ktoś coś doda, i zmusi go do świadomej decyzji. Kod 200 przyjdzie także z tajnym polem. Rekord z wyciekiem też się kompiluje.',
    64: 'Test widzi nieznane, ale niewinne słowo albo wcale go nie sprawdza, a tajne dane siedzą w tekście. Sprawdź też treść: wstaw rozpoznawalny skrót i szukaj go w całej odpowiedzi.',
    65: 'Inaczej „kubek” i „kubek ” będą dwoma produktami, a UNIQUE tego nie zauważy. Przycinanie przy wyświetlaniu ukryje kłopot, ale szukanie i porównywanie dalej będą zawodzić.',
    66: 'Jedno takie żądanie potrafi zająć całą pamięć, a wystarczy do niego jeden program. Sprawdź rozmiar, zanim zaczniesz pracę. Ogranicz też wielkość całej treści żądania.',
    67: 'Każdy może wysłać total: 1, bo żądanie przygotowuje klient, a nie Twoja strona. Dodatnia kwota nie znaczy prawdziwa. Ceny i sumy ustala serwer na podstawie bazy.',
    68: 'Wystarczy zmienić 7 na 8 i widać zamówienia sąsiada. Kim jest klient, wiesz z sesji lub tokenu. Treści żądania w tej sprawie nie ufaj, choćby pole wyglądało na ukryte.',
    69: 'Trzy bajty zamieniają się w cztery znaki, więc 3 MB robi się 4 MB. Jakość zostaje ta sama. Dla plików lepsze jest multipart albo wysyłka prosto do magazynu plików.',
    70: 'Nazwa z kropkami może wyjść poza katalog i nadpisać program. Zmiana na małe litery niczego nie zatrzyma. Starą nazwę pokaż najwyżej jako opis.',
    71: 'Nazwę i typ podaje klient, więc może skłamać. PNG zaczyna się bajtami 89 50 4E 47. Rozmiar też sprawdzaj, bo prawdziwy, ale ogromny obrazek zatka serwer.',
    72: 'Do tablicy nie da się dopisać informacji o stronach, a zamiana jej na obiekt psuje każdego klienta. Obiekt zostawia miejsce na przyszłość i kosztuje kilka znaków.',
    73: 'Komunikat możesz poprawić lub przetłumaczyć, a kod zostaje ten sam. Kod HTTP jest zbyt ogólny: 409 nie mówi, czy zajęty jest e-mail, czy login.',
    74: 'Ślad zdradza biblioteki, tabele i ścieżki, czyli podpowiada atakującemu. Klient i tak nic z nim nie zrobi. Po numerze znajdziesz całość w logu.',
    75: 'Odbiorcy mogą być innymi programami, wdrażanymi osobno. Zmiana klasy w środku nie powinna ich psuć. Mały komunikat, np. numer zamówienia i status, łatwo opisać i utrzymać.',
    76: 'Przez chwilę działają obie wersje: jedna wysyła pole, którego druga jeszcze nie zna, albo odwrotnie. Nowe pola niech będą opcjonalne, a nieznane pomijane.',
    77: 'Optional jest pomyślany jako wynik metody. W polach komplikuje JSON i nadal samo może być null, więc sprawdzasz dwa razy. Zwykły String z umową „null = brak” wystarczy.',
    78: 'Pominięcie pola i null bywają różnie rozumiane: jeden klient pokaże pustkę, inny słowo „null”. Wybierz jeden sposób i trzymaj się go we wszystkich odpowiedziach.',
    79: 'Narzędzie czyta nazwy i typy pól, więc osobne DTO dają czysty opis. Encja wpisałaby tam też pola wewnętrzne. Zmiana rekordu od razu zmienia dokumentację.',
    80: 'Test spełnił zadanie: zatrzymał Cię na chwilę. Usunięte pole zepsuje cudzą aplikację, nowe zwykle nie. Dopiero po tej decyzji popraw kod albo listę.',
    81: 'Odpowiedź może mieć pole, którego nie ma w żadnej tabeli. Liczenie w przeglądarce wymagałoby wysłania tam kosztu. Kwota zapisana ręcznie zestarzeje się przy pierwszej zmianie ceny.',
    82: 'Inaczej kształt strony decyduje o tabelach, a zasady z obiektu ktoś ominie. Zmiana formularza ruszałaby wtedy SQL. W prostym programie bywa to świadomym skrótem.',
    83: 'DTO ma być skrojone pod jedno zadanie, a tu każde dostaje pola na siłę. Dodane do bazy tajne pole wyszłoby wszędzie naraz. Trzy powtórzone pola są tańsze niż przypadkowy wyciek.',
    84: 'Jeden rosnący rekord wróci do punktu wyjścia: wszyscy widzą wszystko. Pytaj, kto patrzy i co mu wolno. Dwa ekrany z tymi samymi potrzebami mogą dalej dzielić jeden rekord.',
    85: 'Osobny rekord ExportResponse jasno pokazuje, co wychodzi. Surowy wiersz miałby skrót hasła i notatki pracowników. Zakres ustal z osobą od ochrony danych.',
    86: 'Skrót każdego hasła ma tę samą długość, więc po haszowaniu nie dowiesz się, że było krótkie. Encja i baza widzą już tylko skrót. Sprawdzić może tylko ten, kto widzi oryginał.',
    87: 'Dwa długie hasła różniące się dopiero na końcu mogłyby wtedy pasować do jednego konta. Milion znaków obciążyłby też serwer. Podaj limit wprost w komunikacie.',
    88: 'Dodaj dwa przykłady: wyciek skrótu hasła i pole role w żądaniu. Dzięki DTO zmienisz tabelę, a klient tego nie zauważy. „Bo tak robią wszyscy” to nie odpowiedź.',
    89: 'Warstwa ma rozwiązywać kłopot, a tu nie ma granicy, której trzeba pilnować. Przy pierwszym API i tak ją dodasz. Hasło w encji to za to mocny powód, żeby DTO było.',
    90: 'Przy trzech String kompilator nie zauważy zamiany, a konto powstanie z imieniem w miejscu adresu. Rekord nazywa pola i łatwo dodać czwarte bez zmiany każdego wywołania.',
    91: 'Klient od razu zna numer i to, co serwer uzupełnił, np. datę. 201 mówi „utworzono”, a adres nowego obiektu idzie w nagłówku Location. Drugie pytanie nie jest potrzebne.',
    92: 'Klient mógłby cofnąć datę zamówienia, żeby złapać starą promocję. Zegar na jego komputerze może też po prostu źle chodzić. Data podana jako tekst niczego tu nie naprawia.',
    93: 'JSON też dostanie zagnieżdżone "address": {…}, a sprawdzanie adresu użyjesz ponownie, np. przy zmianie danych. Przy dwunastu osobnych parametrach łatwo pomylić ulicę z miastem.',
    94: 'Formularz to tylko jeden ze sposobów wysłania żądania. W przeglądarce sprawdzasz dla wygody, bo odpowiedź jest od razu. Na serwerze dla bezpieczeństwa, bo tego nikt nie ominie.',
    95: 'Encja może chcieć coś dociągnąć, gdy połączenia już nie ma, albo ktoś ją zmieni w pamięci. DTO to gotowe, zamknięte dane. O usuwaniu starych wpisów nadal musisz pamiętać.',
    96: 'Danych, których nie zbierasz, nie da się wykraść. Wymaga tego też RODO: zbieraj tylko to, co potrzebne do celu. Dopiero gdy odpowiedź brzmi „tak”, myśl o typie i miejscu.',
    97: 'else if wybiera pierwszy sensowny. „Za krótkie” przy pustym polu tylko przeszkadza, bo to ten sam kłopot powiedziany drugi raz. Różne pola nadal pokazuj wszystkie naraz.',
    98: 'Obecne hasło chroni, gdy ktoś siądzie do otwartego komputera. Kim jest klient, wiesz z sesji, więc numer ani adres nie są potrzebne. Podany w żądaniu pozwoliłby zmienić cudze hasło.',
    99: 'Literówka "naem" wyjdzie dopiero u klienta, a opis API pokaże tylko „jakiś obiekt”. Rekord też jest krótki. Map przydaje się tam, gdzie nazw pól naprawdę nie znasz z góry.',
    100: 'Czego klient nie może ustawić ani zobaczyć, tego nie ma w klasie. Jedna klasa do wszystkiego prowadzi do wycieku, a ukrywanie w CSS nie ukrywa niczego.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pole, które wyszło samo', t: 'Biblioteki takie jak Jackson zamieniają obiekt na JSON, biorąc wszystkie jego pola. Metoda `json` poniżej robi to samo w kilku linijkach, więc zobaczysz cały mechanizm.\n\n1. **Wersja pierwsza.** Obiekt z bazy ma numer i imię. Wysyłamy go wprost i wszystko wygląda dobrze.\n2. **Wersja druga, miesiąc później.** Ktoś dodał skrót hasła. Metody wysyłającej nikt nie ruszał, a skrót jest już w odpowiedzi.\n3. **Odpowiedź jako DTO.** Te same dane, ale wychodzą tylko dwa pola. Nowe pole w środku niczego tu nie zmienia.\n4. **W drugą stronę jest tak samo.** Program wypełnia obiekt tym, co przysłał klient. Kto dopisze `"rola": "ADMIN"`, ten ją dostanie. Żądanie bez tego pola nie ma dokąd wpisać roli.\n\nPrzesłane pole, którego DTO nie zna, jest tu po prostu pomijane. To wystarcza, żeby atak się nie udał.', k: String.raw`record UserV1(long id, String name) { }
record UserV2(long id, String name, String passwordHash) { }
record UserResponse(long id, String name) { }

static String json(Record dane) throws Exception {
    List<String> pola = new ArrayList<>();
    for (var pole : dane.getClass().getRecordComponents()) {          // wszystkie, bez pytania
        var metoda = pole.getAccessor();
        metoda.setAccessible(true);
        Object wartosc = metoda.invoke(dane);
        pola.add('"' + pole.getName() + "\": " + (wartosc instanceof Number ? wartosc : "\"" + wartosc + '"'));
    }
    return "{" + String.join(", ", pola) + "}";
}

static class Account { String name; String role = "USER"; }
static class CreateAccountRequest { String name; }

static <T> T wypelnij(T cel, Map<String, String> przyslane) throws Exception {
    for (var pole : cel.getClass().getDeclaredFields()) {
        if (!przyslane.containsKey(pole.getName())) continue;
        pole.setAccessible(true);
        pole.set(cel, przyslane.get(pole.getName()));
    }
    return cel;
}

System.out.println("styczeń: " + json(new UserV1(7, "Anna")));
UserV2 anna = new UserV2(7, "Anna", "$2a$10$Xk...");
System.out.println("luty:    " + json(anna));
System.out.println("z DTO:   " + json(new UserResponse(anna.id(), anna.name())));

Map<String, String> przyslane = Map.of("name", "Olek", "role", "ADMIN");
Account wprost = wypelnij(new Account(), przyslane);
System.out.println("wprost: " + wprost.name + ", " + wprost.role);

CreateAccountRequest zadanie = wypelnij(new CreateAccountRequest(), przyslane);
Account przezDto = new Account();
przezDto.name = zadanie.name;
System.out.println("przez DTO: " + przezDto.name + ", " + przezDto.role);
// styczeń: {"id": 7, "name": "Anna"}
// luty:    {"id": 7, "name": "Anna", "passwordHash": "$2a$10$Xk..."}
// z DTO:   {"id": 7, "name": "Anna"}
// wprost: Olek, ADMIN
// przez DTO: Olek, USER`,
    grafika: { plik: 'zmiana-umowy', svg: ['tabele', { title: 'Co wolno zmienić w odpowiedzi', alt: 'Tabela zmian w API. Nowe pole w odpowiedzi i nowe nieobowiązkowe pole w żądaniu są zwykle bezpieczne. Usunięcie, zmiana nazwy, zmiana typu i nowe obowiązkowe pole psują działające programy klientów.', note: 'Zmiany w środku programu nie powinny w ogóle dotrzeć do tej tabeli.', tables: [{ name: 'Zmiana i jej skutek', cols: ['zmiana', 'stary klient', 'co zrobić'], rows: [['nowe pole w odpowiedzi', 'zwykle działa', 'dodaj'], ['nowe pole opcjonalne w żądaniu', 'działa', 'dodaj'], ['nowe pole wymagane w żądaniu', 'dostaje błąd', 'daj wartość domyślną'], ['zmiana nazwy pola', 'widzi brak', 'dodaj nowe obok starego'], ['liczba staje się napisem', 'nie odczyta', 'nowe pole albo wersja'], ['usunięcie pola', 'widzi brak', 'uprzedź i poczekaj']], cell: { '0,1': 'ok', '1,1': 'ok', '2,1': 'no', '3,1': 'no', '4,1': 'no', '5,1': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: katalog produktów', t: 'Program przyjmuje kilka żądań naraz, zmienia jeden produkt i buduje dwie różne odpowiedzi.\n\n1. **Wiele żądań.** Jeden zły wpis nie przerywa reszty. `BulkResponse` mówi, co powstało, a przy złych podaje numer i wszystkie powody. Numer jest potrzebny, bo zły wpis nie dostał `id`.\n2. **Zmiana jednego pola.** `null` znaczy „nie ruszaj”, a `clearDescription` kasuje opis. Bez tego drugiego pola opisu nie dałoby się usunąć.\n3. **Sprzeczne żądanie** podaje nowy opis i każe go skasować. Lepiej odmówić niż zgadywać.\n4. **Dwie odpowiedzi** z jednego produktu: klient nie widzi kosztu, a pracownik widzi.\n5. **Płaska odpowiedź z dwóch obiektów**: `OfferResponse` łączy produkt i dostawcę, żeby strona nie musiała pytać dwa razy.\n\nWszystkie obiekty są rekordami, więc zmiana produktu tworzy nowy, a stary pozostaje nienaruszony.', k: String.raw`record CreateProductRequest(String name, Integer price) { }
record UpdateProductRequest(String name, Integer price, String description, boolean clearDescription) { }
record Product(long id, String name, int price, int cost, String description) { }
record Supplier(String name, String city) { }

record ProductResponse(long id, String name, int price, String description) {
    static ProductResponse from(Product p) { return new ProductResponse(p.id(), p.name(), p.price(), p.description()); }
}
record ProductAdminResponse(long id, String name, int price, int cost, int margin) {
    static ProductAdminResponse from(Product p) {
        return new ProductAdminResponse(p.id(), p.name(), p.price(), p.cost(), p.price() - p.cost());
    }
}
record OfferResponse(String product, int price, String supplier, String city) { }
record RowError(int position, List<String> reasons) { }
record BulkResponse(List<ProductResponse> created, List<RowError> errors) { }

static List<String> validate(CreateProductRequest r) {
    List<String> errors = new ArrayList<>();
    if (r.name() == null || r.name().isBlank()) errors.add("podaj nazwę");
    if (r.price() == null) errors.add("podaj cenę");
    else if (r.price() <= 0) errors.add("cena musi być większa od zera");
    return errors;
}

static BulkResponse createAll(List<CreateProductRequest> requests, Map<Long, Product> baza) {
    List<ProductResponse> created = new ArrayList<>();
    List<RowError> errors = new ArrayList<>();
    for (int i = 0; i < requests.size(); i++) {
        CreateProductRequest r = requests.get(i);
        List<String> reasons = validate(r);
        if (!reasons.isEmpty()) {
            errors.add(new RowError(i + 1, reasons));
            continue;
        }
        Product p = new Product(baza.size() + 1, r.name().strip(), r.price(), r.price() / 2, null);
        baza.put(p.id(), p);
        created.add(ProductResponse.from(p));
    }
    return new BulkResponse(created, errors);
}

static Product update(Product old, UpdateProductRequest r) {
    if (r.clearDescription() && r.description() != null) throw new IllegalArgumentException("Opis: zmienić czy skasować?");
    return new Product(old.id(),
            r.name() == null ? old.name() : r.name(),
            r.price() == null ? old.price() : r.price(),
            old.cost(),                                       // klient nie ma na to wpływu
            r.clearDescription() ? null : r.description() == null ? old.description() : r.description());
}

Map<Long, Product> baza = new TreeMap<>();
BulkResponse wynik = createAll(List.of(
        new CreateProductRequest(" kubek ", 20),
        new CreateProductRequest("", null),
        new CreateProductRequest("lampa", -5),
        new CreateProductRequest("talerz", 30)), baza);
for (ProductResponse p : wynik.created()) System.out.println("nowy " + p.id() + ": " + p.name());
for (RowError e : wynik.errors()) System.out.println("wpis " + e.position() + ": " + String.join(", ", e.reasons()));

Product kubek = baza.get(1L);
Product zOpisem = update(kubek, new UpdateProductRequest(null, null, "niebieski", false));
Product drozszy = update(zOpisem, new UpdateProductRequest(null, 25, null, false));
Product bezOpisu = update(drozszy, new UpdateProductRequest(null, null, null, true));
System.out.println("opis: " + zOpisem.description() + " -> " + drozszy.description() + " -> " + bezOpisu.description());
System.out.println("cena: " + kubek.price() + " -> " + bezOpisu.price());
try {
    update(kubek, new UpdateProductRequest(null, null, "zielony", true));
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
System.out.println(ProductResponse.from(drozszy));
System.out.println(ProductAdminResponse.from(drozszy));
Supplier dostawca = new Supplier("Ceramika", "Bolesławiec");
System.out.println(new OfferResponse(drozszy.name(), drozszy.price(), dostawca.name(), dostawca.city()));
// nowy 1: kubek
// nowy 2: talerz
// wpis 2: podaj nazwę, podaj cenę
// wpis 3: cena musi być większa od zera
// opis: niebieski -> niebieski -> null
// cena: 20 -> 25
// Opis: zmienić czy skasować?
// ProductResponse[id=1, name=kubek, price=25, description=niebieski]
// ProductAdminResponse[id=1, name=kubek, price=25, cost=10, margin=15]
// OfferResponse[product=kubek, price=25, supplier=Ceramika, city=Bolesławiec]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **W odpowiedzi jest pole, o którym nikt nie mówił.** Na zewnątrz wychodzi obiekt z bazy.\n- **Zwykły użytkownik ma prawa administratora.** Żądanie pozwala ustawić rolę.\n- **Zmiana ceny skasowała opis.** Brak pola potraktowano jak `null` do zapisania.\n- **Opisu nie da się usunąć.** Brakuje sposobu na odróżnienie „nie ruszaj” od „skasuj”.\n- **Brak ceny zapisał się jako zero.** Pole w żądaniu ma typ `int`, a powinno mieć `Integer`.\n- **Klient poprawia formularz pięć razy.** Kontrola kończy się na pierwszym błędzie.\n- **Aplikacja w telefonie przestała działać po zmianie w bazie.** Nazwa kolumny przeszła aż do odpowiedzi.\n- **Hasła są w logach.** Ktoś wypisał całe żądanie, a rekord pokazuje w `toString()` wszystkie pola.' },
];
