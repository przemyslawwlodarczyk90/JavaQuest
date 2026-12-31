// 09/14 SQL Injection: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'W polu „e-mail” ktoś wpisuje dziwny tekst z apostrofem i dostaje listę wszystkich klientów. Sklep sam mu ją oddał. Ten atak ma ponad 20 lat i nadal działa tam, gdzie ktoś skleja zapytania. Obrona to jeden znak zapytania.\n\nPo tej lekcji będziesz umieć:\n\n- wyjaśnić krok po kroku, jak tekst staje się poleceniem,\n- znaleźć w kodzie miejsce podatne na atak,\n- zabezpieczyć wartości, listy `IN` i sortowanie po wybranej kolumnie,\n- powiedzieć, przed czym parametr nie chroni.' },
    2: { t: 'Program skleja polecenie dla bazy z tekstem od użytkownika. Baza dostaje jeden napis i nie wie, co napisał programista, a co obcy. Jeśli obcy wpisze kawałek SQL, baza go wykona. To jest `SQL Injection`, czyli wstrzyknięcie SQL.\n\nPrzebieg jest zawsze podobny:\n\n1. Kod łączy stały początek, cudzy tekst i stały koniec.\n2. Apostrof w cudzym tekście zamyka wartość wcześniej, niż planował programista.\n3. Dalszy ciąg, np. `OR \'1\'=\'1\'`, baza czyta już jako warunek.\n4. Baza wykonuje zmienione zapytanie i niczego nie podejrzewa, bo SQL jest poprawny.\n5. Program dostaje wszystkie wiersze i pokazuje je jak zwykły wynik.' },
    3: { t: 'Piszesz: „Kup chleb i to, co dopisze syn: …”. Syn dopisuje: „nic. A tacie oddaj portfel”. Sprzedawca czyta kartkę jednym ciągiem i robi wszystko. Gdyby syn miał osobną kopertę z napisem „nazwa produktu”, sprzedawca najwyżej szukałby dziwnego produktu na półce. Sklejanie to jedna kartka, a parametr to osobna koperta.' },
    4: { t: 'Wpisany apostrof kończy tekst za wcześnie, a reszta staje się poleceniem. Przy parametrze ten sam tekst jest w całości szukaną wartością. Baza poznała budowę zapytania wcześniej, więc wartość nie może już jej zmienić:' },
    5: { t: 'Wartość idzie osobno, przez `setString`. Apostrof jest wtedy zwykłym znakiem, więc działa też nazwisko O’Brien. Niczego nie czyścisz i nie podwajasz. Zwróć uwagę, że wokół `?` nie ma apostrofów:' },
    6: { t: 'Znak zapytania zastępuje tylko wartość. Nazwa kolumny lub tabeli i słowo `DESC` należą do budowy zapytania, a tę baza musi znać od początku. `ORDER BY ?` nie posortuje więc po kolumnie: H2 zgłosił nam błąd, a inna baza może po cichu sortować po stałym tekście. Nazwę wybierz z własnej listy:' },
    7: { t: 'Parametry zatrzymują atak. Pozostałe warstwy ograniczają szkody, gdy ktoś kiedyś o nich zapomni. Konto aplikacji bez prawa `DROP` nie usunie tabeli, a krótki komunikat nie podpowie nazw kolumn. Żadna z tych warstw nie zastąpi parametru:' },
    8: { t: '- Liczba nie ma apostrofów: `id = 5 OR 1=1` działa bez nich.\n- Dwa myślniki `--` zaczynają komentarz i wyłączają resztę zapytania, np. sprawdzenie hasła.\n- `UNION SELECT` dokleja dane z innej tabeli, np. hasła. Liczba kolumn musi się zgadzać, ale da się ją odgadnąć po kilku próbach.\n- Atak na ślepo: strona nie pokazuje danych, lecz po odpowiedzi „jest” lub „nie ma” można je zgadywać znak po znaku.\n- Atak drugiego rzędu: tekst zapisany dziś poprawnie szkodzi jutro, gdy raport sklei go z SQL.\n- Obcy tekst to także nagłówek, plik CSV i odpowiedź innego serwisu.' },
    9: { t: '- Logowanie, wyszukiwarka, filtry i sortowanie.\n- Raporty z polem „własny warunek”.\n- Spring Data i Hibernate używają parametrów, dopóki sam nie skleisz zapytania.\n- Lista `IN`: sklejasz same znaki `?`, tyle, ile jest wartości.\n- Przegląd kodu: szukaj plusa, `format` i `formatted` obok słów `SELECT` i `WHERE`.\n- Pytanie o to pada na prawie każdej rozmowie o pracę.' },
    10: { t: '- `PreparedStatement` ze sklejonym tekstem chroni tak samo słabo jak `Statement`. Liczy się znak `?`, a nie nazwa klasy.\n- `\'?\'` w apostrofach to zwykły tekst, a nie parametr.\n- Podwajanie apostrofów nie pomaga przy liczbach i nazwach, a zasady cytowania różnią się między bazami.\n- Lista zakazanych słów: `OR` łatwo zapisać inaczej, a uczciwe dane, np. nazwisko ORLIK, zostaną zepsute.\n- W `LIKE` znaki `%` i `_` trzeba osobno zabezpieczyć.\n- Sprawdzanie w przeglądarce omija każdy, kto wyśle żądanie bez Twojej strony.' },
    11: { t: 'Kod wygląda ostrożnie, a dalej skleja. Przy liczbie nie ma czego podwajać, bo atak nie ma apostrofu. `PreparedStatement` też tu nie pomoże, ponieważ dostaje gotowy, już zepsuty tekst:' },
    12: { t: 'Zły numer odpada od razu, a dobry trafia do bazy jako liczba. Zmienna typu `int` nie pomieści kawałka SQL. Dopisany jest też właściciel, bo poprawny numer może należeć do kogoś innego:' },
    13: { t: '- Nazwy tabel i kolumn: własna lista.\n- Cudze zamówienie po zmianie numeru w adresie (IDOR): warunek na właściciela. Zapytanie jest bezpieczne, tylko nikt nie sprawdził prawa do danych.\n- Skrypt w opisie produktu (XSS): zabezpieczenie przy wyświetlaniu.\n- Hasła zapisane zwykłym tekstem: skrót, np. bcrypt.\n- Bezsensowna wartość, np. wiek 200: osobne sprawdzenie danych.' },
    14: { t: 'Nigdy nie sklejaj SQL z cudzym tekstem. Wartość podawaj przez `?`, a nazwę kolumny wybieraj z własnej listy. Konto bazy niech ma tylko potrzebne prawa. Pamiętaj, że parametr pilnuje budowy zapytania, a nie tego, kto może zobaczyć dane. Dopisz test z apostrofem, bo on najszybciej pokaże dziurę.' },
  },
  o: {
    3: { C: 'Zamienia cały tekst na liczbę' },
    23: { C: 'Musi najpierw poznać hasło do bazy', D: 'Nic, bez OR nie da się zmienić warunku' },
    24: { D: 'Nie, bo trzeba podwajać cudzysłowy' },
    27: { C: 'Odczytuje dane z ciasteczek przeglądarki' },
    28: { D: 'Tylko przy zapisie, nie przy odczycie' },
    32: { D: 'Tylko gdy listę buduje JavaScript' },
    33: { D: 'Częściej zmieniać hasło tego konta' },
    34: { B: 'Nadawać aplikacji ALTER na czas nocy', C: 'Migrować kontem administratora serwera' },
    35: { C: 'Za niski poziom izolacji transakcji' },
    39: { D: 'Wstawić całą listę do LIKE' },
    43: { D: 'Aplikacja czeka na migrację tabel' },
    44: { D: 'Nie, bo WAF widzi tylko ruch z bazy' },
    46: { B: 'Tak, gdy użyjesz gotowego narzędzia' },
    47: { D: 'Wynik zostaje zapisany na dysku' },
    53: { C: 'Hasła odszyfruje tylko właściciel klucza', D: 'O wycieku nie trzeba nikogo zawiadamiać' },
    57: { C: 'Nie, panel ma własne logowanie' },
    62: { C: 'Tak, bez ? baza nie użyje indeksu' },
    64: { D: 'Zwykły błąd składni w Javie' },
    67: { D: 'Zapisywać same wartości, bez treści SQL' },
    70: { A: 'Test na zwykłym, poprawnym adresie e-mail' },
    80: { B: 'Gdy tabela zawiera dane osobowe', D: 'Gdy wartość wpisał ktoś bez konta' },
    81: { D: 'Są sprawdzane listą zakazanych słów' },
    82: { C: 'Procedurą składowaną w bazie' },
    84: { B: 'Zbyt mała pula połączeń', D: 'Długi czas odpowiedzi' },
    96: { B: 'Nie wymaga żadnych testów' },
  },
  w: {
    1: 'Baza dostaje jeden napis i nie wie, która część pochodzi od obcego, więc wykonuje wszystko. Silne hasło i zamknięty port nic tu nie zmienią, bo zapytanie wysyła Twoja własna, zalogowana aplikacja.',
    2: 'Wartość jedzie wtedy osobno i nigdy nie jest czytana jako polecenie. Listę zakazanych słów da się obejść innym zapisem, a ukryty komunikat tylko spowalnia atak. To dodatki, nie obrona.',
    3: 'Programista otworzył tekst apostrofem, a atakujący go zamknął. Wszystko dalej jest już zwykłym SQL. Komentarz zaczynają dwa myślniki, a nie apostrof, i baza sama niczego z tekstu nie usuwa.',
    4: 'Powstaje email = \'x\' OR \'1\'=\'1\'. Adres x nie istnieje, ale drugi warunek jest prawdziwy dla każdego wiersza, a przy OR wystarczy jeden. Dlatego wracają wszyscy trzej klienci.',
    5: 'Baza szuka klienta, którego adres to dosłownie cały ten dziwny tekst, razem z apostrofami. Nikogo takiego nie ma. Błędu też nie będzie, bo szukanie nieistniejącej wartości jest zupełnie poprawne.',
    6: 'Liczba stoi w SQL bez apostrofów, więc atak też ich nie potrzebuje. Warunek id = 1 OR 1=1 jest prawdą dla każdego wiersza. Usuwanie apostrofów z tekstu niczego by tutaj nie zatrzymało.',
    7: 'Parametr porównywany z kolumną INT musi dać się zamienić na liczbę, a „1 OR 1=1” się nie da. Tekst nie wszedł do treści polecenia, został tylko odrzucony. Atak się nie udał, choć widać wyjątek.',
    8: 'Powstaje email = \'o\'neil@x.pl\'. Tekst kończy się na literze o, a dalsze znaki nie pasują do składni. Zwykłe nazwisko z apostrofem zdradza więc dziurę, zanim znajdzie ją atakujący.',
    9: 'Sama nazwa PreparedStatement nie chroni. Cudzy tekst trafił do treści zapytania przez plus, zanim sterownik je zobaczył. Ochronę daje dopiero para: znak ? w SQL i setString() z wartością.',
    10: 'Znak zapytania w apostrofach to zwykły tekst „?”, więc zapytanie nie ma żadnego parametru do ustawienia. Pisz samo ?, bez apostrofów: o typ i granice wartości dba sterownik.',
    11: 'Powstał wzorzec %%%, który pasuje do każdego tekstu. To nie wstrzyknięcie, bo budowa zapytania się nie zmieniła, ale klient widzi więcej, niż powinien. W LIKE znak % trzeba osobno zabezpieczyć przez ESCAPE.',
    12: 'ESCAPE \'!\' mówi bazie: znak po wykrzykniku czytaj dosłownie. Szukasz więc adresu ze zwykłym procentem w środku, a żaden go nie ma. Bez ESCAPE ten procent pasowałby do dowolnego tekstu.',
    13: 'Dwa myślniki zaczynają komentarz, więc warunek AND id = 99 znika. Zostaje samo email = \'anna@x.pl\' i jeden wiersz. Tak samo na dziurawej stronie logowania znika sprawdzenie hasła.',
    14: 'Po średniku poszło drugie polecenie, które usunęło klientów 2 i 3. Metoda nazywa się executeQuery, a i tak zmieniła dane. Czy dwa polecenia naraz przejdą, zależy od bazy i sterownika.',
    15: 'Baza sprawdza zapytanie i układa plan, zanim pozna wartości, więc tabelę musi znać od razu. Parametr zastępuje tylko wartość. Gdy nazwa ma się zmieniać, wybierz ją z własnej listy.',
    16: 'replace zamienia każdy apostrof na dwa, a resztę tekstu zostawia, także średnik i myślniki. Przy tekście w apostrofach to czasem pomaga, ale przy liczbach i nazwach kolumn nic nie daje.',
    17: 'Parametr zapisuje tekst dokładnie taki, jaki dostał. Gdyby przedtem podwoić apostrof „dla bezpieczeństwa”, w bazie na zawsze zostałoby o\'\'neil. Dlatego przy parametrach nic się nie podwaja.',
    18: 'Takiego klucza nie ma w mapie, więc wraca wartość domyślna. Tekst użytkownika służy tylko do szukania i nigdy nie trafia do SQL. Do zapytania wejdzie wyłącznie napis, który sam wpisałeś.',
    19: 'nCopies powtarza znak zapytania tyle razy, ile jest numerów, a join wstawia między nie przecinki. Same numery podasz potem przez setInt(). Sklejasz stały znak, a nie cudze dane, więc to bezpieczne.',
    20: 'Pierwszy SELECT nic nie znalazł, a UNION dołożył dwa hasła z tabeli konta. Program pokaże je w miejscu adresów e-mail. Tak dziura w wyszukiwarce klientów oddaje dane z zupełnie innej tabeli.',
    21: 'Wartość trafia w gotowe miejsce i może być już tylko wartością. Tekst nie jest przy tym czyszczony ani szyfrowany, dlatego O\'Neil zapisze się bez zmian. Nikt też nie szuka w nim słów SQL.',
    22: 'Parametr oznacza wartość, więc baza sortowałaby po stałym tekście albo zgłosiła błąd. Zwykłe sklejenie nazwy otwiera dziurę. Lista przepuszcza tylko Twoje napisy, a nieznany wybór odrzuca.',
    23: 'Jeden warunek da się zapisać na wiele sposobów, więc nie wyliczysz wszystkich. Bywa, że samo wycięcie składa atak: z OORR po usunięciu OR zostaje OR. Taki filtr zepsuje też nazwisko ORLIK.',
    24: 'Podwajanie działa tylko na apostrof, a ten atak składa się z cyfr, liter i znaku równości. Zamień tekst na int i podaj przez setInt(). Zły numer odpadnie, zanim dotrze do bazy.',
    25: 'Zapis był poprawny, może nawet z parametrem, a zawinił późniejszy raport, który skleił odczytaną wartość. Łatwo to przeoczyć, bo dane „przyszły z naszej bazy”. Je też podawaj przez parametr.',
    26: 'To ślepe wstrzyknięcie: każde pytanie, np. „czy hasło zaczyna się na A?”, daje odpowiedź tak lub nie. Automat zada ich tysiące i złoży z nich całą tabelę. Ukryty komunikat tylko go spowolni.',
    27: 'Pytanie brzmi: „jeśli pierwsza litera to A, poczekaj 5 sekund”. Treść strony się nie zmienia, ale samo opóźnienie jest odpowiedzią. W logach widać to jako serię dziwnie wolnych zapytań.',
    28: 'Pod spodem używają parametrów, więc zwykłe metody są bezpieczne. createQuery("… = \'" + x + "\'") albo natywne zapytanie ze sklejaniem jest za to tak samo dziurawe jak w czystym JDBC.',
    29: 'Nazwa po dwukropku działa jak ?, tylko czytelniej, i nie trzeba liczyć pozycji. Wartość podajesz w argumencie metody. JPQL obsługuje parametry tak samo dobrze dla tekstów, liczb i dat.',
    30: 'Hibernate zamienia JPQL na SQL, a dopisany warunek zamieni razem z resztą. Nie wykonasz tak dowolnego polecenia, ale OR 1=1 odda wszystkie wiersze. Dlatego parametry są potrzebne także tutaj.',
    31: 'Nagłówek User-Agent, nazwa pliku i odpowiedź innego serwisu też są pod kontrolą nadawcy. Zalogowany użytkownik również może atakować. Parametr nic nie kosztuje, więc nie zgaduj, komu ufać.',
    32: 'Lista rozwijana istnieje tylko w przeglądarce. curl albo narzędzia deweloperskie wyślą pod tą samą nazwą dowolny tekst. Strona pomaga uczciwemu użytkownikowi, ale atakującego nie zatrzyma.',
    33: 'Bez prawa DROP i dostępu do cudzych tabel udany atak zrobi dużo mniej. Nowe hasło nic nie da, bo atakujący korzysta z połączenia aplikacji. To druga zapora, dodana do parametrów, a nie zamiast nich.',
    34: 'Konto z dużymi prawami działa wtedy tylko przez chwilę, przy wdrożeniu. Na co dzień używane jest słabsze, więc nawet udany atak nie zmieni budowy tabel. Flyway pozwala podać osobne konto.',
    35: 'Zapytanie jest bezpieczne, a numer poprawny, tylko nie Twój. Ten błąd nazywa się IDOR. Dopisz AND klient = ? z numerem z sesji: wtedy cudze zamówienie wygląda tak, jakby go nie było.',
    36: 'Serwer sam wie, kto jest zalogowany. Pole ukryte, adres i zwykłe ciasteczko każdy może zmienić w przeglądarce. Wpisałby cudzy numer i zapytanie posłusznie oddałoby cudze zamówienia.',
    37: 'Dla bazy <script> to zwykły tekst i zapisze się bez zmian. Atak XSS działa dopiero w przeglądarce osoby, która otworzy opis. React i Thymeleaf domyślnie zamieniają takie znaki na nieszkodliwe.',
    38: 'W zmiennej int zmieści się tylko liczba, więc nikt nie dopisze warunku. Ktoś może jednak kiedyś zmienić typ na String i dziura się otworzy. Parametr daje też bazie ten sam tekst zapytania.',
    39: 'Jeden ? to jedna wartość, więc „1,2,3” byłoby jednym tekstem, a nie trzema numerami. H2 zgłosił nam przy tym błąd konwersji. PostgreSQL i H2 znają też zapis = ANY(?) z tablicą.',
    40: 'Skoro nie ma żadnego numeru, wynik jest znany bez bazy. IN () w PostgreSQL i MySQL to błąd składni, choć H2 je przyjmuje. Usunięcie warunku oddałoby wszystkich, czyli dokładnie odwrotność.',
    41: 'Ważne, co sklejasz, a nie czym. Tutaj doklejasz własny, stały napis ze znakiem ?, a miasto trafia na listę wartości. StringBuilder sam niczego nie zabezpiecza, więc cudzego tekstu do niego nie wkładaj.',
    42: 'Apostrof kończy tekst w SQL, więc przy sklejaniu od razu psuje składnię. Błąd 500 po jego wpisaniu prawie zawsze oznacza dziurę. Kropka, spacja i myślnik są w wartości zwykłymi znakami.',
    43: 'Brakujący indeks spowalnia, ale nie daje błędów składni, a uczciwy klient nie wpisuje UNION. Skoro zapytania w ogóle się psują, sklejanie gdzieś jest. Znajdź to miejsce, zanim zrobi to automat.',
    44: 'WAF przegląda żądania i rozpoznaje znane wzory ataków, więc nietypowy zapis przejdzie. Daje czas na poprawkę, ale przyczyna zostaje w kodzie. Potraktuj go jak plaster, a nie leczenie.',
    45: 'Parametr zamyka dziurę, a logi powiedzą, czy ktoś już z niej skorzystał. Jeśli wyciekły dane osobowe, RODO daje zwykle 72 godziny na zgłoszenie do urzędu. Wyłączenie logów zniszczyłoby ślady.',
    46: 'Liczy się zgoda, a nie pora, narzędzie ani dobre zamiary. Ćwicz na własnej bazie albo w miejscach do nauki, np. OWASP Juice Shop. Niektóre firmy dają zgodę w programach bug bounty, na opisanych warunkach.',
    47: 'Tekst zapytania się nie zmienia, więc bazie wystarczy przeanalizować go raz. Sklejone zapytania są za każdym razem inne i cała praca zaczyna się od nowa. Prawa i tak są sprawdzane.',
    48: 'LocalDate pasuje do typu DATE i nie zależy od zapisu dnia i miesiąca. Tekst „03.04” może znaczyć marzec albo kwiecień. Wartość nadal idzie jako parametr, więc jest też bezpiecznie.',
    49: 'Porównanie z NULL daje „nie wiadomo”, a WHERE przepuszcza tylko prawdę. Nie zobaczysz więc nawet wierszy bez miasta. Do nich potrzebny jest osobny warunek: miasto IS NULL.',
    50: 'Budowa polecenia została taka sama, więc to nie wstrzyknięcie. Znak % ma jednak w LIKE specjalne znaczenie i pasuje do wszystkiego. Na dużej tabeli takie szukanie potrafi mocno obciążyć bazę.',
    51: 'Gdybyś zaczął od %, dodane przez Ciebie wykrzykniki zostałyby potem podwojone i wzorzec by się zepsuł. Najpierw więc !, potem % i _. Zwykłym znakiem ! przestał być przez ESCAPE.',
    52: 'EXECUTE ze sklejonym napisem ma tę samą dziurę, tylko przeniesioną z Javy do bazy. Procedurę wywołuj przez CallableStatement ze znakiem ?, a w jej środku też używaj parametrów.',
    53: 'Skrótu nie da się odszyfrować, bo nie ma do niego klucza. Można tylko zgadywać hasła i porównywać wyniki. Wolny skrót z solą, np. bcrypt, mocno to utrudnia, ale słabe hasło i tak ktoś trafi.',
    54: 'Dziury SQL tu nie ma, bo oba pola są parametrami. Wyciek tabeli odda jednak wszystkie hasła od razu. Trzymaj skrót: pobierz go po loginie i porównaj w Javie, np. przez bcrypt.',
    55: 'Atakujący dowiaduje się, jak nazywa się tabela i że jego apostrof zepsuł SQL. Pokaż zwykłe zdanie, a szczegóły zostaw w logu. Potem napraw sklejanie, bo samo ukrycie błędu nie wystarczy.',
    56: 'Tekst x\' OR 1=1 -- ma 13 znaków, więc zmieści się w prawie każdym polu. Limit w HTML da się dodatkowo ominąć. Limity warto mieć z innych powodów, ale przed sklejaniem nie chronią.',
    57: 'Panel ma zwykle największe prawa, więc dziura jest tam najgroźniejsza. Zaufana osoba też może stracić hasło. Poza tym parametr to zwykła poprawność: nazwisko O\'Neil ma się po prostu zapisać.',
    58: 'Całego warunku nie da się podać jako wartości, więc WHERE ? odpada. Wycinanie słów zawsze coś przepuści. Jeśli już musi być dowolny SQL, to na osobnym koncie do odczytu i na kopii danych.',
    59: 'Enum ma zamkniętą listę wartości, więc alarm jest fałszywy, ale oceniaj każdy osobno. Krótki komentarz oszczędzi pytań następnej osobie. Wyłączone narzędzie przepuściłoby prawdziwą dziurę.',
    60: 'format wkleja e-mail w miejsce %s, zanim baza cokolwiek zobaczy. Wynik jest taki sam jak przy plusie, concat i StringBuilderze. Nie szukaj więc samego plusa, tylko cudzego tekstu w treści SQL.',
    61: 'Blok tekstowy ułatwia tylko pisanie długich napisów, a formatted wkleja wartość jak zwykły plus. Taki blok świetnie nadaje się do SQL ze znakami ?. Wartości zostaw metodom setString() i setInt().',
    62: 'Stała napisana przez Ciebie jest częścią polecenia i nikt z zewnątrz na nią nie wpływa. Indeks działa tak samo z ? i bez. Parametr jest dla tego, co przychodzi z zewnątrz albo się zmienia.',
    63: 'Zapytanie do MongoDB też ma swoją budowę i cudzy tekst może ją zmienić, np. dodać operator „różne od”. Nazywa się to NoSQL Injection. Zasada zostaje ta sama: dane osobno, polecenie osobno.',
    64: 'Adres „8.8.8.8 & del plik” może w powłoce systemu uruchomić drugi program. To wstrzyknięcie poleceń. Podaj argumenty jako osobną listę w ProcessBuilder i najpierw sprawdź adres.',
    65: 'Ta grupa jest na liście od pierwszego wydania. Obejmuje też wstrzyknięcia poleceń systemu, a od 2021 roku także XSS. Wspólna przyczyna to cudzy tekst czytany jak polecenie.',
    66: 'Baza i sterownik wykonają wszystko, co im wyślesz, bo nie znają Twoich zamiarów. Administrator może ograniczyć prawa konta, a więc tylko skutki. Budowę zapytania widzi i kontroluje autor metody.',
    67: 'Log czyta więcej osób niż bazę i zwykle leży dłużej. Hasło zapisane w nim jest równie groźne jak wyciek tabeli. Wartości z takiego podglądu nie wklejaj też do kodu jako gotowego zapytania.',
    68: 'Znak nowej linii kończy wpis, a reszta wygląda jak następny, prawdziwy. Śledczy uwierzy, że admin się zalogował. Zamieniaj znaki nowej linii albo zapisuj log jako JSON, który sam je oznacza.',
    69: 'Zamiast miliona wierszy wycieknie najwyżej sto na jedno żądanie. To tylko spowalnia, bo można pytać wiele razy, ale daje czas na alarm. Przy okazji limit chroni pamięć serwera.',
    70: 'Zwykły adres działa tak samo z parametrem i ze sklejaniem, więc taki test niczego nie wykryje. Atak zwróci zero wierszy tylko przy parametrze. Gdy ktoś wróci do sklejania, test od razu padnie.',
    71: 'Groźny jest dopiero wtedy, gdy trafi do treści polecenia. W naszej próbie zapisaliśmy go w H2 jako imię klienta i tabela została na miejscu. Dla parametru to tekst jak każdy inny.',
    72: 'O\'Neil zmieni się w ONeil i klient słusznie zgłosi błąd, a atak 5 OR 1=1 przejdzie, bo nie ma apostrofu. Parametr zostawia tekst bez zmian i chroni w obu przypadkach, więc nic nie trzeba czyścić.',
    73: 'W SELECT COUNT(*) FROM klienci nie ma żadnej zmiennej, więc nie ma czego wstrzyknąć. Zalogowany użytkownik też może atakować. Wielu i tak pisze zawsze PreparedStatement, żeby się nie zastanawiać.',
    74: 'Nazwy tabeli nie podasz przez ?, a rok z adresu to na początku zwykły tekst. Po zamianie na int z zakresu 2020–2030 niczego już nie wstrzyknie. Lepsza jest jednak jedna tabela z kolumną z datą.',
    75: 'To ten sam problem co z apostrofem: tekst nazwa" DESC, "id zamknie cudzysłów i dopisze swoje. Są funkcje do cytowania nazw, ale własna lista jest prostsza i odrzuca też kolumny, których nie wolno pokazać.',
    76: 'Dopisuje NULL tyle razy, aż błąd zniknie, bo NULL pasuje do każdego typu. Baza przy złej liczbie zgłasza błąd, np. 21S02 w H2, i sama podpowiada, że trzeba próbować dalej. Automat robi to w kilka sekund.',
    77: 'Nawet udany atak nie zmieni wtedy cen ani nie zajrzy do tabeli klientów, bo baza odmówi. To zasada najmniejszych uprawnień: konto ma tyle praw, ile potrzebuje do swojej pracy, i ani jednego więcej.',
    78: 'Dane nie stają się bezpieczne przez to, że leżały w bazie. Parametr w pierwszym zapytaniu chronił tylko pierwsze zapytanie. To atak drugiego rzędu, więc każde polecenie musi mieć własne parametry.',
    79: 'Wiek 200 to zły sens, ale bezpieczny SQL. O\'Neil to dobry sens, a bez parametru psuje zapytanie. Jedno nie zastąpi drugiego, więc sprawdzaj dane na serwerze i podawaj je przez ?.',
    80: 'Nie trzeba wtedy oceniać, skąd zmienna pochodzi ani czy ma apostrof. Tekst zaufany dziś jutro może przyjść z formularza. Prosta reguła bez wyjątków daje mniej decyzji i mniej pomyłek.',
    81: 'Podajesz kolumnę i wartość osobno, więc biblioteka wie, co jest czym, i wstawia ?. Dlatego pasuje do filtrów, które mogą być puste. Uważaj na metody przyjmujące czysty SQL w tekście.',
    82: 'Spring zamienia nazwy na ? i pilnuje kolejności, a listę w IN (:ids) sam rozpisze na kilka znaków. Ochrona jest więc ta sama, tylko łatwiej się nie pomylić. Mapa zawiera wartości, nie kawałki SQL.',
    83: 'Plus zadziałał, zanim JdbcTemplate dostał tekst, i biblioteka nie odróżni Twojej części od cudzej. Mapper też tu nie pomoże, bo czyta gotowy wynik. Podaj wartość osobno: query("… = ?", mapper, city).',
    84: 'O\'Connor nie może założyć konta, bo jego apostrof psuje sklejone zapytanie. Takie zgłoszenie potraktuj jak alarm bezpieczeństwa, a nie drobną usterkę. Mała pula i wolna strona mają inne przyczyny.',
    85: 'Skopiowany klucz działa dalej, nawet gdy dziury już nie ma. Zmiana nazwy tabeli i restart nie cofną wycieku. Najlepiej w ogóle nie trzymać takich sekretów w zwykłej tabeli, tylko w magazynie sekretów.',
    86: 'Szyfrowanie chroni przed podsłuchem po drodze, a treść żądania przygotowuje sam nadawca. Serwer odszyfruje atak tak samo jak każdy inny tekst. Kłódka w przeglądarce nic więc nie mówi o SQL.',
    87: 'Pomylił się klient, więc odpowiedź to 400, a nie 500, które oznacza awarię serwera. Integer.parseInt rzuci NumberFormatException. Złap go i pokaż jasny komunikat, zanim w ogóle użyjesz bazy.',
    88: 'Każda część ma inne zadanie: parametry chronią wartości, lista chroni nazwy, a małe prawa ograniczają szkody. Dodaj, że ? nie działa dla nazw kolumn. To odróżnia zrozumienie od wyuczonej regułki.',
    89: 'Podaj przykład sortowania po wybranej kolumnie i cudzego zamówienia pod zmienionym numerem. Oba wymagają osobnego rozwiązania. Usuwania apostrofów nie dodawaj, bo tylko zepsuje nazwiska.',
    90: 'Tam atakujący dotrze najłatwiej i najszybciej, bez żadnego konta. Wiek pliku i długość zapytania nic nie mówią o ryzyku. Równolegle włącz w budowaniu projektu regułę, która nie wpuści nowych sklejeń.',
    91: 'Sklejanie wychodzi na jaw nawet przy zwykłych danych: w naszej próbie WHERE id = 1 dało błąd 90116, a WHERE id = ? zadziałało. Trzeba wtedy usunąć z zapytań także własne stałe, więc to surowe ustawienie.',
    92: 'W H2 i w PostgreSQL zwykłe Statement dopuszcza kilka poleceń, a sterownik MySQL domyślnie nie. Tam, gdzie to nie przejdzie, zostaje UNION. Samo czytanie cudzych danych i tak wystarczy na katastrofę.',
    93: 'H2 odrzuciło nam ? w tym miejscu, bo czekało na nazwę. Polecenia zmieniające budowę bazy zwykle nie przyjmują parametrów. Wzór [a-z][a-z0-9_]{0,30} przepuści tylko litery, cyfry i podkreślenie.',
    94: 'Przyczyna to mieszanie poleceń z danymi i tylko ta zmiana ją usuwa. Krótszy limit, ukryty błąd i zapora utrudniają atak albo ograniczają skutki. Warto je mieć, ale dopiero po naprawie.',
    95: 'Parametr niczego nie wykonał ani nie zmienił, zapisał znak po znaku. Sprawdziliśmy to w H2. Dalej uważaj na raporty, które mogłyby skleić taki tekst z nowym zapytaniem.',
    96: 'Przy zakazach musisz przewidzieć każdy pomysł atakującego, a wystarczy, że o jednym zapomnisz. Przy zgodach wystarczy znać własne potrzeby. Listę trzeba czasem uzupełnić, gdy dojdzie nowa kolumna.',
    97: 'Przykład ma pokazać jedną rzecz, więc autor pominął zabezpieczenia. Sam link w komentarzu dziury nie zamknie. Tak samo czytaj kod podpowiedziany przez narzędzia AI, zanim trafi do projektu.',
    98: 'Baza nie zgaduje brakującej wartości i odmawia wykonania. W H2 to błąd 90012 z numerem brakującego parametru. Numeracja zaczyna się od 1, a nie od 0, i stąd bierze się wiele takich pomyłek.',
    99: 'Tylko w pierwszym x nigdy nie wchodzi do treści polecenia. W drugim myli nazwa metody, w trzecim formatted wkleja tekst, a w czwartym usunięcie apostrofów nie ochroni liczby i zepsuje nazwisko.',
    100: 'Tego podziału pilnuje znak zapytania. Tam, gdzie nie działa, czyli przy nazwach kolumn i tabel, wybierasz z własnej listy. Małe firmy też są atakowane, bo automaty sprawdzają wszystkie strony po kolei.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: co naprawdę trafiło do bazy', t: 'Bierzemy cztery wpisane teksty i wypisujemy gotowe zapytanie po sklejeniu, a obok liczbę wierszy. Baza jest nasza, w pamięci, z trzema wymyślonymi klientami.\n\n1. **Zwykły adres**: jeden klient, wszystko gra. Taki test przechodzi i usypia czujność.\n2. **`o\'brien@x.pl`**: uczciwy klient i błąd składni. To pierwszy sygnał, że kod skleja. Ktoś obcy też go zauważy.\n3. **`x\' OR \'1\'=\'1`**: warunek jest teraz zawsze prawdziwy i wychodzą wszyscy trzej.\n4. **`x\' UNION SELECT …`**: na miejscu imion pojawiają się hasła z innej tabeli.\n5. **Z parametrem** każdy z tych tekstów jest po prostu adresem, którego nikt nie ma. O’Brien znajduje się bez kłopotu.\n\nZwróć uwagę na punkt drugi. Jeden test z apostrofem w nazwisku wykrywa tę dziurę, zanim zrobi to ktoś inny.', k: String.raw`import java.sql.*;

static String wynik(ResultSet r) throws SQLException {
    List<String> imiona = new ArrayList<>();
    while (r.next()) imiona.add(r.getString(1));
    return imiona.toString();
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE klienci (imie VARCHAR(20), email VARCHAR(40))");
    s.execute("INSERT INTO klienci VALUES ('Ala', 'ala@x.pl'), ('Conor', 'o''brien@x.pl'), ('Ewa', 'ewa@x.pl')");
    s.execute("CREATE TABLE konta (haslo VARCHAR(20))");
    s.execute("INSERT INTO konta VALUES ('skrot-1'), ('skrot-2')");

    for (String wpisane : List.of("ala@x.pl", "o'brien@x.pl", "x' OR '1'='1", "x' UNION SELECT haslo FROM konta --")) {
        String sklejone = "SELECT imie FROM klienci WHERE email = '" + wpisane + "'";
        System.out.println(sklejone.substring(sklejone.indexOf("email")));
        try (ResultSet r = s.executeQuery(sklejone)) {
            System.out.println("  sklejone:   " + wynik(r));
        } catch (SQLException e) {
            System.out.println("  sklejone:   błąd " + e.getSQLState());
        }
        try (PreparedStatement p = c.prepareStatement("SELECT imie FROM klienci WHERE email = ?")) {
            p.setString(1, wpisane);
            try (ResultSet r = p.executeQuery()) {
                System.out.println("  z parametrem: " + wynik(r));
            }
        }
    }
}
// email = 'ala@x.pl'
//   sklejone:   [Ala]
//   z parametrem: [Ala]
// email = 'o'brien@x.pl'
//   sklejone:   błąd 42000
//   z parametrem: [Conor]
// email = 'x' OR '1'='1'
//   sklejone:   [Ala, Conor, Ewa]
//   z parametrem: []
// email = 'x' UNION SELECT haslo FROM konta --'
//   sklejone:   [skrot-1, skrot-2]
//   z parametrem: []`,
    grafika: { plik: 't-jaka-obrona', svg: ['tabele', { title: 'Które zagrożenie, która obrona', alt: 'Tabela pięciu zagrożeń. Wartość z formularza chroni parametr. Nazwę kolumny chroni własna lista. Cudze zamówienie chroni warunek na właściciela. Skrypt w opisie chroni zabezpieczenie przy wyświetlaniu. Wyciek haseł łagodzi skrót.', note: 'Parametr rozwiązuje jeden problem. Pozostałe potrzebują własnych zabezpieczeń.', tables: [{ name: 'Zagrożenie i obrona', cols: ['zagrożenie', 'parametr pomaga', 'właściwa obrona'], rows: [['wartość z formularza', 'tak', 'znak ?'], ['nazwa kolumny w ORDER BY', 'nie', 'lista dozwolonych nazw'], ['numer cudzego zamówienia', 'nie', 'warunek na właściciela'], ['skrypt w opisie produktu', 'nie', 'zabezpieczenie przy wyświetlaniu'], ['wykradziona tabela haseł', 'nie', 'skrót, np. bcrypt']], cell: { '0,1': 'ok', '1,1': 'no', '2,1': 'no', '3,1': 'no', '4,1': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: test, który pilnuje całej aplikacji', t: 'Zamiast sprawdzać ręcznie, piszemy test. Ma listę dziwnych tekstów i podaje je każdej metodzie, która przyjmuje coś z zewnątrz. Uruchamiaj go na własnej aplikacji i własnej bazie testowej.\n\n1. **Trzy metody do sprawdzenia**: bezpieczne szukanie, szukanie zapomniane przez kogoś w raporcie i sortowanie z listą nazw.\n2. **Cztery teksty** są tak dobrane, że żaden nie pasuje do prawdziwych danych. Uczciwa metoda powinna oddać pustą listę albo czytelną odmowę.\n3. **Objaw pierwszy**: metoda oddała wiersze, choć nie powinna.\n4. **Objaw drugi**: błąd składni SQL (grupa 42). Znaczy, że tekst zmienił budowę zapytania.\n5. **`IllegalArgumentException`** jest w porządku. Metoda sama odmówiła.\n6. **Konto bez praw.** Aplikacja łączy się kontem, które umie tylko czytać. Nawet udany atak nie usunie tabeli. To druga zapora, a nie zamiennik pierwszej.', k: String.raw`import java.sql.*;

interface Szukanie { List<String> szukaj(Connection c, String tekst) throws SQLException; }

static List<String> lista(ResultSet r) throws SQLException {
    List<String> wynik = new ArrayList<>();
    while (r.next()) wynik.add(r.getString(1));
    return wynik;
}

static List<String> bezpieczne(Connection c, String tekst) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("SELECT nazwa FROM produkty WHERE nazwa = ?")) {
        p.setString(1, tekst);
        try (ResultSet r = p.executeQuery()) { return lista(r); }
    }
}

static List<String> zapomnianyRaport(Connection c, String tekst) throws SQLException {
    try (PreparedStatement p = c.prepareStatement("SELECT nazwa FROM produkty WHERE nazwa = '" + tekst + "'");
         ResultSet r = p.executeQuery()) {                       // PreparedStatement, a i tak sklejone
        return lista(r);
    }
}

static final Map<String, String> SORT = Map.of("nazwa", "nazwa", "cena", "cena DESC");

static List<String> posortowane(Connection c, String tekst) throws SQLException {
    String kolumna = SORT.get(tekst);
    if (kolumna == null) throw new IllegalArgumentException("nieznane sortowanie");
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("SELECT nazwa FROM produkty ORDER BY " + kolumna)) {
        return lista(r);
    }
}

static Set<String> sprawdz(Connection c, Szukanie metoda) {
    Set<String> objawy = new TreeSet<>();
    for (String tekst : List.of("'", "x' OR 'a'='a", "x' UNION SELECT 'obcy' --", "nazwa; DROP TABLE produkty")) {
        try {
            if (!metoda.szukaj(c, tekst).isEmpty()) objawy.add("oddała cudze wiersze");
        } catch (IllegalArgumentException e) {
            // sama odmówiła: dobrze
        } catch (SQLException e) {
            objawy.add(e.getSQLState().startsWith("42") ? "tekst zmienił zapytanie" : "błąd " + e.getSQLState());
        }
    }
    return objawy;
}

try (Connection sa = DriverManager.getConnection("jdbc:h2:mem:test", "sa", ""); Statement s = sa.createStatement()) {
    s.execute("CREATE TABLE produkty (nazwa VARCHAR(40), cena INT)");
    s.execute("INSERT INTO produkty VALUES ('szal', 40), ('buty', 90)");
    s.execute("CREATE USER aplikacja PASSWORD 'tylko-test'");
    s.execute("GRANT SELECT ON produkty TO aplikacja");
    Map<String, Szukanie> metody = new LinkedHashMap<>();
    metody.put("szukanie", (c, t) -> bezpieczne(c, t));
    metody.put("raport", (c, t) -> zapomnianyRaport(c, t));
    metody.put("sortowanie", (c, t) -> posortowane(c, t));
    try (Connection aplikacja = DriverManager.getConnection("jdbc:h2:mem:test", "aplikacja", "tylko-test")) {
        metody.forEach((nazwa, metoda) -> {
            Set<String> objawy = sprawdz(aplikacja, metoda);
            System.out.println(nazwa + ": " + (objawy.isEmpty() ? "w porządku" : objawy));
        });
        try (Statement zly = aplikacja.createStatement()) {
            zly.execute("DROP TABLE produkty");
        } catch (SQLException e) {
            System.out.println("DROP z konta aplikacji: odmowa");
        }
        System.out.println("cena: " + posortowane(aplikacja, "cena"));
    }
}
// szukanie: w porządku
// raport: [oddała cudze wiersze, tekst zmienił zapytanie]
// sortowanie: w porządku
// DROP z konta aplikacji: odmowa
// cena: [buty, szal]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Błąd 500 dla nazwiska O\'Neil.** Kod skleja SQL. Napraw od razu, zanim zauważy to ktoś obcy.\n- **W logu zapytania z `OR 1=1`, `UNION` albo `--`.** Ktoś sprawdza aplikację. Zobacz, czy dostał wyniki.\n- **`PreparedStatement` jest, a skaner i tak zgłasza dziurę.** W tekście zapytania zostało sklejanie.\n- **Sortowanie z `?` nie działa.** Baza widzi stały tekst, a nie kolumnę.\n- **Zapytanie z `\'?\'` nie znajduje nic.** Znak w apostrofach to zwykły pytajnik.\n- **Hibernate, a dziura jest.** Zapytanie HQL też można skleić. Używaj parametrów `:nazwa`.\n- **Tekst zapisany poprawnie psuje raport następnego dnia.** Raport skleja wartości z własnej tabeli.' },
];
