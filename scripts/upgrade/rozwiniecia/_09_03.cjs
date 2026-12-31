// 09/03 Connection: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Sklep działa rano świetnie, a w południe strona wisi. Baza się nudzi, procesor też. Okazuje się, że wszystkie połączenia są zajęte i nikt ich nie oddaje. W tej lekcji poznasz życie połączenia od otwarcia do zamknięcia i dowiesz się, czemu duże aplikacje je wypożyczają.\n\nPo tej lekcji będziesz umieć:\n\n- powiedzieć, co kosztuje otwarcie połączenia,\n- sprawdzić, czy połączenie jeszcze żyje,\n- pracować z pulą tak, żeby nic nie wyciekło,\n- policzyć, ile połączeń potrzebuje aplikacja.' },
    2: { t: 'Obiekt `Connection` to jedna otwarta rozmowa z bazą. Po drugiej stronie serwer pamięta ją jako **sesję**: kto się zalogował, jaki schemat wybrał i czy trwa transakcja. Dwie rozmowy nic o sobie nie wiedzą, nawet gdy prowadzi je ten sam program.\n\nKażde `getConnection()` daje więc nową, osobną sesję, choćby adres był identyczny. Transakcja też należy do jednej rozmowy: `commit()` na pierwszej nic nie robi na drugiej.' },
    3: { t: 'Nie kupujesz roweru na każdą przejażdżkę. Bierzesz go ze stacji, jedziesz i odstawiasz. Rowerów jest kilkanaście, a mieszkańców tysiące, bo każdy jedzie krótko. Gdy ktoś zabierze rower do domu, inni czekają na pustej stacji. Taką stacją dla połączeń jest pula.\n\nRower wraca też z cudzym ustawieniem siodełka. Połączenie tak samo: może nieść ustawienia poprzednika.' },
    4: { t: 'Zanim wyślesz pierwsze zapytanie, program i serwer muszą się przywitać: połączyć przez sieć, uzgodnić szyfrowanie i sprawdzić hasło. Przy H2 w pamięci prawie tego nie widać, bo nie ma sieci. Przy prawdziwym serwerze trwa to często dłużej niż samo zapytanie:' },
    5: { t: 'Spring Boot sam tworzy pulę HikariCP. Podajesz tylko ustawienia. Kod z `try` wygląda tak samo jak bez puli, tylko `close()` oddaje połączenie zamiast je zrywać. Limit czekania skróć: domyślne 30 sekund to dla klienta wieczność:' },
    6: { t: 'Te metody mówią, w jakim stanie jest Twoja rozmowa. Najczęściej mylone są dwie pierwsze. `isClosed()` zagląda tylko do obiektu, a `isValid()` naprawdę pyta serwer, więc tylko ona zauważy awarię:' },
    7: { t: 'Ta sama metoda `close()` znaczy co innego, zależnie od tego, skąd masz połączenie. Zasada jest jednak jedna: kto wziął, ten zamyka. Metoda, która dostała `Connection` w parametrze, zostawia je otwarte:' },
    8: { t: 'Zmiana dotyczy tylko tej jednej rozmowy. W puli może ją odziedziczyć następna osoba. HikariCP sam cofa niezatwierdzoną transakcję i przywraca autocommit oraz poziom izolacji. O strefie czasowej ustawionej przez SQL nie wie, a schemat przywraca tylko wtedy, gdy podano go w ustawieniach puli:' },
    9: { t: '- Strona, która „wisi” przy pełnej puli.\n- Błąd „Connection is not available, request timed out after 30000ms”.\n- Limit połączeń w chmurze: mała baza przyjmuje ich kilkadziesiąt.\n- Przerwana sieć w nocy i pierwszy klient rano z błędem.\n- Rekrutacja: „po co pula?”, „jak dobrać jej wielkość?”, „czy `Connection` można dzielić między wątki?”.' },
    10: { t: '- Po `close()` nie wolno używać połączenia ani niczego, co z niego powstało.\n- Drugie `close()` jest bezpieczne i nic nie robi.\n- `isClosed()` nie wykryje, że serwer padł.\n- Jedno połączenie dla wielu wątków miesza transakcje.\n- Rozmowa z innym serwerem w środku trzyma połączenie bez potrzeby.\n- Wątek, który trzyma jedno połączenie i prosi o drugie, może zablokować całą pulę.\n- Większa pula rzadko pomaga. Często tylko przenosi kolejkę do bazy.' },
    11: { t: 'Metoda oddaje wynik, którego nie da się już przeczytać. Blok `try` zamyka połączenie tuż po `return`, a razem z nim polecenie i wynik. Kompilator nie ostrzeże, a błąd pojawi się dopiero u wywołującego:' },
    12: { t: 'Przepisz wiersze, zanim blok się skończy. Połączenie wraca do puli po kilku milisekundach, a wywołujący dostaje zwykłą listę i nie musi nic wiedzieć o bazie:' },
    13: { t: 'Metody, których używa się najczęściej. Ustawienia zmieniaj na początku pracy, a transakcję zawsze kończ przez `commit()` albo `rollback()`, zanim oddasz połączenie. Pod metodami prosty rachunek: przy wdrożeniu przez chwilę działają stare i nowe kopie, więc licz je podwójnie:' },
    14: { t: '- Skrypt, import, ćwiczenie: jedno połączenie z `DriverManager`.\n- Strona i serwis: zawsze pula.\n- Długi raport: osobna, mała pula, żeby nie zabierał miejsca klientom.\n- Tysiące krótkich zadań w chmurze: dodatkowy pośrednik, np. PgBouncer.\n\nGdy baza startuje razem z aplikacją, np. w Dockerze, ponawiaj łączenie z rosnącą przerwą i limitem prób. Złego hasła nie ponawiaj, bo samo się nie poprawi.' },
    15: { t: 'Połączenie jest drogie w otwarciu, ma własny stan i służy jednej osobie naraz. W aplikacji wypożyczasz je z puli na krótko i oddajesz przez `close()`. Gdy strona wisi, sprawdź, kto trzyma połączenia i co robi w tym czasie. Zwykle pomaga krótsza praca, a nie większa pula.' },
  },
  o: {
    1: { A: 'Tabelą w pamięci', D: 'Listą wszystkich tabel i użytkowników bazy' },
    2: { B: 'Driver.open()' },
    3: { B: 'Z nazwy tabeli i schematu' },
    5: { D: 'Żeby połączenie nigdy nie wygasło w puli' },
    6: { B: 'Tak, admin i admin', C: 'Tylko poza testami' },
    7: { A: 'Pobiera opis wszystkich tabel', C: 'Java szuka sterownika na dysku', D: 'Serwer tworzy nową, pustą bazę' },
    8: { A: 'Bo JDBC na to nie pozwala', B: 'Bo nowe połączenie nie widzi zmian', C: 'Bo każde wymaga osobnego hasła' },
    9: { A: 'Krótsze zapytania SQL', B: 'Jedno połączenie w polu static', C: 'Wyłączenie autocommit' },
    10: { B: 'Czy ktoś zakończył transakcję', C: 'Czy zamknięto ostatni wynik' },
    24: { A: 'Zrywa rozmowę z serwerem', B: 'Usuwa je z puli na stałe', C: 'Zatwierdza transakcję i czeka' },
    25: { A: 'Pula zabierze je po transakcji', C: 'Baza zwiększy limit o jedno' },
    26: { B: 'Serwer bazy nie odpowiada', C: 'Hasło wygasło' },
    27: { B: 'Brakuje indeksów', D: 'Pula ma za długi limit czekania' },
    30: { A: 'Nic, każda pula liczy się osobno' },
    31: { A: 'Przez całą sesję klienta', B: 'Od początku do końca żądania', D: 'Do chwili, aż pula o nie poprosi' },
    32: { A: 'Nie skompiluje się', C: 'Zamknie się po pierwszym zapytaniu', D: 'Pula nie pozwala na pola static' },
    33: { A: 'Connection', D: 'PreparedStatement' },
    34: { A: 'Niczym, to dwie nazwy' },
    35: { B: 'Liczbę prób', C: 'Najmniejszą liczbę połączeń', D: 'Wersję protokołu' },
    36: { A: 'Zły SELECT', B: 'Pula jest zbyt duża', D: 'Baza buduje rano indeksy' },
    37: { A: 'Żeby odświeżyć hasło', B: 'Żeby zwolnić miejsca dla innych aplikacji', D: 'Żeby wyczyścić pamięć podręczną zapytań' },
    38: { B: 'Zapytania bez parametrów', C: 'Brak indeksu', D: 'Pamięć zajętą przez wyniki' },
    39: { A: 'Nic, drugie zawsze się znajdzie', B: 'Drugie zobaczy zmiany pierwszego', C: 'Pierwsze zostanie zamknięte' },
    40: { A: 'Użyje tego samego', B: 'Odda pierwsze na czas drugiej', C: 'Otworzy je poza pulą' },
    41: { B: 'Zawsze pula', C: 'Metoda, która zrobiła commit' },
    42: { A: 'Nic, close() dwa razy nie szkodzi', C: 'Zatwierdza zmiany za wcześnie', D: 'Pula odda jej nowe połączenie' },
    43: { B: 'Żeby pula mogła być mniejsza', C: 'Żeby każda miała własną sesję' },
    44: { A: 'Plikiem cookie w przeglądarce', C: 'Kopią tabel dla klienta', D: 'Listą zalogowanych klientów sklepu' },
    45: { A: 'Nazwa tabeli', C: 'Uprawnienia konta' },
    46: { B: 'Pula odrzuci to połączenie', C: 'Baza zmieni strefę wszystkim' },
    47: { A: 'Blokuje zapis w każdej bazie', B: 'Odbiera kontu prawo zapisu', C: 'Wyłącza transakcje' },
    48: { B: 'Komentarz w kodzie', D: 'Osobna pula z tym samym kontem' },
    49: { B: 'Tak, bo inaczej pula nie zadziała', C: 'Tak, bo takie konto jest szybsze', D: 'Tak, jeśli hasło jest w sejfie' },
    50: { B: 'Ze stałej w kodzie', C: 'Z adresu JDBC w repozytorium', D: 'Z tabeli w tej samej bazie' },
    51: { A: 'Pula pamięta stare hasło na zawsze', B: 'Do pierwszego commit()', C: 'Do pierwszego SELECT' },
    52: { A: 'Czasu zapytania', B: 'Długości transakcji', C: 'Życia połączenia w puli' },
    53: { A: 'Baza zrywa dłuższe czekanie', B: 'Krótsze czekanie przyspiesza zapytania', D: 'Po trzech sekundach pula dodaje połączenie' },
    56: { C: 'SELECT ceny towaru' },
    57: { A: 'Zwiększyć pulę do 500', C: 'Uruchamiać raport w wątku klienta', D: 'Wyłączyć limit czasu' },
    58: { A: 'Po jednym połączeniu na wątek', B: 'Pulę bez limitu czekania', C: 'Dziesięć połączeń i dziesięć zapasowych' },
    59: { A: 'Kopią zapasową bazy', B: 'Sterownikiem JDBC z pulą', D: 'Programem do pisania zapytań SQL' },
    60: { A: 'Pamięć podręczna sterownika', C: 'Kolejność transakcji', D: 'Rozmiar tabel' },
    61: { A: 'Wersję sterownika', C: 'Plan najwolniejszego zapytania', D: 'Rozmiar bazy na dysku' },
    62: { A: 'Baza czeka na dysk', B: 'Połączenia są wolne i gotowe', C: 'Trwają długie zapytania' },
    63: { A: 'Restart co godzinę', B: 'Wyłączyć autocommit', D: 'Zmniejszyć pulę do jednego' },
    64: { A: 'Nic, serwer zamknie sesje od razu', B: 'Wykonać na każdym commit()', D: 'Zostawić otwartą dla nowej wersji' },
    65: { A: 'Zabiera połączenie z puli na stałe', B: 'Zamienia sterownik na inny', C: 'Kopiuje sesję' },
    66: { A: 'Dwie transakcje naraz', C: 'REPEATABLE READ', D: 'SERIALIZABLE' },
    67: { B: 'Nic, zmiana znika po commit()', C: 'Zamknij pulę i otwórz nową', D: 'Ustaw ten sam poziom we wszystkich połączeniach' },
    68: { A: 'null, bo pula ukrywa adres', D: 'Adres serwera z aplikacją' },
    69: { A: 'Test będzie czerwony', B: 'Baza zapisze się na dysku', D: 'Następny test nie połączy się z bazą' },
    70: { A: 'Wspólna nazwa i ROLLBACK', C: 'DB_CLOSE_DELAY=-1 w każdym teście' },
    71: { A: 'Połączenie zostanie zajęte do końca limitu', B: 'Pula je zniszczy', C: 'Wyjątek zniknie po cichu' },
    72: { A: 'Zatwierdza ją', B: 'Zostawia ją następnej osobie', C: 'Czeka, aż poprzednik ją skończy' },
    73: { B: 'Tysiąc naraz, po jednym na element', C: 'Nowe dla każdego elementu', D: 'Jedno w polu static' },
    76: { A: 'Bo adres zmienia się przy każdym połączeniu', C: 'Bo adres wolno znać tylko sterownikowi', D: 'Bo DataSource sam zamyka połączenia' },
    77: { A: 'Indeksy', C: 'Wielkość puli', D: 'Poziom izolacji' },
    78: { A: 'Otworzy się w przeglądarce', B: 'Zamknie się przed zapytaniem', C: 'Zmieni się na tylko do odczytu' },
    80: { A: 'Połączą się same przy następnym SELECT', B: 'Wrócą do trwających transakcji', D: 'Będą działać tylko do odczytu' },
    82: { B: 'Czy klasa sterownika jest wczytana', C: 'Czy isClosed() zwraca false', D: 'Czy pula ma wolne połączenie' },
    83: { B: 'Nazwę i wersję', C: 'Liczbę tabel', D: 'Adres i sterownik' },
    84: { A: 'Tak, pula jest pełna', D: 'Nie, dziesięć zajętych to ideał' },
    85: { A: 'Tylko baza', C: 'Tylko pula', D: 'Nikt, limity same powodują błędy' },
    86: { C: 'Jedno close() po ostatnim return', D: 'Wywołać close() w metodzie wyżej' },
    87: { A: 'Do limitu czekania na pulę', C: 'Do zmiany portu', D: 'Do ustawienia życia połączenia' },
    88: { A: 'Zatwierdza drugi raz', B: 'Wyłącza autocommit' },
    89: { B: 'Druga poczeka na pierwszą' },
    90: { A: 'Z nazw klas', C: 'Z adresu bazy' },
    91: { A: 'Żeby każde zapytanie miało kopię danych', B: 'Żeby transakcje trwały dłużej' },
    92: { B: 'Tyle, ilu jest klientów', C: 'Tyle, ile wątków ma serwer' },
    95: { A: 'Brak indeksu', C: 'Zbyt krótki limit czekania', D: 'Zły poziom izolacji' },
    97: { A: 'W indeksach', B: 'W planie zapytania', C: 'W blokadach wierszy' },
    99: { A: 'Zgodzić się, to nic nie kosztuje', B: 'Ustawić od razu 1000', D: 'Wydłużyć limit czekania do minuty' },
    100: { A: 'Jedno połączenie w polu static wystarczy stronie', B: 'Pula zamyka połączenia za ciebie', C: 'Im większa pula, tym szybsza strona' },
  },
  w: {
    1: 'Serwer pamięta tę rozmowę jako sesję, z loginem, schematem i transakcją. Danych w obiekcie nie ma: po każdy wiersz trzeba zapytać.',
    2: 'Connection to interfejs, więc nie da się go utworzyć przez new. Obiekt daje sterownik, którego DriverManager znajdzie po adresie. W aplikacji podobną metodę ma DataSource.',
    3: 'Np. jdbc:postgresql://serwer:5432/sklep albo jdbc:h2:mem:sklep. Druga część wskazuje sterownik, a dalszą rozumie już tylko on. Login i hasło lepiej podać osobno.',
    4: 'Dane nie trafiają na dysk i znikają razem z bazą. Dla pliku adres miałby ścieżkę, np. jdbc:h2:./dane/sklep. Hasło nie ma z tym nic wspólnego.',
    5: 'Bez tego baza znika razem z ostatnią rozmową. Przydaje się, gdy każda metoda otwiera własne połączenie: druga zobaczyłaby pustkę. Na długość samego połączenia to nie wpływa.',
    6: 'Prawdziwa baza na serwerze zawsze powinna wymagać. Tu dane żyją tylko w Twoim programie, więc nikt z zewnątrz się nie dostanie. Zwyczajowy login to sa z pustym hasłem.',
    7: 'To kilka podróży tam i z powrotem, zanim wyślesz pierwsze zapytanie, a serwer musi jeszcze przygotować miejsce na sesję. Sterownik jest już wtedy dawno wczytany.',
    8: 'Przy dużym ruchu szybko skończyłyby się miejsca na serwerze, a każdy klient płaciłby za powitanie. Pod względem poprawności wszystko by działało, i to usypia czujność.',
    9: 'Trzyma kilka otwartych i wypożycza je na chwilę. W Spring Boot robi to HikariCP. Jedno wspólne połączenie też unika kosztu, ale miesza transakcje klientów.',
    10: 'Zwykle nie pyta bazy, więc po awarii serwera dalej mówi false. Do sprawdzania życia służy isValid(). O transakcjach i wynikach nie mówi nic.',
    11: 'Połączenie jest zamknięte, więc nie jest już sprawne. Drugie close() nic nie robi i nie rzuca wyjątku: tak każe standard, żeby sprzątanie było bezpieczne.',
    12: 'Polecenie żyje tylko razem z połączeniem, z którego powstało. Obiekt Statement nadal jest w zmiennej, ale nie ma już przez co wysłać SQL.',
    13: 'Domyślnie każde polecenie zatwierdza się samo i jest osobną transakcją. Żeby kilka zmian szło razem, wywołaj setAutoCommit(false).',
    14: 'Ustawienie należy do jednego połączenia. Drugie zostaje przy domyślnym, choć adres i baza są te same. Wspólne są tabele, a nie ustawienia rozmowy.',
    15: 'Tabelę tymczasową LOCAL widzi tylko sesja, która ją utworzyła, więc dla b takiej nazwy nie ma. Tabelę zwykla zobaczyłyby obie.',
    16: 'Zamknięcie w H2 cofnęło niezatwierdzony wiersz. Standard tego nie obiecuje: np. Oracle przy zwykłym zamknięciu zatwierdza. Kończ transakcję sam.',
    17: 'close() oddało połączenie do puli, więc żadne nie jest zajęte. Rozmowa z bazą trwa dalej i czeka na następną osobę. Kończy ją dopiero dispose().',
    18: 'Pierwsze nie zostało oddane, a limit wynosi jeden, więc drugie nie ma skąd się wziąć. Pula nie dzieli połączenia między dwie osoby. Bez limitu czasu program po prostu by wisiał.',
    19: 'To ta sama sesja na serwerze, więc zmienna przeciekła do następnej osoby. Z HikariCP wyszło tak samo. Pula cofa transakcję, ale o takich zmiennych nic nie wie.',
    20: 'setSchema() zmienia miejsce, w którym baza szuka tabel. H2 zapisuje nazwy bez cudzysłowu wielkimi literami, więc w Javie też trzeba podać RAPORTY.',
    21: 'Baza szuka teraz w schemacie biuro, a tabela leży w PUBLIC. Pomoże pełna nazwa: PUBLIC.zakupy. Zero dostałbyś tylko wtedy, gdyby pusta tabela istniała też w biurze.',
    22: 'Transakcja jest wspólna dla całego połączenia, więc rollback() cofnął wiersze obu osób. Ala nic złego nie zrobiła, a straciła swój zapis.',
    23: 'Wynik potrzebuje otwartego połączenia, nawet gdy ma jeden wiersz. Przepisz dane do listy, zanim je zamkniesz. false znaczyłoby „nie ma więcej wierszy”.',
    24: 'Kod wygląda tak samo jak bez puli. Zmienia się tylko to, co dzieje się w środku: rozmowa z serwerem trwa dalej. Niezatwierdzone zmiany pula cofa.',
    25: 'Najpierw nic nie widać. Problem wychodzi, gdy wycieknie ostatnie wolne, często godziny później i w innej metodzie. Pula nie wie, że nikt go już nie używa.',
    26: 'Szukaj wycieku, długich transakcji albo wolnych zapytań, które trzymają pulę. Zły adres lub hasło dałyby inny komunikat, bo wtedy do bazy nikt by nie wszedł.',
    27: 'Np. pyta inny serwis w środku transakcji. Zapytaj go przed wzięciem połączenia. Gdyby brakowało indeksów, baza byłaby zajęta, a nie znudzona.',
    28: 'Przy 10 ms na żądanie jedno połączenie obsłuży 100 żądań na sekundę, a dziesięć około tysiąca. Ludzie dużo dłużej czytają stronę, niż ona pyta bazę.',
    29: 'Nadmiar walczy o procesor i dysk, a każde połączenie zajmuje jeszcze pamięć. Kolejka przenosi się tylko z puli do bazy. Zacznij od małej puli i mierz.',
    30: '6 × 20 to 120, a baza przyjmie 100. Pule nic o sobie nie wiedzą. Policz też wdrożenie, gdy przez chwilę działają stare i nowe kopie.',
    31: 'Weź tuż przed zapytaniem i oddaj zaraz po przeczytaniu wierszy. Budowanie odpowiedzi i wysyłanie jej klientowi bazy już nie potrzebują.',
    32: 'commit() jednego klienta zatwierdziłby pół pracy drugiego. Do tego jedno zerwanie sieci psuje całą aplikację aż do restartu. Kompilator niczego nie zauważy.',
    33: 'Rozdaje połączenia i jest przygotowane na wiele wątków. Pozostałe należą do jednej rozmowy: dwa wątki mieszałyby na nich transakcje, parametry i wiersze.',
    34: 'Po awarii sieci isClosed() może dalej mówić false, bo nikt nie wywołał close(). isValid wysyła małe pytanie i czeka na odpowiedź, więc trwa dłużej, ale mówi prawdę.',
    35: 'Zero oznacza brak limitu, więc lepiej podać małą liczbę. Gdy serwer nie odpowie w tym czasie, dostaniesz false, a nie wyjątek.',
    36: 'Zapora usunęła ciche rozmowy, a program o tym nie wie, dopóki czegoś nie wyśle. Ustaw w puli czas życia krótszy niż limit zapory, np. max-lifetime.',
    37: 'Wymiana odbywa się w tle, a zajęte połączenie czeka na oddanie, więc nikt nie trafi na martwe. Ustaw ten czas trochę krócej niż limit serwera i zapory.',
    38: 'W logu zobaczysz miejsce w kodzie, które wzięło połączenie. Połączenia to nie zabiera, tylko ostrzega. Długi raport też je wywoła, więc dobierz czas z rozsądkiem.',
    39: 'W naszej próbie dwa wątki i pula 2 zablokowały się nawzajem: oba dostały wyjątek po limicie. Przekaż to samo połączenie dalej albo użyj jednej transakcji.',
    40: 'Pierwsza transakcja jest tylko wstrzymana, a nie zakończona, więc swojego połączenia nie odda. Przy małej puli i dużym ruchu to droga do zablokowania wszystkich.',
    41: 'Tylko on wie, kiedy praca się skończyła. Metoda, która dostała Connection w parametrze, go nie zamyka, bo ktoś może go jeszcze potrzebować.',
    42: 'Następny krok tej samej transakcji dostanie wyjątek, a pierwsze zmiany pula cofnie. Samo podwójne close() nie szkodzi: kłopotem jest to, że przyszło za wcześnie.',
    43: 'Transakcja jest przypisana do połączenia, więc dwie metody na dwóch połączeniach to dwie transakcje. Zatwierdza ten, kto połączenie wziął, na samym końcu.',
    44: 'W PostgreSQL to osobny proces, więc tysiąc połączeń sporo kosztuje. Z sesją klienta w przeglądarce łączy ją tylko nazwa: jedną rozmową obsłużysz setki osób.',
    45: 'Tabele, klucze i uprawnienia są wspólne, a ustawienia sesji prywatne. Dlatego ten sam czas może na dwóch połączeniach wyglądać inaczej.',
    46: 'Sprawdziliśmy z HikariCP: ustawienie przez SET TIME ZONE zostało na następną osobę. Przywróć je albo podaj w konfiguracji całej puli. Daty w tabelach się nie zmienią.',
    47: 'PostgreSQL odrzuci zapis, a H2 zignoruje prośbę: w naszej próbie INSERT przeszedł. Pewną ochronę dają uprawnienia konta. Metodę traktuj jak wskazówkę.',
    48: 'Baza odmówi niezależnie od błędów w programie. Osobna pula z tym samym kontem nic nie zmieni, bo konto dalej może zapisywać. setReadOnly nie działa w każdej bazie.',
    49: 'Gdy ktoś przejmie aplikację, zrobi tylko to, na co pozwala jej konto. Zwykle wystarczy SELECT, INSERT, UPDATE i DELETE na własnych tabelach. Szybkość jest taka sama.',
    50: 'Hasło w kodzie widzi każdy, kto ma dostęp do repozytorium i jego historii. W tabeli tej samej bazy nie pomoże, bo żeby je odczytać, trzeba się najpierw zalogować.',
    51: 'Hasło sprawdza się tylko przy logowaniu. Kłopot wyjdzie, gdy pula zacznie wymieniać połączenia, zwykle po około pół godzinie. Zmień hasło w obu miejscach.',
    52: 'Nazwa myli, bo brzmi jak czas łączenia z serwerem. Czas zapytania ogranicza osobne ustawienie, np. setQueryTimeout, a życie połączenia max-lifetime.',
    53: 'Długie czekanie zajmuje wątki i potrafi zatrzymać całą aplikację, razem ze stronami, które bazy nie potrzebują. Po 30 sekundach klienta i tak już nie ma.',
    54: 'To jedna rozmowa: następne pytanie czeka na koniec poprzedniego. Równoległość daje kilka połączeń, dlatego pula ma ich więcej niż jedno.',
    55: 'commit() z jednego wątku zatwierdzi też niedokończoną pracę drugiego. Każdy wątek bierze własne połączenie z puli. Szybciej nie będzie, bo zapytania i tak idą po kolei.',
    56: 'Serwer poczty odpowiada setki milisekund, a połączenie nic wtedy nie robi. Zrób to po oddaniu. Pozostałe trzy prace to właśnie rozmowa z bazą.',
    57: 'Długie zadania nie zabiorą wtedy miejsca krótkim: gdy raporty wyczerpią swoją pulę, poczeka tylko następny raport. Większa wspólna pula zapełni się tak samo, tylko później.',
    58: 'HikariCP zaleca stały rozmiar: nie płacisz za otwieranie w godzinie szczytu, czyli wtedy, gdy baza ma najmniej siły na nowe logowania.',
    59: 'Przydaje się, gdy małych aplikacji są dziesiątki, a baza ma niski limit. Każda myśli, że ma własne połączenie. Stoi osobno, a nie w programie jak HikariCP.',
    60: 'Każda kopia funkcji ma własną pamięć, więc pula w środku nic nie da: jest ich 500. Potrzebny jest pośrednik, np. RDS Proxy albo PgBouncer.',
    61: 'W PostgreSQL pg_stat_activity pokaże też sesje „idle in transaction”. Plan zapytania ma sens dopiero, gdy okaże się, że to baza liczy, a nie program czeka.',
    62: 'Czeka na inny serwis albo zapomniał o commit(). Trzyma przy tym blokady i miejsce w puli. Wolne połączenie ma stan samo „idle”, a pracujące „active”.',
    63: 'PostgreSQL sam przerwie taką sesję i cofnie jej zmiany. Ale przyczynę i tak popraw w kodzie. Restart tylko odsuwa kłopot i zrywa pracę wszystkim.',
    64: 'Inaczej serwer jeszcze przez chwilę trzyma stare sesje i miejsca, a nowa wersja może ich potrzebować. Nowy program nie przejmie rozmów po poprzednim.',
    65: 'Potrzebne rzadko, np. do szybkiego wczytywania przez COPY. Zwykłe rzutowanie zawiedzie, bo pula oddaje własną klasę. Połączenie zostaje twoje i nadal trzeba je zamknąć.',
    66: 'To stała TRANSACTION_READ_COMMITTED, domyślna w PostgreSQL i H2. REPEATABLE READ ma 4, a SERIALIZABLE 8. W MySQL domyślny jest poziom 4.',
    67: 'Dobre pule przywrócą go same, sprawdziliśmy to na HikariCP, ale własny kod niech nie zostawia śladów. commit() kończy transakcję, a poziomu nie zmienia.',
    68: 'Pula przekazuje pytanie prawdziwemu połączeniu. Przydaje się, gdy podejrzewasz, że aplikacja rozmawia z inną bazą, niż myślisz.',
    69: 'Ostatnie połączenie trzyma bazę przy życiu, więc następny test znajdzie w niej cudze wiersze. Sam test będzie zielony, a czerwony zrobi się ten po nim.',
    70: 'Np. jdbc:h2:mem: i UUID. Testy mogą wtedy działać równolegle, bo każdy ma własną bazę. Przy wspólnej nazwie jeden liczyłby wiersze drugiego.',
    71: 'Blok try wywołuje close() zawsze, a dopiero potem wyjątek leci dalej. Połączenie jest zdrowe, więc pula odda je następnej osobie, a rozpoczętą transakcję cofnie.',
    72: 'HikariCP robi rollback, gdy autocommit był wyłączony i są niezatwierdzone zmiany. Zatwierdzenie byłoby groźne: praca urwała się przecież w połowie.',
    73: 'O ile pętla jest krótka i nie czeka na nic poza bazą. W naszej próbie na H2 2000 zapytań trwało 46 ms na jednym połączeniu i 163 ms na osobnych, a w sieci różnica jest dużo większa.',
    74: 'Przy wdrożeniu działa przez chwilę 8 kopii, czyli 80 połączeń. Reszta zostaje dla narzędzi. Pozostałe układy dają od razu 100, więc nie ma miejsca na nic więcej.',
    75: 'next() ma ResultSet. DataSource tylko rozdaje połączenia, a adres, login i pula to jego wewnętrzna sprawa.',
    76: 'W teście podasz inne źródło, a na serwerze pulę, i klasa się nie zmieni. DataSource połączeń za ciebie nie zamyka: nadal potrzebny jest try.',
    77: 'Baza pracuje tylko 1% tego czasu, więc indeks nic nie da. Często winna jest pętla zapytań, liczenie w Javie albo wywołanie innego serwisu.',
    78: 'Spring trzyma sesję otwartą, żeby szablon strony mógł jeszcze coś doczytać. Przy wolnych klientach pula się kończy. W API zwykle ustawia się false.',
    79: 'Za powitanie, szyfrowanie i logowanie płacisz tylko raz. Dziesięć otwartych na zapas też kosztuje: każde zajmuje na serwerze pamięć i miejsce w limicie.',
    80: 'Sesje zniknęły razem ze starym procesem serwera, a niezatwierdzone transakcje zostały cofnięte. Kilka pierwszych żądań może się nie udać. Pomaga sprawdzanie przed wypożyczeniem.',
    81: 'Nie dotyka żadnej tabeli, więc odpowiedź przychodzi od razu. isValid() robi podobną rzecz za Ciebie. COUNT(*) na dużej tabeli potrafi trwać sekundy, i to co chwilę.',
    82: 'Tak działa wskaźnik db w Spring Boot Actuator. isClosed() nie zauważy awarii, a brak wolnego połączenia przez chwilę to jeszcze nie choroba.',
    83: 'Czekający większe od zera przez dłuższy czas to sygnał alarmowy. Zajęte i wolne mówią, ile zostało zapasu. Adres i nazwa się nie zmieniają, więc nie ma czego oglądać.',
    84: 'Patrz, jak długo trwa ten stan i czy pojawia się kolejka. Pełna pula bez czekających znaczy, że wszyscy dostali swoje. Następny klient już poczeka.',
    85: 'Bez limitu jedno zawieszenie zatrzymuje kolejne części systemu. Limity powinny się zgadzać: zapytanie ma się skończyć wcześniej, niż klient przestanie czekać.',
    86: 'Przed return łatwo o czymś zapomnieć, a wyjątek i tak ominie close(). Kod za ostatnim return nawet się nie skompiluje. try zamyka przy każdym wyjściu.',
    87: 'Chroni przed zerwaną siecią, gdy odpowiedź nigdy nie przyjdzie. Limit zapytania pilnuje bazy, a ten samego kabla: gdy serwer zniknął, nie ma kto przerwać pracy.',
    88: 'H2 milczy, a PostgreSQL rzuca wyjątek. Każde polecenie zatwierdziło się już samo, więc rollback też by nic nie cofnął. Najpierw setAutoCommit(false).',
    89: 'Cofnięcie jednej nie cofnie drugiej: może zostać zamówienie bez płatności. Druga nie zobaczy nawet niezatwierdzonych zmian pierwszej. Przekaż to samo połączenie.',
    90: 'Repozytorium pyta najpierw wątek, czy ma już połączenie, a dopiero potem pulę. Dlatego w nowym wątku transakcja już nie działa: tam nic nie przypięto.',
    91: 'Dodaj, że close() oddaje połączenie, i wspomnij o limicie czekania. Klient nie ma własnego połączenia: setki osób dzielą się kilkunastoma.',
    92: 'Policz też wszystkie kopie aplikacji i limit bazy. Liczba klientów i wątków nie ma tu znaczenia, bo z bazą pracuje naraz tylko mała ich część.',
    93: 'Sterownik może się bronić, ale transakcja i tak będzie wspólna, także przy samym czytaniu. Pula tego nie zmienia: daje każdemu inne połączenie, a nie bezpieczne wspólne.',
    94: 'Do tego służy isValid(). isClosed() zna tylko Twoje własne zamknięcie. Pozostałe zdania są prawdziwe, a ostatnie tłumaczy, skąd biorą się cudze ustawienia.',
    95: 'Restart opróżnia pulę, więc pomaga na chwilę. Brak indeksu spowalniałby od pierwszej minuty, a nie po godzinie. Włącz wykrywanie wycieków.',
    96: 'Jedno połączenie obsłuży 5 na sekundę, bo 1000 : 200 = 5, a dziesięć razem 50. Skróć trzymanie do 20 ms, a będzie 500, bez zmiany puli.',
    97: 'Baza kończy pracę w 2 ms, więc blokady, plan i indeksy odpadają. Porównaj czas oczekiwania na połączenie z czasem zapytania: HikariCP podaje oba.',
    98: 'Wszystko poza bazą zostaw przed pobraniem albo po oddaniu. E-mail w środku trzyma połączenie, a dane przepisane po oddaniu dadzą wyjątek.',
    99: 'Często winna jest jedna metoda, a większa pula tylko opóźni awarię. Do tego sto połączeń z każdej kopii może przekroczyć limit bazy. Najpierw pomiar, potem jedna zmiana.',
    100: 'Reszta, czyli wymiana, sprawdzanie i kolejka, to praca puli. Zamykać trzeba nadal samemu: bez close() pula nie wie, że połączenie jest wolne.',
  },
};

module.exports.nowe = [
  { po: 8, h: 'Prześledź to sam: dwie rozmowy z jedną bazą', t: 'Otwieramy dwa połączenia z tym samym adresem i sprawdzamy, co mają wspólnego, a co osobnego.\n\n1. **Tabele** są wspólne: to jedna baza.\n2. **Schemat** ustawiony w A nie zmienia się w B.\n3. **Tabela tymczasowa** z A jest dla B niewidoczna.\n4. **Niezatwierdzona zmiana** też. Dopiero `commit()` w A pokazuje ją B. Gdyby `commit()` zawołało B, nic by się nie stało.\n5. **Po zamknięciu A** `isClosed()` mówi `true`, a `isValid()` `false`. B działa dalej.\n6. **Drugie `close()`** nie szkodzi. Dlatego `try` może zamknąć coś, co już zamknięto ręcznie.\n\nTo, co widzisz w punktach 2 i 3, to właśnie „siodełko po poprzedniku”. W puli następna osoba dostałaby połączenie A razem z jego schematem.', k: String.raw`import java.sql.*;

static String pytaj(Connection c, String sql) {
    try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
        r.next();
        return r.getString(1);
    } catch (SQLException e) {
        return "błąd " + e.getSQLState();
    }
}

static void zrob(Connection c, String sql) throws SQLException {
    try (Statement s = c.createStatement()) { s.execute(sql); }
}

String adres = "jdbc:h2:mem:sesje";
Connection a = DriverManager.getConnection(adres);
try (Connection b = DriverManager.getConnection(adres)) {
    zrob(a, "CREATE SCHEMA raporty");
    zrob(a, "CREATE TABLE public.buty (cena INT)");
    zrob(a, "INSERT INTO public.buty VALUES (80)");
    a.setSchema("RAPORTY");
    System.out.println("schemat:      A " + a.getSchema() + ", B " + b.getSchema());

    zrob(a, "CREATE LOCAL TEMPORARY TABLE robocza (id INT)");
    System.out.println("tymczasowa:   A " + pytaj(a, "SELECT COUNT(*) FROM robocza")
            + ", B " + pytaj(b, "SELECT COUNT(*) FROM robocza"));

    a.setAutoCommit(false);
    zrob(a, "UPDATE public.buty SET cena = 99");
    System.out.println("przed commit: A " + pytaj(a, "SELECT cena FROM public.buty") + ", B " + pytaj(b, "SELECT cena FROM buty"));
    a.commit();
    System.out.println("po commit:    B " + pytaj(b, "SELECT cena FROM buty"));

    a.close();
    a.close();                                              // drugi raz: nic się nie dzieje
    System.out.println("A zamknięte: " + a.isClosed() + ", żyje: " + a.isValid(1) + "; B żyje: " + b.isValid(1));
}
// schemat:      A RAPORTY, B PUBLIC
// tymczasowa:   A 0, B błąd 42S02
// przed commit: A 99, B 80
// po commit:    B 99
// A zamknięte: true, żyje: false; B żyje: true`,
    grafika: { plik: 't-rachunek-puli', svg: ['tabele', { title: 'Ile połączeń naprawdę potrzeba', alt: 'Tabela trzech przykładów. 200 żądań na sekundę po 10 milisekund zajmuje średnio 2 połączenia. 200 żądań po 50 milisekund zajmuje 10. 200 żądań po 500 milisekund, bo w środku czeka się na obcy serwer, zajmuje 100 połączeń.', note: 'Żądania na sekundę razy czas trzymania połączenia.', tables: [{ name: 'Ten sam ruch, różny czas trzymania', cols: ['żądań na sekundę', 'trzyma połączenie', 'zajętych średnio', 'wniosek'], rows: [['200', '10 ms', '2', 'pula 10 wystarczy'], ['200', '50 ms', '10', 'pula 10 na styk'], ['200', '500 ms', '100', 'skróć pracę, nie zwiększaj puli']], cell: { '0,2': 'ok', '1,2': 'host', '2,2': 'no' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: własna pula w 40 liniach', t: 'Żeby zrozumieć pulę, najlepiej raz ją napisać. Nasza ma trzy połączenia i obsługuje trzydzieści zadań. Do prawdziwej aplikacji weź HikariCP.\n\n1. **Kolejka** trzyma wolne połączenia. `poll` z limitem czeka na zwrot, a po czasie zgłasza błąd zamiast wisieć.\n2. **Podstawiony `close()`.** Program dostaje obiekt pośredni. Każdą metodę przekazuje dalej, tylko `close()` zamienia na „oddaj do kolejki”. Dlatego zwykłe `try` działa bez zmian.\n3. **Sprzątanie przed oddaniem**: cofnięcie niedokończonej transakcji i przywrócenie autocommitu.\n4. **Trzydzieści zadań, trzy otwarcia.** Tyle właśnie oszczędza pula.\n5. **Wyciek.** Ktoś bierze trzy i nie oddaje. Czwarta osoba dostaje jasny błąd. Oddanie jednego natychmiast pomaga.', k: String.raw`import java.lang.reflect.*;
import java.sql.*;

class Pula implements AutoCloseable {
    private final BlockingQueue<Connection> wolne = new LinkedBlockingQueue<>();
    private final List<Connection> wszystkie = new ArrayList<>();
    private final long czekajMs;

    Pula(String adres, int ile, long czekajMs) throws SQLException {
        this.czekajMs = czekajMs;
        for (int i = 0; i < ile; i++) wszystkie.add(DriverManager.getConnection(adres));
        wolne.addAll(wszystkie);
    }

    Connection wez() throws SQLException, InterruptedException {
        Connection prawdziwe = wolne.poll(czekajMs, TimeUnit.MILLISECONDS);
        if (prawdziwe == null) throw new SQLTimeoutException("brak wolnych połączeń");
        AtomicBoolean oddane = new AtomicBoolean();
        return (Connection) Proxy.newProxyInstance(Pula.class.getClassLoader(), new Class<?>[]{Connection.class},
                (obiekt, metoda, argumenty) -> {
                    if (metoda.getName().equals("close")) {
                        if (oddane.compareAndSet(false, true)) oddaj(prawdziwe);     // drugie close() nic nie robi
                        return null;
                    }
                    if (oddane.get()) throw new SQLException("to połączenie już oddano");
                    try {
                        return metoda.invoke(prawdziwe, argumenty);
                    } catch (InvocationTargetException e) {
                        throw e.getCause();                                          // prawdziwy wyjątek bazy
                    }
                });
    }

    private void oddaj(Connection c) throws SQLException {
        if (!c.getAutoCommit()) { c.rollback(); c.setAutoCommit(true); }             // siodełko na miejsce
        wolne.add(c);
    }

    int otwarte() { return wszystkie.size(); }
    int dostepne() { return wolne.size(); }
    @Override public void close() throws SQLException { for (Connection c : wszystkie) c.close(); }
}

try (Pula pula = new Pula("jdbc:h2:mem:pula", 3, 5000)) {
    try (Connection c = pula.wez(); Statement s = c.createStatement()) { s.execute("CREATE TABLE odwiedziny (nr INT)"); }
    try (ExecutorService watki = Executors.newFixedThreadPool(10)) {
        for (int i = 0; i < 30; i++) {
            int nr = i;
            watki.submit(() -> {
                try (Connection c = pula.wez(); PreparedStatement p = c.prepareStatement("INSERT INTO odwiedziny VALUES (?)")) {
                    p.setInt(1, nr);
                    return p.executeUpdate();
                }
            });
        }
    }
    try (Connection c = pula.wez(); Statement s = c.createStatement();
         ResultSet r = s.executeQuery("SELECT COUNT(*) FROM odwiedziny")) {
        r.next();
        System.out.println("zadania: " + r.getInt(1) + ", otwarte połączenia: " + pula.otwarte());
    }
    System.out.println("wszystkie wróciły: " + pula.dostepne());
}
try (Pula mala = new Pula("jdbc:h2:mem:pula", 3, 200)) {
    List<Connection> zapomniane = new ArrayList<>();
    for (int i = 0; i < 3; i++) zapomniane.add(mala.wez());                          // nikt nie oddał
    try {
        mala.wez();
    } catch (SQLException e) {
        System.out.println("czwarta osoba: " + e.getMessage());
    }
    zapomniane.getFirst().close();
    System.out.println("po oddaniu jednego żyje: " + mala.wez().isValid(1));
}
// zadania: 30, otwarte połączenia: 3
// wszystkie wróciły: 3
// czwarta osoba: brak wolnych połączeń
// po oddaniu jednego żyje: true` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **`Connection is not available, request timed out`.** Pula pusta. Szukaj wycieku albo długiej pracy na połączeniu.\n- **`too many connections`, `too many clients already`.** Limit bazy. Policz kopie aplikacji razy wielkość puli.\n- **Pierwsze zapytanie rano kończy się błędem.** W nocy zapora zerwała bezczynne połączenia. Ustaw `maxLifetime` krótszy niż jej limit.\n- **`relation does not exist`, choć tabela jest.** Połączenie ma ustawiony inny schemat.\n- **Zmiany jednej osoby zatwierdza druga.** Dwa wątki używają jednego `Connection`.\n- **`This connection has been closed`.** Ktoś zachował połączenie w polu klasy.\n- **Zapytanie trwa 2 ms, a strona 3 sekundy.** Czas idzie na czekanie na wolne połączenie.' },
];
