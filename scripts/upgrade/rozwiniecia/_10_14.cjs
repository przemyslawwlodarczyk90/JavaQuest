// 10/14 Pula połączeń: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Otwarcie połączenia z bazą trwa często dłużej niż samo zapytanie. Serwer z wieloma klientami nie może otwierać go za każdym razem. Rozwiązaniem jest pula: zestaw gotowych połączeń do wypożyczania.\n\nPo tej lekcji będziesz umieć:\n\n- utworzyć jedną pulę HikariCP i używać jej w DAO,\n- policzyć rozsądny rozmiar puli,\n- znaleźć miejsce, które nie oddaje połączeń,\n- powiedzieć, czego pula nie przyspieszy.' },
    2: { t: 'Pula otwiera kilka połączeń i trzyma je otwarte. Program wypożycza jedno, robi swoje i oddaje. Następny używa tego samego, więc sieć, szyfrowanie i logowanie są opłacone raz.\n\nPula jest też zaworem: do bazy nie trafi naraz więcej zapytań, niż jest połączeń. Reszta czeka chwilę w programie.\n\nW Javie najczęściej spotkasz HikariCP. Spring Boot używa go domyślnie.' },
    3: { t: 'Nie kupujesz roweru na jedną przejażdżkę. Bierzesz wolny ze stojaka i odstawiasz. Gdy stojak jest pusty, czekasz, aż ktoś odda. Gdy ludzie nie oddają rowerów, po godzinie nie ma czym jeździć.\n\nDokupienie rowerów pomoże wtedy tylko na chwilę. Trzeba znaleźć tego, kto zabiera je do domu.' },
    4: { t: 'Zwykłe `close()` znaczy tu „oddaj”, a nie „rozłącz”. Dostajesz opakowanie na prawdziwe połączenie: po `close()` opakowanie przestaje działać, a połączenie w środku wraca do puli i czeka na następnego:' },
    5: { t: 'Jedną, przy starcie programu. Konstruktor z `HikariConfig` od razu próbuje się połączyć, więc zły adres albo hasło zatrzyma start, a nie pierwsze zamówienie. Adres i hasło weź z ustawień, jak w poprzednich lekcjach:' },
    6: { t: 'Kod DAO wygląda tak samo jak z fabryką. `try` z zasobem oddaje połączenie zawsze, także po wyjątku. Wiersze zamień na obiekty w środku, bo po oddaniu wynik jest już zamknięty. Transakcję zakończ przed wyjściem z `try`, inaczej pula cofnie zmiany:' },
    7: { t: 'Następny czeka w kolejce. Gdy minie `connectionTimeout`, dostaje wyjątek `SQLTransientConnectionException`. Ślad błędu pokazuje tego, kto czekał, a nie tego, kto trzyma połączenie. Winnego wskaże dopiero `leakDetectionThreshold`, który zapisuje w logu miejsce wypożyczenia:' },
    8: { t: 'Policz: ile próśb na sekundę razy ile sekund każda trzyma połączenie. 200 próśb po 0,02 s to średnio 4 zajęte połączenia. Dodaj zapas, np. 10.\n\nWięcej nie znaczy szybciej. Baza ma kilka procesorów, więc 200 zapytań naraz tylko sobie przeszkadza.\n\nTen sam wzór tłumaczy awarie: gdy baza zwolni cztery razy, potrzeba czterech razy więcej połączeń i pula się kończy. Pusta pula jest wtedy objawem, a nie przyczyną.' },
    9: { t: '- Spring Boot: `spring.datasource.hikari.maximum-pool-size`, domyślnie 10.\n- Wykresy: połączenia zajęte, wolne i liczba czekających.\n- Wyjątek „Connection is not available, request timed out”.\n- Osobna, mała pula na raporty, żeby nie zatrzymały sklepu.\n- PgBouncer: pula między wieloma programami a PostgreSQL.' },
    10: { t: '- Brak `close()`: połączenie nie wraca i pula się kończy.\n- Nowa pula w każdej metodzie. To gorsze niż brak puli.\n- Wolna praca z wypożyczonym połączeniem, np. wysyłanie e-maila.\n- Metoda z połączeniem woła metodę, która bierze drugie. Przy pełnej puli obie czekają na siebie.\n- Ustawienie sesji zrobione przez `SET` zostaje dla następnego użytkownika.\n- Pięć kopii programu po 30 połączeń, a baza pozwala na 100.' },
    11: { t: 'Każde takie DAO zabiera jedno połączenie na zawsze, choć używa go przez ułamek sekundy. Sprawdziliśmy: po utworzeniu dziesięciu takich obiektów pula ma 10 zajętych i 0 wolnych:' },
    12: { t: 'W polu jest pula, a połączenie tylko na chwilę. Tysiąc takich obiektów nie zajmuje żadnego połączenia, dopóki ktoś nie zawoła metody. Gdy metoda ma działać w transakcji usługi, dodaj drugą wersję, która dostaje gotowe `Connection` i go nie zamyka:' },
    13: {
      t: '- `maximumPoolSize`: najwięcej połączeń, domyślnie 10.\n- `connectionTimeout`: ile czekać na wolne, domyślnie 30 s. Zwykle lepiej kilka sekund.\n- `maxLifetime`: po tym czasie połączenie jest wymieniane, domyślnie 30 min.\n- `leakDetectionThreshold`: ostrzega w logu, gdy ktoś trzyma połączenie za długo.\n- `getHikariPoolMXBean()`: liczby zajętych, wolnych i czekających.',
      k: 'config.setMaximumPoolSize(10);            // najwięcej połączeń naraz\nconfig.setConnectionTimeout(3_000);       // ile czekać na wolne\nconfig.setMaxLifetime(540_000);           // wymiana po 9 minutach, przed limitem zapory\nconfig.setLeakDetectionThreshold(10_000); // ostrzeżenie, gdy ktoś trzyma dłużej niż 10 s\n\nHikariPoolMXBean stats = pool.getHikariPoolMXBean();\nstats.getActiveConnections();             // zajęte\nstats.getIdleConnections();               // wolne\nstats.getThreadsAwaitingConnection();     // czekający\n\npool.close();                             // tylko raz, na koniec programu',
    },
    14: { t: '- Serwer z wieloma klientami: pula.\n- Program uruchamiany raz dziennie: zwykłe połączenie wystarczy.\n- Funkcja w chmurze, która żyje chwilę: mała pula albo pula po stronie bazy.\n- Wiele kopii programu: podziel limit bazy między kopie, z zapasem na wdrożenie.\n- Wolne zapytanie: indeks, a nie większa pula.' },
    15: { t: 'Pula trzyma otwarte połączenia, a `close()` oddaje je następnemu. Wypożyczaj na krótko i zawsze w `try`. Kroki jednej transakcji muszą używać jednego połączenia, bo pula niczego nie łączy. Gdy się kończy, najpierw szukaj, kto nie oddaje, a dopiero potem ją powiększaj, i to na podstawie pomiaru.' },
  },
  o: {
    16: { D: 'Połączenia sprawdzają się nawzajem co milisekundę' },
    18: { D: 'Pula odda to samo połączenie kilku DAO naraz' },
    22: { C: 'Zamknie pulę po 10 tysiącach wypożyczeń' },
    29: { C: 'Bo HikariCP i tak przerywa po pięciu' },
    35: { A: 'Uruchomić test na bazie z większą liczbą połączeń', B: 'Sprawdzić, czy metoda nie rzuciła wyjątku' },
    44: { C: 'Od razu, bo baza rozłączy wszystkie sesje' },
    45: { C: 'Tak, bo wolne zapytanie dostaje dwa połączenia' },
    46: { D: 'Nie, ale musi ustawić maxLifetime' },
    49: { C: 'Skończył się limit połączeń w bazie' },
    50: { D: 'Nie, trzeba skrócić connectionTimeout do zera' },
    63: { B: 'Czy hasło do bazy wygasło', D: 'Czy maxLifetime nie jest za krótki' },
    64: { C: 'Tak, jeśli obie trwają w tym samym czasie' },
    72: { A: 'Baza usunęła indeksy nieużywane przez godzinę', C: 'Sterownik został wyładowany z pamięci', D: 'Pula zmniejszyła maximumPoolSize' },
    75: { D: 'Skrócić connectionTimeout do 1 s' },
    77: { B: 'setMaximumPoolSize(0)' },
    78: { B: 'D prosił o połączenie dwa razy' },
    83: { A: 'Odpowiedź nie zobaczy danych sprzed commit', D: 'Klient może sam wykonać rollback' },
    89: { A: 'Skrócić connectionTimeout temu klientowi', C: 'Uruchamiać raporty w osobnych wątkach tej samej puli' },
    93: { B: 'Przerywa najwolniejsze zapytania', C: 'Zmienia kolejność zapytań na szybszą' },
    96: { D: 'Limit i tak działa tylko przy starcie' },
    97: { B: 'pool.setMinimumIdle(0)', C: 'connection.setAutoCommit(false)' },
    98: { B: 'Tak, to znak wycieku', D: 'Nie, bo znikną po pierwszym zapytaniu' },
    99: { D: 'Zmień hasło, uruchom bazę ponownie, dodaj wątki' },
  },
  w: {
    1: 'Otwarcie to sieć, szyfrowanie i logowanie, czyli kilka podróży do bazy. Pula robi to raz, a potem tylko wypożycza. Login i hasło nadal są potrzebne, a samych zapytań pula nie zmienia.',
    2: 'Połączenie wróciło do puli i czeka na następnego, więc wolnych jest 1. close() działa tu na opakowaniu, a nie na prawdziwym połączeniu. Rozłączenie robi dopiero pula, gdy je wymienia lub kończy pracę.',
    3: 'getActiveConnections() liczy wypożyczone, a oddania jeszcze nie było. Limit 5 mówi tylko, ile może ich być najwięcej. Po try z zasobem ta liczba powinna wrócić do zera, inaczej masz wyciek.',
    4: 'Dla Ciebie jest zamknięte: opakowania nie wolno już używać i każde polecenie da „Connection is closed”. Prawdziwe połączenie w środku żyje dalej i dostanie je następny, w nowym opakowaniu.',
    5: 'Druga prośba czekała 300 ms i dostała SQLTransientConnectionException, bo pierwsze połączenie nie wróciło. Domyślnie czekałaby 30 sekund. Pula nie otworzy drugiego, skoro limit to 1.',
    6: 'HikariCP przy oddaniu cofa niezakończoną transakcję, więc następny nie dostanie cudzych, na wpół zrobionych zmian. Tabela została, bo H2 zatwierdza CREATE TABLE od razu. Nie licz na zapis bez commit.',
    7: 'HikariCP pamięta, co zmieniono metodami Connection, i przywraca autocommit, izolację i tryb odczytu. Dzięki temu następny zaczyna od czystego stanu. Nie zna jednak ustawień zrobionych poleceniem SQL.',
    8: 'To ta sama sesja bazy, więc zmienna została, a pula nie wie, co robi polecenie SET. Tak dane jednego klienta mogą trafić do drugiego. Sprzątaj po sobie w finally, zanim oddasz połączenie.',
    9: 'Zamknięta pula rozłączyła swoje połączenia i nie otworzy nowych, więc każda prośba kończy się wyjątkiem. close() na puli wołaj raz, na końcu programu. DAO oddaje tylko połączenie.',
    10: 'Bez ustawienia HikariCP pozwala na 10 połączeń i często to wystarczy nawet sporemu sklepowi. Zanim zwiększysz, policz: liczba próśb na sekundę razy czas trzymania połączenia.',
    11: 'Drugie close() na tym samym opakowaniu nic nie robi, bo ono już oddało, co miało. Dzięki temu połączenie nie trafi do puli podwójnie i nie dostaną go dwie osoby naraz.',
    12: 'Połączenie zostało otwarte raz, a pętla tylko dwa razy je wypożyczyła, więc numer sesji jest ten sam. Dlatego drugie wypożyczenie jest prawie darmowe. Z DriverManager numery byłyby różne.',
    13: '200 × 20 ms to 4000 ms pracy w każdej sekundzie, czyli cztery połączenia zajęte przez cały czas. To średnia, więc dodaj zapas na chwile większego ruchu, np. 10.',
    14: 'Limit czekania to connectionTimeout. Pula nikomu nie odbiera wypożyczonego połączenia, bo przerwałaby cudzą transakcję. Nie otwiera też nowych ponad limit, bo to on chroni bazę przed tłokiem.',
    15: 'Wyjątek mówi tylko, że nikt nie oddał na czas. Zwykle winny jest brak close(), wolne zapytanie albo praca niezwiązana z bazą w środku transakcji. Większa pula przy wycieku skończy się tak samo, tylko później.',
    16: 'Procesor bazy robi naraz tyle zapytań, ile ma rdzeni, a reszta tylko się przełącza i trzyma blokady. Do tego każde połączenie zajmuje pamięć. Krótka kolejka przed bazą bywa szybsza niż tłok w środku.',
    17: 'Pula opłaca się dopiero przy wielokrotnym użyciu, więc musi żyć tak długo jak program. Tworzona w metodzie otwiera i zamyka kilka połączeń dla jednego zapytania. To gorsze niż DriverManager.',
    18: 'Połączenie nie wróci, dopóki żyje DAO, a zwykle żyje ono tyle co program. Dziesięć takich obiektów wyczerpie pulę dziesięciu. W polu trzymaj pulę, a połączenie wypożyczaj na czas metody.',
    19: 'Przez 3 sekundy połączenie nic nie robi, a inni czekają. Transakcja trzyma też blokady wierszy. Dłuższy limit tylko wydłuży kolejkę. Wiadomość wyślij po zatwierdzeniu, gdy wiadomo, że zapis się udał.',
    20: 'Każdy trzyma jedno i nie odda go, dopóki nie dostanie drugiego, a wolnych nie ma. W naszej próbie wszystkie wątki skończyły z wyjątkiem. Podawaj otwarte połączenie dalej jako parametr.',
    21: 'Każdy schodek to jedno nieoddane połączenie. Przy zwykłym ruchu zajęte rosną i spadają, a tu tylko rosną, aż do limitu. Restart czyści pulę, więc pomaga na chwilę i myli przyczynę.',
    22: 'To tylko wskazówka, bo pula niczego nie zabiera. W logu jest ślad wywołań z miejscem, w którym wzięto połączenie, a to najszybsza droga do winnego. Długi raport też ją wywoła, choć wyciekiem nie jest.',
    23: 'Zapory i bazy zrywają stare połączenia po cichu, więc lepiej wymienić je wcześniej, z własnej woli. Ustaw trochę krótszy czas niż limit zapory. Wymiana dotyczy tylko tych, których nikt nie używa.',
    24: 'Pula wymieni połączenie, zanim zapora zdąży je zerwać, a dokładnie 10 minut to już wyścig. Pomóc może też keepaliveTime, które co pewien czas odzywa się do bazy na wolnych połączeniach.',
    25: '4 × 30 = 120, a baza przyjmie 100, i to razem z narzędziami i administratorem. Limit jest wspólny dla wszystkich, a kopie o sobie nie wiedzą. Przy małym ruchu nic nie widać.',
    26: 'Połączenia należą do procesu i nie przechodzą do innego, więc przez chwilę liczą się podwójnie. Bez zapasu wdrożenie samo wywoła „too many clients already”. Policz największą liczbę kopii naraz.',
    27: 'Stoi pomiędzy: dziesiątki kopii łączą się z nim, a on używa niewielu połączeń z bazą. W trybie transakcji kolejna może trafić na inną sesję, więc nie można polegać na ustawieniach przez SET.',
    28: 'Raporty zajmą najwyżej swoje 1–2 połączenia, a sklep zachowa resztę. Dłuższy limit tylko każe klientom czekać. Jeszcze lepiej czytać raporty z kopii bazy, bo procesor też jest wspólny.',
    29: 'Klient odejdzie wcześniej, a jego wątek na serwerze nadal czeka, więc po chwili brakuje i wątków. Szybki błąd pozwala wyświetlić komunikat i chroni resztę serwera.',
    30: 'connectionTimeout kończy się w chwili wypożyczenia, więc zapytanie może potem trwać godzinę. Dla niego jest setQueryTimeout albo ustawienie bazy. Potrzebujesz obu limitów.',
    31: 'Spring Boot sam tworzy pulę HikariCP i przekazuje jej ustawienia z tym początkiem. Kodu nie trzeba ruszać, a wartość może być inna na każdym serwerze. HikariCP dochodzi razem ze starterem JDBC lub JPA.',
    32: 'new HikariDataSource(config) domyślnie próbuje się połączyć i rzuca wyjątek „Failed to initialize pool”. Zespół zobaczy go przy wdrożeniu i wróci do starej wersji. Ciche czekanie przeniosłoby kłopot na klienta.',
    33: 'Pusty konstruktor nie zna jeszcze adresu, więc pula powstaje dopiero przy pierwszej prośbie. Zły adres wyjdzie wtedy późno. Konstruktor z HikariConfig sprawdza od razu, dlatego jest lepszy.',
    34: 'Po zamknięciu pula nie wyda już nic, więc robi się to na samym końcu. DAO zamyka tylko wypożyczone połączenie. Spring zamyka pulę sam przy wyłączaniu, a w main pomaga try z zasobem.',
    35: 'Zajęte po operacji to połączenia, których nikt nie oddał. Drugi sposób: pula o rozmiarze 1 i dwa wywołania. Przy wycieku drugie nie dostanie połączenia. Sam brak wyjątku nic nie mówi.',
    36: 'Wyjątek przeskakuje od razu do catch, a linia z close() się nie wykona. Wyciek pojawia się tylko przy błędach, więc trudno go znaleźć. Użyj try z zasobem, który zamyka zawsze.',
    37: 'Hikari zamyka polecenia przy oddaniu połączenia, a razem z nimi wyniki. W naszej próbie next() dało błąd 90007. Zamień wiersze na listę przed wyjściem z try.',
    38: 'Hikari daje każdemu nowe opakowanie, więc stare przestaje działać: „Connection is closed”. To dobra ochrona, bo inaczej zapytanie trafiłoby w środek cudzej transakcji.',
    39: 'Pula ma wtedy stały rozmiar i nagły ruch nie czeka na otwieranie. Autorzy to zalecają. Przy wielu małych programach zmniejsz maximumPoolSize, a nie samo minimumIdle.',
    40: 'Wątek większość czasu czyta prośbę, liczy albo wysyła odpowiedź, a z bazą rozmawia przez chwilę. Liczy się, jaką część czasu naprawdę trzyma połączenie. Krótkie zapytania obsłuży kilka połączeń.',
    41: 'Wątki wirtualne są tanie, ale połączeń nadal jest 10. W naszej próbie z 300 zadaniami po 50 ms i limitem 1 s udało się tylko 178. Ogranicz liczbę zadań naraz, np. semaforem.',
    42: 'Połączenie używane w ostatniej pół sekundzie prawie na pewno żyje, więc Hikari wydaje je od razu. Starsze sprawdza przez isValid(). Oszczędza to podróży do bazy przy dużym ruchu.',
    43: 'Zapytania, które właśnie trwały, dostaną błąd, bo ich sesje zniknęły. Przy następnych prośbach pula zauważy zerwane połączenia i otworzy nowe. Programu nie trzeba uruchamiać ponownie.',
    44: 'Otwarte połączenia są już zalogowane, a hasło sprawdza się tylko przy logowaniu. Kłopot przychodzi po maxLifetime, czasem pół godziny później, i trudno go wtedy połączyć ze zmianą.',
    45: 'Pula oszczędza czas przed zapytaniem, a tu 5 sekund mija w bazie. Potrzebny jest indeks lub lepsze zapytanie. Wolny SELECT dodatkowo zajmuje miejsce w puli i spowalnia innych.',
    46: 'Pula zyskuje na wielokrotnym użyciu, a tu połączenie powstaje raz na dobę. Otworzyłaby domyślnie 10 połączeń dla jednego zapytania. Wystarczy DriverManager w try z zasobem.',
    47: 'Zmienia się tylko źródło połączeń, a to samo close() znaczy teraz „oddaj”. Usunięcie bloków try byłoby błędem, bo pula szybko by się skończyła. Login podajesz teraz puli.',
    48: 'Czekający to dokładnie ci, dla których zabrakło miejsca. Krótkie skoki są normalne, stałe czekanie to sygnał alarmowy. Sprawdź wtedy także, jak długo połączenia są trzymane.',
    49: 'Gdyby winne były wolne zapytania, baza byłaby zajęta. Tu połączenia są wzięte, ale nic nie robią. W PostgreSQL zobaczysz wtedy stan „idle in transaction”. Szukaj braku close() i pracy w środku transakcji.',
    50: 'Wąskim gardłem jest baza, a nie liczba połączeń. Więcej zapytań naraz tylko pogłębi tłok i wydłuży każde z nich. Szukaj wolnych zapytań i brakujących indeksów.',
    51: 'Zmienione wiersze są zablokowane dla innych, a baza nie może usunąć starych wersji danych. Do tego jedno miejsce w puli przepada. PostgreSQL ma idle_in_transaction_session_timeout, które przerywa takie sesje.',
    52: 'Połączenie jest potrzebne tylko na czas zapytania, a nie na 4 s liczenia. Pobierz dane do listy, wyjdź z try i dopiero licz. Pula obsłuży wtedy dużo więcej osób bez zmiany rozmiaru.',
    53: 'Pula pilnuje porządku przy oddaniu, więc następny ich nie odziedziczy. W długiej pracy na jednym połączeniu otwarte polecenia zbierałyby się jednak w pamięci bazy. Zamykaj je w try.',
    54: 'Pula ma jeden adres i wydaje połączenia tylko tam, a tabel w zapytaniu nie czyta. Nazwij obie jasno, żeby nie pomylić ich w logach. Zapis do obu baz to dwie osobne transakcje.',
    55: '80 × 10 = 800, a serwer bazy ma jeden wspólny limit. Większość tych połączeń i tak stoi bezczynnie. Zmniejsz pule, zamykaj nieużywane albo dodaj pulę po stronie bazy.',
    56: 'Domyślnie zobaczysz HikariPool-1, a przy dwóch pulach to mało mówi. Nazwa pojawia się w każdym wyjątku, np. „sklep - Connection is not available”. Na adres i login nie ma wpływu.',
    57: 'Pokazujesz, że znasz wzór i nie zgadujesz. Dodaj, że limit bazy dzielą wszystkie kopie programu i że wolne zapytania naprawia się osobno. „Im więcej, tym lepiej” to najczęstsza zła odpowiedź.',
    58: '50 × 0,1 s = 5. Pomyłka z 50 bierze się z liczenia próśb zamiast czasu. Skrócenie trzymania do 20 ms dałoby średnio 1 zajęte połączenie, bez żadnej zmiany puli.',
    59: 'Liczba zajętych to ruch razy czas trzymania, więc cztery razy dłuższy czas to cztery razy więcej połączeń. Pula ma stały limit i szybko się kończy. Brak wolnych bywa więc objawem wolnej bazy.',
    60: 'Każdy wątek stoi 30 s w kolejce po połączenie, więc po chwili nie ma kto obsłużyć nawet strony „kontakt”. Awaria bazy staje się awarią całego serwera. Krótki limit i szybki błąd ratują resztę.',
    61: 'Trzeba wykryć zerwane połączenie, pogodzić wiele wątków, cofnąć porzuconą transakcję i pilnować czasu. Każdy z tych błędów wychodzi dopiero pod obciążeniem. Do nauki tak, na produkcję weź sprawdzoną bibliotekę.',
    62: 'DataSource to interfejs z metodą getConnection(), a Hikari jest jedną z jego wersji. Sterownik bazy nadal jest potrzebny, bo pula tylko przechowuje połączenia, które on otworzył.',
    63: 'Ten wpis znaczy, że ktoś zawołał close() na puli. Częsty błąd to try (var pool = …) w metodzie albo close() w DAO. Drugi powód: program naprawdę się wyłącza, np. przy wdrożeniu.',
    64: 'Pula tylko przechowuje połączenia i niczego nie łączy, a każde jest osobną sesją bazy. Kroki jednej transakcji muszą używać jednego połączenia. Inaczej drugi krok nie zobaczy pierwszego.',
    65: 'Każde DAO dostało inne połączenie i zatwierdza swoje zmiany osobno, więc błąd drugiego nie cofnie pierwszego. Usługa bierze jedno i podaje je obu. Spring robi to za Ciebie przez @Transactional.',
    66: 'Gdy metoda nie odda albo weźmie drugie, następna prośba od razu się nie uda. Na produkcji taki błąd wyszedłby dopiero przy większym ruchu. Ustaw też krótki limit czekania, żeby test nie stał 30 s.',
    67: 'Pula nie czyści tego, co zrobiono poleceniem SQL. SET LOCAL w PostgreSQL działa tylko do końca transakcji, więc znika sam. Przy zwykłym SET sprzątanie musi być w finally, bo wyjątek też się zdarza.',
    68: 'Hikari widzi wywołania metod Connection, więc zna wartości, które zmieniono, i je cofa. O poleceniu SET w SQL nie wie, bo dla niego to zwykły tekst. Danych w tabelach oczywiście nie rusza.',
    69: '300 × 10 to 3000 połączeń, a baza zwykle przyjmuje kilkaset. Kopie nic o sobie nie wiedzą. Ustaw 1–2 połączenia na kopię i pulę po stronie bazy, np. RDS Proxy lub PgBouncer.',
    70: 'Kod trafia do repozytorium niezależnie od tego, która klasa używa hasła, a Hikari niczego nie szyfruje. Weź je ze zmiennej lub chronionego pliku, tak jak w poprzednich lekcjach.',
    71: 'idleTimeout zamyka tylko połączenia ponad minimumIdle, a ono domyślnie równa się maximumPoolSize. Nie ma więc czego zamykać. To celowe: stały rozmiar nie zaskakuje przy nagłym ruchu.',
    72: 'Zapora albo baza zerwała połączenia, których nikt nie używał, więc pierwsza prośba płaci za sprawdzenie i otwarcie nowych. Pomaga keepaliveTime i maxLifetime krótszy od limitu sieci.',
    73: '503 znaczy „chwilowo niedostępne”, więc klient wie, że warto wrócić. Pusta lista okłamuje go, że produktów nie ma. Adres bazy i ślad wyjątku zostaw w logu, bo to wskazówka dla atakującego.',
    74: 'Prośba już czekała cały connectionTimeout, więc następna trafi zwykle na ten sam tłok. Ciągłe ponawianie dokłada ruchu i pogarsza sprawę. Jedna próba po przerwie wystarczy na krótki skok.',
    75: '40 podróży do bazy to koszt, którego pula nie zmniejszy, bo skraca tylko otwieranie. To N+1 z wcześniejszej lekcji. Jedno zapytanie zajmie jedno połączenie na ułamek tego czasu.',
    76: 'Metoda oddała DAO, a nie połączenie, więc nikt nie widzi, że trzeba coś zamknąć. Połączenie ukryte w innym obiekcie łatwo zgubić. Niech ta sama metoda bierze i oddaje.',
    77: 'Wolne zamyka od razu, a zajęte po oddaniu, więc nikomu nie przerywa pracy. W naszej próbie następne wypożyczenie miało już inny numer sesji. Przydatne np. po zmianie serwera bazy.',
    78: 'Wyjątek dostaje ten, kto czekał, a nie ten, kto zabrał ostatnie połączenie. Ślad pokazuje więc ofiarę i kod D może być bez zarzutu. Winnego szukaj przez leakDetectionThreshold.',
    79: 'Jedno połączenie z zapytaniami po 5 ms obsłuży ok. 200 próśb na sekundę, a z zapytaniami po sekundzie tylko jedną. Skrócenie czasu daje więcej niż dokładanie miejsc.',
    80: 'Jedno połączenie: 1000 ms / 10 ms = 100 próśb na sekundę, cztery razem 400. To górna granica, bez żadnej przerwy, więc planuj mniej. 40 wyszłoby przy 100 ms.',
    81: 'Oba wątki byłyby w jednej transakcji, więc commit pierwszego zatwierdzi pół pracy drugiego. Do tego zapytania i tak ustawią się po kolei. Każdy wątek bierze własne połączenie.',
    82: 'Jedno wypożyczenie i jedna transakcja mogą pokazać wspólny stan danych. Gdy między zapytaniami jest długa praca w Javie, lepiej oddać i wziąć ponownie. Koszt wypożyczenia jest mały.',
    83: 'Wysyłanie trwa tyle, na ile pozwala łącze klienta, a połączenie przez ten czas nic nie robi. Oddaj je, zanim zaczniesz wysyłać dane. Podobny kłopot daje „open session in view” w Hibernate.',
    84: 'Zmiany docierają do kopii z opóźnieniem, więc klient może nie zobaczyć własnego zamówienia sprzed chwili. Po zapisie czytaj własne dane z bazy głównej, a raporty i listy z kopii.',
    85: 'Każde miejsce, które nie oddaje, zatrzyma program przy następnej prośbie, więc od razu wiesz, gdzie szukać. Dodaj leakDetectionThreshold, a log pokaże dokładną linię.',
    86: 'commit kończy transakcję, a close oddaje połączenie. To dwie różne sprawy, więc po commit nadal je trzymasz i możesz zacząć następną. Długa praca po commit też zajmuje miejsce w puli.',
    87: 'Na serwerze testowym wystarczą 2, a na produkcji inna liczba, zależna od liczby kopii. Z ustawień zmienisz ją bez budowania programu. Zakres sprawdź na starcie, żeby 1000 nie przeszło.',
    88: 'Sama liczba wolnych rośnie po każdym powiększeniu, choć klienci mogą czekać dłużej. Dopiero trzy pomiary razem pokażą, czy kłopot nie przeniósł się do bazy. Zmieniaj jedną rzecz naraz.',
    89: 'Semafor albo kolejka sprawi, że kolejny raport poczeka, a reszta klientów nic nie zauważy. Większa pula zostanie zajęta tak samo. Osobne wątki nadal brałyby połączenia z tej samej puli.',
    90: 'Baza działa w tym samym programie, więc otwarcie to ułamek milisekundy, a przez sieć bywa to kilkadziesiąt. Mierz na bazie podobnej do produkcyjnej, razem z siecią i szyfrowaniem.',
    91: 'Zerwane połączenie może nie odpowiedzieć wcale, więc czekanie musi mieć koniec, domyślnie 5 s. Dla nowych sterowników nie ustawiaj connectionTestQuery, bo isValid() jest lżejsze.',
    92: 'Transakcja należy do sesji bazy, a ta właśnie zniknęła, więc baza cofa zmiany. Inne połączenie nic o nich nie wie. Wyjątkiem jest zerwanie podczas commit: wtedy trzeba sprawdzić, czy się udało.',
    93: 'Zapytań naraz jest najwyżej tyle, ile połączeń, a nadmiar czeka w programie. Baza pracuje wtedy w swoim tempie, zamiast dusić się przy nagłym ruchu. Samych zapytań pula nie zmienia ani nie przerywa.',
    94: 'Przekazujesz odwołanie do tego samego obiektu, więc wszyscy dzielą te same połączenia i jeden limit. Pula jest bezpieczna dla wielu wątków. Osobna na każde DAO szybko zajęłaby limit bazy.',
    95: 'Próg mierzy tylko czas trzymania i nie wie, czy ktoś odda. Po oddaniu Hikari dopisze, że połączenie wróciło, i po tym odróżnisz oba przypadki. Dla eksportu użyj osobnej puli lub mniejszych porcji.',
    96: 'Baza też ma limit połączeń, pamięć i procesory, więc tłok po prostu zmieni miejsce, a razem z nim ucierpią wszystkie programy. Pula jest zaworem. Skróć czas trzymania, a kolejka zniknie.',
    97: 'try z zasobem gwarantuje oddanie połączenia także po wyjątku i po return w środku. Bez niego nawet najlepsze ustawienia tylko odsuną awarię. Nazwa i pozostałe opcje pomagają dopiero w diagnozie.',
    98: 'Pula trzyma gotowe połączenia, żeby pierwszy klient nie czekał, a bezczynne prawie nic nie kosztują. Wyciek to zajęte, a nie wolne. Przy wielu małych programach możesz zmniejszyć pule.',
    99: 'Zaczynasz od przyczyn, które wrócą przy każdym rozmiarze. Powiększenie przy wycieku tylko odsuwa awarię o godzinę, a restart zaciera ślady. Rozmiar zmieniaj na podstawie pomiaru.',
    100: 'Krótko trzymane połączenie obsłuży setki osób, a oddane na pewno nie zginie. Jedna pula na bazę, rozsądny rozmiar i pomiar zamiast zgadywania. Transakcji pula nie zastępuje.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: pula z dwoma połączeniami', t: 'Mała pula szybko pokazuje swoje zasady. Numer sesji podaje sama baza, więc wiemy, czy to naprawdę to samo połączenie.\n\n1. **Oddane połączenie wraca.** Trzy wypożyczenia po kolei mają ten sam numer sesji. Baza zobaczyła jedno logowanie.\n2. **Dwa naraz** to dwie sesje. Zajęte są 2, wolnych 0.\n3. **Trzecie czeka** i po limicie dostaje wyjątek. Nazwa puli i liczby są w opisie błędu.\n4. **Niezatwierdzone zmiany znikają.** Ktoś wyłączył auto-commit, dodał wiersz i oddał połączenie bez `commit()`. Pula wycofała zmianę i przywróciła auto-commit, więc następny dostaje czyste połączenie.\n5. **Opakowanie po `close()` jest martwe.** Ponowne użycie kończy się wyjątkiem, choć prawdziwe połączenie nadal żyje.\n\nHikariCP pisze też do logu. Bez biblioteki logującej zobaczysz na początku kilka linii ostrzeżenia od SLF4J. Można je pominąć.', k: String.raw`import java.sql.*;
import com.zaxxer.hikari.*;

static int sesja(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT SESSION_ID()")) {
        r.next();
        return r.getInt(1);
    }
}

static int osoby(Connection c) throws SQLException {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM osoby")) {
        r.next();
        return r.getInt(1);
    }
}

HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:pula");
config.setMaximumPoolSize(2);
config.setConnectionTimeout(300);
config.setPoolName("sklep");
try (HikariDataSource pool = new HikariDataSource(config)) {
    try (Connection c = pool.getConnection(); Statement s = c.createStatement()) { s.execute("CREATE TABLE osoby (imie VARCHAR(20))"); }

    Set<Integer> sesje = new HashSet<>();
    for (int i = 0; i < 3; i++) {
        try (Connection c = pool.getConnection()) { sesje.add(sesja(c)); }
    }
    System.out.println("trzy po kolei, różnych sesji: " + sesje.size());

    HikariPoolMXBean stan = pool.getHikariPoolMXBean();
    try (Connection a = pool.getConnection(); Connection b = pool.getConnection()) {
        System.out.println("dwa naraz: różne sesje " + (sesja(a) != sesja(b)) + ", zajęte " + stan.getActiveConnections() + ", wolne " + stan.getIdleConnections());
        try {
            pool.getConnection();
        } catch (SQLTransientConnectionException e) {
            System.out.println("trzecie: " + e.getClass().getSimpleName() + ", podana nazwa puli: " + e.getMessage().contains("sklep"));
        }
    }
    System.out.println("po oddaniu zajęte: " + stan.getActiveConnections());

    try (Connection c = pool.getConnection(); Statement s = c.createStatement()) {
        c.setAutoCommit(false);
        s.executeUpdate("INSERT INTO osoby VALUES ('Anna')");
        System.out.println("przed oddaniem: osób " + osoby(c));
    }                                                        // bez commit()
    Connection stare = pool.getConnection();
    System.out.println("po oddaniu: osób " + osoby(stare) + ", autocommit " + stare.getAutoCommit());
    stare.close();
    try {
        stare.createStatement();
    } catch (SQLException e) {
        System.out.println("po close(): wyjątek, a w puli nadal połączeń: " + stan.getTotalConnections());
    }
}
// trzy po kolei, różnych sesji: 1
// dwa naraz: różne sesje true, zajęte 2, wolne 0
// trzecie: SQLTransientConnectionException, podana nazwa puli: true
// po oddaniu zajęte: 0
// przed oddaniem: osób 1
// po oddaniu: osób 0, autocommit true
// po close(): wyjątek, a w puli nadal połączeń: 2`,
    grafika: { plik: 'ile-zajetych', svg: ['tabele', { title: 'Ile połączeń jest zajętych naraz', alt: 'Tabela czterech sytuacji dla 200 próśb na sekundę. Gdy prośba trzyma połączenie 0,02 sekundy, zajęte są 4. Przy 0,08 sekundy 16, więc pula 10 nie wystarcza. Gdy w środku jest wysyłka e-maila trwająca pół sekundy, potrzeba 104. Po przeniesieniu e-maila poza połączenie znów wystarczą 4.', note: 'Zajęte = prośby na sekundę × czas trzymania. Tu zawsze 200 próśb na sekundę i pula 10.', tables: [{ name: 'Ta sama pula, różne czasy', cols: ['co robi prośba', 'trzyma', 'zajęte', 'pula 10'], rows: [['zwykłe zapytanie', '0,02 s', '4', 'wystarcza'], ['baza zwolniła 4 razy', '0,08 s', '16', 'kolejka rośnie'], ['e-mail w środku (0,5 s)', '0,52 s', '104', 'zatrzymanie'], ['e-mail po oddaniu', '0,02 s', '4', 'wystarcza']], cell: { '0,3': 'ok', '1,3': 'no', '2,3': 'no', '3,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: dwadzieścia cztery zamówienia', t: 'Osiem wątków obsługuje 24 zamówienia, a pula ma tylko 2 połączenia. Po każdym zapisie trzeba wysłać e-mail, co trwa 50 ms.\n\n1. **E-mail w środku `try`.** Połączenie czeka bezczynnie razem z wątkiem. Wszyscy stoją w kolejce do dwóch połączeń.\n2. **E-mail po oddaniu.** Zapis trwa chwilę, a wolna część idzie równolegle w ośmiu wątkach. Ta sama pula, a praca kończy się wyraźnie szybciej.\n3. **Pula jest zaworem.** Osobny wątek co chwilę sprawdza liczbę zajętych połączeń. Nigdy nie jest większa niż 2.\n4. **DAO trzyma pulę, a nie połączenie.** Tworzymy 100 takich obiektów i nic nie jest zajęte.\n\nProgram wypisuje porównanie, a nie milisekundy, bo te zależą od komputera. Możesz zmienić rozmiar puli na 8 i zobaczyć, że pierwszy sposób też przyspieszy. Baza zapłaci za to jednak ośmioma otwartymi połączeniami zamiast dwóch.', k: String.raw`import java.sql.*;
import com.zaxxer.hikari.*;

record OrderDao(HikariDataSource pool) {
    void insert(Connection c, int number) throws SQLException {
        try (PreparedStatement p = c.prepareStatement("INSERT INTO zamowienia VALUES (?)")) {
            p.setInt(1, number);
            p.executeUpdate();
        }
    }
    long count() throws SQLException {
        try (Connection c = pool.getConnection(); Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT COUNT(*) FROM zamowienia")) {
            r.next();
            return r.getLong(1);
        }
    }
}

static void email() {
    try { Thread.sleep(50); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
}

interface Task { void run(int number) throws Exception; }

static long zmierz(int from, Task task) throws Exception {
    long start = System.nanoTime();
    try (ExecutorService threads = Executors.newFixedThreadPool(8)) {
        List<Future<?>> all = new ArrayList<>();
        for (int i = 0; i < 24; i++) {
            int number = from + i;
            all.add(threads.submit(() -> { task.run(number); return null; }));
        }
        for (Future<?> f : all) f.get();
    }
    return (System.nanoTime() - start) / 1_000_000;
}

HikariConfig config = new HikariConfig();
config.setJdbcUrl("jdbc:h2:mem:zamowienia");
config.setMaximumPoolSize(2);
config.setConnectionTimeout(20_000);
try (HikariDataSource pool = new HikariDataSource(config)) {
    try (Connection c = pool.getConnection(); Statement s = c.createStatement()) { s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY)"); }
    OrderDao dao = new OrderDao(pool);
    HikariPoolMXBean stan = pool.getHikariPoolMXBean();

    List<OrderDao> duzo = Stream.generate(() -> new OrderDao(pool)).limit(100).toList();
    System.out.println(duzo.size() + " obiektów DAO, zajęte połączenia: " + stan.getActiveConnections());

    AtomicInteger najwiecej = new AtomicInteger();
    AtomicBoolean koniec = new AtomicBoolean();
    Thread straznik = Thread.ofVirtual().start(() -> {
        while (!koniec.get()) {
            najwiecej.accumulateAndGet(stan.getActiveConnections(), Math::max);
            LockSupport.parkNanos(1_000_000);
        }
    });

    long wSrodku = zmierz(1, nr -> {
        try (Connection c = pool.getConnection()) {
            dao.insert(c, nr);
            email();                                         // połączenie czeka razem z nami
        }
    });
    long poOddaniu = zmierz(101, nr -> {
        try (Connection c = pool.getConnection()) { dao.insert(c, nr); }
        email();                                             // połączenie już pracuje dla innych
    });
    koniec.set(true);
    straznik.join();

    System.out.println("zapisane: " + dao.count() + ", najwięcej zajętych: " + najwiecej.get());
    System.out.println("e-mail po oddaniu co najmniej 2 razy szybciej: " + (wSrodku >= 2 * poOddaniu));
}
// 100 obiektów DAO, zajęte połączenia: 0
// zapisane: 48, najwięcej zajętych: 2
// e-mail po oddaniu co najmniej 2 razy szybciej: true` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **„Connection is not available, request timed out”.** Ktoś nie oddaje połączeń albo trzyma je za długo. Włącz `leakDetectionThreshold`.\n- **Kłopot wraca kilka godzin po każdym restarcie.** To wyciek: połączenia giną po jednym, np. tylko po wyjątku.\n- **Po powiększeniu puli baza działa wolniej.** Za dużo zapytań naraz. Wróć do mniejszej i zmierz czas zapytań.\n- **Zapis znika bez śladu.** Auto-commit jest wyłączony, a połączenie wróciło do puli bez `commit()`.\n- **Program zawiesza się przy dużym ruchu, a pojedynczo działa.** Metoda z połączeniem bierze drugie z tej samej puli.\n- **Pierwsze zapytanie po przerwie kończy się błędem.** Zapora zamknęła stare połączenie. Ustaw `maxLifetime` krótszy niż jej limit.\n- **Baza widzi sto połączeń, a pula ma dziesięć.** Pula powstaje w każdej metodzie albo działa wiele kopii programu.' },
];
