// 12/13 @ManyToMany: pogłębienie po etapie J1
module.exports = {
  teoria: {
    1: { t: 'Student chodzi na wiele kursów, a na kurs chodzi wielu studentów. Żadna strona nie zmieści tego w jednej kolumnie. Zobacz, jak pomaga trzecia tabela i kiedy lepiej zrobić z niej własną encję.\n\nPo tej lekcji będziesz umieć:\n\n- dodać i usunąć połączenie bez kasowania cudzych danych,\n- znaleźć osoby, które mają kilka wybranych kursów naraz,\n- wyjaśnić, dlaczego `Set` jest tu lepszy niż `List`,\n- zamienić parę w encję, gdy pojawi się data, ocena albo cena.' },
    2: { t: 'Baza nie ma kolumny „lista kursów”. Używa **tabeli łączącej**: jeden wiersz to jedna para student–kurs. Trzy osoby na tych samych dwóch kursach to sześć wierszy.\n\nHibernate tworzy ją i sam dodaje oraz usuwa wiersze, gdy zmieniasz zbiór `student.courses`. Nie piszesz dla niej żadnej klasy. Ma tylko dwie kolumny, więc nie zmieści nic poza samym faktem połączenia.' },
    3: { t: 'Na kartce zapisujesz pary: „Ala – Java”, „Ala – SQL”, „Olek – Java”.\n\nSkreślasz jedną linię i Ala nie chodzi już na SQL. Ala nadal istnieje i kurs też. Tabela łącząca to właśnie taka kartka.\n\nGdy obok nazwisk zaczynasz dopisywać datę i ocenę, kartka zmienia się w dziennik. W kodzie to moment na osobną encję.' },
    4: { t: 'W `student` i `course` nie ma żadnego klucza obcego. Oba są w środku. Razem tworzą klucz główny, więc ta sama para nie zapisze się dwa razy:' },
    5: { t: 'Wybierz jedną stronę na właściciela. Najlepiej tę, od której zmieniasz połączenia: student wybiera kursy, wpis dostaje tagi. Druga strona dostaje `mappedBy`. Nazwy tabeli i kolumn możesz podać w `@JoinTable`:' },
    6: { t: 'Metody pilnują obu zbiorów. Do bazy trafia zmiana po stronie właściciela, czyli `courses`. Druga linia dba o obiekty w pamięci, żeby kurs w tej samej sesji też wiedział o studencie:' },
    7: { t: '`where title = \'Java\' and title = \'SQL\'` niczego nie znajdzie, bo jeden wiersz ma jeden tytuł. Wybierz oba i **policz** trafienia.\n\nPodobna pułapka czeka przy pytaniu „kto **nie** chodzi na Javę?”. Warunek `title <> \'Java\'` znajdzie też Alę, bo oprócz Javy ma SQL. Tu potrzebne jest `not exists`:' },
    8: { t: '- `Set`: usunięcie jednego kursu to jeden `DELETE`.\n- `List`: Hibernate kasuje **wszystkie** pary studenta i wstawia pozostałe od nowa. Pozwala też dodać tę samą parę dwa razy.\n\n`Set` szuka powtórek przez `equals` i `hashCode`, więc oprzyj je na prostym, stałym kluczu, np. kodzie kursu.\n\nBez `mappedBy` po żadnej stronie powstaną **dwie** tabele łączące, które mogą sobie przeczyć.' },
    9: { t: 'Wpisy i tagi, użytkownicy i role, filmy i gatunki.\n\nW prawdziwych projektach para prawie zawsze dorasta: ktoś chce wiedzieć, **kiedy** student się zapisał, kto nadał rolę albo jaka jest ocena. Wtedy tabela łącząca staje się encją.\n\nNie dziel relacji na kolumny `author1_id`, `author2_id`, `author3_id`. Szukanie książek autora wymaga wtedy trzech warunków, a czwarty autor już się nie zmieści.' },
    10: { t: '- Zmiana tylko `course.students` (strona `mappedBy`) nic nie zapisze.\n- `session.remove(course)` przy zapisanych studentach zgłosi błąd klucza obcego. Najpierw usuń pary. Usunięcie **studenta** działa, bo jest właścicielem.\n- `CascadeType.REMOVE` lub `ALL`: usunięcie studenta próbuje skasować także **kursy**.\n- Podmiana zbioru, `student.courses = new HashSet<>(nowe)`, kasuje wszystkie pary i wstawia je od nowa. Lepsze jest `retainAll`, a potem `addAll`.\n- Oba zbiory są leniwe. Pętla po studentach to znowu N+1.' },
    11: { t: 'Ala ma dwa kursy, więc potrzebuje dwóch ocen. Jedno pole nie wystarczy, bo ocena nie należy ani do studenta, ani do kursu, tylko do **pary**.\n\nKolumna dopisana ręcznie do tabeli łączącej też nie pomoże. Hibernate zna w niej tylko dwa klucze, więc oceny nie odczyta ani nie zapisze:' },
    12: { t: 'Dwa razy `@ManyToOne` i własne pola. `UNIQUE` pilnuje, żeby para się nie powtórzyła. Jeśli kurs można powtórzyć za rok, dołóż do niej semestr. Zamiast dodawać do zbioru, zapisujesz teraz nowy obiekt przez `persist`.\n\nPamiętaj też o usuwaniu. Pary z `@ManyToMany` znikały razem ze studentem same, a zapisy na kurs już nie. Klucz obcy zatrzyma usunięcie studenta, dopóki nie zdecydujesz, co zrobić z jego ocenami:' },
    13: { t: '- Sam fakt połączenia, małe zbiory: `@ManyToMany`.\n- Data, ocena, kwota, kolejność, historia: osobna encja.\n- Bardzo duże zbiory: osobna encja i zapytania ze stronami.\n\nNie masz pewności? Osobna encja jest bezpieczniejsza. Zmiana później wymaga poprawiania wielu miejsc w kodzie i przepisania par w migracji.\n\nNazwij ją od zdarzenia, a nie od tabel: `Enrollment`, `Membership`, `Reservation`.' },
    14: { t: '- Relację wiele do wielu trzyma trzecia tabela, a jeden wiersz to jedna para.\n- Pary zapisuje i usuwa strona właściciela.\n- Używaj `Set` i nie dawaj kaskady usuwania.\n- Gdy para ma własne dane, zrób z niej encję z dwoma `@ManyToOne`.' },
  },
  o: {
    1: { A: 'W kolumnie z numerami kursów w student', C: 'W kluczu obcym w tabeli course', D: 'W kluczach obcych po obu stronach' },
    3: { B: 'Ty, przez persist encji pary', C: 'Baza, przez ON DELETE CASCADE', D: 'Hibernate, gdy zmieniasz stronę mappedBy' },
    8: { D: 'Kurs SQL i wszystkie jego pary' },
    10: { B: 'Znikną też zapisani studenci', C: 'Kurs zniknie, a pary dostaną NULL' },
    11: { B: 'Wywołać remove, a potem flush', C: 'Wyczyścić course.students i wywołać remove', D: 'Ustawić course.students na null' },
    12: { A: 'Nic, ALL dotyczy tylko par', B: 'Zostawić pary bez studenta', D: 'Zgłosić błąd przy starcie' },
    13: { C: 'REMOVE i DETACH', D: 'Tylko ALL' },
    14: { A: 'List nie działa z @ManyToMany', B: 'Set pamięta kolejność dodawania', C: 'Set jest wczytywany od razu z encją' },
    16: { A: 'Jedna tabela łącząca', B: 'Błąd przy starcie', D: 'Jedna tabela z czterema kolumnami' },
    17: { A: 'Rodzaj złączenia: join albo left join', C: 'Która strona ma mappedBy', D: 'Które dodatkowe pola ma para' },
    18: { A: 'Tabelę łączącą', B: 'Kolumnę w tabeli łączącej', C: 'Tabelę course' },
    25: { C: 'Zależy od typu: Set czy List', D: 'Tylko przez join fetch' },
    26: { A: 'W encji Student, jako pole joined', B: 'W encji Course, jako mapę', C: 'W @JoinTable, jako trzecią kolumnę' },
    27: { B: 'Dwa @ManyToMany i własne pola', C: 'Dwa @OneToOne i wspólny numer', D: 'Dwa pola int z numerami, bez relacji' },
    28: { A: 'Własne id zapisu', B: 'Set<Enrollment> w studencie', D: 'Sprawdzenie przez find przed zapisem' },
    31: { B: 'Tak, jako trzecią kolumnę w @JoinTable', C: 'Tak, jeśli zbiór jest typu Map', D: 'Tak, po dodaniu pola grade w Student' },
    32: { A: 'Nigdy, zawsze potrzebna jest encja', B: 'Gdy tag ma kolejność we wpisie' },
    33: { A: '@ManyToMany z Set<Product>', C: '@ManyToMany z List<Product>', D: '@OneToMany z zamówienia do produktów' },
    34: { A: 'Kurs ma leniwy zbiór, a student nie', B: 'Kurs nie ma kaskady, a student ma', C: 'Tabela łącząca ma klucz tylko do kursu' },
    35: { B: 'Tag, bo jest go mniej w bazie', C: 'Obie, żeby każda mogła zapisać parę', D: 'Bez znaczenia, zapis działa z obu stron' },
    36: { A: 'Para nie zapisałaby się w bazie', B: 'Usunięcie studenta zgłosiłoby błąd', D: 'Hibernate zapisałby parę dwa razy' },
    37: { A: 'Nic, tak jest najdokładniej', C: 'Dwa kursy o tym samym tytule', D: 'Błąd przy tworzeniu tabeli' },
    38: { A: 'Hibernate zapisuje je w tabeli łączącej', B: 'Bez nich nie powstanie klucz główny', C: 'Od nich zależy kolejność wierszy' },
    39: { B: 'Encja Student z kursami', C: 'Encja Course ze studentami', D: 'Encja Student po zamknięciu sesji' },
    40: { A: 'Nic, Hibernate wyśle COUNT', B: 'Zwróci liczbę par, a nie osób', D: 'Zgłosi wyjątek o zbyt dużym zbiorze' },
    41: { A: 'Zostaje taka sama', C: 'Dodaje się: tyle wierszy, ile elementów', D: 'Zależy od liczby tabel' },
    42: { A: 'HashSet i dodawanie po kolei', B: '@OrderBy("id") na zbiorze', C: 'List bez dodatkowych adnotacji' },
    43: { B: 'Tak, relacja działa w obie strony', C: 'Tak, po odczycie w nowej sesji', D: 'Tak, jeśli zbiór ma mappedBy' },
    44: { B: 'Tak, inaczej Olek nie zobaczy Ali', D: 'Tak, tabela łącząca tego wymaga' },
    45: { A: 'Zapisze obie, bo sesje są różne', C: 'Cofnie obie transakcje', D: 'Połączy je w jedną bez błędu' },
    46: { A: 'Dodać drugi tag o tej samej nazwie', B: 'Zgłosić błąd użytkownikowi', C: 'Usunąć stary tag i dodać nowy' },
    47: { B: 'Bo sesja nie widzi własnych zapisów', C: 'Bo Set nie działa bez UNIQUE', D: 'Bo zapytanie po nazwie zawsze pomija nowe tagi' },
    48: { A: 'Znikną razem z wpisem', B: 'Znikną, jeśli nikt inny ich nie używa', D: 'Zostaną razem z parami' },
    49: { A: 'join t.posts p where p is null', C: 'having count(t) = 0', D: 'where t.posts = 0' },
    50: { A: 'Po samym kursie', B: 'Po kursie i studencie naraz', C: 'Żadne, klucz główny wystarcza zawsze' },
    51: { B: 'Hibernate przeniesie je przy starcie', C: 'Zostaną w tej samej tabeli bez zmian', D: 'Trzeba zapisać studentów ponownie' },
    52: { A: 'Dzisiejszą datę', B: 'Datę rozpoczęcia kursu', D: 'Datę dodania studenta do bazy' },
    53: { A: 'Zawsze, @EmbeddedId jest wycofane', C: 'Gdy para nigdy się nie zmienia', D: 'Gdy chcesz pominąć UNIQUE' },
    54: { A: 'Nic, UNIQUE dopuszcza różne lata', B: 'Trzeba usunąć stary zapis', C: 'Potrzebny jest drugi wiersz w student' },
    55: { B: 'Zapisy znikną, jak przy @ManyToMany', C: 'Zapisy zostaną z pustym studentem', D: 'Usuną się też jego kursy' },
    56: { A: 'Dodam CascadeType.REMOVE do zapisów', B: 'Usunę klucz obcy do studenta', D: 'Przepiszę oceny na sztuczne konto z tym samym nazwiskiem' },
    57: { A: 'join i count(*)', C: 'left join i count(*)', D: 'join i count(s)' },
    58: { C: 'Kurs zniknie z wyniku' },
    59: { B: 'Pobrać użytkownika i sprawdzić roles.contains', C: 'Pobrać wszystkie role i szukać w pętli', D: 'Pobrać rolę ADMIN i jej użytkowników' },
    60: { A: 'Czy kurs istnieje w bazie', B: 'Czy student ma choć jeden kurs', D: 'Czy kurs ma choć jednego studenta' },
    61: { C: "left join s.courses c where c.title <> 'Java'", D: "join s.courses c where not c.title = 'Java'" },
    63: { C: 'Zgłosi wyjątek o podmienionym zbiorze', D: 'Doda nowe, a stare zostawi' },
    64: { A: 'Zapis bez wczytywania zbioru', B: 'Jedno polecenie zamiast kilku', D: 'Kolejność z formularza' },
    65: { A: 'find w pętli dla każdego numeru', C: 'new Course(id) i dodanie do zbioru', D: 'merge listy numerów' },
    66: { A: 'Nic, zapisać na dwa znalezione', B: 'Utworzyć brakujący kurs', C: 'Ponowić zapytanie' },
    67: { B: '@JoinTable(name = "movie_role")', C: '@JoinColumn(name = "movie_role")', D: 'Zmienić nazwę klasy i wszystkie zapytania' },
    68: { A: 'Nie, dopisze parę bez wczytywania', B: 'Tylko gdy kurs jest nowy', D: 'Tak, ale tylko przy List' },
    69: { A: 'add na zbiorach i jeden commit', C: 'Osobna transakcja na każdą parę', D: 'StatelessSession z EAGER' },
    70: { A: 'Osoba ma jeden paszport, a paszport jedną osobę', C: 'Zamówienie ma wiele pozycji, a pozycja jedno zamówienie' },
    71: { B: 'Tylko nazwa pola na authors', C: '@ManyToOne na @OneToOne', D: 'Dochodzi kolumna author2_id' },
    72: { A: 'Kolumny mogą być puste', B: 'Brakuje trzech indeksów', D: 'Baza nie pozwala na trzy klucze do jednej tabeli' },
    73: { A: 'Nic, List zapamięta kolejność', C: '@OrderBy("name")', D: 'Numer autora większy dla dalszych miejsc' },
    74: { A: 'Zostanie tylko drugi', B: 'Obie transakcje się cofną', C: 'Druga dostanie wyjątek o powtórce' },
    75: { B: 'Niczego, wynik będzie taki sam', C: 'Para zapisze się dwa razy pod innym numerem', D: 'Hibernate zgłosi błąd przy starcie' },
    76: { A: 'Wczytać użytkowników i czyścić zbiory', B: 'session.remove(admin)', D: 'delete from User w HQL' },
    77: { A: 'Wypisze oba raz', C: 'Wypisze same numery', D: 'LazyInitializationException przy każdym wywołaniu' },
    78: { A: 'sum(a.pay) po aktorach', B: 'count(r) razy stawka', C: 'avg(r.pay) grupowane po aktorze' },
    80: { A: 'Przez student.courses', B: 'Tylko natywnym SQL', D: 'Przez mappedBy w Course' },
    81: { A: 'left join fetch e.grade', C: 'EAGER przy obu relacjach', D: '@BatchSize na klasie Enrollment i drugą sesję' },
    82: { A: 'Nie, limit zadziała w pamięci', B: 'Tak, ale tylko bez order by', C: 'Nie, jeśli relacja jest LAZY' },
    83: { B: 'Sprawdzenie w formularzu', C: 'count przed zapisem, bez blokady', D: 'Zbiór o stałym rozmiarze' },
    84: { A: 'Nie, Hibernate usunie tę kolumnę', B: 'Tak, i pojawi się w zbiorze', D: 'Nie, zapis pary zgłosi błąd' },
    85: { A: 'Tablicą numerów w kolumnie', C: 'Kluczami obcymi w obu tabelach', D: 'Powtórzonymi wierszami jednej z tabel' },
    86: { A: 'Gdy obie strony mają zbiory', B: 'Gdy chcę użyć Set', C: 'Gdy potrzebna jest strona mappedBy' },
    87: { B: 'Bo List wymaga @OrderColumn', C: 'Bo Set jest posortowany', D: 'Bo List jest zawsze EAGER' },
    88: { A: 'Bo ALL nie zawiera PERSIST', B: 'Bo kaskada spowalnia odczyt', D: 'Bo kaskada działa tylko od strony mappedBy' },
    89: { A: 'Dobrze, kaskada zapisze parę', C: 'Dodaj session.merge(course)', D: 'Zamień Set na List' },
    90: { A: 'Role nie zapiszą się bez kaskady', B: 'Brak strony mappedBy', C: 'Wyjątek po zamknięciu sesji' },
    91: { B: 'sprawdzić zbiór w tej samej sesji', C: 'sprawdzić, że nie było wyjątku', D: 'porównać rozmiary obu zbiorów w pamięci' },
    92: { A: 'StudentCourse', B: 'StudentCourseTable', D: 'CourseStudentRelation' },
    93: { A: 'Wysyła mniej zapytań', C: 'Nie potrzebuje kluczy obcych', D: 'Zapisuje się bez transakcji' },
    94: { A: 'Brak ochrony przed powtórką', B: 'Dodatkowa, czwarta tabela', C: 'Utrata kluczy obcych' },
    95: { B: 'Kursy usunięto przez session.remove', C: 'Zbiór był typu List', D: 'Transakcja nie miała commit' },
    96: { D: 'Po jednym na każdy kurs studenta' },
    97: { A: 'from Student s where s.id = :id', C: 'from Student s join s.courses where s.id = :id', D: 'select s.courses from Student s' },
    98: { C: '@JoinTable(mappedBy = "courses")' },
    100: { A: 'Każdą relację z listą zapisuj jako @ManyToMany', B: 'Kaskada ALL sama porządkuje pary', D: 'Tabela łącząca jest potrzebna dopiero przy dużych zbiorach' },
  },
  w: {
    1: 'Jeden wiersz tabeli łączącej to jedna para student–kurs. W jednej kolumnie zmieści się jeden numer, a tu po obu stronach jest „wiele”. Lista numerów w tekście nie dałaby się sprawdzić kluczem obcym.',
    2: 'Każda para to osobny wiersz: 3 osoby razy 2 kursy. Częsta pomyłka to dodawanie, czyli 5. Tabela łącząca rośnie więc szybciej niż obie główne tabele i to ona potrzebuje dobrych indeksów.',
    3: 'Dodajesz kurs do student.courses, a przy commit pojawia się INSERT. Pary nie zapisujesz osobno, bo nie ma dla niej klasy. Zmiana po stronie mappedBy nie wystarczy: Hibernate jej nie zapisuje.',
    4: 'Zbiór powstał z dwóch wierszy tabeli łączącej, w których jest numer Ali. Sesja jest otwarta, więc Hibernate doczytał je przy size(). Kolumny courses w tabeli student nie ma.',
    5: 'To zbiór (Set), a kurs już w nim jest, więc add niczego nie zmienia i Hibernate nie ma czego zapisywać. Przy List powstałaby próba zapisania powtórki.',
    6: 'Hibernate nie zapisuje zmian po tej stronie, bo właścicielem jest student.courses. Błędu nie ma, dlatego łatwo to przeoczyć. Dodaj kurs do zbioru studenta albo użyj metody join.',
    7: 'Zmieniono zbiór właściciela, więc przy commit powstał nowy wiersz i jest ich cztery. Porównaj z poprzednim pytaniem: ta sama para, tylko dodana od drugiej strony, nie zapisała się wcale.',
    8: 'Student i kurs zostają, a kasowany jest tylko wiersz tabeli łączącej. To jak skreślenie jednej linii na liście obecności. Inni nadal chodzą na SQL.',
    9: 'Student jest właścicielem, więc Hibernate usunął najpierw jego pary, a potem jego samego. Kursy zostały, bo należą do wszystkich. Z kaskadą REMOVE próbowałby skasować także je.',
    10: 'Kurs to strona mappedBy, więc Hibernate nie sprząta par, a klucz obcy nie pozwala na pary do nieistniejącego kursu. Najpierw wypisz studentów, potem usuń kurs.',
    11: 'Pary usuwa się od strony właściciela, czyli z courses każdego studenta. Samo course.students.clear() nic nie zapisze. Przy wielu studentach szybciej usunie pary jedno polecenie SQL DELETE.',
    12: 'ALL zawiera REMOVE, więc usuwanie idzie dalej, do kursów. Kurs, na który nikt inny nie chodzi, zniknie. Przy wspólnym kursie dostaniesz błąd klucza obcego. Pary znikają i tak, bez kaskady.',
    13: 'Zapisanie nowego tagu razem z wpisem jest wygodne i niczego nie niszczy. Usuwanie wspólnych tagów już tak, bo używają ich inne wpisy. Dlatego kaskady wymieniaj po nazwie, zamiast pisać ALL.',
    14: 'Przy List Hibernate kasuje wszystkie pary i wstawia pozostałe od nowa, bo nie wie, który z ewentualnych powtórzonych wierszy usunąć. W zbiorze para jest jedna, więc wystarczy jeden DELETE.',
    15: 'Hibernate kasuje wszystkie pary studenta jednym poleceniem i wstawia 49 pozostałych. Z Set byłby to jeden DELETE z numerem studenta i kursu. W teście z dwoma kursami tego nie zauważysz.',
    16: 'Hibernate widzi dwie osobne relacje, więc pary mogą sobie przeczyć: Ala jest na liście kursu, a kursu nie ma u Ali. Błędu przy starcie nie będzie. mappedBy łączy obie strony w jedną relację.',
    17: 'joinColumns to klucz właściciela, a inverseJoinColumns to klucz drugiej strony. Bez tej adnotacji nazwy wymyśli Hibernate. Dodatkowych pól pary tu nie opiszesz, do tego potrzebna jest encja.',
    18: 'Jak zawsze w mappedBy: nazwa pola Javy po stronie właściciela. Tabela łącząca nazywa się inaczej i Hibernate zna ją z drugiej strony. Literówka zatrzyma program przy starcie.',
    19: 'W HQL piszesz join s.courses, a tabelę łączącą dopisuje Hibernate. Na Javę chodzą Ala i Olek, w kolejności z order by. W SQL potrzebne byłyby dwa złączenia.',
    20: 'Warunek sprawdza jeden wiersz naraz, a jeden wiersz nie może mieć dwóch tytułów. Wynik jest więc zawsze pusty, choć Ala chodzi na oba kursy. Użyj in oraz having count(c) = 2.',
    21: 'Tylko Ala ma dwa trafienia: Java i SQL. Olek ma jedno, więc odpada w having. Liczba po znaku równości musi się zgadzać z liczbą szukanych kursów, pamiętaj o tym przy zmianie listy.',
    22: 'Ala pasuje do dwóch kursów, więc złączenie daje dwa wiersze, a select wypisuje imię z każdego. distinct usunie powtórkę. Hibernate robi to sam tylko wtedy, gdy pobierasz całe encje.',
    23: 'is empty wybiera osoby bez żadnej pary, a taka jest tylko Ela. Zwykłe join nigdy by jej nie pokazało. Baza sprawdza to podzapytaniem, więc zbiory nie są wczytywane.',
    24: 'Jedno po studentów i jedno po kursy każdego z nich, także Eli, która nie ma żadnych: 1 + 3. Pomoże left join fetch s.courses. Przy 1000 studentów różnica to 1001 zapytań wobec jednego.',
    25: 'Domyślnie leniwe są relacje do wielu, a od razu wczytują się relacje do jednego. Typ Set czy List nie ma znaczenia. Dlatego po zamknięciu sesji nietknięty zbiór zgłosi wyjątek.',
    26: 'Data dotyczy konkretnej pary, a nie samego studenta czy kursu, więc potrzebna jest encja, np. Enrollment. @JoinTable zna tylko klucze. Pole w studencie zmieści jedną datę, a kursów jest wiele.',
    27: 'Do każdej strony prowadzi zwykły klucz obcy, a obok leżą data, ocena czy cena. Same numery zamiast relacji też by się zapisały, ale stracisz wygodne przechodzenie do studenta i kursu.',
    28: 'Własne id jest inne w każdym wierszu, więc samo przepuści powtórkę, a dwa programy mogą jednocześnie nic nie znaleźć przez find. Przy zwykłym @ManyToMany z Set tę rolę pełni wspólny klucz główny.',
    29: 'Baza pilnuje, by aktor miał w filmie jedną rolę, i odrzuca drugi wiersz z tą samą parą. Niczego nie podmienia: zmianę roli zrobisz przez odczyt i zmianę pola. Transakcja się cofa.',
    30: 'Nazwa postaci należy do pary aktor–film, czyli do encji Role. Ala gra w dwóch filmach, więc sam aktor nie wystarczy do odpowiedzi. Dlatego warunek ma dwie części.',
    31: 'Hibernate zna z tej tabeli tylko dwie kolumny kluczy. Ocena w Student byłaby jedna dla wszystkich kursów. Potrzebna jest encja, która opisuje tę tabelę i ma własne pola.',
    32: 'Brak danych o parze to dobry powód, by zostać przy prostszym zapisie: jeden zbiór i żadnej dodatkowej klasy. Gdy pojawi się kolejność, data lub autor zmiany, przejdź na encję.',
    33: 'Zamówienie musi wiedzieć, ile sztuk i po jakiej cenie, a to dane pary zamówienie–produkt. Set nie pozwoliłby nawet na dwie sztuki tego samego. Ilość i cena to klasyczny znak osobnej encji.',
    34: 'Hibernate sprząta pary tylko po stronie właściciela. Kaskada ani leniwość nie mają z tym związku. Klucze obce prowadzą do obu tabel, więc kursu z parami nie da się usunąć.',
    35: 'Wygodnie, gdy zmiany i usuwanie idą od strony właściciela: edytujesz wpis i jego tagi, a po usunięciu wpisu pary znikają same. Od strony mappedBy zmiana by się nie zapisała.',
    36: 'Do bazy trafi pierwsza linia i to wystarczy do zapisu. Druga pilnuje obiektów w bieżącej sesji, więc course.students od razu pokaże nową osobę. Bez niej wynik zależałby od chwili wczytania.',
    37: 'Kurs porównuje studentów, student swoje kursy i tak bez końca, a leniwe zbiory po drodze wczytują się z bazy. Użyj prostego klucza, np. kodu kursu, i nigdy relacji.',
    38: 'W jednej sesji ten sam wiersz to ten sam obiekt, więc wszystko działa samo. Problem zaczyna się przy obiektach z różnych sesji: bez equals zbiór uzna je za dwa różne kursy.',
    39: 'Encje wskazują na siebie nawzajem, więc JSON mógłby się zapętlić, a po zamknięciu sesji trafić na niewczytany zbiór. Rekord ma tylko to, co wybierzesz, i nie zdradzi zbędnych danych.',
    40: 'size() na zbiorze w Javie wczytuje go w całości, tylko po to, by policzyć. Zapytaj: select count(s) from Student s join s.courses c where c.id = :id. Baza zwróci jedną liczbę.',
    41: '10 kursów i 20 ocen dadzą 200 wierszy na studenta, bo baza łączy każdy kurs z każdą oceną. Pobierz zbiory osobno: to 30 wierszy w dwóch zapytaniach.',
    42: 'Tabela łącząca dostanie dodatkową kolumnę z numerem miejsca. Bez niej baza może zwrócić wiersze w dowolnej kolejności, a HashSet jej nie pamięta. Kolejność dodawania nigdzie się nie zapisuje.',
    43: 'W tabeli jest tylko para Ala → Olek, a Hibernate nie wie, że znajomość działa w obie strony. Metoda befriend powinna dodać obie pary. Druga możliwość: jeden wiersz i zapytanie w obie strony.',
    44: 'To, czy relacja jest wzajemna, zależy od znaczenia, a nie od bazy. Olek nie musi obserwować Ali. Listę obserwujących i tak zobaczy: wystarczy zapytać po drugiej kolumnie.',
    45: 'Oba programy widziały zbiór bez tej pary, więc oba wysłały INSERT, a para jest kluczem głównym. Druga transakcja dostaje wyjątek. Potraktuj go jako „już zapisany”, a nie jako awarię.',
    46: 'Szukaj po nazwie i dopiero przy braku twórz nowy. Dwa tagi o tej samej nazwie podzieliłyby wpisy na dwie grupy. Dodaj też UNIQUE na nazwie i ujednolić wielkość liter.',
    47: 'Obie nie znajdą tagu i obie spróbują go utworzyć, bo nie widzą swoich niezatwierdzonych zapisów. Baza przepuści jeden. Po wyjątku wystarczy poszukać jeszcze raz.',
    48: 'Tagi należą do wielu wpisów, więc nie powinny znikać, nawet gdy akurat nikt ich nie używa. Wpis jest właścicielem, dlatego Hibernate sam usuwa pary. Nieużywane tagi sprzątniesz osobnym zapytaniem.',
    49: 'Potrzebna jest strona mappedBy w Tag albo podzapytanie z not exists. Zwykłe join pokazuje tylko tagi, które mają choć jeden wpis, więc warunek na null nigdy tam nie zadziała.',
    50: 'Indeks na dwóch kolumnach pomaga głównie przy szukaniu od pierwszej z nich, tak jak książka telefoniczna ułożona nazwiskami. Pytanie „na co chodzi Ala?” potrzebuje indeksu na students_id.',
    51: 'INSERT INTO enrollment … SELECT z tabeli łączącej, a potem sprawdź liczbę wierszy w obu. Hibernate może utworzyć nową tabelę, ale danych nie przeniesie. Starą usuń dopiero po sprawdzeniu.',
    52: 'Zmyślona data trafiłaby do raportów jako fakt i nikt by jej już nie odróżnił. NULL uczciwie mówi „nie wiadomo”. Dla nowych zapisów wymagaj daty w konstruktorze encji.',
    53: 'Jeden numer łatwiej podać w adresie i w kluczu obcym, np. gdy płatność dotyczy konkretnego zapisu. Dodaj wtedy UNIQUE na parze, bo samo id powtórki nie zatrzyma.',
    54: 'Do klucza dołóż semestr: UNIQUE (student_id, course_id, term). Usunięcie starego zapisu skasowałoby ocenę z poprzedniego roku. Zwykłe @ManyToMany w ogóle nie zapisze powtórki kursu.',
    55: 'To zwykła relacja @ManyToOne, więc Hibernate nie sprząta zapisów, tak jak robił to z parami. Zdecyduj sam: usunąć je wcześniej, dać kaskadę z listy w studencie czy zachować.',
    56: 'Encja łącząca może żyć dłużej, a średnia kursu nadal się zgadza. Kaskada skasowałaby oceny. Wiersz studenta zostaje, tylko bez imienia i adresu, więc klucz obcy jest cały.',
    57: 'left join zostawia pusty kurs, a count(s) pomija puste miejsca, więc dostanie on zero. count(*) policzyłoby sam wiersz i pokazało jeden. Zwykłe join takiego kursu w ogóle nie wypisze.',
    58: 'Pusty kurs daje jeden wiersz bez studenta, a count(*) liczy wiersze, nie patrząc, co w nich jest. Raport pokazałby więc jedną osobę tam, gdzie nie ma nikogo. Użyj count(s).',
    59: 'Baza zwróci jedną liczbę zamiast całych encji i zbiorów. Przy sprawdzaniu uprawnień dzieje się to przy każdym żądaniu, więc różnica szybko rośnie. Wystarczy select count z dwoma warunkami.',
    60: 'Hibernate zamieni to na podzapytanie do tabeli łączącej, więc zbiór nie jest wczytywany do Javy. Odwrotność to not member of. Parametrem jest cała encja kursu, a nie jego tytuł.',
    61: 'Pierwszy warunek znajdzie też Alę, bo oprócz Javy ma SQL. Pytanie „nie ma żadnego” wymaga sprawdzenia całego zbioru, a nie pojedynczego wiersza. left join gubi Elę przez porównanie z NULL.',
    62: 'Warunek dotyczy kursów, a nie osób. Ela wypadła przez join, a Ala ma kurs inny niż Java, więc trafiła do wyniku. Szukając osób bez Javy, dostałbyś dokładnie złą osobę.',
    63: 'Nowy obiekt zbioru to dla Hibernate zupełnie inna kolekcja, więc kasuje starą i zapisuje całość. Przy 500 uprawnieniach to 501 poleceń. Lepiej użyć retainAll i addAll na istniejącym zbiorze.',
    64: 'Zostają pary, które się nie zmieniły, a Hibernate wysyła tylko różnice. Kod jest prosty, bo nie porównujesz sam. Potrzebne są do tego poprawne equals i hashCode w kursie.',
    65: 'Jedno zapytanie zamiast jednego na numer. new Course(id) byłby dla Hibernate nieznanym obiektem. Sprawdź, czy liczba znalezionych kursów zgadza się z liczbą numerów.',
    66: 'Ciche pominięcie zaskoczy użytkownika: wybrał trzy kursy, a dostał dwa. Kurs mógł zostać usunięty przed chwilą. Porównaj liczby i pokaż, którego numeru brakuje.',
    67: 'Nazwa klasy może zostać bez zmian, więc HQL też się nie zmieni, a inna będzie tylko nazwa tabeli w bazie. @JoinTable dotyczy tabel łączących, a @JoinColumn kolumn.',
    68: 'Żeby wiedzieć, czy kurs już jest, trzeba znać zawartość zbioru. Przy List jest odwrotnie. Dla dużych zbiorów lepsza jest encja łącząca: zwykły persist i sam INSERT.',
    69: 'Zbiory wczytywałyby dane, których import nie potrzebuje, a osobne transakcje czekałyby na dysk 100 000 razy. COPY to polecenie PostgreSQL do szybkiego wczytywania wielu wierszy.',
    70: '„Wiele” musi się pojawić po obu stronach. Zapytaj w dwie strony: ile gatunków ma film i ile filmów ma gatunek? Jeśli z którejś strony odpowiedź to „jeden”, wystarczy klucz obcy.',
    71: 'Powstaje tabela łącząca, a obecne wartości author_id trzeba do niej przepisać. Kolumna author2_id szybko prowadzi do author3_id i trudnych zapytań. Encja przyda się, gdy ważna jest kolejność.',
    72: 'Każde zapytanie, licznik i raport musi pamiętać o wszystkich kolumnach, a czwarty autor wymaga przebudowy. Tabela łącząca nie ma tego limitu i wystarczy jeden warunek.',
    73: 'Para ma własną daną, więc pasuje encja BookAuthor z polem position. Kolejność nie wynika z numeru autora ani nazwiska: ustala ją wydawca. Samo List jej w bazie nie zapisze.',
    74: 'To dwa różne wiersze w tabeli łączącej, a przy Set nic nie jest przepisywane. Każda transakcja dodaje tylko swoją parę. Wyjątek byłby dopiero przy tej samej parze.',
    75: 'Hibernate kasuje wszystkie pary i wstawia te, które zna, więc kurs z pierwszej sesji może zniknąć. Błędu nie będzie. To kolejny powód, by wybrać Set.',
    76: 'To natywny SQL: jedno polecenie zamiast wczytywania tysięcy osób. Encje wczytane wcześniej do sesji o nim nie wiedzą, więc wykonaj je na początku transakcji. Sama rola zostaje.',
    77: 'Student wypisuje kursy, kurs studentów i tak w kółko, aż skończy się stos. Pomiń relacje w toString. Tak samo zachowa się @Data z Lomboka na obu klasach.',
    78: 'Encja łącząca zachowuje się jak każda inna, więc liczenie jest proste: suma pola i group by. Stawka nie należy do aktora, bo w każdym filmie może być inna.',
    79: 'Warunek wybrał dwie role Ali, a baza je dodała: 5000 + 4000. group by nie jest potrzebne, bo wynik to jedna liczba dla wszystkich wybranych wierszy. Dwa miejsca po przecinku pochodzą z kolumny.',
    80: 'Relacja wiele do wielu zamieniła się w dwie relacje jeden do wielu, więc droga jest o krok dłuższa. Po drodze masz za to ocenę i datę. W zapytaniu pobierz kursy przez join fetch.',
    81: 'To relacje do jednego, więc wiersze się nie mnożą i można dodać limit. EAGER wczytywałby je zawsze, także tam, gdzie są zbędne, i nadal osobnymi zapytaniami przy HQL.',
    82: 'Problem z limitem dotyczy zbiorów, bo tam jedna encja ma wiele wierszy. Przy relacji do jednego dziesięć wierszy to dziesięć zapisów, więc baza może ciąć sama.',
    83: 'Bez blokady dwie osoby mogą naraz policzyć 29 z 30 i zająć ostatnie miejsce obie. Formularz pokazuje stan sprzed chwili. Zablokowany wiersz kursu ustawia chętnych w kolejce.',
    84: 'Baza sama wpisze datę przy każdej nowej parze, a Hibernate zapisuje tylko swoje dwie kolumny. Dobre do kontroli z poziomu SQL. Gdy data jest potrzebna w programie, zrób encję.',
    85: 'Dodaj przykład: student_course i jeden wiersz na parę. Wspomnij też, że oba klucze razem tworzą zwykle klucz główny, więc para nie może się powtórzyć.',
    86: 'Przykłady: data zapisu, ocena, ilość, cena. Dodaj, że @ManyToMany zna tylko dwa klucze, więc innego miejsca na te dane nie ma, a zmiana później oznacza migrację.',
    87: 'Wspomnij, że List bez @OrderColumn przepisuje całą zawartość przy usunięciu jednego elementu. Set nie jest posortowany i wymaga poprawnego equals: to dobre uzupełnienie odpowiedzi.',
    88: 'Usunięcie studenta nie powinno kasować kursu, na który chodzą inni. Pary i tak znikają bez kaskady. Dodaj, że PERSIST i MERGE są bezpieczne, bo niczego nie usuwają.',
    89: 'Właścicielem jest zbiór student.courses, a zmiana drugiej strony nie trafia do bazy i nie daje błędu. Metoda join ustawia obie strony. Poproś też o test, który czyta w nowej sesji.',
    90: 'EAGER działa przy każdym odczycie, nawet gdy potrzebny jest tylko login, a role ciągną uprawnienia. Role pobierz w zapytaniu przy logowaniu, a gdzie indziej zostaw LAZY.',
    91: 'Tylko tak zobaczysz, czy para trafiła do bazy. Zbiór w tej samej sesji pokazuje, co wpisałeś, a brak wyjątku nic nie znaczy: zmiana po złej stronie też przechodzi w ciszy.',
    92: 'Dobra nazwa opisuje zdarzenie: zapis na kurs. Podobnie Membership czy Reservation. StudentCourse mówi tylko, jakie tabele łączy, a nie po co.',
    93: 'Dodajesz kolumnę i pole, a reszta kodu zostaje. Z @ManyToMany każde nowe pole oznaczałoby zmianę klas, zapytań i przepisanie danych. Szybkość jest w obu wersjach podobna.',
    94: 'Zamiast add piszesz persist nowego obiektu, a do kursu dochodzisz przez zapis. Liczba tabel się nie zmienia. Ochronę przed powtórką musisz tylko dopisać: UNIQUE na parze.',
    95: 'Klucz obcy nie pozwoliłby usunąć używanego kursu, także przez session.remove. Ktoś utworzył tabelę bez niego i usuwał wiersze ręcznie. Dodaj go w migracji po sprzątnięciu danych.',
    96: 'Jedno po studenta i jedno po wszystkie jego kursy, ze złączeniem z tabelą łączącą. Liczba kursów nie ma znaczenia. N+1 zaczyna się dopiero, gdy studentów jest wielu.',
    97: 'left zachowa studenta, który nie ma jeszcze kursów, a fetch wypełni zbiór. Samo join bez fetch tylko filtruje i zbiór dalej jest niewczytany. select s.courses zwróci kursy bez studenta.',
    98: 'mappedBy to pole w klasie Student, a nie tabela ani klasa. @JoinTable takiej części w ogóle nie ma i stoi po stronie właściciela. Wzór: „mapowane przez pole tamtej klasy”.',
    99: 'Pary należą do strony właściciela, więc Hibernate usuwa je przed nim. Pozostałe trzy zdania prowadzą do błędów klucza obcego lub zbędnych poleceń: klucze są dwa, a List przepisuje całość.',
    100: 'Zapytaj o parę: kiedy, ile, za ile? Jeśli odpowiedź jest ważna, zrób encję. Liczba wierszy nie ma tu znaczenia, a ALL przy wspólnych danych jest wręcz niebezpieczne.',
  },
};
module.exports.nowe = [
  { po: 9, h: 'Prześledź to sam: Set i List, jedno usunięcie', t: 'Ala ma cztery kursy. Rezygnuje z jednego. Robimy to dwa razy: raz z polem `Set`, raz z polem `List`. Liczymy polecenia.\n\n1. **`Set`.** Odczyt studentki, odczyt kursów i **jeden** `DELETE`. Razem trzy polecenia.\n2. **`List`.** Dwa odczyty, potem jedno usunięcie **wszystkich** par i trzy `INSERT`. Razem sześć. Przy stu kursach byłoby sto dwa.\n3. **Powtórzona para.** `Set` ją pomija. `List` próbuje zapisać drugi raz.\n4. **Kto ma Javę i SQL?** Warunek z `and` nie znajduje nikogo. Wybór obu i policzenie trafień działa.\n5. **Kto nie ma Javy?** `title <> ...` pokazuje też Alę, bo ma inne kursy. `not exists` podaje dobrą odpowiedź.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;

@Entity
class Course {
    @Id String title;

    Course() { }
    Course(String title) { this.title = title; }
}

@Entity
class Student {
    @Id String name;
    @ManyToMany @JoinTable(name = "in_set") Set<Course> courses = new HashSet<>();
    @ManyToMany @JoinTable(name = "in_list") List<Course> plan = new ArrayList<>();

    Student() { }
    Student(String name, Course... all) { this.name = name; courses.addAll(List.of(all)); plan.addAll(List.of(all)); }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create")
            .setProperty("hibernate.generate_statistics", "true");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}
static long statements(SessionFactory factory, java.util.function.Consumer<org.hibernate.Session> work) {
    factory.getStatistics().clear();
    factory.inTransaction(work);
    return factory.getStatistics().getPrepareStatementCount();
}
static List<String> names(SessionFactory factory, String hql) {
    return factory.fromSession(session -> session.createSelectionQuery(hql, String.class).getResultList());
}

SessionFactory factory = factory(Course.class, Student.class);
factory.inTransaction(session -> {
    Course java = new Course("Java"), sql = new Course("SQL"), git = new Course("Git"), linux = new Course("Linux");
    for (Course course : List.of(java, sql, git, linux)) session.persist(course);
    session.persist(new Student("Ala", java, sql, git, linux));
    session.persist(new Student("Olek", java));
    session.persist(new Student("Ewa", sql));
});

System.out.println("1. Set: " + statements(factory, s -> s.find(Student.class, "Ala").courses.removeIf(c -> c.title.equals("Git"))));
System.out.println("2. List: " + statements(factory, s -> s.find(Student.class, "Ala").plan.removeIf(c -> c.title.equals("Git"))));
factory.inTransaction(session -> session.find(Student.class, "Olek").courses.add(session.find(Course.class, "Java")));
System.out.println("3. Olek nadal ma kursow: " + factory.fromSession(s -> s.find(Student.class, "Olek").courses.size()));

System.out.println("4. and: " + names(factory, "select s.name from Student s join s.courses c where c.title = 'Java' and c.title = 'SQL'"));
System.out.println("   count: " + names(factory, "select s.name from Student s join s.courses c where c.title in ('Java', 'SQL') group by s.name having count(c) = 2"));
System.out.println("5. <>: " + names(factory, "select distinct s.name from Student s join s.courses c where c.title <> 'Java' order by s.name"));
System.out.println("   not exists: " + names(factory, "select s.name from Student s where not exists (select 1 from s.courses c where c.title = 'Java')"));
factory.close();
// Wynik:
// 1. Set: 3
// 2. List: 6
// 3. Olek nadal ma kursow: 1
// 4. and: []
//    count: [Ala]
// 5. <>: [Ala, Ewa]
//    not exists: [Ewa]`,
    grafika: { plik: 'para-czy-encja', svg: ['tabele', { title: 'Zwykła para czy osobna encja?', alt: 'Porównanie ManyToMany i osobnej encji w pięciu sprawach: dodatkowe dane o parze, usuwanie par razem ze studentem, liczba linii kodu, strony wyników i historia.', note: 'Gdy padnie pytanie „kiedy?” albo „ile?”, potrzebujesz encji.', tables: [{ name: 'Student i kurs', cols: ['sprawa', '@ManyToMany', 'encja Enrollment'], rows: [['data, ocena, cena', 'nie zmieści się', 'zwykłe pola'], ['zapis nowej pary', 'courses.add(course)', 'persist(enrollment)'], ['usunięcie studenta', 'pary znikają same', 'najpierw zdecyduj'], ['tysiące par', 'cały zbiór w pamięci', 'strony wyników'], ['historia zmian', 'nie ma', 'da się trzymać']], cell: { '0,1': 'no', '0,2': 'ok', '1,1': 'ok', '1,2': 'ok', '2,1': 'ok', '2,2': 'host', '3,1': 'no', '3,2': 'ok', '4,1': 'no', '4,2': 'ok' } }] }] } },
  { po: 9, h: 'Mały program od początku do końca: dziennik z ocenami', t: 'Zapis na kurs jest osobną encją `Enrollment`. Ma datę i ocenę, a baza pilnuje, żeby para się nie powtórzyła.\n\n1. **Dwa razy `@ManyToOne`** i własne pola. `Student` i `Course` nie wiedzą o sobie nic.\n2. **`UNIQUE` na parze.** Drugi zapis Ali na Javę kończy się wyjątkiem i cała transakcja się cofa.\n3. **Ocena dotyczy pary.** Szukamy zapisu po studencie i kursie, i zmieniamy jedno pole.\n4. **Średnia** liczy się w bazie. `avg` pomija brakujące oceny, więc kurs bez ocen ma `null`, a nie zero.\n5. **Usunięcie studenta.** Baza odmawia, dopóki są jego zapisy. Kasujemy je jawnie, jednym poleceniem, i dopiero potem osobę. Kurs zostaje.\n\nTaka encja to zwykła tabela, więc łatwo dodać do niej semestr albo prowadzącego.', k: String.raw`import jakarta.persistence.*;
import org.hibernate.SessionFactory;
import org.hibernate.cfg.Configuration;
import org.hibernate.exception.ConstraintViolationException;

@Entity
class Student {
    @Id String name;
    Student() { }
    Student(String name) { this.name = name; }
}

@Entity
class Course {
    @Id String title;
    Course() { }
    Course(String title) { this.title = title; }
}

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"student_name", "course_title"}))
class Enrollment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Integer id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) Student student;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) Course course;
    LocalDate joined;
    Integer grade;

    Enrollment() { }
    Enrollment(Student student, Course course, LocalDate joined) { this.student = student; this.course = course; this.joined = joined; }
}

class School {
    private final SessionFactory factory;
    School(SessionFactory factory) { this.factory = factory; }

    void join(String student, String course, LocalDate day) {
        factory.inTransaction(session -> session.persist(new Enrollment(
                session.getReference(Student.class, student), session.getReference(Course.class, course), day)));
    }
    void grade(String student, String course, int grade) {
        factory.inTransaction(session -> session
                .createSelectionQuery("from Enrollment where student.name = :s and course.title = :c", Enrollment.class)
                .setParameter("s", student).setParameter("c", course).getSingleResult().grade = grade);
    }
    void leave(String student) {
        factory.inTransaction(session -> {
            session.createMutationQuery("delete from Enrollment where student.name = :s").setParameter("s", student).executeUpdate();
            session.remove(session.find(Student.class, student));
        });
    }
    void report() {
        factory.inSession(session -> session.createSelectionQuery("""
                select c.title, count(e), avg(e.grade) from Course c left join Enrollment e on e.course = c
                group by c.title order by c.title""", Object[].class).getResultList()
                .forEach(row -> System.out.println(row[0] + ": osob " + row[1] + ", srednia " + row[2])));
    }
}

static SessionFactory factory(Class<?>... entities) {
    Configuration configuration = new Configuration()
            .setProperty("hibernate.connection.url", "jdbc:h2:mem:shop")
            .setProperty("hibernate.hbm2ddl.auto", "create");
    for (Class<?> entity : entities) configuration.addAnnotatedClass(entity);
    return configuration.buildSessionFactory();
}

SessionFactory factory = factory(Student.class, Course.class, Enrollment.class);
factory.inTransaction(session -> {
    for (String name : List.of("Ala", "Olek")) session.persist(new Student(name));
    for (String title : List.of("Java", "SQL")) session.persist(new Course(title));
});
School school = new School(factory);
LocalDate day = LocalDate.of(2027, 1, 4);
school.join("Ala", "Java", day);
school.join("Ala", "SQL", day);
school.join("Olek", "Java", day.plusDays(7));
try {
    school.join("Ala", "Java", day.plusDays(30));
} catch (ConstraintViolationException e) {
    System.out.println("Ala jest juz zapisana na Jave");
}
school.grade("Ala", "Java", 5);
school.grade("Olek", "Java", 4);
school.report();
try {
    factory.inTransaction(session -> session.remove(session.find(Student.class, "Ala")));
} catch (ConstraintViolationException e) {
    System.out.println("nie usunieto: sa zapisy na kursy");
}
school.leave("Ala");
school.report();
factory.close();
// Wynik:
// Ala jest juz zapisana na Jave
// Java: osob 2, srednia 4.5
// SQL: osob 1, srednia null
// nie usunieto: sa zapisy na kursy
// Java: osob 1, srednia 4.0
// SQL: osob 0, srednia null` },
  { po: 13, h: 'Po objawie poznasz pomyłkę', t: '- **Para dodana, a w bazie jej nie ma.** Zmieniono tylko stronę `mappedBy`.\n- **Są dwie tabele łączące.** Obie strony są właścicielami. Jednej brakuje `mappedBy`.\n- **Usunięcie jednego kursu wysyła dziesiątki poleceń.** Pole jest typu `List`. Zmień na `Set`.\n- **Usunięcie studenta skasowało kurs albo zgłosiło błąd klucza.** Przy relacji stoi `CascadeType.ALL`.\n- **Kursu nie da się usunąć.** Są na niego zapisani studenci. Najpierw usuń pary.\n- **Zapytanie z dwoma warunkami nic nie zwraca.** Jeden wiersz ma jeden tytuł. Użyj `in` i `count`.\n- **`Set` trzyma dwa takie same kursy.** Brakuje `equals` i `hashCode`.\n- **Kolumna z oceną jest w bazie, a w Javie jej nie widać.** Tabela łącząca nie jest encją.' },
];
