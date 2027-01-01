// 12/14 Kaskady: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Zapisujesz playlistę z dwudziestoma piosenkami. Czy naprawdę trzeba wywołać `persist` 21 razy? Nie. Kaskada robi to za ciebie. Ta sama kaskada potrafi też usunąć o wiele za dużo.\n\nPo tej lekcji będziesz umieć:\n\n- włączyć zapis dzieci razem z rodzicem,\n- odróżnić `REMOVE` od `orphanRemoval`,\n- przewidzieć, co skasuje jedno `remove`,\n- rozpoznać kaskadę, która grozi utratą danych.' },
    2: { t: '`cascade` mówi: **to samo zrób z obiektami po drugiej stronie**.\n\nDomyślnie kaskady nie ma. Włączasz ją przy relacji i sam wybierasz operacje, np. zapis bez usuwania.\n\nKaskada to praca Hibernate, a nie bazy. Działa dla `persist`, `merge` czy `remove` wywołanych w Javie. Polecenie wysłane z `psql` nic o niej nie wie. Nie zmienia też sposobu wczytywania: od tego jest `fetch`.' },
    3: { t: 'Przenosisz komodę, więc jadą z nią też szuflady. To część komody.\n\nWyrzucasz komodę, więc znikają też szuflady. Ale lampa, która tylko na niej stała, nie powinna trafić na śmietnik.\n\nKaskady używaj dla **szuflad**, a nie dla lampy. Pozycja zamówienia to szuflada. Produkt, na który wskazuje, to lampa.' },
    4: { t: '`ALL` włącza wszystkie naraz, także usuwanie. Na co dzień liczą się trzy: `PERSIST`, `MERGE` i `REMOVE`. Wymieniaj je po nazwie, wtedy każdy widzi, na co się zgadzasz:' },
    5: { t: 'Bezpieczny wybór, gdy piosenki mogą żyć dłużej niż album. Metoda `add` ustawia przy tym `owner`, bo kaskada zapisze utwór, ale rodzica mu nie wpisze:' },
    6: { t: 'Playlista jest właścicielem swoich pozycji. Bez niej nie mają sensu, więc dajemy pełny zestaw. Hibernate usuwa najpierw piosenki, a potem playlistę, żeby nie naruszyć klucza obcego:' },
    7: { t: 'Playlista ma 200 piosenek:\n\n1. `SELECT` playlisty.\n2. `SELECT` wszystkich piosenek.\n3. **200** razy `DELETE` piosenki.\n4. `DELETE` playlisty.\n\nPrzy dużych zbiorach usuń z listy kaskadę `REMOVE` i daj `@OnDelete(action = OnDeleteAction.CASCADE)` przy `@ManyToOne`. Piosenki skasuje wtedy sama baza. Z włączonym `REMOVE` Hibernate nadal wysyłałby każdy `DELETE` osobno.\n\nCena: metody `@PreRemove` dzieci się nie uruchomią. Tabela utworzona wcześniej potrzebuje też migracji klucza obcego.' },
    8: { t: '- Samo `ALL`: po `songs.remove(song)` wiersz **zostaje** w bazie.\n- `orphanRemoval = true`: wiersz znika.\n\n`orphanRemoval` usuwa dzieci także razem z rodzicem, nawet bez kaskady `REMOVE`. Nie zapisuje jednak nowych.\n\nNie włączaj go, gdy dziecko może przejść do innego rodzica, np. zadanie między projektami. Wyjęcie z listy oznaczałoby usunięcie, a nie przeniesienie.' },
    9: { t: 'Zamówienie i pozycje, ankieta i pytania, przepis i składniki: `ALL` z `orphanRemoval`.\n\nKlient i zamówienia, dział i pracownicy, wpis i tagi: bez usuwania, a często bez żadnej kaskady.\n\nGdy dane mają dać się przywrócić, zamiast kasować oznacz je jako usunięte. Pamiętaj wtedy o wszystkich encjach w kaskadzie: ukryta playlista może mieć naprawdę skasowane piosenki.' },
    10: { t: '- `merge` z niepełną listą, `ALL` i `orphanRemoval`: piosenki, których brakuje na przysłanej liście, zostaną **usunięte**.\n- `delete from Playlist` w HQL omija kaskady. Baza zgłosi błąd klucza obcego.\n- Przy starcie przez JPA (tak robi Spring) `remove(song)` może zostać **po cichu cofnięte**, gdy piosenka jest nadal na wczytanej liście. Najpierw wyjmij ją z listy.\n- `REMOVE` od dziecka do rodzica: usuwasz piosenkę i znika playlista.\n- Nowe dziecko na liście bez kaskady: zostanie pominięte bez błędu.' },
    11: { t: 'Usunięcie jednej piosenki próbuje usunąć playlistę. Gdy są w niej inne piosenki, dostaniesz błąd. Gdy była ostatnia, playlista zniknie.\n\nTaki kod powstaje zwykle, gdy ktoś chce szybko pozbyć się błędu o niezapisanym obiekcie i wpisuje `ALL`. Wystarczyłoby `PERSIST` albo wcześniejszy zapis rodzica:' },
    12: { t: 'Przy `@ManyToOne` kaskady zwykle nie ma wcale. Testuj obie strony usuwania: czy zniknęło to, co miało zniknąć, i czy **zostało** to, co miało zostać.\n\nDwa ustawienia, które brzmią podobnie, robią co innego. `cascade` w adnotacji wykonuje Hibernate, gdy wołasz `remove`. `ON DELETE CASCADE` w tabeli wykonuje baza przy każdym `DELETE`, skądkolwiek przyjdzie:' },
    13: { t: '1. Czy dziecko ma sens bez rodzica? Jeśli nie: `ALL` i `orphanRemoval`.\n2. Czy może należeć do kilku rodziców? Jeśli tak: nigdy `REMOVE`.\n3. Czy zapisujesz je razem w jednym formularzu? Jeśli tak: `PERSIST` i `MERGE`.\n\nNie wiesz? Zostaw bez kaskady i dopisz `persist`. Brakujący wiersz zauważysz szybko, a skasowane dane wrócą tylko z kopii zapasowej.' },
    14: { t: '- Kaskada powtarza operację na dzieciach i domyślnie jest wyłączona.\n- Prowadź ją od całości do części, nigdy odwrotnie.\n- `ALL` zawiera usuwanie, więc nie wpisuj go z wygody.\n- `orphanRemoval` usuwa także dziecko wyjęte z listy.\n- Duże zbiory usuwaj jednym poleceniem, a nie kaskadą.' },
  },
  o: {
    1: { A: 'Wczytuje dzieci razem z rodzicem', C: 'Dodaje klucz obcy z ON DELETE', D: 'Ustala kolejność zapisu tabel' },
    2: { C: 'PERSIST i MERGE' },
    5: { C: 'Wszystko oprócz REMOVE', D: 'PERSIST, MERGE i orphanRemoval' },
    7: { D: 'Album zniknie, a utwory dostaną NULL' },
    8: { A: 'Łączy dwie playlisty w jedną', B: 'Usuwa dzieci, których brakuje na liście', D: 'Zapisuje dzieci od razu, bez commit' },
    11: { C: 'remove starej i persist nowej', D: 'merge z ustawionym orphanRemoval' },
    13: { A: 'Niczym, to dwa zapisy tego samego', C: 'Działa tylko przy usuwaniu rodzica', D: 'Tylko zeruje klucz obcy dziecka' },
    14: { A: 'Znika przy commit', B: 'Zostaje, ale traci playlistę', C: 'Znika przy zamknięciu sesji' },
    15: { B: 'Zapisze się razem z playlistą', C: 'Zapisze się bez właściciela', D: 'Wyjątek przy starcie programu' },
    16: { B: 'Zatrzymają usuwanie błędem klucza', D: 'Zostają z pustym kluczem obcym' },
    17: { C: 'Zgłosi błąd klucza obcego', D: 'Wyzeruje klucz obcy piosenki' },
    18: { A: 'Zniknie tylko ta piosenka', B: 'Zniknie playlista ze wszystkimi piosenkami', C: 'Playlista zostanie pusta' },
    19: { C: 'W obie strony, dla spójności', D: 'Od strony z kluczem obcym' },
    20: { B: 'Zniknie tylko playlista, piosenki zostaną', D: 'Hibernate najpierw usunie piosenki' },
    22: { A: 'Żaden, baza usunie je jednym poleceniem', B: 'Kaskada usunie tylko pierwszą paczkę', C: 'Klucz obcy zablokuje usuwanie' },
    23: { B: 'Każe Hibernate usuwać dzieci pojedynczo', C: 'Działa tak samo jak orphanRemoval', D: 'Zabrania usunąć rodzica z dziećmi' },
    24: { A: 'Wysyła więcej poleceń', B: 'Działa tylko w PostgreSQL', D: 'Wymaga wczytania wszystkich dzieci' },
    25: { A: '19 poprawnych piosenek', C: 'Sama playlista, bez piosenek', D: 'Piosenki dodane przed błędną' },
    27: { D: 'Żadna nie szkodzi, bo pary i tak znikają' },
    28: { A: 'ALL, bo zamówienia należą do klienta', B: 'REMOVE, ale bez orphanRemoval', D: 'ALL razem z orphanRemoval' },
    31: { B: 'Tak, PERSIST', C: 'Tak, MERGE', D: 'Tak, inaczej klucz będzie pusty' },
    32: { A: 'Nic, zapis się nie uda', B: 'Książka dostanie istniejącego autora', D: 'Stary autor zostanie nadpisany' },
    33: { A: 'Od razu przy add', C: 'Dopiero po persist(song)', D: 'Przy zamknięciu sesji' },
    34: { A: 'Bez metody kaskada się nie uruchomi', B: 'Metoda zmniejsza liczbę INSERT', C: 'Hibernate nie śledzi zwykłego add' },
    35: { B: 'Zniknie cała playlista', C: 'Od razu poleci wyjątek przy remove', D: 'Piosenka zniknie, a lista się skróci' },
    36: { A: 'Czy tabela ma klucz główny', B: 'Czy relacja jest LAZY', D: 'Czy piosenka ma @Version' },
    37: { A: 'Spring dodaje własną kaskadę ALL', C: 'PERSIST działa tylko przy @OneToOne', D: 'Bez Springa kaskady nie działają' },
    38: { A: 'Znikną artysta, płyty i utwory', B: 'Znikną artysta i płyty', C: 'Utwory dostaną pusty klucz obcy' },
    39: { B: '1, resztę usunie baza', C: '21', D: '300' },
    40: { B: 'przypadkowa, baza ją ustala', D: 'w kolejności wczytania obiektów' },
    41: { C: 'PERSIST i MERGE', D: 'orphanRemoval' },
    42: { A: 'W orphanRemoval przy liście pozycji', B: 'W kolejności DELETE', C: 'W ustawieniu fetch przy produkcie' },
    43: { B: 'Sprawdź, że usuwanie nie rzuca wyjątku', C: 'Policz DELETE po usunięciu playlisty', D: 'Sprawdź, że pozycja zniknęła z bazy' },
    44: { A: 'Datę utworzenia playlisty', B: 'Drugie, takie samo pytanie', D: 'Numer playlisty w bazie' },
    45: { A: 'orphanRemoval przy liście', C: 'detach zamiast remove', D: 'Dłuższa transakcja przed commit' },
    46: { A: 'Pętla bez końca przy zapisie', B: 'Błąd przy starcie programu', C: 'Podwójny zapis obu wierszy' },
    47: { C: 'Oba', D: 'Żadne, psql pomija takie reguły' },
    48: { B: 'Tak, po ponownym uruchomieniu', D: 'Nie, Flyway wyklucza ON DELETE' },
    49: { A: 'Dzieci znikną, tylko wolniej', C: 'Dzieci dostaną pusty klucz obcy', D: 'Nic, usuwanie zostanie pominięte' },
    50: { B: 'Zostaną w pamięci, ale się nie zapiszą', C: 'Zapiszą się, bo refresh robi najpierw flush' },
    51: { B: 'Brak kaskady i osobny persist', C: 'PERSIST i MERGE bez usuwania', D: 'ALL ze składnika na przepis' },
    52: { B: 'PERSIST i REMOVE', D: 'orphanRemoval' },
    53: { A: 'Tak, jednym INSERT', C: 'Tak, jeśli ma też MERGE', D: 'Nie, wyśle po jednym na stronę wyników' },
    54: { A: 'Tak, po jednej na dziecko', B: 'Tak, ale tylko przy REMOVE', C: 'Tak, jeśli dzieci są w innej tabeli' },
    55: { B: 'Zostanie pominięta, bo nie ma id', C: 'Wyjątek o nieznanym obiekcie' },
    56: { A: 'Tak, playlist jest teraz zarządzana', B: 'Tak, dzięki kaskadzie MERGE', D: 'Tak, ale tylko nowe piosenki' },
    57: { A: 'Zostanie bez zmian', C: 'Dostanie pusty klucz obcy', D: 'Zostanie wczytana i dołączona' },
    58: { A: 'merge z samą kaskadą MERGE i PERSIST', B: 'Usunąć playlistę i zapisać od nowa', C: 'Dopisać brakujące piosenki w przeglądarce' },
    59: { C: 'Tak, ALL z orphanRemoval', D: 'Tak, ale tylko dla klas, nie rekordów' },
    60: { A: 'ALL z orphanRemoval', B: 'PERSIST i MERGE', D: 'REMOVE, inaczej telefony zostaną' },
    61: { A: 'Zapisze się razem z dzieckiem', C: 'Klucz obcy dostanie null', D: 'Zostanie po cichu pominięty' },
    62: { A: 'Wyjątek o niezapisanym obiekcie', B: 'Zapisze się bez rodzica', C: 'Zapisze się razem z playlistą' },
    63: { B: 'Brak PERSIST, bo dane się nie zapiszą', C: 'Oba tak samo, cofnie je rollback', D: 'Żaden, klucz obcy chroni przed oboma' },
    64: { A: 'ALL, potem najwyżej ograniczę', B: 'PERSIST i REMOVE', D: 'ALL bez orphanRemoval' },
    65: { A: 'Hibernate sprawdza klucze obce', C: 'Każdy DELETE najpierw robi refresh', D: 'Dirty checking czyta listy ponownie' },
    66: { C: 'Listę obiektów z samymi null' },
    67: { B: 'persist(paszport), osoba zapisze się sama', C: 'merge(paszport) i persist(osoba)', D: 'persist(osoba) i ręczny INSERT paszportu' },
    68: { A: 'Lista z ALL i dużym batch_size', B: 'Lista EAGER i clear()', D: 'Lista z orphanRemoval i clear()' },
    69: { A: 'Faktura → pozycje faktury', C: 'Ankieta → pytania w ankiecie' },
    70: { A: 'Zostawić, błąd zniknął', B: 'Dodać też orphanRemoval', C: 'Zmienić ALL na REMOVE' },
    71: { B: 'Obiekt został usunięty', C: 'Obiekt jest odłączony od sesji', D: 'Relacja jest wczytywana leniwie' },
    72: { A: 'Bo piosenki są wczytane leniwie', B: 'Bo kaskada działa tylko raz na sesję', D: 'Bo zgłosi wyjątek o powtórzonym kluczu' },
    73: { A: 'Powstaną ich kopie z nowymi id', C: 'Będą na obu listach w bazie', D: 'Wyjątek o wspólnym obiekcie' },
    74: { A: 'Song z polem owner i position', B: '@ManyToMany z kaskadą ALL', C: 'Osobny wiersz Song dla każdej playlisty' },
    75: { B: 'Znika razem z wpisem', C: 'Znika, jeśli nie ma go nigdzie indziej', D: 'Zostaje z pustym kluczem' },
    76: { A: 'Tak, jeśli wiersz 5 istnieje', B: 'Tak, ale tylko dla PERSIST', D: 'Tak, gdy kolumna ma klucz obcy' },
    77: { A: 'Kaskada działa w złej kolejności', C: 'Brakuje flush przed remove', D: 'Klucz obcy jest zbędny i trzeba go usunąć' },
    78: { A: 'Obie zostaną ukryte', B: 'Obie zostaną skasowane', C: 'Playlista skasowana, a piosenki ukryte' },
    79: { B: 'Tak, inaczej zostaną śledzone', C: 'Tak, ale wystarczy ALL', D: 'Nie, piosenki nigdy nie są śledzone' },
    80: { A: 'W każdej encji z listą', B: 'Przy każdym merge', D: 'Zawsze razem z REMOVE' },
    81: { A: 'Znikną razem z wierszami', C: 'Usunie je baza przez ON DELETE', D: 'Usunie je Hibernate po commit' },
    82: { A: 'Hibernate nie pozwala tam na zapis i odczyt plików', B: 'Metoda uruchamia się dopiero po commit', C: 'Metoda działa tylko bez kaskady' },
    83: { B: 'Dwa razy, z różnymi id', C: 'Wcale, bo zgłosi wyjątek', D: 'Raz, a potem UPDATE' },
    84: { A: 'Tylko pierwszą, drugą trzeba osobno', B: 'Żadną, bo dwie listy się wykluczają', D: 'Tak, ale jednym INSERT' },
    85: { A: 'Wczytanie powiązanych encji', C: 'Usuwanie dzieci przez bazę', D: 'Kolejność zapisu tabel' },
    86: { A: 'Zawsze przy @OneToMany', B: 'Przy @ManyToMany z Set', C: 'Gdy dziecko może zmienić rodzica' },
    87: { B: 'Tak, wszystkie', D: 'Tak, jeśli lista jest wczytana' },
    88: { A: 'Brak DETACH przy listach', B: 'PERSIST przy @OneToMany', D: 'MERGE bez REFRESH' },
    89: { A: 'Wywołać rollback na nowej sesji', C: 'Przywrócić obiekty przez merge', D: 'Poprawić adnotację i uruchomić ponownie' },
    90: { A: 'Że nie było wyjątku', B: 'Że zamówienie zniknęło', C: 'Że liczba DELETE jest mała' },
    91: { B: 'Jest konieczne, by zmienić klucz', C: 'Nie ma znaczenia, działa tylko z REMOVE', D: 'Przeniesie zadanie jednym poleceniem' },
    92: { A: 'Czy lista jest LAZY', B: 'Czy kaskada ma także REFRESH', D: 'Czy pozycje mają własne equals' },
    93: { A: 'Zapisuj i usuwaj razem', C: 'Wczytuj razem, zapisuj osobno', D: 'Usuwaj tylko dzieci wyjęte z listy' },
    94: { A: 'Nic, kaskady wszystkiego dopilnują', B: 'Hibernate będzie sam sprawdzał klucze', C: 'Usuwanie rodzica usunie też dzieci' },
    95: { B: 'Tak, ALL włącza EAGER', C: 'Tak, dodaje JOIN do find', D: 'Tak, ale tylko REFRESH przy zapytaniach' },
    96: { A: 'Nie, wystarczy numer playlisty', B: 'Nie, bo lista jest LAZY', D: 'Tak, ale same numery' },
    97: { A: 'Tak, baza zgłosi podwójne usunięcie', C: 'Tak, Hibernate odmówi startu', D: 'Nie, Hibernate wtedy zawsze zostawia to bazie' },
    100: { A: 'Kaskada ALL to dobry domyślny wybór', B: 'Kaskada zmniejsza liczbę poleceń SQL', D: 'Bez kaskady relacja się nie zapisze' },
  },
  w: {
    1: 'Przykład: persist playlisty zapisuje też jej nowe piosenki. Z wczytywaniem nie ma to związku, tym steruje fetch. Kaskada działa w Javie, więc klucza w bazie też nie zmienia.',
    2: 'Każdą trzeba włączyć samemu przy relacji. To celowe: Hibernate nie wie, czy dziecko jest częścią rodzica. Nawet bezpieczny PERSIST wymaga więc twojej decyzji.',
    3: 'Lista to strona mappedBy, więc Hibernate po cichu pominął nowe notatki: folder jest, notatek nie ma. Brak wyjątku myli najbardziej. Dodaj PERSIST albo zapisz każdą notatkę osobno.',
    4: 'persist przeszedł z playlisty na obie nowe piosenki, bo ALL zawiera PERSIST. Metoda add ustawiła też owner, więc piosenki mają poprawny klucz obcy. Osobny persist nie był potrzebny.',
    5: 'ALL to dosłownie wszystko: PERSIST, MERGE, REMOVE, REFRESH i DETACH. Kto wpisuje je „dla wygody”, włącza też usuwanie dzieci. orphanRemoval jest osobnym ustawieniem i w ALL się nie mieści.',
    6: 'REMOVE z ALL usunęło piosenki, a dopiero potem playlistę, więc klucz obcy nie protestował. Bez kaskady dostałbyś wyjątek. Ta wygoda jest dobra tylko dla prawdziwych części.',
    7: 'Brak REMOVE, więc utwory zostały i klucz obcy zablokował usunięcie. Hibernate sam niczego nie zeruje. Przenieś utwory do innego albumu albo usuń je świadomie, a potem usuń album.',
    8: 'Zmieniony tytuł piosenki trafi do bazy przy merge playlisty. Bez tej kaskady merge skopiuje samą playlistę. Za usuwanie brakujących dzieci odpowiada orphanRemoval, a nie MERGE.',
    9: 'merge skopiował tylko folder, a zmiana notatki przepadła bez błędu. Program wygląda, jakby zadziałał, bo nazwa folderu się zapisuje. Sprawdzaj w teście także dane dzieci.',
    10: 'Przysłana playlista ma pustą listę, a dla Hibernate to pełny nowy stan, więc usunął wszystkie piosenki. Formularz ze samą nazwą skasował dane. Wczytaj encję i zmień tylko nazwę.',
    11: 'Pola i listy, których nie dotykasz, zostają bez zmian, a commit wyśle UPDATE. merge przyjąłby także to, czego formularz nie przysłał. Usunięcie i dodanie zmieniłoby numer playlisty.',
    12: 'Hibernate widzi, że lista nie była wczytana, i jej nie rusza. To różni ją od zwykłej pustej listy z formularza, która znaczy „nie ma nic”. Dlatego obie sytuacje kończą się inaczej.',
    13: 'REMOVE czeka na usunięcie całego rodzica. orphanRemoval robi to samo, a dodatkowo reaguje na songs.remove(song). Wybierz je, gdy dziecko poza listą nie ma sensu.',
    14: 'Lista to strona mappedBy, więc jej zmiana niczego nie zapisuje. Bez zmiany owner nie zmieni się nawet klucz obcy i po ponownym odczycie piosenka wróci na listę.',
    15: 'orphanRemoval dotyczy tylko usuwania. Do zapisu potrzebne jest PERSIST, a nowy obiekt po stronie mappedBy zostanie pominięty bez błędu. Dlatego zwykle występują razem.',
    16: 'Usunięcie rodzica osieroca wszystkie dzieci naraz, więc orphanRemoval usuwa je tak, jakby była kaskada REMOVE. Klucz obcy nie zdąży zaprotestować. Warto o tym wiedzieć przy przeglądzie kodu.',
    17: 'Kaskada poszła od części do całości, czyli pod prąd, a piosenka była jedyna, więc nic jej nie zatrzymało. Użytkownik usunął jeden utwór i stracił całą playlistę z nazwą i opisem.',
    18: 'Hibernate próbuje usunąć playlistę, na którą wskazują inne wiersze, więc baza odmawia i cała transakcja się cofa. Ten błąd to szczęście: ostrzega przed źle ustawioną kaskadą.',
    19: 'Playlista → piosenki, zamówienie → pozycje. Nigdy odwrotnie, bo jedna część ma tylko jedną całość, z której korzystają też inne części. Miejsce klucza obcego nie ma tu znaczenia.',
    20: 'Polecenia HQL idą prosto do bazy i nie znają kaskad z adnotacji. Zostałyby piosenki bez playlisty, więc klucz obcy protestuje. Najpierw usuń piosenki drugim poleceniem HQL.',
    21: 'SELECT playlisty, SELECT piosenek, dwa DELETE piosenek i DELETE playlisty. Hibernate musi wczytać dzieci, żeby je usunąć. Liczba poleceń rośnie więc razem z listą.',
    22: 'Wszystkie piosenki trafią do pamięci tylko po to, by zaraz zniknąć. Lepiej usunąć je jednym poleceniem HQL albo przez @OnDelete. Przy pięciu piosenkach nie ma to znaczenia.',
    23: 'Dzieci kasuje baza, a Hibernate wysyła jeden DELETE rodzica, o ile lista nie ma też kaskady REMOVE. Adnotacja stoi przy @ManyToOne, bo tam jest klucz obcy.',
    24: 'Hibernate nie wie, które wiersze zniknęły, więc niczego dla nich nie wywoła i nie poprawi obiektów w sesji. Za to jest szybko: dzieci nie trzeba nawet wczytywać.',
    25: 'Wszystko jest w jednej transakcji, więc błąd cofa całość, także poprawne piosenki. To zaleta: nie zostaje połowa playlisty. Dane sprawdź wcześniej, zanim zaczniesz zapis.',
    26: 'Playlista zapisała się wcześniej, ale rollback cofnął także ją. Wyjątek złapano na zewnątrz transakcji, czyli w dobrym miejscu. Zużyty numer playlisty już nie wróci.',
    27: 'Tag należy do wielu wpisów, więc usunięcie jednego nie może go kasować. Pary znikają i bez kaskady, a REMOVE sięga dalej, do samych tagów. PERSIST i MERGE niczego nie usuwają.',
    28: 'Zamówienia są dokumentami, które trzeba przechowywać. Można usunąć dane osobowe klienta, a zostawić historię. To, że zamówienie „należy” do klienta, nie czyni z niego jego części.',
    29: 'DETACH z ALL odłączyło także piosenki, więc ich zmiany nie zapiszą się przy commit. Bez kaskady odłączona byłaby tylko playlista. Zwykle nie zauważysz różnicy, bo rzadko wołasz detach.',
    30: 'refresh wczytał ponownie playlistę i jej piosenki, bo ALL zawiera REFRESH. Bez tej kaskady piosenka w pamięci nadal nazywałaby się Start, choć w bazie jest już inny tytuł.',
    31: 'Kaskada PERSIST jest potrzebna tylko dla obiektów, które jeszcze nie są zapisane. Autor ma już numer, więc klucz obcy da się wpisać. Dodana „na zapas” utworzy kiedyś zbędnego autora.',
    32: 'Kaskada nie szuka podobnych wierszy, zapisuje to, co dostała. Powstaną dwie osoby o tym samym imieniu. Najpierw znajdź autora zapytaniem, a nowego twórz dopiero, gdy go nie ma.',
    33: 'Hibernate przegląda wtedy listy zarządzanych obiektów i zapisuje nowe elementy. Zaraz po add piosenka nie ma jeszcze numeru. Potrzebujesz go od razu? Wywołaj flush.',
    34: 'Bez item.owner = this piosenka trafi do bazy z pustym kluczem i po odczycie nie będzie jej na liście. Sama kaskada działa i bez metody, tylko wynik jest zły.',
    35: 'Przy commit kaskada widzi piosenkę na liście i zapisuje ją z powrotem, bez żadnego błędu. Najpierw wyjmij ją z listy. Zwykły program z samym Hibernate może zachować się inaczej, więc testuj w swoim środowisku.',
    36: 'To częsta przyczyna: kaskada z listy przywraca obiekt przed zapisem. Pomaga metoda, która wyjmuje z listy, i orphanRemoval. LAZY i @Version nie cofają usunięcia.',
    37: 'Przy starcie przez JPA flush uruchamia kaskadę PERSIST, a przy zwykłej sesji Hibernate patrzy na własny odpowiednik. W tych programach start odbywa się bez JPA. Z ALL różnicy nie ma.',
    38: 'Kaskada zatrzymała się na drugim poziomie, a klucz obcy pilnuje trzeciego. Każda relacja ma swoje ustawienie i nie dziedziczy go z góry. Dodaj ALL także między płytą a utworami.',
    39: '300 utworów + 20 płyt + 1 artysta, a każdy wiersz to osobne polecenie. Do tego dochodzą SELECT, które wczytują każdą listę. Przy większych zbiorach usuwaj poleceniem HQL, od dołu.',
    40: 'Inaczej klucz obcy zablokowałby usunięcie rodzica. Przy zapisie jest odwrotnie: najpierw rodzic, bo dzieci potrzebują jego numeru. Hibernate sam pilnuje obu kolejności.',
    41: 'Produkt istnieje niezależnie, zanim powstało zamówienie. Usunięcie pozycji nie może usunąć go ze sklepu. PERSIST też jest zbędny, bo produktu nie tworzysz przy zakupie.',
    42: 'Szukaj cascade = ALL przy @ManyToOne: usunięta pozycja ciągnie za sobą produkt. Lista pozycji i orphanRemoval są w porządku, bo dotyczą samych pozycji.',
    43: 'Sprawdzaj nie tylko to, co ma zniknąć, ale też to, co ma zostać. Brak wyjątku i usunięta pozycja wyglądają tak samo przy dobrej i przy zbyt szerokiej kaskadzie.',
    44: 'Człowiek widzi playlistę, a kaskada także 200 piosenek. Jedno zapytanie count uchroni przed niemiłą niespodzianką. Drugie takie samo pytanie użytkownicy klikają bez czytania.',
    45: 'Pole deleted_at albo @SoftDelete. Pamiętaj o warunku w zapytaniach i o dzieciach, które też trzeba oznaczyć. detach tylko odłącza obiekt od sesji i niczego nie usuwa.',
    46: 'Hibernate nie zapętli się, bo pamięta obiekty już odwiedzone, ale skasuje więcej, niż chcesz. Kaskada w obie strony mówi, że każda część jest całością dla drugiej. Zostaw jedną.',
    47: 'Adnotacja działa tylko, gdy usuwa Hibernate przez remove(). Reguła w bazie dotyczy każdego DELETE, skądkolwiek przyjdzie. To jej siła i powód do ostrożności przy ręcznych poleceniach.',
    48: 'Adnotacja wpływa na tabele tylko wtedy, gdy tworzy je Hibernate. Przy Flyway usuń stary klucz i dodaj nowy z ON DELETE CASCADE w migracji. Kod i baza muszą mówić to samo.',
    49: 'Hibernate liczy na bazę i nie wysyła DELETE dzieci, a baza o niczym nie wie i blokuje usunięcie. W testach z tabelami tworzonymi przez Hibernate tego błędu nie zobaczysz.',
    50: 'Obiekty dostały stan z bazy, więc nie ma już czego zapisywać. refresh nie robi wcześniej flush. Jeśli zmiany mają przetrwać, wywołaj flush samodzielnie przed odświeżeniem.',
    51: 'Składnik „200 g mąki” istnieje tylko w tym przepisie, więc zapisuje się i znika razem z nim. Samo PERSIST i MERGE zostawiłoby wykreślone składniki w bazie. ALL pod prąd skasowałby przepis.',
    52: 'Mąka jest w wielu przepisach, więc żaden z nich nie jest jej właścicielem. Usunięcie jednego składnika nie może jej kasować. Produkt powinien już istnieć, więc PERSIST też jest zbędny.',
    53: 'Kaskada oszczędza kod, a nie polecenia. Paczki włącza hibernate.jdbc.batch_size, a do tego potrzebna jest SEQUENCE zamiast IDENTITY. Co kilkadziesiąt wierszy rób flush i clear.',
    54: 'Dzięki temu zapis całości udaje się albo cofa razem. Kaskada to tylko kolejne wywołania w tej samej sesji, na tym samym połączeniu. Dziecko z błędem cofnie więc też rodzica.',
    55: 'merge działa też dla nowych obiektów: kopiuje je i zapisuje. Numer dostanie kopia, a nie obiekt, który przekazałeś. Dlatego dalej pracuj na tym, co merge zwrócił.',
    56: 'Przekazany obiekt pozostaje odłączony i nikt go nie obserwuje. Pracuj na wyniku: Playlist managed = session.merge(playlist). Kaskada MERGE kopiuje dzieci raz, w chwili wywołania.',
    57: 'Dla Hibernate lista z formularza to pełny nowy stan, więc czego na niej nie ma, tego ma nie być. Wysłanie „tylko zmian” kończy się utratą reszty. Wczytaj encję i zmień wskazane pozycje.',
    58: 'Sam decydujesz wtedy, co zmienić, dodać i usunąć, a reszty nikt nie dotyka. Zapis od nowa nadałby piosenkom inne numery. merge nawet bez usuwania zostawi w pamięci niepełną listę.',
    59: 'Nie ma osobnej tabeli ani osobnego zapisu: pola są kolumnami encji. Zapis, zmiana i usunięcie wiersza obejmują je same z siebie. Kaskada dotyczy tylko relacji między encjami.',
    60: 'Hibernate sam zapisuje i usuwa takie elementy, bo nie są encjami i nie mogą istnieć osobno. Adnotacja nie ma nawet pola cascade. Zachowuje się tak, jakby był tam ALL z orphanRemoval.',
    61: 'Tabela dziecka potrzebuje numeru rodzica, którego jeszcze nie ma. Zapisz rodzica wcześniej albo daj PERSIST. Zauważ różnicę: po stronie mappedBy byłaby cisza, tu jest wyjątek.',
    62: 'Strona mappedBy niczego nie zapisuje, więc Hibernate nie widzi problemu. To gorsze niż wyjątek, bo brak danych wychodzi później. Pamiętaj o tym, gdy nowe dziecko „znika”.',
    63: 'Brakujący wiersz widać szybko, często jako wyjątek. Skasowane dane wracają tylko z kopii, a po commit rollback nie pomoże. Dlatego usuwanie włączaj na końcu i świadomie.',
    64: 'Dodanie kaskady później jest łatwe, a odzyskanie danych nie. Na początku wystarczy zwykły persist. Gdy zauważysz, że zawsze zapisujesz oba obiekty razem, dodaj PERSIST.',
    65: 'Żeby usunąć piosenki, Hibernate musi je najpierw wczytać, osobno dla każdej playlisty. To N+1 przy usuwaniu. Dwa polecenia HQL, najpierw piosenki, potem playlisty, zrobią to samo.',
    66: 'Sesja nie wie o poleceniu HQL, więc oddaje obiekty z pamięci, choć wierszy już nie ma. Użyj refresh albo clear. Najlepiej wykonuj takie polecenia na początku transakcji.',
    67: 'Paszport zapisze się pierwszy, bo osoba potrzebuje jego numeru, a kaskada to załatwia. W drugą stronę nie zadziała: paszport nic nie wie o osobie. Dwa persist też byłyby poprawne.',
    68: 'Lista wczytałaby miliony obiektów tylko po to, by je skasować, także przy clear(). Do dziennika nie potrzebujesz pola w encji użytkownika. Jedno delete z warunkiem wystarczy.',
    69: 'Usunięcie pracownika próbowałoby skasować cały dział. W pozostałych parach strzałka idzie od całości do części. Zwróć uwagę na @ManyToOne: przy nim ALL prawie zawsze jest błędem.',
    70: 'Problem dotyczył zapisu, a ALL dodało także usuwanie. Komunikat „transient” znaczy tylko, że brakuje wiersza. Zapytaj, kto powinien go utworzyć, i włącz najmniej, ile trzeba.',
    71: 'Zapisz go wcześniej albo użyj kaskady PERSIST. Odłączony obiekt to „detached”: ten wiersz już ma, tylko sesja go nie śledzi. Te dwa słowa pojawiają się w wielu komunikatach.',
    72: 'Hibernate poznaje go po numerze i nie tworzy nowego wiersza. Utwórz nową playlistę i nowe piosenki bez id, przepisując pola. Zerowanie id w starym obiekcie skończy się błędem.',
    73: 'Song ma jedno pole owner, więc może należeć do jednej playlisty: wygra ostatnia przypisana. Oryginał straci piosenki. Do kopii twórz nowe obiekty z tym samym tytułem.',
    74: 'PlaylistItem trzyma pozycję i wskazuje na piosenkę. Kaskada ALL idzie do PlaylistItem, a do Song żadna, bo piosenka jest wspólna. Kopie Song szybko różniłyby się od siebie.',
    75: 'Znika tylko wpis na liście, a piosenka jest wspólna dla wielu playlist. Do Song nie prowadzi żadna kaskada, więc Hibernate jej nie dotknie. Tak właśnie powinno być.',
    76: 'Zwykła liczba nie mówi Hibernate, o jaki obiekt chodzi, nawet gdy w bazie jest klucz obcy. Kaskada idzie po obiektach. Kolumna z samym numerem oznacza, że zapisujesz wszystko osobno.',
    77: 'Klucz obcy uchronił dane, o których nie pamiętałeś. Ustal, co ma się z nimi stać: przenieść, usunąć czy zachować. Usunięcie klucza dałoby ciche śmieci zamiast jasnego błędu.',
    78: 'Każda encja usuwa się na swój sposób: playlista dostaje znacznik, a piosenki zwykły DELETE. Po przywróceniu playlista byłaby pusta. Oznacz też Song.',
    79: 'Po zamknięciu sesji nikt niczego nie śledzi. DETACH ma znaczenie tylko przy ręcznym session.detach(playlist), gdy sesja działa dalej. Dlatego rzadko się nim zajmujesz.',
    80: 'Najważniejsze decyzje dotyczą PERSIST, MERGE i REMOVE, bo to one zmieniają dane. refresh i detach wywołuje się w szczególnych sytuacjach. Zwykle przychodzą razem z ALL.',
    81: 'Hibernate i baza znają tylko wiersze. Zapamiętaj nazwy plików i usuń je dopiero po udanym commit. Przyda się też zadanie, które co jakiś czas szuka plików bez wiersza.',
    82: 'Wiersz wróci, a pliku już nie będzie. Metoda uruchamia się przed DELETE, czyli długo przed commit. Lepszy jest kod wywoływany po zakończeniu transakcji.',
    83: 'Drugi persist zarządzanego obiektu nic nie zmienia, więc powtórzenie nie szkodzi. Jest tylko zbędną linią. Dwa wiersze powstałyby dopiero z dwóch różnych obiektów.',
    84: 'Hibernate sprawdza wszystkie relacje encji i przy każdej patrzy na jej ustawienie. Możesz więc jednej liście dać ALL, a drugiej tylko PERSIST. Każde dziecko to nadal osobny INSERT.',
    85: 'Dodaj, że domyślnie jej nie ma i że każda operacja włącza się osobno. Odróżnij ją od ON DELETE CASCADE, które działa w bazie, i od fetch, które dotyczy wczytywania.',
    86: 'Przykład: pozycje zamówienia, które bez zamówienia nie mają sensu. Dodaj przykład odwrotny: dział i pracownicy. Pokażesz, że wybierasz według znaczenia danych, a nie rodzaju adnotacji.',
    87: 'Omija też @PreRemove i obiekty w sesji, bo to zwykłe polecenie dla bazy. Dodaj, co z tego wynika: dzieci trzeba usunąć wcześniej albo mieć ON DELETE CASCADE.',
    88: 'Usuwanie sięga wtedy po dane wspólne dla wielu rodziców. Opowiedz o pozycji, która kasuje produkt. Dodaj, że zwykle bierze się to z naprawiania błędu „transient” przez ALL.',
    89: 'Każdy kolejny zapis utrudnia odzyskanie danych, a po commit rollback już nie działa. Potem popraw kaskadę i dodaj test, który sprawdza, co ma zostać.',
    90: 'Druga połowa jest równie ważna jak pierwsza. Zbyt szeroka kaskada też usuwa zamówienie bez wyjątku, więc tylko sprawdzenie produktów ją wykryje. Czytaj dane w nowej sesji.',
    91: 'Wyjęcie z listy oznaczałoby usunięcie, a nie przeniesienie, a dodanie do drugiej kończy się wyjątkiem. Zadanie przenosi się zmianą pola project. Klucz obcy zmieni się i bez orphanRemoval.',
    92: 'Każda pozycja to osobny INSERT, a bez paczek także osobna podróż do bazy. Przy IDENTITY paczki się nie włączą, potrzebna jest SEQUENCE. Wczytywanie leniwe nie wpływa na zapis.',
    93: 'To rozsądny wybór, gdy dziecko może istnieć samodzielnie, np. utwór bez albumu. Usunięcie rodzica zatrzyma wtedy klucz obcy i zmusi do świadomej decyzji.',
    94: 'Kaskady działają tylko dla remove() w Javie, a dane zmieniają też HQL, skrypty i ludzie. Raporty zaczną się nie zgadzać, a błąd wyjdzie dużo później. Klucz pokazuje problem od razu.',
    95: 'cascade mówi o operacjach, a fetch o wczytywaniu. To dwa osobne ustawienia i można je łączyć dowolnie, np. ALL z LAZY. Dzieci zostaną doczytane dopiero, gdy ich użyjesz.',
    96: 'Usuwa je pojedynczo i może wywołać dla nich @PreRemove, więc potrzebuje całych obiektów. LAZY tylko odkłada to wczytanie do chwili usuwania. Pominiesz je przez HQL albo @OnDelete.',
    97: 'Gdy lista ma REMOVE, Hibernate i tak wyśle DELETE dla każdego dziecka, a reguła w bazie nie ma już czego robić. Bez REMOVE zrobi to sama baza. Reguła chroni też przy ręcznym DELETE.',
    98: 'Dział istnieje bez pracownika, więc kaskada jest zbędna, a z REMOVE wręcz groźna. LAZY dodatkowo oszczędza zapytania przy listach pracowników. optional mówi tylko, czy dział jest wymagany.',
    99: 'Brak na liście znaczy dla Hibernate „usuń”. Pozostałe zdania są odwrotnością prawdy: ALL zawiera REMOVE, HQL omija kaskady, a orphanRemoval niczego nie zapisuje.',
    100: 'Szuflady jadą z komodą, a lampa zostaje. Kaskada nie zmniejsza liczby poleceń, oszczędza tylko kod. Relacja zapisze się i bez niej, jeśli sam wywołasz persist.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: trzy ustawienia, to samo polecenie', t: 'Trzy playlisty po trzy piosenki. Różni je tylko wpis przy relacji. Na każdej robimy to samo: wyjmujemy jedną piosenkę z listy, a potem usuwamy playlistę. Patrzymy, ile piosenek zostało.\n\n1. **Bez usuwania (`PERSIST`).** Po wyjęciu z listy wiersz zostaje, a usunięcie playlisty kończy się błędem klucza obcego. Niczego nie straciliśmy.\n2. **`ALL`.** Po wyjęciu z listy wiersz też zostaje. Wyjęta piosenka nadal ma wpisanego rodzica. Po ponownym wczytaniu jest więc z powrotem na liście i znika razem z playlistą.\n3. **`ALL` i `orphanRemoval`.** Wyjęta piosenka znika od razu. Reszta znika z playlistą.\n\nPrzed wpisaniem `ALL` odpowiedz na pytanie z tej tabeli: czy te wiersze mogą bezpowrotnie zniknąć?', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;
import org.hibernate.exception.ConstraintViolationException;

@Entity
class Playlist {
    @Id String name;
    @OneToMany(mappedBy = "safe", cascade = CascadeType.PERSIST) List<Song> safe = new ArrayList<>();
    @OneToMany(mappedBy = "all", cascade = CascadeType.ALL) List<Song> all = new ArrayList<>();
    @OneToMany(mappedBy = "orphan", cascade = CascadeType.ALL, orphanRemoval = true) List<Song> orphan = new ArrayList<>();
}

@Entity
class Song {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    @ManyToOne(fetch = FetchType.LAZY) Playlist safe;
    @ManyToOne(fetch = FetchType.LAZY) Playlist all;
    @ManyToOne(fetch = FetchType.LAZY) Playlist orphan;
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static long songs(SessionFactory factory, String field) {
    return factory.fromSession(s -> s.createSelectionQuery("select count(*) from Song where " + field + ".name = :f", Long.class).setParameter("f", field).getSingleResult());
}
static List<Song> list(Playlist playlist) {
    return switch (playlist.name) { case "safe" -> playlist.safe; case "all" -> playlist.all; default -> playlist.orphan; };
}

SessionFactory factory = factory(Playlist.class, Song.class);
for (String kind : List.of("safe", "all", "orphan")) {
    factory.inTransaction(session -> {
        Playlist playlist = new Playlist();
        playlist.name = kind;
        for (int i = 0; i < 3; i++) {
            Song song = new Song();
            switch (kind) { case "safe" -> song.safe = playlist; case "all" -> song.all = playlist; default -> song.orphan = playlist; }
            list(playlist).add(song);
        }
        session.persist(playlist);                              // piosenki zapisza sie same
    });
    factory.inTransaction(session -> list(session.find(Playlist.class, kind)).remove(0));
    long afterTakingOut = songs(factory, kind);
    String removing = "usunieta";
    try {
        factory.inTransaction(session -> session.remove(session.find(Playlist.class, kind)));
    } catch (ConstraintViolationException e) {
        removing = "blad klucza obcego";
    }
    System.out.println(kind + ": po wyjeciu " + afterTakingOut + ", playlista " + removing + ", piosenek " + songs(factory, kind));
}
factory.close();
// Wynik:
// safe: po wyjeciu 3, playlista blad klucza obcego, piosenek 3
// all: po wyjeciu 3, playlista usunieta, piosenek 0
// orphan: po wyjeciu 2, playlista usunieta, piosenek 0`,
    grafika: { plik: 'kto-usuwa', svg: ['tabele', { title: 'Kto usuwa piosenki i kiedy?', alt: 'Porównanie czterech ustawień usuwania: brak kaskady, cascade REMOVE, orphanRemoval i OnDelete w bazie. Kolumny pokazują skutek wyjęcia z listy, skutek usunięcia playlisty, skutek polecenia SQL i liczbę poleceń przy 200 piosenkach.', note: 'ON DELETE w bazie działa także dla poleceń spoza twojego programu.', tables: [{ name: 'Playlista z 200 piosenkami', cols: ['ustawienie', 'wyjęcie z listy', 'remove(playlist)', 'DELETE w SQL', 'poleceń'], rows: [['nic', 'zostaje', 'błąd', 'błąd', '-'], ['REMOVE', 'zostaje', 'znikają', 'błąd', 'ponad 200'], ['orphanRemoval', 'znika', 'znikają', 'błąd', 'ponad 200'], ['@OnDelete', 'zostaje', 'znikają', 'znikają', '2']], cell: { '0,2': 'host', '0,3': 'host', '1,2': 'no', '1,3': 'host', '2,1': 'no', '2,2': 'no', '2,3': 'host', '3,2': 'no', '3,3': 'no', '3,4': 'ok', '1,4': 'host', '2,4': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: szuflada i lampa', t: 'Zamówienie ma pozycje (szuflady), a każda pozycja wskazuje na produkt (lampę). Usuwamy zamówienie i sprawdzamy **dwie** rzeczy: co zniknęło i co zostało. Potem mierzymy usuwanie dużej liczby wierszy.\n\n1. **Kaskada od zamówienia do pozycji.** `ALL` i `orphanRemoval`.\n2. **Od pozycji do produktu nie ma kaskady.** Produkt jest wspólny dla wielu zamówień.\n3. **Test obu stron.** Po usunięciu pozycji jest zero, a produktów tyle samo. Sam pierwszy warunek nie wykryłby, że skasowano też produkty.\n4. **Archiwum** ma 200 wpisów i `@OnDelete`. Hibernate wysyła jeden `DELETE`, a resztę robi baza.\n5. **Porównanie.** Zamówienie z 200 pozycjami potrzebuje ponad 200 poleceń.\n\nDla kilku pozycji różnica jest bez znaczenia, a kaskada Hibernate jest wygodniejsza. O `@OnDelete` pomyśl przy setkach wierszy.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.cfg.Configuration;

@Entity
class Product {
    @Id String name;
    Product() { }
    Product(String name) { this.name = name; }
}

@Entity
@Table(name = "orders")
class Order {
    @Id Integer id;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true) List<Item> items = new ArrayList<>();

    Order() { }
    Order(Integer id) { this.id = id; }
    void add(Product product) {
        Item item = new Item();
        item.product = product;
        item.order = this;
        items.add(item);
    }
}

@Entity
class Item {
    @Id @GeneratedValue Integer id;
    @ManyToOne(fetch = FetchType.LAZY) Order order;
    @ManyToOne(fetch = FetchType.LAZY) Product product;         // bez kaskady
}

@Entity
class Archive {
    @Id Integer id;
}

@Entity
class Entry {
    @Id @GeneratedValue Integer id;
    @ManyToOne(fetch = FetchType.LAZY) @OnDelete(action = OnDeleteAction.CASCADE) Archive archive;
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static long count(SessionFactory factory, String entity) {
    return factory.fromSession(s -> s.createSelectionQuery("select count(*) from " + entity, Long.class).getSingleResult());
}
static long statements(SessionFactory factory, java.util.function.Consumer<org.hibernate.Session> work) {
    factory.getStatistics().clear();
    factory.inTransaction(work);
    return factory.getStatistics().getPrepareStatementCount();
}

SessionFactory factory = factory(Product.class, Order.class, Item.class, Archive.class, Entry.class);
factory.inTransaction(session -> {
    Product cup = new Product("kubek"), plate = new Product("talerz");
    session.persist(cup);
    session.persist(plate);
    Order small = new Order(1), big = new Order(2);
    small.add(cup);
    small.add(plate);
    for (int i = 0; i < 200; i++) big.add(cup);
    session.persist(small);
    session.persist(big);
    Archive archive = new Archive();
    archive.id = 1;
    session.persist(archive);
    for (int i = 0; i < 200; i++) {
        Entry entry = new Entry();
        entry.archive = archive;
        session.persist(entry);
    }
});

factory.inTransaction(session -> session.remove(session.find(Order.class, 1)));
System.out.println("zamowien " + count(factory, "Order") + ", pozycji " + count(factory, "Item") + ", produktow " + count(factory, "Product"));

long byHibernate = statements(factory, session -> session.remove(session.find(Order.class, 2)));
long byDatabase = statements(factory, session -> session.remove(session.find(Archive.class, 1)));
System.out.println("kaskada Hibernate: ponad 200 polecen: " + (byHibernate > 200));
System.out.println("@OnDelete: " + byDatabase + " polecenia");
System.out.println("zostalo: pozycji " + count(factory, "Item") + ", wpisow " + count(factory, "Entry") + ", produktow " + count(factory, "Product"));
factory.close();
// Wynik:
// zamowien 1, pozycji 200, produktow 2
// kaskada Hibernate: ponad 200 polecen: true
// @OnDelete: 2 polecenia
// zostalo: pozycji 0, wpisow 0, produktow 2` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **„references an unsaved transient instance”.** Dziecko nie jest zapisane. Dodaj `PERSIST` albo wywołaj `persist`.\n- **Dziecko zapisane, ale bez rodzica.** Kaskada zapisuje obiekt, a nie ustawia klucza. Ustaw pole z `@ManyToOne`.\n- **Zniknęły dane, których nikt nie usuwał.** `REMOVE` lub `ALL` prowadzi do wspólnych obiektów.\n- **Nowa piosenka dodana do wczytanej playlisty się nie zapisała.** Przy starcie przez `Configuration` samo `PERSIST` działa tylko wtedy, gdy wywołasz `persist`. Daj `ALL` albo zapisz piosenkę sam.\n- **Wyjąłem z listy, a wiersz nadal jest.** Brakuje `orphanRemoval`.\n- **Po zapisie formularza zniknęła część pozycji.** `merge` dostał niepełną listę.\n- **`remove(song)` nic nie usunęło.** Piosenka jest nadal na wczytanej liście rodzica.\n- **„deleted instance passed to merge” lub „re-saved by cascade”.** Ten sam kłopot. Najpierw wyjmij z listy.\n- **Usuwanie trwa minutę.** Kaskada wysyła osobny `DELETE` na każdy wiersz.' },
];
