// 12/24 Pamięć drugiego poziomu i pamięć zapytań: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Lista krajów zmienia się raz na rok, a aplikacja czyta ją milion razy dziennie. Po co za każdym razem pytać bazę? Poznasz pamięć **wspólną dla wszystkich sesji** i jej pułapki.\n\nPo tej lekcji będziesz umieć:\n\n- włączyć pamięć i oznaczyć właściwe encje,\n- przewidzieć, która zmiana usunie wpis, a która nie,\n- wybrać dane, które się do tego nadają,\n- zmierzyć, czy pamięć naprawdę pomaga.' },
    2: { t: '- **Pamięć drugiego poziomu**: dane encji wspólne dla wszystkich sesji aplikacji.\n- **Pamięć zapytań**: zapamiętany wynik konkretnego zapytania z konkretnymi parametrami.\n\nObie trzeba włączyć. Pamięć pojedynczej sesji działa zawsze.\n\nDrugi poziom przechowuje **wartości pól**, a nie obiekty Javy. Każda sesja buduje z nich własny obiekt, więc użytkownicy nie widzą swoich niezapisanych zmian.' },
    3: { t: 'Kelner ma własny notatnik (sesja). W kuchni wisi **wspólna tablica** z cenami (drugi poziom). Kto pierwszy sprawdzi cenę, wpisuje ją dla wszystkich. Kelner kończy zmianę, a tablica zostaje.\n\nKłopot: jeśli szef zmieni cenę i nikomu nie powie, tablica będzie **kłamać**. A gdy restauracja ma trzy lokale, każdy ma własną tablicę.' },
    4: { t: 'Od najbliższego miejsca do najdalszego. Dane znalezione dalej są wpisywane do bliższych miejsc, więc następny odczyt będzie krótszy. Zapytanie HQL działa inaczej: samo zawsze idzie do bazy, chyba że zapamiętasz jego wynik:' },
    5: { t: 'Hibernate nie ma własnej pamięci do produkcji. Korzysta ze standardu JCache, a dane trzyma dostawca, np. Ehcache. To u niego ustawisz największą liczbę wpisów i czas ich ważności, bo bez limitu pamięć może rosnąć bez końca. Dodaj biblioteki `hibernate-jcache` i `ehcache`, a potem ustaw:' },
    6: { t: 'Do pamięci trafiają tylko oznaczone encje. `@Cacheable` mówi „zapamiętuj”, a `@Cache` wybiera sposób pilnowania zmian. Druga sesja nie wysyła już żadnego zapytania:' },
    7: { t: '1. Zmiana przez encję: Hibernate wstawia **nową** wartość, ale dopiero po udanym `commit`.\n2. Masowe `update` w HQL: usuwa wpisy **całej** tej encji.\n3. Natywny `update`: usuwa wpisy **wszystkich** encji, bo Hibernate nie wie, co zmieniłeś.\n4. Zmiana w psql lub z innej aplikacji: **nic się nie dzieje** i pamięć jest nieaktualna.\n\nOd punktu 4 chroni tylko czas ważności wpisu (TTL) albo ręczne czyszczenie.' },
    8: { t: 'Włączasz ją osobno dla każdego zapytania. Kluczem jest treść razem z parametrami. Każda zmiana w tabeli kraju kasuje zapamiętane wyniki, nawet gdy ich nie dotyczy. Opłaca się więc przy rzadko zmienianych tabelach i powtarzalnych parametrach, a nie przy polu wyszukiwania:' },
    9: { t: 'Słowniki: kraje, waluty, kategorie, ustawienia, role. Często są po drugiej stronie relacji, więc znika wiele małych zapytań naraz.\n\nW Springu częściej zobaczysz `@Cacheable` **nad metodą**. To inna adnotacja o tej samej nazwie: zapamiętuje wynik metody i nie wie nic o encjach. Dlatego przy zmianie danych sam dodajesz `@CacheEvict`.' },
    10: { t: '- **Kilka serwerów**: każdy ma własną pamięć. Zmiana na jednym nie dociera do pozostałych bez wspólnej pamięci, np. Infinispan lub Hazelcast.\n- **Zapamiętana lista** trzyma tylko numery. Gdy elementy nie są zapamiętane, każdy to osobny SELECT.\n- **Dane zmieniane co chwilę**: wpisy ciągle wypadają, a ty masz tylko dodatkową pracę.\n- Brak biblioteki i ustawień? Adnotacje **po cichu** nic nie robią.' },
    11: { t: 'Kraj i lista miast są zapamiętane, ale miasta już nie. Dla kraju z 500 miastami dostaniesz 500 zapytań. Pamięć zrobiła więc problem N+1, którego bez niej nie było:' },
    12: { t: 'Zapamiętaj też elementy listy albo nie zapamiętuj listy wcale. Po dodaniu tych adnotacji drugi odczyt kraju z miastami nie wyśle żadnego SQL:' },
    13: { t: 'Najpierw napraw N+1 i indeksy. Potem zmierz.\n\nWłącz, gdy dane są **często czytane**, **rzadko zmieniane** i zmienia je **tylko ta aplikacja**. Stan magazynu, saldo i cena na aukcji to złe pomysły. Tam wpis wypada, zanim zdąży się przydać, a stara wartość kosztuje pieniądze.\n\nPo wdrożeniu patrz na licznik trafień. Jest ich mało? Wyłącz pamięć dla tej encji.' },
    15: { t: '- Wspólna pamięć przyspiesza odczyt słowników, ale nie zapis.\n- Płacisz ryzykiem starych danych.\n- Zapamiętuj listę razem z jej elementami.\n- Przy kilku serwerach potrzebujesz wspólnej pamięci albo krótkiego TTL.\n- Mierz trafienia i wyłącz to, z czego nikt nie korzysta.' },
  },
  o: {
    1: { A: 'Dla jednej sesji', C: 'Dla jednej transakcji', D: 'Dla wszystkich serwerów naraz' },
    2: { A: 'Tak, zawsze', B: 'Tak, ale tylko dla małych tabel', C: 'Tak, jeśli encja ma @Entity, @Id i tabelę w bazie' },
    5: { A: 'Tak, pamięć trzyma jeden obiekt', C: 'Tak, dopóki żadna sesja nie zmieni w nim ani jednego pola', D: 'Tak, jeśli sesje trwają jednocześnie' },
    6: { A: 'Drugi poziom, sesja, baza', B: 'Sesja, baza, drugi poziom', C: 'Baza, drugi poziom, sesja' },
    7: { B: 'Od razu nową nazwę', C: 'Nową po otwarciu nowej sesji', D: 'Wyjątek o niezgodnych danych' },
    11: { B: 'Wywołać session.clear() przed natywnym poleceniem', C: 'Ustawić READ_WRITE dla miast', D: 'Dodać parametr zamiast wartości' },
    12: { A: 'Dla stanu magazynu', B: 'Dla koszyka klienta', D: 'Dla danych zmienianych raz dziennie' },
    13: { A: 'READ_ONLY', C: 'NONSTRICT_READ_WRITE', D: 'Żadną, takich danych nie wolno' },
    14: { A: 'Utratę zapisanych zmian', B: 'Wyjątek przy każdej zmianie', C: 'Zakleszczenie w bazie' },
    16: { A: 'Dodać fetch = EAGER do listy, żeby miasta wczytały się razem', B: 'Zmienić List na Set', D: 'Zmienić strategię na READ_ONLY' },
    17: { A: 'Samo @Cacheable na encji', C: 'Samo use_query_cache = true', D: 'Nazwane zapytanie' },
    18: { A: 'Tylko od treści zapytania', B: 'Od sesji, która pytała', C: 'Od liczby zwróconych wierszy' },
    19: { B: 'Dopisze się do niej nowy kraj', C: 'Zostaje stara do końca TTL', D: 'Znika, ale tylko w tej sesji' },
    20: { A: 'Tak, bo tabela jest często czytana', B: 'Tak, jeśli encja ma READ_WRITE', D: 'Tak, jeśli zapytanie ma limit' },
    21: { A: 'Nową nazwę', C: 'Nową po zamknięciu sesji', D: 'Wyjątek o konflikcie wersji' },
    22: { A: 'Strategia READ_WRITE', B: 'Większy limit wpisów', C: 'Pole @Version w encji' },
    23: { B: 'Hibernate użyje własnej pamięci', C: 'Aplikacja nie wystartuje', D: 'Encje będą tylko do odczytu' },
    24: { A: 'Policzyć adnotacje @Cacheable', B: 'Zmierzyć zużycie pamięci RAM', D: 'Sprawdzić, czy aplikacja wystartowała' },
    25: { A: '10%', C: '99%', D: '9%' },
    26: { A: 'Zwiększę limit wpisów', B: 'Zmienię READ_WRITE na READ_ONLY', C: 'Oznaczę też pozostałe encje' },
    27: { B: 'Saldo konta', C: 'Stan magazynu', D: 'Oferty na aukcji' },
    28: { A: 'BigDecimal nie da się zapamiętać', B: 'Pojedyncza liczba to za mało danych', D: 'Baza zawsze sama je zapamiętuje' },
    31: { B: 'Tak, jeśli zna wszystkie encje', C: 'Tak, jeśli warunek dotyczy numeru', D: 'Tak, po pierwszym wykonaniu' },
    32: { A: 'Wyśle SELECT po kraj', B: 'Zwróci null, bo relacja jest LAZY', D: 'Zgłosi LazyInitializationException' },
    33: { A: 'Nowa nazwa', C: 'Nowa, do końca TTL', D: 'Nowa, ale tylko w tej sesji' },
    34: { A: 'Odświeży się przy commit', B: 'Zostanie usunięta razem z krajem', C: 'Dostanie numer nowego miasta' },
    35: { B: 'Niczym, to ta sama adnotacja', C: 'Zapamiętuje encje, ale szybciej', D: 'Działa tylko w jednej sesji' },
    36: { A: 'Relacja będzie zawsze pusta', B: 'Encja zapisze się przy odczycie', D: 'Relacja wczyta się od razu' },
    37: { A: 'Nie trzeba, Spring śledzi encje', C: '@Transactional nad metodą odczytu', D: '@Version w encji' },
    38: { A: 'Pewność, że dane są aktualne', B: 'Limit liczby wpisów', C: 'Limit czasu zapytania' },
    39: { B: 'W adnotacji @Cacheable', C: 'W application.properties Hibernate', D: 'W zapytaniu HQL' },
    40: { A: 'Tworzy brakujące tabele', B: 'Dodaje @Cacheable do encji', D: 'Wczytuje dane przy starcie' },
    41: { A: 'Pamięć zapytań', C: 'Pamięć encji', D: 'Dłuższy limit czasu' },
    42: { A: 'Tak, usunie wszystkie zapytania', B: 'Tak, z READ_ONLY', C: 'Tak, pamięć zapytań' },
    43: { B: 'Tak, bo pamięć jest zawsze szybsza', C: 'Tak, bo H2 nie ma indeksów', D: 'Nie, bo H2 wyłącza pamięć' },
    44: { A: 'Około 0,1 ms', B: 'Około 10 ms', D: 'Nic, bo zapytanie i tak wychodzi' },
    45: { A: 'wiersz z tabeli', C: 'wszystkie kraje z pamięci', D: 'kraj z bieżącej sesji' },
    46: { A: 'Tak, obie naraz', B: 'Tak, ale tylko wczytane encje', C: 'Tak, po commit' },
    47: { B: 'Nie, wpisy są w bazie', C: 'Nie, dopóki nie minie TTL', D: 'Tylko wpisy READ_WRITE' },
    48: { A: 'Żeby dane były świeższe niż w bazie', B: 'Bo wymaga tego dostawca', D: 'Żeby aplikacja szybciej wystartowała' },
    49: { A: 'Pamięć sama je szyfruje, więc są bezpieczniejsze niż w bazie', C: 'Nie da się ich zapamiętać', D: 'Znikną po zamknięciu sesji' },
    50: { A: 'Każda firma dostanie pustą listę', B: 'Wpis nigdy nie wygaśnie', C: 'Zapytanie pójdzie do bazy dwa razy' },
    51: { B: 'Nie, pamięć sama wykrywa konflikty', C: 'Tylko przy READ_ONLY', D: 'Nie, wersja nie trafia do pamięci' },
    52: { A: 'Nie, tylko lista encji', B: 'Nie, count zawsze pyta bazę', D: 'Tak, ale wynik już się nie zmieni' },
    53: { A: 'Tak, bo zapytanie jest częste', C: 'Tak, z krótkim TTL', D: 'Tak, ale tylko z READ_ONLY' },
    54: { A: 'Dodać trzy serwery bazy', B: 'Liczyć je przy każdym wejściu', C: 'Zapamiętać je w pamięci sesji' },
    55: { B: 'Zwiększyć pulę do 500 połączeń', C: 'Skrócić TTL', D: 'Zapamiętać go osobno dla każdego żądania' },
    56: { A: 'Tak, sesja przestaje pamiętać', B: 'Tak, dla encji z @Cacheable', D: 'Nie, ale działa tylko jedna naraz' },
    57: { A: 'Cały obiekt kraju', C: 'Numer i nazwa', D: 'Nic, relacja jest pomijana' },
    58: { A: 'Wszystkie serwery mają jedną pamięć', B: 'Zapamiętuj też wszystkie zapytania', C: 'Zapamiętuj tylko encje z @Cacheable' },
    59: { B: 'Nie, baza powiadomi Hibernate', C: 'Nie, @Version to wykryje', D: 'Tak, ale tylko w tej samej sesji' },
    60: { A: 'Pole @Version w słowniku', B: 'Strategię READ_WRITE', D: 'session.clear() w skrypcie' },
    61: { A: 'Logi, bo jest ich najwięcej', C: 'Obie tak samo', D: 'Żadna, bo obie są tylko czytane' },
    62: { A: 'Baza danych', B: 'Sesja przy zamknięciu', C: 'Hibernate przy flush' },
    63: { B: 'wpis był nieaktualny', C: 'wiersza nie ma w bazie', D: 'pamięć jest wyłączona' },
    64: { A: 'Wywołam clear() na sesji', B: 'Dodam commit przed odczytem', D: 'Powtórzę odczyt w nowej sesji' },
    65: { A: 'Nic, każdy test ma nową pamięć', C: 'Pamięć zmienia kolejność testów', D: 'rollback usuwa wpisy innych testów' },
    66: { A: 'Nie, dane muszą być stałe', B: 'Tak, ale tylko z READ_ONLY', C: 'Nie, zmiana wyłącza pamięć' },
    67: { B: 'Wyjątek, jak przy zmianie encji', C: 'Zmieni pamięć, ale nie bazę', D: 'Zmieni bazę, a wpisy zostaną' },
    68: { A: 'Żaden, trzymane są tylko numery', B: 'Kilka kilobajtów', D: 'Dodatkowe miejsce w bazie' },
    69: { A: 'Pamięć zapytań', C: 'Drugi poziom', D: 'Pamięć sesji' },
    70: { A: 'Szybszy odczyt niż z RAM', B: 'Brak potrzeby TTL', C: 'Dane zawsze zgodne z bazą' },
    71: { B: '1 minuta', C: '30 sekund', D: '10 sekund' },
    72: { A: 'Tak, jest taka jak na ekranie', B: 'Tak, jeśli ma mniej niż dzień', D: 'Tak, jeśli encja ma READ_WRITE' },
    73: { A: 'W nazwach tabel łączących', C: 'W nazwach zapytań', D: 'W nazwach indeksów' },
    74: { A: 'By każda sesja miała własny', B: 'Bo baza dzieli tak tabele', C: 'By każdy serwer miał swój' },
    75: { B: 'Nic, Hibernate zmieni wpisy', C: 'Baza przywróci stary typ', D: 'Wpisy znikną przy starcie' },
    76: { A: 'Tak, zawsze', B: 'Tak, i wypełnia ją szybciej', D: 'Nie, bo nie zna encji' },
    77: { A: 'Nic, warunki firmy i usunięcia działają przy każdym odczycie', C: 'Zmienię strategię na READ_ONLY', D: 'Dodam setCacheable do zapytań' },
    78: { A: 'Nigdy, najwyżej nie pomoże', B: 'Przy małych słownikach', C: 'Gdy parametry się powtarzają' },
    79: { B: 'Zostawię, każdy zysk się liczy', C: 'Dodam jeszcze pamięć zapytań', D: 'Zwiększę TTL' },
    80: { A: 'Dłuższy start aplikacji', B: 'Dodatkowe adnotacje', D: 'Zapytania SQL działają wolniej niż bez pamięci' },
    81: { A: 'Wyjątek o brakującej encji', C: 'Pusta lista', D: 'Lista z wartościami null' },
    82: { A: 'Tak, zawsze tylko numery', B: 'Trzyma tylko tekst SQL', C: 'Trzyma gotowe obiekty Javy' },
    83: { B: 'W produkcji z jednym serwerem', C: 'Przy encjach READ_ONLY', D: 'Gdy trafień jest ponad 90%' },
    84: { A: 'Pamięć sesji', B: 'Brak order by', D: 'Zbyt niski poziom izolacji' },
    85: { A: 'Pierwszy: aplikacja. Drugi: jedna sesja', C: 'Pierwszy: encje. Drugi: tylko zapytania', D: 'Pierwszy: baza. Drugi: aplikacja' },
    86: { A: 'Największe tabele', B: 'Te z największą liczbą relacji', C: 'Często zmieniane i często czytane' },
    87: { B: 'Nic, instancje dzielą pamięć', C: 'Wystarczy strategia READ_WRITE na każdej encji', D: 'Wystarczy @Version w encjach' },
    88: { A: 'Niczym, omija pamięć', B: 'Zmienia bazę bez transakcji', D: 'Czyści tylko pamięć zapytań' },
    89: { A: 'Świetnie, bo stan magazynu jest bardzo często czytany', C: 'Zmień strategię na READ_ONLY', D: 'Dodaj też pamięć zapytań' },
    90: { A: 'W porządku, lista przechowuje dane wszystkich pozycji', B: 'Zmień listę na Set', C: 'Dodaj EAGER do listy' },
    91: { B: 'Od zwiększenia TTL', C: 'Od zmiany strategii', D: 'Od przepisania zapytań' },
    92: { A: 'Pamięć pierwszego poziomu', B: 'Niezatwierdzoną transakcję', D: 'Relację LAZY' },
    93: { A: 'Pamięć, potem pomiar i indeksy', C: 'Pamięć zapytań, a potem N+1', D: 'Nowy serwer, a potem pomiar' },
    94: { A: 'READ_WRITE', B: 'NONSTRICT_READ_WRITE', C: 'TRANSACTIONAL' },
    95: { B: 'Tak, zapis trafia tylko do pamięci', C: 'Tak, przy READ_WRITE', D: 'Nie, ale usuwa potrzebę flush' },
    96: { A: 'Nic, Hibernate zawsze go pominie', B: 'Encje przejdą do pamięci sesji', D: 'Zniknie część danych z bazy' },
    97: { A: 'Nic, pamięć od razu się wypełni', C: 'Sesje przejmą ten ruch', D: 'Odczyty zwrócą puste wyniki' },
    98: { A: 'drugi poziom: zawsze włączony', B: 'setCacheable: działa bez ustawień', C: 'zapamiętana lista: pełne dane elementów' },
    99: { B: 'Dwie sesje dostają ten sam obiekt', C: 'Pamięć zastępuje indeksy', D: 'READ_WRITE synchronizuje serwery' },
    100: { A: 'Zapamiętaj jak najwięcej, a baza odpocznie', B: 'Unikaj tej pamięci, bo zawsze pokazuje stare dane', D: 'Zacznij od pamięci, a indeksy dodaj później' },
  },
  w: {
    1: 'Dane wczytane w jednej sesji oszczędzą zapytanie w innej. Granicą jest jedna uruchomiona aplikacja: drugi serwer ma już własną pamięć, chyba że użyjesz rozproszonej.',
    2: 'Bez konfiguracji zawsze działa tylko pamięć sesji. To dobrze: wspólna pamięć niesie ryzyko starych danych, więc każdą encję wybierasz świadomie.',
    3: 'Dane kraju są już we wspólnej pamięci. Pierwsza sesja została zamknięta, a wpis i tak został. Sama pamięć sesji by tego nie dała, bo znika razem z nią.',
    4: 'Włączenie pamięci nie wystarczy. Każdą encję trzeba oznaczyć. Nieoznaczone miasto druga sesja czyta z bazy tak jak zawsze, bez żadnego ostrzeżenia.',
    5: 'Pamięć trzyma wartości pól, a nie obiekty Javy. Dzięki temu zmiana w jednej sesji nie psuje danych w drugiej. Porównuj więc numery, a nie obiekty.',
    6: 'Od najszybszego miejsca do najwolniejszego. Pamięć sesji musi być pierwsza także dlatego, że trzyma twoje niezapisane zmiany.',
    7: 'Hibernate nie wie o zmianie, a nowa sesja sięga po ten sam wpis. Trzeba go wyczyścić albo poczekać, aż wygaśnie. Baza sama nikogo nie powiadamia.',
    8: 'Po commit Hibernate wstawił do pamięci nową nazwę. Dlatego zmiany przez encję są najlepsze dla pamięci: wpis nie znika, tylko się aktualizuje.',
    9: 'Masowe polecenie usuwa z pamięci wpisy całej encji Country, a nie jednego wiersza. Hibernate nie sprawdza, które wiersze pasowały do warunku.',
    10: 'Hibernate nie rozumie twojego SQL, więc dla pewności czyści pamięć wszystkich encji. Jedno częste natywne polecenie potrafi odebrać pamięci cały sens.',
    11: 'Wtedy znikną tylko wpisy tej encji, a kraje zostaną. Podajesz klasę, której dotyczy polecenie. session.clear() działa tylko na jedną sesję.',
    12: 'Np. kody walut. Próba zmiany przez encję skończy się wyjątkiem. Raz dziennie to już zmiana, więc wtedy potrzebujesz READ_WRITE.',
    13: 'Pilnuje, by w trakcie zmiany nikt nie dostał starej wartości ze środka transakcji. NONSTRICT na chwilę na to pozwala, a READ_ONLY odrzuci zmianę wyjątkiem.',
    14: 'Między zmianą w bazie a usunięciem wpisu ktoś może odczytać starą wartość. W zamian koszt jest mniejszy. Sam zapis w bazie jest bezpieczny.',
    15: 'Kraj i lista są w pamięci, ale lista trzyma tylko numery miast. Każde miasto to osobny SELECT. Przy 500 miastach byłoby 500 zapytań.',
    16: 'Inaczej pamięć robi dokładnie to, czego miała unikać: N+1. EAGER tylko przyspieszy te same zapytania w czasie, a Set nie zmieni niczego.',
    17: 'Jedno ustawienie dla aplikacji, a do tego oznaczasz każde zapytanie z osobna. Samo @Cacheable dotyczy odczytu encji po numerze, a nie wyników zapytań.',
    18: '„Polska” i „Czechy” jako parametr to dwa osobne wpisy. Dlatego opłacają się zapytania z powtarzalnymi parametrami. Sesja nie ma znaczenia, bo pamięć jest wspólna.',
    19: 'Każda zmiana w tabeli kasuje wszystkie zapytania, które z niej korzystają. Hibernate nie liczy, czy nowy kraj pasuje do warunku. Tak jest prościej i bezpieczniej.',
    20: 'Każdy zapis unieważnia wyniki, więc prawie zawsze będzie pudło. Zostanie tylko koszt zapisywania i kasowania wpisów. Częsty odczyt to za mało, by się opłaciło.',
    21: 'Każdy serwer ma własną tablicę, a zmiana trafiła tylko do tablicy A i do bazy. Potrzebna jest pamięć wspólna albo krótki czas ważności.',
    22: 'Zmiana na jednym serwerze unieważnia wpis na pozostałych. READ_WRITE pilnuje porządku tylko wewnątrz jednej aplikacji, a @Version działa dopiero przy zapisie.',
    23: 'Zdradzi to dopiero licznik trafień równy 0. Jawne factory_class=jcache albo use_second_level_cache=true da za to jasny błąd startu, więc warto je ustawić.',
    24: 'Włącz generate_statistics albo metryki w Springu. Adnotacje i udany start niczego nie dowodzą, bo bez biblioteki aplikacja też działa.',
    25: 'Było 10 odczytów i 9 z nich pominęło bazę: 9 / 10. Patrz też na liczbę odczytów, bo 90% z dziesięciu to nadal oszczędność tylko dziewięciu zapytań.',
    26: 'Płacisz za zapisywanie wpisów, z których nikt nie korzysta. Większy limit pomoże tylko wtedy, gdy wpisy wypadają z braku miejsca. Sprawdź to przed decyzją.',
    27: 'Często czytana, prawie nigdy niezmieniana i mała. Pozostałe trzy zmieniają się bez przerwy, więc wpisy szybko by wypadały, a stara wartość by szkodziła.',
    28: 'Tu ważniejsza jest aktualność niż kilka milisekund. Technicznie BigDecimal da się zapamiętać, więc żaden błąd cię przed tym nie ostrzeże.',
    29: 'Brak wiersza nie jest zapamiętywany, tak samo jak w pamięci sesji. Ciągłe pytania o nieistniejące numery trafią więc wszystkie do bazy.',
    30: 'Zapytanie też wypełnia pamięć drugiego poziomu danymi encji. To prosty sposób na rozgrzanie słownika: jedno zapytanie przy starcie i wszystkie kraje są gotowe.',
    31: 'Hibernate nie wie, czy zna wszystkie pasujące wiersze, bo ktoś mógł dodać nowy. Wyśle SQL nawet przy warunku po numerze. Do tego służy find.',
    32: 'Słowniki w relacjach to najczęstszy zysk: znika wiele małych zapytań. Wyjątek groziłby dopiero po zamknięciu sesji, bo proxy potrzebuje jej do wczytania.',
    33: 'Hibernate wpisuje nowe dane dopiero po udanym commit. Gdyby robił to wcześniej, inni zobaczyliby zmianę, której w bazie nigdy nie było.',
    34: 'Zmieniło się miasto, a nie lista w kraju, więc Hibernate jej nie ruszył. Ustawiaj obie strony relacji albo włącz hibernate.cache.auto_evict_collection_cache.',
    35: 'Sprawdź import: org.springframework.cache.annotation czy jakarta.persistence. Pomyłka się skompiluje, ale pamięć nie zadziała tak, jak oczekujesz.',
    36: 'Encja pamiętana między żądaniami nie ma już sesji, więc relacji nie da się doczytać. Zapamiętuj rekordy z gotowymi danymi, a nie encje.',
    37: 'Spring nie śledzi encji, więc musisz mu to powiedzieć. Łatwo pominąć jedną z metod zapisu, dlatego i tak dodaj czas ważności jako zabezpieczenie.',
    38: 'Nawet po zmianie z zewnątrz wpis zniknie najpóźniej po 10 minutach. To nie znaczy, że dane są aktualne, tylko że spóźnienie ma znaną granicę.',
    39: 'Hibernate tylko oddaje dane do pamięci, a pilnuje jej dostawca. Bez limitu pamięć może rosnąć bez końca. Dla Ehcache służy do tego plik ehcache.xml.',
    40: 'Wygodne w ćwiczeniach, bo nie musisz opisywać każdej encji. W projekcie opisz limity w pliku konfiguracji. Domyślne nie znają twoich danych.',
    41: 'Pamięć ukryje problem do pierwszego pudła. Potem klient znów czeka 3 sekundy. Indeks przyspiesza każde wykonanie, także to pierwsze.',
    42: 'Napraw przyczynę, a zamiast 200 zapytań będzie jedno. Pamięć tylko by je ukryła do pierwszego restartu. Przyda się za to dla słowników.',
    43: 'Prawdziwy zysk to pominięcie sieci i pracy bazy. Mierz na bazie takiej jak w produkcji. Na H2 pamięć potrafi wyjść nawet drożej niż samo zapytanie.',
    44: 'Sam odczyt z RAM trwa ułamek tego czasu. Przy 200 odczytach słowników na żądanie to już 0,2 s. Przy jednym nikt nie zauważy różnicy.',
    45: 'Następny odczyt pobierze świeże dane i wpisze je z powrotem. Wiersza w bazie to nie rusza. Do wszystkich krajów służy evictEntityData(Country.class).',
    46: 'Do wspólnej pamięci służy factory.getCache(). Sesja czyści tylko własny notatnik, bo wspólną tablicę czytają w tej chwili inni.',
    47: 'Pierwsze odczyty po starcie znów pytają bazę. Dlatego czasem pamięć się rozgrzewa. Pamięć na osobnym serwerze, np. Redis, restart aplikacji przetrwa.',
    48: 'Start będzie przez to dłuższy, a nie krótszy. Rób to tylko dla małych słowników, bo milion wierszy opóźni start i zajmie RAM.',
    49: 'Szyfrowanie nie włącza się samo. Sprawdź, gdzie dostawca trzyma wpisy i kto ma do nich dostęp. Najprościej takiej encji nie zapamiętywać.',
    50: 'Kto pierwszy zapyta, ten wpisze swoje dane dla wszystkich. To poważny wyciek. Numer firmy musi być częścią klucza, a test powinien używać dwóch firm.',
    51: 'Stary wpis z pamięci nie nadpisze wtedy cudzej zmiany, bo UPDATE nie znajdzie starej wersji. Wersja jest zapamiętywana razem z polami encji.',
    52: 'Zapamiętać można też liczby i rekordy. Zmiana tabeli unieważni wynik, więc liczba nie zostanie stara na zawsze. Dobre dla liczników na stronie głównej.',
    53: 'Kluczem są parametry, więc każdy tekst to nowy wpis. Do tego tysiące wpisów wypchną te, które naprawdę pomagają. Tu lepszy będzie indeks.',
    54: 'Jedno zapytanie na minutę zamiast 60 000. Klient nie zauważy opóźnienia. Pamięć sesji nie pomoże, bo każde wejście to nowa sesja.',
    55: 'Zamiast 500 ciężkich zapytań baza dostanie jedno. W Springu pomaga @Cacheable(sync = true). Krótszy TTL tylko częściej powtarzałby tę sytuację.',
    56: 'Sesja nadal pilnuje jednego obiektu na wiersz i wykrywa zmiany. Drugi poziom daje jej tylko dane, z których buduje obiekt, zamiast pytać bazę.',
    57: 'Dlatego kraj miasta też powinien być zapamiętany, jeśli chcesz oszczędzić SELECT. Dzięki numerowi zmiana nazwy kraju nie wymaga poprawiania wpisów miast.',
    58: 'Rzadko dobry pomysł: trafią tam też salda i logi. Lepiej świadomie wybrać kilka encji. Domyślnie liczą się tylko te z @Cacheable.',
    59: 'Encje zmieniane przez kilka aplikacji zostaw bez wspólnej pamięci. @Version uratuje dopiero zapis, a przy samym wyświetlaniu nikt niczego nie sprawdza.',
    60: 'Skrypt omija aplikację, więc pamięć o nim nie wie. Dodaj np. administracyjny endpoint, który wywoła evictEntityData. READ_WRITE widzi tylko zmiany z tej aplikacji.',
    61: 'Mały, stały zbiór zmieści się cały i będzie miał prawie same trafienia. Pojedynczy log mało kto czyta drugi raz, a miliony wpisów zajęłyby pamięć.',
    62: 'Zwykle wypadają wpisy dawno nieużywane. Wiersze w bazie są przy tym bezpieczne. Jeśli wypada dużo wpisów, limit jest za mały albo encja źle wybrana.',
    63: 'Pierwszy odczyt po starcie zawsze jest pudłem i to normalne. Niepokoi dopiero, gdy pudeł jest dużo stale. Nieaktualny wpis liczy się za to jako trafienie.',
    64: 'Samo clear() sesji nie wystarczy, bo wpis jest jeszcze we wspólnej pamięci. Nowa sesja też go dostanie. Dopiero po wyczyszczeniu test przeczyta bazę.',
    65: 'Baza jest po rollback czysta, a pamięć może trzymać dane sprzed testu. Czyść ją między testami przez evictAllRegions() albo wyłącz w konfiguracji testów.',
    66: 'READ_WRITE zadba o świeżość na jednym serwerze. READ_ONLY odrzuciłby tę cotygodniową zmianę wyjątkiem. Przy kilku serwerach dodaj wspólną pamięć albo TTL.',
    67: 'Zabezpieczenie dotyczy zmian przez encję. Nie licz na nie przy masowych poleceniach. Wpisy przynajmniej znikną, więc odczyt pokaże nowe dane.',
    68: 'W pamięci leżą wartości wszystkich pól, a nie same numery. Dlatego ustaw największą liczbę wpisów. Zmierz też, ile razy każdy z nich został użyty.',
    69: 'Najtańsze zapytanie to takie, które w ogóle nie dotarło na serwer. Za to z serwera trudno ją wyczyścić, więc pliki często dostają nową nazwę po zmianie.',
    70: 'Zmiana na jednym serwerze jest widoczna dla wszystkich. Płacisz za to przejściem przez sieć przy każdym odczycie. Zmiany z zewnątrz nadal wymagają TTL.',
    71: 'Klient mógłby zobaczyć promocję, która dawno się skończyła. Czas ważności nie powinien być dłuższy niż czas do północy. Krótkie wartości kosztują niewiele zapytań.',
    72: 'Do wyświetlania wystarczy pamięć. Przy pieniądzach liczy się źródło prawdy. Gdy cena się różni, pokaż klientowi nową, zanim zapłaci.',
    73: 'Encje i każda zapamiętana kolekcja mają osobne regiony. Dzięki temu w statystykach zobaczysz, czy zawodzi lista miast, czy same miasta.',
    74: 'Waluty mogą żyć dzień, a kursy minutę. Osobne są też statystyki trafień, więc widzisz, która encja się opłaca. Sesji i serwerów regiony nie rozróżniają.',
    75: 'Redis przetrwał wdrożenie, więc nowy kod czyta dane zapisane przez stary. Zmień nazwę regionu albo wyczyść pamięć przy wdrożeniu.',
    76: 'Jej głównym celem jest praca bez pamięci sesji, a zachowanie zmieniało się między wersjami. Sprawdź dokumentację swojej wersji, zanim na nim oprzesz kod.',
    77: 'Warunek działa w SQL, a trafienie w pamięci SQL pomija. To miejsce, gdzie łatwo o wyciek danych, więc test powinien mieć dane dwóch firm.',
    78: 'Każda zmiana aktualizuje znaczniki czasu tabel i kasuje wyniki. Płacisz wtedy za zapis wpisu, sprawdzenie znacznika i zwykłe zapytanie. Słowniki tego nie mają.',
    79: 'Zysk 2 ms nie jest wart ryzyka starych danych i dodatkowej konfiguracji. Taka różnica może być też zwykłym błędem pomiaru.',
    80: 'Znane powiedzenie mówi, że unieważnianie pamięci to jeden z najtrudniejszych problemów. Adnotacje dopisuje się raz, a o świeżość dbasz przy każdej nowej zmianie.',
    81: 'Wynik zapytania wskazuje numery, a dane trzeba skądś wziąć. Zapamiętuj razem: encję przez @Cacheable i zapytanie o nią, i daj encjom co najmniej tyle samo miejsca.',
    82: 'Dzięki temu nie ma już N+1 po trafieniu. Dla encji z @Cacheable nadal wystarcza numer. Sprawdzaj zachowanie swojej wersji zamiast wierzyć artykułom.',
    83: 'Jeśli błąd znika, to winne są stare dane w pamięci. To najszybszy sposób na takie rozróżnienie. Przy 90% trafień wyłączenie w produkcji zaskoczyłoby bazę.',
    84: 'Raz odpowiada serwer A, raz B. To typowy objaw. Pamięć sesji odpada, bo każde odświeżenie strony to nowa sesja. Pomoże wspólna pamięć lub krótki TTL.',
    85: 'Dodaj, że drugi trzyma dane, a nie obiekty, i trzeba go włączyć dla wybranych encji. Zapytania mają jeszcze osobną pamięć.',
    86: 'Podaj przykład: waluty, kraje, kategorie. Dodaj trzeci warunek: zmienia je tylko ta aplikacja. Sama wielkość tabeli raczej zniechęca, bo wpisy zajmują RAM.',
    87: 'READ_WRITE pilnuje tylko jednej instancji, a @Version działa dopiero przy zapisie. Wspomnij o objawie: strona raz pokazuje starą, raz nową wartość.',
    88: 'Dodaj, że pomaga addSynchronizedEntityClass. Hibernate czyści wszystko, bo nie wie, jakiej tabeli dotyczy twój SQL. Dane są poprawne, ale baza dostaje nagły ruch.',
    89: 'Poproś o pomiar trafień. Przy sprzedaży liczy się też świeżość, bo stary stan oznacza sprzedaż towaru, którego nie ma. READ_ONLY zablokuje każdą zmianę.',
    90: 'Albo oba elementy w pamięci, albo żaden. Lista trzyma tylko numery pozycji, więc zamówienie z 30 pozycjami to 30 zapytań. Bez pamięci byłoby jedno.',
    91: 'Bez biblioteki Hibernate po cichu działa jak dawniej. Potem sprawdź, czy generate_statistics jest włączone. TTL i strategia mają znaczenie dopiero, gdy wpisy powstają.',
    92: 'Nowe żądanie to nowa sesja, więc pierwszy poziom jest niewinny. Potwierdzisz to, czyszcząc wpis albo wyłączając pamięć. Potem ustal, kto zmienił dane poza aplikacją.',
    93: 'Pamięć ma przyspieszać dobre zapytania, a nie ukrywać złe. Bez pomiaru nie wiesz nawet, czy wolna jest baza, czy coś innego.',
    94: 'Restart przy wdrożeniu czyści pamięć w RAM, więc nowe dane wejdą same. Aplikacja ich nie zmienia, więc najlżejsza strategia wystarczy, a przypadkową zmianę odrzuci.',
    95: 'Każdy zapis i tak trafia do bazy, a do tego trzeba zmienić wpis. Dlatego przy danych zmienianych częściej niż czytanych pamięć tylko spowalnia.',
    96: 'Dane w bazie są bezpieczne, ale każdy odczyt może czekać na odpowiedź Redisa. Zaplanuj krótki limit czasu i odczyt prosto z bazy.',
    97: 'Zanim pamięć się wypełni, każdy odczyt to zapytanie. Rozgrzewaj pamięć i nie czyść wszystkiego naraz w godzinach szczytu. Sprawdź też, co stanie się po restarcie.',
    98: 'Drugi poziom trzeba włączyć, tak samo pamięć zapytań, a lista trzyma numery. Każda z tych pomyłek daje złudzenie, że pamięć działa.',
    99: 'Dlatego częste masowe zmiany odbierają sens zapamiętywaniu. Sesje budują własne obiekty, indeks pomaga przy pudłach, a READ_WRITE działa w jednej aplikacji.',
    100: 'Przy kilku serwerach dolicz pamięć rozproszoną albo krótki TTL. Kolejność też ma znaczenie: najpierw dobre zapytania i indeksy, a pamięć na końcu.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: która zmiana wyrzuca wpis?', t: 'Kraj jest w pamięci drugiego poziomu. Po każdej zmianie pytamy o niego w nowej sesji i liczymy zapytania. 0 znaczy, że odpowiedziała pamięć.\n\n1. **Pierwszy odczyt** pyta bazę, drugi już nie.\n2. **Zmiana przez encję.** Pamięć od razu ma nową nazwę. Zero zapytań.\n3. **Masowe `update` miast.** Kraj zostaje w pamięci, bo Hibernate wie, że zmieniły się tylko miasta.\n4. **Masowe `update` krajów.** Wpisy krajów znikają.\n5. **Natywny `update` miast.** Kraj też wypada, choć nikt go nie ruszał. Hibernate nie czyta twojego SQL, więc na wszelki wypadek czyści wszystko.\n6. **Zmiana poza Hibernate**, zwykłym JDBC. Zero zapytań i **stara nazwa**. To najgroźniejszy przypadek.\n7. **Ręczne `evict`.** Następny odczyt pyta bazę i jest dobry.\n\nMetoda `read` czeka chwilę przed odczytem. Sesja otwarta w tej samej milisekundzie co zapis mogłaby jeszcze nie skorzystać z nowego wpisu.', k: String.raw`import jakarta.persistence.*;
import java.sql.DriverManager;
import org.hibernate.SessionFactory;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import org.hibernate.cfg.Configuration;

@Entity
@Cacheable
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
class Country {
    @Id Integer id;
    String name;
    Country() { }
    Country(Integer id, String name) { this.id = id; this.name = name; }
}

@Entity
class Town {
    @Id Integer id;
    String name;
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true")
            .setProperty("hibernate.cache.region.factory_class", "jcache")
            .setProperty("hibernate.javax.cache.missing_cache_strategy", "create")
            .setProperty("hibernate.cache.use_query_cache", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void read(SessionFactory factory, String title) throws InterruptedException {
    Thread.sleep(20);
    factory.getStatistics().clear();
    String name = factory.fromSession(session -> session.find(Country.class, 1).name);
    System.out.println(title + ": " + name + ", zapytan " + factory.getStatistics().getPrepareStatementCount());
}

SessionFactory factory = factory(Country.class, Town.class);
factory.inTransaction(session -> session.persist(new Country(1, "Polska")));
factory.getCache().evictAllRegions();

read(factory, "1. pierwszy odczyt");
read(factory, "   drugi odczyt");
factory.inTransaction(session -> session.find(Country.class, 1).name = "Czechy");
read(factory, "2. zmiana przez encje");
factory.inTransaction(session -> session.createMutationQuery("update Town set name = 'x'").executeUpdate());
read(factory, "3. HQL o miastach");
factory.inTransaction(session -> session.createMutationQuery("update Country set name = 'Litwa'").executeUpdate());
read(factory, "4. HQL o krajach");
factory.inTransaction(session -> session.createNativeMutationQuery("update Town set name = 'y'").executeUpdate());
read(factory, "5. natywny o miastach");

try (var connection = DriverManager.getConnection("jdbc:h2:mem:shop"); var statement = connection.createStatement()) {
    statement.executeUpdate("update Country set name = 'Estonia'");                 // obok Hibernate
}
read(factory, "6. zmiana z zewnatrz");
factory.getCache().evict(Country.class, 1);
read(factory, "7. po evict");
factory.close();
// Wynik:
// 1. pierwszy odczyt: Polska, zapytan 1
//    drugi odczyt: Polska, zapytan 0
// 2. zmiana przez encje: Czechy, zapytan 0
// 3. HQL o miastach: Czechy, zapytan 0
// 4. HQL o krajach: Litwa, zapytan 1
// 5. natywny o miastach: Litwa, zapytan 1
// 6. zmiana z zewnatrz: Litwa, zapytan 0
// 7. po evict: Estonia, zapytan 1`,
    grafika: { plik: 'co-zapamietac', svg: ['tabele', { title: 'Czy te dane nadają się do wspólnej pamięci?', alt: 'Tabela sześciu rodzajów danych: kraje, role, kategorie produktów, stan magazynu, saldo konta i dane zmieniane przez inny program. Trzy pierwsze nadają się do pamięci drugiego poziomu, trzy ostatnie nie.', note: 'Trzy razy „tak”: często czytane, rzadko zmieniane, tylko ta aplikacja.', tables: [{ name: 'Trzy pytania przed @Cacheable', cols: ['dane', 'często czytane', 'rzadko zmieniane', 'tylko ta aplikacja', 'decyzja'], rows: [['kraje, waluty', 'tak', 'tak', 'tak', 'zapamiętaj'], ['role, ustawienia', 'tak', 'tak', 'tak', 'zapamiętaj'], ['kategorie', 'tak', 'tak', 'tak', 'zapamiętaj'], ['stan magazynu', 'tak', 'nie', 'tak', 'nie'], ['saldo konta', 'tak', 'nie', 'nie', 'nie'], ['cennik z importu', 'tak', 'tak', 'nie', 'nie lub krótki TTL']], cell: { '0,4': 'ok', '1,4': 'ok', '2,4': 'ok', '3,2': 'no', '4,2': 'no', '4,3': 'no', '5,3': 'no', '3,4': 'no', '4,4': 'no', '5,4': 'host' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: słownik walut i pomiar', t: 'Raport pokazuje 30 zamówień, a każde ma jedną z trzech walut. Waluta jest leniwa, więc bez pomocy powstaje kilka dodatkowych zapytań. Włączamy pamięć i sprawdzamy, czy pomogła.\n\n1. **Zamówień nie zapamiętujemy.** Zmieniają się często. Zapamiętujemy tylko słownik walut.\n2. **Pierwszy raport.** Jedno zapytanie po zamówienia i trzy po waluty.\n3. **Drugi raport.** Jedno. Waluty przychodzą z pamięci.\n4. **Lista walut do formularza.** Zapytanie z `setCacheable(true)`. Za drugim razem nie ma ani jednego polecenia.\n5. **Nowa waluta** unieważnia zapamiętaną listę, więc formularz od razu ją pokaże.\n6. **Pomiar.** `hits` to trafienia, `misses` to pudła. Gdy trafień jest mało, pamięć tylko przeszkadza.\n\nGdyby waluty nigdy się nie zmieniały, wystarczyłoby prostsze `READ_ONLY`.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import org.hibernate.cfg.Configuration;

@Entity
@Cacheable
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
class Currency {
    @Id String code;
    private int decimals;

    Currency() { }
    Currency(String code, int decimals) { this.code = code; this.decimals = decimals; }
    int decimals() { return decimals; }
}

@Entity
@Table(name = "orders")
class Order {
    @Id Integer id;
    @ManyToOne(fetch = FetchType.LAZY) Currency currency;
    Order() { }
    Order(Integer id, Currency currency) { this.id = id; this.currency = currency; }
}

class Shop {
    private final SessionFactory factory;
    Shop(SessionFactory factory) { this.factory = factory; }

    int report() {                                              // suma miejsc po przecinku: uzywa kazdej waluty
        return factory.fromSession(session -> session.createSelectionQuery("from Order", Order.class)
                .getResultList().stream().mapToInt(order -> order.currency.decimals()).sum());
    }
    List<String> currencies() {
        return factory.fromSession(session -> session.createSelectionQuery("select code from Currency order by code", String.class)
                .setCacheable(true).getResultList());
    }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true")
            .setProperty("hibernate.cache.region.factory_class", "jcache")
            .setProperty("hibernate.javax.cache.missing_cache_strategy", "create")
            .setProperty("hibernate.cache.use_query_cache", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static void measure(SessionFactory factory, String title, java.util.function.Supplier<?> work) throws InterruptedException {
    Thread.sleep(20);
    factory.getStatistics().clear();
    Object result = work.get();
    System.out.println(title + ": " + result + ", zapytan " + factory.getStatistics().getPrepareStatementCount());
}

SessionFactory factory = factory(Currency.class, Order.class);
factory.inTransaction(session -> {
    List<Currency> all = List.of(new Currency("PLN", 2), new Currency("EUR", 2), new Currency("JPY", 0));
    all.forEach(session::persist);
    for (int i = 1; i <= 30; i++) session.persist(new Order(i, all.get(i % 3)));
});
factory.getCache().evictAllRegions();
Shop shop = new Shop(factory);

measure(factory, "raport 1", shop::report);
measure(factory, "raport 2", shop::report);
System.out.println("trafienia " + factory.getStatistics().getSecondLevelCacheHitCount() + ", pudla " + factory.getStatistics().getSecondLevelCacheMissCount());

measure(factory, "lista 1", shop::currencies);
measure(factory, "lista 2", shop::currencies);
factory.inTransaction(session -> session.persist(new Currency("CHF", 2)));
measure(factory, "po dodaniu CHF", shop::currencies);
factory.close();
// Wynik:
// raport 1: 40, zapytan 4
// raport 2: 40, zapytan 1
// trafienia 3, pudla 0
// lista 1: [EUR, JPY, PLN], zapytan 1
// lista 2: [EUR, JPY, PLN], zapytan 0
// po dodaniu CHF: [CHF, EUR, JPY, PLN], zapytan 1` },
  { po: 14, h: 'Po objawie poznasz pomyłkę', t: '- **Adnotacje są, a zapytań tyle samo.** Brakuje biblioteki `hibernate-jcache` albo ustawienia `factory_class`.\n- **Aplikacja pokazuje stary kraj, a w bazie jest nowy.** Zmiana przyszła z zewnątrz. Użyj `evict` albo TTL.\n- **Na jednym serwerze nowe dane, na drugim stare.** Każdy ma własną pamięć.\n- **Po włączeniu pamięci zapytań przybyło.** Zapamiętana lista trzyma numery, a elementy nie mają `@Cacheable`.\n- **Trafień prawie nie ma.** Dane zmieniają się za często albo zapytania mają ciągle inne parametry.\n- **Wyjątek przy zmianie słownika.** Ustawiono `READ_ONLY`. Użyj `READ_WRITE`.\n- **Po jednym natywnym `update` wszystko zwalnia.** Hibernate wyczyścił całą pamięć. Dodaj `addSynchronizedEntityClass`.\n- **`@Cacheable` nad metodą Springa nie działa na encje.** To inna adnotacja. Sprawdź import.' },
];
