// 12/16 Stany encji: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Zmieniasz `invoice.amount = 0`. Raz trafia to do bazy, a raz przepada bez żadnego błędu. Wszystko zależy od tego, w jakim **stanie** jest obiekt.\n\nPo tej lekcji będziesz umieć:\n\n- nazwać cztery stany encji i powiedzieć, co je zmienia,\n- wybrać między `persist`, `merge` i zwykłą zmianą pola,\n- przewidzieć, kiedy Hibernate wyśle SQL,\n- znaleźć przyczynę zgłoszenia „zapisałem i nic”.' },
    2: { t: '- **nowy** (*transient*): zwykły obiekt po `new`, baza go nie zna.\n- **zarządzany** (*managed*): sesja go pilnuje i zapisze jego zmiany.\n- **odłączony** (*detached*): ma wiersz w bazie, ale sesja już go nie pilnuje.\n- **usunięty** (*removed*): wiersz zniknie przy zapisie zmian.\n\nStan nie jest polem obiektu. To odpowiedź na pytanie, co wie o nim **sesja**. Ten sam obiekt może być zarządzany w jednej sesji, a dla drugiej odłączony.' },
    3: { t: 'Piszesz dokument w edytorze online: każda poprawka zapisuje się sama. To obiekt **zarządzany**.\n\nPobierasz plik na dysk i poprawiasz go bez internetu. W chmurze nic się nie zmienia. To obiekt **odłączony**.\n\nŻeby poprawki tam trafiły, musisz wysłać plik z powrotem. Tak działa `merge`. Uwaga: wysyłasz **cały** plik, więc nadpiszesz też to, co ktoś w międzyczasie poprawił.' },
    4: { t: 'Stan zmieniają metody sesji i jej zamknięcie:\n\n- `persist`: nowy staje się zarządzany.\n- `find` i zapytanie o encje: dają obiekt zarządzany.\n- `detach`, `clear`, koniec sesji: zarządzany staje się odłączony.\n- `merge`: zwraca zarządzaną **kopię** odłączonego.\n- `remove`: zarządzany staje się usunięty.\n\nAni `flush`, ani zmiana pola stanu nie zmieniają.' },
    5: { t: 'Ten sam obiekt, trzy różne sytuacje. Składnia `invoice.amount = …` za każdym razem wygląda identycznie, więc kompilator cię nie ostrzeże. Różnica polega tylko na tym, czy w tej chwili jakaś otwarta sesja pilnuje obiektu:' },
    6: { t: 'Hibernate wczytuje wiersz, kopiuje do niego wszystkie pola i oddaje ten nowy obiekt. Pracuj dalej na **wyniku** `merge`. Stary obiekt pozostaje odłączony.\n\nDo obiektu wczytanego w tej samej transakcji `merge` nie jest potrzebne. Zwróci wtedy ten sam obiekt i nic nie doda:' },
    7: { t: 'Metody sesji zwykle tylko **zapisują plan**. SQL idzie przy *flush*, najczęściej tuż przed `commit`:\n\n1. `persist` przy `IDENTITY`: `INSERT` od razu, bo numer nadaje baza.\n2. `persist` przy `SEQUENCE`: tylko pobranie numeru, `INSERT` później.\n3. `remove`: `DELETE` później, choć `find` już zwraca `null`.\n4. Zmiana pola: `UPDATE` później.\n\nSam `flush` niczego nie zatwierdza. Bez `commit` baza cofnie także te polecenia, które widzisz w logu.' },
    8: { t: '- `session.detach(invoice)` odłącza jeden obiekt.\n- `session.clear()` odłącza wszystkie.\n\nNiezapisane jeszcze zmiany **przepadają**. Przed `clear()` wywołaj `flush()`.\n\nW testach ta para jest bardzo przydatna. Bez niej `find` odda obiekt z pamięci sesji i test nie zauważy, że pole nie trafiło do bazy.' },
    9: { t: 'Hibernate może sam wywołać twoją metodę:\n\n- `@PrePersist`: przed zapisem nowego obiektu, np. data utworzenia.\n- `@PreUpdate`: przed `UPDATE`, np. data zmiany.\n- `@PreRemove`: przed usunięciem. Wyjątek zatrzyma usuwanie.\n- `@PostLoad`: po wczytaniu.\n\nW klasie może być **jedna** metoda każdego rodzaju. Polecenia HQL ich nie uruchamiają. Zmieniaj w nich tylko pola tego obiektu, a e-maile i pliki zostaw na czas po `commit`.' },
    10: { t: '- `persist` odłączonego obiektu kończy się wyjątkiem *detached entity passed to persist*.\n- `merge` obiektu, którego wiersz ktoś skasował, też zgłosi błąd: Hibernate nie utworzy go na nowo.\n- `merge` obiektu z samym numerem i kwotą wpisze `null` w pozostałe pola.\n- Zapis **bez transakcji** może po cichu przepaść.\n- Po `rollback` baza wraca do starego stanu, ale **obiekt w Javie nie**. Ma nowe pola, a nawet numer.' },
    11: { t: 'Kod się kompiluje, wyjątku nie ma, a w bazie nadal jest stara kwota. Sesja zamknęła się zaraz po `find`, więc nikt już nie porówna pól:' },
    12: { t: 'Najprościej wczytać i zmienić w tej samej transakcji. `merge` nie jest wtedy potrzebne, a pola, których nie dotykasz, zostają takie, jakie są teraz w bazie:' },
    13: { t: 'Rzadko. Głównie przy tysiącach zapisów w jednej sesji: co 50 obiektów `flush()` i `clear()`, żeby nie zabrakło pamięci.\n\nPoza sesję oddawaj **rekordy**. Nikt nie pomyśli wtedy, że zmiana pola coś zapisze. Do wątku w tle albo do sesji użytkownika przekaż sam numer i wczytaj obiekt na nowo.' },
    14: { t: '- Zapisują się same tylko zmiany obiektów zarządzanych, i to w transakcji.\n- Nowy obiekt przekaż przez `persist`, odłączony przez `merge`.\n- Po `merge` pracuj na wyniku, a nie na starym obiekcie.\n- `flush` wysyła SQL, a `commit` go zatwierdza.\n- Gdy zmiana ginie, najpierw zapytaj o stan obiektu, a potem zajrzyj do logu SQL.' },
  },
  o: {
    2: { C: 'Każdego z ustawionym numerem' },
    7: { B: 'Po każdej zmianie pola', C: 'Po flush, gdy SQL już poszedł', D: 'Po powrocie z metody find' },
    8: { A: 'Niczym, sesja traktuje je tak samo', B: 'Nowy jest już pilnowany przez sesję', D: 'Odłączony ma puste pola do czasu merge' },
    9: { A: 'Powstanie druga faktura z nowym numerem', C: 'Nic, bo faktura już istnieje', D: 'Faktura zaktualizuje się w bazie' },
    10: { A: 'Baza zerwała połączenie przed zapisem', B: 'Sesja została zamknięta przed persist', C: 'Encja nie ma konstruktora bez parametrów' },
    13: { A: 'Natychmiast, w chwili wywołania', C: 'Po zamknięciu SessionFactory', D: 'Przy następnym find' },
    15: { D: 'Przy pierwszym odczycie pola id' },
    16: { B: 'Dopiero po zamknięciu sesji', D: 'Przy pierwszym odczycie numeru' },
    17: { D: 'Dwa INSERT, po jednym na wartość' },
    22: { A: 'detach działa tylko w transakcji', B: 'detach usuwa wiersz, clear nie', C: 'clear zapisuje zmiany, detach nie' },
    23: { B: 'Żeby numery szły po kolei', C: 'Żeby każda paczka miała własny commit', D: 'Żeby baza zwolniła blokady wierszy' },
    26: { A: 'Przez ==, jak liczby', B: 'Przez toString()', C: 'Przez wszystkie pola, także listy' },
    28: { A: 'Wracają do wartości z bazy', B: 'Stają się null', D: 'Wracają po następnym getterze' },
    30: { A: 'persist tego samego obiektu', B: 'refresh i persist', C: 'Zwiększę jego numer o jeden' },
    31: { B: 'Zgłosi wyjątek, bo nie ma wiersza', C: 'Nic, merge pomija nowe obiekty', D: 'Zapisze oryginał i nada mu numer' },
    34: { A: 'Zero, nic się nie zmieniło', B: 'Jeden UPDATE', C: 'SELECT i UPDATE' },
    35: { B: 'Nigdy, zapisuje tylko zmienione pola', C: 'Tylko gdy ktoś usunął wiersz', D: 'Gdy obiekt jest nowy' },
    36: { A: 'persist z tym samym numerem', B: 'clear i ponowny merge', D: 'Usunięcie wiersza i zapis od nowa' },
    37: { A: 'Uruchamia metodę przed każdym commit', C: 'Uruchamia metodę po wczytaniu z bazy', D: 'Sprawdza, czy tabela istnieje' },
    38: { A: 'Tak, numer nadaje konstruktor', B: 'Tak, jeśli transakcja jest otwarta', C: 'Tak, sesja zna następny wolny numer' },
    39: { B: 'Tak, dwa razy, po jednym na zmianę', C: 'Tak, raz, bo pole było zmieniane', D: 'Tak, ale bez wysłania UPDATE' },
    40: { A: 'Tak, dla każdego zmienionego wiersza', B: 'Tak, ale tylko raz na polecenie', D: 'Tak, jeśli encje są w sesji' },
    41: { A: 'Przejdzie, wyjątek trafi do logu', C: 'Przejdzie, ale bez kaskady', D: 'Wiersz zniknie, a obiekt zostanie' },
    42: { A: 'Działa tylko przy kaskadzie', B: 'Działa dopiero po DELETE', C: 'Jej wyjątek jest ignorowany' },
    43: { B: 'Uruchomi obie w kolejności z klasy', C: 'Uruchomi pierwszą i pominie drugą', D: 'Wybierze metodę według nazwy' },
    44: { A: 'Wskazuje wątki, które czytają encję', B: 'Wymienia encje zapisywane razem', D: 'Powiadamia inne sesje o zmianach' },
    45: { A: 'Najpierw własna, potem listenery', C: 'Tylko listenery, własna jest pomijana', D: 'Alfabetycznie według nazwy metody' },
    46: { A: 'Obiekt nie ma tam jeszcze numeru', B: 'Metoda działa w osobnym wątku', C: 'Hibernate blokuje tam użycie sieci' },
    47: { B: 'przy każdym find, także z pamięci', C: 'po zapisie nowego obiektu', D: 'po zamknięciu sesji' },
    48: { A: 'Nic, zmiany z tej metody są pomijane', B: 'Obiekt zostanie odłączony', D: 'Hibernate cofnie zmianę po metodzie' },
    49: { A: 'Tak, bo ma ustawiony numer', C: 'Tak, jeśli wiersz 1 istnieje', D: 'Nie, id nie wolno ustawić ręcznie' },
    50: { A: 'Zostaną takie, jak w bazie', B: 'merge zgłosi błąd o brakach', C: 'Dostaną wartości domyślne z tabeli' },
    51: { B: 'Zawsze, encja jest zarządzana', C: 'Nigdy, kontroler działa poza Hibernate', D: 'Tylko po dodaniu @PreUpdate' },
    52: { A: 'Jego zmiany zapisują się szybciej', B: 'Może mieć leniwe listy', D: 'Odświeża się po zmianie wiersza' },
    53: { A: 'Jest odłączony zaraz po findById', C: 'Jest nowy i wymaga save()', D: 'Jest tylko do odczytu' },
    54: { A: 'zapisze się przy końcu metody', B: 'zgłosi wyjątek o braku sesji', C: 'zapisze się w następnym żądaniu' },
    55: { B: 'Zawsze INSERT', C: 'Zawsze merge', D: 'flush i commit' },
    56: { A: 'Brakuje indeksu na kluczu', B: 'Sprawdza, czy tabela istnieje', D: 'Każdy persist zaczyna się od SELECT' },
    57: { A: 'Tak, inaczej zmiana przepadnie', C: 'Tak, ale dopiero po flush', D: 'Tylko gdy numer nadaje IDENTITY' },
    58: { A: 'UPDATE, a potem DELETE', B: 'Sam UPDATE, bo był później', C: 'DELETE i INSERT z nową wartością' },
    59: { B: 'Nic, Java usunie obiekt', C: 'Sam numer, reszta to null', D: 'Wszystkie pola oprócz numeru' },
    60: { D: 'clear() i ponowne find' },
    61: { A: 'Używać dalej po rollback', C: 'Wywołać clear() i flush() jeszcze raz', D: 'Odłączyć tylko błędny obiekt' },
    62: { A: 'Hibernate zamyka ją po godzinie', B: 'Sesja obsłuży jedną transakcję', C: 'Pula zabroni jej używać dwa razy' },
    63: { B: 'Nic, sesja ma własną blokadę', C: 'Drugi wątek poczeka na pierwszy', D: 'Każdy wątek dostanie swoją kopię' },
    64: { A: 'Zarządzaną encję', B: 'Otwartą sesję', D: 'Encję po wywołaniu detach' },
    66: { A: 'Tak, razem z resztą pól', B: 'Tak, ale jako pustą', C: 'Tak, przy pierwszym size()' },
    67: { D: '3, z kopią do porównań' },
    68: { A: 'Pierwsza, druga dostanie wyjątek', B: 'Żadna, baza wykryje konflikt', D: 'Obie, każda w swoim wierszu' },
    69: { A: 'Zmiana, bo flush zapisuje wszystko', C: 'Zmiana, jeśli wiersz istnieje', D: 'Nic, poleci wyjątek o odłączeniu' },
    70: { A: 'Drugi INSERT z nowym numerem', B: 'Wyjątek o powtórzonym obiekcie', C: 'UPDATE wysłany od razu' },
    71: { B: 'Konieczne, inaczej zmiana przepadnie', C: 'Dobre, bo wysyła UPDATE od razu', D: 'Lepiej wołać po każdej zmianie merge' },
    72: { A: 'Usunie fakturę o numerze F/9', B: 'Usunie wszystkie faktury z kwotą 1', D: 'Zapisze ją i zaraz usunie' },
    73: { A: 'Nadpisze istniejący wiersz', C: 'Nada następny wolny numer', D: 'Zamieni się w merge' },
    74: { B: 'zmiana pola' },
    75: { B: 'Wszystko, SQL już poszedł', C: 'Same INSERT, bez UPDATE', D: 'To, co wysłano przed ostatnim zapytaniem' },
    76: { A: 'Nie, zobaczy starą wartość', B: 'Nie, dopóki nie będzie commit', D: 'Tak, ale tylko po clear()' },
    77: { A: 'Nową kwotę, bo SQL już poszedł', C: 'null, bo wiersz jest zajęty', D: 'Wyjątek o konflikcie' },
    78: { A: '@PostLoad', B: '@Column(name = "")', C: '@PreUpdate' },
    79: { D: 'Hibernate.isInitialized(obiekt)' },
    80: { A: 'Plik z ustawieniami połączenia', B: 'Tabela z historią zmian', D: 'Transakcja otwarta w bazie' },
    81: { A: 'Nic, find zawsze pyta bazę', C: 'find odłączy zapisany obiekt', D: 'find zwróci null przed commit' },
    82: { A: 'H2 nie zgłasza brakujących kolumn', B: 'Test nie zatwierdził transakcji', C: 'H2 zapisuje też pola @Transient' },
    84: { A: 'Tak, sesja jest wtedy otwarta', B: 'Tak, wynik przyjdzie z pamięci', D: 'Tak, jeśli zapytanie tylko czyta' },
    85: { A: 'Open, closed, committed, failed', C: 'Lazy, eager, proxy, initialized', D: 'New, saved, updated, deleted' },
    86: { A: 'To samo, merge jest nowszą nazwą', B: 'persist robi INSERT, merge tylko UPDATE', C: 'persist zwraca kopię, merge pilnuje oryginału' },
    87: { B: 'Baza zapisuje każdą zmianę pola', C: 'Relacja miała kaskadę MERGE', D: 'Encja miała metodę @PreUpdate' },
    88: { A: 'Zostaje zarządzana do końca programu', B: 'Zostaje usunięta z pamięci', D: 'Wraca do stanu nowego obiektu' },
    89: { A: 'Trzeba użyć wyniku merge', C: 'Zamiast merge potrzebny jest persist', D: 'Przed merge trzeba wywołać detach' },
    90: { A: 'Nic, form jest już zarządzany', B: 'Brakuje flush po setStatus', C: 'merge trzeba wywołać dwa razy' },
    91: { B: 'Od dodania flush w serwisie', C: 'Od zmiany save na merge', D: 'Od wyłączenia LAZY' },
    92: { A: 'Obiekt był odłączony', B: 'Pole ma @Transient', D: 'Zabrakło wywołania flush' },
    93: { A: 'Nie, każdy getter zgłosi wyjątek', C: 'Tylko numer, reszta to null', D: 'Tak, razem z leniwymi listami' },
    94: { A: 'Zapis w metodzie @PostPersist', B: 'clear() przed błędem', C: 'flush() zaraz po wpisie' },
    96: { A: 'Metodę @PreUpdate z datą zmiany', B: 'Pole z @Version', D: 'Kolumnę z datą w tabeli' },
    97: { A: 'Wywołać merge na każdym', C: 'Wywołać flush po każdym', D: 'Zmienić relacje na EAGER' },
    98: { A: 'Encję zarządzaną', B: 'Encję i jej sesję', C: 'Encję z leniwymi listami' },
    100: { A: 'Każdą zmianę potwierdza persist', B: 'Encja z numerem zapisuje się zawsze', D: 'Zmiany zapisuje flush, nawet po clear' },
  },
  w: {
    1: 'Baza go nie zna, a sesja go nie pilnuje, więc bez persist zniknie razem z końcem metody. Odłączony byłby dopiero wtedy, gdyby miał już wiersz w bazie.',
    2: 'Sesja porówna go z zapamiętanym stanem i wyśle UPDATE. Sam numer nie wystarczy, bo ma go też obiekt odłączony. To najczęstsza pomyłka przy szukaniu zgubionych zmian.',
    3: 'Obiekt był odłączony, więc zmiana została tylko w pamięci. Nie ma nawet wyjątku, bo dla Javy to zwykłe przypisanie do pola. Druga sesja wczytała prawdziwy stan z bazy.',
    4: 'merge przeniósł stan odłączonego obiektu do zarządzanej kopii, a commit wysłał UPDATE. persist nie jest potrzebny, a dla tego obiektu nawet zgłosiłby wyjątek.',
    5: 'Sesja pilnuje kopii zwróconej przez merge, a nie obiektu, który jej podano. Kwota 300 trafiła do starego obiektu i przepadła bez śladu. Zawsze pracuj na wyniku.',
    6: 'Obiekt z find jest zarządzany, więc wystarczy zmienić pole przed końcem transakcji. Nie trzeba ani merge, ani persist. To najkrótszy i najbezpieczniejszy sposób zmiany.',
    7: 'Od tej chwili jego zmiany nikogo nie obchodzą. flush tylko wysyła SQL, a obiekt nadal jest zarządzany. Zmiana pola też stanu nie zmienia, sesja po prostu ją zauważy.',
    8: 'Dlatego nowy zapisujesz przez persist, a odłączony przez merge. Pola odłączonego nadal są w pamięci i można je czytać. Żadnego z nich sesja w tej chwili nie pilnuje.',
    9: 'persist przyjmuje tylko nowe obiekty, a ten ma już numer 1. Hibernate woli zgłosić błąd, niż zgadywać, czy chcesz drugą fakturę, czy zmianę. Do zmiany użyj merge albo find.',
    10: 'Użyj merge albo wczytaj obiekt przez find. Słowo „detached” dotyczy obiektu, a nie połączenia z bazą. Często winny jest numer wpisany ręcznie do nowego obiektu.',
    11: 'DELETE jeszcze nie poszedł, ale sesja już wie, że obiektu ma nie być. find pyta najpierw ją, a nie bazę. Dzięki temu twój kod widzi skutek od razu, przed commit.',
    12: 'Po remove obiekt przestaje być zarządzany, choć Java nadal go trzyma w zmiennej. Możesz odczytać jego pola, ale zmiany nic już nie dadzą. contains nie zgłasza błędu.',
    13: 'Do tego czasu usunięcie jest tylko w planie sesji. Dzięki temu Hibernate może ustawić polecenia we właściwej kolejności. Chcesz zobaczyć błąd klucza wcześniej? Wywołaj flush.',
    14: 'persist po remove odwołał usuwanie, bo DELETE nie został jeszcze wysłany. Drugi wiersz nie powstał, bo to ten sam obiekt. To wyjątek od reguły, że persist jest tylko dla nowych.',
    15: 'Numer powstaje dopiero przy wstawieniu wiersza, więc Hibernate nie może czekać. Skutek uboczny: takich INSERT nie da się wysłać w jednej paczce, co spowalnia duże importy.',
    16: 'Hibernate zna numer przed wstawieniem wiersza, więc może odłożyć i wysłać wiele INSERT w paczce. Dlatego SEQUENCE jest lepsza przy dużych zapisach.',
    17: 'INSERT używa stanu z chwili persist, a różnicę dosyła UPDATE. Wynik jest dobry, tylko poleceń jest dwa razy więcej. Ustaw pola przed persist, a oszczędzisz UPDATE.',
    18: 'Nikt nie zatwierdził zapisu, więc baza go cofnęła. Nie ma błędu, ale nie ma też wiersza. Dlatego zapis zawsze rób w inTransaction, nawet gdy to jedno polecenie.',
    19: 'Bez transakcji nie było flush, więc UPDATE nie został wysłany. Obiekt był zarządzany, a mimo to zmiana przepadła. Potrzebne są oba warunki: stan i transakcja.',
    20: 'clear() odłączył obiekt, zanim zmiana została wysłana, a przy commit sesja nie miała już czego porównać. Wyjątku nie ma. Dlatego przed clear() zawsze wywołaj flush().',
    21: 'flush() wysłał UPDATE, a dopiero potem clear() odłączył obiekt. Commit zatwierdził to, co baza już dostała. Porównaj z poprzednim pytaniem: różni je jedna linia.',
    22: 'Obie metody nie ruszają bazy i obie gubią niewysłane zmiany. Starsza nazwa detach w Hibernate to evict, spotkasz ją w starym kodzie. Wiersz usuwa tylko remove.',
    23: 'Sesja trzyma każdy zarządzany obiekt i jego kopię do porównań. flush wysyła paczkę, a clear zwalnia miejsce. Transakcja jest nadal jedna, commit przychodzi na końcu.',
    24: 'W jednej sesji jeden wiersz ma dokładnie jeden obiekt. Drugi find nawet nie pyta bazy. Dzięki temu dwa miejsca w kodzie nie zmienią dwóch różnych kopii tej samej faktury.',
    25: 'Każda sesja tworzy własny obiekt dla tego samego wiersza. Dlatego == zawodzi, gdy porównujesz obiekty z różnych żądań. Do tego służy equals oparte na kluczu.',
    26: 'Np. numer faktury albo id, z uwzględnieniem, że przed zapisem id jest puste. Porównanie wszystkich pól zmieniałoby wynik po każdej poprawce i wczytywało leniwe listy.',
    27: 'refresh wczytał stan z bazy i zastąpił zmianę w obiekcie. Nie zgłasza przy tym żadnego ostrzeżenia. Używaj go, gdy świadomie chcesz porzucić swoje poprawki.',
    28: 'rollback działa w bazie, a Hibernate nie cofa zmian w Javie. Program pokazuje więc kwotę, której nigdzie nie zapisano. Wczytaj obiekt od nowa w nowej sesji.',
    29: 'Obiekt dostał numer przy INSERT, a rollback usunął tylko wiersz. Numer w obiekcie wskazuje więc na coś, czego nie ma. Sprawdzanie „ma id, więc jest zapisany” tu zawodzi.',
    30: 'Stary ma numer, więc Hibernate uzna go za odłączony i zgłosi wyjątek. refresh też się nie uda, bo wiersza nie ma. Przepisz dane do nowego obiektu, z pustym id.',
    31: 'Oryginał nadal nie ma numeru, dostaje go tylko kopia. merge nadaje się więc do nowych obiektów, ale łatwo się pomylić. Dla nowych wygodniejszy jest persist.',
    32: 'Numer dostała kopia zwrócona przez merge, a nie ten obiekt. Wiersz w bazie powstał, tylko zmienna wskazuje na coś innego. Napisz: Invoice saved = session.merge(invoice).',
    33: 'Numer jest ustawiony, a wiersza brak, więc Hibernate zakłada, że ktoś go skasował. Starsze wersje po cichu tworzyły nowy wiersz. Pokaż użytkownikowi, że faktury już nie ma.',
    34: 'Hibernate wczytuje wiersz, porównuje i nie widzi różnic, więc UPDATE nie wysyła. SELECT jest jednak zawsze potrzebny, bo sesja nie wie, co jest teraz w bazie.',
    35: 'merge kopiuje wszystkie pola, także te, których nie dotknąłeś. Kolega zmienił adres, a ty zapisem kwoty przywrócisz stary. Pomaga @Version, które wykryje konflikt.',
    36: 'Reszta pól zostaje taka, jaka jest teraz w bazie. merge przepisałby wszystkie, także nieaktualne albo puste. Kosztuje to tyle samo: jeden SELECT i jeden UPDATE.',
    37: 'Typowo ustawia datę utworzenia albo losowy kod. Uruchamia się tylko dla nowych obiektów, więc przy zmianach milczy: tam działa @PreUpdate. Po wczytaniu działa @PostLoad.',
    38: 'Metoda działa przed INSERT, a numer nadaje dopiero INSERT. Jeśli kod faktury zależy od numeru, użyj sekwencji albo ustaw go później. Sesja nie zgaduje numerów.',
    39: 'Hibernate porównuje stan końcowy z tym, który wczytał, a nie śledzi każdego przypisania. Skoro różnicy nie ma, nie będzie ani UPDATE, ani metody. Data zmiany też zostanie stara.',
    40: 'Polecenie idzie prosto do bazy, a Hibernate nie zna zmienionych wierszy. Datę zmiany ustaw w tym samym poleceniu. Encje w sesji też zostaną ze starymi wartościami.',
    41: 'Wyjątek wychodzi z remove i cofa transakcję, jeśli go nie złapiesz. To prosty sposób na regułę „opłaconej faktury nie usuwamy”. Pamiętaj tylko, że HQL ją ominie.',
    42: 'Metoda działa tylko dla remove() w Javie. Skrypt albo psql o niej nie wie. Ważne reguły powtórz w bazie, np. kluczem obcym lub uprawnieniami.',
    43: 'Standard JPA pozwala na jedną metodę każdego rodzaju w klasie, więc problem widać od razu. Połącz je w jedną albo użyj osobnych klas z @EntityListeners.',
    44: 'Jedna klasa może obsłużyć wiele encji, więc nie kopiujesz kodu z datami. Tak działa audyt w Spring Data. Zmian z innych sesji ani z samej bazy listener nie zobaczy.',
    45: 'Kolejność wynika z zapisu {First, Second}, a na końcu działa metoda encji. Lepiej jednak pisać metody, które od siebie nie zależą. Wtedy zmiana kolejności nic nie zepsuje.',
    46: 'Klient dostałby wiadomość o fakturze, której nie ma. Metoda działa po INSERT, ale przed commit, a rollback nie cofnie wysłanego listu. Wysyłaj dopiero po zatwierdzeniu.',
    47: 'Drugi find w tej samej sesji go nie uruchomi, bo obiekt już jest w pamięci. Dobre miejsce na wyliczenie pola pomocniczego. Po zapisie działają @PostPersist i @PostUpdate.',
    48: 'Obiekt jest zarządzany, więc zmiana różni się od wczytanego stanu i wygląda jak twoja. Zwykłe otwarcie strony zmienia wtedy bazę. Do takich wartości używaj pola @Transient.',
    49: 'Numer nie wystarczy, obiekt musi przejść przez sesję. Nawet jeśli wiersz 1 istnieje, sesja o tym obiekcie nic nie wie. Zarządzany dostaniesz z find, persist albo jako wynik merge.',
    50: 'merge kopiuje także puste pola, bo nie wie, że ich po prostu nie podałeś. To częsty sposób na utratę danych przy formularzach. Wczytaj encję i zmień tylko kwotę.',
    51: 'Przy włączonym open-in-view sesja jeszcze żyje, ale transakcja zwykle już nie. Zachowanie zależy więc od ustawień, a nie od kodu. Taka niepewność to powód, by zwracać rekordy.',
    52: 'Rekord to zwykłe dane, bez związku z sesją, i nie można zmienić jego pól. Nie odświeża się i nie ma leniwych list, więc też niczym nie zaskoczy. Granica serwisu staje się jasna.',
    53: 'Zmiana pola wystarczy. save() dla niego jest zbędne, choć nieszkodliwe. Spring otwiera sesję na początku metody i zamyka po jej końcu, a commit wysyła zmiany.',
    54: 'Po powrocie z repozytorium obiekt jest już odłączony, bo jego sesja trwała tylko tyle co findById. Wyjątku nie zobaczysz. Dodaj @Transactional albo wywołaj save().',
    55: 'Spring sprawdza, czy numer jest pusty, i wybiera metodę. Dlatego save zwraca obiekt: przy merge pracuj dalej na wyniku. Zatwierdzenie należy do transakcji, a nie do save.',
    56: 'Numer nie jest pusty, więc Spring zakłada, że wiersz istnieje, a merge zaczyna od wczytania. Pomaga @Version albo interfejs Persistable. Sam persist SELECT nie wysyła.',
    57: 'merge zwróci wtedy ten sam obiekt i niczego nie doda. Kod z takim wywołaniem działa, ale sugeruje, że bez niego zmiana by przepadła. Zostaw merge dla odłączonych.',
    58: 'Zmiany usuniętego obiektu nie mają znaczenia, bo wiersza i tak nie będzie. Hibernate nie wysyła zbędnego UPDATE. Jeśli chcesz zapisać powód usunięcia, zrób to w innej tabeli.',
    59: 'Możesz np. wypisać numer usuniętej faktury. remove dotyczy bazy, a obiekt w Javie zostaje taki, jaki był. Nie zapisuj go jednak ponownie, bo ma już numer.',
    60: 'Stary obiekt ma numer, więc persist go odrzuci, a refresh nie znajdzie wiersza. Nowy dostanie nowy numer. Jeśli przywracanie jest częste, użyj miękkiego usuwania.',
    61: 'Stan obiektów może nie zgadzać się z bazą, a Hibernate nie obiecuje, że sesja będzie dalej działać dobrze. Cofnij transakcję i powtórz ją całą w nowej sesji.',
    62: 'Sesja pamięta każdy wczytany obiekt i nie zauważa zmian innych osób. Po kilku godzinach pokazuje więc nieprawdę. Powinna trwać tyle co jedno zadanie, np. jedno żądanie.',
    63: 'Sesja nie jest bezpieczna dla wątków i sama niczego nie blokuje. Błędy są losowe, więc trudno je odtworzyć. SessionFactory można dzielić, a sesję otwórz w każdym wątku osobno.',
    64: 'Wątek otworzy własną sesję i wczyta aktualne dane. Encja mogłaby być nieaktualna, a jej leniwe listy zgłosiłyby wyjątek. Uruchom go po commit, inaczej wiersza jeszcze nie znajdzie.',
    65: 'Przez godzinę ktoś mógł zmienić albo usunąć wiersz, a obiekt o tym nie wie. Zapis przez merge nadpisałby cudzą pracę. Przechowuj numer i wczytuj obiekt na nowo.',
    66: 'Stary obiekt dalej nie ma sesji, więc size() zgłosi wyjątek. Kopia już ją ma i wczyta listę przy pierwszym użyciu. To kolejny powód, by pracować na wyniku merge.',
    67: 'Sesje nie dzielą się obiektami, więc każda utworzy własny. W jednej sesji byłby jeden. Kopia do porównań to zapamiętane wartości pól, a nie dodatkowa encja.',
    68: 'Zmiana pierwszej zniknie bez śladu i bez wyjątku, bo dla bazy to dwa zwykłe UPDATE. @Version zgłosi konflikt drugiej osobie, zamiast po cichu wybrać zwycięzcę.',
    69: 'flush przegląda tylko obiekty zarządzane przez tę sesję, a o innych nie wie, więc nawet nie zgłosi błędu. Najpierw przekaż obiekt przez merge i zmieniaj jego wynik.',
    70: 'Obiekt już jest pilnowany, więc nie ma nic do zrobienia. persist nie jest „zapisz teraz”, tylko „pilnuj tego obiektu”. Do wysłania SQL od razu służy flush.',
    71: 'Kod sugeruje, że bez tego nic się nie zapisze, i myli następną osobę. persist na zarządzanym obiekcie nic nie robi, nawet nie wysyła UPDATE. Usuń te linie i zostaw test.',
    72: 'Usuwanie idzie po numerze encji, czyli po id, a ten obiekt go nie ma. „F/9” to dla Hibernate zwykły tekst. Najpierw znajdź fakturę zapytaniem i usuń znaleziony obiekt.',
    73: 'Hibernate wyśle INSERT, a baza go odrzuci. persist znaczy „to jest nowe”, więc nigdy nie zmieni istniejącego wiersza. Błąd zobaczysz dopiero przy flush.',
    74: 'flush wykonuje cały plan, ale nie zatwierdza transakcji. remove i zmiana pola tylko dopisują coś do planu, a detach skreśla obiekt. Tak wcześnie zobaczysz błąd z bazy.',
    75: 'Bez commit baza cofa niedokończoną transakcję, także polecenia, które już wykonała. Widoczny w logu INSERT nie jest więc dowodem zapisu. Liczy się dopiero zatwierdzenie.',
    76: 'To domyślny tryb AUTO: Hibernate widzi, że zapytanie dotyczy zmienionej tabeli, i najpierw wysyła zmiany. Szczegóły w następnej lekcji. Inne sesje nadal ich nie widzą.',
    77: 'Dopóki nie zatwierdzisz, zmiana jest widoczna tylko w twojej transakcji. Pilnuje tego baza, a nie Hibernate. Czytająca osoba nie dostanie wyjątku, tylko poprzednią wartość.',
    78: 'Mimo podobnej nazwy nie chodzi o stan transient, tylko o pominięcie pola. Hibernate nie utworzy dla niego kolumny ani go nie wczyta. Wartość policz w @PostLoad albo w metodzie.',
    79: 'Sam numer nie wystarczy, bo ma go także obiekt odłączony. isInitialized odpowiada na inne pytanie: czy dane są wczytane. Metoda contains przydaje się głównie w testach.',
    80: 'Po polsku kontekst trwałości. W rozmowach o pracę to samo co „pierwszy poziom pamięci”. Żyje tyle co sesja, więc po jej zamknięciu wszystkie obiekty są odłączone.',
    81: 'Sesja oddaje obiekt, który sama trzyma, więc test sprawdza pamięć, a nie zapis. Zrób flush() i clear() albo użyj nowej sesji. Dopiero wtedy zobaczysz błąd mapowania.',
    82: 'Obiekt w pamięci miał wartość, choć do bazy nie trafiła. H2 nie ma tu nic do rzeczy: pole z @Transient pomija sam Hibernate. Test musi czytać w nowej sesji.',
    83: 'Hibernate porównuje stan raz, przy flush, i widzi tylko różnicę między początkiem a końcem. Nie liczy przypisań. Trzy osobne transakcje dałyby trzy UPDATE.',
    84: 'Zapytanie może uruchomić kolejny flush w środku tego, który już trwa. Skutki trudno przewidzieć. W tych metodach zmieniaj tylko pola tego obiektu, a resztę zrób w serwisie.',
    85: 'Do każdego dodaj przykład: new, find, koniec sesji i remove. Nie pomyl stanu encji z lazy i eager, które mówią o wczytywaniu. Wspomnij, że sam numer nie świadczy o stanie.',
    86: 'persist jest dla nowych, a merge dla odłączonych. Dodaj typowy błąd: zmiana starego obiektu po merge. merge może też zrobić INSERT, więc podział „INSERT i UPDATE” jest nieprawdziwy.',
    87: 'Nazywa się to dirty checking: Hibernate porównuje obiekt z wczytanym stanem i sam wysyła UPDATE. Dodaj, że wymaga to transakcji. @PreUpdate reaguje na zmianę, ale jej nie zapisuje.',
    88: 'Sesja kończy się razem z transakcją, więc późniejsze zmiany przepadną, a leniwe listy zgłoszą wyjątek. Wyjątkiem jest open-in-view, które trzyma sesję dłużej.',
    89: 'Obiekt z find jest zarządzany w tej transakcji, więc zmiana zapisze się sama. merge zwróci ten sam obiekt i nic nie doda. To drobiazg, ale utrwala złe wyobrażenie o sesji.',
    90: 'Powinno być: managed = session.merge(form); managed.setStatus("OK"). Teraz status zostaje w starym obiekcie, a w bazie jest poprzedni. flush nic nie zmieni, bo form nie jest pilnowany.',
    91: 'Brak UPDATE oznacza odłączony obiekt lub brak transakcji. UPDATE bez skutku to rollback. Jeden rzut oka na log odrzuca połowę możliwości, a zmiany w ciemno tylko je mnożą.',
    92: 'Polecenie poszło, więc obiekt był zarządzany i flush zadziałał. Szukaj wyjątku po UPDATE albo sprawdź, czy patrzysz na tę samą bazę. Przyczyną bywa też brak commit.',
    93: 'Zwykłe pola są w pamięci i czytasz je bez bazy. Brakuje tylko tego, co nie zostało wczytane, i tam zobaczysz LazyInitializationException. Dobierz te dane przed końcem sesji.',
    94: 'W tej samej transakcji wpis zniknie razem z resztą, nawet po flush, bo rollback cofa wszystko. W Springu służy do tego REQUIRES_NEW. Tak samo zapisuje się nieudane próby.',
    95: 'Metody zwrotne są niewidoczne w serwisie, więc cena zmieniona w tym miejscu zaskoczy każdego. Trzymaj w nich tylko sprawy techniczne: daty, kody, wartości domyślne.',
    96: 'Data ustawi się sama przy zapisie nowego obiektu. Kolumna w tabeli nadal jest potrzebna. Do daty ostatniej zmiany służy osobna adnotacja, @UpdateTimestamp.',
    97: 'Hibernate nie musi wtedy pamiętać ich kopii do porównania ani sprawdzać ich przy flush. Częsty flush tylko dołożyłby pracy, bo za każdym razem przegląda wszystkie obiekty.',
    98: 'Po zamknięciu encja jest odłączona, a leniwe listy zgłoszą wyjątek. Rekord ma wszystko w środku i niczego nie obiecuje. Oddawanie sesji przerzuca jej zamykanie na odbiorcę.',
    99: 'Pozostałe trzy zdania to częste przyczyny zgubionych danych: persist odłączonego zgłasza wyjątek, rollback nie rusza pól w Javie, a clear() porzuca niewysłane zmiany.',
    100: 'Oba warunki są potrzebne: stan i transakcja. Gdy zmiana ginie, zapytaj najpierw o stan obiektu, a potem poszukaj commit. Numer w polu id niczego nie gwarantuje.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: jedna faktura, wszystkie stany', t: 'Jedna faktura przechodzi przez wszystkie stany. Po każdym kroku pytamy sesję, czy jej pilnuje (`contains`), i jaki ma numer.\n\n1. **Nowa.** Numeru nie ma, sesja jej nie zna.\n2. **Po `persist`.** Jest numer i sesja jej pilnuje.\n3. **Po `detach`.** Numer został, pilnowania nie ma. Zmiana kwoty na 999 przepadnie.\n4. **`merge`.** Wynik to **inny** obiekt. Sesja pilnuje wyniku, a nie starej faktury. Przy okazji `merge` przeniósł kwotę 999, więc jednak trafi do bazy.\n5. **`remove`.** `find` od razu zwraca `null`, choć `DELETE` jeszcze nie poszedł.\n6. **`rollback`.** Baza wraca do stanu sprzed transakcji, a obiekt w Javie nie. Nadal ma numer, którego nie ma w żadnym wierszu.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Invoice {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    String number;
    int amount;

    Invoice() { }
    Invoice(String number, int amount) { this.number = number; this.amount = amount; }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void state(String title, Session session, Invoice invoice) {
    System.out.println(title + ": pilnowana " + session.contains(invoice) + ", numer " + invoice.id + ", kwota " + invoice.amount);
}

SessionFactory factory = factory(Invoice.class);
Invoice invoice = new Invoice("F/1", 100);
factory.inTransaction(session -> {
    state("1. nowa", session, invoice);
    session.persist(invoice);
    state("2. persist", session, invoice);
    session.flush();
    session.detach(invoice);
    invoice.amount = 999;
    state("3. detach", session, invoice);
    Invoice managed = session.merge(invoice);
    state("4. stara po merge", session, invoice);
    state("   wynik merge", session, managed);
});
System.out.println("   w bazie: " + factory.fromSession(session -> session.find(Invoice.class, 1).amount));

factory.inTransaction(session -> {
    session.remove(session.find(Invoice.class, 1));
    System.out.println("5. find po remove: " + session.find(Invoice.class, 1));
});

Invoice second = new Invoice("F/2", 50);
try {
    factory.inTransaction(session -> {
        session.persist(second);
        throw new IllegalStateException("awaria");
    });
} catch (IllegalStateException e) {
    System.out.println("6. po rollback: numer w Javie " + second.id + ", wierszy w bazie "
            + factory.fromSession(session -> session.createSelectionQuery("select count(*) from Invoice", Long.class).getSingleResult()));
}
factory.close();
// Wynik:
// 1. nowa: pilnowana false, numer null, kwota 100
// 2. persist: pilnowana true, numer 1, kwota 100
// 3. detach: pilnowana false, numer 1, kwota 999
// 4. stara po merge: pilnowana false, numer 1, kwota 999
//    wynik merge: pilnowana true, numer 1, kwota 999
//    w bazie: 999
// 5. find po remove: null
// 6. po rollback: numer w Javie 2, wierszy w bazie 0`,
    grafika: { plik: 'stany-pytania', svg: ['tabele', { title: 'Po czym poznać stan obiektu?', alt: 'Tabela czterech stanów encji: nowy, zarządzany, odłączony i usunięty. Dla każdego podano, czy ma numer, czy sesja go pilnuje, co stanie się ze zmianą pola i jak go zapisać.', note: 'Składnia zmiany pola jest zawsze taka sama. Różny jest tylko skutek.', tables: [{ name: 'Cztery stany', cols: ['stan', 'ma numer', 'contains', 'zmiana pola', 'co dalej'], rows: [['nowy', 'zwykle nie', 'false', 'tylko w pamięci', 'persist'], ['zarządzany', 'tak', 'true', 'trafi do bazy', 'nic, sam się zapisze'], ['odłączony', 'tak', 'false', 'przepadnie', 'find i zmiana lub merge'], ['usunięty', 'tak', 'false', 'bez znaczenia', 'wiersz zniknie']], cell: { '0,3': 'net', '1,2': 'ok', '1,3': 'ok', '2,2': 'host', '2,3': 'no', '3,3': 'net' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: formularz faktury', t: 'Przeglądarka dostaje dane faktury, użytkownik zmienia kwotę i odsyła **tylko numer i kwotę**. Zapisujemy to na dwa sposoby i porównujemy.\n\n1. **Poza sesję wychodzi rekord.** `InvoiceView` nie jest encją, więc nikt nie pomyśli, że zmiana w nim coś zapisze.\n2. **Zły sposób.** Z odesłanych danych składamy nową encję i wołamy `merge`. Hibernate kopiuje **wszystkie** pola, więc opis, którego nie było w formularzu, zamienia się w `null`.\n3. **Dobry sposób.** Wczytujemy fakturę i zmieniamy jedno pole. Reszta zostaje.\n4. **Metody zwrotne.** `@PrePersist` i `@PreUpdate` liczą zmiany same. `@PreRemove` pilnuje, żeby nikt nie usunął opłaconej faktury.\n\nRóżnicy nie widać od razu, bo oba sposoby zapisują nową kwotę. Dlatego w teście sprawdzaj także pola, których **nie** zmieniałeś.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Invoice {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    String description;
    int amount;
    boolean paid;
    int changes;

    Invoice() { }
    Invoice(String description, int amount) { this.description = description; this.amount = amount; }

    @PreUpdate void countChange() { changes++; }
    @PreRemove void guard() { if (paid) throw new IllegalStateException("oplaconej faktury nie usuwamy"); }
}

record InvoiceView(Integer id, String description, int amount, int changes) { }

record AmountForm(Integer id, int amount) { }                   // tyle odsyla przegladarka

class Invoices {
    private final SessionFactory factory;
    Invoices(SessionFactory factory) { this.factory = factory; }

    Integer create(String description, int amount) {
        return factory.fromTransaction(session -> {
            Invoice invoice = new Invoice(description, amount);
            session.persist(invoice);
            return invoice.id;
        });
    }
    InvoiceView show(Integer id) {
        return factory.fromSession(session -> {
            Invoice i = session.find(Invoice.class, id);
            return i == null ? null : new InvoiceView(i.id, i.description, i.amount, i.changes);
        });
    }
    void saveBadly(AmountForm form) {
        Invoice invoice = new Invoice(null, form.amount());
        invoice.id = form.id();
        factory.inTransaction(session -> session.merge(invoice));
    }
    void saveWell(AmountForm form) {
        factory.inTransaction(session -> session.find(Invoice.class, form.id()).amount = form.amount());
    }
    void pay(Integer id) { factory.inTransaction(session -> session.find(Invoice.class, id).paid = true); }
    void delete(Integer id) { factory.inTransaction(session -> session.remove(session.find(Invoice.class, id))); }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Invoice.class);
Invoices invoices = new Invoices(factory);
Integer first = invoices.create("remont", 100), second = invoices.create("kawa", 20);

invoices.saveBadly(new AmountForm(first, 150));
System.out.println("merge z formularza: " + invoices.show(first));
invoices.saveWell(new AmountForm(second, 25));
System.out.println("find i zmiana:      " + invoices.show(second));

invoices.pay(second);
try {
    invoices.delete(second);
} catch (RuntimeException e) {
    System.out.println("usuwanie: " + e.getMessage());
}
invoices.delete(first);
System.out.println("pierwsza: " + invoices.show(first) + ", druga: " + invoices.show(second));
factory.close();
// Wynik:
// merge z formularza: InvoiceView[id=1, description=null, amount=150, changes=1]
// find i zmiana:      InvoiceView[id=2, description=kawa, amount=25, changes=1]
// usuwanie: oplaconej faktury nie usuwamy
// pierwsza: null, druga: InvoiceView[id=2, description=kawa, amount=25, changes=2]` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Zmiana pola nie trafiła do bazy i nie ma błędu.** Obiekt jest odłączony albo nie było transakcji.\n- **„detached entity passed to persist”.** Obiekt ma już numer. Użyj `find` i zmiany pola albo `merge`.\n- **Po `merge` dalsze zmiany giną.** Zmieniasz stary obiekt zamiast wyniku `merge`.\n- **Po zapisie formularza puste są inne pola.** `merge` dostał niepełny obiekt.\n- **`find` zwraca starą wartość, choć ktoś zmienił wiersz.** Obiekt jest już w sesji. Użyj `refresh`.\n- **Test przechodzi, a w bazie jest `NULL`.** Zabrakło `flush()` i `clear()` przed odczytem.\n- **Ponowny zapis po błędzie zgłasza wyjątek.** Obiekt po `rollback` zachował numer. Utwórz nowy.\n- **`@PreUpdate` się nie uruchamia.** Zmianę zrobiło polecenie HQL albo żadne pole się nie zmieniło.' },
];
