// 08/17 widoki: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'To samo długie zapytanie jest w pięciu miejscach aplikacji. Zmienia się definicja „opłaconego zamówienia” i ktoś poprawia cztery z nich. Widok trzyma takie zapytanie w bazie, pod jedną nazwą.\n\nPo tej lekcji będziesz umieć:\n\n- utworzyć widok, zmienić go i bezpiecznie usunąć,\n- pokazać komuś tylko część kolumn i wierszy,\n- wyjaśnić, czemu widok nie przyspiesza zapytania,\n- zdecydować, kiedy lepszy jest widok zmaterializowany.' },
    2: { t: '`CREATE VIEW oplacone AS SELECT …` zapisuje samo zapytanie, bez wyników. Potem piszesz `SELECT * FROM oplacone` jak do tabeli, a baza wykonuje zapisane zapytanie na obecnych danych. Nowe opłacone zamówienie pojawi się w widoku od razu.\n\nWynikają z tego dwie rzeczy. Widok zajmuje tyle miejsca, ile jego tekst, nawet nad miliardem wierszy. A koszt złączeń płacisz przy każdym odczycie od nowa, bo poprzedniego wyniku nikt nie zapamiętał. Kto chce płacić raz, a czytać wiele razy, potrzebuje widoku zmaterializowanego.' },
    3: { t: 'Przez okno widać podwórko takie, jakie jest teraz. Okno niczego nie przechowuje. Może być małe i pokazywać tylko kawałek. Zdjęcie podwórka obejrzysz szybciej, ale pokazuje chwilę, w której je zrobiono. Takim zdjęciem jest widok zmaterializowany: czyta się go błyskawicznie, tylko ktoś musi co jakiś czas zrobić nowe.' },
    4: { t: 'Zapytanie do widoku zawsze kończy się w tabeli. Usunięcie widoku nie kasuje więc żadnych danych, a zmiana w tabeli jest widoczna przy następnym odczycie, bez odświeżania:' },
    5: { t: 'Widok można filtrować, łączyć i grupować jak tabelę. Osoba od raportów nie musi wiedzieć, że pod spodem są dwie tabele ani że anulowane zamówienia trzeba pominąć. Ta reguła jest zapisana raz. Z zewnątrz widać tylko kolumny wymienione w `SELECT` widoku, więc `stan` nie da się już użyć w filtrze:' },
    6: { t: 'Osoba z raportów dostaje dostęp do widoku, a nie do tabeli. Widok czyta tabelę z prawami swojego właściciela, dlatego zadziała, choć sama osoba tabeli nie otworzy. Ochronę daje właśnie brak prawa do tabeli, a nie samo pominięcie kolumny:' },
    7: { t: 'Baza wkleja jego definicję w Twoje zapytanie i dopiero całość układa w plan. Dzięki temu warunek dopisany na zewnątrz często trafia do środka i korzysta z indeksu tabeli. Są wyjątki: po `GROUP BY` albo funkcji okna baza musi czasem policzyć wszystko i dopiero potem odrzucić zbędne wiersze:' },
    8: { t: 'Definicję podmieniasz przez `CREATE OR REPLACE`, a nadane uprawnienia zostają. Po `DROP` i ponownym utworzeniu trzeba je nadać od nowa. Zanim zmienisz tabelę, sprawdź, kto z niej korzysta: baza odmówi usunięcia kolumny, której używa widok. Listę widoków podaje też JDBC:' },
    10: { t: '- Widok nie przyspiesza zapytania, tylko je skraca w zapisie.\n- Widok na widoku na widoku ukrywa dziesięć złączeń, także tych, których nie potrzebujesz.\n- `SELECT *` w widoku zapamiętuje kolumny z dnia utworzenia.\n- Zapis przez widok działa tylko dla prostych widoków i nie w każdej bazie. Przy `GROUP BY` i `DISTINCT` nie wiadomo, który wiersz zmienić.\n- Widok zmaterializowany pokazuje stare dane, dopóki go nie odświeżysz.\n- Ukrycie kolumny nic nie daje, jeśli ktoś ma prawo czytać tabelę.\n- `ORDER BY` w widoku nie gwarantuje kolejności na zewnątrz.' },
    11: { t: 'Wiersz tego widoku powstał z dwóch tabel. Przy zapisie baza nie wie, czy dodać nowego klienta, czy znaleźć istniejącego, więc odmawia. Drugi przykład myli inaczej: gwiazdka wygląda jak „wszystko, także w przyszłości”, a została zamieniona na listę kolumn w chwili tworzenia widoku:' },
    12: { t: 'Zapisuj do tabeli, a widok pokaże zmianę przy następnym odczycie. Kolumny wypisuj po nazwie. Od razu widać wtedy, co widok obiecuje odbiorcom, a przy odtwarzaniu nie wycieknie przypadkiem nowa, poufna kolumna:' },
    14: { t: 'Widok to nazwane zapytanie, zawsze ze świeżymi danymi i bez przyspieszenia. Trzyma jedną definicję w jednym miejscu i pozwala pokazać tylko część tabeli. Widok zmaterializowany zapisuje wynik: czyta się szybko, ale starzeje się do następnego odświeżenia. Kolumny wypisuj jawnie, zapisuj do tabel, a definicje widoków trzymaj w migracjach razem z resztą schematu.' },
  },
  o: {
    41: { D: 'Czy użytkownik ma prawo do tabeli źródłowej?' },
    47: { A: 'Dla odświeżenia indeksów' },
    55: { A: 'Zapis przez widok nie ma transakcji', C: 'Widok gubi wartości NULL' },
    56: { B: 'Indeks pod starą nazwą' },
    57: { C: 'Sprawdzić datę utworzenia widoku' },
    63: { A: 'Z Connection.getSchema()' },
    69: { A: 'CREATE OR REPLACE w nocy' },
    83: { B: 'Czy ma tyle kolumn, co tabela' },
    91: { B: 'Tabela nie może mieć WHERE' },
    95: { C: 'Spis treści' },
    97: { C: 'Brak indeksu na kolumnie' },
    99: { B: 'SELECT * i regulamin pracy' },
  },
  w: {
    1: 'Pytasz go jak tabelę, a baza za każdym razem wykonuje jego SELECT. Kopii danych nie ma, więc nie ma też co się zestarzeć. Usunąć go wolno w każdej chwili, tabele zostaną.',
    2: 'Dlatego zawsze pokazuje świeże dane, ale też za każdym razem płacisz za złączenia. Kopię trzyma dopiero widok zmaterializowany. Podobna nazwa sprawia, że te dwa łatwo pomylić.',
    3: 'Zmiana reguły w jednym miejscu od razu działa we wszystkich raportach. Przy ośmiu kopiach ktoś poprawi siedem. Szybkość się nie zmieni, a indeksy nadal zakładasz sam na tabelach.',
    4: 'Baza wkleja definicję w Twoje pytanie i robi te same złączenia co bez widoku. Krótszy zapis wygląda na szybszy, i stąd pomyłka. Przyspiesza indeks albo widok zmaterializowany.',
    5: 'Widok nie wymienia pensji, a do tabeli ta osoba nie ma prawa. Oba warunki są potrzebne: bez odebrania praw do tabeli każdy ominie widok jednym SELECT. Niczego się tu nie szyfruje.',
    6: 'Wiersz „Ala 80” powstał z kilku zamówień i nie wiadomo, które z nich zmienić, by wyszło 100. Podobnie jest z DISTINCT. Przez prosty widok z jednej tabeli część baz pozwala zapisywać.',
    7: 'Wiersz widoku to dokładnie jeden wiersz tabeli, więc baza wie, co zmienić. H2 wymaga wyzwalacza INSTEAD OF. Test na H2 może więc odrzucić coś, co na produkcji działa.',
    8: 'Pod warunkiem, że wiersz spełnia WHERE z definicji i transakcja jest zatwierdzona. Niczego nie trzeba odświeżać, bo widok przy każdym pytaniu czyta tabelę. REFRESH dotyczy zmaterializowanych.',
    9: 'Znika sama definicja, a dane w tabelach zostają. DROP TABLE na widoku zgłosi błąd, a DELETE próbowałby usuwać wiersze z tabeli pod spodem. To duża różnica przy pomyłce.',
    10: 'Dla zapytania nie ma znaczenia, czy po FROM stoi tabela, czy widok. Uważaj na długie łańcuchy: trudno wtedy zobaczyć, ile tabel czyta jedno pytanie, i łatwo zrobić te same złączenia dwa razy.',
    11: 'Warunek z definicji działa zawsze, choć w Twoim zapytaniu go nie widać. Zamówienie 1 jest dopiero nowe, więc go brakuje. Zostają 2 i 3.',
    12: 'Zamówienie 1 zostało opłacone, a widok czyta tabelę na nowo, więc widzi już trzy. Wynik 2 dałby widok zmaterializowany, który zapamiętał stan z chwili utworzenia.',
    13: 'Baza łączy oba warunki: opłacone i Ala. Zostaje zamówienie za 30. To za 50 jest dopiero nowe, więc widok go nie pokazuje, nawet jeśli o nim nie pamiętasz.',
    14: 'Z zewnątrz widać tylko kolumny wymienione w SELECT widoku, a tu jest samo nr. To, że definicja używa stan w środku, nie wystarcza. Filtrować widok wolno, ale po jego kolumnach.',
    15: 'Widok zwija zamówienia do jednego wiersza na klienta: 50 + 30 i 20. Nie ma tu warunku na stan, więc nowe zamówienie też się liczy. Suma jest liczona od nowa przy każdym odczycie.',
    16: 'Pierwszy widok liczy sumy 80 i 20, a drugi zostawia te od 50. WHERE działa na sumie, bo dla drugiego widoku razem to już zwykła kolumna. Bez widoku potrzebne byłoby HAVING.',
    17: 'Pokazuje wynik zapisany przy tworzeniu, gdy były trzy zamówienia. Zamówienie Ewy jest w tabeli, ale zdjęcie zrobiono wcześniej. REFRESH dałby 4.',
    18: 'REFRESH liczy zapytanie od nowa i podmienia zapisany wynik, więc widzi już czwarte zamówienie. Baza nie robi tego sama po każdym INSERT. Do następnego odświeżenia liczba znów stoi.',
    19: 'Gwiazdka została zamieniona na listę kolumn w chwili tworzenia widoku, a wtedy były dwie. Kolumna w tabeli jest, tylko widok o niej nie wie. Podmień definicję z jawną listą.',
    20: 'Bez telefonu definicja widoku przestałaby działać, więc baza odmawia. Najpierw zmień widok przez CREATE OR REPLACE, potem usuń kolumnę. Pusta tabela niczego tu nie zmienia.',
    21: 'CREATE OR REPLACE podmienił warunek, a stary zniknął, nie dodał się do nowego. Od 30 zł są zamówienia 1 i 3. Stan już się nie liczy, dlatego nowe zamówienie też wchodzi.',
    22: 'W tabeli jest „ Ala ” ze spacjami, a widok pokazuje „ala”. Danych w tabeli nie zmienia. Szukanie po takiej kolumnie nie użyje jednak zwykłego indeksu na imie.',
    23: 'DROP VIEW kasuje definicję, a nie dane. Wszystkie trzy zamówienia zostają, także te, których widok nie pokazywał. Zepsują się tylko zapytania, które używały jego nazwy.',
    24: 'Widoki i tabele mają wspólną przestrzeń nazw, więc nie nazwiesz widoku tak jak istniejącej tabeli. Do zmiany służy CREATE OR REPLACE. Dzięki temu nikt nie nadpisze widoku niechcący.',
    25: 'UNION ALL zostawia wszystkie wiersze, także dwa takie same z różnych lat: 2 + 2. Samo UNION dałoby 3, bo skleiłoby obie siedemdziesiątki, choć to dwa różne zamówienia.',
    26: 'WITH znika razem z zapytaniem, a kroki nadal mają nazwy. Widok zostaje w bazie i ktoś będzie musiał o nim pamiętać przy każdej zmianie tabeli. Dla jednego użycia to zbędny ciężar.',
    27: 'Po zmianie reguły poprawiasz jedno miejsce. Komentarz ani e-mail nie zmienią ośmiu zapytań. Różnice między kopiami wychodzą zwykle dopiero wtedy, gdy dwa raporty podają inne liczby.',
    28: 'Inaczej baza testowa i produkcyjna będą się różnić i nikt nie zauważy. W repozytorium widać też, kto i kiedy zmienił regułę. Widok to część schematu, tak jak tabela.',
    29: 'Flyway porównuje sumę kontrolną pliku. Migracje R są powtarzalne, więc pasują do CREATE OR REPLACE VIEW, i idą po wszystkich migracjach V. Zwykłe V uruchamiają się raz.',
    30: 'Po odtworzeniu widoku może też nagle ujawnić poufną kolumnę, którą ktoś dodał miesiąc wcześniej. Zabronione nie jest, dlatego łatwo je zostawić. Lista nazw mówi odbiorcy, czego się spodziewać.',
    31: 'Kolejność obiecuje tylko zewnętrzne ORDER BY. W widoku ma sens razem z LIMIT, bo wybiera, które wiersze zostaną. Na małej tabeli wszystko wygląda na posortowane i to usypia czujność.',
    32: 'Zamówienie z trzema pozycjami staje się trzema wierszami i suma rośnie trzykrotnie. Ustal, co oznacza jeden wiersz widoku, i zapisz to w komentarzu. REFRESH dotyczy innych widoków.',
    33: 'Definicja widoku nie przyjmuje parametrów. Filtr z zewnątrz działa tak samo szybko, bo baza przesuwa go do środka. Widok na każdą datę to setki obiektów do pilnowania.',
    34: 'W widoku został jeden wiersz z sumą wszystkiego, więc maja nie ma już z czego wybrać. Grupuj w widoku po miesiącu, wtedy można go wybrać. Szczegółów z sumy nie da się odzyskać.',
    35: 'Filtr przed oknem zmieniłby numery wierszy, więc baza nie zawsze może go przesunąć. Uda się, gdy klient jest w PARTITION BY. Inaczej liczy całość i odrzuca prawie wszystko.',
    36: 'Dzięki temu WHERE klient = ? na widoku użyje indeksu tabeli, a zbędne wiersze w ogóle nie zostaną wczytane. Nie zawsze się udaje: przeszkadza LIMIT, okno i część grupowań.',
    37: 'Plan rozwija definicję i pokazuje, co baza naprawdę czyta. Często okazuje się, że niewinna nazwa kryje sześć tabel. Zwykły widok nie ma daty odświeżenia, bo nic nie przechowuje.',
    38: 'Płacisz za cały łańcuch, choć korzystasz z ułamka. Czasem baza usunie zbędny LEFT JOIN, ale nie zawsze. Zobacz plan i w razie potrzeby napisz prostsze zapytanie do samej tabeli.',
    39: 'Widok nie ma danych, więc nie ma czego indeksować. Indeks tabeli i tak zadziała przez widok. Zmaterializowany już może mieć własny indeks, bo ma własne wiersze.',
    40: 'Np. ranking sprzedaży odświeżany co godzinę: liczysz raz, a czytają tysiące osób. Dla dziesięciu wierszy szkoda zachodu. Saldo konta tak trzymane pokazywałoby nieprawdę.',
    41: 'Obie liczby mogą być prawdziwe, tylko z różnych chwil. Pokazuj na raporcie „dane z godziny 6:00”, a zgłoszeń będzie mniej. Dopiero gdy odświeżenie było przed chwilą, szukaj błędu w definicji.',
    42: 'Zwykłe odświeżenie zakłada blokadę, która zatrzymuje także odczyt. Przy minucie liczenia strona stoi minutę. CONCURRENTLY pozwala czytać stare dane w trakcie, ale samo trwa dłużej.',
    43: 'Po nim baza rozpoznaje, które wiersze się zmieniły, i podmienia tylko te. Indeks musi obejmować wszystkie wiersze, bez warunku WHERE. Aplikacja działa cały czas, po to jest ta opcja.',
    44: 'Np. pg_cron albo @Scheduled w aplikacji. Baza sama tego nie robi, więc zapomniane odświeżanie oznacza raport sprzed miesiąca, bez żadnego błędu. Oracle umie odświeżać przy COMMIT.',
    45: 'ShedLock lub blokada doradcza w PostgreSQL wybierze jedną. Inaczej druga czeka na pierwszą i liczy to samo jeszcze raz. Ta sama sekunda w obu tylko pogorszy sprawę.',
    46: 'Usuwasz i wstawiasz podsumowanie w jednej transakcji i zapisujesz czas. Transakcja jest ważna: bez niej ktoś zobaczy pustą tabelę. Zwykły widok liczyłby wszystko przy każdym pytaniu.',
    47: 'Zwrot z wczoraj zmienia wczorajszą sumę, a dopisywanie tylko dzisiejszego dnia tego nie zauważy. Podsumowanie powoli rozjedzie się z prawdą. Kilka dni wstecz to tani margines.',
    48: 'Widok sięga do tabeli prawami tego, kto go utworzył, i dlatego nadaje się do ukrywania kolumn. Od wersji 15 można to odwrócić opcją security_invoker, a wtedy liczą się prawa czytającego.',
    49: 'Definicja nie zna zalogowanej osoby, zna tylko wpisaną piątkę. To gotowy wyciek danych. Potrzebny filtr w aplikacji albo zabezpieczenia wierszy (RLS), które sprawdzają, kto pyta.',
    50: 'Błąd w kodzie nadal może przeczytać tabelę, bo konto ma do niej prawo. Widok nie szyfruje i nie chroni przed wstrzyknięciem SQL. Konto powinno mieć tylko potrzebne prawa.',
    51: 'Pełny numer w ogóle nie opuszcza bazy. CSS tylko go zasłania, a w kodzie strony nadal jest. Przy maskowaniu w każdym raporcie osobno wystarczy jeden zapomniany.',
    52: 'Zmiana zapisała się w tabeli, ale wiersz nie spełnia już WHERE widoku. Wygląda, jakby zniknął zaraz po poprawce. WITH CHECK OPTION odrzuciłby taką zmianę.',
    53: 'Pilnuje, by przez „nowe zamówienia” nikt nie zapisał opłaconego. Działa w PostgreSQL i MySQL dla widoków, przez które można zapisywać. Zapisów prosto do tabeli nie sprawdza.',
    54: 'Zamiast zwykłego zapisu uruchamia się Twój kod, w którym opisujesz, co zrobić z każdą z tabel. Zwykle prościej zapisać wprost do nich. Klucz główny na widoku tego nie załatwi.',
    55: 'Czytający nie musi szukać definicji, by wiedzieć, która tabela się zmieni. Mniej zależy też od tego, jaka to baza, bo reguły zapisu przez widoki się różnią. Transakcje działają tak samo.',
    56: 'Czyta te same dane, a program nie zauważy różnicy. Kopia rozjechałaby się po pierwszym zapisie. Po miesiącu widok można usunąć. Sprawdź tylko, czy stary program nie zapisuje.',
    57: 'Np. pg_stat_statements pokaże, czy ktoś o niego pyta. Zbieraj dane przez cały miesiąc, bo raport miesięczny działa raz. Można też na dzień zmienić mu nazwę, bo łatwo to cofnąć.',
    58: 'PostgreSQL chroni odbiorców, którzy liczą na dotychczasowe kolumny. Trzeba użyć DROP VIEW i CREATE VIEW, najlepiej w jednej transakcji. Pamiętaj potem o uprawnieniach.',
    59: 'Nowy widok to dla bazy nowy obiekt, choć nazwa jest ta sama, i nikt nie ma do niego praw. GRANT trzeba powtórzyć. OR REPLACE je zachowuje. Dane w tabelach są nietknięte.',
    60: 'CASCADE znaczy „usuń też wszystko, co od tego zależy”. Widok bez tabeli nie ma czego czytać. Bez CASCADE baza odmówi i wypisze zależności, a to przydatne ostrzeżenie.',
    61: 'PostgreSQL pamięta kolumnę, a H2 tekst zapytania, w którym stoi stara nazwa. Migracja sprawdzona na jednej bazie może więc zawieść na drugiej. Testuj na tej, której używasz.',
    62: 'Baza musi rozwinąć definicję i sprawdzić kolumny, ale nie pobiera ani jednego wiersza. COUNT(*) na dużej tabeli trwałby minuty. Takie sprawdzenie łatwo dopisać do testu dla wszystkich widoków.',
    63: 'DatabaseMetaData działa podobnie w różnych bazach, a filtr typu odrzuca zwykłe tabele. ResultSetMetaData opisuje kolumny wyniku. Definicję pokaże INFORMATION_SCHEMA.VIEWS.',
    64: 'Dla Hibernate widok wygląda jak tabela. Dodaj @Immutable, bo zapis często się nie uda, i wskaż kolumnę, która jednoznacznie rozróżnia wiersze. Definicji widoku Hibernate nie pilnuje.',
    65: 'Wiersze o tym samym id uważa za jedną rzecz, więc zamiast trzech zamówień dostaniesz trzy razy pierwsze. Błędu nie ma. Dodaj do widoku klucz albo użyj klucza z kilku kolumn.',
    66: 'Nie wie, że to miał być widok, więc widzi brakującą tabelę i ją zakłada. Test przechodzi na pustych danych. Schemat z widokami lepiej zakładać migracjami.',
    67: 'Wtedy wszyscy mają tę samą regułę, także raporty spoza Javy. Dla jednego programu zapytanie w kodzie łatwiej zmienić i przetestować razem z nim. Liczba JOIN o tym nie decyduje.',
    68: 'Widok to umowa z odbiorcami, jak API: nie widzisz ich w swoim kodzie, a ich raporty się zepsują. Dodawaj kolumny, a usuwaj po uprzedzeniu. Nazw nie zmieniaj bez potrzeby.',
    69: 'Np. sprzedaz_v2. Oba działają, dopóki wszyscy nie przejdą, a w razie błędu wracasz do starego. Podmiana w nocy oznacza niespodziankę rano, gdy nikt nie pamięta, co się zmieniło.',
    70: 'Opis leży w bazie, obok widoku, i pokaże go narzędzie do przeglądania. E-mail zginie po miesiącu. Napisz, czym jest jeden wiersz i czego widok nie obejmuje, np. zwrotów.',
    71: 'Widok zachowuje stare nazwy kolumn, nawet gdy pod spodem wszystko się zmieni. Bez niego nie zmienisz kolumny, bo nie wiadomo, który arkusz przestanie działać. Szybkość jest ta sama.',
    72: 'Widok zużywa te same zasoby co zapytanie, więc raport walczy z klientami sklepu. Kopia do odczytu ma własny procesor i dysk. Może być spóźniona o sekundy, a raportowi to nie szkodzi.',
    73: 'Widok chroni tylko tych, którzy go używają. Ktoś może sięgnąć do tabeli i zapomnieć o warunku. Dobrze, gdy ukryte wiersze są wyjątkiem opisanym w jednym, znanym miejscu.',
    74: 'Każdy wiersz to błąd do wyjaśnienia, więc pusto znaczy: dane się zgadzają. Można go sprawdzać codziennie i wysłać powiadomienie, gdy coś się pojawi. To testy, które działają na produkcji.',
    75: 'UNION usuwa jednakowe wiersze, więc mógłby zgubić dwa różne zamówienia bez numeru. Dodatkowo musi wszystko porównać, a to kosztuje. Lata się nie nakładają, więc powtórek i tak nie ma.',
    76: 'Baza wymyśla własną nazwę, inną w każdej bazie, a w widoku będą się do niej odwoływać inni. Każde wyliczenie nazwij, np. cena * sztuk AS wartosc. Część baz bez tego odmówi.',
    77: 'Liczy się przy każdym odczycie, a kolumna wiek zestarzałaby się bez Twojej zmiany. Ceną jest wolniejsze szukanie, bo indeksu na dzisiejszym wieku nie będzie. Filtruj wtedy po dacie urodzenia.',
    78: 'Taka kolumna jest zapisana w tabeli, więc można dodać na niej indeks. Widok liczy ją przy odczycie. Oba sposoby nie pozwolą, by brutto rozjechało się z netto.',
    79: 'Nowe zamówienia zobaczysz tylko w widoku. Kopia nie wie o niczym, co stało się później, i nie da się jej odświeżyć jednym poleceniem. Dobra na zapisany raport z końca roku.',
    80: 'Dobry do ręcznej analizy, bo sam po sobie sprząta. W aplikacji z pulą połączeń łatwo się na nim potknąć: raz trafisz na połączenie, które go ma, a raz na inne.',
    81: 'Baza sprawdza tylko, czy tabele i kolumny istnieją, a wierszy nie czyta. Koszt płacisz przy każdym odczycie. Zmaterializowany płaci przy tworzeniu, bo liczy wynik od razu.',
    82: 'Każdy odczyt to osobne wykonanie zapytania na danych z tej chwili. Odczytaj raz albo w jednej transakcji o odpowiednim poziomie izolacji. W widoku nic się nie zepsuło.',
    83: 'Przygotuj po jednym wierszu z każdego stanu, także zwrot i brak klienta. Widok ma zwykle mniej wierszy niż tabela, bo po to ma warunek. Zapomniany stan to najczęstszy błąd.',
    84: 'Sam przedrostek v_ mówi mało. Ważniejsze, by nazwa opisywała zawartość, np. r_sprzedaz_dzienna. Cyfra na początku i cudzysłów utrudnią każde następne zapytanie.',
    85: 'Sklejony tekst jest groźny niezależnie od tego, czy czytasz tabelę, czy widok, bo atakujący dopisze własne polecenie. Używaj znaków ? także tutaj. WHERE w definicji niczego nie zatrzyma.',
    86: 'Np. zakupy_klienta(5): numer trafia do środka, przed grupowaniem. Widok tego nie potrafi. Funkcję trudniej jednak łączyć i zoptymalizować, a jej zapis różni się między bazami.',
    87: 'Dlatego tabela musi powstać przed widokiem, a w skrypcie liczy się kolejność. To zaleta: literówka wychodzi od razu, a nie w raporcie szefa. PostgreSQL i H2 działają tu tak samo.',
    88: 'Odwrotnie niż przy tworzeniu, bo B bez A nie ma czego czytać. DROP VIEW A bez CASCADE odmówi. W jednym poleceniu można podać oba, ale to wygoda, a nie konieczność.',
    89: 'Przy odtwarzaniu baza wykona REFRESH, czyli ciężkie zapytanie. Odtwarzanie może więc trwać dłużej, niż wskazuje rozmiar pliku. Wlicz to w plan awaryjny.',
    90: 'Liczysz raz na minutę zamiast tysiąc razy. Może to być widok zmaterializowany, tabela podsumowań lub pamięć podręczna aplikacji. Ranking starszy o minutę nikomu nie zaszkodzi.',
    91: 'Dodaj, że zmiana danych w tabeli jest od razu widoczna w widoku. Wspomnij o jednej definicji i ukrywaniu kolumn. Kto mówi „widok jest szybszy”, zdradza, że go nie używał.',
    92: 'Wymiana: szybszy odczyt za starsze dane i koszt odświeżania. Podaj przykład: ranking co godzinę tak, saldo konta nie. Ostatnia odpowiedź odwraca role i łatwo ją wybrać w pośpiechu.',
    93: 'Wspomnij o wadzie: łańcuch widoków ukrywa kosztowne złączenia. Przyspieszenie to mit, a kopią zapasową widok nie jest, bo nie ma danych. Dobra odpowiedź pokazuje obie strony.',
    94: 'REFRESH dotyczy tylko widoku zmaterializowanego. Zwykły czyta tabelę za każdym razem, więc nie ma czego odświeżać. Pozostałe trzy zdania są prawdziwe.',
    95: 'Pokazuje to, co jest po drugiej stronie teraz, i samo niczego nie trzyma. Zdjęcie to widok zmaterializowany. Szuflada z kopią to CREATE TABLE … AS SELECT.',
    96: 'Widok skrócił zapis zapytania, a nie pracę bazy. Drugie uruchomienie bywa szybsze tylko dlatego, że dane są już w pamięci. Szukaj w planie czytania całej dużej tabeli.',
    97: 'Gwiazdka zapamiętała listę kolumn z dnia utworzenia. Podmień definicję przez CREATE OR REPLACE i wypisz kolumny. Brak danych pokazałby pustą kolumnę, a nie jej brak.',
    98: 'Raporty czytają cały czas, bo widok ma te same nazwy na zewnątrz. Między dodaniem a przełączeniem skopiuj dane do nowej kolumny. Usunięcia starej baza i tak odmówi, póki widok jej używa.',
    99: 'Dane, których konto nie może przeczytać, nie wyciekną przez błąd w programie. CSS tylko zasłania numer, który i tak dotarł do przeglądarki. Prośba nie jest zabezpieczeniem.',
    100: 'Jedna definicja, mniej kolumn, stałe nazwy: to jego rola. Do przyspieszania są indeksy i wyniki policzone wcześniej. Kopii zapasowej nie zastąpi, bo własnych danych nie ma.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: okno i zdjęcie obok siebie', t: 'Budujemy widok i zwykłą tabelę z tym samym wynikiem. H2 nie ma widoków zmaterializowanych, więc zdjęcie robimy sami. W PostgreSQL wystarczy `CREATE MATERIALIZED VIEW`.\n\n1. **Na początku** oba pokazują 70 zł.\n2. **Dochodzi zamówienie za 30 zł.** Widok od razu mówi 100, zdjęcie nadal 70. Nie kłamie, tylko pochodzi sprzed chwili.\n3. **Odświeżenie** to ponowne policzenie. W PostgreSQL: `REFRESH MATERIALIZED VIEW`.\n4. **Zamówienie zostaje anulowane.** Widok je pomija, bo tak mówi jego warunek. Nikt nie musiał poprawiać żadnego raportu.\n5. **Usunięcie widoku** nie rusza danych. Tabela ma dalej trzy zamówienia.\n\nPrzy zdjęciu zawsze pokazuj obok liczb godzinę, z której pochodzą. Unikniesz pytań, dlaczego raport nie zgadza się z ekranem.', k: String.raw`import java.sql.*;

static String liczba(Statement s, String sql) throws SQLException {
    try (ResultSet r = s.executeQuery(sql)) {
        r.next();
        return r.getString(1);
    }
}

static void pokaz(Statement s, String chwila) throws SQLException {
    System.out.println(chwila + ": widok " + liczba(s, "SELECT suma FROM sprzedaz")
            + ", zdjęcie " + liczba(s, "SELECT suma FROM sprzedaz_zdjecie"));
}

try (Connection c = DriverManager.getConnection("jdbc:h2:mem:okno"); Statement s = c.createStatement()) {
    s.execute("CREATE TABLE zamowienia (nr INT PRIMARY KEY, kwota INT, stan VARCHAR(20))");
    s.execute("INSERT INTO zamowienia VALUES (1, 50, 'oplacone'), (2, 20, 'oplacone')");
    s.execute("CREATE VIEW sprzedaz AS SELECT SUM(kwota) AS suma FROM zamowienia WHERE stan <> 'anulowane'");
    s.execute("CREATE TABLE sprzedaz_zdjecie AS SELECT suma FROM sprzedaz");
    pokaz(s, "start");

    s.executeUpdate("INSERT INTO zamowienia VALUES (3, 30, 'oplacone')");
    pokaz(s, "nowe zamówienie");

    s.executeUpdate("UPDATE sprzedaz_zdjecie SET suma = (SELECT suma FROM sprzedaz)");
    pokaz(s, "po odświeżeniu");

    s.executeUpdate("UPDATE zamowienia SET stan = 'anulowane' WHERE nr = 1");
    pokaz(s, "po anulowaniu");

    s.execute("DROP VIEW sprzedaz");
    System.out.println("bez widoku, zamówień w tabeli: " + liczba(s, "SELECT COUNT(*) FROM zamowienia"));
}
// start: widok 70, zdjęcie 70
// nowe zamówienie: widok 100, zdjęcie 70
// po odświeżeniu: widok 100, zdjęcie 100
// po anulowaniu: widok 50, zdjęcie 100
// bez widoku, zamówień w tabeli: 3`,
    grafika: { plik: 't-trzy-sposoby', svg: ['tabele', { title: 'Widok, zdjęcie czy tabela', alt: 'Tabela porównuje widok, widok zmaterializowany i WITH. Widok ma świeże dane i liczy przy każdym odczycie. Widok zmaterializowany czyta się szybko, ale dane są z ostatniego odświeżenia. WITH żyje tylko w jednym zapytaniu.', note: 'Świeżość albo szybkość: wybierz, co ważniejsze dla odbiorcy.', tables: [{ name: 'Porównanie', cols: ['cecha', 'widok', 'zmaterializowany', 'WITH'], rows: [['dane', 'zawsze świeże', 'z odświeżenia', 'zawsze świeże'], ['kiedy liczy', 'przy odczycie', 'przy odświeżeniu', 'w zapytaniu'], ['miejsce na dysku', 'prawie zero', 'cały wynik', 'zero'], ['własny indeks', 'nie', 'tak', 'nie'], ['kto może użyć', 'wszyscy z prawem', 'wszyscy z prawem', 'to zapytanie']], cell: { '0,1': 'ok', '0,2': 'host', '0,3': 'ok', '1,2': 'ok', '3,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: raporty bez pensji', t: 'Osoba od raportów ma widzieć imiona i działy, ale nie pensje. Zakładamy jej osobne konto i sprawdzamy, czy ochrona naprawdę działa.\n\n1. **Dwa konta.** `sa` jest właścicielem, `raporty` dostaje wyłącznie prawo do dwóch widoków.\n2. **Odczyt widoku** działa, choć to konto nie ma prawa do tabeli.\n3. **Odczyt tabeli** kończy się odmową z powodu braku uprawnień (w H2 kod 90096, w PostgreSQL 42501). Bez tego całe ukrywanie byłoby tylko wyglądem.\n4. **Zapis przez widok** też odpada, bo daliśmy samo `SELECT`.\n5. **Małe grupy.** Średnia w dziale z jedną osobą to po prostu jej pensja. Dlatego widok pokazuje tylko działy, w których są co najmniej dwie osoby. O tym wycieku łatwo zapomnieć.\n6. **Nieaktywny pracownik** nie pojawia się nigdzie, bo tak mówi warunek w widoku.\n\nTaki test trzymaj w projekcie na stałe. Ktoś kiedyś doda prawo do całej tabeli „na chwilę” i test to zauważy.', k: String.raw`import java.sql.*;

static final String ADRES = "jdbc:h2:mem:kadry";

static String sprobuj(Connection c, String sql) {
    try (Statement s = c.createStatement()) {
        if (!s.execute(sql)) return "zmienione: " + s.getUpdateCount();
        List<String> wiersze = new ArrayList<>();
        try (ResultSet r = s.getResultSet()) {
            while (r.next()) wiersze.add(r.getString(1) + " " + r.getString(2));
        }
        return wiersze.toString();
    } catch (SQLException e) {
        return "odmowa " + e.getSQLState();
    }
}

try (Connection sa = DriverManager.getConnection(ADRES, "sa", ""); Statement s = sa.createStatement()) {
    s.execute("CREATE TABLE pracownicy (imie VARCHAR(20), dzial VARCHAR(20), pensja INT, aktywny BOOLEAN)");
    s.execute("""
            INSERT INTO pracownicy VALUES ('Ala', 'sklep', 6000, TRUE), ('Olek', 'sklep', 7000, TRUE),
                                          ('Ewa', 'zarząd', 20000, TRUE), ('Jan', 'sklep', 9000, FALSE)""");
    s.execute("CREATE VIEW lista AS SELECT imie, dzial FROM pracownicy WHERE aktywny");
    s.execute("""
            CREATE VIEW srednie AS
            SELECT dzial, CAST(AVG(pensja) AS INT) AS srednia
            FROM pracownicy WHERE aktywny
            GROUP BY dzial HAVING COUNT(*) >= 2""");
    s.execute("CREATE USER raporty PASSWORD 'tylko-do-nauki'");
    s.execute("GRANT SELECT ON lista TO raporty");
    s.execute("GRANT SELECT ON srednie TO raporty");

    try (Connection raporty = DriverManager.getConnection(ADRES, "raporty", "tylko-do-nauki")) {
        System.out.println("lista:   " + sprobuj(raporty, "SELECT imie, dzial FROM lista ORDER BY imie"));
        System.out.println("średnie: " + sprobuj(raporty, "SELECT dzial, srednia FROM srednie"));
        System.out.println("tabela:  " + sprobuj(raporty, "SELECT imie, pensja FROM pracownicy"));
        System.out.println("zapis:   " + sprobuj(raporty, "DELETE FROM lista WHERE imie = 'Ala'"));
    }
    System.out.println("właściciel: " + sprobuj(sa, "SELECT imie, pensja FROM pracownicy WHERE imie = 'Ewa'"));
}
// lista:   [Ala sklep, Ewa zarząd, Olek sklep]
// średnie: [sklep 6500]
// tabela:  odmowa 90096
// zapis:   odmowa 90096
// właściciel: [Ewa 20000]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Raport pokazuje stan z wczoraj.** To widok zmaterializowany, którego nikt nie odświeżył.\n- **Widok działa coraz wolniej.** Liczy wszystko od nowa. Zobacz plan przez `EXPLAIN` i dodaj indeks na tabeli.\n- **`cannot drop column … because other objects depend on it`.** Kolumny używa widok. Najpierw zmień widok.\n- **`cannot change name of view column`.** W PostgreSQL `CREATE OR REPLACE` pozwala tylko dopisać kolumny na końcu. Usuń widok i utwórz od nowa.\n- **`permission denied` po zmianie widoku.** Po `DROP` i `CREATE` przepadły uprawnienia.\n- **Nowej kolumny nie ma w widoku.** Został utworzony z gwiazdką.\n- **Nie da się zapisać przez widok.** Ma złączenie albo grupowanie. Zapisuj do tabeli.\n- **Ktoś zna pensję kolegi mimo ukrytej kolumny.** Średnia policzona dla jednej osoby.' },
];
