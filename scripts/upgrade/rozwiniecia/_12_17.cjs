// 12/17 Dirty checking i flush: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Piszesz `worker.salary = 999` i nic więcej. A jednak w bazie zmienia się wiersz. Skąd Hibernate wie, co wysłać, i **kiedy** to robi?\n\nPo tej lekcji będziesz umieć:\n\n- wyjaśnić, jak Hibernate znajduje zmiany,\n- odróżnić `flush` od `commit`,\n- przewidzieć kolejność poleceń SQL,\n- znaleźć przyczynę zbędnych `UPDATE` i powolnego importu.' },
    2: { t: '- **Wykrywanie zmian** (*dirty checking*): Hibernate zapamiętuje stan obiektu po wczytaniu i porównuje go z obecnym.\n- **flush**: wysyła różnice do bazy jako SQL.\n\n`flush` to jeszcze nie `commit`. Po nim nadal możesz wszystko cofnąć, a inni użytkownicy niczego nie widzą. W jednej transakcji może być wiele `flush`, ale tylko jeden `commit`.' },
    3: { t: 'Oddając pokój w hotelu, porównujesz go ze **zdjęciem** z pierwszego dnia. Krzesło stoi inaczej? Trzeba je zapisać na liście.\n\nJeśli przestawisz krzesło i odstawisz na miejsce, zdjęcie się zgadza. Nie ma czego zapisywać.\n\nZdjęcie nie mówi, **kto** i **po co** przestawił krzesło. Hibernate też widzi tylko różnicę. Nie zgadnie, że zmiana była „na chwilę”.' },
    4: { t: 'Nie w tej, w której piszesz kod. Najpierw wszystkie `INSERT`, potem `UPDATE`, a na końcu `DELETE`.\n\nNowy wiersz musi istnieć, zanim inny na niego wskaże. Stary można usunąć dopiero wtedy, gdy nikt już na niego nie wskazuje. Kolejności nie zmienisz ustawieniem. Możesz tylko rozdzielić kroki przez `flush()`:' },
    5: { t: 'Nie ma tu żadnego „zapisz”. W `UPDATE` są domyślnie **wszystkie** kolumny, nie tylko zmieniona. Tylko zmienione wyśle encja z `@DynamicUpdate`. Jedno stałe polecenie łatwiej wysyłać w paczkach, dlatego domyślne ustawienie zwykle wystarcza.\n\nGdy przypiszesz 999, a potem z powrotem starą kwotę, `UPDATE` nie pójdzie wcale. Liczy się stan na końcu:' },
    6: { t: 'Raport nie powinien niczego zmieniać ani tracić czasu na porównywanie. W tym trybie Hibernate nie trzyma kopii obiektów. Zmiana pola nie trafi do bazy, ale `remove` nadal usunie wiersz:' },
    7: { t: '1. `find` wczytuje wiersz i zapamiętuje jego stan.\n2. Zmieniasz pole. Bazy to jeszcze nie dotyczy.\n3. Przy `flush` Hibernate przegląda **każdy** zarządzany obiekt.\n4. Dla różnic wysyła `UPDATE`.\n5. `commit` zatwierdza zmiany.\n\nDlatego sesja z 20 000 obiektów jest wolna nawet wtedy, gdy zmieniasz jeden. Błąd z bazy, np. pusta wymagana kolumna, pojawia się w kroku 4, a nie w linii ze zmianą pola.' },
    8: { t: '- `AUTO` (domyślny): przed `commit` i przed zapytaniem HQL o **zmienioną tabelę**.\n- `COMMIT`: tylko przed `commit`.\n- `MANUAL`: tylko gdy sam wywołasz `flush()`.\n\n`find` nigdy nie wywołuje flush. Szuka po numerze, więc niewysłane zmiany mu nie przeszkadzają.\n\nW trybach `COMMIT` i `MANUAL` zapytanie liczy ze starych danych, bo pyta bazę, a nie sesję.' },
    9: { t: '`@Transactional(readOnly = true)` w Springu ustawia tryb `MANUAL`. Zmiana pola w takiej metodzie **przepadnie bez błędu**.\n\nPrzy imporcie tysięcy wierszy wywołuj co 50 obiektów `flush()` i `clear()`. Ustaw też `hibernate.jdbc.batch_size`, żeby polecenia szły paczkami.\n\nJawny `flush()` przydaje się jeszcze przed procedurą w bazie, która czyta zmienione dane.' },
    10: { t: '- Usuwasz konto i dodajesz nowe z tym samym adresem: `INSERT` idzie pierwszy i łamie `UNIQUE`. Wywołaj `flush()` pomiędzy.\n- Zapytanie w pętli po zmienianych obiektach: flush przy **każdym** obrocie.\n- Zapytanie SQL (`createNativeQuery`) w Springu widzi zmiany. Gdy startujesz przez `Configuration`, już nie: dodaj `addSynchronizedEntityClass`.\n- Zmiana „na chwilę” do wyświetlenia też zostanie zapisana.\n- Getter albo `@PostLoad`, który poprawia pole, zamienia zwykły odczyt w `UPDATE`.' },
    11: { t: 'Miało być ładniej na ekranie, a gwiazdki trafią do bazy. Nikt tu nie prosił o zapis, ale obiekt jest zarządzany i różni się od zapamiętanego stanu.\n\nTak samo działa zamiana imion na wielkie litery w raporcie albo przycięcie tekstu w getterze. W logu poznasz to po `UPDATE`, który pojawia się przy zwykłym odczycie:' },
    12: { t: 'Encji nie ruszasz, więc nie ma czego zapisać. Przekształcenia na potrzeby ekranu rób zawsze w osobnym obiekcie:' },
    13: { t: 'Zwykle nie: `AUTO` dba o to, by zapytania widziały twoje zmiany. `MANUAL` dla całej aplikacji to prosta droga do zgubionych zapisów.\n\nDla odczytów ustaw tryb tylko do odczytu. Dla masowych zmian użyj jednego polecenia `update` w HQL. Pamiętaj, że ominie ono `@PreUpdate` i obiekty już wczytane do sesji.' },
    14: { t: '- Hibernate porównuje obiekty z zapamiętanym stanem i przy `flush` wysyła różnice.\n- `flush` wysyła SQL, `commit` zatwierdza.\n- Kolejność to `INSERT`, `UPDATE`, `DELETE`, a nie kolejność z kodu.\n- Koszt rośnie z liczbą obiektów w sesji, a nie z liczbą zmian.\n- Do wyświetlania twórz rekordy.' },
  },
  o: {
    1: { A: 'Sprawdzanie danych przed zapisem', C: 'Usuwanie starych obiektów z sesji', D: 'Szukanie zmian innych użytkowników' },
    2: { A: 'Zatwierdza transakcję w bazie', B: 'Odłącza obiekty od sesji', C: 'Wczytuje obiekty na nowo z bazy' },
    4: { B: 'Kolumny name i salary', D: 'Trzy polecenia, po jednym na kolumnę' },
    5: { A: 'UPDATE idzie od razu po zmianie pola', C: 'Wyłącza wykrywanie zmian', D: 'Dodaje kolumnę z numerem wersji' },
    7: { C: 'Tak, jak w kodzie', D: 'INSERT, DELETE, UPDATE' },
    8: { A: 'Stare konto zostanie zastąpione', B: 'Powstaną dwa konta z tym adresem', D: 'Hibernate najpierw usunie stare konto' },
    13: { A: 'Tak, przed każdym zapytaniem', C: 'Tak, ale tylko dla nowych obiektów', D: 'Nie, w AUTO flush jest tylko przy commit' },
    14: { A: 'Tak, zawsze', B: 'Tak, w trybie AUTO', C: 'Tak, jeśli tabela była zmieniona' },
    15: { B: 'Nie, SQL omija sesję', C: 'Tylko po addSynchronizedEntityClass', D: 'Dopiero po commit' },
    18: { A: 'Blokuje wiersze przed zmianą', B: 'Zapytanie pobiera mniej kolumn', C: 'Zapytanie nie potrzebuje transakcji' },
    19: { B: 'Zapisze się przy commit', C: 'Zawsze wyjątek przy zmianie pola', D: 'Zapisze się, ale bez @PreUpdate' },
    20: { A: 'Dodam flush() po zmianie', B: 'Zamienię zmianę pola na merge', D: 'Przeniosę zmianę do kontrolera' },
    22: { A: 'Dodać clear() w każdym obrocie', B: 'Zamienić HQL na createNativeQuery', C: 'Dodać flush() przed każdym zapytaniem' },
    24: { A: 'Pętla po encjach w jednej sesji', B: 'Osobna transakcja na każdą osobę', D: 'Pętla po encjach z @DynamicUpdate' },
    25: { A: 'Możliwość cofnięcia transakcji', C: 'Sprawdzanie kluczy obcych', D: 'Warunek where na polach encji' },
    27: { B: 'Niczym, to dwie nazwy zapisu', C: 'flush zatwierdza, commit wysyła SQL', D: 'flush jest dla INSERT, commit dla UPDATE' },
    28: { A: 'Tak, SQL jest już w bazie', B: 'Tak, ale tylko nowe wiersze', D: 'Tak, jeśli odczytają w nowej sesji' },
    30: { A: 'commit sprawdza poprawność encji', B: 'Baza odpowiada z opóźnieniem', C: 'Sesja łączy wyjątki w jeden' },
    31: { B: 'catch nie łapie wyjątków z bazy', C: 'Spring rzuca go drugi raz', D: 'save działa w innym wątku' },
    32: { A: 'Nic, bo nie było save()', B: 'Zmiana zniknie po wyświetleniu', D: 'Hibernate zgłosi ostrzeżenie w logu' },
    33: { A: 'Tak, ze wszystkimi kolumnami', C: 'Tak, ale bez tej kolumny', D: 'Tylko z @DynamicUpdate' },
    34: { A: 'Nie, bo to nie jest encja', B: 'Tylko gdy podmienisz cały obiekt', C: 'Tylko z kaskadą MERGE' },
    35: { B: 'Nie, tablica to nadal ten sam obiekt', C: 'Tylko po podmianie tablicy', D: 'Tylko z @DynamicUpdate' },
    36: { A: 'Hibernate kopiuje go w całości', B: 'Pole jest wyłączone z porównań', D: 'Kopia powstaje dopiero przy flush' },
    37: { A: 'Jeden INSERT', C: 'UPDATE całej listy', D: 'INSERT i UPDATE właściciela' },
    38: { A: 'Nic, zawartość jest taka sama', B: 'Zgłosi wyjątek o podmianie', C: 'Porówna elementy i wyśle różnice' },
    39: { B: 'Tak, bo equals zwraca false', C: 'Tak, bo zmieniła się skala', D: 'Tak, bo to nowy obiekt' },
    40: { A: 'Czy baza ma trigger na SELECT', B: 'Czy relacje są LAZY', D: 'Czy strona nie została wysłana dwa razy' },
    41: { A: 'Usuwają indeksy na kolumnach', C: 'Zamykają sesję przed końcem', D: 'Nie są groźne, dane są te same' },
    42: { A: 'Liczbę zmienionych pól', B: 'Czy obiekt jest odłączony', C: 'Listę zmienionych encji' },
    43: { B: 'Zapisze dane od razu na stałe', C: 'Nic, zmiany poczekają na commit', D: 'Sam otworzy i zatwierdzi transakcję' },
    44: { A: 'Tabela jest coraz większa', B: 'Transakcja kopiuje stare wiersze', D: 'Sekwencja numerów się wyczerpuje' },
    45: { A: 'flush() działa tylko na pełnej sesji', C: 'clear() zatwierdza transakcję', D: 'Kolejność nie ma znaczenia' },
    46: { A: 'Zapiszą się przy następnym flush', B: 'Zapiszą się przy commit', C: 'Połączą się z nowo wczytanym obiektem' },
    47: { B: 'Powstają 2 transakcje po 50', C: 'Jeden UPDATE zmienia 50 wierszy', D: 'Sesja trzyma najwyżej 50 obiektów' },
    48: { A: 'Większa wartość batch_size', B: '@DynamicUpdate na obu encjach', D: 'Tryb MANUAL w tej transakcji' },
    49: { A: 'Wyłącza je w całej aplikacji', C: 'Wysyła osobny commit', D: 'Dodaje SELECT przed każdym UPDATE' },
    50: { A: 'Nic, każda zmienia inne pole', B: 'Druga osoba dostanie wyjątek', C: 'Baza połączy obie zmiany' },
    51: { B: 'Tak, wysyła tylko zmienione pola', C: 'Tak, jeśli baza blokuje wiersze', D: 'Tak, w trybie AUTO' },
    52: { A: 'Zapisuje encje po zamknięciu sesji', B: 'Działa bez połączenia z bazą', D: 'Wykrywa zmiany bez transakcji' },
    53: { D: 'Wyjątek o odłączonym obiekcie' },
    54: { A: 'Zadziała, liczy się stan końcowy', B: 'Oba adresy zostaną po staremu', C: 'Hibernate doda krok pośredni' },
    55: { C: 'Przy flush, po UPDATE', D: 'Przy commit, razem z DELETE' },
    56: { A: 'Dwa flush w jednej transakcji', B: 'Usunięcie i dodanie w dwóch sesjach', D: 'Usunięcie ograniczenia UNIQUE' },
    57: { A: 'Dobrze, każda linia jest zatwierdzona', C: 'Dobrze, sesja jest wtedy mniejsza', D: 'Można wtedy pominąć commit' },
    58: { A: 'Po każdej zmianie pola', B: 'Przed każdym find', C: 'Na końcu każdej transakcji' },
    59: { B: 'clear() przed procedurą', C: 'Nic, procedura widzi sesję', D: 'refresh() przed procedurą' },
    60: { A: 'Nową, Hibernate ją odczyta', B: 'null do czasu refresh', D: 'Nową, ale dopiero po commit' },
    61: { A: 'Zmiana, jeśli był flush', C: 'Zmiana bez późniejszych poleceń', D: 'Zmiana, wyjątek przyszedł po niej' },
    62: { B: 'Tyle samo co pierwszy', C: 'Po jednym na każdy obiekt w sesji' },
    64: { D: '6' },
    65: { A: 'Brak indeksu na kluczu obcym', C: 'Za mała pula połączeń', D: 'Za dużo relacji LAZY' },
    66: { A: 'Przez liczbę UPDATE w logu', B: 'Przez session.isDirty()', C: 'Przez statistics.getPrepareStatementCount()' },
    67: { B: 'Zapisze ją przy commit', C: 'Zgłosi błąd kompilacji', D: 'Zamieni UPDATE na nowy INSERT' },
    68: { A: 'Nowa data', D: 'Wyjątek przy flush' },
    69: { A: 'Nie, obiekt jest chroniony', C: 'Nie, zmiana przepadnie bez błędu', D: 'Tylko po dodatkowym flush()' },
    70: { A: 'Nic, commit i tak robi flush', B: 'Będzie szybciej i bez skutków ubocznych', C: 'Każdy zapis zgłosi wyjątek' },
    71: { B: 'Zawsze zawiera twoje zmiany', C: 'Zawiera tylko twoje zmiany', D: 'Wyjątek o niewysłanych zmianach' },
    72: { A: 'Ten sam obiekt ze starą wartością', B: 'Nową, osobną kopię z bazy', D: 'Dwa obiekty z różnymi wartościami' },
    73: { A: 'Nie, tylko dla wczytanych', C: 'Tak, ale dopiero po commit', D: 'Tylko gdy numer nadaje SEQUENCE' },
    74: { A: 'Tylko nazwy zmienionych pól', B: 'Tylko numer i wersję', C: 'Tekst ostatniego UPDATE' },
    75: { B: 'Encje w trybie AUTO', C: 'Encje i @DynamicUpdate', D: 'Encje i flush po każdej stronie' },
    76: { A: 'Nie, setter zgłasza zmianę', B: 'Tylko z @DynamicUpdate', D: 'Tak, ale tylko dla pól public' },
    77: { A: 'Tak, wywoła setter jeszcze raz', C: 'Tak, w trybie AUTO', D: 'Tak, ale tylko przy INSERT' },
    78: { A: 'DELETE, bo był pierwszy w kodzie', B: 'Oba w jednej paczce', C: 'Zależy od kolejności tabel' },
    79: { B: 'DELETE trwa najdłużej', C: 'Tak każe standard SQL', D: 'Żeby można było go jeszcze odwołać' },
    80: { A: 'Tak, inaczej DELETE pójdzie pierwszy', B: 'Tak, i to z clear()', D: 'Nie, baza sama przepnie klucze' },
    81: { A: 'Tak, przez hibernate.order_updates', C: 'Tak, adnotacją @OrderBy', D: 'Tak, trybem MANUAL' },
    82: { A: 'W zarządzanej encji', B: 'W encji z trybem MANUAL', C: 'W transakcji otwartej do kliknięcia' },
    84: { D: '0' },
    85: { A: 'Sprawdzanie reguł przed zapisem', C: 'Wykrywanie zmian innych użytkowników', D: 'Usuwanie nieużywanych encji z sesji' },
    86: { A: 'To samo, commit jest nowszą nazwą', B: 'flush zapisuje na stałe, commit zamyka sesję', C: 'commit wysyła SQL, flush zatwierdza' },
    87: { B: 'Po każdej zmianie pola', C: 'Przed każdym find i HQL', D: 'Tylko przed commit' },
    88: { A: 'Baza sprawdza UNIQUE z opóźnieniem', B: 'Brakuje indeksu na kolumnie', D: 'remove działa dopiero po commit' },
    89: { A: 'W porządku, raport nic nie zapisuje', C: 'Trzeba dodać @DynamicUpdate', D: 'Brakuje merge po zmianie' },
    90: { A: 'Czy pętla ma jawny flush()', B: 'Czy encja ma setter', C: 'Czy findByEmail zwraca Optional' },
    91: { B: 'Hibernate zawsze zapisuje nowe kolumny', C: 'Kolumna nie ma indeksu', D: 'Pole boolean nie może być w encji' },
    92: { A: 'Wywołać session.isDirty()', B: 'Usuwać pola po jednym', D: 'Policzyć flush w statystykach' },
    93: { A: 'IDENTITY i jeden flush na końcu', C: 'MANUAL i jeden commit', D: 'Osobną transakcję na każdy wiersz' },
    94: { A: 'flush jeszcze raz po poprawce', B: 'clear i ponowny flush', C: 'refresh i ponowna zmiana pola' },
    95: { B: 'Tak, encja jest nadal zarządzana', C: 'Tak, przy końcu żądania', D: 'Nie, bo encje są tylko do odczytu' },
    96: { A: 'Tak, przy najbliższym flush', B: 'Tak, jeśli encja jest w sesji', D: 'Tak, ale tylko po commit w psql' },
    97: { A: 'Zmieni się klucz główny w bazie', C: 'Powstanie drugi wiersz', D: 'Nic, zmiana zostanie pominięta' },
    98: { A: 'find: flush przed odczytem', B: 'MANUAL: flush tylko przy commit', C: 'COMMIT: flush przed każdym HQL' },
    100: { A: 'Każdą zmianę wysyła dopiero merge', B: 'flush zapisuje zmiany na stałe', D: 'SQL idzie w chwili zmiany pola' },
  },
  w: {
    1: 'Dzięki niemu wystarczy zmienić pole, by powstał UPDATE. Hibernate nie ocenia, czy wartość jest dobra, tylko czy jest inna niż po wczytaniu. Cudzych zmian w bazie też tak nie zauważy.',
    2: 'Transakcja trwa dalej i nadal można ją cofnąć. Obiekty też zostają w sesji, odłącza je dopiero clear(). Najłatwiej zapamiętać: flush wysyła, commit zatwierdza.',
    3: 'Obiekt jest zarządzany, więc zmiana pola wystarczyła. Przy końcu transakcji Hibernate porównał 999 z zapamiętanym 100 i wysłał UPDATE. Metoda „zapisz” nie jest potrzebna.',
    4: 'To ustawienie domyślne: jedno gotowe polecenie pasuje do każdej zmiany, więc można je powtarzać i wysyłać w paczkach. Kolumny bez zmian dostają tę samą wartość co wcześniej.',
    5: 'Przydaje się przy tabelach z wieloma lub bardzo dużymi kolumnami. Chwila wysłania się nie zmienia, nadal jest to flush. Ceną są różne polecenia, które gorzej łączą się w paczki.',
    6: 'Na końcu wartość jest taka jak po wczytaniu, więc poszedł tylko SELECT. Hibernate nie liczy przypisań, porównuje stan początkowy z końcowym. To krzesło odstawione na miejsce.',
    7: 'Nowe wiersze muszą istnieć, zanim ktoś na nie wskaże, a stare znikają, gdy nikt już na nie nie wskazuje. Kolejność z kodu nie ma znaczenia między tymi grupami.',
    8: 'INSERT poszedł przed DELETE, gdy stary wiersz jeszcze istniał, więc baza zobaczyła dwa takie adresy. W kodzie kolejność była dobra i to właśnie myli. Pomaga flush() po remove.',
    9: 'flush() wysłał DELETE, zanim powstał nowy INSERT, więc adres był już wolny. Całość to nadal jedna transakcja: gdyby zapis się nie udał, stare konto by wróciło.',
    10: 'Przed zapytaniem o Worker Hibernate sam wykonał flush, bo ta tabela miała niewysłaną zmianę. Baza widzi więc nową pensję. To wygoda trybu AUTO, który dba o zgodne wyniki.',
    11: 'UPDATE pójdzie dopiero przy commit, więc zapytanie widzi stary stan. Obiekt w pamięci ma już 999, ale HQL pyta bazę, a nie sesję. Wyjątku ani ostrzeżenia nie ma.',
    12: 'W tym trybie nawet commit nie wysyła zmian. Nie ma też ostrzeżenia, więc błąd wychodzi dopiero przy oglądaniu danych. Kto ustawia MANUAL, sam odpowiada za flush().',
    13: 'Hibernate sprawdza, jakich tabel dotyczy zapytanie, i oszczędza zbędną pracę. Notatki nie zależą od pensji, więc wynik i tak będzie dobry. UPDATE pójdzie później, przed commit.',
    14: 'find szuka po numerze i nie zależy od niewysłanych zmian. Jeśli obiekt jest w sesji, odda go z pamięci, razem z twoją zmianą. Flush wywołują zapytania, a nie find.',
    15: 'Tak działa start przez JPA. Hibernate nie zna tabel z SQL, więc na wszelki wypadek wysyła wszystko. addSynchronizedEntityClass jest potrzebne przy starcie bez JPA.',
    16: 'Tutaj zapytanie SQL nie wywołało flush, więc baza miała jeszcze starą pensję. Pomaga addSynchronizedEntityClass lub flush(). Ten sam kod w Springu wypisałby 1, stąd wiele nieporozumień.',
    17: 'Dane wczytano tylko do odczytu, więc zmiana nie trafiła do bazy. Hibernate nie ma nawet z czym ich porównać. Wyjątku nie zobaczysz, dlatego nie używaj tego trybu przy edycji.',
    18: 'Przy tysiącach obiektów to mniej pamięci i szybszy koniec transakcji. Zapytanie pozostaje takie samo, z tymi samymi kolumnami. Mniej kolumn pobierze dopiero rekord.',
    19: 'Spring ustawia tryb MANUAL, więc nikt nie wykona flush. Zmianę widać tylko w obiekcie, przez co ekran może pokazać wartość, której nie ma w bazie. Sprawdzaj to przy „znikających” zapisach.',
    20: 'readOnly mówi: „ta metoda tylko czyta”. Jeśli zapisuje, adnotacja jest błędna. Jawny flush() obchodziłby problem i mylił czytelnika, a w kontrolerze nie ma transakcji.',
    21: 'Każde zapytanie wymusza flush, a flush przegląda wszystkie obiekty. Sto razy po sto to 10 000 porównań. Przy tysiącu obiektów zrobi się ich milion, więc czas rośnie gwałtownie.',
    22: 'Zostanie jeden flush i jedno zapytanie. clear() zgubiłby niewysłane zmiany, a zapytanie SQL w Springu też wywołuje flush. Najlepiej pobierz dane przed pętlą do mapy.',
    23: 'Hibernate nie wie z góry, który się zmienił, więc sprawdza każdy, pole po polu. Dlatego koszt zależy od wielkości sesji, a nie od liczby zmian. Trzymaj małe sesje.',
    24: 'Baza policzy wszystko sama, bez przesyłania wierszy: update Worker set salary = salary * 1.1. Pętla to 50 000 obiektów w pamięci i tyle samo UPDATE, a @DynamicUpdate tego nie zmniejszy.',
    25: 'Obiekty już wczytane do sesji będą też nieaktualne, więc wywołaj potem clear(). Transakcja i klucze działają normalnie. Datę zmiany ustaw w tym samym poleceniu.',
    26: 'flush wysłał UPDATE, ale rollback go cofnął. Widoczne w logu polecenie nie znaczy więc, że dane zostały zmienione. O tym decyduje dopiero commit.',
    27: 'commit sam najpierw wykonuje flush, a dopiero potem zatwierdza, dlatego zwykle nie wywołujesz flush ręcznie. Różnicę widać przy błędzie: po flush da się jeszcze wszystko cofnąć.',
    28: 'Baza chroni niezatwierdzone zmiany przed innymi transakcjami, nawet gdy SQL już do niej dotarł. Nowa sesja nic tu nie pomoże. Widzi je tylko twoja transakcja.',
    29: 'Java pozwala ustawić null, a dopiero UPDATE sprawdza kolumnę w bazie. Bez jawnego flush() program wypisałby „ok”, a wyjątek pojawiłby się później, przy commit.',
    30: 'Ślad błędu wskazuje na commit, choć przyczyna leży kilka linii wyżej. Aby zobaczyć błąd bliżej przyczyny, wywołaj flush() po podejrzanej zmianie. Po znalezieniu usuń go.',
    31: 'save tylko zaplanował zmianę, więc blok catch skończył się, zanim baza odpowiedziała. Użyj saveAndFlush, jeśli chcesz złapać błąd tutaj. Po takim błędzie transakcja i tak się cofnie.',
    32: 'Hibernate nie zna twoich intencji, widzi tylko różnicę. Brak save() niczego nie zmienia, bo obiekt jest zarządzany. Do wyświetlania twórz rekordy.',
    33: 'Tego pola nie ma w tabeli, więc nie bierze udziału w porównaniu. Dobre miejsce na wartości pomocnicze, np. etykietę na ekran. Jeśli zmienisz przy tym zwykłe pole, UPDATE pójdzie.',
    34: 'Pola obiektu wbudowanego są zwykłymi kolumnami tej samej tabeli, więc porównywane są po kolei. Nie musisz podmieniać całego adresu. Kaskada też nie jest potrzebna, bo to nie relacja.',
    35: 'Przy takich polach trzyma osobną kopię, co kosztuje pamięć: plik 5 MB zajmie 10 MB. Dzięki temu zauważy zmianę nawet w tym samym obiekcie tablicy. Duże pliki trzymaj poza encją.',
    36: 'Obiektu niezmiennego nie da się zmienić w środku, więc nie trzeba go kopiować. Zmiana oznacza nowy obiekt, a to widać od razu. Kolejny powód, by w konwerterach używać rekordów.',
    37: 'Lista bez @OrderColumn nie ma klucza wiersza, więc Hibernate nie umie wskazać jednego i zapisuje całość od nowa. Set wysłałby jeden INSERT. Przy długich listach to duża różnica.',
    38: 'Nowa lista to dla niego nowa kolekcja, więc zawartości nawet nie porównuje. Zmieniaj istniejącą: clear() i addAll() albo pojedyncze add i remove.',
    39: 'Hibernate porównuje je przez compareTo, które pomija liczbę zer po przecinku. equals uznałoby je za różne. Pamiętaj o tym we własnym kodzie i w testach z BigDecimal.',
    40: 'Np. getter, który przycina tekst i zapisuje go w polu. Hibernate widzi różnicę i uznaje ją za twoją zmianę. Sam odczyt z bazy ani leniwa relacja UPDATE nie wywołają.',
    41: 'Dwie osoby, które tylko oglądają stronę, mogą sobie przeszkadzać. Domyślny UPDATE wysyła wszystkie kolumny, więc może też przywrócić starą wartość innego pola.',
    42: 'Wygodne w testach: po metodzie odczytu powinno być false. Metoda odpowiada tylko tak lub nie, nazwy pola nie poda. Uważaj, bo sama przegląda wszystkie obiekty sesji.',
    43: 'Komunikat: no transaction is in progress. Hibernate nie otworzy jej za ciebie, bo nie wie, gdzie ma się skończyć. Umieść zmianę i flush w inTransaction.',
    44: 'Każdy nowy obiekt zostaje w pamięci, więc następne porównanie trwa dłużej. Co 50 obiektów wywołaj flush() i clear(). Wielkość tabeli ma tu dużo mniejsze znaczenie.',
    45: 'W odwrotnej kolejności dane przepadną bez błędu, bo sesja zapomni o nich, zanim powstanie SQL. Zapamiętaj: najpierw wyślij, potem sprzątaj. Transakcji żadna z tych metod nie kończy.',
    46: 'Jest odłączony, więc żaden flush go nie obejmie. Gdy wczytasz ten sam wiersz, powstanie nowy obiekt, bez twojej zmiany. W pętli importu nie trzymaj więc starych referencji.',
    47: 'Mniej podróży do bazy, a poleceń i danych jest tyle samo. Transakcja nadal jest jedna. Wielkości sesji to ustawienie nie ogranicza, o to dbasz sam przez clear().',
    48: 'Hibernate ułoży polecenia według typu, więc paczki będą pełne. Bez tego każda zmiana typu zaczyna nową paczkę, często z jednym poleceniem. Dla INSERT jest osobne order_inserts.',
    49: 'W jednej paczce może być tylko to samo polecenie. Gdy jeden obiekt zmienił pensję, a drugi imię, powstają dwa różne. Przy masowych zapisach zostań przy pełnym UPDATE.',
    50: 'Jej UPDATE zawiera także kolumnę, której nie dotykała, ze starą wartością. @DynamicUpdate zmniejsza ryzyko, ale pewną ochronę daje @Version, bo wykrywa konflikt.',
    51: 'Gdy dwie osoby zmienią to samo pole, nadal wygra ostatnia, bez ostrzeżenia. @DynamicUpdate decyduje o kolumnach, a @Version sprawdza, czy ktoś był szybszy. Można używać obu.',
    52: 'Trzeba samemu wywołać insert, update lub delete. W zamian pamięć nie rośnie i nie ma czego porównywać. Dobre do importów, słabe do zwykłej pracy z formularzem.',
    53: 'Nikt nie porównał obiektu, bo ta sesja niczego nie pamięta. Brakuje session.update(worker). Kto przywykł do zwykłej sesji, łatwo o tym zapomina, a wyjątku nie ma.',
    54: 'Baza sprawdza każde polecenie osobno, więc po pierwszym dwa konta mają ten sam adres. Pomaga wartość tymczasowa i flush, a dopiero potem właściwe adresy.',
    55: 'Przy IDENTITY Hibernate musi wstawić wiersz od razu, żeby poznać numer, a DELETE czeka na flush. Znów INSERT jest pierwszy, więc problem z UNIQUE jest ten sam.',
    56: 'Jeden UPDATE, ten sam numer i nienaruszone klucze obce. Usunięcie i dodanie zmienia tożsamość wiersza, więc inne tabele tracą powiązanie. Dwie sesje dodatkowo rozdzielą transakcję.',
    57: 'Nic nie jest dzięki temu pewniejsze, bo zatwierdza dopiero commit. Każdy flush przegląda za to całą sesję. Jest potrzebny dla kolejności, wczesnego błędu lub porcji.',
    58: 'Np. DELETE przed INSERT albo procedura w bazie, która czyta te dane. Na końcu transakcji jest zbędny, bo commit zrobi to sam. find też go nie potrzebuje.',
    59: 'Procedura widzi tylko to, co dotarło do bazy, a nie obiekty w pamięci Javy. clear() i refresh() porzuciłyby twoje zmiany. Po procedurze odśwież dane, które ona zmieniła.',
    60: 'Hibernate wysłał UPDATE i nie zagląda do wiersza drugi raz, więc o triggerze nie wie. Pomaga refresh() albo @Generated na tym polu. Inaczej ekran pokaże nieaktualną wartość.',
    61: 'Dla RuntimeException Spring cofa transakcję, także po flush. Przy wyjątku sprawdzanym domyślnie zatwierdza! Jeśli takiego używasz, dodaj rollbackFor.',
    62: 'Po pierwszym flush zapamiętany stan jest już aktualny, więc nie ma różnic. Samo porównanie jednak się odbywa, i to dla każdego obiektu. Zbędny flush też kosztuje.',
    63: 'Liczy się tylko różnica między stanem początkowym a końcowym. Wartości pośrednich baza nigdy nie zobaczy. Jeśli mają zostać w historii, zapisz je jako osobne wiersze.',
    64: 'Każdy flush wysłał swoją różnicę i zapamiętał nowy stan. Bez nich wystarczyłby jeden UPDATE. To prosty przykład, dlaczego flush „na wszelki wypadek” spowalnia program.',
    65: 'Ta metoda przegląda obiekty w sesji, więc czas zjada porównywanie, a nie baza. Policz statistics.getFlushCount() i liczbę obiektów w sesji. Potem przenieś zapytania poza pętlę.',
    66: 'Potrzebne jest hibernate.generate_statistics=true. Liczba UPDATE nic nie powie, bo flush bez zmian nie wysyła SQL. A właśnie te puste przebiegi bywają najdroższe.',
    67: 'Dobre dla słowników i widoków: Hibernate nie trzyma kopii i nie porównuje. Usuwanie i dodawanie nadal działa. Pamiętaj, że pominięta zmiana nie daje wyjątku.',
    68: 'Kolumny nie ma w UPDATE, więc baza jej nie zmieni. Obiekt w Javie pokaże jednak nową wartość aż do ponownego wczytania. Najlepiej nie dawaj temu polu settera.',
    69: 'readOnly na obiekcie wyłącza porównywanie pól, a nie usuwanie. Nie traktuj go więc jako zabezpieczenia danych. Przed usunięciem chronią uprawnienia w bazie.',
    70: 'commit w tym trybie nie robi flush, więc zmiana znika bez wyjątku. To jedna z najtrudniejszych do znalezienia przyczyn zgubionych danych. Szukaj jej w ustawieniach sesji.',
    71: 'Zapytanie nie wywołuje wtedy flush, więc liczy ze starych danych w bazie. Raport wygląda poprawnie, tylko suma się nie zgadza. Wywołaj flush() przed nim albo zostań przy AUTO.',
    72: 'Sesja ma jeden obiekt dla wiersza i nie nadpisuje go wynikiem zapytania. W trybie AUTO baza też ma już nową wartość, bo wcześniej był flush. Do odświeżenia służy refresh.',
    73: 'persist czyni go zarządzanym, więc dalsze zmiany też zostaną wysłane. Przy SEQUENCE zobaczysz INSERT i osobny UPDATE. Ustaw pola przed persist, a wystarczy jedno polecenie.',
    74: 'To dodatkowa pamięć: drugie tyle danych co same obiekty. Po flush kopia się odnawia, dlatego ta sama zmiana nie idzie dwa razy. W trybie tylko do odczytu kopii nie ma.',
    75: 'Rekordy nie są zarządzane, więc nie ma kopii ani porównań, a stronicowanie ogranicza liczbę wierszy. @DynamicUpdate dotyczy zapisu, więc przy czytaniu nic nie da.',
    76: 'Ważna jest zmiana wartości, a nie sposób. Hibernate nie wie, kto i jak ją zrobił. Metoda raise(50) jest lepsza niż setter, bo nazywa to, co się dzieje, i może sprawdzić regułę.',
    77: 'Hibernate zna tylko wartości i pyta, czy są inne niż przedtem. Zmiana pola z pominięciem settera przejdzie. Reguły sprawdza twój kod, Bean Validation lub CHECK w bazie.',
    78: 'Zasada INSERT, UPDATE, DELETE dotyczy wszystkich encji razem, a nie każdej tabeli osobno. Kolejność z kodu się nie liczy. Jeśli musi być inaczej, wywołaj flush() po remove.',
    79: 'Najpierw UPDATE przepina klucze obce, a potem wiersz można usunąć. Odwrotna kolejność łamałaby klucz obcy. Kłopot sprawia tylko UNIQUE, gdy nowy wiersz ma tę samą wartość.',
    80: 'Tutaj kolejność Hibernate pomaga: w chwili usuwania nikt już nie wskazuje na dział. Baza sama niczego nie przepina. flush jest potrzebny dopiero wtedy, gdy ta kolejność przeszkadza.',
    81: 'Rozdziel kroki sam: zmiana, flush, następna zmiana. order_updates układa tylko same UPDATE między sobą, a @OrderBy sortuje listy przy odczycie. MANUAL zmienia chwilę, a nie kolejność.',
    82: 'Encję wczytaj i zmień dopiero przy zapisie. Zarządzaną zapisałby pierwszy flush, a transakcja otwarta na czas pisania trzymałaby połączenie i blokady.',
    83: '1 SELECT i 100 UPDATE. Jedno polecenie HQL zrobiłoby to samo za 1. Paczki nie zmniejszą liczby poleceń, tylko liczbę podróży do bazy.',
    84: 'Dla niezmienionych obiektów UPDATE nie powstaje, bo nowa pensja równa się zapamiętanej. Porównać trzeba było jednak całą setkę. HQL z warunkiem na różnicę też zmieniłby 40.',
    85: 'Dodaj, że odbywa się przy flush i kosztuje przy dużych sesjach. Podaj przykład: find, zmiana pola, commit. Zmiany innych użytkowników wykrywa coś innego: @Version.',
    86: 'Po flush wciąż możliwy jest rollback, a inni nie widzą zmian. Dodaj, że commit sam wykonuje flush. Zapytają pewnie, po co więc flush ręczny: dla kolejności i wczesnego błędu.',
    87: 'Jawne session.flush() działa w każdym trybie. Podkreśl słowo „zmienione”: zapytanie o inną tabelę flush nie wywoła, a find nigdy. Dodaj różnicę przy zapytaniach SQL.',
    88: 'Rozwiązanie: flush() pomiędzy albo zmiana istniejącego wiersza. Dodaj, dlaczego Hibernate tak robi: nowe wiersze muszą być gotowe, zanim inne na nie wskażą.',
    89: 'Raport zmieniłby dane, choć nikt o to nie prosił. Obiekt jest zarządzany, więc merge nie jest potrzebny, by szkoda powstała. Przekształć tekst w rekordzie.',
    90: 'Każde zapytanie o zmienioną tabelę robi flush, więc pętla płaci podwójnie. Pobierz potrzebne dane jednym zapytaniem przed pętlą. Brak jawnego flush() w kodzie niczego nie dowodzi.',
    91: 'Pole boolean nie może mieć null, więc po odczycie ma false, a zapamiętany stan mówi co innego. Uzupełnij stare wiersze i dodaj NOT NULL. Samo Boolean też by pomogło.',
    92: 'W UPDATE zostanie tylko zmieniona kolumna, więc od razu widać winnego. isDirty() powie jedynie, że coś się zmieniło. Po znalezieniu przyczyny możesz adnotację usunąć.',
    93: 'Przy IDENTITY paczki INSERT się nie włączą. flush i clear trzymają małą sesję, a batch_size zmniejsza liczbę podróży. Osobna transakcja na wiersz byłaby najwolniejsza.',
    94: 'Po wyjątku stan sesji nie jest pewny, a baza mogła już odrzucić całą transakcję. Zacznij od nowa: wczytaj, popraw, zapisz. Dane sprawdź przed zapisem, by nie liczyć na bazę.',
    95: 'Transakcja się skończyła, a obiekt jest odłączony, więc nikt go nie porówna. Kontroler pokaże jednak zmienioną wartość. Przenieś zmianę do serwisu albo zwracaj rekord.',
    96: 'O zmianach z zewnątrz dowiesz się po refresh albo dzięki @Version. Porównanie dotyczy obiektu i jego kopii w pamięci, a żadne z nich nie wie o psql. Baza nikogo nie powiadamia.',
    97: 'Tożsamości encji nie wolno zmieniać, bo sesja i inne tabele rozpoznają ją po numerze. Utwórz nową i przepisz dane. Jeśli numer się zmienia, to znak, że powinien być zwykłą kolumną.',
    98: 'Pozostałe trzy opisy są odwrotne do prawdy: find nie robi flush, MANUAL nie robi go nawet przy commit, a COMMIT pomija zapytania. AUTO jest więc najbezpieczniejsze.',
    99: 'Log SQL w zadaniach pokazuje to wprost. Pozostałe zdania to częste pomyłki: flush nie kończy transakcji, find go nie wywołuje, a DELETE idzie na końcu.',
    100: 'Pamiętaj o kolejności INSERT, UPDATE, DELETE i o małych sesjach. Między zmianą pola a SQL może minąć sporo czasu. Dlatego błędy z bazy pojawiają się dalej, niż powstały.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: podglądamy wysyłany SQL', t: 'Hibernate pozwala podejrzeć każde polecenie tuż przed wysłaniem. Zapisujemy pierwsze słowo każdego z nich i sprawdzamy pięć sytuacji.\n\n1. **Zmiana i powrót do starej wartości.** Jest tylko `select`. Stan końcowy jest taki jak na zdjęciu.\n2. **Kolejność.** W kodzie jest: usuń, zmień, dodaj. Do bazy idzie: `insert`, `update`, `delete`.\n3. **Zapytanie w środku.** Zmiana pensji idzie **przed** zapytaniem o sumę, więc suma jest aktualna.\n4. **To samo w trybie `COMMIT`.** Suma jest stara, a `update` idzie dopiero na końcu.\n5. **Ten sam login.** Usuwamy konto i dodajemy nowe z tym samym loginem. Bez `flush()` `insert` idzie pierwszy i łamie `UNIQUE`. Z `flush()` działa.\n\nTakie podglądanie przydaje się w testach. Możesz sprawdzić, że ekran do czytania nie wysyła żadnego `update`.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.FlushMode;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;
import org.hibernate.exception.ConstraintViolationException;
import org.hibernate.resource.jdbc.spi.StatementInspector;

@Entity
class Worker {
    @Id Integer id;
    @Column(unique = true) String login;
    int salary;

    Worker() { }
    Worker(Integer id, String login, int salary) { this.id = id; this.login = login; this.salary = salary; }
}

static final List<String> LOG = new ArrayList<>();
static SessionFactory factory() {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .addAnnotatedClass(Worker.class);
    StatementInspector inspector = sql -> { LOG.add(sql.substring(0, sql.indexOf(' '))); return sql; };
    configuration.getProperties().put("hibernate.session_factory.statement_inspector", inspector);
    return configuration.buildSessionFactory();
}
static void run(SessionFactory factory, String title, java.util.function.Consumer<Session> work) {
    LOG.clear();
    factory.inTransaction(work);
    System.out.println(title + ": " + LOG);
}
static long sum(Session session) { return session.createSelectionQuery("select sum(salary) from Worker", Long.class).getSingleResult(); }

SessionFactory factory = factory();
factory.inTransaction(session -> {
    session.persist(new Worker(1, "ala", 100));
    session.persist(new Worker(2, "olek", 200));
});

run(factory, "1. tam i z powrotem", session -> {
    Worker ala = session.find(Worker.class, 1);
    ala.salary = 999;
    ala.salary = 100;
});
run(factory, "2. usun, zmien, dodaj", session -> {
    session.remove(session.find(Worker.class, 2));
    session.find(Worker.class, 1).salary = 110;
    session.persist(new Worker(3, "ewa", 300));
});
run(factory, "3. AUTO", session -> {
    session.find(Worker.class, 1).salary = 200;
    System.out.println("   suma " + sum(session));
});
run(factory, "4. COMMIT", session -> {
    session.setHibernateFlushMode(FlushMode.COMMIT);
    session.find(Worker.class, 1).salary = 0;
    System.out.println("   suma " + sum(session));
});
for (boolean flush : new boolean[] {false, true}) {
    try {
        run(factory, "5. flush " + flush, session -> {
            session.remove(session.find(Worker.class, 3));
            if (flush) session.flush();
            session.persist(new Worker(4, "ewa", 300));
        });
    } catch (ConstraintViolationException e) {
        System.out.println("5. flush " + flush + ": UNIQUE! " + LOG);
    }
}
factory.close();
// Wynik:
// 1. tam i z powrotem: [select]
// 2. usun, zmien, dodaj: [select, select, insert, update, delete]
//    suma 500
// 3. AUTO: [select, update, select]
//    suma 500
// 4. COMMIT: [select, select, update]
// 5. flush false: UNIQUE! [select, insert]
// 5. flush true: [select, delete, insert]`,
    grafika: { plik: 'tryby-flush', svg: ['tabele', { title: 'Kiedy zmiana idzie do bazy?', alt: 'Tabela trzech trybów flush: AUTO, COMMIT i MANUAL. Kolumny pokazują, czy zmiany idą przed zapytaniem HQL, przed commit i przy jawnym flush, oraz co może pójść źle.', note: 'W każdym trybie jawne session.flush() wysyła zmiany od razu.', tables: [{ name: 'Trzy tryby', cols: ['tryb', 'przed HQL', 'przed commit', 'po flush()', 'czego pilnować'], rows: [['AUTO', 'tak', 'tak', 'tak', 'zapytań w pętli'], ['COMMIT', 'nie', 'tak', 'tak', 'starych wyników'], ['MANUAL', 'nie', 'nie', 'tak', 'zgubionych zmian']], cell: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,1': 'host', '1,2': 'ok', '1,3': 'ok', '2,1': 'host', '2,2': 'no', '2,3': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: import, raport i podwyżka', t: 'Nocny program wczytuje 1000 pracowników, drukuje raport i daje podwyżkę. Każdy krok robi to innym sposobem, dobranym do zadania.\n\n1. **Import porcjami.** Co 50 osób `flush()` i `clear()`. W sesji nigdy nie ma więcej niż 50 obiektów. Bez tego byłoby ich 1000, a każde porównanie obejmowałoby wszystkie.\n2. **Paczki.** Z `hibernate.jdbc.batch_size` sterownik dostaje po 50 wierszy naraz. Numery nadajemy sami, bo `IDENTITY` wyłącza paczki przy `INSERT`.\n3. **Raport tylko do odczytu.** Zamieniamy imiona na wielkie litery w **rekordzie**. Żadnego `UPDATE`.\n4. **Ten sam raport na encjach.** Zamiana w samym obiekcie wysyła 10 zmian do bazy. Nikt o to nie prosił.\n5. **Podwyżka dla wszystkich** to jedno polecenie HQL. Żadnego obiektu nie trzeba wczytywać.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Worker {
    @Id Integer id;
    String name;
    int salary;

    Worker() { }
    Worker(Integer id, String name, int salary) { this.id = id; this.name = name; this.salary = salary; }
}

record WorkerLine(String name, int salary) { }

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true")
            .setProperty("hibernate.jdbc.batch_size", "50");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static int importAll(SessionFactory factory, int count) {       // zwraca najwieksza liczbe obiektow w sesji
    int[] most = {0};
    factory.inTransaction(session -> {
        for (int i = 1; i <= count; i++) {
            session.persist(new Worker(i, "osoba" + i, 100));
            most[0] = Math.max(most[0], session.getStatistics().getEntityCount());
            if (i % 50 == 0) {
                session.flush();
                session.clear();
            }
        }
    });
    return most[0];
}
static List<Worker> firstTen(Session session, boolean readOnly) {
    return session.createSelectionQuery("from Worker order by id", Worker.class).setMaxResults(10).setReadOnly(readOnly).getResultList();
}

SessionFactory factory = factory(Worker.class);
var statistics = factory.getStatistics();

System.out.println("import: najwiecej w sesji " + importAll(factory, 1000) + ", zapisano " + statistics.getEntityInsertCount());

factory.inTransaction(session -> {
    List<WorkerLine> lines = firstTen(session, true).stream().map(w -> new WorkerLine(w.name.toUpperCase(), w.salary)).toList();
    System.out.println("raport: " + lines.getFirst());
});
System.out.println("raport z rekordem, zmian w bazie: " + statistics.getEntityUpdateCount());

factory.inTransaction(session -> firstTen(session, false).forEach(w -> w.name = w.name.toUpperCase()));
System.out.println("raport na encjach, zmian w bazie: " + statistics.getEntityUpdateCount());

statistics.clear();
int changed = factory.fromTransaction(session -> session.createMutationQuery("update Worker set salary = salary + 10").executeUpdate());
System.out.println("podwyzka: osob " + changed + ", polecen " + statistics.getPrepareStatementCount() + ", wczytanych obiektow " + statistics.getEntityLoadCount());
factory.inSession(session -> System.out.println("w bazie: " + session.find(Worker.class, 1).name + " " + session.find(Worker.class, 1000).salary));
factory.close();
// Wynik:
// import: najwiecej w sesji 50, zapisano 1000
// raport: WorkerLine[name=OSOBA1, salary=100]
// raport z rekordem, zmian w bazie: 0
// raport na encjach, zmian w bazie: 10
// podwyzka: osob 1000, polecen 1, wczytanych obiektow 0
// w bazie: OSOBA1 110` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **W logu jest `UPDATE`, choć tylko czytasz.** Kod zmienia pole encji na potrzeby ekranu albo robi to getter.\n- **`UNIQUE` przy zamianie „usuń i dodaj”.** `INSERT` idzie przed `DELETE`. Wstaw `flush()` pomiędzy.\n- **Wyjątek bazy wskazuje na `commit`, a nie na linię ze zmianą.** Błąd wychodzi dopiero przy `flush`.\n- **Zapytanie zwraca stare dane.** Tryb `COMMIT` lub `MANUAL` albo zwykły SQL bez podanej encji.\n- **W metodzie Springa nic się nie zapisuje.** Ma `readOnly = true`.\n- **Import zwalnia z każdą minutą.** Sesja rośnie. Dodaj `flush()` i `clear()` co 50.\n- **Po `clear()` zginęły zmiany.** Nie było przed nim `flush()`.\n- **Paczki nie działają przy `INSERT`.** Numery nadaje `IDENTITY`. Użyj `SEQUENCE`.' },
];
