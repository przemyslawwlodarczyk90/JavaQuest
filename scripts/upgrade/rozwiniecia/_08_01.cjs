// 08/01 wprowadzenie do baz danych: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Zamykasz program i lista zakupów znika, bo była tylko w pamięci. Baza danych zapisuje dane na dysku i odpowiada na pytania, na przykład „które buty kosztują mniej niż 100 zł?”. Pytania zadajesz w języku SQL. W tym rozdziale nauczysz się go od zera.\n\nPo tej lekcji będziesz umieć:\n\n- powiedzieć, co baza daje więcej niż plik,\n- utworzyć pierwszą tabelę i zadać jej pytanie,\n- przeczytać adres bazy,\n- odróżnić bazę do nauki od bazy dla klientów.' },
    2: { t: 'Baza danych to uporządkowane dane i program, który ich pilnuje. Program nazywa się DBMS, na przykład PostgreSQL. Na co dzień mówi się po prostu „baza”.\n\nCo robi za Ciebie:\n\n- szuka wśród milionów wierszy,\n- odrzuca bzdury, np. słowo „drogo” w kolumnie z ceną,\n- godzi wiele osób, które piszą naraz,\n- po awarii prądu cofa zmiany, które nie doszły do końca.\n\nW zwykłym pliku musiałbyś to wszystko napisać sam.' },
    3: { t: 'Plik jest jak szuflada z kartkami: działa, dopóki kartek jest mało i zagląda jedna osoba. Baza to magazyn z magazynierem. Mówisz: „daj buty tańsze niż 100 zł”, a nie „idź do trzeciej półki”. Magazynier sam wybiera drogę i pilnuje, żeby dwie osoby nie zabrały tej samej pary. Gdy przestawi regały, Twoje pytanie dalej brzmi tak samo.' },
    4: { t: 'W bazie relacyjnej dane leżą w tabelach. Kolumna to rodzaj informacji, a wiersz to jedna rzecz. Kolumny i ich typy ustalasz z góry, a baza ich pilnuje. Tabele łączą się numerami: zamówienie zapisuje numer klienta, a nie całe jego dane. Wynik zapytania też jest tabelą:' },
    5: { t: 'H2 to mała baza dla Javy. Nic nie instalujesz, wystarczy biblioteka, a baza działa w tym samym programie co Twój kod. Przeczytaj przykład od góry: połączenie, tabela, trzy wartości w wierszu, pytanie i pętla po wyniku:' },
    6: { t: 'Adres mówi, jaka to baza i gdzie jest. Zawsze zaczyna się od `jdbc:`, potem jest rodzaj bazy, a dalej miejsce. Jedno słowo decyduje, czy dane przetrwają: `mem` to pamięć, `file` to dysk:' },
    7: { t: 'Baza zwykle działa na innym komputerze niż aplikacja. Aplikacja jest klientem: łączy się, wysyła tekst SQL i odbiera wiersze. Każde pytanie to podróż przez sieć, więc jedno dobre pytanie jest lepsze od stu małych. Z tej samej bazy może korzystać wiele aplikacji, a jej dane nie znikają, gdy któraś z nich się wyłączy:' },
    8: { t: 'Nie ucz się tego na pamięć. Do każdego z tych słów wrócimy w osobnej lekcji. Wielkość liter w słowach SQL nie ma znaczenia, ale w danych już tak: „Radom” i „radom” to dla PostgreSQL i H2 dwa różne teksty:' },
    10: { t: '- Baza `mem` znika razem z programem. Dobra do nauki i testów, zła na dane klientów.\n- `UPDATE` albo `DELETE` bez `WHERE` rusza wszystkie wiersze.\n- Tekst w podwójnym cudzysłowie to dla bazy nazwa kolumny.\n- Bez `ORDER BY` kolejność wierszy może być dowolna.\n- H2 i PostgreSQL różnią się szczegółami. Ważne testy rób na tej bazie, której używa klient.\n- Kopia zapasowa, której nikt nie próbował odtworzyć, może nie zadziałać wtedy, gdy będzie potrzebna.' },
    11: { t: 'Ten kod działa u Ciebie, bo masz dziesięć wierszy. U klienta są cztery kłopoty naraz: baza na chwilę, hasło w kodzie, filtrowanie w Javie i połączenie, którego nikt nie zamknął:' },
    12: { t: 'Trwała baza, hasło z ustawień i filtr w SQL. Baza odda tylko zamówienia z Radomia, a znak `?` oddziela wartość od polecenia. Dzięki temu nawet dziwny tekst od klienta pozostanie zwykłym tekstem:' },
    13: { t: '- Klienci, zamówienia, pieniądze: baza relacyjna. To dobry wybór na start.\n- Dane, które można stracić, na przykład wynik na 5 minut: Redis.\n- Dokumenty o bardzo różnej budowie: MongoDB albo kolumna JSON w PostgreSQL.\n- Kto zna kogo, przez ile osób: baza grafowa, np. Neo4j.\n- Kilka ustawień jednego programu: zwykły plik.\n\nZdjęcia i filmy trzymaj w plikach, a w bazie zapisz tylko ich nazwy.' },
    14: { t: 'Baza trwale przechowuje dane w tabelach i odpowiada na pytania w SQL. Aplikacja łączy się z nią, wysyła pytanie i dostaje wiersze. Mówisz, co chcesz, a baza wybiera sposób. H2 w pamięci służy do nauki i testów, a dla klientów potrzebujesz trwałego serwera i sprawdzonej kopii zapasowej.' },
  },
  o: {
    1: { A: 'Większą pojemność tego samego dysku', C: 'Zapis danych bez używania dysku' },
    3: { A: 'Dane w plikach JSON', C: 'Dokumenty bez ustalonych pól' },
    4: { B: 'Bazę, do której nie zadaje się pytań' },
    39: { B: 'Hasło do bazy wygaśnie' },
    44: { B: 'Drugi zapis dopisze się na końcu' },
    45: { C: 'Dokończyć przelew po włączeniu prądu' },
    48: { A: 'Bo SELECT nie odczyta go z zamówienia', B: 'Bo telefon musi być kluczem głównym' },
    50: { B: 'Wyłączać bazę na czas kopii' },
    51: { C: 'Na zwykłej liście w Javie' },
    54: { C: 'Baza zwróci każdy wiersz dwa razy', D: 'Baza sama zmieni typ kolumny' },
    55: { C: 'Pętla blokuje całą tabelę' },
    56: { D: 'Lista kont i ich uprawnień do tabel' },
    59: { A: 'Wyłączyć na chwilę klucze obce', B: 'Uruchomić go nocą, gdy nie ma klientów' },
    60: { D: 'Nie, bo z nim każda baza zgłosi błąd' },
    63: { B: 'Postman' },
    65: { D: 'Działa tylko na telefonach z Androidem' },
    69: { B: 'Baza ściska stare wiersze', D: 'Baza sama kasuje najstarsze dane' },
    74: { A: 'Bo działa na osobnym serwerze' },
    79: { C: 'Zamykanie sklepu na czas raportu' },
    80: { C: 'zawsze puste', D: 'zaszyfrowane innym hasłem' },
    83: { B: 'Odczyt całej listy naraz' },
    88: { B: 'Produkcja działa na Linuksie', D: 'Produkcja ma dłuższe nazwy tabel' },
    92: { A: 'W plikach nie ma polskich znaków' },
    95: { C: 'Czy słowa SQL są wielkimi literami' },
  },
  w: {
    1: 'Plik wystarczy dla kilku ustawień. Przy zamówieniach klientów musiałbyś sam pisać szukanie, kontrolę danych i blokady. Baza ma to gotowe, ale złego pytania programisty za niego nie naprawi.',
    2: 'Litery MS to „management system”, czyli system zarządzania. PostgreSQL, MySQL i H2 to właśnie takie programy, a SQL to język, w którym się z nimi rozmawia. Potocznie na program też mówimy „baza”.',
    3: 'Kolumny i typy ustalasz z góry, a baza pilnuje, żeby dane do nich pasowały. Klucz, np. numer klienta, łączy wiersz z jednej tabeli z wierszem z innej. Luźne dokumenty to domena baz takich jak MongoDB.',
    4: 'To między innymi MongoDB i Redis. Nie zastępują tabel, tylko pasują do innych zadań. Część z nich ma nawet język podobny do SQL, dlatego „Not Only”, a nie „No”.',
    5: 'Aplikacja pyta, a baza odpowiada, tak jak klient i sprzedawca. Dla przeglądarki ta sama aplikacja jest serwerem, więc rola zależy od rozmowy. Wiele aplikacji może pytać tę samą bazę.',
    6: 'Baza to osobny program z własnym dyskiem i żyje niezależnie od aplikacji. W pamięci aplikacji były tylko kopie odczytanych wierszy. Dlatego dane trzymamy w bazie, a nie w liście w Javie.',
    7: 'Mają tabele, klucze i te same podstawowe polecenia. Różnią się szczegółami, na przykład częścią funkcji i typów. Dlatego po nauce na jednej bazie drugą poznasz szybko.',
    8: 'Nie instalujesz serwera, bo baza jest biblioteką w Twoim programie. Nadaje się przez to do nauki i szybkich testów. SQL zna normalnie, więc zapytania przydadzą się też gdzie indziej.',
    9: 'Pamięć jest szybka, ale przy restarcie, wdrożeniu lub awarii znika wszystko, co w niej było. Hasło ani mała liczba klientów tego nie zmienią. Potrzebna jest trwała baza i kopia zapasowa.',
    10: 'Bez tej opcji baza znika po zamknięciu ostatniego połączenia, więc następne zapytanie nie znajdzie tabeli. -1 znaczy „nie zamykaj sama”. Restartu programu i tak nie przetrwa.',
    11: 'WHERE sprawdza warunek osobno dla każdego wiersza. 30 jest mniejsze od 50, a 80 i 120 nie. Do wyniku trafia tylko nazwa, bo o nią prosi SELECT.',
    12: 'COUNT(*) liczy wiersze, a nie sumuje ceny. 230 to wynik SUM(cena), a 120 to MAX(cena). Te trzy funkcje łatwo pomylić, więc pytaj siebie: ile sztuk, ile razem, czy ile najwięcej.',
    13: 'MAX przegląda całą kolumnę i oddaje jedną, największą wartość. Nie powie przy tym, które to buty: do tego trzeba ORDER BY z LIMIT albo podzapytania. 230 dałaby SUM.',
    14: 'Bez dopisku sortuje rosnąco: 30, 80, 120, a więc kapcie, kalosze, sandaly. Sortować można po kolumnie, której nie ma w wyniku. DESC odwróci kolejność.',
    15: 'Najpierw baza układa buty od najdroższych, a dopiero potem obcina wynik do jednego wiersza. Samo LIMIT 1 bez sortowania dałoby przypadkowe buty. To wygodny sposób na „najdroższe” i „najnowsze”.',
    16: 'Dwie liczby całkowite dają całkowity wynik, a reszta przepada, tak samo jak w Javie. Napisz 7 / 2.0, gdy chcesz 3.5. MySQL liczy inaczej i od razu poda ułamek.',
    17: 'WHERE wybiera wiersze: numer 1 i 3 są z Radomia. SELECT wybiera kolumny, więc widać tylko imiona, choć warunek dotyczył miasta. Kolumna z warunku nie musi być w wyniku.',
    18: 'W danych H2 i PostgreSQL rozróżniają wielkość liter, więc „radom” to inny tekst. To nie błąd, tylko pusty wynik, i dlatego trudno go zauważyć. MySQL zwykle uzna oba za równe.',
    19: 'DISTINCT najpierw usuwa powtórki, a Radom występuje dwa razy, więc zostają dwa miasta. Bez niego COUNT(miasto) policzyłby wszystkie trzy wiersze. To różnica między „ilu klientów” a „z ilu miast”.',
    20: 'UPDATE bez WHERE zmienia każdy wiersz, bo nie powiedziano, które wybrać. Baza nie zapyta, czy na pewno. Tak znikają ceny w całym sklepie, więc najpierw napisz WHERE, potem resztę.',
    21: 'Warunek pasuje do jednego wiersza i tylko on znika, a z trzech zostają dwa. Bez WHERE odpowiedzią byłoby 0, bo DELETE wyczyściłby całą tabelę.',
    22: 'PRIMARY KEY pilnuje, żeby numer się nie powtórzył, więc Ala zostaje bez zmian. Baza nie zgaduje innego numeru. Gdy numery ma nadawać sama, trzeba to ustawić przy tworzeniu tabeli.',
    23: 'Podwójny cudzysłów oznacza nazwę kolumny, więc baza szuka kolumny Radom i jej nie znajduje. Tekst pisz w pojedynczym. Łatwo o tę pomyłkę po Javie, gdzie jest odwrotnie.',
    24: 'Baza dodaje 10 osobno w każdym wierszu wyniku. SELECT tylko czyta, więc ceny w tabeli zostają bez zmian. Do prawdziwej podwyżki potrzebny byłby UPDATE.',
    25: 'GROUP BY robi jedną grupę na każde miasto, a COUNT liczy wiersze w grupie. Radom ma dwóch klientów, więc jest jeden wiersz z liczbą 2, a nie dwa wiersze. ORDER BY ustawia miasta po kolei.',
    26: 'Pojedynczy apostrof zakończyłby tekst po literze O. Podwojony znaczy: „to zwykły znak”. W Javie nie musisz o tym myśleć, gdy używasz ? w PreparedStatement.',
    27: 'Brak wyników to pusta tabela, a nie błąd ani NULL. W Javie rows.next() od razu da false i pętla się nie wykona. Inaczej jest z MAX: ono dla zera wierszy oddałoby NULL.',
    28: 'BETWEEN bierze też oba końce, więc 80 i 120 pasują. To skrót od cena >= 80 AND cena <= 120. Kto myśli „pomiędzy”, spodziewa się pustego wyniku.',
    29: 'Kolumna idzie w dół: samo miasto dla wszystkich klientów. Jeden klient to wiersz, a jego miasto to jedna komórka na przecięciu. Nowy klient dodaje wiersz, a nowy rodzaj danych kolumnę.',
    30: 'Drogę wybiera baza: raz przejrzy całą tabelę, a raz użyje indeksu. Dzięki temu po dodaniu indeksu to samo pytanie działa szybciej, a Ty nie zmieniasz ani słowa.',
    31: 'Często wygląda na uporządkowane, bo baza czyta wiersze tak, jak leżą. Po zmianach albo z indeksem ta droga się zmieni. Jeśli kolejność jest ważna, zawsze pisz ORDER BY.',
    32: 'SELECT możesz powtarzać bez obaw o dane. INSERT dodaje, UPDATE zmienia, a DELETE usuwa. Dlatego kontu, które tylko robi raporty, daje się samo prawo SELECT.',
    33: 'Nazwa w adresie jest taka sama, ale każdy program ma swoją pamięć i swoją bazę. Drugi nawet nie wie, że pierwsza istnieje. Do wspólnych danych potrzebny jest osobny serwer.',
    34: 'Port to numer drzwi, za którymi czeka program. 3306 to MySQL, a 80 i 8080 to strony WWW. Numer można zmienić w ustawieniach, więc przy błędzie połączenia sprawdź go w pierwszej kolejności.',
    35: 'Po // stoi komputer, po dwukropku port, a po ukośniku nazwa bazy. „postgresql” mówi, jaki to rodzaj bazy. Na jednym serwerze może być wiele baz, np. dla sklepu i dla testów.',
    36: 'Sama Java nie umie rozmawiać z żadną bazą. Każda dostarcza bibliotekę, czyli sterownik, który trzeba dopisać np. w Mavenie. Złe hasło dałoby inny błąd, bo do logowania w ogóle nie doszło.',
    37: 'Nikt nie odebrał połączenia pod tym adresem, więc do SQL w ogóle nie doszło. Zwykle baza nie wystartowała, port jest inny albo w kontenerze wpisano localhost. Zapytanie sprawdzaj dopiero potem.',
    38: 'Kod czyta wiele osób, trafia na wiele komputerów, a z historii Gita trudno coś usunąć. Prywatne repozytorium też bywa udostępniane. Hasło w ustawieniach zmienisz bez zmiany programu.',
    39: 'Liczba połączeń jest ograniczona, a każde niezamknięte zajmuje miejsce. Program działa godzinami i nagle nie może się połączyć. Użyj try-with-resources, które zamknie je także po wyjątku.',
    40: 'Baza czyta milion wierszy, sieć je przewozi, a Java prawie wszystkie wyrzuca. WHERE zostawi w bazie to, czego nie potrzebujesz. Przy dziesięciu wierszach w testach tego nie zauważysz.',
    41: 'Jedna osoba, kilka wartości, brak wyszukiwania: baza byłaby tu przesadą. Zamówienia, konta i stan magazynu czyta i zmienia wiele osób naraz, a tam potrzebna jest kontrola.',
    42: 'Pamięć jest szybka, ale mniejsza i łatwiej ją stracić. Gdy wynik zniknie, policzysz go od nowa z głównej bazy. Faktury i umowy muszą mieć trwałe miejsce, bo nie ma ich skąd odtworzyć.',
    43: 'Zna ją większość programistów, a transakcje pilnują zamówień i pieniędzy. Pięć baz to pięć rzeczy do pilnowania w nocy. Kolejną dołóż dopiero wtedy, gdy wiesz, czego pierwsza nie umie.',
    44: 'Obie otworzyły tę samą wersję, a druga zapisała całość bez zmian pierwszej. Nikt nie dostał żadnego ostrzeżenia. Baza potrafi ustawić takie zmiany w kolejce albo zgłosić konflikt.',
    45: 'Pieniądze zeszły z jednego konta, a na drugie nie doszły, więc połowa jest gorsza niż nic. To zadanie transakcji: albo obie zmiany, albo żadna. Baza zrobi to sama przy starcie.',
    46: 'Dwa wiersze o tym samym numerze nie przejdą, więc „klient 7” to zawsze jedna osoba. Szukanie po nim jest szybkie, bo baza tworzy dla niego indeks. Kolejności wyniku klucz nie gwarantuje.',
    47: 'Typ kolumny to pierwsza ochrona przed bzdurami: wiersz nie zostanie dodany. Tekst „55” H2 zamieni na liczbę, ale z „drogo” się nie da. W pliku takie słowo wyszłoby dopiero przy sumowaniu.',
    48: 'Klient zmienia numer, a w starych zamówieniach zostaje poprzedni i nie wiadomo, który jest dobry. Zamówienie przechowuje więc tylko numer klienta. Telefon poprawiasz wtedy w jednym miejscu.',
    49: 'Zobaczysz, czy baza czyta całą tabelę, czy używa indeksu, i ile wierszy się spodziewa. Sam EXPLAIN niczego nie poprawia, ale mówi, gdzie szukać. Zaczynaj od niego przy wolnym zapytaniu.',
    50: 'Plik kopii może być pusty albo uszkodzony i dowiesz się o tym w najgorszej chwili. Odtwórz ją czasem na próbę. Trzymaj ją też w innym miejscu, bo awaria dysku zabrałaby jedno i drugie.',
    51: 'H2 przyjmie część zapytań, które PostgreSQL odrzuci, i odwrotnie, więc zielony test może kłamać. Pomaga Testcontainers, które uruchamia bazę na czas testu. Danych klientów do testów nie bierz.',
    52: 'Im mniej kont, tym mniej dróg do wycieku i do przypadkowego DELETE. Aplikacja też nie powinna łączyć się jako administrator. Praca w firmie nie jest powodem, żeby widzieć dane klientów.',
    53: 'Boty próbują haseł bez przerwy na każdym otwartym porcie. Baza ma rozmawiać tylko z aplikacją, a nie ze światem. Programista, który musi zajrzeć, łączy się przez VPN albo tunel.',
    54: 'Baza dostaje jeden tekst i nie wie, która część pochodzi od klienta. To SQL Injection. Wartości podawaj przez ? w PreparedStatement, wtedy zostają danymi, nawet jeśli wyglądają jak polecenie.',
    55: 'Samo szukanie trwa ułamek milisekundy, ale każda podróż do bazy i z powrotem np. 2 ms. Dwieście razy to już 400 ms. Zapytaj raz o wszystkie potrzebne wiersze.',
    56: 'To plan budynku, a nie to, co w nim leży. Zmieniaj go skryptami trzymanymi razem z kodem, np. przez Flyway. Każdy programista i serwer dostanie wtedy te same tabele.',
    57: 'Stare wiersze musiałyby mieć w niej NULL, a tego właśnie zabraniasz, więc baza odmówi. Najprościej podać DEFAULT. W pustej tabeli ta sama zmiana przejdzie, dlatego u Ciebie działa.',
    58: 'Przed zatwierdzeniem pomógłby ROLLBACK. Po nim wierszy już nie ma i zostaje kopia, a restart niczego nie przywróci. Tylko kopia, którą ktoś wcześniej próbował odtworzyć, daje pewność.',
    59: 'SELECT pokaże dokładnie te wiersze, które znikną, i niczego nie zepsuje. Potem zamień początek na DELETE i uruchom go w transakcji. Gdy liczba się nie zgodzi, zrobisz ROLLBACK.',
    60: 'Jedno polecenie wysyłasz jako jeden tekst, więc baza wie, gdzie jest koniec. W konsoli możesz wpisać kilka i średnik je rozdziela. Niektóre sterowniki, np. Oracle, średnika na końcu nie lubią.',
    61: 'Słowa SQL nie rozróżniają wielkości liter, a duże to tylko zwyczaj, który ułatwia czytanie. Nie dotyczy to danych: tam „Radom” i „radom” to dwa różne teksty.',
    62: 'Baza pomija resztę linii za dwoma minusami. // znasz z Javy, a <!-- z HTML. Dłuższą uwagę, także na kilka linii, zamkniesz między /* i */.',
    63: 'DBeaver pokazuje tabele, wiersze i wykonuje zapytania na wielu bazach. IntelliJ w wersji płatnej ma podobne okno Database. Pliku bazy nie otwieraj notatnikiem, bo jego format zna tylko sama baza.',
    64: 'Telefon nie ma serwera bazy, bo dane są dla jednej aplikacji i mają działać bez sieci. SQLite to jeden plik i biblioteka, więc pasuje idealnie. SQL jest w niej prawie taki sam.',
    65: 'SQLite działa wewnątrz programu i pisze do jednego pliku. Tabele i SELECT ma jak każda baza relacyjna. Jest świetna dla jednej aplikacji, a przy wielu piszących naraz lepszy jest serwer.',
    66: 'Git widzi pliki, a nie zawartość bazy, więc zmiana została na jednym komputerze. U kolegi program padnie na braku kolumny. Zapisz zmianę jako skrypt w projekcie, wtedy każdy ją dostanie.',
    67: 'Laptop można zgubić albo zostawić w pociągu i mamy wyciek, który trzeba zgłosić. Nowy sprzęt tego nie zmienia. Do testów wystarczą dane wymyślone, byle było ich dość dużo.',
    68: '65 536 to stary limit Excela, a nie bazy. Tabela może być ogromna i nadal szybka, jeśli zapytanie ma dobry indeks. Bez niego nawet milion wierszy potrafi zwolnić stronę.',
    69: 'Baza nie ma gdzie dopisać nowych danych ani dziennika zmian, więc odmawia, a czasem w ogóle staje. Sama niczego nie skasuje, i dobrze. Ustaw alarm o wolnym miejscu, zanim do tego dojdzie.',
    70: 'Baza wstaje kilka sekund, więc pierwsza próba trafia w pustkę. Kilka prób z krótką przerwą wystarcza. W Dockerze pomaga też healthcheck, bo samo „kontener działa” nie znaczy „baza gotowa”.',
    71: 'Otwarcie nowego połączenia to sieć, logowanie i pamięć na serwerze, więc trwa długo. Pula pożycza gotowe i odbiera je z powrotem po close(). W Springu robi to HikariCP.',
    72: '5 × 30 to 150, a miejsc jest 100, więc część prób skończy się błędem „za dużo połączeń”. Baza sama nie doda reszty ani nie podzieli po równo. Policz to przed zwiększeniem liczby kopii.',
    73: 'Następny test policzy klientów i dostanie o jednego więcej, choć jego kod jest dobry. Wynik zależy wtedy od kolejności testów. Czyść dane po teście albo cofaj transakcję.',
    74: 'Każdy test zaczyna od pustej bazy i nie przeszkadza innym, więc mogą działać naraz. Po teście nie ma czego sprzątać. Pamiętaj tylko, że to nie jest dokładnie ta baza, której używa klient.',
    75: 'Milion wierszy zostaje w bazie, a do Javy idzie sam wynik. Pętla dałaby to samo, tylko po przewiezieniu wszystkiego przez sieć. SUM na kolumnie DECIMAL niczego nie zaokrągla.',
    76: 'DOUBLE zapisuje 0.10 tylko w przybliżeniu i przy sumowaniu gubi drobne części groszy. DECIMAL(10,2) trzyma dokładnie dwa miejsca po przecinku. W Javie odpowiada mu BigDecimal.',
    77: 'Hasło było dobre i tabela istnieje, bo inaczej komunikat byłby inny. Brakuje tylko prawa. Nadaj wyłącznie potrzebne, np. GRANT SELECT, zamiast robić z aplikacji administratora.',
    78: 'Hibernate łatwo robi sto zapytań tam, gdzie wystarczy jedno, i sam o tym nie powie. Zobaczysz to dopiero, gdy przeczytasz SQL z logu. Raporty często i tak trzeba napisać ręcznie.',
    79: 'Raport czyta miliony wierszy i zabiera głównej bazie dysk oraz procesor. Na kopii nikomu nie przeszkadza, bo klienci używają głównej. Prostsze wyjście na początek: uruchamiać go w nocy.',
    80: 'Zmiany dochodzą na kopię z małym opóźnieniem. Klient, który właśnie coś zmienił, może jeszcze widzieć starą wartość. Tuż po zapisie czytaj więc z głównej bazy.',
    81: 'Kopia pokazuje stan z chwili, gdy ją zrobiono, i późniejszy DELETE jej nie dotyczy. To ważne przy prośbie klienta o usunięcie danych: ustal, jak długo żyją kopie, i napisz to w odpowiedzi.',
    82: 'Wiek zmienia się sam, więc jutro liczba w bazie może być nieprawdą. Z daty policzysz go zawsze. Zapisuj fakty, które się nie starzeją, a resztę wyliczaj.',
    83: 'Żeby znaleźć sandały, baza musi rozcinać każdy tekst, a liczenie sztuk jest jeszcze gorsze. Każdy produkt daj do osobnego wiersza w osobnej tabeli. Odczyt całej listy nadal będzie prosty.',
    84: 'Nawet jedna liczba to tabela 1 × 1. Dlatego w Javie także dla COUNT(*) wołasz rows.next(), zanim odczytasz wartość. Wynik jest tylko na chwilę i niczego nie zapisuje na dysku.',
    85: 'Na początku stoisz przed pierwszym wierszem, a nie na nim, więc nie ma czego czytać. Pierwsze next() przechodzi na pierwszy wiersz. Zero byłoby gorsze, bo wyglądałoby jak prawdziwa cena.',
    86: 'Dla bazy to nie błąd: pytanie było dobre, tylko nic nie pasuje. 404 to kod HTTP i baza go nie zna. Dopiero aplikacja zamienia brak wiersza na 404 dla przeglądarki.',
    87: 'Stara wersja nie wie o nowej kolumnie i działa dalej, a przy zapisie baza wpisze wartość domyślną. Zmiana nazwy albo usunięcie od razu by ją zatrzymały. Sprzątaj dopiero po wdrożeniu.',
    88: 'Przy stu wierszach nawet zły sposób jest szybki, a przy milionach brak indeksu od razu widać. Porównaj liczbę wierszy w obu bazach i sprawdź EXPLAIN na produkcyjnej.',
    89: 'Każdy dokument może mieć inne pola i nie trzeba setki pustych kolumn. Pieniądze i dużo powiązań to mocna strona tabel. PostgreSQL też ma kolumnę JSON, więc często nie trzeba drugiej bazy.',
    90: 'Nie dotyka żadnej tabeli i niczego nie zmienia, więc możesz pytać tak co kilka sekund. Odpowiedź znaczy, że działa sieć, logowanie i sama baza. Używają tego pule połączeń i kontrole stanu.',
    91: 'Baza to zbiór danych, np. „sklep”, a DBMS to program, np. PostgreSQL, który może pilnować wielu takich baz. Na co dzień jednym słowem nazywa się oba, ale tu pytają o różnicę.',
    92: 'Podaj przykład: dwie osoby zapisują ten sam plik i jedna zmiana ginie. Dodaj też, kiedy plik jest dobry: ustawienia, zdjęcia, dziennik. Java czyta pliki bez kłopotu, więc to nie o nią chodzi.',
    93: 'Pokaż przykład: zamówienia w PostgreSQL, a krótkie wyniki w Redis. „Zawsze” brzmi jak odpowiedź bez zastanowienia. Rozmówca chce usłyszeć, o co zapytasz: jakie dane, ile i jak będą czytane.',
    94: 'Kolejność gwarantuje tylko ORDER BY. Bez niego baza oddaje wiersze tak, jak jej wygodnie, i zwykle przypadkiem wygląda to na id. Pozostałe trzy zdania są prawdziwe.',
    95: 'To dziura, przez którą można odczytać wszystko, więc jest pilniejsza niż styl. Szukaj znaku + obok SELECT i WHERE. Potem sprawdź, czy połączenia są w try-with-resources.',
    96: 'Zły ORDER BY zmienia kolejność, a pełny dysk daje błędy zapisu, ale nic nie znika. Sprawdź adres: jdbc:h2:mem zostawione w ustawieniach produkcji daje dokładnie taki objaw.',
    97: 'Przy złym haśle nie byłoby nawet połączenia, a tu baza odpowiedziała. Często to inna baza albo inny schemat, np. pusta kopia do testów. Wypisz adres połączenia, ale bez hasła.',
    98: 'Bez połączenia nie ma jak wysłać pytania, a wynik działa tylko do zamknięcia. try-with-resources wykona ostatni krok za Ciebie, także wtedy, gdy po drodze poleci wyjątek.',
    99: 'Excel też jest dobry, dopóki pracuje w nim jedna osoba. Kłopot zaczyna się od pliku „klienci_ostateczny_2”. Zapytaj, kto i jak często zmienia dane, zanim zaproponujesz większe narzędzie.',
    100: 'O dysk, kolejność czytania i blokady martwi się ona, a nie Ty. W następnych lekcjach nauczysz się zadawać coraz lepsze pytania. Pamięć programu zostaw na dane potrzebne przez chwilę.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: co zostaje po zamknięciu', t: 'Dwa razy robimy to samo: tworzymy tabelę, zapisujemy buty, zamykamy połączenie i łączymy się ponownie. Różni się tylko jedno słowo w adresie.\n\n1. **`mem`**: baza żyje, dopóki ktoś jest połączony. Po zamknięciu znika razem z tabelą, więc drugie połączenie widzi pustą bazę. Stąd komunikat o braku tabeli.\n2. **`file`**: H2 zapisuje dane do pliku. Drugie połączenie otwiera ten sam plik i znajduje buty.\n3. **Plik na dysku** ma końcówkę `.mv.db`. Tworzy go sama baza, nie musisz go wcześniej zakładać.\n4. **Kod błędu** `42S04` to krótki opis kłopotu wspólny dla wielu programów: „nie ma takiej tabeli”. Kod jest pewniejszy niż tekst komunikatu, bo tekst zmienia się między wersjami i językami.', k: String.raw`import java.sql.*;

static String sprawdz(String adres) throws SQLException {
    try (Connection c = DriverManager.getConnection(adres); Statement s = c.createStatement()) {
        s.execute("CREATE TABLE buty (nazwa VARCHAR(40))");
        s.execute("INSERT INTO buty VALUES ('kalosze')");
    }                                                         // połączenie zamknięte
    try (Connection c = DriverManager.getConnection(adres); Statement s = c.createStatement();
         ResultSet r = s.executeQuery("SELECT nazwa FROM buty")) {
        r.next();
        return "są " + r.getString("nazwa");
    } catch (SQLException e) {
        return "błąd " + e.getSQLState();
    }
}

Path folder = Files.createTempDirectory("sklep");
System.out.println("mem:  " + sprawdz("jdbc:h2:mem:sklep"));
System.out.println("file: " + sprawdz("jdbc:h2:file:" + folder.resolve("sklep").toAbsolutePath()));
try (Stream<Path> pliki = Files.list(folder)) {
    System.out.println("na dysku: " + pliki.map(p -> p.getFileName().toString()).toList());
}
// mem:  błąd 42S04
// file: są kalosze
// na dysku: [sklep.mv.db]`,
    grafika: { plik: 't-co-przetrwa', svg: ['tabele', { title: 'Co przetrwa', alt: 'Tabela czterech adresów bazy. Zwykłe mem znika po zamknięciu ostatniego połączenia. mem z DB_CLOSE_DELAY znika po końcu programu. file przetrwa ponowne uruchomienie, ale nie awarię dysku. Osobny serwer także przetrwa ponowne uruchomienie.', note: 'Awarię dysku przetrwa tylko kopia zapasowa w innym miejscu.', tables: [{ name: 'Cztery adresy', cols: ['adres', 'zamknięte połączenie', 'koniec programu', 'awaria dysku'], rows: [['h2:mem', 'znika', 'znika', 'znika'], ['h2:mem;DB_CLOSE_DELAY=-1', 'zostaje', 'znika', 'znika'], ['h2:file', 'zostaje', 'zostaje', 'znika'], ['postgresql', 'zostaje', 'zostaje', 'znika']], cell: { '0,1': 'no', '0,2': 'no', '0,3': 'no', '1,1': 'ok', '1,2': 'no', '1,3': 'no', '2,1': 'ok', '2,2': 'ok', '2,3': 'no', '3,1': 'ok', '3,2': 'ok', '3,3': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: lista zakupów', t: 'Wracamy do listy zakupów z początku lekcji. Program dodaje rzeczy, odhacza kupione i liczy, ile jeszcze wydasz. Wszystkie pięć poleceń ze ściągi jest tu użyte naprawdę.\n\n1. **Tabela** ma trzy informacje o rzeczy: nazwę, cenę i to, czy jest już w koszyku.\n2. **Metoda `zmien`** wykonuje każde polecenie, które coś zmienia, i oddaje liczbę ruszonych wierszy. Zero to ważna wiadomość: masła nie było na liście.\n3. **Znaki `?`** oddzielają wartości od polecenia. Dlatego rzecz o nazwie `sok \'100%\'` nie psuje zapytania, choć ma w środku cudzysłowy.\n4. **Sumę liczy baza**, a nie pętla w Javie.\n5. **`ORDER BY`** daje stałą kolejność na liście.', k: String.raw`import java.sql.*;

static int zmien(Connection c, String sql, Object... wartosci) throws SQLException {
    try (PreparedStatement p = c.prepareStatement(sql)) {
        for (int i = 0; i < wartosci.length; i++) p.setObject(i + 1, wartosci[i]);   // numery od 1
        return p.executeUpdate();
    }
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:zakupy")) {
    zmien(c, "CREATE TABLE zakupy (nazwa VARCHAR(40) PRIMARY KEY, cena INT, kupione BOOLEAN DEFAULT FALSE)");
    for (var rzecz : Map.of("chleb", 6, "ser", 14, "sok '100%'", 9).entrySet()) {
        zmien(c, "INSERT INTO zakupy (nazwa, cena) VALUES (?, ?)", rzecz.getKey(), rzecz.getValue());
    }
    System.out.println("odhaczone: " + zmien(c, "UPDATE zakupy SET kupione = TRUE WHERE nazwa = ?", "chleb"));
    System.out.println("odhaczone: " + zmien(c, "UPDATE zakupy SET kupione = TRUE WHERE nazwa = ?", "masło"));

    try (Statement s = c.createStatement();
         ResultSet r = s.executeQuery("SELECT nazwa, cena FROM zakupy WHERE NOT kupione ORDER BY nazwa")) {
        while (r.next()) System.out.println("- " + r.getString("nazwa") + ", " + r.getInt("cena") + " zł");
    }
    try (Statement s = c.createStatement();
         ResultSet r = s.executeQuery("SELECT SUM(cena) AS razem FROM zakupy WHERE NOT kupione")) {
        r.next();
        System.out.println("zostało do wydania: " + r.getInt("razem") + " zł");
    }
    System.out.println("usunięte: " + zmien(c, "DELETE FROM zakupy WHERE kupione"));
}
// odhaczone: 1
// odhaczone: 0
// - ser, 14 zł
// - sok '100%', 9 zł
// zostało do wydania: 23 zł
// usunięte: 1` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **`No suitable driver found`.** Brakuje biblioteki bazy albo w adresie jest literówka.\n- **`Table "BUTY" not found`.** Baza `mem` już zniknęła albo druga ma inną nazwę.\n- **`Column "kalosze" not found`.** Tekst jest w podwójnym cudzysłowie, a powinien być w pojedynczym.\n- **Po restarcie nie ma danych.** W adresie jest `mem`.\n- **`Connection refused`.** Serwer bazy nie działa albo ma inny port.\n- **`password authentication failed`.** Serwer działa, złe jest hasło lub nazwa użytkownika.\n- **Zmieniły się wszystkie wiersze.** W `UPDATE` zabrakło `WHERE`.' },
];
